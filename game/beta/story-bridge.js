/* Adapter invoked INSIDE the existing prologue controller, so no duplicate
   scene engine or alternative plot logic is introduced. */
// Author-approved stress also applies to inflected forms and future dialogue rows.
const stressAlan = text => typeof text==='string' ? text.replace(/Алан(?=(?:а|у|ом|е)?(?:[^А-ЯЁа-яё]|$))/gu,'А́лан') : text;
for(const row of script)row[3]=stressAlan(row[3]);
for(const row of katrinDialogue)row[2]=stressAlan(row[2]);
// Do not advertise a clue that has already been read, but retain its hotspot.
const showNotePoint118=showNotePoint;
showNotePoint=function(...args){const result=showNotePoint118.apply(this,args);if(noteRead){nav.querySelector('[data-look="note"]')?.classList.add('note-read');}return result;};
// The exact original letter is decoded before the menu is unlocked. No placeholder sheet in Russian.
const letter119=noteModal.querySelector('img');
let letterReady119=false;
window.algarNoteReady=new Promise(resolve=>{
  const finish=async(ok)=>{letter119.removeEventListener('load',onLoad);letter119.removeEventListener('error',onError);if(ok&&letter119.decode){try{await letter119.decode()}catch{ok=letter119.naturalWidth>0}}letterReady119=!!ok;resolve(letterReady119);};
  const onLoad=()=>finish(true),onError=()=>finish(false);
  letter119.addEventListener('load',onLoad,{once:true});letter119.addEventListener('error',onError,{once:true});letter119.src=noteLetterScene;
  if(letter119.complete)finish(letter119.naturalWidth>0);
});
const openNote119=openNote;
openNote=function(...args){
  const result=openNote119.apply(this,args);if(mode!=='note-reading')return result;
  const showLetter=()=>{
    if(mode!=='note-reading'||noteModal.hidden||lang!=='ru')return;
    if(!letterReady119){letter119.hidden=true;letter119.style.display='none';const txt=noteModal.querySelector('p');txt.hidden=false;txt.textContent=noteWords.ru.message;noteModal.dataset.noteStyle='text';}
    noteModal.classList.remove('note-wait119');
  };
  noteModal.dataset.noteStyle=lang==='ru'?'cutout':'text';
  noteModal.classList.toggle('note-wait119',lang==='ru'&&!letterReady119);
  if(lang==='ru'){if(letterReady119)showLetter();else window.algarNoteReady.then(showLetter);}
  return result;
};
/* BETA-02: directive access and Kelt conversation, within the existing prologue closure. */
let betaDirectorAccess=false,betaDirectorOpened=false,betaKeltFinished=false,betaKeltPage=0;
const betaL=(ru,en,es)=>({ru,en,es})[lang]||ru;
const betaRoot=$('p-world');
const betaActors=document.createElement('div');betaActors.id='beta-office-actors';betaActors.hidden=true;
betaActors.innerHTML='<img id="beta-irel-actor" alt="" aria-hidden="true"><img id="beta-kelt-actor" alt="" aria-hidden="true"><div id="beta-office-desk"></div>';betaRoot.append(betaActors);
const betaIrel=$('beta-irel-actor'),betaKelt=$('beta-kelt-actor');
const betaProp=document.createElement('div');betaProp.id='beta-access-prop';betaProp.hidden=true;betaProp.setAttribute('aria-hidden','true');
betaProp.innerHTML='<svg viewBox="0 0 64 122"><defs><linearGradient id="betaLinkorCore" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#c6ffba"/><stop offset=".48" stop-color="#69d9b8"/><stop offset="1" stop-color="#207eaf"/></linearGradient><linearGradient id="betaLinkorRim" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#f3d9a1"/><stop offset=".5" stop-color="#8d592e"/><stop offset="1" stop-color="#d6aa6a"/></linearGradient></defs><path d="M32 4 55 27 52 96 32 118 10 96 9 27Z" fill="#241c15" stroke="url(#betaLinkorRim)" stroke-width="3"/><path d="M32 13 47 31 44 91 32 108 18 91 17 31Z" fill="url(#betaLinkorCore)" stroke="#d5e9bb"/><path d="M32 13 32 108M17 31 32 43 47 31M18 91 32 78 44 91" fill="none" stroke="#d6ffda" stroke-opacity=".6"/><path d="M10 28 17 34M47 34 55 28M10 93 18 86M44 86 52 93" stroke="#e7c68c" stroke-width="3"/></svg>';betaRoot.append(betaProp);
const inventoryButton=document.createElement('button');inventoryButton.id='algar-inventory-button';inventoryButton.type='button';inventoryButton.textContent='Инвентарь';inventoryButton.style.cssText='position:absolute;right:1.2%;top:15%;z-index:10001;padding:.4cqw .65cqw;border:1px solid #ad8c57;border-radius:6px;background:#211b16e8;color:#f4d8a4;font:600 clamp(10px,1.08cqw,14px) system-ui';betaRoot.append(inventoryButton);
const inventoryPanel=document.createElement('section');inventoryPanel.id='algar-inventory-panel';inventoryPanel.hidden=true;inventoryPanel.style.cssText='position:absolute;inset:12% 20%;z-index:19500;background:#211b16;color:#f4d8a4;border:1px solid #ad8c57;border-radius:8px;padding:2cqw;overflow:auto;box-shadow:0 0 0 100vmax #0008;font:1.3cqw system-ui';const inventoryShield=document.createElement('div');inventoryShield.id='algar-inventory-shield';inventoryShield.hidden=true;document.getElementById('stage').append(inventoryShield,inventoryPanel);new MutationObserver(()=>{inventoryShield.hidden=inventoryPanel.hidden;}).observe(inventoryPanel,{attributes:true,attributeFilter:['hidden']});
let testLinkor=null,linkorTutorialPending=false,linkorTutorialSeen=false;
const inventoryItems=[{id:'katrin-office-linkor',name:'Рабочий линкор',description:'Рабочий линкор ККМН-2. Переносной кристаллический резонатор в металлической оправе с голубовато-зелёным ядром. Хранит резонанс допуска: при соприкосновении с кристаллами ручки передаёт разрешение магическому замку дирекции.',owned:()=>testLinkor??betaDirectorAccess}];
function allInventoryItems(){return [...inventoryItems,...(window.algarCustomItems?.catalog?.()||[]).map(x=>({...x,owned:()=>window.algarCustomItems?.has(x.id)}))]}
let selectedInventoryItem='';const itemUseNotice=document.createElement('button');itemUseNotice.type='button';itemUseNotice.hidden=true;itemUseNotice.style.cssText='position:absolute;left:2%;bottom:5%;z-index:19000;background:#172b2de8;color:#b9ffeb;border:1px solid #68d8c6;border-radius:8px;padding:.5cqw;display:flex;align-items:center;gap:.5cqw';betaRoot.append(itemUseNotice);
function selectInventoryItem(item){selectedInventoryItem=item.id;inventoryPanel.hidden=true;inventoryPanel.style.removeProperty('display');itemUseNotice.replaceChildren();const art=item.id==='katrin-office-linkor'?'assets/items/working-linkor.webp?v=433':item.art;if(art){const img=document.createElement('img');img.src=art;img.alt=item.name;img.style.cssText='width:3.5cqw;height:3.5cqw;object-fit:contain';itemUseNotice.append(img);}itemUseNotice.append(document.createTextNode(item.name+' ×'));itemUseNotice.hidden=false;betaRoot.dataset.itemUse='true';document.documentElement.classList.add('algar-item-selected');}
function cancelInventoryUse(){selectedInventoryItem='';itemUseNotice.hidden=true;delete betaRoot.dataset.itemUse;document.documentElement.classList.remove('algar-item-selected');}
itemUseNotice.onclick=cancelInventoryUse;
function finishUse(ok){if(ok){cancelInventoryUse();return;}if(!selectedInventoryItem)return;window.algarInventoryReject?.();}
const useStyle=document.createElement('style');useStyle.textContent=`html.algar-item-selected :is(.p-look,[data-ae-stable-key],.p-hidden-detail,#p-switch,#p-chair):not(.p-way):not(#p-door-next):not([data-ae-visual=arrow]):not([hidden]):not([data-ae-deleted]):not([data-ae-story-hidden]){filter:drop-shadow(0 0 5px #7affd9) drop-shadow(0 0 10px #36c7f0)!important;animation:algarItemGlow 1.4s ease-in-out infinite!important}html.algar-item-selected :is(.p-look,[data-ae-stable-key]):not(.p-way):not([data-ae-visual=arrow]) .look-diamond{color:#caffef!important;border-color:#82ffe2!important;box-shadow:0 0 12px #51e6cfaa,inset 0 0 7px #38b8d277!important} @keyframes algarItemGlow{0%,100%{filter:drop-shadow(0 0 4px #6dffd3) drop-shadow(0 0 7px #369edf)}50%{filter:drop-shadow(0 0 9px #6dffd3) drop-shadow(0 0 16px #369edf)}}#algar-inventory-panel[hidden]{display:none!important}`;document.head.append(useStyle);

