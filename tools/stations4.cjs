'use strict';
// node tools/stations4.cjs qa/stations4/inspection 4 1440 3
// Reproducible station cameras for checking both releases. Angles vertical.
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
// Standalone CPU geometry and monitor regression, no browser packages needed.
function audit(){
 const assert=require('node:assert/strict');
 const src=['clock','core','operations'].map(id=>fs.readFileSync(path.resolve(__dirname,'..','src',id+'.js'),'utf8')).join('\n');
 const document={createElement(){
  const ink=new Proxy({labels:[],fillText(v){this.labels.push(String(v))},createLinearGradient(){return this}},{
   get(t,k){return k in t?t[k]:(...args)=>{if(args.some(Number.isNaN))throw Error('NaN '+k)}}
  });return {getContext:()=>ink}
 }};
 const [Group,makeOps,banks,keyforms,stateAt,irisDriver]=new Function('document',src+'\nreturn [Group,makeOperations,opsScreenBanks,opsKeys,stateAt,irisDriver]')(document);
 const root=new Group(),ops=makeOps(root),displays=banks.get(root);
 const {shape,far,worn,keyCount:keys}=keyforms.get(root)[1];
 assert.equal(keys,101);
 assert(shape.attributes.position.count+worn.attributes.position.count>keys*25);
 assert(worn.attributes.position.count>0);
 assert.equal(far.index.array.length,keys*30);
 assert(far.index.array.length<shape.index.array.length);
 assert(keyforms.get(root).profiles.size<keys);
 root.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry;
  for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite));
  assert(g.index.array.every(v=>v>=0&&v<g.attributes.position.count))
 });
 const pathXZ=[[-4.79,16.20],[-3.75,16.30],[-2.60,16.45],[-1.20,16.63],[0,16.58],[0,15.89]];
 let clearance=10;
 for(let i=1;i<pathXZ.length;i++)for(let j=0;j<=100;j++){
  const [x,z]=pathXZ[i].map((v,a)=>v*j/100+(1-j/100)*pathXZ[i-1][a]);
  for(const [x0,z0,x1,z1] of ops.obstacles)clearance=Math.min(clearance,Math.hypot(Math.max(0,x0-x,x-x1),Math.max(0,z0-z,z-z1)))
 }
 assert(clearance>.36);
 const irisViews=['dial','security'],eye={x:0,y:2.71,z:15.89};
 let transitions=0,locks=0;
 function step(s){
  for(const d of displays.values())d.g.labels.length=0;
  ops.update(s,3,eye)
 }
 for(let id=0;id<3;id++){
  let old=0;
  for(let i=0;i<2200;i++){
   const t=i/60,s=stateAt(t,t<1?-1:t-1,t<33?-1:t-33,t<31,id);
   step(s);
   if(s.locked>old){
    assert(displays.get('dial').g.labels.includes(s.locked+' / 7'));
    assert.equal((Math.round(s.angle/(Math.PI*2)*39)%39+39)%39+1,s.glyphs[s.locked-1]);
    locks++
   }
   old=s.locked
  }
  for(const age of [-1,32]){
   const iris=irisDriver();let previous='';
   for(let i=0;i<291;i++){
    if(i===1||i===150)assert(iris.toggle(age,-1));
    iris.tick(1/60);
    const s=iris.sample(stateAt(40+i/60,age,-1,true,id));step(s);
    if(previous!==s.irisState){
     for(const role of irisViews)assert(displays.get(role).g.labels.includes(s.irisState.replace('_',' ')));
     transitions++;previous=s.irisState
    }
   }
   assert.equal(iris.phase,0)
  }
 }
 assert.equal(locks,21);assert.equal(transitions,30);
 console.log({keys,clearance,locks,transitions})
}

const views=[
 ['overview',[-3.014,2.585,15.92],[-.2,2.382,16.56],68],
 ['operator',[-.27,2.435,15.89],[.06,2.062,15.17],42],
 ['keyboard',[.093,2.291,15.663],[.018,1.916,15.391],29],
 ['crt',[-1.842,2.399,15.811],[-1.213,2.082,14.971],39],
 ['crt-side',[-.479,2.36,15.116],[-1.11,2.061,15.01],45],
 ['aisle',[.421,2.649,16.225],[-3.48,2.51,18.33],53],
 ['bay',[-2.8,2.461,17.832],[-4.636,2.351,17.974],54],
 ['plot',[-.564,2.674,16.189],[2.256,2.74,18.649],49],
 ['tower',[-1.63,1.452,15.891],[-1.84,1.679,15.275],37],
 ['chairs',[.665,1.844,16.658],[1.254,1.755,15.812],54],
 ['back',[.364,2.766,12.962],[.04,2.69,17.85],56],
 ['bench',[1.24,2.098,16.075],[1.13,2.051,15.013],41],
 ['rack',[-2.665,2.561,17.562],[-2.878,2.655,18.224],45],
 ['ops',[-1.052,2.712,15.983],[.623,1.945,15.124],32],
 ['side-desk',[1.31,2.671,16.343],[2.45,2.013,15.514],52],
 ['phone',[-.483,2.27,15.387],[-.707,2.019,14.886],35]
];
async function run(){
 if(process.argv[2]==='--check')return audit();
 const {chromium}=require('playwright'),sharp=require('sharp');
 const [dir='qa/stations4/inspection',rev='4',size='1280',q='3',subset='',samples='1']=process.argv.slice(2);
 fs.mkdirSync(dir,{recursive:true});
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try {
  const page=await browser.newPage();
  let errors=[];
  page.on('pageerror',err=>errors.push(String(err.stack||err)));
  await page.goto(pathToFileURL(path.resolve('outputs/Stargate-Command-v'+rev+'.0.html')).href+'?tourCapture=1');
  await page.waitForFunction(()=>window.studyViews||document.getElementById('loadText').textContent.length>80,null,{timeout:60000});
  if(errors.length)throw Error(errors.join('\n'));
  const summary=[];
  for(const [name,eye,aim,fov] of views){
   if(subset&&!subset.split(',').includes(name))continue;
   const {img,stats,err}=await page.evaluate(([pos,target,f,w,profile,n])=>{
    let stats=studyFrame(pos,target,f,9,[1,1],w,w*9/16,profile,n);
    return {img:document.getElementById('screen').toDataURL('image/png').split(',')[1],stats,err:Gateroom.status.err}
   },[eye,aim,fov,+size,+q,+samples]);
   if(err||errors.length)throw Error([err,...errors].join('\n'));
   await sharp(Buffer.from(img,'base64')).jpeg({quality:96,chromaSubsampling:'4:4:4'}).toFile(path.join(dir,name+'.jpg'));
   console.log(name,stats.draws,stats.triangles);
   summary.push({name,eye,aim,fov,stats});
  }
  fs.writeFileSync(path.join(dir,'shots.json'),JSON.stringify(summary,null,1))
 }finally{await browser.close()}
}
if(require.main===module)run().catch(err=>{console.error(err);process.exitCode=1});
module.exports=views;

