/* ================================================================
   SAVING (Dec 31, 2026; the user's: clearer labels, six slots, Autosave on or off, her diary, "Saving...")
   "Save" only ever means a slot; games to and from files are "Backups" (139-save-file.js).
     autoSave(now)   what the rest of the game calls whenever there's something worth keeping. Autosave on: it saves at most about once a
                     minute (SAVE_EVERY), or within a few seconds (SAVE_SOON) with `now`: after a fight, a night's sleep, on coming to another
                     place (saveTick). What it's asked to keep in between waits as SV.pend and goes in then, or as the page is put away
                     (pagehide, or a phone turning to something else), so nothing's lost by closing the game
     saveNow()       this game into its own slot, now: the menu's Save, her diary, a new game's first save
   Autosave off (a row on the menu's Save page; G.saveOff, save key `ao`: each game's own): only saveNow saves. Her diary on the bedside table asks: save and sleep
   (saved as she wakes, so it opens on the new morning: SV.wake), just sleep, just save, or never mind. A hidden copy of the game as it goes is
   kept beside the slots (kgs7_safe<n>, every SAFE_EVERY) in case the game's closed by itself, as a phone does; loading that slot then offers it,
   once. Saving, or leaving by the menu, does away with it.
   "Saving..." with her diary and quill, in the top right corner (drawSaving): only as a save's really made. In the test modes nothing's saved.
   ================================================================ */
const SVW={
  diary:"Kaitlyn's diary", sleepSave:"Save and sleep", sleep:"Just sleep", save:"Just save", no:"Never mind", written:n=>"Dear diary... Saved in slot "+n+".",
  safe:["Pick up where it stopped?","This game closed before you saved.","Yes, pick it up","No, my last save"],
  back:"Keep a spare of your games on this device, or bring one over from another.",
  which:"Save in which slot?", over:n=>"Save over slot "+n+"?", overNote:"The game saved there will be replaced.", mine:"The game you're playing.", mineAuto:"The game you're playing. It also saves by itself.", copy:"A copy of this moment, to come back to later.",
  load:"Load which game?", loadSure:n=>"Load slot "+n+"?", loadNote:"Anything since your last save will be lost.", loadAuto:"The game you're playing is saved first.", loadMine:"Back to your last save.", empty:"There's no game there.",
  quit:"Leave without saving?", quitRows:["Save and quit","Quit without saving","Keep playing"], quitNote:"Autosave is off for this game.",
  auto:"Autosave", autoOn:"Saves by itself about once a minute, and after fights, sleep and new places.", autoOff:"Saves only when you do: here in the menu, or in the diary by her bed.", saving:"Saving"
};
const SAVE_EVERY=60000, SAVE_SOON=8000, SAFE_EVERY=20000, SAVE_SHOWN=1700, SAVE_SCENES=['world','sys','shop','menu','ask','calendar','map'];
const SV={at:0,safeAt:0,shown:-1e9,pend:null,soon:false,wake:null,where:'',play:0,slot:0};
const saveOff=()=>!!G.saveOff, safeKey=n=>'kgs7_safe'+n, SAFE_NONE='none', savePlace=()=>G.area+(G.indoors?'*':'');
saveObj=(was=>function(){ const o=was.apply(this,arguments); if(G.saveOff) o.ao=1; return o; })(saveObj);
applySave=(was=>function(o){ const r=was.apply(this,arguments); G.saveOff=!!(o&&o.ao); Object.assign(SV,{pend:null,soon:false,wake:null,where:savePlace(),at:Date.now(),safeAt:Date.now(),play:G.play||0}); return r; })(applySave);
/* put a game in its slot (its code as it was when it was asked for, or as it is) */
function saveWrite(code,show){ if(NO_SAVE||OTHER_WIN) return; storeSet(slotKey(G.slot||1),code||exportCode()); Object.assign(SV,{at:Date.now(),pend:null,soon:false,play:G.play||0}); if(SV.safe){ SV.safe=0; storeSet(safeKey(G.slot||1),SAFE_NONE); } if(show) SV.shown=performance.now(); }
function saveNow(){ saveWrite(null,true); }
function saveSafe(code){ if(NO_SAVE||OTHER_WIN) return; SV.safe=1; SV.safeAt=Date.now(); storeSet(safeKey(G.slot||1),code||exportCode()); }
autoSave=function(now){ if(NO_SAVE||OTHER_WIN||G.scene==='title') return; const t=Date.now(), d=t-SV.at;
  if(saveOff()){ if(t-SV.safeAt>SAFE_EVERY){ saveSafe(); SV.pend=null; } else SV.pend=exportCode(); return; }
  if(d>(now?SAVE_SOON:SAVE_EVERY)) saveWrite(null,true); else { SV.pend=exportCode(); if(now) SV.soon=true; } };
