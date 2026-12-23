'use strict';
function program(gl,vs,fs){
 let prog=gl.createProgram();
 for(let [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
  let sh=gl.createShader(type);gl.shaderSource(sh,'#version 300 es\nprecision highp float;\nprecision highp int;\n'+src);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh)+'\n'+src.split('\n').map((l,i)=>(i+4)+' '+l).join('\n'));
  gl.attachShader(prog,sh);gl.deleteShader(sh)
 }
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 let locs={};function l(name){return (name in locs)?locs[name]:(locs[name]=gl.getUniformLocation(prog,name))}
 return {use:()=>gl.useProgram(prog),i:(k,x)=>gl.uniform1i(l(k),x),f:(k,x)=>gl.uniform1f(l(k),x),v:(k,...x)=>gl['uniform'+x.length+'f'](l(k),...x),m:(k,x)=>gl.uniformMatrix4fv(l(k),false,x),
 tex:(k,x,idx)=>{gl.activeTexture(gl.TEXTURE0+idx);gl.bindTexture(gl.TEXTURE_2D,x);gl.uniform1i(l(k),idx)}}
}
// Eye boxes for the control desk, the aisle and the ramp, in metres.
// All four frustum corner rays must fit inside the same forward cone.
const walkBoxes=[
 {name:'desk',x:1.25,y0:2.60,y1:2.86,z0:15.3,z1:17.26},
 {name:'approach',x:1.45,y0:1.50,y1:2.90,z0:6,z1:13.8},
 {name:'near',x:1.45,y0:1.50,y1:2.90,z0:.45,z1:6}
];
const walkSlopeX=1.16,walkSlopeY=.82;
function walkRange(cam){
 const {x,y,z}=cam.position,P=cam.projection,V=cam.view;
 if(!P||!V||P[11]!==-1)return null;
 for(const box of walkBoxes){
  if(Math.abs(x)>box.x||y<box.y0||y>box.y1||z<box.z0||z>box.z1)continue;
  for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j+=2){
   // Undo the asymmetric perspective projection (including sample jitter)
   // and rotate the ray back into world space with the transposed view basis.
   const u=(i+P[8])/P[0],v=(j+P[9])/P[5];
   const dx=u*V[0]+v*V[1]-V[2],dy=u*V[4]+v*V[5]-V[6],dz=u*V[8]+v*V[9]-V[10];
   if(!(dz<0&&Math.abs(dx)<=-dz*walkSlopeX&&Math.abs(dy)<=-dz*walkSlopeY))return null
  }
  return box.name
 }
 return null
}
// Auxiliary ranges in the same index buffer. Preserve the full draw first so
// reflections, shadow maps and high quality colour passes always see every face.
function buildRanges(data,idx,dyn,compact){
 const n=idx.length,lanes=dyn?0:walkBoxes.length;
 const Index=compact?Uint16Array:Uint32Array,indices=new Index(n*(3+lanes));
 const ends=walkBoxes.map((_,j)=>n*(3+j));
 indices.set(idx);
 let f=n,p=2*n;
 for(let i=0;i<n;i+=3){
  const ia=idx[i],ib=idx[i+1],ic=idx[i+2];
  const a=ia*11,b=ib*11,c=ic*11;
  const x=data[a],y=data[a+1],z=data[a+2];
  const ux=data[b]-x,uy=data[b+1]-y,uz=data[b+2]-z;
  const vx=data[c]-x,vy=data[c+1]-y,vz=data[c+2]-z;
  const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
  // Upper bound of dot(faceNormal, eye - vertex) over the forward eye volume.
  // Never rely on artist smoothing normals for a geometric visibility decision.
  const possible=dyn||nz>=0||nx*((nx>=0?4.5:-4.5)-x)+ny*((ny>=0?8.6:0)-y)+nz*(2-z)>-1e-7;
  const office=!dyn&&z>=13.8&&data[b+2]>=13.8&&data[c+2]>=13.8;
  if(possible&&!office){indices[f++]=ia;indices[f++]=ib;indices[f++]=ic}
  // Only pre-fill depth with occluders over 0.02 square metres.
  // The colour pass still depth-tests and writes every smaller face.
  if(nx*nx+ny*ny+nz*nz>.0016){indices[p++]=ia;indices[p++]=ib;indices[p++]=ic}
  if(!lanes)continue;
  const xmin=Math.min(x,data[b],data[c]),xmax=Math.max(x,data[b],data[c]);
  const ymin=Math.min(y,data[b+1],data[c+1]),ymax=Math.max(y,data[b+1],data[c+1]);
  const zmin=Math.min(z,data[b+2],data[c+2]);
  const pad=.0001*(Math.abs(nx)+Math.abs(ny)+Math.abs(nz))+1e-7;
  for(let j=0;j<lanes;j++){
   const box=walkBoxes[j];
   // The support point gives the largest possible facing dot in the box.
   const facing=nx*((nx>=0?box.x:-box.x)-x)+ny*((ny>=0?box.y1:box.y0)-y)+nz*((nz>=0?box.z1:box.z0)-z);
   if(facing < -pad)continue;
   // At the furthest vertex, the cone bounds the entire triangle's depth interval.
   const dz=box.z1-zmin+.001,span=box.x+walkSlopeX*dz;
   if(dz<0||xmin>span||xmax< -span||ymin>box.y1+walkSlopeY*dz||ymax<box.y0-walkSlopeY*dz)continue;
   let k=ends[j];indices[k++]=ia;indices[k++]=ib;indices[k++]=ic;ends[j]=k
  }
 }
 const depth=p-2*n;
 indices.copyWithin(f,2*n,p);
 const range={front:f-n,depth};
 let tail=f+depth;
 for(let j=0;j<lanes;j++){
  const start=(3+j)*n,count=ends[j]-start;
  // Reuse the normal draw for near-duplicates and omit empty draws altogether.
  if(count>n*.90)continue;
  indices.copyWithin(tail,start,ends[j]);
  range[walkBoxes[j].name]={offset:tail,count};tail+=count
 }
 range.indices=indices.subarray(0,tail);
 return range
}

