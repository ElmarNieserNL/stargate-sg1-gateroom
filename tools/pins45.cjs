'use strict';
// node tools/pins45.cjs [intervals]. Units in memory are metres.
// Envelope test of the actual meshes, independent of the blade/blade
// raster test. Sweep each stationary triangle through all azimuths. A
// conservative overlap means "inspect", never an exact penetration depth.
const assert=require('node:assert/strict'),fs=require('node:fs');
const steps=Number(process.argv[2]||200);
assert(Number.isInteger(steps)&&steps>=200,'At least 200 intervals');
const lib=Function('module',['clock','core','ring','iris'].map(n=>
  fs.readFileSync('src/'+n+'.js','utf8')).join('\n;\n')+
  '\nreturn {makeIris,makeRing,Group,model,mul}')(undefined);
const scene=new lib.Group(),iris=lib.makeIris(scene),ring=lib.makeRing(scene);
const fixed=scene.children.find(x=>x!==ring.root&&x!==iris.root);
assert(fixed&&[iris.root,ring.root,fixed].every(x=>x.position.y===3.16));

// Distance in XY to the projected triangle, including its interior, edges
// and degenerate projections. Testing only vertices misses the bore chords.
function edge(a,b,x,y){
  const u=b[0]-a[0],v=b[1]-a[1],dx=x-a[0],dy=y-a[1];
  const f=Math.min(1,Math.max(0,(u*dx+v*dy)/(u*u+v*v||1)));
  return (dx-f*u)**2+(dy-f*v)**2
}
function near(a,b,c,x=0,y=0){
  const side=(p,q)=>(p[0]-x)*(q[1]-y)-(p[1]-y)*(q[0]-x);
  const e=side(a,b),f=side(b,c),g=side(c,a);
  if((e>0&&f>0&&g>0)||(e<0&&f<0&&g<0))return 0;
  return Math.sqrt(Math.min(edge(a,b,x,y),edge(b,c,x,y),edge(c,a,x,y)))
}
const far=(a,b,c,x=0,y=0)=>Math.sqrt(Math.max(
  (a[0]-x)**2+(a[1]-y)**2,(b[0]-x)**2+(b[1]-y)**2,(c[0]-x)**2+(c[1]-y)**2));
function point(m,x,y,z=0){
  return [m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],
          m[2]*x+m[6]*y+m[10]*z+m[14]]
}
function triangles(g,m,emit){
  const p=g.attributes.position.array,idx=g.index.array,pts=[];
  for(let i=0;i<p.length;i+=3)pts.push(point(m,p[i],p[i+1],p[i+2]));
  for(let i=0;i<idx.length;i+=3)emit(pts[idx[i]],pts[idx[i+1]],pts[idx[i+2]],i/3)
}

// Full triangle bounds in 0.25 mm radial bins. Crossing the midplane
// marks an outer wall. The two sides of the cassette need not be symmetric.
const scale=4000,front=new Float64Array(4*scale).fill(Infinity);
const rear=new Float64Array(4*scale).fill(-Infinity);
let wall=Infinity,staticFaces=0,minBin=front.length;
function gather(a,b,c){
  staticFaces++;
  const lo=Math.min(a[2],b[2],c[2]),hi=Math.max(a[2],b[2],c[2]),r0=near(a,b,c);
  if(lo<=0&&hi>=0){wall=Math.min(wall,r0);return}
  const j0=Math.floor(r0*scale),j1=Math.floor(far(a,b,c)*scale);
  assert(j1<front.length);
  minBin=Math.min(minBin,j0);
  for(let k=j0;k<=j1;k++){
    if(lo>0)front[k]=Math.min(front[k],lo);
    else rear[k]=Math.max(rear[k],hi)
  }
}

// Bores have to be checked in their own frame. Derive their axes and
// inscribed radii from the actual joints and bearing triangles.
const sockets=[];
function visit(o,m,frame){
  for(const child of o.children){
    const t=m?lib.mul(m,lib.model(child)):lib.model(child);
    if(!child.isMesh){visit(child,t,frame);continue}
    const p=child.geometry.attributes.position.array;
    if(frame&&o!==fixed&&point(t,p[0],p[1],p[2])[2]<0){
      const [x,y]=point(m,0,iris.spec.pivot);
      const bush={x,y,inner:Infinity,outer:0,back:Infinity,top:-Infinity};
      triangles(child.geometry,t,(a,b,c)=>{
        bush.inner=Math.min(bush.inner,near(a,b,c,x,y));
        bush.outer=Math.max(bush.outer,far(a,b,c,x,y));
        bush.back=Math.min(bush.back,a[2],b[2],c[2]);
        bush.top=Math.max(bush.top,a[2],b[2],c[2])
      });
      sockets.push(bush)
    }else triangles(child.geometry,t,gather)
  }
}
visit(ring.root,null,false);visit(fixed,null,true);
assert.equal(sockets.length,iris.blades.length);
assert(Number.isFinite(wall)&&staticFaces>0);
const {pivot,blades,spec}=iris,[px,py]=pivot;
const radius=spec.pivot;
const maxBush=Math.max(...sockets.map(s=>s.outer));
const minBore=Math.min(...sockets.map(s=>s.inner));
assert(minBore>0&&maxBush<.05);

