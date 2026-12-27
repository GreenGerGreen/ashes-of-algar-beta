'use strict';
const $=id=>document.getElementById(id), box=$('p-dialogue'), spot=$('spot'), cut=$('cut'), set=$('set');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const cry=new Audio('yard/cry.mp3');
const actors=$('actors'),veil=$('veil'), root=$('art');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const frames=new Map(), people=new Map(), gem=new Image();
gem.src='yard/frames/stone.webp';
function loadFrame(key){
 if(!frames.has(key)){
  const im=new Image();im.alt='';im.className='plate';im.src='yard/frames/'+key+'.webp';
  frames.set(key,im);
 }
 return frames.get(key);
}
async function ready(...keys){await Promise.all(keys.map(key=>loadFrame(key).decode()))}
function preload(...keys){keys.forEach(loadFrame)}
// One physical prop. Position and projected length in percent of each shot.
const marks={
 collisionplate:[49.7,85,6.1,69], watchplate:[42.2,56.5,11.8,14],
 impactplate:[54.1,43.7,33,34],goneplate:[45.4,76.4,6.2,73],
 rushplate:[68,81,5.3,73],roomplate:[52.2,30,8.5,16],
 sleeplessplate:[78,87,9,65],evidenceplate:[62,51.7,32.5,55]
};
const night={
 attack:['66% 45%',.55],fear:['43% 42%',.16],rushplate:['54% 39%',.24],
 halt:['33% 37%',.41,'58% 54%'],pull:['73% 40%',.18,'34% 64%'],goneplate:['46% 73%',.56]
};
function stone(parent,[x,y,h,angle]){
 const im=gem.cloneNode();im.alt='';im.className='stone';
 im.style.cssText='left:'+x+'%;top:'+y+'%;height:'+h+'%;--angle:'+angle+'deg';
 parent.append(im);return im;
}
function motion(node,frames,ms,options={}){
 if(!reduced)return node.animate(frames,{duration:ms,easing:'ease-in-out',fill:'both',...options});
}
function shot(key,zoom=1,origin='50% 50%',duration=5600){
 const scene=document.createElement('section');scene.className=key;
 scene.append(loadFrame(key));
 let item;
 if(marks[key])item=stone(scene,marks[key]);
 const light=document.createElement('div');light.className='light';scene.append(light);
 if(night[key]){
  const [source,shade,spread]=night[key];scene.classList.add('nocturne');
  light.style.cssText='--source:'+source+';--shade:'+shade+';--spread:'+(spread||'43% 60%');
 }
 scene.style.transformOrigin=origin;
 root.replaceChildren(scene);
 if(zoom!==1)motion(scene,[{transform:'scale(1)'},{transform:'scale('+zoom+')'}],duration);
 return item;
}
async function show(key,...args){await ready(key);return shot(key,...args)}
async function fade(to,ms){
 if(!reduced)await veil.animate([{opacity:1-to},{opacity:to}],{duration:ms,easing:'ease-in-out'}).finished;
 veil.style.opacity=to;
}
function clearActors(){actors.replaceChildren()}
async function transition(key,zoom=1,origin){
 await fade(1,370);clearActors();await ready(key);shot(key,zoom,origin);
 await sleep(180);await fade(0,540);
}
// Normalize sprite height to El 178 cm / Tom 173 cm and register each pose by its head.
const anchors={el:{1:47,4:35,9:51,21:38,22:59,23:52},tom:{4:48,7:39,8:46,11:43,12:34}};
function pose(id,n){
 const key=id+n;
 if(!people.has(key)){
  const img=new Image();img.alt='';img.src='assets/characters/'+id+'/cast-'+n+'.webp';people.set(key,img);
 }
 return people.get(key);
}
function warmCast(){for(const id in anchors)for(const n in anchors[id])pose(id,n)}
async function stagePair(active,e,t,prop=false){
 const pair=[['el',e],['tom',t]];
 await Promise.all(pair.map(([id,n])=>pose(id,n).decode()));
 for(const [id,n] of pair){
  const old=actors.querySelector('.'+id);
  if(old&&old.dataset.pose===String(n)&&!!old.querySelector('.stone')===(prop&&id==='el')){
   old.className='person '+id+(active===id?' active':' rest');continue;
  }
  const who=document.createElement('div'),isEl=id==='el',h=151*(isEl?1:173/178),im=pose(id,n).cloneNode();
  const head=isEl?anchors[id][n]:100-anchors[id][n];
  const x=(isEl?24:76)+(50-head)/100*h*pose(id,n).naturalWidth/pose(id,n).naturalHeight*9/16;
  who.style.cssText='height:'+h+'%;left:'+x+'%;top:'+(160-h)+'%';
  who.className='person '+id+(active===id?' active':' rest');who.dataset.pose=n;who.append(im);
  if(prop&&isEl)stone(who,[89,22.9,4.7,64]);
  actors.append(who);
  if(old)old.remove();
  else motion(who,[{opacity:0},{opacity:1}],290);
 }
}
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
async function say(id,text,side='left'){
 const who=id==='tom'?'tom':'el', thought=id==='mind';
 box.dataset.speaker=who;box.dataset.side=side;
 box.classList.toggle('thought-mode',thought);
 $('p-name').textContent=who==='tom'?'Том Амик':'Эл Солитен';
 $('p-text').textContent=text;box.hidden=false;
 box.animate([{opacity:0},{opacity:1}],{duration:230});
 await new Promise(r=>proceed=r);box.hidden=true;
}
const el=(text,side)=>say('el',text,side),think=(text,side)=>say('mind',text,side),tom=text=>say('tom',text,'right');
async function action(x,y,label){
 spot.classList.toggle('edge',x>80);spot.classList.toggle('near',x<20);spot.classList.toggle('low',y>81);
 spot.style.left=x+'%';spot.style.top=y+'%';spot.setAttribute('aria-label',label);
 spot.hidden=false;
 await new Promise(r=>spot.onclick=()=>{unlock();spot.hidden=true;spot.onclick=null;r()});
}
async function dialogue(id,e,t,line,prop=false){
 await stagePair(id,e,t,prop);
 await say(id,line,id==='tom'?'right':'left');
}
function flicker(tint,peak,duration){
 const f=document.createElement('div');f.className='light';f.style.background=tint;
 root.lastElementChild.append(f);
 if(reduced){f.remove();return}
 motion(f,[{opacity:0},{opacity:peak,offset:.12},{opacity:0}],duration);
}
async function story(){
 await Promise.all([gem.decode(),show('morning')]);
 preload('bar','collisionplate','watchplate','doorway');
 await think('Мусор вынесу, и можно на рынок. Только бы Том опять не вспомнил про какую-нибудь мелочь.');
 await action(35,59,'Оставить мешок у бочек');fx(320,82,.6,.44,true);
 await transition('bar',1.05,'76% 32%');
 preload('attack','impactplate','fear','rushplate','halt','pull','goneplate');
 await think('Что он всё на дверь оглядывается? Даже к кружке не притронулся.');
 await think('Уже уходит?');
 fx(130,44,.4,.32);
 const dropped=await show('collisionplate');
 motion(dropped,[{top:'37%',left:'58%',rotate:'-114deg'},{top:'85%',left:'50%',rotate:'-18deg',offset:.65},{top:'81%',rotate:'-4deg',offset:.8},{top:'85%',left:'49.7%',rotate:'0deg'}],670,{easing:'ease-in'});
 await sleep(492);fx(2230,1890,.25,.13);await sleep(240);
 await action(50,85,'Поднять поясной кристалл');dropped.remove();
 await show('watchplate');await el('Эй! Постойте! Вы кристалл обронили!');
 await action(88,44,'Выйти следом');
 await show('doorway',1.07,'73% 50%',2900);
 cry.play().catch(()=>{});await sleep(1700);
 await think('За ящиками…');
 await encounter();
 preload('roomplate','sleeplessplate');
 await transition('evening');
 actors.className='night';
 await dialogue('el',4,12,'Вот здесь! Том, помоги мне его…');
 await dialogue('tom',21,4,'Кого?');
 await dialogue('el',21,12,'Погоди. Тут же всё в крови было.');
 await dialogue('el',9,12,'А ящики? Том, я видел, как они разлетелись в щепки!');
 await dialogue('tom',1,11,'Эл, я прямо за тобой вышел. Тут никого.');
 await dialogue('el',4,12,'Я видел, как его волокли туда, в темноту. Смотри, вот его кристалл.',true);
 await dialogue('tom',4,12,'Я верю, что ты его нашёл.',true);
 await dialogue('tom',22,4,'Слушай, ты с утра на ногах. Давай я сам закрою зал?');
 await transition('roomplate');actors.className='';
 preload('clue','nail','cleanDay','evidenceplate');
 await think('При ударе он вспыхнул. Значит, эхо должно было записаться.','right');
 await action(52,30,'Попробовать вызвать эхо');fx(365,116,.45,.12);
 await sleep(640);await think('Молчит. Конечно… Личный кристалл. Я же не его хозяин.','right');
 await show('sleeplessplate',1.04,'32% 38%',8200);
 await think('Оно было в двух шагах от меня. Ещё секунда, и…','right');
 await think('Почему оно остановилось?','right');
 await transition('clue');
 await think('Вот этот ящик. Я точно помню, как торчали доски.');
 await action(88,69,'Осмотреть гвоздь');
 await show('nail',1.06,'49% 45%');
 await think('На гвозде… Ткань? И кровь ещё не совсем засохла.');
 await action(49,45,'Забрать лоскут');
 await show('cleanDay');
 await dialogue('el',4,12,'Том! Глянь, что я нашёл! Если это с его одежды…');
 await dialogue('tom',22,4,'Ты чего это задумал?');
 const proof=await show('evidenceplate');clearActors();
 await el('Если на ткани его кровь, может, кристалл отзовётся?');
 await action(55,52,'Приложить лоскут к кристаллу');motion(proof,[{left:'62.2%',top:'51.7%'},{left:'59.8%',top:'44%'}],370);await sleep(370);fx(365,116,.45,.12);
 await sleep(640);await think('Ничего.');
 await show('cleanDay');
 await dialogue('tom',22,8,'Эл, эту лазейку прикрыли много лет назад. Иначе любой цирюльник мог бы читать чужие записи.');
 await dialogue('el',23,7,'Ладно. А как этот лоскут оказался на гвозде, если вчера здесь ничего не было?');
 cut.hidden=false;cut.querySelector('strong').textContent='Окровавленный лоскут';
 cut.querySelector('small').textContent='Улика найдена';
 const again=cut.querySelector('button');again.hidden=false;again.onclick=()=>location.reload();
}
async function encounter(){
 await show('attack',1.10,'68% 46%',5300);
 await sleep(1350);
 await think('Это он… Его кто-то тащит!');
 await ready('impactplate','fear','rushplate','halt','pull','goneplate');
 preload('evening');warmCast();
 $('prologue').classList.add('cinema');
 const falling=shot('impactplate');
 motion(falling,[{top:'-20%',rotate:'-58deg'},{top:'43.7%',rotate:'0deg'}],310,{easing:'ease-in'});
 await sleep(310);ring();flicker('radial-gradient(ellipse at 50% 58%,#d1ffff,#228db544)',.79,670);
 await sleep(510);
 shot('fear',1.04,'42% 42%',1100);fx(230,2600,1.7,.65,true);
 await sleep(765);
 shot('rushplate',1.16,'54% 37%',740);
 await sleep(705);
 shot('halt',1.06,'26% 38%',2800);fx(109,34,2.7,.28);
 await sleep(2030);fx(1120,110,2.5,.57,true);
 await sleep(320);
 shot('pull',1.08,'73% 43%',1640);fx(62,175,2,.19);
 await sleep(1270);fx(2600,74,1.18,.66,true);
 await sleep(340);await fade(1,145);
 const fallen=shot('goneplate');await sleep(420);await fade(0,760);
 $('prologue').classList.remove('cinema');
 await sleep(600);await action(45.4,76.4,'Поднять кристалл');fallen.remove();
 await el('Том! Сюда! Скорее!');
}
story().catch(e=>{
 console.error(e);veil.style.opacity=0;cut.hidden=false;cut.querySelector('strong').textContent='Не удалось открыть сцену';
 const retry=cut.querySelector('button');retry.hidden=false;retry.onclick=()=>location.reload();
});
