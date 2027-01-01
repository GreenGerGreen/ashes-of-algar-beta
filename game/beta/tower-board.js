/* Tower: painted, reusable board components. Source is the author's approved tavern illustration. */
window.TowerTable=function(o){
 const {ctx,E,W,H,R,YS,project,wx,wy,z,center,cellPoly,outline,onReady,oldArt}=o;
 const slots={"tower_p":[0,0,208,371],"tower_e":[212,0,186,358],"ornament":[402,0,279,134],"rock1":[685,0,94,103],"cliff0":[783,0,148,100],"rock0":[0,375,103,99],"grass0":[107,375,160,98],"grass1":[271,375,160,98],"grass2":[435,375,160,98],"grass3":[599,375,160,98],"stone0":[763,375,160,98],"stone1":[0,478,160,98],"stone2":[164,478,160,98],"deck0":[328,478,160,98],"deck1":[492,478,160,98],"water0":[656,478,160,98],"water1":[820,478,160,98],"flame":[0,580,55,76],"bush0":[59,580,71,70],"cliff1":[134,580,47,63],"bush1":[185,580,61,57],"tavern":[0,660,1000,52],"rim":[0,716,200,51],"stairs":[204,716,40,45],"wood":[248,716,220,25]};
 const atlas=new Image();let cache=null,key='',g=ctx,visible=[];
 atlas.onload=()=>{key='';onReady()};atlas.src='assets/tower/reference/atlas.webp?v=682';
 const ready=()=>atlas.complete&&atlas.naturalWidth===1024;
 function rng(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
 function path(p){g.beginPath();p.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));g.closePath()}
 function poly(p,f,s,l=1){path(p);if(f){g.fillStyle=f;g.fill()}if(s){g.lineWidth=l;g.strokeStyle=s;g.stroke()}}
 function line(a,b,c,l=1){g.beginPath();g.moveTo(...a);g.lineTo(...b);g.strokeStyle=c;g.lineWidth=l;g.stroke()}
 function bounds(p){let xs=p.map(a=>a[0]),ys=p.map(a=>a[1]);return[Math.min(...xs),Math.min(...ys),Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys)]}
 function shade(p,hi,lo){let [x,y,w,h]=bounds(p),gr=g.createLinearGradient(x,y,x+w,y+h);gr.addColorStop(0,hi);gr.addColorStop(1,lo);poly(p,gr)}
 function image(n,x,y,w,h,alpha=1){if(!ready()||!slots[n])return;g.save();g.globalAlpha*=alpha;g.drawImage(atlas,...slots[n],x,y,w,h);g.restore()}
 function material(n,p,alpha=1){if(!ready())return;let [x,y,w,h]=bounds(p);g.save();path(p);g.clip();image(n,x-.5,y-.5,w+1,h+1,alpha);g.restore()}
 function ell(x,y,rx,ry,c){g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=c;g.fill()}
 function shadow(x,y,rx,ry,alpha=.72){g.save();g.translate(x,y);g.scale(1,ry/rx);let gr=g.createRadialGradient(0,0,1,0,0,rx);gr.addColorStop(0,`rgba(5,5,7,${alpha})`);gr.addColorStop(1,'#0000');g.fillStyle=gr;g.beginPath();g.arc(0,0,rx,0,Math.PI*2);g.fill();g.restore()}
 function glow(x,y,r,color){let gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,color);gr.addColorStop(1,'#0000');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
 function prop(n,x,y,h,alpha=1){let s=slots[n],w=h*s[2]/s[3];shadow(x+3,y,Math.max(6,w*.6),Math.max(3,w*.19),.5);image(n,x-w/2,y-h,w,h,alpha)}
 function expand(p,k,dy=0){let cx=W/2,cy=H*.47;return p.map(([x,y])=>[cx+(x-cx)*k,cy+(y-cy)*k+dy])}
 function background(){
  let gr=g.createRadialGradient(W*.26,100,10,W*.5,H*.56,W*.7);gr.addColorStop(0,'#805030');gr.addColorStop(.4,'#43261b');gr.addColorStop(1,'#10090c');g.fillStyle=gr;g.fillRect(0,0,W,H);
  if(oldArt?.table?.complete&&oldArt.table.naturalWidth){g.save();g.globalAlpha=.35;g.drawImage(oldArt.table,0,0,W,H);g.restore()}
  // Long individual wood streaks in world space, not repeated strips.
  let r=rng(1413);for(let i=0;i<380;i++){let x=r()*W-160,y=r()*H,l=60+r()*470,d=(r()-.5)*8;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+l*.31,y+d,x+l*.74,y-d*.7,x+l,y+d*.3);g.strokeStyle=i%4?'#180d0b38':'#dc8a4148';g.lineWidth=.25+r()*.9;g.stroke()}
  for(let yy of [84,265,448,632]){line([0,yy],[W,yy+4],'#170c09b9',2.4);line([0,yy+3],[W,yy+7],'#ae683930',1)}
  image('tavern',0,0,W,72,.97);let f=g.createLinearGradient(0,35,0,120);f.addColorStop(0,'#2d160700');f.addColorStop(1,'#351c15');g.fillStyle=f;g.fillRect(0,36,W,84);
  glow(100,70,105,'#f8a34c29');glow(W*.86,60,90,'#ef953a17');
  let v=g.createRadialGradient(W/2,H*.5,W*.18,W/2,H*.5,W*.62);v.addColorStop(0,'#0000');v.addColorStop(1,'#07050be0');g.fillStyle=v;g.fillRect(0,0,W,H)
 }
 // The border is built from the true perimeter of the complete hex cells. No half cells or dark holes.
 function border(){let edges=new Map(),id=p=>p.map(v=>Math.round(v*1000)).join(':');for(let c of E.cells){let p=cellPoly(c,R,0);for(let i=0;i<6;i++){let a=p[i],b=p[(i+1)%6],ka=id(a),kb=id(b),k=[ka,kb].sort().join('|');if(edges.has(k))edges.delete(k);else edges.set(k,{a,b,ka,kb})}}let by=new Map([...edges.values()].map(e=>[e.ka,e])),e=edges.values().next().value,first=e.ka,p=[];do{p.push(e.a);e=by.get(e.kb)}while(e&&e.ka!==first&&p.length<edges.size+1);return p.length===edges.size?p:outline}
 const boundary=border();function offset(p,d){return p.map((a,i)=>{let b=p[(i+p.length-1)%p.length],c=p[(i+1)%p.length],l1=Math.hypot(a[0]-b[0],a[1]-b[1]),l2=Math.hypot(c[0]-a[0],c[1]-a[1]),n1=[(a[1]-b[1])/l1,-(a[0]-b[0])/l1],n2=[(c[1]-a[1])/l2,-(c[0]-a[0])/l2],q=d/Math.max(.4,1+n1[0]*n2[0]+n1[1]*n2[1]);return[a[0]+q*(n1[0]+n2[0]),a[1]+q*(n1[1]+n2[1])]})}
 const outer=offset(outline,20),inner=offset(outline,2);
 function frame(){let bottom=outer.map(([x,y])=>[x,y+24]);g.save();g.shadowColor='#080509';g.shadowBlur=23;g.shadowOffsetY=16;poly(bottom,'#160d0c','#0c080a',4);g.restore();poly(bottom,'#21130f','#120b0b',2);poly(outer,'#38241b','#23150e',2);poly(inner,'#725033','#3f2a1c',.8);g.save();path(inner);g.clip();let r=rng(7421);for(let i=0;i<330;i++){let x=r()*W,y=r()*H,l=20+r()*95;line([x,y],[x+l,y+(r()-.5)*3],i%3?'#3b261b55':'#d4a36a50',.6)}g.restore();for(let i=0;i<boundary.length;i++)line(boundary[i],boundary[(i+1)%boundary.length],'#1f170f',1.8)}
 function frameFinish(){for(let i=0;i<outer.length;i++){let j=(i+1)%outer.length,a=outer[i],b=outer[j],aa=inner[i],bb=inner[j],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);if(dx<0){let side=[a,b,[b[0],b[1]+24],[a[0],a[1]+24]];poly(side,'#51321f','#23150d',1);material('rim',side,.83);shade(side,'#d7a26830','#130c0c99')}let ring=[a,b,bb,aa];poly(ring,'#583b29','#42281c',.8);g.save();path(ring);g.clip();g.translate(...a);g.rotate(Math.atan2(dy,dx));let n=Math.max(1,Math.ceil(L/170)),d=L/n;for(let i=0;i<n;i++)image('rim',i*d-1,-1,d+2,29);g.restore();line(a,b,'#d6a56c',1.8);line(aa,bb,'#dfb17b',1.1)}let bot=Math.max(...boundary.map(p=>p[1]));image('ornament',W/2-67,bot+1,134,64)}
 function neighbor(c,k){let a=(k+.5)*Math.PI/3,xx=wx(c)+Math.sqrt(3)*R*Math.cos(a),yy=wy(c)+Math.sqrt(3)*R*Math.sin(a);return E.adj[c.id].map(i=>E.map[i]).find(v=>Math.hypot(wx(v)-xx,wy(v)-yy)<.01)}
 function stairEdge(c,n){return E.ramps.some(([lo,hi])=>lo===c.id&&hi===n?.id||hi===c.id&&lo===n?.id)}
 function rockwall(p,high,seed){
  let r=rng(seed),[x,y,w,h]=bounds(p);poly(p,high?'#555044':'#69503a','#2c2119',.8);material(high?'cliff0':'cliff1',p,.82);g.save();path(p);g.clip();
  // Vertical fractures and rock blocks on the exposed wall, with highlights from upper left.
  for(let i=0;i<Math.max(3,Math.floor(w/11));i++){let xx=x+w*(i+.3+r()*.55)/Math.max(3,Math.floor(w/11)),yy=y+r()*h*.12,sl=(r()-.5)*8;g.beginPath();g.moveTo(xx,yy);g.lineTo(xx+sl*.3,y+h*.38);g.lineTo(xx+sl,y+h*.67);g.lineTo(xx+sl*.5,y+h+2);g.strokeStyle='#1b1815b0';g.lineWidth=1.3;g.stroke();line([xx+1,yy],[xx+sl*.3+1,y+h*.38],'#b8a17e60',.8)}
  if(high){for(let i=0;i<10;i++){let xx=x+r()*w,yy=y+h*(.62+r()*.37);ell(xx,yy,1.3+r()*2.2,1.2+r()*2.6,i%2?'#7a7a3a85':'#3e522e95')}}g.restore();shade(p,'#e1ba7b30','#070d10a0');line(p[0],p[1],'#bc9c69',1.25);
 }
 function water(c,p,seed){let [x,y]=center(c),r=rng(seed),gr=g.createLinearGradient(x-R,y-R*.5,x+R,y+R*.5);gr.addColorStop(0,'#185b62');gr.addColorStop(.55,'#0d454c');gr.addColorStop(1,'#07313c');poly(p,gr);material(seed%5===0?'water0':'water1',p,.43);g.save();path(p);g.clip();
  // Water remains a continuous level; translucent organic ripples are not mirrored tile images.
  for(let j=0;j<10;j++){let xx=x-R+r()*R*1.7,yy=y-R*YS*.75+r()*R*YS*1.5,l=6+r()*30;g.beginPath();g.moveTo(xx,yy);g.bezierCurveTo(xx+l*.25,yy-2-r()*2,xx+l*.72,yy+1+r()*2,xx+l,yy-1);g.strokeStyle=j%3?'#5eacac33':'#a2dbcc55';g.lineWidth=.5+r()*.5;g.stroke()}
  if(seed%8===0){let xx=x+R*.35,yy=y+R*YS*.22;for(let i=0;i<3;i++){let px=xx+(r()-.5)*19,py=yy+(r()-.5)*11;ell(px,py,4+r()*4,2+r()*2,'#85973f');line([px,py],[px+3,py-1],'#d2be56',.7)}}g.restore();
  for(let k=0;k<6;k++){let n=neighbor(c,k);line(p[k],p[(k+1)%6],n?.level===-1?'#70c7c34a':'#6aa8a38a',n?.level===-1?.7:1.2)}
 }
 function deck(c,p,seed){let r=rng(seed),[x,y,w,h]=bounds(p);poly(p,'#8e6240');material(seed%8===0?'deck0':'deck1',p,.35);g.save();path(p);g.clip();
  // Shared horizontal planking passes through every cell of a connected high platform.
  for(let yy=Math.floor(y/14)*14;yy<y+h;yy+=14){line([x-2,yy],[x+w+2,yy],'#422c2080',1.1);line([x-2,yy+1.4],[x+w+2,yy+1.4],'#deb17a60',.7);for(let j=0;j<4;j++){let xx=x+r()*w,l=5+r()*35;line([xx,yy+4+r()*6],[xx+l,yy+4+r()*6],'#49332340',.55)}}g.restore();shade(p,'#ffe0ab24','#21120c55');
  for(let k=0;k<6;k++){let n=neighbor(c,k),edge=n?.level!==1,j=(k+1)%6;line(p[k],p[j],edge?'#bd945f':'#69462f9c',edge?2.8:.85);if(edge&&k>=3)line(p[k],p[j],'#e1bb84',1.2)}
 }
 function ground(c,p,seed,home){let r=rng(seed),n=home?'stone'+(seed%3):r()<.19?'stone'+(seed%3):'grass'+(seed%4);poly(p,'#95784f','#3d2c20',.8);let inside=cellPoly(c,R-2.8);g.save();path(inside);g.clip();let [xx,yy,ww,hh]=bounds(p);image(n,xx-ww*.035,yy-hh*.035,ww*1.07,hh*1.07);g.restore();shade(p,'#f1d7a014','#1b191136');for(let k=0;k<6;k++){let j=(k+1)%6;line(p[k],p[j],k>=3?'#d5b68b9e':'#493624a8',.8)}
  if(home){let p2=cellPoly(c,R-4),col=home==='p'?'#54bca9':'#cb7853';poly(p2,home==='p'?'#4c9f8b18':'#a95b3a19',col+'b8',1.4)}
 }
 function torch(x,y,seed){
  shadow(x,y,13,6,.45);let c=[[x-7,y],[x+7,y],[x+7,y-17],[x-7,y-17]];poly(c,'#63513a','#30251c',.9);material('cliff1',c,.75);poly([[x-8,y-17],[x,y-21],[x+8,y-17],[x,y-13]],'#b99057','#4b3822',1);ell(x,y-18,5,2.4,'#49280c');glow(x,y-25,23,'#f9a43c45');let f=g.createLinearGradient(x,y-35,x,y-18);f.addColorStop(0,'#ffb83c');f.addColorStop(.55,'#ffed9a');f.addColorStop(1,'#ff7b13');g.beginPath();g.moveTo(x,y-36);g.bezierCurveTo(x+7,y-28,x+5,y-20,x,y-18);g.bezierCurveTo(x-7,y-22,x-3,y-30,x,y-36);g.fillStyle=f;g.fill();ell(x,y-22,1.5,4,'#fff7c0')
 }
 function stairs(lo,hi,queue){
  let A=E.map[lo],B=E.map[hi],X=wx(A),Y=wy(A),vx=wx(B)-X,vy=wy(B)-Y,L=Math.hypot(vx,vy),nx=-vy/L*R*.32,ny=vx/L*R*.32,HH=z(B),N=7,start=.05,end=.61;
  let pt=(t,h,s)=>project(X+vx*t+nx*s,Y+vy*t+ny*s,h);
  const tread=[];for(let i=0;i<N;i++){let t=start+(end-start)*i/N,q=start+(end-start)*(i+1)/N,h=HH*(i+1)/N,pr=HH*i/N;tread.push({depth:Y+vy*(t+q)*.5,p:[pt(t,h,-1),pt(t,h,1),pt(q,h,1),pt(q,h,-1)],face:[pt(t,pr,-1),pt(t,pr,1),pt(t,h,1),pt(t,h,-1)]})}
  let sides=[-1,1].map(s=>[pt(start,0,s),pt(end,0,s),pt(end,HH,s)]);
  let depth=Math.max(Y+vy*start,Y+vy*end)+R*.2;
  queue.push({depth,draw:()=>{for(let p of sides){rockwall(p,true,17)}for(let st of tread.sort((a,b)=>a.depth-b.depth)){poly(st.face,'#5d3b26','#2d1f15',.9);shade(st.face,'#d7a56c18','#17100c90');poly(st.p,'#a77b51','#3e2b1d',.8);material('deck1',st.p,.37);line(st.p[0],st.p[1],'#e8bc83',1.9)}for(let s of [-1,1]){let rail=[pt(start,0,s),pt(end,HH,s),pt(end,HH+5,s),pt(start,5,s)];poly(rail,'#775234','#3d291b',.9);line(rail[2],rail[3],'#d8b27b',1.4)}}});
 }
 function waterfall(p,low,seed){let [x,y,w,h]=bounds(p),cx=(p[0][0]+p[1][0])/2,top=(p[0][1]+p[1][1])/2,bot=(p[2][1]+p[3][1])/2,ww=Math.min(w*.65,35),r=rng(seed);if(bot-top<15)return;
  g.save();path(p);g.clip();if(oldArt?.cascade?.complete&&oldArt.cascade.naturalWidth){g.drawImage(oldArt.cascade,cx-ww/2,top-1,ww,bot-top+4)}else{let gr=g.createLinearGradient(cx-ww/2,top,cx+ww/2,top);gr.addColorStop(0,'#75c6d100');gr.addColorStop(.3,'#b4e1d8b0');gr.addColorStop(.65,'#d5f3e5e0');gr.addColorStop(1,'#88c7ce00');g.fillStyle=gr;g.fillRect(cx-ww/2,top,ww,bot-top+2);for(let i=0;i<12;i++){let xx=cx-ww/2+r()*ww;line([xx,top],[xx+(r()-.5)*4,bot],'#dcf7ed70',.4+r()*.8)}}g.restore();
  return {x:cx,y:bot,depth:wy(low)+R*.1};
 }
 function render(seed){
  let queue=[],falls=[];visible=[];
  for(let c of E.cells){let p=cellPoly(c),y=wy(c),s=(seed^(c.c*73856093+c.r*19349663))>>>0,r=rng(s),home=E.rings.p.includes(c.id)?'p':E.rings.e.includes(c.id)?'e':null;
   // Render only exposed front-facing walls, not a row of individual boxes.
   for(let k of [0,1,2]){let j=(k+1)%6,n=neighbor(c,k),bot=n?z(n):-28;if(z(c)<=bot||c.level===-1&&n?.level===-1)continue;let q=cellPoly(c,R,bot),wall=[p[k],p[j],q[j],q[k]],depth=y+R*(Math.sin(k*Math.PI/3)+Math.sin(j*Math.PI/3))/2;
    queue.push({depth,shape:wall,draw:()=>{rockwall(wall,c.level===1,s+k);if(c.level===1&&n?.level===-1&&!stairEdge(c,n)&&k===1){let f=waterfall(wall,n,s);if(f)falls.push(f)}}});}
   queue.push({depth:y+.01,shape:p,id:c.id,draw:()=>{if(c.level===-1)water(c,p,s);else if(c.level===1)deck(c,p,s);else ground(c,p,s,home)}});
   if(c.level===1){for(let k=0;k<6;k++){let n=neighbor(c,k);if(n?.level===1||stairEdge(c,n))continue;let j=(k+1)%6,aa=k*Math.PI/3,bb=j*Math.PI/3,pt=t=>project(wx(c)+R*.94*((1-t)*Math.cos(aa)+t*Math.cos(bb)),wy(c)+R*.94*((1-t)*Math.sin(aa)+t*Math.sin(bb)),z(c)),a=pt(.05),b=pt(.95),d=y+R*(Math.sin(aa)+Math.sin(bb))*.47+.4;queue.push({depth:d,draw:()=>{let wall=[a,b,[b[0],b[1]-9],[a[0],a[1]-9]];poly(wall,'#78644b','#4c3728',.8);material('cliff0',wall,.66);line(wall[2],wall[3],'#dcad77',1.6);if(k%2===0){let x=a[0],yy=a[1];let p=[[x-5,yy],[x+5,yy],[x+5,yy-16],[x-5,yy-16]];poly(p,'#765c3f','#38271c',1);material('cliff1',p,.64);poly([[x-6,yy-16],[x,yy-19],[x+6,yy-16],[x,yy-13]],'#c5a176','#6b4c31',.9)}}});if(n?.level===-1&&k!==1&&s%2===0){let m=pt(.45),base=[m[0],m[1]+z(c)-z(n)];queue.push({depth:wy(n)+R*.15,draw:()=>{prop('rock'+(s%2),base[0],base[1],42+(s%14));prop('bush'+(s%2),base[0]-15,base[1]+2,18)}})}}}

   // Rocks, plants and torch details are anchored to the margins, away from playable centres and ramps.
   if(!home&&!Object.values(E.towers).includes(c.id)&&c.level!==-1){let edges=Array.from({length:6},(_,k)=>k).filter(k=>{let n=neighbor(c,k);return n?.level!==c.level&&!stairEdge(c,n)});if(edges.length){let k=edges[Math.floor(r()*edges.length)],a=(k+.5)*Math.PI/3,xx=wx(c)+R*.67*Math.cos(a),yy=wy(c)+R*.67*Math.sin(a),pos=project(xx,yy,z(c));if(c.level===1&&s%5===0)queue.push({depth:yy+.2,draw:()=>torch(...pos,s)});else if(c.level===0&&s%3!==0){let n=s%4===0?'rock'+(s%2):'bush'+(s%2),h=n.startsWith('rock')?40+r()*17:23+r()*12;queue.push({depth:yy+.3,draw:()=>prop(n,...pos,h)})}}}
  }
  for(let [a,b] of E.ramps)stairs(a,b,queue);
  queue.sort((a,b)=>a.depth-b.depth);for(let item of queue){item.draw();if(item.shape)visible.push({id:item.id||null,p:item.shape})}
  for(let f of falls){g.save();g.globalAlpha=.62;for(let i=0;i<3;i++){g.beginPath();g.ellipse(f.x,f.y+2,9+i*5,3+i*1.5,0,0,Math.PI*2);g.strokeStyle=i?'#bce3d55e':'#e0f3e5b0';g.lineWidth=1;g.stroke()}g.restore()}
 }
 function draw(S){
  let k=(S.seed>>>0)+'|'+E.cells.map(c=>c.level).join(',')+'|'+E.ramps.map(a=>a.join('/')).join(',')+'|'+ready()+'|'+(oldArt?.cascade?.complete&&oldArt.cascade.naturalWidth);
  if(!cache||key!==k){cache=document.createElement('canvas');let D=2;cache.width=W*D;cache.height=H*D;g=cache.getContext('2d');g.scale(D,D);g.imageSmoothingQuality='high';background();frame();render(S.seed>>>0);frameFinish();key=k;g=ctx}
  ctx.drawImage(cache,0,0,W,H);
 }
 function tower(c,side){g=ctx;let [x,y]=center(c),h=252,s=slots['tower_'+side],w=h*s[2]/s[3];shadow(x+8,y+9,65,28,.8);image('tower_'+side,x-w/2,y-h+15,w,h);}
 function inside(x,y,p){let ok=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])ok=!ok}return ok}
 function pick(x,y){for(let i=visible.length-1;i>=0;i--)if(inside(x,y,visible[i].p))return visible[i].id;return null}
 function clipCell(c,fn){g=ctx;let index=visible.findIndex(a=>a.id===c.id);if(index<0)return;g.save();path(visible[index].p);g.clip();for(let i=index+1;i<visible.length;i++){let p=visible[i].p;let [x,y,w,h]=bounds(p),[a,b,d,e]=bounds(visible[index].p);if(x>a+d||x+w<a||y>b+e||y+h<b)continue;g.beginPath();g.rect(-100,-100,W+200,H+200);p.forEach((v,j)=>j?g.lineTo(...v):g.moveTo(...v));g.closePath();g.clip('evenodd')}fn();g.restore()}
 return {ready,draw,tower,pick,clipCell,invalidate:()=>key=''}
};
