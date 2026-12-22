'use strict';
// Control room, Stage 5 inspired. Glyph strokes use the identifiers and
// pen-up notation of the local three-dimensional ring (1..39).
const opsGlyphShapes=Object.freeze(["01217bd1f1/","1141322446769381b1 87bb/","185797e7 5457979454 5421 94e2/18e721e2","2197 7ad5/21977ad5","caa5b1 a536 4264 12322112/ca36b1","caa9582571a4e4/cae4","13466685a5c5e7/13e7","12344212 98bac798/","2126 244566779acae8d6/2126d6","12344212 7191b2c4c6b789aa87/7187","1576d9 5869/15d95869","3a9ac87875456371c2d5 3a675646 472435 6675/3ad524","284398d7/2843d7","3a22d3 9795d697/3a22d3","17b9c6c1 27c2/17c1","426889a6b3815242/","5813d2c7/58c7","124446587898d4 988764/12d464","4664c4d6 6442 46a7c9 14231314/46c9d642","2384ba/23ba","12c294868a/128a","4a5764a186/4a86","415ad341/","1257d9/12d9","312336589994b3/31b3","3786925137 8698aa/aa","15e6 6594b3e3/15e6e3","c8885837356282 c4e5c6c4/c882","1738465563637494c3d2/17d2","272264 2766 a6d7d2a4/2287858327d7d2","278a70d327/","395884d4c1 161484/39c1","1359d4c237/1359d4c2","193977 64654564 8495a3d3/197784d3","1848678594b3e3/18e3","1747668593 b6e6c8b6/1793","1987 a6b4 c1e2c3c1/1987a6b4","12456697c8e8/12e8","1544566593 565877b5e5/1593e5"]);
function drawOpsGlyph(g,id,cx,cy,h,color='#adfff6',thickness=Math.max(1,h*.065)){
 const data=opsGlyphShapes[id-1]; if(!data)return;
 const [strokes,nodes]=data.split('/');
 const xy=(p,i)=>[cx+(parseInt(p[i],16)-7.5)*h*.073,cy+(5.5-parseInt(p[i+1],16))*h*.087];
 g.save();g.strokeStyle=g.fillStyle=color;g.lineWidth=thickness;g.lineJoin=g.lineCap='round';
 if(id===1){
  g.beginPath();for(const [x,y] of [[-.49,.4],[-.35,.4],[0,-.16],[.35,.4],[.49,.4]])g.lineTo(cx+x*h,cy+y*h);
  g.stroke();g.beginPath();g.arc(cx,cy-h*.36,h*.105,0,Math.PI*2);g.fill();
 }else{
  for(const path of strokes.split(' ')){
   g.beginPath();for(let i=0;i<path.length;i+=2)g.lineTo(...xy(path,i));g.stroke()
  }
  for(let i=0;i<nodes.length;i+=2){
   g.beginPath();g.arc(...xy(nodes,i),thickness*.79,0,Math.PI*2);g.fill()
  }
 }
 g.restore()
}
// The room builder and extra operator equipment share only five dynamic CRT
// textures and a clock per scene. No DOM canvas gets uploaded directly.
const opsScreenBanks=new WeakMap();
function opsScreen(root,role){
 let bank=opsScreenBanks.get(root);
 if(!bank)opsScreenBanks.set(root,bank=new Map());
 if(bank.has(role))return bank.get(role).material;
 const c=document.createElement('canvas'),clock=role==='clock';
 c.width=clock?320:role==='dial'?512:320;c.height=clock?82:c.width*3/4;
 const g=c.getContext('2d',{willReadFrequently:true});
 const img=new THREE.CanvasTexture(c);img.colorSpace=THREE.SRGBColorSpace;img.readout=g;
 const material=mat(0xc2cccf,.045,.30,0xf6ffff,1.27);
 material.map=material.emissiveMap=img;
 const item={role,g,img,material,w:c.width,h:c.height,last:-1,key:'',phase:bank.size*.37};
 bank.set(role,item);return material
}

