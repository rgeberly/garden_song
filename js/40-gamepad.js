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
   - R1 also runs; L1 / R1 change tabs, L2 / R2 turn pages (gpShoulder)
   - the rhythm game: d-pad left, d-pad right, square, circle are the lanes left to right (GP_LANE), and L2 the thumb that bends a held note;
     Options stops the song
   - out on the map the right stick zooms (up closer, down further; pressed in, back to 100%)
   - fishing: hold L2 and press R2 to cast, wind the right stick round to reel (gpReel), the left stick up and down for the rod
   While it's the last thing touched (padOn) the touch pad and buttons are put away (padUse) and hints show its symbols: PlayStation's, or Xbox's letters
   (Settings > Controller, kgs-pad). A symbol is one character of a string (PADCH), drawn as a little
   badge by T (00-core.js: padText); HT picks a hint's words for touch, keys or controller.
   ================================================================ */
let PAD_STYLE=(()=>{ try{ return localStorage.getItem('kgs-pad')==='xbox'?'xbox':'ps'; }catch(e){ return 'ps'; } })();
function setPadStyle(v){ PAD_STYLE=v; try{ localStorage.setItem('kgs-pad',v); }catch(e){} }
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
  const L=Array.from({length:17},(_,i)=>down(B[odd?(i<12?GP_SONY[i]:99):i]));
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
  const R=padRead(p); if(PAD_SWAP&&G.scene!=='rhythm'){ const t0=R.b[0]; R.b[0]=R.b[1]; R.b[1]=t0; }     /* (confirm and cancel swapped: not the rhythm game's lanes) */
  const mag=Math.hypot(R.x,R.y), stick=mag>GP_DEAD;
  const dx=(R.b[15]?1:0)-(R.b[14]?1:0), dy=(R.b[13]?1:0)-(R.b[12]?1:0), dpad=dx||dy;
  if(!GP.ui&&(stick&&mag>0.5||Math.hypot(R.rx,R.ry)>0.6||R.b.some((d,i)=>d&&!GP.was[i]))) gpTouched();
  if(G.scene!==GP.scene){ GP.scene=G.scene; GP.lock=true; gpLanesUp(); if(G.scene!=='fishing') gpFishKeys(false,0); }
  if(!stick&&!dpad) GP.lock=false;
  /* the stick as a direction */
  const v=dpad?{x:dx/Math.hypot(dx,dy),y:dy/Math.hypot(dx,dy)}:stick?{x:R.x/mag,y:R.y/mag}:null, amp=dpad?1:clamp((mag-GP_DEAD)/(GP_FULL-GP_DEAD),0,1);
  const held=GP.ui&&G.scene==='world'&&(R.b[1]||R.b[5]);
  GP.run=held;
  const rdt=Math.min(60,now-(GP.t||now)); GP.t=now;
  if(G.scene==='world'&&GP.ui&&Math.abs(R.ry)>0.25) zoomBy(Math.exp(-Math.sign(R.ry)*(Math.abs(R.ry)-0.25)/0.75*rdt*0.0013));        /* (the right stick: up closer, down further) */
  if(G.scene==='world'){
    if(typeof padId!=='number'){                                                /* (a finger on the touch pad has it) */
      if(v){ padId='gp'; padVec=v; padAmp=amp; }
      else if(padId==='gp'){ padId=null; padVec={x:0,y:0}; } } }
  else { if(padId==='gp'){ padId=null; padVec={x:0,y:0}; }
    const tree=typeof treePageNow==='function'&&treePageNow();                 /* (on the tree pages the stick moves a cursor, the D-pad steps: 44-trees.js) */
    if(tree&&stick&&!dpad&&!GP.lock) treeStick(R.x,R.y,amp,rdt);
    if(G.scene!=='rhythm'&&!GP.lock) gpArrows(v&&(dpad||mag>0.5&&!tree)?v:null,now); else GP.dir=null; }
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
  if(d!==GP.dir){ GP.dir=d; GP.rep=now+PAD_DELAY; if(d&&G.scene!=='calib') onPress(d); else if(d&&calib&&calib.result) onPress(d); }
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
  if(i===11&&S==='world'){ setZoom(1); return; }              /* (the right stick pressed in) */
  if(i>=12) return;                                        /* (the d-pad: gpPoll) */
  if(i===0){ if(S==='world') btnHeld=true; onPress('enter'); }
  else if(i===1){ if(S==='world') btnBHeld=true; onPress('escape'); }
  else if(i===2){ if(S==='battle') onPress('f'); else if(S==='boutique') onPress('r'); else if(S==='sys') onPress('o'); else if(S==='calib') onPress('enter'); }
  else if(i===9&&WIDE&&(S==='world'||S==='sys'&&onHome()&&sys.focus==='tabs')) onPress('c');   /* (Options: the calendar, 42-wide-menus.js) */
  else if(i===3||i===9){ if(S==='calendar') onPress('m'); else if(S==='world'||S==='sys') onPress('m'); else if(S==='battle'&&i===3) onPress('i'); else if(S==='title'||S==='calib') onPress('enter'); }
  else if(i===8){ if(S==='world') onPress('t'); }
  else if(i>=4&&i<=7){ if(S==='world'){ if(i===5&&G.runMode==='toggle') onPress('escape'); } else gpShoulder(i%2?1:-1,i>=6); }
}
function gpUp(i){
  if(i===0&&G.scene==='cooking') ckRelease(); if(i===0) btnHeld=false; if(i===1) btnBHeld=false; if(i===6&&R_) R_.thumb=false;
  if(i in GP.lanes){ const l=GP.lanes[i]; delete GP.lanes[i]; if(!Object.values(GP.lanes).includes(l)) laneUp(l); }
}
/* L1 / R1 (tabs) and L2 / R2 (big: pages); d: -1 back, 1 on */
function gpShoulder(d,big){
  const S=G.scene;
  if(S==='shop'&&WIDE){ if(!shop.confirm){ if(big) menuClick(null,()=>shelfPage(d)); else onPress(d<0?'q':'e'); } }
  else if(S==='shop'){ if(!shop.confirm) onPress(big?(d<0?'q':'e'):(d<0?'arrowleft':'arrowright')); }
  else if(S==='sys') menuClick(null,()=>sysShoulder(d,big));
  else if(S==='battle'&&B&&B.turn==='player'&&!B.over&&['skills','items','pep'].includes(B.menu)) menuClick(null,()=>{ const n=subList().length; if(n) setSub(clamp(B.sub+d*SUB_ROWS,0,n-1)); });
  else if(S==='ask'&&ask) menuClick(null,()=>{ ask.idx=clamp(ask.idx+d*ASK_FIT,0,askChoices().length-1); askScroll(); });
  else if(S==='menu') menuClick(null,()=>{ menu.idx=clamp(menu.idx+d*seedFit(),0,menu.items.length-1); seedSee(); });
}
function sysShoulder(d,big){
  if(sys.prune){ if(!big) pruneSwap(); else if(sysTab()==='Skill Tree') stepWho(d); return; }   /* (Gerald's pruning: the two trees, and whose) */
  if(modal()||sys.share||sys.eq||sys.focus==='sing') return;
  if(sys.loreSel){ loreFlip(d); return; }
  const list=sys.focus==='list', t=sysTab();
  if(!big||!list){                                         /* (from inside a page, straight into the next tab's) */
    const who=sys.who; sysSetTab(sys.tab+d);
    if(list){ if(pagesWho()) sysOpenWho(who); else sysOpenTab(); } else sys.focus='tabs';
    return; }
  if(pagesWho()){ stepWho(d); return; }
  if(t==='Items'&&sys.cat){ stepCat(d); return; }
  if(t==='Party') return;
  const n=sysRows().rows.length; if(!n) return;
  sys.idx=clamp(sys.idx+d*rowsFit(),0,n-1); if((sysRows().rows[sys.idx]||{}).head) sys.idx=clamp(sys.idx+1,0,n-1); sysSee(sys.idx);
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
const HT=(touch,key)=>padOn()?padWords(key):IS_TOUCH?touch:key;
/* words said whatever's in her hands, with a button in them ("Hold B to run") */
const HB=t=>padOn()?padWords(t):t;
const TITLE_PAD=()=>"move: stick    act: "+PADCH.cross+"    back: "+PADCH.circle+"    menu: "+PADCH.triangle;
/* ---------- the symbols ---------- */
const PAD_LOOK={ps:{cross:['#8ab4ff'],circle:['#ff8a8a'],square:['#f0a0dc'],triangle:['#7ae0b8'],l1:['L1'],r1:['R1'],l2:['L2'],r2:['R2'],rs:['#e8eeff','R'],opt:['#e8eeff','≡'],dl:['#e8eeff'],dr:['#e8eeff']},
  xbox:{cross:['#7ee08a','A'],circle:['#ff8a7a','B'],square:['#7ab0ff','X'],triangle:['#ffd860','Y'],l1:['LB'],r1:['RB'],l2:['LT'],r2:['RT'],rs:['#e8eeff','R'],opt:['#e8eeff','≡'],dl:['#e8eeff'],dr:['#e8eeff']}};
const PADCH_NAME={}; for(const k in PADCH) PADCH_NAME[PADCH[k]]=k;
/* swapping confirm and cancel (Settings > Confirm button, kgs-padswap; the user, Dec 17): cross and circle trade jobs as
   the controller's read (gpPoll), everywhere but the rhythm game's lanes, and the hints follow: PADCH's cross and circle
   mean "confirm" and "back", so they trade symbols (PADCH_NAME, made first, keeps each symbol's own picture) */
let PAD_SWAP=(()=>{ try{ return localStorage.getItem('kgs-padswap')==='1'; }catch(e){ return false; } })();
const PADCH_ORIG={cross:PADCH.cross,circle:PADCH.circle};
function padSwapApply(){ PADCH.cross=PAD_SWAP?PADCH_ORIG.circle:PADCH_ORIG.cross; PADCH.circle=PAD_SWAP?PADCH_ORIG.cross:PADCH_ORIG.circle; }
function setPadSwap(on){ PAD_SWAP=!!on; try{ localStorage.setItem('kgs-padswap',PAD_SWAP?'1':'0'); }catch(e){} padSwapApply(); }
padSwapApply();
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
