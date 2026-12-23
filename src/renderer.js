'use strict';
const presets=[
 {name:'Compatibility',scale:.59,shadow:512,pcf:0,ao:0,reflect:0,vol:0,glow:0,aniso:1,aa:false},
 {name:'Performance',scale:.74,shadow:1024,pcf:0,ao:3,reflect:0,vol:.46,glow:.17,aniso:2,aa:true},
 {name:'Balanced',scale:.86,shadow:1536,pcf:1,ao:5,reflect:0,vol:.72,glow:.22,aniso:4,aa:true},
 {name:'High',scale:1,shadow:2048,pcf:1,ao:7,reflect:.36,vol:.88,glow:.24,aniso:4,aa:true},
 {name:'Ultra',scale:1,shadow:3072,pcf:2,ao:12,reflect:.55,vol:1,glow:.26,aniso:8,aa:true},
 {name:'Cinematic',scale:1.15,shadow:4096,pcf:2,ao:16,reflect:.75,vol:1,glow:.26,aniso:16,aa:true}
];
function makeRenderer(canvas,root){
 let gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});
 if(!gl)throw Error('WebGL 2 is uitgeschakeld. Open dit bestand in Chrome of Edge met grafische versnelling aan.');
 let hdr=!!gl.getExtension('EXT_color_buffer_float'),dbg=gl.getExtension('WEBGL_debug_renderer_info'),gpu=dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
 let geo=compileScene(gl,root,true),bank=textureBank(gl),noise=bank.get(tileNoise()),white=bank.get(new Texture(new Uint8Array([255,255,255,255]),1,1));
 // Warm the materials facing away from the entrance before the first turn.
 for(const {m} of geo.batches){bank.get(m.map);bank.get(m.normalMap);bank.get(m.roughnessMap)}
 let oldPhase=-1;
 let surface=null,slim=null,slimPCF=null,shadow=program(gl,meshVS,'void main(){}'),post=program(gl,quadVS,postFS),blur=program(gl,quadVS,blurFS),accum=program(gl,quadVS,accumFS),fluid=makeFluid(gl);
 const vents=typeof makeVents==='function'?makeVents(gl,fluid.volume):null;
 let scatter=program(gl,quadVS,scatterFS),dust=program(gl,dustVS,dustFS),mist;
 // Reflect the front glass in world space. AABB visibility avoids another scene pass from the gate view.
 // Three stationary, scene-derived radiance fields. The 1px placeholder keeps sampler types
 // complete while low profiles skip data decoding as well as environment lookups.
 let cubes=[],cubeBytes=0,cubeDetail=-1;
 function loadCubes(production){
  const field=production&&typeof probeField!=='undefined'?probeField:null;
  if(cubeDetail>=(field?field.N:1))return;
  for(let t of cubes)gl.deleteTexture(t);
  cubes=[];cubeBytes=0;
  let n=field?.N||1,m=field?.M||0;
  gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
  let vertical=gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  for(let j=0;j<3;j++){
   let t=gl.createTexture(),D=gl.TEXTURE_CUBE_MAP,bytes;
   gl.activeTexture(gl.TEXTURE0+8+j);gl.bindTexture(D,t);cubes.push(t);
   gl.texStorage2D(D,m+1,gl.RGB8,n,n);
   if(field){let binary=atob(field.data[j]);bytes=new Uint8Array(binary.length);for(let i=0;i<bytes.length;i++)bytes[i]=binary.charCodeAt(i)}
   else bytes=new Uint8Array(18);
   let pos=0;
   for(let level=0;level<=m;level++){
    let w=n>>level;
    for(let i=0;i<6;i++){
     gl.texSubImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X+i,level,0,0,w,w,gl.RGB,gl.UNSIGNED_BYTE,bytes,pos);
     pos+=w*w*3;
    }
   }
   if(pos!==bytes.length)throw Error('Reflectiekaart incompleet');
   gl.texParameteri(D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   gl.texParameteri(D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
   for(let c of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(D,c,gl.CLAMP_TO_EDGE);
   cubeBytes+=bytes.length;
  }
  gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,vertical);
  cubeDetail=n;gl.activeTexture(gl.TEXTURE0);
 }
 function useCubes(p,allow){
  for(let i=0;i<3;i++){gl.activeTexture(gl.TEXTURE0+8+i);gl.bindTexture(gl.TEXTURE_CUBE_MAP,cubes[i]);p.i('localEnv'+i,8+i)}
  p.f('probeLevels',allow&&cubeDetail>1?Math.log2(cubeDetail):0);
 }
 const paneZ=14.15,paneBounds={min:[-3.98,.52,paneZ-.03],max:[3.98,8.05,paneZ+.03]};
 // The ceiling lights approximate broad area sources in each office. Each uses
 // its own depth interval to keep the upper floor out of the lower-floor map.
 let rimVP=mul(perspective(90,1,.6,19),look([3.7,6.42,2.8],[.9,3.8,.08]));
 let topVP=mul(perspective(105,1,.48,18),look([1.37,7.23,1.48],[.35,4.0,.07]));
 function down(y,d,slope){
  const k=1/5.01,h=1/3.66;
  return new Float32Array([k,0,0,0, slope*k,.071*h,-2/d,0, 0,-h,0,0, -slope*k*y, h*(17.62-.071*y),2*y/d-1,1]);
 }
 let officeVP=down(4.514,3.58,-.113),upperVP=down(7.80,2.72,.218);
 let extra='',rimMap,topMap,officeMap,upperMap,officeReady=false,rimStamp=-1;
 function rawDepth(n){
  let t=createTarget(gl,n,n,{shadow:true});
  gl.bindTexture(gl.TEXTURE_2D,t.dep);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.NONE);
  for(let mode of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,mode,gl.NEAREST);
  return t;
 }
 let scene,resolved,reflection,pane,paneVisible=false,keyMap,gateMap,glare,ping,history=[],lastShadow='',lastSize='',shadowStamp=0;
 const stats={gpu,hdr,objects:geo.objects,geoBytes:geo.bytes+(fluid.geoBytes||0),draws:0,triangles:0,w:0,h:0,passes:0,shadows:0};
 let keyVP=mul(perspective(105,1,.4,27),look([-3.7,6.42,2.8],[.15,2.35,.61])),gateVP=mul(perspective(143,1,.22,26),look([0,3.16,.54],[0,2.71,11]));
 // Keep at most one spare set for the other walking resolution. Restrict it
 // to simple passes up to 1080p, so no photo history or reflections are cached.
 let spare=null,canPark=false;
 function releaseSpare(){
  if(!spare)return;
  for(const f of [spare.scene,spare.resolved,spare.ping,spare.glare])f?.free();
  spare=null
 }
 function allocate(w,h,o){
  resolved=o.resolve?createTarget(gl,w,h,{depth:false,hdr:false}):null;
  scene=createTarget(gl,w,h,{hdr});
  reflection=o.reflect>0?createTarget(gl,Math.ceil(w*o.reflect),Math.ceil(h*o.reflect),{hdr}):null;
  pane=o.q>=3&&o.reflect>0?createTarget(gl,Math.ceil(w*o.reflect*.78),Math.ceil(h*o.reflect*.78),{hdr}):null;
  let div=o.q===5?2:3;
  mist=o.vol>0&&o.q>=3&&hdr?createTarget(gl,Math.ceil(w/div),Math.ceil(h/div),{hdr,depth:false}):null;
  let a=Math.ceil(w/4),b=Math.ceil(h/4);
  ping=createTarget(gl,a,b,{hdr,depth:false});glare=createTarget(gl,a,b,{hdr,depth:false});
  history=o.progressive?[0,1,2].map(()=>createTarget(gl,w,h,{hdr,depth:false})):[];
 }
 function targets(w,h,o){
 const size=[w,h,o.resolve,o.reflect,o.glow>0,hdr,o.progressive,o.q,o.vol>0].join('/');
 const cache=o.cacheWalk&&o.q<=2&&!o.reflect&&!o.progressive&&w*h<=1920*1080;
 if(!cache)releaseSpare();
 if(size!==lastSize){
  const next=spare?.size===size?spare:null;
  if(next)spare=null;
  if(cache&&canPark&&!!resolved!==!!o.resolve){
   releaseSpare();
   spare={size:lastSize,scene,resolved,ping,glare}
  }else{
   for(const f of [scene,resolved,reflection,pane,ping,glare,mist,...history])f?.free()
  }
  if(next)({scene,resolved,ping,glare}=next);
  else allocate(w,h,o);
  lastSize=size;stats.w=w;stats.h=h;
 }
 canPark=cache;
 if(o.shadow!==lastShadow){
  for(let f of [keyMap,gateMap])f?.free();
  keyMap=createTarget(gl,o.shadow,o.shadow,{shadow:true});let g=Math.min(o.shadow,2048);
  gateMap=createTarget(gl,g,g,{shadow:true});lastShadow=o.shadow;shadowStamp=-999;
 }
 let detail=o.q>=3&&o.soft!==false?o.q:0;
 if(detail!==extra){
  for(let f of [rimMap,topMap,officeMap,upperMap])f?.free();
  extra=detail;rimStamp=-1;officeReady=false;
  rimMap=detail?createTarget(gl,detail===3?1536:2048,detail===3?1536:2048,{shadow:true}):null;
  topMap=detail?createTarget(gl,detail===3?1536:2048,detail===3?1536:2048,{shadow:true}):null;
  officeMap=detail?rawDepth(detail===3?768:1280):null;upperMap=detail?rawDepth(detail===3?768:1280):null;
 }
 bank.quality(o.aniso);
 let bytes=0;for(let f of [scene,reflection,pane,ping,glare,mist,...history,keyMap,gateMap,rimMap,topMap,officeMap,upperMap])if(f)bytes+=f.w*f.h*((f.col?hdr?8:4:0)+(f.dep?4:0));
 if(spare){
  const pixels=spare.scene.w*spare.scene.h;
  bytes+=pixels*((hdr?12:8)+(spare.resolved?4:0))+spare.ping.w*spare.ping.h*(hdr?16:8)
 }
 stats.targetBytes=bytes+(resolved?w*h*4:0)
 }
 // Combine consecutive visible ranges. Only split at a gap big enough
 // to offset the cost of a new WebGL call. No extra vertex buffers.
 let crop=null;
 function draw(x,shader,front=false,depth=false,lane=null){
  const cut=x.range, small=x.compact;
  const fast=lane&&cut?.[lane];
  const offset=fast?fast.offset:cut?(depth?x.ni+cut.front:front?x.ni:0):0;
  const count=fast?fast.count:cut?(depth?cut.depth:front?cut.front:x.ni):x.ni;
  if(!count)return;
  shader.m('world',x.world);gl.bindVertexArray(x.vao);
  if(crop&&x.chunks&&offset===0&&count===x.ni){
    const type=small?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,stride=small?2:4;
    let lo=-1,hi=0;
    for(const c of x.chunks){
      if(outsideFrustum(c,crop))continue;
      if(lo!==-1&&c.start-hi>=6144){
        gl.drawElements(gl.TRIANGLES,hi-lo,type,lo*stride);
        stats.draws++;stats.triangles+=(hi-lo)/3;lo=-1
      }
      if(lo===-1)lo=c.start;
      hi=c.end
    }
    if(lo!==-1){
      gl.drawElements(gl.TRIANGLES,hi-lo,type,lo*stride);
      stats.draws++;stats.triangles+=(hi-lo)/3
    }
    return
  }
  if(x.cluster)gl.drawElementsInstanced(gl.TRIANGLES,count,small?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,offset*(small?2:4),x.instances);
  else gl.drawElements(gl.TRIANGLES,count,small?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,offset*(small?2:4));
  stats.draws++;stats.triangles+=count*x.instances/3
 }
 function cast(target,vp,gate){
  target.bind();gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.7,2.);shadow.use();shadow.m('vp',vp);
  for(let x of geo.batches)if(!x.m.transparent&&x.m.userData.kind!==4&&!outsideFrustum(x,vp))draw(x,shadow);
  gl.disable(gl.POLYGON_OFFSET_FILL);stats.passes++;stats.shadows++
 }
 // The gate and terminal remain on one clock while only visible compartments
 // are submitted. Keep all sight lines through open portals and the glass.
 let sealedHall=false,showSpine=true;
 function covered(x){
   const u=x.m.userData;
   if(u.portal)return false;
   if(u.passage)return !showSpine;
   return sealedHall
 }
 function solids(cam,s,o,target,mirror,glass,panePass=0){
  target.bind();gl.enable(gl.DEPTH_TEST);if(!glass){gl.enable(gl.CULL_FACE);gl.cullFace(mirror||panePass?gl.FRONT:gl.BACK)}else gl.disable(gl.CULL_FACE);gl.depthMask(!glass);
  if(!glass){gl.disable(gl.BLEND);gl.clearColor(.015,.021,.025,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)}
  else{gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)}
  const ey=cam.position;
  const front=!glass&&!mirror&&!panePass&&o.q<=2&&Math.abs(ey.x)<=4.5&&ey.y>=0&&ey.y<=8.6&&ey.z>=2&&
    outsideFrustum({min:[-5.3,-.25,13.8],max:[5.3,9.25,22]},cam.vp);
  const lane=!glass&&!mirror&&!panePass&&o.q<=2?walkRange(cam):null;
  // Depth pre-pass for integrated GPUs. Cutouts still write their own depth after alpha testing.
  if(!glass&&!mirror&&!panePass&&o.q<=2){
    shadow.use();shadow.m('vp',cam.vp);gl.colorMask(false,false,false,false);
    for(let x of geo.batches){
      if(covered(x)||x.m.transparent||x.m.userData.kind===23||x.m.userData.kind===4||x.m.userData.kind===7||outsideFrustum(x,cam.vp))continue;
      draw(x,shadow,false,true)
    }
    gl.colorMask(true,true,true,true);gl.depthFunc(gl.LEQUAL);stats.passes++;
  }
  let light=o.q<=2&&!reflection&&!mirror&&!panePass;
  let p=light?(o.pcf===0?(slim??=program(gl,meshVS,'#define SLIM\n'+meshFS)):(slimPCF??=program(gl,meshVS,'#define SLIM\n#define KEEP_PCF\n'+meshFS))):(surface??=program(gl,meshVS,typeof sgIndirect==="object"?sgIndirect.patch(meshFS):meshFS));p.use();
  if(!light&&typeof sgIndirect==="object")stats.bounceBytes=sgIndirect.bind(gl,p,o.q>=3&&!mirror&&!panePass&&o.irradiance!==false);
  useCubes(p,o.q>=3&&!o.capture&&o.probes!==false&&!mirror&&!panePass);p.m('vp',cam.vp);p.m('keyVP',keyVP);p.m('gateVP',gateVP);
  p.v('camera',cam.position.x,cam.position.y,cam.position.z);
  p.v('size',target.w,target.h);p.v('doorOpen',s.doors?.[0]||0,s.doors?.[1]||0);p.f('bus',s.bus??1);p.f('irisEnergy',s.illumination??s.light);p.f('time',s.t);p.f('power',s.illumination??s.light);p.f('surge',s.burst);p.f('locks',s.locked/7*s.fade);
  if(!light){
   p.tex('rimDepth',rimMap?rimMap.dep:keyMap.dep,12);p.m('rimVP',rimVP);
   p.tex('officeDepth',officeMap?officeMap.dep:white,13);p.tex('upperDepth',upperMap?upperMap.dep:white,14);
   p.m('officeVP',officeVP);p.m('upperVP',upperVP);
   p.tex('topDepth',topMap?topMap.dep:keyMap.dep,15);p.m('topVP',topVP);
   p.i('extraLights',!!extra&&!mirror&&!panePass);p.f('sampleTurn',o.progressive?phase:0);
  }
  p.i('quality',o.q);p.i('setLight',o.setLight||0);p.f('indirect',o.indirect??1);p.i('alarm',!s.lights);p.i('mirror',mirror);
  p.i('pcf',mirror||panePass?0:o.pcf);
  p.i('panePass',panePass);p.f('paneZ',paneZ);
  let samplePane=glass&&paneVisible&&!panePass&&!mirror;
  p.tex('paneMap',samplePane?pane.col:white,7);p.i('hasPane',samplePane);
  p.tex('keyMap',keyMap.dep,0);p.tex('gateMap',gateMap.dep,1);p.tex('noiseMap',noise,2);p.tex('reflections',!mirror&&reflection?reflection.col:white,3);
  p.i('hasReflect',!mirror&&!!reflection);
  crop=cam.vp;
  for(let x of geo.batches){
   let m=x.m;
   if(covered(x)||!!m.transparent!==glass||outsideFrustum(x,cam.vp)||mirror&&m.userData.kind===5)continue;
   if(lane&&x.range?.[lane]?.count===0)continue;
   p.v('props',m.metalness,m.roughness,m.opacity,m.userData.kind||0);
   p.v('albedo',m.color.r,m.color.g,m.color.b);
   let e=m.emissiveIntensity;p.v('emission',m.emissive.r*e,m.emissive.g*e,m.emissive.b*e);
   gl.activeTexture(gl.TEXTURE0+4);p.tex('pigments',bank.get(m.map)||white,4);p.i('hasColor',!!m.map);
   gl.activeTexture(gl.TEXTURE0+5);p.tex('normalMap',x.cluster&&leafDepth?leafDepth.dep:bank.get(m.normalMap)||white,5);p.i('hasNormal',!!m.normalMap);p.f('normalPower',m.normalScale?.x??1);
   gl.activeTexture(gl.TEXTURE0+6);p.tex('roughMap',x.cluster&&leafFill?leafFill.dep:bank.get(m.roughnessMap)||white,6);p.i('hasRough',!!m.roughnessMap);
   draw(x,p,front,false,lane)
  }
  crop=null;
  gl.depthFunc(gl.LESS);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.depthMask(true);gl.bindVertexArray(null);stats.passes++;
 }
 function screen(to){if(to)to.bind();else{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height)}gl.drawArrays(gl.TRIANGLES,0,3);stats.draws++;stats.triangles++;stats.passes++}
 // A small light-space atlas resolves inter-leaf penumbrae. It is local to
 // the gate, so no distant geometry consumes the depth or texel budget.
 let leafDepth,leafFill,leafSize=0,leafStamp=-1;
 const projectLeaf=(u,v,d=1)=>new Float32Array([1/2.65,0,0,0, 0,1/2.65,0,0, u/2.65,v/2.65,-6*d,0, -u*.085/2.65,(-3.16-v*.085)/2.65,.18*d,1]);
 const leafVP=projectLeaf(1.48,-.83),returnVP=projectLeaf(-1.36,.71);
 const rearVP=projectLeaf(-1.48,.83,-1),rearFillVP=projectLeaf(1.36,-.71,-1);
 function leafLighting(s,o,rear){
  const n=[0,512,768,1280,1792,2304][o.q];
  if(n!==leafSize){leafDepth?.free();leafFill?.free();leafDepth=leafFill=null;leafSize=n;leafStamp=-1}
  if(!n||!(s.iris>0))return;
  if(!leafDepth)leafDepth=rawDepth(n);
  if(o.q>=3&&!leafFill)leafFill=rawDepth(n);
  stats.targetBytes+=n*n*(leafFill?8:4);
  const item=geo.batches.find(x=>x.cluster&&x.visible);
  if(!item)return;
  const stamp=8*item.cluster.stamp+item.level+(rear?4:0);
  if(leafStamp===stamp)return;
  leafStamp=stamp;
  shadow.use();
  for(let i=0;i<(leafFill?2:1);i++){
   (i?leafFill:leafDepth).bind();gl.clear(gl.DEPTH_BUFFER_BIT);shadow.m('vp',rear?(i?rearFillVP:rearVP):(i?returnVP:leafVP));
   for(const x of geo.batches)if(x.m.userData.race||x===item)draw(x,shadow);
   stats.shadows++;stats.passes++
  }
 }
 let phase=0;
 function render(cam,s,o,w,h,sample=0){
  phase=(sample*2.39996323)%6.2831853;
  const {x,z}=cam.position,west=x<(z>14.3?-4.79:-4.4);
  const c1=(s.doors?.[0]||0)>0,r1=(s.doors?.[1]||0)>0;
  // A clear ray from the spine must also fit the full width of the connecting arm.
  // Never cull across the threshold while the camera is inside a housing.
  const gateSight=(x>-4.94||c1&&!outsideFrustum({min:[-4.91,-.1,7.83],max:[-4.09,2.52,9.77]},cam.vp))&&Math.abs(z-8.8)<1.75+Math.max(0,-x-10.9)*.74;
  const deskSight=(x>-5.17||r1&&!outsideFrustum({min:[-5.06,.96,15.28],max:[-4.54,3.64,17.17]},cam.vp))&&Math.abs(z-16.2)<1.75+Math.max(0,-x-10.9)*.77;
  sealedHall=west&&x<-4.85&&!gateSight&&!deskSight;
  showSpine=west||c1||r1;
  stats.triangles=stats.draws=stats.passes=stats.shadows=0;targets(w,h,o);loadCubes(o.q>=3&&!o.capture&&o.probes!==false);geo.pose(cam.position,o.q);
  gl.disable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.depthMask(true);gl.disable(gl.BLEND);
  leafLighting(s,o,z<0);
  const phaseTick=Math.round((s.iris||0)*(o.q>=3?64:12));
  if(phaseTick!==oldPhase){shadowStamp=-999;rimStamp=-1;oldPhase=phaseTick}
  if(shadowStamp<0||o.q>=4&&s.step>=0&&Math.abs(shadowStamp-s.t)>.05||o.q>=4&&s.step<0&&shadowStamp!==0){
   cast(keyMap,keyVP,false);cast(gateMap,gateVP,true);shadowStamp=s.step>=0?s.t:0;
  }
  if(extra){
   // Static room depth needs one update, the right-hand key follows the iris mechanism.
   if(!officeReady){cast(officeMap,officeVP);cast(upperMap,upperVP);officeReady=true}
   let lockTime=s.step>=0?Math.round(s.t*15):0;
   if(lockTime!==rimStamp){cast(rimMap,rimVP);cast(topMap,topVP);rimStamp=lockTime}
  }
  if(reflection&&!sealedHall){
   let view=new Float32Array(cam.view);for(let j=4;j<8;j++)view[j]*=-1;
   let mirrorCam={view,projection:cam.projection,vp:mul(cam.projection,view),position:new V3(cam.position.x,-cam.position.y,cam.position.z)};
   solids(mirrorCam,s,o,reflection,true,false);fluid.draw(s,mirrorCam,Math.max(0,o.q-2),reflection.h,stats);vents?.draw(s,mirrorCam,reflection,1,stats)
  }
  paneVisible=!!pane&&!sealedHall&&!outsideFrustum(paneBounds,cam.vp)&&Math.abs(cam.position.z-paneZ)>.04;
  if(paneVisible){
   let view=new Float32Array(cam.view);
   for(let j=0;j<4;j++){view[12+j]+=2*paneZ*view[8+j];view[8+j]*=-1}
   let other={view,projection:cam.projection,vp:mul(cam.projection,view),position:new V3(cam.position.x,cam.position.y,2*paneZ-cam.position.z)};
   let side=cam.position.z<paneZ?1:-1;
   solids(other,s,o,pane,false,false,side);
   if(side>0){fluid.draw(s,other,Math.max(0,o.q-2),pane.h,stats);vents?.draw(s,other,pane,1,stats)}
  }
  solids(cam,s,o,scene,false,false);
  if(!sealedHall)fluid.draw(s,cam,o.fluid??o.q,scene.h,stats);
  if(!sealedHall)vents?.draw(s,cam,scene,o.fluid??o.q,stats);
  solids(cam,s,o,scene,false,true);
  if(o.capture){gl.readPixels(0,0,w,h,gl.RGBA,gl.FLOAT,o.capture);return stats}
  if(!sealedHall&&o.q>=2&&o.vol>0){
    dust.use();dust.m('vp',cam.vp);dust.f('tm',s.t);dust.f('px',h);dust.f('activity',s.illumination??s.light);
    gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.drawArrays(gl.POINTS,0,320*o.q);stats.draws++;gl.depthMask(true)
  }
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
  if(mist&&!sealedHall){
   let p=scatter;p.use();p.tex('zbuf',scene.dep,0);p.tex('noiseTex',noise,1);p.tex('shadowKey',keyMap.dep,2);p.tex('shadowGate',gateMap.dep,3);
   p.m('invView',inverseRigid(cam.view));p.m('keyVP',keyVP);p.m('gateVP',gateVP);p.f('aspect',w/h);p.f('lens',cam.projection[5]);p.f('power',s.illumination??s.light);p.f('surge',s.burst);p.f('time',s.t);p.f('work',s.lights?1:0);p.i('samples',o.q===3?10:o.q===4?20:36);screen(mist);
  }
  if(o.glow>0){
   blur.use();blur.i('extract',true);blur.tex('source',scene.col,0);blur.v('dir',1.25/ping.w,0);screen(ping);
   blur.i('extract',false);blur.tex('source',ping.col,0);blur.v('dir',0,1.25/ping.h);screen(glare);
   if(o.q>=4){blur.tex('source',glare.col,0);blur.v('dir',2.2/ping.w,0);screen(ping);
    blur.tex('source',ping.col,0);blur.v('dir',0,2.2/ping.h);screen(glare)}
  }
  let p=post;p.use();p.tex('source',scene.col,0);p.tex('depthMap',scene.dep,1);p.tex('glare',glare.col,2);p.tex('fogTex',mist?mist.col:white,3);p.i('marched',!!mist&&!sealedHall);
  p.v('px',1/w,1/h);p.f('exposure',o.exposure??.88);p.f('temp',o.temp||0);p.f('focus',o.focus||5);p.f('aperture',o.dof||0);p.f('volume',sealedHall?0:o.vol);p.f('lens',cam.projection[5]);p.f('aspect',w/h);p.m('invView',inverseRigid(cam.view));p.f('power',sealedHall?0:(s.illumination??s.light));p.f('surge',sealedHall?0:s.burst);p.f('bloom',o.glow);p.i('aa',o.aa&&!o.progressive);p.i('tone',o.tone||0);p.i('taps',o.ao);
  screen(resolved||history[2]);
  if(resolved){
   // Apply the same effects at the adaptive size, then scale once for display.
   gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null);
   gl.blitFramebuffer(0,0,w,h,0,0,canvas.width,canvas.height,gl.COLOR_BUFFER_BIT,gl.LINEAR);
   gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);
   stats.passes++
  }
  if(history.length){
   let a=history[sample%2],b=history[1-sample%2];accum.use();accum.tex('a',a.col,0);accum.tex('b',history[2].col,1);accum.f('weight',1/(sample+1));screen(b);
   accum.tex('b',b.col,1);accum.f('weight',1);screen(null)
  }
  let info=bank.info();stats.probeSize=cubeDetail;stats.textureBytes=info.mem+cubeBytes+(stats.bounceBytes||0)+(fluid.textureBytes||0);stats.textureCount=info.count+6+(stats.bounceBytes?1:0);
  return stats
 }
 return {gl,gpu,stats,render}
}
