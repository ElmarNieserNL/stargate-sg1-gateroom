'use strict';
// Pairwise overlap in the XY projection. Rasterise intervals from BOTH surfaces,
// using the rotational symmetry to test 1 sector against all its neighbours.
const fs=require('fs'), assert=require('node:assert/strict');
const lib=Function('module',['clock','core','iris'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n;\n')+'\nreturn {makeIris,Group,model}')(undefined);
const iris=lib.makeIris(new lib.Group());
function sample(u,level=0,w=500){
 iris.update(u);const {blades}=iris;
 const g=level?iris.blank(level):blades[0].geometry,p=g.attributes.position.array;
 const cx=3.06,off=w/2-.5,scale=w/(2*cx),L=w*w;
 const lo=new Float32Array(L).fill(Infinity),hi=new Float32Array(L).fill(-Infinity);
 let cross=0,min=Infinity,worst=[],count=0;
 let mask=new Uint8Array(L),buckets=new Uint32Array(31);
 let x0=0,x1=w-1,y0=0,y1=w-1;
 for(let [leaf,m] of blades.map(lib.model).entries()){
  const x=t=>scale*(m[0]*p[t]+m[4]*p[t+1]+m[12])+off,y=t=>scale*(m[1]*p[t]+m[5]*p[t+1]+m[13])+off;
  let xa=w,xb=0,ya=w,yb=0;
  for(let i=0;i<p.length;i+=9){
   let a=x(i),b=y(i),c=x(i+3),d=y(i+3),e=x(i+6),f=y(i+6);
   let X=Math.max(x0,Math.ceil(Math.min(a,c,e))),Y=Math.max(y0,Math.ceil(Math.min(b,d,f))),xx=Math.min(x1,Math.floor(Math.max(a,c,e))),yy=Math.min(y1,Math.floor(Math.max(b,d,f)));
   if(X>xx||Y>yy)continue;
   if(!leaf){xa=Math.min(X,xa);xb=Math.max(xx,xb);ya=Math.min(Y,ya);yb=Math.max(yy,yb)}
   c-=a;d-=b;e-=a;f-=b;
   let area=c*f-d*e;if(Math.abs(area)<1.e-10)continue;
   for(let j=Y;j<=yy;j++)for(let r=X;r<=xx;r++){
    let k=j*w+r;if(leaf&&!mask[k])continue;
    const s=((r-a)*f-(j-b)*e)/area,t=((j-b)*c-(r-a)*d)/area;
    if(s<0||t<0||s+t>1)continue;
    const z=(1-s-t)*p[i+2]+s*p[i+5]+t*p[i+8];
    if(!leaf){lo[k]=Math.min(lo[k],z);hi[k]=Math.max(hi[k],z);mask[k]=1;continue}
    const R=Math.hypot(j-off,r-off)/scale;if(R>3.048||R<.001)continue;
    const gap=leaf<=blades.length/2?lo[k]-z:z-hi[k];
    if(gap<min){min=gap;worst=[leaf,R,(r-off)/scale,(j-off)/scale].map(t=>+t.toFixed(5))}
    if(gap<-.00001){cross++;buckets[Math.floor(10*R)]++}count++
   }
  }
  if(!leaf){x0=xa;x1=xb;y0=ya;y1=yb}
 }
 return {u,level,cross,count,minMm:Number.isFinite(min)?+(min*1000).toFixed(4):null,worst,buckets:cross?Array.from(buckets):undefined}
}
let out=[];
for(let level of (process.argv[2]||'0').split(',').map(Number)){
 const steps=Number(process.argv[3]||20);
 for(let i=0;i<=steps;i++){let s=sample(i/steps,level,Number(process.argv[4]||512));out.push(s);if(s.cross)console.log(JSON.stringify(s))}
}
fs.mkdirSync('qa',{recursive:true});fs.writeFileSync('qa/clearance45.json',JSON.stringify(out,null,1));
console.log(out.length,'poses, pairs sampled',out.reduce((t,s)=>t+s.count,0),'negative crossings',out.reduce((t,s)=>t+s.cross,0));
if(out.some(s=>s.cross))process.exitCode=1;