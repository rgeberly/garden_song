/* ================================================================
   CONTROLLERS (the user, Dec 16, 2026)
   Any gamepad the browser knows (the Gamepad API: PC, Android and iPhone, by cable or Bluetooth), read
   once a frame (gpPoll, from the main loop). Its buttons press the game's own keys, so every screen
   that works with a keyboard works with it:
   - cross: J (accept, act), circle: H / Esc (back; held, run), triangle or Options: the menu
     (in a fight, triangle: I, anyone's info),
     square: the fight's speed, the wardrobe's Default look, the Equip page's Optimize; Create / Share: wait a while (T)
   - the left stick walks like the touch pad (padVec, padAmp: boots and coffee quicken with how far
     it's pushed), the d-pad walks at full tilt; in menus either is the arrows, repeating while held
   - R1 also runs; L1 / R1 change tabs, L2 / R2 turn pages (gpShoulder; in a fight L2 / R2 make it slower and quicker)
   - the rhythm game: d-pad left, d-pad right, square, circle are the lanes left to right (GP_LANE), and L2 the thumb that bends a held note;
     Options stops the song
   - out on the map the right stick looks about (LOOK, 06-overworld.js; let go, back to her), and with L1 held it zooms (up closer, down
     further); pressed in, back to 100% (the user, Dec 27)
   - fishing: hold L2 and press R2 to cast, wind the right stick round to reel (gpReel), the left stick up and down for the rod
   While it's the last thing touched (padOn) the touch pad and buttons are put away (padUse) and hints show its symbols: PlayStation's, or Xbox's letters
   (Settings > Controller, kgs-pad). A symbol is one character of a string (PADCH), drawn as a little
   badge by T (00-core.js: padText); HT picks a hint's words for touch, keys or controller.
   ================================================================ */
const PAD_STYLES=['ps','xbox','nintendo'], PAD_STYLE_NAME={ps:"PlayStation",xbox:"Xbox",nintendo:"Nintendo"};
let PAD_STYLE=(()=>{ try{ const v=localStorage.getItem('kgs-pad'); return PAD_STYLES.includes(v)?v:'ps'; }catch(e){ return 'ps'; } })();
/* (a Nintendo controller's A is the right one and its B the bottom one, and there A accepts: picking it puts confirm there, and picking another puts it
   back, unless the player has bound them some other way) */
function setPadStyle(v){ const N=v==='nintendo', was=PAD_STYLE==='nintendo'; PAD_STYLE=v; try{ localStorage.setItem('kgs-pad',v); }catch(e){}
  if(N&&!was&&PADMAP[0]===0&&PADMAP[1]===1) setPadSwap(true); else if(was&&!N&&PADMAP[0]===1&&PADMAP[1]===0) setPadSwap(false); }
/* before one's been picked: by what the connected controller calls itself */
function padGuess(){ try{ if(localStorage.getItem('kgs-pad')) return; }catch(e){ return; } const p=padList()[0]; if(!p) return; const id=(p.id||'').toLowerCase(), v=/nintendo|057e|switch|joy-?con/.test(id)?'nintendo':/xbox|xinput|045e/.test(id)?'xbox':'ps'; if(v!==PAD_STYLE) setPadStyle(v); }
const GP={ui:false, was:[], dir:null, rep:0, lock:false, scene:null, run:false, lanes:{}, idx:null};
const padOn=()=>GP.ui;
/* the controller taken up or put down: the touch pad and buttons go or come back, and the view fills their room
   (deckGone, layout: 00-core.js); a battle's backdrop is made again for its new size */
