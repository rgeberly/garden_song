/* ================================================================
   THE PARTY'S CARDS ON A WIDE SCREEN (the user's idea, Dec 16, 2026)
   The main screen's five cards (42-wide-menus.js) are pictures made once per look (cardImg), so they can
   fly about over each other. Opening someone's Status, Skills or Equip, the cards leaf together into a
   deck at the left, theirs on top, and the page folds out to its right (LEAF: 'open'); left and right deal
   the next one to the top ('switch'); another of those tabs folds the page out again ('tab'); back spreads
   the cards out again as the page folds away ('close'). The page itself is then sysPage(): the panel
   beside the deck (cardPanel). Status there is drawn here (drawStatusPanel): bars, and square (O, or the
   button by its title) turns the page over to a radar chart of the same, and back (the user, Dec 17:
   statusFlip, LEAF 'flip'; ?status=radar in the address starts on the radar).
   ================================================================ */
const STATUS_FIRST=/[?&]status=radar\b/.test(location.search)?'radar':'bars'; let STATUS_LOOK=STATUS_FIRST;     /* (each time the page opens: bars) */
/* turning the Status page over: the page as it is now is kept (FLIP_CV) to fold away to the deck while the other
   look unfolds from it */
const FLIP_CV=document.createElement('canvas');
function statusFlip(){
  const Q=cardPanel(), x=(Q.x+sceneX())*SC, y=(Q.y+sceneOff()-4)*SC, w=Q.w*SC, h=(Q.h+8)*SC;
  FLIP_CV.width=Math.ceil(w); FLIP_CV.height=Math.ceil(h); FLIP_CV.getContext('2d').drawImage(cv,x,y,w,h,0,0,w,h);
  STATUS_LOOK=STATUS_LOOK==='radar'?'bars':'radar'; leaf={kind:'flip',t0:performance.now()}; sfx('page_turn')>0||sfx('menu_tab');
}
const flipBtn=P=>({x:P.x+150,y:P.y+14,w:118,h:26});
const cardMode=()=>WIDE&&!!sys&&pagesWho()&&!onHome();
const CARD_GAP=10;
const deckW=()=>homeCard(0).w;
function cardPanel(){ const P=SYSW.page, x=P.x+deckW()+CARD_GAP, w=P.x+P.w-x;
  Object.assign(EQP,{slotW:Math.round(w*0.46),statX:Math.round(w*0.46)+18,slotY:84,slotH:37,statY:98,statH:18.3,optY:238,optH:22,listY:272,row:22,foot:96});   /* (the Equip page, its words bigger here: ez) */
  return {x,y:P.y,w,h:P.h}; }

/* ---------- a card as a picture ----------
   Its window, portrait, name, class, level, HP and MP; a tall one (the deck's) also its EXP and who they are.
   Drawn at the screen's own resolution (SC) into a canvas kept for that look (CARD_IMG, the oldest let go). */
const CARD_IMG=new Map();
function ctext(c,t,x,y,l,col,al,bold,w){
  let px=fontPx(wpx(l))/SC; c.font=(bold?'bold ':'')+px+'px '+FONT;
  if(w) while(px>l*0.55&&c.measureText(t).width>w){ px-=0.25; c.font=(bold?'bold ':'')+px+'px '+FONT; }
  c.textAlign=al||'left'; c.fillStyle='#0a0f2a'; c.fillText(t,x+0.8,y+0.8); c.fillStyle=col; c.fillText(t,x,y);
}
function cwrap(c,t,l,w){ const px=fontPx(wpx(l))/SC; c.font=px+'px '+FONT; const out=[]; let line='';
  for(const wd of t.split(' ')){ const u=line?line+' '+wd:wd; if(line&&c.measureText(u).width>w){ out.push(line); line=wd; } else line=u; }
  if(line) out.push(line); return out; }
