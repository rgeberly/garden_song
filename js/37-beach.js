/* ---------- her bikini at the beach (the user, Dec 14) ----------
   At the changing cabana (CABANA: the sand in front of its steps, beach px) she changes into her
   bikini, and back, as she does by the garden pool (G.poolSeq: updatePoolSeq, her changing
   sheets and their sounds, 06-overworld.js). In it she can walk all over the beach (and into the boutique,
   and fish off the dock) and into the
   sea: tools/build_beach_water.py's map of it (assets/sprites/beach_water.png, SEA_GRID beach px a
   pixel: 0 not the sea, 1 the wet sand along it, 2+ the sea, less 2 being how far out it is in
   beach px) opens the wet sand and the sea out to SEA_MAX (placeSolid), the dock kept clear.
   From SEA_WET out she's in the water (G.swim): the water up her legs by how deep it is
   (seaWade), slower (SEA_SLOW), rings and splashes as in the pool, and past SEA_DEEP she swims
   whenever she moves (swimStroke). Out of the water she drips a while (DRY_MS). Her footprints
   are bare (31-world.js). She can't leave the beach in it (but for the boutique) or Return Home:
   she says she'd better change first (needChange). Not saved: on
   loading she's in her clothes, and if that's in the sea, at the cabana. */
const CABANA={x:126,y:556,reach:30};
const SEA_GRID=2, SEA_MAX=190, SEA_WET=3, SEA_DEEP=40, SEA_SLOW=0.62, DRY_MS=5000;    /* (dripping about 5 s: the user, Dec 14) */
const SEA_MAP={};
function seaMap(){
  if(SEA_MAP.d||SEA_MAP.asked) return SEA_MAP.d; SEA_MAP.asked=true;
  const im=new Image(); im.onload=()=>{ const c=document.createElement('canvas'); c.width=im.width; c.height=im.height;
    const g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(im,0,0);
    const D=g.getImageData(0,0,im.width,im.height).data, a=new Uint8Array(im.width*im.height);
    for(let i=0;i<a.length;i++) a[i]=D[i*4];
    SEA_MAP.w=im.width; SEA_MAP.h=im.height; SEA_MAP.d=a; };
  fetchImg('assets/sprites/beach_water.png',im);
  return null;
}
function seaVal(x,y){
  const d=seaMap(); if(!d) return 0;
  const cx=Math.floor(x/SEA_GRID), cy=Math.floor(y/SEA_GRID);
  return cx<0||cy<0||cx>=SEA_MAP.w||cy>=SEA_MAP.h?0:d[cy*SEA_MAP.w+cx];
}
const seaDepth=(x,fy)=>{ const v=seaVal(x,fy); return v>=2?v-2:-1; };
const atBeach=()=>G.area==='beach'&&!G.indoors;
/* where she can be in her bikini: the beach, and Miss Ruby's boutique off it (the user, Dec 14) */
const SUIT_PLACES=['beach','boutique'];
const beachSuit=()=>SUIT_PLACES.includes(G.area)&&!G.indoors&&!!G.suit;
/* open to her in her bikini: the wet sand and the sea out to SEA_MAX (placeSolid) */
const seaOpen=(x,fy)=>{ if(!atBeach()||!G.suit) return false; const v=seaVal(x,fy); return v===1||v>=2&&v-2<=SEA_MAX; };
/* far enough out that she swims as she moves (swimStroke) */
const seaDeep=()=>atBeach()&&!!G.swim&&seaDepth(G.player.x,G.player.y+9)>=SEA_DEEP;
/* how far up her the water comes (her px above her feet), deeper as she wades out */
const seaWade=()=>WATER_UP*clamp(0.12+seaDepth(G.player.x,G.player.y+9)/30,0.12,1);
const nearCabana=k=>atBeach()&&!G.poolSeq&&Math.hypot(G.player.x-CABANA.x,G.player.y-CABANA.y)<CABANA.reach*(k||1);   /* (k: of its reach) */
/* what she says when she'd leave in her bikini */
const NEED_CHANGE=["I can't go anywhere in just my swimsuit! I'd better change at the cabana first.",
  "Whoa, not dressed like this! Back to the cabana to change first.",
  "I should change out of my swimsuit at the cabana before I go."];
