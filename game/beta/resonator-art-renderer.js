/* Resonator: cast copper, machined brass and recessed physical guides. */
window.createAlgarSlidingRenderer=function(host){
'use strict';
const canvas=document.createElement('canvas');canvas.className='resonator-render';canvas.setAttribute('aria-hidden','true');canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:false});if(!gl)return null;
const VS=`attribute vec3 aP,aN;attribute float aM;uniform mat3 uView,uModel;uniform vec3 uOffset;uniform vec2 uSize,uCenter;uniform float uScale;varying vec3 p,n,local,tangent,localEye,localN;varying float m;void main(){local=aP;m=aM;p=uView*(uModel*aP+uOffset);n=uView*uModel*aN;tangent=uView*uModel*vec3(1.,0.,0.);vec3 eye=vec3(0.,0.,3.9)-p;mat3 basis=uView*uModel;localEye=vec3(dot(eye,basis[0]),dot(eye,basis[1]),dot(eye,basis[2]));localN=aN;float w=3.9-p.z;gl_Position=vec4(p.x*uScale*7.8/uSize.x+uCenter.x*w,p.y*uScale*7.8/uSize.y+uCenter.y*w,-p.z,w);}`;
const FS=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 p,n,local,tangent,localEye,localN;varying float m;uniform mat3 uView,uModel;uniform sampler2D uWear;uniform float uSeed,uTime,uPower,uAlpha,uCavity;uniform vec4 uAperture;
vec3 studio(vec3 r,float rough){
 vec3 a=normalize(vec3(-.69,.67,.53)),b=normalize(vec3(.77,.23,.39)),d=normalize(vec3(-.14,-.88,.36));
 float A=max(0.,dot(r,a)),B=max(0.,dot(r,b)),D=max(0.,dot(r,d));
 // Long rectangular reflections soften the broad face and brighten the bevel.
 float stripAxis=dot(r,normalize(vec3(.73,.65,.18)))*mix(5.5,2.4,rough);
 float strip=exp(-stripAxis*stripAxis)*pow(A,mix(9.,3.,rough));
 float cool=pow(B,mix(23.,5.,rough));
 return vec3(.026,.034,.039)+vec3(3.35,2.28,1.32)*pow(A,mix(34.,5.,rough))
   +vec3(1.7,1.18,.72)*strip+vec3(.19,.87,1.10)*cool+vec3(.78,.40,.16)*pow(D,7.);
}
// Smooth, nonperiodic-looking 3D mineral density. All inputs are object-local.
float mineralHash(vec3 v){v=fract(v*.1031);v+=dot(v,v.yzx+19.19);return fract((v.x+v.y)*v.z);}
float mineralNoise(vec3 v){
 vec3 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);
 return mix(mix(mix(mineralHash(i),mineralHash(i+vec3(1,0,0)),f.x),mix(mineralHash(i+vec3(0,1,0)),mineralHash(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(mineralHash(i+vec3(0,0,1)),mineralHash(i+vec3(1,0,1)),f.x),mix(mineralHash(i+vec3(0,1,1)),mineralHash(i+vec3(1,1,1)),f.x),f.y),f.z);
}
// Find the actual rear facet of the closed core along the refracted ray.
void exitFace(vec3 p,vec3 d,vec4 plane,inout float dist,inout vec3 normal){
 float den=dot(plane.xyz,d);if(den>.0001){float t=(plane.w-dot(plane.xyz,p))/den;if(t>.0002&&t<dist){dist=t;normal=plane.xyz;}}
}
void coreExit(vec3 p,vec3 d,inout float dist,inout vec3 normal){
 exitFace(p,d,vec4(1.0000000,0.0000000,0.0000000,0.4174992),dist,normal);
 exitFace(p,d,vec4(0.6792927,0.7208331,0.1376994,0.4150000),dist,normal);
 exitFace(p,d,vec4(0.7097324,-0.6925318,-0.1291497,0.4200000),dist,normal);
 exitFace(p,d,vec4(0.5918450,0.0613935,0.8037104,0.4017265),dist,normal);
 exitFace(p,d,vec4(0.2732671,0.6451476,0.7135192,0.4210298),dist,normal);
 exitFace(p,d,vec4(0.5396593,-0.6357679,0.5518759,0.3838226),dist,normal);
 exitFace(p,d,vec4(-0.1541107,-0.0397393,0.9872541,0.3835219),dist,normal);
 exitFace(p,d,vec4(-0.2819343,0.6459922,0.7093710,0.4036372),dist,normal);
 exitFace(p,d,vec4(0.0593201,-0.7147419,0.6968681,0.4130592),dist,normal);
 exitFace(p,d,vec4(-0.9347656,-0.0357717,0.3534596,0.4238235),dist,normal);
 exitFace(p,d,vec4(-0.6760260,0.7208269,0.1529618,0.4303828),dist,normal);
 exitFace(p,d,vec4(-0.6017508,-0.7300231,0.3239789,0.3963727),dist,normal);
 exitFace(p,d,vec4(-0.9338690,0.0627906,-0.3520598,0.3877258),dist,normal);
 exitFace(p,d,vec4(-0.6650696,0.6443090,-0.3775558,0.3973748),dist,normal);
 exitFace(p,d,vec4(-0.7513614,-0.6471555,-0.1290189,0.3973077),dist,normal);
 exitFace(p,d,vec4(-0.1514718,-0.0048848,-0.9884495,0.3960622),dist,normal);
 exitFace(p,d,vec4(0.0715281,0.6468424,-0.7592619,0.4328309),dist,normal);
 exitFace(p,d,vec4(-0.2644966,-0.6699090,-0.6937315,0.4123035),dist,normal);
 exitFace(p,d,vec4(0.5886444,-0.0596499,-0.8061883,0.4209274),dist,normal);
 exitFace(p,d,vec4(0.5388341,0.7208086,-0.4359963,0.3990238),dist,normal);
 exitFace(p,d,vec4(0.3280085,-0.7391261,-0.5883052,0.3842539),dist,normal);
 exitFace(p,d,vec4(0.1376790,0.9834216,-0.1180106,0.3750000),dist,normal);
 exitFace(p,d,vec4(-0.1763012,-0.9794512,0.0979451,0.3530000),dist,normal);
}
void main(){
 vec3 N=normalize(n),E=normalize(vec3(0.,0.,3.9)-p);if(m>=7.&&m<14.&&dot(N,E)<0.)N=-N;vec3 R=reflect(-E,N);float nv=clamp(dot(N,E),0.,1.),rim=pow(1.-nv,3.);
 float key=max(0.,dot(N,normalize(vec3(-.65,.72,.7)))),fill=max(0.,dot(N,normalize(vec3(.8,-.25,.4))));
 vec4 w=texture2D(uWear,local.xy*.78+vec2(uSeed,fract(uSeed*.618)));vec3 c;float alpha=1.;
 if(m>=19.9){
  // UV-like data in localN: longitudinal coordinate, outward height, sheet weight.
  float u=clamp(localN.x,0.,1.),h=clamp(localN.y,0.,1.);
  float arch=pow(max(0.,sin(3.14159265*u)),.82);
  float phase=uSeed*31.4159;
  float globalPulse=.87+.13*sin(uTime*2.15);
  float drift=.72+.18*sin(uTime*1.35+phase+u*3.1)+.10*sin(uTime*.73-phase*1.31-u*6.);
  float crest=.81+.12*sin(uTime*1.19+phase+u*4.2)+.07*sin(uTime*.68+phase*2.4);
  float tip=1.-smoothstep(.10,max(.22,crest),h);
  float base=exp(-h*4.7);
  float colourPhase=.5+.5*sin(uTime*.78+phase+u*2.8-h*2.2);
  vec3 ray=mix(vec3(.015,.42,2.1),vec3(.025,1.9,.37),colourPhase);
  ray=mix(ray,vec3(.035,1.45,1.65),.37+.20*sin(uTime*.51+phase+u*4.1));
  float power=max(0.,uPower)*globalPulse;
  c=ray*(1.15+2.7*base)*power+vec3(.42,.95,.90)*base*power*.63;
  alpha=arch*arch*tip*tip*drift*localN.z*min(1.,power)*(.36+.50*base);
 }else if(m>=16.){
  vec3 marker=m<16.5?vec3(.025,.55,1.):m<17.5?vec3(.31,.97,.12):vec3(1.,.09,.06);
  c=marker*(.42+.75*uPower);
 }else if(m<3.5||m>13.5){
  float mm=m>13.5?(mod(floor(m+.5),2.)<.5?0.:3.):m;
  bool copper=mm<.5,brass=mm>.5&&mm<1.5,black=mm>1.5&&mm<2.5;
  vec3 metal=copper?vec3(.67,.295,.125):brass?vec3(.96,.77,.44):black?vec3(.018,.028,.031):vec3(.34,.14,.067);
  float rough=copper?.47:brass?.23:black?.87:.60;
  float worn=smoothstep(.23,.77,fract(uSeed*6.173+.31));
  float stain=1.+(w.r-.57)*mix(.55,2.35,worn);
  float exposed=smoothstep(.25,.55,length(local.xy));
  stain+=worn*exposed*max(0.,w.r-.58)*.32;
  // Patina and polish use the immutable plate coordinates, never the camera.
  vec4 patina=texture2D(uWear,local.xy*.38+vec2(uSeed*.72,.41));
  float aged=clamp((.59-patina.r)*2.8,0.,.20)*worn;
  metal=mix(metal,metal*vec3(.61,.74,.72),aged);
  rough=clamp(rough+(1.-w.a)*.17+worn*.05,.17,.94);
  vec3 reflectance=metal+(vec3(1.)-metal)*rim*.13;
  vec3 broad=studio(R,rough);
  vec3 T=tangent-N*dot(tangent,N);
  T=normalize(T+vec3(.0001));
  vec3 halfKey=normalize(E+normalize(vec3(-.69,.67,.53)));
  float grainAxis=dot(halfKey,T)*(copper?2.7:4.5);
  float sheen=pow(max(0.,dot(N,halfKey)),copper?9.:22.)*exp(-grainAxis*grainAxis);
  c=metal*(.105+.25*key+.075*fill)*stain+reflectance*broad*(copper?.78:brass?1.05:.56)*stain;
  if(!black)c+=metal*vec3(1.10,.81,.55)*sheen*(brass?.45:.19);
  c+=vec3(.012,.065,.074)*rim*(.25+.75*fill)*(black?.20:1.);
  if(black)c*=.36;
 }else if(m<4.5){float depth=clamp((1.05-length(local))/.29,0.,1.);c=vec3(.0006,.001,.0014)+exp(-5.4*depth)*vec3(.019,.032,.039)*(.25+.75*key);c+=vec3(.04,.65,.18)*uPower*.28;}
 else if(m<5.5){c=mix(vec3(.002,.018,.022),mix(vec3(.026,.74,.64),vec3(.06,1.,.24),smoothstep(.4,.9,uPower)),.12+.88*uPower);}
 else if(m<6.5){float wave=.50+.50*sin(uTime*3.1+local.y*9.+local.x*7.);vec3 light=mix(vec3(.015,.72,1.8),vec3(.07,1.9,.47),wave);c=light*(.28+3.4*uPower);}
 else {
  float k=mod(floor(m+.5)-7.,3.),isCore=step(12.5,m);
  vec3 localView=normalize(localEye),surface=normalize(localN);
  if(dot(surface,localView)<0.)surface=-surface;
  vec3 inside=refract(-localView,surface,.625);
  // A short optical path through the shallow inlay, or a full chord through
  // the core. Sample absorption and emission behind the actual visible facet.
  float chord=1.5;vec3 rearN=vec3(0.,0.,-1.);
  if(isCore>.5)coreExit(local+inside*.0004,inside,chord,rearN);
  float thickness=mix(clamp((local.z-1.065)/max(.18,-inside.z),.018,.17),clamp(chord,.01,1.02),isCore);
  float active=smoothstep(.68,.96,uPower),ignition=clamp((uPower-1.42)*2.1,0.,1.);
  vec3 volume=vec3(0.),through=vec3(1.),hueSum=vec3(0.);
  float densitySum=0.;
  for(int j=0;j<5;j++){
   float f=(float(j)+.48)/5.;
   vec3 samplePos=local+inside*thickness*f;
   vec3 q=mix(vec3(samplePos.xy*6.6,(samplePos.z-1.10)*15.),samplePos*2.65,isCore);
   // Domain-warped optical layers, fine mineral cleavage, and distinct
   // conductor palettes. The gradients and inclusions are fixed in the stone.
   vec3 v=q*3.4+vec3(1.1+uSeed*8.,4.7,9.3);
   float broad=mineralNoise(v);
   float detail=mineralNoise(v*2.9+vec3(3.1,7.4,1.8));
   float chroma=active*(mix(.18,.37,isCore)*sin(uTime*2.1+q.z*3.1+q.y*2.2)+.045*sin(uTime*7.5+q.x*5.));
   float grad=smoothstep(-.90,.90,q.y+.21*q.x+.24*(broad-.5)+chroma);
   vec3 blue=mix(vec3(.009,.035,.68),vec3(.045,.76,1.0),grad);
   vec3 green=mix(vec3(.006,.43,.09),vec3(.78,1.0,.085),grad);
   vec3 red=mix(vec3(.31,.022,.78),vec3(1.0,.038,.09),grad);
   // Three broad connected regions, not rainbow stripes. Green bridges
   // cobalt and violet; scarlet is confined to the third mineral sector.
   float axis=q.y*.58+q.x*.65+q.z*.29+.24*(broad-.5)+chroma;
   vec3 coreBlue=mix(vec3(.008,.045,.70),vec3(.025,.68,1.),smoothstep(-1.3,-.25,axis));
   vec3 coreGreen=mix(vec3(.008,.60,.29),vec3(.59,.93,.12),grad);
   vec3 coreRed=mix(vec3(.58,.018,.82),vec3(.98,.052,.09),smoothstep(.38,1.05,axis));
   vec3 coreColour=mix(coreBlue,coreGreen,smoothstep(-.70,-.06,axis));
   coreColour=mix(coreColour,coreRed,smoothstep(.22,.80,axis));
   vec3 colour=isCore>.5?coreColour:(k<.5?blue:k<1.5?green:red);
   // Irregular cleavage planes and finer inclusions beneath the surface.
   float plane=dot(q,vec3(2.4,-3.1,1.6))+(broad-.5)*2.8;
   float strata=.5+.5*sin(plane*4.9);
   float lamina=smoothstep(.82,.99,strata);
   float fineField=mineralNoise(v*1.65+vec3(detail*1.4));
   float density=smoothstep(.13,.88,broad*.65+detail*.20+fineField*.15);
   float cloud=smoothstep(mix(.53,.62,isCore),.90,density);
   float vein=pow(clamp(1.-abs(2.*fineField-1.),0.,1.),11.)*(.44+.56*lamina);
   // Subsurface glass fracture planes: small, irregular, coloured caustics.
   // Their strength depends on the refracted view direction.
   float fracture=pow(clamp(1.-abs(sin(plane*2.1+detail*.75)),0.,1.),18.);
   float glassFlash=fracture*(.18+.82*pow(abs(dot(inside,normalize(vec3(.74,-.45,.51)))),3.));
   float splitPlane=abs(dot(q,vec3(-1.7,2.4,1.25))+.40*(detail-.5));
   float splitGlint=exp(-splitPlane*splitPlane*42.)*smoothstep(.21,.60,broad);
   float clearZone=1.-smoothstep(.26,.65,density);
   // Internal vibrating light source: phase varies with position and depth.
   // Absorption makes dark inclusions stay dark even when the light surges.
   float pulse=.64+.36*sin(uTime*3.4+q.y*4.1+q.x*2.3+q.z*3.2);
   float fine=.86+.14*sin(uTime*9.1+q.z*9.+q.x*4.);
   float trapped=pow(.5+.5*sin(q.x*5.7+q.y*4.2+detail*5.),7.)*vein+.23*lamina*(1.-cloud);
   vec3 absorb=mix(vec3(.012,.018,.024),vec3(2.6,2.32,2.14),cloud);
   absorb+=(vec3(1.)-colour)*(mix(.85,.38,isCore)+.63*cloud);
   vec3 transmit=exp(-absorb*mix(.24,.62*clamp(thickness/.72,.16,1.3),isCore));
   float localLight=(.025+.48*(1.-cloud))*(.55+.45*detail);
   float inner=(.055+active*(.78+1.36*pulse*fine+1.02*ignition))*(1.-.78*cloud);
   vec3 emission=colour*(localLight+inner+vein*(.12+.55*active*pulse)+trapped*.37+glassFlash*(.55+.50*active)+splitGlint*.38+clearZone*.085);
   volume+=through*emission*(.38+.10*isCore);
   through*=transmit;densitySum+=density;hueSum+=colour;
  }
  float density=densitySum*.2;
  float fresnel=.045+.82*pow(1.-nv,4.);
  float gloss=pow(max(0.,dot(N,normalize(E+normalize(vec3(-.69,.67,.53))))),86.);
  vec3 sky=studio(R,.16);
  // Specular reflection is a physical facet highlight, not the animated light.
  float contrast=mix(1.24,.39,smoothstep(.38,.83,density));
  // Transmitted studio light and an approximate internal reflection at the
  // far wall give clear glass thickness rather than a cloudy stone surface.
  vec3 exitPos=local+inside*thickness;
  vec3 exitN=normalize(mix(vec3(exitPos.xy*3.,-1.),rearN,isCore));
  vec3 leaving=refract(inside,-exitN,1.60);
  float tir=1.-step(.001,length(leaving));
  vec3 redirected=normalize(mix(leaving,reflect(inside,-exitN),tir));
  vec3 exitDirection=normalize(uView*uModel*redirected);
  float internalFresnel=mix(.06+.75*pow(1.-clamp(abs(dot(inside,exitN)),0.,1.),4.),1.,tir);
  vec3 hue=hueSum*.2;
  vec3 filter=mix(vec3(.10),hue,.92);
  vec3 backlight=studio(exitDirection,.16)*through*filter*(.24+.74*internalFresnel);
  vec3 deepReflection=studio(normalize(uView*uModel*reflect(inside,-exitN)),.12)*filter*(.035+.16*internalFresnel)*(1.-density*.6);
  c=volume*(.74+.29*key)*contrast+backlight+deepReflection+sky*fresnel*.54+vec3(.77,.91,.96)*gloss*.85;
  // Colour-selective internal refraction and a moving, transmitted caustic.
  if(isCore>.5){
   vec3 dispersion=normalize(uView*uModel*normalize(redirected+vec3(.022,-.016,.031)));
   vec3 spectrum=vec3(studio(dispersion,.15).r,studio(exitDirection,.15).g,studio(normalize(exitDirection-vec3(.024,.009,.018)),.15).b);
   float pathPulse=.55+.45*sin(uTime*1.7+thickness*8.1+local.y*5.7);
   c+=spectrum*through*filter*(.14+.26*pathPulse)+hue*through*.16;
   c*=1.34;
  }else if(active>.5){
   float glowWave=.78+.22*sin(uTime*3.1+local.y*13.+uSeed*6.);
   c+=hue*(.46+.76*glowWave+.70*ignition)*(1.-.68*density);
  }
  alpha=clamp(1.-dot(through,vec3(.3333))*mix(.91,1.10,isCore)+.10*fresnel,mix(.45,.24,isCore),.985);
 }
 vec3 colour=pow(c/(1.+c),vec3(.50));
 if(uCavity>.001){vec3 a=uAperture.xyz;float cone=smoothstep(.55,.995,dot(normalize(p+vec3(.00001)),a));float trans=.018+cone*exp(-2.8*length(p-a*1.08))*(.12+.82*uAperture.w);colour=mix(vec3(.003,.006,.008),colour,mix(1.,trans,uCavity));colour+=vec3(.004,.017,.021)*cone*uCavity*uAperture.w*exp(-3.3*length(p-a*1.08));}
 gl_FragColor=vec4(colour,alpha*uAlpha);
}`;
function compile(type,src){let sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}const program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,VS));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,FS));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
const A={},U={};['aP','aN','aM'].forEach(k=>A[k]=gl.getAttribLocation(program,k));['uView','uModel','uOffset','uSize','uCenter','uScale','uWear','uSeed','uTime','uPower','uAlpha','uCavity','uAperture'].forEach(k=>U[k]=gl.getUniformLocation(program,k));
const T=Math.PI*2,I=[1,0,0,0,1,0,0,0,1],Z=[0,0,0],v=(x,y,z)=>[x,y,z],add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,n)=>a.map(x=>x*n),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>v(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]),unit=a=>mul(a,1/(Math.hypot(...a)||1)),mix=(a,b,f)=>add(mul(a,1-f),mul(b,f)),clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
function bake(){const N=512,L=N*N,tone=new Float32Array(L);const grain=atob('YmiAMnpEUJhKPoBQdHRWMsh6DqR6AAI4mKo4CHRKpJhQvD6Abj6Aekp0UJKAaCDImA62hiAIFIbsbgh0XIzgRKRoephQXIBEmFCYklZcjLYmmLwmLABu/qpESmiM/ow4mICeelxcRJJiesI4nmiGMozmOEoAFOD+YiaAUPLaJmikYoZ6PjiSXHS2aKSkJmhc/0p6FACq8qQsVj62+EQ+nm5iej4OkpJiwoZ08hQ4sOCwXHoAPv/mRCBQgPiGFICMdJ5KAFywVtSqaOBKCMLC4FC2CADa/qoIaD7U4BQ+qmKwnhQIznSkmKS8eg6YtryMqmIAaP//Sjhihv5oGoCSaM5WAKqeeqRo2pIsevhc4HS8AAj+/84aaFDm2hQ4tmiqpABW1IBodPKqDnrmhryqnlAAhv//OCBQhv5iAoCYgOYaGtqqSlza5j4atraG4HS2AA7y/pgAUGLO1Ag4tmLItgiq5oAmvPhEJoyqULxWwiAAnrzaGj6YdPh0AJKAmOBuhvK2Dp7sXBp6noZ0enR6ADi8tno4koy85kQstnrOmIDa4CZW7JIIYrxWqoxEtgAA5nTURIykev6qAJKMtqposNRcGtS8FFaqjJK2dIBuAIywvJ5Wnm7C8j4gtpi8YpikkhS2+GgsnrCAyM5iqggy5oD4VpKSdPKwAIC2pG50tpIySuC2MnSqdLbgpGKMANrCkqpisGi2/zgyvMJoSryGpCaqwko+toaA4OBKjAgC8oC2kpKSgP+kAJ7UhjKYtoy2jMiMJpJ0gLbstg7sALy2Vsh0yFzC/xoyzs5KYtR6sJK8tm5igICqzvI4kp4A/5iktqp6bviSAKTUmFa2nqS8VrCAjGJ0zqryyAD/AHTajOySkj6q5hpizsJimLCAvJhEkoxWXLCGyPg+aKoA/4yYsHQ4evh0GrzOknS2Ypi2blyYaDh6sIDUqgD+AHT/brY+VmLa7CZuyKqGnpJ6qqp6mIw+aIx6pM4gStQA/7CkmBSAjP9oILywkrZ0sIyqnoy8aFBimHS8qgD4AET/gLZEVqrsyAJiwozIjIa2gMKGhsIgYlCSmOBKYv8A+PiGhiyqvP9KDrCApMJWwpKYsGiSsAA+enTUyBr+PgD/nqo+aNTyvBR0qnrIaGLCXLaASrCYGm56ev96RP8Anv96qhSw1PJKILaAsLA4npJ0tlxWwoaMkkrg/xryngD/zp4+YuDOqghipIbOVlC8Vp6MRICwaKpubv+qIP8ARP90gAjCtuZEIKR0vJgmeoxopGJQqoCGbiyq/wC8mAD/wnQyaJK2vABWmHrIRCaSOJKSMpJ0gIw4FNSGAP8AAv9EbiB6es4+AIB6vJgOSmI4mFBEgHSGOA==');let seed=7911;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};for(let y=0;y<N;y++)for(let x=0;x<N;x++){let gx=(x+Math.floor(y*.39))%64,gy=y%64;gx=gx>31?63-gx:gx;gy=gy>31?63-gy:gy;let detail=(grain.charCodeAt(gy*32+gx)-128)/255;tone[y*N+x]=.57+(rand()-.5)*.03+detail*.18+Math.sin(y*.82+Math.sin(x*.035)*.6)*.014};function stamp(x,y,r,z){let k=Math.ceil(r);for(let a=-k;a<=k;a++)for(let b=-k;b<=k;b++){let q=(a*a+b*b)/(r*r);if(q<1)tone[((Math.round(y)+b+N)%N)*N+(Math.round(x)+a+N)%N]+=z*(1-q)*(1-q)}}for(let k=0;k<110;k++){let x=rand()*N,y=rand()*N,l=5+rand()*65,a=(rand()-.5)*1.3;for(let j=0;j<l;j++){let f=Math.sin(Math.PI*j/l);stamp(x+Math.cos(a)*j,y+Math.sin(a)*j,1.3,-.26*f);stamp(x+Math.cos(a)*j,y+Math.sin(a)*j+1.5,1.0,.15*f)}}for(let k=0;k<25;k++){let x=rand()*N,y=rand()*N,r=3+rand()*10;stamp(x,y,r,-.14);stamp(x-r*.4,y-r*.4,r*.5,.17)}let bytes=new Uint8Array(L*4);for(let i=0;i<L;i++){bytes[i*4]=Math.round(clamp(tone[i])*255);bytes[i*4+1]=bytes[i*4+2]=128;bytes[i*4+3]=Math.round(clamp(.7+(tone[i]-.57)*.8)*255)}let t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,bytes);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);gl.generateMipmap(gl.TEXTURE_2D);return t}const tex=bake();gl.uniform1i(U.uWear,0);
function builder(){let a=[];function tri(p,q,r,m,ns){let n=unit(cross(sub(q,p),sub(r,p)));[p,q,r].forEach((x,i)=>a.push(...x,...(ns?ns[i]:n),Array.isArray(m)?m[i]:m))}function quad(p,q,r,s,m,ns){tri(p,q,r,Array.isArray(m)?[m[0],m[1],m[2]]:m,ns&&[ns[0],ns[1],ns[2]]);tri(p,r,s,Array.isArray(m)?[m[0],m[2],m[3]]:m,ns&&[ns[0],ns[2],ns[3]])}function tube(points,r,m){for(let i=0;i<points.length-1;i++){let p=points[i],q=points[i+1],d=unit(sub(q,p)),u=unit(cross(d,Math.abs(d[1])>.9?v(1,0,0):v(0,1,0))),w=unit(cross(d,u));for(let j=0;j<6;j++){let k=j*T/6,l=(j+1)*T/6,A=add(mul(u,Math.cos(k)),mul(w,Math.sin(k))),B=add(mul(u,Math.cos(l)),mul(w,Math.sin(l)));quad(add(p,mul(A,r)),add(p,mul(B,r)),add(q,mul(B,r)),add(q,mul(A,r)),m,[A,B,B,A])}}}function finish(){let buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);return {buf,n:a.length/7}}return {tri,quad,tube,finish}}
const pole=v(0,0,1),P=(a,r,h)=>v(Math.sin(r)*Math.cos(a)*h,Math.sin(r)*Math.sin(a)*h,Math.cos(r)*h);
// Smooth fillets, including rounded leaf tips. A single contour is shared by the lip, slide and socket.
function contour(c){let a=[];for(let i=0;i<c.length;i++){let p=c[(i+c.length-1)%c.length],q=c[i],r=c[(i+1)%c.length],u=unit(mix(q,p,.075)),w=unit(mix(q,r,.075));for(let j=0;j<3;j++){let t=j/2;a.push(unit(add(add(mul(u,(1-t)*(1-t)),mul(q,2*t*(1-t))),mul(w,t*t))))}let count=Math.max(2,Math.ceil(Math.hypot(...sub(w,unit(mix(r,q,.075))))*13));for(let j=1;j<count;j++)a.push(unit(mix(w,unit(mix(r,q,.075)),j/count)))}return a}
function radial(p,f,h){return mul(unit(mix(p,pole,f)),h)}
function profile(b,c,pr){for(let k=0;k<pr.length-1;k++){let a=pr[k],d=pr[k+1];for(let i=0;i<c.length;i++){let j=(i+1)%c.length,prev=(i+c.length-1)%c.length,next=(i+2)%c.length;let p=radial(c[i],a[0],a[1]),q=radial(c[j],a[0],a[1]),r=radial(c[j],d[0],d[1]),s=radial(c[i],d[0],d[1]);let tangent0=sub(radial(c[j],a[0],a[1]),radial(c[prev],a[0],a[1])),tangent1=sub(radial(c[next],a[0],a[1]),radial(c[i],a[0],a[1]));let N0=unit(cross(tangent0,sub(s,p))),N1=unit(cross(tangent1,sub(r,q)));if(dot(N0,p)<-.01)N0=mul(N0,-1);if(dot(N1,q)<-.01)N1=mul(N1,-1);b.quad(p,q,r,s,a[2],[N0,N1,N1,N0])}}}
function face(b,c,shrink,h,m,cut=0){let steps=m>=14?9:4;for(let i=0;i<c.length;i++){let j=(i+1)%c.length;let A=unit(mix(c[i],pole,shrink)),B=unit(mix(c[j],pole,shrink));function pt(q,t){let a=Math.atan2(q[1],q[0]),r=cut+(Math.acos(clamp(q[2]))-cut)*t;return P(a,r,h+(m>=14?.039:0)*(1-t*t))}function norm(q,t){let a=Math.atan2(q[1],q[0]),rho=Math.acos(clamp(q[2])),q0=P(a-.002,rho,1),q1=P(a+.002,rho,1),u=pt(q0,t),w=pt(q1,t),r=pt(q,Math.min(1,t+.002)),p=pt(q,Math.max(0,t-.002)),N=unit(cross(sub(w,u),sub(r,p)));if(Math.hypot(...N)<.1)return unit(pt(q,t));return dot(N,pt(q,t))<0?mul(N,-1):N}for(let k=0;k<steps;k++){let f=k/steps,g=(k+1)/steps,p=pt(A,f),q=pt(B,f),r=pt(B,g),s=pt(A,g);b.quad(p,q,r,s,m,[norm(A,f),norm(B,f),norm(B,g),norm(A,g)])}}}
function rail(b,c,f,h,r,m){let a=c.map(p=>radial(p,f,h));a.push(a[0]);b.tube(a,r,m)}
function pin(b,a,r,h){let c=P(a,r,h),N=unit(c),X=unit(cross(N,v(0,1,0))),Y=unit(cross(N,X));let p=(t,s,z)=>add(add(c,mul(N,z)),add(mul(X,Math.cos(t)*s),mul(Y,Math.sin(t)*s)));for(let i=0;i<8;i++){let k=i*T/8,l=(i+1)*T/8;b.quad(p(k,.019,0),p(l,.019,0),p(l,.014,.010),p(k,.014,.010),1);b.tri(p(k,.014,.010),p(l,.014,.010),add(c,mul(N,.011)),1)}b.tube([p(0,.011,.012),p(Math.PI,.011,.012)],.0025,2)}
// Two curved, separately cast inserts share one moving base. The seam is
// constructed in the actual spherical geometry, not painted over the plate.
function castFace(b,c,metal){
 const poly=c.map(p=>{let q=unit(mix(p,pole,.105));return [q[0]/q[2],q[1]/q[2]]});
 const minX=Math.min(...poly.map(p=>p[0])),maxX=Math.max(...poly.map(p=>p[0])),span=maxX-minX;
 function bounds(x){let ys=[];for(let i=0;i<poly.length;i++){let p=poly[i],q=poly[(i+1)%poly.length];if(x>=Math.min(p[0],q[0])-1e-8&&x<=Math.max(p[0],q[0])+1e-8){if(Math.abs(q[0]-p[0])<1e-8)ys.push(p[1],q[1]);else ys.push(p[1]+(q[1]-p[1])*clamp((x-p[0])/(q[0]-p[0])))}}return ys.length?[Math.min(...ys),Math.max(...ys)]:[0,0]}
 const mid=x=>.018*Math.sin(Math.PI*(x-minX)/span);
 function point(x,y){let u=clamp((x-minX)/span),taper=Math.pow(Math.max(0,Math.sin(Math.PI*u)),.7),d=(y-mid(x))/.018;
  let depression=.0135*Math.exp(-d*d*1.1)*taper;return mul(unit(v(x,y,1)),1.126-depression)}
 function normal(x,y){let dx=sub(point(x+.0005,y),point(x-.0005,y)),dy=sub(point(x,y+.0005),point(x,y-.0005)),n=unit(cross(dx,dy));return dot(n,point(x,y))<0?mul(n,-1):n}
 function row(x){let [lo,hi]=bounds(x),z=mid(x),cap=y=>Math.max(lo,Math.min(hi,y)),knots=[lo,cap(z-.040),cap(z-.021),cap(z-.011),cap(z),cap(z+.011),cap(z+.021),cap(z+.040),hi],ys=[];
  for(let i=0;i<knots.length-1;i++){let n=i===0||i===knots.length-2?5:1;for(let j=0;j<n;j++)ys.push(knots[i]+(knots[i+1]-knots[i])*j/n)}ys.push(hi);return ys.map(y=>({p:point(x,y),n:normal(x,y)}))}
 let xs=[...poly.map(p=>p[0]),...Array.from({length:25},(_,i)=>minX+span*i/24)].sort((a,b)=>a-b).filter((x,i,arr)=>!i||x-arr[i-1]>1e-7);
 for(let i=0;i<xs.length-1;i++){let u=row(xs[i]),w=row(xs[i+1]);for(let j=0;j<u.length-1;j++){let p=u[j],q=w[j],r=w[j+1],s=u[j+1];b.quad(p.p,q.p,r.p,s.p,metal,[p.n,q.n,r.n,s.n])}}
}
function inlayFace(b,c,m){
 const poly=c.map(p=>{let q=unit(mix(p,pole,.105));return [q[0]/q[2],q[1]/q[2]]});
 const A=.176*.76,B=.176*1.28;
 // Polar angles include every outer contour corner and the eight socket
 // corners, so the surrounding metal stays a continuous watertight face.
 const theta=x=>((x%T)+T)%T;
 let angles=[...Array.from({length:48},(_,i)=>i*T/48),...poly.map(p=>theta(Math.atan2(p[1],p[0]))),...Array.from({length:8},(_,i)=>{let a=i*T/8+Math.PI/8;return theta(Math.atan2(B*Math.sin(a),A*Math.cos(a)))})].sort((a,b)=>a-b).filter((x,i,arr)=>!i||x-arr[i-1]>1e-6);
 let oct=Array.from({length:8},(_,i)=>{let a=i*T/8+Math.PI/8;return [A*Math.cos(a),B*Math.sin(a)]});
 function reach(poly,dx,dy){let r=Infinity;for(let i=0;i<poly.length;i++){let p=poly[i],q=poly[(i+1)%poly.length],ex=q[0]-p[0],ey=q[1]-p[1],den=dx*ey-dy*ex;if(Math.abs(den)<1e-9)continue;let t=(p[0]*ey-p[1]*ex)/den,u=(p[0]*dy-p[1]*dx)/den;if(t>0&&u>=-1e-7&&u<=1+1e-7)r=Math.min(r,t)}return r}
 function row(a){let dx=Math.cos(a),dy=Math.sin(a),outer=reach(poly,dx,dy),socket=reach(oct,dx,dy)/1.126;
  if(!Number.isFinite(outer)||!Number.isFinite(socket))throw Error('inlay contour');
  let rings=[socket*.89,socket*.95,socket,...Array.from({length:10},(_,i)=>socket+(outer-socket)*(i+1)/10)];
  return rings.map((r,j)=>{let x=dx*r,y=dy*r,h=j===0?1.061:j===1?1.092:1.126;
   // Continue the shallow groove only outside the inlaid seat.
   let channel=.010*Math.exp(-Math.pow((y-.018*Math.sin(x*5.5))/.018,2))*Math.min(1,Math.max(0,(r-socket)*15));
   return mul(unit(v(x,y,1)),h-channel)})
 }
 const rows=angles.map(row);for(let i=0;i<rows.length;i++){let p=rows[i],q=rows[(i+1)%rows.length];for(let j=0;j<p.length-1;j++){
  let a=p[j],d=p[j+1],e=q[j+1],f=q[j],mat=j===0?3:j===1?1:m;
  // Inner cut wall needs a real bevel normal, broad plate gets radial normals.
  b.quad(a,d,e,f,mat,j<2?undefined:[unit(a),unit(d),unit(e),unit(f)])
 }}
}
function plate(c,kind,fixed){let b=builder(),m=fixed?3:0;
 profile(b,c,[[.003,.952,4],[.003,.986,2],[.018,1.022,m],[.032,1.067,3],[.044,1.093,1],[.060,1.112,1],[.076,1.126,1],[.090,1.126,3],[.105,1.126,m]]);
 if(kind)inlayFace(b,c,14);else castFace(b,c,fixed?15:14);face(b,c,.003,.952,4);
 // The entire face is one uninterrupted cast piece. Only its centre is recessed.
 for(let i=0;i<c.length;i+=Math.max(1,Math.floor(c.length/3))){let q=c[i],a=Math.atan2(q[1],q[0]),r=Math.acos(q[2]);pin(b,a,r*.73,1.126)}
 if(fixed){let z=1.145;const p=(a,r,h)=>v(Math.cos(a)*r,Math.sin(a)*r,h);for(let i=0;i<20;i++){let a=i*T/20,d=(i+1)*T/20;b.quad(p(a,.085,z-.015),p(d,.085,z-.015),p(d,.065,z+.006),p(a,.065,z+.006),1);b.tri(p(a,.065,z+.006),p(d,.065,z+.006),v(0,0,z+.006),3)}b.tube([v(-.026,-.004,z+.014),v(.026,-.004,z+.014)],.006,1);b.tube([v(0,-.004,z+.014),v(0,.035,z+.014)],.005,1)}
 return b.finish()}
function socket(c){let b=builder();profile(b,c,[[.005,1.040,1],[.022,1.044,1],[.044,1.023,2],[.067,.988,4],[.098,.912,4],[.145,.765,4]]);rail(b,c,.050,1.020,.0035,5);rail(b,c,.19,.873,.003,3);return b.finish()}
function seam(c){let b=builder();rail(b,c,.004,1.025,.0065,6);rail(b,c,.008,1.040,.0036,6);return b.finish()}
function goal(c,k){let b=builder();rail(b,c,.047,1.119,.0055,1);rail(b,c,.068,1.120,.0032,15+k);return b.finish()}
function jewel(k){
 let b=builder(),glass=builder(),gm=9+k;
 const N=8,angle=Math.PI/8,q=(a,r,z)=>v(Math.cos(a)*r*.76,Math.sin(a)*r*1.28,z);
 const pr=[[.176,1.066,3],[.173,1.098,3],[.166,1.112,1],[.153,1.120,1],[.145,1.118,3],[.138,1.108,2],[.126,1.079,2]];
 for(let i=0;i<N;i++){
  let a=i*T/N+angle,d=(i+1)*T/N+angle;
  for(let j=0;j<pr.length-1;j++){let p=pr[j],r=pr[j+1];b.quad(q(a,p[0],p[1]),q(d,p[0],p[1]),q(d,r[0],r[1]),q(a,r[0],r[1]),p[2])}
  b.tri(q(a,.126,1.079),q(d,.126,1.079),v(0,0,1.079),2,[v(0,0,1),v(0,0,1),v(0,0,1)]);
  let edge=j=>.002*Math.sin(j*2.7+k*.9),A=q(a,.134,1.111+edge(i)),D=q(d,.134,1.111+edge((i+1)%N)),
      B=q(a+.035*Math.sin(i*2.2),.102+.007*Math.sin(i*2.3),1.134),C=q(d+.035*Math.sin(((i+1)%N)*2.2),.102+.007*Math.sin(((i+1)%N)*2.3),1.134),
      L=q(a,.114,1.087),R=q(d,.114,1.087);
  glass.quad(L,R,D,A,gm);glass.quad(A,D,C,B,gm);
  glass.tri(B,C,v(0,0,1.134),gm,[v(0,0,1),v(0,0,1),v(0,0,1)]);
 }
 // Small flush gold claws, with no large raised tabs.
 for(let i=0;i<4;i++){let a=i*T/4+Math.PI/4;b.tube([q(a,.167,1.108),q(a,.147,1.120),q(a,.128,1.123)],.0037,1)}
 return {metal:b.finish(),glass:glass.finish()}
}
const gems=[null,jewel(1),jewel(2),jewel(3)];
let cache=new Map();function meshes(ss){let key=ss[0].shape||ss.length;if(!cache.has(key)){let c=contour(ss[0].corners);cache.set(key,{plates:[plate(c,0,false),plate(c,1,false),plate(c,2,false),plate(c,3,false),plate(c,0,true)],socket:socket(c),seam:seam(c),goals:[null,goal(c,1),goal(c,2),goal(c,3)]})}return cache.get(key)}
const curtainCache=new WeakMap();
function seamCurtains(slots){
 if(curtainCache.has(slots))return curtainCache.get(slots);
 const key=p=>p.map(x=>Math.round(x*100000)).join(',');
 const world=(m,p)=>unit(v(m[0]*p[0]+m[3]*p[1]+m[6]*p[2],m[1]*p[0]+m[4]*p[1]+m[7]*p[2],m[2]*p[0]+m[5]*p[1]+m[8]*p[2]));
 const edges=new Map();
 for(let s of slots){let c=s.corners.map(p=>world(s.matrix,p));for(let i=0;i<c.length;i++){
  let a=c[i],b=c[(i+1)%c.length],ka=key(a),kb=key(b),id=[ka,kb].sort().join('|');
  if(!edges.has(id))edges.set(id,{a,b,count:1});else edges.get(id).count++;
 }}
 let curtains=[],index=0;
 for(let {a,b,count} of edges.values()){
  if(count!==2)throw Error('Unpaired shell seam');
  let builder3=builder(),side=unit(cross(a,b)),seed=((index+1)*.61803398875)%1;
  let height=.27+.43*seed,steps=24,rows=9;
  // Three very close radial sheets give the luminous curtain a subtle
  // thickness. Longitudinal height tapers naturally into the shared corners.
  for(let sheet of [-1,0,1]){
   let weight=sheet===0?.85:.22;
   function sample(u,h){
    let d=unit(mix(a,b,u)),arch=Math.pow(Math.max(0,Math.sin(Math.PI*u)),.84);
    let irregular=.90+.10*Math.sin(u*6.283+seed*6.283);
    let rise=(.018+height*arch*irregular)*h;
    let offset=sheet*(.004+rise*.016);
    return {p:add(mul(d,1.045+rise),mul(side,offset)),uv:v(u,h,weight)}
   }
   for(let i=0;i<steps;i++)for(let j=0;j<rows;j++){
    let p=sample(i/steps,j/rows),q=sample((i+1)/steps,j/rows),r=sample((i+1)/steps,(j+1)/rows),s=sample(i/steps,(j+1)/rows);
    builder3.quad(p.p,q.p,r.p,s.p,20,[p.uv,q.uv,r.uv,s.uv])
   }
  }
  curtains.push({mesh:builder3.finish(),seed});index++;
 }
 curtainCache.set(slots,curtains);return curtains
}
// A single massive crystal, cut by supporting planes. Every face is planar,
// every edge is shared by exactly two faces, and all corners are welded.
function coreMesh(){
 const b=builder(),planes=[],N=7;
 function plane(n,d){planes.push({n:unit(n),d})}
 for(let i=0;i<N;i++){
  let a=i*T/N+.09*Math.sin(i*2.7),x=Math.cos(a),z=Math.sin(a);
  plane(v(x,.065*Math.sin(i*1.9),z),.401+.023*Math.sin(i*2.31+.8));
  let u=a+.20+.07*Math.sin(i*1.4);
  plane(v(Math.cos(u),.91+.13*Math.cos(i*2.1),Math.sin(u)),.415+.018*Math.sin(i*2.8));
  let l=a-.18+.06*Math.sin(i*2.4);
  plane(v(Math.cos(l),-.96+.14*Math.sin(i*1.8),Math.sin(l)),.401+.019*Math.cos(i*2.7));
 }
 plane(v(.14,1,-.12),.375);plane(v(-.18,-1,.10),.353);
 const vertices=[];
 for(let i=0;i<planes.length-2;i++)for(let j=i+1;j<planes.length-1;j++)for(let k=j+1;k<planes.length;k++){
  let A=planes[i],B=planes[j],C=planes[k],bc=cross(B.n,C.n),ca=cross(C.n,A.n),ab=cross(A.n,B.n),det=dot(A.n,bc);
  if(Math.abs(det)<1e-8)continue;
  let p=mul(add(add(mul(bc,A.d),mul(ca,B.d)),mul(ab,C.d)),1/det);
  if(planes.some(q=>dot(q.n,p)>q.d+1e-7))continue;
  if(!vertices.some(q=>Math.hypot(...sub(p,q))<1e-6))vertices.push(p);
 }
 let edges=new Map(),faces=0;
 for(let {n,d} of planes){
  let ids=vertices.map((p,i)=>Math.abs(dot(n,p)-d)<1e-6?i:-1).filter(i=>i>=0);
  if(ids.length<3)continue;
  let centre=mul(ids.reduce((sum,i)=>add(sum,vertices[i]),Z),1/ids.length);
  let u=unit(cross(Math.abs(n[1])>.85?v(1,0,0):v(0,1,0),n)),w=unit(cross(n,u));
  ids.sort((i,j)=>{let a=sub(vertices[i],centre),b=sub(vertices[j],centre);return Math.atan2(dot(a,w),dot(a,u))-Math.atan2(dot(b,w),dot(b,u))});
  for(let j=0;j<ids.length;j++){let i=ids[j],k=ids[(j+1)%ids.length],key=[i,k].sort((a,b)=>a-b).join(',');edges.set(key,(edges.get(key)||0)+1)}
  for(let j=1;j<ids.length-1;j++){let A=vertices[ids[0]],B=vertices[ids[j]],C=vertices[ids[j+1]];if(dot(cross(sub(B,A),sub(C,A)),n)<=1e-9)throw Error('Invalid core facet');b.tri(A,B,C,13,[n,n,n])}
  faces++;
 }
 if([...edges.values()].some(n=>n!==2)||vertices.length-edges.size+faces!==2)throw Error('Non-manifold core');
 return b.finish()
}const core=coreMesh();
let last=null;function draw(m,mat=I,o=Z,power=0,alpha=1,seed=0,cavity=0){if(last!==m.buf){last=m.buf;gl.bindBuffer(gl.ARRAY_BUFFER,m.buf);gl.vertexAttribPointer(A.aP,3,gl.FLOAT,false,28,0);gl.vertexAttribPointer(A.aN,3,gl.FLOAT,false,28,12);gl.vertexAttribPointer(A.aM,1,gl.FLOAT,false,28,24);Object.values(A).forEach(i=>gl.enableVertexAttribArray(i))}gl.uniformMatrix3fv(U.uModel,false,mat);gl.uniform3fv(U.uOffset,o);gl.uniform1f(U.uPower,power);gl.uniform1f(U.uAlpha,alpha);gl.uniform1f(U.uSeed,seed);gl.uniform1f(U.uCavity,cavity);gl.drawArrays(gl.TRIANGLES,0,m.n)}
let lost=false,verifiedFrame=false;canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});
// Attach only after all initialization succeeds. The overlay canvas stays above the model.
host.parentNode.insertBefore(canvas,host);host.style.position='relative';host.style.zIndex='1';
function dispose(){canvas.remove();try{gl.getExtension('WEBGL_lose_context')?.loseContext()}catch(e){}}
return {canvas,dispose,rays:true,render(o){if(lost||gl.isContextLost())return false;let {W,H,S,CX,CY,view,slots,tiles,targets,opening,time,phase,inner,assembly,holeIndex,transition}=o;if(!W||!H)return true;let dpi=Math.min(devicePixelRatio||1,o.renderScale||1.1,1.1),w=Math.round(W*dpi),h=Math.round(H*dpi);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniformMatrix3fv(U.uView,false,view);gl.uniform2f(U.uSize,W,H);gl.uniform2f(U.uCenter,2*CX/W-1,1-2*CY/H);gl.uniform1f(U.uScale,S);gl.uniform1f(U.uTime,time*.001);let X=v(view[0],view[3],view[6]),Y=v(view[1],view[4],view[7]),F=v(view[2],view[5],view[8]),hn=slots[holeIndex]?.normal||slots[0].normal,ap=v(dot(hn,X),dot(hn,Y),dot(hn,F));gl.uniform4f(U.uAperture,...ap,clamp(dot(ap,v(-.45,.64,.62)))*(.3+.7*Math.pow(.5+.5*Math.sin(time*.00085),2)));
function blend(on){if(on){gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false)}else{gl.disable(gl.BLEND);gl.depthMask(true)}}
function layer(ss,tt,gg,scale,fly=0,power=0,seal=-1,alpha=1,compact=false,cavity=0){if(alpha<.005)return;let m=meshes(ss),M=a=>a.map(x=>x*scale),map=new Map(tt.filter(t=>!t.sliding).map(t=>[t.slot,t])),glass=[],fading=alpha<.999;last=null;function offset(n){let a=dot(n,X),b=dot(n,Y),r=Math.hypot(a,b),dir=r>.1?add(mul(X,a/r),mul(Y,b/r)):X;return add(mul(dir,fly*(compact?.74:2.5)*scale),mul(n,fly*.13*scale))}function tile(t){let p=add(add(offset(t.normal),mul(t.normal,(t.lift||0)*scale)),mul(t.extra||Z,scale)),mat=M(t.matrix),k=t.kind,seed=((t.id??t.slot??0)*.173)%1;let plateMesh=m.plates[t.fixed?4:k];if(fading){gl.colorMask(false,false,false,false);gl.depthMask(true);draw(plateMesh,mat,p,power,1,seed,cavity);if(k)draw(gems[k].metal,mat,p,0,1,seed,cavity);gl.colorMask(true,true,true,true);gl.depthMask(false)}draw(plateMesh,mat,p,power,alpha,seed,cavity);if(k){let g=gems[k],light=(t.resonant?1.42+.45*(1-(t.runeFresh??1)):.54)*(1-cavity);draw(g.metal,mat,p,0,alpha,seed,cavity);let args=[mat,p,light,alpha,seed,cavity];if(fading){gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);draw(g.glass,...args);gl.disable(gl.CULL_FACE)}else glass.push({depth:dot(t.normal,F),crown:g.glass,args})}}if(fading){blend(true);let entries=ss.map((s,i)=>({s,i})).sort((a,b)=>dot(a.s.normal,F)-dot(b.s.normal,F));for(let {s,i} of entries){if(!map.has(i)&&fly<.01)draw(m.socket,M(s.matrix),offset(s.normal),power,alpha,0,cavity);let t=map.get(i);if(t)tile(t)}}else{for(let t of tt.slice().sort((a,b)=>dot(b.normal,F)-dot(a.normal,F)))tile(t);for(let i=0;i<ss.length;i++){let s=ss[i];if(!map.has(i)&&!(compact&&fly>.01))draw(m.socket,M(s.matrix),offset(s.normal),power,alpha,0,cavity)}}if(cavity<.4){for(let t of gg){let s=ss[t.slot];draw(m.goals[t.kind],M(s.matrix),offset(s.normal),.7,alpha)}if(power>.01)for(let s of ss)draw(m.seam,M(s.matrix),offset(s.normal),power,alpha);if(seal>=0&&!map.has(seal)){let s=ss[seal];draw(m.plates[0],M(s.matrix),offset(s.normal),power,alpha)}}if(!fading){blend(true);glass.sort((a,b)=>a.depth-b.depth);for(let g of glass){gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);draw(g.crown,...g.args);gl.disable(gl.CULL_FACE)}}blend(false)}
// Closing plate arrives from outside; all tiles lift and rotate about their
// own normal, then settle without changing the solved board or orientation.
function closed(l){let s=l.slots[l.hole];return [...l.tiles,{matrix:s.matrix,normal:s.normal,slot:l.hole,id:99,kind:0,fixed:false}]}
function calibration(ss,tt,h,progress){
 let incoming=ss[h],arrival=ease(clamp((progress-.08)/.63)),extra=add(mul(X,2.95*(1-arrival)),mul(Y,.95*(1-arrival)));
 let seal={matrix:incoming.matrix,normal:incoming.normal,slot:h,id:99,kind:0,fixed:false,lift:.82*(1-arrival),extra};
 let result=tt.map(t=>{let q=clamp((progress-.09-(t.slot%5)*.018)/.82),lift=.135*Math.sin(Math.PI*q),angle=.44*Math.sin(Math.PI*q)*Math.sin(T*q),c=Math.cos(angle),s=Math.sin(angle),a=t.matrix;
  return {...t,lift,matrix:[a[0]*c+a[3]*s,a[1]*c+a[4]*s,a[2]*c+a[5]*s,a[3]*c-a[0]*s,a[4]*c-a[1]*s,a[5]*c-a[2]*s,...a.slice(6,9)]}
 });return [...result,seal]
}
function finalRays(l,power){if(power<.01)return;let curtains=seamCurtains(l.slots);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);for(let ray of curtains)draw(ray.mesh,I,Z,power,1,ray.seed,0);blend(false)}
function coreDraw(scale,lit){let a=time*.00023,c=Math.cos(a),s=Math.sin(a),mat=[c,0,-s,0,1,0,s,0,c].map(x=>x*scale);blend(true);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);draw(core,mat,Z,lit);gl.disable(gl.CULL_FACE);blend(false)}
if(assembly&&assembly.layers.length===3){
 let ls=assembly.layers,p=assembly.progress,pulse=.83+.11*Math.sin(time*.00215)+.06*Math.sin(time*.0034),power=ease((p-.90)/.10)*pulse;
 if(assembly.settled||p>=.999){layer(ls[0].slots,closed(ls[0]),[],1,0,pulse,ls[0].hole);finalRays(ls[0],pulse);return true}
 if(p<.51){let f=ease(p/.16)*(1-ease((p-.34)/.17));layer(ls[2].slots,closed(ls[2]),[],1,f,0,-1,1,true);if(p>.025)coreDraw(.98,ease((p-.025)/.13)*(.86+.14*Math.sin(time*.006)))}
 else{let shrink=1-.6156*ease((p-.49)/.19),mid=ease((p-.64)/.16),out=ease((p-.80)/.17);layer(ls[2].slots,closed(ls[2]),[],shrink,0,.24,ls[2].hole);coreDraw(shrink,.9);
 if(p>.64)layer(ls[1].slots,closed(ls[1]),[],.62,1-mid,.26,ls[1].hole,ease(mid/.68));if(p>.80)layer(ls[0].slots,closed(ls[0]),[],1,1-out,power,ls[0].hole,ease(out/.68));if(p>.97)finalRays(ls[0],power*ease((p-.97)/.03))}
}else if(transition){
 let q=transition.progress,cal=ease(clamp(q/transition.calibrationPart)),fly=phase<2?ease(clamp((q-transition.calibrationPart)/(1-transition.calibrationPart))):0;
 let tt=calibration(slots,tiles,holeIndex,cal);
 if(inner){let f=ease(clamp((fly-.18)/.70));layer(inner.slots,inner.tiles,f>.92?inner.targets:[],.62,0,0,-1,1,false,1-f)}
 layer(slots,tt,[],1,fly,0,-1,1-ease(clamp((fly-.04)/.92)));
}else{layer(slots,tiles,targets,1);if(inner&&phase<2)layer(inner.slots,inner.tiles,[],.62,0,0,-1,1,false,1)}
// Verify the first real frame, not just successful draw calls. A transparent
// framebuffer means that the host should switch to the previous renderer.
if(!verifiedFrame&&opening<.001&&!assembly&&S>20&&tiles.length){
 const px=new Uint8Array(4);let visible=false;
 for(const [dx,dy] of [[0,0],[-.35,0],[.35,0],[0,-.35],[0,.35],[-.28,-.28],[.28,.28]]){
  let x=Math.max(0,Math.min(w-1,Math.round((CX+dx*S)*dpi))),y=Math.max(0,Math.min(h-1,Math.round((H-CY+dy*S)*dpi)));
  gl.readPixels(x,y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);if(px[3]>16){visible=true;break}
 }
 if(!visible){console.warn('Resonator WebGL: empty framebuffer');return false}verifiedFrame=true;
}
return true}};
};
