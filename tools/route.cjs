'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const grey=process.argv.includes('--grey'),events={},pad={connected:true,mapping:'standard',index:0,id:'sim',buttons:Array.from({length:16},()=>({pressed:false,value:0})),axes:[0,0,0,0]};
const win={addEventListener(n,f){(events[n]??=[]).push(f)}},ctx=new Proxy({},{get:(_,key)=>key==='data'?[]:()=>ctx});
const dom={...win,hasFocus:()=>true,createElement:()=>({getContext:()=>ctx})};
const files=['clock','core','industry','operations','room','camera','facility',...grey?[]:['passage']];
const l=Function('window','document','navigator','module',files.map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n;\n')+'\nreturn {makeCamera,newCamera,makeRoom,Group,makeFacility,facilityPlan,stateAt}')(win,dom,{getGamepads:()=>[pad]});
const scene=new l.Group(),room=l.makeRoom(scene),nav=grey?l.facilityPlan():l.makeFacility(scene),cam=l.newCamera();
let pressed=[],t=0,age=-1,distance=0,maxY=0;
const rig=l.makeCamera(cam,win,c=>pressed.push(c),room.obstacles.concat(nav.obstacles||[]),nav);
const p=nav.player;
function tick(n=1){while(n--){
 const dt=(t%17===2?.106:1/60),{x,z}=p,y=cam.position.y;
 t++;nav.tick(dt);if(age>=0)age+=dt;
 rig.update(dt,l.stateAt(t/60,age),'walk',0,{bob:false});
 distance+=Math.hypot(p.x-x,p.z-z);maxY=Math.max(maxY,Math.abs(y-cam.position.y));
}}
function go(x,z,mayBlock=false){
 for(let i=0;i<620;i++){
  const a=x-p.x,b=z-p.z,d=Math.hypot(a,b),v=Math.min(1,.175+d*2.9);
  if(d<.039)break;
  pad.axes[0]=a/d*v;pad.axes[1]=b/d*v;tick();
 }
 pad.axes.fill(0);tick(22);
 if(!mayBlock)assert.ok(Math.hypot(p.x-x,p.z-z)<.15,JSON.stringify({want:[x,z],p}));
}
function door(i,blocked=false){
 const d=nav.doors[i];assert.equal(nav.near(),d);assert.equal(d.press(),!blocked);tick(165)
}
tick();go(-2.87,8.8);go(-5.4,8.8,true);assert.ok(p.x>-4.2);door(0);go(-4.38,8.8);door(0,true);
go(-5.5,8.8);door(0);assert.equal(nav.doors[0].open,0);
go(-12.6,8.8);go(-12.6,11.50);go(-12.6,14);assert.ok(Math.abs(cam.position.y-2.718)<.01);
go(-12.6,16.2);go(-5.92,16.2);door(1);go(-3.73,16.3);door(1);go(-2.6,16.45);go(-1.20,16.63);go(0,16.58);go(0,15.92);
assert.equal(nav.near(),'terminal');age=0;tick(1640);assert.ok(age>28.55);
go(0,16.58);go(-1.2,16.63);go(-2.6,16.45);go(-3.73,16.3);door(1);go(-6,16.2);
go(-12.6,16.2);go(-12.6,8.8);go(-5.42,8.8);door(0);go(-2.25,8.8);go(0,11.2);assert.equal(nav.zone(p.x,p.z),'gate');assert.ok(maxY<.145);
console.log({grey,distance,maxY,age,t,obstacles:nav.bounds.length+(nav.obstacles||[]).length,position:cam.position.toArray()});