function padUse(on){ if(GP.ui===on) return; GP.ui=on; layout(); btnHeld=btnBHeld=false; if(IS_TOUCH){ clearTimeout(gfxBakeT); gfxBakeT=setTimeout(hdPrebake,250); } }
/* ---------- which controller, and its buttons in the standard order ---------- */
function padList(){ try{ return navigator.getGamepads?[...navigator.getGamepads()].filter(p=>p&&p.connected!==false&&p.buttons&&p.buttons.length>=4):[]; }catch(e){ return []; } }
const padFound=()=>padList().length>0;
/* (a PlayStation controller the browser hasn't mapped, as in Firefox: square, cross, circle, triangle) */
const GP_SONY=[1,2,0,3,4,5,6,7,8,9,10,11];
function padRead(p){
  const B=p.buttons, down=b=>!!b&&(b.pressed||b.value>0.5), odd=p.mapping!=='standard'&&/054c|sony|dualshock|dualsense|wireless controller/i.test(p.id||'');
  const L=Array.from({length:18},(_,i)=>down(B[odd?(i<12?GP_SONY[i]:i===17?13:99):i]));        /* (17: a PlayStation's touchpad pressed) */
  if(p.mapping!=='standard'&&p.axes.length>9){ const h=p.axes[9];                     /* (its d-pad as a hat: eighths of a turn from up) */
    if(h>=-1.01&&h<=1.01){ const a=Math.round((h+1)*3.5)%8; L[12]=L[12]||[7,0,1].includes(a); L[15]=L[15]||[1,2,3].includes(a); L[13]=L[13]||[3,4,5].includes(a); L[14]=L[14]||[5,6,7].includes(a); } }
  const sony=odd&&p.axes.length>5;                          /* (unmapped, the right stick is axes 2 and 5) */
  return {b:L,x:p.axes[0]||0,y:p.axes[1]||0,rx:p.axes[2]||0,ry:p.axes[sony?5:3]||0};
}
/* ---------- once a frame ---------- */
const GP_DEAD=0.22, GP_FULL=0.92;
const GP_LANE={14:0,15:1,2:2,1:3}, GP_LANE_SYM=['dl','dr','square','circle'];        /* (the user's: two for each thumb) */
function gpPoll(now){
  const L=padList(); if(!L.length){ if(GP.idx!==null) gpGone(); return; }
  /* (more than one: whichever was used last) */
  let p=L.find(q=>q.index===GP.idx)||L[0];
  for(const q of L) if(q!==p&&q.buttons.some(b=>b&&b.pressed)) p=q;
  if(p.index!==GP.idx){ GP.idx=p.index; GP.was=[]; }
  const R=padRead(p);
  if(typeof ctlPadHeard==='function'&&ctlPadHeard(R.b)){ GP.was=padAs(R.b); GP.dir=null; return; }     /* (Settings > Controls is waiting for a button: 74-controls.js) */
  if(G.scene!=='rhythm') R.b=padAs(R.b);     /* (each button as it's bound, PADMAP: not the rhythm game's lanes) */
  const mag=Math.hypot(R.x,R.y), stick=mag>GP_DEAD;
  const dx=(R.b[15]?1:0)-(R.b[14]?1:0), dy=(R.b[13]?1:0)-(R.b[12]?1:0), dpad=dx||dy;
  if(!GP.ui&&(stick&&mag>0.5||Math.hypot(R.rx,R.ry)>0.6||R.b.some((d,i)=>d&&!GP.was[i]))) gpTouched();
  if(G.scene!==GP.scene){ GP.scene=G.scene; GP.lock=true; GP.rz=true; gpLanesUp(); if(G.scene!=='fishing') gpFishKeys(false,0); }
  if(!stick&&!dpad) GP.lock=false;
  /* the stick as a direction */
  const v=dpad?{x:dx/Math.hypot(dx,dy),y:dy/Math.hypot(dx,dy)}:stick?{x:R.x/mag,y:R.y/mag}:null, amp=dpad?1:clamp((mag-GP_DEAD)/(GP_FULL-GP_DEAD),0,1);
  const held=GP.ui&&G.scene==='world'&&(R.b[1]||R.b[5]);
  GP.run=held;
  const rdt=Math.min(60,now-(GP.t||now)); GP.t=now;
  ROLL_V=GP.ui&&Math.abs(R.ry)>0.25?Math.sign(R.ry)*(Math.abs(R.ry)-0.25)/0.75:0;      /* (rolls a list by hand: rollHand, 12-battle.js) */
  /* the right stick on the map: with L1 up closer and down further, else looking about (after a zoom, or come from another screen, only once it's been let go) */
  { const rm=Math.hypot(R.rx,R.ry); if(rm<0.2) GP.rz=false;
    if(GP.ui&&mapFree()){ if(R.b[4]){ GP.rz=true; if(Math.abs(R.ry)>0.25) zoomBy(Math.exp(-Math.sign(R.ry)*(Math.abs(R.ry)-0.25)/0.75*rdt*0.0013)); }
      else if(!GP.rz&&rm>0.2){ const a=clamp((rm-0.2)/0.72,0,1)/rm; LOOK.s={x:R.rx*a,y:R.ry*a}; } } }
  if(G.scene==='world'){
    if(typeof padId!=='number'){                                                /* (a finger on the touch pad has it) */
      if(v){ padId='gp'; padVec=v; padAmp=amp; }
      else if(padId==='gp'){ padId=null; padVec={x:0,y:0}; } } }
  else { if(padId==='gp'){ padId=null; padVec={x:0,y:0}; }
    const tree=typeof treePageNow==='function'&&treePageNow();                 /* (on the tree pages the stick moves a cursor, the D-pad steps: 44-trees.js) */
    if(tree&&stick&&!dpad&&!GP.lock) treeStick(R.x,R.y,amp,rdt);
    const wmap=G.scene==='map'&&WM&&!WM.ask; if(wmap&&stick&&!dpad&&!GP.lock) wmStick(R.x,R.y,amp,rdt);      /* (and over Kaitlyn's map: 106-world-map.js) */
    if(G.scene!=='rhythm'&&!GP.lock) gpArrows(v&&(dpad||mag>0.5&&!tree&&!wmap)?v:null,now); else GP.dir=null; }
  if(G.scene==='fishing'){ gpReel(R.rx,R.ry); gpCast(R.b[6],R.b[7]&&!GP.was[7]); gpFishKeys(false,v&&Math.abs(v.y)>0.4?Math.sign(v.y):0); }
  /* the buttons, as each goes down or up */
  const was=GP.was; GP.was=R.b;
  for(let i=0;i<R.b.length;i++){ if(R.b[i]&&!was[i]) gpDown(i); else if(!R.b[i]&&was[i]) gpUp(i); }
}
function gpTouched(){ padUse(true); if(!AC&&(!navigator.userActivation||navigator.userActivation.hasBeenActive)) initAudio(); }
function gpGone(){ GP.idx=null; GP.was=[]; padUse(false); GP.run=false; GP.dir=null; gpLanesUp(); gpFishKeys(false,0); btnHeld=btnBHeld=false;
  if(padId==='gp'){ padId=null; padVec={x:0,y:0}; } }
