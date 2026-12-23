'use strict';
// A single closed die-formed sector, cut in metres. The pivot stays in the
// fixed race. There is no animated cutout, change of gauge or tip scaling.
const irisSpecs=Object.freeze({
 count:20, bore:2.299, blank:2.395, pivot:2.451, anchor:-.12882017,
 travel:1.04, clock:.019, crown:.406, overlap:.032, seat:.105,
 thickness:.0105, bevel:.0011, helix:.034, draft:.017, clearance:.0014
});
function makeIris(parent,options={}) {
 const spec={...irisSpecs,...options},N=spec.count,TAU=2*Math.PI,pitch=TAU/N;
 const {sin,cos,hypot}=Math, sat=x=>Math.max(0,Math.min(x,1));
 function ease(a,b,x){x=sat((x-a)/(b-a));return x*x*(3-2*x)}
 const pivot=[spec.pivot*sin(spec.anchor),spec.pivot*cos(spec.anchor)];
 const metal=mat(0x717e86,.74,.46);
 metal.userData.kind=23;
 const group=new Group(),blades=[];group.name='SGC | Iris';group.position.y=3.16;
 group.userData.dynamic=true;parent.add(group);
 // Oriented blank. Across the blank there is a gentle cant and a rolled
 // transition into a stiffer fluted nose. All twenty tools have identical
 // axial datums, including sectors 19 and 0.
 function profile(r){
  const nose=ease(.03,.58,r)*(1-ease(.69,.961,r));
  const lead=spec.crown*(2.374-r)+.163+.117*nose;
  const under=spec.overlap-.012*ease(2.18,spec.blank,r)+Math.pow(Math.max(0,1-r/1.96),1.85)*.4/(r+.16);
  // C1 blend from the narrow heel into the broad rounded tip.
  const limit=1.64,blend=.62,d=Math.max(0,blend-Math.abs(pitch+under-limit));
  const width=Math.min(pitch+under,limit)-d*d/(4*blend);
  const gauge=spec.thickness*Math.min(1,r*1.04);
  return {r,lead,width,nose,gauge}
 }
 function node(row,t,side,bevel=0){
  const {r,lead,width,nose,gauge}=row,a=lead-(1-t)*width;
  const x=r*sin(a),y=r*cos(a),h=.79*x-.6131*y;
  // A stamped shoulder returns into the 1.1 mm break. Its fold dies out
  // before the nose and heel so the adjacent sheet can pass underneath.
  const flange=ease(.69,.875,t)*(1-.31*ease(.93,1,t))*nose;
  const spring=(spec.clearance-.0014)*ease(.04,.64,r)*(t-.5);
  const z=spec.helix*h+spec.draft*Math.tanh(h/.22)+
     spring+.018*flange+.004*ease(.08,.38,r)*(1-ease(1.94,2.38,r))*Math.sin(t*Math.PI)
     -side*gauge+bevel*Math.min(spec.bevel,gauge*.21);
  return [x,y,z]
 }
 function blank(level){
  const p=[],n=[],uv=[],rgb=[],idx=[];
  const samples=[72,52,36,26][level],rows=[];
  for(let i=0;i<=samples;i++)rows.push(profile(spec.blank*(i/samples)**1.37));
  const edge=row=>row.r?Math.min(.035,spec.bevel/(row.r*row.width),row.gauge*.21/(row.r*row.width)):.003;
  const cols=[0,.075,.16,.25,.35,.45,.55,.65,.735,.81,.875,.93,.97,1].filter((t,i)=>!level||t===0||t>=.875||i%(level+1)===0);
  const sample=(row,t,back=0)=>node(row,edge(row)+(1-2*edge(row))*t,back);
  function face(A,B,C,ns,shade){
   let u=sub3(B,A),v=sub3(C,A),z=cross(u,v);if(hypot(...z)<1.e-12)return;
   let fn=unit(z);
   for(let j=0;j<3;j++){
    const q=[A,B,C][j],nm=ns?ns[j]:fn;
    idx.push(p.length/3);p.push(...q);n.push(...nm);
    uv.push(q[1]*.83+q[0]*.37,q[0]*.83-q[1]*.37);
    rgb.push(shade,shade,shade)
   }
  }
  function quad(a,b,c,d,shade=1){face(a,b,c,null,shade);face(a,c,d,null,shade)}
  // Smooth rolled sheet, hard normal splits on the chamfers. Derivatives
  // are evaluated on each face independently, never across the cut edges.
  for(let back=0;back<2;back++){
   let prev;
   for(let i=0;i<=samples;i++){
    const row=rows[i],line=cols.map(t=>{
     const h=Math.max(.001,row.r),r=profile(h);
     const U=sub3(sample(r,t+.0001,back),sample(r,t-.0001,back));
     const V=sub3(sample(profile(h+.0001),t,back),sample(profile(h-.0001),t,back));
     return [sample(row,t,back),unit(back?cross(V,U):cross(U,V))]
    });
    function skin(a,b,c){if(back)[b,c]=[c,b];face(a[0],b[0],c[0],[a[1],b[1],c[1]],back?.91:1)}
    if(prev)for(let k=1;k<line.length;k++){
     skin(prev[k-1],prev[k],line[k]);skin(prev[k-1],line[k],line[k-1])
    }
    prev=line
   }
  }
  const ridge=(row,right)=>[sample(row,right),node(row,right,0,-1),node(row,right,1,1),sample(row,right,1)];
  for(let right=0;right<2;right++){
   for(let j=1;j<=samples;j++){
    const l=ridge(rows[j-1],right),r=ridge(rows[j],right);
    for(let k=0;k<3;k++){
     const side=[l[k],r[k],r[k+1],l[k+1]];if(right)side.reverse();
     quad(...side,k===1?.91:1.18)
    }
   }
  }
  const end=rows[samples],left=ridge(end,0),right=ridge(end,1);
  for(let j=1;j<cols.length;j++){
    const a=cols[j-1],b=cols[j];
    quad(sample(end,a),sample(end,b),sample(end,b,1),sample(end,a,1),.85)
  }
  quad(...left.slice().reverse(),.85);quad(...right,.85);
  // A solid lug grows out of the heel and takes the pin at the measured axis.
  // Its two shoulders seat between the return plate and the thrust washer.
  const lug=(x,y,k)=>{
   const a=spec.anchor,r=spec.pivot+y;
   const X=r*sin(a)+x*cos(a),Y=r*cos(a)-x*sin(a),h=.79*X-.6131*Y;
   return [X,Y,spec.helix*h+spec.draft*Math.tanh(h/.22)-spec.thickness*k]
  };
  const path=[];
  // Bound the chord error of the bore even along the flat heel.
  for(let i=0;i<32;i++){
   const a=i*Math.PI/16,x=cos(a),y=sin(a);
   let d=y>=0?.032:Math.min(.032/Math.abs(x),-.062/y);
   path.push([x*d,y*d])
  }
  const ring=path.map(([x,y])=>{let a=Math.atan2(y,x);return [.0184*cos(a),.0184*sin(a)]});
  for(let i=0;i<path.length;i++){
    let j=(i+1)%path.length;
    const A=k=>lug(...path[i],k),B=k=>lug(...path[j],k),C=k=>lug(...ring[j],k),D=k=>lug(...ring[i],k);
    quad(A(0),B(0),C(0),D(0));quad(D(1),C(1),B(1),A(1));
    quad(A(0),A(1),B(1),B(0));quad(D(0),C(0),C(1),D(1))
  }
  // A stub axle carried with the pressed heel runs in a telescopic
  // guide, keeping its end clear of the next leaf even in the return.
  const spindle=(i,z)=>{
   const a=i*Math.PI/16;return [pivot[0]+.018*cos(a),pivot[1]+.018*sin(a),z]
  };
  for(let i=0;i<32;i++){
   const h=-.071,l=-.152;
   quad(spindle(i,l),spindle(i+1,l),spindle(i+1,h),spindle(i,h),.86);
   face([...pivot,h],spindle(i,h),spindle(i+1,h),null,1);
   face([...pivot,l],spindle(i+1,l),spindle(i,l),null,.84)
  }
  return geom(p,n,uv,new Uint16Array(idx)).setAttribute('color',new Attribute(rgb,3))
 }
 irisCassette(parent,spec);
 const lod=[0,1,2,3].map(blank),mesh=lod[0];
 for(let i=0;i<N;i++){
  const m=new Mesh(mesh,metal);
  m.name='SGC | Iris leaf '+(i+1);m.userData.dynamic=true;m.userData.irisIndex=i;
  blades.push(m);group.add(m)
 }
 // Keep individual transforms available for inspection and CPU validation.
 const pack={lod,blades,level:0,stamp:0,transforms:new Float32Array(4*N)};
 for(const m of blades)m.userData.cluster=pack;
 let current=-1;
 function update(u,q=5,eye){
  const dist=eye?Math.hypot(eye.x,eye.y-3.16,eye.z):0;
  let quality=dist>12?3:dist>7?2:dist>3.7?1:0;
  pack.level=Math.max(q<2?2:q<4?1:0,quality);
  if(q===5&&dist<9)pack.level=0;
  u=Number.isFinite(u)?sat(u):0;
  if(u===current)return;current=u;pack.stamp++;group.visible=u>0;
  const [px,py]=pivot,T=spec.travel*(1-ease(0,1,u));
  const dx=px*(1-cos(T))+py*sin(T),dy=py*(1-cos(T))-px*sin(T);
  // The return track brings the basket forward as the folded nose
  // clears the back of the glyph track. Last 2.2 mm seats the lock.
  const z=spec.seat-.047*(1-ease(.302,.45,u))-.0022*ease(.918,1,u);
  for(let i=0;i<N;i++){
   let a=i*pitch+spec.clock,m=blades[i];
   m.rotation.z=T-a;m.position.set(dx*cos(a)+dy*sin(a),dy*cos(a)-dx*sin(a),z);
   pack.transforms.set([cos(T-a),sin(T-a),m.position.x,m.position.y],i*4)
  }
 }
 update(0);
 return {root:group,blades,update,spec,pivot,blank,get closure(){return current}};
}

