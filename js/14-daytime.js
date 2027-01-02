/* ================================================================
   DAY CYCLE · SEASONS · SLEEP
   Half a real second is one game minute, and the clock only runs while
   she is out in the garden (the world scene, not indoors), so menus,
   songs (field songs too) and battles stop time.
   ================================================================ */
/* the clock runs on past midnight (24:00 and up) until DAY_END, 2 AM, when she falls asleep */
const WAKE_AT=6*60, EARLY_BED=22*60, MIDNIGHT=24*60, DAY_END=26*60;
const MS_PER_MINUTE=500, DAYS_PER_SEASON=10, SEASONS=['spring','summer','fall','winter'];
const SEASON_NAME={spring:'Spring',summer:'Summer',fall:'Fall',winter:'Winter'};
/* night (night-only pests and fish, moves that are stronger at night): from 7 PM, whatever the season */
const NIGHT_AT=19;
const isNight=()=>G.clock>=NIGHT_AT*60;
const seasonOf=day=>SEASONS[Math.floor((day-1)/DAYS_PER_SEASON)%SEASONS.length];
const season=()=>seasonOf(G.day);

/* ---------- the garden's paintings (17-places.js: placeImg('garden'), today's season's) ----------
   today's, and in a season's last two days the next one's too (each is 3072 square: one at a time in
   memory, but for those days) */
function preloadSeasonMaps(){ placeImg('garden');
  if(dayOfSeason()>=DAYS_PER_SEASON-1) placeKeyImg('garden_'+seasonOf(G.day+DAYS_PER_SEASON),'garden'); }
/* the garden's look: the season's, or the withered garden (maps/garden/garden_withered) as she finds
   it in the opening; ?withered in the address shows it now, until the opening is made (placeMapKey) */
const WITHERED_TEST=/[?&]withered\b/.test(location.search);
const gardenLook=()=>WITHERED_TEST||opWithered()?'withered':season();

/* ---------- the clock ---------- */
function tickClock(dt){
  if(G.indoors||G.cast||openingOn()) return;            /* not indoors, nor while she plays a field song, nor in the opening */
  if(G.changing||(typeof placeLoading!=='undefined'&&placeLoading)) return;   /* (nor while she changes at the boutique, or a place is still loading: the user, Dec 14) */
  passTime(dt/MS_PER_MINUTE*clockMul());    /* (a Double Espresso or Chamomile Tea: 26-items.js) */
}
/* move the clock on (game minutes); at 2 AM (DAY_END) she falls asleep. The effects timed in the
   game's minutes run down with it (MIN_BUFFS). */
function passTime(min){
  G.clock+=min; tickMinBuffs(min);
  if(G.clock>=DAY_END){ G.clock=DAY_END; goToSleep(true); }
}
function clockText(){
  const mins=Math.floor(G.clock)%MIDNIGHT, h=Math.floor(mins/60), mm=mins%60;
  return {h:((h+11)%12)+1, mm:String(mm).padStart(2,'0'), ap:h<12?'AM':'PM'};
}
/* a little window in the bottom-right of the garden view (30% see-through), drawn at CK
   times its first size */
const CK=1.5, CLOCK={w:84*CK,h:27*CK,get x(){ return SCR_W-84*CK-5; }}, CLOCK_GLASS=0.7;
const clockY=()=>WIDE&&IS_TOUCH&&!deckGone()?5:VIEW_H-CLOCK.h-5;       /* (up top on a wide touch screen: the buttons are at the bottom) */           /* bottom-right corner of the garden view */
const clockHidden=()=>(!WIDE&&G.scene==='story'&&!(typeof WK!=='undefined'&&WK.strobe))||openingOn()||endingOn()||G.scene==='cooking'||G.scene==='fishwall'||typeof CAT!=='undefined'&&!!(CAT.mem||CAT.dawn);   /* (not under a screen that covers the map: the kitchen's showed through, Dec 21) */
function drawClockBack(){ if(clockHidden()) return;
  const {x,w,h}=CLOCK, y=clockY();
  rpgWin({x,y,w,h},CLOCK_GLASS);
  const hr=G.clock/60, cx=x+12*CK, cy=y+h/2;
  b.save(); b.translate(cx,cy); b.scale(CK,CK);
  const nightNow=!(hr>=SUNRISE&&hr<sunsetHour());
  if(wxKey()!=='sunny'){ b.restore(); weatherIcon(b,wxKey(),cx,cy,9*CK,nightNow); return; }   /* the day's weather */
  if(!nightNow){                                      /* sun */
    b.strokeStyle='#e8a03a'; b.lineWidth=1.2;
    for(let i=0;i<8;i++){ const a=i*Math.PI/4;
      b.beginPath(); b.moveTo(Math.cos(a)*5.5,Math.sin(a)*5.5);
      b.lineTo(Math.cos(a)*7.5,Math.sin(a)*7.5); b.stroke(); }
    b.fillStyle='#f2c84b'; b.beginPath(); b.arc(0,0,4.2,0,7); b.fill();
  } else {                                            /* crescent moon: a disc with a bite out of it */
    b.save(); b.beginPath(); b.arc(0,0,5.5,0,7); b.clip();
    b.fillStyle='#e8ecff'; b.beginPath(); b.rect(-7,-7,14,14); b.arc(2.6,-1.8,4.6,0,7,true); b.fill('evenodd'); b.restore();
  }
  b.restore();
}
function drawClockText(){ if(clockHidden()) return;
  const {x}=CLOCK, y=clockY(), t=clockText();
  /* the colon blinks once a game minute; the hours and minutes keep their places either way */
  const R=x+52*CK, sz=27*CK, mw=TW(t.mm,sz,true), cw=TW(':',sz,true);
  TS(t.mm,R,y+14*CK,sz,WIN_TXT.title,'right',true);
  if(Math.floor(G.clock*2)%2===0||G.scene!=='world') TS(':',R-mw,y+14*CK,sz,WIN_TXT.title,'right',true);
  TS(String(t.h),R-mw-cw,y+14*CK,sz,WIN_TXT.title,'right',true);
  TS(t.ap,x+54*CK,y+14*CK,17*CK,WIN_TXT.gold,'left',true);
  TS(SEASON_NAME[season()]+' '+dayOfSeason(),x+48*CK,y+24*CK,15*CK,WIN_TXT.body,'center');
}

/* ---------- sun, shadow and colour of the hour ---------- */
/* The sun sets earlier as the year turns: 7 PM in summer, 6 PM in spring and fall, 5 PM in
   winter (SUNSETS); the evening colours follow it. Shadows grow as the sun sinks, but no
   longer than MAX_SHADOW times what casts them (SHADOW_SCALE shortens them all). */
const SUNRISE=6, SUNSETS={spring:18,summer:19,fall:18,winter:17}, MAX_ELEV=62*Math.PI/180, GROUND_TILT=0.6;
const MAX_SHADOW=1.0, SHADOW_SCALE=0.7;
const sunsetHour=()=>SUNSETS[season()]||18;
/* the painted light suits shadows that swing east (morning) -> south (noon) -> west (evening) */
function sunAt(hour){
  const p=(hour-SUNRISE)/(sunsetHour()-SUNRISE), up=p>0&&p<1;
  const elev=up?MAX_ELEV*Math.sin(Math.PI*p):0, a=Math.PI*clamp(p,0,1);
  return {len:up?Math.min(MAX_SHADOW,SHADOW_SCALE/Math.tan(Math.max(elev,0.05))):0,
          gx:Math.cos(a), gy:Math.sin(a),
          strength:up?Math.min(1,elev/(10*Math.PI/180)):0};   // fades in/out near the horizon
}
const SHADOW_RGB={spring:[16,32,12],summer:[16,32,12],fall:[34,24,10],winter:[28,40,82]}; // blue on snow
/* ---------- the shadows (reworked Dec 17, 2026, from the user's request to look into HD-2D games) ----------
   The paintings are lit from high up and to the upper right: everything in them sits in a soft pool right under
   itself, with no long shadows. HD-2D games light each place from its own fixed light rather than a sun that swings
   round, and 2D games over paintings keep their shadows to the painted light. So:
   - a soft pool under everyone, always (by day, at night, indoors);
   - by day a short shadow of their shape too, falling as each place's painted shade does (PLACE_SHADE; most a little
     down and left, SHADOW_DIR), turning only SHADOW_SWING
     either way over the day, longest at sunrise and sunset (SHADOW_LOW) and shortest at noon (SHADOW_NOON), fading
     out at dusk and back at dawn (shadeSun);
   - all of a map's shadows drawn into one layer (SHL) in solid shadow colour before anyone is drawn, and laid over
     the ground once at SHADOW_A, so where two meet they don't double up and none lies over someone in front of it
     (shadowPass, with each of the map's ents' own sh; while they're drawn, SH_DEFER keeps their usual drawing from
     making its own). */
