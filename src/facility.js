'use strict';
// A single XZ boundary. Distances are in metres, all dimensions refer to actual clear openings.
const airlocks=[[-4.40,0,8.8,'C-1'],[-4.79,1.068,16.20,'R-1']];
function facilityPlan(){
 const edge=[[-4.36,-4.8],[-4.36,7.96],[-4.82,7.96],[-4.82,7.4],[-11,7.4],[-11,4.4],[-14.2,4.4],[-14.2,7.4],[-16.5,7.4],[-16.5,10.2],[-14.2,10.2],[-14.2,17.6],[-4.94,17.6],[-4.94,17.04],[-4.67,17.04],[-4.67,21.04],[4.67,21.04],[4.67,14.31],[-4.67,14.31],[-4.67,15.36],[-4.94,15.36],[-4.94,14.8],[-11,14.8],[-11,10.2],[-4.82,10.2],[-4.82,9.64],[-4.36,9.64],[-4.36,14.07],[4.4,14.07],[4.4,-4.8]];
 const bounds=edge.map(([x,z],i)=>{let [a,b]=edge[(i+1)%edge.length];return [Math.min(x,a),Math.min(z,b),Math.max(x,a),Math.max(z,b)]});
 const leaves=[],doors=airlocks.map(([x,h,z,id])=>{
   const halves=[-1,1].map(side=>{const leaf=[x-.09,z,x+.09,z];leaves.push(leaf);return leaf});
   for(const k of [-1,1]){
    let start=z+.84*k,end=z+1.31*k;
    bounds.push([x-(h?.24:.48),Math.min(start,end),x+.25,Math.max(start,end)]);
   }
   function sync(){
    const a=door.open=smooth(.087,.945,door.time);
    halves[0][1]=z-.86-.89*a;halves[0][3]=z-.89*a;
    halves[1][1]=z+.89*a;halves[1][3]=z+.86+.89*a;
   }
   function occupied(){let p=nav.player;return p&&Math.abs(p.x-x)<.48&&Math.abs(p.z-z)<1.17}
   const door={x,z,id,h,time:0,open:0,goal:0,
    press(){
     if(door.goal&&occupied())return false;
     door.goal=1-door.goal;return true
    },
    tick(dt){
     if(!door.goal&&door.time>0&&occupied())door.goal=1;
     door.time=clamp(door.time+(door.goal?1:-1)*dt/2.42);sync()
    },reset(){door.goal=door.time=0;sync()}};
   sync();return door
 });
 const nav={edge,bounds,leaves,doors,views:facilityViews().concat(typeof studies4==='undefined'?[]:studies4),height:z=>1.068*clamp((z-11.65)/1.8),
   near(){
    const p=nav.player;
    if(!p)return null;
    for(const d of doors)if(Math.abs(p.x-d.x)<1.84&&Math.abs(p.z-d.z)<1.41)return d;
    if(Math.abs(p.x)<1.13&&p.z>=15.45&&p.z<17.16)return 'terminal';
    return null
   },
   zone(x,z){return z>14.2&&x>=-4.79?'control':x<-4.4?(z>11.1&&z<14.15?'stairs':'hall'):'gate'},
   reset(){for(let door of doors)door.reset()},
   tick(dt){for(let door of doors)door.tick(dt)}
 };return nav
}
function facilityViews(){
 return [
 ['Westwand B28',[-.88,1.63,10.22],[-4.4,1.48,8.72],50],
 ['Drempel C-1',[-1.85,1.55,8.91],[-5,1.34,8.78],55],
 ['Tunnelingang',[-4.97,1.57,8.86],[-13,1.46,8.68],64],
 ['Verdeler',[-12.63,1.63,5.30],[-12.57,1.93,13.50],60],
 ['Installaties',[-12.17,1.56,6.54],[-11.12,1.43,6.05],48],
 ['Kruising',[-14.58,1.54,8.11],[-11.55,1.49,9.46],68],
 ['Sluis R-1',[-7.32,2.50,16.25],[-4.79,2.45,16.22],56],
 ['Toegangscontrole',[-3.61,1.41,7.99],[-4.18,1.32,7.61],34],
 ['Trap omhoog',[-12.54,1.51,9.79],[-12.66,1.85,12.42],62],
 ['Bovenbordes',[-12.62,2.71,15.22],[-12.53,1.46,11.50],60],
 ['Entree regie',[-6.43,2.67,16.24],[-3.6,2.54,16.19],53],
 ['Regiekamer',[-3.95,2.82,16.06],[.55,2.15,16.77],59,11],
 ['Zichtlijn regie',[.36,2.74,16.36],[-.18,2.74,2],44,20],
 ['Observatievenster',[.2,2.95,3.54],[-.1,3.64,14.44],36,12],
 ['Werkstation',[-2.25,2.58,16.27],[-1.42,2.09,15.01],40,10],
 ['CRT',[-.12,2.33,15.85],[0,2.11,15.25],33,19],
 ['Adrescomputer',[.48,2.56,16.28],[0,2.07,15.26],42,5],
 ['Spiegeling',[-2.04,2.78,15.39],[1.76,2.86,13.48],51,20],
 ['Kawoosh uit regie',[.08,2.82,15.87],[0,3.03,0],32,27.1],
 ['Stabiele horizon',[-.3,2.81,16.05],[.16,2.92,0],35,34],
 ['Kawoosh aan de console',[.21,2.709,16.79],[-.13,1.98,0],43,27.1],
 ['Uitzicht van de operator',[-.47,2.704,16.82],[.02,1.72,0],43,34],
 ['Gekleurd licht',[-2.8,2.62,16.92],[.11,2.25,15.1],57,27.1],
 ['Deur en sluis',[-1.42,1.5,8.48],[-4.5,1.36,8.81],54],
 ['Drukregelaars',[-12.39,1.52,6.53],[-11.15,1.257,6.034],51]
 ].map(([name,position,target,fov,age=-1],i)=>({name,position,target,fov,time:age<0?0:54+age,age,doors:[+(i>0&&i<6||i===23),+(i>=10&&i<23)]}))
}
function makeFacility(root){
 const nav=facilityPlan(),linked=[makePassage(root),makeOperations(root)];
 makeIndustry(root);
 const start=root.children.length;linked.push(makeBulkheads(root));
 for(const branch of root.children.slice(start))branch.traverse(o=>{if(o.isMesh)o.material.userData.portal=true})
 nav.obstacles=linked.flatMap(v=>v.obstacles||[]);
 nav.update=(s,q,eye)=>{for(const element of linked)element.update(s,q,eye)};
 return nav
}

