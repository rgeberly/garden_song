/* ================================================================
   SHOP  (paged list of names and prices; the highlighted item's
   picture and details pop up beside it; opaque confirm). The garden
   stall (Seeds, Yard, and Sell, which buys harvested crops), and the
   town shops in the same window (shop.town: a TOWN_SHOPS key, with
   their own tabs and the keeper's portrait; 17-places.js).
   ================================================================ */
const TABS=['Seeds','Yard','Sell'];
const TAB_W=104, TAB_STEP=106;
/* when the tabs don't all fit (TABS_X0 to TABS_X1), the row slides over to keep the one picked
   in view, smoothly (shop.tabOff eases to shop.tabWant: tabScroll), with an arrow on the side
   that has more */
let TABS_X0=21, TABS_X1=339; const TAB_SLIDE_MS=140;          /* (set with the shop's window: placeMenus, 41-wide.js) */
function tabScroll(){
  const n=shopTabs().length, max=Math.max(0,TABS_X0+(n-1)*TAB_STEP+TAB_W-TABS_X1), x=TABS_X0+shop.tab*TAB_STEP;
  let w=shop.tabWant||0;
  if(x-w+TAB_W>TABS_X1) w=x+TAB_W-TABS_X1; if(x-w<TABS_X0) w=x-TABS_X0;
  shop.tabWant=w=clamp(w,0,max);
  const now=performance.now(), dt=Math.min(60,now-(shop.tabT||now)); shop.tabT=now;
  shop.tabOff=shop.tabOff===undefined?w:shop.tabOff+(w-shop.tabOff)*(1-Math.exp(-dt/TAB_SLIDE_MS*2.2));
  if(Math.abs(shop.tabOff-w)<0.3) shop.tabOff=w;
  return {off:shop.tabOff,max};
}
const TAB_YARD=1, TAB_SELL=2;     /* (gear is sold in town now: Ginger's and Lil's) */
const PER_PAGE=8;
/* buying several at once: anything with a stock (seeds, food and drink, buy-backs) can be
   bought up to that many (and what she can pay for) in the confirm window, shop.qty. It shows
   as two digits (x01); each can be picked (shop.cIdx: 0 Buy, 1 Cancel, 2 tens, 3 ones) and
   turned up or down like a lock's wheel, 0-9 round, then kept between 1 and what she can have */
const SHOP_MAX_QTY=99;
/* Sell extras (Jan 1, 2027, the user's: twenty dungballs, keep five, and the same for everything at once): a row with excess {keys(), have(k), price(k), take(k,n), sum(k,n): what n of them come to (stars: 151-crop-stars.js)}.
   Its confirm window's two digits are how many of each to keep (0 to 99; the last one picked is remembered: kgs-keep); what's over that is sold */
let KEEP_N=5; try{ const k=parseInt(localStorage.getItem('kgs-keep')); if(k>=0&&k<=99) KEEP_N=k; }catch(e){}
const overOf=(it,keep)=>it.excess.keys().map(k=>[k,it.excess.have(k)-keep]).filter(q=>q[1]>0);
const overSum=(it,keep)=>overOf(it,keep).reduce((a,[k,n])=>[a[0]+n,a[1]+(it.excess.sum?it.excess.sum(k,n):n*it.excess.price(k))],[0,0]);
const extrasRow=X=>({type:'town',sell:true,all:true,excess:X,name:"Sell extras",cost:overSum({excess:X},KEEP_N)[1],art:{shop:'harvest basket'},
  desc:"Keep a few of each thing and sell the rest. You pick how many to keep.",btn:"Sell extras"});
function sellExtras(it){ const keep=shop.qty, L=overOf(it,keep), [n,c]=overSum(it,keep); if(!n){ say("You don't have more than "+keep+" of anything."); sfxAt('cant_do_that'); return; }
  KEEP_N=keep; try{ localStorage.setItem('kgs-keep',keep); }catch(e){} shop.confirm=null; L.forEach(([k,m])=>it.excess.take(k,m)); G.coins+=c; say("Sold "+n+" thing"+(n>1?"s":"")+" for "+c+"c!"); coinChime(); shopClampIdx(); autoSave(); }
