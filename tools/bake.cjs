// Deterministic CPU transport prepass. Set SGC_BAKE_THREADS=3 to share the BVH.
// node tools/bake.cjs [samples=24]   (no third party modules)
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const zlib=require('node:zlib'),assert=require('node:assert/strict');
const start=performance.now(), sec=()=>((performance.now()-start)/1000).toFixed(2);
const samples=Math.max(4,Math.min(128,parseInt(process.argv[2],10)||24));
const src=f=>path.resolve(__dirname,'..','src',f+'.js');
function collect(){
  // Use the renderer's own batching to preserve matrix precision, vertex order and seams.
  const stub=new Proxy({}, {get(){return ()=>stub}});
  const fx={document:{createElement(){return {getContext(){return stub}}}}};
  vm.createContext(fx);
  for(let n of ['clock','core','gpu','industry','room','deck','ring','operations','facility','passage','iris'])
    vm.runInContext(fs.readFileSync(src(n),'utf8'),fx,{filename:n+'.js'});
  vm.runInContext('let root=new Group();makeRoom(root);makeDeck(root);makeFacility(root);makeRing(root);makePalm(root);irisCassette(root,irisSpecs);this.geometry=gl=>compileScene(gl,root)',fx);
  let vao;
  const gl={ARRAY_BUFFER:1,ELEMENT_ARRAY_BUFFER:2,createVertexArray(){return{}},
    bindVertexArray(v){vao=v},createBuffer(){},bindBuffer(){},bufferData(i,d){vao[i]=d},
    enableVertexAttribArray(){},vertexAttribPointer(){}};
  const scene=fx.geometry(gl);
  return scene.batches.filter(b=>!b.dyn&&!b.m.transparent);
}
// This function and the decoder are embedded verbatim with the data, not the baker.
function bakeKey(data,idx) {
  let h=2166136261;
  for(let j=0;j<data.length;j+=11){
    for(let d=0;d<6;d++) h=Math.imul(h^Math.round(data[j+d]*4096),16777619);
  }
  return (data.length/11)+'-'+idx.length+'-'+(h>>>0).toString(36);
}
function applyBake(data,idx,m) {
  if(m?.transparent)return false;
  const payload=bakedData[bakeKey(data,idx)];
  if(!payload)return false;
  const bytes=atob(payload);
  let pos=0,base=8;
  while(pos<bytes.length){
    let op=bytes.charCodeAt(pos++), count=1+(op&127), lum, tint;
    for(let i=0;i<count;i++){
      if(i===0||op<128){
        lum=.5+bytes.charCodeAt(pos++)/400;
        tint=bytes.charCodeAt(pos++);
      }
      data[base]*=lum+((tint>>4)-8)*.005;
      data[base+1]*=lum;
      data[base+2]*=lum+((tint&15)-8)*.005;
      base+=11;
    }
  }
  return base===data.length+8;
}
function encode(values){
  const out=[], n=values.length;
  for(let i=0;i<n;){
    let k=i+1;
    while(k<n && k-i<128 && values[k]===values[i]) k++;
    if(k-i>1) out.push(127+k-i,values[i]&255,values[i]>>>8);
    else {
      while(k<n && k-i<128 && (k+1===n || values[k]!==values[k+1])) k++;
      out.push(k-i-1);
      for(let j=i;j<k;j++)out.push(values[j]&255,values[j]>>>8);
    }
    i=k;
  }
  return Buffer.from(out).toString('base64');
}

