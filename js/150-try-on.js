/* ---------- trying clothes on before she buys them (Jan 1, 2027, the user's) ----------
   In a shop, picking something from her Wardrobe's rows (Ruby's clothes, and gear that comes with a look: the Red Flannel, the Sundress) opens her doll in
   it in place of the plain "Confirm purchase" window: her figure and her face in everything she has on now, with that one thing changed (a bikini's or a
   dress's own outfit for those). Left and right go on to the next thing to wear in the shop, up and down between Buy and Back. It opens even when she can't
   afford it. It's the shop's own confirm window (shop.confirm, cIdx 0 Buy, 1 Back) with TRY set; the doll is the Wardrobe's (35-boutique.js: boutique with
   tryK, the outfit shown whether or not she has it). */
let TRY=null;
/* what an item for sale would be on her: {r: its Wardrobe row, o: its option}, or null */
function tryOf(it){ if(!it||it.sell||it.now||it.count!==undefined) return null; const k=it.art&&it.art.good, gs=[it.eq,k].filter(Boolean);
  for(const r of WARDROBE_ROWS) if(!r.free) for(const o of r.opts) if(k===wardKey(r,o)||o.from&&gs.includes(o.from)&&!r.opts.some(q=>q!==o&&q.from===o.from&&q.start)) return r.outfit==='nightbloom'&&!nbHas()?null:{r,o}; return null; }
const trying=()=>!!(TRY&&G.scene==='shop'&&shop&&shop.confirm);
function tryShow(it){ const T=tryOf(it); if(!T) return false; const sel=Object.assign({},styleWear(),{[T.r.k]:T.o.id}); delete sel.santa;
  TRY={T,it,i:shop.idx,t:G.t}; boutique={mode:'wardrobe',where:'try',row:0,sel,msg:"",msgT:0,outfit:0,top:0,tryK:T.r.outfit}; dollLoad(); DOLL.dirty=true; return true; }
function tryEnd(){ if(!TRY) return; TRY=null; boutique=null; if(shop) shop.confirm=null; }
askBuy=(was=>function(i){ const it=shopItems()[i]; if(!it||!tryOf(it)) return was.apply(this,arguments); shop.idx=i; shop.confirm=it; shop.cIdx=G.coins<it.cost?1:0; shop.qty=1; tryShow(it); })(askBuy);
/* the next thing to wear, round from the end */
function tryNext(d){ const L=shopItems(), n=L.length; for(let j=1;j<n;j++){ const i=((TRY.i+d*j)%n+n)%n; if(tryOf(L[i])){ shop.idx=i; if(WIDE) shelfSee(); else shopSee(); shop.confirm=L[i]; const c=shop.cIdx; tryShow(L[i]); shop.cIdx=c; return; } } sfxAt('cant_do_that'); }
const tryMany=()=>shopItems().filter(tryOf).length>1;
function tryBuy(){ const it=shop.confirm; if(G.coins<it.cost){ sfxAt('cant_do_that'); return; } tryEnd(); shop.confirm=it; shop.qty=1; doBuy(); }
shopKey=(was=>function(k){ if(!trying()) return was.apply(this,arguments);
  if(isLeft(k)||k==='q') tryNext(-1); else if(isRight(k)||k==='e') tryNext(1); else if(isUp(k)||isDown(k)) shop.cIdx=1-shop.cIdx;
  else if(isOk(k)){ if(shop.cIdx===0) tryBuy(); else tryEnd(); } else if(isBack(k)) tryEnd(); })(shopKey);
/* the window: wide, her figure at the left and her face, the words and the buttons at the right; tall, the same a little narrower */
function tryLay(){ const P=WIDE?{x:-62,y:12,w:484,h:456}:{x:8,y:34,w:344,h:424}, dw=WIDE?214:160, D={x:P.x+14,y:P.y+14,w:dw,h:P.h-28}, x=D.x+dw+14, w=P.x+P.w-14-x, fh=Math.round(WIDE?178:w*0.86), fw=Math.round(fh*299/330);
  const bh=WIDE?40:36, by=P.y+P.h-14-bh*2-6; return {P,D,F:{x:x+(w-fw)/2,y:P.y+14,w:fw,h:fh},x,w,ty:P.y+14+fh,buy:{x,y:by,w,h:bh},back:{x,y:by+bh+6,w,h:bh}}; }
shopTouch=(was=>function(x,y){ if(!trying()) return was.apply(this,arguments); const L=tryLay();
  if(inRect(L.buy,x,y)){ shop.cIdx=0; tryBuy(); } else if(inRect(L.back,x,y)) tryEnd(); else if(inRect(L.D,x,y)&&tryMany()) tryNext(x<L.D.x+L.D.w/2?-1:1); else if(!inRect(L.P,x,y)) tryEnd(); })(shopTouch);
