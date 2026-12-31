/* ================================================================
   TITLE + LOOP
   ================================================================ */
/* The title: a sunrise. The sky lightens from deep blue to morning, the stars fade and
   the sun climbs over the horizon, warming the scene below. The scene is the title
   picture (assets/scenes/title.jpg), over a drawn sky, once it has loaded. */
const TITLE_RISE=11000, TITLE_HORIZON=0.5;     /* how long the sunrise takes (ms); where the horizon is */
/* where the light comes from in the title picture (shares of its width and height) */
const TITLE_SUN={x:0.88,y:0.62}, TITLE_SUN_WIDE={x:0.74,y:0.47};
let titleT0=null, TITLE_IMG=null;
function titleImg(){
  const k=hasWidePic('title')?'title_wide':'title'; if(!TITLE_IMG||TITLE_IMG.k!==k){ TITLE_IMG=fetchImg('assets/scenes/'+k+'.jpg'); TITLE_IMG.k=k; }
  return TITLE_IMG.complete&&TITLE_IMG.naturalWidth?TITLE_IMG:null;
}
/* the logo (logo or logo frame in the art folder, as assets/sprites/logo.png): with the
   words in it, or a frame the words are written over; plain gold words until then */
let LOGO_IMG=null;
function logoImg(){
  if(typeof TITLE_LOGO==='undefined'||!TITLE_LOGO) return null;
  if(!LOGO_IMG) LOGO_IMG=fetchImg('assets/sprites/logo.png');
  return LOGO_IMG.complete&&LOGO_IMG.naturalWidth?LOGO_IMG:null;
}
const LOGO_W=320;                 /* how wide the logo is drawn (logical px), at most */
/* the title's entrance: the scene fades up from black (TITLE_FADE ms), then the logo rises
   into the sky with the sun (starting LOGO_DELAY ms in, over LOGO_RISE ms) to settle with
   its middle LOGO_Y of the way down the screen */
const TITLE_FADE=3000, LOGO_DELAY=1200, LOGO_RISE=4000, LOGO_Y=0.27;
const mixCol=(a,z,k)=>{ const A=parseInt(a.slice(1),16), Z=parseInt(z.slice(1),16), c=sh=>Math.round(((A>>sh)&255)*(1-k)+((Z>>sh)&255)*k);
  return 'rgb('+c(16)+','+c(8)+','+c(0)+')'; };
