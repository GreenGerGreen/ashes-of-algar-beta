
(function(){
const M={}, P=Math.PI, W=[162,109,66], L=[194,149,102], D=[111,74,45], B=[67,56,49], A=[205,184,147], G=[214,169,61];
const sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,k)=>a.map(v=>v*k),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>mul(a,1/(Math.hypot(...a)||1)),avg=a=>mul(a.reduce(add,[0,0,0]),1/a.length);
let F;
function face(p,c,center,mark=false){let n=unit(cross(sub(p[1],p[0]),sub(p[2],p[0])));if(dot(n,sub(avg(p),center))<0){p=p.slice().reverse();n=mul(n,-1)}F.push({p,n,c,mark})}
function rings(rows,c,n=6,rot=P/6,mark=false){let center=avg(rows.map(r=>r[0]));let a=rows.map(r=>Array.from({length:n},(_,i)=>add(r[0],[r[1]*Math.cos(rot+i*2*P/n),0,r[2]*Math.sin(rot+i*2*P/n)])));for(let j=1;j<a.length;j++)for(let k=0;k<n;k++){let l=(k+1)%n;face([a[j-1][k],a[j-1][l],a[j][l],a[j][k]],c,center,mark)}if(!mark){face(a[0],c,center);face(a[a.length-1],c,center)}}
function block(x,y,z,rx,ry,rz,c=W,n=5){rings([[[x,y-ry,z],rx*.62,rz*.62],[[x,y-ry*.25,z],rx,rz],[[x,y+ry*.55,z],rx*.88,rz*.85],[[x,y+ry,z],rx*.52,rz*.55]],c,n)}
function limb(a,b,r,s,c=W,n=4){let v=unit(sub(b,a)),u=unit(cross(v,Math.abs(v[1])>.85?[1,0,0]:[0,1,0])),w=cross(v,u),center=avg([a,b]);let ring=(p,R)=>Array.from({length:n},(_,i)=>add(p,add(mul(u,R*Math.cos(i*P*2/n)),mul(w,R*Math.sin(i*P*2/n)))));let aa=ring(a,r),bb=ring(b,s);for(let i=0;i<n;i++)face([aa[i],aa[(i+1)%n],bb[(i+1)%n],bb[i]],c,center);face(aa,c,center);face(bb,c,center)}
function path(ps,rs,c=W,n=4){for(let i=1;i<ps.length;i++)limb(ps[i-1],ps[i],rs[i-1],rs[i],c,n)}
function wedge(ps,c=W,t=.08){let n=unit(cross(sub(ps[1],ps[0]),sub(ps[2],ps[0]))),a=ps.map(p=>add(p,mul(n,t/2))),b=ps.map(p=>add(p,mul(n,-t/2))),center=avg(ps);face(a,c,center);face(b,c,center);for(let j=0;j<a.length;j++)face([a[j],a[(j+1)%a.length],b[(j+1)%a.length],b[j]],c,center)}
function start(id){F=M[id]=[];rings([[[0,0,0],.58,.58],[[0,.045,0],.64,.64],[[0,.075,0],.64,.64]],D,8,P/8);rings([[[0,.075,0],.64,.64],[[0,.135,0],.64,.64]],D,8,P/8,true);rings([[[0,.135,0],.64,.64],[[0,.19,0],.64,.64],[[0,.22,0],.58,.58]],D,8,P/8)}
function beast(c,rx,ry,rz,y,hx,hy,leg=.10){block(-.08,y,0,rx,ry,rz,c);block(hx,hy,0,.18,.18,.16,c);block(hx+.13,hy-.05,0,.15,.095,.115,c,4);for(let s of [-1,1])limb([rx*.68,y-.10,s*rz*.68],[rx*.55,y-.34,s*rz*.72],leg*1.35,leg*.95,c)}
function ears(x,y,c){for(let s of [-1,1])wedge([[x-.07,y,s*.08],[x+.04,y,s*.16],[x-.12,y+.19,s*.17]],c,.065)}
function eye(x,y,z,c=B){for(let s of [-1,1])wedge([[x-.04,y,s*z],[x+.05,y+.015,s*z],[x+.015,y-.04,s*z]],c,.012)}
function tail(c,ps,rs){path(ps,rs,c)}
function spikes(xs,ys,c){for(let j=0;j<xs.length;j++)wedge([[xs[j]-.16,ys[j]-.14,0],[xs[j]-.06,ys[j]+.13,0],[xs[j]+.15,ys[j]-.14,0]],c,.12)}
start('arvek');beast(W,.43,.32,.30,.75,.42,.79,.14);block(.02,.91,0,.31,.39,.33,D);for(let s of [-1,1])path([[.39,.90,s*.18],[.55,.91,s*.29],[.64,1.15,s*.31]],[.13,.09,.015],L);eye(.50,.86,.166);
start('kel');beast(L,.41,.20,.20,.68,.42,.82,.075);ears(.39,.91,L);for(let s of [-1,1])limb([.60,.75,s*.08],[.60,.58,s*.08],.045,.008,A);tail(D,[[-.42,.69,0],[-.69,.75,0],[-.69,1.05,0],[-.47,1.13,0]],[.075,.062,.047,.025]);eye(.49,.85,.165);
start('mor');beast(A,.48,.33,.32,.74,.40,.72,.15);block(-.13,1.00,0,.39,.22,.33,A);limb([.59,.77,0],[.74,1.25,0],.14,.014,L);limb([.43,.88,0],[.50,1.12,0],.09,.012,L);eye(.48,.78,.166);
start('dor');beast(B,.44,.23,.23,.72,.43,.86,.095);ears(.39,.94,B);tail(B,[[-.45,.71,0],[-.66,.47,0],[-.58,.30,0]],[.09,.065,.04]);eye(.49,.90,.164,G);
start('sai');beast(L,.25,.19,.16,.55,.28,.72,.065);ears(.24,.84,L);{let ps=[[-.31,.56,0],[-.53,.61,0],[-.64,.88,0],[-.54,1.11,0],[-.30,1.15,0],[-.23,1.00,0]],rr=[.12,.13,.14,.13,.105,.055];for(let j=1;j<ps.length;j++)limb(ps[j-1],ps[j],rr[j-1],rr[j],j%2?D:L,5)}eye(.36,.75,.165);
start('kos');beast(D,.44,.29,.30,.66,.43,.68,.135);block(-.10,.92,0,.44,.27,.34,L);spikes([-.40,-.12,.16],[1.06,1.14,1.07],L);eye(.51,.73,.165);
start('ska');beast(W,.40,.18,.20,.55,.44,.61,.09);spikes([-.37,-.10,.17,.40],[.77,.84,.83,.76],D);tail(W,[[-.45,.56,0],[-.67,.43,0],[-.70,.30,0]],[.12,.085,.025]);eye(.51,.65,.165);
start('mount');beast(A,.42,.28,.29,.72,.40,.76,.13);block(-.03,1.01,0,.25,.13,.30,D,4);block(-.22,1.13,0,.12,.10,.27,L);tail(A,[[-.45,.72,0],[-.66,.49,0],[-.68,.29,.12]],[.19,.15,.06]);eye(.49,.81,.165);
start('om');block(-.18,.66,0,.33,.30,.29,B);block(.25,.54,0,.20,.18,.21,D);for(let s of [-1,1])for(let j=0;j<4;j++){let x=-.36+j*.21;path([[x,.61,s*.17],[x+(j-1.5)*.11,.86,s*.45],[x+(j-1.5)*.18,.23,s*.62]],[.105,.075,.035],B)}eye(.36,.58,.21,G);
start('nok');limb([-.10,.22,0],[0,.66,0],.16,.11,D);block(.06,.80,0,.24,.23,.15,W);block(.28,.94,0,.14,.12,.12,D);for(let s of [-1,1])wedge([[.04,.82,s*.1],[-.10,1.34,s*.46],[-.42,1.40,s*.68],[-.29,.89,s*.62],[-.45,.63,s*.33],[-.18,.71,s*.1]],D);tail(W,[[-.13,.72,0],[-.40,.49,0],[-.46,.30,0]],[.075,.055,.025]);eye(.32,.97,.125);
start('ice');limb([0,.22,0],[0,.69,0],.22,.13,A);block(.14,.84,0,.27,.20,.16,A);block(.35,.98,0,.16,.12,.12,A);for(let s of [-1,1])wedge([[.08,.81,s*.10],[-.05,1.28,s*.47],[-.38,1.50,s*.58],[-.23,1.06,s*.53],[-.56,.94,s*.43],[-.23,.73,s*.20]],A,.105);wedge([[-.10,.80,0],[-.49,.34,0],[-.22,1.05,0]],A,.15);eye(.40,1.00,.126);
function snake(id,c,crown){start(id);let ps=[[-.34,.25,.19],[-.47,.40,-.08],[-.22,.58,-.40],[.24,.74,-.36],[.42,.91,.05],[.16,1.10,.35],[-.25,1.28,.20],[-.14,1.45,-.08],[.24,1.57,0]];path(ps,[.12,.17,.18,.19,.18,.17,.16,.15,.15],c,5);block(.37,1.60,0,.22,.14,.14,c);block(.55,1.56,0,.14,.085,.11,c,4);for(let j of [2,4,6]){let p=ps[j];wedge([[p[0]-.10,p[1]-.08,p[2]],[p[0]-.23,p[1]+.12,p[2]],[p[0]+.10,p[1]+.10,p[2]]],c,.10)}if(crown){for(let q of [-1,1])limb([.29,1.68,q*.08],[.10,1.87,q*.16],.10,.025,c)}else wedge([[.22,1.66,0],[-.03,1.85,0],[.43,1.65,0]],c,.11);eye(.43,1.63,.145,G)}
snake('ser',[120,110,79],false);snake('ven',[129,106,78],true);
start('plir');path([[.20,.22,0],[-.23,.45,0],[.12,.78,0],[-.03,1.12,0]],[.18,.22,.26,.27],B,5);block(.10,1.25,0,.25,.22,.23,B);for(let s of [-1,1]){wedge([[.11,1.31,s*.10],[-.24,1.68,s*.19],[-.18,1.20,s*.25]],B,.10);wedge([[.0,.95,s*.13],[-.20,1.14,s*.39],[-.31,.60,s*.46]],B,.105)}eye(.32,1.28,.15,G);
(function towerFusion(){
 const land=['arvek','kel','mor','dor','sai','kos','ska','mount','om'];
 const hues={arvek:W,kel:L,mor:A,dor:B,sai:L,kos:D,ska:W,mount:A,om:B,nok:W,ice:A,ser:[120,110,79],ven:[129,106,78],plir:B};
 for(const [id,old] of Object.entries(M)){
  let ground=land.includes(id),water=id==='ser'||id==='ven',air=id==='nok'||id==='ice',spirit=id==='plir',c=hues[id],wood=c.map(v=>Math.round(v*.88)),shade=c.map(v=>Math.round(v*.58));
  let base=old.filter(f=>f.p.every(p=>p[1]<=.221)),creature=old.filter(f=>f.p.some(p=>p[1]>.221));
  F=M[id]=base;
  // Tapered carved keep, with a square plan on the common octagonal foot.
  const top=ground?(id==='om'?.96:.92):water?1.18:spirit?.85:.99;
  const radius=ground?.44:water?.30:spirit?.31:.34;
  rings([[[0,.20,0],.49,.49],[[0,.29,0],.49,.49],[[0,.34,0],radius,radius],[[0,top-.17,0],radius*.94,radius*.94],[[0,top-.10,0],radius*1.12,radius*1.12],[[0,top,0],radius*1.12,radius*1.12]],wood,4,P/4);
  // Four broad crenellations, carved as solid corners, never thin ornament.
  const m=radius*.66,bw=radius*.39;
  for(let x of [-m,m])for(let z of [-m,m])rings([[[x,top-.055,z],bw,bw],[[x,top+.12,z],bw*.90,bw*.90]],wood,4,P/4);
  // Narrow cutouts suggested with flat recessed dark strips on all four walls.
  const plane=radius*.94/Math.sqrt(2)+.005,mid=(top-.15+.34)*.5;
  for(let q of [-1,1]){
    wedge([[-.046,mid-.10,q*plane],[.046,mid-.10,q*plane],[.046,mid+.045,q*plane],[0,mid+.085,q*plane],[-.046,mid+.045,q*plane]],shade,.008);
    wedge([[q*plane,mid-.10,-.046],[q*plane,mid-.10,.046],[q*plane,mid+.045,.046],[q*plane,mid+.085,0],[q*plane,mid+.045,-.046]],shade,.008);
  }
  // Blend the upper carving into the keep: torso occupies the crown of the tower,
  // front paws form its buttresses; flying forms sprout directly from the parapet.
  for(const f of creature){
   const ps=f.p.map(([x,y,z])=>{
    if(ground){let u=Math.max(0,Math.min(1,(y-.22)/.55));return[x*(.66+.20*u),y*.84+.49,z*(.73+.16*u)]}
    if(air){return[x*.88,y*.83+.45,z*.88]}
    if(spirit){return[x*.94,y*.89+.18,z*.94]}
    return[x*.94,y*.94+.02,z*.94];
   });
   const n=unit(cross(sub(ps[1],ps[0]),sub(ps[2],ps[0])));
   F.push({...f,p:ps,n});
  }
 }
})();
const angle=55*P/180, ca=Math.cos(angle),sa=Math.sin(angle),light=unit([-.58,.75,.40]),view=[0,sa,ca];
function frame(id,side,yaw){let mesh=M[id];if(!mesh)return null;let c=Math.cos(yaw),s=Math.sin(yaw),rot=v=>[c*v[0]+s*v[2],v[1],-s*v[0]+c*v[2]],project=p=>[p[0],p[2]*sa-p[1]*ca,dot(p,view)],faces=[];for(let f of mesh){let n=rot(f.n);if(dot(n,view)<=.001)continue;let pts=f.p.map(v=>project(rot(v))),color=f.mark?(side==='p'?[64,123,111]:[145,68,48]):f.c,k=.61+.37*Math.max(0,dot(n,light))+.08*Math.max(0,n[1]);faces.push({pts,d:pts.reduce((a,p)=>a+p[2],0)/pts.length,color:'rgb('+color.map(v=>Math.min(255,Math.round(v*k))).join(',')+')'})}faces.sort((a,b)=>a.d-b.d);let pts=faces.flatMap(f=>f.pts),xmin=Math.min(...pts.map(p=>p[0])),xmax=Math.max(...pts.map(p=>p[0])),ymin=Math.min(...pts.map(p=>p[1])),ymax=Math.max(...pts.map(p=>p[1]));return{faces,xmin,xmax,ymin,ymax}}
function draw(ctx,id,side,x,y,scale,yaw){let f=frame(id,side,yaw);if(!f)return null;for(let a of f.faces){ctx.beginPath();a.pts.forEach((p,i)=>{let xx=x+p[0]*scale,yy=y+(p[1]-f.ymax)*scale;if(i)ctx.lineTo(xx,yy);else ctx.moveTo(xx,yy)});ctx.closePath();ctx.fillStyle=a.color;ctx.fill();ctx.strokeStyle=a.color;ctx.lineWidth=.5;ctx.stroke()}return{x:x+f.xmin*scale,y:y+(f.ymin-f.ymax)*scale,w:(f.xmax-f.xmin)*scale,h:(f.ymax-f.ymin)*scale}}
const cache={};function icon(id){if(cache[id])return cache[id];let f=frame(id,'p',-.93);if(!f)return '';let s=76/Math.max(f.xmax-f.xmin,f.ymax-f.ymin),dx=48-(f.xmin+f.xmax)*s/2,dy=86-f.ymax*s;let svg='<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">'+f.faces.map(a=>'<polygon points="'+a.pts.map(p=>(dx+p[0]*s).toFixed(2)+','+(dy+p[1]*s).toFixed(2)).join(' ')+'" fill="'+a.color+'" stroke="'+a.color+'" stroke-width=".4"/>').join('')+'</svg>';return cache[id]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)}
window.LegionsLowPoly={meshes:M,frame,draw,icon};
})();
