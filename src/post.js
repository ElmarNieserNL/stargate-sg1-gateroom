const quadVS=`
out vec2 uv;
void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,0.,1.);}`;
const blurFS=`
in vec2 uv;out vec4 col;
uniform sampler2D source;uniform vec2 dir;uniform bool extract;
vec3 pick(vec2 p){vec3 a=min(vec3(6.),texture(source,p).rgb);return extract?a*smoothstep(.57,1.52,max(a.x,max(a.y,a.z))):a;}
void main(){
 vec3 x=pick(uv)*.20;
 x+=(pick(uv+dir*1.41)+pick(uv-dir*1.41))*.27;
 x+=(pick(uv+dir*3.35)+pick(uv-dir*3.35))*.13;
 col=vec4(x,1.);
}`;
const postFS=`
in vec2 uv;out vec4 col;
uniform sampler2D source,depthMap,glare,fogTex;uniform bool marched;
uniform vec2 px;
uniform float exposure,bloom,temp,focus,aperture,volume,power,surge,aspect,lens;
uniform mat4 invView;
uniform bool aa;
uniform int taps,tone;
float viewZ(vec2 uv){return 1.75/(50.-texture(depthMap,uv).r*49.965);}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
float occlusion(vec2 p,float z){
 float occ=0.,scale=clamp(mix(.014,.049,smoothstep(.72,4.52,z))*lens/z,2.*px.y,.018);
 float a0=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))*3.1416;vec2 d=vec2(cos(a0),sin(a0));
 for(int i=0;i<16;i++){
 if(i>=taps)break;
 float radius=(float(i)+1.)/float(taps);
 vec2 v=d*vec2(1./aspect,1.)*scale*radius;
 float a=z-viewZ(p+v),b=z-viewZ(p-v);
 float bias=.008+.018*radius;
 float pair=clamp((a+b)*15.,0.,1.);
 occ+=mix(.34,1.,pair)*(smoothstep(bias,.13,a)*(1.-smoothstep(.2,.53,a))+smoothstep(bias,.13,b)*(1.-smoothstep(.2,.53,b)));
 d=mat2(-.73737,.67549,-.67549,-.73737)*d;
 }
 return clamp(1.-.91*occ/float(taps),.48,1.);
}
vec3 antialias(vec3 c){
 vec3 a=texture(source,uv+vec2(-.62,-.62)*px).rgb,b=texture(source,uv+vec2(.62,-.62)*px).rgb;
 vec3 d=texture(source,uv+vec2(-.62,.62)*px).rgb,e=texture(source,uv+vec2(.62,.62)*px).rgb;
 vec2 dir=vec2(lum(a+b-d-e),lum(d+a-b-e));
 float contrast=length(dir);
 if(contrast<.028)return c;
 dir=dir*px/max(.024,contrast);
 vec3 m=.5*(texture(source,uv+dir*.61).rgb+texture(source,uv-dir*.61).rgb);
 return mix(c,mix(m,(a+b+d+e)*.25,.36),.59*smoothstep(.01,.13,contrast));
}
vec3 air(float z){
 vec3 ray=mat3(invView)*vec3((uv*2.-1.)*vec2(aspect,1.)/lens,-1.);
 vec3 origin=invView[3].xyz;
 vec3 center=vec3(0.,3.16,surge*2.);
 float t=clamp(dot(center-origin,ray)/dot(ray,ray),0.,z);
 vec3 x=origin+ray*t;
 vec3 glow=power*vec3(.044,.148,.35)*exp(-.19*dot(x-center,x-center))*(.53+surge)*smoothstep(0.,2.,t);
 for(int i=0;i<2;i++){
  float s=i==0?-1.:1.;
  vec3 start=vec3(3.7*s,6.42,2.8),w=vec3(-3.2*s,-3.36,-2.8);
  vec3 a=start-origin;
  float aw=dot(a,w),rw=dot(ray,w),ww=dot(w,w),rr=dot(ray,ray);
  float q=clamp((ww*dot(a,ray)-rw*aw)/max(.016,ww*rr-rw*rw),.0,z);
  float f=clamp((q*rw-aw)/ww,0.,1.17);
  vec3 h=a+w*f-q*ray;
  float spread=.064+f*f*2.;
  glow+=vec3(.048,.059,.069)*exp(-dot(h,h)/spread)*(.84-.52*f)*smoothstep(.01,1.,q);
 }
 return glow*volume;
}
void main(){
 float z=viewZ(uv);vec3 c=texture(source,uv).rgb;
 if(aa)c=antialias(c);
 if(aperture>.0){
 float coc=clamp(abs(1.-focus/z)*aperture,.0,13.);
 vec2 r=vec2(0.,1.);vec3 sum=c;float count=1.;
 if(coc>1.)for(int j=0;j<16;j++){
  vec2 q=uv+r*sqrt((float(j)+.5)/16.)*px*coc;
  float wt=smoothstep(-.4,.0,viewZ(q)-min(z,focus));
  sum+=texture(source,q).rgb*wt;count+=wt;r=mat2(-.73737,.67549,-.67549,-.73737)*r;
 }
 c=sum/count;
 }
 if(taps>0)c*=occlusion(uv,z);
 if(volume>.0){
 if(!marched)c+=air(z);
 else{
  vec3 fog=vec3(0.);float w=0.;
  vec2 texel=1./vec2(textureSize(fogTex,0));
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
    vec4 f=texture(fogTex,uv+vec2(x,y)*texel);
    float k=1./(.23+abs(z-f.a));
    fog+=f.rgb*k;w+=k;
  }
  c+=volume*fog/w;
 }
}
 if(bloom>0.)c+=texture(glare,uv).rgb*bloom;
 c*=exposure*(1.-.19*surge-.07*power)*vec3(1.+temp*.16,1.,1.-temp*.18);
 c*=1.-.33*dot(uv-.5,uv-.5);
 if(tone==0)c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
 else c=c/(c+vec3(.63));
 c=pow(clamp(c,.0,1.),vec3(.45455));
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
 col=vec4(c+(grain-.5)/255.,1.);
}`;
const accumFS=`
in vec2 uv;out vec4 col;uniform sampler2D a,b;uniform float weight;
void main(){col=mix(texture(a,uv),texture(b,uv),weight);}`;

