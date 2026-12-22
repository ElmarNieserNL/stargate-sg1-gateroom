// Gateroom / original sound design. No fetched media. World coordinates in metres.
// The same synthesis and score drive the live Web Audio mixer and the WAV exporter.
(function (root) {
  'use strict';
  const R = 32000, tau = Math.PI * 2;
  const {min, max, abs, sin, cos, exp, sqrt, floor, hypot} = Math;
  const sat = x => min(1, max(0, x));
  const smooth = x => (x=sat(x), x*x*(3-2*x));
  const random = seed => () => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296);
  let samples;

  function makeBank() {
    if (samples) return samples;
    const bank = Object.create(null), rand = random(280520);
    let b;
    function begin(length) { b = new Float32Array(Math.round(length*R)); }
    // Scale each voice by RMS, but preserve headroom on short impacts.
    function store(name, rms, lap=0) {
      const overlap = Math.round(lap*R), n = b.length - overlap;
      if (overlap) for (let i=0; i<overlap; i++) {
        const a=i/overlap*Math.PI*.5;
        b[i]=b[i]*sin(a)+b[n+i]*cos(a);
      }
      let sum=0, peak=0, dc=0;
      for (let i=0;i<n;i++) {
        dc+=(b[i]-dc)*.002;
        b[i]-=dc;
        peak=max(peak,abs(b[i]));
        sum+=b[i]*b[i];
      }
      const amp=min(.96/peak,rms/sqrt(sum/n));
      for (let i=0;i<n;i++) b[i]*=amp;
      bank[name] = b.subarray(0,n);
    }
    // Two-pole band shaping, slow fluctuations in airflow or contact pressure.
    function wash(start,dur,amp,lo,hi,env) {
      const p=1-exp(-tau*lo/R), q=1-exp(-tau*hi/R), k=amp/sqrt(q);
      let a=0, d=0;
      const j=Math.round(start*R), n=min(b.length-j,Math.round(dur*R));
      for(let i=0;i<n;i++){
        a+=(rand()*2-1-a)*q;
        d+=(a-d)*p;
        b[i+j]+=k*(a-d)*env(i/R,i/n);
      }
    }
    // A resonant mode of an impacted part, with transient pitch bend.
    function mode(start,hz,level,decay,bend=0,glide=.034,attack=.00065) {
      let phi=0, omega=tau*hz/R, gain=level;
      const damp=exp(-1/(R*decay)), bendDamp=exp(-1/(R*glide));
      const j=Math.round(start*R), n=min(b.length-j,Math.ceil(R*decay*8));
      for(let i=0;i<n;i++) {
        phi+=omega*(1+bend);
        b[i+j]+=min(1,i/(R*attack))*sin(phi)*gain;
        gain*=damp; bend*=bendDamp;
      }
    }
    // Independent decays retain the metallic upper modes after the low impact.
    function plate(t,hz,amp,length){
      for (const [multiple,power,life] of [
        [1,.93,.56],[1.68,.78,.62],[2.46,.34,.92],[3.93,.36,1],
        [5.26,.22,.71],[8.89,.16,.50],[14.5,.12,.43],[17.71,.075,.29]
      ]) mode(t+rand()*.0012,hz*multiple,amp*power,length*life,.04,.011);
    }
    function hit(start,length,amp,lo=250,hi=9800){
      wash(start,length*7,amp,lo,hi,t=>exp(-t/length)*min(1,t/.0008));
    }
    function gliss(t0,dur,hz,end,amp,envelope) {
      const j=Math.round(t0*R), n=Math.round(dur*R);
      let phase=rand()*tau;
      for(let i=0;i<n && i+j<b.length;i++){
        phase+=(hz+(end-hz)*smooth(i/n))*tau/R;
        b[j+i]+=amp*sin(phase)*envelope(i/R,i/n);
      }
    }
    // Droplets or entrained air packets. Clusters produce caustic-like ripples.
    function foam(t0,dur,count,level,env){
      for (let i=0;i<count;i++) {
        const u=rand(), f=165*2**(rand()*4.45);
        mode(t0+u*dur,f,level*env(u)*(rand()**2),.004+.028*rand(),-.27,.011,.002);
      }
    }
    const unity=()=>1;
    begin(4.96);
    wash(0,5,.9,42,255,t=>.84+.10*sin(3.13*t)+.06*sin(12.4*t));
    wash(0,5,.42,260,1840,t=>.77+.08*sin(4.7*t)+.12*sin(167*t));
    wash(0,5,.09,1680,5400,t=>.8+.2*sin(t*3));
    gliss(0,5,85,86,.27,t=>.84+.14*sin(16*t));
    gliss(0,5,171,172,.17,unity);
    store('vent',.1,.27);

    begin(4.22);
    for (const [f,a] of [[60,.65],[120,.79],[180,.27],[239.8,.12],[360,.13],[780,.045],[1200,.02]])
      gliss(0,4.3,f,f,a,t=>.9+.08*sin(t*5.4)+.02*sin(t*32));
    wash(0,4.3,.33,120,930,t=>.81+.17*cos(377*t));
    wash(0,4.3,.055,5500,7000,unity);
    store('mains',.1,.22);

    begin(2.84);
    wash(0,3,1.14,38,235,t=>.72+.1*sin(t*10)+.1*sin(t*37));
    wash(0,3,.54,235,1100,t=>.53+.22*sin(t*113)+.14*sin(t*30));
    gliss(0,3,81.1,81.6,.37,t=>.9+.10*cos(62*t));
    gliss(0,3,164,162,.15,unity);
    gliss(0,3,512,518,.055,t=>.7+.3*sin(6*t));
    for(let i=0;i<64;i++){
      let t=i*.044+rand()*.003;
      const a=.39+rand()*.24+(i%5===0?.34:0);
      hit(t,.012,a,165,2400);
      mode(t,192+rand()*12,a*.57,.034,.22);
      mode(t,886+rand()*32,a*.18,.017);
    }
    store('wheel',.17,.23);

    begin(3.43);
    gliss(0,3.5,49,49,.86,t=>.8+.15*sin(t*6.2));
    gliss(0,3.5,50.35,50.35,.27,unity);
    gliss(0,3.5,97.9,98,.38,unity);
    gliss(0,3.5,146,147.2,.23,t=>.78+.22*sin(13*t));
    wash(0,3.5,.64,48,310,t=>.86+.13*sin(7*t));
    store('field',.17,.24);

    begin(6.78);
    wash(0,7,.82,49,258,t=>.72+.16*sin(1.7*t)+.1*sin(6.7*t));
    wash(0,7,.41,210,1190,t=>.69+.17*sin(2.3*t)+.12*sin(10.2*t));
    wash(0,7,.095,1400,4220,t=>.6+.17*sin(t*7)+.21*cos(t*4.4));
    for(const f of [73.7,110.3,146.8,221.6,330.7,554.2])
      gliss(0,7,f,f+1.6,17.1/f,t=>.68+.26*sin(f*.006*t));
    foam(0,6.78,1067,.28,u=>.72+.28*sin(25*u));
    store('water',.125,.39);

    begin(.58);
    hit(0,.009,.72);
    plate(.004,164,.3,.085);
    hit(.068,.021,1.25,140,1880);
    mode(.069,64,1,.063,1.22);
    store('relay',.084);

    // Occasional pressure relief in a distant duct, with a loose bracket settling.
    begin(2.94);
    hit(.006,.011,.59,375,2270);
    plate(.011,203,.16,.098);
    wash(.083,2.50,.43,112,847,(t,u)=>smooth(t/.51)*smooth((1-u)*2));
    wash(.147,1.85,.18,780,3670,(t,u)=>smooth(t/.37)*smooth((1-u)*2.7));
    plate(1.82,268,.073,.15);
    hit(1.944,.038,.43,165,931);
    mode(1.947,89,.29,.098,1.1);
    store('duct',.073);

    begin(1.47);
    for (const [t,f,l] of [[.013,188,.50],[.077,176,.38],[.166,291,.13],[.294,302,.09]]){
      hit(t,.005,.63*l,410,3870);
      plate(t,f,l,.237);
    }
    store('brace',.042);

    for(const steel of [false,true]){
      for(let n=0;n<5;n++){
        begin(.56);
        hit(0,.021,.78,80,540);
        hit(.008,.015,.12+rand()*.12,375,2350);
        const toe=.051+rand()*.064;
        mode(.007,79+rand()*15,.55,.033,.24);
        hit(toe,.023+rand()*.016,.15+rand()*.27,102,850);
        hit(toe+.021,.028,.035+rand()*.056,1500,5030);
        if(steel) {
          plate(.009,115+rand()*16,.25,.124);
          plate(toe,229,.077,.102);
          for(let k=0;k<6;k++)hit(toe+rand()*.04,.005,rand()*.22);
        }
        // Fabric and grit when the foot drags.
        wash(.082,.18+rand()*.15,.022+rand()*.074,305,2510,(_,u)=>sin(Math.PI*u)**2);
        store((steel?'tread':'sole')+n,.062);
      }
    }

    begin(.42);
    hit(0,.019,.88,300,3900);
    mode(.003,192,.65,.03,1.5);
    wash(.002,.18,1,160,2870,(_,u)=>sin(Math.PI*u));
    gliss(0,.15,230,379,.41,(_,u)=>sin(Math.PI*u));
    hit(.104,.012,1.4);
    plate(.106,153,.48,.095);
    store('release',.123);

    begin(1.45);
    hit(0,.011,1.69);
    hit(.011,.026,2.1,90,1530);
    mode(.002,57,1.48,.093,1.67,.026);
    plate(.003,92,.76,.35);
    plate(.021,174,.36,.19);
    hit(.047,.031,1.4,128,2450);
    mode(.15,329,.047,.29,.026,.014,.028);
    mode(.14,340,.036,.34,-.03,.026,.028);
    mode(.05,74,.68,.102,.41);
    for (let i=0;i<9;i++) hit(.044+rand()*.091,.006,.44*rand(),1100,7620);
    wash(.11,.53,.28,400,3200,t=>min(1,t*18)*exp(-t/.16));
    store('slam',.125);

    begin(.95);
    hit(0,.036,.69,603,6500);
    mode(.01,466,.19,.121,-.56,.042,.016);
    mode(.012,697,.10,.131,-.35,.047,.03);
    mode(.009,91,.56,.14,1.05,.034,.011);
    wash(0,.84,.59,95,920,(_,u)=>sin(Math.PI*u)**2);
    store('spark',.098);

    begin(1.21);
    for(const f of [41,61,83,166,251])
      gliss(0,1.21,f,f*1.72,.5*sqrt(41/f),(_,u)=>u*u*smooth((1-u)*7));
    wash(0,1.21,1.36,95,1090,(_,u)=>u**2*smooth((1-u)*9));
    wash(0,1.21,.39,1050,5900,(_,u)=>u**3*smooth((1-u)*9));
    store('build',.156);

    begin(2.89);
    mode(.003,40,1.32,.37,1.28,.074,.009);
    mode(.027,61,.64,.27,1.74,.043,.012);
    hit(.003,.101,1.32,45,4500);
    hit(.069,.17,.93,55,760);
    const crest=(t,u)=>smooth(t/.11)*exp(-t*.91)*(.93+.05*sin(14*t)+.10*sin(22*t))*smooth(10*(1-u));
    wash(0,2.85,2.62,30,169,crest);
    wash(0,2.85,1.70,144,818,crest);
    wash(.056,2.76,.66,680,2840,crest);
    wash(.138,2.53,.39,1860,7100,(t,u)=>crest(t,u)*(.87+.13*sin(t*28)));
    foam(0,2.48,1560,.53,u=>exp(-2.87*u));
    for(let i=0;i<40;i++) hit(rand()**2*1.41,.016+rand()*.02,rand()*.46,405,3850);
    store('breach',.174);

    begin(1.77);
    const pull=(t,u)=>smooth(t/.63)*exp(-max(0,t-.65)*4.3)*smooth(8-8*u);
    wash(0,1.77,1.27,60,386,pull);
    wash(0,1.77,.56,453,2130,pull);
    gliss(0,1.4,40,136,.44,pull);
    foam(.15,1.3,370,.39,u=>sin(Math.PI*u));
    mode(.59,47,.65,.25,1.6,.04,.031);
    store('return',.132);

    begin(1.73);
    const retract=(t,u)=>smooth(t/.28)*exp(-max(0,t-.28)*4.45)*smooth(10-10*u);
    wash(0,1.53,.89,40,933,retract);
    wash(0,1.34,.4,490,4560,retract);
    gliss(0,1.38,173,35,.61,retract);
    gliss(0,1.32,253,47,.39,retract);
    foam(.03,.91,480,.31,u=>sin(Math.PI*u));
    mode(.38,49,.96,.20,1.24,.061,.022);
    hit(.43,.079,.76,83,877);
    store('close',.126);

    // The dry latch, geared trolley and cushioned end stops are independent.
    // The motor can reverse mid-travel without replaying a fixed recording.
    begin(.47);
    for (const t of [.003,.046,.128]) {
      hit(t,.012,.74,340,6300);
      mode(t+.004,154,.54,.049,.46);
      plate(t+.006,278,.17,.116);
    }
    wash(.095,.315,.35,730,3880,(t,u)=>sin(u*Math.PI)**1.5);
    store('pins',.098);
    begin(1.69);
    wash(0,1.71,1.01,52,349,t=>.67+.12*sin(32*t)+.18*sin(55*t));
    wash(0,1.71,.31,375,2230,t=>.74+.23*sin(145*t));
    for(const [hz,amp] of [[68,.34],[136,.19],[204,.16],[413,.084],[827,.028]])
      gliss(0,1.69,hz,hz*1.018,amp,t=>.81+.14*sin(23*t));
    for(let i=0;i<32;i++) {
      const t=i*.052+rand()*.003;
      hit(t,.012,.29+rand()*.24,120,1640);
      mode(t,330+rand()*12,.064,.024);
    }
    store('drive',.13,.14);
    begin(1.09);
    mode(.002,59,1.27,.079,1.14,.015);
    hit(.006,.036,1.24,102,810);
    plate(.011,83,.52,.233);
    hit(.064,.013,.73,290,5060);
    plate(.073,193,.23,.115);
    wash(.078,.262,.16,770,2480,(t,u)=>sin(u*Math.PI));
    for (const t of [.15,.218]) hit(t,.013,.39,831,4050);
    store('dog',.122);

    // Smaller airflow over the stair riser, ballast chatter and office blowers.
    begin(3.43);
    wash(0,3.43,.97,45,450,t=>.72+.12*sin(2.4*t)+.10*sin(15*t));
    wash(0,3.43,.35,240,1360,t=>.79+.14*sin(5.1*t));
    gliss(0,3.43,103,103.45,.17,t=>.8+.17*sin(8*t));
    gliss(0,3.43,315,317,.068,unity);
    store('intake',.086,.21);
    begin(3.86);
    for(const [f,a] of [[119.96,.28],[241,.114],[359.85,.069],[493,.027],[1079,.007]])
      gliss(0,3.86,f,f,a,t=>.75+.17*cos(3.4*t)+.08*cos(22*t));
    wash(0,3.86,.24,198,2367,t=>.42+.18*sin(754*t)+.08*cos(8*t));
    store('choke',.065,.19);
    begin(3.34);
    wash(0,3.34,1,71,620,t=>.79+.08*sin(4*t)+.11*sin(t*203));
    wash(0,3.34,.4,438,2612,t=>.67+.18*sin(7.5*t));
    for (const [f,a] of [[94,.22],[193,.20],[338,.13],[443,.062],[773,.028]])
      gliss(0,3.34,f,f+1.9,a,t=>.68+.21*sin(t*5.5));
    store('blower',.073,.17);
    begin(.263);
    hit(.002,.005,.54,870,6490);hit(.031,.01,.46,420,3400);
    mode(.007,496,.29,.024,.52);mode(.04,271,.18,.029,.27);
    for (const [t,f,d] of [[.041,866,.054],[.113,1299,.079]])
      gliss(t,d,f,f,.156,(t,u)=>smooth(t/.003)*smooth((1-u)*5));
    store('confirm',.063);
    begin(.33);
    for(const t of [.01,.077,.148,.176]){
      hit(t,.004,.36+rand()*.42,920,6320);
      mode(t+.003,421+rand()*24,.24,.009,.73);
      mode(t+.017,891,.09,.01);
    }
    store('seek',.042);
    for(let n=0;n<5;n++){
      begin(.68);
      hit(.001,.021,.84,71,640);hit(.006,.018,.17,450,2220);
      mode(.006,77+rand()*21,.44,.038,.62);
      plate(.014,118+n*2.7,.35,.152);
      hit(.092,.014,.3,390,1870);
      mode(.109,293+rand()*38,.105,.093,.1);
      for (let k=0;k<4;k++)hit(.086+rand()*.05,.005,.086);
      store('stair'+n,.063);
    }
    // The annular actuator has a slow geared outer race and two lubricated
    // contact surfaces. Generate the friction texture and the rolling drive
    // separately so their rates can be coupled to actual blade velocity.
    begin(2.07);
    wash(0,2.07,.41,77,529,t=>.84+.13*sin(t*92)+.03*cos(t*118));
    for (const [k,v] of [[1,.45],[2,.29],[3,.19],[6,.082],[12,.04],[13,.037]])
      gliss(0,2.07,67*k,67.6*k,v,t=>.89+.083*sin(47*t)+.07*cos(t*101));
    for(let i=0;i<42;i++){
      const t=i*.048+rand()*.0015;
      hit(t,.006,.11+rand()*.21,115,1230);
      mode(t+.003,113,.165,.028,.034);
    }
    store('race',.129,.17);

    begin(2.81);
    wash(0,2.81,.43,440,2670,t=>.72+.12*sin(40*t)+.1*cos(108*t));
    wash(0,2.81,.14,2240,6720,t=>.58+.35*sin(t*19));
    for(let i=0;i<60;i++){
      const t=.044*i+rand()*.012;
      const f=483+74*rand()+51*sin(i*1.2);
      mode(t,f,.193,.083,-.10,.04,.021);
      mode(t+.008,2.146*f,.056,.063,.17,.032,.019);
      wash(t,.116,.22+rand()*.34,1010,4570,(_,u)=>sin(Math.PI*u)**2);
    }
    store('leaves',.094,.245);

    // Pneumatic release, a sequence of retaining pins and the last
    // loaded bolt. The two directions have different terminal stops.
    begin(.71);
    hit(.002,.006,.85,360,6000);mode(.005,292,.58,.021,.063);
    for(let j=0;j<5;j++){
      const t=.032+j*.027+rand()*.003;
      plate(t,173+rand()*15,.31-.025*j,.127);
      hit(t,.01,.98-.1*j,131,2490);
    }
    mode(.028,66,.65,.091,.51,.027);
    mode(.041,734,.27,.078,-.01,.018);
    mode(.06,751,.23,.063,-.02,.024);
    wash(.063,.43,.70,605,3320,(t,u)=>smooth(t/.028)*exp(-t*7)*smooth(5-5*u));
    store('irisLift',.102);
    for(const seated of [true,false]){
      begin(1.38);
      hit(.001,.019,.89,220,4270);
      mode(.006,seated?47:76,1.30,.117,.75,.029);
      hit(.016,.043,1.31,97,910);
      plate(.014,seated?129:167,.49,.199);
      hit(.055,.016,.92,362,3630);
      mode(.051,seated?562:483,.34,.087,.015);
      for (let k=0;k<8;k++){
        const t=.025+.0087*k+rand()*.003;
        hit(t,.004,.74*(1.-k*.071),724,5890);
        mode(t,577+54*rand(),.14,.049,.015);
      }
      hit(.129,.017,1.02,185,1870);
      mode(.132,184,.49,.065,.16,.017);
      plate(.148,seated?333:229,.26,.136);
      store(seated?'irisSeat':'irisPark',.113);
    }
    begin(1.87);
    for(const [f,a] of [[58,.71],[113,.59],[181,.28],[370,.19],[377,.145],[717,.093]]) {
      mode(.008+rand()*.014,f,a,.26+rand()*.078,.018,.052,.025);
    }
    store('frameRing',.076);
    // Blade guides cross alternate teeth on the common cam ring.
    for(let k=0;k<3;k++){
      begin(.19);
      hit(.002,.004,.66,710,6830);
      hit(.013,.009,.42,228,2480);
      mode(.005,286+11*k,.28,.028,.06);
      mode(.008,843+34*k,.19,.021,-.08);
      store('guide'+k,.052);
    }
    // The pressure valve is audible before the air expands. Two independent
    // noise streams avoid comb filtering at the four spatial outlets.
    for(const side of ['L','R']){
      begin(1.11);
      hit(.001,.004,.92,310,6250);
      plate(.006,313,.23,.106);
      const envelope=(t,u)=>smooth(t/.019)*(.73+.16*cos(53*t)+.08*sin(147*t))*
        (1.-.44*smooth((t-.05)/.36))*exp(-max(0,t-.395)*8.6)*smooth((1-u)*7);
      wash(.008,1.07,1.14,794,6210,envelope);
      wash(.034,1.04,.93,126,1100,envelope);
      gliss(.013,.66,1553,818,.089,envelope);
      store('purge'+side,.095);
    }
    // A very short pressure front precedes the sound of the returning water.
    begin(1.316);
    mode(.002,36,.93,.188,1.52,.045,.009);
    mode(.009,74,.68,.193,.69,.086,.013);
    mode(.021,118,.57,.122,.52,.057,.007);
    hit(.013,.089,1.22,55,416);
    wash(.056,.618,.57,97,610,(t,u)=>smooth(19*t)*exp(-t*5.2)*smooth(6-6*u));
    store('pressure',.134);
    begin(.226);
    hit(.002,.006,.7,940,4880);
    mode(.004,336,.61,.034,.04,.021);
    mode(.011,774,.27,.028,.02);
    store('contact',.046);
    return (samples=bank);
  }

  // Source x/y/z, reference distance and rolloff. Two moving or elevated
  // sources use headphone filtering. Continuous room sources use equal-power.
  const layout = {
    fanL:[-5.06,4.21,5.64,2.4,.51], fanR:[5.06,4.21,11.23,2.4,.51],
    rack:[-4.76,1.3,8.15,1.8,.66], motor:[0,.67,.26,3.4,.57],
    top:[0,5.85,.30,4.1,.48,true], core:[0,3.16,0,4,.46],
    west:[-1.75,3.12,.24,3.2,.53], east:[1.75,3.12,.24,3.2,.53],
    jet:[0,3.16,.35,4.25,.4,true], footL:null, footR:null,
    hatch0:[-4.40,1.69,8.8,1.61,.64], hatch1:[-4.79,2.67,16.2,1.28,.65],
    tunnel:[-12.62,2.3,9.43,1.79,.65], panel:[-11.19,1.43,10.31,1.37,.78],
    riser:[-12.6,3.17,14.61,1.87,.71], terminal:[0,2.14,15.28,1.41,.63],
    scanner:[.617,1.96,15.235,1.12,.8],
    upperL:[-2.602,5.441,.353,2.7,.57],upperR:[2.602,5.441,.353,2.7,.57],
    lowerL:[-3.414,3.178,.353,2.7,.57],lowerR:[3.414,3.178,.353,2.7,.57],
    server:[3.07,2.46,19.65,2.2,.72], station:[-2.31,2.04,16.86,1.82,.77]
  };
  const beds = {
    left:['vent','fanL'], right:['vent','fanR'], power:['mains','rack'],
    rotary:['wheel','motor'], sub:['field','core'], lakeL:['water','west'], lakeR:['water','east'],
    move0:['drive','hatch0'],move1:['drive','hatch1'],ductAir:['intake','tunnel'],
    ballast:['choke','panel'],shaft:['intake','riser'],officeL:['blower','station'],officeR:['blower','server'],
    irisMotor:['race','motor'],irisL:['leaves','west'],irisR:['leaves','east']
  };
  const gateSources=new Set(['fanL','fanR','rack','motor','top','core','west','east','jet',
    'upperL','upperR','lowerL','lowerR']);
  function acoustics(s,p,glass,rear) {
    const z=s.zone, upper=p.z>12.6, door0=sat(s.doors?.[0]||0), door1=sat(s.doors?.[1]||0);
    // Measure the crossing through each opening, with a continuous fade in
    // the jamb. The camera can also be inspected in the editor without zones.
    let hall=0,office=glass;
    if(z||s.doors){
      hall=smooth(((upper?-4.79:-4.40)-p.x+.41)/.82);
      office=glass*(1-hall);
    }
    const gate=max(0,1-office-hall);
    const distance0=hypot(p.x+4.40,p.z-8.8), distance1=hypot(p.x+4.79,p.z-16.2);
    const coupling=door0*(1-smooth(distance0/11));
    const fromGlass=door1*(1-smooth(distance1/8));
    const through0=.024+.88*door0, through1=.022+.8*door1;
    const stairs=hall*smooth((p.z-10.74)/1.17)*(1-smooth((p.z-13.58)/1.46));
    const visibility=gate*(1-.38*rear)+office*.136+hall*(.026+.51*coupling+.086*fromGlass);
    return {
      hall,office,stairs,gate,
      feedback:s.terminal||hypot(p.x,p.z-15.28)<Math.min(distance0,distance1)?'terminal':distance1<distance0?'hatch1':'hatch0',
      cutoff:380+16020*visibility,
      gain:gate+office*.84+hall*(.092+.69*coupling+.14*fromGlass),
      duct:hall+gate*through0+office*through1,
      computers:office+hall*through1+gate*.032,
      hatch0:gate+hall+office*through1*.76,
      hatch1:office+hall+gate*through0*.64
    };
  }
  // Frame crossings avoid duplicate sounds at high FPS. Large seeks do not
  // replay the events in between. The lock timing follows the animated latch.
  function makeScore(shot,loop) {
    const rand=random(0x5C21), contacts=[1,2,3,6,7,8,0];
    const lastDoor=[0,0], direction=[0,0];
    let lastChime, lastTerminal, lastLeaf, lastDirection=0;
    let prev=-1, prevClose=-1, prevLights, lastT, stride=.48, foot=0;
    const incidental=[[6.7,'duct','fanR',.208,.82],[17.31,'brace','fanL',.12,.84],
      [24.12,'relay','rack',.093,.71],[33.82,'duct','fanL',.221,1.17],
      [41.44,'brace','fanR',.18,1.13],[49.75,'relay','rack',.136,.92]];
    return (s,speed=0,metal=false,room)=>{
      const {t,age,close,light,burst,lights}=s;
      const dt=t-lastT, v=sat(abs(s.spin)/1.94);
      const moving=!Number.isFinite(dt) || (dt>=0 && dt<.8);
      const fresh=age>=0 && age<.8 && prev<0;
      const crossing=x=>moving && age>=x && (prev<x) && (prev>=0?age-prev<.8:fresh);
      const active=age>=0 && close<0;
      const leaf=sat(s.iris||0), dir=s.irisDirection||0;
      const validTravel=moving && (lastLeaf===undefined||abs(lastLeaf-leaf)<.4);
      const trigger=dir && dir!==lastDirection && validTravel && (dir>0?leaf<.38:leaf>.62);
      // The actuator releases its brake before it accelerates. Pitch follows
      // the derivative of the same cubic used for each rigid blade transform.
      if(trigger){
        shot('irisLift','motor',dir>0?.78:.87,dir>0?.94:1.07);
        if(room?.computers>.1)shot('contact','scanner',.41*room.computers,dir>0?.88:1.13);
      }
      const velocity=dir?4*leaf*(1-leaf):0;
      const glide=sqrt(velocity), track=smooth(leaf);
      const sweep=(dir<0?-1:1)*sin(2*Math.PI*track);
      loop('irisMotor',.72*glide,.52+.61*velocity+(dir<0?.08:0));
      loop('irisL',(.34+.14*sweep)*glide,.53+.62*velocity);
      loop('irisR',(.34-.14*sweep)*glide,.62+.67*velocity);
      if(validTravel&&lastLeaf!==undefined&&(dir||lastDirection)){
        const from=smooth(lastLeaf),step=dir||lastDirection;
        // A frame may straddle more than one guide. Compare displacement,
        // rather than wall time, so that slow motion and low refresh agree.
        for(let i=0;i<20;i++){
          const point=(i+.5)/20;
          if(step>0?from<point&&track>=point:from>point&&track<=point){
            shot('guide'+(i%3),i<5||i>=15?'west':'east',
              .53+.21*velocity,.89+(i%5)*.043+(step<0?.134:0));
          }
        }
        if(!dir&&lastDirection&&(lastDirection>0?leaf===1:leaf===0)){
          const down=lastDirection>0;
          shot(down?'irisSeat':'irisPark',down?'core':'top',down?1.27:.95,1);
          shot('frameRing','motor',down?.37:.32,down?.91:1.126);
          if((room?.computers||0)>.1)shot('contact','scanner',room.computers*.34,down?.715:1.15);
        }
      }
      lastDirection=dir;lastLeaf=leaf;
      if(moving && age<0 && dt>0) {
        for(const [mark,key,emitter,level,pace] of incidental) {
          if(floor((t-mark)/57.82)>floor((lastT-mark)/57.82)) shot(key,emitter,level,pace);
        }
      }
      if(active && crossing(0)) shot('relay','motor',.68,.78);
      // Include a preceding step's impact even if a long frame crossed the boundary.
      if(active && age<26) for(let n=0;n<7;n++) {
        const mark=3.6*n+2.5;
        if(n&&crossing(mark-2.465))shot('contact','motor',.53,.61+n*.026);
        if(crossing(mark+.25*1.1)) shot('release','top',.63,.965+rand()*.07);
        if(crossing(mark+.54*1.1)) {
          shot('spark',contacts[n]===0?'top':contacts[n]<4?'east':'west',.36+.027*n,.93+rand()*.13);
          if((room?.computers||0)>.10)shot('contact','terminal',room.computers*.36,n===6?.75:1.08);
        }
        if(crossing(mark+.64*1.1)){
          shot('slam','top',n===6?1.29:.87+.048*n,n===6?.84:.99-.009*n+rand()*.05);
          if(n>=4)shot('frameRing',n===6?'motor':n===5?'west':'east',.14+.075*(n-4),1.04-.046*(n-4));
        }
      }
      if(active)for(const [at,volume,rate] of [[24.7,.141,1.35],[26.31,.325,1]]){
        for(const [suffix,side,offset,g,pitch] of [
          ['upperL','L',0,1,.96],['upperR','R',.012,.98,1.07],
          ['lowerL','R',.025,.73,1.14],['lowerR','L',.041,.76,.9]
        ])if(crossing(at+offset))shot('purge'+side,suffix,volume*g,rate*pitch);
      }
      if(active && crossing(25.2)) shot('build','core',.87,1.235);
      if(active && crossing(26.4)) shot('breach','jet',1.72,1);
      if(active && crossing(26.45)) shot('pressure','motor',1.23,.97);
      if(active && crossing(26.77)) shot('brace','east',.73,.87);
      if(active && crossing(26.84)) shot('brace','west',.58,.78);
      if(active && crossing(27.27)) shot('return','core',.92,1);
      if(close>=0 && close<.6 && prevClose<0 && moving) shot('close','core',1.05,1);
      if(prevLights!==undefined && lights!==prevLights) shot('relay','rack',.48,lights?.97:.82);
      // Independent long drifts mask loop periodicity. The surge sidechains the room.
      const vacuum=active?smooth((age-26.08)/.10)*(1-smooth((age-26.32)/.11)):0;
      const rise=active?smooth((age-14.4)/10.5)*(1-smooth((age-25.82)/.33)):0;
      const base=(lights?1:.66)*(1-.74*burst-.24*light)*(1-.32*rise-.71*vacuum);
      loop('left',.17*base*(.92+.08*sin(.63*t)),.927);
      loop('right',.139*base*(.9+.10*cos(.48*t)),1.124);
      loop('power',.117*base,1);
      loop('rotary',(.553+.139*rise+.052*sin(t*21))*sqrt(v),.39+.78*v+(s.spin<0?.035:0));
      const charge=active?sat(age/26.4):0;
      loop('sub',(1-.92*vacuum)*max(.09*charge+.18*sqrt(v)+.27*rise,light*(.32+.045*sin(t*2.7))),.84+.23*light+.18*v+.105*rise);
      // A seated iris screens the hiss, but the live connection still
      // transmits its low-frequency vibration through the steel framework.
      const water=light*(.17+.83*(s.transmission??(1-track)**2));
      loop('lakeL',(.303+.048*sin(t*1.83))*water*(1-.59*burst),.83);
      loop('lakeR',(.257+.047*cos(t*1.31))*water*(1-.57*burst),1.129);
      if(room){
        const {duct,computers,hall,office,stairs}=room;
        const breath=(lights?1:.64)*(1-.56*burst);
        loop('ductAir',duct*.231*(.92+.08*sin(.66*t)),.917);
        loop('shaft',duct*(.112+.101*stairs),1.078);
        loop('ballast',duct*.092*breath,1);
        const compressor=1-.48*burst-.38*vacuum-.13*rise;
        loop('officeL',computers*.167*compressor,.923);
        loop('officeR',computers*.202*compressor,1.16);
        for(let i=0;i<2;i++){
          const value=sat(s.doors?.[i]||0), delta=value-lastDoor[i];
          const gain=i?room.hatch1*.78:room.hatch0;
          const emitter='hatch'+i;
          if(!moving||!Number.isFinite(dt)||abs(delta)>.72)direction[i]=0;
          else if(delta!==0){
            const sign=delta>0?1:-1;
            if(direction[i]!==sign)shot('pins',emitter,gain*(sign===1?.83:.61),i?1.18:.93);
            direction[i]=sign;
            if(value===0||value===1){
              shot('dog',emitter,gain*(value<.5?1:.74),i?1.17:.96);
              direction[i]=0;
            }
          }
          lastDoor[i]=value;
          const v=dt>0&&moving?sat(abs(delta)/dt*.97):0;
          loop('move'+i,gain*.45*sqrt(v),(.57+.5*v)*(i?1.09:.93));
        }
        if(!trigger&&moving&&lastChime!==undefined&&
           (s.chime>lastChime||s.terminal&&!lastTerminal)){
          shot('confirm',room.feedback,.48,s.terminal?1:.81);
        }
        if(active&&moving&&office>.2&&crossing(0))shot('seek','terminal',.3,1.08);
        if(moving&&office>.1&&dt>0&&floor(t/13.73)>floor(lastT/13.73))shot('seek','server',.17,.91);
        lastChime=s.chime||0;lastTerminal=!!s.terminal;
      }
      if(speed>.14 && dt>0 && dt<.5) {
        const stairs=s.zone==='stairs';
        stride+=dt*speed/(stairs?.46+.038*speed:.695+.071*speed);
        if(stride>=1){
          stride=stride%1+.065*(rand()-.5);
          shot((stairs?'stair':metal?'tread':'sole')+floor(rand()*5),foot++%2?'footR':'footL',
               (.24+min(4,speed)*.054)*(.83+.29*rand()),.892+.172*rand());
        }
      }else if(speed<=.14) stride=.54;
      prev=age; prevClose=close; lastT=t; prevLights=lights;
    };
  }

  function pose(camera) {
    const p=camera?.position || {x:0,y:1.68,z:9.55};
    const {x,y,z,w}=camera?.quaternion || {x:0,y:0,z:0,w:1};
    return {
      p, right:[1-2*(y*y+z*z),2*(x*y+w*z),2*(x*z-w*y)],
      forward:[-2*(x*z+w*y),-2*(y*z-w*x),2*(x*x+y*y)-1],
      up:[2*(x*y-w*z),1-2*(x*x+z*z),2*(y*z+w*x)],
      glass:smooth((p.z-14.34)/.48), rear:smooth((-p.z-.14)/.84)
    };
  }

  // Delays in metres of extra travel, from the ring supports, wall panels,
  // overhead steel, opposite bulkhead and later multiple reflections.
  const paths=[4.4,8.6,10.4,14.2,17.2,20.8,24.6,29.1,33.0];
  function impulse(ctx){
    const rate=ctx.sampleRate, rand=random(1024);
    const ir=ctx.createBuffer(2,Math.round(1.95*rate),rate);
    for(let c=0;c<2;c++) {
      const b=ir.getChannelData(c);
      paths.forEach((m,k)=>{
        const i=Math.round((m+rand()*.42)*rate/343);
        b[i]=(k%2?1:-1)*.52/(1+.24*k);
        b[i+1]=b[i]*.54;
        b[i+2]=b[i]*.23;
      });
      let a=0, d=0;
      for(let i=0;i<b.length;i++){
        const t=i/rate, e=smooth((t-.029)/.062)*exp(-t*3.65);
        a+=(rand()*2-1-a)*.52;
        d+=(a-d)*.09;
        b[i]+=e*(.018*a*exp(-t*4.2)+.043*d)*sqrt(48000/rate);
      }
    }
    return ir;
  }

  // Render the cache away from the graphics thread in standalone HTML, too.
  function prepare(){
    if(samples) return Promise.resolve(samples);
    if(!root.Worker || !root.Blob) return Promise.resolve().then(makeBank);
    return new Promise(resolve=>{
      let worker, address;
      function finish(bank){
        if(worker) worker.terminate();
        if(address) URL.revokeObjectURL(address);
        resolve(samples=bank || makeBank());
      }
      try {
        const code=[
          'const R=32000,tau=Math.PI*2,{min,max,abs,sin,cos,exp,sqrt,floor,hypot}=Math;',
          'const sat='+sat+',smooth='+smooth+',random='+random+'; let samples;',
          makeBank.toString(),
          'const b=makeBank(); self.postMessage(b,Object.values(b).map(v=>v.buffer));'
        ].join('\n');
        address=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
        worker=new Worker(address);
        worker.onmessage=e=>finish(e.data);
        worker.onerror=e=>{e.preventDefault();finish()};
      } catch(_) {finish()}
    });
  }
  function makeAudio(){
    const ready=prepare(), Context=root.AudioContext || root.webkitAudioContext;
    let ctx, master, volume=.75, initialized=false, score, jet, lowpass, gateLevel, longRoom, shortRoom, tower;
    const nodes={}, loops={}, buffers={}, live=new Set();
    const target=(param,value,k=.032)=>param.setTargetAtTime(value,ctx.currentTime,k);
    function setup(bank){
      for(const [key,data] of Object.entries(bank)){
        const buffer=ctx.createBuffer(1,data.length,R);
        buffer.getChannelData(0).set(data);
        buffers[key]=buffer;
      }
      const bus=ctx.createGain(), reverb=ctx.createConvolver();
      master=ctx.createGain();
      master.gain.value=0;
      lowpass=ctx.createBiquadFilter();
      lowpass.type='lowpass'; lowpass.Q.value=-.8; lowpass.frequency.value=16500;
      reverb.normalize=false;
      reverb.buffer=impulse(ctx);
      longRoom=ctx.createGain();longRoom.gain.value=.32;
      gateLevel=ctx.createGain();
      const comp=ctx.createDynamicsCompressor();
      comp.threshold.value=-11; comp.knee.value=9; comp.ratio.value=8;
      comp.attack.value=.002; comp.release.value=.24;
      // Only gate machinery and air are behind glass. Local sounds, keys and
      // feet remain clear. Share the long diffuse tail with the tall stairwell.
      lowpass.connect(gateLevel).connect(bus);
      bus.connect(reverb).connect(longRoom).connect(comp);
      bus.connect(comp).connect(master).connect(ctx.destination);
      shortRoom=ctx.createGain();shortRoom.gain.value=0;
      tower=ctx.createGain();tower.gain.value=0;
      for(const [seconds,pan,level,dest] of [
        [.009,-.61,.14,shortRoom],[.015,.68,.124,shortRoom],[.027,-.13,.089,shortRoom],
        [.043,.54,.138,tower],[.076,-.49,.117,tower],[.113,.16,.071,tower]
      ]){
        const tap=ctx.createDelay(.15), image=ctx.createStereoPanner(), gain=ctx.createGain();
        tap.delayTime.value=seconds;image.pan.value=pan;gain.gain.value=level;
        bus.connect(tap).connect(image).connect(gain).connect(dest);
      }
      shortRoom.connect(comp);tower.connect(comp);
      for(const [key,def] of Object.entries(layout)){
        if(def){
          const [x,y,z,near,roll,hrtf]=def;
          const p=ctx.createPanner();
          p.panningModel=hrtf?'HRTF':'equalpower';
          p.distanceModel='inverse'; p.refDistance=near; p.rolloffFactor=roll;
          if(p.positionX){ p.positionX.value=x;p.positionY.value=y;p.positionZ.value=z; }
          else p.setPosition(x,y,z);
          p.connect(gateSources.has(key)?lowpass:bus); nodes[key]=p;
        }else{
          const p=ctx.createStereoPanner();
          p.pan.value=key==='footL'?-.21:.21;
          p.connect(bus); nodes[key]=p;
        }
      }
      jet=nodes.jet;
      for(const [id,[key,emitter]] of Object.entries(beds)){
        const src=ctx.createBufferSource(), gain=ctx.createGain();
        src.buffer=buffers[key]; src.loop=true;
        gain.gain.value=0;
        src.connect(gain).connect(nodes[emitter]);
        src.start(0,id==='right'||id==='lakeR'?1.39:0);
        loops[id]={src,gain};
      }
      score=makeScore((key,emitter,level,rate)=>{
        if(live.size>=24) return;
        const src=ctx.createBufferSource(), gain=ctx.createGain();
        src.buffer=buffers[key]; src.playbackRate.value=rate;
        gain.gain.value=level;
        src.connect(gain).connect(nodes[emitter]);
        live.add(src);
        src.onended=()=>{src.disconnect();gain.disconnect();live.delete(src)};
        src.start();
      },(id,level,rate)=>{
        const {src,gain}=loops[id];
        target(gain.gain,level,id==='rotary'||id==='sub'||id.startsWith('iris')?.021:.073);
        target(src.playbackRate,rate);
      });
      initialized=true;
      target(master.gain,volume,.13);
    }
    function start(){
      if (!Context) return;
      if(!ctx) {
        try {
          ctx=new Context({latencyHint:'interactive'});
          ready.then(bank=>{if(ctx && ctx.state!=='closed') setup(bank)})
            .catch(error=>console.warn('Audio unavailable',error));
        }catch(error){console.warn('Audio context unavailable',error);return}
      }
      if(ctx.state!=='running') return ctx.resume().catch(()=>{});
    }
    function update(s,camera,speed,metal){
      if(!initialized || ctx.state!=='running') return;
      const {p,forward,up,glass,rear}=pose(camera), l=ctx.listener;
      if(l.forwardX){
        const set=(a,b,c,x,y,z)=>{a.value=x;b.value=y;c.value=z};
        set(l.positionX,l.positionY,l.positionZ,p.x,p.y,p.z);
        set(l.forwardX,l.forwardY,l.forwardZ,...forward);
        set(l.upX,l.upY,l.upZ,...up);
      }else{
        l.setPosition(p.x,p.y,p.z);
        l.setOrientation(...forward,...up);
      }
      const z=.35+s.burst*3.98;
      if(jet.positionZ) target(jet.positionZ,z,.018);
      else jet.setPosition(0,3.16,z);
      const room=acoustics(s,p,glass,rear);
      target(lowpass.frequency,room.cutoff,.048);
      target(gateLevel.gain,room.gain,.047);
      target(longRoom.gain,.32*room.gate+.085*room.hall+.15*room.stairs+.064*room.office,.096);
      target(shortRoom.gain,.91*room.hall+.62*room.office,.082);
      target(tower.gain,room.stairs,.073);
      score(s,speed,metal,room);
    }
    function setVolume(value){volume=sat(value);if(master)target(master.gain,volume)}
    function suspend(){if(ctx?.state==='running') return ctx.suspend().catch(()=>{})}
    function resume(){if(ctx && ctx.state!=='running') return ctx.resume().catch(()=>{})}
    return {start,setVolume,update,suspend,resume};
  }

  // Capture route. Rendering is deterministic, independent of GPU frame time.
  // Distances, cue points and sources match the browser mixer. Headphones are
  // replaced by equal-power stereo and a lightweight feedback delay network.
  function renderWav(duration, stateAt) {
    const bank=makeBank(), rate=48000, frames=Math.round(duration*rate);
    if(!Number.isSafeInteger(frames) || frames<1 || frames>rate*900) throw RangeError('WAV duration');
    const out=Buffer.alloc(44+frames*4), l=new Float32Array(frames), r=new Float32Array(frames);
    const tracks=[], elements={};
    function voice(key,where,level,pace,loop=false,delay=0){
      const v={samples:bank[key],where,level,pace,loop,phase:delay*R,l:0,r:0,last:0};
      tracks.push(v);
      return v;
    }
    for (const [id,[key,where]] of Object.entries(beds)){
      elements[id]=voice(key,where,0,1,true,(id==='right'||id==='lakeR')?1.39:0);
    }
    const play=makeScore(voice,(id,amp,rate)=>{
      const v=elements[id];
      v.level+=(amp-v.level)*(id==='rotary'||id==='sub'||id.startsWith('iris')?.54:.22);
      v.pace+=(rate-v.pace)*.45;
    });
    const lines=[1553,1877,2311,2741].map(n=>new Float32Array(n));
    const feedback=lines.map(a=>exp(-a.length*3.65/rate));
    const damp=[0,0,0,0], readers=[0,0,0,0], input=new Float32Array(5000);
    const early=paths.map(d=>Math.round(d/343*rate));
    let lpL=0, lpR=0, slow=0;
    for(let i=0;i<frames;i+=800) {
      const t=i/rate, data=stateAt(t), s=data.s || data;
      const {p,right,glass,rear}=pose(data.camera);
      const n=min(800,frames-i);
      const room=acoustics(s,p,glass,rear);
      play(s,data.walkingSpeed,data.onMetal,room);
      for (let k=tracks.length-1;k>=0;k--){
        const v=tracks[k], b=v.samples, loc=layout[v.where];
        let pan=v.where==='footL'?-.21:.21, level=v.level;
        const filtered=gateSources.has(v.where);
        const filter=filtered?1-exp(-tau*room.cutoff/rate):1;
        if(filtered) level*=room.gain;
        if(loc){
          const x=loc[0]-p.x, y=loc[1]-p.y, z=loc[2]-p.z+(v.where==='jet'?s.burst*3.98:0);
          const distance=max(.001,sqrt(x*x+y*y+z*z));
          pan=max(-1,min(1,(right[0]*x+right[1]*y+right[2]*z)/distance));
          level*=loc[3]/(loc[3]+loc[4]*max(0,distance-loc[3]));
        }
        const endL=level*sqrt(.5-.5*pan), endR=level*sqrt(.5+.5*pan);
        if(!v.loop && v.phase===0){v.l=endL;v.r=endR}
        const dL=(endL-v.l)/n, dR=(endR-v.r)/n, step=v.pace*R/rate;
        if(v.loop && level<1e-6 && v.l+v.r<1e-6) {
          v.phase=(v.phase+n*step)%b.length;
          continue;
        }
        for(let j=0;j<n;j++){
          if(v.phase>=b.length){
            if(!v.loop){tracks.splice(k,1);break}
            v.phase-=b.length;
          }
          const index=floor(v.phase), f=v.phase-index;
          const sample=b[index]*(1-f)+b[index+1===b.length?0:index+1]*f;
          v.last+=(sample-v.last)*filter;
          l[i+j]+=v.last*v.l;r[i+j]+=v.last*v.r;
          v.l+=dL;v.r+=dR;v.phase+=step;
        }
      }
      const wet=room.gate+.3*room.hall+.53*room.stairs+.2*room.office;
      const damping=1-.31*room.office-.19*room.hall+.154*room.stairs;
      const filter=1-exp(-tau*17800/rate);
      for(let j=i;j<i+n;j++){
        const dry=(l[j]+r[j])*.5;
        input[j%input.length]=dry;
        let eL=0, eR=0, total=0;
        for(let k=0;k<early.length;k++){
          const h=input[(j+input.length-early[k])%input.length]/(1+.24*k);
          if(k%2===0) eL+=h; else eR+=h;
        }
        for(let k=0;k<4;k++){
          damp[k]+=(lines[k][readers[k]]-damp[k])*.61;
          total+=damp[k];
        }
        for(let k=0;k<4;k++){
          lines[k][readers[k]]=dry+(total*.5-damp[k])*feedback[k]*damping;
          readers[k]=(readers[k]+1)%lines[k].length;
        }
        const sumL=l[j]+.105*eL+.084*wet*(damp[0]+damp[2]);
        const sumR=r[j]+.105*eR+.084*wet*(damp[1]+damp[3]);
        lpL+=(sumL-lpL)*filter;
        lpR+=(sumR-lpR)*filter;
        const peak=max(abs(lpL),abs(lpR));
        slow=max(slow*.99991,peak);
        const limiter=1/(1+max(0,slow-.30)*1.1);
        const fade=smooth(j/(rate*.32))*smooth((frames-j)/(rate*.78))*limiter*1.65;
        out.writeInt16LE(Math.round(31200*Math.tanh(fade*lpL)),44+j*4);
        out.writeInt16LE(Math.round(31200*Math.tanh(fade*lpR)),46+j*4);
      }
    }
    out.write('RIFF',0);out.writeUInt32LE(out.length-8,4);
    out.write('WAVEfmt ',8);out.writeUInt32LE(16,16);
    out.writeUInt16LE(1,20);out.writeUInt16LE(2,22);
    out.writeUInt32LE(rate,24);out.writeUInt32LE(rate*4,28);
    out.writeUInt16LE(4,32);out.writeUInt16LE(16,34);
    out.write('data',36);out.writeUInt32LE(frames*4,40);
    return out;
  }
  function renderCinema(duration=144,mode='cinema',start=0) {
    const {newCamera}=require('./core.js'), {makeCamera}=require('./camera.js');
    const {timeline}=require('./clock.js'), camera=newCamera(), rig=makeCamera(camera);
    return renderWav(duration,elapsed=>{
      const t=elapsed+start, s=timeline(t,mode);
      rig.update(1/60,s,mode,t);
      camera.prepare(1920,1080);
      return {s,camera};
    });
  }
  if(typeof module!=='undefined' && module.exports) module.exports={renderWav,renderCinema,makeAudio};
  root.makeAudio=makeAudio;
})(globalThis);