function drawTitle(){
  if(titleT0===null) titleT0=G.t;
  const top=BAND_TOP(), bot=BAND_BOT(), H=bot-top, hy=top+H*TITLE_HORIZON;
  const raw=clamp((G.t-titleT0)/TITLE_RISE,0,1), k=raw*raw*(3-2*raw);    /* eased */
  /* on a wide screen its wide painting (scenes wide/title), a little closer and held at its left, so she stands clear of the menu */
  const wide=hasWidePic('title'), im=titleImg(), X0=FX0(), S=wide?TITLE_SUN_WIDE:TITLE_SUN;
  /* the picture covers the scene; the sun's glow and rays come from its bright spot */
  let pic=null, sunX=LW*0.66, sunY=hy+26-k*96;
  if(im){ const r=im.naturalWidth/im.naturalHeight, h=wide?Math.max(H,SCR_W/r)*1.12:Math.max(H,LW/r), w=h*r;
    pic=wide?{x:Math.min(X0,X0+SCR_W-w*0.745),y:top+(H-h)*0.7,w,h}:{x:(LW-w)/2,y:top+(H-h)/2,w,h}; sunX=pic.x+w*S.x; sunY=pic.y+h*S.y+(1-k)*24; }
  /* the sky: night blue to dawn pink to morning */
  const sky=b.createLinearGradient(0,top,0,hy);
  sky.addColorStop(0,mixCol('#141a44','#78b8ec',k)); sky.addColorStop(0.65,mixCol('#4a3a78','#bcdcf0',k));
  sky.addColorStop(1,mixCol('#e8784a','#fff0c8',k));
  b.fillStyle=sky; b.fillRect(X0,top,SCR_W,hy-top+2);
  /* the last stars */
  for(let i=0;i<34;i++){ const x=(i*97.1)%LW, y=top+((i*53.7)%(H*0.42));
    b.globalAlpha=Math.max(0,1-k*2.2)*(0.5+0.5*Math.sin(G.t/400+i)); px(b,x,y,1.5,1.5,'#ffffff'); }
  b.globalAlpha=1;
  /* the sun and its glow */
  const glow=b.createRadialGradient(sunX,sunY,4,sunX,sunY,190);
  glow.addColorStop(0,'rgba(255,240,200,'+(0.55+0.3*k)+')'); glow.addColorStop(0.25,'rgba(255,200,120,'+(0.35*(1-k*0.4))+')');
  glow.addColorStop(1,'rgba(255,170,100,0)');
  b.fillStyle=glow; b.fillRect(X0,top,SCR_W,H);
  b.fillStyle=mixCol('#ffb070','#fff6dc',k); b.beginPath(); b.arc(sunX,sunY,20,0,7); b.fill();
  /* soft clouds drifting by, pink at first */
  b.fillStyle=k<0.5?'rgba(255,190,200,.45)':'rgba(255,255,255,.55)';
  for(let i=0;i<4;i++){ const cx=((G.t*0.004+i*120)%(LW+160))-80, cy=top+40+i*26;
    b.beginPath(); b.ellipse(cx,cy,38,8,0,0,7); b.fill(); b.beginPath(); b.ellipse(cx+20,cy-5,22,7,0,0,7); b.fill(); }
  if(im){
    /* the picture, covering the scene; it's dark before the sun is up */
    b.save(); b.imageSmoothingEnabled=true; b.drawImage(im,pic.x,pic.y,pic.w,pic.h); b.restore();
  }
  /* before sunrise everything is in shadow; the warm light comes up with the sun */
  b.save(); b.globalCompositeOperation='multiply'; b.globalAlpha=(1-k)*0.55;
  b.fillStyle='#3a3a78'; b.fillRect(X0,top,SCR_W,H); b.restore();
  b.save(); b.globalCompositeOperation='screen'; b.globalAlpha=0.35*Math.sin(Math.PI*Math.min(1,k*1.3));
  const warm=b.createRadialGradient(sunX,sunY,10,sunX,sunY,SCR_W); warm.addColorStop(0,'#ffb060'); warm.addColorStop(1,'rgba(255,176,96,0)');
  b.fillStyle=warm; b.fillRect(X0,top,SCR_W,H); b.restore();
  /* rays once it's up */
  if(k>0.35){ b.save(); b.globalCompositeOperation='screen'; b.globalAlpha=(k-0.35)*0.15;
    for(let i=0;i<9;i++){ const a=Math.PI*(0.62+i*0.11)+Math.sin(G.t/3000+i)*0.02;
      b.fillStyle='#fff2c8'; b.beginPath(); b.moveTo(sunX,sunY);
      b.lineTo(sunX+Math.cos(a-0.03)*600,sunY+Math.sin(a-0.03)*600); b.lineTo(sunX+Math.cos(a+0.03)*600,sunY+Math.sin(a+0.03)*600); b.fill(); }
    b.restore(); }
  const dawn=clamp((G.t-titleT0)/TITLE_FADE,0,1);
  if(dawn<1){ b.fillStyle='rgba(0,0,0,'+(1-dawn)+')'; b.fillRect(X0,top,SCR_W,H); }
  /* a dark band behind the words at the bottom */
  const fade=b.createLinearGradient(0,bot-110,0,bot); fade.addColorStop(0,'rgba(10,16,12,0)'); fade.addColorStop(1,'rgba(10,16,12,.7)');
  b.fillStyle=fade; b.fillRect(X0,bot-110,SCR_W,110);
  if(titleWoken) drawTitleMenuBack(bot);
  /* the logo rises into the sky as the sun comes up, fading in as it goes */
  const lk=clamp((G.t-titleT0-LOGO_DELAY)/LOGO_RISE,0,1), le=1-Math.pow(1-lk,3), lg=logoImg();
  const lcy=top+H*LOGO_Y+(1-le)*40;          /* where the logo's middle is */
  if(lg&&TM.mode!=='slots'){ const lw=Math.min(LOGO_W,lg.naturalWidth/SC), lh=lw*lg.naturalHeight/lg.naturalWidth;
    b.save(); b.globalAlpha=le; b.imageSmoothingEnabled=true; b.drawImage(lg,180-lw/2,lcy-lh/2,lw,lh); b.restore(); }
  blit();
  m.globalAlpha=le;
  if((!lg||TITLE_LOGO==='frame')&&TM.mode!=='slots'){ const cy=lcy-20;
    TO("Sunshine",180,cy,54,'#ffcf3a','center',true,2);
    TO("Song",180,cy+40,54,'#ffcf3a','center',true,2); }
  m.globalAlpha=1;
  if(titleWoken) drawTitleMenuWords(bot);
  else if(Math.floor(G.t/500)%2===0) TS(padOn()?"♪  PRESS TO START  ♪":"♪  TAP TO START  ♪",180,bot-36,28,'#f7f0dc','center',true);
  TS(padOn()?(AC&&AC.state==="running"?TITLE_PAD():"For sound, tap the screen or press any key once"):IS_TOUCH?"move: stick    act: A    back: B":TITLE_KEYS(),
    180,bot-16,20,'#b8d0b0','center');
}
/* ---------- the title's menu ----------
   Once the music is awake: New Game, Load Game (it opens on the one played last), Settings and
   Backups (games to and from files). New, load and the files open the slot list (TM.mode
   'slots', TM.for which: 'new', 'load', 'copy', 'file'), where a slot that's already in use asks before it's started
   over (TM.ask). */
