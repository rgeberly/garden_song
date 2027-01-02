/* ---------- re-setting an accessory with Sister Colette (Jan 1, 2027, the user's yes) ----------
   A second tab on her crafts screen ("Re-set"). Pick an accessory she has that gives plain points (Strength, Intelligence, Defense, Agility, Luck, max
   HP, max MP), and for one pest's rare find and a fee (RS_FEE of what it cost in a shop; for one that was never sold RS_PT coins a point) she moves them
   all to whichever one is picked. The five are worth the same; RS_HP of max HP or RS_MP of max MP is worth one of them. What it does besides (EXP,
   poison, song power...) never changes, nor does what it takes away (the Armadillo Shield's Agility). One setting at a time, always worked out from how
   it was made, and putting it back is free. There's only ever one of each accessory to wear, so it's kept by its key: G.reset[key]=stat, save key `re`.
   A piece that gives some of everything can't be re-set (RS_NOT).
   Everything else reads EQUIP[key].stats and .desc, so those are what's changed (rsApply, from RS0, how each was made, as a game opens).
   The screen is the crafts' own (54-cooking.js): CRF.tab 0 or 1, with CRF.L the accessories' keys in the second; focus 'grid', 'stat' (RS_ST, then As it
   was), 'drop' (which find she gives) and 'go'. */
const RS_ST=['str','int','def','agi','luk','hp','mp'], RS_HP=10/3, RS_MP=2, RS_FEE=1/3, RS_PT=80, RS_NOT=['whittledcharm','buttonbracelet'], RS0={};
const RSW={tabs:["Crafts","Re-set"],empty:["\"Bring me a charm that makes you stronger, or quicker, or harder to knock down.\"","\"I can teach it to do one of the others.\""],was:"As it was",want:"She'll want a rare find",
  none:"Rare finds come from pests, now and then.",free:"Free",done:k=>"Sister Colette re-set the "+EQUIP[k].name+".",back:k=>"The "+EQUIP[k].name+" is as it was.",same:"It's set that way now."};
/* (how each was made: taken again at the end of 157-gear-tiers.js, which changes them) */
function rsTake(){ for(const k in RS0) delete RS0[k]; for(const k in EQUIP){ const E=EQUIP[k]; if(E.slot==='acc'&&E.stats&&!RS_NOT.includes(k)&&RS_ST.some(s=>E.stats[s]>0)) RS0[k]={stats:E.stats,desc:E.desc}; } }
rsTake();
const rsPts=k=>{ const S=RS0[k].stats; return RS_ST.reduce((a,s)=>a+Math.max(0,S[s]||0)/(s==='hp'?RS_HP:s==='mp'?RS_MP:1),0); };
/* how it would be with its points in st (null: as it was made) */
function rsStats(k,st){ const S=RS0[k].stats, own=RS_ST.filter(s=>S[s]>0); if(!st||own.length===1&&own[0]===st) return S; const p=rsPts(k), o={}; for(const s in S) if(S[s]<0) o[s]=S[s];
  const n=st==='hp'?Math.max(5,Math.round(p*RS_HP/5)*5):st==='mp'?Math.round(p*RS_MP):Math.max(1,Math.floor(p+1e-6)); o[st]=(o[st]||0)+n; if(!o[st]) delete o[st]; return o; }
const rsSame=(k,st)=>rsStats(k,st)===RS0[k].stats, rsName=st=>st==='hp'||st==='mp'?"max "+STAT_NAME[st]:STAT_NAME[st];
/* its words, with the points' own changed */
function rsDesc(k,st){ if(rsSame(k,st)) return RS0[k].desc; const S=rsStats(k,st), v=S[st]||0; let d=RS0[k].desc, first=true;
  if((RS0[k].stats[st]||0)<0) d=d.replace(new RegExp('(, | and )-\\d+ '+rsName(st)),'');
  return d.replace(/(, and |, | and )?\+(\d+) (Strength|Intelligence|Defense|Agility|Luck|max HP|max MP)/g,(m0,sep)=>{ if(!first) return ''; first=false; return (sep||'')+signed(v)+" "+rsName(st); }); }