const SHADOW_DIR=115*Math.PI/180, SHADOW_SWING=14*Math.PI/180, SHADOW_NOON=0.2, SHADOW_LOW=0.5, SHADOW_A=0.4;
/* each place's own light, read from its painting (HD-2D games light each place their own way): where its painted shade
   falls, degrees from straight right, going round downward (90: straight down at the viewer); the rest SHADOW_DIR */
const PLACE_SHADE={town:145,beach:50,garden:18,cove:50,bayside:25,wellbottom:90,crawl:90,playroom:90,rootfall:90,mossgarden:90,knots:90,handshall:90,otherside:90,nest:90,catstair:90,gallery:90,chapel:90,library:90,heartsdoor:90,banquet:90,shipdeck:68,gundeck:68,galley:90,hold:68,quarterdeck:112};      /* (the garden: to the right and a little down, the user, Dec 17) */
const shadeDir=()=>(PLACE_SHADE[G.area]!==undefined&&!G.indoors?PLACE_SHADE[G.area]*Math.PI/180:SHADOW_DIR);
/* in the dungeons (89-dungeons.js) there's no sun: the same short, steady shadow at any hour, in no colour of the season's */
const underGround=()=>!G.indoors&&!!(PLACES[G.area]&&PLACES[G.area].dungeon);
const shadeRGB=()=>underGround()?[20,18,30]:G.scene==='fest'&&FZ&&FZ.id==='derby'?[58,34,26]:SHADOW_RGB[season()];      /* (on the dock's planks, brown) */
function shadeSun(){ if(underGround()){ const a=shadeDir(); return {gx:Math.cos(a),gy:Math.sin(a),len:0.24,strength:0}; }      /* (only the soft pool under everyone: a cast one lay below her, apart, and she seemed to float) */
  const s=sunAt(G.clock/60), p=clamp((G.clock/60-SUNRISE)/(sunsetHour()-SUNRISE),0,1), a=shadeDir()+SHADOW_SWING*(1-2*p);
  return {gx:Math.cos(a),gy:Math.sin(a),len:SHADOW_NOON+(SHADOW_LOW-SHADOW_NOON)*Math.pow(Math.abs(p-0.5)*2,2),strength:s.strength}; }
let SH_DEFER=false;
const SHL=document.createElement('canvas'), SHLG=SHL.getContext('2d');
const shK=c=>c===SHLG?1/SHADOW_A:1;               /* (in the layer: solid, so it's laid on once at SHADOW_A) */
const shSkip=c=>SH_DEFER&&c!==SHLG;               /* (drawn into the layer before anyone instead) */
function shadowPass(ents){
  const B=b.canvas; if(SHL.width!==B.width||SHL.height!==B.height){ SHL.width=B.width; SHL.height=B.height; }
  SHLG.setTransform(1,0,0,1,0,0); SHLG.globalAlpha=1; SHLG.globalCompositeOperation='source-over'; const sh=Math.min(SHL.height,Math.ceil(VIEW_H*SC)); SHLG.clearRect(0,0,SHL.width,sh);      /* (the view's rows, not the HUD's) */
  let any=false;
  ents.forEach(e=>{ if(!e.sh) return; SHLG.save(); SHLG.setTransform(b.getTransform()); SHLG.imageSmoothingEnabled=true; try{ e.sh(SHLG); }catch(err){} SHLG.restore(); any=true; });
  if(any){ b.save(); b.setTransform(1,0,0,1,0,0); b.globalAlpha=SHADOW_A; b.imageSmoothingEnabled=true; b.drawImage(SHL,0,0,SHL.width,sh,0,0,SHL.width,sh); b.restore(); }
  SH_DEFER=true; }
/* a map's people and things, back to front, on their shadows */
function drawEnts(ents){ shadowPass(ents); try{ ents.sort((a,z)=>a.y-z.y).forEach(e=>{ e.f(); if(HLT&&HLT.o) hlEnt(e); });       /* (what A acts on, outlined: 49-highlights.js) */
   } finally { SH_DEFER=false; } }
/* the colour of the hour, laid over the view: [hour, colour, strength]. Mornings by the
   clock; evenings in hours from sunset (golden before it, orange as it goes, then dusk
   and night) */
const TINT_AM=[[5,'#26336e',.78],[6,'#ff9a6a',.5],[7.5,'#ffd6a8',.28],[10,'#ffffff',0]];
const TINT_PM=[[-3,'#ffffff',0],[-1.75,'#ffd296',.28],[-0.4,'#ff8a5a',.5],[0.6,'#6a5aa0',.64],[1.6,'#2c3a7a',.76],[2.6,'#1e2a62',.82]];
const tintKeys=()=>{ const s=sunsetHour(); return TINT_AM.concat(TINT_PM.map(([h,c,a])=>[s+h,c,a])); };
const hexRgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function tintAt(hour){
  const TINT=tintKeys();
  let i=0; while(i<TINT.length-2&&hour>TINT[i+1][0]) i++;
  const [h0,c0,a0]=TINT[i], [h1,c1,a1]=TINT[i+1];
  const t=clamp((hour-h0)/(h1-h0),0,1), A=hexRgb(c0), B=hexRgb(c1);
  return {rgb:A.map((v,k)=>Math.round(v+(B[k]-v)*t)), a:a0+(a1-a0)*t};
}
/* the colour of the hour over a band of a scene, y0 to y1 (battles and fishing: the same
   light as the garden, so the time of day doesn't seem to change going in) */
function tintBand(c,y0,y1){
  const t=tintAt(G.clock/60); if(t.a<0.002) return;
  c.save(); c.globalCompositeOperation='multiply'; c.globalAlpha=t.a;
  c.fillStyle='rgb('+t.rgb.join(',')+')'; c.fillRect(-20,y0-20,DRAW_W+40,y1-y0+40); c.restore();
}
/* multiply the garden view by the colour of the hour (call inside the view clip) */
function tintView(c){
  const t=tintAt(G.clock/60);
  if(t.a<0.002) return;
  c.save(); c.globalCompositeOperation='multiply'; c.globalAlpha=t.a;
  c.fillStyle='rgb('+t.rgb.join(',')+')'; c.fillRect(0,0,DRAW_W,VIEW_H); c.restore();
}

/* Her shadow, made from her current frame: the silhouette laid along the ground away from
   the sun, or a soft patch under her boots where there's no sun (indoors, at night). Scratch canvases hold the
   flat silhouette and a 1/3-size copy that softens its edges when scaled back up. */
