'use strict';
// Reference study. The optional source photos are local working material. They
// are never fetched automatically or included in a build, archive or report.
const fs=require('node:fs'),path=require('node:path');
const local=path.resolve(__dirname,'..'),qa=path.resolve(local,'qa/tunnels4');
const radians=Math.PI/180,rad=1.62,cy=1.20,fall=Math.acos(-cy/rad);
const pin=[-5.7505,-6.488,-7.2255,-7.963,-8.7005,-9.438,-10.1755,-10.913,-14.296,-15.121];
const photo=[
 {name:'A',fitted:[-5.06,1.08,9.755,19.407,2.881,51.51],file:'../ref-215-hall4.jpg',src:'https://rdanderson.com/stargate/locations/images/215-hall4.jpg',
  w:720,h:486,start:[-4.9,1.30,9.44,15,0,50],axis:-1,range:[.75,.43,.48,10,5,16],
  rings:[ [7,[[108,259],[130,333],[204,147],[391,247],[380,313],[365,345]],[[1,359,357]]],
          [6,[[102,254],[106,317]], [[-1,154,365]]],
          [5,[[92,272]], [[-1,150,382]]],
          [4,[[71,266],[96,378],[140,130],[499,280],[485,354],[448,414]], [[1,447,419],[-1,152,408]]],
          [3,[[51,274],[62,358],[95,424],[571,262],[547,389]], [[1,514,458],[-1,158,436]]] ]},
 {name:'B',fitted:[-5.438,1.08,8.99,-4.157,-1.973,37.183],file:'w0.jpg',src:'https://www.imdb.com/title/tt0709141/',
  w:1536,h:864,start:[-5.08,1.34,8.9,-4,-1,35],axis:-1,range:[.88,.5,.5,9,5,12],
  rings:[ [7,[[533,427],[546,542],[577,590],[632,633],[1267,404],[1251,517],[1213,603]], [[-1,676,667],[1,1163,675]]],
          [6,[[493,420],[511,552],[571,661],[1380,407],[1364,530]], [[-1,638,703]]],
          [5,[[1444,425],[1424,530],[1367,689]], [[-1,617,728]]],
          [4,[[584,750]], [[-1,585,755]]],
          [3,[[87,423],[115,588],[169,752]], [[-1,526,823]]] ]},
 {name:'C',file:'w8.jpg',src:'https://rdanderson.com/stargate/locations/images/215-hall3.jpg',
  w:720,h:486,start:[-16.101,1.34,9.544,-31,-2,68],axis:1},
 {name:'D',file:'w7.jpg',src:'https://rdanderson.com/stargate/locations/images/215-hall2.jpg',
  w:720,h:486,eye:[-13.04,1.23,8.53],target:[-13.01,1.143,4.55],fov:46,axis:0},
 {name:'E',file:'../ref-215-hall1.jpg',src:'https://rdanderson.com/stargate/locations/images/215-hall1.jpg',
  w:720,h:486,start:[-5.233,2.486,16.345,-4,-1,59],axis:-1},
 {name:'F',file:'w1.jpg',src:'https://www.imdb.com/title/tt0709172/',
  w:720,h:405,start:[-11.71,1.51,8.67,-4,-2,28],axis:1},
 {name:'G',w:1280,h:832,start:[-4.987,1.417,8.787,-.9,-1,54],axis:-1}
];
// Parameters are world X,Y,Z, relative yaw and elevation in degrees, vertical FOV.
// The lens fit compares manually selected ring interiors with the projected arc.
// Feet are point landmarks. Generic arc samples only constrain distance normal
// to the profile. A weak prior keeps ambiguous partial arcs on the walkable route.
function camera(p,v=p.start){
 if(!v)return {eye:p.eye,target:p.target,fov:p.fov};
 const [x,y,z,az,el,fov]=v,h=Math.cos(el*radians),c=Math.cos(az*radians),s=Math.sin(az*radians),d=p.axis;
 const F=[h*c*d,Math.sin(el*radians),h*s*d],R=[-d*s,0,d*c],U=[-d*c*F[1],h,-d*s*F[1]];
 const f=p.h/(2*Math.tan(fov*radians*.5));
 function project(X,Y,Z){
  const k=A=>A[0]*(X-x)+A[1]*(Y-y)+A[2]*(Z-z),q=k(F);
  if(q<.01)return [-10000,-10000];return [p.w*.5+f*k(R)/q,p.h*.5-f*k(U)/q]
 }
 return {eye:[x,y,z],target:[x+4*F[0],y+4*F[1],z+4*F[2]],fov,project,vp:project(x+20*d,y,z)}
}
function score(p,v){
 const c=camera(p,v);let total=0,m=0;
 for(const [i,samples,feet] of p.rings){
  const point=t=>c.project(pin[i]+.026,cy+rad*Math.cos(t),8.80-rad*Math.sin(t));
  let prev=point(-fall),errors=samples.map(()=>1e8);
  for(let j=1;j<=64;j++){
   const now=point(fall*(j/32-1)),a=now[0]-prev[0],b=now[1]-prev[1];
   samples.forEach(([x,y],k)=>{
    const dx=x-prev[0],dy=y-prev[1],t=Math.max(0,Math.min(1,(a*dx+b*dy)/(a*a+b*b)));
    errors[k]=Math.min(errors[k],(dx-t*a)**2+(dy-t*b)**2)
   });prev=now
  }
  for(const [s,x,y] of feet){const [u,v]=point(fall*s);errors.push((x-u)**2+(y-v)**2)}
  total+=errors.reduce((a,b)=>a+b,0);m+=errors.length
 }
 return Math.sqrt(total/m)
}
function solve(p){
 const cost=v=>score(p,v)/p.w*100+v.reduce((sum,z,i)=>sum+.065*((z-p.start[i])/p.range[i])**2,0);
 let winner=[...p.start],best=cost(winner),seed=43;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)*2-1;
 for(let j=0;j<8000;j++){
  const trial=winner.map((x,i)=>x+p.range[i]*rand()*.28*(1-j/8000)**2);
  if(trial[0]>-5.03||trial[0]<-6.30||trial[1]<1.08||trial[1]>1.85||trial[5]<20||trial[5]>75)continue;
  const c=cost(trial);if(c<best){best=c;winner=trial}
 }
 return winner.map(x=>+x.toFixed(3))
}
const stills=[null,"https://m.media-amazon.com/images/M/MV5BZTkzNDkxN2QtYTBkZi00NDFjLWJjMGYtZGNiYmJiMDY0MjMzXkEyXkFqcGc%40._V1_.jpg",null,null,null,"https://m.media-amazon.com/images/M/MV5BOWE1OTUyYTMtOThlNy00MjQzLTgxNTgtN2QxZmY0N2I2NzYwXkEyXkFqcGc%40._V1_.jpg",null];
for(let i=0;i<photo.length;i++)if(stills[i])photo[i].image=stills[i];
const fit=process.argv.includes('--fit');
if(process.argv.includes('--json')){
 const rows=photo.map((p,i)=>{
  const {eye,target,fov,vp}=camera(p,p.fitted||p.start);
  const a=i===2||i===3||i===5?3:0;
  const entry={id:p.name,source:p.src||null,image:p.image||p.src||null,
    reference:[p.w,p.h],eye,target,fov,position:eye,doors:i===5?[0,0]:[1,0],
    age:-1,previous:{eye:[eye[0]+a,...eye.slice(1)],target:[target[0]+a,...target.slice(1)]},vp};
  if(p.rings)entry.rms=score(p,p.fitted||p.start);return entry
 });
 fs.writeFileSync(path.resolve(local,'docs/HALL_CAMERAS.json'),JSON.stringify(rows,null,2));process.exit(0)
}
if(fit){for(const p of photo.filter(p=>p.rings)){let v=solve(p);console.log(p.name,v,camera(p,v).vp,score(p,v))}}
if(!fit)run().catch(e=>{console.error(e);process.exitCode=1});

