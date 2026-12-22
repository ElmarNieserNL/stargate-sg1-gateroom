const fs = require('node:fs'),vm = require('node:vm');
const stub=new Proxy({}, {get(){return ()=>stub}});
const fx={document:{createElement(){return {getContext(){return stub}}}}};
vm.createContext(fx);
for(let f of ['core','deck'])vm.runInContext(fs.readFileSync(process.argv[2]&&f==='deck'? process.argv[2]:'src/'+f+'.js','utf8'),fx);
vm.runInContext('let obj=new Group();makeDeck(obj);this.root=obj',fx);
let nm=new Map(),bad=0,zero=0,c=0,t=0,v=0;
fx.root.traverse(o=>{
 if(!o.isMesh)return;
 const g=o.geometry,p=g.attributes.position.array,n=g.attributes.normal.array,i=g.index.array;
 const k=o.material.userData.kind||0, val=nm.get(o.material)||{k,tris:0};
 c++;t+=i.length/3;v+=p.length/3;val.tris+=i.length/3;nm.set(o.material,val);
 if(![...p,...n].every(Number.isFinite))bad++;
 for(let j=0;j<i.length;j+=3){let a=3*i[j],b=3*i[j+1],d=3*i[j+2],x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],X=p[d]-p[a],Y=p[d+1]-p[a+1],Z=p[d+2]-p[a+2];
 if (Math.hypot(y*Z-Y*z,z*X-Z*x,x*Y-X*y)<1e-10)zero++}
});
console.log({c,t,v,m:nm.size,bad,zero});console.log([...nm.values()].sort((a,b)=>b.tris-a.tris).slice(0,12));
if(bad||zero)process.exitCode=1;