function rsApply(){ const R=G.reset||{}; for(const k in RS0){ const st=R[k]; EQUIP[k].stats=rsStats(k,st); EQUIP[k].desc=rsDesc(k,st); } }
const rsFee=k=>{ const c=EQUIP[k].cost; return c?Math.max(50,Math.round(c*RS_FEE/10)*10):Math.max(100,Math.round(rsPts(k)*RS_PT/50)*50); };
const rsList=()=>Object.keys(RS0).filter(k=>EQUIP[k].own()).sort((a,z)=>rsPts(a)-rsPts(z)||EQUIP[a].name.localeCompare(EQUIP[z].name));
/* the rare finds in her bag, the ones no craft wants first, then by worth */
const rsDrops=()=>{ const R=new Set(Object.values(PEST_DROPS).map(D=>D[1])); return Object.keys(G.goods).filter(k=>G.goods[k]>0&&R.has(k)&&GOODS[k]&&GOODS[k].kind!=='quest').sort((a,z)=>(isMat(a)?1:0)-(isMat(z)?1:0)||GOODS[a].value-GOODS[z].value||a.localeCompare(z)); };
const rsNow=k=>(G.reset||{})[k]||null, rsIs=(k,st)=>rsSame(k,st)?rsSame(k,rsNow(k)):rsNow(k)===st;
saveObj=(was=>function(){ const o=was.apply(this,arguments), R=G.reset||{}; if(Object.keys(R).length) o.re={...R}; return o; })(saveObj);
applySave=(was=>function(o){ G.reset={}; const q=o&&o.re; if(q) for(const k in q) if(RS0[k]&&RS_ST.includes(q[k])) G.reset[k]=q[k]; rsApply(); return was.apply(this,arguments); })(applySave);          /* (before the rest of it: everyone's max HP is worked out there) */

/* ---------- the tab ---------- */
function rsTab(t){ const K=CRF; if(!K||(K.tab||0)===t) return; K.keep=K.keep||{}; K.keep[K.tab||0]=[K.idx,K.top]; K.tab=t; K.L=t?rsList():craftList(); const q=K.keep[t]||[0,0]; K.idx=Math.min(q[0],K.L.length); K.top=q[1]; K.focus='grid'; K.msg=null; K.gx=null; K.last=null; K.st=0; crfSee(); sfxAt('menu_tab')>0||sfxAt('menu_move'); }
const rsTabs=L=>{ const g=L.grid; return [0,1].map(i=>L.wide?{x:g.x+10+i*((g.w-20)/2),y:g.y+8,w:(g.w-20)/2-4,h:31}:{x:g.x+97+i*92,y:g.y+4,w:88,h:24}); };
const rsDrop=()=>{ const K=CRF, D=rsDrops(); if(!D.length) return null; const i=Math.max(0,D.indexOf(K.drop)); K.drop=D[i]; return D[i]; };
function rsDropStep(d){ const D=rsDrops(); if(D.length<2){ sfxAt('cant_do_that'); return; } rsDrop(); CRF.drop=D[(D.indexOf(CRF.drop)+d+D.length)%D.length]; sfxAt('menu_move'); }
const rsPick=()=>RS_ST[CRF.st]||null;                       /* (the eighth: as it was) */
const rsWhyNot=k=>{ const st=rsPick(); if(rsIs(k,st)) return RSW.same; if(rsSame(k,st)) return null; return !rsDrop()?RSW.none:G.coins<rsFee(k)?"Not enough coins.":null; };
function rsGo(){ const K=CRF, k=K.L[K.idx]; if(!k) return; const why=rsWhyNot(k), st=rsPick(); if(why){ sfxAt('cant_do_that'); crfSay(why,WIN_TXT.bad); return; }
  G.reset=G.reset||{}; const back=rsSame(k,st); if(back) delete G.reset[k]; else { const d=rsDrop(); G.goods[d]--; if(!(G.goods[d]>0)) delete G.goods[d]; G.coins-=rsFee(k); G.reset[k]=st; }
  rsApply(); Object.keys(G.equip).forEach(id=>refitMember(id)); sfxAt('buy'); K.made=G.t; K.focus='grid'; const t=back?RSW.back(k):RSW.done(k); say(t); crfSay(t,WIN_TXT.gold); autoSave(); }
