// Static scene diffuse transport. node tools/irradiance.cjs [directions=72] [folder=src]
// No browser or packages required. Uses the same opaque triangles as tools/bake.cjs.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const start=performance.now(),seconds=()=>+((performance.now()-start)/1000).toFixed(2);
const count=Math.max(16,Math.min(512,+process.argv[2]||72));
const folder=path.resolve(__dirname,'..',process.argv[3]||'src');
const W=18,H=16,D=48,n=W*H*D,lo=[-4.86,0,-4.8],span=[9.72,8.6,25.86],step=span.map((x,i)=>x/[W,H,D][i]);
// The batch uploader, BVH build and ray intersection kernel stay in lockstep with
// the AO pass. Use only its geometry prelude, never its writer or vertex integrator.
function makeIntersector(){
  let source=fs.readFileSync(path.join(__dirname,'bake.cjs'),'utf8').replace(/^\uFEFF/,'');
  const end=source.indexOf('// A cosine-weighted Fibonacci pattern');
  assert(end>0,'Need BVH prelude from bake.cjs');
  source=source.slice(0,end);
  function alter(old,now){assert(source.includes(old),'Check BVH interface: '+old);source=source.replace(old,()=>now)}
  alter("const src=f=>path.resolve(__dirname,'..','src',f+'.js');","const src=f=>path.resolve(folder,f+'.js');");
  alter('const triangles=new Float32Array','const radiance=new Float32Array(3*capacity);const triangles=new Float32Array');
  // Replace only the vertex-baker's approximate triangle colors with per-material
  // reflectance, modulated by the average vertex tint. Emission is kept separate.
  let a=source.indexOf('    const x=bounds[b+6]'),b=source.indexOf('    nt++;',a);assert(a>0&&b>a);
  source=source.slice(0,a)+
  "    const rr=(1-.78*m.metalness)/3; \n"+
  "    triangles[t+9] =rr*al.r*(buf[ia+8]+buf[ib+8]+buf[ic+8]);\n"+
  "    triangles[t+10]=rr*al.g*(buf[ia+9]+buf[ib+9]+buf[ic+9]);\n"+
  "    triangles[t+11]=rr*al.b*(buf[ia+10]+buf[ib+10]+buf[ic+10]);\n"+
  "    radiance[nt*3]=em.r*ei;radiance[nt*3+1]=em.g*ei;radiance[nt*3+2]=em.b*ei;\n"+
  source.slice(b);
  alter('function trace(x,y,z,dx,dy,dz){','function trace(x,y,z,dx,dy,dz,reach=32){');
  alter('let closest=1.65,hit=-1','let closest=reach,hit=-1');
  source+='\nreturn {trace,sorted,radiance,ids,range:()=>distance};';
  return vm.compileFunction(source,['require','__dirname','folder'],{filename:'irradiance-bvh.cjs'})(require,__dirname,folder);
}
const {trace,sorted:T,radiance:E,ids,range}=makeIntersector();
let primary=0,hits=0,shadow=0,occluded=0,flipped=0,invalid=0,invalidFill=0;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
let x,y,z,nx,ny,nz,lr,lg,lb,cr,cg,cb;
const invPi=1/Math.PI;
function sourceLight(px,py,pz,rr,gg,bb,gain,falloff){
 let dx=px-x,dy=py-y,dz=pz-z,cos=dx*nx+dy*ny+dz*nz;
 if(cos<=0)return;
 const d2=dx*dx+dy*dy+dz*dz;
 const d=Math.sqrt(d2);if(d<.02)return;
 const w=invPi*gain*cos/d/(1+falloff*d2);
 if(w<.010)return;
 shadow++;
 if(trace(x,y,z,dx/d,dy/d,dz/d,d-.062)>=0){occluded++;return}
 lr+=w*rr;lg+=w*gg;lb+=w*bb;
}
// One diffuse bounce from the first surface along the probe direction. The sources
// approximate the stage fixtures, with geometry visibility from the actual hit.
function shade(i,ox,oy,oz,dx,dy,dz,d){
 const ax=T[i+3],ay=T[i+4],az=T[i+5],bx=T[i+6],by=T[i+7],bz=T[i+8];
 nx=ay*bz-az*by;ny=az*bx-ax*bz;nz=ax*by-ay*bx;
 const side=nx*dx+ny*dy+nz*dz;
 if(side>0)flipped++;
 const norm=(side>0?-1:1)/Math.sqrt(nx*nx+ny*ny+nz*nz);
 nx*=norm;ny*=norm;nz*=norm;
 x=ox+d*dx+nx*.003;y=oy+d*dy+ny*.003;z=oz+d*dz+nz*.003;
 lr=lg=lb=0;
 let sign=x<0?-1:1;
 if(z>14.15-clamp(Math.abs(x)-2.15,0,1.07)){
  if(y<5.13){
   sourceLight(sign*1.59,4.52,16.02,1,.86,.7,4.2,.27);
   sourceLight(sign*1.28,3.10,15.2,.31,.59,1,1.5,.38);
  }else{
   sourceLight(sign*1.17,7.77,16.08,1,.9,.72,3.8,.29);
   sourceLight(.73,7.99,15.43,.93,.97,1,4.1,.24);
  }
 }else{
  if(z<4.4){
   let u=clamp(1.0-(x*x*.013+(y-3.1)*(y-3.1)*.025+z*z*.062),0,1);
   sourceLight(-3.59,6.27,2.67,1,.944,.84,8.5*u+.24,.052);
   sourceLight(3.59,6.27,2.67,.68,.85,1,5.1*u+.18,.056);
   if(z<-1.0){
    sourceLight(-.14,3.11,-4.34,1,.475,.19,4.26,.78);
    sourceLight(sign*2.35,6.25,-4.09,.84,.91,1,2.74,.22);
   }
  }
  if(z>-.96){
   let overhead=z<5.504?3.028:(z<10?7.98:12.021);
   sourceLight(sign*1.8,7.36,overhead,overhead>10?1:.8,overhead>10?.875:.925,overhead>10?.72:1,4.35,.082);
  }
  if(z>.52&&z<8.75){
   let rail=clamp(z,2.52,6.91);
   sourceLight(sign*1.10,1.86-(rail-2.5)*1.035/4.43,rail,.93,.972,1,2.37,1.24);
  }
  if(Math.abs(x)>1.3&&z>6.05){
   let door=x<0?8.8:10.6;
   sourceLight(sign*4.08,3.37,door+(z<door?-.714:.714),1,.884,.71,2.55,1.01);
  }
 }
 const j=ids[i/12]*3;
 cr=Math.min(1.25,lr*T[i+9]+E[j]);cg=Math.min(1.25,lg*T[i+10]+E[j+1]);cb=Math.min(1.25,lb*T[i+11]+E[j+2]);
 return side>0;
}
// Basis [1, dx, dy, dz]. Cosine-convolution gains are 1 for the mean and
// 2 for the first moments of incident radiance, after division by pi.
const field=new Float32Array(n*12),region=new Uint8Array(n),rejected=new Uint8Array(n);
for(let k=0;k<D;k++)for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 const index=i+W*(j+H*k),off=index*12,px=lo[0]+step[0]*(i+.5),py=lo[1]+step[1]*(j+.5),pz=lo[2]+step[2]*(k+.5);
 const front=14.15-clamp(Math.abs(px)-2.15,0,1.07);
 region[index]=pz>front?(py>5.13?2:1):0;
 if((pz<front&&Math.abs(px)>4.39)||(pz>front&&(py<1.09||py>8.27||(py>4.99&&py<5.26)))){rejected[index]=1;invalid++;continue}
 let back=0,valid=0,meanDistance=0;
 const bias=((index*1033)%307)*.020466;
 for(let r=0;r<count;r++){
  const angle=r*2.399963229728653+bias,dy=(r+.5)*2/count-1,m=Math.sqrt(1-dy*dy),dx=m*Math.cos(angle),dz=m*Math.sin(angle);
  const q=trace(px,py,pz,dx,dy,dz);primary++;
  if(q<0)continue;
  const d=range();hits++;meanDistance+=Math.min(1,d);valid++;
  if(shade(q,px,py,pz,dx,dy,dz,d)&&d<.69)back++;
  field[off]+=cr;field[off+1]+=cr*dx;field[off+2]+=cr*dy;field[off+3]+=cr*dz;
  field[off+4]+=cg;field[off+5]+=cg*dx;field[off+6]+=cg*dy;field[off+7]+=cg*dz;
  field[off+8]+=cb;field[off+9]+=cb*dx;field[off+10]+=cb*dy;field[off+11]+=cb*dz;
 }
 if(back>count*.54||valid<count*.32||meanDistance<count*.14){rejected[index]=1;invalid++;continue}
 for(let c=0;c<12;c+=4){
  const u=off+c;field[u]/=count;
  const length=Math.hypot(field[u+1],field[u+2],field[u+3]);
  const mul=Math.min(2/count,.96*field[u]/Math.max(1e-8,length)); // Bound lobes, avoid negative irradiance.
  field[u+1]*=mul;field[u+2]*=mul;field[u+3]*=mul;
 }
}
console.log('Diffuse tracing',seconds()+'s',{primary,hits,shadow,occluded,flipped,invalid});
// Relocate invalid samples to the closest non-solid neighbors, respecting
// gallery slabs and the control window. No wrapping across the room bounds.
let unmapped=0;
for(let k=0;k<D;k++)for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 const index=i+W*(j+H*k);if(!rejected[index])continue;
 let best=1e6,target=-1;
 for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++)for(let c=-4;c<=4;c++){
  const u=i+a,v=j+b,w=k+c;
  if(u<0||u>=W||v<0||v>=H||w<0||w>=D)continue;
  const other=u+W*(v+H*w);
  if(rejected[other]||region[other]!==region[index])continue;
  let d=a*a+b*b+c*c;if(d<best){best=d;target=other}
 }
 if(target<0){unmapped++;continue}
 field.copyWithin(index*12,target*12,target*12+12);invalidFill++;
}
const samples=[];
for(let i=0;i<n;i++)samples.push(field[i*12+4]);
samples.sort((a,b)=>a-b);
console.log('Green irradiance quantiles',[0,.05,.25,.5,.75,.95,.99,1].map(q=>+samples[Math.floor(q*(n-1))].toFixed(5)),{invalidFill,unmapped});
assert(unmapped===0);
const bytes=Buffer.alloc(n*12),maximum=.48;
let clipped=0;
for(let k=0;k<D;k++)for(let j=0;j<H;j++)for(let i=0;i<W;i++)for(let c=0;c<3;c++){
 const to=4*(i+W*(c+3*(j+H*k))),from=12*(i+W*(j+H*k))+4*c;
 const f=field[from]/maximum;if(f>1)clipped++;
 bytes[to]=Math.round(255*Math.min(1,f));
 for(let d=1;d<4;d++)bytes[to+d]=128+Math.round(127*clamp(field[from+d]/maximum,-1,1));
}
assert(field.every(Number.isFinite));
console.log('medians and range checked. clipped RGB',clipped,'of',n*3,'bytes',bytes.length,'elapsed',seconds());
fs.mkdirSync(path.join(__dirname,'..','work','bounceDev'),{recursive:true});
fs.writeFileSync(path.join(__dirname,'..','work','bounceDev','latest.json'),JSON.stringify({
  count,W,H,D,step,primary,hits,shadow,occluded,flipped,invalid,invalidFill,unmapped,clipped,maximum,seconds:seconds(),
  bytes:bytes.length,green:[0,.05,.25,.5,.75,.95,.99,1].map(q=>+samples[Math.floor(q*(n-1))].toFixed(5))},null,2));

