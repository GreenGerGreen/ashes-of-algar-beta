'use strict';
const $=id=>document.getElementById(id), box=$('p-dialogue'), spot=$('spot'), cut=$('cut'), set=$('set');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const cry=new Audio('yard/cry.mp3');
const frames=new Map();
function loadFrame(key){
 if(!frames.has(key)){
  const im=new Image();im.alt='';im.src='yard/frames/'+key+'.webp';
  frames.set(key,im);
 }
 return frames.get(key);
}
async function ready(...keys){
 await Promise.all(keys.map(key=>loadFrame(key).decode()));
}
function preload(...keys){keys.forEach(loadFrame)}
function shot(key,hard=false){
 const next=loadFrame(key), root=$('art');
 if(root.lastElementChild===next)return;
 next.className=hard?'hard':'';
 const old=root.lastElementChild;
 root.append(next);
 if(old){
  if(hard)old.remove();
  else setTimeout(()=>{if(root.lastElementChild!==old)old.remove()},320);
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
async function transition(key,title){
 cut.querySelector('strong').textContent=title;cut.hidden=false;
 await Promise.all([sleep(400),ready(key)]);shot(key,true);await sleep(840);
 await cut.animate([{opacity:1},{opacity:0}],{duration:380}).finished;cut.hidden=true;
}
async function action(x,y,label){
 spot.classList.toggle('edge',x>80);spot.classList.toggle('near',x<20);spot.classList.toggle('low',y>81);
 spot.style.left=x+'%';spot.style.top=y+'%';spot.setAttribute('aria-label',label);
 spot.hidden=false;
 await new Promise(r=>spot.onclick=()=>{unlock();spot.hidden=true;spot.onclick=null;r()});
}
async function show(key,hard=false){
 await ready(key);
 shot(key,hard);
}
async function story(){
 await show('morning',true);
 preload('bar','collision','watch');
 await think('Мусор вынесу, и можно на рынок. Только бы Том опять не вспомнил про какую-нибудь мелочь.');
 await action(35,59,'Оставить мешок у бочек');fx(320,82,.6,.44,true);
 await transition('bar','Вечер');
 preload('evening','attack','impact','fear','rush','halt','pull','gone');
 await think('Что он всё на дверь оглядывается? Даже к кружке не притронулся.');
 await think('Уже уходит?');
 await show('collision',true);fx(130,44,.4,.32);await sleep(330);
 ring();await think('Осторожнее!.. Погоди, что это у него выпало?');
 await action(50,79,'Поднять поясной кристалл');
 await show('watch');await el('Эй! Постойте! Вы кристалл обронили!');
 await action(88,44,'Выйти следом');
 cry.play().catch(()=>{});await sleep(800);
 await think('Это со двора!');
 await encounter();
 preload('room','sleepless');
 await transition('return','Мгновение спустя');
 await el('Вот здесь! Том, помоги мне его…');
 await tom('Кого?');
 await show('evening',true);
 await el('Погоди. Тут же всё в крови было. А эти ящики… Они же в щепки разлетелись!');
 await tom('Эл, я прямо за тобой вышел. Тут никого.');
 await show('answer');
 await el('Я видел, как его волокли туда, между ящиками. Клянусь тебе, Том. Вот его кристалл!');
 await tom('Верю, что ты его нашёл. Слушай, ты с утра на ногах. Давай я сам закрою зал?');
 await transition('room','Поздняя ночь');
 preload('clue','nail','talk','evidence');
 await think('При ударе он вспыхнул. Значит, эхо должно было записаться.','right');
 await action(53,30,'Попробовать вызвать эхо');fx(365,116,.45,.12);
 await sleep(580);await think('Молчит. Конечно… Личный кристалл. Я же не его хозяин.','right');
 await show('sleepless');
 await think('Оно было в двух шагах от меня. Ещё секунда, и…');
 await think('Почему оно остановилось?');
 await transition('clue','Следующее утро');
 await think('Вот этот ящик. Я точно помню, как торчали доски.');
 await action(88,69,'Осмотреть гвоздь');
 await show('nail',true);
 await think('На гвозде… Ткань? И кровь ещё не совсем засохла.');
 await action(49,45,'Забрать лоскут');
 await show('talk');
 await el('Том! Глянь, что я нашёл! Если это с его одежды…');
 await tom('Ты чего это задумал?');
 await show('evidence',true);
 await el('Если на ткани его кровь, может, кристалл отзовётся?');
 await action(55,52,'Приложить лоскут к кристаллу');fx(365,116,.45,.12);
 await sleep(640);await think('Ничего.');
 await show('talk');
 await tom('Эл, эту лазейку прикрыли много лет назад. Иначе любой цирюльник мог бы читать чужие записи.');
 await el('Ладно. А как этот лоскут оказался на гвозде, если вчера здесь ничего не было?');
 cut.hidden=false;cut.querySelector('strong').textContent='Окровавленный лоскут';
 cut.querySelector('small').textContent='Улика найдена';
 const again=cut.querySelector('button');again.hidden=false;again.onclick=()=>location.reload();
}
async function encounter(){
 await show('attack',true);
 await sleep(900);
 await think('Это же тот мужчина из зала… Что его тащит?!');
 // Decode the entire timed sequence before the crystal hits the stones.
 await ready('impact','fear','rush','halt','pull','gone');
 preload('return','answer');
 shot('impact',true);set.classList.add('flash');ring();
 await sleep(820);set.classList.remove('flash');
 shot('fear',true);fx(230,2600,1.65,.76,true);
 await sleep(680);shot('rush',true);
 await sleep(790);shot('halt',true);fx(109,34,2.8,.29);
 await sleep(1850);fx(1100,110,2.6,.6,true);
 await sleep(370);shot('pull',true);fx(62,175,2,.22);
 await sleep(1530);fx(2600,74,1.18,.7,true);
 await sleep(380);shot('gone',true);
 await sleep(970);
 await action(46,74,'Поднять кристалл');
 await el('Том! Сюда! Скорее!');
}
story().catch(e=>{
 console.error(e);cut.hidden=false;cut.querySelector('strong').textContent='Не удалось открыть сцену';
 const retry=cut.querySelector('button');retry.hidden=false;retry.onclick=()=>location.reload();
});
