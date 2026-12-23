// Independent Stage 5 inspired embarkation bay. Units are metres. Positive Z faces the control desks.
// Everything except the illuminated indicators and CRT canvases is static.
function makeRoom(scene) {
  const obstacles = [];
  function group(parent, x = 0, y = 0, z = 0, yaw = 0) {
    const obj = new THREE.Group();
    obj.position.set(x, y, z);
    obj.rotation.y = yaw;
    parent.add(obj);
    return obj;
  }
  const room = group(scene);
  room.name = 'Level 28 - embarkation bay';
  const pi = Math.PI, sides = [-1, 1], wall = 4.4, rear = -4.80, front = 14.15, H = 8.6;
  const concrete = mat(0xa5a394, .027, .88);
  const cement = mat(0x99978c, .025, .86);
  const concreteB = mat(0x9d9a8b, .022, .9);
  const epoxy = mat(0x6f7776, .13, .59);
  const fire = mat(0x8e3023, .28, .52);
  const rail = mat(0x64504a, .46, .55);
  const steel = mat(0x667076, .68, .47);
  const silver = mat(0xa6abad, .72, .35);
  const graphite = mat(0x343a3b, .52, .45);
  const coal = mat(0x242727, .35, .64);
  const rubber = mat(0x14191c, .01, .7);
  const shade = mat(0x090d11, .0, .93);
  const plugs = mat(0x575958, .02, .87);
  const chalk = mat(0xafb3b0, .18, .54);
  const medium = mat(0x3c5965, .29, .45);
  const naval = mat(0x284452, .19, .62);
  const amber = mat(0xb88b35, .16, .58);
  const ivory = mat(0xdcdccb, .04, .48, 0xfff0d7, .48);
  const castBox = mat(0x988f7e,.24,.56);
  const tungsten = mat(0xe5dfcf,.03,.45,0xffe6bd,3.8);
  const tube = mat(0xd8e7f5, .03, .37, 0xdeefff, 4.0);
  const work = mat(0xe0ded2, .03, .4, 0xffecd4, 3.2);
  const red = mat(0xd72e0d, .06, .23, 0xff2203, .6);
  const green = mat(0x89e2c5, .12, .28, 0x64ffb7, 1.8);
  const glow = mat(0xe5a25a, .09, .3, 0xff9a32, 1.6);
  const glass = mat(0x77959d, .57, .15);
  for (const m of [concrete, cement, concreteB]) m.userData.kind = 1;
  for (const m of [fire, epoxy, rail, medium, naval, chalk, amber]) m.userData.kind = 2;
  glass.userData.kind = 3;
  glass.userData.pane = true;
  glass.side = THREE.DoubleSide;
  const greyGreen=mat(0x72817a,.18,.46);
  const sage=mat(0x808672,.19,.54);
  const shale=mat(0x444846,.24,.56);
  const porcelain=mat(0x594036,.16,.28);
  const cabinet=mat(0x9c9e8e,.16,.49);
  const brass=mat(0xb1935e,.71,.29);
  for(const m of [castBox,greyGreen,sage,shale,cabinet])m.userData.kind=2;
  for(const m of [silver,steel,graphite])m.userData.kind=8;
  brass.userData.kind=13;
  rubber.userData.kind=14;
  glass.transparent = true;
  glass.opacity = .165;
  glass.depthWrite = false;
  // Signage is painted on canvases once. Dynamics share a small second canvas for all desks.
  function card(w, h, draw, lit = 0, rough = .58, animated = false) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    // Keep the two small instrument displays on the CPU. Sampling a live GPU
    // canvas during a WebGL draw can drain the entire queue on integrated GPUs.
    const g = c.getContext('2d', {willReadFrequently:animated});
    draw(g, w, h);
    const t = new THREE.CanvasTexture(c);
    if (animated) t.readout = g;
    t.colorSpace = THREE.SRGBColorSpace;
    const material = mat(0xffffff, .08, rough, lit ? 0xffffff : 0, lit || 0);
    material.map = t;
    if (lit) material.emissiveMap = t;
    return { g, t, material };
  }
  function ink(g, text, x, y, size, color, max, align = 'center') {
    g.fillStyle = color;
    g.font = '900 ' + size + 'px Arial, sans-serif';
    g.textBaseline = 'middle';
    g.textAlign = align;
    g.fillText(text, x, y, max);
  }
  // Form-release, corner dust, faint scuffs and tiny voids. Three local masks are
  // multiplied by continuous world-space noise, so adjacent panels remain related.
  function wornPour(seed) {
    let a=seed;
    function r() {a=a*16807%2147483647;return a/2147483647;}
    return card(512,512,g=>{
      g.fillStyle='#f9f8f6';g.fillRect(0,0,512,512);
      for (let n=0;n<36;n++) {
        const x=r()*512, y=r()*512, q=g.createRadialGradient(x,y,0,x,y,18+r()*111);
        q.addColorStop(0,'rgba(63,58,51,'+(.025+r()*.053)+')');
        q.addColorStop(1,'rgba(80,77,65,0)');
        g.fillStyle=q;g.fillRect(0,0,512,512);
      }
      for(let n=0;n<258;n++) {
        const x=r()*512, y=r()>.69 ? r()*472 : 0;
        const h=7+r()**3*276, w=1+r()**2*11;
        const q=g.createLinearGradient(x,y,x,y+h);
        q.addColorStop(0,'rgba(69,57,51,'+(.025+r()*.058)+')');
        q.addColorStop(1,'rgba(69,57,51,0)');
        g.fillStyle=q;g.fillRect(x,y,w,h);
      }
      // Raised form-board marks, casting tie streaks and capillary drying near panel edges.
      for(let j=0;j<24;j++){
        const x=21.3*j+r()*5,dy=r()*64;
        g.fillStyle='rgba(62,61,57,'+(.03+r()*.053)+')';
        g.fillRect(x,dy,1+1.5*r(),320+r()*180);
        g.fillStyle='rgba(255,255,255,.115)';
        g.fillRect(x+2,dy,1,333+r()*132);
      }
      for(let i=0;i<36;i++){
        const y=485+22*r(),x=512*r();
        g.fillStyle='rgba(68,59,46,.08)';
        g.fillRect(x,y,r()*8,512-y);
      }
      for(let n=0;n<1578;n++) {
        const x=r()*512,y=r()*512,t=r()**5*1.9+.38;
        g.fillStyle='rgba(45,42,37,'+(r()*.24+.09)+')';
        g.fillRect(x,y,t,t);
        g.fillStyle='#ffffff88';g.fillRect(x,y+t,t,1);
      }
      for(const [x,y] of [[11,0],[0,35],[-9,0],[0,-17]]) {
        const xx=x<0?512:0, yy=y<0?512:0, q=g.createLinearGradient(xx,yy,xx+x,yy+y);
        q.addColorStop(0,'#1c1e2182');q.addColorStop(.24,'#1c1e2120');q.addColorStop(1,'#1c1e2100');
        g.fillStyle=q;g.fillRect(0,0,512,512);
      }
    }).t;
  }
  concrete.map=wornPour(819);concreteB.map=wornPour(265);cement.map=wornPour(4031);
  const stripe = card(512, 64, g => {
    g.fillStyle = '#d2a53a'; g.fillRect(0, 0, 512, 64);
    g.fillStyle = '#161916';
    for (let x = -128; x < 640; x += 128) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 64, 0);
      g.lineTo(x + 128, 64); g.lineTo(x + 64, 64); g.fill();
    }
    g.fillStyle = '#151b2099'; g.fillRect(0, 0, 512, 4); g.fillRect(0, 59, 512, 5);
    let k = 377;
    for (let i = 0; i < 300; i++) {
      k = k * 16807 % 2147483647;
      g.fillStyle = k % 3 ? '#493e2b55' : '#f5edd744';
      g.fillRect(k % 512, (k >> 9) % 64, 1 + k % 5, 1 + k % 2);
    }
  }).material;
  const voltage = card(256, 224, g => {
    g.fillStyle = '#bbb9ac'; g.fillRect(0, 0, 256, 224);
    g.fillStyle = '#9e281d'; g.fillRect(6, 6, 244, 51);
    ink(g, 'DANGER', 128, 34, 43, '#fff3d4', 239);
    ink(g, 'HIGH VOLTAGE', 128, 87, 30, '#1e282c', 241);
    g.beginPath(); g.moveTo(20, 200); g.lineTo(62, 120); g.lineTo(104, 200); g.closePath();
    g.fillStyle = '#f0b736'; g.fill(); g.strokeStyle = '#202027'; g.lineWidth = 6; g.stroke();
    ink(g, '!', 62, 171, 53, '#101921', 60);
    for (let i = 0; i < 7; i++) g.fillRect(119, 124 + i * 11, i === 6 ? 86 : 112, 5);
  }).material;
  const fireTag = card(192, 256, g=>{
    g.fillStyle='#f4eddd';g.fillRect(0,0,192,256);
    g.fillStyle='#9b241a';g.fillRect(6,6,180,244);
    ink(g,'FIRE',96,47,62,'#fffada',163);
    ink(g,'EXTINGUISHER',96,97,26,'#fffada',164);
    g.fillStyle='#fffada';g.fillRect(78,128,36,81);
    g.beginPath();g.moveTo(38,179);g.lineTo(154,179);g.lineTo(96,233);g.fill();
  }).material;
  const plate = card(512, 128, g => {
    g.fillStyle = '#292e30'; g.fillRect(0, 0, 512, 128);
    ink(g, 'AUXILIARY POWER', 256, 43, 41, '#d7e5df', 482);
    ink(g, 'AUTHORIZED PERSONNEL ONLY', 256, 89, 26, '#c7cac0', 485);
  }).material;
  // Square nuts and hex cap heads have their own projections, including around the hatch.
  function bolt(p, x, y, z, r = .022, metal = silver) {
    pipe(p, metal, [x, y, z], [x, y, z + r * .8], r, 6);
  }
  function cable(p, material, points, radius, seg = 8) {
    for (let i = 1; i < points.length; i++) pipe(p, material, points[i-1], points[i], radius, seg);
  }
  function catenary(p, m, start, end, sag, radius, steps = 10) {
    const arc = [];
    for (let i = 0; i <= steps; i++) {
      const u = i/steps;
      arc.push([start[0]*(1-u) + end[0]*u, start[1]*(1-u) + end[1]*u - sag*4*u*(1-u), start[2]*(1-u) + end[2]*u]);
    }
    cable(p, m, arc, radius, 6);
  }
  // The concrete formwork has narrow recesses against a shadow backing. Each large
  // segment carries shallow chamfers, adjacent pours use slightly different mixes.
  const mixes = [cement, concrete, concreteB, concreteB, concrete, cement, concreteB];
  function wallGrid(p, left, right, bottom, top, nx, ny, offset = 0) {
    const dx = (right - left) / nx, dy = (top - bottom) / ny;
    b(p, graphite, (left+right)/2, (bottom+top)/2, -.20, right-left, top-bottom, .31);
    for (let i = 0; i < nx; i++) {
      for (let j = 0; j < ny; j++) {
        const x = left + (i+.5)*dx, y = bottom + (j+.5)*dy;
        const mix = mixes[(i*3+j*5+offset)%7];
        b(p, mix, x, y, -.043, dx-.007, dy-.008, .086, .006);
        if (dx > 1.7 && dy > 1.15 && y < 5.7) {
          for (const sx of sides) for (const sy of sides) {
            const tx = x+sx*(dx*.5-.183), ty = y+sy*(dy*.5-.173);
            pipe(p, plugs, [tx,ty,-.003], [tx,ty,.0014], .016, 8);
          }
        }
      }
    }
  }
  function louvre(p, x, y, z, w, h, count) {
    b(p, rubber, x, y, z-.009, w+.011, h+.011, .018, .003);
    b(p, steel, x, y, z, w, h, .088, .004);
    for(const s of sides){
      b(p,greyGreen,x+s*(w*.5-.017),y,z+.072,.034,h-.015,.067,.002);
      b(p,greyGreen,x,y+s*(h*.5-.014),z+.069,w-.068,.028,.064,.002);
      for(const q of sides){
        const fx=x+s*(w*.5-.017),fy=y+q*(h*.5-.064);
        pipe(p,graphite,[fx,fy,z+.105],[fx,fy,z+.108],.0125,12);
        bolt(p,fx,fy,z+.108,.008);
        b(p,coal,fx,fy,z+.1145,.012,.002,.0008).rotation.z=q*.63;
      }
    }
    b(p, shade, x, y, z+.049, w-.076, h-.075, .016);
    for (let j = 0; j < count; j++) {
      const slat = b(p, graphite, x, y + (h-.095)*((j+.5)/count-.5), z+.068, w-.092, .018, .075);
      slat.rotation.x = -.52;
      b(p,steel,x,slat.position.y+.012,z+.101,w-.092,.016,.004).rotation.x=.07;
    }
    b(p, steel, x, y, z+.105, .027, h-.07, .023);
  }
  function batten(p, x, y, z, length, vertical, m = tube) {
    const frame = group(p, x, y, z);
    if (!vertical) frame.rotation.z = pi/2;
    b(frame, graphite, 0, 0, 0, .195, length, .093, .0035);
    b(frame, silver, 0, 0, .055, .15, length-.078, .04);
    for (const k of sides) {
      b(frame, coal, 0, k*(length/2-.06), .093, .17, .086, .102);
      pipe(frame, m, [k*.037, .119-length/2, .107], [k*.037, length/2-.119, .107], .019, 12);
      for(const s of sides){
        const x=s*.037,y=k*(length*.5-.106);
        b(frame,cabinet,x,y,.101,.052,.022,.054,.003);
        pipe(frame,silver,[x,y-k*.01,.107],[x,y-k*.026,.107],.0205,12);
      }
      b(frame,steel,0,k*(length*.5-.019),.097,.193,.011,.129,.0015);
      b(frame,graphite,0,k*(length*.5-.056),.147,.052,.029,.006,.001);
      bolt(frame,0,k*(length*.5-.056),.149,.008);
      b(frame, steel, k*.091, 0, .10, .016, length-.07, .125);
    }
    for (let j = -1; j <= 1; j++) {
      b(frame, graphite, 0, j*length*.33, .152, .19, .009, .011);
      for(const side of sides){
        b(frame,steel,side*.098,j*length*.33,.137,.008,.021,.047,.001);
        b(frame,steel,side*.086,j*length*.33,.162,.024,.021,.005);
      }
    }
  }
  // A red ribbed warning lens with pressed mount, retaining wire and guard ribs.
  function strobe(p,x,y,z) {
    b(p,shale,x,y,z,.265,.279,.073,.005);
    pipe(p,rubber,[x,y,z+.035],[x,y,z+.042],.123,24);
    for(const side of sides)for(const k of sides)bolt(p,x+side*.111,y+k*.115,z+.036,.009);
    pipe(p,silver,[x,y,z+.078],[x,y,z+.088],.111,24);
    for(let i=0;i<6;i++)bolt(p,x+.106*Math.cos(i*pi/3),y+.106*Math.sin(i*pi/3),z+.087,.006,graphite);
    pipe(p,coal,[x,y,z+.03],[x,y,z+.09],.119,12);
    pipe(p,red,[x,y,z+.087],[x,y,z+.179],.096,16);
    for(const v of [.11,.151,.182])pipe(p,fire,[x,y,z+v],[x,y,z+v+.006],.099,16);
    pipe(p,red,[x,y,z+.187],[x,y,z+.205],.087,16);
    for(const k of sides){
      b(p,steel,x+k*.052,y,z+.212,.007,.176,.009);
      for(const j of sides)b(p,steel,x+k*.052,y+j*.087,z+.151,.007,.009,.138);
    }
  }
  // Guarded incandescent wall fixtures, expressed in wall-local coordinates.
  function bulkhead(p,x,y,z,w) {
    const body=group(p,x,y,z),h=w*.82;
    b(body,graphite,0,0,-z*.5,w*.68,h*.7,z,.009);
    b(body,steel,0,0,-.083,w+.034,h+.034,.078,.018);
    b(body,tungsten,0,0,.009,w-.031,h-.033,.122,.022);
    for (const sign of sides) {
      b(body,coal,sign*w*.5,0,.013,.019,h+.037,.16);
      b(body,coal,0,sign*h*.5,.014,w+.023,.019,.16);
      b(body,graphite,0,sign*h*.213,.08,w,.01,.014);
      bolt(body,sign*w*.498,sign*h*.484,.091,.012);
    }
    for (const f of [-.3,0,.3]) b(body,graphite,w*f,0,.083,.01,h,.014);
  }
  // Continuous black service banks seen in both the forward and reverse views.
  // Channels, packing pieces and keeper straps are attached to a recessed web.
  function riser(p,num,step=.167,start=0,end=H,cast=false){
    const W=num*step+.10,h=end-start,y=.5*(end+start),R=step*.44,d=R+.064;
    b(p,shale,0,y,.014,W,h,.028);
    for(const s of sides)b(p,steel,s*(W*.5-.017),y,.065,.028,h,.132,.005);
    for(let i=0;i<num;i++){
      const x=(i-(num-1)*.5)*step;
      pipe(p,cast?castBox:i%3===0?graphite:coal,[x,start,d],[x,end,d],R,12);
      for(const yc of [start+.23,start+h*.32,end-.31]) {
        pipe(p,cast?steel:shale,[x,yc,d],[x,yc+.086,d],R+.008,10);
      }
    }
    const N=Math.ceil(h/1.76);
    for(let j=0;j<N;j++){
      const yy=start+.532+j*(h-.93)/(N-1||1);
      b(p,graphite,0,yy,.044,W,.105,.05);
      b(p,cast?epoxy:steel,0,yy,d+R+.013,W+.055,.057,.032,.006);
      for(const k of sides){
        b(p,graphite,k*.5*W,yy,d+.026,.041,.067,2*R+.06);
        b(p,shale,k*(W*.5-.026),yy,d+R+.030,.089,.023,.005,.001);
        b(p,silver,k*W*.49,yy,d+R+.034,.042,.041,.005);
        bolt(p,k*W*.49,yy,d+R+.037,.014,graphite);
      }
    }
  }
  // The removable rear flat is bounded by the service slots which are visible
  // outside the opening of the ring. Formwork is continuous between slots.
  const back = group(room, 0, 0, rear);
  wallGrid(back, -wall, wall, 0, H, 3, 3);
  b(back, graphite, 0, .141, .044, 2*wall, .282, .088);
  // Engraved strips share one sheet. Index each feed independently, even
  // where several junction boxes and their wires share a material batch.
  const hallPrint=card(768,1024,g=>{
    ['BANK    A-1','BANK    A-2','BANK    B-1','BANK    B-2','AUX      LINE      TRIP      TEST','CHARGE          READY',
     'ALARM','DISTRIBUTION    28-B','JB   01   /   EAST','JB   02   /   EAST','JB   03   /   EAST',
     'JB   01   /   WEST','JB   02   /   WEST','JB   03   /   WEST','ON','OFF'].forEach((txt,j)=>{
      g.fillStyle=j===6?'#803426':'#202529';g.fillRect(0,j*64,768,64);
      ink(g,txt,384,j*64+32,46,'#ebeade',729)
    })
  }).material;
  hallPrint.userData.kind=25;
  function hallTag(parent,i,x,y,z,w,h){
    const t=1-(i+.033)/16,v=t-.058,u=i===14||i===15?.412:i===6?.347:i<4?.212:.006;
    const a=new Mesh(geom([-w/2,-h/2,0,w/2,-h/2,0,w/2,h/2,0,-w/2,h/2,0],
      [0,0,1,0,0,1,0,0,1,0,0,1],[u,v,1-u,v,1-u,t,u,t],[0,1,2,0,2,3]),hallPrint);
    a.position.set(x,y,z);parent.add(a)
  }
  function junction(p,x,y,w,h,z=.171) {
    const face=z*1.1;
    b(p,graphite,x,y,z*.45,w+.008,h+.008,z*.91,.004);
    b(p,castBox,x,y,z*.60,w,h,z,.0042);
    b(p,rubber,x,y,face+.002,w-.009,h-.009,.005,.001);
    b(p,castBox,x,y,face+.009,w-.002,h-.002,.009,.002);
    for(const i of sides){
      const sx=x+i*(w*.5+.021);
      const sy=y+(w===.38?.164:w===.317?.109:0);
      b(p,shale,sx-i*.012,sy,.008,.049,.051,.015,.003);
      bolt(p,sx,sy,.015,.011);
      for(const j of sides){
        const fx=x+i*(w*.5-.022),fy=y+j*(h*.5-.021);
        bolt(p,fx,fy,face+.013,.008,steel);
        b(p,coal,fx,fy,face+.0196,.009,.0018,.00065).rotation.z=(x+y+j+i)*.93
      }
    }
    // Seal the actual conduit entries. The broad horizontal headers have
    // six closely pitched pipes while the smaller boxes use individual glands.
    if(w===.87)for(let k=0;k<6;k++){
      const u=x+(k-2.5)*.111;
      for(const s of sides)pipe(p,steel,[u,y+s*h*.49,.081],[u,y+s*(h*.5+.021),.081],.031,6)
    }
    if(w===.38||w===.288||w===.213||w===.306){
      const r=w===.38?.031:w===.288?.014:.017,cz=w===.38?.045:w===.288?.027:.053;
      const lo=y-h*.5;
      pipe(p,steel,[x,lo+.002,cz],[x,lo-.019,cz],r+.011,6);
      pipe(p,graphite,[x,lo-.019,cz],[x,lo-.035,cz],r+.006,10);
      if(w===.38){
        b(p,steel,x,y+.071,face+.014,.199,.032,.002);
        hallTag(p,(p.rotation.y<0?8:11)+(x< -1?0:x>1?2:1),x,y+.071,face+.0155,.191,.026)
      }
    }
    if(w===.317||w===.38){
      const runs=w===.317?[.987,.048,.073]:[1.959,.069,.051];
      for(const s of sides)for(let i=0;i<4;i++){
        const upper=runs[0]+i*runs[1],u=x+s*w*.5;
        if(w===.317&&((x<0&&s<0)||(x>1.7&&s>0)))continue;
        if(w===.38&&Math.abs(x)>1&&Math.sign(x)===s)continue;
        pipe(p,steel,[u-s*.002,upper,runs[2]],[u+s*.016,upper,runs[2]],.023,6)
      }
    }
  }
  for(const [x,n] of [[-2.58,6],[-.93,6],[1.76,6]]){
    const run=group(back,x,0,0), pitch=.111, d=.081;
    for(let i=0;i<n;i++){
      const u=(i-(n-1)*.5)*pitch;
      pipe(run,i%3===0?steel:epoxy,[u,1.077,d],[u,7.44,d],.018,9);
      for(const y of [1.097,2.474,2.824,5.445,5.816,6.868])
        pipe(run,shale,[u,y,d],[u,y+.083,d],.023,8);
    }
    b(run,castBox,0,1.066,.059,.47,.074,.119,.008);
    for(const y of [1.491,2.198,3.442,4.198,4.964,6.371,7.031]){
      b(run,shale,0,y,.031,.634,.046,.062);
      b(run,castBox,0,y,.109,.636,.032,.02,.004);
      for(const k of sides)bolt(run,k*.286,y,.12,.01);
    }
    for(const y of [2.72,5.72]){
      junction(run,0,y,.87,.205,.129);
      b(run,shale,0,y,.167,.104,.03,.008);
      for(let j=0;j<n;j++){
        const x=(j-(n-1)*.5)*pitch;
        pipe(run,graphite,[x,y-.222,d],[x,y-.081,d],.027,8);
      }
    }
  }
  // A hooded horizontal lamp throws a narrow band of amber light below the return.
  const lamp=group(back,-.14,3.14,0);
  b(lamp,shale,0,0,.065,.364,.434,.13,.009);
  for(const k of sides)b(lamp,graphite,0,k*.134,.194,.359,.116,.232,.009);
  b(lamp,tungsten,0,-.013,.216,.318,.118,.125,.016);
  for(const k of sides)b(lamp,shale,k*.174,0,.193,.018,.283,.221,.005);
  b(lamp,coal,0,.003,.283,.332,.009,.009);
  for(const s of sides){
    b(lamp,steel,s*.165,0,.301,.014,.283,.018,.002);
    for(const q of sides)bolt(lamp,s*.165,q*.111,.309,.008);
    b(lamp,rubber,0,s*.074,.269,.318,.007,.023);
  }
  pipe(lamp,steel,[0,-.214,.038],[0,-.251,.038],.024,6);
  pipe(lamp,graphite,[0,-.251,.038],[0,-.268,.038],.017,10);
  pipe(lamp,castBox,[0,-.139,.038],[0,-2.083,.038],.011,8);
  b(lamp,castBox,0,-2.083,.033,.133,.123,.063);
  junction(back,.482,2.196,.288,.185,.092);
  pipe(back,epoxy,[.482,.278,.027],[.482,2.116,.027],.014,8);
  for(const k of sides){
    const stub=group(back,.482+k*.111,2.312,.081);
    stub.rotation.z=-k*.682;
    pipe(stub,steel,[0,-.054,0],[0,.044,0],.021,8);
    pipe(stub,castBox,[0,.014,0],[0,.042,0],.043,9);
  }
  for(const i of [0,1,2,3]){
    const y=.987+i*.048;
    pipe(back,i%2?graphite:steel,[-.096,y,.073],[1.896,y,.073],.017,8);
  }
  for(const x of [-.144,.486,.871,1.321,1.782])junction(back,x,1.06,.317,.302,.117);
  for(const s of sides){
    const col=group(back,s*3.759,0,0),edge=s*3.216;
    obstacles.push([s*3.759-.504,rear,s*3.759+.504,rear+.317]);
    riser(col,5,.164);
    b(back,shale,edge,H/2,.016,.119,H,.066);
    for(const k of sides)b(back,steel,edge+k*.053,H/2,.043,.027,H,.093,.003);
    for(const y of [.76,2.152,3.622,5.003,6.449]){
      b(back,epoxy,edge,y,.092,.153,.197,.041,.007);
      for(const k of sides)bolt(back,edge+k*.042,y,.114,.013);
    }
    b(back,graphite,s*2.203,7.376,.138,4.391,.309,.28);
    for(const k of sides)b(back,steel,s*2.203,7.376+k*.156,.149,4.41,.031,.325);
    // Ends of service loops have cable glands into riser heads.
    for(let j=0;j<3;j++)
      catenary(back,j===2?rail:rubber,[s*3.821,7.174+j*.09,.368],[s*1.392,7.586,.354],.285+.114*j,.023);
    for(const [x,y] of [[4.374,7.262],[1.392,7.589]]){
      b(back,graphite,s*x,y,.207,.445,.299,.387,.019);
      b(back,steel,s*x,y,.402,.36,.226,.025,.006);
      for(const k of sides)bolt(back,s*x+k*.134,y,.417,.016);
    }
    const backlamp=group(back,s*2.55,6.4,.61);
    for(const k of sides)b(back,steel,s*2.55+k*.468,6.45,.304,.071,.096,.61);
    backlamp.rotation.x = pi*.69;
    batten(backlamp,0,0,0,1.36,false);
  }

  // Both doors travel in an exposed upper runway. The jamb is deeper than the
  // exposed leaf, with a second compression seal inside the painted hazard edge.
  function door(p, number) {
    const lettering = card(1024, 560, g => {
      g.fillStyle = '#365967'; g.fillRect(0,0,1024,560);
      ink(g,'C-'+number,512,202,442,'#d7e0d8',862);
      ink(g,'LEVEL 28',512,461,128,'#d2d7cc',762);
      g.fillStyle='#365967';
      g.fillRect(63,195,338,10);g.fillRect(601,227,320,9);
      g.fillRect(161,451,708,4);
      const shade=g.createLinearGradient(0,0,0,560);
      shade.addColorStop(0,'#000d1699');shade.addColorStop(.095,'#10130f00');
      shade.addColorStop(.91,'#10130f00');shade.addColorStop(1,'#181f2693');
      g.fillStyle=shade;g.fillRect(0,0,1024,560);
      let a=261+number;
      for(let j=0;j<4850;j++){
        a=a*16807%2147483647;
        g.fillStyle=a%2?'#2029305b':'#ded3c93b';
        g.fillRect(a%1024,(a>>10)%560,1+a%5,1+a%3);
        if(j%47===1)g.fillRect(a%1010,(a>>9)%550,1,7+a%86);
      }
    }).material;
    lettering.userData.kind=2;
    b(p,rubber,0,1.255,.031,2.724,2.51,.068);
    b(p,medium,0,1.22,.086,2.435,2.421,.079,.014);
    b(p,lettering,0,1.203,.126,2.187,1.223,.009);
    for(const k of sides){
      const x=k*1.319;
      b(p,naval,k*1.137,1.226,.125,.103,2.416,.116,.008);
      b(p,steel,x,1.263,.132,.217,2.526,.264,.017);
      b(p,shale,x-k*.074,1.242,.256,.068,2.482,.071,.008);
      b(p,silver,x-k*.108,1.22,.202,.021,2.441,.104);
      for(let j=0;j<2;j++)
        b(p,stripe,x+k*.025,.6125+1.225*j,.267,1.225,.112,.017).rotation.z=k*pi/2;
      for(const y of [.178,.916,1.595,2.287]){
        b(p,graphite,x+k*.119,y,.142,.094,.222,.242,.009);
        bolt(p,x+k*.122,y,.268,.027);
      }
      for(const y of [.31,2.121]){
        b(p,naval,k*.549,y,.122,1.072,.489,.013,.004);
        b(p,medium,k*.551,y,.128,1.043,.455,.021,.006);
        for(const v of [.169,.923])bolt(p,k*v,y,.139,.014,naval);
      }
      b(p,steel,k*1.088,2.695,.119,.351,.333,.244,.017);
      pipe(p,graphite,[k*1.09,2.688,.211],[k*1.09,2.688,.301],.115,14);
      bolt(p,k*1.09,2.688,.297,.046);
      b(p,shale,k*1.408,2.723,.141,.327,.614,.294,.015);
      strobe(p,k*1.408,2.854,.299);
      b(p,naval,0,1.205+k*.631,.162,2.268,.065,.09,.009);
    }
    for(const y of [.069,2.373])b(p,medium,0,y,.145,2.377,.094,.119,.009);
    b(p,graphite,0,2.505,.169,2.837,.179,.348,.016);
    for(const y of [2.431,2.585])b(p,steel,0,y,.342,2.919,.029,.094,.005);
    for(const k of sides)b(p,stripe,k*.615,2.504,.349,1.23,.114,.019);
    b(p,steel,0,2.894,.138,3.124,.059,.298,.012);
    b(p, rubber, 0, .014, .167, 2.58, .028, .36);
    for (const z of [.212, .311]) b(p, silver, 0, .029, z, 2.52, .011, .031);
    // Brushed steel control switch, gasket, key slots, indicator lens, armoured supply.
    const x = number === 1 ? 1.656 : -1.656;
    pipe(p, steel, [x, 1.63, .08], [x, 2.89, .08], .028);
    b(p, graphite, x, 1.405, .061, .275, .556, .158, .015);
    b(p, chalk, x, 1.405, .15, .227, .501, .036, .006);
    b(p, coal, x, 1.52, .175, .172, .142, .015);
    b(p, green, x, 1.55, .19, .113, .009, .016);
    b(p, rubber, x, 1.496, .19, .132, .01, .017);
    pipe(p, steel, [x, 1.33, .16], [x, 1.33, .207], .071, 16);
    pipe(p, fire, [x, 1.33, .206], [x, 1.33, .227], .054, 16);
    for (const a of sides) for (const d of sides) bolt(p, x+a*.089, 1.405+d*.218, .167, .009);
  }
  // Porcelain stacks and banded, sealed steel tanks. A shared manifold feeds the
  // paired units. Rounded shoulders are a turned profile instead of stacked rings.
  function turned(p,m,x,z,profile,N=24){
    const P=[],T=[],U=[],I=[];
    for(let i=0;i<profile.length;i++){
      const [y,r]=profile[i],lo=profile[Math.max(i-1,0)],hi=profile[Math.min(i+1,profile.length-1)];
      for(let k=0;k<=N;k++){
        const a=k*2*pi/N,c=Math.cos(a),s=Math.sin(a);
        P.push(x+c*r,y,z+s*r);
        T.push(...unit([c*(hi[0]-lo[0]),lo[1]-hi[1],s*(hi[0]-lo[0])]));
        U.push(k/N,i/(profile.length-1));
        if(i>0&&k>0){
          const q=P.length/3-1;
          I.push(q-N-2,q-1,q,q-N-2,q,q-N-1);
        }
      }
    }
    p.add(new Mesh(geom(P,T,U,I),m));
  }
  function capacitor(p,no){
    b(p,shale,0,.071,.507,.91,.142,.96,.018);
    b(p,steel,0,.174,.507,.859,.067,.916,.011);
    for(const s of sides){
      b(p,steel,s*.397,1.459,.137,.063,2.78,.086);
      for(const y of [.437,1.389,2.386]){
        b(p,graphite,s*.394,y,.309,.077,.089,.568,.008);
        bolt(p,s*.394,y,.592);
      }
      pipe(p,steel,[s*.377,.177,.539],[s*.377,2.466,.539],.025,10);
      for(const k of sides)pipe(p,steel,[s*.379,.187,.522+k*.38],[s*.379,.229,.522+k*.38],.032,6);
    }
    turned(p,greyGreen,0,.519,[[.207,.312],[.296,.359],[.346,.362],[2.231,.362],[2.299,.348],[2.345,.314],[2.385,.227],[2.412,.114],[2.413,.022]]);
    for(const y of [.227,.415,1.25,2.132,2.26]){
      pipe(p,shale,[0,y,.519],[0,y+.048,.519],.376,24);
      pipe(p,steel,[0,y+.045,.519],[0,y+.058,.519],.38,24);
      b(p,steel,0,y+.023,.896,.183,.09,.033,.007);
      for(const k of sides)bolt(p,k*.057,y+.025,.91,.015);
    }
    // Isolated feed-through. Split clamp and separate insulator flange keep
    // the fasteners clear of the lower shed of the porcelain bushing.
    pipe(p,steel,[0,2.366,.519],[0,2.423,.519],.186,24);
    pipe(p,rubber,[0,2.423,.519],[0,2.429,.519],.182,24);
    pipe(p,shale,[0,2.429,.519],[0,2.447,.519],.193,24);
    pipe(p,steel,[0,2.447,.519],[0,2.486,.519],.119,20);
    for(let i=0;i<8;i++){
      const a=i*pi/4,x=Math.sin(a)*.157,z=.519+Math.cos(a)*.157;
      pipe(p,silver,[x,2.447,z],[x,2.452,z],.021,10);
      pipe(p,graphite,[x,2.452,z],[x,2.469,z],.016,6)
    }
    for(const s of sides)for(const y of [.437,1.389,2.386]){
      const x=s*.377;
      pipe(p,steel,[x,y-.067,.539],[x,y+.067,.539],.031,10);
      pipe(p,graphite,[x,y+.067,.539],[x,y+.093,.539],.033,6)
    }
    const profile=[[2.47,.085]];
    for(let j=0;j<6;j++){
      const y=2.501+j*.081;
      profile.push([y,.086],[y+.008,.173],[y+.029,.169],[y+.06,.087]);
    }
    turned(p,porcelain,0,.519,profile,16);
    pipe(p,brass,[0,2.958,.519],[0,3.093,.519],.068,16);
    pipe(p,steel,[0,2.966,.519],[0,2.979,.519],.106,20);
    pipe(p,brass,[0,2.979,.519],[0,3.015,.519],.102,6);
    pipe(p,graphite,[0,3.053,.519],[0,3.062,.519],.083,16);
    for(let i=0;i<3;i++)pipe(p,shale,[0,3.096+i*.016,.519],[0,3.105+i*.016,.519],.064-.003*i,14);
    cable(p,rubber,[[0,3.06,.519],[0,3.16,.519],[0,3.216,.491],[0,3.263,.413],[0,3.268,.26],[0,3.268,.094]],.049,10);
    b(p,graphite,0,3.261,.07,.224,.19,.146,.029);
    b(p,shale,0,1.677,.879,.332,.339,.062,.014);
    b(p,voltage,0,1.711,.915,.268,.233,.011);
    b(p,coal,0,1.562,.919,.241,.029,.009);
    for(let j=0;j<no;j++)b(p,ivory,-.078+j*.042,1.562,.925,.022,.014,.005);
  }
  const meter=card(256,126,g=>{
    g.fillStyle='#d5cfb2';g.fillRect(0,0,256,126);
    for(let i=0;i<41;i++){
      const a=(i/40-.5)*1.47;
      g.save();g.translate(128,144);g.rotate(a);
      g.fillStyle=i>35?'#8f2619':'#222632';
      g.fillRect(-1,-130,2.4,i%5?7:15);g.restore();
    }
    ink(g,'0',30,74,15,'#34322e',24);ink(g,'50',128,41,15,'#34322e',24);
    ink(g,'100',221,74,15,'#7f2517',29);ink(g,'kV',53,102,19,'#272821',49);
  },.16,.37).material;
  function switchgear(p,compact=false){
    // Floor-standing hinged cabinet with a shallow overhanging steel top, lock,
    // a pair of steel pulls and either meters or two stacked banks of grilles.
    b(p,shale,0,.103,.239,1.39,.206,.441,.015);
    b(p,greyGreen,0,1.315,.212,1.448,2.27,.424,.019);
    b(p,steel,0,2.447,.248,1.516,.064,.497,.012);
    b(p,rubber,0,1.321,.418,1.354,2.153,.029);
    for(const s of sides){
      const x=s*.338,u=s*.091;
      b(p,compact?sage:epoxy,x,1.32,.443,.665,2.121,.046,.0035);
      for(const y of [.558,1.235,2.041]){
        pipe(p,graphite,[s*.679,y,.45],[s*.679,y+.136,.45],.018,8);
        b(p,steel,s*.678,y+.068,.44,.066,.059,.035);
      }
      for(const y of [.969,1.231]){
        pipe(p,graphite,[u,y,.466],[u,y,.472],.027,16);
        pipe(p,silver,[u,y,.472],[u,y,.479],.024,14);
        pipe(p,steel,[u,y,.479],[u,y,.524],.014,12);
        bolt(p,u,y,.537,.006,graphite)
      }
      pipe(p,silver,[u,.96,.524],[u,1.24,.524],.015,12);
      pipe(p,rubber,[u,.891,.466],[u,.891,.471],.032,22);
      pipe(p,silver,[u,.891,.471],[u,.891,.483],.029,22);
      pipe(p,graphite,[u,.891,.483],[u,.891,.486],.021,20);
      pipe(p,brass,[u,.891,.486],[u,.891,.488],.018,20);
      b(p,rubber,u+.001,.888,.489,.004,.021,.002);
      b(p,rubber,u-.001,.899,.489,.006,.003,.002);
      for(const y of [.49,.534,.578,.622,.666]){
        b(p,shale,x,y,.468,.466,.013,.018);
        b(p,greyGreen,x,y+.015,.471,.479,.021,.03).rotation.x=.42;
      }
    }
    b(p,plate,-.337,2.207,.47,.496,.124,.01);
    b(p,voltage,.411,.944,.471,.237,.206,.008);
    if(compact){
      for(const k of sides)louvre(p,k*.335,1.732,.484,.521,.615,9);
      b(p,graphite,-.366,.991,.479,.19,.347,.032,.011);
      b(p,rubber,-.366,1.023,.512,.083,.177,.059,.009);
      b(p,fire,-.366,1.046,.563,.141,.072,.089,.012).rotation.x=.39;
    }else{
      for(let i=0;i<4;i++){
        const x=(i-1.5)*.303;
        hallTag(p,i,x,1.703,.4665,.186,.035);
        hallTag(p,4,x,1.643,.4665,.221,.024);
        hallTag(p,5,x,1.452,.4665,.205,.023);
        b(p,rubber,x,1.862,.47,.274,.233,.011,.002);
        b(p,coal,x,1.862,.494,.263,.224,.064,.005);
        b(p,meter,x,1.876,.526,.229,.116,.002);
        for(const s of sides){
          b(p,graphite,x+s*.117,1.876,.533,.008,.129,.019,.0015);
          b(p,graphite,x,1.876+s*.061,.533,.231,.008,.019,.001);
          bolt(p,x+s*.106,1.777,.526,.007,steel);
          b(p,rubber,x+s*.106,1.777,.532,.009,.0016,.00055).rotation.z=s*.62;
        }
        pipe(p,graphite,[x,1.788,.526],[x,1.788,.532],.012,16);
        b(p,steel,x,1.788,.532,.015,.002,.001).rotation.z=.22;
        const pointer=group(p,x,1.812,.53);pointer.rotation.z=[.22,-.41,.11,-.23][i];
        b(pointer,graphite,0,.054,0,.0021,.108,.002);
        pipe(p,graphite,[x,1.812,.528],[x,1.812,.542],.008,16);
        b(p,coal,x,1.572,.483,.246,.115,.039,.003);
        for(let j=0;j<4;j++){
          const a=x+(j-1.5)*.053,raised=i+j===2;
          b(p,steel,a,1.566,.504,.047,.085,.008,.002);
          b(p,rubber,a,1.566,.51,.043,.081,.013,.002);
          b(p,shade,a,1.566,.519,.038,.076,.007,.001);
          const lever=group(p,a,1.566,.521);
          lever.rotation.x=raised?.34:-.32;
          b(lever,raised?fire:cabinet,0,0,.003,.034,.064,.026,.003);
          b(lever,chalk,0,.018,.0162,.0027,.012,.0006);
          for(let l=0;l<3;l++)b(lever,greyGreen,0,-.013-.005*l,.0167,.023,.0012,.0014);
        }
        for(const k of sides){
          const a=x+k*.066;
          pipe(p,rubber,[a,1.379,.466],[a,1.379,.474],.033,20);
          pipe(p,silver,[a,1.379,.474],[a,1.379,.484],.031,20);
          pipe(p,coal,[a,1.379,.484],[a,1.379,.488],.026,20);
          const dome=group(p,a,1.379,.488);dome.rotation.x=pi/2;
          turned(dome,k>0?green:glow,0,0,[[0,.021],[.005,.021],[.009,.019],[.012,.013],[.014,.00005]],16);
          for(const j of sides)bolt(p,a+.028*j,1.379,.484,.0023,graphite)
        }
      }
    }
    for(let i=0;i<5;i++){
      const x=(i-2)*.217;
      pipe(p,steel,[x,2.461,.165],[x,3.234,.165],.038,10);
      for(const y of [2.459,3.145])pipe(p,graphite,[x,y,.165],[x,y+.082,.165],.05,10);
    }
  }
  // Projector housings follow the same inclination as the direct lights.
  function projector(parent, x, y, z, yaw, pitch) {
    const body = group(parent, x, y, z, yaw);
    const head = group(body);
    head.rotation.x = pitch;
    for (const side of sides) {
      b(body, steel, side*.221, .137, 0, .034, .372, .054,.004);
      pipe(body, graphite, [side*.17,0,0], [side*.244,0,0], .065, 18);
      pipe(body, silver, [side*.244,0,0], [side*.253,0,0], .053, 18);
      pipe(body, shale, [side*.253,0,0], [side*.281,0,0], .038, 6);
      pipe(body, steel, [side*.281,0,0], [side*.29,0,0], .021, 12);
      b(body, graphite, side*.291, 0,0, .002,.005,.03).rotation.x=.24;
      b(body,shale,side*.221,.268,0,.041,.092,.063,.003);
      bolt(body,side*.221,.268,.032,.012,steel);
    }
    b(body, graphite, 0, .322, 0, .491, .047, .109);
    pipe(head, graphite, [0,0,-.294], [0,0,.066], .179, 18);
    pipe(head, steel, [0,0,-.233], [0,0,-.189], .194, 18);
    pipe(head, coal, [0,0,.061], [0,0,.121], .199, 18);
    pipe(head, silver, [0,0,.12], [0,0,.128], .169, 24);
    pipe(head, rubber, [0,0,.128], [0,0,.132], .153, 24);
    pipe(head, tube, [0,0,.132], [0,0,.135], .143, 24);
    for(let j=0;j<4;j++){
      const z=-.285+j*.013;
      pipe(head,steel,[0,0,z],[0,0,z+.004],.19,20)
    }
    pipe(head,coal,[0,0,-.322],[0,0,-.294],.132,20);
    pipe(head,shale,[0,0,-.345],[0,0,-.322],.115,20);
    pipe(head,steel,[0,0,-.368],[0,0,-.344],.034,6);
    operatorLead(head,rubber,[[0,0,-.365],[0,.015,-.412],[.051,.105,-.43],[.128,.237,-.39],[.146,.212,-.267],[.141,.223,-.214]],.011,8);
    pipe(body,steel,[.141,.276,-.044],[.141,.31,-.044],.023,6);
    for(let i=0;i<8;i++){
      const x=.182*Math.sin(pi*i/4),y=.182*Math.cos(pi*i/4);
      bolt(head,x,y,.121,.009,steel);
    }
    for (const sign of sides) {
      b(head, graphite, sign*.192, 0, .205, .018, .282, .174).rotation.y = sign*.212;
      b(head, coal, 0, sign*.192, .205, .282, .018, .174).rotation.x = -sign*.212;
    }
  }
  // Survey 07A (2007) shows two tapering piers near the landing. The side
  // windows and the door centres differ in depth. Local +Z points into the room.
  function sideCollision(s,z1,z2,d){
    const x=s*wall,x1=s*(wall-d);
    obstacles.push([Math.min(x,x1),z1,Math.max(x,x1),z2]);
  }
  function buttress(p){
    b(p,shale,0,H/2,.346,.498,H,.692);
    b(p,cement,0,H/2,.772,.546,H,.171,.011);
    b(p,shale,0,H/2,.863,.118,H,.077,.004);
    for(const k of sides){
      const wing=group(p,k*.605,0,.402,k*.892);
      wallGrid(wing,-.533,.533,0,H,1,3,k===1?2:5);
      b(p,concreteB,k*.186,H/2,.862,.18,H,.109,.009);
      b(p,steel,k*.09,H/2,.876,.041,H,.104,.004);
      for(const y of [.248,2.822,5.691,7.864]){
        b(p,epoxy,k*.117,y,.921,.219,.174,.029,.006);
        b(p,steel,k*.117,y,.938,.083,.101,.006,.001);
        pipe(p,graphite,[k*.117,y,.941],[k*.117,y,.945],.026,12);
        bolt(p,k*.117,y,.945,.016);
      }
    }
    b(p,shale,0,.091,.824,.593,.182,.238,.012);
  }
  function serviceLight(p){
    // Framed milk-glass practical with a folded dark hood. Light is also visible
    // side-on in the reverse angle, so both short end panes are modelled.
    b(p,shale,0,0,.051,.37,.354,.103,.005);
    b(p,rubber,0,-.04,.104,.364,.201,.01,.002);
    b(p,tungsten,0,-.037,.156,.357,.171,.144,.012);
    b(p,coal,0,.107,.116,.411,.113,.253,.006);
    b(p,shale,0,-.157,.126,.399,.04,.269,.004);
    b(p,graphite,0,-.03,.236,.361,.006,.008);
    b(p,graphite,0,.166,.127,.423,.009,.274,.002);
    b(p,steel,0,.041,.188,.384,.009,.122,.001).rotation.x=-.147;
    b(p,steel,0,-.13,.19,.38,.008,.138,.001).rotation.x=.126;
    for(const k of sides){
      b(p,rubber,0,-.044+k*.081,.229,.359,.009,.015,.001);
      b(p,shale,k*.181,-.041,.233,.021,.202,.014,.002);
      b(p,graphite,k*.191,-.038,.106,.021,.212,.031,.002);
      b(p,steel,k*.171,-.028,.24,.017,.024,.009,.001);
      for(const y of [.106,-.153]){
        const face=y>0?.243:.26;
        pipe(p,graphite,[k*.157,y,face-.001],[k*.157,y,face+.003],.015,12);
        bolt(p,k*.157,y,face+.003,.009);
      }
    }
    pipe(p,steel,[0,.169,.039],[0,.19,.039],.029,6);
    pipe(p,graphite,[0,.19,.039],[0,.197,.039],.023,12);
  }
  for(const s of sides){
    const side=z=>group(room,s*wall,0,z,-s*pi/2);
    const doorZ=s<0?8.8:10.6;
    const span=front-rear,mid=.5*(front+rear);
    const bay=side(mid);
    // West portal. Local X runs towards the ring on this wall.
    const opening=mid-doorZ;
    // The full-depth wall starts beyond the pocket of each retracted leaf.
    const panels=s>0?[[-span*.5,span*.5,5]]:[[-span*.5,opening-1.773,1],[opening+1.773,span*.5,3]];
    for (const [left,right,count] of panels) {
      wallGrid(bay,left,right,0,H,count,3,s>0?2:5);
      const sillSegments=s>0?[[left,doorZ-mid-.94],[doorZ-mid+.94,right]]:[[left,right]];
      for(const [a,bx] of sillSegments){
        b(bay,concreteB,(bx+a)/2,.097,.022,bx-a,.194,.044);
        b(bay,shale,(bx+a)/2,.194,.039,bx-a,.021,.02)
      }
    }
    if(s<0)wallGrid(bay,opening-1.773,opening+1.773,2.4,H,2,2);
    // Keep the clean casting area between the terminals and the upper ducting.
    // Fine seams pick up grazing light, and support the horizontal circuitry.
    for(const y of [2.91,5.758]){
      b(bay,shale,0,y,.003,span,.016,.009);
      b(bay,cement,0,y-.018,.004,span,.02,.012);
    }
    const pier=side(4.3);
    buttress(pier);
    // M15. A vertical galvanised conduit follows the room-facing cheek.
    // The alarm is a bell with a shallow domed cap and a central fixing.
    const cheek=group(pier,s*.576,0,.442,s*.892);
    const line=group(cheek,s*.003,0,.008);
    pipe(line,steel,[0,.23,.053],[0,3.717,.053],.017,10);
    for(const y of [.435,1.444,2.073,3.343]) {
      b(line,shale,0,y,.034,.098,.029,.064);
      pipe(line,steel,[0,y-.017,.053],[0,y+.021,.053],.023,8);
    }
    junction(line,0,3.719,.306,.147,.079);
    for(const k of sides){
      const conduit=group(line,k*.083,3.802,.052,-.007);
      conduit.rotation.z=-k*.417;
      pipe(conduit,steel,[0,-.077,0],[0,.126,0],.014,8);
      pipe(conduit,epoxy,[0,.081,0],[0,.13,0],.026,9);
    }
    if(s>0){
      b(line,graphite,0,2.407,.062,.197,.229,.127,.013);
      const bell=group(line,0,2.407,.105);
      bell.rotation.x=pi/2;
      turned(bell,fire,0,0,[[.001,.139],[.011,.151],[.021,.151],[.034,.145],[.095,.138],[.114,.126],[.132,.091],[.142,.041],[.144,.008]],32);
      pipe(bell,rail,[0,.142,0],[0,.154,0],.023,9);
      pipe(bell,silver,[0,.153,0],[0,.161,0],.011,6);
      // Pivoted striker sits just clear of the outer lip in its rest position.
      b(line,steel,.126,2.365,.08,.096,.073,.047,.004);
      pipe(line,shale,[.157,2.371,.077],[.157,2.371,.159],.017,12);
      b(line,silver,.17,2.414,.153,.011,.103,.01,.001).rotation.z=-.29;
      bolt(line,.157,2.371,.159,.009,steel);
      pipe(line,graphite,[.175,2.454,.139],[.175,2.454,.173],.021,16);
      pipe(line,steel,[0,2.407,.266],[0,2.407,.272],.009,10);
      junction(line,0,1.616,.213,.294,.127);
      b(line,chalk,0,1.616,.158,.146,.231,.016,.005);
      pipe(line,graphite,[0,1.614,.166],[0,1.614,.197],.046,12);
      pipe(line,silver,[0,1.614,.194],[0,1.614,.201],.044,24);
      pipe(line,rubber,[0,1.614,.201],[0,1.614,.205],.037,20);
      pipe(line,cabinet,[0,1.614,.205],[0,1.614,.213],.033,24);
      for(const k of sides)bolt(line,0,1.616+k*.093,.166,.006,graphite);
      hallTag(line,6,0,1.681,.1667,.094,.023);
    }else{
      junction(line,.056,1.677,.312,.423,.127);
      b(line,shale,.059,1.643,.166,.231,.088,.017);
      for(const x of [-.025,.057,.139])bolt(line,x,1.641,.176,.022);
      junction(line,-.058,.294,.246,.301,.121);
      cable(line,steel,[[.092,.295,.088],[.167,.295,.088],[.204,.341,.088],[.204,1.606,.088]],.014);
    }
    sideCollision(s,3.98,4.62,.955);
    sideCollision(s,3.68,4.92,.574);
    sideCollision(s,3.39,5.21,.257);
    // Vertical rolled sections behind the two pinned ring mounts.
    for(const z of [-.655,.638]){
      const arm=side(z);
      b(arm,shale,0,H/2,.054,.129,H,.108,.009);
      for(const k of sides)b(arm,steel,k*.065,H/2,.091,.037,H,.083);
      for(const y of [.316,2.493,5.507,7.819]){
        b(arm,epoxy,0,y,.137,.194,.211,.024,.004);
        for(const k of sides)bolt(arm,k*.059,y,.151,.013);
      }
    }
    // Deep pipes terminate above the tank feeds in a dark service trench
    // behind the prop. The forward run is raised above the eye line.
    const stack=side(-1.106);
    riser(stack,3,.161);
    for(const z of [-3.61,-2.523]){
      const tank=side(z);tank.scale.z=.797;
      capacitor(tank,(s>0?2:0)+(z> -3?2:1));
      sideCollision(s,z-.465,z+.465,.798);
      const strap=side(z);
      b(strap,shale,0,3.309,.047,.286,.319,.082,.009);
      pipe(strap,epoxy,[0,3.351,.061],[0,6.279,.061],.041,12);
      for(const y of [3.651,4.725,5.799]){
        b(strap,steel,0,y,.056,.182,.038,.113);
        for(const k of sides)bolt(strap,k*.067,y,.113,.011);
      }
    }
    // Sparse runs enter the lateral junctions, leaving the central casting
    // and the square tungsten lamp legible from the two fixed-camera angles.
    const chain=side(2.064);
    for(let i=0;i<4;i++){
      const y=1.959+i*.069;
      pipe(chain,i%2?steel:epoxy,[-1.31,y,.051],[1.317,y,.051],.018,9);
    }
    for(const x of [-1.303,-.053,1.264]){
      junction(chain,x,2.069,.38,.453,.132);
      pipe(chain,graphite,[x,.173,.045],[x,1.86,.045],.031,9);
      for(const y of [.318,1.425])pipe(chain,steel,[x,y,.045],[x,y+.069,.045],.038,10);
    }
    for(const y of [.262,6.207,7.063]){
      for(const [left,right] of (y<1?(s>0?[[-span*.5,doorZ-mid-.945],[doorZ-mid+.945,span*.5]]:panels):[[-span*.5,span*.5]])){
        b(bay,shale,(left+right)*.5,y,.074,right-left,y<1?.06:.106,.143,.003);
        for(const k of sides)b(bay,steel,(left+right)*.5,y+k*(y<1?.033:.052),.079,right-left,.022,.173);
      }
    }
    for(let j=0;j<4;j++){
      const y=6.344+j*.192,r=j===3?.061:.073;
      pipe(bay,[shale,graphite,coal,rail][j],[-span*.5,y,.1],[span*.5,y,.1],r,12);
      for(const x of [-7.317,-2.513,1.254,5.679])pipe(bay,steel,[x,y,.1],[x+.064,y,.1],r+.013,10);
    }
    for(const z of [-3.734,-2.196,.914,3.218,5.636,7.841,10.05,12.261]){
      const p=side(z);
      b(p,steel,0,6.632,.205,.064,.911,.03,.004);
      for(const y of [6.203,7.072]){
        b(p,graphite,0,y,.132,.138,.101,.207);
        bolt(p,0,y,.238,.021);
      }
      b(p,epoxy,0,7.691,.051,.159,1.184,.102);
    }
    const c=side(8.112);
    for(let i=0;i<3;i++)
      catenary(c,i===1?rail:rubber,[-1.88,7.127,.329+i*.071],[1.88,7.071,.348+i*.071],.383+i*.129,.026,9);
    for(const end of sides){
      b(c,shale,end*1.88,7.138,.244,.218,.348,.511,.014);
      b(c,steel,end*1.88,7.339,.381,.078,.419,.089);
      b(c,epoxy,end*1.88,7.48,.255,.18,.172,.51);
      bolt(c,end*1.88,7.141,.507,.026);
    }
    for(const z of s<0?[11.313]:[6.29]){
      switchgear(side(z),s>0);
      b(side(z),epoxy,0,3.264,.131,1.172,.233,.267,.011);
      sideCollision(s,z-.766,z+.766,.59);
    }
    if(s<0){
      // Wall-mounted extinguisher, separate service tag, hose and wall saddle.
      makeDryCylinder(side(10.211));
    }else{
      // Separate hardwired isolation box and two external latch clips.
      const cut=side(7.936);
      b(cut,graphite,0,1.247,.079,.461,.697,.166,.018);
      b(cut,chalk,0,1.247,.179,.43,.667,.064,.017);
      b(cut,voltage,0,1.401,.211,.214,.187,.011);
      b(cut,shale,0,1.129,.214,.178,.207,.01,.003);
      b(cut,coal,0,1.129,.222,.079,.173,.007,.002);
      b(cut,shade,0,1.129,.226,.043,.166,.003,.001);
      for(const k of sides){
        b(cut,steel,k*.052,1.128,.239,.01,.146,.039,.002);
        pipe(cut,silver,[k*.026,1.129,.244],[k*.063,1.129,.244],.021,18);
        pipe(cut,graphite,[k*.063,1.129,.244],[k*.071,1.129,.244],.014,6);
        for(const j of sides)bolt(cut,k*.072,1.129+j*.083,.22,.006);
        b(cut,steel,k*.036,1.055,.248,.007,.031,.046,.002);
        pipe(cut,shade,[k*.039,1.057,.26],[k*.04,1.057,.26],.006,12);
      }
      const bar=group(cut,0,1.129,.244);bar.rotation.x=.64;
      b(bar,graphite,0,0,.026,.033,.024,.091,.002);
      b(bar,fire,0,0,.083,.107,.044,.06,.005);
      for(let k=-3;k<=3;k++)b(bar,rail,k*.012,0,.113,.003,.031,.0014);
      hallTag(cut,7,0,1.265,.212,.251,.032);
      hallTag(cut,14,-.138,1.182,.212,.068,.033);
      hallTag(cut,15,-.138,1.061,.212,.068,.033);
      for(const sign of sides) {
        b(cut,steel,sign*.213,1.242,.18,.052,.109,.089,.002);
        b(cut,shale,sign*.203,1.242,.227,.03,.096,.007,.001);
        b(cut,silver,sign*.203,1.242,.233,.024,.059,.011,.002);
        for(const y of [1.209,1.276])bolt(cut,sign*.203,y,.231,.0045);
        for(const y of [.88,1.593]){
          pipe(cut,steel,[sign*.108,y,.063],[sign*.108,y+.035,.063],.04,6);
          pipe(cut,graphite,[sign*.108,y-.007,.063],[sign*.108,y+.042,.063],.031,12)
        }
        pipe(cut,steel,[sign*.108,1.551,.063],[sign*.108,3.162,.063],.024,8);
        pipe(cut,rubber,[sign*.108,.351,.063],[sign*.108,.961,.063],.027,8);
      }
      b(cut,epoxy,0,.315,.056,.362,.137,.127,.013);
    }
    if(s<0)sideCollision(s,5.285,6.845,.62);
    if(s>0) {
      makeEastBulkhead(side(doorZ));
      sideCollision(s,doorZ-1.19,doorZ+1.19,.366);
    }
    for(const z of [1.71,doorZ-.714,doorZ+.714]){
      const p=side(z);
      const y=z<2?3.5:3.37;
      serviceLight(group(p,0,y,0));
      if(z<2){
        pipe(p,castBox,[0,y+.151,.039],[0,6.197,.039],.017,9);
        for(const yy of [4.035,5.841])b(p,epoxy,0,yy,.046,.138,.034,.064);
      }
    }
    projector(room,s*3.7,6.5,2.8,pi+s*.92,.62);
    pipe(room,steel,[s*3.7,6.82,2.8],[s*3.7,7.98,2.8],.061);
  }
  // Three panes occupy a shallow projecting bay on each level. The actual
  // reflection plane coincides with the centre glass. Side panes use analytic
  // reflections of the light sources with their own, oblique normals.
  const face=group(room,0,0,front,pi);
  const midWidth=4.30,wingRun=1.07,wingLength=wingRun*Math.SQRT2;
  function bayWall(p,width,wing){
    const W=width*.5;
    for(const [a,d] of [[0,1.88],[4.32,6.23],[8.12,H]])
      wallGrid(p,-W,W,a,d,1,1);
    // Keep the glazing clear in the centre. Both sides include mouldings,
    // a rubber setting block and short shutter guides above the head rail.
    for(const [lo,hi] of [[2,4.2],[6.35,8.0]]){
      const y=(lo+hi)*.5,A=(hi-lo)*.5;
      const end=wing&&lo>5?.958:0;
      const V=W-end*.5;
      const center=-wing*end*.5;
      const window=new Mesh(geom([-V,-A,0,V,-A,0,V,A,0,-V,A,0],
        [0,0,1,0,0,1,0,0,1,0,0,1],[0,0,1,0,1,1,0,1],[0,1,2,0,2,3]),glass);
      window.position.set(center,y,0);
      window.userData.pane=true;
      window.userData.oblique=!!wing;
      p.add(window);
      if(end>0)b(p,cement,wing*V,y,-.101,end+.04,A*2+.24,.314,.01);
      for(const k of sides){
        // Sill / head. Recess each metal return into the cast band.
        b(p,shale,0,y+k*(A+.073),-.101,width+.075,.164,.441,.011);
        b(p,epoxy,0,y+k*(A+.031),.103,width+.038,.068,.074,.006);
        b(p,steel,center,y+k*(A+.003),.011,2*V,.031,.131);
        b(p,rubber,center,y+k*(A-.016),0,2*V,.035,.057,.003);
        b(p,rubber,center,y+k*(A-.028),.03,2*V-.12,.009,.007,.001);
        b(p,steel,center,y+k*(A-.011),-.049,2*V-.126,.013,.018,.0015);
          if(lo<5){
            // Thin visible laminate edge. Only the optical centre is alpha blended.
            b(p,steel,center,y+k*(A-.036),.001,2*V-.122,.005,.034,.001);
            for(let f=-1;f<=1;f++){
              const bx=center+(V-.225)*f;
              b(p,epoxy,bx,y+k*(A+.037),.151,.159,.059,.022,.005);
              for(let s of sides)bolt(p,bx+s*.055,y+k*(A+.037),.165,.008);
            }
          }
        const x=center+k*(V-.017);
        b(p,steel,x,y,-.036,.072,2*A,.172,.003);
        b(p,epoxy,x,y,.054,.056,2*A,.025,.004);
        b(p,rubber,x-k*.039,y,.005,.024,2*A,.061);
        for(let i=-2;i<=2;i++)bolt(p,x,y+i*A*.399,.069,.009,steel);
        if(wing&&k===wing){
          b(p,shale,x,y,-.081,.144,2*A+.235,.322,.009);
          b(p,steel,x-wing*.079,y,.095,.023,2*A,.089);
        }
      }
      b(p,graphite,center,y+A-.023,.07,2*V-.132,.053,.048,.002);
      b(p,shale,center,y+A+.194,-.013,2*V,.153,.211,.009);
      for(let j=0;j<(wing?2:6);j++){
        const count=wing?2:6,x=center+V*((2*j+1)/count-1);
        b(p,epoxy,x,y+A+.191,.095,2*V/count-.013,.133,.026,.004);
        for(const k of sides)bolt(p,x+k*.353*V*2/count,y+A+.191,.112,.009,shale);
      }
    }
    b(p,shale,0,.097,.022,width,.194,.044);
    b(p,epoxy,0,.191,.043,width,.02,.034);
  }
  bayWall(face,midWidth,0);
  for(const s of sides){
    const wing=group(face,s*(midWidth+wingRun)*.5,0,wingRun*.5,-s*pi/4);
    bayWall(wing,wingLength,s);
    // Return the office slab ends behind the oblique glass. The slabs are
    // clipped diagonally so they never protrude through the exterior concrete.
    const inset=group(face,s*4.071,0,.411);
    b(inset,cement,0,H*.5,0,1.712,H,1.34,.009);
    const returns=group(face,s*3.839,0,1.139);
    wallGrid(returns,-.598,.598,0,H,1,3);
    b(returns,cement,-s*.566,H*.5,.014,.219,H,.266,.009);
    b(returns,steel,-s*.554,H*.5,.132,.066,H,.073,.003);
    for(const y of [.435,2.832,4.352,6.214,7.939])bolt(returns,-s*.554,y,.168,.021,steel);
    b(returns,shale,s*.414,H*.5,.044,.138,H,.096);
    for(const u of [.231,.304]){
      pipe(returns,epoxy,[s*u,.189,.063],[s*u,8.389,.063],.026,10);
      for(const y of [.456,3.892,7.715])pipe(returns,steel,[s*u,y,.063],[s*u,y+.078,.063],.034,9);
    }
    for(const y of [2.361,4.332,6.784])junction(returns,s*.268,y,.321,.236,.127);
    strobe(returns,s*.268,4.72,.094);
    // Hidden office-side triangular floor sections. Each strip lies inside
    // the glazing line even when observed obliquely from close at the jamb.
    for(let i=0;i<8;i++){
      const d=(i+1)*wingRun/8,x=midWidth*.5+d-wingRun/16;
      for(const y of [.997,5.155,8.526])
        b(face,y<2?graphite:greyGreen,s*x,y,d*.5-.261,wingRun/8,.142,d+.03);
    }
    sideCollision(s,front-1.397,front,1.222);
    for(let j=0;j<4;j++)sideCollision(s,front-.331-j*.269,front,2.29-j*.269);
    // A small pan/tilt surveillance unit sits on the concrete apron between
    // the two rows of glazing, looking down the slope.
    const mount=group(face,s*1.969,4.957,0);
    b(mount,graphite,0,.03,.095,.234,.43,.239,.014);
    b(mount,steel,0,-.076,.276,.127,.144,.364);
    pipe(mount,graphite,[0,-.028,.413],[0,.099,.413],.101,12);
    const pod=group(mount,0,.139,.409,-s*.279);
    pod.rotation.x=.279;
    b(pod,epoxy,0,0,0,.439,.284,.673,.021);
    b(pod,shale,0,-.013,.292,.471,.268,.129,.013);
    b(pod,chalk,0,.141,.029,.498,.04,.759,.006);
    pipe(pod,graphite,[0,0,.349],[0,0,.414],.121,16);
    pipe(pod,rubber,[0,0,.411],[0,0,.428],.088,16);
    b(pod,red,.169,.064,.369,.023,.019,.016);
    cable(mount,rubber,[[s*.122,.083,.194],[s*.226,.079,.253],[s*.311,-.028,.299],[s*.286,-.168,.199],[s*.148,-.206,.082],[s*.083,-.162,.059]],.014);
  }
  // Restrained horizontal pours on the wide sill and the upper apron.
  for(const y of [.916,4.752]){
    b(face,cement,0,y,.001,4.239,.017,.007);
    for(const s of sides)for(const x of [.675,1.989])
      pipe(face,plugs,[s*x,y+.161,0],[s*x,y+.161,.005],.017,10);
  }
  // Keep the electronics in time with the mechanical ring. This update runs at
  // instrumentation speed rather than frame rate. The radar and dial are original.
  function drawReadout(g, time, count, live, dir) {
    g.fillStyle = '#071d2c'; g.fillRect(0,0,384,256);
    g.fillStyle = '#255371'; g.fillRect(0,0,384,26);
    ink(g,'SGC     DIALING SEQUENCE', 12, 14, 14, '#b9f4f3', 300, 'left');
    g.fillStyle = '#133b54';
    for (let x=0; x<384; x+=12) g.fillRect(x,27,1,228);
    for (let y=27; y<256; y+=12) g.fillRect(0,y,384,1);
    for (const radius of [59,68,72,81,89]) {
      g.beginPath(); g.strokeStyle = radius===72 ? '#94e8ff' : '#507894';
      g.lineWidth = radius===72 ? 3 : 1;
      g.arc(104,138,radius,0,2*pi); g.stroke();
    }
    for (let i=0; i<9; i++) {
      const a=i/9*2*pi-pi/2;
      const id = [7,1,2,3,8,9,4,5,6][i];
      g.fillStyle = id<=count ? '#ff8b3a' : '#52798c';
      g.fillRect(99+81*Math.cos(a),132+81*Math.sin(a),11,11);
    }
    g.beginPath(); g.strokeStyle = '#d1eece'; g.lineWidth=4;
    g.arc(104,138,63,dir-.61,dir); g.stroke();
    ink(g,live ? 'LINKED' : count ? 'DIAL' : 'IDLE',104,137,19,live ? '#9affdc':'#ffd491',93);
    for (let i = 0; i<6; i++) {
      g.fillStyle = i<count ? '#92d8d0' : '#327598';
      g.fillRect(215,51+i*15,(live?120:56)+31*Math.sin(i+time*.72),6);
    }
    g.beginPath(); g.strokeStyle='#92f6cd'; g.lineWidth=2;
    for (let i=0; i<145; i++) {
      const v=Math.sin(i*.27+time*2)*Math.sin(i*.06+time*.71)*(live?21:8);
      if (i===0) g.moveTo(215,170+v); else g.lineTo(215+i,170+v);
    }
    g.stroke();
    ink(g,'LOCK   0'+count+' / 07',286,219,16,'#9ccde2',145);
    raster(g,384,256);
  }
  function raster(g,w,h){
    const lens=g.createRadialGradient(w/2,h/2,.27*h,w/2,h/2,.62*w);
    lens.addColorStop(0,'rgba(14,32,49,0)');
    lens.addColorStop(1,'rgba(0,7,9,.64)');
    g.fillStyle=lens;g.fillRect(0,0,w,h);
    g.fillStyle='rgba(4,17,18,.24)';
    for(let i=1;i<h;i+=3)g.fillRect(0,i,w,1);
  }
  const lcd = card(384, 256, g=>drawReadout(g, 0, 0, false, 0), 1.28, .23, true);
  function drawBands(g,t,live,dial) {
    g.fillStyle='#061d27';g.fillRect(0,0,256,192);
    g.fillStyle='#306073';g.fillRect(0,0,256,21);
    ink(g,'CARRIER MONITOR    CH. 03',8,11,12,'#dcdfd9',226,'left');
    for(let i=0;i<3;i++) {
      const y=30+52*i;
      g.fillStyle='#294451';
      for(let j=0;j<=4;j++) g.fillRect(10,y+j*10,232,1);
      for(let j=0;j<=23;j++) g.fillRect(10+j*10,y,1,40);
      g.beginPath();g.strokeStyle=['#7be0a4','#e4bc6c','#83d5cd'][i];g.lineWidth=1.5;
      const amp=(live?12:dial?8:3)+i;
      for(let j=0;j<230;j++){
        const x=(j+t*17)*(1+i*.7), value=(Math.sin(x*.202)+.43*Math.sin(x*.354))*amp;
        g.lineTo(j+11,y+20+value);
      }
      g.stroke();
    }
    raster(g,256,192);
  }
  const trace = card(256,192,g=>drawBands(g,0,false,false),1.08,.24,true);
  trace.material.userData.kind=lcd.material.userData.kind=24;
  const plot = card(768, 384, g => {
    g.fillStyle='#132738'; g.fillRect(0,0,768,384);
    const grad=g.createRadialGradient(367,170,21,366,171,264);
    grad.addColorStop(0,'#245679');grad.addColorStop(1,'#092844');
    g.fillStyle=grad;g.fillRect(0,0,768,384);
    // A monitor diagram, intentionally schematic. Plot coordinates in degrees.
    const masses = [
      [[-168,68],[-158,72],[-134,70],[-121,74],[-99,70],[-97,66],[-92,63],[-94,57],[-84,52],[-78,55],[-78,61],[-73,62],[-62,56],[-51,49],[-55,47],[-72,41],[-76,36],[-80,34],[-81,27],[-86,31],[-96,28],[-95,20],[-87,19],[-84,10],[-76,8],[-82,6],[-103,18],[-113,29],[-123,44],[-131,55],[-145,62],[-160,55]],
      [[-81,9],[-64,10],[-48,1],[-34,-8],[-45,-25],[-52,-32],[-64,-43],[-66,-54],[-73,-52],[-75,-20],[-81,-7]],
      [[-53,59],[-69,76],[-51,83],[-26,83],[-19,76],[-33,65]],
      [[-17,14],[-9,31],[10,37],[17,32],[31,31],[42,13],[51,11],[43,-2],[40,-18],[29,-32],[17,-34],[10,-15],[8,-3],[9,4],[-7,5]],
      [[-10,36],[-9,43],[-3,44],[-1,46],[-5,48],[2,50],[6,54],[9,54],[9,57],[11,55],[14,55],[18,57],[20,63],[19,65],[14,60],[13,56],[8,58],[6,60],[11,65],[19,70],[25,71],[34,68],[41,64],[60,68],[92,73],[122,70],[147,71],[174,65],[159,58],[139,58],[138,43],[127,39],[130,33],[120,30],[118,22],[109,19],[109,10],[101,15],[104,2],[96,8],[91,22],[87,21],[78,8],[70,19],[58,26],[47,29],[55,21],[42,13],[35,25],[31,39],[21,40],[19,45],[11,46],[9,41],[4,43],[1,37]],
      [[113,-22],[128,-13],[134,-12],[139,-17],[145,-11],[154,-26],[147,-39],[136,-35],[130,-31],[117,-35]],
      [[95,5],[109,-6],[114,-7],[108,-8],[102,-6]],[[108,5],[118,8],[119,-4],[110,-2]],[[129,-3],[144,-4],[151,-9],[134,-8]],[[130,33],[137,36],[142,45],[141,35]],
      [[49,-11],[50,-17],[46,-25],[43,-21]],[[168,-46],[173,-42],[176,-37],[175,-43]]
    ];
    masses.push([[-6,50],[-3,52],[-6,56],[-4,58],[-1,58],[0,54],[2,52]],
      [[-11,52],[-8,55],[-5,54],[-7,51]],[[-24,65],[-16,67],[-14,64],[-20,63]],
      [[-97,76],[-89,81],[-71,83],[-65,79],[-83,73]],
      [[-88,72],[-81,74],[-71,70],[-62,67],[-67,64],[-82,67]],
      [[119,18],[122,17],[123,14],[126,11],[126,6],[122,7],[121,12]]);
    let a=7;
    const random=()=>{a=a*16807%2147483647;return a/2147483647};
    // Break up the coast contours without fetching tiles or retaining source pixels.
    for(const shape of masses){
      g.beginPath();
      for(let j=0;j<shape.length;j++){
        const [x,y]=shape[j],[x1,y1]=shape[(j+1)%shape.length],n=Math.ceil(Math.hypot(x1-x,y1-y));
        for(let i=0;i<n;i++){
          const f=i/n,lon=x+f*(x1-x)+(random()-.5)*1.24,lat=y+f*(y1-y)+(random()-.5)*1.2;
          g.lineTo(384+lon*2.08,202-lat*1.88);
        }
      }
      g.closePath();g.fillStyle='#538695';g.fill();g.strokeStyle='#c8e3d1';g.stroke();
      g.save();g.clip();
      for(let j=0;j<1400;j++){
        g.fillStyle=j%2?'#204f6888':'#a0b7ad88';
        g.fillRect(763*random(),324*random(),6*random(),2);
      }
      g.restore();
    }
    for(let j=0;j<25;j++){
      g.fillStyle='#142b4188';g.fillRect(9.5+31.2*j,29,1,333);g.fillRect(0,33+28.2*j,768,1);
    }
    for(const i of [1,2,3]){
      g.beginPath();
      for(let x=0;x<769;x+=2)g.lineTo(x,193+Math.sin(.009*x+i*2.34)*(73+i*19));
      g.strokeStyle=i===3?'#d48868':'#9bc8de';g.stroke();
    }
    for(const [lon,lat,name] of [[-104,39,'SGC'],[-147,65,'AK'],[8,50,'EU'],[135,34,'JP'],[114,-23,'AU']]){
      const x=384+lon*2.08,y=202-lat*1.88;
      g.strokeStyle='#ffe68d';g.lineWidth=1.5;g.strokeRect(x-4,y-4,8,8);
      g.fillStyle='#fcdf7f';g.fillRect(x-2,y-2,4,4);
      ink(g,name,x+7,y-8,11,'#ffecb3',47,'left');
    }
    g.fillStyle='#102239';g.fillRect(0,0,768,27);g.fillRect(0,364,768,20);
    ink(g,'SPACE OPERATIONS     /     TRACKING NETWORK',15,14,13,'#c8dede',556,'left');
    ink(g,'NORAD       •       SECTOR   01',750,14,12,'#bed6db',164,'right');
    ink(g,'UPLINK   01       ACTIVE              UPLINK   02       ACTIVE              UPLINK   03       ACTIVE',15,374,11,'#b4dce0',659,'left');
    raster(g,768,384);
    const field=g.getImageData(0,0,768,384);
    for(let i=0;i<field.data.length;i+=4){
      const p=field.data,Y=.23*p[i]+.67*p[i+1]+.1*p[i+2];
      for(let j=0;j<3;j++)p[i+j]=.24*p[i+j]+.59*Y;
    }
    g.putImageData(field,0,0);
  },.49,.37).material;
  const alertLevel = card(192, 256, g=>{
    g.fillStyle='#201f1e'; g.fillRect(0,0,192,256);
    ink(g,'DEFCON',96,34,41,'#dddac5',161);
    g.fillStyle='#b48844';g.fillRect(6,62,180,184);
    g.fillStyle='#300c05'; g.fillRect(38,70,116,169);
    g.fillStyle='#ff3e1a';
    for (const y of [81,146,211]) g.fillRect(62,y,68,16);
    g.fillRect(48,96,16,50);g.fillRect(128,162,16,50);
  }, .86, .33).material;
  // Concentric gold border and radial metallic dividers on the medallion.
  const plaque=card(512,512,g=>{
    g.fillStyle='#25262a';g.fillRect(0,0,512,512);
    for(const [r,w,col] of [[230,52,'#ba9151'],[252,4,'#fcda86'],[246,3,'#574120'],[206,5,'#f1cb73'],[199,5,'#0c1419']]){
      g.beginPath();g.strokeStyle=col;g.lineWidth=w;g.arc(256,256,r,0,2*pi);g.stroke();
    }
    for(let i=0;i<60;i++){
      g.save();g.translate(256,256);g.rotate(i*pi/30);
      g.fillStyle=i%3?'#7e5c27':'#2f261c';g.fillRect(-2,-243,4,34);
      g.fillStyle='#eed799';g.fillRect(2,-243,2,34);
      g.restore();
    }
    for(let i=0;i<32;i++){
      const a=i*4.116;
      g.fillStyle='#dad9ba';g.fillRect(256+Math.sin(a)*(69+i*3),256+Math.cos(a)*(69+i*3),3,3);
    }
  },.12,.33).material;
  // Lightly padded backs narrow into the seat. The centre of each curved
  // row sits aft of the edges. This makes the contour read from the side as
  // well as in the reflection, without turning a whole rectangular cushion.
  function backrest(parent,high){
    const P=[],T=[],U=[],I=[],rows=[
      [0,.163,.024],[.021,.196,.051],[.093,.218,.057],
      [.294,.228,.049],[.56,.224,.046],[.842,.232,.053],
      [.916,.227,.054],[.975,.203,.048],[.994,.173,.033],[1,.126,.024]
    ],n=high?28:40;
    const pos=(row,t)=>{
      const [u,a,r]=rows[row],x=Math.sign(Math.cos(t))*Math.pow(Math.abs(Math.cos(t)),.564);
      const z=Math.sign(Math.sin(t))*Math.pow(Math.abs(Math.sin(t)),.805);
      return [x*a,.544+u*(high?.802:.515),.212+u*.113-.039*x*x-.027*Math.sin(1.7*pi*u)+r*z];
    };
    for(let i=0;i<rows.length;i++)for(let j=0;j<=n;j++){
      const t=2*pi*j/n,pp=pos(i,t),dx=sub3(pos(i,t+.039),pos(i,t-.039));
      const dy=sub3(pos(Math.min(i+1,rows.length-1),t),pos(Math.max(i-1,0),t));
      P.push(...pp);T.push(...unit(cross(dy,dx)));U.push(j/n,rows[i][0]);
      const q=P.length/3-1;
      if(i&&j)I.push(q-n-2,q-1,q,q-n-2,q,q-n-1);
    }
    const a=(rows.length-1)*(n+1);
    // Close the concave contour in corresponding front-to-back pairs.
    // The compressed welt has separate planar end normals.
    for(const row of [0,a]){
      const base=P.length/3,tri=(x,y,z)=>I.push(base+x,base+(row?z:y),base+(row?y:z));
      for(let j=0;j<n;j++){
        const i=(row+j)*3;
        P.push(P[i],P[i+1],P[i+2]);T.push(0,row?1:-1,0);U.push(.5+P[i],P[i+2])
      }
      for(let j=0;j<n/2;j++){
        if(j+1<n/2)tri(j,j+1,n-j-1);
        if(j>0)tri(j,n-j-1,n-j)
      }
    }
    // Do not blend through the tight corner where the lumbar roll meets
    // the side wing. Split only triangles that exceed the tangent plane.
    const pt=k=>P.slice(k*3,k*3+3);
    for(let i=0;i<I.length;i+=3){
      const ids=I.slice(i,i+3),[p,q,r]=ids.map(pt);
      const nrm=unit(cross(sub3(q,p),sub3(r,p)));
      for(let j=0;j<3;j++){
        const key=ids[j];
        if(dot(nrm,T.slice(key*3,key*3+3))<.055){
          I[i+j]=P.length/3;P.push(...pt(key));T.push(...nrm);U.push(U[key*2],U[key*2+1])
        }
      }
    }
    parent.add(new Mesh(geom(P,T,U,I),high?rubber:twill));
    if(high)return;
    // Rear shell follows the actual upholstered panel. A rolled border
    // returns to the padding at the sides and both ends of the shell.
    const shell=[],normals=[],coords=[],idx=[],width=14;
    const rows46=[.016,.031,.083,.194,.357,.561,.719,.851,.914,.953,.978,.986];
    function shellPoint(u,v){
      const y=rows46[v],r=.97-.235*(Math.pow(Math.abs(y-.5)*2,9));
      const x=u*r,edge=Math.max(Math.abs(u),Math.abs(y-.5)*2);
      return [x*.222,.544+y*.515,.212+y*.113-.039*x*x-.027*Math.sin(1.7*pi*y)+.062-.029*Math.pow(edge,15)];
    }
    for(let j=0;j<rows46.length;j++)for(let i=0;i<=width;i++){
      const u=i*2/width-1,s=shell.length/3;
      const du=sub3(shellPoint(u+.008,j),shellPoint(u-.008,j));
      const dv=sub3(shellPoint(u,Math.min(rows46.length-1,j+1)),shellPoint(u,Math.max(0,j-1)));
      shell.push(...shellPoint(u,j));normals.push(...unit(cross(du,dv)));coords.push(i/width,rows46[j]);
      if(i&&j)idx.push(s-width-2,s-width-1,s,s-width-2,s,s-1)
    }
    parent.add(new Mesh(geom(shell,normals,coords,idx),chairABS));
    for(const s of sides){
      const welt=rows.slice(1,-1).map((row,i)=>pos(i+1,s===1?-.82:pi+.82));
      operatorLead(parent,seam,welt,.00165,5,false);
      for(const row of [2,6]){
        const [x,y,z]=shellPoint(.69*s,row);
        pipe(parent,coal,[x,y,z-.003],[x,y,z+.001],.007,10);
        bolt(parent,x,y,z+.001,.0035,greyGreen)
      }
    }
  }
  // Twill weave on the operator backs and cushion. The high chairs above
  // have a leather finish. Split casters, a black bellows and a tilt lever.
  const twill=mat(0x55585a,.009,.763);twill.userData.kind=21;
  const chairABS=mat(0x414648,.01,.534),seam=mat(0x393d3f,.008,.822);
  chairABS.userData.kind=20;seam.userData.kind=21;
  function operatorSeat(ch){
    const P=[],T=[],U=[],I=[],n=44;
    const steps=[[.405,.189,.174],[.413,.228,.208],[.428,.243,.221],[.438,.246,.224],
      [.440,.244,.222],[.444,.248,.226],[.466,.249,.23],[.483,.245,.227],
      [.492,.237,.221],[.503,.201,.18],[.5,.133,.122],[.495,.069,.061],[.494,.007,.007]];
    function pos(j,a){
      const [y,w,d]=steps[j],u=Math.cos(a),v=Math.sin(a);
      return [w*Math.sign(u)*Math.pow(Math.abs(u),.41),y+Math.max(0,Math.min(1,(j-5)/4))*Math.min(1,(w/.186)**2)*(.012*u*u+.003*v-.009*Math.max(0,-v)**4),d*Math.sign(v)*Math.pow(Math.abs(v),.42)-.016]
    }
    for(let j=0;j<steps.length;j++)for(let i=0;i<=n;i++){
      const a=i*2*pi/n,pt=pos(j,a);
      const dx=sub3(pos(j,a+.045),pos(j,a-.045)),dy=sub3(pos(Math.min(j+1,steps.length-1),a),pos(Math.max(j-1,0),a));
      P.push(...pt);T.push(...unit(cross(dy,dx)));U.push(pt[0]+.5,pt[2]+.5);
      const k=P.length/3-1;
      if(j&&i)I.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
    }
    // Finish the underside and centre of the dish. End caps have their own
    // normals, so grazing highlights never bleed through the cushion.
    for(const bottom of [true,false]){
      const row=bottom?0:steps.length-1,start=P.length/3;
      for(let i=0;i<n;i++){
        const p=pos(row,i*2*pi/n);P.push(...p);T.push(0,bottom?-1:1,0);U.push(p[0]+.5,p[2]+.5)
      }
      for(let i=1;i<n-1;i++)I.push(start,start+(bottom?i:i+1),start+(bottom?i+1:i));
    }
    ch.add(new Mesh(geom(P,T,U,I),twill));
    const piping=Array.from({length:n+1},(_,i)=>pos(4,2*pi*i/n));
    operatorLead(ch,seam,piping,.00255,5,false);
    // Discrete thread dashes in the upper fold, under tension toward corners.
    for(let i=0;i<88;i++){
      const a=pi*i/44,edge=t=>pos(8,t).map((v,j)=>v+(j===1?.00028:0));
      const p=edge(a),q=edge(a+.038),len=Math.hypot(...sub3(q,p));
      if(len<.002||len>.02)continue;
      pipe(ch,seam,p,q,.00061,3)
    }
    b(ch,graphite,0,.403,-.012,.393,.019,.34,.005);
    b(ch,coal,0,.374,-.021,.17,.052,.218,.0027);
    pipe(ch,rubber,[0,.244,0],[0,.341,0],.039,16);
    for(let i=0;i<5;i++)pipe(ch,coal,[0,.251+i*.018,0],[0,.265+i*.018,0],.047-i*.001,16);
    pipe(ch,steel,[0,.332,0],[0,.356,0],.042,14);
    b(ch,shale,0,.39,.166,.103,.036,.16,.003);
    for(const s of sides){
      b(ch,graphite,s*.221,.407,.049,.081,.037,.081,.003);
      b(ch,graphite,s*.249,.619,.049,.044,.023,.163,.003);
      pipe(ch,shale,[s*.256,.419,.049],[s*.263,.419,.049],.012,12);
      pipe(ch,steel,[s*.262,.419,.049],[s*.266,.419,.049],.006,6)
    }
    pipe(ch,silver,[.06,.371,.008],[.247,.354,-.043],.005,7);
    const paddle=group(ch,.248,.353,-.082,-.042);
    chairLoft(paddle,chairABS,[[-.047,.005,.004,.001],[-.046,.027,.014,.006],[-.038,.036,.018,.007],[.012,.037,.018,.007],[.041,.022,.015,.006],[.045,.014,.011,.005]],3);
    pipe(ch,silver,[.247,.354,-.043],[.248,.353,-.068],.005,7);
    for(let j=0;j<4;j++)b(paddle,rubber,0,.009,-.027+j*.008,.021,.0018,.002);
    // Tilt cross shaft, plastic plugs, support straps and knurled preload.
    pipe(ch,steel,[-.108,.37,.036],[.108,.37,.036],.014,12);
    for(const s of sides){
      b(ch,chairABS,s*.094,.382,.036,.016,.047,.074,.003);
      pipe(ch,coal,[s*.101,.37,.036],[s*.112,.37,.036],.017,12);
      pipe(ch,silver,[s*.11,.37,.036],[s*.113,.37,.036],.008,6);
      b(ch,steel,s*.133,.388,-.008,.026,.014,.253,.002);
      for(const z of [-.118,.096])pipe(ch,silver,[s*.133,.38,z],[s*.133,.376,z],.005,6)
    }
    pipe(ch,steel,[0,.314,-.094],[0,.35,-.094],.013,10);
    pipe(ch,chairABS,[0,.294,-.094],[0,.323,-.094],.042,20);
    for(let j=0;j<16;j++){
      const ring=group(ch,0,.309,-.094,j*pi/8);
      b(ring,rubber,0,0,.041,.008,.024,.004,.001)
    }
  }
  // Rounded sections use the shared equipment loft. Closed end faces have
  // independent normals so a plug catches a sharp edge in raking light.
  function chairLoft(parent,m,profiles,n){
    equipmentLoft(parent,m,profiles,n);
    const P=[],T=[],U=[],I=[],count=4*(n+1);
    for(const s of sides){
      const [z,w,h,r,y=0]=profiles[s<0?0:profiles.length-1],base=P.length/3;
      P.push(0,y,z);T.push(0,0,s);U.push(.5,.5);
      for(let j=0;j<4;j++)for(let i=0;i<=n;i++){
        const a=(j+i/n)*pi/2;
        const x=(j===0||j===3?1:-1)*(w/2-r)+r*Math.cos(a);
        const v=(j<2?1:-1)*(h/2-r)+r*Math.sin(a);
        P.push(x,v+y,z);T.push(0,0,s);U.push(x/w+.5,v/h+.5);
        const k=j*(n+1)+i,l=(k+1)%count;
        I.push(base,base+1+(s>0?k:l),base+1+(s>0?l:k))
      }
    }
    parent.add(new Mesh(geom(P,T,U,I),m));
  }
  function chairBase(ch,yaw,detail){
    // Steel piston, annular end caps, five tapered spokes and a swivel with
    // offset tread. The fork turns on its own pin, the axle spans both rims.
    pipe(ch,steel,[0,.074,0],[0,.35,0],.029,detail?20:10);
    pipe(ch,coal,[0,.072,0],[0,.228,0],.042,detail?22:10);
    pipe(ch,chairABS,[0,.087,0],[0,.145,0],.06,detail?24:12);
    pipe(ch,graphite,[0,.218,0],[0,.238,0],.045,detail?18:10);
    for(let j=0;j<5;j++){
      const leg=group(ch,0,0,0,j*2*pi/5),wheel=group(leg,0,0,.239,j*.84+yaw);
      if(detail){
        chairLoft(leg,chairABS,[[.033,.067,.041,.007,.118],[.082,.061,.041,.007,.112],
          [.16,.052,.034,.007,.102],[.237,.043,.033,.007,.095],[.25,.04,.031,.006,.094],
          [.258,.029,.026,.005,.093],[.261,.008,.017,.003,.092]],2);
        b(leg,coal,0,.103,.155,.026,.016,.132,.003).rotation.x=.101;
        pipe(leg,chairABS,[0,.069,.239],[0,.098,.239],.022,12)
      }else b(leg,graphite,0,.103,.123,.041,.031,.259,.0018).rotation.x=.103;
      pipe(wheel,graphite,[0,.035,0],[0,.089,0],.011,9);
      pipe(wheel,steel,[-.021,.031,.015],[.021,.031,.015],.008,8);
      if(detail){
        pipe(wheel,silver,[0,.061,0],[0,.072,0],.012,10);
        b(wheel,coal,0,.044,.012,.014,.039,.037,.004).rotation.x=-.44;
        pipe(wheel,chairABS,[-.007,.031,.015],[.007,.031,.015],.023,12)
      }
      for(const s of sides){
        pipe(wheel,rubber,[s*.007,.031,.015],[s*.021,.031,.015],.031,detail?18:10);
        if(detail){
          pipe(wheel,chairABS,[s*.021,.031,.015],[s*.022,.031,.015],.027,16);
          pipe(wheel,coal,[s*.022,.031,.015],[s*.0228,.031,.015],.019,12);
        }
        pipe(wheel,graphite,[s*.019,.031,.015],[s*.023,.031,.015],.014,8);
        if(detail)pipe(wheel,steel,[s*.023,.031,.015],[s*.024,.031,.015],.005,8)
      }
    }
  }
  function chair(p,x,z,yaw,high) {
    const ch = group(p,x,high?0:.0055,z,yaw);
    if(!high)ch.userData.product='chair';
    chairBase(ch,x,!high);
    if(!high)operatorSeat(ch);
    else{
      const leather=group(ch);leather.rotation.x=-pi/2;
      chairLoft(leather,coal,[[.393,.433,.404,.048],[.405,.476,.442,.059],
        [.43,.496,.472,.062],[.47,.498,.48,.067],[.492,.47,.461,.068],
        [.502,.392,.369,.057],[.498,.159,.178,.043]],2);
      b(ch,graphite,0,.37,0,.24,.051,.23,.004);
      pipe(ch,rubber,[0,.23,0],[0,.341,0],.04,10)
    }
    b(ch,graphite,0,.567,.244,.099,.323,.036,.0025);
    if(!high){
      b(ch,chairABS,0,.582,.27,.12,.19,.04,.004).rotation.x=.106;
      b(ch,coal,0,.59,.294,.094,.16,.012,.003).rotation.x=.106;
      for(const s of sides)bolt(ch,s*.034,.526,.293,.005,steel);
      pipe(ch,coal,[.052,.581,.28],[.076,.581,.28],.022,14);
      pipe(ch,chairABS,[.075,.581,.28],[.083,.581,.28],.017,12);
      b(ch,steel,0,.663,.29,.059,.11,.012,.0017).rotation.x=.099;
      b(ch,chairABS,0,.732,.284,.088,.061,.038,.004).rotation.x=.131;
      for(const s of sides)bolt(ch,s*.028,.731,.302,.0038,steel)
    }
    backrest(ch,high);
    for(const s of sides){
      b(ch,steel,s*.261,.531,.049,.024,.2,.029,.001);
      if(high)b(ch,rubber,s*.257,.646,.047,.062,.041,.278,.012);
      else{
        b(ch,chairABS,s*.262,.468,.049,.035,.109,.045,.003);
        b(ch,coal,s*.262,.518,.049,.038,.009,.046,.001);
        b(ch,chairABS,s*.262,.585,.049,.034,.068,.04,.003);
        b(ch,greyButton,s*.279,.58,.049,.005,.026,.021,.001);
        const pad=group(ch,s*.257,.646,.047);
        chairLoft(pad,rubber,[[-.139,.004,.003,.001,-.008],[-.135,.038,.023,.009,-.005],
          [-.122,.057,.032,.011,-.003],[-.079,.066,.037,.014,0],[.045,.066,.039,.014,.001],
          [.109,.059,.038,.013,.003],[.131,.046,.031,.012,.004],[.139,.007,.014,.003,.004]],4);
        chairLoft(pad,chairABS,[[-.128,.027,.005,.001,-.017],[-.119,.05,.01,.004,-.018],[-.084,.061,.012,.004,-.021],[.075,.061,.012,.004,-.021],[.116,.05,.009,.003,-.017],[.127,.026,.004,.001,-.013]],3);
        for(const z of [-.012,.108]){
          pipe(ch,coal,[s*.251,.610,z],[s*.251,.604,z],.008,12);
          pipe(ch,silver,[s*.251,.604,z],[s*.251,.602,z],.0058,12);
          pipe(ch,rubber,[s*.251,.602,z],[s*.251,.6015,z],.0032,6)
        }
        for(const z of [-.027,.126])b(ch,coal,s*.249,.619,z,.046,.006,.003,.0004);
        for(let j=0;j<3;j++)b(ch,rubber,s*.2817,.575+.005*j,.049,.001,.0011,.013,.00019)
      }
    }
  }
  // A 17-inch class CRT. The welded panels in the racks stay shallow while
  // free-standing units have a tapered section, a service cover and a separate
  // injection-moulded picture frame. Dimensions in metres, rack hole is .45 m.
  const ivoryPlastic=mat(0xe0dac9,.017,.513),warmABS=mat(0xc9c6b5,.019,.508);
  const controlEnamel=mat(0xb7b9b3,.047,.455),deskTop=mat(0x9ca5a3,.029,.558);
  const greyButton=mat(0x88877b,.016,.49);
  for(const m of [ivoryPlastic,warmABS,greyButton])m.userData.kind=20;
  controlEnamel.userData.kind=2;
  const stamp=card(1024,512,g=>{
    g.fillStyle='#cecbbf';g.fillRect(0,0,1024,512);
    for(const [k,line] of ['28   /   VIDEO MONITOR','SIGNAL     ANALOG','110-125 V   AC    60 Hz','DISPLAY    TYPE  17','P / N   89-200-0137'].entries()){
      ink(g,line,62,20+32*k,23,'#373a34',395,'left')
    }
    for(let i=0;i<60;i++)g.fillRect(44+i*7,170,(i*17%5)+1,58);
    g.fillStyle='#31362e';g.fillRect(0,256,512,256);
    for(const [k,line] of ['INPUT  2     SYNC    LEVEL','BUS   13.5   /   121.90','TRANSCEIVER   A','HEADSET  /  INTCM','SERIES   310 - B'].entries()){
      ink(g,line,44,280+38*k,23,'#f3eddf',420,'left')
    }
    g.fillStyle='#31362e';g.fillRect(512,0,512,512);
    const labels=['BRIGHT    -     +        CONTRAST    -    +','DEGAUSS      MODE       RESET       POWER','BAY    2     /     AUTOLOAD','COMPUTER   300    -    P/S','MENU      CANCEL      MUTE      ENTER','CARRIER      MAIN          BACKUP','INPUT      OUTPUT        VOLUME','AUX LINE             MSG             BUSY'];
    labels.forEach((s,j)=>ink(g,s,768,32+j*64,22,'#dcdac6',479));
  },0,.625).material;
  function plaque4(p,x,y,z,w,h,index=0){
    const u=index<0?0:.5,v=index===-1?.5:index===-2?0:1-(index+1)*.125;
    const o=new Mesh(geom([-w/2,-h/2,0,w/2,-h/2,0,w/2,h/2,0,-w/2,h/2,0],
       [0,0,1,0,0,1,0,0,1,0,0,1],[u+.002,v+.004,u+.498,v+.004,u+.498,v+(index<0?.496:.121),u+.002,v+(index<0?.496:.121)],[0,1,2,0,2,3]),stamp);
    o.position.set(x,y,z);p.add(o);return o
  }
  // Loft of rounded profiles with split plane normals at the parting lines.
  // Winding follows the perimeter CCW in XY. Face recess runs in reverse.
  function equipmentLoft(parent,m,profiles,n=2,openVents=false,tray=false){
    let P=[],N=[],U=[],I=[],prev;
    for(const [z,w,h,r,y=0] of profiles){
      const section=[];
      for(let j=0;j<4;j++)for(let i=0;i<=n;i++){
        const a=(j+i/n)*pi/2;
        section.push([(j===0||j===3?1:-1)*(w/2-r)+r*Math.cos(a),
          y+(j<2?1:-1)*(h/2-r)+r*Math.sin(a),z])
      }
      if(prev){
        for(let l=0;l<section.length;l++){
          const k=(l+1)%section.length;
          if(tray&&z===.093&&prev[l][2]===.093&&l===3*n+2){
            // Preserve a true opening for the recessed switch tray.
            const A=prev[l],B=prev[k],C=section[k],D=section[l];
            const cut=[[-.104,-.165,z],[.104,-.165,z],[.104,-.141,z],[-.104,-.141,z]];
            const outer=[A,B,C,D];
            for(let v=0;v<4;v++){
              const q=(v+1)%4,j=P.length/3;
              for(const pt of [outer[v],outer[q],cut[q],cut[v]]){
                P.push(...pt);N.push(0,0,1);U.push(pt[0]+.5,pt[1]+.5)
              }
              I.push(j,j+1,j+2,j,j+2,j+3)
            }
            continue
          }
          if(openVents&&(z===-.151||z===-.06)&&(l===2||l===5||l===11))continue;
          const normal=unit(cross(sub3(prev[k],prev[l]),sub3(section[l],prev[l])));
          const b=P.length/3;
          for(const pt of [prev[l],prev[k],section[k],section[l]]){
            P.push(...pt);N.push(...normal);U.push(pt[0]+.5,pt[1]+.5)
          }
          I.push(b,b+1,b+2,b,b+2,b+3)
        }
      }
      prev=section
    }
    // Average only neighbouring normals on the moulded grip and mouse.
    // More than 50 degrees across a face is a physical split, not a fillet.
    if(n>=5&&!tray){
      const ids=new Map(),orig=N.slice();
      for(let t=0;t<P.length;t+=3){
        const id=P.slice(t,t+3).map(v=>Math.round(v*1e6)).join('/');
        if(!ids.has(id))ids.set(id,[]);ids.get(id).push(t)
      }
      for(const row of ids.values())for(let j of row){
        const sum=[0,0,0];
        for(let i of row)if(orig[i]*orig[j]+orig[i+1]*orig[j+1]+orig[i+2]*orig[j+2]>.644)
          for(let d=0;d<3;d++)sum[d]+=orig[i+d];
        if(Math.hypot(...sum)>0){const normal=unit(sum);for(let d=0;d<3;d++)N[j+d]=normal[d]}
      }
    }
    parent.add(new Mesh(geom(P,N,U,I),m))
  }
  function displayTube(p,material,paint=coal,table=false){
    const P=[],T=[],U=[],I=[],nx=12,ny=8;
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const u=i/nx,v=j/ny,x=(u-.5)*.324,y=(v-.5)*.243;
      P.push(x,.011+y,.094-.231*x*x-.095*y*y);
      T.push(...unit([.462*x,.19*y,1]));U.push(u,v);
      const q=P.length/3-1;
      if(i&&j)I.push(q-nx-2,q-nx-1,q,q-nx-2,q,q-1)
    }
    p.add(new Mesh(geom(P,T,U,I),material));
    // The gasket extends behind a rounded, dark mask. Its inner return
    // meets the tube within a millimetre of the edge, including the corners.
    b(p,shade,0,.011,.078,.348,.268,.012);
    const outer=paint===ivoryPlastic?warmABS:paint;
    equipmentLoft(p,paint,[
      [-.003,.404,.344,.008],[.088,.404,.344,.008],[.091,.403,.343,.008],
      [.093,.399,.339,.007],[.093,.353,.27,.005,.011],[.092,.350,.267,.005,.011],
      [.0882,.330,.249,.004,.011],[.087,.327,.247,.004,.011]
    ],table?5:2,false,table);
    equipmentLoft(p,coal,[[.087,.327,.247,.004,.011],[.0868,.322,.242,.003,.011],[.084,.321,.241,.003,.011]],2);
    // Moulded lower control strip. Clearance round the operating faces
    // remains even at the bottom of their available travel.
    if(table){
      const tray=group(p,0,-.153,.093);
      equipmentLoft(tray,outer,[[0,.208,.024,.00001],[-.002,.203,.020,.0018],[-.003,.201,.018,.0014]],3);
      b(tray,shade,0,0,-.004,.205,.021,.002);
      if(typeof propLabel46==='function')propLabel46(p,'crtKeys',0,-.134,.09325,.196,.010);
      else plaque4(p,0,-.134,.09325,.196,.010,0);
      // Two momentary keys, then two pairs of adjustment keys.
      for(let j=0;j<6;j++){
        const x=(j-2.5)*.032,k=group(tray,x,0,0),w=j<2?.026:.029;
        b(k,graphite,0,0,-.0017,w+.0017,.015,.0026,.00085);
        b(k,ivoryPlastic,0,0,.0007,w,.0125,.0048,.0011);
        if(j>=2){
          b(k,plugs,0,0,.00321,.007,.00083,.00022);
          if(j%2)b(k,plugs,0,0,.00321,.00083,.005,.00022);
        }else if(j===0){
          for(let y=-1;y<2;y++)b(k,plugs,0,y*.002,.00321,.0072,.00068,.00022);
        }else{
          b(k,plugs,-.00075,.001,.00321,.0067,.0007,.00022).rotation.z=.73;
          b(k,plugs,.00275,-.00044,.00321,.0034,.0007,.00022).rotation.z=-.66;
        }
      }
      // Tangentially mounted power key with inset green light pipe.
      const k=group(p,.151,-.153,.093);
      for(const [a,d,r,m] of [[-.001,.001,.012,outer],[.001,.0014,.0106,shade],[.0014,.0037,.0093,greyButton],[.0037,.0046,.00885,ivoryPlastic]])pipe(k,m,[0,0,a],[0,0,d],r,24);
      b(k,plugs,0,.0038,.00473,.0009,.006,.00026);
      for(let i=1;i<13;i++){
        const a=i*pi/7;
        b(k,plugs,Math.sin(a)*.0046,Math.cos(a)*.0046-.0008,.00473,.00215,.00074,.00026).rotation.z=-a;
      }
      b(p,greyButton,.173,-.153,.09365,.011,.0062,.0014,.0006);
      b(p,shade,.173,-.153,.0943,.009,.0048,.001,.00045);
      b(p,green,.173,-.153,.095,.006,.0031,.0013,.0005);
      // Recessed family plate on the left. The equipment ID is repeated on
      // the rear electrical label in the service bay.
      b(p,outer,-.151,-.153,.09325,.069,.015,.001,.00045);
      if(typeof propLabel46==='function')propLabel46(p,'crtMark',-.151,-.153,.0939,.065,.010);
      else plaque4(p,-.151,-.153,.0939,.065,.010,3);
    }else{
      b(p,outer,0,-.144,.093,.384,.0013,.0009);
      b(p,outer,0,-.157,.0929,.192,.019,.0021,.0011);
      b(p,shade,0,-.157,.094,.185,.015,.0018);
      b(p,green,.167,-.156,.094,.006,.0025,.0016);
      for(let i=0;i<6;i++)b(p,greyButton,(i-2.5)*.024,-.157,.095,.017,.009,.004,.00065);
      pipe(p,outer,[.148,-.157,.092],[.148,-.157,.096],.009,10);
      plaque4(p,0,-.138,.0935,.16,.008,0);
    }
    // A lip darkened by the joint between bezel and removable case.
    b(p,greyButton,0,0,-.004,.401,.341,.003);
    if(paint!==ivoryPlastic){
      b(p,paint,0,0,-.117,.391,.332,.222);
      return
    }
    equipmentLoft(p,outer,[
      [-.354,.279,.225,.011,-.014],[-.35,.288,.234,.011,-.014],
      [-.315,.297,.243,.012,-.014],[-.271,.317,.257,.012,-.013],
      [-.151,.349,.294,.012,-.004],[-.06,.388,.332,.009],
      [-.013,.404,.344,.008],[-.005,.404,.344,.008]
    ],2,table);
    // The rear plate on operator monitors is open between its ribs.
    // The dust baffle sits 11 mm behind the face and the socket carrier
    // fits a second aperture in the lower half of the same moulding.
    if(table){
      const cover=group(p,0,0,-.354,pi);
      const quad=(x,y,w,h,depth=.004)=>b(cover,outer,x,y,-depth/2,w,h,depth);
      b(cover,shade,0,.045,-.0125,.257,.087,.003);
      quad(0,.08875,.269,.0195);
      quad(0,.0005,.269,.021);
      quad(0,-.115,.269,.020);
      for(const s of sides)quad(.129*s,.045,.011,.068);
      // Three groups of seven through slots with structural mullions.
      let x=-.1235;
      for(let i=0;i<21;i++){
        const a=.0111*(i-10)-.00235+Math.floor(i/7)*.006-.006;
        quad((x+a)/2,.045,a-x,.068);
        x=a+.0047
      }
      quad((x+.1235)/2,.045,.1235-x,.068);
      quad(-.06425,-.0575,.1405,.095);
      quad(.13075,-.0575,.0075,.095);
      // Turn the four radiused corners in to meet the rectangular back.
      // The short bridge has its own normals to preserve the parting line.
      equipmentLoft(cover,outer,[[0,.279,.225,.011,-.014],[.0005,.269,.2235,.0001,-.01325]],2);
      const shelf=group(cover,.0665,-.0575,0);
      equipmentLoft(shelf,outer,[[0,.121,.095,.001],[-.0038,.115,.089,.001],[-.007,.115,.089,.001]],1);
      b(shelf,graphite,0,0,-.0085,.116,.090,.003);
      // Service screws have a counterbore, steel head and actual split recess.
      const screw=(q,x,y,z,r)=>{
        pipe(q,shade,[x,y,z-.0005],[x,y,z+.0002],r,12);
        pipe(q,silver,[x,y,z+.0002],[x,y,z+.00055],r*.72,12);
        for(let angle of [0,pi/2])b(q,coal,x,y,z+.00063,r*.994,r*.193,.00016).rotation.z=angle+.52
      };
      for(let s of sides)for(let y of [-.114,.088])screw(cover,.121*s,y,0,.0045);
      for(let s of sides)screw(shelf,s*.049,.036,-.007,.0026);
      // HD15 on the operator's left and IEC on the right, seen from behind.
      b(cover,steel,.043,-.070,-.0052,.048,.022,.003,.0011);
      b(cover,shade,.043,-.070,-.003,.027,.014,.003,.001);
      b(cover,steel,.105,-.070,-.0048,.034,.027,.004,.0011);
      b(cover,shade,.105,-.070,-.002,.029,.022,.003,.001);
      for(const s of sides)pipe(cover,silver,[.043+s*.0145,-.070,-.004],[.043+s*.0145,-.070,.004],.00355,6);
      b(cover,plugs,.0665,-.041,-.006,.104,.012,.002,.00065);
      if(typeof propLabel46==='function')propLabel46(cover,'crtPorts',.0665,-.041,-.00485,.100,.009);
      b(cover,greyButton,-.064,-.0575,.00032,.111,.057,.0008,.00035);
      if(typeof propLabel46==='function')propLabel46(cover,'crtBack',-.064,-.0575,.00085,.107,.053);
      else plaque4(cover,-.064,-.0575,.00085,.107,.053,-1);
      // Keyed locating catches and case screws on each side.
      for(const s of sides){
        const ears=group(p,.202*s,0,-.009,s*pi/2);
        for(const y of [-.122,.132]){
          b(ears,greyButton,0,y,.00007,.007,.015,.0004);
          b(ears,shade,0,y,.00028,.0042,.012,.0003);
          b(ears,warmABS,0,y,.00047,.0037,.008,.0003)
        }
        const heel=group(p,.156*s,-.073,-.282,s*(pi/2+.22));
        pipe(heel,greyButton,[0,0,-.0018],[0,0,.0016],.0078,16);
        screw(heel,0,0,.0016,.0056)
      }
    }else{
      b(p,outer,0,-.014,-.353,.278,.219,.002,.0008);
      for(let i=0;i<23;i++)b(p,shale,(i-11)*.0106,.046,-.3541,.0046,.071,.0008);
      b(p,greyButton,0,-.011,-.3543,.251,.002,.0007);
      b(p,shale,-.071,-.069,-.355,.118,.058,.004,.001);
      b(p,graphite,-.105,-.07,-.359,.03,.021,.009);
      b(p,silver,-.043,-.07,-.359,.045,.016,.009,.0008);
      plaque4(p,.067,-.061,-.3546,.099,.048,-1).rotation.y=pi
    }
    // Grilles follow the changing mould draft. The desk units have actual
    // openings with 4 mm returns and a recessed dust screen behind the ribs.
    if(table){
      const ribs=[[],[],[],[]],insetFaces=[[],[],[],[]];
      function face(points,out,inner=false){
        const [P,T,U,I]=inner?insetFaces:ribs;
        let n=unit(cross(sub3(points[1],points[0]),sub3(points[2],points[0])));
        if(dot(n,out)<0){points.reverse();n=n.map(v=>-v)}
        const j=P.length/3;
        for(const pt of points){P.push(...pt);T.push(...n);U.push(pt[0]+pt[2],pt[1])}
        I.push(j,j+1,j+2,j,j+2,j+3)
      }
      for(const [z0,z1,a,b0,y0,y1,d0,d1,r0,r1] of [
        [-.271,-.151,.1585,.1745,.1155,.143,-.1415,-.151,.012,.012],
        [-.151,-.06,.1745,.194,.143,.166,-.151,-.166,.012,.009]]){
        const interp=(v,w,z)=>v+(w-v)*(z-z0)/(z1-z0);
        for(const s of [-1,0,1]){
          const out=s?[s,0,0]:[0,1,0],side=s?[0,0,1]:[1,0,0],up=s?[0,1,0]:[0,0,1];
          const pt=(u,v,h=0)=>s?[s*(interp(a,b0,u)-h),v,u]:[u,interp(y0,y1,v)-h,v];
          const lo=s?z0:-a+r0,hi=s?z1:a-r0,bottom=s?.005:z0+(z0<-.16?.036:.008),top=s?.1:z1-.012;
          const left=s?lo:-interp(a-r0,b0-r1,bottom),right=s?hi:-left;
          const L=s?lo:-interp(a-r0,b0-r1,top),R=s?hi:-L;
          face([pt(lo,s?d0+r0:z0),pt(hi,s?d1+r1:z0),pt(right,bottom),pt(left,bottom)],out);
          face([pt(L,top),pt(R,top),pt(s?z1:b0-r1,s?y1-r1:z1),pt(s?z0:-b0+r1,s?y0-r0:z1)],out);
          let start=left,upper=L;
          for(let i=0;i<(s?8:23);i++){
            const u=s?z0+.011+.0098*i:(i-11)*.011-.002,w=u+.004;
            face([pt(start,bottom),pt(u,bottom),pt(u,top),pt(upper,top)],out);
            face([pt(u,bottom),pt(u,top),pt(u,top,.004),pt(u,bottom,.004)],side,true);
            face([pt(w,bottom),pt(w,top),pt(w,top,.004),pt(w,bottom,.004)],side.map(t=>-t),true);
            for(const v of [bottom,top])face([pt(u,v),pt(w,v),pt(w,v,.004),pt(u,v,.004)],v===bottom?up:up.map(t=>-t),true);
            start=upper=w
          }
          face([pt(start,bottom),pt(right,bottom),pt(R,top),pt(upper,top)],out);
          const plane=[pt(left,bottom,.004),pt(right,bottom,.004),pt(R,top,.004),pt(L,top,.004)];
          if(dot(out,cross(sub3(plane[1],plane[0]),sub3(plane[2],plane[0])))<0)plane.reverse();
          p.add(new Mesh(geom(plane.flat(),[out,out,out,out].flat(),[0,0,1,0,1,1,0,1],[0,1,2,0,2,3]),shade))
        }
      }
      p.add(new Mesh(geom(...ribs),outer));
      p.add(new Mesh(geom(...insetFaces),shale));return
    }
    const V=[],N=[],UV=[],J=[];
    for(const [z0,z1,a,b0,y0,y1] of [[-.271,-.151,.1585,.1745,.1155,.143],[-.151,-.06,.1745,.194,.143,.166]]){
      const offset=(z,target)=>target?(a+.00055+(z-z0)*(b0-a)/(z1-z0)):(y0+.00055+(z-z0)*(y1-y0)/(z1-z0));
      for(const side of [-1,0,1]){
        const direction=unit(side?[side,0,(a-b0)/(z1-z0)]:[0,1,(y0-y1)/(z1-z0)]);
        const slot=(points)=>{
          let j=V.length/3;
          if(dot(cross(sub3(points[1],points[0]),sub3(points[2],points[0])),direction)<0)points.reverse();
          for(const pt of points){V.push(...pt);N.push(...direction);UV.push(0,0)}
          J.push(j,j+1,j+2,j,j+2,j+3)
        };
        if(!side)for(let i=-11;i<=11;i++){
          const x=i*.011,Z=z0+(z0<-.16?.043:0),z=z1-(z1>-.1?.016:0);
          slot([[x-.002,offset(Z),Z],[x+.002,offset(Z),Z],[x+.002,offset(z),z],[x-.002,offset(z),z]])
        }else for(let i=0;i<8;i++){
          const z=z0+.013+i*.0098;
          slot([[side*offset(z,true),.005,z],[side*offset(z,true),.10,z],[side*offset(z+.004,true),.10,z+.004],[side*offset(z+.004,true),.005,z+.004]])
        }
      }
    }
    p.add(new Mesh(geom(V,N,UV,J),shale))
  }
  // One atlas and one mesh per keyboard. Each contact has a sloping skirt and
  // its own top. The odd first row is visible in 215-keyboard1 on the set tour.
  const keyAtlas=card(544,192,g=>{
    g.fillStyle='#b9b6a8';g.fillRect(0,0,544,192);
    const rows=[
      ['B','9','0','2','1','3','6','7','8','4','5','+','–','BS','7','8','9'],
      ['TAB','H','E','L','P','R','D',';','W','Q','T','C',']','/','4','5','6'],
      ['CAP','Y','U','U','N','G','N','N','I',';','B','U','M','RET','1','2','3'],
      ['SFT','Z','X','X','V','H','H','L','R',',','.','/','SFT','↑','0','.','+'],
      ['CTL','ALT','F1','F2','','','','','','','ALT','CTL','←','↓','→','0','ENT'],
      ['ESC','F1','F2','F3','F4','F5','F6','F7','F8','F9','F10','F11','F12','PRT','SCR','BRK','SYS']
    ];
    rows.forEach((row,j)=>row.forEach((label,i)=>{
      const x=i*32,y=j*32;
      g.fillStyle=(j===5||i===13&&j===2)?'#9a9d8c':'#d0cbbe';
      g.fillRect(x+2,y+2,28,28);
      g.fillStyle='#e6e3d8';g.fillRect(x+3,y+3,26,2);
      ink(g,label,x+16,y+16,label.length>1?12:18,'#343332',23);
    }));
  }).material;
  function keyboard(p,x,y,z,dx,dy,w,h,depth,nx,ny,first=0){
    const P=[],T=[],U=[],I=[];
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
      const row=j+first,space=row===4&&i>=4&&i<10;
      if(space&&i!==4)continue;
      const wide=nx===17&&ny===5&&(i===0&&row>=2||i===13&&row<=3);
      let offset=space?2.5:0;
      if(nx===17&&ny===5&&row<=3){
        if(i>0&&i<13)offset=(row>=2?.38:.02)-i*(row>=2?.069:.044);
        if(i===13)offset=-.255;
        if(i===0&&wide)offset=.169;
      }
      if(row===5)offset=(i>0?.25:0)+(i>4?.31:0)+(i>8?.31:0)-i*.056;
      const u=x+dx*(i+offset),v=y-dy*j;
      const a=(w+(space?5*dx:wide?(i===0?.34:.53)*dx:0))*.5,c=h*.5;
      const quad=(points,n,uv)=>{
        const id=P.length/3;
        for(let l=0;l<4;l++){
          P.push(...points[l]);T.push(...n);U.push((i+uv[l][0])/17,1-(row+uv[l][1])/6);
        }
        I.push(id,id+1,id+2,id,id+2,id+3);
      };
      const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
      const base=corners.map(([s,t])=>[u+s*a,v+t*c,z]);
      const top=corners.map(([s,t])=>[u+s*(a-.0011),v+t*(c-.0011),z+depth]);
      quad(top,[0,0,1],[[.08,.92],[.92,.92],[.92,.08],[.08,.08]]);
      for(let l=0;l<4;l++){
        const k=(l+1)%4;
        const edge=unit(cross(sub3(base[k],base[l]),sub3(top[l],base[l])));
        quad([base[l],base[k],top[k],top[l]],edge,Array(4).fill([.025,.5]));
      }
    }
    p.add(new Mesh(geom(P,T,U,I),keyAtlas));
  }
  function workstationKeys(term){
    if(typeof operatorKeyboard==='function')operatorKeyboard(scene,term,-.016,0,.378)
  }
  const mouseTop=mat(0xdcd9c9,.012,.39);
  mouseTop.userData.kind=20;
  // IBM 300GL-class desktop on a transverse shelf. The box is physically
  // separate from the display stand. Trays, IEC return and D-sub are serviceable.
  function desktopUnit(parent,x,z,yaw=0){
    const t=group(parent,x,0,z,yaw);
    b(t,steel,0,.542,0,.45,.023,.47,.001);
    for(const s of sides){
      b(t,graphite,s*.214,.632,-.018,.019,.167,.419,.001);
      b(t,rubber,s*.163,.556,0,.034,.006,.326);
      b(t,steel,s*.186,.701,-.192,.06,.008,.033)
    }
    const box=group(t,0,.559,0);
    box.userData.product='pc';
    // The top folds over both chassis sides. Leave a dark reveal around the
    // snap-on nose, and narrow returns where the lid meets the rear stamping.
    b(box,warmABS,0,.069,-.01,.4,.138,.409,.0022);
    b(box,shale,0,.069,.195,.398,.135,.002);
    const nose=group(box,0,.069,0);
    equipmentLoft(nose,ivoryPlastic,[[.1956,.396,.135,.005],[.1975,.4,.138,.006],
      [.207,.4,.138,.006],[.212,.397,.136,.007],[.2145,.392,.131,.008],[.2145,.371,.116,.005]],3);
    b(nose,ivoryPlastic,0,0,.208,.382,.121,.012,.001);
    for(const s of sides){
      const cover=group(box,s*.20015,0,0,s*pi/2);
      b(cover,greyButton,0,.013,0,.395,.001,.0008);
      b(cover,greyButton,s*.198,.069,0,.0012,.126,.0008);
      for(let i=0;i<18;i++){
        const X=s*(-.125+i*.0064);
        b(cover,shale,X,.067,.0002,.0035,.063,.0005);
        b(cover,greyButton,X+.0011,.067,.0008,.0014,.062,.0009);
      }
      for(const z of [-.172,.163])b(box,rubber,s*.164,-.001,z,.025,.003,.031,.0006);
    }
    // Standard 5 1/4 inch tray loader over a smaller floppy drive and blank.
    b(box,shale,-.104,.068,.2146,.158,.121,.002);
    for(let i=0;i<3;i++){
      const y=.108-i*.04;
      b(box,i===2?ivoryPlastic:warmABS,-.104,y,.216,.155,.0386,.005,.0009);
      if(!i){
        b(box,shale,-.104,y+.005,.219,.143,.021,.0015);
        b(box,ivoryPlastic,-.104,y+.005,.22,.141,.019,.0016,.0006);
        b(box,greyButton,-.157,y+.005,.221,.019,.004,.0005);
        pipe(box,graphite,[-.169,y-.011,.218],[-.169,y-.011,.22],.0035,10);
        pipe(box,shade,[-.169,y-.011,.22],[-.169,y-.011,.2205],.0018,8);
        b(box,greyButton,-.151,y-.011,.219,.017,.004,.002);
        b(box,graphite,-.151,y-.011,.2206,.009,.003,.002);
        b(box,green,-.133,y-.011,.219,.004,.002,.0016);
        b(box,shade,-.066,y-.011,.219,.001,.001,.0012);
        b(box,greyButton,-.049,y-.011,.22,.018,.006,.003,.0006);
      }else if(i===1){
        b(box,greyButton,-.104,y,.219,.108,.034,.002);
        b(box,ivoryPlastic,-.104,y,.22,.105,.032,.002,.0008);
        b(box,coal,-.104,y+.003,.2215,.096,.008,.0016);
        b(box,greyButton,-.104,y+.004,.2223,.092,.0046,.0007);
        b(box,greyButton,-.065,y-.009,.222,.013,.007,.004,.0006);
        b(box,green,-.145,y-.009,.2216,.004,.002,.0015);
      }else for(let j=0;j<3;j++)b(box,greyButton,-.104,y-.004+j*.004,.2186,.135,.0007,.0005);
    }
    b(box,greyButton,.084,.103,.214,.185,.032,.002,.0005);
    b(box,ivoryPlastic,.084,.103,.215,.181,.028,.002);
    plaque4(box,.108,.103,.2164,.117,.016,3);
    propLabel46(box,'serial',.022,.103,.2164,.045,.02);
    // Recessed intake ribs return around the foot of the fascia.
    b(box,shale,.054,.047,.214,.124,.062,.0025);
    for(let i=0;i<26;i++)b(box,ivoryPlastic,-.006+i*.0048,.047,.2158,.0028,.063,.0034);
    pipe(box,shale,[.158,.048,.214],[.158,.048,.216],.015,20);
    pipe(box,greyButton,[.158,.048,.216],[.158,.048,.218],.0138,20);
    pipe(box,ivoryPlastic,[.158,.048,.218],[.158,.048,.221],.0115,20);
    b(box,shale,.158,.053,.2213,.001,.005,.0008);
    for(let i=0;i<2;i++){
      b(box,graphite,.132,.054-.012*i,.215,.007,.006,.0025);
      b(box,i?glow:green,.132,.054-.012*i,.2164,.004,.003,.0015);
    }
    // Separate power can, signal bulkhead and four screw-retained card bays.
    const rear=group(box,0,.069,-.214,pi);
    b(rear,steel,0,0,0,.399,.136,.003);
    for(const s of sides){
      b(rear,steelFace,s*.194,0,.002,.01,.133,.003);
      b(rear,steelFace,0,s*.063,.002,.377,.008,.003);
      for(const y of [-.055,.055])bolt(rear,s*.194,y,.0036,.0032,graphite);
    }
    b(rear,coal,-.115,0,.002,.14,.109,.002);
    b(rear,steelFace,-.115,0,.0036,.138,.107,.002);
    pipe(rear,shade,[-.139,0,.004],[-.139,0,.005],.039,28);
    pipe(rear,graphite,[-.139,0,.005],[-.139,0,.006],.014,16);
    for(let i=-5;i<=5;i++){
      const Y=i*.007,W=2*Math.sqrt(.04*.04-Y*Y);
      b(rear,steelFace,-.139,Y,.0067,W,.0026,.002);
    }
    for(const s of sides){
      b(rear,steel,-.139+s*.017,0,.006,.0028,.072,.002);
      for(const y of [-.046,.046])bolt(rear,-.115+s*.061,y,.0046,.0025,graphite);
    }
    b(rear,shade,-.073,.01,.006,.034,.024,.006,.001);
    b(rear,steel,-.073,.01,.009,.029,.019,.002);
    b(rear,rubber,-.073,.01,.01,.025,.016,.0015);
    for(const s of [-1,0,1])b(rear,silver,-.073+.007*s,s?.008:.013,.012,.0016,.005,.004);
    b(rear,coal,-.073,-.018,.006,.023,.014,.004);
    b(rear,fire,-.073,-.018,.009,.015,.009,.004).rotation.x=.23;
    propLabel46(rear,'power',-.073,.033,.0051,.043,.009);
    propLabel46(rear,'hazard',-.073,-.036,.0051,.039,.014);
    propLabel46(rear,'pc',.006,.032,.0021,.077,.034);
    for(let j=0;j<4;j++){
      const Y=.0375-j*.019;
      b(rear,graphite,.117,Y,.002,.129,.018,.002);
      b(rear,steelFace,.117,Y,.0036,.124,.015,.002);
      b(rear,steel,.17,Y,.005,.014,.015,.003);
      bolt(rear,.17,Y,.0065,.0026,graphite);
      if(!j){
        b(rear,coal,.075,Y,.006,.017,.013,.005);
        for(let i=0;i<8;i++)b(rear,brass,.0694+.0016*i,Y+.003,.0086,.0008,.004,.001);
        for(let i=0;i<2;i++)b(rear,i?green:amber,.09,Y-.003+i*.006,.005,.004,.003,.002);
      }else if(j===1)for(let i=0;i<3;i++){
        const X=.077+.014*i;
        pipe(rear,blackKnurl,[X,Y,.004],[X,Y,.008],.0045,8);
        pipe(rear,shade,[X,Y,.008],[X,Y,.0085],.0023,8);
      }else b(rear,steel,.112,Y,.005,.085,.003,.0014);
    }
    const io=group(rear,0,-.041,.002);
    b(io,silver,.071,0,.0007,.219,.031,.002);
    propLabel46(io,'ports',.065,.01,.0023,.192,.0075);
    for(const X of [-.022,.001]){
      pipe(io,graphite,[X,-.003,.001],[X,-.003,.005],.0075,12);
      pipe(io,shade,[X,-.003,.005],[X,-.003,.0056],.0058,12);
      for(let i=0;i<6;i++)b(io,greyButton,X+.0034*Math.cos(i),-.003+.0034*Math.sin(i),.006,.001,.001,.001);
    }
    for(const [X,count] of [[.027,5],[.061,5],[.105,13],[.15,5]]){
      const W=(count-1)*.0027+.007;
      b(io,steel,X,-.003,.003,W+.014,.013,.003);
      for(const s of sides)bolt(io,X+s*(W/2+.0033),-.003,.004,.0021,steelFace);
      b(io,silver,X,-.003,.005,W+.002,.011,.005,.001);
      b(io,X===.15?naval:rubber,X,-.003,.0078,W,.009,.0015,.0006);
      for(let i=0;i<2*count-1;i++)b(io,brass,X+(i-count+1)*.00135,-.0045+(i%2)*.003,.0088,.001,.001,.0006);
    }
    // Cabling stays with the desk so the product can also be inspected alone.
    const loom=group(t,0,.628,-.214,pi);
    for(const [X,Y] of [[-.073,.01],[.15,-.044]]){
      b(loom,rubber,X,Y,.023,.031,.019,.025,.002);
      pipe(loom,graphite,[X,Y,.034],[X,Y,.049],.007,10);
      operatorLead(loom,rubber,[[X,Y,.045],[X,Y,.056],[X,Y+.005,.071],[X,.002,.095],[X,.021,.121],[X,.079,.146],[X,.194,.146]],.0051);
    }
  }
  function terminal(p,x,z,yaw,wide){
    const term=group(p,x,.819,z,yaw);
    const set=group(term);set.userData.product='crt';
    // Four feet, an injection-moulded plinth, a rotating race and trunnions.
    // The tilt axis is parallel to X. The upper seat shares the tube pitch.
    for(const s of sides)for(const t of sides){
      const x=.097*s,z=-.03+.080*t;
      pipe(set,rubber,[x,0,z],[x,.005,z],.017,12);
      pipe(set,greyButton,[x,.005,z],[x,.007,z],.0178,12)
    }
    const plinth=group(set,0,0,-.03);plinth.rotation.x=-pi/2;
    equipmentLoft(plinth,warmABS,[
      [.006,.257,.213,.041],[.007,.267,.223,.045],[.017,.267,.223,.045],
      [.020,.264,.220,.043],[.024,.250,.206,.039],[.024,.189,.189,.094]
    ],5);
    b(set,warmABS,0,.011,-.03,.236,.010,.204,.004);
    pipe(set,graphite,[0,.016,-.03],[0,.026,-.03],.095,32);
    pipe(set,greyButton,[0,.026,-.03],[0,.029,-.03],.093,32);
    pipe(set,ivoryPlastic,[0,.029,-.03],[0,.046,-.03],.091,32);
    b(set,greyButton,0,.045,-.018,.215,.008,.102,.002);
    const seat=group(set,0,.063,-.016);
    seat.rotation.x=-.034;
    b(seat,warmABS,0,.012,0,.192,.021,.108,.004);
    b(seat,rubber,0,.0225,0,.183,.002,.112,.00045);
    pipe(set,steel,[-.113,.063,-.016],[.113,.063,-.016],.013,16);
    for(const s of sides){
      const cheek=group(set,.101*s,.063,-.016,s*pi/2);
      b(cheek,warmABS,0,-.008,0,.086,.041,.013,.004);
      pipe(cheek,ivoryPlastic,[0,0,.005],[0,0,.011],.018,20);
      pipe(cheek,graphite,[0,0,.011],[0,0,.012],.0145,20);
      pipe(cheek,greyButton,[0,0,.012],[0,0,.014],.013,20);
      pipe(cheek,plugs,[0,0,.014],[0,0,.0146],.0042,6);
      for(const q of sides)b(cheek,greyButton,.027*q,-.009,.0067,.0017,.017,.00065)
    }
    const m=group(set,0,.255,.105);m.rotation.x=-.034;
    const channel=x<-1.9?'carrier':x<0?'dial':x<1.9?'security':x<3?'energy':'drive';
    displayTube(m,typeof opsScreen==='function'?opsScreen(scene,channel):(x<0)===wide?trace.material:lcd.material,ivoryPlastic,true);
    // Leads are authored in display coordinates at the connectors, then
    // routed through a grommet. The return through the desk stays hidden.
    pipe(set,graphite,[-.174,-.001,-.234],[-.174,.002,-.234],.031,20);
    pipe(set,shade,[-.174,.002,-.234],[-.174,.0025,-.234],.024,20);
    for(const k of sides){
      const x=-.174+.0105*k;
      pipe(set,greyButton,[x,.002,-.234],[x,.004,-.234],.0096,14);
      pipe(set,rubber,[x,.004,-.234],[x,.006,-.234],.008,14)
    }
    for(const i of [0,1]){
      const u=i?-.043:-.105,f=group(m,u,-.07,-.354,pi);
      const body=i?medium:rubber;
      b(f,body,0,0,.0085,i?.034:.024,i?.015:.017,.020,.0012);
      b(f,body,0,0,.020,i?.026:.021,i?.014:.016,.006,.0018);
      b(f,graphite,0,0,.001,i?.0345:.025,i?.0156:.0175,.0013,.00046);
      for(let j=0;j<4;j++)for(const s of sides)
        b(f,body,0,s*(i?.0075:.0085),.006+j*.0025,i?.019:.015,.00085,.001);
      if(i)for(const s of sides){
        const x=s*.0145;
        pipe(f,silver,[x,0,.001],[x,0,.025],.0023,8);
        pipe(f,coal,[x,0,.021],[x,0,.034],.0042,12);
        pipe(f,steel,[x,0,.034],[x,0,.0345],.0029,10);
        b(f,shade,x,0,.0347,.0038,.00065,.00045).rotation.z=s*.48
      }
      const r=i?.0042:.0056;
      pipe(f,body,[0,0,.022],[0,0,.039],r+.00125,12);
      for(let j=0;j<5;j++)pipe(f,body,[0,0,.023+j*.003],[0,0,.0247+j*.003],r+.0025-j*.0002,12);
      const end=-.1845+.021*i;
      // The VGA falls behind the IEC connector and then to its right.
      // Give both leads their own entry lip and a short vertical tail.
      const path=[[u,.172,-.285],[u,.172,-.305],[u,.163,-.327],[u,.135,-.343-.009*i],[u,.084,-.346-.011*i],
        [u-.009,.048,-.339-.008*i],[u-.038,.027,-.316],[end+.019,.019,-.282],[end,.019,-.258],
        [end,.015,-.242],[end,.008,-.235],[end,.002,-.234],[end,-.018,-.234]];
      operatorLead(set,rubber,path,r)
    }
    workstationKeys(term);
    if(Math.abs(x)<2.9){
      // Three-mode annunciator and 12-key service pad.
      const panel=group(term,-.279,.126,.095);
      const digits=opsKeys.get(scene)[0].cap;
      panel.rotation.x=-.35;
      b(panel,controlEnamel,0,0,-.013,.105,.228,.095,.0015);
      b(panel,shale,0,0,.036,.104,.225,.004,.0007);
      b(panel,controlEnamel,0,0,.039,.102,.223,.003,.0008);
      for(let i=0;i<3;i++){
        const y=.083-.034*i;
        b(panel,coal,0,y,.041,.032,.032,.005);
        b(panel,silver,0,y,.044,.029,.029,.003,.00065);
        b(panel,graphite,0,y,.046,.026,.026,.002,.0005);
        b(panel,[amber,green,fire][i],0,y,.048,.023,.023,.006,.001);
        for(const s of sides)b(panel,shale,s*.028,y,.041,.017,.002,.001)
      }
      for(const s of sides)for(const y of [-.098,.097])bolt(panel,s*.041,y,.041,.0027);
      for(let i=0;i<4;i++)for(let j=0;j<3;j++){
        const u=(j-1)*.021,v=-.016-i*.021;
        b(panel,greyButton,u,v,.041,.02,.02,.004);
        b(panel,ivoryPlastic,u,v,.045,.017,.017,.005,.0008);
        const a=i===3?19.1+2*j:19.1+j,r=2.58+i;
        const x=(a+.5)/24,y=1-(r+.5)/8;
        if(i!==3||j!==2)panel.add(new Mesh(geom(
          [u-.007,v-.007,.0478,u+.007,v-.007,.0478,u+.007,v+.007,.0478,u-.007,v+.007,.0478],
          [0,0,1,0,0,1,0,0,1,0,0,1],[x-.017,y-.051,x+.017,y-.051,x+.017,y+.051,x-.017,y+.051],[0,1,2,0,2,3]),digits));
        else b(panel,greyButton,u,v,.048,.012,.002,.001)
      }
      plaque4(panel,0,-.099,.041,.079,.009,4);
      b(term,shale,-.279,.013,.067,.11,.025,.173,.0017);
      b(term,controlEnamel,-.279,.049,-.003,.094,.069,.043,.001);
      // Removable cover, folded mounting legs and a compression gland.
      b(panel,graphite,0,0,-.061,.094,.203,.002,.001);
      b(panel,warmABS,0,0,-.0624,.092,.201,.002,.00065);
      for(const s of sides){
        for(const y of [-.091,.091]){
          pipe(panel,steel,[s*.039,y,-.063],[s*.039,y,-.0645],.0034,10);
          b(panel,shade,s*.039,y,-.0646,.0048,.00088,.00038).rotation.z=s*.74
        }
        b(term,graphite,-.279+s*.045,.042,.022,.005,.056,.075,.001);
        b(term,steel,-.279+s*.045,.028,.102,.006,.007,.09,.0005);
        pipe(term,silver,[-.279+s*.045,.03,.13],[-.279+s*.045,.034,.13],.0042,6)
      }
      for(let j=0;j<6;j++)b(panel,shale,0,.026+j*.007,-.0636,.056,.0031,.00072);
      propLabel46(panel,'serial',0,-.025,-.0637,.072,.036).rotation.y=pi;
      pipe(term,graphite,[-.279,.048,-.024],[-.279,.048,-.028],.014,14);
      pipe(term,steel,[-.279,.048,-.028],[-.279,.048,-.036],.011,6);
      pipe(term,rubber,[-.279,.048,-.036],[-.279,.048,-.05],.0068,12);
      for(let j=0;j<3;j++)pipe(term,graphite,[-.279,.048,-.038-j*.004],[-.279,.048,-.04-j*.004],.0078-.0004*j,10);
      operatorLead(term,rubber,[[-.279,.048,-.049],[-.279,.047,-.057],[-.277,.027,-.078],[-.263,.007,-.098],[-.221,.006,-.123],[-.202,.006,-.171],[-.198,.011,-.194],[-.19,.01,-.207],[-.184,-.04,-.212]],.0048)
    }
    const kb=[[-.163,.015,.286],[-.168,.013,.258],[-.183,.005,.248],[-.208,.005,.226],[-.212,.005,.182],[-.193,.005,.129],[-.169,.005,.07],[-.163,.005,-.01],[-.16,.005,-.153],[-.17,.011,-.19],[-.17,.004,-.201],[-.17,-.036,-.201]];
    b(term,greyButton,-.163,.015,.284,.024,.012,.013,.001);
    pipe(term,steel,[-.179,0,-.201],[-.179,.0026,-.201],.0188,22);
    pipe(term,rubber,[-.179,.0025,-.201],[-.179,.004,-.201],.0165,20);
    for(let j=0;j<4;j++)pipe(term,graphite,[-.163,.015,.279-j*.003],[-.163,.015,.277-j*.003],.005-j*.00025,8);
    operatorLead(term,rubber,kb,.0032);
    const mouse=group(term,.298,0,.351,-.071);
    mouse.userData.product='mouse';
    // Keep the same moulds and cloth map for all stations.
    const moulds=mouseTop.userData.moulds||(mouseTop.userData.moulds=[]);
    if(!moulds.length){
      // Profiles are specified in the horizontal XZ plane, from the nose
      // clockwise to the tail. Split the highlight at each mould parting line.
      function band(material,outline,sections,cap=0,lod){
        const P=[],N=[],U=[],I=[],n=outline.length;
        for(let j=0;j<sections.length;j++){
          const [y,s]=sections[j];
          const [yn,sn]=sections[Math.min(j+1,sections.length-1)];
          const [yp,sp]=sections[Math.max(0,j-1)];
          for(let l=0;l<n;l++){
            const [x,z]=outline[l],[ax,az]=outline[(l+n-1)%n],[bx,bz]=outline[(l+1)%n];
            P.push(x*s,y,z*s);U.push(l/n,j/sections.length);
            N.push(...unit(cross([x*(sn-sp),yn-yp,z*(sn-sp)],[bx-ax,0,bz-az])));
            if(j){
              const a=(j-1)*n+l,b=(j-1)*n+(l+1)%n;
              I.push(a,a+n,b+n,a,b+n,b)
            }
          }
        }
        if(cap){
          const [y,s]=sections[cap>0?sections.length-1:0],o=P.length/3;
          P.push(0,y,0);N.push(0,cap,0);U.push(.5,.5);
          for(let l=0;l<n;l++){
            const [x,z]=outline[l],a=o+1+l,b=o+1+(l+1)%n;
            P.push(x*s,y,z*s);N.push(0,cap,0);U.push(.5+x/.124,.5+z/.16);
            I.push(o,cap>0?b:a,cap>0?a:b)
          }
        }
        moulds.push([geom(P,N,U,I),material,lod])
      }
      const pad=[];
      for(let i=0;i<4;i++)for(let j=0;j<=6;j++){
        const a=(i+j/6)*pi/2;
        pad.push([(i===0||i===3?.052:-.052)+.010*Math.cos(a),(i<2?.07:-.07)+.010*Math.sin(a)])
      }
      band(rubber,pad,[[0,.99],[.0005,1],[.002,1]],-1);
      // Subtle contact darkening under this fixed mouse, with a lightly
      // polished track towards the operator. The cloth shader supplies weave.
      const cloth=mat(0x595c5e,.009,.763),pixels=new Uint8Array(128*160*4);
      cloth.userData.kind=21;
      for(let i=0;i<128*160;i++){
        const x=(i%128-63.5)*.969,z=Math.floor(i/128)-79.5;
        const d=Math.hypot(Math.max(0,Math.abs(x)-16),Math.max(0,Math.abs(z)-36))-14;
        const stain=Math.exp(-((x/32)**2+((z-46)/20)**2));
        const v=235-85*Math.exp(-((Math.max(0,d)/4.3)**2))+9*stain+2*Math.sin(i*37.52);
        pixels.set([v+stain*3,v,v-stain*2,255],i*4)
      }
      cloth.map=new THREE.DataTexture(pixels,128,160);cloth.map.colorSpace=THREE.SRGBColorSpace;
      band(cloth,pad,[[.002,1],[.0025,.997],[.00287,.991]],1);
      // A continuous palm profile, pitched forwards over the switches.
      // Share its perimeter between the ABS lid and the stepped lower shell.
      function dome(u,v){
        return [.0317*u*(1-.185*v**6+.027*v),
          .0136+.0256*Math.sqrt(Math.max(0,(1-u*u)*(1-v*v)))*(1+.26*v),
          .0535*v*(1-.061*u**6)]
      }
      const edge=(j,n)=>-Math.cos(pi*j/n);
      // Tessellate curved switch faces above a dark, recessed surround. Their
      // outer edges turn back towards the shell, with a central running gap.
      function surface(material,nx,ny,sample,lod){
        const P=[],N=[],U=[],I=[];
        for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
          P.push(...sample(edge(i,nx),edge(j,ny)));U.push(i/nx,j/ny);N.push(0,0,0);
          const q=P.length/3-1;
          if(i&&j)I.push(q-nx-2,q-1,q,q-nx-2,q,q-nx-1)
        }
        for(let i=0;i<I.length;i+=3){
          const a=3*I[i],b=3*I[i+1],c=3*I[i+2];
          const d=k=>[P[k]-P[a],P[k+1]-P[a+1],P[k+2]-P[a+2]];
          const norm=unit(cross(d(b),d(c)));
          for(const k of [a,b,c])for(let t=0;t<3;t++)N[k+t]+=norm[t]
        }
        for(let i=0;i<N.length;i+=3){
          const [x,y,z]=unit(N.slice(i,i+3));N[i]=x;N[i+1]=y;N[i+2]=z
        }
        moulds.push([geom(P,N,U,I),material,lod])
      }
      for(const lod of ['near','far']){
        const high=lod==='near',sx=high?22:8,sz=high?28:10,outline=[];
        for(let i=0;i<4;i++)for(let j=0;j<(i%2?sz:sx);j++){
          const [x,,z]=dome(i%2?(i===1?1:-1):(i?-1:1)*edge(j,sx),
            i%2?(i===1?1:-1)*edge(j,sz):(i?1:-1));
          outline.push([x,z])
        }
        band(warmABS,outline,high?[[.0041,.872],[.00475,.924],[.007,.969],[.01185,.996],[.01225,.987]]:
          [[.0041,.872],[.0136,1]],-1,lod);
        surface(ivoryPlastic,sx,sz,dome,lod);
        if(!high)continue;
        band(graphite,outline,[[.01225,.986],[.01301,.986]],0,lod);
        band(ivoryPlastic,outline,[[.01301,.986],[.01331,.998],[.0136,1]],0,lod);
        surface(graphite,28,18,(u,v)=>{
          const p=dome(.891*u*(1-.052*v**8),-.528+.424*v*(1-.04*u**8));
          p[1]+=.00036;return p
        },lod);
        for(const side of sides)surface(mouseTop,18,18,(u,v)=>{
          // The primary switch is wider. Keep both outer edges fixed.
          const p=dome(.444*side+.044+(.428-.044*side)*u*(1-.067*v**8),-.528+.413*v*(1-.031*u**8));
          const d=Math.min(1,(1-Math.max(Math.abs(u),Math.abs(v)))*13);
          p[1]+=.00034+.00155*Math.sqrt(d*(2-d))+.00045*u*u;return p
        },lod)
      }
    }
    for(const [g,m,lod] of moulds){
      const o=new Mesh(g,m);if(lod)o.userData.propLOD=lod;mouse.add(o)
    }
    // Retaining collar for the trackball, four skates and a flexible boot.
    for(const z of [-.034,.034])for(const x of [-.015,.015])
      b(mouse,shale,x,.00349,z,.012,.00124,.007,.00056);
    pipe(mouse,greyButton,[0,.00371,.006],[0,.00428,.006],.016,28);
    pipe(mouse,graphite,[0,.00348,.006],[0,.00375,.006],.012,28);
    pipe(mouse,shale,[0,.00304,.006],[0,.00355,.006],.009,28);
    pipe(mouse,graphite,[0,.015,-.067],[0,.015,-.049],.00368,14);
    for(let i=0;i<5;i++){
      const z=-.055-i*.0024;
      pipe(mouse,rubber,[0,.015,z-.00146],[0,.015,z],.00448-i*.00014,14)
    }
    operatorLead(term,rubber,[[.30275,.015,.2844],[.303,.0135,.272],[.303,.005,.248],[.303,.0035,.222],[.281,.004,.179],[.257,.0035,.101],[.247,.0035,-.13],[.193,.0035,-.259],[.081,.0035,-.309],[-.142,.0035,-.311],[-.222,.008,-.249],[-.205,.019,-.223],[-.186,.019,-.196],[-.18,.008,-.194],[-.18,-.038,-.194]],.0029)
  }

  // 19-inch faceplates. One UV atlas contains eight different front panels.
  // The cover and bezel, rack ears, connectors and projecting knobs are solid.
  const steelFace=mat(0xb9b8ac,.58,.358),blackKnurl=mat(0x282926,.12,.493);
  steelFace.userData.kind=22;
  const rackFace=card(1024,1536,g=>{
    const names=['RECEIVER   A','VIDEO SYNC','AUDIO DISTRIBUTION','SYSTEM MONITOR','CHANNEL INPUTS','DATA LOGGER','MAIN SUPPLY','WAVEFORM'];
    for(let i=0;i<8;i++){
      const y=192*i;
      g.save();g.translate(0,y);
      const dark=i===1||i===5;
      const light='#e3e1d4',black='#1e2221',tone=dark?light:black;
      const field=(x,y,w,h,t)=>{g.fillStyle=t;g.fillRect(x,y,w,h)};
      field(0,0,1024,192,dark?'#303233':i%3===0?'#cbc8bc':'#b0b3b0');
      field(0,2,1024,3,dark?'#5c5a51':light);field(0,185,1024,7,'#52514d');
      // Allow the two stamped ears to show through on either side.
      for(const x of [0,986])field(x,0,38,192,'#555758');
      ink(g,names[i],153,26,17,tone,176);ink(g,'628 - '+(10+i)+'        AUX',882,26,14,tone,158);
      for(const j of [47,960])field(j,46,16,96,'#6a6b69');
      if(i===1||i===5){
        field(94,57,721,75,black);
        for(let j=0;j<55;j++)field(115+12*j,86,8,2+(j*17)%19,j%7?'#893e24':'#eaa063');
        for(let j=0;j<16;j++)field(119+42*j,141,37,17,j%6?'#626360':'#a44b32');
        for(const y of [63,104])field(877,y,42,19,'#999a8a')
      }else if(i===3||i===7){
        field(89,42,264,114,'#444a4a');field(99,51,244,95,'#253552');
        field(558,46,112,96,black);
        for(let j=0;j<8;j++){
          field(564,51+j*11,101,6,'#717679');
          field(806+j*15,93,3,44,black)
        }
        ink(g,'VOLTS / DIV',443,162,16,tone,103);
        ink(g,'FOCUS',751,162,16,tone,96)
      }else if(i===4){
        for(let j=0;j<12;j++){
          const x=117+j*71.7;
          ink(g,String(1+j).padStart(2,'0'),x,55,14,black,44);
          g.beginPath();g.fillStyle=black;g.arc(x,89,20,0,pi*2);g.fill();
          field(x-29,128,58,27,'#ede8d3');
          ink(g,['GEN','AUX','VID','SYNC','MON','TTL','SIG','OUT','VHF','UHF','A','B'][j],x,142,14,black,50);
        }
      }else{
        field(89,47,251,81,black);
        for(let j=0;j<8;j++){
          field(104+j*28,62,18,16,j%3?'#ae4133':'#d9b746');
          field(104+j*28,88,18,16,j%3?'#425d4a':'#957954')
        }
        for(let n=0;n<5;n++){
          const x=417+n*114;
          for(let j=-5;j<=5;j++){
            const t=j*.456;
            field(x+39*Math.sin(t),92-39*Math.cos(t),3,5,black)
          }
          ink(g,['GAIN','MON','LOAD','LOCK','PHASE'][n],x,155,15,tone,76)
        }
      }
      g.restore()
    }
  },.018,.496).material;
  function rackPanel(t,y,z,kind,h=.0876){
    const u=.2413,v=h/2,t0=1-(kind+.993)/8,t1=1-(kind+.007)/8;
    const plane=new Mesh(geom([-u,-v,0,u,-v,0,u,v,0,-u,v,0],[0,0,1,0,0,1,0,0,1,0,0,1],
       [.001,t0,.999,t0,.999,t1,.001,t1],[0,1,2,0,2,3]),rackFace);
    plane.position.set(0,y,z);t.add(plane);
    b(t,shale,0,y,z-.004,.4826,h,.0077);
    // 2U panels, 18 5/16" centres. The folded mounting flanges stand
    // slightly proud. The outer holes are 5/8" above and below each U centre.
    for(const s of sides){
      const X=.23255*s;
      b(t,steelFace,X,y,z+.0008,.0174,h-.001,.002);
      b(t,graphite,X-s*.008,y,z+.002,.0016,h-.002,.0028);
      for(const k of sides)bolt(t,X,y+k*.0381,z+.0017,.0042,graphite);
    }
    if(kind===3||kind===7){
      b(t,graphite,-.136,y-.002,z+.006,.134,.063,.012,.001);
      // Meter hood, real cooling vanes and a latching range selector.
      b(t,shale,-.136,y+.028,z+.014,.132,.003,.013);
      for(let i=0;i<8;i++)b(t,steelFace,.048,y+.0195-i*.005,z+.002,.047,.0024,.005).rotation.x=.31;
      b(t,steel,.17,y-.009,z+.002,.044,.024,.004);
      for(let i=0;i<3;i++)b(t,i===2?amber:blackKnurl,.157+i*.013,y-.009,z+.008,.011,.017,.01);
      b(t,typeof opsScreen==='function'?opsScreen(scene,kind===3?'carrier':'drive'):trace.material,-.136,y-.002,z+.013,.114,.05,.004);
      for(const x of [-.032,.114]){
        pipe(t,steelFace,[x,y,z],[x,y,z+.008],.016,10);
        pipe(t,blackKnurl,[x,y,z+.008],[x,y,z+.026],.012,12);
        pipe(t,graphite,[x,y,z+.026],[x,y,z+.0265],.009,12);
        b(t,chalk,x,y+.006,z+.0266,.0015,.008,.001)
      }
    }else if(kind===4){
      for(let j=0;j<12;j++){
        const x=(j-5.5)*.0338;
        pipe(t,steelFace,[x,y+.003,z],[x,y+.003,z+.004],.0087,6);
        pipe(t,silver,[x,y+.003,z+.004],[x,y+.003,z+.01],.0068,10);
        pipe(t,coal,[x,y+.003,z+.01],[x,y+.003,z+.0104],.0051,10);
        b(t,brass,x,y+.003,z+.0108,.0022,.0022,.0014)
      }
    }else if(kind===1||kind===5){
      b(t,shade,-.027,y+.003,z+.003,.35,.027,.006);
      b(t,steel,-.027,y+.017,z+.004,.351,.002,.009);
      for(let i=0;i<16;i++)b(t,i%6?shale:fire,-.176+i*.01982,y-.024,z+.0036,.017,.007,i===3?.007:.009);
      for(let j=0;j<11;j++)b(t,j===5||j===3?red:j%4===0?glow:fire,-.183+j*.031,y+.003,z+.006,.017,.004,.002);
      b(t,silver,.183,y+.003,z+.003,.041,.039,.006);
      b(t,blackKnurl,.183,y+.003,z+.012,.033,.026,.015,.001).rotation.x=kind===1?.26:-.26;
      b(t,chalk,.183,y+.009,z+(kind===1?.021:.0185),.002,.007,.001).rotation.x=kind===1?.26:-.26
    }else{
      for(let j=0;j<5;j++){
        const X=-.045+j*.0537;
        pipe(t,blackKnurl,[X,y+.002,z],[X,y+.002,z+.017],.0125,10);
        const a=Math.sin(j+y*34)*1.9;
        b(t,chalk,X-.007*Math.sin(a),y+.002+.007*Math.cos(a),z+.0172,.0014,.008,.001).rotation.z=a
      }
      // The raised lens follows a printed annunciator, never the gap.
      b(t,kind===6?red:green,-.149,y+.011,z+.0017,.008,.007,.003);
      for(const k of sides)b(t,graphite,-.14,y+.004+k*.018,z+.002,.117,.002,.004)
    }
  }
  function rack(p,x,z,type){
    const t=group(p,x,0,z,pi);
    const U=.04445;
    b(t,controlEnamel,0,1.12,-.011,.646,2.218,.529,.002);
    b(t,graphite,0,1.135,.268,.557,2.106,.037);
    b(t,shale,0,.056,-.005,.618,.101,.519,.0016);
    b(t,controlEnamel,0,2.203,.282,.648,.058,.068,.0012);
    for(const s of sides){
      b(t,controlEnamel,s*.292,1.135,.282,.061,2.118,.059,.0015);
      b(t,steelFace,s*.252,1.135,.289,.019,2.092,.024,.0008);
      b(t,graphite,s*.26,1.134,.304,.004,2.067,.006);
      b(t,steel,s*.305,2.251,-.119,.028,.049,.043,.001);
      for(let j=0;j<5;j++)bolt(t,s*.252,.156+j*.493,.302,.0036,steelFace)
    }
    propLabel46(t,'rack',0,2.203,.3165,.166,.043);
    for(const k of sides){
      b(t,shale,k*.299,1.135,.312,.019,2.048,.003);
      b(t,steelFace,k*.307,1.135,.314,.003,2.048,.006);
      for(let j=0;j<3;j++){
        const Y=.466+j*15*U;
        b(t,steel,k*.298,Y,.317,.025,.113,.013);
        b(t,graphite,k*.298,Y,.331,.017,.072,.021,.001);
        for(const s of sides)bolt(t,k*.298,Y+s*.047,.324,.0038,graphite);
      }
    }
    const index=Math.round(Math.abs(x)*21);
    for(let j=0;j<3;j++){
      const y=.466+j*15*U;
      if(j===type){
        b(t,cabinet,0,y,.287,.4826,.66,.027,.0015);
        const m=group(t,0,y+.031,.295);
        displayTube(m,typeof opsScreen==='function'?opsScreen(scene,['security','drive','energy','carrier'][(type+index)%4]):type===1?lcd.material:trace.material,graphite);
        b(t,graphite,0,y-.206,.306,.407,.071,.015,.001);
        for(let i=0;i<8;i++)b(t,i===3?amber:i===6?fire:i%2?cabinet:epoxy,(i-3.5)*.043,y-.206,.319,.035,.028,.019);
        for(let i=0;i<19;i++)b(t,shale,(i-9)*.020,y+.264,.302,.008,.049,.003);
        for(const k of sides){
          b(t,steelFace,k*.219,y+.011,.343,.012,.45,.013,.0015);
          for(const s of sides){
            b(t,steelFace,k*.219,y+.011+s*.22,.322,.016,.016,.046,.001);
            for(const q of [-1,0,1])bolt(t,k*.23255,y+s*(6*U+.015875+q*.04445),.301,.004,graphite);
          }
        }
        propLabel46(t,'link',0,y-.274,.301,.127,.023)
      }else{
        for(let i=0;i<7;i++){
          let kind=(i*3+j+index)%8;
          if(i===2&&j===2)kind=4;
          rackPanel(t,y+(i-3)*2*U,.303,kind)
        }
        for(const k of sides){
          b(t,steelFace,k*.23255,y,.339,.011,.546,.014,.002);
          for(const n of sides)b(t,steelFace,k*.23255,y+n*.268,.32,.014,.014,.037,.001)
        }
        if(j===2){
          for(const k of [0,1]){
            const u=-.186+k*.034,v=.152+k*.034,Y=y-2*U+.003;
            const lead=[[u,Y,.312],[u,Y,.35],[u+.017,Y-.034,.377],[u+.08,Y-.066-.022*k,.395],[v-.083,Y-.08-.022*k,.389],[v-.02,Y-.049,.36],[v,Y,.347],[v,Y,.312]];
            for(const x of [u,v]){
              pipe(t,steelFace,[x,Y,.311],[x,Y,.331],.0079,12);
              pipe(t,blackKnurl,[x,Y,.318],[x,Y,.326],.0084,10);
              pipe(t,k?greyButton:amber,[x,Y,.333],[x,Y,.338],.0064,9);
              pipe(t,k?rubber:naval,[x,Y,.327],[x,Y,.344],.0058,10)
            }
            operatorLead(t,k?rubber:naval,lead,.0039)
          }
        }
      }
    }
    if(type!==1){
      b(t,shale,0,2.36,-.04,.569,.258,.419,.002);
      b(t,graphite,0,2.36,.171,.525,.209,.006);
      propLabel46(t,'fan',0,2.361,.175,.094,.022);
      for(const k of sides){
        const X=k*.151;
        pipe(t,shade,[X,2.36,.172],[X,2.36,.175],.083,24);
        pipe(t,steel,[X,2.36,.175],[X,2.36,.179],.025,10);
        for(let i=-6;i<=6;i++){
          const Y=i*.012;
          b(t,steel,X,2.36+Y,.18,2*Math.sqrt(.084*.084-Y*Y),.005,.006);
        }
        for(const s of sides)b(t,steel,X+s*.035,2.36,.179,.005,.154,.006);
        for(const s of sides)bolt(t,k*.25,2.36+s*.092,.174,.006,steelFace);
      }
    }
  }
  const control=group(room,0,1.068,front-.062);
  const briefing=group(room,0,5.226,front-.062);
  // Survey 07A shows a second staircase behind the control room. The turn
  // occupies a separate void in the inter-floor slab, beside the map plenum.
  const floorPaint=mat(0x919186,.05,.79);
  function interFloor(p,y,h,m){
    const patch=(l,r,beg,end)=>b(p,m,(l+r)*.5,y,(beg+end)*.5,r-l,h,end-beg);
    patch(-4.86,4.86,.206,2.528);
    patch(-4.86,3.012,2.528,4.212);
    patch(-4.86,4.86,4.212,4.953);
    patch(-4.86,-3.493,4.953,6.972);
    patch(.554,4.86,4.953,6.972);
  }
  for(const r of [control,briefing]){
    const up=r===briefing, ceiling=up?3.299:3.982;
    if(up){
      interFloor(r,-.076,.152,floorPaint);
      b(r,epoxy,0,3.299,3.589,9.72,.154,6.766);
    }else{
      b(r,shale,0,-.076,3.589,9.72,.152,6.766);
      interFloor(r,ceiling,.154,epoxy);
    }
    b(r,concreteB,0,ceiling*.5,6.972,9.72,ceiling+.266,.169);
    for(const s of sides){
      if(s<0&&!up){
        // West portal. Local Z 1.272..2.952 corresponds to world Z 15.36..17.04.
        // A 1.68 m opening plus two covered pockets, matching the west casing.
        for(const [a,d] of [[.133,.339],[3.885,7.023]])
          b(r,cement,-4.79,ceiling*.5,(a+d)*.5,.143,ceiling+.193,d-a);
        b(r,cement,-4.79,(ceiling+.0965+2.4)*.5,2.112,.143,ceiling+.0965-2.4,3.546);
        for(const z of [.77,1.193,3.031,3.947,4.948,6.792]){
          const sill=z<3.885?2.4:0;
          b(r,steel,-4.699,(sill+ceiling)*.5,z,.072,ceiling-sill,.1)
        }
      }else{
        b(r,cement,s*4.79,ceiling*.5,3.578,.143,ceiling+.193,6.89);
        for(const z of [.77,1.823,2.876,3.947,4.948,6.792])b(r,steel,s*4.699,ceiling*.5,z,.072,ceiling,.1);
      }
      const lit=group(r,s*1.591,ceiling-.273,1.93);
      lit.rotation.x=pi/2;
      if(!up)batten(lit,0,0,0,2.16,false,tube);
      for(const y of [.13,2.718,ceiling-.177])b(r,shale,s*2.347,y,6.852,4.731,.072,.126);
    }
    for(const z of [.61,2.376,4.177])b(r,steel,0,ceiling-.133,z,9.442,.09,.157);
  }
  // An enclosed wall return keeps the chart panel mechanically supported
  // while retaining a passage behind it. The shelf at its left carries a CRT.
  // Match the see-through plotting glass from 215-control3. The under-stair
  // flights end before the casement. Keep this instrument room inaccessible.
  b(control,cement,2.214,.47,4.988,3.428,.952,.355,.002);
  b(control,cement,2.214,3.229,4.988,3.428,1.336,.355,.002);
  for(const [a,d] of [[.5,.817],[3.666,3.928]])b(control,cement,(a+d)*.5,1.758,4.988,d-a,1.641,.355);
  // Return the sill at the jamb, leaving room for the cylinder and nozzle.
  b(control,epoxy,2.2965,.949,4.80,3.068,.034,.825,.0012);
  b(control,epoxy,2.223,2.555,4.8,3.215,.04,.825,.0012);
  for(const x of [.789,3.694])b(control,epoxy,x,1.764,4.803,.053,1.625,.828,.0012);
  const remote=group(control,2.223,0,6.095,pi);
  b(remote,controlEnamel,0,.809,.237,2.594,.064,.687,.0024);
  b(remote,graphite,0,.721,.213,2.431,.09,.506,.001);
  for(const x of [-1.141,-.326,1.141])b(remote,cabinet,x,.362,.281,.183,.724,.405,.002);
  const remoteIndex=card(384,1024,g=>{
    g.fillStyle='#ded9ca';g.fillRect(0,0,384,1024);
    for(let i=0;i<9;i++){
      const y=114*i;
      g.fillStyle='#3d464a';g.fillRect(0,y,384,7);
      ink(g,['LINK','HOLD','AUX','MON','REC','CAM','RX','TX','CLK'][i],117,y+56,61,'#2d3233',188);
      ink(g,'0'+(i+1),301,y+56,65,'#853729',98)
    }
  }).material;remoteIndex.userData.kind=25;
  for(const x of [-.957,.969]){
    b(remote,controlEnamel,x,1.562,.143,.561,1.45,.461,.002);
    b(remote,graphite,x,1.562,.374,.509,1.406,.01);
    for(let i=0;i<9;i++){
      const y=1.149+i*.119;
      b(remote,steelFace,x,y,.386,.479,.106,.017);
      b(remote,blackKnurl,x-.032,y,.399,.336,.067,.012);
      for(let j=0;j<7;j++){
        const mask=(x>0?0x51:0x2d)^(i*23),active=(mask>>j)&1;
        const u=x-.164+.045*j;
        b(remote,steelFace,u,y+.004,.406,.037,.014,.003);
        b(remote,active?((i+j)%4===0?red:i%2?glow:green):rubber,u,y+.004,.409,.032,.008,.004)
      }
      for(const k of sides)bolt(remote,x+k*.219,y,.395,.0058,silver);
      const u=x+.171,y0=y-.012,y1=y+.012,start=1-(114*i+4)/1024;
      b(remote,graphite,u,y,.396,.074,.032,.005);
      remote.add(new Mesh(geom([u-.034,y0,.399,u+.034,y0,.399,u+.034,y1,.399,u-.034,y1,.399],
       [0,0,1,0,0,1,0,0,1,0,0,1],[.012,start-.099,.988,start-.099,.988,start,.012,start],[0,1,2,0,2,3]),remoteIndex))
    }
  }
  b(remote,shale,0,1.78,-.108,1.247,.702,.111,.0026);
  b(remote,plot,0,1.78,-.049,1.194,.621,.009);
  for(const x of [-.578,.578])b(remote,steel,x,1.349,-.091,.028,1.05,.026);
  b(remote,shale,-.071,1.035,.446,.423,.361,.125,.003);
  b(remote,steel,-.076,.923,.31,.06,.192,.042);
  b(remote,steel,0,2.685,.325,2.371,.053,.18,.0018);
  b(remote,tube,0,2.656,.325,2.309,.009,.123,.0012);
  for(const x of [-.921,.921])pipe(remote,steel,[x,2.699,.311],[x,3.935,.311],.012,8);
  b(remote,steel,0,1.24,.163,2.11,.056,.075);
  b(remote,work,.422,2.172,.023,.32,.021,.036);
  for(const x of [.933,-.902])pipe(remote,shale,[x,.05,.024],[x,3.887,.024],.042,10);

  for(const x of [.593,3.812]){
    b(control,shale,x,1.948,4.789,.13,3.897,.118);
    b(control,steel,x,1.948,4.746,.164,3.905,.023);
  }
  for(const y of [.193,2.837,3.697])b(control,steel,2.214,y,4.735,3.339,.087,.141);
  const stairSteel=mat(0xb9c0bd,.22,.52);
  // Two equal eleven-riser flights with folded stringers, a return landing
  // and paired guard rails. 215-control2 shows the light tread ends in raking light.
  const lowerStairs=group(control,-4.315),upperStairs=group(briefing,-4.315);
  for(const run of [0,1]){
    const flight=group(lowerStairs,run?3.744:.851,run*2.079,run?6.387:5.436,run?pi:0);
    for(let i=0;i<11;i++){
      const x=(i+.5)*.263,y=(i+1)*.189;
      b(flight,stairSteel,x,y-.028,0,.27,.056,.893);
      b(flight,epoxy,x-.017,y+.003,0,.201,.006,.872);
      b(flight,graphite,x-.093,y+.007,0,.023,.005,.822);
    }
    for(const s of sides){
      const z=s*.441;
      b(flight,stairSteel,1.4465,.971,z,3.599,.224,.069,.004).rotation.z=.623;
      for(let j=0;j<=4;j++){
        const x=2.893*j/4,y=.7186*x;
        b(flight,shale,x,y+.438,z,.031,.962,.038);
        b(flight,stairSteel,x,y+.039,z,.079,.114,.087);
      }
      for(const y of [.424,.883])pipe(flight,y>.5?steel:epoxy,[0,y,z],[2.893,2.079+y,z],.024,10);
    }
  }
  b(lowerStairs,stairSteel,4.228,2.002,5.917,.969,.154,1.875);
  b(lowerStairs,epoxy,4.228,2.079,5.917,.916,.014,1.836);
  for(const z of [5.0,6.835])for(const x of [3.737,4.644]){
    b(lowerStairs,steel,x,2.536,z,.041,.927,.043);
    b(lowerStairs,shale,x,1.961,z,.151,.239,.088);
    for(const y of [2.523,2.978])pipe(lowerStairs,steel,[3.733,y,z],[4.695,y,z],.024,10);
  }
  b(lowerStairs,shale,4.628,1.002,4.973,.087,2.007,.086);
  for(const x of [.882,1.829,2.775,3.726,4.654])b(upperStairs,steel,x,.442,4.932,.04,.899,.041);
  for(const y of [.397,.887])pipe(upperStairs,steel,[.873,y,4.932],[4.713,y,4.932],.026,10);
  b(upperStairs,epoxy,.883,.438,5.916,.041,.884,.04);
  for(const y of [.397,.887])pipe(upperStairs,steel,[.878,y,4.932],[.878,y,5.922],.024,10);
  // The control-room plan (art department 172) shows two square columns set
  // back from the window. Adapt their pitch to the abbreviated workstation bay.
  for(const s of sides){
    const post=group(control,s*2.648,0,3.232);
    b(post,cement,0,1.962,0,.287,3.924,.306,.009);
    for(const y of [.158,3.806]){
      b(post,shale,0,y,0,.342,.178,.351,.008);
      for(const k of sides)b(post,steel,0,y+k*.083,0,.355,.019,.361);
    }
    for(const k of sides)b(post,epoxy,k*.127,1.979,-.153,.038,3.576,.022);
    pipe(post,graphite,[s*.172,.195,0],[s*.172,3.718,0],.021,10);
    for(const y of [.491,2.864])b(post,shale,s*.164,y,0,.092,.032,.069);
    if(s<0){
      b(post,steel,.17,1.371,-.051,.065,.216,.12,.005);
      b(post,cabinet,.207,1.37,-.051,.014,.194,.113);
      b(post,coal,.218,1.395,-.051,.016,.06,.044);
    }
  }
  // The tracking display sits on standoffs in front of the back wall. Pale
  // coordinate lines and thin red status segments evoke the transparent plotter.
  const screen=group(control,2.246,1.736,4.576,pi);
  for(const s of sides){
    b(screen,steel,0,s*.799,.104,3.015,.046,.054);
    b(screen,steel,s*1.471,0,.104,.046,1.626,.054);
    for(const y of [-.657,.672])b(screen,epoxy,s*1.42,y,-.091,.067,.089,.314);
  }
  // Separate plotting glass and a fine opaque ink layer. Circular graduations
  // sit in front of the schematic map so the two shift under oblique viewing.
  const board=group(screen,0,0,.165);
  const plateGlass=new Mesh(geom([-1.439,-.755,0,1.439,-.755,0,1.439,.755,0,-1.439,.755,0],
    [0,0,1,0,0,1,0,0,1,0,0,1],[0,0,1,0,1,1,0,1],[0,1,2,0,2,3]),glass);
  plateGlass.userData.pane=true;plateGlass.userData.oblique=true;board.add(plateGlass);
  for(const s of sides){
    b(board,steel,0,s*.758,-.033,2.911,.022,.111);
    b(board,steel,s*1.448,0,-.033,.026,1.534,.111);
    for(const y of [-.699,.699])bolt(board,s*1.403,y,.002,.014);
  }
  b(board,coal,0,0,.009,.033,1.518,.023);
  b(board,steel,0,0,.022,.007,1.517,.007);
  {
    const P=[],T=[],U=[],I=[];
    function hairline(x,y,a,d,w=.0065){
      const f=.5*w/Math.hypot(a-x,d-y),hx=(d-y)*f,hy=(x-a)*f,q=P.length/3;
      P.push(x+hx,y+hy,.004,a+hx,d+hy,.004,a-hx,d-hy,.004,x-hx,y-hy,.004);
      for(let j=0;j<4;j++){T.push(0,0,1);U.push(0,0)}
      I.push(q,q+1,q+2,q,q+2,q+3);
    }
    for(const r of [.127,.267,.406,.543,.675]){
      for(let i=0;i<72;i++){
        const a=i*pi/36,d=a+pi/36;
        hairline(r*Math.cos(a),r*Math.sin(a),r*Math.cos(d),r*Math.sin(d),.0063);
      }
    }
    for(let i=0;i<120;i++){
      const a=i*pi/60,x=Math.cos(a),y=Math.sin(a);
      const start=i%5?.654:.629;
      hairline(x*start,y*start,x*.688,y*.688,.005);
      if(i%10===0){
        const q=Math.min(1.43/Math.abs(x),.748/Math.abs(y));
        hairline(x*.093,y*.093,x*q,y*q);
      }
    }
    for(let i=-4;i<=4;i++)hairline(i*.31,-.745,i*.31,.745,.0059);
    for(let j=-2;j<=2;j++)hairline(-1.431,j*.27,1.431,j*.27,.0059);
    for(const [X,Y,scale] of [[-.992,.286,.93],[.935,.415,.72]]){
      for(const r of [.095,.161,.255,.331]){
        for(let i=0;i<48;i++){
          const a=i*pi/24,d=a+pi/24;
          hairline(X+scale*r*Math.cos(a),Y+scale*r*Math.sin(a),X+scale*r*Math.cos(d),Y+scale*r*Math.sin(d),.0042)
        }
      }
      hairline(X-.393,Y,X+.393,Y,.003);
      hairline(X,Y-.434,X,Y+.295,.003)
    }
    board.add(new Mesh(geom(P,T,U,I),mat(0xbabbb4,.02,.57,0xa0c9d1,.285)));
    for(let j=0;j<19;j++){
      const x=-1.24+(j*17%19)*.132,y=.526*Math.sin(j*23.4);
      b(board,j%6?controlEnamel:fire,x,y,.0045,.022,.005,.001);
      b(board,j%6?controlEnamel:fire,x,y,.0045,.004,.021,.001)
    }

  }
  const defcon=group(control,-3.048,2.642,4.508,pi);
  b(defcon,steel,0,.543,-.049,.098,1.465,.132);
  b(defcon,graphite,0,0,.062,.506,.622,.152,.018);
  b(defcon,alertLevel,0,0,.142,.438,.554,.014);
  for(const k of sides)b(defcon,steel,k*.242,0,.131,.021,.612,.059);
  for(const [x,type] of [[-3.048,2],[-2.385,1]])rack(control,x,4.483,type);
  // A low trolley outside the rack line, carrying a tube monitor and binders.
  const trolley=group(control,-3.446,0,3.457,pi*.571);
  const repeater=group(trolley,0,1.277,0);
  displayTube(repeater,trace.material,ivoryPlastic);
  for(const y of [.17,.617,1.023]){
    b(trolley,steel,0,y,0,.546,.034,.543,.0014);
    for(const s of sides){
      b(trolley,shale,0,y+.016,s*.269,.502,.029,.005,.001);
      b(trolley,graphite,s*.268,y+.016,0,.006,.029,.471,.001)
    }
  }
  b(trolley,ivoryPlastic,0,1.071,-.03,.389,.059,.296,.003);
  b(trolley,graphite,0,1.103,-.022,.376,.006,.267,.001);
  for(const s of sides)for(const k of sides){
    const x=s*.252,z=k*.248;
    b(trolley,steel,s*.263,.597,k*.257,.028,1,.028,.0014);
    b(trolley,coal,s*.263,1.098,k*.257,.027,.006,.027,.001);
    for(const y of [.17,.617,1.023])bolt(trolley,s*.263,y,k>0?.271:-.276,.007,steelFace);
    b(trolley,shale,x,.131,z,.056,.049,.048,.001);
    pipe(trolley,steel,[x,.077,z],[x,.116,z],.017,10);
    const fork=group(trolley,x,.0055,z,.36*s*k);
    pipe(fork,rubber,[-.011,.041,.018],[.011,.041,.018],.041,16);
    for(const a of sides){
      pipe(fork,greyButton,[a*.011,.041,.018],[a*.013,.041,.018],.027,12);
      b(fork,steel,a*.017,.066,.01,.004,.064,.023,.001).rotation.x=-.338;
    }
    pipe(fork,silver,[-.021,.041,.018],[.021,.041,.018],.007,8);
    b(fork,steel,0,.094,.001,.038,.007,.023)
  }
  operatorLead(trolley,steel,[[-.267,.994,-.19],[-.325,.994,-.19],[-.325,.994,.19],[-.267,.994,.19]],.011,9);
  pipe(trolley,rubber,[-.325,.994,-.117],[-.325,.994,.117],.013,10);
  operatorLead(trolley,rubber,[[.031,1.215,-.332],[.093,1.134,-.364],[.218,1.019,-.339],
    [.269,.924,-.272],[.269,.49,-.277],[.219,.364,-.266],[.172,.243,-.195],[.15,.22,-.157]],.005,7);
  b(trolley,graphite,.151,.208,-.124,.068,.047,.09,.003);
  const manuals=card(768,384,g=>{
    for(let i=0;i<6;i++){
      const l=i*128;
      g.fillStyle='#e1ddd2';g.fillRect(l,0,128,384);
      g.fillStyle='#394345';g.fillRect(l+8,12,112,84);
      ink(g,'B'+(i+1),l+64,56,52,'#e1ddd2',92);
      ink(g,['LINK','TEST','COMMS','UPS','SCOPE','GATE'][i],l+64,152,26,'#2c3031',107);
      ink(g,'28 / '+(11+i),l+64,208,23,'#2c3031',96);
      for(let j=0;j<3;j++)g.fillRect(l+14,252+j*33,100,2)
    }
  }).material;manuals.userData.kind=26;
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.064,cover=[naval,graphite,fire,cabinet][i%4];
    b(trolley,cover,x,.802,.154,.061,.335,.008,.001);
    for(const s of sides)b(trolley,cover,x+s*.029,.802,.034,.003,.335,.247);
    for(let j=0;j<4;j++)b(trolley,chalk,x+(j-1.5)*.013,.799+.00091*((j+2*i)%3),.032,.01245,.316,.226+(i+j)%3*.001);
    b(trolley,coal,x,.837,.158,.046,.117,.002);
    const u=i/6+.004,v=(i+1)/6-.004;
    trolley.add(new Mesh(geom([x-.021,.781,.1595,x+.021,.781,.1595,x+.021,.893,.1595,x-.021,.893,.1595],
      [0,0,1,0,0,1,0,0,1,0,0,1],[u,.014,v,.014,v,.986,u,.986],[0,1,2,0,2,3]),manuals));
    pipe(trolley,steel,[x,.703,.156],[x,.703,.16],.012,10);
    pipe(trolley,shade,[x,.703,.159],[x,.703,.161],.009,10)
  }
  function suspension(frame,back){
    // Yoke plates and a loop of slack for tilt adjustment. The left saddle
    // carries the shielded cable up to the gland on the ceiling bracket.
    const h=back?1.335:1.352;
    b(frame,steel,0,h,-.064,.617,.033,.18,.005);
    for(const k of sides){
      b(frame,shale,k*.251,h-.019,-.063,.093,.052,.098,.006);
      b(frame,steel,k*.245,.088,-.064,.045,.187,.124,.006);
      for(const y of [.196,h-.096])pipe(frame,slateSleeve,[k*.249,y,-.066],[k*.249,y+.031,-.066],.032,8);
      pipe(frame,shale,[k*.276,.01,-.062],[k*.291,.01,-.062],.029,8);
      pipe(frame,silver,[k*.29,.01,-.062],[k*.301,.01,-.062],.018,6);
    }
    b(frame,coal,-.129,-.078,-.349,.067,.053,.038,.004);
    cable(frame,rubber,[[-.129,-.079,-.364],[-.186,-.094,-.397],[-.26,-.086,-.365],[-.302,-.058,-.249],[-.287,.017,-.167],[-.276,.19,-.107],[-.277,h-.036,-.083]],.009,7);
    for(const y of [.236,.805,h-.141])b(frame,steel,-.269,y,-.079,.062,.015,.077);
  }
  const slateSleeve=mat(0x505957,.52,.33);
  for(const s of sides){
    // Hung monitors turn toward the operators, away from the ramp.
    const overhead=group(control,s*1.863,2.547,.822,-s*.228);
    suspension(overhead,false);
    for(const k of sides){
      pipe(overhead,steel,[k*.246,.079,-.067],[k*.246,1.366,-.067],.024,8);
      pipe(overhead,graphite,[k*.19,.01,-.062],[k*.285,.01,-.062],.054,9);
    }
    const display=group(overhead);display.rotation.x=.248;
    displayTube(display,typeof opsScreen==='function'?opsScreen(scene,s>0?'carrier':'energy'):s>0?lcd.material:trace.material,ivoryPlastic);
    cable(overhead,rubber,[[.064,-.07,-.326],[.135,.138,-.385],[.208,.258,-.207],[.242,.421,-.071],[.242,1.363,-.071]],.012);
  }
  // Three small secondary displays hang over the access aisle, below the
  // cross member. A high mounting line preserves the view of the stair below.
  for(const x of [-1.056,-.119,.814]){
    const frame=group(control,x,2.563,3.713,pi+x*.199);
    suspension(frame,true);
    for(const k of sides){
      pipe(frame,epoxy,[k*.252,.01,-.062],[k*.252,1.365,-.062],.017,8);
      pipe(frame,steel,[k*.208,0,-.056],[k*.274,0,-.056],.043,10);
    }
    const display=group(frame);display.rotation.x=.227;
    displayTube(display,typeof opsScreen==='function'?opsScreen(scene,x>0?'drive':x<-.8?'security':'carrier'):x>0?trace.material:x<-.8?lcd.material:shade,ivoryPlastic);
    cable(frame,rubber,[[-.067,.096,-.275],[-.186,.163,-.293],[-.227,.374,-.098],[-.23,1.357,-.09]],.008,6);
  }
  // Three cream rack bays face the operator's right in the control-room
  // photo. One at the far end has its own cantilevered keyboard and handset.
  const west=group(control,-4.271,0,4.418,-pi/2);
  for(const [x,type] of [[-.988,2],[-.317,0],[.354,1],[1.028,2]])rack(west,x,0,type);
  const channel=group(control,-4.61,0,4.682,pi/2);
  b(channel,epoxy,0,2.711,.083,3.124,.124,.197);
  b(channel,steelFace,0,2.711,.183,3.113,.104,.007);
  for(let i=0;i<6;i++)for(const s of sides)bolt(channel,-1.505+i*.602,2.711+s*.037,.187,.005,graphite);
  propLabel46(channel,'cable',.32,2.711,.187,.201,.049);
  for(const x of [-1.189,-.558,.138,.839,1.278]){
    pipe(channel,steel,[x,2.338,.101],[x,3.928,.101],.029,9);
    for(const y of [2.841,3.682])pipe(channel,shale,[x,y,.101],[x,y+.062,.101],.038,10);
  }
  for(const x of [-.411,1.007]){
    b(channel,shale,x,2.541,.475,.428,.369,.315,.019);
    b(channel,silver,x,2.541,.649,.379,.337,.033);
    b(channel,steel,x,2.547,.667,.323,.292,.008);
    b(channel,shade,x,2.542,.673,.286,.229,.009);
    for(let i=0;i<11;i++)b(channel,graphite,x-.127+i*.0254,2.542,.681,.016,.234,.021).rotation.y=.34;
    for(const s of sides){
      b(channel,steel,x+s*.125,2.538,.287,.03,.067,.257);
      for(const k of sides)bolt(channel,x+s*.173,2.54+k*.149,.666,.006,graphite);
      pipe(channel,steel,[x+s*.119,2.724,.476],[x+s*.119,2.764,.476],.023,10);
      operatorLead(channel,rubber,[[x+s*.119,2.759,.476],[x+s*.119,2.809,.476],
        [x+s*.119,2.823,.313],[x+s*.119,2.774,.237],[x+s*.119,2.734,.157]],.012);
    }
    propLabel46(channel,'air',x,2.689,.672,.193,.026);
  }
  const station=group(control,-2.385,-.292,4.122,pi);
  b(station,cabinet,0,1.213,.123,.593,.069,.286,.008);
  b(station,shale,0,1.248,.135,.568,.015,.235);
  const kbd=group(station,0,1.253,.076);
  kbd.rotation.x=-pi/2;
  keyboard(kbd,-.179,0,0,.0223,.024,.019,.021,.012,17,5);
  // Hinged operator shelf, two pinned stays and a recessed pull.
  for(const s of sides){
    const X=s*.263;
    b(station,steel,X,1.131,-.021,.026,.188,.069,.001);
    pipe(station,steelFace,[X-.029,1.199,.015],[X+.029,1.199,.015],.014,12);
    pipe(station,steel,[X,1.048,.013],[X,1.177,.194],.008,8);
    b(station,graphite,X,1.174,.194,.023,.029,.035,.002);
    for(const [Y,Z] of [[1.048,.013],[1.17,.193]])pipe(station,silver,[X-.016,Y,Z],[X+.016,Y,Z],.009,8);
    b(station,cabinet,s*.199,1.259,.125,.007,.012,.149);
    for(let j=0;j<4;j++)b(station,j===2?fire:greyButton,s*.23,1.263,.08+j*.025,.034,.014,.021,.001);
    b(station,graphite,s*.07,1.21,.273,.013,.012,.033);
  }
  b(station,graphite,0,1.21,.29,.151,.012,.013,.001);
  propLabel46(station,'latch',0,1.217,.2666,.117,.023);
  // Hook switch and vertical G-style receiver. The grip section bows
  // out to leave finger clearance, the screw caps face into the cradle.
  const hook=group(control,-2.108,1.662,4.138,pi);
  b(hook,graphite,0,0,-.013,.079,.336,.029,.004);
  b(hook,steel,0,0,.002,.071,.32,.003);
  const grip=group(hook);grip.rotation.x=-pi/2;
  equipmentLoft(grip,blackKnurl,[[-.142,.042,.018,.008,-.064],[-.116,.053,.041,.013,-.064],
    [-.078,.034,.032,.009,-.082],[0,.033,.031,.009,-.086],[.078,.034,.032,.009,-.082],
    [.116,.053,.041,.013,-.064],[.142,.042,.018,.008,-.064]],3);
  for(const s of sides){
    const Y=s*.117;
    b(hook,graphite,0,Y,.009,.069,.056,.013,.004);
    for(const k of sides)b(hook,steel,k*.033,Y,.025,.009,.028,.039,.002);
    const cup=group(hook,0,Y,.016);
    cup.rotation.x=-s*.18;
    equipmentLoft(cup,blackKnurl,[[0,.054,.054,.026],[.008,.065,.065,.032],
      [.022,.064,.064,.0315],[.029,.058,.058,.028],[.053,.06,.06,.029],
      [.066,.049,.049,.024],[.073,.027,.027,.013]],5);
    pipe(cup,coal,[0,0,.02],[0,0,.024],.033,20);
    pipe(cup,blackKnurl,[0,0,.071],[0,0,.0734],.014,16);
  }
  pipe(hook,graphite,[0,-.135,.059],[0,-.167,.059],.007,10);
  b(hook,graphite,.057,-.132,-.001,.023,.031,.028,.002);
  const lead=[[0,-.165,.059],[0,-.179,.059],[0,-.186,.057]];
  for(let i=0;i<=152;i++){
    const u=i/152,a=pi*u,amplitude=.008*Math.min(1,i*.12,(152-i)*.12);
    lead.push([.0285*(1-Math.cos(a))+amplitude*Math.cos(a)*Math.sin(30*a),
      -.193-.143*Math.sin(a)-amplitude*Math.sin(a)*Math.sin(30*a),.055-.033*u+amplitude*Math.cos(30*a)]);
  }
  lead.push([.057,-.176,.021],[.057,-.149,.013],[.057,-.137,.009]);
  operatorLead(hook,rubber,lead,.0025,5,false);
  // Raised stool, with a circular foot loop on the gas lift.
  const stool=group(control,-2.035,.0055,3.655,-.31);
  chairBase(stool,-.31,false);
  pipe(stool,steel,[0,.348,0],[0,.743,0],.029,14);
  pipe(stool,chairABS,[0,.229,0],[0,.437,0],.04,14);
  pipe(stool,graphite,[0,.419,0],[0,.476,0],.051,16);
  pipe(stool,silver,[0,.475,0],[0,.483,0],.036,16);
  pipe(stool,graphite,[.048,.448,0],[.079,.448,0],.014,10);
  pipe(stool,coal,[.065,.448,0],[.084,.448,0],.028,12);
  for(let i=0;i<5;i++){
    const leg=group(stool,0,.43,0,i*2*pi/5);
    pipe(leg,steel,[0,.015,.045],[0,.031,.236],.01,8);
    pipe(leg,shale,[0,.03,.212],[0,.031,.23],.013,8)
  }
  const foot=Array.from({length:41},(_,j)=>[.237*Math.cos(j*pi/20),.46,.237*Math.sin(j*pi/20)]);
  operatorLead(stool,silver,foot,.014,9,false);
  b(stool,graphite,0,.722,.005,.27,.055,.269,.002);
  b(stool,chairABS,0,.745,0,.401,.026,.376,.011);
  pipe(stool,steel,[.121,.714,-.023],[.219,.695,-.063],.007,9);
  b(stool,rubber,.217,.695,-.075,.03,.021,.063,.004);
  const seat46=group(stool);seat46.rotation.x=-pi/2;
  chairLoft(seat46,rubber,[[.744,.39,.39,.059],[.751,.426,.418,.072],[.769,.443,.433,.076],
    [.809,.449,.434,.084],[.822,.441,.427,.08],[.841,.418,.401,.071],[.854,.359,.345,.068],
    [.855,.211,.218,.048],[.847,.017,.017,.005]],5);
  b(stool,rubber,0,.843,0,.067,.004,.067);
  // Piping follows the bulge of the vinyl at eye height from the aisle.
  chairLoft(seat46,shale,[[.797,.447,.434,.084],[.798,.452,.437,.084],[.801,.452,.437,.084],[.802,.448,.434,.084]],5);
  b(stool,shale,0,.941,.217,.081,.389,.037,.002);
  b(stool,chairABS,0,1.091,.249,.125,.211,.033,.004).rotation.x=.142;
  b(stool,coal,0,1.179,.227,.391,.417,.093,.027).rotation.x=.142;
  b(stool,rubber,0,1.164,.183,.377,.386,.034,.016).rotation.x=.142;
  for(const s of sides)bolt(stool,.044*s,1.059,.263,.0045,steelFace);
  // The straight run crosses behind two stacks of video repeaters and a
  // narrow crew table. These side bays sit beyond the operator's columns.
  for(const s of sides){
    const stack=group(control,-.208+s*.291,0,4.421,pi);
    b(stack,controlEnamel,0,.927,.019,.563,1.775,.519,.002);
    b(stack,graphite,0,.023,.012,.531,.036,.483,.001);
    for(const k of sides){
      b(stack,cabinet,k*.261,.919,.286,.039,1.739,.027,.0013);
      b(stack,steel,k*.238,.919,.301,.009,1.739,.008);
      for(const y of [.111,.506,.953,1.321,1.74]){
        b(stack,graphite,k*.259,y,.301,.038,.037,.004,.001);
        bolt(stack,k*.259,y,.303,.006,steelFace)
      }
      for(const y of [.539,1.162]){
        b(stack,shale,k*.217,y,.304,.028,.342,.038,.002);
        for(const t of sides){
          b(stack,steel,k*.214,y+t*.114,.327,.046,.034,.011,.001);
          bolt(stack,k*.221,y+t*.114,.332,.0045,steelFace)
        }
      }
    }
    for(const y of [.539,1.162]){
      const crt=group(stack,0,y,.289);
      displayTube(crt,typeof opsScreen==='function'?opsScreen(scene,s>0?(y<1?'dial':'drive'):(y<1?'carrier':'energy')):(s>0)===(y<1)?lcd.material:trace.material,shale);
      rackPanel(stack,y-.346,.295,5);rackPanel(stack,y-.257,.295,3);
      for(const k of sides)b(stack,steel,k*.212,y-.295,.303,.019,.113,.029);
    }
    for(let i=0;i<3;i++)rackPanel(stack,1.462+i*.089,.299,(i+2)%8);
    b(stack,shale,0,.077,.275,.522,.08,.019);
    for(let i=0;i<4;i++)b(stack,i===1?green:chalk,-.119+.067*i,.175,.224+.055,.038,.018,.028);
  }
  // Common crockery tooling. Closed foot and an inward-rolled lip above the
  // 4 mm wall. The two vessels on the trolley use only the simpler profile.
  const glaze=mat(0xe6e5db,.014,.238);glaze.userData.kind=27;
  const blueGlaze=mat(0x24475b,.014,.219);blueGlaze.userData.kind=27;
  const teaBrown=mat(0x2a1812,.01,.183),bisque=mat(0xb9a692,.001,.786);
  function drinkCup(p,x,y,z,yaw,m,full=true) {
    const cup=group(p,x,y,z,yaw),n=full?40:18;
    if(m===glaze&&full)cup.userData.product='cup';
    turned(cup,m,0,0,(full?[
      [3,.4],[3,29],[2.5,31],[.32,32],[.32,35],[2.8,36],[4,39.7],[5.7,41.6],
      [7.6,42.4],[13,42.9],[95,44.1],[107,44.45],[108.7,44.12],[109.6,43.32],
      [110,42.3],[109.6,41.2],[108.8,40.5],[107.6,40.23],[95,40.28],[17,39],
      [13,38.3],[11,36.8],[10,32],[10,.4]
    ]:[[1,1],[1,36],[4,40],[9,42],[107,44],[109,42],[107,40],[10,38],[10,1]])
      .map(([h,r])=>[h*.001,r*.001]),n);
    pipe(cup,m,[0,.003,0],[0,.01,0],.001,8);
    turned(cup,bisque,0,0,[[.001,.0315],[0,.032],[0,.035],[.001,.0355]],n);
    if(full){
      // The meniscus rises slightly at the ceramic wall.
      pipe(cup,teaBrown,[0,.079,0],[0,.081,0],.03988,n);
      turned(cup,teaBrown,0,0,[[.0818,.0403],[.081,.03955],[.081,.03884]],n);
      turned(cup,graphite,0,0,[[.093,.04421],[.0946,.04428]],n);
      turned(cup,m===glaze?bisque:chalk,0,0,[[.0964,.04421],[.0972,.04423]],n);
    }
    // A flared oval strap. Tangent follows the C-curve. Width blends into
    // both slip-joints so the ends merge naturally with the vessel wall.
    const P=[],T=[],U=[],I=[],k=full?12:7;
    const arc=[[40,87,1.53],[45,87.6,1.33],[49,89,1.05],[56,91,1],
      [64,91.46,1],[70,89.58,1],[74,85.8,1],[75.9,81,1],[76,73.2,1],
      [73.6,64,1],[69.5,55.6,1],[63,47,1],[56,40,1],[49,34,1.03],[45,31.8,1.26],[39,30,1.58]];
    const curve=[];
    for(let i=0;i<arc.length-1;i++){
      const a=arc[Math.max(i-1,0)],b=arc[i],c=arc[i+1],d=arc[Math.min(i+2,arc.length-1)];
      curve.push(b);
      if(full)curve.push(b.map((v,j)=>(9*v+9*c[j]-a[j]-d[j])*.0625))
    }
    curve.push(arc[arc.length-1]);
    for(let i=0;i<curve.length;i++){
      const [x,y,w]=curve[i],a=curve[Math.max(0,i-1)],e=curve[Math.min(curve.length-1,i+1)];
      const norm=unit([a[1]-e[1],e[0]-a[0],0]);
      for(let j=0;j<k;j++){
        const f=j*2*pi/k,c=Math.cos(f),s=Math.sin(f),off=c*4.05*w;
        P.push((x+norm[0]*off)*.001,(y+norm[1]*off)*.001,s*.00725*w);
        T.push(...unit([norm[0]*c,norm[1]*c,s*.56]));U.push(j/k,i/(curve.length-1));
        const l=i*k+j,r=i*k+(j+1)%k;
        if(i)I.push(l-k,r-k,r,l-k,r,l)
      }
    }
    cup.add(new Mesh(geom(P,T,U,I),m));
  }
  const tea=group(control,-1.267,0,4.207,pi);
  b(tea,epoxy,0,.841,0,.771,.079,.683,.002);
  b(tea,steel,0,.872,0,.773,.009,.685,.001);
  for(const s of sides)for(const k of sides){
    b(tea,steel,s*.322,.411,k*.287,.039,.823,.041,.001);
    b(tea,rubber,s*.322,.009,k*.287,.044,.018,.046,.001);
    pipe(tea,silver,[s*.322,.777,k*.306],[s*.322,.777,k*.31],.005,6)
  }
  b(tea,steel,0,.133,0,.648,.031,.562);
  b(tea,shale,.103,.341,-.061,.367,.391,.349,.003);
  b(tea,epoxy,.103,.343,.119,.351,.354,.022,.002);
  b(tea,graphite,.103,.401,.136,.207,.046,.013);
  b(tea,steel,.103,.407,.144,.186,.018,.009,.001);
  for(const s of sides)b(tea,silver,.103+s*.087,.397,.149,.008,.037,.021,.001);
  const urn=group(tea,-.156,.8805,-.083);
  turned(urn,silver,0,0,[[.035,.112],[.052,.119],[.058,.119],[.062,.116],[.066,.118],[.341,.118],[.346,.121],[.35,.121],[.351,.114]],28);
  pipe(urn,graphite,[0,0,0],[0,.039,0],.115,24);
  turned(urn,graphite,0,0,[[.351,.115],[.353,.123],[.36,.123],[.37,.115],[.386,.079],[.389,.031],[.389,.001]],24);
  pipe(urn,shale,[0,.387,0],[0,.407,0],.019,16);
  pipe(urn,coal,[0,.402,0],[0,.418,0],.033,16);
  for(const s of sides){
    b(urn,steel,s*.115,.302,0,.021,.063,.071,.003);
    for(const t of sides)b(urn,coal,s*.137,.319,t*.03,.042,.022,.016,.004);
    b(urn,rubber,s*.158,.319,0,.021,.023,.084,.005);
    pipe(urn,silver,[s*.123,.292,0],[s*.13,.292,0],.006,6)
  }
  pipe(urn,steel,[0,.112,.112],[0,.112,.144],.019,12);
  pipe(urn,coal,[0,.112,.136],[0,.112,.174],.0145,12);
  pipe(urn,coal,[0,.088,.165],[0,.139,.165],.012,10);
  pipe(urn,silver,[0,.08,.165],[0,.091,.165],.008,10);
  b(urn,graphite,0,.149,.169,.035,.037,.013,.003).rotation.x=.38;
  b(urn,rubber,0,.028,.115,.041,.019,.01,.001);
  b(urn,fire,.005,.028,.122,.021,.012,.008,.001).rotation.y=.24;
  operatorLead(urn,rubber,[[-.067,.023,-.082],[-.07,.008,-.141],[-.032,.004,-.196],[.072,.004,-.228],[.147,.004,-.284],[.142,-.12,-.292],[.115,-.34,-.277],[.003,-.45,-.273]],.004,7);
  drinkCup(tea,.05,.8805,.123,pi,glaze,false);
  drinkCup(tea,.208,.8805,.123,.27,blueGlaze,false);
  const extinguisher=group(control,.548,0,4.601,pi);
  // Two offset Z-clips bolt to the steel jamb instead of hanging in air.
  for(const y of [.5,1.08]){
    b(extinguisher,graphite,-.034,y,-.084,.092,.008,.102,.001);
    b(extinguisher,steel,-.034,y+.031,-.132,.092,.066,.007,.001);
    for(const k of sides)pipe(extinguisher,silver,[-.034+k*.026,y+.042,-.13],[-.034+k*.026,y+.042,-.125],.007,6)
  }
  {
    const p=extinguisher;
    b(p,graphite,0,.813,-.017,.142,.625,.04,.003);
    for(const s of sides){
      b(p,steel,s*.054,.415,.04,.028,.016,.149,.0015);
      b(p,shale,s*.076,.824,.028,.019,.443,.061,.001);
      pipe(p,silver,[s*.05,1.067,.002],[s*.05,1.067,.01],.008,8)
    }
    turned(p,fire,0,.107,[[.419,.01],[.419,.086],[.421,.097],[.429,.104],[.444,.106],[.461,.106],[.465,.104],[.472,.105],[1.022,.105],[1.046,.102],[1.064,.095],[1.083,.078],[1.098,.05],[1.107,.043],[1.112,.043],[1.112,.011]],28);
    pipe(p,coal,[0,.411,.107],[0,.423,.107],.1,24);
    for(const y of [.515,.946])turned(p,steel,0,.107,[[y,.105],[y+.001,.1065],[y+.018,.1065],[y+.019,.105]],28);
    pipe(p,brass,[0,1.109,.107],[0,1.133,.107],.039,8);
    pipe(p,steel,[0,1.13,.107],[0,1.19,.107],.027,12);
    pipe(p,brass,[0,1.163,.118],[0,1.163,.158],.011,10);
    pipe(p,steel,[0,1.163,.152],[0,1.163,.166],.027,20);
    pipe(p,chalk,[0,1.163,.165],[0,1.163,.167],.023,20);
    for(let j=0;j<17;j++){
      const a=-2.2+4.4*j/16;
      b(p,j<4||j>12?fire:j>5&&j<11?greyGreen:coal,.018*Math.sin(a),1.163+.018*Math.cos(a),.1675,.0019,j%4?.0031:.005,.00054).rotation.z=-a
    }
    b(p,coal,.002,1.167,.168,.0016,.023,.001).rotation.z=-.32;
    pipe(p,brass,[0,1.163,.1677],[0,1.163,.169],.0032,10);
    b(p,shale,.046,1.201,.107,.146,.016,.037,.002).rotation.z=-.09;
    b(p,graphite,.055,1.229,.107,.157,.013,.031,.002).rotation.z=.113;
    for(const s of sides)b(p,shale,-.015,1.207,.107+s*.017,.028,.038,.006,.003);
    pipe(p,silver,[-.015,1.218,.084],[-.015,1.218,.13],.0053,10);
    pipe(p,brass,[.026,1.213,.089],[.026,1.213,.147],.003,8);
    const ring=group(p,.026,1.197,.147);ring.rotation.x=pi/2;
    turned(ring,silver,0,0,[[-.0018,.015],[0,.017],[.0018,.015],[0,.013],[-.0018,.015]],16);
    pipe(p,brass,[-.02,1.158,.107],[-.064,1.158,.107],.019,8);
    operatorLead(p,rubber,[[-.062,1.158,.107],[-.122,1.158,.107],[-.145,1.136,.122],[-.158,1.087,.133],[-.151,.754,.123],[-.143,.574,.128]],.0125,10);
    pipe(p,steel,[-.143,.59,.128],[-.143,.55,.128],.016,10);
    pipe(p,graphite,[-.143,.555,.128],[-.143,.471,.128],.02,12);
    b(p,shale,-.12,.525,.128,.045,.02,.026,.002);
    const wrap=card(384,576,g=>{
      g.fillStyle='#efe9dd';g.fillRect(0,0,384,576);
      g.fillStyle='#262627';g.fillRect(0,0,384,81);
      ink(g,'DRY CHEMICAL',192,41,40,'#ffffff',352);
      for(let j=0;j<3;j++){
        g.fillStyle=['#347258','#9e2925','#295598'][j];g.fillRect(13+122*j,99,114,106);
        ink(g,'ABC'[j],70+122*j,152,78,'#ffffff',94)
      }
      ['PULL SAFETY PIN','AIM AT BASE','SQUEEZE LEVER','SWEEP SIDE TO SIDE'].forEach((a,i)=>{
        const y=248+i*57;ink(g,String(i+1),31,y,30,'#922f21',38);
        ink(g,a,64,y,26,'#2d3234',289,'left');
        g.fillRect(18,y+28,348,2)
      });
      ink(g,'SIGNALS GROUP   /   28 - 3',192,493,23,'#373535',345);
      ink(g,'MAINTENANCE  LOG    08  /  99',192,540,19,'#373535',335)
    }).material;
    wrap.userData.kind=25;
    const P=[],T=[],U=[],I=[];
    for(let i=0;i<=14;i++){
      const a=i/14*1.72-.86,x=Math.sin(a),z=Math.cos(a),q=2*i;
      for(const j of [0,1]){
        P.push(x*.1061,.598+.27*j,.107+z*.1061);T.push(x,0,z);U.push(i/14,j)
      }
      if(i)I.push(q-2,q,q+1,q-2,q+1,q-1)
    }
    p.add(new Mesh(geom(P,T,U,I),wrap))
  }
  // Seamed cabinet tops, with a folded return on the operator side.
  // Leave the knee spaces open by staggering supports between the chairs.
  b(control,shale,0,.781,.902,6.192,.063,1.052,.0016);
  b(control,steel,0,.736,.902,6.134,.028,.896,.001);
  b(control,controlEnamel,0,.781,.386,6.123,.059,.058,.0014);
  b(control,controlEnamel,0,.795,1.429,6.19,.042,.005,.001);
  b(control,rubber,0,.773,1.429,6.19,.003,.004);
  b(control,graphite,0,.763,1.43,6.187,.014,.006,.001);
  b(control,silver,0,.753,1.428,6.182,.004,.009,.0007);
  // A folded trough, a second flange and saddles bridge the two rear
  // pedestals. The channel runs just below the five worktop inserts.
  b(control,steel,0,.657,.477,5.714,.006,.132,.0007);
  b(control,shale,0,.691,.413,5.712,.071,.004);
  b(control,steel,0,.669,.541,5.708,.026,.004);
  for(const z of [.429,.466,.501]){
    pipe(control,z===.466?shale:rubber,[-2.848,.674,z],[2.848,.674,z],.013,8)
  }
  for(const x of [-2.808,-2.16,-1.553,-.925,-.292,.292,.925,1.553,2.16,2.808]){
    b(control,graphite,x,.65,.477,.026,.009,.141);
    b(control,graphite,x,.69,.546,.026,.083,.007);
    b(control,steel,x,.726,.573,.026,.007,.062);
    bolt(control,x,.673,.549,.004,steelFace)
  }
  for(const x of [-2.4,-1.23,1.23,2.4]){
    const lo=group(control,x,0,.845,-x*.077);
    pipe(lo,graphite,[-.174,.713,-.234],[-.174,.723,-.234],.031,14);
    for(const k of sides){
      const o=-.174+k*.009;
      operatorLead(lo,rubber,[[o,.72,-.234],[o,.691,-.243],[o,.682,-.278],[o-.008,.676,-.337],[o-.059,.675,-.376]],.005,6)
    }
  }
  for(let i=0;i<5;i++){
    const x=(i-2)*1.237;
    b(control,deskTop,x,.8154,.902,1.235,.0072,1.052,.001);
    for(const s of sides)b(control,steel,x+s*.611,.8192,.997,.002,.001,.847)
  }
  for(const s of sides){
    for(const x of [.65,2.911]){
      b(control,controlEnamel,s*x,.379,.876,.321,.678,.743,.002);
      b(control,shale,s*x,.037,.876,.309,.016,.723,.001);
      for(const k of sides){
        const X=s*x+k*.129;
        for(const z of [.557,1.187]){
          pipe(control,rubber,[X,.0055,z],[X,.0165,z],.024,12);
          pipe(control,steel,[X,.0165,z],[X,.031,z],.009,8);
          pipe(control,graphite,[X,.021,z],[X,.028,z],.014,6);
        }
        b(control,steel,s*x+k*.165,.694,1.134,.014,.061,.099,.001);
        b(control,graphite,s*x+k*.194,.717,1.134,.049,.01,.099,.001);
        for(const z of [1.102,1.166]){
          pipe(control,silver,[s*x+k*.17,.686,z],[s*x+k*.174,.686,z],.006,6);
          pipe(control,silver,[s*x+k*.198,.707,z],[s*x+k*.198,.714,z],.006,6)
        }
      }
      b(control,steel,s*x,.72,.883,.314,.009,.705,.0008)
    }
    desktopUnit(control,s*1.835,1.019);
    b(control,graphite,s*1.835,.731,1.014,.476,.017,.513,.001);
    // White perimeter trim and the raised service rail of the set desks.
    b(control,controlEnamel,s*1.726,.829,.43,2.693,.024,.081,.002);
    b(control,greyButton,s*1.726,.842,.444,2.692,.004,.003);
    for(const x of [.482,1.815,2.995])b(control,shale,s*x,.831,.474,.034,.007,.004)
  }
  for(const x of [-2.4,-1.23,1.23,2.4])terminal(control,x,.845,-x*.077,Math.abs(x)<2);
  for(const [x,z,yaw] of [[-1.23,1.566,.19],[1.18,1.704,-.17],[2.42,1.697,-.58]])chair(control,x,z,yaw,false);
  // Shift-change remnants at actual desk height. Leave the centre sightline open.
  const paper=mat(0xdbdad2,.01,.84);paper.userData.kind=26;
  const file=mat(0x986539,.04,.68);
  const logSheet=card(512,704,g=>{
    g.fillStyle='#eeeada';g.fillRect(0,0,512,704);
    g.fillStyle='#27393a';g.fillRect(27,34,458,41);
    ink(g,'OPERATIONS    /    SHIFT   RECORD',43,56,22,'#efeede',382,'left');
    ink(g,'28',455,56,23,'#eeeada',34);
    for(let i=0;i<15;i++){
      const y=142+i*32;
      g.fillStyle='#707c78';g.fillRect(27,y,458,1.5);
      if(i<10)ink(g,(i<5?'0':'')+(5+i)+'00',72,y+16,16,'#3a525c',61)
    }
    for(const x of [27,110,374,485])g.fillRect(x,104,1,486);
    for(const [x,a] of [[72,'TIME'],[240,'DESCRIPTION'],[430,'INITIALS']])ink(g,a,x,124,16,'#37423f',95);
    ['AUX POWER   OK','COMMS   CHECK','RELAY   TEST','CHANNEL   B','LINK   01   /   ONLINE','CAMERA   CHECK','STANDBY','CLEAR','RECEIVER   A','WATCH   CHANGE'].forEach((a,i)=>{
      ink(g,a,123,159+i*32,15,'#2d4b68',236,'left');
      ink(g,i<6?'CG':'WH',427,158+i*32,18,'#2d4b68',45)
    });
    ink(g,'LEVEL   28       /       WATCH   OFFICE',29,631,16,'#49544f',335,'left');
    for(let i=0;i<41;i++)g.fillRect(354+i*3,615,1+i%2,27)
  },.005,.84).material;
  logSheet.userData.kind=26;
  function notes(x,z,yaw,stack) {
    const desk=group(control,x,.819,z,yaw);
    const rise=stack?.063:.015;
    b(desk,file,0,.00115,0,.252,.0023,.319,.0007);
    b(desk,file,-.124,rise*.5,0,.004,rise,.318,.001);
    for(let i=0,k=stack?7:4;i<k;i++){
      const gap=(rise-.0035)/k;
      b(desk,paper,-.001+i%3*.0006,.0023+(i+.5)*gap,.001*(i%2),.242,gap-.00015,.313-.0005*(i%3),.00019)
    }
    b(desk,file,0,rise,0,.252,.0022,.319,.0007);
    b(desk,bisque,-.115,rise+.0011,0,.001,.0002,.318);
    for(let i=0;i<3;i++)b(desk,paper,.005+i*.002,rise+.00134+i*.00048,-.005,.209,.00047,.297).rotation.y=-.036*i;
    const sheet=group(desk,.009,rise+.0029,-.005,-.072);
    // The top form is bent off the preceding sheets at the lower right.
    // The corner has two faces joined at the paper's actual cut thickness.
    const V=[],N=[],U=[],I=[],W=[],R=[],A=[],J=[];
    const xy=(u,v)=>{
      const t=Math.max(0,u*.68+v-.982);
      return [(u-.5)*.209,t*t*t*.033,(v-.5)*.297]
    };
    const f=[0,.18,.42,.6,.77,.89,.953,1],w=f.length;
    for(const v of f)for(const u of f){
      const t=Math.max(0,u*.68+v-.982),d=.099*t*t;
      const i=V.length/3,pt=xy(u,v);
      V.push(...pt);N.push(...unit([-.68*d/.209,1,-d/.297]));U.push(u,1-v);
      if(u&&v)I.push(i-w-1,i-1,i,i-w-1,i,i-w);
      W.push(pt[0],pt[1]-.00033,pt[2]);R.push(...unit([.68*d/.209,-1,d/.297]));A.push(u,1-v);
      if(u&&v)J.push(i-w-1,i,i-1,i-w-1,i-w,i)
    }
    for(let i=1;i<w;i++){
      const lo=f[i-1],hi=f[i];
      for(const [a,d,n] of [[xy(lo,1),xy(hi,1),[0,0,1]],[xy(1,hi),xy(1,lo),[1,0,0]]]){
        const k=W.length/3;
        for(const t of [a,d])for(const y of [-.00033,0]){W.push(t[0],t[1]+y,t[2]);R.push(...n);A.push(0,0)}
        J.push(k,k+2,k+3,k,k+3,k+1)
      }
    }
    sheet.add(new Mesh(geom(V,N,U,I),logSheet));sheet.add(new Mesh(geom(W,R,A,J),paper));
    const pen=group(desk,.03,rise+.0086,.026,.495);
    const barrel=group(pen);barrel.rotation.z=-pi/2;
    turned(barrel,naval,0,0,[[-.056,.0046],[-.054,.0052],[-.029,.0054],[.031,.0053],[.045,.0056],[.058,.0056],[.059,.0047]],12);
    turned(barrel,silver,0,0,[[-.068,.001],[-.065,.0019],[-.054,.0053],[-.053,.0054]],12);
    pipe(pen,coal,[-.069,0,0],[-.067,0,0],.00061,9);
    for(let i=0;i<5;i++){
      const x=-.051+i*.0033;
      pipe(pen,graphite,[x,0,0],[x+.0015,0,0],.00545,12)
    }
    pipe(pen,silver,[.057,0,0],[.062,0,0],.0057,14);
    pipe(pen,coal,[.062,0,0],[.066,0,0],.0032,10);
    b(pen,silver,.057,.006,0,.004,.004,.003,.00035);
    b(pen,silver,.039,.0075,0,.04,.0012,.0038,.00034).rotation.z=.023;
    pipe(pen,silver,[.021,.0063,-.0016],[.021,.0063,.0016],.0012,10)
  }
  notes(-.565,1.215,.082,false);
  notes(-1.765,.585,-.114,true);
  notes(1.829,.913,.211,false);
  drinkCup(control,-.455,.819,.586,.066,glaze);
  drinkCup(control,1.725,.819,.534,2.77,blueGlaze);
  // Broadcast set. Double spring strap seated firmly in a padded saddle.
  const set=group(control,.72,.819,.657,-.22);
  set.userData.product='headset';
  {
    const foam=mat(0x302e2e,.008,.631);foam.userData.kind=21;
    const shell=mat(0x424548,.024,.338);shell.userData.kind=20;
    pipe(set,graphite,[-.153,0,-.106],[-.153,.003,-.106],.021,18);
    pipe(set,shade,[-.153,.003,-.106],[-.153,.004,-.106],.016,18);
    b(set,graphite,0,.012,0,.174,.022,.113,.005);
    b(set,rubber,0,.001,0,.167,.002,.107,.0008);
    pipe(set,steel,[0,.022,0],[0,.318,0],.0096,14);
    pipe(set,coal,[0,.022,0],[0,.035,0],.017,16);
    pipe(set,silver,[0,.274,0],[0,.28,0],.011,16);
    b(set,rubber,0,.32,0,.068,.015,.062,.003);
    for(const z of [-.03,.03])b(set,graphite,0,.329,z,.064,.022,.005,.001);
    // Closed arcs with real thickness and radial end faces.
    function strap(m,a0,a1,w,r,thick,z,steps){
      const P=[],T=[],U=[],I=[];
      for(let j=0;j<=steps;j++){
        const a=a0+(a1-a0)*j/steps,x=Math.cos(a),y=Math.sin(a);
        for(let l=0;l<4;l++){
          const [k,v]=[[1,-1],[1,1],[-1,1],[-1,-1]][l],t=8*j+2*l;
          for(const [h,c] of [[k,v],[l%2?-k:k,l%2?v:-v]]){
            P.push(x*(.102+r+h*thick/2),.222+y*(.123+r+h*thick/2),z+c*w/2);
            T.push(...(l%2?[0,0,v]:unit([x*k,y*k*.83,0])));U.push(j/steps,h>0?1:0)
          }
          if(j)I.push(t-8,t,t+1,t-8,t+1,t-7)
        }
      }
      set.add(new Mesh(geom(P,T,U,I),m))
    }
    strap(foam,.53,pi-.53,.041,-.009,.013,0,26);
    strap(shell,.163,pi-.163,.045,0,.006,0,34);
    for(const s of sides){
      strap(coal,.225,pi-.225,.0025,.0039,.002,s*.0185,26);
      strap(graphite,.564,pi-.564,.002,.0008,.0016,s*.0225,25);
      const ear=group(set,0,.163,0,s*pi/2);
      for(const x of [-.011,.011]){
        b(ear,silver,x,.078,.099,.009,.048,.002,.0007);
        for(let k=0;k<4;k++)b(ear,shale,x,.079+k*.0034,.1002,.006,.001,.0004)
      }
      b(ear,shell,0,.096,.1,.049,.036,.014,.0025);
      b(ear,coal,0,.083,.1,.049,.004,.015,.0007);
      b(ear,shell,0,.062,.096,.048,.016,.012,.002);
      for(const k of sides){
        // A fork reaches down either side of the cup. Axle ends and screw
        // slots remain visible where the telescopic carriage swivels.
        operatorLead(ear,graphite,[[k*.018,.062,.096],[k*.051,.06,.096],[k*.058,.033,.096],[k*.058,0,.096]],.0048,8);
        pipe(ear,steel,[k*.048,0,.096],[k*.061,0,.096],.0078,12);
        pipe(ear,shell,[k*.06,0,.096],[k*.063,0,.096],.0058,12);
        b(ear,shade,k*.0632,0,.096,.00055,.001,.007).rotation.x=.67;
        pipe(ear,steel,[k*.017,.094,.106],[k*.017,.094,.108],.0025,10)
      }
      equipmentLoft(ear,shell,[[.076,.103,.112,.046],[.083,.105,.114,.048],[.096,.104,.113,.048],[.11,.095,.105,.043],[.116,.082,.093,.037],[.12,.059,.069,.028],[.12,.001,.001,.00045]],7);
      equipmentLoft(ear,coal,[[.083,.1054,.1145,.048],[.0845,.1054,.1145,.048]],7);
      equipmentLoft(ear,foam,[[.079,.092,.102,.041],[.074,.108,.118,.049],[.067,.109,.118,.049],[.061,.106,.114,.048],[.056,.099,.109,.046],[.054,.086,.099,.042],[.054,.07,.086,.034],[.057,.059,.074,.028],[.063,.052,.067,.025],[.078,.047,.065,.022]].reverse(),7);
      equipmentLoft(ear,rubber,[[.068,.1093,.1185,.049],[.069,.1102,.1191,.049],[.070,.1093,.1185,.049]],7);
      equipmentLoft(ear,shade,[[.075,.001,.001,.00045],[.075,.097,.107,.041],[.078,.098,.108,.042]],6);
      pipe(ear,steel,[0,0,.118],[0,0,.121],.021,24);
      pipe(ear,coal,[0,0,.121],[0,0,.123],.019,24);
      propLabel46(ear,'audio',0,.002,.1231,.033,.0082);
      if(s>0){
        pipe(ear,graphite,[-.019,-.02,.114],[-.019,-.02,.128],.012,18);
        pipe(ear,silver,[-.019,-.02,.128],[-.019,-.02,.13],.005,14);
        b(ear,shade,-.019,-.02,.1302,.007,.001,.0006).rotation.z=.34
      }
    }
    operatorLead(set,steel,[[.124,.143,.019],[.123,.133,.047],[.118,.113,.091],[.095,.092,.129],[.072,.087,.137]],.0033,10);
    pipe(set,rubber,[.124,.143,.019],[.123,.136,.039],.005,10);
    pipe(set,coal,[.079,.088,.134],[.093,.091,.13],.006,10);
    const mic=group(set,.063,.085,.139,-1.278);
    equipmentLoft(mic,foam,[[-.02,.006,.006,.0028],[-.018,.017,.017,.008],[-.012,.024,.024,.011],[.011,.025,.025,.012],[.018,.019,.019,.009],[.021,.009,.009,.004]],4);
    pipe(set,steel,[-.104,.124,.006],[-.109,.106,.009],.007,12);
    pipe(set,rubber,[-.109,.107,.009],[-.114,.088,.012],.0055,12);
    operatorLead(set,rubber,[[-.114,.088,.012],[-.117,.034,.023],[-.137,.005,.097],[-.176,.0033,.048],[-.19,.0033,-.064],[-.16,.007,-.103],[-.153,-.088,-.106]],.00325,9);
  }
  // 2500DM-type station set. Local coordinates in mm, zero on desk.
  // Keep the two separate shells, dial escutcheon and spring plungers on
  // one datum. The row on the metal face is a real opening for each cap.
  {
    const phone=group(control,-.714,.819,.766,.204);
    phone.userData.product='phone';phone.name='2500 / LINE 28-04';
    const red=mat(0xd43120,.019,.296),lip=mat(0xa02319,.016,.393),cordPVC=mat(0x9e251f,.02,.427),face=mat(0xa6a597,.305,.491);
    lip.userData.kind=20;cordPVC.userData.kind=20;
    const mm=p=>p.map(x=>x*.001);
    const part=(p,x=0,y=0,z=0)=>group(p,x*.001,y*.001,z*.001);
    const box=(p,m,x,y,z,w,h,d,r=0)=>b(p,m,...mm([x,y,z,w,h,d,r]));
    const rod=(p,m,a,c,r,n=16)=>pipe(p,m,mm(a),mm(c),r*.001,n);
    const loft=(p,m,rows,n=5)=>equipmentLoft(p,m,rows.map(mm),n);
    function surface(p,m){
      const P=[],T=[],U=[],I=[];
      function quad(a,b,c,d){
        const k=P.length/3,normal=unit(cross(sub3(b,a),sub3(d,a)));
        for(const v of [a,b,c,d]){P.push(...mm(v));T.push(...normal);U.push(v[0]*.001,v[1]*.001)}
        I.push(k,k+1,k+2,k,k+2,k+3)
      }
      return {quad,seal:()=>p.add(new Mesh(geom(P,T,U,I),m))}
    }
    const root=part(phone);root.rotation.x=-pi/2;
    for(const s of sides)for(const t of sides){
      const x=s*69,y=t*89;
      rod(root,rubber,[x,y,0],[x,y,4.4],10.7);
      rod(root,graphite,[x,y,4],[x,y,6],11.3);
      rod(root,steelFace,[x+12*s,y*.77,4.1],[x+12*s,y*.77,5.6],2.65,8)
    }
    // Drawn lower pan and its rubber perimeter gasket.
    loft(root,graphite,[[5,.2,.2,.08],[5,161,205,10],[6,166,209,11],[9,168,211,12],[11,168,211,12]],4);
    loft(root,lip,[[7.8,166,211,11],[8,174,217,12],[9.8,178,221,13],[15,179,222,13],[15.6,176,219,12]],5);
    loft(root,coal,[[15.2,175.8,218.8,12],[16.4,175.8,218.8,12]],3);
    loft(root,red,[[16,175,218,12],[16.5,179,222,13],[19,180,223,13],[36,178,219,12],[40,177,216,12],
      [43,175,212,11],[45,174,208,11],[49,173,170,11,17],[59,171,105,10,47],[66,169,76,10,58],[67,163,72,8,58],[67,.2,.2,.08,58]],6);
    // Straight pull enclosure follows the dial angle. The horizontal
    // rear ledge receives the earpieces, with space below both end caps.
    const slope=.398,deck=part(phone,0,75,37);
    deck.rotation.x=-pi/2+slope;
    loft(deck,red,[[-49,167,84,9,7],[-31,168,124,11,-6],[-8,167,142,10,-3],[-2,165,141,8],[.8,163,139,7],[2.2,160,136,6],
        [2.4,155,131,5],[2,153,129,4],[.4,151,127,4]],7);
    box(deck,coal,0,0,.32,153,129,.8,.39);
    const signs=card(512,768,g=>{
      const digits='123456789*0#';
      for(let i=0;i<12;i++){
        const x=i%3*168+84,y=Math.floor(i/3)*146+73;
        const used=[0,1,6,7,9].includes(i);
        g.fillStyle=used?'#c5c2ae':'#c3c0b1';g.fillRect(x-84,y-73,168,146);
        const a=['','ABC','DEF','GHI','JKL','MNO','PRS','TUV','WXY','','OPER',''][i];
        ink(g,digits[i],x,y+(a?-11:4),a?76:86,'#151616',107);
        if(a)ink(g,a,x,y+34,28,'#242527',119);
      }
      g.fillStyle='#efe7cb';g.fillRect(0,584,512,112);
      g.fillStyle='#615d52';g.fillRect(106,596,2,88);
      ink(g,'EXT',54,627,21,'#534f45',84);
      ink(g,'042',54,662,36,'#292822',84);
      ink(g,'( 719 )  555 - 0042',308,642,42,'#202322',368);
      g.fillStyle='#a6a598';g.fillRect(0,696,512,72);
      ink(g,'TOUCH   TONE',256,732,36,'#383835',389)
    },0,.44).material;
    function decal(p,x,y,z,w,h,u,v,c,d){
      const a=u/512,b=1-(v+d)/768,e=(u+c)/512,f=1-v/768;
      const mesh=new Mesh(geom(mm([-w/2,-h/2,0,w/2,-h/2,0,w/2,h/2,0,-w/2,h/2,0]),
        [0,0,1,0,0,1,0,0,1,0,0,1],[a,b,e,b,e,f,a,f],[0,1,2,0,2,3]),signs);
      mesh.position.set(...mm([x,y,z]));p.add(mesh)
    }
    // Panel made from folded lips round twelve sockets. Neither the grey
    // sheet nor the trim is coplanar with the bottom of a switch well.
    const plate=surface(deck,face);
    const tall=23.5;
    for(let i=0;i<12;i++){
      const col=i%3,row=Math.floor(i/3),x=(col-1)*25,y=43.25-row*tall;
      const rect=(w,h,z)=>[[-w,-h,z],[w,-h,z],[w,h,z],[-w,h,z]].map(([u,v,f])=>[x+u,y+v,f]);
      const bounds=rect(12.5,tall/2,1.55),outer=rect(10.3,9.85,1.55),inner=rect(9.78,9.33,1.06);
      for(let j=0;j<4;j++){
        const k=(j+1)%4;
        plate.quad(bounds[j],bounds[k],outer[k],outer[j]);
        plate.quad(outer[j],outer[k],inner[k],inner[j])
      }
      const key=part(deck,x,y,0);
      box(key,blackKnurl,0,0,.86,19.65,18.75,.41,.19);
      loft(key,greyButton,[[1,18.4,17.1,1.7],[5.7,17.8,16.3,1.4],[6.9,17.15,15.7,1.3],[7.3,15.95,14.4,.85],[7.3,.16,.16,.05]],3);
      decal(key,0,0,7.36,15.43,13.85,168*col+3,146*row+3,162,140)
    }
    plate.seal();
    for(const s of sides){
      box(deck,face,s*56.1,0,1.1,37.2,125,.9,.13);
      box(deck,lip,s*75.65,0,1.13,1.2,123,1.27,.41);
      // The clear trim clips sit entirely outside the card carrier.
      for(const y of [-54,54])box(deck,steelFace,s*74.5,y,1.92,1.52,6,.86,.27);
    }
    box(deck,face,0,58.75,1.1,75,7.5,.9,.12);
    box(deck,face,0,-50.75,1.1,75,23.5,.9,.12);
    box(deck,blackKnurl,0,-49.7,1.82,73.4,16.7,.74,.36);
    box(deck,steelFace,0,-49.7,2.1,71.9,15.6,.59,.22);
    decal(deck,0,-49.7,2.44,67,13.1,8,590,496,100);
    for(const s of sides)box(deck,silver,s*34.7,-49.7,2.55,2.42,14.2,.65,.25);
    decal(deck,56,-48,1.62,27,3.8,8,700,496,64);
    // The ringer grille is a pressed insert over a shadowed backing.
    const ringer=part(phone,89.7,27,57.6);ringer.rotation.y=pi/2;
    box(ringer,shade,0,0,-.4,37.7,11.3,.96,.4);
    for(const s of sides)box(ringer,red,0,5.8*s,.17,38.3,1.8,1.73,.46);
    for(let j=0;j<8;j++)box(ringer,red,(j-3.5)*5.04,0,.17,j===0||j===7?3.02:2.72,10,1.73,.43);
    box(phone,lip,41,26,111.1,29,10.5,2.4,1);
    box(phone,shade,41,26,112.3,27,8.5,.4,.14);
    rod(phone,graphite,[30.5,26,110.8],[51.5,26,110.8],3.87,18);
    for(let i=0;i<15;i++)rod(phone,greyButton,[31+i*1.35,26,110.8],[31.67+i*1.35,26,110.8],4,12);
    box(phone,lip,23,27,-109.6,58,18.3,4,.87);
    if(typeof propLabel46==='function'){
      const id=propLabel46(phone,'phone',.023,.027,-.1117,.053,.016);
      id.rotation.y=pi
    }
    // The cradle forks rise from the same shelf as the two hook
    // switches. A short polished plunger is visible under each contact.
    for(const s of sides){
      const shoe=part(phone,46*s,0,-68);
      shoe.rotation.x=-pi/2;
      loft(shoe,red,[[60,24,64,5],[69,22,63,5],[94,20,60,4],[119,16,57,3],[121,15,54,3],
        [121,.2,.2,.09]],5);
      for(const d of sides){
        const horn=part(shoe,0,24*d,0);
        loft(horn,red,[[108,19,14,4],[124,17,13,3],[134,16,11,3],[137,14,9,3],[138,9,6,2.7],[138,.2,.2,.08]],6)
      }
      rod(shoe,lip,[0,0,120],[0,0,122],6.9);
      rod(shoe,shade,[0,0,121.8],[0,0,122.4],5.9);
      rod(shoe,steelFace,[0,0,122],[0,0,124.5],4.7);
      rod(shoe,greyButton,[0,0,124.3],[0,0,126.1],5.1)
    }
    // Turned Bakelite-style receiver and transmitter caps. Axial shell
    // profiles preserve the outer radii while the face dishes recede.
    function receiverLathe(p,m,curve,count=48){
      const P=[],T=[],U=[],I=[];
      const tangents=curve.slice(1).map(([r,y],i)=>unit([y-curve[i][1],curve[i][0]-r]));
      function profileNormal(j,k){
        const n=tangents[j],t=tangents[k];
        return t&&(n[0]*t[0]+n[1]*t[1])>.82?unit([n[0]+t[0],n[1]+t[1]]):n
      }
      for(let j=1;j<curve.length;j++){
        const N=[profileNormal(j-1,j-2),profileNormal(j-1,j)];
        for(let i=0;i<=count;i++){
          const a=2*pi*i/count,c=Math.cos(a),s=Math.sin(a),k=P.length/3;
          for(let t=0;t<2;t++){
            const [w,h]=curve[j-1+t],[nx,ny]=N[t];
            P.push(...mm([w*c,h,-w*s]));T.push(nx*c,ny,-nx*s);U.push(i/count,h*.001)
          }
          if(i)I.push(k-2,k,k+1,k-2,k+1,k-1)
        }
      }
      p.add(new Mesh(geom(P,T,U,I),m))
    }
    function grille(p,outer){
      const back=surface(p,lip),disc=surface(p,red);
      // Annular cells with an actual through-hole and a short inside wall.
      const place=(r,a,h)=>[r*Math.cos(a),h,r*Math.sin(a)];
      for(const [R,r,count,radius] of [[11,4,6,1.52],[19,11,outer?15:12,outer?1.32:1.55]]){
        const step=2*pi/count;
        for(let j=0;j<count;j++){
          const a=j*step+(outer?.16:0),h=step/2,k=(r+R)/2;
          const ring=[[R,0],[R,h],[k,h],[r,h],[r,0],[r,-h],[k,-h],[R,-h]].map(([w,t])=>place(w,a+t,-34.2));
          const hole=(i,d)=>place(k,a,d).map((w,m)=>w+place(radius,a+i*pi/4,0)[m]);
          for(let i=0;i<8;i++){
            const l=(i+1)%8;
            disc.quad(ring[i],ring[l],hole(l,-34.2),hole(i,-34.2));
            back.quad(hole(i,-34.2),hole(l,-34.2),hole(l,-32),hole(i,-32))
          }
        }
      }
      disc.seal();back.seal();
      rod(p,red,[0,-34.21,0],[0,-32,0],4,16);
      rod(p,shade,[0,-31.97,0],[0,-30.8,0],19.1,30)
    }
    for(const s of sides){
      const cup=part(phone,s*88.5,117,-68);
      cup.rotation.z=-s*.183;
      receiverLathe(cup,red,[[30,-24],[32,-23],[32.6,-21],[32.3,-17],[32,-8],[31.6,1],[30.4,8],[28.5,14],[25.8,19.5],[21,24.3],[15,27.5],[9,29],[3,29.45],[.064,29.46]]);
      receiverLathe(cup,lip,[[30.5,-25.5],[32.3,-25.2],[32.3,-24.3],[31.7,-23.9],[31.6,-22]]);
      receiverLathe(cup,red,[[18.62,-34.2],[21,-34.6],[24.6,-36.8],[26.5,-37.4],[29.1,-37],[31.6,-35.7],[32.9,-34],[33.3,-31],[33.3,-27],[32.8,-25.6],[31.3,-25],[30,-25]]);
      grille(cup,s<0);
      // Ribs stay inside the mould's nominal diameter except for the tip.
      for(let i=0;i<44;i++){
        const lug=group(cup,0,0,0,i*pi/22);
        box(lug,red,0,-29.4,33.23,1.23,5.63,.69,.27)
      }
    }
    // A convex centre span with widening roots. The upper and lower
    // shells change width along the handle and meet in a rebated split.
    const handle=part(phone,0,0,-68);handle.rotation.y=pi/2;
    const sections=[[-91,43,123,24],[-77,45.6,126.7,27.8],[-67,43.9,131,28.7],[-59,41.4,134.5,28],
      [-53,39.6,136.7,26.9],[-46,38.3,138,25.4],[-31,36.3,139.9,23.7],[-15,35.6,141,22.7],[0,35.4,141.2,22.3]];
    sections.push(...sections.slice(0,-1).reverse().map(([x,...rest])=>[-x,...rest]));
    loft(handle,red,sections.map(([x,w,y,h])=>[x,w,h,Math.min(10,h/2-.4),y]),8);
    for(const d of sides){
      const seam=sections.slice(1,-1).map(([x,w,y])=>mm([d*(w/2-.08),y-.7,x]));
      operatorLead(handle,lip,seam,.00043,5,false)
    }
    // Modular plugs with locking tabs and progressively narrower relief ribs.
    function plug(p,x,y,z,yaw){
      const plug=group(p,x*.001,y*.001,z*.001,yaw);
      box(plug,lip,0,0,-1,15,13,7,1.2);
      box(plug,shade,0,0,2.42,12,10,1.2,.36);
      box(plug,greyButton,0,0,4.2,9.3,7.3,4,.79);
      box(plug,greyButton,0,4.9,5,4.6,1,7,.37).rotation.x=-.26;
      rod(plug,cordPVC,[0,0,5],[0,0,14],2.42,10);
      for(let j=0;j<4;j++)rod(plug,cordPVC,[0,0,5.5+j*2],[0,0,6.76+j*2],4.27-j*.4,10)
    }
    plug(phone,-89,26,38,-pi/2);
    plug(phone,-119.5,106,-68,-pi/2);
    // A flexible lead leaves each strain relief tangent to the plug. At
    // either end its cubic centre line runs into the first/last winding.
    const winding=(step,sides,lod)=>{
      const P=[];
      function bezier(a,b,c,d,steps,initial=false){
        for(let i=initial?0:1;i<=steps;i++){
          const t=i/steps,u=1-t;
          P.push(mm(a.map((x,k)=>x*u*u*u+3*b[k]*t*u*u+3*c[k]*t*t*u+d[k]*t*t*t)))
        }
      }
      bezier([-132.8,106,-68],[-155,106,-68],[-144,69,-68],[-154,41,-70],14,true);
      bezier([-154,41,-70],[-163,15.8,-71.8],[-168,1.95,-62],[-152,1.95,-53],13);
      const loops=23;
      for(let j=1;j<=step*loops;j++){
        const t=j/(step*loops),u=t+.022*Math.sin(t*2*pi),arc=u*pi;
        const a=t*2*pi*loops-pi*.5,r=6.9+.3*Math.sin(arc*4),dx=-26*pi*Math.cos(arc),v=Math.cos(a)*r/Math.hypot(123,dx);
        P.push(mm([-152-26*Math.sin(arc)+123*v,1.95+r*(1+Math.sin(a)),-53+123*u-dx*v]))
      }
      bezier([-152,1.95,70],[-142,1.95,64],[-125,26,38],[-102.6,26,38],16);
      operatorLead(phone,cordPVC,P,.00191,sides,false);
      phone.children[phone.children.length-1].userData.propLOD=lod
    };
    winding(14,8,'near');winding(6,5,'far');
    const line=group(phone,.035,.026,-.111,pi);
    box(line,lip,0,0,-1,17,15,5,1.8);
    box(line,coal,0,0,1.88,14,11,1.36,.71);
    box(line,greyButton,0,0,3.8,9.7,7.5,3.5,.74);
    rod(line,rubber,[0,0,5.2],[0,0,17],3.7,10);
    rod(phone,graphite,[-35,-1,-287],[-35,4,-287],13,16);
    operatorLead(phone,rubber,[[35,26,-127],[35,26,-142],[31,16,-158],[4,3,-176],[-35,3,-207],[-42,3,-248],[-35,4,-287],[-35,-30,-287]].map(mm),.0025)
  }
  // Back and sides of each vertical document file enclose the pages.
  const folders=group(control,2.827,.819,.621,-.015);
  b(folders,graphite,0,.019,0,.233,.038,.249,.003);
  b(folders,coal,0,.036,.122,.228,.011,.005,.001);
  for (const s of sides)b(folders,graphite,s*.114,.078,-.01,.004,.108,.225,.001);
  const binders=card(512,512,g=>{
    for(let i=0;i<4;i++){
      const a=i*128;
      g.fillStyle='#efece0';g.fillRect(a,0,128,512);
      g.fillStyle=['#354b62','#343737','#92271d','#464f50'][i];g.fillRect(a+7,11,114,106);
      ink(g,'0'+(i+1),a+64,64,69,'#eee8df',91);
      ink(g,['LOGS','RELAY','ALARM','RADIO'][i],a+64,152,28,'#242a2d',99);
      ink(g,'L  28',a+64,195,26,'#242a2d',92);
      for(let j=0;j<5;j++)g.fillRect(a+14,234+j*37,100,2);
      ink(g,'FILE',a+64,455,22,'#242a2d',93);
    }
  }).material;
  binders.userData.kind=26;
  const fileTab46=mat(0xc8ab78,.01,.79),slateTab46=mat(0x94aeb0,.01,.77);
  fileTab46.userData.kind=slateTab46.userData.kind=26;
  for(let i=0;i<4;i++){
    const m=[naval,graphite,fire,epoxy][i],file=group(folders,(i-1.5)*.053,.038,(i%3-1)*.005);
    b(file,m,0,.149,.111,.048,.298,.004,.00085);
    for(const s of sides)b(file,m,s*.0235,.149,-.002,.0028,.298,.227,.00065);
    const k=3+i%2,t=.039/k;
    for(let j=0;j<k;j++)
      b(file,paper,(j-(k-1)/2)*t,.145+j%2*.001,-.002+j%2*.001,t-.00036,.288,.218,.00046);
    for(let j=0;j<3;j++){
      const x=(j-1)*.012;
      b(file,paper,x,.292,-.043+j*.031,.0014,.009,.064);
      b(file,[fileTab46,slateTab46,paper][(i+j)%3],x,.298,-.073+j*.057,.00164,.011,.043,.00046)
    }
    b(file,coal,0,.179,.1134,.039,.137,.0011);
    const u=i*.25+.011,v=u+.228;
    file.add(new Mesh(geom([-.018,.113,.1141,.018,.113,.1141,.018,.245,.1141,-.018,.245,.1141],
     [0,0,1,0,0,1,0,0,1,0,0,1],[u,.018,v,.018,v,.982,u,.982],[0,1,2,0,2,3]),binders));
    pipe(file,silver,[0,.059,.113],[0,.059,.115],.0145,20);
    pipe(file,shade,[0,.059,.115],[0,.059,.1155],.0113,20)
  }
  for(const s of sides){
    if(s>0){
      b(control,deskTop,s*3.331,.78,1.847,1.036,.078,.833,.0019);
      const wing=group(control,3.302,0,1.847,-pi/2);
      b(wing,greyGreen,0,.397,0,.814,.689,.73,.0016);
      b(wing,graphite,0,.03,0,.763,.049,.674,.001);
      b(wing,controlEnamel,0,.793,.49,.824,.04,.008,.001);
      b(wing,rubber,0,.766,.49,.824,.008,.007);
      b(wing,shale,0,.376,.366,.799,.647,.005);
      for(const k of sides){
        const X=k*.198;
        for(const [y,h] of [[.309,.488],[.628,.139]]){
          b(wing,controlEnamel,X,y,.376,.39,h,.017,.001);
          const Y=y+h*.5-.055;
          for(const j of sides)b(wing,steel,X+j*.078,Y,.394,.012,.02,.025,.001);
          b(wing,shale,X,Y,.41,.178,.017,.012,.0015)
        }
        for(const y of [.14,.487])pipe(wing,steelFace,[k*.388,y,.386],[k*.388,y+.041,.386],.007,10);
        pipe(wing,silver,[X+.137,.63,.381],[X+.137,.63,.39],.012,12);
        b(wing,coal,X+.137,.63,.391,.003,.013,.002)
      }
      terminal(control,s*3.366,1.817,-s*pi/2,true);
    }
    for(const x of [.411,1.236])chair(briefing,s*x,1.154,s*.041+pi,true);
    for(const x of [.413,1.241])chair(briefing,s*x,2.846,s*.023,true);
    chair(briefing,s*2.597,s<0?2.104:1.984,s*pi/2+(s<0?.133:0),true);
  }

  // 215-briefing1 shows a long dark, bevel-ended table with an oxblood edge,
  // full-height black chairs and suspended rectangular light boxes.
  const diffuser=mat(0xf1eddc,.08,.54,0xffedcd,1.18);
  const mahogany=mat(0x6a2c20,.18,.193);
  const lacquer=mat(0x391c16,.24,.207);
  mahogany.userData.kind=28;
  const inlay=mat(0x282728,.093,.316);
  mahogany.map=card(512,256,g=>{
    g.fillStyle='#efe5df';g.fillRect(0,0,512,256);
    let r=257;
    for(let i=0;i<672;i++){
      r=r*16807%2147483647;
      const x=r%512,y=(r>>10)%256;
      g.fillStyle=i%2?'#ffffff4d':'#3e2e1919';
      g.fillRect(x,y,11+(r>>6)%102,.3+(i%3)*.17);
      if(i%13===1)g.fillRect(x,i%2?1:253,2+r%19,1);
    }
  }).t;
  function octagonal(p,m,x,y,z,w,h,d,clip,lip=0){
    const P=[],T=[],U=[],I=[],a=w/2,c=d/2;
    const oct=[[a-clip,c],[-a+clip,c],[-a,c-clip],[-a,-c+clip],[-a+clip,-c],[a-clip,-c],[a,-c+clip],[a,c-clip]];
    const add=(pts,n)=>{
      const start=P.length/3;
      for(const pt of pts){P.push(...pt);T.push(...n);U.push(.5+(pt[0]-x)/w,.5+(pt[2]-z)/d)}
      for(let j=2;j<pts.length;j++)I.push(start,start+j-1,start+j);
    };
    const bottom=oct.map(([u,v])=>[x+u,y-h/2,z+v]),top=oct.map(([u,v])=>[x+u-Math.sign(u)*lip,y+h/2,z+v-Math.sign(v)*lip]);
    for(let i=0;i<8;i++){
      const n=(i+1)%8;
      add([bottom[i],top[i],top[n],bottom[n]],unit(cross(sub3(top[i],bottom[i]),sub3(top[n],top[i]))));
    }
    add(top.reverse(),[0,1,0]);add(bottom,[0,-1,0]);
    p.add(new Mesh(geom(P,T,U,I),m));
  }
  // Three-quarter cove, foot rail and inset dark pedestal. The outer lip
  // narrows toward the satin writing surface. Small bands catch the pendant.
  const table=(m,y,h,w,d,clip,lip=0)=>octagonal(briefing,m,0,y,1.987,w,h,d,clip,lip);
  table(rubber,.018,.036,3.776,1.182,.329);
  table(lacquer,.059,.046,3.836,1.236,.334,-.015);
  table(lacquer,.098,.032,3.866,1.266,.334,.021);
  table(lacquer,.123,.018,3.824,1.224,.334,.064);
  table(coal,.146,.028,3.421,.962,.247,.057);
  table(rubber,.405,.494,3.307,.848,.247);
  table(coal,.667,.052,3.307,.848,.247,-.055);
  table(graphite,.703,.023,3.433,.974,.247,-.075);
  table(lacquer,.727,.030,4.569,1.322,.297,-.013);
  table(rubber,.754,.024,4.627,1.364,.315);
  table(mahogany,.776,.020,4.688,1.451,.323,-.022);
  table(lacquer,.797,.022,4.732,1.495,.323,.002);
  table(mahogany,.814,.012,4.728,1.491,.323,.017);
  table(inlay,.821,.003,4.49,1.323,.281);
  table(lacquer,.823,.002,3.776,.451,.202);
  table(mahogany,.8245,.002,3.744,.427,.194);
  // Book-matched end pieces and mitres in the veneer of the writing rail.
  for(const sx of sides)for(const sz of sides){
    pipe(briefing,lacquer,[sx*2.013,.8204,1.987+sz*.727],[sx*1.958,.8204,1.987+sz*.662],.00086,5);
    pipe(briefing,lacquer,[sx*2.345,.8204,1.987+sz*.396],[sx*2.247,.8204,1.987+sz*.379],.00088,5);
    if(sz>0)b(briefing,lacquer,sx*1.679,.82556,1.987,.0018,.0006,.418)
  }
  for(const s of sides){
    for(const x of [-.944,0,.944]){
      b(briefing,coal,x,.399,1.987+s*.429,.015,.455,.009);
      b(briefing,mahogany,x,.785,1.987+s*.735,.004,.012,.005);
      b(briefing,graphite,x,.697,1.987+s*.529,.033,.031,.236,.001);
      for(const d of [.445,.613])pipe(briefing,brass,[x,.677,1.987+s*d],[x,.682,1.987+s*d],.008,6)
    }
    const panel=group(briefing,s*1.654,.393,1.987,s*pi/2);
    b(panel,graphite,0,0,0,.312,.357,.009,.001);
    b(panel,coal,0,0,.006,.303,.346,.012,.001);
    for(const k of sides)for(const d of sides)bolt(panel,k*.128,d*.149,.012,.005,brass);
    b(panel,brass,0,.397,.715,.019,.034,.003);
    for(const k of sides)b(panel,mahogany,k*.21,.418,.711,.004,.017,.006)
  }
  for(const s of sides){
    const lamp=group(briefing,s*1.173,2.777,1.987);
    for(const k of sides)pipe(lamp,shale,[k*.753,.031,0],[k*.753,.451,0],.024,8);
    b(lamp,graphite,0,0,0,2.251,.182,1.036,.016);
    for(const k of sides)b(lamp,diffuser,0,-.091,k*.344,2.103,.014,.194);
    for(const k of sides)b(lamp,diffuser,k*.977,-.091,0,.149,.014,.495);
  }
  const divider=group(briefing,2.34,1.718,4.082,-pi*.833);
  b(divider,cement,0,-.132,-.143,1.912,3.285,.188,.009);
  for(const k of sides)b(divider,shale,k*.948,-.097,-.039,.078,3.292,.088);
  pipe(divider,graphite,[0,0,-.056],[0,0,.034],.507,48);
  pipe(divider,brass,[0,0,.034],[0,0,.06],.492,48);
  pipe(divider,plaque,[0,0,.06],[0,0,.077],.479,48);
  // Red relief lettering, flared side bars and two separate legs of the arch.
  const enamelRed=mat(0xb22b19,.24,.31,0xb6381c,.29);
  const oldGold=mat(0xd29942,.55,.31,0xefaf48,.104);
  oldGold.userData.kind=13;
  for(const s of sides){
    for(let j=0;j<3;j++){
      const w=.306-j*.042,x=s*(.294-.014*j),y=.093-.059*j;
      const arm=group(divider,x,y,.095);
      arm.rotation.z=s*.123;
      b(arm,j===1?enamelRed:steel,0,0,0,w,.054,.043,.005);
      b(arm,j===1?fire:silver,-s*.011,.016,.026,w-.041,.012,.014);
    }
    const leg=group(divider,s*.147,-.088,.118);
    leg.rotation.z=s*.543;
    b(leg,brass,0,0,0,.099,.603,.063,.01);
    b(leg,oldGold,0,0,.038,.071,.591,.027,.005);
    b(leg,silver,s*.029,0,.053,.008,.561,.007);
    b(leg,graphite,-s*.014,0,.052,.009,.489,.006);
    b(leg,oldGold,0,-.241,.063,.094,.069,.021,.005);
    b(leg,steel,0,-.241,.076,.056,.037,.014);
  }
  pipe(divider,brass,[0,.134,.093],[0,.134,.173],.081,20);
  pipe(divider,graphite,[0,.134,.172],[0,.134,.182],.059,18);
  pipe(divider,enamelRed,[0,.134,.181],[0,.134,.197],.046,18);
  // Individual strokes on a shallow curved name line.
  for(let i=0;i<3;i++){
    const ch=group(divider,(i-1)*.142,i===1?.289:.26,.099);
    ch.rotation.z=(1-i)*.208;
    const stroke=(x,y,w,h)=>b(ch,enamelRed,x,y,.013,w,h,.051,.003);
    for(const y of [-.062,.062])stroke(0,y,.102,.024);
    if(i===0){
      stroke(-.04,.031,.023,.064);stroke(.04,-.031,.023,.064);
      stroke(0,0,.102,.024);
    }else{
      stroke(-.04,0,.023,.107);
      if(i===1){stroke(.041,-.027,.023,.069);stroke(.029,.002,.049,.021)}
    }
  }
  // Free cloth hanging from a pole. Folds deform in depth and taper to the left.
  const flag=card(320,512,g=>{
    g.fillStyle='#ded9c8';g.fillRect(0,0,320,512);
    for(let j=0;j<7;j++){g.fillStyle='#842b32';g.fillRect(0,j*78.76,320,39.4)}
    g.fillStyle='#233846';g.fillRect(0,0,172,278);
    for(let j=0;j<9;j++)for(let i=0;i<(j%2?5:6);i++){
      g.fillStyle='#ebede0';g.beginPath();g.arc(15+i*28+(j%2?13:0),16+j*30,5,0,pi*2);g.fill();
    }
  }).material;
  const standard=card(320,512,g=>{
    g.fillStyle='#cec9b8';g.fillRect(0,0,320,512);
    for(const k of [3,309]){
      g.fillStyle='#ab8e44';g.fillRect(k,0,8,512);
      g.fillStyle='#80692e';g.fillRect(k,0,2,512);
    }
    g.strokeStyle='#2d405a';g.lineWidth=28;
    g.beginPath();g.arc(157,205,94,0,pi*2);g.stroke();
    g.fillStyle='#aa893e';g.beginPath();g.moveTo(163,78);g.lineTo(112,248);g.lineTo(162,202);g.lineTo(209,248);g.closePath();g.fill();
    ink(g,'S G C',162,361,37,'#273443',181);
  }).material;
  for(const s of sides){
    const p=group(briefing,s<0?2.875:1.291,0,s<0?.624:4.542,s<0?-pi*.542:-pi*.761);
    pipe(p,brass,[0,0,0],[0,.079,0],.207,14);
    pipe(p,brass,[0,.068,0],[0,2.636,0],.022,9);
    const P=[],T=[],U=[],I=[];
    // Resolve the folds on both sides, including the changing width.
    const steps=160;
    for(const face of [-1,1])for(let j=0;j<=8;j++)for(let i=0;i<=steps;i++){
      const x=i/steps,f=j/8,phase=34*x+.76*f;
      P.push(.019+s*x*(.178+f*.391),2.537-f*2.15-.171*x,.03+Math.sin(phase)*.046+f*.033);
      const dt=[s*.391*x,-2.15,.046*.76*Math.cos(phase)+.033];
      const dx=[s*(.178+f*.391),-.171,34*.046*Math.cos(phase)];
      T.push(...unit(cross(dt,dx)).map(c=>c*face));U.push(x,1-f);
      if(i&&j){
        const q=P.length/3-1,b=q-steps-1,a=b-1;
        if(face===1)I.push(a,q-1,q,a,q,b);
        else I.push(q,q-1,a,b,q,a)
      }
    }
    p.add(new Mesh(geom(P,T,U,I),s<0?flag:standard));
    pipe(p,brass,[0,2.626,0],[0,2.709,0],.033,10);
  }
  // The viewing end has a low pedestal monitor beside the flag, a writing
  // surface and two closed cupboards. The entry stays in shadow behind it.
  const lectern=group(briefing,3.892,.204,.963,-pi/2+.198);
  b(lectern,shale,0,-.102,.012,.629,.204,.459);
  b(lectern,epoxy,0,.403,.012,.67,.806,.507,.004);
  b(lectern,graphite,0,.831,.044,.711,.069,.612,.003);
  b(lectern,ivoryPlastic,0,.904,.014,.399,.087,.266,.003);
  b(lectern,coal,0,.405,.265,.639,.765,.007);
  for(const s of sides){
    b(lectern,shale,s*.158,.405,.275,.312,.755,.017,.0018);
    b(lectern,graphite,s*.044,.561,.284,.037,.155,.004,.001);
    for(const y of [.496,.626])b(lectern,steel,s*.044,y,.297,.008,.009,.027,.001);
    b(lectern,silver,s*.044,.561,.311,.009,.139,.009,.001);
    for(const y of [.12,.69])b(lectern,steel,s*.314,y,.279,.009,.084,.013,.001);
    for(let i=0;i<6;i++)b(lectern,graphite,s*.158,.092+i*.016,.2845,.218,.006,.003);
  }
  pipe(lectern,silver,[.047,.699,.284],[.047,.699,.291],.013,10);
  b(lectern,shade,.047,.699,.292,.003,.018,.002);
  displayTube(group(lectern,0,1.123,.091),shade,ivoryPlastic);
  for(const s of sides){
    const shelf=group(briefing,.439+s*.358,0,4.327-s*.129,-pi*.89);
    b(shelf,graphite,0,.086,0,.701,.172,.577);
    b(shelf,cabinet,0,.491,0,.739,.81,.611,.003);
    b(shelf,graphite,0,.916,.015,.744,.043,.664,.002);
    b(shelf,coal,0,.492,.306,.725,.777,.008);
    for(const y of [.244,.501,.761]){
      b(shelf,epoxy,0,y,.318,.715,.248,.019,.0015);
      b(shelf,graphite,0,y+.045,.328,.183,.049,.004,.001);
      for(const s of sides){
        b(shelf,steel,s*.074,y+.045,.342,.011,.015,.029,.001);
        pipe(shelf,silver,[s*.078,y+.045,.328],[s*.078,y+.045,.334],.0045,8)
      }
      b(shelf,steel,0,y+.045,.356,.16,.012,.011,.001);
      b(shelf,steel,0,y-.034,.329,.096,.037,.003,.0008);
      b(shelf,paper,0,y-.034,.331,.089,.03,.001)
    }
    pipe(shelf,silver,[.276,.777,.326],[.276,.777,.338],.016,12);
    b(shelf,shade,.276,.777,.339,.004,.018,.002)
  }
  // Briefing-room sideboard. An articulated reading lamp, loose notes,
  // closed folder and clear space for the briefing officer.
  const lampBase=group(briefing,.421,.9375,4.295,-.078);
  pipe(lampBase,rubber,[0,0,0],[0,.006,0],.088,16);
  turned(lampBase,graphite,0,0,[[.005,.089],[.016,.089],[.023,.082],[.028,.051],[.029,.013]],18);
  pipe(lampBase,steel,[0,.027,0],[0,.048,0],.02,12);
  for(const x of [-.013,.013]){
    pipe(lampBase,steel,[x,.04,0],[x-.132,.267,.025],.006,6);
    pipe(lampBase,graphite,[x-.132,.267,.025],[x+.123,.432,-.049],.006,6);
    pipe(lampBase,shale,[x,.038,.019],[x-.132,.267,.044],.0048,6);
    const yoke=group(lampBase,x,.047,-.017);
    const spring=[];
    for(let i=0;i<=86;i++) {
      const t=i/86,a=t*pi*24;
      spring.push([.0041*Math.sin(a),t*.122,-.005+t*.029+.0041*Math.cos(a)])
    }
    yoke.rotation.z=.51;
    operatorLead(yoke,silver,spring,.0011,5,false);
    pipe(yoke,graphite,[0,.12,.028],[0,.15,.043],.0025,6)
  }
  for(const [x,y,z] of [[0,.042,.007],[-.132,.267,.033],[.123,.432,-.049]]){
    pipe(lampBase,shale,[x-.029,y,z],[x+.029,y,z],.017,10);
    for(const s of sides)pipe(lampBase,silver,[x+s*.028,y,z],[x+s*.033,y,z],.009,6)
  }
  operatorLead(lampBase,rubber,[[.123,.43,-.049],[-.132,.274,.021],[-.16,.241,.021],[-.024,.027,.003],[-.023,.003,.108],[.066,.004,.351],[.062,-.063,.417],[.053,-.197,.427]],.0028,6);
  const bonnet=group(lampBase,.103,.446,-.036);
  bonnet.fixed=basis(unit([.81,.59,0]),unit([.057,-.078,-.028]),unit([-.0165,.0227,-.0967]),[.103,.446,-.036]);
  turned(bonnet,graphite,0,0,[[0,.013],[.003,.022],[.027,.023],[.039,.042],[.054,.051],[.1,.066],[.105,.066],[.106,.063],[.102,.062],[.057,.047]],18);
  pipe(bonnet,diffuser,[0,.094,0],[0,.101,0],.061,16);
  pipe(bonnet,graphite,[0,-.013,0],[0,.004,0],.011,10);
  const papers=group(briefing,.075,.9375,4.43,-.297);
  b(papers,naval,0,.001,0,.281,.002,.33,.0006);
  b(papers,naval,-.139,.009,0,.003,.018,.33,.0006);
  b(papers,paper,0,.009,.001,.275,.014,.321);
  b(papers,naval,0,.017,0,.281,.002,.33,.0006);
  b(papers,paper,-.025,.0189,.025,.212,.0017,.276).rotation.y=.148;
  b(papers,logSheet,-.025,.0199,.025,.208,.273,.00023).rotation.x=-pi/2;
  b(papers,steel,.037,.024,.097,.153,.008,.009,.001).rotation.y=-.138;
  // Duct cover and shallow sill under the observation glazing. No additional
  // translucent planes here, so the existing reflection still has one origin.
  b(briefing,cabinet,0,.507,.349,4.276,.996,.128,.004);
  b(briefing,epoxy,0,.062,.406,4.268,.121,.046);
  b(briefing,steel,0,1.029,.362,4.309,.047,.273,.007);
  b(briefing,shale,0,2.788,.391,4.341,.251,.161,.011);
  pipe(briefing,steel,[-2.139,.608,.449],[2.139,.608,.449],.027,8);
  for(const x of [-1.937,-.719,.719,1.937]){
    b(briefing,shale,x,.605,.431,.033,.136,.038);
    b(briefing,steel,x,.607,.473,.048,.069,.021);
  }
  for(const x of [-2.114,-.725,.725,2.114]){
    b(briefing,graphite,x,.885,.43,.037,.231,.054,.001);
    b(briefing,steel,x,.986,.458,.035,.038,.109,.001);
    pipe(briefing,silver,[x,.86,.454],[x,.86,.461],.009,6)
  }
  const taskLight=group(briefing,4.66,1.749,2.32,-pi/2);
  b(taskLight,brass,0,0,.044,.189,.218,.088,.002);
  b(taskLight,graphite,0,0,.09,.158,.185,.008,.001);
  pipe(taskLight,steel,[0,.019,.082],[0,.129,.345],.022,10);
  b(taskLight,graphite,0,.126,.366,.382,.092,.154,.003);
  b(taskLight,tungsten,0,.079,.367,.343,.017,.119);
  for(const s of sides){
    b(taskLight,shale,s*.192,.126,.366,.014,.093,.156,.002);
    b(taskLight,steel,s*.176,.073,.366,.012,.012,.147,.001);
    for(const y of [-.064,.064])pipe(taskLight,silver,[s*.059,y,.094],[s*.059,y,.099],.006,8);
    for(const y of [.109,.147])pipe(taskLight,steel,[s*.198,y,.366],[s*.202,y,.366],.006,8)
  }
  pipe(taskLight,shale,[-.043,.038,.131],[.043,.038,.131],.027,12);
  operatorLead(taskLight,rubber,[[0,-.007,.093],[0,.003,.153],[0,.088,.281],[0,.107,.316]],.005,6);
  for(const y of [1.035,2.243,2.89])b(briefing,shale,4.651,y,2.313,.074,.081,2.128);
  // Spiral shares its axis with the floor cutout and continues to the studio
  // ceiling. The lower run terminates at the briefing-room floor level.
  const stair=group(control,3.851,0,3.362);
  pipe(stair,epoxy,[0,0,0],[0,7.397,0],.071,14);
  let prev=null;
  for(let j=0;j<39;j++){
    const a=pi*.62+j*.309,y=(j+1)*4.158/22;
    const step=group(stair,0,y,0,a);
    b(step,steel,0,0,.379,.246,.044,.742);
    b(step,epoxy,-.111,.016,.42,.04,.019,.664);
    if(y>6.36)continue;
    pipe(step,steel,[0,.02,.71],[0,.914,.71],.018,6);
    const post=[.71*Math.sin(a),y+.919,.71*Math.cos(a)];
    if(prev)pipe(stair,silver,prev,post,.026,8);
    prev=post;
  }

  const diagnostic=card(320,214,g=>{
    g.fillStyle='#cecbbd';g.fillRect(0,0,320,214);
    g.fillStyle='#373e68';g.fillRect(0,0,320,16);
    ink(g,'MONITOR     /     POWER DISTRIBUTION',8,9,10,'#f9f5ed',272,'left');
    for(let i=0;i<6;i++)ink(g,['File','View','Setup','Device','Status','Help'][i],7+i*48,27,9,'#292d38',46,'left');
    for(let i=0;i<8;i++){
      const y=49+i*17;
      g.fillStyle='#aaaca2';g.fillRect(11,y,281,1);
      g.fillStyle='#413e36';g.fillRect(181,y+4,35+(i*29%58),2);
      g.fillStyle=i%4?'#5c5966':'#8c393e';g.fillRect(181,y+9,17+(i*13%76),2);
    }
    for(let j=0;j<4;j++){
      const h=[85,124,111,118][j],x=24+j*39;
      g.fillStyle='#a5a89e';g.fillRect(x-4,44,24,142);
      g.fillStyle=['#a26954','#497760','#4c6291','#80945e'][j];g.fillRect(x,182-h,16,h);
    }
    ink(g,'INPUT A      INPUT B      INPUT C      INPUT D',18,198,8,'#312f32',165,'left');
    ink(g,'SYSTEM READY',297,198,9,'#164328',88,'right');
    raster(g,320,214);
  },.48,.29).material;
  // Two floor consoles use the studio's grey, split-level steel design.
  const vernier=card(256,256,g=>{
    g.fillStyle='#111513';g.fillRect(0,0,256,256);
    g.strokeStyle='#e1ddc2';g.lineWidth=4;
    g.beginPath();g.arc(128,128,95,0,2*pi);g.stroke();
    for(let i=0;i<41;i++){
      g.save();g.translate(128,128);g.rotate((i-20)*.1178);
      g.fillStyle='#d5d1b3';g.fillRect(-1.5,-(i%5?105:112),3,i%5?9:16);
      g.restore();
    }
    for(let i=0;i<=8;i++){
      const a=(i-4)*.589;
      ink(g,String(i+1),128+77*Math.sin(a),128-77*Math.cos(a),17,'#e3dfc5',21);
    }
    g.beginPath();g.moveTo(117,131);g.lineTo(156,48);g.lineTo(137,135);
    g.closePath();g.fillStyle='#d8d1b2';g.fill();
    ink(g,'TRIM',128,180,17,'#c6c7bd',64);
  }).material;
  function manualConsole(p,alternate,wired=false){
    industrialConsole(p,alternate,wired,{diagnostic,trace:trace.material,lcd:lcd.material,vernier});
  }
  for(const s of sides){
    manualConsole(group(room,-wall,0,6.064+s*.409,pi/2),s===-1,true);
    const desk=group(face,s*1.95,0,.308,-s*.275);
    manualConsole(desk,s>0);
    obstacles.push([s*1.914-.446,front-.967,s*1.914+.446,front]);
  }

  // Closed long-span shaft over the ring, side-mounted runners and an independent
  // overhead trolley. The central 7.00 m remains free of fixed steel at z=0.
  b(room,coal,0,8.686,4.675,8.85,.18,19.04);
  for(let i=0;i<9;i++) {
    for (const s of sides) {
      b(room,graphite,s*2.195,8.553,-3.75+2.106*i,4.382,.131,2.093);
    }
  }
  for(const s of sides){
    for(const z of [-3.14,-.09,2.8,5.44,8.03,10.52,13.07]){
      b(room,steel,s*3.955,7.472,z, .89,.159,.219);
      b(room,graphite,s*3.955,7.39,z, .89,.034,.315);
      b(room,shale,s*4.039,7.133,z,.909,.107,.136).rotation.z=-s*.456;
      b(room,graphite,s*4.297,7.134,z,.204,.934,.319,.014);
      for(const k of sides){
        pipe(room,silver,[s*3.866,7.353,z+k*.106],[s*3.866,7.389,z+k*.106],.029,6);
        b(room,steel,s*3.972,7.905,z+k*.117,.751,.568,.05);
      }
    }
    for(const x of [3.672,4.21]){
      b(room,graphite,s*x,7.899,4.675,.142,.677,18.909);
      for(const k of sides)b(room,steel,s*x,7.899+k*.328,4.675,.335,.056,18.934);
    }
    for(let i=0;i<3;i++){
      const x=s*(3.825+i*.116),rad=i===0?.034:.041;
      pipe(room,[rail,shale,steel][i],[x,7.938,-4.786],[x,7.938,14.125],rad,14);
      for(const z of [-3.168,.19,3.54,6.89,10.24,13.59])
        pipe(room,steel,[x,7.938,z],[x,7.938,z+.092],rad+.029,12);
    }
    // Horizontal tray stops at the near edge of the opening. The last three
    // drops terminate in the underside of a distribution box.
    for(const x of [2.77,3.124])b(room,graphite,s*x,7.573,8.39,.049,.142,11.43);
    for(let i=0;i<24;i++)b(room,steel,s*2.947,7.52,2.776+i*.481,.412,.035,.043);
    for(let i=0;i<3;i++)pipe(room,i===1?rail:rubber,[s*(2.85+i*.095),7.58,2.655],[s*(2.85+i*.095),7.58,14.125],.042,8);
    b(room,shale,s*2.946,7.842,2.663,.514,.754,.271,.022);
    for(const z of [3.028,7.98,12.021])b(room,epoxy,s*2.941,7.727,z,.081,.271,.077);
  }
  for(const z of [-4.238,-1.724,3.028,7.98,12.021]){
    b(room,graphite,0,8.027,z,7.236,.479,.173);
    for(const k of sides)b(room,steel,0,8.027+k*.227,z,7.299,.052,.372);
    for(let i=0;i<10;i++)b(room,steel,(i-4.5)*.775,8.021,z,.043,.461,.317);
    if(z>0) for(const s of sides) {
      const lum=group(room,s*1.80,7.526,z);
      lum.rotation.x=pi/2;
      // The batten is in local XY. Suspension is mounted in room coordinates.
      batten(lum,0,0,0,1.742,false,z>10?work:tube);
      for(const k of sides) b(room,steel,s*1.8+k*.61,7.679,z,.043,.294,.053);
    }
  }
  const hatch=group(room,0,0,.187);
  b(hatch,rubber,0,8.449,0,7.051,.105,3.539,.026);
  for(const s of sides){
    b(hatch,greyGreen,0,8.286,s*.856,6.986,.225,1.687,.019);
    b(hatch,graphite,s*3.579,8.061,0,.154,.237,3.611);
    b(hatch,steel,s*3.603,7.941,0,.202,.053,3.612);
    for(const z of [.122,.914,1.602]){
      b(hatch,shale,0,8.137,s*z,6.935,.092,.146);
      b(hatch,steel,0,8.088,s*z,6.954,.017,.19);
    }
    for(let j=0;j<7;j++){
      const x=(j-3)*1.043;
      b(hatch,shale,x,8.104,s*.856,.082,.14,1.669,.006);
      b(hatch,steel,x,8.023,s*.267,.166,.027,.421,.005);
      for(const k of sides)pipe(hatch,graphite,[x,7.988,s*.267+.128*k],[x,8.019,s*.267+.128*k],.029,6);
    }
    for(const k of sides){
      b(hatch,shale,s*3.277,8.043,k*.83,.297,.255,.481,.024);
      pipe(hatch,steel,[s*3.285,8.029,k*.83],[s*3.56,8.029,k*.83],.079,12);
      pipe(hatch,graphite,[s*3.427,8.029,k*.83],[s*3.473,8.029,k*.83],.101,16);
      b(hatch,steel,s*3.277,7.901,k*.83,.252,.017,.383,.003);
      for(const q of sides)for(const d of sides){
        const x=s*3.277+q*.087,z=k*.83+d*.149;
        pipe(hatch,graphite,[x,7.892,z],[x,7.874,z],.021,6)
      }
    }
  }
  // Folded service carriage and paired rails. A free volume around the portal is retained.
  const cart=group(room,0,0,10.28);
  for(const x of [-.491,.491]) {
    b(room,rail,x,7.815,8.155,.086,.222,10.627);
    b(room,steel,x,7.692,8.155,.198,.045,10.655);
    b(cart,graphite,x,7.576,0,.243,.171,1.841,.007);
    // Opposed wheels on each bottom flange, rather than a solid roller
    // running through the web. The two stub axles stop at the cheeks.
    for(const z of [-.635,.635])for(const side of sides){
      const axle=(m,a,c,r,n=12)=>pipe(cart,m,[x+side*a,7.812,z],[x+side*c,7.812,z],r,n);
      b(cart,shale,x+side*.126,7.716,z,.031,.377,.235,.005);
      axle(steel,.049,.097,.0975,20);
      axle(graphite,.097,.108,.107,20);
      axle(shale,.048,.155,.037,12);
      axle(steel,.142,.159,.079,16);
      axle(graphite,.159,.169,.054,12);
      axle(silver,.169,.197,.038,6);
      axle(shale,.197,.203,.022,10);
      for(const v of sides)pipe(cart,steel,[x+side*.137,7.589,z+v*.071],[x+side*.152,7.589,z+v*.071],.023,6)
    }
  }
  b(cart,graphite,0,7.445,0,1.316,.165,1.988,.026);
  b(cart,epoxy,0,7.27,0,1.088,.241,1.744,.029);
  b(cart,coal,0,7.114,0,.873,.12,1.632);
  for(const z of [-.912,.912]) b(cart,stripe,0,7.296,z,1.035,.112,.021);
  for(const x of [-.357,.357]) {
    pipe(cart,steel,[x,7.008,-.806],[x,7.008,.806],.118,16);
    for(const z of [-.817,-.581,.337,.817]) pipe(cart,graphite,[x,7.008,z-.054],[x,7.008,z+.054],.147,16);
    for(const sign of sides){
      pipe(cart,shade,[x,7.008,sign*.865],[x,7.008,sign*.877],.134,20);
      pipe(cart,steel,[x,7.008,sign*.877],[x,7.008,sign*.893],.119,20);
      pipe(cart,graphite,[x,7.008,sign*.893],[x,7.008,sign*.916],.054,14);
      for(let j=0;j<6;j++){
        const a=j*pi/3,X=x+.09*Math.sin(a),Y=7.008+.09*Math.cos(a);
        pipe(cart,shale,[X,Y,sign*.893],[X,Y,sign*.906],.013,6)
      }
    }
  }
  for(const s of sides){
    for(const z of [2.918,13.375])b(room,shale,s*.491,7.976,z,.286,.632,.189,.009);
    b(cart,shale,s*.617,7.283,0,.116,.331,1.774,.019);
    for(let j=0;j<7;j++){
      const z=(j-3)*.193;
      b(cart,steel,s*.679,7.293,z,.033,.223,.118,.007);
      pipe(cart,graphite,[s*.68,7.273,z],[s*.724,7.273,z],.026,6);
    }
  }
  let lastFrame=-1, lastSecond=-1;
  function update(s,quality) {
    const alert=s.lights===false;
    const blink = .5+.5*Math.sin(s.t*7);
    red.emissiveIntensity = alert ? 1.57+3.99*blink : s.age>=0 && s.age<28.4 ? .74+3.54*blink : .39;
    tube.emissiveIntensity = alert ? .078 : 3.64 + .36*(1-(s.light||0));
    work.emissiveIntensity = alert ? .156 : 3.2;
    diffuser.emissiveIntensity = alert ? .081 : 1.18;
    tungsten.emissiveIntensity = alert ? .18 : 3.8;
    const frame = Math.floor(s.t*(quality<2?3:7));
    if (frame !== lastFrame) {
      lastFrame=frame;
      drawReadout(lcd.g,s.t,s.locked||0,s.light>.66,s.angle||0);
      lcd.t.needsUpdate=true;
    }
    const second=Math.floor(s.t*(quality<2?2:4));
    if(second!==lastSecond) {
      lastSecond=second;
      drawBands(trace.g,s.t,s.light>.66,s.age>=0);
      trace.t.needsUpdate=true;
    }
  }
  return {update,obstacles};
}
