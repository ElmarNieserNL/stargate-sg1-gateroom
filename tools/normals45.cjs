'use strict';
// node tools/normals45.cjs [--details] [--trace]
// Geometric audit of the actual generated meshes. No GL context or texture reads.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const stub=new Proxy({}, {get(){return ()=>stub}});
const fx={document:{createElement(){return {getContext(){return stub}}}}};
vm.createContext(fx);
const trace=process.argv.includes('--trace'),details=trace||process.argv.includes('--details');
for(const n of ['clock','core','gpu','industry','room','deck','ring','operations','facility','passage','iris']){
 let s=fs.readFileSync(path.resolve(__dirname,'..','src',n+'.js'),'utf8');
 if(trace&&n==='core')s=s.replace('this.geometry=g;', 'this.at=new Error().stack.split("\\n").slice(2,5).join(" ");this.geometry=g;');
 vm.runInContext(s,fx,{filename:n+'.js'});
}
const kit=vm.runInContext('({Group,model,mul,ident,makeRoom,makeDeck,makeFacility,makeRing,makePalm,makeIris})',fx);
const records=[],warnings=[];
function block(name){
 const rec={name,meshes:0,triangles:0,vertices:0,nonunit:0,nullArea:0,inverted:0,mixed:0,shallow:0,mirrored:0,maxReverseMM2:0};
 records.push(rec);return rec
}
function check(g,m,r,at){
 const p=g.attributes.position.array,n=g.attributes.normal.array,indices=g.index?.array;
 assert.equal(p.length,n.length);
 const size=indices?indices.length:p.length;
 assert.equal(size%3,0);
 const det=m[0]*(m[5]*m[10]-m[6]*m[9])-m[4]*(m[1]*m[10]-m[2]*m[9])+m[8]*(m[1]*m[6]-m[2]*m[5]);
 assert(Number.isFinite(det)&&det!==0,'singular transform '+r.name);
 if(det<0)r.mirrored++;
 r.meshes++;r.vertices+=p.length/3;r.triangles+=size/3;
 for(let j=0;j<p.length;j+=3){
  let x=n[j],y=n[j+1],z=n[j+2],ll=x*x+y*y+z*z;
  assert(Number.isFinite(p[j]+p[j+1]+p[j+2]+ll)&&ll>1e-14,'invalid data '+r.name);
  if(Math.abs(Math.sqrt(ll)-1)>.001)r.nonunit++
 }
 let bad=0,deg=0,mixed=0,minDot=1,maxArea=0,loc;
 for(let i=0;i<size;i+=3){
  const a=indices?indices[i]*3:3*i,b=indices?indices[i+1]*3:a+3,c=indices?indices[i+2]*3:b+3;
  const ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2];
  const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;
  const l=Math.sqrt(x*x+y*y+z*z);
  assert(Number.isFinite(l),'invalid indices '+r.name);
  if(l<1e-12){deg++;continue}
  const a0=(x*n[a]+y*n[a+1]+z*n[a+2])/l,b0=(x*n[b]+y*n[b+1]+z*n[b+2])/l,c0=(x*n[c]+y*n[c+1]+z*n[c+2])/l;
  const lo=Math.min(a0,b0,c0),hi=Math.max(a0,b0,c0);
  minDot=Math.min(minDot,lo);
  if(hi<-.001){
   bad++;
   if(l*5e5>maxArea){
    maxArea=l*5e5;
    loc=[i/3,p[a],p[a+1],p[a+2],n[a],n[a+1],n[a+2]].map(a=>+a.toFixed(5))
   }
  }else if(lo<-.001)mixed++;
  else if(lo<.2)r.shallow++;
 }
 r.inverted+=bad;r.mixed+=mixed;r.nullArea+=deg;
 r.maxReverseMM2=Math.max(r.maxReverseMM2,+maxArea.toFixed(3));
 if(details&&(bad||deg||mixed||det<0))warnings.push({name:r.name,mesh:r.meshes,faces:size/3,bad,deg,mixed,maxArea:+maxArea.toFixed(4),loc,minDot:+minDot.toFixed(4),xyz:[m[12],m[13],m[14]].map(v=>+v.toFixed(3)),at})
}
function walk(o,M,r){
 const w=kit.mul(M,kit.model(o));
 if(o.isMesh){
  if(o.userData.cluster){
   if(!o.userData.irisIndex)o.userData.cluster.lod.forEach((g,i)=>check(g,w,block('Blade LOD '+i),o.at))
  }else check(o.geometry,w,r,o.at)
 }
 for(let c of o.children)walk(c,w,r)
}
for(const [id,title] of Object.entries({makeRoom:'Room',makeDeck:'Deck',makeFacility:'Facility',makeRing:'Ring',makePalm:'Reader',makeIris:'Cassette'})){
 const root=new kit.Group();kit[id](root);walk(root,kit.ident(),block(title))
}
console.table(records);
if(details){
 const sources=new Map();
 for(let w of warnings){
  let id=w.at||w.name+' '+w.faces+' '+w.bad+' '+w.deg+' '+w.mixed;
  let e=sources.get(id);if(e){e.count++;e.totalBad+=w.bad;e.totalMixed+=w.mixed;e.totalDeg+=w.deg}
  else sources.set(id,{...w,count:1,totalBad:w.bad,totalMixed:w.mixed,totalDeg:w.deg})
 }
 for(const v of [...sources.values()].sort((a,b)=>b.maxArea-a.maxArea))console.log(JSON.stringify(v));
}
