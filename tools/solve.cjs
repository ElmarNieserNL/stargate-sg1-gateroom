'use strict';
// node tools/depth.cjs 04 1200, then node tools/solve.cjs 04. Measurements in the 1200px study.
// The source image can be omitted. Measurements are 2D annotations, not image data.
const id=process.argv[2]||'04',fs=require('fs');
const {w,h,pos,near,pose:M,proj:B}=require('../work/markers/'+id+'.json'),depth=fs.readFileSync('work/markers/'+id+'.bin');
const landmarks=require('./points'+id+'.json');
function pick(x,y){
 let j=4*((h-1-Math.floor(y))*w+Math.floor(x)),z=depth[j]/255+depth[j+1]/65025+depth[j+2]/16581375;
 const t=B[14]/(2*z-1+B[10]);
 let dx=t*((2*(x+.5)/w-1)/B[0]),dy=t*((1-2*(y+.5)/h)/B[5]);
 return [0,1,2].map(i=>M[i+12]+dx*M[i]+dy*M[i+4]-t*M[i+8]);
}
const data=landmarks.map(([x,y,u,v,wt])=>({P:pick(x,y),x,y,u,v,wt}));
const unit=v=>v.map(t=>t/Math.hypot(...v)), dot=(a,b)=>a.reduce((s,t,i)=>s+t*b[i],0), cross=(a,b)=>a.map((t,i)=>a[(i+1)%3]*b[(i+2)%3]-a[(i+2)%3]*b[(i+1)%3]);
function camera(c){
 const [x,y,z,tx,ty,fov,tilt]=c,back=unit([x-tx,y-ty,z]),side=unit(cross([0,1,0],back)),up=cross(back,side);
 let k=h*.5/Math.tan(Math.PI*fov/360);
 return pt=>{let v=pt.map((t,i)=>t-c[i]),m=-k/dot(v,back);let a=m*dot(v,side),b=m*dot(v,up),r=tilt*Math.PI/180;return [w*.5+a*Math.cos(r)+b*Math.sin(r),h*.5+a*Math.sin(r)-b*Math.cos(r)]};
}
const base=[...pos.slice(0,5),pos[6],pos[8]||0],reg=[.85,.85,1.38,.22,.22,2.1,.0005],scale=8;
function resid(c){
 const render=camera(c);let err=[];
 for(let {P,u,v,wt} of data){let [a,b]=render(P),dist=Math.hypot(a-u,b-v),r=Math.sqrt(wt/(1+(dist/45)**2)**.35);err.push((a-u)*r,(b-v)*r)}
 return err.concat(c.map((x,j)=>scale*(x-base[j])/reg[j]));
}
function solve(c){
 let damp=1;
 for(let i=0;i<60;i++){
 const r=resid(c),J=c.map((v,j)=>{let a=c.slice();a[j]+=.00003;return resid(a).map((t,k)=>(t-r[k])/.00003)});
 let C=J.map((x,j)=>[...J.map((y,l)=>dot(x,y)+(l===j?damp:0)),-dot(x,r)]);
 for(let j=0;j<c.length;j++){
  C[j]=C[j].map(v=>v/C[j][j]);
  for(let l=0;l<c.length;l++)if(l!==j)C[l]=C[l].map((v,k)=>v-C[l][j]*C[j][k]);
 }
 const next=c.map((v,j)=>v+C[j][c.length]);
 if(Math.hypot(...resid(next))<Math.hypot(...r)){c=next;damp*=.33}else damp*=4;
 }
 return c;
}
let fit=solve(base),render=camera(fit),marks=data.map(m=>{let [x,y]=render(m.P);return {...m,now:[x,y],before:Math.hypot(m.x-m.u,m.y-m.v),after:Math.hypot(x-m.u,y-m.v)}});
const pose=[...fit.slice(0,5),0,fit[5],pos[7],fit[6]];
let report={pose,original:pos,marks};
for(let l of ['before','after']){
 const errs=marks.filter(t=>t.wt>=.5).map(t=>t[l]).sort((a,b)=>a-b);
 report[l]={count:errs.length,median:errs[Math.floor(errs.length*.5)],rms:Math.hypot(...errs)/Math.sqrt(errs.length)};
}
fs.writeFileSync('qa/calibration'+id+'.json',JSON.stringify(report,(k,v)=>typeof v==='number'?+v.toFixed(5):v,1));
console.log(pose,report.before,report.after);
for(let t of marks)console.log(t.x,t.y,'z',t.P[2].toFixed(2),Math.round(t.before),'to',Math.round(t.after));
