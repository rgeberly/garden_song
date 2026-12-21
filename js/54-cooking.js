/* ================================================================
   COOKING BY HAND, a first draft (Dec 20, 2026; the plan: drafts/new-features-draft.md, section 5)
   At the stove, picking a dish asks: Cook it (as it always was) or Cook it myself: three short steps, one button for all of them
   (A, J, a tap anywhere). What steps a dish has is COOK_STEPS:
     chop    the knife crosses the board: press as it's over each mark
     flip    a needle swings: press while it's in the gold, three times, each a little quicker
     stir    hold to stir faster, let go to slow down, and keep the spoon's speed in the band as it drifts
     season  hold to pour, let go at the line
   Each step scores 0-100 (STEP_OK: what's good, what's only all right); their average makes the stars (STARS_AT). One star is the dish as
   it was; two restores a quarter more, three half as much again, and as a gift it's loved by anyone who'd have liked it. It's never worse
   than the quick way. A dish made with three stars once can be made that well again without playing (G.lore.chef: the best by dish), for
   CHEF_MIN more minutes.
   The better dishes are goods of their own (GOODS, <id>_2 and <id>_3: base, stars), made here from the plain ones.
   ================================================================ */
const COOK_STEPS={gardensalad:['chop','stir','season'],berryjam:['chop','stir','season'],pumpkinsoup:['chop','stir','season'],grilledfish:['chop','flip','season'],risotto:['chop','stir','season'],
  sorbet:['chop','stir','season'],avotoast:['chop','flip','season'],greensstew:['chop','stir','season'],satsumatart:['chop','stir','flip']};
const STEP_INFO={chop:["Chop on the beat","Press as the knife crosses each mark."],flip:["Flip it in the gold","Press when the needle's in the gold. Three times."],
  stir:["Keep it moving","Hold to stir faster, let go to slow down. Stay in the band."],season:["Season to the line","Hold to pour, and let go at the line."]};
const COOK_COLD=['gardensalad','sorbet'];      /* (no fire under these) */
const STARS_AT=[0,60,84], STAR_MUL=[1,1.25,1.5], CHEF_MIN=15;
const cookStars=p=>STARS_AT.filter(a=>p>=a).length, starText=n=>"★".repeat(n)+"☆".repeat(3-n);
const bestStars=id=>(G.lore.chef||{})[id]||0;
/* the better dishes */
const to5=v=>Math.max(5,Math.round(v/5)*5);
RECIPES.forEach(R=>{ const g=GOODS[R.id]; [2,3].forEach(n=>{ const use={}; for(const k in g.use) use[k]=Math.min(100,to5(g.use[k]*STAR_MUL[n-1]));
  GOODS[R.id+'_'+n]={...g,name:g.name+" "+"★".repeat(n),pic:g.pic||g.name.toLowerCase(),use,base:R.id,stars:n,flavor:n===3?g.flavor+" Cooked just right.":g.flavor}; }); });
{ const worth=giftWorth; giftWorth=function(name,x){ const g=x.good&&GOODS[x.good]; if(!g||!g.base) return worth(name,x); const w=worth(name,{...x,good:g.base}); return w==='like'&&g.stars===3?'love':w; }; }

/* ---------- at the stove ---------- */
function askHow(R){ const g=GOODS[R.id], best=bestStars(R.id);
  if(!canCook(R)){ cook(R); return; }
  ask=null; G.scene='world'; const quick=()=>{ cook(R,best>=3?3:1,best>=3?CHEF_MIN:0); askCook(); };
  askFolk(null,{title:g.name,sub:best?"Your best: "+starText(best):"Cooked by hand it can come out better.",answers:[{name:"Cook it myself",say:{run:()=>startCooking(R)}},{name:best>=3?"Cook it ★★★ ("+(COOK_MIN+CHEF_MIN)+" min)":"Cook it",say:{run:quick}}],none:{run:askCook}}); }
