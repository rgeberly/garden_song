/* ================================================================
   HOW THINGS FEEL (overnight, Dec 22-23, 2026: the user asked for more small improvements like the kicks')
   - The HP and MP bars in a fight move: a blow takes the bar down at once and leaves a pale piece of what
     was lost, which then drains away; healing fills it up (barEase; the numbers are always the true ones).
   - Everyone arrives: as a fight opens the pests skid in from the right and the party from the left, one
     just after another, and a boss comes in slower and lands heavily (arriveX, B.arrT).
   - What she picks hops up out of the ground, over to her and away into her bag, with a little shower of
     earth (popOut, drawPopOuts); a seed goes in with a puff of earth and its sprout springs up (plantAt).
   - Running kicks up a little dust behind her, the colour of the ground (runDust), not in the rain or indoors.
   ================================================================ */

/* ---------- bars ---------- */
/* what a bar shows for v out of max: {v, lag}. key: whose, kept in B.bars; it goes by the fight's own clock */
function barEase(key,v,max){
  if(!B||!FX2) return {v,lag:0}; const S=B.bars||(B.bars={}), now=G.t; let e=S[key];
  if(!e||e.max!==max){ e=S[key]={max,v,lag:v,to:v,at:now,hold:0}; return {v,lag:0}; }
  const dt=clamp(now-e.at,0,60); e.at=now;
  if(v<e.to) e.hold=320; e.to=v;
  if(v<e.v) e.v=Math.max(v,e.v-max*dt/140); else if(v>e.v) e.v=Math.min(v,e.v+Math.max(max*dt/900,(v-e.v)*dt/260));
  if(e.lag<e.v) e.lag=e.v; else if(e.hold>0) e.hold-=dt; else e.lag=Math.max(e.v,e.lag-Math.max(max*dt/1100,(e.lag-e.v)*dt/260));
  return {v:e.v,lag:e.lag}; }
/* every bar goes on by the clock whether it's on the screen or not, so one looked at long after a blow has long since dropped (the user,
   Dec 24: a pest's bar was seen going down several moves late); once a frame, drawBattleScene */
function barsTick(){ if(!B||!FX2) return; B.foes.forEach((f,i)=>barEase('f'+i,f.hp,f.maxhp)); B.party.forEach(m=>{ const M=member(m); barEase(m,M.hp,M.maxhp); barEase(m+'mp',M.mp,memberMaxMp(m)); }); }
/* On a wide screen every pest has a little HP bar of its own (the user, Dec 24): under its feet, or over its head where another pest or
   another bar is in the way. Where each goes is worked out once for the pests there are (foeBarAt) */
const FOE_BAR={h:5,gap:7};
function foeBarAt(){
  const key=B.foes.map(f=>f.sp+f.slot).join()+SCR_W+BAND_BOT(); if(B.barAt&&B.barAt.key===key) return B.barAt; const at=B.barAt={key}, put=[], box=B.foes.map(foeBox);
  const hit=(a,r)=>Math.max(0,Math.min(a.x+a.w,r.x+r.w)-Math.max(a.x,r.x))*Math.max(0,Math.min(a.y+a.h,r.y+r.h)-Math.max(a.y,r.y));
  B.foes.forEach((f,i)=>{ const r=box[i], p=foeSpot(f), w=Math.round(clamp(r.w*0.62,42,f.boss?120:62)), cx=r.x+r.w/2, T=[];
    for(const up of [0,1]) for(const dx of [0,-12,12,-24,24]){ const y=up?r.y-FOE_BAR.gap-FOE_BAR.h:p.y+FOE_BAR.gap, a={x:cx-w/2+dx-3,y:y-3,w:w+6,h:FOE_BAR.h+6};
      let bad=Math.abs(dx)*0.6+(up?14:0); box.forEach((q,j)=>{ if(j!==i) bad+=hit(a,{x:q.x+q.w*0.02,y:q.y,w:q.w*0.96,h:foeSpot(B.foes[j]).y-q.y}); }); put.forEach(q=>bad+=hit(a,q)*4);
      if(a.y+a.h>BAND_BOT()-1||a.y<BAND_TOP()+4) bad+=2000; if(a.x<FX0()+4||a.x+a.w>FX1()-4) bad+=600; T.push({bad,up,x:a.x+3,y,w,a}); }
    T.sort((a,z)=>a.bad-z.bad); const g=T[0]; put.push(g.a); at[f.slot]={up:g.up,x:g.x,y:g.y,w:g.w}; }); return at; }