/* big enough for a walking or a running frame */
const SIL_W=Math.max(typeof KAIT_MOVES!=='undefined'?KAIT_MOVES.cw:0,AM.cw,RUN_META.cw,BIKINI_META.cw), SIL_H=Math.max(AM.ch,RUN_META.ch,BIKINI_META.ch);
const SIL=document.createElement('canvas'); SIL.width=SIL_W; SIL.height=SIL_H;
const SILG=SIL.getContext('2d');
const SOFT=document.createElement('canvas'); SOFT.width=Math.ceil(SIL_W/3); SOFT.height=Math.ceil(SIL_H/3);
const SOFTG=SOFT.getContext('2d');
function drawKaitlynShadow(c,cxL,footL,dir,frameT,moving,indoors,alpha){
  if(!animReady||shSkip(c)) return;
  const [r,g,bl]=shadeRGB(), rgb=r+','+g+','+bl, A=alpha===undefined?1:alpha, L=shK(c);
  const fx=cxL*SC, fy=footL*SC, s=shadeSun();
  c.save(); c.scale(1/SC,1/SC); c.globalAlpha=A;
  /* a soft pool under her boots, always (the paintings' things all sit in one) */
  { const side=(dir===2||dir===6)?1.25:(dir%2?1.12:1), rx=22*side, ry=8, q=underGround()?2:1;      /* (firmer in a dungeon: with its short steady shadow starting below her, she looked to float) */
    c.save(); c.globalAlpha=Math.min(1,A*L); c.translate(fx,fy); c.scale(1,ry/rx);
    const grad=c.createRadialGradient(0,0,0,0,0,rx);
    grad.addColorStop(0,'rgba('+rgb+','+0.42*q+')'); grad.addColorStop(.6,'rgba('+rgb+','+0.25*q+')');
    grad.addColorStop(1,'rgba('+rgb+',0)');
    c.fillStyle=grad; c.beginPath(); c.arc(0,0,rx,0,7); c.fill(); c.restore(); }
  /* cast shadow: height runs along the shadow direction (ground y squashed for the
     top-down view), width across it, turned so her left and right stay on the same
     sides (gy>=0 all day, so (gy,-gx) never mirrors her); sprite y is negative
     above the feet */
  if(s.strength>0&&!indoors){           /* no sun indoors: just the patch under her */
    const f=kaitlynFrame(dir,frameT,moving);
    SILG.setTransform(1,0,0,1,0,0); SILG.globalCompositeOperation='source-over';
    SILG.clearRect(0,0,SIL_W,SIL_H);
    if(f.flip){ SILG.translate(f.cw,0); SILG.scale(-1,1); }
    SILG.drawImage(f.img,f.sx,f.sy,f.cw,f.ch,0,0,f.cw,f.ch);
    SILG.setTransform(1,0,0,1,0,0);
    SILG.globalCompositeOperation='source-in'; SILG.fillStyle='rgb('+rgb+')'; SILG.fillRect(0,0,f.cw,f.ch);
    /* the frame's part of the scratch canvases, a third the size */
    const sw=Math.ceil(f.cw/3), sh=Math.ceil(f.ch/3);
    SOFTG.clearRect(0,0,SOFT.width,SOFT.height); SOFTG.imageSmoothingEnabled=true;
    SOFTG.drawImage(SIL,0,0,f.cw,f.ch,0,0,sw,sh);
    const {gx,gy,len}=s;
    c.globalAlpha=Math.min(1,0.36*s.strength*wxShade()*A*L); c.imageSmoothingEnabled=true;
    c.translate(fx,fy);
    c.transform(gy,-gx*GROUND_TILT,-len*gx,-len*gy*GROUND_TILT,0,0);
    { const [lx,lk,ls=1]=f.lv||NO_LEVEL; c.drawImage(SOFT,0,0,sw,sh,(lx-f.cw/2*ls)*lk,-f.foot*lk,f.cw*lk*ls,f.ch*lk); }
    c.imageSmoothingEnabled=false;
  }
  c.restore();
}
/* Her kind of shadow for anyone else drawn from a sheet of frames (the townsfolk: drawFolk):
   the frame (img's sx,sy,w,h, its top left at ox,oy from the feet, in sheet px) drawn at k
   canvas px per sheet px around their feet x,y, softened the same way, with the same patch
   under them where there's no sun. FSOFT: a scratch canvas of their own, grown to fit.
   feet: [m,b], the line y=m*x+b through where their two feet touch the ground (FOLK_FEET), for someone standing still: the
   shadow's laid from that line, so it starts at each foot however they're turned (the user, Dec 23) */
const FSOFT=document.createElement('canvas'), FSOFTG=FSOFT.getContext('2d');
/* Silhouettes kept on one sheet as they're made (SHKEEP, 5 MB; cleared and begun again when it's full), so ten people standing about cost ten
   copies from one picture, not ten pictures made afresh every frame. Only for pictures that never change (a loaded sheet, or a row cut from
   one: 97-festivals.js), not a scratch canvas. */
const SHKEEP=document.createElement('canvas'), SHKG=SHKEEP.getContext('2d'), SHK_W=1280, SHK_H=1024, SHK_AT={m:new Map(),x:0,y:0,h:0,rgb:'',id:new WeakMap(),n:0};
function silKept(img,sx,sy,w,h,rgb){ if(!(img instanceof HTMLImageElement||img.at)||w>200||h>200) return null; const S=SHK_AT; let id=S.id.get(img); if(!id) S.id.set(img,id=++S.n);
  if(S.rgb!==rgb){ S.rgb=rgb; S.m.clear(); S.x=S.y=S.h=0; if(SHKEEP.width!==SHK_W){ SHKEEP.width=SHK_W; SHKEEP.height=SHK_H; } SHKG.clearRect(0,0,SHK_W,SHK_H); }
  const k=id+','+sx+','+sy+','+w+','+h; let q=S.m.get(k); if(q) return q;
  if(S.x+w+2>SHK_W){ S.x=0; S.y+=S.h+2; S.h=0; } if(S.y+h>SHK_H){ S.m.clear(); S.x=S.y=S.h=0; SHKG.clearRect(0,0,SHK_W,SHK_H); }
  q={x:S.x,y:S.y,fresh:true}; S.x+=w+2; S.h=Math.max(S.h,h); S.m.set(k,q); return q; }
function spriteShadow(c,img,sx,sy,w,h,ox,oy,x,y,k,indoors,dark,feet){          /* (dark: how much darker than hers) */
  if(shSkip(c)) return;
  const [r,g,bl]=shadeRGB(), rgb=r+','+g+','+bl, s=shadeSun(), L=shK(c);
  c.save(); c.translate(x,y); c.scale(k,k);
  { const rx=22, ry=8;                     /* (the soft pool under them, always) */
    c.save(); c.globalAlpha=Math.min(1,L); if(feet) c.transform(1,feet[0],0,1,0,feet[1]); c.scale(1,ry/rx);
    const grad=c.createRadialGradient(0,0,0,0,0,rx);
    grad.addColorStop(0,'rgba('+rgb+',.42)'); grad.addColorStop(.6,'rgba('+rgb+',.25)'); grad.addColorStop(1,'rgba('+rgb+',0)');
    c.fillStyle=grad; c.beginPath(); c.arc(0,0,rx,0,7); c.fill(); c.restore(); }
  if(s.strength>0&&!indoors){
    /* (its silhouette, straight at a third the size, which is what makes it soft: until Dec 25 it was made at full size first, 4 ms a frame at a fair) */
    const sw=Math.ceil(w/3), sh=Math.ceil(h/3), kept=silKept(img,sx,sy,sw,sh,rgb); if(kept&&!kept.fresh){ /* (made already) */ } else { if(FSOFT.width<sw||FSOFT.height<sh){ FSOFT.width=Math.max(FSOFT.width,sw); FSOFT.height=Math.max(FSOFT.height,sh); }
    FSOFTG.setTransform(1,0,0,1,0,0); FSOFTG.globalCompositeOperation='copy'; FSOFTG.imageSmoothingEnabled=true; FSOFTG.drawImage(img,sx,sy,w,h,0,0,sw,sh);
    FSOFTG.globalCompositeOperation='source-in'; FSOFTG.fillStyle='rgb('+rgb+')'; FSOFTG.fillRect(0,0,sw,sh); if(kept){ kept.fresh=false; SHKG.drawImage(FSOFT,0,0,sw,sh,kept.x,kept.y,sw,sh); } }
    const {gx,gy,len}=s;
    c.globalAlpha=Math.min(1,0.36*(dark||1)*s.strength*wxShade()*L); c.imageSmoothingEnabled=true;
    if(feet){ const r0=feet[1], X=len*gx, Y=len*gy*GROUND_TILT, t=Y/(X||1e-6); let q=Math.max(-.5,Math.min(.5,feet[0]));
      if(t>0?q>t-.45:q<t+.45) q=t>0?Math.max(0,t-.45):Math.min(0,t+.45);      /* (feet in a line the way the shadow falls: kept wide enough to have a body, not a streak) */
      c.transform(1+X*q,q+Y*q,-X,-Y,X*r0,r0+Y*r0); }
    else c.transform(gy,-gx*GROUND_TILT,-len*gx,-len*gy*GROUND_TILT,0,0);
    if(kept) c.drawImage(SHKEEP,kept.x,kept.y,sw,sh,ox,oy,w,h); else c.drawImage(FSOFT,0,0,sw,sh,ox,oy,w,h); }
  c.restore();
}
/* The same kind of shadow for everything else in the garden (plants, yard decorations,
   the stand, pests, wildlife): draw(c) paints it with its feet at 0,0 in garden px, w is
   how wide its soft patch is (or [[dx,w],...] for one patch under each leg or post). Its
   silhouette is laid along the ground away from the sun, its base staying where it stands
   (so a wide thing like the arch keeps each post on its own shadow). lift: how high it
   hovers; a flyer only gets a fainter patch on the ground. */
