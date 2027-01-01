/* ================================================================
   THE PICNIC BASKET (Dec 30, 2026; the user's idea, after the food sack in Tales of Phantasia)
   Food that's no use in a fight can be packed in it (Items > Picnic Basket). It holds up to BASKET_MAX points of HP and as many
   of MP; a point is 1% of one person's HP (or MP). What a food gives it is BASKET_K times what it heals, and one that heals
   everyone counts for BASKET_ALL people first. As time goes by out on the map (and when it's passed some other way, fishing,
   waiting, travelling by the map) whoever's out with Kaitlyn gets back up to BASKET_RATE points of each an hour of the game's
   day, each point out of the basket, and nothing's used on anyone who has all theirs. It's always with her; indoors and where the
   clock stands still too, at the same pace. Not in the opening, the ending, or while Kaitlyn's away.
   G.basket {hp, mp, top, inn, at} (save key `pb`: hp, mp, how much was in it when it was last packed, and the last BASK_SLOTS.length
   foods packed, which are the ones seen in it, fewer as they're eaten). Its page is an Items kind of its own ('picnic' in ITEM_CATS):
   the basket itself, open (`python tools/build_basket.py`), and the list of what can go in. Confirm picks a food, once for each of it
   (and once more puts them back); Pack, or going back with something picked, asks once, and they all drop in together (BASK.fly).
   ================================================================ */
const BASKET_MAX=1000, BASKET_K=1.5, BASKET_ALL=4, BASKET_RATE=20;      /* (20 since Dec 31, the user's; it was 10) */
const BASKW={
  pack:n=>n?"Pack "+n:"Pack", ask:n=>n===1?"Put it in the basket?":n===2?"Put both in the basket?":"Put all "+n+" in the basket?", yes:"Yes, pack ", it:"it", them:"them", no:"Not yet", back:"Put ", backEnd:" back", none:"Pick some food first.", packedAll:(n,w)=>"Packed "+n+" things: "+w+".",
  packed:(n,w)=>"Packed the "+n+": "+w+".",
  full:"The basket's full.", fullOf:w=>"There's no room for more "+w+".",
  gives:w=>"In the basket: "+w+".", fits:w=>" Only "+w+" of it fits.",
  empty:"The picnic basket's empty.", out:w=>"The picnic basket has no "+w+" left."};
const BASK={f:{},show:null,walk:false,pick:{},seq:[],of:null,fly:[],hop:0};
const basket=()=>G.basket||(G.basket={hp:0,mp:0});
/* what a food puts in it, or null for anything that can't go in */
function basketWorth(k){ const g=GOODS[k], e=g&&goodEffect(k); if(!g||g.kind!=='food'||!e||fightOK(k)) return null;
  const v=q=>Math.round(((e[q]||0)+(e[q+'All']||0)*BASKET_ALL)*BASKET_K), hp=v('hp'), mp=v('mp'); return hp||mp?{hp,mp}:null; }
const basketFoods=()=>goodsList().filter(k=>basketWorth(k));
const basketWords=w=>listAnd([w.hp&&"+"+w.hp+"% HP",w.mp&&"+"+w.mp+"% MP"].filter(Boolean));
/* what's picked to go in (forgotten when the menu's closed, and never more than she has) */
function basketPicks(){ if(BASK.of!==sys){ BASK.of=sys; BASK.pick={}; BASK.seq=[]; }
  if(BASK.seq.length&&BASK.seq.some(k=>BASK.pick[k]>(G.goods[k]||0))){ const n={}; BASK.seq=BASK.seq.filter(k=>(n[k]=(n[k]||0)+1)<=(G.goods[k]||0)); BASK.pick={}; BASK.seq.forEach(k=>BASK.pick[k]=(BASK.pick[k]||0)+1); }
  return BASK.seq; }