// Separate pockets and ball-bearing tracks. Local +Z faces the room.
function makeBulkheads(root){
 const kit=shopMaterials(),{coating,steel,seal,zinc,enamel,powder,burnish,housing,art,label,joint,disc,fixing,decal}=kit;
 const {stripe,skin,reader,threshold}=shutterKit(kit);
 const cement=coating(0x9b9889,1,.05,.87),body=coating(0x536273),ivory=mat(0xe4e4de,.07,.45,0xfffcf1,1.26);
 const movers=airlocks.map(([x,h,z,id],i)=>{
  const hub=joint(root,x,h,z,Math.PI*.5),parts=[];
  const lamp=mat(0x886650,.03,.24,0xf68128,3),inset=i?.12:.38;
  for(const k of [-1,1]){
   const leaf=joint(hub,0,0,0);leaf.userData.dynamic=true;parts.push([leaf,k]);
   b(leaf,body,k*.422,1.207,0,.834,2.378,.136,.002);
   b(leaf,seal,k*.0045,1.207,0,.009,2.375,.146,.0009);
   for(const j of [-1,1]){
    let face=joint(leaf,k*.423,1.207,j*.068,j===1?0:Math.PI);
    skin(face,id,j*k);
    b(face,burnish,k*j*.404,0,.006,.02,2.37,.009,.001)
   }
   // The two hollow pockets end in rubber buffers beyond the retracted panel.
   // Their inner skins are 180 mm apart. A 157.7 mm leaf envelope
   // clears even the 160 mm throat. Close the end, not the mouth.
   b(hub,cement,k*1.794,1.206,(-inset+.108)*.5,.057,2.412,inset+.108);
   b(hub,seal,k*1.757,1.203,0,.022,2.405,.196);
   b(hub,cement,k*1.27,1.206,(-inset-.108)*.5,.88,2.412,inset-.108);
   for(const f of [-1,1]){
    b(hub,housing,k*1.312,1.206,.099*f,.972,2.412,.018);
    b(hub,burnish,k*.842,1.208,.097*f,.028,2.389,.018,.0007);
    b(hub,seal,k*.831,1.206,.09*f,.027,2.387,.009,.0008);
    b(hub,steel,k*.825,1.206,.10*f,.013,2.38,.014,.0008)
   }
   for(const j of [1,-1]){
    const roomSide=!i&&j>0;
    const cover=joint(hub,k*1.435,1.21,j===1?.108:-(i?.122:.383),j===1?0:Math.PI);
    b(cover,seal,0,0,.001,.811,2.391,.012,.0013);
    b(cover,roomSide?powder:housing,0,0,.012,.8,2.378,.015,.0016);
    b(cover,roomSide?enamel:powder,0,0,.02,.779,2.355,.004,.0009);
    for(const d of [-1,1])for(const y of [-1.12,-.63,.66,1.12])disc(cover,zinc,d*.368,y,.022,.025,.008,6);
    for(let n=0;n<4;n++){
     let y=1.073-.023*n;
     b(cover,seal,0,y,.023,.34,.009,.003);
     b(cover,powder,0,y+.004,.027,.342,.01,.012,.0007).rotation.x=.544
    }
   }
  }
  b(hub,cement,0,2.785,-inset+.079,2.912,.77,.145);
  b(hub,housing,0,2.461,-inset*.5,1.82,.12,inset+.21);
  b(hub,steel,0,.003,-inset*.5+.03,1.74,.01,inset+.28);
  for(let j=0;j<4;j++)b(hub,seal,0,.009,.05-j*.056,1.68,.005,.014);
  // Flush tread at the passage edge, clear of the sliding panel guides.
  const lip=-inset-.059;
  b(hub,seal,0,.009,lip,1.68,.003,.085);
  b(hub,zinc,0,.011,lip,1.676,.003,.072);
  for(const s of [-1,1])b(hub,burnish,0,.013,lip+s*.011,1.547,.002,.006);
  for(const x of [-.80,-.403,.403,.80])pipe(hub,steel,[x,.012,lip],[x,.015,lip],.012,8);
  for(const j of [1,-1]){
   const side=joint(hub,0,0,j>0?.019:-inset,j===1?0:Math.PI);
   const fromChamber=!i&&j>0;
   for(const k of [-1,1]){
    const x=k*.944;
    const rear=j>0?.072:-.016;
    b(side,housing,x,1.21,(rear+.1765)*.5,.207,2.422,.1765-rear,.002);
    b(side,burnish,x,1.21,.179,.19,2.422,.009,.0009);
    b(side,steel,k*.852,1.21,.186,.018,2.413,.011,.0008);
    b(side,seal,k*1.037,1.21,.186,.011,2.413,.012,.0008);
    // Flush photoeye, lens recess and cage at two different beam heights.
    for(const y of [.296,.957]){
     b(side,seal,k*.875,y,.191,.047,.077,.013,.0011);
     b(side,zinc,k*.875,y,.2,.043,.073,.008,.001);
     b(side,housing,k*.875,y,.205,.035,.044,.005,.001);
     disc(side,burnish,k*.875,y,.207,.211,.014,14);
     disc(side,seal,k*.875,y,.211,.212,.0105,16);
     disc(side,steel,k*.875,y,.212,.2127,.0064,16);
     disc(side,kit.bakelite,k*.875,y,.2127,.213,.005,16);
     for(const a of [-1,1])fixing(side,k*.875,y+a*.029,.204,.0036)
    }
    // The recessed runners and their backing strips stop just outside
    // the swept volume of each moving leaf, on both sides of the pocket.
    b(side,seal,k*.837,1.205,.122,.025,2.393,.114);
    b(side,zinc,k*.829,1.205,.151,.012,2.388,.024,.001);
    b(side,steel,x,.056,.195,.211,.098,.021,.0017);
    b(side,seal,x,.105,.195,.208,.006,.02);
    for(const dx of [-.074,.074])disc(side,zinc,x+dx,.059,.205,.211,.009,6);
    if(!fromChamber)b(side,stripe,k*.928,.666,.185,1.096,.126,.004).rotation.z=Math.PI*k/2;
    for(const y of [.13,.56,1.054,1.512,1.945,2.327]){
     let a=k*1.012;
     disc(side,burnish,a,y,.183,.186,.014);
     disc(side,zinc,a,y,.186,.193,.009,6)
    }
    if(!fromChamber){
     b(side,burnish,x,2.478,.132,.204,.128,.142,.002);
     b(side,seal,x,2.478,.205,.152,.073,.008,.001);
     b(side,housing,x,2.478,.213,.143,.064,.011,.001);
     b(side,lamp,x,2.478,.219,.119,.034,.008,.0016);
     for(const m of [-1,1])b(side,zinc,x,2.478+m*.011,.224,.128,.002,.003)
    }
   }
   // Guide wheels sit outside the moving panel width.
   for(const sign of [-1,1]){
    const x=sign*.765;
    b(side,seal,x,2.327,.133,.127,.097,.022,.0016);
    b(side,zinc,x,2.327,.153,.117,.086,.02,.0015);
    disc(side,seal,x,2.327,.163,.17,.036,20);
    disc(side,burnish,x,2.327,.17,.176,.03,20);
    disc(side,steel,x,2.327,.176,.18,.021,18);
    disc(side,seal,x,2.327,.18,.181,.012,16);
    disc(side,zinc,x,2.327,.181,.186,.01,6);
    for(const k of [-1,1])fixing(side,x+.049*k,2.327,.163,.0043);
    b(side,steel,x,.04,.119,.128,.045,.089,.0016);
    b(side,seal,x,.063,.12,.128,.006,.088);
    for(const dx of [-.042,.042])disc(side,burnish,x+dx,.041,.163,.17,.007,6)
   }
   b(side,seal,0,2.391,.121,1.66,.025,.106);
   for(const z of [.084,.158])b(side,steel,0,2.382,z,1.657,.016,.018);
   b(side,zinc,0,2.377,.172,1.664,.012,.014,.0008);
   b(side,burnish,0,2.366,.169,1.661,.012,.007);
   for(const z of [.1,.132]){
    b(side,burnish,0,.008,z,1.68,.005,.027);
    b(side,zinc,0,.011,z,1.68,.003,.022,.0005);
    b(side,steel,0,.013,z,1.673,.0017,.005);
    for(const x of [-.625,-.245,.245,.625])pipe(side,seal,[x,.0125,z],[x,.014,z],.005,6)
   }
   for(const k of [-1,1]){
    b(side,burnish,.756*k,2.369,.118,.138,.027,.059,.002);
    disc(side,zinc,.756*k,2.369,.147,.154,.009,6)
   }
   if(fromChamber){
    b(side,burnish,0,2.454,.09,2.099,.103,.188,.0017);
    b(side,zinc,0,2.41,.185,2.096,.016,.009,.0007);
    threshold(side,.279);
   }else{
    b(side,housing,0,2.48,.1,1.702,.157,.176,.0017);
    b(side,steel,0,2.417,.197,1.71,.021,.027,.0009);
    const plate=art(1024,106,(g,w,h)=>{
     g.fillStyle='#252d32';g.fillRect(0,0,w,h);g.fillStyle=i?'#366456':'#81362c';g.fillRect(0,0,164,h);
     label(g,id,82,57,79);label(g,j>0?'TO   GATE   ROOM':i?'CONTROL   ROOM':'GATE   ROOM',590,56,71,'#eceddf',797)
    },.15);
    decal(side,plate,0,2.484,.1885,1.018,.106);
    b(side,ivory,0,2.558,.187,1.12,.011,.017)
   }
   // The pocket is deeper on the corridor side. Bring the mounting plate
   // forward from its actual surface, including the two conduit clips.
   const back=j===1?.108-.019+.022:(i?.122:.383)-inset+.022;
   b(side,seal,1.254,1.321,(back+.122)/2,.217,.378,.122-back,.0015);
   b(side,steel,1.254,1.321,.126,.212,.374,.010,.0015);
   for(const k of [-1,1])for(const d of [-1,1])
    disc(side,zinc,1.254+.091*k,1.321+.173*d,.131,.138,.006,6);
   for(const y of [1.678,2.216,2.527])
    b(side,burnish,1.254,y,(back+.136)/2,y>2.5?.083:.042,y>2.5?.078:.015,.136-back);
   reader(side,lamp)
  }
  return (a,t)=>{
   const green=a>.97,locked=a<.004;
   lamp.emissive.set(green?0x64ffad:locked?0xff4924:0xffae42);
   lamp.emissiveIntensity=green||locked?2.36:1.55+Math.sin(17*t)*1.23;
   for(const [leaf,k] of parts)leaf.position.set(.888*a*k,Math.sin(t*46)*.0015*(a-a*a)*4,0)
  }
 });
 return {update(s){movers.forEach((f,i)=>f(s.doors?.[i]||0,s.t))}}
}
