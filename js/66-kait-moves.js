/* ================================================================
   KAITLYN'S STORY MOVES (Dec 21, 2026; tools/build_moves.py: KAIT_MOVES, from party/Kaitlyn/opening/)
   kneel   down on one knee beside someone small, stroking them (facing right, or turned round), till kaitRise()
   plant   down on both knees with her back to us, patting the ground, till kaitRise()
   wind    a gust in her hair and shirt, facing up and to the left (flip: to the right), once
   kaitAct(k, flip) starts one where she stands (she's to face KAIT_DIR[k] first); kaitlynFrame (00-core.js) draws it in place of her standing picture, in
   whatever she's wearing (36-style.js's set 'moves'; kneeling, each outfit has its own pictures: KACT.of, 149-outfit-moves.js). Walking off ends it. The other two aren't for her outfits. With her duffel bag in hand she sets it down by her (bagEnt).
   ================================================================ */
const IMG_MOVES=new Image(), KACT_ROW={}, KACT_MS=62, KACT_PAT=95, KACT_HOLD=[8,16]; let KACT=null;
KAIT_MOVES.rows.forEach((r,i)=>{ KACT_ROW[r.k]=i; });
const kaitMovesImg=()=>IMG_MOVES.src?IMG_MOVES:fetchImg(KAIT_MOVES.img,IMG_MOVES);
function kaitAct(k,flip,ms){ const of=k==='kneel'&&typeof omOf==='function'&&omOf()||null; if(of?!omMeta('kneel',of):typeof suited==='function'&&suited()||typeof nbOn==='function'&&nbOn()) return; const P=G.player; if(of) omImg('kneel',of); else { kaitMovesImg(); if(typeof styleReady==='function') styleReady(['moves']); } P.moving=false; P.dir=flip&&k==='kneel'?6:flip&&k==='wind'?1:KAIT_MOVES.rows[KACT_ROW[k]].dir;
  KACT={k,of,flip:!!flip,t0:G.t,up:0,ms:ms||0,x:P.x,y:P.y,bag:duffelOn()}; }
function kaitRise(){ if(KACT&&KACT.k!=='wind'&&!KACT.up) KACT.up=G.t; }
const KACT_UP=(25-KACT_HOLD[1])*KACT_MS;                /* (how long she takes getting up) */
/* the frame she's in now, or null: the plain standing picture */
function kaitActNow(){ const A=KACT; if(!A) return null; const P=G.player, n=KAIT_MOVES.rows[KACT_ROW[A.k]].n, [h0,h1]=KACT_HOLD;
  if(P.moving||Math.hypot(P.x-A.x,P.y-A.y)>1.5||G.scene==='battle'){ KACT=null; return null; }
  if(A.of?omOf()!==A.of||!omImg('kneel',A.of):!imgOk(IMG_MOVES)||typeof styleMade==='function'&&!styleMade('moves')){ A.t0=G.t; return A.up?(KACT=null):null; }
  if(A.k==='wind'){ const i=Math.floor((G.t-A.t0)/((A.ms||2400)/n)); if(i>=n){ KACT=null; return null; } return i; }
  if(A.up){ const from=A.upFrom??(A.upFrom=G.t-A.t0<h0*KACT_MS?n-1-Math.floor((G.t-A.t0)/KACT_MS):h1), i=from+Math.floor((G.t-A.up)/KACT_MS); if(i>=n){ KACT=null; return null; } return i; }
  const now=A.rest||G.t, e=(now-A.t0)/KACT_MS; if(e<h0) return Math.floor(e); const L=h1-h0, q=((now-A.t0-h0*KACT_MS)/KACT_PAT)%(2*L);      /* (KACT.rest: her hand's stopped where it was then: the ending) */ return h0+Math.floor(q<L?q:2*L-q); }
function kaitActFrame(){ const i=kaitActNow(); if(i===null) return null; if(KACT.of){ const Q=omMeta('kneel',KACT.of), lv=omLevel(KACT.of,2); return {img:herSheet(omImg('kneel',KACT.of),Q.cw,Q.ch),sx:i*Q.cw,sy:0,cw:Q.cw,ch:Q.ch,foot:Q.foot,flip:KACT.flip,...(lv?{lv}:{})}; } const M=KAIT_MOVES;
  return {img:kaitImg(IMG_MOVES,'moves'), sx:i*M.cw, sy:KACT_ROW[KACT.k]*M.ch, cw:M.cw, ch:M.ch, foot:M.foot, flip:KACT.flip}; }
/* steps for a story: down (and stroking), and up again */
const opKneel={run:()=>kaitAct('kneel')}, opRise=[{run:()=>kaitRise()},{wait:KACT_UP+120}];
/* her duffel bag on the ground behind her while she's down (cut from her standing picture with it: IMG_DUFFEL's facing right) */
const BAG=[36,121,67,35];               /* (in that frame: x, y, w, h) */
function bagEnt(cam){ const A=KACT, M=DUFFEL_META, z=placeKait(A.y)/WORLD_ZOOM/SC, x=A.x-(A.flip?-1:1)*15-cam.x, y=A.y+13-cam.y;
  return {y:A.y+8,f:()=>{ if(!KACT||!imgOk(IMG_DUFFEL)) return; b.save(); b.translate(x,y); b.scale(z,z); b.globalAlpha=0.28; b.fillStyle='#10180c'; b.beginPath(); b.ellipse(3,-1,BAG[2]*0.5,6,0,0,TAU); b.fill(); b.globalAlpha=1; b.imageSmoothingEnabled=true;
    b.drawImage(IMG_DUFFEL,BAG[0],DUFFEL_ROW['idle_east']*M.ch+BAG[1],BAG[2],BAG[3],-BAG[2]/2,-BAG[3],BAG[2],BAG[3]); b.restore(); }}; }
