// Gateroom • camera rig, operator controls and deterministic dolly routes.
// Right-handed, metres, looking down -Z from the control room. No DOM needed to render a shot.
function makeCamera(camera, canvas, action = () => {}, obstacles = [], nav = null) {
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const rad = Math.PI / 180;
  const api = {
    update, view, setLook, reset, clearKeys, dispose, speed: 0, moving: false, onMetal: false,
    focusDistance: 11, shotName: '', views: [], cinema: [], bench: [], gamepad: ''
  };
  const p = camera.position, r = camera.rotation;
  function place(x, y, z) {
    if (p.set) p.set(x, y, z);
    else { p.x = x; p.y = y; p.z = z; }
  }
  function orient(pitch, yaw, roll = 0) {
    if (r.set) r.set(pitch, yaw, roll, 'YXZ');
    else { r.x = pitch; r.y = yaw; r.z = roll; r.order = 'YXZ'; }
  }
  function lens(fov) {
    if (Math.abs(fov - camera.fov) < 1e-6) return;
    camera.fov = fov;
    if (camera.updateProjectionMatrix) camera.updateProjectionMatrix();
  }
  function setLook(x, y, z, tx, ty, tz) {
    place(x, y, z);
    const dx = x - tx, dy = ty - y, dz = z - tz;
    orient(Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz));
    api.focusDistance = Math.hypot(dx, dy, dz);
  }

  // IDs 1–12 are stable across releases. The time is the suggested instant on the cinema clock.
  function fixed(name, position, target, fov, time = 0) {
    api.views.push({name, position, target, fov, time});
  }
  fixed('Overzicht',             [0,1.66,11.6],       [0,3.04,0],       38);
  fixed('Toegang',               [-3.26,1.64,10.48],   [0,2.77,1.28],    43);
  fixed('Vanaf de drempel',      [0,2.96,.59],        [0,2.58,14.55],   45);
  fixed('Links van de ring',     [-2.81,2.1,5.58],    [0,3.02,0],       62);
  fixed('Rechts van de ring',    [2.95,3.45,5.83],    [0,3.24,.23],     61);
  fixed('Langs de helling',      [.15,.85,6.52],      [0,2.46,.1],      51);
  fixed('Reliëf',                [.38,5.26,.88],      [.82,5.61,.14],   36);
  fixed('Vergrendeling',         [-.57,5.59,1.54],    [0,5.95,.25],     39, 78.72);
  fixed('Bovenbouw',             [1.73,2.69,7.77],    [-.25,7.09,1.2],  65);
  fixed('Achter het glas',       [0,2.79,14.87],       [0,2.94,0],       28, 65);
  fixed('Verbinding',            [-1.6,2.37,8.52],    [0,3.22,.22],     46, 98);
  fixed('Expansie',              [3.18,3.43,4.27],    [.18,3.36,1.43],  64, 81.1);
  fixed('Expansie • frontaal',   [0,2.95,8.21],       [0,3.1,.38],      53, 81.1);
  fixed('Expansie • links',      [-3.74,3.09,3.11],   [0,3.48,1.9],     69, 81.1);
  fixed('Expansie • vloer',      [.22,.97,8.47],      [0,3.23,.41],     57, 81.1);
  fixed('Expansie • hoogte',     [2.50,6.85,5.61],    [0,3.45,1.02],    66, 81.1);
  fixed('Expansie • glas',       [0,2.79,14.87],       [0,3.06,0],       29, 81.1);
  fixed('Achterzijde',           [2.28,3.23,-1.39],   [-.9,3.1,-.04],   74, 81.1);
  fixed('Controlekamer',         [1.17,2.4,10.24],   [.03,3.07,15.67], 43, 116);
  fixed('Onder de trap',         [-2.67,.43,6.77],    [-1.78,1.02,2.1], 48, 108);
  fixed('Drempellicht',          [1.27,3.55,1.23],    [2.22,3.61,.15],  45, 99);
  fixed('Zijaanzicht',           [3.88,3.2,2.12],     [0,3.47,2.15],    78, 81.1);
  // Survey positions from the stage tour. These also offer a starting point for free flight.
  fixed('Setfoto / bordes',      [1.768,2.261,13.50], [-.509,2.961,0],   34.242,79.24);
  fixed('Setfoto / over de brug',[2.882,1.986,9.527], [-.378,3.496,0],   33.414,79.24);
  fixed('Setfoto / laag licht',  [.64555,.8497,10.51007],[-.61016,3.58965,0],30.369);
  fixed('Linker klembalk',       [-2.74,2.86,1.66],   [-3.041,2.69,0],   42);
  fixed('Kroon in rust',         [.01,5.87,4.50],     [.044,5.875,0],   15.8);
  fixed('Kroon verlicht',        [-.285,5.828,1.35],  [0,5.996,.26],    35,79.24);
  fixed('Rooster en voetplaten', [1.63,.93,6.52],     [1.14,.64,5.72],  46);
  fixed('Zijconsole',            [-2.30,1.63,6.627],   [-4.40,1.051,6.003],33,70);
  fixed('Briefing',              [-4.29,6.727,17.76],[0,6.126,16.18],52.4);
  fixed('Bedieningspost',        [1.99,2.551,15.116],[-3.29,2.266,16.885],40,72);
  fixed('Blik op de ring',       [.28,2.876,16.18],   [-.52,3.21,0],    35,79.24);
  fixed('Achter de poort',       [.05,3.61,-4.35],    [-.05,2.78,0],    51.58);
  fixed('Overzicht actief',      [0,1.66,11.6],       [0,3.04,0],       38,98);
  fixed('Silo van boven',        [2.28,7.44,2.55],    [-.53,2.42,.78],   78);
  fixed('Setfoto / klem',         [3.013732,2.381178,3.397306],[2.183463,4.989237,0],17.32827,58.7179296074);
  fixed('Regie / toetsen',      [-1.193,2.489,15.293],[-1.198,1.928,15.263],24.5,70);
  fixed('Regie / glasplaat',    [-.832,2.518,15.147],[-.093,2.497,18.58],47,70);
  fixed('Sluitstuk / detail',   [.253,5.866,.856],[.041,5.936,.278],47,79.18);
  if(nav)for(const v of nav.views) api.views.push(v);
  function view(i) {
    const v = api.views[i - 1];
    if (!v) return null;
    setLook(...v.position, ...v.target);
    if (previousRig === 'photo') {
      flyX=p.x; flyY=p.y; flyZ=p.z; flyPitch=r.x; flyYaw=r.y;
      clearKeys();
    }
    lens(v.fov);
    api.shotName = v.name;
    return v;
  }

  // Cardinal spline with extrapolated endpoints. Build a short arc table once per shot
  // so dolly velocity is independent of the spacing between control points.
  function sample(pts, u, out) {
    if (pts.length === 1) {
      out[0] = pts[0][0]; out[1] = pts[0][1]; out[2] = pts[0][2]; return out;
    }
    const last = pts.length - 1, s = clamp(u, 0, 1) * last;
    const i = Math.min(last - 1, Math.floor(s)), t = s - i;
    const l = pts[i-1], a = pts[i], b = pts[i+1], h = pts[i+2];
    for (let k=0;k<3;k++) {
      const m = l ? .5 * (b[k] - l[k]) : b[k] - a[k];
      const n = h ? .5 * (h[k] - a[k]) : b[k] - a[k];
      const d = b[k] - a[k];
      out[k] = a[k] + t * (m + t * ((3*d - 2*m - n) + t * (m + n - 2*d)));
    }
    return out;
  }
  function arc(pts) {
    let a = [0,0,0], b = [0,0,0];
    const n = 64, table = new Float32Array(n+1);
    sample(pts, 0, a);
    for (let i=1;i<=n;i++) {
      sample(pts, i/n, b);
      table[i] = table[i-1] + Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2]);
      const swap = a; a = b; b = swap;
    }
    return (u, out) => {
      let lo = 0, hi = n;
      const d = u * table[n];
      while (hi > lo+1) {
        const mid = (lo + hi) >> 1;
        if (table[mid] > d) hi = mid;
        else lo = mid;
      }
      const f = (d - table[lo]) / Math.max(1e-9, table[hi] - table[lo]);
      return sample(pts, (lo+f)/n, out);
    };
  }
  function route(list) {
    return (end, name, from, to, startFov, endFov = startFov) => {
      const start = list.length ? list[list.length-1].end : 0;
      list.push({start, end, name, path: arc(from), aim: arc(to), startFov, endFov});
    };
  }
  const film = route(api.cinema), run = route(api.bench);
  const centre = [[0,3.17,0]], crown = [[0,5.96,.24]];
  // New camera choreography. Expose the architecture first, then the mechanism.
  film(10, '01  Toegang',
    [[-3.58,1.64,10.92],[-3.4,1.75,11.03],[-2.08,2.03,10.69],[-1.27,2.34,10.19]],
    [[.25,3.44,2.57],[0,3.19,.17]], 46,40);
  film(20, '02  Observatie',
    [[1.14,2.39,.93],[.68,2.77,1.09],[-.12,3.71,1.34]],
    [[.65,2.18,13.95],[0,3.09,13.68]], 45,37);
  film(29, '03  Over het rooster',
    [[.32,.57,9.81],[.14,.91,7.37],[.07,1.66,4.2]],
    [[0,1.78,3.52],[0,2.87,.17],[0,3.6,.12]], 53,60);
  film(37, '04  Draagconstructie',
    [[-2.71,6.19,4.83],[-1.74,6.6,3.34],[-.32,6.8,2.03]],
    [[0,2.7,.41],[.19,2.33,1.18]], 56,61);
  film(46, '05  Gravure',
    [[1.78,5.08,.93],[1.28,5.42,.84],[.41,5.34,.83]],
    [[1.18,5.46,.14],[.83,5.6,.14]], 40,34);
  film(55, '06  Sluitstuk',
    [[2.77,4.71,1.59],[2.08,5.17,1.72],[1.35,5.44,1.44]],
    [[1.83,5.37,.2],[1.84,5.43,.23]], 39,37);
  // Dial at 54 seconds. The top jaw locks on every address.
  film(62, '07  Aandrijving',
    [[-1.34,5.29,1.46],[-.36,5.54,1.71],[.79,5.73,1.54]],
    [[-.45,5.87,.17],[0,6.03,.21],[.16,6.06,.16]], 42,40);
  film(69, '08  Vanuit de controlekamer',
    [[-.6,2.67,14.89],[0,2.78,14.83],[.58,2.91,14.98]], centre, 31,27);
  film(76, '09  Oplopende spanning',
    [[-3.45,2.61,3.06],[-2.59,3.2,2.74],[-1.51,3.91,2.37]],
    [[-2.67,3.61,.21],[-2.11,4.65,.21],[-1.76,5.27,.21]], 41,37);
  film(79.85, '10  Laatste vergrendeling',
    [[-.44,5.63,1.57],[-.14,5.77,1.53],[.01,5.9,1.48]], [[0,6.035,.24]], 41,40);
  film(80.93, '11  Ontsteking',
    [[-.53,2.72,7.71],[-.44,2.74,7.82]], centre, 53);
  film(85.4, '12  Expansie',
    [[3.18,3.53,4.21],[3.32,3.24,5.06],[3.09,2.49,6.47]],
    [[.18,3.4,1.41],[.12,3.28,1.13],[0,3.24,.04]], 64,53);
  film(94, '13  Nadering',
    [[-2.67,2.68,6.04],[-1.62,2.83,4.34],[-.77,3.38,1.94]],
    [[.25,3,.06],[1.66,3.44,0]], 52,48);
  film(103, '14  Grensvlak',
    [[1.44,4.02,1.19],[1.72,3.62,.99],[1.81,2.95,.87]],
    [[2.34,3.68,.03],[2.43,3.3,.04],[2.28,2.77,.03]], 51,56);
  film(112, '15  Licht op staal',
    [[2.69,.39,8.51],[2.43,.34,7.36],[2.11,.36,5.94]],
    [[2.1,.44,3.73],[2.21,1.1,2.32],[2.6,2.48,.41]], 53,48);
  film(120, '16  Reflectie',
    [[-2.61,2.10,11.89],[-1.05,2.59,12.37],[.84,2.72,12.62]],
    [[-.91,2.74,15.64],[.58,2.74,15.78]], 45,40);
  film(128, '17  Blauwe gloed',
    [[-3.17,3.85,4.73],[-3.21,4.37,5.44],[-3.27,4.84,6.05]],
    [[.31,3.47,.25],[.03,3.56,.11]], 59,53);
  film(144, '18  Terug naar rust',
    [[-.65,2.23,7.59],[-.17,2.09,9.55],[0,1.81,11.49],[0,1.72,12.37]],
    centre, 50,34);

  // Benchmark uses wall-clock seconds like the gate. Short cuts keep each state reproducible.
  run(1.35, 'Stilstand', [[0,1.66,11.6]], centre, 38);
  run(3.12, 'Lopen', [[-3.22,1.66,10.31],[-2.53,1.68,8.84],[-2.18,1.66,7.29]], centre, 56);
  run(5.5, 'Detail', [[.38,5.26,.88],[.94,5.45,.85]], [[.82,5.61,.14]], 36);
  run(11, 'Rotatie', [[-3.2,2.59,2.82],[-1.19,3.78,2.56]], [[-2.31,3.31,.1],[-1.73,5.22,.19]], 46);
  run(17, 'Overzicht', [[-3.65,3.9,7.2],[-1.75,3.49,7.4],[.63,2.81,7.74]], centre, 53);
  run(22, 'Glas', [[-.54,2.67,14.85],[.55,2.91,14.97]], centre, 28);
  run(26.5, 'Helling', [[.35,.67,9.43],[.06,1.35,6.37]], [[0,2.59,.41],[0,3.02,.41]], 56);
  run(29.6, 'Vergrendeling', [[-.57,5.54,1.49],[.03,5.91,1.52]], crown, 40);
  run(30.9, 'Ontsteking', [[.09,2.87,8.13]], centre, 49);
  run(32.4, 'Expansie', [[3.19,3.43,4.53],[3.12,3.61,4.96]], [[0,3.36,1.73]], 63);
  run(34, 'Actief', [[-1.84,2.79,5.82],[-1.62,2.95,5.49]], [[0,3.37,0]], 64);
  run(36, 'Sluiting', [[0,1.66,11.6]], centre, 38);
  const loc = [0,0,0], aim = [0,0,0];
  function direct(list, t) {
    let i = 0;
    while (i+1 < list.length && list[i].end <= t) i++;
    const shot = list[i], u = clamp((t-shot.start) / (shot.end-shot.start),0,1);
    const k = u - .35 * Math.sin(u * 2*Math.PI)/(2*Math.PI);
    shot.path(k, loc); shot.aim(k, aim);
    setLook(...loc, ...aim);
    lens(mix(shot.startFov, shot.endFov, k));
    api.shotName = shot.name;
  }

  // Walkable world. Boxes are uninflated XZ footprints. The lateral stairs and centre ramp
  // are approached from their low ends and share a landing. The open gate is one-way out.
  const radius = .235, eye = 1.65;
  const solids = [
    [-2.91,-2.55,-1.06,-2.45],[1.06,-2.55,2.91,-2.45], // rails flanking rear steps
    [-3.49,-.29,-1.15,.29],[1.15,-.29,3.49,.29]
  ];
  for (const sign of [-1,1]) {
    function rail(x,hw,z0,z1) { solids.push([x*sign-hw,z0,x*sign+hw,z1]); }
    rail(1.195,.046,2.50,7.53);
    rail(1.336,.032,2.50,3.89);
    rail(2.84,.062,-2.50,3.98);
    rail(1.081,.021,-2.628,-1.11);
    rail(3.35,.55,-.715,.715);
    rail(2.66,.35,-.43,.43);
  }
  for (const box of obstacles || []) {
    if (box && box.length >= 4 && box.slice(0,4).every(Number.isFinite)) {
      solids.push([Math.min(box[0],box[2]),Math.min(box[1],box[3]),
        Math.max(box[0],box[2]),Math.max(box[1],box[3])]);
    }
  }
  if(nav)solids.push(...nav.bounds,...nav.leaves);
  const player = {x:0, z:11.2, yaw:0, pitch:.119, stride:0, bob:0};
  if(nav)nav.player=player;
  function floorHeight(x,z) {
    if(nav&&(x < -4.36 || z>14.1))return nav.height(z);
    const a = Math.abs(x);
    if (a > 2.86) return 0;
    if (z < -1.23) return a<1.081?1.33*clamp((z+2.73)/1.50,0,1):(z> -2.50?1.33:0);
    if (z <= 2.5) return 1.33;
    // Continuous proxy for tread height avoids camera shudder on the stairs.
    if (a>=1.195) return 1.33 * clamp(1 - (z-2.50)/1.50, 0, 1);
    if (z<=6.93) return 1.33 - (z-2.50)*1.035/4.43;
    return .295 * clamp((7.53-z)/.60,0,1);
  }
  function walk(dx,dz,blocked,stepTime,sealed=false) {
    let x = player.x + dx, z = player.z + dz;
    // If activation starts on the threshold, ease out to the nearest side. Keep an
    // exit back to the main room for someone who was already behind the ring.
    if (blocked && Math.abs(x) < 1.16 && Math.abs(player.z) < .48) {
      if (player.z >= 0) z = Math.max(z,Math.min(.48,player.z+1.6*stepTime));
      else if (sealed||dz <= 0) z = Math.min(z,Math.max(-.48,player.z-1.6*stepTime));
    }
    for (let pass=0; pass<4; pass++) {
      x = clamp(x,nav?-16.25:-4.11,nav&&z>14.3?4.44:4.11);
      z = clamp(z,-4.425,nav?20.72:13.835);
      if (blocked && Math.abs(x) < 1.16 && player.z >= .48) z = Math.max(.48,z);
      if (sealed && Math.abs(x) < 1.16 && player.z <= -.48) z = Math.min(-.48,z);
      let touched = false;
      for (const b of solids) {
        if (x <= b[0]-radius || x >= b[2]+radius || z <= b[1]-radius || z >= b[3]+radius) continue;
        const ax = x-clamp(x,b[0],b[2]), az = z-clamp(z,b[1],b[3]);
        const d2 = ax*ax + az*az;
        if (d2 >= radius*radius - 1e-9) continue;
        if (d2 > 1e-12) {
          const correction = radius / Math.sqrt(d2) - 1;
          x += ax * correction;
          z += az * correction;
        } else {
          const edge = Math.min(x-b[0], z-b[1], b[2]-x, b[3]-z);
          if (edge === x-b[0]) x = b[0]-radius;
          else if (edge === z-b[1]) z = b[1]-radius;
          else if (edge === b[2]-x) x = b[2]+radius;
          else z = b[3]+radius;
        }
        touched = true;
      }
      if (!touched) break;
    }
    player.x = x;
    player.z = z;
  }

  const keys = new Set(), listeners = [];
  let vx=0, vy=0, vz=0, lookX=0, lookY=0, mx=0, my=0;
  let drag=-1, lastX=0, lastY=0, mode='menu', previousRig='walk';
  let flyX=0,flyY=0,flyZ=0,flyYaw=0,flyPitch=0;
  function clearKeys() {
    keys.clear();
    drag=-1; vx=vy=vz=lookX=lookY=mx=my=0;
    api.speed=player.bob=0; api.moving=false;
  }
  function listen(object, type, fn) {
    object.addEventListener(type, fn);
    listeners.push(() => object.removeEventListener(type, fn));
  }
  function dispose() { for (const remove of listeners.splice(0)) remove(); clearKeys(); }
  if (typeof window !== 'undefined' && typeof document !== 'undefined' && canvas) {
    listen(window, 'keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.target?.isContentEditable ||
          /^(INPUT|SELECT|TEXTAREA)$/.test(e.target?.tagName)) return;
      if (mode === 'walk' || mode === 'photo') keys.add(e.code);
    });
    listen(window, 'keyup', e => keys.delete(e.code));
    listen(window, 'blur', clearKeys);
    listen(document, 'visibilitychange', clearKeys);
    listen(document, 'pointerlockchange', () => { drag=-1; mx=my=0; });
    listen(canvas, 'pointerdown', e => {
      if (e.button !== 0 || document.pointerLockElement === canvas) return;
      drag=e.pointerId; lastX=e.clientX; lastY=e.clientY;
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    });
    for (const type of ['pointerup','pointercancel','lostpointercapture']) {
      listen(canvas, type, e => { if (drag === e.pointerId) drag=-1; });
    }
    listen(document, 'mousemove', e => {
      if ((mode === 'walk' || mode === 'photo') && document.pointerLockElement === canvas) {
        mx += e.movementX || 0; my += e.movementY || 0;
      }
    });
    listen(window, 'pointermove', e => {
      if (mode !== 'walk' && mode !== 'photo') return;
      if (document.pointerLockElement !== canvas && e.pointerId === drag) {
        mx += e.clientX-lastX; my += e.clientY-lastY;
        lastX=e.clientX; lastY=e.clientY;
      }
    });
  }
  // Use only standard gamepad mapping. Other attached HID devices, e.g. pedals,
  // should not be able to turn or accelerate the operator on their own.
  const move=[0,0], look=[0,0];
  let runTrigger=0, precision=0, vertical=0, pressed=0, padIndex=-1;
  const bindings = {0:'KeyE',1:'KeyP',2:'KeyF',3:'KeyC',4:'Iris',9:'Escape',12:'KeyH',13:'F1',14:'ArrowLeft',15:'ArrowRight'};
  function stick(out,x,y,dz,power) {
    const n = Math.hypot(x,y);
    const m = n > dz ? Math.pow(clamp((n-dz)/(1-dz),0,1),power) / n : 0;
    out[0] = x*m; out[1] = y*m;
  }
  function poll(deadzone) {
    move[0]=move[1]=look[0]=look[1]=runTrigger=precision=vertical=0;
    if (typeof navigator === 'undefined' || !navigator.getGamepads ||
        (typeof document !== 'undefined' && (document.hidden || document.hasFocus?.() === false))) return;
    let pads;
    try { pads = navigator.getGamepads(); } catch (_) { return; }
    let active = null;
    for (const device of pads || []) {
      if (!device || !device.connected || device.mapping !== 'standard' || device.axes.length < 4) continue;
      if (!active || device.index===padIndex) active = device;
      if (device.buttons.some(b=>b.pressed) || device.axes.slice(0,4).some(v=>Math.abs(v) > deadzone+.05)) {
        active = device; break;
      }
    }
    if (!active) { pressed = 0; padIndex=-1; api.gamepad=''; return; }
    if (active.index !== padIndex) { padIndex = active.index; pressed=0; }
    api.gamepad = active.id;
    const a = active.axes, b = active.buttons;
    stick(move,a[0],a[1],deadzone,1.27);
    stick(look,a[2],a[3],deadzone,1.74);
    runTrigger = b[10]?.pressed ? 1 : b[7]?.value || 0;
    precision = b[6]?.value || 0;
    vertical = (b[5]?.value || 0) - (b[4]?.value || 0);
    let current = 0;
    for (let i=0;i<Math.min(16,b.length);i++) if (b[i].pressed) current |= 1<<i;
    const rising = current & ~pressed;
    pressed = current;
    if (!rising) return;
    if (mode === 'menu') {
      if (rising & 1) action('Enter');
      else if (rising & ((1<<9)|2)) action('Escape');
      else if (rising & (1<<5)) action('KeyT');
    } else {
      for (const i in bindings) if (rising & (1<<i) && !(mode==='photo'&&i==='4')) action(bindings[i]);
    }
  }

  function reset() {
    clearKeys();
    Object.assign(player,{x:0,z:11.2,pitch:.119,yaw:0,stride:0});
    previousRig='walk'; api.onMetal=false; api.focusDistance=11.2;
    place(0,eye,11.2); orient(.119,0); lens(56); api.shotName='';
  }
  function update(dt, state, newMode, seconds, opts = {}) {
    dt = clamp(dt || 0,0,.12);
    if (newMode !== mode) {
      clearKeys();
      if (newMode === 'photo' && previousRig !== 'photo') {
        flyX=p.x; flyY=p.y; flyZ=p.z; flyPitch=r.x; flyYaw=r.y;
      }
      if (newMode !== 'menu') previousRig = newMode;
      mode = newMode;
    }
    poll(clamp(opts.deadzone ?? .14,0,.55));
    if (mode === 'menu'||mode==='console'||mode==='tour') return;
    if (mode === 'cinema' || mode === 'bench') {
      api.speed = 0; api.onMetal = false;
      direct(mode === 'cinema' ? api.cinema : api.bench, seconds || 0);
      return;
    }
    api.shotName = '';
    const photo = mode === 'photo', gain = clamp(opts.sensitivity ?? 1,.03,8);
    const fov = clamp(opts.fov || 56,10,110);
    const response = 1-Math.exp(-dt*24);
    lookX = mix(lookX,look[0],response);
    lookY = mix(lookY,look[1],response);
    const sensitivity = gain * (photo ? Math.min(1,fov/56) : 1);
    const yaw = (photo ? flyYaw : player.yaw) - (mx*.00213 + lookX*dt*2.35)*sensitivity;
    const pitch = clamp((photo ? flyPitch : player.pitch) -
        (my*.00213 + lookY*dt*1.76)*sensitivity, -1.547,1.547);
    mx=my=0;
    let sx = +keys.has('KeyD') - keys.has('KeyA') + move[0];
    let sz = +keys.has('KeyW') - keys.has('KeyS') - move[1];
    let sy = photo ? +keys.has('Space') - keys.has('KeyQ') + vertical : 0;
    const fast = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 1 : runTrigger;
    const slow = keys.has('KeyZ') ? 1 : precision;
    const speed = mix(photo ? 1.36 : 1.73, photo ? 5.2 : 3.64, fast) * mix(1, photo ? .12 : .37, slow);
    const scale = speed / Math.max(1,Math.hypot(sx,sz,sy));
    sx*=scale; sz*=scale; sy*=scale;
    if (photo) { sy += Math.sin(pitch)*sz; sz *= Math.cos(pitch); }
    const sn=Math.sin(yaw), cs=Math.cos(yaw);
    const k=1-Math.exp(-dt*(photo ? 11 : 16));
    vx=mix(vx, cs*sx-sn*sz, k); vy=mix(vy, sy, k); vz=mix(vz, -sn*sx-cs*sz, k);
    if (photo) {
      flyYaw=yaw; flyPitch=pitch;
      // Constrain the candidate axis before entering a side arm. Clamping Z
      // to the nearest branch after crossing X could jump several metres.
      const lowerArm=flyZ>=7.53&&flyZ<=10.07;
      const upperArm=flyZ>=14.94&&flyZ<=17.45;
      const west=nav&&(flyX< -4.31||
        ((Math.abs(flyZ-8.8)<.78&&flyY<2.36)||
         (Math.abs(flyZ-16.2)<.78&&flyY<3.42)));
      const xMin=west?(lowerArm?-16.3:-14.12):-4.31;
      const xMax=west&&flyX<=-11.1&&!lowerArm&&!upperArm?-11.1:4.31;
      flyX=clamp(flyX+vx*dt,xMin,xMax);
      if(nav&&flyX< -4.31){
        const x=flyX;
        const lo=x< -14.12?7.53:x<=-11.1?4.55:flyZ<12?7.53:14.94;
        const hi=x< -14.12?10.07:x<=-11.1?17.45:flyZ<12?10.07:17.45;
        flyZ=clamp(flyZ+vz*dt,lo,hi);
        const h=nav.height(flyZ);
        flyY=clamp(flyY+vy*dt,h+.14,h+3);
        place(flyX,flyY,flyZ);orient(pitch,yaw,(opts.roll||0)*rad);
        api.speed=0;api.onMetal=false;lens(fov);return;
      }
      // Keep the previous floor even if a single long frame overshoots the slab.
      const office=flyZ>14.15,lowerOffice=flyY<5.12;
      flyY=clamp(flyY+vy*dt,.09,8.03);
      if(office)flyY=lowerOffice?clamp(flyY,1.19,4.93):clamp(flyY,5.36,8.03);
      // Photo camera may pass the glass through the large central aperture only.
      // Preserve the original point of view when freezing a control-room shot.
      const throughMain = flyY>2.045 && flyY<4.15,throughUpper = flyY>6.395 && flyY<7.95;
      const byWindow = Math.abs(flyX)<2.08 && (throughMain || throughUpper);
      // The glass can be crossed in photo mode. Once clear, let the camera explore
      // the actual office level behind that window. Walking uses the west passage.
      flyZ=clamp(flyZ+vz*dt,office&&!byWindow?14.23:-4.415,office||byWindow?20.84:14.06);
      place(flyX,flyY,flyZ); orient(pitch,yaw,(opts.roll || 0)*rad);
      api.speed = 0; api.onMetal=false;
    } else {
      // Use the player's actual turn before camera shake and head bob are applied.
      // Ignore the tiny exponential tail after releasing the right stick.
      const turning = Math.abs(yaw-player.yaw)+Math.abs(pitch-player.pitch) > dt*.002;
      player.yaw=yaw; player.pitch=pitch;
      const steps = Math.max(1,Math.ceil(Math.hypot(vx,vz)*dt/.04));
      const sealed=state?.iris>0||!!state?.irisDirection;
      const x0=player.x, z0=player.z, blocked=sealed || state?.age>=0 || state?.close>=0;
      for (let i=0; i<steps; i++) walk(vx*dt/steps, vz*dt/steps, blocked, dt/steps,sealed);
      const walked=Math.hypot(player.x-x0,player.z-z0);
      api.speed = dt>0 ? walked/dt : 0;
      api.moving = turning || api.speed > .01;
      player.stride += walked * Math.PI / .72;
      player.bob=mix(player.bob,Math.min(api.speed/1.73,1.3), k);
      const h=floorHeight(player.x,player.z);
      api.onMetal=h>.001&&(!nav||player.z<11.7||player.z<13.51&&player.x<-8);
      const bounce = opts.bob === false ? 0 : .0115 * Math.sin(2*player.stride)*player.bob;
      const shake = (state?.shake || 0) * Math.sin((state?.age || 0)*66);
      place(player.x,eye+h+bounce+.009*shake,player.z);
      orient(pitch+.0011*shake,yaw);
    }
    lens(fov);
  }
  reset();
  return api;
}
if(typeof module!=='undefined') module.exports={makeCamera};
