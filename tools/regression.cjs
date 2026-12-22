'use strict';
// Run with node tools/regression.cjs. No GPU, browser, model generators or packages.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict');
const {stateAt,timeline}=require('../src/clock.js');
const {newCamera,THREE}=require('../src/core.js');
fs.mkdirSync(path.join(__dirname,'..','qa'),{recursive:true});
const root=path.resolve(__dirname,'..'),result={status:'running',node:process.version,
  scope:'Isolated CPU logic. Simulated DOM, inputs and time. No graphics, models, audio or physical gamepad.',
  passed:[],aborted:0,completed:0,restarts:0,locks:0};
const noop=()=>{},near=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' != '+b);
const save=()=>fs.writeFileSync(path.join(root,'qa/regression.json'),JSON.stringify(result,null,2)+'\n');
const element=()=>{const events={};return {append:noop,appendChild:noop,blur:noop,add:noop,
  addEventListener(type,fn){(events[type]??=[]).push(fn)},
  removeEventListener(type,fn){events[type]=events[type].filter(f=>f!==fn)},
  emit(type,e={}){for(const fn of events[type]||[])fn({preventDefault:noop,...e})}}};
const dom={},get=id=>dom[id]??=element(),win=element(),doc={...element(),getElementById:get,
  createElement(){return {...element(),set id(name){dom[name]=this}}},hasFocus:()=>true};
const pads=[],device={index:1,id:'Test pad',mapping:'standard',connected:true,axes:[0,0,0,0],
  buttons:Array.from({length:18},()=>({pressed:false,value:0}))};
let now=1000,frame,rig,cam,draws=0,renderWidth=0,upscaled=false;
const fakeModel=()=>({update:noop,obstacles:[]});
const ctx=vm.createContext({window:win,document:doc,navigator:{getGamepads:()=>pads},
  console:{error:e=>{throw e}},performance:{now:()=>now},innerWidth:1920,innerHeight:1080,
  devicePixelRatio:1,location:{search:''},URLSearchParams,Option:function(){},
  requestAnimationFrame:cb=>{frame=cb},setTimeout:noop,clearTimeout:noop,
  makeAudio:()=>({setVolume:noop,start:noop,update:noop,suspend:noop,resume:noop}),
  makeRenderer:()=>({gpu:'simulation',gl:{getExtension:()=>null,getError:()=>0},stats:{},
    render(camera,state,opts,w){draws++;renderWidth=w;upscaled=opts.resolve}}),
  makeRoom:fakeModel,makeRing:fakeModel,makeDeck:fakeModel,Group:THREE.Group,
  presets:Array.from({length:6},(_,q)=>({name:'Test '+q,scale:1})),newCamera:()=>cam=newCamera()});
function run(file){vm.runInContext(fs.readFileSync(path.join(root,'src',file+'.js'),'utf8'),ctx,{filename:file+'.js'})}
function tick(count=1,ms=125){for(let i=0;i<count;i++)frame(now+=ms)}
function key(code){win.emit('keydown',{code})}
function button(i,held=true){Object.assign(device.buttons[i],{pressed:held,value:+held});tick()}
function idle(s){assert.equal(s.age,-1);assert.equal(s.close,-1);assert.equal(s.locked,0);
  assert.equal(s.light,0);assert.equal(s.burst,0);assert.equal(s.spin,0);near(s.angle,0)}
