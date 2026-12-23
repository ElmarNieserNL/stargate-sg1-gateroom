'use strict';
// Browser smoke test of every graphics input and the tour entry/exit.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{pathToFileURL}=require('url');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true}),p=await b.newPage({viewport:{width:1280,height:720}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message.slice(0,200)));p.setDefaultTimeout(75000);
 try{
 await p.goto(pathToFileURL(path.resolve('outputs/Stargate-Command-v4.6.html')).href);
 await p.waitForFunction(()=>window.Gateroom);
 await p.locator('#tour').click();await p.waitForFunction(()=>Gateroom.status.mode==='tour'&&Gateroom.status.sec>.2);
 await p.keyboard.press('Escape');await p.locator('#continue').click();await p.waitForFunction(()=>Gateroom.status.mode==='tour'&&Gateroom.status.sec>.42);
 await p.keyboard.press('c');await p.waitForFunction(()=>Gateroom.status.mode==='walk');
 await p.evaluate(()=>Gateroom.action('Escape'));
 const controls=await p.evaluate(()=>{
  let ids=[];
  const set=(el,v)=>{
   if(el.type==='checkbox')el.checked=v;else el.value=v;
   el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));
   let k=el.id.split('-')[1],output=Gateroom.status.opts[k];
   if(String(output)!==String(v))throw Error('Value on '+el.id+' '+output+' expected '+v)
  };
  for(let el of document.querySelectorAll('#panel select,#panel input')){
   const old=el.type==='checkbox'?el.checked:el.value;
   if(el.options)for(let v of el.options)set(el,v.value);
   else if(el.type==='checkbox')set(el,!old);
   else{set(el,el.min);set(el,el.max)}
   set(el,old);ids.push(el.id)
  }
  return ids
 });
 const log=[];
 for(let q of [0,1,2,3,4,5]){
  await p.selectOption('#basic-q',String(q));
  await p.evaluate(()=>Gateroom.action('Escape'));
  await p.waitForFunction(q=>Gateroom.status.mode==='walk'&&Gateroom.status.opts.q===q&&Gateroom.status.sample>=1,q);
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
  const row=await p.evaluate(()=>{let s=Gateroom.status;return [s.opts.name,s.stats.w,s.stats.h,s.stats.passes,s.err]});
  log.push(row);console.log(row);assert.equal(row[4],0);await p.evaluate(()=>Gateroom.action('Escape'));
 }
 await p.evaluate(()=>Gateroom.action('Escape'));await p.keyboard.press('p');
 await p.selectOption('#photofields-view','61');await p.waitForFunction(()=>Gateroom.status.sample===8);
 const shot=await p.evaluate(()=>Gateroom.status);assert.ok(shot.state.burst>.99);assert.equal(shot.err,0);assert.deepEqual(errors,[]);
 console.log(controls.length,'controls, tour, pause, return, six profiles and photo 61 passed');
 fs.writeFileSync('qa/options.json',JSON.stringify({controls,log,shot:shot.photo.view,errors},null,2))
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