/* every couple of seconds: a new place, what's waiting, and the save asked for with a night's sleep */
function saveTick(){ if(NO_SAVE||OTHER_WIN||G.scene!=='world'||story||FT) return;
  if(SV.wake!=null){ if(G.day>SV.wake){ SV.wake=null; saveNow(); } return; }
  const w=savePlace(); if(w!==SV.where){ SV.where=w; autoSave(true); }
  if(SV.pend){ const d=Date.now()-(saveOff()?SV.safeAt:SV.at); if(d>(saveOff()?SAFE_EVERY:SV.soon?SAVE_SOON:SAVE_EVERY)){ if(saveOff()){ saveSafe(); SV.pend=null; } else saveWrite(null,true); } } }
setInterval(saveTick,2000);
/* put away: what's waiting goes in without a word (as it is now where that's safe to keep, else as it was when asked for) */
function savePutAway(){ if(NO_SAVE||OTHER_WIN||G.scene==='title'||calib) return; const free=SAVE_SCENES.includes(G.scene)&&!story&&!FT&&!openingOn();
  if(!SV.pend&&!(free&&Date.now()-SV.at>4000)) return; const code=free?null:SV.pend; if(saveOff()){ saveSafe(code); SV.pend=null; } else saveWrite(code,false); }
addEventListener('pagehide',savePutAway); document.addEventListener('visibilitychange',()=>{ if(document.hidden) savePutAway(); });
/* and before a fight, which can't be saved in the middle of */
enterBattle=(was=>function(){ if(SV.pend&&G.scene==='world') savePutAway(); return was.apply(this,arguments); })(enterBattle);

/* ---------- the Save page's words (10-menu-pause.js draws its rows) ---------- */
function saveRowWords(i,P,y,sel){ if(i!==2){ TS(SAVE_ACTIONS[i],P.x+P.w/2+10,y+28,fitSize(SAVE_ACTIONS[i],21,P.w-52,sel,15),'#f4f6ff','center',sel); return; }
  TS(SVW.auto+":  ◀  "+(saveOff()?"Off":"On")+"  ▶",P.x+P.w/2+10,y+28,21,'#f4f6ff','center',sel); }
const saveFootY=P=>P.y+pageRowsY()+SAVE_ACTIONS.length*44+26;
function saveFootWords(P){ const t=saveOff()?SVW.autoOff:SVW.autoOn, fs=wideUp(15); wrapLines(t,fs,P.w-40).forEach((ln,i)=>TS(ln,P.x+P.w/2,saveFootY(P)+26+i*(WIDE?21:18),fs,'#aab6e8','center')); }

/* ---------- her diary ---------- */
function diaryChoices(){ const L=[{id:'savesleep',name:SVW.sleepSave},{id:'night',name:SVW.sleep}]; if(G.clock<12*60-30) L.push({id:'nap',name:"Nap till noon",to:12*60}); if(G.clock<18*60-30) L.push({id:'nap',name:"Nap till 6 PM",to:18*60});
  L.push({id:'save',name:SVW.save},{id:'no',name:SVW.no}); return L; }
function diaryDo(c){ if(c.id==='savesleep'){ SV.wake=G.day; goToSleep(false); return true; } if(c.id==='save'){ saveNow(); say(SVW.written(G.slot||1)); sfxAt('save_game')>0||sfxAt('menu_confirm'); return true; } return false; }

/* ---------- the menu's Save page, and the slots' window over it ---------- */
const saveFresh=()=>!saveOff()||(G.play||0)-SV.play<4000;          /* (nothing much to lose) */
function savePage(i){ if(i===2){ G.saveOff=!G.saveOff; saveNow(); sfxAt('menu_toggle'); return; }          /* (saved either way, or it would be forgotten) */
  if(i===3){ saveFile(); return; } readSlots();
  if(i===0) sys.slotPick={idx:(G.slot||1)-1,sure:false}; else if(i===1) sys.slotPick={idx:(G.slot||1)-1,sure:false,load:true};
  else if(saveFresh()){ if(!saveOff()) saveWrite(null,false); saveLeave(); } else { sys.slotPick={idx:0,quit:true}; sfxAt('menu_confirm'); } }
