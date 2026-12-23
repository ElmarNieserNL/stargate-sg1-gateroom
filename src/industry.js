'use strict';
// Gateroom sheet metal, pressed keys and turned fittings. Distances in metres.
// Lit doors keep their own kit, since portal visibility is assigned per material.
function shopMaterials(){
 const coating=(rgb,kind=2,m=.09,r=.53)=>{let a=mat(rgb,m,r);a.userData.kind=kind;return a};
 const steel=coating(0xb9bdb8,8,.87,.36),zinc=coating(0x858e91,8,.74,.47),burnish=coating(0x50565a,8,.71,.42),
 seal=coating(0x191d20,14,0,.74),enamel=coating(0x999c97,2,.07,.49),powder=coating(0x7d817f,2,.075,.57),housing=coating(0x31383d),
 bakelite=coating(0x252624,20,.02,.52),red=coating(0xa32a22),brass=coating(0xa48146,8,.76,.35);
 const art=(w,h,draw,light=0)=>{
  let c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d');draw(g,w,h);
  const a=coating(0xffffff,2,.055,.56),tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;a.map=tex;
  if(light){a.emissive=new Color(0xffffff);a.emissiveIntensity=light;a.emissiveMap=tex}
  return a
 };
 const label=(g,str,x,y,size,color='#ecece1',max=900)=>{
  g.font='bold '+size+'px Arial';g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.fillText(str,x,y,max)
 };
 function joint(p,x,y,z,yaw=0){let a=new Group();p.add(a);a.position.set(x,y,z);a.rotation.y=yaw;return a}
 function disc(p,m,x,y,z0,z1,r,n=12){pipe(p,m,[x,y,z0],[x,y,z1],r,n)}
 function fixing(p,x,y,z,r=.0045){
  disc(p,steel,x,y,z-.0005,z+.0017,r,10);
  b(p,seal,x,y,z+.00185,r*1.35,r*.23,.0005).rotation.z=(17*x+37*y)%2.9
 }
 // No copies of the artwork down the sides of the metal backing plate.
 function decal(p,m,x,y,z,w,h){
  const u=w*.5,v=h*.5;
  p.add(new Mesh(geom([x-u,y-v,z,x+u,y-v,z,x+u,y+v,z,x-u,y+v,z],[0,0,1,0,0,1,0,0,1,0,0,1],[0,0,1,0,1,1,0,1],[0,1,2,0,2,3]),m))
 }
 // One atlas for the entire keypad. Tapered skirt, highlight break, separate face.
 const keyAtlas=new Map();
 function keybed(p,layout,W,H,depth,font=40) {
  const id=JSON.stringify([layout,W,H,depth,font]);
  if(keyAtlas.has(id)){p.add(new Mesh(...keyAtlas.get(id)));return}
  const count=layout.length,cols=Math.max(...layout.map(row=>row.reduce((a,t)=>a+(Array.isArray(t)?t[1]:1),0)));
  const w=Math.min(1152,cols*72),h=Math.round(w*H/W),sx=W/cols,sy=H/count;
  const P=[],T=[],U=[],C=[],I=[];
  let image=art(w,h,g=>{
   g.fillStyle='#242524';g.fillRect(0,0,w,h);
   for(let j=0;j<count;j++){
    let left=0;
    for(const k of layout[j]){
     const [txt,span,color,ink]=Array.isArray(k)?k:[k,1];
     const l=left*w/cols,t=j*h/count,dx=span*w/cols,dy=h/count;left+=span;
     if(!txt)continue;
     g.fillStyle=color||'#d8d5c7';g.fillRect(l,t,dx,dy);
     const tone=g.createLinearGradient(0,t,0,t+dy);
     tone.addColorStop(0,'#0000001c');tone.addColorStop(.57,'#ffffff0d');tone.addColorStop(1,'#00000005');
     g.fillStyle=tone;g.fillRect(l,t,dx,dy);
     label(g,txt,l+dx*.5,t+dy*.464,Math.min(dx,dy)*font/100,ink||'#212527',dx*.72);
     const x=-W/2+(left-span/2)*sx,y=H/2-(j+.5)*sy,fw=(span*sx-.0019)/2,fh=(sy-.0018)/2;
     const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
     let last;
     const face=(q,grey)=>{
      let id=P.length/3,normal=unit(cross(sub3(q[1],q[0]),sub3(q[2],q[0])));
      for(const pt of q){
       P.push(...pt);T.push(...normal);U.push(.5+((pt[0]-x)*.98+x)/W,.5+((pt[1]-y)*.98+y)/H);
       C.push(grey,grey,grey)
      }
      I.push(id,id+1,id+2,id,id+2,id+3)
     };
     const lift=count>1?.00062*(count-1-j):0,rake=count>1?(.5-j/(count-1))*.165:0;
     for(const [d,z] of [[0,0],[.00035,.0016],[.001,depth-.001+lift],[.0018,depth+lift]]){
      const cur=corners.map(([a,c])=>[x+a*(fw-d),y+c*(fh-d),z+(z>.002?rake*c*(fh-d):0)]);
      if(last)for(let f=0;f<4;f++){
       const k=(f+1)%4;face([last[f],last[k],cur[k],cur[f]],z===depth?.82:.48)
      }
      last=cur
     }
     face(last,1)
    }
   }
  });
  const geo=geom(P,T,U,I).setAttribute('color',new Attribute(C,3));keyAtlas.set(id,[geo,image]);p.add(new Mesh(geo,image));
 }
 return {coating,steel,zinc,burnish,seal,enamel,powder,housing,bakelite,red,brass,art,label,joint,disc,fixing,decal,keybed}
}
let chamberKit;
function equipmentFinish(){return chamberKit||(chamberKit=shopMaterials())}
function makeIndustry(root){
 const {steel,zinc,burnish,brass,seal,joint}=equipmentFinish();
 // Relief manifold oriented tangentially to each existing gate shoe.
 // The outlet centre is (.353 * side,.420,.353) in clamp coordinates.
 for(const s of [-1,1])for(const high of [false,true]){
  const a=high?.598:-.118,r=high?3.082:3.035;
  const jaw=joint(root,s*r*Math.cos(a),3.16+r*Math.sin(a),0);
  jaw.rotation.z=s*a;
  const stem=(m,y,t,r,n=12)=>pipe(jaw,m,[s*.353,y,.353],[s*.353,t,.353],r,n);
  stem(burnish,.352,.362,.0149,6);stem(zinc,.361,.365,.0137);
  stem(brass,.365,.376,.0141,6);stem(seal,.376,.38,.0115);
  stem(burnish,.38,.409,.0102);
  for(let n=0;n<6;n++)stem(zinc,.38+n*.005,.382+n*.005,.0123,12);
  stem(steel,.409,.413,.012);stem(brass,.413,.419,.01);stem(seal,.419,.420,.0074);
  // Boss, shim and front pin. A hard black socket rather than a polygonal button.
  const x=s*(high?3.012:3.72),y=high?5.392:2.85,z=high?.33:.3435;
  for(const [m,u,t,r,n] of [[burnish,0,.006,.071,20],[zinc,.006,.009,.058,20],[steel,.009,.013,.047,16],[burnish,.013,.029,.035,6],[seal,.029,.03,.021,6]])
   pipe(root,m,[x,y,z+u],[x,y,z+t],r,n);
  for(const k of [-1,1]){
   const h=high?6.31:3.26;
   b(root,burnish,s*4.101,h-.116,k*.457,.036,1.135,.069,.001);
   for(const at of [-.61,-.278,.046,.388]){
    pipe(root,zinc,[s*4.09,h+at,k*.457],[s*4.078,h+at,k*.457],.024,14);
    pipe(root,steel,[s*4.079,h+at,k*.457],[s*4.062,h+at,k*.457],.016,6)
   }
  }
 }
}
// A 7-inch cylinder with a rolled foot, valve block, hose ferrules, lever and gauge.
function makeDryCylinder(p){
 const {steel,zinc,burnish,seal,bakelite,red,brass,art,label,joint,disc,fixing,decal}=equipmentFinish();
 const base=joint(p,0,.713,.236),R=.0889;
 b(base,burnish,0,.275,-.107,.11,.499,.038,.001);
 for(const y of [.103,.412])b(base,zinc,0,y,-.089,.154,.038,.037,.0012);
 const profile=[[0,.074],[.006,.082],[.013,.086],[.023,R],[.459,R],[.47,.0872],[.483,.082],[.494,.073],[.504,.059],[.511,.043],[.517,.025]];
 function surface(m,rows,a0,a1,n,smooth=false){
  const P=[],T=[],U=[],I=[],Y=rows.at(-1)[0]-rows[0][0];
  for(let j=0;j<rows.length;j++){
   let [h,r]=rows[j],prev=rows[Math.max(0,j-1)],next=rows[Math.min(rows.length-1,j+1)];
   let ny=smooth?(prev[1]-next[1])/(next[0]-prev[0]):0;
   for(let i=0;i<=n;i++){
    let a=a0+(a1-a0)*i/n,s=Math.sin(a),c=Math.cos(a),k=P.length/3;
    P.push(s*r,h,c*r);T.push(...unit([s,ny,c]));U.push(i/n,(h-rows[0][0])/Y);
    if(i&&j)I.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
   }
  }
  base.add(new Mesh(geom(P,T,U,I),m))
 }
 surface(red,profile,-Math.PI,Math.PI,36,true);
 const vertical=(m,a,b,r,n=20)=>pipe(base,m,[0,a,0],[0,b,0],r,n);
 vertical(seal,-.004,.012,.0895,36);vertical(red,.51,.525,.026);
 // The retaining straps cross the shoulder and lower skirt clear of the print.
 for(const h of [.089,.43]){
  vertical(burnish,h-.002,h+.017,.0901,36);
  vertical(zinc,h,h+.015,.0909,36);
  const clip=joint(base,.079,h+.007,.044,1.05);
  b(clip,burnish,0,0,.001,.038,.019,.008,.001);
  b(clip,steel,-.004,0,.005,.017,.013,.005,.001);
  fixing(clip,.011,0,.005,.004);
  for(const s of [-1,1]){
    b(base,burnish,s*.061,h+.007,-.083,.014,.025,.052,.001);
    disc(base,zinc,s*.061,h+.007,-.066,-.055,.006,8)
  }
 }
 vertical(burnish,.524,.529,.024);vertical(brass,.528,.543,.022,6);vertical(zinc,.542,.582,.019);
 pipe(base,zinc,[-.04,.561,0],[.025,.561,0],.0145);
 const gauge=art(256,256,g=>{
  g.fillStyle='#e2e0d1';g.fillRect(0,0,256,256);
  for(let j=0;j<27;j++){
   g.save();g.translate(128,128);g.rotate((j-13)*.17);g.fillStyle=j>=10&&j<=16?'#148243':'#c63626';
   g.fillRect(-9,-115,18,26);g.fillStyle='#252424';g.fillRect(-2,-95,4,19);g.restore()
  }
  label(g,'ABC',128,180,28,'#171915');
  label(g,'CHARGE',128,204,15,'#343c39');
 });
 disc(base,brass,0,.561,.012,.032,.019,20);disc(base,steel,0,.561,.032,.036,.018,20);
 disc(base,seal,0,.561,.036,.038,.0172,24);
 disc(base,gauge,0,.561,.038,.0385,.016,24);
 disc(base,burnish,0,.561,.0385,.0398,.0021,16);
 b(base,bakelite,-.00049,.5661,.039,.0009,.011,.0007).rotation.z=.095;
 for(const k of [-1,1]){
  b(base,zinc,.061,.576,k*.011,.115,.008,.003,.001).rotation.z=-.143;
  b(base,burnish,.064,.601,k*.011,.125,.006,.003,.001).rotation.z=.082;
 }
 disc(base,steel,-.013,.587,-.021,.021,.0021,10);
 disc(base,brass,-.013,.587,.014,.018,.0041,10);
 b(base,red,-.039,.575,.019,.013,.022,.005,.001).rotation.z=-.45;
 b(base,burnish,.064,.582,.001,.155,.01,.025,.0012).rotation.z=-.143;
 b(base,bakelite,.061,.604,0,.153,.008,.024,.001).rotation.z=.082;
 b(base,burnish,-.009,.591,0,.011,.036,.016,.001);
 disc(base,steel,-.009,.59,-.017,.02,.0046,10);
 let ring=[];
 for(let i=0;i<=12;i++)ring.push([-.026+.013*Math.cos(i*Math.PI/6),.587+.013*Math.sin(i*Math.PI/6),.02]);
 let hose=[[-.032,.561,0],[-.064,.561,0],[-.087,.556,0],[-.106,.544,0],[-.121,.519,0],[-.124,.494,0],[-.113,.31,0],[-.111,.129,.008]];
 operatorLead(base,seal,hose,.0101,10);
 operatorLead(base,steel,ring,.0017,8,false);
 for(let j=0;j<3;j++)pipe(base,zinc,[-.063-.004*j,.561,0],[-.065-.004*j,.561,0],.0116,12);
 for(const y of [.14,.16])pipe(base,zinc,[-.111,y,.007],[-.111,y+.011,.007],.0135,12);
 pipe(base,burnish,[-.111,.108,.008],[-.111,.12,.008],.016,12);
 pipe(base,seal,[-.111,.041,.008],[-.111,.035,.008],.018,16);
 pipe(base,brass,[-.061,.561,0],[-.034,.561,0],.0138,6);
 pipe(base,burnish,[-.111,.13,.008],[-.111,.112,.008],.0132,12);
 pipe(base,seal,[-.111,.113,.008],[-.111,.041,.008],.016,12);
 b(base,burnish,-.096,.143,0,.057,.024,.025,.001);
 const print=art(384,640,g=>{
  g.fillStyle='#ede9d9';g.fillRect(0,0,384,640);
  g.fillStyle='#b72922';g.fillRect(0,0,384,91);
  label(g,'DRY CHEMICAL',192,50,43,'#fff6e8',322);
  for(let i=0;i<3;i++){
   let x=82+i*112;g.fillStyle=['#287344','#ae2f21','#235482'][i];g.fillRect(x-47,111,93,82);
   label(g,'ABC'[i],x,155,66)
  }
  for(let j=0;j<3;j++){
   let h=219+j*98;g.fillStyle='#1f2c2d';g.fillRect(22,h,66,79);label(g,(j+1)+'',55,h+38,51);
   label(g,['PULL PIN','AIM AT BASE','SQUEEZE'][j],228,h+29,31,'#862527',239);
   label(g,['BREAK SEAL','HOLD HOSE','SWEEP SIDE TO SIDE'][j],228,h+60,21,'#2f3939',239);
  }
  label(g,'20 LB     |     9.07 kg',192,551,30,'#202928');
  for(let j=0;j<76;j++){g.fillStyle='#1c2022';g.fillRect(49+j*3.7,589,1+j%3,28)}
 });
 surface(print,[[.124,.0897],[.404,.0897]],-.96,.96,14);
}

