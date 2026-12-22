'use strict';
// node tools/traverse.cjs. CPU-only validation of the scene, camera and inputs.
const fs=require('node:fs'),path=require('node:path');
fs.mkdirSync(path.join(__dirname,'..','qa'),{recursive:true});
const root=path.resolve(__dirname,'..'),out=path.join(root,'qa/traverse.json');
const modes=['clock','core','industry','operations','room','deck','ring','camera'];
const result={status:'running',node:process.version,sources:modes,
  scope:'CPU camera and mesh tests with real room obstacles. Synthetic input, canvas painting stubbed. No GPU, pixels, audio or physical gamepad.',
  poses:[],routes:[],failures:[]};
const save=()=>fs.writeFileSync(out,JSON.stringify(result,null,2)+'\n');
const fail=s=>{result.failures.push(s);console.error(s)};
const check=(condition,s)=>{if(!condition)fail(s)};
const close=(a,b)=>Math.abs(a-b)<1e-5,round=a=>+a.toFixed(5);
function element(){
  const map={};
  return {addEventListener(k,f){(map[k]??=[]).push(f)},
    removeEventListener(k,f){map[k]=map[k].filter(fn=>fn!==f)},
    emit(k,d={}){for(const f of map[k]||[])f(d)}};
}
const win=element(),canvas=element(),pads=[],art=new Proxy({},{get(){return ()=>art}});
const doc={...element(),hasFocus:()=>true,createElement:()=>({getContext:()=>art})};
// Load the local scripts in build order without importing a browser or changing source.
const lib=Function('window','document','navigator','module',
  modes.map(n=>fs.readFileSync(path.join(root,'src',n+'.js'),'utf8')).join('\n;\n')+
  '\nreturn {makeCamera,newCamera,Group,makeRoom,makeDeck,makeRing,model,mul,ident,timeline,stateAt};'
)(win,doc,{getGamepads:()=>pads},undefined);
const scene=new lib.Group(),room=lib.makeRoom(scene),deck=lib.makeDeck(scene),ring=lib.makeRing(scene);
const cam=lib.newCamera(),actions=[],rig=lib.makeCamera(cam,canvas,x=>actions.push(x),room.obstacles);
const pos=()=>cam.position.toArray().map(round),idle=lib.stateAt(0),active=lib.stateAt(30,30);
result.obstacleCount=room.obstacles.length;
check(room.obstacles.length>0&&room.obstacles.every(b=>b.length===4&&b.every(Number.isFinite)),'Invalid obstacle list');