let TM={mode:'main',idx:0,ask:null,for:null,err:null};
function titleItems(){
  const L=[], any=SLOTS.some(s=>s);
  if(TM.mode==='backups'){ if(any) L.push({id:'copy',name:SFW.copy}); L.push({id:'bring',name:SFW.bring},{id:'back',name:"Back"}); return L; }
  L.push({id:'new',name:"New Game"});
  if(any) L.push({id:'load',name:"Load Game"});
  L.push({id:'settings',name:"Settings"},{id:'backups',name:"Backups"});
  if(!sfAlone()&&!/[?&]player\b/.test(location.search)&&(SF.install||SF.ios)) L.push({id:'install',name:SFW.install});      /* (139-save-file.js) */
  return L;
}
const TBTN={x:70,w:220,h:32,step:40};
const tbtnY=(bot,i,n)=>bot-34-(n-i)*TBTN.step;
const TSLOT={x:20,w:320,row:46,top:40};          /* (six slots and Back: Dec 31) */
const tslotY=bot=>bot-34-(TSLOT.top+(SAVE_SLOTS+1)*TSLOT.row+10);
const TASK={x:40,w:280,h:120};
const taskY=bot=>tslotY(bot)+40;
function titleKey(k){
  if(TM.ask){
    if(isUp(k)||isDown(k)||isLeft(k)||isRight(k)) TM.ask.idx=1-TM.ask.idx;
    else if(isOk(k)){ const q=TM.ask, yes=q.idx===0; TM.ask=null; titleAnswer(q,yes); }
    else if(isBack(k)) TM.ask=null;
    return; }
  TM.note=null; const n=TM.mode!=='slots'?titleItems().length:SAVE_SLOTS+1;
  if(isUp(k)) TM.idx=(TM.idx+n-1)%n;
  else if(isDown(k)) TM.idx=(TM.idx+1)%n;
  else if(isOk(k)) titlePick(TM.idx);
  else if(isBack(k)&&TM.mode!=='main') titleBack();
}
function titleTouch(x,y){
  const bot=BAND_BOT();
  if(TM.ask){ const Y=taskY(bot);
    if(y>Y+TASK.h-46&&y<Y+TASK.h-10&&x>TASK.x&&x<TASK.x+TASK.w){ const yes=x<TASK.x+TASK.w/2, q=TM.ask; TM.ask=null; titleAnswer(q,yes); }
    else TM.ask=null;
    return; }
  if(TM.mode!=='slots'){ const L=titleItems();
    L.forEach((it,i)=>{ const Y=tbtnY(bot,i,L.length); if(x>TBTN.x&&x<TBTN.x+TBTN.w&&y>Y&&y<Y+TBTN.h){ TM.idx=i; titlePick(i); } });
    return; }
  const Y=tslotY(bot), j=Math.floor((y-Y-TSLOT.top)/TSLOT.row);
  if(x>TSLOT.x&&x<TSLOT.x+TSLOT.w&&j>=0&&j<=SAVE_SLOTS){ TM.idx=j; titlePick(j); }
  else titleBack();
}
function titlePick(i){
  TM.err=null;
  if(TM.mode!=='slots'){ const it=titleItems()[i]; if(!it) return;
    sfxAt('menu_confirm');
    if(titleDo(it.id)) return;                                             /* (settings, backups, install: 143-saving.js) */
    const empty=SLOTS.findIndex(s=>!s), used=SLOTS.findIndex(s=>s);
    TM={mode:'slots',for:it.id,ask:null,idx:it.id==='new'?Math.max(0,empty):SLOTS[lastSlot-1]?lastSlot-1:Math.max(0,used)};      /* (Load Game: on the one played last) */
    return; }
  if(i===SAVE_SLOTS){ titleBack(); return; }          /* Back */
  const n=i+1, used=!!SLOTS[i];
  if(TM.for==='copy'){ if(used) titleCopy(n); else sfxAt('cant_do_that'); return; }
  if(TM.for==='load'){ if(used) titleLoad(n); else sfxAt('cant_do_that'); return; }
  if(used){ TM.ask={n,idx:1}; return; }                                    /* start over in a used slot? */
  slotChosen(n);
}
/* ---------- a black transition ----------
   The screen fades to black (FT_OUT), work() runs (it may change the scene), and it stays
   black until ready() says everything it needs has loaded (at least FT_HOLD); the first
   frame of the new scene is drawn under the black, then it fades in (FT_IN). */
const FT_OUT=280, FT_HOLD=250, FT_IN=380;
let FT=null;
function fadeThrough(work,ready){
  if(FT) return;
  FT={t:0,phase:'out',work,ready:ready||(()=>true),from:G.scene}; }
function drawFade(dt){
  if(!FT) return; const d=Math.min(dt,40); FT.t+=d; let a=1;
  if(FT.phase==='out'){ a=Math.min(1,FT.t/FT_OUT); if(FT.t>=FT_OUT){ FT.work(); FT.target=G.scene; G.scene='fade'; FT.phase='hold'; FT.t=0; } }
  else if(FT.phase==='hold'){ if(FT.t>=FT_HOLD&&FT.ready()){ G.scene=FT.target; FT.phase='in'; FT.t=0; } }
  else { a=1-FT.t/FT_IN; if(a<=0){ FT=null; return; } }
  m.save(); m.setTransform(1,0,0,1,0,0); m.fillStyle='rgba(0,0,0,'+a+')'; m.fillRect(0,0,m.canvas.width,m.canvas.height); m.restore();
  /* still waiting for something to arrive: say so, rather than a plain black screen */
  if(FT&&FT.phase==='hold'&&FT.t>700){ const dots='.'.repeat(1+Math.floor(FT.t/400)%3);
    TDots("Loading",dots.length,DRAW_W/2,SCREEN_H*0.5,WIDE&&typeof wpx==='function'?wpx(13):22,'#cfe0c4');
    if(FT.t>12000) T("Still loading: check your connection",DRAW_W/2,SCREEN_H*0.5+26,WIDE&&typeof wpx==='function'?wpx(10.5):15,'#9fb2c6','center'); }
}
/* is the garden (or wherever she is) ready to show: its painting and the sprites */
const imgReady=im=>!im||(im.complete&&im.naturalWidth>0);
/* wherever she is: the house, the garden's painting, or a place's painting with its walls and
   ways in and out (a saved game can open on the mountain or in the forest) */
