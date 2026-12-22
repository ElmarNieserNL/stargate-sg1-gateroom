'use strict';
// A three-minute edit. Each shot has its own dolly, aim point and focal length.
// The world clock, GL capture and offline sound mix share this sampling function.
function makeTour(){
 const shots=[];
 function shot(end,from,to,aim,aimEnd,fov,endFov=fov,steps=false){
  shots.push({start:shots.at(-1)?.end||0,end,from,to,aim,aimEnd,fov,endFov,steps})
 }
 const gate=[0,3.16,0],door=[-4.4,1.42,8.8],desk=[0,2.1,15.25],stairs=[-12.6,2.15,13.7];
 shot(8,[1.27,1.79,11.75],[-1.27,1.67,10.84],gate,[-.62,3.06,0],39,42);
 shot(15,[-1.35,1.67,10.61],[-2.63,1.62,8.88],[-3.9,1.82,7.36],door,55,54,true);
 shot(20,[-3.49,1.57,8.22],[-3.55,1.38,7.89],[-4.18,1.33,7.595],[-4.18,1.33,7.595],36,31);
 shot(29,[-2.32,1.62,8.78],[-8.94,1.55,8.83],door,[-14.3,1.47,8.61],55,59,true);
 shot(36,[-8.94,1.55,8.83],[-12.35,1.58,8.74],[-14.88,1.55,8.6],[-12.53,1.53,4.42],60,56,true);
 shot(41,[-12.39,1.56,6.99],[-12.06,1.49,6.35],[-11.23,1.57,6.14],[-11.21,1.44,6.04],48,45);
 shot(48,[-12.67,1.52,6.72],[-12.59,1.61,10.62],[-12.54,1.68,12.49],stairs,59,61,true);
 shot(55,[-12.59,1.65,10.62],[-12.57,2.718,14.58],stairs,[-12.37,2.65,17.4],61,62,true);
 shot(61,[-12.6,2.718,14.58],[-11.49,2.70,16.18],[-12.32,2.65,17.4],[-4.79,2.47,16.2],62,56,true);
 shot(67,[-11.49,2.7,16.18],[-7.18,2.62,16.21],[-4.79,2.47,16.2],[-4.79,2.44,16.2],56,62,true);
 shot(75,[-7.18,2.62,16.21],[-2.67,2.71,16.48],[-4.79,2.44,16.2],[1,2.39,16.3],62,57,true);
 shot(82,[-2.66,2.71,16.48],[-.16,2.72,16.59],[1,2.39,16.3],[.58,2.71,13.16],57,48,true);
 shot(88,[.13,2.74,16.53],[.44,2.63,16.31],[.03,2.73,13.05],desk,48,38);
 shot(95,[.21,2.48,16.08],[-.03,2.35,15.87],desk,desk,37,33);
 shot(101,[-2.3,2.62,16.37],[-1.74,2.58,16.29],[-1.44,2.1,15.02],[-1.1,2.19,15.02],43,40);
 shot(108,[.64,2.85,15.81],[.22,2.76,16.11],gate,[0,3.32,0],35,30);
 shot(113,[-.42,2.53,16.26],[.08,2.42,16.10],desk,desk,38,33);
 shot(118,[-3.61,5.51,2.64],[-3.09,5.67,2.26],[-2.47,5.2,.29],[-2.51,5.77,.25],52,49);
 shot(121,[.18,2.69,16.81],[-.14,2.72,16.81],[0,2.4,0],[0,2.31,0],36,35);
 shot(123,[.82,2.445,15.77],[.675,2.386,15.693],[.618,1.945,15.23],[.618,1.945,15.25],36,32);
 shot(126,[.36,2.92,16.21],[-.16,2.82,15.96],gate,gate,32,28);
 shot(132,[-.7,2.68,16.33],[-2.6,2.7,16.43],[.06,2.98,7],[-4.8,2.43,16.18],52,61,true);
 shot(140,[-2.6,2.7,16.43],[-11.86,2.718,16.23],[-4.8,2.43,16.18],[-13,2.41,15.8],61,60,true);
 shot(145,[-12.53,2.718,16.19],[-12.56,2.718,13.67],[-12.6,1.46,11.5],[-12.55,1.33,9.43],59,62,true);
 shot(152,[-12.56,2.718,13.67],[-12.64,1.65,8.97],[-12.55,1.33,9.43],[-6.02,1.58,8.68],62,58,true);
 shot(159,[-12.64,1.65,8.97],[-7.16,1.61,8.79],[-6.02,1.58,8.68],[-3.88,1.52,8.84],58,61,true);
 shot(168,[-7.16,1.61,8.79],[-1.67,1.66,8.75],[-3.88,1.52,8.84],[0,3.16,0],61,50,true);
 shot(174,[-1.67,1.66,8.75],[.12,2.04,7.71],gate,gate,50,41);
 shot(180,[.12,2.04,7.71],[.69,1.81,10.24],gate,gate,41,39);
 function sample(t){
  t=clamp(t,0,180);
  const a=shots.find(r=>r.end>t)||shots.at(-1),d=a.end-a.start,f=(t-a.start)/d,k=f-.56*Math.sin(f*2*Math.PI)/(2*Math.PI);
  const interp=(v,w)=>v.map((x,j)=>x+(w[j]-x)*k);
  let eye=interp(a.from,a.to),target=interp(a.aim,a.aimEnd);
  // Keep the pivot speed even on the way out. A linear interpolation of
  // two distant targets can otherwise whip across the near end of a shot.
  if([36,61,82,88,132,152,168].includes(a.end)){
   const angles=(p,q)=>{
    const [x,y,z]=q.map((v,i)=>v-p[i]);return [Math.atan2(x,-z),Math.atan2(y,Math.hypot(x,z))]
   };
   const [u,p]=angles(a.from,a.aim),[v,q]=angles(a.to,a.aimEnd);
   const yaw=u+Math.atan2(Math.sin(v-u),Math.cos(v-u))*k,pitch=p+(q-p)*k;
   target=[eye[0]+Math.sin(yaw),eye[1]+Math.tan(pitch),eye[2]-Math.cos(yaw)]
  }
  let [x,y,z]=eye;
  if((t>=48&&t<=55)||(t>=145&&t<=152)){
    const level=1.65+1.068*clamp((z-11.65)/1.8);
    if(a.end===152)target[1]+=level-eye[1];
    eye[1]=level
  }
  const zone=z>14.2&&x>=-4.79?'control':x<-4.4?(z>11.1&&z<14.15?'stairs':'hall'):'gate';
  const s=stateAt(t,t<91?-1:t-91,-1,true,1);
  const seal=clamp((t-122.6)/driveSeconds)-clamp((t-171)/driveSeconds);
  irisPose(s,seal,seal>0&&seal<1?(t<150?1:-1):0);
  const drive=start=>smooth(.087,.945,(t-start)/2.42);
  s.doors=[drive(19.8)-drive(31)+drive(157.15),drive(65.45)-drive(77)+drive(132.1)-drive(141)];
  s.terminal=t>=87&&t<=114;s.zone=zone;s.chime=+(t>=87)+ +(t>=91);
  let walkingSpeed=a.steps?Math.hypot(...a.from.map((v,i)=>v-a.to[i]))/d*(1-.56*Math.cos(f*2*Math.PI)):0;
  return {s,eye,target,fov:a.fov+(a.endFov-a.fov)*k,walkingSpeed,onMetal:zone==='stairs'}
 }
 return {sample,shots}
}
