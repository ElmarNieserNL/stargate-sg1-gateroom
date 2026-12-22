'use strict';
// node tools/iris-input.cjs — exercise the actual controls and clock without WebGL.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const assert = require('node:assert/strict'), test = require('node:test');
const {newCamera, THREE} = require('../src/core.js');
const read = file => fs.readFileSync(path.resolve(__dirname, '../src', file), 'utf8');
const noop = () => {};
const near = (x, y, msg='') => assert.ok(Math.abs(x-y)<1e-6, msg+' '+x+' != '+y);

function session(storage=new Map()) {
  const dom = new Map(), pads = [];
  function element(tag='') {
    const listeners = {};
    return {
      tagName:tag.toUpperCase(), options:[], add(item){this.options.push(item)},
      set id(id){dom.set(id,this)}, appendChild:noop, blur:noop,
      append(...nodes){
        for(const v of nodes){if(this.last)this.last.nextElementSibling=v;this.last=v}
      },
      addEventListener(type,fn){(listeners[type]??=[]).push(fn)},
      emit(type,ev){for(const fn of listeners[type]||[])fn({preventDefault:noop,...ev})}
    };
  }
  for(const [,tag,id] of read('layout.html').matchAll(/<(\w+)[^>]*\sid="([^"]+)"/g))element(tag).id=id;
  const get = id => {assert.ok(dom.has(id),'Unknown control '+id);return dom.get(id)};
  get('codes').getContext = () => ({clearRect:noop,fillRect:noop,fillText:noop});
  const win=element(), doc={...element(),getElementById:get,createElement:element,hasFocus:()=>true};
  const pad={index:0,id:'Simulated controller',mapping:'standard',connected:true,axes:[0,0,0,0],
    buttons:Array.from({length:18},()=>({pressed:false,value:0}))};
  let now=1000,frame,nav,rig,draw;
  const fakeModel=()=>({update:noop,obstacles:[]});
  const ctx=vm.createContext({window:win,document:doc,navigator:{getGamepads:()=>pads},
    localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
    console:{error:e=>{throw e}},performance:{now:()=>now},innerWidth:1920,innerHeight:1080,
    devicePixelRatio:1,location:{search:''},URLSearchParams,Option:function(text,value){this.value=value},
    requestAnimationFrame:cb=>{frame=cb},setTimeout:noop,clearTimeout:noop,
    makeAudio:()=>({setVolume:noop,start:noop,update:noop,suspend:noop,resume:noop}),
    newCamera,Group:THREE.Group,makeRoom:fakeModel,makeRing:fakeModel,makeDeck:fakeModel,drawOpsGlyph:noop});
  const run = name => vm.runInContext(read(name+'.js'),ctx,{filename:name+'.js'});
  for(const name of ['clock','camera','views4','facility','renderer','tour'])run(name);
  const cameraFactory=ctx.makeCamera;
  ctx.makeCamera=(...args)=>rig=cameraFactory(...args);
  // Keep the original plan object because its closures need the camera's player reference.
  ctx.makeFacility=()=>nav=Object.assign(ctx.facilityPlan(),fakeModel());
  ctx.makeRenderer=()=>({gpu:'simulation',gl:{getExtension:()=>null,getError:()=>0},stats:{},
    render(cam,s,opts,w,h,sample){draw={s,opts,w,h,sample,fov:cam.fov}}});
  function tick(count=1,ms=100){for(let i=0;i<count;i++)frame(now+=ms)}
  function key(code,ev={}){win.emit('keydown',{code,...ev});win.emit('keyup',{code})}
  function button(i,held=true){Object.assign(pad.buttons[i],{pressed:held,value:+held});tick()}
  function field(id,value){
    const el=get(id);
    if(el.type==='checkbox')el.checked=value;
    else {
      if(el.tagName==='SELECT')assert.ok(el.options.some(v=>v.value===String(value)),id+' lacks '+value);
      el.value=String(value);
    }
    el.oninput();el.onchange?.();
  }
  run('main');tick();
  const status=()=>win.Gateroom.status, state=()=>status().state;
  assert.equal(status().mode,'home');
  key('Enter');tick();assert.equal(status().mode,'walk');
  return {status,state,tick,key,field,get,win,nav,rig,button,draw:()=>draw,
    settings:[...dom.keys()].filter(k=>/^(basic|quality|adjust)-/.test(k)),
    connect(){pads.push(pad);tick(2)},disconnect(){pads.pop();tick(2)}};
}

