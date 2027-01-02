"use strict";
"use strict";
/* ==================================================================
   SUNSHINE SONG · v6   ·   360x480 logical, 1080x1440 out
   ================================================================== */
/* Scenes are laid out for a 360x480 screen. On taller screens (phones) the canvas
   grows to SCREEN_H: the garden view takes the EXTRA height (VIEW_H) with the HUD
   and controls pinned to the bottom, and the other scenes are centred in it. */
const LW=360, LH=480, SC=3, HUD_Y=300;
const WORLD_W=720, WORLD_H=720;
let SCREEN_H=LH, EXTRA=0, VIEW_H=HUD_Y;
/* ---------- the wide screen (the user, Dec 16, 2026: for a TV; Settings > Screen) ----------
   SCREEN_MODE: portrait (as ever), landscape, or auto (wide when the window is). Wide (WIDE), the screen is SCR_W x 480: out
   on the map the view fills it, over a slim HUD (WIDE_HUD); every other scene keeps its 360-wide layout in a column in the
   middle (SX from the left: sceneX), with the map, or a soft blur of itself, at its sides (drawSides). DRAW_W is the width of
   what's being drawn now: SCR_W for the map, LW in the column. In portrait SCR_W and DRAW_W are just LW. Full-screen scenes (fullScene)
   draw the map first, then go into the column for their window (colOn). New map or whole-screen drawing: DRAW_W or SCR_W, never LW. */
const WIDE_HUD=26, WIDE_AT=1.2, WIDE_MIN=640, WIDE_MAX=1060;
let SCREEN_MODE=(()=>{ try{ const v=localStorage.getItem('kgs-screen'); return ['landscape','auto','portrait'].includes(v)?v:/[?&]player\b/.test(location.search)?'auto':'portrait'; }catch(e){ return 'portrait'; } })();
let WIDE=false, SCR_W=LW, DRAW_W=LW;
const sideX=()=>(SCR_W-LW)/2, sceneX=()=>fullScene()?0:sideX();
function setScreenMode(v){ SCREEN_MODE=v; try{ localStorage.setItem('kgs-screen',v); }catch(e){}
  try{ const o=screen.orientation, p=o&&o.lock&&o.lock(v==='landscape'?'landscape':v==='auto'?'any':'portrait'); if(p&&p.catch) p.catch(()=>{}); }catch(e){}     /* (a phone with the game installed turns with it, where it can) */
  fit(); if(typeof hdPrebake==='function'){ clearTimeout(gfxBakeT); gfxBakeT=setTimeout(hdPrebake,250); } }
/* from a full-screen scene's map into the column in the middle, for its window (until the next frame) */
function colOn(){ if(!WIDE||DRAW_W===LW) return; DRAW_W=LW; b.translate(sideX(),0); m.translate(sideX()*SC,0); }
/* a fill right across the screen, whichever scene's coordinates are on (y0 to y1) */
const acrossX=()=>DRAW_W<SCR_W?-sideX():0, fillAcross=(y0,y1)=>b.fillRect(acrossX(),y0,SCR_W,y1-y0);
/* the view dimmed behind a window, all the way across, from either */
function scrim(a,col){ b.globalAlpha=a; px(b,acrossX(),0,SCR_W,VIEW_H,col||'#0d1410'); b.globalAlpha=1; }
const MAX_VIEW_H=560;       /* the whole map height at the garden's zoom (720 x 0.8, less a margin) */
/* touch screens get on-screen buttons only, no keyboard hints */
const IS_TOUCH=matchMedia('(pointer: coarse)').matches||'ontouchstart' in window;

const cv=document.getElementById('c');
const m=cv.getContext('2d');
const buf=document.createElement('canvas');
let b=buf.getContext('2d');
/* ?fxtest (the effect tester, js/25-fxtest.js): its panel takes SIDE_W px down the right */
const FX_TEST=/[?&]fxtest\b/.test(location.search), SIDE_W=FX_TEST?380:0;
/* On touch screens the pad and the A/B buttons stay in a deck along the bottom of the
   screen in every scene but the rhythm game, where they would be in the way. The deck
   is the HUD's lower part (y 357..480 of its layout) wherever it is drawn. With a controller in
   her hands (padOn, 40-gamepad.js) it's gone everywhere, and the HUD's upper part sits at the
   very bottom (hudOff: how far down the HUD is drawn). */
const DECK_H=LH-357;
const deckGone=()=>typeof GP!=='undefined'&&GP.ui;
const hudOff=()=>WIDE?0:EXTRA+(deckGone()?DECK_H:0);
/* the wide screen's slim strip along the bottom: only with touch controls out, for its menu button (the user, Dec 22: on the TV the map
   has the whole screen, its messages floating over it: drawHUD) */
const wideStrip=()=>WIDE&&IS_TOUCH&&!deckGone();
const viewW=()=>Math.max(1,innerWidth-SIDE_W);
function layout(){
  const want=Math.round(LW*innerHeight/viewW()), wide=viewW()/innerHeight;
  WIDE=!FX_TEST&&(SCREEN_MODE==='landscape'||SCREEN_MODE==='auto'&&wide>=WIDE_AT);
  SCR_W=WIDE?2*Math.round(clamp(LH*wide,WIDE_MIN,WIDE_MAX)/2):LW; if(!WIDE||DRAW_W!==LW) DRAW_W=SCR_W;
  const h=WIDE?LH:clamp(want,LH,LH+420);
  /* (playing with a controller the pad and buttons are gone, and the view has their room too) */
  VIEW_H=WIDE?LH-(wideStrip()?WIDE_HUD:0):deckGone()?HUD_Y+h-LH+DECK_H:Math.min(HUD_Y+h-LH,MAX_VIEW_H);
  if(typeof PAD!=='undefined') placeControls(); if(typeof placeMenus==='function') placeMenus();          /* (05-input.js, 41-wide.js) */
  if(h===SCREEN_H&&cv.height===h*SC&&cv.width===SCR_W*SC) return;
  SCREEN_H=h; EXTRA=h-LH;
  cv.width=buf.width=SCR_W*SC; cv.height=buf.height=SCREEN_H*SC;   /* resets both contexts */
  m.imageSmoothingEnabled=false; b.imageSmoothingEnabled=false;
}
function fit(){ layout();
  const s=Math.min(viewW()/(SCR_W*SC),innerHeight/(SCREEN_H*SC));
  if(SIDE_W) document.getElementById('wrap').style.right=SIDE_W+'px';
  cv.style.width=(SCR_W*SC*s)+'px'; cv.style.height=(SCREEN_H*SC*s)+'px'; }
addEventListener('resize',fit);