const GSH=document.createElement('canvas'), GSHG=GSH.getContext('2d'), GSH_W=180, GSH_H=180, GSH_FX=90, GSH_FY=170, SHADOW_TUCK=2.5;
GSH.width=GSH_W; GSH.height=GSH_H;
/* (key: for a thing that looks the same from frame to frame, a plant: its silhouette's made once and kept (GSH_KEPT), as
   making 25 of them every frame, each on a scratch canvas, was what slowed a full garden: Dec 18) */
const GSH_KEPT=new Map(), POOL_PIC={};
/* the soft round patch under a thing, made once for each season's shadow colour */
function poolPic(rgb){ if(POOL_PIC[rgb]) return POOL_PIC[rgb]; const cv=document.createElement('canvas'); cv.width=cv.height=64; const g=cv.getContext('2d'), q=g.createRadialGradient(32,32,0,32,32,32);
  q.addColorStop(0,'rgba('+rgb+',1)'); q.addColorStop(1,'rgba('+rgb+',0)'); g.fillStyle=q; g.fillRect(0,0,64,64); return POOL_PIC[rgb]=cv; }
function shadowSil(cv,g,draw,rgb){
  g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation='source-over'; g.globalAlpha=1; g.clearRect(0,0,GSH_W,GSH_H);
  g.setTransform(1,0,0,1,GSH_FX,GSH_FY); draw(g);
  g.setTransform(1,0,0,1,0,0); g.globalAlpha=1; g.globalCompositeOperation='source-in';
  g.fillStyle='rgb('+rgb+')'; g.fillRect(0,0,GSH_W,GSH_H); g.globalCompositeOperation='source-over'; return cv; }
function groundShadow(c,draw,x,y,w,lift,key,o){
  if(shSkip(c)) return;
  const [r,g,bl]=shadeRGB(), rgb=r+','+g+','+bl, s=shadeSun(), L=shK(c);
  (Array.isArray(w)?w:[[0,w]]).forEach(([dx,r])=>{
    c.save(); c.globalAlpha*=Math.min(1,(o&&o.pool||(lift?0.2:0.36))*L); c.imageSmoothingEnabled=true; c.drawImage(poolPic(rgb),x+dx-r,y-r*0.36,r*2,r*0.72); c.restore(); });
  if(lift||!draw||s.strength<=0) return;
  let pic=GSH;
  if(key){ const k=key+'|'+rgb; pic=GSH_KEPT.get(k);
    if(!pic){ if(GSH_KEPT.size>70) GSH_KEPT.clear(); pic=document.createElement('canvas'); pic.width=GSH_W; pic.height=GSH_H; shadowSil(pic,pic.getContext('2d'),draw,rgb); GSH_KEPT.set(k,pic); } }
  else shadowSil(GSH,GSHG,draw,rgb);
  const {gx,gy}=s, len=s.len*(o&&o.len||1);
  /* tucked a little under its base (it's drawn over its own shadow), so the soft bottom
     edge of a picture doesn't leave a sliver of grass between them */
  c.save(); c.globalAlpha*=Math.min(1,0.34*s.strength*wxShade()*L); c.imageSmoothingEnabled=true; c.translate(x,y-SHADOW_TUCK);
  c.transform(1,0,-len*gx,-len*gy*GROUND_TILT,0,0);
  c.drawImage(pic,-GSH_FX,-GSH_FY,GSH_W,GSH_H); c.restore();
}
/* 0 at night, 1 in full day: scales the drifting cloud shadows and sunlight wash */
const daylight=()=>sunAt(G.clock/60).strength;
/* Cloud shadows: soft, lumpy patches (each a few blurry puffs, painted once on a small
   canvas and stretched big, so their edges stay soft) sliding slowly over the garden on
   the wind, in world px so they keep to the ground as the camera moves. */
const CLOUD_SH=[];
function cloudShadowPics(){
  if(CLOUD_SH.length) return CLOUD_SH;
  let seed=11; const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(let k=0;k<CLOUD_ROWS.length;k++){ const w=96, h=56, c=document.createElement('canvas'); c.width=w; c.height=h;
    const x=c.getContext('2d');
    for(let i=0;i<10;i++){ const px=w*(0.18+0.64*r()), py=h*(0.32+0.36*r()), rad=h*(0.16+0.2*r());
      const g=x.createRadialGradient(px,py,0,px,py,rad); g.addColorStop(0,'rgba(0,0,0,.5)'); g.addColorStop(0.7,'rgba(0,0,0,.25)'); g.addColorStop(1,'rgba(0,0,0,0)');
      x.fillStyle=g; x.fillRect(0,0,w,h); }
    const W=CLOUD_SIZES[k]; CLOUD_SH.push({c,w:W,h:W*0.55}); }
  return CLOUD_SH;
}
/* world px per ms; where each one crosses (world y), and how wide it is (smaller than the
   view, so you see them pass) */
const CLOUD_WIND=0.006, CLOUD_ROWS=[40,190,330,480,630], CLOUD_SIZES=[210,160,250,180,230];
const CLOUD_DARK=0.34;                                    /* how dark they are at their darkest (in full sun) */
function drawCloudShadows(cam,strength){
  if(strength<=0) return;
  const span=GARDEN.w+800;
  b.save(); b.imageSmoothingEnabled=true;
  b.globalAlpha=CLOUD_DARK*strength;
  cloudShadowPics().forEach((S,i)=>{
    const along=((G.t*CLOUD_WIND+i*613)%span)-400, x=along-cam.x, y=CLOUD_ROWS[i]+along*0.22-120-cam.y;
    b.drawImage(S.c,x-S.w/2,y-S.h/2,S.w,S.h); });
  b.restore();
}
/* The pool: little rings spreading where something touched the water, and glints of light
   shimmering on it (none in winter, when it's ice). Worked out from the clock, nothing kept. */
function drawPoolRipples(cam){
  if(season()==='winter') return;
  const cx=POOL.x+POOL.w/2-cam.x, cy=POOL.y+POOL.h/2-cam.y, rx=POOL.w*0.4, ry=POOL.h*0.34, P=2800, N=5;
  b.save(); b.lineWidth=1;
  for(let i=0;i<N;i++){ const t=G.t+i*P/N, k=Math.floor(t/P), q=(t%P)/P;
    const h=((k*73856093)^(i*19349663))>>>0, a=(h%1000)/1000*Math.PI*2, d=Math.sqrt(((h>>>10)%1000)/1000)*0.85;
    const x=cx+Math.cos(a)*rx*d, y=cy+Math.sin(a)*ry*d;
    [[1,0.55],[0.6,0.35]].forEach(([k2,al])=>{ const rr=(2+q*15)*k2;
      b.globalAlpha=al*(1-q)*Math.min(1,q*6); b.strokeStyle='#eef9ff';
      b.beginPath(); b.ellipse(x,y,rr,rr*0.42,0,0,7); b.stroke(); }); }
  /* a soft band of light sliding slowly across the water, as the surface rolls */
  const day=daylight();
  if(day>0){ const L=POOL.x-cam.x, T=POOL.y-cam.y, W=POOL.w, H=POOL.h, q=(G.t/9000)%1, bx=L-W*0.5+q*W*2;
    b.save(); b.beginPath(); b.rect(L,T,W,H); b.clip();
    const g=b.createLinearGradient(bx-60,T,bx+60,T+H*0.6);
    g.addColorStop(0,'rgba(255,255,255,0)'); g.addColorStop(0.5,'rgba(255,255,255,'+(0.1*day)+')'); g.addColorStop(1,'rgba(255,255,255,0)');
    b.globalAlpha=1; b.fillStyle=g; b.fillRect(L,T,W,H); b.restore(); }
  /* glints: little points of sunlight that twinkle in and out */
  for(let j=0;j<9;j++){ const gx=cx+Math.sin(j*2.3)*rx*0.8+Math.sin(G.t/1900+j)*5, gy=cy+Math.cos(j*1.7)*ry*0.7;
    const tw=Math.max(0,Math.sin(G.t/520+j*1.9)); if(tw<=0.05) continue;
    b.globalAlpha=0.55*tw*Math.max(0.3,day); b.fillStyle='#ffffff';
    b.fillRect(gx-1.5,gy-0.25,3,0.5); b.fillRect(gx-0.25,gy-1.5,0.5,3);
    b.globalAlpha=0.25*tw*Math.max(0.3,day); b.beginPath(); b.arc(gx,gy,1.4,0,7); b.fill(); }
  b.restore();
}