// Split the *index* stream, not the materials. Contiguous props are authored
// together, so even a material shared by every desk has local bounds. Never
// change face order, especially on labels and surfaces with a depth bias.
function propRanges(data,idx){
 const out=[],step=3*1024;
 if(idx.length<step*3)return null;
 for(let start=0;start<idx.length;start+=step){
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity],end=Math.min(start+step,idx.length);
  for(let i=start;i<end;i++){
   let base=11*idx[i];
   for(let j=0;j<3;j++){
    const v=data[base+j];if(v<min[j])min[j]=v;if(v>max[j])max[j]=v;
   }
  }
  for(let j=0;j<3;j++){min[j]-=.0004;max[j]+=.0004}
  out.push({min,max,start,end});
 }
 return out;
}
function compileScene(gl,root,fast=false){
 let groups=new Map(),moving=[],objects=0,bytes=0;
 function visit(o,parent,dyn){
 let w=mul(parent,model(o));dyn=dyn||!!o.userData.dynamic;
 if(o.isMesh){
  let m=o.material,key=dyn?o:m;objects++;
  const cluster=o.userData.cluster;
  // Keep alternative tessellations out of one another's baked shadows.
  const detail=o.userData.propLOD;
  if(detail==='far'&&!fast)return;
  if(detail)key=o;
  if(cluster && fast){
   if(o.userData.irisIndex)return;
   cluster.lod.forEach((g,level)=>groups.set(g,{m,list:[[g,ident()]],nv:g.attributes.position.count,ni:g.index.array.length,dyn:o.parent,cluster,level}));
   return
  }
  if(!groups.has(key))groups.set(key,{detail,m,list:[],nv:0,ni:0,dyn:dyn?o:null});
  let batch=groups.get(key),g=o.geometry;
  batch.list.push([g,dyn?ident():w]);batch.nv+=g.attributes.position.count;batch.ni+=g.index?g.index.array.length:g.attributes.position.count
 }
 for(let c of o.children)visit(c,w,dyn)
 }
 visit(root,ident(),false);
 const batches=[];
 for(let {detail,m,list,nv,ni,dyn,cluster,level} of groups.values()){
  if(!nv)continue;
  let data=new Float32Array(nv*11),idx=new Uint32Array(ni);
  let base=0,t=0,k=0,min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  for(let [g,A] of list){
   let a=g.attributes,p=a.position.array,n=a.normal.array,u=a.uv?.array,c=a.color?.array,ii=g.index?.array;
   for(let j=0;j<a.position.count;j++){
    for(let d=0;d<3;d++){
     let f=A[d]*p[j*3]+A[d+4]*p[j*3+1]+A[d+8]*p[j*3+2]+A[d+12];
     data[t++]=f;min[d]=Math.min(f,min[d]);max[d]=Math.max(f,max[d])
    }
    for(let d=0;d<3;d++)data[t++]=A[d]*n[j*3]+A[d+4]*n[j*3+1]+A[d+8]*n[j*3+2];
    data[t++]=u?u[j*2]:0;data[t++]=u?u[j*2+1]:0;
    for(let d=0;d<3;d++)data[t++]=c?c[j*3+d]:1
   }
   if(ii)for(let j=0;j<ii.length;j++)idx[k++]=base+ii[j];else for(let j=0;j<a.position.count;j++)idx[k++]=base+j;
   base+=a.position.count
  }
  if(!dyn&&typeof applyBake==="function")applyBake(data,idx,m);
  // Inspection and CPU intersection tools use unrolled triangles.
  // Weld only identical complete vertex records on the shared GPU die.
  if(cluster){
   const bits=new Uint32Array(data.buffer),slots=new Int32Array(1<<Math.ceil(Math.log2(nv*2)));
   let unique=0;
   for(let j=0;j<ni;j++){
    const offset=11*idx[j];let h=2166136261;
    for(let i=0;i<11;i++)h=Math.imul(h^bits[offset+i],16777619);
    let at=(h^(h>>>16))&(slots.length-1);
    while(slots[at]){
     const k=11*(slots[at]-1);let i=0;
     while(i<11&&bits[offset+i]===bits[k+i])i++;
     if(i===11)break;
     at=(at+1)&(slots.length-1)
    }
    if(!slots[at]){
     bits.copyWithin(11*unique,offset,offset+11);
     slots[at]=++unique
    }
    idx[j]=slots[at]-1
   }
   nv=unique;data=data.subarray(0,nv*11)
  }
  const compact=fast&&nv<=65535; // WebGL 2 reserves 0xffff for primitive restart.
  const range=fast&&!m.transparent&&m.userData.kind!==4&&m.userData.kind!==7?buildRanges(data,idx,dyn,compact):null;
  const indices=range?range.indices:compact?new Uint16Array(idx):idx;
  if(range)delete range.indices;
  let vao=gl.createVertexArray();gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  let offs=0;[3,3,2,3].forEach((sz,j)=>{gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,sz,gl.FLOAT,false,44,offs);offs+=sz*4});
  let instanceBuffer=null;
  if(cluster){
   instanceBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,instanceBuffer);
   gl.bufferData(gl.ARRAY_BUFFER,cluster.transforms.byteLength,gl.DYNAMIC_DRAW);
   gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,4,gl.FLOAT,false,16,0);gl.vertexAttribDivisor(4,1);
   bytes+=cluster.transforms.byteLength;
   min=[-3.1,-3.1,-.15];max=[3.1,3.1,.15]
  }
  gl.bindVertexArray(null);bytes+=data.byteLength+indices.byteLength;
  const chunks=fast&&!dyn&&!m.transparent&&Math.max(...max.map((x,j)=>x-min[j]))>1.3?propRanges(data,idx):null;
  batches.push({chunks,detail,anchor:detail?list[0][1].slice(12,15):null,m,dyn,vao,ni,min,max,range,compact,world:ident(),visible:true,cluster,level,instanceBuffer,instances:cluster?.blades.length||1})
 }
 batches.sort((a,b)=>Number(a.m.transparent)-Number(b.m.transparent));
 const levels=batches.filter(x=>x.detail);
 function pose(eye,q){
 for(let x of levels){
   // All materials of a product share one origin, even across tessellation levels.
   const a=x.anchor;
   const d2=eye?(a[0]-eye.x)**2+(a[1]-eye.y)**2+(a[2]-eye.z)**2:0;
   const near=d2<(q===5?16:6.25);
   x.visible=x.detail==='near'?near:x.detail==='far'?!near:d2<(q>=4?42:16)
 }
 for(let part of batches)if(part.dyn){let m=ident(),v=true;for(let p=part.dyn;p;p=p.parent){m=mul(model(p),m);v=v&&p.visible}if(part.cluster){
   const c=part.cluster;
   v=v&&part.level===c.level;
   m[14]+=c.blades[0].position.z;
   if(v&&part.bufferStamp!==c.stamp){
    gl.bindBuffer(gl.ARRAY_BUFFER,part.instanceBuffer);gl.bufferSubData(gl.ARRAY_BUFFER,0,c.transforms);part.bufferStamp=c.stamp
   }
  }
  part.world=m;part.visible=v}
 }
 return {batches,objects,bytes,pose}
}
function createTarget(gl,w,h,{depth=true,shadow=false,hdr=true}={}){
 let fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
 function attach(format,target,filter){
 let tex=gl.createTexture(),D=gl.TEXTURE_2D;gl.bindTexture(D,tex);gl.texStorage2D(D,1,format,w,h);
 gl.texParameteri(D,gl.TEXTURE_MAG_FILTER,filter);gl.texParameteri(D,gl.TEXTURE_MIN_FILTER,filter);
 gl.texParameteri(D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 if(shadow)gl.texParameteri(D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,target,D,tex,0);return tex
 }
 let col=shadow?null:attach(hdr?gl.RGBA16F:gl.RGBA8,gl.COLOR_ATTACHMENT0,gl.LINEAR);
 let dep=depth?attach(gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT,shadow?gl.LINEAR:gl.NEAREST):null;
 if(shadow){gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)}
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Framebuffer incompleet');
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 return {fb,w,h,col,dep,bind:()=>{gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,w,h)},free:()=>{gl.deleteFramebuffer(fb);if(col)gl.deleteTexture(col);if(dep)gl.deleteTexture(dep)}}
}
function tileNoise(N=512){
 let arr=new Uint8Array(N*N*4),seed=62418,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 let grids=[4,8,16,32,64,128,256,512].map(n=>Float32Array.from({length:n*n},rand));
 function sample(i,x,y){
  let n=4<<i,g=grids[i],u=x/N*n,v=y/N*n,a=Math.floor(u),c=Math.floor(v),b=(a+1)%n,d=(c+1)%n;
  let sx=smooth(0,1,u-a),sy=smooth(0,1,v-c);
  return (g[a+n*c]*(1-sx)+g[b+n*c]*sx)*(1-sy)+(g[a+n*d]*(1-sx)+g[b+n*d]*sx)*sy
 }
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  let h=0,f=.31,k=(y*N+x)*4;
  for(let j=0;j<8;j++){h+=f*sample(j,x,y);f*=.69}
  let grit=rand();arr[k]=clamp(h*1.065+(grit-.5)*.135)*255;
  arr[k+1]=clamp(.65*sample(4,x,y)+.35*grit)*255;arr[k+2]=clamp(sample(1,x,y)*.76+.24*sample(3,x,y))*255;arr[k+3]=255*grit
 }
 return new Texture(arr,N,N)
}
function textureBank(gl){
 let ext=gl.getExtension('EXT_texture_filter_anisotropic'),mem=0,count=0,aniso=4,all=new Set();
 const possible=ext?gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT):1;
 function get(t){
 if(!t)return null;
 let D=gl.TEXTURE_2D,img=t.image,first=!t.gpu;
 if(first){t.gpu=gl.createTexture();mem+=img.width*img.height*5.33;count++;all.add(t)}
 if(first||t.needsUpdate){
 gl.bindTexture(D,t.gpu);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,!img.data);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
 let format=t.colorSpace==='srgb'?gl.SRGB8_ALPHA8:gl.RGBA8;
 const same=!first&&img.width===t.wgpu&&img.height===t.hgpu;
 if(t.readout){
  const pixels=t.readout.getImageData(0,0,img.width,img.height).data;
  if(same)gl.texSubImage2D(D,0,0,0,img.width,img.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
  else gl.texImage2D(D,0,format,img.width,img.height,0,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
 }else if(same&&!img.data)gl.texSubImage2D(D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,img);
 else if(img.data)gl.texImage2D(D,0,format,img.width,img.height,0,gl.RGBA,gl.UNSIGNED_BYTE,img.data);
 else gl.texImage2D(D,0,format,gl.RGBA,gl.UNSIGNED_BYTE,img);
 t.wgpu=img.width;t.hgpu=img.height;
  if(first){gl.texParameteri(D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(D,gl.TEXTURE_WRAP_T,gl.REPEAT);
 if(ext)gl.texParameterf(D,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(aniso,possible));}
 gl.generateMipmap(D);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);t.needsUpdate=false;
 }
 return t.gpu
 }
 return {get,info:()=>({mem,count}),quality(n){if(n!==aniso&&ext){aniso=n;for(let t of all){gl.bindTexture(gl.TEXTURE_2D,t.gpu);gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(n,possible))}}}}
}
function outsideFrustum(o,A){
 if(o.detail&&!o.visible)return true;
 // Moving batches have local bounds. Test those against the current pose too,
 // so facing the control room no longer submits the gate behind the camera.
 if(o.dyn){
  if(!o.visible)return true;
  A=mul(A,o.world);
 }
 for(let a=0;a<3;a++)for(let s of [-1,1]){
 let d=A[15]+s*A[12+a];
 for(let j=0;j<3;j++){let v=A[4*j+3]+s*A[4*j+a];d+=v*(v>0?o.max[j]:o.min[j])}
 if(d<0)return true
 }
 return false
}
