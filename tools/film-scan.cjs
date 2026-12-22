const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),sharp=require('sharp');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true}),p=await b.newPage();
 try{
 await p.setContent('<input type=file><video muted></video>');
 await p.setInputFiles('input',process.argv[2]||'qa/tour-preview.mp4');
 const result=await p.evaluate(async()=>{
  const v=document.querySelector('video'),buf=document.createElement('canvas'),g=buf.getContext('2d',{willReadFrequently:true});buf.width=256;buf.height=144;
  const event=k=>new Promise(r=>v.addEventListener(k,r,{once:true}));
  v.src=URL.createObjectURL(document.querySelector('input').files[0]);await event('loadedmetadata');
  const times=v.duration>30?[0,.2,1.3,6,9,13,16,19,21,24,28,30,34,38,43,47,51,54,57,60,64,67,70,72,76,80,85,90,93,97,103,109,113,116,118.1,121,125,129,130,131,134,137,139,142,146,149,151,154,158,160,163,165,168,173,179]:Array.from({length:Math.round(v.duration*8)},(_,i)=>(i+.1)/8);
  const items=[];
  for(const time of times){v.currentTime=time;await event('seeked');g.drawImage(v,0,0,256,144);const a=g.getImageData(0,0,256,144).data;let y=0;for(let i=0;i<a.length;i+=4)y+=a[i+1];items.push([time,Math.round(y*4/a.length),buf.toDataURL('image/jpeg',.9).slice(23)])}
  return items
 });
 console.log('Green channel',result.map(x=>x[1]).join(' '),'black frames',result.filter(r=>r[1]<4).map(r=>r[0]));
 await sharp({create:{width:1280,height:144*Math.ceil(result.length/5),channels:3,background:'#000'}}).composite(result.map((x,i)=>({input:Buffer.from(x[2],'base64'),left:i%5*256,top:Math.floor(i/5)*144}))).jpeg({quality:90}).toFile('qa/video-sheet.jpg');
 }finally{await b.close()}
})();
