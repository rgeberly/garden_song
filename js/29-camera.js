/* ================================================================
   THE BATTLE CAMERA (Settings > Special Effects > Battle camera)
   - A camera over the battle scene (not its windows): it drifts a little all the time, and
     for a big move (a skill, a song, Karate Kick or Harvest Moon, a pest's special) it pushes
     in, on whoever's moving while the move's name shows, then between them and their target
     as it plays; back out when it's done (B.camWant, battleCam, camApply). The backdrop is
     drawn as two layers, the far part above its horizon moving less than the ground
     (camBackdrop), for depth. Damage numbers follow the camera (camPt).
   - A cut-in for a friend's big move: a band slides across with their portrait and the
     move's name (B.cutin, drawCutin).
   - The blow that beats the last pest lands in slow motion, the camera punching in on it
     (startFinisher).
   ================================================================ */
const camK=()=>clamp((GFX.camera||0)/GFX_TUNED,0,1.3);
const CAM_ZOOM=0.16, CAM_DRIFT=4, CUTIN_MS=1500, FINISH_MS=900, FINISH_SPEED=0.25;
const CAM_FAR=0.65, CAM_SEAM=5;      /* (the far backdrop moves this much of the camera; faded in over this many 6 px strips) */
/* the camera's target: who to frame, and how close */
function camTarget(){
  const W=B.camWant, T0=BAND_TOP(), T1=BAND_BOT(), mid={x:LW/2,y:(HORIZON+T1)/2,z:1};
  if(B.finisher){ const r=foeBox(B.finisher.f); return {x:r.x+r.w/2,y:r.y+r.h/2,z:1+CAM_ZOOM*1.7}; }
  if(!W) return mid;
  if(W.foe){ const r=foeBox(W.foe); return {x:(r.x+r.w/2)*0.7+mid.x*0.3,y:(r.y+r.h/2)*0.7+mid.y*0.3,z:1+CAM_ZOOM}; }
  const s=slotOf(W.who), me={x:s.x,y:s.y-50*s.s};
  if(!B.anim||B.anim.who!==W.who) return {x:me.x*0.75+mid.x*0.25,y:me.y*0.75+mid.y*0.25,z:1+CAM_ZOOM*1.1};   /* (its name showing) */
  const L=liveFoes(), t=W.f&&W.f.hp>0?W.f:null, tp=t?(r=>({x:r.x+r.w/2,y:r.y+r.h/2}))(foeBox(t))
    :L.length?{x:L.reduce((a,f)=>a+foeSpot(f).x,0)/L.length,y:L.reduce((a,f)=>a+foeSpot(f).y-40,0)/L.length}:me;
  return {x:(me.x+tp.x)/2,y:(me.y+tp.y)/2,z:1+CAM_ZOOM*0.8};
}
/* where the camera is this frame (eased toward its target) */
function battleCam(dt){
  const k=camK(); if(k<=0) return {on:false};
  const C=B.cam||(B.cam={x:LW/2,y:(HORIZON+BAND_BOT())/2,z:1}), T=camTarget();
  const e=Math.min(1,dt/(B.finisher?90:220)); C.x+=(T.x-C.x)*e; C.y+=(T.y-C.y)*e; C.z+=(1+(T.z-1)*k-C.z)*e;
  C.dx=Math.sin(G.t/3800)*CAM_DRIFT*k; C.dy=Math.sin(G.t/5300)*CAM_DRIFT*0.4*k;
  return {on:true,z:C.z*(typeof punchZ==='function'?punchZ(dt):1),fx:C.x,fy:C.y,dx:C.dx,dy:C.dy};
}
/* the camera's transform, all of it (frac 1: the ground and everyone on it) or part of it (the far backdrop) */
function camApply(c,C,frac){ const z=1+(C.z-1)*frac;
  c.translate(C.fx+C.dx*frac,C.fy+C.dy*frac); c.scale(z,z); c.translate(-C.fx,-C.fy); }