async function run(){
 const {chromium}=require('playwright'),sharp=require('sharp'),{pathToFileURL}=require('url');
 const dir=path.resolve(local,process.argv[2]||'qa/tunnels4/matched');
 const previous=process.argv.includes('--v3'),url=pathToFileURL(path.resolve(local,'outputs/Stargate-Command-v'+(previous?'3.0':'4.0')+'.html')).href;
 fs.mkdirSync(dir,{recursive:true});
 const browser=await chromium.launch({channel:'chrome',headless:true}),journal=[];
 try{
 const page=await browser.newPage();page.on('pageerror',e=>console.error(e.message));
 await page.goto(url+'?tourCapture=1');await page.waitForFunction(()=>window.studyFrame!==undefined,null,{timeout:60000});
 for(let p of photo){
  const lens=camera(p,p.fitted||p.start);
  const hh=Math.round(1536*p.h/p.w/2)*2;
  const {eye,target,fov}=lens;let world=[eye,target];
  if(previous&&['C','D','F'].includes(p.name))world=world.map(([x,y,z])=>[x+3,y,z]);
  const data=await page.evaluate(([v,h,fov,open,n])=>{
   const st=studyFrame(...v,fov,-1,open,1536,h,3,n);
   return {triangles:st.triangles,error:Gateroom.status.err,bytes:document.getElementById('screen').toDataURL('image/png').split(',')[1]}
  },[world,hh,fov,p.name==='F'?[0,0]:[1,0],process.argv.includes('--hq')?4:1]);
  if(data.error)throw Error('WebGL '+data.error);
  const input=Buffer.from(data.bytes,'base64');
  const jpg=path.join(dir,p.name+'.jpg');
  await sharp(input).jpeg({quality:96,chromaSubsampling:'4:4:4'}).toFile(jpg);
  let measure={name:p.name,src:p.src,image:p.image||p.src,reference:[p.w,p.h],eye:world[0],target:world[1],fov,doors:p.name==='F'?[0,0]:[1,0],vp:lens.vp,triangles:data.triangles};
  if(p.rings&&!previous)measure.rms=score(p,p.fitted||p.start);
  if(p.file&&fs.existsSync(path.resolve(qa,p.file))){
   const source=await sharp(path.resolve(qa,p.file)).resize(p.w,p.h).removeAlpha().raw().toBuffer(),render=await sharp(input).resize(p.w,p.h).removeAlpha().raw().toBuffer();
   let pixels=Buffer.alloc(source.length),rows=[];
   const luma=(pixels,from,to)=>{
    let a=[];
    for(let i=3*Math.floor(from*p.h)*p.w;i<3*Math.floor(to*p.h)*p.w;i+=3)a.push(.2126*pixels[i]+.7152*pixels[i+1]+.0722*pixels[i+2]);
    a.sort((a,b)=>a-b);return [a[Math.floor(.1*a.length)],a[Math.floor(.5*a.length)],a[Math.floor(.9*a.length)]].map(Math.round)
   };
   measure.refLight=[luma(source,0,1),luma(source,.84,1)];
   measure.renderLight=[luma(render,0,1),luma(render,.84,1)];
   // The reference is mapped to red, the rendered camera to cyan. Where
   // contours coincide they go neutral. This only happens on the local QA copy.
   for(let j=0;j<pixels.length;j+=3){pixels[j]=Math.round((source[j]+2*source[j+1]+source[j+2])/4);pixels[j+1]=pixels[j+2]=Math.round((render[j]+2*render[j+1]+render[j+2])/4)}
   await sharp(pixels,{raw:{width:p.w,height:p.h,channels:3}}).jpeg({quality:94}).toFile(path.join(dir,'overlay'+p.name+'.jpg'))
  }
  console.log(p.name,measure.triangles,measure.rms?.toFixed(1),measure.refLight,measure.renderLight);
  journal.push(measure)
 }
 fs.writeFileSync(path.join(dir,'calibration.json'),JSON.stringify(journal,null,2))
 }finally{await browser.close()}
}

