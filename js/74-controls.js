/* ================================================================
   CONTROLS (the user, Dec 22, 2026): Settings > Controls, which key or button does what.
   The game reads its own keys everywhere (J accepts, H goes back, WASD, M the menu...: 05-input.js), and a
   controller presses those same keys by its buttons' standard numbers (40-gamepad.js). So nothing that reads
   input changes: a binding is applied as the input comes in.
   - Keyboard: KEYMAP[job] is the key that does that job (KEY_ACTS: each job and the game's own key for it).
     ctlKey(raw) turns a key pressed into the game's key (keydown and keyup, 05-input.js: keyAs). A key that was a
     job's own and has been moved off does nothing. Enter, Space, Esc, Shift and the arrows go on working as
     ever unless they're given a job. Not in the rhythm game: its lanes are H J K L, 1 2 3 4 and the arrows,
     whatever's bound. Fishing and cooking read the game's keys, so they follow. Kept in kgs-keys.
   - Controller: PADMAP[job] is the button (40-gamepad.js: padAs in gpPoll, PAD_ACTS here for their names).
     Not the sticks or the d-pad, nor the rhythm game's lanes, nor Big Bro's Backyard, which goes by where
     the buttons sit. Fishing's L2 and R2 follow. Kept in kgs-padkeys. Settings > Confirm button is the same
     binding (setPadSwap).
   - Binding: A on a row listens (CTL.listen) for the next key (ctlCapture, from keydown) or button
     (ctlPadHeard, from gpPoll); one that has a job already trades with this one. Esc, a press on the other
     kind of device, a tap, or CTL_WAIT with nothing pressed leaves it as it was. So a keyboard alone or a
     controller alone can do its own list.
   - The page is a window of Settings like Sound (sys.gfx 'controls', ctlRows): the first row picks the
     list (CTL.dev), then a row a job (press: what A does; shown: what's at its right), then Back to defaults.
   - Hints that still name a key (fishing's and cooking's prompts in play, the title's line) follow: keyWords,
     TITLE_KEYS; a controller's symbols follow by PADCH (padMapApply).
   ================================================================ */
const KEY_ACTS=[
  ['up',"Up",'w',"Walking, and up a menu. The up arrow does too."],
  ['down',"Down",'s',"Walking, and down a menu. The down arrow does too."],
  ['left',"Left",'a',"Walking, and left in a menu. The left arrow does too."],
  ['right',"Right",'d',"Walking, and right in a menu. The right arrow does too."],
  ['ok',"Confirm",'j',"Accepts, talks, picks things up. Enter and Space do too."],
  ['back',"Back · run",'h',"Goes back. Out on the map it's the running button. Esc does too."],
  ['menu',"Menu",'m',"Opens the menu, and closes it."],
  ['cal',"Calendar",'c',"The season's days, and what's coming up."],
  ['map',"Map",'n',"Your map: where you've been, and what's there."],
  ['wait',"Wait",'t',"Lets an hour or a few go by."],
  ['tabl',"Previous tab",'q',"The tab or the page before."],
  ['tabr',"Next tab",'e',"The next tab or page. Out on the map it acts, as Confirm does."],
  ['pgup',"Page up",'pageup',"A page up a list. In a fight, slower."],
  ['pgdn',"Page down",'pagedown',"A page down a list. In a fight, quicker."],
  ['speed',"Fight speed · favorite",'f',"A fight's speed, round and round. In the Items list, a favorite."],
  ['auto',"Auto battle",'g',"In a fight, everyone does the last thing they were told to, round after round, till it's pressed again."],
  ['bars',"Party bars",'b',"Out on the map, shows or hides everyone's HP and MP and what's left in the picnic basket."],
  ['look',"Look",'i',"In a fight, anyone's info."],
  ['opt',"Optimize · radar",'o',"Optimize on the Equip page, the radar on Status, the other tree while pruning."],
  ['dflt',"Default look",'r',"The Wardrobe's Default look."]];
