'use strict';
// Offline conversion of the WebGL scene at rest to a single self-contained GLB.
// Run "node tools/export.cjs" from a checkout with Playwright and local Chrome.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const destination = path.join(root,'work','Gateroom-SG1-v2.glb');
async function bake() {
  const scene = new Group(), room = new Group(), deck = new Group();
  const hall = makeRoom(room);
  makeDeck(deck);
  const gate = makeRing(scene);
  const idle = stateAt(0);
  hall.update(idle, 3);
  gate.update(idle, 3);
  const modelJSON = {
    asset:{version:'2.0', generator:'SGC Stage 5 procedural mesh exporter'},
    scene:0, scenes:[{name:'Level 28',nodes:[]}],
    nodes:[], meshes:[], materials:[], accessors:[], bufferViews:[],
    images:[], textures:[], buffers:[{byteLength:0}]
  };
  const out = modelJSON;
  const chunks = [];
  let bytes = 0, fixed=0, dropped=0;
  const mats = new Map(), maps = new Map();
  function view(a,target){
    const blob = {buffer:0,byteOffset:bytes,byteLength:a.byteLength};
    if(target)blob.target=target;
    const pad=(4-a.byteLength%4)%4;
    chunks.push(a);
    if(pad)chunks.push(new Uint8Array(pad));
    bytes+=a.byteLength+pad;
    return out.bufferViews.push(blob)-1;
  }
  function accessor(array,n,position=false){
    const idx = n===1;
    const a = {bufferView:view(array, idx?34963:34962),componentType:idx?5125:5126,
      count:array.length/n,type:idx?'SCALAR':'VEC'+n};
    if(position){
      a.min=[Infinity,Infinity,Infinity];a.max=a.min.map(x=>-x);
      for (let i=0;i<array.length;i++) {
        a.min[i%3]=Math.min(a.min[i%3],array[i]);a.max[i%3]=Math.max(a.max[i%3],array[i]);
      }
    }
    return out.accessors.push(a)-1;
  }
  function srgb(v){
    const x=v/255;
    return Math.round(255*(x<=.0031308?12.92*x:1.055*Math.pow(x,1/2.4)-.055));
  }
  function texture(t,kind,tag){
    if(maps.has(t))return {index:maps.get(t)};
    const img=t.image;
    let c=img;
    if(img.data){
      const {width:w,height:h,data}=img;
      c=document.createElement('canvas');c.width=w;c.height=h;
      const ctx=c.getContext('2d'), raw=ctx.createImageData(w,h);
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const i=4*((h-1-y)*w+x), j=4*(y*w+x);
        const r=data[i],g=data[i+1],b=data[i+2];
        if(kind==='normal')raw.data.set([r,255-g,b,255],j);
        else if(kind==='roughness')raw.data.set([255,g,255,255],j);
        else raw.data.set([srgb(r),srgb(g),srgb(b),255],j);
      }
      ctx.putImageData(raw,0,0);
    }
    const data=atob(c.toDataURL('image/png').split(',')[1]);
    const u=new Uint8Array(data.length);
    for(let i=0;i<u.length;i++)u[i]=data.charCodeAt(i);
    const name=tag+' '+kind;
    const source=out.images.push({name,mimeType:'image/png',bufferView:view(u)})-1;
    const index=out.textures.push({name,source})-1;
    maps.set(t,index);
    return {index};
  }
  const grid=document.createElement('canvas');grid.width=grid.height=64;
  const gc=grid.getContext('2d');
  gc.fillStyle='#ffffff';gc.fillRect(0,0,64,5);gc.fillRect(0,59,64,5);
  gc.fillRect(0,0,9,64);gc.fillRect(55,0,9,64);
  const grate={image:grid};
  function material(m,tag) {
    if(mats.has(m))return mats.get(m);
    const kind=m.userData.kind||0;
    const type=['Finish','Concrete','Paint','Glass','Grating','Floor','Tread','Stencil'][kind] || 'Surface';
    const label=tag+' '+type+' '+String(mats.size+1).padStart(2,'0');
    const p={baseColorFactor:[...m.color.toArray(),m.opacity],metallicFactor:m.metalness,roughnessFactor:m.roughness};
    const entry={name:label,pbrMetallicRoughness:p,doubleSided:true};
    if(m.transparent)entry.alphaMode='BLEND';
    if(m.map)p.baseColorTexture=texture(m.map,'base',label);
    if(kind===7){entry.alphaMode='MASK';entry.alphaCutoff=.42;}
    if(kind===4){
      p.baseColorTexture=texture(grate,'grating',label);
      entry.alphaMode='MASK';entry.alphaCutoff=.45;
    }
    if(m.normalMap)entry.normalTexture=texture(m.normalMap,'normal',label);
    if(m.roughnessMap)p.metallicRoughnessTexture=texture(m.roughnessMap,'roughness',label);
    if(m.emissiveMap)entry.emissiveTexture=texture(m.emissiveMap,'base',label);
    const e=m.emissive.toArray().map(v=>v*m.emissiveIntensity);
    if(Math.max(...e)>0){
      const intensity=Math.max(...e,1);
      entry.emissiveFactor=e.map(x=>x/intensity);
      if(intensity>1) {
        out.extensionsUsed=['KHR_materials_emissive_strength'];
        entry.extensions={KHR_materials_emissive_strength:{emissiveStrength:intensity}};
      }
    }
    const index=out.materials.push(entry)-1;
    mats.set(m,index);
    return index;
  }
  function node(name,parent,transform) {
    const n={name};
    if(transform&&transform.some((v,i)=>Math.abs(v-ident()[i])>1e-8)) n.matrix=Array.from(transform);
    const index=out.nodes.push(n)-1;
    if(parent)(parent.children??=[]).push(index);
    else out.scenes[0].nodes.push(index);
    return n;
  }
  function vec(dst,j,m,a,k,point){
    for(let d=0;d<3;d++)dst[j+d]=m[d]*a[k]+m[d+4]*a[k+1]+m[d+8]*a[k+2]+(point?m[d+12]:0);
  }
  function part(name,items,parent,transform){
    const m=items[0][0].material;
    const mi=material(m,parent.name);
    const objName=name||out.materials[mi].name;
    const nodeRef=node(objName,parent,transform);
    let nv=0,ni=0;
    for(const [o] of items){
      nv+=o.geometry.attributes.position.count;
      ni+=o.geometry.index.array.length;
    }
    const pos=new Float32Array(nv*3), normal=new Float32Array(nv*3), uv=new Float32Array(nv*2);
    const colors=m.vertexColors?new Float32Array(nv*3):null;
    const indices=new Uint32Array(ni);
    let offset=0,ic=0;
    for(const [o,A] of items) {
      const attrs=o.geometry.attributes, p=attrs.position.array,n=attrs.normal.array,u=attrs.uv.array,c=attrs.color?.array;
      const length=attrs.position.count;
      for(let i=0;i<length;i++){
        const j=(i+offset)*3,k=(i+offset)*2;
        vec(pos,j,A,p,i*3,true);vec(normal,j,A,n,i*3,false);
        const s=Math.hypot(normal[j],normal[j+1],normal[j+2]);
        if(!(s>0))throw Error('Missing normal in '+objName);
        for(let d=0;d<3;d++){
          normal[j+d]/=s;
          if(colors)colors[j+d]=Math.min(1,Math.max(0,c?.[i*3+d]??1));
        }
        uv[k]=u[i*2];uv[k+1]=1-u[i*2+1];
        if(m.userData.kind===7){uv[k]=1-u[i*2+1];uv[k+1]=1-u[i*2];}
        if(m.userData.kind===4) {
          uv[k]=(pos[j]+.21)*32;uv[k+1]=(pos[j+2]+.21)*13.4;
        }
      }
      const ii=o.geometry.index.array;
      for(let k=0;k<ii.length;k+=3) {
        const a=ii[k]+offset,b=ii[k+1]+offset,c=ii[k+2]+offset, j=3*a;
        const vector=idx=>[pos[3*idx]-pos[j],pos[3*idx+1]-pos[j+1],pos[3*idx+2]-pos[j+2]];
        const axis=cross(vector(b),vector(c));
        if(dot(axis,axis)<1e-20){dropped++; continue;}
        const flip=dot(axis,[0,1,2].map(d=>normal[j+d]+normal[b*3+d]+normal[c*3+d]))<0;
        if(flip)fixed++;
        indices[ic++]=a;indices[ic++]=flip?c:b;indices[ic++]=flip?b:c;
      }
      offset+=length;
    }
    const attributes={POSITION:accessor(pos,3,true),NORMAL:accessor(normal,3)};
    if(m.map||m.userData.kind===4)attributes.TEXCOORD_0=accessor(uv,2);
    if(colors)attributes.COLOR_0=accessor(colors,3);
    const primitive={attributes,indices:accessor(indices.subarray(0,ic),1),material:mi};
    nodeRef.mesh=out.meshes.push({name:objName,primitives:[primitive]})-1;
  }
  // Bake only static subtrees. The ring pivot and all individual part pivots remain local.
  function groupStatic(name,root){
    const parent=node(name), batches=new Map();
    function collect(o,A){
      const M=mul(A,model(o));
      if(o.isMesh){
        if(!batches.has(o.material))batches.set(o.material,[]);
        batches.get(o.material).push([o,M]);
      }
      for(const child of o.children)collect(child,M);
    }
    collect(root,ident());
    for(const list of batches.values())part(null,list,parent);
  }
  groupStatic('Room',room);groupStatic('Ramp and floor',deck);
  const assembly=node('Ring',null,model(gate.root));
  for(const o of gate.root.children){
    if(!o.isMesh)throw Error('Unexpected non-mesh in gate assembly');
    part(o.name,[[o,ident()]],assembly,model(o));
  }
  out.buffers[0].byteLength=bytes;
  const b64=await new Promise((resolve,reject)=>{
    const r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.onerror=reject;r.readAsDataURL(new Blob(chunks));
  });
  return {out,b64,fixed,dropped};
}
function encode(out,b64) {
  const json=JSON.stringify(out), length=Buffer.byteLength(json);
  const text=Buffer.alloc((length+3)&~3,0x20);text.write(json);
  const binary=Buffer.from(b64,'base64');
  const header=Buffer.alloc(20), binHeader=Buffer.alloc(8);
  header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(28+text.length+binary.length,8);
  header.writeUInt32LE(text.length,12);header.write('JSON',16);
  binHeader.writeUInt32LE(binary.length,0);binHeader.write('BIN\0',4);
  return Buffer.concat([header,text,binHeader,binary]);
}
function verify(buf){
  assert.equal(buf.toString('ascii',0,4),'glTF');assert.equal(buf.readUInt32LE(4),2);
  assert.equal(buf.readUInt32LE(8),buf.length);assert.equal(buf.toString('ascii',16,20),'JSON');
  const e=20+buf.readUInt32LE(12),doc=JSON.parse(buf.toString('utf8',20,e)),base=e+8;
  assert.equal(base%4,0);assert.equal(buf.toString('ascii',e+4,e+8),'BIN\0');
  assert.equal(buf.readUInt32LE(e),buf.length-base);assert.equal(doc.buffers[0].byteLength,buf.length-base);
  for(const v of doc.bufferViews){assert.equal(v.byteOffset%4,0);assert(v.byteLength>0&&v.byteOffset+v.byteLength<=buf.length-base);}
  for(const image of doc.images){const v=doc.bufferViews[image.bufferView];assert.equal(buf.readUInt32BE(base+v.byteOffset),0x89504e47);}
  const arrays=doc.accessors.map(a=>{
    const v=doc.bufferViews[a.bufferView],type=a.componentType===5125?Uint32Array:Float32Array;
    const data=new type(buf.buffer,buf.byteOffset+base+v.byteOffset,v.byteLength/4);
    assert.equal(a.count*({SCALAR:1,VEC2:2,VEC3:3}[a.type]),data.length);
    assert(data.every(Number.isFinite));
    return data;
  });
  let triangles=0,vertices=0,error=0,backwards=0;
  for(const m of doc.meshes)for(const p of m.primitives){
    const a=p.attributes,pos=arrays[a.POSITION],n=arrays[a.NORMAL],idx=arrays[p.indices];
    assert.equal(idx.length%3,0);assert.equal(pos.length,n.length);
    assert(idx.every(v=>v<pos.length/3));assert(doc.materials[p.material]);
    if(a.TEXCOORD_0!=null)assert.equal(arrays[a.TEXCOORD_0].length,pos.length/3*2);
    if(a.COLOR_0!=null)assert(arrays[a.COLOR_0].every(x=>x>=0&&x<=1));
    for(let i=0;i<n.length;i+=3)error=Math.max(error,Math.abs(1-Math.hypot(n[i],n[i+1],n[i+2])));
    for(let i=0;i<idx.length;i+=3) {
      const a=3*idx[i],b=3*idx[i+1],c=3*idx[i+2];
      const x=pos[b]-pos[a],y=pos[b+1]-pos[a+1],z=pos[b+2]-pos[a+2];
      const u=pos[c]-pos[a],v=pos[c+1]-pos[a+1],w=pos[c+2]-pos[a+2];
      const nx=d=>n[a+d]+n[b+d]+n[c+d];
      if((y*w-v*z)*nx(0)+(z*u-w*x)*nx(1)+(x*v-u*y)*nx(2)<-1e-12)backwards++;
    }
    triangles+=idx.length/3;vertices+=pos.length/3;
  }
  assert(error<1e-5);assert.equal(backwards,0);
  const rootNames=doc.scenes[0].nodes.map(i=>doc.nodes[i].name);
  assert.deepEqual(rootNames,['Room','Ramp and floor','Ring']);
  const ring=doc.nodes.find(o=>o.name==='Ring');assert(Math.abs(ring.matrix[13]-3.16)<1e-6);
  assert(ring.children.some(i=>doc.nodes[i].name.includes('Address carriage')));
  console.log({bytes:buf.length,vertices,triangles,meshes:doc.meshes.length,materials:doc.materials.length,images:doc.images.length,
    roots:rootNames,ringChildren:ring.children.length,normalError:error,backwards});
}
(async()=>{
  if(process.argv[2]==='--check')return verify(fs.readFileSync(destination));
  const {chromium}=require('playwright');
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const page=await browser.newPage();
    for(const name of ['clock','core','industry','operations','room','deck','ring'])await page.addScriptTag({path:path.join(root,'src',name+'.js')});
    const {out,b64,fixed,dropped}=await page.evaluate(bake);
    const bytes=encode(out,b64);
    console.log({fixed,dropped});verify(bytes);
    fs.mkdirSync(path.dirname(destination),{recursive:true});fs.writeFileSync(destination,bytes);
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
