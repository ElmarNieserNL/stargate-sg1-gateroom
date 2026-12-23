// Final standalone page. All reported intervals are animation frame intervals for the complete route.
const {chromium}=require('playwright'),fs=require('fs'),{pathToFileURL}=require('url'),path=require('path'),assert=require('assert/strict');
(async()=>{
let b=await chromium.launch({channel:'chrome',headless:true}),p=await b.newPage({viewport:{width:1920,height:1080}});
let errs=[];p.on('pageerror',e=>{errs.push(e.message);console.error(e.message.slice(0,600))});
try{
 p.setDefaultTimeout(75000);
 await p.goto(pathToFileURL(path.resolve(process.env.SGC_VIEW||'outputs/Stargate-Command-v4.6.html')).href+(process.env.SGC_PROFILE?'?preset='+Number(process.env.SGC_PROFILE):''));
 await p.waitForFunction(()=>window.Gateroom);await p.waitForTimeout(800);
 let state=()=>p.evaluate(()=>Gateroom.status);
 fs.mkdirSync('qa',{recursive:true}); let results={browser:b.version(),hardware:await p.evaluate(()=>({cores:navigator.hardwareConcurrency,platform:navigator.platform})),runs:[]};
 await p.locator('#options').click();
 for(let opt of process.argv.slice(2)){
  let [q,scale]=opt.split('/');
  await p.selectOption('#basic-q',q);
  await p.selectOption('#basic-resolution','1920');
  if(scale)await p.locator('#basic-scale').evaluate((n,v)=>{n.value=v;n.dispatchEvent(new Event('input'))},scale);
  if(process.env.SGC_PROFILE)await p.waitForFunction(()=>Gateroom.status.err===0);
  let start=Date.now();await p.locator('#benchmark').click();await p.locator('#progress').waitFor({state:'visible'});
  await p.locator('#report').waitFor({state:'visible'});
  let s=await state(),d=s.benchmarkResult;d.wallMS=Date.now()-start;console.log(JSON.stringify(d));
  assert.equal(s.err,0);assert(d.frames>60);results.runs.push(d);fs.writeFileSync('qa/routes.json',JSON.stringify(results,null,2));
  await p.screenshot({path:'qa/route'+results.runs.length+'.jpg',quality:90});
 }
 assert.equal(errs.length,0)
}finally{await b.close()}
})();
