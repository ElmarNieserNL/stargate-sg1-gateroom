// Studio matching. The reference originals are not required for rendering, only for measuring or making private plates.
const {chromium}=require('playwright'),fs=require('fs'),sharp=require('sharp');
const art=process.argv[2]||'match',src=process.argv[3]||'src',w=Number(process.argv[4]||960),q=Number(process.argv[5]||3),filter=(process.argv[6]||'').split(',').map(Number);
const refs=JSON.parse(fs.readFileSync('tools/reference.json','utf8').replace(/^\uFEFF/,'')).filter(r=>!filter[0]||filter.includes(+r[0]));
(async()=>{
let dir='qa/'+art;fs.mkdirSync(dir,{recursive:true});
let b=await chromium.launch({channel:'chrome',headless:true});
try{let p=await b.newPage({viewport:{width:w,height:w}});p.on('pageerror',console.error);p.on('console',m=>{if(m.type()!=='log'||m.text().length<800)console.log(m.text().slice(0,800))});
await p.setContent('<canvas id="canvas"></canvas>');
for(let f of ['clock','core','gpu','industry','operations','room','deck','ring','fluid','camera','surface','post','renderer','probes','irradiance','baked'])if(fs.existsSync(src+'/'+f+'.js'))await p.addScriptTag({path:src+'/'+f+'.js'});
await p.evaluate(q=>{
let scene=new Group(),cam=newCamera(),room=makeRoom(scene),deck=makeDeck(scene),ring=makeRing(scene),rig=makeCamera(cam,null),r=makeRenderer(canvas,scene);
window.shot=([pos,step,near,w,h,setLight])=>{
canvas.width=w;canvas.height=h;
let s=timeline(pos[7]||0),opts={...presets[q],q,setLight};if(step)s.angle=step*2*Math.PI/39;
rig.setLook(...pos);cam.rotation.z=(pos[8]||0)*Math.PI/180;cam.fov=pos[6];cam.prepare(w,h);
if(near){cam.projection=perspective(cam.fov,w/h,near);cam.vp=mul(cam.projection,cam.view)}
ring.update(s,q);deck.update(s);room.update(s,q);r.render(cam,s,opts,w,h);
let err=r.gl.getError();if(err)throw Error('WebGL-fout '+err);
return canvas.toDataURL('image/jpeg',.965)}
},q);
let poses=[];
for(let [id,file,pos,step,near,asp,setup] of refs){
let f='refs/'+file,m=fs.existsSync(f)?await sharp(f).metadata():null;
let h=Math.round(w*(m?m.height/m.width:asp||.675));let data=await p.evaluate(pose=>shot(pose),[pos,step,near,w,h,setup||0]);
fs.writeFileSync(dir+'/'+id+'.jpg',Buffer.from(data.split(',')[1],'base64'));poses.push([id,file,pos,step||0,near||0,h/w,setup||0]);
}
fs.writeFileSync(dir+'/poses.json',JSON.stringify(poses,null,1));console.log(art,poses.length,'OK');
}finally{await b.close()}
})();