const foeBars=()=>WIDE&&FX2&&!!B&&!B.over&&!B.ult&&!FOE_LIST;
/* A draft of the user's (Dec 26), to try with ?foelist in the address: the pests in a list of their own at the top left, as the party has
   its own at the bottom right, in place of a bar on each. The one being aimed at is lit, a beaten one goes */
let FOE_LIST=/[?&]foelist\b/.test(location.search);
const FLIST={row:22,w:176}, foeListOn=()=>FOE_LIST&&WIDE&&!!B&&!B.ult&&B.arrT==null;
function foeListRows(){ const L=B.foes.filter(f=>!f.fled&&!(f.st.away&&!f.st.under)&&(f.hp>0||(f.fade||0)<1)); const n={}; B.foes.forEach(f=>n[f.name]=(n[f.name]||0)+1); const k={}; B.foes.forEach(f=>{ f.lab=n[f.name]>1?f.name+' '+'ABCDEFGH'[k[f.name]=(k[f.name]??-1)+1]:f.name; }); return L; }
const foeListBox=n=>({x:FX0()+10,y:BAND_TOP()+8,w:FLIST.w,h:10+n*FLIST.row});
function drawFoeListBox(){ if(!foeListOn()) return; const L=foeListRows(); if(!L.length) return; const R=foeListBox(L.length); b.save(); b.globalAlpha=0.92; rpgWin(R); b.restore();
  L.forEach((f,j)=>{ const y=R.y+5+j*FLIST.row, i=B.foes.indexOf(f); b.save(); b.globalAlpha=1-(f.fade||0); if(B.menu==='target'&&B.tgt&&(B.tgt.all?B.tgt.list.includes(f):B.tgt.list[B.tgt.i]===f)){ b.fillStyle='rgba(255,224,138,.22)'; b.fillRect(R.x+4,y+1,R.w-8,FLIST.row-2); } gaugeEased('f'+i,R.x+9,y+FLIST.row-6.5,R.w-18,4,f.hp,f.maxhp,f.boss?'#e8a03a':'#e8604a',f.boss?'#ffe0a0':'#ffb09a'); b.restore(); }); }
function drawFoeListWords(){ if(!foeListOn()) return; const L=foeListRows(), R=foeListBox(L.length); L.forEach((f,j)=>{ const y=R.y+5+j*FLIST.row; m.save(); m.globalAlpha*=1-(f.fade||0); TSfit(f.lab+(f.boss?" ★":""),R.x+9,y+12,R.w-58,17,f.boss?'#ffd870':'#f4f6ff',null,true); TS("Lv."+f.lv,R.x+R.w-9,y+12,14,'#aab6e8','right'); m.restore(); }); }
const foeBarUp=f=>foeBars()&&(foeBarAt()[f.slot]||{}).up?FOE_BAR.h+FOE_BAR.gap:0;       /* (the pointer over its head goes over its bar) */
function drawFoeBars(){
  barsTick(); if(!foeBars()||B.arrT!=null) return; const at=foeBarAt(); B.barA=Math.min(1,(B.barA||0)+0.08);
  B.foes.forEach((f,i)=>{ const g=at[f.slot]; if(!g||f.fled||f.fade>=1||f.st.away&&!f.st.under) return; const e=B.bars&&B.bars['f'+i];
    b.save(); b.globalAlpha=B.barA*0.94*(1-(f.fade||0)); b.fillStyle='rgba(8,12,34,.72)'; b.beginPath(); b.roundRect(g.x-1.5,g.y-1.5,g.w+3,FOE_BAR.h+3,(FOE_BAR.h+3)/2); b.fill();
    gaugeEased('f'+i,g.x,g.y,g.w,FOE_BAR.h,f.hp,f.maxhp,f.boss?'#e8a03a':'#e8604a',f.boss?'#ffe0a0':'#ffb09a'); b.restore(); }); }