const px=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
const clamp=(v,a,z)=>v<a?a:v>z?z:v;
fit();
/* (ctrlOn: the touch pad and buttons are out, in the deck or, wide, at the sides over everything) */
const ctrlOn=()=>IS_TOUCH&&!deckGone()&&G.scene!=='rhythm'&&G.scene!=='fishing'&&G.scene!=='yard'&&G.scene!=='fest'&&!(WIDE&&TAP_SCENES.includes(G.scene));
const TAP_SCENES=['sys','shop','calendar','map','battle'];             /* (wide, these fill the screen and all of them can be tapped: the buttons would be in the way) */
const deckShown=()=>!WIDE&&ctrlOn();
/* the garden scenes use the whole screen (their HUD holds the deck) */
const fullScene=()=>G.scene==='world'||G.scene==='sleep'||G.scene==='ask'||G.scene==='story'||G.scene==='cooking'||G.scene==='fishwall';
/* how far down a centred scene's 360x480 layout sits: in the middle of the screen, or
   on touch screens in the middle of the space above the deck (at the top if the space
   is short, when the deck covers the bottom of the layout) */
function sceneOff(){
  if(fullScene()) return 0;
  if(!deckShown()) return EXTRA/2;
  return Math.max(0,(EXTRA-DECK_H)/2);
}
/* centred scenes: their own top and bottom edges, reaching into the extra space
   (down to the deck when it shows) */
const BAND_TOP=()=>-sceneOff();
const BAND_BOT=()=>(deckShown()?SCREEN_H-DECK_H:SCREEN_H)-sceneOff();
/* Scenes draw shapes into buf and text straight onto the screen (m), both shifted to
   where the scene sits; blit copies buf onto the screen as is (it is already shifted). */
/* The map is drawn straight onto the screen: viewOn, at its start, has b be m itself (in buf's place and size) till the blit that
   would have laid it on (Dec 20: laying a whole screen of picture on another, twice a frame, was half of what a phone had to do).
   Words on the map must wait till after the blit, as they always have: T writes at m's own scale. */
const BUF_G=b;
function viewOn(){ if(b===m) return; const t=b.getTransform(); m.save(); m.setTransform(t); b=m; }
function viewOff(){ b=BUF_G; }
/* (a, z: only the rows between, screen px from the top, when that's all that was drawn) */
function blit(a,z){ if(b===m){ viewOff(); m.restore(); return; }
  m.save(); m.setTransform(1,0,0,1,0,0);
  if(a===undefined) m.drawImage(buf,0,0); else { const y=Math.max(0,Math.floor(a*SC)), h=Math.min(buf.height,Math.ceil(z*SC))-y; if(h>0) m.drawImage(buf,0,y,buf.width,h,0,y,buf.width,h); }
  m.restore(); }
function wipeBuf(){ b.save(); b.setTransform(1,0,0,1,0,0); b.clearRect(0,0,buf.width,buf.height); b.restore(); }
/* fill the whole screen, whatever the scene's shift */
function fillScreen(c,col,alpha){
  c.save(); c.setTransform(c===m?1:SC,0,0,c===m?1:SC,0,0); c.globalAlpha=alpha===undefined?1:alpha;
  c.fillStyle=col; c.fillRect(0,0,c===m?SCR_W*SC:SCR_W,c===m?SCREEN_H*SC:SCREEN_H); c.restore();
}
const rnd=(a,z)=>a+Math.random()*(z-a);
const ri=(a,z)=>Math.floor(rnd(a,z+1));
const FONT="Verdana, sans-serif";
/* Text size (Settings > Text size, localStorage kgs-text): small words are drawn bigger, the
   smaller the more (up to TEXT_SIZES' share at 14 and under), titles hardly at all (none from
   TEXT_TOP up), so the layouts keep their shape. T and TW both go through fontPx, so anything
   fitted with TW fits as drawn. */
const TEXT_SIZES={normal:0,large:0.4,larger:0.6}, TEXT_TOP=36;
let TEXT_SIZE=(()=>{ try{ const v=localStorage.getItem('kgs-text'); return TEXT_SIZES[v]!==undefined?v:'large'; }catch(e){ return 'large'; } })();
function setTextSize(v){ TEXT_SIZE=v; try{ localStorage.setItem('kgs-text',v); }catch(e){} }
const fontPx=s=>{ const up=TEXT_SIZES[TEXT_SIZE]||0; return s>=TEXT_TOP?s:Math.round(s*(1+up*Math.min(1,(TEXT_TOP-s)/(TEXT_TOP-14)))*2)/2; };
/* a controller's buttons in a string: one character each, drawn as a badge (padText, 40-gamepad.js) */
const PADCH={cross:'\uE010',circle:'\uE011',square:'\uE012',triangle:'\uE013',l1:'\uE014',r1:'\uE015',l2:'\uE016',r2:'\uE017',rs:'\uE018',opt:'\uE019',share:'\uE01A',ls:'\uE01B'}, PADCH_RE=/([\uE010-\uE01B])/, hasPadCh=t=>typeof t==='string'&&PADCH_RE.test(t);
function T(t,x,y,size,col,align,bold){
  m.font=(bold?'bold ':'')+fontPx(size)+'px '+FONT; m.fillStyle=col;
  if(hasPadCh(t)){ padText(t,x*SC,y*SC,fontPx(size),align); return; }
  m.textAlign=align||'left'; m.fillText(t,x*SC,y*SC);
}
/* words with dots after them that come and go ("Loading..."): the words stay put, the dots appear after them */
function TDots(word,n,x,y,size,col,bold){ T(word+'.'.repeat(n),x-TW(word+'...',size,bold)/2,y,size,col,'left',bold); }
function TW(t,size,bold){ m.font=(bold?'bold ':'')+fontPx(size)+'px '+FONT;
  return (hasPadCh(t)?padTextW(t,fontPx(size)):m.measureText(t).width)/SC; }
/* text that must fit in w: drawn a little smaller if it has to (down to min of its size), then
   cut short with "…" (fitText gives the size and words to draw) */
function fitText(t,w,size,bold,min){
  let s=size; const lo=size*(min||0.8);
  while(s>lo&&TW(t,s,bold)>w) s-=0.5;
  if(TW(t,s,bold)<=w) return [t,s];
  let u=t; while(u.length>1&&TW(u+"…",s,bold)>w) u=u.slice(0,-1);
  return [u.replace(/\s+$/,"")+"…",s];
}
function TSfit(t,x,y,w,size,col,align,bold,min){ const [u,s]=fitText(String(t),w,size,bold,min); TS(u,x,y,s,col,align,bold); }
/* Smooth scrolling (like the shop's tabs, tabScroll): a list keeps its whole-row place for keys
   and taps (its top), and is drawn at one that eases to it, glide(o,key,want,id): a new list
   (id) starts in place. clipTo/unclip keep the rows sliding in and out inside the list, on the
   windows (b, logical px) or on the words (m, device px). */
const GLIDE_MS=110;
function glide(o,key,want,id){
  const k='_g'+key, now=performance.now();
  if(o[k]==null||o[k+'id']!==id||!isFinite(o[k])){ o[k+'id']=id; o[k]=want; o[k+'t']=now; return want; }
  const dt=Math.min(60,now-(o[k+'t']||now)); o[k+'t']=now;
  o[k]+=(want-o[k])*(1-Math.exp(-dt/GLIDE_MS*2.2)); if(Math.abs(o[k]-want)<0.003) o[k]=want;
  return o[k];
}
function clipTo(c,x,y,w,h){ const s=c===m?SC:1; c.save(); c.beginPath(); c.rect(x*s,y*s,w*s,h*s); c.clip(); }
const unclip=c=>c.restore();