/* (what the kitchen always did, with how well it came out: 30-home.js's cook) */
{ const plain=cook; cook=function(R,stars=1,more=0){ if(stars<2) return plain(R); if(!canCook(R)||G.clock+COOK_MIN+more>=DAY_END) return plain(R);
    R.needs.forEach(([k,n])=>ingTake(k,n)); const id=R.id+'_'+stars; addGood(id); (G.lore.cooked||(G.lore.cooked={}))[R.id]=(G.lore.cooked[R.id]||0)+1; passTime(COOK_MIN+more); sfxAt('cook_done');
    say("Made "+aOrAn(GOODS[id].name)+"! "+cap(effText(goodEffect(id)))+"."); autoSave(); return true; }; }

/* ---------- the game ---------- */
let CKG=null;                                     /* {R, steps, i, st:'ready'|'go'|'done'|'end', t, S scores, ...each step's own} */
const CK_READY=1100, CK_DONE=900, CHOP_MS=4200, CHOP_AT=[650,1100,1550,2220,2670,2900,3350,3800], STIR_MS=5600;
function startCooking(R){ if(G.clock+COOK_MIN>=DAY_END){ cook(R); return; }
  CKG={R,steps:COOK_STEPS[R.id]||['chop','stir','season'],i:0,st:'ready',t:0,S:[],hold:false,pops:[],loop:null}; padVec={x:0,y:0}; padId=null; btnHeld=false; G.scene='cooking'; }
const ckStep=()=>CKG.steps[CKG.i];
function ckBegin(){ const s=ckStep(); Object.assign(CKG,{st:'go',t:0,hop:0}); ckQuiet();
  if(s==='chop') CKG.marks=CHOP_AT.map(t=>({t,hit:0}));
  if(s==='flip') Object.assign(CKG,{n:0,zone:0.7,fl:[],needle:0,ph:0,loop:sfxLoopAt('cook_sizzle')});
  if(s==='stir') Object.assign(CKG,{v:0.1,band:0.5,good:0,ang:0,loop:COOK_COLD.includes(CKG.R.id)?null:sfxLoopAt('cook_boil')});
  if(s==='season') Object.assign(CKG,{pour:0,goal:0.6+Math.random()*0.26,poured:false}); }
function ckQuiet(){ if(CKG&&CKG.loop){ CKG.loop.stop(); CKG.loop=null; } }
const ckPop=(text,col)=>CKG.pops.push({text,col,t:0});
function ckFinish(p){ CKG.S.push(clamp(Math.round(p),0,100)); ckQuiet(); CKG.st='done'; CKG.t=0; const s=cookStars(p); ckPop(s===3?"Perfect!":s===2?"Nice!":"Well, it's food.",s===3?'#ffe08a':s===2?'#b8f0a0':'#ffb0a0'); sfx(s===3?'correct_order':s===2?'menu_confirm':'burn_food',s===1?0.6:1); }
function ckEnd(){ const p=CKG.S.reduce((a,v)=>a+v,0)/CKG.S.length, n=cookStars(p), R=CKG.R; CKG.st='end'; CKG.t=0; CKG.stars=n; CKG.was=bestStars(R.id); ckQuiet();
  if(n>CKG.was) (G.lore.chef||(G.lore.chef={}))[R.id]=n; cook(R,n); CKG.made=GOODS[n>1?R.id+'_'+n:R.id]; sfxAt(n===3?'cook_perfect':'cook_good'); }
function ckPress(){ if(!CKG) return; if(CKG.st==='ready'){ if(CKG.t>250) ckBegin(); return; }
  if(CKG.st==='end'){ if(CKG.t>700){ CKG=null; G.scene='world'; sfxAt('menu_confirm'); askCook(); } return; }
  if(CKG.st!=='go') return; CKG.hold=true; const s=ckStep();
  if(s==='chop'){ CKG.hop=140; sfxAt('cook_chop'); let best=null, bd=190; CKG.marks.forEach(m=>{ const d=Math.abs(m.t-CKG.t); if(!m.hit&&d<bd){ bd=d; best=m; } }); if(best){ best.hit=bd<75?100:bd<130?70:35; if(bd<75) ckPop("!",'#ffe08a'); } else CKG.miss=(CKG.miss||0)+1; }
  else if(s==='flip'){ const d=Math.abs(CKG.needle-CKG.zone), p=d<0.06?100:d<0.13?68:20; CKG.fl.push(p); CKG.n++; CKG.hop=430; sfxAt('cook_flip'); ckPop(p===100?"Golden!":p===68?"Nice flip":"Oops",p===100?'#ffe08a':p===68?'#b8f0a0':'#ff9a8a'); CKG.zone=0.25+Math.random()*0.55; if(CKG.n>=3) ckFinish(CKG.fl.reduce((a,v)=>a+v,0)/3); } }
