'use strict';
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 fs.mkdirSync('qa',{recursive:true});
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--disable-gpu']});
 try{
 const p=await b.newPage({viewport:{width:1440,height:960}}),errors=[],requests=[];
 p.on('pageerror',e=>errors.push(String(e.message).slice(0,200)));
 p.on('request',req=>{if(/^https?:/.test(req.url()))requests.push(req.url())});
 p.setDefaultTimeout(25000);
 await p.goto(pathToFileURL(path.resolve('outputs/Stargate-Command-v4.0-Verslag.html')).href);
 console.log('Load',errors);
 await p.waitForFunction(()=>document.querySelector('#new').naturalWidth===1920);
 await p.screenshot({path:'qa/report4-large.jpg',quality:90});
 await p.locator('#split').press('ArrowRight');assert.equal(await p.locator('#split').inputValue(),'34');
 await p.locator('#now').click();assert.equal(await p.locator('#split').inputValue(),'0');
 await p.locator('#both').click();await p.locator('#next').click();await p.locator('#back').click();
 await p.locator('#large').click();await p.locator('#swap').click();await p.locator('#nv').click();
 await p.keyboard.press('Escape');
 let results=await p.evaluate(async()=>{
 for(let i=0;i<26;i++){
  show(i);await Promise.all([$('old').decode(),$('new').decode()]);
  if($('old').naturalWidth!==1600||$('new').naturalWidth!==1920||!$('source').querySelector('a').href.startsWith('http'))throw Error('Pair '+i)
 }
 for(let i=0;i<50;i++){
  $('object').selectedIndex=Math.floor(i/10);inspect(i%10);await $('passImage').decode();if($('passImage').naturalWidth!==1152)throw Error('Layer '+i)
 }
 limit=200;refs(false);const r=$('list').querySelectorAll('a').length;
 show(0);cut(33);return [r,$('walk').children.length,$('bench').children.length]
 });
 assert.deepEqual(results,[129,5,4]);
 await p.locator('#type').selectOption('P');assert.equal(await p.locator('#list tr').count(),6);
 await p.locator('#type').selectOption('');await p.locator('#find').fill('068');assert.equal(await p.locator('#list tr').count(),1);
 await p.locator('#find').fill('');await p.locator('#more').click();assert.equal(await p.locator('#list tr').count(),42);
 await p.setViewportSize({width:390,height:844});await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:'qa/report4-phone.jpg',quality:89});
 const width=await p.evaluate(()=>document.documentElement.scrollWidth);console.log('phone',width);assert.equal(width,390);
 assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
 console.log('Pairs 26, layers 50, external reference links 129, filter and viewer passed, no external requests.')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

