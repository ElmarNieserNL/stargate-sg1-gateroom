const fs=require('fs'),sharp=require('sharp');
(async()=>{
let [dir,pattern,w,n]=process.argv.slice(2);w=+w||336;n=+n||4;let h=Math.round(w*.5625),items=[];
for(const name of fs.readdirSync(dir).filter(f=>new RegExp(pattern).test(f)).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}))){
 const input=await sharp(dir+'/'+name).resize(w,h,{fit:'contain'}).jpeg().toBuffer().catch(()=>null);
 if(input){let k=items.length/2,top=Math.floor(k/n)*(h+18),left=(k%n)*w;
 items.push({input,top,left},{input:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="18"><text x="5" y="13" fill="#ddd" font-size="12">'+name+'</text></svg>'),top:top+h,left})}
}
await sharp({create:{width:w*n,height:Math.ceil(items.length/2/n)*(h+18),channels:3,background:'#13171a'}}).composite(items).jpeg({quality:91}).toFile(dir+'/sheet.jpg')
})();
