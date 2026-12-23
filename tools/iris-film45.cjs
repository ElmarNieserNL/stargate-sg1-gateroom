'use strict';
// node tools/iris-film45.cjs [width=1920] [quality=5] [fps=30]
// A custom camera track for the normal WebGL scene, using the existing
// tour encoder, MP4 verifier and spatial mixer. The release HTML stays intact.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const {capture}=require('./tour-export.cjs');
const {renderWav}=require('../src/audio.js');
const {newCamera}=require('../src/core.js'),{makeCamera}=require('../src/camera.js');
const root=path.resolve(__dirname,'..'),file=name=>path.resolve(root,name);
const clock=vm.runInNewContext(fs.readFileSync(file('src/clock.js'),'utf8')+
  '\n({stateAt,irisPose,driveSeconds})');

// Shared by the 60 Hz PCM mixer and the frame renderer. Only the time of the
// drive and the gate is dilated. The motor, individual guide cues and impact
// are resynthesized at the new positions, retaining their original pitches.
function shot(t,driveSeconds){
  const sat=x=>Math.max(0,Math.min(x,1));
  const travel=sat((t-.7)/driveSeconds)-sat((t-3.6)/driveSeconds);
  const slow=t>=6.5;
  const phase=slow?sat((t-7)/(4*driveSeconds)):travel;
  const dir=phase>0&&phase<1?(!slow&&t>=3.6?-1:1):0;
  const age=30+(slow?6.5+(t-6.5)*.25:t);
  const ease=x=>{x=sat(x);return x*x*(3-2*x)};
  const pan=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
  let eye,target,fov;
  if(!slow){
    // Both end stops, uninterrupted. Keep the line of sight on the axis.
    const u=ease(t/6.5);
    eye=[0,3.16,6.86-.91*u];target=[0,3.16,.11];fov=47;
  }else if(t<11.4){
    // See the bearing shoes and full sweep at forty-five degrees.
    const u=ease((t-6.5)/5.7);
    eye=pan([3.68,3.14,3.95],[3.17,3.46,2.28],u);
    target=pan([0,3.16,.11],[.44,3.22,.11],u);fov=56;
  }else{
    // Follow the moving noses towards the common tip, clearing the rim.
    const u=ease((t-11.4)/5.25);
    eye=pan([1.98,3.72,.94],[1.18,3.44,.55],u);
    target=pan([.96,3.4,.11],[.47,3.25,.11],u);fov=39;
  }
  return {eye,target,fov,age,phase,dir,slow};
}

function install(canvas,captureFrame,shot){
  // Compose a two-line caption outside the actual WebGL passes. This canvas
  // has precisely the source size. The underlying scene never gets scaled.
  canvas.id='filmSource';
  const presentation=document.createElement('canvas');
  presentation.id='screen';presentation.hidden=true;document.body.appendChild(presentation);
  const g=presentation.getContext('2d',{alpha:false});
  window.tourFrame=(t,w,h,q)=>{
    const v=shot(t,driveSeconds);
    const s=irisPose(stateAt(v.age,v.age),v.phase,v.dir);
    s.doors=[0,0];s.terminal=true;
    captureFrame({...v,s},w,h,q);
    if(presentation.width!==w||presentation.height!==h){
      presentation.width=w;presentation.height=h;
    }
    g.drawImage(canvas,0,0);
    g.save();g.scale(w/1920,h/1080);
    const grad=g.createRadialGradient(117,1060,0,117,1060,500);
    grad.addColorStop(0,'rgba(3,10,16,.78)');grad.addColorStop(1,'rgba(3,10,16,0)');
    g.fillStyle=grad;g.fillRect(0,548,620,532);
    g.shadowColor='rgba(0,0,0,.65)';g.shadowBlur=5*w/1920;
    g.fillStyle='#ffae5d';g.fillRect(82,927,44,4);
    g.font='600 21px "Segoe UI",sans-serif';g.letterSpacing='3px';
    g.fillText('IRIS',143,937);g.letterSpacing='0px';
    g.fillStyle='#f7f9fc';g.font='600 38px "Segoe UI",sans-serif';
    g.fillText(v.slow?'¼×':'1×',80,990);
    g.font='400 32px "Segoe UI",sans-serif';
    g.fillText(v.slow?'Vertraagd':'Normale snelheid',155,989);
    g.restore();
  };
}

function sound(seconds){
  const camera=newCamera(),rig=makeCamera(camera);
  return renderWav(seconds,t=>{
    const v=shot(t,clock.driveSeconds);
    rig.setLook(...v.eye,...v.target);camera.fov=v.fov;camera.prepare(1920,1080);
    const s=clock.irisPose(clock.stateAt(v.age,v.age),v.phase,v.dir);
    return {s:{...s,doors:[0,0],zone:'gate',terminal:true},camera};
  });
}

async function film(width=1920,q=5,fps=30){
  const seconds=17,full=width===1920&&fps===30&&!process.env.SGC_VIEW;
  const work=file(full?'qa/iris45-film':'qa/iris45-proof');
  const output=file(full?'outputs/Stargate-Command-v4.5-Iris.mp4':'qa/iris45-preview.mp4');
  const original=fs.readFileSync(file(process.env.SGC_VIEW||'outputs/Stargate-Command-v4.5.html'),'utf8');
  const hook='window.tourFrame=(t,w,h,q)=>captureFrame(tour.sample(t),w,h,q);';
  assert.equal(original.split(hook).length,2,'Expected one tour hook');
  const html=path.join(work,'film.html');
  fs.mkdirSync(work,{recursive:true});
  fs.writeFileSync(html,original.replace(hook,()=>'('+install+')(canvas,captureFrame,'+shot+');'));
  const audio=sound(seconds);
  let peak=0;
  for(let i=44;i<audio.length;i+=2)peak=Math.max(peak,Math.abs(audio.readInt16LE(i)));
  assert(peak>100&&peak<32767,'Empty or clipped audio');
  console.log('Stereo peak',peak,'output',output);
  return capture({width,seconds,q,fps,work,output,html,audio});
}
if(require.main===module)film(...process.argv.slice(2).map(Number)).catch(e=>{console.error(e);process.exitCode=1});
module.exports={film,shot};