/* ---------- going to bed ---------- */
/* Bed is allowed any time: sleep till morning, or (earlier in the day) a nap till noon or
   till 6 PM, or stay up. W/S choose, J/Space confirm, H/Esc (or tapping outside) cancels.
   The clock stays still while it is open. */
let ask=null;
function askSleep(){
  ask={idx:0,top:0,kind:'sleep'}; padVec={x:0,y:0}; padId=null; btnHeld=false; G.scene='ask';
}
/* Wait (a tap on the clock, or T): let an hour or a few go by, wherever she is, so a place that
   opens later (the Tipsy Toad at 6 PM) isn't a long stand about. Only as long as the day has left
   (not past 2 AM); the clock's effects run down with it (passTime). */
const WAIT_HOURS=[1,2,3,4,6];
function askWait(){
  if(G.scene!=='world'||G.poolSeq||G.cast||openingOn()) return;
  ask={idx:0,top:0,kind:'wait'}; padVec={x:0,y:0}; padId=null; btnHeld=false; G.scene='ask';
}
function waitChoices(){
  const L=WAIT_HOURS.filter(h=>G.clock+h*60<DAY_END-10).map(h=>({id:'wait',h,name:"Wait "+h+" hour"+(h>1?"s":"")}));
  return L.concat([{id:'no',name:"Never mind"}]);
}
function waitFor(h){
  travel(()=>{ passTime(h*60); const t=clockText(); say("Time passes... It's "+t.h+":"+t.mm+" "+t.ap+"."); });
}
const onClock=(x,y)=>x>CLOCK.x&&x<CLOCK.x+CLOCK.w&&y>clockY()&&y<clockY()+CLOCK.h;
/* the same window at the music stand: the songs she knows, and what each is worth */
/* (where: 'home', the house's, for practice only; 'ginger', the one in her shop, also for EXP: the user, Dec 20) */
function askStand(where){
  ask={idx:where==='ginger'||SONG_TEST?0:1,top:0,kind:'stand',where:where||'home',mode:SONG_TEST?'test':where==='ginger'?null:'free'}; padVec={x:0,y:0}; padId=null; btnHeld=false; G.scene='ask';
}
function standChoices(){
  if(SONG_TEST) return [{id:'auto',name:"Autoplay: "+(songAuto?"ON":"off")}]
    .concat(Object.keys(SONG_DATA).map(k=>({id:'test',name:songTitle(k),key:k}))).concat([{id:'no',name:"Not now"}]);
  if(!ask.mode) return [{id:'mode',mode:'exp',name:"Play for EXP"},{id:'mode',mode:'free',name:"Play for Practice"},{id:'no',name:"Not now"}];
  const how=[{id:'chart',name:"Arrangement: "+CHARTS[CHART].name}];      /* (Gentle, Normal or Virtuoso: 96-rhythm-extras.js; the first song starts picked) */
  if(ask.mode==='free') return how.concat(practiceSongs().map(s=>({id:'free',name:s.name,s})),[{id:'back',name:"Back"}]);
  return how.concat(knownSongs().map(s=>({id:'song',name:s.name,song:s})),[{id:'back',name:"Back"}]);
}
const askChoices=()=>ask&&ask.kind==='stand'?standChoices():ask&&ask.kind==='board'?boardChoices()
  :ask&&ask.kind==='cook'?cookChoices():ask&&ask.kind==='wardrobe'?wardrobeChoices():ask&&ask.kind==='talk'?ask.L:ask&&ask.kind==='tituFish'?tituFishChoices():ask&&ask.kind==='wait'?waitChoices():ask&&ask.kind==='folk'?folkAskChoices():ask&&ask.kind==='dock'?dockChoices():sleepChoices();   /* (the kitchen and wardrobe: 30-home.js) */
function sleepChoices(){
  if(saveOff()) return diaryChoices();          /* (Autosave off: her diary asks about saving too, 143-saving.js) */
  const L=[{id:'night',name:"Sleep till morning"}];
  if(G.clock<12*60-30) L.push({id:'nap',name:"Nap till noon",to:12*60});
  if(G.clock<18*60-30) L.push({id:'nap',name:"Nap till 6 PM",to:18*60});
  L.push({id:'no',name:"Stay up"});
  return L;
}
const ASK={x:40,y:70,w:280,top:92,row:40};
const askRow=()=>ask&&['stand','board','fest'].includes(ask.kind)?52:ask&&['cook','wardrobe'].includes(ask.kind)?46:ASK.row;   /* songs get room for their EXP line (dishes and looks a little less, so six fit) */
/* at most ASK_FIT rows show at once; a longer list scrolls */
const ASK_FIT=6, askVis=()=>Math.min(ASK_FIT,askChoices().length);
const askH=()=>ASK.top+askVis()*askRow()+10;
/* the rows' words, clipped to the list as it glides (drawAsk sets ASKF) */
let ASKF=0;
function askEach(V,fn){ clipTo(m,ASK.x,ASK.y+ASK.top-3,ASK.w,askVis()*askRow()+1); V.forEach(fn); unclip(m); }
function askKey(k){
  const n=askChoices().length, on=askChoices()[ask.idx];
  if(on&&on.id==='chart'&&(isLeft(k)||isRight(k))){ nextChart(isLeft(k)?-1:1); sfxAt('menu_toggle'); return; }
  if(isUp(k)||isLeft(k)) ask.idx=(ask.idx+n-1)%n;
  else if(isDown(k)||isRight(k)) ask.idx=(ask.idx+1)%n;
  else if(isOk(k)||k==='e') askAnswer(askChoices()[ask.idx]);
  else if(isBack(k)) askAnswer(null);
  if(ask) askScroll();
}
function askScroll(){
  if(ask.idx<ask.top) ask.top=ask.idx;
  if(ask.idx>=ask.top+ASK_FIT) ask.top=ask.idx-ASK_FIT+1;
  ask.top=clamp(ask.top,0,Math.max(0,askChoices().length-ASK_FIT));
}
/* how far the window is moved down to sit in the middle of a taller garden view */
const askY=()=>WIDE?Math.round((SCREEN_H-askH())/2)-ASK.y:Math.max(0,Math.round(VIEW_H/2-162));
function askTouch(x,y){
  if(ask.kind==='board'){ boardTouch(x,y); return; }
  y-=askY();
  const L=askChoices(), j=Math.floor((y-ASK.y-ASK.top)/askRow()), i=ask.top+j;
  /* the arrows above and below a long list scroll it */
  if(x>ASK.x&&x<ASK.x+ASK.w&&y>ASK.y+ASK.top-22&&y<ASK.y+ASK.top&&ask.top>0){ ask.idx=ask.top-1; askScroll(); return; }
  if(x>ASK.x&&x<ASK.x+ASK.w&&y>ASK.y+askH()-10&&y<ASK.y+askH()+16&&ask.top+ASK_FIT<L.length){ ask.idx=ask.top+ASK_FIT; askScroll(); return; }
  if(x>ASK.x+16&&x<ASK.x+ASK.w-16&&j>=0&&j<askVis()&&i<L.length){ if(ask.idx===i) askAnswer(L[i]); else ask.idx=i; }
  else if(!(x>ASK.x&&x<ASK.x+ASK.w&&y>ASK.y&&y<ASK.y+askH())) askAnswer(null);
}
function askAnswer(c){
  if(c&&c.id==='auto'){ songAuto=!songAuto; return; }       /* song test: stays open */
  if(c&&c.id==='chart'){ nextChart(1); sfxAt('menu_toggle'); return; }
  if(ask&&ask.kind==='board'&&c&&c.id==='req'){ if(handIn(c.r)) ask=null; else ask.msg=G.msg; return; }   /* (not enough yet: it stays open) */
  if(ask&&ask.kind==='cook'&&c&&c.id==='cook'){ askHow(c.R); return; }                  /* (by hand, or as it was: 54-cooking.js) */
  if(ask&&ask.kind==='wardrobe'&&c&&c.id==='look'){ pickLook(c.look); return; }
  if(ask&&ask.kind==='talk'){ ask=null; G.scene='world'; if(c&&c.run) c.run(); return; }        /* (chat, gift, shop...: folkOptions, 17-places.js) */
  if(ask&&ask.kind==='dock'){ ask=null; G.scene='world'; dockAnswer(c); return; }        /* (what's under the beach's dock: 39-sea-pests.js) */
  if(ask&&ask.kind==='folk'){ const q=ask.q; ask=null; G.scene='world'; folkAnswer(q,c); return; }     /* (Phil's chess, Chason: 38-folk-lines.js) */
  if(ask&&ask.kind==='tituFish'&&c&&c.id==='fish'){ ask=null; G.scene='world'; tituFishGive(c.k); return; }   /* (Tituba: 20-friends.js) */
  /* the music stand: how she'll play, then which song; B or Back from the songs goes back */
  if(ask&&ask.kind==='stand'&&c&&c.id==='mode'){
    if(c.mode==='exp'&&G.daily.practice===G.day){ sfxAt('cant_do_that'); return; }
    ask.mode=c.mode; ask.idx=1; ask.top=0; return; }
  if(ask&&ask.kind==='stand'&&ask.mode&&ask.mode!=='test'&&ask.where==='ginger'&&(!c||c.id==='back')){
    ask.idx=ask.mode==='exp'?0:1; ask.mode=null; ask.top=0; return; }
  ask=null; G.scene='world';
  if(c&&diaryDo(c)) return;
  if(c&&c.id==='test') testSong(c.key);
  else if(c&&c.id==='song') startPractice(c.song,true);
  else if(c&&c.id==='free') playForPractice(c.s);
  else if(c&&c.id==='wait') waitFor(c.h);
  else if(c&&c.id==='night') goToSleep(false);
  else if(c&&c.id==='nap') goToSleep(false,c.to); }