function ckRelease(){ if(!CKG) return; CKG.hold=false; if(CKG.st==='go'&&ckStep()==='season'&&CKG.pour>0.04&&!CKG.poured){ CKG.poured=true; const d=Math.abs(CKG.pour-CKG.goal); ckFinish(d<0.035?100:d<0.08?82:d<0.16?60:25); } }
function updateCooking(dt){
  if(!CKG) return; const C=CKG; C.t+=dt; C.hop=Math.max(0,(C.hop||0)-dt); C.pops.forEach(p=>p.t+=dt); C.pops=C.pops.filter(p=>p.t<900);
  if(C.st==='ready'&&C.t>CK_READY+900) ckBegin();
  else if(C.st==='done'&&C.t>CK_DONE){ C.i++; if(C.i>=C.steps.length) ckEnd(); else { C.st='ready'; C.t=0; } }
  else if(C.st==='go'){ const s=ckStep();
    if(s==='chop'&&C.t>CHOP_MS){ const m=C.miss||0; C.miss=0; ckFinish(C.marks.reduce((a,q)=>a+q.hit,0)/C.marks.length-m*5); }
    else if(s==='flip'){ C.ph+=dt/(560-C.n*80); C.needle=0.5+0.5*Math.sin(C.ph); if(C.t>15000) ckFinish(C.fl.reduce((a,v)=>a+v,0)/3); }
    else if(s==='stir'){ C.band=0.52+0.24*Math.sin(C.t/900)+0.08*Math.sin(C.t/370); C.v=clamp(C.v+(C.hold?1:-1)*dt/1150,0,1); C.ang+=C.v*dt/70; const d=Math.abs(C.v-C.band); if(C.t>700) C.good+=(d<0.12?1:d<0.2?0.5:0)*dt;
      if(C.loop) C.loop.set(0.3+C.v*0.5,0.85+C.v*0.4); if(C.hold&&(C.stirT=(C.stirT||0)-dt)<=0){ C.stirT=620; sfxAt('cook_stir'); } if(C.t>STIR_MS) ckFinish(C.good/(STIR_MS-700)*112); }
    else if(s==='season'&&C.hold&&!C.poured){ C.pour=Math.min(1,C.pour+dt/1500); if(C.pour>=1) ckRelease(); if((C.stirT=(C.stirT||0)-dt)<=0){ C.stirT=130; blip(2400+Math.random()*900,0.03,0.02,'triangle'); } } } }
function ckKey(k){ if(isBack(k)&&CKG&&CKG.st!=='end'){ ckQuiet(); CKG=null; G.scene='world'; sfxAt('menu_cancel'); askCook(); return; } if(isOk(k)||k==='e'||k===' ')ckPress(); }
addEventListener('keyup',e=>{ if(G&&G.scene==='cooking'&&['j','enter',' ','e'].includes((e.key||'').toLowerCase())) ckRelease(); });      /* (a tap's and a controller's: onTouchEnd, gpUp) */
function ckTouch(x,y){ const C=ckBox(); if(CKG&&CKG.st!=='end'&&y>C.y+C.h+2&&y<C.y+C.h+40&&Math.abs(x-LW/2)<60){ ckKey('escape'); return; } ckPress(); }

