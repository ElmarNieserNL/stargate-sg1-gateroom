// Generate a separate inspection build from the exact game, without altering the release shader.
// Tools-only edge buffers are filled on first use and released with the inspection page.
const fs=require('fs'),path=require('path'),cp=require('child_process');
const dir=process.argv[2]||'qa/inspect45',width=process.argv[3]||'1024';
fs.mkdirSync(dir,{recursive:true});
const html=path.resolve(dir,'inspect.html'),file=path.resolve(dir,'rig.json');
let s=fs.readFileSync(process.env.SGC_VIEW||'outputs/Stargate-Command-v4.6.html','utf8');
function swap(from,to){
 if(!s.includes(from))throw Error('Missing inspection marker '+from);
 s=s.replace(from,()=>to)
}
swap('n=1,iris=0,dir=0)','n=1,iris=0,dir=0,inspect=0)');
swap('...irisPose(stateAt(age','inspect,...irisPose(stateAt(age');
// Preserve the brightness from transport separately from any authored
// vertex pigments. The dormant diagnostic attribute is tools-only.
swap('  if(!dyn&&typeof applyBake==="function")applyBake(data,idx,m);',`
  const cavity=new Float32Array(nv).fill(1);
  if(!dyn&&typeof applyBake==="function"){
    const neutral=data.slice();
    for(let i=0;i<nv;i++)neutral[i*11+9]=1.;
    if(applyBake(neutral,idx,m))for(let i=0;i<nv;i++)cavity[i]=neutral[i*11+9];
    applyBake(data,idx,m);
  }`);
swap('  let instanceBuffer=null;',`
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,cavity,gl.STATIC_DRAW);
  gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,1,gl.FLOAT,false,4,0);
  let instanceBuffer=null;`);
swap('out vec3 P,N,C;out vec2 uv;', 'layout(location=5) in float cavity;out float ambientVis;out vec3 P,N,C;out vec2 uv;');
swap('in vec3 P,N,C;in vec2 uv;', 'in float ambientVis;in vec3 P,N,C;in vec2 uv;');
swap('uv=uv0;C=pigment;', 'uv=uv0;C=pigment;ambientVis=cavity;');
swap('uniform float bus, irisEnergy;', 'uniform float bus, irisEnergy; uniform int diag;');
swap("p.f('bus',s.bus","p.i('diag',s.inspect||0);p.f('bus',s.bus");
swap('if(kind==3){outColor','if(kind==3&&diag==0){outColor');
swap(' vec3 l=normalize(w),h=', ' if(diag==9)return vec3(0.); vec3 l=normalize(w),h=');
// 1 clay, 2 hidden-line mesh, 3 vertex normals, 4 face normals,
// 5 roughness, 6 metalness, 7 occlusion, 8 direct, 9 indirect.
// 10-12 are neutral, hard side and raking light on the untextured die.
swap(' nv=max(.01,dot(n,v));',`
 if(diag>0&&diag<=7||diag>=10){
   vec3 L=normalize(vec3(-.69,.55,.49));
   if(diag==10)L=normalize(vec3(.1,.45,1.));
   if(diag==11)L=normalize(vec3(-1.,.04,.26));
   if(diag==12)L=normalize(vec3(.75,.35,.08));
   float shadowLit=visibility(keyMap,keyVP*vec4(P+ng*.005,1.),.00036);
   float vis=shutter?leafShade(ng):mix(.48,1.,shadowLit);
   float g=max(0.,dot(ng,L)),f=max(0.,dot(ng,normalize(vec3(.65,.39,.18))));
   vec3 c=vec3(.068+.535*g*vis+.125*f+.102*max(ng.y,0.));
   c*=clamp(ambientVis,.50,1.);
   if(diag>=10)c=vec3(.053+.69*g*(diag==11?vis:1.));
   if(diag==2)c=vec3(.115,.67,.83);
   if(diag==3)c=.5+.5*normalize(N);
   if(diag==4)c=.5+.5*normalize(cross(dFdx(P),dFdy(P)));
   if(diag==5)c=vec3(rough);
   if(diag==6)c=vec3(metal);
   if(diag==7)c=vec3(shutter?vis:clamp(ambientVis,.0,1.));
   outColor=vec4(c,1.);return;
 }
 nv=max(.01,dot(n,v));`);