/* out by the menu: the hidden copy isn't wanted */
function saveLeave(){ if(SV.safe){ SV.safe=0; storeSet(safeKey(G.slot||1),SAFE_NONE); } SV.pend=null; toTitle(); }
const slotRows=()=>sys.slotPick.quit?3:SAVE_SLOTS, slotBox=()=>{ const h=48+slotRows()*PICK.row+24; return {x:PICK.x,y:Math.round(clamp(PICK.y+(48+3*PICK.row+22-h)/2,6,Math.max(6,BAND_BOT()-h-6))),w:PICK.w,h}; };
function slotGo(){ const S=sys.slotPick, n=S.idx+1;
  if(S.quit){ sys.slotPick=null; if(n===1){ saveNow(); saveLeave(); } else if(n===2) saveLeave(); else sfxAt('menu_cancel'); return; }
  if(!S.load){ slotSave(n); return; }
  if(!SLOTS[n-1]){ sfxAt('cant_do_that'); return; } if(!S.sure){ S.sure=true; sfxAt('menu_confirm'); return; }
  sys.slotPick=null; sfxAt('menu_confirm'); if(!saveOff()) saveWrite(null,false); else if(SV.safe){ SV.safe=0; storeSet(safeKey(G.slot||1),SAFE_NONE); } SV.pend=null; beginSlot(n,'load'); }
function slotKeyed(k){ const S=sys.slotPick, n=slotRows(); if(isUp(k)||isDown(k)){ S.idx=(S.idx+(isUp(k)?n-1:1))%n; S.sure=false; sfxAt('menu_move'); } else if(isOk(k)) slotGo(); else if(isBack(k)){ sfxAt('menu_cancel'); if(S.sure) S.sure=false; else sys.slotPick=null; } }
function slotTouched(x,y){ const S=sys.slotPick, Q=slotBox(), j=Math.floor((y-Q.y-40)/PICK.row); if(!(x>Q.x&&x<Q.x+Q.w&&y>Q.y&&y<Q.y+Q.h)){ sys.slotPick=null; return; } if(j<0||j>=slotRows()) return; if(S.idx===j) slotGo(); else { S.idx=j; S.sure=false; } }
function slotWindow(){ const Q=slotBox(); rpgWin(Q); winCursor(Q.x+6,Q.y+40+sys.slotPick.idx*PICK.row,Q.w-12,PICK.row-2); }
function slotWords(){ const S=sys.slotPick, Q=slotBox(), cx=Q.x+Q.w/2, n=S.idx+1, mine=n===(G.slot||1), foot=(t,bad)=>TSfit(t,cx,Q.y+Q.h-11,Q.w-16,15,bad?'#ff9a8a':'#b8f0a0','center');
  const top=t=>TSfit(t,cx,Q.y+26,Q.w-20,20,S.sure?'#ffe08a':'#f4f6ff','center',true);
  if(S.quit){ top(SVW.quit); SVW.quitRows.forEach((t,i)=>TS(t,cx,Q.y+40+i*PICK.row+25,18,i===S.idx?'#ffe08a':'#f4f6ff','center',i===S.idx)); foot(SVW.quitNote); return; }
  top(S.load?S.sure?SVW.loadSure(n):SVW.load:S.sure?SVW.over(n):SVW.which);
  for(let i=0;i<SAVE_SLOTS;i++){ const y=Q.y+40+i*PICK.row, cur=i+1===(G.slot||1); TS("Slot "+(i+1)+(cur?"  (playing)":""),Q.x+38,y+17,18,cur?'#b8f0a0':'#f4f6ff',null,i===S.idx); TSfit(slotLine(SLOTS[i]),Q.x+38,y+34,Q.w-48,15,SLOTS[i]?'#aab6e8':'#7c84b0'); }
  if(S.load) foot(!SLOTS[n-1]?SVW.empty:!saveOff()?mine?SVW.loadMine:SVW.loadAuto:SVW.loadNote,saveOff()&&!!SLOTS[n-1]&&!saveFresh()); else foot(S.sure?SVW.overNote:mine?saveOff()?SVW.mine:SVW.mineAuto:SVW.copy,S.sure); }