function cwin(c,x,y,w,h){
  const g=c.createLinearGradient(0,y,0,y+h); g.addColorStop(0,'#6a88dc'); g.addColorStop(0.45,'#33489e'); g.addColorStop(1,'#10164a');
  c.globalAlpha=0.97; c.fillStyle=g; c.beginPath(); c.roundRect(x+1,y+1,w-2,h-2,6); c.fill(); c.globalAlpha=1;
  c.lineWidth=2; c.strokeStyle='#e6eaf6'; c.stroke(); c.lineWidth=1; c.strokeStyle='#0a0f2a'; c.beginPath(); c.roundRect(x-0.5,y-0.5,w+1,h+1,7); c.stroke();
}
function cgauge(c,x,y,w,h,v,max,col,hi){
  c.fillStyle='#0a0f2a'; c.beginPath(); c.roundRect(x-1,y-1,w+2,h+2,(h+2)/2); c.fill();
  c.fillStyle='#262c5c'; c.beginPath(); c.roundRect(x,y,w,h,h/2); c.fill();
  const k=clamp(max?v/max:0,0,1); if(k<=0) return; const g=c.createLinearGradient(0,y,0,y+h); g.addColorStop(0,hi); g.addColorStop(1,col);
  c.fillStyle=g; c.beginPath(); c.roundRect(x,y,Math.max(h,w*k),h,h/2); c.fill();
}
function cardKey(id,w,h){ const M=member(id), im=portraitImg(id);
  return [id,Math.round(w),Math.round(h),shownHp(id),M.maxhp,M.mp,memberMaxMp(id),M.lv,M.xp,M.next,G.party.includes(id),isHurt(id),TEXT_SIZE,PARTY_INFO[id].name,im?(im.src||'c')+im.width:'-'].join('|'); }
function cardImg(id,w,h){
  const key=cardKey(id,w,h); let cv0=CARD_IMG.get(key); if(cv0) return cv0;
  cv0=document.createElement('canvas'); cv0.width=Math.ceil((w+4)*SC); cv0.height=Math.ceil((h+4)*SC);
  const c=cv0.getContext('2d'); c.scale(SC,SC); c.translate(2,2); cardPaint(c,id,w,h);
  CARD_IMG.set(key,cv0); if(CARD_IMG.size>40) CARD_IMG.delete(CARD_IMG.keys().next().value);
  return cv0;
}
function cardPaint(c,id,w,h){
  const M=member(id), away=!G.party.includes(id), hurt=isHurt(id), tall=h>CARD_SHORT+20, grow=Math.max(0,h-CARD_SHORT), ph=CARD.port+grow*0.5, d=ph-CARD.port, cx=w/2, inner=w-24;
  cwin(c,0,0,w,h);
  portFill(id,7,7,w-14,ph,{z:PORT_Z[id]||1},c);
  if(away){ c.fillStyle=hurt?'rgba(60,10,20,.5)':'rgba(10,15,42,.45)'; c.beginPath(); c.roundRect(7,7,w-14,ph,5); c.fill(); }
  ctext(c,PARTY_INFO[id].name,cx,224+d,20,away?'#aab6e8':'#f4f6ff','center',true,w-12);
  ctext(c,MEMBER_CLASS[id]||"",cx,243+d,13,'#ffe08a','center',false,w-12);
  if(away) ctext(c,hurt?"hurt "+(G.allies[id].hurtUntil-G.day)+"d":"at home",cx,267+d,15,hurt?'#ffb0a8':'#aab6e8','center');
  else ctext(c,"Lv."+M.lv,cx,268+d,17,'#f4f6ff','center',true);
  [["HP",shownHp(id)+"/"+M.maxhp,298,'#ffb0a8',shownHp(id),M.maxhp,'#e8504a','#ffa8a0'],["MP",M.mp+"/"+memberMaxMp(id),330,'#a8d8ff',M.mp,memberMaxMp(id),'#4aa8f0','#b0e0ff']].forEach(([lab,v,y,col,a,z,g1,g2])=>{
    ctext(c,lab,12,y+d,12,col,'left',true); c.font='bold '+fontPx(wpx(12))/SC+'px '+FONT;
    ctext(c,v,w-12,y+d,15,'#f4f6ff','right',false,inner-c.measureText(lab).width-5); cgauge(c,12,y+d+5,inner,4,a,z,g1,g2); });
  if(!tall){ ctext(c,"Next "+Math.max(0,M.next-M.xp),cx,358+d,11.5,'#9aa6d8','center',false,inner); return; }
  /* the deck's card, taller: EXP to the next level, and any trouble they're in after a fight */
  ctext(c,"EXP",12,362+d,12,'#ffe08a','left',true); ctext(c,M.xp+" / "+M.next,w-12,362+d,12.5,'#f4f6ff','right',false,inner-34);
  cgauge(c,12,368+d,inner,4,M.xp,M.next,'#f0c84a','#fff0b0');
}
const CARD_SHORT=382;          /* (a card's height on the main screen: homeCard) */

/* ---------- where each card is ---------- */
const DECK_LEAF=[[0,0,0],[-4,4,-2.2],[4,-3,1.9],[-6,7,-3.4],[5,-6,3.1]];       /* each card under the top one: dx, dy, turn (degrees) */
function homeAt(id){ const i=homeRows().indexOf(id); if(i>=0){ const C=homeCard(i); return {...C,r:0}; }
  const C=homeCard(2); return {...C,y:SCREEN_H+40,r:0}; }                       /* (a friend at home: from below) */
