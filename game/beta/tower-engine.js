window.TowerEngine=(function TowerEngine(){
 const types={arvek:["Арвек","land"],kel:["Келрах","land"],mor:["Морант","land"],dor:["Дорвен","land"],sai:["Сайкаль","land"],kos:["Костежор","land"],ska:["Скалорез","land"],mount:["Ездовой зверь","land"],om:["Омрак","land"],nok:["Ноктиль","air"],ice:["Морозвей","magic"],ser:["Шквалозмей","water"],ven:["Глубинный венец","water"],plir:["Плир","magic"]};
 const id=(c,r)=>c+":"+r, mirror=(c,r)=>id(10-c,5-(c%2)-r), cells=[];
 for(let c=0;c<11;c++)for(let r=0;r<6-c%2;r++)cells.push({id:id(c,r),c,r,x:c*1.5,y:Math.sqrt(3)*(r+(c%2)*.5),level:0});
 const map=Object.fromEntries(cells.map(c=>[c.id,c]));
 const neighbors=(i)=>{const a=map[i];return a?cells.filter(b=>Math.abs(Math.hypot(a.x-b.x,a.y-b.y)-Math.sqrt(3))<1e-6).map(b=>b.id):[]};
 const adj=Object.fromEntries(cells.map(c=>[c.id,neighbors(c.id)]));
 const towers={p:"1:2",e:"9:2"}, rings={p:adj[towers.p],e:adj[towers.e]};
 const edge=(a,b)=>[a,b].sort().join("|"), ramps=[],rampSet=new Set();
 const protectedCells=new Set([...Object.values(towers),...rings.p,...rings.e]),reflect=i=>mirror(...i.split(":").map(Number));
 let lastLayout="";
 function makeTerrain(seed){
  let x=seed>>>0;const rand=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296};
  const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const left=cells.filter(c=>c.c>=3&&c.c<=7&&c.r>=1&&c.y<Math.sqrt(3)*2.5&&!protectedCells.has(c.id)&&!protectedCells.has(reflect(c.id))).map(c=>c.id);
  function connected(start,can,stepOk){const seen=new Set([start]),todo=[start];while(todo.length){let a=todo.pop();for(let b of adj[a])if(!seen.has(b)&&can(b)&&stepOk(a,b)){seen.add(b);todo.push(b)}}return seen}
  function apply(hill,water,stairs){for(let c of cells)c.level=0;for(let i of hill)map[i].level=1;for(let i of water)map[i].level=-1;ramps.splice(0,ramps.length,...stairs);rampSet.clear();for(let a of ramps)rampSet.add(edge(...a))}
  for(let tries=0;tries<160;tries++){
   let cluster=[shuffle(left)[0]],size=3+Math.floor(rand()*2);
   while(cluster.length<size){let next=shuffle([...new Set(cluster.flatMap(i=>adj[i]))].filter(i=>left.includes(i)&&!cluster.includes(i)));if(!next.length)break;cluster.push(next[0])}
   if(cluster.length<size)continue;
   let other=cluster.map(reflect),hills=[...cluster,...other];if(cluster.some(i=>adj[i].some(j=>other.includes(j))))continue;
   let candidates=cells.filter(c=>c.r>=0&&c.r<=5&&c.c>=2&&c.c<=8&&!protectedCells.has(c.id)&&!protectedCells.has(reflect(c.id))&&!hills.includes(c.id)&&!hills.includes(reflect(c.id))).map(c=>c.id);
   let wet=new Set(),target=8+2*Math.floor(rand()*3);
   let initial=shuffle(candidates.filter(i=>map[i].c>=4&&map[i].c<=6&&map[i].r>=2&&map[i].r<=3))[0];if(!initial)continue;
   wet.add(initial);wet.add(reflect(initial));
   while(wet.size<target){let choices=shuffle([...new Set([...wet].flatMap(i=>adj[i]))].filter(i=>candidates.includes(i)&&!wet.has(i)));if(!choices.length)break;wet.add(choices[0]);wet.add(reflect(choices[0]))}
   if(wet.size<8||!hills.some(i=>adj[i].some(j=>wet.has(j))))continue;
   let edges=cluster.flatMap(b=>adj[b].filter(a=>!hills.includes(a)&&!wet.has(a)&&!Object.values(towers).includes(a)).map(a=>[a,b]));
   let west=shuffle(edges.filter(([a,b])=>map[a].x<map[b].x-.1)),east=shuffle(edges.filter(([a,b])=>map[a].x>map[b].x+.1));
   let pair=west.flatMap(a=>east.filter(b=>a[0]!==b[0]&&a[1]!==b[1]).map(b=>[a,b]))[0];if(!pair)continue;
   let stair=pair,usedLow=new Set(stair.map(a=>a[0])),usedHigh=new Set(stair.map(a=>a[1]));
   for(let pool of [shuffle(edges)]){let extra=pool.find(([a,b])=>!usedLow.has(a)&&!usedHigh.has(b));if(extra){stair.push(extra);usedLow.add(extra[0]);usedHigh.add(extra[1])}}
   if(stair.length!==3)continue;let all=[...stair,...stair.map(a=>a.map(reflect))];
   apply(hills,[...wet],all);
   const land=i=>map[i].level>=0&&!Object.values(towers).includes(i),water=i=>map[i].level<=0&&!Object.values(towers).includes(i);
   const reachable=connected(rings.p[0],land,(a,b)=>map[a].level===map[b].level||rampSet.has(edge(a,b)));
   const reachableWet=connected(rings.p[0],water,()=>true);
   if(cells.some(c=>land(c.id)&&!reachable.has(c.id)||water(c.id)&&!reachableWet.has(c.id)))continue;
   let signature=cells.map(c=>c.level+1).join("")+ramps.map(a=>edge(...a)).sort().join(",");
   if(signature===lastLayout)continue;lastLayout=signature;return seed;
  }
  const hill=["5:1","6:1","6:2","7:1"],water=["3:2","4:0","4:1","4:2","6:3","6:4","6:5","7:2"],stairs=[["5:0","6:1"],["8:2","7:1"],["5:2","5:1"]];
  apply([...hill,...hill.map(reflect)],water,[...stairs,...stairs.map(a=>a.map(reflect))]);lastLayout="fallback";return seed;
 }
 const opposite=s=>s==="p"?"e":"p";
 const free=(S,i,ignore)=>!Object.values(towers).includes(i)&&!S.units.some(u=>u.pos===i&&u.key!==ignore);
 const group=u=>types[u.id][1];
 const allowed=(u,i)=>!!map[i]&&(map[i].level===0||map[i].level===-1&&group(u)==="water"||map[i].level===1&&group(u)!=="water");
 function step(u,a,b){
  if(!adj[a]?.includes(b)||!allowed(u,b))return false;
  const A=map[a].level,B=map[b].level,g=group(u);
  return g==="air"||A===B||A<=0&&B<=0||rampSet.has(edge(a,b));
 }
 function routes(S,u,max=S.ap,ignoreOccupancy=false){
  const dist={[u.pos]:0}, paths={[u.pos]:[u.pos]}, todo=[u.pos],g=group(u);
  const vacant=i=>ignoreOccupancy?!Object.values(towers).includes(i):free(S,i,u.key);
  while(todo.length){todo.sort((a,b)=>dist[a]-dist[b]);const a=todo.shift(),n=dist[a];
   if(n>=max)continue;
   const offer=(b,cost,via)=>{if(!vacant(b)||!allowed(u,b)||n+cost>max||dist[b]!==undefined&&dist[b]<=n+cost)return;dist[b]=n+cost;paths[b]=[...paths[a],...via,b];todo.push(b)};
   for(const b of adj[a])if(vacant(b)&&step(u,a,b))offer(b,1,[]);
   if(g==="air"||g==="magic"||g==="water"&&map[a].level===-1){
    for(const mid of adj[a])for(const b of adj[mid])if(b!==a&&!adj[a].includes(b)){
      if(g==="water"){if(map[mid].level===-1&&map[b].level===-1&&vacant(mid))offer(b,1,[mid])}
      else if(g==="air"){if(map[mid].level===-1||!vacant(mid)||map[mid].level!==map[a].level)offer(b,1,[mid])}
      else offer(b,2,[mid]);
    }
   }
  }
  delete dist[u.pos];delete paths[u.pos];return Object.fromEntries(Object.keys(dist).map(i=>[i,{cost:dist[i],path:paths[i]}]));
 }
 function canAct(S,u){return S.phase==="play"&&u.side===S.turn&&(S.element==="void"||group(u)===S.element)}
 function attackCost(S,u,v){
  if(!canAct(S,u)||S.element==="void"||v.side===u.side||!step(u,u.pos,v.pos))return Infinity;
  return Math.max(1,2-(S.power&&['arvek','kel','kos','om'].includes(u.id)?1:0)+(group(v)==="land"&&S.units.some(w=>w.side===v.side&&w!==v&&adj[v.pos].includes(w.pos))?1:0)+(map[v.pos].level>map[u.pos].level?1:0));
 }
 function attack(S,u,v){
  let cost=attackCost(S,u,v);if(cost>S.ap)return false;
  if(v.shield){v.shield=false;S.ap-=cost;if(S.power&&["arvek","kel","kos","om"].includes(u.id))S.power=0;return true} const a=map[u.pos],b=map[v.pos];const old=v.pos;
  const choices=adj[old].filter(i=>free(S,i)&&step(v,old,i)).sort((i,j)=>{
    const score=k=>(map[k].x-b.x)*(b.x-a.x)+(map[k].y-b.y)*(b.y-a.y);
    return score(j)-score(i)||i.localeCompare(j);
  });
  if(choices.length)v.pos=choices[0];else{S.units=S.units.filter(w=>w!==v);S.reserve[v.side].push(v.id)}
  u.pos=old;S.ap-=cost;if(S.power&&['arvek','kel','kos','om'].includes(u.id))S.power=0;return true;
 }
 function move(S,u,i){if(!canAct(S,u))return false;const m=routes(S,u)[i];if(!m)return false;u.pos=i;S.ap-=m.cost;if(S.power&&['nok','ser','ven','mount','sai','plir','ice'].includes(u.id)){S.ap++;S.power=0;}return true}
 const count=(S,side)=>S.units.filter(u=>u.side===side&&rings[opposite(side)].includes(u.pos)).length;
 const deployCells=(S,side)=>rings[side].filter(i=>free(S,i)&&map[i].level===0);
 function deploy(S,unitId,i){if(S.phase!=="play"||S.element==="void"||types[unitId]?.[1]!==S.element||S.ap<2||!S.reserve[S.turn].includes(unitId)||!deployCells(S,S.turn).includes(i))return false;
  S.reserve[S.turn].splice(S.reserve[S.turn].indexOf(unitId),1);S.units.push({id:unitId,side:S.turn,pos:i,key:S.turn+"-"+S.serial++});S.ap-=2;return true}
 const abilities={5:"Щит",6:"Отталкивание",7:"Призыв",8:"Перегрузка"};
 function towerOptions(S){if(S.phase!=="play"||!S.power)return [];let side=S.turn,own=rings[side],r=S.magicRoll;
 if(r===5)return S.units.filter(u=>u.side===side&&own.includes(u.pos)&&!u.shield).map(u=>({type:"tower",key:u.key,label:"Щит: "+types[u.id][0]}));
 if(r===6)return S.units.filter(u=>u.side!==side&&own.includes(u.pos)).flatMap(u=>adj[u.pos].filter(i=>!own.includes(i)&&free(S,i)&&step(u,u.pos,i)).map(i=>({type:"tower",key:u.key,i,label:"Оттолкнуть "+types[u.id][0]+" → "+i})));
 if(r===7)return S.reserve[side].flatMap(id=>deployCells(S,side).map(i=>({type:"tower",id,i,label:"Призвать "+types[id][0]+" → "+i})));
 if(r===8)return [{type:"tower",label:"Перегрузка: +2 очка"}];return []}
 function towerPower(S,a){let opt=towerOptions(S).find(o=>o.key===a.key&&o.i===a.i&&o.id===a.id);if(!opt)return false;let u=S.units.find(u=>u.key===a.key);if(S.magicRoll===5)u.shield=true;else if(S.magicRoll===6)u.pos=a.i;else if(S.magicRoll===7){S.reserve[S.turn].splice(S.reserve[S.turn].indexOf(a.id),1);S.units.push({id:a.id,side:S.turn,pos:a.i,key:S.turn+"-"+S.serial++})}else S.ap+=2;S.power=0;return true}
 const startIds=["arvek","dor","nok","ser","plir"];
 function reset(seed=Math.floor(Math.random()*4294967296)){makeTerrain(seed);const S={seed,turn:"p",round:1,phase:"roll",element:null,ap:0,rolled:0,units:[],reserve:{p:[],e:[]},serial:0,claim:{p:false,e:false},winner:null};
  for(const side of ["p","e"]){let ring=rings[side].slice().sort((a,b)=>map[a].y-map[b].y||map[a].x-map[b].x);if(side==="e")ring.reverse();startIds.forEach((unitId,i)=>S.units.push({id:unitId,side,pos:ring[i],key:side+"-"+S.serial++}));S.reserve[side]=Object.keys(types).filter(i=>!startIds.includes(i))}
  return S}
 function roll(S,rand=Math.random){if(S.phase!=="roll")return false;S.element=["land","water","air","magic","void"][Math.floor(rand()*5)];S.highBonus=S.units.some(u=>u.side===S.turn&&map[u.pos].level===1)?1:0;S.ap=S.rolled=1+Math.floor(rand()*6);S.ap+=S.highBonus;S.magicRoll=1+Math.floor(rand()*8);S.power=S.magicRoll>=5?1:0;S.phase="play";return true}
 function end(S){if(S.phase!=="play")return false;S.claim[S.turn]=count(S,S.turn)>=4;S.turn=opposite(S.turn);if(S.claim[S.turn]&&count(S,S.turn)>=4){S.winner=S.turn;S.phase="over";return true}S.claim[S.turn]=false;for(let u of S.units)if(u.side===S.turn)u.shield=false;S.phase="roll";S.ap=0;S.power=0;S.magicRoll=0;if(S.turn==="p")S.round++;return true}
 function ai(S){
  if(S.phase!=="play")return null;
  let candidates=[],side=S.turn,enemy=opposite(side);
  const targets=rings[enemy],own=rings[side],pressure=count(S,enemy)>=3;
  const distance=(i,list)=>Math.min(...list.map(j=>Math.hypot(map[i].x-map[j].x,map[i].y-map[j].y)));
  const value=(i)=> (targets.includes(i)?12:0)-distance(i,targets)*1.6+(pressure&&own.includes(i)?4:0);
  for(const u of S.units.filter(u=>canAct(S,u))){
   for(const [i,r] of Object.entries(routes(S,u))) {
    let v=value(i)-value(u.pos)-r.cost*.17;
    if(targets.includes(u.pos)&&!targets.includes(i))v-=9;
    if(v>0.1)candidates.push({type:"move",u,i,score:v});
   }
   for(const v of S.units.filter(v=>v.side===enemy)){
    let cost=attackCost(S,u,v);if(cost<=S.ap)candidates.push({type:"attack",u,v,score:5+(own.includes(v.pos)?14:0)+(targets.includes(v.pos)?9:0)-cost*.2});
   }
  }
  if(S.element!=="void"&&S.ap>=2&&S.units.filter(u=>u.side===side).length<7){
   const units=S.reserve[side].filter(i=>types[i][1]===S.element);for(const i of deployCells(S,side))if(units.length)candidates.push({type:"deploy",id:units[0],i,score:3-distance(i,targets)*.12+(pressure?3:0)})
  }
  for(let a of towerOptions(S)){let score=S.magicRoll===6?24:S.magicRoll===8?18:S.magicRoll===7?8:pressure?10:1;if(S.magicRoll===7&&S.units.filter(u=>u.side===side).length>=8)continue;candidates.push({...a,score})} candidates.sort((a,b)=>b.score-a.score);return candidates[0]||null
 }
 function perform(S,a){return a.type==="tower"?towerPower(S,a):a.type==="move"?move(S,a.u,a.i):a.type==="attack"?attack(S,a.u,a.v):deploy(S,a.id,a.i)}
 return {types,cells,map,adj,towers,rings,ramps,group,allowed,step,routes,canAct,attackCost,attack,move,count,deployCells,deploy,reset,roll,end,ai,perform,towerOptions,towerPower,abilities};
})();