function needChange(){ say(NEED_CHANGE[Math.floor(Math.random()*NEED_CHANGE.length)]); sfxAt('cant_do_that'); }
/* updatePlace's: true while she's changing (nothing else happens) */
function updateBeach(dt){
  if(!atBeach()) return false;
  seaMap();
  if(G.poolSeq){ updatePoolSeq(dt); G.swim=false; return true; }
  return false;
}
/* after she's moved: in the water or not, its rings and splashes, drips once she's out */
function afterBeachWalk(dt){
  if(!atBeach()) return;
  const P=G.player, was=G.swim;
  if(!G.suit&&seaDepth(P.x,P.y+9)>=0){ P.x=CABANA.x; P.y=CABANA.y; }        /* (loaded in the sea in her clothes) */
  G.swim=!!G.suit&&seaDepth(P.x,P.y+9)>=SEA_WET;
  if(G.swim&&!was) poolSplash(P.x,P.y+POOL_LINE,0.8);
  else if(!G.swim&&was) poolSplash(P.x,P.y+POOL_LINE,0.45);
  if(G.swim){ G.wet=true; G.dryT=0; G.swimFx=(G.swimFx||0)-dt;
    if(G.swimFx<=0){ const sw=swimStroke(); G.swimFx=sw?100:P.moving?190:1100;
      if(sw) swimWake(); else poolRipple(P.x,P.y+POOL_LINE,P.moving); } }
  else if(G.wet&&G.suit){ drip(dt); if((G.dryT=(G.dryT||0)+dt)>DRY_MS) G.wet=false; }
}
/* Changing at the cabana (the user, Dec 21: she should go into it, not change in front of it as at her pool): up its steps, in at
   its door, fading as she goes through (a walk's fade), changed inside out of sight (a change that's hidden: no changing pictures,
   its sound and time the same), out again through the door (show) and back down to the sand (beach px of her feet) */
const CABANA_WAY={foot:{x:126,y:550}, top:{x:120,y:522}, door:{x:112,y:507}, DOOR_FADE:12, SHOW_MS:320};
const cabanaSeq=way=>{ const W=CABANA_WAY; return [{walk:W.foot},{walk:W.top},{walk:W.door,fade:'out'},{change:way,hidden:true},{show:true},{walk:W.top},{walk:W.foot}]; };
/* how much of her shows (1 all, 0 none) while she goes in and out of the cabana */
function cabanaShows(){ const S=G.poolSeq; if(!S||!atBeach()) return 1; const st=S.steps[S.i]; if(!st) return 1;
  if(st.hidden) return 0;
  if(st.show) return clamp(S.t/CABANA_WAY.SHOW_MS,0,1);
  if(st.walk&&st.fade==='out'){ const P=G.player; return clamp(Math.hypot(st.walk.x-P.x,st.walk.y-P.y)/CABANA_WAY.DOOR_FADE,0,1); }
  return 1; }
/* A at the beach: the cabana, and nowhere she'd go in her bikini. True if it's handled */
function beachInteract(){
  if(!atBeach()) return false;
  if(nearCabana(1.2)){
    startPoolSeq(cabanaSeq(G.suit?'out':'in'));
    return true; }
  const ex=nearPlaceExit(); if(G.suit&&ex&&!SUIT_PLACES.includes(ex.to)){ needChange(); return true; }   /* (the boutique's door and fishing off the dock are fine in it) */
  return false;
}
/* the prompt over her at the beach (undefined: the place's usual) */
/* her at the beach in her bikini (drawPlace, in her own px round her feet, sx, sy): changing,
   swimming, or wading with the water up her legs; false to have drawPlace draw her as usual */
function drawBeachKait(sx,sy){
  if(!atBeach()) return false;
  const P=G.player;
  { const a=cabanaShows(); if(a<1){ if(a>0){ b.save(); b.globalAlpha*=a; drawKaitlynShadow(b,sx,sy,P.dir,P.animT||0,P.moving,false); drawKaitlyn(b,sx,sy,P.dir,P.animT||0,false,P.moving); b.restore(); } return true; } }   /* (going into the cabana or coming out) */
  if(kaitlynSpecial()){ drawKaitlynShadow(b,sx,sy,P.dir,P.animT||0,false,false); drawKaitlynNow(b,sx,sy); return true; }
  if(!G.swim) return false;
  if(swimStroke()){ drawKaitlynSwim(b,sx,sy-WATER_UP,P.dir,P.animT||0); return true; }
  const wu=seaWade();
  b.save(); b.beginPath(); b.rect(sx-200,sy-1000,400,1000-wu); b.clip();
  drawKaitlyn(b,sx,sy,P.dir,P.animT||0,true,P.moving); b.restore();
  drawUnderwater(sx,sy,wu);
  if(FX2) drawWaterline(sx,sy-wu); else for(let i=-18;i<=18;i+=4) px(b,sx+i,sy-wu+((i%3)?0:2),3,2,'#8fd8ee');
  return true;
}
