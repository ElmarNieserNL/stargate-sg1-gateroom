'use strict';
// node tools/rotation46.cjs 4.5 4.6
// Runs the shipped pages in fresh browser instances. No time, pose or shader overrides.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
async function run(version) {
 const b=await chromium.launch({channel:'chrome',headless:true});
 try {
  const page=await b.newPage({viewport:{width:1920,height:1080}}),errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.addInitScript(()=>{
   const pad=window.deviceQA={connected:true,mapping:'standard',id:'QA Standard Gamepad',index:0,axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false,value:0}))};
   Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
  });
  const url=pathToFileURL(path.resolve('outputs/Stargate-Command-v'+version+'.html')).href;
  await page.goto(url+'?preset=1');
  await page.waitForFunction(()=>window.Gateroom,null,{timeout:75000});
  const result=await page.evaluate(async()=>{
   const step=()=>new Promise(requestAnimationFrame),status=()=>Gateroom.status;
   for(let i=0;i<5;i++)await step();
   deviceQA.buttons[0].pressed=true;
   for(let i=0;i<4;i++)await step();
   deviceQA.buttons[0].pressed=false;
   if(status().mode!=='walk')throw Error('No walk input');
   deviceQA.axes[2]=.87;
   const warm=await step();
   while(await step()-warm<8000){}
   let last=await step(),start=last,d=[],widths=[];
   while(last-start<22000){
    const t=await step();
    d.push(t-last);last=t;
    if(d.length%15===1)widths.push(status().stats.w)
   }
   deviceQA.axes[2]=0;
   const s=status();
   if(s.mode!=='walk'||s.err||s.state.zone!=='gate')throw Error('Invalid run');
   const a=d.slice().sort((x,y)=>x-y),p=q=>+a[Math.ceil(q*a.length)-1].toFixed(2);
   return {gpu:s.stats.gpu,zone:s.state.zone,seconds:(last-start)*.001,frames:d.length,
    fps:+(d.length*1000/(last-start)).toFixed(2),p50:p(.5),p95:p(.95),p99:p(.99),max:p(1),
    above50ms:d.filter(t=>t>50.5).length,minWidth:Math.min(...widths),maxWidth:Math.max(...widths),
    intervalsMS:d.map(x=>+x.toFixed(2))}
  });
  assert.deepEqual(errors,[]);
  return {version,browser:b.version(),...result};
 }finally{await b.close()}
}
(async()=>{
 fs.mkdirSync('qa',{recursive:true});const list=[];
 for(const version of process.argv.slice(2)){
  const r=await run(version);list.push(r);
  console.log({...r,intervalsMS:undefined});
  fs.writeFileSync('qa/rotation46.json',JSON.stringify(list,null,2))
 }
})().catch(err=>{console.error(err);process.exitCode=1});