// Keep the nearest oriented bounding box as a conservative distance to geometry.
// Refresh transforms after setting ring state. Only the local bounds are cached.
const bounds=new Map();
function box(g){
  if(bounds.has(g))return bounds.get(g);
  const b=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity],a=g.attributes.position.array;
  for(let j=0;j<a.length;j+=3)for(let k=0;k<3;k++){
    b[k]=Math.min(b[k],a[j+k]);b[k+3]=Math.max(b[k+3],a[j+k]);
  }
  bounds.set(g,b);return b;
}
function clearance(){
  let best=Infinity,meshes=0;
  function visit(o,parent){
    if(!o.visible)return;
    const m=lib.mul(parent,lib.model(o));
    if(o.geometry){
      meshes++;
      const b=box(o.geometry),x=cam.position.x-m[12],y=cam.position.y-m[13],z=cam.position.z-m[14];
      let d=0;
      for(let k=0;k<3;k++){
        const i=k*4,l=Math.hypot(m[i],m[i+1],m[i+2])||1,t=(x*m[i]+y*m[i+1]+z*m[i+2])/l;
        d+=Math.max(0,b[k]*l-t,t-b[k+3]*l)**2;
      }
      if(d<best)best=d;
    }
    for(const child of o.children)visit(child,m);
  }
  visit(scene,lib.ident());result.visibleMeshes=meshes;
  return Math.sqrt(best);
}
function validateViews(){
  check(rig.views.length===40,'Expected 40 calibrated poses');
  rig.update(0,idle,'photo',0);
  for(let i=1;i<=rig.views.length;i++){
    const v=rig.view(i),state=lib.timeline(v.time),opts={fov:v.fov,roll:0};
    room.update(state,3);deck.update(state);ring.update(state,3);
    let delta=0,error=0,ok=true;
    for(const dt of [0,1/144,1/60,1/24,.12]){
      rig.update(dt,state,'photo',v.time,opts);cam.prepare(1920,1080);
      const p=cam.position.toArray(),u=v.target.map((x,k)=>x-p[k]),d=Math.hypot(...u);
      delta=Math.max(delta,Math.hypot(...v.position.map((x,k)=>x-p[k])));
      const forward=[-cam.view[2],-cam.view[6],-cam.view[10]];
      error=Math.max(error,Math.hypot(...forward.map((x,k)=>x-u[k]/d)));
      ok&&=cam.vp.every(Number.isFinite)&&close(cam.fov,v.fov)&&close(rig.focusDistance,d);
    }
    const bound=clearance();
    result.poses.push({id:i,position:pos(),fov:cam.fov,delta:round(delta),aimError:round(error),boxClearanceM:round(bound)});
    check(ok&&delta<1e-5&&error<1e-5,'Pose '+i+' changed after update');
    check(bound>.035,'Pose '+i+' near mesh bounds ('+bound.toFixed(4)+' m), inspect');
  }
  result.minBoxClearanceM=Math.min(...result.poses.map(x=>x.boxClearanceM));
  console.log('Checked',result.poses.length,'poses, mesh bounds',result.minBoxClearanceM,'m');
}
const pad={mapping:'standard',connected:true,index:1,id:'Simulated standard controller',
  axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0}))};