function gaugeEased(key,x,y,w,h,v,max,col,hi){
  const e=barEase(key,v,max); if(e.lag<=e.v+max*0.004){ gauge(x,y,w,h,e.v,max,col,hi); return; }
  gauge(x,y,w,h,e.lag,max,'#ffe9d0','#ffffff');
  const f=Math.max(0,Math.round(w*clamp(e.v/max,0,1))); if(f>0){ b.fillStyle=col; b.beginPath(); b.roundRect(x,y,f,h,[h/2,0,0,h/2]); b.fill(); b.fillStyle=hi; b.fillRect(x+h/2,y+1,Math.max(0,f-h/2),Math.max(1,h/3)); } }

/* ---------- arriving ---------- */
const ARRIVE={wait:250,each:80,ms:470,foe:190,member:120,boss:900,far:260};
/* how far from their place, px (0 once there): of the pest f, or the member id */
function arriveX(o){
  const t=B&&B.arrT; if(t==null||!FX2) return 0;
  const pest=typeof o==='object', boss=pest&&o.boss, i=pest?B.foes.indexOf(o):B.party.indexOf(o);
  const k=clamp((t-ARRIVE.wait-(boss?0:i*ARRIVE.each))/(boss?ARRIVE.boss:ARRIVE.ms),0,1), e=Math.pow(1-k,3);
  return pest?(boss?ARRIVE.far:ARRIVE.foe)*e:-ARRIVE.member*e; }
const ARR_END=ARRIVE.wait+Math.max(ARRIVE.boss,ARRIVE.ms+6*ARRIVE.each);
function arriveTick(dt){
  if(B.arrT==null) return; const was=B.arrT; B.arrT+=Math.min(dt,40);
  B.foes.forEach((f,i)=>{ const at=ARRIVE.wait+(f.boss?ARRIVE.boss*0.62:i*ARRIVE.each+ARRIVE.ms*0.42); if(!(was<at&&B.arrT>=at)) return;
    const p=foeSpot(f), r=foeBox(f), sea=typeof seaFight==='function'&&seaFight(); if(f.boss){ quake(3.4,340); hitSound('heavy_hit'); }
    if(!p.lift&&!sea) for(let q=0;q<(f.boss?16:6);q++) glow({x:p.x+rnd(-r.w*0.4,r.w*0.3),y:p.y+rnd(-3,3),vx:-rnd(0.01,0.06),vy:-rnd(0.004,0.03),size:rnd(3,f.boss?8:5),life:rnd(300,620),col:q%3?'#d8c8a8':'#fff2d8',fin:true,a:0.4}); });
  if(B.arrT>ARR_END) B.arrT=null; }