function areaReady(){
  if(typeof styleReady==='function'&&typeof STYLE_SETS!=='undefined'&&!styleReady(styleFirst())) return false;          /* (her outfit, on the map's and the battle's pictures of her: 36-style.js) */
  if(G.indoors||!PLACES[G.area]) return imgReady(houseImg())&&propsReady('house')&&frontReady('house');      /* (the house: the garden, indoors) */
  const walls=typeof PLACE_COLS==='undefined'||!PLACE_COLS.includes(G.area)||!!placeCol(G.area);
  const zones=typeof AREA_ZONES==='undefined'||!AREA_ZONES[G.area]||!!AREA_ZONE[G.area];
  return !!placeImg(G.area)&&walls&&zones&&propsReady(propKey(G.area))&&frontReady(placeMapKey(G.area)||G.area)&&fallsReady(G.area)&&folkReady(G.area)&&(!openingOn()||opArtIn())&&(G.area!=='garden'||ringsReady())&&(G.area!=='music'||!!standImg()||!!IMG_STAND.failed);
}
function worldReady(){ return assetsReady>=IMG_TOTAL&&areaReady(); }
/* a slot for a new game, or for one from a file */
function slotChosen(n){
  if(TM.for==='new'){ beginSlot(n,'fresh'); return; }
  if(importCode(TM.code)) beginSlot(n,'have'); else { TM.err=SFW.notOurs; sfxAt('cant_do_that'); }          /* (a game from a file) */
}
/* play slot n: load it, start it fresh, or keep the game just pasted in */
function beginSlot(n,how){
  const was=lastSlot; G.slot=n; lastSlot=n; storeSet('kgs7_last',String(n));
  TM={mode:'main',idx:0,ask:null};
  /* (through black, until her surroundings have loaded) */
  if(how==='load'){ autoLoad().then(()=>fadeThrough(()=>startGame(),worldReady)); return; }
  const go=()=>fadeThrough(()=>{ calibDone(); startGame(); saveNow(); },worldReady);          /* (the slot is its own from the first, Autosave on or off) */
  /* (a new game: its settings (118-new-game-setup.js; the user, Dec 27) and the rhythm timing first, on a plain screen, then the opening: 48-opening.js. The user, Dec 20) */
  if(how==='fresh'){ newGameState(); openingNew(); if(!NO_SAVE||OPEN_TEST){ fadeThrough(()=>setupOpen(()=>calibOpen(true,go),()=>{ lastSlot=was; G.slot=was; storeSet('kgs7_last',String(was)); toTitle(); })); return; } }
  go();
}
/* back to the title (from the menu's Save tab): the slots are read again */
function toTitle(){
  G.scene='title'; titleT0=null; TM={mode:'main',idx:0,ask:null};
  readSlots().then(titleHome); titleMusic();
}
const slotText=s=>s?"Lv."+s.lv+" · "+SEASON_NAME[seasonOf(s.day)]+", Day "+s.day+" · "+s.coins+"c":"Empty";
function drawTitleMenuBack(bot){
  if(TM.mode!=='slots'){ const L=titleItems();
    L.forEach((it,i)=>{ const Y=tbtnY(bot,i,L.length);
      rpgWin({x:TBTN.x,y:Y,w:TBTN.w,h:TBTN.h});
      if(i===TM.idx){ b.fillStyle='rgba(255,214,110,.3)'; b.beginPath(); b.roundRect(TBTN.x+3,Y+3,TBTN.w-6,TBTN.h-6,4); b.fill(); } });
    return; }
  const Y=tslotY(bot);
  rpgWin({x:TSLOT.x,y:Y,w:TSLOT.w,h:TSLOT.top+(SAVE_SLOTS+1)*TSLOT.row+10});
  winCursor(TSLOT.x+6,Y+TSLOT.top+TM.idx*TSLOT.row,TSLOT.w-12,TSLOT.row-4);
  if(TM.ask){ const A=taskY(bot); b.fillStyle='rgba(4,6,20,.55)'; if(WIDE) b.fillRect(acrossX(),0,SCR_W,SCREEN_H); else b.fillRect(0,BAND_TOP(),LW,bot-BAND_TOP());
    rpgWin({x:TASK.x,y:A,w:TASK.w,h:TASK.h});
    [0,1].forEach(i=>{ const bx=TASK.x+14+i*(TASK.w/2-7);
      b.fillStyle=i===TM.ask.idx?'rgba(255,214,110,.35)':'rgba(150,180,255,.15)'; b.beginPath(); b.roundRect(bx,A+TASK.h-44,TASK.w/2-21,34,6); b.fill(); }); }
}
function drawTitleMenuWords(bot){
  if(TM.mode!=='slots'){ const L=titleItems();
    L.forEach((it,i)=>{ const Y=tbtnY(bot,i,L.length);
      TSfit(it.name,180,Y+23+(WIDE?1.5:0),TBTN.w-14,WIDE?28:22,i===TM.idx?WIN_TXT.gold:WIN_TXT.title,'center',true); });
    const say2=TM.err?[TM.err]:TM.note; if(say2){ const fs=WIDE?22:17, y1=tbtnY(bot,0,L.length)-12; m.save(); m.fillStyle='rgba(8,12,34,.66)'; const w=Math.min(352,Math.max(...say2.map(t=>TW(t,fs,true)))+22), h=say2.length*20+8; m.beginPath(); m.roundRect((180-w/2)*SC,(y1-h+8)*SC,w*SC,h*SC,7*SC); m.fill(); m.restore(); say2.forEach((t,i)=>TSfit(t,180,y1-(say2.length-1-i)*20,340,fs,TM.err?'#ffb0a0':'#ffe9a8','center',true)); }      /* (139-save-file.js) */
    return; }
  const Y=tslotY(bot);
  if(TM.ask){ const A=taskY(bot);
    const safe=TM.ask.safe, W2=safe?SVW.safe:TM.for==='file'?["Replace Slot "+TM.ask.n+"?","The game saved there will be erased.","Yes, replace it","No"]:["Start over in Slot "+TM.ask.n+"?","The game saved there will be erased.","Yes, start over","No"];
    TSfit(W2[0],180,A+30,TASK.w-20,WIDE?26:22,'#f4f6ff','center',true);
    TSfit(W2[1],180,A+52,TASK.w-20,WIDE?21:16,safe?'#c8d4ff':'#ffb0a8','center');
    W2.slice(2).forEach((t,i)=>TS(t,TASK.x+14+i*(TASK.w/2-7)+(TASK.w/2-21)/2,A+TASK.h-21,18,i===TM.ask.idx?'#ffe08a':'#f4f6ff','center',true));
    return; }                               /* the slot list's words stay hidden behind it */
  TS(TM.for==='load'?"Load which game?":TM.for==='copy'?SFW.which2:TM.for==='new'?"Start a new game in…":TM.peek?"Put Lv."+TM.peek.lv+", "+SEASON_NAME[seasonOf(TM.peek.day)]+", Day "+TM.peek.day+" in…":"Put the game in…",TSLOT.x+14,Y+27,WIDE?27:22,'#f4f6ff',null,true);
  SLOTS.forEach((s,i)=>{ const y=Y+TSLOT.top+i*TSLOT.row;
    TS("Slot "+(i+1),TSLOT.x+40,y+19,WIDE?26:21,'#f4f6ff',null,i===TM.idx);
    TSfit(slotText(s),TSLOT.x+40,y+37,TSLOT.w-54,WIDE?22:16,s?'#c8d4ff':'#7c84b0');
    if(s&&i+1===lastSlot) TS("last played",TSLOT.x+TSLOT.w-14,y+19,WIDE?20:14,'#ffe08a','right'); });
  TS("Back",TSLOT.x+40,Y+TSLOT.top+SAVE_SLOTS*TSLOT.row+28,WIDE?26:21,'#c8d4ff',null,TM.idx===SAVE_SLOTS);
  if(TM.err) TS(TM.err,180,Y-10,17,'#ff9a8a','center');
}
const AREA_SCENES=['world','sys','calendar','map','shop','menu','ask','fishing','story','levelup'];
let last=performance.now();
/* how fast the game runs (1; the effect tester's slow motion: playSpeed) */
let playSpeed=1;
/* frames a second, small (in the bottom right corner on a wide screen, at the view's lower left on a tall one) (Settings > Show FPS, kept on this device: kgs-fps) */
let SHOW_FPS=(()=>{ try{ return localStorage.getItem('kgs-fps')==='1'; }catch(e){ return false; } })();
function setShowFps(on){ SHOW_FPS=on; try{ localStorage.setItem('kgs-fps',on?'1':'0'); }catch(e){} }
const fps={n:0,t0:0,shown:0};
let fpsOnHud=false;           /* (drawHUD showed it this frame) */
function fpsTick(now){
  fps.n++; if(now-fps.t0>=500){ if(fps.t0&&now-fps.t0<3000) fps.shown=Math.round(fps.n*1000/(now-fps.t0)); fps.n=0; fps.t0=now; }
  if(fpsOnHud){ fpsOnHud=false; return; }
  if(!SHOW_FPS||!fps.shown) return;
  /* (wide: beside the menu button on the slim HUD. Tall: at the view's lower left, above the HUD and the touch buttons, and big enough to
     read: at the very bottom of a phone it was lost among the buttons, or under the phone's own bar: the user, Dec 20) */
  const s=WIDE?7.5:12, fx=WIDE?wideStrip()&&G.scene==='world'?SCR_W-38:SCR_W-6:8, fy=WIDE?(wideStrip()?SCREEN_H-2:9):fullScene()?VIEW_H-7-(G.scene==='world'?activeBuffs().length*20:0):deckShown()?SCREEN_H-DECK_H-7:SCREEN_H-14, t=fps.shown+(WIDE?"":" fps");
  m.save(); m.setTransform(1,0,0,1,0,0); m.globalAlpha=WIDE?0.6:0.9; m.font=(WIDE?'':'bold ')+(s*SC)+'px '+FONT; m.textAlign=WIDE?'right':'left'; m.lineJoin='round';
  m.lineWidth=(WIDE?1:3)*SC; m.strokeStyle='#0a0f2a'; m.strokeText(t,fx*SC,fy*SC); m.fillStyle='#e8f0ff'; m.fillText(t,fx*SC,fy*SC); m.restore();
}
/* one frame; an error in it is logged and the game carries on (it used to stop the loop for
   good, freezing the screen): the canvases are reset, as it may have left a clip or a
   transform behind */
