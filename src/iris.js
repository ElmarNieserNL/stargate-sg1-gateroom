'use strict';
// The ring and each shutter are independent rigid assemblies. Install before compiling
// the scene. The renderer follows the transforms of these dynamic meshes.
function makeIris(parent) {
  const N=20,twopi=2*Math.PI,pitch=twopi/N,sin=Math.sin,cos=Math.cos;
  const sat=t=>Math.max(0,Math.min(1,t));
  const ease=(a,b,x)=>{const f=sat((x-a)/(b-a));return f*f*(3-2*f)};
  const root=new THREE.Group(),blades=[];
  root.name='SGC | Iris';root.position.y=3.16;root.userData.dynamic=true;
  parent.add(root);

  // Brushed and mottled metal, generated locally. Abrasion travels with
  // each leaf. The UV offsets vary, so the patches do not repeat radially.
  let seed=501934;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function finish(){
    const S=512,rgb=new Uint8Array(S*S*4),gloss=new Uint8Array(S*S*4);
    const texture=data=>{
      const m=new THREE.DataTexture(data,S,S,THREE.RGBAFormat);
      m.wrapS=m.wrapT=THREE.RepeatWrapping;m.generateMipmaps=true;
      m.minFilter=THREE.LinearMipmapLinearFilter;m.needsUpdate=true;
      return m;
    };
    const noise=(n,h=n)=>{
      const points=Float32Array.from({length:n*h},random);
      return (x,y)=>{
        const u=(x/S+1)*n,v=(y/S+1)*h;
        const l=Math.floor(u),k=Math.floor(v),i=l%n,j=k%h,a=(i+1)%n,b=(j+1)%h;
        const s=ease(0,1,u-l),t=ease(0,1,v-k);
        return (points[j*n+i]*(1-s)+points[j*n+a]*s)*(1-t)+(points[b*n+i]*(1-s)+points[b*n+a]*s)*t;
      };
    };
    const cloud=noise(9),frost=noise(32),speck=noise(74),fleck=noise(167),brush=noise(5,400);
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){
      const i=4*(x+y*S),brushwork=brush(x,y),grit=random()-.5;
      const scum=cloud(x,y),pits=speck(x,y);
      const sheen=frost(x+8*pits,y+7*fleck(x,y));
      const field=.29*scum+.33*sheen+.26*pits+.12*fleck(x,y);
      const tone=.31+.44*field+.19*ease(.53,.71,field)+.11*brushwork+.102*grit;
      rgb[i]=255*sat(tone+.024*scum);rgb[i+1]=255*sat(tone);
      rgb[i+2]=255*sat(tone+.024*(1-scum));rgb[i+3]=255;
      gloss[i]=gloss[i+1]=gloss[i+2]=255*sat(1.04-.21*field-.13*brushwork+.11*grit);gloss[i+3]=255;
    }
    return new THREE.MeshStandardMaterial({color:0x798486,roughness:.67,metalness:.62,
      vertexColors:true,userData:{kind:23},map:texture(rgb),roughnessMap:texture(gloss)});
  }
  const metal=finish();
  const anchor=-.12882017,arm=2.451,travel=1.05;
  const px=arm*sin(anchor),py=arm*cos(anchor);
  function panel(index) {
    const p=[],n=[],uv=[],colors=[],indices=[];
    const du=random(),dv=random(),shade=.951+.09*random();
    const vertex=(x,y,z,t)=>[x,y,z,t];
    const point=(r,a,z,t)=>vertex(r*sin(a),r*cos(a),z,t);
    function tri(a,b,c){
      const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],
            r=c[0]-a[0],s=c[1]-a[1],t=c[2]-a[2];
      let x=v*t-w*s,y=w*r-u*t,z=u*s-v*r;
      const length=Math.hypot(x,y,z);
      if(length<1.e-10)return;
      x/=length;y/=length;z/=length;
      for(const q of [a,b,c]){
        indices.push(p.length/3);
        p.push(q[0],q[1],q[2]);n.push(x,y,z);
        uv.push(du+.55*q[1]+.14*q[0],dv+.55*q[0]-.14*q[1]);
        const f=q[3]*shade;colors.push(f,f,f);
      }
    }
    function quad(a,b,c,d){tri(a,b,c);tri(a,c,d)}
    // Skin each strip from left to right, radius increasing along the leaf.
    // A garnished leading edge rides over the dark heel of the next one.
    function loft(radii,profile,thickness) {
      let last,back;
      for(const r of radii){
        const row=profile(r),end=row.length-1;
        const rear=row.map(([x,y,z,t])=>vertex(x,y,z-thickness,t*.66));
        if(last){
          for(let j=0;j<end;j++){
            quad(last[j],last[j+1],row[j+1],row[j]);
            quad(back[j+1],back[j],rear[j],rear[j+1]);
          }
          quad(last[0],row[0],rear[0],back[0]);
          quad(last[end],back[end],rear[end],row[end]);
        }
        last=row;back=rear;
      }
      for(let j=0;j<last.length-1;j++)quad(last[j],last[j+1],back[j+1],back[j]);
    }
    // Outer shingle. A shallow transverse slope and an actual rolled edge
    // form the moving, curved shadow line. Its heel broadens towards the hub.
    const radii=[0,.03,.072,.135,.2,.29,.39,.495,.60,.708,.82,.92,1.02,1.12,
      1.22,1.32,1.42,1.52,1.62,1.72,1.82,1.92,2.02,2.12,2.175,2.21,2.25,2.283,2.32,2.384];
    loft(radii,r=>{
      const a=.406*(2.374-r)+.163,extra=Math.max(0,1-r/1.96)**1.85*.4/(r+.16);
      const extent=.339+extra,wear=1-ease(2.11,2.3,r),bed=ease(.4,1.21,r);
      const z=.007+.056*(1-ease(2.14,2.304,r));
      const d=Math.min(1,r/.48),h=1+.22*(1-ease(.91,2.05,r));
      const rim=.65+.35*wear,skin=.46+.54*bed;
      const P=(u,y,t)=>point(r,a-u,z+d*y,t*rim*skin);
      return [P(extent,-.004,.27),P(pitch,-.002,.82),P(.284,-.001,.944),
        P(.199,.001,.95),P(.088,.004,1.025),P(.023*h,.006,.98),
        P(.009*h,.0066,1.023),P(.003*h,.0062,1.05),P(0,.004,.57)];
    },.006);
    // Short, reverse-swept fingers seen over the main spiral. The apices
    // land at 40 percent of the aperture radius. The root converges to a
    // single point to close the centre without a separate opaque disk.
    loft([0,.034,.08,.134,.205,.28,.35,.416,.495,.572,.64,.706,.782,.858,.924],r=>{
      const u=r/.924,a=.084+.862*u-.162*u*u;
      const w=.194*(1-ease(.45,1,u)*.66)*Math.min(1,(1-u)*3.1);
      const depth=Math.min(1,r/.23);
      const P=(f,z,c)=>point(r,a+w*f,.081+depth*z*.76,c*(.76+.14*(1-ease(0,.13,r))));
      return [P(-1,-.005,.08),P(-.86,-.002,.326),P(-.43,0,.83),
        P(.64,.004,.89),P(.87,.0043,1.03),P(.97,.005,1.18),P(1,.001,.43)];
    },.004);
    // Flush, dark retention sockets in the overlap at the mounting edge.
    const r=2.239,a=.406*(2.374-r)-.006,z=.030;
    const cap=(f,i,h,t)=>vertex(r*sin(a)+f*cos(i*twopi/10),r*cos(a)+f*sin(i*twopi/10),z+h,t);
    for(let j=0;j<10;j++){
      quad(cap(.013,j,0,.48),cap(.013,j+1,0,.48),cap(.010,j+1,.002,1.04),cap(.010,j,.002,1.04));
      quad(cap(.010,j,.002,.41),cap(.010,j+1,.002,.41),cap(.005,j+1,.001,.18),cap(.005,j,.001,.18));
      tri(cap(0,0,.001,.1),cap(.005,j,.001,.1),cap(.005,j+1,.001,.1));
    }
    const g=new THREE.BufferGeometry();
    for(const [name,data,size] of [['position',p,3],['normal',n,3],['uv',uv,2],['color',colors,3]])
      g.setAttribute(name,new THREE.BufferAttribute(new Float32Array(data),size));
    g.setIndex(new Uint16Array(indices));
    const mesh=new THREE.Mesh(g,metal);
    mesh.name='SGC | Iris leaf '+(index+1);mesh.userData.dynamic=true;
    root.add(mesh);return mesh;
  }
  for(let i=0;i<N;i++)blades.push(panel(i));
  let current=-1;
  function update(u){
    u=Number.isFinite(u)?sat(u):0;
    if(u===current)return;
    current=u;root.visible=u>0;
    // Same pivot in every blade's local clock sector. The final movement
    // seats the overlapping leaves axially. Gauge never changes during travel.
    const turn=(1-ease(0,1,u))*travel;
    const dx=px*(1-cos(turn))+py*sin(turn),dy=py*(1-cos(turn))-px*sin(turn);
    const seat=.046+.006*ease(.9,.995,u);
    for(let i=0;i<N;i++){
      const m=blades[i],a=i*pitch+.019;
      m.rotation.z=turn-a;
      m.position.set(dx*cos(a)+dy*sin(a),dy*cos(a)-dx*sin(a),seat);
    }
  }
  update(0);
  return {root,blades,update,get closure(){return current}};
}

