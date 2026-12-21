/* Dialogue effects. Sprite coordinates are percentages of the unmirrored
   portrait bitmap, including its transparent margins. */
window.algarMagic=(()=>{
 'use strict';
 const alan='assets/characters/alan/cast-20.webp';
 const library=[
  {id:'admission',name:'Письмена Алана',url:'assets/magic/alan-script.webp',cols:5,rows:5,count:25,ms:67,ratio:336/400},
  {id:'pulse',name:'Пульс кристалла',ratio:1},
  {id:'text',name:'Проекция текста',ratio:0.84},
  {id:'resonance-transfer',name:'Передача резонанса',ratio:16/9},
  {id:'resonance-focus',name:'Концентрация резонанса',ratio:16/9},
  {id:'resonance-conflict',name:'Конфликт резонансов',ratio:16/9},
  {id:'resonance-echo',name:'Остаточное эхо',ratio:1}
 ];
 const ranges={magicX:[-300,400],magicY:[-200,300],magicSize:[10,400],magicAngle:[-180,180],
  magicFont:[30,180],magicSpacing:[80,250],magicIntensity:[0,200],magicAlpha:[0,100],magicSpeed:[10,400],magicSeconds:[0,120],magicLines:[1,200],
  magicGlowX:[-300,400],magicGlowY:[-200,300],magicGlowSize:[10,400],resonanceSourceX:[-300,400],resonanceSourceY:[-300,400],resonanceTargetX:[-300,400],resonanceTargetY:[-300,400]};
 const bound=(key,n)=>Math.max(ranges[key][0],Math.min(ranges[key][1],n));
 const effect=r=>library.find(e=>e.id===r.magicId)||library[0];
 const validKey=k=>typeof k==='string'&&/^[a-z0-9-]{1,64}$/i.test(k);
 function settings(r){
  const out={magicId:effect(r).id,magicGlow:r.magicGlow!==false,magicSound:r.magicSound!==false};
  if(out.magicId==='text'){out.projectionText=typeof r.projectionText==='string'?r.projectionText.slice(0,1000):'Список допуска';out.projectionRunes=r.projectionRunes!==false;out.projectionVertical=r.projectionVertical===true;}
  if(validKey(r.until))out.until=r.until;
  for(const key of Object.keys(ranges))if(Number.isFinite(r[key]))out[key]=bound(key,r[key]);
  out.magicLines=Math.round(out.magicLines??(r.pose===alan?2:1));
  if(out.magicId==='resonance-echo'){out.magicSeconds=out.magicSeconds||1.7;out.magicSound=false;delete out.until;}
  return out;
 }
 function items(r){
  if(!Array.isArray(r.effects))return [settings(r)];
  return r.effects.filter(x=>x&&library.some(f=>f.id===x.magicId)).slice(0,library.length).map(settings);
 }
 const paired=id=>['resonance-transfer','resonance-conflict'].includes(id);
 const hasResonance=r=>!!r?.magicOnly&&items(r).some(x=>x.magicId==='resonance-transfer');
 const hasConflict=r=>!!r?.magicOnly&&items(r).some(x=>x.magicId==='resonance-conflict');
 const hasFreeEnergy=r=>!!r?.magicOnly&&items(r).some(x=>['resonance-focus','resonance-conflict'].includes(x.magicId));
 const hasEcho=r=>!!r?.magicOnly&&items(r).some(x=>x.magicId==='resonance-echo');
 const speech=r=>!!r?.speaker&&!r.magicOnly&&!['choices','frame'].includes(r.rowType)&&!!r.text?.trim();
 function resonancePair(rows,i){const source=rows[i-1],receiver=rows[i+1];return speech(source)&&speech(receiver)&&source.speaker!==receiver.speaker?{source,receiver}:null;}
 function fields(r){
  const legacy=!r.rowType&&!r.thought&&!r.magicOff&&r.speaker==='alan'&&r.pose===alan;
  if(!legacy&&r.rowType!=='magic')return {...(r.magicOff?{magicOff:true}:{}),...(validKey(r.effectKey)?{effectKey:r.effectKey}:{})};
  if(!r.magicOnly)return {rowType:'magic',...settings(r)};
  return {rowType:'magic',magicOnly:true,magicAnchor:r.magicAnchor==='previous'||hasResonance(r)||hasEcho(r)?'previous':'',speaker:'',text:'',effects:items(r)};
 }
 // Editors store separate cards. Only the player resolves links, after ordering.
 function card(r,pin){
  return {...fields({...r,rowType:'magic',magicOnly:true,magicAnchor:pin?'previous':''}),
    ...(r.nativeSlot!=null?{nativeSlot:r.nativeSlot}:{})};
 }
 function split(rows){
  return rows.flatMap(r=>{
   if(r.magicOnly)return [(hasResonance(r)||hasEcho(r))&&r.magicAnchor!=='previous'?{...r,magicAnchor:'previous'}:r];
   if(fields(r).rowType!=='magic')return [r];
   const speech={...r,magicOff:true};delete speech.rowType;
   for(const k of Object.keys(fields(r)))delete speech[k];
   return [speech,card(r,true)];
  });
 }
 function host(rows,i){
  const r=rows[i-1];
  return r?.speaker&&r.rowType!=='choices'&&!r.magicOnly?r:null;
 }
 function linked(rows,i){
  return rows[i]?.magicOnly&&(rows[i].magicAnchor==='previous'||hasResonance(rows[i])||hasEcho(rows[i]))?host(rows,i):null;
 }
 function bind(item,owner){
  return {...settings(item),pose:owner?.pose||'',speaker:owner?.speaker||'',stage:!owner};
 }
 function compile(input){
  const rows=split(input),out=[],arrivals=new Map();
  for(const [i,r] of rows.entries()){
   if(!r.magicOnly){out.push({...r,...(arrivals.has(i)?{resonanceArrival:arrivals.get(i)}:{})});continue;}
   const owner=linked(rows,i),prev=out.at(-1),next=rows[i+1],pair=resonancePair(rows,i);
   const effects=items(r).flatMap(item=>{
    if(item.magicId==='resonance-echo')return owner?.rowType==='call'?[bind(item,owner)]:[];
    if(!paired(item.magicId))return [bind(item,owner)];
    if(!pair||!prev||prev.speaker!==pair.source.speaker)return item.magicId==='resonance-conflict'?[bind(item,owner)]:[];
    const id='resonance-'+i;arrivals.set(i+1,id);
    const fx={...bind(item,pair.source),resonanceLink:id,receiverSpeaker:pair.receiver.speaker,magicLines:2,magicSeconds:0};
    delete fx.until;return [fx];
   });
   if(!effects.length)continue;
   const chain=!!(next?.rowType==='call'&&next.callAnchor);
   for(const fx of effects){
    if(fx.resonanceLink||fx.magicId==='resonance-echo')continue;
    const target=fx.until&&rows.findIndex(line=>line.effectKey===fx.until);
    if(!(target>=i-(owner?1:0)))delete fx.until;
    if(chain)fx.magicLines=Math.max(2,fx.magicLines);
   }
   const group={magicEffects:effects,magicAudio:effects.some(e=>e.magicSound),magicChain:chain};
   if(owner&&prev){Object.assign(prev,group);if(effects.some(x=>x.magicId==='resonance-echo'))prev.hideAfter=true;}
   else if(!r.magicAnchor)out.push({...group,text:'',speaker:'',stageEffect:true,nativeSlot:r.nativeSlot});
  }
  return out;
 }
 function resonanceReceiver(s,row){
  if(s.layout?.resonanceReceiver)return s.layout.resonanceReceiver;
  const fx=row?.magicEffects?.find(x=>paired(x.magicId)&&x.resonanceLink);
  return fx?s.rows.find(x=>x.resonanceArrival===fx.resonanceLink)||null:null;
 }
 function resonanceEnd(s,state){
  const idx=state.row.resonanceLink?s.rows.findIndex(x=>x.resonanceArrival===state.row.resonanceLink):-1;
  return idx>=0?idx+1:state.end;
 }
 function advance(s){
  for(const state of [...(s.effects?.values()||[])])if(state.transfer&&state.row.resonanceLink&&s.index>=resonanceEnd(s,state))remove(s,state);
 }
 function defaults(r){
  if(paired(r.magicId)||r.magicId==='resonance-focus')return {magicX:r.magicId==='resonance-focus'?50:27,magicY:59,magicGlowX:73,magicGlowY:59,magicSize:100,magicAngle:0,magicGlowSize:100,magicIntensity:100,magicAlpha:100,magicSeconds:0,magicSpeed:100,...settings(r)};
  const original=r.pose===alan;
  return {magicX:original?59800/767:65,magicY:original?20000/2160:24,magicGlowX:original?67400/767:52,
   magicGlowY:original?46400/2160:43,magicGlowSize:100,magicSize:100,magicAngle:0,
   magicFont:100,magicSpacing:140,magicIntensity:100,magicAlpha:100,magicSeconds:0,magicSpeed:100,...settings(r)};
 }
 const el=tag=>document.createElement(tag);

 // Continuous, resolution-independent transfer on a transparent scene layer.
 // The crystals exchange information by reproducing the same pulse pattern.
 const transferClamp=n=>Math.max(0,Math.min(1,n));
 const ease=n=>{n=transferClamp(n);return n*n*(3-2*n);};
 // Information is encoded in the pulse rhythm, not carried along a visible line.
 const resonanceBeats=[{at:.12,amp:.68},{at:.41,amp:1},{at:.89,amp:.60},{at:1.15,amp:.93},{at:1.60,amp:.78}];
 const resonanceDelay=.23;
 function resonanceEnvelope(t){return t<0||t>.34?0:ease(t/.065)*(1-ease((t-.065)/.275));}
 function paintTransfer(ctx,w,h,row,time){
  const v=defaults(row),s=h/562.5,cl=x=>Math.max(2,Math.min(98,x)),a={x:w*cl(v.magicX)/100,y:h*cl(v.magicY)/100},b={x:w*cl(v.magicGlowX)/100,y:h*cl(v.magicGlowY)/100};
  const strength=v.magicAlpha/100*Math.min(2,v.magicIntensity/100),size=v.magicSize/100,spread=v.magicGlowSize/100;
  ctx.clearRect(0,0,w,h);
  function halo(p,r,power,receiver){
   if(power<=.001||r<=0)return;
   ctx.globalAlpha=Math.min(1,power*strength);
   const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
   g.addColorStop(0,'rgba(244,255,255,.98)');g.addColorStop(.10,receiver?'rgba(170,235,255,.9)':'rgba(177,255,215,.9)');
   g.addColorStop(.27,receiver?'rgba(47,178,255,.48)':'rgba(42,241,174,.48)');
   g.addColorStop(.58,'rgba(31,205,201,.12)');g.addColorStop(1,'rgba(20,202,198,0)');
   ctx.fillStyle=g;ctx.fillRect(p.x-r,p.y-r,2*r,2*r);
  }
  function wave(p,age,amp,receiver){
   if(age<0||age>.86)return;
   const q=age/.86,fade=ease(age/.11)*(1-ease((age-.12)/.74));
   const radius=(9+q*100)*s*size;
   if(radius<=0||fade<=.001||strength<=0)return;
   const target=receiver?a:b,heading=Math.atan2(target.y-p.y,target.x-p.x);
   const ux=Math.cos(heading),uy=Math.sin(heading),power=Math.min(1,fade*amp*strength);
   // Coherent irregular crests: angular ridges move with the expanding wave,
   // rather than being randomized each frame. Gaps dissolve and reform.
   const seed=amp*13+(receiver?2.7:0);
   const hash=n=>{const x=Math.sin(n*127.1+seed*311.7)*43758.5453;return x-Math.floor(x);};
   function noise(x){const i=Math.floor(x),u=x-i;return (hash(i)*(1-u)+hash(i+1)*u)*2-1;}
   function contour(local,rad,offset){
    const t=local+offset,angle=heading+t;
    const texture=1+.065*Math.sin(t*3.2-age*4.6)+.035*noise(t*6+age*2.6)+.016*noise(t*19-age*3);
    const r=rad*texture;
    return {angle,r};
   }
   function ribbon(rad,from,to,width,alpha,offset,echo=false){
    if(rad<=0||to-from<.025||alpha<=0)return;
    const N=Math.max(5,Math.ceil((to-from)*14)),outer=[],inner=[];
    for(let i=0;i<=N;i++){
     const u=i/N,local=from+(to-from)*u,{angle,r}=contour(local,rad,offset);
     const taper=Math.pow(Math.sin(Math.PI*u),.58);
     const thick=Math.max(.015,width*taper*(.72+.28*noise(local*12-age*3)));
     outer.push([p.x+Math.cos(angle)*(r+thick),p.y+Math.sin(angle)*(r+thick)]);
     inner.push([p.x+Math.cos(angle)*(r-thick),p.y+Math.sin(angle)*(r-thick)]);
    }
    const gradient=ctx.createLinearGradient(p.x-ux*rad*.90,p.y-uy*rad*.90,p.x+ux*rad*1.12,p.y+uy*rad*1.12);
    gradient.addColorStop(0,'rgba(24,190,190,0)');
    gradient.addColorStop(.24,'rgba(45,213,201,.025)');
    gradient.addColorStop(.48,receiver?'rgba(52,164,241,.22)':'rgba(38,216,169,.22)');
    gradient.addColorStop(.78,receiver?'rgba(85,216,255,.72)':'rgba(96,249,199,.72)');
    gradient.addColorStop(1,echo?'rgba(115,236,231,.48)':'rgba(221,255,247,.96)');
    ctx.globalAlpha=Math.min(1,power*alpha);ctx.fillStyle=gradient;
    ctx.shadowColor=receiver?'#43b8f4':'#3de6b4';ctx.shadowBlur=(echo?9:4)*s;
    ctx.beginPath();outer.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    for(let i=N;i>=0;i--)ctx.lineTo(inner[i][0],inner[i][1]);
    ctx.closePath();ctx.fill();ctx.shadowBlur=0;
   }
   const drift=.08*Math.sin(age*5+seed),crest=Math.max(.25,(1.6-q*.72)*s);
   // Broken, asymmetrical brush strokes; broad empty intervals remain clear.
   const spans=[[-2.25,-1.34,.40],[-1.24,-.60,.78],[-.52,.40,1],[.49,1.19,.86],[1.30,2.18,.43]];
   for(let i=0;i<spans.length;i++){
    const [lo,hi,gain]=spans[i],shift=.09*noise(i*3+age*1.9),breath=.78+.22*Math.sin(age*12+i*2.2+seed);
    ribbon(radius,lo+shift,hi-shift*.3,crest*(.75+hash(i+9)*.5),gain*breath,drift);
   }
   // Diffuse, discontinuous secondary traces rather than a second solid ring.
   ribbon(radius*.91,-1.67,-.50,Math.max(.45,2.1*s),.16,-.12+drift,true);
   ribbon(radius*.94,-.35,.72,Math.max(.45,2.4*s),.23,-.09+drift,true);
   ribbon(radius*.89,.84,1.57,Math.max(.45,1.6*s),.12,-.17+drift,true);
  }
  ctx.save();ctx.globalCompositeOperation='lighter';
  let source=0,receiver=0;
  resonanceBeats.forEach(({at,amp},i)=>{
   // The receiver reproduces exactly the same rhythm, initially weak and then in resonance.
   const delay=resonanceDelay*(1-i*.11),gain=.42+i*.14;
   source+=amp*resonanceEnvelope(time-at);
   receiver+=amp*gain*resonanceEnvelope(time-at-delay);
   wave(a,time-at,amp,false);wave(b,time-at-delay,amp*gain,true);
  });
  halo(a,Math.max(4,52*s*spread),source,false);
  halo(b,Math.max(4,59*s*spread),receiver,true);
  // A short simultaneous confirmation pulse closes the information exchange.
  const ack=resonanceEnvelope(time-2.02)*.66;
  halo(a,Math.max(4,44*s*spread),ack,false);halo(b,Math.max(4,49*s*spread),ack,true);
  ctx.restore();
 }
 function paintEnergy(ctx,w,h,row,time){
  const v=defaults(row),s=h/562.5,cl=x=>Math.max(2,Math.min(98,x)),focus=v.magicId==='resonance-focus';
  const a={x:w*cl(v.magicX)/100,y:h*cl(v.magicY)/100},b={x:w*cl(v.magicGlowX)/100,y:h*cl(v.magicGlowY)/100},strength=v.magicAlpha/100*Math.min(2,v.magicIntensity/100),size=v.magicSize/100,spread=v.magicGlowSize/100;
  const t=(time%2.5)/2.5,dx=b.x-a.x,dy=b.y-a.y,len=Math.max(1,Math.hypot(dx,dy)),heading=Math.atan2(dy,dx);
  const mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
  ctx.clearRect(0,0,w,h);ctx.save();ctx.globalCompositeOperation='lighter';
  function halo(p,r,power,red=false){
   if(r<=0||power<=0)return;const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
   g.addColorStop(0,'rgba(239,255,255,.92)');g.addColorStop(.12,red?'rgba(255,154,204,.85)':'rgba(144,255,230,.86)');g.addColorStop(.38,red?'rgba(184,52,174,.36)':'rgba(38,198,202,.29)');g.addColorStop(1,'rgba(18,115,155,0)');
   ctx.globalAlpha=Math.min(1,power*strength);ctx.fillStyle=g;ctx.fillRect(p.x-r,p.y-r,2*r,2*r);
  }
  // An uneven translucent crest, with tapered ends and a luminous fine ridge.
  function crest(p,rad,angle,arc,width,alpha,red,phase){
   if(rad<=0||alpha<=.001)return;
   const N=46,outer=[],inner=[];
   for(let i=0;i<=N;i++){const u=i/N,k=angle+(u-.5)*arc,r=rad*(1+.09*Math.sin(u*11+phase)+.025*Math.sin(u*31-phase*1.4)),th=width*Math.pow(Math.sin(Math.PI*u),1.1)*(.75+.25*Math.sin(u*17+phase));
    outer.push([p.x+Math.cos(k)*(r+th),p.y+Math.sin(k)*(r+th)]);inner.push([p.x+Math.cos(k)*(r-th),p.y+Math.sin(k)*(r-th)]);}
   const color=red?'#ed82cb':'#70f6d2';
   ctx.globalAlpha=Math.min(1,alpha*strength*.28);ctx.shadowColor=color;ctx.shadowBlur=10*s;ctx.fillStyle=color;
   ctx.beginPath();outer.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));inner.reverse().forEach(([x,y])=>ctx.lineTo(x,y));ctx.closePath();ctx.fill();
   ctx.globalAlpha=Math.min(1,alpha*strength*.72);ctx.lineWidth=Math.max(.5,s*.85);ctx.strokeStyle=red?'#ffc9ef':'#c6fff0';ctx.shadowBlur=4*s;
   ctx.beginPath();for(let i=2;i<N-1;i++){const u=i/N,k=angle+(u-.5)*arc,r=rad*(1+.09*Math.sin(u*11+phase)+.025*Math.sin(u*31-phase*1.4));if(i===2)ctx.moveTo(p.x+Math.cos(k)*r,p.y+Math.sin(k)*r);else ctx.lineTo(p.x+Math.cos(k)*r,p.y+Math.sin(k)*r);}ctx.stroke();ctx.shadowBlur=0;
  }
  if(focus){
   const R=Math.min(160*s*size,Math.max(w,h)*.42),flash=ease((t-.75)/.10)*(1-ease((t-.85)/.15));
   for(let i=0;i<5;i++){const q=(t+i*.18)%1,rad=R*(1-q)*.94+6*s,alpha=ease(q/.16)*(1-ease((q-.73)/.27));crest(a,rad,i*2.39+q*1.9,1.22+.42*Math.sin(i*2),Math.max(.7,5*s*size*(1-q)),alpha*.75,false,i*5+q*4);}
   for(let i=0;i<10;i++){const q=(t+i*.137)%1,ang=i*2.399+q*.9,r=R*(1-q),p={x:a.x+Math.cos(ang)*r,y:a.y+Math.sin(ang)*r};halo(p,Math.max(1,3.8*s),Math.sin(Math.PI*q)*.23);}
   halo(a,Math.max(4,58*s*spread),.25+.35*t+flash*.72);halo(a,Math.max(2,12*s*spread),.45+flash*.5);
  }else{
   const R=Math.min(len*.5,190*s*size);
   for(let i=0;i<3;i++){const q=(t*1.2+i*.29)%1,rad=8*s+R*q,alpha=ease(q/.10)*(1-ease((q-.72)/.28)),bend=.14*Math.sin(q*7+i);
    crest(a,rad,heading+bend,1.95,Math.max(.8,5*s*size*(1-q*.5)),alpha*.65,false,q*7+i*3);
    crest(b,rad,heading+Math.PI-bend,1.93,Math.max(.8,5*s*size*(1-q*.5)),alpha*.65,false,q*7+i*5+2);
   }
   const contact=Math.pow(Math.max(0,Math.sin(t*Math.PI*4-.4)),3)*ease((R/(len*.5)-.65)/.35);
   halo(a,Math.max(4,43*s*spread),.4+.22*Math.sin(t*18));halo(b,Math.max(4,43*s*spread),.4+.22*Math.sin(t*18+1.5));
   if(contact>.01){halo(mid,Math.max(5,34*s*spread),contact*.8,true);for(let i=0;i<3;i++)crest(mid,(7+i*9+contact*8)*s,heading+Math.PI/2+i*.78,1.1,1.2*s,contact*.6,true,t*19+i);}
  }
  ctx.restore();
 }
 // Echo uses the actual calibrated call portrait and its alpha mask.
 function echoSnapshot(actor){
  if(!actor?.node||actor.node.hidden||!actor.image?.getAttribute('src'))return null;
  const ghost=actor.node.cloneNode(true);ghost.removeAttribute('data-speaker');ghost.removeAttribute('id');
  ghost.className='ae-echo-silhouette';ghost.querySelectorAll('.ae-magic,.ae-pose-ghost').forEach(n=>n.remove());
  Object.assign(ghost.style,{pointerEvents:'none',opacity:'1',translate:'none',transition:'none',animation:'none',zIndex:'100',overflow:'visible'});
  ghost.querySelectorAll('img').forEach(img=>{img.style.opacity='1';img.style.filter='grayscale(1) sepia(1) saturate(2) hue-rotate(119deg) brightness(1.25) drop-shadow(0 0 7px #65e9c5)';img.style.transition='none';});
  return ghost;
 }
 function echoDuration(row){const v=defaults(row);return Math.max(240,Math.min(10000,(v.magicSeconds||1.7)*100000/v.magicSpeed));}
 function playEcho(ghost,host,row,motion,repeat=false){
  if(!ghost)return null;
  const layer=el('div');layer.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:visible;z-index:101';host.append(layer);
  let stopped=false,timer=0,animations=[];
  function cycle(){
   if(stopped||!layer.isConnected)return;layer.replaceChildren();animations=[];
   const duration=echoDuration(row),alpha=defaults(row).magicAlpha/100;
   for(let i=0;i<4;i++){const n=ghost.cloneNode(true);layer.append(n);
    if(i>0){const y=(i-1)*32; n.style.clipPath='polygon(0 '+y+'%,100% '+Math.max(0,y-3)+'%,100% '+Math.min(100,y+35)+'%,0 '+Math.min(100,y+30)+'%)';}
    const opacity=(i===0?.34:.24)*alpha; n.style.opacity=String(opacity);
    if(motion&&n.animate)animations.push(n.animate([{opacity:0,translate:'0 0'},{opacity,translate:'0 0',offset:.12},{opacity:opacity*.7,translate:(i%2?1:-1)*.25+'cqw -0.15cqw',offset:.42},{opacity:opacity*.25,translate:(i%2?1:-1)*.7+'cqw -0.45cqw',offset:.74},{opacity:0,translate:(i%2?1:-1)*1.1+'cqw -0.8cqw'}],{duration:duration*(1-i*.07),delay:repeat?0:120,fill:'both',easing:'ease-out'}));
   }
   if(repeat&&motion)timer=setTimeout(cycle,duration+400);else if(!repeat)timer=setTimeout(()=>layer.remove(),duration+150);
  }
  cycle();return {layer,stop(){stopped=true;clearTimeout(timer);animations.forEach(a=>a.cancel());layer.remove();}};
 }
 function startEcho(s,row,root,motion,stage){
  const actor=s.actors.get(row.speaker);if(!actor)return;
  s.playedEffects.add(row);
  if(!s.layout){actor.resonanceEcho={row,stage,ghost:echoSnapshot(actor)};return;}
  const layer=el('div');layer.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:102';stage.append(layer);
  const state={actor,row,layer,motion,echoPreview:true,root,start:s.index,end:s.index+1};
  const refresh=()=>{state.echoPlayer?.stop();const ghost=echoSnapshot(actor);if(!ghost)return;actor.image.style.opacity='0';ghost.querySelectorAll('img').forEach(im=>im.style.opacity='1');state.echoPlayer=playEcho(ghost,layer,row,motion,true);};
  state.refresh=refresh;state.echoRefresh=refresh;actor.image.addEventListener('load',refresh);s.effects.set(row,state);refresh();
 }
 function emitEcho(actor,s,motion){
  const armed=actor?.resonanceEcho;if(!armed||!s||s.layout)return;
  actor.resonanceEcho=null;if(!motion)return;
  const ghost=armed.ghost||echoSnapshot(actor);if(!ghost)return;
  playEcho(ghost,armed.stage,armed.row,true);s.echoUntil=Math.max(s.echoUntil||0,performance.now()+echoDuration(armed.row)+150);
 }
 function echoControls(state,bar,btn){
  const p=el('details'),title=el('summary');title.textContent='Остаточное эхо · предпросмотр исчезновения';p.open=true;p.append(title);bar.append(p);const hint=el('p');hint.textContent='Это отпечаток позы Зова. В игре он появится при переключении реплики Зов, после её исчезновения. Положение наследуется от Зова.';p.append(hint);
  for(const [key,label,min,max,step] of [['magicSeconds','Длительность, сек.',.2,6,.1],['magicAlpha','Непрозрачность, %',0,100,1],['magicSpeed','Скорость, %',10,400,5]]){
   const l=el('label'),i=el('input');i.type='range';i.min=min;i.max=max;i.step=step;i.value=defaults(state.row)[key];l.textContent=label+' ';i.oninput=()=>{state.row[key]=Number(i.value);state.echoRefresh();};l.append(i);p.append(l);
  }
  btn('Повторить эхо',state.echoRefresh);
 }
 function transferCanvas(host,row,loop,motion,resolveRow=()=>row){
  const canvas=el('canvas');canvas.width=1000;canvas.height=563;canvas.style.cssText='display:block;width:100%;height:100%;pointer-events:none';host.append(canvas);
  const ctx=canvas.getContext('2d');if(!ctx)return {refresh(){},stop(){}};
  let raf=0,stopped=false,previous=null,elapsed=0,now=motion?0:1.34;
  function draw(){const r=canvas.getBoundingClientRect(),ratio=r.width/r.height;if(ratio>0){const width=Math.max(320,Math.min(1920,Math.round(563*ratio)));if(canvas.width!==width)canvas.width=width;}const resolved=resolveRow();if(['resonance-focus','resonance-conflict'].includes(resolved.magicId))paintEnergy(ctx,canvas.width,canvas.height,resolved,now);else paintTransfer(ctx,canvas.width,canvas.height,resolved,now);}
  function tick(timestamp){if(stopped||!canvas.isConnected)return;if(previous===null)previous=timestamp;elapsed+=Math.min(.1,Math.max(0,(timestamp-previous)/1000))*(defaults(row).magicSpeed/100);previous=timestamp;const duration=2.5;now=loop?elapsed%duration:Math.min(duration,elapsed);draw();if(loop||elapsed<duration)raf=requestAnimationFrame(tick);}
  if(motion)raf=requestAnimationFrame(tick);else draw();
  return {refresh:draw,stop(){stopped=true;cancelAnimationFrame(raf);}};
 }
 // Optional portrait-local anchors follow listener/active animation.
 function transferActor(state,target){return state.session.actors?.get(target?state.row.receiverSpeaker:state.row.speaker);}
 function transferPointValues(state,target){
  const v=defaults(state.row),prefix=target?'resonanceTarget':'resonanceSource',x=target?'magicGlowX':'magicX',y=target?'magicGlowY':'magicY';
  const actor=transferActor(state,target),art=actor?.art?.getBoundingClientRect(),layer=state.layer.getBoundingClientRect();
  if(!actor||actor.node.hidden||!art?.width||!art?.height||!layer.width||!layer.height||!Number.isFinite(v[prefix+'X'])||!Number.isFinite(v[prefix+'Y']))return {x:v[x],y:v[y]};
  const u=actor.frame?.flip?100-v[prefix+'X']:v[prefix+'X'];
  return {x:(art.left+art.width*u/100-layer.left)*100/layer.width,y:(art.top+art.height*v[prefix+'Y']/100-layer.top)*100/layer.height};
 }
 function anchorTransfer(state,target,x,y){
  const prefix=target?'resonanceTarget':'resonanceSource',actor=transferActor(state,target),art=actor?.art?.getBoundingClientRect(),layer=state.layer.getBoundingClientRect();
  if(!actor||actor.node.hidden||!art?.width||!art?.height||!layer.width||!layer.height)return;
  const u=(layer.left+layer.width*x/100-art.left)*100/art.width;
  state.row[prefix+'X']=bound(prefix+'X',actor.frame?.flip?100-u:u);
  state.row[prefix+'Y']=bound(prefix+'Y',(layer.top+layer.height*y/100-art.top)*100/art.height);
 }
 function transferResolved(state){
  const a=transferPointValues(state,false),b=transferPointValues(state,true);
  return {...state.row,magicX:a.x,magicY:a.y,magicGlowX:b.x,magicGlowY:b.y};
 }
 function placeTransfer(state){
  const v=defaults(transferResolved(state)),cl=x=>Math.max(2,Math.min(98,x));
  for(const [node,x,y] of [[state.mark,v.magicX,v.magicY],[state.glow,v.magicGlowX,v.magicGlowY]]){
   node.style.left=cl(x)+'%';node.style.top=cl(y)+'%';
  }
  state.transfer?.refresh();
 }
 function startTransfer(s,row,root,motion,stage){
  s.playedEffects.add(row);const editing=!!s.layout?.magic,layer=el('div'),mark=el('div'),glow=el('div');
  layer.className='ae-magic';layer.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:visible;z-index:10004';
  layer.setAttribute('aria-hidden','true');
  if(editing)layer.dataset.aeLayout='magic';
  (editing?root:stage).append(layer);
  const actor={art:editing?root:stage,node:stage,image:stage,frame:{flip:false,left:50,w:100}};
  const focus=row.magicId==='resonance-focus',state={actor,row,layer,mark,glow,motion,root:editing?root:null,session:s,start:s.index,end:s.index+(row.resonanceLink?2:defaults(row).magicLines)};
  state.transfer=transferCanvas(layer,row,true,motion,()=>transferResolved(state));
  for(const [node,label,color] of [[mark,'1 · Источник','#9effdd'],[glow,'2 · Получатель','#8be7ff']]){
   node.textContent=focus?'Центр':label;node.dataset.aeLayout='magic-handle';node.style.cssText='position:absolute;transform:translate(-50%,-50%);border:1px dashed '+color+';border-radius:6px;background:#111c22d9;color:'+color+';font:600 12px system-ui;padding:8px;white-space:nowrap;touch-action:none;cursor:grab;pointer-events:auto;z-index:2';node.hidden=!editing||(focus&&node===glow);layer.append(node);
  }
  state.refresh=()=>placeTransfer(state);s.effects.set(row,state);placeTransfer(state);if(!row.resonanceLink&&!editing&&!row.until&&defaults(row).magicSeconds)state.timer=setTimeout(()=>remove(s,state),defaults(row).magicSeconds*1000);
 }
 function transferControls(state,bar,drag,btn){
  const {row,mark,glow,actor}=state;
  const pointInputs=[];const updatePoint=(target,x,y)=>{const a=target?'magicGlowX':'magicX',b=target?'magicGlowY':'magicY';row[a]=Math.max(2,Math.min(98,x));row[b]=Math.max(2,Math.min(98,y));anchorTransfer(state,target,row[a],row[b]);placeTransfer(state);for(const p of pointInputs){const xy=transferPointValues(state,p.target);p.input.value=String(Math.round(xy[p.axis]));p.out.textContent=p.input.value+'%';}};
  for(const [node,x,y] of [[mark,'magicX','magicY'],[glow,'magicGlowX','magicGlowY']]){
   if(node.hidden)continue;node.style.pointerEvents='auto';node.style.minWidth='44px';node.style.minHeight='28px';drag(node,(d,e)=>{const r=state.layer.getBoundingClientRect();updatePoint(node===glow,d.px+(e.clientX-d.x)*100/Math.max(1,r.width),d.py+(e.clientY-d.y)*100/Math.max(1,r.height));},()=>{const p=transferPointValues(state,node===glow);return {px:p.x,py:p.y};});
  }
  const panel=el('details'),title=el('summary');title.textContent=effect(row).name+(paired(row.magicId)?' · две точки':' · одна точка');panel.open=true;panel.append(title);bar.append(panel);
  Object.assign(bar.style,{maxWidth:'44%',maxHeight:'72%',overflowY:'auto'});
  const hint=el('small');hint.textContent=row.magicId==='resonance-focus'?'Расположи центр концентрации на кристалле или объекте.':'Перетащи две точки на кристаллы или объекты. Если есть связанные персонажи, точки следуют за их позами.';panel.append(hint);
  for(const target of row.magicId==='resonance-focus'?[false]:[false,true])for(const axis of ['x','y']){const l=el('label'),input=el('input'),out=el('output');input.type='range';input.min=2;input.max=98;input.step=.5;input.value=String(Math.round(transferPointValues(state,target)[axis]));out.textContent=input.value+'%';input.oninput=()=>{const p=transferPointValues(state,target);updatePoint(target,axis==='x'?Number(input.value):p.x,axis==='y'?Number(input.value):p.y);};l.style.cssText='display:flex;align-items:center;gap:6px';input.style.cssText='min-width:0;flex:1';l.append((target?'2':'1')+' · '+axis.toUpperCase(),input,out);panel.append(l);pointInputs.push({target,axis,input,out});}
  const inputs={};
  for(const [key,label] of [['magicSize','Радиус волн'],['magicGlowSize','Размер вспышек'],['magicIntensity','Свечение'],['magicAlpha','Непрозрачность'],['magicSpeed','Скорость']]){
   const l=el('label'),input=inputs[key]=el('input'),out=el('output');input.type='range';[input.min,input.max]=ranges[key];input.value=defaults(row)[key];out.textContent=input.value+'%';
   input.oninput=()=>{row[key]=Number(input.value);out.textContent=input.value+'%';placeTransfer(state);};l.style.cssText='display:flex;gap:6px;align-items:center';input.style.cssText='min-width:0;flex:1';l.append(label,input,out);panel.append(l);
  }
  
  btn('Сбросить эффект',()=>{for(const k of ['magicX','magicY','magicGlowX','magicGlowY','resonanceSourceX','resonanceSourceY','resonanceTargetX','resonanceTargetY',...Object.keys(inputs)])delete row[k];for(const [k,input] of Object.entries(inputs)){input.value=defaults(row)[k];input.oninput();}placeTransfer(state);});
 }
 function animate(node,fx,loop,motion,speed=100,row={}){
  const st=node.style;
  if(fx.id==='resonance-echo'){st.aspectRatio='1';const img=el('img');img.src='assets/characters/alan/cast-20-clear.webp';img.style.cssText='width:100%;height:100%;object-fit:contain;filter:grayscale(1) sepia(1) saturate(2) hue-rotate(119deg) drop-shadow(0 0 4px #65e9c5)';node.append(img);if(motion&&img.animate)img.animate([{opacity:.55},{opacity:.04}],{duration:1700,iterations:Infinity});return;}
  if(paired(fx.id)||fx.id==='resonance-focus'){st.aspectRatio='16/9';transferCanvas(node,{...row,magicId:fx.id,magicSpeed:speed},true,motion);return;}
  if(fx.id==='text'){
   const v=defaults({...row,magicId:'text'}),glyphs='ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
   Object.assign(st,{containerType:'inline-size',width:'100%',overflow:'visible',color:'#b8fff0',textAlign:'center'});
   const body=el('div');Object.assign(body.style,{fontFamily:'serif',fontSize:(v.magicFont*.12)+'cqw',lineHeight:String(v.magicSpacing/100),whiteSpace:'pre-wrap',overflowWrap:'anywhere',writingMode:v.projectionVertical?'vertical-rl':'horizontal-tb',margin:'auto',textShadow:'0 0 .12em #fff,0 0 '+(v.magicIntensity*.008)+'em #22ffbd,0 0 '+(v.magicIntensity*.016)+'em #00bfff'});
   Array.from(v.projectionText).forEach((ch,i)=>{const span=el('span');span.textContent=v.projectionRunes&&/\p{L}/u.test(ch)?glyphs[ch.toLowerCase().codePointAt(0)%glyphs.length]:ch;body.append(span);if(motion&&span.animate)span.animate([{opacity:0},{opacity:1}],{duration:35000/speed,delay:Math.min(i*3500/speed,2500),fill:'both'});});node.append(body);
   if(motion&&body.animate)body.animate([{opacity:.78},{opacity:1},{opacity:.78}],{duration:180000/speed,iterations:Infinity});return;
  }
  st.aspectRatio=String(fx.ratio);
  if(fx.url){
   st.background='url("'+fx.url+'") 100% 100% / '+fx.cols*100+'% '+fx.rows*100+'% no-repeat';
  }else st.background='radial-gradient(circle,#fff 0%,#bafff7 6%,#4beec9a6 18%,#24cbee55 34%,transparent 68%)';
  if(!motion||!node.animate)return;
  if(!fx.url)return node.animate([{opacity:.4,scale:'.52'},{opacity:1,scale:'1'},{opacity:.4,scale:'.52'}],{iterations:Infinity,duration:190000/speed,easing:'ease-in-out'});
  const length=(fx.count-1)*fx.ms+(loop?1000:0);
  const frames=Array.from({length:fx.count},(_,i)=>({
   offset:i*fx.ms/length,easing:'steps(1,end)',
   backgroundPosition:(i%fx.cols)*100/Math.max(1,fx.cols-1)+'% '+Math.floor(i/fx.cols)*100/Math.max(1,fx.rows-1)+'%'
  }));
  if(loop)frames.push({...frames.at(-1),offset:1});
  return node.animate(frames,{duration:length*100/speed,iterations:loop?Infinity:1,fill:'forwards'});
 }
 function picker(box,r,edit,layout,dialogue,record,index,names){
  const list=el('div');
  list.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:6px 0';
  const current=()=>items(record.lines[index]);
  const update=(data,rebuild=true)=>edit('effects',data,rebuild);
  function button(label,action){
   const b=el('button');b.type='button';b.textContent=label;b.onclick=action;
   b.style.cssText='padding:8px;min-height:34px;border-radius:6px;color:#ffe6b5;background:#302922;border:1px solid #927956;white-space:normal;cursor:pointer';
   return b;
  }
  function windowFor(title,wide=false){
   const overlay=el('div'),panel=el('div'),header=el('div'),caption=el('strong');
   overlay.style.cssText='position:absolute;inset:0;z-index:150;display:grid;place-items:center;padding:10px;background:#090c11e8;box-sizing:border-box;border-radius:8px';
   panel.style.cssText='display:flex;flex-direction:column;gap:12px;overflow:auto;box-sizing:border-box;padding:16px;max-height:100%;border-radius:10px;border:1px solid #987647;background:#1b1c21;color:#f7dfb7;font:14px system-ui;width:'+(wide?'100%;height:100%':'min(365px,100%)');
   overlay.setAttribute('role','dialog');overlay.setAttribute('aria-label',title);overlay.setAttribute('aria-modal','true');
   header.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:16px';
   caption.textContent=title;
   const close=()=>overlay.remove();
   const x=button('×',close);x.setAttribute('aria-label','Закрыть окно');x.style.width='36px';x.style.fontSize='19px';
   header.append(caption,x);panel.append(header);overlay.append(panel);dialogue.append(overlay);
   overlay.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();close();}};
   overlay.onclick=e=>{if(e.target===overlay)close();};
   x.focus({preventScroll:true});
   return {panel,close};
  }
  function tile(fx,large,select){
   const b=button('',select),thumb=el('div'),title=el('span');
   b.style.cssText+=';display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;width:100%;height:100%;background:#101820;font-size:'+(large?16:11)+'px';
   thumb.style.width=large?'min(22vw,32vh,210px)':'48px';
   title.textContent=fx.name;b.append(thumb,title);
   animate(thumb,fx,true,!matchMedia('(prefers-reduced-motion: reduce)').matches);
   return b;
  }
  function catalog(){
   const {panel,close}=windowFor('Добавить эффект',true),grid=el('div');
   grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:15px;overflow:auto;flex:1;grid-auto-rows:minmax(180px,1fr)';
   for(const fx of library){
    const added=current().some(item=>item.magicId===fx.id);
    const b=tile(fx,true,()=>{
     close();update([...current(),settings({magicId:fx.id})]);
    });
    if(added){b.disabled=true;b.append('✓ Уже добавлен');b.style.borderColor='#53c4a2';}
    grid.append(b);
   }
   panel.append(grid);
  }
  function modify(j,patch,rebuild=true){
   const all=current();all[j]={...all[j],...patch};update(all,rebuild);
  }
  function endpoint(j){
   const {panel,close}=windowFor('Завершение эффекта',true);
   const hint=el('p');hint.textContent='выберите на шкале диалога реплику после которой завершится данный эффект';
   hint.style.cssText='color:#b2f3dd;text-align:center;font-size:16px;margin:4px';
   const strip=el('div');strip.style.cssText='display:flex;gap:10px;flex:1;min-height:125px;overflow-x:auto;align-items:stretch;padding:6px;touch-action:pan-x;scroll-snap-type:x proximity';
   const selected=current()[j].until;
   let focus;
   record.lines.forEach((line,k)=>{
    const eligible=k>=index-(r.magicAnchor?1:0)&&!line.magicOnly&&(line.rowType==='choices'?line.choices?.some(o=>o.text?.trim()):line.text?.trim());
    const chosen=selected&&line.effectKey===selected;
    const b=button('',()=>{
     const key=line.effectKey||(line.effectKey=crypto.randomUUID());
     close();modify(j,{until:key});
    });
    b.disabled=!eligible;
    b.style.cssText+=';display:flex;flex-direction:column;align-items:stretch;text-align:left;gap:10px;flex:0 0 min(210px,65%);overflow:hidden;scroll-snap-align:center;padding:12px;opacity:'+(eligible?1:.45);
    const h=el('strong'),body=el('span');
    h.textContent=(k+1)+' · '+(line.magicOnly?'Эффект':line.rowType==='choices'?'Варианты':names.find(c=>c.id===line.speaker)?.name||line.speaker);
    body.textContent=line.magicOnly?items(line).map(v=>effect(v).name).join(', '):line.text||line.choices?.map(o=>o.text).join(' / ')||'Пустая реплика';
    body.style.cssText='overflow:auto;color:#f1e8d8;line-height:1.5;overflow-wrap:anywhere';
    b.append(h,body);
    if(chosen){b.style.background='#165041';h.append(' ✓');}
    if(eligible&&(!focus||chosen))focus=b;
    strip.append(b);
   });
   const cancel=button('Отмена',()=>{close();options(j);});
   panel.append(hint,strip,cancel);
   requestAnimationFrame(()=>{if(focus?.isConnected)strip.scrollLeft=focus.offsetLeft-strip.offsetLeft-(strip.clientWidth-focus.offsetWidth)/2;});
  }
  function options(j){
   const item=current()[j],{panel,close}=windowFor(effect(item).name);
   if(item.magicId==='text'){
    const area=el('textarea');area.value=item.projectionText;area.maxLength=1000;area.rows=5;area.placeholder='Текст проекции';area.oninput=()=>modify(j,{projectionText:area.value},false);panel.append(area);
    for(const [key,label] of [['projectionRunes','Магическая письменность'],['projectionVertical','Вертикальный текст']]){const l=el('label'),c=el('input');c.type='checkbox';c.checked=!!item[key];c.onchange=()=>modify(j,{[key]:c.checked},false);l.append(c,label);panel.append(l);}
    for(const [key,label] of [['magicFont','Размер символов'],['magicSpacing','Межстрочный интервал'],['magicIntensity','Свечение']]){const l=el('label'),c=el('input');c.type='range';[c.min,c.max]=ranges[key];c.value=defaults(item)[key];c.oninput=()=>modify(j,{[key]:Number(c.value)},false);l.append(label,c);panel.append(l);}
   }
   const end=item.until?record.lines.findIndex((line,k)=>k>=index-(r.magicAnchor?1:0)&&line.effectKey===item.until):-1;
   panel.append(button('Расположить эффект',()=>{close();layout.click(j);}));
   if(item.magicId==='resonance-echo'){const hint=el('p');hint.textContent='Привяжите к предыдущей реплике «Зов». Эхо появится после исчезновения проекции.';panel.append(hint);
   }else if(paired(item.magicId)&&resonancePair(record.lines,index)||item.magicId==='resonance-transfer'){
    const pair=resonancePair(record.lines,index),hint=el('p');hint.textContent=pair?'Связь: '+(names.find(c=>c.id===pair.source.speaker)?.name||pair.source.speaker)+' → '+(names.find(c=>c.id===pair.receiver.speaker)?.name||pair.receiver.speaker)+'. Повторяется до переключения второй реплики.':'Расположите карточку эффекта между двумя непустыми репликами разных персонажей.';panel.append(hint);
   }else{
   const choose=button(end<0?'Выбрать последнюю реплику':'Завершить после реплики №'+(end+1)+' · Изменить',()=>{close();endpoint(j);});
   panel.append(choose);
   if(item.until)panel.append(button('Отменить привязку завершения',()=>{close();modify(j,{until:undefined});}));}
   for(const [key,title] of [['magicLines','Реплик с эффектом'],['magicSeconds','Лимит, сек. (0 — без лимита)'],['magicSpeed','Скорость, %'],['magicSound','Голос кристалла']]){
    if((end>=0||item.magicId==='resonance-transfer'||item.magicId==='resonance-conflict'&&resonancePair(record.lines,index))&&(key==='magicLines'||key==='magicSeconds')||item.magicId==='resonance-echo'&&['magicLines','magicSound'].includes(key))continue;
    const label=el('label'),input=el('input');label.textContent=title+' ';
    label.style.cssText='display:flex;justify-content:space-between;align-items:center;gap:8px';
    if(key==='magicSound'){input.type='checkbox';input.checked=item.magicSound;input.onchange=()=>modify(j,{[key]:input.checked},false);}
    else{
     input.type='number';[input.min,input.max]=ranges[key];input.step=key==='magicSeconds'?0.1:1;
     input.style.width='74px';input.value=defaults(item)[key];
     input.onchange=()=>{input.value=bound(key,key==='magicSeconds'?Number(input.value):Math.round(input.value));modify(j,{[key]:Number(input.value)},false);};
    }
    label.append(input);panel.append(label);
   }
  }
  current().forEach((item,j)=>{
   const fx=effect(item),cell=el('div'),b=tile(fx,false,()=>options(j));
   cell.style.cssText='position:relative;min-width:0';
   const end=item.until?record.lines.findIndex((line,k)=>k>=index-(r.magicAnchor?1:0)&&line.effectKey===item.until):-1;
   if(paired(item.magicId))b.append(resonancePair(record.lines,index)?' · Две реплики':item.magicId==='resonance-conflict'?' · Две точки на сцене':' · Нужны две реплики');else if(end>=0)b.append('До №'+(end+1)+' вкл.');
   const remove=button('×',()=>{
    if(confirm('удалить эффект?'))update(current().filter((_,k)=>k!==j));
   });
   remove.setAttribute('aria-label','Удалить эффект · '+fx.name);
   remove.style.cssText+=';position:absolute;right:0;top:0;width:28px;min-height:28px;height:28px;font-size:18px;padding:0;color:#ffd4c7;background:#4a2524';
   const direct=button(item.magicId==='resonance-echo'?'Посмотреть исчезновение':'Расположить на сцене',()=>layout.click(j));direct.style.cssText+=';width:100%;margin-top:4px';cell.append(b,remove,direct);list.append(cell);
  });
  box.append(list,button('Добавить эффект',catalog));
 }
 function place(state){
  if(state.echoPreview)return;
  if(state.transfer){placeTransfer(state);return;}
  const {actor,layer,mark,glow,row,root}=state,v=defaults(row);
  const w=actor.art.clientWidth,h=actor.art.clientHeight;
  if(!w||!h)return;
  const ratio=row.stage?w/h:actor.image.naturalWidth/actor.image.naturalHeight||767/2160;
  const iw=Math.min(w,h*ratio),ih=iw/ratio;
  if(root){
   // Put handles above the dialogue in placement mode only.
   const a=actor.art.getBoundingClientRect(),b=root.getBoundingClientRect();
   const sx=root.clientWidth/Math.max(1,b.width),sy=root.clientHeight/Math.max(1,b.height);
   Object.assign(layer.style,{left:(a.left-b.left)*sx+'px',top:(a.top-b.top)*sy+'px',width:a.width*sx+'px',height:a.height*sy+'px',scale:actor.frame.flip?'-1 1':'1 1'});
  }
  state.width=iw/w;state.height=ih/h;
  function point(node,x,y,size){
   node.style.left=(50+(x-50)*iw/w)+'%';node.style.top=(100+(y-100)*ih/h)+'%';
   node.style.width=size*ih/w+'%';
  }
  point(mark,v.magicX,v.magicY,v.magicSize*336/2160);
  mark.style.transform='translate(-50%,-50%) rotate('+v.magicAngle+'deg)';
  mark.firstChild.style.opacity=v.magicAlpha/100;
  point(glow,v.magicGlowX,v.magicGlowY,v.magicGlowSize*.05);
  const pulse=v.magicId==='pulse';
  mark.style.display=pulse?'none':'';
  glow.hidden=!pulse&&!v.magicGlow;
  if(pulse){if(root)glow.firstChild.style.filter='opacity('+v.magicAlpha+'%)';else glow.style.opacity=v.magicAlpha/100;}
  const diameter=v.magicGlowSize*.0005*ih*(root?parseFloat(layer.style.height)/h:1);
  glow.style.setProperty('--glow-diameter',diameter+'px');
 }
 function stop(s,instant=false){
  for(const state of [...(s.effects?.values()||[])])remove(s,state,instant);
 }
 function remove(s,state,instant=false){
  s.effects.delete(state.row);syncLight(s);clearTimeout(state.timer);state.transfer?.stop();state.echoPlayer?.stop();if(state.echoPreview)state.actor.image.style.opacity='1';
  state.actor.image.removeEventListener('load',state.refresh);
  const layer=state.layer;
  if(instant||!state.motion||!layer.animate)layer.remove();
  else layer.animate([{opacity:1},{opacity:0}],{duration:320,fill:'forwards'}).finished.then(()=>layer.remove(),()=>layer.remove());
 }
 // A chosen endpoint may outlive the portrait. Keep the last projected
 // position in scene units instead of removing it with the portrait.
 function release(s,actor,stage){
  if(s.finishing||s.layout||!s.effects)return;
  for(const state of s.effects.values()){
   if(state.actor!==actor||!state.row.until||state.frozen)continue;
   const a=actor.art.getBoundingClientRect(),b=stage.getBoundingClientRect();
   if(!b.width||!b.height)continue;
   actor.image.removeEventListener('load',state.refresh);
   Object.assign(state.layer.style,{left:(a.left-b.left)*100/b.width+'%',top:(a.top-b.top)*100/b.height+'%',
    width:a.width*100/b.width+'%',height:a.height*100/b.height+'%',scale:actor.frame.flip?'-1 1':'1 1'});
   stage.append(state.layer);state.frozen=true;
  }
 }
 function syncLight(s){
  if(!s.effects)return;
  for(const state of s.effects.values()){
   if(state.transfer||state.echoPreview)continue;
   const override=!!s.callLightOverride?.includes(state.row);
   if(state.row.magicId==='pulse'){state.glow.hidden=override;continue;}
   state.glow.hidden=override||state.row.magicGlow===false||[...s.effects.values()].some(other=>other.row.magicId==='pulse'&&other.actor.node===state.actor.node);
  }
 }
 function render(s,line,root,motion,stage){
  if(s.layout?.common)return;
  s.effects??=new Map();s.playedEffects??=new WeakSet();
  for(const state of s.effects.values()){
   const {row,actor}=state;
   // The choice system inserts rows during playback. Resolve the end again
   // against the actual timeline, including any inserted answers.
   const end=state.transfer&&row.resonanceLink?resonanceEnd(s,state):row.until?s.rows.findIndex(r=>r.effectKey===row.until)+1:state.end;
   if(s.index>=end||(!state.frozen&&(actor.exiting||actor.node.hidden||!actor.node.isConnected)))remove(s,state,!!s.layout);
   else if(!state.frozen)place(state);
  }
  for(const row of line?.magicEffects||(line?.magicFx?[line.magicFx]:[])){
   if(!s.playedEffects.has(row))start(s,row,root,motion,stage);
  }
  // When both tiles are active the pulse owns the shared crystal light.
  syncLight(s);
 }
 function start(s,row,root,motion,stage){
  if(row.magicId==='resonance-echo'){startEcho(s,row,root,motion,stage);return;}
  if(paired(row.magicId)||row.magicId==='resonance-focus'){startTransfer(s,row,root,motion,stage);return;}
  const actor=row.stage?{art:stage,node:stage,image:stage,frame:{flip:false,left:55,w:20}}:s.actors.get(row.speaker);
  if(!actor)return;
  s.playedEffects.add(row);
  const v=defaults(row),layer=el('div'),mark=el('div'),sprite=el('div'),glow=el('div');
  layer.className='ae-magic';layer.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:visible';
  layer.setAttribute('aria-hidden','true');
  mark.style.cssText='position:absolute;touch-action:none';
  glow.className='ae-crystal-glow';glow.style.cssText='aspect-ratio:1;--glow-diameter:100%';
  const light=el('i');if(!motion)light.style.animation='none';
  glow.append(light);mark.append(sprite);layer.append(mark,glow);
  if(s.layout?.magic){
   layer.dataset.aeLayout='magic';layer.style.zIndex=10004;
   mark.style.outline='1px dashed #88ffe3';mark.style.cursor='grab';
   glow.dataset.edit='true';glow.dataset.enabled='true';glow.style.minWidth='38px';
   if(actor.frame.flip)glow.style.scale='-1 1';
   root.append(layer);
  }else actor.art.append(layer);
  const state={layer,mark,glow,row,actor,motion,root:s.layout?.magic?root:null,start:s.index,end:s.index+v.magicLines};
  s.effects.set(row,state);
  state.refresh=()=>{place(state);syncLight(s);};actor.image.addEventListener('load',state.refresh);
  place(state);
  if(v.magicId!=='pulse')animate(sprite,effect(row),!!s.layout,motion,v.magicSpeed,row);
  else{
   light.style.animationDuration=(260/v.magicSpeed)+'s';
   if(!s.layout?.magic)glow.style.opacity=v.magicAlpha/100;
  }
  if(motion&&layer.animate)layer.animate([{opacity:0},{opacity:1}],{duration:220});
  if(!s.layout&&!row.until&&v.magicSeconds)state.timer=setTimeout(()=>remove(s,state),1000*v.magicSeconds);
 }
 function controls(s,bar,drag,btn){
  const state=s.effects?.values().next().value;if(!state)return;
  if(state.echoPreview){echoControls(state,bar,btn);return;}
  if(state.transfer){transferControls(state,bar,drag,btn);return;}
  const {mark,glow,row,actor}=state;
  for(const [node,key] of [[mark,'magic'],[glow,'magicGlow']]){
   const x=key+'X',y=key+'Y';
   drag(node,(d,e)=>{
    const rect=actor.art.getBoundingClientRect();
    row[x]=bound(x,d.px+(actor.frame.flip?-1:1)*(e.clientX-d.x)*100/(rect.width*state.width));
    row[y]=bound(y,d.py+(e.clientY-d.y)*100/(rect.height*state.height));place(state);
   },()=>({px:defaults(row)[x],py:defaults(row)[y]}));
  }
  const panel=el('details'),title=el('summary');title.textContent=row.magicId==='pulse'?'Импульс · перетащи точку':'Эффект · перетащи узор и точку';panel.append(title);bar.append(panel);
  Object.assign(bar.style,{maxWidth:'44%',maxHeight:'72%',overflowY:'auto'});
  if(actor.frame.left+actor.frame.w/2<50){bar.style.left='auto';bar.style.right='2%';}
  panel.open=true;panel.style.width='100%';
  title.style.cursor='pointer';
  const inputs={};
  for(const [key,text] of [['magicSize','Размер'],['magicAngle','Угол'],['magicAlpha','Непрозрачность'],['magicGlowSize','Мерцание']]){
   if(row.magicId==='pulse'&&['magicSize','magicAngle'].includes(key))continue;
   const l=el('label'),input=inputs[key]=el('input'),out=el('output');
   input.type='range';[input.min,input.max]=ranges[key];input.value=defaults(row)[key];
   input.oninput=()=>{row[key]=Number(input.value);out.textContent=input.value+(key==='magicAngle'?'°':'%');place(state);};
   out.textContent=input.value+(key==='magicAngle'?'°':'%');l.style.display='flex';l.style.gap='6px';input.style.minWidth='0';input.style.flex='1';l.append(text,input,out);panel.append(l);
  }
  const l=el('label'),check=el('input');check.type='checkbox';check.checked=row.magicGlow!==false;
  check.onchange=()=>{row.magicGlow=check.checked;place(state);};l.append(check,' Активировать кристалл');if(row.magicId!=='pulse')panel.append(l);
  btn('Сбросить эффект',()=>{
   for(const k of ['magicX','magicY','magicGlowX','magicGlowY',...Object.keys(inputs)])delete row[k];
   check.checked=row.magicGlow=true;
   for(const [k,input] of Object.entries(inputs)){input.value=defaults(row)[k];input.oninput();}
   place(state);
  });
 }
 return {syncLight,release,items,settings,card,split,host,linked,bind,compile,fields,picker,controls,render,stop,advance,paired,hasResonance,hasConflict,hasFreeEnergy,hasEcho,resonancePair,resonanceReceiver,emitEcho,portrait:src=>src===alan?'assets/characters/alan/cast-20-clear.webp':''};
})();
