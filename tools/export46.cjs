'use strict';
// node tools/export46.cjs qa/glb46  [comma-separated list of studio props]
// node tools/export46.cjs qa/glb46extra extra
// Keep object pivots, subassemblies, material slots and real-world metres.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const {bench}=require('./studio46.cjs');
function serialize(id){
 const g={asset:{version:'2.0',generator:'SC 4.6 / workshop'},scene:0,scenes:[{name:id,nodes:[0]}],nodes:[],meshes:[],materials:[],images:[],textures:[],bufferViews:[],accessors:[],buffers:[]};
 const chunks=[],materials=new Map(),textures=new Map(),meshes=new Map();
 let pos=0,count=0;
 const ensure=(a,msg)=>{if(!a)throw Error(id+' '+msg)};
 function view(data,target){
   const b=new Uint8Array(data.buffer,data.byteOffset,data.byteLength),byteOffset=pos;
   chunks.push(b);pos+=Math.ceil(b.length/4)*4;
   return g.bufferViews.push({buffer:0,byteOffset,byteLength:b.length,target})-1
 }
 function accessor(a,n,type,element=false,bounds=false){
   const floats=a instanceof Float32Array;
   ensure(a.length>0&&a.length%n===0,'size');
   let low=new Array(n).fill(Infinity),high=new Array(n).fill(-Infinity);
   for(let j=0;j<a.length;j++){
    ensure(isFinite(a[j]),'nonfinite');
    low[j%n]=Math.min(low[j%n],a[j]);high[j%n]=Math.max(high[j%n],a[j])
   }
   return g.accessors.push({bufferView:view(a,element?34963:34962),componentType:floats?5126:a instanceof Uint16Array?5123:5125,count:a.length/n,type,...(bounds?{min:low,max:high}:{})})-1
 }
 function texture(t){
   if(textures.has(t))return textures.get(t);
   let c=t.image;
   if(c.data){
    const src=c;c=document.createElement('canvas');c.width=src.width;c.height=src.height;
    c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(src.data),src.width,src.height),0,0)
   }
   const img=Uint8Array.from(atob(c.toDataURL('image/png').split(',')[1]),x=>x.charCodeAt(0));
   const source=g.images.push({mimeType:'image/png',bufferView:view(img)})-1;
   let key={index:g.textures.push({source})-1};textures.set(t,key);return key
 }
 const sat=x=>Math.min(1,Math.max(0,x));
 function material(m){
   if(materials.has(m))return materials.get(m);
   let kind=m.userData.kind||0,tag=({2:'Enamel',8:'Steel',14:'Rubber',20:'ABS',21:'Fabric',22:'Brushed',24:'CRT',25:'Legend',26:'Paper',27:'Glaze'})[kind]||'Finish';
   const tex=m.map?texture(m.map):undefined;
   const obj={name:tag+' '+(g.materials.length+1),pbrMetallicRoughness:{baseColorFactor:[...m.color.toArray().map(sat),m.opacity],metallicFactor:sat(m.metalness),roughnessFactor:sat(m.roughness),baseColorTexture:tex},
    doubleSided:m.side===2,emissiveFactor:m.emissive.toArray().map(x=>sat(x*m.emissiveIntensity)),extras:{kind}};
   if(m.transparent)obj.alphaMode='BLEND';
   if(m.emissiveMap)obj.emissiveTexture=texture(m.emissiveMap);
   const v=g.materials.push(obj)-1;materials.set(m,v);return v
 }
 function part(o,label){
   let a=o.geometry.attributes,m=o.material,ma=material(m),memo=meshes.get(o.geometry);
   if(memo?.has(ma))return memo.get(ma);
   if(!memo){memo=new Map();meshes.set(o.geometry,memo)}
   const p=a.position.array,n=new Float32Array(a.normal.array),nv=p.length/3;
   const idx=o.geometry.index?.array||Array.from({length:nv},(_,i)=>i);
   ensure(idx.length%3===0&&idx.every(i=>i>=0&&i<nv),'triangle index');
   ensure(n.length===p.length,'normals');
   for(let i=0;i<n.length;i+=3){
     const d=Math.hypot(n[i],n[i+1],n[i+2]);ensure(d>1e-8,'zero normal');
     for(let j=0;j<3;j++)n[i+j]/=d;
   }
   const at={POSITION:accessor(new Float32Array(p),3,'VEC3',false,true),NORMAL:accessor(n,3,'VEC3')};
   if(a.uv&&a.uv.array.length===nv*2){
    let uv=new Float32Array(a.uv.array);
    if(!m.map?.image?.data)for(let k=1;k<uv.length;k+=2)uv[k]=1-uv[k];
    at.TEXCOORD_0=accessor(uv,2,'VEC2')
   }else ensure(!m.map,'missing uv');
   if(a.color){const c=new Float32Array(a.color.array).map(sat);ensure(c.length===nv*3,'colors');at.COLOR_0=accessor(c,3,'VEC3')}
   const prim={mode:4,attributes:at,indices:accessor(nv>65535?new Uint32Array(idx):new Uint16Array(idx),1,'SCALAR',true),material:ma};
   const v=g.meshes.push({name:label,primitives:[prim]})-1;memo.set(ma,v);return v
 }
 function node(o,root=false){
  const k=g.nodes.length,label=o.name||(root?id:id+' '+(o.isMesh?'part ':'assembly ')+String(k).padStart(3,'0'));
  const r={name:label};g.nodes.push(r);
  if(!root)r.matrix=Array.from(model(o));
  if(o.isMesh){r.mesh=part(o,label);count+=g.accessors[g.meshes[r.mesh].primitives[0].indices].count/3}
  const children=o.children.filter(c=>c.visible&&c.userData.propLOD!=='far').map(c=>node(c));
  if(children.length)r.children=children;
  return k
 }
 node(window.propRoots[id],true);
 if(!g.images.length){delete g.images;delete g.textures}
 g.buffers.push({byteLength:pos});
 const meta=new TextEncoder().encode(JSON.stringify(g)),jlen=4*Math.ceil(meta.length/4),total=jlen+pos+28;
 const b=new Uint8Array(total),v=new DataView(b.buffer),set=(i,x)=>v.setUint32(i,x,true);
 set(0,0x46546c67);set(4,2);set(8,total);set(12,jlen);set(16,0x4e4f534a);b.fill(32,20,20+jlen);b.set(meta,20);
 set(20+jlen,pos);set(24+jlen,0x004e4942);
 chunks.forEach((c,j)=>b.set(c,28+jlen+g.bufferViews[j].byteOffset));
 let str='';for(let i=0;i<b.length;i+=16384)str+=String.fromCharCode(...b.subarray(i,i+16384));
 return {data:btoa(str),id,triangles:count,nodes:g.nodes.length,meshes:g.meshes.length,materials:g.materials.length,bytes:total}
}
(async()=>{
 const dir=process.argv[2]||'qa/glb46';fs.mkdirSync(dir,{recursive:true});
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const p=await browser.newPage();await p.setContent('<canvas id="canvas"></canvas>');
  for(const name of ['clock','core','gpu','industry','operations','room','deck','ring','passage','facility','iris'])await p.addScriptTag({path:'src/'+name+'.js'});
  await p.evaluate(bench,{items:process.argv[3]||'all',geometryOnly:true});
  const catalog=await p.evaluate(()=>window.catalog);
  const items=[];
  for(const id of catalog){
   const {data,...info}=await p.evaluate(serialize,id);
   const b=Buffer.from(data,'base64');assert.equal(b.readUInt32LE(8),b.length);
   const n=b.readUInt32LE(12),g=JSON.parse(b.subarray(20,n+20).toString());
   assert.equal(g.buffers[0].byteLength,b.length-n-28);
   for(const a of g.bufferViews){assert(a.byteOffset%4===0);assert(a.byteOffset+a.byteLength<=g.buffers[0].byteLength)}
   assert(g.nodes.every(x=>!x.children||x.children.every(i=>i<g.nodes.length)));
   fs.writeFileSync(path.join(dir,id+'.glb'),b);items.push(info);console.log(id,info.triangles,info.nodes,info.bytes)
  }
  fs.writeFileSync(path.join(dir,'manifest.json'),JSON.stringify(items,null,2))
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
