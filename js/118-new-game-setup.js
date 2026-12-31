/* ================================================================
   BEFORE A NEW GAME (Dec 27, 2026, the user's): a page of settings first, then the rhythm timing, then the opening
   beginSlot (13-main.js) opens it (setupOpen) on the same plain dark screen as the timing (scene 'calib', 11-rhythm.js, as the flute grip borrows it):
   difficulty, portrait or landscape, special effects, frames a second, and the controller's button names if one's connected. Left and right (or a
   tap on the arrows) change the picked row at once, Start goes on, and back goes to the title with nothing of the new game kept. The rows are Settings'
   own (SETTINGS, 10-menu-pause.js: by id), but their words are here: SETW.
   ================================================================ */
const SETW={title:"Before we begin",go:"Start",foot:"You can change any of this later, in Settings.",
  title2:"Settings",done:"Done",foot2:"There are more in the game's menu.",
  name:{diff:"Difficulty",screen:"Screen",full:"Full screen",gfx:"Special effects",cap:"Frames a second",pad:"Controller"},
  about:{gfx:{off:"Plain pictures. The easiest on an older phone.",low:"A little light and weather. Easy on a phone.",medium:"Soft light, reflections and weather. Good for most.",high:"More of everything, for a computer or a newer phone.",max:"All of it, all the way up.",custom:"Set one by one, in Settings."},
    pad:{ps:"Hints show a PlayStation controller's buttons.",xbox:"Hints show an Xbox controller's buttons.",nintendo:"Hints show a Nintendo controller's buttons. A confirms and B goes back."}}};
const SETUP_ROWS=['diff','screen','gfx','cap','pad'], TITLE_ROWS=['screen','full','gfx','cap','pad'], setupRows=()=>(calib&&calib.title?TITLE_ROWS:SETUP_ROWS).filter(id=>id!=='pad'||padFound()||padOn()).map(id=>SETTINGS.find(s=>s.id===id)).filter(Boolean);
function setupOpen(then,back,title){ initAudio(); padGuess(); calib={setup:true,sel:0,then,back,was:'title',title:!!title}; G.scene='calib'; }      /* (title: the title screen's own Settings, without what belongs to one game. Dec 31) */
const SET_BOX={x:20,y:18,w:LW-40,h:444,row:46,top:56}, setupRowAt=i=>({x:SET_BOX.x+10,y:SET_BOX.y+SET_BOX.top+i*SET_BOX.row,w:SET_BOX.w-20,h:SET_BOX.row-5}),
  setupGo=()=>({x:LW/2-70,y:SET_BOX.y+SET_BOX.h-54,w:140,h:42});
function setupStep(S,d){ const o=S.opts, i=o.indexOf(S.get()), v=o[(Math.max(0,i)+d+o.length)%o.length]; if(o.length<2){ sfxAt('cant_do_that'); return; } S.set(v); sfxAt('menu_toggle'); }      /* (not stepSetting: that would save) */
function setupDone(){ const C=calib; if(C.closing) return; C.closing=true; sfxAt('menu_confirm'); C.then(); }
function setupBack(){ const C=calib; if(C.closing||FT) return;      /* (not while it's still fading in: a second fade is refused, and it would stick) */ C.closing=true; sfxAt('menu_cancel'); fadeThrough(()=>{ calib=null; C.back(); }); }
calibKey=(was=>function(k){ const C=calib; if(!C||!C.setup) return was(k); if(C.closing) return; const L=setupRows(), n=L.length; C.sel=Math.min(C.sel,n);
  if(isBack(k)) setupBack(); else if(isUp(k)||isDown(k)){ C.sel=(C.sel+(isDown(k)?1:-1)+n+1)%(n+1); sfxAt('menu_move'); }
  else if(C.sel===n){ if(isOk(k)) setupDone(); } else if(isLeft(k)||isRight(k)||isOk(k)) setupStep(L[C.sel],isLeft(k)?-1:1); })(calibKey);
calibTouch=(was=>function(x,y){ const C=calib; if(!C||!C.setup) return was(x,y); if(C.closing) return; const hit=r=>x>r.x&&x<r.x+r.w&&y>r.y&&y<r.y+r.h, L=setupRows();
  if(hit(setupGo())){ C.sel=L.length; setupDone(); return; }
  L.forEach((S,i)=>{ const r=setupRowAt(i); if(hit(r)){ C.sel=i; setupStep(S,x<r.x+r.w*0.62&&x>r.x+r.w*0.44?-1:1); } }); })(calibTouch);
updateCalib=(was=>function(dt){ if(calib&&calib.setup) return; was(dt); })(updateCalib);
drawCalib=(was=>function(){ const C=calib; if(!C||!C.setup) return was();
  wipeBuf(); m.save(); m.setTransform(1,0,0,1,0,0); m.fillStyle='#060a1a'; m.fillRect(0,0,m.canvas.width,m.canvas.height); m.restore();
  const Q=SET_BOX, L=setupRows(), go=setupGo(), cx=LW/2; C.sel=Math.min(C.sel,L.length); panel(Q.x,Q.y,Q.w,Q.h);
  L.forEach((S,i)=>{ const r=setupRowAt(i); menuRow(r.x,r.y,r.w,r.h,C.sel===i); }); winButton(go.x,go.y,go.w,go.h,C.sel===L.length);
  blit(); TS(C.title?SETW.title2:SETW.title,cx,Q.y+36,25,WIN_TXT.title,'center',true);
  L.forEach((S,i)=>{ const r=setupRowAt(i), y=r.y+r.h/2+6.5, v=S.label(S.get()), on=C.sel===i, mx=r.x+r.w*0.735, hw=r.w*0.25; TSfit(SETW.name[S.id],r.x+36,y,r.w*0.49-42,18,on?WIN_TXT.title:WIN_TXT.body,'left',on); TSfit(v,mx,y,hw*2-34,18.5,on?WIN_TXT.gold:'#ffffff','center',true); if(S.opts.length>1){ TS("◀",mx-hw+4,y-1,13,on?WIN_TXT.gold:'#8f9cd0','center'); TS("▶",mx+hw-4,y-1,13,on?WIN_TXT.gold:'#8f9cd0','center'); } });
  const S=L[C.sel], y0=Q.y+Q.top+SETUP_ROWS.length*Q.row+20; if(S){ const v=S.get(), t=(SETW.about[S.id]||{})[v]||S.about(v); wrapLines(t,16.5,Q.w-36).slice(0,3).forEach((l,i)=>TS(l,cx,y0+i*19,16.5,WIN_TXT.body,'center')); }
  TSfit(C.title?SETW.foot2:SETW.foot,cx,go.y-12,Q.w-24,14.5,WIN_TXT.gold,'center'); TS(C.title?SETW.done:SETW.go,cx,go.y+27,20,WIN_TXT.title,'center',true); })(drawCalib);
