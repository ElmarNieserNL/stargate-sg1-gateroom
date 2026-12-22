'use strict';
// Check every AVC sample from a finished movie written by tour-mp4.cjs (one sample per chunk).
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
(async()=>{
 fs.mkdirSync('qa',{recursive:true});fs.writeFileSync('qa/decoded4.html','<!doctype html><input type=file>');
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--disable-gpu']});
 try{
 const p=await b.newPage();
 await p.goto(pathToFileURL(path.resolve('qa/decoded4.html')).href);
 await p.setInputFiles('input',process.argv[2]||'outputs/Stargate-Command-v4.0-Rondleiding.mp4');
 const result=await p.evaluate(async()=>{
  const bytes=new Uint8Array(await document.querySelector('input').files[0].arrayBuffer());
  const view=new DataView(bytes.buffer),u=i=>view.getUint32(i);
  const marker=new TextDecoder('latin1').decode(bytes.subarray(0,512*1024));
  function off(s){const i=marker.indexOf(s);if(i<4)throw Error(s);return i}
  const sizes=off('stsz'),offsets=off('stco'),d=off('avcC'),sync=off('stss'),timing=off('stts');
  const keys=new Set(Array.from({length:u(sync+8)},(_,i)=>u(sync+12+4*i)-1)),total=u(sizes+12);
  if(u(offsets+8)!==total||u(timing+12)!==total||u(timing+16)!==1)throw Error('Timing');
  const cfg=bytes.slice(d+4,d-4+u(d-4));
  const codec='avc1.'+Array.from(cfg.slice(1,4)).map(n=>n.toString(16).padStart(2,'0')).join('');
  let n=0,error=null;
  const decoder=new VideoDecoder({error:e=>error=e.message,output:f=>{
   if(f.displayWidth!==1920||f.displayHeight!==1080||Math.abs(f.timestamp-n*1e6/24)>.6)error='Output sequence '+n;
   n++;f.close();
  }});
  decoder.configure({codec,description:cfg,hardwareAcceleration:'prefer-software'});
  for(let i=0;i<total;i++){
   const j=u(offsets+12+4*i),len=u(sizes+16+4*i);
   if(!len||j+len>bytes.length)throw Error('Invalid sample '+i);
   decoder.decode(new EncodedVideoChunk({data:bytes.subarray(j,j+len),timestamp:Math.round(i*1e6/24),type:keys.has(i)?'key':'delta'}));
   if(decoder.decodeQueueSize>28)await new Promise(r=>decoder.addEventListener('dequeue',r,{once:true}));
   if(error)throw Error(error);
  }
  await decoder.flush();decoder.close();return {frames:n,total,codec,keys:keys.size,error};
 });
 console.log(result);assert.equal(result.frames,4320);assert.equal(result.error,null);fs.writeFileSync('qa/decode4.json',JSON.stringify(result,null,2))
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

