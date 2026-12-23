'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),here=n=>path.resolve(root,n);
const get=n=>fs.readFileSync(here(n),'utf8').replace(/^\uFEFF/,'');
let js=['clock','core','gpu','deck','industry','room','ring','fluid','camera','audio','surface','post','renderer','probes','irradiance','baked','operations','passage','views4','facility','iris','vapour','tour','main'];
let out=get('src/layout.html').replace('<!--APP-->',()=>js.map(name=>{
 let txt=get('src/'+name+'.js');
 new vm.Script(txt,{filename:name+'.js'});
 return '<script>\n'+txt.replace(/<\/script/gi,'<\\/script')+'\n</script>';
}).join('\n'));
if(out.includes('\ufffd')||/<script[^>]+src=/.test(out))throw Error('Invalid encoding or unresolved resource');
fs.mkdirSync(here('outputs'),{recursive:true});
fs.writeFileSync(here(process.env.SGC_OUT||'outputs/Stargate-Command-v4.6.html'),out);
console.log('Built',Buffer.byteLength(out),'bytes');