/* the stick or d-pad as the arrow keys, repeating while held */
function gpArrows(v,now){
  const d=!v?null:Math.abs(v.x)>Math.abs(v.y)?(v.x>0?'arrowright':'arrowleft'):(v.y>0?'arrowdown':'arrowup');
  if(d!==GP.dir){ GP.dir=d; GP.rep=now+PAD_DELAY; if(d&&G.scene!=='calib') onPress(d); else if(d&&calib&&(calib.result||calib.setup)) onPress(d); }
  else if(d&&now>=GP.rep){ GP.rep=now+PAD_EVERY; if(MENU_SCENES.includes(G.scene)||G.scene==='boutique') onPress(d); }
}
/* casting: L2 held winds it up (back and forth), R2 throws it; L2 let go first puts the rod down again (the user, Dec 18) */
function gpCast(l2,r2){
  if(!FS||FS.phase!=='ready'){ if(FS) FS.gpHeld=false; return; }
  if(l2&&r2){ FS.gpHeld=false; FS.gpT=0; fishCast(0.3+FS.charge*0.7); return; }
  if(!l2&&FS.gpHeld){ FS.gpT=0; FS.charge=0; }
  FS.gpHeld=!!l2;
}
/* fishing reads the keys themselves, held */
function gpFishKeys(j,y){ const F=GP.fish||(GP.fish={}), set=(k,on)=>{ if(on!==!!F[k]){ F[k]=on; keys[k]=on; } };
  set('j',!!j); set('w',y<0); set('s',y>0); }
/* the right stick winds the reel, round and round either way, as a finger does (FS.spin); GP_WIND: a thumb's turn counts
   for a bit more than a finger's, so about two and a half turns a second is full speed */