const qtyMax=it=>it&&it.excess?99:it&&it.stock&&!it.sell?Math.max(1,Math.min(it.stock,SHOP_MAX_QTY,Math.floor(G.coins/it.cost))):1;
function shopDigit(pos,d){
  const m=qtyMax(shop.confirm), t=Math.floor(shop.qty/10), o=shop.qty%10;
  const want=pos===2?((t+d+10)%10)*10+o:t*10+(o+d+10)%10, q=clamp(want,shop.confirm.excess?0:1,m);
  if(q!==want) sfxAt('cant_do_that');
  shop.qty=q;
}
const CONFIRM_ORDER=[2,3,0,1];                         /* left to right: tens, ones, Buy, Cancel */
let shop={tab:0,idx:0,top:0,confirm:null,town:null,who:null};
/* Gerald's stand (who: him): seeds, yard upgrades, and Sell, which it opens on when she is carrying a harvest */
function openShop(who){
  shopArtImg();
  shop={tab:cropList().length?TAB_SELL:0,idx:0,top:0,confirm:null,town:null,who:who||null}; G.scene='shop';
}
/* a town shop, after its keeper's lines (who: the keeper) */
function openTownShop(kind,who){
  const S=TOWN_SHOPS[kind]; if(S.seeds){ openShop(who); return; } shopArtImg();
  shop={tab:S.startTab?S.startTab():0,idx:0,top:0,confirm:null,town:kind,who}; G.scene='shop';
}
const shopTabs=()=>shop.town?TOWN_SHOPS[shop.town].tabs.map(t=>t.name):TABS;
const shopTab=()=>shop.town?TOWN_SHOPS[shop.town].tabs[shop.tab]:null;
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
function shopItems(){
  if(shop.town) return shopTab().items().map(it=>({...it,type:'town'}));
  if(shop.tab===0) return bySeason(UNLOCK_ORDER.concat('artichoke').filter(s=>G.unlocked.includes(s))).map(s=>{ const S=SPECIES[s];
    return {type:'seed',id:s,name:seedName(s),cost:S.cost,
      desc:S.flavor+" "+(S.kind==='raised'?"Raised beds only. ":S.kind==='ground'?"Ground plots only. ":S.kind==='tree'?"Grows in a stone ring. ":"")+
        "Needs "+S.grow+" growth (about "+Math.ceil(S.grow/SONG_GROWTH)+" songs), "+growNeed(s,S.best)+
        " in "+SEASON_NAME[S.best]+". Sells for "+sellPrice(s)+"c.",
      stock:SHOP_MAX_QTY,have:G.seeds[s]||0}; });
  if(shop.tab===TAB_YARD) return YARD.filter(g=>!(g.gear?G.gear:G.yard)[g.id]).map(g=>({type:'yard',...g,desc:cap(g.desc)+"."}));
  /* Sell: one row per crop carried, then Sell all */
  const l=cropList().map(sp=>{ const S=SPECIES[sp], n=G.crops[sp];
    const one=starLot(sp,1,sellPrice);          /* (the plainest goes first) */
    return {type:'crop',id:sp,sell:true,name:S.name,cost:one,art:{crop:sp},
      desc:hasStars(sp)?"Sells for "+starPrices(sp,sellPrice)+". You have "+starCount(sp)+".":"Sells for "+sellPrice(sp)+"c each. Or eat it: "+eatText(sp)+".",
      note:"you have x"+n,btn:"Sell 1  ·  "+one+"c"}; });
  /* (forage, fish and what pests leave behind go to Lil's, Raisin Brands, in town) */
  if(l.length){ const n=cropList().reduce((a,sp)=>a+G.crops[sp],0), total=sellAllTotal();
    l.unshift(extrasRow({keys:cropList,have:k=>G.crops[k]||0,price:sellPrice,sum:(k,n)=>starLot(k,n,sellPrice),take:(k,n)=>{ G.crops[k]-=n; if(G.crops[k]<=0) delete G.crops[k]; }}));
    l.unshift({type:'sellall',sell:true,name:"Sell all",cost:total,art:{shop:'harvest basket'},
      desc:"Sell all "+n+" things you are carrying.",btn:"Sell all  ·  "+total+"c"}); }
  return l;
}
const sellAllTotal=()=>cropList().reduce((a,sp)=>a+starLot(sp,G.crops[sp],sellPrice),0);
function sellCrop(sp,n){
  const k=Math.min(n,G.crops[sp]||0); if(!k) return 0;
  const got=starLot(sp,k,sellPrice); G.crops[sp]-=k; if(G.crops[sp]<=0) delete G.crops[sp];
  G.coins+=got; return got;
}
function sellAll(){
  let got=0, n=0; cropList().forEach(sp=>{ n+=G.crops[sp]; got+=sellCrop(sp,G.crops[sp]); });
  say("Sold "+n+" things for "+got+"c!"); coinChime(); autoSave();
}
function coinChime(){ sfxAt('sell'); }
/* A tab's list is one list that scrolls (PER_PAGE rows show): shop.idx is the highlighted
   row in the whole list, shop.top the first row showing, drawn gliding there (glide). The
   highlight is kept in view (shopSee); prev/next (Q/E, or the buttons) scroll by a whole
   page, round to the other end from the last one. */
