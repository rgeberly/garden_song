/* ================================================================
   INPUT
   ================================================================ */
const keys={};
/* rhythm lanes: H J K L (number keys and arrows also work) */
const KEYLANE={'h':0,'j':1,'k':2,'l':3,'1':0,'2':1,'3':2,'4':3,
  'arrowleft':0,'arrowdown':1,'arrowup':2,'arrowright':3};
/* outside the rhythm game: J / Space / Enter accept, H / Esc cancel, WASD or arrows move */
const isOk=k=>k===' '||k==='enter'||k==='j';
const isBack=k=>k==='escape'||k==='h';
const isUp=k=>k==='arrowup'||k==='w', isDown=k=>k==='arrowdown'||k==='s';
const isLeft=k=>k==='arrowleft'||k==='a', isRight=k=>k==='arrowright'||k==='d';
/* each key as it's bound (Settings > Controls, 74-controls.js: ctlKey; while a new one's being picked, ctlCapture takes it);
   keyWas: what a held key went down as, so it comes up as the same */
const keyAs=k=>typeof ctlKey==='function'?ctlKey(k):k, keyWas={};
addEventListener('keydown',e=>{ const raw=e.key.toLowerCase();
  if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(raw)) e.preventDefault();
  if(typeof ctlCapture==='function'&&ctlCapture(raw,e)){ e.preventDefault(); return; }
  const k=keyWas[raw]||(keyWas[raw]=keyAs(raw));
  initAudio(); if(!keys[k]){ onPress(k); if(isUp(k)||isDown(k)||isLeft(k)||isRight(k)){ heldKey=k; heldRep=PAD_DELAY; } } keys[k]=true; });
addEventListener('keyup',e=>{ const raw=e.key.toLowerCase(), k=keyWas[raw]||keyAs(raw); delete keyWas[raw]; keys[k]=false; if(k===heldKey) heldKey=null;
  if(G.scene==='rhythm'&&k in KEYLANE) laneUp(KEYLANE[k]); });
const touches={};
/* pointer position in the scene's own coordinates (see sceneOff), plus hy: where it is
   in the HUD/deck layout, which sits hudOff() lower than its 300..480 coordinates */
function cpos(e){ const r=cv.getBoundingClientRect();
  const y=(e.clientY-r.top)/r.height*SCREEN_H;
  const x=(e.clientX-r.left)/r.width*SCR_W;                 /* (rx: across the whole screen; x: across the scene, the column when it's wide) */
  return {x:x-(G.scene==='world'?0:sideX()), y:y-sceneOff(), hy:y-hudOff(), rx:x}; }
cv.addEventListener('pointerdown',e=>{ e.preventDefault(); initAudio();
  if(AC&&AC.state==='suspended')AC.resume();
  const p=cpos(e); touches[e.pointerId]=p;
  if(!deckTouch(p.rx,p.hy,e.pointerId)){ onTouch(p.x,p.y,e.pointerId,p.hy); p.map=mapFree()&&p.hy<(WIDE?VIEW_H:HUD_Y); }      /* (map: a finger on the map itself, to look about or pinch) */
  try{cv.setPointerCapture(e.pointerId);}catch(_){} });
cv.addEventListener('pointermove',e=>{ if(touches[e.pointerId]){ const p=cpos(e);
  touches[e.pointerId].x=p.x; touches[e.pointerId].y=p.y; onTouchMove(p.x,p.y,e.pointerId,p.hy,p.rx);} });
function endT(e){ if(touches[e.pointerId]){ onTouchEnd(e.pointerId); delete touches[e.pointerId]; } }
cv.addEventListener('pointerup',endT); cv.addEventListener('pointercancel',endT);

const PAD={cx:66,cy:420,r:46}, BTN={cx:297,cy:420,r:39}, BTNB={cx:228,cy:448,r:26},
      SYS={x:318,y:307,w:36,h:27};
