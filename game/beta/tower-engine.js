window.TowerEngine=(function TowerEngine(){
 const types={arvek:["Арвек","land"],kel:["Келрах","land"],mor:["Морант","land"],dor:["Дорвен","land"],sai:["Сайкаль","land"],kos:["Костежор","land"],ska:["Скалорез","land"],mount:["Ездовой зверь","land"],om:["Омрак","land"],nok:["Ноктиль","air"],ice:["Морозвей","magic"],ser:["Шквалозмей","water"],ven:["Глубинный венец","water"],plir:["Плир","magic"]};
 const id=(c,r)=>c+":"+r, mirror=(c,r)=>id(8-c,7-(c%2)-r), cells=[];
 for(let c=0;c<9;c++)for(let r=0;r<8-c%2;r++)cells.push({id:id(c,r),c,r,x:c*1.5,y:Math.sqrt(3)*(r+(c%2)*.5),level:0});
 const map=Object.fromEntries(cells.map(c=>[c.id,c]));
 const neighbors=(i)=>{const a=map[i];return a?cells.filter(b=>Math.abs(Math.hypot(a.x-b.x,a.y-b.y)-Math.sqrt(3))<1e-6).map(b=>b.id):[]};
 const adj=Object.fromEntries(cells.map(c=>[c.id,neighbors(c.id)]));
 const towers={p:"4:6",e:"4:1"}, rings={p:adj[towers.p],e:adj[towers.e]};
 const water=["3:3","4:3","4:4","5:3","2:4","6:3"];
 const hill=["0:3","1:2","1:3","2:3"];
 const hill2=hill.map(i=>mirror(...i.split(":").map(Number)));
 for(const i of water)map[i].level=-1;
 for(const i of [...hill,...hill2])map[i].level=1;
 const rampPairs=[["0:2","0:3"],["1:1","1:2"],["2:2","2:3"],["0:4","0:3"],["1:4","1:3"]]; 
 const ramps=[...rampPairs,...rampPairs.map(a=>a.map(i=>mirror(...i.split(":").map(Number))))];
 const edge=(a,b)=>[a,b].sort().join("|"), rampSet=new Set(ramps.map(a=>edge(...a)));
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
  return 2+(group(v)==="land"&&S.units.some(w=>w.side===v.side&&w!==v&&adj[v.pos].includes(w.pos))?1:0)+(map[v.pos].level>map[u.pos].level?1:0);
 }
 function attack(S,u,v){
  let cost=attackCost(S,u,v);if(cost>S.ap)return false;
  const a=map[u.pos],b=map[v.pos];const old=v.pos;
  const choices=adj[old].filter(i=>free(S,i)&&step(v,old,i)).sort((i,j)=>{
    const score=k=>(map[k].x-b.x)*(b.x-a.x)+(map[k].y-b.y)*(b.y-a.y);
    return score(j)-score(i)||i.localeCompare(j);
  });
  if(choices.length)v.pos=choices[0];else{S.units=S.units.filter(w=>w!==v);S.reserve[v.side].push(v.id)}
  u.pos=old;S.ap-=cost;return true;
 }
 function move(S,u,i){if(!canAct(S,u))return false;const m=routes(S,u)[i];if(!m)return false;u.pos=i;S.ap-=m.cost;return true}
 const count=(S,side)=>S.units.filter(u=>u.side===side&&rings[opposite(side)].includes(u.pos)).length;
 const deployCells=(S,side)=>rings[side].filter(i=>free(S,i)&&map[i].level===0);
 function deploy(S,unitId,i){if(S.phase!=="play"||S.element==="void"||types[unitId]?.[1]!==S.element||S.ap<2||!S.reserve[S.turn].includes(unitId)||!deployCells(S,S.turn).includes(i))return false;
  S.reserve[S.turn].splice(S.reserve[S.turn].indexOf(unitId),1);S.units.push({id:unitId,side:S.turn,pos:i,key:S.turn+"-"+S.serial++});S.ap-=2;return true}
 const startIds=["arvek","dor","nok","ser","plir"];
 function reset(){const S={turn:"p",round:1,phase:"roll",element:null,ap:0,rolled:0,units:[],reserve:{p:[],e:[]},serial:0,claim:{p:false,e:false},winner:null};
  for(const side of ["p","e"]){let ring=rings[side].slice().sort((a,b)=>map[a].y-map[b].y||map[a].x-map[b].x);if(side==="e")ring.reverse();startIds.forEach((unitId,i)=>S.units.push({id:unitId,side,pos:ring[i],key:side+"-"+S.serial++}));S.reserve[side]=Object.keys(types).filter(i=>!startIds.includes(i))}
  return S}
 function roll(S,rand=Math.random){if(S.phase!=="roll")return false;S.element=["land","water","air","magic","void"][Math.floor(rand()*5)];S.ap=S.rolled=1+Math.floor(rand()*5);S.phase="play";return true}
 function end(S){if(S.phase!=="play")return false;S.claim[S.turn]=count(S,S.turn)>=4;S.turn=opposite(S.turn);if(S.claim[S.turn]&&count(S,S.turn)>=4){S.winner=S.turn;S.phase="over";return true}S.claim[S.turn]=false;S.phase="roll";S.ap=0;if(S.turn==="p")S.round++;return true}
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
  candidates.sort((a,b)=>b.score-a.score);return candidates[0]||null
 }
 function perform(S,a){return a.type==="move"?move(S,a.u,a.i):a.type==="attack"?attack(S,a.u,a.v):deploy(S,a.id,a.i)}
 return {types,cells,map,adj,towers,rings,ramps,group,allowed,step,routes,canAct,attackCost,attack,move,count,deployCells,deploy,reset,roll,end,ai,perform};
})();