function rsOpenCard(){ const K=CRF, k=K.L[K.idx]; if(!k) return; K.focus='stat'; const i=RS_ST.findIndex(s=>!rsIs(k,s)); K.st=i<0?0:i; sfxAt('menu_confirm'); }
function rsKey(k){ const K=CRF, n=K.L.length, mv=()=>sfxAt('menu_move');
  if(K.focus==='grid'){ if(isBack(k)) crfLeave(); else if(isOk(k)){ if(K.idx>=n) crfLeave(); else rsOpenCard(); } else if(isLeft(k)) crfStep(-1,0); else if(isRight(k)) crfStep(1,0); else if(isUp(k)) crfStep(0,-1); else if(isDown(k)) crfStep(0,1); return; }
  if(isBack(k)){ K.focus=K.focus==='go'?'stat':'grid'; sfxAt('menu_cancel'); return; }
  if(K.focus==='stat'){ const r=Math.floor(K.st/4), c=K.st%4; K.msg=null;
    if(isOk(k)){ K.focus='go'; sfxAt('menu_confirm'); } else if(isLeft(k)){ if(c){ K.st--; mv(); } } else if(isRight(k)){ if(c<3){ K.st++; mv(); } } else if(isUp(k)){ if(r){ K.st-=4; mv(); } } else if(isDown(k)){ if(!r) K.st+=4; else K.focus='drop'; mv(); } return; }
  if(K.focus==='drop'){ if(isLeft(k)) rsDropStep(-1); else if(isRight(k)) rsDropStep(1); else if(isUp(k)){ K.focus='stat'; mv(); } else if(isDown(k)||isOk(k)){ K.focus='go'; mv(); } return; }
  if(isUp(k)){ K.focus='drop'; mv(); } else if(isOk(k)) rsGo(); }
crfKey=(was=>function(k){ if(CRF.focus==='grid'&&(k==='q'||k==='e')){ rsTab(CRF.tab?0:1); return; } return CRF.tab?rsKey(k):was(k); })(crfKey);
function rsCard(L){ const K=L.card, w=K.w, W=L.wide, x0=K.x+(W?12:10), iw=w-(W?24:20), sw=iw/4, sy=K.y+(W?166:96), sh=W?38:28, sp=W?42:31;
  return {pic:W?{x:K.x+76,y:K.y+82,s:112}:{x:K.x+48,y:K.y+48,s:72},tx:K.x+(W?146:92),tw:w-(W?158:102),ty:K.y+(W?40:25),lines:W?6:4,
    st:Array.from({length:8},(_,i)=>({x:x0+(i%4)*sw,y:sy+Math.floor(i/4)*sp,w:sw-4,h:sh})),drop:{x:x0,y:K.y+(W?262:164),w:iw,h:W?44:38},msgY:K.y+(W?330:218),feeY:0,btn:{x:x0,y:K.y+(W?360:228),w:iw,h:W?48:46}}; }
crfTouch=(was=>function(x,y){ const K=CRF, n=K.L.length, L=kitLay(K.top,n), hit=r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h, t=rsTabs(L).findIndex(hit); if(t>=0){ rsTab(t); return; } if(!K.tab) return was(x,y);
  const Q=L.list, inList=hit(Q), i=L.cells.findIndex((c,q)=>c.see&&hit(c)&&(q>=n||inList)); K.drag=inList?{y}:null;
  if(x>Q.x+Q.w/2-26&&x<Q.x+Q.w/2+26){ if(y>Q.y-12&&y<Q.y+9&&K.top>0){ crfScroll(-1); return; } if(y>Q.y+Q.h-9&&y<Q.y+Q.h+12&&K.top<kitTopMost(n)){ crfScroll(1); return; } }
  if(i>=0){ if(i>=n){ crfLeave(); return; } if(K.idx!==i){ K.idx=i; K.msg=null; K.gx=null; sfxAt('menu_move'); } K.focus='grid'; rsOpenCard(); K.focus='grid'; return; }
  if(K.idx>=n) return; const C=rsCard(L), j=C.st.findIndex(hit); if(j>=0){ K.st=j; K.focus='stat'; K.msg=null; sfxAt('menu_move'); return; }
  if(hit(C.drop)){ K.focus='drop'; rsDropStep(x<C.drop.x+C.drop.w/2?-1:1); return; } if(hit(C.btn)){ K.focus='go'; rsGo(); } })(crfTouch);
