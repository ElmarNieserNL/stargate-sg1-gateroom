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
 material.map=material.emissiveMap=img; if(!clock)material.userData.kind=24;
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
  const c=document.createElement('canvas');c.width=512;c.height=64;
  const ctx=c.getContext('2d');
  ctx.fillStyle='#484a44';ctx.fillRect(0,0,512,64);
  ctx.fillStyle='#eeede0';ctx.font='bold 34px Arial';ctx.textAlign='center';
  ['NUM','CAPS','SCROLL'].forEach((a,i)=>ctx.fillText(a,86+i*170,44,154));
  const legends=mat(0xffffff,.01,.58);
  legends.map=new THREE.CanvasTexture(c);legends.map.colorSpace=THREE.SRGBColorSpace;
  bank={skin,recess,lamp,legends,profiles:new Map()};opsKeys.set(root,bank)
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
  // Shared master and distant board. A regular crown grid resolves a real
  // cylindrical scoop all the way to both lips, including the long keys.
  const buffer=()=>({p:[],n:[],u:[],i:[]});
  const coarse=buffer(),near=buffer(),worn=buffer();
  const width=1920,height=560;
  const c=document.createElement('canvas');c.width=width;c.height=height;
  const g=c.getContext('2d');g.fillStyle='#777468';g.fillRect(0,0,width,height);
  const seat=[];
  for(const {a,w,h,col,r} of keys){
   const mod=(a.length>1&&!a.startsWith('F')||a==='Esc'||col>19&&r<2||a==='+'||col>15&&col<19);
   const X=Math.round(col*80),Y=Math.round(r*80),W=w*80,H=h*80;
   const shift='1234567890-='.indexOf(a);
   const upper=r===1.58&&shift>=0&&col<15?'!@#$%^&*()_+'[shift]:'';
   g.fillStyle=mod?'#a29f93':'#d7d4ca';g.fillRect(X+1,Y+1,W-2,H-2);
   g.fillStyle=mod?'#b9b6aa':a===''||a==='Y'||a==='N'?'#ddd9c6':'#ece9dc';
   g.fillRect(X+6,Y+6,W-12,H-12);
   g.fillStyle='#161710';g.textAlign='left';g.textBaseline='top';
   if(upper){g.font='600 25px Arial';g.fillText(upper,X+17,Y+14)}
   if(col>19&&r>2&&a.length===1){
    const nav=['Ins','End','\u2193','PgDn','\u2190','','\u2192','Home','\u2191','PgUp'][+a]||'';
    g.font='600 19px Arial';g.fillText(nav,X+14,Y+H-29,W-26)
   }
   if((r===3.58&&([4.75,7.75].includes(col)||Math.abs(col-20.1)<.01)))seat.push([(col+w*.5-11.55)*pitch,r]);
   const two={Print:'SysRq',Pause:'Break',Num:'Lock',Scroll:'Lock'}[a];
   if(two){g.font='600 18px Arial';g.fillText(two,X+16,Y+43,W-31)}
   g.font='600 '+(a.length>1?(w>1?21:19):30)+'px Arial';
   if(col>15&&col<19&&r>=4){g.font='bold 43px Arial';g.fillText(a,X+18,Y+18,W-32)}
   else g.fillText(a,X+16,Y+(upper?40:two||col>19?15:21),W-31);
   const cx=(col+w*.5-11.55)*pitch;
   const cy=r===0?.057:.0175-(r+(h-1)*.5-1.58)*pitch;
   const A=w*pitch*.5-.00077,B=h*pitch*.5-.00085;
   const u=A-.00191,v=B-.00182,ang=(r-3)*-.042;
   const top=.0243+.00043*(r-3.1)*(r-3.1),space=a==='';
   // The front spacer is rolled outward in Y, all other crowns dish in X.
   const lift=(m,n)=>space?-.00105*(n/v)**2:.00078*(m/u)**2;
   function profile(high){
    const die=buffer(),{p,n:vn,u:st,i}=die;
    const V=(m,n,z,N,U,V)=>{p.push(m,n,z);vn.push(...N);st.push(U,V)};
    const tx=high?[-1,-.77,0,.77,1]:[-1,1],ty=high?[-1,-.74,.74,1]:[-1,1];
    if(space&&high)ty.splice(2,0,-.37,0,.37);
    const k=p.length/3,ix=tx.length,iy=ty.length;
    const border=[];
    for(let b=0;b<iy;b++)for(let d=0;d<ix;d++){
     let X=tx[d],Y=ty[b],corner=Math.abs(X*Y)===1&&high;
     let m=X*(u-(corner?.00051:0)),n=Y*(v-(corner?.00051:0));
     const normal=high?(space?[0,.0021*n/v/v-ang,1]:[-.00156*m/u/u,-ang,1]):[.19*X,.19*Y-ang,1];
     V(m,n,top+n*ang+lift(m,n),unit(normal),
       W*.5+(W*.5-8)*m/u,H*.5-(H*.5-8)*n/v);
     if(b&&d){let q=k+b*ix+d;i.push(q-ix-1,q-ix,q,q-ix-1,q,q-1)}
    }
    for(let d=0;d<ix;d++)border.push(d);
    for(let b=1;b<iy;b++)border.push(b*ix+ix-1);
    for(let d=ix-2;d>=0;d--)border.push((iy-1)*ix+d);
    for(let b=iy-2;b>0;b--)border.push(b*ix);
    const L=border.length;
    let last=border.map(j=>k+j);
    for(const rim of (high?[true,false]:[false])){
     const off=p.length/3;
     for(const j of border){
      const X=tx[j%ix],Y=ty[Math.floor(j/ix)],corner=Math.abs(X*Y)===1&&high;
      const m=X*(u-(corner?.00051:0)),n=Y*(v-(corner?.00051:0));
      const N=unit([Math.abs(X)===1?X:0,Math.abs(Y)===1?Y:0,rim?.42:.134]);
      V(m*(rim?1+.00056/u:A/u),n*(rim?1+.00056/v:B/v),
        rim?top+n*ang+lift(m,n)-.00057:.01338,N,3.8,3.8)
     }
     for(let j=0;j<L;j++){
      const l=(j+1)%L;i.push(off+j,off+l,last[l],off+j,last[l],last[j])
     }
     last=border.map((_,j)=>off+j)
    }
    return die
   }
   // Instance one mould per row, footprint and resolution. Fold the
   // translations and UV offsets into static batches for the room bake.
   function stamp(dst,high){
    const id=[r,w,h,high].join('/');
    if(!bank.profiles.has(id))bank.profiles.set(id,profile(high));
    const die=bank.profiles.get(id),offset=dst.p.length/3;
    for(let i=0;i<die.p.length;i+=3)dst.p.push(cx+die.p[i],cy+die.p[i+1],die.p[i+2]);
    for(let i=0;i<die.u.length;i+=2)dst.u.push((X+die.u[i])/width,1-(Y+die.u[i+1])/height);
    dst.n.push(...die.n);for(const j of die.i)dst.i.push(offset+j)
   }
   const burnished=['','Enter','Shift','Backspace','Y','N'].includes(a);
   stamp(burnished?worn:near,true);stamp(coarse,false)
  }
  const cap=mat(0xfffcf8,.01,.546);cap.userData.kind=20;
  cap.map=new THREE.CanvasTexture(c);cap.map.colorSpace=THREE.SRGBColorSpace;
  function geometry(o){return geom(o.p,o.n,o.u,o.i)}
  const polish=mat(0xfffcf8,.01,.439);polish.userData.kind=20;polish.map=cap.map;
  bank[+cozy]={cap,polish,keyCount:keys.length,shape:geometry(near),worn:geometry(worn),far:geometry(coarse),seat}
 }
 const {cap,polish,shape,worn,far,seat}=bank[+cozy],{skin,recess,lamp}=bank;
 const assembly=new Group();assembly.position.set(x,y,z);assembly.userData.product='keys';parent.add(assembly);
 const deck=new Group();deck.position.y=.0052;deck.rotation.x=-Math.PI*.5+.047;assembly.add(deck);
 b(deck,recess,0,0,.001,.464,.185,.002,.0008);
 b(deck,skin,0,0,.0036,.466,.19,.0046,.00085);
 b(deck,recess,0,0,.006,.4654,.1894,.001);
 b(deck,skin,0,0,.0098,.466,.19,.007,.0012);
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
 deck.add(new Mesh(geom([.149,.066,.01355,.223,.066,.01355,.223,.075,.01355,.149,.075,.01355],
   [0,0,1,0,0,1,0,0,1,0,0,1],[0,0,1,0,1,1,0,1],[0,1,2,0,2,3]),bank.legends));
 // Kick stands pivot down into the rear pockets. The lower contact pads
 // are parallel to the desk, independent of the keyboard's upward rake.
 for(const side of [-1,1]){
  const X=side*.178;
  b(deck,recess,X,.076,-.001,.045,.02,.0024,.00046);
  pipe(deck,skin,[X-.021,.078,-.002],[X+.021,.078,-.002],.0028,10);
  b(deck,skin,X,.074,-.0052,.035,.010,.0053,.0005);
  b(assembly,recess,X,.0008,-.074,.032,.0016,.011,.00031);
  b(assembly,recess,X,.00084,.079,.032,.00168,.013,.00039);
  for(const yy of [-.082,.074])pipe(deck,recess,[side*.216,yy,-.00075],[side*.216,yy,.0001],.0029,10);
  for(let j=0;j<3;j++)b(deck,skin,side*.226,.037-j*.035,.01365,.00079,.029,.00079,.00019)
 }
 // Inset oval product badge. Neutral lettering keeps the prop unbranded.
 const badge=new Group();deck.add(badge);badge.position.set(-.204,.079,.01335);badge.scale.x=1.84;
 pipe(badge,recess,[0,0,0],[0,0,.0008],.0078,24);
 pipe(badge,skin,[0,0,.0008],[0,0,.00115],.0068,24);
 for(let j=-2;j<=2;j++)b(badge,recess,0,j*.00165,.00129,.009-Math.abs(j)*.0009,.0007,.00029);
 b(deck,skin,0,-.084,.0136,.46,.012,.002,.00085);
 for(let i=0;i<3;i++)b(deck,recess,0,-.082-i*.00255,.01459,.441,.00041,.00025);
 // Six-millimetre rolled rear lip, parting line and end caps.
 b(deck,skin,0,.088,.0145,.459,.011,.0038,.00088);
 b(deck,recess,0,.083,.0138,.457,.00071,.00042);
 for(const [x,r] of seat){
  const n=-.0046,y=.0175-(r-1.58)*.01905;
  b(deck,skin,x,y+n,.0243+.00043*(r-3.1)**2+n*(r-3)*-.042+.00018,.0041,.00072,.0004,.00013)
 }
 const detail=new Mesh(shape,cap),used=new Mesh(worn,polish),distant=new Mesh(far,cap);
 detail.userData.propLOD=used.userData.propLOD='near';distant.userData.propLOD='far';
 deck.add(detail,used,distant);
}