try{
  run('clock');run('camera');
  const factory=ctx.makeCamera;ctx.makeCamera=(...args)=>rig=factory(...args);
  run('main');tick();
  const status=()=>win.Gateroom.status,state=()=>status().state;
  const home=()=>{key('Escape');assert.equal(status().mode,'menu');get('backHome').onclick();tick();
    assert.equal(status().mode,'home');idle(state());key('Enter');tick();assert.equal(status().mode,'walk')};
  idle(state());key('Enter');tick();
  // E is locked during opening. Leaving for the home screen interrupts the sequence.
  for(let n=0;n<64;n++){
    key('KeyE');tick(1+(n*35)%228);const current=state();
    assert.ok(current.age>0&&current.age<28.55);key('KeyE');assert.equal(state().age,current.age);
    assert.equal(state().close,-1);home();result.aborted++;
    key('KeyE');near(state().age,0);result.restarts++;
    let locks=0;
    for(let i=1;i<=231;i++){
      tick();const s=state();near(s.age,i/8);
      assert.ok(s.locked===locks||s.locked===locks+1);locks=s.locked;
      assert.ok(s.light>=0&&s.light<=1&&s.burst>=0&&s.burst<=1&&Number.isFinite(s.angle));
    }
    assert.equal(locks,7);result.locks+=locks;near(state().light,1);near(state().burst,0);
    key('KeyE');near(state().close,0);tick(8);const fade=state().light;
    assert.ok(fade>0&&fade<1);key('KeyE');near(state().close,1);tick(5);idle(state());result.completed++;
  }
  result.passed.push('64 home aborts, 64 immediate restarts, 64 full dials and shutdowns');
  for(let i=0;i<7;i++){
    const t=i*3.6;
    assert.equal(Math.sign(stateAt(t+1,t+1).spin),i%2?1:-1);
    near(stateAt(t+2.6,t+2.6).spin,0);
    for(let d of [-.00001,.00001])assert.equal(stateAt(0,t+2.5+.54*1.1+d).locked,i+Number(d>0));
  }
  near(stateAt(0,26.4).burst,0);near(stateAt(0,27.1).burst,1);near(stateAt(0,28.22).burst,0);
  assert.ok(stateAt(0,31,1.59999).close>=0);idle(stateAt(0,31,1.6));
  for(const [mode,start,end] of [['cinema',54,134],['bench',4,34]]){
    idle(timeline(start-.001,mode));near(timeline(start,mode).age,0);
    near(timeline(start+27.1,mode).burst,1);near(timeline(end,mode).close,0);idle(timeline(end+1.601,mode));
    for(const shot of rig[mode])for(const t of [shot.start,shot.end-.0001]){
      rig.update(0,timeline(t,mode),mode,t);
      assert.equal(rig.shotName,shot.name);assert.ok([...cam.position.toArray(),...cam.rotation.toArray(),cam.fov].every(Number.isFinite));
    }
  }
  assert.equal(rig.views.length,40);assert.equal(rig.view(0),null);assert.equal(rig.view(41),null);
  result.passed.push('Spin, lock instants, surge, shutdown, cinematic and benchmark cut boundaries');
  home();key('KeyW');tick(103);near(cam.position.z,-4.425);assert.ok(!rig.onMetal);
  win.emit('keyup',{code:'KeyW'});key('KeyE');key('KeyS');tick(25);assert.ok(cam.position.z>.5);assert.ok(rig.onMetal);
  win.emit('keyup',{code:'KeyS'});key('KeyW');tick(24);near(cam.position.z,.48);
  win.emit('blur');tick();near(rig.speed,0);home();key('KeyD');tick(40);assert.ok(cam.position.x>3.38&&cam.position.x<=4.11001, "Zijwand of obstakel");
  win.emit('blur');tick();home();
  doc.pointerLockElement=get('screen');doc.emit('mousemove',{movementX:100,movementY:50});tick();near(cam.rotation.y,-.213);
  doc.pointerLockElement=null;get('screen').emit('pointerdown',{button:0,pointerId:1,clientX:80,clientY:100});
  win.emit('pointermove',{pointerId:1,clientX:60,clientY:70});tick();near(cam.rotation.y,-.1704);
  result.passed.push('Wall, ramp, rear exit, active aperture, blur, pointer movement and drag');
  home();pads.push({mapping:'',connected:true,axes:[-1,0,1,1]},device);
  device.axes=[.065,-.075,.086,.099];tick(5);near(cam.position.z,11.2);near(cam.rotation.y,0);
  device.axes=[0,-1,.6,-.1];tick(8);assert.ok(cam.position.z<10&&cam.rotation.y<-.4);
  device.axes=[0,0,0,0];tick(5);button(2);tick(4);assert.equal(state().lights,false);button(2,false);
  button(0);button(0,false);tick(4);assert.ok(state().age>0);button(9);button(9,false);
  assert.equal(status().mode,'menu');const frozen=state().age;tick(8);near(state().age,frozen);
  button(0);button(0,false);assert.equal(status().mode,'walk');
  button(1);button(1,false);assert.equal(status().mode,'photo');const before=state().age;
  key('Period');near(state().age,before+1/24);button(1);button(1,false);assert.equal(status().mode,'walk');
  button(3);button(3,false);assert.equal(status().mode,'cinema');button(3);button(3,false);assert.equal(status().mode,'walk');
  // Hold a constant right stick after the initial response ramp. The yaw must
  // track wall time, including refresh rates that don't divide the FPS limit.
  const field=(id,value)=>{const el=get(id);el.value=String(value);el.oninput()};
  device.axes=[0,0,1,0];
  for(const [hz,cap] of [[60,0],[120,60],[144,60],[144,90],[240,120],[60,30]]){
    key('Escape');field('quality-limit',cap);key('Enter');
    const interval=1000/hz;
    tick(1+hz,interval);
    const start=cam.rotation.y,first=draws;
    tick(4*hz,interval);
    assert.equal(draws-first,4*(cap||hz));
    near(start-cam.rotation.y,4*2.35);
  }
  result.passed.push('Constant right-stick yaw over full rotations at 60/120/144/240 Hz and capped output');
  key('Escape');field('quality-limit',0);get('basic-dynamic').checked=true;get('basic-dynamic').oninput();key('Enter');
  tick(1,1000/60);
  const initial=renderWidth;
  for(let i=0;i<60;i++)tick(1,(i%4?1:2)*1000/60);
  assert.ok(renderWidth<initial,'16/33ms judder should lower dynamic scale');
  const reduced=renderWidth;
  tick(180,1000/60);assert.equal(renderWidth,reduced,'do not immediately raise scale after a drop');
  tick(60,40);assert.ok(renderWidth<reduced,'sustained 25 fps should also lower the scale');
  const movingWidth=renderWidth;assert.equal(upscaled,true);
  device.axes=[0,0,0,0];tick(45,1000/60);
  assert.equal(renderWidth,initial,'restore chosen scale after releasing the right stick');
  assert.equal(upscaled,false,'restore output-size postprocessing too');
  for(let i=0;i<150;i++){
    tick(1,i%3?16.67:50);assert.equal(renderWidth,initial,'no resolution loss while stationary');
  }
  device.axes=[0,0,0,-.8];tick(3,1000/60);
  assert.equal(renderWidth,movingWidth,'pitch-only motion uses the previous motion budget');
  device.axes=[0,0,0,0];tick(45,1000/60);
  key('KeyW');tick(3,1000/60);assert.equal(renderWidth,movingWidth,'walking uses motion budget');
  win.emit('keyup',{code:'KeyW'});tick(60,1000/60);assert.equal(renderWidth,initial);
  doc.pointerLockElement=get('screen');doc.emit('mousemove',{movementX:24,movementY:0});
  tick(1,1000/60);assert.equal(renderWidth,movingWidth,'mouse turns also count');
  doc.pointerLockElement=null;tick(20,1000/60);assert.equal(renderWidth,initial);
  result.passed.push('Still detail and full-size post restored after controller, keyboard and mouse motion');
  device.axes=[0,0,1,0];key('Escape');get('basic-dynamic').checked=false;get('basic-dynamic').oninput();key('Enter');
  tick(120,1000/30);assert.equal(renderWidth,initial,'fixed scale must stay fixed');
  result.passed.push('Dynamic resolution responds to intermittent missed refreshes and respects the fixed-scale setting');
  pads.pop();tick();assert.equal(rig.gamepad,'');rig.dispose();
  result.passed.push('Simulated standard pad, drift, sticks, deduplication, modal actions, frame step and disconnect');
  result.status='pass';save();console.log(result);
}catch(error){result.status='fail';result.error=String(error);save();throw error}
