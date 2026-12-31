/* ================================================================
   WATER (Settings > Special Effects > Water)
   The garden pool (the mountain's, woods', den's, swamp's and trail's water, and the Chumgrinder's tanks: drawCalm): Kaitlyn's reflection in them when she's near (her
   frame flipped about her feet on the bank, or about the waterline when she's wading, tinted
   with the water's colour and rippling in thin strips: drawReflection), and the water's own
   light: soft bands of light drifting across, glints that twinkle, and at night a moon glint
   (drawShimmer). Drawn over the ground and under everyone (drawWaterFx, from drawWorld and
   drawPlace). Falling water: drawFalls. WATERS: each place's water, in its px: a rectangle or an ellipse. The sea at the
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
function drawWaterFx(cam,area,kz){ if(dryPool(area)) return; waterFx(cam,area,kz); if(typeof drawPondFish==='function') drawPondFish(cam,area); if(area!=='town') rainOnWater(cam,area); }      /* (the village fountain's: basinReflect, after the fountain itself) */
function waterFx(cam,area,kz){
  if(area==='beach'){ const k=waterK(); if(k>0) drawSea(cam,k); return; }
  if(area==='mountain'){ drawCalm(cam,area); drawFalls(cam,area); }
  else if(area==='cove'){ const k=waterK(); if(k>0) drawCoveSea(cam,k); drawCalm(cam,area); drawFalls(cam,area); return; }      /* (its sea: 47-cove.js) */
  else if(!STILL_ENT[area]) drawCalm(cam,area);                 /* (the Deeper Woods' stream, the den's, swamp's and trail's ponds) */
  const k=waterK(), L=WATERS[area]; if(k<=0||!L) return;
  b.save(); b.translate(-cam.x,-cam.y);
  L.forEach(w=>{ b.save(); waterPath(b,w); b.clip(); drawShimmer(w,k); b.restore(); });
  b.restore();
  L.forEach(w=>{ thingsReflect(w,cam,k); drawReflection(w,cam,k,kz||1/WORLD_ZOOM); });
}
/* ---------- falling water (Dec 18, 2026): Mount Smoky's cascades and the village's fountain,
   each a seamless loop baked from the painting (tools/build_falls.py: assets/sprites/falls_<painting>.webp,
   FALLS in js/data/falls.js), drawn over it: the creek's on the ground, under everyone; the fountain's
   right after the fountain itself (fallsEnts), so it's over her when she's behind it. No loop for the
   fountain in winter: it's frozen. Off with Special Effects > Water at 0. */
const FALLS_IMG={};
function fallsImg(key){
  if(typeof FALLS==='undefined'||!FALLS[key]) return null;
  const im=FALLS_IMG[key]||(FALLS_IMG[key]=fetchImg('assets/sprites/falls_'+key+'.webp'));
  return im.complete&&im.naturalWidth?im:null;
}
/* (a place waits for its own, so the water doesn't start late; not for one that can't be had) */
const fallsReady=area=>{ const k=placeMapKey(area), got=im=>(im.complete&&im.naturalWidth)||im._n>=2; if(typeof FALLS==='undefined'||waterK()<=0) return true;
  if(area==='beach'&&!seaReady()) return false;
  if(area==='cove'&&!coveReady()) return false;                    /* (its waves: 47-cove.js) */
  return (!FALLS[k]||!!fallsImg(k)||got(FALLS_IMG[k]))&&(!calmOf(k)||calmImgs(k).every(got)); };
function drawFalls(cam,area){
  const key=placeMapKey(area), im=waterK()>0&&fallsImg(key); if(!im) return;
  const F=FALLS[key], f=placeW(PLACES[area])/F.w, n=Math.floor(G.t/1000/FALLS_LOOP*FALLS_N)%FALLS_N, cx=n%F.cols*F.cell[0], cy=Math.floor(n/F.cols)*F.cell[1];
  b.imageSmoothingEnabled=true;
  F.list.forEach(([sx,sy,w,h,x,y])=>{ const X=x*f-cam.x, Y=y*f-cam.y;
    if(X>SCR_W/ZV||Y>VIEW_H/ZV||X+w*f<0||Y+h*f<0) return; b.drawImage(im,cx+sx,cy+sy,w,h,X,Y,w*f,h*f); });
}
/* the calm water between the cascades, and the pond below them (Dec 18; the user: subtler than the falls):
   the painting's own water (rocks filled in: calm_<painting>.webp) rippling in place, with thin strokes of
   light running down it, cut to where the water shows (_mask). Nothing slides the painting itself, and every
   ripple is short (under 45 px): drifting it and fading it back, or a long wave, made the whole body of water
   seem to breathe up and down (the user). The light's two tiles (calm_light.webp) scroll on forever at
   different speeds, the strokes showing only through the patches, twice: fast and bright down the middle of the
   stream, slow and faint right across it, and everything fades toward the banks, where a stream hardly moves
   (the user; the lower half of _mask: how near the middle). Speeds and ripples in px of the built painting. */
const CALM={wave:[1.3,0.8], haze:[4.2,1.9], up:1.5,       /* (how far it bends sideways and up and down, in the stream, and in the pond, like the air over a hot road (the user); up: the pond, column by column) */
  runs:[[1.3,0.55,1],[0.45,0.2,0]],                      /* (the light's two layers: its speed, how bright, only down the middle?) */
  refl:{drop:14, tint:'#4f7f88', a:0.78},                /* (her reflection: how far below her feet it starts, world px, as banks and boardwalks stand above the water; its tint and strength) */
  v:17, pond:9, glint:0.5, every:32,          /* (how fast the light runs, in the stream and the pond; the glints; ms between redraws) */
  slow:1, fr:1, k:1, light:1, asp:0.4, thick:0.011,                         /* (the ripples' pace, and how close together; px a px of the points below; the light's brightness; how flat a ring looks from here, and how thick its strokes are for its size) */
  a:document.createElement('canvas'), b:document.createElement('canvas'), c:document.createElement('canvas'), pat:null, got:null};
/* the other waters (tools/build_waters.py, STILLS): how each differs from Mount Smoky's. The swamp's and the dune trail's
   hardly stir (the user): a slow small ripple, and now and then a ring where something touches the water (touch: seconds
   between them); drip: the den's stalactites (the tip, the water under it, seconds between drops, the first one's);
   pour, bubbles: the Chumgrinder's tanks */
const CALM_STYLE={
  den:{every:64, refl:{drop:10, tint:'#2c4c58', a:0.74}, haze:[2.2,1.1], up:0.9, slow:0.6, pond:2.5, light:0.35, asp:0.36, drip:[{x:318,y0:1543,x1:322,y1:1728,every:3.4,at:0,r:210},{x:235,y0:1616,x1:238,y1:1718,every:5.3,at:2.1,r:120}]},
  swamp:{every:64, refl:{drop:46, tint:'#3a5a58', a:0.78}, haze:[2.4,1.2], up:1, slow:0.5, pond:3, light:0.45, touch:2.6, ring:80, thick:0.018},
  trail:{every:64, refl:{drop:42, tint:'#5f8494', a:0.82}, haze:[1.3,0.7], up:0.6, slow:0.5, pond:2, light:0.5, touch:3.4, ring:40, thick:0.022},
  fishshop:{k:3, thick:0.028, fr:0.5, haze:[2.6,1.6], up:1.5, slow:0.9, pond:2, light:0.25, asp:0.5, glint:0.35,
    refl:null, /* (no reflection of her: the tanks stand higher than she does: the user, Dec 24) */
    pour:[[[284,541],[288,546],[292,554],[294,561]]], lands:[[294,562,26],[308,530,20]], bubbles:[[[287,648],[289,606]],[[331,640],[328,606]],[[402,534],[405,490]],[[430,532],[428,490]],[[424,588],[426,555]]]},
  church:{refl:{drop:-97, tint:'#7d939c', a:0.6}, k:3, thick:0.035, fr:0.6, haze:[1.4,0.9], up:0.7, slow:0.5, light:0, glint:0.25, asp:0.5, touch:6.5, at:[350.5,745,19]}};      /* (the holy water: a ring now and then) */