function deckAt(d){ const P=SYSW.page, L=DECK_LEAF[Math.min(d,DECK_LEAF.length-1)]; return {x:P.x+L[0],y:P.y+L[1],w:deckW(),h:P.h,r:L[2]}; }
const deckOrder=top=>{ const L=memberOrder(), i=Math.max(0,L.indexOf(top)); return L.slice(i).concat(L.slice(0,i)); };   /* (top first) */
const lerpR=(a,z,e)=>({x:a.x+(z.x-a.x)*e,y:a.y+(z.y-a.y)*e,w:a.w+(z.w-a.w)*e,h:a.h+(z.h-a.h)*e,r:a.r+(z.r-a.r)*e});
const easeIO=t=>t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

/* ---------- the moves between them ---------- */
const LEAF={open:460,close:380,switch:300,tab:260,flip:440,unfold:260,stagger:34};
let leaf=null, leafWas=null;
function leafState(){ return {cards:onHome()?'home':cardMode()?'deck':'none',who:whoId(),tab:sys.tab}; }
/* (called as the menu is drawn: a change starts its move; the screen's own melt is let go, as the cards do it) */
function leafWatch(){
  const now=performance.now(), s={...leafState(),t:now}, a=leafWas&&now-leafWas.t<250?leafWas:null; leafWas=s; if(!a||!WIDE) return;   /* (a menu just opened starts as it is) */
  let kind=null, dir=1;
  if(a.cards==='home'&&s.cards==='deck'||a.cards==='none'&&s.cards==='deck') kind='open';
  else if(a.cards==='deck'&&s.cards==='home') kind='close';
  else if(a.cards==='deck'&&s.cards==='deck'&&a.who!==s.who){ kind='switch'; const L=memberOrder(); dir=(L.indexOf(s.who)-L.indexOf(a.who)+L.length)%L.length===1?1:-1; }
  else if(a.cards==='deck'&&s.cards==='deck'&&a.tab!==s.tab) kind='tab';
  if(!kind) return;
  leaf={kind,t0:performance.now(),from:a.who,to:s.who,dir,snap:kind==='close'&&!!melt};
  if(kind==='open') STATUS_LOOK=STATUS_FIRST;
  if(typeof melt!=='undefined') melt=null;
}
const leafT=()=>leaf?(performance.now()-leaf.t0)/LEAF[leaf.kind]:1;
function leafDone(){ if(leaf&&leafT()>=1+(leaf.kind==='open'?LEAF.unfold/LEAF.open:0)) leaf=null; }
/* how far the page has folded out (1: all the way) */
function unfoldK(){
  if(!leaf) return 1; const now=performance.now()-leaf.t0;
  if(leaf.kind==='open') return easeIO(clamp((now-LEAF.open*0.55)/LEAF.unfold,0,1));
  if(leaf.kind==='switch') return easeIO(clamp((now-LEAF.switch*0.35)/(LEAF.unfold*0.8),0,1));
  if(leaf.kind==='tab') return easeIO(clamp(now/LEAF.tab,0,1));
  return 1;
}
/* every card to draw now, bottom first: {id, R (x,y,w,h, r: turn), alpha} */
function cardsNow(){
  const t=leafT(), out=[];
  if(onHome()&&(!leaf||leaf.kind!=='close')){ homeRows().forEach((id,i)=>{ if(id) out.push({id,R:{...homeCard(i),r:0}}); }); return out; }
  if(!leaf||leaf.kind==='tab'||leaf.kind==='flip'||t>=1&&leaf.kind!=='close'){ const D=deckOrder(whoId()); for(let d=D.length-1;d>=0;d--) out.push({id:D[d],R:deckAt(d)}); return out; }
  if(leaf.kind==='open'||leaf.kind==='close'){
    const top=leaf.kind==='open'?leaf.to:leaf.from, D=deckOrder(top), n=D.length, span=LEAF[leaf.kind]-(n-1)*LEAF.stagger, now=t*LEAF[leaf.kind];
    const L=D.map((id,d)=>{ let k=clamp((now-(n-1-d)*LEAF.stagger)/span,0,1); if(leaf.kind==='close') k=1-clamp((now-d*LEAF.stagger)/span,0,1);
      return {id,d,R:lerpR(homeAt(id),deckAt(d),easeIO(k))}; });
    return L.sort((a,z)=>z.d-a.d);
  }
  /* switch: the top card is drawn off the deck and tucked under, the next comes up */
  const A=deckOrder(leaf.from), Z=deckOrder(leaf.to), e=easeIO(clamp(t,0,1)), s=Math.sin(Math.PI*e), n=A.length;
  const L=A.map(id=>{ const a=A.indexOf(id), z=Z.indexOf(id); const R=lerpR(deckAt(a),deckAt(z),e);
    if(id===leaf.from){ R.x+=-leaf.dir*s*deckW()*0.55; R.y+=s*26; R.r+=-leaf.dir*s*7; }
    if(id===leaf.to){ R.x+=leaf.dir*s*deckW()*0.35; R.y-=s*10; R.r+=leaf.dir*s*4; }
    const z0=id===leaf.from?(e<0.5?-1:n+1):id===leaf.to?(e<0.5?0.5:-1):a*(1-e)+z*e;
    return {id,R,z:z0}; });
  return L.sort((a,b)=>b.z-a.z);
}
/* draw them (c: the scene's canvas b, in its own units; or m, scaled to them first) */
function drawCards(c){
  const L=cardsNow();
  L.forEach(({id,R},j)=>{ const top=j===L.length-1, lit=onHome()&&!leaf&&(sys.focus==='who'?whoId()===id:sys.focus==='sing'&&(singAll(sys.sing.skill)?!isHurt(id):singTarget()===id));
    c.save(); c.translate(R.x+R.w/2,R.y+R.h/2); c.rotate(R.r*Math.PI/180);
    if(!onHome()||leaf){ c.shadowColor='rgba(4,6,20,.55)'; c.shadowBlur=10*SC*(top?1.4:1); c.shadowOffsetY=3*SC; }      /* (shadows are in the screen's px, whatever the canvas's scale) */
    if(lit){ c.shadowColor='rgba(255,214,110,.95)'; c.shadowBlur=14*SC; c.shadowOffsetY=0; c.fillStyle='#ffe08a'; c.beginPath(); c.roundRect(-R.w/2,-R.h/2,R.w,R.h,6); c.fill(); }
    c.drawImage(cardImg(id,R.w,R.h),-R.w/2-2,-R.h/2-2,R.w+4,R.h+4); c.shadowColor='transparent';
    if(lit){ c.strokeStyle='#ffe08a'; c.lineWidth=2.4; c.beginPath(); c.roundRect(-R.w/2+1,-R.h/2+1,R.w-2,R.h-2,6); c.stroke(); }
    c.restore(); });
}
/* after the menu's drawn: the page beyond its fold is taken away again (the blurred map and the cards put back over
   it), with a shadow along the fold; closing, the page as it was folds back into the deck */