/* (wide: the pad low on the left, the buttons low on the right, the menu button at the end of the slim HUD) */
function placeControls(){
  Object.assign(PAD,WIDE?{cx:72,cy:384}:{cx:66,cy:420}); Object.assign(BTN,WIDE?{cx:SCR_W-60,cy:376}:{cx:297,cy:420}); Object.assign(BTNB,WIDE?{cx:SCR_W-132,cy:404}:{cx:228,cy:448});
  Object.assign(SYS,WIDE?{x:SCR_W-33,y:VIEW_H+3,w:27,h:20}:{x:318,y:307,w:36,h:27});
}
placeControls();
let padVec={x:0,y:0}, padId=null, btnHeld=false, btnBHeld=false;
/* The deck's pad and buttons, in any scene that shows them (hy in HUD coordinates).
   In the garden the pad walks and A acts; elsewhere the pad works like the arrow keys
   (held, it repeats), A like J / Enter and B like H / Esc. Returns true if it took the
   touch. Outside the garden the rest of the deck is dead space, so a tap there can't
   reach a menu row hidden under it. */
function deckTouch(x,hy,id){
  if(deckGone()) return false;
  if(!ctrlOn()&&(WIDE||G.scene!=='world')) return false;     /* the garden HUD's pad works with a mouse too */
  if(Math.hypot(x-PAD.cx,hy-PAD.cy)<PAD.r+26){ padId=id; setPad(x,hy); return true; }
  if(Math.hypot(x-BTNB.cx,hy-BTNB.cy)<BTNB.r+8){ btnBHeld=true; onPress('escape'); return true; }
  if(Math.hypot(x-BTN.cx,hy-BTN.cy)<BTN.r+18){ btnHeld=true;
    if(G.scene==='world'){ if(!midChange()) interact(); } else onPress('enter'); return true; }
  return !WIDE&&G.scene!=='world'&&hy>LH-DECK_H;
}
/* outside the garden, a held pad direction presses that arrow, then repeats */
const PAD_DELAY=380, PAD_EVERY=140;
let padDir=null, padRep=0;
/* ...and so does a held arrow key (or WASD) in a menu (keyRepeat, from the main loop) */
let heldKey=null, heldRep=0;
function keyRepeat(dt){
  if(!heldKey||!keys[heldKey]||!MENU_SCENES.includes(G.scene)) return;
  if((heldRep-=dt)<=0){ heldRep=PAD_EVERY; onPress(heldKey); }
}
function padRepeat(dt){
  let d=null;
  if(padId!==null&&G.scene!=='world'&&ctrlOn()&&(padVec.x||padVec.y))
    d=Math.abs(padVec.x)>Math.abs(padVec.y)?(padVec.x>0?'arrowright':'arrowleft'):(padVec.y>0?'arrowdown':'arrowup');
  if(d!==padDir){ padDir=d; padRep=PAD_DELAY; if(d) onPress(d); }
  else if(d&&(padRep-=dt)<=0){ padRep=PAD_EVERY; onPress(d); }
}
/* ---- the menus' own clicks ----
   Each key or tap is looked at before and after. If it played no sound of its own but
   changed a menu's tab, opened or closed something, or moved the cursor, the matching
   click plays (menu_tab, menu_confirm, menu_cancel, menu_move). */