test('Keyboard remapping, persisted settings and ignored input',()=>{
  const storage=new Map(), {key,tick,state,status,get,field}=session(storage);
  assert.equal(status().opts.irisKey,'KeyI');
  for(const ev of [{repeat:true},{ctrlKey:true},{metaKey:true},{altKey:true},
    {target:get('adjust-irisKey')},{target:get('photoextra-iris')}])key('KeyI',ev);
  assert.equal(state().irisState,'IRIS_OPEN');
  const keys=get('adjust-irisKey').options.map(o=>o.value);
  assert.ok(keys.length>1);
  for(const code of keys){
    key('Escape');field('adjust-irisKey',code);field('basic-q',4);key('Enter');tick(3);
    assert.equal(status().opts.irisKey,code);
    assert.equal(get('irisKey').textContent,code.slice(-1));
    if(code!=='KeyI'){key('KeyI');assert.equal(state().irisState,'IRIS_OPEN')}
    key(code);assert.equal(state().irisState,'IRIS_CLOSING');tick(23);
    assert.equal(state().irisState,'IRIS_CLOSED');key(code);tick(23);
    assert.equal(state().irisState,'IRIS_OPEN');
  }
  const fresh=session(storage);
  assert.equal(fresh.status().opts.irisKey,keys.at(-1));
  fresh.key(keys.at(-1));assert.equal(fresh.state().irisState,'IRIS_CLOSING');
});

test('Settings options, ranges, checkboxes and profile changes reach renderer',()=>{
  const {key,field,get,status,tick,settings,draw}=session();
  key('Escape');
  for(const id of settings){
    const el=get(id), option=id.split('-')[1], old=status().opts[option];
    const values=el.type==='checkbox'?[!old]:el.type==='range'?[el.min,el.max]:el.options.map(v=>v.value);
    for(const v of [...values,old]){
      field(id,v);
      assert.equal(String(status().opts[option]),String(v),id);
    }
  }
  for(let q=0;q<6;q++){
    field('basic-q',q);field('basic-resolution',1920);key('Enter');tick();
    const {opts,w,h}=draw();
    assert.equal(opts.q,q);assert.equal(opts.fluid,q);assert.equal(opts.dynamic,q<3);
    assert.equal(w,Math.round(opts.scale*1920));assert.equal(h,Math.round(opts.scale*1080));
    key('Escape');
  }
});

test('Dial and shutdown interlocks, menu pause, attenuation and reset',()=>{
  const {key,tick,state,get}=session();
  key('KeyI');tick(8);const phase=state().iris;
  assert.ok(phase>0&&phase<1);key('KeyE');assert.equal(state().age,-1);
  key('Escape');tick(30);near(state().iris,phase);key('Enter');tick(18);
  assert.equal(state().irisState,'IRIS_CLOSED');key('KeyE');assert.equal(state().age,-1);
  key('KeyI');tick(8);key('KeyI');key('KeyE');
  assert.equal(state().irisState,'IRIS_OPENING');assert.equal(state().age,-1);
  tick(16);key('KeyE');near(state().age,0);
  for(let i=0;i<286;i++){
    key('KeyI');assert.equal(state().irisState,'IRIS_OPEN');tick();
  }
  key('KeyI');tick(23);assert.equal(state().irisState,'IRIS_CLOSED');
  near(state().light,1);assert.ok(state().illumination<.02);
  key('KeyE');near(state().close,0);tick(8);key('KeyI');
  assert.equal(state().irisState,'IRIS_CLOSED');tick(10);assert.equal(state().age,-1);
  key('Escape');get('backHome').onclick();assert.equal(state().irisState,'IRIS_OPEN');
});

test('All photo presets apply the camera, activation, shutter and doors',()=>{
  const {key,tick,state,status,rig,field,draw}=session();
  key('KeyP');tick();assert.equal(rig.views.length,91);
  for(const [index,v] of rig.views.entries()){
    field('photofields-view',index+1);tick(2);
    const s=state(), shot=draw();
    assert.equal(status().photo.speed,0);
    assert.deepEqual([...status().position],[...v.position],v.name);near(shot.fov,v.fov,v.name);
    if(v.age!==undefined)near(s.age,v.age,v.name);
    if(v.doors)assert.deepEqual([...s.doors],[...v.doors],v.name);
    near(s.iris,v.iris||0,v.name);near(shot.s.iris,s.iris,v.name);
    near(status().photo.iris,s.iris,v.name);
    assert.equal(s.irisDirection,v.dir||0,v.name);
    assert.ok(!(s.burst>0&&s.iris>0),v.name);
  }
});