/* ---------------- atlases ---------------- */
const IMG_PT=new Image(), IMG_EN=new Image(), IMG_BATL=new Image(),
      IMG_POSE=new Image(), IMG_FL=new Image();
let assetsReady=0; const loadErr=[];
/* a picture that fails to load (a phone's network dropping just after an update) tries again, a
   little later each time, instead of leaving a black screen: fetchImg(src) for the places' paintings,
   walls and ways out, the house and the front layers (fetchImg) */
function fetchImg(src,im){
  im=im||new Image(); im._n=0;
  im.onerror=()=>{ if(im._n>=8){ if(im._gone) im._gone(); return; } const n=++im._n;
    setTimeout(()=>{ im.src=src+(src.includes('?')?'&':'?')+'retry='+n; },Math.min(8000,800*n)); };
  im.src=src; return im;
}
/* ---------- big sheets drawn from small pieces ----------
   A phone's browser keeps only so many MB of pictures on its graphics chip (about 96 in Chrome on Android), and many chips can't hold one over 4096 px a side at all.
   The village's props (36 MB, 4434 px tall), whoever's about (13 to 26 MB each) and its painting together were more than that, so whole sheets were sent over again
   every frame: 20 to 34 FPS there, 60 in the garden (the user, Dec 20 and 24). So a big sheet is cut into small canvases, a row of somebody's frames or one prop each,
   and only those drawn now count. cutSheet(im, groups): groups of frames ([x,y,w,h,...] in the sheet), a canvas each, made now, or on an iPhone (KEEP_BIG false: it
   allows a page less canvas) as each is first drawn. Nothing else needs to know: whatever draws a frame of that picture, with its usual numbers, gets the piece (drawImage,
   below), so hats, shadows and outlines still go by the sheet and place. Kept in memory rather than on the chip (willReadFrequently). */
const KEEP_BIG=!(/AppleWebKit/.test(navigator.userAgent)&&!/Chrome|Chromium|Edg/.test(navigator.userAgent));      /* (not on an iPhone or in Safari: they allow a page only so many MB of canvas) */
const NATIVE_DRAW=CanvasRenderingContext2D.prototype.drawImage, CUT_W=2048;
function cutSheet(im,groups,later){              /* (later: each made only as it's first drawn) */
  const at=new Map(), G_=groups.map(L=>({L,cv:null})); G_.forEach(g=>{ let x=0,y=0,h=0,W=0; g.at=g.L.map(f=>{ if(x&&x+f[2]>CUT_W){ y+=h+2; x=h=0; } const q=[x,y]; x+=f[2]+2; h=Math.max(h,f[3]); W=Math.max(W,x); return q; }); g.w=W; g.h=y+h; g.L.forEach((f,i)=>{ const k=f[0]*16384+f[1]; if(!at.has(k)) at.set(k,[g,i]); }); });
  const make=g=>{ const c=document.createElement('canvas'); c.width=g.w; c.height=g.h; const x=c.getContext('2d',{willReadFrequently:true}); if(!x) return null; g.L.forEach((f,i)=>NATIVE_DRAW.call(x,im,f[0],f[1],f[2],f[3],g.at[i][0],g.at[i][1],f[2],f[3])); return g.cv=c; };
  /* the piece a rectangle of the sheet is in, and how far it moved: by its corner, else by whichever frame holds it */
  im._cut=(sx,sy,sw,sh)=>{ let q=at.get(sx*16384+sy); if(!q){ if(im._last&&inFrame(im._last,sx,sy,sw,sh)) q=im._last; else for(const g of G_){ const i=g.L.findIndex(f=>sx>=f[0]&&sy>=f[1]&&sx+sw<=f[0]+f[2]&&sy+sh<=f[1]+f[3]); if(i>=0){ q=[g,i]; break; } } if(!q) return null; im._last=q; }
    const [g,i]=q, f=g.L[i]; if(sx+sw>f[0]+f[2]+0.5||sy+sh>f[1]+f[3]+0.5) return null; const c=g.cv||make(g); return c?[c,f[0]-g.at[i][0],f[1]-g.at[i][1]]:null; };
  im._free=()=>G_.forEach(g=>{ if(g.cv){ g.cv.width=g.cv.height=0; g.cv=null; } });      /* (let go with the sheet: an iPhone is slow to notice a canvas nobody wants) */
  if(KEEP_BIG&&!later) G_.forEach(make); }
const inFrame=([g,i],sx,sy,sw,sh)=>{ const f=g.L[i]; return sx>=f[0]&&sy>=f[1]&&sx+sw<=f[0]+f[2]&&sy+sh<=f[1]+f[3]; };
CanvasRenderingContext2D.prototype.drawImage=function(im,sx,sy,sw,sh,dx,dy,dw,dh){ if(dh!==undefined&&im._cut){ const q=im._cut(sx,sy,sw,sh); if(q) return NATIVE_DRAW.call(this,q[0],sx-q[1],sy-q[2],sw,sh,dx,dy,dw,dh); } return NATIVE_DRAW.apply(this,arguments); };
/* every row of frames in a sheet's data ({f:[...]} or {r:[...]} anywhere in it; own: only those of a party frame's fifth number) */
function framesIn(o,own,out=[]){ if(!o||typeof o!=='object') return out; if(Array.isArray(o)) return out; for(const k in o){ const v=o[k]; if(k==='f'&&Array.isArray(v)&&Array.isArray(v[0])){ const L=v.filter(f=>(f[4]||undefined)===own); if(L.length) out.push(L); } else if(k==='r'&&Array.isArray(v)&&typeof v[0]==='number'){ if((v[4]||undefined)===own) out.push([v]); } else framesIn(v,own,out); } return out; }
const CUT_OVER=20e6;                 /* (bytes unpacked: a sheet smaller than that is left whole, unless it's too tall) */
const bigSheet=im=>im.naturalWidth*im.naturalHeight*4>CUT_OVER||Math.max(im.naturalWidth,im.naturalHeight)>4096;
const IMG_FROG=new Image(), IMG_FLBIG=new Image();
/* (the garden's painting and walls were loaded here until Dec 17, 2026: it's a place like the others now,
   PLACES.garden in 17-places.js) */
[[IMG_PT,ASSET_PT],[IMG_EN,ASSET_EN],[IMG_BATL,ASSET_BATL],
 [IMG_POSE,ASSET_POSE],[IMG_FL,ASSET_FL],[IMG_FROG,ASSET_FROG],
 [IMG_FLBIG,ASSET_FLBIG]].forEach(([im,src])=>{
  const own=im.onload;                    /* keep a handler set above (the collision mask's) */
  im.onload=()=>{ if(own) own(); assetsReady++; };
  im._gone=()=>loadErr.push(src); fetchImg(src,im);          /* (tried again when the network drops it: one lost picture used to stop the game here. Dec 24) */
});
const BROW={}; BATL_META.rows.forEach((r,i)=>BROW[r.name]=i);
const BRN=BATL_META.rows.map(r=>r.n);
const BTC=ASSET_META.bt, ENC=ASSET_META.en;
/* Draw an atlas cell at its native device resolution, anchored bottom-centre
   on a logical coordinate. zoom 1 = one source pixel per screen pixel. */