/* (the well's puddles, Dec 24: hardly stirring, and a drop falling from far up into each now and then: only the last of its fall shows, over the water; wade: shallow, walked through, a ring that many px wide at each step) */
Object.assign(CALM_STYLE,{
  wellbottom:{wade:58, refl:{drop:5, tint:'#3d5a62', a:0.72}, haze:[3,1.5], up:1.3, fr:0.55, slow:0.5, pond:2, light:0.3, asp:0.36, thick:0.035, drip:[{x:813,y0:760,x1:813,y1:1258,every:4.6,at:0,r:58},{x:780,y0:1200,x1:780,y1:1728,every:6.1,at:2.2,r:104},{x:1434,y0:1100,x1:1434,y1:1611,every:7.3,at:4.4,r:64}]},
  crawl:{wade:36, refl:{drop:5, tint:'#4a666c', a:0.7}, haze:[1.7,0.9], up:0.8, slow:0.5, pond:2, light:0.35, asp:0.3, thick:0.03, drip:[{x:1324,y0:500,x1:1324,y1:930,every:5.7,at:1,r:56},{x:1500,y0:600,x1:1500,y1:1068,every:8.3,at:4,r:60}]},
  playroom:{wade:36, refl:{drop:5, tint:'#5a6c6c', a:0.68}, haze:[1.5,0.8], up:0.7, slow:0.45, pond:2, light:0.3, asp:0.32, thick:0.03, touch:5.5, ring:34}});
/* (under the Heartwood, Dec 24: the moss garden's pond, clear and nearly still) */
CALM_STYLE.mossgarden={every:64, refl:{drop:7, tint:'#5a9490', a:0.74}, haze:[2,1], up:0.9, slow:0.45, pond:2, light:0.4, asp:0.42, thick:0.022, touch:4.2, ring:46};
/* (the sea round the Fermata, Dec 24: dark and slow, seen past her rails; and what of it has come into her hold, over the sunk boards) */
for(const k of ['shipdeck','gundeck','quarterdeck']) CALM_STYLE[k]={refl:null, haze:[2.7,1.5], up:1.1, slow:0.5, pond:3, light:0.4, asp:0.3, glint:0.35, every:64};
CALM_STYLE.shipdeck.boxes=[[400,0,2095,420],[0,780,820,1215]]; CALM_STYLE.gundeck.boxes=[[680,0,2160,220],[0,690,840,1215]];
/* (Bayside Park's bay, Dec 26: from the dock her reflection's as far down as the dock is high; on the sand it's hers at her feet) */
CALM_STYLE.bayside={every:64, boxes:[[0,0,790,340],[0,340,785,565],[0,565,770,1030]], refl:{drop:46, tint:'#5a8494', a:0.7, at:P=>onPlanks(P.x,P.y+9)?46:8}, haze:[2,1.1], up:1, slow:0.6, pond:3, light:0.55, glint:0.8, thick:0.018, touch:5.5, ring:46};
CALM_STYLE.hold={boxes:[[680,0,2160,220],[0,690,840,1215]], every:64, refl:{drop:7, tint:'#33565c', a:0.62}, haze:[2.2,1.2], up:0.9, slow:0.45, pond:2, light:0.35, asp:0.4, glint:0.3, thick:0.022, touch:5.2, ring:44};
for(const s of ['spring','summer','fall','winter']) CALM_STYLE['cove_'+s]={refl:{drop:8, tint:'#3f7f88', a:0.76}, wave:[1.5,0.9], haze:[1.6,0.9], up:0.7, v:24, pond:3, light:0.9};      /* (Bottlenose Cove: its stream runs; its tide pools hardly stir) */
/* (the sea cave, Dec 25: its pool stirred by the falls, its tide pools and the edge of the sea; and the black water behind) */
/* (refl's not: where she has none, up on the ledge the falls stir the pool under; at: how far down it starts, from the jetty or the sand) */
CALM_STYLE.seacave={every:64, refl:{drop:8, tint:'#3f8e98', a:0.7, not:P=>P.x>250&&P.x<640&&P.y<276}, haze:[2.4,1.3], up:1, slow:0.7, pond:2.5, light:0.55, asp:0.4, thick:0.022};
CALM_STYLE.grotto={every:64, refl:{drop:10, tint:'#1c3644', a:0.6, at:P=>P.x>628&&P.y<350?30:10}, haze:[2.6,1.4], up:1, slow:0.45, pond:3, light:0.3, asp:0.36, glint:0.3, thick:0.02, touch:5.5, ring:50};
/* (only where their water is, Dec 24: from the masks; a repainted water needs its own again) */
for(const s of ['spring','summer','fall','winter']){ CALM_STYLE['cove_'+s].boxes=[[882,0,1075,120],[566,344,914,504],[900,630,1056,706],[0,944,160,1034]];
  CALM_STYLE['mountain_'+s]={boxes:[[414,0,518,140],[314,182,476,262],[302,264,482,378],[354,394,570,542],[290,556,570,718],[166,762,462,962],[0,1042,682,1572]]}; }
CALM_STYLE.seacave.boxes=[[204,6,1166,241],[1166,6,1360,200],[1200,213,1733,241],[766,241,1733,627],[9,327,346,459]];
CALM_STYLE.wellbottom.boxes=[[155,0,658,180],[788,284,1324,488],[0,386,555,652]]; CALM_STYLE.crawl.boxes=[[0,0,310,105],[742,33,1112,150],[612,177,1050,325]]; CALM_STYLE.playroom.boxes=[[768,0,1036,115],[793,238,1074,354],[0,254,358,406]];
for(const s of ['spring','summer','fall','winter']) CALM_STYLE['deepwoods_'+s]={refl:{drop:6, tint:'#27505a', a:0.78}, wave:[3.4,1.8], v:32, fr:0.5, light:s==='winter'?0.7:1, every:48};      /* (a season each since Dec 25, its painting twice the size) */
const calmOf=key=>(typeof FALLS!=='undefined'&&FALLS[key]&&FALLS[key].calm)||(typeof STILLS!=='undefined'&&STILLS[key]&&STILLS[key].calm)||null;
/* (in a room the water stands on something she can be behind: drawn just after it, its foot in the room's px) */
const STILL_ENT={fishshop:664*600/1024+0.01, church:818*600/1024+0.01};
const stillEnts=cam=>STILL_ENT[G.area]?[{y:STILL_ENT[G.area],f:()=>drawCalm(cam,G.area)}]:[];
const CALM_IMG={};
function calmImgs(key){ const n=tintOf(key); return CALM_IMG[n]||(CALM_IMG[n]=[n,key+'_mask','light'].map(s=>fetchImg('assets/sprites/calm_'+s+'.webp'))); }
/* A mask is three pictures in one, one under the other (where the water shows, how near the middle of the stream, where she's mirrored): the
   big ones are cut into those (cutSheet: each made as it's first drawn), and the middle one, a soft slope, kept a quarter the size (_mid).
   Whole, the ship's was 31 MB on a phone's graphics chip, for the sake of 10 (Dec 25) */
