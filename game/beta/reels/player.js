(() => {
 'use strict';
 const launch=document.getElementById('reelsLaunch');
 const modal=document.createElement('dialog');
 modal.id='algarReel';
 modal.setAttribute('aria-label','Наедине · Эл Солитен');
 modal.innerHTML='<canvas width="1600" height="900"></canvas><audio preload="none" src="reels/alone.mp3"></audio><output></output><footer><button>Пауза</button><input type="range" min="0" max="62" step=".05" value="0" aria-label="Время"><button>Звук</button><button>В меню</button></footer>';
 document.body.append(modal);
 const [pause,mute,exit]=modal.querySelectorAll('button');
 const [canvas,track,status]=modal.children, seek=modal.querySelector('input');
 const c=canvas.getContext('2d',{alpha:false});
 const art={};
 let loaded,ready=false,frame,hide,session=0;
 function load(){
   return loaded ||= Promise.all(['film','bar','el','stage','wide','crowd'].map(name=>{
     const im=art[name]=new Image();
     im.src='reels/'+name+'.webp';
     return im.decode();
   })).then(()=>{ready=true});
 }
 // Seconds on the original recording. 0–3 exterior, crystal, reverse and listeners.
 // 4–7 Tom, distant Adro, portrait and eyes. Wides and close-ups use separate cels.
 const cuts=[
   [0,0,1.01,1.24,.60,.48],[3.9,1,1.18,1.03,.59,.56],
   [5.8,'wide',1,1.24,0],[9.58,'quiet',1.14,1.34,.44],
   [13.4,2,1.17,1.01,.78,.57],[16.26,4,1.01,1.15,.45,.25],
   [19.1,'quiet',1.85,1.54,.56],[21.96,3,1.22,1.04,.22,.46],
   [24.82,5,1.01,1.47,.73,.32],[28.6,'wide',1.38,1.11,1],
   [30.52,1,1.04,1.36,.6,.56],[32.42,'high',1.14,1.36,.57],
   [36.24,6,1.01,1.21,.56,.27],[39.06,'high',1.55,1.94,.53],
   [41.94,7,1.04,1.16,.71,.42],[43.82,2,1.05,1.22,.51,.73],
   [46.68,'wide',1.02,1.46,1],[49.54,3,1.08,1.32,.56,.44],
   [51.44,'high',1.32,1.13,.55],[55.24,6,1.29,1.08,.54,.36],
   [57.16,'smile',1.52,1.29,.49],[59.04,'wide',1.21,1,2],[62]
 ];
 const {sin,cos,PI}=Math, clamp=x=>Math.min(1,Math.max(0,x));
 function glow(x,y,r,color,a){
   c.save();c.translate(x,y);c.globalCompositeOperation='lighter';c.globalAlpha=clamp(a);
   const g=c.createRadialGradient(0,0,0,0,0,r);
   g.addColorStop(0,color);g.addColorStop(1,color+'00');
   c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore();
 }
 function magic(x,y,size,t,power){
   const pulse=.72+.18*sin(6.6*t)+.1*sin(13.2*t);
   glow(x,y,size*4,'#16dcca',pulse*.42);
   glow(x,y,size*1.25,'#bcffff',pulse*.75);
   c.save();c.translate(x,y);c.scale(1,.026);
   glow(0,0,size*7,'#adfff7',pulse*.44);c.restore();
   // Spiralling motes emerge from the pendant and separate in depth.
   for(let i=0;i<45;i++){
     const life=(i*.618+t*.44)%1,theta=i*13+life*5;
     const depth=1/(1+.38*life*sin(theta)),r=life*size*power*depth;
     glow(x+r*cos(theta),y+r*(.26*sin(theta)-.55),size*.14*depth,'#63ffeb',sin(life*PI));
   }
 }
 function insert(id,z,ax,ay,t,u){
   const x=(1-z)*1600*ax,y=(1-z)*900*ay;
   c.save();c.translate(x,y);c.scale(z,z);
   c.drawImage(id<4?art.film:art.bar,(id%2)*836+4,(id%4>>1)*470+4,828,462,0,0,1600,900);
   if(id===1) magic(936,535,125,t,1+u*3);
   if(id===7) for(const [a,b] of [[349,533],[1176,380]])glow(a,b,42,'#ffe5af',.28+.17*sin(t*5));
   if(id===5)glow(1076,286,260,'#ffc172',.15*u);
   c.restore();
 }
 function beams(t){
   c.save();c.globalCompositeOperation='screen';
   for(const side of [-1,1]){
     c.save();c.translate(800+side*570,-160);c.rotate(side*(.49+.15*sin(t*.58)));
     const g=c.createLinearGradient(-230,0,230,0);
     g.addColorStop(0,'#0000');g.addColorStop(.5,side<0?'#ffb45140':'#45edff45');g.addColorStop(1,'#0000');
     c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.lineTo(-290,1550);c.lineTo(290,1550);c.fill();c.restore();
   }
   c.restore();
 }
 // Longer held vowels alternate with shorter articulations of the lead melody.
 const notes=[
   [10.33,10.64],[10.82,11.38],[11.68,12.31],[12.56,13.29],
   [19.25,19.74],[20,20.36],[20.54,21.44],[21.65,21.88],
   [32.61,33.23],[33.5,33.79],[34.06,34.77],[35.21,36.16],
   [39.33,40.97],[41.18,41.51],[41.69,41.91],
   [51.52,51.93],[52.11,52.47],[52.74,53.34],[53.59,54.95]
 ];
 function stage(kind,z,pos,t,u){
   const wide=kind==='wide',high=kind==='high';
   c.save();c.translate(800,450);
   const k=wide?z:1.55+z*.26;
   c.scale(k,k);c.translate(-800+(wide?0:65*sin(t*.56)),-450);
   c.drawImage(art.stage,0,0,1600,900);
   c.fillStyle=wide?'#08051533':'#09052085';c.fillRect(0,0,1600,900);
   beams(t);
   if(wide){
     c.translate(pos===1?661:800,676);c.scale(.51,.51);
     c.fillStyle='#0c0316aa';c.beginPath();c.ellipse(0,-12,250,27,0,0,7);c.fill();
     const [sx,w,center,px,py]=[[0,475,235,250,296],[510,548,247,276,242],[1100,436,205,242,351]][pos];
     c.rotate(.012*sin(t*2));c.translate(-center,-1024);
     c.drawImage(art.wide,sx,0,w,1024,0,0,w,1024);magic(px,py,27,t,8);
     c.restore();
     const f=1.09+(z-1)*.86;
     c.drawImage(art.crowd,800-800*f+42*sin(t),970-900*f+7*sin(t*2),1600*f,900*f);
     return;
   }
   c.restore();
   const still=kind==='smile',down=t<10.15;
   const cell=still?5:down?0:high?3:1;
   const px=[293,263,271,327,327,326][cell],py=[362,367,372,363,363,372][cell];
   c.save();c.translate(1600*pos+24*sin(t*1.7),54+7*sin(t*3.3));
   c.rotate(.021*sin(t*1.68));c.scale(900*z/512,900*z/512);c.translate(-246,0);
   c.drawImage(art.el,cell%3*512,cell>2?512:0,512,502,0,0,512,502);
   // Register the alternate jaw drawings to the resting face, keeping the torso still.
   if(!still&&!down){
     const open=notes.some(([on,off])=>t>=on&&t<off);
     if(open){
       c.save();c.beginPath();
       const mx=high?272:246,my=high?85:116;
       c.ellipse(mx,my,35,27,-.32,0,7);c.clip();
       if(high)c.drawImage(art.el,512,512,512,502,15,0,512,502);
       else c.drawImage(art.el,1024,0,512,502,-1,4,512,502);
       c.restore();
     }
   }
   magic(px,py,23,t,high?7:4);
   c.restore();
   glow(110+u*160,220,560,'#ff9944',.22);
 }
 function draw(t){
   if(!ready)return;
   const i=Math.max(0,cuts.findLastIndex(([s])=>s<=Math.min(t,61.99)));
   const [start,id,a,b,x,y]=cuts[i],u=clamp((t-start)/(cuts[i+1][0]-start));
   const z=a+(b-a)*(.6*u+.4*u*u*(3-2*u));
   if(typeof id==='number')insert(id,z,x,y,t,u);
   else stage(id,z,x,t,u);
   if(id===0){
     c.strokeStyle='#c1e4ff55';c.beginPath();
     for(let j=0;j<320;j++){
       const h=(j*213+t*(860+j%6*135))%960,l=(j*327-h*.13)%1800;
       c.moveTo(l,h);c.lineTo(l-3,h+23);
     }
     c.stroke();
   }else{
     for(let j=0;j<93;j++){
       const d=1+j%5,h=940-(j*103+t*9*d)%980,l=j*197%1680+40*sin(t*.54+j);
       glow(l,h,d*1.5,j%4?'#ffbf68':'#70ffef',.28+.26*sin(t*2+j));
     }
     for(let j=0;j<7;j++)glow(800+790*cos(j*4+t*.16),790+100*sin(j+t),48+j*16,'#ffb555',.13);
   }
   for(const cue of [3.9,5.8,28.6,32.42,41.94,46.68,57.16]){
     const f=1-Math.abs(t-cue)/.46;
     if(f>0)glow(800+1100*(t-cue),385,1200,'#ffe2af',.48*f*f);
   }
   const shade=c.createRadialGradient(800,440,280,800,440,915);
   shade.addColorStop(0,'#05021200');shade.addColorStop(1,'#040010a6');
   c.fillStyle=shade;c.fillRect(0,0,1600,900);
   c.fillStyle='black';c.fillRect(0,0,1600,36);c.fillRect(0,864,1600,36);
   c.globalAlpha=clamp(Math.max(1-t/1.1,(t-59.7)/2.25));
   c.fillRect(0,0,1600,900);c.globalAlpha=1;
   seek.value=t;
 }
 function tick(){
   if(!modal.open)return;
   draw(track.currentTime);
   if(!track.paused)frame=requestAnimationFrame(tick);
 }
 function controls(){
   modal.classList.add('visible');clearTimeout(hide);
   pause.textContent=track.paused?'Дальше':'Пауза';
   mute.textContent=track.muted?'Вкл. звук':'Без звука';
   if(!track.paused)hide=setTimeout(()=>modal.classList.remove('visible'),1900);
 }
 function play(){
   track.play().catch(e=>{
     if(modal.open&&e.name!=='AbortError'){
       status.textContent='Не удалось запустить звук';controls();
     }
   });
 }
 function toggle(){if(track.paused)play();else track.pause()}
 launch.onclick=()=>{
   if(modal.open)return;
   window.algarSuspendScore?.(true);modal.showModal();
   c.fillStyle='black';c.fillRect(0,0,1600,900);
   status.textContent='Наедине · Эл Солитен';
   track.volume=Math.min(1,Math.max(0,Number(document.getElementById('volume').value)/100));
   const run=++session;
   const silent=!document.getElementById('musicOn').checked;
   track.muted=!ready||silent;
   track.currentTime=0;
   // Start inside the tap on iOS. Keep the intro silent until all textures decode.
   play();controls();
   load().then(()=>{
     if(!modal.open||run!==session)return;
     status.textContent='';
     if(!track.paused)track.currentTime=0;
     track.muted=silent;controls();
     draw(0);
   }).catch(()=>{
     loaded=null;if(run!==session)return;track.pause();status.textContent='Не удалось загрузить сцену. Откройте ролик ещё раз.';
   });
 };
 track.onplaying=()=>{cancelAnimationFrame(frame);controls();tick()};
 track.onpause=()=>{cancelAnimationFrame(frame);controls()};
 track.onseeked=()=>{if(modal.open)draw(track.currentTime)};
 track.onended=()=>modal.close();
 seek.oninput=()=>{track.currentTime=+seek.value;draw(track.currentTime);controls()};
 canvas.onclick=controls;
 modal.onpointermove=controls;
 pause.onclick=toggle;
 mute.onclick=()=>{track.muted=!track.muted;if(!track.volume)track.volume=.55;controls()};
 exit.onclick=()=>modal.close();
 modal.onclose=()=>{
   session++;track.pause();cancelAnimationFrame(frame);clearTimeout(hide);
   window.algarSuspendScore?.(false);launch.focus({preventScroll:true});
 };
 modal.onkeydown=e=>{
   e.stopPropagation();
   if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();toggle()}
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&modal.open)track.pause()});
})();
