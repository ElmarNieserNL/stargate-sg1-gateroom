'use strict';
// Capture a deterministic mix and verify cue crossings without GPU or speakers.
// node tools/audio4.cjs [--tour] [--wav]
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.resolve(__dirname,'../src',f+'.js'),'utf8');
const dir=path.resolve(__dirname,'../qa/audio4');fs.mkdirSync(dir,{recursive:true});
const script=read('audio').replace('root.makeAudio=makeAudio;', 'root.mixer={makeBank,makeScore,acoustics,layout,beds};');
const {makeBank,makeScore,acoustics,layout,beds}=vm.runInThisContext(script+'\nmixer');
const {stateAt,irisPose,irisDriver,makeTour}=vm.runInNewContext(read('clock')+'\n'+read('tour')+'\n;({stateAt,irisPose,irisDriver,makeTour})');
const {renderWav}=require('../src/audio.js');
const stats={mixer:{emitters:Object.keys(layout).length-2,beds:Object.keys(beds).length},checks:[],pcm:{}};
const bank=makeBank();let bytes=0;
for(const data of Object.values(bank)){
  bytes+=data.byteLength;
  assert(data.every(n=>Number.isFinite(n)&&Math.abs(n)<.97));
}
stats.mixer.bankBytes=bytes;
const p={x:.25,y:2.05,z:3.85},desk={x:.42,y:2.72,z:16.05};
const acoustic=(s,where)=>acoustics(s,where,where.z>14?1:0,0);
const scene=(t,idle=false)=>{
 const u=t-(idle?1:31),v=u-5;
 const direction=u>=0&&u<2.16?1:v>=0&&v<2.16?-1:0;
 const s=irisPose(stateAt(t,idle||t<1?-1:t-1),v>=0?1-v/2.16:u/2.16,direction);
 s.doors=[0,0];s.chime=+(u>=0)+ +(v>=0);s.zone='control';
 return s;
};
for(let hz of [15,24,30,60,90,120,144,240,'irregular']){
 let t=0,i=0,most=0;
 const events=[],wet=[],voices=[];
 const score=makeScore((key,emitter,level,pace)=>{
   assert(bank[key]&&emitter in layout&&level>=0&&pace>0);
   if(level>1e-4){
    events.push({t,key,emitter,level});
    voices.push(t+bank[key].length/32000/pace);
   }
 },(id,level,rate)=>{
   assert(id in beds&&Number.isFinite(level)&&level>=0&&rate>0);
   if(id==='lakeL')wet.push([t,level]);
 });
 while(t<40){
   const s=scene(t);score(s,0,false,acoustic(s,desk));
   most=Math.max(most,voices.filter(q=>q>t).length);
   t+=hz==='irregular'?[.122,.017,.024,.052,.086,.011][++i%6]:1/hz;
 }
 const count=pattern=>events.filter(e=>pattern.test(e.key)).length;
 assert.equal(count(/^irisLift$/),2);assert.equal(count(/^irisSeat$/),1);
 assert.equal(count(/^irisPark$/),1);assert.equal(count(/^guide/),40);
 assert.equal(count(/^purge/),8);assert.equal(count(/^slam$/),7);assert.equal(count(/^breach$/),1);
 assert.equal(count(/^pressure$/),1);assert(most<24);
 const high=Math.max(...wet.filter(([t])=>t>33.24&&t<35.99).map(a=>a[1]));
 assert(high<.063);
 stats.checks.push({hz,maxSimultaneous:most,contacts:count(/^guide/),purges:count(/^purge/),
    latches:count(/^irisSeat|^irisPark/),locks:count(/^slam$/),bursts:count(/^breach$/)});
 if(hz===60)fs.writeFileSync(path.join(dir,'events.json'),JSON.stringify(events,null,1));
}
const sought=[];
const jump=makeScore(k=>sought.push(k),()=>{});
for(let t of [0,34,41,20,36.98,2,40]){
 const s=scene(t);jump(s,0,false,acoustic(s,p))
}
assert(!sought.some(k=>k.startsWith('iris')||k.startsWith('guide')||k==='breach'));
// Exercise the actual changing driver, including rejected reversals and burst interlock.
for(const age of [-1,32]){
 const driver=irisDriver(),events=[];
 const score=makeScore((k,e,v)=>{if(v)events.push(k)},()=>{});
 for(let i=0;i<800;i++){
  if(i===1||i===300)assert(driver.toggle(age,-1));
  if(i===38||i===340)assert(!driver.toggle(age,-1));
  if(i===220||i===580)assert(!driver.toggle(27.1,-1));
  driver.tick(1/90);const s=driver.sample(stateAt(i/90,age));score(s,0,false,acoustic(s,p));
 }
 assert.equal(events.filter(k=>k==='irisLift').length,2);
 assert.equal(events.filter(k=>k.startsWith('guide')).length,40);
 assert.equal(events.filter(k=>k==='irisSeat'||k==='irisPark').length,2);
}
const db=amp=>+(20*Math.log10(Math.max(1.e-10,amp))).toFixed(2);
function measure(wav,name,duration,cuts){
 const samples=new Int16Array(wav.buffer,wav.byteOffset+44,(wav.length-44)/2);
 assert.equal(samples.length,duration*48000*2);
 let peak=0;for(let i=0;i<samples.length;i++)peak=Math.max(peak,Math.abs(samples[i]));
 assert(peak<30000&&peak>800);
 const rms=(a,b)=>{
   let acc=0,count=0;
   for(let j=Math.round(a*96000);j<Math.round(b*96000);j++){acc+=samples[j]**2;count++}
   return db(Math.sqrt(acc/count)/32768);
 };
 let result={peak,peakDb:db(peak/32768),seconds:duration};
 for(const [key,a,b] of cuts)result[key]=rms(a,b);
 stats.pcm[name]=result;
 if(process.argv.includes('--wav'))fs.writeFileSync(path.join(dir,name+'.wav'),wav);
}
for(const [name,position] of [['gate',p],['control',desk]]){
 measure(renderWav(10,t=>({s:scene(t,true),camera:{position}})),name,10,[
 ['idle',.46,.98],['mix',1,3.55],['lift',1,1.14],['glide',1.68,2.52],['seat',3.16,3.51],['park',8.16,8.48]]);
}
assert(stats.pcm.gate.mix>stats.pcm.control.mix+3);
measure(renderWav(32,t=>({s:stateAt(t,t),camera:{position:p}})),'activation',32,
 [['first',.4,2.1],['last',22.1,23.7],['charge',25.81,26.06],['dip',26.205,26.30],['wave',26.47,27.15],['lake',29,30.65]]);
