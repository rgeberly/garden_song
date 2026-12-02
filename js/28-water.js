/* ================================================================
   WATER (Settings > Graphics > Water)
   The garden pool (the mountain's water to come): Kaitlyn's reflection in them when she's near (her
   frame flipped about her feet on the bank, or about the waterline when she's wading, tinted
   with the water's colour and rippling in thin strips: drawReflection), and the water's own
   light: soft bands of light drifting across, glints that twinkle, and at night a moon glint
   (drawShimmer). Drawn over the ground and under everyone (drawWaterFx, from drawWorld and
   drawPlace). WATERS: each place's water, in its px: a rectangle or an ellipse.
   ================================================================ */
const WATERS={
  garden:[{rect:[POOL.x+F(.02),POOL.y+F(.012),POOL.w-F(.04),POOL.h-F(.02)],col:'#5aa8d8'}],
  /* (the mountain's pond and river: not yet, its stored pond doesn't follow the painted water;
     a mask made from the painting's own blues would) */
};
const waterK=()=>clamp((GFX.water||0)/GFX_TUNED,0,1.3);
const REFL_NEAR=130;                 /* (px: how far above the water she can be and still show in it) */
const WADE_REFL=0.5;                 /* (wading: how strong it is past her feet; over her legs it fades away) */
const REF=document.createElement('canvas'), REFC=REF.getContext('2d');
function waterPath(c,w){ c.beginPath(); if(w.rect){ const [x,y,ww,hh]=w.rect; c.rect(x,y,ww,hh); } else { const [x,y,rx,ry]=w.ell; c.ellipse(x,y,rx,ry,0,0,TAU); } }
/* the water's top edge below x (for the "near" test) and whether a point is in it */
function waterTop(w,x){ if(w.rect) return w.rect[1]; const [cx,cy,rx,ry]=w.ell, u=clamp((x-cx)/rx,-1,1); return cy-ry*Math.sqrt(1-u*u); }
const inWater=(w,x,y)=>w.rect?x>w.rect[0]&&x<w.rect[0]+w.rect[2]&&y>w.rect[1]&&y<w.rect[1]+w.rect[3]:((x-w.ell[0])/w.ell[2])**2+((y-w.ell[1])/w.ell[3])**2<1;
/* (c: the view at WORLD_ZOOM; cam: the camera, in the place's px; kz: her size there) */
function drawWaterFx(cam,area,kz){
  const k=waterK(), L=WATERS[area]; if(k<=0||!L) return;
  b.save(); b.translate(-cam.x,-cam.y);
  L.forEach(w=>{ b.save(); waterPath(b,w); b.clip(); drawShimmer(w,k); b.restore(); });
  b.restore();
  L.forEach(w=>drawReflection(w,cam,k,kz||1/WORLD_ZOOM));
}
/* light on the water: two slow bands of light, a scatter of twinkling glints (seeded, so they
   stay put), and at night a moon glint */
