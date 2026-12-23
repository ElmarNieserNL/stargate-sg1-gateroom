'use strict';
const $=id=>document.getElementById(id);
function fatal(err){$('load').hidden=false;$('loadText').textContent=String(err?.message||err);console.error(err)}
window.addEventListener('error',e=>fatal(e.error||e.message));
function init(){
const canvas=$('screen'),root=new Group(),cam=newCamera(),room=makeRoom(root),deckModel=makeDeck(root);
const facility=typeof makeFacility==='function'?makeFacility(root):null,tour=typeof makeTour==='function'?makeTour():null;
const shutter=typeof makeIris==='function'?makeIris(root):null,scanner=typeof makePalm==='function'?makePalm(root):null,drive=irisDriver();
const ring=makeRing(root),rig=makeCamera(cam,canvas,action,room.obstacles.concat(facility?.obstacles||[]),facility),renderer=makeRenderer(canvas,root),gl=renderer.gl,audio=makeAudio();
const key='embarkation-v2.0',gpu=renderer.gpu;
let defaultQ=/5090|5080|4090/.test(gpu)?4:/RTX|Radeon RX/.test(gpu)?3:/Iris|Arc/.test(gpu)?2:1;
let o={q:defaultQ,...presets[defaultQ],resolution:'auto',dynamic:defaultQ<3,limit:0,setLight:0,temp:0,tone:0,volume:.69,sensitivity:1,deadzone:.14,bob:true,shake:true,irisKey:'KeyI',fov:51,exposure:.88,indirect:1,fluid:defaultQ};
try{Object.assign(o,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
const profileOverride=Number(new URLSearchParams(location.search).get('preset')??-1);
if(presets[profileOverride])Object.assign(o,presets[profileOverride],{q:profileOverride,fluid:profileOverride,dynamic:profileOverride<3});
let photo={iris:0,view:0,time:0,fov:48,focus:4,roll:0,dof:0,speed:0,samples:8,export:1920};
let mode='home',returnTo='home',hidden=false,meter=false,manualUnlock=false,lights=true;
let t=0,age=-1,close=-1,sec=0,last=0,rendered=0,lastUI=0,bench=[],benchmarkResult=null,stats=[],cpu=0,dtAvg=0,scale=o.scale;
let pausedAt=0,photoStamp='',sample=0,capture=false,logTimer,inactive=false;
let due=0,autoClock=0,steady=0,motionUntil=0,windowFrames=[],hudState='',hudToggle='';
const supports=gl.getExtension('EXT_disjoint_timer_query_webgl2');let queries=[],gpuTime=0;
function save(){try{localStorage.setItem(key,JSON.stringify(o))}catch{}}
function toast(msg,duration=2400){clearTimeout(logTimer);$('toast').hidden=hidden;$('toast').textContent=msg;logTimer=setTimeout(()=>$('toast').hidden=true,duration)}
function setProfile(q){
 Object.assign(o,presets[q],{q,fluid:q,dynamic:q<3});scale=o.scale;save();sync()
}
const bindings=[];
function field(parent,obj,id,name,values,step,format,change){
 let label=document.createElement('label'),nameTag=document.createElement('span'),range=typeof step==='number',input=document.createElement(range||values===null?'input':'select');
 input.id=parent+'-'+id;nameTag.textContent=name;label.append(nameTag,input);let out=null;
 if(range){input.type='range';input.min=values[0];input.max=values[1];input.step=step;out=document.createElement('output');label.append(out)}
 else if(values===null)input.type='checkbox';
 else for(let [v,title] of values)input.add(new Option(title,String(v)));
 $(parent).appendChild(label);
 const refresh=()=>{
  if(values===null)input.checked=obj[id];else input.value=obj[id];
  if(out)out.value=format?format(obj[id]):Number(obj[id]).toFixed(step<.1?2:step<1?1:0)
 };
 input.oninput=()=>{
  obj[id]=range?+input.value:values===null?input.checked:values.find(x=>String(x[0])===input.value)[0];refresh();
  if(change)change(obj[id]);if(obj===o){save();scale=o.scale;audio.setVolume(o.volume)}photoStamp='';
 };
 // Native selects open on pointerdown. Blurring on that same click's release
 // dismisses the picker before the user can choose an option.
 if(range)input.addEventListener('pointerup',()=>input.blur());
 else input.onchange=()=>input.blur();
 bindings.push(refresh);refresh();
}
const pct=x=>Math.round(x*100)+'%',deg=x=>x+'°';
field('basic',o,'q','Profiel',presets.map((v,i)=>[i,v.name]),null,null,setProfile);
field('basic',o,'resolution','Uitvoer',[['auto','Venster'],[1280,'1280 × 720'],[1920,'1920 × 1080'],[2560,'2560 × 1440'],[3840,'3840 × 2160']]);
field('basic',o,'scale','Renderschaal',[.45,1.35],.01,pct);
field('basic',o,'dynamic','Dynamische resolutie',null);
field('basic',o,'volume','Geluid',[0,1],.01,pct);
field('quality',o,'shadow','Schaduwkaart',[512,1024,1536,2048,3072,4096].map(v=>[v,v+' px']));
field('quality',o,'pcf','Schaduwfilter',[[0,'Bilineair'],[1,'PCF 4'],[2,'PCF 9']]);
field('quality',o,'ao','Occlusie (SSAO)',[0,16],1,x=>x?x+'×':'Uit');
field('quality',o,'reflect','Vloerreflectie',[[0,'Omgevingsmodel'],[.36,'Vlak · 36%'],[.55,'Vlak · 55%'],[.75,'Vlak · 75%']]);
field('quality',o,'indirect','Indirect licht',[.2,1.7],.05,pct);
field('quality',o,'vol','Lichtbundels',[0,1.5],.05,pct);
field('quality',o,'glow','Bloom',[0,.48],.01,pct);
field('quality',o,'fluid','Vloeistof en nevel',presets.map((v,i)=>[i,v.name]));
field('quality',o,'aniso','Anisotropie',[1,2,4,8,16].map(x=>[x,x+'×']));
field('quality',o,'aa','Anti-aliasing',null);
field('quality',o,'tone','Tonemapping',[[0,'Filmic'],[1,'Reinhard']]);
field('quality',o,'limit','FPS-limiet',[[0,'Beeldscherm'],[30,'30'],[60,'60'],[90,'90'],[120,'120']]);
field('adjust',o,'fov','Verticale beeldhoek',[33,90],1,deg);
field('adjust',o,'exposure','Belichting',[.26,2],.01);
const setLights=[[0,'SGC'],[1,'Studiolicht'],[2,'Nacht'],[3,'Invullicht']];
field('adjust',o,'setLight','Lichtopstelling',setLights);
field('adjust',o,'temp','Warmte',[-1,1],.02);
field('adjust',o,'sensitivity','Kijkgevoeligheid',[.1,3],.05);
field('adjust',o,'deadzone','Dode zone',[.02,.45],.01,pct);
field('adjust',o,'irisKey','Iris bedienen',Array.from('IOJBNUMY',c=>['Key'+c,c]));
field('adjust',o,'shake','Trilling bij activatie',null);
field('adjust',o,'bob','Loopbeweging',null);
field('photofields',photo,'view','Camerapunt',[[0,'Vrij bewegen'],...rig.views.map((v,i)=>[i+1,String(i+1).padStart(2,'0')+' · '+v.name])],null,null,i=>{
 if(!i)return;
 let v=rig.view(i);photo.fov=v.fov;photo.focus=+clamp(rig.focusDistance,.1,20).toFixed(1);photo.roll=0;photo.speed=0;
 drive.set(v.iris||0,v.dir||0);staticDoors=v.doors||null;let ss=timeline(v.time||0);t=ss.t;age=ss.age;close=ss.close;sync()
});
field('photofields',photo,'time','Activatie',[0,33],.01,x=>x.toFixed(2)+' s',x=>{
 photo.speed=0;t=x;age=x>0?x:-1;close=x>31?x-31:-1;if(close>=1.6)close=age=-1;sync()
});
field('photofields',photo,'speed','Tijdschaal',[[0,'Stil'],[.05,'5%'],[.25,'25%'],[.5,'50%'],[1,'Normaal']],null,null,()=>sync());
field('photoextra',photo,'iris','Irispositie',[0,1],.01,pct,x=>{
 if(age>=0&&age<28.55){photo.iris=0;toast('Iris vrijhouden tijdens de activatie');sync();return}
 photo.speed=0;drive.set(x);sync()
});
field('photoextra',photo,'fov','Beeldhoek',[12,90],1,deg);
field('photoextra',photo,'roll','Rol',[-45,45],1,deg);
field('photoextra',photo,'focus','Scherpstelafstand',[.1,20],.1,x=>x.toFixed(1)+' m');
field('photoextra',photo,'dof','Lensonscherpte',[0,11],.25);
field('photoextra',o,'exposure','Belichting',[.26,2],.01);
field('photoextra',o,'setLight','Lichtopstelling',setLights);
field('photoextra',o,'temp','Warmte',[-1,1],.02);
field('photoextra',o,'glow','Bloom',[0,.48],.01,pct);
field('photoextra',photo,'samples','Stilstaande camera',[[1,'Enkel beeld'],[4,'4 samples'],[8,'8 samples'],[16,'16 samples'],[32,'32 samples']]);
field('photoextra',photo,'export','PNG-uitvoer',[[1920,'1920 × 1080'],[2560,'2560 × 1440'],[3840,'3840 × 2160']]);
$('adapter').textContent=gpu;
function sync(){
 if(mode==='photo'){if(age>=0&&age<28.55)drive.set(0);photo.iris=drive.phase}
 $('station').hidden=mode!=='console';
 if(mode==='photo')photo.time=age<0?0:close>=0?31+close:Math.min(31,age);
 for(let fn of bindings)fn();
 $('profile').textContent=o.name.toUpperCase()+'   /   '+(o.dynamic?'ADAPTIEF':pct(o.scale));
 $('still').textContent=photo.speed===0?'Afspelen':'Pauze';
 $('home').hidden=mode!=='home';$('panel').hidden=mode!=='menu';$('photo').hidden=mode!=='photo'||hidden;
 $('meter').hidden=hidden||!meter||['home','menu'].includes(mode);
 $('hud').hidden=$('tips').hidden=hidden||mode!=='walk';
 $('progress').hidden=hidden||mode!=='bench';
 $('continue').textContent=returnTo==='home'?'Ga naar binnen':'Hervatten';
 $('full').textContent=document.fullscreenElement?'Venster':'Volledig scherm';
 if(hidden||mode==='menu'||mode==='home')$('toast').hidden=true
}
function lockMouse(){if(!document.pointerLockElement)try{canvas.requestPointerLock()?.catch(()=>{})}catch{}}
function unlock(){if(document.pointerLockElement){manualUnlock=true;document.exitPointerLock()}}
function hardReset(){drive.set(0);facility?.reset();destination=0;staticDoors=null;t=sec=0;age=close=-1;lights=true;rig.reset();scale=o.scale}
function setMode(m,gesture=false){
 const from=mode;
 if(m==='menu'){returnTo=from;unlock();audio.suspend();pausedAt=performance.now()}
 else if(m==='home'){unlock();audio.suspend();hidden=false;hardReset()}
 else{
  if(from!=='menu'&&from!=='photo'&&m!=='photo')sec=0;
  if(m==='console')unlock();
  if(m!=='photo')staticDoors=null;
  
  if(m==='cinema'||m==='bench'||m==='tour'){
   unlock();if(from!=='menu'){hardReset();if(m==='bench'){bench=[];meter=true;hidden=false;$('report').hidden=true}}
  }
  if(m==='photo'){
   unlock();if(from!=='menu'){photo.view=0;photo.fov=Math.round(cam.fov);photo.focus=+clamp(rig.focusDistance,.1,20).toFixed(1);photo.speed=0;photo.roll=0;hidden=false}
  }
  if(m==='walk'&&gesture)lockMouse();
  if(m==='walk'&&from==='home')hardReset();
  audio.start();audio.setVolume(o.volume)
 }
 mode=m;last=0;rendered=0;stats=[];photoStamp='';windowFrames=[];motionUntil=autoClock=steady=0;rig.clearKeys();document.activeElement?.blur();sync()
}
function toggleMenu(gesture=false){if(mode==='menu')setMode(returnTo,gesture);else setMode('menu')}
function toggle(){
 if(close>=0)return;
 if(age<0){if(drive.phase>0||drive.moving){toast('Open eerst de iris');return}age=0;if(mode==='photo'){photo.speed=1;sync()}}
 else if(age>=28.55){close=0;if(mode==='photo'){photo.speed=1;sync()}}
 else toast('De poort is bezig met openen.')
}
let destination=0,chime=0,staticDoors=null,dialStamp='';
const locationZone=()=>facility?.zone(cam.position.x,cam.position.z)||'gate';
function overReader(){
 const p=facility?.player;if(!p||p.z<15.44||p.z>16.83||p.x<-.27||p.x>1.16)return false;
 const a=Math.atan2(p.x-.61,p.z-15.23);
 return p.x>.43&&p.x<.88||Math.cos(a-p.yaw)>.974&&p.pitch<-.27
}
function irisLabel(s){
 return ({IRIS_OPEN:'Open',IRIS_CLOSING:'Sluit',IRIS_OPENING:'Opent',IRIS_CLOSED:'Gesloten'})[s.irisState]
}
function shutterSwitch(){
 if(mode==='photo'&&drive.moving&&photo.speed===0){photo.speed=1;sync();return}
 if(!drive.toggle(age,close)){
  toast(drive.moving?'Iris in beweging':'Iris vergrendeld tijdens de activatie',1350);return
 }
 chime++;photoStamp='';
 if(mode==='photo'){photo.speed=1;sync()}
}
function stationState(s){
 const btn=$('irisToggle');
 btn.textContent=o.irisKey.slice(-1)+' / L1    ·    Iris '+irisLabel(s).toLowerCase()+(drive.moving?' …':drive.phase>0?'   /   Openen':'   /   Sluiten');
 btn.disabled=drive.moving||s.close>=0||s.age>=0&&s.age<28.55;
 const txt=s.close>=0?'Afsluiten':s.age<0?'Start':s.age<25.2?'Afbreken':s.age<28.55?'Bezig':'Deactiveer';
 const duration=Math.max(0,s.age);
 $('dialTime').value=Math.min(28.55,duration);
 $('dialState').textContent=s.label+'  /  '+s.locked+' van 7 vergrendeld';
 const hash=[s.address,s.locked,s.step,txt].join('/');
 if(hash===dialStamp)return;
 dialStamp=hash;
 $('destination').textContent=s.address;$('dial').textContent='E · '+txt;
 $('prev').disabled=$('next').disabled=s.age>=0;
 $('dial').disabled=s.close>=0||s.age>=25.2&&s.age<28.55;
 const g=$('codes').getContext('2d');g.clearRect(0,0,700,130);
 s.glyphs.forEach((v,i)=>{
  let x=100*i+50,on=i<s.locked,busy=i===s.step&&!on,color=on?'#92edbc':busy?'#ffbf6c':'#afc9df';
  g.fillStyle=on?'#12322e':busy?'#423329':'#142533';g.fillRect(x-47,5,94,119);
  drawOpsGlyph(g,v,x,48,54,color,3);g.fillStyle=color;g.textAlign='center';g.font='23px Consolas';
  g.fillText(String(v).padStart(2,'0'),x,111)
 })
}
function terminalKey(code,gesture){
 if(['Escape','KeyP'].includes(code)){setMode('walk',gesture);return}
 if(age<0&&(code==='ArrowLeft'||code==='ArrowRight')){
  destination=(destination+(code==='ArrowLeft'?-1:1)+destinations.length)%destinations.length;chime++
 }
 if(code==='KeyE'||code==='Enter'){
  if(age>=0&&age<25.2){age=close=-1;toast('Adres gewist',900)}else toggle();
  chime++
 }
 stationState(frameState())
}
function interact(){
 const near=facility.near();
 if(near==='terminal'&&overReader()){shutterSwitch();return}
 if(near==='terminal'){chime++;setMode('console');stationState(frameState());return}
 if(near){
  if(near.press())chime++;else toast('Houd de doorgang vrij',1100);
  return
 }
 if(locationZone()==='gate')toggle();
 else toast(locationZone()==='control'?'Loop naar de computer voor het middelste raam':'Volg groen naar de controlekamer',1450)
}
function contextHint(){
 let d=facility.near();
 if(d==='terminal')return overReader()?(drive.moving?'Iris in beweging':drive.phase>0?'Iris openen':'Iris sluiten'):'Bedien computer';
 if(d)return d.id+(d.goal?' sluiten':' openen');
 if(locationZone()==='control')return 'Computer bij het middenraam';
 if(locationZone()!=='gate')return 'Groen · regie   /   rood · poort';
 return '';
}
function action(code,gesture=false){
 if(capture)return;
 if((code===o.irisKey||code==='Iris')&&['walk','console','photo'].includes(mode)){shutterSwitch();return}
 if(mode==='console'){terminalKey(code,gesture);return}
 if(code==='Escape'){toggleMenu(gesture);return}
 if(mode==='home'||mode==='menu'){
  if(code==='Enter')setMode(mode==='menu'&&returnTo!=='home'?returnTo:'walk',gesture);
  else if(mode==='home'&&code==='KeyC')setMode('cinema');
  else if(mode==='home'&&code==='KeyT')setMode('tour');
  return
 }
 if(mode==='tour'){
  if(['KeyT','KeyC','KeyE','Enter','KeyP'].includes(code)){hardReset();setMode('walk',gesture)}
  return
 }
 if(code==='KeyH'){hidden=!hidden;sync();return}
 if(code==='F1'){meter=!meter;sync();return}
 if(code==='KeyC'){if(mode==='cinema'||mode==='bench')setMode('walk',gesture);else setMode('cinema');return}
 if(mode==='bench')return;
 if(code==='KeyP'){setMode(mode==='photo'?'walk':'photo',gesture);return}
 if(code==='KeyF'){lights=!lights;toast(lights?'Werkverlichting':'Noodverlichting')}
 if(code==='KeyE'){if(mode==='walk'&&facility){interact();return}if(mode==='cinema')setMode('walk',gesture);toggle()}
 if(code==='KeyK')exportPhoto()
 if(code==='Period'&&mode==='photo')stepFrame()
}
function stepFrame(){photo.speed=0;advance(1/24);sync()}
function advance(dt){
 t+=dt;drive.tick(dt);
 if(age>=0)age+=dt;
 if(close>=0){close+=dt;if(close>=1.6)close=age=-1}
}
function toggleFull(){try{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())?.catch(()=>toast('Volledig scherm niet beschikbaar'))}catch{}}
document.addEventListener('fullscreenchange',sync);
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement){manualUnlock=false;return}if(!manualUnlock&&mode==='walk')setMode('menu');manualUnlock=false});
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
 if(e.target?.tagName==='SELECT'&&globalThis.CSS?.supports('selector(select:open)')&&e.target.matches(':open'))return;
 if(e.code==='Escape'&&document.pointerLockElement)return;
 if(e.code==='Enter'&&e.target?.tagName==='BUTTON')return;
 if(!['Escape','F1'].includes(e.code)&&/^(SELECT|INPUT)$/.test(e.target?.tagName))return;
 if(mode==='console'&&['ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();action(e.code);return}
 if([o.irisKey,'KeyE','KeyF','KeyC','KeyT','KeyH','KeyP','KeyK','Period','Enter','Escape','F1'].includes(e.code)){e.preventDefault();action(e.code,true)}
});
document.addEventListener('visibilitychange',()=>{inactive=document.hidden;if(inactive)audio.suspend();else if(!['home','menu'].includes(mode))audio.resume();last=rendered=0});
canvas.addEventListener('click',()=>{if(mode==='walk'&&!document.pointerLockElement)lockMouse()});
canvas.addEventListener('dblclick',toggleFull);
$('enter').onclick=()=>setMode('walk',true);$('film').onclick=()=>setMode('cinema');
$('tour').onclick=()=>setMode('tour');
 for(const [id,k] of [['dial','KeyE'],['prev','ArrowLeft'],['next','ArrowRight'],['leave','KeyP']])$(id).onclick=()=>{if(mode==='console')action(k,true)};
