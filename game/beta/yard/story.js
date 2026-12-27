'use strict';
const $=id=>document.getElementById(id), box=$('p-dialogue'), spot=$('spot'), cut=$('cut'), set=$('set'), cast=$('cast');
const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const clamp=x=>Math.min(1,Math.max(0,x)), smooth=x=>clamp(x)**2*(3-2*clamp(x));
const cry=new Audio('yard/cry.mp3'), art={}, poses={};
function preload(src){const img=new Image();img.src=src;return img}
for(const key of ['day','broken','dusk','inn','torven'])art[key]=preload('yard/'+key+'.webp');
for(const [id,list] of Object.entries({el:[1,4,20,21,22,23],tom:[3,4]}))
 for(const n of list)poses[id+n]=preload('assets/characters/'+id+'/cast-'+n+'.webp');
let ac, output, muted=false;
function unlock(){
 if(!ac){
  ac=new (window.AudioContext||window.webkitAudioContext)();
  output=ac.createGain();output.connect(ac.destination);output.gain.value=muted?0:.65;
 }
 if(ac.state==='suspended')ac.resume();
}
function fx(from,to,duration,volume,noise=false){
 if(!ac)return;
 const t=ac.currentTime, g=ac.createGain(), tone=noise?ac.createBufferSource():ac.createOscillator();
 let port=tone;
 if(noise){
  const b=ac.createBuffer(1,Math.ceil(duration*ac.sampleRate),ac.sampleRate),a=b.getChannelData(0);
  for(let i=0;i<a.length;i++)a[i]=2*Math.random()-1;
  tone.buffer=b;port=ac.createBiquadFilter();port.type='bandpass';tone.connect(port);
 }
 port.frequency.setValueAtTime(from,t);port.frequency.exponentialRampToValueAtTime(to,t+duration);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+(noise?duration*.32:.008));g.gain.exponentialRampToValueAtTime(.0001,t+duration);
 port.connect(g);g.connect(output);tone.start();tone.stop(t+duration);
}
function ring(){fx(2670,2530,.32,.16);fx(1280,1282,1.9,.13);fx(840,839,2.4,.09)}
$('sound').onclick=()=>{unlock();muted=!muted;cry.muted=muted;output.gain.value=muted?0:.65;$('sound').textContent=muted?'× ♫':'♫'};
$('exitYard').onclick=()=>{if(parent!==window)parent.postMessage({type:'algar-yard-close'},location.origin);else location.href='index.html'};
let proceed;
function advance(){unlock();if(proceed){const r=proceed;proceed=null;r()}}
box.onclick=advance;
document.onkeydown=e=>{
 if(e.key==='Escape')$('exitYard').click();
 if(!e.repeat&&['Enter',' '].includes(e.key)&&!e.target.closest('button')){e.preventDefault();advance()}
};
function removeActor(im){im.classList.add('out');setTimeout(()=>im.remove(),370)}
function clearCast(){for(const im of cast.children)removeActor(im)}
async function say(id,n,text,together=false){
 const who=id==='tom'?'tom':'el', thought=id==='mind';
 for(const im of cast.querySelectorAll('img:not(.out)')){
  if(im.classList.contains(who)){if(im.dataset.pose!==who+n)removeActor(im)}
  else if(!together)removeActor(im);
  else im.classList.add('dim');
 }
 let im=cast.querySelector('[data-pose="'+who+n+'"]:not(.out)');
 if(!im){
  im=poses[who+n].cloneNode(); im.className=who+' out';im.dataset.pose=who+n;
  im.alt='';cast.append(im);im.offsetWidth;im.classList.remove('out');
 }
 im.classList.remove('dim');
 box.dataset.speaker=who;box.dataset.side=who==='tom'?'right':'left';
 box.classList.toggle('thought-mode',thought);
 $('p-name').textContent=who==='tom'?'Том Амик':'Эл Солитен';
 $('p-text').textContent=text;box.hidden=false;
 box.animate([{opacity:0},{opacity:1}],{duration:230});
 await new Promise(r=>proceed=r);box.hidden=true;
}
const el=(n,t,b)=>say('el',n,t,b),think=(n,t)=>say('mind',n,t),tom=(n,t)=>say('tom',n,t,true);
function place(key){
 const inside=['bar','room'].includes(key);
 $('art').style.backgroundImage='url('+art[inside?'inn':key].src+')';
 $('art').style.backgroundPosition=key==='room'?'bottom':'top';
 $('art').style.backgroundSize=inside?'100% 200%':'100% 100%';
 set.style.transform='';ctx.clearRect(0,0,1920,1080);
}
async function transition(key,title){
 clearCast();cut.querySelector('strong').textContent=title;cut.hidden=false;
 await sleep(350);place(key);await sleep(930);
 await cut.animate([{opacity:1},{opacity:0}],{duration:400}).finished;cut.hidden=true;
}
async function action(x,y,label){
 clearCast();spot.classList.toggle('edge',x>80);spot.style.left=x+'%';spot.style.top=y+'%';spot.setAttribute('aria-label',label);
 spot.hidden=false;
 await new Promise(r=>spot.onclick=()=>{unlock();spot.hidden=true;spot.onclick=null;r()});
}
function glow(x,y,r,color){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
}
function crystal(x,y,s){
 ctx.save();ctx.translate(x,y);ctx.rotate(.91);ctx.scale(s,s);
 glow(0,0,92,'#47ffdaae');
 for(const [a,b,col] of [[-18,-4,'#0b928c'],[-4,9,'#b3ffeb'],[9,18,'#24d9fe']]){
  ctx.beginPath();ctx.moveTo(0,-48);ctx.lineTo(a,0);ctx.lineTo(0,38);ctx.lineTo(b,0);ctx.fillStyle=col;ctx.fill();
 }
 ctx.restore();
}
function cloth(){
 ctx.save();ctx.translate(1761,717);ctx.rotate(.28);
 ctx.fillStyle='#602020';ctx.strokeStyle='#e2b088';ctx.lineWidth=1.6;
 const rag=new Path2D('M0 0 L12 7 11 21 14 29 5 25 3 35 -2 27 -9 31 -6 15 -13 12 Z');
 ctx.fill(rag);ctx.stroke(rag);glow(0,0,10,'#fffada');
 ctx.fillStyle='#211c21';ctx.beginPath();ctx.arc(0,0,4,0,7);ctx.fill();ctx.restore();
}
// The front keeps pushing toward El while the rear is pulled into the fissure.
function plir(x,y,k,t,pull){
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);
 glow(0,0,240,'#0c1023ed');
 ctx.shadowBlur=15;ctx.shadowColor='#488cc6';ctx.fillStyle='#02030b';
 ctx.beginPath();
 for(let i=0;i<120;i++){
  const a=i*Math.PI/60, r=1+.09*Math.sin(5*a+4*t)+.06*Math.sin(9*a-7*t)+.035*Math.sin(22*a+t*6);
  ctx.lineTo(107*r*Math.cos(a),131*r*Math.sin(a));
 }
 ctx.fill();ctx.shadowBlur=0;
 for(let i=0;i<66;i++){
  const a=i*2.4+t*.34, dx=Math.cos(a),dy=Math.sin(a),wave=Math.sin(i*37+5*t);
  const reach=135+36*wave+42*Math.sin(i*5+t*3);
  ctx.beginPath();ctx.moveTo(dx*68-dy*34,dy*84+dx*34);
  ctx.quadraticCurveTo(dx*130+wave*45,dy*129,dx*reach+60+pull*(120+i%8*40),dy*reach-55-pull*90);
  ctx.quadraticCurveTo(dx*109+wave*32,dy*102,dx*72+dy*27,dy*80-dx*27);
  ctx.fillStyle=i%8?'#02030bec':'#08122ee0';ctx.fill();
 }
 glow(-52,-24,36,'#48bdff83');ctx.restore();
}
function rift(a,t){
 if(a<.03)return;ctx.save();ctx.translate(1480,510);ctx.scale(a,1);
 glow(0,0,190,'#295899aa');ctx.shadowColor='#7edbff';ctx.shadowBlur=19;
 ctx.strokeStyle='#91ceff';ctx.lineWidth=2;ctx.fillStyle='#01030b';ctx.beginPath();
 for(const d of [1,-1])for(let i=-16;i<=16;i++){
  const y=d*i;ctx.lineTo(d*(1-y*y/256)*(54+8*Math.sin(i*5+t*6))+y*1.6,y*10);
 }
 ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
}
let start=0,entry=0,live=false;
function frame(now){
 const t=live?(now-start)/1000:0, clock=now/1000;
 ctx.clearRect(0,0,1920,1080);
 const rush=smooth((t-1.1)/1.32),drag=smooth((t-4.25)/1.64),vanish=smooth((t-6.1)/1.35);
 if(t<7.7)rift(.18+.05*Math.sin(4*clock)+.86*smooth((t-3.1)/1.5)-smooth((t-6.7)/1.0),clock);
 if(t<7.45){
  const k=1-vanish;
  ctx.save();const haul=live?1:smooth((now-entry)/1800);ctx.translate(1180+140*haul+160*vanish,729-53*haul-146*vanish-27*drag);
  ctx.scale(k,k);ctx.rotate(-.16-.46*vanish);ctx.filter='brightness(.63)';ctx.drawImage(art.torven,-304,-62,388,129);ctx.restore();
  const p=(rush-drag),pull=smooth((t-3.4)/.8)*(1-drag);
  plir(1380-735*p+100*vanish+pull*13*Math.sin(47*t),523+67*p-30*vanish,(.62+1.06*p)*k,clock,pull);
 }
 if(live){
  const fall=clamp(t/.64);
  crystal(388+330*fall,484+409*fall**2-50*Math.abs(Math.sin(clamp((t-.64)/.44)*Math.PI)),1);
  if(t>.64&&t<2.1){
   const f=(t-.64)/1.46;
   glow(718,893,1340,'rgba(153,255,255,'+(1-f)**5+')');
   for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(718,893,Math.max(1,f*1800-i*130),Math.max(1,f*580-i*50),0,0,7);ctx.strokeStyle='rgba(137,255,242,'+(1-f)*.85+')';ctx.lineWidth=4;ctx.stroke()}
  }
 }
 if(t<8)requestAnimationFrame(frame);
}
async function encounter(){
 place('broken');entry=performance.now();requestAnimationFrame(frame);
 await sleep(1750);await think(21,'Это же тот мужчина из зала… Что его тащит?!');
 cast.querySelector('.el:not(.out)')?.classList.add('recoil');start=performance.now();live=true;
 for(const [ms,call] of [[645,ring],[1120,()=>fx(230,2600,1.7,.76,true)],[2330,()=>fx(109,34,2.8,.29)],[3500,()=>fx(1100,110,2.6,.6,true)],[4420,()=>fx(62,175,2,.22)],[6720,()=>fx(2600,74,1.18,.7,true)]])setTimeout(call,ms);
 await sleep(8100);
 await action(37.4,82.7,'Поднять кристалл');ctx.clearRect(0,0,1920,1080);
 await el(21,'Том! Сюда! Скорее!');
}
async function story(){
 place('day');
 await think(1,'Мусор вынесу, и можно на рынок. Только бы Том опять не вспомнил про какую-нибудь мелочь.');
 await action(63,57,'Оставить мешок у бочек');fx(320,82,.6,.44,true);
 await transition('bar','Вечер');
 await think(22,'Да что он всё на дверь оглядывается? Даже к кружке не притронулся.');
 await think(1,'Уже уходит?');
 clearCast();fx(130,44,.4,.32);await sleep(330);
 await think(21,'Ох, как он в этого здоровяка врезался…');
 ring();crystal(1020,804,.86);
 await action(53,74,'Поднять поясной кристалл');ctx.clearRect(0,0,1920,1080);
 await el(20,'Эй! Постойте! Вы кристалл обронили!');
 await action(51,46,'Выйти следом');
 place('dusk');cry.play().catch(()=>{});await sleep(1750);
 await think(21,'За ящиками!');await encounter();
 await transition('dusk','Мгновение спустя');
 await el(4,'Вот здесь! Том, помоги мне его…');
 await tom(4,'Кого?',true);
 await el(21,'Погоди. Тут же всё в крови было. А эти ящики… Они же в щепки разлетелись!',true);
 await tom(3,'Эл, я прямо за тобой вышел. Тут никого.',true);
 await el(20,'Я видел, как его волокли туда, между ящиками. Клянусь тебе, Том. Вот его кристалл!',true);
 await tom(4,'Верю, что ты его нашёл. Слушай, ты с утра на ногах. Давай я сам закрою зал?',true);
 await transition('room','Поздняя ночь');
 await think(20,'При ударе он вспыхнул. Значит, эхо должно было записаться.');
 crystal(1114,648,2.4);await action(58,60,'Попробовать вызвать эхо');ctx.clearRect(0,0,1920,1080);fx(365,116,.45,.12);
 await think(20,'Молчит. Конечно… Личный кристалл. Я же не его хозяин.');
 await think(22,'Оно было в двух шагах от меня. Ещё секунда, и…');
 await think(23,'Почему оно остановилось?');
 await transition('day','Следующее утро');cloth();
 await think(22,'Вот этот ящик. Я точно помню, как торчали доски.');
 set.style.transformOrigin='92% 66%';set.style.transform='scale(1.7)';
 await action(91.4,65,'Осмотреть гвоздь');
 await think(21,'На гвозде… Ткань? И кровь ещё не совсем засохла.');
 await action(91.4,65,'Забрать лоскут');ctx.clearRect(0,0,1920,1080);set.style.transform='';
 await el(4,'Том! Глянь, что я нашёл! Если это с его одежды…');
 await tom(4,'Ты чего это задумал?');
 await el(20,'Если на ткани его кровь, может, кристалл отзовётся?',true);
 crystal(980,583,2.3);ctx.save();ctx.translate(-2500,-870);ctx.scale(2,2);cloth();ctx.restore();await action(51,54,'Приложить лоскут к кристаллу');ctx.clearRect(0,0,1920,1080);fx(365,116,.45,.12);
 await think(20,'Ничего.');
 await tom(3,'Эл, эту лазейку прикрыли много лет назад. Иначе любой цирюльник мог бы читать чужие записи.',true);
 await el(23,'Ладно. А как этот лоскут оказался на гвозде, если вчера здесь ничего не было?',true);
 clearCast();cut.hidden=false;cut.querySelector('strong').textContent='Окровавленный лоскут';
 cut.querySelector('small').textContent='Улика найдена';
 const again=cut.querySelector('button');again.hidden=false;again.onclick=()=>location.reload();
}
Promise.all(Object.values(art).map(im=>im.decode())).then(story).catch(e=>{
 console.error(e);cut.hidden=false;cut.querySelector('strong').textContent='Не удалось открыть сцену';
 const retry=cut.querySelector('button');retry.hidden=false;retry.onclick=()=>location.reload();
});