const MENU_SCENES=['title','menu','shop','sys','battle','ask','levelup','calendar','map'];
function menuState(){
  const s=G.scene, J=JSON.stringify; let tab='',cur='',depth=0,step=0;     /* step: a battle's member picking */
  if(s==='sys'){ const picking=sys.focus==='who';
    tab=J([sys.tab,picking?0:sys.who,sys.cat||'']); cur=J([sys.idx,sys.top,picking?sys.who:-1,sys.eq&&sys.eq.idx,sys.pick&&sys.pick.idx,sys.ask&&sys.ask.idx,sys.loreSel&&sys.loreSel.k,sys.loreMove]);
    depth=(sys.focus==='tabs'?0:picking?1:2)+!!sys.lore+!!sys.loreSel+!!sys.cat+(sys.held!=null)+!!sys.eq+!!sys.pick+!!sys.ask; }
  else if(s==='shop'){ tab=J(shop.tab); cur=J([shop.idx,shop.top,shop.cIdx,shop.qty]); depth=shop.confirm?1:0; }
  else if(s==='menu'){ cur=J([menu.idx,menu.ask&&menu.ask.n]); depth=menu.ask?1:0; }
  else if(s==='title'){ cur=J(TM.idx); depth=(TM.mode==='main'?0:1)+!!TM.ask; }
  else if(s==='ask'&&ask){ cur=J(ask.idx); depth=ask.mode?1:0; }
  else if(s==='battle'&&B){ cur=J([B.idx,B.sub,B.tgt&&B.tgt.i]); depth=(B.menu==='cmd'?0:1)+!!B.tgt+!!B.inspect; step=B.inputAt+(B.turn==='player'?0:99); }
  return {scene:s,tab,cur,depth,step};
}
function menuClick(k,run){
  const n=sndN, a=menuState(); run();
  if(sndN!==n) return;                       /* it made its own sound */
  const b=menuState(), menuish=s=>MENU_SCENES.includes(s);
  if(a.scene!==b.scene){
    if(a.scene==='title') sfxAt('menu_confirm');                /* into the game */
    else if(b.scene==='calendar') sfxAt('menu_confirm');
    else if(a.scene==='calendar') sfxAt('menu_cancel');
    else if(a.scene==='world'&&(b.scene==='sys'||b.scene==='shop'||b.scene==='menu')) sfxAt('menu_confirm');
    else if(b.scene==='world'&&(a.scene==='sys'||a.scene==='shop'||a.scene==='menu'||a.scene==='ask')) sfxAt(k&&isOk(k)?'menu_confirm':'menu_cancel');
    return; }
  if(!menuish(b.scene)) return;
  if(a.tab!==b.tab) sfxAt('menu_tab');
  else if(b.step>a.step) sfxAt('menu_confirm');               /* a move picked: on to the next one */
  else if(b.depth>a.depth) sfxAt('menu_confirm');
  else if(b.depth<a.depth) sfxAt('menu_cancel');
  else if(a.cur!==b.cur) sfxAt('menu_move');
}
/* while she's changing (35-boutique.js) nothing opens over her: a press on A in front of the armoire opened the Wardrobe again, the change under it waiting
   for it to shut (the user, Dec 31) */
const midChange=()=>G.scene==='world'&&!!G.changing&&changingHere();
const onPress=k=>{ if(!midChange()) menuClick(k,()=>pressKey(k)); };
const onTouch=(x,y,id,hy)=>{ if(!midChange()) menuClick(null,()=>touchAt(x,y,id,hy)); };
function touchAt(x,y,id,hy){
  if(G.scene==='title'){ if(!titleWoken){ titleMusic(); return; } titleTouch(x,y); return; }
  if(G.scene==='rhythm'){ rhythmTouch(x,y,id); return; }
  if(G.scene==='battle'){ battleTouch(x,y); return; }
  if(G.scene==='menu'){ menuTouch(x,y,id); return; }
  if(G.scene==='shop'){ shopTouch(x,y); return; }
  if(G.scene==='sys'){ sysTouch(x,y); return; }
  if(G.scene==='calendar'){ calendarTouch(x,y); return; }
  if(G.scene==='map'){ mapTouch(x,y); return; }                 /* (Kaitlyn's map: 106-world-map.js) */
  if(G.scene==='calib'){ calibTouch(x,y); return; }
  if(G.scene==='cooking'){ ckTouch(x,y); return; }          /* (54-cooking.js) */
  if(G.scene==='yard'){ yardTouch(x,y); return; }
  if(G.scene==='fest'){ fzTouch(x,y); return; }                 /* (a festival's contest: 97-festivals.js) */
  if(G.scene==='fishwall'){ fishWallTouch(x,y); return; }      /* (Cap'n's Record Wall: 70-fish-wall.js) */          /* (Big Bro's Backyard: 67-backyard.js) */
  if(G.scene==='boutique'){ boutiqueTouch(x,y); return; }
  if(G.scene==='sleep'){ sleepTap(); return; }
  if(G.scene==='ask'){ askTouch(x,y); return; }
  if(G.scene==='story'){ if(story&&story.quit) memoryTouch(x,y); else storyTap(); return; }
  if(G.scene==='levelup'){ levelUpTap(); return; }
  if(G.scene==='fishing'){ fishTouch(x,y,id); return; }
  if(G.scene==='world'&&x>SYS.x&&x<SYS.x+SYS.w&&hy>SYS.y&&hy<SYS.y+SYS.h) openSys();
  else if(G.scene==='world'&&onClock(x,y)) askWait();          /* (the clock: wait a while, 14-daytime.js) */
}
/* two fingers on the map (not on the pad or a button): pinch to zoom. One looks about: lookFinger, 06-overworld.js */
let pinch=null;
function pinchMove(){
  const L=mapFree()?Object.values(touches).filter(t=>t.map):[];
  if(L.length!==2){ pinch=null; return; }
  const d=Math.hypot(L[0].x-L[1].x,L[0].y-L[1].y); if(pinch&&pinch>20&&d>20) zoomBy(d/pinch); pinch=d;
}
cv.addEventListener('wheel',e=>{ if(G.scene!=='world') return; e.preventDefault(); if(!mapFree()) return; zoomBy(Math.exp(-clamp(e.deltaY*(e.deltaMode===1?33:1),-240,240)*0.0011)); },{passive:false});
function onTouchMove(x,y,id,hy,rx=x){
  pinchMove();
  if(padId===id) setPad(rx,hy);
  if(G.scene==='rhythm') rhythmMove(x,y,id);
  if(G.scene==='fishing') fishMove(x,y,id);
  if(G.scene==='menu') menuMove(x,y,id);
}
function onTouchEnd(id){
  pinch=null;
  if(padId===id){ padId=null; padVec={x:0,y:0}; }
  btnHeld=false; btnBHeld=false;
  if(G.scene==='fishing') fishUp(id);
  if(G.scene==='menu') menuUp(id);
  if(G.scene==='rhythm') rhythmRelease(id);
  if(G.scene==='cooking') ckRelease();
  if(G.scene==='yard') yardRelease(); if(G.scene==='fest') fzRelease();
}
/* the pad's direction, and how far it's pushed (padAmp, 0 just past the dead zone to 1
   near the rim): boots and coffee only kick in as it's pushed further */