function cardsAfter(){
  if(!WIDE||G.scene!=='sys'||!leaf) return;
  if(!cardMode()&&!onHome()){ leaf=null; return; }                  /* (a page with no cards, the Heartwood's: nothing of theirs to finish) */
  const Q=cardPanel(), k=unfoldK(), t=leafT(), T=m.getTransform();
  const cover=(x0,x1,draw)=>{ m.save(); m.beginPath(); m.rect(x0*SC,(Q.y-6)*SC,(x1-x0)*SC,(Q.h+12)*SC); m.clip(); drawMenuBack(); draw&&draw(); m.save(); m.scale(SC,SC); drawCards(m); m.restore(); m.restore(); };
  if(leaf.kind==='flip'){                                     /* the page folds to the deck, the other look unfolds */
    if(t<0.5){ const e=easeIO(t*2), w=Q.w*(1-e);
      cover(Q.x-2,Q.x+Q.w+8,()=>{ if(w<1) return; m.save(); m.setTransform(1,0,0,1,0,0); m.drawImage(FLIP_CV,0,0,FLIP_CV.width,FLIP_CV.height,(Q.x+sceneX())*SC,(Q.y+sceneOff()-4)*SC,w*SC,FLIP_CV.height);
        const g=m.createLinearGradient((Q.x+sceneX())*SC,0,(Q.x+sceneX()+w)*SC,0); g.addColorStop(0,'rgba(4,6,20,0)'); g.addColorStop(1,'rgba(4,6,20,'+(0.55*e)+')');
        m.fillStyle=g; m.fillRect((Q.x+sceneX())*SC,(Q.y+sceneOff())*SC,w*SC,Q.h*SC); m.restore(); }); }
    else { const ex=Q.x+Q.w*easeIO((t-0.5)*2); if(ex<Q.x+Q.w-0.5){ cover(ex,Q.x+Q.w+8);
      const g=m.createLinearGradient((ex-22)*SC,0,ex*SC,0); g.addColorStop(0,'rgba(4,6,20,0)'); g.addColorStop(1,'rgba(4,6,20,.5)');
      m.fillStyle=g; m.fillRect((ex-22)*SC,Q.y*SC,22*SC,Q.h*SC); m.fillStyle='rgba(230,234,246,.8)'; m.fillRect((ex-1)*SC,Q.y*SC,1.5*SC,Q.h*SC); } }
    leafDone(); return; }
  if(leaf.kind==='close'){ const e=easeIO(clamp(t*1.8,0,1));
    cover(Q.x-4,Q.x+Q.w+6,()=>{ if(!leaf.snap||e>=1) return; m.save(); m.globalAlpha=1-e*0.6;
      m.drawImage(MELT_CV,Q.x*SC+T.e,(Q.y-4)*SC+T.f,Q.w*SC,(Q.h+8)*SC,Q.x*SC,(Q.y-4)*SC,Q.w*SC*(1-e),(Q.h+8)*SC); m.restore(); });
    leafDone(); return; }
  if(k<1){ const ex=Q.x+Q.w*k; cover(ex,Q.x+Q.w+8);
    if(k>0){ const g=m.createLinearGradient((ex-22)*SC,0,ex*SC,0); g.addColorStop(0,'rgba(4,6,20,0)'); g.addColorStop(1,'rgba(4,6,20,.5)');      /* (the fold) */
      m.fillStyle=g; m.fillRect((ex-22)*SC,Q.y*SC,22*SC,Q.h*SC); m.fillStyle='rgba(230,234,246,.8)'; m.fillRect((ex-1)*SC,Q.y*SC,1.5*SC,Q.h*SC); } }
  leafDone();
}
/* a tap on the deck deals the next card to the top */
function cardDeckTouch(x,y){ const D=deckAt(0); if(cardMode()&&x>=D.x-8&&x<=D.x+D.w&&y>=D.y&&y<=D.y+D.h){ stepWho(1); return true; } return false; }