// Four floor consoles. The two different switch and keyboard patterns are
// taken from the pair seen in the 215-console set photograph.
function industrialConsole(p,alternate,wired,{diagnostic,trace,lcd,vernier}){
 const {steel,zinc,burnish,seal,enamel,powder,housing,bakelite,red,brass,art,label,joint,disc,fixing,decal,keybed}=equipmentFinish();
 const sides=[-1,1],panels=equipmentFinish();
 // One floor assembly, including its stepped patch field, can be inspected
 // separately from the wall umbilical in the product-lighting rig.
 if(!wired)p.userData.product='console';
 if(!panels.green){
  panels.green=mat(0x467c4b,.08,.23,0x6eda7e,1.42);
  panels.signal=mat(0x973123,.11,.26,0xd72e0e,.65);
  panels.scale=art(384,288,g=>{
   g.fillStyle='#eee9d5';g.fillRect(0,0,384,288);
   const arc=(r,from,to,color,width)=>{
    g.beginPath();g.strokeStyle=color;g.lineWidth=width;g.arc(192,238,r,from-Math.PI/2,to-Math.PI/2);g.stroke()
   };
   arc(163,-.86,.86,'#22231e',3);arc(169,.53,.86,'#b52f22',11);
   arc(142,-.86,.86,'#393733',1.8);
   for(let i=0;i<=40;i++){
    const a=1.72*i/40-.86,x=Math.sin(a),y=-Math.cos(a);
    g.beginPath();g.moveTo(192+163*x,238+163*y);g.lineTo(192+(i%5?174:185)*x,238+(i%5?174:185)*y);
    g.lineWidth=i%5?2.3:4;g.stroke();
    if(!(i%5))label(g,String(i),192+206*x,238+206*y,21,'#2c2d28',36)
   }
   label(g,'V   DC',192,156,29,'#20211e',94);
   label(g,'BUS   28',74,247,20,'#37362e',103);
   label(g,'CLASS   2',309,247,15,'#34352f',99)
  },.07);
  panels.model=art(256,72,g=>{
   g.fillStyle='#252929';g.fillRect(0,0,256,72);
   label(g,'TELEMETRY',128,20,25,'#d7d2c2',226);
   label(g,'FX   •   28  /  MR-05',128,51,19,'#ccc9bb',222)
  })
 }
 b(p,seal,0,.033,.305,.598,.066,.526,.0014);
 b(p,powder,0,.443,.307,.653,.796,.568,.0017);
 b(p,seal,0,.434,.591,.619,.738,.006);
 b(p,enamel,0,.434,.599,.607,.725,.014,.001);
 b(p,housing,0,.795,.309,.663,.04,.579,.0013);
 for(let x of [-.293,.293])for(let y of [.092,.472,.775])fixing(p,x,y,.606);
 for(let i=0;i<5;i++){
  const y=.157+i*.024;b(p,housing,0,y,.606,.305,.009,.0023);
  b(p,powder,0,y+.006,.612,.31,.011,.015,.001).rotation.x=.53
 }
 // Pinned left hinges with separate rolled leaves and a wire-side return.
 for(const y of [.174,.64]){
  for(const s of sides)b(p,powder,-.304+s*.011,y,.607,.018,.062,.003,.00065);
  pipe(p,burnish,[-.304,y-.034,.611],[-.304,y+.034,.611],.0042,12);
  for(let k=-1;k<=1;k++)pipe(p,zinc,[-.304,y+.021*k-.0097,.611],[-.304,y+.021*k+.0097,.611],.0053,12);
  for(const sy of sides)for(const sx of sides)fixing(p,-.304+sx*.011,y+.018*sy,.6085,.00245)
 }
 for(const s of sides){
  const returnPlate=joint(p,s*.327,.586,.325,s*Math.PI/2);
  b(returnPlate,seal,0,0,0,.307,.221,.003,.0007);
  b(returnPlate,powder,0,0,.002,.303,.217,.002,.00066);
  for(const t of sides)for(const k of sides)fixing(returnPlate,.138*t,.096*k,.003,.004);
  for(let k=-4;k<=4;k++){
    b(returnPlate,housing,0,.019*k,.0037,.23,.008,.0016);
    b(returnPlate,powder,0,.019*k+.004,.007,.233,.009,.009,.001).rotation.x=.64
  }
  for(const t of sides){
   b(p,seal,s*.281,.067,.304+t*.22,.043,.018,.058,.003);
   pipe(p,steel,[s*.281,.015,.304+t*.22],[s*.281,.062,.304+t*.22],.013,8)
  }
 }
 b(p,burnish,.207,.679,.607,.124,.038,.004,.0007);
 decal(p,panels.model,.207,.679,.6094,.119,.034);
 disc(p,steel,-.222,.684,.606,.615,.013,16);b(p,seal,-.222,.684,.6155,.002,.013,.001);
 // Vertical return and two formed side webs. A slanted face closes the cut.
 b(p,powder,0,1.187,.154,.662,.787,.29,.0017);
 // The service doors sit inside the rear clearance of the cabinet. Two
 // rising louvers serve the instrument and the lower power supply.
 const back=joint(p,0,0,.009,Math.PI);
 b(back,seal,0,1.219,.0006,.594,.615,.002,.001);
 b(back,enamel,0,1.219,.0027,.585,.606,.0027,.00076);
 b(back,burnish,0,.423,-.013,.573,.627,.0027,.0008);
 b(back,powder,0,.423,-.011,.564,.617,.0028,.00081);
 for(const side of sides){
   for(const y of [.94,1.22,1.497])fixing(back,side*.273,y,.0042,.0061);
   for(const y of [.134,.412,.705])fixing(back,side*.264,y,-.0093,.0057);
   for(const h of [1.32,.19]){
     const z=h>1?.004:-.009;
     for(let j=0;j<7;j++){
       const y=h+.019*j;
       b(back,seal,side*.118,y,z+.0008,.193,.008,.0018);
       b(back,powder,side*.118,y+.004,z+.0043,.196,.009,.009,.00075).rotation.x=.61
     }
   }
 }
 b(back,burnish,.124,1.052,.005,.193,.083,.002,.00065);
 propLabel46(back,'serial',.124,1.052,.0064,.183,.076);
 propLabel46(back,'hazard',-.142,.378,-.0088,.183,.079);
 b(back,steel,.148,.385,-.008,.144,.103,.004,.001);
 for(const s of sides){
   disc(back,seal,.148+s*.032,.385,-.006,.002,.024,16);
   disc(back,burnish,.148+s*.032,.385,.002,.007,.02,6);
   disc(back,bakelite,.148+s*.032,.385,.007,.01,.015,14);
   for(const k of sides)fixing(back,.148+s*.06,.385+k*.041,-.0056,.0032)
 }
 b(p,seal,0,1.369,.303,.648,.416,.008);
 b(p,enamel,0,1.369,.312,.64,.411,.013,.0012);
 for(let x of [-.306,.306])for(let y of [1.18,1.558])fixing(p,x,y,.3185);
 const screen=joint(p,.019,1.398,.319);
 b(screen,seal,0,0,0,.282,.229,.012,.002);
 b(screen,bakelite,0,0,.008,.274,.222,.012,.002);
 b(screen,burnish,0,0,.014,.257,.206,.006,.001);
 b(screen,seal,0,0,.017,.252,.199,.002);
 decal(screen,alternate?(wired?diagnostic:trace):lcd,0,0,.0184,.241,.187);
 // Steel collar, gasket, pressure indicator and recessed emergency override.
 b(p,bakelite,-.219,1.405,.325,.123,.242,.016,.002);
 b(p,steel,-.219,1.405,.334,.107,.232,.004,.001);
 b(p,housing,-.219,1.466,.337,.096,.095,.005,.001);
 b(p,seal,-.219,1.466,.34,.087,.078,.003);
 const gauge=joint(p,-.219,1.466,.342);
 decal(gauge,panels.scale,0,.001,0,.08,.063);
 const needle=joint(gauge,0,-.019,.0015);
 needle.rotation.z=alternate?-.337:-.36;
 b(needle,bakelite,0,.018,0,.00087,.037,.0007);
 b(needle,red,0,.037,0,.0011,.006,.0008);
 disc(gauge,burnish,0,-.019,.001,.0035,.0048,16);
 fixing(gauge,0,-.019,.0035,.0029);
 for(const s of sides)b(gauge,bakelite,s*.042,0,.001,.003,.072,.006,.00065);
 // Recessed test jacks with a brass contact and a protected selector.
 b(p,burnish,.211,1.44,.321,.067,.135,.007,.0012);
 b(p,enamel,.211,1.44,.325,.061,.129,.003,.0007);
 for(let i=0;i<2;i++){
  const y=1.476-.038*i;
  disc(p,zinc,.211,y,.326,.33,.014,6);
  disc(p,i?bakelite:red,.211,y,.33,.346,.011,14);
  disc(p,brass,.211,y,.346,.347,.006,12);
  disc(p,seal,.211,y,.347,.3476,.004,12)
 }
 // The bat is seated in a threaded sleeve with a washer and lock nut.
 disc(p,zinc,.211,1.398,.326,.3275,.013,16);
 disc(p,steel,.211,1.398,.3275,.333,.011,6);
 for(let k=0;k<4;k++)disc(p,k%2?steel:burnish,.211,1.398,.333+.0009*k,.3339+.0009*k,k%2?.0067:.0073,16);
 propLabel46(p,'selector',.211,1.344,.3267,.058,.011);
 propLabel46(p,'link',.023,1.539,.3192,.163,.012);
 for(let i=0;i<2;i++){
   const x=-.219+(2*i-1)*.025;
   disc(p,seal,x,1.391,.334,.336,.021,20);
   disc(p,bakelite,x,1.391,.346,.349,.014,20);
   for(let j=0;j<7;j++)b(p,panels.green,x+.0028*(j-3),1.391,.353,.0013,.014,.00081,.00028)
 }
 for(const x of [-.141,.177])for(const y of [1.306,1.49])fixing(p,x,y,.3217,.0034);
 pipe(p,steel,[.211,1.398,.331],[.211,1.406,.353],.0035,9);
 pipe(p,bakelite,[.211,1.403,.347],[.211,1.409,.362],.0053,10);
 for(const s of sides)b(p,zinc,.211+s*.019,1.398,.339,.003,.031,.028,.0008);
 for(let k of sides){
  const x=-.219+k*.025;
  disc(p,burnish,x,1.391,.334,.343,.019,14);disc(p,steel,x,1.391,.343,.346,.016,14);
  disc(p,panels.green,x,1.391,.346,.353,.0125,14)
 }
 disc(p,burnish,-.219,1.335,.335,.338,.034,20);
 disc(p,steel,-.219,1.335,.338,.347,.031,20);
 disc(p,seal,-.219,1.335,.347,.352,.026,20);
 disc(p,red,-.219,1.335,.352,.363,.024,24);
 for(let k=0;k<24;k++){
   let f=joint(p,-.219,1.335,.357);f.rotation.z=Math.PI*k/12;
   b(f,red,.024,0,0,.0013,.0021,.008)
 }
 disc(p,panels.signal,-.219,1.335,.363,.364,.02,20);
 disc(p,burnish,.212,1.315,.318,.322,.009);disc(p,alternate?seal:panels.signal,.212,1.315,.322,.325,.006);
 b(p,seal,0,1.224,.325,.438,.08,.018,.002);
 b(p,burnish,0,1.224,.334,.43,.075,.007,.001);
 b(p,bakelite,0,1.224,.338,.415,.066,.005,.001);
 const ivory='#d5d3c5',ochre='#a9762f',wine='#813b38',ash='#4a4b49';
 let bars=['A1','B1','A2','B2','T1','T2','T3','T4','V1','V2','V3','V4','M1','M2','M3','M4'];
 keybed(joint(p,0,1.224,.341),[bars.map((v,i)=>[v,1,alternate&&i>3&&i<12?ash:[ochre,ochre,ash,ivory,wine,wine,wine,wine,ivory,ivory,ash,ash,ivory,ivory,ash,ochre][i],(!alternate&&[3,8,9,12,13].includes(i)||alternate&&[3,12,13].includes(i))?'#1f2020':'#efe9ce'])],.392,.043,.007,33);
 const slant=joint(p,0,.991,.473);slant.rotation.x=-.785398;
 b(slant,powder,0,0,-.038,.663,.47,.074,.0018);
 b(slant,seal,0,0,0,.649,.453,.005);
 b(slant,enamel,0,0,.005,.643,.447,.006,.0008);
 for(const side of sides){
  const x=side*.324;
  for(let y of [-.213,0,.213])fixing(slant,x*.956,y,.008);
  const panel=[ [.819,.259],[1.113,.259],[.82,.552] ];
  const pts=[],norm=[],uv=[],ix=[];
  for(const d of [-1,1]){
   let id=pts.length/3;
   for(const [a,b] of panel){pts.push(x+d*.003,a,b);norm.push(d,0,0);uv.push(a,b)}
   ix.push(id,id+(d===1?1:2),id+(d===1?2:1))
  }
  for(let i=0;i<3;i++){
   const [u,v]=panel[i],[a,b]=panel[(i+1)%3];
   const id=pts.length/3,n=unit([0,b-v,u-a]);
   for(let q of [[-.003,u,v],[-.003,a,b],[.003,a,b],[.003,u,v]]){pts.push(x+q[0],q[1],q[2]);norm.push(...n);uv.push(q[1],q[2])}
   ix.push(id,id+1,id+2,id,id+2,id+3)
  }
  p.add(new Mesh(geom(pts,norm,uv,ix),powder));
  // Raised angled seam between the facer and structural cheek.
  b(slant,powder,side*.327,0,-.003,.009,.466,.023,.001)
 }
 b(slant,alternate?burnish:seal,0,.099,.009,alternate?.524:.466,.142,.004,.001);
 b(slant,alternate?bakelite:enamel,0,.099,.012,alternate?.511:.458,.134,.004,.0008);
 const codes=['ESC F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 PRN','1 2 3 4 5 6 7 8 9 0 - + DEL 7 8 9','Q W E R T Y U I O P [ ] RET 4 5 6','A S D F G H J K L ; : / ? 1 2 3','Z X C V B N M , . / SP UP DN + 0 -'].map(v=>v.split(' '));
 if(!alternate){
  for(const s of sides){
    b(slant,bakelite,s*.207,.101,.018,.008,.116,.009,.0008);
    b(slant,bakelite,0,.101+s*.055,.018,.405,.007,.009,.0008)
  }
  keybed(joint(slant,0,.101,.014),codes.slice(1),.403,.101,.011,50);
  b(slant,seal,0,-.094,.011,.518,.157,.007,.001);
  b(slant,steel,0,-.094,.015,.507,.149,.004,.0008);
  b(slant,bakelite,0,-.094,.019,.493,.14,.006,.0013);
  for(const s of sides)for(const y of [-.154,-.035])fixing(slant,s*.236,y,.022,.003);
  disc(slant,steel,-.164,-.094,.022,.025,.062,24);
  disc(slant,vernier,-.164,-.094,.025,.026,.059,36);
  disc(slant,burnish,-.164,-.094,.026,.032,.029,24);
  disc(slant,bakelite,-.164,-.094,.032,.047,.026,32);
  for(let i=0;i<32;i++){
   const flute=joint(slant,-.164,-.094,.039);flute.rotation.z=i*Math.PI/16;
   b(flute,housing,0,.026,0,.0024,.002,.013)
  }
  disc(slant,burnish,-.164,-.094,.047,.048,.022,30);
  disc(slant,steel,-.164,-.094,.048,.0488,.0051,14);
  disc(slant,seal,-.164,-.094,.0488,.049,.0029,6);
  for(let k=0;k<=24;k++){
   const strip=joint(slant,-.164,-.094,.0264);
   strip.rotation.z=(k-12)*Math.PI/15;
   b(strip,zinc,0,.048,0,k%6?.00057:.00137,k%6?.0046:.008,.00064)
  }
  b(slant,zinc,-.161,-.081,.048,.002,.022,.001).rotation.z=-.22;
  const patterned=Array.from({length:3},(_,j)=>Array.from({length:5},(_,i)=>[String(j*5+i+1),1,j===2&&i===4?ochre:ivory]));
  keybed(joint(slant,-.02,-.094,.022),patterned,.135,.108,.009,47);
  keybed(joint(slant,.141,-.094,.022),[['<','UP','>','IN'],['SEL','DN','CLR','OUT'],['ON','OFF','PWR','SET']].map(row=>row.map(a=>[a,1,'#434745','#eee9d9'])),.146,.089,.009,41)
 }else{
  keybed(joint(slant,0,.126,.014),codes.slice(1,3),.395,.044,.008,51);
  keybed(joint(slant,-.082,.071,.014),[['CAL','T1','T2','IN','OUT','HOLD','AUX','RESET'].map(a=>[a,1,ash,ivory])],.234,.025,.006);
  b(slant,seal,.139,.058,.02,.155,.066,.019,.0015);
  keybed(joint(slant,.139,.058,.03),[[['ON',1,ochre],['OFF',1,ash,ivory],['RST',1,ash,ivory]]],.106,.027,.008);
  b(slant,housing,0,-.099,.014,.563,.161,.012,.001);
  b(slant,bakelite,0,-.099,.022,.549,.148,.005,.0013);
  const main=[codes[0].slice(0,12),codes[1].slice(0,12),codes[2].slice(0,12),codes[3].slice(0,12),['ALT','CTL',[' ',6],'FN','<','>','END']];
  for(const s of sides){
    b(slant,burnish,0,-.099+s*.066,.027,.483,.006,.007,.00083);
    b(slant,burnish,s*.23,-.099,.028,.005,.127,.008,.00075);
    fixing(slant,s*.25,-.099+s*.052,.0245,.0039)
  }
  b(slant,burnish,.129,-.099,.028,.008,.127,.008,.0008);
  keybed(joint(slant,-.054,-.099,.0245),main,.331,.122,.009,49);
  keybed(joint(slant,.185,-.099,.0245),[['IN','-','+'],['7','8','9'],['4','5','6'],['1','2','3'],['0','.','E']],.082,.122,.009,50)
 }

 if(wired){
  for(const k of sides){
   const x=k*.164;
   pipe(p,zinc,[x,1.57,.108],[x,3.239,.108],.016,10);
   for(const y of [1.58,2.067,2.877,3.147])pipe(p,burnish,[x,y,.108],[x,y+.034,.108],.021,10)
  }
  b(p,powder,0,3.249,.073,.469,.173,.146,.002);
  b(p,enamel,0,3.249,.149,.458,.165,.009,.001);
  for(const k of sides)for(const j of sides)fixing(p,k*.212,3.249+j*.071,.154)
 }else{
  disc(back,seal,-.16,.873,0,.004,.042,18);
  disc(back,zinc,-.16,.873,.004,.021,.032,6);
  disc(back,bakelite,-.16,.873,.02,.048,.021,16);
  operatorLead(p,seal,[[.16,.873,-.036],[.16,.873,-.063],[.144,.829,-.097],[.051,.657,-.116],[.006,.62,-.165],[0,.614,-.218],[0,.631,-.252],[0,.67,-.252]],.012,10);
  b(p,zinc,0,.774,-.252,.184,.236,.067,.002);
  const trunk=joint(p,0,.774,-.2855,Math.PI);
  b(trunk,seal,0,0,.001,.18,.23,.0025);
  b(trunk,powder,0,0,.004,.176,.226,.0035,.00075);
  for(const s of sides)for(const k of sides)fixing(trunk,s*.075,k*.101,.006,.0054);
  propLabel46(trunk,'power',0,.032,.006,.142,.042);
  pipe(p,burnish,[0,.64,-.252],[0,.658,-.252],.023,6);
  for(const s of sides){
    b(p,steel,s*.076,.698,-.097,.018,.019,.246,.0012);
    b(p,steel,s*.076,.674,.017,.024,.091,.009,.0007);
    fixing(back,-s*.076,.645,-.002,.005)
  }
 }
}