function maskParts(mask,D){ if(mask._mid) return; const n=Math.round(mask.naturalHeight/D.h), c=mask._mid=document.createElement('canvas'); c.width=Math.ceil(D.w/4); c.height=Math.ceil(D.h/4);
  const g=c.getContext('2d'); g.imageSmoothingEnabled=true; g.imageSmoothingQuality='high'; g.drawImage(mask,0,D.h,D.w,D.h,0,0,c.width,c.height);
  if(mask.naturalWidth*mask.naturalHeight*4>8e6) cutSheet(mask,Array.from({length:n},(_,i)=>[[0,i*D.h,D.w,D.h]]),true); }
/* (boxes in CALM_STYLE: where a place's water is, [x0,y0,x1,y1] in its picture's px, apart from each other: only those are stirred) */
const boxIn=(q,V)=>{ const r=[Math.max(q[0],V[0]),Math.max(q[1],V[1]),Math.min(q[2],V[2]),Math.min(q[3],V[3])]; return r[2]>r[0]&&r[3]>r[1]?r:null; };
function drawCalm(cam,area){
  const key=placeMapKey(area), k=waterK(), D=calmOf(key); if(!D||k<=0) return;
  const F=FALLS[key]||STILLS[key], S=CALM_STYLE[key]?Object.assign({},CALM,CALM_STYLE[key]):CALM;
  const imgs=calmImgs(key), mask=imgs[1]; if(!imgs.every(i=>i.complete&&i.naturalWidth)) return; maskParts(mask,D);
  /* the part of it in view, px of its own picture */
  const f=placeW(PLACES[area])/F.w, K=Math.min(1,k), x0=Math.max(0,Math.floor(cam.x/f-D.x)), y0=Math.max(0,Math.floor(cam.y/f-D.y)),
    x1=Math.min(D.w,Math.ceil((cam.x+SCR_W/ZV)/f-D.x)), y1=Math.min(D.h,Math.ceil((cam.y+VIEW_H/ZV)/f-D.y));
  if(x1<=x0||y1<=y0) return;
  const g=CALM.got, now=G.t; if(!g||g.key!==key||g.im!==imgs[0]||g.K!==K||now<g.t||now-g.t>=S.every||x0<g.x0||y0<g.y0||x1>g.x1||y1>g.y1){
    const V=[Math.max(0,x0-40),Math.max(0,y0-40),Math.min(D.w,x1+40),Math.min(D.h,y1+40)];      /* (a little round it, as she walks) */
    if(!S.boxes) calmMake(key,D,S,imgs,K,...V); else { S.boxes.forEach(q=>{ const q4=boxIn(q,V); if(q4) calmMake(key,D,S,imgs,K,...q4); }); CALM.got={key,im:imgs[0],K,t:G.t,x0:V[0],y0:V[1],x1:V[2],y1:V[3]}; } }
  b.save(); b.translate(-cam.x,-cam.y); b.imageSmoothingEnabled=true;
  (S.boxes?S.boxes.map(q=>boxIn(q,[x0,y0,x1,y1])):[[x0,y0,x1,y1]]).forEach(q=>{ if(q) b.drawImage(CALM.a,q[0],q[1],q[2]-q[0],q[3]-q[1],(D.x+q[0])*f,(D.y+q[1])*f,(q[2]-q[0])*f,(q[3]-q[1])*f); });
  const R=S.refl; if(R&&!(R.not&&R.not(G.player))) calmReflect(cam,R.at?R.at(G.player):S.wade?R.drop+(1-R.drop)*wadeK():R.drop,R.tint,R.a*Math.min(1,0.4+0.6*k),mask,D.refl?2*D.h:0,D.w,D.h,D.x*f,D.y*f,D.w*f,D.h*f);
  /* a few glints, twinkling */
  const t=G.t/1000, night=typeof nightK==='function'&&nightK(tintAt(G.clock/60))>0.2; b.globalCompositeOperation='lighter';
  D.glints.forEach(([x,y],i)=>{ const tw=Math.sin(t*(0.9+(i%7)*0.17)+i*2.4); if(tw<0.86) return; glowAt(x*f,y*f,1.2+(i%3)*0.4,'#eefaff',(tw-0.86)*7*S.glint*K*(night?0.5:1)); });
  b.restore();
}
/* the water as it is now, in CALM.a (its own picture's px), between x0,y0 and x1,y1 */
function calmMake(key,D,S,[im,mask,light],K,x0,y0,x1,y1){
  const A=CALM.a, B=CALM.b, C=CALM.c, real=G.t/1000, t=real*S.slow, o=S.fr, w=x1-x0, h=y1-y0, sin=Math.sin;
  [A,B,C].forEach(c=>{ if(c.width!==D.w||c.height!==D.h){ c.width=D.w; c.height=D.h; } });
  const [ga,gb,gc]=[A,B,C].map(c=>{ const g=c.getContext('2d'); g.globalCompositeOperation='source-over'; g.globalAlpha=1; g.imageSmoothingEnabled=true; return g; });
  const q0=clamp(Math.round(D.pond-20-D.y),y0,y1);                 /* (where the pond's part starts) */
  ga.clearRect(x0,y0,w,h);
  /* row by row, short waves running down it. The stream's straight into A; the pond's into B */
  /* (only the stretch being made, and a little past its ends for the waves' sideways shift: the slough's water is far wider than the view) */
  const rx=Math.max(0,x0-12), rw=Math.min(D.w,x1+12)-rx;
  for(let y=y0;y<y1;y+=2){ const pond=y>=q0, g=pond?gb:ga, py=y+D.y, u=clamp((py-D.pond)/50,0,1), X=(S.wave[0]*(1-u)+S.haze[0]*u)*K, Y=(S.wave[1]*(1-u)+S.haze[1]*u)*K;
    const dx=X*(0.45*sin(py*0.29*o-t*3.6)+0.35*sin(py*0.17*o-t*2.4+1)+0.2*sin(py*0.43*o-t*5.1+2)), dy=Y*(0.6*sin(py*0.23*o-t*2.9+4)+0.4*sin(py*0.37*o-t*4.3));
    g.drawImage(im,rx,clamp(y-dy,0,D.h-2),rw,2,rx+dx,y,rw,2); }
  /* the pond, column by column, up and down */
  if(q0<y1){ const z=S.up*K, hh=y1-q0; ga.drawImage(B,x0,q0,w,hh,x0,q0,w,hh); ga.save(); ga.beginPath(); ga.rect(x0,q0,w,hh); ga.clip();
    for(let x=x0;x<x1;x+=2) ga.drawImage(B,x,q0,2,hh,x,q0+z*(0.5*sin(x*0.23*o-t*3.1+1)+0.3*sin(x*0.155*o+t*2.3)+0.2*sin(x*0.36*o-t*4.4)),2,hh);
    ga.restore(); }
  /* the light running down it: each stretch the way it goes */
  if(!CALM.pat&&light&&light.naturalWidth) CALM.pat=[0,1].map(i=>{ const c=document.createElement('canvas'); c.width=c.height=256; c.getContext('2d').drawImage(light,0,i*256,256,256,0,0,256,256); return gc.createPattern(c,'repeat'); });
  if(CALM.pat) CALM.runs.forEach(([fast,bright,middle],L)=>{ gc.setTransform(1,0,0,1,0,0); gc.globalCompositeOperation='source-over'; gc.clearRect(x0,y0,w,h); let top=0;
    D.run.forEach(([end,slope,down],i)=>{ const last=i===D.run.length-1, a=Math.max(y0,top), z=Math.min(y1,last?D.h:Math.round(end-D.y)); top=last?D.h:Math.round(end-D.y); if(z<=a) return;
      const v=down===undefined?(last?S.pond:S.v*(0.6+0.4*clamp(a/(D.pond-D.y),0,1))):D.flow?S.v:S.pond; gc.save(); gc.beginPath(); gc.rect(x0,a,w,z-a); gc.clip();
      CALM.pat.forEach((p,n)=>{ const sp=v*fast*(n?0.55:1), ox=(sp*slope*(down===undefined?0.7:1)*real+i*91+n*37+L*120)%256, oy=(sp*(down===undefined?1:down)*real+i*53+L*140)%256; gc.globalCompositeOperation=n?'destination-in':'source-over';
        gc.setTransform(1,0,0,1,ox,oy); gc.fillStyle=p; gc.fillRect(x0-ox,a-oy,w,z-a); });
      gc.restore(); });
    const f0=D.pond+60-D.y, gr=gc.createLinearGradient(0,f0,0,f0+190); gr.addColorStop(0,'#000'); gr.addColorStop(1,'rgba(0,0,0,0.12)');      /* (dying away across the pond) */
    gc.save(); gc.globalCompositeOperation='destination-in'; gc.beginPath(); gc.rect(x0,y0,w,h); gc.clip(); if(FALLS[key]&&FALLS[key].calm){ gc.fillStyle=gr; gc.fillRect(x0,y0,w,h); } if(middle) gc.drawImage(mask._mid,0,0,D.w,D.h); gc.restore();
    ga.globalAlpha=bright*S.light*K; ga.drawImage(C,x0,y0,w,h,x0,y0,w,h); ga.globalAlpha=1; });
  CALM.now=key; ga.save(); if(S.boxes){ ga.beginPath(); ga.rect(x0,y0,w,h); ga.clip(); } ga.translate(-D.x,-D.y); ga.scale(S.k,S.k); calmExtras(ga,D,S,real); ga.restore();
  ga.globalCompositeOperation='destination-in'; ga.save(); ga.beginPath(); ga.rect(x0,y0,w,h); ga.clip(); ga.drawImage(mask,0,0,D.w,D.h,0,0,D.w,D.h); ga.restore();
  CALM.got={key,im,K,t:G.t,x0,y0,x1,y1};
}
/* Shallow water she and the pests walk through (Dec 24: the well's puddles; `wade` in CALM_STYLE): a ring where each foot lands, a small
   splash for a step's sound and no print (footstep, footPrint wrapped), her reflection from her very boots. Where the water is comes
   from its mask, kept small (a quarter) */
