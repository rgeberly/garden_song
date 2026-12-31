/* ================================================================
   GATHERING THEMSELVES, AND USING AN ITEM, IN A FIGHT (the user, Dec 23, 2026: "party member animations for meditate/focus (they could
   share one since each plays a different special effect), and an animation for using an item in battle... like in Super Mario RPG where
   Mario pulls out a mushroom or something and sort of holds it up/tosses it up, it plays a sound effect, and then the item vanishes as it
   does the heal").
   - focus: one animation each, for Focus and Meditate both: eyes closed, a slow breath, and back. Its length and landing are the moves'
     own, so their effects are where they were.
   - item: they hold something up and toss it lightly. The pictures have empty hands: the game draws the real thing (drawToss) at the hand,
     the cup of Ivy's tail, Tiny One's beak, Tituba's paw or Tex's nose (BATTLE_HANDS: where that is in each frame, and the frames it
     comes out and leaves on; js/data/battle_hands.js, from tools/build_hands.py: run that again when one of these rows is rebuilt).
     It pops out, is held a beat, goes up turning, and is gone in a sparkle as the move lands: over their own head, over the friend it's for,
     above everyone, or into the pest it's thrown at (what for: tossFor). TOSS: when, in shares of the time it takes to land, so the effect
     tester's Timing and the fight's speed carry it all along.
   Kaitlyn's are the rows 'focus' and 'item' of her battle sheet, whichever she's in; the friends' are party/<Friend>/special/ (PARTY_ART's
   focus and item), Dracula's party/Dracula/. Whoever has none, or whose sheet isn't here yet, stands as they always did (Dizzy: the item
   still pops out over her nose). Dracula's are in a sheet of their own (dracula_poses.webp, a frame's fifth number 9), fetched
   as a fight with him starts. With ?oldfx it's all as it was. Wraps eatInBattle, throwInBattle, anim, drawMemberAt and animFrames;
   drawBattleScene (12-battle.js) calls drawToss. Its sounds are the moments item_out and item_toss.
   ================================================================ */
let IMG_DRACULA_POSES=null; const draculaPoses=()=>{ if(!IMG_DRACULA_POSES) IMG_DRACULA_POSES=fetchImg('assets/sprites/dracula_poses.webp'); return IMG_DRACULA_POSES.complete&&IMG_DRACULA_POSES.naturalWidth?IMG_DRACULA_POSES:null; };
OWN_SHEET[9]=draculaPoses; OWN_HD[9]=DRACULA_ART.hd||1;
{ const start=startBattle; startBattle=function(){ const r=start.apply(this,arguments); try{ if(G.party.includes('dracula')){ draculaPoses(); draculaCoat(); } shopArtImg(); }catch(e){} return r; }; }      /* (and the items' pictures) */
const ITEM_MS=1150, ITEM_LAND=0.72, TOSS={out:0.2,up:0.62,box:27,rise:30};

/* ---------- the poses ---------- */
/* {n, draw(c,i,x,y)} of their pose ('focus', 'item'), or null */
function battlePose(id,name){
  if(id==='kaitlyn'){ const r=batlRow(name); if(!r||r.R.name!==name||!!r.bikini!==!!batlBikini()||!!r.nb!==!!ownFight()) return null;
    return {n:r.R.n,draw:(c,i,x,y)=>{ drawBattleRow(c,name,i,x,y); return true; }}; }
  if(id==='dizzy'&&name==='focus'&&B&&B.anim&&B.anim.kind==='meditate') return dizzyNap();
  const a=PARTY_ART[id]&&PARTY_ART[id][name]; if(!a||!a.f||!poseReady(a)) return null;
  return {n:a.f.length,draw:(c,i,x,y)=>partyFrame(c,a.f[i],a.ax,a.ay,x,y)}; }