// Shallow stamped leaves. Reinforcing returns and the gauge of the track are
// physical. Both faces of a moving leaf use a single mesh each, including folds.
function shutterKit(kit){
 const {art,label,seal,zinc,steel,enamel,burnish,disc,fixing,decal,bakelite,housing,joint,keybed}=kit;
 let stripe=art(1024,128,(g,w,h)=>{
  g.fillStyle='#252623';g.fillRect(0,0,w,h);g.fillStyle='#deae38';
  for(let i=-1;i<6;i++){
   let x=i*210;g.beginPath();g.moveTo(x,0);g.lineTo(x+129,128);g.lineTo(x+234,128);g.lineTo(x+105,0);g.fill()
  }
  speckle(g,w,h,1762)
 });
 function speckle(g,w,h,seed){
  const next=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let n=0;n<1500;n++){
   g.fillStyle=next()>.4?'#0c0b1336':'#f6edd537';g.fillRect(next()*w,next()*h,1+next()*3,1+next()*5)
  }
  for(const x of [0,w-12])for(let n=0;n<290;n++){
   g.fillStyle=n%3?'#1e2d3228':'#e8e3cc55';g.fillRect(x+next()*12,next()*h,1+next()*4,next()*11)
  }
 }
 const faces=new Map();
 function skin(p,id,sign){
  if(faces.has(id+sign)){p.add(new Mesh(...faces.get(id+sign)));return}
  const print=art(512,1440,(g,w,h)=>{
   const top=id==='R-1'?'#435857':'#505e70',mid=id==='R-1'?'#5c706e':'#586a80';
   let grad=g.createLinearGradient(0,0,w,0);
   grad.addColorStop(0,top);grad.addColorStop(.33,mid);grad.addColorStop(.76,mid);grad.addColorStop(1,top);
   g.fillStyle=grad;g.fillRect(0,0,w,h);
   const cx=sign<0?w:0;
   g.font='900 399px Arial';g.fillStyle='#dddcd0';g.textAlign='center';g.textBaseline='middle';
   g.fillText(id,cx,677,851);
   g.fillStyle=mid;g.fillRect(0,669,sign<0?w-92:0,6);if(sign>0)g.fillRect(90,669,w-90,6);
   label(g,'LEVEL   28',cx,922,78,'#d7d6cc',667);
   for(const y of [125,1127]){
    g.fillStyle='#191e22';g.fillRect(57,y,398,208);
    g.fillStyle='#798491';g.fillRect(60,y+3,392,202);
    g.fillStyle=top;g.fillRect(63,y+6,386,196);
    // Folded service plates and their recessed fasteners are part of the skin.
   }
   speckle(g,w,h,9780+sign*317);
   for(let j=0;j<2;j++){
    const y=j?h:0;let shadow=g.createLinearGradient(0,y,0,y+(j?-1:1)*189);
    shadow.addColorStop(0,'#10100cc0');shadow.addColorStop(.35,'#130f0a27');shadow.addColorStop(1,'#10110e00');
    g.fillStyle=shadow;g.fillRect(0,0,w,h)
   }
  });
  const P=[],T=[],U=[],I=[],C=[];
  function quad(a,c,d,e,tone=1){
   // Half-depth relief above the 7 mm stamping clears the narrowest throat.
   const pts=[a,c,d,e].map(([x,y,z])=>[x,y,z>.007?.007+(z-.007)*.5:z]);
   const id=P.length/3,normal=unit(cross(sub3(pts[1],pts[0]),sub3(pts[2],pts[0])));
   for(const v of pts){P.push(...v);T.push(...normal);U.push(.5+v[0]/.813,.5+v[1]/2.38);C.push(tone,tone,tone)}
   I.push(id,id+1,id+2,id,id+2,id+3)
  }
  const X=[-.4065,-.316,-.308,.308,.316,.4065],Y=[-1.185,-1.016,-1.006,-.644,-.635,.631,.641,1.012,1.022,1.185];
  let vertex=(i,j)=>[X[i],Y[j],(i===2||i===3)&&(j===2||j===3||j===6||j===7)?.0035:.007];
  for(let j=0;j<Y.length-1;j++)for(let i=0;i<X.length-1;i++)
    quad(vertex(i,j),vertex(i+1,j),vertex(i+1,j+1),vertex(i,j+1));
  // Pressings use the same material/UV field as the leaf, so no additional
  // dynamic draws are needed for the formed flanges, bolts or finger pull.
  const rect=(x,y,w,h,z)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*w*.5,y+v*h*.5,z]);
  const circle=(x,y,r,z)=>Array.from({length:8},(_,k)=>[x+r*Math.cos(k*Math.PI/4),y+r*Math.sin(k*Math.PI/4),z]);
  const bead=(a,c,tone)=>{
   for(let j=0;j<a.length;j++){
    const k=(j+1)%a.length;quad(a[j],a[k],c[k],c[j],tone)
   }
  };
  const button=(x,y,z,r)=>{
   const a=circle(x,y,r,z),b=circle(x,y,r*.84,z+.0017),c=circle(x,y,r*.39,z+.0017),d=circle(x,y,r*.33,z+.0005);
   bead(a,b,.69);bead(b,c,1.77);bead(c,d,.17);
   for(let i=0;i<8;i+=2)quad(d[i],d[i+1],d[(i+2)%8],[x,y,z+.0005],.15)
  };
  for(const y of [-.825,.8265]){
   const a=rect(0,y,.594,.331,.0035),b=rect(0,y,.592,.329,.005),c=rect(0,y,.582,.319,.005);
   bead(a,b,.48);bead(b,c,1.32);quad(...c,.98);
   for(const k of [-1,1])for(const j of [-1,1])button(.267*k,y+.134*j,.005,.009);
  }
  // Carriage pivot and axle plates sit below the guide, inside the pocket.
  for(const x of [-.242,.242]){
   const a=rect(x,1.121,.118,.081,.007),b=rect(x,1.121,.113,.077,.0108);
   bead(a,b,.61);quad(...b,1.42);button(x,1.127,.0108,.026);
   for(const k of [-1,1])button(x+.042*k,1.096,.0108,.0068)
  }
  const pullX=sign*-.291,pullY=-.478;
  const outer=rect(pullX,pullY,.165,.086,.007),lip=rect(pullX,pullY,.16,.081,.013),inner=rect(pullX,pullY,.128,.057,.013),bowl=rect(pullX,pullY,.12,.05,.0075);
  bead(outer,lip,.72);bead(lip,inner,1.84);bead(inner,bowl,.42);quad(...bowl,.135);
  for(const t of [-1,1])button(pullX+.072*t,pullY,.013,.0046);
  const a=rect(pullX,pullY+.016,.129,.015,.008),c=rect(pullX,pullY+.016,.126,.012,.0134);
  bead(a,c,1.12);quad(...c,2.1);
  const face=geom(P,T,U,I).setAttribute('color',new Attribute(C,3));
  faces.set(id+sign,[face,print]);p.add(new Mesh(face,print))
 }
 const legend=art(384,720,(g,w,h)=>{
  g.fillStyle='#93938b';g.fillRect(0,0,w,h);
  label(g,'ACCESS     CONTROL',192,50,27,'#272825',296);
  label(g,'CARD   /   PIN',192,439,20,'#252525',189);
  // Contactless target, status lock/unlock pictograms and service ID.
  g.strokeStyle='#282921';g.lineWidth=3.6;
  for(let i=0;i<3;i++){g.beginPath();g.arc(44,435,7+i*7,-.82,.82);g.stroke()}
  g.fillStyle='#222522';g.fillRect(306,434,22,17);g.strokeRect(310,422,14,16);
  g.fillStyle='#93938b';g.fillRect(316,438,3,7);
  for(let i=0;i<29;i++){g.fillStyle='#343431';g.fillRect(135+4*i,600,i%3+1,19)}
  label(g,'LOCK',98,569,21,'#22231e');label(g,'OVERRIDE',270,569,21,'#22231e');
  label(g,'S E C U R I T Y     •     2 8',192,656,16,'#292929');
  g.fillStyle='#30332f';g.fillRect(54,73,276,2);g.fillRect(54,631,276,2);
  for(let i=0;i<400;i++){g.fillStyle=i%2?'#ffffff0d':'#0000000c';g.fillRect(i*67%380,i*113%720,56,.7)}
 });
 function reader(side,lamp){
  const q=joint(side,1.254,1.321,.147);
  b(q,burnish,0,0,-.013,.176,.327,.071,.0014);
  b(q,seal,0,0,.022,.171,.318,.004);
  b(q,zinc,0,0,.025,.167,.313,.003,.0006);
  decal(q,legend,0,0,.0267,.165,.31);
  for(const a of [-1,1])for(const v of [-1,1])fixing(q,.073*a,.144*v,.0266,.0042);
  b(q,seal,0,.048,.03,.13,.13,.008,.001);
  b(q,bakelite,0,.048,.042,.127,.127,.021,.002);
  b(q,housing,0,.048,.053,.122,.121,.002,.001);
  // Hooded swipe throat, two raised cheeks and a recessed black channel.
  b(q,seal,.002,-.019,.032,.107,.014,.011,.001);
  for(const k of [-1,1]){
   b(q,bakelite,.002,-.019+k*.0042,.038,.105,.0043,.014,.00055);
   b(q,zinc,.002,-.019+k*.0031,.0446,.097,.0012,.0013,.00024)
  }
  for(const k of [-1,1])fixing(q,.054*k,.001,.054,.0026);
  // Sounder port and bezel around the twelve discrete numbered caps.
  for(let i=0;i<5;i++){
   const x=-.048+i*.007;
   b(q,seal,x,.099,.0545,.0033,.0108,.0012,.00023);
   b(q,burnish,x,.104,.0551,.0033,.0015,.0006)
  }
  for(const k of [-1,1])b(q,burnish,.0393*k,.042,.055,.002,.096,.003,.0004);
  for(const k of [-1,1])b(q,burnish,0,.04+k*.05,.055,.077,.0018,.003,.0005);
  // Locator pip on the central key.
  disc(q,enamel,0,.044,.06115,.06185,.00124,10);
  b(q,seal,0,.04,.055,.076,.097,.003,.0006);
  keybed(joint(q,0,.04,.0565),['123','456','789','*0#'].map(row=>[...row].map(c=>[c,1,'#414342','#f0efdd'])),.071,.093,.005,59);
  disc(q,seal,.047,.099,.053,.055,.0062,18);
  disc(q,steel,.047,.099,.055,.056,.005,18);
  disc(q,lamp,.047,.099,.056,.0574,.0037,18);
  disc(q,lamp,.047,.099,.0574,.058,.0031,18);
  for(const x of [-.057,.057])fixing(q,x,.109,.054,.0027);
  disc(q,burnish,-.04,-.058,.026,.03,.016,24);
  disc(q,steel,-.04,-.058,.03,.033,.0144,24);
  disc(q,seal,-.04,-.058,.033,.0341,.0129,24);
  disc(q,lamp,-.04,-.058,.0341,.0367,.0109,24);
  disc(q,lamp,-.04,-.058,.0367,.0375,.0094,24);
  disc(q,seal,.033,-.058,.026,.029,.017,20);
  disc(q,steel,.033,-.058,.029,.037,.015,24);
  disc(q,burnish,.033,-.058,.037,.0374,.011,20);
  disc(q,zinc,.033,-.058,.0374,.038,.0095,24);
  b(q,seal,.033,-.058,.0385,.0029,.013,.001);
  b(q,seal,.031,-.055,.0386,.003,.003,.001);
  b(q,seal,.0351,-.0603,.0386,.0023,.0029,.001);
  for(const k of [-1,1])b(q,seal,.033+.012*k,-.058,.0374,.0018,.0036,.0006);
  b(q,burnish,0,.157,.002,.047,.009,.038,.0009);
  for(const y of [.191,1.12]){
   pipe(q,seal,[0,y,.002],[0,y+.008,.002],.0138,12);
   for(let i=0;i<3;i++)pipe(q,zinc,[0,y+i*.003,.002],[0,y+i*.003+.0013,.002],.0145,14)
  }
  pipe(q,zinc,[0,.159,.002],[0,1.168,.002],.0115);
  for(const y of [.162,1.129])pipe(q,burnish,[0,y,.002],[0,y+.031,.002],.016,6);
  for(const y of [.357,.895]){
   b(q,steel,0,y,.002,.047,.013,.028,.0008);
   for(const a of [-1,1])fixing(q,a*.018,y,.016,.0024)
  }
  b(q,burnish,0,1.206,0,.102,.093,.056,.0016);
  b(q,seal,0,1.206,.028,.1,.091,.002);
  b(q,zinc,0,1.206,.031,.097,.087,.007,.0008);
  for(const k of [-1,1])for(const h of [-1,1])fixing(q,k*.04,1.206+h*.035,.0345,.0034)
 }
 function threshold(p,z){
  b(p,seal,0,.004,z,1.918,.013,.227,.0008);
  const tread=joint(p,0,.012,z);tread.rotation.x=-Math.PI*.5;
  decal(tread,stripe,0,0,0,1.899,.207);
  for(let k of [-1,1]){
   b(p,zinc,0,.013,z+k*.108,1.91,.004,.008,.00072);
   b(p,burnish,0,.008,z+k*.112,1.913,.007,.013,.0007);
   for(const x of [-.882,-.516,0,.516,.882]){
    pipe(p,burnish,[x,.012,z+k*.092],[x,.013,z+k*.092],.0082,10);
    pipe(p,steel,[x,.013,z+k*.092],[x,.014,z+k*.092],.0068,10);
    b(p,seal,x,.0142,z+k*.092,.009,.0006,.0019).rotation.y=x*3+k*.86
   }
  }
 }
 return {skin,reader,threshold,stripe}
}
function makeEastBulkhead(p){
 const kit=equipmentFinish(),{seal,burnish,steel,powder,joint}=kit;
 const {skin,threshold}=shutterKit(kit);
 b(p,seal,0,1.224,.025,1.97,2.447,.05);
 for(const sign of [-1,1]){
  b(p,powder,sign*.421,1.205,.083,.833,2.39,.062,.002);
  skin(joint(p,.421*sign,1.205,.114),'C-2',sign);
  b(p,burnish,sign*.89,1.213,.097,.097,2.422,.196,.0015);
  b(p,steel,sign*.855,1.213,.196,.013,2.42,.006);
  b(p,seal,sign*.932,1.213,.195,.015,2.42,.011);
  for(const y of [.225,1.18,2.21])pipe(p,steel,[sign*.892,y,.196],[sign*.892,y,.201],.009,6)
 }
 b(p,burnish,0,2.441,.099,1.88,.085,.197,.0014);
 b(p,seal,0,2.404,.197,1.854,.013,.005);
 threshold(p,.287)
}