// Sloped control head. The four isolated feet are on the workstation surface.
// Work in XY on the tray, with positive Z towards the operator.
function makePalm(root){
 const body=new Group(),face=new Group();body.add(face);root.add(body);
 body.position.set(.617,1.887,15.235);body.rotation.y=-.18;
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
 for(let i=0;i<15;i++)b(face,pad,.092,.057+i*.004,.0024,.03,.0018,.001,.00032);
 for(let x of [-.124,.124])for(let i=0;i<15;i++)b(body,glass,x,.044,-.131+i*.006,.0023,.019,.0022,.00042);
 const lens=[0x72ffa9,0xffac44,0xff4a25].map((c,i)=>{
    const y=.026-.046*i;
    b(face,glass,.092,y,.006,.036,.034,.01,.0012);
    b(face,metal,.092,y,.011,.032,.030,.0035,.0009);
    const m=mat(c,.025,.32,c,.01);
    b(face,m,.092,y,.014,.026,.024,.004,.00095);return m
 });
 for(let i=0;i<2;i++){
   let x=.062-.134*i;
   pipe(body,metal,[x,.056,-.149],[x,.056,-.160],.008,8);
   pipe(body,pad,[x,.056,-.160],[x,.056,-.174],.0068);
   let last=[x,.056,-.174];
   for(let j=1;j<=6;j++){
     let a=j/6,p=[x+.052*a,.004+.052*(1-a)*(1-a),-.174-.096*a+.044*a*a];
     pipe(body,pad,last,p,.0037,8);last=p
   }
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