/* ---------- the page's heading, beside the deck ---------- */
function cardHeader(P,t){
  const id=whoId(), many=memberOrder().length>1;
  WS(t,P.x+16,P.y+34,22,'#f4f6ff','left',true);
  if(many) WS(HT("◀  ▶  or tap the cards","◀  ▶"),P.x+P.w-14,P.y+32,t==='Status'?13:15,'#c8d4ff','right',true);
  const sub=t==='Skills'||t==='Equip'?"":PARTY_INFO[id].role;          /* (whose it is shows on their card: the user, Dec 17) */
  if(sub) WSfit(sub,P.x+16,P.y+58,P.w-32,14,'#ffe08a','left');
}

/* ---------- Status beside the deck (redone Dec 17, the user: the Effects bigger, with what the trees give) ----------
   The stats down the left (SCOL: how much of the page), compact; Bars: each with its bar (theirs gold, their gear's
   green), Radar: the shape of their five, the picked stat's value under it. Down the right, Effects in three groups:
   their gear's, their Skill Tree's (its stat bonuses too) and the Heartwood's (the whole party's). The words for the
   picked row in a short window at the foot. */
const SROW={top:84,h:24,foot:60}, SCOL=0.45;
const statMax=k=>({hp:300,mp:120}[k]||80);
function statusRows(){ return STATS.map(k=>({stat:k})).concat([{crit:true},{rename:true}]); }
function statusRowY(P,i){ return P.y+SROW.top+i*SROW.h; }
const statusColW=P=>Math.round(P.w*SCOL);
function statusLay(P){ const fy=P.y+P.h-SROW.foot-6, ex=P.x+statusColW(P)+4; return {fy,ex,ey:P.y+SROW.top-4,ew:P.x+P.w-10-ex,eh:fy-6-(P.y+SROW.top-4)}; }
function statusTouch(x,y){ const P=sysPage(), n=statusRows().length;
  if(inRect(flipBtn(P),x,y)){ statusFlip(); return; }
  if(x>P.x+statusColW(P)) return;
  if(STATUS_LOOK==='radar'){ const i=radarRowAt(P,x,y); if(i>=0){ if(sys.focus==='list'&&sys.idx===i) sysActivate(i); else sys.idx=i; } return; }
  const i=Math.floor((y-P.y-SROW.top)/SROW.h); if(i>=0&&i<n){ if(sys.idx===i&&statusRows()[i].rename) sysActivate(i); else sys.idx=i; } }