/* ---------- a soft change of screen (the user, Dec 16) ----------
   Going between the map, the menus, the shops, the wardrobe, a talk and the like, the screen as it was melts into the new one
   over MELT_MS (a page of the pause menu over MELT_PAGE): its last frame is kept as the change comes (meltKeep, at the
   start of a frame, before it's wiped) and laid over the new one, fading (drawMelt). Nothing waits for it. Going into a
   fight, a place, the pond or a saved game has its own. */
const MELT_MS=200, MELT_PAGE=120, MELT_SCENES=['world','sys','calendar','map','shop','menu','boutique','calib','levelup','ask','story','rhythm','cooking','fishwall'];
const MELT_CV=document.createElement('canvas'); let melt=null, meltWas=null, meltPage='';
const pageKey=()=>G.scene==='sys'?[onHome()?'home':sys.tab,sys.cat,sys.lore,sys.loreSel&&sys.loreSel.k,sys.gfx,modal()?1:0,!!sys.share].join('|'):'';
function meltKeep(now){
  const a=meltWas, z=G.scene, k=pageKey(), pg=a==='sys'&&z==='sys'&&k!==meltPage; meltWas=z; meltPage=k;
  if(a===z&&!pg||!pg&&!(MELT_SCENES.includes(z)&&(MELT_SCENES.includes(a)||a==='battle'&&z!=='rhythm'))) return;
  if(MELT_CV.width!==cv.width||MELT_CV.height!==cv.height){ MELT_CV.width=cv.width; MELT_CV.height=cv.height; }
  const g=MELT_CV.getContext('2d'); g.globalCompositeOperation='copy'; g.drawImage(cv,0,0); melt={t0:now,ms:pg?MELT_PAGE:MELT_MS,w:cv.width,h:cv.height}; }