const basketPicked=k=>{ basketPicks(); return BASK.pick[k]||0; };
const basketSum=()=>basketPicks().reduce((s,k)=>{ const w=basketWorth(k)||{hp:0,mp:0}; s.hp+=w.hp; s.mp+=w.mp; return s; },{hp:0,mp:0});
const basketRoom=()=>{ const s=basketSum(), K=basket(); return {hp:Math.max(0,Math.ceil(BASKET_MAX-K.hp-s.hp)),mp:Math.max(0,Math.ceil(BASKET_MAX-K.mp-s.mp))}; };
const basketFits=w=>{ const r=basketRoom(); return {hp:Math.min(w.hp,r.hp),mp:Math.min(w.mp,r.mp)}; };
/* confirm on a food: one more of it, or, once they're all picked (or there's no room for another), none */
function basketPick(k){ const w=basketWorth(k); if(!w||!(G.goods[k]>0)) return; const n=basketPicked(k), f=basketFits(w);
  if(n<G.goods[k]&&(f.hp>0||f.mp>0)){ BASK.pick[k]=n+1; BASK.seq.push(k); sfxAt('basket_pick'); return; }
  if(n){ delete BASK.pick[k]; BASK.seq=BASK.seq.filter(q=>q!==k); sfxAt('menu_cancel'); return; }
  const r=basketRoom(); say(w.hp&&w.mp||r.hp<=0&&r.mp<=0?BASKW.full:BASKW.fullOf(w.hp?"HP":"MP")); sfxAt('cant_do_that'); }
function basketAsk(){ if(!basketPicks().length){ say(BASKW.none); sfxAt('cant_do_that'); return; } sys.pack={idx:0}; sfxAt('menu_confirm'); }
/* and in they all go */
function basketPack(){ const L=basketPicks().slice(), K=basket(), R=sysRows().rows, had={hp:K.hp,mp:K.mp}, now=Date.now(), gap=Math.min(BASK_GAP,1100/Math.max(1,L.length)); sys.pack=null; if(!L.length) return;
  const inn=basketIn().slice(); K.at=(K.at||0)%BASK_SLOTS.length; BASK.fly=[];
  L.forEach((k,i)=>{ const w=basketWorth(k), j=R.findIndex(r=>r.good===k), C=j>=0?itemCell(j):null, P=SYSW.page, s=inn.length<BASK_SLOTS.length?inn.length:K.at++%BASK_SLOTS.length, h0=K.hp, m0=K.mp;
    G.goods[k]--; if(G.goods[k]<=0) delete G.goods[k]; K.hp=Math.min(BASKET_MAX,K.hp+w.hp); K.mp=Math.min(BASKET_MAX,K.mp+w.mp); inn[s]=k;
    BASK.fly.push({k,s,hp:K.hp-h0,mp:K.mp-m0,t0:now+i*gap,n:i,x:C?C.x+16:P.x+P.w/2,y:C?clamp(C.y+10,P.y+basketTop(),P.y+P.h-footH()-10):P.y+P.h/2}); });
  K.inn=inn; K.top=K.hp+K.mp; BASK.pick={}; BASK.seq=[]; const f={hp:Math.round(K.hp-had.hp),mp:Math.round(K.mp-had.mp)};
  say(L.length===1?BASKW.packed(GOODS[L[0]].name,basketWords(f)):BASKW.packedAll(L.length,basketWords(f))); sys.idx=clamp(sys.idx,0,Math.max(0,sysRows().rows.length-1)); sysSee(sys.idx); autoSave(); }
/* the foods seen in it: fewer as it empties */
const basketIn=()=>{ const K=basket(), full=K.hp+K.mp; if(full<=0) return []; if(!K.inn||!K.inn.length) K.inn=Object.keys(GOODS).filter(k=>basketWorth(k)).slice(0,5);
  const L=K.inn.filter(k=>GOODS[k]); return L.slice(0,Math.max(1,Math.ceil(L.length*Math.min(1,full/(K.top||full))))); };
