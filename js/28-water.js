/* ================================================================
   WATER (Settings > Special Effects > Water)
   The garden pool (the mountain's water to come): Kaitlyn's reflection in them when she's near (her
   frame flipped about her feet on the bank, or about the waterline when she's wading, tinted
   with the water's colour and rippling in thin strips: drawReflection), and the water's own
   light: soft bands of light drifting across, glints that twinkle, and at night a moon glint
   (drawShimmer). Drawn over the ground and under everyone (drawWaterFx, from drawWorld and
   drawPlace). WATERS: each place's water, in its px: a rectangle or an ellipse. The sea at the
   beach is its own: drawSea, below.
   ================================================================ */
const WATERS={
  garden:[{poly:POOL.water,col:'#5aa8d8'}],
  /* (the mountain's pond and river: not yet, its stored pond doesn't follow the painted water;
     a mask made from the painting's own blues would) */
};
const waterK=()=>clamp((GFX.water||0)/GFX_TUNED,0,1.3);
const REFL_NEAR=130;                 /* (px: how far above the water she can be and still show in it) */
const WADE_REFL=0.5;                 /* (wading: how strong it is past her feet; over her legs it fades away) */
const REF=document.createElement('canvas'), REFC=REF.getContext('2d');
function waterPath(c,w){ c.beginPath(); if(w.poly){ w.poly.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y)); c.closePath(); }
  else if(w.rect){ const [x,y,ww,hh]=w.rect; c.rect(x,y,ww,hh); } else { const [x,y,rx,ry]=w.ell; c.ellipse(x,y,rx,ry,0,0,TAU); } }
/* its bounds [x0,y0,w,h] (a polygon's worked out once) */
function waterBox(w){ if(w.rect) return w.rect; if(w.ell) return [w.ell[0]-w.ell[2],w.ell[1]-w.ell[3],w.ell[2]*2,w.ell[3]*2];
  if(!w.box){ const X=w.poly.map(p=>p[0]), Y=w.poly.map(p=>p[1]); w.box=[Math.min(...X),Math.min(...Y),Math.max(...X)-Math.min(...X),Math.max(...Y)-Math.min(...Y)]; } return w.box; }
/* the water's top edge below x (for the "near" test) and whether a point is in it */
function waterTop(w,x){ if(w.poly){ let t=1e9; const P=w.poly;          /* (a polygon: its highest edge over x) */
    for(let i=0,j=P.length-1;i<P.length;j=i++){ const [xi,yi]=P[i],[xj,yj]=P[j]; if((xi<=x)!==(xj<=x)) t=Math.min(t,yi+(yj-yi)*(x-xi)/(xj-xi)); }
    return t<1e9?t:waterBox(w)[1]; }
  if(w.rect) return w.rect[1]; const [cx,cy,rx,ry]=w.ell, u=clamp((x-cx)/rx,-1,1); return cy-ry*Math.sqrt(1-u*u); }
const inWater=(w,x,y)=>w.poly?inPoly(w.poly,x,y):w.rect?x>w.rect[0]&&x<w.rect[0]+w.rect[2]&&y>w.rect[1]&&y<w.rect[1]+w.rect[3]:((x-w.ell[0])/w.ell[2])**2+((y-w.ell[1])/w.ell[3])**2<1;
/* (c: the view at WORLD_ZOOM; cam: the camera, in the place's px; kz: her size there) */
function drawWaterFx(cam,area,kz){
  if(area==='beach'){ const k=waterK(); if(k>0) drawSea(cam,k); return; }
  const k=waterK(), L=WATERS[area]; if(k<=0||!L) return;
  b.save(); b.translate(-cam.x,-cam.y);
  L.forEach(w=>{ b.save(); waterPath(b,w); b.clip(); drawShimmer(w,k); b.restore(); });
  b.restore();
  L.forEach(w=>drawReflection(w,cam,k,kz||1/WORLD_ZOOM));
}
/* light on the water: two slow bands of light, a scatter of twinkling glints (seeded, so they
   stay put), and at night a moon glint */
