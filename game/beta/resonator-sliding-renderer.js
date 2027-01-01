/* Resonator · sculpted, weathered magitech model, no external dependencies. */
window.createAlgarSlidingRenderer=function(host){
'use strict';
const canvas=document.createElement('canvas');canvas.className='resonator-render';canvas.setAttribute('aria-hidden','true');canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
const gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false,preserveDrawingBuffer:false});
if(!gl)return null;
const vert='attribute vec3 aP,aN;attribute vec2 aUV;attribute float aMat;uniform mat3 uView,uModel;uniform vec3 uOffset;uniform vec2 uSize,uCenter;uniform float uScale,uWearSeed;varying vec3 vP,vN,vLocal,vT;varying vec2 vUV;varying float vMat;void main(){vec3 pos=aP,normal=aN;if(aMat>14.5&&aMat<16.5){vec2 center=vec2(.215*cos(uWearSeed*6.283),.215*sin(uWearSeed*6.283));vec2 d=aP.xy-center;float q=dot(d,d)/.009;float dent=max(0.,1.-q);float depth=.004*dent*dent*smoothstep(.10,.15,length(aP.xy));pos-=normalize(aP)*depth;normal=normalize(normal-vec3(d*1.55*dent,0.));}vLocal=aP;vUV=aUV;vMat=aMat;vP=uView*(uModel*pos+uOffset);vN=uView*uModel*normal;vT=uView*uModel*vec3(1.,0.,0.);float w=3.9-vP.z;float nClip=.12,fClip=12.;float depth=(fClip+nClip)/(fClip-nClip)*w-(2.*fClip*nClip)/(fClip-nClip);gl_Position=vec4(vP.x*uScale*7.8/uSize.x+uCenter.x*w,vP.y*uScale*7.8/uSize.y+uCenter.y*w,depth,w);}';
const frag="#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nvarying vec3 vP,vN,vLocal,vT;varying vec2 vUV;varying float vMat;\nuniform float uLit,uTime,uOpacity,uWearSeed,uShade,uCavity;uniform vec3 uWindow;\nuniform vec4 uAperture;\nuniform sampler2D uWearMap;\nvec3 environment(vec3 r,float rough){\n // Large soft lights rather than a narrow moving reflection stripe.\n float a=max(0.,dot(r,vec3(-.57,.64,.51))),b=max(0.,dot(r,vec3(.82,.18,.54)));\n float a2=a*a,b2=b*b;\n return vec3(.16,.17,.18)+vec3(.95,.76,.53)*mix(a2*a2,a2,rough)*.44\n +vec3(.28,.57,.67)*b2*.23;\n}\nvoid main(){\n vec3 n=normalize(vN),eye=normalize(vec3(0.,0.,3.9)-vP);\n if(vMat>17.5&&!gl_FrontFacing)n=-n;\n vec3 key=normalize(vec3(-.55,.78,.85)),fill=normalize(vec3(.75,-.18,.52));\n float nd=max(0.,dot(n,key)),nf=max(0.,dot(n,fill)),nv=max(0.,dot(n,eye));\n float fres=pow(1.-nv,4.),alpha=1.;vec3 r=reflect(-eye,n),c;\n vec2 p=vLocal.xy;\n float satin=1.;\n vec4 surface=vec4(.5,.5,.5,1.);\n if(vMat<1.5||abs(vMat-5.)<.25||abs(vMat-7.)<.25||(vMat>=15.&&vMat<17.)){\n   surface=texture2D(uWearMap,p*.87+vec2(uWearSeed,fract(uWearSeed*.618+.23)));\n   // The baked texture affects the base colour and polish only. Its position\n   // is the immutable local position of the moving plate; no camera-dependent bump.\n   satin=.57+.78*surface.r;\n }\n if(vMat>17.5){\n float wall=step(18.5,vMat);\n float depth=clamp((1.045-length(vLocal))/.29,0.,1.);\n float transmission=exp(-5.4*depth);\n float rim=pow(1.-nv,2.);\n // Light dies continuously down the real recessed walls.\n c=vec3(.0006,.001,.0014)+wall*transmission*(vec3(.029,.039,.043)*(.22+.78*nd)+vec3(.004,.009,.010)*rim);\n c+=vec3(.025,.31,.095)*smoothstep(.40,.90,uLit)*(.45+.55*rim);\n }else if(vMat<2.5||abs(vMat-5.)<.25||abs(vMat-7.)<.25||vMat>=15.){\n  bool copper=vMat<.5||abs(vMat-15.)<.25;\n  bool lockedMetal=abs(vMat-7.)<.25||abs(vMat-16.)<.25;\n  bool dark=abs(vMat-2.)<.25;\n  bool trim=abs(vMat-5.)<.25;\n  vec3 metal=copper?vec3(.72,.41,.24):lockedMetal?vec3(.48,.29,.18):dark?vec3(.035,.044,.048):trim?vec3(.68,.47,.25):vec3(.94,.73,.43);\n  float rough=clamp((copper?.78:lockedMetal?.82:dark?.94:trim?.68:.55)+(1.-surface.a)*.10,.50,.98);\n  vec3 refl=environment(r,rough);\n  vec3 diffuse=metal*(.29+.30*nd+.11*nf);\n  // The face colour comes primarily from its immutable wear map. Broad\n  // reflections cannot wash it out or turn it into a moving painted stripe.\n  vec3 F=metal+(vec3(1.)-metal)*fres*.07;\n  c=(diffuse+F*refl*(copper||lockedMetal?.20:.36))*satin;\n  if(dark)c*=.58;\n  // The gold bevel responds to the actual normal and reflects the same lights.\n  if(!copper&&!lockedMetal&&!dark&&!trim)c+=vec3(.14,.10,.045)*pow(max(0.,dot(reflect(-key,n),eye)),7.);\n }else if(vMat<3.5){\n  vec3 gem=mix(vec3(.025,.92,.44),vec3(.045,.65,1.),clamp(vUV.y,0.,1.));\n  float inner=.5+.3*sin(vUV.x*18.+vUV.y*23.);float facet=.42+.68*nd;\n  c=gem*(.28+.82*uLit)*facet+vec3(.54,.91,1.)*(fres*.30+pow(max(0.,dot(reflect(-key,n),eye)),48.)*.75)+gem*inner*.18;\n }else if(vMat<4.5||abs(vMat-6.)<.25||abs(vMat-11.)<.25){\n  float wave=.81+.19*sin(uTime*3.4+vLocal.y*11.+vLocal.x*8.);\n  float power=clamp(uLit,0.,1.);\n  c=mix(vec3(.012,.065,.078),vMat>10.5?vec3(.16,1.,.26):vec3(.11,.95,.79),power)*wave;\n  if(vMat<4.5)c*=1.22;\n }else if(vMat<11.5){\n  vec3 gem=vMat<8.5?vec3(.018,.58,1.):vMat<9.5?vec3(.24,.96,.12):vec3(1.,.075,.09);\n  c=gem*(.16+.86*uLit)*(.63+.37*nd)+vec3(.85,.96,1.)*pow(max(0.,dot(reflect(-key,n),eye)),38.)*.36;\n }else{\n  vec3 gem=vMat<12.5?vec3(.045,.65,1.):vMat<13.5?vec3(.31,1.,.13):vec3(1.,.09,.12);\n  float inner=.5+.18*sin(p.x*31.+p.y*43.);\n  float gloss=pow(max(0.,dot(reflect(-key,n),eye)),75.);\n  c=gem*(.14+.42*uLit+.15*inner)+environment(r,.21)*(.27+.5*fres)+vec3(.88,.96,1.)*gloss*.85;\n  alpha=clamp(.24+.54*fres+.22*gloss,.24,.93);\n }\n // Soft filmic rolloff: no clipped painted-looking highlights.\n c=c/(vec3(1.)+c*.26);\n vec3 colour=pow(clamp(c,0.,1.),vec3(.74))*uShade;\n if(uCavity>.001){\n   // A soft beam entering the actual open socket. Its cone and attenuation\n   // use the fragment's 3D position, not a rectangular screen mask.\n   vec3 dir=uAperture.xyz;\n   float facing=dot(normalize(vP+vec3(.00001)),dir);\n   float cone=smoothstep(.50,.995,facing);\n   float travel=length(vP-dir*1.065);\n   float falloff=exp(-3.1*travel);\n   float transmission=.045+cone*falloff*(.24+.85*uAperture.w);\n   float fade=mix(1.,transmission,uCavity);\n   colour=mix(vec3(.002,.004,.006),colour,fade);\n }\n vec2 margin=smoothstep(vec2(.68),vec2(1.16),abs(gl_FragCoord.xy*uWindow.xy-1.));float edge=1.-(1.-margin.x)*(1.-margin.y);gl_FragColor=vec4(colour,alpha*uOpacity*(1.-uWindow.z*(1.-.6*edge)));\n}";
function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
let program;try{program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vert));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,frag));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));}catch(e){console.warn('Resonator renderer:',e);return null}
host.parentNode.insertBefore(canvas,host);host.style.position='relative';host.style.zIndex='1';
gl.useProgram(program);
const A={},U={};['aP','aN','aUV','aMat'].forEach(k=>A[k]=gl.getAttribLocation(program,k));['uWindow','uView','uModel','uOffset','uSize','uCenter','uScale','uLit','uTime','uOpacity','uWearSeed','uWearMap','uShade','uCavity','uAperture'].forEach(k=>U[k]=gl.getUniformLocation(program,k));
// Packed wear atlas: R tone, G/B slope, A polish. Mipmapped, fixed to each plate.
function bakeWear(){
 const N=512,L=N*N,height=new Float32Array(L),tone=new Float32Array(L),polish=new Float32Array(L);let seed=31291;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){let i=y*N+x;let u=rand()-.5;let brushing=Math.sin(y*.57+Math.sin(x*.022)*.65)*.012;height[i]=u*.013+brushing;tone[i]=.55+u*.045+brushing*.85;polish[i]=.72+u*.10}
 const stamp=(x,y,r,d,light)=>{let ix=Math.round(x),iy=Math.round(y),R=Math.ceil(r);for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){let q=(dx*dx+dy*dy)/(r*r);if(q>=1)continue;let f=(1-q)*(1-q),i=((iy+dy+N)%N)*N+(ix+dx+N)%N;height[i]+=d*f;tone[i]+=light*f;polish[i]-=.24*f}};
 // Sparse isolated scuffs and short directional hairlines, not uniform grunge.
 for(let k=0;k<95;k++){let x=rand()*N,y=rand()*N,len=8+rand()*55,angle=(rand()-.5)*1.3,depth=.015+rand()*.035;for(let j=0;j<len;j++){let f=Math.sin(Math.PI*j/len);stamp(x+Math.cos(angle)*j,y+Math.sin(angle)*j,.85+rand()*.35,-depth*f,-.15*f)}}
 for(let k=0;k<18;k++){let x=rand()*N,y=rand()*N,r=3+rand()*6;stamp(x,y,r,-.09,-.14);stamp(x-r*.35,y-r*.35,r*.45,.025,.11)}
 for(let k=0;k<24;k++){let x=rand()*N,y=rand()*N;stamp(x,y,5+rand()*12,.012,.055)}
 let rgba=new Uint8Array(L*4),byte=x=>Math.round(Math.max(0,Math.min(1,x))*255);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){let i=y*N+x,dx=height[y*N+(x+1)%N]-height[y*N+(x+N-1)%N],dy=height[((y+1)%N)*N+x]-height[((y+N-1)%N)*N+x];rgba.set([byte(tone[i]),byte(.5-dx*2.7),byte(.5-dy*2.7),byte(polish[i])],i*4)}
 const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,rgba);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);gl.generateMipmap(gl.TEXTURE_2D);return tex
}
const wearTex=bakeWear();gl.uniform1i(U.uWearMap,0);
const T=Math.PI*2,I=[1,0,0,0,1,0,0,0,1],Z=[0,0,0],v=(x,y,z)=>[x,y,z],add=(a,b)=>a.map((n,i)=>n+b[i]),sub=(a,b)=>a.map((n,i)=>n-b[i]),mul=(a,n)=>a.map(x=>x*n),cross=(a,b)=>v(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]),unit=a=>mul(a,1/(Math.hypot(...a)||1));
const ringP=(axis,r,a,h=0)=>axis===0?v(r*Math.cos(a),r*Math.sin(a),h):axis===1?v(h,r*Math.cos(a),r*Math.sin(a)):v(r*Math.sin(a),h,r*Math.cos(a));
const offset0=.70;
function builder(){const data=[];function tri(a,b,c,mat,uv=[[0,0],[1,0],[1,1]],norms){const n=unit(cross(sub(b,a),sub(c,a)));[a,b,c].forEach((p,i)=>data.push(...p,...(norms?norms[i]:n),...uv[i],mat))}function quad(a,b,c,d,mat,uv=[[0,0],[1,0],[1,1],[0,1]],ns){tri(a,b,c,mat,[uv[0],uv[1],uv[2]],ns&&[ns[0],ns[1],ns[2]]);tri(a,c,d,mat,[uv[0],uv[2],uv[3]],ns&&[ns[0],ns[2],ns[3]])}function tube(points,r,mat,sides=4){for(let i=0;i<points.length-1;i++){let p=points[i],q=points[i+1],d=unit(sub(q,p)),u=unit(cross(d,Math.abs(d[1])>.9?v(1,0,0):v(0,1,0))),w=unit(cross(d,u));for(let j=0;j<sides;j++){let a=j*T/sides,b=(j+1)*T/sides,off=k=>add(mul(u,r*Math.cos(k)),mul(w,r*Math.sin(k)));quad(add(p,off(a)),add(p,off(b)),add(q,off(b)),add(q,off(a)),mat,[[i/points.length,j/sides],[i/points.length,(j+1)/sides],[(i+1)/points.length,(j+1)/sides],[(i+1)/points.length,j/sides]])}}}function curve(f,n,r,mat){tube(Array.from({length:n+1},(_,i)=>f(i/n)),r,mat)}function finish(){const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);return {buf,n:data.length/9}}return {tri,quad,tube,curve,finish}}
function band(b,axis,r,w,depth,segments,ornate=true){const P=(a,dr,h)=>ringP(axis,r+dr,a,h);for(let k=0;k<segments;k++){let start=k*T/segments+.014,end=(k+1)*T/segments-.014,n=4;const profile=[[-w/2,-depth*.34],[-w*.38,-depth/2],[w*.38,-depth/2],[w/2,-depth*.34],[w/2,depth*.34],[w*.38,depth/2],[-w*.38,depth/2],[-w/2,depth*.34]];for(let i=0;i<n;i++){let a=start+(end-start)*i/n,c=start+(end-start)*(i+1)/n;for(let j=0;j<profile.length;j++){let p=profile[j],q=profile[(j+1)%profile.length],mat=j===1||j===5?0:j===3||j===7?2:1;b.quad(P(a,...p),P(c,...p),P(c,...q),P(a,...q),mat,[[a/T,j/8],[c/T,j/8],[c/T,(j+1)/8],[a/T,(j+1)/8]])}}if(ornate){for(const h of [-depth*.507,depth*.507]){for(const dr of [-w*.31,w*.31])b.curve(f=>P(start+(end-start)*f,dr,h),10,.0036,1);const mid=(start+end)/2;const Q=(a,d)=>P(mid+a,d,h*1.025);const glyphs=[[[0,-.045],[0,.045],[-.022,.015],[.02,-.015]], [[-.025,-.04],[.02,.04],[.022,-.04],[-.025,.04]], [[-.025,0],[0,.043],[.025,0],[0,-.043],[-.025,0]], [[-.03,-.034],[0,.04],[.03,-.034]], [[-.025,.04],[-.025,-.04],[.025,-.04],[.025,.018],[-.025,.018]]];let g=glyphs[k%glyphs.length];b.tube(g.map(([a,d])=>Q(a,d)),.0038,5);b.curve(f=>P(start+.022+(end-start-.044)*f,w*.13,h*1.018),8,.0032,6)} } }}
function crystal(b,center,x,y,z,sx,sy,sz){let ring=(a,h,r)=>add(center,add(mul(y,h*sy),add(mul(x,Math.cos(a)*sx*r),mul(z,Math.sin(a)*sz*r))));let tip=add(center,mul(y,sy)),bottom=add(center,mul(y,-sy));for(let k=0;k<6;k++){let a=k*T/6,c=(k+1)*T/6,p=ring(a,.28,.84),q=ring(c,.28,.84),r=ring(c,-.43,1),s=ring(a,-.43,1);b.tri(tip,p,q,3,[[.5,1],[k/6,.64],[(k+1)/6,.64]]);b.quad(p,s,r,q,3,[[k/6,.64],[k/6,.28],[(k+1)/6,.28],[(k+1)/6,.64]]);b.tri(bottom,r,s,3,[[.5,0],[(k+1)/6,.28],[k/6,.28]])}}
function mount(axis,r,crystalOnly=false){const b=builder(),g=ringP(axis,r,0,0),normal=v(0,0,1),tangent=v(0,1,0),ax=v(1,0,0),G=add(g,mul(normal,.105));if(crystalOnly){crystal(b,G,tangent,normal,ax,.078,.115,.068);return b.finish()}const p=(a,rr,h)=>add(g,add(mul(normal,h),add(mul(tangent,Math.cos(a)*rr),mul(ax,Math.sin(a)*rr))));for(let i=0;i<12;i++){let a=i*T/12,c=(i+1)*T/12;for(let j=0;j<3;j++){let pr=[[.145,.01],[.135,.045],[.11,.095],[.081,.115]];let [r1,h1]=pr[j],[r2,h2]=pr[j+1];b.quad(p(a,r1,h1),p(c,r1,h1),p(c,r2,h2),p(a,r2,h2),j===1?0:1)}b.tri(p(a,.081,.115),p(c,.081,.115),add(g,mul(normal,.06)),2)}for(let i=0;i<4;i++){let a=i*T/4+.4;b.tube([p(a,.16,.01),p(a,.135,.08),p(a,.080,.15)],.013,1)}return b.finish()}
function plate(k,half){const b=builder(),mid=(k+.5)*T/8,start=k*T/8+.047,end=(k+1)*T/8-.047,lo=half===0?.85:Math.PI/2+.065,hi=half===0?Math.PI/2-.065:Math.PI-.85;const P=(a,t,r)=>v(r*Math.sin(t)*Math.cos(a),r*Math.sin(t)*Math.sin(a),r*Math.cos(t));function radius(t){return 1.135+.014*Math.sin((t-lo)/(hi-lo)*Math.PI)}const p=(a,t)=>P(a,t,radius(t));for(let i=0;i<12;i++){let a=start+(end-start)*i/12,c=start+(end-start)*(i+1)/12;for(let j=0;j<8;j++){let t=lo+(hi-lo)*j/8,q=lo+(hi-lo)*(j+1)/8;let points=[p(a,t),p(c,t),p(c,q),p(a,q)];b.quad(...points,0,[[a/T,t/Math.PI],[c/T,t/Math.PI],[c/T,q/Math.PI],[a/T,q/Math.PI]],points.map(unit));if(i===0)b.quad(p(a,t),p(a,q),P(a,q,1.075),P(a,t,1.075),1);if(i===11)b.quad(p(c,q),p(c,t),P(c,t,1.075),P(c,q,1.075),1);if(j===0)b.quad(p(c,t),p(a,t),P(a,t,1.075),P(c,t,1.075),1);if(j===7)b.quad(p(a,q),p(c,q),P(c,q,1.075),P(a,q,1.075),1)}}for(let t of [lo+.023,hi-.023])b.curve(f=>P(start+.014+(end-start-.028)*f,t,radius(t)+.005),22,.005,1);for(let a of [start+.016,end-.016])b.curve(f=>{let t=lo+.018+(hi-lo-.036)*f;return P(a,t,radius(t)+.005)},15,.004,1);
const tm=(lo+hi)/2,F=(a,t)=>P(a,t,radius(t)+.006);b.curve(f=>F(mid+.25*Math.sin(f*Math.PI),lo+.07+(hi-lo-.14)*f),20,.0033,5);b.curve(f=>F(mid-.25*Math.sin(f*Math.PI),lo+.07+(hi-lo-.14)*f),20,.0033,5);b.curve(f=>F(mid+.116*Math.cos(f*T),tm+.092*Math.sin(f*T)),30,.0035,5);b.tube([F(mid,tm-.14),F(mid,tm+.14)],.0035,5);b.tube([F(mid-.17,tm),F(mid+.17,tm)],.0035,5);for(let a of [start+.07,end-.07])for(let t of [lo+.08,hi-.08]){b.curve(f=>F(a+.013*Math.cos(f*T),t+.013*Math.sin(f*T)),9,.0055,1)}return {mesh:b.finish(),dir:v(Math.cos(mid),Math.sin(mid),half===0?.6:-.6)}}
// Reusable curved plates, with geometries taken from the actual level tessellation.
const pole=v(0,0,1),P=(a,r,radius=1)=>v(Math.sin(r)*Math.cos(a)*radius,Math.sin(r)*Math.sin(a)*radius,Math.cos(r)*radius);
const inset=(c,f)=>unit(add(mul(c,1-f),mul(pole,f)));
function edgePoints(corners,shrink,rad){return corners.map(c=>mul(inset(c,shrink),rad))}
function outline(b,corners,shrink,rad,mat,thickness=.009){let pts=edgePoints(corners,shrink,rad);for(let k=0;k<pts.length;k++){let a=pts[k],c=pts[(k+1)%pts.length];b.curve(f=>mul(unit(add(mul(a,1-f),mul(c,f))),rad),Math.max(1,Math.ceil(Math.hypot(...sub(a,c))*13)),thickness,mat)}}
function sectorSurface(b,corners,rad,shrink,mat,cut=0){let c=corners.map(v=>inset(v,shrink));for(let k=0;k<c.length;k++){let a=c[k],d=c[(k+1)%c.length];let seg=Math.max(1,Math.ceil(Math.hypot(...sub(corners[k],corners[(k+1)%corners.length]))*11));for(let i=0;i<seg;i++){let p=i/seg,q=(i+1)/seg,x=unit(add(mul(a,1-p),mul(d,p))),y=unit(add(mul(a,1-q),mul(d,q)));for(let j=0;j<6;j++){let f=j/6,g=(j+1)/6;const Q=(h,d)=>{let angle=Math.acos(h[2]),a=Math.atan2(h[1],h[0]);return P(a,cut+(angle-cut)*d,rad)};let pts=[Q(x,f),Q(y,f),Q(y,g),Q(x,g)];b.quad(...pts,mat,[[p,f],[q,f],[q,g],[p,g]],pts.map(unit))}}}}
// A continuous cast shell: every step is actual mesh geometry, not painted lines.
// Cross-section from perimeter to center: guide shoe, shoulder, bevel,
// machined border, recessed channel, raised inner face.
function polygonProfile(b,c,profile){
 for(let k=0;k<c.length;k++){
  const a=c[k],d=c[(k+1)%c.length],seg=Math.max(1,Math.ceil(Math.hypot(...sub(a,d))*11));
  const sample=(p,t)=>mul(unit(add(mul(inset(a,p[0]),1-t),mul(inset(d,p[0]),t))),p[1]);
  for(let j=0;j<profile.length-1;j++){
   let p=profile[j],q=profile[j+1];
   for(let i=0;i<seg;i++){let f=i/seg,g=(i+1)/seg;let v0=sample(p,f),v1=sample(p,g),v2=sample(q,g),v3=sample(q,f);
    const normal=(t,h)=>{let l=sample(p,Math.max(0,t-.001)),r=sample(p,Math.min(1,t+.001)),l2=sample(q,Math.max(0,t-.001)),r2=sample(q,Math.min(1,t+.001)),tangent=add(mul(sub(r,l),1-h),mul(sub(r2,l2),h));let n=unit(cross(tangent,sub(sample(q,t),sample(p,t))));return n};b.quad(v0,v1,v2,v3,p[2],[[f,j],[g,j],[g,j+1],[f,j+1]],[normal(f,0),normal(g,0),normal(g,1),normal(f,1)]);
   }
  }
 }
}
function boss(b,a,r,size=.019,base=1.078){
 const c=P(a,r,1),x=unit(cross(c,Math.abs(c[2])>.94?v(0,1,0):pole)),y=unit(cross(c,x));
 const point=(k,rad,z)=>add(mul(c,z),add(mul(x,Math.cos(k)*rad),mul(y,Math.sin(k)*rad)));
 for(let j=0;j<12;j++){let p=j*T/12,q=(j+1)*T/12;
 b.quad(point(p,size,base),point(q,size,base),point(q,size*.83,base+.008),point(p,size*.83,base+.008),1);
 b.quad(point(p,size*.83,base+.008),point(q,size*.83,base+.008),point(q,size*.62,base+.012),point(p,size*.62,base+.012),0);
 b.tri(point(p,size*.62,base+.012),point(q,size*.62,base+.012),mul(c,base+.013),1);
 }
 b.tube([add(mul(c,base+.014),mul(x,-size*.46)),add(mul(c,base+.014),mul(x,size*.46))],.0024,2);
}
function roundedLeaf(c){
 let out=[];
 for(let k=0;k<c.length;k++){
  let a=c[(k+c.length-1)%c.length],b=c[k],d=c[(k+1)%c.length],
      u=unit(add(mul(a,.12),mul(b,.88))),w=unit(add(mul(d,.12),mul(b,.88)));
  for(let j=0;j<=3;j++){let t=j/3;out.push(unit(add(add(mul(u,(1-t)*(1-t)),mul(b,2*t*(1-t))),mul(w,t*t))))}
 }
 return out
}
function makePlate(c,kind=0,fixed=false,leaf=false){
 let b=builder(),metal=fixed?7:0,base=c;if(leaf)c=roundedLeaf(c);
 polygonProfile(b,c,[[.003,.952,18],[.003,.982,19],[.019,1.015,2],[.032,1.055,5],[.043,1.080,metal],[.065,1.101,1],[.099,1.111,1],[.135,1.097,5],[.165,1.084,metal],[.22,1.085,metal]]);
 sectorSurface(b,c,1.085,.22,fixed?16:15,kind?.090:0);
 // The underside is a separate, concave shadowed metal surface. It never spans a vacant socket.
 sectorSurface(b,c,.952,.003,18,0);
 for(let k=0;k<base.length;k++){
 let corner=base[k],a=Math.atan2(corner[1],corner[0]),r=Math.acos(corner[2]),r0=r*.48;
 // Larger runes cut into the curved face by the engraved material.
  if(k%2===0)boss(b,a,r*.67,.012,1.084);
 // Short ribs terminate before the edge; fixed plates have an extra clamp.
 if(fixed){
 const x=a,r1=r*.60,span=.075;
 b.quad(P(x-span,r1-.037,1.081),P(x+span,r1-.037,1.081),P(x+span,r1+.06,1.081),P(x-span,r1+.06,1.081),1);
 b.tube([P(x-span,r1-.037,1.086),P(x+span,r1-.037,1.086),P(x+span,r1+.06,1.086),P(x-span,r1+.06,1.086),P(x-span,r1-.037,1.086)],.005,1);
 boss(b,x,r1+.025,.016,1.086);
 }
 }
 return b.finish()
}
// An open well: its walls taper inward from the real lip. There is no floor
// or dark sphere across the opening; the next shell or rear walls remain visible.
function makeSocket(c,leaf=false){
 let b=builder();if(leaf)c=roundedLeaf(c);
 polygonProfile(b,c,[[.018,1.034,1],[.045,1.022,5],[.065,.992,2],[.09,.953,19],[.13,.862,19],[.18,.759,19]]);
 outline(b,c,.048,1.013,6,.0038);
 return b.finish()
}
function medallion(kind){
 const metal=builder(),inside=builder(),glass=builder(),mat=kind===3?10:kind===2?9:8,gm=mat+4,n=kind===3?6:kind===2?4:8,angle0=kind===2?0:Math.PI/8;
 const p=(a,r,z)=>v(Math.cos(a)*r*.90,Math.sin(a)*r*1.14,z);
 // Keep the metal seat completely opaque. The glass is a separate alpha-blended
 // surface, with a reflective recessed bed and visible internal facets beneath.
 for(let k=0;k<n;k++){let a=k*T/n+angle0,c=(k+1)*T/n+angle0;
 metal.quad(p(a,.155,1.075),p(c,.155,1.075),p(c,.137,1.104),p(a,.137,1.104),1);
 metal.quad(p(a,.137,1.104),p(c,.137,1.104),p(c,.112,1.085),p(a,.112,1.085),5);
 metal.quad(p(a,.112,1.080),p(c,.112,1.080),p(c,.102,1.041),p(a,.102,1.041),2);
 metal.tri(p(a,.103,1.043),p(c,.103,1.043),v(0,0,1.04),5);
 inside.tri(p(a,.084,1.058),p(c,.084,1.058),v(0,0,1.079),mat);
 inside.quad(p(a,.084,1.058),p(c,.084,1.058),p(c,.099,1.048),p(a,.099,1.048),mat);
 metal.curve(f=>p(a+(c-a)*f,.145,1.098),6,.0023,1);
 glass.quad(p(a,.112,1.080),p(c,.112,1.080),p(c,.062,1.128),p(a,.062,1.128),gm);
 glass.tri(p(a,.062,1.128),p(c,.062,1.128),v(0,0,1.128),gm);
 glass.quad(p(a,.112,1.080),p(a,.095,1.047),p(c,.095,1.047),p(c,.112,1.080),gm);
 }
 for(let j=0;j<4;j++){let a=j*T/4+angle0;metal.tri(p(a-.18,.142,1.090),p(a+.18,.142,1.090),p(a,.193,1.065),1);metal.tube([p(a,.142,1.095),p(a,.183,1.078)],.0035,5)}
 return {metal:metal.finish(),inside:inside.finish(),glass:glass.finish()};
}
const gems=[null,medallion(1),medallion(2),medallion(3)];
function goalMesh(c,kind,details=c){let b=builder(),mat=kind===3?10:kind===2?9:8;outline(b,c,.027,1.107,1,.012);outline(b,c,.062,1.114,mat,.006);outline(b,c,.105,1.103,5,.004);for(let corner of details){let a=Math.atan2(corner[1],corner[0]),r=Math.acos(corner[2])*.81;b.tube([P(a-.10,r-.045,1.114),P(a,r+.025,1.12),P(a+.10,r-.045,1.114)],.005,1);b.curve(f=>P(a+.038*Math.cos(f*T),r+.015*Math.sin(f*T),1.121),10,.0036,mat)}return b.finish()}
let meshes=new Map();function meshSet(slots){let key=slots[0].shape||slots.length;if(meshes.has(key))return meshes.get(key);let c=slots[0].corners,leaf=slots[0].shape==='leaf',contour=leaf?roundedLeaf(c):c,m={plates:[makePlate(c,0,false,leaf),makePlate(c,1,false,leaf),makePlate(c,2,false,leaf),makePlate(c,3,false,leaf),makePlate(c,0,true,leaf)],socket:makeSocket(c,leaf),goals:[null,goalMesh(contour,1,c),goalMesh(contour,2,c),goalMesh(contour,3,c)]};meshes.set(key,m);return m}
const center=builder();crystal(center,Z,v(1,0,0),v(0,1,0),v(0,0,1),.24,.55,.24);const coreMesh=center.finish();
const coil=builder();for(let j=0;j<2;j++)coil.curve(f=>v(.32*Math.cos(f*T*2+j*Math.PI),-.48+f*.96,.32*Math.sin(f*T*2+j*Math.PI)),48,.008,4);const coilMesh=coil.finish();
const cage=builder();for(let axis=0;axis<3;axis++){band(cage,axis,.67,.075,.045,12,false);cage.curve(f=>ringP(axis,.615,f*T,.022),48,.004,6)}const cageMesh=cage.finish();
let lastBuffer=null,layerShade=1,layerCavity=0;function draw(m,matrix=I,offset=Z,lit=0,opacity=1,wearSeed=0){if(lastBuffer!==m.buf){lastBuffer=m.buf;gl.bindBuffer(gl.ARRAY_BUFFER,m.buf);gl.vertexAttribPointer(A.aP,3,gl.FLOAT,false,36,0);gl.vertexAttribPointer(A.aN,3,gl.FLOAT,false,36,12);gl.vertexAttribPointer(A.aUV,2,gl.FLOAT,false,36,24);gl.vertexAttribPointer(A.aMat,1,gl.FLOAT,false,36,32);for(let k of Object.keys(A))gl.enableVertexAttribArray(A[k]);}gl.uniform1f(U.uWearSeed,wearSeed);gl.uniform1f(U.uShade,layerShade);gl.uniform1f(U.uCavity,layerCavity);gl.uniformMatrix3fv(U.uModel,false,matrix);gl.uniform3fv(U.uOffset,offset);gl.uniform1f(U.uLit,lit);gl.uniform1f(U.uOpacity,opacity);gl.drawArrays(gl.TRIANGLES,0,m.n)}
let disposed=false;canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();disposed=true;canvas.style.display='none'});canvas.addEventListener('webglcontextrestored',()=>{disposed=true;canvas.style.display='none'});
return {canvas,render(o){if(disposed||gl.isContextLost())return false;let {W,H,S,CX,CY,view,slots,tiles,targets,opening,time,phase,complete,inner,assembly,holeIndex}=o;if(!W||!H)return true;let scale=Math.min(devicePixelRatio||1,1.1,o.renderScale||1.1),w=Math.round(W*scale),h=Math.round(H*scale);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,wearTex);gl.uniformMatrix3fv(U.uView,false,view);gl.uniform2f(U.uSize,W,H);gl.uniform2f(U.uCenter,2*CX/W-1,1-2*CY/H);gl.uniform1f(U.uScale,S/(o.cameraDivisor||Math.pow(.62,phase)));gl.uniform1f(U.uTime,(time%100000)/1000);
const right=v(view[0],view[3],view[6]),up=v(view[1],view[4],view[7]),front=v(view[2],view[5],view[8]);
const dot=(a,b)=>a.reduce((z,x,i)=>z+x*b[i],0),clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
// Direction of the free socket in camera coordinates. A broad external
// light source catches the cavity only at suitable angles, with a slow pulse.
const hn=slots[holeIndex]?.normal||slots[0].normal;
const ap=v(dot(hn,right),dot(hn,up),dot(hn,front));
const incidence=clamp((ap[0]*-.45+ap[1]*.64+ap[2]*.62-.15)/.85);
const light=incidence*(.18+.82*Math.pow(.5+.5*Math.sin(time*.00085),2));
gl.uniform4f(U.uAperture,ap[0],ap[1],ap[2],light);
function drift(n,amount){if(amount<=0)return Z;let x=dot(n,right),y=dot(n,up),len=Math.hypot(x,y);let side=len>.13?add(mul(right,x/len),mul(up,y/len)):add(mul(right,Math.cos(n[0]*12+n[1]*9)),mul(up,Math.sin(n[0]*12+n[1]*9)));return add(mul(side,amount*(2.45+.22*Math.sin(n[0]*9+n[2]*4))),add(mul(front,-amount*.36),mul(up,-amount*amount*.55)))}
function layer(ss,tt,gg,scale,fly=0,power=0,seal=-1,opacity=1,compact=false,shade=1,cavity=0){
 if(opacity<=.002)return;
 const previousShade=layerShade,previousCavity=layerCavity;layerShade=shade;layerCavity=cavity;
 const m=meshSet(ss),transform=a=>a.map(x=>x*scale),fading=opacity<.999;lastBuffer=null;
 const blend=()=>{gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)};
 const spread=n=>{if(!compact)return drift(n,fly);if(fly<=0)return Z;let x=dot(n,right),y=dot(n,up),len=Math.hypot(x,y),dir=len>.13?add(mul(right,x/len),mul(up,y/len)):add(mul(right,Math.cos(n[0]*12+n[1]*9)),mul(up,Math.sin(n[0]*12+n[1]*9)));return add(mul(dir,fly*.77*scale),mul(n,fly*.13*scale))};
 const entries=ss.map((s,i)=>({s,i,depth:dot(s.normal,front)*scale+dot(spread(s.normal),front)}));
 if(fading){entries.sort((a,b)=>a.depth-b.depth);blend();gl.depthMask(false)}
 const tileMap=new Map();for(let tile of tt){let i=Number.isInteger(tile.slot)?tile.slot:ss.findIndex(s=>dot(s.normal,tile.normal)>.999999);if(i>=0&&!tile.sliding)tileMap.set(i,tile)}
 const drawTile=tile=>{let o=add(add(mul(tile.normal,((tile.travel||0)+(tile.lift||0))*scale),mul(tile.extra||Z,scale)),Z),mat=transform(tile.matrix),pulse=tile.resonant?.70+.30*Math.sin(time*.013+tile.kind):.70;
 draw(m.plates[tile.fixed?4:cavity>.70?0:tile.kind],mat,o,Math.max(power,tile.kind?.3:0),opacity,((tile.id??tile.slot??0)*.173)%1);
 if(tile.kind&&cavity<=.70){let g=gems[tile.kind];draw(g.metal,mat,o,0,opacity);draw(g.inside,mat,o,pulse,opacity);
 if(!fading){blend();gl.depthMask(false)}gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);draw(g.glass,mat,o,pulse,opacity);gl.disable(gl.CULL_FACE);if(!fading){gl.depthMask(true);gl.disable(gl.BLEND)}}};
 const targetMap=new Map(gg.map(t=>[t.slot,t]));
 if(!fading){
   // Front-to-back draw order allows the depth buffer to reject hidden fragments.
   for(let tile of tt.slice().sort((a,b)=>dot(b.normal,front)-dot(a.normal,front)))drawTile(tile);
 }
 for(let {s,i} of entries){
   let o=spread(s.normal),tile=tileMap.get(i),lit=Math.max(power,.20);
   if(!assembly&&!transitioning&&!compact&&!tile)draw(m.socket,transform(s.matrix),o,power,opacity);
   if(fading){if(tile)drawTile(tile);let t=targetMap.get(i);if(t)draw(m.goals[t.kind],transform(s.matrix),o,t.done?.72+.28*Math.sin(time*.012+t.kind):.8,opacity)}
 }
 if(!fading)for(let t of gg){let s=ss[t.slot];draw(m.goals[t.kind],transform(s.matrix),spread(s.normal),t.done?.72+.28*Math.sin(time*.012+t.kind):.8,opacity)}
 if(seal>=0&&power>0){let s=ss[seal];draw(m.plates[0],transform(s.matrix),add(spread(s.normal),mul(s.normal,-scale*.055)),power,opacity)}
 if(fading){gl.depthMask(true);gl.disable(gl.BLEND)}
 layerShade=previousShade;layerCavity=previousCavity;
}
function core(scale,lit){let mat=I.map(x=>x*scale);draw(coreMesh,mat,Z,lit)}
function nextShell(l,scale,showTargets,opacity=1,shade=1,cavity=0){layer(l.slots,l.tiles,showTargets?l.targets:[],scale,0,0,-1,opacity,false,shade,cavity)}
const api=window.algarResonatorCamera,transitioning=!!o.transition;
function closeLayer(l){let s=l.slots[l.hole];return [...l.tiles,{matrix:s.matrix,normal:s.normal,slot:l.hole,id:99,kind:0,fixed:false}]}
function drawPhysical(l,i,travelFn,targets=[],detached=false){if(!l)return;let scale=Math.pow(.62,i),tt=(travelFn?closeLayer(l):l.tiles).map(t=>({...t,travel:travelFn?travelFn(t)/scale:0}));layer(l.slots,tt,targets,scale,0,0,-1,1,detached,1,0)}
if(assembly&&assembly.layers.length===3){
 const ls=assembly.layers,plan=assembly.plan,ms=assembly.elapsed||0;
 core(.62*.62,plan?api.coreIgnition(ms,plan).light:.95);
 for(let i=2;i>=0;i--){
  let distance=t=>assembly.settled?0:plan?(assembly.liftProgress<1?(i===2?.105*.61*.62*.62:api.parkDistance(i,t.slot,2)):api.flightDistance(plan,plan.entries[i][t.slot],ms)):0;
  const scale=Math.pow(.62,i),amount=plan?api.clearanceTime(plan,ms,i):0;
  const tt=closeLayer(ls[i]).map(t=>api.orbitPose(api.clearCore({...t,travel:distance(t)/scale},ls[i].slots,scale,view,amount),plan,i,ms,view));
  const solid=[],soft=[];
  for(const t of tt){
   const depth=dot(t.normal,front)*(1.065+t.travel)*scale;
   const fade=api.finalFade(assembly,i,t.slot,depth,scale);
   if(fade>.001)soft.push({t,fade,depth});else solid.push(t);
  }
  layer(ls[i].slots,solid,[],scale,0,0,-1,1,true);
  for(const {t,fade} of soft.sort((a,b)=>a.depth-b.depth)){
   gl.colorMask(false,false,false,false);
   layer(ls[i].slots,[t],[],scale,0,0,-1,1,true);
   gl.colorMask(true,true,true,true);
   gl.uniform3f(U.uWindow,2/w,2/h,fade);
   layer(ls[i].slots,[t],[],scale,0,0,-1,.998,true);
   gl.uniform3f(U.uWindow,0,0,0);
  }
 }
}else{
 let f=phase<2?opening:0;
 if(inner?.under)drawPhysical(inner.under,phase+2,null,[],true);
 if(inner)drawPhysical(inner,phase+1,null,[],true);
 if(phase===2)core(.62*.62,.88);
 for(let i=0;i<(o.opened||[]).length;i++)drawPhysical(o.opened[i],i,t=>api.parkDistance(i,t.slot,phase+f),[],true);
 let current={slots,tiles,hole:holeIndex};
 if(f>0)drawPhysical(current,phase,t=>.14*.61*Math.pow(.62,phase)*(1-f)+api.parkDistance(phase,t.slot,phase+1)*f,[],true);
 else if(transitioning)layer(slots,o.calibratedTiles(),[],Math.pow(.62,phase),0,0,-1,1,true);
 else drawPhysical(current,phase,null,targets);
}
return true}};
};