const PAD_ACTS=[
  [0,"Confirm","Accepts, talks, picks things up."],
  [1,"Back · run","Goes back. Out on the map it's the running button."],
  [3,"Menu · look","The menu. In a fight, anyone's info."],
  [9,"Menu · calendar","The menu. On a wide screen, the calendar."],
  [2,"Auto battle · party bars","A fight's Auto. Out on the map, everyone's HP and MP. Optimize, Status's radar, the Wardrobe's Default look."],
  [10,"Map","Your map. A PlayStation controller's touchpad always opens it too."],
  [8,"Wait","Lets an hour or a few go by."],
  [4,"Previous tab · zoom","The tab before. Out on the map, hold it and push the right stick up or down to zoom."],
  [5,"Next tab · run","The next tab. Out on the map it runs too."],
  [6,"Page up","A page up a list. In a fight, slower. Fishing: winds up the cast."],
  [7,"Page down","A page down a list. In a fight, quicker. Fishing: casts."],
  [11,"Zoom to 100%","Out on the map."]];
const KEY_OWN={}; KEY_ACTS.forEach(A=>{ KEY_OWN[A[2]]=A[0]; });
const KEYMAP_DEF=()=>{ const M={}; KEY_ACTS.forEach(A=>{ M[A[0]]=A[2]; }); return M; };
/* keys that can't be given a job (Esc leaves the asking) */
const KEY_NEVER=['escape','meta','os','alt','altgraph','control','tab','contextmenu','unidentified','dead','process','capslock','numlock','scrolllock','printscreen','f5','f11','f12'];
const keyOk=k=>typeof k==='string'&&k.length>0&&!KEY_NEVER.includes(k);
let KEYMAP=(()=>{ const M=KEYMAP_DEF();
  try{ const S=JSON.parse(localStorage.getItem('kgs-keys')||'null');
    if(S&&typeof S==='object'){ const N={...M}; for(const id in M) if(keyOk(S[id])) N[id]=S[id]; const free='gvbxzyku'.split('');
      for(const id in M) if(!keyOk(S[id])&&Object.entries(N).some(([o,k])=>o!==id&&k===N[id])) N[id]=free.find(k=>!Object.values(N).includes(k))||N[id];      /* (a job that's new since they were kept, its key given to another: a free one) */
      if(new Set(Object.values(N)).size===KEY_ACTS.length) return N; } }catch(e){}       /* (two jobs on a key: not a list of ours) */
  return M; })();
let KEY_BY={}, KEYS_MOVED=false;
function keysApply(){ KEY_BY={}; KEYS_MOVED=false; KEY_ACTS.forEach(A=>{ KEY_BY[KEYMAP[A[0]]]=A[2]; if(KEYMAP[A[0]]!==A[2]) KEYS_MOVED=true; }); }
function keysSet(M){ KEYMAP=M; try{ localStorage.setItem('kgs-keys',JSON.stringify(M)); }catch(e){} keysApply(); }
keysApply();
/* a key pressed, as the game's own key for the job it's bound to */
function ctlKey(raw){
  if(!KEYS_MOVED||G.scene==='rhythm') return raw;
  return KEY_BY[raw]||(KEY_OWN[raw]?'unbound':raw);
}
/* a job given a key: whichever job had that key gets this one's (a swap) */
function keyBind(id,raw){ const M={...KEYMAP}, other=Object.keys(M).find(k=>M[k]===raw); if(other) M[other]=M[id]; M[id]=raw; keysSet(M); }
/* ---------- their names ---------- */
const KEY_NAMES={' ':"Space",arrowup:"↑",arrowdown:"↓",arrowleft:"←",arrowright:"→",pageup:"Page Up",pagedown:"Page Down",enter:"Enter",shift:"Shift",backspace:"Backspace",delete:"Delete",insert:"Insert",home:"Home",end:"End"};
const keyName=k=>KEY_NAMES[k]||(k.length===1?k.toUpperCase():k[0].toUpperCase()+k.slice(1));
const keyOf=id=>keyName(KEYMAP[id]);
const PAD_NAMES={ps:["Cross","Circle","Square","Triangle","L1","R1","L2","R2","Create","Options","L3","R3"],xbox:["A","B","X","Y","LB","RB","LT","RT","View","Menu","L3","R3"],nintendo:["B","A","Y","X","L","R","ZL","ZR","Minus","Plus","Left stick","Right stick"]};
const padBtnName=p=>PAD_NAMES[PAD_STYLE][p];
/* a hint written with the game's own keys, in the keys they're bound to */
function keyWords(s){ if(!KEYS_MOVED||!s) return s;
  return s.replace(/W \/ ↑/g,keyOf('up')+" / ↑").replace(/S \/ ↓/g,keyOf('down')+" / ↓").replace(/\bJ\b/g,keyOf('ok')).replace(/\bH\b/g,keyOf('back')); }