const GP_WIND=1.4;
function gpReel(x,y){
  if(!FS||FS.phase!=='reel'||Math.hypot(x,y)<0.5){ GP.reelA=null; return; }
  const a=Math.atan2(y,x);
  if(GP.reelA!=null){ let d=a-GP.reelA; if(d>Math.PI) d-=TAU; if(d<-Math.PI) d+=TAU; d=Math.abs(d); FS.spin+=d*GP_WIND; FS.ang+=d; }
  GP.reelA=a;
}
function gpLanesUp(){ for(const i in GP.lanes) laneUp(GP.lanes[i]); GP.lanes={}; }
function gpDown(i){
  if(G.scene==='title'&&AC&&AC.state==='suspended') AC.resume();
  const S=G.scene;
  if(S==='rhythm'){
    if(i===9){ onPress('escape'); return; }
    if(R_&&R_.done){ if(i<4) onPress('enter'); return; }
    if(i in GP_LANE){ GP.lanes[i]=GP_LANE[i]; laneDown(GP_LANE[i]); }
    else if(i===6&&R_){ R_.thumb=true; R_.thumbAt=R_.time; }      /* (the thumb bends a held note: 11-rhythm.js) */
    return; }
  if(S==='yard'){ if(i===9){ onPress('escape'); return; } if(YD&&YD.st!=='go'){ if(i<4) onPress(i===1?'escape':'enter'); return; } const j=i<12?PADMAP[i]:i; if(j<4) onPress(['s','d','d','w'][j]); return; }      /* (Big Bro's Backyard: triangle high, circle or square body, cross low, as the d-pad's up, sides and down; by where they sit, so a swapped confirm button doesn't change them) */
  if(i===11&&S==='world'){ if(mapFree()) setZoom(1); return; }              /* (the right stick pressed in) */
  if(i===17){ if(S==='world'||S==='sys'||S==='map') onPress('n'); return; }      /* (the touchpad: Kaitlyn's map, 106-world-map.js; the user, Dec 26) */
  if(i>=12) return;                                        /* (the d-pad: gpPoll) */
  if(i===0){ if(S==='world') btnHeld=true; onPress('enter'); }
  else if(i===1){ if(S==='world') btnBHeld=true; onPress('escape'); }
  else if(i===2){ if(S==='battle') onPress('g'); else if(S==='boutique') onPress('r'); else if(S==='sys') onPress('o'); else if(S==='world') onPress('b'); else if(S==='calib') onPress('enter'); }
  else if(i===9&&WIDE&&(S==='world'||S==='sys'&&onHome()&&sys.focus==='tabs')) onPress('c');   /* (Options: the calendar, 42-wide-menus.js) */
  else if(i===3||i===9){ if(S==='calendar'||S==='map') onPress('m'); else if(S==='world'||S==='sys') onPress('m'); else if(S==='battle'&&i===3) onPress('i'); else if(S==='title'||S==='calib') onPress('enter'); }
  else if(i===8){ if(S==='world') onPress('t'); }
  else if(i===10){ if(S==='world'||S==='sys'&&sys.focus==='tabs'||S==='map') onPress('n'); }      /* (the left stick pressed in: Kaitlyn's map, 106-world-map.js) */
  else if(i>=4&&i<=7){ if(S==='world'){ if(i===5&&G.runMode==='toggle') onPress('escape'); } else gpShoulder(i%2?1:-1,i>=6); }
}
function gpUp(i){
  if(i===0&&G.scene==='cooking') ckRelease(); if(G.scene==='yard') yardRelease(); if(G.scene==='fest'&&i===0) fzRelease(); if(i===0) btnHeld=false; if(i===1) btnBHeld=false; if(i===6&&R_) R_.thumb=false;
  if(i in GP.lanes){ const l=GP.lanes[i]; delete GP.lanes[i]; if(!Object.values(GP.lanes).includes(l)) laneUp(l); }
}
/* L1 / R1 (tabs) and L2 / R2 (big: pages); d: -1 back, 1 on */
function gpShoulder(d,big){
  const S=G.scene;
  if(S==='shop'&&WIDE){ if(!shop.confirm){ if(big) menuClick(null,()=>shelfPage(d)); else onPress(d<0?'q':'e'); } }
  else if(S==='shop'){ if(!shop.confirm) onPress(big?(d<0?'q':'e'):(d<0?'arrowleft':'arrowright')); }
  else if(S==='map') menuClick(null,()=>mapTab(d));
  else if(S==='sys') menuClick(null,()=>sysShoulder(d,big));
  else if(S==='battle'&&B&&big) stepPace(d);                                       /* (L2 slower, R2 quicker: the user, Dec 22) */
  else if(S==='battle'&&B&&B.turn==='player'&&!B.over&&['skills','items','pep'].includes(B.menu)) menuClick(null,()=>{ const n=subList().length; if(n) setSub(clamp(B.sub+d*SUB_ROWS,0,n-1)); });
  else if(S==='ask'&&ask) menuClick(null,()=>{ ask.idx=clamp(ask.idx+d*ASK_FIT,0,askChoices().length-1); askScroll(); });
  else if(S==='menu') menuClick(null,()=>{ menu.idx=clamp(menu.idx+d*seedFit(),0,menu.items.length-1); seedSee(); });
}
function sysShoulder(d,big){
  if(sys.prune){ if(!big) pruneSwap(); else if(sysTab()==='Skill Tree') stepWho(d); return; }   /* (Gerald's pruning: the two trees, and whose) */
  if(sys.eq&&big&&!modal()){ const E=sys.eq; E.idx=clamp(E.idx+d*eqFit(),0,E.list.length-1); eqSee(); return; }      /* (a page of the gear to pick from) */
  if(modal()||sys.share||sys.eq||sys.focus==='sing') return;
  if(folkPage()){ fkFlip(d); return; }
  if(sys.loreSel){ loreFlip(d); return; }
  const list=sys.focus==='list', t=sysTab();
  if(!big||!list){                                         /* (from inside a page, straight into the next tab's) */
    const who=sys.who; sysSetTab(sys.tab+d);
    if(list){ if(pagesWho()) sysOpenWho(who); else sysOpenTab(); if(typeof WM!=='undefined'&&WM) WM.deep=true; } else sys.focus='tabs';      /* (the Map's a screen of its own: it remembers to open the next one's page too) */
    return; }
  if(pagesWho()){ stepWho(d); return; }
  if(t==='Party') return;
  sysPageBy(d);                                            /* (a page up or down the list, an Items list too: the user, Dec 21; left and right past its edge still change its kind) */
}
/* a key, a click or a tap: their hints again */
addEventListener('keydown',e=>{ if(e.isTrusted&&/^([a-z0-9 ]|arrow\w+|enter|escape|shift)$/i.test(e.key)) padUse(false); if(AC&&AC.state==='suspended') AC.resume(); });
addEventListener('pointerdown',()=>padUse(false),{passive:true});
addEventListener('gamepadconnected',()=>{ if(G&&G.scene==='world') say("Controller connected."); });
addEventListener('gamepaddisconnected',()=>{ if(G&&G.scene==='world'&&!padFound()) say("Controller disconnected."); });
/* a tab left and come back to: nothing held meanwhile */
addEventListener('blur',()=>{ if(GP.idx!==null){ GP.run=false; gpLanesUp(); gpFishKeys(false,0); if(padId==='gp'){ padId=null; padVec={x:0,y:0}; } } });

