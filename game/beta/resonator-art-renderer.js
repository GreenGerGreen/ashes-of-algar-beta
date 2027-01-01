/* Resonator: cast copper, machined brass and recessed physical guides. */
window.algarResonatorCamera=(()=>{
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
 const parking=[1.79,1.26,.74];
 function parkDistance(layer,slot,depth=3){
  let base=[1.49,1.08,.74][layer];
  if(layer===0)base+=.16*ease(clamp(depth-1))+.14*ease(clamp(depth-2));
  if(layer===1)base+=.18*ease(clamp(depth-2));
  return base+.018*Math.sin((slot+1)*2.399963+layer*1.71);
 }
 function finalFlightDistance(plan,entry,ms){
 let parked=parkDistance(entry.layer,entry.slot),scale=Math.pow(.62,entry.layer);
 if(ms<plan.openEnd){
  let initial=entry.layer===2?.105*.61*scale:parkDistance(entry.layer,entry.slot,2);
  let delay=entry.layer===2?(entry.slot%5)*45:45+(entry.slot%5)*35;
  let f=clamp((ms-delay)/(plan.openEnd-delay));
  return initial+(parked-initial)*ease(f)
 }
 if(ms<=entry.start)return parked;
 // Gentle initial drift, accelerating pull, then a short cushioned stop.
 let f=clamp((ms-entry.start)/entry.duration);
 let pull=f*f*f*f*(5-4*f);
 return parked*(1-pull)
}

 function cloudRadius(plan,ms){
  if(!plan)return 1.24;
  let radius=1.24;
  for(let entry of plan.entries.flat())radius=Math.max(radius,finalFlightDistance(plan,entry,ms)+1.27*Math.pow(.62,entry.layer)+.055);
  return radius
 }
 function projectedRadius(radius){return 3.9*radius/Math.sqrt(Math.max(.01,3.9*3.9-radius*radius))}
 function divisor(phase,S,W,H,assembly){
  let activeScale=Math.pow(.62,phase);
  if(!assembly)return activeScale;
  if(assembly.settled)return 1;
  let plan=assembly.plan,ms=assembly.elapsed??0;
  if(!plan)return activeScale+(1-activeScale)*ease(clamp((assembly.progress-.46)/.51));
  let radius=1.24;
  for(let entry of plan.entries.flat())radius=Math.max(radius,finalFlightDistance(plan,entry,ms)+1.24*Math.pow(.62,entry.layer));
  let projected=3.9*radius/Math.sqrt(Math.max(.5,3.9*3.9-radius*radius));
  let fit=Math.max(1,projected*S/Math.max(1,Math.min(W,H)*.43));
  if(ms<plan.wideAt)return activeScale+(fit-activeScale)*ease((ms-plan.pullStart)/(plan.wideAt-plan.pullStart));
  return 1+(fit-1)*(1-ease((ms-plan.finish)/190));
 }
function clearCore(t,ss,scale,view,amount){
 const activeScale=.62*.62;
 const X=[view[0],view[3],view[6]],Y=[view[1],view[4],view[7]],F=[view[2],view[5],view[8]];
 const v=(x,y,z)=>[x,y,z],Z=[0,0,0],pole=[0,0,1];
 const add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,n)=>a.map(x=>x*n);
 const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),unit=a=>mul(a,1/(Math.hypot(...a)||1));
 const cross=(a,b)=>v(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]);
 const mix=(a,b,f)=>add(mul(a,1-f),mul(b,f));
 function rotateVector(p,n,a){let c=Math.cos(a),s=Math.sin(a);return add(add(mul(p,c),mul(cross(n,p),s)),mul(n,dot(n,p)*(1-c)))}
 if(amount<=.00001)return t;
 let n=t.normal,front=dot(n,F);
 if(front<=.08)return t;
 let x=dot(n,X),y=dot(n,Y),r=Math.hypot(x,y),az=t.slot*2.399963;
 let side=r>.0001?unit(add(mul(X,x),mul(Y,y))):add(mul(X,Math.cos(az)),mul(Y,Math.sin(az)));
 let axis=unit(cross(n,side));
 if(Math.hypot(...axis)<.5)return t;
 let offset=mul(add(mul(n,(t.travel||0)+(t.lift||0)),t.extra||Z),scale);
 let corners=ss[t.slot].corners;
 let points=[pole,...corners,...corners.map((p,i)=>unit(mix(p,corners[(i+1)%corners.length],.5)))].flatMap(p=>[.952,1.145].map(radius=>{
  let q=add(add(mul(t.matrix.slice(0,3),p[0]),mul(t.matrix.slice(3,6),p[1])),mul(t.matrix.slice(6,9),p[2]));
  return add(mul(q,scale*radius),offset)
 }));
 function innerEdge(angle){let nearest=Infinity;for(let p of points){let q=rotateVector(p,axis,angle);nearest=Math.min(nearest,3.9*dot(q,side)/Math.max(.12,3.9-dot(q,F)))}return nearest}
 const target=activeScale*.90;
 if(innerEdge(0)>=target)return t;
 let lo=0,hi=Math.min(1.38,Math.max(0,Math.PI*.52-Math.acos(clamp(front))));
 if(hi<=.00001)return t;
 for(let j=0;j<9;j++){let mid=(lo+hi)*.5;if(innerEdge(mid)<target)lo=mid;else hi=mid}
 let turn=hi*amount;
 if(turn<.00001)return t;
 return {...t,normal:rotateVector(n,axis,turn),matrix:[0,3,6].flatMap(j=>rotateVector(t.matrix.slice(j,j+3),axis,turn)),extra:rotateVector(t.extra||Z,axis,turn),foregroundTurn:turn}
}
function coreIgnition(ms,plan){
 let pulse=(center,width)=>Math.exp(-Math.pow((ms-center)/width,2));
 let rise=ease((ms-plan.openEnd)/1480);
 let beats=plan.beats.reduce((a,t,i)=>a+(.87+i*.48)*pulse(t,125+i*26),0);
 let sustained=ease((ms-plan.beats[2])/390)*(1-.45*ease((ms-plan.pullStart)/1150));
 return {light:1.04+rise*.64+beats+sustained*1.35,shake:Math.min(1,beats*.62+rise*.18),flare:Math.min(1,beats*.45+sustained*.50)};
}
 function clearanceTime(plan,ms,layer){
  const opening=layer===2?ease((ms-180)/1300):1;
  return opening*(1-ease((ms-plan.pullStart)/(plan.wideAt-plan.pullStart)));
 }
 // One camera clock controls both the pullback and the viewing window.
 function pullback(plan,ms){
  return ease((ms-plan.pullStart)/(plan.wideAt-plan.pullStart));
 }
 function finalFade(assembly,layer,slot,depth,scale){
  if(!assembly?.plan||assembly.settled)return 0;
  const {plan,elapsed:ms}=assembly;
  if(!(ms<plan.wideAt))return 0;
  const delay=(slot%5)*45;
  const release=layer===2?ease((ms-delay)/(plan.openEnd-delay)):1;
  return .995*release*(1-pullback(plan,ms))*ease((depth+scale*.55)/(scale*.85));
 }
 // Rotate the centre, local basis and hover offset by the same rigid transform.
 // The close-up rotates around the sightline so the exposed core stays visible.
 function orbitPose(t,plan,layer,ms,view){
  const orbit=plan?.orbits?.[layer];
  if(!orbit||ms<=orbit.start)return t;
  const entry=plan.entries[layer][t.slot];
  const f=clamp((ms-entry.start)/entry.duration);
  if(f>=.72)return t;
  const u=clamp((ms-orbit.start)/(orbit.capture-orbit.start));
  const spin=ease(u),turn=orbit.sense*(2*Math.PI-.115)*spin;
  const tilt=orbit.inclination*pullback(plan,ms)*Math.sin(Math.PI*spin);
  const a=Math.cos(orbit.node),b=Math.sin(orbit.node);
  const axis=[0,1,2].map(j=>view[j*3]*a+view[j*3+1]*b);
  const eye=[view[2],view[5],view[8]];
  function rotate(q,n,angle){
   const [x,y,z]=q,[i,j,k]=n,c=Math.cos(angle),s=Math.sin(angle);
   const d=(i*x+j*y+k*z)*(1-c);
   return [c*x+s*(j*z-k*y)+i*d,c*y+s*(k*x-i*z)+j*d,c*z+s*(i*y-j*x)+k*d];
  }
  // Each casting finishes the last few degrees independently, then
  // corrects its roll while still clear of the supporting metal.
  const wait=clamp((ms-orbit.capture)/Math.max(1,entry.start-orbit.capture+entry.duration*.37));
  const approach=ease(f/.46);
  const drift=.062*ease(wait);
  const angle=turn+orbit.sense*(drift+(.115-drift)*approach);
  const roll=(.20+.075*Math.sin(entry.jitter))*orbit.sense*ease(u*2.7)*(1-ease(f/.72))
    +.024*Math.sin(Math.PI*f/.72*2)*Math.sin(Math.PI*f/.72);
  const move=q=>rotate(rotate(q,eye,angle),axis,tilt);
  const normal=move(t.normal);
  const matrix=[0,3,6].flatMap(j=>rotate(move(t.matrix.slice(j,j+3)),normal,roll));
  return {...t,normal,matrix,extra:t.extra?move(t.extra):t.extra};
 }
 return {orbitPose,pullback,finalFade,clearCore,clearanceTime,coreIgnition,divisor,flightDistance:finalFlightDistance,cloudRadius,projectedRadius,parkDistance,parking};
})();
window.createAlgarSlidingRenderer=function(host){
'use strict';
const canvas=document.createElement('canvas');canvas.className='resonator-render';canvas.setAttribute('aria-hidden','true');canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:false});if(!gl)return null;
const VS=`attribute vec3 aP,aN;attribute float aM;uniform mat3 uView,uModel;uniform vec3 uOffset;uniform vec2 uSize,uCenter;uniform float uScale;varying vec3 p,n,local,tangent,localEye,localN;varying float m;void main(){local=aP;m=aM;p=uView*(uModel*aP+uOffset);n=uView*uModel*aN;tangent=uView*uModel*vec3(1.,0.,0.);vec3 eye=vec3(0.,0.,3.9)-p;mat3 basis=uView*uModel;localEye=vec3(dot(eye,basis[0]),dot(eye,basis[1]),dot(eye,basis[2]));localN=aN;float w=3.9-p.z;float nearClip=.12,farClip=12.;float depth=(farClip+nearClip)/(farClip-nearClip)*w-(2.*farClip*nearClip)/(farClip-nearClip);gl_Position=vec4(p.x*uScale*7.8/uSize.x+uCenter.x*w,p.y*uScale*7.8/uSize.y+uCenter.y*w,depth,w);}`;
const FS=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 p,n,local,tangent,localEye,localN;varying float m;uniform mat3 uView,uModel;uniform sampler2D uWear,uCoreArt;uniform float uCoreArtReady;uniform float uSeed,uTime,uPower,uAlpha,uCavity,uMist,uFrontFade,uAuraKind,uSidePower,uCoreTremor,uContactLight,uInnerLight,uShellTone,uInset,uRearShade,uFadePass;uniform vec2 uMaskExtent;uniform vec4 uAperture;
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
 return vec3(.022,.028,.034)+vec3(5.85,3.54,1.56)*pow(A,mix(25.,4.,rough))
   +vec3(2.40,1.43,.68)*strip+vec3(.91,2.02,3.65)*cool+vec3(.32,.23,.15)*pow(D,7.);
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
 exitFace(p,d,vec4(-0.1639367,0.8662948,0.4718666,0.3950501),dist,normal);
 exitFace(p,d,vec4(0.7986339,0.5910965,0.1130880,0.3830711),dist,normal);
 exitFace(p,d,vec4(-0.2514185,0.8723974,0.4191795,0.3870700),dist,normal);
 exitFace(p,d,vec4(-0.1166067,0.8837324,-0.4532327,0.4093144),dist,normal);
 exitFace(p,d,vec4(0.0396665,0.8195122,-0.5716873,0.3979971),dist,normal);
 exitFace(p,d,vec4(0.6734464,0.6427936,-0.3650839,0.3922579),dist,normal);
 exitFace(p,d,vec4(0.2079939,0.2897727,0.9342218,0.3757447),dist,normal);
 exitFace(p,d,vec4(0.8543710,0.4452876,0.2678977,0.3807382),dist,normal);
 exitFace(p,d,vec4(0.3241231,0.2378318,0.9156311,0.3739013),dist,normal);
 exitFace(p,d,vec4(-0.7890510,0.2437313,0.5639092,0.3363017),dist,normal);
 exitFace(p,d,vec4(-0.8582944,0.1172629,-0.4995800,0.3960828),dist,normal);
 exitFace(p,d,vec4(-0.7852372,0.2251229,0.5768208,0.3358067),dist,normal);
 exitFace(p,d,vec4(-0.6028946,0.0708838,0.7946657,0.3550294),dist,normal);
 exitFace(p,d,vec4(-0.1845477,0.2827016,-0.9412874,0.4374512),dist,normal);
 exitFace(p,d,vec4(-0.7047421,-0.1372606,-0.6960590,0.3631723),dist,normal);
 exitFace(p,d,vec4(-0.7453367,-0.1141196,-0.6568485,0.3648793),dist,normal);
 exitFace(p,d,vec4(0.7644819,0.0971264,-0.6372863,0.4440353),dist,normal);
 exitFace(p,d,vec4(0.2408919,-0.3000933,-0.9229925,0.4131762),dist,normal);
 exitFace(p,d,vec4(0.8272191,-0.5614918,-0.0208675,0.3573151),dist,normal);
 exitFace(p,d,vec4(0.1528382,-0.5064174,-0.8486353,0.3877799),dist,normal);
 exitFace(p,d,vec4(-0.3926159,-0.4887966,-0.7790576,0.3882695),dist,normal);
 exitFace(p,d,vec4(0.8151599,-0.5789605,-0.0178645,0.3546748),dist,normal);
 exitFace(p,d,vec4(0.3919020,-0.6703807,0.6300814,0.3817123),dist,normal);
 exitFace(p,d,vec4(-0.8938731,-0.4312317,0.1225975,0.4459567),dist,normal);
 exitFace(p,d,vec4(0.5052592,-0.7734252,-0.3827879,0.3931083),dist,normal);
 exitFace(p,d,vec4(-0.1772119,-0.8060530,0.5646897,0.3791591),dist,normal);
 exitFace(p,d,vec4(-0.3153895,-0.9037431,0.2894442,0.3959762),dist,normal);
 exitFace(p,d,vec4(-0.2472865,-0.9680666,0.0411879,0.4211611),dist,normal);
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
 return vec3(.012,.029,.045)+vec3(.70,1.80,3.95)*window+vec3(5.55,3.15,1.32)*lantern+vec3(.035,.42,.26)*fill;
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
 return clamp(c+clamp((c-near)*1.12,vec3(-.080),vec3(.080)),0.,1.);
}
vec3 referenceGlass(vec3 N,vec3 E,vec3 R,out float opacity){
 vec3 V=normalize(localEye),F=normalize(localN);
 if(dot(V,F)<0.)F=-F;
 vec3 inside=refract(-V,F,.625);
 float distanceToRear=1.5;vec3 rearN=vec3(0.,0.,-1.);
 coreExit(local+inside*.0004,inside,distanceToRear,rearN);
 float depth=clamp(distanceToRear,.012,1.02);
 vec3 rear=local+inside*depth,mid=local+inside*depth*.57;
 vec3 faceShift=(F-local*dot(F,local)/max(.001,dot(local,local)))*.016;
 vec3 art=sharpArt(local+faceShift);
 float stria=mineralNoise(mid*13.2+vec3(3.2,8.1,1.7))-.5;
 float wave=mineralNoise(mid*6.8+vec3(1.1,3.8,7.2))-.5;
 vec3 shift=vec3(stria*.035,wave*.041,-stria*.023)*smoothstep(.06,.50,depth);
 // A refracted vibration along the internal ray, never a displaced vertex.
 float internalMask=smoothstep(.04,.25,depth);
 vec3 tremor=vec3(sin(uTime*43.+mid.y*18.),sin(uTime*57.+mid.z*15.+1.3),sin(uTime*37.+mid.x*19.+2.4));
 shift+=tremor*.015*internalMask*uCoreTremor;
 vec3 interior=artAt(rear+shift+rearN*.013),deeper=artAt(mid+shift*.6);
 // Color-selective transmission, not a transparent image overlay.
 vec3 absorb=vec3(0.);
 float dense=0.;
 for(int j=0;j<4;j++){
  float f=(float(j)+.5)*.25;
  vec3 q=local+inside*depth*f;
  float coarse=mineralNoise(q*7.2+vec3(2.1,7.3,3.6));
  float inclusion=smoothstep(.48,.80,coarse);
  vec3 sampleArt=artAt(q+shift*f);
  float lum=dot(sampleArt,vec3(.2126,.7152,.0722));
  float pigment=smoothstep(.08,.48,lum);
  vec3 hue=mix(vec3(.024,.74,.34),vec3(.025,.34,.96),smoothstep(-.30,.30,q.x));
  absorb+=(vec3(1.)-hue)*(.43+.72*pigment)*depth*.25+vec3(.08+1.7*inclusion)*depth*.25;
  dense+=inclusion*.25;
 }
 vec3 trans=exp(-absorb);
 float nv=clamp(dot(N,E),0.,1.),grazing=pow(1.-nv,4.);
 float fresnel=.042+.958*pow(1.-nv,5.);
 float warm=max(0.,dot(N,lampDir())),cool=max(0.,dot(N,windowDir()));
 float sheen=pow(max(0.,dot(N,normalize(E+windowDir()))),88.);
 float lanternGlint=pow(max(0.,dot(N,normalize(E+lampDir()))),112.);
 vec3 leave=refract(inside,-rearN,1.6);
 float tir=1.-step(.001,length(leave));
 vec3 bend=tir>.5?reflect(inside,-rearN):leave;
 vec3 light=glassEnvironment(normalize(uView*uModel*bend),.035);
 vec3 bounce=glassEnvironment(normalize(uView*uModel*reflect(inside,-rearN)),.055);
 float lum=dot(art,vec3(.2126,.7152,.0722));
 float window=smoothstep(.13,.59,lum);
 float clearZone=(1.-dense)*smoothstep(.16,.68,dot(interior,vec3(.2126,.7152,.0722)));
 vec3 base=artLinear(art),internal=artLinear(interior);
 // Allow underlying structures to show through the thinner regions while
 // retaining the rich reference palette in the dense interior.
 float facetTone=.94+.09*mineralHash(floor(F*29.+.5));
 vec3 colour=base*facetTone*(vec3(.77)+vec3(.19,.12,.05)*warm+vec3(.045,.13,.21)*cool);
 colour*=mix(1.,.77,clearZone);
 colour+=internal*trans*vec3(.05,.21,.26)*(.45+.55*window);
 colour+=light*trans*vec3(.038,.14,.19)*(.24+.76*clearZone);
 colour+=bounce*trans*vec3(.026,.10,.13)*(.15+.45*tir);
 float pulse=.82+.18*sin(uTime*1.65+local.y*6.+local.x*4.+depth*4.);
 float planeA=cleavage(local,inside,depth,normalize(vec3(.65,-.48,.57)),-.045,.34);
 float planeB=cleavage(local,inside,depth,normalize(vec3(-.37,.78,.51)),.095,.27);
 float fleck=smoothstep(.81,.96,mineralNoise(mid*26.3+vec3(5.2,3.1,8.4)));
 vec3 tint=mix(vec3(.035,.80,.52),vec3(.055,.48,1.),smoothstep(-.30,.30,local.x));
 colour+=artLinear(deeper+vec3(0.))*vec3(.025,.078,.10)*(planeA+planeB)*trans*pulse;
 colour+=tint*(.06*planeA+.045*planeB+.016*fleck)*window*pulse;
 float stream=.5+.5*sin(uTime*1.25-mid.y*10.+mid.x*5.+stria*2.);
 float vein=pow(stream,6.)*(.30+.70*planeA)*smoothstep(.02,.30,depth);
 float spark=pow(max(0.,sin(uTime*2.35+mineralHash(floor(mid*18.))*31.4)),22.)*fleck;
 colour+=tint*(.23*vein+.19*spark)*trans*(.48+.52*window)*clamp(uPower,0.,1.4);
 float ignition=smoothstep(1.25,4.0,uPower);
 // Keep the reference mineral visible while its interior ignites.
 colour+=tint*ignition*(.24+.80*window+.75*vein+.30*spark)*( .45+.55*dot(trans,vec3(.2126,.7152,.0722)));
 colour+=mix(tint,vec3(.75,.95,1.),.38)*ignition*(planeA*.19+planeB*.13);
 // Nested waves sampled at several points of the refracted optical path.
 // Bright centre and dark fissures remain distinct as the wave travels.
 float volumeWave=0.,vortex=0.,filament=0.;
 for(int j=0;j<4;j++){
  float f=(float(j)+.5)*.25;
  vec3 q=local+inside*depth*f;
  float r=length(q+vec3(.015,-.025,.01));
  float wavefront=pow(.5+.5*sin(r*28.-uTime*14.+mineralNoise(q*9.)*1.6),7.);
  float shimmer=.66+.34*sin(uTime*39.+q.y*25.+q.z*12.);
  volumeWave+=wavefront*shimmer*exp(-r*r*5.)*.25;
  float angle=atan(q.y,q.x+.0001);
  float spiral=pow(.5+.5*sin(angle*2.+q.z*12.-uTime*mix(1.35,2.7,ignition)),9.);
  vortex+=spiral*exp(-pow((r-.19)*7.,2.))*.25;
  float channel=abs(sin(q.x*23.+q.z*17.+sin(q.y*21.+uTime*3.)*.8+ignition*sin(r*28.-uTime*14.)*.48));
  filament+=exp(-channel*channel*95.)*pow(.5+.5*sin(uTime*8.+q.y*26.),10.)*exp(-r*r*8.)*.25;
 }
 colour+=tint*volumeWave*internalMask*ignition*(.65+1.45*uCoreTremor);
 colour+=mix(tint,vec3(.04,.77,1.),.45)*vortex*internalMask*(.12+.55*ignition);
 colour+=mix(tint,vec3(.68,.92,1.),.45)*filament*internalMask*ignition*(.38+.88*uCoreTremor);
 colour+=glassEnvironment(R,.026)*fresnel*.34+vec3(.32,.68,.94)*sheen*.36;
 colour+=vec3(.95,.60,.29)*lanternGlint*.23;
 // Stable, thickness-dependent alpha: never driven by the light pulse.
 opacity=clamp(.61+.23*dense+.12*smoothstep(.16,.76,depth)+.19*grazing-.25*clearZone,.45,.98);
 return max(colour,vec3(0.));
}

