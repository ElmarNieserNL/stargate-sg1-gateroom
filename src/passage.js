'use strict';
// L28 west service passage. Model coordinates in metres, +Y up, +Z to operations.
// All equipment is built locally. The two functioning blast thresholds are in the door module.
function makePassage(root) {
 const pi=Math.PI, turn=pi/2, sides=[-1,1], lift=1.068, obstacles=[];
 function group(p,x=0,y=0,z=0,angle=0) {
  const g=new Group();g.position.set(x,y,z);g.rotation.y=angle;p.add(g);return g
 }
 const hall=group(root);hall.name='28 W  /  Transit and switch room';
 function finish(c,m=.15,r=.54,kind=2,e=0,power=0){
  const v=mat(c,m,r,e,power);v.userData.kind=kind;v.userData.passage=true;return v
 }
 const concrete=finish(0xa69e93,.01,.79,1), form=finish(0x989087,.014,.84,1),
  arch=finish(0x8e8a7f,.035,.78,1), pavement=finish(0xbfb8ab,.025,.401,5),
  metal=finish(0x667074,.62,.44,8), dark=finish(0x333a3d,.43,.58,8),
  rubber=finish(0x181d1e,.01,.77,14), edge=finish(0xb3bab6,.72,.30,8),
  grille=finish(0x787c77,.5,.5,6), cream=finish(0xd2cfc0,.11,.44),
  slate=finish(0x566064,.19,.50), sage=finish(0x818982,.19,.56),
  mustard=finish(0xe4b240,.19,.49), red=finish(0x8e3832,.093,.43),
  green=finish(0x39725e,.094,.415), blue=finish(0x3f536b,.081,.498), brass=finish(0xb69b62,.64,.34,13),
  diffuser=finish(0xd9e2dd,.06,.36,0,0xfff6f1,1.08),tube=finish(0xeaf0e8,.06,.35,0,0xf7faff,3.04),
  beacon=finish(0xe5472c,.06,.23,0,0xff2605,1.3),amber=finish(0xffcb71,.08,.23,0,0xffb952,1.55),
  signal=finish(0x70c690,.08,.23,0,0x68ff89,.84),print=finish(0xffffff,.07,.53,0);
 const box=b,line=pipe;
 function bolt(p,x,y,z,r=.012,m=edge){line(p,m,[x,y,z-.003],[x,y,z+.009],r,6)}
 // Sweep the sections through every bend. Shared rings keep the rail and valve
 // rims continuous under grazing light, including the seam of a closed loop.
 function conduit(p,m,points,r=.012,n=8){
  const closed=Math.hypot(...sub3(points[0],points[points.length-1]))<1e-6;
  const count=points.length-(closed?1:0),pos=[],normals=[],uv=[],ix=[];
  let axis=0,span=Infinity;
  for(let k=0;k<3;k++){
   const v=points.map(a=>a[k]),range=Math.max(...v)-Math.min(...v);
   if(range<span){span=range;axis=k}
  }
  const pole=[0,0,0];pole[axis]=1;
  for(let i=0;i<count;i++){
   const a=points[i],prev=unit(sub3(a,points[(i+count-1)%count])),next=unit(sub3(points[(i+1)%count],a));
   const tangent=!closed&&i===0?next:!closed&&i===count-1?prev:unit(prev.map((q,k)=>q+next[k]));
   const u=unit(cross(pole,tangent)),v=cross(tangent,u);
   for(let j=0;j<n;j++){
    const phi=2*pi*j/n;
    for(let k=0;k<3;k++){
     const d=u[k]*Math.cos(phi)+v[k]*Math.sin(phi);
     pos.push(a[k]+r*d);normals.push(d)
    }
    uv.push(j/n,i/count);
    if(closed||i+1<count){
     const a=i*n,b=(i+1)%count*n,q=(j+1)%n;
     ix.push(a+j,a+q,b+j,a+q,b+q,b+j)
    }
   }
  }
  p.add(new Mesh(geom(pos,normals,uv,ix),m))
 }
 function loop(p,m,x,y,z,R,r,N=14){
  const points=[];
  for(let i=0;i<=N;i++)points.push([x+R*Math.cos(2*pi*i/N),y+R*Math.sin(2*pi*i/N),z]);
  conduit(p,m,points,r,5)
 }
 function wheel(p,x,y,z,R=.135){
   const h=group(p,x,y,z);
   line(h,dark,[0,0,-.119],[0,0,.026],R*.14,8);
   line(h,red,[0,0,-.019],[0,0,.015],R*.25,10);
   loop(h,red,0,0,0,R,.012,28);
   for(let i=0;i<5;i++){
    const a=2*pi*i/5;line(h,red,[0,0,-.008],[Math.cos(a)*R,Math.sin(a)*R,0],.009,6)
   }
   line(h,edge,[0,0,.014],[0,0,.021],.019,12);
   bolt(h,0,0,.02,.014,brass);
   line(h,dark,[0,0,.029],[0,0,.033],.007,8)
 }
 // One fixed sRGB atlas. Text is laid out at print resolution, inset past the gutters.
 const sheet=document.createElement('canvas');sheet.width=sheet.height=1536;
 const ink=sheet.getContext('2d'),cells={};let cursor=0;
 const paint=(x,y,w,h,t)=>{ink.fillStyle=t;ink.fillRect(x,y,w,h)};
 const text=(s,y,size,color='#e7e5d7',x=192,width=344)=>{
  ink.textAlign='center';ink.textBaseline='middle';ink.font='900 '+size+'px Arial, sans-serif';
  ink.fillStyle=color;ink.fillText(s,x,y,width)
 };
 const circle=(x,y,r,c)=>{ink.beginPath();ink.arc(x,y,r,0,pi*2);ink.fillStyle=c;ink.fill()};
 const tag=(id,fn)=>{
  const x=cursor%4*384,y=Math.floor(cursor/4)*192;cursor++;cells[id]=[x,y];
  ink.save();ink.translate(x,y);ink.beginPath();ink.rect(0,0,384,192);ink.clip();fn();
  // Enamel chips collect at the folded edges of a notice. Fixed seed for stills.
  if(!['dial','panel','ticket','controls'].includes(id)){
   let seed=cursor*11;
   const next=()=>((seed=seed*16807%2147483647)/2147483647);
   for(let i=0;i<165;i++){
    const u=i<91?next()*384:(i%2?7:365)+next()*12;
    paint(u,next()*192,.7+next()*3,.7+next()**5*13,i%3?'#131a1b32':'#efe6cb50')
   }
  }
  ink.restore()
 };
 function sign(id,caption,detail,c='#243842',band='#d7d9cf'){
  tag(id,()=>{
   paint(0,0,384,192,c);paint(11,10,362,172,band);paint(14,13,356,166,c);
   paint(14,13,356,45,band);text(detail,36,28,c);
   text(caption,115,74,band,192,317);
   for(const x of [22,362])for(const y of [23,169]){circle(x,y,5,'#2e3434');circle(x-1,y-1,3,'#cccac0')}
  })
 }
 sign('turn','◀  CONTROL','28  •  OPERATIONS','#18443f');
 sign('back','GATE ROOM  ▶','28  •  EMBARKATION','#61292a');
 sign('gate','GATE ROOM  ▶','C-1  /  EMBARKATION','#61292a');
 sign('ops','CONTROL ROOM','28  /  OPERATIONS','#18443f');
 sign('lift','ELEVATOR  2','ACCESS     •     SERVICE','#243854');
 sign('medical','MEDICAL','C  /  ACCESS CORRIDOR');
 sign('out','OUT OF SERVICE','MAINTENANCE  •  28-E2','#292b28','#f7c745');
 sign('access','RESTRICTED','SECURITY   /   CLEARANCE','#6c2523','#ede6cf');
 sign('elec','480  VOLTS','⚡    DANGER    ⚡','#291f1b','#efc03b');
 sign('pump','CONDENSATE','V-23   /   RETURN','#244d47');
 sign('hydrant','FIRE','EXTINGUISHER','#94221e','#fff4dc');
 sign('fan','EXTRACT  03','VENTILATION   •   28-W');
 sign('stairs','WATCH  STEP','CAUTION','#292821','#eeb646');
 sign('alpha','A-2','LEVEL  28','#2b3538');
 sign('call','EMERGENCY','LINE   •   401','#8d2421');
 sign('tag','E-1   /   28','DISTRIBUTION PANEL');
 sign('N2','N₂    ▶','COMPRESSED GAS','#263d56');
 sign('air','AIR    ◀','SERVICE','#19524c');
 sign('sprinkler','FIRE  MAIN','VALVE   •   08','#842820');
 sign('clock','28','LEVEL','#2a3235');
 tag('hazard',()=>{
  paint(0,0,384,192,'#dea923');
  for(let i=-192;i<576;i+=112){ink.fillStyle='#212424';ink.beginPath();ink.moveTo(i,0);ink.lineTo(i+56,0);ink.lineTo(i-98,192);ink.lineTo(i-154,192);ink.closePath();ink.fill()}
 });
 tag('bands',()=>{
  paint(0,0,384,192,'#202321');
  for(let i=-100;i<470;i+=42){ink.fillStyle='#d5a223';ink.beginPath();ink.moveTo(i,0);ink.lineTo(i+20,0);ink.lineTo(i-18,192);ink.lineTo(i-38,192);ink.fill()}
 });
 tag('dial',()=>{
  paint(0,0,384,192,'#262725');circle(192,96,88,'#e1dfc8');
  for(let i=0;i<=40;i++){
   const a=pi*(.79+1.42*i/40);
   ink.beginPath();ink.moveTo(192+Math.cos(a)*78,96+Math.sin(a)*78);
   const r=i%5?73:65;ink.lineTo(192+Math.cos(a)*r,96+Math.sin(a)*r);
   ink.strokeStyle=i>32?'#b3362e':'#232725';ink.lineWidth=i%5?1:3;ink.stroke();
   if(i%5===0)text(i*4,96+Math.sin(a)*54,12,'#272927',192+Math.cos(a)*53)
  }
  text('psi',124,14,'#323632');circle(192,96,9,'#171b19');
  text('316 SS',141,7,'#42443f');
 });
 // A single face for both dials frees a cell for the escutcheon and the twelve keys.
 tag('controls',()=>{
  paint(0,0,384,192,'#272c2a');
  for(const s of [-1,1]){
   const y=96+s*59;
   text(s<0?'I   ON':'O  OFF',y,24,'#ede7d3',141,77);
   ink.beginPath();ink.arc(96,96,66,pi-.74,pi+.74);
   ink.strokeStyle='#c5beaa';ink.lineWidth=3;ink.stroke();
   paint(27,y-6,32,12,s<0?'#ab5837':'#6dada0');
  }
  for(let i=0;i<12;i++){
   const x=216+i%3*48,y=24+Math.floor(i/3)*48;
   paint(x-24,y-24,48,48,'#d7d4be');text('123456789*0#'[i],y,32,'#222625',x,39)
  }
 });
 function controlMark(p,key,x,y,z,w,h){
  const [a,d]=cells.controls;
  const left=key<0?0:192+key%3*48,top=key<0?0:Math.floor(key/3)*48,size=key<0?192:48;
  const l=(a+left+2)/1536,r=(a+left+size-2)/1536,u=1-(d+top+2)/1536,v=1-(d+top+size-2)/1536;
  const o=new Mesh(geom([-w/2,-h/2,0,w/2,-h/2,0,w/2,h/2,0,-w/2,h/2,0],
   [0,0,1,0,0,1,0,0,1,0,0,1],[l,v,r,v,r,u,l,u],[0,1,2,0,2,3]),print);
  o.position.set(x,y,z);p.add(o)
 }
 let localLegends;
 function equipmentLabel(...args){
  const o=propLabel46(...args);
  if(!localLegends){
   localLegends=o.material.clone();localLegends.userData.passage=true
  }
  o.material=localLegends;return o
 }
 tag('ticket',()=>{
  paint(0,0,384,192,'#dcd3b3');text('USAF   /   INSPECTION',28,25,'#232c2e');
  for(let j=0;j<6;j++)paint(22,51+22*j,340,2,'#645f54');
  for(let j=0;j<4;j++)paint(24+111*j,52,2,110,'#645f54');
  for(let j=0;j<4;j++){text('0'+(j+4)+' / 01',63+22*j,15,'#2f424a',79);text('PASS',63+22*j,15,'#174559',184);text('JL',63+22*j,15,'#174559',293)}
 });
 tag('panel',()=>{
  paint(0,0,384,192,'#25272a');
  for(let y=0;y<4;y++)for(let x=0;x<8;x++){
    paint(14+45*x,10+43*y,39,36,'#464944');paint(21+45*x,13+43*y,26,13,'#c7c1af');
    text((y*8+x+1).toString().padStart(2,'0'),20+43*y,11,'#292926',35+45*x);
    paint(23+45*x,29+43*y,19,10,(x+y)%11===0?'#ab452a':'#171a18');
  }
 });
 tag('warning',()=>{
  paint(0,0,384,192,'#dcd7ce');paint(9,8,366,86,'#95382b');text('DANGER',54,72);
  text('HIGH VOLTAGE',125,35,'#201e1c');text('KEEP COVER CLOSED',167,29,'#201e1c')
 });
 for(const number of ['2','8'])tag('well'+number,()=>{
  paint(0,0,384,192,'#485963');text(number,99,172,'#bdbbab',192,172)
 });
 tag('trim',()=>{
  paint(0,0,384,192,'#d5a528');
  for(let i=-128;i<576;i+=128){ink.fillStyle='#212424';ink.beginPath();ink.moveTo(i,0);ink.lineTo(i+64,0);ink.lineTo(i+9,192);ink.lineTo(i-55,192);ink.fill()}
 });

 tag('headStrip',()=>{
  paint(0,0,384,192,'#d7a327');
  for(let i=-77;i<461;i+=77){ink.fillStyle='#212424';ink.beginPath();ink.moveTo(i,0);ink.lineTo(i+38.5,0);ink.lineTo(i+6,192);ink.lineTo(i-32.5,192);ink.fill()}
 });
 if(cursor>32)throw Error('Transit atlas overflow');
 print.map=new THREE.CanvasTexture(sheet);print.map.colorSpace=THREE.SRGBColorSpace;
 function label(p,id,x,y,z,w,h,angle=0){
  const [a,d]=cells[id],l=(a+5)/1536,r=(a+379)/1536,u=1-(d+5)/1536,v=1-(d+187)/1536;
  const X=w*.5,Y=h*.5;
  const card=new Mesh(geom([-X,-Y,0,X,-Y,0,X,Y,0,-X,Y,0],[0,0,1,0,0,1,0,0,1,0,0,1],[l,v,r,v,r,u,l,u],[0,1,2,0,2,3]),print);
  card.rotation.y=angle;card.position.set(x,y,z);p.add(card);return card
 }
 function plate(p,id,x,y,z,w,h){
  box(p,dark,x,y,z+.012,w+.016,h+.016,.027,.001);
  return label(p,id,x,y,z+.027,w,h)
 }
 function overhead(p,id,y,w,h,reverse=false){
  const a=reverse?group(p,0,0,0,pi):p;
  for(const s of sides){
   box(a,metal,s*w*.415,(y+h*.5+2.945)*.5,.099,.022,2.95-y-h*.5,.033);
   box(a,edge,s*w*.415,2.907,.113,.063,.071,.019,.004);
   bolt(a,s*w*.415,2.907,.123,.011)
  }
  box(a,metal,0,y,.072,w-.031,h-.028,.069,.001);
  box(a,metal,0,y+h*.5+.013,.129,w+.033,.019,.157);
  if(id!=='bands')box(a,diffuser,0,y+h*.5+.001,.17,w*.754,.006,.019);
  plate(a,id,0,y,.106,w,h)
 }
 function wall(x,z,y,len,yaw,h=3.15) {
  const p=group(hall,x,y,z,yaw),n=Math.max(1,Math.round(len/1.26)),step=len/n;
  box(p,arch,0,h*.5,-.093,len,h,.134);
  for(let j=0;j<n;j++){
   const xx=-len*.5+(j+.5)*step;
   box(p,j%3===2?form:concrete,xx,h*.5,-.018,step-.005,h,.036,.002);
   for(const s of sides)for(const yy of [.405,2.09]){
    line(p,arch,[xx+s*step*.366,yy,-.002],[xx+s*step*.366,yy,.002],.016,7)
   }
  }
  box(p,slate,0,.078,.016,len,.156,.036);
  box(p,metal,0,.162,.024,len,.016,.034);
  return p
 }
 function slab(x0,x1,z0,z1,y){
  box(hall,pavement,(x0+x1)/2,y-.08,(z0+z1)/2,x1-x0,.16,z1-z0)
 }
 function roof(x0,x1,z0,z1,y){
  box(hall,form,(x0+x1)/2,y+.08,(z0+z1)/2,x1-x0,.16,z1-z0)
 }
 slab(-16.5,-4.5,7.4,10.2,0);slab(-14.2,-11,4.4,7.4,0);slab(-14.2,-11,10.2,11.7,0);
 slab(-14.2,-11,13.50,17.60,lift);slab(-11,-4.87,14.80,17.60,lift);
 roof(-16.5,-4.5,7.4,10.2,3.15);roof(-14.2,-11,4.4,7.4,3.15);roof(-14.2,-11,10.2,11.7,3.15);
 roof(-14.2,-11,11.7,17.6,4.218);roof(-11,-4.87,14.8,17.6,4.218);
 box(hall,form,-12.6,3.684,11.628,3.20,1.068,.144);
 for(const s of sides){
  wall(-12.6+s*1.6,5.68,0,2.56,-s*turn);

  wall(-7.935,16.2+s*1.4,lift,6.13,s>0?pi:0);
  wall(-12.6+s*1.6,12.72,0,4.16,-s*turn,4.218);

 }
 wall(-14.2,16.2,lift,2.8,turn);wall(-12.6,17.6,lift,3.2,pi);
 // Set-derived profile in the transverse YZ plane. All dimensions in metres.
 // The wall and bearing flanges use one analytic circular section. End faces
 // stay planar, with independent normals along the sheared plate edges.
 const tunnel=group(hall,-4.5,0,8.8,-turn);
 const axisY=1.20,ri=1.62,rw=1.835,pitchRing=.7375;
 const centers=Array.from({length:9},(_,k)=>.513+k*pitchRing);
 const fall=Math.acos(-axisY/ri);
 const lining=finish(0x958d88,.014,.81,1),bandSteel=finish(0x747573,.24,.55),
   sill=finish(0x989893,.49,.46,22),galv=finish(0x918b82,.69,.465,22);
 function roll(p,m,z,a,b,profile,count=Math.max(2,Math.ceil(Math.abs(b-a)*20))){
  const pos=[],n=[],uv=[],ix=[];
  for(let k=1;k<profile.length;k++){
   const [r0,z0]=profile[k-1],[r1,z1]=profile[k];
   const length=Math.hypot(r1-r0,z1-z0),nr=(z0-z1)/length,nz=(r1-r0)/length;
   for(let j=0;j<=count;j++){
    const t=a+(b-a)*j/count,s=Math.sin(t),c=Math.cos(t);
    const q=pos.length/3;
    for(const [R,Z] of [profile[k-1],profile[k]]){
     pos.push(s*R,axisY+c*R,z+Z);n.push(nr*s,nr*c,nz);uv.push(t*R,Z+R)
    }
    if(j)ix.push(q-2,q,q+1,q-2,q+1,q-1)
   }
  }
  p.add(new Mesh(geom(pos,n,uv,ix),m))
 }
 // The skin ends underneath both closure flanges. Sheet-to-sheet joins
 // are hidden by the frame. The floor is a chord cut into this cylinder.
 roll(tunnel,lining,0,-fall,fall,[[rw,.27],[rw,6.51]]);
 // The curved plate has two flat lips. A pair of independently turned
 // edge strips catches light on the 0.9 mm break at the rolled inside face.
 const washer=finish(0x48443d,.45,.53,8),pale=finish(0xc0ad98,.12,.554),
       casing=finish(0x827a74,.097,.665),slip=finish(0x726456,.085,.73);
 // A triangular stiffener welded between the rolled web and each anchor
 // plate. Generate both sides with flat normals so the sheared edge reads.
 function stiffener(p,x,z,d) {
  const pos=[],n=[],uv=[],ix=[];
  const pts=[];
  for(const a of [-.006,.006])for(const [y,b] of [[.017,.018],[.017,.087],[.134,.018]])
   pts.push([x+a,y,z+b*d]);
  function face(...indices){
   if(d<0)indices.reverse();
   const [a,b,c]=indices.map(i=>pts[i]),normal=unit(cross(sub3(b,a),sub3(c,a)));
   const base=pos.length/3;
   for(const i of indices){pos.push(...pts[i]);n.push(...normal);uv.push(pts[i][1],pts[i][2])}
   ix.push(base,base+1,base+2);
   if(indices.length===4)ix.push(base,base+2,base+3)
  }
  face(0,1,2);face(3,5,4);face(0,3,4,1);face(1,4,5,2);face(2,5,3,0);
  p.add(new Mesh(geom(pos,n,uv,ix),slip))
 }
 function bearing(z,marker){
  for(const d of sides){
   const a=d<0?-fall:.239,b=d<0?-.239:fall;
   roll(tunnel,marker,z,a,b,[[rw+.011,-.019],[ri+.006,-.019],[ri+.006,.019],[rw+.011,.019]]);
   roll(tunnel,sill,z,a,b,[[ri+.012,-.037],[ri+.0009,-.037],[ri,-.0361],[ri,.0361],[ri+.0009,.037],[ri+.012,.037]]);
   roll(tunnel,slip,z,a,b,[[rw,-.046],[rw-.01,-.046],[rw-.01,.046],[rw,.046]]);
   const heel=d*Math.sqrt(ri*ri-axisY*axisY);
   box(tunnel,washer,heel+d*.151,.003,z,.331,.006,.192);
   box(tunnel,slip,heel+d*.151,.012,z,.325,.013,.186,.0012);
   for(const side of sides){
    stiffener(tunnel,heel+d*.19,z,side);
    for(const offset of [.066,.267]){
     const x=heel+d*offset,Z=z+side*.063;
     line(tunnel,washer,[x,.018,Z],[x,.022,Z],.021,8);
     line(tunnel,galv,[x,.021,Z],[x,.038,Z],.015,6)
    }
   }
   const cap=group(tunnel,d*1.728*Math.sin(.239),axisY+1.728*Math.cos(.239),z);
   cap.rotation.z=-d*.239;
   box(cap,slip,0,0,0,.017,.217,.092,.001);
   // Three welded arc segments meet between bolt groups. Washers seat
   // against the web. Both ends of the through-bolt are visible in motion.
   for(let j=0;j<11;j++){
    if(z<9.5&&j%3!==0)continue;
    const theta=d*(.342+j*.19),x=1.727*Math.sin(theta),y=axisY+1.727*Math.cos(theta);
    line(tunnel,washer,[x,y,z-.024],[x,y,z+.024],z>9.5?.036:.029,10);
    line(tunnel,galv,[x,y,z-.037],[x,y,z+.037],z>9.5?.028:.022,6)
   }
   for(const t of [.807,1.976]){
    const x=Math.sin(t*d),y=Math.cos(t*d);
    const v=group(tunnel,x*1.728,axisY+1.728*y,z);v.rotation.z=-t*d;
    box(v,slip,0,0,0,.102,.185,.049);
    box(v,washer,0,0,0,.004,.185,.051);
    for(const j of sides)line(v,galv,[j*.029,0,-.035],[j*.029,0,.035],.015,6)
   }
  }
 }
 centers.forEach((z,i)=>bearing(z,[bandSteel,casing,bandSteel,bandSteel,casing][i%5]));
 // The rectangular concrete bulkhead returns to an unbroken rim outside
 // the lining. It does not project into the circular opening at mid-height.
 roll(tunnel,arch,.338,-fall,fall,[[2.82,-.007],[ri,-.007],[ri,.007],[2.82,.007]]);
 roll(tunnel,form,6.485,-fall,fall,[[2.82,-.011],[rw,-.011],[rw,.011],[2.82,.011]]);
 // Short opposing branch. It terminates at electrical distribution panels.
 roll(tunnel,lining,0,-fall,fall,[[rw,9.697],[rw,12.01]]);
 roll(tunnel,form,9.709,-fall,fall,[[2.82,-.011],[rw,-.011],[rw,.011],[2.82,.011]]);
 bearing(9.80,bandSteel);bearing(10.5375,casing);
 obstacles.push([-11,7.4,-4.5,7.75],[-11,9.85,-4.50,10.2],[-16.5,7.4,-14.2,7.75],[-16.5,9.85,-14.2,10.2]);

 // Barrier uprights, clipped soffits and compression plates in the rectilinear wing.
 function portal(x,z,y,yaw,half,painted=true){
  const p=group(hall,x,y,z,yaw);
  box(p,arch,0,3.015,0,2*half,.27,.198,.004);
  box(p,metal,0,2.88,0,2*half,.026,.23);
  for(const s of sides){
   const u=s*(half-.084);
   box(p,arch,u,1.464,0,.169,2.928,.197,.004);
   box(p,arch,s*(half-.346),2.659,0,.23,.869,.195,.012).rotation.z=s*pi/4;
   box(p,metal,u,.055,0,.218,.110,.259,.006);
   if(painted){
    for(const dir of sides){
     const f=group(p,u,.681,dir*.102,dir<0?pi:0);
     box(f,dark,0,0,0,.161,1.154,.020);
     const band=label(f,'hazard',0,0,.011,1.149,.152);band.rotation.z=turn;
    }
    const a=group(p,s*(half-.005),.681,0,-s*turn);
    box(a,dark,0,0,.17,.198,1.154,.012);
    label(a,'hazard',0,0,.178,1.15,.187).rotation.z=turn
   }
  }
  return p
 }
 const liftArch=portal(-12.6,6.925,0,0,1.60,false);
 const gantry=portal(-12.6,10.41,0,0,1.6,false),atEntry=portal(-7.474,16.20,lift,turn,1.4);
 const landing=portal(-12.6,14.32,lift,0,1.60,false);
 for(const x of [-14.2,-11.22])obstacles.push([x,6.8,x+.22,7.05],[x,10.27,x+.22,10.55],[x,14.18,x+.22,14.46]);

 for(const z of [14.8,17.38])obstacles.push([-7.61,z,-7.34,z+.22],[-10.86,z,-10.59,z+.22]);
 portal(-10.74,16.2,lift,turn,1.40);
 // Two continuous powder-coated handrails, with cap plates over the inclined webs.
 const stairs=group(hall,-12.6,0,11.70);
 const run=1.8,pitch=Math.atan2(lift,run),railTop=.97;
 box(stairs,form,0,.383,.939,3.2,.152,Math.hypot(run,lift)).rotation.x=-pitch;
 // Dark backing for the undercroft and full-depth sill.
 box(stairs,dark,0,.474,1.775,3.2,.948,.051);
 box(stairs,dark,0,-.076,.90,3.20,.155,1.80);
 for(let j=0;j<6;j++){
  const y=(j+1)*lift/6,z=(j+.5)*.30;
  box(stairs,metal,0,y-.029,z,2.598,.058,.298,.006);
  box(stairs,grille,0,y+.001,z+.015,2.43,.007,.244);
  // Return the folded riser onto the tread below, including the end
  // plates. The inclined concrete underneath is set back at each step.
  box(stairs,slate,0,y-.116,z-.114,2.568,.133,.032);
  box(stairs,metal,0,y-.166,z-.135,2.568,.019,.027,.0015);
  box(stairs,rubber,0,y-.066,z-.133,2.568,.019,.009);
  box(stairs,mustard,0,y-.007,z-.13,2.582,.025,.047,.0025);
  box(stairs,dark,0,y+.005,z-.082,2.399,.004,.046);
  for(const d of sides)box(stairs,rubber,0,y+.008,z-.082+d*.011,2.398,.004,.014);
  for(const s of sides){
   for(const d of [.355,1.065])
    line(stairs,galv,[s*d,y-.113,z-.138],[s*d,y-.113,z-.128],.012,6);
   box(stairs,edge,s*1.229,y-.008,z,.075,.028,.256,.004);
   line(stairs,dark,[s*1.227,y+.003,z+.043],[s*1.227,y+.012,z+.043],.012,6);
   box(stairs,metal,s*1.072,y-.132,z,.046,.179,.217)
  }
 }
 for(const s of sides){
  const X=1.176*s;
  box(stairs,metal,s*1.323,.47,.90,.093,.239,Math.hypot(1.81,lift),.003).rotation.x=-pitch;
  for(const d of [-.101,.106])box(stairs,edge,s*1.323,.47+d,.9,.13,.025,Math.hypot(run+.073,lift),.003).rotation.x=-pitch;
  const postAt=[[-.42,0],[.12,.178],[.78,.534],[1.68,1.068],[2.22,1.068]];
  for(const [z,y] of postAt){
   const Y=Math.max(0,Math.min(lift,z*lift/run));
   box(stairs,dark,X,y+.016,z,.138,.032,.144,.003);
   box(stairs,metal,X,y+.035,z,.135,.012,.141,.002);
   line(stairs,metal,[X,y+.039,z],[X,y+.107,z],.039,12);
   line(stairs,edge,[X,y+.097,z],[X,y+.11,z],.042,12);
   for(const a of sides)for(const d of sides)
    line(stairs,galv,[X+a*.048,y+.041,z+d*.05],[X+a*.048,y+.053,z+d*.05],.011,6);
   line(stairs,metal,[X,y+.053,z],[X,Y+railTop,z],.027,10);
   line(stairs,metal,[X,Y+.448,z],[X,Y+.53,z],.033,10);
   line(stairs,galv,[X-.039,Y+.489,z],[X+.039,Y+.489,z],.009,6);
   line(stairs,edge,[X,Y+railTop-.067,z],[X,Y+railTop-.021,z],.034,10)
  }
  const rail=(h,r,m)=>{
   const path=[[X,h-.218,-.514]];
   for(let j=0;j<=5;j++){
    const a=turn*j/5;
    path.push([X,h-.086+.086*Math.sin(a),-.428-.086*Math.cos(a)])
   }
   path.push([X,h,-.053],[X,h+.008,0],[X,h+.031,.053],[X,h+lift-.031,run-.053],[X,h+lift-.008,run],[X,h+lift,run+.053]);
   for(let j=0;j<=5;j++){
    const a=turn*j/5;
    path.push([X,h+lift-.086+.086*Math.cos(a),2.249+.086*Math.sin(a)])
   }
   path.push([X,h+lift-.218,2.335]);
   conduit(stairs,m,path,r,10)
  };
  rail(railTop,.036,edge);rail(.489,.018,metal);
  for(const z of [-.514,2.335])for(const h of [railTop,.489])line(stairs,rubber,[X,(z>0?lift:0)+h-.248,z],[X,(z>0?lift:0)+h-.213,z],h===railTop?.036:.019,10);
  for(const z of [-.19,.637,1.46,2.112]){
   const y=Math.min(lift,Math.max(0,z*lift/run));
   const a=group(stairs,1.576*s,y+.433,z,-s*turn);
   box(a,dark,0,0,0,.208,.124,.084,.002);
   box(a,amber,0,.004,.048,.172,.074,.022,.006);
   for(const k of sides)box(a,metal,.052*k,.005,.061,.009,.088,.007)
  }
  obstacles.push(s<0?[-14.2,11.17,-13.699,14.08]:[-11.501,11.17,-11,14.08]);
 }
 // Mitered tape. Every edge is continuous across straight runs, including
 // 45-degree splits. The width is measured across the line, not in X or Z.
 function paintRun(m,path,y=0,w=.085){
  const points=[],norm=[],uv=[],ix=[],N=path.length;
  const dir=i=>{const [a,b]=path[i],[x,z]=path[i+1],q=Math.hypot(x-a,z-b);return [(z-b)/q,(a-x)/q]};
  for(let j=0;j<N;j++){
   const [x,z]=path[j],u=dir(Math.max(0,j-1)),v=dir(Math.min(N-2,j));
   const scale=w*.5/(1+u[0]*v[0]+u[1]*v[1]);
   for(const s of sides){
    points.push(x+(u[0]+v[0])*scale*s,y+.0013,z+(u[1]+v[1])*scale*s);norm.push(0,1,0);uv.push(s,j)
   }
   const k=2*j;if(j)ix.push(k-2,k,k+1,k-2,k+1,k-1)
  }
  hall.add(new Mesh(geom(points,norm,uv,ix),m))
 }
 const burgundy=finish(0xa54a4a,.012,.416,5),viridian=finish(0x427567,.012,.429,5),indigo=finish(0x405e8b,.012,.461,5);
 // The blue spur starts at the lift. The two parallel tapes start under
 // the C-1 sill. A short gap in red allows priority for the control route.
 paintRun(burgundy,[[-4.787,8.874],[-12.242,8.874]]);
 paintRun(burgundy,[[-12.516,8.874],[-16.41,8.874]]);
 paintRun(viridian,[[-4.787,8.725],[-12.22,8.725],[-12.66,9.165],[-12.66,11.685]]);
 paintRun(indigo,[[-9.634,8.572],[-11.535,8.572],[-12.35,7.757],[-12.35,4.545]]);
 paintRun(viridian,[[-12.66,13.512],[-12.66,15.77],[-12.23,16.20],[-4.977,16.20]],lift);

 // Protected overhead luminaires. Pair of tubes, stamped tray, milled end caps.
 function light(x,y,z,angle,len){
  const h=group(hall,x,y,z,angle);
  box(h,dark,0,.053,0,len+.083,.043,.303,.0017);
  box(h,cream,0,.029,0,len+.045,.032,.277);
  for(const s of sides){
   line(h,tube,[-len*.5,.002,s*.066],[len*.5,.002,s*.066],.021,8);
   box(h,metal,0,.009,s*.136,len+.051,.076,.024,.0012);
   box(h,metal,s*(len*.5+.013),.011,0,.033,.081,.278,.0012);
   box(h,edge,s*(len*.353),.126,0,.029,.138,.199);
   // Pressed end shoes with recessed sockets and two spring catches per side.
   box(h,slate,s*(len*.5-.017),-.02,0,.041,.026,.26);
   box(h,galv,s*(len*.5+.008),-.032,0,.021,.01,.256);
   line(h,dark,[s*(len*.5-.015),-.032,0],[s*(len*.5-.015),-.038,0],.011,6);
   for(const v of sides){
    box(h,cream,s*(len*.5-.012),.002,v*.066,.026,.051,.056);
    box(h,dark,s*len*.346,.008,v*.147,.049,.044,.008);
    box(h,edge,s*len*.346,-.009,v*.151,.034,.054,.007);
    box(h,galv,s*len*.346,-.036,v*.129,.032,.006,.051)
   }
   box(h,rubber,0,-.021,s*.116,len-.07,.023,.023);
   box(h,edge,0,-.032,s*.119,len-.07,.007,.009);
   box(h,diffuser,0,-.021,s*.055,len-.074,.014,.103,.0015)
  }
  // Slim central reflector seam and cross ties, seen from below.
  box(h,metal,0,-.011,0,len-.07,.038,.007);
  for(const a of [-.408,-.208,.208,.408])box(h,galv,len*a,-.031,0,.006,.006,.248);
  const rating=group(h,-len*.5-.008,-.038,.001,turn);
  rating.rotation.set(turn,turn,0,'YXZ');
  equipmentLabel(rating,'lamp',0,0,.0005,.109,.016)
 }
 for(const x of [-5.35,-7,-8.65,-10.30])light(x,2.88,8.8,0,1.223);
 light(-12.6,2.96,8.8,0,1.59);light(-15.34,2.895,8.8,0,1.21);
 light(-6.25,4.028,16.2,0,1.62);light(-9.45,4.028,16.2,0,1.62);light(-12.6,4.028,16.2,0,1.59);
 light(-12.6,2.96,5.86,turn,1.40);light(-12.6,2.96,11.02,turn,.935);light(-12.6,4.028,13.53,turn,1.157);
 function cage(p,x,y,z,m){
  const item=group(p,x,y,z);
  box(item,slate,0,0,0,.17,.213,.066,.0025);
  box(item,dark,0,0,.036,.121,.169,.018,.004);
  box(item,m,0,0,.071,.103,.149,.062,.007);
  for(let i=-1;i<=1;i++)box(item,dark,i*.047,0,.108,.008,.171,.011);
  box(item,metal,0,0,.115,.118,.007,.007);
  for(const s of sides){
   box(item,dark,0,s*.081,.07,.131,.014,.104,.003);
   box(item,galv,0,s*.091,.052,.118,.006,.04);
   for(const t of sides)bolt(item,t*.071,s*.09,.032,.005)
  }
 }
 // Curved service-glass light boxes sit between ribs. The lit strip
 // follows the lining, separated from its surround by a recessed gasket.
 function bath(z,d){
  const u=d<0?-2.153:1.752,v=d<0?-1.752:2.153;
  roll(tunnel,slip,z,u,v,[[rw+.001,-.123],[rw-.033,-.123],[rw-.033,.123],[rw+.001,.123]]);
  roll(tunnel,galv,z,u+.009,v-.009,[[rw-.032,-.112],[rw-.039,-.112],[rw-.039,.112],[rw-.032,.112]]);
  roll(tunnel,rubber,z,u+.021,v-.021,[[rw-.04,-.095],[rw-.04,.095]]);
  for(const a of [u+.019,v-.019]){
   const clip=group(tunnel,Math.sin(a)*(rw-.047),axisY+Math.cos(a)*(rw-.047),z);
   clip.rotation.z=-a;
   box(clip,metal,0,0,0,.035,.01,.205);
   for(const s of sides)line(clip,edge,[0,-.004,s*.082],[0,-.012,s*.082],.008,6)
  }
  roll(tunnel,diffuser,z,u+.025,v-.025,[[rw-.041,-.086],[rw-.041,.086]]);
  for(let k=0;k<6;k++){
   const a=u+.019+k*(v-u-.038)/5,x=Math.sin(a),y=Math.cos(a);
   line(tunnel,galv,[x*(rw-.046),axisY+y*(rw-.046),z-.098],[x*(rw-.046),axisY+y*(rw-.046),z+.098],.0045,6)
  }
 }
 for(const d of sides){
  for(const j of [0,2,4,6])bath(centers[j]+pitchRing/2,d);
  bath(10.169,d)
 }

 // Landing direction signs, readable from both approaches.
 plate(liftArch,'lift',-1.071,2.497,.105,.368,.133);


 overhead(gantry,'gate',2.667,.85,.242);
 overhead(gantry,'stairs',2.667,.827,.242,true);
 overhead(atEntry,'back',2.623,.959,.267);
 overhead(atEntry,'ops',2.623,.959,.267,true);
 overhead(landing,'turn',2.595,1.296,.392,true);
 // Set tour 215-2. The lift remains locked. A steel return surrounds
 // blue paired leaves, with individually mounted strips on the outer face.
 const elevator=group(hall,-12.6,0,4.40);
 const liftDoor=finish(0x485963,.09,.43);
 box(elevator,form,0,1.577,-.081,3.22,3.154,.162);
 box(elevator,dark,0,1.18,.035,1.778,2.36,.074,.002);
 // One continuous, dark sill extrusion with a real 16 mm groove. The two
 // sliding shoes on each panel drop into this groove, clear of the floor.
 box(elevator,dark,0,.003,.173,1.644,.006,.202,.0007);
 for(const [a,d] of [[.072,.09],[.106,.151],[.1515,.207],[.2075,.266]])
   box(elevator,metal,0,.009,(a+d)*.5,1.644,.008,d-a,.0009);
 for(const z of [.111,.149,.187,.225,.262]){
  box(elevator,dark,0,.013,z,1.409,.001,.005);
  box(elevator,edge,0,.0134,z-.003,1.409,.0016,.002)
 }
 for(const x of [-.641,-.293,.293,.641])line(elevator,galv,[x,.013,.244],[x,.015,.244],.008,8);
 box(elevator,rubber,0,1.111,.104,.012,2.187,.036);
 for(const s of sides){
  box(elevator,liftDoor,s*.353,1.108,.091,.698,2.177,.074,.0014);
  for(const x of [.091,.591]){
   box(elevator,rubber,s*x,.016,.098,.107,.018,.012,.0008);
   box(elevator,galv,s*x,.022,.116,.135,.007,.042,.0007)
  }
  box(elevator,dark,s*.013,1.103,.128,.018,2.164,.004,.0005);
  box(elevator,edge,s*.019,1.103,.130,.003,2.164,.002,.0004);
  box(elevator,metal,s*.353,.319,.128,.679,.004,.004,.0005);
  for(const x of [.092,.592]){
   const y=2.112;
   box(elevator,dark,s*x,y,.131,.126,.075,.006,.001);
   box(elevator,metal,s*x,y,.135,.119,.068,.005,.0008);
   line(elevator,dark,[s*x,y,.137],[s*x,y,.142],.023,18);
   line(elevator,galv,[s*x,y,.142],[s*x,y,.147],.020,18);
   line(elevator,dark,[s*x,y,.147],[s*x,y,.152],.011,6);
   for(const a of [-1,1])bolt(elevator,s*x+a*.045,y,.137,.005,edge)
  }
  label(elevator,s<0?'well2':'well8',s*.355,1.193,.129,.604,.573);
  box(elevator,dark,s*.353,.174,.13,.687,.266,.006);
  box(elevator,metal,s*.353,.174,.134,.674,.254,.006,.001);
  for(const x of [.046,.659])for(const y of [.072,.276])
   line(elevator,galv,[s*x,y,.137],[s*x,y,.141],.008,6);
  box(elevator,rubber,s*.69,1.114,.159,.027,2.208,.067);
  box(elevator,galv,s*.701,1.114,.204,.014,2.208,.028,.0014);
  box(elevator,metal,s*.759,1.123,.110,.12,2.246,.221,.002);
  box(elevator,dark,s*.901,1.142,.084,.172,2.284,.169,.0014);
  for(const k of [-1,1])label(elevator,'trim',s*.901,(k+2)*.571,.171,1.142,.167).rotation.z=turn;
  for(const y of [.12,1.14,2.22])bolt(elevator,s*.899,y,.171,.009);
  box(elevator,dark,s*.759,.077,.219,.129,.15,.025,.0018);
  for(const y of [.074,.594,1.601,2.155])bolt(elevator,s*.762,y,y>.12?.219:.23,.011,galv);
  for(const y of [.21,1.97])box(elevator,dark,s*1.36,y,.012,.185,.022,.025);
  for(const j of [0,1,2]){
   const x=s*(1.304+j*.056);
   line(elevator,metal,[x,.025,.041],[x,3.172,.041],.015,10);
   for(const y of [.21,1.97])box(elevator,galv,x,y,.048,.045,.02,.046)
  }
  box(elevator,dark,s*1.335,1.314,.044,.276,.483,.089,.002);
  box(elevator,slate,s*1.335,1.314,.099,.26,.471,.130,.002);
  for(const x of [-.109,.109])for(const y of [1.104,1.524])bolt(elevator,s*1.335+x,y,.164,.006,galv);
  label(elevator,'warning',s*1.335,1.216,.165,.184,.078);
  box(elevator,dark,s*1.335,1.38,.165,.086,.165,.016);
  line(elevator,rubber,[s*1.335,1.38,.172],[s*1.335,1.38,.178],.032,22);
  line(elevator,galv,[s*1.335,1.38,.178],[s*1.335,1.38,.186],.026,22);
  box(elevator,metal,s*1.335,1.38,.202,.095,.025,.047,.001).rotation.z=.62;
  box(elevator,rubber,s*1.335,1.38,.227,.084,.016,.005,.0009).rotation.z=.62;
  for(const k of [-1,1]){
   const y=1.38+k*.059;
   box(elevator,k>0?red:green,s*1.335,y,.174,.031,.009,.003);
   for(const dx of [-.028,.028])bolt(elevator,s*1.335+dx,y,.173,.004,edge);
   for(const x of [1.304,1.36,1.416]){
    const h=1.314+k*.241;
    line(elevator,galv,[x*s,h,.041],[x*s,h+k*.019,.041],.022,6);
    line(elevator,rubber,[x*s,h+k*.019,.041],[x*s,h+k*.024,.041],.0188,12)
   }
  }
 }
 box(elevator,metal,0,2.246,.122,1.6,.098,.237,.002);
 box(elevator,rubber,0,2.194,.164,1.405,.023,.082);
 box(elevator,galv,0,2.194,.215,1.412,.013,.026,.001);
 for(const x of [-.718,-.36,.36,.718])bolt(elevator,x,2.25,.239,.01,galv);
 box(elevator,slate,0,2.371,.084,1.968,.17,.169,.001);
 label(elevator,'headStrip',0,2.37,.171,1.97,.167);
 box(elevator,dark,1.095,1.216,.024,.115,.259,.05,.002);
 box(elevator,metal,1.095,1.216,.058,.094,.242,.062,.002);
 const call=group(elevator,1.095,1.216,.089);
 box(call,rubber,0,0,.0007,.092,.237,.002,.0005);
 box(call,galv,0,0,.0028,.09,.235,.0026,.00038);
 const cap=(m,y,a,d,r,n=28)=>line(call,m,[0,y,a],[0,y,d],r,n);
 for(const y of [-.102,.102]){
  cap(dark,y,.004,.0048,.0068,12);
  cap(edge,y,.0048,.006,.0054,12);
  box(call,dark,0,y,.0061,.007,.0013,.0005).rotation.z=11*y
 }
 // The raised arrow is surrounded by a thin amber light pipe. Behind it
 // are the steel pressel, dark isolator and annular bezel.
 cap(rubber,.015,.004,.005,.029);
 cap(metal,.015,.005,.007,.0276);
 cap(edge,.015,.007,.008,.026);
 cap(dark,.015,.008,.009,.023);
 cap(amber,.015,.009,.0099,.021);
 cap(rubber,.015,.0099,.0102,.0183);
 cap(edge,.015,.0102,.0123,.0175);
 cap(galv,.015,.0123,.0129,.0166);
 for(const k of [-1,1])box(call,rubber,.005*k,.017,.0139,.015,.0038,.0023,.0006).rotation.z=-k*.78;
 box(call,rubber,0,.01,.0139,.0038,.012,.0023,.0005);
 box(call,dark,0,.068,.005,.052,.014,.002,.0004);
 for(let i=0;i<5;i++)box(call,amber,-.018+i*.009,.068,.0064,.004,.005,.001);
 for(let i=-3;i<=3;i++)for(let j=0;j<4;j++){
  const x=i*.007,y=-.04-j*.007;
  line(call,rubber,[x,y,.004],[x,y,.0045],.00195,8)
 }
 for(const y of [-.117,-.129])line(call,galv,[0,y,-.041],[0,y-.012,-.041],.016,6);
 line(elevator,metal,[1.095,0,.048],[1.095,1.096,.048],.011,10);
 for(const y of [.107,.764]){
  box(elevator,metal,1.095,y,.023,.067,.017,.046,.001);
  box(elevator,galv,1.095,y,.048,.03,.021,.029,.001);
  for(const x of [1.07,1.12])bolt(elevator,x,y,.045,.004,edge)
 }
 obstacles.push([-13.65,4.4,-11.55,4.657]);

 // The wall at the end of the run uses conduit-fed high voltage safety
 // disconnects. Bent EMT feeders, external handles and conduit nipples
 // connect a bank of different-sized cases, based on set photos 215-2/4.
 const distribution=group(hall,-16.50,0,8.8,turn);
 box(distribution,form,0,1.575,-.080,3.92,3.15,.16);
 const panelPaint=finish(0x90928d,.073,.53),shoe=finish(0x5d5a52,.36,.52);
 function hinge(p,x,y,z,size){
  const a=group(p,x,y,z);
  box(a,metal,.006,0,-.009,.024,size,.018);
  line(a,dark,[0,-size*.53,0],[0,size*.53,0],.007,7);
  for(const i of [-1,0,1])line(a,i?metal:edge,[0,size*(i/3-.148),0],[0,size*(i/3+.148),0],.010,8)
 }
 function gland(p,x,y,z,r,dir=1){
  const tip=a=>[x,y+dir*r*a,z];
  line(p,dark,tip(-.1),tip(.43),r*1.78,10);
  line(p,edge,tip(.42),tip(1.69),r*1.52,6);
  line(p,metal,tip(1.68),tip(2.42),r*1.26,10)
 }
 function disconnect(p,x,y,w,h,access){
  const c=group(p,x,y,0);
  for(const t of sides){
   box(c,galv,t*w*.39,0,.026,.023,h+.066,.056);
   for(const d of sides)bolt(c,t*w*.39,d*(h*.5+.02),.053,.008)
  }
  box(c,shoe,0,0,.111,w,h,.132,.0025);
  box(c,rubber,0,0,.178,w-.009,h-.01,.007);
  box(c,panelPaint,0,0,.189,w-.003,h-.005,.016,.0018);
  for(const t of sides){
   hinge(c,-w*.49,h*.298*t,.185,.054);
   const X=w*.5-.017,Y=t*(h*.5-.022);
   line(c,metal,[X,Y,.196],[X,Y,.201],.009,10);
   bolt(c,X,Y,.2,.0063,galv);
   box(c,dark,X,Y,.209,.009,.0018,.001).rotation.z=t*.49
  }
  const rotor=group(c,-.009,.113*h,.198);
  box(rotor,metal,0,0,.002,.112,.112,.008,.0015);
  controlMark(rotor,-1,0,0,.0066,.102,.102);
  line(rotor,galv,[0,0,.006],[0,0,.016],.028,20);
  line(rotor,dark,[0,0,.015],[0,0,.045],.024,18);
  for(const s of sides)box(rotor,metal,-.047,s*.028,.014,.009,.012,.016);
  const lever=group(rotor,0,0,.05);
  lever.rotation.z=.62;
  if(h<.4)lever.scale.x=.83;
  box(lever,dark,-.048,0,0,.132,.032,.026,.004);
  box(lever,metal,-.051,0,.012,.069,.011,.006);
  box(lever,red,-.095,0,0,.052,.041,.039,.005);
  for(let j=0;j<4;j++)box(lever,red,-.111+j*.009,0,.019,.004,.034,.004);
  line(lever,dark,[0,0,.011],[0,0,.018],.014,12);
  bolt(lever,0,0,.016,.009,galv);
  loop(lever,metal,-.128,0,0,.012,.004,12);
  label(c,'warning',0,-h*(h<.40?.29:.236),.198,w*.69,h<.4?.061:.074);
  equipmentLabel(c,access==='elec'?'breaker':'cabinet',0,h*.389,.198,.115,.033)
 }
 for(const [x,y,w,h,id] of [[-.992,1.33,.247,.429,'elec'],[-.11,1.49,.248,.322,'tag'],[.229,1.49,.242,.322,'tag'],[.978,1.348,.339,.534,'elec']]){
  disconnect(distribution,x,y,w,h,id);
  for(const t of sides){
   const X=x+t*w*.218;
   line(distribution,metal,[X,y+h*.49,.085],[X,3.153,.085],.015,10);
   gland(distribution,X,y+h*.5,.085,.015);
   for(const k of [1.971,2.391])box(distribution,galv,X,k,.053,.041,.018,.112)
  }
  gland(distribution,x,y-h*.5,.085,.011,-1);
  line(distribution,metal,[x,-.004,.085],[x,y-h*.49,.085],.011,8);
  for(const k of [.114,.673])box(distribution,galv,x,k,.049,.044,.026,.103)
 }
 // The return has two small dark fuse carriers, clipped drops and
 // a separate offset conduit behind the grey distribution cabinets.
 for(const side of [-1,1]){
   const x=side<0?-1.287:1.324,h=side<0?1.912:1.817;
   box(distribution,metal,x,h,.051,.172,.303,.096,.0014);
   box(distribution,dark,x,h,.109,.147,.275,.032,.0012);
   for(let j=0;j<4;j++){
     box(distribution,rubber,x,h-.093+j*.059,.137,.117,.037,.03,.0009);
     const Y=h-.093+j*.059;
     box(distribution,cream,x-.031,Y,.155,.019,.02,.006);
     controlMark(distribution,3-j,x-.031,Y,.1586,.018,.019);
     box(distribution,j===2?red:metal,x+.037,Y,.157,.021,.022,.021,.002);
     for(const t of sides)box(distribution,metal,x,t*.012+Y,.154,.019,.004,.013);
     box(distribution,edge,x,Y,.161,.021,.027,.006)
   }
   for(const a of [-1,1]){
     const xx=x+.032*a;
     gland(distribution,xx,h+.151,.063,.0145);
     gland(distribution,xx,h-.151,.063,.012,-1);
     line(distribution,dark,[xx,h+.149,.063],[xx,3.153,.063],.0145,9);
     line(distribution,metal,[xx,-.004,.063],[xx,h-.138,.063],.012,8)
   }
   for(const y of [.23,.902,1.47,2.26,2.77])box(distribution,galv,x,y,.048,.12,.021,.082,.0006)
 }
 const drain=distribution;
 for(const [x,offset] of [[-.641,-.142],[-.391,.103]]){
  const route=[[x,-.01,.103],[x,.833,.103],[x+offset*.10,.879,.103],[x+offset*.32,.914,.103],
   [x+offset*.69,.925,.103],[x+offset*.91,.954,.103],[x+offset,1.005,.103],[x+offset,1.207,.103]];
  conduit(drain,red,route,.033,16);
  for(const y of [.205,.766]){
   box(drain,shoe,x,y,.04,.046,.026,.085);
   line(drain,metal,[x,y-.015,.103],[x,y+.015,.103],.037,12);
   box(drain,galv,x,y,.103,.112,.018,.009);
   for(const t of sides)bolt(drain,x+t*.047,y,.105,.006)
  }
  gland(drain,x,.001,.103,.033);
  line(drain,metal,[x+offset,1.104,.103],[x+offset,1.143,.103],.039,8);
  box(drain,dark,x+offset,1.209,.173,.078,.137,.01);
  box(drain,slate,x+offset,1.209,.182,.081,.14,.012,.002);
  for(const t of sides)bolt(drain,x+offset,1.209+t*.054,.188,.005);
  box(drain,panelPaint,x+offset,1.209,.116,.082,.141,.106,.002);
  line(drain,metal,[x+offset,1.209,.066],[x+offset,1.209,.0],.024,9)
 }

 obstacles.push([-16.5,7.545,-16.23,10.13]);

 // Welded service header. Runs between through-wall glands, grouped by function.
 function sleeve(p,x,y,z,axis,r){
  const pt=a=>[x+a*axis[0],y+a*axis[1],z+a*axis[2]];
  line(p,dark,pt(-.042),pt(.042),r+.012,16);
  line(p,metal,pt(-.024),pt(.024),r+.024,16);
  line(p,edge,pt(-.013),pt(.013),r+.027,16)
 }
 const main=group(hall,-12.6,0,8.8);
 const services=[[green,.065,-.442,2.553,'air'],[slate,.028,.408,2.567,null],[red,.041,.272,2.595,'sprinkler'],[red,.039,.517,2.579,null],[green,.033,.641,2.545,null]];
 for(const [color,r,z,y,name] of services){
  // Swept radius at both wall terminations. The large green header has
  // a separate clevis line while the four small pipes share a trapeze.
  const path=[];
  for(let k=0;k<=8;k++){const a=turn*k/8;path.push([-3.77+.173*(1-Math.cos(a)),y-.173+.173*Math.sin(a),z])}
  for(let k=1;k<=8;k++){
   const a=turn*k/8;path.unshift([-3.77-.122*(1-Math.cos(a)),y-.195-.122*Math.sin(a),z])
  }
  path.unshift([-3.903,y-.317,z]);
  line(main,metal,[-3.902,y-.317,z],[-3.856,y-.317,z],r+.017,12);
  line(main,galv,[-3.86,y-.317,z],[-3.834,y-.317,z],r+.012,12);
  for(const s of sides)line(main,metal,[-3.878,y-.317+s*r,z],[-3.854,y-.317+s*r,z],.0075,6);


  for(let k=0;k<=8;k++){const a=turn*k/8;path.push([7.239+.155*Math.sin(a),y+.155*(1-Math.cos(a)),z])}
  path.push([7.394,3.154,z]);
  line(main,metal,[7.394,2.932,z],[7.394,3.023,z],r+.008,12);
  conduit(main,color,path,r,16);
  for(const x of [-3.34,-1.34,.73,3.15,5.84,7.154]){
   const w=.013+r*.32;
   line(main,dark,[x-w-.009,y,z],[x+w+.009,y,z],r+.006,14);
   line(main,galv,[x-w,y,z],[x+w,y,z],r+.012,14);
   for(const s of sides){
    box(main,metal,x,y,z+s*(r+.015),2*w,.018,.022);
    line(main,edge,[x,y-.016,z+s*(r+.017)],[x,y+.016,z+s*(r+.017)],.008,6)
   }
  }
  if(name){
   for(const x of [-.966,2.411,4.717]){
    const a=group(main,x,y,z,0);
    a.rotation.x=name==='air'?1.23:1.72;
    label(a,name,0,0,r+.001,.315,r*1.03)
   }
  }
 }
 // The drops stay vertical; the shoes seat tangent to the circular lining.
 function drop(x,z,bottom){
  const bore=Math.abs(x)>1.6;
  const top=bore?axisY+Math.sqrt(rw*rw-z*z):3.15;
  const shoe=group(main,x,top-.008,z);
  if(bore)shoe.rotation.x=Math.asin(z/rw);
  box(shoe,dark,0,0,0,.118,.020,.077);
  for(const side of sides)line(shoe,galv,[side*.041,-.023,0],[side*.041,-.009,0],.011,6);
  line(main,galv,[x,bottom,z],[x,top-.023,z],.008,8);
  line(main,metal,[x,top-.062,z],[x,top,z],.019,8);
  line(main,galv,[x,top-.076,z],[x,top-.061,z],.017,6)
 }
 for(const x of [-2.280,-1.126,.872,2.07,3.550,5.025,6.50]){
  for(const z of [.188,.726]){
   drop(x,z,2.427);
   line(main,metal,[x,2.437,z],[x,2.456,z],.015,6);
   line(main,galv,[x,2.459,z],[x,2.478,z],.014,6)
  }
  box(main,galv,x,2.457,.459,.048,.006,.645);
  for(const s of sides)box(main,galv,x+.021*s,2.475,.459,.005,.033,.645);
  for(const [color,r,z,y] of services){
   if(z<0){
    drop(x,z,y+r);
    line(main,metal,[x,y+r,z],[x,y+r+.039,z],.018,6);
    box(main,galv,x,y,z,.030,.013,.191);
    line(main,dark,[x-.020,y,z],[x+.020,y,z],r+.003,12);
    line(main,galv,[x-.016,y,z],[x+.016,y,z],r+.007,12)
   }else{
    box(main,metal,x,(2.461+y-r)*.5,z,.036,y-r-2.459,.034);
    line(main,galv,[x-.016,y,z],[x+.016,y,z],r+.0075,12);
    for(const side of sides){
     const Z=z+side*(r+.004);
     box(main,galv,x,(2.445+y)*.5,Z,.016,y-2.445,.008);
     line(main,metal,[x,2.441,Z],[x,2.455,Z],.011,6)
    }
   }
  }
 }

 // Feeders cross above both the service header and the line of sight to the signs.
 for(const s of sides){
  const x=s*1.025;
  const r=s<0?.035:.042,m=s<0?blue:green;
  conduit(main,m,[[x,2.789,-4.407],[x,2.789,2.571],[x,2.817,2.664],[x,2.877,2.723],[x,2.953,2.747],[x,3.178,2.747]],r,10);
  for(const z of [-4.308,-3.017,-1.185,1.308,2.536]){
   sleeve(main,x,2.789,z,[0,0,1],r);
   line(main,dark,[x,2.825,z],[x,3.15,z],.012,6);
   line(main,galv,[x,2.841,z],[x,2.881,z],.019,6);
   line(main,edge,[x,3.089,z],[x,3.15,z],.026,10);
   box(main,metal,x,3.14,z,.125,.02,.088)
  }
 }
 // Rising hydraulic station near the elevator. Valve spindles and pressure taps
 // sit proud of the pipe axis. Cylindrical posts meet both the yoke and bonnet.
 function flange(p,x,y,z,r,m){
  line(p,rubber,[x,y-.007,z],[x,y+.007,z],r*.974,20);
  for(const s of sides){
   line(p,m,[x,y+s*.004,z],[x,y+s*.022,z],r,20);
   line(p,edge,[x,y+s*.022,z],[x,y+s*.024,z],r*.96,20);
   line(p,m,[x,y+s*.023,z],[x,y+s*.044,z],r-.028,16)
  }
  for(let k=0;k<6;k++){
   const a=pi*(k+.5)/3,X=x+.825*r*Math.sin(a),Z=z+.825*r*Math.cos(a);
   line(p,dark,[X,y-.03,Z],[X,y+.039,Z],.006,6);
   for(const s of sides)line(p,edge,[X,y+s*.023,Z],[X,y+s*.034,Z],.011,6)
  }
 }
 function gauge(p,x,y,z,R){
  const g=group(p,x,y,z);
  line(g,brass,[0,-.214,0],[0,-R,.001],.015,8);
  line(g,brass,[0,-.178,0],[0,-.147,0],.024,6);
  line(g,metal,[0,-.127,0],[0,-.084,0],.021,6);
  line(g,dark,[0,0,-.056],[0,0,.026],R+.006,36);
  line(g,metal,[0,0,.021],[0,0,.04],R+.009,36);
  loop(g,edge,0,0,.042,R+.003,.006,36);
  loop(g,dark,0,0,.041,R-.003,.0019,36);
  const [u,v]=cells.dial,positions=[0,0,.041],normals=[0,0,1],uv=[(u+192)/1536,(1-(v+96)/1536)],ii=[];
  for(let k=0;k<=36;k++){
   const t=2*pi*k/36,ax=Math.cos(t),ay=Math.sin(t);
   positions.push(ax*R,ay*R,.041);normals.push(0,0,1);
   uv.push((u+192+91*ax)/1536,1-(v+96-91*ay)/1536);
   if(k)ii.push(0,k,k+1)
  }
  g.add(new Mesh(geom(positions,normals,uv,ii),print));
  const pointer=group(g,0,0,.0435);
  pointer.rotation.z=x<0?1.66:1.18;
  box(pointer,red,.03,0,0,.087,.0036,.003);
  box(pointer,red,-.011,0,0,.011,.008,.0034);
  line(g,brass,[0,0,.042],[0,0,.049],.006,12);
  for(const s of sides)line(g,metal,[s*.04,-.058,.04],[s*.04,-.058,.044],.003,6)
 }
 const valves=group(hall,-11,0,6.014,-turn);
 box(valves,dark,0,.23,.121,1.369,.46,.252,.012);
 for(const s of sides){
  box(valves,slate,s*.338,.235,.256,.664,.411,.036,.008);
  for(let j=0;j<4;j++)box(valves,dark,s*.338,.147+j*.048,.277,.461,.014,.017);
  for(const t of sides)bolt(valves,s*.338+.272*t,.394,.275,.008)
 }
 for(const y of [.686,1.934,2.313]){
  box(valves,metal,0,y,.048,1.326,.051,.082,.003);
  for(const x of [-.587,0,.58])bolt(valves,x,y,.091,.012)
 }
 for(const [x,r,color,y,id] of [[-.484,.058,green,1.164,'pump'],[-.219,.026,metal,.95,null],[.147,.052,red,1.068,'sprinkler'],[.451,.041,blue,1.118,'N2']]){
  const z=.151;
  line(valves,color,[x,.456,z],[x,3.151,z],r,12);
  for(const h of [.475,.686,1.934,2.313,3.114]){
   line(valves,edge,[x,h-.017,z],[x,h+.017,z],r+.011,10);
   box(valves,metal,x,h,.095,.081,.029,.12)
  }
  if(!id)continue;
  flange(valves,x,y-.148,z,r+.039,metal);
  flange(valves,x,y+.148,z,r+.039,metal);
  line(valves,metal,[x,y-.106,z],[x,y+.106,z],r+.018,18);
  line(valves,slate,[x,y-.068,z],[x,y+.068,z],r+.029,18);
  line(valves,metal,[x,y,z+.024],[x,y,z+.103],r+.01,16);
  line(valves,dark,[x,y,z+.087],[x,y,z+.109],r+.022,16);
  line(valves,edge,[x,y,z+.094],[x,y,z+.098],r+.023,16);
  line(valves,brass,[x,y,z+.101],[x,y,z+.186],r*.378,10);
  line(valves,metal,[x,y,z+.107],[x,y,z+.124],.036,6);
  line(valves,edge,[x,y,z+.17],[x,y,z+.191],.026,6);
  for(const s of sides){
   for(const t of sides)bolt(valves,x+s*r*.82,y+t*r*.82,z+.108,.009,galv);
   line(valves,metal,[x+s*r,y,z+.104],[x+s*.021,y,z+.179],.009,8)
  }
  wheel(valves,x,y,z+.212,r*1.72);
  const token=group(valves,x-.074,y-.178,z+.165);
  token.rotation.z=-.131;
  line(token,brass,[0,.036,0],[.037,.181,0],.0025,5);
  line(token,brass,[.037,.181,0],[.047,.182,-.049],.0025,5);
  box(token,brass,0,0,0,.081,.099,.009,.003);
  bolt(token,0,.035,.005,.006,dark);
  label(token,id,0,-.013,.006,.076,.044);
  if(color!==blue){
   line(valves,brass,[x,y+.286,z],[x,y+.286,z+.149],.016,8);
   line(valves,brass,[x,y+.286,z+.124],[x,y+.286,z+.172],.027,6);
   line(valves,metal,[x,y+.286,z+r*.94],[x,y+.286,z+r+.023],.025,10);
   gauge(valves,x,y+.496,z+.144,.091)
  }
  box(valves,metal,x,2.089,.188,.24,.086,.084,.004);
  label(valves,id,x,2.089,.232,.228,.078)
 }
 plate(valves,'tag',.002,.224,.287,.349,.11);
 obstacles.push([-11.414,5.289,-11,6.734]);
 // Separate lighting and motor power cabinets. Service bays have a physical cover,
 // hinge knuckles, lock, pilot, row labels and a typed inspection card.
 function cabinet(p,x,y,w,h,access,m=slate,open=false){
  const k=group(p,x,y,0);
  for(const v of [-1,1]){
   box(k,metal,v*w*.29,0,.032,.046,h+.088,.062);
   for(const s of sides)bolt(k,v*w*.29,s*(h*.5+.026),.062,.009);
   const xx=v*.218*w;
   line(k,metal,[xx,h/2,.095],[xx,3.15-y,.095],.014,8);
   line(k,dark,[xx,h/2,.095],[xx,h/2+.008,.095],.018,8)
  }
  box(k,dark,0,0,.139,w,h,.208,.0022);
  box(k,rubber,0,0,.244,w-.022,h-.026,.01);
  box(k,m,0,0,.256,w-.009,h-.011,.016,.0024);
  // A captive swinghandle with a separate barrel and a cast recess.
  const key=group(k,.348*w,.029,.264);
  box(key,metal,0,0,.003,.054,.213,.013,.004);
  box(key,rubber,0,0,.01,.042,.197,.012,.003);
  for(const s of sides)box(key,metal,0,.021+s*.052,.023,.023,.022,.028,.003);
  box(key,edge,0,.019,.038,.019,.139,.014,.003);
  line(key,edge,[0,-.071,.015],[0,-.071,.027],.014,12);
  box(key,rubber,0,-.071,.027,.003,.014,.002);
  for(const v of sides){
   hinge(k,-w*.49,v*.32*h,.246,.096);
   gland(k,v*.218*w,h*.5,.095,.014);
   for(const Y of [.5*h+.153,3.065-y])box(k,metal,v*.218*w,Y,.059,.046,.017,.117)
  }
  const bank=group(k,-.055*w,-.36*h,.265);
  box(bank,dark,0,.044,0,.576*w,.135,.006);
  for(let i=0;i<5;i++){
   box(bank,rubber,0,.025*i-.004,.003,.553*w,.013,.005);
   box(bank,m,0,.025*i+.004,.01,.556*w,.019,.016,.002).rotation.x=-.59
  }
  if(open){
   const u=group(k,-.069*w,.047*h,.266);
   const W=.53*w,H=.242*h;
   box(u,metal,0,0,.012,.559*w,.283*h,.037,.004);
   label(u,'panel',0,0,.032,W,H);
   for(let j=0;j<4;j++){
    const X=w*(j-1.5)*.11,Y=h*.171;
    line(u,dark,[X,Y,-.003],[X,Y,.014],.016,10);
    line(u,j===2?signal:green,[X,Y,.014],[X,Y,.021],.011,10);
    const y=H*(.5-(29+43*j)/182);
    box(u,dark,0,y-H*.053,.034,W*.989,.007,.012);
    for(let i=0;i<8;i++){
     const x=W*((27.5+i*45)/374-.5);
     box(u,i+j===0?red:rubber,x,y,.038,.048*W,.044*H,.016).rotation.x=i+j===0?-.29:.29
    }
   }
   for(const s of sides)for(const t of sides)bolt(u,s*.27*w,t*.126*h,.03,.004);
   equipmentLabel(k,'service',.22*w,-.173*h,.265,w*.224,w*.077)
  }else{
   equipmentLabel(k,'breaker',-.072*w,.16*h,.265,.29*w,.094*w)
  }
  label(k,access,-.082*w,h*.318,.266,w*.376,Math.min(w*.154,h*.170))
 }
 const power=group(hall,-14.2,0,5.811,turn);
 cabinet(power,-.608,1.27,1.008,1.527,'elec',sage,true);
 cabinet(power,.315,1.243,.647,1.578,'tag',slate);
 cage(power,.934,1.778,0,beacon);
 line(power,dark,[.934,1.88,.026],[.934,3.151,.026],.014,7);
 gland(power,.934,1.884,.026,.014);
 gland(power,.934,3.15,.026,.014,-1);
 for(const y of [2.081,2.867]){
  box(power,metal,.934,y,.025,.089,.02,.053);
  for(const t of sides)bolt(power,.934+t*.033,y,.051,.006)
 }
 obstacles.push([-14.2,5.10,-13.88,6.94]);
 const medWall=group(hall,-9.285,lift,14.80);
 cabinet(medWall,.296,1.593,.552,.886,'tag',sage,true);
 cabinet(medWall,-.275,1.211,.436,.978,'elec',metal);
 obstacles.push([-9.91,14.80,-8.70,15.10]);
 // Three cable trays with channel rails, rungs and laced bundles. Feeders run to
 // capped wall glands or into the top of a terminal box.
 function tray(x,y,z,len,yaw){
  const a=group(hall,x,y,z,yaw);
  for(const s of sides){
   box(a,metal,0,0,s*.119,len,.077,.022);
   box(a,galv,0,.037,s*.117,len,.006,.035)
  }
  let num=Math.ceil(len/.179);
  for(let j=0;j<num;j++)box(a,metal,len*((j+.5)/num-.5),-.035,0,.029,.019,.249);
  for(let j=0;j<5;j++)line(a,[dark,blue,rubber,red,rubber][j],[-len*.5,-.009,(j-2)*.036],[len*.5,-.009,(j-2)*.036],.016,6);
  for(const s of sides){
   const w=len*s*.351;
   box(a,dark,w,.014,0,.024,.018,.233);
   for(const v of sides){
    line(a,edge,[w,-.074,.133*v],[w,.414,.133*v],.008,6);
    line(a,galv,[w,-.076,.133*v],[w,-.063,.133*v],.013,6);
    line(a,dark,[w,.328,.133*v],[w,.414,.133*v],.019,8)
   }
   box(a,metal,w,-.048,0,.034,.034,.312);
   const port=(len*.5-.053)*s;
   const split=group(a,port-s*.099,-.009,0);
   box(split,metal,0,0,0,.037,.063,.215);
   for(let j=0;j<5;j++){
    const Z=(j-2)*.036;
    line(split,dark,[-.032*s,0,Z],[-.016*s,0,Z],.018,8)
   }
   if(yaw===turn){
    box(a,slate,port,.041,0,.169,.207,.297,.009);
    box(a,metal,port,-.062,0,.141,.012,.268,.003);
    for(const v of sides){
     const end=y>3?.38:.411;
     line(a,metal,[port,.129,v*.075],[port,end,v*.075],.036,10);
     line(a,edge,[port,.144,v*.075],[port,.179,v*.075],.051,6);
     for(const q of sides)line(a,edge,[port+.053*q,-.067,v*.11],[port+.053*q,-.074,v*.11],.007,6);
     line(a,dark,[port,end-.031,v*.075],[port,end+.005,v*.075],.056,10)
    }
   }else{
    box(a,slate,port,0,0,.132,.096,.264,.002);
    box(a,metal,port,-.052,0,.11,.015,.248);
    if(s>0)for(const v of sides){
     line(a,metal,[port,.035,v*.06],[port,.4,v*.06],.043,10);
     line(a,edge,[port,.048,v*.06],[port,.097,v*.06],.051,6)
    }
   }
  }
  return a
 }
 tray(-13.457,3.838,15.596,3.994,turn);
 tray(-9.101,3.833,15.538,8.46,0);
 tray(-13.11,2.739,5.988,3.117,turn);
 const gallery=group(hall,-6.357,lift,17.60,pi);
 cabinet(gallery,.233,1.177,.877,1.386,'elec',sage,true);
 cabinet(gallery,-.54,1.322,.531,.964,'access',slate);
 obstacles.push([-7.108,17.271,-5.514,17.60]);
 function phone(parent,x,y){
  const h=group(parent,x,y,0);
  box(h,red,0,0,.057,.379,.559,.115,.0027);
  box(h,rubber,-.016,-.016,.119,.254,.323,.016,.002);
  box(h,dark,-.016,-.016,.139,.243,.312,.034,.003);
  box(h,metal,.046,-.016,.157,.097,.14,.012,.002);
  for(let j=0;j<4;j++)for(let i=0;i<3;i++){
   const X=.017+i*.029,Y=.029-j*.03;
   box(h,rubber,X,Y,.164,.027,.027,.006);
   box(h,cream,X,Y,.172,.022,.021,.015,.002);
   controlMark(h,j*3+i,X,Y,.18,.018,.017)
  }
  for(const s of sides){
   for(let i=0;i<4;i++)box(h,rubber,.046,s*(.092+.01*i)-.016,.157,.073,.005,.005);
   for(const side of sides)bolt(h,-.016+.102*s,-.016+side*.141,.155,.005)
  }
  label(h,'call',0,.211,.119,.291,.092);
  equipmentLabel(h,'intercom',.046,.108,.157,.107,.022);
  const handset=group(h,-.077,-.004,0);
  // Raised grip, metal switch hook, two moulded cups and their retaining rings.
  box(handset,rubber,0,0,.219,.051,.23,.044,.009);
  for(const s of sides){
   const Y=.121*s;
   box(handset,metal,0,.092*s,.173,.108,.019,.042,.002);
   for(const t of sides)box(handset,galv,t*.049,.095*s,.196,.011,.025,.023,.002);
   line(handset,dark,[0,Y,.156],[0,Y,.221],.048,16);
   line(handset,rubber,[0,Y,.162],[0,Y,.182],.055,16);
   line(handset,rubber,[0,Y,.214],[0,Y,.24],.042,16);
   line(handset,dark,[0,Y,.239],[0,Y,.244],.035,16);
   for(let i=-1;i<=1;i++)box(handset,rubber,0,Y+i*.009,.244,.041,.004,.002)
  }
  for(let i=-3;i<=3;i++)box(handset,dark,0,i*.015,.241,.033,.004,.002);
  const flex=[];
  for(let j=0;j<=16;j++){
   const t=j/16;
   flex.push([-.077+.211*t,-.164-.364*Math.sin(t*pi)-t*.083,.198-.13*t])
  }
  conduit(h,rubber,flex,.008,8);
  gland(h,-.077,-.166,.198,.009,-1);
  gland(h,.129,-.279,.074,.009,-1);
  line(h,dark,[0,.279,.05],[0,3.156-y,.05],.014,8);
  gland(h,0,.279,.05,.014);
  for(const Y of [.62,1.30])box(h,metal,0,Y,.035,.057,.024,.072)
  equipmentLabel(h,'service',-.014,-.221,.116,.156,.044);
  for(const s of sides)for(const v of sides)bolt(h,.162*s,.242*v,.114,.007)
 }
 // Wrap an existing planar marking round a cylinder without another texture.
 function wrapMark(mesh,w,h,r){
  const [l,v,,,u,t]=mesh.geometry.attributes.uv.array;
  const pos=[],n=[],uv=[],ix=[];
  for(let j=0;j<=12;j++){
   const a=w/r*(j/12-.5),X=Math.sin(a),Z=Math.cos(a);
   for(const side of sides){
    pos.push(X*r,h*.5*side,Z*r);n.push(X,0,Z);
    uv.push(l+(u-l)*j/12,side<0?v:t)
   }
   const i=j*2;
   if(j)ix.push(i-2,i,i+1,i-2,i+1,i-1)
  }
  mesh.geometry=geom(pos,n,uv,ix)
 }
 function extinguisher(parent,x){
  const h=group(parent,x,0,0);
  box(h,red,0,.98,.036,.329,.946,.071,.002);
  box(h,dark,0,.669,.109,.133,.507,.178,.005);
  const z=.191;
  // Rolled foot, deep-drawn shoulder and a separate crimped neck.
  const profile=[[.314,.09],[.319,.099],[.329,.106],[.347,.108],[.943,.108],
    [.966,.104],[.988,.091],[1.007,.071],[1.021,.044],[1.025,.033]];
  const p=[],n=[],uv=[],ix=[],N=24;
  for(let j=0;j<profile.length;j++){
   const [Y,r]=profile[j],a=profile[Math.max(0,j-1)],b=profile[Math.min(j+1,profile.length-1)];
   const d=Math.atan2(a[1]-b[1],b[0]-a[0]);
   for(let k=0;k<=N;k++){
    const X=Math.sin(k*2*pi/N),Z=Math.cos(k*2*pi/N),i=p.length/3;
    p.push(X*r,Y,z+Z*r);n.push(X*Math.cos(d),Math.sin(d),Z*Math.cos(d));uv.push(k/N,Y);
    if(k&&j)ix.push(i-N-2,i-N-1,i,i-N-2,i,i-1)
   }
  }
  h.add(new Mesh(geom(p,n,uv,ix),red));
  line(h,rubber,[0,.312,z],[0,.326,z],.1,N);
  line(h,brass,[0,1.017,z],[0,1.109,z],.034,12);
  line(h,edge,[0,1.02,z],[0,1.043,z],.041,6);
  for(const y of [.373,.884])line(h,dark,[0,y-.014,z],[0,y+.014,z],.111,N);
  box(h,metal,0,.884,z+.112,.063,.04,.013,.002);
  box(h,edge,0,.884,z+.12,.021,.025,.009);
  box(h,dark,.047,1.107,z,.173,.027,.049,.004);
  box(h,rubber,.046,1.14,z,.192,.019,.038,.004).rotation.z=.113;
  line(h,brass,[0,1.073,z],[-.104,1.073,z],.016,8);
  line(h,edge,[-.053,1.073,z],[-.095,1.073,z],.022,6);
  line(h,metal,[0,1.111,z-.031],[0,1.111,z+.045],.007,8);
  loop(h,edge,.021,1.111,z+.046,.021,.003,16);
  line(h,brass,[0,1.073,z+.017],[0,1.073,z+.064],.019,8);
  line(h,metal,[0,1.073,z+.057],[0,1.073,z+.071],.031,20);
  line(h,cream,[0,1.073,z+.07],[0,1.073,z+.073],.027,20);
  for(let i=-4;i<=4;i++){
   const a=i*.39;
   box(h,Math.abs(i)>1?red:green,.02*Math.sin(a),1.073+.02*Math.cos(a),z+.074,.007,.008,.001).rotation.z=-a
  }
  box(h,dark,.001,1.081,z+.075,.002,.023,.002).rotation.z=-.1;
  bolt(h,0,1.073,z+.074,.004,brass);
  conduit(h,rubber,[[-.093,1.073,z],[-.139,1.05,z],[-.184,.916,z],[-.191,.556,z],[-.155,.504,z],[-.139,.518,z],[-.137,.634,z]],.013,8);
  line(h,dark,[-.137,.634,z],[-.137,.835,z],.025,8);
  line(h,metal,[-.137,.641,z],[-.137,.671,z],.028,10);
  line(h,rubber,[-.137,.803,z],[-.137,.841,z],.029,12);
  box(h,dark,-.126,.776,z,.079,.022,.038);
  wrapMark(equipmentLabel(h,'extinguisher',0,.669,z,.196,.104),.196,.104,.11);
  const ticket=group(h,.117,.975,z+.072);
  ticket.rotation.z=-.217;
  box(ticket,cream,0,0,0,.097,.122,.007);
  label(ticket,'ticket',0,-.008,.004,.094,.084);
  bolt(ticket,0,.046,.003,.006,metal);
  line(h,edge,[.017,1.111,z+.046],[.126,1.02,z+.077],.002,6);
  plate(h,'hydrant',0,1.311,.073,.262,.155)
 }
 // Colour-coded risers on the long side of the upper access corridor.
 const risers=group(hall,-10.258,lift,14.803);
 for(const [j,color] of [blue,red,metal,blue,slate].entries()){
  const x=(j-2)*.117;
  line(risers,color,[x,-.004,.089],[x,3.153,.089],.041,14);
  for(const y of [.201,1.044,2.676]){
   line(risers,dark,[x,y-.032,.089],[x,y+.032,.089],.047,14);
   line(risers,galv,[x,y-.017,.089],[x,y+.017,.089],.051,14);
   box(risers,metal,x,y,.031,.053,.024,.065)
  }
  for(const y of [.016,3.13])line(risers,slate,[x,y-.021,.089],[x,y+.021,.089],.053,12)
 }
 for(const y of [.129,.851,2.76])box(risers,metal,0,y,.102,.655,y===.851?.309:.077,.184,.0015);
 box(risers,slate,0,.851,.195,.631,.275,.013,.002);
 for(const x of [-.283,.283])for(const y of [.129,.746,.956,2.76])bolt(risers,x,y,.202,.01);
 equipmentLabel(risers,'water',0,.85,.203,.331,.074);
 obstacles.push([-10.6,14.8,-9.915,15.003]);

 const upperSouth=group(hall,-6.388,lift,14.8);
 phone(upperSouth,.239,1.313);extinguisher(upperSouth,-.531);
 obstacles.push([-7.158,14.8,-5.845,15.106]);
 const lowWall=group(hall,-9.298,lift,17.60,pi);
 phone(lowWall,.24,1.321);extinguisher(lowWall,-.388);cage(lowWall,-.384,1.82,.012,amber);
 obstacles.push([-9.824,17.28,-8.695,17.6]);
 // Ventilation plenum. One moving mesh for all seven twisted blades.
 const ventilation=group(hall,-12.57,lift,17.6,pi);
 const fan=group(ventilation,.14,1.874,0);
 box(fan,metal,0,0,.123,1.154,1.145,.25,.0027);
 box(fan,slate,0,0,.26,1.052,1.05,.041,.0015);
 line(fan,rubber,[0,0,.278],[0,0,.297],.486,28);
 for(const s of sides)for(const q of sides)if(s<0||q>0)bolt(fan,s*.459,q*.458,.282,.022);
 const vanes=[],norm=[],uv=[],ix=[];
 for(let k=0;k<7;k++){
  const a=k*2*pi/7,base=vanes.length/3,ca=Math.cos(a),sa=Math.sin(a);
  for(const [r,v,z] of [[.06,-.035,-.01],[.388,-.038,-.014],[.439,.069,.009],[.402,.183,.017],[.12,.041,.003]]){
   vanes.push(r*ca-v*sa,r*sa+v*ca,z);norm.push(sa*.18,-ca*.18,.984);uv.push(r,v)
  }
  for(let j=1;j<=3;j++)ix.push(base,base+j,base+j+1)
 }
 const rotor=new Mesh(geom(vanes,norm,uv,ix),sage);
 rotor.userData.dynamic=true;rotor.position.set(0,0,.316);fan.add(rotor);
 line(fan,dark,[0,0,.292],[0,0,.379],.106,16);
 line(fan,metal,[0,0,.368],[0,0,.397],.089,20);
 line(fan,dark,[0,0,.396],[0,0,.402],.06,20);
 line(fan,galv,[0,0,.402],[0,0,.414],.042,14);
 bolt(fan,0,0,.413,.023,dark);
 for(let i=0;i<6;i++){
  const X=Math.cos(i*pi/3),Y=Math.sin(i*pi/3);
  bolt(fan,X*.073,Y*.073,.397,.008);
  line(fan,metal,[X*.479,Y*.479,.277],[X*.479,Y*.479,.376],.017,10);
  bolt(fan,X*.479,Y*.479,.374,.013);
 }
 const terminal=group(fan,.413,-.45,.282);
 box(terminal,dark,0,0,0,.19,.129,.062,.003);
 box(terminal,metal,0,0,.035,.178,.121,.016,.002);
 for(const s of sides)for(const t of sides)bolt(terminal,.078*s,.047*t,.043,.005);
 equipmentLabel(terminal,'cabinet',0,0,.044,.138,.049);
 line(terminal,rubber,[0,-.061,0],[0,-.188,0],.014,8);
 line(terminal,rubber,[0,-.188,0],[0,-.188,-.291],.014,8);
 line(terminal,metal,[0,-.188,-.279],[0,-.188,-.231],.028,10);
 gland(terminal,0,-.064,0,.014,-1);
 for(const r of [.151,.209,.273,.329,.39,.45,.476])loop(fan,dark,0,0,.366,r,.007,18);
 for(let i=0;i<6;i++)line(fan,dark,[0,0,.362],[.477*Math.cos(i*pi/3),.477*Math.sin(i*pi/3),.359],.011,6);
 plate(ventilation,'fan',.137,1.071,.012,.678,.195);
 cage(ventilation,-.813,1.9,.015,amber);
 line(ventilation,metal,[-.813,2.005,.028],[-.813,3.163,.028],.014,8);
 for(const s of sides){
  box(ventilation,metal,s*1.176,1.46,.103,.293,2.92,.201,.0025);
  for(let j=0;j<16;j++)box(ventilation,dark,s*1.176,.58+j*.118,.21,.227,.058,.017).rotation.x=.29;
  box(ventilation,dark,1.176*s,2.926,.107,.319,.056,.223);
  box(ventilation,slate,1.176*s,.132,.107,.319,.24,.214)
 }
 obstacles.push([-13.35,17.18,-11.824,17.6]);
 // Exposed conduits and vented ladder rack beside the stair. A clear central
 // passage is maintained even at the inside face of the steel handrails.
 for(const s of sides){
  const a=group(hall,-12.6+1.6*s,0,12.66,-s*turn);
  const coords=[[-2.007,.941],[-1.103,.941],[-1.024,.962],[.896,1.988],[.975,2.009],[2.14,2.009]];
  for(const [x,y] of [[-1.935,.941],[2.068,2.009]]){
   box(a,metal,x*s,y+.253,.064,.151,.647,.14,.006);
   for(const v of sides)bolt(a,s*x,y+.253+.281*v,.135,.014)
  }
  box(a,slate,s*1.49,lift+.078,.016,1.30,.156,.036);
  box(a,metal,s*1.49,lift+.162,.024,1.30,.016,.034);
  for(let i=0;i<3;i++){
   const route=coords.map(([z,y])=>[s*z,y+.253*i,.061]);
   conduit(a,[metal,s<0?green:blue,dark][i],route,.022,8);
   for(const [xx,yy] of [[-.86,1.037],[0,1.494],[.86,1.968],[1.784,2.009]]){
    box(a,edge,s*xx,yy+.253*i,.059,.034,.072,.077,.004)
   }
  }
  for(const z of [-1.208,1.719]){
   const h=z>0?1.068:0;
   cage(a,s*z,h+1.796,.04,amber);
   line(a,metal,[s*z,h+1.885,.056],[s*z,z>0?4.223:3.156,.056],.013,7)
  }
  const x=s*.03;
  plate(a,s>0?'stairs':'clock',x,2.548,.026,.664,.298);
  for(const m of [-1,1]){
   box(a,dark,m*.718,2.785,.028,.072,.834,.051);
   box(a,metal,m*.718,2.785,.058,.031,.834,.023)
  }
 }
 const landingWall=group(hall,-14.2,lift,16.128,turn);
 cabinet(landingWall,-.513,1.322,.677,1.253,'tag',sage,true);
 cabinet(landingWall,.157,1.201,.568,1.021,'elec',slate);
 plate(landingWall,'back',.864,1.736,.021,.478,.213);
 obstacles.push([-14.2,15.615,-13.893,17.061]);
 function update(s,q){
  rotor.rotation.z=-(s.t||0)*6.7;
  const alarm=s.lights===false;
  beacon.emissiveIntensity=alarm?1.9+1.63*Math.sin(s.t*7):1.24;
  tube.emissiveIntensity=alarm?.22:4;
  diffuser.emissiveIntensity=alarm?.14:2.4;
 }
 return {update,obstacles};
}
