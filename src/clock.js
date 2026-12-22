'use strict';
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
function smooth(a,b,t){let u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
// Indexed ring track, in radians. A step always ends at the exact tooth.
const addresses=[27,7,15,32,12,30,1], rad=2*Math.PI/39;
function indexRoute(addresses){
let teeth=[0];for(let i=0;i<7;i++){
 let n=addresses[i]-1,a=teeth[i],sign=i%2?1:-1;
 while((n-a)*sign<5)n+=sign*39;
 while((n-a)*sign>43)n-=sign*39;
 teeth.push(n);
}
return teeth
}
const destinations=[['Abydos',addresses],['Chulak',[9,2,23,15,37,20,1]],['Basis van Apophis',[20,18,11,38,10,32,1]]].map(([name,glyphs])=>({name,glyphs,track:indexRoute(glyphs)}));
const teeth=destinations[0].track;
function stateAt(t,age=-1,close=-1,lights=true,destination=0){
 const route=destinations[destination],teeth=route.track;
 if(close>=1.6){age=close=-1}
 let active=age>=0, step=active&&age<25.2?Math.min(6,Math.floor(age/3.6)):-1;
 let x=age-step*3.6,lock=step>=0&&x>=2.5?clamp((x-2.5)/1.1):-1;
 let u=clamp(x/2.5),a=step<0?(active?0:teeth[0]):teeth[step]+(teeth[step+1]-teeth[step])*smooth(0,1,u);
 let spin=step>=0?rad*(teeth[step+1]-teeth[step])*6*u*(1-u)/2.5:0;
 let locked=step<0?(active?7:0):step+(lock>=.54?1:0);
 let burst=smooth(26.4,27.1,age)*(1-smooth(27.1,28.22,age)),fade=1-smooth(.06,1.36,close);
 let light=(.085*smooth(25.24,26.36,age)+.915*smooth(26.37,26.9,age))*fade;
 // Suppress the work lights fractionally while the motor is under load.
 let hit=lock<.54?0:Math.exp(-(lock-.54)*13);
 let anticipation=smooth(19.2,25.15,age)*(1.-smooth(26.36,26.67,age));
 let bus=1.-.042*hit-.053*clamp(Math.abs(spin)*.39)-.176*anticipation;
 let shake=(.15+.018*locked)*hit+.72*burst+(.34*smooth(26.38,26.67,age)+.12*smooth(26.66,27.1,age))*(1-smooth(27.15,28.98,age));
 let label=!active?'Stand-by':close>=0?'Verbinding sluiten':step>=0?(lock>=0?'Vergrendeling':'Adres kiezen'):age<26.4?'Energieopbouw':age<28.55?'Vortex':'Verbonden';
 return irisPose({t,age,close,lights,step,lock,angle:a*rad,spin,locked,burst,light,shake,bus,fade,label,address:route.name,glyphs:route.glyphs});
}
function timeline(t,mode='cinema',lights=true){
 let start=mode==='bench'?4:54,end=mode==='bench'?34:134;
 return stateAt(t,t<start?-1:t-start,t<end?-1:t-end,lights)
}
if(typeof module!=='undefined')module.exports={stateAt,timeline};


// Phase runs in drive time. One source of truth for the live driver,
// screen, mechanical audio, offline tour and free-frame inspections.
const driveSeconds=2.16;
function irisPose(s,u=0,dir=0){
 s.iris=clamp(u);s.irisDirection=dir;
 s.irisState=dir>0?'IRIS_CLOSING':dir<0?'IRIS_OPENING':u>=1?'IRIS_CLOSED':'IRIS_OPEN';
 const a=smooth(0,1,s.iris);
 s.transmission=(1.-a)*(1.-a);
 s.illumination=s.light*(.018+.982*s.transmission);
 return s
}
function irisDriver(){
 let phase=0,dir=0;
 return {
  get phase(){return phase}, get moving(){return !!dir},
  sample:s=>irisPose(s,phase,dir),
  set(u,direction=0){phase=clamp(u);dir=phase>0&&phase<1?(direction||1):0},
  toggle(age,close){
   if(dir||close>=0||age>=0&&age<28.55)return false;
   dir=phase>=.5?-1:1;
   return true
  },
  tick(dt){
   if(!dir||dt<=0)return;
   phase=clamp(phase+dir*dt/driveSeconds);
   if(phase===0||phase===1)dir=0
  }
 }
}
