// Generate a separate inspection build from the exact game, without altering the release shader.
// Tools-only edge buffers are filled on first use and released with the inspection page.
const fs=require('fs'),path=require('path'),cp=require('child_process');
const dir=process.argv[2]||'qa/inspect4',width=process.argv[3]||'1024';
fs.mkdirSync(dir,{recursive:true});
const html=path.resolve(dir,'inspect.html'),file=path.resolve(dir,'rig.json');
let s=fs.readFileSync('outputs/Stargate-Command-v4.0.html','utf8');
function swap(from,to){
 if(!s.includes(from))throw Error('Missing inspection marker '+from);
 s=s.replace(from,()=>to)
}
swap('n=1,iris=0,dir=0)','n=1,iris=0,dir=0,inspect=0)');
swap('...irisPose(stateAt(age','inspect,...irisPose(stateAt(age');
swap('uniform float bus, irisEnergy;', 'uniform float bus, irisEnergy; uniform int diag;');
swap("p.f('bus',s.bus","p.i('diag',s.inspect||0);p.f('bus',s.bus");
swap('if(kind==3){outColor','if(kind==3&&diag==0){outColor');
swap(' vec3 l=normalize(w),h=', ' if(diag==9)return vec3(0.); vec3 l=normalize(w),h=');
swap(' nv=max(.01,dot(n,v));',`
 if(diag>0&&diag<=7){
   vec3 c=vec3(.69)*(.21+.79*max(0.,dot(ng,normalize(vec3(.59,.72,.44)))))*C;
   if(diag==2)c=vec3(.18,.58,.64);
   if(diag==3)c=.5+.5*ng;
   if(diag==4)c=base/max(vec3(.08),C);
   if(diag==5)c=vec3(rough);
   if(diag==6)c=vec3(metal);
   if(diag==7)c=vec3(clamp(dot(C,vec3(.2126,.7152,.0722)),.0,1.));
   outColor=vec4(c,1.);return;
 }
 nv=max(.01,dot(n,v));`);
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
  if(channel!=3&&channel!=5&&channel!=6&&channel!=7)c=pow(max(vec3(.0),c),vec3(.4545));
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
    gl.drawElements(gl.LINES,x.ni*2,x.compact?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,0);
    gl.depthRange(0,1);gl.depthMask(true);gl.bindBuffer(E,x.tris)
   }else draw(x,p,front,false,lane)`);
fs.writeFileSync(html,s);
const shots=[
 [[-4.98,1.38,8.805],[-12.6,1.43,8.8],59,-1,0],
 [[-1.89,2.38,16.014],[-1.40,2.11,15.10],38,9,0],
 [[.61,2.405,15.612],[.61,1.954,15.229],35,-1,0],
 [[0,2.9,7.53],[0,3.16,0],51,33,1],
 [[-3.61,1.4,7.99],[-4.18,1.32,7.61],34,-1,0]
];
let views=shots.flatMap(([position,target,fov,age,iris])=>[1,2,3,4,5,6,7,8,9,0].map(inspect=>({position,target,fov,age,iris,doors:[0,0],inspect})));
fs.writeFileSync(file,JSON.stringify(views));
try{cp.execFileSync(process.execPath,['tools/study.cjs',dir,'3',width,'1',file],{env:{...process.env,SGC_VIEW:html},stdio:'inherit'})}
finally{fs.unlinkSync(html)}
