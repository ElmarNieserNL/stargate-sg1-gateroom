'use strict';
// node tools/prop-review.cjs [source: 1..6|live] [views,comma,separated] [width] [room]
// Reproduce a distance series, construction cuts and four states in the GPU renderer.
// The isolated mode omits the surrounding room so the long lens can sit beyond the wall.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),sharp=require('sharp');
const [step='live',jobs='front,rake,start,back,plan,side,15m,5m,2m,50cm,macro,lit,active,hero,glyph',width='1280',room='']=process.argv.slice(2);
const glyphs=jobs==='symbols';
const w=Number(width),h=Math.round(w*9/16),views=glyphs?Array.from({length:39},(_,i)=>'g'+(i+1)):jobs.split(',');
const dir='qa/prop'+step+(room?'Room':'')+(glyphs?'/symbols':'');
process.chdir(path.join(__dirname,'..'));
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
   const page=await browser.newPage({viewport:{width:w,height:h}});
   page.on('pageerror',console.error);
   page.on('console',m=>{if(m.type()!=='log'||m.text().length<800)console.log(m.text().slice(0,800))});
   await page.setContent('<canvas id="canvas" width="'+w+'" height="'+h+'"></canvas>');
   for(const name of ['clock','core','gpu','industry','operations','room','deck','ring','fluid','camera','surface','post','renderer']){
     let file=name==='ring'&&step!=='live'?'snapshots/prop'+step+'.js':'src/'+name+'.js';
     let code=fs.readFileSync(file,'utf8');
     if(name==='surface')code=code.replace('void main(){\n int kind=', 'void main(){\n if(camera.z<-.999&&camera.z>-1.001&&camera.x>1.3&&P.x>.04) discard;\n int kind=');
     await page.addScriptTag({content:code});
   }
   await page.evaluate(({useRoom,onlyWheel})=>{
     const scene=new Group(),cam=newCamera(),room=useRoom&&makeRoom(scene),deck=useRoom&&makeDeck(scene);
     const ring=makeRing(scene),rig=makeCamera(cam,null);
     if(onlyWheel)ring.root.children=ring.root.children.filter(e=>e.name.includes('Address carriage'));
     const r=makeRenderer(canvas,scene);
     const report={tr:0,vertices:0,objects:0};
     ring.root.traverse(m=>{if(!m.isMesh)return;report.tr+=m.geometry.index.array.length/3;report.vertices+=m.geometry.attributes.position.count;report.objects++});
     console.log(JSON.stringify(report));
     window.capture=(name)=>{
       const dist={'15m':15,'5m':5,'2m':2,'50cm':.5};
       const C=[0,5.91,.29],camset={
         front:[[0,5.91,2.29],C,24,0],
         ref04:[[3.73,1.81,5.65],[2.185,4.993,0],11.74,79.24],
         ref13:[[0,5.92,4.5],[0,5.92,0],12.5,0],
         rake:[[-.63,5.45,1.34],C,40,78.72],
         start:[[.15,5.74,1.29],C,46,78.59],
         back:[[-.65,5.64,-1.69],[0,5.91,-.22],34,0],
         plan:[[.15,7.63,.19],[0,6.12,0],33,0],
         side:[[1.68,5.88,.21],[0,5.88,.1],38,0],
         cut:[[1.68,5.89,-1],[0,5.89,0],27,0],
         macro:[[.088,6.068,.469],[.077,6.057,.288],42,78.72],
         lit:[[0,5.91,2.29],C,24,79.18],
         active:[[0,5.91,2.29],C,24,87],
         hero:[[1.44,4.96,1.16],[1.84,5.29,.19],36,78.72],
         glyph:[[.38,5.26,.88],[.82,5.61,.14],36,0]
       };
       let spec=camset[name]||[[0,5.91,.29+dist[name]],C,46,79.18];
       const number=/^g(\d+)$/.exec(name);
       if(number)spec=[[.042,5.713,.975],[0,5.74,.145],20,0];
       if(!Number.isFinite(spec[0][2]))throw Error('Unknown view '+name);
       rig.setLook(...spec[0],...spec[1]);cam.fov=spec[2];
       let q=3,s=timeline(spec[3]),opts={...presets[q],q,reflect:0};
       cam.prepare(canvas.width,canvas.height);ring.update(s,q);if(useRoom){room.update(s,q);deck.update(s)}
       if(number)for(const m of ring.root.children)m.rotation.z=
         m.name.includes('Address carriage')?(+number[1]-1)*2*Math.PI/39:Math.PI/9;
       r.render(cam,s,opts,canvas.width,canvas.height);
       let err=r.gl.getError();if(err)throw Error('WebGL '+err+' in '+name);
       return {image:canvas.toDataURL('image/jpeg',.97),gpu:r.stats.gpu,state:[s.age,s.lock,s.locked,s.light]};
     };
   },{useRoom:!!room,onlyWheel:glyphs});
   let list=[],metadata={width:w,height:h,views:{}};
   for(let j=0;j<views.length;j++){
     let name=views[j],{image,gpu,state}=await page.evaluate(n=>capture(n),name);
     let buf=Buffer.from(image.split(',')[1],'base64');
     fs.writeFileSync(dir+'/'+name+'.jpg',buf);
     metadata.views[name]=state;metadata.gpu=gpu;
     if(glyphs){
       const label='<svg width="35" height="22" xmlns="http://www.w3.org/2000/svg"><rect width="35" height="22" fill="#141b25"/><text x="8" y="16" font-family="Arial" font-size="14" fill="#fff">'+(j+1)+'</text></svg>';
       list.push({input:await sharp(buf).resize(256,144).composite([{input:Buffer.from(label),left:0,top:0}]).png().toBuffer(),
                  top:Math.floor(j/6)*148,left:j%6*260});
     }else list.push({input:await sharp(buf).resize(480,270).png().toBuffer(),top:Math.floor(j/3)*270,left:j%3*480});
   }
   fs.writeFileSync(dir+'/report.json',JSON.stringify(metadata,null,2));
   await sharp({create:{width:glyphs?1556:1440,height:glyphs?1032:Math.ceil(list.length/3)*270,channels:3,background:'#111'}}).composite(list).jpeg({quality:93}).toFile(dir+'/sheet.jpg');
 }finally{await browser.close()}
})();
