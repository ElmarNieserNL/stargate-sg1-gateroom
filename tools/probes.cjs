'use strict';
// Capture the assembled, idle scene in linear space before post processing.
// GGX importance sampling happens offline. Runtime stores three logarithmic RGB8 cubemaps.
const fs=require('fs'),path=require('path'),sharp=require('sharp'),{chromium}=require('playwright');
process.chdir(path.join(__dirname,'..'));
const src=process.argv[2]||'src',N=+(process.argv[3]||128),S=+(process.argv[4]||192),M=Math.log2(N),size=N*2;
const centres=[[0,3.54,1.9],[0,2.38,8.35],[0,2.97,16.75]];
if(!Number.isInteger(M))throw Error('Use a power of 2');
fs.mkdirSync('work/probes',{recursive:true});
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=v=>{let k=1/Math.sqrt(dot(v,v));return v.map(x=>x*k)};
const add=(a,b,u)=>[a[0]+u*b[0],a[1]+u*b[1],a[2]+u*b[2]];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// GL cube order. u and v increase along framebuffer x and y, without vertical JPEG inversion.
const axes=[[[1,0,0],[0,0,-1],[0,-1,0]],[[-1,0,0],[0,0,1],[0,-1,0]],[[0,1,0],[1,0,0],[0,0,1]],[[0,-1,0],[1,0,0],[0,0,-1]],[[0,0,1],[1,0,0],[0,-1,0]],[[0,0,-1],[-1,0,0],[0,-1,0]]];
function index(x,y,z){
 let a=Math.abs(x),b=Math.abs(y),c=Math.abs(z),i,u,v;
 if(a>=b&&a>=c){i=x<0?1:0;u=(x<0?z:-z)/a;v=-y/a}
 else if(b>=c){i=y<0?3:2;u=x/b;v=(y<0?-z:z)/b}
 else{i=z<0?5:4;u=(z<0?-x:x)/c;v=-y/c}
 return 3*((i*size+Math.min(size-1,((1+v)*size/2)|0))*size+Math.min(size-1,((1+u)*size/2)|0));
}
for(let i=0;i<6;i++)if((index(...axes[i][0])/(3*size*size)|0)!==i)throw Error('axes');
function filter(linear,level){
 let k=N>>level,out=Buffer.alloc(6*k*k*3),o=0,samples=level===0?4:level===1?Math.max(32,S>>1):level>=4?S*4:S;
 let r=level/M,alpha2=r**4;const rays=[];
 // V=N, so the half-vector can be reflected once, in tangent space.
 for(let i=0;i<samples;i++){
   let phi=2.39996323*i,t=(i+.5)/samples,c=Math.sqrt((1-t)/(1+(alpha2-1)*t)),sn=2*c*Math.sqrt(Math.max(0,1-c*c)),Lz=2*c*c-1;
   if(Lz>0)rays.push([sn*Math.cos(phi),sn*Math.sin(phi),Lz]);
 }
 const encode=v=>Math.min(255,Math.round(Math.log2(1+v*16)*(255/8)));
 for(let f=0;f<6;f++)for(let y=0;y<k;y++)for(let x=0;x<k;x++){
  let R=0,G=0,B=0,total=0;
  if(!level){for(let j=0;j<4;j++){let off=3*((f*size+2*y+(j>>1))*size+2*x+(j&1));R+=linear[off];G+=linear[off+1];B+=linear[off+2]}total=4}
  else{
   let [normal,u,v]=axes[f],n=unit(add(add(normal,u,(2*x+1)/k-1),v,(2*y+1)/k-1)),s=unit(cross(Math.abs(n[1])>.98?[0,0,1]:[0,1,0],n)),b=cross(n,s);
   let phase=((x*47+y*3+f*97)%257)*.2382,cp=Math.cos(phase),sp=Math.sin(phase);
   for(let j=0;j<rays.length;j++){
    let ray=rays[j],t=ray[0]*cp-ray[1]*sp,v=ray[1]*cp+ray[0]*sp,l=ray[2];
    let off=index(n[0]*l+s[0]*t+b[0]*v,n[1]*l+s[1]*t+b[1]*v,n[2]*l+s[2]*t+b[2]*v);
    R+=l*linear[off];G+=l*linear[off+1];B+=l*linear[off+2];total+=l;
   }
  }
  out[o++]=encode(R/total);out[o++]=encode(G/total);out[o++]=encode(B/total)
 }
 return out;
}
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true}),data=[];
try{
 let p=await browser.newPage();p.on('pageerror',console.error);
 await p.setContent('<canvas id="canvas" width="'+size+'" height="'+size+'"></canvas>');
 for(let f of ['clock','core','gpu','industry','operations','room','deck','ring','facility','passage','iris','fluid','camera','surface','post','renderer','irradiance','baked']){
   if(fs.existsSync(src+'/'+f+'.js'))await p.addScriptTag({path:src+'/'+f+'.js'});
 }
 await p.evaluate(size=>{
  let scene=new Group(),room=makeRoom(scene),deck=makeDeck(scene),gate=makeRing(scene),halls=makeFacility(scene),palm=makePalm(scene),seat=irisCassette(scene,irisSpecs),r=makeRenderer(canvas,scene),gl=r.gl;
  if(!r.stats.hdr)throw Error('Linear render target not supported');
  let s=stateAt(0);gate.update(s,5);deck.update(s);room.update(s,5);
  window.captureFace=([centre,[front,u,v]])=>{
   let view=inverseRigid(basis(u,v,front.map(k=>-k),centre)),projection=perspective(90,1,.047,55),vp=mul(projection,view);
   let pixels=new Float32Array(size*size*4);
   r.render({view,projection,vp,position:new V3(...centre)},s,{...presets[4],q:4,reflect:0,vol:0,glow:0,capture:pixels},size,size);
   if(gl.getError())throw Error('Readback failed');
   let bytes=new Uint8Array(size*size*6),j=0;for(let i=0;i<pixels.length;i++){if((i&3)===3)continue;
     let value=pixels[i];if(!isFinite(value))throw Error('Non-finite probe result');
     let k=Math.round(Math.min(65535,Math.max(0,value*4096)));
     bytes[j++]=k&255;bytes[j++]=k>>8;
   }
   let str='';for(let i=0;i<bytes.length;i+=16000)str+=String.fromCharCode(...bytes.subarray(i,i+16000));
   return btoa(str)
  }
 },size);
 for(let c of centres){
   let faces=[];for(let a of axes)faces.push(Buffer.from(await p.evaluate(pose=>captureFace(pose),[c,a]),'base64'));
   let raw=Buffer.concat(faces),floats=Float32Array.from(new Uint16Array(raw.buffer,raw.byteOffset,raw.length/2),x=>x/4096);
   let avg=floats.reduce((a,b)=>a+b)/floats.length;if(!(avg>.002&&avg<8))throw Error('improbable probe mean '+avg);
   console.log(c,'mean',avg.toFixed(5));
   let levels=Array.from({length:1+M},(_,i)=>filter(floats,i));data.push(Buffer.concat(levels).toString('base64'));
   let s=sharp(levels[0],{raw:{width:N,height:6*N,channels:3}});
   await s.png().toFile('work/probes/field'+data.length+'.png');
 }
} finally {await browser.close()}
fs.writeFileSync(src+'/probes.js','// Linear scene, six faces, filtered GGX mips. Generated by tools/probes.cjs\nconst probeField='+JSON.stringify({N,M,centres,data})+';\n');
console.log('Done',src,N,S,fs.statSync(src+'/probes.js').size)
})();
