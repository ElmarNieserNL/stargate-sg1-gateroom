const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const source=fs.readFileSync('outputs/Stargate-Command-v4.6.html','utf8');
const builds=[['ProBook-Balanced',2,1920,true],['ProBook-Native',1,1920,false],['RTX5090-Ultra',4,3840,false]];
const folder='outputs/profiles-v4/';
fs.mkdirSync(folder,{recursive:true});
for(const [name,q,w,dynamic] of builds){
 let out=source.replace(/const profileOverride=Number[^\n]+/,'const profileOverride='+q+';o.resolution='+w+';');
 assert.notEqual(out,source);
 if(name==='ProBook-Native')out=out.replace('let photo={iris:0,view:0,','o.dynamic=false;o.scale=1;\nlet photo={iris:0,view:0,');
 fs.writeFileSync(folder+name+'.html',out)
}
if(process.argv.includes('--check'))(async()=>{
 let b=await require('playwright').chromium.launch({channel:'chrome',headless:true});
 try{
 for(let [name,q,w,dynamic] of builds){let p=await b.newPage({viewport:{width:1366,height:768}});
 try{await p.goto(pathToFileURL(path.resolve(folder+name+'.html')).href);await p.waitForFunction(()=>window.Gateroom,undefined,{timeout:60000});await p.locator('#enter').click();await p.waitForTimeout(500);
 let s=await p.evaluate(()=>({o:Gateroom.status.opts,canvas:document.querySelector('#screen').width,stats:Gateroom.status.stats,error:Gateroom.status.err}));
 assert.equal(s.o.q,q);assert.equal(Number(s.o.resolution),w);assert.equal(s.o.dynamic,dynamic);assert.equal(s.canvas,w);assert.equal(s.error,0);if(name==='ProBook-Native')assert.equal(s.stats.w,1920);
 console.log(name,s.canvas,s.o.name,s.stats.w,s.stats.h,s.o.dynamic,s.error);
 }finally{await p.close()}}
 }finally{await b.close()}
})();