const pressure=(i,n)=>Object.assign(pad.buttons[i],{value:n,pressed:n>.5});
let mode,state,route,hz;
const key=(code,down)=>win.emit(down?'keydown':'keyup',{code});
function start(label,photoId=0,rate=60){
  pads.length=0;pad.axes.fill(0);for(let i=0;i<18;i++)pressure(i,0);
  actions.length=0;rig.reset();state=idle;hz=rate;mode=photoId?'photo':'walk';
  rig.update(0,state,'walk',0,{bob:false});
  if(photoId){rig.update(0,state,mode,0);rig.view(photoId)}
  route={label,mode,hz,samples:0,points:[pos()],maxDy:0,violations:0};result.routes.push(route);
}
function step(frames,...keys){
  for(const k of keys)key(k,true);
  for(let i=0;i<frames;i++){
    const y0=cam.position.y;
    rig.update(1/hz,state,mode,0,{bob:false,fov:cam.fov,deadzone:.14});
    const {x,y,z}=cam.position;route.samples++;
    route.maxDy=Math.max(route.maxDy,round(Math.abs(y-y0)));
    if(![x,y,z].every(Number.isFinite))route.violations++;
    if(mode==='walk'){
      if(Math.abs(x)>4.11001||z< -4.42501||z>13.83501)route.violations++;
      for(const [a,b,c,d] of room.obstacles){
        if(Math.hypot(Math.max(0,a-x,x-c),Math.max(0,b-z,z-d))<.23498)route.violations++;
      }
    }
  }
  for(const k of keys)key(k,false);
  route.points.push(pos());
}
function testRoutes(){
  const p=cam.position;
  start('Ramp, rear steps, return through opening and active barrier');
  step(550,'KeyW');check(close(p.z,-4.425)&&!rig.onMetal,'Rear wall unreachable');
  state=active;step(205,'KeyS');check(p.z>.5&&rig.onMetal,'Rear exit blocked');
  step(100,'KeyW');check(close(p.z,.48),'Active plane crossed');
  for(const side of [-1,1]){
    start((side<0?'Left':'Right')+' stairs and raised landing');
    step(71,side<0?'KeyA':'KeyD');step(28);step(320,'KeyW');
    check(rig.onMetal&&close(p.y,2.98)&&p.z<2.5,'Stairs inaccessible '+side);
    step(150,'KeyW');check(p.z>.5&&p.z<.6,'Ring side collision '+side);
    step(600,'KeyS');check(p.z<13.2&&p.z>12.7,'Front cabinet collision '+side);
  }
  start('Standard gamepad, sprint, active ring, analog look and disconnect');
  pads.push({mapping:'',connected:true,axes:[1,1,1,1]},pad);
  pad.axes=[.07,.08,-.09,.075];step(20);check(close(p.z,11.2)&&close(cam.rotation.y,0),'Gamepad drift');
  pressure(0,1);pressure(7,1);pad.axes=[0,-1,0,0];state=active;step(245);
  check(close(p.z,.48)&&actions.join()==='KeyE','Gamepad motion or held-button repeat');
  pad.axes=[0,0,.8,-.4];step(30);check(cam.rotation.y<-.3&&cam.rotation.x>.119,'Gamepad look');
  pads.pop();step(1);check(!rig.gamepad,'Pad disconnect');
  start('Left equipment footprint and wall at low update rate',0,15);
  step(36,'KeyA','ShiftLeft');check(close(p.x,-3.575),'Missed left wall cabinet');
  step(70,'KeyD','ShiftLeft');check(close(p.x,3.799),'Missed right wall cabinet');
  for(const [id,label,level] of [[10,'Lower',2.79],[31,'Upper',6.9]]){
    start(label+' office window outward and inward',id);
    // Level the lens without changing position, then travel along -Z through the middle.
    doc.pointerLockElement=canvas;
    doc.emit('mousemove',{movementX:cam.rotation.y/.00213*(56/cam.fov),movementY:cam.rotation.x/.00213*(56/cam.fov)});
    step(1);doc.pointerLockElement=null;
    if(id===31){step(184,'KeyD');step(48)}
    step(260,'KeyW');check(p.z<14.06&&Math.abs(p.y-level)<.3,'Window blocked from inside '+id);
    step(300,'KeyS');check(p.z>14.23,'Window blocked from outside '+id);
    step(130,'KeyD');step(40);step(320,'KeyW');check(p.z>=14.23,'Photo camera crossed solid return '+id);
  }
  start('Aircraft-height view at rear wall and ceiling',34);
  step(100,'KeyS','ShiftLeft');check(close(p.z,-4.415),'Photo rear wall');
  step(100,'Space','ShiftLeft');check(close(p.y,8.03),'Photo ceiling');
  for(const [id,k,end] of [[33,'Space',4.93],[31,'KeyQ',5.36]]){
    start('Office floor separation '+id,id,15);
    step(30,k,'ShiftLeft');check(close(p.y,end),'Office slab crossed '+id+' at 15 Hz');
  }
  start('Gamepad photo rise, descent and table-side wall',10);
  pads.push(pad);pressure(5,1);step(22);const high=p.y;
  pressure(5,0);pressure(4,1);step(45);check(high>3.1&&p.y<2.79,'Shoulder button flight');
  pressure(4,0);pad.axes=[1,0,0,0];step(240);check(close(p.x,4.31),'Right photo wall');
  for(const r of result.routes){
    check(!r.violations,'Position or obstacle violation on '+r.label);
    if(r.mode==='walk')check(r.maxDy<.26,'Vertical discontinuity on '+r.label);
  }
  rig.dispose();
}
try{
  validateViews();testRoutes();
  result.samples=result.routes.reduce((a,r)=>a+r.samples,0);
  result.status=result.failures.length?'fail':'pass';save();
  console.log(result.status,result.routes.length,'routes',result.samples,'samples',result.obstacleCount,'room exclusions');
  if(result.failures.length)process.exitCode=1;
}catch(e){fail(String(e));result.status='fail';save();throw e}
