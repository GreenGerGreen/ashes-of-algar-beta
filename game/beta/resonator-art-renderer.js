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
varying vec3 p,n,local,tangent,localEye,localN;varying float m;uniform mat3 uView,uModel;uniform sampler2D uWear,uCoreArt;uniform float uCoreArtReady;uniform float uSeed,uTime,uPower,uAlpha,uCavity;uniform vec4 uAperture;
// Workshop illumination: near warm lantern at left, broad blue window at right.
vec3 lampDir(){return normalize(vec3(-2.8,.85,1.65)-p);}
vec3 windowDir(){return normalize(vec3(3.8,2.1,2.2)-p);}
vec3 studio(vec3 r,float rough){
 vec3 a=lampDir(),b=windowDir(),d=normalize(vec3(-.14,-.88,.36));
 float A=max(0.,dot(r,a)),B=max(0.,dot(r,b)),D=max(0.,dot(r,d));
 // Long rectangular reflections soften the broad face and brighten the bevel.
 float stripAxis=dot(r,normalize(vec3(.73,.65,.18)))*mix(5.5,2.4,rough);
 float strip=exp(-stripAxis*stripAxis)*pow(A,mix(9.,3.,rough));
 float cool=pow(B,mix(23.,5.,rough));
 return vec3(.022,.028,.034)+vec3(3.75,2.28,1.02)*pow(A,mix(29.,5.,rough))
   +vec3(1.6,.96,.46)*strip+vec3(.58,1.23,2.30)*cool+vec3(.32,.23,.15)*pow(D,7.);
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
 exitFace(p,d,vec4(-0.2183090,0.9502953,-0.2219911,0.4285591),dist,normal);
 exitFace(p,d,vec4(0.0573854,0.9170803,0.3945513,0.4470015),dist,normal);
 exitFace(p,d,vec4(0.3218672,0.8324784,-0.4509781,0.4393999),dist,normal);
 exitFace(p,d,vec4(0.6700497,0.7204054,0.1790234,0.4290583),dist,normal);
 exitFace(p,d,vec4(0.7230520,0.6907804,-0.0042855,0.4214578),dist,normal);
 exitFace(p,d,vec4(-0.2569501,0.9368104,-0.2374089,0.4269458),dist,normal);
 exitFace(p,d,vec4(-0.0489596,0.7784180,0.6258341,0.4323007),dist,normal);
 exitFace(p,d,vec4(-0.6861245,0.6625564,0.3004200,0.4438491),dist,normal);
 exitFace(p,d,vec4(-0.5953225,0.5786956,0.5574070,0.4244574),dist,normal);
 exitFace(p,d,vec4(-0.3346096,0.8501565,-0.4065345,0.4341123),dist,normal);
 exitFace(p,d,vec4(0.3060329,0.6988912,-0.6464479,0.4346566),dist,normal);
 exitFace(p,d,vec4(0.0303045,0.6115853,-0.7905979,0.4350316),dist,normal);
 exitFace(p,d,vec4(0.1335780,0.4879932,0.8625657,0.4128801),dist,normal);
 exitFace(p,d,vec4(0.6575065,0.3773843,0.6521245,0.4127264),dist,normal);
 exitFace(p,d,vec4(0.5667766,0.3397371,0.7505618,0.4064800),dist,normal);
 exitFace(p,d,vec4(-0.7246547,0.5045763,-0.4693382,0.4511644),dist,normal);
 exitFace(p,d,vec4(-0.9447532,0.3068254,-0.1153236,0.4350901),dist,normal);
 exitFace(p,d,vec4(0.8386518,0.5377790,-0.0863539,0.4258214),dist,normal);
 exitFace(p,d,vec4(0.7260116,0.3137875,-0.6119188,0.4335565),dist,normal);
 exitFace(p,d,vec4(-0.6247014,0.3823062,0.6808745,0.4181091),dist,normal);
 exitFace(p,d,vec4(-0.0566960,0.2282410,0.9719525,0.4051000),dist,normal);
 exitFace(p,d,vec4(-0.2739894,0.1622539,0.9479470,0.4067082),dist,normal);
 exitFace(p,d,vec4(-0.0808329,0.2942473,-0.9523049,0.4361006),dist,normal);
 exitFace(p,d,vec4(-0.5143750,0.0183484,-0.8573690,0.4230966),dist,normal);
 exitFace(p,d,vec4(0.9726575,0.1028347,0.2082367,0.4265028),dist,normal);
 exitFace(p,d,vec4(-0.9709488,0.2196956,-0.0948276,0.4333205),dist,normal);
 exitFace(p,d,vec4(-0.8423373,0.0129764,0.5387944,0.4254323),dist,normal);
 exitFace(p,d,vec4(-0.9354492,-0.0415458,0.3510109,0.4303260),dist,normal);
 exitFace(p,d,vec4(0.7225100,0.1022764,-0.6837535,0.4311597),dist,normal);
 exitFace(p,d,vec4(0.2904997,-0.2194530,-0.9313701,0.4127210),dist,normal);
 exitFace(p,d,vec4(0.4184590,-0.0356858,0.9075343,0.4106048),dist,normal);
 exitFace(p,d,vec4(-0.5265508,-0.0410546,-0.8491518,0.4210369),dist,normal);
 exitFace(p,d,vec4(-0.8653882,-0.2796757,-0.4157942,0.4296287),dist,normal);
 exitFace(p,d,vec4(-0.7896018,-0.3011816,-0.5346201,0.4269820),dist,normal);
 exitFace(p,d,vec4(0.9836122,-0.0380798,0.1762299,0.4289090),dist,normal);
 exitFace(p,d,vec4(0.8489174,-0.3638741,-0.3833209,0.4259978),dist,normal);
 exitFace(p,d,vec4(-0.4736090,-0.2269306,0.8509977,0.4241201),dist,normal);
 exitFace(p,d,vec4(0.2740751,-0.2708054,-0.9227932,0.4106187),dist,normal);
 exitFace(p,d,vec4(-0.1475641,-0.5051934,-0.8502967,0.4064970),dist,normal);
 exitFace(p,d,vec4(0.4469131,-0.2138977,0.8686291,0.4197020),dist,normal);
 exitFace(p,d,vec4(0.7758116,-0.4704934,0.4204192,0.4367138),dist,normal);
 exitFace(p,d,vec4(-0.8856196,-0.4635958,0.0275107,0.4462973),dist,normal);
 exitFace(p,d,vec4(0.7878153,-0.4736083,-0.3937541,0.4226749),dist,normal);
 exitFace(p,d,vec4(0.4794174,-0.6110227,-0.6299287,0.4182569),dist,normal);
 exitFace(p,d,vec4(-0.3437133,-0.5189671,0.7826457,0.4360093),dist,normal);
 exitFace(p,d,vec4(0.0727733,-0.6343797,0.7695885,0.4428828),dist,normal);
 exitFace(p,d,vec4(-0.1565084,-0.5433034,-0.8248191,0.4068184),dist,normal);
 exitFace(p,d,vec4(-0.3893478,-0.6322085,-0.6698662,0.4288120),dist,normal);
 exitFace(p,d,vec4(0.6234252,-0.7583052,0.1905629,0.4264165),dist,normal);
 exitFace(p,d,vec4(0.6278067,-0.7729860,0.0913861,0.4289167),dist,normal);
 exitFace(p,d,vec4(-0.5023130,-0.8475563,0.1712601,0.4380761),dist,normal);
 exitFace(p,d,vec4(0.3332705,-0.7455750,-0.5771037,0.4211729),dist,normal);
 exitFace(p,d,vec4(0.2144600,-0.8770973,0.4297757,0.4480806),dist,normal);
 exitFace(p,d,vec4(-0.3123758,-0.9494566,0.0308791,0.4289878),dist,normal);
 exitFace(p,d,vec4(0.3093431,-0.9061407,-0.2884715,0.4374510),dist,normal);
 exitFace(p,d,vec4(-0.1877619,-0.9812722,0.0430149,0.4338131),dist,normal);
}
// Bright, sharply bounded reflections from the workshop's cold window and
// warm crystal lantern. Analytic environment, not a screen-space overlay.
vec3 glassEnvironment(vec3 r,float rough){
 vec3 q=normalize(r);vec3 win=windowDir(),wx=normalize(cross(vec3(0.,1.,0.),win)),wy=cross(win,wx);
 float forward=dot(q,win),x=dot(q,wx)/max(.2,forward),y=dot(q,wy)/max(.2,forward);
 float frame=(1.-smoothstep(.34,.38+rough,abs(x)))*(1.-smoothstep(.57,.61+rough,abs(y)))*smoothstep(.30,.55,forward);
 float mullion=smoothstep(.021,.055+rough,abs(x))*smoothstep(.026,.050+rough,abs(y+.12));
 float window=frame*(.18+.82*mullion);
 float lantern=pow(max(0.,dot(q,lampDir())),mix(90.,17.,rough));
 float fill=pow(max(0.,dot(q,normalize(vec3(-.38,-.44,-.80)))),12.);
 return vec3(.012,.029,.045)+vec3(.43,1.13,2.55)*window+vec3(3.6,2.05,.86)*lantern+vec3(.035,.42,.26)*fill;
}
// A real plane intersection inside the optical path gives crisp angular
// cleavage reflections; the edge does not swim across the crystal surface.
float cleavage(vec3 p,vec3 dir,float len,vec3 n,float offset,float width){
 float den=dot(dir,n);if(abs(den)<.002)return 0.;float t=(offset-dot(p,n))/den;if(t<=.0||t>=len)return 0.;
 vec3 x=p+dir*t;float extent=max(abs(dot(x,normalize(cross(n,vec3(.31,.72,.44))))),abs(dot(x,normalize(cross(n,vec3(-.63,.24,.71))))));
 return (1.-smoothstep(width*.75,width,extent))*(.22+.78*pow(1.-abs(den),3.));
}