function drawMelt(now){
  if(!melt) return; const k=(now-melt.t0)/melt.ms; if(k>=1||melt.w!==cv.width||melt.h!==cv.height){ melt=null; return; }
  m.save(); m.setTransform(1,0,0,1,0,0); m.globalAlpha=1-k*k*(3-2*k); m.globalCompositeOperation='source-over'; m.drawImage(MELT_CV,0,0); m.restore(); }
/* ---------- behind and beside the column, on a wide screen ----------
   Behind the menus: the screen as it last was out on the map, HUD and all, just where it was, blurred and dark (kept as
   a menu opens: sidesKeep), so nothing jumps. Beside a fight, the pond, the rhythm game, the title or a story picture:
   its own picture, blurred out to the edges (drawSides). */
const SIDE_SCENES=['title','fishing'], MENU_SCENES_BACK=['sys','calendar','map','shop','menu','boutique','calib'];
const SIDE_CV=document.createElement('canvas'), SIDE_G=SIDE_CV.getContext('2d'), GLOW_CV=document.createElement('canvas'), GLOW_G=GLOW_CV.getContext('2d');
let sideWas=null, sideMap=false;
/* the map behind a window that covers most of it (the kitchen, the craft shelf, Cap'n's wall, Greg's locker): drawn afresh a dozen times
   a second and laid on as it was between (Dec 30: all the room's light and blur, sixty times a second behind a still window, was the
   game's slowest screen). Let go once she's back on the map */
const HELD_MS=80; let HELD=null;
function heldWorld(){ const H=HELD, sig=[cv.width,cv.height,SC,ZV,WIDE,VIEW_H,G.area,G.indoors,G.scene].join(), t=performance.now();
  if(H&&H.sig===sig&&t-H.t<HELD_MS){ m.save(); m.setTransform(1,0,0,1,0,0); m.globalAlpha=1; m.globalCompositeOperation='source-over'; m.filter='none'; m.drawImage(H.cv,0,0); m.restore(); return; }
  drawWorld(); const K=H&&H.cv||document.createElement('canvas'); if(K.width!==cv.width||K.height!==cv.height){ K.width=cv.width; K.height=cv.height; }
  const x=K.getContext('2d'); x.globalCompositeOperation='copy'; x.drawImage(cv,0,0); HELD={cv:K,sig,t}; }
function heldFree(){ if(HELD){ HELD.cv.width=HELD.cv.height=0; HELD=null; } }
function sidesKeep(){
  if(WIDE&&sideWas==='world'&&G.scene!=='world'){ const w=Math.round(SCR_W), h=SCREEN_H; SIDE_CV.width=w; SIDE_CV.height=h;
    SIDE_G.imageSmoothingEnabled=true; SIDE_G.imageSmoothingQuality='high';
    if(HD_FILTER){ SIDE_G.filter='blur(4px)'; SIDE_G.drawImage(cv,0,0,w,h); SIDE_G.filter='none'; }
    else { const q=document.createElement('canvas'); q.width=Math.round(w/6); q.height=Math.round(h/6); q.getContext('2d').drawImage(cv,0,0,q.width,q.height); SIDE_G.drawImage(q,0,0,w,h); }
    sideMap=true; }
  sideWas=G.scene; }
function drawMenuBack(){
  m.save(); m.setTransform(1,0,0,1,0,0); const W=SCR_W*SC, H=SCREEN_H*SC;
  if(sideMap){ m.imageSmoothingEnabled=true; m.drawImage(SIDE_CV,0,0,W,H); m.fillStyle='rgba(8,12,30,.5)'; m.fillRect(0,0,W,H); }
  else { const g=m.createLinearGradient(0,0,0,H); g.addColorStop(0,'#141c4a'); g.addColorStop(1,'#070b22'); m.fillStyle=g; m.fillRect(0,0,W,H); }
  m.restore();
}
function drawSides(){
  if(!WIDE) return; const s=sideX()*SC, W=SCR_W*SC, H=SCREEN_H*SC, c0=LW*SC, w=12, h=16;
  m.save(); m.setTransform(1,0,0,1,0,0); m.globalAlpha=1; m.globalCompositeOperation='source-over'; m.imageSmoothingEnabled=true; m.imageSmoothingQuality='high';
  if(GLOW_CV.width!==w){ GLOW_CV.width=w; GLOW_CV.height=h; } GLOW_G.imageSmoothingEnabled=true; GLOW_G.imageSmoothingQuality='high'; GLOW_G.drawImage(cv,s,0,c0,H,0,0,w,h);
  for(const x of [0,s+c0]){ m.save(); m.beginPath(); m.rect(x,0,s,H); m.clip();
    m.drawImage(GLOW_CV,0,1,w,h-2,-W*0.05,-H*0.05,W*1.1,H*1.1); m.fillStyle='rgba(6,8,18,.42)'; m.fillRect(0,0,W,H); m.restore(); }
  /* the column's edges: a soft shadow out from it */
  for(const r of [false,true]){ const x=r?s+c0:s, g=m.createLinearGradient(x,0,x+(r?1:-1)*26*SC,0); g.addColorStop(0,'rgba(4,6,14,.6)'); g.addColorStop(1,'rgba(4,6,14,0)'); m.fillStyle=g; m.fillRect(r?x:x-26*SC,0,26*SC,H); }
  m.restore();
}
/* the touch pad and buttons, over the picture at the sides */
function drawSideControls(){ m.save(); m.setTransform(1,0,0,1,0,0); m.globalAlpha=0.8; drawControls(); m.restore(); }
/* the FPS limit (Settings, kept on this device: kgs-cap): 0 for every frame the screen shows, else a rate the game draws
   every Nth of them at. The screen's own rate is measured from the first frames (REFRESH_HZ, snapped to a usual one:
   hzTick), and only rates that divide it evenly are offered (fpsCaps), as a limit that doesn't (60 on a 144 Hz screen)
   leaves some frames shown twice and others once, a judder even when the average is right (the user, Dec 17). A saved
   limit becomes the nearest even share of this screen's rate. A controller is still read on every frame (gpPoll), so
   buttons and the rhythm game are as quick as ever. */