const batches=collect();
const vertices=batches.reduce((n,b)=>n+b.vao[1].length/11,0);
const capacity=batches.reduce((n,b)=>n+b.vao[2].length/3,0);
console.log(sec()+'s static input',batches.length,'batches',vertices,'vertices',capacity,'triangles');
// Triangles contain A, B-A, C-A and a diffuse radiance approximation at the centroid.
const triangles=new Float32Array(12*capacity), bounds=new Float32Array(9*capacity);
let nt=0;
const limit=(v,min,max)=>Math.min(max,Math.max(min,v));
function extract(batch){
  const {m,vao}=batch,buf=vao[1],idx=vao[2],kind=m.userData.kind;
  const al=m.color,em=m.emissive,ei=Math.min(1.8,m.emissiveIntensity||0);
  const rho=1-.63*m.metalness;
  const spans=batch.spans=new Float32Array(buf.length/11);
  for(let i=0;i<idx.length;i+=3){
    const ia=idx[i]*11,ib=idx[i+1]*11,ic=idx[i+2]*11, t=nt*12,b=nt*9;
    let span=0;
    for(let k=0;k<3;k++){
      const a=buf[ia+k],v=buf[ib+k],w=buf[ic+k];
      triangles[t+k]=a;triangles[t+k+3]=v-a;triangles[t+k+6]=w-a;
      bounds[b+k]=Math.min(a,v,w); bounds[b+k+3]=Math.max(a,v,w);
      bounds[b+k+6]=(a+v+w)/3;
      span=Math.max(span,bounds[b+k+3]-bounds[b+k]);
    }
    for(let j=0;j<3;j++)spans[idx[i+j]]=Math.max(spans[idx[i+j]],span);
    // Perforated and cutout surfaces receive light but do not occlude as solid panels.
    if(kind===4||kind===7)continue;
    const x=bounds[b+6],y=bounds[b+7],z=bounds[b+8];
    const nx=buf[ia+3],ny=buf[ia+4],nz=buf[ia+5];
    const lit=(dx,dy,dz)=>{
      const dd=dx*dx+dy*dy+dz*dz+.055;
      return Math.max(0,dx*nx+dy*ny+dz*nz)/Math.sqrt(dd)/(1+.061*dd);
    };
    const l=lit(-3.7-x,6.42-y,2.8-z),r=lit(3.7-x,6.42-y,2.8-z);
    const top=lit(limit(x,-1.9,1.9)-x,7.53-y,limit(z,2.4,12)-z);
    const ambient=.17+.1*ny;
    triangles[t+9] =Math.min(.92,al.r*rho*(ambient+.98*l+.54*r+.55*top)+em.r*ei);
    triangles[t+10]=Math.min(.92,al.g*rho*(ambient+.88*l+.73*r+.66*top)+em.g*ei);
    triangles[t+11]=Math.min(.92,al.b*rho*(ambient+.77*l+.98*r+.77*top)+em.b*ei);
    nt++;
  }
}
for(const b of batches)extract(b);
// Binned surface-area heuristic. Each node occupies 8 float words. In a leaf the
// negative final word is the primitive count, otherwise the two words are child offsets.
const ids=Uint32Array.from({length:nt},(_,i)=>i), nodes=new Float32Array(nt*16+8);
const bins=10,work=new Float64Array(7*bins),cost=new Float64Array(bins);
let next=0,deepest=0;
function build(lo,hi,level){
  const n=next;next+=8;deepest=Math.max(deepest,level);
  for(let d=0;d<3;d++){nodes[n+d]=Infinity;nodes[n+3+d]=-Infinity}
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  for(let j=lo;j<hi;j++){
    const b=ids[j]*9;
    for(let d=0;d<3;d++){
      nodes[n+d]=Math.min(nodes[n+d],bounds[b+d]);
      nodes[n+d+3]=Math.max(nodes[n+d+3],bounds[b+d+3]);
      min[d]=Math.min(min[d],bounds[b+d+6]);max[d]=Math.max(max[d],bounds[b+d+6]);
    }
  }
  const count=hi-lo;
  let best=Infinity,axis=-1,split=0;
  if(count>5&&level<50){
    for(let a=0;a<3;a++){
      const range=max[a]-min[a]; if(range<1e-6)continue;
      const scale=bins/range;
      for(let i=0;i<bins*7;i+=7){
        work[i]=work[i+1]=work[i+2]=Infinity;
        work[i+3]=work[i+4]=work[i+5]=-Infinity; work[i+6]=0;
      }
      for(let j=lo;j<hi;j++){
        const b=ids[j]*9, p=7*Math.min(bins-1,((bounds[b+a+6]-min[a])*scale)|0);
        for(let d=0;d<3;d++){
          work[p+d]=Math.min(work[p+d],bounds[b+d]);
          work[p+3+d]=Math.max(work[p+3+d],bounds[b+3+d]);
        }
        work[p+6]++;
      }
      for(let s=0;s<2;s++){
        let x=Infinity,y=Infinity,z=Infinity,u=-Infinity,v=-Infinity,w=-Infinity,num=0;
        for(let j=0;j<bins-1;j++){
          const i=s?bins-1-j:j,p=7*i;
          x=Math.min(x,work[p]);y=Math.min(y,work[p+1]);z=Math.min(z,work[p+2]);
          u=Math.max(u,work[p+3]);v=Math.max(v,work[p+4]);w=Math.max(w,work[p+5]);num+=work[p+6];
          const area=(u-x)*(v-y)+(w-z)*(u-x+v-y);
          if(!s)cost[i]=num?area*num:Infinity;
          else if(num&&area*num+cost[i-1]<best){
            best=area*num+cost[i-1];axis=a;split=min[a]+i/scale;
          }
        }
      }
    }
  }
  if(axis>=0){
    let mid=lo;
    for(let j=lo;j<hi;j++)if(bounds[ids[j]*9+6+axis]<split){
      const tmp=ids[mid];ids[mid++]=ids[j];ids[j]=tmp;
    }
    if(mid>lo&&mid<hi){
      nodes[n+6]=build(lo,mid,level+1);
      nodes[n+7]=build(mid,hi,level+1);
      return n;
    }
  }
  nodes[n+6]=lo; nodes[n+7]=-count;
  return n;
}
build(0,nt,0);
const sorted=new Float32Array(nt*12);
for(let j=0;j<nt;j++)for(let d=0;d<12;d++)sorted[j*12+d]=triangles[ids[j]*12+d];
console.log(sec()+'s BVH',nt,'occluders',next/8,'nodes',deepest,'depth');
// Nearest-hit Möller–Trumbore. Distance is in metres. The stack is reused for every ray.
const stack=new Int32Array(96);
let distance=0;
function trace(x,y,z,dx,dy,dz){
  const ix=1/(dx||1e-12),iy=1/(dy||1e-12),iz=1/(dz||1e-12);
  let closest=1.65,hit=-1,sp=1;
  stack[0]=0;
  while(sp){
    const n=stack[--sp];
    const xa=(nodes[n]-x)*ix, xb=(nodes[n+3]-x)*ix;
    let enter=Math.max(.00038,Math.min(xa,xb)),leave=Math.min(closest,Math.max(xa,xb));
    if(enter>leave)continue;
    const ya=(nodes[n+1]-y)*iy,yb=(nodes[n+4]-y)*iy;
    enter=Math.max(enter,Math.min(ya,yb));leave=Math.min(leave,Math.max(ya,yb));
    if(enter>leave)continue;
    const za=(nodes[n+2]-z)*iz,zb=(nodes[n+5]-z)*iz;
    if(Math.max(enter,Math.min(za,zb))>Math.min(leave,Math.max(za,zb)))continue;
    const left=nodes[n+6],right=nodes[n+7];
    if(right>=0){
      const dir=dx*(nodes[right]-nodes[left])+dy*(nodes[right+1]-nodes[left+1])+dz*(nodes[right+2]-nodes[left+2]);
      stack[sp++]=dir>=0?right:left;stack[sp++]=dir>=0?left:right;
      continue;
    }
    for(let q=12*left,end=12*(left-right);q<end;q+=12){
      const bx=sorted[q+6],by=sorted[q+7],bz=sorted[q+8];
      const px=dy*bz-dz*by,py=dz*bx-dx*bz,pz=dx*by-dy*bx;
      const ax=sorted[q+3],ay=sorted[q+4],az=sorted[q+5];
      const det=ax*px+ay*py+az*pz;
      if(Math.abs(det)<1e-10)continue;
      const tx=x-sorted[q],ty=y-sorted[q+1],tz=z-sorted[q+2];
      const u=(tx*px+ty*py+tz*pz)/det;if(u<0||u>1)continue;
      const qx=ty*az-tz*ay,qy=tz*ax-tx*az,qz=tx*ay-ty*ax;
      const v=(dx*qx+dy*qy+dz*qz)/det;if(v<0||u+v>1)continue;
      const t=(bx*qx+by*qy+bz*qz)/det;
      if(t>.00038&&t<closest){closest=t;hit=q}
    }
  }
  distance=closest;
  return hit;
}
// A cosine-weighted Fibonacci pattern on the local hemisphere.
const xs=[],ys=[],zs=[];
for(let j=0;j<samples;j++){
  const u=(j+.5)/samples,a=j*2.399963229728653;
  xs.push(Math.cos(a)*Math.sqrt(u));ys.push(Math.sin(a)*Math.sqrt(u));zs.push(Math.sqrt(1-u));
}
let rays=0,hits=0,sum=0,minLum=1,maxLum=0;
function bake(batch){
  const {m,spans,vao}=batch,data=vao[1],count=data.length/11,values=new Uint16Array(count);
  const kind=m.userData.kind;
  for(let i=0;i<count;i++){
    const k=11*i;
    const nx=data[k+3],ny=data[k+4],nz=data[k+5];
    const x=data[k]+nx*.0012,y=data[k+1]+ny*.0012,z=data[k+2]+nz*.0012;
    const sign=nz>=0?1:-1,a=-1/(sign+nz),b=nx*ny*a;
    const ux=1+sign*nx*nx*a,uy=sign*b,uz=-sign*nx;
    const vx=b,vy=sign+ny*ny*a,vz=-ny;
    let occ=0,r=0,g=0,blue=0;
    for(let j=0;j<samples;j++){
      const u=xs[j],v=ys[j],w=zs[j];
      const hit=trace(x,y,z,u*ux+v*vx+w*nx,u*uy+v*vy+w*ny,u*uz+v*vz+w*nz);
      rays++;
      if(hit<0)continue;
      hits++;
      const d=distance;
      occ+=(1-d/1.65)/(1+d*2.65+d*d*5);
      const transport=(1-d/1.65)/(1+d*.71);
      r+=transport*sorted[hit+9];g+=transport*sorted[hit+10];blue+=transport*sorted[hit+11];
    }
    // Avoid interpolating strong corner dirt across walls and large uninterrupted panels.
    const weight=(kind===5?.06:kind===1?.44:1)/Math.sqrt(1+spans[i]*spans[i]*.93);
    const tintScale=.36*weight/samples;
    const lum=limit(1-.51*weight*occ/samples+g*tintScale,.5,1.1375);
    const cr=limit(8+Math.round((r-g)*tintScale*200),0,15);
    const cb=limit(8+Math.round((blue-g)*tintScale*200),0,15);
    values[i]=Math.round((lum-.5)*400)|(cr<<12)|(cb<<8);
    sum+=lum;minLum=Math.min(minLum,lum);maxLum=Math.max(maxLum,lum);
  }
  return values;
}