/* ---------- out of the ground ---------- */
const POPS_OUT=[], POP_MS=780, POP_EVERY=70; let SPROUTED=new WeakMap();
/* pic(c,x,y,box) leaves the ground at world x,y; i: how many went before it, so a whole bed goes one after another */
function popOut(pic,x,y,i=0){ if(!FX2) return; POPS_OUT.push({pic,x,y,t:-i*POP_EVERY,area:G.area,dug:false}); if(POPS_OUT.length>40) POPS_OUT.shift(); }
function earth(x,y,n=9){ for(let i=0;i<n;i++) POPS_OUT.push({crumb:true,x:x+rnd(-7,7),y:y+rnd(-2,2),x0:0,vx:rnd(-0.045,0.045),vy:-rnd(0.05,0.13),h:0,t:0,s:rnd(1.4,3),col:['#6b4a2e','#8a6238','#4e3420'][i%3],area:G.area}); }
/* (drawn in the map's own px, over everyone: drawWorld and drawPlace, before a field song's effect) */
function drawPopOuts(cam){
  if(!POPS_OUT.length) return; const now=G.t, dt=clamp(now-(drawPopOuts.last||now),0,50); drawPopOuts.last=now; const P=G.player;
  for(const o of POPS_OUT.slice()){ if(o.area!==G.area){ o.done=true; continue; } o.t+=dt; if(o.t<0) continue;
    if(o.crumb){ o.x+=o.vx*dt; o.h+=o.vy*dt; o.vy+=0.00042*dt; if(o.h>0){ o.h=0; o.vx=0; o.vy=0; } const a=clamp((620-o.t)/220,0,1); if(a<=0){ o.done=true; continue; }
      b.globalAlpha=a; b.fillStyle=o.col; b.beginPath(); b.arc(o.x-cam.x,o.y+o.h-cam.y,o.s/1.6,0,TAU); b.fill(); b.globalAlpha=1; continue; }
    if(o.spark){ const q=o.t/o.life; if(q>=1){ o.done=true; continue; } const d=9+15*(1-Math.pow(1-q,2)); glowAt(o.x-cam.x+Math.cos(o.an)*d,o.y-cam.y+Math.sin(o.an)*d*0.8-5*q,o.r*(1-0.5*q)*1.6,o.col,1-q); continue; }
    if(!o.dug){ o.dug=true; earth(o.x,o.y); }
    const k=clamp(o.t/POP_MS,0,1), up=Math.min(1,k/0.45), go=clamp((k-0.5)/0.5,0,1), g=go*go*(3-2*go);
    const hop=30*(1-Math.pow(1-up,3)), hx=P.x, hy=P.y-30*placeKait(P.y), x=o.x+(hx-o.x)*g, y=o.y-10-hop+(hy-(o.y-10-hop))*g-Math.sin(g*Math.PI)*16;
    const s=(up<0.5?0.5+up:1.12-0.12*clamp((up-0.5)*2,0,1))*(1-0.55*g*g);
    if(go<1){ const tw=1+Math.sin(o.t/70)*0.05*(1-g); b.save(); b.translate(x-cam.x,y-cam.y); b.scale(s*tw,s/tw); o.pic(b,0,0,23); b.restore(); }
    else { o.done=true; const few=POPS_OUT.some(q=>q.pic&&!q.done)?3:6; for(let i=0;i<few;i++){ const an=i/few*TAU+o.x; POPS_OUT.push({spark:true,x:hx,y:hy,an,t:0,life:rnd(320,520),r:rnd(2.4,3.8),col:i%2?'#ffe89a':'#d8ffb8',area:G.area}); } } }
  for(let i=POPS_OUT.length-1;i>=0;i--) if(POPS_OUT[i].done) POPS_OUT.splice(i,1); }
/* a seed's gone in at plot p: a puff of earth, and its sprout springs up (sproutZ: how big it's drawn now, [across, up]) */
function plantAt(p,i=0){ if(!FX2) return; SPROUTED.set(p,G.t+i*POP_EVERY); setTimeout(()=>{ if(G.area==='garden'&&p.sp) earth(p.x,p.y,6); },i*POP_EVERY); }
function sproutZ(p){ const at=SPROUTED.get(p); if(at==null) return null; const t=G.t-at; if(t>620||t<-5000){ SPROUTED.delete(p); return null; } if(t<0) return [0.01,0.01];
  const e=1-Math.exp(-t/90)*Math.cos(t/62); return [Math.max(0.01,1+(1-e)*0.35)*Math.min(1,t/80),Math.max(0.01,e)]; }
{ const harvest0=harvestOne; let n=0, at=0;
  harvestOne=function(plot){ const sp=plot.sp, now=performance.now(); if(now-at>60) n=0; at=now; const r=harvest0(plot); popOut((c,x,y,box)=>drawCropIcon(c,sp,x,y,box),plot.x,plot.y,n++); return r; };
  const choose0=menuChoose;
  menuChoose=function(i,many){ const had=new Set(plots.filter(p=>p.sp)); const r=choose0(i,many); let k=0; plots.forEach(p=>{ if(p.sp&&!had.has(p)) plantAt(p,k++); }); return r; }; }