const HZ_USUAL=[30,48,50,60,72,75,90,100,120,144,165,180,240,360], HZ_SAMPLES=90;
let REFRESH_HZ=60, hzSeen=[], hzLast=0, capCount=0;
/* (the screen's frames come no quicker than it shows them, but slower whenever the game can't keep up, as while it loads: so
   it goes by the quickest tenth of each 90, and goes on looking, as a phone measured at 60 while busy was really 120: the user, Dec 20) */
let hzRounds=0, hzScreen='', hzLook=0;
/* which screen the window is on (its size, sharpness and where it starts): moved to another (a laptop's 165 Hz screen to a 60 Hz TV:
   the user, Dec 22), the rate is measured afresh, and may come out lower */
const hzWhere=()=>[screen.width,screen.height,devicePixelRatio,screen.availLeft||0,screen.availTop||0].join(',');
function hzTick(now){
  if(now-hzLook>1000){ hzLook=now; const w=hzWhere(); if(hzScreen&&w!==hzScreen){ hzRounds=0; hzSeen=[]; hzLast=0; } hzScreen=w; }
  if(hzRounds>=8) return; if(document.hidden){ hzLast=0; return; }
  if(hzLast){ const d=now-hzLast; if(d>2&&d<60) hzSeen.push(d);
    if(hzSeen.length===HZ_SAMPLES){ const q=[...hzSeen].sort((a,b)=>a-b)[Math.floor(HZ_SAMPLES/10)], hz=1000/q, snap=HZ_USUAL.reduce((a,b2)=>Math.abs(b2-hz)<Math.abs(a-hz)?b2:a);
      if(!hzRounds||snap>REFRESH_HZ){ REFRESH_HZ=snap; capCount=0; } hzSeen=[]; hzRounds++; } }
  hzLast=now; }