/* ---------- drawing it ---------- */
const ckBox=()=>{ const h=300, w=Math.min(LW-24,336); return {x:(LW-w)/2,y:Math.max(14,(VIEW_H-h)/2-18),w,h}; };
function drawCooking(dt){
  updateCooking(dt); if(!CKG){ drawWorld(); return; }
  drawWorld(); wipeBuf(); scrim(0.62); colOn(); const C=CKG, X=ckBox(), cx=LW/2, g=GOODS[C.R.id], s=C.st==='end'?null:ckStep(), by=X.y+X.h-54;
  panel(X.x,X.y,X.w,X.h); C.steps.forEach((q,i)=>{ const on=i<C.S.length, x=cx+(i-1)*26; b.fillStyle=on?['#ff9a8a','#b8f0a0','#ffe08a'][cookStars(C.S[i])-1]:i===C.i&&s?'rgba(255,255,255,.75)':'rgba(255,255,255,.22)'; b.beginPath(); b.arc(x,X.y+X.h-16,i===C.i&&s?5.5:4.5,0,TAU); b.fill(); });
  const mx=cx, my=X.y+158;
  if(s==='chop') ckBoard(mx,my,C); else if(s==='flip') ckPan(mx,my,C); else if(s==='stir') ckPot(mx,my,C); else if(s==='season') ckPour(mx,my,C);
  if(s&&C.st==='go'){ const bx=X.x+26, bw=X.w-52;
    if(s==='chop'||s==='flip'||s==='stir'){ b.fillStyle='#10163c'; b.beginPath(); b.roundRect(bx,by,bw,16,8); b.fill(); b.strokeStyle='rgba(200,212,255,.35)'; b.lineWidth=1; b.stroke(); }
    if(s==='chop'){ C.marks.forEach(m=>{ const x=bx+m.t/CHOP_MS*bw, past=C.t>m.t+190; b.fillStyle=m.hit?(m.hit===100?'#ffe08a':'#b8f0a0'):past?'#ff9a8a':'#f4f6ff'; b.beginPath(); b.arc(x,by+8,m.hit?5:4.4,0,TAU); b.fill(); }); ckNeedle(bx+clamp(C.t/CHOP_MS,0,1)*bw,by); }
    if(s==='flip'){ const z=(c,w)=>{ b.fillStyle=c; b.fillRect(Math.max(bx,bx+bw*(C.zone-w)),by,Math.min(bw,bw*w*2),16); }; z('rgba(184,240,160,.5)',0.13); z('#ffd84a',0.06); ckNeedle(bx+C.needle*bw,by); for(let i=0;i<3;i++){ b.fillStyle=i<C.n?'#ffe08a':'rgba(255,255,255,.25)'; b.beginPath(); b.arc(cx-16+i*16,by-12,4,0,TAU); b.fill(); } }
    if(s==='stir'){ const z=(c,w)=>{ const a=clamp(C.band-w,0,1), e=clamp(C.band+w,0,1); b.fillStyle=c; b.fillRect(bx+bw*a,by,bw*(e-a),16); }; z('rgba(184,240,160,.5)',0.2); z('#ffd84a',0.12); ckNeedle(bx+C.v*bw,by); b.fillStyle='rgba(255,255,255,.2)'; b.fillRect(bx,by+20,bw,3); b.fillStyle='#8ad8ff'; b.fillRect(bx,by+20,bw*clamp(C.t/STIR_MS,0,1),3); } }
  if(C.st==='end'){ const k=clamp(C.t/300,0,1); glowAt(cx,X.y+112,70*k,C.stars===3?'#ffe08a':'#a8d8ff',0.35); drawGoodIcon(b,C.R.id,cx,X.y+112,76); }
  if(C.st!=='end'){ b.fillStyle='rgba(16,22,60,.85)'; b.strokeStyle='rgba(200,212,255,.5)'; b.lineWidth=1.2; b.beginPath(); b.roundRect(cx-52,X.y+X.h+8,104,26,8); b.fill(); b.stroke(); }
  blit();
  if(C.st==='end'){ TS(C.made.name,cx,X.y+34,24,WIN_TXT.title,'center',true); for(let i=0;i<3;i++){ const q=clamp((C.t-250-i*260)/240,0,1); if(q>0) TS(i<C.stars?"★":"☆",cx+(i-1)*34,X.y+196,24+10*(1-q)+(i<C.stars?6:0),i<C.stars?'#ffe08a':'#7c84b0','center',true); }
    TSfit(cap(effText(goodEffect(C.stars>1?C.R.id+'_'+C.stars:C.R.id)))+".",X.x+16,X.y+226,X.w-32,17,WIN_TXT.good); TS(C.stars>C.was&&C.stars===3?"You've got the hang of it: you can always make it this well now.":C.stars>C.was&&C.was?"Your best yet!":C.stars===3?"Cooked just right.":"Tasty.",cx,X.y+250,15,WIN_TXT.note,'center');
    if(C.t>700&&Math.floor(G.t/400)%2===0) TS("▼",X.x+X.w-16,X.y+X.h-10,16,WIN_TXT.gold,'center'); return; }
  TS(g.name,cx,X.y+28,22,WIN_TXT.title,'center',true); TS((C.i+1)+". "+STEP_INFO[s][0],cx,X.y+50,18,WIN_TXT.mp,'center',true);
  if(C.st==='ready'){ TSfit(STEP_INFO[s][1],X.x+16,by+12,X.w-32,16,WIN_TXT.body); }
  TS(HT("Stop","Stop (H)"),cx,X.y+X.h+26,16,WIN_TXT.body,'center');
  C.pops.forEach(p=>{ const q=p.t/900; m.save(); m.globalAlpha=1-q*q; TS(p.text,cx,my-62-q*22,24,p.col,'center',true); m.restore(); }); }
