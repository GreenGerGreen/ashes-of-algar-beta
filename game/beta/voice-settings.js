(()=>{'use strict';
const $=id=>document.getElementById(id),key='algar.beta.voice.';
const get=(k,d)=>{try{return localStorage.getItem(key+k)??d}catch{return d}},set=(k,v)=>{try{localStorage.setItem(key+k,String(v))}catch{}};
const on=$('voiceOn'),vol=$('voiceVolume'),thought=$('voiceThoughts');
let audio=null,last='',catalog=[];
function stop(){if(audio){audio.pause();audio=null}}
function sync(){on.checked=get('on','1')==='1';vol.value=get('volume','100');thought.checked=get('thoughts','1')==='1';vol.disabled=thought.disabled=!on.checked;if(!on.checked)stop();if(audio)audio.volume=Number(vol.value)/100;}
on.onchange=()=>{set('on',on.checked?'1':'0');sync()};vol.oninput=()=>{set('volume',vol.value);sync()};thought.onchange=()=>{set('thoughts',thought.checked?'1':'0');sync();if(!thought.checked&&$('p-dialogue')?.dataset.thought==='true')stop()};sync();
const norm=s=>String(s||'').trim().replace(/\s+/g,' ');
function play(row){stop();if(!on.checked||row.thought&&!thought.checked)return;const match=JSON.parse(get('take.'+JSON.stringify([row.speaker,norm(row.text),!!row.thought]),'null'))||catalog.find(x=>x.speaker===row.speaker&&norm(x.text)===norm(row.text)&&!!x.thought===!!row.thought);if(!match||!/^assets\/voices\/[a-zA-Z0-9_./-]+\.(wav|mp3|ogg)$/.test(match.file)||match.file.includes('..'))return;audio=new Audio(match.url||match.file);audio.volume=Number(vol.value)/100;audio.play().catch(()=>{});}
window.algarVoice={play,stop,approve:(row,file,url)=>set('take.'+JSON.stringify([row.speaker,norm(row.text),!!row.thought]),JSON.stringify({file,url})),settings:()=>({enabled:on.checked,volume:Number(vol.value),thoughts:thought.checked})};
fetch('assets/voices/manifest.json',{cache:'no-cache'}).then(r=>r.ok?r.json():[]).then(r=>{catalog=Array.isArray(r)?r:[]}).catch(()=>{});
function init(){const d=$('p-dialogue'),t=$('p-text');if(!d||!t)return;const check=()=>{const text=t.textContent,speaker=d.dataset.speaker||'',isThought=d.dataset.thought==='true'||d.dataset.thought==='1'||d.classList.contains('thought');const id=d.hidden?'':JSON.stringify([speaker,text,isThought]);if(id===last)return;last=id;if(!id)stop();else play({speaker,text,thought:isThought})};new MutationObserver(check).observe(d,{attributes:true,childList:true,subtree:true,characterData:true});$('p-next')?.addEventListener('click',stop,true);$('p-back')?.addEventListener('click',stop,true);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();