function drawShimmer(w,k){
  const [x0,y0,W,H]=waterBox(w), t=G.t/1000;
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
  const bx=waterBox(w); if(fx<bx[0]-20||fx>bx[0]+bx[2]+20) return;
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

/* ---------- the sea at the beach (Dec 13): calm and gentle, moving the way waves come in to a
   shore, made from the painting's own foam and water (tools/build_sea.py, SEA_ART in
   js/data/sea.js: the foam cut out, the painting under it filled in, the water further out as a
   mask and its painted streaks):
   - the foam washes a few px up the sand and back, every SEA_SWASH_S, each piece along its own
     shore's normal (up), a faint film trailing it; still, it's exactly as painted
   - out in the water the painting ripples very slightly (rows nudged side to side), and soft
     crests of light run in toward the shore, parallel to it, every SEA_SWELL_S, lighting up the
     painted wave streaks as they pass (flow and scrolling masks: the usual way 2D games move
     painted water)
   - glints twinkle (seeded, so they stay put), and at night a moon glint.
   Drawn over the painting, under everyone, before the hour's tint. */
const SEA=[[1243,243],[1206,249],[1169,259],[1132,265],[1095,270],[1058,276],[1021,284],[984,294],[947,314],[910,331],
  [873,338],[836,353],[799,376],[762,358],[725,363],[688,385],[651,394],[614,404],[577,417],[540,436],[503,449],[466,466],
  [429,483],[392,500],[355,523],[317,534],[280,545],[243,570],[206,603],[169,616],[132,636],[95,658],[58,668],[21,684],[0,690]];
const DOCK=[[694,333],[745,313],[962,444],[958,481],[921,508],[910,508],[703,366]];
const SEA_DIR=[0.941,-0.338], SEA_N=[0.338,0.941], SEA_FAR=300;    /* (along the shore; out to sea; how far out it runs, px) */
const SEA_SWELL_S=22, SEA_SWASH_S=8, SEA_WASH=7, SEA_RIPPLE=0.7;   /* (seconds; how far up the sand the foam washes and how much the water ripples, painting px) */
const inPoly=(P,x,y)=>{ let r=false; for(let i=0,j=P.length-1;i<P.length;j=i++){ const [xi,yi]=P[i],[xj,yj]=P[j]; if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi) r=!r; } return r; };
const seaEdgeY=x=>{ for(let i=0;i<SEA.length-1;i++){ const [x0,y0]=SEA[i],[x1,y1]=SEA[i+1]; if(x<=x0&&x>=x1) return y0+(y1-y0)*(x-x0)/(x1-x0); } return 700; };
let SEA_GLINTS=null;
function seaGlints(){ if(SEA_GLINTS) return SEA_GLINTS; let s=97; const rr=()=>{ s=(s*16807)%2147483647; return s/2147483647; };
  SEA_GLINTS=[]; for(let i=0;i<900&&SEA_GLINTS.length<300;i++){ const x=rr()*1244, y=240+rr()*460;
    if(y>seaEdgeY(x)+14&&!inPoly(DOCK,x,y)) SEA_GLINTS.push({x,y,ph:rr()*TAU,sp:0.4+rr()*0.9,d:y-seaEdgeY(x)}); }
  return SEA_GLINTS; }
/* its pictures, fetched as soon as the game starts (small), so nothing pops in */
const SEA_IMG={};
function seaImg(src){ if(!SEA_IMG[src]){ SEA_IMG[src]=new Image(); fetchImg(src,SEA_IMG[src]); } const im=SEA_IMG[src]; return im.complete&&im.naturalWidth?im:null; }
if(typeof SEA_ART!=='undefined'){ SEA_ART.foam.forEach(f=>seaImg(f.img)); seaImg(SEA_ART.shore.img); seaImg(SEA_ART.deep.img); seaImg(SEA_ART.deep.streaks); }
const SEA_OC=[document.createElement('canvas'),document.createElement('canvas')];
function seaLayer(i){ const c=SEA_OC[i], W=b.canvas.width, H=b.canvas.height; if(c.width!==W||c.height!==H){ c.width=W; c.height=H; }
  const g=c.getContext('2d'); g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation='source-over'; g.globalAlpha=1; g.clearRect(0,0,W,H); g.setTransform(b.getTransform()); return g; }