/* a scene point as the camera shows it (for what's drawn outside its transform: damage numbers) */
function camPt(x,y){ const C=B&&B.camNow; if(!C||!C.on) return [x,y];
  return [C.fx+(x-C.fx)*C.z+C.dx,C.fy+(y-C.fy)*C.z+C.dy]; }
/* the backdrop in two layers: the ground, then the far part (above its horizon) moving less */
function camBackdrop(dt,C){
  if(!C.on){ drawBattleBackdrop(dt); return; }
  b.save(); camApply(b,C,1); drawBattleBackdrop(dt); b.restore();
  /* the far part over it, faded in over a band above the horizon so the two never tear apart */
  const T0=BAND_TOP()-80, Y1=HORIZON-34, N=CAM_SEAM;
  b.save(); camApply(b,C,CAM_FAR); b.beginPath(); b.rect(FX0()-80,T0,SCR_W+160,Y1-T0); b.clip(); drawBattleBackdrop(dt,'far'); b.restore();
  for(let i=0;i<N;i++){ b.save(); camApply(b,C,CAM_FAR); b.globalAlpha=1-(i+1)/(N+1);
    b.beginPath(); b.rect(FX0()-80,Y1+i*6,SCR_W+160,6); b.clip(); drawBattleBackdrop(dt,'far'); b.restore(); }
}

/* ---------- the cut-in ---------- */
const CUTIN_COL={kaitlyn:['#1e4a2a','#3f8a4a','#d8f0a0'],ivy:['#123a1a','#2f7a3a','#b8f0a0'],tiny:['#3a2a1a','#8a6a3a','#ffe0a0'],
  tituba:['#2a1a3a','#6a4aa8','#f0d8ff'],tex:['#2a2a14','#6a7a3a','#e8f0c0']};
/* (the cut-in comes only with an inspired move, now and then: B.inspire, 12-battle.js; it shows
   whether the Battle camera is on or not, as it's how you know) */
function startCutin(id,x,kind){
  if(!x) return;
  const face=id!=='kaitlyn'?id:suited()?'kaitlyn-bikini-battle':typeof nbOn==='function'&&nbOn()?'kaitlyn-determined':x&&x.id==='karate'?'kaitlyn-battle-shout':x&&x.id==='moon'?'kaitlyn-determined':kind==='song'?'kaitlyn-incantation':'kaitlyn-determined';
  B.cutin={id,face,name:x.name,t:0};
}
/* which slice of a portrait goes in the band (fractions of the picture): a full painted
   portrait (Kaitlyn's, Tex's) from just under its top; an animal on a see-through square
   (Ivy's, Tiny One's, Tituba's) from the top of the animal itself, wherever it sits */
