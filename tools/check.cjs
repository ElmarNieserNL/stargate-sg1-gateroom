const {chromium}=require('playwright'),fs=require('fs'),sharp=require('sharp');
const art=process.argv[2]||'v1',q=Number(process.argv[3]||3),w=Number(process.argv[4]||960),h=w*9/16,ids=(process.argv[5]||Array.from({length:22},(_,i)=>i+1).join(',')).split(',').map(Number);
(async()=>{
let b=await chromium.launch({channel:'chrome',headless:true}),dir='qa/'+art;
fs.mkdirSync(dir,{recursive:true});
try{let p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',console.error);p.on('console',m=>{if(m.type()!=='log'||m.text().length<800)console.log(m.text().slice(0,800))});
await p.setContent('<canvas id="canvas" width="'+w+'" height="'+h+'"></canvas>');
for(let f of ['clock','core','gpu','industry','operations','room','deck','ring','fluid','camera','surface','post','renderer',...(fs.existsSync('src/probes.js')?['probes']:[]),...(fs.existsSync('src/irradiance.js')?['irradiance']:[]),...(fs.existsSync('src/baked.js')?['baked']:[])])await p.addScriptTag({path:'src/'+f+'.js'});
await p.evaluate(q=>{
let scene=new Group(),cam=newCamera(),room=makeRoom(scene),deckModel=makeDeck(scene);let ring=makeRing(scene),rig=makeCamera(cam,null),r=makeRenderer(canvas,scene);
window.shot=(i)=>{
 let item=rig.view(i),s=timeline(item.time||0),opts={...presets[q],q};
 cam.prepare(canvas.width,canvas.height);ring.update(s,q);deckModel.update(s);room.update(s,q);r.render(cam,s,opts,canvas.width,canvas.height);
 if(i===1||i===12)console.log(JSON.stringify(r.stats));
 if(r.gl.getError())throw Error('WebGL-fout '+i);
 return canvas.toDataURL('image/jpeg',.952)}
},q);
let list=[];for(let j=0;j<ids.length;j++){
 let i=ids[j],data=await p.evaluate(i=>shot(i),i),buf=Buffer.from(data.split(',')[1],'base64');
 fs.writeFileSync(dir+'/'+String(i).padStart(2,'0')+'.jpg',buf);
 list.push({input:await sharp(buf).resize(432).png().toBuffer(),top:Math.floor(j/3)*243,left:j%3*432});
}
await sharp({create:{width:1296,height:Math.ceil(list.length/3)*243,channels:3,background:'#111'}}).composite(list).jpeg({quality:91}).toFile(dir+'/sheet.jpg');
}finally{await b.close()}
})();
