(() => {
 'use strict';
 const launch=document.getElementById('reelsLaunch');
 const modal=document.createElement('dialog');
 modal.id='algarReel';
 modal.setAttribute('aria-label','Наедине · Эл Солитен');
 modal.innerHTML='<canvas width="1280" height="640"></canvas><audio preload="none" src="reels/river.mp3"></audio><output></output><footer><button>Пауза</button><input type="range" min="0" max="17.12" step=".05" value="0" aria-label="Время"><button>Звук</button><button>В меню</button></footer>';
 document.body.append(modal);
 const [pause,mute,exit]=modal.querySelectorAll('button');
 const [canvas,track,status]=modal.children, seek=modal.querySelector('input');
 const c=canvas.getContext('2d',{alpha:false});
 const art={};
 let loaded,ready=false,frame,hide,session=0;
 function load(){
   return loaded ||= Promise.all(['friends','place','solo','taren','arm','end','hall'].map(name=>{
     const im=art[name]=new Image();
     im.src='reels/'+name+'.webp';
     return im.decode();
   })).then(()=>{ready=true});
 }
 // 24 fps exposure sheet. Time in seconds, drawing held for the specified
 // number of frames. A cut can continue a gesture interrupted by a reaction.
 const shots=[
   [0,'friends',[0,1],[9],1.09,1,.48,.32],
   [.98,'place',[3],[],1.05,1.19,.53,.61],
   [1.86,'solo',[0,1,2,3,4,3,4],[5,3,3,3,6,3],1,1.075,.24,.31],
   [3.19,'friends',[2,3,4,5,6,7],[3,3,4,3,3],1,1.05,.43,.33],
   [4.85,'place',[0],[],1.17,1.01,.26,.42],
   [6.22,'place',[1],[],1.035,1.135,.91,.35],
   [7.03,'place',[2],[],1.03,1.13,.72,.26],
   [7.78,'taren',[0,1,2,3,4],[5,3,3,3],1.01,1.09,.69,.32],
   [8.86,'arm',[0,1,2,3,4,5,6],[5,4,4,4,5,4],1.14,1,.29,.47],
   [10.47,'solo',[4,5,6,7,6,5],[3,3,3,9,3],1.08,1.16,.22,.07],
   [11.63,'taren',[4,5], [6],1.32,1.39,.65,.25],
   [12.49,'end',[0,1,2,3,4,5,6,7],[5,3,4,3,4,3,3],1,1.07,.38,.38],
   [14.27,'hall',[0,1,2,3,4,5,6,7],[3,3,3,3,3,3,3],1.07,1,.33,.31],
   [15.48,'taren',[5,6,7],[5,3],1.07,1,.64,.34],
   [17.12]
 ];
 const {sin,cos,PI}=Math;
 function light(x,y,r,color,amount){
   c.save();
   c.globalCompositeOperation='lighter';
   c.globalAlpha=Math.max(0,Math.min(1,amount));
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,color);g.addColorStop(1,color+'00');
   c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
 }
 function crystal(x,y,r,t){
   const f=.5+.3*cos(6.6*t)+.18*sin(12*t);
   light(x,y,r*3.1,'#426afa',.38*f);
   light(x,y,r*.85,'#9bdeff',f);
   c.save();c.translate(x,y);c.rotate(-.43);
   c.scale(1,.033);light(0,0,4*r,'#77ccff',f*.52);c.restore();
 }
 function river(x,y,t){
   c.save();c.translate(x,y);c.scale(1,.065);
   for(let j=0;j<24;j++){
     const a=j*47+1.6*t;
     light(33*sin(j*77.39)+7*cos(a),j*61,12+8*sin(a),'#8fbaf2',.12+.09*cos(a));
   }
   c.restore();
 }
 function draw(t){
   if(!ready)return;
   let i=0;
   while(i<shots.length-2 && shots[i+1][0]<=t)i++;
   const [start,key,cels,holds,z0,z1,ax,ay]=shots[i];
   const u=Math.min(1,(t-start)/(shots[i+1][0]-start));
   let exposure=Math.floor((t-start)*24),n=0;
   while(n<holds.length && exposure>=holds[n])exposure-=holds[n++];
   const cel=cels[n],wide=key==='place',img=art[key];
   const w=img.width/2,h=img.height/(wide?2:4);
   const sx=(cel%2)*w+4,sy=(cel>>1)*h+4;
   const z=z0+(z1-z0)*u*(1.3-.3*u);
   c.save();
   c.translate((1-z)*1280*ax,(1-z)*640*ay);
   c.scale(z,z);
   if(wide&&cel===2){c.translate(1280,0);c.scale(-1,1)}
   c.drawImage(img,sx,sy,w-8,h-8,0,0,1280,640);
   if(wide&&cel===0){
     river(1117,255,t);
     for(const [x,y] of [[255,483],[433,378],[487,420],[645,319],[918,291],[559,571],[1127,360]]){
       light(x,y,78,'#ff852c',.16+.047*sin(t*16+x)+.04*cos(y+22*t));
     }
   }
   if(wide&&cel===1){
     light(732,550,162,'#ff942c',.15+.05*sin(17*t));
     river(1073,180,t);
   }
   if(wide&&cel===2)river(1218,321,t);
   if(wide&&cel===3){
     crystal(656,392,67,t);
     const phase=(u-.51)*5;
     light(657+phase*14,386+phase*25,22,'#d3faff',Math.exp(-phase*phase));
   }
   if(key==='arm'){
     const x=[498,505,508,510,516,532,537][cel];
     const y=[432,449,448,457,454,449,447][cel];
     crystal(x,y,cel?24:9,t);
   }
   if(key==='taren'){
     light(298,377,182,"#647eb5",.03+.018*cos(4*t));
     light(540,93,562,'#ff8e4a',.046+.05*u);
   }
   if(key==='friends'&&cel>3){
     light(358+u*61,171,45,'#ffd392',.29*Math.exp(-80*(u-.57)**2));
   }
   c.restore();
   // Scattered candlelight, with the brightest reflections kept below faces.
   const cool=key==='taren';
   light(cool?35:1240,651,430,cool?'#608bcd':'#ff7431',.105+.022*sin(10*t));
   for(let j=0;j<23;j++){
     const size=1+(j%4);
     light((j*373+t*size*7)%1320,670-(j*73+t*size*8)%695,size,'#ffd7a1',.12+.09*sin(t*3+j));
   }
   const edge=c.createRadialGradient(640,316,230,640,316,735);
   edge.addColorStop(0,'#08061800');edge.addColorStop(1,'#06071880');
   c.fillStyle=edge;c.fillRect(0,0,1280,640);
   c.fillStyle='#060510';c.globalAlpha=Math.min(1,Math.max(0,1-t/.36,(t-16.35)/.7));
   c.fillRect(0,0,1280,640);c.globalAlpha=1;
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
   c.fillStyle='black';c.fillRect(0,0,1280,640);
   status.textContent='Наедине · Эл Солитен';
   track.volume=Math.min(1,Math.max(0,Number(document.getElementById('volume').value)/100));
   const run=++session;
   const silent=!document.getElementById('musicOn').checked;
   track.muted=!ready||silent;
   track.currentTime=0;
   // Start inside the tap on iOS. Keep the intro silent until all textures decode.
   play();
   load().then(()=>{
     if(!modal.open||run!==session)return;
     status.textContent='';
     if(!track.paused)track.currentTime=0;
     track.muted=silent;modal.classList.remove("visible");
     draw(0);
   }).catch(()=>{
     loaded=null;if(run!==session)return;track.pause();status.textContent='Не удалось загрузить сцену. Откройте ролик ещё раз.';
   });
 };
 track.onplaying=()=>{cancelAnimationFrame(frame);tick()};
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