float engravingSegment(vec2 p,vec2 a,vec2 b){
 vec2 v=b-a;float k=clamp(dot(p-a,v)/max(dot(v,v),.00001),0.,1.);return length(p-a-v*k);
}
float wornMark(vec2 p,float seed){
 float form=fract(seed*13.73+.21);
 float d=10.;
 if(form<.34){
  d=min(engravingSegment(p,vec2(-.65,0.),vec2(0.,.85)),engravingSegment(p,vec2(0.,.85),vec2(.65,0.)));
  d=min(d,engravingSegment(p,vec2(.65,0.),vec2(0.,-.85)));
  d=min(d,engravingSegment(p,vec2(0.,-.85),vec2(-.65,0.)));
  d=min(d,engravingSegment(p,vec2(0.,-.55),vec2(0.,.55)));
 }else if(form<.67){
  d=min(engravingSegment(p,vec2(-.65,-.65),vec2(.1,.8)),engravingSegment(p,vec2(.1,.8),vec2(.68,-.65)));
  d=min(d,engravingSegment(p,vec2(-.36,-.05),vec2(.45,-.05)));
  d=min(d,engravingSegment(p,vec2(.1,.12),vec2(.1,-.65)));
 }else{
  d=min(abs(length(p)-.65),engravingSegment(p,vec2(-.86,.52),vec2(.86,-.52)));
  d=min(d,engravingSegment(p,vec2(-.15,-.72),vec2(.12,.72)));
 }
 return 1.-smoothstep(.032,.070,d);
}
void main(){
 if((m>=19.9&&m<24.)||(m>30.5&&m<31.5))discard;
 vec2 screenN=abs(p.xy)*3.9/max(.12,3.9-p.z)/max(vec2(.01),uMaskExtent);
 // Large clear central viewport, gradual visibility only near its edges.
 // Smooth union of horizontal and vertical margins gives no hard corners.
 vec2 rimFade=smoothstep(vec2(.68),vec2(1.16),screenN);
 float edge=1.-(1.-rimFade.x)*(1.-rimFade.y);
 float frontVisibility=1.-uFrontFade*(1.-.60*edge);
 if(frontVisibility<.002)discard;
 if(uFadePass>.5&&uFadePass<1.5&&frontVisibility<.995)discard;
 if(uFadePass>1.5&&frontVisibility>=.995)discard;
 vec3 N=normalize(n),E=normalize(vec3(0.,0.,3.9)-p);if(m>=7.&&m<14.&&dot(N,E)<0.)N=-N;vec3 R=reflect(-E,N);float nv=clamp(dot(N,E),0.,1.),rim=pow(1.-nv,3.);
 float key=max(0.,dot(N,lampDir())),fill=max(0.,dot(N,windowDir()));
 vec4 w=texture2D(uWear,local.xy*.78+vec2(uSeed,fract(uSeed*.618)));vec3 c;float alpha=1.;
 if(m>=39.9){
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
 }else if(m>37.5){
 float t=clamp(local.z,0.,1.);
 float flicker=.60+.40*sin(t*24.-uTime*19.+uSeed*6.);
 c=mix(vec3(.03,.58,1.9),vec3(.10,1.75,.65),.5+.5*sin(uTime*5.+uSeed*7.))*(1.3+1.6*flicker);
 alpha=(.48+.52*sin(t*3.14159265))*clamp(uPower,0.,1.)*.94;
 }else if(m>35.5){
  float a=atan(local.y,local.x),charge=clamp(uSidePower,0.,1.35);
  float flow=.5+.5*sin(a*3.1-uTime*3.5+uSeed*6.283);
  float direction=uShellTone<.5?1.:-1.;
  float moving=a*(5.+uShellTone)-uTime*(3.3+uShellTone*.8)*direction+uSeed*17.;
  float travelling=pow(.5+.5*sin(moving),5.);
  float pool=pow(.5+.5*sin(moving*.47+sin(a*3.+uTime*.8)),8.);
  vec3 hue=mix(vec3(.015,.42,1.85),vec3(.025,1.65,.50),flow);
  vec3 crystalTint=uAuraKind<1.5?vec3(.025,.68,1.9):uAuraKind<2.5?vec3(.32,1.65,.13):vec3(1.7,.045,.42);
  if(uAuraKind>.5)hue=mix(hue,crystalTint,.65);
  if(m<36.5){
   // Shadowed mineral/conductive inset, a readable dark channel when idle.
   c=vec3(.009,.015,.017)*(.62+.45*w.r)+studio(R,.47)*vec3(.010,.015,.016);
   c+=hue*charge*(1.9+2.6*travelling+1.45*pool);
   c+=vec3(.24,.68,.67)*charge*pow(travelling,2.)*.65;
  }else{
   // Actual cut metal catches reflections from the glowing floor.
   vec3 bronze=vec3(.24,.17,.105);
   c=bronze*(vec3(.12)+vec3(.65,.39,.19)*key+vec3(.20,.39,.62)*fill);
   c+=studio(R,.36)*bronze*.42;
   c+=hue*charge*(.19+.45*travelling)*(.55+.45*rim);
  }
 }else if(m>30.5&&m<31.5){
  float u=localN.x,h=clamp(localN.y,0.,1.);
  float phase=uSeed*31.416;
  float flow=.76+.24*sin(u*37.7-uTime*3.6+phase);
  float soft=pow(max(0.,sin(h*3.14159265)),.85);
  vec3 hue=mix(vec3(.035,.48,1.7),vec3(.025,1.45,.58),.5+.5*sin(u*12.566+phase-uTime*1.6));
  c=hue*(.88+.52*flow)+vec3(.12,.22,.21)*pow(soft,4.);
  vec3 pulseTint=uAuraKind<1.5?vec3(.035,.65,1.8):uAuraKind<2.5?vec3(.30,1.55,.18):vec3(1.50,.09,.38);
  if(uAuraKind>.5)c=mix(c,pulseTint*(1.0+.55*flow),.55);
  alpha=soft*flow*localN.z*clamp(uPower,0.,1.);
 }else if(m>=24.&&m<31.5){
  float collar=step(25.5,m)*(1.-step(26.5,m)),shaft=max(step(24.5,m)*(1.-step(25.5,m)),step(27.5,m)*(1.-step(28.5,m)));
  vec3 metal=mix(vec3(.245,.20,.145),vec3(.39,.43,.45),shaft);
  metal=mix(metal,vec3(.66,.46,.24),collar);
  float rough=mix(.52,.23,shaft),wear=.82+.35*w.r;
  vec3 nn=dot(N,E)<0.?-N:N;
  float warm=max(0.,dot(nn,lampDir())),cool=max(0.,dot(nn,windowDir()));
  c=metal*(vec3(.085)+vec3(.68,.415,.19)*warm+vec3(.24,.48,.82)*cool)*wear;
  c+=metal*studio(reflect(-E,nn),rough)*(.55+.35*rim);
  // Local z for radial piston components, radius for the central linkage.
  alpha=m>=27.5?smoothstep(.0,.30,local.z):m>26.5?smoothstep(.35,.57,length(local)):1.;
 }else if(m>20.5&&m<31.5){
  float u=clamp(localN.x,0.,1.),h=clamp(localN.y,0.,1.);
  float arch=pow(max(0.,sin(3.14159265*u)),.72);
  float sweep=.68+.32*sin(u*7.4+uTime*17.+uSeed*6.);
  float strength=clamp(uPower,0.,1.);
  vec3 low=m<21.5?vec3(.025,.20,1.8):m<22.5?vec3(.035,1.45,.12):vec3(1.7,.025,.12);
  vec3 high=m<21.5?vec3(.035,1.45,2.):m<22.5?vec3(.75,1.8,.06):vec3(1.10,.06,1.35);
  vec3 hue=mix(low,high,.45+.25*sin(u*4.1+uTime*9.));
  float root=exp(-h*4.);
  c=hue*(1.8+3.1*root)*strength;
  alpha=arch*arch*pow(1.-h,2.)*sweep*strength*localN.z;
 }else if(m>=16.&&m<31.5){
  vec3 marker=m<16.5?vec3(.025,.55,1.):m<17.5?vec3(.31,.97,.12):vec3(1.,.09,.06);
  c=marker*(.42+.75*uPower);
 }else if(m<3.5||m>13.5){
  float mm=m>31.5?floor(m+.5)-32.:(m>13.5?(mod(floor(m+.5),2.)<.5?0.:3.):m);
  bool copper=mm<.5,brass=mm>.5&&mm<1.5,black=mm>1.5&&mm<2.5;
  vec3 metal=copper?vec3(.35,.29,.225):brass?vec3(.83,.63,.36):black?vec3(.018,.028,.036):vec3(.25,.18,.12);
  float rough=copper?.49:brass?.28:black?.87:.57;
  float worn=(.43+.57*smoothstep(.12,.87,fract(uSeed*6.173+.31)))*(1.-.15*uShellTone);
  float castVariation=fract(uSeed*23.731+.17);metal*=mix(vec3(.92,.97,1.04),vec3(1.06,1.025,.94),castVariation);
  float abrasionScale=pow(.62,uShellTone);
  float fine=sin(local.x*620.*abrasionScale+sin(local.y*23.*abrasionScale+uSeed*8.)*.8);
  float scratches=pow(max(0.,fine),mix(28.,15.,uShellTone*.5))*smoothstep(.52,.85,mineralHash(floor(vec3(local.xy*38.*abrasionScale,uSeed*23.))));
  float stain=1.+(w.r-.57)*mix(1.45,3.0,worn)+.025*fine+(.125+.035*uShellTone)*scratches;
  float pits=smoothstep(.89,.995,mineralHash(floor(vec3(local.xy*121.*abrasionScale,uSeed*19.))))*smoothstep(.26,.55,length(local.xy));
  stain-=.12*pits*worn;
  float casting=pow(.5+.5*sin(local.y*95.*abrasionScale+sin(local.x*17.+uSeed*13.)*.8),18.);
  stain-=.025*casting*uShellTone;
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
  vec3 illumination=vec3(.105,.105,.115)+vec3(.68,.415,.19)*key*lampFalloff+vec3(.24,.48,.82)*fill;
  c=metal*illumination*stain+reflectance*broad*(copper?.78:brass?1.05:.56)*stain;
  float windowSheen=pow(max(0.,dot(N,normalize(E+windowDir()))),mix(29.,8.,rough));
  if(!black)c+=vec3(.25,.50,.92)*windowSheen*(.21+.29*rim);
  if(!black)c+=metal*vec3(1.42,.99,.59)*sheen*(brass?.55:.26);
  c+=vec3(.012,.065,.074)*rim*(.25+.75*fill)*(black?.20:1.);
  
  if(!black)c+=metal*scratches*(.16+.025*uShellTone)*(.28+.72*key);
  // Only a subset of faces carries the old workshop's maker marks.
  if(m>=13.5&&m<15.5&&fract(uSeed*6.173+.31)>.44){
   float side=fract(uSeed*19.7)>.5?1.:-1.;
   vec2 ink=(local.xy-vec2(side*.135,-.19))/.070;
   float turn=(fract(uSeed*27.1)-.5)*.8;
   ink=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*ink;
   float wornEdge=.22+.78*smoothstep(-.8,.4,ink.x+(fract(uSeed*5.1)-.5)*1.3);
   float erosion=smoothstep(.22,.62,w.r+.24*mineralHash(floor(vec3(local.xy*145.,uSeed*7.))));
   float mark=wornMark(ink,uSeed)*wornEdge*erosion;
   float glancing=wornMark(ink+vec2(.038,-.045),uSeed)*wornEdge*erosion;
   c*=1.-mark*.13;
   c+=metal*glancing*.042*(.3+.7*key);
  }
  if(black)c*=.36;
  // Contact occlusion follows the actual elliptical inlay and profile.
  float socketRadius=length(local.xy/vec2(.134,.225));
  float socketAO=exp(-pow((socketRadius-1.04)*8.,2.))*uInset;
  float recess=(1.-smoothstep(1.085,1.119,length(local)))*smoothstep(.75,1.01,local.z);
  float grooveAO=(1.-uInset)*exp(-pow((local.y-.014)/.026,2.))*smoothstep(.18,.05+ .22,1.-abs(local.x));
  if(m>=13.5&&m<15.5)c*=1.-clamp(socketAO*.34+grooveAO*.12,0.,.42);
  else if(m<3.5)c*=1.-clamp(socketAO*.25+recess*.10,0.,.34);
  // Secondary light is reflected by real metallic microfacets, not drawn
  // as a luminous mask across the face.
  float bounced=max(0.,dot(N,normalize(E+vec3(-.2,.35,-.65))));
  c+=vec3(.035,.42,.49)*uContactLight*(.08+.44*pow(bounced,7.)+.22*scratches)*(.28+.72*rim);
  vec3 fromCore=normalize(-p+vec3(.0001));
  float incidence=max(0.,dot(N,fromCore));
  float caustic=pow(.5+.5*sin(local.x*39.+local.y*27.+uTime*2.7+uSeed*11.),7.);
  c+=mix(vec3(.018,.28,.66),vec3(.025,.61,.29),.5+.5*sin(uTime*1.1+local.y*8.))*uInnerLight*(incidence*.37+pow(max(0.,dot(N,normalize(E+fromCore))),18.)*.56+caustic*incidence*.32);
  if(m>31.5&&uSidePower>.001){
   // Emit directly from the cast side faces; no alpha sheet, no halo
   // over the face. The metal's original microfinish remains visible.
   float a=atan(local.y,local.x);
   float band=smoothstep(.983,1.015,length(local))*(1.-smoothstep(1.088,1.116,length(local)));
   float sweep=.5+.5*sin(a*3.0-uTime*3.1+uSeed*6.283);
   float shimmer=.5+.5*sin(a*9.0+uTime*4.4+uSeed*18.);
   float facet=pow(max(0.,dot(N,normalize(E+normalize(vec3(cos(uTime*1.35+uSeed*6.),.55,sin(uTime*1.35+uSeed*6.)))))),7.);
   vec3 baseHue=mix(vec3(.015,.39,1.7),vec3(.025,1.48,.61),sweep);
   vec3 pulseTint=uAuraKind<1.5?vec3(.025,.66,1.85):uAuraKind<2.5?vec3(.30,1.60,.15):vec3(1.58,.075,.39);
   if(uAuraKind>.5)baseHue=mix(baseHue,pulseTint,.66);
   float strength=clamp(uSidePower,0.,1.35);
   c+=baseHue*band*strength*(1.55+1.85*pow(shimmer,3.)+1.5*facet);
   c+=vec3(.30,.75,.70)*band*strength*pow(shimmer,11.)*facet*.8;
  }
 }else if(m<4.5){
  // Dark machined reverse face: responds only to workshop light.
  vec3 backN=dot(N,E)<0.?-N:N;
  float warm=max(0.,dot(backN,lampDir())),cool=max(0.,dot(backN,windowDir()));
  vec3 metal=vec3(.16,.125,.092);
  float patina=.72+.48*w.r;
  c=metal*(vec3(.065)+vec3(.48,.29,.13)*warm+vec3(.18,.34,.58)*cool)*patina;
  c+=studio(reflect(-E,backN),.68)*metal*.26;
  c+=vec3(.026,.37,.45)*uContactLight*(.22+.62*max(0.,dot(backN,normalize(-p+vec3(.001)))));
  c+=mix(vec3(.025,.25,.65),vec3(.018,.72,.30),.5+.5*sin(local.x*7.+uTime*1.8))*uInnerLight*(.28+.57*max(0.,dot(backN,normalize(-p+vec3(.001)))));
// Mineral deposits cling to the reverse face in irregular clusters.
  vec2 q=local.xy+vec2(uSeed*.71,uSeed*.43);
  float field=mineralNoise(vec3(q*9.3,1.7+uSeed*3.));
  float detail=mineralNoise(vec3(q*29.7,4.2));
  float vein=1.-smoothstep(.028,.115,abs(field-.54+.10*(detail-.5)));
  float islands=smoothstep(.43,.71,field*.78+detail*.22);
  vec3 dustHue=mix(vec3(.025,.25,.65),vec3(.018,.72,.30),smoothstep(.20,.82,field));
  c+=dustHue*(.045+.14*islands+.075*vein)*(.60+.80*uInnerLight);
  vec2 dustUV=q*68.;
  vec2 cell=floor(dustUV),grainUV=fract(dustUV)-.5;
  float grainId=mineralHash(vec3(cell,uSeed*31.+4.));
  vec2 grainCentre=vec2(mineralHash(vec3(cell,13.7)),mineralHash(vec3(cell,49.2)))-.5;
  grainUV-=grainCentre*.32;
  float turn=grainId*6.2831853;
  grainUV=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*grainUV;
  float shape=max(abs(grainUV.x)*.91+abs(grainUV.y)*.45,abs(grainUV.y)*1.13);
  float radius=mix(.07,.31,pow(grainId,2.));
  float dust=(1.-smoothstep(radius*.67,radius,shape))*step(.79-islands*.54-vein*.18,grainId);
  vec2 chipUV=q*27.+vec2(5.1,9.7),chipCell=floor(chipUV),chip=fract(chipUV)-.5;
  float chipId=mineralHash(vec3(chipCell,uSeed*19.));
  float a=chipId*6.2831853;chip=mat2(cos(a),-sin(a),sin(a),cos(a))*chip;
  float chipShape=max(abs(chip.x)*.76+abs(chip.y)*.49,abs(chip.y)*1.35);
  float chipRadius=mix(.16,.33,chipId);
  float chips=(1.-smoothstep(chipRadius*.83,chipRadius,chipShape))*step(.88-islands*.11,chipId)*smoothstep(.38,.60,field);
  float facet=step(0.,chip.x*.8+chip.y)*.45+.55;
  vec3 facetN=normalize(backN+vec3(grainId-.5,.45-grainCentre.x,grainCentre.y)*.52);
  float glint=pow(max(0.,dot(facetN,normalize(E+lampDir()))),24.);
  float coldGlint=pow(max(0.,dot(facetN,normalize(E+windowDir()))),17.);
  float illumination=.29+.42*warm+.37*cool+.69*uInnerLight;
  c=mix(c,c*.54+dustHue*(illumination+.32*grainId),dust*.87);
  c=mix(c,c*.36+dustHue*facet*(.48+illumination),chips*.95);
  c+=(dust*.80+chips*1.30)*mix(dustHue,vec3(.68,.92,1.),.43)*(.52*glint+.44*coldGlint);

 }
 else if(m<5.5){c=vec3(.075,.061,.043)*(vec3(.10)+vec3(.65,.40,.19)*key+vec3(.23,.43,.70)*fill)+studio(R,.63)*vec3(.045,.038,.027);}
 else if(m<6.5){float wave=.50+.50*sin(uTime*3.1+local.y*9.+local.x*7.);vec3 light=mix(vec3(.015,.72,1.8),vec3(.07,1.9,.47),wave);c=light*(.28+3.4*uPower);}
 else if(m>12.5&&m<13.5&&uCoreArtReady>.5){c=referenceGlass(N,E,R,alpha);}
 else {
  float k=mod(floor(m+.5)-7.,3.),isCore=step(12.5,m);
  vec3 localView=normalize(localEye),surface=normalize(localN);
  if(dot(surface,localView)<0.)surface=-surface;
  vec3 inside=refract(-localView,surface,.625);
  float chord=1.5;vec3 rearN=vec3(0.,0.,-1.);
  if(isCore>.5)coreExit(local+inside*.0004,inside,chord,rearN);
  float thickness=mix(clamp((local.z-1.065)/max(.25,-inside.z),.018,.16),clamp(chord,.012,1.02),isCore);
  float approach=smoothstep(.48,.92,uPower),active=smoothstep(.92,1.35,uPower);
  float ignition=clamp((uPower-1.42)*2.1,0.,1.);
  float resonanceGain=mix(7.5,1.,isCore);
  // Optically clear regions between sparse internal mineral inclusions.
  // All fields are fixed in the glass; only its internal illumination varies.
  vec3 opticalDepth=vec3(0.),emission=vec3(0.),hueSum=vec3(0.);
  float inclusionSum=0.,artDetail=0.;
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
   float pocket=smoothstep(.60,.88,broad*.87+fine*.13);
   if(isCore<.5&&uCoreArtReady>.5){
    vec2 uv=vec2(.5+sp.x*3.75,.5-sp.y*2.15);
    uv+=vec2(.014*(broad-.5),.016*(fine-.5))+vec2(inside.x,-inside.y)*f*.072;
    if(k>1.5)uv.x=1.-uv.x;
    vec3 crystalArt=texture2D(uCoreArt,clamp(uv,.035,.965)).rgb;
    float textureLum=dot(crystalArt,vec3(.2126,.7152,.0722));
    pocket=mix(pocket,(1.-smoothstep(.08,.47,textureLum)),.26);
    artDetail+=textureLum*.2;
   }
   float plane=dot(q,vec3(1.3,-1.7,.85))+.28*(fine-.5);
   float split=abs(plane-.20);
   float sheet=exp(-split*split*150.)*smoothstep(.35,.68,broad);
   float second=abs(dot(q,vec3(-.72,.92,1.31))+.32*(broad-.5)+.37);
   float vein=exp(-second*second*245.)*smoothstep(.41,.70,fine);
   float wave=.74+.26*sin(uTime*2.4+q.y*2.5+q.z*3.1);
   float colourVibration=.88+.12*sin(uTime*7.4+q.x*4.+q.z*3.);
   vec3 pigment=hue;
   vec3 absorb=(vec3(1.)-pigment)*mix(1.05,1.92,isCore)+vec3(.025)+pocket*1.85;
   float path=mix(clamp(thickness/.10,.20,1.5),clamp(thickness/.65,.025,1.6),isCore)*.2;
   vec3 through=exp(-opticalDepth);
   float glint=pow(abs(dot(inside,normalize(vec3(.74,-.45,.51)))),4.);
   float internalLight=(.025+.075*fine+(1.-isCore)*.22*approach+active*resonanceGain*(.23+.46*wave*colourVibration+.27*ignition))*(1.-.93*pocket);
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
  vec3 transmitted=(vec3(.085,.12,.17)+env*1.38)*through*filter;
  vec3 reflected=bounce*filter*(.20+1.05*internalFresnel)*(1.-.72*pockets);
  float gloss=pow(max(0.,dot(N,normalize(E+lampDir()))),88.);
  float coldGloss=pow(max(0.,dot(N,normalize(E+windowDir()))),76.);
  vec3 surfaceReflection=glassEnvironment(R,.038)*fresnel*1.13+vec3(.94,.97,1.)*gloss*1.48+vec3(.32,.68,.94)*coldGloss*.89;
  c=transmitted+reflected+emission*(.83+.65*active)+surfaceReflection;
  if(isCore<.5&&uCoreArtReady>.5){float detail=smoothstep(.16,.76,artDetail);c=mix(c,c*(.70+.48*detail),.45);c+=hue*pow(detail,3.)*(.20+.14*active);}
  if(isCore<.5)c+=hue*.30*approach*(1.-.72*pockets);
  if(isCore>.5){
   float sheetA=cleavage(local,inside,thickness,normalize(vec3(.65,-.48,.57)),-.045,.39);
   float sheetB=cleavage(local,inside,thickness,normalize(vec3(-.37,.78,.51)),.095,.32);
   float sheetC=cleavage(local,inside,thickness,normalize(vec3(.24,.35,-.91)),-.12,.26);
   float flow=.67+.33*sin(uTime*1.8+local.y*6.+local.x*4.+thickness*4.+uCoreTremor*.45*sin(uTime*43.+thickness*24.));
   vec3 caustic=mix(vec3(.025,1.35,.72),vec3(.025,.56,1.72),smoothstep(-.25,.25,local.x));
   // Coloured light sheets brighten along the interior rather than changing
   // the material's optical density or opacity.
   c+=caustic*(sheetA*.57+sheetB*.39+sheetC*.27)*(.5+.65*flow)*through;
   c+=hue*pow(max(0.,1.-pockets),3.)*(.035+.16*flow+.85*smoothstep(1.25,4.0,uPower));
   c+=glassEnvironment(normalize(uView*uModel*normalize(redirected+vec3(.017,-.010,.018))),.02)*filter*through*.16;
  }else if(active>.5){
   // Continuous colour resonance in a seated inlay, no floating glow mask.
   float pulse=.80+.20*sin(uTime*3.2+local.y*8.+local.x*5.);
   c+=hue*resonanceGain*(.22+.43*pulse+.26*ignition)*(1.-.75*pockets);
   float focus=clamp((uPower-1.55)/1.20,0.,1.);
   c+=hue*(1.35+2.05*pulse)*focus*(1.-.85*pockets);
  }
  float transmission=dot(through,vec3(.2126,.7152,.0722));
  // Stable alpha: time and power are absent. Core is optically dense at
  // its boundary while its internal transmitted/reflected light remains live.
  alpha=isCore>.5?clamp(.89+(1.-transmission)*.08+fresnel*.03,.89,.995):
    clamp(.46+(1.-transmission)*.31+pockets*.15+fresnel*.17,.46,.96);
 }
 // Painted crystal reference: deep saturated base, distinct facets,
 // sharp internal white/cyan fracture highlights and luminous center.
 // All pattern coordinates are object-local, not screen-projected.
 if(m>=9.5&&m<12.5){
  float coreFlag=step(12.5,m);
  float gemType=clamp(floor(m+.5)-10.,0.,2.);
  vec3 q=mix(vec3(local.xy*5.5,(local.z-1.11)*12.),local*2.15,coreFlag);
  vec3 fn=normalize(localN);
  float facetId=mineralHash(floor(fn*19.+.5));
  float gradient=smoothstep(-.92,.88,q.y+.22*q.x);
  vec3 low=gemType<.5?vec3(.045,.018,.32):gemType<1.5?vec3(.015,.20,.045):vec3(.21,.018,.25);
  vec3 high=gemType<.5?vec3(.05,.70,1.15):gemType<1.5?vec3(.43,.91,.12):vec3(1.05,.11,.24);
  if(coreFlag>.5){
   low=mix(vec3(.015,.19,.09),vec3(.025,.055,.32),smoothstep(-.5,.5,q.x));
   high=mix(vec3(.08,1.05,.48),vec3(.035,.65,1.25),smoothstep(-.5,.5,q.x));
  }
  vec3 palette=mix(low,high,gradient);
  float faceTone=.48+.89*facetId;
  float heart=exp(-2.2*dot(q.xy,q.xy));
  float lineA=abs(dot(q,vec3(.77,-.44,.63))-.12);
  float lineB=abs(dot(q,vec3(-.69,.55,.72))+.19);
  float angularA=(1.-smoothstep(.012,.036,lineA))*smoothstep(-.60,.05,q.y);
  float angularB=(1.-smoothstep(.009,.027,lineB))*(1.-smoothstep(.1,.68,q.y));
  float glint=max(angularA,angularB)*(.40+.60*facetId);
  float activation=coreFlag>.5?.72:smoothstep(.45,1.35,uPower);
  c=c*(.78+.22*faceTone)+palette*faceTone*(.18+.36*heart)*( .45+.55*activation);
  c+=mix(high,vec3(.87,.96,1.),.72)*glint*(.16+.48*activation);
  c+=high*heart*activation*(.22+.12*sin(uTime*1.9+q.y*2.));
  // A moving internal source lights separate actual cut faces at
  // different moments, giving a glass-like travelling facet sparkle.
  float charge=smoothstep(1.05,1.85,uPower);
  float sweepTime=uTime*2.1+uSeed*6.283;
  vec3 magicDir=normalize(vec3(cos(sweepTime),sin(sweepTime*.73),.52+.28*sin(sweepTime*1.17)));
  float facetBeam=pow(max(0.,dot(fn,magicDir)),6.);
  float secondary=pow(max(0.,dot(fn,normalize(vec3(-magicDir.y,magicDir.x,.62)))),12.);
  float facetPulse=.45+.55*pow(.5+.5*sin(uTime*4.6+facetId*31.4),3.);
  vec3 gleam=mix(high,vec3(.85,.96,1.),.38);
  c+=charge*(high*(.65+1.70*facetBeam)+gleam*(1.10*facetBeam+1.55*secondary)*facetPulse)*( .55+.45*heart);
  c+=gleam*glint*charge*(.48+1.05*facetPulse);
  // Thin colour-separated reflections from the real cut facets, with a
  // sharp light streak instead of uniform milky emission.
  float spectral=pow(max(0.,dot(fn,normalize(magicDir+vec3(.025,-.03,.10)))),23.);
  float clarity=pow(max(0.,dot(fn,normalize(vec3(-magicDir.y,magicDir.x,.8)))),16.);
  vec3 clearHighlight=mix(gleam,vec3(.88,.97,1.),.43);
  c+=clearHighlight*(.17+.95*charge)*spectral+high*clarity*(.28+.55*charge);
  float splitRay=pow(max(0.,dot(fn,normalize(magicDir+vec3(-.06,.02,.08)))),30.);
  c+=mix(high,vec3(.15,.83,1.),.38)*splitRay*(.12+.48*charge);
  c*=.93+.07*smoothstep(.01,.08,length(local.xy));
 }
 vec3 colour=pow(max(c,vec3(0.))/(1.+max(c,vec3(0.))),vec3(.50));
 if(m>=9.5&&m<12.5&&uPower>1.0){float peak=max(c.r,max(c.g,c.b));vec3 chromatic=pow(max(vec3(0.),c)/(1.+peak),vec3(.50));colour=mix(colour,chromatic,.69*smoothstep(1.,1.42,uPower));}
 if(m>=9.5&&m<13.5){float luminance=dot(colour,vec3(.2126,.7152,.0722));colour=clamp(mix(vec3(luminance),colour,1.14),0.,1.);}
 if(uCavity>.001){vec3 a=uAperture.xyz;float cone=smoothstep(.55,.995,dot(normalize(p+vec3(.00001)),a));float trans=.018+cone*exp(-2.8*length(p-a*1.08))*(.12+.82*uAperture.w);colour=mix(vec3(.003,.006,.008),colour,mix(1.,trans,uCavity));colour+=vec3(.009,.009,.010)*cone*uCavity*uAperture.w*exp(-3.3*length(p-a*1.08));}
 float fog=clamp(uMist*(.74+.26*smoothstep(-1.5,1.5,-p.z)),0.,1.);
 colour=mix(colour,vec3(.195,.218,.221),fog*.76);
 alpha*=1.-fog*.20;
 colour=mix(colour,mix(vec3(dot(colour,vec3(.2126,.7152,.0722))),colour,.76)*.68,uRearShade);
 gl_FragColor=vec4(colour,alpha*uAlpha*frontVisibility);
}`;
function compile(type,src){let sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}const program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,VS));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,FS));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
const A={},U={};['aP','aN','aM'].forEach(k=>A[k]=gl.getAttribLocation(program,k));['uView','uModel','uOffset','uSize','uCenter','uScale','uWear','uCoreArt','uCoreArtReady','uSeed','uTime','uPower','uAlpha','uCavity','uAperture','uMist','uFrontFade','uAuraKind','uSidePower','uCoreTremor','uContactLight','uInnerLight','uShellTone','uInset','uRearShade','uFadePass','uMaskExtent'].forEach(k=>U[k]=gl.getUniformLocation(program,k));
const T=Math.PI*2,I=[1,0,0,0,1,0,0,0,1],Z=[0,0,0],v=(x,y,z)=>[x,y,z],add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,n)=>a.map(x=>x*n),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>v(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]),unit=a=>mul(a,1/(Math.hypot(...a)||1)),mix=(a,b,f)=>add(mul(a,1-f),mul(b,f)),clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
function bake(){const N=512,L=N*N,tone=new Float32Array(L);const grain=atob('YmiAMnpEUJhKPoBQdHRWMsh6DqR6AAI4mKo4CHRKpJhQvD6Abj6Aekp0UJKAaCDImA62hiAIFIbsbgh0XIzgRKRoephQXIBEmFCYklZcjLYmmLwmLABu/qpESmiM/ow4mICeelxcRJJiesI4nmiGMozmOEoAFOD+YiaAUPLaJmikYoZ6PjiSXHS2aKSkJmhc/0p6FACq8qQsVj62+EQ+nm5iej4OkpJiwoZ08hQ4sOCwXHoAPv/mRCBQgPiGFICMdJ5KAFywVtSqaOBKCMLC4FC2CADa/qoIaD7U4BQ+qmKwnhQIznSkmKS8eg6YtryMqmIAaP//Sjhihv5oGoCSaM5WAKqeeqRo2pIsevhc4HS8AAj+/84aaFDm2hQ4tmiqpABW1IBodPKqDnrmhryqnlAAhv//OCBQhv5iAoCYgOYaGtqqSlza5j4atraG4HS2AA7y/pgAUGLO1Ag4tmLItgiq5oAmvPhEJoyqULxWwiAAnrzaGj6YdPh0AJKAmOBuhvK2Dp7sXBp6noZ0enR6ADi8tno4koy85kQstnrOmIDa4CZW7JIIYrxWqoxEtgAA5nTURIykev6qAJKMtqposNRcGtS8FFaqjJK2dIBuAIywvJ5Wnm7C8j4gtpi8YpikkhS2+GgsnrCAyM5iqggy5oD4VpKSdPKwAIC2pG50tpIySuC2MnSqdLbgpGKMANrCkqpisGi2/zgyvMJoSryGpCaqwko+toaA4OBKjAgC8oC2kpKSgP+kAJ7UhjKYtoy2jMiMJpJ0gLbstg7sALy2Vsh0yFzC/xoyzs5KYtR6sJK8tm5igICqzvI4kp4A/5iktqp6bviSAKTUmFa2nqS8VrCAjGJ0zqryyAD/AHTajOySkj6q5hpizsJimLCAvJhEkoxWXLCGyPg+aKoA/4yYsHQ4evh0GrzOknS2Ypi2blyYaDh6sIDUqgD+AHT/brY+VmLa7CZuyKqGnpJ6qqp6mIw+aIx6pM4gStQA/7CkmBSAjP9oILywkrZ0sIyqnoy8aFBimHS8qgD4AET/gLZEVqrsyAJiwozIjIa2gMKGhsIgYlCSmOBKYv8A+PiGhiyqvP9KDrCApMJWwpKYsGiSsAA+enTUyBr+PgD/nqo+aNTyvBR0qnrIaGLCXLaASrCYGm56ev96RP8Anv96qhSw1PJKILaAsLA4npJ0tlxWwoaMkkrg/xryngD/zp4+YuDOqghipIbOVlC8Vp6MRICwaKpubv+qIP8ARP90gAjCtuZEIKR0vJgmeoxopGJQqoCGbiyq/wC8mAD/wnQyaJK2vABWmHrIRCaSOJKSMpJ0gIw4FNSGAP8AAv9EbiB6es4+AIB6vJgOSmI4mFBEgHSGOA==');let seed=7911;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};for(let y=0;y<N;y++)for(let x=0;x<N;x++){let gx=(x+Math.floor(y*.39))%64,gy=y%64;gx=gx>31?63-gx:gx;gy=gy>31?63-gy:gy;let detail=(grain.charCodeAt(gy*32+gx)-128)/255;tone[y*N+x]=.57+(rand()-.5)*.03+detail*.18+Math.sin(y*.82+Math.sin(x*.035)*.6)*.014};function stamp(x,y,r,z){let k=Math.ceil(r);for(let a=-k;a<=k;a++)for(let b=-k;b<=k;b++){let q=(a*a+b*b)/(r*r);if(q<1)tone[((Math.round(y)+b+N)%N)*N+(Math.round(x)+a+N)%N]+=z*(1-q)*(1-q)}}for(let k=0;k<110;k++){let x=rand()*N,y=rand()*N,l=5+rand()*65,a=(rand()-.5)*1.3;for(let j=0;j<l;j++){let f=Math.sin(Math.PI*j/l);stamp(x+Math.cos(a)*j,y+Math.sin(a)*j,1.3,-.26*f);stamp(x+Math.cos(a)*j,y+Math.sin(a)*j+1.5,1.0,.15*f)}}for(let k=0;k<25;k++){let x=rand()*N,y=rand()*N,r=3+rand()*10;stamp(x,y,r,-.14);stamp(x-r*.4,y-r*.4,r*.5,.17)}for(let k=0;k<34;k++){let x=rand()*N,y=rand()*N,r=6+rand()*19;stamp(x,y,r,-.035-rand()*.035);stamp(x-r*.28,y-r*.18,r*.53,.045)}let bytes=new Uint8Array(L*4);for(let i=0;i<L;i++){bytes[i*4]=Math.round(clamp(tone[i])*255);let x=i%N,y=Math.floor(i/N),dx=tone[y*N+(x+1)%N]-tone[y*N+(x+N-1)%N],dy=tone[((y+1)%N)*N+x]-tone[((y+N-1)%N)*N+x];bytes[i*4+1]=Math.round(clamp(.5-dx*1.6)*255);bytes[i*4+2]=Math.round(clamp(.5-dy*1.6)*255);bytes[i*4+3]=Math.round(clamp(.7+(tone[i]-.57)*.8)*255)}let t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,bytes);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);gl.generateMipmap(gl.TEXTURE_2D);return t}const tex=bake();gl.uniform1i(U.uWear,0);
// Load the embedded reference-derived texture independently of the metal atlas.
const coreArtTex=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,coreArtTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,24,30,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.uniform1i(U.uCoreArt,1);gl.uniform1f(U.uCoreArtReady,0);gl.activeTexture(gl.TEXTURE0);
let artReady=false;const artImage=document.createElement('img');artImage.onload=()=>{try{gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,coreArtTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,artImage);artReady=true;}finally{gl.activeTexture(gl.TEXTURE0)}};artImage.src='data:image/webp;base64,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';
let coreBasis=null,coreStart=0,coreSlots=null;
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
   return mul(unit(v(x,y,1)),h)})
 }
 const rows=angles.map(row);for(let i=0;i<rows.length;i++){let p=rows[i],q=rows[(i+1)%rows.length];for(let j=0;j<p.length-1;j++){
  let a=p[j],d=p[j+1],e=q[j+1],f=q[j],mat=j===0?3:j===1?1:m;
  // Inner cut wall needs a real bevel normal, broad plate gets radial normals.
  b.quad(a,d,e,f,mat,j<2?undefined:[unit(a),unit(d),unit(e),unit(f)])
 }}
}
function plate(c,kind,fixed){let b=builder(),m=fixed?3:0;
 profile(b,c,[
  [.003,.952,4],[.003,.986,2],[.018,1.022,m],
  [.021,1.030,1], // lower rounded lip
  [.024,1.034,37], // lower recessed wall
  [.056,1.040,36], // unlit channel floor
  [.063,1.058,37], // upper recessed wall
  [.032,1.066,1], // upper lip
  [.035,1.073,3],[.044,1.093,1],[.060,1.112,1],
  [.076,1.126,1],[.090,1.126,3],[.105,1.126,m]
 ]);
 if(kind)inlayFace(b,c,14);else castFace(b,c,fixed?15:14);face(b,c,.003,.952,4);
 // The entire face is one uninterrupted cast piece. Only its centre is recessed.
 for(let i=0;i<c.length;i+=Math.max(1,Math.floor(c.length/3))){let q=c[i],a=Math.atan2(q[1],q[0]),r=Math.acos(q[2]);pin(b,a,r*.73,1.126)}

 return b.finish()}
function socket(c){let b=builder();profile(b,c,[[.005,1.040,1],[.022,1.044,1],[.044,1.023,2],[.067,.988,4],[.098,.912,4],[.145,.765,4]]);rail(b,c,.050,1.020,.0035,5);rail(b,c,.19,.873,.003,3);return b.finish()}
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
    builder3.quad(p.p,q.p,r.p,s.p,40,[p.uv,q.uv,r.uv,s.uv])
   }
  }
  curtains.push({mesh:builder3.finish(),seed});index++;
 }
 curtainCache.set(slots,curtains);return curtains
}
function goal(c,k){let b=builder();rail(b,c,.047,1.119,.0055,1);rail(b,c,.068,1.120,.0032,15+k);return b.finish()}
function jewel(k){
 let b=builder(),glass=builder(),gm=9+k;
 const N=8,angle=Math.PI/8,q=(a,r,z)=>v(Math.cos(a)*r*.76,Math.sin(a)*r*1.28,z);
 const pr=[[.176,1.066,3],[.173,1.098,3],[.166,1.112,1],[.153,1.120,1],[.145,1.118,3],[.138,1.108,2],[.126,1.079,2]];
 for(let i=0;i<N;i++){
  let a=i*T/N+angle,d=(i+1)*T/N+angle;
  for(let j=0;j<pr.length-1;j++){let p=pr[j],r=pr[j+1];b.quad(q(a,p[0],p[1]),q(d,p[0],p[1]),q(d,r[0],r[1]),q(a,r[0],r[1]),p[2])}
  b.tri(q(a,.126,1.079),q(d,.126,1.079),v(0,0,1.079),2,[v(0,0,1),v(0,0,1),v(0,0,1)]);
  // Precisely joined crown facets. Small variation is cut into the
  // girdle only; the central table remains genuinely planar.
  let edge=j=>.0008*Math.sin((j%N)*2.7+k*.9);
  let girdle=j=>q(j*T/N+angle,.134,1.111+edge(j));
  let star=j=>q((j+.5)*T/N+angle,.106,1.130);
  let table=j=>q(j*T/N+angle,.071,1.140);
  let A=girdle(i),D=girdle(i+1),B=table(i),C=table(i+1),J=star(i);
  let L=q(a,.114,1.087),R=q(d,.114,1.087);
  glass.quad(L,R,D,A,gm);
  glass.tri(A,D,J,gm);
  glass.tri(A,J,B,gm);
  glass.tri(J,D,C,gm);
  glass.tri(B,J,C,gm);
  glass.tri(B,C,v(0,0,1.140),gm,[v(0,0,1),v(0,0,1),v(0,0,1)]);
 }
 // Small flush gold claws, with no large raised tabs.
 for(let i=0;i<4;i++){let a=i*T/4+Math.PI/4;b.tube([q(a,.167,1.108),q(a,.147,1.120),q(a,.128,1.123)],.0037,1)}
 return {metal:b.finish(),glass:glass.finish()}
}
const gems=[null,jewel(1),jewel(2),jewel(3)];
let cache=new Map();function meshes(ss){let key=ss[0].shape||ss.length;if(!cache.has(key)){let c=contour(ss[0].corners);cache.set(key,{plates:[plate(c,0,false),plate(c,1,false),plate(c,2,false),plate(c,3,false),plate(c,0,true)],socket:socket(c),goals:[null,goal(c,1),goal(c,2),goal(c,3)]})}return cache.get(key)}

// A soft light ribbon lies only along the actual cast side bevel.
 const perimeterAuras=new WeakMap();
 function perimeterAura(ss){
  if(perimeterAuras.has(ss))return perimeterAuras.get(ss);
  let b=builder(),c=contour(ss[0].corners),N=c.length;
  // Same profile coordinates as the metal wall, ending below its top bevel.
  const side=[[.003,.986],[.018,1.022],[.032,1.067],[.044,1.093],[.060,1.112]];
  function sample(i,j){
   let u=i/N,h=j/(side.length-1),q=c[i%N],p=side[j];
   return {p:radial(q,Math.max(0,p[0]-.003),p[1]+.002),uv:v(u,h,.48)};
  }
  for(let i=0;i<N;i++)for(let j=0;j<side.length-1;j++){
   let p=sample(i,j),q=sample(i+1,j),r=sample(i+1,j+1),s=sample(i,j+1);
   b.quad(p.p,q.p,r.p,s.p,31,[p.uv,q.uv,r.uv,s.uv]);
  }
  let m=b.finish();perimeterAuras.set(ss,m);return m;
 }
 const supportCache=new WeakMap();
function supportFrame(slots,fixed){
 if(supportCache.has(slots))return supportCache.get(slots);
 const whole=builder(),parts=[];
 const world=(m,p)=>unit(v(m[0]*p[0]+m[3]*p[1]+m[6]*p[2],m[1]*p[0]+m[4]*p[1]+m[7]*p[2],m[2]*p[0]+m[5]*p[1]+m[8]*p[2]));
 for(let index=0;index<slots.length;index++){
  let slot=slots[index];const piece=builder(),c=slot.corners.map(p=>world(slot.matrix,p)),n=slot.normal;
  const tube=(p,r,m)=>{whole.tube(p,r,m);piece.tube(p,r,m)};
  const quad=(p,q,r,t,m)=>{whole.quad(p,q,r,t,m);piece.quad(p,q,r,t,m)};
  for(let i=0;i<c.length;i++){
   let a=c[i],d=c[(i+1)%c.length];
   // A narrow cast bearing edge, without cross-braces or hinges.
   let lip=[],track=[];
   for(let j=0;j<=7;j++){
    let p=unit(mix(a,d,j/7));
    lip.push(mul(unit(mix(p,n,.010)),1.126));
    track.push(mul(unit(mix(p,n,.045)),.928));
   }
   tube(track,.009,3);
   tube(lip,.007,1);
  }
  parts.push(piece.finish());
 }
 let result={whole:whole.finish(),parts};supportCache.set(slots,result);return result
}
// Coaxial telescopic actuator: body stays at the interior hub, shaft slides
// along the fixed plate's outward normal, and the head seats on its center.
function pistonMeshes(){
 const body=builder(),rod=builder(),head=builder();
 function cylinder(b,z0,z1,r0,r1,mat,cap=false){
  const count=16;
  for(let i=0;i<count;i++){
   let a=T*i/count,d=T*(i+1)/count,P=(t,r,z)=>v(Math.cos(t)*r,Math.sin(t)*r,z);
   b.quad(P(a,r0,z0),P(d,r0,z0),P(d,r1,z1),P(a,r1,z1),mat);
   if(cap){b.tri(P(a,r1,z1),P(d,r1,z1),v(0,0,z1),mat)}
  }
 }
 cylinder(body,.42,.71,.041,.045,24);
 cylinder(body,.71,.82,.045,.045,24);
 cylinder(body,.72,.752,.049,.049,26);
 cylinder(body,.79,.825,.050,.042,26);
 cylinder(rod,.50,1.165,.026,.026,25);
 cylinder(rod,1.145,1.176,.038,.038,26);
 cylinder(head,1.115,1.144,.058,.058,24);
 cylinder(head,1.144,1.160,.054,.044,26);
 cylinder(head,1.160,1.192,.031,.031,25,true);
 cylinder(head,1.187,1.201,.036,.031,26,true);
 return {body:body.finish(),rod:rod.finish(),head:head.finish()}
}
const pistons=pistonMeshes(),linkCache=new WeakMap();
function linearSupport(radius,material){
 let b=builder();
 for(let i=0;i<12;i++){
  let a=T*i/12,d=T*(i+1)/12,P=(x,z)=>v(radius*Math.cos(x),radius*Math.sin(x),z);
  b.quad(P(a,0),P(d,0),P(d,1),P(a,1),material);
 }
 return b.finish()
}
const ramShaft=linearSupport(.010,25),ramMid=linearSupport(.014,24),ramBase=linearSupport(.019,24),ramCollar=linearSupport(.023,26),ramMount=linearSupport(.012,3);
const resonanceTip=linearSupport(.021,6),calibrationGuide=linearSupport(.006,6),contactBridge=linearSupport(.0032,38);
const seamLinks=new WeakMap();
function perimeterLinks(ss){
 if(seamLinks.has(ss))return seamLinks.get(ss);
 const edges=new Map(),key=p=>p.map(x=>Math.round(x*1e5)).join(',');
 for(let i=0;i<ss.length;i++){
  let m=ss[i].matrix,c=ss[i].corners.map(p=>unit(v(m[0]*p[0]+m[3]*p[1]+m[6]*p[2],m[1]*p[0]+m[4]*p[1]+m[7]*p[2],m[2]*p[0]+m[5]*p[1]+m[8]*p[2])));
  for(let j=0;j<c.length;j++){
   let a=c[j],b=c[(j+1)%c.length],k=[key(a),key(b)].sort().join('|');
   if(edges.has(k)){let e=edges.get(k);e.b=i}else edges.set(k,{a:i,b:-1,n:unit(mix(a,b,.5)),from:a,to:b});
  }
 }
 let out=[...edges.values()].filter(e=>e.b>=0);seamLinks.set(ss,out);return out
}
// Tangential stretching opens the perimeter of just the empty guide
// without changing the size or shape of the physical incoming tile.
function apertureMatrix(n,f,scale){
 return [0,1,2].flatMap(j=>[0,1,2].map(i=>scale*((i===j?f:0)+(1-f)*n[i]*n[j])));
}
function aperturePoint(p,n,f){return add(mul(p,f),mul(n,dot(p,n)*(1-f)))}

function ballMesh(r,mat){
 let b=builder();
 for(let i=0;i<8;i++)for(let j=0;j<12;j++){
  let p=(a,t)=>v(r*Math.sin(t)*Math.cos(a),r*Math.sin(t)*Math.sin(a),r*Math.cos(t));
  let a=j*T/12,d=(j+1)*T/12,t=i*Math.PI/8,u=(i+1)*Math.PI/8;
  let ps=[p(a,t),p(d,t),p(d,u),p(a,u)];b.quad(...ps,mat,ps.map(unit));
 }return b.finish()
}
const ballJoint=ballMesh(.034,1),jointHousing=ballMesh(.044,3);
const reserveCache=new WeakMap();
// The cassette tracks the two spherical arcs through the last conductor.
function reserveRails(ss,route){
 let cache=reserveCache.get(ss);if(!cache){cache=new Map();reserveCache.set(ss,cache)}
 let key=[route.source,route.crystal,route.hole].join(':');if(cache.has(key))return cache.get(key);
 let b=builder();
 for(let side of [-1,1]){
  let path=[];
  for(let leg of route.legs)for(let j=0;j<=12;j++){
   let n=rotateVector(leg.sourceMatrix.slice(6,9),leg.axis,leg.angle*j/12);
   path.push(mul(unit(add(n,mul(leg.axis,.095*side))),.811));
  }
  b.tube(path,.008,3);b.tube(path.map(p=>mul(p,1.006)),.003,1);
 }
 let mesh=b.finish();cache.set(key,mesh);return mesh
}
function rotateVector(p,n,a){let c=Math.cos(a),s=Math.sin(a);return add(add(mul(p,c),mul(cross(n,p),s)),mul(n,dot(n,p)*(1-c)))}
function reservePose(route,f){
 let p=clamp(f),slide=1-Math.pow(1-ease(p),1.45),rise=ease(clamp((p-.50)/.50)),leg=route.legs[0];
 let n=rotateVector(leg.sourceMatrix.slice(6,9),leg.axis,leg.angle*slide);
 let mat=[0,3,6].flatMap(j=>rotateVector(leg.sourceMatrix.slice(j,j+3),leg.axis,leg.angle*slide));
 mat=[0,3,6].flatMap(j=>rotateVector(mat.slice(j,j+3),n,leg.twist*slide));
 if(p>=1){mat=route.endMatrix.slice();n=mat.slice(6,9)}
 return {matrix:mat,normal:n,slot:route.hole,id:99,kind:0,fixed:false,lift:-.235*(1-rise),extra:Z,reserve:true,sliding:p<1,reserveProgress:p,reserveRise:rise}
}
function linkMatrix(a,b,scale){
 let z=sub(b,a),n=unit(z),x=unit(cross(Math.abs(n[1])>.9?v(1,0,0):v(0,1,0),n)),y=unit(cross(n,x));
 return [...mul(x,scale),...mul(y,scale),...z];
}
// Bearing on the real seam telescope joining two outer guide sectors.
function enclosingBearing(slot,parent){
 const e=slot.outerBearing;if(!e||!parent)return null;
 let na=parent.slots[e.a].normal,nb=parent.slots[e.b].normal;
 let A=mul(unit(mix(e.n,na,.040)),.928),B=mul(unit(mix(e.n,nb,.040)),.928);
 let aperture=parent.mechanical?.aperture??1,hole=parent.mechanical?.hole??-1;
 if(e.a===hole)A=aperturePoint(A,na,aperture);
 if(e.b===hole)B=aperturePoint(B,nb,aperture);
 let travel=parent.travel||0;
 return mul(mix(add(A,mul(na,travel)),add(B,mul(nb,travel)),.5),parent.scale)
}
function cradleMesh(){
 const b=builder(),ring=[],back=[],arms=[[0.0627905,-0.9980267,0.045,0.4341081],[0.9958976,0.0904876,0.0722677,0.4055144],[-0.0126018,0.9999206,0.0326094,0.4265018],[-0.9920882,-0.1255426,0.0233626,0.429338]];
 for(let i=0;i<=48;i++){let a=T*i/48;ring.push(v(.432*Math.cos(a),.432*Math.sin(a),-.235));back.push(v(.305*Math.cos(a),.305*Math.sin(a),-.382))}
 b.tube(ring,.020,3);b.tube(ring.map(p=>v(p[0]*1.018,p[1]*1.018,p[2]+.012)),.007,1);
 b.tube(back,.022,3);b.tube(back.map(p=>v(p[0],p[1],p[2]-.009)),.008,1);
 // Rear bearing collar and four restrained mechanical arms, sized to
 // touch the actual cut stone rather than float outside its silhouette.
 for(let [c,s,z,r] of arms){
  let P=(rr,zz)=>v(rr*c,rr*s,zz),outer=Math.max(.444,r+.050);
  let arm=[P(.305,-.382),P(.432,-.235),P(outer,-.12),P(outer,z-.044),P(r-.005,z)];
  b.tube(arm,.021,3);b.tube(arm.slice(2),.010,1);
  b.tube([P(r+.018,z-.015),P(r-.010,z+.009)],.023,1);
  b.tube([P(.432,-.235),P(.61,-.36),P(.745,-.36)],.022,3);
  b.tube([P(.56,-.334),P(.65,-.362)],.028,3);
  b.tube([P(.713,-.36),P(.755,-.36)],.031,1);
 }
 return b.finish()
}
const cradle=cradleMesh();

// A single massive crystal, cut by supporting planes. Every face is planar,
// every edge is shared by exactly two faces, and all corners are welded.
// Simplified closed core: 16 retained original vertices, 28 broad facets.
// Irregular, coherent 28-facet cut; identical optical exit planes.
function coreMesh(){const b=builder(),points=[[0.1246773,0.4796165,0],[0.1824866,0.3533001,0.2519871],[-0.3653228,0.3754346,-0.0770722],[-0.10111,0.2473384,0.3479934],[-0.2266657,0.2573414,-0.3430087],[0.1833433,0.1612966,-0.4522402],[0.4621312,0.0494801,-0.1348507],[-0.0598411,-0.0164064,-0.4579322],[0.3917957,-0.0698496,0.2878056],[-0.4627085,-0.0797469,-0.016602],[0.3333287,-0.1334998,-0.3172481],[-0.0113068,-0.1514618,0.4516978],[-0.3499831,-0.250802,0.203613],[-0.3435517,-0.3517442,-0.1045549],[-0.0411453,-0.4332991,-0.2057872],[0.1088495,-0.4608245,0.047813]];const faces=[[0,3,1,-0.1639367,0.8662948,0.4718666],[0,1,6,0.7986339,0.5910965,0.113088],[0,2,3,-0.2514185,0.8723974,0.4191795],[0,4,2,-0.1166067,0.8837324,-0.4532327],[0,5,4,0.0396665,0.8195122,-0.5716873],[0,6,5,0.6734464,0.6427936,-0.3650839],[1,3,11,0.2079939,0.2897727,0.9342218],[1,8,6,0.854371,0.4452876,0.2678977],[1,11,8,0.3241231,0.2378318,0.9156311],[2,9,3,-0.789051,0.2437313,0.5639092],[2,4,9,-0.8582944,0.1172629,-0.49958],[3,9,12,-0.7852372,0.2251229,0.5768208],[3,12,11,-0.6028946,0.0708838,0.7946657],[4,5,7,-0.1845477,0.2827016,-0.9412874],[4,7,13,-0.7047421,-0.1372606,-0.696059],[4,13,9,-0.7453367,-0.1141196,-0.6568485],[5,6,10,0.7644819,0.0971264,-0.6372863],[5,10,7,0.2408919,-0.3000933,-0.9229925],[6,8,10,0.8272191,-0.5614918,-0.0208675],[7,10,14,0.1528382,-0.5064174,-0.8486353],[7,14,13,-0.3926159,-0.4887966,-0.7790576],[8,15,10,0.8151599,-0.5789605,-0.0178645],[8,11,15,0.391902,-0.6703807,0.6300814],[9,13,12,-0.8938731,-0.4312317,0.1225975],[10,15,14,0.5052592,-0.7734252,-0.3827879],[11,12,15,-0.1772119,-0.806053,0.5646897],[12,13,15,-0.3153895,-0.9037431,0.2894442],[13,14,15,-0.2472865,-0.9680666,0.0411879]];for(let f of faces){let n=f.slice(3);b.tri(points[f[0]],points[f[1]],points[f[2]],13,[n,n,n])}return b.finish()}const core=coreMesh();
let last=null;function draw(m,mat=I,o=Z,power=0,alpha=1,seed=0,cavity=0){if(last!==m.buf){last=m.buf;gl.bindBuffer(gl.ARRAY_BUFFER,m.buf);gl.vertexAttribPointer(A.aP,3,gl.FLOAT,false,28,0);gl.vertexAttribPointer(A.aN,3,gl.FLOAT,false,28,12);gl.vertexAttribPointer(A.aM,1,gl.FLOAT,false,28,24);Object.values(A).forEach(i=>gl.enableVertexAttribArray(i))}gl.uniformMatrix3fv(U.uModel,false,mat);gl.uniform3fv(U.uOffset,o);gl.uniform1f(U.uPower,power);gl.uniform1f(U.uAlpha,alpha);gl.uniform1f(U.uSeed,seed);gl.uniform1f(U.uCavity,cavity);gl.drawArrays(gl.TRIANGLES,0,m.n)}
let focusTarget=null,focusProgram=null,focusDisabled=false;
function releaseFocus(){
 if(!focusTarget)return;
 gl.deleteTexture(focusTarget.texture);gl.deleteRenderbuffer(focusTarget.depth);gl.deleteFramebuffer(focusTarget.fbo);focusTarget=null
}
function prepareFocus(w,h){
 if(focusDisabled)return null;
 try{
  if(!focusProgram){
   let program=gl.createProgram();
   gl.attachShader(program,compile(gl.VERTEX_SHADER,'attribute vec2 aQuad;varying vec2 uv;void main(){uv=aQuad*.5+.5;gl_Position=vec4(aQuad,0.,1.);}'));
   gl.attachShader(program,compile(gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 uv;uniform sampler2D uBack;uniform vec2 uStep;void main(){vec4 c=texture2D(uBack,uv)*.32;vec2 x=vec2(uStep.x,0.),y=vec2(0.,uStep.y);c+=(texture2D(uBack,uv+x)+texture2D(uBack,uv-x)+texture2D(uBack,uv+y)+texture2D(uBack,uv-y))*.11;c+=(texture2D(uBack,uv+x+y)+texture2D(uBack,uv+x-y)+texture2D(uBack,uv-x+y)+texture2D(uBack,uv-x-y))*.05;c+=(texture2D(uBack,uv+2.*x)+texture2D(uBack,uv-2.*x)+texture2D(uBack,uv+2.*y)+texture2D(uBack,uv-2.*y))*.01;gl_FragColor=c;}'));
   gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('background focus shader');
   let buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
   focusProgram={program,buf,a:gl.getAttribLocation(program,'aQuad'),step:gl.getUniformLocation(program,'uStep'),sampler:gl.getUniformLocation(program,'uBack')}
  }
  let fw=Math.max(2,w),fh=Math.max(2,h);
  if(!focusTarget||focusTarget.w!==fw||focusTarget.h!==fh){
   releaseFocus();
   let texture=gl.createTexture(),depth=gl.createRenderbuffer(),fbo=gl.createFramebuffer();
   focusTarget={texture,depth,fbo,w:fw,h:fh};
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,fw,fh,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,fw,fh);
   gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);
   gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('background focus framebuffer');
  }
  return focusTarget
 }catch(e){focusDisabled=true;releaseFocus();return null}
 finally{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindRenderbuffer(gl.RENDERBUFFER,null);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);last=null}
}
let lost=false,verifiedFrame=false;canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});
// Attach only after all initialization succeeds. The overlay canvas stays above the model.
host.parentNode.insertBefore(canvas,host);host.style.position='relative';host.style.zIndex='1';
function dispose(){canvas.remove();try{releaseFocus();if(focusProgram){gl.deleteBuffer(focusProgram.buf);gl.deleteProgram(focusProgram.program)}gl.getExtension('WEBGL_lose_context')?.loseContext()}catch(e){}}
return {canvas,dispose,rays:true,edgeFlashes:true,pistons:true,render(o){if(lost||gl.isContextLost())return false;let {W,H,S,CX,CY,view,slots,tiles,targets,opening,time,phase,inner,assembly,holeIndex,transition,reserve,opened=[],coreOrientation}=o;if(!W||!H)return true;let dpi=Math.min(devicePixelRatio||1,o.renderScale||1.1,1.1),w=Math.round(W*dpi),h=Math.round(H*dpi);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniformMatrix3fv(U.uView,false,view);gl.uniform2f(U.uSize,W,H);gl.uniform2f(U.uCenter,2*CX/W-1,1-2*CY/H);let activeScale=Math.pow(.62,phase),zoomScale=Number.isFinite(o.cameraDivisor)&&o.cameraDivisor>0?o.cameraDivisor:window.algarResonatorCamera.divisor(phase,S,W,H,assembly);
gl.uniform1f(U.uScale,S/zoomScale);gl.uniform1f(U.uTime,time*.001);gl.uniform1f(U.uCoreArtReady,artReady?1:0);if(phase<2&&!assembly)coreBasis=null;let X=v(view[0],view[3],view[6]),Y=v(view[1],view[4],view[7]),F=v(view[2],view[5],view[8]),hn=slots[holeIndex]?.normal||slots[0].normal,ap=v(dot(hn,X),dot(hn,Y),dot(hn,F));gl.uniform4f(U.uAperture,...ap,clamp(dot(ap,v(-.45,.64,.62)))*(.3+.7*Math.pow(.5+.5*Math.sin(time*.00085),2)));
function blend(on){if(on){gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false)}else{gl.disable(gl.BLEND);gl.depthMask(true)}}
const foregroundQueue=[],glassQueue=[];
 gl.uniform1f(U.uFrontFade,0);gl.uniform1f(U.uFadePass,0);gl.uniform2f(U.uMaskExtent,W/(2*S/zoomScale),H/(2*S/zoomScale));
 function flushForeground(){
 let queue=[...foregroundQueue,...glassQueue].sort((a,b)=>a.depth-b.depth);
 for(let item of queue)item.draw();
 foregroundQueue.length=glassQueue.length=0;
 gl.uniform1f(U.uFrontFade,0);gl.uniform1f(U.uFadePass,0);blend(false);
}
function finalRays(l,power){if(power<.01)return;let curtains=seamCurtains(l.slots);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);for(let ray of curtains)draw(ray.mesh,I,Z,power,1,ray.seed,0);blend(false)}
// Inverse perspective gives an exact conservative viewport radius.
// Compression is a presentation transform on detached metal only; the
// physical shell, target positions, slot geometry and final docking stay
// unchanged. Small offsets retain the distinct radii of the two shells.
function flightSeed(slot,salt=0){let a=Math.sin((slot+1)*127.1+salt*73.9)*43758.5453;return a-Math.floor(a)}
function flightOrder(ss,salt){return ss.map((s,i)=>i).sort((a,b)=>flightSeed(a,salt)-flightSeed(b,salt))}
function individualFlight(tt,ss,elapsed,start,duration,returning,salt){
 let order=flightOrder(ss,salt),count=ss.length;
 return tt.map(t=>{
  let rank=order.indexOf(t.slot)/Math.max(1,count-1),seed=flightSeed(t.slot,salt+8);
  let delay=rank*duration*(returning?.21:.20),span=duration*(returning?(.65+.13*seed):(.70+.09*seed));
  let f=clamp((elapsed-start-delay)/span);
  // Continuous quintic easing: acceleration and braking are gradual;
  // no second alignment stop before the plate reaches its socket.
  let weighted=returning?f-.26*Math.sin(Math.PI*f)*f*(1-f):f;
  let e=returning?weighted*weighted*weighted*(10+weighted*(-15+6*weighted)):ease(f);
  let flight=returning?1-e:e;
  let travel=1.75*flight;
  let sway=returning?(.035+.026*seed)*Math.sin(seed*T)*flight*flight:Math.sin(Math.PI*flight)*(.025+.042*seed)*Math.sin(f*5.2+seed*T);
  let matrix=[0,3,6].flatMap(j=>rotateVector(t.matrix.slice(j,j+3),t.normal,sway));
  return {...t,matrix,flight,flightTime:f,travel,returning,flightRank:rank,arrivedFor:returning?elapsed-start-delay-span:-1,seatPulse:returning&&f>.94&&f<1?Math.sin((f-.94)/.06*Math.PI)*.65:0};
 })
}
function contactReactions(tt,ss){
 let map=new Map(tt.map(t=>[t.slot,t])),reaction=new Map(),adj=ss.map(()=>[]);
 for(let e of perimeterLinks(ss)){adj[e.a].push(e.b);adj[e.b].push(e.a)}
 for(let source of tt){
  if(!Number.isFinite(source.arrivedFor)||source.arrivedFor<0||source.arrivedFor>465)continue;
  let seen=new Set([source.slot]),q=[[source.slot,0]];
  for(let j=0;j<q.length;j++){
   let [slot,hop]=q[j],target=map.get(slot),age=source.arrivedFor-hop*57;
   if(!target||target.flight>.024||hop>2)continue;
   if(age>=0&&age<310){
    let f=age/310,env=Math.pow(1-f,2),force=Math.sin(Math.PI*Math.min(1,age/48))*env;
    let ring=env*Math.pow(Math.sin(age*.037),2),loss=Math.pow(.55,hop);
    let r=reaction.get(slot)||{lift:0,light:0,impact:0};
    r.lift=Math.max(r.lift,(.008*force+.014*ring)*loss);
    r.light=Math.max(r.light,(.92*Math.exp(-age/135)*ease(clamp(age/25))+.18*ring)*loss);
    r.impact=Math.max(r.impact,ring*loss);reaction.set(slot,r);
   }
   if(hop<2)for(let n of adj[slot])if(!seen.has(n)&&map.get(n)?.flight<.024){seen.add(n);q.push([n,hop+1])}
  }
 }
 return tt.map(t=>{let r=reaction.get(t.slot);return r?{...t,lift:(t.lift||0)+r.lift,contactPower:r.light,seatPulse:Math.max(t.seatPulse||0,r.impact*.75)}:t})
}
function closingWave(l,ms,lastSlot=null){
 let tt=closed(l),order=flightOrder(l.slots,19),source=lastSlot??order.reduce((a,b)=>{let arrival=s=>order.indexOf(s)/Math.max(1,order.length-1)*.21+.65+.13*flightSeed(s,27);return arrival(b)>arrival(a)?b:a},order[0]),d=l.slots.map(()=>Infinity),q=[source],edges=perimeterLinks(l.slots);
 d[source]=0;
 for(let j=0;j<q.length;j++)for(let e of edges){let n=e.a===q[j]?e.b:e.b===q[j]?e.a:-1;if(n>=0&&!Number.isFinite(d[n])){d[n]=d[q[j]]+1;q.push(n)}}
 return tt.map(t=>{let f=clamp((ms-7170-d[t.slot]*95)/460);let pulse=Math.sin(Math.PI*f),tail=ease(clamp((ms-7170-d[t.slot]*95)/460));return {...t,wavePower:1.10*pulse+.30*tail,contactPower:.92*pulse+.20*tail}});
}
const finalFlightDistance=window.algarResonatorCamera.flightDistance;
// Rotate around the actual centre of the plate, not the sphere origin.
// Each gentle turn has its own slow, intermittent envelope.
function hoveringPose(t,scale,amount=1){
 let seed=flightSeed(t.slot,Math.round(scale*100)+43),seconds=time*.001;
 let a=seconds*(.43+.17*seed)+seed*T*3,rare=Math.pow(.5+.5*Math.sin(seconds*(.18+.07*seed)+seed*T*7),8);
 let pitch=amount*(.027*Math.sin(a)+.11*rare*Math.sin(a*.73+seed*T)),roll=amount*(.055*Math.sin(a*.73)+.11*rare*Math.cos(a));
 let normal=t.normal,axis=t.matrix.slice(0,3);
 let mat=[0,3,6].flatMap(j=>rotateVector(rotateVector(t.matrix.slice(j,j+3),normal,roll),axis,pitch));
 let extra=add(t.extra||Z,add(mul(sub(t.matrix.slice(6,9),mat.slice(6,9)),1.065),mul(axis,amount*.009*Math.sin(a*.81))));
 let lift=(t.lift||0)+amount*.008/scale*Math.sin(a);
 return {...t,matrix:mat,extra,lift,solidFlight:true}
}
function parkedTiles(l,layer,activeScale,guide=1,depth=phase){
 const api=window.algarResonatorCamera;
 const amount=assembly?1:phase===2&&transition?ease((transition.progress-.36)/.56):0;
 return closed(l).map(t=>{
  const pose=hoveringPose({...t,travel:api.parkDistance(layer,t.slot,depth)/l.scale},l.scale);
  return {...api.clearCore(pose,l.slots,l.scale,view,amount),detachedPresentation:1}
 })
}
function mixedFinalTiles(l,layer,plan,ms){
 const scale=l.scale,api=window.algarResonatorCamera;
 const clear=api.clearanceTime(plan,ms,layer);
 return closed(l).map(t=>{
  const entry=plan.entries[layer][t.slot],distance=finalFlightDistance(plan,entry,ms);
  const f=clamp((ms-entry.start)/entry.duration),flight=clamp(distance/plan.park[layer]);
  const pose={...t,travel:distance/scale,flight,solidFlight:true,returning:ms>=entry.start,
   arrivedFor:ms-entry.end,seatPulse:f>.88&&f<1?Math.sin((f-.88)/.12*Math.PI)*.65:0,lift:0,extra:Z};
  const hover=(layer===2?ease(ms/plan.openEnd):1)*(1-ease(f/.60));
  const cleared=api.clearCore(hoveringPose(pose,scale,hover),l.slots,scale,view,clear);
  return api.orbitPose(cleared,plan,layer,ms,view);
 })
}
function layer(ss,tt,gg,scale,fly=0,power=0,seal=-1,alpha=1,compact=false,cavity=0,under=null,route=null,persistent=false,mechanical=null,pass='all',parent=null){
 let individual=tt.some(t=>Number.isFinite(t.flight));
 // All cast pieces remain present throughout dispersal.
 if(alpha<.005)return;
 let perimeterPower=(mechanical?.edgePower||0);
 gl.uniform1f(U.uMist,0);gl.uniform1f(U.uFrontFade,0);gl.uniform1f(U.uAuraKind,0);gl.uniform1f(U.uSidePower,0);gl.uniform1f(U.uRearShade,pass==='rear'?1:0);
 let fixedTiles=tt.filter(t=>t.fixed),fixedSet=new Set(fixedTiles.map(t=>t.slot)),m=meshes(ss),M=a=>a.map(x=>x*scale),map=new Map(tt.filter(t=>!t.sliding).map(t=>[t.slot,t])),glass=[],fading=persistent||alpha<.999||individual;
 last=null;let radialTravel=mechanical?.travel??(compact?.70:1.22)*ease(fly),aperture=mechanical?.aperture??1,apertureSlot=mechanical?.hole??-1;
 function included(n){return pass!=='rear'||dot(n,F)<-.06} // Whole rear-facing plates, never transparent metal.
 function offset(n,travel=radialTravel){return mul(n,travel*scale)}
 function faceAlpha(t){return alpha}
 // Natural seams are defined solely by the cast plate profiles.
 // No extra wire-frame lips or rails are drawn through the open gaps.
 function tile(t,translucentPass=false){
  if(!included(t.normal))return;
  const tileAlpha=faceAlpha(t);
  if(tileAlpha<.005)return;
  let alpha=tileAlpha,travel=Number.isFinite(t.travel)?t.travel:radialTravel,p=add(add(offset(t.normal,travel),mul(t.normal,(t.lift||0)*scale)),mul(t.extra||Z,scale)),mat=M(t.matrix),k=t.kind,seed=t.id===99?((t.slot+1)*.61803398875+ss.length*.071)%1:((t.id??t.slot??0)*.173)%1;
  const drawScale=scale;
  let center=add(p,mul(t.matrix.slice(6,9),drawScale*1.065));
  let depth=dot(center,F);
  const detached=Number.isFinite(t.flight)||t.detachedPresentation>0;
  // Only floating parts can clear the viewing window. Calibration travel
  // is independent of the local flight clock.
  const fadeClock=t.flightTime??(Number.isFinite(t.flight)?t.flight:1);
  // One depth weight for the entire casting, including its insert.
  const frontWeight=ease((depth+drawScale*.55)/(drawScale*.85));
  const fadeStrength = !detached ? 0 : assembly
   ? window.algarResonatorCamera.finalFade(assembly,scale>.8?0:scale>.5?1:2,t.slot,depth,scale)
   : .995*frontWeight*ease((fadeClock-.24)/.76);
  // No transparency on the intact active shell, or on fully seated pieces.
  const soft=fadeStrength>.001;
  if(translucentPass&&!soft)return;
  if(soft&&!translucentPass)foregroundQueue.push({depth,draw:()=>tile(t,true)});
  gl.uniform1f(U.uFrontFade,soft?fadeStrength:0);
  gl.uniform1f(U.uFadePass,soft?(translucentPass?2:1):0);
  if(!translucentPass&&o.shadowSamples&&cavity<.15&&alpha>.08){
   o.shadowSamples.push({x:dot(center,X)*S/zoomScale,y:dot(center,Y)*S/zoomScale,z:dot(center,F)*S/zoomScale,radius:drawScale*.32*S/zoomScale,alpha:alpha*(1-fadeStrength*.35)});
  }
  let plateMesh=m.plates[t.fixed?4:k];gl.uniform1f(U.uInset,k?1:0);
  let wave=Math.max(t.wavePower||0,t.contactPower||0),hold=perimeterPower*(.92+.08*Math.sin(time*.003+seed*T));
  let shellTone=scale>.8?0:scale>.5?1:2;
  let residual=Math.max(0,t.wavePower||0)*.20;
  let energy=Math.min(1.35,Math.max(hold*1.15,wave*.92,t.resonant?.24:0,individual&&t.flight>.03?.65*Math.sin(Math.PI*clamp(t.flight)):0)+residual);
  gl.uniform1f(U.uShellTone,shellTone);
  gl.uniform1f(U.uInnerLight,Math.min(1.15,energy*.40+Math.min(1,travel*2.3)*(.36+.16*Math.sin(time*.003+seed*T)))*(1-cavity));
  gl.uniform1f(U.uAuraKind,wave>.20?(t.waveKind||0):0);gl.uniform1f(U.uSidePower,0);gl.uniform1f(U.uContactLight,Math.min(1.5,energy*.49+(t.contactPower||0)*1.12+(individual?Math.sin(Math.PI*clamp(t.flight||0))*.54:0))*(1-cavity));
  if(translucentPass){blend(true)}else if(alpha>=.995){gl.disable(gl.BLEND);gl.depthMask(true)}else{blend(true);gl.depthMask(false)}
 // Resolve the nearest surface before blending. Otherwise the inside
 // remains visible through the outside and the two alphas accumulate.
 if(translucentPass || (alpha<.995&&(fly>0||individual))){
  gl.colorMask(false,false,false,false);gl.depthMask(true);
  draw(plateMesh,mat,p,power,1,seed,cavity);
  if(translucentPass&&k)draw(gems[k].metal,mat,p,0,1,seed,cavity);
  gl.colorMask(true,true,true,true);gl.depthMask(false);
 }
 if(!translucentPass&&o.debugStats){o.debugStats.plates??=[];o.debugStats.plates.push({scale,slot:t.slot,alpha,pass,travel,foregroundTurn:t.foregroundTurn||0,fadeStrength:soft?fadeStrength:0,center})}
 draw(plateMesh,mat,p,power,alpha,seed,cavity);gl.uniform1f(U.uSidePower,0);gl.uniform1f(U.uAuraKind,0);gl.uniform1f(U.uContactLight,0);gl.uniform1f(U.uInnerLight,0);gl.uniform1f(U.uInset,0);
 if(t.fixed&&!assembly&&!transition&&!t.detachedPresentation&&pass!=='rear'){
  let actuator=Math.max(t.jamPower||0,mechanical?.actuator||0);
  let stroke=.021*actuator*(.65+.35*Math.sin(time*.021+seed*T));
  draw(pistons.head,mat,add(p,mul(t.normal,-stroke*drawScale)),0,alpha,seed,cavity)
 }if(k){let g=gems[k],light=Math.max(t.resonant?2.16+.50*(1-(t.runeFresh??1))+1.16*(t.seatPulse||0):.54+.38*(t.near||0),.54+2.10*(t.rejectPulse||0))*(1-cavity);draw(g.metal,mat,p,0,alpha,seed,cavity);let args=[mat,p,light,alpha,seed,cavity];if(!translucentPass)glassQueue.push({depth:depth+drawScale*.025,draw:()=>{
  gl.uniform1f(U.uFrontFade,soft?fadeStrength:0);gl.uniform1f(U.uFadePass,0);
  gl.uniform1f(U.uRearShade,pass==='rear'?1:0);
  gl.uniform1f(U.uShellTone,shellTone);
  blend(true);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);
  draw(g.glass,...args);gl.disable(gl.CULL_FACE);
  gl.uniform1f(U.uFrontFade,0);gl.uniform1f(U.uRearShade,0);
 }})
 }
 gl.uniform1f(U.uFrontFade,0);gl.uniform1f(U.uFadePass,0);
 }if(fading){blend(true);let entries=ss.map((s,i)=>({s,i})).sort((a,b)=>dot(a.s.normal,F)*(1.12+(map.get(a.i)?.travel??radialTravel))-dot(b.s.normal,F)*(1.12+(map.get(b.i)?.travel??radialTravel)));for(let {s,i} of entries){let t=map.get(i);if(t)tile(t)}for(let t of tt.filter(t=>t.sliding))tile(t)}else{for(let t of tt.slice().sort((a,b)=>dot(b.normal,F)-dot(a.normal,F)))tile(t);}if(cavity<.4){for(let t of gg){let s=ss[t.slot];draw(m.goals[t.kind],M(s.matrix),offset(s.normal),.7,alpha)}}blend(false);// A short, depth-tested arc joins the two actual recessed channel
 // mouths only during the last centimetres of an approaching plate.
 if(!assembly&&individual&&tt.some(t=>t.returning&&t.flight>.001&&t.flight<.10)){
  let activeMap=new Map(tt.map(t=>[t.slot,t]));
  const channelPoint=(t,edge)=>{let basis=ss[t.slot].matrix,ref=unit(mix(edge,t.normal,.052)),local=v(dot(ref,basis.slice(0,3)),dot(ref,basis.slice(3,6)),dot(ref,basis.slice(6,9)));return add(mul(add(add(mul(t.matrix.slice(0,3),local[0]),mul(t.matrix.slice(3,6),local[1])),mul(t.matrix.slice(6,9),local[2])),1.047),mul(t.normal,(t.travel||0)+(t.lift||0)))};
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  for(let e of perimeterLinks(ss)){
   let a=activeMap.get(e.a),b=activeMap.get(e.b);if(!a||!b||!a.returning||!b.returning)continue;
   let fa=a.flight||0,fb=b.flight||0;if(Math.max(fa,fb)>.10||Math.max(fa,fb)<.003||Math.min(fa,fb)>.035)continue;
   let pa=channelPoint(a,e.n),pb=channelPoint(b,e.n);
   let gap=Math.hypot(...sub(pa,pb));if(gap<.012||gap>.13)continue;
   let strength=clamp((.10-Math.max(fa,fb))/.08)*clamp(Math.max(fa,fb)/.022);
   let lastPoint=mul(pa,scale),side=unit(cross(unit(sub(pb,pa)),e.n));
   for(let j=1;j<=4;j++){
    let f=j/4,bend=Math.sin(Math.PI*f)*gap*.085;
    let pt=add(mul(mix(pa,pb,f),scale),mul(add(mul(e.n,Math.sin(time*.047+j*2.7+e.a)),mul(side,Math.cos(time*.039+j*2.1+e.b))),bend*scale));
    if(Math.hypot(...sub(pt,lastPoint))>.0001)draw(contactBridge,linkMatrix(lastPoint,pt,scale),lastPoint,strength,1,e.a*.071+j*.11,0);
    lastPoint=pt
   }
  }
  blend(false)
 }

 gl.uniform1f(U.uSidePower,0);gl.uniform1f(U.uAuraKind,0);gl.uniform1f(U.uRearShade,0);
}
// Closing plate arrives from outside; all tiles lift and rotate about their
// own normal, then settle without changing the solved board or orientation.
function closed(l){let s=l.slots[l.hole];return [...l.tiles,{matrix:s.matrix,normal:s.normal,slot:l.hole,id:99,kind:0,fixed:false}]}
function calibration(ss,tt,h,progress,showCore,route,focusPart,tunePart,sealPart){
 let tune=ease(clamp((progress-focusPart)/tunePart));
 let feed=clamp((progress-focusPart-tunePart)/sealPart);
 let unlock=ease(clamp((progress-focusPart-tunePart-sealPart)/Math.max(.001,1-focusPart-tunePart-sealPart)));
 // Entire guide sector and plate move together. The guide remains open
 // until the incoming plate reaches the same outer radial position.
 let expanded=(showCore?.105:.14)*tune;
 let travel=expanded*(1-.39*unlock);
 let clearance=ss.length===20?.46:ss[0].shape==='leaf'?.43:.42;
 let aperture=1+clearance*tune*(1-unlock);
 let result=tt.map(t=>{
  let seed=flightSeed(t.slot,17),gain=Math.sin(Math.PI*clamp(tune))*.015+tune*(1-unlock)*.009;
  gain*=ease(clamp(travel/.11));
  let coherence=ease(clamp((tune-.35)/.65)),twitch=(1-coherence)*(Math.sin(time*.039+seed*19.)*.72+Math.sin(time*.071+seed*41.)*.28)+coherence*Math.sin(time*.032)*.65;
  let weight=.011*Math.sin(Math.PI*clamp(tune))*(.55+.45*seed),lift=gain*twitch-weight*Math.max(0,-t.normal[1]),tilt=gain*.82*Math.sin(time*.048+seed*31.);
  let axis=t.matrix.slice(0,3),matrix=showCore?t.matrix.slice():[0,3,6].flatMap(j=>rotateVector(t.matrix.slice(j,j+3),axis,tilt));
  if(showCore){lift*=.12;weight=0;}
  return {...t,matrix,lift,extra:v(0,-weight*(1-unlock),0)}
 });
 // The spare only appears after the truss has cleared its travel path.
 if(tune>=1){
  let seal=reservePose(route,feed);result.push(seal);
 }
 return {tiles:result,travel,aperture,hole:h,feedActive:tune>=1&&feed<1,feed,actuator:tune*(1-unlock)};
}

function coreDraw(scale,lit,shake=0){if(!coreBasis){coreBasis=[view[0],view[3],view[6],view[1],view[4],view[7],view[2],view[5],view[8]];coreStart=time}let a=.32*Math.sin((time-coreStart)*.00044),c=Math.cos(a),s=Math.sin(a),B=coreBasis,mat=[B[0]*c-B[6]*s,B[1]*c-B[7]*s,B[2]*c-B[8]*s,B[3],B[4],B[5],B[0]*s+B[6]*c,B[1]*s+B[7]*c,B[2]*s+B[8]*c].map(x=>x*scale);blend(true);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.uniform1f(U.uCoreTremor,shake);draw(core,mat,Z,lit);gl.uniform1f(U.uCoreTremor,0);gl.disable(gl.CULL_FACE);blend(false)}
// Describe every shell in the same world coordinates. The current layer's
// camera zoom is independent of its physical size. This avoids scale jumps
// in the previous shells and preserves their actuator attachment points.
function physical(l,i,fly=0,compact=false){
 return l?{...l,scale:Math.pow(.62,i),fly,travel:(compact?1.05:1.75)*fly,compact}:null
}
function shell(l,tt,gg=[],power=0,cavity=0,under=null,route=null,persistent=false,pass='all',parent=null){
 if(l)layer(l.slots,tt,gg,l.scale,l.fly,power,-1,1,l.compact,cavity,under,route,persistent,l.mechanical||{travel:l.travel},pass,parent);
 gl.uniform1f(U.uFrontFade,0)
}
function parked(l,under,pass='all',parent=null,activeScale=Math.pow(.62,phase),guide=1,depth=phase){if(!l)return;let layer=l.scale>.8?0:l.scale>.5?1:2;let posed={...l,fly:0,travel:0,mechanical:{travel:0,edgePower:.08}};shell(posed,parkedTiles(l,layer,activeScale,guide,depth),[],0,0,under,null,true,pass,parent)}
function drawRearFocus(previous,current){
 if(!previous.length)return false;
 let target=prepareFocus(w,h);if(!target)return false;
 // Render only the far half of the already expanded shells. The
 // active shell and its crystals never enter this framebuffer.
 try{
  gl.bindFramebuffer(gl.FRAMEBUFFER,target.fbo);gl.viewport(0,0,target.w,target.h);
  gl.clearColor(0,0,0,0);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);last=null;
  for(let i=previous.length-1;i>=0;i--)parked(previous[i],previous[i+1]||current,'rear',previous[i-1]||null);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);
  gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  let f=focusProgram;gl.useProgram(f.program);gl.bindBuffer(gl.ARRAY_BUFFER,f.buf);
  for(let k of Object.values(A))if(k!==f.a)gl.disableVertexAttribArray(k);
  gl.enableVertexAttribArray(f.a);gl.vertexAttribPointer(f.a,2,gl.FLOAT,false,0,0);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,target.texture);gl.uniform1i(f.sampler,0);
  gl.uniform2f(f.step,1.05*dpi/target.w,1.05*dpi/target.h);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  return true
 }catch(e){focusDisabled=true;return false}
 finally{
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.useProgram(program);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);last=null;
 }
}
if(assembly&&assembly.layers.length===3&&assembly.plan){
 let plan=assembly.plan,ls=assembly.layers,ms=assembly.elapsed??0,pulse=3.35*(.83+.11*Math.sin(time*.00215)+.06*Math.sin(time*.0034));
 let l0=physical(ls[0],0),l1=physical(ls[1],1),l2=physical(ls[2],2);
 if((assembly.liftProgress??1)<1){
  const guide=1-ease(clamp(assembly.liftProgress??1));
  parked(l0,l1,'all',null,l2.scale,guide);parked(l1,l2,'all',l0,l2.scale,guide);
  l2.mechanical={travel:.105*.61,edgePower:.65};
  shell(l2,closed(l2),[],0,0,null,null,false,'all',l1);
  coreDraw(l2.scale*1.10,1.10+.20*assembly.liftProgress);
  flushForeground();return true
 }
 if(ms>=plan.finish||assembly.settled){
  let activation=assembly.settled?1:ease(clamp((ms-plan.finalStart)/540));
  let waveTime=7170+ms-plan.finalStart;
  l0.mechanical={travel:0,edgePower:activation*(.46+.15*Math.sin(time*.0024))};
  // All 44 parts stay in the scene after closure. Depth, not visibility
  // flags, hides the inner shells behind the completed outer shell.
  l1.mechanical={travel:0,edgePower:activation*.18};l2.mechanical={travel:0,edgePower:activation*.24};
  coreDraw(l2.scale*1.10,1.45+activation*.65);
  shell(l2,closed(l2),[],0,0,null,null,true,'all',l1);
  shell(l1,closed(l1),[],0,0,l2,null,true,'all',l0);
  shell(l0,closingWave(l0,waveTime,plan.lastOuter),[],pulse*activation,0,l1);flushForeground();finalRays(l0,activation*2.7);return true
 }
 l2.mechanical={travel:0,edgePower:.80};l1.mechanical={travel:0,edgePower:.88};l0.mechanical={travel:0,edgePower:.96};
 let ignition=window.algarResonatorCamera.coreIgnition(ms,plan);
 let mixed=[l0,l1,l2].map((l,i)=>contactReactions(mixedFinalTiles(l,i,plan,ms),l.slots));
 shell(l2,mixed[2],[],0,0,null,null,true,'all',l1);
 coreDraw(l2.scale*1.10,ignition.light,ignition.shake);
 shell(l1,mixed[1],[],0,0,l2,null,true,'all',l0);
 shell(l0,mixed[0],[],0,0,l1,null,true);
}else if(assembly&&assembly.layers.length===3){
 let ls=assembly.layers,p=assembly.progress,ms=assembly.elapsed??p*7100,pulse=3.35*(.83+.11*Math.sin(time*.00215)+.06*Math.sin(time*.0034)),power=ease((p-.90)/.10)*pulse;
 let done=assembly.settled||p>=.999;
 let l0=physical(ls[0],0),l1=physical(ls[1],1),l2=physical(ls[2],2);
 if(done){
  let activation=ease(clamp((ms-7170)/540));
  if(assembly.settled)activation=1;
  l0.mechanical={travel:0,edgePower:activation*(.38+.09*Math.sin(time*.0024))};
  shell(l0,closingWave(l0,ms),[],pulse*activation,0,l1);flushForeground();finalRays(l0,activation*2.7);return true
 }
 let tt=closed(l2);
 if(ms<2900){
  let settle=1-ease(clamp(ms/2900));
  if(ls[2].reserve&&settle>.0001){
   let c=calibration(ls[2].slots,ls[2].tiles,ls[2].hole,1,true,ls[2].reserve,.28,.28,.30);tt=c.tiles;
   tt=individualFlight(tt,ls[2].slots,ms,0,2900,false,3).map(t=>({...t,travel:t.travel+c.travel*settle}));
  }else tt=individualFlight(tt,ls[2].slots,ms,0,2900,false,3);
 }else tt=individualFlight(tt,ls[2].slots,ms,3100,1250,true,9);
 let t1=individualFlight(closed(l1),l1.slots,ms,4450,1250,true,12);
 let t0=individualFlight(closed(l0),l0.slots,ms,5800,1250,true,19);
 l2.mechanical={travel:0,edgePower:.80};
 l1.mechanical={travel:0,edgePower:.88};
 l0.mechanical={travel:0,edgePower:.96};
 let ignition=window.algarResonatorCamera.coreIgnition(ms,{openEnd:1650,beats:[1770,2290,2780],pullStart:3500});
 shell(l2,contactReactions(tt,l2.slots),[],0,0,null,null,true,'all',l1);
 coreDraw(l2.scale*1.10,ignition.light,ignition.shake);
 shell(l1,contactReactions(t1,l1.slots),[],0,0,l2,null,true,'all',l0);
 shell(l0,contactReactions(t0,l0.slots),[],power,0,l1,null,true);
 // Final seam surge waits until the closed shell has settled.
}else{
 let fly=transition&&phase<2?ease(clamp((transition.progress-transition.calibrationPart)/(1-transition.calibrationPart))):0;
 let current=physical({slots,tiles},phase,fly),next=physical(inner,phase+1),deep=physical(inner?.under,phase+2);
 let previous=opened.map((l,i)=>physical(l,i,1));
 let calibrationState=null;
 if(transition&&reserve){let cal=clamp(transition.progress/transition.calibrationPart);calibrationState=calibration(slots,tiles,holeIndex,cal,phase===2,reserve,transition.focusPart,transition.tunePart,transition.sealPart);current.travel=calibrationState.travel*(1-ease(fly))+current.travel;current.mechanical={...calibrationState,travel:current.travel,edgePower:ease(clamp((cal-transition.focusPart)/.10))};}
 // One true depth buffer for all plates. Keep the centre accessible by
 // positioning the foreground pieces, not by painting over them.
 let activeGuideScale=current.scale*(1-.38*fly);
 for(let i=0;i<previous.length;i++)parked(previous[i],previous[i+1]||current,'all',previous[i-1]||null,activeGuideScale,1,phase+fly);
 if(deep)shell(deep,deep.tiles,[],0,1,null,null,false,'all',next);
 if(next){
  let cal=transition?clamp(transition.progress/transition.calibrationPart):0;
  let f=transition?Math.max(.56*ease(clamp((cal-transition.focusPart)/Math.max(.01,transition.tunePart))),ease(clamp((fly-.04)/.73))):0;
  shell(next,next.tiles,f>.92?next.targets:[],0,.86*(1-f),deep,null,false,'all',current)
 }
 let parent=previous.at(-1)||null;
 if(calibrationState){let charge=ease(clamp(transition.progress/transition.calibrationPart/Math.max(.01,transition.focusPart)));let shimmer=.22*charge*(1-.45*fly)*(.85+.15*Math.sin(time*.004));let tt=calibrationState.tiles;if(fly>0){let f=clamp((transition.progress-transition.calibrationPart)/(1-transition.calibrationPart));tt=individualFlight(closed({...current,hole:holeIndex}),slots,f,0,1,false,phase+3).map(t=>{let park=window.algarResonatorCamera.parkDistance(phase,t.slot,phase+1)/current.scale;let pose=hoveringPose({...t,travel:t.flight*park+calibrationState.travel*(1-t.flight),solidFlight:true},current.scale,ease(clamp((t.flight-.75)/.25)));return {...pose,detachedPresentation:ease(clamp((t.flight-.40)/.56))}});current.fly=0;}shell(current,tt,[],shimmer,0,next,reserve,fly>0,'all',parent)}else shell(current,tiles,targets,0,0,next,null,false,'all',parent);
 if(phase===2)coreDraw(current.scale*1.10,1.10);

}
flushForeground();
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