// 101-key extended board. Coordinates are physical key units with a gutter
// between cursor and number islands. COZY PIG and HELP are the scrambled
// legends in the close-ups, not a change to the player's keyboard bindings.
const opsKeys=new WeakMap();
function operatorKeyboard(root,parent,x,y,z,cozy=false){
 let bank=opsKeys.get(root);
 if(!bank){
  const skin=mat(0xdad7c7,.018,.524),recess=mat(0x514f48,.02,.68);
  skin.userData.kind=20;
  const lamp=mat(0x6a8b4c,.057,.27,0xa4eb62,.73);
  bank={skin,recess,lamp};opsKeys.set(root,bank)
 }
 if(!bank[+cozy]){
  const keys=[],pitch=.01905;
  function row(col,r,chars){
   for(const e of chars){
    let [a,w=1,h=1]=Array.isArray(e)?e:[e];
    keys.push({a,w,h,col,r});col+=w
   }
  }
  row(0,0,['Esc']);
  for(let i=0;i<3;i++)row(2+4.5*i,0,[1,2,3,4].map(f=>'F'+(f+i*4)));
  row(0,1.58,[...(cozy?'12K$6*78(5=4-':'B9021367845=-'),['Backspace',2]]);
  row(0,2.58,[['Tab',1.5],...(cozy?'COZYPIGL=LP]':'HELPRD;WQTC]'),['\\',1.5]]);
  row(0,3.58,[['Caps Lock',1.75],...(cozy?'EARNGITHVZ;':'YUNGNNT[BUM'),['Enter',2.25]]);
  row(0,4.58,[['Shift',2.25],...(cozy?'VATFLUC,./':'ZXXVHLR,./'),['Shift',2.75]]);
  row(0,5.58,[['Ctrl',1.5]]);row(2.5,5.58,[['Alt',1.5],['',7],['Alt',1.5]]);
  row(13.5,5.58,[['Ctrl',1.5]]);
  row(15.55,0,['Print','Scroll','Pause']);row(15.55,1.58,['Insert','Home','PgUp']);
  row(15.55,2.58,['Del','End','PgDn']);row(16.55,4.58,['↑']);row(15.55,5.58,['←','↓','→']);
  row(19.1,1.58,['Num','/','*','-']);row(19.1,2.58,['7','8','9',['+',1,2]]);
  row(19.1,3.58,['4','5','6']);row(19.1,4.58,['1','2','3',['Enter',1,2]]);
  row(19.1,5.58,[['0',2],'.']);
  const c=document.createElement('canvas');c.width=1536;c.height=512;
  const g=c.getContext('2d');
  g.fillStyle='#777468';g.fillRect(0,0,1536,512);
  const P=[],T=[],U=[],I=[];
  for(const {a,w,h,col,r} of keys){
   const mod=a.length>1&&!a.startsWith('F')||a==='Esc'||col>19&&r<2||a==='+'||col>15&&col<19;
   const X=col*64,Y=r*64,W=w*64,H=h*64;
   const shift='1234567890-='.indexOf(a);
   const upper=r===1.58&&shift>=0&&col<15?'!@#$%^&*()_+'[shift]:'';
   g.fillStyle=mod?'#a29f93':'#d7d4ca';g.fillRect(X+1,Y+1,W-2,H-2);
   g.fillStyle=mod?'#b4b1a7':a===''||a==='Y'||a==='N'?'#dcd7ca':'#e9e5d9';
   g.fillRect(X+5,Y+5,W-10,H-10);
   g.fillStyle='#272720';g.textAlign='left';g.textBaseline='top';
   if(upper){g.font='600 19px Arial';g.fillText(upper,X+12,Y+8)}
   g.font='600 '+(a.length>1?17:23)+'px Arial';g.fillText(a,X+12,Y+(upper?32:11),W-22);
   const cx=(col+w*.5-11.55)*pitch;
   const cy=r===0?.057:.0175-(r+(h-1)*.5-1.58)*pitch;
   const A=w*pitch*.5-.00077,B=h*pitch*.5-.00085;
   const u=A-.0021,v=B-.002,bend=.00041*(r-3.1)*(r-3.1),ang=(r-3)*-.042;
   const top=.0235+bend,round=.0009;
   const rim=[[-u+round,-v],[u-round,-v],[u,-v+round],[u,v-round],[u-round,v],[-u+round,v],[-u,v-round],[-u,-v+round]];
   let k=P.length/3;
   P.push(cx,cy,top-.00047);T.push(...unit([0,-ang,1]));U.push((X+W/2)/1536,1-(Y+H/2)/512);
   for(const [m,n] of rim){
    P.push(cx+m,cy+n,top+n*ang);T.push(...unit([-.095*m/u,-.068*n/v-ang,1]));
    U.push((X+W/2+(W/2-3)*m/u)/1536,1-(Y+H/2-(H/2-3)*n/v)/512)
   }
   for(let j=0;j<8;j++)I.push(k,k+j+1,k+(j+1)%8+1);
   const p=k+1;
   for(const [m,n] of rim){
    const dx=m/u,dy=n/v;
    P.push(cx+m+dx*.00064,cy+n+dy*.00064,top+n*ang-.00059);
    T.push(...unit([dx,dy,.86]));U.push((X+4.5)/1536,1-(Y+4.5)/512)
   }
   for(const [m,n] of rim){
    const dx=m/u,dy=n/v;
    P.push(cx+dx*A,cy+dy*B,.011);
    T.push(...unit([dx,dy,.104]));U.push((X+.5)/1536,1-(Y+.5)/512)
   }
   for(const id of [p,p+8])for(let j=0;j<8;j++){
    const a=id+j,b=id+(j+1)%8;
    I.push(a+8,b+8,b,a+8,b,a)
   }
  }
  const cap=mat(0xfffcf8,.01,.546);cap.userData.kind=20;
  cap.map=new THREE.CanvasTexture(c);cap.map.colorSpace=THREE.SRGBColorSpace;
  bank[+cozy]={cap,shape:geom(P,T,U,I)}
 }
 const {cap,shape}=bank[+cozy],{skin,recess,lamp}=bank;
 const deck=new Group();deck.position.set(x,y+.0052,z);deck.rotation.x=-Math.PI*.5+.047;parent.add(deck);
 b(deck,recess,0,0,.001,.464,.185,.002,.0008);
 b(deck,skin,0,0,.0073,.466,.19,.012,.0015);
 const bed=(x,y,w,h)=>b(deck,recess,x,y,.0133,w,h,.0016);
 bed(-.0772,-.0206,.289,.098);bed(.1048,.0068,.059,.042);bed(.1823,-.0206,.079,.098);
 bed(.105,-.051,.059,.04);
 bed(-.210,.057,.021,.022);
 for(let i=0;i<3;i++){
  bed(-.143+.0857*i,.057,.078,.022);
  b(deck,recess,.161+i*.025,.058,.0136,.012,.007,.0012);
  b(deck,i===1?lamp:recess,.161+i*.025,.058,.0146,.005,.002,.001)
 }
 bed(.1048,.057,.059,.022);
 for(const sign of [-1,1]){
  b(deck,recess,sign*.179,.077,-.004,.044,.017,.011,.0006);
  b(deck,recess,sign*.179,-.08,-.0006,.03,.016,.0018);
 }
 b(deck,recess,-.194,.077,.014,.025,.014,.0013,.0005);
 for(let i=0;i<5;i++)b(deck,skin,-.194,.073+.002*i,.0149,.021,.0009,.0006);
 b(deck,skin,0,-.085,.0136,.46,.012,.002,.00085);
 b(deck,recess,.035,.075,.0138,.11,.0009,.0008);
 deck.add(new Mesh(shape,cap));
}

function makeOperations(root){
 const front=14.088;
 // Footprints are unexpanded, with local Z relative to the control room.
 // Chair backs, end units, the map lectern and lower rails all occupy floor space.
 const footprints=[
  [-3.096,.366,3.096,1.428],[2.812,.792,3.851,2.265],
  [-1.57,1.401,-.9,1.886],[.848,1.417,1.53,2.015],[2.006,1.34,2.834,2.164],
  [-2.856,3.052,-2.429,3.412],[2.47,3.052,2.856,3.412],
  [-4.589,3.104,-3.858,5.78],[-3.793,3.111,-3.109,3.815],
  [-3.372,4.01,-2.056,4.79],[-2.348,3.35,-1.726,3.994],
  [-1.657,3.855,-.877,4.549],[-.787,4.025,.375,4.711],
  [.493,4.427,3.948,5.175],[.681,4.24,3.799,4.426],
  [2.979,2.496,4.717,4.246],[-4.718,4.91,4.718,6.926],
  [3.928,4.22,4.718,4.899]
 ];
 const obstacles=footprints.map(([x0,z0,x1,z1])=>[x0,z0+front,x1,z1+front]);
 const material=role=>opsScreen(root,role);
 for(const role of ['dial','energy','drive','security','carrier','clock'])material(role);
 const bank=opsScreenBanks.get(root);
 const station=buildOpsStation(root,material);
 function update(s,q=2,eye){
  const near=!eye||eye.z>13.65&&eye.y<5.4&&Math.abs(eye.x)<5.4;
  const key=[s.address,s.locked,s.step,s.close>=0,s.light>.66,s.burst>.4,s.lights,s.irisState,Math.round((s.iris||0)*20)].join('/');
  for(const dev of bank.values()){
   const clock=dev.role==='clock',dial=dev.role==='dial';
   const rate=clock?1:near?(dial?(q<2?6:9):(q<2?3:5)):(q<3?1.5:3);
   const frame=Math.floor(s.t*rate+(clock?0:dev.phase));
   if(frame===dev.last&&(clock||key===dev.key))continue;
   dev.last=frame;dev.key=key;
   paintOpsScreen(dev,s);
   dev.img.needsUpdate=true
  }
  station.update(s)
 }
 return {obstacles,update}
}


