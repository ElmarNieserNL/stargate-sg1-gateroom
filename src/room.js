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
    b(p, steel, x, y, z, w, h, .088, .018);
    b(p, shade, x, y, z+.049, w-.076, h-.075, .016);
    for (let j = 0; j < count; j++) {
      const slat = b(p, graphite, x, y + (h-.095)*((j+.5)/count-.5), z+.068, w-.092, .018, .075);
      slat.rotation.x = -.52;
    }
    b(p, steel, x, y, z+.105, .027, h-.07, .023);
  }
  function batten(p, x, y, z, length, vertical, m = tube) {
    const frame = group(p, x, y, z);
    if (!vertical) frame.rotation.z = pi/2;
    b(frame, graphite, 0, 0, 0, .195, length, .093, .015);
    b(frame, silver, 0, 0, .055, .15, length-.078, .04);
    for (const k of sides) {
      b(frame, coal, 0, k*(length/2-.06), .093, .17, .086, .102);
      pipe(frame, m, [k*.037, .087-length/2, .1], [k*.037, length/2-.087, .1], .026, 8);
      b(frame, steel, k*.091, 0, .10, .016, length-.07, .125);
    }
    for (let j = -1; j <= 1; j++) {
      b(frame, graphite, 0, j*length*.33, .152, .19, .009, .011);
    }
  }
  // A red ribbed warning lens with pressed mount, retaining wire and guard ribs.
  function strobe(p,x,y,z) {
    b(p,shale,x,y,z,.265,.279,.073,.018);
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
        bolt(p,k*W*.49,yy,d+R+.03,.016);
      }
    }
  }
  // The removable rear flat is bounded by the service slots which are visible
  // outside the opening of the ring. Formwork is continuous between slots.
  const back = group(room, 0, 0, rear);
  wallGrid(back, -wall, wall, 0, H, 3, 3);
  b(back, graphite, 0, .141, .044, 2*wall, .282, .088);
  function junction(p,x,y,w,h,z=.171) {
    b(p,graphite,x,y,z*.45,w+.018,h+.018,z*.91,.014);
    b(p,castBox,x,y,z*.60,w,h,z,.016);
    b(p,steel,x,y,z*1.1,w-.033,h-.037,.012,.004);
    b(p,castBox,x,y,z*1.1+.012,w-.048,h-.051,.018,.006);
    for(const i of sides)for(const j of sides)bolt(p,x+i*(w*.5-.056),y+j*(h*.5-.055),z*1.1+.022,.011,graphite);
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
    pipe(p,steel,[0,2.366,.519],[0,2.491,.519],.186,16);
    const profile=[[2.47,.085]];
    for(let j=0;j<6;j++){
      const y=2.501+j*.081;
      profile.push([y,.086],[y+.008,.173],[y+.029,.169],[y+.06,.087]);
    }
    turned(p,porcelain,0,.519,profile,16);
    pipe(p,brass,[0,2.958,.519],[0,3.093,.519],.089,12);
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
    ink(g,'100',221,74,15,'#7f2517',29);ink(g,'kV',128,94,27,'#272821',66);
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
      b(p,compact?sage:epoxy,x,1.32,.443,.665,2.121,.046,.011);
      for(const y of [.558,1.235,2.041]){
        pipe(p,graphite,[s*.679,y,.45],[s*.679,y+.136,.45],.018,8);
        b(p,steel,s*.678,y+.068,.44,.066,.059,.035);
      }
      for(const y of [.969,1.231])pipe(p,steel,[u,y,.46],[u,y,.524],.014,8);
      pipe(p,silver,[u,.96,.524],[u,1.24,.524],.015,8);
      pipe(p,brass,[u,.891,.462],[u,.891,.483],.026,10);
      b(p,rubber,u,.891,.484,.005,.028,.004);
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
        b(p,coal,x,1.862,.49,.263,.224,.068,.011);
        b(p,meter,x,1.876,.526,.229,.116,.01);
        const pointer=group(p,x,1.812,.535);pointer.rotation.z=[.22,-.41,.11,-.23][i];
        b(pointer,graphite,0,.052,0,.004,.106,.005);
        b(p,coal,x,1.572,.486,.246,.115,.039,.005);
        for(let j=0;j<4;j++)b(p,(i+j===2)?fire:cabinet,x+(j-1.5)*.053,1.565,.529,.033,.063,.052).rotation.x=(i+j===2)?.43:-.28;
        for(const k of sides)pipe(p,k>0?green:glow,[x+k*.066,1.379,.467],[x+k*.066,1.379,.491],.024,9);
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
      b(body, steel, side*.221, .137, 0, .034, .372, .054);
      pipe(body, graphite, [side*.18,0,0], [side*.263,0,0], .065, 10);
    }
    b(body, graphite, 0, .322, 0, .491, .047, .109);
    pipe(head, graphite, [0,0,-.294], [0,0,.066], .179, 18);
    pipe(head, steel, [0,0,-.233], [0,0,-.189], .194, 18);
    pipe(head, coal, [0,0,.061], [0,0,.121], .199, 18);
    pipe(head, tube, [0,0,.119], [0,0,.122], .151, 18);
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
        bolt(p,k*.117,y,.943,.016);
      }
    }
    b(p,shale,0,.091,.824,.593,.182,.238,.012);
  }
  function serviceLight(p){
    // Framed milk-glass practical with a folded dark hood. Light is also visible
    // side-on in the reverse angle, so both short end panes are modelled.
    b(p,shale,0,0,.051,.37,.354,.103,.015);
    b(p,tungsten,0,-.027,.149,.372,.226,.173,.018);
    b(p,coal,0,.107,.116,.411,.113,.253,.009);
    b(p,shale,0,-.157,.126,.399,.044,.269,.006);
    b(p,graphite,0,-.03,.236,.361,.006,.008);
    for(const k of sides){
      b(p,shale,k*.181,-.041,.232,.021,.235,.011,.003);
      bolt(p,k*.157,.106,.242,.011);
    }
  }
  for(const s of sides){
    const side=z=>group(room,s*wall,0,z,-s*pi/2);
    const doorZ=s<0?8.8:10.6;
    const span=front-rear,mid=.5*(front+rear);
    const bay=side(mid);
    // West portal. Local X runs towards the ring on this wall.
    const opening=mid-doorZ;
    const panels=s>0?[[-span*.5,span*.5,5]]:[[-span*.5,opening-.87,1],[opening+.87,span*.5,3]];
    for (const [left,right,count] of panels) {
      wallGrid(bay,left,right,0,H,count,3,s>0?2:5);
      const sillSegments=s>0?[[left,doorZ-mid-.94],[doorZ-mid+.94,right]]:[[left,right]];
      for(const [a,bx] of sillSegments){
        b(bay,concreteB,(bx+a)/2,.097,.022,bx-a,.194,.044);
        b(bay,shale,(bx+a)/2,.194,.039,bx-a,.021,.02)
      }
    }
    if(s<0)wallGrid(bay,opening-.87,opening+.87,2.4,H,1,2);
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
      b(line,steel,.142,2.391,.109,.041,.087,.07,.009);
      junction(line,0,1.616,.213,.294,.127);
      b(line,chalk,0,1.616,.158,.146,.231,.016,.005);
      pipe(line,graphite,[0,1.614,.166],[0,1.614,.197],.046,12);
      pipe(line,cabinet,[0,1.614,.195],[0,1.614,.211],.037,12);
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
      b(cut,coal,0,1.129,.216,.12,.19,.021);
      b(cut,fire,0,1.128,.256,.07,.061,.099,.009).rotation.x=.64;
      for(const sign of sides) {
        b(cut,steel,sign*.213,1.242,.18,.052,.109,.089);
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
    ],n=28;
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
    for(let j=1;j<n-1;j++)I.push(0,j,j+1,a,a+j+1,a+j);
    parent.add(new Mesh(geom(P,T,U,I),high?rubber:twill));
    const piping=[];
    for(let i=0;i<=n;i++)piping.push(pos(8,i*2*pi/n));
    cable(parent,high?coal:graphite,piping,.0028,5);
  }
  // Twill weave on the operator backs and cushion. The high chairs above
  // have a leather finish. Split casters, a black bellows and a tilt lever.
  const twill=mat(0x55585a,.009,.763);twill.userData.kind=21;
  function operatorSeat(ch){
    const P=[],T=[],U=[],I=[],n=28;
    const steps=[[.406,.189,.174],[.417,.233,.21],[.435,.247,.226],[.468,.249,.23],[.492,.237,.221],[.503,.201,.18],[.5,.133,.122],[.495,.069,.061],[.494,.001,.001]];
    function pos(j,a){
      const [y,w,d]=steps[j],u=Math.cos(a),v=Math.sin(a);
      return [w*Math.sign(u)*Math.pow(Math.abs(u),.41),y+.008*(j>3?v*v*.46+u*u:0),d*Math.sign(v)*Math.pow(Math.abs(v),.42)-.016]
    }
    for(let j=0;j<steps.length;j++)for(let i=0;i<=n;i++){
      const a=i/14*pi,pt=pos(j,a);
      const dx=sub3(pos(j,a+.045),pos(j,a-.045)),dy=sub3(pos(Math.min(j+1,steps.length-1),a),pos(Math.max(j-1,0),a));
      P.push(...pt);T.push(...unit(cross(dy,dx)));U.push(pt[0]+.5,pt[2]+.5);
      const k=P.length/3-1;
      if(j&&i)I.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
    }
    ch.add(new Mesh(geom(P,T,U,I),twill));
    b(ch,graphite,0,.403,-.012,.393,.019,.34,.005);
    b(ch,coal,0,.374,-.021,.17,.052,.218,.0027);
    for(let i=0;i<5;i++)pipe(ch,coal,[0,.251+i*.018,0],[0,.265+i*.018,0],.047-i*.001,10);
    pipe(ch,silver,[.06,.371,.008],[.247,.354,-.043],.005,7);
    b(ch,coal,.248,.353,-.082,.031,.017,.089,.003)
  }
  function chair(p,x,z,yaw,high) {
    const ch = group(p,x,.006,z,yaw);
    pipe(ch, steel, [0,.072,0], [0,.42,0], .032, 12);
    for (let j=0; j<5; j++) {
      const leg = group(ch, 0, 0, 0, j*2*pi/5);
      b(leg, graphite, 0, .103, .118, .041, .031, .259,.0018).rotation.x=.103;
      const wheel=group(leg,0,0,.234,j*.84+x);
      pipe(wheel,graphite,[0,.036,0],[0,.098,0],.012,8);
      for(const s of sides){
        pipe(wheel,rubber,[s*.007,.031,.015],[s*.021,.031,.015],.031,12);
        pipe(wheel,shale,[s*.019,.031,.015],[s*.023,.031,.015],.014,8)
      }
    }
    if(!high)operatorSeat(ch);
    else b(ch,coal,0,.447,0,.498,.106,.48,.025);
    b(ch, graphite, 0, .58, .244, .099, .348, .036,.0025);
    if(!high){
      b(ch,shale,0,.581,.287,.127,.211,.024,.005).rotation.x=.101;
      for(const s of sides)bolt(ch,s*.041,.526,.301,.004,steel);
      pipe(ch,shale,[.052,.581,.287],[.069,.581,.287],.018,12)
    }
    backrest(ch,high);
    for (const s of sides) {
      b(ch, steel, s*.244, .535, .049, .029, .21, .033,.001);
      b(ch, rubber, s*.251, .646, .047, .062, .041, .278,high?.012:.006);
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
    g.fillRect(512,0,512,512);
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
  function equipmentLoft(parent,m,profiles,n=2){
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
    if(n>=5){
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
    // The gasket bridges the air gap behind the glass and meets the chamfer.
    b(p,shade,0,.011,.078,.348,.268,.012);
    const outer=paint===ivoryPlastic?warmABS:paint;
    equipmentLoft(p,paint,[
      [-.003,.404,.344,.008],[.088,.404,.344,.008],[.091,.403,.343,.008],
      [.093,.399,.339,.007],[.093,.353,.27,.005,.011],[.092,.350,.267,.005,.011],
      [.086,.328,.247,.004,.011],[.084,.326,.245,.004,.011]
    ],table?3:1);
    b(p,outer,0,-.144,.093,.384,.0013,.0009);
    b(p,outer,0,-.157,.0929,.192,.019,.0021,.0011);
    b(p,shade,0,-.157,.094,.185,.015,.0018);
    b(p,green,.167,-.156,.094,.006,.0025,.0016);
    for(let i=0;i<6;i++)b(p,greyButton,(i-2.5)*.024,-.157,.095,.017,.009,.004,table?.0009:0);
    pipe(p,outer,[.148,-.157,.092],[.148,-.157,.096],.009,10);
    if(table){
      plaque4(p,0,-.139,.0934,.146,.0084,0);
      plaque4(p,-.148,-.155,.0934,.088,.011,1)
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
    ]);
    b(p,outer,0,-.014,-.353,.278,.219,.002,.0008);
    // Graduated rear ventilation comb and continuous lower return.
    for(let i=0;i<23;i++){
      const x=(i-11)*.0106;
      b(p,shale,x,.046,-.3541,.0046,.071,.0008);
    }
    b(p,greyButton,0,-.011,-.3543,.251,.002,.0007);
    b(p,shale,-.071,-.069,-.355,.118,.058,.004,.001);
    b(p,graphite,-.105,-.07,-.359,.03,.021,.009);
    b(p,silver,-.043,-.07,-.359,.045,.016,.009,.0008);
    plaque4(p,.067,-.061,-.3546,.099,.048,-1).rotation.y=pi;
    for(const s of sides){
      if(table)for(const y of [-.107,.081])pipe(p,shale,[s*.125,y,-.352],[s*.125,y,-.355],.0038,6)
    }
    // Put the slots directly onto each facet of the sloping cover. They
    // inherit its gradient instead of floating above the next facet.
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
    b(box,warmABS,0,.069,-.01,.4,.138,.409,.0019);
    b(box,shale,0,.069,.195,.398,.135,.002);
    b(box,ivoryPlastic,0,.069,.205,.4,.138,.019,.0017);
    for(let i=0;i<2;i++){
      const y=.111-i*.042;
      b(box,greyButton,-.106,y,.215,.156,.041,.002);
      b(box,warmABS,-.106,y,.217,.151,.038,.003,.0007);
      if(!i){
        b(box,shale,-.106,y+.004,.219,.141,.02,.0015);
        b(box,ivoryPlastic,-.106,y+.004,.22,.139,.018,.0014);
        b(box,green,-.153,y-.011,.22,.004,.002,.001);
        b(box,greyButton,-.049,y-.011,.22,.018,.006,.003,.0006)
      }else{
        b(box,shale,-.107,y,.219,.096,.008,.002);
        b(box,greyButton,-.065,y-.009,.22,.011,.007,.004)
      }
    }
    plaque4(box,.103,.105,.2147,.111,.011,3);
    pipe(box,greyButton,[.161,.058,.214],[.161,.058,.216],.013,12);
    pipe(box,ivoryPlastic,[.161,.058,.215],[.161,.058,.218],.009,10);
    for(let i=0;i<26;i++)b(box,shale,.013+i*.004,.045,.2148,.0019,.045,.001);
    for(let i=0;i<14;i++)b(box,shale,-.2002,.074,.009+i*.011,.001,.083,.005);
    for(let i=0;i<2;i++)b(box,i?green:amber,.138,.064-.012*i,.215,.004,.004,.0015);
    for(const u of [-.186,.186])for(const v of [.013,.124])bolt(box,u,v,.2147,.0025,greyButton);
    const rear=group(box,0,.069,-.214,pi);
    b(rear,steel,0,0,0,.399,.136,.003);
    for(let i=0;i<4;i++)b(rear,silver,.092,.03-i*.02,.004,.157,.017,.003);
    b(rear,shale,-.14,0,.003,.079,.095,.006);
    for(let i=0;i<9;i++)b(rear,steel,-.14,-.035+i*.009,.008,.074,.003,.002);
    b(rear,rubber,-.075,.012,.006,.032,.024,.009);
    b(rear,silver,.069,.027,.009,.037,.015,.017);
    for(const u of [-.075,.069]){
      cable(rear,rubber,[[u,.021,.008],[u,.02,.046],[u,.009,.071],[u,.002,.095],[u,.021,.121],[u,.079,.146],[u,.194,.146]],.006,6)
    }
  }
  function terminal(p,x,z,yaw,wide){
    const term=group(p,x,.819,z,yaw);
    // Moulded tilt foot, twin retention clips and a dark lower gasket.
    b(term,rubber,0,.0035,-.03,.256,.007,.222,.001);
    b(term,warmABS,0,.0165,-.03,.271,.019,.229,.0017);
    b(term,greyButton,0,.027,-.03,.246,.003,.202,.001);
    pipe(term,warmABS,[0,.027,-.03],[0,.081,-.03],.095,24);
    b(term,warmABS,0,.081,-.019,.237,.012,.16,.0015);
    for(const side of sides){
      b(term,ivoryPlastic,side*.116,.05,-.015,.022,.052,.098,.002);
      pipe(term,greyButton,[side*.126,.055,-.015],[side*.128,.055,-.015],.014,12)
    }
    const m=group(term,0,.255,.105);m.rotation.x=-.034;
    const channel=x<-1.9?'carrier':x<0?'dial':x<1.9?'security':x<3?'energy':'drive';
    displayTube(m,typeof opsScreen==='function'?opsScreen(scene,channel):(x<0)===wide?trace.material:lcd.material,ivoryPlastic,true);
    // Leads are authored in display coordinates at the connectors, then
    // routed through a grommet. The return through the desk stays hidden.
    pipe(term,shale,[-.174,-.001,-.234],[-.174,.003,-.234],.031,14);
    for(const i of [0,1]){
      const u=i?-.043:-.105;
      b(m,rubber,u,-.07,-.367,i?.037:.026,.018,.02,.001);
      const path=[[u,.174,-.263],[u,.165,-.294],[u,.114,-.328],[u-.015,.048,-.332],[-.113+.014*i,.015,-.307],[-.161-.015*i,.008,-.25],[-.168-.015*i,-.192,-.231]];
      cable(term,rubber,path,i?.0042:.0056,7)
    }
    workstationKeys(term);
    if(Math.abs(x)<2.9){
      // Three-mode annunciator and 12-key service pad.
      const panel=group(term,-.279,.126,.095);
      panel.rotation.x=-.35;
      b(panel,controlEnamel,0,0,-.013,.105,.228,.095,.0015);
      b(panel,shale,0,0,.036,.104,.225,.004,.0007);
      b(panel,controlEnamel,0,0,.039,.102,.223,.003,.0008);
      for(let i=0;i<3;i++){
        const y=.083-.034*i;
        b(panel,coal,0,y,.041,.029,.029,.005);
        b(panel,[amber,green,fire][i],0,y,.045,.024,.024,.006,.001);
        for(const s of sides)b(panel,shale,s*.028,y,.041,.017,.002,.001)
      }
      for(const s of sides)for(const y of [-.098,.097])bolt(panel,s*.041,y,.041,.0027);
      for(let i=0;i<4;i++)for(let j=0;j<3;j++){
        const u=(j-1)*.021,v=-.016-i*.021;
        b(panel,greyButton,u,v,.041,.02,.02,.004);
        b(panel,ivoryPlastic,u,v,.045,.017,.017,.005,.0008)
      }
      plaque4(panel,0,-.099,.041,.079,.009,4);
      b(term,shale,-.279,.013,.067,.11,.025,.173,.0017);
      b(term,controlEnamel,-.279,.049,-.003,.094,.069,.043,.001);
      cable(term,rubber,[[-.279,.04,-.008],[-.281,.017,-.057],[-.259,.005,-.089],[-.202,.005,-.132],[-.18,.005,-.214],[-.179,-.04,-.224]],.0048)
    }
    const kb=[[-.163,.015,.286],[-.168,.013,.258],[-.183,.005,.248],[-.208,.005,.226],[-.212,.005,.182],[-.193,.005,.129],[-.169,.005,.07],[-.163,.005,-.01],[-.16,.005,-.153],[-.17,.005,-.229],[-.17,-.036,-.229]];
    b(term,greyButton,-.163,.015,.284,.024,.012,.013,.001);
    pipe(term,steel,[-.179,0,-.224],[-.179,.0026,-.224],.021,22);
    pipe(term,rubber,[-.179,.0025,-.224],[-.179,.004,-.224],.017,20);
    cable(term,rubber,kb,.0032,6);
    const mouse=group(term,.298,0,.351,-.071);
    b(mouse,rubber,0,.001,0,.124,.002,.16);
    const ball=group(mouse);ball.rotation.x=Math.PI*.5;
    equipmentLoft(ball,ivoryPlastic,[
       [-.038,.023,.046,.008,.015],[-.034,.046,.077,.016,.009],[-.026,.057,.091,.017,.004],
       [-.015,.061,.099,.017],[-.006,.059,.098,.014],[-.003,.051,.089,.012]
    ],6);
    b(mouse,ivoryPlastic,0,.037,.015,.023,.002,.046,.0008);
    b(mouse,graphite,0,.029,-.028,.002,.003,.039).rotation.x=-.27;
    for(const s of sides)b(mouse,mouseTop,s*.0126,.031,-.026,.0241,.005,.037,.0019).rotation.x=-.29;
    pipe(mouse,graphite,[0,.016,-.06],[0,.016,-.044],.0037,8);
    cable(term,rubber,[[.302,.016,.294],[.303,.005,.222],[.281,.004,.179],[.257,.0035,.101],[.247,.0035,-.13],[.193,.0035,-.259],[.081,.0035,-.309],[-.142,.0035,-.311],[-.193,.005,-.25],[-.19,-.038,-.22]],.0029,6)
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
      for(const x of [18,1006])for(const v of [22,170]){
        g.fillStyle=black;g.beginPath();g.arc(x,v,10,0,pi*2);g.fill();
        field(x-6,v-1,12,2,light)
      }
      ink(g,names[i],143,26,17,tone,176);ink(g,'628 - '+(10+i)+'        AUX',882,26,14,tone,158);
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
          for(const y of [89,138]){
            g.beginPath();g.fillStyle=black;g.arc(x,y,17,0,pi*2);g.fill();
            g.beginPath();g.fillStyle='#b8aea2';g.arc(x,y,12,0,pi*2);g.fill();
            g.beginPath();g.fillStyle='#2c2e2e';g.arc(x,y,9,0,pi*2);g.fill()
          }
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
    if(kind===3||kind===7){
      b(t,graphite,-.136,y-.002,z+.006,.134,.063,.012,.001);
      b(t,typeof opsScreen==='function'?opsScreen(scene,kind===3?'carrier':'drive'):trace.material,-.136,y-.002,z+.013,.114,.05,.004);
      for(const x of [-.032,.114]){
        pipe(t,steelFace,[x,y,z],[x,y,z+.008],.016,10);
        pipe(t,blackKnurl,[x,y,z+.008],[x,y,z+.026],.012,10);
        b(t,chalk,x,y+.006,z+.0266,.0015,.008,.001)
      }
    }else if(kind===4){
      for(const x of [-.186,-.152,-.119,-.085,.152,.186]){
        pipe(t,steelFace,[x,y+.003,z],[x,y+.003,z+.009],.008,8);
        pipe(t,coal,[x,y+.003,z+.008],[x,y+.003,z+.011],.0058,8)
      }
    }else if(kind===1||kind===5){
      b(t,shade,-.027,y+.003,z+.003,.35,.027,.006);
      for(let j=0;j<11;j++)b(t,j===5||j===3?red:j%4===0?glow:fire,-.183+j*.031,y+.003,z+.006,.017,.004,.002);
      b(t,silver,.183,y+.003,z+.003,.041,.039,.006);
      b(t,blackKnurl,.183,y+.003,z+.012,.033,.026,.015,.001)
    }else{
      for(let j=0;j<5;j++){
        const X=-.045+j*.0537;
        pipe(t,blackKnurl,[X,y+.002,z],[X,y+.002,z+.017],.0125,10);
        b(t,chalk,X,y+.009,z+.0172,.0014,.008,.001).rotation.z=Math.sin(j+y*34)*.6
      }
      b(t,kind===6?red:green,-.152,y+.009,z+.0017,.008,.007,.003)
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
        for(const k of sides)b(t,steelFace,k*.222,y+.011,.319,.014,.45,.033,.0015)
      }else{
        for(let i=0;i<7;i++){
          let kind=(i*3+j+index)%8;
          if(i===2&&j===2)kind=4;
          rackPanel(t,y+(i-3)*2*U,.303,kind)
        }
        for(const k of sides){
          b(t,steelFace,k*.215,y,.339,.011,.546,.014,.002);
          for(const n of sides)b(t,steelFace,k*.215,y+n*.268,.32,.014,.014,.037,.001)
        }
        if(j===2){
          for(const k of [0,1]){
            const u=-.186+k*.034,v=.152+k*.034,Y=y-2*U+.003;
            const lead=[[u,Y,.312],[u,Y,.35],[u+.017,Y-.034,.377],[u+.08,Y-.066-.022*k,.395],[v-.083,Y-.08-.022*k,.389],[v-.02,Y-.049,.36],[v,Y,.347],[v,Y,.312]];
            cable(t,k?rubber:naval,lead,.0039,6)
          }
        }
      }
    }
    if(type!==1){
      b(t,shale,0,2.36,-.04,.569,.258,.419,.002);
      for(const k of sides)b(t,steel,k*.159,2.372,.174,.064,.096,.033,.0015)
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
        // Maintain the 143 mm shell and let the passage door slide on the outside.
        for(const [a,d] of [[.133,1.272],[2.952,7.023]])
          b(r,cement,-4.79,ceiling*.5,(a+d)*.5,.143,ceiling+.193,d-a);
        b(r,cement,-4.79,(ceiling+.0965+2.4)*.5,2.112,.143,ceiling+.0965-2.4,1.68);
        for(const z of [.77,1.193,3.031,3.947,4.948,6.792])b(r,steel,-4.699,ceiling*.5,z,.072,ceiling,.1);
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
  b(control,epoxy,2.223,.949,4.80,3.215,.034,.825,.0012);
  b(control,epoxy,2.223,2.555,4.8,3.215,.04,.825,.0012);
  for(const x of [.789,3.694])b(control,epoxy,x,1.764,4.803,.053,1.625,.828,.0012);
  const remote=group(control,2.223,0,6.095,pi);
  b(remote,controlEnamel,0,.809,.237,2.594,.064,.687,.0024);
  b(remote,graphite,0,.721,.213,2.431,.09,.506,.001);
  for(const x of [-1.141,-.326,1.141])b(remote,cabinet,x,.362,.281,.183,.724,.405,.002);
  for(const x of [-.957,.969]){
    b(remote,controlEnamel,x,1.562,.143,.561,1.45,.461,.002);
    b(remote,graphite,x,1.562,.374,.509,1.406,.01);
    for(let i=0;i<9;i++){
      const y=1.149+i*.119;
      b(remote,steelFace,x,y,.386,.479,.106,.017);
      b(remote,blackKnurl,x-.032,y,.399,.336,.067,.012);
      for(let j=0;j<7;j++)b(remote,(i+j)%3===0?red:i%2?glow:green,x-.164+.045*j,y+.004,.406,.032,.006,.003)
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
  const repeater=group(trolley,0,1.243,0);
  displayTube(repeater,trace.material,ivoryPlastic);
  for(const y of [.17,.617,1.023])b(trolley,steel,0,y,0,.546,.034,.543,.005);
  b(trolley,ivoryPlastic,0,1.066,-.03,.389,.072,.296,.009);
  for(const s of sides)for(const k of sides){
    b(trolley,steel,s*.263,.579,k*.257,.028,1.027,.028);
    pipe(trolley,rubber,[s*.25,.049,k*.244],[s*.279,.049,k*.244],.049,9);
  }
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.064;
    b(trolley,[naval,graphite,fire,cabinet][i%4],x,.799,.034,.061,.335,.247,.004);
    b(trolley,chalk,x,.837,.158,.046,.117,.009);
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
  for(const x of [-1.189,-.558,.138,.839,1.278]){
    pipe(channel,steel,[x,2.338,.101],[x,3.928,.101],.029,9);
    for(const y of [2.841,3.682])pipe(channel,shale,[x,y,.101],[x,y+.062,.101],.038,10);
  }
  for(const x of [-.411,1.007]){
    b(channel,shale,x,2.541,.475,.428,.369,.315,.019);
    b(channel,silver,x,2.541,.649,.379,.337,.033);
    for(let i=0;i<4;i++)b(channel,graphite,x-.077+i*.052,2.53,.677,.018,.249,.031);
    for(const s of sides)b(channel,steel,x+s*.125,2.538,.287,.03,.067,.257);
  }
  const station=group(control,-2.385,0,4.163,pi);
  b(station,cabinet,0,1.213,.123,.593,.069,.286,.008);
  b(station,shale,0,1.248,.135,.568,.015,.235);
  const kbd=group(station,0,1.253,.076);
  kbd.rotation.x=-pi/2;
  keyboard(kbd,-.179,0,0,.0223,.024,.019,.021,.012,17,5);
  b(station,coal,-.273,1.662,.046,.039,.334,.059,.012);
  for(const k of sides)b(station,coal,-.273,1.662+k*.161,.066,.059,.069,.079,.013);
  const lead=[];
  for(let i=0;i<=42;i++)lead.push([-.29+.171*i/42+.019*Math.cos(i),1.498-.224*Math.sin(pi*i/42),.059+.019*Math.sin(i)]);
  cable(station,rubber,lead,.005,5);
  // Raised stool, with a circular foot loop on the gas lift.
  const stool=group(control,-2.035,0,3.655,-.31);
  pipe(stool,steel,[0,.083,0],[0,.803,0],.042,10);
  for(let i=0;i<5;i++){
    const leg=group(stool,0,.09,0,i*2*pi/5);
    b(leg,shale,0,0,.138,.043,.049,.275);
    pipe(leg,rubber,[-.032,-.045,.262],[.032,-.045,.262],.045,9);
    pipe(leg,steel,[0,.371,0],[0,.371,.244],.013,8);
  }
  const foot=[];
  for(let j=0;j<=28;j++)foot.push([.237*Math.cos(j*pi/14),.46,.237*Math.sin(j*pi/14)]);
  cable(stool,steel,foot,.016,8);
  b(stool,rubber,0,.798,0,.449,.113,.434,.047);
  b(stool,shale,0,.948,.217,.081,.313,.037);
  b(stool,coal,0,1.179,.227,.391,.417,.093,.042).rotation.x=.142;
  // The straight run crosses behind two stacks of video repeaters and a
  // narrow crew table. These side bays sit beyond the operator's columns.
  for(const s of sides){
    const stack=group(control,-.208+s*.291,0,4.421,pi);
    b(stack,controlEnamel,0,.909,.019,.563,1.809,.519,.002);
    for(const k of sides)b(stack,cabinet,k*.261,.919,.286,.039,1.739,.027);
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
  const tea=group(control,-1.267,0,4.207,pi);
  b(tea,epoxy,0,.841,0,.771,.079,.683,.009);
  for(const s of sides)for(const k of sides)b(tea,steel,s*.322,.411,k*.287,.039,.823,.041);
  b(tea,steel,0,.133,0,.648,.031,.562);
  b(tea,shale,.103,.341,-.061,.367,.391,.349,.013);
  b(tea,epoxy,.103,.343,.119,.351,.354,.022);
  b(tea,graphite,.103,.401,.136,.207,.046,.013);
  const urn=group(tea,-.156,.88,-.083);
  pipe(urn,silver,[0,0,0],[0,.361,0],.12,18);
  pipe(urn,graphite,[0,.349,0],[0,.393,0],.121,18);
  pipe(urn,shale,[0,.393,0],[0,.418,0],.033,12);
  b(urn,shale,0,.112,.126,.026,.067,.068);
  for(const x of [.071,.204]){
    pipe(tea,x>.1?naval:chalk,[x,.878,.123],[x,1.004,.123],.046,14);
    pipe(tea,shale,[x,1.004,.123],[x,1.006,.123],.042,12);
  }
  const extinguisher=group(control,.593,0,4.633,pi);
  b(extinguisher,graphite,0,.813,-.028,.142,.625,.164);
  pipe(extinguisher,fire,[0,.419,.103],[0,1.106,.103],.107,14);
  for(const y of [.59,.754,.802,.934])pipe(extinguisher,chalk,[0,y,.103],[0,y+.021,.103],.11,14);
  pipe(extinguisher,steel,[0,1.102,.103],[0,1.209,.103],.041,12);
  b(extinguisher,shale,.031,1.218,.108,.188,.027,.059);
  cable(extinguisher,rubber,[[0,1.163,.103],[-.109,1.132,.155],[-.154,1.067,.157],[-.152,.49,.161]],.011);
  // Seamed cabinet tops, with a folded return on the operator side.
  // Leave the knee spaces open by staggering supports between the chairs.
  b(control,shale,0,.781,.902,6.192,.063,1.052,.0016);
  b(control,steel,0,.736,.902,6.134,.028,.896,.001);
  b(control,controlEnamel,0,.781,.386,6.123,.059,.058,.0014);
  b(control,controlEnamel,0,.795,1.429,6.19,.042,.005,.001);
  b(control,rubber,0,.773,1.429,6.19,.003,.004);
  for(let i=0;i<5;i++){
    const x=(i-2)*1.237;
    b(control,deskTop,x,.8154,.902,1.235,.0072,1.052,.001);
    for(const s of sides)b(control,steel,x+s*.611,.8192,.997,.002,.001,.847)
  }
  for(const s of sides){
    for(const x of [.65,2.911]){
      b(control,controlEnamel,s*x,.359,.876,.321,.718,.743,.002);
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
  const paper=mat(0xdbdad2,.01,.84);
  const file=mat(0x986539,.04,.68);
  function notes(x,z,yaw,stack) {
    const desk=group(control,x,.820,z,yaw);
    const rise=stack?.063:.015;
    b(desk,file,0,rise*.46,0,.252,rise,.319,.003);
    b(desk,paper,0,rise*.48,0,.245,rise*.79,.317);
    b(desk,paper,.012,rise+.001,-.017,.209,.002,.297).rotation.y=-.076;
    b(desk,graphite,0,rise+.003,-.117,.126,.001,.005);
    for(let i=0;i<5;i++)b(desk,epoxy,-.014,rise+.003,-.079+i*.018,.114+.013*(i%3),.001,.002);
    const pen=group(desk,.057,rise+.009,.047,.45);
    pipe(pen,naval,[-.063,0,0],[.063,0,0],.006,6);
    pipe(pen,silver,[.047,0,0],[.066,0,0],.007,6);
  }
  notes(-.565,1.215,.082,false);
  notes(-1.765,.585,-.114,true);
  notes(1.829,.913,.211,false);
  function mug(x,z,yaw,m) {
    const cup=group(control,x,.819,z,yaw);
    pipe(cup,m,[0,.005,0],[0,.135,0],.055,24);
    pipe(cup,graphite,[0,.115,0],[0,.118,0],.0559,24);
    pipe(cup,rubber,[0,.135,0],[0,.1356,0],.05,24);
    pipe(cup,m,[0,0,0],[0,.01,0],.049,16);
    cable(cup,m,[[.048,.108,0],[.074,.108,0],[.088,.097,0],[.088,.049,0],[.078,.037,0],[.049,.037,0]],.008,8);
  }
  mug(-.455,.586,.066,chalk);
  mug(1.725,.534,2.77,naval);
  // Operator headset on a thin folded stand, with boom mic and return lead.
  const set=group(control,.72,.82,.657,-.22);
  pipe(set,graphite,[-.153,-.002,-.106],[-.153,.002,-.106],.021,12);
  b(set,graphite,0,.012,0,.174,.024,.113,.009);
  pipe(set,steel,[0,.024,0],[0,.328,0],.012,8);
  b(set,rubber,0,.327,0,.078,.016,.097);
  const band=[];
  for(let i=0;i<=27;i++){
    const a=pi*i/27;
    band.push([.103*Math.cos(a),.219+.126*Math.sin(a),0]);
  }
  for(const z of [-.014,.014]) cable(set,coal,band.map(v=>[v[0],v[1],z]),.008,6);
  for(const s of sides) {
    b(set,silver,s*.099,.203,0,.012,.084,.047);
    pipe(set,graphite,[s*.116,.162,0],[s*.077,.162,0],.054,26);
    pipe(set,rubber,[s*.079,.162,0],[s*.058,.162,0],.053,28);
  }
  cable(set,graphite,[[.109,.164,0],[.112,.105,-.099],[.063,.084,-.137]],.004,6);
  pipe(set,rubber,[.049,.084,-.141],[.081,.084,-.133],.012,8);
  cable(set,rubber,[[-.112,.159,0],[-.117,.034,.023],[-.137,.006,.097],[-.176,.004,.048],[-.19,.004,-.064],[-.16,.007,-.103],[-.153,-.088,-.106]],.0036,6);
  // Touch-tone instrument. A faceted bell housing, withdrawn base tray and
  // separate handset use a longitudinal profile instead of a chamfered cube.
  const phoneEnamel=mat(0xb72d20,.015,.278),redGrip=mat(0xa92219,.019,.358);
  phoneEnamel.userData.kind=20;redGrip.userData.kind=20;
  const phone=group(control,-.714,.819,.766,.204);
  const baseShell=group(phone);baseShell.rotation.x=-pi/2;
  b(baseShell,coal,0,0,.005,.167,.218,.01,.002);
  equipmentLoft(baseShell,phoneEnamel,[
    [.007,.183,.222,.012],[.011,.188,.225,.012],[.041,.183,.221,.012],
    [.047,.18,.216,.011],[.055,.179,.192,.011,.011],
    [.064,.174,.159,.011,.025],[.091,.167,.036,.009,.017],[.093,.165,.028,.009,.017]
  ],4);
  b(baseShell,phoneEnamel,0,.017,.092,.147,.028,.002,.001);
  const numbers=group(phone,0,.085,.036);
  numbers.rotation.x=-pi/2+.316;
  b(numbers,redGrip,0,0,-.011,.16,.135,.024,.002);
  b(numbers,steelFace,0,0,.002,.151,.126,.0024,.0008);
  const numberplate=card(256,320,g=>{
    g.fillStyle='#77776f';g.fillRect(0,0,256,320);
    for(let i=0;i<12;i++){
      const x=64*(i%3)+64,y=Math.floor(i/3)*68+35;
      g.fillStyle='#b8b8b4';g.fillRect(x-25,y-24,50,48);
      ink(g,'123456789*0#'[i],x,y-3,24,'#1b1a1b',35);
      ink(g,['','ABC','DEF','GHI','JKL','MNO','PRS','TUV','WXY','','OPER',''][i],x,y+14,11,'#1b1a1b',39)
    }
    g.fillStyle='#f1eddb';g.fillRect(46,275,166,35);
    ink(g,'LINE    28 - 01',128,292,16,'#2c3030',156)
  },0,.44).material;
  for(let i=0;i<12;i++){
    const x=(i%3-1)*.025,y=.043-Math.floor(i/3)*.024,u=(64*(i%3)+64)/256,v=1-(Math.floor(i/3)*68+35)/320;
    b(numbers,blackKnurl,x,y,.004,.021,.02,.002);
    b(numbers,greyButton,x,y,.007,.018,.017,.006,.0008);
    const cap=new Mesh(geom([x-.008,y-.0075,.0103,x+.008,y-.0075,.0103,x+.008,y+.0075,.0103,x-.008,y+.0075,.0103],
      [0,0,1,0,0,1,0,0,1,0,0,1],[u-.093,v-.07,u+.093,v-.07,u+.093,v+.07,u-.093,v+.07],[0,1,2,0,2,3]),numberplate);
    numbers.add(cap)
  }
  numbers.add(new Mesh(geom([-.035,-.054,.0036,.035,-.054,.0036,.035,-.04,.0036,-.035,-.04,.0036],
    [0,0,1,0,0,1,0,0,1,0,0,1],[.18,.032,.827,.032,.827,.14,.18,.14],[0,1,2,0,2,3]),numberplate));
  for(const s of sides){
    b(phone,phoneEnamel,s*.048,.084,-.064,.015,.068,.054,.003);
    for(const k of sides)b(phone,phoneEnamel,s*.048,.119,-.064+k*.023,.016,.027,.014,.003);
    b(phone,shade,s*.048,.118,-.064,.011,.01,.024,.002);
    const bell=group(phone,s*.088,.11,-.064);
    bell.rotation.z=-s*.142;
    const cap=group(bell);cap.rotation.x=-pi/2;
    equipmentLoft(cap,phoneEnamel,[
      [-.040,.055,.055,.027],[-.038,.064,.064,.031],[-.027,.067,.067,.033],
      [-.025,.064,.064,.031],[-.022,.066,.066,.032],[.002,.066,.063,.029],
      [.016,.059,.054,.025],[.025,.045,.045,.02],[.029,.025,.025,.011],[.029,.0002,.0002,.00008]
    ],9);
    pipe(bell,redGrip,[0,-.026,0],[0,-.0248,0],.0333,16);
    pipe(bell,redGrip,[0,-.04,0],[0,-.038,0],.028,16)
  }
  const grip=group(phone,0,.127,-.064);grip.rotation.y=pi/2;
  equipmentLoft(grip,phoneEnamel,[
    [-.094,.043,.025,.009,-.005],[-.078,.044,.024,.008,-.002],[-.056,.038,.023,.007,.001],
    [0,.035,.021,.007,.004],[.056,.038,.023,.007,.001],[.078,.044,.024,.008,-.002],[.094,.043,.025,.009,-.005]
  ],7);
  const cord=[[-.113,.104,-.055],[-.123,.094,-.054],[-.13,.037,-.054],[-.139,.015,-.053]];
  for(let j=0;j<=97;j++){
    const a=pi*j/97;
    cord.push([-.141-.028*Math.sin(a)+.0065*Math.cos(j*1.436),.009+.0065*Math.sin(j*1.436),-.052+.119*j/97])
  }
  cord.push([-.123,.014,.07],[-.102,.021,.049],[-.09,.024,.027]);
  pipe(phone,redGrip,[-.101,.024,.027],[-.09,.024,.027],.006,9);
  cable(phone,redGrip,cord,.0023,5);
  pipe(phone,graphite,[-.035,-.001,-.287],[-.035,.004,-.287],.013,16);
  cable(phone,rubber,[[.036,.025,-.103],[.028,.018,-.14],[-.007,.004,-.17],[-.036,.004,-.204],[-.039,.004,-.241],[-.035,.004,-.287],[-.035,-.03,-.287]],.0026,6);
  // Labeled document spines and tilted pocket file at the unoccupied station.
  const folders=group(control,2.827,.819,.621,-.015);
  b(folders,graphite,0,.02,0,.233,.039,.249,.007);
  for (let i=0;i<4;i++) {
    const x=(i-1.5)*.053;
    b(folders,[naval,graphite,fire,epoxy][i],x,.187,0,.049,.297,.226,.003);
    b(folders,paper,x,.181,-.115,.034,.115,.006);
    b(folders,coal,x,.081,-.115,.02,.02,.005);
  }
  for(const s of sides){
    if(s>0){
      b(control,deskTop,s*3.331,.78,1.847,1.036,.078,.833,.0019);
      b(control,greyGreen,s*3.302,.382,1.847,.73,.758,.814,.001);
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
  for(const s of sides){
    for(const x of [-.944,0,.944])b(briefing,coal,x,.399,1.987+s*.429,.015,.455,.009);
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
    for(let j=0;j<=8;j++)for(let i=0;i<=24;i++){
      const x=i/24,f=j/8,phase=34*x+.76*f;
      P.push(.019+s*x*(.178+f*.391),2.537-f*2.15-.171*x,.03+Math.sin(phase)*.046+f*.033);
      T.push(...unit([-s*1.8*Math.cos(phase),.034,1]));U.push(x,1-f);
      if(i&&j){const q=P.length/3-1;I.push(q-26,q-1,q,q-26,q,q-25,q,q-1,q-26,q-25,q,q-26)}
    }
    p.add(new Mesh(geom(P,T,U,I),s<0?flag:standard));
    pipe(p,brass,[0,2.626,0],[0,2.709,0],.033,10);
  }
  // The viewing end has a low pedestal monitor beside the flag, a writing
  // surface and two closed cupboards. The entry stays in shadow behind it.
  const lectern=group(briefing,3.892,.204,.963,-pi/2+.198);
  b(lectern,shale,0,-.102,.012,.629,.204,.459);
  b(lectern,epoxy,0,.403,.012,.67,.806,.507,.015);
  b(lectern,graphite,0,.831,.044,.711,.069,.612,.015);
  b(lectern,ivoryPlastic,0,.904,.014,.399,.087,.266,.009);
  displayTube(group(lectern,0,1.123,.091),shade,ivoryPlastic);
  for(const s of sides){
    const shelf=group(briefing,.439+s*.358,0,4.327-s*.129,-pi*.89);
    b(shelf,graphite,0,.086,0,.701,.172,.577);
    b(shelf,cabinet,0,.491,0,.739,.81,.611,.013);
    b(shelf,graphite,0,.916,.015,.744,.043,.664,.006);
    for(const y of [.244,.501,.761]){
      b(shelf,epoxy,0,y,.311,.715,.245,.029,.005);
      b(shelf,steel,0,y+.045,.333,.141,.029,.033,.005);
    }
  }
  // Briefing-room sideboard. An articulated reading lamp, loose notes,
  // closed folder and clear space for the briefing officer.
  const lampBase=group(briefing,.421,.94,4.295,-.078);
  pipe(lampBase,graphite,[0,0,0],[0,.029,0],.089,12);
  for(const x of [-.013,.013]){
    pipe(lampBase,steel,[x,.025,0],[x-.132,.267,.025],.006,6);
    pipe(lampBase,graphite,[x-.132,.267,.025],[x+.123,.432,-.049],.006,6);
  }
  pipe(lampBase,shale,[-.162,.267,.025],[-.103,.267,.025],.019,8);
  pipe(lampBase,graphite,[.103,.446,-.036],[.16,.368,-.064],.062,12);
  pipe(lampBase,diffuser,[.162,.366,-.065],[.168,.358,-.068],.053,12);
  const papers=group(briefing,.075,.944,4.43,-.297);
  b(papers,naval,0,.009,0,.281,.018,.33,.003);
  b(papers,paper,0,.013,.008,.279,.009,.319);
  b(papers,paper,-.025,.022,.03,.212,.002,.276).rotation.y=.148;
  b(papers,steel,.037,.026,.097,.153,.008,.009).rotation.y=-.138;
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
  const taskLight=group(briefing,4.66,1.749,2.32,-pi/2);
  b(taskLight,brass,0,0,.044,.189,.218,.088);
  pipe(taskLight,steel,[0,.019,.082],[0,.129,.345],.027,8);
  b(taskLight,graphite,0,.126,.366,.382,.092,.154,.009);
  b(taskLight,tungsten,0,.079,.367,.343,.017,.119);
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
    }
  }
  // Folded service carriage and paired rails. A free volume around the portal is retained.
  const cart=group(room,0,0,10.28);
  for(const x of [-.491,.491]) {
    b(room,rail,x,7.815,8.155,.086,.222,10.627);
    b(room,steel,x,7.692,8.155,.198,.045,10.655);
    b(cart,graphite,x,7.594,0,.243,.201,1.841,.018);
    for(const z of [-.635,.635]) pipe(cart,steel,[x-.154,7.693,z],[x+.154,7.693,z],.148,12);
  }
  b(cart,graphite,0,7.445,0,1.316,.165,1.988,.026);
  b(cart,epoxy,0,7.27,0,1.088,.241,1.744,.029);
  b(cart,coal,0,7.114,0,.873,.12,1.632);
  for(const z of [-.912,.912]) b(cart,stripe,0,7.296,z,1.035,.112,.021);
  for(const x of [-.357,.357]) {
    pipe(cart,steel,[x,7.008,-.806],[x,7.008,.806],.118,16);
    for(const z of [-.817,-.581,.337,.817]) pipe(cart,graphite,[x,7.008,z-.054],[x,7.008,z+.054],.147,16);
    pipe(cart,shade,[x,7.008,-.889],[x,7.008,-.865],.103,16);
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
