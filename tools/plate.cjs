const fs=require('fs'),sharp=require('sharp');const args=process.argv.slice(2),n=Number(process.env.PER||4),w=Number(process.env.W||424);
const refs=JSON.parse(fs.readFileSync('tools/reference.json','utf8').replace(/^\uFEFF/,''));
(async()=>{for(let i=0;i<refs.length;i+=n){let out=[],top=0;for(let [id,file] of refs.slice(i,i+n)){
let sources=args.map(c=>c==='refs'?'refs/'+file:'qa/'+c+'/'+id+'.jpg');
let m=await sharp(sources[0]).metadata(),h=Math.round(w*m.height/m.width);
for(let [j,f] of sources.entries()){if(!fs.existsSync(f))continue;
out.push({input:await sharp(f).resize(w,h,{fit:'contain'}).png().toBuffer(),top,left:j*(w+4)}) }
top+=h+5}
fs.mkdirSync('work',{recursive:true});await sharp({create:{width:(w+4)*args.length,height:top,channels:3,background:'#37393d'}}).composite(out).jpeg({quality:94}).toFile('work/'+args.join('-')+'-'+(i/n+1)+'.jpg')}})();
