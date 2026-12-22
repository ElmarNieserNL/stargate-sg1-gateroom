'use strict';
// node tools/stills.cjs directory width preset samples "pose.light,pose.light" [source]
// Camera is always the V2 rig, including when a former release supplies the assets.
// Each pose.light can be followed by a time override using @ in seconds.
const {chromium}=require('playwright'),fs=require('fs'),sharp=require('sharp');
const [art='full',width=1920,quality=4,ns=4,sequence='01,03,06,07,08,11,12,19,23,24,27,28,29,34,35',src='src']=process.argv.slice(2);
const w=Number(width),h=Math.round(w*9/16),q=+quality,n=+ns,dir='qa/'+art;
(async()=>{
 let b=await chromium.launch({channel:'chrome',headless:true});fs.mkdirSync(dir,{recursive:true});
 try{
 let p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',console.error);
 p.on('console',m=>{if(m.type()!=='log'||m.text().length<800)console.log(m.text().slice(0,800))});
 await p.setContent('<canvas id="canvas" width="'+w+'" height="'+h+'"></canvas>');
 for(let f of ['clock','core','gpu','industry','operations','room','deck','ring','fluid','camera','surface','post','renderer','probes','irradiance','baked']){
  let target=(f==='camera'?'src':src)+'/'+f+'.js';
  if(fs.existsSync(target))await p.addScriptTag({path:target});
 }
 await p.evaluate(([q,w,h,n])=>{
 let scene=new Group(),cam=newCamera(),room=makeRoom(scene),deck=makeDeck(scene),gate=makeRing(scene),rig=makeCamera(cam,null),renderer=makeRenderer(canvas,scene);
 function halton(i,b){let f=1,x=0;while(i>0){f/=b;x+=f*(i%b);i=Math.floor(i/b)}return x-.5}
 window.take=(job)=>{
 let [setup,at]=job.split('@'),[id,light=0]=setup.split('.'),pose=rig.view(+id),time=at==null?pose.time:+at;
 const state=timeline(time),opt={...presets[q],q,progressive:n>1,setLight:+light};
 gate.update(state,q);room.update(state,q);deck.update(state);
 for(let i=0;i<n;i++){
  cam.prepare(w,h,n===1?0:halton(i+1,2),n===1?0:halton(i+1,3));
  renderer.render(cam,state,opt,w,h,i);
 }
 let image=canvas.toDataURL('image/jpeg',.976),error=renderer.gl.getError();
 if(error||renderer.gl.isContextLost())throw Error('WebGL '+error+' on '+job);
 return {image,pose,time,width:w,height:h,samples:n,quality:q,light:+light,stats:{...renderer.stats}};
 }
 },[q,w,h,n]);
 let list=[],snapshots={},ids=sequence.split(','),cols=ids.length%4===0?4:3,sw=cols===4?336:416,sh=Math.round(sw*h/w);
 for(let j=0;j<ids.length;j++){
  let id=ids[j],res=await p.evaluate(i=>take(i),id),buf=Buffer.from(res.image.split(',')[1],'base64');
  delete res.image;snapshots[id]=res;
  fs.writeFileSync(dir+'/'+id+'.jpg',buf);
  fs.writeFileSync(dir+'/manifest.json',JSON.stringify(snapshots,null,1));
  console.log(art,id,Math.round(buf.length/1000),'kB');
  list.push({input:await sharp(buf).resize(sw,sh).png().toBuffer(),top:Math.floor(j/cols)*sh,left:j%cols*sw});
 }
 await sharp({create:{width:sw*cols,height:Math.ceil(list.length/cols)*sh,channels:3,background:'#131516'}}).composite(list).jpeg({quality:92}).toFile(dir+'/sheet.jpg');
 }finally{await b.close()}
})();