/* the three groups of what they have going for them, as lines of words */
function sumFx(list){ const o={}; list.forEach(fx=>Object.entries(fx||{}).forEach(([k,v])=>{ o[k]=Array.isArray(v)?(o[k]||[]).concat(v):(o[k]||0)+v; })); return o; }
const fxLines=fx=>Object.keys(fx).length?fxWords(fx).replace(/\.$/,'').split('. '):[];
function statusGroups(id){
  const gear=memberEffects(id,true).map(e=>e.t);
  const tree=typeof treeNodes==='function'?fxLines(sumFx(treeNodes(id).filter(x=>treeOf(id)[x.id]).map(x=>x.fx))):[];
  const hw=typeof hwRootNodes==='function'?fxLines(sumFx(hwRootNodes().filter(x=>hwRoots()[x.id]).map(x=>x.fx))):[];
  return [["From gear",gear,'#c8f0b0'],["From the Skill Tree",tree,'#a8ffe8'],["From the Heartwood",hw,'#ffe08a']].filter((g,i)=>i<2||hwPlanted()); }      /* (nothing about the Heartwood before it's planted) */
function drawStatusPanel(){
  const P=sysPage(), T=SYSW.tab, I=SYSW.info, id=whoId(), M=member(id), R=statusRows(), Ly=statusLay(P), radar=STATUS_LOOK==='radar', CW=statusColW(P);
  drawCards(b); rpgWin(P); { const B0=sysBackBtn(), J=B0?{...I,h:B0.y-6-I.y}:I; rpgWin(J); if(B0) rpgWin(B0); drawSysTabs(T); drawSysInfo(J); }
  b.fillStyle='rgba(10,15,42,.35)'; b.beginPath(); b.roundRect(Ly.ex,Ly.ey,Ly.ew,Ly.eh,6); b.fill();
  { const F0=flipBtn(P); winButton(F0.x,F0.y,F0.w,F0.h,false); }
  rpgWin({x:P.x+6,y:Ly.fy,w:P.w-12,h:SROW.foot});
  const vx=P.x+128, bx=P.x+136, bw=CW-136-34;
  if(radar) drawRadarBack(P,id,R);
  else R.forEach((r,i)=>{ const y=statusRowY(P,i), sel=sys.idx===i;
    if(sel){ b.fillStyle='rgba(150,180,255,.28)'; b.beginPath(); b.roundRect(P.x+8,y,CW-8,SROW.h-2,5); b.fill(); b.strokeStyle='rgba(255,224,138,.65)'; b.lineWidth=1.2; b.stroke(); }
    if(r.rename) return;
    if(r.crit){ cbar(b,bx,y+9,bw,6,critBase(id),0.4,0,'#ff9a3a','#ffd0a0'); return; }
    const v=statOf(id,r.stat), eb=equipBonus(id,r.stat); cbar(b,bx,y+9,bw,6,v,statMax(r.stat),eb,'#f0c84a','#fff0b0'); });
  blit();
  const ws=TAB_WORDS(T); drawSysInfoText(sysBackBtn()?{...I,h:sysBackBtn().y-6-I.y}:I); ws();
  cardHeader(P,'Status');
  { const F0=flipBtn(P); WSfit((padOn()?PADCH.square+" ":IS_TOUCH?"":"O: ")+(radar?"Bars":"Radar"),F0.x+F0.w/2,F0.y+F0.h/2+5.5,F0.w-10,13.5,'#ffe08a','center',true); }
  if(radar) drawRadarText(P,id,R);
  else R.forEach((r,i)=>{ const y=statusRowY(P,i)+16, sel=sys.idx===i;
    if(r.rename){ WSfit("✎  Rename "+PARTY_INFO[id].name,P.x+20,y,CW-30,13,'#ffe08a','left',sel); return; }
    if(r.crit){ WS("Crit",P.x+20,y,13,'#e4e8ff','left',sel); WS(critText(critBase(id)),vx,y,13.5,'#ffffff','right',true); return; }
    const v=statOf(id,r.stat), eb=equipBonus(id,r.stat);
    WS(STAT_NAME[r.stat],P.x+20,y,13,'#e4e8ff','left',sel);
    WS(r.stat==='hp'?M.hp+"/"+v:r.stat==='mp'?M.mp+"/"+v:String(v),vx,y,13.5,'#ffffff','right',true);
    if(eb) WS("+"+eb,P.x+CW-2,y,12,'#b8f0a0','right',true); });
  /* Effects: three groups, in two columns when they run long */
  WS("Effects",Ly.ex+12,Ly.ey+20,15,'#f4f6ff','left',true);
  /* (all one size; a long one wraps onto more lines; when they're more than the panel holds, the whole list scrolls up
     slowly like a film's credits, waits at the end and starts again: the user, Dec 17) */
  const Gs=statusGroups(id), lh=15.5, top=Ly.ey+30, bot=Ly.ey+Ly.eh-6, x=Ly.ex+12, cw=Ly.ew-24, lines=[];
  Gs.forEach(([h,L,col],gi)=>{ if(gi) lines.push({gap:true}); wideLines(h,12,cw).forEach(t=>lines.push({h:t,col}));
    (L.length?L:["None yet"]).forEach(t=>wideLines("· "+t,12,cw-6).forEach((ln,k)=>lines.push({t:(k?"   ":"")+ln,col:L.length?col:'#7c84b0'}))); });
  const H0=lines.length*lh, C=creditsAt('st:'+id,H0-(bot-top));
  clipTo(m,Ly.ex+4,top,Ly.ew-8,bot-top); m.globalAlpha=C.a;
  lines.forEach((e,k)=>{ const y=top+12+k*lh-C.off; if(e.gap||y<top-lh||y>bot+lh) return; if(e.h) WS(e.h,x,y,12,e.col,'left',true); else WS(e.t,x+4,y,12,e.col,'left'); });
  m.globalAlpha=1; unclip(m);
  /* the highlighted row, in words */
  const f=sysFoot(); if(f){ WS(f[0],P.x+18,Ly.fy+21,14,'#f4f6ff','left',true); wideLines(f[1],12.5,P.w-36).slice(0,2).forEach((ln,i)=>WS(ln,P.x+18,Ly.fy+39+i*15,12.5,'#c8d4ff')); }
  if(G.msgT>0) WSfit(G.msg,P.x+P.w/2,Ly.ey-8,P.w-30,13,'#ffe08a','center');
}
/* how far a list taller than its window (by over px) has scrolled, credits-style: still for SCROLL_WAIT, up at CREDIT_PX
   px a ms to its end, still again, then a fade back to the top (a: how faded); each list its own clock from when it's shown */