/* (the shop draws its confirm window a little bigger on a wide screen: undone for this one) */
const tryPlain=(c,k,f)=>{ c.save(); if(WIDE){ const [x,y]=CONFIRM_AT; c.translate(x*k,y*k); c.scale(1/CONFIRM_Z,1/CONFIRM_Z); c.translate(-x*k,-y*k); } f(); c.restore(); };
function tryBack(){ const L=tryLay(), D=L.D, F=L.F; b.globalAlpha=.6; px(b,WIDE?acrossX():0,WIDE?0:-20,SCR_W,WIDE?LH:SCREEN_H+40,'#0d1410'); b.globalAlpha=1; rpgWin(L.P,1);
  b.fillStyle='rgba(10,15,42,.34)'; [D,F].forEach(q=>{ b.beginPath(); b.roundRect(q.x,q.y,q.w,q.h,8); b.fill(); });
  const gx=D.x+D.w/2, gy=D.y+D.h-16, g=b.createRadialGradient(gx,gy,4,gx,gy,D.w*0.46); g.addColorStop(0,'rgba(255,214,236,.34)'); g.addColorStop(1,'rgba(255,214,236,0)'); b.fillStyle=g; b.fillRect(D.x,D.y,D.w,D.h);
  if(DOLL.ready){ if(DOLL.dirty||DOLL.inBikini!==dollInBikini()) dollRedraw();
    const c=DOLL_CV.body, s=Math.min((D.h-24)/DOLL_ROOM[1],(D.w-4)/DOLL_ROOM[0]), w=c.width*s, h=c.height*s; b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(c,gx-w/2,D.y+D.h-12-h,w,h);
    const fc=DOLL.inBikini&&DOLL.pt||dollInNb()&&DOLL.nbPt||dcDollFace()||DOLL_CV.face; b.save(); b.beginPath(); b.roundRect(F.x,F.y,F.w,F.h,8); b.clip(); b.drawImage(fc,F.x,F.y,F.w,F.h); b.restore(); }
  if(tryMany()){ const y=D.y+D.h/2; b.fillStyle='#ffd870'; [[D.x+8,-1],[D.x+D.w-8,1]].forEach(([x,d])=>{ b.beginPath(); b.moveTo(x+d*5,y); b.lineTo(x-d*5,y-9); b.lineTo(x-d*5,y+9); b.fill(); }); }
  const ok=G.coins>=shop.confirm.cost; winButton(L.buy.x,L.buy.y,L.buy.w,L.buy.h,shop.cIdx===0,!ok); winButton(L.back.x,L.back.y,L.back.w,L.back.h,shop.cIdx===1,false); }
function tryWords(){ const L=tryLay(), it=shop.confirm, ok=G.coins>=it.cost, cx=L.x+L.w/2, big=WIDE?wpx(16):19, sm=WIDE?wpx(13):17, lh=WIDE?18:16;
  const N=TW(it.name,big,true)>L.w?wrapLines(it.name,big,L.w,true):[it.name]; let y=L.ty+(WIDE?25:20); N.forEach((ln,i)=>TS(ln,cx,y+i*lh*1.1,big,WIN_TXT.title,'center',true)); y+=(N.length-1)*lh*1.1;
  if(!DOLL.ready) TS("Loading...",L.D.x+L.D.w/2,L.D.y+L.D.h/2,sm,WIN_TXT.note,'center');
  const said=(TRY.T.o.flavor&&it.art&&it.art.good===wardKey(TRY.T.r,TRY.T.o)?TRY.T.o.flavor:it.desc)||"", W=wrapLines(said,sm,L.w), foot=L.buy.y-(WIDE?24:20), y0=y+lh*1.35, vis=Math.max(1,Math.floor((foot-y0)/lh)+1);
  calRoll('tryo'+it.name,W,vis,L.x,y0,L.w,lh,(ln,yy)=>TS(ln,L.x,yy,sm,WIN_TXT.body));
  TS("You have "+G.coins.toLocaleString()+"c",cx,L.buy.y-7,WIDE?wpx(11.5):13.5,WIN_TXT.note,'center');
  const fs=WIDE?wpx(15):18, mid=q=>q.y+q.h/2+fs*(WIDE?0.3:0.3);
  TSfit(ok?"Buy  ·  "+it.cost.toLocaleString()+"c":"Need "+it.cost.toLocaleString()+"c",cx,L.buy.y+L.buy.h/2+6,L.buy.w-12,fs,ok?WIN_TXT.gold:WIN_TXT.off,'center',true); TS("Back",cx,L.back.y+L.back.h/2+6,fs,WIN_TXT.title,'center',true); }
shopConfirmBack=(was=>function(){ if(trying()) tryPlain(b,1,tryBack); else was.apply(this,arguments); })(shopConfirmBack);
shopConfirmWords=(was=>function(){ if(trying()) tryPlain(m,SC,tryWords); else was.apply(this,arguments); })(shopConfirmWords);
