'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const lib=Function('module',['clock','core','iris','tour'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n;\n')+'\nreturn {makeTour,Group,makeIris,model,irisDriver,stateAt,irisPose}')(undefined);
let parent=new lib.Group(),a=lib.makeIris(parent),d=lib.irisDriver();
assert.equal(a.blades.length,20);
function projected(u,w=512){
 a.update(u);
 let cover=new Uint8Array(w*w),scale=w/(2*2.299),origin=w/2-.5;
 for(const leaf of a.blades){
  let p=leaf.geometry.attributes.position.array,m=lib.model(leaf);
  let x=t=>scale*(m[0]*p[t]+m[4]*p[t+1]+m[12])+origin;
  let y=t=>scale*(m[1]*p[t]+m[5]*p[t+1]+m[13])+origin;
  for(let i=0;i<p.length;i+=9){
    const ax=x(i),ay=y(i),bx=x(i+3),by=y(i+3),cx=x(i+6),cy=y(i+6);
    let dx=bx-ax,dy=by-ay,ex=cx-ax,ey=cy-ay,k=dx*ey-ex*dy;
    if(k<=0)continue;
    const minX=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),maxX=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)));
    const minY=Math.max(0,Math.ceil(Math.min(ay,by,cy))),maxY=Math.min(w-1,Math.floor(Math.max(ay,by,cy)));
    for(let j=minY;j<=maxY;j++)for(let r=minX;r<=maxX;r++){
     let f=(r-ax)*ey-(j-ay)*ex,b=(j-ay)*dx-(r-ax)*dy;
     if(f>=0&&b>=0&&f+b<=k)cover[j*w+r]=1
    }
  }
 }
 let holes=0,all=0;
 for(let j=0;j<w;j++)for(let r=0;r<w;r++)if((j-origin)**2+(r-origin)**2<(w*.5)**2){
  all++;holes+=1-cover[j*w+r]
 }
 return {u,all,holes,fraction:holes/all}
}
let aperture=[],last=1;
for(let i=0;i<=24;i++){
 let data=projected(i/24,i===24?1536:384);aperture.push(data);
 assert.ok(data.fraction<=last+.00001,JSON.stringify(data));last=data.fraction
}
console.log('Coverage',aperture[0],aperture[12],aperture.at(-1));
assert.equal(aperture.at(-1).holes,0);assert.equal(aperture[0].fraction,1);
for(const age of [-1,32])for(let i=0;i<100;i++){
 assert.equal(d.toggle(age,-1),true);assert.equal(d.toggle(age,-1),false);
 assert.equal(d.sample({}).irisState,'IRIS_CLOSING');for(let j=0;j<90;j++)d.tick(.025);
 assert.equal(d.sample({}).irisState,'IRIS_CLOSED');assert.ok(d.sample({light:1}).illumination<=.02);
 assert.equal(d.toggle(age,-1),true);assert.equal(d.sample({}).irisState,'IRIS_OPENING');d.tick(2.2);
 assert.equal(d.sample({}).irisState,'IRIS_OPEN')
}
for(let t=0;t<28.55;t+=.005)assert.ok(!d.toggle(t,-1));
assert.ok(!d.toggle(31,.66));
const tour=lib.makeTour();
let modes=new Set();
for(let i=0;i<10800;i++){
 const {s}=tour.sample(i/60);assert.ok(!(s.burst>0&&s.iris>0));modes.add(s.irisState)
}
assert.equal(modes.size,4);
console.log('200 cycles, 10,800 samples',Array.from(modes));
fs.mkdirSync('qa',{recursive:true});fs.writeFileSync('qa/iris-test.json',JSON.stringify(aperture));