function drawDev(c,img,sx,sy,sw,sh,cxL,footL,zoom,padBottom,flip,slim){              /* (slim: how wide, 1 as drawn) */
  const z=zoom||1, zx=z*(slim||1);
  c.save(); c.scale(zx/SC,z/SC);
  if(flip) c.scale(-1,1);
  const dx=(flip? -cxL*SC/zx-sw/2 : cxL*SC/zx-sw/2);
  const dy=footL*SC/z-sh+(padBottom||0);
  c.drawImage(img,sx,sy,sw,sh,Math.round(dx),Math.round(dy),sw,sh);
  c.restore();
}
/* --- directional idle / walk animation set --- */
const IMG_ANIM=new Image(); let animReady=false;
IMG_ANIM.onload=()=>{animReady=true;assetsReady++;};
IMG_ANIM._gone=()=>{loadErr.push('anim');};
fetchImg(ASSET_ANIM,IMG_ANIM);
const AM=ANIM_META;
/* Her sheets (tools/build_kaitlyn.py, js/data/kaitlyn.js): a row per direction, all eight
   (none mirrored), idle and walk in one sheet (ANIM_META) and running in another (RUN_META).
   Every walk row is one stride, both feet (23 frames), starting with her feet apart (walkT
   resets on stop): WALK_CYCLE of 700ms puts a relaxed step every 350ms, so the feet keep pace
   with the ground. Idle rows (28 frames) play at IDLE_FRAME_MS a frame. */
/* The garden is drawn at WORLD_ZOOM (zoomed out) while Kaitlyn keeps her own size,
   so she covers 1/WORLD_ZOOM more ground per step: her feet still keep pace. */
const WORLD_ZOOM=0.8;
/* The map's zoom (the user, Dec 16): 1 is the usual view, up to ZOOM_MAX closer, and out until the map just fills the
   screen (zoomLow; never past ZOOM_MIN). Set in Settings > Map zoom, by a
   controller's right stick (pressed in: back to 1), + - and 0, the mouse's wheel or two fingers; kept on this device
   (kgs-zoom). MAP_ZOOM is what's wanted, zoomCur eases to it, and viewZ is what the place in view is drawn at (its own
   limits: zoomFit), set with the camera. ZV: view px a place px. Only the drawing uses these: her size and pace keep
   to WORLD_ZOOM. */
const ZOOM_MIN=0.6, ZOOM_MAX=2;
/* (outdoors and indoors each keep their own: kgs-zoom out of doors, kgs-zoom-in in the house and the rooms; going from
   one to the other picks up where that one was left: the user, Dec 17) */
const zoomKey=w=>w==='in'?'kgs-zoom-in':'kgs-zoom', zoomRead=w=>{ try{ const v=+localStorage.getItem(zoomKey(w)); return v>=ZOOM_MIN&&v<=3?v:1; }catch(e){ return 1; } };
const ZOOM_AT={out:zoomRead('out'),in:zoomRead('in')};
let MAP_ZOOM=ZOOM_AT.out, zoomCur=MAP_ZOOM, zoomT=0, zoomSave=0, viewZ=1, ZV=WORLD_ZOOM, zoomWhere=null;
const zoomWhereNow=()=>typeof G!=='undefined'&&G&&(G.area==='garden'&&G.indoors||typeof PLACES!=='undefined'&&PLACES[G.area]&&PLACES[G.area].room)?'in':'out';
const inHouse=()=>G.area==='garden'&&G.indoors;
/* (out of doors the map always fills the view both ways, even if that takes a little more than 1 on a tall screen; a room, or the
   house, may be seen whole, its dark surround carried on above and below) */
function zoomLow(){ if(inHouse()) return 1; const [W,H]=areaSize(), w=SCR_W/WORLD_ZOOM/W, h=VIEW_H/WORLD_ZOOM/H, fill=Math.max(w,h), room=PLACES[G.area]&&PLACES[G.area].room;
  return Math.max(ZOOM_MIN,room?Math.min(1,fill):fill); }
/* on a wide screen the house and the rooms start closer, as the maps outside do (the user, Dec 16): what 1 means there */
const zoomBase=()=>!WIDE?1:inHouse()?1.6:PLACES[G.area]&&PLACES[G.area].room?1.45:1, zoomView=z=>zoomFit(z*zoomBase());
const zoomMax=()=>WIDE||typeof opIs==='function'&&opIs('park')?3:ZOOM_MAX;                   /* (wide, the maps start closer, so there's further to go) */
const zoomFit=z=>{ const lo=zoomLow(); return clamp(z,lo,Math.max(lo,zoomMax())); };
function setZoom(z){ MAP_ZOOM=clamp(z,ZOOM_MIN,zoomMax()); const w=zoomWhere||zoomWhereNow(); ZOOM_AT[w]=MAP_ZOOM;
  clearTimeout(zoomSave); zoomSave=setTimeout(()=>{ try{ localStorage.setItem(zoomKey(w),String(Math.round(ZOOM_AT[w]*1000)/1000)); }catch(e){} },400); }
/* closer or further by a factor, from what's on screen (so a place's own limit doesn't have to be wound back) */
const zoomBy=f=>setZoom(zoomFit(zoomView(MAP_ZOOM)*f)/zoomBase());
function zoomTick(now){ const w=zoomWhereNow(); if(w!==zoomWhere){ zoomWhere=w; MAP_ZOOM=zoomCur=ZOOM_AT[w]; }      /* (indoors or out: that one's own zoom, at once) */
  const dt=clamp(now-(zoomT||now),0,60); zoomT=now; zoomCur+=(MAP_ZOOM-zoomCur)*(1-Math.exp(-dt/70)); if(Math.abs(MAP_ZOOM-zoomCur)<0.002) zoomCur=MAP_ZOOM; }
const WALK_CYCLE=700, IDLE_FRAME_MS=100, WALK_SPEED=0.072/WORLD_ZOOM;   // world px per ms
/* game dir 0 N,1 NE,2 E,3 SE,4 S,5 SW,6 W,7 NW  ->  one of five facings + horizontal flip,
   for what's still drawn mirrored (the flute in her hand, SW, W and NW mirroring SE, E, NE) */
const DIRMAP=[['up',0],['northeast',0],['east',0],['southeast',0],
              ['down',0],['southeast',1],['east',1],['northeast',1]];
const ROWOF={};
AM.rows.forEach((r,i)=>{ ROWOF[r.anim+'_'+r.dir]=i; });
const ROWN=AM.rows.map(r=>r.n);
/* --- running (B): its own sheet (RUN_META), a row per direction.
   Each row is two strides, four footfalls (28 frames); RUN_CYCLE is in the same step time
   as walking (walkT runs twice as fast while she runs), so a stride takes about 0.7 s and
   her feet keep pace at double speed. Until it loads she walks. --- */