function ckNeedle(x,y){ b.fillStyle='#ffffff'; b.strokeStyle='#14182e'; b.lineWidth=1.4; b.beginPath(); b.roundRect(x-2.6,y-6,5.2,28,2.6); b.fill(); b.stroke(); }
/* (the pictures: tools/build_cook.py's, cook.webp; drawn in code till it's loaded. ckArt draws one with its (ax, ay) share at x, y) */
let IMG_COOK=null; const cookImg=()=>{ if(!IMG_COOK) IMG_COOK=fetchImg('assets/sprites/cook.webp'); return imgOk(IMG_COOK)?IMG_COOK:null; };
function ckArt(n,x,y,ax=0.5,ay=0.5,rot=0,k=1){ const im=cookImg(), r=typeof COOK_ART!=='undefined'&&COOK_ART[n]; if(!im||!r) return false; const w=r[2]/3*k, h=r[3]/3*k;
  b.save(); b.translate(x,y); if(rot) b.rotate(rot); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(im,r[0],r[1],r[2],r[3],-w*ax,-h*ay,w,h); b.restore(); return true; }
const ckLine=(w=2)=>{ b.lineWidth=w; b.strokeStyle='#2a1a12'; b.lineJoin='round'; b.lineCap='round'; };
const ckCol=()=>GOODS[CKG.R.id].col;
function ckBoard(x,y,C){ const art=ckArt('board',x,y-6); ckLine(); if(!art){ b.fillStyle='#c98a4a'; b.beginPath(); b.roundRect(x-92,y-12,184,46,8); b.fill(); b.stroke(); b.strokeStyle='rgba(90,50,20,.35)'; b.lineWidth=1.2; for(let i=0;i<3;i++){ b.beginPath(); b.moveTo(x-84,y-1+i*11); b.quadraticCurveTo(x,y-5+i*11,x+84,y+1+i*11); b.stroke(); } }
  const done=C.st==='go'?clamp(C.t/CHOP_MS,0,1):0, n=8, kx=x-66+done*132; ckLine(1.6); for(let i=0;i<n;i++){ const cut=C.marks&&C.marks[i]&&(C.marks[i].hit||C.t>C.marks[i].t), px_=x-62+i*17+(cut?-3:0); b.fillStyle=ckCol(); b.beginPath(); b.roundRect(px_,y-20+(cut?2:0),cut?11:17,22,5); b.fill(); b.stroke(); b.fillStyle='rgba(255,255,255,.28)'; b.fillRect(px_+3,y-16,3,10); }
  const up=C.hop>0?Math.sin((1-C.hop/140)*Math.PI)*-2:-26; if(ckArt('knife',kx+4,y+8+up*0.8,0.62,0.95,0.95+(C.hop>0?-0.12:0))) return; b.save(); b.translate(kx,y-18+up); ckLine(1.8); b.fillStyle='#dfe6f0'; b.beginPath(); b.moveTo(-5,16); b.lineTo(-5,-34); b.quadraticCurveTo(14,-30,12,16); b.closePath(); b.fill(); b.stroke(); b.fillStyle='#6a3a20'; b.beginPath(); b.roundRect(-6,-58,9,25,3); b.fill(); b.stroke(); b.restore(); }
