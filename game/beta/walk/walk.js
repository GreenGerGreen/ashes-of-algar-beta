'use strict';
const el=id=>document.getElementById(id);
let current=0, serial=0, trail=[], selectedSection=0;
const art=el('art'), paths=el('paths'), atlas=el('atlas'), notice=el('notice');
function button(parent,cls,title,action){
 const b=document.createElement('button');b.className=cls;b.title=title;b.setAttribute('aria-label',title);
 b.onclick=action;parent.append(b);return b;
}
function arrow(id,[x,y,angle]){
 const r=rooms[id], b=button(paths,'go',r.title,()=>visit(id));
 b.style.left=x+'%';b.style.top=y+'%';
 b.innerHTML='<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M30 2 54 28 40 22 40 48 30 58 20 48 20 22 6 28Z" fill="#ffe5ae" stroke="#57391e" stroke-width="1.5"/><path d="M30 7 47 24 37 19 37 47 30 54 23 47 23 19 13 24Z" fill="none" stroke="#987244"/><path d="M30 9V53" stroke="#be975d"/></svg><span></span>';
 b.firstChild.style.transform='rotate('+angle+'deg)';
 b.lastChild.textContent=r.label||r.title;
}
function hideMap(){atlas.hidden=true;paths.inert=false;document.querySelector('header').inert=false}
function visit(id,back=false){
 id=Number(id);const r=rooms[id], token=++serial;
 hideMap();notice.hidden=false;notice.textContent='Загрузка…';
 const img=new Image();img.alt=r.title;
 if(id>=2&&id<=4){img.style.transform='scale(1.85)';img.style.transformOrigin=['left bottom','50% 87%','right bottom'][id-2]}
 img.onload=()=>{
  if(token!==serial)return;
  if(back)trail.pop();else if(current&&id!==current)trail.push(current);
  current=id;el('back').disabled=!trail.length;
  notice.hidden=true;
  const old=art.lastElementChild;art.replaceChildren(...(old?[old,img]:[img]));
  setTimeout(()=>{if(img===art.lastElementChild)old?.remove()},360);
  const title=document.querySelector('h1');title.textContent=r.title;
  if(r.src.startsWith('art/')){const s=document.createElement('small');s.textContent='ЭСКИЗ';title.append(s)}
  paths.replaceChildren();Object.entries(r.links).forEach(([to,pos])=>arrow(to,pos));
 };
 img.onerror=()=>{if(token!==serial)return;notice.hidden=false;notice.textContent='Не удалось загрузить вид. ';button(notice,'','Повторить',()=>visit(id,back)).textContent='Повторить'};
 img.src=r.src;
}
function pins(section){
 selectedSection=section;el('pins').replaceChildren();
 for(const [id,r] of Object.entries(rooms)){
  if(r.section!==section&&+id!==current)continue;
  const b=button(el('pins'),'pin'+(+id===current?' here':''),r.title,()=>visit(id));
  b.textContent=id;b.style.left=r.pin[0]+'%';b.style.top=(r.pin[1]+({65:4,68:1.5}[id]||0))+'%';
 }
}
function openMap(){
 ++serial;notice.hidden=true;atlas.hidden=false;paths.inert=true;document.querySelector('header').inert=true;
 const list=el('list');list.replaceChildren();
 sections.forEach((s,i)=>{
  const heading=document.createElement('h2');heading.textContent=s;list.append(heading);
  for(const [id,r] of Object.entries(rooms)){
   if(r.section!==i)continue;
   const b=button(list,+id===current?'here':'',r.title,()=>visit(id));b.dataset.section=i;
   const n=document.createElement('b');n.textContent=id.padStart(2,'0');b.append(n,r.title);
  }
 });
 pins(rooms[current]?.section||0);
 const here=list.querySelector('.here');list.scrollTop=here?here.offsetTop-list.offsetTop-list.clientHeight*.3:0;
 el('closeMap').focus();
}
el('list').onscroll=()=>{
 if(atlas.hidden)return;
 const list=el('list'),target=list.getBoundingClientRect().top+.32*list.clientHeight;
 const b=Array.from(list.querySelectorAll('button')).find(b=>b.getBoundingClientRect().bottom>=target);
 if(b&&Number(b.dataset.section)!==selectedSection)pins(+b.dataset.section);
};
function leave(){if(parent===window)location.href='../index.html';else parent.postMessage({type:'kkmn-walk-close'},location.origin)}
el('exit').onclick=leave;el('map').onclick=openMap;el('closeMap').onclick=()=>{hideMap();if(!current)visit(1)};
el('back').onclick=()=>{if(trail.length)visit(trail[trail.length-1],true)};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!atlas.hidden)el('closeMap').click();else leave()}});
el('back').disabled=true;visit(1);
