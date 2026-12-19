/* Resonator · sculpted, weathered magitech model, no external dependencies. */
window.createAlgarSlidingRenderer=function(host){
'use strict';
const canvas=document.createElement('canvas');canvas.className='resonator-render';canvas.setAttribute('aria-hidden','true');canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:false});
if(!gl)return null;
const vert='attribute vec3 aP,aN;attribute vec2 aUV;attribute float aMat;uniform mat3 uView,uModel;uniform vec3 uOffset;uniform vec2 uSize,uCenter;uniform float uScale;varying vec3 vP,vN,vLocal;varying vec2 vUV;varying float vMat;void main(){vLocal=aP;vUV=aUV;vMat=aMat;vP=uView*(uModel*aP+uOffset);vN=uView*uModel*aN;float w=3.9-vP.z;gl_Position=vec4(vP.x*uScale*7.8/uSize.x+uCenter.x*w,vP.y*uScale*7.8/uSize.y+uCenter.y*w,-vP.z,w);}';
const frag='#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nvarying vec3 vP,vN,vLocal;varying vec2 vUV;varying float vMat;uniform float uLit,uTime,uOpacity;uniform vec4 uRuneX[5],uRuneY[5];float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}float sdSeg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}float rune(vec2 p,float k){float d=10.;if(k<.5){d=min(sdSeg(p,vec2(0.,-.95),vec2(0.,.95)),min(sdSeg(p,vec2(-.65,.42),vec2(0.,.94)),sdSeg(p,vec2(0.,.94),vec2(.65,.42))));d=min(d,sdSeg(p,vec2(-.58,-.34),vec2(.58,-.34)));}else if(k<1.5){d=min(min(sdSeg(p,vec2(-.65,-.75),vec2(-.65,.75)),sdSeg(p,vec2(-.65,.75),vec2(.55,.14))),sdSeg(p,vec2(.55,.14),vec2(-.65,-.24)));d=min(d,sdSeg(p,vec2(-.2,-.12),vec2(.65,-.82)));}else if(k<2.5){d=min(min(sdSeg(p,vec2(0.,.95),vec2(-.68,0.)),sdSeg(p,vec2(-.68,0.),vec2(0.,-.95))),min(sdSeg(p,vec2(0.,-.95),vec2(.68,0.)),sdSeg(p,vec2(.68,0.),vec2(0.,.95))));d=min(d,sdSeg(p,vec2(-.68,0.),vec2(.68,0.)));}else if(k<3.5){d=min(sdSeg(p,vec2(-.66,-.83),vec2(.66,.83)),sdSeg(p,vec2(-.66,.83),vec2(.66,-.83)));d=min(d,sdSeg(p,vec2(0.,-.98),vec2(0.,.98)));}else{d=min(min(sdSeg(p,vec2(-.65,.84),vec2(-.65,-.84)),sdSeg(p,vec2(-.65,-.84),vec2(.65,-.84))),min(sdSeg(p,vec2(.65,-.84),vec2(.65,.18)),sdSeg(p,vec2(.65,.18),vec2(-.65,.18))));d=min(d,sdSeg(p,vec2(-.2,.84),vec2(.65,.84)));}return d;}void main(){vec3 n=normalize(vN),eye=normalize(vec3(0,0,3.9)-vP);if(dot(n,eye)<0.)n=-n;vec3 key=normalize(vec3(-.48,.78,1.)),rim=normalize(vec3(.8,.3,-.6));float nd=max(0.,dot(n,key)),rr=max(0.,dot(n,rim)),fr=pow(1.-max(0.,dot(n,eye)),3.);float grit=noise(vLocal.xy*58.+vLocal.z*41.),pat=noise(vLocal.xy*12.+vLocal.z*17.),fine=noise(vLocal.xy*92.+vLocal.z*63.);float alpha=1.;float age=noise(vLocal.xy*27.+vLocal.z*19.),pore=noise(vLocal.xy*62.+vLocal.z*41.);float oxid=smoothstep(.55,.82,age*.72+pat*.28);float brushed=noise(vec2(vLocal.x*36.+vLocal.y*15.,vLocal.y*78.+vLocal.z*47.));float pits=smoothstep(.78,.97,pore);float spec=pow(max(0.,dot(reflect(-key,n),eye)),24.);float strip=pow(max(0.,1.-abs(reflect(-eye,n).y-.45)*2.5),5.);vec3 c;vec3 darkMetal=vec3(.17,.18,.18),warmMetal=vec3(.24,.22,.185),edgeMetal=vec3(.36,.34,.29);float light=.38+.84*nd+.20*rr;float grain=.988+.012*grit+.005*fine+.007*brushed-.010*pits;float broad=pow(max(0.,dot(reflect(-key,n),eye)),7.);if(vMat<.5||vMat>=15.){bool engraved=vMat>=15.;bool locked=engraved&&(abs(vMat-16.)<.25||abs(vMat-18.)<.25);vec3 base=mix(darkMetal,vec3(.20,.205,.20),pat*.22);base=mix(base,vec3(.12,.16,.15),oxid*.10);if(locked)base=mix(base,vec3(.20,.115,.08),smoothstep(.42,.79,age)*.40);c=base*light*grain+vec3(.45,.48,.47)*(broad*.095+spec*.085+fr*.045);}else if(vMat<1.5){vec3 base=mix(warmMetal,edgeMetal,.25+.13*pat);c=base*light*grain+vec3(.48,.46,.39)*(broad*.15+spec*.29+fr*.12);}else if(vMat<2.5){c=mix(vec3(.033,.039,.037),vec3(.073,.075,.065),pat)*(.55+.55*nd)+vec3(.08,.095,.086)*fr*.10;}else if(vMat<3.5){float h=clamp(vUV.y,0.,1.);vec3 gem=mix(vec3(.04,.77,.39),vec3(.08,.40,.88),h);float facet=.55+.65*nd+.32*rr;float inner=noise(vUV*vec2(13.,20.));float crack=pow(max(0.,1.-abs(noise(vUV*vec2(9.,13.))-.5)*8.),10.);c=gem*facet*(.43+.58*uLit)+vec3(.45,.91,.92)*(spec*.85+fr*.42+crack*.21+inner*.10)*(.65+.35*uLit);}else if(vMat<4.5){c=mix(vec3(.025,.16,.17),vec3(.39,1.,.79),uLit)*(.8+.2*sin(uTime*2.+vUV.x*9.));}else if(vMat<5.5){c=mix(vec3(.17,.15,.115),vec3(.32,.28,.21),.35+.65*nd)*(.92+.08*brushed)+vec3(.30,.26,.18)*spec*.18;}else if(vMat<6.5){c=mix(vec3(.035,.12,.15),vec3(.18,.84,.70),uLit)*(.75+.25*sin(uTime*3.+vUV.x*12.));}else if(vMat<7.5){vec3 rust=mix(darkMetal,vec3(.23,.12,.075),smoothstep(.42,.79,age)*.55);c=rust*light*grain+vec3(.28,.28,.24)*(broad*.08+spec*.10);}else if(vMat<8.5){c=mix(vec3(.10,.19,.24),vec3(.015,.64,1.),uLit)*(.65+.35*nd)+vec3(.45,.75,.9)*spec;}else if(vMat<9.5){c=mix(vec3(.18,.22,.11),vec3(.55,1.,.035),uLit)*(.65+.35*nd)+vec3(.75,.9,.4)*spec;}else if(vMat<10.5){c=mix(vec3(.28,.035,.045),vec3(1.,.12,.085),uLit)*(.65+.35*nd)+vec3(1.,.65,.55)*spec;}else if(vMat<11.5){float wave=.70+.30*sin(uTime*8.+vLocal.x*15.+vLocal.y*18.);c=mix(vec3(.035,.15,.24),vec3(.24,1.,.76),.5+.5*sin(uTime*3.+vLocal.y*7.))*uLit*wave*1.42;}else{vec3 gem=vMat<12.5?vec3(.06,.68,1.):vMat<13.5?vec3(.59,1.,.08):vec3(1.,.12,.10);float clarity=pow(max(0.,dot(n,eye)),.65);float reflectance=pow(1.-max(0.,dot(n,eye)),3.);float inner=noise(vLocal.xy*93.+vec2(vLocal.z*31.));float caustic=pow(max(0.,1.-abs(noise(vLocal.xy*48.)-.5)*8.),5.);float gloss=pow(max(0.,dot(reflect(-key,n),eye)),80.);c=gem*(.14+.43*uLit+.16*inner+.19*caustic)+vec3(.88,.96,1.)*(gloss*.8+reflectance*.42+strip*.10)+gem*spec*.19;alpha=clamp(.24+.52*reflectance+.17*spec+.12*caustic,.24,.93);}if(vMat<1.5||abs(vMat-7.)<.25||vMat>=15.){float cut=0.,inlay=0.;for(int j=0;j<5;j++){vec4 rx=uRuneX[j],ry=uRuneY[j];if(ry.w>.001){vec2 p=vec2(dot(vLocal,rx.xyz)/.235,dot(vLocal,ry.xyz)/.122);if(abs(p.x)<1.17&&abs(p.y)<1.17&&vLocal.z>.7){float variant=mod(rx.w,5.);float notch=mod(floor(rx.w/5.),7.)/6.;float d=rune(p,variant);d=min(d,sdSeg(p,vec2(-.83,0.),vec2(.83,0.)));float y=-.69+.38*notch;d=min(d,sdSeg(p,vec2(-.75,y),vec2(-.57,y+.12)));d=min(d,sdSeg(p,vec2(.57,-y-.12),vec2(.75,-y)));cut=max(cut,(1.-smoothstep(.043,.082,d))*ry.w);inlay=max(inlay,(1.-smoothstep(.016,.040,d))*ry.w);}}}c=mix(c,c*.34,cut*.86);c+=vec3(.105,.099,.075)*inlay*(.52+.48*nd);}c+=vec3(.025,.075,.065)*uLit*max(0.,1.-length(vP)*.6);gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.88)),alpha*uOpacity);}';
function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
let program;try{program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vert));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,frag));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));}catch(e){console.warn('Resonator renderer:',e);return null}
host.parentNode.insertBefore(canvas,host);host.style.position='relative';host.style.zIndex='1';
gl.useProgram(program);
const A={},U={};['aP','aN','aUV','aMat'].forEach(k=>A[k]=gl.getAttribLocation(program,k));['uView','uModel','uOffset','uSize','uCenter','uScale','uLit','uTime','uOpacity','uRuneX[0]','uRuneY[0]'].forEach(k=>U[k]=gl.getUniformLocation(program,k));
const T=Math.PI*2,I=[1,0,0,0,1,0,0,0,1],Z=[0,0,0],v=(x,y,z)=>[x,y,z],add=(a,b)=>a.map((n,i)=>n+b[i]),sub=(a,b)=>a.map((n,i)=>n-b[i]),mul=(a,n)=>a.map(x=>x*n),cross=(a,b)=>v(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]),unit=a=>mul(a,1/(Math.hypot(...a)||1));
const ringP=(axis,r,a,h=0)=>axis===0?v(r*Math.cos(a),r*Math.sin(a),h):axis===1?v(h,r*Math.cos(a),r*Math.sin(a)):v(r*Math.sin(a),h,r*Math.cos(a));
const offset0=.70;
function builder(){const data=[];function tri(a,b,c,mat,uv=[[0,0],[1,0],[1,1]],norms){const n=unit(cross(sub(b,a),sub(c,a)));[a,b,c].forEach((p,i)=>data.push(...p,...(norms?norms[i]:n),...uv[i],mat))}function quad(a,b,c,d,mat,uv=[[0,0],[1,0],[1,1],[0,1]],ns){tri(a,b,c,mat,[uv[0],uv[1],uv[2]],ns&&[ns[0],ns[1],ns[2]]);tri(a,c,d,mat,[uv[0],uv[2],uv[3]],ns&&[ns[0],ns[2],ns[3]])}function tube(points,r,mat,sides=4){for(let i=0;i<points.length-1;i++){let p=points[i],q=points[i+1],d=unit(sub(q,p)),u=unit(cross(d,Math.abs(d[1])>.9?v(1,0,0):v(0,1,0))),w=unit(cross(d,u));for(let j=0;j<sides;j++){let a=j*T/sides,b=(j+1)*T/sides,off=k=>add(mul(u,r*Math.cos(k)),mul(w,r*Math.sin(k)));quad(add(p,off(a)),add(p,off(b)),add(q,off(b)),add(q,off(a)),mat,[[i/points.length,j/sides],[i/points.length,(j+1)/sides],[(i+1)/points.length,(j+1)/sides],[(i+1)/points.length,j/sides]])}}}function curve(f,n,r,mat){tube(Array.from({length:n+1},(_,i)=>f(i/n)),r,mat)}function finish(){const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);return {buf,n:data.length/9}}return {tri,quad,tube,curve,finish}}
function band(b,axis,r,w,depth,segments,ornate=true){const P=(a,dr,h)=>ringP(axis,r+dr,a,h);for(let k=0;k<segments;k++){let start=k*T/segments+.014,end=(k+1)*T/segments-.014,n=10;const profile=[[-w/2,-depth*.34],[-w*.38,-depth/2],[w*.38,-depth/2],[w/2,-depth*.34],[w/2,depth*.34],[w*.38,depth/2],[-w*.38,depth/2],[-w/2,depth*.34]];for(let i=0;i<n;i++){let a=start+(end-start)*i/n,c=start+(end-start)*(i+1)/n;for(let j=0;j<profile.length;j++){let p=profile[j],q=profile[(j+1)%profile.length],mat=j===1||j===5?0:j===3||j===7?2:1;b.quad(P(a,...p),P(c,...p),P(c,...q),P(a,...q),mat,[[a/T,j/8],[c/T,j/8],[c/T,(j+1)/8],[a/T,(j+1)/8]])}}if(ornate){for(const h of [-depth*.507,depth*.507]){for(const dr of [-w*.31,w*.31])b.curve(f=>P(start+(end-start)*f,dr,h),10,.0036,1);const mid=(start+end)/2;const Q=(a,d)=>P(mid+a,d,h*1.025);const glyphs=[[[0,-.045],[0,.045],[-.022,.015],[.02,-.015]], [[-.025,-.04],[.02,.04],[.022,-.04],[-.025,.04]], [[-.025,0],[0,.043],[.025,0],[0,-.043],[-.025,0]], [[-.03,-.034],[0,.04],[.03,-.034]], [[-.025,.04],[-.025,-.04],[.025,-.04],[.025,.018],[-.025,.018]]];let g=glyphs[k%glyphs.length];b.tube(g.map(([a,d])=>Q(a,d)),.0038,5);b.curve(f=>P(start+.022+(end-start-.044)*f,w*.13,h*1.018),8,.0032,6)} } }}
function crystal(b,center,x,y,z,sx,sy,sz){let ring=(a,h,r)=>add(center,add(mul(y,h*sy),add(mul(x,Math.cos(a)*sx*r),mul(z,Math.sin(a)*sz*r))));let tip=add(center,mul(y,sy)),bottom=add(center,mul(y,-sy));for(let k=0;k<6;k++){let a=k*T/6,c=(k+1)*T/6,p=ring(a,.28,.84),q=ring(c,.28,.84),r=ring(c,-.43,1),s=ring(a,-.43,1);b.tri(tip,p,q,3,[[.5,1],[k/6,.64],[(k+1)/6,.64]]);b.quad(p,s,r,q,3,[[k/6,.64],[k/6,.28],[(k+1)/6,.28],[(k+1)/6,.64]]);b.tri(bottom,r,s,3,[[.5,0],[(k+1)/6,.28],[k/6,.28]])}}
function mount(axis,r,crystalOnly=false){const b=builder(),g=ringP(axis,r,0,0),normal=v(0,0,1),tangent=v(0,1,0),ax=v(1,0,0),G=add(g,mul(normal,.105));if(crystalOnly){crystal(b,G,tangent,normal,ax,.078,.115,.068);return b.finish()}const p=(a,rr,h)=>add(g,add(mul(normal,h),add(mul(tangent,Math.cos(a)*rr),mul(ax,Math.sin(a)*rr))));for(let i=0;i<12;i++){let a=i*T/12,c=(i+1)*T/12;for(let j=0;j<3;j++){let pr=[[.145,.01],[.135,.045],[.11,.095],[.081,.115]];let [r1,h1]=pr[j],[r2,h2]=pr[j+1];b.quad(p(a,r1,h1),p(c,r1,h1),p(c,r2,h2),p(a,r2,h2),j===1?0:1)}b.tri(p(a,.081,.115),p(c,.081,.115),add(g,mul(normal,.06)),2)}for(let i=0;i<4;i++){let a=i*T/4+.4;b.tube([p(a,.16,.01),p(a,.135,.08),p(a,.080,.15)],.013,1)}return b.finish()}
function plate(k,half){const b=builder(),mid=(k+.5)*T/8,start=k*T/8+.047,end=(k+1)*T/8-.047,lo=half===0?.85:Math.PI/2+.065,hi=half===0?Math.PI/2-.065:Math.PI-.85;const P=(a,t,r)=>v(r*Math.sin(t)*Math.cos(a),r*Math.sin(t)*Math.sin(a),r*Math.cos(t));function radius(t){return 1.135+.014*Math.sin((t-lo)/(hi-lo)*Math.PI)}const p=(a,t)=>P(a,t,radius(t));for(let i=0;i<12;i++){let a=start+(end-start)*i/12,c=start+(end-start)*(i+1)/12;for(let j=0;j<8;j++){let t=lo+(hi-lo)*j/8,q=lo+(hi-lo)*(j+1)/8;let points=[p(a,t),p(c,t),p(c,q),p(a,q)];b.quad(...points,0,[[a/T,t/Math.PI],[c/T,t/Math.PI],[c/T,q/Math.PI],[a/T,q/Math.PI]],points.map(unit));if(i===0)b.quad(p(a,t),p(a,q),P(a,q,1.075),P(a,t,1.075),1);if(i===11)b.quad(p(c,q),p(c,t),P(c,t,1.075),P(c,q,1.075),1);if(j===0)b.quad(p(c,t),p(a,t),P(a,t,1.075),P(c,t,1.075),1);if(j===7)b.quad(p(a,q),p(c,q),P(c,q,1.075),P(a,q,1.075),1)}}for(let t of [lo+.023,hi-.023])b.curve(f=>P(start+.014+(end-start-.028)*f,t,radius(t)+.005),22,.005,1);for(let a of [start+.016,end-.016])b.curve(f=>{let t=lo+.018+(hi-lo-.036)*f;return P(a,t,radius(t)+.005)},15,.004,1);
const tm=(lo+hi)/2,F=(a,t)=>P(a,t,radius(t)+.006);b.curve(f=>F(mid+.25*Math.sin(f*Math.PI),lo+.07+(hi-lo-.14)*f),20,.0033,5);b.curve(f=>F(mid-.25*Math.sin(f*Math.PI),lo+.07+(hi-lo-.14)*f),20,.0033,5);b.curve(f=>F(mid+.116*Math.cos(f*T),tm+.092*Math.sin(f*T)),30,.0035,5);b.tube([F(mid,tm-.14),F(mid,tm+.14)],.0035,5);b.tube([F(mid-.17,tm),F(mid+.17,tm)],.0035,5);for(let a of [start+.07,end-.07])for(let t of [lo+.08,hi-.08]){b.curve(f=>F(a+.013*Math.cos(f*T),t+.013*Math.sin(f*T)),9,.0055,1)}return {mesh:b.finish(),dir:v(Math.cos(mid),Math.sin(mid),half===0?.6:-.6)}}
// Reusable curved plates, with geometries taken from the actual level tessellation.
const pole=v(0,0,1),P=(a,r,radius=1)=>v(Math.sin(r)*Math.cos(a)*radius,Math.sin(r)*Math.sin(a)*radius,Math.cos(r)*radius);
const inset=(c,f)=>unit(add(mul(c,1-f),mul(pole,f)));
function edgePoints(corners,shrink,rad){return corners.map(c=>mul(inset(c,shrink),rad))}
function outline(b,corners,shrink,rad,mat,thickness=.009){let pts=edgePoints(corners,shrink,rad);for(let k=0;k<pts.length;k++){let a=pts[k],c=pts[(k+1)%pts.length];b.curve(f=>mul(unit(add(mul(a,1-f),mul(c,f))),rad),12,thickness,mat)}}
function sectorSurface(b,corners,rad,shrink,mat,cut=0){let c=corners.map(v=>inset(v,shrink));for(let k=0;k<c.length;k++){let a=c[k],d=c[(k+1)%c.length];for(let i=0;i<14;i++){let p=i/14,q=(i+1)/14,x=unit(add(mul(a,1-p),mul(d,p))),y=unit(add(mul(a,1-q),mul(d,q)));for(let j=0;j<9;j++){let f=j/9,g=(j+1)/9;const Q=(h,d)=>{let angle=Math.acos(h[2]),a=Math.atan2(h[1],h[0]);return P(a,cut+(angle-cut)*d,rad)};let pts=[Q(x,f),Q(y,f),Q(y,g),Q(x,g)];b.quad(...pts,mat,[[p,f],[q,f],[q,g],[p,g]],pts.map(unit))}}}}
// A continuous cast shell: every step is actual mesh geometry, not painted lines.
// Cross-section from perimeter to center: guide shoe, shoulder, bevel,
// machined border, recessed channel, raised inner face.
function polygonProfile(b,c,profile){
 const seg=14;
 for(let k=0;k<c.length;k++){
  const a=c[k],d=c[(k+1)%c.length];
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
function makePlate(c,kind=0,fixed=false){
 let b=builder(),metal=fixed?7:0;
 polygonProfile(b,c,[[.048,1.025,2],[.048,1.050,metal],[.066,1.069,1],[.105,1.082,1],[.145,1.082,0],[.174,1.060,2],[.213,1.060,1],[.242,1.080,metal],[.28,1.080,metal]]);
 sectorSurface(b,c,1.080,.28,15+(fixed?1:0)+(c.length===3?2:0),.112);
 // The circular central relief is cut into the same curved plate.
 if(!kind){
 for(let j=0;j<32;j++){let a=j*T/32,d=(j+1)*T/32;
 const pr=[[.112,1.080,1],[.099,1.066,2],[.084,1.066,1],[.068,1.077,metal],[0,1.077,metal]];
 for(let k=0;k<pr.length-1;k++){let p=pr[k],q=pr[k+1];b.quad(P(a,p[0],p[1]),P(d,p[0],p[1]),P(d,q[0],q[1]),P(a,q[0],q[1]),p[2])}}
 }
 for(let k=0;k<c.length;k++){
 let corner=c[k],a=Math.atan2(corner[1],corner[0]),r=Math.acos(corner[2]),r0=r*.48;
 // Larger runes cut into the curved face by the engraved material.
  boss(b,a,r*.75,.018,1.078);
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
function makeSocket(c){
 let b=builder();sectorSurface(b,c,.85,.025,2);
 polygonProfile(b,c,[[.018,.855,2],[.018,.967,0],[.038,1.005,1],[.076,1.015,1],[.109,.978,2],[.155,.978,0],[.196,.914,2],[.24,.914,2]]);
 outline(b,c,.124,.982,6,.004);
 for(let corner of c){let a=Math.atan2(corner[1],corner[0]),r=Math.acos(corner[2]);b.curve(f=>P(a,.075+(r*.68-.075)*f,.925),12,.006,6);boss(b,a,r*.58,.014,.919)}
 return b.finish()
}
function medallion(kind){
 const metal=builder(),inside=builder(),glass=builder(),mat=kind===3?10:kind===2?9:8,gm=mat+4,n=kind===3?6:kind===2?4:8,angle0=kind===2?Math.PI/4:Math.PI/8;
 const p=(a,r,z)=>v(Math.cos(a)*r,Math.sin(a)*r,z);
 // Keep the metal seat completely opaque. The glass is a separate alpha-blended
 // surface, with a reflective recessed bed and visible internal facets beneath.
 for(let k=0;k<n;k++){let a=k*T/n+angle0,c=(k+1)*T/n+angle0;
 metal.quad(p(a,.155,1.075),p(c,.155,1.075),p(c,.137,1.091),p(a,.137,1.091),1);
 metal.quad(p(a,.137,1.091),p(c,.137,1.091),p(c,.112,1.080),p(a,.112,1.080),5);
 metal.quad(p(a,.112,1.080),p(c,.112,1.080),p(c,.102,1.041),p(a,.102,1.041),2);
 metal.tri(p(a,.103,1.043),p(c,.103,1.043),v(0,0,1.04),5);
 inside.tri(p(a,.084,1.058),p(c,.084,1.058),v(0,0,1.079),mat);
 inside.quad(p(a,.084,1.058),p(c,.084,1.058),p(c,.099,1.048),p(a,.099,1.048),mat);
 metal.curve(f=>p(a+(c-a)*f,.145,1.089),6,.0023,1);
 glass.quad(p(a,.112,1.080),p(c,.112,1.080),p(c,.068,1.108),p(a,.068,1.108),gm);
 glass.tri(p(a,.068,1.108),p(c,.068,1.108),v(0,0,1.108),gm);
 glass.quad(p(a,.112,1.080),p(a,.095,1.047),p(c,.095,1.047),p(c,.112,1.080),gm);
 }
 for(let j=0;j<4;j++){let a=j*T/4+angle0;metal.tri(p(a-.18,.142,1.090),p(a+.18,.142,1.090),p(a,.193,1.065),1);metal.tube([p(a,.142,1.095),p(a,.183,1.078)],.0035,5)}
 return {metal:metal.finish(),inside:inside.finish(),glass:glass.finish()};
}
const gems=[null,medallion(1),medallion(2),medallion(3)];
function goalMesh(c,kind){let b=builder(),mat=kind===3?10:kind===2?9:8;outline(b,c,.027,1.107,1,.012);outline(b,c,.062,1.114,mat,.006);outline(b,c,.105,1.103,5,.004);for(let corner of c){let a=Math.atan2(corner[1],corner[0]),r=Math.acos(corner[2])*.81;b.tube([P(a-.10,r-.045,1.114),P(a,r+.025,1.12),P(a+.10,r-.045,1.114)],.005,1);b.curve(f=>P(a+.038*Math.cos(f*T),r+.015*Math.sin(f*T),1.121),10,.0036,mat)}return b.finish()}
let meshes=new Map();function meshSet(slots){let key=slots.length;if(meshes.has(key))return meshes.get(key);let c=slots[0].corners,m={plates:[makePlate(c),makePlate(c,1),makePlate(c,2),makePlate(c,3),makePlate(c,0,true)],socket:makeSocket(c),seams:(()=>{let b=builder();outline(b,c,0,1.066,11,.013);return b.finish()})(),goals:[null,goalMesh(c,1),goalMesh(c,2),goalMesh(c,3)]};meshes.set(key,m);return m}
const center=builder();crystal(center,Z,v(1,0,0),v(0,1,0),v(0,0,1),.24,.55,.24);const coreMesh=center.finish();
const coil=builder();for(let j=0;j<2;j++)coil.curve(f=>v(.32*Math.cos(f*T*2+j*Math.PI),-.48+f*.96,.32*Math.sin(f*T*2+j*Math.PI)),48,.008,4);const coilMesh=coil.finish();
const zeroRunes=new Float32Array(20);let activeRunes=false;
function draw(m,matrix=I,offset=Z,lit=0,opacity=1,runes=null){if(runes||activeRunes){gl.uniform4fv(U['uRuneX[0]'],runes?.x||zeroRunes);gl.uniform4fv(U['uRuneY[0]'],runes?.y||zeroRunes);activeRunes=!!runes;}gl.bindBuffer(gl.ARRAY_BUFFER,m.buf);gl.vertexAttribPointer(A.aP,3,gl.FLOAT,false,36,0);gl.vertexAttribPointer(A.aN,3,gl.FLOAT,false,36,12);gl.vertexAttribPointer(A.aUV,2,gl.FLOAT,false,36,24);gl.vertexAttribPointer(A.aMat,1,gl.FLOAT,false,36,32);for(let k of Object.keys(A))gl.enableVertexAttribArray(A[k]);gl.uniformMatrix3fv(U.uModel,false,matrix);gl.uniform3fv(U.uOffset,offset);gl.uniform1f(U.uLit,lit);gl.uniform1f(U.uOpacity,opacity);gl.drawArrays(gl.TRIANGLES,0,m.n)}
// An edge has one canonical coordinate system for both of its plates.
// Transform the shared axes into each tile's own local space, so camera motion
// and sliding never make an engraving drift across its metal.
const edgeCache=new WeakMap();
function sharedEdges(ss){let cached=edgeCache.get(ss);if(cached)return cached;
 const dot3=(a,b)=>a.reduce((z,x,i)=>z+x*b[i],0),world=(m,p)=>[m[0]*p[0]+m[3]*p[1]+m[6]*p[2],m[1]*p[0]+m[4]*p[1]+m[7]*p[2],m[2]*p[0]+m[5]*p[1]+m[8]*p[2]];
 const corners=ss.map(s=>s.corners.map(c=>world(s.matrix,c))),edges=ss.map(()=>[]);
 for(let i=0;i<ss.length;i++)for(let j=i+1;j<ss.length;j++){let common=corners[i].filter(a=>corners[j].some(b=>dot3(a,b)>.999999));if(common.length!==2)continue;
 const mid=unit(add(common[0],common[1])),x=unit(sub(ss[j].normal,ss[i].normal)),y=unit(cross(mid,x));
 edges[i].push({other:j,x,y,lo:i,hi:j});edges[j].push({other:i,x,y,lo:i,hi:j});
 }
 edgeCache.set(ss,edges);return edges
}
function plateRunes(ss,tt){const edges=sharedEdges(ss),bySlot=new Map(tt.filter(t=>Number.isInteger(t.slot)).map(t=>[t.slot,t])),out=new Map();
 for(let t of tt){if(!Number.isInteger(t.slot))continue;let x=new Float32Array(20),y=new Float32Array(20),k=0,m=t.runeMatrix||t.matrix;
 const local=a=>[m[0]*a[0]+m[1]*a[1]+m[2]*a[2],m[3]*a[0]+m[4]*a[1]+m[5]*a[2],m[6]*a[0]+m[7]*a[1]+m[8]*a[2]];
 for(let e of edges[t.slot]){let other=bySlot.get(e.other);if(!other)continue;let fade=Math.min(t.runeFresh??1,other.runeFresh??1);if(fade<=.001)continue;
 let low=bySlot.get(e.lo).id,high=bySlot.get(e.hi).id,seed=(low*23+high*11+e.lo*3+e.hi)%35;
 x.set([...local(e.x),seed],4*k);y.set([...local(e.y),fade],4*k);k++;}
 if(k)out.set(t,{x,y});
 }
 return out
}
let disposed=false;canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();disposed=true;canvas.style.display='none'});canvas.addEventListener('webglcontextrestored',()=>{disposed=true;canvas.style.display='none'});
return {canvas,render(o){if(disposed||gl.isContextLost())return false;let {W,H,S,CX,CY,view,slots,tiles,targets,opening,time,complete,inner,assembly}=o;if(!W||!H)return true;let scale=Math.min(devicePixelRatio||1,1.6),w=Math.round(W*scale),h=Math.round(H*scale);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);gl.uniformMatrix3fv(U.uView,false,view);gl.uniform2f(U.uSize,W,H);gl.uniform2f(U.uCenter,2*CX/W-1,1-2*CY/H);gl.uniform1f(U.uScale,S);gl.uniform1f(U.uTime,(time%100000)/1000);
const right=v(view[0],view[3],view[6]),up=v(view[1],view[4],view[7]),front=v(view[2],view[5],view[8]);
const dot=(a,b)=>a.reduce((z,x,i)=>z+x*b[i],0),clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
function drift(n,amount){if(amount<=0)return Z;let x=dot(n,right),y=dot(n,up),len=Math.hypot(x,y);let side=len>.13?add(mul(right,x/len),mul(up,y/len)):add(mul(right,Math.cos(n[0]*12+n[1]*9)),mul(up,Math.sin(n[0]*12+n[1]*9)));return add(mul(side,amount*(2.45+.22*Math.sin(n[0]*9+n[2]*4))),add(mul(front,-amount*.36),mul(up,-amount*amount*.55)))}
function layer(ss,tt,gg,scale,fly=0,power=0,seal=-1,opacity=1){
 if(opacity<=.002)return;
 const m=meshSet(ss),transform=a=>a.map(x=>x*scale),fading=opacity<.999,runeMap=plateRunes(ss,tt);
 const blend=()=>{gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)};
 const entries=ss.map((s,i)=>({s,i,depth:dot(s.normal,front)*scale+dot(drift(s.normal,fly),front)}));
 if(fading){entries.sort((a,b)=>a.depth-b.depth);blend();gl.depthMask(false)}
 const tileMap=new Map();for(let tile of tt){let i=Number.isInteger(tile.slot)?tile.slot:ss.findIndex(s=>dot(s.normal,tile.normal)>.999999);if(i>=0&&!tile.sliding)tileMap.set(i,tile)}
 const drawTile=tile=>{let o=drift(tile.normal,fly),mat=transform(tile.matrix),pulse=tile.resonant?.70+.30*Math.sin(time*.013+tile.kind):.70;
 draw(m.plates[tile.fixed?4:tile.kind],mat,o,tile.kind?.3:0,opacity,runeMap.get(tile)||null);
 if(tile.kind){let g=gems[tile.kind];draw(g.metal,mat,o,0,opacity);draw(g.inside,mat,o,pulse,opacity);
 if(!fading){blend();gl.depthMask(false)}gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);draw(g.glass,mat,o,pulse,opacity);gl.disable(gl.CULL_FACE);if(!fading){gl.depthMask(true);gl.disable(gl.BLEND)}}};
 const targetMap=new Map(gg.map(t=>[t.slot,t]));
 for(let {s,i} of entries){let o=drift(s.normal,fly);draw(m.socket,transform(s.matrix),o,complete?1:.35,opacity);if(power>0)draw(m.seams,transform(s.matrix),o,power,opacity);
 if(fading){let tile=tileMap.get(i);if(tile)drawTile(tile);let t=targetMap.get(i);if(t)draw(m.goals[t.kind],transform(s.matrix),o,t.done?.72+.28*Math.sin(time*.012+t.kind):.8,opacity)}
 }
 if(!fading){for(let tile of tt)drawTile(tile);for(let t of gg){let s=ss[t.slot];draw(m.goals[t.kind],transform(s.matrix),drift(s.normal,fly),t.done?.72+.28*Math.sin(time*.012+t.kind):.8,opacity)}}
 if(seal>=0&&power>0){let s=ss[seal];draw(m.plates[0],transform(s.matrix),add(drift(s.normal,fly),mul(s.normal,-scale*.055)),power,opacity)}
 if(fading){gl.depthMask(true);gl.disable(gl.BLEND)}
}
if(assembly&&assembly.layers.length===3){
 const p=assembly.progress,ls=assembly.layers,shrink=ease(p/.31),innerScale=1-(1-.3844)*shrink,mid=ease((p-.20)/.38),outer=ease((p-.48)/.44),power=ease((p-.83)/.17)*(.78+.22*Math.sin(time*.018));
 draw(coreMesh,I.map(x=>x*.32),Z,.7+power*.3);draw(coilMesh,I.map(x=>x*.32),Z,.7+power*.3);
 layer(ls[2].slots,ls[2].tiles,ls[2].targets,innerScale,0,power,ls[2].hole);
 if(p>.20)layer(ls[1].slots,ls[1].tiles,ls[1].targets,.62,1-mid,power,ls[1].hole,ease(mid/.65));
 if(p>.48)layer(ls[0].slots,ls[0].tiles,ls[0].targets,1,1-outer,power,ls[0].hole,ease(outer/.65));
}else{
 draw(coreMesh,I,Z,complete?1:.25);draw(coilMesh,I,Z,complete?1:.25);
 if(inner)layer(inner.slots,inner.tiles,inner.targets,.62);
 layer(slots,tiles,targets,1,opening,0,-1,1-ease(clamp((opening-.06)/.84)));
}
return true}};
};