function shopSee(){
  if(WIDE){ shelfSee(); return; }
  const n=shopItems().length;
  if(shop.idx<shop.top) shop.top=shop.idx;
  if(shop.idx>=shop.top+PER_PAGE) shop.top=shop.idx-PER_PAGE+1;
  shop.top=clamp(shop.top,0,Math.max(0,n-PER_PAGE));
}
function shopPage(d){
  const n=shopItems().length, mx=Math.max(0,n-PER_PAGE); if(n<=PER_PAGE) return;
  if(d>0&&shop.top>=mx){ shop.top=0; shop.idx=0; }
  else if(d<0&&shop.top<=0){ shop.top=mx; shop.idx=n-1; }
  else { shop.top=clamp(shop.top+d*PER_PAGE,0,mx); shop.idx=clamp(shop.idx+d*PER_PAGE,shop.top,Math.min(n-1,shop.top+PER_PAGE-1)); }
}
/* keep the highlight on a real row after the list shrinks */
function shopClampIdx(){
  shop.idx=Math.min(shop.idx,Math.max(0,shopItems().length-1)); shopSee();
}
function askBuy(i){
  const it=shopItems()[i]; if(!it) return;
  if(it.type==='town'&&(it.sell||it.now)&&!it.all){ townDeal(it); return; }       /* selling one (or a gift: now): no need to ask */
  if(it.type==='town'&&it.all){ shop.confirm=it; shop.cIdx=0; if(it.excess){ shop.qty=KEEP_N; shop.cIdx=3; } return; }
  if(it.type==='good'){ G.goods[it.id]--; if(G.goods[it.id]<=0) delete G.goods[it.id]; G.coins+=it.cost;
    say("Sold "+aOrAn(it.name)+" for "+it.cost+"c."); coinChime(); shopClampIdx(); autoSave(); return; }
  if(it.type==='crop'){ sellCrop(it.id,1); say("Sold "+aOrAn(it.name)+" for "+it.cost+"c.");
    coinChime(); shopClampIdx(); autoSave(); return; }
  if(it.type==='sellall'){ shop.confirm=it; shop.cIdx=0; return; }
  if(G.coins<it.cost){ say("Not enough coins."); sfxAt('cant_do_that'); return; }
  shop.confirm=it; shop.cIdx=0; shop.qty=1;
}
/* a town shop's buy or sell (its buy() does it; a sale adds its own coins) */
function townDeal(it,n){
  if(!it.sell&&G.coins<it.cost){ say("Not enough coins."); sfxAt('cant_do_that'); return; }
  let got=0;
  for(let i=0;i<(it.sell?1:n||1);i++){ if(!it.sell&&G.coins<it.cost||it.buy()===false) break;
    if(!it.sell) G.coins-=it.cost; got++; }
  if(!got) return;
  if(it.sell){ say(it.done||(it.all?"Sold everything for "+it.cost+"c!":"Sold "+aOrAn(it.name)+" for "+it.cost+"c.")); coinChime(); }
  else { say(it.done||"Bought "+(it.count!==undefined?"back ":"")+it.name+(got>1?" x"+got:"")+"."); sfxAt('buy'); }   /* (done: its own words, e.g. a craft) */
  shopClampIdx(); autoSave();
}
function doBuy(){
  if(shop.confirm&&shop.confirm.excess){ sellExtras(shop.confirm); return; }
  const it=shop.confirm, n=Math.min(shop.qty||1,qtyMax(it)); shop.confirm=null;
  if(it&&it.type==='town'){ townDeal(it,n); return; }
  if(it&&it.type==='sellall'){ sellAll(); shopClampIdx(); return; }
  if(!it||G.coins<it.cost*n) return;
  G.coins-=it.cost*n;
  if(it.type==='seed'){ G.seeds[it.id]=(G.seeds[it.id]||0)+n; say(n>1?"Bought "+n+" of "+seedName(it.id)+".":"Bought a "+seedName(it.id)+"."); }
  else if(it.type==='coffee'){ addGood('coffee'); say("Coffee's in your bag. Drink it from the menu's Items."); }
  else if(it.type==='gear'){ G.gear[it.id]=true; say(it.name+" — "+it.desc);
    if(it.id==='cloth') G.player.mp=maxMp();
    if(it.id==='silver'&&G.flute==='recorder') G.flute='silver';
    if(it.id==='dizi') G.flute='dizi'; }
  else if(it.type==='yard'&&it.gear){ G.gear[it.id]=true; say(it.name+" — "+it.desc+"."); }
  else if(it.type==='yard'){ G.yard[it.id]=true; buildWorld(); say(it.name+" installed!"); }
  sfxAt('buy');
  shopClampIdx(); autoSave();
}
function shopSetTab(t){ const n=shopTabs().length; shop.tab=(t+n)%n; shop.idx=0; shop.top=0; }
function shopKey(k){
  if(shop.confirm){
    const many=qtyMax(shop.confirm)>1, digit=shop.cIdx>=2;
    if(many){
      if(isLeft(k)||isRight(k)){ const O=CONFIRM_ORDER; shop.cIdx=O[(O.indexOf(shop.cIdx)+(isLeft(k)?3:1))%4]; }
      if(isUp(k)||isDown(k)){ if(digit) shopDigit(shop.cIdx,isUp(k)?1:-1); else shop.cIdx=shop.cIdx===0?2:3; }   /* (Buy is under the tens, Cancel under the ones) */
    }
    else if(isLeft(k)||isRight(k)||isUp(k)||isDown(k)) shop.cIdx=1-shop.cIdx;
    if(isOk(k)){ if(digit) shop.cIdx=0; else if(shop.cIdx===0) doBuy(); else shop.confirm=null; }
    if(isBack(k)){ if(digit) shop.cIdx=1; else shop.confirm=null; }      /* (on a digit, back only steps down to the buttons) */
    return;
  }
  if(WIDE){ shelfKey(k); return; }
  const n=shopItems().length||1;
  if(isUp(k)){ shop.idx=(shop.idx+n-1)%n; shopSee(); }
  if(isDown(k)){ shop.idx=(shop.idx+1)%n; shopSee(); }
  if(isLeft(k)) shopSetTab(shop.tab-1);
  if(isRight(k)) shopSetTab(shop.tab+1);
  if(k==='q') shopPage(-1);
  if(k==='e') shopPage(1);
  if(isOk(k)) askBuy(shop.idx);
  if(isBack(k)){ G.scene='world'; autoSave(); }
}
/* layout: the list down the left, the item card beside it */
const SHOP_LIST={x:21,y:198,w:166,step:26,h:25}, SHOP_CARD={x:196,y:196,w:143,h:212};
const SHOP_BUY={x:SHOP_CARD.x+12,y:SHOP_CARD.y+178,w:SHOP_CARD.w-24,h:24};
/* the confirm window: where things go, with or without the how-many digits (Q: their boxes,
   tens then ones, an arrow zone of ar above and below each) */
