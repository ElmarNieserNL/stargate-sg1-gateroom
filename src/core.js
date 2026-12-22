'use strict';
// A self-contained, column-major WebGL scene kit. Metres, right handed, +Y up.
class V3 {
 constructor(x=0,y=0,z=0){this.set(x,y,z)}
 set(x,y,z,w){this.x=x;this.y=y;this.z=z;if(w)this.order=w;return this}
 setScalar(n){return this.set(n,n,n)}
 clone(){return new V3(this.x,this.y,this.z)}
 copy(o){return this.set(o.x,o.y,o.z)}
 toArray(){return [this.x,this.y,this.z]}
}
const sub3=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
unit=a=>{let l=Math.hypot(...a)||1;return a.map(v=>v/l)};
function ident(){return new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])}
function mul(A,B){let C=new Float32Array(16);for(let i=0;i<16;i+=4)for(let j=0;j<4;j++)C[i+j]=A[j]*B[i]+A[4+j]*B[i+1]+A[8+j]*B[i+2]+A[12+j]*B[i+3];return C}
function basis(x,y,z,t){return new Float32Array([...x,0,...y,0,...z,0,...t,1])}
function rotation(r){
 let a=Math.cos(r.x),b=Math.sin(r.x),c=Math.cos(r.y),d=Math.sin(r.y),e=Math.cos(r.z),f=Math.sin(r.z);
 if(r.order==='YXZ')return basis([c*e+d*b*f,a*f,-d*e+c*b*f],[-c*f+d*b*e,a*e,d*f+c*b*e],[d*a,-b,c*a],[0,0,0]);
 return basis([c*e,a*f+b*d*e,b*f-a*d*e],[-c*f,a*e-b*d*f,b*e+a*d*f],[d,-b*c,a*c],[0,0,0]);
}
function model(o){let m=o.fixed||rotation(o.rotation);if(!o.fixed){
 for(let j=0;j<3;j++){m[j]*=o.scale.x;m[4+j]*=o.scale.y;m[8+j]*=o.scale.z}
 m[12]=o.position.x;m[13]=o.position.y;m[14]=o.position.z
 }return m}
function inverseRigid(m){let p=m.slice(12,15),a=[m[0],m[1],m[2]],b=[m[4],m[5],m[6]],c=[m[8],m[9],m[10]];return basis([a[0],b[0],c[0]],[a[1],b[1],c[1]],[a[2],b[2],c[2]],[-dot(a,p),-dot(b,p),-dot(c,p)])}
function look(p,t){let z=unit(sub3(p,t)),x=unit(cross([0,1,0],z));return inverseRigid(basis(x,cross(z,x),z,p))}
function perspective(fov,aspect,n=.035,f=50){let k=1/Math.tan(fov*Math.PI/360);return new Float32Array([k/aspect,0,0,0,0,k,0,0,0,0,-(f+n)/(f-n),-1,0,0,-2*f*n/(f-n),0])}
function newCamera(){return {position:new V3(0,1.65,11),rotation:new V3().set(0,0,0,'YXZ'),quaternion:{x:0,y:0,z:0,w:1},fov:56,scale:new V3(1,1,1),updateProjectionMatrix(){},prepare(w,h,jx=0,jy=0){
 let m=model(this);this.view=inverseRigid(m);this.projection=perspective(this.fov,w/h);this.projection[8]=2*jx/w;this.projection[9]=2*jy/h;this.vp=mul(this.projection,this.view);
 let {x,y,z}=this.rotation,a=Math.cos(x/2),b=Math.sin(x/2),c=Math.cos(y/2),d=Math.sin(y/2),e=Math.cos(z/2),f=Math.sin(z/2);
 this.quaternion={x:b*c*e+a*d*f,y:a*d*e-b*c*f,z:a*c*f-b*d*e,w:a*c*e+b*d*f}
 }}}
