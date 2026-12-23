'use strict';
// node tools/door46.cjs [--trace]
// Conservative, continuous clearance test. The complete translation envelope
// of each panel component must clear every fixed mesh of both casings, the
// adjoining room walls and the passage. Units: metres. No GPU or texture IO.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const ctx=new Proxy({}, {get(){return ()=>ctx}}),dom={createElement:()=>({getContext:()=>ctx})};
const files=['clock','core','industry','room','operations','facility','passage'];
const code=files.map(name=>{
 let s=fs.readFileSync(path.join(__dirname,'..','src',name+'.js'),'utf8');
 if(name==='core'&&process.argv.includes('--trace'))
  s=s.replace('this.geometry=g;', 'this.at=new Error().stack.split("\\n").slice(2,5).join(" ");this.geometry=g;');
 return s+'\n'
}).join(';');
const kit=Function('document',code+'return {Group,model,mul,inverseRigid,airlocks,makeBulkheads,makePassage,makeRoom}')(dom);
const scene=new kit.Group(),lock=kit.makeBulkheads(scene),hubs=scene.children.slice();
kit.makePassage(scene);kit.makeRoom(scene);
assert.equal(hubs.length,2);
const margin=.00001;
for(const [i,hub] of hubs.entries()){
 const label=kit.airlocks[i][3],leaves=hub.children.filter(o=>o.userData.dynamic);
 assert.equal(leaves.length,2,label);
 const set=(a,t)=>lock.update({doors:[a,a],t});
 set(1,0);
 const travel=leaves.map(leaf=>leaf.position.x);
 assert.deepEqual(travel,[-.888,.888]);
 set(.5,Math.PI/92);
 const bounce=leaves.map(leaf=>Math.abs(leaf.position.y));
 assert(bounce.every(v=>Math.abs(v-.0015)<1e-8));
 set(0,0);
 const stat=[],dyn=[];
 function scan(o,parent,slot=-1){
  const m=kit.mul(parent,kit.model(o));
  if(o.userData.dynamic){
   slot=leaves.indexOf(o);
   if(slot===-1)return
  }
  if(o.isMesh){
   const p=o.geometry.attributes.position.array,l=[Infinity,Infinity,Infinity],u=[-Infinity,-Infinity,-Infinity];
   for(let j=0;j<p.length;j+=3)for(let k=0;k<3;k++){
    const v=m[k]*p[j]+m[4+k]*p[j+1]+m[8+k]*p[j+2]+m[12+k];
    if(v<l[k])l[k]=v;if(v>u[k])u[k]=v
   }
   const q={l,u,at:o.at};
   if(slot>=0){
    // Fixed orientation, x displacement in [0,travel], |y| <= bounce.
    l[0]+=Math.min(0,travel[slot]);u[0]+=Math.max(0,travel[slot]);
    l[1]-=bounce[slot];u[1]+=bounce[slot];dyn.push(q)
   }else stat.push(q)
  }
  for(const c of o.children)scan(c,m,slot)
 }
 scan(scene,kit.inverseRigid(kit.model(hub)));
 assert(dyn.length>0&&stat.length>0);
 let intersections=0;
 for(const d of dyn)for(const s of stat){
  if(d.l.every((a,k)=>Math.min(d.u[k],s.u[k])-Math.max(a,s.l[k])>margin)){
   if(++intersections<=6)console.error(label,'possible interference',d,s)
  }
 }
 console.log(label,{moving:dyn.length,fixed:stat.length,intersections});
 assert.equal(intersections,0,label+' swept volume')
}