/* min of the game's minutes go by: whoever needs it gets a little back */
const basketOn=()=>!!(G.basket&&(G.basket.hp>0||G.basket.mp>0))&&!openingOn()&&!endingOn()&&!(typeof withoutKait==='function'&&withoutKait())&&!B;
function basketTick(min){ if(!(min>0)||!basketOn()) return; const K=G.basket, pts=BASKET_RATE*Math.min(min,1440)/60, had={hp:K.hp,mp:K.mp}, inn=basketIn(); let who=null;
  G.party.forEach(id=>{ const M=member(id); if(!M||M.hp<=0||typeof isHurt==='function'&&isHurt(id)) return; const F=BASK.f[id]||(BASK.f[id]={hp:0,mp:0});
    for(const q of ['hp','mp']){ const max=q==='hp'?M.maxhp:memberMaxMp(id), need=max-M[q]; if(need<=0||!(max>0)||K[q]<=0){ F[q]=0; continue; }
      F[q]+=max*pts/100; let n=Math.min(Math.floor(F[q]),Math.ceil(need)); if(n<1) continue;
      const have=K[q]*max/100; if(n>have) n=Math.max(1,Math.floor(have));          /* (the last crumbs: a whole point of it, never less) */
      F[q]=Math.max(0,F[q]-n); M[q]=Math.min(max,M[q]+n); K[q]=Math.max(0,K[q]-n*100/max); if(K[q]<0.05) K[q]=0; who=id; } });
  if(who&&typeof wbEaten==='function'){ const left=basketIn().length; for(let i=inn.length-1;i>=left;i--) wbEaten(inn[i],i,who); }          /* (what's finished hops to whoever had the last of it: 137-walk-bars.js) */
  const gone=['hp','mp'].filter(q=>had[q]>0&&K[q]<=0); if(gone.length) say(K.hp<=0&&K.mp<=0?BASKW.empty:BASKW.out(gone[0].toUpperCase())); }

/* ---------- its page ---------- */
ITEM_CATS.splice(1,0,{id:'picnic',name:"Picnic Basket",about:"Food packed here heals the team bit by bit",none:"No food to pack: dishes and café food go in here."});
const basketPage=()=>sysTab()==='Items'&&sys.cat==='picnic';
itemRowsRaw=(was=>function(cat){ return cat==='picnic'?byKind(basketFoods()).map(k=>({good:k,basket:true})):was.apply(this,arguments); })(itemRowsRaw);
itemInfo=(was=>function(r){ const I=was.apply(this,arguments); if(!r.basket) return I; const g=GOODS[r.good], w=basketWorth(r.good); if(!w) return I;
  const f=basketFits(w), part=[f.hp<w.hp&&f.hp>0&&f.hp+"% HP",f.mp<w.mp&&f.mp>0&&f.mp+"% MP"].filter(Boolean), no=[w.hp&&f.hp<=0&&"HP",w.mp&&f.mp<=0&&"MP"].filter(Boolean);
  return {...I,desc:BASKW.gives(basketWords(w))+(part.length?BASKW.fits(listAnd(part)):"")+(no.length?" "+(no.length>1?BASKW.full:BASKW.fullOf(no[0])):"")+(g.flavor?" "+g.flavor:"")}; })(itemInfo);
