
(()=>{'use strict';
const assets=[['discovery','Обнаружение','assets/sounds/discovery.mp3'],['crystal','Голос кристалла','assets/sounds/crystal-voice.mp3'],...Array.from({length:5},(_,i)=>['heel-'+(i+1),'Шаг '+(i+1),'assets/sounds/heel-'+(i+1)+'.wav'])];
const types=[['pause','Пауза'],['caption','Текст / титр'],['fade','Затемнение'],['zoom','Приближение камеры'],['pulse','Мерцание кристалла'],['projection','Магическая проекция'],['sound','Звук'],['music','Музыкальная тема']];
let session=null,previewAudio=null;
const el=(tag,text)=>{const a=document.createElement(tag);if(text)a.textContent=text;return a};
const clamp=(v,min,max,d)=>Number.isFinite(Number(v))&&v!==''?Math.max(min,Math.min(max,Number(v))):d;
const sleep=(ms,s)=>new Promise(resolve=>{if(s.cancelled)return resolve(false);s.wake=()=>{clearTimeout(s.timer);s.wake=null;resolve(false)};s.timer=setTimeout(()=>{s.wake=null;resolve(!s.cancelled)},ms)});
function stop(){if(!session)return;const s=session;s.cancelled=true;s.wake?.();s.audio?.pause();s.overlay.remove();if(s.oldScore)window.algarMediaScore?.set(s.oldScore);session=null;s.finish?.(false)}
function stopPreview(){previewAudio?.pause();previewAudio=null}
function previewSound(id,gain=70){stopPreview();const src=assets.find(x=>x[0]===id)?.[2]||({menu:'assets/music/menu.mp3',hall:'assets/music/hall.mp3',guard:'assets/music/guard.mp3',room:'assets/music/room.mp3'})[id];if(!src)return false;previewAudio=new Audio(src);previewAudio.volume=clamp(gain,0,100,70)/100;previewAudio.play().catch(()=>{});return true}
function valid(seq){return seq&&Array.isArray(seq.steps)&&seq.steps.length>0&&seq.steps.length<=60&&seq.steps.every(x=>x&&types.some(t=>t[0]===x.type))}
function play(seq,{preview=false,background='',finish}={}){
 if(session||!valid(seq))return false;stopPreview();
 const stage=document.getElementById('stage');if(!stage)return false;
 const overlay=el('div');overlay.style.cssText='position:absolute;inset:0;z-index:29000;overflow:hidden;pointer-events:auto;background:transparent;display:flex;align-items:center;justify-content:center;';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-label',seq.name||'Кат-сцена');
 const visual=el('div');visual.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none';const skip=el('button',preview?'Закрыть просмотр':'Пропустить');skip.type='button';skip.style.cssText='position:absolute;right:12px;top:12px;z-index:2;padding:8px 12px;background:#211b16;color:#f4d8a4;border:1px solid #ad8c57;border-radius:6px';overlay.append(visual,skip);stage.append(overlay);
 const s={overlay,visual,preview,finish,cancelled:false,oldScore:null};session=s;skip.onclick=()=>{if(preview){stop();return}complete(s)};
 const source=()=>background||document.getElementById('p-bg')?.currentSrc||document.getElementById('p-bg')?.src||'';
 const image=()=>{const img=el('img');img.src=source();img.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none';return img};
 function complete(s){if(session!==s)return;s.cancelled=true;s.wake?.();s.audio?.pause();s.overlay.remove();if(s.oldScore)window.algarMediaScore?.set(s.oldScore);session=null;s.finish?.(true)}
 async function run(){try{for(const step of seq.steps){if(s.cancelled)return;visual.replaceChildren();if(preview&&source())visual.append(image());const duration=clamp(step.duration,100,15000,1000),x=clamp(step.x,0,100,50),y=clamp(step.y,0,100,50),size=clamp(step.size,3,150,25),color=/^#[0-9a-f]{6}$/i.test(step.color||'')?step.color:'#53efd0';
 if(step.type==='caption'){const t=el('div',String(step.text||'').slice(0,1000));t.style.cssText='position:absolute;left:8%;right:8%;bottom:10%;text-align:center;white-space:pre-wrap;background:#15110dda;color:#f4d8a4;padding:16px;border:1px solid #ad8c57;border-radius:6px;font:500 clamp(14px,2.2vw,28px) system-ui';visual.append(t)}
 if(step.type==='fade'){const f=el('div');f.style.cssText='position:absolute;inset:0;background:#000';visual.append(f);f.animate?.([{opacity:0},{opacity:clamp(step.opacity,0,100,90)/100},{opacity:0}],{duration,fill:'both'})}
 if(step.type==='zoom'&&source()){const img=image();img.style.transformOrigin=x+'% '+y+'%';visual.replaceChildren(img);img.animate?.([{transform:'scale(1)'},{transform:'scale('+clamp(step.zoom,1,3,1.4)+')'}],{duration,fill:'both',easing:'ease-in-out'})}
 if(step.type==='pulse'||step.type==='projection'){const fx=el('div');fx.style.cssText='position:absolute;left:'+x+'%;top:'+y+'%;width:'+size+'%;transform:translate(-50%,-50%);pointer-events:none;';if(step.type==='pulse'){fx.style.aspectRatio='1';fx.style.background='radial-gradient(circle,#fff 0%, '+color+' 8%, '+color+'88 24%, '+color+'22 50%, transparent 72%)';fx.style.filter='drop-shadow(0 0 12px '+color+')'}else{fx.textContent=String(step.text||'ᚠ ᚢ ᚦ ᚨ ᚱ').slice(0,300);fx.style.color=color;fx.style.font='600 clamp(12px,2vw,28px) serif';fx.style.whiteSpace='pre-wrap';fx.style.textAlign='center';fx.style.textShadow='0 0 4px #fff,0 0 14px '+color}visual.append(fx);fx.animate?.([{opacity:0,scale:'.2'},{opacity:1,scale:'1',offset:.2},{opacity:.8,scale:'1.03',offset:.75},{opacity:0,scale:'1.1'}],{duration,fill:'both'})}
 if(step.type==='sound'){const src=assets.find(x=>x[0]===step.asset)?.[2];if(src){s.audio?.pause();s.audio=new Audio(src);s.audio.volume=clamp(step.gain,0,100,70)/100*(preview?1:window.algarMediaScore?.volume?.()??1);s.audio.play().catch(()=>{})}}
 if(step.type==='music'&&['menu','hall','guard','room'].includes(step.asset)){if(preview)previewSound(step.asset,step.gain);else if(window.algarMediaScore){s.oldScore??=window.algarMediaScore.get();window.algarMediaScore.set(step.asset)}}
 if(!await sleep(duration,s))return;if(step.type==='sound'){s.audio?.pause();s.audio=null}if(step.type==='music'&&preview)stopPreview();
 }complete(s)}catch(err){console.error('Scene sequence',err);stop()}}run();return true
}
window.algarSceneMedia={assets,types,play,stop:()=>{stopPreview();stop()},busy:()=>!!session,previewSound,stopPreview,valid};
})();