function ckFlame(x,y){ for(let i=0;i<7;i++){ const h=9+4*Math.sin(G.t/70+i*2); b.fillStyle=i%2?'#ffb040':'#5a9aff'; b.beginPath(); b.moveTo(x-48+i*16-5,y); b.quadraticCurveTo(x-48+i*16,y-h*1.5,x-48+i*16+5,y); b.fill(); } glowAt(x,y-4,60,'#ff9a3a',0.18); }
function ckPan(x,y,C){ ckFlame(x-8,cookImg()?y+61:y+38); ckLine(2.2); if(!ckArt('pan',x-8,y+4,0.355,0.5)){ b.fillStyle='#4a3020'; b.beginPath(); b.roundRect(x+54,y+10,74,11,5); b.fill(); b.stroke(); b.fillStyle='#34383f'; b.beginPath(); b.ellipse(x-8,y+17,68,19,0,0,TAU); b.fill(); b.stroke(); b.fillStyle='#1f2228'; b.beginPath(); b.ellipse(x-8,y+13,58,13,0,0,TAU); b.fill(); }
  const q=C.hop>0?1-C.hop/430:1, up=Math.sin(q*Math.PI)*64; b.save(); b.translate(x-8,y+9-up); b.rotate(q<1?q*TAU:0); b.scale(1,q<1?0.6+0.4*Math.abs(Math.cos(q*TAU)):0.5); ckLine(2); b.fillStyle=ckCol(); b.beginPath(); b.ellipse(0,0,33,18,0,0,TAU); b.fill(); b.stroke(); b.fillStyle='rgba(120,60,20,.45)'; for(let i=-1;i<2;i++) b.fillRect(-20+i*3,-5+i*6,38,2.4); b.restore();
  if(C.st==='go') for(let i=0;i<3;i++){ const k=((G.t/1300)+i/3)%1; glowAt(x-28+i*20+Math.sin(G.t/300+i)*3,y-2-k*40,7+k*6,'#dfe6f0',0.16*(1-k)); } }
function ckPot(x,y,C){ const cold=COOK_COLD.includes(C.R.id); if(!cold) ckFlame(x,cookImg()?y+74:y+44); ckLine(2.2); const a=C.ang||0; if(ckArt(cold?'bowl':'pot',x,y+16)){ ckInPot(x,y,C,a,cold); return; } b.fillStyle=cold?'#c8d8ec':'#7a2a2a'; b.beginPath(); b.moveTo(x-56,y-12); b.lineTo(x-48,y+34); b.quadraticCurveTo(x,y+46,x+48,y+34); b.lineTo(x+56,y-12); b.closePath(); b.fill(); b.stroke(); b.fillStyle=cold?'#e8f0fa':'#a04040'; b.beginPath(); b.ellipse(x,y-12,57,17,0,0,TAU); b.fill(); b.stroke(); b.fillStyle=ckCol(); b.beginPath(); b.ellipse(x,y-11,48,12.5,0,0,TAU); b.fill();
  b.strokeStyle='rgba(255,255,255,.4)'; b.lineWidth=2; for(let i=0;i<2;i++){ b.beginPath(); b.ellipse(x,y-11,22+i*14,5+i*4,0,a+i,a+i+2.2); b.stroke(); } const sx=x+Math.cos(a)*30, sy=y-11+Math.sin(a)*8; ckLine(1.8); b.save(); b.translate(sx,sy); b.rotate(0.16+Math.cos(a)*0.2); b.fillStyle='#c98a4a'; b.beginPath(); b.roundRect(-3.5,-74,7,76,3); b.fill(); b.stroke(); b.restore();
  if(!cold) for(let i=0;i<4;i++){ const k=((G.t/1500)+i/4)%1; glowAt(x-30+i*20+Math.sin(G.t/400+i)*4,y-20-k*50,8+k*8,'#f0f4ff',0.18*(1-k)); } }