itemActivate=(was=>function(R){ if(R&&R.basket){ basketPick(R.good); return; } return was.apply(this,arguments); })(itemActivate);
/* the top of the page: the basket, and beside it how full it is and the Pack button */
let IMG_BASKET=null; const basketImg=()=>{ if(!IMG_BASKET) IMG_BASKET=fetchImg('assets/menus/picnic_basket.webp'); return imgOk(IMG_BASKET)?IMG_BASKET:null; };
/* where a food sits in it (its middle, its size, how it leans), in shares of the picture; and the order they fill it */
const BASK_SLOTS=[[.40,.585,.25,-.10],[.61,.585,.25,.12],[.235,.585,.23,.10],[.775,.585,.23,-.08],[.51,.51,.24,.05],[.32,.505,.23,-.14],[.70,.505,.23,.10],[.205,.525,.20,-.05],[.815,.525,.20,.12],[.42,.435,.22,.10],[.61,.435,.22,-.10],[.27,.44,.20,.06],[.75,.44,.20,-.06],[.51,.605,.23,0]];
const BASK_FLY=420, BASK_GAP=85;
const basketSize=()=>WIDE?132:112, basketTop=()=>34+basketSize()+10;
function basketLay(){ const P=SYSW.page, s=basketSize(), x=P.x+12, y=P.y+34, bx=x+s+16, w=P.x+P.w-14-bx, st=WIDE?40:36;
  return {pic:{x,y,s},bars:['hp','mp'].map((q,i)=>({q,x:bx,y:y+2+i*st,w:Math.min(w,300)})),btn:{x:bx,y:y+2+2*st+(WIDE?6:4),w:Math.min(w,WIDE?190:110),h:WIDE?32:28}}; }
const flyK=(f,now)=>(now-f.t0)/BASK_FLY;
function drawBasketBack(){ const K=basket(), now=Date.now(), L=basketLay(), im=basketImg(), up=BASK.fly.filter(f=>flyK(f,now)<1);
  if(BASK.fly.length&&!up.length&&now-BASK.fly[BASK.fly.length-1].t0>BASK_FLY+400) BASK.fly=[];
  /* the bars go by what's landed */
  const got={hp:K.hp,mp:K.mp}; up.forEach(f=>{ got.hp-=f.hp; got.mp-=f.mp; });
  const S=BASK.show&&now-BASK.show.at<400?BASK.show:(BASK.show={hp:got.hp,mp:got.mp,at:now}), dt=now-S.at; S.at=now; const add=basketSum();
  for(const B0 of L.bars){ const q=B0.q; S[q]+=(got[q]-S[q])*Math.min(1,dt/140); if(Math.abs(got[q]-S[q])<0.5) S[q]=got[q];
    const col=q==='hp'?['#e8504a','#ffa8a0']:['#4aa8f0','#b0e0ff'], y=B0.y+20; if(add[q]>0&&!up.length) gauge(B0.x,y,B0.w,7,Math.min(BASKET_MAX,S[q]+add[q]),BASKET_MAX,q==='hp'?'#7a4650':'#3c5a80',q==='hp'?'#a86a70':'#6a8ab0');
    if(add[q]>0&&!up.length){ const w=B0.w*S[q]/BASKET_MAX; if(w>=1){ b.fillStyle=col[0]; b.fillRect(B0.x,y,w,7); b.fillStyle=col[1]; b.fillRect(B0.x,y,w,2); } } else gauge(B0.x,y,B0.w,7,S[q],BASKET_MAX,...col); }
  const n=basketPicks().length; rpgWin(L.btn); if(!n){ b.fillStyle='rgba(8,12,36,.5)'; b.beginPath(); b.roundRect(L.btn.x,L.btn.y,L.btn.w,L.btn.h,6); b.fill(); }
  if(!im) return;
  const {x,y,s}=L.pic, iw=im.naturalWidth/2, ih=im.naturalHeight; let give=0;
  /* (it gives a little under each thing that lands) */
  BASK.fly.forEach(f=>{ const t=(now-f.t0-BASK_FLY)/200; if(t>=0&&t<1) give=Math.max(give,Math.sin(t*Math.PI)); });
  const h=s*(1-0.022*give), w=s*(1+0.014*give), x0=x-(w-s)/2, y0=y+s-h, at=(sx,sy)=>[x0+sx*w,y0+sy*h];
  const food=(k,cx,cy,q,a)=>{ b.save(); b.translate(cx,cy); b.rotate(a); drawGoodIcon(b,k,0,0,q); b.restore(); };
  b.drawImage(im,0,0,iw,ih,x0,y0,w,h);
  const inn=basketIn(), wait=new Set(BASK.fly.filter(f=>flyK(f,now)<1).map(f=>f.s)), rows=inn.map((k,i)=>({k,i,S:BASK_SLOTS[i]})).filter(o=>o.S&&!wait.has(o.i)), air=[];
  up.forEach(f=>{ const t=flyK(f,now); if(t<0) return; const D=BASK_SLOTS[f.s], [ex,ey]=at(D[0],D[1]), cx=f.x+(ex-f.x)*0.75, cy=y-s*0.42, u=1-t, px=u*u*f.x+2*u*t*cx+t*t*ex, py=u*u*f.y+2*u*t*cy+t*t*ey, o={k:f.k,S:D,x:px,y:py,q:D[2]*s*(1+0.4*Math.sin(t*Math.PI)),a:D[3]+(1-t)*(f.n%2?-1.6:1.6),i:f.s};
    if(t>0.55) rows.push(o); else air.push(o); });
  rows.sort((p,q)=>p.S[1]-q.S[1]||p.i-q.i).forEach(o=>{ if(o.x!==undefined){ food(o.k,o.x,o.y,o.q,o.a); return; } const [cx,cy]=at(o.S[0],o.S[1]), f=BASK.fly.find(f=>f.s===o.i), t=f?(now-f.t0-BASK_FLY)/220:1; food(o.k,cx,cy-(t<1?Math.sin(t*Math.PI)*s*0.035:0),o.S[2]*s,o.S[3]); });
  b.drawImage(im,iw,0,iw,ih,x0,y0,w,h); air.forEach(o=>food(o.k,o.x,o.y,o.q,o.a));
  BASK.fly.forEach(f=>{ if(!f.heard&&flyK(f,now)>=0.94){ f.heard=1; if(BASK.fly.length<9||f.n%2===0) sfxAt('basket_pack',0.75); } }); }
