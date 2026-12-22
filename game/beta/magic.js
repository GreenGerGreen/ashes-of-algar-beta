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
  {id:'resonance-conflict',name:'Ошибочный резонанс',ratio:16/9},
  {id:'access-denied',name:'Отказ доступа',ratio:16/9}
 ];
 const ranges={magicX:[-300,400],magicY:[-200,300],magicSize:[10,400],magicAngle:[-180,180],
  magicFont:[30,180],magicSpacing:[80,250],magicIntensity:[0,200],magicAlpha:[0,100],magicSpeed:[10,400],magicSeconds:[0,120],magicLines:[1,200],
  magicGlowX:[-300,400],magicGlowY:[-200,300],magicGlowSize:[10,400],resonancePeriod:[.3,20],resonanceDistortion:[0,200],resonanceFeather:[0,100],accessRadius:[10,300],accessSecondary:[10,150],resonanceSourceX:[-300,400],resonanceSourceY:[-300,400],resonanceTargetX:[-300,400],resonanceTargetY:[-300,400]};
 const bound=(key,n)=>Math.max(ranges[key][0],Math.min(ranges[key][1],n));
 const effect=r=>library.find(e=>e.id===r.magicId)||library[0];
 const validKey=k=>typeof k==='string'&&/^[a-z0-9-]{1,64}$/i.test(k);
 const validColor=(v,fallback)=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v)?v.toLowerCase():fallback;
 // A transfer has independent source/receiver objects. Legacy two-point
 // coordinates migrate losslessly; the pulse rhythm is not a count setting.
 const objectLimit=6,pointClamp=n=>Math.max(2,Math.min(98,n));
 function transferObjects(row,role){
  const source=role==='source',key=source?'resonanceSources':'resonanceTargets',fallback={x:row[source?'magicX':'magicGlowX']??(source?27:73),y:row[source?'magicY':'magicGlowY']??59,anchor:source?'first':'second',localX:row[source?'resonanceSourceX':'resonanceTargetX'],localY:row[source?'resonanceSourceY':'resonanceTargetY']};
  const list=Array.isArray(row[key])&&row[key].length?row[key].slice(0,objectLimit):[fallback];
  return list.map((p,i)=>{
   p=p&&typeof p==='object'?p:{};
   const anchor=['first','second','scene'].includes(p.anchor)?p.anchor:fallback.anchor;
   const obj={x:pointClamp(Number.isFinite(p.x)?p.x:fallback.x),y:pointClamp(Number.isFinite(p.y)?p.y:fallback.y),anchor};
   if(anchor!=='scene'&&Number.isFinite(p.localX)&&Number.isFinite(p.localY)){obj.localX=Math.max(-300,Math.min(400,p.localX));obj.localY=Math.max(-300,Math.min(400,p.localY));}
   return obj;
  });
 }
 function resizeObjects(row,role,count){
  const list=transferObjects(row,role),n=Math.max(1,Math.min(objectLimit,Math.round(Number(count)||1))),first=list[0];
  while(list.length<n){const i=list.length;list.push({x:pointClamp(first.x+(role==='source'?-1:1)*((i%2)?6:12)),y:pointClamp(first.y+(i%2?-1:1)*Math.ceil(i/2)*10),anchor:first.anchor});}
  return list.slice(0,n);
 }
 function settings(r){
  const out={magicId:effect(r).id,magicGlow:r.magicGlow!==false,magicSound:r.magicSound!==false};
  if(out.magicId==='text'){out.projectionText=typeof r.projectionText==='string'?r.projectionText.slice(0,1000):'Список допуска';out.projectionRunes=r.projectionRunes!==false;out.projectionVertical=r.projectionVertical===true;}
  if(validKey(r.until))out.until=r.until;
  for(const key of Object.keys(ranges))if(Number.isFinite(r[key]))out[key]=bound(key,r[key]);
  out.magicLines=Math.round(out.magicLines??(r.pose===alan?2:1));
  if(out.magicId==='resonance-conflict'){out.resonanceDouble=r.resonanceDouble===true;out.resonanceColor=validColor(r.resonanceColor,'#ed5579');out.resonanceColor2=validColor(r.resonanceColor2,'#ac78f2');out.resonanceMode=r.resonanceMode==='pulse'?'pulse':'continuous';out.resonancePeriod=bound('resonancePeriod',Number.isFinite(r.resonancePeriod)?r.resonancePeriod:2);out.resonanceDistortion=bound('resonanceDistortion',Number.isFinite(r.resonanceDistortion)?r.resonanceDistortion:100);out.resonanceFeather=bound('resonanceFeather',Number.isFinite(r.resonanceFeather)?r.resonanceFeather:85);}
  if(out.magicId==='resonance-transfer'){out.resonanceSources=transferObjects(r,'source');out.resonanceTargets=transferObjects(r,'target');}
  if(out.magicId==='access-denied'){out.accessColor=validColor(r.accessColor,'#ff4c54');out.accessFollow=r.accessFollow===true;out.accessRadius=bound('accessRadius',Number.isFinite(r.accessRadius)?r.accessRadius:100);out.accessSecondary=bound('accessSecondary',Number.isFinite(r.accessSecondary)?r.accessSecondary:75);out.magicSound=r.magicSound===true;out.magicLines=1;delete out.until;delete out.magicSeconds;}
  return out;
 }
 function items(r){
  if(!Array.isArray(r.effects))return r.magicId==='resonance-echo'?[]:[settings(r)];
  return r.effects.filter(x=>x&&library.some(f=>f.id===x.magicId)).slice(0,library.length).map(settings);
 }
 const paired=id=>['resonance-transfer','resonance-conflict'].includes(id);
 const pairable=item=>item?.magicId==='resonance-transfer'||item?.magicId==='resonance-conflict'&&item.resonanceDouble===true;
 const twoPoints=pairable;
 const hasResonance=r=>!!r?.magicOnly&&items(r).some(x=>x.magicId==='resonance-transfer');
 const hasConflict=r=>!!r?.magicOnly&&items(r).some(x=>x.magicId==='resonance-conflict');
 const sceneEffect=id=>paired(id)||id==='resonance-focus'||id==='access-denied';
 const hasFreeEnergy=r=>!!r?.magicOnly&&items(r).some(x=>['resonance-focus','resonance-conflict','access-denied'].includes(x.magicId));
 
 const speech=r=>!!r?.speaker&&!r.magicOnly&&!['choices','frame'].includes(r.rowType)&&!!r.text?.trim();
 function resonancePair(rows,i){const source=rows[i-1],receiver=rows[i+1];return speech(source)&&speech(receiver)&&source.speaker!==receiver.speaker?{source,receiver}:null;}
 function fields(r){
  const legacy=!r.rowType&&!r.thought&&!r.magicOff&&r.speaker==='alan'&&r.pose===alan;
  if(!legacy&&r.rowType!=='magic')return {...(r.magicOff?{magicOff:true}:{}),...(validKey(r.effectKey)?{effectKey:r.effectKey}:{})};
  if(!r.magicOnly)return r.magicId==='resonance-echo'?{magicOff:true}:{rowType:'magic',...settings(r)};
  return {rowType:'magic',magicOnly:true,magicAnchor:r.magicAnchor==='previous'||hasResonance(r)?'previous':'',speaker:'',text:'',effects:items(r)};
 }
 // Editors store separate cards. Only the player resolves links, after ordering.
 function card(r,pin){
  return {...fields({...r,rowType:'magic',magicOnly:true,magicAnchor:pin?'previous':''}),
    ...(r.nativeSlot!=null?{nativeSlot:r.nativeSlot}:{})};
 }
 function split(rows){
  return rows.flatMap(r=>{
   if(r.magicOnly){const effects=items(r);if((r.magicId==='resonance-echo'||r.effects?.some(x=>x?.magicId==='resonance-echo'))&&!effects.length)return [];return [{...r,effects,magicAnchor:hasResonance(r)?'previous':r.magicAnchor||''}];}
   if(r.magicId==='resonance-echo'&&r.rowType==='magic'){const clean={...r,magicOff:true};delete clean.magicId;delete clean.rowType;return clean.text?.trim()?[clean]:[];}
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
  return rows[i]?.magicOnly&&(rows[i].magicAnchor==='previous'||hasResonance(rows[i]))?host(rows,i):null;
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
    if(!pairable(item))return [bind(item,owner)];
    if(!pair||!prev||prev.speaker!==pair.source.speaker)return item.magicId==='resonance-conflict'?[bind(item,owner)]:[];
    const id='resonance-'+i;arrivals.set(i+1,id);
    const fx={...bind(item,pair.source),resonanceLink:id,receiverSpeaker:pair.receiver.speaker,magicLines:2,magicSeconds:0};
    delete fx.until;return [fx];
   });
   if(!effects.length)continue;
   const chain=!!(next?.rowType==='call'&&next.callAnchor);
   for(const fx of effects){
    if(fx.resonanceLink)continue;
    const target=fx.until&&rows.findIndex(line=>line.effectKey===fx.until);
    if(!(target>=i-(owner?1:0)))delete fx.until;
    if(chain)fx.magicLines=Math.max(2,fx.magicLines);
   }
   const group={magicEffects:effects,magicAudio:effects.some(e=>e.magicSound),magicChain:chain};
   if(owner&&prev)Object.assign(prev,group);
   else if(!r.magicAnchor)out.push({...group,text:'',speaker:'',stageEffect:true,nativeSlot:r.nativeSlot});
  }
  return out;
 }
 function resonanceReceiver(s,row){
  if(s.layout?.resonanceReceiver)return s.layout.resonanceReceiver;
  const fx=row?.magicEffects?.find(x=>pairable(x)&&x.resonanceLink);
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
  if(sceneEffect(r.magicId))return {magicX:twoPoints(r)?27:50,magicY:59,magicGlowX:73,magicGlowY:59,magicSize:100,magicAngle:0,magicGlowSize:100,magicIntensity:100,magicAlpha:100,magicSeconds:0,magicSpeed:100,...settings(r)};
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
 // A received wave contracts toward the crystal, then lights its core.
 function transferWaveState(age,receiver){
  const duration=receiver?.70:.86;
  if(age<0||age>duration)return null;
  const q=age/duration,flow=receiver?1-q:q;
  const fade=receiver?ease(age/.11)*(1-ease((age-.56)/.14)):ease(age/.11)*(1-ease((age-.12)/.74));
  return {q,flow,radius:9+flow*100,fade};
 }
 function receptionGlow(age){return ease((age-.54)/.065)*(1-ease((age-.605)/.155));}
 function paintTransfer(ctx,w,h,row,time){
  const v=defaults(row),s=h/562.5,point=p=>({x:w*pointClamp(p.x)/100,y:h*pointClamp(p.y)/100}),sources=(row.resolvedSources||v.resonanceSources).map(point),targets=(row.resolvedTargets||v.resonanceTargets).map(point);
  const nearest=(p,list)=>list.reduce((best,q)=>Math.hypot(q.x-p.x,q.y-p.y)<Math.hypot(best.x-p.x,best.y-p.y)?q:best,list[0]);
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
  function wave(p,age,amp,receiver,target){
   const waveState=transferWaveState(age,receiver);if(!waveState)return;
   const {q,flow,fade}=waveState,radius=waveState.radius*s*size;
   if(radius<=0||fade<=.001||strength<=0)return;
   const heading=Math.atan2(target.y-p.y,target.x-p.x);
   const ux=Math.cos(heading),uy=Math.sin(heading),power=Math.min(1,fade*amp*strength);
   // Coherent irregular crests: angular ridges move with the expanding wave,
   // rather than being randomized each frame. Gaps dissolve and reform.
   const seed=amp*13+(receiver?2.7:0);
   const hash=n=>{const x=Math.sin(n*127.1+seed*311.7)*43758.5453;return x-Math.floor(x);};
   function noise(x){const i=Math.floor(x),u=x-i;return (hash(i)*(1-u)+hash(i+1)*u)*2-1;}
   function contour(local,rad,offset){
    const t=local+offset,angle=heading+t;
    const phase=receiver?-.86*flow:age;
    const texture=1+.065*Math.sin(t*3.2-phase*4.6)+.035*noise(t*6+phase*2.6)+.016*noise(t*19-phase*3);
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
   const drift=.08*Math.sin(age*5+seed),crest=Math.max(.25,(1.6-flow*.72)*s);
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
   // The source sends the rhythm outward; receivers draw each crest inward and glow on arrival.
   const delay=resonanceDelay*Math.max(.42,1-i*.11),gain=Math.min(1,.42+i*.14);
   source+=amp*resonanceEnvelope(time-at);
   receiver+=amp*gain*receptionGlow(time-at-delay);
   for(const p of sources)wave(p,time-at,amp,false,nearest(p,targets));for(const p of targets)wave(p,time-at-delay,amp*gain,true,nearest(p,sources));
  });
  const ack=resonanceEnvelope(time-2.02)*.66;
  for(const p of sources){halo(p,Math.max(4,52*s*spread),source,false);halo(p,Math.max(4,44*s*spread),ack,false);}
  for(const p of targets){halo(p,Math.max(4,59*s*spread),receiver,true);halo(p,Math.max(4,49*s*spread),ack,true);}
  ctx.restore();
 }
 // Inward motes and irregular local resonance faults. No rings in concentration.
 function faultEnvelope(v,seconds){if(v.resonanceMode!=='pulse')return 1;const period=v.resonancePeriod||2,phase=((seconds%period)+period)%period,width=Math.min(1.05,period*.67);return ease(phase/Math.min(.075,width*.2))*(1-ease((phase-width*.30)/(width*.70)));}
 function paintEnergy(ctx,w,h,row,time,seconds=time){
  const v=defaults(row),s=h/562.5,cl=x=>Math.max(2,Math.min(98,x)),focus=v.magicId==='resonance-focus',dual=!focus&&v.resonanceDouble===true;
  const a={x:w*cl(v.magicX)/100,y:h*cl(v.magicY)/100},b={x:w*cl(v.magicGlowX)/100,y:h*cl(v.magicGlowY)/100},strength=v.magicAlpha/100*Math.min(2,v.magicIntensity/100)*(focus?1:faultEnvelope(v,seconds)),size=v.magicSize/100,spread=v.magicGlowSize/100;
  const t=(time%2.5)/2.5,dx=b.x-a.x,dy=b.y-a.y,len=Math.max(1,Math.hypot(dx,dy)),heading=Math.atan2(dy,dx);
  const mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
  const hash=n=>{const x=Math.sin(n*127.1+37.3)*43758.5453;return x-Math.floor(x);};
  const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),rgba=(col,alpha,white=0)=>'rgba('+col.map(c=>Math.round(c+(255-c)*white)).join(',')+','+alpha+')';
  const green=rgb('#45edb5'),blue=rgb('#45bde8'),first=rgb(v.resonanceColor||'#ed5579'),second=rgb(v.resonanceColor2||'#ac78f2');
  ctx.clearRect(0,0,w,h);ctx.save();ctx.globalCompositeOperation='lighter';
  function halo(p,r,power,col){
   if(r<=0||power<=0)return;const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
   g.addColorStop(0,rgba(col,.96,.84));g.addColorStop(.10,rgba(col,.88,.4));g.addColorStop(.34,rgba(col,.32));g.addColorStop(.62,rgba(col,.09));g.addColorStop(1,rgba(col,0));
   ctx.globalAlpha=Math.min(1,power*strength);ctx.fillStyle=g;ctx.fillRect(p.x-r,p.y-r,2*r,2*r);
  }
  function mote(p,r,power,col){
   if(power<=0||r<=0)return;
   ctx.globalAlpha=Math.min(1,power*strength);ctx.fillStyle=rgba(col,1,.45);ctx.shadowColor=rgba(col,.9);ctx.shadowBlur=5*s;
   ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  }
  if(focus){
   const R=Math.min(176*s*size,Math.max(w,h)*.42),flash=ease((t-.72)/.12)*(1-ease((t-.84)/.16));
   const point=(i,q)=>{const angle=hash(i+220)*Math.PI*2+(i%4===0?.12:.65+hash(i+43)*1.3)*(q*q)*(i%3===0?-1:1),r=R*(.38+.62*hash(i+44))*Math.pow(1-q,1.34);return {x:a.x+Math.cos(angle)*r,y:a.y+Math.sin(angle)*r*(.72+.28*hash(i+6))};};
   for(let i=0;i<64;i++){
    const q=(t*(1+(i%4===0?2:i%3===0?1:0))+hash(i+8))%1,p=point(i,q);
    const alpha=ease(q/.13)*(1-ease((q-.92)/.08))*(.2+.8*hash(i+55))*(.78+.22*Math.sin(q*24+i)),r=Math.max(.24,(.32+Math.pow(hash(i+78),2)*1.9)*s*(.65+.35*size)),col=i%4?green:blue;
    if(i%5===0&&q>.12){const tail=point(i,Math.max(0,q-.035));const g=ctx.createLinearGradient(tail.x,tail.y,p.x,p.y);g.addColorStop(0,rgba(col,0));g.addColorStop(1,rgba(col,.75,.32));ctx.globalAlpha=Math.min(1,alpha*strength*.62);ctx.strokeStyle=g;ctx.lineWidth=Math.max(.35,r*.9);ctx.beginPath();ctx.moveTo(tail.x,tail.y);ctx.lineTo(p.x,p.y);ctx.stroke();}
    mote(p,r,alpha,col);if(i%13===0)halo(p,r*4,alpha*.30,col);
   }
   halo(a,Math.max(4,51*s*spread),.18+.23*t+flash*.55,green);halo(a,Math.max(2,17*s*spread),.34+.12*Math.sin(t*6.28)+flash*.52,blue);
   for(let i=0;i<8;i++){const angle=i*2.399+t*Math.PI*2,rad=(3+hash(i+3)*5)*s*spread;const p={x:a.x+Math.cos(angle)*rad,y:a.y+Math.sin(angle)*rad};mote(p,Math.max(.35,s*(.55+hash(i+2))),(.20+.35*flash)*(.5+.5*Math.sin(t*12+i)),i%2?green:blue);}
  }else if(strength>.001){
   // Visible interference, independent of browser support for image refraction.
   function fault(p,col,seed){
    const phi=2*Math.PI*t,energy=.55+.23*Math.sin(phi*4+seed)+.16*Math.sin(phi*7-seed),surge=Math.pow(Math.max(0,Math.sin(phi*3+seed)*Math.sin(phi*5+seed*.4)),2);
    const unit=Math.max(.2,s*size),shift=(3+6*surge)*unit,core={x:p.x+shift*(.65*Math.sin(phi*17+seed)+.35*Math.sin(phi*3+seed)),y:p.y+shift*Math.cos(phi*13+seed)*.72};
    halo(p,Math.max(4,64*s*spread),.25+.26*energy+.26*surge,col);
    halo({x:p.x-(core.x-p.x)*.8,y:p.y-(core.y-p.y)*.8},Math.max(3,19*unit),.22+.33*energy,col);
    halo(core,Math.max(3,16*s*spread),.48+.38*surge,col);
    // Offset optical fringes look like light splitting in a vibrating lens.
    for(let i=0;i<5;i++){
     const n=seed+i*17,angle=hash(n+8)*Math.PI*2+.18*Math.sin(phi*3+i),ux=Math.cos(angle),uy=Math.sin(angle),nx=-uy,ny=ux;
     const dist=(11+hash(n+33)*28)*unit,L=(24+hash(n+45)*37)*unit,width=(1.5+hash(n+19)*4)*unit;
     const drift=shift*Math.sin(phi*11+i*2),o={x:p.x+ux*dist+nx*drift,y:p.y+uy*dist+ny*drift};
     const g=ctx.createLinearGradient(o.x-nx*L*.5,o.y-ny*L*.5,o.x+nx*L*.5,o.y+ny*L*.5);
     g.addColorStop(0,rgba(col,0));g.addColorStop(.24,rgba(col,.28));g.addColorStop(.53,rgba(col,.85,.38));g.addColorStop(.78,rgba(col,.30));g.addColorStop(1,rgba(col,0));
     const N=23,points=[],edge=[];
     for(let j=0;j<=N;j++){
      const u=j/N,along=(u-.5)*L,bend=(Math.sin(u*8+phi*5+i)*.20+Math.sin(u*17-phi*7+i)*.10)*L;
      const x=o.x+nx*along+ux*bend,y=o.y+ny*along+uy*bend,w=width*Math.pow(Math.sin(Math.PI*u),.8);
      points.push([x,y]);edge.push([x+ux*w,y+uy*w]);
     }
     ctx.globalAlpha=Math.min(1,strength*(.33+.36*energy+.24*surge));ctx.fillStyle=g;ctx.shadowColor=rgba(col,.7);ctx.shadowBlur=6*s;
     ctx.beginPath();points.forEach((v,j)=>j?ctx.lineTo(...v):ctx.moveTo(...v));for(let j=N;j>=0;j--)ctx.lineTo(...edge[j]);ctx.closePath();ctx.fill();ctx.shadowBlur=0;
     ctx.globalAlpha=Math.min(1,strength*(.42+.35*energy));ctx.strokeStyle=g;ctx.lineWidth=Math.max(.6,1.15*s);ctx.beginPath();
     for(let j=1;j<=N;j++){if((j+i)%7===0)continue;ctx.moveTo(...points[j-1]);ctx.lineTo(...points[j]);}ctx.stroke();
    }
    return energy*.65+surge*.35;
   }
   const x=fault(a,first,13);
   if(dual){const y=fault(b,second,69),reach=236*s*size,overlap=ease((reach-len)/Math.max(1,reach*.45));const contact=Math.min(x,y)*overlap;
    if(contact>.02)halo(mid,Math.max(3,34*s*spread),contact*.48,first.map((n,i)=>Math.round((n+second[i])/2)));
   }
  }
  ctx.restore();
 }
 const refractionManagers=new WeakMap();
 function refractionField(entries,rect){
  const sources=[];
  for(const entry of entries){
   const v=defaults(entry.row),r=entry.rect;if(!r.width||!r.height)continue;
   const amp=v.magicAlpha/100*Math.min(2,v.magicIntensity/100)*(v.resonanceDistortion/100)*faultEnvelope(v,entry.seconds);
   if(amp<.002)continue;
   const cl=x=>Math.max(2,Math.min(98,x)),toPoint=(x,y)=>({x:(r.left+r.width*cl(x)/100-rect.left)/rect.width,y:(r.top+r.height*cl(y)/100-rect.top)/rect.height});
   const radius=Math.max(4,Math.min(r.height*.46,133*r.height/563*v.magicSize/100)),rx=radius/rect.width,ry=radius/rect.height;
   const a=toPoint(v.magicX,v.magicY),b=toPoint(v.magicGlowX,v.magicGlowY),phase=entry.time*Math.PI*2/2.5;
   const softness=v.resonanceFeather/100;
   sources.push({...a,rx,ry,amp,phase,softness,seed:1.9});
   if(v.resonanceDouble){
    sources.push({...b,rx,ry,amp,phase,softness,seed:4.7});
    const distance=Math.hypot((a.x-b.x)*rect.width,(a.y-b.y)*rect.height),overlap=ease(1-distance/(radius*2));
    if(overlap>.01)sources.push({x:(a.x+b.x)/2,y:(a.y+b.y)/2,rx:rx*.62,ry:ry*.80,amp:amp*overlap*.85,phase,softness,seed:8.1});
   }
  }
  return sources;
 }
 // Render a feathered optical patch using real pixels. No SVG filters, URL maps,
 // background-image clones, or full-screen shakes. The visible background stays intact.
 function warpRefraction(base,out,W,H,sources,workspace){
  const count=W*H,dx=workspace.dx,dy=workspace.dy,mask=workspace.mask;dx.fill(0);dy.fill(0);mask.fill(0);out.fill(0);
  let minX=W,minY=H,maxX=-1,maxY=-1;
  for(const p of sources){
   const x0=Math.max(0,Math.floor((p.x-p.rx)*W)),x1=Math.min(W-1,Math.ceil((p.x+p.rx)*W));
   const y0=Math.max(0,Math.floor((p.y-p.ry)*H)),y1=Math.min(H-1,Math.ceil((p.y+p.ry)*H));
   if(x1<x0||y1<y0)continue;
   minX=Math.min(minX,x0);maxX=Math.max(maxX,x1);minY=Math.min(minY,y0);maxY=Math.max(maxY,y1);
   const phi=p.phase,seed=p.seed,gain=(H/360)*Math.min(2.5,p.amp)*(15+8*Math.sin(phi*5+seed)**2),vib=Math.sin(phi*17+seed)*.35;
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const u=((x+.5)/W-p.x)/p.rx,w=((y+.5)/H-p.y)/p.ry,d=u*u+w*w;if(d>=1)continue;
    const fall=ease((1-Math.sqrt(d))/(.10+.90*(p.softness??.85))),feather=fall*(.62+.38*(1-d)),i=y*W+x;
    dx[i]+=gain*feather*(Math.sin(w*10+u*5-phi*9+seed)*.67+Math.sin(u*16-w*7+phi*13)*.25+vib);
    dy[i]+=gain*feather*(Math.sin(u*9-w*4+phi*8+seed)*.60+Math.cos(w*15+u*6-phi*11)*.30+Math.cos(phi*13+seed)*.20);
    mask[i]=Math.max(mask[i],Math.min(1,p.amp*2)*fall);
   }
  }
  for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
   const i=y*W+x;if(mask[i]<.002)continue;
   const X=Math.max(0,Math.min(W-1,x+dx[i])),Y=Math.max(0,Math.min(H-1,y+dy[i])),ix=Math.floor(X),iy=Math.floor(Y),jx=Math.min(W-1,ix+1),jy=Math.min(H-1,iy+1),fx=X-ix,fy=Y-iy;
   const A=(iy*W+ix)*4,B=(iy*W+jx)*4,C=(jy*W+ix)*4,D=(jy*W+jx)*4,o=i*4;
   for(let c=0;c<3;c++)out[o+c]=(base[A+c]*(1-fx)+base[B+c]*fx)*(1-fy)+(base[C+c]*(1-fx)+base[D+c]*fx)*fy;
   out[o+3]=((base[A+3]*(1-fx)+base[B+3]*fx)*(1-fy)+(base[C+3]*(1-fx)+base[D+3]*fx)*fy)*mask[i];
  }
 }
 function acquireRefraction(stage,host){
  if(!stage?.isConnected||!host?.isConnected)return null;
  let manager=refractionManagers.get(stage);
  if(!manager){
   const root=stage.closest('#prologue'),world=root?.querySelector('#p-world');if(!root||!world)return null;
   const canvas=el('canvas'),source=el('canvas'),scratch=el('canvas');canvas.setAttribute('aria-hidden','true');canvas.dataset.aeRefraction='';canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:10006';stage.append(canvas);
   const ctx=canvas.getContext('2d'),src=source.getContext('2d',{willReadFrequently:true});if(!ctx||!src)return null;
   const fields=new Map();let pixels,workspace;
   function ordered(node){return [...node.children].map((n,i)=>({n,i,z:Number(getComputedStyle(n).zIndex)||0})).sort((a,b)=>a.z-b.z||a.i-b.i).map(x=>x.n);}
   function paintScene(rect,W,H){
    src.clearRect(0,0,W,H);const sx=W/rect.width,sy=H/rect.height;
    // Composite the real scene layers, respecting portrait stacking, opacity,
    // transforms, fitted artwork and dialogue masks. Never sample the UI.
    function draw(node,opacity=1,flip=false,filter='none'){
     if(node===canvas||node.hasAttribute('data-ae-refraction')||node.hidden||node.matches('button,input,select,textarea,svg,[data-ae-layout]:not(.ae-magic),#p-dialogue'))return;
     const cs=getComputedStyle(node);if(cs.display==='none'||cs.visibility==='hidden')return;
     opacity*=Number(cs.opacity)||0;if(opacity<.003)return;
     const matrix=cs.transform.match(/^matrix\(([^,]+)/),scale=String(cs.scale||'').split(' ')[0];
     flip=flip!==((matrix&&Number(matrix[1])<0)||Number(scale)<0);
     if(cs.filter&&cs.filter!=='none')filter=filter==='none'?cs.filter:filter+' '+cs.filter;
     const tag=node.tagName.toLowerCase(),r=node.getBoundingClientRect(),x=(r.left-rect.left)*sx,y=(r.top-rect.top)*sy,w=r.width*sx,h=r.height*sy;
     if(w<=0||h<=0)return;
     if(tag==='img'||tag==='canvas'){
      const iw=tag==='img'?node.naturalWidth:node.width,ih=tag==='img'?node.naturalHeight:node.height;if(!iw||!ih||tag==='img'&&!node.complete)return;
      let ox=0,oy=0,dw=w,dh=h;
      const fit=cs.objectFit,position=cs.objectPosition||'50% 50%';
      if(tag==='img'&&(fit==='cover'||fit==='contain')){
       const f=fit==='cover'?Math.max(w/iw,h/ih):Math.min(w/iw,h/ih);dw=iw*f;dh=ih*f;
       const pos=position.split(' '),pct=q=>q?.endsWith('%')?parseFloat(q)/100:q==='bottom'||q==='right'?1:q==='top'||q==='left'?0:.5;
       ox=(w-dw)*pct(pos[0]);oy=(h-dh)*pct(pos[1]);
      }
      const mask=cs.maskImage&&cs.maskImage!=='none'?cs.maskImage:cs.webkitMaskImage;
      src.save();src.globalAlpha=opacity;src.beginPath();src.rect(x,y,w,h);src.clip();src.translate(x+(flip?w:0),y);if(flip)src.scale(-1,1);
      try{
       if(mask&&mask!=='none'&&(/linear-gradient|radial-gradient/.test(mask))){
        scratch.width=Math.max(1,Math.min(W,Math.ceil(w)));scratch.height=Math.max(1,Math.min(H,Math.ceil(h)));
        const t=scratch.getContext('2d'),tw=scratch.width,th=scratch.height,kx=tw/w,ky=th/h;
        if('filter'in t)t.filter=filter;t.drawImage(node,ox*kx,oy*ky,dw*kx,dh*ky);if('filter'in t)t.filter='none';
        let g;
        if(mask.startsWith('radial')){
         const q=mask.match(/circle\s+([\d.]+)px\s+at\s+([\d.]+)px\s+([\d.]+)px/),px=q?Number(q[2])/(node.clientWidth||r.width)*tw:tw*.5,py=q?Number(q[3])/(node.clientHeight||r.height)*th:th*.28,rad=q?Number(q[1])/(node.clientWidth||r.width)*tw:Math.min(tw,th)*.5;
         const stops=[...mask.matchAll(/([\d.]+)%/g)].map(a=>Number(a[1])/100);g=t.createRadialGradient(px,py,0,px,py,Math.max(1,rad));g.addColorStop(0,'rgba(0,0,0,.82)');g.addColorStop(Math.max(0,Math.min(.99,stops.at(-2)??.6)),'rgba(0,0,0,.82)');g.addColorStop(1,'transparent');
        }else{
         const left=/to right|90deg/.test(mask),stops=[...mask.matchAll(/([\d.]+)%/g)].map(a=>Number(a[1])/100);
         g=t.createLinearGradient(left?0:tw,0,left?tw:0,0);g.addColorStop(Math.max(0,Math.min(.49,stops[0]??0)),'transparent');g.addColorStop(.5,'#000');g.addColorStop(1,'#000');
        }
        t.globalCompositeOperation='destination-in';t.fillStyle=g;t.fillRect(0,0,tw,th);src.drawImage(scratch,0,0,w,h);
       }else{if('filter'in src)src.filter=filter;src.drawImage(node,ox,oy,dw,dh);}
      }catch{}finally{src.restore();}
      return;
     }
     if(node.id==='p-vignette'){
      src.save();src.translate(x+w*.5,y+h*.45);src.scale(w*.70,h*.78);const g=src.createRadialGradient(0,0,.48,0,0,1);g.addColorStop(0,'transparent');g.addColorStop(1,'rgba(16,7,4,.22)');src.globalAlpha=opacity;src.fillStyle=g;src.fillRect(-1,-1,2,2);src.restore();return;
     }
     for(const child of ordered(node))draw(child,opacity,flip,filter);
    }
    draw(world);draw(stage);
   }
   manager={fields,last:-Infinity,refresh(force=false){
    const stamp=performance.now();if(!force&&stamp-this.last<33)return;this.last=stamp;
    const rect=stage.getBoundingClientRect();if(!rect.width||!rect.height)return;
    const entries=[...fields.values()].map(e=>({...e,rect:e.host.getBoundingClientRect()})),sources=refractionField(entries,rect);
    if(!sources.length){canvas.style.visibility='hidden';return;}
    const H=Math.max(540,Math.min(810,Math.round(rect.height))),W=Math.max(320,Math.min(1440,Math.round(H*rect.width/rect.height)));
    if(canvas.width!==W||canvas.height!==H||!pixels){canvas.width=source.width=W;canvas.height=source.height=H;pixels=ctx.createImageData(W,H);workspace={dx:new Float32Array(W*H),dy:new Float32Array(W*H),mask:new Float32Array(W*H)};}
    let base;try{paintScene(rect,W,H);base=src.getImageData(0,0,W,H).data;}catch{canvas.style.visibility='hidden';return;}
    warpRefraction(base,pixels.data,W,H,sources,workspace);ctx.putImageData(pixels,0,0);canvas.style.visibility='visible';
   },close(){canvas.remove();refractionManagers.delete(stage);}};refractionManagers.set(stage,manager);
  }
  const key={};return {update(row,time,seconds,force=false){manager.fields.set(key,{host,row,time,seconds});manager.refresh(force);},stop(){manager.fields.delete(key);if(!manager.fields.size)manager.close();else manager.refresh(true);}};
 }
 // A flash rises abruptly; its light cools over twice the attack time.
 // A softer, longer-lived afterglow and independent embers finish the sequence.
 // The door's close-art crystal and halo: same two gradients, ellipse,
 // opacity keyframes and global CSS ease-out (0,0,.58,1) over 900 ms.
 const accessDuration=.9;
 const doorCrystalFrames=[[0,0],[.12,.8],[.42,.32],[1,0]],doorHaloFrames=[[0,0],[.15,.85],[1,0]];
 function doorEaseOut(t){
  t=transferClamp(t);let lo=0,hi=1;
  for(let i=0;i<16;i++){const u=(lo+hi)/2,x=3*(1-u)*u*u*.58+u*u*u;if(x<t)lo=u;else hi=u;}
  const u=(lo+hi)/2;return 3*(1-u)*u*u+u*u*u;
 }
 function doorOpacity(frames,time){
  if(time<=0||time>=accessDuration)return 0;
  const t=doorEaseOut(time/accessDuration);
  for(let i=1;i<frames.length;i++){const [end,b]=frames[i],[start,a]=frames[i-1];if(t<=end)return a+(b-a)*(t-start)/(end-start);}
  return 0;
 }
 function paintAccess(ctx,w,h,row,time){
  const v=defaults(row),x=w*Math.max(2,Math.min(98,v.magicX))/100,y=h*Math.max(2,Math.min(98,v.magicY))/100;
  const scale=v.magicSize/100,alpha=v.magicAlpha/100*Math.min(2,v.magicIntensity/100),rgb=[1,3,5].map(i=>parseInt(v.accessColor.slice(i,i+2),16)),native=v.accessColor==='#ff4c54'||v.accessColor==='#ed4e67';
  const rgba=(c,a)=>'rgba('+c.join(',')+','+a+')',tint=(white=0,dark=1)=>rgb.map(c=>Math.round((c+(255-c)*white)*dark));
  const center=native?[255,228,213]:tint(.80),middle=native?[255,76,84]:rgb,edge=native?[183,0,42]:tint(0,.70),halo=native?[245,50,77]:tint(0,.95);
  ctx.clearRect(0,0,w,h);ctx.save();
  // Normal scene overlay, not an exploding additive particle effect.
  function oval(rx,ry,opacity,stops,cy=0,clip=false){
   if(opacity<.001||rx<=0||ry<=0)return;ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
   if(clip){ctx.beginPath();ctx.ellipse(0,0,.94,.98,0,0,Math.PI*2);ctx.clip();}
   const g=ctx.createRadialGradient(0,cy,0,0,cy,1);for(const [at,color] of stops)g.addColorStop(at,color);
   ctx.globalAlpha=Math.min(1,opacity*alpha);ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  const hw=w*.04*scale*v.magicGlowSize/100;
  oval(hw,hw,doorOpacity(doorHaloFrames,time),[[0,rgba(halo,.51)],[.65,rgba(halo,0)],[1,rgba(halo,0)]]);
  oval(w*.021*scale,w*.0325*scale,doorOpacity(doorCrystalFrames,time),[[0,rgba(center,.729)],[.32,rgba(middle,.69)],[.72,rgba(edge,.314)],[1,rgba(edge,0)]],-.14,true);
  ctx.restore();
 }
 function transferCanvas(host,row,loop,motion,resolveRow=()=>row,stage=null){
  const canvas=el('canvas');canvas.width=1000;canvas.height=563;canvas.style.cssText='display:block;width:100%;height:100%;pointer-events:none';host.append(canvas);
  const ctx=canvas.getContext('2d');if(!ctx)return {refresh(){},restart(){},stop(){}};
  const refraction=row.magicId==='resonance-conflict'&&motion?acquireRefraction(stage,host):null,access=row.magicId==='access-denied';
  let raf=0,stopped=false,previous=null,elapsed=0,seconds=motion?0:.22,now=motion?0:access?.08:1.34;
  const durationFor=r=>access?accessDuration:2.5;
  function draw(force=false){const r=canvas.getBoundingClientRect(),ratio=r.width/r.height;if(ratio>0){const width=Math.max(320,Math.min(1920,Math.round(563*ratio)));if(canvas.width!==width)canvas.width=width;}const resolved=resolveRow();if(['resonance-focus','resonance-conflict'].includes(resolved.magicId))paintEnergy(ctx,canvas.width,canvas.height,resolved,now,seconds);else if(access)paintAccess(ctx,canvas.width,canvas.height,resolved,now);else paintTransfer(ctx,canvas.width,canvas.height,resolved,now);refraction?.update(resolved,now,seconds,force);}
  function tick(timestamp){raf=0;if(stopped||!canvas.isConnected)return;if(previous===null)previous=timestamp;const dt=Math.min(.1,Math.max(0,(timestamp-previous)/1000));seconds+=dt;elapsed+=dt*(defaults(row).magicSpeed/100);previous=timestamp;const duration=durationFor(resolveRow());now=loop&&duration>0?elapsed%duration:Math.min(duration,elapsed);draw();if(duration>0&&(loop||elapsed<duration))raf=requestAnimationFrame(tick);}
  function restart(){if(stopped)return;cancelAnimationFrame(raf);raf=0;previous=null;elapsed=0;seconds=motion?0:.08;now=motion?0:access?.08:.35;draw(true);if(motion&&durationFor(resolveRow())>0)raf=requestAnimationFrame(tick);}
  if(motion)raf=requestAnimationFrame(tick);else draw();
  return {refresh:()=>draw(true),restart,stop(){stopped=true;cancelAnimationFrame(raf);refraction?.stop();}};
 }
 // Optional portrait-local anchors follow listener/active animation.
 function transferActor(state,target){return state.session.actors?.get(target?state.row.receiverSpeaker:state.row.speaker);}
 function transferPointValues(state,target){
  const v=defaults(state.row),prefix=target?'resonanceTarget':'resonanceSource',x=target?'magicGlowX':'magicX',y=target?'magicGlowY':'magicY';
  if(state.row.magicId==='access-denied'&&!v.accessFollow)return {x:v[x],y:v[y]};
  const actor=transferActor(state,target),art=actor?.art?.getBoundingClientRect(),layer=state.layer.getBoundingClientRect();
  if(!actor||actor.node.hidden||!art?.width||!art?.height||!layer.width||!layer.height)return {x:v[x],y:v[y]};
  if(!Number.isFinite(v[prefix+'X'])||!Number.isFinite(v[prefix+'Y'])){if(state.row.magicId==='access-denied'&&v.accessFollow)anchorTransfer(state,target,v[x],v[y]);else return {x:v[x],y:v[y]};}
  const local=defaults(state.row);if(!Number.isFinite(local[prefix+'X'])||!Number.isFinite(local[prefix+'Y']))return {x:v[x],y:v[y]};
  const u=actor.frame?.flip?100-local[prefix+'X']:local[prefix+'X'];
  return {x:(art.left+art.width*u/100-layer.left)*100/layer.width,y:(art.top+art.height*local[prefix+'Y']/100-layer.top)*100/layer.height};
 }
 function anchorTransfer(state,target,x,y){
  if(state.row.magicId==='access-denied'&&!state.row.accessFollow)return;
  const prefix=target?'resonanceTarget':'resonanceSource',actor=transferActor(state,target),art=actor?.art?.getBoundingClientRect(),layer=state.layer.getBoundingClientRect();
  if(!actor||actor.node.hidden||!art?.width||!art?.height||!layer.width||!layer.height)return;
  const u=(layer.left+layer.width*x/100-art.left)*100/art.width;
  state.row[prefix+'X']=bound(prefix+'X',actor.frame?.flip?100-u:u);
  state.row[prefix+'Y']=bound(prefix+'Y',(layer.top+layer.height*y/100-art.top)*100/art.height);
 }
 function objectActor(state,p){
  return p.anchor==='scene'?null:state.session.actors?.get(p.anchor==='first'?state.row.speaker:state.row.receiverSpeaker);
 }
 function objectPosition(state,p){
  const actor=objectActor(state,p),art=actor?.art?.getBoundingClientRect(),layer=state.layer.getBoundingClientRect();
  if(!actor||actor.node.hidden||!art?.width||!art?.height||!layer.width||!layer.height||!Number.isFinite(p.localX)||!Number.isFinite(p.localY))return {x:p.x,y:p.y};
  const u=actor.frame?.flip?100-p.localX:p.localX;
  return {x:(art.left+art.width*u/100-layer.left)*100/layer.width,y:(art.top+art.height*p.localY/100-layer.top)*100/layer.height};
 }
 function moveObject(state,p,x,y){
  p.x=pointClamp(x);p.y=pointClamp(y);delete p.localX;delete p.localY;
  const actor=objectActor(state,p),art=actor?.art?.getBoundingClientRect(),layer=state.layer.getBoundingClientRect();
  if(!actor||actor.node.hidden||!art?.width||!art?.height||!layer.width||!layer.height)return;
  const u=(layer.left+layer.width*p.x/100-art.left)*100/art.width;
  p.localX=Math.max(-300,Math.min(400,actor.frame?.flip?100-u:u));p.localY=Math.max(-300,Math.min(400,(layer.top+layer.height*p.y/100-art.top)*100/art.height));
 }
 function transferResolved(state){
  if(state.row.magicId==='resonance-transfer')return {...state.row,resolvedSources:state.row.resonanceSources.map(p=>objectPosition(state,p)),resolvedTargets:state.row.resonanceTargets.map(p=>objectPosition(state,p))};
  const a=transferPointValues(state,false),b=transferPointValues(state,true);
  return {...state.row,magicX:a.x,magicY:a.y,magicGlowX:b.x,magicGlowY:b.y};
 }
 function placeTransfer(state){
  if(state.row.magicId==='resonance-transfer'){
   for(const {node,point} of state.objectMarks||[]){const p=objectPosition(state,point);node.style.left=pointClamp(p.x)+'%';node.style.top=pointClamp(p.y)+'%';}
  }else{
   const v=defaults(transferResolved(state));
   for(const [node,x,y] of [[state.mark,v.magicX,v.magicY],[state.glow,v.magicGlowX,v.magicGlowY]]){node.style.left=pointClamp(x)+'%';node.style.top=pointClamp(y)+'%';}
  }
  state.transfer?.refresh();
 }
 function rebuildObjectMarks(state,drag){
  for(const {node} of state.objectMarks||[])node.remove();state.objectMarks=[];
  for(const [role,list] of [['source',state.row.resonanceSources],['target',state.row.resonanceTargets]])list.forEach((point,i)=>{
   const node=el('div'),color=role==='source'?'#9effdd':'#8be7ff';node.textContent=(role==='source'?'Источник ':'Приёмник ')+(i+1);
   node.dataset.aeLayout='magic-handle';node.style.cssText='position:absolute;transform:translate(-50%,-50%);border:1px dashed '+color+';border-radius:6px;background:#111c22d9;color:'+color+';font:600 12px system-ui;padding:6px;min-width:44px;min-height:28px;box-sizing:border-box;white-space:nowrap;touch-action:none;cursor:grab;pointer-events:auto;z-index:2';
   state.layer.append(node);state.objectMarks.push({node,point});
   if(drag)drag(node,(d,e)=>{const r=state.layer.getBoundingClientRect();moveObject(state,point,d.px+(e.clientX-d.x)*100/Math.max(1,r.width),d.py+(e.clientY-d.y)*100/Math.max(1,r.height));placeTransfer(state);},()=>{const p=objectPosition(state,point);return {px:p.x,py:p.y};});
  });
  placeTransfer(state);
 }
 function startTransfer(s,row,root,motion,stage){
  s.playedEffects.add(row);const editing=!!s.layout?.magic,layer=el('div'),mark=el('div'),glow=el('div');
  layer.className='ae-magic';layer.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:visible;z-index:10004';
  layer.setAttribute('aria-hidden','true');
  if(editing||row.magicId==='access-denied')layer.dataset.aeLayout='magic';
  if(row.magicId==='access-denied'&&!editing)layer.style.zIndex='4';
  (editing||row.magicId==='access-denied'?root:stage).append(layer);
  const actor={art:editing?root:stage,node:stage,image:stage,frame:{flip:false,left:50,w:100}};
  const focus=row.magicId==='resonance-focus',single=!twoPoints(row),state={actor,row,layer,mark,glow,motion,root:editing?root:null,session:s,start:s.index,end:s.index+(row.resonanceLink?2:defaults(row).magicLines)};
  if(row.magicId==='resonance-transfer'){row.resonanceSources=transferObjects(row,'source');row.resonanceTargets=transferObjects(row,'target');}
  state.transfer=transferCanvas(layer,row,editing||row.magicId!=='access-denied',motion,()=>transferResolved(state),stage);
  if(row.magicId==='resonance-transfer'){if(editing)rebuildObjectMarks(state);}else for(const [node,label,color] of [[mark,'1 · Источник','#9effdd'],[glow,'2 · Получатель','#8be7ff']]){
   node.textContent=single?'Центр':label;node.dataset.aeLayout='magic-handle';node.style.cssText='position:absolute;transform:translate(-50%,-50%);border:1px dashed '+color+';border-radius:6px;background:#111c22d9;color:'+color+';font:600 12px system-ui;padding:8px;white-space:nowrap;touch-action:none;cursor:grab;pointer-events:auto;z-index:2';node.hidden=!editing||(single&&node===glow);layer.append(node);
  }
  state.refresh=()=>placeTransfer(state);s.effects.set(row,state);placeTransfer(state);if(!editing&&row.magicId==='access-denied')state.timer=setTimeout(()=>remove(s,state),accessDuration*1000*100/defaults(row).magicSpeed);else if(!row.resonanceLink&&!editing&&!row.until&&defaults(row).magicSeconds)state.timer=setTimeout(()=>remove(s,state),defaults(row).magicSeconds*1000);
 }
 function faultModeControls(panel,item,change){
  const l=el('label'),select=el('select');l.textContent='Воспроизведение ';
  for(const [value,title] of [['continuous','Непрерывно'],['pulse','Пульсациями']]){const opt=el('option');opt.value=value;opt.textContent=title;select.append(opt);}
  select.value=defaults(item).resonanceMode;l.append(select);panel.append(l);
  const p=el('label'),input=el('input');p.textContent='Период, сек. ';input.type='number';input.min=.3;input.max=20;input.step=.1;input.value=defaults(item).resonancePeriod;p.append(input);panel.append(p);p.hidden=select.value!=='pulse';
  select.onchange=()=>{p.hidden=select.value!=='pulse';change({resonanceMode:select.value});};
  input.onchange=()=>{const n=Number(input.value);input.value=bound('resonancePeriod',Number.isFinite(n)?n:2);change({resonancePeriod:Number(input.value)});};
 }
 function transferControls(state,bar,drag,btn){
  const {row,mark,glow,actor}=state;
  const updatePoint=(target,x,y)=>{const a=target?'magicGlowX':'magicX',b=target?'magicGlowY':'magicY';row[a]=Math.max(2,Math.min(98,x));row[b]=Math.max(2,Math.min(98,y));anchorTransfer(state,target,row[a],row[b]);placeTransfer(state);};
  if(row.magicId==='resonance-transfer')rebuildObjectMarks(state,drag);else for(const [node,x,y] of [[mark,'magicX','magicY'],[glow,'magicGlowX','magicGlowY']]){
   if(node.hidden)continue;node.style.pointerEvents='auto';node.style.minWidth='44px';node.style.minHeight='28px';drag(node,(d,e)=>{const r=state.layer.getBoundingClientRect();updatePoint(node===glow,d.px+(e.clientX-d.x)*100/Math.max(1,r.width),d.py+(e.clientY-d.y)*100/Math.max(1,r.height));},()=>{const p=transferPointValues(state,node===glow);return {px:p.x,py:p.y};});
  }
  const panel=el('details'),title=el('summary');title.textContent=effect(row).name+(row.magicId==='resonance-transfer'?' · объекты':twoPoints(row)?' · две точки':' · одна точка');panel.open=true;panel.append(title);bar.append(panel);
  Object.assign(bar.style,{overflowY:'visible'});
  const hint=el('small');hint.textContent=row.magicId==='resonance-transfer'?'Перетащи каждый источник и получатель на объект. Привязка определяет, за какой позой он следует.':row.magicId==='resonance-focus'?'Расположи центр концентрации на кристалле или объекте.':twoPoints(row)?'Перетащи две точки на кристаллы или объекты. Если есть связанные персонажи, точки следуют за их позами.':row.magicId==='access-denied'?'Перетащи световое наложение на нужный объект. Можно закрепить его на позе либо оставить неподвижным на сцене.':'Перетащи центр нестабильного резонанса на кристалл или объект.';panel.append(hint);
  if(row.magicId==='resonance-transfer'){
   const objects=el('div');objects.style.cssText='display:flex;flex-direction:column;gap:4px;flex-basis:100%';panel.append(objects);
   function renderObjects(){
    objects.replaceChildren();
    for(const [role,key,title] of [['source','resonanceSources','Источники'],['target','resonanceTargets','Получатели']]){
     const header=el('label'),count=el('input');count.type='number';count.min=1;count.max=objectLimit;count.step=1;count.value=row[key].length;count.style.width='54px';header.append(title+' ',count);objects.append(header);
     count.onchange=()=>{row[key]=resizeObjects(row,role,count.value);rebuildObjectMarks(state,drag);renderObjects();};
     row[key].forEach((p,i)=>{const l=el('label'),select=el('select');l.textContent=(role==='source'?'Источник ':'Получатель ')+(i+1)+' ';
      for(const [value,name] of [['first','Первая реплика'],['second','Вторая реплика'],['scene','На сцене']]){const opt=el('option');opt.value=value;opt.textContent=name;select.append(opt);}
      select.value=p.anchor;select.onchange=()=>{const pos=objectPosition(state,p);p.anchor=select.value;moveObject(state,p,pos.x,pos.y);placeTransfer(state);};l.append(select);objects.append(l);
     });
    }
   }renderObjects();state.renderObjects=renderObjects;
  }
  if(row.magicId==='access-denied'){const l=el('label'),input=el('input');input.type='color';input.value=defaults(row).accessColor;l.append('Цвет вспышки',input);input.oninput=()=>{row.accessColor=input.value;placeTransfer(state);};panel.append(l);const follow=el('label'),toggle=el('input');toggle.type='checkbox';toggle.checked=!!row.accessFollow;follow.append(toggle,' Выезжает вместе с позой закреплённой реплики');toggle.onchange=()=>{const p=transferPointValues(state,false);row.magicX=p.x;row.magicY=p.y;row.accessFollow=toggle.checked;delete row.resonanceSourceX;delete row.resonanceSourceY;if(toggle.checked)anchorTransfer(state,false,p.x,p.y);placeTransfer(state);};panel.append(follow);}
  if(row.magicId==='resonance-conflict')for(const [key,label] of [['resonanceColor',twoPoints(row)?'Цвет первого источника':'Цвет резонанса'],...(twoPoints(row)?[['resonanceColor2','Цвет второго источника']]:[])]){const l=el('label'),input=el('input');input.type='color';input.value=defaults(row)[key];l.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px';l.append(label,input);input.oninput=()=>{row[key]=input.value;placeTransfer(state);};panel.append(l);}
  if(row.magicId==='resonance-conflict')faultModeControls(panel,row,patch=>{Object.assign(row,patch);placeTransfer(state);});
  const inputs={};
  for(const [key,label] of [['magicSize',row.magicId==='resonance-focus'?'Радиус сбора':row.magicId==='resonance-conflict'?'Радиус искажения':row.magicId==='access-denied'?'Размер наложения':'Радиус волн'],[['magicGlowSize',row.magicId==='access-denied'?'Размер ореола':'Размер вспышек']][0],['magicIntensity','Свечение'],['magicAlpha','Непрозрачность'],['magicSpeed','Скорость'],...(row.magicId==='resonance-conflict'?[['resonanceDistortion','Сила искажения'],['resonanceFeather','Размытость границы']]:[])]){
   const l=el('label'),input=inputs[key]=el('input'),out=el('output');input.type='range';[input.min,input.max]=ranges[key];input.value=defaults(row)[key];out.textContent=input.value+'%';
   input.oninput=()=>{row[key]=Number(input.value);out.textContent=input.value+'%';placeTransfer(state);};l.style.cssText='display:flex;gap:6px;align-items:center';input.style.cssText='min-width:0;flex:1';l.append(label,input,out);panel.append(l);
  }
  
  btn('Сбросить эффект',()=>{if(row.magicId==='resonance-transfer'){delete row.resonanceSources;delete row.resonanceTargets;row.resonanceSources=transferObjects({},'source');row.resonanceTargets=transferObjects({},'target');rebuildObjectMarks(state,drag);state.renderObjects?.();}for(const k of ['magicX','magicY','magicGlowX','magicGlowY','resonanceSourceX','resonanceSourceY','resonanceTargetX','resonanceTargetY',...Object.keys(inputs)])delete row[k];for(const [k,input] of Object.entries(inputs)){input.value=defaults(row)[k];input.oninput();}placeTransfer(state);});
 }
 function animate(node,fx,loop,motion,speed=100,row={}){
  const st=node.style;
  if(sceneEffect(fx.id)){st.aspectRatio='16/9';transferCanvas(node,{...row,magicId:fx.id,magicSpeed:speed},true,motion);return;}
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
   if(item.magicId==='resonance-conflict'){
    faultModeControls(panel,item,patch=>modify(j,patch,false));
    const l=el('label'),toggle=el('input');toggle.type='checkbox';toggle.checked=item.resonanceDouble===true;l.append(toggle,' Двойной резонанс (две точки)');panel.append(l);toggle.onchange=()=>{modify(j,{resonanceDouble:toggle.checked},false);close();options(j);};
    for(const [key,title] of [['resonanceColor',item.resonanceDouble?'Цвет первого источника':'Цвет резонанса'],...(item.resonanceDouble?[['resonanceColor2','Цвет второго источника']]:[])]){const l=el('label'),input=el('input');input.type='color';input.value=item[key];l.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px';l.append(title,input);input.oninput=()=>modify(j,{[key]:input.value},false);panel.append(l);}
   }
   if(item.magicId==='access-denied'){const l=el('label'),input=el('input');input.type='color';input.value=defaults(item).accessColor;l.append('Цвет вспышки',input);input.oninput=()=>modify(j,{accessColor:input.value},false);panel.append(l);const f=el('label'),toggle=el('input');toggle.type='checkbox';toggle.checked=!!item.accessFollow;f.append(toggle,' Выезжает вместе с позой закреплённой реплики');toggle.onchange=()=>modify(j,{accessFollow:toggle.checked,resonanceSourceX:undefined,resonanceSourceY:undefined},false);panel.append(f);const hint=el('p');hint.textContent='Световое наложение как на красном кристалле двери директората. Однократно, 0,9 сек.';panel.append(hint);}
   if(item.magicId==='resonance-transfer'){
    for(const [role,key,title] of [['source','resonanceSources','Количество источников'],['target','resonanceTargets','Количество получателей']]){
     const l=el('label'),input=el('input');input.type='number';input.min=1;input.max=objectLimit;input.step=1;input.value=transferObjects(item,role).length;l.textContent=title+' ';l.append(input);panel.append(l);
     input.onchange=()=>{const list=resizeObjects(current()[j],role,input.value);input.value=list.length;modify(j,{[key]:list},false);};
    }
    const p=el('small');p.textContent='Каждый объект можно расположить отдельно и привязать к первой или второй реплике либо оставить на сцене. Ритм передачи прежний.';panel.append(p);
   }
   if(item.magicId==='access-denied'){}else if(pairable(item)&&resonancePair(record.lines,index)||item.magicId==='resonance-transfer'){
    const pair=resonancePair(record.lines,index),hint=el('p');hint.textContent=pair?'Связь: '+(names.find(c=>c.id===pair.source.speaker)?.name||pair.source.speaker)+' → '+(names.find(c=>c.id===pair.receiver.speaker)?.name||pair.receiver.speaker)+' · повторяется до переключения второй реплики.':'Расположите карточку эффекта между двумя непустыми репликами разных персонажей.';panel.append(hint);
   }else{
   const choose=button(end<0?'Выбрать последнюю реплику':'Завершить после реплики №'+(end+1)+' · Изменить',()=>{close();endpoint(j);});
   panel.append(choose);
   if(item.until)panel.append(button('Отменить привязку завершения',()=>{close();modify(j,{until:undefined});}));}
   for(const [key,title] of [['magicLines','Реплик с эффектом'],['magicSeconds','Лимит, сек. (0 — без лимита)'],['magicSpeed','Скорость, %'],['magicSound','Голос кристалла']]){
    if((end>=0||item.magicId==='access-denied'||item.magicId==='resonance-transfer'||item.magicId==='resonance-conflict'&&item.resonanceDouble&&resonancePair(record.lines,index))&&(key==='magicLines'||key==='magicSeconds'))continue;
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
   if(item.magicId==='resonance-conflict')b.append(item.resonanceDouble?' · Двойной':' · Одинарный');else if(pairable(item))b.append(resonancePair(record.lines,index)?item.magicId==='resonance-transfer'?' · '+item.resonanceSources.length+' → '+item.resonanceTargets.length+' объектов':' · Две реплики':' · Нужны две реплики');else if(end>=0)b.append('До №'+(end+1)+' вкл.');
   const remove=button('×',()=>{
    if(confirm('удалить эффект?'))update(current().filter((_,k)=>k!==j));
   });
   remove.setAttribute('aria-label','Удалить эффект · '+fx.name);
   remove.style.cssText+=';position:absolute;right:0;top:0;width:28px;min-height:28px;height:28px;font-size:18px;padding:0;color:#ffd4c7;background:#4a2524';
   const direct=button('Расположить на сцене',()=>layout.click(j));direct.style.cssText+=';width:100%;margin-top:4px';cell.append(b,remove,direct);list.append(cell);
  });
  box.append(list,button('Добавить эффект',catalog));
 }
 function place(state){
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
  s.effects.delete(state.row);syncLight(s);clearTimeout(state.timer);state.transfer?.stop();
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
   if(state.transfer)continue;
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
  if(sceneEffect(row.magicId)){startTransfer(s,row,root,motion,stage);return;}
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
  Object.assign(bar.style,{overflowY:'visible'});
  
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
 return {syncLight,release,items,settings,card,split,host,linked,bind,compile,fields,picker,controls,render,stop,advance,paired,pairable,hasResonance,hasConflict,hasFreeEnergy,resonancePair,resonanceReceiver,portrait:src=>src===alan?'assets/characters/alan/cast-20-clear.webp':''};
})();