// The only renderer hooks are this fragment transformation and the unit-11 binding.
// Declaring a complete 1x1x1 sampler avoids cross-type aliasing in WebGL2 on q0-q2.
function runtime(encoded,description){
 const {width,height,depth,valueRange}=description;
 const table=new WeakMap();
 const block=`
uniform highp sampler3D stageField;
uniform bool stageBounce;
vec3 localDiffuse(vec3 p,vec3 norm){
 // Probe sampling point steps away from the solid. Keep both trilinear neighbors
 // within the control room or within the silo at their common wall and floor.
 vec3 q=p+norm*.225;
 float front=14.15-clamp(abs(p.x)-2.15,0.,1.07);
 if(p.z+.025*norm.z<front){
   q.x=clamp(q.x,-4.04,4.04);
   q.z=min(q.z,front-.56);
 }else{
   q.z=max(q.z,front+.59);
   q.y=p.y+.025*norm.y<5.13?clamp(q.y,1.42,4.55):clamp(q.y,5.69,7.88);
 }
 vec3 halfPixel=.5/vec3(${width}.,${height}.,${depth}.);
 vec3 st=clamp((q+vec3(4.86,0.,4.8))/vec3(9.72,8.6,25.86),halfPixel,1.-halfPixel);
 st.x/=3.;
 vec4 r=texture(stageField,st);
 vec4 g=texture(stageField,st+vec3(1./3.,0.,0.));
 vec4 b=texture(stageField,st+vec3(2./3.,0.,0.));
 vec4 basis=vec4(1.,norm*(255./127.));
 float bias=dot(norm,vec3(128./127.));
 vec3 estimate=vec3(dot(r,basis),dot(g,basis),dot(b,basis))-bias;
 return clamp(estimate*${valueRange},vec3(0.),vec3(.21));
}
`;
 function patch(fs){
  const before='vec3 col=sky*base*',marker='uniform float probeLevels;';
  if(!fs.includes(before)||!fs.includes(marker))throw Error('Missing diffuse field shader hook');
  return fs.replace(marker,marker+block).replace(before,`
 if(stageBounce && power<.76 && !alarm){
  vec3 bounced=localDiffuse(P,ng);
  float balance=.44*(1.-smoothstep(0.,.76,power));
  sky=mix(sky,.22*sky+1.93*bounced,balance);
 }
 `+before);
 }
 function bind(gl,program,enabled){
  let entry=table.get(gl);
  const target=gl.TEXTURE_3D;
  gl.activeTexture(gl.TEXTURE0+11);
  if(!entry||(enabled&&!entry.ready)){
    if(entry)gl.deleteTexture(entry.texture);
    const texture=gl.createTexture();gl.bindTexture(target,texture);
    const w=enabled?width*3:1,h=enabled?height:1,d=enabled?depth:1;
    let data;
    if(enabled){
      const str=atob(encoded);data=new Uint8Array(str.length);
      for(let i=0;i<str.length;i++)data[i]=str.charCodeAt(i);
      if(data.length!==4*w*h*d)throw Error('Diffuse field length');
    }else data=new Uint8Array(4);
    gl.texStorage3D(target,1,gl.RGBA8,w,h,d);
    const flip=gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL),premul=gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
    gl.texSubImage3D(target,0,0,0,0,w,h,d,gl.RGBA,gl.UNSIGNED_BYTE,data);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,flip);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,premul);
    gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(target,axis,gl.CLAMP_TO_EDGE);
    entry={texture,ready:enabled,bytes:data.length};
    table.set(gl,entry);
  }else gl.bindTexture(target,entry.texture);
  program.i('stageField',11);program.i('stageBounce',enabled);gl.activeTexture(gl.TEXTURE0);
  return entry.bytes;
 }
 return {description,patch,bind}
}
const out='// Static directional diffuse field from tools/irradiance.cjs.\nconst sgIndirect=('+runtime+')('+JSON.stringify(bytes.toString('base64'))+','+
 JSON.stringify({width:W,height:H,depth:D,valueRange:maximum,directions:count,primary,shadow,hits,invalidFill,clipped})+');\n';
new vm.Script(out);
fs.writeFileSync(path.join(folder,'irradiance.js'),out);
console.log('Wrote',out.length,'bytes to',path.join(folder,'irradiance.js'));
