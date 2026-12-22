'use strict';
// node tools/irradiance-check.cjs [source=src] [name=verify]
const assert=require('node:assert/strict');process.chdir(require('node:path').join(__dirname,'..'));
const fs=require('fs'),{chromium}=require('playwright'),sharp=require('sharp');
(async()=>{
let src=process.argv[2]||'src',name=process.argv[3]||'verify',dir='work/bounceDev/'+name;fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch({channel:'chrome',headless:true});
try{
 const w=896,h=504;let p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',console.error);
 await p.setContent('<canvas id="canvas" width="896" height="504"></canvas>');
 for(let n of ['clock','core','gpu','industry','operations','room','deck','ring','fluid','camera','surface','post','renderer','probes','irradiance','baked']){
 if(fs.existsSync(src+'/'+n+'.js'))await p.addScriptTag({path:src+'/'+n+'.js'})
 }
 await p.evaluate(()=>{
 let scene=new Group(),cam=newCamera(),room=makeRoom(scene),deck=makeDeck(scene),gate=makeRing(scene),rig=makeCamera(cam,null),r=makeRenderer(canvas,scene);
 window.snap=([id,q,irradiance])=>{
 let spec=rig.view(id),s=timeline(spec.time||0),opts={...presets[q],q,irradiance};
 cam.prepare(canvas.width,canvas.height);gate.update(s,q);deck.update(s);room.update(s,q);
 let stats=r.render(cam,s,opts,canvas.width,canvas.height);
 let err=r.gl.getError();if(irradiance&&q>=3&&stats.bounceBytes!==165888)throw Error("Verify diffuse field binding");if(err)throw Error('WebGL '+err);
 return [canvas.toDataURL('image/png'),stats.bounceBytes]}
 });
 let files=[],scores=[];
 for(let [i,id] of [1,3,6,8,11,12,19,20,31,32,1,1].entries()){
 let q=i===10?1:i===11?5:3,raw=[];
 for(let j=0;j<2;j++){
 let [data,bytes]=await p.evaluate(v=>snap(v),[id,q,!!j]),buf=Buffer.from(data.split(',')[1],'base64');
 fs.writeFileSync(dir+'/'+id+'-'+q+'-'+j+'.png',buf);
 raw.push(await sharp(buf).removeAlpha().raw().toBuffer());
 if(i<10)files.push({input:await sharp(buf).resize(364).png().toBuffer(),top:i*205,left:j*365});
 }
 let delta=0,absolute=0,maximum=0,touched=0,meanY=[0,0],histogram=new Uint32Array(256);
 for(let k=0;k<raw[0].length;k++){
 let a=raw[0][k],b=raw[1][k],error=Math.abs(b-a);
 delta+=b-a;absolute+=error;maximum=Math.max(maximum,error);if(error)touched++;histogram[error]++;
 let f=[.2126,.7152,.0722][k%3];meanY[0]+=f*a;meanY[1]+=f*b;
 }
 let num=raw[0].length,percent=0,p99=0;for(let i=0;i<256;i++){percent+=histogram[i];if(percent>=num*.99){p99=i;break}}
 let row={id,q,MAE:+(absolute/num).toFixed(3),drift:+(delta/num).toFixed(3),p99,maximum,percentChanged:+(100*touched/num).toFixed(2),Y:meanY.map(x=>+(3*x/num).toFixed(3))};
 console.log(JSON.stringify(row));scores.push(row);
 if(q===3&&id===1)assert(row.MAE>.03,"No diffuse effect");
 if(q===1||id===12||id===11)assert(row.MAE<.015,"Check gated diffuse transport");
 }
 fs.writeFileSync(dir+'/scores.json',JSON.stringify(scores,null,2));
 await sharp({create:{width:730,height:2050,channels:3,background:'#131313'}}).composite(files).jpeg({quality:92}).toFile(dir+'/sheet.jpg');
}finally{await b.close()}
})();