function drawShimmer(w,k){
  const [x0,y0,W,H]=w.rect||[w.ell[0]-w.ell[2],w.ell[1]-w.ell[3],w.ell[2]*2,w.ell[3]*2], t=G.t/1000;
  const night=typeof nightK==='function'&&nightK(tintAt(G.clock/60))>0.2, day=daylight();
  b.save(); b.globalCompositeOperation='lighter';
  const ice=season()==='winter';                                  /* (the pool's frozen: no moving light, just glints) */
  for(let i=0;i<(ice?0:2);i++){ const u=((t*0.035*(i?1.3:1)+i*0.5)%1.4)-0.2, cx=x0+u*W;
    const g=b.createLinearGradient(cx-40,y0,cx+40,y0+H);
    g.addColorStop(0,'rgba(255,255,255,0)'); g.addColorStop(0.5,'rgba(220,245,255,'+(0.07*k*(0.3+0.7*day))+')'); g.addColorStop(1,'rgba(255,255,255,0)');
    b.fillStyle=g; b.fillRect(x0,y0,W,H); }
  let s=Math.round(x0*7+y0*13)+5; const rr=()=>{ s=(s*16807)%2147483647; return s/2147483647; };
  for(let i=0;i<Math.round(W*H/900);i++){ const gx=x0+rr()*W, gy=y0+rr()*H, ph=rr()*TAU, sp=0.6+rr()*1.4;
    const tw=Math.max(0,Math.sin(t*sp*2+ph)); if(tw<0.55||!inWater(w,gx,gy)) continue;
    glowAt(gx,gy,(2.2+tw*2)*(ice?0.7:1),'#eaf8ff',(tw-0.55)*1.6*k*(night?0.5:ice?0.6:0.9)); }
  if(night){ const mx=x0+W*0.62, my=y0+H*0.42;                  /* the moon, broken up by the water */
    for(let j=0;j<5;j++){ const wob=Math.sin(t*1.7+j)*3; glowAt(mx+wob,my+j*4-8,6-j*0.6,'#dfe8ff',0.5*k); } }
  b.restore();
}
/* her reflection: when she's on the bank close above the water, or wading in it */
function drawReflection(w,cam,k,kz){
  const P=G.player; if(G.indoors||!animReady) return;
  if(G.swim&&swimStroke()) return;                                   /* (lying in the water: nothing above it to reflect) */
  const fx=P.x, fy=P.y+12, wading=G.swim&&inWater(w,fx,fy-6), ice=season()==='winter', onIce=ice&&inWater(w,fx,fy-6);
  const top=waterTop(w,fx); if(!wading&&!onIce&&(fy>top+4||top-fy>REFL_NEAR)) return;   /* (on the ice: right under her) */
  if(fx<(w.rect?w.rect[0]:w.ell[0]-w.ell[2])-20||fx>(w.rect?w.rect[0]+w.rect[2]:w.ell[0]+w.ell[2])+20) return;
  const fade=wading?wadeIn():stepFade(); if(fade<=0.01) return;     /* (on the steps it fades out and in: 06-overworld.js) */
  const sx=fx-cam.x, sy=fy-cam.y;
  /* her frame, flipped about the line it's mirrored on, into REF (the view's own px) */
  const W=b.canvas.width, H=b.canvas.height; if(REF.width!==W||REF.height!==H){ REF.width=W; REF.height=H; }
  const T=b.getTransform();
  REFC.setTransform(1,0,0,1,0,0); REFC.clearRect(0,0,W,H);
  REFC.setTransform(T); REFC.translate(sx,sy); REFC.scale(kz,kz);
  const mirror=wading?-wadeUp():0;                                  /* (local units above her feet) */
  REFC.translate(0,2*mirror); REFC.scale(1,-1); REFC.translate(-sx,-sy);
  drawKaitlynNow(REFC,sx,sy);                                        /* (whatever she shows: changing, playing her flute...) */
  REFC.setTransform(1,0,0,1,0,0); REFC.globalCompositeOperation='source-atop';
  REFC.fillStyle=ice?'#d8ecf8':w.col; REFC.globalAlpha=ice?0.5:0.45; REFC.fillRect(0,0,W,H); REFC.globalAlpha=1; REFC.globalCompositeOperation='source-over';
  /* onto the view, clipped to the water (and below the waterline when wading), in thin rippling strips */
  const at=T.transformPoint(new DOMPoint(sx,sy)), lineY=wading?T.transformPoint(new DOMPoint(sx,sy+mirror*kz)).y:0;
  b.save(); b.translate(-cam.x,-cam.y); waterPath(b,w); b.restore(); b.save(); b.clip();
  b.setTransform(1,0,0,1,0,0);
  if(wading){ b.beginPath(); b.rect(0,lineY,W,H-lineY); b.clip(); }
  const A0=Math.min(0.75,0.8*k)*(ice?0.45:1)*fade, t=G.t/1000, step=Math.max(2,Math.round(SC*2)), wave=ice?0:1;   /* (ice: fainter, and still) */
  const y0=Math.max(0,Math.round(at.y-60*SC)), y1=Math.min(H,Math.round(at.y+260*SC)), x0=Math.max(0,Math.round(at.x-120*SC)), x1=Math.min(W,Math.round(at.x+120*SC));
  /* wading: her legs are under it, so it starts faint at the waterline and only shows past her feet */
  const legs=Math.max(1,at.y-lineY);
  for(let y=y0;y<y1;y+=step){ const dx=wave*Math.sin(y*0.045+t*2.4)*1.6*SC*(0.5+(y-y0)/(y1-y0+1));
    if(wading){ const r=clamp((y-lineY)/legs,0,1); b.globalAlpha=A0*WADE_REFL*(0.08+0.92*r*r*r); } else b.globalAlpha=A0;
    b.drawImage(REF,x0,y,x1-x0,step,x0+dx,y,x1-x0,step); }
  b.restore();
}