test('Photo scrubbing, single frame, motion, playback speed and peak preset',()=>{
  const {key,tick,state,status,field,get,draw}=session();
  key('KeyP');tick();get('openPortal').onclick();field('photoextra-iris',1);tick(10);
  assert.equal(state().irisState,'IRIS_CLOSED');assert.equal(status().sample,8);
  key('KeyI');tick(3);const phase=state().iris;
  assert.ok(phase>0&&phase<1);assert.equal(state().irisState,'IRIS_OPENING');
  key('Period');near(state().iris,phase-1/24/2.16);const paused=state().iris;tick(8);
  near(state().iris,paused);field('photofields-speed',.5);tick(2);near(state().iris,paused-.1/2.16);
  get('peak').onclick();near(state().burst,1);near(state().iris,0);
  field('photoextra-iris',.67);near(state().iris,0);near(status().photo.iris,0);
  field('photofields-time',28.55);field('photoextra-iris',.64);tick();
  near(draw().s.iris,.64);assert.equal(draw().sample,0);
  field('photofields-time',28.54);near(state().iris,0);
  field('photofields-time',0);field('photoextra-iris',.4);key('KeyP');tick(25);
  assert.ok([0,1].includes(state().iris),'Walking must not leave the shutter half open');
});

test('L1 edge detection and photo-mode descent',()=>{
  const {button,tick,state,status,get,connect,disconnect}=session();
  const prompt=get('toggle').innerHTML;
  connect();assert.equal(get('irisKey').textContent,'L1');
  assert.notEqual(get('toggle').innerHTML,prompt);
  button(4);tick(35);assert.equal(state().irisState,'IRIS_CLOSED');
  button(4,false);button(4);button(4,false);tick(24);assert.equal(state().irisState,'IRIS_OPEN');
  button(1);button(1,false);assert.equal(status().mode,'photo');const y=status().position[1];
  button(4);tick(4);button(4,false);assert.ok(status().position[1]<y);
  assert.equal(state().irisState,'IRIS_OPEN');
  button(1);button(1,false);disconnect();assert.equal(get('irisKey').textContent,'I');
  assert.equal(get('toggle').innerHTML,prompt);
});

test('Palm reader, terminal button and controller interlocks',()=>{
  const {nav,key,tick,state,status,get,connect,button}=session();
  Object.assign(nav.player,{x:.61,z:15.94,yaw:0,pitch:-.5});tick();key('KeyE');
  assert.equal(status().mode,'walk');assert.equal(state().irisState,'IRIS_CLOSING');tick(24);
  Object.assign(nav.player,{x:0,z:16.1,pitch:0});tick();key('KeyE');
  assert.equal(status().mode,'console');assert.equal(get('irisToggle').disabled,false);
  // The first console tick has zero elapsed time and must preserve a fresh command.
  get('irisToggle').onclick();tick(3);assert.equal(state().irisState,'IRIS_OPENING');
  assert.equal(get('irisToggle').disabled,true);
  tick(23);assert.equal(state().irisState,'IRIS_OPEN');connect();
  button(15);button(15,false);assert.equal(state().address,'Chulak');
  button(0);button(0,false);tick(2);assert.equal(get('irisToggle').disabled,true);
  button(4);button(4,false);assert.equal(state().irisState,'IRIS_OPEN');
  key('KeyE');assert.equal(state().age,-1);tick(3);assert.equal(get('irisToggle').disabled,false);
  button(4);button(4,false);tick(24);assert.equal(state().irisState,'IRIS_CLOSED');
  button(1);button(1,false);assert.equal(status().mode,'walk');
});

test('A closed idle shutter blocks walking from either side',()=>{
  const {nav,key,win,tick,state}=session();
  key('KeyI');tick(24);assert.equal(state().irisState,'IRIS_CLOSED');
  for(const side of [1,-1]){
    Object.assign(nav.player,{x:0,z:side*1.1,yaw:0});
    const code=side>0?'KeyW':'KeyS';
    win.emit('keydown',{code});tick(16);win.emit('keyup',{code});tick(6);
    assert.ok(nav.player.z*side>.2,'Walked through a closed Iris from z='+side*1.1);
  }
});
