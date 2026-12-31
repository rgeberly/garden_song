/* ================================================================
   A GAME IN A FILE, AND THE GAME INSTALLED (Dec 31, 2026; the user's: "start with the website version of the player, with save to a file option")
   Played from the website, the saves are the browser's, and clearing its data takes them. So a game can be kept as a file of its own (the title's
   Backups, or the menu's Save page) and brought back from one at the title, on this device or any other: phone to computer and back. It took the
   place of the save code to copy and paste; a file holding just one of those still opens. ("Copy" and "bring back", so "Save" only ever means a
   slot: the user, Dec 31. The pages themselves: 143-saving.js.)
     saveFile(n, code)      the game being played, or slot n's -> "Sunshine Song - Lv 10, Summer 1 (slot 1).txt" (.txt: phones will share and pick those). Shared
                            through the sheet on an iPhone or iPad, where a download has nowhere to go; downloaded everywhere else
     openFile(then)         pick one; then(code, peek) with what's in it, or a word on what's wrong
     SF.install             the browser's own offer to install, kept for the title's "Install the game" (titleItems); iPhones have none, so there it says how
   A browser only opens a picker, a share sheet, an install window or the full screen from a real press, which a controller's isn't: byPress waits
   for the next key or tap, and says so.
   Settings > Full screen, where the browser can. While it's on Escape stays the game's own (held down, it leaves), where the browser allows.
   ================================================================ */
const SFW={copy:"Back up a game to local storage",bring:"Bring back a game from local storage",which2:"Back up which game?",saved:n=>"Backed up in your Downloads as \""+n+"\".",shared:"Your game's backed up.",noSave:"This browser wouldn't make the file.",notOurs:"That file isn't a Sunshine Song game.",
  press:"Now press any key, or tap the screen.",  install:"Install the game",installed:"Installed! It has an icon of its own now.",ios:["Tap Share, then \"Add to Home Screen\"."],full:"Full screen",fullAbout:"The whole screen, with nothing round the game.",fullKeys:" Hold Escape to leave it."};
const SF={install:null,ios:/iPhone|iPad|iPod/.test(navigator.userAgent)||/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1,busy:false};
const sfAlone=()=>matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true;
addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); SF.install=e; });
addEventListener('appinstalled',()=>{ SF.install=null; if(G.scene==='title') TM.note=[SFW.installed]; });
/* (asked, a browser will hold on to the saves when it's short of room: only where asking shows no window) */
function sfKeep(){ try{ if(!/Firefox/.test(navigator.userAgent)&&navigator.storage&&navigator.storage.persist) navigator.storage.persist().catch(()=>{}); }catch(e){} }
/* an installed game on a phone turns the way it's set to from the first (setScreenMode, 00-core.js) */
if(sfAlone()){ sfKeep(); if(IS_TOUCH) addEventListener('pointerdown',()=>{ try{ const o=screen.orientation; if(o&&o.lock) o.lock(SCREEN_MODE==='landscape'?'landscape':SCREEN_MODE==='auto'?'any':'portrait').catch(()=>{}); }catch(e){} },{once:true}); }
/* f from a real press: now if this is one, else the next */
function byPress(f){ const A=navigator.userActivation; if(!A||A.isActive&&!(typeof padOn==='function'&&padOn())){ if(!A&&IS_TOUCH) sfNext(f); else f(); return; } if(typeof padOn==='function'&&padOn()) sfSay(SFW.press); sfNext(f); }
function sfNext(f){ const T=['pointerup','keydown'], go=e=>{ if(e.type==='keydown'){ e.preventDefault(); e.stopImmediatePropagation(); } T.forEach(t=>removeEventListener(t,go,true)); f(); }; T.forEach(t=>addEventListener(t,go,true)); }
function sfSay(t){ if(G.scene==='title') TM.note=wrapLines(t,17,330).slice(0,3); else say(t); }

/* ---------- to a file ---------- */
const sfName=(p,n)=>"Sunshine Song - Lv "+p.lv+", "+SEASON_NAME[seasonOf(p.day)]+" "+((p.day-1)%DAYS_PER_SEASON+1)+" (slot "+n+").txt";
function saveFile(n,given){ const code=given||exportCode(), p=code&&peekSave(code), say=sfSay; if(!p){ say(SFW.noSave); return; } n=n||G.slot||1; const name=sfName(p,n); sfKeep();
  const text=JSON.stringify({game:"Sunshine Song",about:"A saved game. To play it, choose Backups on the title screen, then Bring back a game from local storage.",saved:new Date().toISOString(),level:p.lv,day:p.day,coins:p.coins,code},null,1), blob=new Blob([text],{type:'text/plain'});
  const down=()=>{ try{ const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),30000); say(SFW.saved(name)); sfxAt('save_game')>0||sfxAt('menu_confirm'); }catch(e){ say(SFW.noSave); } };
  let file=null; try{ file=new File([blob],name,{type:'text/plain'}); }catch(e){}
  if(SF.ios&&file&&navigator.canShare&&navigator.canShare({files:[file]})) byPress(()=>navigator.share({files:[file]}).then(()=>{ say(SFW.shared); sfxAt('save_game'); },e=>{ if(!e||e.name!=='AbortError') down(); })); else down(); }

/* ---------- from a file ---------- */
/* the code in a file's words: ours, or a bare save code */
function sfCode(t){ t=String(t||'').replace(/^\uFEFF/,'').trim(); let c=t; try{ const o=JSON.parse(t); c=o&&o.code||''; }catch(e){ c=t.replace(/\s+/g,''); } const p=c&&peekSave(c); return p?{code:c,peek:p}:null; }
function openFile(then){ byPress(()=>{ const i=document.createElement('input'); i.type='file'; i.accept='.txt,.json,text/plain,application/json'; i.style.display='none'; document.body.appendChild(i); const done=()=>i.remove();
  i.addEventListener('change',()=>{ const f=i.files&&i.files[0]; done(); if(!f) return; if(f.size>4e6){ then(null); return; } const r=new FileReader(); r.onload=()=>then(sfCode(r.result)); r.onerror=()=>then(null); r.readAsText(f); }); i.addEventListener('cancel',done); i.click(); }); }

/* ---------- the full screen ---------- */
const sfFull=()=>!!document.fullscreenElement;
function setFull(on){ if(on===sfFull()) return; byPress(()=>{ if(!on){ document.exitFullscreen().catch(()=>{}); return; } document.documentElement.requestFullscreen({navigationUI:'hide'}).then(()=>{ try{ if(navigator.keyboard&&navigator.keyboard.lock) navigator.keyboard.lock(['Escape']).catch(()=>{}); }catch(e){} }).catch(()=>{}); }); }
if(document.fullscreenEnabled&&!/[?&]player\b/.test(location.search)&&!(IS_TOUCH&&sfAlone())){ const i=SETTINGS.findIndex(S=>S.id==='screen'); SETTINGS.splice(i+1,0,{id:'full',name:SFW.full,opts:['off','on'],label:v=>v==='on'?"On":"Off",about:()=>SFW.fullAbout+(navigator.keyboard&&navigator.keyboard.lock&&!IS_TOUCH?SFW.fullKeys:""),get:()=>sfFull()?'on':'off',set:v=>setFull(v==='on')}); }
