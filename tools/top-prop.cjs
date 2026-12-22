'use strict';
// Detached SFX assembly, white photographic sweep and diffuse studio cards.
// The only meshes and texture maps sent to WebGL are the actual render meshes.
const fs=require('fs'),path=require('path'),sharp=require('sharp');
const {chromium}=require('playwright');
process.chdir(path.join(__dirname,'..'));
const dir='qa/sfx',size=734,scale=2;
fs.mkdirSync(dir,{recursive:true});
fs.mkdirSync('work',{recursive:true});
const vertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 pigment;
layout(location=3) in vec2 coord;
uniform mat4 vp;
uniform vec3 offset;
out vec3 p,n,c;
out vec2 uv;
void main(){
 p=position-vec3(0.,3.066,0.);
 n=normal;c=pigment;uv=coord;
 p.y+=offset.z;
 gl_Position=vp*vec4(p+vec3(offset.xy,0.),1.);
}`;
const frag=`#version 300 es
precision highp float;
uniform vec3 eye;
uniform int part;
uniform sampler2D albedo,relief;
in vec3 p,n,c;
in vec2 uv;
out vec4 color;
void main(){
 vec3 tex=texture(albedo,uv).rgb;
 vec3 normal=normalize(n+(texture(relief,uv).rgb*2.-1.)*.22);
 vec3 view=normalize(eye-p);
 vec3 reflection=reflect(-view,normal);
 float side=max(dot(normal,normalize(vec3(-.72,.44,.7))),0.);
 float top=max(dot(normal,normalize(vec3(.67,.86,.54))),0.);
 float strip=pow(max(0.,dot(reflection,normalize(vec3(.42,.14,1.)))),12.);
 float key=.42+.54*side+.47*top;
 float fem=pow(max(0.,1.-max(0.,dot(view,normal))),4.);
 vec3 base=vec3(.220,.232,.249)*c*key*(.26+tex);
 float spec=.005+.007*strip+.08*fem;
 if(part==1||part==3){
   float d=-p.y,x=abs(p.x),z=p.z;
   vec3 tint=vec3(.99,.88,.71)*(.57+.57*tex);
   if(part==1){
     float rim=smoothstep(.002,.016,x-.139+.331*d)*smoothstep(0.,.016,.285-.603*d-x);
     base=mix(vec3(.49,.13,.024),vec3(.88,.344,.056),rim)*tint*key;
   }else{
     float wall=smoothstep(.0,.03,.111-.349*d-x)*smoothstep(.0,.035,d+.039);
     float foot=smoothstep(.099,.222,d);
     vec3 resin=mix(vec3(.215,.012,.002),vec3(.678,.101,.006),wall);
     base=mix(resin,vec3(.059,.002,.001),foot)*tint*key;
     if(normal.y>.94){
       base=vec3(.52,.097,.048)*key*tint*(.24+2.2*c.r);
       spec+=.017;
     }
   }
   spec+=.022*pow(max(0.,reflection.y),2.)+.008*strip+.015*fem;
   spec+=.116*pow(max(0.,dot(reflection,normalize(vec3(-.39,.23,1.)))),39.);
   if(part==3&&normal.z>.83)spec+=.051*(1.-smoothstep(.0001,.00155,abs(d-.034)));
 }
 color=vec4(pow(clamp(base+spec,0.,1.),vec3(.4545)),1.);
}`;
// Horizontal viewing angle, elevation, roll, target (mm), distance and
// width at the focal plane in mm. Positive X looks from the right.
const cameras={
  '01':[1.06,-2.58,-0.93,[11.58,-168.46,278],3497.22,681.59],
  '02':[-16.32,8.54,-0.94,[-1.4,-159.15,280],3498.32,644.98],
  '03':[16.26,12.92,-0.6,[16.23,-162.95,270],3341.8,672.63],
  '04':[3.3,8.26,-1.67,[10.66,-291.17,277],921.94,351.44],
  '05':[204.02,10.93,-5.53,[-51.69,-147.72,207],1079.94,584.28],
  '06':[-49.26,8.26,-1.13,[0.46,-183.71,230],3497.96,558.89],
  '07':[35.57,44.54,8.02,[-16.89,-127.51,187],682.94,793.86],
  '08':[-3.72,-13.29,2.04,[-1.17,-171.46,277],653.52,675.7,true]
};
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
   const page=await browser.newPage();
   await page.setContent('<canvas id="canvas" width="'+(size*scale)+'" height="'+(size*scale)+'"></canvas>');
   for(const name of ['core','ring'])await page.addScriptTag({content:fs.readFileSync('src/'+name+'.js','utf8')});
   await page.evaluate(({vertex,frag})=>{
     const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:true});
     const program=gl.createProgram();
     for(const [kind,text] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,frag]]){
       const s=gl.createShader(kind);gl.shaderSource(s,text);gl.compileShader(s);
       if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
       gl.attachShader(program,s);
     }
     gl.linkProgram(program);
     if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
     gl.useProgram(program);
     const uni=name=>gl.getUniformLocation(program,name);
     gl.clearColor(1,1,1,1);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);
     const assembly=makeRing(new Group()).root.children;
     const objects=['Register | clamp','Clasp light 0','Register | lens carriage','Register | lens'].map(name=>{
       const m=assembly.find(e=>e.name==='SGC | '+name);
       const vao=gl.createVertexArray();gl.bindVertexArray(vao);
       ['position','normal','color','uv'].forEach((a,i)=>{
         const attrib=m.geometry.attributes[a],buf=gl.createBuffer();
         gl.bindBuffer(gl.ARRAY_BUFFER,buf);
         gl.bufferData(gl.ARRAY_BUFFER,attrib.array,gl.STATIC_DRAW);
         gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,attrib.itemSize,gl.FLOAT,false,0,0);
       });
       const indices=Uint32Array.from(m.geometry.index.array);
       gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
       const maps=[m.material.map,m.material.normalMap].map(t=>{
         const tex=gl.createTexture(),{data,width,height}=t.image;
         gl.bindTexture(gl.TEXTURE_2D,tex);
         gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,data);gl.generateMipmap(gl.TEXTURE_2D);
         return tex;
       });
       return {vao,maps,count:indices.length};
     });
     gl.uniform1i(uni('albedo'),0);gl.uniform1i(uni('relief'),1);
     window.take=([az,el,roll,t,l,w,explode=false])=>{
       const a=az*Math.PI/180,e=el*Math.PI/180,L=l/1000;
       t=t.map(v=>v*.001);
       const eye=[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)].map((q,i)=>t[i]+q*L);
       const vp=mul(perspective(360/Math.PI*Math.atan(w/(2*l)),1,.04,5),
          mul(rotation({x:0,y:0,z:roll*Math.PI/180}),look(eye,t)));
       gl.uniformMatrix4fv(uni('vp'),false,vp);gl.uniform3fv(uni('eye'),eye);
       gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
       objects.forEach(({vao,maps,count},i)=>{
         gl.bindVertexArray(vao);gl.uniform1i(uni('part'),i);
         gl.uniform3f(uni('offset'),0,explode?(i<=1?-.046:i===2?.031:.1177):0,i<=1?.024:-.026);
         maps.forEach((tex,n)=>{gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,tex)});
         gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0);
       });
       if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL error while rendering SFX assembly');
       return canvas.toDataURL('image/png').split(',')[1];
     };
   },{vertex,frag});
   const pairs=[],renders=[];
   for(const [name,pose] of Object.entries(cameras)){
     const data=await page.evaluate(spec=>take(spec),pose);
     const buf=await sharp(Buffer.from(data,'base64')).resize(size).jpeg({quality:97}).toBuffer();
     fs.writeFileSync(dir+'/'+name+'.jpg',buf);
     const i=Number(name)-1,left=(i%2)*780,top=Math.floor(i/2)*394;
     const small=await sharp(buf).resize(386).png().toBuffer();
     renders.push({input:small,left:(i%4)*390,top:Math.floor(i/4)*390});
     const ref='refs/sfx-'+Number(name)+'.jpg';
     if(fs.existsSync(ref))pairs.push({input:await sharp(ref).resize(386).png().toBuffer(),left,top});
     pairs.push({input:small,left:left+390,top});
   }
   const sheet=(height,images,path)=>sharp({create:{width:1556,height,channels:3,background:'#222'}})
      .composite(images).jpeg({quality:95}).toFile(path);
   await sheet(776,renders,dir+'/sheet.jpg');
   await sheet(1568,pairs,'work/sfx-proof.jpg');
   fs.writeFileSync(dir+'/poses.json',JSON.stringify(cameras,null,2));
 }finally{await browser.close()}
})();
