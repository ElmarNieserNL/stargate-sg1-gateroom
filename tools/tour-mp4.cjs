'use strict';
// A small ISO BMFF writer for this project's constant-rate, non-reordered
// AVC+AAC stream. Length-prefixed NALs and raw AAC come from WebCodecs.
// Keep encoded payloads on disk. One sample per chunk permits easy interleaving.
const fs=require('node:fs'),assert=require('node:assert/strict');
const zeros=n=>Buffer.alloc(n),text=s=>Buffer.from(s,'ascii');
const u32=(...values)=>{let b=zeros(values.length*4);values.forEach((v,i)=>b.writeUInt32BE(v,i*4));return b};
const u16=(...values)=>{let b=zeros(values.length*2);values.forEach((v,i)=>b.writeUInt16BE(v,i*2));return b};
const u8=(...values)=>Buffer.from(values);
const box=(tag,...children)=>Buffer.concat([u32(8+children.reduce((n,a)=>n+a.length,0)),text(tag),...children]);
const atom=(tag,flags,...children)=>box(tag,u32(flags),...children);
const matrix=u32(65536,0,0,0,65536,0,0,0,0x40000000);
function descriptor(id,...parts){
 const data=Buffer.concat(parts);assert(data.length<128);
 return Buffer.concat([u8(id,data.length),data]);
}
function header(tracks,seconds,outsize){
 const movieTime=Math.round(seconds*48000);
 const mvhd=atom('mvhd',0,u32(0,0,48000,movieTime,65536),u16(256),zeros(10),matrix,zeros(24),u32(3));
 const track=(t,index)=>{
  const video=index===0,id=index+1,w=t.width||0,h=t.height||0;
  const tkhd=atom('tkhd',7,u32(0,0,id,0,movieTime),zeros(8),u16(0,0,video?0:256,0),matrix,u32(w*65536,h*65536));
  const count=t.chunks.length;
  const mdhd=atom('mdhd',0,u32(0,0,t.rate,count*t.step),u16(0x55c4,0));
  const hdlr=atom('hdlr',0,u32(0),text(video?'vide':'soun'),zeros(12),text(video?'Control Room\0':'SGC Stereo\0'));
  const media=video?atom('vmhd',1,zeros(8)):atom('smhd',0,zeros(4));
  const dinf=box('dinf',atom('dref',0,u32(1),atom('url ',1)));
  const entry=Buffer.concat([zeros(6),u16(1)]);
  let sample;
  if(video){
   sample=box('avc1',entry,zeros(16),u16(w,h),u32(72*65536,72*65536,0),u16(1),zeros(32),u16(24,65535),box('avcC',t.desc));
  }else{
   const decoder=descriptor(4,u8(0x40,0x15,0,0x10,0),u32(t.bitrate,t.bitrate),descriptor(5,t.desc));
   const es=descriptor(3,u16(id),u8(0),decoder,descriptor(6,u8(2)));
   sample=box('mp4a',entry,zeros(8),u16(2,16,0,0),u32(48000*65536),atom('esds',0,es));
  }
  const keys=t.chunks.map((s,k)=>s.key?k+1:0).filter(Boolean);
  const stbl=box('stbl',atom('stsd',0,u32(1),sample),atom('stts',0,u32(1,count,t.step)),
   atom('stsc',0,u32(1,1,1,1)),atom('stsz',0,u32(0,count,...t.chunks.map(s=>s.size))),
   atom('stco',0,u32(count,...t.chunks.map(s=>s.dest))),video?atom('stss',0,u32(keys.length,...keys)):zeros(0));
  const edit=box('edts',atom('elst',0,u32(1,movieTime,0),u16(1,0)));
  return box('trak',tkhd,edit,box('mdia',mdhd,hdlr,box('minf',media,dinf,stbl)));
 };
 const ftyp=box('ftyp',text('isom'),u32(512),text('isomiso2avc1mp41'));
 return Buffer.concat([ftyp,box('moov',mvhd,...tracks.map(track)),u32(8+outsize),text('mdat')]);
}
function mux(output,tracks,seconds){
 const order=[];
 for (const t of tracks){
  assert(t.chunks.length&&t.desc?.length,'Missing encoded samples or decoder configuration');
  assert(t.chunks[0].key,'Track must start with a key sample');
  let src=0;
  for(let i=0;i<t.chunks.length;i++){
   const s=t.chunks[i];s.src=src;s.dest=0;s.path=t.path;s.time=i*t.step/t.rate;src+=s.size;
   if(i)assert(t.chunks[i-1].ts<s.ts,'Unexpected reordered encoder output');
   order.push(s);
  }
  assert.equal(src,fs.statSync(t.path).size);
  assert(Math.abs(t.chunks.length*t.step/t.rate-seconds)<.045,'Duration mismatch');
 }
 order.sort((a,b)=>a.time-b.time);
 const bytes=order.reduce((n,s)=>n+s.size,0);
 const start=header(tracks,seconds,bytes).length;
 assert(start+bytes<0xffffffff,'Chunk offsets exceed 32 bits');
 let pos=start;for(const s of order){s.dest=pos;pos+=s.size}
 const srcs=new Map(),fd=fs.openSync(output,'w'),tmp=zeros(Math.max(...order.map(s=>s.size)));
 try {
  for(const t of tracks)srcs.set(t.path,fs.openSync(t.path,'r'));
  fs.writeFileSync(fd,header(tracks,seconds,bytes));
  for (const s of order){
   assert.equal(fs.readSync(srcs.get(s.path),tmp,0,s.size,s.src),s.size);
   assert.equal(fs.writeSync(fd,tmp,0,s.size),s.size);
  }
 } finally {
  for(const input of srcs.values())fs.closeSync(input);
  fs.closeSync(fd);
 }
 assert.equal(fs.statSync(output).size,start+bytes);
}
module.exports={mux};