function drawAsk(){ try{ drawAskIn(); } finally{ bigOff(); } }      /* (a wide screen: its words bigger, bigOn in 10-menu-pause.js) */
/* (a question asked before the game's begun has nothing behind it: the withered garden there gave the opening away to someone new. The user, Dec 27) */
const askDark=()=>!!(ask&&ask.q&&ask.q.dark);
function drawAskIn(){
  if(askDark()){ wipeBuf(); m.save(); m.setTransform(1,0,0,1,0,0); m.fillStyle='#060a1a'; m.fillRect(0,0,m.canvas.width,m.canvas.height); m.restore(); colOn(); }
  else { drawWorld(); wipeBuf(); colOn(); scrim(.45); }
  if(ask.kind==='board'){ drawBoardScreen(); return; }              /* (a board of its own: 23-requests.js) */
  b.save(); b.translate(0,askY()); m.save(); m.translate(0,askY()*SC);
  const L=askChoices(), stand=ask.kind==='stand', tired=stand&&!SONG_TEST&&G.daily.practice===G.day;
  /* a long list glides (glide): rows from the one at the top, ASKF of a row up, clipped to the list (askEach) */
  const st=glide(ask,'top',ask.top||0,ask.kind+(ask.mode||'')), top=Math.floor(st), V=L.slice(top,top+ASK_FIT+1); ASKF=st-top;
  panel(ASK.x,ASK.y,ASK.w,askH());
  clipTo(b,ASK.x,ASK.y+ASK.top-3,ASK.w,askVis()*askRow()+1);
  V.forEach((c,j)=>{ const i=top+j, on=ask.idx===i, x=ASK.x+16, y=ASK.y+ASK.top+(j-ASKF)*askRow(), w=ASK.w-32, h=askRow()-6;
    menuRow(x,y,w,h,on);
    if(ask.kind==='tituFish'&&c.k) drawGoodIcon(b,c.k,x+20,y+h/2,h-6); });      /* (each fish's picture, as in Items) */
  unclip(b);
  blit(); bigOn();
  if(ask.kind==='cook'||ask.kind==='wardrobe'){ drawHomeAsk(V,top); b.restore(); m.restore(); return; }
  if(ask.kind==='talk'){ const n=ask.who.name, H=hasHearts(n);
    TSfit(n,LW/2,ASK.y+(H?38:50),ASK.w-30,30,WIN_TXT.title,'center',true);
    if(H) TS(heartText(n),LW/2,ASK.y+67,22,'#ff9ab8','center',true);
    askEach(V,(c,j)=>{ const y=ASK.y+ASK.top+(j-ASKF)*askRow()+23; TS(c.name,LW/2+12,y,22,WIN_TXT.title,'center',true);
      if(c.mark) TS("!",LW/2+12+TW(c.name,22,true)/2+12,y,22,WIN_TXT.gold,'center',true); });      /* (something new to say) */
    b.restore(); m.restore(); return; }
  if(ask.kind==='tituFish'){ drawTituFishAsk(V); b.restore(); m.restore(); return; }
  if(stand){
    if(top>0) TS("▲",LW/2,ASK.y+ASK.top-6,18,WIN_TXT.note,'center');
    if(top+ASK_FIT<L.length) TS("▼",LW/2,ASK.y+askH()+4,18,WIN_TXT.note,'center');
    if(SONG_TEST){
      TS("Song test",LW/2,ASK.y+32,30,WIN_TXT.title,'center',true);
      TS("Any song, any number of times. No EXP.",LW/2,ASK.y+54,18,WIN_TXT.body,'center');
      TS("Autoplay hits every note, so you can listen.",LW/2,ASK.y+73,16,WIN_TXT.note,'center');
      askEach(V,(c,j)=>{ const y=ASK.y+ASK.top+(j-ASKF)*askRow()+20;
        if(c.id!=='test'){ TS(c.name,LW/2+12,y+9,22,c.id==='auto'&&songAuto?WIN_TXT.good:WIN_TXT.title,'center',true); return; }
        const D=SONG_DATA[c.key];
        TS(c.name,ASK.x+50,y,20,WIN_TXT.title,'left',true);
        TS(D.n.length+" notes · "+D.len.toFixed(1)+" s",ASK.x+50,y+18,17,WIN_TXT.mp,'left'); });
      b.restore(); m.restore(); return;
    }
    if(!ask.mode){                                      /* how she'll play */
      TS("Ginger's music stand",LW/2,ASK.y+32,28,WIN_TXT.title,'center',true);
      TS("Play once a day for EXP, or practice any time.",LW/2,ASK.y+54,17,WIN_TXT.body,'center');
      TS("Your best scores are kept in Lore.",LW/2,ASK.y+73,16,WIN_TXT.note,'center');
      askEach(V,(c,j)=>{ const y=ASK.y+ASK.top+(j-ASKF)*askRow()+20;
        if(c.id!=='mode'){ TS(c.name,LW/2+12,y+9,22,WIN_TXT.title,'center',true); return; }
        const off=c.mode==='exp'&&tired;
        TS(c.name,ASK.x+50,y,21,off?WIN_TXT.dim:WIN_TXT.title,'left',true);
        TS(c.mode==='exp'?(tired?"Done for today. Come back tomorrow!":"Once a day · takes time · earns EXP"):"Any time · no time passes · no rewards",
          ASK.x+50,y+18,16,off?WIN_TXT.bad:WIN_TXT.mp,'left'); });
      b.restore(); m.restore(); return;
    }
    const free=ask.mode==='free';
    TS(free?"Practice which song?":"Play which song for Ginger?",LW/2,ASK.y+32,free?30:27,WIN_TXT.title,'center',true);
    TS(free?"Any song you know. No time passes, no rewards.":"Once a day: the better you play, the more EXP.",LW/2,ASK.y+54,17,WIN_TXT.body,'center');
    TS(free?(ask.where==='home'?"To play for EXP, visit Ginger's music shop.":"Crops' songs, Pep Rallies and sheet music."):PRACTICE_SONGS.some(s=>!songKnown(s))?"Ginger sells more sheet music.":"More songs to come as sheet music.",LW/2,ASK.y+73,16,WIN_TXT.note,'center');
    askEach(V,(c,j)=>{ const y=ASK.y+ASK.top+(j-ASKF)*askRow()+20;
      if(c.id==='chart'){ TS(c.name,ASK.x+50,y,21,WIN_TXT.gold,'left',true); TSfit({gentle:"Fewer notes, more time",normal:"As it's written",virtuoso:"The same notes, judged more closely"}[CHART],ASK.x+50,y+18,ASK.w-84,16,WIN_TXT.mp); return; }
      if(c.id==='free'){ const B=songBest(c.s.key);
        TS(c.name,ASK.x+50,y,21,WIN_TXT.title,'left',true);
        TS(c.s.kind+" · "+(B?"best "+Math.round(B.acc*100)+"% ("+accRank(B.acc)+")"+(B.chart?" "+chartWord(B):""):"no score yet"),ASK.x+50,y+18,16,B?WIN_TXT.mp:WIN_TXT.off,'left'); return; }
      if(c.id!=='song'){ TS(c.name,LW/2+12,y+9,22,WIN_TXT.title,'center',true); return; }
      TS(c.name,ASK.x+50,y,21,WIN_TXT.title,'left',true);
      TS("up to "+Math.round(practiceXp(1,c.song)*rxMul(CHART))+" EXP · "+(c.song.min||60)+" min",ASK.x+50,y+18,17,WIN_TXT.mp,'left'); });
    b.restore(); m.restore(); return;
  }
  if(ask.kind==='wait'){ const t=clockText();
    TS("Wait a while?",LW/2,ASK.y+32,30,WIN_TXT.title,'center',true);
    TS("It's "+t.h+":"+t.mm+" "+t.ap+".",LW/2,ASK.y+54,20,WIN_TXT.body,'center');
    TS("Let the time go by, to be somewhere when it opens.",LW/2,ASK.y+73,16,WIN_TXT.note,'center');
    askEach(V,(c,j)=>{ const y=ASK.y+ASK.top+(j-ASKF)*askRow()+23;
      if(c.id!=='wait'){ TS(c.name,LW/2+12,y,22,WIN_TXT.title,'center',true); return; }
      const at=(G.clock+c.h*60)%MIDNIGHT, hh=Math.floor(at/60), mm=String(Math.floor(at)%60).padStart(2,'0');
      TS(c.name,ASK.x+50,y,21,WIN_TXT.title,'left',true);
      TS("till "+(((hh+11)%12)+1)+":"+mm+" "+(hh<12?"AM":"PM"),ASK.x+ASK.w-30,y,18,WIN_TXT.mp,'right'); });
    b.restore(); m.restore(); return; }
  if(ask.kind==='dock'){
    TS("Under the dock...",LW/2,ASK.y+32,30,WIN_TXT.title,'center',true);
    TS("Something huge is moving down there.",LW/2,ASK.y+56,18,WIN_TXT.body,'center');
    askEach(V,(c,j)=>TS(c.name,LW/2+12,ASK.y+ASK.top+(j-ASKF)*askRow()+23,22,WIN_TXT.title,'center',true));
    b.restore(); m.restore(); return; }
  if(ask.kind==='folk'){
    TSfit(ask.q.title,LW/2,ASK.y+32,ASK.w-30,30,WIN_TXT.title,'center',true);
    TSfit(ask.q.sub,LW/2,ASK.y+56,ASK.w-30,18,WIN_TXT.body,'center');
    askEach(V,(c,j)=>TSfit(c.name,LW/2+12,ASK.y+ASK.top+(j-ASKF)*askRow()+23,ASK.w-60,22,WIN_TXT.title,'center',true));
    b.restore(); m.restore(); return; }
  const early=G.clock<=EARLY_BED, t=clockText();
  const off=saveOff();
  TS(off?SVW.diary:"Time for bed?",LW/2,ASK.y+32,30,WIN_TXT.title,'center',true);
  TS("It's "+t.h+":"+t.mm+" "+t.ap+".",LW/2,ASK.y+54,20,WIN_TXT.body,'center');
  TS(early?"Asleep by 10 PM: a free coffee in the morning!":"A night's sleep: she'll wake at 6 AM.",LW/2,ASK.y+73,17,early?WIN_TXT.good:WIN_TXT.note,'center');
  L.forEach((c,i)=>TS(c.name,LW/2+12,ASK.y+ASK.top+i*ASK.row+23,22,WIN_TXT.title,'center',true));
  b.restore(); m.restore();
}
let sleep=null;
/* nap: the time to wake at the same day (a nap), instead of the next morning */
function goToSleep(midnight,nap){
  sleep={phase:midnight?'yawn':'out', t:0, early:!midnight&&!nap&&G.clock<=EARLY_BED, nap:nap||0};
  padVec={x:0,y:0}; padId=null; btnHeld=false;
  G.scene='sleep'; G.msgT=0;
}
/* somewhere she can stand in the garden, just below the front door */
function doorstep(){
  for(let dy=24;dy<90;dy+=3) if(!solidAt(HOUSE_DOOR.x,HOUSE_DOOR.y+dy+9)) return {x:HOUSE_DOOR.x,y:HOUSE_DOOR.y+dy};
  return {x:HOUSE_DOOR.x,y:HOUSE_DOOR.y+40};
}
function wakeUp(){
  const before=season();
  G.day++; G.clock=WAKE_AT; ripenPlants(); restartTrack('battle');   /* a new day's first fight starts its theme fresh */
  MIN_BUFFS.forEach(([k])=>{ G[k]=0; });            /* (yesterday's clock, bait and chum have worn off) */
  prebakeBattle();                                 /* (a new season's battle backdrops, a new friend's shadows) */
  /* a night's sleep: everyone rested, and the pests have wandered off */
  everyoneUp().concat('kaitlyn').forEach(id=>{ const M=member(id); M.hp=M.maxhp; M.mp=memberMaxMp(id); });       /* (the friends at home too) */
  G.pests=[];
  /* friends hurt in battle are back on their feet after HURT_DAYS, and rejoin if there's room */
  const back=[];
  for(const id in G.allies){ const A=G.allies[id];
    if(A.hurtUntil&&A.hurtUntil<=G.day){ A.hurtUntil=0; A.hp=A.maxhp; A.mp=memberMaxMp(id);
      if(G.party.length<PARTY_MAX&&!G.party.includes(id)) G.party.push(id); back.push(PARTY_INFO[id].name); } }
  G.area='garden'; G.indoors=true; G.player.x=HOUSE.wake.x; G.player.y=HOUSE.wake.y; G.player.dir=4;   /* up beside the bed */
  G.player.moving=false; G.player.walkT=0; G.swim=false;
  preloadSeasonMaps();
  if(sleep.early) G.coffeeT=120000;                /* (early to bed: a free coffee) */
  wxMorning();
  saplingMorning();                                /* (63-sapling.js) */
  boardMorning();                                  /* (a new request on the town board) */
  if(sleep.ko){ G.player.hp=1; sleep.talk=sleep.ko; return; }          /* (knocked out yesterday: carriedHome, 12-battle.js) */
  sleep.talk=morningTalk({season:season()!==before?season():null,coffee:sleep.early,back});
}
/* ---------- her good morning ----------
   Waking in the morning, Kaitlyn says a line or two in the talk box: hello and the day's
   weather (or the new season), what's on (a festival today or tomorrow, Songday, a friend
   back on their feet), and her coffee if she went to bed early enough for it. Each part has
   several ways to say it (MORNING), picked at random, so it stays fresh. */