const CREDITS={}, CREDIT_PX=0.018, CREDIT_FADE=350;
function creditsAt(key,over){ if(over<=0) return {off:0,a:1};
  const now=performance.now(); if(!CREDITS[key]||now-CREDITS[key].seen>500) CREDITS[key]={t0:now}; CREDITS[key].seen=now;
  const run=over/CREDIT_PX, span=SCROLL_WAIT*2+run+CREDIT_FADE, q=(now-CREDITS[key].t0)%span;
  return {off:clamp((q-SCROLL_WAIT)/run,0,1)*over,a:q>span-CREDIT_FADE?(span-q)/CREDIT_FADE:Math.min(1,0.2+q/CREDIT_FADE)}; }
/* a line of words in a width (size: as WS): as it is if it fits; else after SCROLL_WAIT it slides along to its end,
   waits, and starts again (each line its own clock, from when it's first shown) */
const SLIDE_T={}, SLIDE_PX=0.03;
function slideText(key,t,x,y,w,size,col,bold){
  const tw=TW(t,wpx(size),bold); if(tw<=w){ WS(t,x,y,size,col,'left',bold); return; }
  const now=performance.now(); if(!SLIDE_T[key]||now-SLIDE_T[key].seen>500) SLIDE_T[key]={t0:now}; SLIDE_T[key].seen=now;
  const over=tw-w+6, run=over/SLIDE_PX, span=SCROLL_WAIT*2+run, q=(now-SLIDE_T[key].t0)%span, dx=clamp((q-SCROLL_WAIT)/run,0,1)*over;
  clipTo(m,x,y-size*1.4,w,size*2); WS(t,x-dx,y,size,col,'left',bold); unclip(m); }
/* a stat's bar: what's theirs in gold, what their gear adds after it in green */
function cbar(c,x,y,w,h,v,max,gear,col,hi){
  cgauge(c,x,y,w,h,v-gear,max,col,hi);
  if(gear>0){ const a=clamp((v-gear)/max,0,1), z=clamp(v/max,0,1); if(z>a){ c.fillStyle='#8fe07a'; c.beginPath(); c.roundRect(x+w*a,y,w*(z-a),h,[0,h/2,h/2,0]); c.fill(); } }
}
/* the tabs' words (drawSys's, for this page drawn on its own) */
const TAB_WORDS=T=>()=>SYSTABS.forEach((n,i)=>TS(n,T.x+T.w/2,T.y+i*T.step+T.h/2+5.5,wpx(16),i===sys.tab?'#ffe08a':sys.prune&&!['Skill Tree','Heartwood'].includes(n)?'#6a7090':'#e4e8ff','center',i===sys.tab));

