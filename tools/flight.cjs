'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const lib=Function('module',['clock','core','camera','views4','facility','tour'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n;\n')+'\nreturn {makeTour,makeCamera,newCamera,facilityPlan,stateAt,destinations}')(undefined);
const cam=lib.newCamera(),nav=lib.facilityPlan(),rig=lib.makeCamera(cam,null,()=>{},[],nav),idle=lib.stateAt(0);
rig.update(0,idle,'photo',0);
const points=rig.views.length;assert.equal(points,91);
for(let i=1;i<=points;i++){
 const v=rig.view(i);rig.update(.016,idle,'photo',0,{fov:v.fov});
 assert.deepEqual(cam.position.toArray(),v.position,'Clamped view '+i)
}
const tour=lib.makeTour();
let previous=null,maxDelta=0,maxAngular=0;
for(let i=0;i<180*60;i++){
 const t=i/60,a=tour.sample(t);
 assert.ok([...a.eye,...a.target,a.fov,a.s.angle].every(Number.isFinite));
 if(previous){
  const delta=Math.hypot(...a.eye.map((v,j)=>v-previous.eye[j]));
  if(!tour.shots.some(s=>s.start===t)){
   maxDelta=Math.max(maxDelta,delta);
   const v=a=>a.target.map((x,j)=>x-a.eye[j]),p=v(a),q=v(previous);
   const dot=p.reduce((sum,x,j)=>sum+x*q[j],0)/(Math.hypot(...p)*Math.hypot(...q));
   maxAngular=Math.max(maxAngular,Math.acos(Math.min(1,dot))*60*180/Math.PI)
  }
  nav.doors.forEach((d,j)=>{
   if((a.eye[0]-d.x)*(previous.eye[0]-d.x)<=0&&Math.abs(d.z-a.eye[2])<.84)
    assert.ok(a.s.doors[j]>.98,'Closed crossing '+j+' '+t)
  })
 }
 previous=a
}
assert.ok(maxAngular<50&&maxDelta<.04);
for(let i=0;i<lib.destinations.length;i++){
 for(const [j,g] of lib.destinations[i].glyphs.entries()){
  const t=3.6*j+3.37,s=lib.stateAt(t,t,-1,true,i);
  assert.equal(s.locked,j+1);assert.equal(((Math.round(39*s.angle/(2*Math.PI))%39)+39)%39+1,g);
 }
}
console.log({points,tourFrames:10800,maxDelta,maxAngular,verifiedLocks:21})