/* --- her Red Flannel (tools/build_red.py): the same sheets recolored, loaded at start-up and
   used while it's her clothes (EQUIP redflannel): kaitImg swaps one in once it has loaded.
   Her frames from party.webp are packed in a sheet of their own (RED_PARTY: where each went). --- */
const RED_IMG={};
[['anim','kaitlyn_walk_red.webp'],['run','kaitlyn_run_red.webp'],['batl','battle_red.webp'],['pose','pose_red.webp'],
 ['pt','portrait_red.png'],['party','kaitlyn_party_red.webp'],['swimin','kaitlyn_swim_in_red.webp'],['swimout','kaitlyn_swim_out_red.webp']]
  .forEach(([k,f])=>{ RED_IMG[k]=new Image(); });       /* (not fetched any more, Dec 19: nothing wears them (lookNow, 30-home.js), and they were 4 MB of every start) */
const kaitRed=()=>typeof lookNow==='function'?lookNow()==='red':!!(G.equip&&G.equip.kaitlyn&&G.equip.kaitlyn.clothes==='redflannel');   /* (her look: the wardrobe, 30-home.js) */
const redOk=k=>RED_IMG[k]&&RED_IMG[k].complete&&RED_IMG[k].naturalWidth>0;
/* (and in her outfit from the boutique: recoloured, 36-style.js) */
const kaitImg=(im,k)=>{ const base=kaitRed()&&redOk(k)?RED_IMG[k]:im; return typeof styledImg==='function'?styledImg(k,base):base; };
const IMG_RUN=new Image(); let runReady=false;
IMG_RUN.onload=()=>{runReady=true;};
fetchImg(RUN_META.img,IMG_RUN);          /* (fetchImg: tried again if the network drops it, as the places' are. Dec 22) */
const RUN_CYCLE=2800, RUN_ROW={}; RUN_META.rows.forEach((r,i)=>{ RUN_ROW[r.dir]=i; });

/* --- footstep / breathing loops that ride along with the animation --- */
const SFX={}, SFX_LOOP_VOL=0.22; let sfxKey=null, sfxAnim=null, sfxOn=false;
function initSfx(){
  if(sfxOn) return; sfxOn=true;
  for(const k in ASSET_SFX){
    if(k.startsWith('idle_')) continue;              /* her standing breaths: no longer played */
    try{ const a=new Audio(ASSET_SFX[k]); a.loop=true; a.volume=SFX_LOOP_VOL*volK('steps'); a.preload='auto'; SFX[k]=a; }
    catch(e){}
  }
}
function setSfx(key){
  if(key===sfxKey) return;
  const prev=SFX[sfxKey]; if(prev){ try{prev.pause();}catch(e){} }
  sfxKey=key;
  const a=SFX[key];
  if(a){ try{ a.currentTime=0; const p=a.play(); if(p&&p.catch) p.catch(()=>{}); }catch(e){} }
}
const ONESHOT={};
function playOne(key,vol){ sndN++;
  if(!ASSET_SFX[key]) return;
  if(typeof sfxGate==='function'){ const m=sfxGate(key); if(!m) return; vol=(vol===undefined?0.5:vol)*m; }   /* (a move's usual sounds: usualVol) */
  try{
    let a=ONESHOT[key];
    if(!a){ a=new Audio(ASSET_SFX[key]); ONESHOT[key]=a; }
    a.volume=Math.min(1,(vol===undefined?0.5:vol)*volK(sndCat(key))); a.currentTime=0;
    const p=a.play(); if(p&&p.catch) p.catch(()=>{});
  }catch(e){}
}
function stopOne(key){ const a=ONESHOT[key]; if(a){ try{a.pause();}catch(e){} } }
function stopSfx(){ const a=SFX[sfxKey]; if(a){ try{a.pause();}catch(e){} } sfxKey=null; sfxAnim=null; }
function dirFromVec(dx,dy){
  const a=Math.atan2(dy,dx);
  return ((Math.round(a/(Math.PI/4))+2)%8+8)%8;
}
/* Kaitlyn's flutes (her weapons, see EQUIP): what they add to her stats when equipped, and
   their colours for the rhythm game's hit line */
const FLUTE_INFO={
  recorder:{name:"Wooden Recorder", stats:{},           body:'#c98a4a',hi:'#f2c68e',dark:'#8a5a28'},
  silver  :{name:"Silver Flute",    stats:{int:3,mp:4},  body:'#c6ced6',hi:'#ffffff',dark:'#79848c'},
  dizi    :{name:"Mystic Dizi",     stats:{int:7,mp:10}, body:'#dfe4ea',hi:'#fff6cf',dark:'#8a7a3a'},
  fife    :{name:"Bamboo Fife",     stats:{int:2,agi:2}, body:'#d6c27a',hi:'#f6e8b0',dark:'#86703a'},
  muramatsu:{name:"Muramatsu",      stats:{int:25,str:25,mp:25,luk:6}, body:'#e8c66a',hi:'#fff2c0',dark:'#8a6a20'},
};
/* better flutes rank higher: buying one that beats what she holds puts it in her hands */
const FLUTE_RANK=['recorder','fife','silver','dizi','muramatsu'];
const fluteOwned=id=>id==='recorder'||!!G.gear[id];
function drawFluteIcon(c,cx,cy,zoom){
  if(assetsReady<5) return;
  const fi=Math.max(0,FLUTE_META.order.indexOf(G.flute||'recorder')), z=zoom||1;
  c.save(); c.scale(z/SC,z/SC);
  c.drawImage(IMG_FL,fi*FLUTE_META.cw,0,FLUTE_META.cw,FLUTE_META.ch,
    Math.round(cx*SC/z-FLUTE_META.cw/2),Math.round(cy*SC/z-FLUTE_META.ch/2),
    FLUTE_META.cw,FLUTE_META.ch);
  c.restore();
}
/* flute held in hand: x offset, y above the feet, tilt — per source facing */
const FLUTE_HOLD=[[9,-30,-0.20],[9,-31,-0.24],[6,-30,-0.14],[-7,-30,0.14],[-9,-29,0.19]];
const FLUTE_ORDER=FLUTE_META.order;
function drawFluteInHand(c,cx,footY,dir){
  if(assetsReady<5) return;
  const [dname,flip]=DIRMAP[dir&7];
  const di=AM.dirs.indexOf(dname);
  let [ox,oy,ang]=FLUTE_HOLD[di<0?4:di];
  if(flip){ ox=-ox; ang=-ang; }
  const fi=Math.max(0,FLUTE_ORDER.indexOf(G.flute||'recorder'));
  c.save();
  c.translate(cx+ox,footY+oy); c.rotate(ang); c.scale(1/SC,1/SC);
  c.drawImage(IMG_FL,fi*FLUTE_META.cw,0,FLUTE_META.cw,FLUTE_META.ch,
    Math.round(-FLUTE_META.cw/2),Math.round(-FLUTE_META.ch/2),FLUTE_META.cw,FLUTE_META.ch);
  c.restore();
}
/* which sheet cell she shows: shared by her sprite and her cast shadow. Running is her
   moving while G.player.running (set as she moves, in walk()). */