function showInventory(){cancelInventoryUse();inventoryPanel.replaceChildren();const title=document.createElement('h2');title.textContent='Инвентарь Ирэль';const close=document.createElement('button');close.textContent='×';close.style.cssText='float:right;font-size:1.8cqw;background:#352b22;color:#f4d8a4;border:1px solid #ad8c57;border-radius:5px';close.onclick=()=>{inventoryPanel.hidden=true;inventoryPanel.style.removeProperty('display');};inventoryPanel.append(close,title);const grid=document.createElement('div');grid.style.cssText='display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1cqw';inventoryPanel.append(grid);const description=document.createElement('p');description.textContent='Нажмите на предмет, чтобы применить его.';const owned=allInventoryItems().filter(x=>x.owned());for(let i=0;i<Math.max(8,owned.length);i++){const item=owned[i],cell=document.createElement('button');cell.style.cssText='min-height:7cqw;background:#352b22;border:1px solid #806744;border-radius:5px;color:inherit;padding:.5cqw';cell.disabled=!item;if(item){const art=(()=>{const img=document.createElement('img');img.src=item.id==='katrin-office-linkor'?'assets/items/working-linkor.webp?v=433':item.art||'';img.alt=item.name;if(!item.art&&item.id!=='katrin-office-linkor')img.style.display='none';return img;})();art.style.cssText='height:4cqw;width:100%;object-fit:contain;display:block;margin:auto';if(item.art||item.id==='katrin-office-linkor')cell.append(art);cell.append(document.createTextNode(item.name));if(item.id==='katrin-office-linkor'&&linkorTutorialPending){cell.style.borderColor='#eac27a';const pulse=art.animate?.([{filter:'drop-shadow(0 0 2px #eac27a)'},{filter:'drop-shadow(0 0 13px #ffe4a0)'},{filter:'drop-shadow(0 0 2px #eac27a)'}],{duration:1400,iterations:6});cell.addEventListener('click',()=>{pulse?.cancel();cell.style.borderColor='#806744';},{once:true});}cell.onclick=()=>{if(item.id==='katrin-office-linkor'&&linkorTutorialPending&&!linkorTutorialSeen){linkorTutorialPending=false;linkorTutorialSeen=true;const t=token;inventoryPanel.hidden=true;inventoryPanel.style.removeProperty('display');const restore=()=>requestAnimationFrame(()=>{if(t===token&&prologueActive&&!betaRoot.hidden&&!editorDialogue&&dialog.hidden)selectInventoryItem(item);});if(!window.algarPlayLinkorThought?.(restore))restore();}else selectInventoryItem(item);};}grid.append(cell);}if(!owned.length)description.textContent='Инвентарь пока пуст.';const useButton=document.createElement('button');useButton.textContent='Применить предмет';useButton.disabled=true;inventoryPanel.append(description);inventoryPanel.hidden=false;inventoryPanel.style.setProperty('display','block','important');}
const rewardOverlay=document.createElement('div');rewardOverlay.id='algar-item-reward';rewardOverlay.hidden=true;betaRoot.append(rewardOverlay);let rewardShown=false;
function rewardRegistryFX431(circle,overlay){
 const tau=Math.PI*2;
   function light(ctx,x,y,radius,alpha,color,angle=null){
    if(alpha<.012)return;
    const c=color.join(',');
    ctx.save();ctx.translate(x,y);ctx.globalAlpha=alpha;
    const r=radius*(angle===null?4.7:6.6);
    const g=ctx.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,'rgba(255,255,244,1)');g.addColorStop(.12,`rgba(${c},.96)`);g.addColorStop(.32,`rgba(${c},.32)`);g.addColorStop(1,`rgba(${c},0)`);
    ctx.fillStyle=g;ctx.fillRect(-r,-r,r*2,r*2);
    if(angle!==null){
      ctx.rotate(angle);
      // Small elongated reflection, with completely feathered edges.
      ctx.save();ctx.scale(1,.27);const a=radius*5.2;
      const beam=ctx.createRadialGradient(0,0,0,0,0,a);
      beam.addColorStop(0,'rgba(255,255,245,.94)');beam.addColorStop(.19,'rgba(255,248,213,.79)');beam.addColorStop(.48,`rgba(${c},.24)`);beam.addColorStop(1,`rgba(${c},0)`);
      ctx.fillStyle=beam;ctx.fillRect(-a,-a,a*2,a*2);ctx.restore();
    }
    ctx.fillStyle='#fffbea';ctx.globalAlpha=alpha*.94;ctx.beginPath();ctx.ellipse(0,0,radius*.60,radius*.43,0,0,tau);ctx.fill();ctx.restore();
  }
  function intensity(p,time){const q=((time/p.period+p.glowPhase)%1+1)%1;return q>.88?0:Math.pow(Math.sin(Math.PI*q/.88),1.65)}

 const c=document.createElement('canvas');c.className='reward-registry-fx431';circle.append(c);
 const ctx=c.getContext('2d');if(!ctx)return;
 const color=[239,198,130],particles=Array.from({length:4},(_,j)=>({phase:j*tau/4,glowPhase:j/4,period:8.4/(.55+j*.19),size:1.35+(j%3)*.35,speed:(j%2?-1:1)*(.55+j*.19),tail:.55/(.55+j*.19),radius:[.40,.34,.29][j%3]}));
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let raf=0;
 function draw(now){if(!circle.isConnected||overlay.hidden||document.hidden||reduced.matches){raf=0;return}const w=c.clientWidth,h=c.clientHeight,d=Math.min(2,devicePixelRatio||1);if(!w||!h){raf=requestAnimationFrame(draw);return}if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);const sec=now/1000;
 function point(p,t){const a=p.phase+t*p.speed*2.1,r=Math.min(w,h)*p.radius;return{x:w/2+Math.cos(a)*r,y:h/2+Math.sin(a)*r}}
 for(const p of particles){const fade=intensity(p,sec);if(fade<.012)continue;let prev=point(p,sec-p.tail);for(let j=1;j<=30;j++){const v=j/30,pt=point(p,sec-p.tail*(1-v)),alpha=fade*Math.pow(v,2.5)*.8;if(alpha>.008){ctx.lineCap='round';ctx.strokeStyle='rgba('+color.join(',')+','+(alpha*.23)+')';ctx.lineWidth=3.8*v;ctx.beginPath();ctx.moveTo(prev.x,prev.y);ctx.lineTo(pt.x,pt.y);ctx.stroke();ctx.strokeStyle='rgba(255,242,192,'+alpha+')';ctx.lineWidth=.2+1.05*v;ctx.stroke()}prev=pt}const pt=point(p,sec),before=point(p,sec-.012);light(ctx,pt.x,pt.y,p.size*(.6+.75*fade),fade,color,Math.atan2(pt.y-before.y,pt.x-before.x))}
 raf=requestAnimationFrame(draw)}
 const sync=()=>{if(!circle.isConnected||overlay.hidden){if(raf)cancelAnimationFrame(raf);raf=0;observer.disconnect();document.removeEventListener('visibilitychange',sync);return}if(!raf&&!document.hidden&&!reduced.matches)raf=requestAnimationFrame(draw)};const observer=new MutationObserver(sync);observer.observe(overlay,{attributes:true,attributeFilter:['hidden']});document.addEventListener('visibilitychange',sync);sync();
}