const poseOf=A=>!A?null:A.kind==='focus'||A.kind==='meditate'?'focus':A.kind==='eat'&&A.toss?'item':null;
/* Dizzy meditates by going to sleep (the user, Dec 24): she's down in a blink, breathes slowly, little z's over her head, and up again */
function dizzyNap(){ const a=PARTY_ART.dizzy.rest, S=PARTY_ART.dizzy.stance; if(!a||!poseReady(a)) return null;
  return {n:a.f.length,draw:(c,i,x,y)=>{ const A=B.anim, t=A?clamp(A.t,0,A.dur):0, k=A?Math.min(1,t/160,(A.dur-t)/160):1, n=a.f.length, q=Math.floor(t/150)%n;
    if(k<1){ c.save(); c.globalAlpha*=Math.min(1,2-2*k); partyFrame(c,S.r,S.ax,S.ay,x,y); c.restore(); }
    c.save(); c.globalAlpha*=Math.min(1,2*k); partyFrame(c,a.f[q],a.ax,a.ay,x,y); c.restore();
    if(!hlDrawing&&c===b&&t>300) for(let j=0;j<3;j++){ const u=((t-300)/1500+j/3)%1; if((t-300)/1500+j/3<1&&j) continue; c.save(); c.globalAlpha*=Math.sin(u*Math.PI)*k; c.font='bold '+(7+u*6)+'px '+FONT; c.textAlign='center'; c.lineWidth=2.5; c.strokeStyle='rgba(16,22,48,.8)'; const zx=x+27+u*9+Math.sin(u*5+j)*2, zy=y-20-u*24;
      c.strokeText(j%2?'Z':'z',zx,zy); c.fillStyle='#eef4ff'; c.fillText(j%2?'Z':'z',zx,zy); c.restore(); } return true; }}; }
const handsOf=id=>typeof BATTLE_HANDS==='undefined'?null:BATTLE_HANDS[id!=='kaitlyn'?id:batlBikini()?'kaitlyn_bikini':ownFight()?{nb:'kaitlyn_nb',sd:'kaitlyn_sundress',cb:'kaitlyn_coat'}[fightFit()]:'kaitlyn'];
/* Focus and Meditate: each one's best frames, a to z, go slowly from i to o of the way through (the user, Dec 24: "most members could hold
   their best "meditate" frame for longer"), and the whole pose lasts FOCUS_MS, so it fills the move and what shines round them; it takes up
   most of the pause that came after, so the fight's no slower. Dracula's takes his time over his glass. When they land hasn't changed */
const FOCUS_HOLD={kaitlyn:[4,10,0.17,0.84],ivy:[7,11,0.2,0.82],tiny:[5,10,0.18,0.84],tituba:[7,10,0.24,0.8],tex:[5,10,0.2,0.82],dracula:[8,11,0.36,0.78]}, FOCUS_MS=1700, FOCUS_MS_OF={dracula:2350,dizzy:2300}, FOCUS_GAP=120;
/* the frame shown now: an item's comes out, and leaves, on the frames it was drawn to */
function poseFrame(A,name,n){
  const t=clamp(A.t,0,A.dur); if(name!=='item'){ const H=FOCUS_HOLD[A.who]; if(!H) return Math.min(n-1,Math.floor(t/A.dur*n));
    const u=t/A.dur, [a,z,i,o]=H; return clamp(Math.floor(u<i?u/i*a:u<o?a+(u-i)/(o-i)*(z-a+1):z+1+(u-o)/(1-o)*(n-z-1)),0,n-1); }
  const H=handsOf(A.who), L=animHit(A), o=L*TOSS.out, u=L*TOSS.up; if(!H) return Math.min(n-1,Math.floor(t/A.dur*n));
  return clamp(Math.floor(t<o?t/o*H.out:t<u?H.out+(t-o)/(u-o)*(H.up-H.out):H.up+(t-u)/(A.dur-u)*(n-H.up)),0,n-1); }
{ const draw0=drawMemberAt;
  drawMemberAt=function(c,id,x,y,k){ const A=B.anim, name=A&&A.who===id&&!B.over&&standing(id)&&FX2?poseOf(A):null, P=name&&battlePose(id,name);
    if(P&&P.draw(c,poseFrame(A,name,P.n),x,y)) return; return draw0(c,id,x,y,k); };
  const frames0=animFrames;
  animFrames=function(A){ const name=A&&A.who&&FX2?poseOf(A):null, P=name&&battlePose(A.who,name); return P?P.n:frames0(A); }; }