/* her bikini (tools/build_outfits.py: BIKINI_META, laid out like ANIM_META), worn while she
   swims (G.suit, in the garden only); and her changing into it and out of it (SWIM_IN_META,
   SWIM_OUT_META: one sheet each, per frames to a row). Loaded at start-up. */
const IMG_BIKINI=fetchImg('assets/sprites/kaitlyn_bikini.webp');
const BIKINI_ROW={}; BIKINI_META.rows.forEach((r,i)=>{ BIKINI_ROW[r.anim+'_'+r.dir]=i; });
const BIKINI_IDLE_FRAME_MS=100, BIKINI_WALK_FRAME_MS=1400/24;   /* (the old red sheets' walk rows were 24 frames, four steps) */
/* since Dec 14 her bikini's in the user's lime key colour (painted in the game: 36-style.js): a walk row
   is one stride, as her everyday one (WALK_CYCLE), and she has a run (BIKINI_RUN_META: two strides, RUN_CYCLE) */
const BIKINI_LIME=!!BIKINI_META.lime;
const IMG_BIKINI_RUN=new Image();               /* (loaded the first time she runs in it: she only wears it in the pool for now, where running is swimming) */
const SWIM_IMG={};
[['in',SWIM_IN_META],['out',SWIM_OUT_META]].forEach(([k,M])=>{ if(M){ const im=fetchImg(M.img); SWIM_IMG[k]={img:im,M}; } });
const imgOk=im=>im.complete&&im.naturalWidth>0;
/* swimming (BIKINI_SWIM_META: a row for each of the eight directions, in dir order): her running
   in the pool. Each frame's middle of her is at mid of its cell, drawn on the waterline; a
   SWIM_CYCLE of walkT is the whole stroke, both arms. Her back half is under the water: the
   frame is cut across the way she faces, SWIM_SINK cell px ahead of her middle (softly, over
   SWIM_SOFT); behind that she's drawn like her legs under the water as she wades (tinted
   UW_TINT, UW_A faint, fading towards her feet), and her feet come up out of it as she kicks
   (past SWIM_FEET behind her middle, softly over SWIM_FEET_SOFT) */
const IMG_BIKINI_SWIM=new Image();
if(typeof BIKINI_SWIM_META!=='undefined'&&BIKINI_SWIM_META) fetchImg(BIKINI_SWIM_META.img,IMG_BIKINI_SWIM);
const SWIM_CYCLE=1500, SWIM_SINK=-12, SWIM_SOFT=14, SWIM_FEET=70, SWIM_FEET_SOFT=12;
let SWIM_CV=null;
const swimStroke=()=>!!G.suit&&G.swim&&G.player.moving&&(G.player.running||typeof seaDeep==='function'&&seaDeep())&&imgOk(IMG_BIKINI_SWIM);   /* (out at sea she swims whenever she moves: 37-beach.js) */
function drawKaitlynSwim(c,cx,waterY,dir,frameT){
  const M=BIKINI_SWIM_META, d=dir&7, row=d, n=M.rows[row].n, i=Math.floor(frameT/(SWIM_CYCLE/n))%n;
  if(!SWIM_CV) SWIM_CV=[0,1].map(()=>{ const cv=document.createElement('canvas'); cv.width=M.cw; cv.height=M.ch; return cv; });
  const [A,U]=SWIM_CV, a=A.getContext('2d'), u=U.getContext('2d'), W=M.cw, H=M.ch;
  const fx=Math.sin(d*Math.PI/4), fy=-Math.cos(d*Math.PI/4), at=k=>[W/2+fx*k,M.mid+fy*k];
  for(const g of [a,u]){ g.globalCompositeOperation='source-over'; g.globalAlpha=1; g.clearRect(0,0,W,H);
    g.drawImage(kaitImg(IMG_BIKINI_SWIM,'bikiniswim'),i*W,row*H,W,H,0,0,W,H); }
  /* along her, from just ahead of the cut (0) back to just past where her feet come out (1) */
  const k0=SWIM_SINK+SWIM_SOFT/2, k1=-SWIM_FEET-SWIM_FEET_SOFT/2, L=k0-k1, s1=SWIM_SOFT/L, s2=1-SWIM_FEET_SOFT/L;
  let gr=a.createLinearGradient(...at(k0),...at(k1));                         /* above: her front, and her feet */
  gr.addColorStop(0,'#000'); gr.addColorStop(s1,'rgba(0,0,0,0)'); gr.addColorStop(s2,'rgba(0,0,0,0)'); gr.addColorStop(1,'#000');
  a.globalCompositeOperation='destination-in'; a.fillStyle=gr; a.fillRect(0,0,W,H);
  u.globalCompositeOperation='source-atop'; u.fillStyle=UW_TINT; u.fillRect(0,0,W,H);   /* under: the rest, tinted */
  gr=u.createLinearGradient(...at(k0),...at(k1));
  gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(s1,'rgba(0,0,0,'+UW_A+')');
  gr.addColorStop(s2,'rgba(0,0,0,'+UW_A*0.4+')'); gr.addColorStop(1,'rgba(0,0,0,0)');
  u.globalCompositeOperation='destination-in'; u.fillStyle=gr; u.fillRect(0,0,W,H);
  drawDev(c,U,0,0,W,H,cx,waterY,1,H-M.mid,false);
  drawDev(c,A,0,0,W,H,cx,waterY,1,H-M.mid,false);
}
const suited=()=>!!G.suit&&(G.area==='garden'||G.area==='beach'||G.area==='boutique')&&!G.indoors&&imgOk(IMG_BIKINI);   /* (the beach too: 37-beach.js) */
/* one frame of her changing (way 'in' or 'out', k from 0 to 1); with no changing-back sheet
   yet, the changing-in one plays backwards */
/* one frame (i) of her changing sheet way ('in' or 'out'): her pose out of a changing spot (35-boutique.js) */
function drawChangeFrame(c,way,i,cx,footY){
  const S=SWIM_IMG[way]||SWIM_IMG.in; if(!S||!imgOk(S.img)) return false;
  if(typeof styleMade==='function'&&!styleMade(S===SWIM_IMG.in?'swimin':'swimout')) return false;
  const M=S.M; i=Math.max(0,Math.min(M.n-1,i));
  drawDev(c,kaitImg(S.img,S===SWIM_IMG.in?'swimin':'swimout'),(i%M.per)*M.cw,Math.floor(i/M.per)*M.ch,M.cw,M.ch,cx,footY,1,M.ch-M.foot,false);
  return true;
}
function drawSwimChange(c,way,k,cx,footY){
  const S=SWIM_IMG[way]||SWIM_IMG.in; if(!S||!imgOk(S.img)) return false;
  if(typeof styleMade==='function'&&!styleMade(S===SWIM_IMG.in?'swimin':'swimout')) return false;   /* (till it's painted in her outfit: her as she is) */
  if(typeof nbWorn==='function'&&nbWorn()||dcWorn()) return false;          /* (these sheets are her everyday clothes coming off and going on: in her Nightbloom outfit she just stands there meanwhile) */
  const M=S.M, back=way==='out'&&!SWIM_IMG.out;
  let i=Math.min(M.n-1,Math.floor(k*M.n)); if(back) i=M.n-1-i;
  drawDev(c,kaitImg(S.img,S===SWIM_IMG.in?'swimin':'swimout'),(i%M.per)*M.cw,Math.floor(i/M.per)*M.ch,M.cw,M.ch,cx,footY,1,M.ch-M.foot,false);
  return true;
}
/* with her duffel bag, arriving in the opening (tools/build_duffel.py: DUFFEL_META, laid out like
   ANIM_META; walking only, no running). ?duffel in the address shows it now, until the opening is
   made; loaded only then */