// One continuous sheath with a transported cross-section. Short bend radii
// use quadratic turns, preserving the tangent at each connector.
function operatorLead(parent,m,path,r,n=7,smooth=true){
 const stations=[path[0]],P=[],N=[],U=[],I=[];
 for(let i=1;i<path.length-1;i++){
  const c=path[i];
  if(!smooth){stations.push(c);continue}
  const shoulder=p=>{
   const d=sub3(p,c),k=Math.min(.39,.024/Math.hypot(...d));
   return c.map((v,j)=>v+d[j]*k)
  };
  const a=shoulder(path[i-1]),b=shoulder(path[i+1]);
  for(let k=0;k<=3;k++){
   const u=k/3,t=1-u;
   stations.push(c.map((v,j)=>t*t*a[j]+2*u*t*v+u*u*b[j]))
  }
 }
 stations.push(path[path.length-1]);
 let up=[0,1,0];
 stations.forEach((c,j)=>{
  const d=unit(sub3(stations[Math.min(j+1,stations.length-1)],stations[Math.max(0,j-1)]));
  if(Math.abs(dot(d,up))>.995)up=Math.abs(d[0])<.9?[1,0,0]:[0,0,1];
  const x=unit(cross(up,d));up=cross(d,x);
  for(let i=0;i<n;i++){
   const a=i*2*Math.PI/n,v=x.map((q,k)=>q*Math.cos(a)+up[k]*Math.sin(a));
   P.push(...c.map((q,k)=>q+r*v[k]));N.push(...v);U.push(i/n,j/stations.length);
   const t=n*j+i,w=n*j+(i+1)%n;
   if(j)I.push(t-n,w-n,w,t-n,w,t)
  }
 });
 parent.add(new Mesh(geom(P,N,U,I),m))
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
 const atlas=document.createElement('canvas');atlas.width=1024;atlas.height=1536;
 const g=atlas.getContext('2d');g.fillStyle='#212424';g.fillRect(0,0,atlas.width,atlas.height);
 const ink=mat(0xe4e5e0,.025,.56,0xffffff,.095);
 ink.map=ink.emissiveMap=new THREE.CanvasTexture(atlas);ink.map.colorSpace=THREE.SRGBColorSpace;
 const labels=new Map();let col=0,row=0;
 function print(p,x,y,z,w,h,text,tone=0){
  const id=[text,tone].join('/'),N=Math.min(16,Math.max(1,Math.ceil(w/h)));
  if(!labels.has(id)){
   if(col+N>16){col=0;row++}
   if(row>=atlas.height/64)throw Error('Station legend sheet full');
   const [fg,bg]=[['#e3e1cf','#262d30'],['#292b2d','#c8c7b9'],['#292423','#dfaf76'],['#efecdf','#963126']][tone];
   const u=col*64,v=row*64,W=N*64;
   g.fillStyle=bg;g.fillRect(u,v,W,64);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
   g.font='bold 43px Arial';g.fillText(text,u+W/2,v+34,W-13);col+=N;
   labels.set(id,[(u+3)/1024,1-(v+61)/atlas.height,(u+W-3)/1024,1-(v+3)/atlas.height])
  }
  return sheet(p,ink,x,y,z,w,h,...labels.get(id))
 }
 // A bent sheet return on each side supports the inclined fascia. The
 // opening is larger than the tube. Side web vertices run around its YZ outline.
 const terminal46=group(bay,0,.819,.826);terminal46.userData.product='dial';
 const housing=group(terminal46);
 const panelCoat=mat(0xc5c6bf,.039,.517),orangeGel=mat(0xac490e,.04,.205,0xff6532,.44);
 panelCoat.userData.kind=20;ivory.userData.kind=20;light.userData.kind=20;alloy.userData.kind=22;
 b(housing,rubber,0,.006,.087,.522,.012,.563,.0012);
 b(housing,slate,0,.025,.085,.536,.026,.566,.0016);
 b(housing,light,0,.136,-.063,.526,.196,.248,.0019);
 b(housing,black,0,.234,-.057,.466,.002,.148);
 // The roof is combed out of one 3 mm folded panel. Deep baffles
 // under the openings keep the unmodelled CRT internals out of sight.
 for(const side of sides){
  b(housing,panelCoat,side*.24325,.248,-.057,.0425,.003,.123);
  b(housing,panelCoat,0,.248,-.057+side*.091,.529,.003,.059,.0006);
  b(housing,light,side*.262,.24025,-.061,.002,.0125,.239)
 }
 b(housing,light,0,.24025,-.185,.524,.0125,.002);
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
 // Punched top slots with turned-in edges and a pressed reinforcing rib.
 for(let i=0;i<41;i++){
  const x=(i-20)*.011;
  if(i<40)b(housing,panelCoat,x+.0055,.248,-.057,.007,.003,.123,.00028);
  b(housing,trim,x+.0017,.2445,-.057,.00064,.005,.123).rotation.z=.13
 
 }
 for(const side of sides){
  b(housing,alloy,side*.198,.251,.013,.082,.002,.003,.0004);
  for(const z of [-.145,.021])pipe(housing,steel,[side*.237,.249,z],[side*.237,.252,z],.005,8)
 }
 for(const side of sides)b(housing,alloy,side*.249,.251,-.063,.003,.002,.21);
 // The photographed SGC terminal has a single vertical key bank on the left,
 // a dark bottom rail and the seven tell-tales beneath, facing the operator.
 const head=group(terminal46,0,.208,.222);head.rotation.x=-.682;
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
  b(head,steel,x,-.171,.0301,.02,.009,.0014,.0005);
  b(head,lamps[i],x,-.171,.031,.017,.006,.004,.0008)
 }
 b(head,panelCoat,-.217,0,.018,.078,.329,.004,.0008);
 for(const [i,title] of ['DIAL','HOLD','RESET','ABORT'].entries()){
  const y=.128-i*.042;
  b(head,rubber,-.217,y,.0184,.039,.036,.0016,.0006);
  b(head,trim,-.217,y,.022,.037,.034,.007,.0008);
  b(head,alloy,-.217,y,.026,.034,.032,.005,.0008);
  b(head,black,-.217,y,.029,.031,.029,.003,.0004);
  b(head,[orangeGel,ready,red,stop][i],-.217,y,.032,.028,.026,.008,.00145);
  for(let k=-3;k<=3;k++)b(head,[orangeGel,ready,red,stop][i],-.217+k*.0034,y,.036,.00049,.021,.00048,.00011);
  for(let sign of sides)b(head,steel,-.217+sign*.0163,y,.029,.001,.025,.002,.00027);
  print(head,-.217,y-.0208,.0209,.034,.0068,title,1);
  if(i===3)for(const side of sides){
   b(head,steel,-.217+side*.021,y,.030,.0035,.032,.022,.0008);
   b(head,alloy,-.217+side*.021,y,.041,.0038,.029,.002,.00065)
  }
 }
 for(const side of sides)for(const y of [.156,-.024,-.135])screw(head,-.217+side*.031,y,.0204,.0026);
 // Four by three auxiliary keypad. Small visible ferrules clamp the panel.
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){
  const x=-.239+j*.022,y=-.058-i*.022;
  b(head,trim,x,y,.021,.0207,.0207,.004);
  b(head,light,x,y,.024,.018,.018,.005,.0007);
  b(head,ivory,x,y,.0265,.0168,.0168,.0027,.00065);
  print(head,x,y,.0281,.014,.0135,'123456789*0#'[i*3+j],1)
 }
 b(head,trim,-.217,-.159,.022,.074,.032,.009,.001);
 print(head,-.217,-.159,.0268,.061,.009,'INTERLOCK');
 const strip=group(terminal46,0,.055,.371);strip.rotation.x=-.085;
 b(strip,light,0,0,0,.52,.048,.037,.0016);
 b(strip,black,0,0,.019,.487,.044,.007,.0008);
 for(const k of sides)for(let i=0;i<5;i++){
  const x=k*(.064+i*.036);
  b(strip,steel,x,0,.024,.033,.026,.006,.0007);
  b(strip,trim,x,0,.027,.03,.023,.004,.0007);
  b(strip,[red,hold,orangeGel,ivory,ready][(i+(k>0?2:0))%5],x,0,.03,.024,.016,.007,.001);
  print(strip,x,0,.0338,.017,.0065,(k>0?['TX','RX','BUS','PWR','INT']:['AUX','LOC','CAM','SYS','ACK'])[i])
 }
 for(const k of sides)screw(strip,k*.234,0,.0228,.004);
 b(strip,steel,0,0,.026,.073,.021,.009,.001);
 print(strip,0,0,.0308,.068,.011,'S/C    01');
 for(const k of sides){
  // The key strip seats on a folded rail, with a lock at either end.
  b(strip,trim,k*.253,0,.019,.012,.044,.009,.0008);
  for(const t of sides)screw(strip,k*.253,t*.014,.0238,.0027);
  for(let i=0;i<5;i++){
   let x=k*(.064+i*.036);
   b(strip,black,x,.0113,.029,.028,.0014,.003,.00016);
   b(strip,alloy,x,-.0113,.029,.028,.0014,.003,.00016)
  }
 }
 operatorKeyboard(root,bay,0,.819,1.311,true);
 // Power and coax connectors emerge behind the terminal then dive through
 // a rubber grommet. Keep this loom inside the desk footprint.
 pipe(bay,rubber,[.062,.818,.458],[.062,.825,.458],.046,16);
 for(const side of sides){
  const x=side*.19;
  b(housing,trim,x,.122,-.189,.102,.049,.008,.001);
  pipe(housing,steel,[x,.122,-.19],[x,.122,-.211],.013,10);
  pipe(housing,rubber,[x,.122,-.209],[x,.122,-.239],.009,8);
  for(let j=0;j<4;j++)pipe(housing,trim,[x,.122,-.212-.005*j],[x,.122,-.215-.005*j],.0115-.00052*j,12);
  pipe(housing,alloy,[x,.122,-.194],[x,.122,-.201],.018,6);
  for(const t of sides){
   pipe(housing,alloy,[x+t*.037,.122,-.192],[x+t*.037,.122,-.195],.0038,12);
   pipe(housing,black,[x+t*.037,.122,-.195],[x+t*.037,.122,-.1956],.0018,6)
  }
  propLabel46(housing,side<0?'cable':'power',x,.086,-.191,.094,.011).rotation.y=Math.PI;
  operatorLead(housing,side<0?rubber:slate,[[x,.122,-.236],[x,.101,-.262],[x*.86,.062,-.292],[.062+.069*side,.026,-.34],[.062+.017*side,.02,-.369],[.062+.017*side,-.182,-.369]],.006,9)
 }
 b(housing,trim,0,.147,-.188,.192,.094,.002,.00066);
 propLabel46(housing,'serial',0,.148,-.1895,.183,.081).rotation.y=Math.PI;
 for(let sx of sides)for(let sy of sides){
  pipe(housing,steel,[sx*.116,.148+.049*sy,-.188],[sx*.116,.148+.049*sy,-.1904],.0042,12);
  b(housing,black,sx*.116,.148+.049*sy,-.1905,.0058,.001,.00055).rotation.z=.54
 }
 b(bay,black,.218,.835,1.219,.021,.012,.014,.0008);
 b(housing,trim,.266,.059,.191,.006,.035,.044,.001);
 pipe(housing,rubber,[.267,.059,.191],[.283,.059,.191],.006,10);
 operatorLead(bay,rubber,[[.218,.835,1.218],[.245,.835,1.209],[.297,.825,1.199],[.305,.823,1.18],[.312,.8225,1.145],[.312,.823,1.056],[.306,.878,1.017],[.28,.878,1.017]],.0032);
 // A die-cast weighted base and swan-neck mic next to the central reader.
 const foot=group(bay,.339,.819,.915);foot.userData.product="mic";
 pipe(foot,black,[0,.001,0],[0,.008,0],.044,24);
 pipe(foot,slate,[0,.008,0],[0,.024,0],.042,24);
 pipe(foot,black,[0,.024,0],[0,.027,0],.038,24);
 pipe(foot,alloy,[0,.027,0],[0,.047,0],.011,12);
 pipe(foot,alloy,[0,.027,0],[0,.029,0],.021,22);
 pipe(foot,trim,[0,.029,0],[0,.037,0],.015,6);
 for(let k=0;k<4;k++)pipe(foot,rubber,[0,.041+.0035*k,0],[0,.043+.0035*k,0],.0108-.00087*k,14);
 for(let s of sides){
  pipe(foot,steel,[s*.027,.026,0],[s*.027,.0285,0],.0034,12);
  b(foot,black,s*.027,.0286,0,.005,.0003,.0009).rotation.y=.53
 }
 for(let j=0;j<4;j++)pipe(foot,rubber,[0,.013,-.04-.0029*j],[0,.013,-.0418-.0029*j],.0063-j*.00058,10);
 const neck=[];
 for(let i=0;i<=24;i++){
   let t=i/24;
   neck.push([-.045*t*t,.038+.338*t-.104*t*t*t,.005*t+.146*t*t*t])
 }
 operatorLead(foot,rubber,neck,.0055,10,false);
 for(let j=1;j<24;j++){
    const c=neck[j],d=unit(sub3(neck[j+1],neck[j-1]));
    pipe(foot,slate,c,c.map((u,k)=>u+.0017*d[k]),.00585,10)
 }
 pipe(foot,alloy,[-.045,.272,.151],[-.048,.273,.165],.0094,16);
 pipe(foot,black,[-.048,.273,.165],[-.055,.278,.215],.0145,20);
 const capsule=group(foot,-.055,.278,.215,-.139);capsule.rotation.x=-.099;
 pipe(capsule,alloy,[0,0,-.004],[0,0,-.002],.0148,24);
 pipe(capsule,steel,[0,0,0],[0,0,.004],.013,24);
 pipe(capsule,rubber,[0,0,.004],[0,0,.0045],.0115,24);
 for(let j=-4;j<=4;j++)b(capsule,slate,0,j*.00235,.00465,
   2*Math.sqrt(.0115**2-(j*.00235)**2),.001,.00055);
 for(let j=-4;j<=4;j++)b(capsule,alloy,j*.00235,0,.00494,.00037,2*Math.sqrt(.0115**2-(j*.00235)**2),.00039);
 for(let j=0;j<12;j++){
  const rib=group(capsule);rib.rotation.z=j*Math.PI/6;
  b(rib,slate,0,.01445,-.012,.002,.001,.012)
 }
 operatorLead(foot,rubber,[[0,.013,-.04],[0,.008,-.064],[.007,.004,-.124],[-.039,.004,-.255],[-.104,.004,-.314],[-.252,.004,-.405],[-.271,.008,-.452],[-.271,-.06,-.452]],.0032);
 // Clock and bracket above the plotting glass, looking back from the window.
 const clock=group(bay,2.246,2.999,4.563,pi);
 for(const k of sides){
  b(clock,steel,k*.438,.437,-.094,.036,.89,.059);
  b(clock,alloy,k*.428,0,-.037,.121,.087,.193,.007)
 }
 b(clock,slate,0,0,0,.88,.267,.148,.003);
 for(const k of sides){
  b(clock,rubber,k*.439,0,0,.004,.231,.128);
  b(clock,slate,k*.443,0,0,.005,.228,.124,.001);
  for(let j=0;j<7;j++)b(clock,black,k*.446,-.042+.014*j,0,.002,.005,.088);
  for(const t of sides)pipe(clock,alloy,[k*.436,.182,t*.025],[k*.464,.182,t*.025],.009,6);
  b(clock,alloy,k*.289,.131,0,.104,.012,.116,.001);
 }
 operatorLead(clock,rubber,[[.359,.076,-.073],[.361,.115,-.14],[.389,.132,-.166],[.421,.187,-.16],[.422,.37,-.163],[.421,.49,-.16]],.007,8);
 b(clock,trim,0,0,.077,.839,.238,.027,.002);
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
  for(const s of sides){
    b(wall,steel,x+s*.438,.173,.032,.029,.035,.02);
    b(wall,trim,x+s*.471,.68,.022,.005,.998,.006);
    b(wall,grey,x+s*.476,.68,.025,.004,1.016,.008);
    b(wall,slate,x,.68+s*.505,.022,.941,.005,.005);
    const y=.68+s*.332;
    b(wall,steel,x-.446,y,.025,.059,.079,.005);
    pipe(wall,alloy,[x-.451,y-.046,.032],[x-.451,y+.046,.032],.0104,10);
    for(const u of sides)pipe(wall,trim,[x-.451,y+.019*u,.032],[x-.451,y+.024*u,.032],.0107,10);
    screw(wall,x-.428,y,.028,.0046)
  }
  pipe(wall,trim,[x+.398,.75,.019],[x+.398,.75,.03],.031,16);
  pipe(wall,alloy,[x+.398,.75,.03],[x+.398,.75,.036],.024,16);
  b(wall,black,x+.398,.75,.0367,.005,.027,.002).rotation.z=j<2?.13:-.13;
  print(wall,x-.357,1.097,.021,.129,.037,'AC '+(j+1),1);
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
 b(panel,slate,0,0,0,.638,.825,.138,.003);
 b(panel,trim,0,0,.07,.61,.794,.011,.001);
 b(panel,grey,0,0,.079,.602,.783,.027,.002);
 for(const y of [-.268,.268]){
   pipe(panel,steel,[-.302,y-.046,.089],[-.302,y+.046,.089],.009,10);
   for(const k of sides)b(panel,alloy,-.298,y+k*.028,.089,.036,.03,.004,.00075)
 }
 pipe(panel,alloy,[.284,.081,.09],[.284,.081,.106],.012,18);
 b(panel,black,.284,.081,.106,.002,.013,.001);
 b(panel,trim,0,.019,.094,.431,.474,.008);
 for(const s of sides){
  for(let i=0;i<6;i++){
   const y=.21-i*.076;
   b(panel,steel,s*.106,y,.101,.198,.064,.014);
   b(panel,black,s*.066,y,.117,.045,.052,.027);
   const trip=i===4&&s>0;
   const lever=group(panel,s*.066,y,.132);lever.rotation.x=trip?-.49:.49;
   b(panel,slate,s*.066,y,.131,.036,.049,.004,.0005);
   pipe(panel,steel,[s*.066-.021,y,.133],[s*.066+.021,y,.133],.0058,9);
   b(lever,black,0,0,.009,.019,.012,.021,.001);
   b(lever,trip?red:ivory,0,0,.022,.035,.019,.009,.0012);
   for(const a of [-1,0,1])b(lever,trip?red:ivory,0,a*.0039,.0265,.023,.0012,.0014);
   b(panel,ivory,s*.151,y,.11,.08,.026,.005);
   const name=(s<0?['01  RACK A','03  COMMS','05  CRT','07  DESK','09  AUX','11  RELAY']:['02  RACK B','04  LIGHT','06  RADIO','08  FAN','10  SPARE','12  CLOCK'])[i];
   print(panel,s*.151,y,.1128,.076,.022,name,1);
   screw(panel,s*.023,y,.108,.0041)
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
  for(const s of sides){
    b(post,steel,s*.12,1.696,.031,.009,.296,.009,.00072);
    b(post,alloy,0,1.696+s*.149,.03,.241,.006,.007);
    b(post,alloy,0,1.586+s*.009,.036,.096,.003,.008,.00047);
    for(const t of sides)screw(post,s*.099,1.696+t*.132,.028,.0056)
  }
  for(let i=-5;i<=5;i++)b(post,ready,i*.007,1.586,.0417,.001,.012,.0009);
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
 b(access,steel,0,.866,0,.551,.23,.033,.002);
 for(const side of sides){
  const x=.21*side;
  b(access,alloy,x,.949,-.02,.037,.155,.006,.001);
  pipe(access,steel,[x-.023,1.009,0],[x+.023,1.009,0],.026,14);
  b(access,alloy,x,.982,.022,.037,.058,.006,.0007);
  for(const y of [.89,.956])screw(access,x,y,y<.9?.017:.026,.0057);
  for(const j of sides)for(const k of sides)pipe(access,alloy,[side*.659+j*.042,.048,k*.042],[side*.659+j*.042,.055,k*.042],.009,6)
 }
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
   b(race,slate,x,.22,s*.137,.127,.027,.059);
   for(const k of sides)pipe(race,alloy,[x+k*.041,.207,s*.137],[x+k*.041,.195,s*.137],.009,6);
   pipe(race,alloy,[x,.005,s*.142],[x,.005,s*.164],.009,6)
  }
  for(let j=0;j<4;j++){
    const z=(j-1.5)*.064;
    pipe(race,trim,[x-.025,.008,z],[x+.025,.008,z],.027,12);
    pipe(race,alloy,[x-.013,.008,z],[x+.013,.008,z],.029,12)
  }
  b(race,alloy,x,-.023,0,.046,.008,.256);
  b(race,steel,x,.04,0,.046,.008,.256)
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
  b(vent,steel,0,0,0,1.36,.204,.531,.002);
  b(vent,black,0,-.103,0,1.261,.008,.436);
  for(let j=0;j<19;j++)b(vent,slate,-.592+j*.066,-.118,0,.029,.041,.423).rotation.z=.494;
  for(const s of sides){
    b(vent,alloy,0,-.108,s*.219,1.27,.022,.021);
    b(vent,alloy,s*.631,-.108,0,.022,.022,.43);
    b(vent,trim,0,-.106,s*.237,1.286,.006,.005);
    for(const x of [-.577,0,.577]){
      pipe(vent,steel,[x,-.118,s*.219],[x,-.123,s*.219],.009,12);
      b(vent,trim,x,-.1234,s*.219,.012,.001,.002).rotation.y=.67
    }
  }
  for(let i=-17;i<=17;i++)b(vent,steel,0,-.1087,i*.0118,1.242,.003,.00135);
  for(let i=-15;i<=15;i++)b(vent,steel,i*.04,-.1085,0,.0014,.0025,.414)
 }
 // Operator cabinets, foot rail and cable ties visible underneath the console.
 for(const [a,d] of [[-2.7505,-.8105],[-.4895,.4895],[.8105,2.7505]]){
  b(bay,slate,(a+d)/2,.574,.643,d-a,.094,.084,.002);
  pipe(bay,steel,[a,.183,.736],[d,.183,.736],.027,16);
  for(const s of sides){
   const x=s>0?a:d;
   b(bay,steel,x+s*.005,.574,.643,.009,.127,.107,.002);
   pipe(bay,trim,[x,.183,.736],[x+s*.008,.183,.736],.053,18);
   pipe(bay,alloy,[x+s*.008,.183,.736],[x+s*.019,.183,.736],.035,16);
   for(const t of sides)for(const r of sides){
    pipe(bay,alloy,[x+s*.009,.574+t*.052,.643+r*.043],[x+s*.013,.574+t*.052,.643+r*.043],.005,6);
    pipe(bay,steel,[x+s*.008,.183+t*.03,.736+r*.03],[x+s*.013,.183+t*.03,.736+r*.03],.005,6)
   }
  }
 }
 for(const x of [-2.911,-.65,.65,2.911]){
  const unit=group(bay,x,0,1.251);
  // Three independently folded skins per pedestal. Four strips leave an
  // open rectangle for the pull cup, with its back recessed by 13 mm.
  b(unit,trim,0,.372,0,.313,.638,.021);
  for(const s of sides)b(unit,grey,s*.154,.368,.011,.008,.648,.012,.0008);
  for(const y of [.205,.442,.598]){
   const h=y<.4?.307:.148,Y=y+(y<.4?.085:.027);
   const upper=y+h*.5,lower=y-h*.5;
   b(unit,grey,0,(lower+Y-.021)*.5,.018,.293,Y-.021-lower,.017,.0009);
   b(unit,grey,0,(upper+Y+.021)*.5,.018,.293,upper-Y-.021,.017,.0009);
   b(unit,black,0,Y,.011,.143,.044,.002);
   for(const k of sides){
    b(unit,grey,k*.10775,Y,.018,.0775,.042,.017);
    b(unit,slate,k*.069,Y,.02,.004,.046,.017,.001);
    b(unit,slate,0,Y+k*.021,.021,.143,.004,.018,.0007);
    screw(unit,k*.062,Y,.012,.0027);
    b(unit,alloy,k*.042,Y-.064,.029,.003,.026,.004)
   }
   b(unit,steel,0,Y+.012,.029,.132,.013,.008,.001);
   b(unit,alloy,0,Y+.008,.034,.131,.006,.003,.0008);
   b(unit,slate,0,Y-.015,.019,.136,.003,.016,.0005).rotation.x=.38;
   b(unit,steel,0,Y-.064,.027,.088,.028,.004,.001);
   b(unit,ivory,0,Y-.064,.029,.081,.021,.001);
   print(unit,0,Y-.064,.0297,.075,.016,y<.4?'REPORTS':y<.5?'LOG BOOK':'STATION',1)
  }
  pipe(unit,trim,[.11,.622,.025],[.11,.622,.029],.015,16);
  pipe(unit,alloy,[.11,.622,.029],[.11,.622,.032],.013,16);
  pipe(unit,slate,[.11,.622,.032],[.11,.622,.033],.009,14);
  pipe(unit,alloy,[.11,.622,.033],[.11,.622,.034],.008,14);
  b(unit,black,.11,.622,.0347,.003,.011,.0015);
  b(unit,black,.111,.62,.0347,.005,.003,.0016);
  b(unit,trim,0,.037,-.081,.32,.022,.21);
  const s=Math.sign(x);
  for(let i=0;i<3;i++){
   const dx=i*.014;
   cable(unit,i===1?slate:rubber,.006,[[s*.212,.711,-.474],[s*(.203+dx),.569,-.473],[s*(.201+dx),.464,-.521],[s*(.255+dx),.411,-.574],[s*(.294+dx),.467,-.616],[s*.324,.602,-.634]])
  }
  b(unit,steel,s*.215,.54,-.492,.056,.019,.032)
 }
 // A clipped shift card with ruled log lines and a pencil at the empty seat.
 const pad=group(bay,-1.828,.8245,1.163,-.139);
 b(pad,rubber,0,0,0,.237,.011,.312,.0015);
 for(let j=0;j<4;j++)b(pad,ivory,(j%2-.5)*.00074,.006395+j*.00177,-j*.00018,.219,.00176,.294,.00011);
 const page=document.createElement('canvas');page.width=480;page.height=640;
 const records=page.getContext('2d');
 records.fillStyle='#eee9da';records.fillRect(0,0,480,640);
 records.fillStyle='#303638';records.font='bold 22px Arial';records.fillText('WATCH   /   SERVICE LOG',32,108);
 records.font='bold 17px Arial';records.fillText('CC-28',390,108);
 records.fillRect(31,119,418,4);
 for(let i=0;i<=12;i++)records.fillRect(31,156+i*33,418,1.3);
 for(const x of [31,115,355,449])records.fillRect(x,156,1.3,396);
 records.font='bold 15px Arial';
 for(const [x,a] of [[43,'HOUR'],[128,'STATION'],[364,'STATUS']])records.fillText(a,x,147);
 records.fillStyle='#254568';records.font='italic 19px Arial';
 ['MONITOR  4','IRIS  RELAY','VOICE  PATCH','RECORDER','ALARM  TEST','CAM  2','RECEIVER  B'].forEach((a,i)=>{
  const y=178+i*33;
  records.fillText('0'+(3+i)+'00',43,y);records.fillText(a,128,y);records.fillText('OK',381,y)
 });
 records.fillStyle='#454a47';records.font='14px Arial';records.fillText('LEVEL   28    /    OPERATIONS',32,594);
 const stock=mat(0xfffcf4,.008,.78);stock.userData.kind=26;
 stock.map=new THREE.CanvasTexture(page);stock.map.colorSpace=THREE.SRGBColorSpace;
 sheet(pad,stock,0,.01285,0,.219,.294).rotation.x=-pi/2;
 b(pad,steel,0,.0145,-.137,.109,.003,.026,.0008);
 pipe(pad,alloy,[-.049,.021,-.131],[.049,.021,-.131],.0031,14);
 b(pad,steel,0,.019,-.119,.094,.0018,.024,.0005).rotation.x=.296;
 b(pad,alloy,0,.0149,-.107,.097,.0032,.005,.00055);
 b(pad,slate,0,.0224,-.14,.056,.0016,.021,.00045).rotation.x=.12;
 for(const s of sides){
  b(pad,rubber,s*.041,.0148,-.107,.012,.0039,.006,.0006);
  b(pad,steel,s*.043,.018,-.131,.004,.011,.012,.0007);
  pipe(pad,alloy,[s*.042,.015,-.143],[s*.042,.017,-.143],.0031,10);
  b(pad,slate,s*.042,.0172,-.143,.004,.0005,.00075).rotation.y=.19;
  // Torsion spring around the hinge pin, hooked ends bear on the jaws.
  const wind=[];
  for(let i=0;i<=44;i++){
   const a=i/44*pi*10;
   wind.push([s*(.011+i/44*.012),.021+.0044*Math.cos(a),-.131+.0044*Math.sin(a)])
  }
  wind.unshift([.011*s,.016,-.143]);wind.push([.026*s,.019,-.118]);
  operatorLead(pad,slate,wind,.00085,6,false)
 }
 const pencil=group(pad,.073,.01687,.032,.354);
 // Sharpened wood, flat lacquered facets, graphite point, rolled ferrule.
 const V=[],N=[];
 for(let i=0;i<6;i++){
   const a=i*pi/3,A=a+pi/3;
   const pt=(t,r,z)=>[Math.cos(t)*r,Math.sin(t)*r,z];
   for(const [z0,r0,z1,r1] of [[-.0825,.00015,-.08,.001],[-.08,.001,-.069,.0042],[-.069,.0042,.063,.0042]]){
     const norm=unit([Math.cos(a+pi/6),Math.sin(a+pi/6),(r0-r1)*.866/(z1-z0)]);
     for(const p of [pt(a,r0,z0),pt(A,r0,z0),pt(A,r1,z1),pt(a,r1,z1)]){
       V.push(...p);N.push(...norm)
     }
   }
 }
 for(const [j,m] of [black,ivory,ochre].entries()){
   const pos=[],nrm=[],uv=[],idx=[];
   for(let i=0;i<6;i++){
     const a=12*i+4*j,k=i*4;
     pos.push(...V.slice(a*3,(a+4)*3));nrm.push(...N.slice(a*3,(a+4)*3));
     uv.push(0,0,1,0,1,1,0,1);idx.push(k,k+1,k+2,k,k+2,k+3)
   }
   pencil.add(new Mesh(geom(pos,nrm,uv,idx),m))
 }
 pipe(pencil,alloy,[0,0,.0629],[0,0,.073],.00424,16);
 for(const z of [.0632,.0644,.0708,.072])
   pipe(pencil,steel,[0,0,z],[0,0,z+.00052],.00447,16);
 pipe(pencil,red,[0,0,.073],[0,0,.078],.0041,14);
 return {update(s){
  const on=s.age>=0,locked=s.locked||0;
  ready.emissiveIntensity=s.lights===false?.27:.84;
  hold.emissiveIntensity=on&&s.step>=0?.88:.06;
  stop.emissiveIntensity=s.close>=0||s.lights===false?1.28:.07;
  for(let i=0;i<lamps.length;i++)lamps[i].emissiveIntensity=i<locked?1.36:i===s.step?.47+.24*Math.cos((s.t||0)*13):.04
 }}
}