const oneOf=L=>L[Math.floor(Math.random()*L.length)];
const MORNING={
  hello:["Good morning!","Rise and shine!","Morning, garden!","*Stretch* Ahh, good morning!","Hello, new day!","Mmm, what a good sleep!"],
  season:{spring:"Spring is here! Everything's waking up, just like me.",summer:"Summer's here! Long, warm days in the garden, here I come!",
    fall:"Fall is here! Crunchy leaves and harvest time. My favorite!",winter:"Winter's here! Everything's so crisp and cozy."},
  wx:{
    sunny:["Not a cloud in the sky. The plants will love my songs today!","It's a gorgeous sunny day, perfect for singing to the garden.",
      "Look at all that sunshine! Let's make it a good one.","The sun's out and so am I. The garden's going to grow so well today!"],
    cloudy:["A little cloudy today, but that's cozy gardening weather.","Grey skies... nothing a happy tune can't brighten!",
      "A soft, cloudy morning. Nice and calm. Let's get growing!"],
    rain:["Listen to that rain! The garden's getting a big drink, so no watering for me.","It's raining, so the plants are all watered. Lucky me!",
      "Pitter patter... the rain's watering everything today. Maybe I'll go fishing!"],
    storm:["Whoa, a storm! The garden's watered, but the pests will be restless. Stay sharp!","Thunder and rain! The plants are happy, but I'd better watch for pests."],
    snow:["It snowed! Everything's so quiet and sparkly. The pests are staying in where it's warm.","A snow day! Bundle up... at least the pests are hiding from the cold."],
    fog:["It's so foggy out. Pests could be hiding anywhere, so I'll keep my eyes open.","Ooh, a misty morning. Kind of magical! I'll watch out for sneaky pests, though."]},
  festToday:["It's the {name} in town today! I can't wait!","Today's the {name}! I should head into town for the {contest}.",
    "The {name} is today! Town's going to be so lively. Let's go show them what I've got!","It's the {name} today! Everybody's down at the beach!"],
  festSoon:["The {name} is tomorrow! I'd better get ready for the {contest}.","Ooh, tomorrow's the {name}. Time to prepare!",
    "Just one more day till the {name}! I'm so excited."],
  songday:["And it's Songday! My songs are {pct}% stronger today.","It's Songday! My flute's feeling extra powerful today. Let's make some music!"],
  holiday:["It's a holiday! A perfect day to treat myself."],
  back:["{who} {is} feeling better! It's so good to have you back.","Look who's back on their feet! Welcome back, {who}!"],
  coffee:["Mmmm, time for my coffee. Early to bed really pays off!","First things first: coffee! Mmm, that's the good stuff.",
    "Ahh, a fresh cup of coffee. I feel like I could run all day!","Mmm, nothing beats a morning coffee after a good night's sleep."],
  cheer:["Let's make today amazing!","Okay, garden, here I come!","Today's going to be a great day.","Let's do this!"]};