const DUFFEL_TEST=/[?&]duffel\b/.test(location.search);
const IMG_DUFFEL=new Image(), DUFFEL_ROW={};
if(typeof DUFFEL_META!=='undefined'){ DUFFEL_META.rows.forEach((r,i)=>{ DUFFEL_ROW[r.anim+'_'+r.dir]=i; }); if(DUFFEL_TEST) duffelImg(); }
function duffelImg(){ if(!IMG_DUFFEL.src) fetchImg(DUFFEL_META.img,IMG_DUFFEL); return IMG_DUFFEL; }
/* (the opening waits for it: areaReady, 13-main.js; the user, Dec 24: she arrived without her bag) */
const duffelIn=()=>!(DUFFEL_TEST||opDuffel())||imgOk(duffelImg())||IMG_DUFFEL._n>=8;
const duffelOn=()=>(DUFFEL_TEST||opDuffel())&&imgOk(IMG_DUFFEL);
function kaitlynFrame(dir,frameT,moving){
  if(KACT){ const A=kaitActFrame(); if(A) return A; }            /* (kneeling, planting, the wind: 66-kait-moves.js) */
  const [dname,flip]=DIRMAP[dir&7];
  if(duffelOn()){ const M=DUFFEL_META, row=DUFFEL_ROW[(moving?'walk':'idle')+'_'+M.dirs[dir&7]], n=M.rows[row].n;
    const i=Math.floor(frameT/(moving?WALK_CYCLE/n:IDLE_FRAME_MS))%n;
    return {img:IMG_DUFFEL, sx:i*M.cw, sy:row*M.ch, cw:M.cw, ch:M.ch, foot:M.foot, flip:false}; }
  if(suited()){ const M=BIKINI_META, eight=M.dirs.length>=8;   /* (all eight directions: her bikini isn't the same both sides) */
    if(moving&&G.player.running&&typeof BIKINI_RUN_META!=='undefined'&&BIKINI_RUN_META&&(IMG_BIKINI_RUN.src||(IMG_BIKINI_RUN.src=BIKINI_RUN_META.img),imgOk(IMG_BIKINI_RUN))
      &&(typeof styleMade!=='function'||styleMade('bikinirun'))){            /* (never its plain lime: her walk till it's painted) */
      const R=BIKINI_RUN_META, row=dir&7, n=R.rows[row].n, i=Math.floor(frameT/(RUN_CYCLE/n))%n;
      return {img:kaitImg(IMG_BIKINI_RUN,'bikinirun'), sx:i*R.cw, sy:row*R.ch, cw:R.cw, ch:R.ch, foot:R.foot, flip:false}; }
    const row=BIKINI_ROW[(moving?'walk':'idle')+'_'+(eight?M.dirs[dir&7]:dname)], n=M.rows[row].n;
    const i=Math.floor(frameT/(moving?(BIKINI_LIME?WALK_CYCLE/n:BIKINI_WALK_FRAME_MS):BIKINI_IDLE_FRAME_MS))%n;
    return {img:kaitImg(IMG_BIKINI,'bikini'), sx:i*M.cw, sy:row*M.ch, cw:M.cw, ch:M.ch, foot:M.foot, flip:eight?false:flip}; }
  if(typeof nbFrame==='function'){ const f=nbFrame(dir,frameT,moving); if(f) return f; }      /* (in her Nightbloom outfit: 73-nightbloom.js) */
  if(moving&&G.player.running&&runReady){
    const M=RUN_META, row=RUN_ROW[M.dirs[dir&7]], n=M.rows[row].n, i=Math.floor(frameT/(RUN_CYCLE/n))%n;
    return {img:kaitImg(IMG_RUN,'run'), sx:i*M.cw, sy:row*M.ch, cw:M.cw, ch:M.ch, foot:M.foot, flip:false};
  }
  const row=ROWOF[(moving?'walk':'idle')+'_'+AM.dirs[dir&7]];
  const n=ROWN[row]||1;
  const per=moving?WALK_CYCLE/n:IDLE_FRAME_MS;
  const i=Math.floor(frameT/per)%n;
  return {img:kaitImg(IMG_ANIM,'anim'), sx:i*AM.cw, sy:row*AM.ch, cw:AM.cw, ch:AM.ch, foot:AM.foot, flip:false};
}
function drawKaitlyn(c,cx,footY,dir,frameT,swim,moving){
  if(!animReady) return;
  const f=kaitlynFrame(dir,frameT,moving);
  // cell row f.foot is her ground point; the rows below leave room for the back boot
  const [lx,lk,ls]=f.lv||NO_LEVEL;
  drawDev(c,f.img,f.sx,f.sy,f.cw,f.ch,cx+lx/SC,footY,lk,f.ch-f.foot,f.flip,ls);
}
/* an outfit's sheet that came as a pack of its own: each row moved and sized a little, so she doesn't jump as she turns (f.lv: [sheet px
   across, size, and how much slimmer if at all]; KAIT_LEVEL, js/data/level.js, tools/level_rows.py) */
const NO_LEVEL=[0,1], kaitLevel=(k,row)=>typeof KAIT_LEVEL!=='undefined'&&KAIT_LEVEL[k]&&KAIT_LEVEL[k][row]||NO_LEVEL;
/* pose 0 = battle stance, pose 1 = defeated */
function drawPose(c,i,cx,footY){
  if(assetsReady<5) return;
  drawDev(c,kaitImg(IMG_POSE,'pose'),i*POSE_META.cw,0,POSE_META.cw,POSE_META.ch,cx,footY,2,3);
}
/* (each frame is packed trimmed: [x,y,w,h] in the sheet, and ox,oy, its top left from the
   bottom centre of a cw x ch cell, which stands on footY 3 px up, as drawDev places one) */