/* ---------- what's been found, shown ---------- */
/* a story's {popup, item:{gear|good|coins}}: the thing itself, popping in big over a slow turn of light (drawPopup, 16-story.js) */
const popPicKey=p=>p.gear?equipPic(p.gear):p.good?(GOODS[p.good].pic||GOODS[p.good].name.toLowerCase()):'', popPicOk=p=>!!p&&(p.coins>0||!!(typeof SHOP_ART!=='undefined'&&SHOP_ART[popPicKey(p)]&&shopArtImg()));
function drawPopPic(p,cx,cy,t){
  const e=t<110?0.4+0.8*t/110:t<240?1.2-0.2*(t-110)/130:1, a=clamp(t/260,0,1);
  b.save(); b.translate(cx,cy); b.save(); b.rotate(t/3800); for(let i=0;i<12;i++){ b.rotate(TAU/12); const g=b.createLinearGradient(0,0,0,-58); g.addColorStop(0,'rgba(255,238,170,'+0.34*a+')'); g.addColorStop(1,'rgba(255,238,170,0)'); b.fillStyle=g; b.beginPath(); b.moveTo(0,0); b.lineTo(-(i%2?5:9),-(i%2?46:58)); b.lineTo(i%2?5:9,-(i%2?46:58)); b.closePath(); b.fill(); } b.restore();
  b.scale(e,e); if(p.coins) [[-15,9,0],[14,10,1],[0,3,2],[-7,-6,3],[9,-8,4]].slice(0,p.coins<60?3:5).forEach(([x,y,i])=>coinPic(x,y,11.5,i)); else drawShopPic(popPicKey(p),0,0,62,62); b.restore();
  for(let i=0;i<6;i++){ const q=((t/1500)+i/6)%1, an=i*2.4+Math.floor(t/1500+i/6)*1.7, r=26+16*q; glowAt(cx+Math.cos(an)*r*1.3,cy+Math.sin(an)*r*0.75,3.4*Math.sin(q*Math.PI)+0.5,'#fff3c0',0.9*Math.sin(q*Math.PI)*a); } }
function coinPic(x,y,r,i){ b.save(); b.translate(x,y); b.rotate(-0.2+i*0.13); b.lineWidth=1.6; b.strokeStyle='#5a3a10'; b.fillStyle='#e0a030'; b.beginPath(); b.ellipse(0,1.6,r,r*0.86,0,0,TAU); b.fill(); b.stroke(); b.fillStyle='#ffd24a'; b.beginPath(); b.ellipse(0,0,r,r*0.84,0,0,TAU); b.fill(); b.stroke();
  b.lineWidth=1.1; b.strokeStyle='#c88a1e'; b.beginPath(); b.ellipse(0,0,r*0.72,r*0.59,0,0,TAU); b.stroke(); b.strokeStyle='#fff6c8'; b.lineWidth=1.5; b.beginPath(); b.ellipse(0,0,r*0.84,r*0.7,0,Math.PI*1.05,Math.PI*1.5); b.stroke(); b.restore(); }