const SHOP_QTY={x:180,y:252,w:36,h:42,gap:6,ar:22};
const qtyBoxX=pos=>pos===2?SHOP_QTY.x-SHOP_QTY.gap/2-SHOP_QTY.w:SHOP_QTY.x+SHOP_QTY.gap/2;
const confirmLay=many=>many?{py:150,ph:256,title:184,name:210,have:228,cost:334,btn:356,hint:424}
                           :{py:180,ph:180,title:216,name:256,have:0,cost:282,btn:306,hint:375};
function shopTouch(x,y){
  if(shop.confirm){ [x,y]=confirmTap(x,y);                 /* (it's bigger on a wide screen: 42-wide-menus.js) */
    const Q=SHOP_QTY, many=qtyMax(shop.confirm)>1, Ly=confirmLay(many);
    if(many) for(const pos of [2,3]){ const bx=qtyBoxX(pos);
      if(x>bx-6&&x<bx+Q.w+6&&y>Q.y-Q.ar&&y<Q.y+Q.h+Q.ar){
        shop.cIdx=pos; if(y<Q.y) shopDigit(pos,1); else if(y>Q.y+Q.h) shopDigit(pos,-1); return; } }
    if(y>Ly.btn&&y<Ly.btn+42){ if(x<180) doBuy(); else shop.confirm=null; }
    return;
  }
  if(WIDE){ shelfTouch(x,y); return; }
  if(y>444){ G.scene='world'; autoSave(); return; }
  if(y>162&&y<189){ if(x<TABS_X0-4||x>TABS_X1+4) return; shopSetTab(clamp(Math.floor((x-TABS_X0+(shop.tabOff||0))/TAB_STEP),0,shopTabs().length-1)); return; }
  if(y>414&&y<440){
    if(x<SHOP_BOX.x+78){ shopPage(-1); return; }
    if(x>SHOP_BOX.x+SHOP_BOX.w-78){ shopPage(1); return; }
    return;
  }
  const BUY=SHOP_BUY;
  if(x>BUY.x&&x<BUY.x+BUY.w&&y>BUY.y&&y<BUY.y+BUY.h){ askBuy(shop.idx); return; }
  /* first tap shows an item, a second tap on it buys */
  const L=SHOP_LIST, n=shopItems().length;
  for(let j=0;j<PER_PAGE;j++){ const i=shop.top+j; if(i>=n) break;
    if(y>L.y+j*L.step&&y<L.y+j*L.step+L.h&&x>L.x&&x<L.x+L.w){
      if(shop.idx===i) askBuy(i); else shop.idx=i; return; } }
}
/* split text into lines no wider than w (logical px) at this font size */
function wrapLines(text,size,w,bold){
  const out=[]; let line='';
  for(const wd of text.split(' ')){ const t=line?line+' '+wd:wd;
    if(line&&TW(t,size,bold)>w){ out.push(line); line=wd; } else line=t; }
  if(line) out.push(line); return out;
}
/* the item's picture, fitted into a box centred on cx with its top at y: a crop's
   own picture when selling, otherwise the shop picture named after it */
