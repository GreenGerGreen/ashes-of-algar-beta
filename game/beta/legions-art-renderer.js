/* Algar — authored art layer, separate from the rules and polyhedral dice renderer. */
window.createLegionsArt=function(ctx,changed){
  const mesh=window.LegionsLowPoly;const board=new Image(),sprites={};let boardOK=false,loaded=0,failed=0,layout={x:0,y:0,w:1,h:1};
  board.onload=()=>{boardOK=true;changed()};board.onerror=()=>{failed++;changed()};board.src=window.LEGIONS_BOARD_ART||'';
  for(const [key,src] of Object.entries(window.LEGIONS_SPRITE_ART||{})){const img=new Image();sprites[key]=img;img.onload=()=>{loaded++;changed()};img.onerror=()=>{failed++;changed()};img.src=src}
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));const pos=(x,y)=>[layout.x+x*layout.w,layout.y+y*layout.h];
  const unitHeight={arvek:.177,kel:.168,mor:.178,dor:.167,sai:.158,kos:.18,ska:.183,nok:.187,ice:.198,om:.194,ser:.211,ven:.215,plir:.207,mount:.176};
  function resize(w,h){if(w/h<1.10){let bh=Math.min(h,w/1.48);layout={x:0,y:(h-bh)/2,w,h:bh}}else layout={x:0,y:0,w,h};return layout}
  function slot(i){let col=Math.floor(i/6),r=i%6,own=r<3,depth=own?2-r:r-3;if(depth===0)return pos([.29,.50,.71][col],own?.591:.411);let x=[.186,.313,.437,.563,.687,.814][col*2+depth-1];return pos(x,own?.688:.292)}
  function project(p,camDepth=30){let [x,y,z]=p,sx=Math.min(layout.w*.066,layout.h*.118),sy=layout.h*.079;let zz=1+z*.014;return[layout.x+layout.w*.5+x*sx*zz,layout.y+layout.h*.49+z*sy-y*layout.h*.071,camDepth-z*.40-y*.87,layout.h*.103*zz]}
  function font(n,bold=true){ctx.font=(bold?'600 ':'')+n+'px Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle'}
  function text(t,x,y,size,color='#e8dfc7',bold=true){font(size,bold);ctx.lineJoin='round';ctx.strokeStyle='#15130fd9';ctx.lineWidth=Math.max(1,size*.11);ctx.strokeText(String(t),x,y);ctx.fillStyle=color;ctx.fillText(String(t),x,y)}
  function base(w,h){resize(w,h);ctx.fillStyle='#141817';ctx.fillRect(0,0,w,h);ctx.drawImage(board,layout.x,layout.y,layout.w,layout.h)}
  function ellipse(x,y,rx,ry,fill,stroke=null,line=1){ctx.beginPath();ctx.ellipse(x,y,Math.max(1,rx),Math.max(1,ry),0,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.lineWidth=line;ctx.strokeStyle=stroke;ctx.stroke()}}
  function shadow(x,y,w,h,alpha=1){let g=ctx.createRadialGradient(x+w*.12,y-h*.015,0,x+w*.12,y-h*.015,w*.59);g.addColorStop(0,'rgba(9,8,7,'+(.66*alpha)+')');g.addColorStop(.4,'rgba(12,9,7,'+(.46*alpha)+')');g.addColorStop(1,'rgba(14,11,8,0)');ctx.save();ctx.translate(x+w*.11,y-h*.005);ctx.scale(1,.27);ellipse(0,0,w*.71,w*.71,g);ctx.restore();ellipse(x,y-h*.013,w*.39,h*.035,'rgba(13,10,7,'+(.31*alpha)+')')}
  function units(S,fx,t,U,canPlace,selectedUnit,selectedDie,hits){
    let all=[...S.p,...S.e],alive=all.filter(p=>p.hp>0),lookup=new Map(alive.map(p=>[p.pos,p]));const size=Math.min(layout.w,layout.h*1.78);
    for(let i=0;i<18;i++){let p=lookup.get(i),[x,y]=slot(i),own=i%6<3,r=size*.042;hits.push({kind:'slot',i,p:[x,y-r*.40],r:r*1.10});if(!p&&own&&selectedUnit&&canPlace){let gr=ctx.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'#7cd6af30');gr.addColorStop(.7,'#6dcfb32b');gr.addColorStop(1,'#72dab000');ellipse(x,y,r,r*.44,gr,'#a7dec4b0',Math.max(1,size*.0011));for(let k=0;k<4;k++){let a=k*Math.PI/2+.5;ellipse(x+Math.cos(a)*r*.9,y+Math.sin(a)*r*.40,size*.0022,size*.0018,'#d7f0cc')}}}
    let render=[];for(let p of alive){let [x,y]=slot(p.pos),own=p.side==='p',im=sprites[p.id+'_'+p.side]||sprites[p.id+'_p'];const useMesh=!!mesh?.meshes[p.id];if(!useMesh&&(!im||!im.complete||!im.naturalWidth))continue;let e=fx.get(p.pos),u=e?clamp((t-e.start)/430,0,1):1,hop=Math.sin(u*Math.PI);if(e?.cls==='attack'&&u<1){let target=e.target===undefined?[x,y+(own?-1:1)*layout.h*.13]:slot(e.target);x+=(target[0]-x)*hop*.25;y+=(target[1]-y)*hop*.25}let lift=e?.cls==='hit'?hop*layout.h*.007:0,depth=own?1:.87;let height,width,yaw=own?.68:.68+Math.PI,scale=0,frame=null;if(useMesh){if(e?.cls==='attack'&&u<1)yaw+=(own?-.22:.22)*hop;frame=mesh.frame(p.id,p.side,yaw);scale=Math.min(layout.w*.073,layout.h*.116)*depth*(1+(p.lv-1)*.045);width=(frame.xmax-frame.xmin)*scale;height=(frame.ymax-frame.ymin)*scale}else{height=(unitHeight[p.id]||.17)*layout.h*depth*(1+(p.lv-1)*.045);width=height*im.naturalWidth/im.naturalHeight;let maxW=layout.w*.108;if(width>maxW){height*=maxW/width;width=maxW}}render.push({p,im,x,y:y-lift,h:height,w:width,own,e,u,hop,useMesh,scale,yaw,frame})}
    render.sort((a,b)=>a.y-b.y);
    for(let o of render){let {p,im,x,y,h,w,own,e,u,hop,useMesh,scale,yaw,frame}=o;shadow(x,y,useMesh?scale*1.25:w,h);if(canPlace&&selectedDie>=0&&!selectedUnit&&own)ellipse(x,y,w*.55,h*.048,'#9bdbb223','#9fdfb487',Math.max(1,size*.001));ctx.save();if(e?.cls==='hit'&&u<1)ctx.filter='brightness('+(1+hop*.35)+')';if(useMesh)mesh.draw(ctx,p.id,p.side,x,y,scale,yaw);else ctx.drawImage(im,x-w/2,y-h,w,h);ctx.restore();
      // Health and level markers are engraved-size overlays, never opaque labels across the sculpted art.
      let barW=Math.min(w*.74,size*.058),barH=Math.max(2,layout.h*.004),by=y+layout.h*.006;ctx.fillStyle='#171715d8';ctx.fillRect(x-barW/2-1,by-1,barW+2,barH+2);ctx.fillStyle=own?'#87c6aa':'#d18b66';ctx.fillRect(x-barW/2,by,barW*clamp(p.hp/p.max,0,1),barH);if(p.lv>1){let n=p.lv-1;for(let k=0;k<n;k++)ellipse(x+(k-(n-1)/2)*size*.012,by+layout.h*.013,size*.0035,size*.0028,own?'#96e9c5':'#e5ad7f')}
      if(e?.number!==undefined&&u<1){ctx.save();ctx.globalAlpha=1-u;text('−'+e.number,x,y-h-layout.h*.012-u*layout.h*.03,Math.max(13,layout.h*.032),'#ffdfb1');ctx.restore()}
      hits.push({kind:'piece',i:p.pos,p:[x,y-h*.48],r:w*.43,rect:[useMesh?x+frame.xmin*scale:x-w*.5,y-h,w,h]});
    }
  }
  function hud(S,hits){
    let small=Math.max(10,layout.h*.024),large=Math.max(15,layout.h*.042);
    const at=(x,y,t,sz,c)=>{let q=pos(x,y);text(t,q[0],q[1],sz,c)};
    at(.431,.104,S.ehp,large,'#f1dfcb');at(.568,.105,'Раунд '+S.r,small,'#e1c8b0');at(.431,.865,S.hp,large,'#d7eee3');at(.568,.865,S.dice.filter(d=>!d.used).length+'/'+3,Math.max(12,layout.h*.032),'#c4e6d9');
    let a=pos(.902,.837),b=pos(.100,.847);hits.push({kind:'action',i:0,p:a,r:layout.w*.062});hits.push({kind:'catalog',i:0,p:b,r:layout.w*.075});
    text(S.phase==='roll'?'БРОСОК':S.phase==='plan'?'БОЙ':S.phase==='battle'?'БИТВА':'···',a[0],a[1],Math.max(11,layout.h*.025),'#ebd9b2');text('ФИГУРКИ',b[0],b[1]+layout.h*.028,Math.max(9,layout.h*.018),'#d9c9a7');
  }
  return{ready:()=>boardOK&&(Object.keys(mesh?.meshes||{}).length===14||(loaded===28&&failed===0)),base,units,hud,slot,project,layout:()=>layout,images:sprites,failed:()=>failed};
};