const WADE={map:{},rings:[],key:'',k:0,t:0,side:0};
function wadeAt(area,x,y){
  if(G.indoors) return null; const key=placeMapKey(area), S=CALM_STYLE[key], F=STILLS[key]; if(!S||!S.wade||!F) return null;
  let M=WADE.map[key]; const D=F.calm;
  if(!M){ const im=calmImgs(key)[1]; if(!im.complete||!im.naturalWidth) return null;
    const c=document.createElement('canvas'), w=c.width=Math.ceil(D.w/4), h=c.height=Math.ceil(D.h/4), g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(im,0,0,D.w,D.h,0,0,w,h);
    const d=g.getImageData(0,0,w,h).data; M=WADE.map[key]={w,h,a:Uint8Array.from({length:w*h},(_,i)=>d[i*4+3]>110?1:0)}; }
  const f=F.w/placeW(PLACES[area]), X=x*f, Y=y*f, i=Math.floor((X-D.x)/4), j=Math.floor((Y-D.y)/4);
  return i>=0&&j>=0&&i<M.w&&j<M.h&&M.a[j*M.w+i]?{key,x:X,y:Y}:null; }
function wadeRing(q,r){ if(WADE.key!==q.key){ WADE.key=q.key; WADE.rings=[]; } const t=G.t/1000; WADE.rings=WADE.rings.filter(o=>t-o.t<1.7&&t>=o.t); if(WADE.rings.length<24) WADE.rings.push({x:q.x,y:q.y,t,r}); }
/* (0 on the ground, 1 in the water, eased as she steps in; the pests' steps are looked at here too, as the water's drawn) */
function wadeK(){ const P=G.player, dt=clamp(G.t-WADE.t,0,100); WADE.t=G.t; const want=wadeAt(G.area,P.x,P.y+12)?1:0; WADE.k+=(want-WADE.k)*Math.min(1,dt/130); if(Math.abs(want-WADE.k)<0.01) WADE.k=want;
  for(const p of roamList()){ if(p.wx===undefined){ p.wx=p.x; p.wy=p.y; continue; } if(Math.hypot(p.x-p.wx,p.y-p.wy)<13) continue; p.wx=p.x; p.wy=p.y; const q=!(PESTS[p.species]&&PESTS[p.species].fly&&!MAP_WALKERS.includes(p.species))&&wadeAt(G.area,p.x,p.y+2); if(q) wadeRing(q,0.62); }
  return WADE.k; }
/* (the foot that's landing is ahead of her: WADE_STEP times her size there, by the way she goes) */
const WADE_STEP=[7,3];
footstep=(was=>function(vol=1){ const P=G.player, ax=P.aimX||0, ay=P.aimY||0, n=Math.hypot(ax,ay)||1, z=placeKait(), q=!G.swim&&!G.indoors&&CALM_STYLE[G.area]&&CALM_STYLE[G.area].wade?wadeAt(G.area,P.x+ax/n*WADE_STEP[0]*z,P.y+12+ay/n*WADE_STEP[1]*z):null; if(!q) return was(vol);
  const f=STILLS[q.key].w/placeW(PLACES[G.area]), s=(WADE.side^=1)?1:-1, v=(P.dir===2||P.dir===6)?[0,s*1.6]:[s*4.5,0]; q.x+=v[0]*f; q.y+=v[1]*f; wadeRing(q,P.running?1.25:1); sfxAt('step_puddle',vol*STEP_VOL,'steps'); })(footstep);
/* her reflection in all these waters (Dec 18; the user: as in her swimming pool): whatever she shows, flipped below her feet
   (drop further down: a boardwalk stands above its water; before a tank or a bowl, whose water is up at its rim, it's drawn up
   to show her head and shoulders leaning over it), tinted, rippling, cut to where the water shows (the mask's part from sy) and
   laid on faintly. x,y,w,h: the mask's place in world px. Only when some of it can show: she's above the water, over it */