let padAmp=0;
function setPad(x,y){ const dx=x-PAD.cx,dy=y-PAD.cy,mm=Math.hypot(dx,dy)||1;
  padVec = mm>7?{x:dx/mm,y:dy/mm}:{x:0,y:0};
  padAmp = clamp((mm-7)/(PAD.r*0.8-7),0,1); }
function pressKey(k){
  if((k==='pageup'||k==='pagedown')&&G.scene!=='title'&&G.scene!=='world'&&G.scene!=='rhythm'){ gpShoulder(k==='pageup'?-1:1,true); return; }   /* (a page up or down any list, as L2 / R2) */
  if(G.scene==='title'&&!titleWoken){ initAudio(); titleMusic(); }    /* the first press wakes the music */
  else if(G.scene==='title') titleKey(k);
  else if(G.scene==='world'&&(isOk(k)||k==='e')) interact();
  else if(G.scene==='world'&&k==='m') openSys();
  else if(G.scene==='world'&&k==='t') askWait();
  else if(G.scene==='world'&&k==='c') openCalendar();
  else if(G.scene==='world'&&k==='n') openMap();
  else if(G.scene==='world'&&k==='b') walkBarsToggle();                /* (137-walk-bars.js) */
  else if(mapFree()&&(k==='='||k==='+')) zoomBy(1.1);
  else if(mapFree()&&(k==='-'||k==='_')) zoomBy(1/1.1);
  else if(mapFree()&&k==='0') setZoom(1);
  else if(G.scene==='menu') menuKey(k);
  else if(G.scene==='shop') shopKey(k);
  else if(G.scene==='sys') sysKey(k);
  else if(G.scene==='calendar') calendarKey(k);
  else if(G.scene==='map') mapKey(k);
  else if(G.scene==='calib') calibKey(k);
  else if(G.scene==='cooking') ckKey(k);
  else if(G.scene==='yard') yardKey(k);
  else if(G.scene==='fest') fzKey(k);
  else if(G.scene==='fishwall') fishWallKey(k);
  else if(G.scene==='boutique') boutiqueKey(k);
  else if(G.scene==='battle') battleKey(k);
  else if(G.scene==='rhythm') rhythmKey(k);
  else if(G.scene==='sleep'&&(isOk(k)||k==='e')) sleepTap();
  else if(G.scene==='ask') askKey(k);
  else if(G.scene==='story'&&story&&(story.quit||isBack(k))) memoryKey(k);          /* (Back in a memory: stop it? 16-story.js) */
  else if(G.scene==='story'&&(isOk(k)||k==='e')) storyTap();
  else if(G.scene==='levelup'&&isOk(k)) levelUpTap();
  else if(G.scene==='fishing') fishKey(k);
}