function morningTalk(o){
  const fill=(t,v)=>t.replace(/\{(\w+)\}/g,(_,k)=>v[k]), k=wxKey(), wd=weekdayOf(G.day);
  const L=[], add=(text,face)=>L.push({say:'kaitlyn',face,text});
  const storm=k==='storm'||k==='fog';
  add((o.season?MORNING.season[o.season]:oneOf(MORNING.hello))+" "+oneOf(MORNING.wx[k]||MORNING.wx.sunny),
    o.season?'kaitlyn-amazed':storm?'kaitlyn-determined':oneOf(['kaitlyn-warm-smile','kaitlyn-big-smile']));
  const ft=festOf(G.day), fs=!ft&&festOf(G.day+1);
  if(ft||fs) add(fill(oneOf((ft?MORNING.festToday:MORNING.festSoon).filter(t=>((ft||fs).contest!==(ft||fs).name||!t.includes('{contest}'))&&(!ft||!/town|beach/i.test(t)||(ft.id==='derby')===t.includes('beach')))),ft||fs),      /* (not "the Harvest Fair! ...for the Harvest Fair.") */
    ft?'kaitlyn-amazed':'kaitlyn-big-smile');
  if(wd==='Songday') add(fill(oneOf(MORNING.songday),{pct:Math.round((SONGDAY_MUL-1)*100)}),'kaitlyn-grin');
  else if(wd==='Holiday'&&!ft) add(oneOf(MORNING.holiday),'kaitlyn-grin');
  if(o.back.length) add(fill(oneOf(MORNING.back),{who:listAnd(o.back),is:o.back.length>1?"are":"is"}),'kaitlyn-warm-smile');
  if(o.coffee) add(oneOf(MORNING.coffee),'kaitlyn-coffee');   /* (her frog mug: party/Kaitlyn/kaitlyn-portrait-coffee.jpg) */
  if(L.length<3&&Math.random()<0.5) L[L.length-1].text+=" "+oneOf(MORNING.cheer);
  return L;
}
/* a nap: the clock moves on, and everyone gets back half of what they're missing */
function napDone(){
  passTime(sleep.nap-G.clock);
  everyoneUp().forEach(id=>{ const M=member(id); M.hp+=Math.ceil((M.maxhp-M.hp)/2); M.mp+=Math.ceil((memberMaxMp(id)-M.mp)/2); });
  const t=clockText(); sleep.say="What a nice nap! It's "+t.h+":"+t.mm+" "+t.ap+".";
}
const SLEEP_FADE=900, SLEEP_NIGHT=1700, YAWN_WAIT=4200;
function updateSleep(dt){
  sleep.t+=dt;
  if(sleep.phase==='yawn'&&sleep.t>YAWN_WAIT) sleepNext();
  else if(sleep.phase==='out'&&sleep.t>SLEEP_FADE) sleepNext();
  else if(sleep.phase==='night'&&sleep.t>SLEEP_NIGHT) sleepNext();
  else if(sleep.phase==='in'&&sleep.t>SLEEP_FADE) sleepNext();
}
function sleepNext(){
  const next={yawn:'out',out:'night',night:'in',in:null}[sleep.phase];
  if(next==='night'&&!sleep.nap&&!sleep.ko&&dizzyNight()){ sleep=null; firstNight(); return; }      /* (something's out there: 50-dizzy.js) */
  if(next==='night'){ if(sleep.nap) napDone(); else wakeUp(); }    /* swap the day (or the hour) while the screen is dark */
  if(!next&&openingOn()){ sleep=null; opMorning(); return; }      /* (the opening's night: 48-opening.js) */
  if(!next){ G.scene='world'; const talk=sleep.talk; if(talk) playStory(talk); else say(sleep.say); sleep=null; autoSave(true); return; }   /* (a morning: her good morning, 'story') */
  sleep.phase=next; sleep.t=0;
}
/* a tap or key during the yawn skips straight to bed */
function sleepTap(){ if(sleep&&sleep.phase==='yawn') sleepNext(); }
function drawSleep(){
  const ph=sleep.phase;
  if(ph==='night'){
    m.setTransform(1,0,0,1,0,0); m.fillStyle='#0d1410'; m.fillRect(0,0,SCR_W*SC,SCREEN_H*SC);
    const z='Zzz'.slice(0,1+Math.floor(sleep.t/350)%3);
    T(z,SCR_W/2,SCREEN_H*0.44,48,'#c9d4f0','center',true);
    T(SEASON_NAME[season()]+' '+dayOfSeason(),SCR_W/2,SCREEN_H*0.44+40,26,'#8a96b8','center');
    return;
  }
  drawWorld();
  if(ph==='yawn') drawYawn();
  const a=ph==='out'?sleep.t/SLEEP_FADE:ph==='in'?1-sleep.t/SLEEP_FADE:0;
  if(a>0){ m.setTransform(1,0,0,1,0,0); m.globalAlpha=clamp(a,0,1);
    m.fillStyle='#0d1410'; m.fillRect(0,0,SCR_W*SC,SCREEN_H*SC); m.globalAlpha=1; }
}
/* her portrait and a sleepy line, over the bottom of the garden view */
function drawYawn(){
  const {x,w}=TALK_BOX, Y=talkLay(), h=Y.h, fw=Y.fw, tv=WIDE, y=VIEW_H-h-12;     /* along the bottom of the garden view (the talk box's measurements: 16-story.js) */
  wipeBuf();
  colOn(); scrim(.35);
  panel(x,y,w,h);
  b.fillStyle='rgba(10,15,42,.55)'; b.beginPath(); b.roundRect(x+9,y+9,fw,h-18,4); b.fill();
  const PT=typeof nbFaceFor==='function'&&nbFaceFor('kaitlyn')||kaitImg(IMG_PT,'pt');
  if(PT.complete&&PT.naturalWidth){
    const ph=h-22, pw=ph*PT.naturalWidth/PT.naturalHeight;
    b.save(); b.beginPath(); b.rect(x+9,y+9,fw,h-18); b.clip(); b.imageSmoothingEnabled=true;
    b.drawImage(PT,x+9+(fw-pw)/2,y+11,pw,ph); b.restore();
  }
  blit();
  TS("Kaitlyn",x+Y.tx,y+(tv?30:28),tv?Y.name:22,WIN_TXT.gold,'left',true);
  TS("*Yawn*",x+Y.tx,y+(tv?64:56),tv?wpx(19):30,WIN_TXT.title,'left',true);
  TS("Ohhhh I'm so sleepy!",x+Y.tx,y+(tv?96:82),tv?wpx(16.5):27,WIN_TXT.title,'left');
  if(Math.floor(G.t/500)%2===0) TS("tap to sleep",x+w-12,y+h-10,tv?wpx(11):17,WIN_TXT.dim,'right');
}
