'use strict';
const meshVS=`
layout(location=0)in vec3 pos;
layout(location=1)in vec3 normal;
layout(location=2)in vec2 uv0;
layout(location=3)in vec3 pigment;
layout(location=4)in vec4 blade;
uniform mat4 world,vp;
out vec3 P,N,C;out vec2 uv;
void main(){
 vec3 point=pos,norm=normal;uv=uv0;C=pigment;
 if(dot(blade.xy,blade.xy)>.5){
   mat2 rigid=mat2(blade.x,blade.y,-blade.y,blade.x);
   point.xy=rigid*pos.xy+blade.zw; norm.xy=rigid*normal.xy;
   uv+=fract(float(gl_InstanceID)*vec2(.381966,.21739));
   C*=.975+.05*fract(float(gl_InstanceID)*.618034);
 }
 vec4 p=world*vec4(point,1.);
 P=p.xyz;N=mat3(world)*norm;
 gl_Position=vp*p;
}`;
const meshFS=`
precision highp sampler2DShadow;
in vec3 P,N,C;in vec2 uv;
out vec4 outColor;
uniform vec3 camera,albedo,emission;
uniform float time,power,surge,locks,normalPower,indirect;
uniform vec2 doorOpen;
uniform float bus, irisEnergy;
uniform bool alarm,mirror,hasColor,hasNormal,hasRough,hasReflect;
uniform vec4 props;
uniform vec2 size;
uniform sampler2D noiseMap,pigments,normalMap,roughMap,reflections;
uniform sampler2D paneMap;
uniform bool hasPane;
uniform int panePass;
uniform float paneZ;
uniform highp samplerCube localEnv0,localEnv1,localEnv2;
uniform float probeLevels;
uniform sampler2DShadow keyMap,gateMap;
uniform mat4 keyVP,gateVP;
#ifndef SLIM
uniform float sampleTurn;
uniform sampler2DShadow rimDepth,topDepth;
uniform mat4 topVP;
uniform highp sampler2D officeDepth,upperDepth;
uniform mat4 rimVP,officeVP,upperVP;
uniform bool extraLights;
#endif
uniform int pcf,quality,setLight;
#ifdef SLIM
#ifndef KEEP_PCF
#define pcf 0
#endif
#define hasPane false
#define hasReflect false
#define mirror false
#define panePass 0
#define probeLevels 0.
#endif
const vec3 ice=vec3(.29,.585,1.12);
const float railX=1.114,railH=.53,railStart=2.50,railEnd=6.93;
const float rampSlope=1.035/4.43;
const float halfRoom=4.4,wallZ=-4.80,deskWallZ=21.06;
const vec3 rearLamp=vec3(-.14,3.14,wallZ+.44);
float lampY(float z){return railH+1.33-(z-railStart)*rampSlope;}
float doorway(float x){return x<0.?8.80:10.60;}
float sat(float v){return clamp(v,0.,1.);}
float sq(float x){return x*x;}
float p5(float x){float y=x*x;return y*y*x;}
float visibility(sampler2DShadow tex,vec4 q,float bias){
 vec3 v=.5+.5*q.xyz/q.w;
 if(q.w<=0.||max(abs(v.x-.5),abs(v.y-.5))>.496||v.z>1.)return 1.;
 v.z-=bias;
 if(pcf==0)return texture(tex,v);
 vec2 d=vec2(1.0)/vec2(textureSize(tex,0));float sum=0.;
 if(P.z<wallZ+.53 && quality>0){vec2 spiral=vec2(1.,.0);for(int j=0;j<16;j++){sum+=texture(tex, v+vec3(spiral*.006*sqrt(float(j)),0.));spiral=mat2(-.73737,.67549,-.67549,-.73737)*spiral;}return sum*.0625;}
 if(pcf==1){
  for(int i=0;i<4;i++){vec2 s=vec2(i&1,i>>1)-.5;sum+=texture(tex,v+vec3(s*d*2.,0.));}
  return sum*.25;
 }
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++) sum+=texture(tex,v+vec3(vec2(i,j)*d*1.6,0.));
 return sum/9.;
}
#ifndef SLIM
// Ceiling-light shadows. In the parallel projection the difference between
// the two stored depths is linear in metres. Search, then soften by distance.
// A per-sample rotation reduces banding in the accumulating photo mode.
float underLamp(highp sampler2D m, vec4 hit, float span, float normalY){
 vec3 d=hit.xyz*.5+.5;
 if(any(lessThan(d,vec3(.001)))||any(greaterThan(d,vec3(.999))))return 1.;
 float bias=mix(.023,.007,abs(normalY));
 float angle=sampleTurn+6.28318*fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
 vec2 sp=vec2(cos(angle),sin(angle));
 mat2 R=mat2(-.73737,.67549,-.67549,-.73737);
 float occ=0.,gap=0.;
 for(int i=0;i<8;i++){
   vec2 offset=sp*vec2(.008,.0105)*sqrt(float(i)/7.);
   float v=(d.z-textureLod(m,d.xy+offset,0.).x)*span;
   if(v>bias+.006*float(i)){occ+=1.;gap+=v;}
   sp=R*sp;
 }
 if(occ<.5)return 1.;
 float radius=clamp(.009+.192*gap/occ,.009,.29);
 float amount=0.,count=quality==5?24.:14.;
 for(int i=0;i<24;i++){
   if(float(i)>=count)break;
   float r=radius*sqrt((float(i)+.33)/count);
   float h=textureLod(m,d.xy+sp*vec2(.0998,.1366)*r,0.).r;
   amount+=step(h,d.z-(bias+r*(1.-abs(normalY))*.77)/span);
   sp=R*sp;
 }
 return 1.-amount/count;
}
#endif
vec3 microNormal(vec3 n,vec2 coord,vec3 detail){
 vec3 dp1=dFdx(P),dp2=dFdy(P);
 vec2 duv1=dFdx(coord),duv2=dFdy(coord);
 vec3 a=cross(dp2,n),b=cross(n,dp1),T=a*duv1.x+b*duv2.x,B=a*duv1.y+b*duv2.y;
 float s=inversesqrt(max(1.e-15,max(dot(T,T),dot(B,B))));
 return normalize(n*detail.z+s*(T*detail.x+B*detail.y));
}
vec3 base,diff,f0,n,v,tangent;float nv,rough,stretch;
vec3 direct(vec3 w,vec3 color,float width){
 vec3 l=normalize(w),h=normalize(v+l);
 float nl=sat(dot(n,l)),nh=sat(dot(n,h)),vh=sat(dot(v,h));
 float r2=sq(min(1.,sq(rough)+width));
 // Area-preserving anisotropic GGX. The groove follows the tangent. The
 // variance of the source softens the anisotropy for larger luminaires.
 float ortho=sat(1.-nh*nh),along=min(ortho,sq(dot(tangent,h)));
 float a=1.+stretch/(1.+8.*width);
 float D=r2/max(1.e-6,3.141593*sq(along*a+(ortho-along)/a+nh*nh*r2));
 float vis=.5/max(.001,nl*mix(nv,1.,sqrt(r2))+nv*mix(nl,1.,sqrt(r2)));
 vec3 F=f0+(1.-f0)*p5(1.-vh);
 return color*nl*((1.-F)*diff+min(vec3(6.),F*D*vis));
}
float beam(vec3 w,vec3 dir,float narrow,float wide){return smoothstep(wide,narrow,dot(normalize(-w),normalize(dir)));}
float nearestLight(float z){return z<5.504?3.028:(z<10.?7.98:12.021);}
float window(float u,float reach,float penumbra){return 1.-smoothstep(reach,reach+penumbra,abs(u));}
vec3 bounce(vec3 r){
 // Parallax from the hall's bounding planes. Separate smaller volume behind
 // the control windows. Penumbra grows with surface roughness and distance.
 float front=paneZ-clamp(abs(P.x)-2.15,0.,1.07);
 bool office=P.z>front+.016||(abs(P.z-front)<.016&&r.z>.0);
 vec3 lo=office?vec3(-4.86,1.068,front-.07):vec3(-halfRoom,0.,wallZ);
 vec3 hi=office?vec3(4.86,8.29,deskWallZ):vec3(halfRoom,8.6,front+.07);
 vec3 sides=mix(lo,hi,step(vec3(0.),r));
 vec3 dist=(sides-clamp(P,lo+.001,hi-.001))/mix(-max(abs(r),vec3(.00001)),max(abs(r),vec3(.00001)),step(vec3(0.),r));
 float range=min(min(dist.x,dist.y),dist.z);
 vec3 hit=P+r*range;
 float blur=.09+sq(rough)*clamp(range*.79,.35,3.1);
 vec3 ambient=mix(vec3(.025,.024,.021),vec3(.165,.193,.21),sat(r.y*.5+.5));
 if(!office){
  float lamp=window(abs(hit.x)-1.8,.72,blur)*window(hit.z-nearestLight(hit.z),.14,blur)*smoothstep(7.5,8.55,hit.y);
  float side=window(hit.y-3.5,.15,blur)*window(hit.z-1.71,.19,blur)
            +window(hit.y-3.37,.14,blur)*window(abs(hit.z-doorway(hit.x))-.714,.19,blur);
  side*=smoothstep(halfRoom-.82,halfRoom-.06,abs(hit.x));
  float glass=smoothstep(front-.9,front,hit.z)*window(hit.x,3.12,blur);
  ambient+=vec3(.86,.95,1.)*(lamp*3.1+glass*window(hit.y-3.1,1.08,blur)*.38)/(1.+blur);
  ambient+=vec3(1.,.71,.47)*(side*1.52+glass*window(hit.y-7.175,.82,blur)*.22)/(1.+blur);
  ambient+=vec3(.125,.083,.045)*window(hit.z-wallZ,.09,1.42)*window(hit.x,2.,2.);
  // Reflect the practical under each handrail. Use the closest point on
  // the inclined centreline, then broaden the source with roughness.
  if(quality>0&&P.y<4.2&&P.z<13.8){
   vec3 along=vec3(0.,-rampSlope,1.);
   vec3 o=P-vec3(railX*sign(r.x),lampY(railStart),railStart);
   float dr=dot(r,along);
   float u=clamp((dot(o,along)-dr*dot(o,r))/max(.0001,dot(along,along)-dr*dr),0.,railEnd-railStart);
   vec3 delta=along*u-o;
   float lengthToLight=dot(r,delta);
   float d=length(delta-r*max(0.,lengthToLight));
   float soft=.025+.206*rough*(1.+max(0.,lengthToLight));
   ambient+=vec3(1.,.945,.849)*window(d,.055,soft)*smoothstep(.0,.24,lengthToLight)*2.56/(1.+8.*soft);
  }
 }else{
  float panel=window(abs(hit.x)-1.59,1.02,blur)*window(hit.z-16.018,.15,blur);
  ambient+=vec3(.69,.85,.96)*panel*step(0.,r.y)*2.1/(1.+blur);
  ambient+=vec3(.04,.18,.27)*window(hit.z-deskWallZ,.2,blur)*window(hit.y-3.,.78,blur);
 }
 // Box-projected, three-centre specular IBL. Faces are prefiltered in linear
 // light and encoded as RGB8 with log2(1 + 16 * radiance) / 8.
 if(probeLevels>0. && power<.999){
  float lod=clamp(rough*probeLevels,.15,probeLevels);
  vec3 radiance;
  if(office){
   vec3 vecC=hit-vec3(0.,2.97,16.75);
   radiance=(exp2(8.*textureLod(localEnv2,vecC,lod).rgb)-1.)/16.;
  }else{
   vec3 vecA=hit-vec3(0.,3.54,1.9),vecB=hit-vec3(0.,2.38,8.35);
   vec3 a=(exp2(8.*textureLod(localEnv0,vecA,lod).rgb)-1.)/16.;
   vec3 b=(exp2(8.*textureLod(localEnv1,vecB,lod).rgb)-1.)/16.;
   radiance=mix(a,b,smoothstep(2.,8.,P.z));
  }
  // Keep the local light proxies where a sharp strip reflection matters.
  float mixWeight=mix(.86,.43,rough)*(1.-power);
  vec3 high=max(vec3(0.),ambient-.18);
  ambient=mix(ambient,min(vec3(4.),1.10*radiance)+.87*high,mixWeight);
 }
 if(alarm)ambient*=vec3(.58,.14,.12);
 if(power>.001){
  float t=-P.z/(r.z+.00001);
  vec2 hit2=P.xy+r.xy*t-vec2(0.,3.16);
  ambient+=ice*power*(1.+surge)*step(.0,t)*(1.-smoothstep(1.94-rough,2.4+rough*2.,length(hit2)))*1.5;
 }
 return ambient;
}
// Fresnel for a polished plate in air, n=1.52. Integrate both faces for
// incoherent light. One blended surface avoids drawing the film twice.
// Reuse the normal-map slot on the untextured steel. A 250 mm depth
// interval and a millimetre-scale bias keep the curl of the edge readable.
float leafVisibility(sampler2D atlas,vec2 projection,vec3 g){
 float face=camera.z<0.?-1.:1.;
 vec2 loc=.5+(P.xy-vec2(0.,3.16)+projection*face*(P.z-.085))/5.30;
 vec2 px=1./vec2(textureSize(atlas,0));
 float depth=.50+face*(.09-3.*P.z),occluded=0.;
 float bias=.0024+px.x*9.2*min(1.,length(g.xy));
 for(int i=0;i<5;i++){
  vec2 tap=i==4?vec2(0.):vec2(float(i&1)-.5,float(i>>1)-.5)*3.25;
  float dz=depth-textureLod(atlas,loc+tap*px,0.).x;
  occluded+=smoothstep(bias,bias+.004,dz);
 }
 return 1.-occluded*.125;
}
float leafShade(vec3 g){
 if(quality==0||abs(g.z)<.12)return 1.;
 float key=leafVisibility(normalMap,vec2(1.48,-.83),g);
 if(quality<3)return key;
 float fill=leafVisibility(roughMap,vec2(-1.36,.71),g);
 return min(key,fill)*.72+.28*mix(key,fill,.48);
}
vec4 controlGlass(vec3 normal,vec2 coord){
 float ci=sat(dot(v,normal));
 float ct=sqrt(1.-(1.-ci*ci)/sq(1.52));
 float rs=(ci-1.52*ct)/(ci+1.52*ct),rp=(ct-1.52*ci)/(ct+1.52*ci);
 float f=sq(rs)/(1.+sq(rs))+sq(rp)/(1.+sq(rp));
 vec4 wipe=texture(noiseMap,coord*vec2(.093,.235));
 vec2 smudge=texture(noiseMap,coord*.662).gb-.5;
 float stain=.012+.027*wipe.b+.036*window(abs(P.x)-3.17,.03,.19);
 vec2 shift=(wipe.rb-.5)*.0034+smudge*.00091;
 vec2 screen=gl_FragCoord.xy/size+shift;
 rough=.105;
 vec3 ray=reflect(-v,normal);
 vec3 glint;
 // The small return panes sit at 45 degrees to the front glazing. Only the
 // central pane faces the mirrored camera directly.
 if(hasPane&&abs(normal.z)>.9999&&abs(P.z-paneZ)<.02){
  vec2 texel=vec2(1.)/vec2(textureSize(paneMap,0));
  glint=texture(paneMap,screen).rgb*.8;
  glint+=texture(paneMap,screen+texel*.58).rgb*.1+texture(paneMap,screen-texel*.58).rgb*.1;
   // The second reflection is displaced by the refracted path through the laminate.
   vec2 offset=.032*ray.xy/(1.52*ct*max(1.7,distance(P,camera)));
   glint=mix(glint,texture(paneMap,screen+offset).rgb,.17);
   glint*=exp(-vec3(.075,.019,.036)/ct);
 }else{
  glint=bounce(ray);
  // Lower profiles render a blurred circular silhouette and the portal's
  // radiance instead of re-rendering the hall through the plane.
  if(ray.z<-.01){
   vec2 gate=P.xy-P.z*ray.xy/ray.z-vec2(0.,3.16);
   float band=window(length(gate)-2.65,.304,.105);
   glint=mix(glint,vec3(.144,.131,.121)+.071*wipe.r,band);
   if(locks>.0&&band>.01){
    float idx=floor(atan(gate.x,gate.y)/.6981317+.5);
    float order=idx>0.?idx:idx<0.?7.+idx:7.;
    vec2 marker=vec2(sin(idx*.6981317),cos(idx*.6981317))*2.83;
    glint+=vec3(1.7,.164,.014)*step(abs(idx),3.)*step(order-.1,locks*7.)*window(length(gate-marker),.11,.12);
   }
  }
 }
 // Preserve clear transmission in the centre. Smears mostly absorb and scatter.
 float alpha=f+stain*(1.-f);
 float scuff=texture(noiseMap,coord*vec2(.73,82.)+coord.x*.67).g;
 alpha+=.017*smoothstep(.76,.97,scuff)*(.43+.57*wipe.g);
 vec3 reflected=vec3(.974,.999,1.)*glint*f+vec3(.039,.065,.064)*(alpha-f);
 return vec4(reflected/alpha,alpha);
}
void main(){
 int kind=int(props.w+.5);
 vec3 ng=normalize(N);
 if(mirror&&P.y<.016)discard;
 if(panePass!=0&&float(panePass)*(P.z-paneZ)>.001)discard;
 v=normalize(camera-P);
 if(dot(v,ng)<0.) ng=-ng;
 vec3 a=abs(ng);
 vec2 tc=a.y>max(a.x,a.z)?P.xz:(a.z>a.x?P.xy:P.zy);
 if(kind==3){outColor=controlGlass(ng,tc);return;}
 bool shutter=kind==23;
 // The opening and the return into the race are entirely geometric.
 bool castGate=kind>=9&&kind<=11;
 bool lens=kind==12;
 // Gate texture coordinates are rigidly attached to each rotating section.
 if(castGate||lens||shutter)tc=uv;
 bool cement=kind==1,ground=kind==5,grate=kind==4,grille=kind==15;
 float metal=props.x;
 float spread=(ground||cement)?.5:1.55;
 vec4 dirt=texture(noiseMap,tc*.173),grain=texture(noiseMap,tc*spread);
 vec4 fine=texture(noiseMap,tc*4.44);
 vec4 px=hasColor?texture(pigments,kind==7?vec2(1.-uv.y,uv.x):uv):vec4(1.); if(kind==7&&(px.a<.42||grain.r<.26))discard;vec3 tint=px.rgb;
 base=albedo*C*tint;
 float amp=cement?.49:ground?.36:castGate?.075:.119;
 base*=max(.25,1.+amp*(grain.r-.5+dirt.r-.5)+.095*(fine.a-.5));
 // Painted instruments and moulded switches carry a finer stipple
 // than structural concrete. Keep long, soft highlights on enamel.
 float patina=cement||ground?1.:castGate?.57:kind==2?.29:.44;
 rough=clamp(props.y+((grain.r+fine.g-1.)*.22+(dirt.b-.5)*.124)*patina,.14,.99);
 if(hasRough)rough=clamp(rough*texture(roughMap,uv).g,.135,.99);
 vec2 relief=(grain.ga-.5)*.84+(fine.ra-.5)*(castGate?.098:.24);
 n=microNormal(ng,tc,vec3(relief*(cement?.36:ground?.071:lens?.026:kind==2?.031:.053),1.));
 if(hasNormal){vec3 nr=texture(normalMap,uv).rgb*2.-1.;n=microNormal(n,uv,vec3(nr.xy*normalPower,nr.z));}
 if(cement){
  vec4 streak=texture(noiseMap,vec2(tc.x*1.55,tc.y*.093));
  float soil=1.-smoothstep(.0,.16+.49*streak.r,P.y);
  float repair=smoothstep(.763,.793,.57*dirt.b+.31*grain.b+.12*grain.r);
  float pit=1.-smoothstep(.06,.139,grain.g*.72+grain.a*.28);
  float seam=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
  float joint=1.-smoothstep(.0,.019+.012*streak.r,seam);
  base*=.92+streak.r*.18-.25*soil-.38*pit-.104*joint;
  base*=mix(vec3(1.),vec3(.795,.838,.88),repair);
  base*=mix(vec3(.932,.968,.888),vec3(1.055,1.028,.929),dirt.b);
  rough+=.084*soil-.092*repair+.043*pit;
  metal=0.;
 }
 if(kind==2){
  // Orange peel and sparsely chipped enamel on chamfers. An exposed spot
  // turns from dielectric paint into brighter rough bare metal.
  float face=max(a.x,max(a.y,a.z));
  float border=1.-smoothstep(.84,.995,face);
  vec4 scuff=texture(noiseMap,tc*vec2(1.65,7.2));
  float bare=smoothstep(.66,.775,.53*scuff.r+.22*grain.b+.25*border);
  rough+=.061*(scuff.g-.5)-.060*bare;
  base=mix(base,vec3(.234,.219,.19)*C,bare*.83);
  metal=mix(metal*.4,.81,bare);
 }
 if(kind==14){
   // Nonconductive rubber. Large features follow the mould, the surface
   // breaks up highlights only at a distance where they can be sampled.
   vec4 peen=texture(noiseMap,tc*12.);
   metal=0.;rough=clamp(props.y+.124*(peen.r-.5)+.086*(dirt.b-.5),.64,.94);
   base*=.88+.055*(peen.a-peen.g);
   n=microNormal(ng,tc,vec3((peen.rb-.5)*.165,1.));
 }
 if(castGate){
  float scale=kind==9?1.:kind==10?.89:.82;
  float stain=smoothstep(.64,.867,dirt.b*.31+grain.r*.46+fine.a*.23);
  vec3 oxide=vec3(.48,.38,.286);
  base*=mix(vec3(1.04,1.,.947),oxide,stain*.31);
  metal=clamp(metal+.14-.24*stain,.27,.87);
  rough=rough*scale+.062*stain+.046;
  base*=mix(1.,.86,smoothstep(2.42,2.95,length(P.xy-vec2(0.,3.16))));
  if(kind==11)base*=1.24;
  // The lip above the dial and the lower facets of the glyphs face away
  // from the key. Preserve a clear dark return below their bright bevel.
  float lip=window(length(P.xy-vec2(0.,3.16))-2.374,.064,.043);
  float fall=smoothstep(.09,.65,-ng.y);
  base*=1.-(1.-power)*max(.48*fall,.23*lip);
 }
 // The brushed lobe and linear abrasions share a tangent. Metal on the gate
 // follows the circumference, rolled strip on the walkway runs along Z.
 vec3 axis=castGate?vec3(P.y-3.16,-P.x,0.):(a.z>.68?vec3(1.,0.,0.):vec3(0.,0.,1.));
 vec3 t=axis-n*dot(axis,n);
 tangent=t*inversesqrt(max(dot(t,t),.000001));
 stretch=0.;
 if(kind==8||kind==13||castGate||grate||grille||kind==6){
  stretch=kind==9?.27:kind==10?.83:kind==11?.57:.65;
  vec2 brush=castGate||a.z>.68?tc:tc.yx;
  vec4 line=texture(noiseMap,brush*vec2(.45,11.2));
  float scratch=smoothstep(.68,.81,line.r*.63+line.g*.37);
  float buff=.72*scratch+line.b*.28;
  rough+=.083*(line.g-.5)-.108*buff;
  base*=1.+buff*.12;
 }
 if(lens){
  float bulb=smoothstep(.03,.24,emission.r);
  base=albedo*mix(vec3(.82),C,mix(.036,.36,bulb))*mix(vec3(.95),tint,.54);
  // Unlit amber resin retains a darker foot below its internal bevel. The
  // thin transverse lenses transmit slightly more of the warm backplate.
  vec2 polar=P.xy-vec2(0.,3.16);
  float radius=length(polar);
  float strip=smoothstep(.098,.145,abs(sin(mod(atan(polar.x,polar.y)+.349066,.698132)-.349066))*radius);
  float foot=(1.-strip)*(1.-smoothstep(2.794,2.918,radius));
  base=mix(base,vec3(dot(base,vec3(.245,.676,.079))),.144);
  base*=mix(vec3(1.,1.24,.88),vec3(1.19,1.67,.896),strip)*(1.-foot*.54);
  base*=mix(vec3(.64,.76,.93),vec3(1.),bulb);
  metal=.025;
  rough=.287+(grain.g-.5)*.069;
 }
 if(ground){
  float path=window(abs(P.x)-2.94+.16*(dirt.b-.5),.39,.62);
  float track=window(abs(abs(P.x)-2.94)-.288,.018,.072);
  vec4 mop=texture(noiseMap,vec2(3.2*tc.x+.097*tc.y,.26*tc.y));
  float scratch=smoothstep(.666,.779,mop.r*.77+grain.a*.23);
  float scuff=path*(.44*grain.r+.32*mop.b+.24*track);
  base*=1.-.17*scuff+.133*scratch;
  rough+=.094*(mop.r-.5)-.143*scuff+.093*scratch;
  relief+=vec2(mop.r-.5,0.)*.29;
  metal=.055;
 }
 if(grate&&a.y>.78){
  vec2 u=(P.xz+vec2(.21,0.))*vec2(32.,13.4);
  vec2 aa=fwidth(u),g=abs(fract(u)-.5);
  vec2 h=smoothstep(vec2(.36,.42)-aa*.5,vec2(.36,.42)+aa*.5,g);
  float bar=mix(max(h.x,h.y),.36,smoothstep(.35,1.5,max(aa.x,aa.y)));
  if(bar<.18)discard;
  base*=.26+bar*1.02; rough+=.12*(1.-bar);
  n=normalize(n+vec3(.2*(h.x-.25),0.,.13*(h.y-.19)));
 }
 if(kind==6&&a.y>.75){
  vec2 u=P.xz*mat2(.707,.707,-.707,.707)*vec2(17.,32.);
  vec2 f=fract(u)-.5;float t=length(f*vec2(.67,1.85));
  float d=(1.-smoothstep(.16,.28,t))*(1.-smoothstep(.28,.92,length(fwidth(u))));
  base*=.83+.58*d;n=normalize(n+vec3(f.x,0.,f.y)*d);
 }
 if(grille){
  // When the projected pitch drops below a couple of pixels, reflections
  // on the sub-millimetre chamfers alternate between saturated and black.
  // Filter facet normals and roughness toward those of the whole panel.
  float inclined=window(P.z-4.715,2.18,.06)*window(P.x,1.12,.06);
  vec3 panel=normalize(vec3(0.,1.,inclined*rampSlope));
  float projected=.032*size.y*abs(dot(v,panel))/max(length(P-camera),.01);
  float reduce=1.-smoothstep(.44,2.25,projected);
  panel=faceforward(panel,-v,panel);
  n=normalize(mix(n,panel,reduce*.81));
  base=mix(base,albedo*(.232+.103*inclined),reduce*.48);
  rough=mix(rough,.716,reduce);
  metal=mix(metal,.24,reduce);
  stretch*=1.-reduce;
 }
 // Tactile finishes for close examination. The noise texture is mipmapped,
 // so tiny mould stipple and warp threads fall away without distant sparkle.
 if(shutter){
   vec4 brushed=texture(noiseMap,uv*vec2(.65,13.8));
   float shade=length(P.xy-vec2(0.,3.16));
   float bay=smoothstep(2.07,2.32,shade);
   base=albedo*C*(1.-bay*.42)*(1.+.138*(grain.g-.5)+.113*(dirt.r-.5));
   vec3 dpdx=dFdx(P),dpdy=dFdy(P);
   vec2 tx=dFdx(uv),ty=dFdy(uv);
   vec3 strand=dpdx*ty.y-dpdy*tx.y;
   tangent=normalize(strand-ng*dot(ng,strand)+vec3(1.e-12));
   float roll=max(0.,1.-abs(ng.z));
   float variance=min(.143,.35*length(fwidth(ng)));
   float shelf=smoothstep(.866,1.31,shade);
   float footprint=smoothstep(.0008,.008,max(length(dpdx),length(dpdy)));
   rough=clamp(props.y+.104*(dirt.g-.5)+.081*(brushed.a-.5)-.27*(C.r-1.)-.091*roll+variance+.051*footprint+.033*shelf,.325,.59);
   stretch=.69-.26*footprint;
   n=microNormal(ng,uv,vec3((brushed.rg-.5)*vec2(.011,.041),1.));
 }
 if(kind==24){
   // Pressed faceplate, air/glass interface and black surround.
   vec2 rim=min(uv,1.-uv);
   float stop=smoothstep(.002,.047,min(rim.x,rim.y));
   n=ng;
   rough=.214+.033*(grain.b-.5);
   metal=.014;
   tint*=.54+.46*stop;
   base=albedo*C*tint*.53;
 }
 if(kind==28){
   vec4 fibres=texture(noiseMap,tc*vec2(.79,13.3));
   float nearEdge=smoothstep(.15,.43,abs(uv.y-.5));
   float rub=smoothstep(.15,.97,cos(P.x*5.42))*nearEdge;
   rough=.255+.073*(fibres.b-.5)+.086*(dirt.r-.5)-.055*rub;
   metal=.015;
   n=microNormal(ng,tc,vec3((fibres.gb-.5)*vec2(.014,.055),1.));
 }
 if(kind==25||kind==26||kind==27){
   // Lacquered instrument legends, cut paper stock and fired glaze. Text
   // remains printed on the surface, and never drives the shading normal.
   vec4 fibre=texture(noiseMap,tc*(kind==26?vec2(4.44,17.1):vec2(6.76)));
   float tooth=fibre.r-fibre.a;
   if(kind==26){
     base=albedo*C*tint*(1.+.085*tooth+.034*(grain.a-.5));
     metal=0.;rough=.836+.074*tooth;
     n=microNormal(ng,tc,vec3((fibre.ra-.5)*.142,1.));
   }else if(kind==27){
     base=albedo*C*tint*(1.+.013*tooth);
     metal=0.;rough=.204+.034*(grain.g-.5)+.026*tooth;
     n=microNormal(ng,tc,vec3((fine.rg-.5)*.024,1.));
   }else{
     float ink=1.-dot(tint,vec3(.2126,.7152,.0722));
     base=albedo*C*tint*(1.+.033*tooth);
     rough=.424+.094*ink+.044*tooth;
     n=microNormal(ng,tc,vec3((fibre.gb-.5)*.032,1.));
   }
 }
 if(kind==20||kind==21||kind==22){
   vec4 stipple=texture(noiseMap,tc*(kind==22?vec2(2.23,33.6):vec2(9.8)));
   float micro=stipple.a-stipple.g;
   float smudge=texture(noiseMap,tc*.82).b-.5;
   vec2 pattern=stipple.rg-.5;
   if(kind==20){
     metal=.012;
     base*=vec3(1.+.037*smudge,1.,1.-.081*smudge)*(1.+.052*micro);
     rough=clamp(props.y+.081*smudge+.067*micro,.36,.83);
     n=microNormal(ng,tc,vec3(pattern*.11,1.));
   }else if(kind==21){
     vec2 q=tc*vec2(5160.,4680.);
     vec2 freq=smoothstep(vec2(.0),vec2(3.14),fwidth(q));
     vec2 weft=cos(q)*(1.-freq);
     metal=0.;rough=.877+.085*micro;
     base*=1.+.21*micro+.074*(weft.x+weft.y);
     base+=vec3(.028,.033,.036)*pow(1.-abs(dot(v,ng)),3.);
     n=microNormal(ng,tc,vec3(pattern*.4+weft*.094,1.));
   }else{
     rough=clamp(props.y+.145*micro+.052*smudge,.245,.79);
     base*=1.+.13*micro;
     n=microNormal(ng,tc,vec3(pattern*vec2(.036,.16),1.));
     stretch=.53;
   }
 }
 rough=clamp(rough,.16,.99);
 diff=base*(1.-metal)*.31831; f0=mix(vec3(.042),base,metal);
 nv=max(.01,dot(n,v));vec3 r=reflect(-v,n);
  // Separate low-ceiling lighting. The fluorescent battens and service lamps are inside
 // the actual tunnel shell. Never evaluate the silo key and reflection probes here.
 if(P.x<(P.z>14.3?-4.86:-4.445)&&P.y<4.5&&P.z>4.17&&P.z<17.85){
   float baseY=1.068*clamp((P.z-11.65)/1.8,0.,1.);
   float wX=1.60-abs(P.x+12.60);
   bool tube=P.z<10.72&&P.x>=-11.02&&P.x<-4.74;
   float wZ=tube?1.84-length(P.zy-vec2(8.8,1.20)):1.4-min(abs(P.z-8.8),abs(P.z-16.2));
   float edge=max(wX,wZ);
   float contact=(.37+.63*smoothstep(.03,.59,edge+.27*(1.-abs(n.y))))*
     (.33+.67*smoothstep(-.02,.44,P.y-baseY+.42*abs(n.y)));
   vec3 tintRoom=alarm?vec3(.72,.108,.053)*(.62+.26*sin(time*6.)):vec3(1.,.945,.969);
   // Floor bounce is at its strongest on the soffit of the duct.
   vec3 sum=base*(tube?vec3(.201,.194,.197)-n.y*.049:vec3(.168+.061*n.y))*indirect*mix(1.,.46,metal);
   float row=P.z>12.6?16.2:8.8;
   float lightY=row>12.?4.028:2.96;
   // Integrate the two nearest lamps on the long runs. Smooth the handoff
   // at each centre to avoid a band travelling along the curved skin.
   bool bottom=row<12.;
   float spacing=bottom?1.65:3.2;
   float first=bottom?-5.35:-6.25;
   float k=clamp((first-P.x)/spacing,0.,bottom?3.:1.);
   float at=first-spacing*floor(k);
   vec3 crossL=vec3(at,bottom?2.88:lightY,row)-P;
   vec3 nextL=crossL-vec3(spacing,0.,0.);
   vec3 centreL=vec3(-12.60,lightY,row)-P;
   float closest=P.z<8.32?5.86:(P.z<12.11?11.02:13.53);
   vec3 flightL=vec3(-12.6,closest>12.?4.028:2.96,closest)-P;
   float reach=window(P.z-row,1.3,1.13);
   float throat=window(P.x+12.60,1.35,1.1);
   // Tubes extend along X on the two cross arms, along Z on the spine.
   crossL.x-=clamp(crossL.x,-.52,.52);
   nextL.x-=clamp(nextL.x,-.52,.52);
   centreL.x-=clamp(centreL.x,-.47,.47);
   flightL.z-=clamp(flightL.z,-.37,.37);
   vec3 white=vec3(1.,.97,.895);
   float powerX=reach*(bottom?9.8:6.7)*smoothstep(-.12,.55,crossL.y);
   float handoff=smoothstep(.03,.97,fract(k));
   sum+=direct(crossL,white*(powerX*(1.-handoff)/(.64+.54*dot(crossL,crossL))),.19);
   sum+=direct(nextL,white*(powerX*handoff/(.64+.54*dot(nextL,nextL))),.19);
   if(P.x< -13.1){
     vec3 endL=vec3(-15.34,2.96,8.8)-P;
     sum+=direct(endL,white*(5.2*reach*smoothstep(-.12,.56,endL.y)/(.64+.58*dot(endL,endL))),.17);
   }
   if(tube){
     vec3 kick=vec3(-5.38175-1.475*round(clamp((-P.x-5.38175)/1.475,0.,3.)),.58,8.8+1.66*sign(P.z-8.8))-P;
     sum+=direct(kick,vec3(.89,.71,.64)/(.54+dot(kick,kick)),.33);
     float wallGlow=smoothstep(.75,1.28,abs(P.z-8.8));
     sum+=base*(.046+wallGlow*.076)*(1.-metal*.65);
     // Reflected strip width grows with distance and the floor's microfacet roughness.
     if(P.y<.021&&r.y>.008){
       vec2 led=P.xz+r.xz*(.58/r.y);
       float bulbX=abs(fract((-led.x-5.38175)/1.475+.5)-.5);
       float scatter=.069+.26*rough;
       float glint=(1.-smoothstep(.069,scatter+.069,bulbX))*
         (1.-smoothstep(.09,.26+scatter,abs(abs(led.y-8.8)-1.66)));
       vec2 bar=P.xz+r.xz*(2.88/r.y);
       float line=window(bar.y-8.8,.064,scatter*3.78)*window(bar.x+7.82,2.77,.68);
       sum+=vec3(1.,.936,.91)*(glint*.192+line*.162)*(1.-.53*rough);
       float traverse=abs(abs(P.z-8.8+.036*(grain.b-.5))-.31);
       float wear=window(traverse,.041,.199)*(.63*dirt.b+.37*grain.a);
       sum+=base*vec3(.082,.071,.061);
       sum*=1.-.083*wear+.048*(fine.a-.5);
     }
   }
   sum+=direct(centreL,vec3(.825,.93,1.)*(5.2*smoothstep(-.12,.65,centreL.y)/(.77+.49*dot(centreL,centreL))),.21);
   sum+=direct(flightL,white*(throat*4.8*smoothstep(-.1,.55,flightL.y)/(.65+.48*dot(flightL,flightL))),.18);
   vec3 edgeL=vec3(-12.60+sign(P.x+12.6)*1.32,baseY+1.65,clamp(P.z,10.94,14.22))-P;
   sum+=direct(edgeL,vec3(.68,.29,.069)*throat/(.57+dot(edgeL,edgeL)),.23);
   sum+=f0*(.13+.2*max(0.,r.y))*(1.-rough*.62);
   sum*=mix(vec3(1.),vec3(.526,.544,.618),smoothstep(13.13,16.28,-P.x));
   if(tube)sum*=1.-.235*smoothstep(1.69,2.996,P.y);
   sum*=tintRoom*contact*(setLight==1?1.32:setLight==2?.4:setLight==3?1.56:.91);
   float slit=doorOpen.x*window(P.z-8.8,.66,1.)*smoothstep(-7.91,-4.17,P.x);
   float spill=doorOpen.y*window(P.z-16.2,.69,1.)*smoothstep(-6.87,-4.81,P.x);
   sum+=direct(vec3(-4.3,2.38,8.8)-P,slit*(vec3(.59,.43,.28)+ice*power*(.81+1.63*surge)),.245);
   sum+=base*spill*vec3(.32,.288,.278);
   sum+=emission*tint*C;
   sum=mix(sum,vec3(.082,.096,.112)*tintRoom,1.-exp(-.007*distance(P,camera)));
   outColor=vec4(max(sum,vec3(0.)),props.z);return;
 }
 float front=paneZ-clamp(abs(P.x)-2.15,0.,1.07);
 float wall=min(halfRoom-abs(P.x),min(P.z-wallZ,abs(front-P.z)));
 if(P.z>front+.16)wall=min(4.86-abs(P.x),min(deskWallZ-P.z,P.z-front));
 float ao=.53+.47*smoothstep(-.02,.92,wall+.33*abs(ng.x)+.31*abs(ng.z));
 ao*=.38+.62*smoothstep(.0,.56,P.y+.51*abs(ng.y));
 float below=1.-smoothstep(.12,1.,P.y);
 float overhang=smoothstep(-2.87,-2.14,P.z);
 ao*=1.-overhang*below*(1.-smoothstep(1.13,1.74,abs(P.x)))*(1.-smoothstep(6.48,7.68,P.z))*.78;
 ao*=1.-overhang*below*(1.-smoothstep(2.62,3.22,abs(P.x)))*(1.-smoothstep(2.48,3.39,P.z))*.5;
 ao*=1.-below*(1.-smoothstep(.34,.81,length(vec2(abs(P.x)-3.35,P.z*.73))))*.67;
 float under=1.-smoothstep(.69,1.32,P.y);
 ao*=1.-.63*overhang*under*(1.-smoothstep(1.01,1.33,abs(P.x)))*(1.-smoothstep(2.46,4.22,P.z));
 float ceiling=1.-smoothstep(5.8,8.65,P.y);
 float hall=1.-smoothstep(front-.05,front+.35,P.z);
 float endWall=1.-smoothstep(wallZ+.13,wallZ+1.53,P.z);
 // Shadow fill stays neutral. The upper gallery and control room have
 // separate fluorescent and tungsten pools and different spill colours.
 vec3 sky=mix(vec3(.035,.032,.029),vec3(.182,.218,.239),.5+.5*n.y);
 sky*=.36+.64*ceiling;
 sky+=vec3(.039,.042,.042)*window(P.x,1.3,1.7)*window(P.z,2.1,3.8)*ceiling;
 sky+=vec3(.058,.037,.018)*endWall*ceiling;
 vec3 tintLight=alarm?vec3(.44,.12,.095):vec3(1.);
 vec3 col=sky*base*(1.-metal*.65)*ao*indirect*tintLight;
 vec3 wr=vec3(3.7,6.42,2.8)-P,wl=vec3(-3.7,6.42,2.8)-P;
 float key=visibility(keyMap,keyVP*vec4(P+ng*.007,1.),.00034);
 key=mix(key,.38+.39*key,endWall);
 // The hard key and a softer cross-light rake the prop. Their beams do not
 // flood the rear wall, preserving the silhouette of the rotating assembly.
 float rim=1.,ceilingShade=1.,topMask=1.;
#ifndef SLIM
 if(extraLights&&!alarm&&power<.99){
  if(P.z<3.48&&P.y>1.00){
   vec4 lamp= rimVP*vec4(P+ng*.005,1.);
   float soft=visibility(rimDepth,lamp,.00027);
   float edge=lamp.w>0.?smoothstep(.0,.13,1.-max(abs(lamp.x),abs(lamp.y))/lamp.w):0.;
   rim=mix(1.,soft,edge*(1.-power));
   if(abs(P.z)<.73){
    vec4 topQ=topVP*vec4(P+ng*.0027,1.);
    float edgeLight=topQ.w>0.?smoothstep(.0,.11,1.-max(abs(topQ.x),abs(topQ.y))/topQ.w):0.;
    float shade=visibility(topDepth,topQ,.00038);
    topMask=mix(1.,shade,edgeLight*(1.-power)*(1.-smoothstep(.45,.73,abs(P.z))));
   }
  }else if(P.z>14.27){
    vec4 pos=vec4(P+ng*.006,1.);
    float shade=P.y>5.12?underLamp(upperDepth,upperVP*pos,2.72,ng.y):underLamp(officeDepth,officeVP*pos,3.58,ng.y);
    ceilingShade=mix(shade,1.,power);
  }
 }
#endif
 float poolL=beam(wl,vec3(3.2,-3.30,-2.8),.957,.744);
 float poolR=beam(wr,vec3(-2.31,-2.57,-2.8),.966,.72);
 vec3 field=direct(wl,vec3(1.,.943,.839)*((.18+poolL*11.)/(1.+dot(wl,wl)*.044))*(.057+.943*key),.018);
 field+=direct(wr,vec3(.68,.851,1.)*((.15+poolR*6.13)/(1.+dot(wr,wr)*.05))*(.75+.25*key)*(.20+.80*rim),.029);
 float overhead=nearestLight(P.z);
 vec3 ceilingW=vec3(1.8*clamp(P.x*.84,-1.,1.),7.455,overhead)-P;
 float zone=window(P.z-overhead,.24,2.3);
 float loft=smoothstep(.04,1.3,ceilingW.y);
 vec3 fluorescent=mix(vec3(.794,.922,1.),vec3(1.,.879,.719),smoothstep(9.,11.,P.z));
 field+=direct(ceilingW,fluorescent*((.45+zone*3.35)*loft/(1.+dot(ceilingW,ceilingW)*.071)),.084)*(.86+.14*key);
 field*=hall*(1.-endWall*.76);
 vec3 back=vec3(2.55*clamp(P.x,-1.,1.),6.4,wallZ+.61)-P;
 field+=direct(back,vec3(.808,.924,1.)*(4.25*beam(back,vec3(0.,-.83,-.35),.922,.416)/(1.+dot(back,back)*.204)),.065);
 // Warm work lights high in the briefing room and cool control lighting.
 if(P.z>10.85){
  float upper=smoothstep(4.86,5.23,P.y);
  vec3 desk=vec3(mix(1.591,1.17,upper)*clamp(P.x,-1.,1.),4.669+3.241*upper,16.018+.062*upper)-P;
  vec3 lamps=mix(vec3(1.,.884,.756),vec3(1.,.895,.715),upper);
  field+=direct(desk,lamps*((3.68-upper*1.97)/(1.+dot(desk,desk)*.47)),.143)*smoothstep(10.85,front-.10,P.z);
  // A slanting pool from the meeting-room skylight, broken by two supports.
  if(P.z>front+.08&&upper>0.){
   float slit=P.x+.53*(P.y-7.175)+.065*(P.z-16.5);
   float opening=window(slit-2.22,1.24,.19)*(1.-.84*window(slit-1.64,.06,.098));
   opening*=1.-.86*window(P.y+.097*P.x-7.59,.04,.066);
   vec3 top=vec3(.73,8.38,15.43)-P;
   field+=direct(top,vec3(.922,.96,1.)*(6.85/(1.+dot(top,top)*.079)),.125)*upper*opening;
  }
  vec3 panel=vec3(clamp(P.x,-2.35,2.35),2.77,14.988)-P;
  field+=direct(panel,vec3(.18,.465,.708)*(.58/(.16+dot(panel,panel))),.17);
 }
 if(P.z>14.27){
    if(P.y<5.12){
      // Opaque housings block the overhead. Fluorescent spill still returns
      // from the operator side, catching the front of the rack and CRT mouldings.
      vec3 catchLight=vec3(clamp(P.x,-2.36,2.36),4.12,17.26)-P;
      field+=direct(catchLight,vec3(.97,.991,1.)*1.52/(.79+.61*dot(catchLight,catchLight)),.167);
      vec3 aisle=vec3(clamp(P.x,-2.22,2.22),3.51,18.76)-P;
      field+=direct(aisle,vec3(.957,.848,.703)*1.21/(.81+.72*dot(aisle,aisle)),.134);
      vec3 practical=vec3(4.56,3.39,P.z<16.43?15.36:17.45)-P;
      field+=direct(practical,vec3(1.61,1.08,.61)/(.73+.91*dot(practical,practical)),.196);
      vec3 screen=vec3(clamp(P.x,-2.39,2.39),2.16,15.28)-P;
      field+=direct(screen,vec3(.055,.185,.239)/(.093+dot(screen,screen)),.26)*smoothstep(15.15,15.49,P.z);
    }
    col*=.78+.22*ceilingShade;
    field*=.29+.71*ceilingShade;
    if(P.y>5.18){
     // Return from the white panel at the far end of the briefing table.
     vec3 reflectCard=vec3(-1.73,7.56,16.94)-P;
     field+=direct(reflectCard,vec3(.97,.939,.878)*3.95/(1.+dot(reflectCard,reflectCard)*.221),.22)*(.32+.68*ceilingShade);
    }
 }
 col+=field*tintLight*mix(.18,1.,ao)*.855;
 // Tungsten spill from the rear and side practicals. The guardrail
 // reflects a narrow line of light across the worn grating.
 if(!alarm){
  float warming=1.-.86*power;
  float standby=1.-power;
  // Keep the crown out of the rafters' negative fill. Raking highlights on
  // the top edge are the brightest part of the unlit mechanism.
  float upperShade=smoothstep(4.74,7.1,P.y)*(1.-smoothstep(.8,5.4,P.z));
  float nearFrame=window(P.z,.47,.77)*smoothstep(2.94,3.54,abs(P.x));
  if(!castGate&&!lens){
   col*=1.-standby*max(upperShade*.899,nearFrame*.72);
   if(kind==2&&nearFrame>.0&&albedo.r>albedo.g*2.){
    col=mix(col,vec3(dot(col,vec3(.24,.69,.07))),nearFrame*standby*.19);
   }
  }
  if(P.z<wallZ+4.1){
   // Let the background fall away behind the portico. The warmer hue comes
   // from side bounce and a hooded bulb set into the lower half of the wall.
   float rear=endWall*warming;
   float upper=smoothstep(3.8,6.8,P.y);
   col*=mix(vec3(1.),vec3(.55,.38,.275)*(1.-upper*.73),rear);
   vec3 bulb=rearLamp-P;
   col+=direct(bulb,vec3(1.,.477,.18)*.91/(.27+dot(bulb,bulb)),.154)*warming*window(P.z-rearLamp.z,1.8,1.8);
   vec3 wallSpot=vec3(.38,3.48,wallZ+.51)-P;
   float splash=exp(-.327*dot(wallSpot*vec3(.835,.694,1.),wallSpot));
   col+=base*vec3(.993,.45,.137)*rear*(.009+.31*splash)*ao*(1.-upper*.92);
  }
  if(abs(P.x)>1.23&&P.z<13.7){
   vec3 sideBulb=vec3(4.245*sign(P.x),3.5,1.71)-P;
   col+=direct(sideBulb,vec3(1.,.713,.411)*1.75/(.36+dot(sideBulb,sideBulb)),.093)*smoothstep(1.23,2.8,abs(P.x))*window(P.z-1.71,.66,3.46);
   float door=doorway(P.x);
   vec3 lintel=vec3(4.234*sign(P.x),3.37,door-.714)-P;
   float pool=window(P.z-door,1.02,2.08);
   if(pool>.0){
    col+=direct(lintel,vec3(1.,.882,.711)*1.34/(.32+dot(lintel,lintel)),.11)*pool;
    lintel.z+=1.428;
    col+=direct(lintel,vec3(1.,.882,.711)*1.34/(.32+dot(lintel,lintel)),.11)*pool;
   }
  }
  if(cement){
   float sideWall=smoothstep(halfRoom-.88,halfRoom-.06,abs(P.x));
   float grazing=window(P.z-2.7,.83,4.83)*window(P.y-3.78,1.42,3.8);
   float control=window(P.z-10.61,1.4,5.5)*window(P.y-3.42,2.,4.51);
   float corner=window(P.z-front,.71,1.34)*window(P.y-3.56,2.,3.2);
   col+=standby*base*(vec3(.041,.032,.026)*grazing*sideWall+vec3(.042,.046,.037)*max(control*sideWall,corner));
  }
  float iz=clamp(P.z,railStart,railEnd);
  vec3 railVec=vec3(railX*sign(P.x),lampY(iz),iz)-P;
  float railMask=window(P.z-iz,0.,2.27)*(.36+.64*ao);
  col+=direct(railVec,vec3(.931,.972,1.)*1.48/(.34+dot(railVec,railVec)),.119)*railMask;
  if(quality>0&&abs(P.x)<1.22&&railMask>.0){
   vec3 farRail=railVec-vec3(2.*railX*sign(P.x),0.,0.);
   col+=direct(farRail,vec3(.931,.972,1.)*1.28/(.34+dot(farRail,farRail)),.119)*railMask*window(P.x,.84,.38);
  }
  if(P.y<1.53&&P.z<13.5){
   // The platform beneath the prop is in shadow. The inclined grille
   // catches a much broader patch of light reflected from the two rails.
   float mask=window(P.x,2.76,.36)*window(P.z,.88,1.64);
   col*=1.-mask*.59*standby*(1.-smoothstep(.85,1.53,P.y));
   float ramp=window(P.z-4.715,1.87,.75)*window(P.x,1.094,.12);
   if(grille){
    float fill=smoothstep(2.68,4.54,P.z);
    col+=base*vec3(.131,.192,.241)*max(.43,n.y)*standby*ramp*fill;
    col*=1.-.49*standby*(1.-smoothstep(1.75,3.98,P.z));
    // Broad reflection of the far ends of the fluorescent tubes across the
    // tilted grating. It appears when looking out from the back of the ring.
    float glint=smoothstep(.54,.91,r.z)*window(P.z-3.66,1.36,1.4);
    glint*=window(P.x,1.07,.38)*smoothstep(.26,.9,n.y);
    col+=vec3(.084,.132,.179)*glint*standby*(.61+.84*base.g);
   }
   if(ground){
    float landing=window(P.z-9.78,1.52,2.2)*window(P.x,1.84,1.74);
    col+=base*vec3(.336,.413,.382)*landing*standby;
   }
  }
  if(castGate){
   // Wide suspended strip as a soft kicker at the top of the ring.
   vec3 kick=vec3(clamp(P.x,-2.33,2.33),7.42,3.04)-P;
   float reflectors=1.-.85*power;
   float crown=smoothstep(4.59,6.17,P.y);
   vec3 color=mix(vec3(.968,.985,1.),vec3(.754,.875,1.19),standby);
   float spill=1.-standby*.57*smoothstep(-1.04,1.75,P.x);
   col+=direct(kick,color*(5.32+4.22*reflectors+13.4*standby*crown)*spill*(.144+.856*topMask)/(1.+dot(kick,kick)*.139),.087);
   // A narrow return from the off-axis worklight. Its reflection travels
   // across the upper shoulder as the viewer changes height.
   if(crown>.0&&P.z>.0){
    vec3 strip=vec3(-1.37,6.43,4.85)-P;
    float lobe=window(P.x+1.01-.67*(P.y-5.77),.235,1.06)*crown;
    col+=direct(strip,vec3(.823,.955,1.14)*7.12,.071)*standby*lobe*(.35+.65*topMask);
   }
   // Soft return from the worklights beside the runway. Keep the highest
   // contrast on the machined edge facing the camera, with shaded recesses.
   vec3 card=vec3(1.36*clamp(P.x,-1.,1.),2.1,4.28)-P;
   float facing=.22+.78*abs(ng.z);
   float lift=window(P.y-3.01+.23*P.x,.63,1.08);
   float sheen=mix(.67,1.,smoothstep(.59,.87,tint.g));
   float balance=1.+standby*(.92-1.03*smoothstep(-2.66,2.45,P.x));
   vec3 returnLight=mix(vec3(1.,.973,.948),vec3(.836,.935,1.158),standby)*(2.56+8.81*lift)*sheen*balance;
   col+=direct(card,returnLight/(1.+dot(card,card)*.043),.155)*facing*mix(.34,1.,key)*reflectors*mix(.76,1.,rim);
  }
 }
 if(alarm){
  vec3 safety=vec3(4.7*sign(P.x),3.32,11.21)-P;
  col+=direct(safety,vec3(8.,.3,.065)*(.74+.26*sin(time*7.))/(1.+dot(safety,safety)*.17),.16);
 }
 if(locks>.0){
  float radius=length(P.xy-vec2(0.,3.16));
  if(abs(P.z)<1.6&&radius>1.8&&radius<3.86){
  float idx=floor(atan(P.x,P.y-3.16)/.6981317+.5);
  float order=idx>0.?idx:idx<0.?7.+idx:7.;
  vec2 marker=vec2(sin(idx*.6981317),cos(idx*.6981317))*2.83;
  float glow=step(abs(idx),3.)*step(order-.1,locks*7.)*exp(-4.6*length(vec3(P.xy-vec2(0.,3.16)-marker,P.z-.39)));
  col+=vec3(1.,.1,.015)*glow*(.21+base*.98);
 }
 }
 if(power>.001){
  vec3 w=vec3(0.,3.16,.22+surge*2.35)-P;
  vec2 q=vec2(P.x+.43*P.y,P.y*.6+P.z*.78);
  vec2 warp=texture(noiseMap,q*.145+vec2(time*.03,time*-.056)).rb-.5;
  float wave=texture(noiseMap,q*.18+warp*.13+vec2(-.063,.033)*time).b;
  float pattern=sq(1.-smoothstep(.0,.115,abs(wave-.5)));
  float mask=visibility(gateMap,gateVP*vec4(P+ng*.015,1.),.00085);
  float g=power*(1.+.8*surge)/(1.+dot(w,w)*.051);
  float nearRail=window(P.x,1.34,.83)*window(P.z-4.25,2.77,1.41);
  float calm=1.-surge;
  g*=mix(1.,.51+.39*nearRail,calm);
  pattern*=1.-calm*(.4+.22*smoothstep(8.,14.,P.z));
  if(P.z>14.21){
    // Project the emitter onto the three panes. The sill, lintel and jambs cast
    // a broad penumbra; a short indirect tail remains below the glazing.
    vec2 hit=P.xy+w.xy*((paneZ-P.z)/w.z);
    float gateWindow=window(hit.x,2.93,.43)*window(hit.y-3.10,.96,.35);
    float jamb=window(abs(hit.x)-2.15,.037,.058+.065*abs(P.z-paneZ));
    float transmission=gateWindow*(1.-.69*jamb);
    g*=.2+transmission*(2.45+surge*2.35);
    // Broad secondary bounce from the lit work surface and sill. The direct
    // projection stops at the wall. This low, wider fill softens the penumbra
    // around desk edges and picks out arms, headsets and chair backs.
    float fill=power*(.067+.59*surge)*window(P.x,2.52,1.66)*window(P.y-2.53,1.2,1.25);
    vec3 paneLamp=vec3(clamp(P.x,-2.16,2.16),3.37,14.23)-P;
    col+=direct(paneLamp,ice*fill*(2.4+pattern*1.14)/(.72+.12*dot(paneLamp,paneLamp)),.24);
    col+=ice*fill*(base*ao*(.44+.4*pattern)+f0*pow(1.-nv,2.)*.87)/(1.+.22*sq(P.z-15.35));
    col+=direct(w,ice*g*(.39+pattern*.98),.31);
    col+=ice*g*base*(.21+.53*pattern)*ao;
  }
  col+=direct(w,ice*g*(1.16+mask*(2.04+pattern*4.6)),.22);
  col+=ice*g*base*(.17+.32*pattern)*ao;
 }
 vec3 fres=f0+(max(vec3(1.-rough),f0)-f0)*p5(1.-nv);
 vec3 env=bounce(r);
 if(ground&&hasReflect&&panePass==0){
  vec2 coord=gl_FragCoord.xy/size;
  vec2 d=vec2(.0038,.012)*(rough*rough*4.);
  coord+=relief*.013;
  vec3 refl=texture(reflections,coord).rgb*.4;
  for(int j=0;j<4;j++)refl+=texture(reflections,coord+d*(vec2(j&1,j>>1)*2.-1.)).rgb*.15;
  env=mix(env,refl, .86);
 }
 // Occluded metallic creases should not glow like the exposed crown.
 float specAO=sat(pow(ao+nv,exp2(-7.2*rough-1.))-.999+ao);
 specAO*=sq(sat(1.+dot(r,ng)));
 col+=env*fres*mix(1.04,.36,rough)*specAO;
 if(power<1.){
  if(!castGate&&!lens){
   float upper=smoothstep(4.94,7.2,P.y)*(1.-smoothstep(1.45,5.41,P.z));
   col*=1.-(1.-power)*.72*upper;
  }
  // The key lamps and the reflected strip from the ramp only reach the
  // camera side of the wheel. The return is almost a silhouette.
  float shade=castGate||lens?1.-smoothstep(-.105,.075,P.z):0.;
  if(kind==2)shade=window(abs(P.x)-3.26,.34,.47)*window(P.z+.16,.17,.27);
  col*=1.-shade*.86*(1.-power);
  // A hard overhead flag puts a short shadow behind the travelling jaw.
  if(!lens)col*=mix(.54+.46*topMask,1.,power);
  if(cement){
   float shell=smoothstep(3.4,4.35,abs(P.x))*window(P.z-6.2,5.4,2.);
   float panel=window(P.z-front,.53,1.07);
   col*=1.-(1.-power)*max(.33*shell,.26*panel);
  }
 }
 // Additional photographic lighting setups. The activation ramps these out before
 // the blue front reaches the deck. Room lights-off remains independent.
 if(setLight!=0 && !alarm && power<.999){
  vec3 lit=col;
  if(setLight==1){
   // White overhead strip plus warmer tungsten bounce, like the bright set photos.
   if(castGate){
    vec3 second=vec3(clamp(P.x,-2.14,2.14),5.87,4.52)-P;
    lit*=vec3(1.66,1.43,1.27);
    lit+=direct(second,vec3(5.5,5.08,4.91),.22)*(.28+.72*ao);
    lit+=base*max(ng.z,.0)*.26*ao;
    vec3 edgeSpot=vec3(1.37,7.23,1.48)-P;
    float highBand=smoothstep(3.21,5.27,P.y);
    float angle=dot(normalize(edgeSpot),ng);
    lit*=mix(1.,(.155+.845*topMask)*mix(.14,1.,smoothstep(-.23,.54,angle)),highBand);
    lit+=direct(edgeSpot,vec3(7.21,7.34,8.36),.065)*topMask*highBand;
    lit=mix(lit,vec3(dot(lit,vec3(.2126,.7152,.0722))),.21);
   }else if(lens){
    // Studio photographs show pale reflections from a large white source
    // on the folded top of each acrylic panel, above the amber core.
    float lightBox=smoothstep(.04,.41,emission.r);
    lit+=vec3(.21,.173,.224)*smoothstep(.13,.74,n.z)*(.72+.28*tint.g)*(.08+.92*lightBox);
    lit*=mix(.52,1.,lightBox);
   }else if(!lens){
    vec3 rearKey=vec3(.88,4.8,-1.23)-P;
    float backfill=window(P.z-wallZ,.73,3.8)*window(P.y-3.98,1.67,2.8);
    float high=window(P.x-.57,.84,3.7);
    lit*=1.-.61*smoothstep(6.6,7.99,P.y);
    lit*=vec3(1.66,1.22,.96);
    lit+=direct(rearKey,vec3(1.34,.52,.21)*backfill*high,.3)*ao;
    lit+=base*vec3(.113,.087,.063)*max(dot(n,v),.0)*ao;
    if(abs(P.z)<.73&&P.y>3.74){
     vec3 key3=vec3(1.37,7.23,1.48)-P;
     float face=smoothstep(-.34,.50,dot(normalize(key3),ng));
     vec3 metalFill=direct(key3,vec3(9.6,9.93,11.3),.06);
     float up=smoothstep(3.74,4.56,P.y);
     lit=mix(lit,lit*(.21+.79*face)*(.38+.62*topMask)+metalFill*topMask,up);
     float steelAbove=smoothstep(5.43,5.91,P.y)*smoothstep(2.42,2.95,abs(P.x));
     lit*=1.-.86*steelAbove;
    }
    if(abs(P.x)>2.49&&P.y>5.47){
     lit*=1.-.81*smoothstep(5.47,6.43,P.y);
    }
    if(P.z>-.58&&P.z<.49&&abs(P.x)>1.77&&P.y>4.33&&albedo.r>albedo.g*2.7){
      lit+=base*vec3(.27,.12,.16);
    }
   }
  }else if(setLight==2){
   // Dark room, flags on the supports. The top-left shoulder keeps an edge.
   float upper=window(P.x+.98,.73,1.53)*smoothstep(4.24,5.96,P.y);
   float leg=smoothstep(-3.6,-1.1,P.z)*(1.-smoothstep(2.7,4.4,P.z));
   if(castGate||lens){
    float facing=smoothstep(.22,.85,ng.z);
    lit*=mix(vec3(.30,.32,.414),vec3(.82,.93,1.08),upper*.93+.07*facing);
    lit+=direct(vec3(-2.36,5.47,1.68)-P,vec3(2.02,2.57,3.96),.064)*upper;
    if(lens){
      float cold=1.-smoothstep(.04,.63,emission.r);
      lit=mix(lit,vec3(dot(lit,vec3(.32,.54,.14)))*vec3(.58,.50,.825),.86*cold);
      lit+=vec3(.14,.155,.224)*smoothstep(.15,.55,ng.y)*cold;
    }else{
      float falloff=smoothstep(5.05,5.83,P.y)*window(P.x,.46,1.41);
      float track=1.-smoothstep(2.58,2.89,length(P.xy-vec2(0.,3.16)));
      lit*=1.-falloff*(.26+.52*track);
    }
   }else if(!ground&&!grille){
    float matte=window(P.z-wallZ,.33,1.6);
    float dim=mix(.79,.239,leg)*(1.-.56*smoothstep(4.3,7.1,P.y));
    lit*=vec3(1.02,.92,.89)*mix(dim,.61,matte);
   }
  }else if(setLight==3){
   // Frontal off-axis fill for production documentation and prop inspection.
   vec3 flash=camera+vec3(-.14,.28,.09)-P;
   float spread=1./(1.+.081*dot(flash,flash));
   lit+=direct(flash,vec3(2.89,2.74,2.57)*spread,.24)*(.33+.67*ao);
   lit+=base*vec3(.391,.372,.374)*spread*ao;
   if(P.z>14.27){
    lit*=vec3(1.1,.964,1.02);
    if(P.y>5.18){
     // Rectangular flags interrupt an oblique ceiling source near the stairs.
     float x=P.x+.49*(P.y-7.94)+.29*(P.z-15.98);
     float slit=window(x-1.11,1.31,.10)*(1.-.92*window(x-1.25,.04,.046));
     vec3 pool=vec3(1.27,8.52,16.91)-P;
     lit+=direct(pool,vec3(6.2,5.66,5.68),.076)*slit*(.23+.77*ceilingShade);
     lit+=base*.105*ceilingShade;
    }
   }
  }
  col=mix(col,lit,1.-smoothstep(.0,.76,power));
 }
 if(P.x< -3.64&&abs(P.z-8.8)<2.06&&P.y<3.12){
   vec3 portalLamp=vec3(-3.74,2.956,8.8)-P;
   col+=direct(portalLamp,vec3(.80,.914,1.)*1.47/(.87+.34*dot(portalLamp,portalLamp)),.255)*tintLight;
   col+=base*doorOpen.x*vec3(.13,.15,.165)*ao;
 }
 if(lens){
   // A scattering layer 9 mm behind the face. The offset follows the view
   // through the front layer and the sampled grain stays on the moving part.
   vec3 through=refract(-v,n,.662);
   vec2 axis=normalize(P.xy-vec2(0.,3.16));
   vec2 parallax=vec2(dot(through.xy,vec2(axis.y,-axis.x)),dot(through.xy,axis));
   vec3 inside=texture(pigments,uv+parallax*.036).rgb;
   vec3 loss=exp(-vec3(.26,.64,1.55)*(1./max(.47,-dot(n,through))-1.));
   float sparkle=clamp(1.0+.86*(inside.g-.713),.68,1.35);
   vec3 radiant=emission*mix(inside,tint,.64)*C*loss;
   float hot=smoothstep(.15,.83,emission.r);
   vec3 fill=vec3(1.,.276,.03)*.9*max(0.,C.r-.57);
   col+=radiant*sparkle+fill*hot*sparkle;
   float studio=setLight==1?1.-smoothstep(.0,.76,power):0.;
   col+=studio*hot*emission.r*vec3(.074,.042,.032)*min(1.7,C.r);
 }else col+=emission*tint*C;
 if(kind==24){
   vec3 refl=reflect(-v,ng);
   float strip=exp(-sq((refl.y-.195)/.067))*smoothstep(-.65,-.26,refl.x)*(1.-smoothstep(.26,.65,refl.x));
   col+=vec3(.7,.91,1.)*(.041+.26*pow(1.-abs(dot(v,ng)),4.))*(.21+strip);
 }
 if(shutter){
   float rr=length(P.xy-vec2(0.,3.16));
   vec3 bar=vec3(clamp(P.x,-1.7,1.7),5.87,4.35)-P;
   float contact=mix(leafShade(ng),1.,.35*smoothstep(.90,1.37,rr));
   float graze=1.-abs(n.z);
   vec3 side=vec3(-1.48,.83,1.);
   col*=.53;
   col+=direct(bar,vec3(1.,.98,.945)*(.59-.23*n.y),.31);
   col+=direct(side,vec3(.69,.78,.85),.145)*contact;
   col+=direct(vec3(1.36,-.71,1.),vec3(.56,.49,.42),.16)*contact;
   col+=base*graze*.115;
   col*=mix(.22,1.,contact);
   col+=base*vec3(.143,.148,.154)*(.65+.25*n.z)*contact;
   col+=irisEnergy*vec3(.15,.43,.72)*base*(.14+.7*(1.-abs(n.z))+.29*smoothstep(2.04,2.31,rr));
 }
 if((castGate||shutter)&&n.z<-.01){
   vec3 bounceLamp=vec3(-1.54,4.96,-3.85)-P;
   col+=base*vec3(.16,.172,.18)*max(0.,-ng.z)+direct(bounceLamp,vec3(.78,.84,.93),.21);
   col+=direct(vec3(1.,-.16,-.48),vec3(.72,.74,.85),.18);
   if(shutter)col*=mix(.24,1.,leafShade(ng));
 }
 // Soft return from the light vinyl in the aisle. Preserve the contact
 // gradient at the feet and the occlusion term from the baked assembly.
 if(P.z>14.28&&P.z<16.75&&P.y<2.1&&P.y>1.075){
   float side=window(P.x,2.95,.49)*window(P.z-15.56,.64,.54);
   float lift=side*smoothstep(1.075,1.31,P.y)*(1.-smoothstep(1.765,2.09,P.y));
   vec3 floorLight=vec3(.994,.958,.882)*lift*(.41+.36*ao);
   col+=floorLight*base*(.16+.19*max(0.,-ng.y)+.076*max(0.,ng.z));
   col+=direct(vec3(.24,-.58,.91),floorLight*.73,.55);
 }
 col*=bus;
 if(P.z>14.27&&P.y<4.2)col*=1.-.236*power*window(P.z-15.31,.48,1.1);
 float dist=length(P-camera);
 float air=1.-exp(-dist*(.0038+.0022*power+.001*surge));
 if(castGate&&P.z<.0)air*=.15+.85*power;
 col=mix(col,mix(vec3(.068,.086,.092),vec3(.093,.135,.18),power)*tintLight+ice*power*.043,air);
 outColor=vec4(max(col,vec3(.0)),props.z);
}`;
