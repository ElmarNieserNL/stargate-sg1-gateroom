'use strict';
// Capture the visible surface for picking features on the M04 render.
// node tools/depth.cjs 04,01,02 1200
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{
let ids=(process.argv[2]||'04').split(','),w=+(process.argv[3]||1200);
let refs=JSON.parse(fs.readFileSync('tools/reference.json','utf8').replace(/^\uFEFF/,''));
if(ids.includes('04')&&!process.argv.includes('--current'))refs[3]=require('./initial04.json');
const b=await chromium.launch({channel:'chrome',headless:true});
try{
const p=await b.newPage();await p.setContent('<canvas id="canvas"></canvas>');
for(let f of ['clock','core','gpu','industry','operations','room','deck','ring','fluid','camera','surface','post','renderer','probes','irradiance','baked']){
 let code=fs.readFileSync('src/'+f+'.js','utf8');
 if(f==='renderer')code=code.replace('return {gl,gpu,stats,render}',`return {gl,gpu,stats,render,
  depth(){
   let a=program(gl,quadVS,'uniform highp sampler2D img; out vec4 color; void main(){float d=texelFetch(img,ivec2(gl_FragCoord.xy),0).r; vec3 v=fract(d*vec3(1.,255.,65025.)); color=vec4(d==1.?vec3(1.):v-vec3(v.yz,0.)/255.,1.);}');
   a.use();a.tex('img',scene.dep,0);gl.disable(gl.DITHER);screen(null);
   let buf=new Uint8Array(scene.w*scene.h*4);gl.readPixels(0,0,scene.w,scene.h,gl.RGBA,gl.UNSIGNED_BYTE,buf);
   let str='';for(let i=0;i<buf.length;i+=32768)str+=String.fromCharCode(...buf.subarray(i,i+32768));
   if(gl.getError())throw Error('depth read error');
   return btoa(str);
  }}`);
 await p.addScriptTag({content:code});
}
await p.evaluate(()=>{
 let g=new Group(),cam=newCamera(),room=makeRoom(g),deck=makeDeck(g),gate=makeRing(g),rig=makeCamera(cam,null),r=makeRenderer(canvas,g);
 window.zshot=([row,w])=>{
  let [id,file,pos,step,near,asp,setup]=row,h=Math.round(w*asp);
  canvas.width=w;canvas.height=h;
  const s=timeline(pos[7]||0);if(step)s.angle=step*2*Math.PI/39;
  rig.setLook(...pos);cam.rotation.z=(pos[8]||0)*Math.PI/180;cam.fov=pos[6];cam.prepare(w,h);
  if(near){cam.projection=perspective(cam.fov,w/h,near);cam.vp=mul(cam.projection,cam.view)}
  room.update(s,3);deck.update(s);gate.update(s,3);
  r.render(cam,s,{...presets[3],q:3,setLight:setup},w,h);
  return {w,h,pos,near,pose:[...inverseRigid(cam.view)],proj:[...cam.projection],frame:canvas.toDataURL('image/jpeg',.98).split(',')[1],depth:r.depth()};
 };
});
let dir='work/markers';fs.mkdirSync(dir,{recursive:true});
for(let id of ids){
 let data=await p.evaluate(x=>zshot(x),[refs.find(x=>x[0]===id),w]);
 fs.writeFileSync(dir+'/'+id+'.jpg',Buffer.from(data.frame,'base64'));
 fs.writeFileSync(dir+'/'+id+'.bin',Buffer.from(data.depth,'base64'));
 delete data.frame;delete data.depth;
 fs.writeFileSync(dir+'/'+id+'.json',JSON.stringify(data));
 console.log(id,data.w,data.h);
}
}finally{await b.close()}
})();