function drawBasketWords(){ const K=basket(), L=basketLay(), r=sys.focus==='list'&&sysRows().rows[sys.idx], n=basketPicks().length, w=r&&r.basket&&basketWorth(r.good), up=BASK.fly.some(f=>flyK(f,Date.now())<1), f=up?null:n?basketSum():w&&basketFits(w);
  for(const B0 of L.bars){ const q=B0.q, v=Math.round(BASK.show?BASK.show[q]:K[q]), fs=WIDE?16:15, tx=v+" / "+BASKET_MAX+"%"; TS(q.toUpperCase(),B0.x,B0.y+14,fs,q==='hp'?'#ffb0a8':'#a8d8ff',null,true); TS(tx,B0.x+B0.w,B0.y+14,fs-1,'#f4f6ff','right',true);
    const g=f?Math.min(f[q],Math.ceil(BASKET_MAX-K[q])):0; if(g>0) TS("+"+g+"%",B0.x+B0.w,B0.y+(WIDE?39:36),fs-3,'#b8f0a0','right',true); }
  const B1=L.btn, s=sideBtn('square','speed')+BASKW.pack(n); TS(s,B1.x+B1.w/2,B1.y+B1.h/2+5,fitSize(s,WIDE?17:16,B1.w-10,true,9),n?'#ffe08a':'#8a94c4','center',true); }
