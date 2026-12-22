'use strict';
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright'),sharp=require('sharp');
(async()=>{
 const [dir='qa/study',q='3',w='1280',samp='1',views='all']=process.argv.slice(2);
 fs.mkdirSync(dir,{recursive:true});
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 const p=await browser.newPage();let failed=false;
 p.on('pageerror',e=>{failed=true;console.error(String(e.stack).slice(0,800))});p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,600))});
 await p.goto(pathToFileURL(path.resolve(process.env.SGC_VIEW||'outputs/Stargate-Command-v4.0.html')).href+'?tourCapture=1');
 await p.waitForFunction(()=>window.studyViews||document.getElementById('loadText').textContent.length>80,null,{timeout:60000});
 const data=await p.evaluate(()=>({views:window.studyViews,adapter:document.getElementById('adapter').textContent,error:document.getElementById('loadText').textContent.slice(0,500)}));
 if(!data.views)throw Error(data.error);
 console.log(data.adapter);
 const frames=views.endsWith('.json')?JSON.parse(fs.readFileSync(views,'utf8').replace(/^\uFEFF/,'')):views.startsWith('tour')?views.slice(4).split(',').map(t=>({time:+t,tour:true})):data.views;
 let stats=[];
 for(let [i,v] of frames.entries()){
 if(!views.endsWith('.json')&&!v.tour&&views!=='all'&&!views.split(',').includes(String(i+1)))continue;
 let t=Date.now();
 const d=await p.evaluate(({v,w,q,n})=>{
 let h=v.ratio?Math.round(w/v.ratio):w*9/16,st=v.tour?tourFrame(v.time,w,h,q):studyFrame(v.position,v.target,v.fov,v.age,v.doors,w,h,q,n,v.iris||0,v.dir||0,v.inspect||0);
 return {img:document.getElementById('screen').toDataURL('image/png').split(',')[1],st,err:Gateroom.status.err}
 },{v,w:+w,q:+q,n:+samp});
 if(d.err||failed)throw Error('WebGL error '+d.err);
 const name=String(v.tour?v.time:i+1).padStart(2,'0');
 let buf=Buffer.from(d.img,'base64');
 const jpg=await sharp(buf).jpeg({quality:95,chromaSubsampling:'4:4:4'}).toFile(path.join(dir,name+'.jpg'));
 if(+samp>1)fs.writeFileSync(path.join(dir,name+'.png'),buf);
 console.log(name,v.name||'tour',d.st.draws,d.st.triangles,jpg.size,Date.now()-t);
 stats.push({v,stats:d.st})
 }
 fs.writeFileSync(path.join(dir,'shots.json'),JSON.stringify(stats,null,1))
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