/* ---------- the item ---------- */
/* what's tossed and where it's going, kept from before the item's used up. to: whoever it's for (null: everyone); foes: thrown at them */
let TOSSING=null;
const tossFor=x=>{ const e=itemEff(x); return !!(e&&(e.hpAll||e.mpAll||e.guardAll||e.fireAll)); };
{ const eat0=eatInBattle, throw0=throwInBattle, anim0=anim;
  eatInBattle=function(x,to){ const id=actor(); TOSSING=FX2?{x,id,to:tossFor(x)?null:to||id}:null; try{ return eat0(x,to); } finally{ TOSSING=null; } };
  throwInBattle=function(x,f){ const e=itemEff(x), T=e&&e.foeAll?liveFoes():[f&&f.hp>0?f:liveFoes()[0]].filter(Boolean); TOSSING=FX2?{x,id:actor(),foes:T}:null; try{ return throw0(x,f); } finally{ TOSSING=null; } };
  anim=function(kind,dur,onHit,extra){ const T=kind==='eat'?TOSSING:null; if(!T){ const r=anim0(kind,dur,onHit,extra), A=B.anim;
      if(A&&FX2&&(kind==='focus'||kind==='meditate')&&A.who&&!A.loopMs&&!A.sk&&battlePose(A.who,'focus')){ const h=animHit(A); A.dur=Math.max(A.dur,FOCUS_MS_OF[A.who]||FOCUS_MS); A.hitK=h/A.dur; B.gapMs=FOCUS_GAP; } return r; }
    const r=anim0(kind,ITEM_MS,onHit,{...extra,hitK:ITEM_LAND,toss:T}); if(T.foes&&B.anim) B.anim.noFx=true; return r; }; }      /* (thrown: none of the healing's motes round whoever throws it) */
function drawItemPic(x,box){ if(isGoodKey(x)){ const g=GOODS[x.slice(2)]; return drawShopPic(g.pic||g.name.toLowerCase(),0,0,box,box); } drawCropIcon(b,x,0,0,box); return true; }
/* where the hand is now, on the screen (whoever has no table: over their nose) */
function handAt(A){ const id=A.who, s=slotOf(id), H=handsOf(id), P=battlePose(id,'item'), z=s.s*(MEMBER_SIZE[id]||1);
  if(H&&P){ const h=H.h[clamp(poseFrame(A,'item',P.n),0,H.h.length-1)]; if(h) return {x:s.x+h[0]*z,y:s.y+h[1]*z,s:s.s}; }
  return id==='kaitlyn'?{x:s.x+10*z,y:headOf(id)-4*z,s:s.s}:{x:s.x+27*z,y:headOf(id)-12*z,s:s.s}; }
function tossTo(T){
  if(T.foes){ const L=T.foes.map(foeBox); return L.length?{x:L.reduce((a,r)=>a+r.x+r.w/2,0)/L.length,y:L.reduce((a,r)=>a+r.y+r.h*0.45,0)/L.length,s:1}:null; }
  if(T.to){ const s=slotOf(T.to); return {x:s.x,y:standing(T.to)?headOf(T.to)-15*s.s:s.y-62*s.s,s:s.s}; }
  const W=B.party.filter(standing); return W.length?{x:W.reduce((a,m)=>a+slotOf(m).x,0)/W.length,y:Math.min(...W.map(headOf))-24,s:1}:null; }