// Separate channels share the current ring state, including address, angle,
// velocity, lock count, power and shutdown. Auxiliary signal traces are synthetic.
function paintOpsScreen(dev,s){
 const {g,role,w,h}=dev, t=s.t||0, pi=Math.PI;
 const fmt=(n,len=2)=>String(Math.floor(n)).padStart(len,'0');
 const clock=fmt(t/3600%100)+':'+fmt(t/60%60)+':'+fmt(t%60);
 const c={muted:'#40747f',rule:'#225767',ice:'#a6e9ec',cyan:'#58cde4',mint:'#84e6ae',amber:'#f2ad50',red:'#f5574b',white:'#e5f7ea'};
 function rect(x,y,W,H,color){g.fillStyle=color;g.fillRect(x,y,W,H)}
 function frame(x,y,W,H,color=c.rule,l=1.5){g.strokeStyle=color;g.lineWidth=l;g.strokeRect(x,y,W,H)}
 function line(x,y,X,Y,color=c.muted,l=1.5){g.strokeStyle=color;g.lineWidth=l;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
 function disk(x,y,r,color,l=0){
  g.beginPath();g.arc(x,y,r,0,pi*2);if(!l){g.fillStyle=color;g.fill()}else{g.strokeStyle=color;g.lineWidth=l;g.stroke()}
 }
 function txt(x,y,msg,px=15,color=c.ice,align='left',max=450){
  g.font='bold '+px+'px Consolas, monospace';g.fillStyle=color;g.textAlign=align;g.textBaseline='middle';g.fillText(String(msg),x,y,max)
 }
 g.save();
 if(role==='clock'){
  rect(0,0,w,h,'#101415');
  txt(14,24,'MET',21,'#dfcd9f');txt(14,56,'SGC',19,'#9b9186');
  txt(186,42,clock,51,'#ff5532','center',250);
  g.restore();return
 }
 const addresses=s.glyphs||[27,7,15,32,12,30,1], destination=String(s.address||'ABYDOS').toUpperCase();
 const locked=s.locked||0, current=s.step??-1, active=s.age>=0, closing=s.close>=0;
 const connected=active&&s.age>=28.55&&!closing;
 const phase=!active?'STANDBY':closing?'SHUTDOWN':current>=0?(s.lock>=0?'ENCODING':'DIALING'):connected?'ENGAGED':s.age<26.4?'CHARGING':'TRANSIENT';
 const color=closing?c.red:connected?c.mint:active?c.amber:c.cyan;
 const theta=s.angle||0,rot=(theta/(2*pi)%1+1)%1,deg=rot*360,spin=s.spin||0,load=s.light||0,surge=s.burst||0;
 const iris=Math.min(1,Math.max(0,s.iris||0));
 const seal=(s.irisState||'IRIS_OPEN').replace(/^IRIS_/,'');
 const sealed=seal==='CLOSED',travelling=seal==='OPENING'||seal==='CLOSING';
 const irisColour=travelling?c.amber:sealed?c.red:c.mint;
 const names={dial:['01','DIALING SEQUENCE'],energy:['02','POWER DISTRIBUTION'],drive:['03','RING POSITION'],carrier:['04','CARRIER ANALYSIS'],security:['05','ACCESS CONTROL']};
 const [number,name]=names[role];
 g.scale(w/512,h/384);
 rect(0,0,512,384,'#020a10');
 frame(6,7,500,370,'#246f82',2);
 rect(9,10,494,35,'#0b2d3e');
 rect(9,10,48,35,s.lights===false?'#8a2421':'#247385');
 txt(33,28,number,22,c.white,'center');txt(69,28,name,22,c.white);
 txt(490,28,clock,18,c.ice,'right');
 line(9,45,502,45,c.cyan,1.4);
 function grid(x,y,W,H,n=10,m=5){
  for(let i=1;i<n;i++)line(x+W*i/n,y,x+W*i/n,y+H,'#0e333f',1);
  for(let j=1;j<m;j++)line(x,y+H*j/m,x+W,y+H*j/m,'#0e333f',1);
  frame(x,y,W,H)
 }
 function wave(x,y,W,H,m,gain,ph,color){
  g.beginPath();g.strokeStyle=color;g.lineWidth=2.1;
  for(let i=0;i<132;i++){
   const k=i/131,u=(k*44-t*2.9)*m+ph;
   const val=.18*Math.sin(u*2.4+.98*Math.cos(k*11))+Math.sin(u)*(.58+.23*Math.cos(k*11+t+ph));
   g.lineTo(x+k*W,y+H*(.5+val*.43*gain))
  }
  g.stroke()
 }
 function gauge(x,y,W,H,val,color,n=18){
  for(let k=0;k<n;k++)rect(x+(W/n)*k,y,W/n-2,H,k<n*val?color:'#153240')
 }
 if(role==='dial'){
  const X=222,Y=187,R=113;
  rect(15,58,72,256,'#071923');frame(15,58,72,256);
  txt(51,77,'SERVO',15,c.cyan,'center');
  for(let i=0;i<8;i++){
   const v=Math.floor(119+61*Math.sin(.53*t+i*.82)+5.2*spin);
   txt(52,100+i*15,[i+1,': ',fmt(v,3)].join(''),12,i===current?c.amber:c.muted,'center')
  }
  line(21,217,81,217);
  txt(51,232,'AZIM',13,c.cyan,'center');
  txt(51,249,deg.toFixed(1),15,c.white,'center');
  txt(51,274,'LOCK',13,c.cyan,'center');
  txt(51,294,locked+' / 7',16,locked?c.mint:c.ice,'center');
  for(let j=0;j<7;j++){
   const a=pi*2*[1,2,3,6,7,8,0][j]/9-pi/2;
   const tint=j<locked?c.mint:j===current?c.amber:'#673533';
   const x=X+R*Math.cos(a),y=Y+R*Math.sin(a);
   g.beginPath();g.lineWidth=1.4;g.strokeStyle=tint;g.moveTo(x,y);g.lineTo(X+(R+9)*Math.cos(a),Y+(R+9)*Math.sin(a));g.lineTo(360,74+j*36);g.lineTo(380,74+j*36);g.stroke()
  }
  disk(X,Y,R+2,'#04121a');disk(X,Y,R,c.muted,2.4);disk(X,Y,R-16,c.cyan,1.6);disk(X,Y,R-22,c.rule,2);
  for(let k=0;k<39;k++){
   const a=k*(2*pi/39)-pi/2-theta;
   const dx=Math.cos(a),dy=Math.sin(a);
   line(X+99*dx,Y+99*dy,X+111*dx,Y+111*dy,k%3===0?c.mint:c.muted,1.65)
  }
  for(let j=0;j<9;j++){
   const a=j*(2*pi/9)-pi/2,n=[6,0,1,2,7,8,3,4,5][j];
   g.save();g.translate(X+108*Math.cos(a),Y+108*Math.sin(a));g.rotate(a+pi/2);
   const tint=n<locked?c.mint:n===current?c.amber:'#854449';
   g.strokeStyle=tint;g.lineWidth=2;
   g.beginPath();g.moveTo(-12,-11);g.lineTo(0,15);g.lineTo(12,-11);g.closePath();g.stroke();
   if(n<locked||n===current)rect(-3,-8,6,10,tint);
   g.restore()
  }
  if(sealed||travelling){
   // A mechanical indicator, using the same linked position as the leaves.
   const aperture=76*(1-iris);
   disk(X,Y,79,'#121f2b');
   for(let i=0;i<20;i++){
    const a=pi*.1*i;
    line(X+aperture*Math.cos(a+.7),Y+aperture*Math.sin(a+.7),X+79*Math.cos(a),Y+79*Math.sin(a),irisColour,1.3)
   }
   if(aperture>0)disk(X,Y,aperture,'#03141c');
   rect(X-77,Y-15,154,30,'#09131d');
   txt(X,Y,'IRIS '+seal,20,irisColour,'center',144)
  }else if(connected||load>.4){
   for(let j=0;j<9;j++)disk(X,Y,9*j+5+3*Math.sin(j-t*3),j%3?'#165872':c.cyan,j%3?2:1);
   txt(X,Y,'LINK',26,c.white,'center')
  }else if(active){
   drawOpsGlyph(g,addresses[current<0?6:current],X,Y,94,c.white,4.2)
  }else{
   line(X-53,Y,X+53,Y,c.rule);line(X,Y-43,X,Y+43,c.rule);
   disk(X,Y,31,c.rule,1.5);disk(X,Y,3,c.mint);
   txt(X,Y+62,'REFERENCE',14,c.muted,'center')
  }
  for(let j=0;j<7;j++){
   let y=74+j*36,tint=j<locked?c.mint:j===current?c.amber:c.muted;
   txt(374,y,j+1,16,tint,'center');frame(389,y-15,100,30,tint,1.5);
   drawOpsGlyph(g,addresses[j],419,y,23,tint,2.2);txt(462,y,fmt(addresses[j]),15,tint,'center')
  }
  txt(440,314,'ADDRESS',13,c.muted,'center')
 }else if(role==='energy'){
  const levels=[.06+.48*load+.34*surge+Math.abs(spin)*.04,.18+.66*load+.1*surge,.12+.17*surge+.038*locked];
  for(let i=0;i<3;i++){
   const y=62+i*89,value=Math.min(1,levels[i]*(.985+.014*Math.sin(t*3+i*2)));
   txt(23,y+10,['DRIVE BUS','FIELD COILS','AUXILIARY'][i],19,c.ice);
   txt(491,y+10,Math.round(value*100)+' %',20,c.white,'right');
   gauge(24,y+31,464,20,value,i===1?c.mint:i===2?c.cyan:c.amber,32);
   for(let j=0;j<5;j++)txt(30+j*113,y+67,j*25,12,c.muted,'center')
  }
 }else if(role==='drive'){
  grid(20,62,468,144,13,6);
  for(let i=0;i<4;i++){
   g.beginPath();g.strokeStyle=[c.cyan,c.mint,c.amber,'#388ba9'][i];g.lineWidth=2.5;
   for(let j=0;j<=96;j++){
    const u=j/96,y=130+51*Math.cos((u-.35)*pi+theta+i*.5);
    g.lineTo(20+u*468,y)
   }g.stroke()
  }
  line(20+468*rot,64,20+468*rot,204,c.red,2);
  for(let j=0;j<=6;j++)txt(28+75*j,220,fmt(j*60,3),13,c.muted,'center');
  txt(21,252,'POSITION',15,c.cyan);txt(183,252,'VELOCITY',15,c.cyan);txt(360,252,'INDEX',15,c.cyan);
  txt(21,281,deg.toFixed(2)+'°',26,c.white);txt(183,281,(spin*180/pi).toFixed(1)+'°/s',26,c.white);
  txt(360,281,fmt(Math.round(rot*39)%39+1)+' / 39',24,c.white);
  gauge(22,311,465,9,rot,c.mint,39)
 }else if(role==='carrier'){
  for(let j=0;j<2;j++){
   let y=61+j*136;
   txt(22,y+8,j?'SUBSPACE RETURN':'LOCAL CARRIER',17,c.cyan);
   txt(489,y+8,j?(connected?'SYNC':'SEARCH'):'NOMINAL',16,c.mint,'right');
   grid(22,y+26,464,92,16,4);
   wave(22,y+26,464,92,1+j*.82,j?.07+.69*load:.52+.15*load,j*.54,j?c.amber:c.mint)
  }
 }else{
  txt(23,75,'IRIS CONTROL',18,c.cyan);
  txt(488,75,seal,26,irisColour,'right');
  frame(24,104,465,43,c.rule);gauge(28,108,459,35,1-iris,irisColour,44);
  txt(23,164,'APERTURE',14,c.ice);
  txt(490,164,Math.round((1-iris)*100)+' %',16,c.white,'right');
  for(let j=0;j<7;j++){
   let x=25+j*67,tint=j<locked?c.mint:j===current?c.amber:c.muted;
   frame(x,191,60,55,tint);drawOpsGlyph(g,addresses[j],x+30,218,34,tint,2.4);
   txt(x+30,261,j<locked?'SET':'---',13,tint,'center')
  }
  txt(24,303,connected?'OUTBOUND CHANNEL':s.lights===false?'EMERGENCY POWER':'LOCAL OPERATIONS',20,c.white);
  txt(488,303,locked+' / 7',21,color,'right')
 }
 rect(11,333,490,37,'#0a1f2c');line(11,332,501,332,color,1.4);
 txt(24,352,destination,20,c.ice,'left',136);txt(488,352,phase,21,color,'right',136);
 if(role==='dial'||role==='security'){
  frame(166,337,182,29,irisColour,1.4);
  txt(257,352,'IRIS '+seal,20,irisColour,'center',172)
 }
 // The clear coat is stronger along the top edge of the curved monitor.
 const reflection=g.createLinearGradient(0,0,80,220);
 reflection.addColorStop(0,'rgba(188,220,255,.11)');reflection.addColorStop(.46,'rgba(140,193,248,.014)');reflection.addColorStop(1,'rgba(20,30,46,0)');
 rect(0,0,512,384,reflection);
 for(let y=1;y<384;y+=3)rect(0,y,512,.8,'rgba(2,7,14,.13)');
 g.restore()
}

// Sloped control head placed below the operator's line of sight. Coordinates
// are in metres from the floor on the inside of the observation window.
function buildOpsStation(root,material){
 const pi=Math.PI,sides=[-1,1];
 function group(p,x=0,y=0,z=0,yaw=0){
  const a=new Group();a.position.set(x,y,z);a.rotation.y=yaw;p.add(a);return a
 }
 const bay=group(root,0,1.068,14.088);
 const steel=mat(0x69757c,.74,.34),alloy=mat(0xa6aca9,.71,.29),slate=mat(0x41494b,.42,.49);
 steel.userData.kind=8;slate.userData.kind=2;
 const light=mat(0xbab9af,.14,.56),ivory=mat(0xdcd9c8,.06,.47),black=mat(0x10151a,.14,.48);
 const trim=mat(0x202426,.28,.37),rubber=mat(0x16191a,.04,.68),red=mat(0x9f3026,.26,.4),ochre=mat(0xc08c4b,.28,.37);
 const ready=mat(0x315644,.11,.21,0x55ffb1,.76),hold=mat(0x754622,.15,.25,0xff9634,.09),stop=mat(0x641d17,.13,.24,0xff351a,.1);
 const lamps=Array.from({length:7},()=>mat(0x69271c,.07,.29,0xfa481e,.045));
 function cable(p,m,r,path,n=6){
  for(let i=1;i<path.length;i++)pipe(p,m,path[i-1],path[i],r,n)
 }
 function screw(p,x,y,z,r=.0037){
  pipe(p,alloy,[x,y,z-.001],[x,y,z+.001],r,7);
  b(p,black,x,y,z+.0011,1.42*r,.36*r,.0004).rotation.z=(x*53+y*118)%pi
 }
 function sheet(p,m,x,y,z,w,h,u=0,v=0,s=1,t=1){
  const X=w*.5,Y=h*.5;
  const face=new Mesh(geom([-X,-Y,0,X,-Y,0,X,Y,0,-X,Y,0],
   [0,0,1,0,0,1,0,0,1,0,0,1],[u,v,s,v,s,t,u,t],[0,1,2,0,2,3]),m);
  face.position.set(x,y,z);p.add(face);return face
 }
 // One printed atlas, shared by key legends, panel legends and service plates.
 const atlas=document.createElement('canvas');atlas.width=atlas.height=1024;
 const g=atlas.getContext('2d');g.fillStyle='#212424';g.fillRect(0,0,1024,1024);
 const ink=mat(0xe4e5e0,.025,.56,0xffffff,.095);
 ink.map=ink.emissiveMap=new THREE.CanvasTexture(atlas);ink.map.colorSpace=THREE.SRGBColorSpace;
 const labels=new Map();let col=0,row=0;
 function print(p,x,y,z,w,h,text,tone=0){
  const id=[text,tone].join('/'),N=Math.min(16,Math.max(1,Math.ceil(w/h)));
  if(!labels.has(id)){
   if(col+N>16){col=0;row++}
   const [fg,bg]=[['#e3e1cf','#262d30'],['#292b2d','#c8c7b9'],['#292423','#dfaf76'],['#efecdf','#963126']][tone];
   const u=col*64,v=row*64,W=N*64;
   g.fillStyle=bg;g.fillRect(u,v,W,64);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
   g.font='bold 43px Arial';g.fillText(text,u+W/2,v+34,W-13);col+=N;
   labels.set(id,[(u+3)/1024,1-(v+61)/1024,(u+W-3)/1024,1-(v+3)/1024])
  }
  return sheet(p,ink,x,y,z,w,h,...labels.get(id))
 }
 // A bent sheet return on each side supports the inclined fascia. The
 // opening is larger than the tube. Side web vertices run around its YZ outline.
 const housing=group(bay,0,.819,.826);
 const panelCoat=mat(0xc5c6bf,.039,.517),orangeGel=mat(0xac490e,.04,.205,0xff6532,.44);
 panelCoat.userData.kind=20;ivory.userData.kind=20;light.userData.kind=20;alloy.userData.kind=22;
 b(housing,rubber,0,.006,.087,.522,.012,.563,.0012);
 b(housing,slate,0,.025,.085,.536,.026,.566,.0016);
 b(housing,light,0,.141,-.063,.526,.206,.248,.0019);
 b(housing,panelCoat,0,.247,-.058,.529,.005,.241,.001);
 b(housing,trim,0,.064,.338,.514,.052,.095,.0015);
 const profile=[[.029,-.186],[.238,-.186],[.238,-.046],[.345,.074],[.348,.093],[.071,.366],[.029,.365]];
 for(const side of sides){
  const skin=group(housing,.263*side,0,0);
  const P=[],T=[],U=[],I=[];
  for(const [y,z] of profile){P.push(side*.002,y,z);T.push(side,0,0);U.push(y,z)}
  for(const [a,d,c] of [[0,1,2],[0,2,5],[0,5,6],[2,3,4],[2,4,5]])I.push(a,side>0?d:c,side>0?c:d);
  skin.add(new Mesh(geom(P,T,U,I),panelCoat));
  for(let i=0;i<profile.length;i++){
   const [y,z]=profile[i],[Y,Z]=profile[(i+1)%profile.length];
   const lip=b(skin,light,-side*.007,(y+Y)/2,(z+Z)/2,.018,.002,Math.hypot(y-Y,z-Z));
   lip.rotation.x=-Math.atan2(Y-y,Z-z)
  }
  for(let i=0;i<15;i++)b(skin,slate,side*.0025,.136,-.145+i*.009,.001,.085,.0035);
  for(const [y,z] of [[.046,-.162],[.21,-.162],[.094,.277],[.219,.138]]){
   pipe(skin,alloy,[0,y,z],[side*.0038,y,z],.005,9);
   b(skin,black,side*.0039,y,z,.0004,.001,.006).rotation.x=.64
  }
  b(housing,steel,side*.253,.129,.126,.016,.155,.091,.001);
 }
 for(let i=0;i<41;i++)b(housing,slate,(i-20)*.011,.2496,-.057,.004,.0009,.123);
 for(const side of sides)b(housing,alloy,side*.249,.251,-.063,.003,.002,.21);
 // The photographed SGC terminal has a single vertical key bank on the left,
 // a dark bottom rail and the seven tell-tales beneath, facing the operator.
 const head=group(bay,0,1.027,1.048);head.rotation.x=-.682;
 b(head,trim,0,0,-.038,.534,.369,.084,.0022);
 b(head,panelCoat,0,0,.009,.54,.373,.017,.0021);
 b(head,light,.041,.002,.018,.435,.346,.003,.001);
 b(head,black,.041,.002,.021,.411,.312,.006,.001);
 const P=[],T=[],U=[],I=[],nx=16,ny=12;
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  const u=i/nx,v=j/ny,x=.388*(u-.5),y=.291*(v-.5);
  P.push(x+.041,y+.002,.034-.135*(x*x+y*y));T.push(...unit([.27*x,.27*y,1]));U.push(u,v);
  const a=j*(nx+1)+i;if(i&&j)I.push(a-nx-2,a-nx-1,a,a-nx-2,a,a-1)
 }
 head.add(new Mesh(geom(P,T,U,I),material('dial')));
 for(const k of sides){
  b(head,trim,.041,.002+k*.152,.029,.408,.013,.017,.001);
  b(head,trim,.041+k*.199,.002,.029,.011,.30,.017,.001);
  b(head,slate,.041,.002+k*.161,.023,.421,.004,.008,.0006);
  for(const y of [-.172,.174])screw(head,k*.261,y,.0179,.0038)
 }
 print(head,.041,.17,.0202,.148,.008,'SGC    /    COMMAND LINK    01',1);
 b(head,trim,.04,-.171,.023,.424,.016,.009,.0012);
 print(head,-.093,-.171,.0281,.103,.008,'MODE   AUTO');
 for(let i=0;i<7;i++){
  const x=.032+i*.026;b(head,rubber,x,-.171,.028,.022,.011,.004);
  b(head,lamps[i],x,-.171,.031,.017,.006,.004,.0008)
 }
 b(head,panelCoat,-.217,0,.018,.078,.329,.004,.0008);
 for(const [i,title] of ['DIAL','HOLD','RESET','ABORT'].entries()){
  const y=.128-i*.042;
  b(head,trim,-.217,y,.022,.036,.034,.007,.0008);
  b(head,alloy,-.217,y,.026,.032,.031,.005,.0008);
  b(head,[orangeGel,ready,red,stop][i],-.217,y,.031,.028,.027,.008,.001);
  print(head,-.217,y-.019,.0209,.034,.007,title,1)
 }
 // Four by three auxiliary keypad. Small visible ferrules clamp the panel.
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){
  const x=-.239+j*.022,y=-.058-i*.022;
  b(head,slate,x,y,.021,.02,.02,.004);
  b(head,ivory,x,y,.024,.018,.018,.005,.0007);
  print(head,x,y,.0267,.012,.01,'123456789*0#'[i*3+j],1)
 }
 b(head,trim,-.217,-.159,.022,.074,.032,.009,.001);
 print(head,-.217,-.159,.0268,.061,.009,'INTERLOCK');
 const strip=group(bay,0,.874,1.197);strip.rotation.x=-.085;
 b(strip,light,0,0,0,.52,.048,.037,.0016);
 b(strip,black,0,0,.019,.487,.044,.007,.0008);
 for(const k of sides)for(let i=0;i<5;i++){
  const x=k*(.064+i*.036);
  b(strip,slate,x,0,.024,.033,.026,.006,.0007);
  b(strip,[red,hold,orangeGel,ivory,ready][(i+(k>0?2:0))%5],x,0,.028,.024,.016,.007,.001)
 }
 b(strip,steel,0,0,.026,.073,.021,.009,.001);
 print(strip,0,0,.0308,.068,.011,'S/C    01');
 operatorKeyboard(root,bay,0,.819,1.311,true);
 // Power and coax connectors emerge behind the terminal then dive through
 // a rubber grommet. Keep this loom inside the desk footprint.
 pipe(bay,rubber,[.062,.818,.458],[.062,.825,.458],.046,16);
 for(const side of sides){
  const x=side*.19;
  b(housing,trim,x,.122,-.189,.102,.049,.008,.001);
  pipe(housing,steel,[x,.122,-.19],[x,.122,-.211],.013,10);
  pipe(housing,rubber,[x,.122,-.209],[x,.122,-.239],.009,8);
  cable(housing,side<0?rubber:slate,.006,[[x,.122,-.236],[x,.101,-.262],[x*.86,.062,-.292],[.062+.069*side,.026,-.34],[.062+.017*side,.02,-.369],[.062+.017*side,-.182,-.369]])
 }
 b(bay,black,.218,.835,1.219,.021,.012,.014,.0008);
 cable(bay,rubber,.0032,[[.218,.835,1.218],[.245,.835,1.209],[.297,.825,1.199],[.305,.823,1.18],[.312,.8225,1.145],[.305,.824,1.037],[.322,.832,.963],[.339,.842,.932]]);
 // A die-cast weighted base and swan-neck mic next to the central reader.
 const foot=group(bay,.339,.819,.915);
 pipe(foot,black,[0,.001,0],[0,.008,0],.044,24);
 pipe(foot,slate,[0,.008,0],[0,.024,0],.042,24);
 pipe(foot,black,[0,.024,0],[0,.027,0],.038,24);
 pipe(foot,alloy,[0,.027,0],[0,.047,0],.011,12);
 const neck=[];
 for(let i=0;i<=24;i++){
   let t=i/24;
   neck.push([-.045*t*t,.038+.338*t-.104*t*t*t,.005*t+.146*t*t*t])
 }
 cable(foot,rubber,.0055,neck,10);
 for(let j=1;j<24;j++){
    const [x,y,z]=neck[j];
    pipe(foot,slate,[x,y,z],[x,y+.0011,z+.0008],.00585,9)
 }
 pipe(foot,alloy,[-.045,.272,.151],[-.048,.273,.165],.0094,16);
 pipe(foot,black,[-.048,.273,.165],[-.055,.278,.215],.0145,20);
 pipe(foot,rubber,[-.055,.278,.215],[-.055,.278,.219],.012,18);
 // Clock and bracket above the plotting glass, looking back from the window.
 const clock=group(bay,2.246,2.999,4.563,pi);
 for(const k of sides){
  b(clock,steel,k*.438,.437,-.094,.036,.89,.059);
  b(clock,alloy,k*.428,0,-.037,.121,.087,.193,.007)
 }
 b(clock,slate,0,0,0,.88,.267,.148,.014);
 b(clock,trim,0,0,.077,.839,.238,.027,.009);
 sheet(clock,material('clock'),0,0,.091,.808,.207);
 for(const x of [-.429,.429])for(const y of [-.091,.091])screw(clock,x,y,.074,.006);
 // Vinyl access floor. Each tile has a bevel and a printed aggregate with
 // faint roller marks and short scuffs. Offsets repeat after several panels.
 const finishes=[0x9b9d96,0x999d99,0x979b98,0x999b97].map((rgb,i)=>{
  let seed=10547+i*1887;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216;
  const art=document.createElement('canvas');art.width=art.height=256;
  const c=art.getContext('2d');c.fillStyle='#eeeeed';c.fillRect(0,0,256,256);
  for(let n=0;n<2300;n++){
   c.fillStyle=n%3?'rgba(75,77,79,0.12)':'rgba(255,255,255,0.48)';
   c.fillRect(255*rand(),255*rand(),.5+rand()*2,.4+rand()*1.27)
  }
  for(let n=0;n<19;n++){
   const x=255*rand(),y=255*rand(),theta=rand()*2*pi;
   c.lineWidth=.41+rand()*1.78;c.strokeStyle='rgba(62,57,51,0.13)';
   c.beginPath();c.arc(x,y,6+rand()*43,theta,theta+rand());c.stroke()
  }
  const surf=mat(rgb,.018,.493+i*.016);
  surf.map=new THREE.CanvasTexture(art);surf.map.colorSpace=THREE.SRGBColorSpace;
  return surf
 });
 for(let i=0;i<16;i++)for(let j=0;j<8;j++){
  const x=(i-7.5)*.59,z=.206+(j+.5)*.59;
  const f=(i*17+j*11+Math.floor((i+j)*.5))%4;
  b(bay,finishes[f],x,.001,z,.5893,.009,.5893,.0005).rotation.y=(j+i*f)*pi*.5
 }
 for(const side of sides){
  b(bay,steel,side*1.478,.0058,.79,.031,.002,1.165);
  const rail=group(bay,side*4.692,0,0,-side*pi/2);
  for(const [a,d] of side<0?[[.206,1.269],[2.955,4.96]]:[[.206,4.96]]){
   b(rail,trim,side*(a+d)*.5,.073,0,d-a,.146,.069);
   b(rail,alloy,side*(a+d)*.5,.148,.026,d-a,.014,.026)
  }
 }
 // Wall of services behind the spiral. Local +X follows the depth of the room.
 const wall=group(bay,4.713,0,0,-pi/2);
 const grey=mat(0x68776e,.17,.505);grey.userData.kind=2;
 for(let j=0;j<4;j++){
  const x=1.297+j*1.05;
  b(wall,grey,x,.68,.007,.971,1.053,.026,.004);
  b(wall,slate,x,1.21,.028,1,.038,.036);
  for(const s of sides)b(wall,steel,x+s*.438,.173,.032,.029,.035,.02)
 }
 for(const y of [2.83,3.346])b(wall,slate,2.638,y,.063,4.798,.076,.124);
 for(let i=0;i<3;i++){
  const y=2.761-.062*i;
  pipe(wall,i===2?steel:slate,[.262,y,.091],[4.963,y,.091],.019,8);
  for(const x of [.863,1.913,2.964,4.032])b(wall,alloy,x,y,.089,.03,.067,.056)
 }
 const glass=mat(0xffeed9,.09,.24,0xffddb4,3.1);
 for(const x of [1.272,3.362]){
  const frame=group(wall,x,2.322,.066);
  pipe(frame,steel,[0,0,-.013],[0,.313,-.013],.016,9);
  b(frame,trim,0,0,0,.473,.251,.123,.016);
  b(frame,alloy,0,0,.064,.436,.212,.038,.006);
  b(frame,glass,0,0,.091,.381,.169,.034,.009);
  for(const a of sides){
   b(frame,slate,a*.205,0,.094,.029,.208,.063,.008);
   b(frame,steel,0,a*.041,.117,.42,.009,.013);
   b(frame,steel,a*.127,0,.117,.008,.176,.01)
  }
 }
 // Circuit breakers and exposed collars at the end of the observation aisle.
 const panel=group(wall,2.348,1.613,.078);
 b(panel,slate,0,0,0,.638,.825,.138,.016);
 b(panel,grey,0,0,.074,.602,.783,.037,.005);
 b(panel,trim,0,.019,.094,.431,.474,.008);
 for(const s of sides){
  for(let i=0;i<6;i++){
   const y=.21-i*.076;
   b(panel,steel,s*.106,y,.101,.198,.064,.014);
   b(panel,black,s*.066,y,.117,.045,.052,.027);
   b(panel,i===4&&s>0?red:ivory,s*.066,y,.134,.034,.023,.014);
   b(panel,ivory,s*.151,y,.11,.08,.026,.005)
  }
  for(let i=0;i<3;i++){
   const x=s*(.084+i*.072);
   pipe(panel,steel,[x,.408,0],[x,1.027,0],.021,8);
   pipe(panel,alloy,[x,.417,0],[x,.466,0],.029,9)
  }
  b(panel,steel,s*.254,0,.099,.026,.731,.013);
  for(const y of [-.331,.331])screw(panel,s*.252,y,.106,.007)
 }
 print(panel,0,.315,.094,.383,.059,'BUS  28 - C');
 print(panel,0,-.293,.094,.362,.063,'HIGH VOLTAGE',2);
 // Shielded indication panels on the two square columns, clear of the route.
 for(const k of sides){
  const post=group(bay,k*2.648,0,3.069,pi);
  b(post,slate,0,1.696,.014,.253,.309,.026,.006);
  print(post,0,1.778,.028,.204,.082,'28');
  print(post,0,1.666,.028,.205,.048,k>0?'STAIR B':'STAIR A',1);
  b(post,black,0,1.586,.027,.12,.028,.013);
  b(post,ready,0,1.586,.037,.085,.014,.009);
  for(const y of [.301,2.712])b(post,steel,0,y,-.165,.337,.03,.351);
 }
 // Low handrail and service marker across the lower spiral access.
 const access=group(bay,3.855,0,2.521,pi);
 for(const k of sides){
  b(access,steel,k*.659,.029,0,.131,.039,.127,.005);
  pipe(access,slate,[k*.659,.035,0],[k*.659,1.041,0],.027,9);
  for(const y of [.177,.964])pipe(access,alloy,[k*.659,y,0],[k*.659,y+.032,0],.034,9)
 }
 for(const y of [.429,1.009])pipe(access,slate,[-.674,y,0],[.674,y,0],.021,9);
 b(access,steel,0,.866,0,.551,.23,.033,.005);
 print(access,0,.919,.017,.508,.081,'LEVEL   27');
 print(access,0,.816,.017,.505,.081,'RESTRICTED',3);
 // Cable ladder and clipped bundles just inside the leading edge of the
 // spiral opening. Keep the two overhead fluorescent battens unobstructed.
 const race=group(bay,-.91,3.664,2.733);
 for(const s of sides)b(race,steel,0,0,s*.139,7.495,.07,.025);
 for(let i=0;i<34;i++)b(race,slate,-3.69+i*.223,-.027,0,.041,.018,.269);
 for(let i=0;i<4;i++){
  const z=(i-1.5)*.064;
  pipe(race,[rubber,steel,red,trim][i],[-3.776,.008,z],[3.694,.008,z],.024,7)
 }
 for(let j=0;j<7;j++){
  const x=-3.365+j*1.107;
  for(const s of sides){
   b(race,steel,x,.096,s*.137,.02,.294,.023);
   b(race,slate,x,.22,s*.137,.127,.027,.059)
  }
  b(race,alloy,x,.013,0,.046,.069,.256)
 }
 const rim=group(bay,3.864,3.83,3.369);
 for(const s of sides)b(rim,slate,0,0,s*.862,1.77,.227,.072);
 b(rim,slate,-.862,0,0,.084,.227,1.693);
 for(let i=0;i<3;i++){
  const x=2.616+i*.099;
  pipe(bay,steel,[x,3.735,.246],[x,3.735,4.181],.034,9);
  for(const z of [.691,1.412,2.286,3.725])b(bay,slate,x,3.773,z,.086,.238,.052)
 }
 for(const x of [-3.634,1.888]){
  const vent=group(bay,x,3.824,3.37);
  b(vent,steel,0,0,0,1.36,.204,.531,.017);
  b(vent,black,0,-.103,0,1.261,.008,.436);
  for(let j=0;j<19;j++)b(vent,slate,-.592+j*.066,-.118,0,.029,.041,.423).rotation.z=.494;
  for(const s of sides)b(vent,alloy,0,-.108,s*.219,1.27,.022,.021)
 }
 // Operator cabinets, foot rail and cable ties visible underneath the console.
 b(bay,slate,0,.574,.643,5.673,.094,.084,.005);
 pipe(bay,steel,[-2.441,.183,.736],[2.442,.183,.736],.027,10);
 for(const x of [-2.911,-.65,.65,2.911]){
  const unit=group(bay,x,0,1.251);
  b(unit,trim,0,.366,0,.31,.649,.025);
  for(const y of [.196,.442,.598]){
   const h=y<.4?.313:.148;
   b(unit,grey,0,y,.017,.288,h,.017,.0009);
   b(unit,slate,0,y+.031,.036,.137,.041,.031,.0016);
   b(unit,black,0,y+.025,.053,.094,.016,.005);
   b(unit,alloy,0,y+.037,.057,.127,.011,.016);
   b(unit,ivory,0,y-.029,.028,.074,.021,.005)
  }
  b(unit,rubber,0,.028,-.081,.32,.045,.244);
  const s=Math.sign(x);
  for(let i=0;i<3;i++){
   const dx=i*.014;
   cable(unit,i===1?slate:rubber,.006,[[s*.212,.711,-.474],[s*(.203+dx),.569,-.473],[s*(.201+dx),.464,-.521],[s*(.255+dx),.411,-.574],[s*(.294+dx),.467,-.616],[s*.324,.602,-.634]])
  }
  b(unit,steel,s*.215,.54,-.492,.056,.019,.032)
 }
 // The biometric hand scanner occupies the space to the right of the console.
 // A clipped shift card with ruled log lines and a pencil at the empty seat.
 const pad=group(bay,-1.828,.825,1.163,-.139);
 b(pad,rubber,0,0,0,.237,.011,.312,.004);
 b(pad,ivory,0,.009,0,.219,.009,.294);
 b(pad,steel,0,.017,-.134,.109,.013,.035,.002);
 for(let i=0;i<12;i++){
  b(pad,grey,0,.0137,-.071+i*.018,.191,.0005,.001);
  if(i<7)b(pad,slate,-.042,.014,-.079+i*.018,.051+.013*(i%3),.0005,.003)
 }
 b(pad,slate,-.057,.014,-.102,.08,.001,.012);
 const pencil=group(pad,.073,.018,.032,.354);
 pipe(pencil,ochre,[0,0,-.079],[0,0,.074],.0042,6);
 pipe(pencil,alloy,[0,0,.063],[0,0,.073],.0044,7);
 pipe(pencil,red,[0,0,.073],[0,0,.078],.0044,7);
 return {update(s){
  const on=s.age>=0,locked=s.locked||0;
  ready.emissiveIntensity=s.lights===false?.27:.84;
  hold.emissiveIntensity=on&&s.step>=0?.88:.06;
  stop.emissiveIntensity=s.close>=0||s.lights===false?1.28:.07;
  for(let i=0;i<lamps.length;i++)lamps[i].emissiveIntensity=i<locked?1.36:i===s.step?.47+.24*Math.cos((s.t||0)*13):.04
 }}
}