/* ---------- hints ---------- */
/* the key words of a hint in a controller's symbols */
function padWords(s){ const C=PADCH;
  return s.replace(/\s*\(or tap (here|below)\)/g,'').replace(/A\/D tabs/g,C.l1+C.r1+" tabs").replace(/W\/S/g,"▲▼").replace(/A\/D/g,"◀▶")
    .replace(/^W \/ ↑/,"Left stick up").replace(/W \/ ↑/g,"left stick up").replace(/\(S \/ ↓\)/g,"(left stick down)").replace(/\bJ \/ (tap|A \/ space)\b/g,C.cross)
    .replace(/Any key \(B to stop\)/g,"Any button ("+C.circle+" to stop)").replace(/\b([Aa])ny key\b/g,"$1ny button")
    .replace(/▲ prev {2}Q/g,C.l2+" prev").replace(/E {2}next ▼/g,"next "+C.r2).replace(/\bB\b/g,C.r1).replace(/\(A( to [^)]*)?\)/g,(_,x)=>"("+C.cross+(x||"")+")")
    .replace(/\b[Pp]ress J\b/g,m0=>m0.slice(0,6)+C.cross).replace(/\bJ\b/g,C.cross).replace(/\bH\b/g,C.circle); }
const HT=(touch,key)=>padOn()?padWords(key):IS_TOUCH?touch:typeof keyWords==='function'?keyWords(key):key;
/* a button that isn't one she'd guess (Optimize, a favorite, the radar...), before what it does: a controller's symbol, or the key bound to it; nothing on a
   touch screen, where the words are the button. (The everyday ones, move, accept, back, are never named: the user, Dec 22) */
