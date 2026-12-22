// SG-1 Gateroom • water column, suspended droplets and standing wave
// One connected parameterised surface, in metres. Only the optical model
// switches between the jet and the quiet pool. All positions are seekable.
(function (root) {
  'use strict';
  const R = 2.299, CY = 3.16, TAU = Math.PI * 2;
  const shaderHeader = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D turbulence;
uniform highp sampler3D eddies;
uniform sampler2D waveAtlas;
uniform mat4 vp;
uniform vec3 eye;
uniform float clockTime, age, collapse, thrust, powerLevel, shutter;
uniform int tier;
const float aperture = ${R};
const vec3 origin = vec3(0.,${CY},0.);
float saturate(float x){ return clamp(x,0.,1.); }
float gauss(float x){ return exp(-x*x); }
`;

  // The head is a fluted, uneven *rim* around a dimmer interior.
  // The UV chart is periodic in azimuth, including all displacements.
  const surgeShape = `
vec4 field(vec3 p){
    vec3 a=floor(p), b=fract(p);
    vec3 lookup=a+(b*b*(3.-2.*b))+.5;
    return textureLod(eddies, lookup * (1./48.), 0.) * 2. - 1.;
}
vec3 plume(vec2 dir, float u, vec2 profile, out vec2 foam) {
    float nose=smoothstep(.57,.84,u);
    float anchor=smoothstep(.00,.15,u);
    float tip=smoothstep(.00,.25,profile.x);
    // Curl the rim round the moving front. Lagrangian flow is slower
    // there than at the narrow, rapidly moving throat.
    float f=age*3.2;
    vec3 q=vec3(dir*profile.x,profile.y*.75-f*.51);
    vec4 a=field(q*2.2+14.);
    vec4 b=field(q*5.+.40*a.zwx+21.);
    vec4 c=field(q*10.+.29*b.ywz+8.);
    vec4 n=.62*a+.27*b+.14*c;
    vec2 streak=field(vec3(dir*7.7*tip,2.*u-.33*f)+31.).xy;
    float fingers=smoothstep(.22,.99,.69*streak.x+.31*streak.y);
    float flutter=.36*n.x+.055*streak.y+fingers*.08;
    float width=profile.x*(1.+flutter*anchor*(.81+.41*nose));
    float z=profile.y + anchor*(n.z*(.14+.40*nose)+fingers*(.13+.28*nose)+.074*c.z);
    vec2 bias=vec2(.115*sin(6.7*u+f*.42),.086*sin(8.2*u-.53*f))*u;
    width*=1.+.065*sin(25.*u-6.*age)*anchor;
    // Centre point has no azimuth. Taper all azimuth-dependent terms.
    bias*=tip;
    vec2 xy=dir*width + bias;
    xy += (vec2(.05,.105)*u + .042*n.yw)*anchor;
    foam=vec2(n.y+.65*fingers,.39*c.x+n.z);
    return vec3(xy,z);
}

`;
  const skinVertex = shaderHeader + surgeShape + `
layout(location=0) in vec3 param;
layout(location=1) in vec2 profile;
out vec3 localPos;
out vec3 refPos;
out vec3 chart;
out vec2 turbulenceData;
void main() {
    float u=param.z;
    vec2 dir=param.xy;
    vec2 h=(aperture*(1.-u))*dir;
    float t=clockTime;
    float r=length(h);
    vec4 ripple=textureLod(waveAtlas,h*.18+vec2(.055*t,-.028*t),0.);
    float disturbance=sin(r*18.-t*5.+(ripple.a-.5)*3.)*.017+(.5-ripple.b)*.060;
    float rebound = gauss((age-1.68)*3.3);
    disturbance+=(.085*rebound+.063*collapse)*sin(21.*r-14.*age+ripple.r);
    vec3 settled=vec3(h,disturbance*smoothstep(0.,.16,aperture-r));
    // Retreat into the throat while the mechanical shutter is engaged.
    // The undisturbed event horizon remains visible from the back.
    settled.z-=shutter*.122;
    vec3 pos=settled;
    vec3 ref=settled;
    vec2 foam=vec2(0.);
    if(thrust>.0001){
       ref=plume(dir,u,profile,foam);
       pos.xy=mix(settled.xy,ref.xy,smoothstep(.0,.89,thrust));
       pos.z=mix(settled.z,ref.z,thrust);
    }
    chart=param;
    refPos=ref;
    localPos=pos;
    turbulenceData=foam;
    gl_Position=vp*vec4(pos+origin,1.);
}`;

  const skinFragment = shaderHeader + `
in vec3 localPos;
in vec3 refPos;
in vec3 chart;
in vec2 turbulenceData;
out vec4 outColor;
vec4 flowNoise(vec2 p){ return texture(turbulence, p*(1./128.))*2.-1.; }
vec4 waves(vec2 uv){ return texture(waveAtlas,uv)*2.-1.; }
const mat2 spin=mat2(.839,.544,-.544,.839);

// Downward drift, crossing wave trains and a radial echo produce the
// characteristic calm silver surface, without a rotating texture.
vec3 quietPool(vec2 p, vec3 viewDir) {
    float t=clockTime;
    float r=length(p);
    vec2 dir=p/max(.05,r);
    float edge=max(0.,aperture-r);
    vec4 distortion=flowNoise(.78*p+vec2(.23*t,.18*t)+13.);
    vec2 q=p+.094*distortion.xy;
    vec4 a=waves(q*vec2(.128,.214)+vec2(.019,.046)*t);
    vec4 b=waves((transpose(spin)*q)*vec2(.127,.185)+vec2(-.024,.018)*t+.012*a.xy);
    vec4 c=waves((p+.037*a.xy+.027*b.xy)*vec2(.34,.55)+vec2(.034,-.047)*t);
    float roll=16.*r-3.8*t+1.94*a.z+1.14*b.z+dot(dir,vec2(.34,.52));
    float secondary=23.*length(p+vec2(.15,.16))-5.25*t+1.61*b.z;
    float wake=gauss((age-1.75)*2.56);
    vec2 slope = .33*a.xy+.35*spin*b.xy+.145*c.xy;
    slope+=dir*(.175*cos(roll)+.082*sin(secondary)+.26*wake*sin(r*22.-age*17.));
    vec3 vein=vec3(0.);
    float detailMask=1.-smoothstep(.004,.029,length(fwidth(p)));
    if(tier>=1) {
        // Travelling capillary bands become visible as the camera moves
        // close. Warp them with the broad waves, not screen coordinates.
        vec2 wet=p+.084*slope+.026*distortion.yx;
        vec4 g=waves(spin*wet*vec2(.88,1.35)+vec2(.033,-.086)*t);
        vec4 l=waves((wet+.011*g.yx)*vec2(1.71,2.52)+vec2(-.063,.107)*t);
        float tendril=gauss(5.3*(g.z+.32*l.x+.23*b.y));
        float highlight=gauss(4.7*(l.y+.27*g.x-.12*a.z));
        vein=vec3(.132,.185,.24)*tendril*(.23+.72*highlight);
        slope+=detailMask*(.076*g.xy+.049*l.xy);
        if(tier>=3){
            vec4 fleck=waves(spin*(wet+.008*l.xy)*4.11+vec2(.045,.127)*t);
            float focus=gauss(3.2*(fleck.z+.45*l.z));
            slope+=detailMask*.034*fleck.xy;
            vein+=vec3(.21,.32,.49)*focus*highlight*(.27+.62*tendril);
        }
    }
    if(tier>=2) {
        vec4 cap=waves(spin*(p+.033*distortion.yw+.024*slope)*.87+vec2(.065,.13)*t);
        slope+=.059*cap.xy;
        if(tier>=4) slope+=.026*waves((p-.020*a.xy)*1.71+vec2(.05,-.21)*t).yx;
    }
    slope*=.97+collapse*.84;
    float signZ=viewDir.z>=0.?1.:-1.;
    vec3 normal=normalize(vec3(slope,signZ));
    vec3 mirror=reflect(-viewDir,normal);
    float grazing=pow(1.-saturate(dot(viewDir,normal)),3.);
    // Sample a deeper luminous layer through a refracted ray. Sampling
    // it at a different scale and speed creates parallax at grazing angles.
    vec3 ray=refract(-viewDir,normal,.748);
    vec2 through=q+.58*ray.xy+.14*slope;
    vec4 d=waves(.227*through+vec2(-.049,.011)*t);
    float density=.44+.17*distortion.z+.15*a.z+.097*d.z+.101*cos(roll-.5)+.055*cos(secondary);
    float fold=abs(.69*d.x+.41*b.y+.17*c.z+.29*a.w);
    float glint=gauss(fold*5.7);
    float spec=gauss(2.45*(mirror.y-.45-.27*mirror.x));
    float crest=gauss(6.7*(mirror.y+.31-.19*mirror.x));
    float bright=smoothstep(.12,.95,density+.19*mirror.y+.12*glint);
    vec3 color=mix(vec3(.022,.082,.237),vec3(.145,.417,1.06),bright);
    color+=vec3(.10,.15,.25)*glint*(.32+.81*bright);
    color+=vec3(.36,.43,.58)*spec*spec*(.14+.85*bright);
    color+=vec3(.21,.32,.49)*crest*(.11+.82*bright);
    color+=vec3(.32,.43,.48)*grazing;
    color+=vein*detailMask*(.38+.96*bright+.66*crest);
    // Overlap under the metal lip to hide rasterisation seams.
    // Once the surge drains, attenuate the large white folds first.
    // Preserve the smallest travelling reflections and a soft central lift.
    float settle=smoothstep(1.7,2.74,age)*(1.-collapse);
    vec3 sheet=vec3(.076,.199,.413)+.57*color+vec3(.12,.193,.22)*exp(-.679*dot(p,p));
    float rim=smoothstep(.56,2.29,length(p));
    sheet*=mix(vec3(.86,.95,1.),vec3(.31,.44,.72),rim);
    sheet+=vec3(.29,.44,.72)*pow(max(0.,glint*spec),5.);
    color=mix(color,sheet,settle);
    color*=.42+.51*smoothstep(.0,.59,edge);
    color+=vec3(.14,.31,.70)*exp(-9.5*edge)*(.8+.55*d.z+.31*distortion.x);
    color+=vec3(.44,.62,.75)*exp(-59.*edge);
    return color;
}

vec3 cataract(vec3 v, vec3 geometricNormal) {
    float u=chart.z;
    vec3 p=refPos;
    float flow=age*3.2;
    float tip=smoothstep(.53,.87,u);
    // Sample 3D turbulence through the moving sheet. The axial stretch
    // increases in the fast neck and relaxes at the stagnating tip.
    vec3 q=vec3(p.xy,p.z*.63-.66*flow);
    q.z+=.46*max(0.,p.z-3.1);
    vec4 a=texture(eddies,q*(3./48.))*2.-1.;
    vec4 b=texture(eddies,(q+.117*a.xyz)*(8./48.))*2.-1.;
    vec4 c=texture(eddies,(q+.081*b.zxy)*(20./48.))*2.-1.;
    vec4 f=texture(eddies,(q+.04*c.yzw)*(43./48.))*2.-1.;
    vec3 detail=.31*f.xyz+.47*c.xyz+.53*b.yxz;
    if(tier>=2) detail+=.25*(texture(eddies,(q-.025*c.xyz)*(80./48.)).xyz*2.-1.);
    if(tier>=4) detail+=.11*(texture(eddies,(q+.02*f.xyz)*(130./48.)).xyz*2.-1.);
    vec3 base=normalize(vec3(p.xy,clamp((u-.68)*6.,0.,1.4)+.94*max(0.,1.-u*4.)));
    base*=sign(dot(base,v));
    vec3 n=normalize(mix(base,geometricNormal,.21)+detail);
    float facing=abs(dot(v,n));
    float fresnel=pow(1.-clamp(facing,0.,1.),2.);
    float folds=gauss((.68*c.y+.27*f.x+.41*b.w)*4.4);
    float depth=.33+.43*a.x+.25*b.z+.34*turbulenceData.x+.27*c.z;
    float cellular=.38*turbulenceData.y+.47*a.w+.38*b.x+.24*f.z;
    float froth=smoothstep(.09,.83,cellular+.36*folds+.14*tip);
    float gleam=smoothstep(.24,1.,.26+.54*n.y+.33*n.x+.46*detail.y);
    vec3 col=mix(vec3(.009,.058,.241),vec3(.092,.51,1.37),saturate(depth));
    col+=vec3(.057,.143,.27)*folds;
    col+=vec3(.65,.94,1.05)*froth*(.41+.62*gleam);
    col+=vec3(.188,.35,.52)*fresnel;
    col+=vec3(.29,.45,.68)*gleam*gleam;
    col+=vec3(1.,1.4,1.72)*pow(folds,4.)*gleam*(.23+froth);
    return col;
}
void main(){
    vec3 viewDir=normalize(eye-origin-localPos);
    vec3 dX=dFdx(localPos), dY=dFdy(localPos);
    float r=length(localPos.xy);
    float transition=max(1.-smoothstep(.025,.16,age),collapse);
    float dissolve=0.;
    if(transition>.0001) {
        vec4 noise=flowNoise(localPos.xy*3.4+vec2(clockTime,.44*clockTime));
        float erosion=.078*noise.z+.046*noise.x;
        float front=age<.16 ? (r/aperture)-1.22*(1.-transition)
                           : collapse*1.24-(1.-r/aperture);
        if(front+erosion>0.) discard;
        dissolve=exp(15.*(front+erosion));
    }
    float jetAmount=smoothstep(.008,.53,thrust)*smoothstep(.0,.15,chart.z);
    vec3 color=vec3(0.);
    if(jetAmount<.999) color=quietPool(localPos.xy,viewDir);
    if(jetAmount>.001){
        vec3 normal=normalize(cross(dX,dY)+vec3(0.,0.,1.e-12));
        color=mix(color,cataract(viewDir,normal),jetAmount);
    }
    float flash=gauss((age-.19)*7.)+.22*gauss((age-1.535)*8.);
    color+=vec3(.56,1.1,1.7)*(flash*.49+dissolve);
    color*=mix(.48,1.,saturate(powerLevel))*(1.-.53*collapse);
    outColor=vec4(color,1.);
}`;

  // Spray seeds share the analytic envelope with the skin. Families of
  // droplets peel away from individual crests, then fall back, with a
  // coarser translucent mist between them. The same seed always follows
  // the same path when playing a shot backwards.
  const dropletsVertex = shaderHeader + surgeShape + `
layout(location=0) in vec4 seed;
layout(location=1) in vec4 anchor;
uniform float screenScale;
out float opacity;
out float shine;
out vec2 axis;
out float mist;
void main(){
    vec2 dir=vec2(cos(seed.x),sin(seed.x));
    float flight=max(0.,age-anchor.z);
    float release=smoothstep(.03,.44,flight)*(1.-smoothstep(.58,1.4,flight));
    float speed=seed.y;
    float u=seed.z;
    vec2 foam;
    vec3 surface=plume(dir,u,anchor.xy,foam);
    surface.xy=mix(dir*(aperture*(1.-u)),surface.xy,smoothstep(.0,.89,thrust));
    surface.z*=thrust;
    float nose=smoothstep(.56,.91,u);
    vec3 heading=vec3(dir*(1.-.56*nose),.02+.83*nose);
    vec3 offset=heading*speed*(.85+.80*anchor.w);
    offset.y-=flight*flight*.25;
    vec3 pos=surface+offset*release;
    vec4 clip=vp*vec4(origin+pos,1.);
    vec4 forward=vp*vec4(heading,0.);
    axis=normalize(forward.xy*clip.w-clip.xy*forward.w+vec2(.0001));
    float envelope=release*thrust;
    mist=step(.85,seed.w);
    float size=.0042+.019*pow(seed.w,4.)+mist*.031;
    size*=(1.03-speed*.44)*(.4+.72*envelope);
    float diameter=screenScale*size/max(.1,clip.w);
    gl_PointSize=clamp(diameter,1.,28.);
    gl_Position=clip;
    opacity=envelope*mix(.68,.013,mist)*(.54+.56*seed.z)*saturate(diameter);
    shine=seed.w;
}`;
  const dropletsFragment=`#version 300 es
precision highp float;
in float opacity;
in float shine;
in vec2 axis;
in float mist;
out vec4 outColor;
void main(){
    vec2 q=gl_PointCoord*2.-1.;
    q.y=-q.y;
    float streak=dot(q,vec2(-axis.y,axis.x));
    float d=dot(q,q)+mix(1.43,.08,mist)*streak*streak;
    float alpha=mix(1.-smoothstep(.012,1.,d),exp(-5.4*d),mist);
    outColor=vec4(vec3(.44,.82,1.4)+shine*.73,alpha*opacity);
}`;

  function randomStream(seed) {
    return function () {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return seed/4294967296;
    };
  }
  // Periodic Fourier synthesis. xy are analytic partial derivatives of
  // the z channel. w stores a second, phase-shifted scalar field.
  function buildWaves(n) {
    const rnd=randomStream(36123), data=new Uint8Array(n*n*4);
    const bands=35, lut=new Float32Array(n*2), channels=[];
    for(let i=0;i<n;++i) {
      lut[i*2]=Math.sin(i*TAU/n);
      lut[i*2+1]=Math.cos(i*TAU/n);
    }
    let energy=0, slopes=0;
    for(let b=0;b<bands;++b){
      const a=TAU*rnd(),k=3+Math.pow(rnd(),1.77)*23;
      const x=Math.round(k*Math.cos(a)),y=Math.round(k*Math.sin(a));
      const strength=1/Math.pow(k,.91);
      channels.push([x,y,strength,Math.floor(rnd()*n)]);
      energy+=strength*strength;
      slopes+=k*k*strength*strength;
    }
    const hGain=65/Math.sqrt(energy*.5), sGain=54/Math.sqrt(slopes*.25);
    const byte=x=>Math.max(0,Math.min(255,Math.round(x+127.5)));
    let cursor=0;
    for(let y=0;y<n;y++) for(let x=0;x<n;x++){
      let a=0,b=0,c=0,d=0;
      for(let j=0;j<channels.length;j++){
        const w=channels[j], index=((w[0]*x+w[1]*y+w[3])&(n-1))*2;
        const slope=lut[index+1]*w[2];
        a+=slope*w[0]; b+=slope*w[1]; c+=lut[index]*w[2]; d+=slope;
      }
      data[cursor++]=byte(a*sGain); data[cursor++]=byte(b*sGain);
      data[cursor++]=byte(c*hGain); data[cursor++]=byte(d*hGain);
    }
    return data;
  }

  // Profile from the inside of the ring through the accelerated core
  // to the lifted, folded leading edge and the receding centre.
  const sections=[[R,0],[1.99,.076],[1.59,.23],[1.23,.54],[.93,1.01],
    [.81,1.52],[.75,2.12],[.73,2.65],[.84,3.12],[1.02,3.47],
    [1.12,3.85],[.99,4.14],[.73,4.3],[.54,4.22],[.30,4.08],[0,4.03]];
  const spline=(u,d)=>{
    const t=u*(sections.length-1), i=Math.floor(t), f=t-i;
    const sample=j=>sections[Math.min(sections.length-1,Math.max(0,i+j))][d];
    const a=sample(-1),b=sample(0),c=sample(1),e=sample(2);
    return b+.5*f*((c-a)+f*((2*a-5*b+4*c-e)+f*(-a+3*b-3*c+e)));
  };

  function buildMesh(around,along) {
    const vertices=new Float32Array((along+1)*around*5);
    const indices=new Uint16Array(along*around*6);
    let v=0,i=0;
    for(let row=0; row<=along; ++row){
      const u=row/along, radius=spline(u,0), z=spline(u,1);
      for(let col=0;col<around;col++){
        const a=TAU*col/around;
        vertices[v++]=Math.cos(a);
        vertices[v++]=Math.sin(a);
        vertices[v++]=u;
        vertices[v++]=radius;
        vertices[v++]=z;
        if(row===along)continue;
        const p=row*around+col,q=row*around+(col+1)%around;
        indices[i++]=p; indices[i++]=q; indices[i++]=p+around;
        indices[i++]=p+around; indices[i++]=q; indices[i++]=q+around;
      }
    }
    return {vertices,indices};
  }

  root.makeFluid = function makeFluid(gl) {
    const textures=[],programs=[],buffers=[],vaos=[];
    function link(vertexSource,fragmentSource){
      const p=gl.createProgram();
      for(const [type,source] of [[gl.VERTEX_SHADER,vertexSource],[gl.FRAGMENT_SHADER,fragmentSource]]){
        const shader=gl.createShader(type);
        gl.shaderSource(shader,source);
        gl.compileShader(shader);
        if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error('Fluid shader: '+gl.getShaderInfoLog(shader));
        gl.attachShader(p,shader);
        gl.deleteShader(shader);
      }
      gl.linkProgram(p);
      if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('Fluid link: '+gl.getProgramInfoLog(p));
      programs.push(p);
      const u={};
      for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
        const name=gl.getActiveUniform(p,i).name;
        u[name]=gl.getUniformLocation(p,name);
      }
      return {p,u};
    }
    function pattern(n,data){
      const texture=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);
      textures.push(texture);
    }
    function vao(vertices,indices=null){
      const handle=gl.createVertexArray();
      vaos.push(handle);
      gl.bindVertexArray(handle);
      function buffer(target,data){
        const b=gl.createBuffer();
        buffers.push(b);
        gl.bindBuffer(target,b);
        gl.bufferData(target,data,gl.STATIC_DRAW);
      }
      buffer(gl.ARRAY_BUFFER,vertices);
      gl.enableVertexAttribArray(0);
      if(indices){
        gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1,2,gl.FLOAT,false,20,12);
        buffer(gl.ELEMENT_ARRAY_BUFFER,indices);
      }else{
        gl.vertexAttribPointer(0,4,gl.FLOAT,false,32,0);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,16);
      }
      return {handle,count:indices?indices.length:vertices.length/8};
    }
    const water=link(skinVertex,skinFragment);
    const mist=link(dropletsVertex,dropletsFragment);
    const rnd=randomStream(7711);
    gl.activeTexture(gl.TEXTURE0);
    pattern(128,Uint8Array.from({length:128*128*4},()=>Math.floor(256*rnd())));
    pattern(256,buildWaves(256));
    gl.bindTexture(gl.TEXTURE_2D,null);
    const volume=gl.createTexture();
    const D=gl.TEXTURE_3D;
    textures.push(volume);
    gl.bindTexture(D,volume);
    const volumeTexels=new Uint8Array(48*48*48*4);
    for(let i=0;i<volumeTexels.length;i++) volumeTexels[i]=Math.floor(256*rnd());
    gl.texImage3D(D,0,gl.RGBA8,48,48,48,0,gl.RGBA,gl.UNSIGNED_BYTE,volumeTexels);
    gl.texParameteri(D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.generateMipmap(D);
    gl.bindTexture(D,null);
    const meshes=[[72,48],[120,90],[192,144],[256,216]].map(([x,y])=>{
      const {vertices,indices}=buildMesh(x,y);
      return vao(vertices,indices);
    });
    const seeds=new Float32Array(7400*8);
    for(let i=0;i<seeds.length;){
      const theta=rnd()*TAU, baseU=.16+.72*Math.pow(rnd(),.46);
      const n=5+Math.floor(rnd()*16), release=.11+rnd()*.38;
      const speed=.084+.63*rnd(), drift=rnd();
      for(let j=0;j<n && i<seeds.length;j++){
        const spread=rnd(), u=baseU+.072*(rnd()-.5);
        seeds[i++]=theta+(.03+.094*spread)*(rnd()-.5);
        seeds[i++]=speed*spread;
        seeds[i++]=u;
        seeds[i++]=rnd();
        seeds[i++]=spline(u,0);
        seeds[i++]=spline(u,1);
        seeds[i++]=release;
        seeds[i++]=drift;
      }
    }
    const spray=vao(seeds);
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER,null);

    function ramp(lo,hi,t){
      const u=Math.max(0,Math.min(1,(t-lo)/(hi-lo)));
      return u*u*(3-2*u);
    }
    const particles=[0,800,1950,3000,4760,7400];
    const geoBytes=seeds.byteLength+meshes.reduce((bytes,m,i)=>
      bytes+m.count*2+(m.count/6+[72,120,192,256][i])*20,0);
    const textureBytes=4*((128*128+256*256)*4/3-2/3+48**3+24**3+12**3+6**3+3**3+1);
    function draw(s,camera,quality,targetHeight=gl.drawingBufferHeight,stats=null){
      const age=s.age-26.4;
      if(age<=.025 || s.close>=1.33) return;
      const collapse=ramp(.15,1.33,s.close);
      const thrust=ramp(.068,.705,age)*(1-ramp(.713,1.685,age))*(1-collapse);
      // The surface normal and refraction are computed per fragment.
      // Fewer radial strips suffice once the last recoil has settled.
      quality=Math.min(5,Math.max(0,quality|0));
      const active=age>2.36;
      const mesh=meshes[active?(quality<2?0:quality<4?1:2):(quality<1?0:quality<3?1:quality<5?2:3)];
      const u=water.u, eye=camera.position;
      gl.useProgram(water.p);
      gl.uniformMatrix4fv(u.vp,false,camera.vp);
      gl.uniform3f(u.eye,eye.x,eye.y,eye.z);
      gl.uniform1f(u.age,age);
      gl.uniform1f(u.shutter,s.iris>0?smooth(0,.27,s.iris):0);
      gl.uniform1f(u.clockTime,s.t);
      gl.uniform1f(u.collapse,collapse);
      gl.uniform1f(u.thrust,thrust);
      gl.uniform1f(u.powerLevel,s.light);
      gl.uniform1i(u.tier,quality);
      gl.activeTexture(gl.TEXTURE0+6);
      gl.bindTexture(gl.TEXTURE_2D,textures[0]);
      gl.uniform1i(u.turbulence,6);
      gl.activeTexture(gl.TEXTURE0+7);
      gl.bindTexture(gl.TEXTURE_2D,textures[1]);
      gl.uniform1i(u.waveAtlas,7);
      gl.activeTexture(gl.TEXTURE0+8);
      gl.bindTexture(gl.TEXTURE_3D,volume);
      gl.uniform1i(u.eddies,8);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindVertexArray(mesh.handle);
      gl.drawElements(gl.TRIANGLES,mesh.count,gl.UNSIGNED_SHORT,0);
      if(stats){stats.draws++;stats.triangles+=mesh.count/3;}
      if(thrust>.01 && quality>0){
        const v=mist.u;
        gl.useProgram(mist.p);
        gl.uniformMatrix4fv(v.vp,false,camera.vp);
        gl.uniform1f(v.age,age);
        gl.uniform1i(v.eddies,8);
        gl.uniform1f(v.thrust,thrust);
        gl.uniform1f(v.screenScale,camera.projection[5]*targetHeight);
        gl.bindVertexArray(spray.handle);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        gl.drawArrays(gl.POINTS,0,particles[quality]);
        if(stats)stats.draws++;
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }
      gl.bindVertexArray(null);
    }
    function destroy(){
      vaos.forEach(v=>gl.deleteVertexArray(v));
      buffers.forEach(b=>gl.deleteBuffer(b));
      programs.forEach(p=>gl.deleteProgram(p));
      textures.forEach(t=>gl.deleteTexture(t));
    }
    return {draw,destroy,geoBytes,textureBytes,volume};
  };
})(window);