function receiveLinkor(){if(rewardShown||!betaDirectorAccess)return;rewardShown=true;rewardOverlay.replaceChildren();const circle=document.createElement('div');circle.className='algar-reward-runes';circle.innerHTML='<svg viewBox="0 0 300 300" aria-hidden="true"><g fill="none" stroke="#d7b17a" stroke-width=".8"><circle cx="150" cy="150" r="141"/><circle cx="150" cy="150" r="137" stroke-dasharray="34 5 2 5"/><circle cx="150" cy="150" r="119" stroke-dasharray="1 5"/><circle cx="150" cy="150" r="104"/><circle cx="150" cy="150" r="99" stroke-dasharray="24 12"/><path d="M150 46 240 202 60 202Z M150 254 60 98 240 98Z" opacity=".23"/></g>'+Array.from({length:24},(_,i)=>'<g transform="rotate('+(i*15)+' 150 150)"><text class="reward-glyph" style="animation-delay:-'+(i*.21)+'s" x="150" y="27" fill="#edcf92" font-size="10" text-anchor="middle">'+Array.from('ᚠᚱᛟᛞᛇᚹᛉᚷ')[i%8]+'</text><path d="M150 44l3 5-3 5-3-5Z" fill="#edcf92" class="reward-glyph" style="animation-delay:-'+(i*.31)+'s"/></g>').join('')+'<g class="reward-ornaments" fill="none" stroke="#d7b17a" stroke-width=".65">'+Array.from({length:12},(_,i)=>'<g transform="rotate('+(i*30)+' 150 150)" opacity="'+[.9,.35,.72,.18,.85,.55,.95,.26,.7,.48,.85,.32][i]+'"><path d="'+["M141 78L150 57 159 78M145 69H155","M143 58V79M143 60L157 67 143 73","M140 61L159 76M150 58V80M140 76L159 61","M142 78V59L158 59 150 68 158 78","M140 66L150 58 160 66M150 58V80","M142 59L158 79M158 59L142 79M150 68H160","M140 79L146 58 152 72 159 58","M142 60H158L142 78H158","M150 58V79M141 64L150 71 159 64","M141 59L159 69 141 79M141 69H150","M141 60V78M159 60V78M141 69H159","M140 59L150 67 160 59M150 67L144 79"][i]+'" stroke-width="'+(i%3===0?1.15:.8)+'" '+(i%3===1?'stroke-dasharray="3 2 7 1"':'')+'/></g>').join('')+'</g><g fill="#fff1c5">'+Array.from({length:9},(_,i)=>{const radius=[141,119,99][i%3];return '<g class="reward-spark" style="--spark-duration:'+(5+i*.8)+'s;--spark-delay:-'+(i*1.17)+'s"><g transform="translate(150 '+(150-radius)+')"><path d="M0 -5 1 -1 5 0 1 1 0 5 -1 1 -5 0 -1 -1Z"/><path d="M0 0Q-14 0 -28 4Q-39 7 -48 12" fill="none" stroke="#edcf92" stroke-width="1" opacity=".55"/></g></g>';}).join('')+'</g></svg>';const item=document.createElement('button');item.type='button';item.className='algar-reward-item';const art=(()=>{const img=document.createElement('img');img.src='assets/items/working-linkor.webp?v=433';img.alt='Рабочий линкор';return img;})();item.append(art);const title=document.createElement('h2');title.textContent='Получен предмет · Рабочий линкор';const hint=document.createElement('p');hint.textContent='Нажмите, чтобы убрать в инвентарь';rewardOverlay.append(circle,item,title,hint);rewardOverlay.hidden=false;rewardRegistryFX431(circle,rewardOverlay);inventoryButton.hidden=false;syncInventoryVisibility();item.onclick=()=>{if(item.disabled)return;item.disabled=true;circle.style.opacity='0';title.style.opacity='0';hint.style.opacity='0';inventoryButton.hidden=false;const a=item.getBoundingClientRect(),r=inventoryButton.getBoundingClientRect();const flightToken=token;let finalized=false;const finish=()=>{if(finalized)return;finalized=true;rewardOverlay.hidden=true;if(flightToken!==token||!prologueActive||betaRoot.hidden)return;linkorTutorialPending=true;syncInventoryVisibility();showInventory();};if(item.animate){const anim=item.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate('+(r.left+r.width/2-a.left-a.width/2)+'px,'+(r.top+r.height/2-a.top-a.height/2)+'px) scale(.08)',opacity:.2}],{duration:650,easing:'ease-in',fill:'forwards'});anim.onfinish=finish;anim.oncancel=finish;}else finish();};}
inventoryButton.onclick=showInventory;
const questButton=document.createElement('button');questButton.type='button';questButton.textContent='Задания';questButton.hidden=true;questButton.style.cssText='position:absolute;right:2%;bottom:16%;z-index:1000;background:#352b22;color:#f4d8a4;border:1px solid #ad8c57;border-radius:5px;padding:6px';betaRoot.append(questButton);questButton.onclick=()=>{inventoryPanel.replaceChildren();const close=document.createElement('button');close.textContent='×';close.onclick=()=>{inventoryPanel.hidden=true;inventoryPanel.style.removeProperty('display')};inventoryPanel.append(close);const title=document.createElement('h2');title.textContent='Задания и достижения';inventoryPanel.append(title);for(const q of window.algarQuests?.list?.()||[]){const h=document.createElement('h3'),p=document.createElement('p');h.textContent=(q.kind==='achievement'?'★ ':'')+q.name+' · '+({active:'В процессе',complete:'Выполнено',failed:'Провалено'})[q.status];p.textContent=q.status==='complete'?q.completedText||q.description:q.description;inventoryPanel.append(h,p)}inventoryPanel.hidden=false;inventoryPanel.style.setProperty('display','block','important')};setInterval(()=>{questButton.hidden=betaRoot.hidden||!dialog.hidden||!(window.algarQuests?.list?.()||[]).length},500);
const caseButton=document.createElement('button');caseButton.type='button';caseButton.textContent='Расследование';caseButton.hidden=true;caseButton.style.cssText='position:absolute;right:2%;bottom:23%;z-index:1000;background:#352b22;color:#f4d8a4;border:1px solid #ad8c57;border-radius:5px;padding:6px';betaRoot.append(caseButton);
caseButton.onclick=()=>{inventoryPanel.replaceChildren();const close=document.createElement('button');close.textContent='×';close.onclick=()=>{inventoryPanel.hidden=true;inventoryPanel.style.removeProperty('display')};inventoryPanel.append(close);const title=document.createElement('h2');title.textContent='Расследование';inventoryPanel.append(title);const clues=window.algarInvestigation?.clues?.()||[];const selected=new Set(),result=document.createElement('p'),combine=document.createElement('button'),hyp=document.createElement('div');combine.textContent='Сопоставить две улики';combine.disabled=true;const drawHyp=()=>{hyp.replaceChildren();for(const h of window.algarInvestigation?.hypotheses?.()||[]){const title=document.createElement('h3'),text=document.createElement('p');title.textContent=h.name;text.textContent=h.description;hyp.append(title,text)}};for(const c of clues){const label=document.createElement('label'),check=document.createElement('input'),text=document.createElement('span');check.type='checkbox';text.textContent=c.name+' — '+c.description;label.style.cssText='display:flex;align-items:start;gap:8px;padding:8px;border-bottom:1px solid #806744';check.onchange=()=>{if(check.checked&&selected.size>=2){check.checked=false;return}if(check.checked)selected.add(c.id);else selected.delete(c.id);combine.disabled=selected.size!==2};label.append(check,text);inventoryPanel.append(label)}combine.onclick=()=>{const hits=window.algarInvestigation?.combine(...selected)||[];result.textContent=hits.length?'Новая гипотеза: '+hits.map(h=>h.name).join(', '):'Пока убедительной связи не найдено.';drawHyp()};inventoryPanel.append(combine,result,hyp);drawHyp();inventoryPanel.hidden=false;inventoryPanel.style.setProperty('display','block','important')};
setInterval(()=>{caseButton.hidden=betaRoot.hidden||!dialog.hidden||!(window.algarInvestigation?.clues?.()||[]).length},500);
function syncInventoryVisibility(){const hide=!allInventoryItems().some(x=>x.owned())||betaRoot.hidden||!dialog.hidden;if((betaRoot.hidden||!dialog.hidden)&&!inventoryPanel.hidden)inventoryPanel.hidden=true;if(inventoryButton.hidden!==hide)inventoryButton.hidden=hide;}const inventoryObserver=new MutationObserver(syncInventoryVisibility);inventoryObserver.observe(dialog,{attributes:true,attributeFilter:['hidden']});inventoryObserver.observe(betaRoot,{attributes:true,attributeFilter:['hidden']});syncInventoryVisibility();setInterval(syncInventoryVisibility,500);document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncInventoryVisibility();});
window.algarInventory={selected:()=>selectedInventoryItem,finishUse,cancel:cancelInventoryUse,catalog:()=>allInventoryItems().map(({id,name,description,art})=>({id,name,description,art})),testSet:(id,value)=>{if(id!=='katrin-office-linkor')return !!window.algarCustomItems?.set(id,value,true);testLinkor=value===null?null:!!value;syncInventoryVisibility();return true;},items:()=>allInventoryItems().filter(x=>x.owned()).map(({id,name,description})=>({id,name,description})),open:showInventory,receiveLinkor};

const betaDoorLayer=document.createElement('div');betaDoorLayer.id='beta-access-door';betaDoorLayer.hidden=true;betaDoorLayer.setAttribute('aria-hidden','true');betaDoorLayer.innerHTML='<div id="beta-door-portal"><div id="beta-door-leaf"></div></div><div id="beta-door-halo"></div><div id="beta-door-crystal"></div>';betaRoot.append(betaDoorLayer);
for(const arr of Object.values(sceneLanguages))arr.push('assets/locations/beta-directorate.webp','assets/locations/beta-kelt-door.webp','assets/locations/beta-kelt-office.webp');
// Character artwork is requested by the active dialogue only.
// Do not change the existing conversation opener, except its formerly premature exit.
katrinDialogue.splice(katrinDialogue.length-1,1,...ALGAR_KATRIN_CONTINUATION);
const betaKatrinInitial=7;
for(const l of Object.keys(navWords))Object.assign(navWords[l],{betaCorridor:({ru:'В коридор дирекции',en:'To the directorate corridor',es:'Al corredor de dirección'})[l],betaKeltDoor:({ru:'К кабинету Вэрана Кельта',en:'To Veran Kelt’s office',es:'Al despacho de Veran Kelt'})[l],betaBack:({ru:'Вернуться',en:'Return',es:'Volver'})[l],betaLeave:({ru:'Покинуть кабинет',en:'Leave the office',es:'Salir del despacho'})[l]});
function betaLine(who,ru,en,es,thought=false){nav.hidden=true;dialog.hidden=false;dialog.dataset.speaker=who;dialog.dataset.side=who==='irel'?(scene===17?'left':'right'):'right';name.textContent=who==='kelt'?betaL('Вэран Кельт','Veran Kelt','Veran Kelt'):who==='katrin'?katrinNames[lang]:labels[lang].irel;line.textContent=betaL(ru,en,es);next.hidden=false;dialog.classList.toggle('thought-mode',thought);dialog.classList.remove('p-final','p-reveal');void dialog.offsetWidth;if(motion)dialog.classList.add('p-reveal');}
function betaHand(label,x,y,action){const b=document.createElement('button');b.type='button';b.className='p-look';b.dataset.look='beta-action';b.style.left=x+'%';b.style.top=y+'%';b.setAttribute('aria-label',label);b.title=label;b.innerHTML='<span class="look-mark" aria-hidden="true"><span class="look-diamond">'+pointSvg('hand')+'</span></span>';b.addEventListener('click',action);nav.append(b);return b;}
const betaSetSceneBase=setScene;setScene=function(n,sourceOverride){betaSetSceneBase(n,sourceOverride);betaActors.hidden=n!==17;if(n!==17){betaIrel.removeAttribute('src');betaKelt.removeAttribute('src');}betaProp.hidden=true;betaDoorLayer.hidden=true;if(n>=15)scoreSet('hall');};
const betaRenderKatrinBase=renderKatrinLine;
renderKatrinLine=function(){const row=katrinDialogue[katrinPage];if(!row)return;const [who,ps,ru,en,es,effect]=row;
 if(who==='kelt'){setKatrinPose(2);$('p-katrin-pose').classList.add('quiet');betaLine('kelt',ru,en,es);busy=false;}else betaRenderKatrinBase();
 betaProp.hidden=!effect;betaProp.dataset.action=effect||'';
 if(effect==='handover')betaProp.setAttribute('aria-label',betaL('Рабочий Линкор','Office Linkor','Linkor de trabajo'));
};
const betaOriginalOpenKatrin=openKatrin;
openKatrin=function(){if(betaDirectorAccess){if(mode!=='admin'||busy)return;stopEffects();cleanNav();mode='admin-line';setScene(13);betaLine('irel','Допуск уже получен. Не стоит задерживаться.','I already have access. No need to linger.','Ya tengo acceso. No hace falta entretenerme.',true);return;}betaOriginalOpenKatrin();};
const betaOriginalPlaceholder=adminPlaceholder;
adminPlaceholder=function(key){if(key!=='deputy')return betaOriginalPlaceholder(key);if(!prologueActive||mode!=='admin'||busy)return;if(!betaDirectorAccess){mode='admin-line';betaLine('irel','Без разрешения руководства я туда не попаду. Нужно поговорить с Катрин.','I won’t get in without management’s permission. I need to talk to Katrin.','Sin permiso de la dirección no podré entrar. Tengo que hablar con Katrin.',true);return;}if(betaDirectorOpened){betaAccessDoor();betaDoorOpened();return;}betaAccessDoor();};
function betaSyncDoorArt(){
 if(betaDoorLayer.hidden)return;
 const backgrounds=window.algarBetaBackgrounds,art=window.algarAlternateAssets;
 const room=sceneLanguages[lang][13],hall='assets/locations/beta-directorate.webp';
 const active=backgrounds?.visibleSource?.()||art?.alternate(room)||room;
 const target=art?.alternate(hall)||hall;
 $('beta-door-leaf').style.backgroundImage='url('+JSON.stringify(active)+')';
 $('beta-door-portal').style.backgroundImage='linear-gradient(110deg,#16191e,#262923 60%,#15171a)';
}
window.addEventListener('algar:graphics-mode-change',betaSyncDoorArt);
window.addEventListener('algar:alternate-assets-ready',betaSyncDoorArt);
window.addEventListener('algar:background-rendered',betaSyncDoorArt);
function betaAccessDoor(){stopEffects();cleanNav();mode='beta-access';setScene(13);betaDoorLayer.hidden=false;betaDoorLayer.dataset.lit='false';betaDoorLayer.dataset.open='false';betaSyncDoorArt();nav.hidden=false;
 betaHand(betaL('Приложить рабочий Линкор','Touch the lock with the office Linkor','Acercar el Linkor de trabajo'),78.6,42,betaUnlock);
 marker('betaBack',61,88,225,showAdmin);}
async function betaUnlock(){if(mode!=='beta-access'||busy||!betaDirectorAccess)return;busy=true;const t=token;nav.hidden=true;betaDoorLayer.dataset.lit='true';betaProp.hidden=false;betaProp.dataset.action='door';playDiscovery();
 if(!await later(motion?360:0,t))return;betaDoorLayer.dataset.open='true';if(!await later(motion?740:0,t))return;betaDirectorOpened=true;busy=false;betaDoorOpened();}
function betaDoorOpened(){mode='beta-door-open';betaDoorLayer.hidden=false;betaDoorLayer.dataset.lit='true';betaDoorLayer.dataset.open='true';betaProp.hidden=true;nav.replaceChildren();nav.hidden=false;marker('betaBack',61,88,225,showAdmin);}
function betaCorridor(){stopEffects();cleanNav();busy=false;mode='beta-corridor';setScene(15);nav.hidden=false;marker('betaBack',50,89,180,showAdmin);}
function betaKeltDoor(){stopEffects();cleanNav();busy=false;mode='beta-kelt-door';setScene(16);nav.hidden=false;if(betaKeltFinished){mode='beta-after-office';betaLine('irel','С Вэраном я уже поговорила. Придётся искать другой путь.','I’ve already spoken to Veran. I’ll have to find another way.','Ya he hablado con Veran. Tendré que buscar otro camino.',true);return;}betaHand(betaL('Постучать в дверь','Knock on the door','Llamar a la puerta'),57,48,betaKnock);marker('betaBack',50,89,180,betaCorridor);}
function betaKnockSound(){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC||!music&&volume===0)return;if(!actx)actx=new AC();actx.resume().catch(()=>{});for(let n=0;n<3;n++){const rate=actx.sampleRate,buf=actx.createBuffer(1,Math.ceil(rate*.17),rate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++){const t=i/rate;d[i]=(.35*Math.sin(2*Math.PI*138*t)+.18*Math.sin(2*Math.PI*261*t)+.13*(Math.random()*2-1))*Math.exp(-t*48);}const s=actx.createBufferSource(),g=actx.createGain();s.buffer=buf;g.gain.value=.5*Math.max(0,Math.min(1,volume/100));s.connect(g);g.connect(actx.destination);activeSources.add(s);s.onended=()=>activeSources.delete(s);s.start(actx.currentTime+n*.16);}}catch{}}
async function betaKnock(){if(mode!=='beta-kelt-door'||busy)return;busy=true;nav.hidden=true;betaKnockSound();const t=token;if(!await later(550,t))return;busy=false;mode='beta-knock';betaLine('kelt','Войдите!','Come in!','¡Adelante!');}
function betaOffice(page=0){stopEffects();cleanNav();busy=false;mode='beta-office';setScene(17);betaKeltPage=page;betaRenderOffice();}
function betaRenderOffice(){const [who,kp,ip,ru,en,es]=ALGAR_KELT_DIALOGUES[betaKeltPage];betaActors.hidden=false;betaActors.dataset.kelt=kp;const ksrc='assets/characters/kelt/'+kp+'.webp',isrc='assets/characters/irel/'+ip+'.webp';if(betaKelt.getAttribute('src')!==ksrc)betaKelt.src=ksrc;window.algarCharacterManager?.showStandardIrel(betaIrel);betaIrel.classList.toggle('quiet',who!=='irel');betaKelt.classList.toggle('quiet',who!=='kelt');betaLine(who,ru,en,es);}
function betaOfficeEnd(){stopEffects();cleanNav();mode='beta-office-end';setScene(17);busy=false;betaKeltFinished=true;betaActors.hidden=false;betaActors.dataset.kelt='welcome';betaKelt.src='assets/characters/kelt/welcome.webp';window.algarCharacterManager?.showStandardIrel(betaIrel);betaKelt.classList.remove('quiet');betaIrel.classList.remove('quiet');nav.hidden=false;marker('betaLeave',50,86,180,betaCorridor);}
const betaBaseGo=go;go=function(){if(!prologueActive||busy||!journalModal.hidden)return;
 if(mode==='katrin'&&katrinPage===katrinDialogue.length-1){betaDirectorAccess=true;betaProp.hidden=true;showAdmin();syncInventoryVisibility();window.algarBetaDialogueCompleted?.('native:katrin');return;}
 if(mode==='beta-knock'){betaOffice();return;}
 if(mode==='beta-after-office'){betaCorridor();return;}
 if(mode==='beta-office'){if(++betaKeltPage<ALGAR_KELT_DIALOGUES.length)betaRenderOffice();else{betaOfficeEnd();window.algarBetaDialogueCompleted?.('native:beta-office');}return;}
 return betaBaseGo();};
