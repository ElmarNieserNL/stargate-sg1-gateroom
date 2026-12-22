'use strict';
// node tools/prop-section.cjs [1..6|live]
// Intersect the actual render triangles with two vertical planes. All units in m.
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
process.chdir(path.join(__dirname,'..'));
const step=process.argv[2]||'live',dir='qa/prop'+step;
fs.mkdirSync(dir,{recursive:true});
assert.match(step,/^(?:[1-6]|live)$/);
const fx=new Function(['src/core.js','src/clock.js',step==='live'?'src/ring.js':'snapshots/prop'+step+'.js']
  .map(file=>fs.readFileSync(file,'utf8')).join('\n')+'\nreturn {ring:makeRing(new Group()),sim:stateAt};')();
const parts=fx.ring.root.children;
const meta={vertices:0,triangles:0,bytes:0,draws:0,materials:[],inverted:0,collapsed:0,clockChecks:0};
const planes=[.017,.19],paths=planes.map(()=>[]),projection=[[],[]];
function p2(p){return p.map(n=>n.toFixed(2)).join(' ')}
const bounds={};
for(let obj of parts){
  const geo=obj.geometry,a=geo.attributes,pos=a.position.array,normal=a.normal.array,id=geo.index.array;
  for(let attr of Object.values(a))assert.ok(attr.array.every(Number.isFinite));
  assert.ok(id.every(i=>i>=0&&i<a.position.count));
  const rec={part:obj.name,triangles:id.length/3,vertices:a.position.count,collapsed:0,inverted:0,kind:obj.material.userData.kind||0};
  meta.vertices+=rec.vertices;meta.triangles+=rec.triangles;meta.bytes+=rec.vertices*44+id.length*4;meta.draws++;
  const reg=obj.name.includes('Register')||obj.name.includes('Clasp light 0');
  const hue=obj.name.includes('Address')?'#5ea1e2':obj.name.includes('clamp')?'#80ccc6':obj.name.includes('carriage')?'#d1e4dc':obj.name.match(/light|lens/)?'#ff955f':'#8190a3';
  const min=[99,99,99],max=[-99,-99,-99];
  for(let t=0;t<id.length;t+=3){
    const tri=[];
    for(let i=0;i<3;i++){
      const offset=3*id[t+i],v=[pos[offset],pos[offset+1],pos[offset+2]];
      tri.push(v);
      for(let a=0;a<3;a++){min[a]=Math.min(min[a],v[a]);max[a]=Math.max(max[a],v[a])}
    }
    const [A,B,C]=tri,b=B.map((n,i)=>n-A[i]),c=C.map((n,i)=>n-A[i]);
    const n=[b[1]*c[2]-b[2]*c[1],b[2]*c[0]-b[0]*c[2],b[0]*c[1]-b[1]*c[0]];
    const len=Math.hypot(...n);
    if(len<1e-12)rec.collapsed++;
    else if(n.reduce((s,v,i)=>s+v*normal[3*id[t]+i],0)<0)rec.inverted++;
    if(reg){
      for(let i=0;i<2;i++){
        if(n[2-i]<.0000002)continue;
        const depth=tri.reduce((s,p)=>s+p[2-i],0)/3;
        const d=tri.map(v=>p2([440+v[0]*840,i===0?254+(3.066-v[1])*840:817+(v[2]-.20)*840]));
        projection[i].push([depth,'<path fill="'+hue+'" fill-opacity="'+(Math.max(.15,n[2-i]/len)*.7+.15).toFixed(2)+'" d="M'+d.join('L')+'Z"/>']);
      }
    }
    if(Math.max(A[1],B[1],C[1])<2.26)continue;
    planes.forEach((plane,i)=>{
      const pts=[];
      for(let j=0;j<3;j++){
        const a=tri[j],b=tri[(j+1)%3];
        if((a[0]<plane)===(b[0]<plane))continue;
        const u=(plane-a[0])/(b[0]-a[0]),y=a[1]+u*(b[1]-a[1]),z=a[2]+u*(b[2]-a[2]);
        pts.push(p2([1110+i*490+z*728,245+(3.066-y)*728]));
      }
      if(pts.length===2)paths[i].push('<path stroke="'+hue+'" d="M'+pts.join('L')+'"/>');
    });
  }
  meta.inverted+=rec.inverted;meta.collapsed+=rec.collapsed;
  meta.materials.push(rec);
  if(reg)bounds[obj.name]=[min,max];
}
meta.restBounds=bounds;
const dynamic=parts.filter(p=>p.userData.dynamic);
assert.equal(dynamic.length,5);
const [wheel,clamp,lens,ribs,glass]=dynamic;
if(step==='4'||step==='5'||step==='6'||step==='live'){
  const W=wheel.geometry.attributes,rot=2*Math.PI/39;
  meta.symbols=[];
  const mm=n=>Math.round(n*1e4)/10;
  for(let n=0;n<39;n++){
    const theta=n*rot,s=Math.sin(theta),c=Math.cos(theta);
    let minX=1,maxX=-1,minY=3,maxY=-1,z=0,count=0;
    for(let i=0;i<W.position.count;i++){
      const [x,y,h]=W.position.array.subarray(i*3,i*3+3);
      if(h<.143)continue;
      const r=x*s+y*c,t=x*c-y*s;
      if(!(r>2.42&&Math.abs(t)<Math.tan(rot/2)*r))continue;
      minX=Math.min(minX,t);maxX=Math.max(maxX,t);minY=Math.min(minY,r);maxY=Math.max(maxY,r);z=Math.max(z,h);
      count++;
    }
    assert.ok(count>0);
    assert.ok(minX>-.2&&maxX<.2&&minY>2.45&&maxY<2.711);
    meta.symbols.push({number:n+1,widthMm:mm(maxX-minX),heightMm:mm(maxY-minY),depthMm:mm(z-.135),xMm:mm(.5*(minX+maxX)),rMm:mm(.5*(minY+maxY)),vertices:count});
  }
}
for(let step=0;step<7;step++)for(let f=0;f<=71;f++){
  const age=3.6*step+2.5+f*1.1/72;
  const s=fx.sim(age,age);
  fx.ring.update(s,3);
  assert.equal(clamp.position.y,ribs.position.y);
  assert.equal(lens.position.y,glass.position.y);
  assert.equal(wheel.rotation.z,s.angle);
  assert.ok(lens.position.y<=.0831&&clamp.position.y>=-.0941);
  if(f===32){assert.ok(clamp.position.y<-.0939);assert.ok(lens.position.y>.0829)}
  meta.clockChecks++;
}
const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1880" height="1030" viewBox="0 0 1880 1030">'
 +'<rect width="100%" height="100%" fill="#111923"/><g fill="#e7edf1" font-family="Arial, sans-serif">'
 +'<text x="64" y="61" font-size="31" font-weight="bold">Bovenste chevron in rust</text>'
 +'<text x="64" y="99" font-size="19" fill="#b0bfce">De aanzichten en snijlijnen komen rechtstreeks uit de driehoeken van het model. Maten in mm.</text>'
 +'<g font-size="21"><text x="64" y="145">Vooraanzicht van het bewegende deel</text><text x="64" y="731">Bovenaanzicht</text>'
 +'<text x="885" y="145">A · 17 mm rechts van de as</text><text x="1375" y="145">B · 190 mm rechts van de as</text></g>'
 +projection.map(a=>a.sort((a,b)=>a[0]-b[0]).map(b=>b[1]).join('')).join('')
 +'<g fill="none" stroke-width="1.4">'+paths.flat().join('')+'</g>'
 +'<g font-size="18"><text x="107" y="676">Dwarsstroken en vlakke voet zijn afzonderlijk gemodelleerd.</text>'
 +planes.map((v,i)=>'<path d="M'+(440+840*v)+' 158v462" stroke="#f8e6ab" stroke-width="1.2" stroke-dasharray="7 6"/><text x="'+(431+840*v)+'" y="642">'+(i?'B':'A')+'</text>').join('')
 +'<text x="886" y="850" fill="#80ccc6">V-klem</text><text x="1015" y="850" fill="#d1e4dc">Lenshouder</text><text x="1180" y="850" fill="#ff955f">Hars</text><text x="1284" y="850" fill="#5ea1e2">Symboolbaan</text><text x="1460" y="850" fill="#afbecb">Vaste mantel</text>'
 +'<text x="886" y="893">Links in elke doorsnede ligt de achterzijde van de ring.</text>'
 +'<text x="886" y="923">De snijlijnen tonen ook de overlappende bevestigingsdelen.</text></g>'
 +'<path d="M64 951h1750" stroke="#415365"/><text x="64" y="990" font-size="17" fill="#b0bfce">SG-1   /   Ringstudie   /   Eigen reconstructie   /   De dieptematen en verborgen lagering zijn geschat.</text></g></svg>';
fs.writeFileSync(dir+'/section.svg',svg);
fs.writeFileSync(dir+'/geometry.json',JSON.stringify(meta,null,2));
console.log(JSON.stringify(meta));