// Reference-derived crystal colour, projected in the stone's own frame.
// The source image is sampled on three axes; no screen-aligned billboard.
vec3 artAt(vec3 x){
 vec3 w=pow(abs(normalize(x+vec3(.00001))),vec3(6.));
 w/=max(.0001,w.x+w.y+w.z);
 vec2 f=vec2(x.x,-x.y)*.995+.5;
 vec2 side=vec2(-x.z,-x.y)*.995+.5;
 vec2 top=vec2(x.x,-x.z)*.995+.5;
 return texture2D(uCoreArt,clamp(f,.006,.994)).rgb*w.z+
 texture2D(uCoreArt,clamp(side,.006,.994)).rgb*w.x+
 texture2D(uCoreArt,clamp(top,.006,.994)).rgb*w.y;
}
vec3 artLinear(vec3 rgb){
 vec3 q=rgb*rgb;
 return q/max(vec3(.08),1.-q);
}
vec3 sharpArt(vec3 x){
 vec3 c=artAt(x);
 const float pixel=1./192.;
 vec3 near=(artAt(x+vec3(pixel,0.,0.))+artAt(x-vec3(pixel,0.,0.))+artAt(x+vec3(0.,pixel,0.))+artAt(x-vec3(0.,pixel,0.)))*.25;
 return clamp(c+clamp((c-near)*.75,vec3(-.065),vec3(.065)),0.,1.);
}
vec3 referenceGlass(vec3 N,vec3 E,vec3 R){
 vec3 V=normalize(localEye),F=normalize(localN);
 if(dot(V,F)<0.)F=-F;
 vec3 inside=refract(-V,F,.625);
 float distanceToRear=1.5;vec3 rearN=vec3(0.,0.,-1.);
 coreExit(local+inside*.0004,inside,distanceToRear,rearN);
 float depth=clamp(distanceToRear,.012,1.02);
 vec3 rear=local+inside*depth;
 vec3 art=sharpArt(local);
 vec3 mid=local+inside*depth*.57;
 float stria=mineralNoise(mid*13.2+vec3(3.2,8.1,1.7))-.5;
 float wave=mineralNoise(mid*6.8+vec3(1.1,3.8,7.2))-.5;
 vec3 shift=vec3(stria*.027,wave*.032,-stria*.019)*smoothstep(.06,.50,depth);
 vec3 interior=artAt(rear+shift);
 vec3 deeper=artAt(mid+shift*.6);
 vec3 base=artLinear(art),internal=artLinear(interior);
 float grazing=pow(1.-clamp(dot(N,E),0.,1.),4.);
 float warm=max(0.,dot(N,lampDir())),cool=max(0.,dot(N,windowDir()));
 vec3 colour=base*(vec3(.88)+vec3(.10,.065,.028)*warm+vec3(.025,.075,.12)*cool);
 float sheen=pow(max(0.,dot(N,normalize(E+windowDir()))),74.);
 float lanternGlint=pow(max(0.,dot(N,normalize(E+lampDir()))),98.);
 vec3 leave=refract(inside,-rearN,1.6);
 vec3 bend=length(leave)>.001?leave:reflect(inside,-rearN);
 vec3 light=glassEnvironment(normalize(uView*uModel*bend),.045);
 float lum=dot(art,vec3(.2126,.7152,.0722));
 float pulse=.80+.20*sin(uTime*1.7+local.y*6.+local.x*4.+depth*4.);
 float window=smoothstep(.15,.55,lum);
 float planeA=cleavage(local,inside,depth,normalize(vec3(.65,-.48,.57)),-.045,.34);
 float planeB=cleavage(local,inside,depth,normalize(vec3(-.37,.78,.51)),.095,.27);
 float fleck=smoothstep(.78,.94,mineralNoise(mid*24.3+vec3(5.2,3.1,8.4)));
 vec3 glassTint=mix(vec3(.035,.80,.52),vec3(.055,.48,1.),smoothstep(-.30,.30,local.x));
 colour+=internal*vec3(.03,.13,.16)*window*(.6+.4*pulse);
 colour+=artLinear(deeper)*vec3(.025,.060,.075)*(planeA+planeB)*(.40+.60*window);
 colour+=glassTint*(.055*planeA+.035*planeB+.025*fleck)*window*pulse;
 colour+=light*vec3(.045,.15,.20)*window*(.3+.7*grazing);
 colour+=glassEnvironment(R,.032)*grazing*.21+vec3(.32,.68,.94)*sheen*.29;
 colour+=vec3(.95,.60,.29)*lanternGlint*.15;
 return max(colour,vec3(0.));
}

