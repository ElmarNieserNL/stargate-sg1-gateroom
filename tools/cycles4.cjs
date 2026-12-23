'use strict';
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{pathToFileURL}=require('url'),{chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});try{
 const p=await b.newPage({viewport:{width:1366,height:768}});
 const errors=[];p.on('pageerror',e=>errors.push(String(e.message).slice(0,250)));
 await p.addInitScript(()=>{
  const api=WebGL2RenderingContext.prototype;
  window.resources={};
  for(let n of ['Buffer','Texture','Framebuffer','VertexArray','Renderbuffer','Program','Shader']){
   resources[n]=0;
   for(let verb of ['create','delete']){
    const k=verb+n,fn=api[k];
    api[k]=function(...args){
     let result=fn.apply(this,args);if(verb==='create'?result:args[0])resources[n]+=verb==='create'?1:-1;return result
    }
   }
  }
 });
 p.setDefaultTimeout(75000);
 const url=pathToFileURL(path.resolve('outputs/Stargate-Command-v4.6.html')).href;
 await p.goto(url+'?tourCapture=1');await p.waitForFunction(()=>window.studyFrame);
 const result=await p.evaluate(()=>{
   const c=document.getElementById('screen'),ctx=c.getContext('webgl2');
   const samples=[],fp=[],hist=[];
   const seq=[[-1,0],[1,0],[12,0],[24.8,0],[25.3,0],[26.74,0],[27.1,0],[28,0],[32,0],[33,.27],[34,.58],[35,1],[36,.84],[37,.35],[38,0],[-1,1]];
   for(let j=0;j<20;j++){
    fp.length=0;
    for(let i=0;i<seq.length;i++){
     let [age,u]=seq[i],v=i%4===0?[0,2.72,16.58]:[0,2.12,8.75];
     const stats=studyFrame(v,[0,3.16,0],47,age,[0,0],640,360,2,1,u,u>0&&u<1?(i>11?-1:1):0);
     if(Gateroom.status.err!==0)throw Error('GL error');
     const buf=new Uint8Array(4);ctx.readPixels(320,180,1,1,ctx.RGBA,ctx.UNSIGNED_BYTE,buf);fp.push(Array.from(buf));
    }
    const {geoBytes,targetBytes,textureBytes}=Gateroom.status.stats;
    samples.push({...resources,geoBytes,targetBytes,textureBytes});hist.push(fp.slice())
   }
   return {samples,observed:hist.map(x=>[x[0],x[6],x[8],x[11]]),gpu:document.getElementById('adapter').textContent}
 });
 for(let s of result.samples.slice(1))assert.deepEqual(s,result.samples[0]);
 console.log(result.samples.at(-1),result.observed.at(-1));
 await p.goto(url);await p.waitForFunction(()=>window.Gateroom);
 await p.locator('#options').click();
 await p.getByText('Camera en geluid',{exact:true}).click();await p.selectOption('#adjust-irisKey','KeyJ');
 await p.uncheck('#adjust-shake');console.log('bound J, shake off');
 await p.locator('#full').click();await p.waitForFunction(()=>document.fullscreenElement);
 await p.locator('#full').click();await p.waitForFunction(()=>!document.fullscreenElement);
 console.log('fullscreen OK');await p.locator('#continue').click();await p.keyboard.press('i');
 await p.waitForFunction(()=>Gateroom.status.mode==='walk');assert.equal(await p.evaluate(()=>Gateroom.status.state.iris),0);
 await p.keyboard.press('j');await p.waitForFunction(()=>Gateroom.status.state.iris===1);
 await p.keyboard.press('j');await p.waitForFunction(()=>Gateroom.status.state.iris===0);
 await p.keyboard.press('e');await p.waitForFunction(()=>Gateroom.status.state.age>2.91);
 assert.equal(await p.evaluate(()=>Gateroom.status.state.shake),0);
 await p.keyboard.press('p');await p.selectOption('#photofields-view','76');await p.waitForFunction(()=>Gateroom.status.sample===8);
 assert.equal(await p.evaluate(()=>Gateroom.status.state.iris),1);
 await p.locator('#peak').click();assert.equal(await p.evaluate(()=>Gateroom.status.state.iris),0);
 await p.reload();await p.waitForFunction(()=>window.Gateroom);
 let opts=await p.evaluate(()=>Gateroom.status.opts);assert.equal(opts.irisKey,'KeyJ');assert.equal(opts.shake,false);
 assert.deepEqual(errors,[]);console.log('Pass. Fullscreen, remapping, shake, photo and repeated GL cycles.');fs.writeFileSync('qa/cycles4.json',JSON.stringify(result,null,2))
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