// View-space integration of light scattered along a ray. Shadow compare inside each cone.
const scatterFS=`
precision highp sampler2DShadow;
in vec2 uv;out vec4 col;
uniform sampler2D zbuf,noiseTex;
uniform sampler2DShadow shadowKey,shadowGate;
uniform mat4 invView,keyVP,gateVP;
uniform float aspect,lens,power,surge,time,work;
uniform int samples;
float vis(sampler2DShadow depth,vec4 p){
 vec3 q=p.xyz/p.w*.5+.5;
 if(p.w<.01 || min(q.x,q.y)<.002||max(q.x,q.y)>.998)return .48;
 return texture(depth,q);
}
void main(){
 float z=1.75/(50.-texture(zbuf,uv).r*49.965);
 vec3 ray=mat3(invView)*vec3((uv*2.-1.)*vec2(aspect,1.)/lens,-1.);
 vec3 eye=invView[3].xyz;
 float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
 vec3 sum=vec3(0.);
 float stepSize=z/float(samples);
 vec3 key=vec3(-3.7,6.42,2.8);
 for(int i=0;i<36;i++){
  if(i>=samples)break;
  vec3 p=eye+ray*((float(i)+jitter)*stepSize);
  vec3 dir=p-key;
  float cone=smoothstep(.88,.985,dot(normalize(dir),normalize(vec3(3.2,-3.3,-2.8))));
  if(cone>.002)sum+=work*vec3(.014,.017,.022)*cone*vis(shadowKey,keyVP*vec4(p,1.))/(1.+.139*dot(dir,dir));
  if(power>.001){
   vec3 d=p-vec3(0.,3.16,surge*2.);
   float falloff=exp(-dot(d,d)*.132);
   if(falloff>.002){
    float n=textureLod(noiseTex,vec2(p.x+.27*p.z,p.y+.61*p.z)*.2+vec2(-.031,.02)*time,1.).r;
    sum+=vec3(.012,.036,.088)*falloff*power*(.52+surge)*(.41+.6*n)*(.38+.62*vis(shadowGate,gateVP*vec4(p,1.)));
   }
  }
 }
 col=vec4(sum*stepSize*length(ray),z);
}`;
const dustVS=`
uniform mat4 vp;uniform float tm,px,activity;
out float brightness;
float hash(float n){return fract(sin(n)*43517.33);}
void main(){
 float id=float(gl_VertexID)+1.;
 vec3 p=vec3(hash(id*17.)*9.5-4.75,.65+mod(hash(id*6.34)*7.+tm*.029,7.),hash(id*1.35)*14.);
 p+=vec3(.19*sin(tm*.34+id),.055*cos(tm*.4+1.9*id),.22*cos(tm*.23+id));
 vec4 pt=vp*vec4(p,1.);
 gl_Position=pt;
 float beam=smoothstep(.80,.995,dot(normalize(p-vec3(-3.7,6.42,2.8)),normalize(vec3(3.2,-3.3,-2.8))));
 brightness=(.05+.28*beam+.14*activity*exp(-p.z*.37))*smoothstep(.19,1.1,pt.w)*(1.-smoothstep(3.,11.,pt.w));
 gl_PointSize=clamp(px*.0048/max(.1,pt.w),1.,4.);
}`;
const dustFS=`
in float brightness;out vec4 color;
void main(){color=vec4(vec3(.64,.8,1.)*brightness*(1.-smoothstep(.02,.5,length(gl_PointCoord-.5))),0.);}`;