function drawToss(){
  const A=B&&B.anim, T=A&&A.toss; if(!T||A.t<0) return;
  const t=A.t, L=animHit(A), o=L*TOSS.out, u=L*TOSS.up; if(t<o||t>L+140) return;
  if(!T.outed){ T.outed=true; sfxAt('item_out'); const h=handAt(A); for(let i=0;i<5;i++){ const an=i/5*TAU; glow({x:h.x,y:h.y-10*h.s,vx:Math.cos(an)*0.05,vy:Math.sin(an)*0.05,size:rnd(1.8,2.8),life:260,col:'#fff3c0',fin:true}); } }
  let x, y, s, r=0, z=1, a=1;
  if(t<u){ const h=handAt(A), q=t-o; x=h.x; y=h.y; s=h.s; z=q<110?0.3+0.95*q/110:q<230?1.25-0.25*(q-110)/120:1; r=Math.sin(Math.min(q,360)/70)*0.12*(1-clamp(q/360,0,1)); y-=TOSS.box*0.42*s*z; T.last={x,y,s}; }
  else { const p=T.last||(T.last=(h=>({x:h.x,y:h.y-TOSS.box*0.42*h.s,s:h.s}))(handAt(A))), q=clamp((t-u)/(L-u),0,1);
    if(!T.up){ T.up=true; if(T.foes) hitSound('whoosh',0.6); else sfxAt('item_toss'); }
    const self=T.to===T.id, g=T.goal||(T.goal=self?{x:p.x,y:p.y-TOSS.rise*p.s,s:p.s}:tossTo(T)||p);
    if(self){ const e=1-(1-q)*(1-q); x=p.x; y=p.y+(g.y-p.y)*e; r=e*TAU; }                                          /* (straight up, slower and slower) */
    else { const e=T.foes?q*(0.55+0.45*q):q, up=T.foes?26:34+Math.max(0,(p.y-g.y)*0.15); x=p.x+(g.x-p.x)*e; y=p.y+(g.y-p.y)*e-Math.sin(e*Math.PI)*up; r=e*TAU*(T.foes?2:1)*(g.x<p.x?-1:1); }
    s=p.s+(g.s-p.s)*q;
    if(t>=L){ const w=clamp((t-L)/140,0,1); z=1+0.5*w; a=1-w; }
    if(t>=L&&!T.gone){ T.gone=true; tossGone(T,g); } }
  b.save(); b.globalAlpha*=a; b.translate(x,y); b.rotate(r); b.scale(s*z,s*z); if(!drawItemPic(T.x,TOSS.box)){ b.fillStyle='#ffe9a8'; b.beginPath(); b.arc(0,0,5,0,TAU); b.fill(); } b.restore(); }
/* gone: a soft burst, and its light falling on whoever it's for */
function tossGone(T,g){
  const foe=!!T.foes, C=foe?['#d8ff9a','#a8d060','#fff6c0']:['#fff3c0','#ffe08a','#c8ffb0'];
  glow({x:g.x,y:g.y,ring:true,r0:4,r1:(T.to||foe?24:40)*g.s,w:2.5,life:320,col:C[0]}); glow({x:g.x,y:g.y,size:13*g.s,life:240,col:C[0],a:0.8});
  for(let i=0;i<12;i++){ const an=i/12*TAU+rnd(-0.2,0.2), v=rnd(0.03,0.09)*g.s; glow({x:g.x,y:g.y,vx:Math.cos(an)*v,vy:Math.sin(an)*v+0.012,size:rnd(1.8,3.4),life:rnd(320,560),col:C[i%3],fin:true}); }
  if(foe){ if(T.foes.length>1) T.foes.forEach(f=>{ const B1=foeBox(f), tx=B1.x+B1.w/2, ty=B1.y+B1.h*0.45; for(let i=0;i<7;i++){ const life=rnd(280,480); glow({x:g.x,y:g.y,vx:(tx+rnd(-14,14)-g.x)/life,vy:(ty+rnd(-12,12)-g.y)/life,size:rnd(2.2,3.8),life,col:C[i%3],fin:true}); } }); return; }      /* (and it spreads to each of them) */
  const W=T.to?[T.to]:B.party.filter(standing);
  W.forEach(m=>{ const s=slotOf(m), ty=standing(m)?headOf(m)+22*s.s:s.y-12*s.s; for(let i=0;i<(T.to?5:4);i++){ const life=rnd(380,560), tx=s.x+rnd(-14,14)*s.s; glow({x:g.x,y:g.y,vx:(tx-g.x)/life,vy:(ty-g.y)/life,size:rnd(2,3.2),life,col:C[i%3],fin:true}); } }); }