const betaBaseStart=start;start=function(...args){if(!prologueActive){betaDirectorAccess=false;cancelInventoryUse();testLinkor=null;rewardShown=false;linkorTutorialPending=false;linkorTutorialSeen=false;rewardOverlay.hidden=true;inventoryPanel.hidden=true;inventoryPanel.style.removeProperty('display');betaDirectorOpened=false;betaKeltFinished=false;betaActors.hidden=true;betaDoorLayer.hidden=true;betaProp.hidden=true;}return betaBaseStart.apply(this,args);};
const betaBaseLeave=leave;leave=function(...args){cancelInventoryUse();rewardOverlay.hidden=true;inventoryPanel.hidden=true;inventoryPanel.style.removeProperty('display');betaActors.hidden=true;betaIrel.removeAttribute('src');betaKelt.removeAttribute('src');betaDoorLayer.hidden=true;betaProp.hidden=true;return betaBaseLeave.apply(this,args);};

window.algarStoryJump = function(target) {
  const valid = ['arrival','guard','guard-talk','guard-denial','guard-repeat','inspect-alan','inspect-crest','note-blocked','hall','hall-before','hall-common','hall-exit','hall-admin-blocked','admin','admin-deputy','admin-records','admin-registration','katrin','empty-guard','note-reading','note-reaction','note-returned','journal','door','entry','dark','room','switch-dark','switch-ready','switch-lit','repeat-dark','repeat-lit','seated','beta-katrin-continue','beta-call','beta-call-reply','beta-handover','beta-access','beta-unlock','beta-corridor','beta-kelt-door','beta-knock','beta-office','beta-kelt-refusal','beta-kelt-support','beta-kelt-final','beta-office-end'];
  if(!valid.includes(target))throw new Error('Unknown story checkpoint: '+target);
  if(prologueActive)leave();
  // Use the ordinary start routine for initialization, but cancel its opening walk
  // before the next animation frame. A selected checkpoint starts immediately.
  const starting=start({checkpoint:target!=='arrival'});
  if(target==='arrival')return starting;
  ++token;stopEffects();cleanNav();busy=false;
  guardDenied=!['guard','guard-talk','guard-denial','inspect-alan','note-blocked','hall-before','hall-common','hall-exit','hall-admin-blocked'].includes(target);
  // Optional clue is not automatically acquired on the main path.
  corridorOccupied=!['empty-guard','note-reading','note-reaction','note-returned','journal'].includes(target);
  noteDiscovered=['note-blocked','note-reading','note-reaction','note-returned','journal'].includes(target);
  noteRead=false;journalEntries=[];
  switch(target){
    case 'guard':setScene(2);showGuard();break;
    case 'guard-talk':case 'guard-denial':case 'guard-repeat':{
      setScene(2);showGuard();const phase=target==='guard-repeat'?'repeat':'first';
      if(!window.algarBetaEditorBridge?.playGuardStory?.(phase,target==='guard-denial')){if(phase==='repeat')showGuardRepeat();else show(target==='guard-denial'?guardRefusalIndex:0);}break;
    }
    case 'inspect-alan':setScene(2);showGuard();guardLook('alan');break;
    case 'inspect-crest':setScene(2);showGuard();guardLook('crest');break;
    case 'note-blocked':setScene(2);showGuard();guardLook('note');break;
    case 'hall':case 'hall-before':showHall();break;
    case 'hall-common':showHall();hallLine('commonLine');break;
    case 'hall-exit':showHall();hallLine('commonHallLine');break;
    case 'hall-admin-blocked':showHall();hallLine('adminLineBefore');break;
    case 'admin':showAdmin();break;
    case 'admin-deputy':if(window.algarOpenLockedDirectorate)window.algarOpenLockedDirectorate();else{showAdmin();adminPlaceholder('deputy');}break;
    case 'admin-records':showAdmin();adminPlaceholder('records');break;
    case 'admin-registration':showAdmin();adminPlaceholder('registration');break;
    case 'katrin':showAdmin();openKatrin();break;
    case 'empty-guard':setScene(2);showGuard();break;
    case 'note-reading':setScene(2);showGuard();openNote();break;
    case 'note-reaction':setScene(2);showGuard();openNote();closeNote();break;
    case 'note-returned':setScene(2);showGuard();openNote();closeNote();showGuard();break;
    case 'journal':setScene(2);showGuard();openNote();closeNote();showGuard();openJournal();break;
    case 'beta-katrin-continue':case 'beta-call':case 'beta-call-reply':case 'beta-handover':{
      showAdmin();openKatrin();katrinPage=betaKatrinInitial+({'beta-katrin-continue':0,'beta-call':2,'beta-call-reply':3,'beta-handover':6})[target];renderKatrinLine();break;
    }
    case 'beta-access':betaDirectorAccess=true;betaAccessDoor();break;
    case 'beta-unlock':betaDirectorAccess=true;betaDirectorOpened=true;betaAccessDoor();betaDoorOpened();break;
    case 'beta-corridor':betaDirectorAccess=true;betaDirectorOpened=true;betaCorridor();break;
    case 'beta-kelt-door':betaDirectorAccess=true;betaDirectorOpened=true;betaKeltDoor();break;
    case 'beta-knock':betaDirectorAccess=true;betaDirectorOpened=true;betaKeltDoor();mode='beta-knock';betaLine('kelt','Войдите!','Come in!','¡Adelante!');break;
    case 'beta-office':case 'beta-kelt-refusal':case 'beta-kelt-support':case 'beta-kelt-final':betaDirectorAccess=true;betaDirectorOpened=true;betaOffice(({'beta-office':0,'beta-kelt-refusal':6,'beta-kelt-support':12,'beta-kelt-final':ALGAR_KELT_DIALOGUES.length-1})[target]);break;
    case 'beta-office-end':betaDirectorAccess=true;betaDirectorOpened=true;betaOfficeEnd();break;
    case 'door':show(script.findIndex(r=>r[0]===4));break;
    case 'entry':show(script.findIndex(r=>r[0]===5));break;
    case 'dark':show(script.findIndex(r=>r[0]===6));break;
    case 'room':show(script.findIndex(r=>r[0]===7));break;
    case 'switch-dark':show(script.length-2);break;
    case 'switch-ready':show(script.length-1);break;
    case 'switch-lit':
    case 'repeat-dark':
    case 'repeat-lit': {
      show(script.length-1);mode='light';dialog.hidden=true;
      const n=target==='switch-lit'?9:target==='repeat-dark'?10:11;
      const lit=n===9||n===11;
      setScene(n);lightSwitch.hidden=false;
      lightSwitch.setAttribute('aria-pressed',String(lit));
      lightSwitch.setAttribute('aria-label',(lit?{ru:'Выключить свет',en:'Turn off the light',es:'Apagar la luz'}:{ru:'Включить свет',en:'Turn on the light',es:'Encender la luz'})[lang]);
      repeatLightCount=0;updateChairUI();if(n===11)lightReaction();break;
    }
    case 'seated':show(script.length-1);chairSeated=true;mode='seated';setScene(12);lightSwitch.hidden=true;lightSwitch.classList.remove('p-pulse','p-pressed');showSeatedOpening();updateChairUI();break;
  }
  return starting;
};

window.algarMediaScore={get:()=>scoreRequested,set:id=>{if(['menu','hall','guard','room'].includes(id))scoreSet(id)},volume:()=>Math.max(0,Math.min(1,volume/100))};