function drawSea(cam,k){
  const t=G.t/1000, day=daylight(), night=typeof nightK==='function'&&nightK(tintAt(G.clock/60))>0.2;
  const A=typeof SEA_ART!=='undefined'?SEA_ART:null, P=curPlace(), f=placeW(P)/(A?A.paint[0]:1);   /* (painting px to the place's) */
  const pim=placeImg(G.area), deep=A&&seaImg(A.deep.img), streaks=A&&seaImg(A.deep.streaks);
  const vx0=cam.x, vy0=cam.y, vx1=cam.x+SCR_W/ZV, vy1=cam.y+VIEW_H/ZV;
  b.save(); b.translate(-cam.x,-cam.y);
  if(A&&pim&&deep){
    const D=A.deep, dx=D.x*f, dy=D.y*f, dw=D.w*f, dh=D.h*f, sc=pim.naturalWidth/placeW(P);
    /* the water further out, rippling: the painting's rows nudged side to side, kept to the water */
    const g=seaLayer(0); g.imageSmoothingEnabled=true;         /* (b's transform, camera and all) */
    const y0=Math.max(dy,vy0)|0, y1=Math.min(dy+dh,vy1), x0=Math.max(dx,vx0), x1=Math.min(dx+dw,vx1), step=2;
    for(let y=y0;y<y1;y+=step){ const o=(Math.sin(y*0.11+t*0.9)*0.6+Math.sin(y*0.037-t*0.55)*0.4)*SEA_RIPPLE*f*k;
      g.drawImage(pim,x0*sc,y*sc,(x1-x0)*sc,step*sc,x0+o,y,x1-x0,step); }
    g.globalCompositeOperation='destination-in'; g.drawImage(deep,dx,dy,dw,dh);
    b.save(); b.setTransform(1,0,0,1,0,0); b.drawImage(SEA_OC[0],0,0); b.restore();
    /* crests of light running in to the shore, parallel to it, lighting the painted streaks */
    if(streaks){ const h=seaLayer(1);
      h.drawImage(streaks,dx,dy,dw,dh); h.globalAlpha=0.22; h.drawImage(deep,dx,dy,dw,dh); h.globalAlpha=1;
      h.globalCompositeOperation='destination-in';
      const ox=640, oy=420; h.translate(ox,oy); h.transform(SEA_DIR[0],SEA_DIR[1],SEA_N[0],SEA_N[1],0,0);
      const gr=h.createLinearGradient(0,-60,0,SEA_FAR);
      for(let i=0;i<3;i++){ const u=((t/SEA_SWELL_S+i/3)%1), d=SEA_FAR*(1-u), a=Math.sin(u*Math.PI);   /* (born far out, fading as it reaches the shore) */
        const p=(d+60)/(SEA_FAR+60), wdt=40/(SEA_FAR+60);
        [[p-wdt,0],[p,a],[p+wdt,0]].forEach(([q,al])=>{ if(q>0&&q<1) gr.addColorStop(q,'rgba(255,255,255,'+al+')'); }); }
      h.fillStyle=gr; h.fillRect(-1200,-60,2400,SEA_FAR+60);
      b.save(); b.setTransform(1,0,0,1,0,0); b.globalCompositeOperation='lighter'; b.globalAlpha=Math.min(1,0.5*k*(0.3+0.7*day));
      b.drawImage(SEA_OC[1],0,0); b.restore(); }
  }
  /* the foam: the painting under it, then the foam itself washed up the sand and back */
  if(A){ const S=A.shore, sh=seaImg(S.img);
    if(sh){ b.imageSmoothingEnabled=true; b.drawImage(sh,S.x*f,S.y*f,S.w*f,S.h*f);
      const w=0.5-0.5*Math.cos(t*TAU/SEA_SWASH_S), back=Math.sin(t*TAU/SEA_SWASH_S)<0;   /* (0 down, 1 furthest up; going back down?) */
      A.foam.forEach(F=>{ const im=seaImg(F.img); if(!im) return;
        if(back){ const lag=w*0.45; b.globalAlpha=0.35*w; b.drawImage(im,(F.x+F.up[0]*SEA_WASH*lag*1.6)*f,(F.y+F.up[1]*SEA_WASH*lag*1.6)*f,F.w*f,F.h*f); }  /* (a film left as it slides back) */
        b.globalAlpha=1; const o=SEA_WASH*w*Math.min(1,k);
        b.drawImage(im,(F.x+F.up[0]*o)*f,(F.y+F.up[1]*o)*f,F.w*f,F.h*f); });
      b.globalAlpha=1; } }
  /* glints, twinkling, and at night a moon glint */
  b.globalCompositeOperation='lighter';
  seaGlints().forEach(p=>{ if(p.x<vx0-20||p.x>vx1+20||p.y<vy0-20||p.y>vy1+20) return; const tw=Math.max(0,Math.sin(t*p.sp*2+p.ph)); if(tw<0.6) return;
    glowAt(p.x,p.y,1.6+tw*1.8,'#f2fbff',(tw-0.6)*1.5*k*(night?0.45:0.85)*(p.d<40?0.6:1)); });
  if(night){ const mx=980, my=560; for(let j=0;j<6;j++){ const wob=Math.sin(t*1.3+j)*4; glowAt(mx+wob,my+j*6-12,7-j*0.7,'#dfe8ff',0.45*k); } }
  b.globalCompositeOperation='source-over';
  b.restore();
}