/* ---------- the title ---------- */
/* the title's list, on Load Game when there's a game to load */
function titleHome(){ if(TM.mode!=='main'||TM.ask) return; const i=titleItems().findIndex(o=>o.id==='load'); TM.idx=Math.max(0,i); }
function titleBack(){ const f=TM.for, up=TM.mode==='slots'&&(f==='copy'||f==='file')?'backups':'main', was=TM.mode; TM={mode:up,idx:0,ask:null}; const id=up==='backups'?f==='copy'?'copy':'bring':was==='backups'?'backups':f; TM.idx=Math.max(0,titleItems().findIndex(o=>o.id===id)); sfxAt('menu_cancel'); }
function titleDo(id){
  if(id==='back'){ titleBack(); return true; }
  if(id==='settings'){ fadeThrough(()=>setupOpen(()=>fadeThrough(()=>{ calib=null; toTitle(); }),()=>toTitle(),true)); return true; }
  if(id==='backups'){ TM={mode:'backups',idx:0,ask:null,note:wrapLines(SVW.back,17,300)}; return true; }
  if(id==='bring'){ openFile(o=>{ if(G.scene!=='title'||FT) return; if(!o){ TM.err=SFW.notOurs; sfxAt('cant_do_that'); return; } const e=SLOTS.findIndex(s=>!s); TM={mode:'slots',for:'file',ask:null,idx:Math.max(0,e),code:o.code,peek:o.peek}; }); return true; }
  if(id==='install'){ const P=SF.install; if(!P){ TM.note=SFW.ios; return true; } byPress(()=>{ SF.install=null; try{ P.prompt(); }catch(e){} }); return true; }
  return false; }
function titleCopy(n){ storeGet(slotKey(n)).then(code=>{ if(code) saveFile(n,code); else sfxAt('cant_do_that'); if(TM.mode==='slots'&&TM.for==='copy'){ const note=TM.note; titleBack(); TM.note=note; } }); }
/* a slot to load: if a hidden copy got further than its save, ask which */
let titleBusy=false;
function titleLoad(n){ if(titleBusy) return; titleBusy=true; storeGet(safeKey(n)).then(s=>{ titleBusy=false; if(G.scene!=='title'||FT) return; const p=s&&s!==SAFE_NONE?peekSave(s):null, q=SLOTS[n-1];
    if(p&&q&&p.pt>q.pt+3){ TM.ask={n,idx:0,safe:s}; return; } beginSlot(n,'load'); }).catch(()=>{ titleBusy=false; beginSlot(n,'load'); }); }
function titleAnswer(q,yes){ if(!q.safe){ if(yes) slotChosen(q.n); return; }
  if(!yes){ storeSet(safeKey(q.n),SAFE_NONE); beginSlot(q.n,'load'); return; }
  G.slot=q.n; lastSlot=q.n; storeSet('kgs7_last',String(q.n)); TM={mode:'main',idx:0,ask:null}; importCode(q.safe); SV.safe=1; SV.play=-1e9; fadeThrough(()=>startGame(),worldReady); }

/* ---------- "Saving..." ---------- */
function drawSaving(now){ const t=now-SV.shown; if(!(t>=0&&t<SAVE_SHOWN)) return; const a=Math.min(1,t/160,(SAVE_SHOWN-t)/300), W=typeof WIDE!=='undefined'&&WIDE, fs=W?15:19, s=W?25:32, w=TW(SVW.saving+'...',fs,true), x=(W?SCR_W:LW)-w-s-20, y=W?10:12, im=shopCut('diary and quill');
  m.save(); m.setTransform(1,0,0,1,0,0); m.globalAlpha=a*0.62; m.fillStyle='#0a0f2a'; m.beginPath(); m.roundRect(x*SC,y*SC,(w+s+14)*SC,(s+4)*SC,8*SC); m.fill(); m.globalAlpha=a;
  if(im){ const iw=im.naturalWidth||im.width, ih=im.naturalHeight||im.height, k=s/Math.max(iw,ih), wag=Math.sin(t/70)*0.05; m.imageSmoothingEnabled=true; m.imageSmoothingQuality='high'; m.translate((x+5+s/2)*SC,(y+2+s/2)*SC); m.rotate(wag); m.drawImage(im,-iw*k/2*SC,-ih*k/2*SC,iw*k*SC,ih*k*SC); m.setTransform(1,0,0,1,0,0); }
  TDots(SVW.saving,1+Math.floor(t/260)%3,x+s+9+w/2,y+s/2+2+fs*0.34,fs,'#f4f6ff',true); m.restore(); }
drawGiftCard=(was=>function(){ const r=was.apply(this,arguments); if(G.scene!=='title') drawSaving(performance.now()); return r; })(drawGiftCard);
