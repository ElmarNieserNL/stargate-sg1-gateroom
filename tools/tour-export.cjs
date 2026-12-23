'use strict';
// node tools/tour-export.cjs [width=1920] [seconds=180] [quality=2] [fps=24] [start=0]
// Chrome supplies AAC and AVC. The HTML renderer and PCM mixer sample the same tour.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {pathToFileURL}=require('node:url'),{mux}=require('./tour-mp4.cjs');
const {renderWav}=require('../src/audio.js'),{newCamera}=require('../src/core.js'),{makeCamera}=require('../src/camera.js');
const root=path.resolve(__dirname,'..');
function pcm(dur,start,src='src/tour.js'){
 const scripts=['src/clock.js',src].map(f=>fs.readFileSync(path.resolve(root,f),'utf8')).join('\n');
 const tour=vm.runInNewContext(scripts+'\nmakeTour()',{}),camera=newCamera(),rig=makeCamera(camera);
 return renderWav(dur,t=>{
   const x=tour.sample(t+start);
   rig.setLook(...x.eye,...x.target);camera.fov=x.fov;camera.prepare(1920,1080);
   return {s:x.s,camera,walkingSpeed:x.walkingSpeed||0,onMetal:x.onMetal||false};
 });
}
async function capture({html,work,output,width=1920,seconds=180,q=2,fps=24,start=0,audio,software=false}){
 const height=width*9/16,frames=Math.round(seconds*fps);
 assert(Number.isInteger(height)&&width%2===0&&height%2===0&&width>=320&&width<=1920,'Choose an even 16:9 size at or below 1080p');
 assert(frames>0&&seconds+start<=180.01&&start>=0&&q>=0&&q<=5&&Number.isInteger(q));
 assert(Number.isInteger(fps)&&fps>0&&fps<=30);
 seconds=frames/fps;
 fs.mkdirSync(work,{recursive:true});fs.mkdirSync(path.dirname(output),{recursive:true});
 const started=Date.now(),bitrate=width>=1920?8950000:width>=1280?7400000:4800000;
 const tracks=[
  {width,height,step:1,rate:fps,bitrate,path:path.join(work,'avc.dat'),chunks:[]},
  {step:1024,rate:48000,bitrate:160000,path:path.join(work,'aac.dat'),chunks:[]}
 ];
 for(let t of tracks)fs.writeFileSync(t.path,'');
 const wave=audio||pcm(seconds,start);
 const raw=wave.subarray(44);
 assert.equal(raw.length,4*Math.round(seconds*48000));
 console.log('PCM stereo 48 kHz',raw.length,'bytes');
 const browser=await chromium.launch({channel:'chrome',headless:true,args:software?['--disable-gpu']:[]});
 try{
  const p=await browser.newPage({viewport:{width,height}});
  p.on('pageerror',e=>console.error(e.message.slice(0,600)));
  p.on('console',m=>{if(m.text().startsWith('Film')||m.type()==='error')console.log(m.text().slice(0,490))});
  await p.exposeFunction('pullAudio',offset=>raw.subarray(offset,offset+491520).toString('base64'));
  await p.exposeFunction('part',(i,buffer,sizes,description)=>{
   const bytes=Buffer.from(buffer,'base64'),t=tracks[i];
   if(description){
    const value=Buffer.from(description);
    if(t.desc)assert(value.equals(t.desc),'Decoder configuration changed');
    t.desc=value;
   }
   assert.equal(sizes.reduce((a,b)=>a+b.size,0),bytes.length);
   fs.appendFileSync(t.path,bytes);t.chunks.push(...sizes);
  });
  const url=pathToFileURL(html);url.searchParams.set('tourCapture','1');url.searchParams.set('preset',String(q));
  await p.goto(url.href,{timeout:90000});await p.waitForFunction(()=>typeof window.tourFrame==='function',undefined,{timeout:90000});
  await p.evaluate(async ({width,height,fps,frames,q,bitrate,start})=>{
   const canvas=document.getElementById('screen');
   const ac={codec:'mp4a.40.2',sampleRate:48000,numberOfChannels:2,bitrate:160000,aac:{format:'aac'}};
   const vc={codec:'avc1.4d002a',width,height,bitrate,framerate:fps,latencyMode:'realtime',avc:{format:'avc'}};
   if(!(await AudioEncoder.isConfigSupported(ac)).supported)throw Error('AAC encoder unavailable');
   if(!(await VideoEncoder.isConfigSupported(vc)).supported)throw Error('AVC encoder unavailable');
   async function encode(i,Encoder,config,count,step){
    let buffers=[],bytes=0,sizes=[],desc,emitted=0,error;
    const encoder=new Encoder({error:e=>{error=e},output(chunk,meta){
     if(meta?.decoderConfig?.description)desc=[...new Uint8Array(meta.decoderConfig.description)];
     const data=new Uint8Array(chunk.byteLength);chunk.copyTo(data);buffers.push(data);
     bytes+=data.length;emitted++;sizes.push({size:data.length,key:chunk.type==='key',ts:chunk.timestamp})
    }});
    async function send(){
     if(!bytes)return;
     const data=new Uint8Array(bytes);let pos=0;
     for(const b of buffers){data.set(b,pos);pos+=b.length}
     let s='';for(let j=0;j<bytes;j+=32768)s+=String.fromCharCode(...data.subarray(j,j+32768));
     // Detach this batch before awaiting the bridge. More output can arrive during the transfer.
     const batchSizes=sizes, batchDesc=desc;
     buffers=[];sizes=[];bytes=0;desc=undefined;
     await window.part(i,btoa(s),batchSizes,batchDesc);
    }
    encoder.configure(config);
    let at=performance.now();
    for(let n=0;n<count;n++){
     if(error)throw error;
     await step(encoder,n);
     if(encoder.encodeQueueSize>8||n%20===19)await new Promise(r=>setTimeout(r,0));
     if(encoder.encodeQueueSize>45)await encoder.flush();
     if(bytes>730000)await send();
     if(!i&&(n+1)%120===0)console.log('Film '+(n+1)+' / '+count+' in '+((performance.now()-at)/1000).toFixed(1)+'s');
    }
    await encoder.flush();if(error)throw error;encoder.close();await send();
    if(emitted!==count)throw Error('Encoder produced '+emitted+' of '+count+' samples');
   }
   let data;
   await encode(1,AudioEncoder,ac,Math.ceil(frames*48000/fps/1024),async (e,n)=>{
    const index=n%120;
    if(index===0){
     const str=atob(await window.pullAudio(n*4096));
     data=new Uint8Array(491520);for(let j=0;j<str.length;j++)data[j]=str.charCodeAt(j);
    }
    let frame=new AudioData({numberOfFrames:1024,numberOfChannels:2,sampleRate:48000,
      timestamp:Math.round(n*1024/48000*1e6),format:'s16',data:data.subarray(index*4096,index*4096+4096)});
    e.encode(frame);frame.close();
   });
   await encode(0,VideoEncoder,vc,frames,async (e,n)=>{
    window.tourFrame(start+n/fps,width,height,q);
    if(canvas.width!==width||canvas.height!==height)throw Error('tourFrame returned unexpected dimensions');
    const frame=new VideoFrame(canvas,{timestamp:Math.round(n*1e6/fps),duration:Math.round((n+1)*1e6/fps)-Math.round(n*1e6/fps)});
    e.encode(frame,{keyFrame:!(n%(2*fps))});frame.close();
   });
  },{width,height,fps,frames,q,bitrate,start});
  await p.close();
  assert.equal(tracks[0].chunks.length,frames,'Missing transferred video sample');
  assert.equal(tracks[1].chunks.length,Math.ceil(frames*48000/fps/1024),'Missing transferred audio sample');
  tracks[0].chunks.forEach((s,i)=>assert(s.size>0&&Math.abs(s.ts-i*1e6/fps)<1,'Frame timestamp'));
  fs.writeFileSync(path.join(work,'encoded.json'),JSON.stringify({seconds,tracks}));
  mux(output,tracks,seconds);
  const proof=await browser.newPage({viewport:{width:960,height:540}});
  const player=path.join(work,'player.html');fs.writeFileSync(player,'<!doctype html><meta charset="utf-8"><input type="file"><video muted></video>');
  await proof.goto(pathToFileURL(player).href);
  await proof.setInputFiles('input',output);
  const checks=await proof.evaluate(async({seconds})=>{
   const url=URL.createObjectURL(document.querySelector('input').files[0]);
   let v=document.querySelector('video');
   function wait(event){return new Promise((ok,fail)=>{
    const timer=setTimeout(()=>fail(Error('Timeout '+event)),20000);
    v.onerror=()=>fail(Error(v.error?.message||'Decoder failed'));
    v.addEventListener(event,()=>{clearTimeout(timer);ok()},{once:true})
   })}
   let ready=wait('loadeddata');v.src=url;await ready;
   const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});c.width=64;c.height=36;
   const samples=[];
   for(const t of [.1,.49,.95]){
    const done=wait('seeked');v.currentTime=seconds*t;await done;
    await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);
    g.drawImage(v,0,0,64,36);
    let d=g.getImageData(0,0,64,36).data;let sum=0;
    for(let j=0;j<d.length;j+=4)sum+=d[j]+d[j+1]+d[j+2];
    samples.push(+(sum/64/36/3).toFixed(2));
   }
   URL.revokeObjectURL(url);
   return {width:v.videoWidth,height:v.videoHeight,duration:v.duration,samples}
  },{seconds});
  assert.equal(checks.width,width);assert.equal(checks.height,height);assert(Math.abs(seconds-checks.duration)<.08);
  assert(checks.samples.some(v=>v>2),'No visible frames');
  const stats={...checks,frames,fps,q,start,video:tracks[0].chunks.length,audio:tracks[1].chunks.length,
    wallSeconds:(Date.now()-started)/1000,bytes:fs.statSync(output).size};
  fs.writeFileSync(path.join(work,'proof.json'),JSON.stringify(stats,null,2));console.log(stats);
  return stats;
 }finally{await browser.close()}
}
if(require.main===module){
 const [width=1920,seconds=180,q=2,fps=24,start=0]=process.argv.slice(2).map(Number);
 const full=seconds===180&&start===0;
 capture({width,seconds,q,fps,start,html:path.join(root,'outputs/Stargate-Command-v4.6.html'),
   work:path.join(root,full?'qa/tour-film':'qa/tour-test'),
   output:path.join(root,full?'outputs/Stargate-Command-v4.6-Rondleiding.mp4':'qa/tour-preview.mp4')
 }).catch(e=>{console.error(e);process.exitCode=1});
}
module.exports={capture,pcm};