class Group {
 constructor(){this.position=new V3();this.rotation=new V3();this.scale=new V3(1,1,1);this.children=[];this.userData={};this.visible=true}
 add(...objs){for(let o of objs){o.parent=this;this.children.push(o)}return this}
 traverse(fn){fn(this);for(let c of this.children)c.traverse(fn)}
}
class Color{
 constructor(c=0xffffff,g,b){if(g!=null)this.setRGB(c,g,b);else this.set(c)}
 setRGB(r,g,b){this.r=r;this.g=g;this.b=b;return this}
 set(c){if(c instanceof Color)return this.copy(c);if(typeof c==='string')c=parseInt(c.replace('#',''),16);return this.setRGB(...[16,8,0].map(i=>Math.pow(((c>>i)&255)/255,2.2)))}
 copy(c){return this.setRGB(c.r,c.g,c.b)}
 clone(){return new Color(this)}
 toArray(){return [this.r,this.g,this.b]}
 multiplyScalar(v){return this.setRGB(this.r*v,this.g*v,this.b*v)}
}
class Standard{
 constructor(o={}){Object.assign(this,{metalness:0,roughness:.7,emissiveIntensity:1,opacity:1,transparent:false,depthWrite:true,userData:{},normalScale:new V3(1,1,1)},o);this.color=new Color(o.color);this.emissive=new Color(o.emissive??0)}
 clone(){return new Standard({...this,userData:{...this.userData}})}
}
function mat(color,metalness=.1,roughness=.55,emissive=0,emissiveIntensity=1){return new Standard({color,metalness,roughness,emissive,emissiveIntensity})}
class Attribute {constructor(array,itemSize){this.array=Array.isArray(array)?new Float32Array(array):array;this.itemSize=itemSize;this.count=array.length/itemSize}}
class Geometry {
 constructor(){this.attributes={};this.index=null}
 setAttribute(name,a){this.attributes[name]=a;return this}
 setIndex(a){this.index=a.array?a:{array:a};return this}
 computeBoundingSphere(){}
}
class Mesh extends Group {constructor(g,m){super();this.geometry=g;this.material=m;this.isMesh=true}}
class Texture{constructor(data,width,height){this.image=width?{data,width,height}:data;this.repeat=new V3(1,1);this.needsUpdate=true}}
const THREE={Group,Mesh,MeshStandardMaterial:Standard,BufferGeometry:Geometry,BufferAttribute:Attribute,Float32BufferAttribute:Attribute,Vector3:V3,Vector2:V3,Color,DataTexture:Texture,CanvasTexture:Texture,RGBAFormat:6408,DoubleSide:2,SRGBColorSpace:'srgb',RepeatWrapping:10497,LinearFilter:9729,LinearMipmapLinearFilter:9987};
if(typeof window!=='undefined')window.THREE=THREE;
function geom(p,n,u,i){return new Geometry().setAttribute('position',new Attribute(p,3)).setAttribute('normal',new Attribute(n,3)).setAttribute('uv',new Attribute(u,2)).setIndex(i)}
// Bevels are real planar faces shared by three sides of each corner.
const primitiveCache=new Map();
function beveled(w,h,d,r){
 let key=[w,h,d,r].join('|');if(primitiveCache.has(key))return primitiveCache.get(key);
 let half=[w/2,h/2,d/2],p=[],n=[],u=[],i=[];r=Math.min(r,...half.map(x=>x*.96));
 function face(q,axis,uv=[[0,0],[1,0],[1,1],[0,1]]){
 let a=p.length/3,flip=dot(cross(sub3(q[1],q[0]),sub3(q[2],q[0])),axis)<0;
 for(let j=0;j<q.length;j++){p.push(...q[j]);n.push(...axis);u.push(...uv[j])}
 for(let j=2;j<q.length;j++)i.push(a,a+(flip?j:j-1),a+(flip?j-1:j))
 }
 for(let a=0;a<3;a++)for(let s of [-1,1]){
 let v=(a+1)%3,l=(a+2)%3;if(a===0){v=2;l=1}
 let ax=[0,0,0];ax[a]=s;
 face([[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>{let pt=[];pt[a]=s*half[a];pt[v]=x*(half[v]-r)*(a!==1?s:1);pt[l]=y*(half[l]-r);return pt}),ax);
 }
 if(r>0){
 for(let a=0;a<3;a++)for(let s of [-1,1])for(let t of [-1,1]){
 let v=(a+1)%3,l=(a+2)%3,ax=[0,0,0];ax[v]=s;ax[l]=t;
 face([[-1,0],[1,0],[1,1],[-1,1]].map(([x,y])=>{let pt=[];pt[a]=x*(half[a]-r);pt[v]=s*(half[v]-y*r);pt[l]=t*(half[l]-(1-y)*r);return pt}),unit(ax))
 }
 for(let x of [-1,1])for(let y of [-1,1])for(let z of [-1,1]){let ax=[x,y,z];face([0,1,2].map(j=>half.map((v,k)=>(v-(j===k?0:r))*ax[k])),unit(ax))}
 }
 let g=geom(p,n,u,i);primitiveCache.set(key,g);return g
}
function b(parent,m,x,y,z,w,h,d,r=0){let obj=new Mesh(beveled(w,h,d,r),m);obj.position.set(x,y,z);parent.add(obj);return obj}
function cylinder(r,len,N){
 let key=['c',r,len,N].join('|');if(primitiveCache.has(key))return primitiveCache.get(key);
 let p=[],n=[],u=[],i=[];
 for(let j=0;j<=N;j++){
 let t=2*Math.PI*j/N,x=Math.cos(t),y=Math.sin(t),a=j*4;
 for(let s of [-1,1]){p.push(r*x,r*y,s*len/2,r*x,r*y,s*len/2);n.push(x,y,0,0,0,s);u.push(j/N,(s+1)/2,x*.5+.5,y*.5+.5)}
 if(j<N)i.push(a,a+4,a+2,a+2,a+4,a+6);
 if(j>1&&j<N)i.push(1,a+1,a-3,3,a-1,a+3)
 }
 let g=geom(p,n,u,i);primitiveCache.set(key,g);return g
}
function pipe(parent,m,p,q,r,N=12){
 let v=sub3(q,p),z=unit(v),x=unit(cross(Math.abs(z[1])>.98?[1,0,0]:[0,1,0],z)),y=cross(z,x);
 let mesh=new Mesh(cylinder(r,Math.hypot(...v),N),m);mesh.fixed=basis(x,y,z,q.map((a,i)=>(a+p[i])/2));parent.add(mesh);return mesh
}
if(typeof module!=='undefined')module.exports={newCamera,THREE};
