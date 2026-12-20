/* Resonator: cast copper, machined brass and recessed physical guides. */
window.createAlgarSlidingRenderer=function(host){
'use strict';
const canvas=document.createElement('canvas');canvas.className='resonator-render';canvas.setAttribute('aria-hidden','true');canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:false});if(!gl)return null;
const VS=`attribute vec3 aP,aN;attribute float aM;uniform mat3 uView,uModel;uniform vec3 uOffset;uniform vec2 uSize,uCenter;uniform float uScale;varying vec3 p,n,local,tangent;varying float m;void main(){local=aP;m=aM;p=uView*(uModel*aP+uOffset);n=uView*uModel*aN;tangent=uView*uModel*vec3(1.,0.,0.);float w=3.9-p.z;gl_Position=vec4(p.x*uScale*7.8/uSize.x+uCenter.x*w,p.y*uScale*7.8/uSize.y+uCenter.y*w,-p.z,w);}`;
const FS=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 p,n,local,tangent;varying float m;uniform sampler2D uWear;uniform float uSeed,uTime,uPower,uAlpha,uCavity;uniform vec4 uAperture;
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
void main(){
 vec3 N=normalize(n),E=normalize(vec3(0.,0.,3.9)-p);if(m>=7.&&m<14.&&dot(N,E)<0.)N=-N;vec3 R=reflect(-E,N);float nv=max(dot(N,E),0.),rim=pow(1.-nv,3.);
 float key=max(0.,dot(N,normalize(vec3(-.65,.72,.7)))),fill=max(0.,dot(N,normalize(vec3(.8,-.25,.4))));
 vec4 w=texture2D(uWear,local.xy*.78+vec2(uSeed,fract(uSeed*.618)));vec3 c;float alpha=1.;
 if(m>=16.){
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
 else if(m<6.5){c=vec3(.05,1.,.28)*uPower;}
 else {
  float k=mod(floor(m+.5)-7.,3.);
  vec3 gem=k<.5?vec3(.009,.34,.82):k<1.5?vec3(.11,.74,.075):vec3(.78,.045,.023);
  if(m>12.5)gem=mix(vec3(.012,.81,.31),vec3(.016,.38,.86),smoothstep(-.4,.4,local.y));
  // Soft mineral density from several low-frequency, object-space fields.
  // No internal geometry, white shards, or animated texture coordinates.
  vec3 q=local*vec3(19.,15.,23.)+vec3(uSeed*13.,uSeed*7.,uSeed*19.);
  float cloud=.50+.24*sin(q.x+sin(q.y*.86+q.z*.6)*1.6)+.16*sin(q.y*1.35-q.z*.93+sin(q.x*.8));
  float veil=smoothstep(.35,.8,.5+.5*sin(q.x*.68+q.y*1.23-q.z*.87+sin(q.y*.63)*1.4));
  float density=clamp(.24+.63*cloud+.13*veil,.12,.95);
  vec3 transmitted=mix(gem*.26,gem*1.12,density);
  vec3 H=normalize(E+normalize(vec3(-.65,.72,.7)));
  float gloss=pow(max(0.,dot(N,H)),74.);
  float edge=pow(1.-nv,3.);
  vec3 reflection=studio(R,.25);
  vec3 colouredReflection=mix(vec3(.31,.38,.40),gem,.58);
  if(m<12.5){
   c=transmitted*(.77+.34*key)+gem*(.10+.22*uPower)*density
     +reflection*colouredReflection*(.065+.18*edge)+vec3(.80,.91,.96)*gloss*.72;
   alpha=clamp(.63+.22*density+.08*edge+.045*gloss,.63,.94);
  }else{
   c=transmitted*(.83+.39*key)+gem*(.23+.62*uPower)*density
     +reflection*colouredReflection*(.075+.20*edge)+vec3(.80,.91,.96)*gloss*.85;
   alpha=clamp(.70+.17*density+.09*edge,.70,.96);
  }
 }
 vec3 colour=pow(c/(1.+c),vec3(.50));
 if(uCavity>.001){vec3 a=uAperture.xyz;float cone=smoothstep(.55,.995,dot(normalize(p+vec3(.00001)),a));float trans=.018+cone*exp(-2.8*length(p-a*1.08))*(.12+.82*uAperture.w);colour=mix(vec3(.003,.006,.008),colour,mix(1.,trans,uCavity));colour+=vec3(.004,.017,.021)*cone*uCavity*uAperture.w*exp(-3.3*length(p-a*1.08));}
 gl_FragColor=vec4(colour,alpha*uAlpha);
}`;
function compile(type,src){let sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}const program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,VS));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,FS));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
const A={},U={};['aP','aN','aM'].forEach(k=>A[k]=gl.getAttribLocation(program,k));['uView','uModel','uOffset','uSize','uCenter','uScale','uWear','uSeed','uTime','uPower','uAlpha','uCavity','uAperture'].forEach(k=>U[k]=gl.getUniformLocation(program,k));
const T=Math.PI*2,I=[1,0,0,0,1,0,0,0,1],Z=[0,0,0],v=(x,y,z)=>[x,y,z],add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,n)=>a.map(x=>x*n),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>v(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]),unit=a=>mul(a,1/(Math.hypot(...a)||1)),mix=(a,b,f)=>add(mul(a,1-f),mul(b,f)),clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
function bake(){const N=512,L=N*N,tone=new Float32Array(L);const grain=atob('YmiAMnpEUJhKPoBQdHRWMsh6DqR6AAI4mKo4CHRKpJhQvD6Abj6Aekp0UJKAaCDImA62hiAIFIbsbgh0XIzgRKRoephQXIBEmFCYklZcjLYmmLwmLABu/qpESmiM/ow4mICeelxcRJJiesI4nmiGMozmOEoAFOD+YiaAUPLaJmikYoZ6PjiSXHS2aKSkJmhc/0p6FACq8qQsVj62+EQ+nm5iej4OkpJiwoZ08hQ4sOCwXHoAPv/mRCBQgPiGFICMdJ5KAFywVtSqaOBKCMLC4FC2CADa/qoIaD7U4BQ+qmKwnhQIznSkmKS8eg6YtryMqmIAaP//Sjhihv5oGoCSaM5WAKqeeqRo2pIsevhc4HS8AAj+/84aaFDm2hQ4tmiqpABW1IBodPKqDnrmhryqnlAAhv//OCBQhv5iAoCYgOYaGtqqSlza5j4atraG4HS2AA7y/pgAUGLO1Ag4tmLItgiq5oAmvPhEJoyqULxWwiAAnrzaGj6YdPh0AJKAmOBuhvK2Dp7sXBp6noZ0enR6ADi8tno4koy85kQstnrOmIDa4CZW7JIIYrxWqoxEtgAA5nTURIykev6qAJKMtqposNRcGtS8FFaqjJK2dIBuAIywvJ5Wnm7C8j4gtpi8YpikkhS2+GgsnrCAyM5iqggy5oD4VpKSdPKwAIC2pG50tpIySuC2MnSqdLbgpGKMANrCkqpisGi2/zgyvMJoSryGpCaqwko+toaA4OBKjAgC8oC2kpKSgP+kAJ7UhjKYtoy2jMiMJpJ0gLbstg7sALy2Vsh0yFzC/xoyzs5KYtR6sJK8tm5igICqzvI4kp4A/5iktqp6bviSAKTUmFa2nqS8VrCAjGJ0zqryyAD/AHTajOySkj6q5hpizsJimLCAvJhEkoxWXLCGyPg+aKoA/4yYsHQ4evh0GrzOknS2Ypi2blyYaDh6sIDUqgD+AHT/brY+VmLa7CZuyKqGnpJ6qqp6mIw+aIx6pM4gStQA/7CkmBSAjP9oILywkrZ0sIyqnoy8aFBimHS8qgD4AET/gLZEVqrsyAJiwozIjIa2gMKGhsIgYlCSmOBKYv8A+PiGhiyqvP9KDrCApMJWwpKYsGiSsAA+enTUyBr+PgD/nqo+aNTyvBR0qnrIaGLCXLaASrCYGm56ev96RP8Anv96qhSw1PJKILaAsLA4npJ0tlxWwoaMkkrg/xryngD/zp4+YuDOqghipIbOVlC8Vp6MRICwaKpubv+qIP8ARP90gAjCtuZEIKR0vJgmeoxopGJQqoCGbiyq/wC8mAD/wnQyaJK2vABWmHrIRCaSOJKSMpJ0gIw4FNSGAP8AAv9EbiB6es4+AIB6vJgOSmI4mFBEgHSGOA==');let seed=7911;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};for(let y=0;y<N;y++)for(let x=0;x<N;x++){let gx=(x+Math.floor(y*.39))%64,gy=y%64;gx=gx>31?63-gx:gx;gy=gy>31?63-gy:gy;let detail=(grain.charCodeAt(gy*32+gx)-128)/255;tone[y*N+x]=.57+(rand()-.5)*.03+detail*.18+Math.sin(y*.82+Math.sin(x*.035)*.6)*.014};function stamp(x,y,r,z){let k=Math.ceil(r);for(let a=-k;a<=k;a++)for(let b=-k;b<=k;b++){let q=(a*a+b*b)/(r*r);if(q<1)tone[((Math.round(y)+b+N)%N)*N+(Math.round(x)+a+N)%N]+=z*(1-q)*(1-q)}}for(let k=0;k<110;k++){let x=rand()*N,y=rand()*N,l=5+rand()*65,a=(rand()-.5)*1.3;for(let j=0;j<l;j++){let f=Math.sin(Math.PI*j/l);stamp(x+Math.cos(a)*j,y+Math.sin(a)*j,1.3,-.26*f);stamp(x+Math.cos(a)*j,y+Math.sin(a)*j+1.5,1.0,.15*f)}}for(let k=0;k<25;k++){let x=rand()*N,y=rand()*N,r=3+rand()*10;stamp(x,y,r,-.14);stamp(x-r*.4,y-r*.4,r*.5,.17)}let bytes=new Uint8Array(L*4);for(let i=0;i<L;i++){bytes[i*4]=Math.round(clamp(tone[i])*255);bytes[i*4+1]=bytes[i*4+2]=128;bytes[i*4+3]=Math.round(clamp(.7+(tone[i]-.57)*.8)*255)}let t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,bytes);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);gl.generateMipmap(gl.TEXTURE_2D);return t}const tex=bake();gl.uniform1i(U.uWear,0);
function builder(){let a=[];function tri(p,q,r,m,ns){let n=unit(cross(sub(q,p),sub(r,p)));[p,q,r].forEach((x,i)=>a.push(...x,...(ns?ns[i]:n),m))}function quad(p,q,r,s,m,ns){tri(p,q,r,m,ns&&[ns[0],ns[1],ns[2]]);tri(p,r,s,m,ns&&[ns[0],ns[2],ns[3]])}function tube(points,r,m){for(let i=0;i<points.length-1;i++){let p=points[i],q=points[i+1],d=unit(sub(q,p)),u=unit(cross(d,Math.abs(d[1])>.9?v(1,0,0):v(0,1,0))),w=unit(cross(d,u));for(let j=0;j<6;j++){let k=j*T/6,l=(j+1)*T/6,A=add(mul(u,Math.cos(k)),mul(w,Math.sin(k))),B=add(mul(u,Math.cos(l)),mul(w,Math.sin(l)));quad(add(p,mul(A,r)),add(p,mul(B,r)),add(q,mul(B,r)),add(q,mul(A,r)),m,[A,B,B,A])}}}function finish(){let buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);return {buf,n:a.length/7}}return {tri,quad,tube,finish}}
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
function splitContour(c){
 let poly=c.map(p=>[p[0]/p[2],p[1]/p[2]]),span=Math.max(...poly.map(p=>Math.abs(p[0])));
 function clip(sign){let cut=sign*.004,out=[];for(let i=0;i<poly.length;i++){let a=poly[i],d=poly[(i+1)%poly.length],A=sign*(a[1]-cut),D=sign*(d[1]-cut);if(A>=0)out.push(a);if((A>=0)!==(D>=0)){let t=(cut-a[1])/(d[1]-a[1]);out.push([a[0]+t*(d[0]-a[0]),cut])}}
 let curved=[];for(let i=0;i<out.length;i++){let a=out[i],d=out[(i+1)%out.length];curved.push(a);if(Math.abs(a[1]-cut)<1e-7&&Math.abs(d[1]-cut)<1e-7){for(let j=1;j<12;j++){let t=j/12;curved.push([a[0]+(d[0]-a[0])*t,cut+.028*Math.sin(Math.PI*t)*Math.min(1,span/.55)])}}}
 return curved.map(p=>unit(v(p[0],p[1],1)));
 }
 return [clip(1),clip(-1)]
}
function insert(b,c,m){
 let N=unit(c.reduce((s,p)=>add(s,p),Z)),x=unit(cross(v(0,1,0),N)),y=unit(cross(N,x));
 let local=c.map(p=>v(dot(p,x),dot(p,y),dot(p,N))),transform=p=>add(add(mul(x,p[0]),mul(y,p[1])),mul(N,p[2]));
 let child={quad:(a,d,e,f,m,ns)=>b.quad(transform(a),transform(d),transform(e),transform(f),m,ns?.map(transform))};
 profile(child,local,[[.007,1.079,2],[.007,1.100,m],[.017,1.112,3],[.023,1.122,1],[.034,1.128,1],[.043,1.128,1],[.051,1.119,3],[.065,1.124,m]]);
 face(child,local,.065,1.124,m===3?15:14);
}
function plate(c,kind,fixed){let b=builder(),m=fixed?3:0;
 profile(b,c,[[.003,.952,4],[.003,.986,2],[.018,1.022,m],[.038,1.053,1],[.060,1.068,1],[.080,1.052,2],[.11,1.050,2]]);
 face(b,c,.11,1.05,2);face(b,c,.003,.952,4);
 const inn=c.map(p=>unit(mix(p,pole,.070)));
 for(let half of splitContour(inn))if(half.length>=3)insert(b,half,m);
 // Retaining pins sit in a gold shoe at either end of the cast panel.
 for(let i=0;i<c.length;i+=Math.max(1,Math.floor(c.length/3))){let q=c[i],a=Math.atan2(q[1],q[0]),r=Math.acos(q[2]);pin(b,a,r*.68,1.145)}
 // Delicate energy channel follows the same curvature as the copper inserts.
 let span=Math.min(...splitContour(inn).map(h=>Math.max(...h.map(p=>Math.abs(p[0]/p[2])))))*.83;
 b.tube(Array.from({length:17},(_,j)=>{let t=j/16,x=(t*2-1)*span,y=.028*Math.sin(Math.PI*t);return mul(unit(v(x,y,1)),1.092)}),.0032,5);
 if(fixed){let z=1.177;const p=(a,r,h)=>v(Math.cos(a)*r,Math.sin(a)*r,h);for(let i=0;i<20;i++){let a=i*T/20,d=(i+1)*T/20;b.quad(p(a,.095,z-.01),p(d,.095,z-.01),p(d,.072,z+.006),p(a,.072,z+.006),1);b.tri(p(a,.072,z+.006),p(d,.072,z+.006),v(0,0,z+.006),3)}b.tube([v(-.026,-.004,z+.014),v(.026,-.004,z+.014)],.006,1);b.tube([v(0,-.004,z+.014),v(0,.035,z+.014)],.005,1)}
 return b.finish()}
function socket(c){let b=builder();profile(b,c,[[.005,1.040,1],[.022,1.044,1],[.044,1.023,2],[.067,.988,4],[.098,.912,4],[.145,.765,4]]);rail(b,c,.050,1.020,.0035,5);rail(b,c,.19,.873,.003,3);return b.finish()}
function seam(c){let b=builder();rail(b,c,.002,.993,.006,6);return b.finish()}
function goal(c,k){let b=builder();rail(b,c,.047,1.119,.0055,1);rail(b,c,.068,1.120,.0032,15+k);return b.finish()}
function jewel(k){
 let b=builder(),glass=builder(),gm=9+k;
 const N=8,angle=Math.PI/8,q=(a,r,z)=>v(Math.cos(a)*r*.76,Math.sin(a)*r*1.28,z+.014);
 const pr=[[.171,1.139,3],[.164,1.153,1],[.156,1.169,1],[.149,1.170,3],[.144,1.176,1],[.137,1.173,1],[.130,1.164,2],[.126,1.160,2]];
 for(let i=0;i<N;i++){
  let a=i*T/N+angle,d=(i+1)*T/N+angle;
  for(let j=0;j<pr.length-1;j++){let p=pr[j],r=pr[j+1];b.quad(q(a,p[0],p[1]),q(d,p[0],p[1]),q(d,r[0],r[1]),q(a,r[0],r[1]),p[2])}
  // Dark polished reflector under the transparent gem.
  b.tri(q(a,.126,1.160),q(d,.126,1.160),v(0,0,1.174),2,[v(0,0,1),v(0,0,1),v(0,0,1)]);
  // Girdle and crown are real facets, with a small octagonal top table.
  let A=q(a,.134,1.175),D=q(d,.134,1.175),
      B=q(a,.101,1.210),C=q(d,.101,1.210),
      L=q(a,.114,1.161),R=q(d,.114,1.161);
  glass.quad(L,R,D,A,gm);
  glass.quad(A,D,C,B,gm);
  glass.tri(B,C,v(0,0,1.224),gm,[v(0,0,1),v(0,0,1),v(0,0,1)]);
 }
 // Curved miniature claws and polished beads, rather than broad triangular tabs.
 for(let i=0;i<4;i++){
  let a=i*T/4+Math.PI/4;
  b.tube([q(a,.174,1.145),q(a,.164,1.161),q(a,.147,1.181),q(a,.130,1.187)],.0052,1);
  b.tube([q(a-.095,.169,1.151),q(a,.182,1.142),q(a+.095,.169,1.151)],.0038,3);
  b.tube([q(a-.042,.142,1.182),q(a,.129,1.188),q(a+.042,.142,1.182)],.0037,1);
 }
 // Delicate paired retaining loops at the narrow ends of the bezel.
 for(let a of [Math.PI/2,Math.PI*1.5]){
  let points=Array.from({length:13},(_,j)=>{let t=j/12;return q(a+.23*Math.sin(t*T),.163+.021*Math.sin(Math.PI*t),1.153+.009*Math.sin(Math.PI*t))});
  b.tube(points,.0035,1);
 }
 return {metal:b.finish(),glass:glass.finish()}
}
const gems=[null,jewel(1),jewel(2),jewel(3)];
let cache=new Map();function meshes(ss){let key=ss[0].shape||ss.length;if(!cache.has(key)){let c=contour(ss[0].corners);cache.set(key,{plates:[plate(c,0,false),plate(c,1,false),plate(c,2,false),plate(c,3,false),plate(c,0,true)],socket:socket(c),seam:seam(c),goals:[null,goal(c,1),goal(c,2),goal(c,3)]})}return cache.get(key)}
function coreMesh(){let b=builder(),q=(a,y,r)=>v(Math.cos(a)*r,y,Math.sin(a)*r);for(let i=0;i<8;i++){let a=i*T/8,d=(i+1)*T/8;b.tri(v(0,.58,0),q(a,.20,.24),q(d,.20,.24),13);b.quad(q(a,.20,.24),q(a,-.24,.25),q(d,-.24,.25),q(d,.20,.24),13);b.tri(v(0,-.58,0),q(d,-.24,.25),q(a,-.24,.25),13)}for(let j=0;j<2;j++)b.tube(Array.from({length:65},(_,i)=>v(.31*Math.cos(i*T/32+j*Math.PI),-.51+i/64*1.02,.31*Math.sin(i*T/32+j*Math.PI))),.007,5);return b.finish()}const core=coreMesh();
let last=null;function draw(m,mat=I,o=Z,power=0,alpha=1,seed=0,cavity=0){if(last!==m.buf){last=m.buf;gl.bindBuffer(gl.ARRAY_BUFFER,m.buf);gl.vertexAttribPointer(A.aP,3,gl.FLOAT,false,28,0);gl.vertexAttribPointer(A.aN,3,gl.FLOAT,false,28,12);gl.vertexAttribPointer(A.aM,1,gl.FLOAT,false,28,24);Object.values(A).forEach(i=>gl.enableVertexAttribArray(i))}gl.uniformMatrix3fv(U.uModel,false,mat);gl.uniform3fv(U.uOffset,o);gl.uniform1f(U.uPower,power);gl.uniform1f(U.uAlpha,alpha);gl.uniform1f(U.uSeed,seed);gl.uniform1f(U.uCavity,cavity);gl.drawArrays(gl.TRIANGLES,0,m.n)}
let lost=false,verifiedFrame=false;canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});
// Attach only after all initialization succeeds. The overlay canvas stays above the model.
host.parentNode.insertBefore(canvas,host);host.style.position='relative';host.style.zIndex='1';
function dispose(){canvas.remove();try{gl.getExtension('WEBGL_lose_context')?.loseContext()}catch(e){}}
return {canvas,dispose,render(o){if(lost||gl.isContextLost())return false;let {W,H,S,CX,CY,view,slots,tiles,targets,opening,time,phase,inner,assembly,holeIndex}=o;if(!W||!H)return true;let dpi=Math.min(devicePixelRatio||1,o.renderScale||1.1,1.1),w=Math.round(W*dpi),h=Math.round(H*dpi);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniformMatrix3fv(U.uView,false,view);gl.uniform2f(U.uSize,W,H);gl.uniform2f(U.uCenter,2*CX/W-1,1-2*CY/H);gl.uniform1f(U.uScale,S);gl.uniform1f(U.uTime,time*.001);let X=v(view[0],view[3],view[6]),Y=v(view[1],view[4],view[7]),F=v(view[2],view[5],view[8]),hn=slots[holeIndex]?.normal||slots[0].normal,ap=v(dot(hn,X),dot(hn,Y),dot(hn,F));gl.uniform4f(U.uAperture,...ap,clamp(dot(ap,v(-.45,.64,.62)))*(.3+.7*Math.pow(.5+.5*Math.sin(time*.00085),2)));
function blend(on){if(on){gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false)}else{gl.disable(gl.BLEND);gl.depthMask(true)}}
function layer(ss,tt,gg,scale,fly=0,power=0,seal=-1,alpha=1,compact=false,cavity=0){if(alpha<.005)return;let m=meshes(ss),M=a=>a.map(x=>x*scale),map=new Map(tt.filter(t=>!t.sliding).map(t=>[t.slot,t])),glass=[],fading=alpha<.999;last=null;function offset(n){let a=dot(n,X),b=dot(n,Y),r=Math.hypot(a,b),dir=r>.1?add(mul(X,a/r),mul(Y,b/r)):X;return add(mul(dir,fly*(compact?.74:2.5)*scale),mul(n,fly*.13*scale))}function tile(t){let p=add(offset(t.normal),mul(t.normal,(t.lift||0)*scale)),mat=M(t.matrix),k=t.kind,seed=((t.id??t.slot??0)*.173)%1;draw(m.plates[t.fixed?4:k],mat,p,power,alpha,seed,cavity);if(k){let g=gems[k],light=(t.resonant?.92:.64)*(1-cavity);draw(g.metal,mat,p,0,alpha,seed,cavity);let args=[mat,p,light,alpha,seed,cavity];if(fading){gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);draw(g.glass,...args);gl.disable(gl.CULL_FACE)}else glass.push({depth:dot(t.normal,F),crown:g.glass,args})}}if(fading){blend(true);let entries=ss.map((s,i)=>({s,i})).sort((a,b)=>dot(a.s.normal,F)-dot(b.s.normal,F));for(let {s,i} of entries){if(!(compact&&fly>.01))draw(m.socket,M(s.matrix),offset(s.normal),power,alpha,0,cavity);let t=map.get(i);if(t)tile(t)}}else{for(let t of tt.slice().sort((a,b)=>dot(b.normal,F)-dot(a.normal,F)))tile(t);for(let i=0;i<ss.length;i++){let s=ss[i];if(!map.has(i)&&!(compact&&fly>.01))draw(m.socket,M(s.matrix),offset(s.normal),power,alpha,0,cavity)}}if(cavity<.4){for(let t of gg){let s=ss[t.slot];draw(m.goals[t.kind],M(s.matrix),offset(s.normal),.7,alpha)}if(power>.01)for(let s of ss)draw(m.seam,M(s.matrix),offset(s.normal),power,alpha);if(seal>=0&&power>.01){let s=ss[seal];draw(m.plates[0],M(s.matrix),add(offset(s.normal),mul(s.normal,-.055*scale)),power,alpha)}}if(!fading){blend(true);glass.sort((a,b)=>a.depth-b.depth);for(let g of glass){gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);draw(g.crown,...g.args);gl.disable(gl.CULL_FACE)}}blend(false)}
if(assembly&&assembly.layers.length===3){let ls=assembly.layers,p=assembly.progress,power=ease((p-.94)/.06)*(.78+.22*Math.sin(time*.012));if(assembly.settled||p>=.999){layer(ls[0].slots,ls[0].tiles,ls[0].targets,1,0,.8+.2*Math.sin(time*.012),ls[0].hole);return true}if(p<.51){let f=ease(p/.16)*(1-ease((p-.34)/.17));layer(ls[2].slots,ls[2].tiles,ls[2].targets,1,f,0,-1,1,true);if(p>.025){blend(true);draw(core,I,Z,ease((p-.025)/.13));blend(false)}}else{let shrink=1-.6156*ease((p-.49)/.19),mid=ease((p-.64)/.16),out=ease((p-.80)/.17);layer(ls[2].slots,ls[2].tiles,ls[2].targets,shrink,0,.18,ls[2].hole);blend(true);draw(core,I.map(x=>x*shrink),Z,.8);blend(false);if(p>.64)layer(ls[1].slots,ls[1].tiles,ls[1].targets,.62,1-mid,.18,ls[1].hole,ease(mid/.68));if(p>.80)layer(ls[0].slots,ls[0].tiles,ls[0].targets,1,1-out,power,ls[0].hole,ease(out/.68))}}
else if(opening>.001&&inner){let f=ease((opening-.22)/.52);layer(inner.slots,inner.tiles,f>.85?inner.targets:[],.62,0,0,-1,1,false,1-f);layer(slots,tiles,targets,1,opening,0,-1,1-ease((opening-.06)/.84))}else{layer(slots,tiles,targets,1);if(inner&&phase<2)layer(inner.slots,inner.tiles,[],.62,0,0,-1,1,false,1)}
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
