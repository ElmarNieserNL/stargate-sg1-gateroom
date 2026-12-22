'use strict';
// Four bleed ports on the clamps. The packets are spherical volumes moving
// in world space. Emission age comes entirely from the gate clock, including photo seeks.
function makeVents(gl,eddies){
 const plume=program(gl,`
 uniform mat4 view,projection;
 uniform float age,shock;
 uniform int count;
 out vec2 disk;
 flat out vec3 centre;
 flat out float radius,life,opacity,depth;
 float rnd(float f){return fract(sin(f*34.47)*584.187);}
 void main(){
   const vec2 quad[6]=vec2[](vec2(-1,-1),vec2(1,-1),vec2(1,1),vec2(-1,-1),vec2(1,1),vec2(-1,1));
   int port=gl_InstanceID/count;
   bool high=(port%2)==1;
   float s=port<2?-1.:1.;
   vec3 base=high?vec3(s*2.602445,5.44099,.353):vec3(s*3.413885,3.17822,.353);
   vec3 dir=high?vec3(-s*.563,.826,.21):vec3(s*.118,.993,.23);
   int packet=gl_InstanceID%count;
   float k=float(packet)/float(count-1),seed=float(gl_InstanceID)+18.71;
   bool pilot=k<.25;
   float start=pilot?24.70+k*.63:26.31+(k-.25)*.55;
   life=age-start-.023*float(port)-.008*rnd(seed);
   if(life<0.||life>2.12){gl_Position=vec4(3.,3.,3.,1.);return;}
   vec3 noise=vec3(rnd(seed*2.7),rnd(seed*.68),rnd(seed*.3))-.5;
   float drive=(pilot?.39:.89)*(1.-exp(-life*3.21));
   float roll=life*3.1+float(port)*1.74+start*7.8;
   float puff=smoothstep(.04,.77,life);
   centre=base+drive*dir+vec3(.022*s*life*life,life*(.294+noise.y*.31),.023*life);
   centre+=puff*(noise*.376+vec3(.149*sin(roll),.081*cos(roll),.137*sin(roll*1.52)));
   centre+=shock*vec3(.095*s,.051,.172)*smoothstep(.0,.56,life);
   radius=(.032+(.286+.087*noise.x)*life+.054*puff)*(pilot?.73:1.);
   opacity=(pilot?.155:.213)*smoothstep(0.,.062,life)*(1.-smoothstep(.19,2.1,life));
   opacity*=exp(-life*1.21)*24./float(count);
   disk=quad[gl_VertexID];vec4 p=view*vec4(centre,1.);depth=-p.z;
   p.xy+=disk*radius;gl_Position=projection*p;
 }`,`
 precision highp sampler3D;
 uniform sampler3D turbulence;
 uniform sampler2D depthTex;
 uniform mat4 view;
 uniform vec2 extent;
 uniform vec3 light;
 uniform float age;
 in vec2 disk;
 flat in vec3 centre;
 flat in float radius,life,opacity,depth;
 out vec4 result;
 void main(){
   float d=1.-dot(disk,disk);if(d<=0.)discard;
   float z=texture(depthTex,gl_FragCoord.xy/extent).r;
   float contact=(1.75/(50.-z*49.965)-depth)/radius;
   float lo=-sqrt(d),hi=min(-lo,contact);if(hi<=lo)discard;
   // Integrate three strata up to the nearest opaque surface, in the same
   // coordinate system for all packets. Shared noise keeps the jet coherent.
   vec3 ray=transpose(mat3(view))*vec3(0.,0.,-radius);
   vec3 pos=centre+transpose(mat3(view))*vec3(disk*radius,0.);
   float sum=0.;
   for(int i=0;i<3;i++){
     float u=mix(lo,hi,(float(i)+.5)/3.);
     vec3 q=pos+u*ray-vec3(.029*age,.46*age,.03*life);
     vec3 warp=textureLod(turbulence,q*.197,0.).xyz-.5;
     float f=textureLod(turbulence,q*.43+warp*.13,0.).g;
     float ridge=textureLod(turbulence,q*1.21+.068*warp+age*.023,.32).r;
     float a=clamp(.17+warp.r*.51+f*.79+.38*(ridge-.5),0.,1.);
     sum+=a*a*(d-u*u);
   }
   result=vec4(light*(.81+.28*d),clamp(opacity*sum*(hi-lo)*.62,0.,.42));
 }`);
 // Attach just colour while reading the same target's depth texture. No depth
 // copy, no hardware feedback loop and no allocations on subsequent frames.
 const dst=gl.createFramebuffer();
 function draw(s,camera,target,q,stats){
   if(s.age<24.70||s.age>28.96||s.inspect)return;
   const amp=s.illumination??s.light,orange=s.locked/7,base=s.lights?.56:.19;
   gl.bindFramebuffer(gl.FRAMEBUFFER,dst);
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,target.col,0);
   gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);
   gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
   plume.use();plume.m('view',camera.view);plume.m('projection',camera.projection);
   plume.v('extent',target.w,target.h);plume.f('age',s.age);plume.f('shock',s.burst);
   plume.v('light',base+orange*.21+amp*.36,base+orange*.094+amp*(.74+.59*s.burst),base+.029+amp*(1.12+1.02*s.burst));
   plume.tex('depthTex',target.dep,0);
   gl.activeTexture(gl.TEXTURE0+8);gl.bindTexture(gl.TEXTURE_3D,eddies);plume.i('turbulence',8);
   const count=q<2?13:q<4?23:34;plume.i('count',count);
   gl.drawArraysInstanced(gl.TRIANGLES,0,6,count*4);
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,null,0);
   gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.activeTexture(gl.TEXTURE0);target.bind();
   stats.draws++;stats.triangles+=count*8
 }
 return {draw}
}