const REFL_A=document.createElement('canvas'), REFL_B=document.createElement('canvas');
function calmReflect(cam,drop,tint,a,mask,sy,sw,sh,x,y,w,h){
  const P=G.player; if(G.indoors||!animReady||G.swim||a<=0) return;
  const kz=placeKait()/WORLD_ZOOM, tall=100*kz, fx=P.x, fy=P.y+12, half=46*kz; if(fx+half<x||fx-half>x+w||fy+drop>y+h||fy+drop+tall<y) return;
  const T=b.getTransform(), s=T.a, W=Math.ceil(2*half*s), H=Math.ceil(tall*s); if(W<2||H<2) return;       /* (b is moved by the camera already: world px) */
  [REFL_A,REFL_B].forEach(c=>{ if(c.width<W||c.height<H){ c.width=Math.max(c.width,W); c.height=Math.max(c.height,H); } });
  const ga=REFL_A.getContext('2d'), gb=REFL_B.getContext('2d');
  ga.setTransform(1,0,0,1,0,0); ga.globalAlpha=1; ga.globalCompositeOperation='source-over'; ga.clearRect(0,0,REFL_A.width,REFL_A.height); ga.imageSmoothingEnabled=true;
  ga.setTransform(s*kz,0,0,-s*kz,half*s,0); drawKaitlynNow(ga,0,0);
  ga.setTransform(1,0,0,1,0,0); ga.globalCompositeOperation='source-atop'; ga.globalAlpha=0.45; ga.fillStyle=tint; ga.fillRect(0,0,W,H);
  gb.setTransform(1,0,0,1,0,0); gb.globalAlpha=1; gb.globalCompositeOperation='source-over'; gb.clearRect(0,0,REFL_B.width,REFL_B.height);
  const t=G.t/1000, n=Math.max(2,Math.round(1.2*s)), u=s*kz; for(let r=0;r<H;r+=n){ const q=r/H, v=r/s; gb.drawImage(REFL_A,0,r,W,n,(Math.sin(v*0.55-t*2.6)*0.9+Math.sin(v*0.23-t*1.5)*0.7)*(0.5+q)*u*0.8,r,W,n); }
  gb.globalCompositeOperation='destination-in'; gb.setTransform(s,0,0,s,-(fx-half)*s,-(fy+drop)*s); gb.drawImage(mask,0,sy,sw,sh,x,y,w,h);
  b.save(); b.globalAlpha=a; b.imageSmoothingEnabled=true; b.drawImage(REFL_B,0,0,W,H,fx-half,fy+drop,W/s,H/s); b.restore();
}
/* (the fountain's basin: refl_town.webp; fainter and still under the ice) */
let BASIN_IMG=null;
function basinReflect(cam){ if(typeof BASIN==='undefined'||waterK()<=0) return; if(!BASIN_IMG) BASIN_IMG=fetchImg('assets/sprites/refl_town.webp'); if(!imgOk(BASIN_IMG)) return;
  const f=placeW(PLACES.town)/BASIN.paint; b.save(); b.translate(-cam.x,-cam.y); calmReflect(cam,-24,'#6f9aa8',season()==='winter'?0.3:0.62,BASIN_IMG,0,BASIN.w,BASIN.h,BASIN.x*f,BASIN.y*f,BASIN.w*f,BASIN.h*f); b.restore();
  if(season()!=='winter') rainOver(cam,[[BASIN_IMG,0,0,BASIN.w,BASIN.h,BASIN.x*f,BASIN.y*f,BASIN.w*f,BASIN.h*f]]); }
/* what lands in the water, in the painting's px: rings spreading from drops and touches, the den's drips, the tanks'
   pouring and bubbles (all cut to the water by its mask) */
const RING_COL='225,244,244';
function ringAt(g,S,x,y,age,life,r,a){ if(age<0||age>life) return; const u=age/life; g.lineCap='round';
  for(let i=0;i<3;i++){ const q=u-i*0.14; if(q<=0) continue; const R=r*(1-Math.pow(1-q,1.7)), al=a*(1-q)*(1-q)*[1,0.7,0.45][i]; if(al<0.02||R<0.6) continue;
    /* a faint whole ring, its dark side, and over it broken strokes, as the painting's rings are */
    const ring=(dy,k)=>{ g.beginPath(); g.ellipse(x,y+dy,R*k,R*k*S.asp,0,0,TAU); g.stroke(); }, lw=r*S.thick*(1.5-u), turn=(x*13+y*7+i*41)%97/97*TAU;
    g.lineWidth=lw*1.6; g.strokeStyle='rgba(16,34,44,'+(al*0.4).toFixed(3)+')'; ring(lw*1.6,0.98);
    g.lineWidth=lw; g.strokeStyle='rgba('+RING_COL+','+(al*0.35).toFixed(3)+')'; ring(0,1);
    g.strokeStyle='rgba('+RING_COL+','+al.toFixed(3)+')';
    for(const [a0,len,w] of RING_STROKES){ g.lineWidth=lw*w; g.beginPath(); g.ellipse(x,y,R*(1+0.02*Math.sin(a0*5+i)),R*S.asp,0,turn+a0,turn+a0+len); g.stroke(); } } }
const RING_STROKES=[[0,0.9,1.5],[1.15,0.35,1],[1.75,1.25,1.8],[3.2,0.5,1.1],[3.95,0.95,1.6],[5.15,0.7,1.2]];      /* (from, how far round, how thick) */
function calmExtras(g,D,S,t){
  if(S.wade&&WADE.key===CALM.now) for(const r of WADE.rings) ringAt(g,S,r.x,r.y,t-r.t,1.7,S.wade*r.r,0.85);
  /* a touch now and then: an insect, a fish's lip, a falling leaf */
  if(S.at) for(let i=Math.floor(t/S.touch)-1;i<=Math.floor(t/S.touch);i++) ringAt(g,S,S.at[0],S.at[1],t-i*S.touch,3.4,S.at[2],1);
  else if(S.touch) for(let i=Math.floor(t/S.touch)-2;i<=Math.floor(t/S.touch);i++){ const h=Math.abs(Math.sin(i*127.1+3.3)*43758.5)%1, p=D.glints[Math.floor(h*D.glints.length)], late=((h*97)%1)*S.touch*0.6;
    ringAt(g,S,p[0],p[1],t-i*S.touch-late,4.2,S.ring*(0.6+0.6*((h*31)%1)),0.8); }
  (S.drip||[]).forEach(d=>{ const FALL=0.5, u=t+d.at, n=u%d.every;
    if(n>d.every-1.3){ const q=(n-d.every+1.3)/1.3; g.fillStyle='rgba(225,246,250,'+(0.35+0.55*q)+')'; g.beginPath(); g.ellipse(d.x,d.y0+1+2.5*q,2+1.8*q,2+3.8*q,0,0,TAU); g.fill(); }      /* (swelling on the tip) */
    if(n<FALL){ const q=n/FALL, y=d.y0+(d.y1-d.y0)*q*q, x=d.x+(d.x1-d.x)*q, l=8+24*q; const gr=g.createLinearGradient(0,y-l,0,y+4); gr.addColorStop(0,'rgba(225,246,250,0)'); gr.addColorStop(1,'rgba(235,250,252,0.95)');
      g.fillStyle=gr; g.beginPath(); g.ellipse(x,y-l/2+2,2.9,l/2+3,0,0,TAU); g.fill(); }
    const land=n-FALL; [land,land+d.every].forEach(a=>ringAt(g,S,d.x1,d.y1,a,4.4,d.r,0.85));
    if(land>0&&land<0.42){ const q=land/0.42; g.fillStyle='rgba(238,250,252,'+(0.95*(1-q*q)).toFixed(3)+')';                    /* (and its little crown) */
      for(let i=0;i<6;i++){ const a=(i-2.5)/2.5; g.beginPath(); g.arc(d.x1+a*(6+20*q),d.y1-(26-9*Math.abs(a))*4*q*(1-q)*(i%2?1:0.72),2.2*(1-q*0.6),0,TAU); g.fill(); } } });
  (S.lands||[]).forEach(([x,y,r],i)=>{ for(let j=0;j<3;j++) ringAt(g,S,x,y,(t+i*0.31+j*0.5)%1.5,1.5,r,1.1);
    const fr=0.8+0.2*Math.sin(t*17+i*2); g.fillStyle='rgba(248,254,254,0.5)'; g.beginPath(); g.ellipse(x,y,3.4*fr,1.8*fr,0,0,TAU); g.fill();
    for(let j=0;j<5;j++){ const q=(t*2.1+j*0.2+i*0.37)%1, a=((j*7+i*3)%5-2)/2; g.fillStyle='rgba(245,253,253,'+(0.85*(1-q)).toFixed(3)+')'; g.beginPath(); g.arc(x+a*6*(0.4+q),y-9*q*(1-q)*(1+(j%2)),0.95*(1-q*0.5),0,TAU); g.fill(); } });
  (S.pour||[]).forEach(P=>{ g.lineCap='round'; g.lineJoin='round'; const path=()=>{ g.beginPath(); P.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y)); };
    path(); g.strokeStyle='rgba(196,226,230,0.9)'; g.lineWidth=4.2; g.stroke(); g.save(); g.setLineDash([5,4]); g.lineDashOffset=-(t*46)%9; path(); g.strokeStyle='rgba(250,255,255,0.95)'; g.lineWidth=2.2; g.stroke(); g.restore(); });
  (S.bubbles||[]).forEach(([[x0,y0],[x1,y1]],i)=>{ for(let j=0;j<4;j++){ const q=(t*(0.30+0.05*(i%3))+j*0.25+i*0.17)%1, x=x0+(x1-x0)*q+Math.sin(q*13+i*2+j)*1.4, y=y0+(y1-y0)*q, r=0.6+0.7*q*(0.7+0.3*(j%2)), a=0.8*Math.min(1,q*6,(1-q)*8);
    g.strokeStyle='rgba(236,252,250,'+a.toFixed(3)+')'; g.lineWidth=0.5; g.beginPath(); g.arc(x,y,r,0,TAU); g.stroke(); g.fillStyle='rgba(245,255,255,'+(a*0.45).toFixed(3)+')'; g.fill(); } });
}
/* Rain on the water (Dec 18; the user: many more drops, but cheap): not a ring drawn for every drop, but a tile of them all at
   once, drawn only RAIN_TILE.n times, ever (rainTiles: its frames, seamless side to side), laid over the view in one go and cut
   to where the water shows. Two layers, half a cycle apart: in each, every ring has opened and gone by the end of the
   cycle, when the layer jumps somewhere else, so no drop falls twice in the same place. However hard it rains it costs two
   fills. The water: its mask's first part (drawCalm's), the seas' own masks, or the garden pool's outline. */
