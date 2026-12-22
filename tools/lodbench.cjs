// Controlled A/B microbenchmark. Set SRC to an experimental mirror if needed.
// Reads back one pixel per frame as a completion fence. Not a real-time FPS measurement.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const src=process.env.SRC||'src',name=process.argv[2]||'trial',q=+(process.argv[3]||1),width=+(process.argv[4]||1408),height=width*9/16;
const modes=(process.argv[5]||'0,1,1,0').split(',').map(Number),views=(process.argv[6]||'1,3,6,7,8,11,12,19,21,2,4,10').split(',').map(Number);
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
const p=await browser.newPage({viewport:{width,height}});
p.on('pageerror',console.error);
await p.setContent('<canvas id="canvas" width="'+width+'" height="'+height+'"></canvas>');
for(const f of ['clock','core','gpu','industry','operations','room','deck','ring','fluid','camera','surface','post','renderer','probes','irradiance','baked']){
 let file=path.join(src,f+'.js');if(!fs.existsSync(file))continue;
 let code=fs.readFileSync(file,'utf8');
 if(f==='renderer'){
  if(!code.includes('const cut=x.range,')||!code.includes('let light=o.q<=2'))throw Error('Missing range or shader selector. Confirm the renderer under test.');
  code=code.replace('const cut=x.range,','const cut=window.optimized&&x.range,').replace('let light=o.q<=2','let light=window.optimized&&o.q<=2');
 }
 await p.addScriptTag({content:code});
}
const out=await p.evaluate(({q,width,height,modes,views})=>{
 const scene=new Group(),cam=newCamera(),room=makeRoom(scene),deck=makeDeck(scene),ring=makeRing(scene),rig=makeCamera(cam,null),r=makeRenderer(canvas,scene);
 const gl=r.gl,opts={...presets[q],q},px=new Uint8Array(4),rows=[];
 function frame(i,mode){
  window.optimized=mode;
  let v=rig.view(i),s=timeline(v.time||0);
  cam.prepare(width,height);ring.update(s,q);deck.update(s);room.update(s,q);
  let t=performance.now();r.render(cam,s,opts,width,height);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
  let ms=performance.now()-t;if(gl.getError())throw Error('GL '+i);
  return {i,mode,ms:+ms.toFixed(2),tri:r.stats.triangles,draw:r.stats.draws}
 }
 frame(1,1);frame(3,0);frame(12,1);frame(1,0);
 let start=performance.now();
 for(let mode of modes)for(let i of views){
  if(performance.now()-start>12500)break;
  rows.push(frame(i,mode))
 }
 const checks=[];
 if(modes.length<=4&&performance.now()-start<6000)for(let i of views){
  let a=new Uint8Array(width*height*4),b=new Uint8Array(a.length);
  frame(i,0);gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,a);
  frame(i,1);gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,b);
  let max=0,changed=0,sum=0;
  for(let j=0;j<a.length;j++){let delta=Math.abs(a[j]-b[j]);sum+=delta;if(delta){max=Math.max(max,delta);changed++}}
  checks.push({i,max,changed,mae:sum/a.length});
  if(performance.now()-start>12500)break;
 }
 return {gpu:r.gpu,geo:r.stats.geoBytes,elapsed:performance.now()-start,width,height,q,rows,checks}
},{q,width,height,modes,views});
const dir=process.env.QA||'work/lodDev';fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(dir+'/'+name+'.json',JSON.stringify(out,null,1));
console.log(out.gpu,out.geo,'bytes',out.elapsed,'ms',out.checks.length,'frames compared',out.checks.filter(r=>r.max>0));
for(let i of [0,...views]){
 let res=[0,1].map(m=>{
  let rows=out.rows.filter(a=>(!i||a.i===i)&&a.mode===m);
  if(!rows.length)return '-';
  const avg=k=>rows.reduce((s,r)=>s+r[k],0)/rows.length;
  return avg('ms').toFixed(2)+'ms '+Math.round(avg('tri')/1000)+'k '+avg('draw').toFixed(1)+' draws';
 });
 console.log(i,res.join(' / '))
}
}finally{await browser.close()}
})()

