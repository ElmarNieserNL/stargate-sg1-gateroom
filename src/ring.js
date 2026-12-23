// All dimensions in metres. Looking down -Z, clock angle 0 denotes the register.
// The shell, carriage, clamp, jewel, inset strip and seven lamp circuits have
// distinct, pre-batched geometry. No external models or texture files are used.
function makeRing(scene) {
  const T=THREE, tau=2*Math.PI, sin=Math.sin, cos=Math.cos, sqrt=Math.sqrt,
        sector=tau/9, pitch=tau/39, outside=3.048, aperture=2.286;
  const sat=x=>Math.min(1,Math.max(0,x));
  const smooth=(a,b,x)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)};
  let seed=866513;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const root=new T.Group();
  root.name="SGC | Ring assembly"; root.position.set(0,3.16,0);
  scene.add(root);

  // Geometry compiler. Keep normals discontinuous at machined creases and
  // continuous along arcs. Pigment and local cavity darkening are per vertex.
  class Batch {
    constructor(){this.p=[];this.n=[];this.c=[];this.u=[];this.i=[]}
    point(x,y,z,nx,ny,nz,u,v,tone) {
      this.p.push(x,y,z);this.n.push(nx,ny,nz);
      this.c.push(tone,tone,tone);this.u.push(u,v);
    }
    face(points,tone,baseTone=tone) {
      const [a,b,c]=points,offset=this.p.length/3;
      const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],
            vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
      let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;
      const len=sqrt(x*x+y*y+z*z);
      if(len<1e-10)return;
      x/=len;y/=len;z/=len;
      const ax=Math.abs(x),ay=Math.abs(y),az=Math.abs(z);
      const side=az<Math.max(ax,ay),vertical=side&&ax>ay;
      for(let j=0;j<points.length;j++){
        const [px,py,pz]=points[j];
        this.point(px,py,pz,x,y,z,(vertical?py:px)*1.21,(side?pz:py)*1.21,j<2?baseTone:tone);
        if(j>=2)this.i.push(offset,offset+j-1,offset+j);
      }
    }
    // Profile from inside towards outside faces +Z. Each sample contains
    // radius, z, tone of outward interval and optional tone of far endpoint.
    arc(profile,count=288,start=0,end=tau,repeat=22,band=false) {
      for(let k=1;k<profile.length;k++) {
        const [a,b,A=1,B=A]=profile[k-1], [c,d]=profile[k];
        const dr=c-a,dz=d-b,inv=1/sqrt(dr*dr+dz*dz);
        const vr=dr*inv,vz=dz*inv;
        const v0=band?0:(a*vr+b*vz)*1.21,v1=band?1:(c*vr+d*vz)*1.21;
        for(let l=0;l<=count;l++){
          const theta=start+(end-start)*l/count,s=sin(theta),co=cos(theta),u=theta*repeat/tau;
          const offset=this.p.length/3;
          this.point(s*a,co*a,b,-vz*s,-vz*co,vr,u,v0,A);
          this.point(s*c,co*c,d,-vz*s,-vz*co,vr,u,v1,B);
          if(l>0)this.i.push(offset-2,offset,offset+1,offset-2,offset+1,offset-1);
        }
      }
    }
    mesh(name,material,group=root) {
      const g=new T.BufferGeometry();
      for(const [key,arr,size] of [['position',this.p,3],['normal',this.n,3],['uv',this.u,2],['color',this.c,3]])
        g.setAttribute(key,new T.BufferAttribute(new Float32Array(arr),size));
      g.setIndex(this.i);
      const m=new T.Mesh(g,material);m.name="SGC | "+name;
      m.castShadow=true;m.receiveShadow=true;group.add(m);
      this.p=this.n=this.c=this.u=this.i=null;
      return m;
    }
  }
  const shell=new Batch(),rotor=new Batch(),engraving=new Batch(),
        clamp=new Batch(),jewel=new Batch(),lightJewel=new Batch(),
        lamps=Array.from({length:9},()=>new Batch());
  const plane=(theta,side=1)=>{
    const s=sin(theta),c=cos(theta);
    return (x,y,z)=>[x*c*side+y*s,y*c-x*s*side,z*side];
  };
  // A fan-triangulable profile extruded towards the viewer. Offset each edge by a
  // constant amount rather than scaling the face, so long wings bevel evenly.
  function plate(batch,transform,poly,z0,z1,tone,bevel=.004,back=false){
    const n=poly.length;
    let area=0;
    for(let i=0;i<n;i++){
      const a=poly[i],b=poly[(i+1)%n];area+=a[0]*b[1]-a[1]*b[0];
    }
    if(area<0)poly=poly.slice().reverse();
    const base=poly.map(p=>transform(p[0],p[1],z0));
    const rim=poly.map(p=>transform(p[0],p[1],z1-bevel));
    const face=bevel>0?poly.map(([x,y],i)=>{
      const a=poly[(i+n-1)%n],c=poly[(i+1)%n];
      let u=x-a[0],v=y-a[1],r=c[0]-x,s=c[1]-y;
      const A=1/sqrt(u*u+v*v),B=1/sqrt(r*r+s*s);
      u*=A;v*=A;r*=B;s*=B;
      const k=bevel/Math.max(.32,1+u*r+v*s);
      return transform(x-k*(v+s),y+k*(u+r),z1);
    }):rim;
    if(back)batch.face(base.slice().reverse(),tone*.52);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      batch.face([base[i],base[j],rim[j],rim[i]],tone*.78,tone*.31);
      if(bevel>0)batch.face([rim[i],rim[j],face[j],face[i]],tone*1.91,tone*.98);
    }
    batch.face(face,tone);
  }
  const rect=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
  const disk=(x,y,r,n=10)=>Array.from({length:n},(_,i)=>[x+cos(tau*i/n)*r,y+sin(tau*i/n)*r]);

  // Section derived from the radial bands of the SGC prop. Recess z=.10
  // accommodates the rotating glyph rail. The return is a conduit, no glyphs.
  shell.arc([
    // Two lips leave the sweep volume of the travelling cassette free.
    [2.304,.118,.25],[2.304,.124,.46],[2.415,.123,.54],
    [2.417,.157,1.77],[2.424,.168,1.48],[2.440,.168,1.01],
    [2.447,.161,.32],[2.447,.103,.13],[2.724,.103,.081],
    [2.724,.164,.035],[2.702,.164,.048],[2.702,.169,.069],
    [2.728,.18,.49],[2.781,.18,1.24],
    [2.787,.178,1.18],[2.832,.171,.83],[2.838,.165,.21],[2.84,.151,.19],
    [2.945,.151,1.2],[2.948,.165,.98],[2.952,.169,.47],[2.954,.165,.92],
    [3.002,.147,1.3],[3.012,.137,.76],[3.012,.111,.52],
    [3.008,.106,.61],[3.008,.094,1.24],[3.018,.089,.37],[3.018,.082,.64],
    [3.037,.080,.7],[outside-.009,.070,.36],[outside-.009,-.070,.64],
    [3.037,-.080,.48],[3.018,-.082,.77],[3.018,-.089,.97],[3.008,-.094,.39],
    [3.008,-.106,1.12],[3.012,-.111,.81],[3.012,-.137,1.23],
    [3.002,-.147,.9],[2.954,-.165,.55],[2.95,-.17,1.18],
    [2.945,-.151,.66],[2.84,-.151,.45],[2.835,-.168,.8],
    [2.81,-.165,.96],[2.73,-.148,.3],[2.718,-.127,.37],
    [2.443,-.127,.79],[2.436,-.152,1.03],[2.426,-.156,1.19],
    [2.416,-.146,.23],[2.414,-.133,.34],[2.306,-.063,.93],[2.304,-.069,.76],
    [2.301,-.071,1.35],[2.293,-.069,.92],[aperture,-.062,.73],
    [aperture,-.056,.58],[2.302,-.054,.29],[2.417,-.061,.16]
  ],333);
  // Lathed collar. Each angular cell has one real blind recess in the rake
  // (4.1 mm normal depth). The rear is turned over rather than mirrored.
  // A hard shoulder separates the cylindrical wall from the planar land.
  const dots=new Set([4,24,26,40,43,55,56,71]), stations=9*74;
  for(const side of [1,-1]){
    const spanLip=side>0?.028:.112,step=side>0?.006:.075,zero=side>0?.153:.071;
    const slope=Math.atan2(step,spanLip), ca=cos(slope),sa=sin(slope);
    const E=engraving;
    let prior;
    for(let i=0;i<stations;i++){
      const small=dots.has(i%74),mid=small?.585:.697;
      const cap=small?0:(side>0?.079:.133), radius=small?.0045:.00565;
      const shape=[];
      for(let j=0;j<10;j++){
        const theta=[-3,-2,-1,0,0,1,2,3,4,4][j]*tau/8;
        const sgn=(j<4||j===9)?-1:1;
        // Two tangent points on either side of the slot. The small round
        // variant uses all ten points, evenly spaced around its perimeter.
        const a=small?(j-3.5)*tau/10:theta;
        shape.push([cos(a),sin(a),sgn]);
      }
      const put=(u,v,d,dx,dy,shade)=>{
        const t=(i+u+.5)/stations,th=t*tau,r=2.304+spanLip*v+d*sa;
        const s=sin(th),c=cos(th),wall=(dx||dy);
        const nr=wall?-dy*ca:-sa,nz=wall?-dy*sa:ca;
        E.point(side*r*s,r*c,side*(zero+step*v-d*ca),
                side*(nr*s-dx*c),nr*c+dx*s,side*nz,t*9,v,shade*(side>0?1.12:.99));
      };
      // Share all four vertices on each cell boundary. This also keeps
      // the two-face collar inside the 16-bit index range on small GPUs.
      const land=[],previous=[2,-1,-1,-1,-1,-1,-1,5,4,3];
      for(const [j,[x,y]] of [[-.5,0],[0,0],[.5,0],[.5,.4],[.5,.8],[.5,1],[0,1],[-.5,1],[-.5,.8],[-.5,.4]].entries()){
        if(i&&previous[j]>=0)land.push(prior[previous[j]]);
        else {land.push(E.p.length/3);put(x,y,0,0,0,1)}
      }
      prior=land;
      const ring=E.p.length/3;
      for(let pass=0;pass<4;pass++)for(const [x,y,sgn] of shape){
        const wall=pass===1||pass===2,r=radius-(pass>=2?.0011:0);
        const v=mid+cap*sgn+r*y*ca/spanLip;
        put(x*r*stations/(tau*(2.304+spanLip*v)),v,pass>=2?.0041:0,wall?x:0,wall?y:0,
          [1.035,.72,.24,.135][pass]);
      }
      for(let j=0;j<10;j++){
        const k=(j+1)%10,a=ring+j,b=ring+k;
        E.i.push(land[j],land[k],b,land[j],b,a,a+10,b+10,b+20,a+10,b+20,a+20);
        if(j>0&&j<9)E.i.push(ring+30,a+30,b+30);
      }
    }
  }

  rotor.arc([[2.448,.11,.44],[2.448,.127,.53],[2.716,.127,.47],[2.716,.11]],312);
  for(let n=0;n<39;n++){
    const a=n*pitch,start=a-pitch*.5+.0009,end=a+pitch*.5-.0009;
    const tone=.79+random()*.13;
    rotor.arc([[2.451,.126,.22],[2.455,.132,1.1],[2.462,.135,tone*.54,tone],
               [2.525,.135,tone],[2.645,.135,tone,tone*.41],[2.693,.135,tone*.41,.12],[2.704,.135,.82],
               [2.711,.132,.49],[2.714,.126]],8,start,end);
    const P=plane(start);
    // Double returns on either side of the seal. Eight removable track panels.
    const join=[3,8,13,17,22,27,32,37].includes(n+1),gap=join?.012:.009;
    plate(rotor,P,rect(-gap-.004,2.453,gap+.004,2.711),.124,.1367,join?.12:.17,.0008);
    for(let s of [-1,0,1]){
      const centre=s*gap;
      plate(rotor,P,rect(centre-.0022,2.457,centre+.0022,2.707),.135,s===0?.139:.1415,join?.69:.96,.00072);
    }
    // Rolled edges on each removable address cassette. These follow the
    // curved carrier rather than slicing through it like a straight chord.
    rotor.arc([[2.461,.134,.22],[2.461,.138,1.22],[2.462,.139,1.06],[2.466,.139,.69],
               [2.468,.137,.24],[2.468,.134]],6,start+.006,end-.006);
    rotor.arc([[2.687,.134,.23],[2.687,.137,1.29],[2.688,.138,1.05],[2.692,.138,.28],
               [2.694,.134]],6,start+.006,end-.006);
  }
  for(let k=0;k<9;k++){
    const a=k*sector;
    for(let j=0;j<12;j++){
      const span=j===0||j===6?.084:.05301;
      const x=j<6?a+(j===0?0:.042+(j-.5)*.05301):a+sector*.5+(j===6?0:.042+(j-6.5)*.05301);
      const tint=(j%6===0?1.06:.84)+random()*.087;
      shell.arc([[2.709,-.125,.46],[2.694,-.155,.72],[2.682,-.16,1.16],[2.665,-.166,tint],
                 [2.579,-.17,tint*.92],[2.497,-.166,.81],[2.469,-.152,.5],[2.452,-.125]],
                 4,x-span*.5+.001,x+span*.5-.001);
      const rear=plane(x+span*.5,-1);
      plate(shell,rear,rect(-.005,2.487,.005,2.672),.145,.172,.31,.0017);
      plate(shell,rear,rect(-.0018,2.493,.0018,2.667),.17,.175,1.18,.001);
      // The deep rear panels have vertical chases. In place of a moving glyph
      // belt a low, splayed cover spans the centre of each fixed sector.
      if(j!==6)for(const d of [-.26,0,.26]){
        const Q=plane(x+span*d,-1);
        const rib=(x0,x1,z0,z1,t)=>shell.face([
          Q(x0,2.486,z0),Q(x1,2.486,z1),Q(x1,2.672,z1),Q(x0,2.672,z0)],t);
        // The channel sits on the crowned rear cover. Two folded legs
        // now reach the actual panel instead of floating above its slope.
        rib(-.007,-.005,.163,.173,.27);
        rib(-.005,.004,.173,.173,.57);
        rib(.004,.006,.173,.172,1.31);
        rib(.006,.007,.172,.163,.44);
      }
      if(j===6){
        const Q=plane(x,-1);
        plate(shell,Q,[[-.105,2.473],[.105,2.473],[.064,2.692],[-.064,2.692]],.143,.181,.49,.004);
        plate(shell,Q,[[-.091,2.485],[.091,2.485],[.055,2.676],[-.055,2.676]],.18,.189,1.04,.003);
        plate(shell,Q,[[-.077,2.495],[.077,2.495],[.044,2.664],[-.044,2.664]],.186,.191,.72,.002);
        plate(shell,Q,[[-.039,2.654],[.039,2.654],[.032,2.678],[-.032,2.678]],.19,.194,.22,.0016);
        for(let sign of [-1,1]){
          const right=(x,y)=>[sign*x,y];
          plate(shell,Q,[right(.072,2.498),right(.046,2.649),right(.041,2.649),right(.067,2.498)],.190,.197,.91,.0012);
          for(let [x,y] of [[.046,2.518],[.027,2.626]]){
            plate(shell,Q,disk(sign*x,y,.0105),.190,.194,.23,.0012);
            plate(shell,Q,disk(sign*x,y,.0072,6),.193,.197,1.08,.0009);
          }
        }
      }
    }
  }
  // The recessed inside of the ring has 19 banks of three emitters per
  // sector. A raised mosaic on the opposite rim wraps around the outside.
  for(let i=0;i<171;i++){
    const theta=(i+.5)*tau/171, c=cos(theta),s=sin(theta);
    const inside=(x,y,z)=>[x*c+(2.302-z)*s,-x*s+(2.302-z)*c,y-.082];
    const outer=(x,y,z)=>[x*c+(outside-.009+z)*s,-x*s+(outside-.009+z)*c,-y];
    for(let n=-1;n<=1;n++){
      const x=n*.018,h=n===0?.019:.0155;
      plate(shell,inside,[[x-.0065,-h],[x+.0065,-h+.003],[x+.0065,h],[x-.0065,h-.003]],
            -.003,n===0?.013:.01,n===0?1.12:.9,.0019);
      const y=n*.045*(Math.floor(i/19)%2?1:-1);
      const split=(random()-.5)*.069;
      plate(shell,outer,rect(-.055,y-.021,split-.0015,y+.021),-.002,
            .004+random()*.004,.6+random()*.52,.0016);
      if((i+n)%2===0)plate(shell,outer,rect(split+.0015,y-.021,.055,y+.02),-.002,
            .004+random()*.004,.67+random()*.4,.0016);
      else if(n!==0)plate(shell,outer,[[split+.002,y-.019],[.054,y-.019],
            [.054,y+.003],[.044,y+.019],[split+.002,y+.019]],-.002,.0028,.64,.001);
    }
  }
  // The lower edge of the rotating track meets a fine drilled bevel.
  // Its holes sit flush with the land and cast a small shadow into the seat.
  for(let i=0;i<243;i++) {
    const P=plane((i+.5)*tau/243);
    const bore=.0033+random()*.00075;
    const ring=(r,z)=>disk(0,2.432,r,7).map(([x,y])=>P(x,y,z));
    const a=ring(bore,.169),b=ring(bore+.0014,.1703);
    shell.face(a,.075);
    for(let j=0;j<a.length;j++){
      const n=(j+1)%a.length;
      shell.face([a[j],b[j],b[n],a[n]],j<4?.27:1.75);
    }
  }
  // Opposite the drilled lip, a line of cast wedges. The diagonal is a real
  // ridge: two different face normals, a narrow return and a dark underside.
  function block(P,tint) {
    const u=.048,v=.0266,y=2.757;
    const slab=(b,h)=>[[-u+b,-v+b],[u-b,-v+b],[u-b,v-b],[-u+b,v-b]]
      .map(([x,q],i)=>P(x,y+q,h[i%2]));
    const base=slab(0,[.173,.173]),lip=slab(0,[.201,.201]);
    const edge=slab(.0019,[.204,.204]),core=slab(.004,[.193,.204]);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      const link=(a,b,t,s=t)=>{
        shell.face([a[i],a[j],b[j]],t*tint,s*tint);
        shell.face([b[j],b[i],a[i]],s*tint,t*tint);
      };
      link(base,lip,.34,.08);
      link(lip,edge,i===0?2.17:1.57,.82);
      link(edge,core,i===0?1.57:.99);
    }
    shell.face([core[1],core[3],core[0]],.21*tint,.46*tint);
    shell.face([core[3],core[1],core[2]],1.36*tint,.92*tint);
  }
  for(let k=0;k<9;k++){
    const a=sector*k;
    for(let j=0;j<15;j++){
      const angle=a+.083+(sector-.166)*(j+.5)/15;
      block(plane(angle),.78+.2*random());
    }
    // Preserve the deterministic texture stream of earlier studies.
    random();random();
    for(const dir of [1,-1]){
      // Paired arches over the diagonal ridge. A scribed stem continues from
      // each crown. Four short faces approximate each curved leg.
      for(let j=0;j<30;j++){
        const angle=a+.083+(sector-.166)*(j+.5)/30;
        const P=plane(angle,dir);
        const width=.0243;
        const facet=(p,t)=>shell.face(p.map(([x,y,z])=>P(x,y,z)),t);
        for(let side of [-1,1]){
          const fig=(pts,tone)=>facet((side<0?pts.slice().reverse():pts).map(([x,y,z])=>[x*side,y,z]),tone);
          fig([[0,2.84,.162],[width,2.84,.162],[width,2.944,.1625],[0,2.944,.1625]],side<0?.84:1.04);
          const strip=(p,q,t)=>fig([p[0],p[1],q[1],q[0]],t);
          for(let level=0;level<2;level++){
            const start=level?.0238:.0165,end=level?2.911:2.875;
            const key=(u,delta,z)=>[Math.max(0,start*(1-u**2.36)+delta*(1-u)),2.84+(end-2.84)*u+delta*u,z];
            const stroke=u=>[key(u,-.0027,.167),key(u,.0017,.163)];
            const chamfer=u=>[key(u,-.0052,.1628),key(u,-.0027,.167)];
            for(let i=0;i<4;i++){
              strip(stroke(i/4),stroke((i+1)/4),.072);
              strip(chamfer(i/4),chamfer((i+1)/4),1.85);
            }
          }
          fig([[0,2.91,.167],[.0024,2.912,.165],[.0024,2.944,.165],[0,2.944,.167]],.083);
        }
      }
      for(const offset of [.145,.181,.306,.388,.523,.554,.58]){
        const P=plane(a+offset,dir);
        plate(shell,P,disk(0,2.977,.0153,10),.146,.163,.33,.0016);
        plate(shell,P,disk(0,2.977,.0109,9),.16,.172,.85,.003);
      }
      for(const offset of [.102,.251,.426,.596]){
        const P=plane(a+offset,dir);
        const stroke=(x0,x1,y0,y1,z0,z1,w,tint)=>shell.face([
          P(x0-w,y0,z0),P(x0+w,y0,z0),P(x1+w,y1,z1),P(x1-w,y1,z1)],tint);
        stroke(-.024,.012,2.956,3.001,.1658,.1485,.0017,.4);
        stroke(-.019,.017,2.956,3.001,.1658,.1485,.001,1.17);
      }
    }
  }
  // Hand drafted constellation paths, clockwise from the point of origin.
  // The compact coordinates use an f by a grid (x first, y upwards). Spaces
  // lift the pen, '/' separates the raised star heads from the strokes.
  const charts=[
    '01217bd1f1/',  // 01
    '1141322446769381b1 87bb/',  // 02
    '185797e7 5457979454 5421 94e2/18e721e2',  // 03
    '2197 7ad5/21977ad5',  // 04
    'caa5b1 a536 4264 12322112/ca36b1',  // 05
    'caa9582571a4e4/cae4',  // 06
    '13466685a5c5e7/13e7',  // 07
    '12344212 98bac798/',  // 08
    '2126 244566779acae8d6/2126d6',  // 09
    '12344212 7191b2c4c6b789aa87/7187',  // 10
    '1576d9 5869/15d95869',  // 11
    '3a9ac87875456371c2d5 3a675646 472435 6675/3ad524',  // 12
    '284398d7/2843d7',  // 13
    '3a22d3 9795d697/3a22d3',  // 14
    '17b9c6c1 27c2/17c1',  // 15
    '426889a6b3815242/',  // 16
    '5813d2c7/58c7',  // 17
    '124446587898d4 988764/12d464',  // 18
    '4664c4d6 6442 46a7c9 14231314/46c9d642',  // 19
    '2384ba/23ba',  // 20
    '12c294868a/128a',  // 21
    '4a5764a186/4a86',  // 22
    '415ad341/',  // 23
    '1257d9/12d9',  // 24
    '312336589994b3/31b3',  // 25
    '3786925137 8698aa/aa',  // 26
    '15e6 6594b3e3/15e6e3',  // 27
    'c8885837356282 c4e5c6c4/c882',  // 28
    '1738465563637494c3d2/17d2',  // 29
    '272264 2766 a6d7d2a4/2287858327d7d2',  // 30
    '278a70d327/',  // 31
    '395884d4c1 161484/39c1',  // 32
    '1359d4c237/1359d4c2',  // 33
    '193977 64654564 8495a3d3/197784d3',  // 34
    '1848678594b3e3/18e3',  // 35
    '1747668593 b6e6c8b6/1793',  // 36
    '1987 a6b4 c1e2c3c1/1987a6b4',  // 37
    '12456697c8e8/12e8',  // 38
    '1544566593 565877b5e5/1593e5'   // 39
  ];
  const chartPos=(p,i)=>[(parseInt(p[i],16)-7.5)*.0145,2.58+(parseInt(p[i+1],16)-5)*.0183];
  for(let n=0;n<39;n++){
    const P=plane(n*pitch),[strokes,nodes]=charts[n].split('/');
    // Fine curved scores cut across the casting beneath the raised symbols.
    for(let line=0;line<2;line++){
      const start=(line===0?-.134:.042)+sin(n*5.7)*.026;
      const curve=.034+.024*cos(n*2.9+line);
      const x=u=>start+curve*u*u+(line===0?.025:.039)*u;
      for(let j=0;j<7;j++){
        const u=j/7,v=(j+1)/7,y=2.465+u*.233,Y=2.465+v*.233;
        const X=x(u),Z=x(v);
        rotor.face([P(X,y,.1362),P(X+.0027,y,.1362),P(Z+.0027,Y,.1362),P(Z,Y,.1362)],.51);
        rotor.face([P(X+.0027,y,.1362),P(X+.004,y,.1362),P(Z+.004,Y,.1362),P(Z+.0027,Y,.1362)],1.05);
      }
    }
    // The thin applied symbols have a single raised outline. Trim all ribbon
    // edges against adjoining ribbons before building the chamfer, so a joint
    // does not acquire a second bevel or a circular fastener at every corner.
    const patches=[];
    function patch(poly){
      let area=0;
      for(let j=0;j<poly.length;j++){
        const a=poly[j],b=poly[(j+1)%poly.length];area+=a[0]*b[1]-a[1]*b[0];
      }
      patches.push(area<0?poly.slice().reverse():poly);
    }
    const coord=(p,i)=>{
      const [x,y]=chartPos(p,i);
      if(!n)return [x*.81+.005+(y-2.58)*.025,2.539+(y-2.58)*.63+x*.021];
      return [x+.0025*cos(n+21*y),y+.003*cos(n+20*x)];
    };
    for(let path of strokes.split(' '))for(let j=2;j<path.length;j+=2){
      const [x0,y0]=coord(path,j-2),[x1,y1]=coord(path,j);
      const d=Math.hypot(x1-x0,y1-y0);
      if(d<.001)continue;
      const w=n===0?.0058:.0054+.0013*sin(j*3+n*5),u=(y0-y1)*w/d,v=(x1-x0)*w/d;
      patch([[x0-u-v*.58,y0-v+u*.58],[x1-u*.77+v*.49,y1-v*.77-u*.49],
             [x1+u*.89+v*.39,y1+v*.89-u*.39],[x0+u*.94-v*.44,y0+v*.94+u*.44]]);
    }
    if(n===0){
      patch(disk(.002,2.648,.017,20));
    }else{
      for(let j=0;j<nodes.length;j+=2){
        const [x,y]=coord(nodes,j);
        const r=.006+.004*(.5+.5*cos(n*3+j)),a=(n+j)*1.907;
        const sides=4+((n+j)%3);
        patch(Array.from({length:sides},(_,k)=>{
          const phi=tau*k/sides+a;
          return [x+r*cos(phi)*(k===0?1.67:1.04),y+r*sin(phi)];
        }));
      }
    }
    const derived=[],height=.1557+sin(n)*.001;
    const cross2=(a,b)=>a[0]*b[1]-a[1]*b[0],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
    const each=(poly,f)=>poly.forEach((v,j)=>f(v,poly[(j+1)%poly.length]));
    const station=([x,y])=>Math.round(x*1e6)+':'+Math.round(y*1e6);
    const incoming=new Map(),outgoing=new Map(),allowance=new Map();
    for(let patch of patches){
      // Narrow contact shadow below the raised appliqué, kept on the rotor.
      rotor.face(patch.map(([x,y])=>P(x+.0033,y-.0085,.1368)),.053);
      rotor.face(patch.map(([x,y])=>P(x,y,height)),1.34);
      each(patch,(a,b)=>{
        const d=sub(b,a),len=Math.hypot(...d),normal=[d[1]/len,-d[0]/len];
        let parts=[[0,1]];
        for(let mask of patches)if(mask!==patch){
          let enter=0,exit=1;
          each(mask,(v,w)=>{
            const e=sub(w,v),r=cross2(e,d),c=cross2(e,sub(v,a));
            if(r>1e-10)enter=Math.max(enter,c/r);
            else if(r< -1e-10)exit=Math.min(exit,c/r);
            else if(c>1e-11)exit=-1;
          });
          if(enter>=exit)continue;
          const keep=[];
          for(const [x,y] of parts){
            if(x<enter)keep.push([x,Math.min(y,enter)]);
            if(y>exit)keep.push([Math.max(x,exit),y]);
          }
          parts=keep;
        }
        const pos=t=>[a[0]+t*d[0],a[1]+t*d[1]];
        for(const [x,y] of parts)if((y-x)*len>.000004){
          const l=pos(x),r=pos(y);
          derived.push([l,r,normal]);incoming.set(station(r),normal);outgoing.set(station(l),normal);
          for(let v of [l,r]){
            const key=station(v);
            allowance.set(key,Math.min(allowance.get(key)??1,(y-x)*len*.43));
          }
        }
      });
    }
    for(const [a,b,nm] of derived){
      const offset=(v,map,scale)=>{
        const m=map.get(station(v))||nm;
        const k=Math.min(scale/Math.max(.44,1+nm[0]*m[0]+nm[1]*m[1]),
              (scale/.0076)*allowance.get(station(v))/Math.max(.01,Math.hypot(nm[0]+m[0],nm[1]+m[1])));
        return [v[0]+k*(nm[0]+m[0]),v[1]+k*(nm[1]+m[1])];
      };
      const l=offset(a,incoming,.00165),r=offset(b,outgoing,.00165);
      const L=offset(a,incoming,.0046),R=offset(b,outgoing,.0046);
      // Short mitres on the contact strip can be concave. Use the other
      // diagonal at these corners, and omit microscopic self-overlaps.
      if(cross2(sub(R,L),sub(r,L))>0&&cross2(sub(r,L),sub(l,L))>0)
        rotor.face([P(...L,.137),P(...R,.137),P(...r,.137),P(...l,.137)],.19,.47);
      else if(cross2(sub(r,R),sub(l,R))>0&&cross2(sub(l,R),sub(L,R))>0)
        rotor.face([P(...R,.137),P(...r,.137),P(...l,.137),P(...L,.137)],.19,.47);
      rotor.face([P(...l,.134),P(...r,.134),P(...r,height-.0017),P(...l,height-.0017)],.48,.105);
      rotor.face([P(...l,height-.0017),P(...r,height-.0017),P(...b,height),P(...a,height)],1.94,1.18);
    }
  }
  // Parametric registration assembly. Shop coordinates here are millimetres:
  // x from centre, d down from the V's outer edge, z toward the viewer.
  // The saddle follows the ring, the translating faces remain planar.
  const satin=new Batch(),polished=new Batch();
  for(let k=0;k<9;k++)for(const dir of [1,-1]){
    const F=plane(k*sector,dir),top=dir===1&&k===0;
    const P=(x,d,z)=>F(x,3.066+d,z);
    const saddle=(x,d,z)=>F(x,sqrt((3.066+d)**2-x*x),z);
    const C=top?clamp:satin,J=top?jewel:satin;
    const powered=dir===1&&k!==4&&k!==5;
    const L=powered?lamps[k]:satin,H=top?lightJewel:L;
    const sx=k===0?1:555/570,sy=k===0?1:403/381;
    function put(B,shape,from,to,col,b=3,reflect=1,curve=false,back=false){
      plate(B,curve?saddle:P,shape.map(([x,d])=>[x*.001*reflect*(curve?1:sx),-d*.001*(curve?1:sy)]),
            from*.001,to*.001,col,b*.001,back);
    }
    const shoe=(B,x0,x1,d0,d1,z0,z1,t,b=2)=>put(B,rect(x0,d0,x1,d1),z0,z1,t,b,1,true);
    // On the installed gate the lamp and V ride on separate stops. The
    // detached auction piece rests on the V and closes this 50 mm reveal.
    const piece=(x,d,z)=>P(.001*x*sx,-.001*d*sy-.024,.001*z);
    // Pierced casting. Run one loop of quads from each outer edge to the
    // counterbore. The inside of the bushing remains visible from behind.
    function pierced(B,outline,cx,cy,r,thick,colour,convert,reverse=false,brass=false){
      const V=(x,y,z)=>convert(x,y,z),sides=4;
      const face=(q,t)=>B.face(reverse?q.reverse():q,t);
      const loop=[];
      for(let j=0;j<4;j++){
        const [x,y]=outline[j],[X,Y]=outline[(j+1)%4];
        let a=Math.atan2(y-cy,x-cx),b=Math.atan2(Y-cy,X-cx);
        while(b>=a)b-=tau;
        for(let l=0;l<sides;l++){
          const u=l/sides,v=a+(b-a)*u;
          loop.push({point:z=>V(x+(X-x)*u,y+(Y-y)*u,z),
            hole:(radius,z)=>V(cx+radius*cos(v),cy+radius*sin(v),z)});
        }
      }
      for(let i=0;i<loop.length;i++){
        const a=loop[i],b=loop[(i+1)%loop.length],rim=r*2.08;
        face([a.point(0),b.point(0),b.hole(rim,0),a.hole(rim,0)],colour);
        face([b.point(-thick),a.point(-thick),a.hole(r,-thick),b.hole(r,-thick)],colour*.64);
        face([a.point(-thick),b.point(-thick),b.point(0),a.point(0)],colour*.7);
        const first=B.c.length;
        face([a.hole(rim,0),b.hole(rim,0),b.hole(r+.7,.6),a.hole(r+.7,.6)],brass?.71:.13);
        face([a.hole(r+.7,.6),b.hole(r+.7,.6),b.hole(r,-1.7),a.hole(r,-1.7)],brass?.94:.26);
        face([a.hole(r,-1.7),b.hole(r,-1.7),b.hole(r,-thick),a.hole(r,-thick)],brass?.35:.074);
        if(brass)for(let l=first;l<B.c.length;l+=3){B.c[l]*=1.73;B.c[l+1]*=.56;B.c[l+2]*=.21}
      }
    }
    // Laminated radial socket. The split in the casting falls under the lens.
    put(shell,[[-233,25],[-101,332],[101,332],[233,25]],143,188,.23,5,1,true,true);
    put(shell,[[-106,321],[106,321],[56,449],[-56,449]],168,194,.048,5,1,true,true);
    put(shell,[[-64,406],[64,406],[55,446],[-55,446]],192,218,.062,3,1,true,true);
    shoe(shell,-42,42,242,331,210,220,.023,2);
    for(let i=0;i<5;i++){
      const d0=29+i*60,d1=d0+57,w=198-i*24,count=3+(i%2);
      let left=-w;
      for(let j=0;j<count;j++){
        const right=j===count-1?w:-w+2*w*(j+1)/count+(random()-.5)*43;
        shoe(shell,left+1,right-1,d0,d1,186,190+random()*5,.31+random()*.37);
        left=right;
      }
    }
    if(top){
      // Front carrier runs on the central shoe. Overlapping cheeks keep the
      // exposed plunger captive even at maximum stroke (94 mm down, 83 up).
      shoe(shell,-45,45,46,325,192,198,.34);
      shoe(polished,-5,5,48,322,197,201,.88,1);
      put(shell,rect(-39,53,39,299),196,211,.44,3,1,false,true);
      for(let i=0;i<6;i++)shoe(satin,-23,23,227+i*15,236+i*15,215,223,.29,1.4);
      for(const s of [-1,1]){
        shoe(polished,s*50-7,s*50+7,85,326,191,218,.95);
        // Keeper plate and two short guides for the central lift. A
        // plunging tongue on the jewel overlaps the saddle at full travel.
        shoe(shell,s*77-13,s*77+13,28,139,188,205,.27,1.35);
        shoe(polished,s*77-5,s*77+5,28,141,203,212,.98,.85);
        put(J,rect(67,9,87,113),212,224,.78,1,s,false,true);
        put(J,rect(72,10,82,117),223,227,1.12,.8,s,false,true);
        for(let h of [121,136])shoe(satin,s*77-14,s*77+14,h,h+5,193,215,.48,.8);
        shoe(shell,s*50-12,s*50+12,287,323,193,222,.63,2.4);
        put(shell,[[118,88],[142,88],[86,262],[60,262]],197,233,.36,4,s,false,true);
        put(shell,[[111,136],[122,136],[87,246],[76,246]],223,238,1.08,2,s);
        put(shell,[[34,52],[72,52],[72,239],[34,257]],195,207,.57,3,s,false,true);
      }
    }
    for(const sign of [-1,1]){
      const cheek=(shape,l,h,c,b=3,B=shell)=>put(B,shape,l,h,c,b,sign,true);
      // Separate swept wings on either side of the cap. A deep flange seats
      // each wing against the crown. The thin overhang has a bright upper
      // chamfer, two return faces and a hollow channel below its lower edge.
      const shoulder=(x,d,z)=>P(sign*x*.001,-d*.001,z*.001);
      const wing=(u,v,z=0)=>{
        const x=197+562*u-(1-u)*25*v;
        const top=-56+40*u+107*u*u,foot=8+21*u+68*u*u;
        return shoulder(x,foot+(top-foot)*v,225-26*u+z);
      };
      const fold=u=>[
        wing(u,.01,-4),wing(u,.052),wing(u,.95),wing(u,1,-4),
        wing(u,1,-109),wing(u,.04,-118),wing(u,.04,-89),
        wing(u,.13,-82),wing(u,.13,-17),wing(u,.02,-14)
      ];
      const panel=(batch,pts,tone)=>batch.face(sign<0?pts.reverse():pts,tone);
      const tones=[.47,1.31,1.65,1.02,.58,.68,.39,.2,.39,.65];
      for(let j=0;j<12;j++){
        const a=j/12,b=a+1/12,A=fold(a),B=fold(b);
        for(let l=0;l<A.length;l++){
          const i=(l+1)%A.length;
          panel(satin,[A[l],B[l],B[i],A[i]],tones[l]);
        }
        for(const [x,second] of [[a,0],[b,1]])if((!second&&!j)||(second&&j===11)){
          const corners=fold(x);
          const wall=(pts,tone)=>panel(satin,second?pts.reverse():pts,tone);
          wall([corners[0],corners[1],corners[2],corners[3],corners[9]],.73);
          wall([corners[9],corners[3],corners[4],corners[5]],.52);
        }
        const lip=(u,d,z)=>shoulder(193+565*u,d+21*u+68*u*u,z-18*u);
        // Return folded over a dark reveal. Constant section on the broad
        // shoulder, tapered away at the end rather than a thick rounded tip.
        const seal=(u,v,h)=>wing(u,v,(1-u)*h);
        if(j<11){
          const bead=(batch,y,z,Y,Z,tone)=>panel(batch,[seal(a,y,z),seal(b,y,z),seal(b,Y,Z),seal(a,Y,Z)],tone);
          bead(satin,.07,-.2,.095,2.4,.51);
          bead(polished,.095,2.4,.13,2.4,1.08);
          bead(polished,.13,2.4,.141,.46,1.42);
          bead(satin,.141,.46,.159,-.14,.36);
        }
        const rise=u=>42+12*u+7*u*u;
        panel(shell,[lip(a,rise(a),153),lip(b,rise(b),153),lip(b,4,172),lip(a,4,172)],.32);
        panel(shell,[lip(a,rise(a)+13,132),lip(b,rise(b)+13,132),
                     lip(b,rise(b),153),lip(a,rise(a),153)],.61);
      }
      for(let [start,end] of [[.06,.24],[.14,.043],[.64,.8],[.59,.18]]){
        const line=(u)=>wing(start+(end-start)*u,u,.72);
        const next=(u)=>wing(start+.003+(end-start)*u,u,.72);
        for(let i=0;i<5;i++){
          const a=.06+.174*i,b=a+.174;
          panel(satin,[line(a),next(a),next(b),line(b)],.57);
        }
      }
      // A sloping outer cheek and a taller inner cheek meet at a recessed
      // return. The inner toe disappears under the moving V when it descends.
      cheek([[196,30],[350,27],[263,190],[126,359],[117,355]],138,195,.57,2.2);
      cheek([[202,23],[348,23],[253,188],[129,352]],193,203,.22,1.65);
      cheek([[212,29],[277,24],[187,263],[121,360]],190,226,.84,1.9);
      cheek([[224,31],[273,29],[185,258],[138,327]],220,233,.97,1.55,satin);
      cheek([[202,26],[215,28],[129,333],[119,347]],189,218,.44,2);
      cheek([[211,37],[218,37],[144,291],[137,302]],216,222,1.08,1.4,polished);
      cheek([[290,25],[356,28],[274,177],[166,305]],190,218,.89,1.85);
      cheek([[298,33],[341,34],[269,174],[196,256]],211,224,1.01,1.45,satin);
      cheek([[278,32],[289,31],[226,182],[200,222]],202,211,.63,2);
      cheek([[277,31],[281,31],[227,163],[223,165]],209,214,1.17,1,polished);
      // Short interlocking scores along the raised cheek below the wing.
      for(let i=0;i<5;i++){
        const x=313-i*16,d=59+i*29;
        cheek([[x,d-12],[x+7,d],[x,d+12],[x-8,d]],222,225,.39,1.3);
        cheek([[x,d-8],[x+4,d],[x,d+7],[x-5,d]],224,226,.79,.8);
      }
      // Two shallow grooves continue the curved engraving of the crown.
      for(let j=0;j<2;j++){
        const offset=j*13+sign*7;
        for(let l=0;l<5;l++){
          const S=(u,zd)=>[193+u*42,154-u*49-12*u*u+offset+zd];
          const a=l*.2,b=a+.2;
          const groove=(u,v,t)=>{
            const line=[S(a,u),S(a,v),S(b,v),S(b,u)].map(([x,d])=>saddle(sign*x*.001,-d*.001,.2339));
            shell.face(sign<0?line.reverse():line,t);
          };
          groove(-2,1,.28);groove(1,2.5,1.3);
        }
      }
      // New geometry from the complete moving SFX unit. The V plate is the
      // lower part of a 570 x 440 x 240 mm assembly. Each return is folded
      // away from the face. The metal ribs project slightly above the resin.
      const ox=d=>285-.603*d,ix=d=>139-.331*d,bx=d=>ix(d)+29;
      const Q=(x,d,z)=>piece(x*sign,d,z);
      const region=(i,j,from,to)=>[[from(i),i],[to(i),i],[to(j),j],[from(j),j]];
      const finish=(B,shape,z,tint,b,fold=false,thickness=23)=>{
        const local=(x,y,t)=>{
          const u=(-y*1000)/sy,dx=Math.abs(x*1000/sx)-ix(u);
          return P(x,y-.024,t-(fold?.022*(1-sat(dx/29)):0));
        };
        plate(B,local,shape.map(([x,d])=>[.001*x*sign*sx,-.001*d*sy]),
              (z-thickness)*.001,z*.001,tint,b*.001,true);
      };
      for(let j=0;j<12;j++){
        const warm=j%2!==0,begin=j*18.15,end=begin+18.12;
        const batch=warm?L:C,near=warm?276.5:281.5;
        const col=warm?(powered?[.12,.43,1.08,.96,.46,.17][j>>1]:.39):.35+.021*cos(j*.7);
        const first=batch.c.length;
        finish(batch,region(begin,end,bx,ox),near,col,warm?.83:1);
        finish(batch,region(begin,end,ix,bx),near,col*.78,.83,true);
        if(!warm){
          for(let i=first;i<batch.c.length;i+=3){
            batch.c[i]*=.9;batch.c[i+1]*=.97;batch.c[i+2]*=1.04;
          }
        }else if(powered){
          // A darkened perimeter around a softened elliptical hot spot.
          for(let i=first;i<batch.c.length;i++)batch.c[i]*=.32;
          const steps=7,rows=3;
          for(let v=0;v<=rows;v++)for(let u=0;u<=steps;u++){
            const a=u/steps,t=v/rows,level=begin+1+16*t;
            const x=bx(level)+1+(ox(level)-bx(level)-2)*a;
            const p=Q(x,level,276.75);
            const intensity=col*(.17+.95*sin(Math.PI*a**.47)**1.5)*(.62+.42*sin(Math.PI*t));
            const index=batch.p.length/3;
            batch.point(...p,0,0,1,p[0]*2.33,p[1]*2.33,intensity);
            const cc=batch.c.length;
            batch.c[cc-2]*=.48+.69*intensity;
            batch.c[cc-1]*=.71;
            if(v&&u){
              const a=index-steps-2,b=index-1,c=index,d=index-steps-1;
              if(sign>0)batch.i.push(a,b,c,a,c,d);
              else batch.i.push(a,c,b,a,d,c);
            }
          }
        }
      }
      // The bores pass right through the oblique wall. Their brass bushes
      // catch the light even while the lamp behind the casting is switched off.
      finish(C,region(217.8,328,bx,ox),281.5,.49,1.2);
      const folded=(x,d,z)=>Q(x,d,259.5+22*(x-ix(d))/29+z);
      pierced(C,region(217.8,247,ix,bx).reverse(),76.2,230,3,23,.37,folded,sign<0,true);
      finish(C,[[ix(247),247],[bx(247),247],[bx(328),328],[ix(301),301]],281.5,.38,1,true);
      // A converging cross bevel folds down to the toe. A small V cut in
      // the middle of the foot splits the front face into mirrored cheeks.
      const corner=ix(301),heel=bx(328);
      panel(C,[Q(0,301,259.5),Q(0,319,274.2),Q(4,328,281.5),
               Q(heel,328,281.5),Q(corner,301,259.5)],.8);
      panel(C,[Q(0,301,236.5),Q(0,328,258.5),Q(heel,328,258.5),Q(corner,301,236.5)].reverse(),.29);
      panel(C,[Q(0,301,236.5),Q(0,301,259.5),Q(corner,301,259.5),Q(corner,301,236.5)],.2);
      finish(C,[[4,328],[ox(328),328],[55.2,381],[3.3,381]],281.5,.46,1.65,false,23);
      panel(C,[Q(0,319,274.2),Q(0,381,274),Q(3.3,381,281.6),Q(4,328,281.6)],sign<0?.21:.082);
      panel(C,[Q(0,381,258.5),Q(3.3,381,258.5),Q(3.3,381,281.5),Q(0,381,274)],.18);
      finish(C,[[0,326],[5,326],[5,381],[0,381]],273,.18,.4,false,15);
      // Worn corners in the grey overpaint. Small triangular chips reveal
      // the lighter casting beneath, with different placement on each arm.
      for(let i=0;i<18;i++){
        const a=i/18,u=Math.abs(sin(i*42+k*7+sign)),d=221+a*154+u*3;
        const x=i%3?ox(d)-1.9-u*1.6:bx(d)+1.2;
        const w=.41+u**5*3.4,h=.46+u**7*6.6;
        if(d>326&&i%3===0)continue;
        const start=C.c.length;
        panel(C,[Q(x-w,d,281.82),Q(x-w*.7,d+h,281.82),Q(x+w*.48,d-h*.23,281.82),Q(x+w*.35,d-h,281.82)],.84);
        for(let l=start;l<C.c.length;l+=3){C.c[l]*=1.42;C.c[l+1]*=1.18;C.c[l+2]*=.86}
      }
    }
    // The upper support is a narrow, bent U with a solid bridge below the
    // jewel. Its angled top flange is visible across the entire depth.
    const short=k===0&&dir<0;
    const gain=short?.85:1;
    const lid=(x,d,z)=>P(.001*x*sx,-.001*d*sy*gain+.026,.001*z);
    const depth=d=>d<35?253+(.51*(d+46)):294.31;
    const shellPlate=(B,shape,z0,z1,tone,bevel,sign=1,tilt=false)=>{
      const local=(x,y,z)=>P(x,y+.026,z+(tilt?(depth(-1000*y/(sy*gain))-294.31)*.001:0));
      plate(B,local,shape.map(([x,d])=>[.001*x*sign*sx,-.001*d*sy*gain]),
            z0*.001,z1*.001,tone,bevel*.001,true);
    };
    for(let s of [-1,1]){
      shellPlate(J,[[137,-49],[157,-49],[126,35],[96,35]],217,304,.31,1.8,s,true);
      shellPlate(J,[[96,35],[126,35],[66.5,216],[34,216]],236,304,.26,1.7,s);
      shellPlate(J,[[34,216],[66.5,216],[38,299],[21,267]],236,304,.19,1.3,s);
      shellPlate(J,[[54,216],[69,216],[41,300],[31,300]],228,236,.16,1.1,s);
      shellPlate(J,[[121,-49],[157,-49],[126,35],[108,35]],142,236,.26,2.1,s,true);
      shellPlate(J,[[119,-39],[137,-49],[107,35],[96,35]],219,299,.21,1.6,s,true);
      shellPlate(J,[[95,35],[102,35],[40,216],[32,216]],254,293,.16,1.1,s);
      shellPlate(J,[[135,-48],[150,-48],[122,35],[116,35]],299,305.8,.4,1,s,true);
      shellPlate(J,[[116,35],[122,35],[61,215],[55,215]],299,305.8,.36,1,s);
    }
    const hood=(x,a,b,d)=>[[-x,a],[x,a],[b,d],[-b,d]];
    shellPlate(J,hood(58,216,34,299),222,278,.17,2);
    shellPlate(J,hood(35,216,23,268),269,282,.37,1.7);
    shellPlate(J,hood(24,216,22,226),280,299,.275,1.25);
    for(const s of [-1,1]){
      const q=(x,d,z)=>lid(x*s,d,z);
      const facet=(list,tone)=>J.face(s<0?list.reverse():list,tone);
      facet([q(0,268,298),q(21,224,297),q(0,226,312)],s<0?.047:.11);
      facet([q(0,268,298),q(0,270,278),q(21,224,279),q(21,224,297)],.06);
      facet([q(0,226,312),q(21,224,297),q(0,216,297)],.21);
      facet([q(0,267,298.7),q(1.15,226,311.7),q(0,226,312.6)],s<0?.82:.31);
      facet([q(0,269,282),q(22,269,304),q(34,299,304),q(0,299,304)].reverse(),.31);
      facet([q(0,269,282),q(33,216,294),q(22,269,304)].reverse(),.2);
      if(!short){
        facet([q(0,333,218),q(0,272,205),q(20,274,219)],.21);
        facet([q(0,333,218),q(20,274,219),q(0,274,235)],.11);
      }
    }
    // The jewel is a folded red-orange sheet casting, including the upper
    // facet that reflects the overhead strip. No silver plate across it.
    const amber=powered?.16:.53;
    shellPlate(H,hood(120,-39,98,35),259,293,amber,1.8,1,true);
    shellPlate(H,hood(98,35,34,216),260,293,amber,1.7);
    shellPlate(H,hood(97,33.85,96,35.35),292,293.92,powered?.71:.8,.42);
    shellPlate(H,hood(96,35.35,95,36.14),292,293.47,powered?.09:.52,.18);
    const membrane=(x,z,h)=>lid(x,-39-h,z);
    const depthStart=short?159:72;
    const crownBase=(x,y,z)=>lid(x*1000,-39-z*1000,-y*1000);
    // Folded cap and three holes on its rear edge. The thin flange is
    // physically separate and can be seen from above when the jewel rises.
    const cap=(x1,x2,z1,z2)=>plate(H,crownBase,
        rect(.001*x1,-.001*z2,.001*x2,-.001*z1),-.006,0,amber,.001,true);
    cap(-119,119,depthStart+32,253);
    const bores=[[-119,-66,-106,2.5],[-66,66,0,4], [66,119,106,2.5]];
    for(let [a,b,x,r] of bores){
      pierced(H,[[a,depthStart],[a,depthStart+32],[b,depthStart+32],[b,depthStart]],
              x,depthStart+(x===0?10:21),r,5,amber,membrane);
    }
    if(powered){
      // Soft discolouration above the hot lamp. This rides on the membrane.
      const W=12;
      for(let j=0;j<=W;j++)for(let i=0;i<=W;i++){
        const u=i/W,v=j/W,x=-117+234*u,z=106+145*v;
        const tint=.31-.295*Math.exp(-((x/30)**2+((z-183)/21)**2));
        const p=membrane(x,z,.25);
        const n=k*sector, id=H.p.length/3;
        H.point(...p,sin(n),cos(n),0,p[0]*2.33,p[2]*2.33,tint);
        if(i&&j)H.i.push(id-W-2,id-1,id,id-W-2,id,id-W-1);
      }
      for(const upper of [true,false]){
        const rows=upper?7:17,cols=20;
        for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
          const u=i/cols,v=j/rows;
          const half=upper?117-21*v:96-64*v,x=(2*u-1)*half;
          const d=upper?-37+71.8*v:35.1+178*v;
          const bulge=1.5*sin(Math.PI*u)*sin(Math.PI*v);
          const p=lid(x,d,depth(d)-.91+bulge);
          const dx=(x-5*sin(k*3.1))/58,dy=(d-24-4*cos(k*8))/33;
          const D=dx*dx+dy*dy;
          const core=Math.exp(-1.9*D),body=Math.exp(-.6*D);
          const wall=smooth(0,.1,Math.min(u,1-u,(d+39)/190,(216-d)/190));
          const att=(.44+.56*wall)*(1-.78*(d+39)/255);
          const r=(.46+body*1.32+.94*core)*att,
                g=(.043+.65*body+4.32*core)*att,
                b=(.095+.86*body+1.65*core)*att;
          const nx=-1.5*Math.PI*cos(Math.PI*u)*sin(Math.PI*v)/(2*half);
          const ny=(upper?.51:0)+1.5*Math.PI*sin(Math.PI*u)*cos(Math.PI*v)/(upper?72:178);
          const t=k*sector,id=H.p.length/3,q=1/Math.hypot(nx,ny,1);
          H.point(...p,q*(nx*cos(t)+ny*sin(t)),q*(-nx*sin(t)+ny*cos(t)),q,p[0]*2.33,p[1]*2.33,r);
          const l=H.c.length;H.c[l-2]=g;H.c[l-1]=b;
          if(i&&j)H.i.push(id-cols-2,id-1,id,id-cols-2,id,id-cols-1);
        }
      }
    }
  }
  // Two periodic, linear PBR texture sets, generated once. Large-scale oxide,
  // salt-and-pepper pitting, milky dry brush marks and scratches feed colour,
  // gloss and the height gradient. Geometry supplies the bright edge mask.
  function surface(w,h,etched) {
    const n=w*h,height=new Float32Array(n),colour=new Uint8Array(4*n),
          normals=new Uint8Array(4*n),gloss=new Uint8Array(4*n);
    const field=(nx,ny)=>{
      const a=Float32Array.from({length:nx*ny},random);
      return (x,y)=>{
        const u=x*nx/w,v=y*ny/h,x0=Math.floor(u),y0=Math.floor(v),x1=(x0+1)%nx,y1=(y0+1)%ny;
        const s=smooth(0,1,u-x0),t=smooth(0,1,v-y0);
        return (a[x0+y0*nx]*(1-s)+a[x1+y0*nx]*s)*(1-t)+(a[x0+y1*nx]*(1-s)+a[x1+y1*nx]*s)*t;
      };
    };
    const wide=field(w>>6,h>>6),mid=field(w>>4,h>>4),pits=field(w>>2,h>>2),
          strata=field(w>>7,h>>6),veins=field(w>>5,h>>2);
    const linear=(x,y)=>(x+w)%w+((y+h)%h)*w;
    const scuffs=new Float32Array(n);
    for(let i=0;i<n/640;i++){
      const x=random()*w,y=random()*h,a=random()*tau,len=4+random()**3*71;
      const hue=(random()-.33)*.84,dx=cos(a),dy=sin(a);
      for(let j=0;j<len;j++){
        const k=linear(Math.round(x+j*dx),Math.round(y+j*dy));
        scuffs[k]=hue*(.22+random()*.78)*(1-j/len);
      }
    }
    // Narrow surface scores stay in the normal map. Slots are cut above.
    const wave=x=>{
      const f=x%13;
      return f<1.5?0:f<4?(f-1.5)/2.5:f<6.5?(6.5-f)/2.5:
             f<9?(f-6.5)/2.5:f<11.5?(11.5-f)/2.5:0;
    };
    const scratched=x=>1-smooth(.62,2.1,Math.abs(x));
    for(let x=0;x<w;x++){
      const t=x*74/w,tri0=wave(t);
      for(let y=0;y<h;y++){
        const i=x+y*w,j=i*4;
        const big=wide(x,y),medium=mid(x,y),fine=pits(x,y),grain=random()-.5;
        let cut=0,polish=0;
        if(etched){
          const edge=Math.max(y-48,Math.abs((t+6.5)%13-6.5)*26-(y-25));
          const score=y-12-24*tri0;
          cut=Math.max(scratched(score),scratched(score-7),
            scratched(edge));
          polish=.18*(scratched(edge-2)+scratched(score-2));
        }
        const chalk=smooth(.59,.82,medium*.26+big*.38+fine*.36+grain*.13);
        const pock=(fine<.24&&grain<-.38)?.16:0;
        const patch=smooth(.25,.68,.41*big+.33*strata(x,y)+.26*medium+.13*grain);
        const striae=veins(x,y);
        const stain=smooth(.48,.8,.41*(1-patch)+.32*medium+.27*striae);
        const c=.192+.18*big+.13*medium+.14*fine+grain*.145+chalk*.15+
          .235*patch+.105*striae+scuffs[i]-cut*.38-pock+polish;
        const ochre=stain*(.04+.118*medium);
        colour[j]=255*sat(c+ochre);colour[j+1]=255*sat(c);colour[j+2]=255*sat(c-.68*ochre);
        colour[j+3]=255;
        const rough=255*sat(.49+patch*.33+grain*.21+fine*.16-pock*.23-chalk*.24+cut*.2+stain*.13);
        gloss[j]=gloss[j+1]=gloss[j+2]=rough;gloss[j+3]=255;
        height[i]=.076*medium+.102*fine+.043*grain+.08*big-cut*.7-pock*.62-.67*scuffs[i]+.032*striae;
      }
    }
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const j=4*(x+y*w),a=height[linear(x-1,y)]-height[linear(x+1,y)],
            b=height[linear(x,y-1)]-height[linear(x,y+1)],s=127/sqrt(a*a+b*b+1);
      normals[j]=128+s*a;normals[j+1]=128+s*b;normals[j+2]=128+s;normals[j+3]=255;
    }
    const make=arr=>{
      const t=new T.DataTexture(arr,w,h,T.RGBAFormat);
      t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;
      t.needsUpdate=true;return t;
    };
    return new T.MeshStandardMaterial({color:0x656c71,metalness:.39,roughness:.74,vertexColors:true,
      map:make(colour),normalMap:make(normals),roughnessMap:make(gloss)});
  }
  // Resin volume baked analytically into a mottled transmission map. Unlike
  // flame intensity, this travels with the carriage. Bubbles are drawn with
  // a dark far wall and a brighter curved rim at a range of diameters.
  function resin(){
    const n=512, field=new Float32Array(n*n),rim=new Float32Array(n*n);
    const idx=(x,y)=>(x+n)%n+((y+n)%n)*n;
    for(const [density,amp] of [[4,.15],[16,.12],[48,.095],[105,.1],[226,.09]]){
      const samples=Float32Array.from({length:density*density},()=>random()-.5);
      const at=(x,y)=>samples[x%density+(y%density)*density];
      for(let y=0;y<n;y++)for(let x=0;x<n;x++){
        const s=x*density/n,t=y*density/n,a=Math.floor(s),b=Math.floor(t);
        const u=smooth(a,a+1,s),v=smooth(b,b+1,t);
        field[x+y*n]+=amp*((at(a,b)*(1-u)+at(a+1,b)*u)*(1-v)+(at(a,b+1)*(1-u)+at(a+1,b+1)*u)*v);
      }
    }
    for(let i=0;i<1900;i++){
      const radius=.5+random()**6*3.4,X=random()*n,Y=random()*n;
      for(let y=Math.floor(Y-radius);y<=Y+radius;y++)for(let x=Math.floor(X-radius);x<=X+radius;x++){
        const d=Math.hypot(X-x,Y-y)/radius;
        if(d>1)continue;
        const j=idx(x,y),spec=Math.max(0,(X-x+Y-y)/radius);
        rim[j]+=(.14+spec*.32)*Math.exp(-((d-.77)**2)*42)-.39*(1-smooth(.2,.8,d));
      }
    }
    const rgb=new Uint8Array(n*n*4),nor=new Uint8Array(n*n*4);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const j=x+n*y,p=j*4;
      const body=field[j],grain=(random()-.5)*.136;
      rgb[p]=255*sat(.79+.54*body+.85*rim[j]+grain*.82);
      rgb[p+1]=255*sat(.72+body+rim[j]+grain);
      rgb[p+2]=255*sat(.69+body*1.1+rim[j]+grain);
      rgb[p+3]=255;
      const H=(x,y)=>field[idx(x,y)]*.25+rim[idx(x,y)]*.19;
      nor[p]=255*sat(.5+H(x-1,y)-H(x+1,y)+grain*.23);
      nor[p+1]=255*sat(.5+H(x,y-1)-H(x,y+1)+grain*.26);
      nor[p+2]=nor[p+3]=255;
    }
    const make=arr=>{
      const t=new T.DataTexture(arr,n,n,T.RGBAFormat);
      t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;
      return t;
    };
    return {map:make(rgb),normalMap:make(nor)};
  }
  const lensMaps=resin();
  const alloy=surface(768,768,false), lip=surface(2048,128,true);
  const steel=alloy.clone(),edge=alloy.clone(),belt=alloy.clone();
  alloy.color.set(0x5d6368);alloy.metalness=.42;alloy.roughness=.74;
  alloy.userData.kind=lip.userData.kind=9;
  steel.color.set(0x646b6e);steel.roughness=.63;steel.metalness=.49;steel.userData.kind=10;
  belt.color.set(0x626669);belt.roughness=.71;belt.metalness=.43;belt.userData.kind=10;
  edge.color.set(0x797e81);edge.roughness=.52;edge.metalness=.59;edge.userData.kind=11;

  // Four support jaws built by makeDeck. Derive the frame from each existing
  // mount. Isolated turntable exports of the gate have no wall hardware.
  const guides=new Batch(),mounts=new Set();
  for(const jaw of scene.children){
    const {x:X,y:Y,z:Z}=jaw.position,a=jaw.rotation.z,s=Math.sign(X);
    if(Z!==0||!s||!jaw.children.length)continue;
    const r=Math.hypot(X,Y-3.16);
    if(!(Math.abs(r-3.035)<1e-5&&Math.abs(a*s+.118)<1e-5||
         Math.abs(r-3.082)<1e-5&&Math.abs(a*s-.598)<1e-5))continue;
    // The valve manifold uses the very same frame as the deck casting.
    if(mounts.has(a))continue;
    mounts.add(a);
    // Same pair of tie-downs on either face between successive webs. A
    // half-turn about Y puts the reverse fittings in a right-handed frame.
    for(const j of [-1,1]){
      const Q=(x,y,z)=>[X+j*x*cos(a)-y*sin(a),Y+j*x*sin(a)+y*cos(a),j*z];
      for(const row of [-1.5,-.5,.5,1.5])for(const u of [-.051,.011]){
        const x=s*j*u,y=row*.121;
        plate(guides,Q,disk(x,y,.017,12),.297,.302,.23,.0006);
        plate(guides,Q,disk(x,y,.0115,6),.3018,.313,.82,.0011);
        plate(guides,Q,disk(x,y,.005,6),.3129,.3136,.064,0);
      }
      // Ground rod, packing and the two retaining shoulders. Revolve a
      // stepped section over the exposed part of the existing 38 mm shaft.
      const profile=[[-.115,.019,.34],[-.114,.024,.72],[-.11,.025,.5],
        [-.09,.025,.95],[-.089,.023,.24],[-.083,.023,.16],[-.081,.020,1.4],
        [.081,.020,.16],[.083,.023,.24],[.089,.023,.95],[.09,.025,.5],
        [.11,.025,.72],[.114,.024,.34],[.115,.019]];
      for(let n=1;n<profile.length;n++){
        const [y0,r0,t]=profile[n-1],[y1,r1]=profile[n];
        const at=(y,r,k)=>Q(j*s*.204+r*cos(k*tau/16),y,.311+r*sin(k*tau/16));
        for(let k=0;k<16;k++)guides.face([at(y0,r0,k),at(y1,r1,k),
          at(y1,r1,k+1),at(y0,r0,k+1)],t);
      }
    }
  }
  if(guides.i.length)guides.mesh("Wall jaw tie-downs and piston guides",
    new T.MeshStandardMaterial({color:0x9a9c9b,metalness:.68,roughness:.36,
      vertexColors:true,userData:{kind:8}}),scene);
  satin.mesh("Laminated chevron housings",steel);
  polished.mesh("Guide rails and outer ledges",edge);
  shell.mesh("Housing and support rings",alloy);
  engraving.mesh("Engraved lip",lip);
  const wheel=rotor.mesh("Address carriage",belt);
  const lower=clamp.mesh("Register | clamp",steel);
  const upper=jewel.mesh("Register | lens carriage",steel);
  const lampMat=()=>new T.MeshStandardMaterial({color:0xb54e28,metalness:.024,roughness:.29,
    emissive:0xff4b0d,emissiveIntensity:0,vertexColors:true,userData:{kind:12},...lensMaps});
  const order=[1,2,3,6,7,8,0];
  const flame=order.map(k=>lamps[k].mesh("Clasp light "+k,lampMat()));
  const glass=lightJewel.mesh("Register | lens",lampMat());
  for(const part of [wheel,lower,upper,flame[6],glass])part.userData.dynamic=true;
  function update(s,quality) {
    wheel.rotation.z=s.angle;
    const u=s.lock,fade=1-smooth(.22,1.22,s.close);
    const gap=smooth(18/72,25/72,u)*(1-smooth(39/72,46/72,u));
    const impact=u<46/72?0:Math.sin((u-46/72)*71)*Math.exp(-(u-46/72)*30);
    lower.position.y=-gap*.094-impact*.004;
    upper.position.y=gap*.083+impact*.003;
    flame[6].position.y=lower.position.y;
    glass.position.y=upper.position.y;
    const pulse=1-smooth(44/72,51/72,u),current=Math.max(0,s.step);
    for(let k=0;k<7;k++){
      const reserve=s.locked>k?1:0;
      let light=reserve;
      if(k===current&&s.step>=0&&u>=0&&k<6)light=smooth(.485,.565,u);
      if(k===6)light=Math.max(light,pulse*smooth(29/72,35/72,u));
      const flash=k===current&&u>=0?Math.exp(-Math.abs(u-.56)*18):0;
      flame[k].material.emissive.setRGB(1,.151+.042*flash,.009);
      flame[k].material.emissiveIntensity=fade*light*(2.37+.51*flash);
    }
    const high=Math.max(s.locked===7?1:0,pulse*smooth(29/72,39/72,u));
    glass.material.emissive.setRGB(1,.182,.008);
    glass.material.emissiveIntensity=2.95*fade*high;
  }
  return {update,root};
}