void main(){
 vec3 N=normalize(n),E=normalize(vec3(0.,0.,3.9)-p);if(m>=7.&&m<14.&&dot(N,E)<0.)N=-N;vec3 R=reflect(-E,N);float nv=clamp(dot(N,E),0.,1.),rim=pow(1.-nv,3.);
 float key=max(0.,dot(N,lampDir())),fill=max(0.,dot(N,windowDir()));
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
  alpha=arch*arch*tip*tip*drift*localN.z*min(1.,power*.67)*(.36+.50*base);
 }else if(m>=16.){
  vec3 marker=m<16.5?vec3(.025,.55,1.):m<17.5?vec3(.31,.97,.12):vec3(1.,.09,.06);
  c=marker*(.42+.75*uPower);
 }else if(m<3.5||m>13.5){
  float mm=m>13.5?(mod(floor(m+.5),2.)<.5?0.:3.):m;
  bool copper=mm<.5,brass=mm>.5&&mm<1.5,black=mm>1.5&&mm<2.5;
  vec3 metal=copper?vec3(.35,.29,.225):brass?vec3(.83,.63,.36):black?vec3(.018,.028,.036):vec3(.25,.18,.12);
  float rough=copper?.49:brass?.28:black?.87:.57;
  float worn=.43+.57*smoothstep(.12,.87,fract(uSeed*6.173+.31));
  float stain=1.+(w.r-.57)*mix(1.45,3.0,worn);
  float exposed=smoothstep(.24,.57,length(local.xy));
  stain+=worn*exposed*(.09+max(0.,w.r-.58)*.55);
  // Patina and polish use the immutable plate coordinates, never the camera.
  vec4 patina=texture2D(uWear,local.xy*.38+vec2(uSeed*.72,.41));
  float aged=clamp((.59-patina.r)*2.8,0.,.20)*worn;
  metal=mix(metal,metal*vec3(.54,.79,.80),aged);
  rough=clamp(rough+(1.-w.a)*.21+worn*.05,.17,.94);
  vec3 mt=normalize(tangent-N*dot(tangent,N)+vec3(.0001));vec3 mb=normalize(cross(N,mt));
  N=normalize(N+(mt*(w.g-.5)+mb*(w.b-.5))*worn*.46);R=reflect(-E,N);key=max(0.,dot(N,lampDir()));fill=max(0.,dot(N,windowDir()));
  vec3 reflectance=metal+(vec3(1.)-metal)*rim*.13;
  vec3 broad=studio(R,rough)*vec3(.80,.89,1.02)+glassEnvironment(R,rough)*.15;
  vec3 T=tangent-N*dot(tangent,N);
  T=normalize(T+vec3(.0001));
  vec3 halfKey=normalize(E+lampDir());
  float grainAxis=dot(halfKey,T)*(copper?2.7:4.5);
  float sheen=pow(max(0.,dot(N,halfKey)),copper?9.:22.)*exp(-grainAxis*grainAxis);
  float lampFalloff=clamp(10./dot(vec3(-2.8,.85,1.65)-p,vec3(-2.8,.85,1.65)-p),.48,1.8);
  vec3 illumination=vec3(.115,.115,.12)+vec3(.39,.245,.12)*key*lampFalloff+vec3(.14,.28,.48)*fill;
  c=metal*illumination*stain+reflectance*broad*(copper?.78:brass?1.05:.56)*stain;
  float windowSheen=pow(max(0.,dot(N,normalize(E+windowDir()))),mix(29.,8.,rough));
  if(!black)c+=vec3(.15,.32,.61)*windowSheen*(.18+.26*rim);
  if(!black)c+=metal*vec3(1.10,.81,.55)*sheen*(brass?.45:.19);
  c+=vec3(.012,.065,.074)*rim*(.25+.75*fill)*(black?.20:1.);
  if(uPower>.9&&!black)c+=vec3(.025,.23,.19)*rim*min(uPower,2.)*.38;
  if(black)c*=.36;
 }else if(m<4.5){float depth=clamp((1.05-length(local))/.29,0.,1.);c=vec3(.0006,.001,.0014)+exp(-5.4*depth)*vec3(.019,.032,.039)*(.25+.75*key);c+=vec3(.04,.65,.18)*uPower*.28;}
 else if(m<5.5){float strength=max(0.,uPower);c=mix(vec3(.002,.018,.022),mix(vec3(.026,.74,.64),vec3(.06,1.,.24),smoothstep(.4,.9,strength)),clamp(.12+.88*strength,0.,1.))*max(1.,strength);}
 else if(m<6.5){float wave=.50+.50*sin(uTime*3.1+local.y*9.+local.x*7.);vec3 light=mix(vec3(.015,.72,1.8),vec3(.07,1.9,.47),wave);c=light*(.28+3.4*uPower);}
 else if(m>12.5&&m<13.5&&uCoreArtReady>.5){c=referenceGlass(N,E,R);alpha=1.;}
 else {
  float k=mod(floor(m+.5)-7.,3.),isCore=step(12.5,m);
  vec3 localView=normalize(localEye),surface=normalize(localN);
  if(dot(surface,localView)<0.)surface=-surface;
  vec3 inside=refract(-localView,surface,.625);
  float chord=1.5;vec3 rearN=vec3(0.,0.,-1.);
  if(isCore>.5)coreExit(local+inside*.0004,inside,chord,rearN);
  float thickness=mix(clamp((local.z-1.065)/max(.18,-inside.z),.018,.17),clamp(chord,.012,1.02),isCore);
  float active=smoothstep(.70,1.05,uPower);
  float ignition=clamp((uPower-1.42)*2.1,0.,1.);
  // Optically clear regions between sparse internal mineral inclusions.
  // All fields are fixed in the glass; only its internal illumination varies.
  vec3 opticalDepth=vec3(0.),emission=vec3(0.),hueSum=vec3(0.);
  float inclusionSum=0.;
  for(int j=0;j<5;j++){
   float f=(float(j)+.5)/5.;
   vec3 sp=local+inside*thickness*f;
   vec3 q=mix(vec3(sp.xy*6.6,(sp.z-1.10)*15.),sp*2.65,isCore);
   vec3 v=q*2.1+vec3(1.1+uSeed*8.,4.7,9.3);
   float broad=mineralNoise(v),fine=mineralNoise(v*2.2+vec3(3.1,7.4,1.8));
   float grad=smoothstep(-.85,.85,q.y+.20*q.x+.16*(broad-.5));
   vec3 blue=mix(vec3(.015,.09,.91),vec3(.025,.80,1.),grad);
   vec3 green=mix(vec3(.015,.62,.075),vec3(.76,.97,.095),grad);
   vec3 red=mix(vec3(.43,.025,.85),vec3(.99,.035,.065),grad);
   float axis=q.y*.58+q.x*.65+q.z*.29+.18*(broad-.5);
   vec3 cobalt=mix(vec3(.012,.065,.88),vec3(.018,.73,1.),smoothstep(-1.3,-.25,axis));
   vec3 emerald=mix(vec3(.006,.65,.25),vec3(.44,.94,.13),grad);
   vec3 ruby=mix(vec3(.55,.018,.87),vec3(.98,.043,.095),smoothstep(.38,1.05,axis));
   float boundary=q.x*.86+q.y*.20+q.z*.38+.12*(broad-.5);
   vec3 coreHue=mix(emerald,cobalt,smoothstep(-.30,.42,boundary));
   coreHue=mix(coreHue,ruby,.13*smoothstep(.72,1.18,axis));
   vec3 hue=isCore>.5?coreHue:(k<.5?blue:k<1.5?green:red);
   // Sparse dark pockets and thin irregular cleavage planes instead of
   // many overlapping cloudy bands. A clear path retains sharp reflections.
   float pocket=smoothstep(.54,.80,broad*.87+fine*.13);
   float plane=dot(q,vec3(1.3,-1.7,.85))+.28*(fine-.5);
   float split=abs(plane-.20);
   float sheet=exp(-split*split*150.)*smoothstep(.35,.68,broad);
   float second=abs(dot(q,vec3(-.72,.92,1.31))+.32*(broad-.5)+.37);
   float vein=exp(-second*second*245.)*smoothstep(.41,.70,fine);
   float wave=.74+.26*sin(uTime*2.4+q.y*2.5+q.z*3.1);
   float colourVibration=.88+.12*sin(uTime*7.4+q.x*4.+q.z*3.);
   vec3 pigment=hue;
   vec3 absorb=(vec3(1.)-pigment)*mix(1.05,1.92,isCore)+vec3(.025)+pocket*3.1;
   float path=mix(clamp(thickness/.10,.20,1.5),clamp(thickness/.65,.025,1.6),isCore)*.2;
   vec3 through=exp(-opticalDepth);
   float glint=pow(abs(dot(inside,normalize(vec3(.74,-.45,.51)))),4.);
   float internalLight=(.025+.075*fine+active*(.23+.46*wave*colourVibration+.27*ignition))*(1.-.93*pocket);
   vec3 flash=hue*(sheet*(.10+.29*glint)+vein*(.07+.24*wave));
   emission+=through*(hue*internalLight+flash)*.20;
   opticalDepth+=absorb*path;hueSum+=hue;inclusionSum+=pocket;
  }
  vec3 through=exp(-opticalDepth),hue=hueSum*.2;
  float pockets=inclusionSum*.2;
  vec3 exitPos=local+inside*thickness;
  vec3 exitN=normalize(mix(vec3(exitPos.xy*3.,-1.),rearN,isCore));
  vec3 leaving=refract(inside,-exitN,1.60);
  float tir=1.-step(.001,length(leaving));
  vec3 redirected=normalize(mix(leaving,reflect(inside,-exitN),tir));
  vec3 exitDirection=normalize(uView*uModel*redirected);
  float internalFresnel=mix(.04+.90*pow(1.-clamp(abs(dot(inside,exitN)),0.,1.),5.),1.,tir);
  float fresnel=.04+.96*pow(1.-nv,5.);
  // Strong, sharp reflections at the interfaces; coloured light from the
  // rear facet is filtered through the actual optical path.
  vec3 env=glassEnvironment(exitDirection,.04);
  vec3 bounceDir=reflect(inside,-exitN);
  vec3 bounce=glassEnvironment(normalize(uView*uModel*bounceDir),.065);
  if(isCore>.5&&tir>.5){
   float secondLen=1.5;vec3 secondN=-exitN;
   coreExit(exitPos+bounceDir*.001,bounceDir,secondLen,secondN);
   vec3 secondExit=refract(bounceDir,-secondN,1.60);
   if(length(secondExit)>.001)bounce=mix(bounce,glassEnvironment(normalize(uView*uModel*secondExit),.03),.72);
  }
  vec3 filter=mix(vec3(.045),hue,.955);
  vec3 transmitted=(vec3(.12,.17,.21)+env*1.15)*through*filter;
  vec3 reflected=bounce*filter*(.20+1.05*internalFresnel)*(1.-.72*pockets);
  float gloss=pow(max(0.,dot(N,normalize(E+lampDir()))),115.);
  float coldGloss=pow(max(0.,dot(N,normalize(E+windowDir()))),95.);
  vec3 surfaceReflection=glassEnvironment(R,.045)*fresnel*.94+vec3(.94,.97,1.)*gloss*1.25+vec3(.32,.68,.94)*coldGloss*.72;
  c=transmitted+reflected+emission*(.83+.65*active)+surfaceReflection;
  if(isCore>.5){
   float sheetA=cleavage(local,inside,thickness,normalize(vec3(.65,-.48,.57)),-.045,.39);
   float sheetB=cleavage(local,inside,thickness,normalize(vec3(-.37,.78,.51)),.095,.32);
   float sheetC=cleavage(local,inside,thickness,normalize(vec3(.24,.35,-.91)),-.12,.26);
   float flow=.67+.33*sin(uTime*1.8+local.y*6.+local.x*4.+thickness*4.);
   vec3 caustic=mix(vec3(.025,1.35,.72),vec3(.025,.56,1.72),smoothstep(-.25,.25,local.x));
   // Coloured light sheets brighten along the interior rather than changing
   // the material's optical density or opacity.
   c+=caustic*(sheetA*.57+sheetB*.39+sheetC*.27)*(.5+.65*flow)*through;
   c+=hue*pow(max(0.,1.-pockets),3.)*(.035+.16*flow);
   c+=glassEnvironment(normalize(uView*uModel*normalize(redirected+vec3(.017,-.010,.018))),.02)*filter*through*.16;
  }else if(active>.5){
   // Continuous colour resonance in a seated inlay, no floating glow mask.
   float pulse=.80+.20*sin(uTime*3.2+local.y*8.+local.x*5.);
   c+=hue*(.22+.43*pulse+.26*ignition)*(1.-.75*pockets);
  }
  float transmission=dot(through,vec3(.2126,.7152,.0722));
  // Stable alpha: time and power are absent. Core is optically dense at
  // its boundary while its internal transmitted/reflected light remains live.
  alpha=isCore>.5?clamp(.89+(1.-transmission)*.08+fresnel*.03,.89,.995):
    clamp(.47+(1.-transmission)*.40+pockets*.20+fresnel*.12,.47,.98);
 }
 vec3 colour=pow(c/(1.+c),vec3(.50));
 if(uCavity>.001){vec3 a=uAperture.xyz;float cone=smoothstep(.55,.995,dot(normalize(p+vec3(.00001)),a));float trans=.018+cone*exp(-2.8*length(p-a*1.08))*(.12+.82*uAperture.w);colour=mix(vec3(.003,.006,.008),colour,mix(1.,trans,uCavity));colour+=vec3(.004,.017,.021)*cone*uCavity*uAperture.w*exp(-3.3*length(p-a*1.08));}
 gl_FragColor=vec4(colour,alpha*uAlpha);
}`;
function compile(type,src){let sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}const program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,VS));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,FS));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
const A={},U={};['aP','aN','aM'].forEach(k=>A[k]=gl.getAttribLocation(program,k));['uView','uModel','uOffset','uSize','uCenter','uScale','uWear','uCoreArt','uCoreArtReady','uSeed','uTime','uPower','uAlpha','uCavity','uAperture'].forEach(k=>U[k]=gl.getUniformLocation(program,k));
const T=Math.PI*2,I=[1,0,0,0,1,0,0,0,1],Z=[0,0,0],v=(x,y,z)=>[x,y,z],add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,n)=>a.map(x=>x*n),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>v(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]),unit=a=>mul(a,1/(Math.hypot(...a)||1)),mix=(a,b,f)=>add(mul(a,1-f),mul(b,f)),clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
function bake(){const N=512,L=N*N,tone=new Float32Array(L);const grain=atob('YmiAMnpEUJhKPoBQdHRWMsh6DqR6AAI4mKo4CHRKpJhQvD6Abj6Aekp0UJKAaCDImA62hiAIFIbsbgh0XIzgRKRoephQXIBEmFCYklZcjLYmmLwmLABu/qpESmiM/ow4mICeelxcRJJiesI4nmiGMozmOEoAFOD+YiaAUPLaJmikYoZ6PjiSXHS2aKSkJmhc/0p6FACq8qQsVj62+EQ+nm5iej4OkpJiwoZ08hQ4sOCwXHoAPv/mRCBQgPiGFICMdJ5KAFywVtSqaOBKCMLC4FC2CADa/qoIaD7U4BQ+qmKwnhQIznSkmKS8eg6YtryMqmIAaP//Sjhihv5oGoCSaM5WAKqeeqRo2pIsevhc4HS8AAj+/84aaFDm2hQ4tmiqpABW1IBodPKqDnrmhryqnlAAhv//OCBQhv5iAoCYgOYaGtqqSlza5j4atraG4HS2AA7y/pgAUGLO1Ag4tmLItgiq5oAmvPhEJoyqULxWwiAAnrzaGj6YdPh0AJKAmOBuhvK2Dp7sXBp6noZ0enR6ADi8tno4koy85kQstnrOmIDa4CZW7JIIYrxWqoxEtgAA5nTURIykev6qAJKMtqposNRcGtS8FFaqjJK2dIBuAIywvJ5Wnm7C8j4gtpi8YpikkhS2+GgsnrCAyM5iqggy5oD4VpKSdPKwAIC2pG50tpIySuC2MnSqdLbgpGKMANrCkqpisGi2/zgyvMJoSryGpCaqwko+toaA4OBKjAgC8oC2kpKSgP+kAJ7UhjKYtoy2jMiMJpJ0gLbstg7sALy2Vsh0yFzC/xoyzs5KYtR6sJK8tm5igICqzvI4kp4A/5iktqp6bviSAKTUmFa2nqS8VrCAjGJ0zqryyAD/AHTajOySkj6q5hpizsJimLCAvJhEkoxWXLCGyPg+aKoA/4yYsHQ4evh0GrzOknS2Ypi2blyYaDh6sIDUqgD+AHT/brY+VmLa7CZuyKqGnpJ6qqp6mIw+aIx6pM4gStQA/7CkmBSAjP9oILywkrZ0sIyqnoy8aFBimHS8qgD4AET/gLZEVqrsyAJiwozIjIa2gMKGhsIgYlCSmOBKYv8A+PiGhiyqvP9KDrCApMJWwpKYsGiSsAA+enTUyBr+PgD/nqo+aNTyvBR0qnrIaGLCXLaASrCYGm56ev96RP8Anv96qhSw1PJKILaAsLA4npJ0tlxWwoaMkkrg/xryngD/zp4+YuDOqghipIbOVlC8Vp6MRICwaKpubv+qIP8ARP90gAjCtuZEIKR0vJgmeoxopGJQqoCGbiyq/wC8mAD/wnQyaJK2vABWmHrIRCaSOJKSMpJ0gIw4FNSGAP8AAv9EbiB6es4+AIB6vJgOSmI4mFBEgHSGOA==');let seed=7911;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};for(let y=0;y<N;y++)for(let x=0;x<N;x++){let gx=(x+Math.floor(y*.39))%64,gy=y%64;gx=gx>31?63-gx:gx;gy=gy>31?63-gy:gy;let detail=(grain.charCodeAt(gy*32+gx)-128)/255;tone[y*N+x]=.57+(rand()-.5)*.03+detail*.18+Math.sin(y*.82+Math.sin(x*.035)*.6)*.014};function stamp(x,y,r,z){let k=Math.ceil(r);for(let a=-k;a<=k;a++)for(let b=-k;b<=k;b++){let q=(a*a+b*b)/(r*r);if(q<1)tone[((Math.round(y)+b+N)%N)*N+(Math.round(x)+a+N)%N]+=z*(1-q)*(1-q)}}for(let k=0;k<110;k++){let x=rand()*N,y=rand()*N,l=5+rand()*65,a=(rand()-.5)*1.3;for(let j=0;j<l;j++){let f=Math.sin(Math.PI*j/l);stamp(x+Math.cos(a)*j,y+Math.sin(a)*j,1.3,-.26*f);stamp(x+Math.cos(a)*j,y+Math.sin(a)*j+1.5,1.0,.15*f)}}for(let k=0;k<25;k++){let x=rand()*N,y=rand()*N,r=3+rand()*10;stamp(x,y,r,-.14);stamp(x-r*.4,y-r*.4,r*.5,.17)}for(let k=0;k<34;k++){let x=rand()*N,y=rand()*N,r=6+rand()*19;stamp(x,y,r,-.035-rand()*.035);stamp(x-r*.28,y-r*.18,r*.53,.045)}let bytes=new Uint8Array(L*4);for(let i=0;i<L;i++){bytes[i*4]=Math.round(clamp(tone[i])*255);let x=i%N,y=Math.floor(i/N),dx=tone[y*N+(x+1)%N]-tone[y*N+(x+N-1)%N],dy=tone[((y+1)%N)*N+x]-tone[((y+N-1)%N)*N+x];bytes[i*4+1]=Math.round(clamp(.5-dx*1.6)*255);bytes[i*4+2]=Math.round(clamp(.5-dy*1.6)*255);bytes[i*4+3]=Math.round(clamp(.7+(tone[i]-.57)*.8)*255)}let t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,bytes);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);gl.generateMipmap(gl.TEXTURE_2D);return t}const tex=bake();gl.uniform1i(U.uWear,0);
// Load the embedded reference-derived texture independently of the metal atlas.
const coreArtTex=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,coreArtTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,24,30,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.uniform1i(U.uCoreArt,1);gl.uniform1f(U.uCoreArtReady,0);gl.activeTexture(gl.TEXTURE0);
let artReady=false;const artImage=document.createElement('img');artImage.onload=()=>{try{gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,coreArtTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,artImage);artReady=true;}finally{gl.activeTexture(gl.TEXTURE0)}};artImage.src='data:image/webp;base64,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';
let coreBasis=null,coreStart=0;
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
function coreMesh(){const b=builder(),points=[[0.1246773,0.4796165,0],[-0.1634956,0.4430571,0.1268904],[0.0020636,0.3941529,-0.2452712],[0.1750646,0.3729749,0.2405453],[-0.3403095,0.3463005,-0.0635417],[0.2921913,0.3029957,-0.2064751],[-0.1273413,0.2690192,0.3461888],[-0.2112223,0.2547185,-0.3613094],[0.391073,0.2015321,0.121968],[-0.4189791,0.1769315,0.1303182],[0.1725818,0.1529308,-0.425338],[0.124863,0.1065373,0.3990556],[-0.4031617,0.08275,-0.2498364],[0.4621312,0.0494801,-0.1348507],[-0.2847383,0.0155965,0.3440724],[-0.0598411,-0.0164064,-0.4579322],[0.3852658,-0.0491024,0.2728653],[-0.4627085,-0.0797469,-0.016602],[0.3093551,-0.1115141,-0.3203681],[-0.0113068,-0.1514618,0.4516978],[-0.2500348,-0.1720162,-0.3324716],[0.4236542,-0.2079268,0.0242847],[-0.363052,-0.2555982,0.2281702],[0.0949204,-0.258605,-0.3408908],[0.2118178,-0.3135541,0.2969844],[-0.3251282,-0.3488223,-0.1219582],[0.2636617,-0.3548258,-0.1191346],[-0.0906416,-0.4141099,0.2426962],[-0.0548396,-0.4400574,-0.1929524],[0.1088495,-0.4608245,0.047813]];const faces=[[0,2,1,-0.218309,0.9502953,-0.2219911],[0,1,3,0.0573854,0.9170803,0.3945513],[0,5,2,0.3218672,0.8324784,-0.4509781],[0,3,8,0.6700497,0.7204054,0.1790234],[0,8,5,0.723052,0.6907804,-0.0042855],[1,2,4,-0.2569501,0.9368104,-0.2374089],[1,6,3,-0.0489596,0.778418,0.6258341],[1,4,9,-0.6861245,0.6625564,0.30042],[1,9,6,-0.5953225,0.5786956,0.557407],[2,7,4,-0.3346096,0.8501565,-0.4065345],[2,5,10,0.3060329,0.6988912,-0.6464479],[2,10,7,0.0303045,0.6115853,-0.7905979],[3,6,11,0.133578,0.4879932,0.8625657],[3,16,8,0.6575065,0.3773843,0.6521245],[3,11,16,0.5667766,0.3397371,0.7505618],[4,7,12,-0.7246547,0.5045763,-0.4693382],[4,12,9,-0.9447532,0.3068254,-0.1153236],[5,8,13,0.8386518,0.537779,-0.0863539],[5,13,10,0.7260116,0.3137875,-0.6119188],[6,9,14,-0.6247014,0.3823062,0.6808745],[6,19,11,-0.056696,0.228241,0.9719525],[6,14,19,-0.2739894,0.1622539,0.947947],[7,10,15,-0.0808329,0.2942473,-0.9523049],[7,15,12,-0.514375,0.0183484,-0.857369],[8,16,13,0.9726575,0.1028347,0.2082367],[9,12,17,-0.9709488,0.2196956,-0.0948276],[9,22,14,-0.8423373,0.0129764,0.5387944],[9,17,22,-0.9354492,-0.0415458,0.3510109],[10,13,18,0.72251,0.1022764,-0.6837535],[10,18,15,0.2904997,-0.219453,-0.9313701],[11,19,16,0.418459,-0.0356858,0.9075343],[12,15,20,-0.5265508,-0.0410546,-0.8491518],[12,25,17,-0.8653882,-0.2796757,-0.4157942],[12,20,25,-0.7896018,-0.3011816,-0.5346201],[13,16,21,0.9836122,-0.0380798,0.1762299],[13,21,18,0.8489174,-0.3638741,-0.3833209],[14,22,19,-0.473609,-0.2269306,0.8509977],[15,18,23,0.2740751,-0.2708054,-0.9227932],[15,23,20,-0.1475641,-0.5051934,-0.8502967],[16,19,24,0.4469131,-0.2138977,0.8686291],[16,24,21,0.7758116,-0.4704934,0.4204192],[17,25,22,-0.8856196,-0.4635958,0.0275107],[18,21,26,0.7878153,-0.4736083,-0.3937541],[18,26,23,0.4794174,-0.6110227,-0.6299287],[19,22,27,-0.3437133,-0.5189671,0.7826457],[19,27,24,0.0727733,-0.6343797,0.7695885],[20,23,28,-0.1565084,-0.5433034,-0.8248191],[20,28,25,-0.3893478,-0.6322085,-0.6698662],[21,24,29,0.6234252,-0.7583052,0.1905629],[21,29,26,0.6278067,-0.772986,0.0913861],[22,25,27,-0.502313,-0.8475563,0.1712601],[23,26,28,0.3332705,-0.745575,-0.5771037],[24,27,29,0.21446,-0.8770973,0.4297757],[25,28,27,-0.3123758,-0.9494566,0.0308791],[26,29,28,0.3093431,-0.9061407,-0.2884715],[27,28,29,-0.1877619,-0.9812722,0.0430149]];for(let f of faces){let n=f.slice(3);b.tri(points[f[0]],points[f[1]],points[f[2]],13,[n,n,n])}return b.finish()}const core=coreMesh();
let last=null;function draw(m,mat=I,o=Z,power=0,alpha=1,seed=0,cavity=0){if(last!==m.buf){last=m.buf;gl.bindBuffer(gl.ARRAY_BUFFER,m.buf);gl.vertexAttribPointer(A.aP,3,gl.FLOAT,false,28,0);gl.vertexAttribPointer(A.aN,3,gl.FLOAT,false,28,12);gl.vertexAttribPointer(A.aM,1,gl.FLOAT,false,28,24);Object.values(A).forEach(i=>gl.enableVertexAttribArray(i))}gl.uniformMatrix3fv(U.uModel,false,mat);gl.uniform3fv(U.uOffset,o);gl.uniform1f(U.uPower,power);gl.uniform1f(U.uAlpha,alpha);gl.uniform1f(U.uSeed,seed);gl.uniform1f(U.uCavity,cavity);gl.drawArrays(gl.TRIANGLES,0,m.n)}
let lost=false,verifiedFrame=false;canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});
// Attach only after all initialization succeeds. The overlay canvas stays above the model.
host.parentNode.insertBefore(canvas,host);host.style.position='relative';host.style.zIndex='1';
function dispose(){canvas.remove();try{gl.getExtension('WEBGL_lose_context')?.loseContext()}catch(e){}}
return {canvas,dispose,rays:true,render(o){if(lost||gl.isContextLost())return false;let {W,H,S,CX,CY,view,slots,tiles,targets,opening,time,phase,inner,assembly,holeIndex,transition}=o;if(!W||!H)return true;let dpi=Math.min(devicePixelRatio||1,o.renderScale||1.1,1.1),w=Math.round(W*dpi),h=Math.round(H*dpi);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniformMatrix3fv(U.uView,false,view);gl.uniform2f(U.uSize,W,H);gl.uniform2f(U.uCenter,2*CX/W-1,1-2*CY/H);gl.uniform1f(U.uScale,S);gl.uniform1f(U.uTime,time*.001);gl.uniform1f(U.uCoreArtReady,artReady?1:0);if(!transition&&!assembly)coreBasis=null;let X=v(view[0],view[3],view[6]),Y=v(view[1],view[4],view[7]),F=v(view[2],view[5],view[8]),hn=slots[holeIndex]?.normal||slots[0].normal,ap=v(dot(hn,X),dot(hn,Y),dot(hn,F));gl.uniform4f(U.uAperture,...ap,clamp(dot(ap,v(-.45,.64,.62)))*(.3+.7*Math.pow(.5+.5*Math.sin(time*.00085),2)));
function blend(on){if(on){gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false)}else{gl.disable(gl.BLEND);gl.depthMask(true)}}
function layer(ss,tt,gg,scale,fly=0,power=0,seal=-1,alpha=1,compact=false,cavity=0){if(alpha<.005)return;let m=meshes(ss),M=a=>a.map(x=>x*scale),map=new Map(tt.filter(t=>!t.sliding).map(t=>[t.slot,t])),glass=[],fading=alpha<.999;last=null;function offset(n){let a=dot(n,X),b=dot(n,Y),r=Math.hypot(a,b),dir=r>.1?add(mul(X,a/r),mul(Y,b/r)):X;return add(mul(dir,fly*(compact?.74:2.5)*scale),mul(n,fly*.13*scale))}function tile(t){let p=add(add(offset(t.normal),mul(t.normal,(t.lift||0)*scale)),mul(t.extra||Z,scale)),mat=M(t.matrix),k=t.kind,seed=t.id===99?((t.slot+1)*.61803398875+ss.length*.071)%1:((t.id??t.slot??0)*.173)%1;let plateMesh=m.plates[t.fixed?4:k];if(fading){gl.colorMask(false,false,false,false);gl.depthMask(true);draw(plateMesh,mat,p,power,1,seed,cavity);if(k)draw(gems[k].metal,mat,p,0,1,seed,cavity);gl.colorMask(true,true,true,true);gl.depthMask(false)}draw(plateMesh,mat,p,power,alpha,seed,cavity);if(k){let g=gems[k],light=(t.resonant?1.42+.45*(1-(t.runeFresh??1)):.54)*(1-cavity);draw(g.metal,mat,p,0,alpha,seed,cavity);let args=[mat,p,light,alpha,seed,cavity];if(fading){gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);draw(g.glass,...args);gl.disable(gl.CULL_FACE)}else glass.push({depth:dot(t.normal,F),crown:g.glass,args})}}if(fading){blend(true);let entries=ss.map((s,i)=>({s,i})).sort((a,b)=>dot(a.s.normal,F)-dot(b.s.normal,F));for(let {s,i} of entries){if(!map.has(i)&&fly<.01)draw(m.socket,M(s.matrix),offset(s.normal),power,alpha,0,cavity);let t=map.get(i);if(t)tile(t)}}else{for(let t of tt.slice().sort((a,b)=>dot(b.normal,F)-dot(a.normal,F)))tile(t);for(let i=0;i<ss.length;i++){let s=ss[i];if(!map.has(i)&&!(compact&&fly>.01))draw(m.socket,M(s.matrix),offset(s.normal),power,alpha,0,cavity)}}if(cavity<.4){for(let t of gg){let s=ss[t.slot];draw(m.goals[t.kind],M(s.matrix),offset(s.normal),.7,alpha)}if(power>.01)for(let s of ss)draw(m.seam,M(s.matrix),offset(s.normal),power,alpha);if(seal>=0&&!map.has(seal)){let s=ss[seal];draw(m.plates[0],M(s.matrix),offset(s.normal),power,alpha)}}if(!fading){blend(true);glass.sort((a,b)=>a.depth-b.depth);for(let g of glass){gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);draw(g.crown,...g.args);gl.disable(gl.CULL_FACE)}}blend(false)}
// Closing plate arrives from outside; all tiles lift and rotate about their
// own normal, then settle without changing the solved board or orientation.
function closed(l){let s=l.slots[l.hole];return [...l.tiles,{matrix:s.matrix,normal:s.normal,slot:l.hole,id:99,kind:0,fixed:false}]}
function calibration(ss,tt,h,progress,showCore=false){
 let incoming=ss[h],arrival=ease(clamp((progress-.08)/.63)),extra=add(mul(X,2.95*(1-arrival)),mul(Y,.95*(1-arrival)));
 let seal={matrix:incoming.matrix,normal:incoming.normal,slot:h,id:99,kind:0,fixed:false,lift:.82*(1-arrival),extra};
 let result=tt.map(t=>{let q=clamp((progress-.09-(t.slot%5)*.018)/.82),lift=(showCore?.245:.135)*Math.sin(Math.PI*q),angle=.44*Math.sin(Math.PI*q)*Math.sin(T*q),c=Math.cos(angle),s=Math.sin(angle),a=t.matrix;
  let extra=showCore?mul(unit(add(mul(X,dot(t.normal,X)),mul(Y,dot(t.normal,Y)))),.15*Math.sin(Math.PI*q)):Z;return {...t,lift,extra,matrix:[a[0]*c+a[3]*s,a[1]*c+a[4]*s,a[2]*c+a[5]*s,a[3]*c-a[0]*s,a[4]*c-a[1]*s,a[5]*c-a[2]*s,...a.slice(6,9)]}
 });return [...result,seal]
}
function finalRays(l,power){if(power<.01)return;let curtains=seamCurtains(l.slots);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);for(let ray of curtains)draw(ray.mesh,I,Z,power,1,ray.seed,0);blend(false)}
function coreDraw(scale,lit){if(!coreBasis){coreBasis=[view[0],view[3],view[6],view[1],view[4],view[7],view[2],view[5],view[8]];coreStart=time}let a=.32*Math.sin((time-coreStart)*.00044),c=Math.cos(a),s=Math.sin(a),B=coreBasis,mat=[B[0]*c-B[6]*s,B[1]*c-B[7]*s,B[2]*c-B[8]*s,B[3],B[4],B[5],B[0]*s+B[6]*c,B[1]*s+B[7]*c,B[2]*s+B[8]*c].map(x=>x*scale);blend(true);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);draw(core,mat,Z,lit);gl.disable(gl.CULL_FACE);blend(false)}
if(assembly&&assembly.layers.length===3){
 let ls=assembly.layers,p=assembly.progress,pulse=2*(.83+.11*Math.sin(time*.00215)+.06*Math.sin(time*.0034)),power=ease((p-.90)/.10)*pulse;
 if(assembly.settled||p>=.999){layer(ls[0].slots,closed(ls[0]),[],1,0,pulse,ls[0].hole);finalRays(ls[0],pulse);return true}
 if(p<.51){let f=ease(p/.16)*(1-ease((p-.34)/.17));layer(ls[2].slots,closed(ls[2]),[],1,f,0,-1,1,true);coreDraw(1.10,1.10+.10*Math.sin(time*.0028))}
 else{let shrink=1-.6156*ease((p-.49)/.19),mid=ease((p-.64)/.16),out=ease((p-.80)/.17);layer(ls[2].slots,closed(ls[2]),[],shrink,0,.24,ls[2].hole);coreDraw(shrink*1.10,1.10);
 if(p>.64)layer(ls[1].slots,closed(ls[1]),[],.62,1-mid,.26,ls[1].hole,ease(mid/.68));if(p>.80)layer(ls[0].slots,closed(ls[0]),[],1,1-out,power,ls[0].hole,ease(out/.68));if(p>.97)finalRays(ls[0],power*ease((p-.97)/.03))}
}else if(transition){
 let q=transition.progress,cal=ease(clamp(q/transition.calibrationPart)),fly=phase<2?ease(clamp((q-transition.calibrationPart)/(1-transition.calibrationPart))):0;
 let tt=calibration(slots,tiles,holeIndex,cal,phase===2);
 if(inner){let f=ease(clamp((fly-.18)/.70));layer(inner.slots,inner.tiles,f>.92?inner.targets:[],.62,0,0,-1,1,false,1-f)}
 layer(slots,tt,[],1,fly,0,-1,1-ease(clamp((fly-.04)/.92)));
 // The same physical core exists during third-shell calibration. Depth
 // testing hides it behind intact plates and reveals it through the gaps.
 if(phase===2)coreDraw(1.10,1.10);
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
