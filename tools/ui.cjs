const {chromium}=require('playwright'),fs=require('fs'),{pathToFileURL}=require('url'),path=require('path'),assert=require('assert/strict');
(async()=>{
let b=await chromium.launch({channel:process.argv[2]||'chrome',headless:true}),p=await b.newPage({viewport:{width:1366,height:768},acceptDownloads:true});
let err=[];p.on('pageerror',e=>{console.error(e.message.slice(0,800));err.push(e.message)});p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,500))});
try{
 p.setDefaultTimeout(35000);
 await p.goto(pathToFileURL(path.resolve(process.argv[3]||'outputs/Stargate-Command-v4.6.html')).href);
 await p.waitForFunction(()=>window.Gateroom);await p.waitForTimeout(300);
 let snap=async n=>p.screenshot({path:'qa/ui-'+n+'.jpg',quality:92}),state=()=>p.evaluate(()=>Gateroom.status),key=async k=>{await p.keyboard.press(k);await p.waitForTimeout(250)},click=async id=>{await p.locator('#'+id).click();await p.waitForTimeout(160)};
 // selectOption() never sends the pointerup that used to dismiss native menus.
 async function openPicker(id){
  await click(id);
  assert.ok(await p.locator('#'+id).evaluate(el=>document.activeElement===el&&
    (!CSS.supports('selector(select:open)')||el.matches(':open'))),id+' closed on release')
 }
 await snap('home');await click('options');
 await openPicker('basic-q');await key('Escape');assert.equal((await state()).mode,'menu');
 await openPicker('basic-resolution');await key('ArrowDown');await key('Enter');
 assert.equal((await state()).opts.resolution,1280);assert.equal((await state()).mode,'menu');
 await p.selectOption('#basic-resolution','auto');await click('backHome');
 await click('enter');let a=await state();console.log(a.mode,a.position);
 await p.keyboard.down('w');await p.waitForTimeout(750);await p.keyboard.up('w');let walk=await state();console.log('walk',walk.position);assert(walk.position[2]<a.position[2]);
 await key('e');await key('F1');await snap('dial');await key('f');await snap('red');
 await key('p');await p.waitForTimeout(640);await snap('photo');console.log('photo',(await state()).mode,(await state()).sample);let h=(await state()).state.age;
 await click('frame');let next=(await state()).state.age;console.log('frame step',next-h);
 await openPicker('photofields-view');await key('ArrowDown');await key('Enter');
 assert.equal((await state()).photo.view,1);assert.equal((await state()).mode,'photo');
 await p.selectOption('#photofields-view','12');await p.waitForTimeout(430);console.log('camera 12', (await state()).state.burst);assert((await state()).state.burst>.999);
 await click('openPortal');assert.equal((await state()).state.age,29.8);await click('peak');assert.equal((await state()).state.age,27.1);
 await p.selectOption('#photoextra-samples','4');let down=p.waitForEvent('download',{timeout:35000});await click('snap');let file=await down;await file.saveAs('qa/photo.png');console.log('photo bytes',fs.statSync('qa/photo.png').size);
 await key('Escape');await snap('settings');console.log('menu',(await state()).mode);
 await p.selectOption('#basic-q','1');await click('backHome');await click('film');await p.waitForTimeout(480);await snap('film');assert.equal((await state()).mode,'cinema');
 await key('c');await key('h');await snap('hidden');
 console.log('end',(await state()).mode,(await state()).opts.name,await p.evaluate(()=>document.querySelector('#load').hidden));
 await p.reload();await p.waitForFunction(()=>window.Gateroom);console.log('persisted',(await state()).opts.name);assert.equal((await state()).opts.q,1);
 assert.equal((await state()).err,0);assert.equal(err.length,0);
}finally{await b.close()}
})();