/* a picked food's row is lit gold */
function drawBasketPicks(cells){ cells.forEach(({r,i})=>{ if(!r.basket||!basketPicked(r.good)) return; const C=itemCell(i); b.fillStyle='rgba(255,212,96,.20)'; b.beginPath(); b.roundRect(C.x+1,C.y+1,C.w-2,C.h-2,4); b.fill(); b.fillStyle='#ffd860'; b.fillRect(C.x+2,C.y+4,2,C.h-8); }); }
/* and the question */
const packRows=()=>{ const it=BASK.seq.length===1?BASKW.it:BASKW.them; return [BASKW.yes+it,BASKW.no,BASKW.back+it+BASKW.backEnd]; };
const packWin=()=>({x:PICK.x,y:PICK.y,w:PICK.w,h:66+packRows().length*PICK.row+12});
function drawPackBack(){ rpgWin(packWin()); winCursor(PICK.x+6,PICK.y+60+sys.pack.idx*PICK.row,PICK.w-12,PICK.row-2); }
function drawPackWords(){ const n=basketPicks().length, s=basketSum(), K=basket(), w=basketWords({hp:Math.min(s.hp,Math.ceil(BASKET_MAX-K.hp)),mp:Math.min(s.mp,Math.ceil(BASKET_MAX-K.mp))});
  TS(BASKW.ask(n),PICK.x+PICK.w/2,PICK.y+27,fitSize(BASKW.ask(n),20,PICK.w-20,true,10),'#f4f6ff','center',true); TS(w,PICK.x+PICK.w/2,PICK.y+48,fitSize(w,15,PICK.w-20,true,9),'#b8f0a0','center',true);
  packRows().forEach((t,i)=>TS(t,PICK.x+48,PICK.y+60+i*PICK.row+PICK.row*0.66,fitSize(t,20,PICK.w-60,true,10),'#f4f6ff',null,i===sys.pack.idx)); }
function packDo(i){ if(i===0) basketPack(); else { sys.pack=null; if(i===2){ BASK.pick={}; BASK.seq=[]; } sfxAt('menu_cancel'); } }
sysKey=(was=>function(k){
  if(sys.pack){ const n=packRows().length; if(isUp(k)) sys.pack.idx=(sys.pack.idx+n-1)%n; else if(isDown(k)) sys.pack.idx=(sys.pack.idx+1)%n; else if(isOk(k)) packDo(sys.pack.idx); else if(isBack(k)) packDo(1); return; }
  if(basketPage()&&sys.focus==='list'&&!modal()&&!sys.share){ if(k==='f'||k==='o'){ basketAsk(); return; } if(isBack(k)&&basketPicks().length){ basketAsk(); return; } }
  return was.apply(this,arguments); })(sysKey);
sysTouch=(was=>function(x,y){
  if(sys.pack){ const j=Math.floor((y-PICK.y-60)/PICK.row); if(inRect(packWin(),x,y)){ if(y>=PICK.y+60&&j<packRows().length) packDo(j); } else packDo(1); return; }
  if(basketPage()&&!modal()&&!sys.share&&inRect(basketLay().btn,x,y)){ sys.focus='list'; basketAsk(); return; }
  return was.apply(this,arguments); })(sysTouch);

/* ---------- hooked in ---------- */
passTime=(was=>function(min){ const r=was.apply(this,arguments); if(!BASK.walk) basketTick(min); return r; })(passTime);
tickClock=(was=>function(dt){ BASK.walk=true; try{ was.apply(this,arguments); } finally{ BASK.walk=false; }
  if(!G.cast&&!G.changing&&!(typeof placeLoading!=='undefined'&&placeLoading)) basketTick(dt/MS_PER_MINUTE*clockMul()); })(tickClock);
saveObj=(was=>function(){ const o=was.apply(this,arguments), K=G.basket; if(K&&(K.hp>0||K.mp>0)) o.pb=[Math.round(K.hp*100)/100,Math.round(K.mp*100)/100,Math.round(K.top||0),(K.inn||[]).slice(0,BASK_SLOTS.length),K.at||0]; return o; })(saveObj);
applySave=(was=>function(o){ const r=was.apply(this,arguments), q=o&&o.pb; G.basket={hp:q?clamp(+q[0]||0,0,BASKET_MAX):0,mp:q?clamp(+q[1]||0,0,BASKET_MAX):0,top:q&&+q[2]||0,inn:q&&Array.isArray(q[3])?q[3].filter(k=>GOODS[k]).slice(0,BASK_SLOTS.length):[],at:q&&+q[4]||0}; BASK.fly=[]; BASK.f={}; BASK.show=null; return r; })(applySave);