// Extract the stub axle by its two end caps. A separate mesh or an axle
// that no longer has a cap centred on the pivot requires a new classifier.
function shaft(g){
  let r=0,lo=Infinity,hi=-Infinity;
  const keep=new Set(),identity=lib.model(new lib.Group());
  triangles(g,identity,(a,b,c)=>{
    if([a,b,c].some(v=>Math.hypot(v[0]-px,v[1]-py)<1e-6)){
      r=Math.max(r,far(a,b,c,px,py));
      lo=Math.min(lo,a[2],b[2],c[2]);hi=Math.max(hi,a[2],b[2],c[2])
    }
  });
  assert(r>0&&hi>lo&&r<maxBush);
  triangles(g,identity,(a,b,c,id)=>{
    if(far(a,b,c,px,py)<=r+1e-6)keep.add(id)
  });
  assert(keep.size>0&&keep.size<g.index.array.length/3);
  return {r,lo,hi,keep}
}

function sweep(level){
  const g=iris.blank(level),axle=shaft(g),least={},at={};
  let drift=0;
  function record(key,gap,u){
    if(!(gap>=least[key])){least[key]=gap;at[key]=u}
  }
  for(let i=0;i<=steps;i++){
    const u=i/steps;iris.update(u);
    // Verify the transformation symmetry used to reduce the sweep to one
    // plate against all bearings. Check that the actual moving axes stay put.
    const ms=blades.map(lib.model),m=ms[0];
    const pins=ms.map((T,j)=>{
      const [x,y,z]=point(T,px,py),b=sockets[j];
      const a=j*2*Math.PI/blades.length,c=Math.cos(a),s=Math.sin(a);
      for(const k of [0,4,12]){
        assert(Math.abs(T[k]-m[k]*c-m[k+1]*s)<1e-6);
        assert(Math.abs(T[k+1]-m[k+1]*c+m[k]*s)<1e-6);
      }
      assert.equal(z,m[14]);
      const offset=Math.hypot(x-b.x,y-b.y);
      drift=Math.max(drift,offset);
      const top=z+axle.hi,back=z+axle.lo;
      record('socketRadial',b.inner-axle.r-offset,u);
      record('insertion',Math.min(b.top,top)-Math.max(b.back,back),u);
      record('socketBack',back-b.back,u);
      return {x,y,top,back}
    });
    triangles(g,m,(a,b,c,id)=>{
      const r0=near(a,b,c),r1=far(a,b,c),lo=Math.min(a[2],b[2],c[2]),hi=Math.max(a[2],b[2],c[2]);
      record('outerWall',wall-r1,u);
      const j1=Math.floor(r1*scale);
      if(j1<minBin)return;
      let F=Infinity,R=-Infinity;
      for(let j=Math.max(minBin,Math.floor(r0*scale));j<=j1;j++){
        F=Math.min(F,front[j]);R=Math.max(R,rear[j])
      }
      if(Number.isFinite(F))record('front',F-hi,u);
      if(Number.isFinite(R))record('rear',lo-R,u);
      if(r0>radius+maxBush+1e-5||r1<radius-maxBush-1e-5||axle.keep.has(id))return;
      // Use full circles around the polygonal pins and bushings. The
      // lowest point of the entire triangle bounds the gap conservatively.
      for(let j=0;j<pins.length;j++){
        const pin=pins[j],bush=sockets[j];
        const d=near(a,b,c,pin.x,pin.y);
        if(!j){
          record('heelRadial',d-axle.r,u);
          if(d<axle.r+.001){
            record('heelTop',pin.top-hi,u);record('heelBack',lo-pin.back,u)
          }
        }else if(d<=axle.r)record('neighbourPin',lo-pin.top,u);
        if(near(a,b,c,bush.x,bush.y)<=bush.outer)
          record(j?'neighbourBush':'ownBush',lo-bush.top,u)
      }
    })
  }
  for(const key of ['socketRadial','insertion','socketBack','outerWall','front','rear','heelRadial',
                     'heelTop','heelBack','neighbourPin','neighbourBush','ownBush']){
    assert(Number.isFinite(least[key]),'Missing measurement '+key)
  }
  const metrics={};
  for(const [k,v] of Object.entries(least))metrics[k]={mm:+(v*1000).toFixed(5),u:at[k]};
  return {level,poses:steps+1,faces:g.index.array.length/3,maxDriftMm:+(drift*1000).toFixed(6),
          metrics,ok:drift<1e-6&&Object.values(least).every(v=>v>0)}
}
const results=[0,1,2,3].map(sweep);
console.table(results.map(({level,poses,metrics,ok})=>({level,poses,...Object.fromEntries(
  Object.entries(metrics).map(([k,v])=>[k,v.mm])),ok})));
const report={steps,staticFaces,bearings:sockets.length,binMm:1000/scale,
  note:'Conservative radial and axial bounds at sampled poses, not continuous collision detection or a blade/blade test.',
  results};
fs.mkdirSync('qa',{recursive:true});
fs.writeFileSync('qa/pins45.json',JSON.stringify(report,null,2)+'\n');
if(results.some(r=>!r.ok))process.exitCode=1;