$('irisToggle').onclick=shutterSwitch;
$('options').onclick=()=>setMode('menu');$('backHome').onclick=()=>setMode('home');
$('close').onclick=()=>toggleMenu(true);$('continue').onclick=()=>setMode(returnTo==='home'?'walk':returnTo,true);
$('full').onclick=toggleFull;$('benchmark').onclick=()=>{returnTo='walk';mode='walk';setMode('bench')};
$('peak').onclick=()=>{photo.speed=0;t=age=27.1;close=-1;sync()};$('openPortal').onclick=()=>{photo.speed=0;t=age=29.8;close=-1;sync()};
$('still').onclick=()=>{photo.speed=photo.speed?0:1;sync()};$('frame').onclick=stepFrame;
$('snap').onclick=()=>exportPhoto();$('leavePhoto').onclick=()=>setMode('walk',true);
function halton(i,b){let f=1,x=0;while(i>0){f/=b;x+=f*(i%b);i=Math.floor(i/b)}return x-.5}
function frameState(){
 if(mode==='tour')return tour.sample(sec).s;
 let s=mode==='cinema'||mode==='bench'?timeline(sec,mode,lights):stateAt(t,age,close,lights,destination);
 drive.sample(s);if(!o.shake)s.shake=0;
 if(facility)Object.assign(s,{doors:staticDoors||facility.doors.map(d=>d.open),zone:locationZone(),terminal:mode==='console',chime});
 return s
}
function measure(times){
 if(!times.length)return {fps:0,low:0,frames:0,ms:0};
 let sorted=times.slice().sort((a,b)=>a-b),ms=times.reduce((a,b)=>a+b)/times.length;
 return {fps:+(1000/ms).toFixed(1),low:+(1000/sorted[Math.ceil(sorted.length*.99)-1]).toFixed(1),ms:+ms.toFixed(2),frames:times.length}
}
function finishBench(){
 let parts=[['Overzicht',0,1.35],['Lopen',1.35,3.12],['Detail',3.12,4],['Adres',4,30.4],['Vortex',30.4,32.55],['Verbinding',32.55,34],['Sluiten',34,36]];
 let all=measure(bench.map(v=>v[1])),d={...all,profile:o.name,scale:o.scale,output:[canvas.width,canvas.height],internal:[renderer.stats.w,renderer.stats.h],gpu,parts:parts.map(([name,a,b])=>({name,...measure(bench.filter(v=>v[0]>=a&&v[0]<b).map(v=>v[1]))}))};
 let q=all.fps<29?Math.max(0,o.q-1):all.fps>=56&&all.low>37?Math.min(5,o.q+1):o.q;
 d.suggested=presets[q].name;benchmarkResult=d;
 $('report').innerHTML='<b>'+all.fps+' fps gemiddeld · '+all.low+' fps bij p99</b><p>'+d.profile+' · '+d.internal.join(' × ')+' intern · '+all.frames+' beelden</p><table><tr><th>Fase</th><th>fps</th><th>p99 fps</th></tr>'+d.parts.map(x=>'<tr><td>'+x.name+'</td><td>'+x.fps+'</td><td>'+x.low+'</td></tr>').join('')+'</table><p>De lage waarde is 1000 gedeeld door de p99-frametijd in ms. Tijdens de meting staan de dynamische schaal en de FPS-limiet uit.</p><button id="apply">Gebruik advies · '+presets[q].name+'</button>';
 $('report').hidden=false;$('apply').onclick=()=>{setProfile(q);$('report').hidden=true};
 hardReset();mode='walk';setMode('menu');$('panel').scrollTop=0
}
function progress(dt,now,s){
 if(mode==='photo'&&photo.speed>0){
 if(photo.iris!==drive.phase){photo.iris=drive.phase;const bar=$('photoextra-iris');bar.value=photo.iris;bar.nextElementSibling.value=pct(photo.iris)}
 photo.time=age<0?0:close>=0?31+close:Math.min(31,age);let slider=$('photofields-time');slider.value=photo.time;slider.nextElementSibling.value=photo.time.toFixed(2)+' s'}
 const st=renderer.stats;
 if(mode==='console')stationState(s);
 if(mode==='bench'){$('progress').innerHTML='Benchmark &nbsp; '+Math.floor(sec)+' / 36 s &nbsp; · &nbsp; C stopt<progress max="36" value="'+sec+'"></progress>'}
 if(mode==='walk'){
 $('irisKey').textContent=rig.gamepad?'L1':o.irisKey.slice(-1);
 let status=s.label+(s.iris>0||s.irisDirection||s.zone==='control'?' &nbsp; · &nbsp; Iris '+irisLabel(s).toLowerCase():'')+(s.step>=0?' &nbsp; '+s.locked+' / 7':'');
 let hint=facility&&contextHint()||(age<0?'Activeer poort':close>=0?'Afsluiten':age>=28.55?'Sluit poort':s.address);
 if(facility&&s.zone==='gate'&&!facility.near()&&age<0)hint+='  ·  C-1 links van de poort';
 if(status!==hudState){hudState=status;$('state').innerHTML='<b>SGC</b> &nbsp; '+status}
 const token=hint+!!rig.gamepad;
 if(token!==hudToggle){hudToggle=token;$('toggle').innerHTML=(facility&&!facility.near()&&s.zone!=='gate'?'':'<kbd>'+(rig.gamepad?'×':'E')+'</kbd>&nbsp; ')+hint}
 }
 if(!meter)return;
 let m=measure(stats),mb=Math.round((st.textureBytes+st.targetBytes+st.geoBytes)/1048576);
 $('meter').textContent=o.name+'   '+m.fps+' fps   '+m.ms+' ms\nCPU-inzending '+cpu.toFixed(1)+' ms   GPU '+(gpuTime?gpuTime.toFixed(1)+' ms':'—')+'\n'+canvas.width+' × '+canvas.height+'   intern '+st.w+' × '+st.h+'\n'+st.draws+' draws   '+st.triangles.toLocaleString('nl')+' driehoeken\n'+st.objects+' brondelen   '+st.textureCount+' textures\n≈ '+mb+' MiB textures en buffers\n'+st.passes+' passes   '+st.shadows+' schaduwpasses\n'+(st.hdr?'HDR':'LDR')+' · PCF · '+(o.ao?'SSAO · ':'')+(o.reflect?'vlakreflectie':'omgevingsmodel')+(mode==='photo'?'\nSamples  '+Math.min(sample,photo.samples)+' / '+photo.samples:'')+(rig.gamepad?'\nGamepad verbonden':'');
}
function beginGPU(){
 if(!supports||!meter||hidden)return false;
 while(queries.length&&gl.getQueryParameter(queries[0],gl.QUERY_RESULT_AVAILABLE)){
  let q=queries.shift();if(!gl.getParameter(supports.GPU_DISJOINT_EXT))gpuTime=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;gl.deleteQuery(q)
 }
 if(queries.length>=6)return false;
 let q=gl.createQuery();gl.beginQuery(supports.TIME_ELAPSED_EXT,q);queries.push(q);return true
}
function prepare(s,q=o.q){
 if(facility)s.zone=locationZone();
 if(mode==='photo'&&photo.speed===0)audio.suspend();
 else if(!['home','menu'].includes(mode)){audio.resume();audio.update(s,cam,rig.speed,rig.onMetal)}
 shutter?.update(s.iris,q,cam.position);scanner?.update(s);deckModel.update(s);ring.update(s,q);room.update(s,q);facility?.update(s,q,cam.position)
}
// Estimate the display interval from the fast end of the last second. A
// 16/33 ms pattern needs headroom even if average FPS looks reasonable.
// Only change the internal scale on profiles with dynamic resolution enabled.
function adapt(ms){
 windowFrames.push(ms);
 autoClock+=Math.min(100,ms);
 if(autoClock<1000)return;
 windowFrames.sort((a,b)=>a-b);
 const fast=windowFrames[Math.floor(windowFrames.length*.1)];
 const budget=Math.max(1000/Math.min(60,o.limit||60),Math.min(1000/30,fast));
 // Ignore the largest one-off stall (loading a new view or resizing buffers).
 const count=windowFrames.length-1;
 let late=0;
 for(let i=0;i<count;i++)late+=Math.max(0,Math.min(3,Math.round(windowFrames[i]/budget)-1));
 // A sustained overload can have no short frames at all.
 const overloaded=fast>1000/28;
 if(overloaded||late>=Math.max(2,count*.04)){
  const step=overloaded||late>count*.16 ? .07 : .04;
  scale=Math.max(Math.min(.57,o.scale),scale-step);
  steady=0;
 }else if(!late&&scale<o.scale){
  steady+=autoClock;
  if(steady>=10000){scale=Math.min(o.scale,scale+.025);steady=0}
 }else steady=0;
 windowFrames.length=0;autoClock=0
}
// Keep a separate scale for moving. Let the camera settle before restoring the
// selected detail level, without feeding idle frame costs back into adapt().
function renderScale(now,ms){
 if(!o.dynamic||(mode!=='walk'&&mode!=='cinema'&&mode!=='tour'))return o.scale;
 if(mode==='walk'){
  if(!rig.moving){
   if(now<motionUntil)return scale;
   // Keep the motion scale. Discard partial measurements from the old view.
   if(motionUntil){motionUntil=autoClock=steady=0;windowFrames.length=0}
   return o.scale
  }
  if(!motionUntil)ms=0;
  motionUntil=now+250
 }
 if(ms>0)adapt(ms);
 return scale
}
function render(now){
 if(inactive||capture)return;
 let dt=last?Math.min((now-last)/1000,.13):0;
 if(mode==='menu'){rig.update(0,null,'menu',0,o);last=0;return}
 let rate=mode==='home'?24:mode==='bench'?0:o.limit;
 if(rate){
  // Keep the cap's phase across refreshes. Drop missed slots after a stall,
  // and start a fresh schedule after pause, export or changing mode.
  const period=1000/rate;
  if(!rendered)due=now;
  if(now+.9<due)return;
  due+=Math.max(1,Math.floor((now+.9-due)/period)+1)*period;
 }
 let ms=rendered?now-rendered:0;last=rendered=now;
 if(ms>0){stats.push(ms);if(stats.length>80)stats.shift()}
 if(mode==='bench'||mode==='cinema'){
  if(mode==='bench'&&ms>0)bench.push([sec,ms]);
  sec+=mode==='bench'?ms/1000:dt;
  if(mode==='bench'&&sec>=36){finishBench();return}
  if(mode==='cinema'&&sec>=144){setMode('home');return}
  t=sec;age=sec>=54&&sec<135.6?sec-54:-1;close=sec>=134&&sec<135.6?sec-134:-1;
 }else if(mode==='tour'){
   sec+=dt;if(sec>=180){setMode('home');return}
 }else{
   const elapsed=dt*(mode==='photo'?photo.speed:1);advance(elapsed);facility?.tick(elapsed)
 }
 let s=frameState();
 if(mode==='home'){
  rig.update(0,s,'menu',0,o);
  rig.setLook(-2.87+.28*Math.sin(t*.16),2.13+.14*Math.sin(t*.13),8.96,-2.61,3.07,.75);
  cam.fov=47;
 }else{
  const before=mode;
  rig.update(dt,s,mode,sec,mode==='photo'?{...o,...photo}:o);
  if(mode==='menu')return;
  if(mode!==before||mode==='console'||s.chime!==undefined&&s.chime!==chime)s=frameState();
  if(mode==='tour'){
   const v=tour.sample(sec);rig.setLook(...v.eye,...v.target);cam.fov=v.fov;rig.speed=v.walkingSpeed;rig.onMetal=v.onMetal
  }
  if(mode==='console'){
   const p=facility.player,k=1-Math.exp(-dt*5);
   p.yaw+=Math.atan2(Math.sin(-p.yaw),Math.cos(-p.yaw))*k;p.pitch+=(-.062-p.pitch)*k;
   cam.rotation.set(p.pitch,p.yaw,0,'YXZ');cam.fov+=(42-cam.fov)*k
  }
 }
 const d=renderScale(now,ms);
 let ow=o.resolution==='auto'?Math.min(3840,Math.round(innerWidth*devicePixelRatio)):o.resolution;
 let oh=o.resolution==='auto'?Math.min(2160,Math.round(innerHeight*devicePixelRatio)):ow*9/16;
 ow=Math.max(2,ow);oh=Math.max(2,Math.round(oh));
 if(canvas.width!==ow||canvas.height!==oh){canvas.width=ow;canvas.height=oh}
 let w=Math.max(4,Math.round(ow*d)),h=Math.max(4,Math.round(oh*d));
 let progressive=mode==='photo'&&photo.speed===0&&photo.samples>1;
 if(progressive){
  let stamp=[...cam.position.toArray(),...cam.rotation.toArray(),cam.fov,t,age,close,s.iris,lights,w,h].map(v=>Number(v).toFixed(5)).join(',');
  if(stamp!==photoStamp)sample=0;photoStamp=stamp
 }else sample=0;
 if(!progressive||sample<photo.samples){
  cam.prepare(w,h,progressive?halton(sample+1,2):0,progressive?halton(sample+1,3):0);prepare(s);
  let start=performance.now(),query=beginGPU();
  const resolve=w<ow&&d<o.scale;
  renderer.render(cam,s,{...o,progressive,resolve,cacheWalk:mode==='walk'&&o.dynamic,dof:mode==='photo'?photo.dof:0,focus:photo.focus},w,h,sample);
  if(query)gl.endQuery(supports.TIME_ELAPSED_EXT);
  cpu=cpu*.83+(performance.now()-start)*.17;sample++;
 }
 if(now-lastUI>133||dt===0){progress(dt,now,s);lastUI=now}
}
async function exportPhoto(){
 if(capture||mode==='home'||mode==='menu')return;capture=true;audio.suspend();let s=frameState();
 try{
  let w=photo.export,h=w*9/16,n=mode==='photo'?photo.samples:4;canvas.width=w;canvas.height=h;
  for(let i=0;i<n;i++){
   toast('Foto berekenen  '+(i+1)+' / '+n);
   await new Promise(requestAnimationFrame);cam.prepare(w,h,halton(i+1,2),halton(i+1,3));
   renderer.render(cam,s,{...o,progressive:n>1,dof:mode==='photo'?photo.dof:0,focus:photo.focus},w,h,i)
  }
  let blob=await new Promise(r=>canvas.toBlob(r,'image/png'));if(!blob)throw Error('PNG niet beschikbaar');
  let link=document.createElement('a');link.download='Gateroom-'+Date.now()+'.png';link.href=URL.createObjectURL(blob);link.click();setTimeout(()=>URL.revokeObjectURL(link.href),10000);toast('Foto opgeslagen')
 }catch(e){toast('Opslaan mislukt · '+e.message)}finally{capture=false;last=rendered=0;photoStamp=''}
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();inactive=true;audio.suspend();fatal('De grafische context is onderbroken. Herlaad de pagina met Ctrl+R.')});
function loop(now){try{render(now);requestAnimationFrame(loop)}catch(e){fatal(e)}}
sync();audio.setVolume(o.volume);
if(new URLSearchParams(location.search).has('tourCapture')){
 $('home').hidden=true;
 function captureFrame(v,width,height,q,samples=1){
  const {eye,target,s,fov}=v;
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  rig.setLook(...eye,...target);cam.fov=fov;prepare(s,q);
  for(let i=0;i<samples;i++){
   cam.prepare(width,height,samples===1?0:halton(i+1,2),samples===1?0:halton(i+1,3));
   renderer.render(cam,s,{...o,...presets[q],exposure:.88,indirect:1,setLight:0,temp:0,tone:0,q,fluid:q,progressive:samples>1,resolve:false,dof:0,focus:5},width,height,i)
  }
  return renderer.stats
 }
 window.tourFrame=(t,w,h,q)=>captureFrame(tour.sample(t),w,h,q);
 window.studyFrame=(eye,target,fov,age,doors,w,h,q,n=1,iris=0,dir=0)=>captureFrame({eye,target,fov,s:{...irisPose(stateAt(age<0?6:age,age),iris,dir),doors,terminal:age>=0}},w,h,q,n);
 window.studyViews=facility.views;
}else{render(performance.now());requestAnimationFrame(loop)}
$('load').hidden=true;
window.Gateroom={get status(){return {mode,sec,state:frameState(),sample,stats:renderer.stats,position:cam.position.toArray(),benchmarkResult,opts:{...o},photo:{...photo},err:gl.getError()}},
 setProfile,action};
}
requestAnimationFrame(()=>{try{init()}catch(e){fatal(e)}});