// Stationary guide rail. The moving steel passes under the lip, not through
// an alpha test. Each split shoe holds a radial bearing cap and a keeper.
function irisCassette(parent,spec){
 const frame=new Group();frame.position.y=3.16;parent.add(frame);
 const frameSteel=mat(0x51585d,.73,.47),bearing=mat(0x898886,.79,.34),groove=mat(0x242a31,.68,.52);
 for(const m of [frameSteel,bearing,groove]){m.userData.kind=22;m.userData.race=true}
 const n=spec.count,TAU=Math.PI*2,delta=TAU/n;
 function turn(section,m,a=0,b=TAU,count=320){
  let p=[],u=[],nn=[],ids=[];
  for(let k=1;k<section.length;k++){
   let [r0,z0]=section[k-1],[r1,z1]=section[k],dr=r1-r0,dz=z1-z0,d=Math.hypot(dr,dz);
   for(let j=0;j<=count;j++){
    let t=a+(b-a)*j/count,X=Math.sin(t),Y=Math.cos(t),h=p.length/3;
    for(const [r,z] of [[r0,z0],[r1,z1]]){
     p.push(X*r,Y*r,z);nn.push(-dz*X/d,-dz*Y/d,dr/d);u.push(t*2.35,(r+z)*3)
    }
    if(j)ids.push(h-2,h,h+1,h-2,h+1,h-1)
   }
  }
  frame.add(new Mesh(geom(p,nn,u,ids),m))
 }
 const r=spec.bore-.017;
 turn([[r,.131],[r,.137],[r+.061,.143],[r+.098,.138],[r+.12,.139],[r+.122,.131],[r,.131]],groove);
 turn([[r+.01,.136],[r,.139],[r,.152],[r+.004,.156],[r+.014,.156],[r+.017,.153],[r+.018,.136]],bearing);
 turn([[r+.023,.14],[r+.023,.148],[r+.027,.152],[r+.089,.155],[r+.093,.15],[r+.093,.12]],frameSteel);
 turn([[r+.112,.139],[r+.112,.155],[r+.116,.159],[r+.133,.16],[r+.135,.14]],bearing);
 for(let i=0;i<n;i++){
  const t=i*delta+spec.clock+spec.anchor;
  let joint=new Group();frame.add(joint);joint.rotation.z=-t;
  turn([[r+.052,.152],[r+.052,.157],[r+.054,.159],[r+.089,.161],[r+.091,.159],[r+.091,.153]],bearing,t-delta*.48,t+delta*.48,21);
  const x=r+.07;
  for(let s of [-1,1]){
    b(joint,frameSteel,s*.053,x,.163,.012,.033,.007,.0008);
    pipe(joint,groove,[s*.053,x,.166],[s*.053,x,.169],.0053,10)
  }
  pipe(joint,groove,[0,x,.156],[0,x,.164],.023,18);
  pipe(joint,bearing,[0,x,.164],[0,x,.17],.016,16);
  pipe(joint,groove,[0,x,.17],[0,x,.1708],.008,6);
  // Guide bushing. Even at full extension the axle remains inside the
  // bore. Its back seats on the stationary rear plate.
  const bush=(i,k)=>{
   const a=i*Math.PI/16,[R,Z]=[[.0188,-.127],[.0188,-.035],[.0198,-.034],[.023,-.034],[.024,-.035],[.024,-.127]][k];
   return [R*Math.cos(a),spec.pivot+R*Math.sin(a),Z]
  };
  const p=[],n=[],u=[],ids=[];
  for(let i=0;i<32;i++)for(let k=0;k<5;k++){
    const a=bush(i,k),b=bush(i,k+1),c=bush(i+1,k+1),d=bush(i+1,k);
    const dir=unit(cross(sub3(b,a),sub3(c,a))),id=p.length/3;
    for(const v of [a,b,c,d]){p.push(...v);n.push(...dir);u.push(v[0],v[2])}
    ids.push(id,id+1,id+2,id,id+2,id+3)
  }
  joint.add(new Mesh(geom(p,n,u,ids),frameSteel))
 }
}

