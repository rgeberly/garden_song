/* ================================================================
   FISHING, MORE (the user, Dec 21: "I like all of those fishing ideas... Just don't make a fish super super rare"):
   - When fish bite: each kind likes a time of day and a kind of weather (FISH_LIKES). Either makes it FISH_LIKE_MUL times
     as likely, both together that again; nothing ever makes a fish less likely. And no fish that can bite is ever rarer than
     FISH_FLOOR of the bites before the time and weather are counted, nor FISH_FLOOR_AFTER after (fishFloor, in pickFish: the
     tiger shark and the dolphin were about one in a hundred). The Lore
     page of a fish she's caught says when it bites best (fishBestText).
   - Fish that tire: 18-fishing.js (FS.stam, FISH_TIRE).
   - Cap'n's Record Wall at the Chumgrinder: the board of pinned notes beside the lures on its back wall (FISH_WALL). Each
     kind has Cap'n's own mark (capnMark: between its usual biggest and the biggest there is). A catch that beats it is
     pinned up the next time she reads the wall, and the first time for each kind Cap'n pays a bounty (wallBounty);
     G.lore.fish[k].wall: the length pinned up of hers. Its words: CAPW.
   ================================================================ */
const FISH_LIKE_MUL=2, FISH_FLOOR=0.035, FISH_FLOOR_AFTER=0.025;
/* time: dawn, day, dusk, night. wx: sunny, cloudy, rain (storms too), storm, fog, snow */
const FISH_LIKES={
  minnow:{t:['day'],wx:['sunny']}, perch:{t:['dawn','day'],wx:['cloudy']}, trout:{t:['dawn','dusk'],wx:['rain']},
  bass:{t:['dawn','dusk'],wx:['cloudy']}, catfish:{t:['night'],wx:['rain']}, shad:{t:['dawn'],wx:['cloudy','snow']},
  mullet:{t:['day'],wx:['sunny']}, flounder:{t:['dusk','night'],wx:['rain']}, speckled:{t:['dawn','dusk'],wx:['fog']},
  salmon:{t:['dawn'],wx:['rain']}, croaker:{t:['dusk','night'],wx:['cloudy']}, crab:{t:['night'],wx:['sunny']},
  octopus:{t:['night'],wx:['fog']}, tarpon:{t:['dawn','dusk'],wx:['storm']}, dolphin:{t:['day'],wx:['sunny']},
  koi:{t:['dawn'],wx:['fog']}, reddrum:{t:['dawn','dusk'],wx:['rain']}, sheepshead:{t:['day'],wx:['cloudy','snow']},
  pompano:{t:['day'],wx:['sunny']}, spanish:{t:['day'],wx:['sunny']}, pufferfish:{t:['day'],wx:['cloudy']},
  stingray:{t:['night'],wx:['fog']}, tigershark:{t:['dusk','night'],wx:['storm']}};
const TIME_WORDS={dawn:"at dawn",day:"in the day",dusk:"at dusk",night:"at night"}, WX_WORDS={sunny:"in the sun",cloudy:"under clouds",rain:"in the rain",storm:"in a storm",fog:"in fog",snow:"in the snow"};
function fishTimeNow(){ const h=G.clock/60, ss=sunsetHour(); return h<8.5?'dawn':h>=ss-1.5&&h<ss+0.75?'dusk':h>=ss+0.75?'night':'day'; }
const fishWxNow=()=>{ const k=typeof wxKey==='function'?wxKey():'sunny'; return k; };
function fishLike(k){ const L=FISH_LIKES[k]; if(!L) return 1; const w=fishWxNow();
  return (L.t.includes(fishTimeNow())?FISH_LIKE_MUL:1)*(L.wx.includes(w)||L.wx.includes('rain')&&w==='storm'?FISH_LIKE_MUL:1); }
/* (no fish below FISH_FLOOR of the bites: lifted that far, each against what the rest come to) */
function fishFloor(W,fl=FISH_FLOOR){ const ks=Object.keys(W); if(ks.length<3) return W; const tot=ks.reduce((a,k)=>a+W[k],0);
  const low=ks.filter(k=>W[k]<fl*tot); if(!low.length) return W; const rest=ks.filter(k=>!low.includes(k)).reduce((a,k)=>a+W[k],0), f=fl/(1-fl*low.length);
  low.forEach(k=>{ W[k]=Math.max(W[k],f*rest); }); return W; }
/* where it lives, of the waters she can get to (the user, Dec 28) */
function fishWhereText(k){ const g=GOODS[k], L=[], on=a=>PLACES[a]&&placeOpen(a); if(on('mountain')&&g.where!=='sea') L.push("Mount Smoky"); if(on('bayside')&&BAY_FISH.includes(k)) L.push("Bayside Park"); if(on('beach')&&(g.where==='sea'||SEA_TOO.includes(k))) L.push("the Gulf dock");
  if(on('bayside')&&BAY_BIG.includes(k)) L.push("once in a long while, Bayside Park"); return L.length?"Found at: "+(L.length>1?L.slice(0,-1).join(", ")+(L.length>2?",":"")+" and "+L[L.length-1]:L[0]):null; }