/* ---------- dust at her heels ---------- */
let DUST=[]; const DUST_COL={snow:'#ffffff',sand:'#f6ead2',gravel:'#d9c4a0',grass:'#dcd6ae'}, DUSTY={garden:'grass',mountain:'gravel',forest:'grass',deepwoods:'grass',backlane:'gravel',graveyard:'grass',cove:'grass',bayside:'grass'};
function runDust(){ const P=G.player; if(!FX2||!P.running||G.swim||G.indoors||(curPlace()||{}).room||/rain|storm/.test(wxKey())||openingOn()) return;
  const kind=printGround()||(G.area==='bayside'&&onPlanks(G.player.x,G.player.y+9)||season()==='winter'?null:DUSTY[G.area]); if(!kind) return;      /* (none on the village's paving or a boardwalk) */
  const ax=P.aimX||0, ay=(P.aimX||P.aimY)?P.aimY||0:1, d=Math.hypot(ax,ay)||1, z=placeKait(P.y);
  for(let i=0;i<3;i++) DUST.push({area:G.area,x:P.x-ax/d*7*z+rnd(-3,3),y:P.y+11-ay/d*3*z+rnd(-1,1),vx:-ax/d*rnd(0.006,0.02),r:rnd(2,3.6)*z,t:0,life:rnd(300,520),col:DUST_COL[kind]}); if(DUST.length>40) DUST.splice(0,DUST.length-40); }
{ const step0=footstep; footstep=function(vol){ step0(vol); runDust(); };
  const prints0=drawPrints;
  drawPrints=function(cam){ prints0(cam); if(!DUST.length) return; const dt=clamp(G.t-(drawPrints.last||G.t),0,50); drawPrints.last=G.t;
    for(const o of DUST){ o.t+=dt; const q=o.t/o.life; if(q>=1||o.area!==G.area) continue; o.x+=o.vx*dt; if(o.vy) o.y+=o.vy*dt; b.globalAlpha=(o.k||0.42)*(1-q)*Math.min(1,q*6); b.fillStyle=o.col; b.beginPath(); b.ellipse(o.x-cam.x,o.y-cam.y-4*q,o.r*(0.8+1.5*q),o.r*(0.55+1*q),0,0,TAU); b.fill(); }
    b.globalAlpha=1; DUST=DUST.filter(o=>o.t<o.life&&o.area===G.area); if(!DUST.length) drawPrints.last=0; }; }

/* ---------- her own big sheets kept unpacked ----------
   Her walk is 34 to 50 MB unpacked, her run about 26: with a crowd or a big place about, whichever wasn't being drawn fell out of the browser's
   picture cache, and going from running to walking stopped the game for up to a second as it was unpacked again (the user, Dec 24). So the two
   in use are cut into rows (cutSheet, 00-core.js), her run made ready while she's still walking; one not drawn for a minute is let go.
   (One in her own dyes is a canvas already.) */
const HER_KEPT=new Map(), HER_BIG=4e6;
function herSheet(im,cw,ch){ if(!im||im.getContext||!(im.naturalWidth*im.naturalHeight>HER_BIG)) return im; let K=HER_KEPT.get(im), now=performance.now();
  if(!K){ K={}; HER_KEPT.set(im,K); (im.decode?im.decode():Promise.resolve()).catch(()=>{}).then(()=>{ if(HER_KEPT.get(im)!==K||im._cut) return; const rows=[]; for(let y=0;y+ch<=im.naturalHeight+1;y+=ch){ const L=[]; for(let x=0;x+cw<=im.naturalWidth+1;x+=cw) L.push([x,y,cw,ch]); rows.push(L); } cutSheet(im,rows); });
    for(const [i,q] of HER_KEPT) if(q!==K&&now-q.used>60000){ if(i._free) i._free(); i._cut=null; HER_KEPT.delete(i); } }
  K.used=now; return im; }
let herRunAt=0;
kaitlynFrame=(was=>function(dir,t,moving){ const f=was(dir,t,moving); if(!f) return f; f.img=herSheet(f.img,f.cw,f.ch);
  const P=G&&G.player, now=performance.now(); if(P&&now-herRunAt>1500){ herRunAt=now; const r=P.running; try{ for(const run of [true,false]){ P.running=run; const q=was(dir,0,true); if(q) herSheet(q.img,q.cw,q.ch); } } finally{ P.running=r; } }
  return f; })(kaitlynFrame);