const sideBtn=(btn,job)=>padOn()?PADCH[btn]+" ":IS_TOUCH?"":(typeof KEYMAP!=='undefined'?KEYMAP[job]:'o').toUpperCase()+"  ";
/* words said whatever's in her hands, with a button in them ("Hold B to run") */
const HB=t=>IS_TOUCH&&!padOn()?t:t==="B switches"?"Switches":t.replace(/ B /g," ");      /* (the touch deck's own B; with keys or a controller no button's named: the user, Dec 22) */
const TITLE_PAD=()=>"move: stick    act: "+PADCH.cross+"    back: "+PADCH.circle+"    menu: "+PADCH.triangle;
/* ---------- the symbols ---------- */
const PAD_LOOK={ps:{cross:['#8ab4ff'],circle:['#ff8a8a'],square:['#f0a0dc'],triangle:['#7ae0b8'],l1:['L1'],r1:['R1'],l2:['L2'],r2:['R2'],rs:['#e8eeff','R'],ls:['#e8eeff','L'],share:['#e8eeff','C'],opt:['#e8eeff','≡'],dl:['#e8eeff'],dr:['#e8eeff']},
  xbox:{cross:['#7ee08a','A'],circle:['#ff8a7a','B'],square:['#7ab0ff','X'],triangle:['#ffd860','Y'],l1:['LB'],r1:['RB'],l2:['LT'],r2:['RT'],rs:['#e8eeff','R'],ls:['#e8eeff','L'],share:['#e8eeff','V'],opt:['#e8eeff','≡'],dl:['#e8eeff'],dr:['#e8eeff']},
  nintendo:{cross:['#ffd860','B'],circle:['#ff8a8a','A'],square:['#8fe08a','Y'],triangle:['#8ab4ff','X'],l1:['L'],r1:['R'],l2:['ZL'],r2:['ZR'],rs:['#e8eeff','R'],ls:['#e8eeff','L'],share:['#e8eeff','−'],opt:['#e8eeff','+'],dl:['#e8eeff'],dr:['#e8eeff']}};
const PADCH_NAME={}; for(const k in PADCH) PADCH_NAME[PADCH[k]]=k;
/* which of the controller's buttons does each job (Settings > Controls, 74-controls.js; the user, Dec 22): PADMAP[job] is the
   button, both numbered in the standard order (PAD_BTN: 0 cross ... 11 the right stick pressed in). gpPoll reads the buttons
   through it (padAs) everywhere but the rhythm game's lanes, and Big Bro's Backyard goes by where the buttons sit. The hints
   follow: PADCH's cross means "confirm", so each name gets the symbol of the button that does its job (PADCH_NAME, made first,
   keeps each symbol's own picture; PADCH_ORIG: a button's own symbol, whatever it does). Settings > Confirm button
   (setPadSwap, the user, Dec 17) puts confirm on cross or circle, the other job going where confirm was. Kept in
   kgs-padkeys (kgs-pad is the symbols' style; a kgs-padswap from before is read once) */
const PAD_BTN=['cross','circle','square','triangle','l1','r1','l2','r2','share','opt','ls','rs'];
const PADMAP_DEF=()=>PAD_BTN.map((_,i)=>i);
let PADMAP=(()=>{ try{ const L=JSON.parse(localStorage.getItem('kgs-padkeys')||'null');
    if(Array.isArray(L)&&L.length===12&&L.slice().sort((a,z)=>a-z).every((v,i)=>v===i)) return L;
    if(localStorage.getItem('kgs-padswap')==='1'){ const S=PADMAP_DEF(); S[0]=1; S[1]=0; return S; } }catch(e){} return PADMAP_DEF(); })();