function fishBestText(k){ const L=FISH_LIKES[k]; if(!L) return null; const j=a=>a.length>1?a.slice(0,-1).join(", ")+" or "+a[a.length-1]:a[0];
  return "Bites best: "+j(L.t.map(t=>TIME_WORDS[t]))+", "+j(L.wx.map(w=>WX_WORDS[w])); }

/* ---------- Cap'n's Record Wall ---------- */
const CAPW={
  title:"Cap'n's Record Wall",
  none:"???",
  pin:["Now what've you got there, googan?","Well, I'll be. That one goes on the wall.","Don't let it go to your head. Here's your bounty."],
  pinMore:["Another one for the wall? Hold still, I'm finding a nail."],
  better:["Bigger than your last one, too. I'll fix the note."],
  leave:"Leave"};
const FISH_WALL={x:200,y:243,area:'fishshop'};
const capnMark=k=>{ const [ , hi, rec]=FISH_SIZE[k]||[6,12,20]; return Math.round((hi+(rec-hi)*0.55)*2)/2; };
const wallBounty=k=>Math.max(30,Math.round((GOODS[k].value*2.5+20)/5)*5);
let nearFishWall=()=>G.area===FISH_WALL.area&&Math.abs(G.player.x-FISH_WALL.x)<44&&Math.abs(G.player.y+9-FISH_WALL.y)<22;
/* (its outline: js/data/highlights.js, fishshop's "records") */
/* what's waiting to be pinned up: her best of a kind beats Cap'n's mark, and is bigger than what's up already */
const wallDue=()=>Object.keys(G.lore.fish||{}).filter(k=>GOODS[k]&&FISH_SIZE[k]&&G.lore.fish[k].best>capnMark(k)&&G.lore.fish[k].best>(G.lore.fish[k].wall||0));
const wallKeys=()=>Object.keys(GOODS).filter(k=>GOODS[k].kind==='fish'&&FISH_SIZE[k]);
let FW=null;
function openFishWall(){
  const due=wallDue(), capn=placePeople(curPlace()).find(p=>p.name==="Cap'n"); if(!due.length||!capn){ fishWallShow(); return; }          /* (he pins them up himself: with him out of the shop they wait for him. Dec 22: his words were said as Kaitlyn's then) */
  const line=t=>({say:'npc',who:capn,text:t});
  let pay=0, first=0; due.forEach(k=>{ const L=G.lore.fish[k]; if(!L.wall){ pay+=wallBounty(k); first++; } L.wall=L.best; });
  const names=due.map(k=>GOODS[k].name), lines=first?(first>1?CAPW.pin.slice(0,1).concat(CAPW.pinMore,CAPW.pin.slice(2)):CAPW.pin):CAPW.better;
  playStory(lines.map(line).concat([{run:()=>{ if(pay){ G.coins+=pay; sfxAt('fish_wall_pin'); say1(names.join(", ")+(due.length>1?" go":" goes")+" up on the wall. +"+pay+"c"); } else sfxAt('fish_wall_pin'); autoSave(); }},{wait:400},{run:fishWallShow}])); }
const say1=t=>{ if(typeof say==='function') say(t); };
function fishWallShow(){ FW={sel:0,top:0,t:0}; padVec={x:0,y:0}; padId=null; btnHeld=false; G.scene='fishwall'; sfxAt('fish_wall_open'); }
function fishWallClose(){ FW=null; G.scene='world'; sfxAt('menu_cancel'); }
/* (a wide screen: the wall spreads out of the column, its rows taller, for words that read from across a room: bigOn, 10-menu-pause.js) */
const fwBox=()=>{ const h=Math.min(VIEW_H-40,470), w=WIDE?Math.min(SCR_W-60,500):Math.min(LW-16,344); return {x:(LW-w)/2,y:Math.max(12,(VIEW_H-h)/2-10),w,h}; };
const fwRow=()=>WIDE?50:40, fwRows=()=>Math.max(3,Math.floor((fwBox().h-96)/fwRow()));
const fwLeave=()=>{ const X=fwBox(); return {x:LW/2-50,y:X.y+X.h-38,w:100,h:28}; };
function fishWallKey(k){ if(!FW) return; const n=wallKeys().length;
  if(isBack(k)||isOk(k)||k==='e'){ fishWallClose(); return; }
  if(isUp(k)||isDown(k)){ FW.sel=clamp(FW.sel+(isUp(k)?-1:1),0,n-1); sfxAt('menu_move'); } }
