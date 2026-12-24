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
   return loaded ||= Promise.all(['salon','solo','cheer','wine','aria','bow','crowd','near'].map(name=>{
     const im=art[name]=new Image();
     im.src='reels/'+name+'.webp';
     return im.decode();
   })).then(()=>{ready=true});
 }
 // 24 fps exposure sheet. Time in seconds, drawing held for the specified
 // number of frames. A cut can continue a gesture interrupted by a reaction.
 const shots=[
   [0,'salon',[0],[],1.02,1.14,.55,.42],
   [1.01,'salon',[3],[],1.03,1.22,.5,.5],
   [1.86,'solo',[0,1,2,3,4,3,4],[5,4,3,3,7,4],1,1.09,.24,.31],
   [3.19,'cheer',[0,1,2,3,4,5,6,7],[5,3,3,4,7,7,4],1,1.095,.61,.41],
   [4.85,'solo',[4,5,6,7],[3,4,4],1.22,1.09,.26,.38],
   [5.67,'salon',[1],[],1.13,1.01,.92,.44],
   [6.65,'wine',[0,1,2,3,4,5,6,7],[5,6,4,4,5,5,4],1,1.11,.34,.31],
   [8.44,'salon',[3],[],1.41,1.17,.54,.52],
   [8.86,'aria',[0,1,2,3,4,5,6,7],[5,4,4,4,4,5,5],1.18,1,.62,.4],
   [10.47,'solo',[4,5,6,7,6,5],[3,3,3,9,3],1.11,1.22,.22,.07],
   [11.63,'salon',[0],[],1.22,1.07,.58,.41],
   [12.49,'bow',[0,1,2,3,4,5,6,7],[6,4,4,5,4,4,5],1,1.07,.48,.38],
   [14.27,'crowd',[0,1,2,3,4,5,6,7],[3,3,3,4,3,4,3],1.085,1,.33,.31],
   [15.48,'salon',[2],[],1.08,1,.64,.34],
   [17.12]
 ];
 const {sin,cos}=Math;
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
 function draw(t){
   if(!ready)return;
   let i=0;
   while(i<shots.length-2 && shots[i+1][0]<=t)i++;
   const [start,key,cels,holds,z0,z1,ax,ay]=shots[i];
   const u=Math.min(1,(t-start)/(shots[i+1][0]-start));
   let exposure=Math.floor((t-start)*24),n=0;
   while(n<holds.length && exposure>=holds[n])exposure-=holds[n++];
   const cel=cels[n],wide=key==='salon',img=art[key];
   const w=img.width/2,h=img.height/(wide?2:4);
   const sx=(cel%2)*w+4,sy=(cel>>1)*h+4;
   const z=z0+(z1-z0)*u*(1.3-.3*u);
   c.save();
   c.translate((1-z)*1280*ax,(1-z)*640*ay);
   c.scale(z,z);
   c.drawImage(img,sx,sy,w-8,h-8,0,0,1280,640);
   if(wide&&cel===3){
     crystal(621,466,80,t);
     const phase=(u-.51)*5;
     light(612+phase*14,466+phase*25,22,'#d3faff',Math.exp(-phase*phase));
   }
   if(wide&&cel===0)crystal(650,175,15,t);
   if(key==="aria"){
     const x=[879,884,901,978,1005,1023,1039,1047][cel];
     const y=[558,529,519,518,519,520,521,524][cel];
     crystal(x,y,25,t);
     light(260,315,495,"#fb935e",.09*sin(u*3));
   }
   if(key==="bow")crystal(734,568+cel*5,18,t);
   if(key==='wine'&&cel>3){
     light(365+u*77,134,45,'#ffd392',.29*Math.exp(-80*(u-.57)**2));
   }
   c.restore();
   if(wide&&cel===0){
     const x=100*(u-.5);
     c.drawImage(art.near,-85+x,60+12*sin(t*3),1450,640);
   }
   const cool=wide&&cel===2;
   light(cool?35:1240,651,430,cool?'#608bcd':'#ff7431',.085+.022*sin(10*t));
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
