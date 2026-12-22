'use strict';
// Browser smoke test. Inject only a standard input device. No edits to game time,
// player pose or collision geometry. Use the same hooks as a Bluetooth controller.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 const p=await b.newPage({viewport:{width:1920,height:1080}});
 const q=Number(process.argv[2]||2);
 let errs=[],shots='qa/walk4-'+q;fs.mkdirSync(shots,{recursive:true});
 p.on('pageerror',e=>{errs.push(e.message);console.error(String(e.message).slice(0,200))});
 p.on('console',m=>{if(m.type()==='log')console.log(m.text().slice(0,300))});
 try{
 await p.addInitScript(()=>{
  window.pad={connected:true,mapping:'standard',id:'QA Standard Gamepad',index:0,axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false,value:0}))};
  Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
 });
 await p.goto(pathToFileURL(path.resolve('outputs/Stargate-Command-v4.0.html')).href+'?preset='+q);
 await p.waitForFunction(()=>window.Gateroom,null,{timeout:60000});
 await p.exposeFunction('snap',async name=>p.screenshot({path:shots+'/'+name+'.jpg',quality:90}));
 const results=await p.evaluate(async ()=>{
  const frame=()=>new Promise(requestAnimationFrame),status=()=>Gateroom.status;
  const wait=async(n=3)=>{for(let i=0;i<n;i++)await frame()};
  let start=0,all=[],last,logs=[];
  function check(ok,msg){if(!ok)throw Error(msg+' '+JSON.stringify([status().position,status().mode,status().state]))}
  async function until(fn,limit=8000){
   const t=performance.now();while(!fn()){if(performance.now()-t>limit)check(false,'Timeout '+fn.toString());await frame()}
  }
  async function press(b=0){pad.buttons[b].pressed=true;await wait(3);pad.buttons[b].pressed=false;await wait(3)}
  function track(t){
   const s=status();if(last&&s.mode!=='home')all.push([s.state.zone,t-last,s.stats.w,s.stats.h,s.state.age]);
   last=t;requestAnimationFrame(track)
  }
  async function go(x,z){
   const t=performance.now();
   for(;;){
    let [u,,v]=status().position,a=x-u,b=z-v,d=Math.hypot(a,b);
    if(d<.047)break;
    check(performance.now()-t<11000,'Blocked going to '+x+' / '+z);
    const k=Math.min(1,.18+2.35*d)/d;
    pad.axes[0]=k*a;pad.axes[1]=k*b;await frame()
   }
   pad.axes.fill(0);await wait(6)
  }
  function mark(msg){
   const a=status(),s=a.state;
   check(!a.err,'GL');const entry=[msg,a.mode,a.position.map(x=>+x.toFixed(2)),s.zone,s.address,s.age,s.locked,s.doors];
   logs.push(entry);console.log(JSON.stringify(entry))
  }
  await press();check(status().mode==='walk','enter');requestAnimationFrame(track);start=performance.now();
  await go(-2.87,8.8);await go(-3.76,8.8);mark('C1');await press();await until(()=>status().state.doors[0]>.998);
  await go(-4.4,8.8);await press();await wait(10);check(status().state.doors[0]>.98,'crush');
  await go(-5.65,8.8);await press();await go(-12.6,8.8);mark('T');
  await go(-12.6,12.4);mark('steps');await go(-12.6,16.2);await go(-6,16.2);mark('R1');
  await press();await until(()=>status().state.doors[1]>.997);
  await go(-3.75,16.3);await press();await go(-2.6,16.45);await go(-1.2,16.63);await go(0,16.58);await go(0,15.92);
  await go(.607,15.95);await press();
  check(status().mode==='walk'&&status().state.irisState==='IRIS_CLOSING','palm start');
  await until(()=>status().state.irisState==='IRIS_CLOSED');mark('sealed');
  await press();await until(()=>status().state.irisState==='IRIS_OPEN');mark('palm');
  await go(0,15.92);mark('desk');await press();check(status().mode==='console','console');
  await press(15);check(status().state.address==='Chulak','address');await press();
  await until(()=>status().state.locked===1);
  await press(4);check(status().state.iris===0,'safety interlock');mark('cancel');await press();check(status().state.age<0,'abort');
  await press(15);await press();check(status().state.address==='Basis van Apophis','address2');
  await until(()=>status().state.locked===2,13000);await snap('console');
  await press(1);check(status().mode==='walk','leave');mark('away');
  await go(0,16.64);await until(()=>status().state.locked===7,34000);await until(()=>status().state.burst>.88);
  await snap('vortex');await until(()=>status().state.age>28.56);mark('connected');
  await press(4);await until(()=>status().state.iris===1);mark('covered');await snap('covered');await press(4);await until(()=>status().state.iris===0);mark('cleared');
  await press();await press();await until(()=>status().state.age<0);mark('closed');
  await press(14);await press();await press(1);await until(()=>status().state.age>=28.55,48000);
  await go(-1.2,16.63);await go(-2.6,16.45);await go(-3.75,16.3);
  await press();await until(()=>status().state.doors[1]>.99);await go(-6.07,16.2);await go(-12.6,16.2);await go(-12.6,8.8);
  await go(-5.62,8.8);await press();await until(()=>status().state.doors[0]>.99);
  await go(-2.35,8.8);await go(0,11.2);mark('returned');
  check(status().state.zone==='gate'&&status().state.light>.998&&status().state.doors.every(d=>d===1),'return');await snap('return');
  await press(4);await until(()=>status().state.irisState==='IRIS_CLOSED');await snap('leaf');
  await press();await until(()=>status().state.age<0);check(status().state.iris===1,'latch');
  await press();check(status().state.age<0,'interlocked outgoing');await press(4);await until(()=>status().state.iris===0);
  let profile={};
  for(let key of ['gate','hall','stairs','control','all']){
   const part=all.filter(a=>key==='all'||a[0]===key),ms=part.map(e=>e[1]).sort((a,b)=>a-b);
   profile[key]={frames:ms.length,fps:Math.round(10000*ms.length/ms.reduce((a,b)=>a+b,0))/10,p99:ms[Math.floor(.99*ms.length)],minW:Math.min(...part.map(a=>a[2])),maxW:Math.max(...part.map(a=>a[2]))}
  }
  return {logs,profile,seconds:(performance.now()-start)/1000,gpu:document.getElementById('adapter').textContent}
 });
 console.log(results.profile);fs.writeFileSync(shots+'/result.json',JSON.stringify(results,null,2));
 assert.deepEqual(errs,[])
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