const TITLE_KEYS=()=>"move: stick / "+(KEYS_MOVED?['up','left','down','right'].map(keyOf).join(" "):"WASD")+"    act: A / "+keyOf('ok')+" / space    back: "+keyOf('back')+" / esc";
/* ---------- asking for a key or a button ---------- */
const CTL={dev:'kb',listen:null,tok:0,tapAt:0,was:null}, CTL_WAIT=6000;
function ctlOpened(){ CTL.dev=padOn()?'pad':'kb'; ctlStop(); }
function ctlListen(dev,id){
  if(performance.now()-CTL.tapAt<120) return;            /* (the tap that stopped the last one) */
  ctlStop(); CTL.listen={dev,id}; CTL.was=null; CTL.tok=setTimeout(()=>{ if(CTL.listen){ ctlStop(); sfxAt('menu_cancel'); } },CTL_WAIT); sfxAt('menu_confirm');
}
function ctlStop(){ clearTimeout(CTL.tok); CTL.listen=null; }
const ctlOn=()=>!!CTL.listen&&G.scene==='sys'&&sys&&sys.gfx==='controls';
/* a key going down while it's asking (05-input.js): true, and the key does nothing else */
function ctlCapture(raw,e){
  if(!CTL.listen) return false;
  if(!ctlOn()){ ctlStop(); return false; }
  if(e&&e.repeat) return true;                              /* (the held key that began it) */
  const L=CTL.listen;
  if(L.dev==='kb'&&keyOk(raw)){ keyBind(L.id,raw); sfxAt('menu_toggle'); } else sfxAt('menu_cancel');
  ctlStop(); return true;
}
/* the controller's buttons as read, before they're bound (gpPoll): true while it's asking, and they do nothing else */
function ctlPadHeard(b){
  if(!CTL.listen){ CTL.was=null; return false; }
  if(!ctlOn()){ ctlStop(); return false; }
  const was=CTL.was||b; CTL.was=b;                          /* (what was down as it began doesn't count) */
  for(let i=0;i<12;i++) if(b[i]&&!was[i]){ const L=CTL.listen;
    if(L.dev==='pad'){ padBind(L.id,i); sfxAt('menu_toggle'); } else sfxAt('menu_cancel');
    ctlStop(); break; }
  return true;
}
addEventListener('pointerdown',()=>{ if(CTL.listen){ ctlStop(); CTL.tapAt=performance.now(); } },true);
function ctlDefaults(){ ctlStop(); keysSet(KEYMAP_DEF()); padMapSet(PADMAP_DEF()); sfxAt('menu_toggle'); say("Controls back to defaults."); }
/* ---------- the window's rows (10-menu-pause.js: sysRows) ---------- */
function ctlRows(){
  const kb=CTL.dev==='kb', L=CTL.listen, none={opts:[],label:()=>"",get:()=>null,set:()=>{},grip:true};
  const row=(dev,id,name,about,shown)=>{ const on=L&&L.dev===dev&&L.id===id;
    return {...none,id:'c_'+dev+'_'+id,name,press:()=>ctlListen(dev,id),shown:()=>on?(kb?"Press a key":"Press a button"):shown(),
      about:()=>on?(kb?"Its new key. One with a job already trades with this one.":"Its new button. One with a job already trades with this one."):about}; };
  return [{id:'cdev',name:"Controls for",opts:['kb','pad'],label:v=>v==='kb'?"Keyboard":"Controller",
      about:v=>v==='kb'?"The keyboard's keys. The rhythm game keeps its own.":(padFound()?"":"None connected just now. ")+"The controller's buttons. The sticks and the rhythm game keep their own.",
      get:()=>CTL.dev,set:v=>{ ctlStop(); CTL.dev=v; }}]
    .concat(kb?KEY_ACTS.map(A=>row('kb',A[0],A[1],A[3],()=>keyOf(A[0]))):PAD_ACTS.map(A=>row('pad',A[0],A[1],A[2],()=>PADCH_ORIG[PAD_BTN[PADMAP[A[0]]]])))
    .concat([{...none,id:'cdef',name:"Back to defaults",press:ctlDefaults,shown:()=>"",about:()=>"The keyboard and the controller, as they first were."}]);
}
