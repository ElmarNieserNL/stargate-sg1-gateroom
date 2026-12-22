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
   bolt(h,0,0,.02,.013,brass)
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
  if(!['dial','panel','ticket'].includes(id)){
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
 function dial(id,angle){tag(id,()=>{
  paint(0,0,384,192,'#262725');circle(192,96,88,'#e1dfc8');
  for(let i=0;i<=40;i++){
   const a=pi*(.79+1.42*i/40);
   ink.beginPath();ink.moveTo(192+Math.cos(a)*78,96+Math.sin(a)*78);
   const r=i%5?73:65;ink.lineTo(192+Math.cos(a)*r,96+Math.sin(a)*r);
   ink.strokeStyle=i>32?'#b3362e':'#232725';ink.lineWidth=i%5?1:3;ink.stroke();
   if(i%5===0)text(i*4,96+Math.sin(a)*54,12,'#272927',192+Math.cos(a)*53)
  }
  text('psi',124,14,'#323632');circle(192,96,9,'#171b19');
  const c=Math.cos(angle),s=Math.sin(angle);
  ink.beginPath();ink.moveTo(192-13*c,96-13*s);ink.lineTo(192+71*c,96+71*s);ink.lineWidth=4;ink.strokeStyle='#962827';ink.stroke()
 })}
 dial('dial',-1.18);dial('return',-1.66);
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
 const lining=finish(0x958d88,.014,.81,1),bandSteel=finish(0x897f76,.096,.659),
   sill=finish(0x9d9085,.13,.61),galv=finish(0x918b82,.69,.465,22);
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
 function bearing(z,marker,phase=0){
  for(const d of sides){
   const a=d<0?-fall:.239,b=d<0?-.239:fall;
   roll(tunnel,marker,z,a,b,[[rw+.011,-.019],[ri+.006,-.019],[ri+.006,.019],[rw+.011,.019]]);
   roll(tunnel,sill,z,a,b,[[ri+.012,-.037],[ri+.0009,-.037],[ri,-.0361],[ri,.0361],[ri+.0009,.037],[ri+.012,.037]]);
   roll(tunnel,slip,z,a,b,[[rw,-.046],[rw-.01,-.046],[rw-.01,.046],[rw,.046]]);
   const heel=d*Math.sqrt(ri*ri-axisY*axisY);
   box(tunnel,slip,heel+d*.145,.004,z,.302,.008,.102,.0007);
   // Three welded arc segments meet between bolt groups. Washers seat
   // against the web. Both ends of the through-bolt are visible in motion.
   for(let j=0;j<11;j++){
    if(z<9.5&&j%3!==0)continue;
    const theta=d*(.342+j*.19),x=1.727*Math.sin(theta),y=axisY+1.727*Math.cos(theta);
    line(tunnel,washer,[x,y,z-.023],[x,y,z+.023],z>9.5?.036:.0215,10);
    line(tunnel,z>9.5?galv:slip,[x,y,z-.034],[x,y,z+.034],z>9.5?.028:.018,6)
   }
   for(const t of [.807,1.976]){
    const x=Math.sin(t*d),y=Math.cos(t*d);
    const v=group(tunnel,x*1.728,axisY+1.728*y,z);v.rotation.z=-t*d;
    box(v,slip,0,0,0,.005,.187,.041)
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
  box(stairs,dark,0,y-.105,z-.097,2.558,.139,.032);
  box(stairs,mustard,0,y-.01,z-.13,2.582,.031,.047,.003);
  box(stairs,rubber,0,y+.006,z-.082,2.399,.004,.034);
  for(const s of sides){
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
   box(stairs,dark,X,y+.02,z,.135,.04,.143,.005);
   box(stairs,edge,X,y+.05,z,.075,.057,.076,.003);
   for(const a of sides)line(stairs,metal,[X+a*.05,y+.04,z],[X+a*.05,y+.052,z],.011,6);
   line(stairs,metal,[X,y+.053,z],[X,Y+railTop,z],.027,10);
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
   for(const v of sides)box(h,dark,s*len*.346,.008,v*.147,.049,.044,.008)
  }
  box(h,diffuser,0,-.022,0,len,.012,.22,.0012);
  for(const a of [-.408,-.208,.208,.408])box(h,cream,len*a,-.031,0,.004,.006,.248)
 }
 for(const x of [-5.35,-7,-8.65,-10.30])light(x,2.88,8.8,0,1.223);
 light(-12.6,2.96,8.8,0,1.59);light(-15.34,2.895,8.8,0,1.21);
 light(-6.25,4.028,16.2,0,1.62);light(-9.45,4.028,16.2,0,1.62);light(-12.6,4.028,16.2,0,1.59);
 light(-12.6,2.96,5.86,turn,1.40);light(-12.6,2.96,11.02,turn,.935);light(-12.6,4.028,13.53,turn,1.157);
 function cage(p,x,y,z,m){
  const item=group(p,x,y,z);
  box(item,slate,0,0,0,.17,.213,.066,.0025);
  box(item,m,0,0,.064,.103,.155,.077,.007);
  for(let i=-1;i<=1;i++)box(item,dark,i*.047,0,.108,.008,.171,.011);
  for(const s of sides)box(item,dark,0,s*.081,.07,.131,.014,.104,.003)
 }
 // Curved service-glass light boxes sit between ribs. The lit strip
 // follows the lining, separated from its surround by a recessed gasket.
 function bath(z,d){
  const u=d<0?-2.153:1.752,v=d<0?-1.752:2.153;
  roll(tunnel,slip,z,u,v,[[rw+.001,-.123],[rw-.033,-.123],[rw-.033,.123],[rw+.001,.123]]);
  roll(tunnel,galv,z,u+.009,v-.009,[[rw-.032,-.112],[rw-.039,-.112],[rw-.039,.112],[rw-.032,.112]]);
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
 for(const s of sides){
  box(elevator,liftDoor,s*.353,1.107,.091,.698,2.214,.074,.0014);
  label(elevator,s<0?'well2':'well8',s*.355,1.193,.129,.604,.573);
  box(elevator,slate,s*.353,.17,.13,.688,.259,.004);
  box(elevator,metal,s*.759,1.123,.110,.12,2.246,.221,.002);
  box(elevator,dark,s*.901,1.142,.084,.172,2.284,.169,.0014);
  for(const k of [-1,1])label(elevator,'trim',s*.901,(k+2)*.571,.171,1.142,.167).rotation.z=turn;
  for(const y of [.12,1.14,2.22])bolt(elevator,s*.899,y,.171,.009);
  for(const j of [0,1,2]){
   const x=s*(1.304+j*.056);
   line(elevator,metal,[x,.025,.041],[x,3.172,.041],.015,10);
   for(const y of [.21,1.97])box(elevator,galv,x,y,.048,.045,.02,.046)
  }
  box(elevator,slate,s*1.335,1.314,.099,.26,.471,.130,.002);
  label(elevator,'warning',s*1.335,1.216,.165,.184,.078);
  box(elevator,dark,s*1.335,1.38,.165,.086,.165,.016);
  box(elevator,metal,s*1.335,1.38,.188,.095,.025,.077,.001).rotation.z=.62;
 }
 box(elevator,metal,0,2.246,.122,1.6,.098,.237,.002);
 box(elevator,slate,0,2.371,.084,1.968,.17,.169,.001);
 label(elevator,'headStrip',0,2.37,.171,1.97,.167);
 box(elevator,metal,1.095,1.216,.058,.094,.242,.062,.002);
 line(elevator,dark,[1.095,1.235,.088],[1.095,1.235,.099],.03,12);
 line(elevator,amber,[1.095,1.235,.098],[1.095,1.235,.101],.018,12);
 line(elevator,metal,[1.095,0,.048],[1.095,1.096,.048],.011,8);
 obstacles.push([-13.65,4.4,-11.55,4.657]);

 // The wall at the end of the run uses conduit-fed high voltage safety
 // disconnects. Bent EMT feeders, external handles and conduit nipples
 // connect a bank of different-sized cases, based on set photos 215-2/4.
 const distribution=group(hall,-16.50,0,8.8,turn);
 box(distribution,form,0,1.575,-.080,3.92,3.15,.16);
 const panelPaint=finish(0x90928d,.073,.53),shoe=finish(0x5d5a52,.36,.52);
 function disconnect(p,x,y,w,h,access){
  const c=group(p,x,y,0);
  for(const t of sides){
   box(c,galv,t*w*.39,0,.026,.023,h+.066,.056);
   for(const d of sides)bolt(c,t*w*.39,d*(h*.5+.02),.053,.008)
  }
  box(c,shoe,0,0,.112,w,h,.134,.0018);
  box(c,panelPaint,0,0,.187,w-.004,h-.009,.019,.0012);
  box(c,metal,-.009,.111*h,.198,w*.373,h*.317,.004);
  for(const t of sides)for(const d of sides)bolt(c,t*(w*.5-.015),d*(h*.5-.024),.196,.0063,galv);
  line(c,galv,[-.009,.113*h,.201],[-.009,.113*h,.248],.027,12);
  box(c,dark,-.056,.113*h-.034,.248,.142,.037,.026,.002).rotation.z=.62;
  line(c,red,[-.11,.113*h-.074,.23],[-.11,.113*h-.074,.272],.021,8);
  label(c,'warning',0,-h*.222,.197,w*.698,.075)
 }
 for(const [x,y,w,h,id] of [[-.992,1.33,.247,.429,'elec'],[-.11,1.49,.248,.322,'tag'],[.229,1.49,.242,.322,'tag'],[.978,1.348,.339,.534,'elec']]){
  disconnect(distribution,x,y,w,h,id);
  for(const t of sides){
   const X=x+t*w*.218;
   line(distribution,metal,[X,y+h*.49,.085],[X,3.04,.085],.015,10);
   line(distribution,galv,[X,y+h*.49,.085],[X,y+h*.5+.04,.085],.022,8);
   for(const k of [1.971,2.391])box(distribution,galv,X,k,.053,.041,.018,.112)
  }
  line(distribution,metal,[x,.025,.085],[x,y-h*.49,.085],.011,8);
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
     box(distribution,cream,x-.021,h-.093+j*.059,.155,.026,.008,.006)
   }
   for(const a of [-1,1]){
     const xx=x+.032*a;
     line(distribution,dark,[xx,h+.149,.063],[xx,2.936,.063],.0145,9);
     line(distribution,metal,[xx,.049,.063],[xx,h-.138,.063],.012,8)
   }
   for(const y of [.23,.902,1.47,2.26,2.77])box(distribution,galv,x,y,.048,.12,.021,.082,.0006)
 }
 const drain=distribution;
 for(const [x,offset] of [[-.641,-.142],[-.391,.103]]){
  const route=[[x,-.01,.103],[x,.833,.103],[x+offset*.10,.879,.103],[x+offset*.32,.914,.103],
   [x+offset*.69,.925,.103],[x+offset*.91,.954,.103],[x+offset,1.005,.103],[x+offset,1.303,.103]];
  conduit(drain,red,route,.033,16);
  for(const y of [.205,.766])line(drain,shoe,[x,y-.027,.103],[x,y+.027,.103],.031,8);
  box(drain,panelPaint,x+offset,1.209,.116,.082,.141,.106,.002);
  line(drain,metal,[x+offset,1.209,.066],[x+offset,1.209,.0],.024,9)
 }

 obstacles.push([-16.5,7.545,-16.23,10.13]);

 // Welded service header. Runs between through-wall glands, grouped by function.
 function sleeve(p,x,y,z,axis,r){
  const pt=a=>[x+a*axis[0],y+a*axis[1],z+a*axis[2]];
  line(p,dark,pt(-.026),pt(.026),r+.028,10);
  line(p,edge,pt(-.015),pt(.015),r+.032,10)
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
  path.push([7.394,3.059,z]);
  conduit(main,color,path,r,16);
  for(const x of [-3.34,-1.34,.73,3.15,5.84,7.154]){
   line(main,metal,[x-.032,y,z],[x+.032,y,z],r+.0075,12);
   line(main,galv,[x-.024,y,z],[x+.024,y,z],r+.012,12);
   for(const s of sides)box(main,galv,x,y,z+s*(r+.015),.040,.018,.018)
  }
  if(name){
   for(const x of [-.966,2.411,4.717]){
    const a=group(main,x,y,z,0);
    a.rotation.x=name==='air'?1.23:1.72;
    label(a,name,0,0,r+.001,.315,r*1.03)
   }
  }
 }
 for(const x of [-2.280,-1.126,.872,2.07,3.550,5.025,6.50]){
  // Threaded supports, paired channel uprights and galvanized saddles.
  const ceiling=x>1.60||x<-1.60?2.918:3.15;
  for(const z of [.188,.726]){
   const top=z>.5&&ceiling<3?2.882:ceiling<3?3.036:3.15;
   line(main,galv,[x,2.448,z],[x,top,z],.007,8);
   line(main,metal,[x,top-.064,z],[x,top,z],.016,6);
   box(main,galv,x,top-.037,z,.077,.066,.059);
   if(z>.5&&top<3)line(main,galv,[x,top-.008,z],[x,top+.015,z],.02,8);
   line(main,metal,[x,2.457,z],[x,2.495,z],.015,6)
  }
  box(main,galv,x,2.457,.459,.048,.006,.645);
  for(const s of sides)box(main,galv,x+.021*s,2.475,.459,.005,.033,.645);
  for(const [color,r,z,y] of services){
   if(z<0){
    line(main,galv,[x,y+r,z],[x,ceiling+.081,z],.007,8);
    box(main,galv,x,ceiling-.007,z,.063,.029,.045);
    if(ceiling<3)line(main,galv,[x,ceiling+.072,z],[x,ceiling+.102,z],.021,8);
    line(main,dark,[x-.020,y,z],[x+.020,y,z],r+.003,12);
    line(main,galv,[x-.016,y,z],[x+.016,y,z],r+.007,12)
   }else{
    line(main,galv,[x,y-r,z],[x,2.484,z],.012,6);
    line(main,metal,[x-.016,y,z],[x+.016,y,z],r+.0075,12)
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
   line(main,dark,[x,2.825,z],[x,3.15,z],.012,6)
  }
 }
 // Rising hydraulic station near the elevator. Valve spindles and pressure taps
 // sit proud of the pipe axis. Cylindrical posts meet both the yoke and bonnet.
 function flange(p,x,y,z,r,m){
  line(p,m,[x,y-.021,z],[x,y+.021,z],r,12);
  line(p,rubber,[x,y-.004,z],[x,y+.004,z],r+.003,12);
  for(let k=0;k<6;k++){
   const a=pi*k/3,X=x+.79*r*Math.sin(a),Z=z+.79*r*Math.cos(a);
   line(p,edge,[X,y-.029,Z],[X,y+.03,Z],.008,6)
  }
 }
 function gauge(p,x,y,z,R){
  const g=group(p,x,y,z);
  line(g,brass,[0,-.214,0],[0,-R,.001],.015,8);
  line(g,brass,[0,-.178,0],[0,-.147,0],.024,6);
  line(g,dark,[0,0,-.056],[0,0,.026],R+.006,18);
  line(g,edge,[0,0,.025],[0,0,.04],R+.003,20);
  const [u,v]=cells[x<0?'return':'dial'],positions=[0,0,.041],normals=[0,0,1],uv=[(u+192)/1536,(1-(v+96)/1536)],ii=[];
  for(let k=0;k<=20;k++){
   const t=2*pi*k/20,ax=Math.cos(t),ay=Math.sin(t);
   positions.push(ax*R,ay*R,.041);normals.push(0,0,1);
   uv.push((u+192+91*ax)/1536,1-(v+96-91*ay)/1536);
   if(k)ii.push(0,k,k+1)
  }
  g.add(new Mesh(geom(positions,normals,uv,ii),print))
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
  line(valves,metal,[x,y-.101,z],[x,y+.098,z],r+.027,12);
  line(valves,metal,[x,y,z+.024],[x,y,z+.103],r+.009,10);
  line(valves,brass,[x,y,z+.098],[x,y,z+.159],r*.453,8);
  line(valves,edge,[x,y,z+.117],[x,y,z+.138],.032,6);
  for(const s of sides)line(valves,metal,[x+s*r,y,z+.088],[x+s*.027,y,z+.192],.009,6);
  wheel(valves,x,y,z+.212,r*1.72);
  const token=group(valves,x-.074,y-.178,z+.165);
  token.rotation.z=-.131;
  line(token,brass,[0,.044,0],[.055,.186,-.014],.0025,5);
  box(token,brass,0,0,0,.081,.099,.009,.003);
  bolt(token,0,.035,.005,.006,dark);
  label(token,id,0,-.013,.006,.076,.044);
  if(color!==blue){
   line(valves,brass,[x,y+.286,z],[x,y+.286,z+.149],.016,8);
   line(valves,brass,[x,y+.286,z+.124],[x,y+.286,z+.172],.027,6);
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
   line(k,dark,[xx,h/2,.095],[xx,h/2+.037,.095],.022,8)
  }
  box(k,dark,0,0,.141,w,h,.211,.0018);
  box(k,m,0,0,.251,w-.011,h-.013,.024,.0012);
  box(k,rubber,.34*w,.031,.267,.026,.153,.022,.005);
  line(k,edge,[.342*w,-.016,.291],[.342*w,.076,.291],.009,6);
  for(const v of [-1,1])line(k,edge,[-w*.483,v*.32*h-.036,.25],[-w*.483,v*.32*h+.036,.25],.01,7);
  for(let i=0;i<5;i++){
   box(k,dark,-.055*w,-.36*h+.025*i,.264,.571*w,.008,.009);
   box(k,metal,-.055*w,-.354*h+.025*i,.268,.571*w,.007,.013)
  }
  if(open){
   const u=group(k,-.069*w,.047*h,.266);
   box(u,metal,0,0,.012,.559*w,.283*h,.037,.004);
   label(u,'panel',0,0,.034,.53*w,.242*h);
   for(let j=0;j<4;j++)box(u,j===2?signal:dark,w*(j-1.5)*.11,h*.171,.018,.023,.012,.019)
  }
  label(k,access,-.082*w,h*.318,.266,w*.376,Math.min(w*.154,h*.170))
 }
 const power=group(hall,-14.2,0,5.811,turn);
 cabinet(power,-.608,1.27,1.008,1.527,'elec',sage,true);
 cabinet(power,.315,1.243,.647,1.578,'tag',slate);
 cage(power,.934,1.778,0,beacon);
 line(power,dark,[.934,1.88,.026],[.934,3.151,.026],.014,7);
 obstacles.push([-14.2,5.10,-13.88,6.94]);
 const medWall=group(hall,-9.285,lift,14.80);
 cabinet(medWall,.296,1.593,.552,.886,'tag',sage,true);
 cabinet(medWall,-.275,1.211,.436,.978,'elec',metal);
 obstacles.push([-9.91,14.80,-8.70,15.10]);
 // Two cable trays with channel rails, rungs and laced bundles. Feeders run to
 // capped wall glands or into the top of a terminal box.
 function tray(x,y,z,len,yaw){
  const a=group(hall,x,y,z,yaw);
  for(const s of sides)box(a,metal,0,0,s*.119,len,.077,.022);
  let num=Math.ceil(len/.179);
  for(let j=0;j<num;j++)box(a,metal,len*((j+.5)/num-.5),-.035,0,.029,.019,.249);
  for(let j=0;j<5;j++)line(a,[dark,blue,rubber,red,rubber][j],[-len*.5,-.009,(j-2)*.036],[len*.5,-.009,(j-2)*.036],.016,6);
  for(const s of sides){
   const w=len*s*.351;
   box(a,dark,w,.014,0,.024,.018,.233);
   for(const v of sides)line(a,edge,[w,-.055,.128*v],[w,.414,.128*v],.008,5);
   box(a,metal,w,-.048,0,.034,.034,.308)
   if(yaw===turn){
    const port=(len*.5-.053)*s;
    box(a,slate,port,.041,0,.169,.207,.297,.009);
    box(a,metal,port,-.062,0,.141,.012,.268,.003);
    for(const v of sides){
     const end=y>3?.38:.411;
     line(a,metal,[port,.129,v*.075],[port,end,v*.075],.036,10);
     line(a,dark,[port,end-.031,v*.075],[port,end+.005,v*.075],.056,10)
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
  box(h,dark,-.024,-.016,.124,.246,.317,.053,.0019);
  for(let j=0;j<4;j++)for(let i=0;i<3;i++)box(h,cream,.014+i*.025,.026-j*.026,.157,.017,.016,.018);
  label(h,'call',0,.211,.119,.291,.092);
  box(h,rubber,-.077,-.004,.212,.046,.263,.052,.009);
  for(const s of sides){
   const y=.126*s;
   line(h,dark,[-.077,y,.137],[-.077,y,.221],.048,9);
   line(h,rubber,[-.077,y,.129],[-.077,y,.167],.055,10)
  }
  const flex=[];
  for(let j=0;j<=16;j++){
   const t=j/16;
   flex.push([-.077+.211*t,-.164-.364*Math.sin(t*pi)-t*.083,.198-.13*t])
  }
  conduit(h,rubber,flex,.008,6);
  line(h,dark,[0,.28,.05],[0,3.156-y,.05],.014,8);
  line(h,metal,[0,.28,.05],[0,.32,.05],.022,8);
  for(const s of sides)for(const v of sides)bolt(h,.162*s,.242*v,.114,.007)
 }
 function extinguisher(parent,x){
  const h=group(parent,x,0,0);
  box(h,red,0,.98,.036,.329,.946,.071,.002);
  box(h,dark,0,.669,.109,.133,.507,.178,.005);
  const z=.191;
  line(h,red,[0,.314,z],[0,.946,z],.108,14);
  line(h,red,[0,.927,z],[0,.995,z],.092,14);
  line(h,red,[0,.991,z],[0,1.036,z],.063,12);
  line(h,brass,[0,1.025,z],[0,1.109,z],.034,10);
  for(const y of [.373,.884])line(h,dark,[0,y-.014,z],[0,y+.014,z],.111,14);
  box(h,dark,.047,1.107,z,.173,.027,.049,.004);
  box(h,rubber,.046,1.14,z,.192,.019,.038,.004).rotation.z=.113;
  line(h,brass,[0,1.073,z],[-.104,1.073,z],.016,8);
  conduit(h,rubber,[[-.093,1.073,z],[-.139,1.05,z],[-.184,.916,z],[-.191,.556,z],[-.155,.504,z],[-.139,.518,z],[-.137,.634,z]],.013,8);
  line(h,dark,[-.137,.634,z],[-.137,.835,z],.025,8);
  label(h,'ticket',0,.662,.301,.145,.116);
  box(h,cream,.111,.973,z+.032,.091,.138,.007).rotation.z=-.217;
  label(h,'ticket',.111,.973,z+.037,.085,.133).rotation.z=-.217;
  plate(h,'hydrant',0,1.311,.073,.262,.155)
 }
 // Colour-coded risers on the long side of the upper access corridor.
 const risers=group(hall,-10.258,lift,14.803);
 for(const [j,color] of [blue,red,metal,blue,slate].entries()){
  const x=(j-2)*.117;
  line(risers,color,[x,.017,.089],[x,3.153,.089],.041,12);
  for(const y of [.178,1.02,2.75])line(risers,galv,[x,y-.023,.089],[x,y+.023,.089],.047,12)
 }
 for(const y of [.129,.851,2.76])box(risers,metal,0,y,.102,.655,y===.851?.309:.077,.184,.0015);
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
 for(const s of sides)for(const q of sides)bolt(fan,s*.459,q*.458,.282,.022);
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
 line(fan,metal,[0,0,.368],[0,0,.397],.084,14);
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
