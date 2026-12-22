const {chromium}=require('playwright'),fs=require('fs'),{pathToFileURL}=require('url'),path=require('path'),assert=require('assert/strict');
(async()=>{
let b=await chromium.launch({channel:'chrome',headless:true}),p=await b.newPage({viewport:{width:1920,height:1080}});
let errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('request',req=>{if(/^https?:/.test(req.url()))errs.push('external request')});
try{
 p.setDefaultTimeout(50000);await p.goto(pathToFileURL(path.resolve('outputs/Gateroom-SG1-v2.html')).href);
 await p.waitForFunction(()=>window.Gateroom);await p.locator('#enter').click();
 const state=()=>p.evaluate(()=>Gateroom.status);
 let first=await state(),d={browser:b.version(),gpu:first.stats.gpu,profile:first.opts.name,adaptive:first.opts.dynamic,runs:[]};
 for(let j=0;j<2;j++){
 let t=Date.now();assert.equal((await state()).state.age,-1);await p.keyboard.press('e');
 await p.waitForFunction(()=>Gateroom.status.state.burst>.95);let ref=await state();assert.equal(ref.state.locked,7);
 let peak={ms:Date.now()-t,age:ref.state.age,burst:ref.state.burst,draws:ref.stats.draws,internal:[ref.stats.w,ref.stats.h],err:ref.err};
 await p.waitForFunction(()=>Gateroom.status.state.age>29);let stable=await state();assert.equal(stable.state.locked,7);assert.equal(stable.state.burst,0);assert.equal(stable.state.light,1);
 await p.keyboard.press('e');await p.waitForFunction(()=>Gateroom.status.state.age===-1);let end=await state();assert.equal(end.state.locked,0);assert.equal(end.state.light,0);assert.equal(end.err,0);assert.deepEqual(errs,[]);
 d.runs.push({peak,open:stable.state.label,rest:end.state.label,duration:Date.now()-t});console.log(d.runs.at(-1));fs.writeFileSync('qa/cycles.json',JSON.stringify(d,null,2))
 }
}finally{await b.close()}
})();