function fishWallTouch(x,y){ if(!FW) return; const X=fwBox(), L=fwLeave(); if(x>=L.x-6&&x<=L.x+L.w+6&&y>=L.y-6&&y<=L.y+L.h+6||y<X.y||y>X.y+X.h){ fishWallClose(); return; }
  const n=wallKeys().length, r=fwRows(); if(y<X.y+X.h/2) FW.sel=clamp(FW.top-1,0,n-1); else FW.sel=clamp(FW.top+r,0,n-1); sfxAt('menu_move'); }
function drawFishWall(dt){ try{ drawFishWallIn(dt); } finally{ bigOff(); } }
function drawFishWallIn(dt){ if(!FW){ drawWorld(); return; } FW.t+=dt;
  heldWorld(); wipeBuf(); scrim(0.6); colOn(); const X=fwBox(), K=wallKeys(), r=fwRows(), INK='#3a2614', FW_ROW=fwRow(), big=WIDE?1:0, tw=big?300:220;
  if(FW.sel<FW.top) FW.top=FW.sel; if(FW.sel>=FW.top+r) FW.top=FW.sel-r+1;
  /* the wall: boards, and a plaque for each kind */
  b.fillStyle='rgba(0,0,0,.4)'; b.beginPath(); b.roundRect(X.x+4,X.y+6,X.w,X.h,8); b.fill();
  const g=b.createLinearGradient(X.x,0,X.x+X.w,0); g.addColorStop(0,'#6a4424'); g.addColorStop(0.5,'#8a5a30'); g.addColorStop(1,'#5a3a1e');
  b.fillStyle=g; b.beginPath(); b.roundRect(X.x,X.y,X.w,X.h,8); b.fill(); b.strokeStyle='#2a180a'; b.lineWidth=2; b.stroke();
  b.strokeStyle='rgba(30,16,4,.35)'; b.lineWidth=1; for(let y=X.y+26;y<X.y+X.h-4;y+=26){ b.beginPath(); b.moveTo(X.x+4,y); b.lineTo(X.x+X.w-4,y); b.stroke(); }
  b.fillStyle='#e8d6a8'; b.beginPath(); b.roundRect(LW/2-tw/2,X.y+10,tw,34,4); b.fill(); b.strokeStyle='#5a3a1e'; b.lineWidth=1.5; b.stroke();
  const y0=X.y+56;
  for(let i=0;i<r&&FW.top+i<K.length;i++){ const k=K[FW.top+i], y=y0+i*FW_ROW, sel=FW.top+i===FW.sel, F=G.lore.fish[k], up=F&&F.wall;
    b.fillStyle=sel?'#fff2cc':up?'#f4e6b8':'#e4d4ac'; b.beginPath(); b.roundRect(X.x+12,y,X.w-24,FW_ROW-5,4); b.fill();
    b.strokeStyle=sel?'#f0b830':'rgba(90,60,30,.5)'; b.lineWidth=sel?2.4:1; b.stroke();
    if(F){ drawGoodIcon(b,k,X.x+32,y+(FW_ROW-5)/2,30); } else { b.fillStyle='rgba(90,60,30,.25)'; b.beginPath(); b.ellipse(X.x+32,y+(FW_ROW-5)/2,12,6,0,0,TAU); b.fill(); }
    if(up){ b.fillStyle='#c83a2a'; b.beginPath(); b.arc(X.x+X.w-22,y+7,4,0,TAU); b.fill(); } }
  if(K.length>r){ const sh=(X.h-110)*r/K.length, sy=y0+(X.h-110-sh)*FW.top/Math.max(1,K.length-r); b.fillStyle='rgba(30,16,4,.45)'; b.fillRect(X.x+X.w-8,y0,4,X.h-110); b.fillStyle='#e8d6a8'; b.fillRect(X.x+X.w-8,sy,4,sh); }
  const Lv=fwLeave(); b.fillStyle='#e8d6a8'; b.beginPath(); b.roundRect(Lv.x,Lv.y,Lv.w,Lv.h,4); b.fill(); b.strokeStyle='#f0b830'; b.lineWidth=2; b.stroke();
  blit(); bigOn();
  TS(CAPW.title,LW/2,X.y+33+big*2,20,INK,'center',true);
  for(let i=0;i<r&&FW.top+i<K.length;i++){ const k=K[FW.top+i], y=y0+i*FW_ROW, F=G.lore.fish[k], up=F&&F.wall, mk=capnMark(k);
    TSfit(F?GOODS[k].name:CAPW.none,X.x+54,y+15+big*4,X.w-(big?250:200),16,INK,'left',true);
    T("Cap'n "+inchText(mk,k),X.x+54,y+31+big*8,13,'#7a5c3a','left');
    if(F&&F.best){ const beat=F.best>mk; T((beat?"★ ":"")+"You "+inchText(F.best,k),X.x+X.w-28,y+22+big*6,15,beat?'#b03a1a':'#5a4630','right',beat); } }
  TS(CAPW.leave,LW/2,Lv.y+19+big*2,16,INK,'center',true); }