/* ---------- the radar look: Strength, Agility, Defense, Intelligence and Luck as a shape (in the left column) ---------- */
const RADAR_K=['str','agi','def','int','luk'];
function radarGeo(P){ const CW=statusColW(P), r=Math.min(84,CW/2-46), cx=P.x+8+CW/2, cy=P.y+SROW.top+r+28; return {cx,cy,r}; }
const radarPt=(G0,i,k)=>{ const a=-Math.PI/2+i*TAU/RADAR_K.length; return [G0.cx+Math.cos(a)*G0.r*k,G0.cy+Math.sin(a)*G0.r*k]; };
/* tapping it: a stat's point, or the words under it (the row picked) */
function radarRowAt(P,x,y){
  const G0=radarGeo(P); let best=-1, bd=30; RADAR_K.forEach((k,j)=>{ const [px,py]=radarPt(G0,j,1.1), d=Math.hypot(x-px,y-py); if(d<bd){ bd=d; best=STATS.indexOf(k); } }); return best; }
function drawRadarBack(P,id,R){
  const G0=radarGeo(P), n=RADAR_K.length, sel=R[sys.idx]&&R[sys.idx].stat;
  for(let ring=1;ring<=4;ring++){ b.beginPath(); for(let i=0;i<=n;i++){ const [x,y]=radarPt(G0,i%n,ring/4); i?b.lineTo(x,y):b.moveTo(x,y); }
    b.strokeStyle='rgba(200,212,255,'+(ring===4?.45:.18)+')'; b.lineWidth=1; b.stroke(); }
  RADAR_K.forEach((k,i)=>{ const [x,y]=radarPt(G0,i,1); b.strokeStyle=k===sel?'rgba(255,224,138,.9)':'rgba(200,212,255,.25)'; b.lineWidth=k===sel?2:1; b.beginPath(); b.moveTo(G0.cx,G0.cy); b.lineTo(x,y); b.stroke(); });
  const shape=(f,fill,line)=>{ b.beginPath(); RADAR_K.forEach((k,i)=>{ const [x,y]=radarPt(G0,i,clamp(f(k)/statMax(k),0.04,1)); i?b.lineTo(x,y):b.moveTo(x,y); }); b.closePath();
    if(fill){ b.fillStyle=fill; b.fill(); } if(line){ b.strokeStyle=line; b.lineWidth=2; b.stroke(); } };
  shape(k=>statOf(id,k),'rgba(143,224,122,.28)','rgba(143,224,122,.9)');                 /* (with their gear) */
  shape(k=>statOf(id,k)-equipBonus(id,k),'rgba(240,200,74,.42)','#ffe08a');              /* (their own) */
  RADAR_K.forEach((k,i)=>{ const [x,y]=radarPt(G0,i,clamp(statOf(id,k)/statMax(k),0.04,1)); b.fillStyle=k===sel?'#ffffff':'#ffe08a'; b.beginPath(); b.arc(x,y,k===sel?4:2.6,0,TAU); b.fill(); });
  b.fillStyle='#ffe08a'; b.fillRect(P.x+18,P.y+SROW.top-2,8,8); b.fillStyle='#8fe07a'; b.fillRect(P.x+18,P.y+SROW.top+13,8,8);   /* (the key) */
}
function drawRadarText(P,id,R){
  const G0=radarGeo(P), M=member(id), CW=statusColW(P);
  RADAR_K.forEach((k,i)=>{ const [x,y]=radarPt(G0,i,1.26), sel=R[sys.idx]&&R[sys.idx].stat===k;
    WS(STAT_NAME[k].slice(0,3)+" "+statOf(id,k),x,y+5,12,sel?'#ffe08a':'#c8d4ff','center',true); });
  WS("their own",P.x+30,P.y+SROW.top+6,11,'#aab6e8'); WS("with gear",P.x+30,P.y+SROW.top+21,11,'#aab6e8');
  /* the row picked, under the shape (HP, MP, crit and renaming aren't on it) */
  const r=R[sys.idx], y=G0.cy+G0.r+50, cx=P.x+8+CW/2;
  if(r){ let t=""; if(r.rename) t="✎  Rename "+PARTY_INFO[id].name; else if(r.crit) t="Crit rate  "+critText(critBase(id));
    else { const v=statOf(id,r.stat), eb=equipBonus(id,r.stat); t=STAT_NAME[r.stat]+"  "+(r.stat==='hp'?M.hp+"/"+v:r.stat==='mp'?M.mp+"/"+v:v)+(eb?"  (+"+eb+" gear)":""); }
    WSfit(t,cx,y,CW-20,14,'#ffe08a','center',true); WS("▲ ▼",cx,y+18,11,'#8a94c4','center'); }
}
