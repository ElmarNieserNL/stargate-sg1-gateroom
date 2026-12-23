'use strict';
function makeDeck(root){
 const M=(k,...args)=>{let m=mat(...args);m.userData.kind=k;return m};
 const paint=M(2,0x434d52,.43,.48),dark=M(2,0x2b3134,.43,.54),
       zinc=M(8,0x838785,.70,.38),steel=M(8,0x919597,.78,.26),
       black=M(0,0x151718,.25,.6),rubber=M(14,0x212321,.08,.72),
       red=M(2,0x8e2228,.24,.374),red2=M(2,0x390e14,.23,.47),faceRed=M(2,0xb52c32,.19,.365),
       lip=M(2,0xd06768,.28,.31),
       deck=M(2,0x626e74,.50,.44),grate=M(15,0xababaa,.63,.355),
       skid=M(6,0x6a7074,.55,.49),floor=M(5,0x646668,.11,.46),
       edge=M(0,0x272b2e,.16,.66),band=M(8,0x999995,.72,.315),
       strip=M(0,0xe3dece,.01,.42,0xfffcf4,2.08),enamel=M(2,0xaaa79a,.23,.47),
       rib=M(2,0x51534d,.29,.49),bearing=M(8,0x393e3f,.6,.34);
 const B=(...a)=>b(root,...a),P=(...a)=>pipe(root,...a),both=[-1,1];
 let seed=480183;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const add=(a,b,t)=>a.map((v,i)=>v+t*b[i]);
 // Smooth tubes. Transport the profile between successive tangents, no end discs inside elbows.
 function tube(parent,m,path,r,segments,tangents){
  let p=[],n=[],u=[],i=[],side;
  for(let j=0;j<path.length;j++){
   let f=tangents?tangents[j]:unit(sub3(path[Math.min(j+1,path.length-1)],path[Math.max(0,j-1)]));
   side=side?unit(add(side,f,-dot(side,f))):unit(cross(Math.abs(f[1])>.9?[0,0,1]:[0,1,0],f));
   let up=cross(f,side);
   for(let k=0;k<segments;k++){
    let a=k*2*Math.PI/segments,v=side.map((x,h)=>x*Math.cos(a)+up[h]*Math.sin(a));
    p.push(...add(path[j],v,r));n.push(...v);u.push(k/segments,j/(path.length-1));
    if(j){
     let b=(j-1)*segments+k,c=(j-1)*segments+(k+1)%segments;
     i.push(b,c,b+segments,b+segments,c,c+segments)
    }
   }
  }
  parent.add(new Mesh(geom(p,n,u,i),m))
 }
 // A circular centreline fillet between each pair of straights. Keep cross sections
 // normal to the straight runs even when a short bend meets a long sloping rail.
 function rail(x,points,r=.026,R=.097,m=steel,N=18){
  const line=points.map(([y,z])=>[x,y,z]),path=[line[0]],tan=[unit(sub3(line[1],line[0]))];
  for(let j=1;j<line.length-1;j++){
   let v=line[j],inlet=sub3(v,line[j-1]),outlet=sub3(line[j+1],v);
   let a=unit(inlet),b=unit(outlet),c=Math.min(.999999,Math.max(-.999999,dot(a,b)));
   let angle=Math.acos(c),across=unit(add(b,a,-c));
   let d=Math.min(R*Math.tan(angle/2),.42*Math.hypot(...inlet),.42*Math.hypot(...outlet));
   let radius=d/Math.tan(angle/2),q=add(v,a,-d),K=Math.ceil(angle*5);
   for(let k=0;k<=K;k++){
    let t=k/K*angle,st=Math.sin(t),ct=Math.cos(t);
    path.push(add(add(q,a,radius*st),across,radius*(1-ct)));
    tan.push(a.map((x,h)=>x*ct+across[h]*st))
   }
  }
  path.push(line[line.length-1]);tan.push(unit(sub3(line[line.length-1],line[line.length-2])));
  tube(root,m,path,r,N,tan)
 }
 // Open bar grating. The 1999 photo shows bright ties at roughly 100 mm in the walking direction.
 // Individual shoulders catch raking light. All bar ends sit inside the steel frame.
 function panel(parent,x,y,z,w,l,nx,nz,h=.032){
  let longPanel=l>.32;
  let p=[],n=[],uv=[],indices=[],color=[];
  function flat(axis,offset,span,width,depth,top){
   const b=width/2,d=axis&&!longPanel?0:.00105;
   // Longitudinal ties pick up the handrail light. Deep transverse bars
   // lose fill against the bearer and where the gate crosses the landing.
   const run=parent!==root;
   let shade=(.88+.22*rnd())*(longPanel?(axis?.352:1.26):(axis?.86:1));
   if(longPanel){
    if(!run)shade*=.84-.29*Math.exp(-2.01*Math.abs(z));
    if(axis)shade*=1-.49*Math.exp(-Math.max(0,l*.5-Math.abs(offset))/.066);
    else if(run)shade*=1-.17*Math.exp(-Math.abs(offset)/.047)
   }
   const pts=[[-b,-depth,.31],[-b,-d,.69],...(d?[[-b+d,0,.96],[b-d,0,.96]]:[]),[b,-d,.69],[b,-depth,.31],[-b,-depth,.31]];
   for(let k=1;k<pts.length;k++){
    let [u0,v0]=pts[k-1],[u1,v1]=pts[k],a=unit([v0-v1,u1-u0,0]),start=p.length/3;
    // Only split the upper face of the long ties. Extra samples close to
    // either end darken the short run over each supporting cross-member.
    const transition=!axis&&longPanel&&k===3;
    const cuts=transition?[-1,-.815,.815,1]:both;
    for(let j of [k-1,k])for(let s of cuts){
     const [q,t,shadeEdge]=pts[j],u=q+offset,v=s*span/2;
     p.push(x+(axis?-v:u),y+top+t,z+(axis?u:v));
     n.push(axis?0:a[0],a[1],axis?a[0]:0);
     uv.push((s+1)*.5,j-k+1);
     let g=shade*(axis&&!longPanel&&k===2?.99:shadeEdge);
     if(transition&&Math.abs(s)===1)g*=.46;
     color.push(g,g,g)
    }
    for(let j=1;j<cuts.length;j++){
     let a0=start+j-1,a1=a0+cuts.length;
     indices.push(a0,a0+1,a1,a1,a0+1,a1+1)
    }
   }
  }
  if(longPanel){
   nx=Math.round(w/.099);
   nz=Math.round(l/.032)
  }
  for(let j=0;j<nx;j++)flat(0,w*((j+.5)/nx-.5),l,longPanel?.0096:.0078,longPanel?.013:h,0);
  for(let j=0;j<nz;j++)flat(1,l*((j+.5)/nz-.5),w,longPanel?.0078:.0085,longPanel?h:.011,-.0011);
  let geo=geom(p,n,uv,indices).setAttribute('color',new Attribute(color,3));
  parent.add(new Mesh(geo,grate))
 }
 function pad(x,y,z,m=paint){
  B(dark,x,y+.007,z,.146,.014,.15,.003);
  B(m,x,y+.021,z,.136,.021,.143,.004);
  P(bearing,[x,y+.03,z],[x,y+.074,z],.042,14);
  P(zinc,[x,y+.071,z],[x,y+.081,z],.044,14);
  for(let dx of both)for(let dz of both){
   let a=x+.048*dx,t=z+.05*dz;
   P(zinc,[a,y+.031,t],[a,y+.043,t],.0108,6)
  }
 }
 function paintMap(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const ctx=c.getContext('2d');draw(ctx,w,h);
  return new Texture(c)
 }
 // The top face has U along Z and V along X. Scuffs follow the doors, the walk lanes
 // and the arc made by a wheeled load turning in front of the bottom step.
 floor.map=paintMap(1536,1024,(ctx,w,h)=>{
  ctx.fillStyle='#f9f9f9';ctx.fillRect(0,0,w,h);
  ctx.translate(w*4.83/19.01,h/2);ctx.scale(w/19.01,-h/8.85);
  function stroke(col,alpha,width,z,x,endZ,endX){
   ctx.strokeStyle=col;ctx.lineWidth=width;ctx.globalAlpha=alpha;
   ctx.beginPath();ctx.moveTo(z,x);ctx.lineTo(endZ,endX);ctx.stroke()
  }
  for(let i=0;i<6900;i++){
   let z=rnd()*19.01-4.83,x=rnd()*8.85-4.425,a=rnd()*Math.PI,dist=.013+.19*Math.pow(rnd(),6);
   stroke(rnd()<.7?'#242629':'#fff',.03+.29*rnd(),.002+.008*rnd(),z,x,z+dist*Math.cos(a),x+dist*Math.sin(a))
  }
  for(let s of both){
   for(let j=0;j<800;j++){
    let x=s*(3.04+(rnd()+rnd()-1)*.41),z=1+rnd()*10;
    stroke('#484744',rnd()*.18,.002+.017*rnd(),z,x,z+.29*rnd(),x+(rnd()-.5)*.064);
    x=s*rnd()*4.4;z=(s>0?10.6:8.8)+(rnd()+rnd()-1)*.58;
    stroke('#38393b',rnd()*.18,.002+.015*rnd(),z,x,z+(rnd()-.5)*.055,x+.35*rnd())
   }
   for(let j=0;j<33;j++){
    let r=.6+.016*rnd()+1.29*(j%2),a=.09+.28*rnd();
    ctx.strokeStyle='#242727';ctx.globalAlpha=.009+rnd()*.021;ctx.lineWidth=.035*rnd();
    ctx.beginPath();ctx.arc(7.81,1.25*s,r+.05*rnd(),s>0?-Math.PI/2+a:a,(s>0?0:Math.PI/2)-rnd()*.55);ctx.stroke()
   }
  }
 });
 B(floor,0,-.077,4.675,8.85,.15,19.01);
 // Give the slab a few subtle saw cuts, breaking at the approaches to the machine.
 for(let x of [-3.88,-1.23,1.23,3.88])B(edge,x,-.002,4.675,.005,.002,18.96);
 for(let z of [-4.16,-.68,2.81,6.38,9.98,13.55])B(edge,0,-.002,z,8.83,.002,.006);
 // Hazard bands on the concrete, visible looking from the ring towards the control window.
 const stripe=M(7,0xf5ebd6,.05,.67);
 stripe.map=paintMap(2048,96,(ctx,w,h)=>{
  ctx.fillStyle='#25241e';ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#d9a837';
  for(let j=-1;j<25;j++){
   let x=w*j/23;
   ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+44,0);
   ctx.lineTo(x+116,h);ctx.lineTo(x+72,h);ctx.fill()
  }
  for(let j=0;j<1760;j++){
   let y=rnd()<.48?rnd()*h:(rnd()>.5?0:h);
   ctx.clearRect(w*rnd(),y-rnd()*8,.4+6*rnd(),1+14*rnd())
  }
 });
 for(let z of [8.47,12.32])B(stripe,0,0,z,6.32,.002,.212);
 // Flat box sections for the legs visible from the side.
 function boxLink(m,p,q,w,h,r=0){
  let ab=sub3(q,p),axis=unit(ab),right=unit(cross(Math.abs(axis[1])>.98?[0,0,1]:[0,1,0],axis));
  let part=B(m,0,0,0,w,h,Math.hypot(...ab),r);
  part.fixed=basis(right,cross(axis,right),axis,add(p,ab,.5))
 }
 // Cut a convex plate from its side elevation. The broad faces have one
 // continuous normal, with separate normals for the visible cut edges.
 function plate(m,x,w,profile){
  let p=[],n=[],uv=[],idx=[];
  if(profile.reduce((sum,[y,z],i)=>{
   let [h,t]=profile[(i+1)%profile.length];return sum+y*t-z*h
  },0)<0)profile.reverse();
  function vertex(s,yz,normal){
   p.push(x+s*w/2,...yz);n.push(...normal);uv.push(...yz)
  }
  for(let s of both){
   let a=p.length/3;
   for(let yz of profile)vertex(s,yz,[s,0,0]);
   for(let k=2;k<profile.length;k++)idx.push(a,a+k-(s>0?1:0),a+k-(s<0?1:0))
  }
  for(let j=0;j<profile.length;j++){
   let a=p.length/3,b=profile[j],c=profile[(j+1)%profile.length];
   let normal=unit([0,c[1]-b[1],b[0]-c[0]]);
   vertex(1,b,normal);vertex(-1,b,normal);vertex(-1,c,normal);vertex(1,c,normal);
   idx.push(a,a+1,a+2,a,a+2,a+3)
  }
  root.add(new Mesh(geom(p,n,uv,idx),m))
 }
 // The curved return wraps over both ends of each cover. At grazing angles a
 // viewer sees the lit shoulder and front lip instead of an opaque metal cap.
 function lens(parent,s,h,z,l){
  let p=[],n=[],uv=[],idx=[],col=[];
  const profile=[[-.083,1.169,.30],[-.081,1.147,.71],[-.075,1.124,.98],[-.064,1.111,1.11],[-.046,1.105,1.19],
                 [0,1.103,1.22],[.046,1.105,1.19],[.064,1.111,1.11],[.075,1.124,.98],[.081,1.147,.71],[.083,1.169,.30]];
  for(let j=0;j<profile.length;j++){
   let [dy,x,gain]=profile[j],m=profile[Math.max(0,j-1)],f=profile[Math.min(j+1,profile.length-1)];
   let bend=(f[1]-m[1])/(f[0]-m[0]);
   for(let q of both)for(let k=0;k<6;k++){
    let b=(q<0?5-k:k)*Math.PI/10,cs=Math.cos(b),sn=Math.sin(b);
    let dz=q*(.5*l-.036*(1-sn)),a=p.length/3,level=gain*(.77+.23*cs);
    p.push((x+(1.174-x)*(1-cs))*s,h+dy,z+dz);
    n.push(...unit([-s*cs,cs*cs*bend,q*sn*(1.174-x)/.036]));
    uv.push(.5+dz/l,.5+dy/.166);col.push(level,level,level);
    if(j&&a%12){
     if(s>0)idx.push(a-13,a-12,a-1,a-1,a-12,a);
     else idx.push(a-13,a-1,a-12,a-1,a,a-12)
    }
   }
  }
  parent.add(new Mesh(geom(p,n,uv,idx).setAttribute('color',new Attribute(col,3)),strip))
 }
 // Single bent strap per retainer. Each section gives the outside and
 // inside corners in the lamp's cross section. Both ends turn into the case.
 function retainer(s){
  let p=[],n=[],uv=[],idx=[],last;
  for(let [x,y,a,b] of [[1.194,-.085,1.184,-.085],[1.194,-.102,1.184,-.092],
      [1.13,-.102,1.133,-.092],
      [1.106,-.087,1.114,-.08],[1.094,-.052,1.104,-.05],[1.094,.052,1.104,.05],
      [1.106,.087,1.114,.08],[1.13,.103,1.133,.093],[1.251,.103,1.247,.093],
      [1.26,.094,1.25,.09],[1.26,.034,1.25,.034]]){
   let next=[[x*s,y,-.011],[x*s,y,.011],[a*s,b,.011],[a*s,b,-.011]];
   if(last)for(let k=0;k<4;k++){
    let m=(k+1)%4,v=[last[k],last[m],next[m],next[k]],i=p.length/3;
    if(s<0)v.reverse();
    let normal=unit(cross(sub3(v[1],v[0]),sub3(v[3],v[0])));
    for(let pt of v){p.push(...pt);n.push(...normal)}
    uv.push(0,0,1,0,1,1,0,1);idx.push(i,i+1,i+2,i,i+2,i+3)
   }
   last=next
  }
  return geom(p,n,uv,idx)
 }
 for(let s of both){
  for(let zone of [-3.02,5.73]){
   let x=3.576*s;
   B(dark,x,-.001,zone,.181,.008,1.824);
   for(let dx of both)B(zinc,x+.088*dx,.004,zone,.017,.008,1.824);
   for(let j=0;j<38;j++)B(edge,x,.005,zone+(j-18.5)*.047,.157,.007,.018);
   for(let j of [-1,0,1])B(zinc,x,.005,zone+j*.903,.158,.007,.017)
  }
 }
 // The undercroft is open under the two central panels. Plant cabinets sit only along
 // the outer edges so the frame, belt and feet can be seen below the grating.
 for(let s of both){
  for(let sign of both){
   let a=sign>0?.694:-2.497,c=sign>0?2.494:-.694,mid=(a+c)*.5,len=c-a;
   B(dark,s*2.059,.617,mid,1.511,1.076,len-.08,.018);
   panel(root,s*2.002,1.33,mid,1.694,len-.116,17,56);
   for(let z of [a+.03,c-.03])B(deck,s*2.002,1.309,z,1.72,.058,.061,.003);
   B(deck,s*2.867,1.309,mid,.054,.058,len,.005);
   B(zinc,s*1.153,1.307,mid,.035,.047,len,.003);
   B(paint,s*2.84,1.19,mid,.092,.183,len,.009);
   B(paint,s*2.84,.106,mid,.103,.124,len,.007);
   // Outer access panels close the ends of the cabinets against the stairs.
   if(sign<0){
    B(paint,s*2.059,.604,-2.472,1.446,.962,.064,.008);
    for(let x of [1.731,2.391]){
     B(rib,x*s,.614,-2.508,.621,.882,.042,.006);
     B(paint,x*s,.614,-2.529,.581,.835,.019,.005);
     for(let dx of both)for(let y of [.27,.959])P(zinc,[s*x+.245*dx,y,-2.533],[s*x+.245*dx,y,-2.552],.0145,6);
     for(let j=0;j<7;j++)B(dark,s*x,.39+j*.048,-2.539,.406,.022,.021).rotation.x=.34;
     B(bearing,s*x,.83,-2.539,.221,.044,.024,.004);
     B(zinc,s*x,.83,-2.557,.167,.021,.027,.003)
    }
   }
   let bays=3;
   for(let j=0;j<=bays;j++){
    let z=a+.048+(len-.096)*j/bays;
    B(paint,s*2.84,.623,z,.099,1.172,.093,.008);
    for(let y of [.205,1.009])P(zinc,[s*2.886,y,z],[s*2.914,y,z],.024,6);
    if(j===bays)continue;
    let centre=z+(len-.096)*.5/bays;
    for(let t=0;t<11;t++)B(dark,s*2.848,.314+t*.056,centre,.078,.024,len/bays-.205).rotation.z=s*.51;
   }
   B(paint,s*2.211,1.17,mid,.087,.212,len);
   for(let t of [a+.064,c-.064])B(dark,s*2.012,1.167,t,1.739,.207,.083)
  }
  for(let z of [-1.17,-.523,.534,1.505,2.433]){
   let x=s*1.079;
   B(dark,x,.028,z,.272,.056,.205,.007);
   B(paint,x,.598,z,.109,1.12,.12,.006);
   B(zinc,x,1.064,z,.149,.023,.163);
   for(let d of both)P(bearing,[x+d*.096,.056,z],[x+d*.096,.08,z],.021,6)
  }
  for(let [a,c] of [[-1.228,-.047],[.047,2.495]]){
   for(let x of [.031,1.086]){
    B(dark,s*x,1.213,(a+c)*.5,.053,.155,c-a);
    B(zinc,s*x,1.285,(a+c)*.5,.091,.018,c-a);
    B(paint,s*x,1.134,(a+c)*.5,.091,.018,c-a)
   }
  }
  for(let [a,c] of [[-1.222,-.05],[.05,.501],[.501,1.512],[1.512,2.487]]){
   let mid=(a+c)*.5,len=c-a;
   panel(root,s*.567,1.33,mid,1.104,len-.02,35,Math.round(len/.077));
   B(zinc,s*1.127,1.312,mid,.019,.035,len);
   for(let d of both)B(zinc,s*.568,1.311,mid+d*(len*.5-.005),1.108,.036,.01);
   for(let d of both)for(let f of both){
    let x=s*.567+d*.473,z=mid+f*(len*.5-.054);
    B(zinc,x,1.331,z,.058,.005,.033);
    P(bearing,[x,1.332,z],[x,1.339,z],.008,6)
   }
  }
  B(dark,s*1.85,1.187,0,.931,.134,1.384);
  for(let d of both)B(skid,s*1.75,1.301,d*.56,1.209,.057,.261,.003);
  for(let z of [-.426,.426])B(bearing,s*1.734,1.292,z,1.11,.059,.081,.006);
  for(let z of [-2.413,-1.62,-.773,.78,1.57,2.403]){
   pad(2.84*s,1.33,z);
   if(z===1.57||z===2.403||z===-1.62)P(zinc,[s*2.84,1.38,z],[s*2.84,1.931,z],.024,14)
  }
  rail(2.84*s,[[1.38,-2.413],[1.931,-2.413],[1.931,-.773],[1.38,-.773]],.025,.082);
  P(zinc,[2.84*s,1.575,-2.413],[2.84*s,1.575,-.773],.019,12);
  P(zinc,[2.84*s,1.575,.78],[2.84*s,1.575,2.403],.019,12);
  // Shallow U returns reach around the raised rear service landing.
  for(let x of [1.081,1.35]){
   pad(s*x,1.33,-1.11);
   if(x===1.081){
    rail(x*s,[[1.384,-1.11],[1.895,-1.11],[1.895,-1.36],[.763,-2.628],[.174,-2.628]],.021,.147,zinc,14);
    boxLink(paint,[x*s,1.256,-1.226],[x*s,.032,-2.72],.077,.137,.004);
    B(dark,x*s,.016,-2.674,.194,.032,.236,.004);
    B(paint,x*s,.16,-2.63,.092,.057,.142,.004)
   }else{
    rail(x*s,[[1.384,-1.11],[1.895,-1.11],[1.895,-2.413],[1.384,-2.413]],.021,.151,zinc,14);
    pad(s*x,1.33,-2.413);
    for(let y of [1.579,1.84])P(zinc,[s*x,y,-2.413],[s*2.84,y,-2.413],.02,14)
   }
  }
 }
 B(deck,0,1.055,-1.265,4.605,.15,.075,.007);
 for(let z of [-1.179,-.49,.505,1.513,2.43]){
  B(paint,0,1.235,z,2.244,.107,.081);
  B(dark,0,1.179,z,2.244,.018,.125);
  B(zinc,0,1.288,z,2.244,.014,.125)
 }
 for(let [a,c] of [[-1.226,-.046],[.046,2.495]])B(zinc,0,1.307,(a+c)*.5,.029,.045,c-a,.003);
 for(let s of both)B(steel,0,1.313,s*.063,2.269,.04,.034,.002);
 // Rear access. Two stringers and eight open treads, observable through the ring.
 for(let j=0;j<8;j++){
  let y=1.33*(j+1)/8,z=-2.73+(j+.5)*.1875;
  panel(root,0,y,z+.012,2.112,.146,66,2,.03);
  B(dark,0,y-.021,z+.09,2.129,.042,.012);
  B(deck,0,y-.03,z-.079,2.133,.059,.041,.002);
  B(bearing,0,y-.009,z-.078,2.102,.021,.029,.002);
  for(let s of both)B(dark,s*1.038,y-.046,z,.091,.032,.174)
 }
 // Two pulleys beneath the deck. The gear train behind the gate face is implied.
 for(let [x,y,r] of [[-.583,.421,.181],[.61,.421,.181]]){
  B(paint,x,.063,.688,.429,.117,.715,.009);
  B(rib,x,.23,.69,.274,.28,.238,.024);
  P(bearing,[x,y,.287],[x,y,.814],.08,20);
  P(dark,[x,y,.414],[x,y,.53],r,28);
  P(zinc,[x,y,.525],[x,y,.546],r-.006,28);
  P(bearing,[x,y,.54],[x,y,.57],r-.027,24);
  P(steel,[x,y,.562],[x,y,.611],.059,16);
  P(rubber,[x,y,.432],[x,y,.51],r+.008,32);
  for(let j=0;j<6;j++){
   let a=j*Math.PI/3,xx=x+Math.sin(a)*.12,yy=y+Math.cos(a)*.12;
   P(zinc,[xx,yy,.567],[xx,yy,.591],.015,6)
  }
 }
 for(let y of [.237,.605])B(rubber,.0135,y,.47,1.193,.011,.078);
 // Longitudinal cooling fins, a terminal box and a short gearbox, visible on strip-down photos.
 P(deck,[.61,.421,.628],[.61,.421,.821],.168,20);
 P(zinc,[.61,.421,.798],[.61,.421,.825],.178,20);
 P(dark,[.61,.421,.821],[.61,.421,1.224],.149,24);
 P(paint,[.61,.421,1.218],[.61,.421,1.312],.181,24);
 P(bearing,[.61,.421,1.311],[.61,.421,1.328],.145,24);
 B(paint,.61,.173,1.009,.276,.171,.492,.013);
 B(dark,.61,.041,1.009,.443,.078,.55,.009);
 for(let j=0;j<28;j++){
  let a=j*Math.PI/14,c=Math.cos(a),s=Math.sin(a);
  B(deck,.61+.163*c,.421+.163*s,1.02,.04,.011,.384,.002).rotation.z=a
 }
 B(paint,.456,.421,1.029,.12,.171,.193,.009);
 B(zinc,.392,.421,1.029,.012,.184,.205,.003);
 tube(root,rubber,[[.438,.418,.963],[.432,.415,.858],[.397,.308,.783],[.367,.138,.755],[.259,.019,.7],[.007,.019,.672],[-.44,.02,.658]],.013,8);
 // Side stairs. The web and flanges terminate on the sole plate and on
 // the landing beam. A rectangular beam here used to come through the slab.
 function stringer(xx){
  const toe=3.955,run=1.50,slope=1.33/run;
  for(let [m,w,top,base] of [[deck,.087,1.327,1.307],[paint,.036,1.307,1.108],[deck,.087,1.108,1.088]]){
   let cut=y=>2.50+(y-.034)/slope;
   plate(m,xx,w,[[top,2.50],[.034,cut(top)],[.034,cut(base)],[base,2.50]])
  }
  B(dark,xx,.017,3.825,.232,.034,.328,.006);
  for(let dx of both)for(let z of [3.706,3.94])P(zinc,[xx+.083*dx,.033,z],[xx+.083*dx,.052,z],.017,6);
  // Level seat for the rail shoe, supported at the taller end by a cut web.
  plate(paint,xx,.078,[[.137,3.848],[.137,toe],[.034,toe],[.13,3.848]]);
  B(deck,xx,.139,3.891,.15,.014,.157,.003);
  B(paint,xx,1.202,2.492,.128,.241,.022,.003);
  pad(xx,.146,3.891)
 }
 // Eight open stair treads between folded stringers on each side.
 for(let s of both){
  let x=2.088*s;
  for(let j=0;j<8;j++){
   let y=1.33*(j+1)/8,z=4-(j+.5)*.1875;
   panel(root,x,y,z-.012,1.45,.146,44,2,.03);
   B(zinc,x,y-.02,z-.09,1.455,.04,.012);
   B(deck,x,y-.032,z+.079,1.466,.063,.041,.004);
   // The rubber insert projects above the steel. Keep a real reveal
   // underneath the rolled nose, even on the first step at a shallow angle.
   B(rubber,x,y-.003,z+.078,1.394,.011,.029,.002);
   B(deck,x,y-.051,z+.104,1.444,.013,.012);
   for(let d of both){
    B(dark,x+d*.695,y-.048,z,.083,.035,.174);
    B(deck,x+d*.726,y-.046,z,.012,.085,.169,.003);
    P(bearing,[x+d*.659,y-.028,z+.098],[x+d*.659,y-.028,z+.105],.019,10);
    P(zinc,[x+d*.659,y-.028,z+.104],[x+d*.659,y-.028,z+.116],.012,6);
    P(zinc,[x+d*.714,y-.063,z-.045],[x+d*.781,y-.063,z-.045],.014,6)
   }
  }
  for(let xx of [1.336*s,2.84*s]){
   stringer(xx);
   if(Math.abs(xx)>2)rail(xx,[[1.38,.78],[1.931,.78],[1.931,2.53],[.758,3.891],[.204,3.891]]);
   else{
    pad(xx,1.33,2.439);
    rail(xx,[[1.386,2.439],[2.008,2.439],[.758,3.891],[.204,3.891]],.025,.077)
   }
   for(let z of [Math.abs(xx)>2?2.403:2.439,3.891]){
    let y=z<3?1.414:.222;
    P(zinc,[xx,y,z],[xx,y+.019,z],.033,16)
   }
  }
 }
 // The last fraction of the original descent is cut short, with two low steps to the
 // concrete. The player still follows the continuous contact plane defined in camera.js.
 const z0=2.50,z1=6.93,run=z1-z0,pitch=Math.atan2(1.035,run),L=run/Math.cos(pitch),
       rise=z=>1.33-1.035*(z-z0)/run,height=rise(z1),g=new Group(),bay=L/4;
 g.position.set(0,1.33,z0);g.rotation.x=pitch;root.add(g);
 let R=(...a)=>b(g,...a),T=(...a)=>pipe(g,...a);
 for(let j=0;j<4;j++){
  let mid=(j+.5)*bay;
  for(let s of both){
   panel(g,.556*s,0,mid,1.083,bay-.024,34,18);
   for(let d of both){
    R(zinc,s*.555,-.018,mid+d*(bay/2-.006),1.084,.036,.011);
    for(let xx of [.08,1.036]){
     let z=mid+d*(bay/2-.063),x=xx*s;
     R(zinc,x,.002,z,.053,.005,.033);
     T(bearing,[x,.003,z],[x,.01,z],.0084,6)
    }
   }
  }
  let z=bay*j+.036;
  R(dark,0,-.116,z,2.385,.145,.047,.003);
  R(zinc,0,-.04,z,2.357,.016,.111,.002);
  R(paint,0,-.189,z,2.390,.019,.106,.002)
 }
 R(zinc,0,-.019,L*.5,.029,.038,L,.002);
 R(dark,0,-.09,L*.5,.033,.119,L);
 R(paint,0,-.039,L*.5,.102,.016,L,.002);
 for(let s of both){
  for(let xx of [.550,1.154]){
   R(dark,s*xx,-.109,L*.5,.035,.15,L);
   R(paint,s*xx,-.043,L*.5,.106,.022,L,.002);
   R(paint,s*xx,-.184,L*.5,.106,.02,L,.002)
  }
  R(deck,s*1.200,-.087,L*.5,.026,.172,L,.004);
  R(zinc,s*1.192,-.175,L*.5,.108,.019,L,.002);
  R(paint,s*1.161,-.013,L*.5,.132,.029,L,.003);
  R(zinc,s*1.115,-.002,L*.5,.037,.012,L,.002);
  R(steel,s*1.222,.012,L*.5,.018,.055,L,.003);
  // Pair the four luminous sections. The two middle elbows dip behind the
  // caps, with the higher arc of the handrail still visible from the side.
  let x=1.195*s,start=z0+.032,end=z1-.044,y0=rise(start),y1=rise(end);
  P(zinc,[x,y0+.198,start],[x,y1+.198,end],.019,14);
  const clip=retainer(s);
  // Return loop above the uphill end of each luminous handrail.
  rail(s*1.237,[[y0+.58,start+.015],[y0+.862,start+.015],[y0+.862,start+.29],[rise(start+.29)+.624,start+.29]],.0175,.107,zinc,20);
  for(const z of [start+.015,start+.29]){
    P(steel,[s*1.237,rise(z)+.593,z],[s*1.237,rise(z)+.663,z],.024,14)
  }
  for(let j=0;j<=6;j++){
   let z=j===0?start:j===6?end:z0+j*run/6,y=rise(z),joint=j%3===0;
   B(deck,x,y-.055,z,.101,.136,joint?.151:.097,.006);
   P(bearing,[x,y+.006,z],[x,y+.069,z],.033,14);
   P(zinc,[x,y+.022,z],[x,y+.033,z],.037,14);
   P(steel,[x,y+.065,z],[x,y+.074,z],.036,14);
   P(zinc,[x,y+.062,z],[x,y+.46,z],joint?.0245:.021,14);
   for(let dz of both)P(bearing,[x+s*.048,y-.04,z+dz*(joint?.043:.029)],[x+s*.062,y-.04,z+dz*(joint?.043:.029)],.012,6);
   P(deck,[x,y+.168,z],[x,y+.228,z],.029,12);
   P(bearing,[x,y+.198,z],[x+s*.035,y+.198,z],.008,6);
   // A saddle normal to the lamp case supports the two adjacent ends at
   // the central post. The inlet collar stays plumb with the post.
   let seat=(z-z0)/Math.cos(pitch)-.435*Math.tan(pitch);
   R(deck,1.207*s,.433,seat,.105,.023,j===3?.194:.086,.004);
   P(bearing,[x,y+.405,z],[x,y+.451,z],.032,12);
   if(joint){
    P(zinc,[x,y+.407,z],[x,y+.417,z],.034,12);
    P(zinc,[x,y+.428,z],[x+s*.041,y+.428,z],.009,6)
   }
  }
  for(let j=0;j<2;j++){
   let z=(j+.5)*L/2-.121,h=.53,len=L/2-.108;
   R(paint,s*1.215,h,z,.083,.176,len+.057,.01);
   R(enamel,s*1.178,h,z,.025,.165,len+.04,.005);
   for(let q of both){
    lens(g,s,h,z+q*(len*.25+.003),len*.5-.006);
    let t=z+q*(len/2+.011);
    R(zinc,s*1.194,h+q*.087,z,.103,.012,len+.039,.003);
    R(dark,s*1.212,h,t,.095,.173,.021,.005);
    R(deck,s*1.214,h,t+q*.012,.082,.152,.014,.003);
    T(black,[s*1.249,h,t],[s*1.268,h,t],.014,6);
    for(let u of [z+q*.017,t-q*.036]){
     let clamp=new Mesh(clip,band);clamp.position.set(0,h,u);g.add(clamp);
     T(bearing,[s*1.255,h+.061,u],[s*1.266,h+.061,u],.008,6);
     for(let v of both)T(zinc,[s*1.11,h+v*.035,u],[s*1.089,h+v*.035,u],.009,6)
    }
   }
   let za=z0+j*run/2+.052,zb=z0+(j+1)*run/2-.053;
   rail(s*1.237,[[rise(za)+.472,za],[rise(za)+.642,za],[rise(zb)+.642,zb],[rise(zb)+.472,zb]],.025,.066,deck,16);
   T(band,[s*1.237,h+.095,z-.024],[s*1.237,h+.095,z+.024],.028,14);
   R(dark,s*1.258,h-.061,z,.016,.027,len+.045,.003);
   R(deck,s*1.258,h+.033,z,.017,.031,len+.051,.002)
  }
  // An insulated feed loop from the case back down onto the side channel.
  for(let j=0;j<3;j++){
   let z=z0+run*j/2,y=rise(z),path=[];
   for(let k=0;k<=18;k++){
    let u=k/18;
    path.push([s*(1.246-.034*u+.06*Math.sin(Math.PI*u)),y+.538-.609*u+.024*Math.sin(2*Math.PI*u),
       z+.108*Math.sin(Math.PI*u)+.154*u*(j===2?-1:1)])
   }
   tube(root,rubber,path,.0125,8);
   for(let t of [0,16])P(zinc,path[t],path[t+2],.0185,10);
   let [,h,t]=path[18];
   P(bearing,[s*1.198,h,t],[s*1.233,h,t],.035,6);
   P(zinc,[s*1.217,h,t],[s*1.235,h,t],.024,10)
  }
  T(rubber,[s*1.233,-.076,.023],[s*1.233,-.076,L-.048],.011,10);
  // The two side diagonals of each bay meet at a common gusset below
  // the flange. Paired cross braces run on opposite faces of the uprights.
  for(let j=0;j<4;j++){
   let z=z0+run*j/4+.018,y=rise(z)-.176,x=s*1.125;
   B(dark,x,.028,z,.254,.05,.22,.006);
   B(paint,x,y/2,z,.088,y,.103,.005);
   B(deck,x,y-.047,z,.116,.107,.166,.003);
   B(bearing,x,y-.008,z,.138,.016,.189,.002).rotation.x=pitch;
   for(let t of both)P(zinc,[x+t*.088,.052,z],[x+t*.088,.074,z],.019,6);
   if(j<3){
    let mid=z+run/8,h=rise(mid)-.199;
    for(let d of both){
     boxLink(deck,[x,.114,mid+d*(run/8-.042)],[x,h-.022,mid+d*.019],.072,.061,.004);
     P(zinc,[x+s*.042,h-.064,mid+d*.055],[x+s*.064,h-.064,mid+d*.055],.014,6)
    }
    plate(paint,x+s*.04,.013,[[h+.05,mid-.158],[h-.095,mid-.076],
        [h-.095,mid+.076],[h-.024,mid+.158]]);
    boxLink(paint,[x,.11,z+s*.037],[-x,y-.068,z+s*.037],.047,.042,.003)
   }else{
    boxLink(deck,[x,.116,z+.039],[x,rise(z1-.08)-.189,z1-.08],.072,.061,.004)
   }
   B(deck,x,.121,z,.11,.136,.123,.004);
   plate(paint,x+s*.058,.012,[[.057,z-.1],[.057,z+.1],[.142,z+.1],
         [.233,z+.039],[.233,z-.039],[.142,z-.1]]);
   for(let h of [y-.048,.104,.167]){
    let a=h>.25?.058:.064;
    P(bearing,[x+s*(a-.002),h,z],[x+s*(a+.005),h,z],.025,10);
    P(zinc,[x+s*(a+.004),h,z],[x+s*(a+.022),h,z],.016,6)
   }
   if(s>0)B(paint,0,.098,z,2.300,.081,.072)
  }
 }
 B(paint,0,.129,z1-.048,2.411,.251,.084,.005);
 for(let j=0;j<2;j++){
  let h=height*(1-j*.5),z=z1+.148+j*.3;
  B(dark,0,(h-.044)*.5,z,2.436,h-.044,.286,.006);
  B(deck,0,h-.031,z,2.458,.055,.297,.004);
  B(skid,0,h-.002,z,2.392,.009,.293,.003);
  B(zinc,0,h-.019,z+.147,2.469,.045,.02,.004);
  for(let k=0;k<3;k++)B(bearing,0,h+.003,z+.116-k*.015,2.384,.005,.006);
  for(let s of both)P(bearing,[s*1.131,h-.025,z+.149],[s*1.131,h-.025,z+.16],.01,6)
 }
 B(dark,0,.002,z1+.657,2.545,.009,.12,.002);
 for(let j=-4;j<=4;j++)P(zinc,[j*.28,.004,z1+.672],[j*.28,.012,z1+.672],.012,6);
 for(let s of both){
  // The drive rollers rest in a steel cradle standing on the slab.
  let x=2.803*s;
  B(dark,x,.114,0,1.007,.228,1.312,.032);
  B(rib,x,.286,0,1.02,.148,1.214,.015);
  B(black,x,.39,0,.802,.06,1.055);
  for(let sign of both){
   let z=sign*.347;
   B(enamel,x,.599,z,.792,.427,.117,.012);
   B(rib,s*2.59,.967,z,.35,.88,.18,.018).rotation.z=-s*.51;
   P(bearing,[s*2.474,1.048,z],[s*2.474,1.048,sign*.044],.255,32);
   for(let [r,cap,m] of [[.228,.452,dark],[.199,.47,steel],[.178,.489,paint],[.137,.529,bearing],[.084,.551,zinc],[.046,.58,dark]])
    P(m,[s*2.474,1.048,z],[s*2.474,1.048,sign*cap],r,r<.05?6:28);
   for(let a=0;a<8;a++){
    let xx=s*2.474+.152*Math.cos(.785398*a),y=1.048+.152*Math.sin(.785398*a);
    P(zinc,[xx,y,sign*.475],[xx,y,sign*.506],.012,6)
   }
   for(let u of [-.36,.36])P(zinc,[x+u,.322,z*1.36],[x+u,.404,z*1.36],.038,6)
  }
  P(dark,[s*3.022,.622,-.3],[s*3.022,.622,.302],.223,28);
  for(let j=0;j<10;j++)P(paint,[s*3.022,.622,-.32+j*.065],[s*3.022,.622,-.294+j*.065],.252,20);
  // Two independent wall ties per side and red jaws aligned to the ring tangent.
  for(let high of [false,true]){
   let a=high?.598:-.118,cs=Math.cos(a),sn=Math.sin(a),mount=high?3.082:3.035;
   let X=cs*s*mount,Y=3.16+sn*mount;
   let jaw=new Group();root.add(jaw);jaw.position.set(X,Y,0);jaw.rotation.z=a*s;
   let J=(...args)=>b(jaw,...args),D=(...args)=>pipe(jaw,...args);
   // Bent pressed-steel cheek with a broad return around the jaw, short
   // chamfered planes at the tips and a dark back. k is the axial end.
   function cheek(j,k){
    const pts=[[-.105,.195],[-.076,.184],[.216,.185],[.292,.239],
     [.309,.351],[.284,.398],[.039,.396],[-.092,.349],[-.121,.295]];
    let p=[],n=[],u=[],i=[],c=[];
    const V=(a,layer)=>[s*(.093+(a[0]-.093)*layer[0]),k*layer[1],j*(.291+(a[1]-.291)*layer[2])];
    const layers=[[.965,.232,.953],[1,.238,1],[1,.262,1],[.965,.268,.953]];
    function face(q,w,shade){
     let a=p.length/3,normal=unit(cross(sub3(q[1],q[0]),sub3(q[2],q[0])));
     if(dot(normal,w)<0){normal=normal.map(v=>-v);q.reverse()}
     for(let v of q){p.push(...v);n.push(...normal);u.push(v[0],v[2]);c.push(shade,shade,shade)}
     for(let m=2;m<q.length;m++)i.push(a,a+m-1,a+m)
    }
    for(let a=0;a<pts.length;a++){
     const u=pts[a],v=pts[(a+1)%pts.length];
     for(let h=0;h<3;h++){
      const l=layers[h],f=layers[h+1],w=[s*(v[1]-u[1]),0,j*(u[0]-v[0])];
      face([V(u,l),V(v,l),V(v,f),V(u,f)],w,j<0?.19:h===1?.96:2.28)
     }
    }
    face(pts.map(q=>V(q,layers[0])),[0,-k,0],.47);
    face(pts.map(q=>V(q,layers[3])),[0,k,0],j<0?.11:.32);
    jaw.add(new Mesh(geom(p,n,u,i).setAttribute('color',new Attribute(c,3)),red));
    J(red2,.067*s,k*.272,.293*j,.225,.009,.057,.003);
    if(j>0)for(let x of [.067,.286]){
     D(red2,[s*x,k*.249,j*.367],[s*x,k*.283,j*.367],.022,8);
     D(bearing,[s*x,k*.273,j*.367],[s*x,k*.289,j*.367],.017,8);
     D(zinc,[s*x,k*.286,j*.367],[s*x,k*.297,j*.367],.0145,6)
    }
    if(j<0)return;
    D(bearing,[s*.033,k*.263,j*.302],[s*.033,k*.281,j*.302],.028,10);
    D(red,[s*.033,k*.274,j*.302],[s*.033,k*.322,j*.302],.016,8);
    D(band,[s*.033,k*.32,j*.302],[s*.033,k*.324,j*.302],.014,8)
   }
   // A hooked eye and a short run of alternating chain links. Only the
   // visible ends of the attachment are inferred from the studio close-up.
   if(high){
    const hook=[[-.021,-.251,.302],[-.051,-.258,.312],[-.091,-.258,.31],[-.114,-.258,.289],[-.119,-.258,.262],[-.106,-.258,.246],[-.083,-.258,.245]];
    tube(jaw,steel,hook.map(([x,y,z])=>[s*x,y,z]),.0095,8);
    let loop=[[-.115,-.26,.267],[-.121,-.268,.239],[-.117,-.278,.213],[-.11,-.296,.194]];
    for(let i=0;i<8;i++){
     let y=-.325-.0295*i;
     loop.push([Math.sqrt(2.988**2-y*y)-mount,y,.174+.012*Math.max(0,1-i*.34)])
    }
    for(let h=0;h<loop.length;h++){
     const direction=unit(sub3(loop[Math.min(loop.length-1,h+1)],loop[Math.max(0,h-1)]));
     const side=unit(cross(direction,h%2?[1,0,0]:[0,.43,-1]));
     let points=[];
     for(let m=0;m<=8;m++){
      let a=m*Math.PI/4,v=add(add(loop[h],direction,.023*Math.cos(a)),side,.0135*Math.sin(a));
      points.push([s*v[0],v[1],v[2]])
     }
     tube(jaw,h%2?bearing:steel,points,.006,5)
    }
    let [ex,ey]=loop[loop.length-1];
    D(bearing,[ex*s,ey,.134],[ex*s,ey,.191],.013,8)
   }
   // Ribbed red jaws, paired round bars and a recessed opening in the outer half.
   J(red2,.214*s,0,0,.254,.501,.398,.019);
   J(black,s*(high?.003:.049),0,0,high?.194:.109,.477,.351,.015);
   for(let j of both)J(bearing,s*(high?-.07:.025),0,.182*j,.102,.492,.027,.003);
   for(let j of both){
    let z=j*.297;
    J(j>0?faceRed:red2,-.006*s,0,z-j*.028,.193,.493,.058,.007);
    J(red2,.079*s,0,z+j*.015,.028,.478,.116,.005);
    J(red2,-.091*s,0,z-j*.001,.015,.481,.022,.003);
    J(black,.218*s,0,z-j*.087,.238,.501,.048,.009);
    J(black,.181*s,0,z-j*.067,.184,.38,.019,.005);
    for(let x of [.109,.248])J(rubber,x*s,0,z-j*.032,.018,.381,.066,.002);
    D(black,[.204*s,-.208,z+j*.014],[.204*s,.208,z+j*.014],.019,14);
    for(let k of both){
     D(bearing,[.204*s,.156*k,z+j*.014],[.204*s,.195*k,z+j*.014],.031,12);
     D(band,[.204*s,.151*k,z+j*.014],[.204*s,.157*k,z+j*.014],.022,12);
     D(red2,[.204*s,.115*k,z+j*.014],[.204*s,.14*k,z+j*.014],.023,12)
    }
    for(let x of [.067,.286])D(red,[s*x,-.275,z+j*.07],[s*x,.275,z+j*.07],.0115,12);
    for(let k of both){
     J(red2,.183*s,.206*k,z+j*.006,.212,.047,.144,.007);
     J(red,.183*s,.206*k,z+j*.069,.212,.053,.019,.003);
     J(lip,.194*s,.205*k,z+j*.08,.177,.006,.003);
     cheek(j,k);
     J(red2,.313*s,.224*k,z-j*.073,.076,.098,.243,.007);
     J(red,.114*s,.183*k,z+j*.019,.062,.076,.137,.004).rotation.z=s*k*.74;
     J(red2,.253*s,.171*k,z+j*.015,.045,.081,.085,.006).rotation.z=-s*k*.55;
     D(red,[s*.068,.22*k,z+j*.07],[s*.068,.25*k,z+j*.07],.019,8);
     D(steel,[s*.133,.21*k,z+j*.072],[s*.133,.21*k,z+j*.095],.011,6)
    }
    for(let k of [-1,0,1]){
     J(j>0?red:red2,-.025*s,k*.121,z+j*.036,.172,.016,.075,.003);
     J(j>0?lip:red2,-.025*s,k*.121,z+j*.074,.167,.006,.004,.001);
     for(let v of both)J(red2,-.024*s,k*.121+v*.011,z+j*.004,.169,.009,.012,.002)
    }
    D(j>0?enamel:dark,[s*.353,-.318,z+j*.056],[s*.353,.318,z+j*.056],.032,14);
    if(j>0)for(let k of both){
     D(bearing,[s*.353,.312*k,z+j*.056],[s*.353,.325*k,z+j*.056],.033,12);
     D(band,[s*.353,.322*k,z+j*.056],[s*.353,.337*k,z+j*.056],.0345,12);
     D(j>0?enamel:rib,[s*.353,.335*k,z+j*.056],[s*.353,.349*k,z+j*.056],.031,12);
     D(bearing,[s*.353,.348*k,z+j*.056],[s*.353,.355*k,z+j*.056],.018,6);
     D(black,[s*.353,.353*k,z+j*.056],[s*.353,.356*k,z+j*.056],.009,8)
    }
    for(let h of [-.288,.288]){
     J(red2,.318*s,h,z-j*.007,.115,.028,.141,.003);
     D(band,[s*.353,h-.015,z+j*.056],[s*.353,h+.015,z+j*.056],.038,12)
    }
    // A guard mesh over the cylinder is visible behind the three terminal collars.
    for(let h=-2;h<=2;h++)J(band,.487*s,h*.069,j*.283,.304,.004,.006);
    for(let x of [.395,.45,.505,.56,.615])J(zinc,x*s,0,j*.282,.006,.357,.007);
    J(black,.499*s,0,j*.266,.31,.361,.021)
   }
   if(high){
    const returnLine=[[.353,-.353,.353],[.355,-.388,.35],[.362,-.445,.332],[.371,-.463,.298],
      [.389,-.467,.243],[.454,-.441,.158],[.531,-.392,.103],[.621,-.258,.071]];
    tube(jaw,rubber,returnLine.map(([x,y,z])=>[x*s,y,z]),.011,8);
    D(zinc,[s*.353,-.348,.353],[s*.354,-.378,.352],.015,8);
    D(bearing,[s*.621,-.281,.071],[s*.621,-.234,.071],.023,8)
   }
   D(dark,[s*.321,0,0],[s*.637,0,0],.25,24);
   for(let k=0;k<4;k++)D(bearing,[s*(.441+.046*k),0,0],[s*(.454+.046*k),0,0],.256,16);
   J(rib,.683*s,0,0,.236,.53,.52,.032);
   let top=high?6.31:3.26;
   B(rib,s*4.218,top-.116,0,.232,1.164,1.006,.026);
   for(let sign of both){
    let z=sign*.318;
    if(high){
     // Tapered channel, rolled flanges and three dark circular pads (215-gate1,2).
     B(enamel,s*3.566,6.178,z,1.511,.274,.087,.009);
     B(enamel,s*3.566,6.064,z,1.494,.239,.088,.005).rotation.z=-s*.158;
     B(enamel,s*3.566,6.331,z,1.516,.059,.166,.005);
     B(enamel,s*3.566,5.943,z,1.499,.056,.158,.005).rotation.z=-s*.158;
     for(let j=0;j<=4;j++){
      let x=2.833+.359*j,h=.275+.056*j;
      B(enamel,s*x,6.311-h*.5,z+sign*.044,.039,h,.074,.004);
      if(!j||j===4)continue;
      P(bearing,[s*(x+.176),6.16,z],[s*(x+.176),6.16,z+sign*.059],.11,18);
      P(black,[s*(x+.176),6.16,z],[s*(x+.176),6.16,z+sign*.073],.089,16)
     }
     P(steel,[s*3.08,6.331,z],[s*4.278,7.53,z],.024);
     boxLink(enamel,[s*3.067,6.16,z],[s*3.012,5.376,z*.76],.147,.134,.009);
     boxLink(enamel,[s*3.019,5.721,z],[s*2.731,5.904,z],.111,.182,.007);
     P(bearing,[s*3.012,5.392,z*.53],[s*3.012,5.392,z*1.04],.078,16)
    }else{
     B(enamel,s*3.997,2.89,z*.78,.744,.318,.135,.018);
     boxLink(enamel,[s*3.537,2.812,z*.78],[s*3.807,2.294,z*.78],.127,.108,.007);
     boxLink(enamel,[s*3.807,2.332,z*.78],[s*3.555,.109,z*.78],.119,.109,.007);
     B(enamel,s*3.42,1.095,z*.78,.526,.102,.107,.008);
     boxLink(rib,[s*3.177,1.131,z*.78],[s*3.397,.127,z*.78],.087,.112,.006);
     B(dark,3.482*s,.069,z*.78,.478,.144,.186,.011);
     P(bearing,[s*3.72,2.85,z*.76],[s*3.72,2.85,z*1.08],.085,16)
    }
   }
   // Upper arm. Three short manifold jumpers bend back to the upright.
   // Separate from these, two feeds drop from bulkhead sockets, with the
   // heavier black lines hanging under the bracket (1999 studio front view).
   const Q=(x,y,z)=>[x*s,y,z],variation=s>0?.047:-.041;
   function hose(m,r,steps,route){
    let pts=[route[0]];
    for(let i=0;i<route.length-1;i+=3){
     let [a,b,c,d]=route.slice(i,i+4);
     for(let k=1;k<=steps;k++){
      let t=k/steps,q=1-t;
      pts.push(a.map((x,h)=>q*q*q*x+3*q*q*t*b[h]+3*q*t*t*c[h]+t*t*t*d[h]))
     }
    }
    tube(root,m,pts,r,8);
    for(let end of both){
     let a=pts[end>0?0:pts.length-1],b=pts[end>0?1:pts.length-2];
     let v=unit(sub3(b,a)),len=Math.min(.056,Math.hypot(...sub3(b,a)));
     P(m===rubber?dark:bearing,a,add(a,v,len),r*1.35,8);
     P(m===rubber?bearing:band,add(a,v,len*.6),add(a,v,len*.93),r*1.52,10)
    }
   }
   if(high){
    B(dark,s*3.018,5.532,.324,.113,.291,.083,.012);
    B(rib,s*3.145,5.308,.284,.162,.178,.102,.016)
   }
   for(let j=-1;j<=1;j++){
    let h=.177*j;
    D(band,[s*.353,h-.019,.353],[s*.353,h+.019,.353],.038,14);
    D(zinc,[s*.373,h,.353],[s*.423,h,.353],.021,6);
    D(steel,[s*.407,h,.353],[s*.42,h,.353],.023,12);
    D(black,[s*.42,h,.353],[s*.442,h,.353],.016,10);
    let p0=[X+s*(.432*cs-h*sn),Y+.432*sn+h*cs,.353];
    if(high){
     let y=5.528-j*.088;
     P(steel,Q(3.018,y,.352),Q(3.018,y,.399),.027,8);
     hose(j?enamel:band,j===0?.011:.0135,17,[p0,add(p0,[s*cs,sn,.39],j===1?.13:.453-j*.142),
       j===1?Q(3.018,y,.52):Q(3.268-.176*j,y+.127+.013*s,.561-j*.044),Q(3.018,y,.392)])
    }else{
     let last=Q(4.179,top+.128*j,.271+.067*j);
     hose(j===1?bearing:rubber,j===0?.016:.012,17,[p0,
       add(p0,[s*cs,sn+.53+.48*j,.161],.331),Q(3.85,top-.743+j*.138,.716),last])
    }
   }
   if(high){
    for(let j of [0,1]){
     let x=3.727+j*.359;
     P(bearing,Q(x,6.16,.378),Q(x,6.16,.423),.047,8);
     P(band,Q(x,6.16,.407),Q(x,6.16,.438),.032,6);
     P(dark,Q(3.15,5.268+j*.085,.284),Q(3.15,5.268+j*.085,.374),.036,8)
    }
    hose(enamel,.016,19,[Q(3.727,6.16,.434),Q(3.758,6.06,.841),Q(3.434,5.351+variation,.716),Q(3.15,5.268,.372)]);
    hose(enamel,.021,12,[Q(4.086,6.16,.432),Q(4.255,6.048,.983),Q(4.187,5.445+variation,.884),
      Q(3.813,5.429+variation,.75),Q(3.439,5.413+variation,.616),Q(3.27,5.534,.62),Q(3.15,5.353,.372)]);
    for(let k of both){
     B(dark,s*4.227,5.595,.11*k,.249,.459,.164,.015);
     hose(rubber,k>0?.024:.036,22,[Q(3.063,5.093,k*.177),Q(3.248,4.59-k*.283,k*.351),
       Q(3.911,4.908+variation-k*.31,k*.495),Q(4.126,5.592+k*.127,k*.152)])
    }
   }else for(let k of both){
    hose(rubber,.0235,18,[Q(3.758,2.978,k*.171),Q(3.883,2.447+.093*k,k*.581),
      Q(4.114,2.326+variation,k*.508),Q(4.171,3.18+k*.126,k*.246)])
   }

  }
 }
 return {update(s){strip.emissiveIntensity=s.lights?2.08-.58*s.light:.05}}
}