let PAD_SWAP=false;
const PADCH_ORIG={...PADCH};
const padAs=b=>b.map((d,i)=>i<12?b[PADMAP[i]]:d);
function padMapApply(){ PAD_BTN.forEach((n,i)=>{ PADCH[n]=PADCH_ORIG[PAD_BTN[PADMAP[i]]]; }); PAD_SWAP=PADMAP[0]===1; }
function padMapSet(L){ PADMAP=L; try{ localStorage.setItem('kgs-padkeys',JSON.stringify(L)); }catch(e){} padMapApply(); }
/* a job given a button: whichever job had that button gets this one's (a swap) */
function padBind(job,btn){ const L=PADMAP.slice(), j=L.indexOf(btn); L[j]=L[job]; L[job]=btn; padMapSet(L); }
function setPadSwap(on){ padBind(0,on?1:0); }
padMapApply();
const padWide=(n,px)=>(/^[lr]\d/.test(n)?1.75:1.12)*px;
/* one symbol, its middle at x,y in c's px, px the words' size; bare: without its badge (the deck's own buttons) */
function padSym(c,n,x,y,px,bare,col){
  const K=PAD_LOOK[PAD_STYLE][n]; if(!K) return; const r=px*0.5;
  c.save(); c.textAlign='center'; c.lineCap='round'; c.lineJoin='round';
  if(/^[lr]\d/.test(n)){ const w=px*1.6, h=px*0.92;
    c.fillStyle='#10142e'; c.beginPath(); c.roundRect(x-w/2,y-h/2,w,h,h*0.32); c.fill(); c.strokeStyle='rgba(220,230,255,.75)'; c.lineWidth=Math.max(1,px*0.06); c.stroke();
    c.fillStyle='#eef2ff'; c.font='bold '+px*0.66+'px '+FONT; c.fillText(K[0],x,y+px*0.24); c.restore(); return; }
  if(!bare){ c.fillStyle='#10142e'; c.beginPath(); c.arc(x,y,r,0,7); c.fill(); c.strokeStyle='rgba(220,230,255,.55)'; c.lineWidth=Math.max(1,px*0.05); c.stroke(); }
  const s=r*0.5; c.strokeStyle=c.fillStyle=col||K[0]; c.lineWidth=px*0.11;
  if(n==='dl'||n==='dr'){                                       /* (the d-pad, its left or right arm lit) */
    const a=r*0.72, t=r*0.25, d=n==='dl'?-1:1; c.fillStyle='rgba(220,230,255,.32)'; c.fillRect(x-a,y-t,2*a,2*t); c.fillRect(x-t,y-a,2*t,a-t); c.fillRect(x-t,y+t,2*t,a-t);
    c.fillStyle=K[0]; c.beginPath(); c.moveTo(x+d*a*1.12,y); c.lineTo(x+d*t*0.9,y-t*1.75); c.lineTo(x+d*t*0.9,y+t*1.75); c.closePath(); c.fill(); c.restore(); return; }
  if(K[1]){ c.font='bold '+px*0.72+'px '+FONT; c.fillText(K[1],x,y+px*0.26); }
  else { c.beginPath();
    if(n==='cross'){ c.moveTo(x-s,y-s); c.lineTo(x+s,y+s); c.moveTo(x+s,y-s); c.lineTo(x-s,y+s); }
    else if(n==='circle') c.arc(x,y,s*1.12,0,7);
    else if(n==='square') c.rect(x-s*0.95,y-s*0.95,s*1.9,s*1.9);
    else { c.moveTo(x,y-s*1.2); c.lineTo(x+s*1.12,y+s*0.75); c.lineTo(x-s*1.12,y+s*0.75); c.closePath(); }
    c.stroke(); }
  c.restore();
}
/* words with symbols in them: how wide (screen px), and drawn (T and TW, 00-core.js; m.font is set) */
const padBits=t=>t.split(PADCH_RE).filter(Boolean);
const padTextW=(t,px)=>padBits(t).reduce((a,s)=>a+(PADCH_NAME[s]?padWide(PADCH_NAME[s],px):m.measureText(s).width),0);
function padText(t,x,y,px,align){
  const w=padTextW(t,px); let cx=align==='center'?x-w/2:align==='right'||align==='end'?x-w:x;
  m.textAlign='left';
  for(const s of padBits(t)){ const n=PADCH_NAME[s];
    if(n){ const q=padWide(n,px); padSym(m,n,cx+q/2,y-px*0.36,px); cx+=q; }
    else { m.fillText(s,cx,y); cx+=m.measureText(s).width; } }
}