function drawShopArt(it,cx,y,bw,bh){
  if(it.art&&it.art.crop){ drawCropIcon(b,it.art.crop,cx,y+bh/2,Math.min(bw,bh)); return; }
  if(it.art&&it.art.icon&&(drawShopPic(it.name.toLowerCase(),cx,y+bh/2,bw,bh)||drawWardIcon(it.art.icon,cx,y+bh/2,bw,bh))) return;   /* (a picture recoloured: ICON_ONLY) */
  if(it.art&&it.art.good){ drawGoodIcon(b,it.art.good,cx,y+bh/2,Math.min(bw,bh)); return; }
  if(drawShopPic((it.art&&it.art.shop)||it.name.toLowerCase(),cx,y+bh/2,bw,bh)) return;
  /* no picture: a plain crate */
  px(b,cx-18,y+bh/2-14,36,28,'#8a6a2e'); px(b,cx-18,y+bh/2-14,36,4,'#a8865a');
}
/* the confirm window, over the shop: its boxes, then (once they're drawn) its words */
function shopConfirmBack(){ const Q=SHOP_QTY, many=qtyMax(shop.confirm)>1, Ly=confirmLay(many);
    b.globalAlpha=.6; px(b,WIDE?acrossX():0,0,SCR_W,LH,'#0d1410'); b.globalAlpha=1;
    panel(30,Ly.py,300,Ly.ph);
    if(many) [2,3].forEach(pos=>{ const x=qtyBoxX(pos), cx=x+Q.w/2, on=shop.cIdx===pos;
      winButton(x,Q.y,Q.w,Q.h,on);
      b.fillStyle=on?'#ffd870':'rgba(200,212,255,.55)';            /* the arrows above and below */
      b.beginPath(); b.moveTo(cx-8,Q.y-5); b.lineTo(cx+8,Q.y-5); b.lineTo(cx,Q.y-15); b.fill();
      b.beginPath(); b.moveTo(cx-8,Q.y+Q.h+5); b.lineTo(cx+8,Q.y+Q.h+5); b.lineTo(cx,Q.y+Q.h+15); b.fill(); });
    [51,192].forEach((bx,i)=>{ const on=shop.cIdx===i;
      winButton(bx,Ly.btn,117,42,on); if(on) fluteCursor(bx+33,Ly.btn+21); });
}
function shopConfirmWords(){
    const C=shop.confirm, sellAllAsk=C.type==='sellall'||!!C.all, Q=SHOP_QTY, many=qtyMax(C)>1, n=many?shop.qty:1, Ly=confirmLay(many);
    const ex=C.excess&&overSum(C,n);
    TS(ex?"Sell extras":sellAllAsk?"Sell everything?":"Confirm purchase",180,Ly.title,26,WIN_TXT.title,'center',true);
    TS(ex?"Keep how many of each?":sellAllAsk?C.desc:C.name,180,Ly.name,sellAllAsk?19:22,WIN_TXT.body,'center',true);
    if(many){
      if(ex) TS(ex[0]?"sells "+ex[0]+" thing"+(ex[0]>1?"s":""):"nothing to sell over that",180,Ly.have,16,WIN_TXT.note,'center'); else if(C.have!==undefined) TS("you have "+C.have,180,Ly.have,16,WIN_TXT.note,'center');
      const my=Q.y+Q.h/2+9, ds=String(n).padStart(2,'0');
      if(!ex) TS("x",qtyBoxX(2)-14,my,24,WIN_TXT.title,'center',true);
      [2,3].forEach((pos,i)=>TS(ds[i],qtyBoxX(pos)+Q.w/2,my,28,WIN_TXT.title,'center',true)); }
    TS((sellAllAsk?"You get ":"Cost ")+(ex?ex[1]:C.cost*n)+"c",180,Ly.cost,20,WIN_TXT.gold,'center',true);
    TS("your coins: "+G.coins+"c",180,Ly.cost+16,16,WIN_TXT.note,'center');
    TS(sellAllAsk?"Sell":"Buy",118,Ly.btn+27,24,WIN_TXT.title,'center',true);
    TS("Cancel",259,Ly.btn+27,24,WIN_TXT.title,'center',true);
    keyHint("",180,Ly.hint,
      many?"tap the arrows to change how many":undefined);
}
function drawShop(){
  if(WIDE){ drawShelf(); return; }                         /* (a shelf of pictures: 42-wide-menus.js) */
  if(shop.town||shop.who){ const g=b.createLinearGradient(0,BAND_TOP(),0,BAND_BOT()); g.addColorStop(0,'#141c4a'); g.addColorStop(1,'#070b22');
    b.fillStyle=g; b.fillRect(0,BAND_TOP(),LW,BAND_BOT()-BAND_TOP()); }
  else { drawWorldStatic(); dim(); }
  const BX=SHOP_BOX, hx=228, nx=BX.x+BX.w-78;          /* (hx: the middle of the heading beside the portrait; nx: the next button) */
  panel(BX.x,30,BX.w,432);
  /* Kaitlyn at her stall; in town, the shopkeeper */
  if(shop.who) portraitBox(shop.who.name.toLowerCase(),BX.x+12,42,100,104); else portrait(b,BX.x+12,42,1);
  const TSC=tabScroll(), toff=TSC.off;
  b.save(); b.beginPath(); b.rect(TABS_X0-3,158,TABS_X1-TABS_X0+6,34); b.clip();
  shopTabs().forEach((t,i)=>tabPill(TABS_X0+i*TAB_STEP-toff,162,TAB_W,27,i===shop.tab));
  b.restore();
  /* (more tabs off to a side: a little arrow there) */
  [[toff>1,TABS_X0-6,-1],[toff<TSC.max-1,TABS_X1+6,1]].forEach(([on,ax,d])=>{ if(!on) return;
    b.fillStyle='#ffd870'; b.beginPath(); b.moveTo(ax+d*4,175.5); b.lineTo(ax-d*2,170); b.lineTo(ax-d*2,181); b.fill(); });
  const all=shopItems(), L=SHOP_LIST, C=SHOP_CARD, sel=all[shop.idx];
  const can=it=>it.sell||G.coins>=it.cost;
  /* the rows showing, gliding to the list's place (shopSee) */
  const st=shop.vtop=glide(shop,'top',shop.top,shop.town+':'+shop.tab), s0=Math.floor(st);
  const items=all.slice(s0,s0+PER_PAGE+1), rowY=i=>L.y+(i-st)*L.step;
  clipTo(b,L.x-4,L.y-3,L.w+8,PER_PAGE*L.step+3);
  items.forEach((it,j)=>menuRow(L.x,rowY(s0+j),L.w,L.h,s0+j===shop.idx,!can(it)));
  unclip(b);
  if(sel){
    /* the pop-up card, pointing at the highlighted row */
    const py=clamp(rowY(shop.idx)+L.h/2,C.y+12,C.y+C.h-12);
    rpgWin(C,1);
    b.fillStyle='#e6eaf6'; b.beginPath(); b.moveTo(C.x+1,py-7); b.lineTo(C.x-6,py); b.lineTo(C.x+1,py+7); b.fill();
    b.fillStyle='#4a64c0'; b.beginPath(); b.moveTo(C.x+2,py-4.6); b.lineTo(C.x-3,py); b.lineTo(C.x+2,py+4.6); b.fill();
    b.fillStyle='rgba(200,212,255,.3)'; b.fillRect(C.x+8,C.y+96,C.w-16,1);
    drawShopArt(sel,C.x+C.w/2,C.y+8,C.w-20,84);
    const ok=can(sel), BUY=SHOP_BUY;
    winButton(BUY.x,BUY.y,BUY.w,BUY.h,ok,!ok);
  }
  if(all.length>PER_PAGE){ winButton(BX.x+9,414,69,26,false); winButton(nx,414,69,26,false); }
  if(shop.confirm) shopConfirmBack();
  blit();
  if(shop.confirm){ shopConfirmWords(); return; }
  const title=shop.town?TOWN_SHOPS[shop.town].title:TOWN_SHOPS.market.title;
  TS(title,hx,78,TW(title,28,true)>BX.w-124?22:28,WIN_TXT.title,'center',true);
  if(shop.town==='gift') TS(heartText(shop.who.name),hx,116,44,'#ff9ab8','center',true);          /* (a gift costs nothing: their hearts, not her coins) */
  else { TS("you have",hx,104,17,WIN_TXT.note,'center');
  TS(G.coins+"c",hx,134,30,WIN_TXT.gold,'center',true); }
  m.save(); m.beginPath(); m.rect((TABS_X0-3)*SC,158*SC,(TABS_X1-TABS_X0+6)*SC,34*SC); m.clip();
  shopTabs().forEach((t,i)=>TS(t,TABS_X0+i*TAB_STEP-(shop.tabOff||0)+TAB_W/2,181,TW(t,20)>TAB_W-10?17:20,i===shop.tab?WIN_TXT.gold:WIN_TXT.body,'center',i===shop.tab));
  m.restore();
  clipTo(m,L.x-4,L.y-3,L.w+8,PER_PAGE*L.step+3);
  items.forEach((it,j)=>{ const i=s0+j, y=rowY(i), afford=can(it), x=L.x;
    const label=it.name+(it.type==='crop'?" x"+G.crops[it.id]:it.type==='good'?" x"+G.goods[it.id]:it.count!==undefined?" x"+it.count:"");
    /* what she already has of something for sale, after its name, quieter; the name kept clear of the price */
    const own=!it.sell&&it.count===undefined&&it.have>0?" x"+it.have:"", bold=i===shop.idx||it.type==='sellall'||!!it.all;
    const price=it.now&&!it.priced&&!it.cost?"":(it.sell?"+":"")+it.cost+"c", room=L.w-ROW_PAD-1-6-TW(price,18,true)-8;
    const fs=TW(label+own,19,bold)>room?16:19, [lab,ls]=fitText(label,room-(own?TW(own,fs-1):0),fs,bold,0.85);
    TS(lab,x+ROW_PAD+1,y+17,ls,afford?WIN_TXT.title:WIN_TXT.off,null,bold);
    if(own&&TW(lab+own,ls,bold)<=room) TS(own,x+ROW_PAD+1+TW(lab,ls,bold),y+17,fs-1,WIN_TXT.body,null,false);
    TS(price,x+L.w-6,y+17,18,it.sell?WIN_TXT.good:afford?WIN_TXT.gold:WIN_TXT.off,'right',true); });
  unclip(m);
  if(!items.length&&shop.town&&!giftCard) wrapLines((e=>typeof e==='function'?e():e)(shopTab().empty)||"Sold out!",18,300).forEach((ln,i)=>TS(ln,180,230+i*18,18,WIN_TXT.note,'center'));
  else if(!items.length) TS(shop.tab===TAB_SELL?"Nothing to sell yet.":"Sold out — you have it all!",L.x+L.w/2,230,20,WIN_TXT.note,'center');
  if(!items.length&&!shop.town&&shop.tab===TAB_SELL) TS("Harvest crops to sell them here.",L.x+L.w/2,248,17,WIN_TXT.dim,'center');
  if(sel){
    const cx=C.x+C.w/2;
    wrapLines(sel.name,20,C.w-14).slice(0,2).forEach((ln,i)=>TS(ln,cx,C.y+114+i*15,20,WIN_TXT.title,'center',true));
    const top=C.y+114+(TW(sel.name,20,true)>C.w-14?30:16);
    /* a long one (five lines) a little smaller and closer, so it all shows above the button */
    let fs=16, lh=13, y0=top, DL=wrapLines(sel.desc,fs,C.w-16);
    if(DL.length>4){ fs=15; lh=10.5; y0=top-2; DL=wrapLines(sel.desc,fs,C.w-16); if(DL.length>5){ fs=14; DL=wrapLines(sel.desc,fs,C.w-16); } }
    DL.slice(0,5).forEach((ln,i)=>TS(ln,cx,y0+i*lh,fs,WIN_TXT.body,'center'));
    { const k=rowGear(sel); if(k) drawTier(m,k,C.x+10,C.y+87,11); }      /* (its tier, in leaves) */
    const note=sel.note||(sel.have!==undefined?"you have x"+sel.have:"");
    { const bag=bagOf(sel); if(bag) TS(bag,C.x+C.w-8,C.y+16,fitSize(bag,14,C.w-22-(note?TW(note,15):0),false,9),WIN_TXT.note,'right'); }      /* (which of the Items menu's kinds it'll be in) */
    if(note) TS(note,C.x+8,C.y+16,15,WIN_TXT.note,'left');      /* (up in the corner: long descriptions fill the bottom) */
    const ok=can(sel), BUY=SHOP_BUY;
    TS(sel.btn||(ok?"Buy  ·  "+sel.cost+"c":"Need "+sel.cost+"c"),BUY.x+BUY.w/2,BUY.y+16.5,18,ok?WIN_TXT.gold:WIN_TXT.off,'center',true);
  }
  if(all.length>PER_PAGE){
    TS("▲ prev",BX.x+43.5,432,18,WIN_TXT.title,'center',true);
    TS("next ▼",nx+34.5,432,18,WIN_TXT.title,'center',true);
    TS((shop.top+1)+"-"+Math.min(all.length,shop.top+PER_PAGE)+" of "+all.length,180,432,17,WIN_TXT.note,'center');
  }
  keyHint("",180,456,
    "tap an item, then tap it again or the button  ·  tap here to leave");
}