/* (what's in the painted pot or bowl, under its near rim, and the spoon standing in it) */
function ckInPot(x,y,C,a,cold){ const ry=cold?y-14:y-9, rx=cold?56:46, rh=cold?13:11, sx=x+Math.cos(a)*rx*0.5, sy=ry+Math.sin(a)*rh*0.45;
  b.fillStyle=ckCol(); b.beginPath(); b.ellipse(x,ry,rx,rh,0,0,TAU); b.fill(); b.fillStyle='rgba(20,10,10,.22)'; b.beginPath(); b.ellipse(x,ry,rx,rh,0,Math.PI,TAU); b.ellipse(x,ry+2.5,rx,rh,0,TAU,Math.PI,true); b.fill();
  b.strokeStyle='rgba(255,255,255,.4)'; b.lineWidth=2; for(let i=0;i<2;i++){ b.beginPath(); b.ellipse(x,ry,20+i*14,4+i*3,0,a+i,a+i+2.2); b.stroke(); }
  b.save(); b.beginPath(); b.rect(x-120,y-130,240,sy-y+130+2.5); b.clip(); ckArt('spoon',sx,sy,0.5,0.86,0.16+Math.cos(a)*0.2); b.restore(); b.strokeStyle='rgba(255,255,255,.45)'; b.lineWidth=1.4; b.beginPath(); b.ellipse(sx,sy+1,8,2.6,0,0,TAU); b.stroke();
  if(!cold) for(let i=0;i<4;i++){ const k=((G.t/1500)+i/4)%1; glowAt(x-30+i*20+Math.sin(G.t/400+i)*4,y-20-k*50,8+k*8,'#f0f4ff',0.18*(1-k)); } }
function ckPour(x,y,C){ ckLine(2.2); const p=C.pour||0, T0=y-52, H=92; b.fillStyle='rgba(220,236,255,.16)'; b.beginPath(); b.roundRect(x-24,T0,48,H,9); b.fill(); b.stroke(); b.save(); b.beginPath(); b.roundRect(x-22,T0+2,44,H-4,8); b.clip(); b.fillStyle='#f4f0e0'; b.fillRect(x-24,T0+H*(1-p),48,H*p); b.fillStyle=ckCol(); b.globalAlpha=0.25; b.fillRect(x-24,T0+H*(1-p),48,H*p); b.restore();
  if(C.goal){ const gy=T0+H*(1-C.goal); b.fillStyle='rgba(255,216,74,.28)'; b.fillRect(x-30,gy-H*0.035,60,H*0.07); b.strokeStyle='#ffd84a'; b.lineWidth=2; b.beginPath(); b.moveTo(x-34,gy); b.lineTo(x+34,gy); b.stroke(); }
  const tip=C.hold&&C.st==='go'; if(!ckArt('shaker',x+(tip?46:56),T0-(tip?22:16),0.5,0.5,tip?-0.1:0.95)){ b.save(); b.translate(x+58,T0-12); b.rotate(tip?-2.1:-0.5); ckLine(1.8); b.fillStyle='#c8d4e4'; b.beginPath(); b.roundRect(-11,-4,22,34,4); b.fill(); b.stroke(); b.fillStyle='#8a94a8'; b.beginPath(); b.roundRect(-11,-12,22,10,4); b.fill(); b.stroke(); b.restore(); } if(tip&&!C.poured) for(let i=0;i<12;i++){ const k=((G.t/420)+i/12)%1; b.fillStyle='#fffdf0'; b.fillRect(x+26-k*22+Math.sin(i*7)*4,T0-10+k*(H*(1-p)+12),1.8,1.8); } }