function drawBattleRow(c,name,idx,cx,footY,zoom){
  if(assetsReady<3) return;
  const B2=batlRow(name); if(!B2) return; const R=B2.R;
  const F=R.f[clamp(idx,0,R.n-1)], hd=B2.hd||1, z=(zoom?(B2.bikini||B2.nb?zoom*(BATL_META.grow||1):zoom):2)/hd;    /* (a field song's flute: her bikini's rows weren't enlarged as the old ones were) */
  if(typeof herRows==='function') herRows(B2.img,R);
  c.save(); c.scale(z/SC,z/SC);
  c.drawImage(B2.img,F[0],F[1],F[2],F[3],Math.round(cx*SC/z+F[4]),Math.round(footY*SC/z+3*hd+F[5]),F[2],F[3]);
  c.restore();
}
/* her battle rows in her bikini (tools/build_battle_bikini.py, BATL_BIKINI_META: stance, flute, victory, kick,
   karate, moon) while she wears it, once they're painted in her look (36-style.js: never their lime); else
   battle.png's. batlRow: {R: the row, img, bikini}; batlN: its frame count */
const batlBikini=()=>!!G.suit&&typeof BATL_BIKINI_META!=='undefined'&&typeof styleMade==='function'&&styleMade('batlbikini');
/* (in an outfit with fight rows of its own, not battle.png's nor her bikini's: Nightbloom, her sundress or her winter coat) */
const fightFit=()=>typeof nbBatl==='function'&&nbBatl()?'nb':typeof sdBatl==='function'&&sdBatl()?'sd':typeof cbBatl==='function'&&cbBatl()?'cb':null, ownFight=()=>!!fightFit();
function batlRow(name){
  if(batlBikini()){ const R=BATL_BIKINI_META.rows.find(r=>r.name===name); if(R) return {R,img:kaitImg(IMG_BATL_BIKINI,'batlbikini'),bikini:true}; }
  if(typeof nbBatlRow==='function'){ const r=nbBatlRow(name); if(r) return r; }               /* (her Nightbloom rows: 73-nightbloom.js) */
  const R=BATL_META.rows[BROW[name]]; return R?{R,img:kaitImg(IMG_BATL,'batl'),bikini:false}:null;
}
const batlN=name=>{ const r=batlRow(name); return r?r.R.n:0; };
/* her flute row ms into a song: drawn out once and played to the end, then just the playing goes round (in her bikini
   the row starts with her getting the flute out, frames 0 to 7; FLUTE_LOOP: the frames whose end runs smoothly
   into their start, a little slower). per: ms a frame */
const FLUTE_LOOP=[19,24], FLUTE_LOOP_SLOW=1.35, FLUTE_PLAIN=12;     /* (her everyday row: its last two frames raised the flute level and it dropped again as it began anew; without them it sways round smoothly, in the same time: the user, Dec 23) */
function fluteFrame(ms,per){
  const r=batlRow('flute'), n=r?r.R.n:1, i=Math.floor(Math.max(0,ms)/per), L=r&&(r.bikini?FLUTE_LOOP:r.loop); if(!L){ const m=Math.min(n,FLUTE_PLAIN); return Math.floor(Math.max(0,ms)/(per*n/m))%m; }
  return i<n?i:L[0]+Math.floor((ms-n*per)/(per*FLUTE_LOOP_SLOW))%(L[1]-L[0]+1);
}
/* a pest from enemies.webp (made at its battle size), standing on cx,footY; s scales it
   (1 in battle, smaller on the garden map) */
/* pose (for a pest with animations, ENEMY_ANIM): {kind:'stance'|'walk'|'attack', t: ms into
   a loop, or f: the frame}; without one (or animations), its still picture */
const ENEMY_FPS={stance:12,walk:18,attack:18,attack2:18};
/* one pest's own speeds: the HOA President's stance has more frames, made at 16 a second */
const ENEMY_FPS_OF={hoa:{stance:16},onighee:{walk:10,split:7,two:6,cornered:7,calm:6,'calm split':5,rocking:5}};
const enemyFps=(sp,kind)=>(ENEMY_FPS_OF[sp]&&ENEMY_FPS_OF[sp][kind])||ENEMY_FPS[kind];
const enemyAnim=(sp,kind)=>typeof ENEMY_ANIM!=='undefined'&&ENEMY_ANIM[sp]&&ENEMY_ANIM[sp][kind]||null;
/* each animated pest's frames are a sheet of their own (ENEMY_ANIM[sp].img), loaded the first time
   it's wanted (when one turns up on the map, or at start-up for the garden's) and decoded ahead of
   drawing; null until it's ready */
const ENEMY_SHEET={};
function enemySheet(sp){
  const E=typeof ENEMY_ANIM!=='undefined'&&ENEMY_ANIM[sp]; if(!E||!E.img) return null;
  let S=ENEMY_SHEET[sp];
  if(!S){ const im=new Image(); S=ENEMY_SHEET[sp]={im,ready:false};
    im.onload=()=>{ (im.decode?im.decode():Promise.resolve()).catch(()=>{}).then(()=>{ if(bigSheet(im)) cutSheet(im,framesIn(E)); S.ready=true; }); }; fetchImg(E.img,im); }
  return S.ready?S.im:null;
}
function drawEnemyArt(c,species,cx,footY,s,pose){
  const A=pose&&enemyAnim(species,pose.kind), sheet=A&&enemySheet(species);
  if(sheet){ const n=A.f.length, i=pose.f!=null?clamp(Math.floor(pose.f),0,n-1):Math.floor((pose.t||0)*enemyFps(species,pose.kind)/1000)%n;
    const [sx,sy,w,h]=A.f[i], k=(s||1)*ENEMY_ANIM[species].k/SC;
    c.save(); c.translate(cx,footY); c.scale(k,k); c.imageSmoothingEnabled=false;   /* (pixel art, enlarged hard-edged) */
    c.drawImage(sheet,sx,sy,w,h,-A.ax,-A.ay,w,h); c.restore();
    return true; }
  /* its still picture (also while its animations load) */
  if(!IMG_EN.complete||!IMG_EN.naturalWidth) return false; if(!IMG_EN._cut) cutSheet(IMG_EN,framesIn(ENEMY_ART),true);
  const a=typeof ENEMY_ART!=='undefined'&&ENEMY_ART[species]; if(!a) return false;
  const [sx,sy,w,h]=a.r, k=(s||1)/SC*(a.q||1);      /* (q: a still kept smaller in the sheet: build_art.py's ENEMY_SMALL) */
  c.save(); c.translate(cx,footY); c.scale(k,k); c.imageSmoothingEnabled=true;
  c.drawImage(IMG_EN,sx,sy,w,h,-a.ax,-a.ay,w,h); c.restore();
  return true;
}
/* the whole portrait image at its own size (times s), top-left at x,y */
function portrait(c,x,y,s){
  if(assetsReady<2) return;
  const N=typeof nbFaceFor==='function'&&nbFaceFor('kaitlyn'), PT=N||kaitImg(IMG_PT,'pt'), z=s||1, w=IMG_PT.naturalWidth||PT.naturalWidth, h=IMG_PT.naturalHeight||PT.naturalHeight;   /* (her Nightbloom portrait is twice the size: drawn at this one's) */
  c.save(); c.scale(z/SC,z/SC); c.imageSmoothingEnabled=z!==1||!!N;
  c.drawImage(PT,0,0,PT.naturalWidth,PT.naturalHeight,Math.round(x*SC/z),Math.round(y*SC/z),w,h);
  c.restore();
}
