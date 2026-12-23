'use strict';
// node tools/products46.cjs
// Collect the high resolution inspection plates and check the exported buffers.
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const shots=[...require('../qa/studio46/shots.json'),...require('../qa/studio46extra/shots.json').map(s=>({...s,folder:'studio46extra'}))];
const items=[...require('../qa/glb46/manifest.json'),...require('../qa/glb46extra/manifest.json').map(s=>({...s,folder:'glb46extra'}))];
const names={crt:'Beeldbuis',phone:'Telefoon',palm:'Handscanner',console:'Bedienkast',keys:'Toetsenbord',mouse:'Muis',pc:'Systeemeenheid',chair:'Bureaustoel',dial:'Adresconsole',mic:'Microfoon',cup:'Mok',headset:'Headset',servicePad:'Hulptoetsenblok',rackModule:'Rackinstrument',reader:'Badgelezer'};
const kinds=['Product','Clay','Draadmodel','Detail','Achterzijde'];
const root='qa/producten46',dst='qa/modellen46';
fs.mkdirSync(root,{recursive:true});fs.mkdirSync(dst,{recursive:true});
assert.equal(shots.length,75);assert.equal(items.length,15);
assert.deepEqual(new Set(items.map(x=>x.id)),new Set(Object.keys(names)));
assert.deepEqual(new Set(shots.map(x=>x.id)),new Set(Object.keys(names)));
const seen=new Set();
for(const {index,id,view,folder:originalFolder='studio46'} of shots){
 const source='qa/'+originalFolder+'/'+index+'.png',bytes=fs.readFileSync(source);
 assert.equal(bytes.readUInt32BE(16),1920);assert.equal(bytes.readUInt32BE(20),1440);
 const folder=path.join(root,names[id]);fs.mkdirSync(folder,{recursive:true});
 const target=path.join(folder,(view+1)+'-'+names[id]+'-'+kinds[view]+'.png');
 assert(!seen.has(target));seen.add(target);fs.copyFileSync(source,target)
}
let text='# Stargate Command 4.6 • Productmodellen\n\n'+
 'Deze vijftien producten vertegenwoordigen alle achttien families van klasse S plus de stoel, mok en headset. Van de rekken is een representatief instrument opgenomen. Het hulptoetsenblok en de badgelezer zijn voor inspectie van hun montageplaats gehaald.\n\nDe scene gebruikt meters en een verticale Y-as. Een breedte van 0,404 m is 404 mm. Controleer bij import de eenheidsconversie. De draaipunten van de groepen en de lokale montagetransformaties zijn behouden. De afzonderlijke meshes hebben driehoeken. De bewerkbare vormprofielen en generators staan in de broncode.\n\n'+
 'De GLB-bestanden bevatten het hoge detailniveau en ingesloten afbeeldingen. De schermen zijn stilgezet tijdens een kiescyclus. De WebGL-verlichting, de dynamische tekst en procedurele gebruikssporen horen bij de demo. De materialen in de export gebruiken de gangbare glTF metaal- en ruwheidswaarden. Snoeren die bij de werkbank horen blijven deels in het scenemodel. De uiteinden van enkele doorvoeren lopen onder het lokale blad.\n\n'+
 '| Model | Onderdelen incl. groepen | Driehoeken | Materialen |\n|---|---:|---:|---:|\n';
for(const {id,nodes,triangles,materials,folder='glb46'} of items){
 const file='qa/'+folder+'/'+id+'.glb',b=fs.readFileSync(file);
 assert.equal(b.readUInt32LE(0),0x46546c67);assert.equal(b.readUInt32LE(4),2);
 assert.equal(b.readUInt32LE(8),b.length);
 const size=b.readUInt32LE(12),g=JSON.parse(b.subarray(20,20+size).toString()),off=28+size;
 assert.equal(size%4,0);assert.equal(g.buffers[0].byteLength+off,b.length);
 assert.equal(g.nodes.length,nodes);assert.equal(g.materials.length,materials);
 const access=i=>{
  const a=g.accessors[i],v=g.bufferViews[a.bufferView],n={SCALAR:1,VEC2:2,VEC3:3}[a.type]*a.count,
    T={5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType];
  assert.equal(v.byteLength,T.BYTES_PER_ELEMENT*n);
  return new T(b.buffer,b.byteOffset+off+v.byteOffset,n)
 };
 let tris=0;const hit=new Set();
 function visit(i){
  assert(!hit.has(i));hit.add(i);
  const x=g.nodes[i];if(x.matrix){assert.equal(x.matrix.length,16);assert(x.matrix.every(Number.isFinite))}
  if(x.mesh!=null)for(const p of g.meshes[x.mesh].primitives){
    const P=access(p.attributes.POSITION),N=access(p.attributes.NORMAL),I=access(p.indices);
    assert(P.every(Number.isFinite));assert.equal(P.length,N.length);
    assert(I.every(j=>j*3<P.length));assert.equal(I.length%3,0);
    for(let k=0;k<N.length;k+=3)assert(Math.abs(1-Math.hypot(N[k],N[k+1],N[k+2]))<.0003);
    if(g.materials[p.material].pbrMetallicRoughness.baseColorTexture)assert.equal(access(p.attributes.TEXCOORD_0).length*3,2*P.length);
    tris+=I.length/3;
  }
  for(const node of x.children||[])visit(node);
 }
 visit(0);assert.equal(hit.size,nodes);assert.equal(tris,triangles);
 for(const img of g.images||[]){const v=g.bufferViews[img.bufferView];assert.equal(b.readUInt32BE(off+v.byteOffset),0x89504e47)}
 text+='| '+names[id]+' | '+nodes+' | '+tris+' | '+materials+' |\n';
 fs.copyFileSync(file,path.join(dst,names[id]+'.glb'))
}
fs.writeFileSync(dst+'/LEESMIJ.md',text);
fs.writeFileSync(root+'/Cameras.json',JSON.stringify(shots.map(({index,folder,id,view,...camera})=>({file:names[id]+'/'+(view+1)+'-'+names[id]+'-'+kinds[view]+'.png',id,view,...camera})),null,2));
console.log(seen.size,'plates',items.length,'validated binary glTF scenes');