// Sloped control head. The four isolated feet are on the workstation surface.
// Work in XY on the tray, with positive Z towards the operator.
function makePalm(root){
 const body=new Group(),face=new Group();body.add(face);root.add(body);
 body.userData.product="palm";body.position.set(.617,1.887,15.235);body.rotation.y=-.18;
 face.position.y=.077;face.rotation.x=-1.342;
 const caseM=mat(0x505551,.17,.55),paint=mat(0x928e7d,.13,.51),glass=mat(0x171b1c,.17,.29),pad=mat(0x141717,.01,.77),metal=mat(0x8c9191,.76,.39);
 caseM.userData.kind=2;metal.userData.kind=22;
 for(const x of [-.095,.095])for(const z of [-.116,.116])pipe(body,pad,[x,0,z],[x,.01,z],.012,12);
 b(body,caseM,0,.017,0,.248,.018,.306,.0015);
 // Form the cheeks by extruding the four points of the side section.
 const outline=[[-.153,.022],[.153,.022],[.153,.037],[-.153,.108]];
 let pos=[],normal=[],uv=[],idx=[];
 function plate(a,b,c,d){
  const n=unit(cross(sub3(b,a),sub3(c,a))),i=pos.length/3;
  for(let p of [a,b,c,d]){pos.push(...p);normal.push(...n);uv.push(0,0)}
  idx.push(i,i+1,i+2,i,i+2,i+3)
 }
 const pts=k=>outline.map(([z,y])=>[.123*k,y,z]);
 const L=pts(-1),R=pts(1);
 plate(...L);plate(...R.slice().reverse());
 for(let j=0;j<4;j++)plate(L[j],R[j],R[(j+1)%4],L[(j+1)%4]);
 body.add(new Mesh(geom(pos,normal,uv,idx),caseM));
 b(face,pad,0,0,-.004,.250,.318,.004,.0005);
 b(face,paint,0,0,0,.253,.321,.004,.0007);
 b(face,glass,-.02,.002,.006,.178,.239,.010,.0016);
 b(face,pad,-.02,.002,.011,.166,.228,.003,.0008);
 for(let x of [-.116,.116])for(let y of [-.15,.15]){
   pipe(face,pad,[x,y,.002],[x,y,.0028],.0043);
   pipe(face,metal,[x,y,.0028],[x,y,.004],.00355);
   for(let a of [.43,2.0])b(face,pad,x,y,.0041,.0046,.00072,.00025).rotation.z=a
 }
 // Pressed return over the service grille. Slats have an undercut and
 // leave a real sight line into the dark speaker well at grazing angles.
 glass.userData.kind=20;pad.userData.kind=14;
 b(face,glass,.092,.086,.0027,.037,.060,.0014,.0005);
 for(let i=0;i<14;i++)b(face,paint,.092,.059+i*.00417,.0046,.032,.0022,.0033,.00041).rotation.x=.354;
 for(const d of [-1,1]){
  b(face,paint,.092+.017*d,.086,.0041,.002,.058,.004,.00028);
  b(face,metal,-.02+d*.0836,.002,.012,.002,.223,.003,.00042);
  b(face,glass,-.02,.002+d*.1119,.0126,.164,.0027,.002,.00031);
  // Pressed lower shell, catch at the rear and clamping screw.
  b(body,pad,d*.1236,.023,0,.0013,.0013,.304,.00025);
  for(const z of [-.118,.103]){
    pipe(body,pad,[d*.122,.032,z],[d*.124,.032,z],.0053,16);
    pipe(body,metal,[d*.124,.032,z],[d*.125,.032,z],.0042,16);
    pipe(body,glass,[d*.125,.032,z],[d*.12525,.032,z],.0018,6)
  }
 }
 for(const x of [-.092,.052])for(const y of [.098,-.094]){
  b(face,metal,x,y,.01372,.0076,.00067,.00034);
  b(face,metal,x,y,.01372,.00067,.0076,.00035)
 }
 // Captive wrist ledge just inside the sensor seal.
 b(face,pad,-.021,-.113,.014,.124,.009,.006,.0016);
 for(let j=0;j<21;j++)b(face,glass,-.075+j*.0054,-.113,.0168,.0021,.007,.0014,.00046);
 propLabel46(body,'serial',-.048,.031,-.15334,.071,.015).rotation.y=Math.PI;
 for(let x of [-.124,.124])for(let i=0;i<15;i++)b(body,glass,x,.044,-.131+i*.006,.0023,.019,.0022,.00042);
 const lens=[0x72ffa9,0xffac44,0xff4a25].map((c,i)=>{
    const y=.026-.046*i;
    b(face,glass,.092,y,.006,.036,.034,.01,.0012);
    b(face,metal,.092,y,.011,.032,.030,.0035,.0009);
    const m=mat(c,.025,.32,c,.01);
    b(face,pad,.092,y,.013,.028,.026,.0015,.0006);
    b(face,m,.092,y,.015,.0254,.0236,.0036,.00123);
    for(let k=-5;k<=5;k++)b(face,m,.092+k*.002,y,.0168,.00054,.019,.00048,.00012);
    for(let s of [-1,1])b(face,paint,.092+s*.0152,y,.0128,.0012,.022,.00066,.0003);
    return m
 });
 for(let i=0;i<2;i++){
   let x=.062-.134*i;
   pipe(body,metal,[x,.056,-.149],[x,.056,-.160],.008,8);
   pipe(body,pad,[x,.056,-.160],[x,.056,-.174],.0068);
   pipe(body,metal,[x,.056,-.153],[x,.056,-.156],.012,6);
   pipe(body,caseM,[x,.056,-.156],[x,.056,-.165],.0096,24);
   for(let k=0;k<18;k++){
     let a=k*Math.PI/9,X=x+.00954*Math.cos(a),Y=.056+.00954*Math.sin(a);
     pipe(body,metal,[X,Y,-.157],[X,Y,-.164],.00049,5)
   }
   for(let k=0;k<3;k++)pipe(body,pad,[x,.056,-.17-k*.0025],[x,.056,-.1711-k*.0025],.0079-k*.00063,16);
   const cords=[[x,.056,-.171],[x,.056,-.18],[x+.01,.052,-.202],[x+.027,.033,-.219],[x+.044,.010,-.226],[x+.052,.004,-.226]];
   const last=cords.at(-1);
   if(typeof operatorLead==='function')operatorLead(body,pad,cords,.0037,10);
   else for(let j=1;j<cords.length;j++)pipe(body,pad,cords[j-1],cords[j],.0037,8);
   pipe(body,caseM,last,[last[0],.0001,last[2]],.0125,18);
   pipe(body,pad,[last[0],.0042,last[2]],[last[0],.005,last[2]],.008,16);
 }
 function panel(x,y,z,w,h,size,draw,glow=0){
   const canvas=document.createElement('canvas');canvas.width=size;canvas.height=Math.round(size*h/w);
   const tex=new Texture(canvas);tex.colorSpace='srgb';const m=mat(0xffffff,.07,glow?.255:.63,0xffffff,glow);
   m.map=tex;b(face,m,x,y,z,w,h,.00065);
   const ctx=canvas.getContext('2d');draw(ctx,canvas.width,canvas.height);return {ctx,tex}
 }
 panel(0,.137,.0027,.198,.022,768,(c,w,h)=>{
   c.fillStyle='#242628';c.fillRect(0,0,w,h);c.fillStyle='#dadbc9';c.font='bold 46px Arial';c.fillText('IRIS   CONTROL',29,58);
   c.font='27px Consolas';c.fillText('SGC   /   01',531,54)
 },.105);
 const reader=panel(-.02,.002,.013,.157,.218,384,(c,w,h)=>{
   const bg=c.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#1c352e');bg.addColorStop(.8,'#0c1918');bg.addColorStop(1,'#153428');c.fillStyle=bg;c.fillRect(0,0,w,h);
   c.strokeStyle='#2e5045';c.lineWidth=1;c.beginPath();for(let x=14;x<w;x+=18){c.moveTo(x,0);c.lineTo(x,h)}
   for(let y=14;y<h;y+=18){c.moveTo(0,y);c.lineTo(w,y)}c.stroke();
   c.save();c.translate(9,14);c.lineWidth=3.5;c.strokeStyle='#82c7a2';c.fillStyle='#73b89828';c.beginPath();
   c.moveTo(141,458);c.bezierCurveTo(131,398,96,386,68,337);c.lineTo(22,256);
   c.bezierCurveTo(10,221,41,222,60,243);c.lineTo(106,293);c.lineTo(86,102);
   c.bezierCurveTo(85,71,122,68,128,100);c.lineTo(149,211);c.lineTo(153,51);
   c.bezierCurveTo(153,20,193,23,195,52);c.lineTo(198,206);c.lineTo(223,72);
   c.bezierCurveTo(230,40,265,50,264,80);c.lineTo(247,227);c.lineTo(291,142);
   c.bezierCurveTo(306,113,339,127,329,158);c.lineTo(286,301);c.bezierCurveTo(283,385,250,403,246,458);c.stroke();c.fill();
   c.strokeStyle='#51856e';c.lineWidth=2;for(let i=0;i<4;i++){c.beginPath();c.arc(192,309,14+13*i,0,Math.PI*2);c.stroke()}c.restore();
   c.fillStyle='#a5dabb';c.font='19px Consolas';c.fillText('PALM     /     CONTACT',67,h-24)
 },.47);
 const display=panel(-.006,-.135,.0029,.192,.023,512,()=>{},.78);
 let previous='';
 return {update(s){
   const state=s.irisState||'IRIS_OPEN',index=state==='IRIS_CLOSED'?2:state==='IRIS_OPEN'?0:1;
   let key=state+(index===1?Math.round(s.iris*20):0);
   if(previous===key)return;previous=key;
   lens.forEach((v,i)=>{v.emissiveIntensity=i===index?.94:.003;v.color.setRGB(.083,.072,.062)});
   const c=display.ctx;c.fillStyle='#101917';c.fillRect(0,0,512,64);
   c.fillStyle=['#86edaf','#ffbb64','#ff8061'][index];c.font='bold 37px Consolas';
   c.fillText(state.replace('_',' '),18,44);
   c.font='bold 30px Consolas';c.fillText('SEAL '+String(Math.round(s.iris*100)).padStart(3,'0')+'%',329,42);
   display.tex.needsUpdate=true
 }}
}
