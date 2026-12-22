'use strict';
// Run from the project root using node tools/profiling4.cjs.
// CPU-only test. The stub accepts buffer uploads and never creates a WebGL context.
let rng=92403;Math.random=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296);
const fs=require('fs'),vm=require('vm');
const stub=new Proxy({}, {get(o,k){if(k==='getImageData') return (a,b,w,h)=>({data:new Uint8ClampedArray(w*h*4)});return ()=>stub}});
global.document={createElement(){return {getContext(){return stub}}}};
for(let f of ['clock','core','gpu','deck','industry','room','ring','operations','passage','views4','facility','iris','camera'])vm.runInThisContext(fs.readFileSync('src/'+f+'.js','utf8'),{filename:f+'.js'});
let vao=null;
const gl=new Proxy({ARRAY_BUFFER:1,ELEMENT_ARRAY_BUFFER:2,createVertexArray(){return {}},bindVertexArray(v){vao=v},bufferData(i,data){vao[i]=data}},{get(o,k){return o[k]||(()=>{})}});
const root=new Group(),cam=newCamera(),room=makeRoom(root),deckModel=makeDeck(root),facility=makeFacility(root),shutter=makeIris(root),scanner=makePalm(root),ring=makeRing(root);
const geo=compileScene(gl,root,true);geo.pose();
console.log('batches',geo.batches.length,'mem',geo.bytes,'objects',geo.objects);
const B=geo.batches.map((b,i)=>({...b,i,k:b.m.userData.kind||0,passage:!!b.m.userData.passage,portal:!!b.m.userData.portal,t:b.ni/3,d:(b.range?.depth||0)/3,front:(b.range?.front??b.ni)/3}));
function vis(x,y,z,open=false,pitch=.119,fov=51){cam.position.set(x,y,z);cam.rotation.set(pitch,0,0,'YXZ');cam.fov=fov;cam.prepare(1920,1080);let front=z>=2&&outsideFrustum({min:[-5.3,-.25,13.8],max:[5.3,9.25,22]},cam.vp);return B.filter(b=>!outsideFrustum(b,cam.vp)&&(open||b.portal||!b.passage)).map(b=>({...b,c:front?b.front:b.t,d:b.k===23?0:b.d}))}
function sum(b){return [b.length,...['c','d','t','front'].map(k=>b.reduce((s,x)=>s+x[k],0)),b.filter(x=>x.d>0).length]}
const P=[[0,2.72,15.92],[0,2.72,16.62],[-3.73,1.65,8.8],[0,1.65,11.2],[0,1.65,11.2,true],[0,2.5,4],[0,2.7,1.9],[.03,2.72,15.92,false,-.062,42],[0,2.72,16.62,false,-.062,51]];
const assert=require('node:assert/strict');
const raw=compileScene(gl,root), oldDepth=new Map();let oldBytes=0,omitted=0,tested=0;
for(let i=0;i<geo.batches.length;i++){
 const b=geo.batches[i],range=b.range,data=b.vao[1],idx=b.vao[2],rawIndices=raw.batches[i].vao[2];
 assert.equal(rawIndices.length,b.ni);
 for(let j=0;j<b.ni;j++)if(rawIndices[j]!==idx[j])throw Error('Full prefix mismatch');
 let old=0,d=0;
 for(let j=0;range&&j<b.ni;j+=3){
  let a=idx[j]*11,c=idx[j+1]*11,h=idx[j+2]*11;
  let x=data[a],y=data[a+1],z=data[a+2],x2=data[c],y2=data[c+1],z2=data[c+2],x3=data[h],y3=data[h+1],z3=data[h+2];
  let ux=x2-x,uy=y2-y,uz=z2-z,vx=x3-x,vy=y3-y,vz=z3-z;
  let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
  let size=nx*nx+ny*ny+nz*nz;
  if(size>4e-6)old++;
  if(size>.0016){
   let off=b.ni+range.front+d;
   assert.ok(idx[off]===idx[j]&&idx[off+1]===idx[j+1]&&idx[off+2]===idx[j+2]);
   d+=3
  }
 }
 if(range)assert.equal(d,range.depth);
 oldDepth.set(i,old);oldBytes+=data.byteLength+(b.ni+(range?.front??0)+old*3)*idx.BYTES_PER_ELEMENT;
 for(let box of walkBoxes){
  const cut=range?.[box.name];if(!cut)continue;
  assert.ok(!b.dyn&&!b.m.transparent);
  let k=cut.offset,end=k+cut.count;
  assert.ok(k>=b.ni+range.front+range.depth&&end<=idx.length);
  const corners=[];
  for(let x of [-box.x,box.x])for(let y of [box.y0,box.y1])for(let z of [box.z0,box.z1])corners.push([x,y,z]);
  for(let j=0;j<b.ni;j+=3){
   tested++;
   if(k<end&&idx[k]===idx[j]&&idx[k+1]===idx[j+1]&&idx[k+2]===idx[j+2]){k+=3;continue}
   omitted++;
   let a=idx[j]*11,c=idx[j+1]*11,h=idx[j+2]*11;
   let x=data[a],y=data[a+1],z=data[a+2],x2=data[c],y2=data[c+1],z2=data[c+2],x3=data[h],y3=data[h+1],z3=data[h+2];
   let ux=x2-x,uy=y2-y,uz=z2-z,vx=x3-x,vy=y3-y,vz=z3-z;
   let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
   let facing=false;
   for(let p of corners)if((p[0]-x)*nx+(p[1]-y)*ny+(p[2]-z)*nz>0){facing=true;break}
   if(!facing)continue;
   // Directly evaluate the five common frustum half-spaces per vertex.
   let l=box.z1-z,m=box.z1-z2,n=box.z1-z3;
   if(l<0&&m<0&&n<0)continue;
   if(Math.min(x-l*walkSlopeX,x2-m*walkSlopeX,x3-n*walkSlopeX)>box.x)continue;
   if(Math.max(x+l*walkSlopeX,x2+m*walkSlopeX,x3+n*walkSlopeX)<-box.x)continue;
   if(Math.min(y-l*walkSlopeY,y2-m*walkSlopeY,y3-n*walkSlopeY)>box.y1)continue;
   if(Math.max(y+l*walkSlopeY,y2+m*walkSlopeY,y3+n*walkSlopeY)<box.y0)continue;
   throw Error('Potential visible omission '+[i,box.name,j]);
  }
  assert.equal(k,end)
 }
}
console.log('oldBytes',oldBytes,{tested,omitted});
for(let p of P){
 let by=vis(...p),l=walkRange(cam);
 let base=by.reduce((s,b)=>s+(b.k===23?0:oldDepth.get(b.i)),0);
 let cur=by.map(b=>({...b,c:(b.range?.[l]?.count??b.c*3)/3}));
 console.log(p,l,'triangles',sum(by)[1],base,'=>',sum(cur)[1],sum(cur)[2],'draws',by.filter(b=>b.c).length+by.filter(b=>b.k!==23&&oldDepth.get(b.i)).length,'=>',cur.filter(b=>b.c).length+cur.filter(b=>b.d).length);
}
let accepted=0;
for(let box of walkBoxes){
 cam.position.set(0,(box.y0+box.y1)/2,(box.z0+box.z1)/2);
 for(let [yaw,pitch,fov,expect] of [[0,.119,51,box.name],[0,-.062,42,box.name],[1.5,0,51,null],[0,0,110,null],[0,1.4,51,null]]){
  cam.rotation.set(pitch,yaw,0,'YXZ');cam.fov=fov;cam.prepare(1920,1080,.4,-.4);assert.equal(walkRange(cam),expect)
 }
  for(let d of [-1,1]){
  cam.position.set(d*(box.x+.001),(box.y0+box.y1)/2,(box.z0+box.z1)/2);
  cam.rotation.set(0,0,0,'YXZ');cam.fov=51;cam.prepare(1920,1080);
  assert.equal(walkRange(cam),null)
 }
 cam.position.set(0,(box.y0+box.y1)/2,(box.z0+box.z1)/2);
 for(let i=0;i<4000;i++){
  cam.rotation.set(Math.random()-.5,Math.random()-.5,Math.random()-.5,'YXZ');cam.fov=30+Math.random()*50;cam.prepare(1920,1080,Math.random()-.5,Math.random()-.5);
  if(!walkRange(cam))continue;
  accepted++;
  const M=model(cam),P=cam.projection;
  for(let k=0;k<4;k++){
   let x=((k&1?1:-1)+P[8])/P[0],y=((k&2?1:-1)+P[9])/P[5];
   const dx=M[0]*x+M[4]*y-M[8],dy=M[1]*x+M[5]*y-M[9],dz=M[2]*x+M[6]*y-M[10];
   assert.ok(dz<0&&Math.abs(dx/dz)<=walkSlopeX&&Math.abs(dy/dz)<=walkSlopeY)
  }
 }
}
console.log('Accepted random camera poses',accepted);