const RAIN_TILE={w:224, k:2, n:12, rings:300, s:0.95};                 /* (world px across; px a world px; frames; rings in a layer; seconds a cycle) */
let RAIN_T=null; const RAIN_CV=document.createElement('canvas');
function rainTiles(){
  if(RAIN_T) return RAIN_T; const {w,k,n,rings}=RAIN_TILE, N=w*k; let s=4711; const rr=()=>{ s=(s*16807)%2147483647; return s/2147483647; };
  const R=Array.from({length:rings},()=>({x:rr()*w,y:rr()*w,t:rr()*0.55,r:3.4+rr()*4,a:0.75+rr()*0.25}));
  return RAIN_T=Array.from({length:n},(_,f)=>{ const c=document.createElement('canvas'); c.width=c.height=N; const g=c.getContext('2d'); g.scale(k,k);
    R.forEach(o=>{ const q=(f/n-o.t)/0.42; if(q<0||q>=1) return; const al=o.a*(1-q)*(1-q*0.4);
      for(const dx of [0,-w,w]) for(const dy of [0,-w,w]){ const x=o.x+dx, y=o.y+dy; if(x<-9||y<-9||x>w+9||y>w+9) continue;
        const ring=(e,a,lw)=>{ if(e<=0) return; const r=o.r*(0.18+0.82*Math.sqrt(e)); g.lineWidth=lw; g.strokeStyle='rgba(20,44,60,'+(a*0.5).toFixed(3)+')'; g.beginPath(); g.ellipse(x,y+0.6,r,r*0.42,0,0,TAU); g.stroke();
          g.strokeStyle='rgba(232,244,255,'+a.toFixed(3)+')'; g.beginPath(); g.ellipse(x,y,r,r*0.42,0,0,TAU); g.stroke(); };
        ring(q,al,0.75); ring(q-0.28,al*0.7,0.6);
        if(q<0.22){ g.fillStyle='rgba(244,250,255,'+(0.9*(1-q/0.22)).toFixed(3)+')'; g.beginPath(); g.ellipse(x,y-1.5-5*q,0.55,1.5,0,0,TAU); g.fill(); } } });      /* (the drop's little splash) */
    return c; }); }
/* (masks: [picture, sx, sy, sw, sh, x, y, w, h], world px; or path: a function drawing its outline) */
function rainOver(cam,masks,path){
  const rain=wx().rain; if(!rain||G.indoors) return; const T=b.getTransform(), W=b.canvas.width, H=b.canvas.height, F=rainTiles(), {w,k,n,s}=RAIN_TILE, t=G.t/1000/s;
  const lay=(g,box)=>{ for(const i of [0,1]){ const u=t+i*0.5, c=Math.floor(u), h=(m)=>Math.abs(Math.sin(c*91.7+i*37.3+m)*43758.5)%1*w; const p=F[Math.floor((u-c)*n)%n], q=g.createPattern(p,'repeat');
      q.setTransform(new DOMMatrix([1/k,0,0,1/k,h(1),h(2)])); g.fillStyle=q; if(box) g.fillRect(...box); else g.fillRect(cam.x-4,cam.y-4,SCR_W/ZV+8,VIEW_H/ZV+8); } };
  if(path){ b.save(); b.translate(-cam.x,-cam.y); path(b); b.clip(); b.globalAlpha=0.55+0.45*Math.min(1,rain); b.imageSmoothingEnabled=true; lay(b); b.restore(); return; }
  if(RAIN_CV.width!==W||RAIN_CV.height!==H){ RAIN_CV.width=W; RAIN_CV.height=H; }
  for(const M of masks){ const [im,sx,sy,sw,sh,x,y,mw,mh]=M; if(!im||!im.complete&&im.complete!==undefined) continue;
    const x0=Math.max(x,cam.x), y0=Math.max(y,cam.y), x1=Math.min(x+mw,cam.x+SCR_W/ZV), y1=Math.min(y+mh,cam.y+VIEW_H/ZV); if(x1<=x0||y1<=y0) continue;      /* (only what's in view) */
    const g=RAIN_CV.getContext('2d'); g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation='source-over';
    const P0=T.transformPoint({x:x0-cam.x,y:y0-cam.y}), P1=T.transformPoint({x:x1-cam.x,y:y1-cam.y}), rx=clamp(Math.floor(P0.x)-2,0,W), ry=clamp(Math.floor(P0.y)-2,0,H), rw=clamp(Math.ceil(P1.x)+2,0,W)-rx, rh=clamp(Math.ceil(P1.y)+2,0,H)-ry; if(rw<1||rh<1) continue;      /* (and only that much of the canvas: a whole screen of it, for the village's little fountain, slowed phones: Dec 20) */
    g.clearRect(rx,ry,rw,rh); g.setTransform(T); g.translate(-cam.x,-cam.y); g.imageSmoothingEnabled=true;
    g.save(); g.beginPath(); g.rect(x0,y0,x1-x0,y1-y0); g.clip(); lay(g,[x0,y0,x1-x0,y1-y0]); g.globalCompositeOperation='destination-in';
    const qx=sw/mw, qy=sh/mh; g.drawImage(im,sx+(x0-x)*qx,sy+(y0-y)*qy,(x1-x0)*qx,(y1-y0)*qy,x0,y0,x1-x0,y1-y0); g.restore();
    b.save(); b.setTransform(1,0,0,1,0,0); b.globalAlpha=0.55+0.45*Math.min(1,rain); b.drawImage(RAIN_CV,rx,ry,rw,rh,rx,ry,rw,rh); b.restore(); }
}
/* the same over a fishing picture's water (18-fishing.js), all of it that shows, not just where a line can land (the user, Dec 28): in
   bands from the horizon in, the rings bigger the nearer they are, cut to the water by its mask (tools/build_rain_water.py) */
