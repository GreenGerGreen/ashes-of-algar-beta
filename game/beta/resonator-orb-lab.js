(()=>{'use strict';
const canvas=document.getElementById('model'),error=document.getElementById('error');
try{
const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true});if(!gl)throw Error('WebGL недоступен');
const VS=`attribute vec3 aP,aN;attribute vec2 aUV;uniform mat3 uView;uniform vec2 uSize;uniform float uRadius;varying vec3 p,n,local;varying vec2 uv;void main(){local=aP;uv=aUV;p=uView*aP;n=uView*aN;float w=4.5-p.z;gl_Position=vec4(p.x*uRadius*9./uSize.x,p.y*uRadius*9./uSize.y,-p.z,w);}`;
const FS=`precision mediump float;varying vec3 p,n,local;varying vec2 uv;uniform float uMaterial,uTime,uEnergy,uAlpha;float hash(vec3 q){q=fract(q*.1031);q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);}void main(){vec3 N=normalize(n),E=normalize(vec3(0.,0.,4.5)-p);if(dot(N,E)<0.)N=-N;vec3 L=normalize(vec3(-2.8,2.1,3.)-p),B=normalize(vec3(3.,.5,2.)-p);float a=max(dot(N,L),0.),b=max(dot(N,B),0.),f=pow(1.-max(dot(N,E),0.),3.);float shine=pow(max(dot(N,normalize(E+L)),0.),45.);float cool=pow(max(dot(N,normalize(E+B)),0.),30.);vec3 c;float alpha=uAlpha;
if(uMaterial<2.5){vec3 metal=uMaterial<.5?vec3(.39,.25,.135):uMaterial<1.5?vec3(.72,.49,.25):vec3(.11,.075,.05);float wear=.88+.16*hash(floor(local*190.));c=metal*(.18+1.5*a+.28*b)*wear*(.93+.07*sin(local.y*760.+sin(local.x*29.)))+vec3(1.,.72,.38)*shine*.88+vec3(.20,.47,.68)*cool*.55+metal*f*.25;}
else if(uMaterial<3.5){float bands=.5+.5*sin(local.y*13.+local.x*8.+uTime*.6);float depth=.25+.75*max(dot(N,E),0.);c=mix(vec3(.015,.07,.17),vec3(.025,.43,.70),depth)*(.8+.25*bands)+vec3(.04,.44,.78)*f*1.1+vec3(.7,.95,1.)*shine*.65;alpha*=.46+.33*f;}
else if(uMaterial<4.5){float pulse=.78+.22*sin(uTime*2.7+uv.x*15.);c=mix(vec3(.025,.48,1.),vec3(.07,.96,.72),.5+.5*sin(uv.x*10.+uTime*.65))*(1.15+uEnergy*.95)*pulse;alpha*=.84;}
else{float heart=pow(max(dot(N,E),0.),.7);c=vec3(.025,.27,.68)+vec3(.15,.80,1.)*heart*(.9+.9*uEnergy)+vec3(.8,1.,1.)*shine*.65;alpha*=.93;}
c=pow(c/(1.+c),vec3(.65));gl_FragColor=vec4(c,alpha);}`;
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
let program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,VS));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,FS));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
let A=['aP','aN','aUV'].map(n=>gl.getAttribLocation(program,n)),U={};for(let k of ['uView','uSize','uRadius','uMaterial','uTime','uEnergy','uAlpha'])U[k]=gl.getUniformLocation(program,k);
const T=Math.PI*2,V=(x,y,z)=>[x,y,z],add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,n)=>a.map(x=>x*n),sub=(a,b)=>add(a,mul(b,-1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>mul(a,1/(Math.hypot(...a)||1));
function basis(n){let x=unit(cross(Math.abs(n[1])>.85?V(1,0,0):V(0,1,0),n));return [x,unit(cross(n,x)),n]}
function world(B,p){return add(add(mul(B[0],p[0]),mul(B[1],p[1])),mul(B[2],p[2]))}
function builder(){let a=[];function tri(p,q,r,ns,uvs){let n=unit(cross(sub(q,p),sub(r,p)));[p,q,r].forEach((x,i)=>a.push(...x,...(ns?ns[i]:n),...(uvs?uvs[i]:[0,0])))}function quad(p,q,r,s,ns,uv){tri(p,q,r,ns&&[ns[0],ns[1],ns[2]],uv&&[uv[0],uv[1],uv[2]]);tri(p,r,s,ns&&[ns[0],ns[2],ns[3]],uv&&[uv[0],uv[2],uv[3]])}function finish(mat){let buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);return {buf,count:a.length/8,mat}}return {tri,quad,finish}}
function sphere(r,mat){let b=builder();for(let i=0;i<32;i++)for(let j=0;j<56;j++){let P=(i,j)=>V(Math.sin(i*Math.PI/32)*Math.cos(j*T/56),Math.cos(i*Math.PI/32),Math.sin(i*Math.PI/32)*Math.sin(j*T/56));let n=[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)];b.quad(...n.map(x=>mul(x,r)),n,[[j/56,i/32],[j/56,(i+1)/32],[(j+1)/56,(i+1)/32],[(j+1)/56,i/32]])}return b.finish(mat)}
function tube(path,r,mat,sides=8){let b=builder();for(let i=0;i<path.length-1;i++){let p=path[i],q=path[i+1],B=basis(unit(sub(q,p)));for(let j=0;j<sides;j++){let n=a=>add(mul(B[0],Math.cos(a)),mul(B[1],Math.sin(a))),a=n(j*T/sides),d=n((j+1)*T/sides);b.quad(add(p,mul(a,r)),add(p,mul(d,r)),add(q,mul(d,r)),add(q,mul(a,r)),[a,d,d,a],[[i/path.length,0],[i/path.length,1],[(i+1)/path.length,1],[(i+1)/path.length,0]])}}return b.finish(mat)}
function circle(axis,r,z,mat,width=.025){let B=basis(axis),p=[];for(let i=0;i<=72;i++){let a=T*i/72;p.push(world(B,V(r*Math.cos(a),r*Math.sin(a),z)))}return tube(p,width,mat,10)}
function panel(axis,start,end,r0,r1,outer=1.03){let B=basis(axis),b=builder(),N=34,M=8;
function P(i,j,rad){let t=i/N,s=j/M,a=start+(end-start)*t,taper=Math.pow(Math.max(.02,Math.sin(Math.PI*t)),.45),polar=(r0+r1)*.5+(r1-r0)*(s-.5)*taper+.11*Math.sin(t*T),rr=rad+.012*Math.sin(Math.PI*s);return world(B,V(Math.sin(polar)*Math.cos(a)*rr,Math.sin(polar)*Math.sin(a)*rr,Math.cos(polar)*rr))}
for(let i=0;i<N;i++)for(let j=0;j<M;j++){let ps=[P(i,j,outer),P(i+1,j,outer),P(i+1,j+1,outer),P(i,j+1,outer)];b.quad(...ps,ps.map(unit))}
for(let i=0;i<N;i++)for(let j of [0,M])b.quad(P(i,j,outer),P(i+1,j,outer),P(i+1,j,outer-.055),P(i,j,outer-.055));
for(let i of [0,N])for(let j=0;j<M;j++)b.quad(P(i,j,outer),P(i,j+1,outer),P(i,j+1,outer-.055),P(i,j,outer-.055));
let trim=[];for(let j of [0,M]){let path=[];for(let i=0;i<=N;i++)path.push(P(i,j,outer+.008));trim.push(tube(path,.012,1))}return [b.finish(0),...trim]}
function hub(axis,scale=1){let out=[],r=.23*scale,z=Math.sqrt(1.015*1.015-r*r);out.push(circle(axis,r,z,2,.045*scale),circle(axis,r*.92,z+.018,1,.022*scale),circle(axis,r*.66,z+.025,4,.013*scale));let B=basis(axis),b=builder(),center=mul(axis,z+.016);for(let i=0;i<48;i++){let p=a=>world(B,V(r*.59*Math.cos(a),r*.59*Math.sin(a),z+.012));b.tri(center,p(i*T/48),p((i+1)*T/48),[axis,axis,axis])}out.push(b.finish(5));return out}
const axes=[V(1,0,0),V(-1,0,0),V(0,1,0),V(0,-1,0),V(0,0,1),V(0,0,-1)],glass=sphere(.887,3),core=sphere(.35,5),closed=sphere(.975,0);
const circuit=[];for(let axis of [unit(V(1,1,.3)),unit(V(-.2,1,-1)),unit(V(1,-.4,1))]){circuit.push(circle(axis,.90,0,4,.008));for(let j=0;j<3;j++){let B=basis(axis),a=j*T/3+.4,n=world(B,V(Math.cos(a),Math.sin(a),0));circuit.push(circle(n,.045,.904,4,.008))}}
const forms=[[closed],[],[]];
for(let a of [V(1,0,0),V(0,1,0),V(0,0,1)])forms[0].push(circle(a,.98,0,2,.009));
for(let a of axes){forms[0].push(...hub(a,.58));forms[1].push(...hub(a,.91))}
for(let a of [unit(V(.4,1,.2)),unit(V(-.4,-1,-.2))])for(let i=0;i<3;i++){let start=i*T/3+.13;forms[1].push(...panel(a,start,start+T/3-.34,.48,1.35,1.015))}
for(let i=0;i<3;i++){let a=[unit(V(1,.15,.25)),unit(V(-.15,1,.30)),unit(V(.2,-.25,1))][i];for(let j=0;j<2;j++){let start=j*Math.PI+.08;forms[2].push(...panel(a,start,start+Math.PI-.16,1.39,1.75,1.025+i*.035))}}
for(let a of [unit(V(1,1,1)),unit(V(-1,-1,1)),unit(V(1,-1,-1)),unit(V(-1,1,-1))])forms[2].push(...hub(a,.83));
let mode=1,yaw=-.48,pitch=.29,drag=null,activation=-10000;
function view(){let c=Math.cos(yaw),s=Math.sin(yaw),a=Math.cos(pitch),b=Math.sin(pitch);return [c,s*b,-s*a,0,a,b,s,-c*b,c*a]}
function draw(m,alpha=1){gl.bindBuffer(gl.ARRAY_BUFFER,m.buf);gl.vertexAttribPointer(A[0],3,gl.FLOAT,false,32,0);gl.vertexAttribPointer(A[1],3,gl.FLOAT,false,32,12);gl.vertexAttribPointer(A[2],2,gl.FLOAT,false,32,24);for(let x of A)gl.enableVertexAttribArray(x);gl.uniform1f(U.uMaterial,m.mat);gl.uniform1f(U.uAlpha,alpha);gl.drawArrays(gl.TRIANGLES,0,m.count)}
function render(t){let w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return requestAnimationFrame(render);let d=Math.min(devicePixelRatio||1,1.5),W=Math.round(w*d),H=Math.round(h*d);if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);gl.useProgram(program);
gl.uniformMatrix3fv(U.uView,false,view());gl.uniform2f(U.uSize,w,h);gl.uniform1f(U.uRadius,Math.min(w*.29,h*.36));gl.uniform1f(U.uTime,t*.001);let energy=Math.max(0,1-(t-activation)/2600);gl.uniform1f(U.uEnergy,energy);
if(mode!==0)draw(core);for(let m of forms[mode])draw(m);
if(mode!==0){gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.enable(gl.CULL_FACE);gl.cullFace(gl.FRONT);draw(glass);gl.cullFace(gl.BACK);draw(glass);gl.disable(gl.CULL_FACE);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);for(let m of circuit)draw(m,.55+energy*.4);gl.depthMask(true);gl.disable(gl.BLEND)}
requestAnimationFrame(render)}
canvas.addEventListener('pointerdown',e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;yaw+=(e.clientX-drag.x)*.009;pitch=Math.max(-1.45,Math.min(1.45,pitch+(e.clientY-drag.y)*.009));drag.x=e.clientX;drag.y=e.clientY});
for(let evt of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(evt,()=>drag=null);
const buttons=[...document.querySelectorAll('[data-form]')];for(let b of buttons)b.addEventListener('click',()=>{mode=+b.dataset.form;for(let q of buttons)q.setAttribute('aria-pressed',String(q===b))});
document.getElementById('pulse').onclick=()=>activation=performance.now();document.getElementById('home').onclick=()=>{yaw=-.48;pitch=.29};
requestAnimationFrame(render);
}catch(e){error.hidden=false;error.textContent='Не удалось запустить экспериментальную модель: '+e.message;console.error(e)}
})();