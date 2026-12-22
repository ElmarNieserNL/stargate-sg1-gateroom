'use strict';
// Re-render the independent two-second group starting at the specified keyframe via
// node tools/tour-export.cjs 1920 2 3 24 156
// then node tools/tour-repair4.cjs 156. Only needed for early exports with a missing sample.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{mux}=require('./tour-mp4.cjs');
const source='qa/tour-film',patch='qa/tour-test',start=Number(process.argv[2]||156),out='qa/tour-aligned';
const read=d=>JSON.parse(fs.readFileSync(d+'/encoded.json'));
const a=read(source),b=read(patch),video=a.tracks[0],seg=b.tracks[0],audio=a.tracks[1],fps=video.rate;
assert.equal(fps,24);assert.equal(seg.rate,fps);assert.equal(b.seconds,2);assert.equal(a.seconds,180);
assert.deepEqual(video.desc,seg.desc);
const begin=video.chunks.findIndex(s=>s.ts===start*1e6&&s.key);
const next=video.chunks.findIndex(s=>s.ts===(start+2)*1e6&&s.key);
assert(begin>=0&&next>begin);assert.equal(seg.chunks.length,fps*2);assert(seg.chunks[0].key);
fs.mkdirSync(out,{recursive:true});
const src=fs.readFileSync(video.path),local=fs.readFileSync(seg.path);
const at=n=>video.chunks.slice(0,n).reduce((a,c)=>a+c.size,0);
const encoded=Buffer.concat([src.subarray(0,at(begin)),local,src.subarray(at(next))]);
video.path=path.resolve(out,'avc.dat');fs.writeFileSync(video.path,encoded);
video.chunks.splice(begin,next-begin,...seg.chunks.map(c=>({...c,ts:c.ts+start*1e6})));
assert.equal(video.chunks.length,a.seconds*fps);assert.equal(at(video.chunks.length),encoded.length);
assert.equal(audio.chunks.length,Math.ceil(a.seconds*48000/1024));
for(let t of a.tracks){
 t.desc=Buffer.from(t.desc.data);
 for(let [i,c] of t.chunks.entries()){
  assert(c.size>0);if(t===video)assert(Math.abs(i*1e6/fps-c.ts)<1);
  if(i)assert(c.ts>t.chunks[i-1].ts)
 }
}
const dest=out+'/Stargate-Command-v4.0-Rondleiding.mp4';
fs.writeFileSync(out+'/encoded.json',JSON.stringify(a));mux(dest,a.tracks,a.seconds);
const proof={start,duration:a.seconds,width:video.width,height:video.height,fps,q:3,bytes:fs.statSync(dest).size,video:video.chunks.length,audio:audio.chunks.length,originalGroupFrames:next-begin,replacementGroupFrames:seg.chunks.length,maxTimestampErrorUs:Math.max(...video.chunks.map((s,i)=>Math.abs(i*1e6/fps-s.ts)))};
fs.writeFileSync(out+'/proof.json',JSON.stringify(proof,null,2));console.log(proof);