const CUTIN_FR=new Map();
function cutinFrame(im){
  if(CUTIN_FR.has(im)) return CUTIN_FR.get(im);
  if(!im.naturalWidth) return null;
  const W=64, H=Math.max(1,Math.round(64*im.naturalHeight/im.naturalWidth)), c=document.createElement('canvas'); c.width=W; c.height=H;
  const x=c.getContext('2d'); x.drawImage(im,0,0,W,H); const d=x.getImageData(0,0,W,H).data;
  let x0=W,y0=H,x1=-1,y1=-1;
  for(let y=0;y<H;y++) for(let i=0;i<W;i++) if(d[(y*W+i)*4+3]>40){ if(i<x0)x0=i; if(i>x1)x1=i; if(y<y0)y0=y; if(y>y1)y1=y; }
  const full=x1<0||(y0<=1&&y1>=H-2&&x0<=1&&x1>=W-2);
  const F=full?{top:0.12,h:0.435,cx:0.5}:{top:Math.max(0,y0/H-0.05),h:Math.max(0.2,(y1-y0+1)/H*0.8),cx:(x0+x1+1)/2/W};
  CUTIN_FR.set(im,F); return F;
}
function drawCutin(dt){
  const U=B.cutin; if(!U) return; U.t+=dt; if(U.t>=CUTIN_MS){ B.cutin=null; return; }
  const t=U.t, T0=BAND_TOP(), T1=BAND_BOT(), cy=T0+(T1-T0)*0.3, BH=58;
  const e=1-Math.pow(1-clamp(t/200,0,1),3), o=clamp((t-CUTIN_MS+260)/260,0,1);
  const h=BH*(1-o*o), slide=(1-e)*-SCR_W*1.3+o*o*SCR_W*1.3; if(h<1) return;
  const col=CUTIN_COL[U.id]||CUTIN_COL.kaitlyn;
  m.save(); m.scale(SC,SC); m.translate(LW/2+slide,cy); m.rotate(-0.06);
  const X0=-SCR_W*0.75, W=SCR_W*1.5;
  m.fillStyle='rgba(255,255,255,.85)'; m.fillRect(X0,-h/2-2.5,W,h+5);
  m.save(); m.beginPath(); m.rect(X0,-h/2,W,h); m.clip();
  const g=m.createLinearGradient(-LW/2,0,LW/2,0); g.addColorStop(0,col[0]); g.addColorStop(0.55,col[1]); g.addColorStop(1,col[0]);
  m.fillStyle=g; m.fillRect(X0,-h/2,W,h);
  m.fillStyle='rgba(255,255,255,.1)';
  for(let i=0,n=Math.ceil(W/40)+1;i<n;i++){ const x=X0+((i*40+t*0.3)%(40*n)); m.beginPath(); m.moveTo(x,-h/2); m.lineTo(x+12,-h/2); m.lineTo(x-6,h/2); m.lineTo(x-18,h/2); m.fill(); }
  /* their portrait, sliding a little the other way, cut off by the band */
  const im=portraitImg(U.face)||portraitImg(U.id), fr=im&&cutinFrame(im);
  if(fr){ const ph=h/fr.h, pw=ph*im.naturalWidth/im.naturalHeight, px0=-LW/2+74-fr.cx*pw-t*0.01, py=-h/2-fr.top*ph;   /* (the face in the band) */
    m.imageSmoothingEnabled=true; m.globalAlpha=0.3; m.drawImage(im,px0-14,py,pw,ph); m.globalAlpha=1; m.drawImage(im,px0,py,pw,ph); }
  m.restore();
  /* the move's name */
  const nk=clamp((t-90)/220,0,1), nx=LW/2-16-Math.pow(1-nk,3)*200, name=U.name.toUpperCase();
  let size=26; m.font='italic bold '+size+'px '+FONT; const tw=m.measureText(name).width;
  if(tw>LW*0.55){ size=Math.floor(size*LW*0.55/tw); m.font='italic bold '+size+'px '+FONT; }
  m.textAlign='right'; m.globalAlpha=nk; m.lineWidth=4; m.strokeStyle=col[0]; m.strokeText(name,nx,size*0.35);
  m.fillStyle=col[2]; m.fillText(name,nx,size*0.35);
  m.font='italic bold 13px '+FONT; m.lineWidth=3; m.strokeText('INSPIRED!',nx-4,-h/2+15); m.fillStyle='#ffe27a'; m.fillText('INSPIRED!',nx-4,-h/2+15);
  m.globalAlpha=1;
  m.restore();
}

/* ---------- the finishing blow ---------- */
let finishSpeedWas=null;
function startFinisher(f){
  if(camK()<=0||B.finisher) return;
  B.finisher={f,t:0}; B.critT=Math.max(B.critT||0,260);
  if(finishSpeedWas===null){ finishSpeedWas=playSpeed; playSpeed=playSpeed*FINISH_SPEED; }
  const me=B; setTimeout(()=>{ if(finishSpeedWas!==null){ playSpeed=finishSpeedWas; finishSpeedWas=null; } if(B===me&&B) B.finisher=null; },FINISH_MS);
}