const RAIN_POND={}, RAIN_FROM={fishing_gulf_wide:434,fishing_gulf:722,fishing_bay_wide:460,fishing_bay:612,fishing_pond_wide:718,fishing_pond:956};      /* (where each picture's water begins, its px) */
function rainMask(){ const k=/_(gulf|bay)/.test(pondName())?pondName().replace('_night',''):'fishing_pond'+(fishWide()?'_wide':''); return [RAIN_POND[k]||(RAIN_POND[k]=fetchImg('assets/scenes/rain_'+k+'.webp')),RAIN_FROM[k]]; }
function rainOnPond(){
  const rain=wx().rain; if(!rain||!fishImg()) return; const [im,from]=rainMask(); if(!imgOk(im)) return;
  const F=rainTiles(), {w,k,n,s}=RAIN_TILE, t=G.t/1000/s, N=8, P=fishPic(), T=b.getTransform(), W=b.canvas.width, H=b.canvas.height, y0=P.y+from*P.s, y1=BAND_BOT(), x0=FX0(); if(y1<=y0) return;
  if(RAIN_CV.width!==W||RAIN_CV.height!==H){ RAIN_CV.width=W; RAIN_CV.height=H; }
  const g=RAIN_CV.getContext('2d'); g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation='source-over'; g.clearRect(0,0,W,H); g.setTransform(T); g.imageSmoothingEnabled=true;
  for(let j=0;j<N;j++){ const a=y0+(y1-y0)*(j/N)**1.5, e=y0+(y1-y0)*((j+1)/N)**1.5, z=0.3+1.5*(j+0.5)/N;
    for(const i of [0,1]){ const u=t+i*0.5+j*0.13, c=Math.floor(u), h=m0=>Math.abs(Math.sin(c*91.7+i*37.3+j*11+m0)*43758.5)%1*w, q=g.createPattern(F[Math.floor((u-c)*n)%n],'repeat');
      q.setTransform(new DOMMatrix([z/k,0,0,z/k,h(1),h(2)])); g.fillStyle=q; g.fillRect(x0,a,SCR_W,e-a); } }
  g.globalCompositeOperation='destination-in'; const M=RAIN_CV2.getContext('2d'); if(RAIN_CV2.width!==W||RAIN_CV2.height!==H){ RAIN_CV2.width=W; RAIN_CV2.height=H; RAIN_CV2.k=''; }
  const key=[im.src,P.x,P.y,P.s,y1,T.a,T.e].join(); if(RAIN_CV2.k!==key){ RAIN_CV2.k=key; M.setTransform(1,0,0,1,0,0); M.clearRect(0,0,W,H); M.setTransform(T); drawBackPic(M,im,P.x,P.y,P.w,P.h,y1); }      /* (the mask as the picture lies, mirrored foot and all) */
  g.setTransform(1,0,0,1,0,0); g.drawImage(RAIN_CV2,0,0);
  b.save(); b.setTransform(1,0,0,1,0,0); b.globalAlpha=0.6+0.4*Math.min(1,rain); b.drawImage(RAIN_CV,0,0); b.restore();
}
const RAIN_CV2=document.createElement('canvas');
/* (the withered garden's pool is dried up: none of this there) */
const dryPool=area=>area==='garden'&&gardenLook()==='withered';
function rainOnWater(cam,area){
  if(!wx().rain||G.indoors||PLACES[area]&&PLACES[area].cave||dryPool(area)) return;
  if(WATERS[area]){ WATERS[area].forEach(q=>rainOver(cam,null,c=>waterPath(c,q))); return; }
  const key=placeMapKey(area), D=calmOf(key), M=[];
  if(D){ const F=FALLS[key]||STILLS[key], f=placeW(PLACES[area])/F.w; M.push([calmImgs(key)[1],0,0,D.w,D.h,D.x*f,D.y*f,D.w*f,D.h*f]); }
  if(area==='beach'&&typeof SEA_ART!=='undefined'){ const A=SEA_ART.deep, im=seaImg(A.img), f=placeW(PLACES.beach)/SEA_ART.paint[0]; if(im) M.push([im,0,0,im.naturalWidth,im.naturalHeight,A.x*f,A.y*f,A.w*f,A.h*f]); }
  if(area==='cove'&&typeof COVE_SEA!=='undefined'){ const im=coveImg('deep'), [X,Y,W,H]=COVE_SEA.deep, f=placeW(PLACES.cove)/COVE_SEA.paint[0]; if(im) M.push([im,0,0,im.naturalWidth,im.naturalHeight,X*f,Y*f,W*f,H*f]); }
  if(M.length) rainOver(cam,M);
}
/* the fountain's, as an entity just after the fountain's own piece (wherever its foot is set) */
const FOUNTAIN=[1533,1640,1715];                                  /* (its middle and foot, px of the 3072 painting) */
function fallsEnts(cam){
  if(G.area!=='town'||typeof FALLS==='undefined') return [];
  const P=typeof PROPS!=='undefined'&&PROPS[propKey('town')], W=placeW(PLACES.town), q=P?P.w/3072:1; let y=FOUNTAIN[2]*W/3072;
  if(P){ const L=P.list.filter(l=>l[4]<FOUNTAIN[0]*q&&l[4]+l[2]>FOUNTAIN[0]*q&&l[5]<FOUNTAIN[1]*q&&l[5]+l[3]>FOUNTAIN[1]*q); if(L.length) y=Math.max(...L.map(l=>l[6]))*W/P.w; }
  return [{y:y+0.01,f:()=>{ drawFalls(cam,'town'); basinReflect(cam); }}];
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
/* what stands by the water and shows in it (the user, Dec 22: the Flower Arch over the garden pool's steps), each flipped about its foot:
   garden px of its foot and how it's drawn there (at the place's own scale) */
const REFL_THINGS=()=>G.area==='garden'&&!G.indoors&&G.yard&&G.yard.arch&&typeof DECOR_SPOT!=='undefined'&&cropsReady()?[{x:DECOR_SPOT.arch[0],y:DECOR_SPOT.arch[1],draw:(c,x,y)=>drawCropArt(c,'decor arch',x,y)}]:[];
const reflThing=(c,o,cam)=>{ const x=o.x-cam.x, y=o.y-cam.y; c.save(); c.translate(x,y); c.scale(1,-1); c.translate(-x,-y); o.draw(c,x,y); c.restore(); };
function thingsReflect(w,cam,k){
  const L=REFL_THINGS(); if(!L.length) return;
  const W=b.canvas.width, H=b.canvas.height; if(REF.width!==W||REF.height!==H){ REF.width=W; REF.height=H; }
  const T=b.getTransform(), ice=season()==='winter';
  REFC.setTransform(1,0,0,1,0,0); REFC.clearRect(0,0,W,H); REFC.setTransform(T); L.forEach(o=>reflThing(REFC,o,cam));
  REFC.setTransform(1,0,0,1,0,0); REFC.globalCompositeOperation='source-atop';
  REFC.fillStyle=ice?'#d8ecf8':w.col; REFC.globalAlpha=ice?0.5:0.45; REFC.fillRect(0,0,W,H); REFC.globalAlpha=1; REFC.globalCompositeOperation='source-over';
  b.save(); b.translate(-cam.x,-cam.y); waterPath(b,w); b.restore(); b.save(); b.clip(); b.setTransform(1,0,0,1,0,0);
  const A0=Math.min(0.75,0.8*k)*(ice?0.45:1), t=G.t/1000, step=Math.max(2,Math.round(SC*2)), wave=ice?0:1;
  for(const o of L){ const at=T.transformPoint(new DOMPoint(o.x-cam.x,o.y-cam.y)), y0=Math.max(0,Math.round(at.y)), y1=Math.min(H,Math.round(at.y+320*T.a)), x0=Math.max(0,Math.round(at.x-160*T.a)), x1=Math.min(W,Math.round(at.x+160*T.a));      /* (room for all of it: the water's clip does the rest) */
    for(let y=y0;y<y1;y+=step){ const dx=wave*Math.sin(y*0.045+t*2.4)*1.6*SC*(0.5+(y-y0)/(y1-y0+1)); b.globalAlpha=A0; b.drawImage(REF,x0,y,x1-x0,step,x0+dx,y,x1-x0,step); } }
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
  /* standing behind something that shows in the water (the arch), it's in front of her in the water too: her reflection cut where it is */
  if(!wading){ const L=REFL_THINGS().filter(o=>o.y>fy-12); if(L.length){ REFC.setTransform(T); REFC.globalCompositeOperation='destination-out'; L.forEach(o=>reflThing(REFC,o,cam)); REFC.globalCompositeOperation='source-over'; } }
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
/* (its foam and the sand under it by season: tools/season_tint.py) */
const seaArt=src=>tintOf('beach',src.slice(0,-5))+'.webp', seaReady=()=>typeof SEA_ART==='undefined'||[SEA_ART.shore,...SEA_ART.foam].every(f=>{ const s=seaArt(f.img); return !!seaImg(s)||SEA_IMG[s]._n>=2; });
const SEA_OC=[document.createElement('canvas'),document.createElement('canvas')];
/* (R: the part of the screen the sea's in, [x,y,w,h] in the canvas's own px: only that is cleared, drawn and laid on, so with the
   sea in a corner of the view its layers cost a corner's worth) */
function seaLayer(i,R){ const c=SEA_OC[i], W=b.canvas.width, H=b.canvas.height; if(c.width!==W||c.height!==H){ c.width=W; c.height=H; c._sv=false; } R=R||[0,0,W,H];
  const g=c.getContext('2d'); if(c._sv) g.restore(); g.save(); c._sv=true;
  g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation='source-over'; g.globalAlpha=1; g.beginPath(); g.rect(R[0],R[1],R[2],R[3]); g.clip(); g.clearRect(R[0],R[1],R[2],R[3]); g.setTransform(b.getTransform()); return g; }
/* the canvas's own px that x0,y0..x1,y1 (in what b is drawing in now) cover, a px to spare, kept to the canvas */
function seaRect(x0,y0,x1,y1){ const t=b.getTransform(), W=b.canvas.width, H=b.canvas.height, X0=clamp(Math.floor(t.a*x0+t.e)-1,0,W), Y0=clamp(Math.floor(t.d*y0+t.f)-1,0,H);
  return [X0,Y0,clamp(Math.ceil(t.a*x1+t.e)+1,0,W)-X0,clamp(Math.ceil(t.d*y1+t.f)+1,0,H)-Y0]; }
/* the painted streaks with a little of the open water's own shape under them, put together once (they were two screens' worth each frame) */
let SEA_LIT=null;
function seaLit(streaks,deep){ if(SEA_LIT&&SEA_LIT.s===streaks&&SEA_LIT.d===deep) return SEA_LIT.cv;
  const cv=document.createElement('canvas'); cv.width=streaks.naturalWidth; cv.height=streaks.naturalHeight; const g=cv.getContext('2d');
  g.drawImage(streaks,0,0); g.globalAlpha=0.22; g.drawImage(deep,0,0,cv.width,cv.height); SEA_LIT={s:streaks,d:deep,cv}; return cv; }
function drawSea(cam,k){
  const t=G.t/1000, day=daylight(), night=typeof nightK==='function'&&nightK(tintAt(G.clock/60))>0.2;
  const A=typeof SEA_ART!=='undefined'?SEA_ART:null, P=curPlace(), f=placeW(P)/(A?A.paint[0]:1);   /* (painting px to the place's) */
  const pim=placeImg(G.area), deep=A&&seaImg(A.deep.img), streaks=A&&seaImg(A.deep.streaks);
  const vx0=cam.x, vy0=cam.y, vx1=cam.x+SCR_W/ZV, vy1=cam.y+VIEW_H/ZV;
  b.save(); b.translate(-cam.x,-cam.y);
  const D0=A&&A.deep, sy0=D0?Math.max(D0.y*f,vy0)|0:0, sy1=D0?Math.min((D0.y+D0.h)*f,vy1):0, sx0=D0?Math.max(D0.x*f,vx0):0, sx1=D0?Math.min((D0.x+D0.w)*f,vx1):0;
  const R=seaRect(sx0,sy0,sx1,sy1+2);
  if(A&&pim&&deep&&R[2]>0&&R[3]>0){
    const D=A.deep, dx=D.x*f, dy=D.y*f, dw=D.w*f, dh=D.h*f, sc=pim.naturalWidth/placeW(P);
    /* the water further out, rippling: the painting's rows nudged side to side, kept to the water */
    const g=seaLayer(0,R); g.imageSmoothingEnabled=true;         /* (b's transform, camera and all) */
    const y0=sy0, y1=sy1, x0=sx0, x1=sx1, step=2;
    for(let y=y0;y<y1;y+=step){ const o=(Math.sin(y*0.11+t*0.9)*0.6+Math.sin(y*0.037-t*0.55)*0.4)*SEA_RIPPLE*f*k;
      g.drawImage(pim,x0*sc,y*sc,(x1-x0)*sc,step*sc,x0+o,y,x1-x0,step); }
    g.globalCompositeOperation='destination-in'; g.drawImage(deep,dx,dy,dw,dh);
    b.save(); b.setTransform(1,0,0,1,0,0); b.drawImage(SEA_OC[0],R[0],R[1],R[2],R[3],R[0],R[1],R[2],R[3]); b.restore();
    /* crests of light running in to the shore, parallel to it, lighting the painted streaks */
    if(streaks){ const h=seaLayer(1,R);
      h.drawImage(seaLit(streaks,deep),dx,dy,dw,dh);
      h.globalCompositeOperation='destination-in';
      const ox=640, oy=420; h.translate(ox,oy); h.transform(SEA_DIR[0],SEA_DIR[1],SEA_N[0],SEA_N[1],0,0);
      const gr=h.createLinearGradient(0,-60,0,SEA_FAR);
      for(let i=0;i<3;i++){ const u=((t/SEA_SWELL_S+i/3)%1), d=SEA_FAR*(1-u), a=Math.sin(u*Math.PI);   /* (born far out, fading as it reaches the shore) */
        const p=(d+60)/(SEA_FAR+60), wdt=40/(SEA_FAR+60);
        [[p-wdt,0],[p,a],[p+wdt,0]].forEach(([q,al])=>{ if(q>0&&q<1) gr.addColorStop(q,'rgba(255,255,255,'+al+')'); }); }
      h.fillStyle=gr; h.fillRect(-1200,-60,2400,SEA_FAR+60);
      b.save(); b.setTransform(1,0,0,1,0,0); b.globalCompositeOperation='lighter'; b.globalAlpha=Math.min(1,0.5*k*(0.3+0.7*day));
      b.drawImage(SEA_OC[1],R[0],R[1],R[2],R[3],R[0],R[1],R[2],R[3]); b.restore(); }
  }
  /* the foam: the painting under it, then the foam itself washed up the sand and back */
  if(A){ const S=A.shore, sh=seaImg(seaArt(S.img));
    if(sh){ b.imageSmoothingEnabled=true; b.drawImage(sh,S.x*f,S.y*f,S.w*f,S.h*f);
      const w=0.5-0.5*Math.cos(t*TAU/SEA_SWASH_S), back=Math.sin(t*TAU/SEA_SWASH_S)<0;   /* (0 down, 1 furthest up; going back down?) */
      A.foam.forEach(F=>{ const im=seaImg(seaArt(F.img)); if(!im) return;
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