drawCrafts=(was=>function(dt){ const K=CRF, T0=TOWN_SHOPS.craft.title;
  if(K.tab) drawReset(dt); else { TOWN_SHOPS.craft.title=""; try{ was(dt); } finally{ TOWN_SHOPS.craft.title=T0; } }
  /* (the two tabs, where the title was) */
  rsTabs(kitLay(0,K.L.length)).forEach((r,i)=>{ const on=i===(K.tab||0); m.save(); m.scale(SC,SC); m.fillStyle=on?'rgba(255,224,138,.16)':'rgba(10,15,42,.4)'; m.strokeStyle=on?'rgba(255,224,138,.85)':'rgba(200,212,255,.3)'; m.lineWidth=on?1.4:1; m.beginPath(); m.roundRect(r.x,r.y,r.w,r.h,6); m.fill(); m.stroke(); m.restore();
    TSfit(RSW.tabs[i],r.x+r.w/2,r.y+r.h/2+(WIDE?6:5.5),r.w-8,WIDE?18:17,on?WIN_TXT.gold:WIN_TXT.body,'center',on,0.7); }); })(drawCrafts);
function drawReset(dt){ const K=CRF, n=K.L.length, L=kitLay(K.top,n), st=glide(K,'top',K.top,'rst'), LG=kitLay(st,n), cell=i=>{ const k=K.L[i]; return {id:null,pic:equipPic(k),name:EQUIP[k].name,ok:true,st:0}; };
  const k=K.L[K.idx<n?K.idx:(K.last||0)]||null, pulse=0.65+0.35*Math.sin(G.t/240); if(K.idx<n) K.last=K.idx; kitRepeat(dt,K,crfKey); if(K.msg&&G.t-K.msg.t>3200) K.msg=null; if(CRF!==K||!K.tab) return;
  shelfBack(K,L,LG,n,cell); rpgWin(L.card); const C=rsCard(L), s=rsPick(), free=k&&K.focus!=='grid'&&rsSame(k,s), why=k&&rsWhyNot(k), d=rsDrop(), D=rsDrops(), box=(r,on,hi)=>{ b.fillStyle=on?'rgba(150,180,255,.30)':'rgba(10,15,42,.42)'; b.beginPath(); b.roundRect(r.x,r.y,r.w,r.h,6); b.fill(); b.strokeStyle=on&&hi?'rgba(255,224,138,'+pulse+')':on?'rgba(255,224,138,.5)':'rgba(200,212,255,.3)'; b.lineWidth=on?1.7:1; b.stroke(); };
  if(k){ const P=C.pic, pop=K.made&&G.t-K.made<420?1+0.14*Math.sin((G.t-K.made)/420*Math.PI):1; glowAt(P.x,P.y,P.s*0.72,'#c8b0f0',0.2+(pop>1?0.3:0)); shelfIcon({pic:equipPic(k)},P.x,P.y,P.s*pop);
    C.st.forEach((r,i)=>box(r,i===K.st&&K.focus!=='grid',K.focus==='stat'));
    b.globalAlpha=free?0.4:1; box(C.drop,K.focus==='drop',true); if(d) drawGoodIcon(b,d,C.drop.x+(L.wide?56:44),C.drop.y+C.drop.h/2,L.wide?34:28); b.globalAlpha=1;
    { const r=C.btn, on=K.focus==='go'; b.globalAlpha=why?0.5:1; b.fillStyle='rgba(10,15,42,.5)'; b.beginPath(); b.roundRect(r.x,r.y,r.w,r.h,7); b.fill(); b.strokeStyle=on?'rgba(255,224,138,'+pulse+')':'rgba(200,212,255,.5)'; b.lineWidth=on?1.8:1.2; b.stroke(); if(on) winCursor(r.x+2,r.y+2,r.w-4,r.h-4); b.globalAlpha=1; } }
  blit(); bigOn(); shelfWords(K,L,LG,n,cell,"");
  { const N0=L.note, wd=L.wide; TS(G.coins.toLocaleString()+"c",N0.x,N0.y+(wd?23:15),wd?19:15,WIN_TXT.gold,'left',true); }
  if(!k){ let y=L.card.y+L.card.h/2-20; RSW.empty.forEach(t=>wrapLines(t,16,L.card.w-40).forEach(l=>{ TS(l,L.card.x+L.card.w/2,y,16,WIN_TXT.body,'center'); y+=15; })); return; }
  { const w=C.tw, wd=L.wide, lh=wd?13:12, on=Object.keys(G.equip).find(id=>wears(id,k)), cur=rsNow(k);
    TSfit(EQUIP[k].name,C.tx,C.ty,w,wd?27:22,WIN_TXT.title,'left',true,0.7); const sub=[on?PARTY_INFO[on].name+" has it on":"",cur?"Re-set":""].filter(Boolean).join("  ·  "); if(sub) TSfit(sub,C.tx,C.ty+(wd?20:16),w,14,WIN_TXT.mp,'left');
    wrapLines(EQUIP[k].desc,14.5,w).slice(0,C.lines).forEach((l,i)=>TS(l,C.tx,C.ty+(wd?40:sub?31:20)+i*lh,14.5,WIN_TXT.good,'left')); }
  C.st.forEach((r,i)=>{ const q=RS_ST[i]||null, S=rsStats(k,q), is=rsIs(k,q), sel=i===K.st&&K.focus!=='grid', col=is?WIN_TXT.gold:sel?WIN_TXT.title:WIN_TXT.body, wd=L.wide, nm=q?q==='hp'||q==='mp'?rsName(q).replace('max','Max'):STAT_NAME[q]:RSW.was, v=q?signed(S[q]||0):is?"":RSW.free;
    TSfit(nm,r.x+r.w/2,r.y+(v?(wd?15:12.5):r.h/2+5),r.w-6,wd?13.5:13,col,'center',is||sel,0.6); if(v) TSfit(v,r.x+r.w/2,r.y+(wd?31:24.5),r.w-6,wd?17:15.5,col,'center',true,0.6); });
  { const r=C.drop, wd=L.wide, y=r.y+r.h/2, col=free?WIN_TXT.off:d?WIN_TXT.title:WIN_TXT.bad; if(d){ if(D.length>1){ TS("◀",r.x+(wd?18:13),y+5,15,col,'center'); TS("▶",r.x+r.w-(wd?18:13),y+5,15,col,'center'); } const t="Have "+G.goods[d], x=r.x+(wd?82:64), rw=r.x+r.w-(wd?36:27);
      TS(t,rw,y+5,14.5,free?WIN_TXT.off:WIN_TXT.good,'right'); TSfit("One "+GOODS[d].name,x,y+5,rw-x-TW(t,14.5)-8,wd?17:15.5,col,'left',true,0.65); } else TSfit(RSW.want,r.x+r.w/2,y+5,r.w-16,15,col,'center'); }
  { const M=K.msg||(why&&why!==RSW.same&&K.focus!=='grid'?{text:why,col:WIN_TXT.bad}:null); if(M) TSfit(M.text,L.card.x+L.card.w/2,C.msgY,L.card.w-20,15,M.col,'center'); }
  { const r=C.btn, on=K.focus==='go', fee=rsFee(k); TS("Re-set",r.x+34,r.y+r.h/2+6,18,why?WIN_TXT.off:on?WIN_TXT.gold:WIN_TXT.title,'left',true); TS(free?RSW.free:fee.toLocaleString()+"c",r.x+r.w-14,r.y+r.h/2+6,17,free||G.coins>=fee?WIN_TXT.gold:WIN_TXT.bad,'right',true); } }
/* (the shoulders, and L2 / R2: from one tab to the other) */
gpShoulder=(was=>function(d,big){ if(G.scene==='cooking'&&CRF&&!CKG&&CRF.focus==='grid'){ rsTab(d<0?0:1); return; } return was.apply(this,arguments); })(gpShoulder);
/* to try it: one accessory and some finds, at her table */
function resetTest(){ ['clawcharm','lostring','pearlearring','scarf','clover','scalecharm','sharktooth','dilloshield','jellycharm','ouroborosring'].forEach(k=>{ G.gear[k]=true; }); ['lostring','morel','cocoon','irishell'].forEach(k=>{ G.goods[k]=3; }); G.coins=Math.max(G.coins,9000); openCrafts(FOLK_BY_NAME['Sister Colette'].obj); rsTab(1); return rsList().join(); }