swap(' if(kind==7&&(px.a', ' if(diag==0&&kind==7&&(px.a');
swap('col+=env*fres*','if(diag!=8)col+=env*fres*');
swap('if(shutter){\n   float rr=', 'if(shutter&&diag==0){\n   float rr=');
swap('if((castGate||shutter)&&n.z<','if(diag==0&&(castGate||shutter)&&n.z<');
swap('if(lens){\n   // A scattering','if(lens&&diag==0){\n   // A scattering');
swap('if(mist&&!sealedHall)','if(!s.inspect&&mist&&!sealedHall)');
swap('if(!sealedHall)vents?.draw(s,cam,','if(!s.inspect&&!sealedHall)vents?.draw(s,cam,');
swap('if(reflection&&!sealedHall){','if(!s.inspect&&reflection&&!sealedHall){');
swap('paneVisible=!!pane','paneVisible=!s.inspect&&!!pane');
swap('||x.m.userData.kind===23||x.m.userData.kind===4||x.m.userData.kind===7||','||(s.inspect!==2&&(x.m.userData.kind===23||x.m.userData.kind===4||x.m.userData.kind===7))||');
swap('vec3 crossL=vec3(at,','if(diag==8)sum=vec3(0.);vec3 crossL=vec3(at,');
swap('sum+=emission*tint*C;', 'if(diag==0)sum+=emission*tint*C;');
swap('vec3 wr=vec3(3.7','if(diag==8)col=vec3(0.);vec3 wr=vec3(3.7');
swap('}else col+=emission*tint*C;', '}else if(diag==0)col+=emission*tint*C;');
swap(' float air=1.-exp(-dist*',' float air=diag>0?0.:1.-exp(-dist*');
swap('const postFS=`','const postFS=`\nuniform int channel;');
swap(' float z=viewZ(uv);vec3 c=texture(source,uv).rgb;',`
 float z=viewZ(uv);vec3 c=texture(source,uv).rgb;
 if(channel>0){
  if(channel==8||channel==9)c=1.-exp(-c*1.65);
  if(channel!=3&&channel!=4&&channel!=5&&channel!=6&&channel!=7)c=pow(max(vec3(.0),c),vec3(.4545));
  col=vec4(c,1.);return;
 }`);
swap("let p=post;p.use();","let p=post;p.use();p.i('channel',s.inspect||0);");
swap('if(!sealedHall)fluid.draw(s,cam,','if(!s.inspect&&!sealedHall)fluid.draw(s,cam,');
swap('solids(cam,s,o,scene,false,true);','if(!s.inspect)solids(cam,s,o,scene,false,true);');
swap('if(!sealedHall&&o.q>=2','if(!s.inspect&&!sealedHall&&o.q>=2');
swap('if(!glass&&!mirror&&!panePass&&o.q<=2){','if(!glass&&!mirror&&!panePass&&(o.q<=2||s.inspect===2)){');
swap('draw(x,shadow,false,true)','draw(x,shadow,false,s.inspect!==2)');
swap('   draw(x,p,front,false,lane)',`
   if(s.inspect===2){
    gl.bindVertexArray(x.vao);p.m('world',x.world);
    const E=gl.ELEMENT_ARRAY_BUFFER;
    if(!x.lines){
      const ids=x.compact?new Uint16Array(x.ni):new Uint32Array(x.ni);
      gl.getBufferSubData(E,0,ids);
      const seg=new ids.constructor(x.ni*2);
      for(let j=0;j<x.ni;j+=3){
       const a=ids[j],b=ids[j+1],c=ids[j+2],k=2*j;
       seg[k]=a;seg[k+1]=b;seg[k+2]=b;seg[k+3]=c;seg[k+4]=c;seg[k+5]=a
      }
      x.tris=gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING);
      x.lines=gl.createBuffer();gl.bindBuffer(E,x.lines);gl.bufferData(E,seg,gl.STATIC_DRAW)
    }
    gl.bindBuffer(E,x.lines);gl.depthMask(false);gl.depthRange(0,.999995);
    gl.drawElementsInstanced(gl.LINES,x.ni*2,x.compact?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,0,x.instances);
    gl.depthRange(0,1);gl.depthMask(true);gl.bindBuffer(E,x.tris)
   }else draw(x,p,front,false,lane)`);
fs.writeFileSync(html,s);
const views=JSON.parse(fs.readFileSync('docs/VIEWS45.json','utf8'));
const pick=(i,inspect=1,iris=views[i-1].iris)=>({...views[i-1],inspect,iris});
const clay=[1,2,5,8,7,9,12,13,14,15,4,16,18,21,24,25,34,36];
let suite=[...clay.map(i=>pick(i)),...[2,4,16,5,8,13,14].map(i=>pick(i,2)),
 ...[2,14,9,8].flatMap(i=>[3,4,5,6,7,8,9,0].map(mode=>pick(i,mode))),
 ...[10,11,12].map(mode=>pick(4,mode))];
if(process.argv[4])suite=JSON.parse(fs.readFileSync(process.argv[4],'utf8'));
fs.writeFileSync(file,JSON.stringify(suite));
if(!process.env.SGC_INSPECT_ONLY){
 try{cp.execFileSync(process.execPath,['tools/study.cjs',dir,process.argv[5]||'4',width,process.argv[6]||'1',file],{env:{...process.env,SGC_VIEW:html},stdio:'inherit'})}
 finally{fs.unlinkSync(html)}
}
