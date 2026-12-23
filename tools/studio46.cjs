'use strict';
// A separate bench for the assembled products. No game shader hooks or
// production overrides. Re-use the exact generators, material maps and VBOs.
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp'),{chromium}=require('playwright');
// node tools/studio46.cjs qa/studio46extra extra 1920
function bench({items='all',geometryOnly=false}={}){
 const roomRoot=new Group(),room=makeRoom(roomRoot),controls=makeOperations(roomRoot),palm=makePalm(roomRoot);
 const s={...irisPose(stateAt(11,11),0,0),doors:[0,0],terminal:true};
 room.update(s,5);controls.update(s,5);palm.update(s);
 const prod={};
 roomRoot.traverse(x=>{const key=x.userData.product;if(key&&!prod[key])prod[key]=x});
 const extra=['servicePad','rackModule','reader'];
 const ids=items==='all'?Object.keys(prod):items==='extra'?extra:items.split(',');
 if(ids.some(id=>extra.includes(id))){
  // These products share their parent with adjacent equipment. Extract
  // complete runs of parts in assembly order, keeping the local transforms.
  const at=(o,x,y,z)=>Math.abs(o.position.x-x)<1e-6&&Math.abs(o.position.y-y)<1e-6&&Math.abs(o.position.z-z)<1e-6;
  const find=(root,test,id)=>{
   let hit;root.traverse(o=>{if(!hit&&test(o))hit=o});
   if(!hit)throw Error('Missing assembly for '+id);
   return hit
  };
  function assembly(id,parts,x,y,z){
   if(!parts.length)throw Error('Empty assembly for '+id);
   const root=new Group(),mount=new Group();mount.position.set(x,y,z);
   root.userData.product=id;root.add(mount);mount.add(...parts);prod[id]=root
  }
  if(ids.includes('servicePad')){
   // R09. Include the folded feet and lead up to the desk feedthrough.
   const pad=find(roomRoot,o=>!o.isMesh&&at(o,-.279,.126,.095)&&o.rotation.x===-.35,'R09');
   const parts=pad.parent.children,start=parts.indexOf(pad),end=parts.findIndex(o=>at(o,-.163,.015,.284));
   if(end<=start)throw Error('R09 keyboard boundary missing');
   assembly('servicePad',parts.slice(start,end),.279,0,-.067)
  }
  if(ids.includes('rackModule')){
   // R30. The top bay of the second rack ends with the two patch leads.
   // This rack has no fan unit above it. Keep all seven 2U faceplates.
   const rack=find(roomRoot,o=>!o.isMesh&&at(o,-2.385,0,4.483),'R30');
   const mid=.466+30*.04445;
   const start=rack.children.findIndex(o=>at(o,0,mid-6*.04445,.303));
   const parts=rack.children.slice(start);
   if(start<0||parts.filter(o=>o.isMesh&&o.position.z===.303&&o.geometry.attributes.position.count===4).length!==7)
    throw Error('R30 rack layout changed');
   assembly('rackModule',parts,0,-mid,-.303)
  }
  if(ids.includes('reader')){
   // P29. Keep the top gland, excluding the wall conduit and junction box.
   const doors=new Group();makeBulkheads(doors).update(s);
   const reader=find(doors,o=>!o.isMesh&&at(o,1.254,1.321,.147),'P29');
   const end=reader.children.findIndex(o=>model(o)[13]>.164);
   if(end<1)throw Error('P29 conduit boundary missing');
   assembly('reader',reader.children.slice(0,end),0,0,0)
  }
 }
 for(const id of ids)if(!Object.hasOwn(prod,id))throw Error('Missing product '+id);
 window.catalog=ids;window.propRoots=prod;
 if(geometryOnly)return;
 const gl=canvas.getContext('webgl2',{preserveDrawingBuffer:true,antialias:true,alpha:false});
 const bank=textureBank(gl);bank.quality(8);
 const vert=`
 layout(location=0)in vec3 pos;
 layout(location=1)in vec3 normal;
 layout(location=2)in vec2 uv;
 layout(location=3)in vec3 tint;
 uniform mat4 viewProj,model;
 out vec3 P,N,C;out vec2 st;
 void main(){vec4 p=model*vec4(pos,1.);P=p.xyz;N=mat3(model)*normal;C=tint;st=uv;gl_Position=viewProj*p;}`;
 const fsLit=`
 precision highp sampler2DShadow;
 in vec3 P,N,C;in vec2 st;
 uniform mat4 lightSpace[64];
 uniform sampler2DShadow shadow;
 uniform sampler2D tex,grain;
 uniform vec3 eye,albedo,emission,target;
 uniform vec2 finish;
 uniform float span;
 uniform int mode,hasMap,kind;
 out vec4 result;
 vec3 n,v,base,f0;
 float rough,metal;
 vec3 panel(vec3 L,vec3 source,float size){
  vec3 l=normalize(L),h=normalize(v+l);
  float nl=max(dot(l,n),0.),nv=abs(dot(n,v)),f=pow(1.-clamp(dot(h,v),0.,1.),5.);
  float a=rough*rough,b=a*a+size*size,nh=max(dot(n,h),0.),d=1.+nh*nh*(b-1.);
  vec3 spec=mix(f0,vec3(1.),f)*b/(4.*d*d*max(.18,nv));
  return (base*(1.-metal)+spec)*nl*source;
 }
 vec2 visibility(){
  vec2 vis=vec2(0.);
  for(int i=0;i<64;i++){
   vec3 p=(lightSpace[i]*vec4(P+n*(.00045*span),1.)).xyz*.5+.5;
   vec2 at=(p.xy+vec2(float(i%8),float(i/8)))*.125;
   float inside=step(max(abs(p.x-.5),abs(p.y-.5)),.49);
   vec2 r=vec2(.00023,.00023);
   float radiance=texture(shadow,vec3(at+r,p.z-.00035))+texture(shadow,vec3(at-r,p.z-.00035))
    +texture(shadow,vec3(at+vec2(r.x,-r.y),p.z-.00035))+texture(shadow,vec3(at+vec2(-r.x,r.y),p.z-.00035));
   vis+=mix(1.,radiance*.25,inside)*(i<48?vec2(1.,0.):vec2(0.,1.));
  }
  return vis/vec2(48.,16.);
 }
 void main(){
  if(mode==3){result=vec4(.036,.078,.115,1.);return;}
  if(mode==4){result=vec4(.61,.86,.92,1.);return;}
  n=normalize(N);v=normalize(eye-P);
  if(dot(n,v)<0.)n=-n;
  vec2 lit=visibility();float vis=lit.x;
  if(kind==-1){
   float d=distance(P.xz,target.xz)/span;
   float value=.655+.162*smoothstep(.22,1.55,d)-.096*exp(-d*d*8.)-.169*(1.-vis)-.128*(1.-lit.y);
   result=vec4(vec3(.943,.969,1.)*value,1.);return;
  }
  vec3 paint=hasMap==1?texture(tex,st).rgb:vec3(1.);
  float noise=texture(grain,(P.xy+P.zy*.59)*3.9).g-.5;
  base=albedo*paint*C*(1.+.054*noise);
  metal=finish.x;rough=clamp(finish.y+noise*.069,.17,.93);
  if(mode==1){base=vec3(.39);metal=0.;rough=.61;}
  f0=mix(vec3(.038),base,metal);
  vec3 c=base*(.129+.106*n.y)*(1.-metal*.65);
  c+=panel(vec3(-.84,1.53,.81),vec3(.985,.965,.923),.44)*(.18+.82*vis);
  c+=panel(vec3(1.,.51,.39),vec3(.31,.36,.414),.59);
  c+=panel(vec3(.27,.69,-1.),vec3(.67,.756,.85),.235);
  c+=panel(vec3(-.43,.17,-1.),vec3(.23,.215,.185),.32);
  if(mode==0)c+=emission*paint*.65;
  c*=mix(.85,1.,vis)*mix(.77,1.055,lit.y);
  c=c*(1.+.25*c)/(1.+.83*c);
  result=vec4(pow(max(vec3(.0),c),vec3(.4545)),1.);
 }`;
 const shader=program(gl,vert,fsLit),depth=program(gl,vert,'void main(){}');
 const map=createTarget(gl,4096,4096,{shadow:true});
 const white=bank.get(new Texture(new Uint8Array([255,255,255,255]),1,1));
 const fine=bank.get(tileNoise());
 let cache={};
 function parts(id){
  if(cache[id])return cache[id];
  const obj=prod[id];if(!obj)throw Error('Missing product '+id+' / '+Object.keys(prod));
  const all=new Group();obj.fixed=ident();all.add(obj);
  const scene=compileScene(gl,all,false);scene.pose();
  const batches=scene.batches;
  const extrema=f=>[0,1,2].map(j=>Math[f==='min'?'min':'max'](...batches.map(x=>x[f][j])));
  const lo=extrema('min'),hi=extrema('max');
  const centre=lo.map((x,j)=>(x+hi[j])/2),extent=sub3(hi,lo),span=Math.max(...extent);
  const ground=new Group(),m=mat(0x98989b);m.userData.kind=-1;
  b(ground,m,centre[0],(id==="crt"||id==="phone"||id==="console"||id==="mic"||id==="headset"||id==="dial"||id==="servicePad"?0:lo[1])-.0051,centre[2],span*32,.01,span*32);
  const floor=compileScene(gl,ground).batches[0];
  return cache[id]={id,lo,hi,centre,span,floor,batches}
 }
 const norm=d=>unit(d),add=(c,v,t)=>c.map((x,j)=>x+v[j]*t);
 window.shot=(id,view,w,h)=>{
  canvas.width=w;canvas.height=h;
  const {lo,hi,centre,span,batches,floor}=parts(id);
  const setup={
   crt:[[.88,.205,1.47],[0,.24,.055],[-.031,.154,.211]],
   phone:[[-.73,1.03,1.18],[0,.07,0],[-.07,.077,.008]],
   keys:[[.35,1.57,1.13],[0,.014,0],[.111,.015,0]],
   mouse:[[.77,1.03,1.23],[0,.022,0],[.005,.027,-.03]],
   palm:[[.58,1.4,1.2],[0,.059,-.012],[.064,.084,-.014]],
   pc:[[.63,.43,1.4],[0,.071,0],[-.06,.073,.214]],
   dial:[[.76,.86,1.32],null,[-.21,.231,.251]],
   mic:[[1.25,.78,1.4],[0,.14,.08],[-.045,.258,.169]],
   chair:[[.83,.43,-1.34],null,[.18,.371,-.037]],
   cup:[[.57,.82,1.05],null,[.055,.084,0]],
   headset:[[.84,.49,1.04],null,[-.09,.162,.024]],
   console:[[-.59,.48,1.32],null,[0,1.31,.334]],
   servicePad:[[-.77,.68,1.32],null,[0,.105,.086]],
   rackModule:[[.61,.32,1.45],null,[-.096,-.133,.036]],
   reader:[[.73,.35,1.49],null,[0,.019,.049]]
  }[id]||[[.59,.71,1.14]];
  const mode=[0,1,3,0,0][view],detail=view===3,back=view===4;
  const aim=detail?(setup[2]||centre):centre;
  const light=look(add(centre,norm([-.84,1.53,.81]),span*2),centre),proj=ident();
  proj[0]=proj[5]=1.01/span;proj[10]=-.44/span;proj[14]=-.88;
  const lightSpace=Array.from({length:64},(_,i)=>{
    const a=2.399963*i,r=.61*Math.sqrt((i+.5)/48);
    if(i>=48){
      const h=(i-47.5)/16,u=Math.sqrt(1-h*h);
      return mul(proj,look(add(centre,[u*Math.cos(a),h,u*Math.sin(a)],span*2),centre))
    }
    return mul(proj,look(add(centre,norm([-.84+r*Math.cos(a),1.53,.81+r*Math.sin(a)]),span*2),centre))
  });
  const rear={chair:[-.78,.36,1.42],mouse:[-.88,.41,-1.26],rackModule:[-1.42,.39,-.75],reader:[-.99,.37,-1.13]};
  const dir=back?(rear[id]||[.65,.72,-1.28]):detail?(id==="chair"?[1,-.38,-.64]:[.54,.71,1.22]):setup[0];
  const z=norm(dir),x=unit(cross([0,1,0],z)),y=cross(z,x),ratio=w/h;
  const fov=29,scale=Math.tan(fov*Math.PI/360);
  let d=0;
  // Fit the actual projected vertices, avoiding empty bounding-box corners.
  for(const a of batches){
   if(!a.coords){
    gl.bindVertexArray(a.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.getVertexAttrib(0,gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING));
    a.coords=new Float32Array(gl.getBufferParameter(gl.ARRAY_BUFFER,gl.BUFFER_SIZE)/4);
    gl.getBufferSubData(gl.ARRAY_BUFFER,0,a.coords);
   }
   for(let j=0;j<a.coords.length;j+=11){
    const t=sub3(Array.from(a.coords.subarray(j,j+3)),aim);
    d=Math.max(d,dot(t,z)+Math.max(Math.abs(dot(t,x))/ratio,Math.abs(dot(t,y)))*1.21/scale);
   }
  }
  const eye=add(aim,z,detail?span*(id==='mouse'?.92:id==='pc'?.71:.614):d);
  const vp=mul(perspective(fov,ratio,.003,32),look(eye,aim));
  function draw(batch,p,wire){
   const {vao,ni,compact,m,world}=batch,el=gl.ELEMENT_ARRAY_BUFFER;
   gl.bindVertexArray(vao);p.m('model',world);
   if(p===shader){
    p.v('albedo',...m.color.toArray());p.v('emission',...m.emissive.toArray().map(x=>x*m.emissiveIntensity));
    p.v('finish',m.metalness,m.roughness);p.i('kind',m.userData.kind||0);
    gl.activeTexture(gl.TEXTURE0);p.tex('tex',m.map?bank.get(m.map):white,0);p.i('hasMap',m.map?1:0)
   }
   if(wire){
    if(!batch.edges){
     const idx=new Uint32Array(ni),s=new Uint32Array(ni*2);gl.getBufferSubData(el,0,idx);
     for(let i=0;i<ni;i+=3)s.set([idx[i],idx[i+1],idx[i+1],idx[i+2],idx[i+2],idx[i]],2*i);
     batch.original=gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING);
     batch.edges=gl.createBuffer();gl.bindBuffer(el,batch.edges);gl.bufferData(el,s,gl.STATIC_DRAW)
    }
    gl.bindBuffer(el,batch.edges);gl.drawElements(gl.LINES,ni*2,gl.UNSIGNED_INT,0);
    gl.bindBuffer(el,batch.original)
   }else gl.drawElements(gl.TRIANGLES,ni,compact?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,0)
  }
  gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
  depth.use();map.bind();gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.75,2.);
  for(let i=0;i<64;i++){
   gl.viewport(i%8*512,Math.floor(i/8)*512,512,512);
   depth.m('viewProj',lightSpace[i]);for(const a of batches)draw(a,depth);
  }
  gl.disable(gl.POLYGON_OFFSET_FILL);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);if(mode===3)gl.clearColor(.064,.103,.14,1.);else gl.clearColor(.78,.792,.819,1.);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
  shader.use();lightSpace.forEach((v,i)=>shader.m('lightSpace['+i+']',v));shader.m('viewProj',vp);
  shader.v('eye',...eye);shader.v('target',...centre);shader.f('span',span);
  shader.tex('shadow',map.dep,1);shader.tex('grain',fine,2);shader.i('mode',mode);
  if(mode!==3)draw(floor,shader);
  for(const a of batches)draw(a,shader);
  if(mode===3){
   shader.i('mode',4);gl.depthRange(0,.999996);gl.depthMask(false);
   for(const a of batches)draw(a,shader,true);
   gl.depthRange(0,1);gl.depthMask(true)
  }
  const e=gl.getError();if(e)throw Error('Product pass GL '+e);
  return {x:canvas.toDataURL().split(',')[1],lo,hi,eye,aim,span}
 }
}
module.exports={bench};
if(require.main===module)(async()=>{
 const [dir='qa/studio46',items='all',width='1120',views='0,1,2,3,4']=process.argv.slice(2);
 fs.mkdirSync(dir,{recursive:true});
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  let page=await browser.newPage();await page.setContent('<canvas id="canvas"></canvas>');
  page.on('pageerror',e=>console.error(e.message.slice(0,300)));
  for(const name of ['clock','core','gpu','industry','operations','room','deck','ring','passage','facility','iris'])await page.addScriptTag({path:'src/'+name+'.js'});
  await page.evaluate(bench,{items});let catalog=await page.evaluate(()=>window.catalog);console.log(catalog);
  let shots=[];
  for(const id of catalog)for(const view of views.split(',').map(Number)){
    const index=String(shots.length+1).padStart(2,'0'),w=Number(width),h=Math.round(w*.75);
    const {x,...meta}=await page.evaluate(v=>shot(...v),[id,view,w,h]);
    const img=Buffer.from(x,'base64');
    if(w>=1440)fs.writeFileSync(dir+'/'+index+'.png',img);
    await sharp(img).jpeg({quality:95,chromaSubsampling:'4:4:4'}).toFile(dir+'/'+index+'.jpg');
    shots.push({id,view,index,...meta});if(view===0)console.log(id,meta.lo,meta.hi)
  }
  fs.writeFileSync(dir+'/shots.json',JSON.stringify(shots,null,1))
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