const a=stats.pcm.activation;
console.log(stats.pcm);
assert(a.last>a.first);assert(a.dip<a.charge);assert(a.wave>a.last);
if(process.argv.includes('--tour')){
 const {newCamera}=require('../src/core'),{makeCamera}=require('../src/camera');
 const camera=newCamera(),rig=makeCamera(camera),tour=makeTour();
 const pcm=renderWav(180,t=>{
   const x=tour.sample(t);
   rig.setLook(...x.eye,...x.target);camera.fov=x.fov;camera.prepare(1920,1080);
   return {s:x.s,camera,walkingSpeed:x.walkingSpeed,onMetal:x.onMetal};
 });
 measure(pcm,'tour',180,[['intro',1,7],['hall',30,36],['dial',92,113],['burst',117.5,118.5],['seat',122.6,125],['park',171,173.5]]);
}
fs.writeFileSync(path.join(dir,'measurements.json'),JSON.stringify(stats,null,2));
console.log(stats.mixer,stats.checks.map(v=>v.maxSimultaneous),stats.pcm.tour);

// Drive the live API through a small scheduler. This checks setup, node
// lifetime, finite parameter values and suspend/resume without a device.
async function graphTest(){
 let open=0,released=0,live=0,peak=0,loops=0,graph;
 const pending=[];
 const param=()=>({value:0,setTargetAtTime(v){assert(Number.isFinite(v));this.value=v}});
 function node(){
   const n={connect(to){assert(to);return to},disconnect(){},setOrientation(){},setPosition(){}};
   for(const name of ['pan','gain','frequency','delayTime','Q','threshold','knee','ratio','attack','release','playbackRate'])n[name]=param();
   return n
 }
 class Audio {
   constructor(){
     graph=this;this.destination=node();this.listener=node();this.currentTime=0;
     this.sampleRate=48000;this.state='running'
   }
   async suspend(){this.state='suspended'}
   async resume(){this.state='running'}
   createBuffer(n,len){return {length:len,getChannelData(){return new Float32Array(len)}}}
   createBufferSource(){
     const src=node();
     src.start=()=>{
       assert(src.buffer);
       if(src.loop){loops++;return}
       open++;live++;peak=Math.max(peak,live);
       pending.push([this.currentTime+src.buffer.length/(32000*src.playbackRate.value),src])
     };
     return src
   }
   tick(t){
     this.currentTime=t;
     for(let i=pending.length-1;i>=0;i--)if(pending[i][0]<=t){
       const s=pending.splice(i,1)[0][1];s.onended();released++;live--
     }
   }
 }
 for(const name of ['Gain','Convolver','BiquadFilter','DynamicsCompressor','Delay','StereoPanner','Panner'])Audio.prototype['create'+name]=node;
 const ctx=vm.createContext({AudioContext:Audio,console:{warn(msg,e){throw e}}});
 vm.runInContext(read('audio'),ctx);
 const engine=ctx.makeAudio();engine.start();await new Promise(r=>setImmediate(r));
 assert.equal(loops,17);engine.setVolume(.64);
 for(let i=0;i<60*40;i++){
   const t=i/60;graph.tick(t);engine.update(scene(t),{position:desk},0,false);
   if(i===1300){await engine.suspend();assert.equal(graph.state,'suspended');await engine.resume()}
 }
 graph.tick(50);assert.equal(open,released);assert(live===0&&peak<24&&open>60);
 const result={mock:true,open,released,peak,loops};
 fs.writeFileSync(path.join(dir,'mock.json'),JSON.stringify(result,null,2));console.log(result)
}
graphTest().catch(e=>{console.error(e);process.exitCode=1});