// Optional local retouch after a mesh-only fix. Leave the environment
// unset for a full solve, especially if area lights or walls were changed.
let cache={},reused=0;
if(process.env.SGC_REUSE_BAKE){
 const source=fs.readFileSync(process.env.SGC_REUSE_BAKE,'utf8');
 assert(source.startsWith('// Generated by tools/bake.cjs at '+samples+' cosine-weighted rays'));
 cache=JSON.parse(source.slice(source.indexOf('const bakedData=')+16,source.indexOf('};')+1))
}
// Workers share only the read-only acceleration structures. Evaluate chunks
// out of order but encode in original vertex order, like the serial solver.
async function parallel(count) {
 const {Worker}=require('node:worker_threads');
 const shared=a=>{const out=new Float32Array(new SharedArrayBuffer(a.byteLength));out.set(a);return out};
 const common={nodes:shared(nodes.subarray(0,next)),sorted:shared(sorted),samples,xs,ys,zs};
 const source=[
  "'use strict';const {parentPort,workerData}=require('node:worker_threads');",
  "const {nodes,sorted,samples,xs,ys,zs}=workerData,stack=new Int32Array(96);",
  'let rays,hits,sum,minLum,maxLum,distance=0;', 'const limit='+limit+';',String(trace),String(bake),
  'parentPort.on("message",batch=>{rays=hits=sum=0;minLum=1;maxLum=0;const values=bake(batch);',
  'parentPort.postMessage({values,rays,hits,sum,minLum,maxLum},[values.buffer])})'
 ].join('\n');
 const tasks=[];
 for(const b of batches){
   const data=b.vao[1];
   if(cache[bakeKey(data,b.vao[2])])continue;
   b.result=new Uint16Array(data.length/11);
   for(let i=0;i<b.result.length;i+=14336)tasks.push([b,i,Math.min(i+14336,b.result.length)]);
 }
 let todo=0,done=0;
 await Promise.all(Array.from({length:Math.min(count,tasks.length)},()=>new Promise((resolve,reject)=>{
  const w=new Worker(source,{eval:true,workerData:common});
  function send(){
    if(todo>=tasks.length){w.terminate().then(resolve,reject);return}
    const [b,i,end]=tasks[todo++],data=b.vao[1].slice(11*i,11*end),spans=b.spans.slice(i,end);
    w.once('message',r=>{
     b.result.set(r.values,i);rays+=r.rays;hits+=r.hits;sum+=r.sum;
     minLum=Math.min(minLum,r.minLum);maxLum=Math.max(maxLum,r.maxLum);
     if(++done%32===0)console.log(sec()+'s bake',done+'/'+tasks.length);
     send()
    });
    w.postMessage({m:{userData:{kind:b.m.userData.kind}},vao:{1:data},spans},[data.buffer,spans.buffer]);
  }
  w.once('error',reject);send()
 })));
}
const bakedData={};
async function solve(){
const workers=Math.min(8,Math.max(1,parseInt(process.env.SGC_BAKE_THREADS,10)||1));
if(workers>1)await parallel(workers);
let total=0,blob=0;
for(const b of batches){
  const data=b.vao[1],idx=b.vao[2],key=bakeKey(data,idx);
  if(cache[key]){
    bakedData[key]=cache[key];blob+=cache[key].length;reused+=data.length/11;total+=data.length/11;continue
  }
  const values=b.result||bake(b),encoded=encode(values);
  assert(!bakedData[key] || bakedData[key]===encoded,'Bake key collision '+key);
  bakedData[key]=encoded;blob+=encoded.length;
  const copy=data.slice();
  assert(applyBake(copy,idx,b.m),'Decode failed');
  for(let i=0;i<values.length;i++){
    const v=values[i],lum=.5+(v&255)/400;
    const r=lum+((v>>>12)-8)*.005,blue=lum+(((v>>>8)&15)-8)*.005;
    assert(Math.abs(copy[11*i+8]-data[11*i+8]*r)<1e-5);
    assert(Math.abs(copy[11*i+9]-data[11*i+9]*lum)<1e-5);
    assert(Math.abs(copy[11*i+10]-data[11*i+10]*blue)<1e-5);
  }
  total+=values.length;
  if(values.length>15000)console.log(sec()+'s',total+'/'+vertices);
}
assert.equal(rays,samples*(vertices-reused));
const source='// Generated by tools/bake.cjs at '+samples+' cosine-weighted rays per static vertex.\n'+
  'const bakedData='+JSON.stringify(bakedData,null,1)+';\n'+bakeKey+'\n'+applyBake+'\n';
const miss=batches[0].vao[1].slice();miss[0]+=.025;
assert.equal(applyBake(miss,batches[0].vao[2],batches[0].m),false);
const t0=performance.now();
for(const {vao,m} of batches)assert(applyBake(vao[1],vao[2],m));
const decodeMs=(performance.now()-t0).toFixed(2);
fs.writeFileSync(process.env.SGC_BAKE_DEST||src('baked'),source);
console.log({seconds:sec(),samples,rays,hits,batches:batches.length,vertices,reused,mean:sum/(vertices-reused),
  minLum,maxLum,rawBytes:12*vertices,base64Bytes:blob,sourceBytes:source.length,
  gzipBytes:zlib.gzipSync(source).length,decodeMs});
}
solve().catch(err=>{console.error(err);process.exitCode=1});