const capEvery=v=>Math.max(1,Math.round(REFRESH_HZ/v));                 /* (every Nth frame for a limit) */
const fpsCaps=()=>[...[4,3,2].map(n=>Math.round(REFRESH_HZ/n)).filter(v=>v>=30),0];      /* (low to high, left to right) */
const fpsCapShown=()=>FPS_CAP&&capEvery(FPS_CAP)>1?Math.round(REFRESH_HZ/capEvery(FPS_CAP)):0;      /* (a limit kept from a faster screen that this one's within: Full) */
let FPS_CAP=(()=>{ try{ const v=+localStorage.getItem('kgs-cap'); return v>=20&&v<=360?v:0; }catch(e){ return 0; } })();
function setFpsCap(v){ FPS_CAP=v; capCount=0; try{ localStorage.setItem('kgs-cap',String(v)); }catch(e){} }
function capDue(now){
  if(!FPS_CAP) return true;
  const n=capEvery(FPS_CAP); if(n<=1) return true;
  capCount=(capCount+1)%n; return capCount===0;
}
let loopErrs=0;
function loop(now){
  try{ hzTick(now); gpPoll(now);                          /* (the screen's rate, measured; a controller's sticks and buttons: 40-gamepad.js) */
    if(capDue(now)){ frame(now); fpsTick(now); } }
  catch(e){ viewOff(); if(loopErrs++<5) console.error(e);
    [m,b].forEach(c=>{ if(c.reset) c.reset(); c.imageSmoothingEnabled=false; }); }
  requestAnimationFrame(loop);
}
function frame(now){
  const dt=Math.max(0,Math.min(50,now-last))*playSpeed*paceK(); last=now; G.t+=dt;
  if(G.scene!=='title') G.play=(G.play||0)+dt;          /* play time (the menu shows it) */
  if(G.scene==='world') updateWorld(dt);
  else { if(sfxKey) stopSfx();
         if(G.scene==='rhythm') updateRhythm(dt);
         else if(G.scene==='sleep') updateSleep(dt);
         else if(G.scene==='story'){ updateStory(dt); heartwoodTick(dt); }   /* (the seed planted: its growing plays on) */
         else if(G.msgT>0) G.msgT-=dt; }
  if(G.scene==='world'||G.scene==='story'){ updateIvy(dt); opTick(dt); tourTick(dt); titucTick(dt); eurTick(dt); }      /* (the opening's scenes: 48-opening.js; Dizzy's tour of the village: 56-tour.js) */
  if(G.scene==='world'&&!openingOn()&&G.daily.rained!==G.day&&wx().water) wxMorning();      /* (a rainy day loaded or begun) */
  updateWeatherSound(); updateAmbience();
  if(G.scene==='world'&&LV_UPS.length&&!endLvWait()){ G.scene='levelup'; lvT=0; padVec={x:0,y:0}; padId=null; sfxAt('level_up'); }
  padRepeat(dt); keyRepeat(dt);
  /* out and about (and in the menus over it), the music follows the place and season */
  if(musicOn&&typeof scooterPlays==='function') scooterPlays(dt);          /* (Scooter's songs, near him: 80-village-life.js) */
  if(musicOn&&AREA_SCENES.includes(G.scene)){ setMusic(areaMusic()); updateNightMusic(); }   /* (fading out late at night outdoors) */
  /* the garden scenes use the whole screen; the others sit centred in it */
  const off=sceneOff(); zoomTick(now); lookTick(now);
  meltKeep(now); sidesKeep();
  m.setTransform(1,0,0,1,0,0); m.fillStyle='#141c14'; m.fillRect(0,0,SCR_W*SC,SCREEN_H*SC);
  const sx=sceneX(); DRAW_W=fullScene()?SCR_W:LW;                       /* (wide: the map across it all, the rest in the column) */
  m.setTransform(1,0,0,1,sx*SC,off*SC);
  b.setTransform(SC,0,0,SC,sx*SC,off*SC);
  wipeBuf();
  if(WIDE&&MENU_SCENES_BACK.includes(G.scene)) drawMenuBack();
  if(G.scene==='title') drawTitle();
  else if(G.scene==='world'){ if(HELD) heldFree(); drawWorld(); drawAreaTag(); wmTick(); }   /* (a place's name and its pests' level, arriving: 17-places.js) */
  else if(G.scene==='menu') drawMenu();
  else if(G.scene==='shop') drawShop();
  else if(G.scene==='sys'){ drawSys(); cardsAfter(); }        /* (the cards' moves over it: 43-cards.js) */
  else if(G.scene==='calendar') drawCalendar();                /* (the wide screen's calendar: 42-wide-menus.js) */
  else if(G.scene==='map') drawWMap(dt);                        /* (Kaitlyn's map: 106-world-map.js) */
  else if(G.scene==='calib'){ updateCalib(dt); drawCalib(); }
  else if(G.scene==='cooking') drawCooking(dt);              /* (54-cooking.js) */
  else if(G.scene==='yard') drawYard(dt);
  else if(G.scene==='fest') drawFest(dt);                     /* (a festival's contest: 97-festivals.js) */
  else if(G.scene==='fishwall') drawFishWall(dt);              /* (Cap'n's Record Wall: 70-fish-wall.js) */              /* (Big Bro's Backyard: 67-backyard.js) */
  else if(G.scene==='boutique') drawBoutique(dt);              /* (the beach boutique's dress-up doll: 35-boutique.js) */
  else if(G.scene==='rhythm') drawRhythm();
  else if(G.scene==='battle') drawBattle(dt);
  else if(G.scene==='sleep') drawSleep();
  else if(G.scene==='ask') drawAsk();
  else if(G.scene==='story') drawStory();
  else if(G.scene==='levelup') drawLevelUp(dt);
  else if(G.scene==='fishing') drawFishing(dt);
  /* the garden's HUD draws the deck itself; everywhere else it goes on top */
  if(deckShown()&&G.scene!=='world'&&(G.scene!=='ask'||askDark())&&G.scene!=='battleIn'&&G.scene!=='fade') drawDeck();
  if(WIDE){ if(SIDE_SCENES.includes(G.scene)&&!(G.scene==='fishing'&&fishWide())&&!(G.scene==='title'&&hasWidePic('title'))) drawSides(); if(ctrlOn()&&(!['ask','battleIn','fade'].includes(G.scene)||askDark())) drawSideControls(); }
  drawMelt(now);
  drawFade(dt);
  drawGiftCard(dt);                       /* how much a gift meant (32-social.js) */
  /* going into a battle: over everything */
  if(G.scene==='battleIn') drawBattleIn(dt);
  else if(G.scene==='battle') drawBattleFadeIn(dt);
}
/* ---- loading screen: assets now arrive over the network ---- */
function drawLoading(){
  m.setTransform(1,0,0,1,0,0);
  m.fillStyle='#1a2a1e'; m.fillRect(0,0,SCR_W*SC,SCREEN_H*SC);
  const done=assetsReady+(TITLE_IMG&&TITLE_IMG.naturalWidth?1:0)+(LOGO_IMG&&LOGO_IMG.naturalWidth?1:0), tot=IMG_TOTAL+2, p=Math.min(1,done/tot);
  const w=LW*0.6, x=(SCR_W-w)/2, y=SCREEN_H*0.54;
  m.fillStyle='#2b1c12'; m.fillRect((x-3)*SC,(y-3)*SC,(w+6)*SC,20*SC);
  m.fillStyle='#3d5240'; m.fillRect(x*SC,y*SC,w*SC,14*SC);
  m.fillStyle='#c9a84a'; m.fillRect(x*SC,y*SC,w*p*SC,14*SC);
  T("Sunshine Song",SCR_W/2,SCREEN_H*0.44,40,'#ffcf3a','center',true);
  T(loadErr.length?("Could not load "+loadErr.length+" file(s)"):("Loading  "+Math.round(p*100)+"%"),
    SCR_W/2,y+34,24,loadErr.length?'#e08a7a':'#cfe0c4','center');
  if(loadErr.length)
    T("Run this from a web server, not file://",SCR_W/2,y+56,18,'#9fb2c6','center');
}
let booted=false; const TITLE_WAIT=15000;      /* (ms, at most, for the title's picture once everything else is in) */
function boot(){
  if(booted) return;
  /* the title theme is tried straight away, while the pictures are still loading */
  if(!boot.tried){ boot.tried=true; titleMusic(true); }
  const inYet=document.readyState!=='loading';       /* (every file of the game's read: the title and the loop use the later ones too) */
  /* (and the title waits for its picture and its logo, so it's never the drawn sky with plain words over it; but not for ever: the user, Dec 24) */
  const titleIn=inYet&&[titleImg(),typeof TITLE_LOGO==='undefined'||!TITLE_LOGO||logoImg()].every(Boolean);
  if(assetsReady>=IMG_TOTAL&&!boot.t) boot.t=performance.now();
  if(!inYet||assetsReady<IMG_TOTAL||!titleIn&&performance.now()-boot.t<TITLE_WAIT){ drawLoading(); requestAnimationFrame(boot); return; }
  booted=true;
  buildWorld();
  FRESH_SAVE=saveObj();                    /* a new game starts from exactly this */
  readSlots().then(titleHome);
  requestAnimationFrame(loop);
}
requestAnimationFrame(boot);
