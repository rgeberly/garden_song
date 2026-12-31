/* ================================================================
   FIGHTS AND FISHING ACROSS A WIDE SCREEN (the user, Dec 20, 2026)
   Like the menus (41-wide.js), both keep the 360-wide column's coordinates, its middle at 180, and spread out of it to
   both sides: FX0 is the screen's left edge there (0 in portrait) and SCR_W its width, so a whole-field fill is
   fillRect(FX0(),y,SCR_W,h), never (0,y,LW,h). What's shared with the map and drawn by DRAW_W from 0 (the weather, the
   hour's tint, the light, the vignette) goes through across().
   placeBattle, called with the menus' placeMenus whenever the screen's shape changes, sets the tall or the wide numbers:
   where the ground begins (HORIZON), the party's five spots and the pests' (PARTY_SPOTS, foeForm), how size goes with
   depth, and the windows (BWIN), which on a wide screen are one strip along the bottom (as the user laid it out, Dec 30): the
   party at the left, the commands in two columns in the middle with Auto and Speed in their corner, and the enemies at the right,
   listed as the party is, with their HP and troubles, so nothing hangs about them in the scene. A list opens over the commands and
   the enemies, its description beside it.
   The wide paintings are the art folder's `backdrops wide/` and `scenes wide/` (WIDE_PICS: build_art.py's build_wide);
   a place without one shows its tall one, closer.
   ================================================================ */
const FX0=()=>WIDE?-sideX():0, FX1=()=>FX0()+SCR_W;
function across(fn){ if(!WIDE||DRAW_W===SCR_W){ fn(); return; } const w=DRAW_W; b.save(); b.translate(-sideX(),0); DRAW_W=SCR_W; try{ fn(); } finally{ DRAW_W=w; b.restore(); } }
const hasWidePic=f=>WIDE&&typeof WIDE_PICS!=='undefined'&&WIDE_PICS.includes(f);

/* the tall numbers, as 12-battle.js has them */
const TALL_BATTLE={spots:PARTY_SPOTS.map(p=>p.slice()),win:JSON.parse(JSON.stringify(BWIN)),horizon:HORIZON,depthY:DEPTH_Y,depthK:DEPTH_K};
/* and the wide ones, on a screen 853 across (WIDE_REF): x is from the middle, squeezed or spread to the screen's width.
   The party an arrowhead on the left, the pests its mirror on the right, as in the tall field */
const WIDE_REF=853, WIDE_STRIP=96, WIDE_HORIZON=236;
const WIDE_SPOTS=[[-212,288],[-312,306],[-104,324],[-322,350],[-206,360]];
const WIDE_FOES={1:[[196,332]],2:[[146,316],[272,350]],3:[[196,292],[112,330],[288,354]],
  rows:{4:[[112,328],[190,292],[212,361],[306,330]],5:[[102,330],[180,292],[196,361],[270,310],[342,346]]},
  arrow:{4:[[108,326],[196,294],[196,360],[306,326]],5:[[98,326],[180,292],[180,360],[272,304],[330,352]]}},
  WIDE_FOE_SCALE=0.92, WIDE_BOSS_SCALE=1.06;              /* (more room: a little bigger. foeSize) */
const wideX=x=>LW/2+x*clamp(SCR_W/WIDE_REF,0.72,1.18);
const wideFoes=n=>(n>3?WIDE_FOES[BATTLE_LAYOUT][n]:WIDE_FOES[n]).map(([x,y])=>[wideX(x),y]);
function placeBattle(){
  if(typeof placeFishing==='function') placeFishing();
  const W=WIDE, S=W?WIDE_SPOTS.map(([x,y])=>[wideX(x),y]):TALL_BATTLE.spots;
  S.forEach((p,i)=>{ PARTY_SPOTS[i][0]=p[0]; PARTY_SPOTS[i][1]=p[1]; });
  HORIZON=W?WIDE_HORIZON:TALL_BATTLE.horizon; DEPTH_Y=W?330:TALL_BATTLE.depthY; DEPTH_K=W?0.0026:TALL_BATTLE.depthK;
  for(const k in TALL_BATTLE.win) Object.assign(BWIN[k],TALL_BATTLE.win[k]);
  if(!W) return;
  const x0=FX0()+10, w=SCR_W-20, y=LH-6-WIDE_STRIP, h=WIDE_STRIP, gap=6;
  const pw=Math.round(clamp(w*0.38,232,360)), fw=Math.round(clamp(w*0.325,196,320)), cx=x0+pw+gap, cw=w-pw-fw-gap*2, fx=cx+cw+gap;
  Object.assign(BWIN.party,{x:x0,y,w:pw,h}); Object.assign(BWIN.cmd,{x:cx,y,w:cw,h}); Object.assign(BWIN.foes,{x:fx,y,w:fw,h}); Object.assign(BWIN.info,BWIN.foes);
  /* (a list over the commands and the enemies; on a narrower screen over the party too) */
  const room=x0+w-cx, over=room<440, lx=over?x0:cx, all=over?w:room, lw=Math.round(clamp(all*0.6,300,350));
  Object.assign(BWIN.list,{x:lx,y,w:lw,h}); Object.assign(BWIN.linfo,{x:lx+lw+gap,y,w:all-lw-gap,h}); BWIN.linfo.over=over;
  Object.assign(BWIN.msg,{x:LW/2-230,y:8,w:Math.min(460,FX1()-10-(LW/2-230))}); Object.assign(BWIN.foe,{x:LW/2-120,y:56,w:240});
}
/* the commands: one column, or on a wide screen two of four, read down, the last place in the second Auto's and Speed's; five, closer
   together, when there are eight (Team Up and the Onighee's Hum) */
const cmdRowsW=()=>CMDS.length>7?5:4, cmdPitch=W=>Math.floor((W.cmd.h-12)/cmdRowsW()),
  cmdCell=(W,i,ct)=>WIDE?{x:W.cmd.x+6+Math.floor(i/cmdRowsW())*Math.floor((W.cmd.w-12)/2),y:W.cmd.y+6+(i%cmdRowsW())*cmdPitch(W),w:Math.floor((W.cmd.w-12)/2)-2,h:cmdPitch(W)-2}
  :{x:W.cmd.x+6,y:cmdTop(W)+(i-ct)*CMD_ROW,w:W.cmd.w-12,h:CMD_ROW-2};
const cmdAt=(W,x,y)=>{ for(let i=0;i<CMDS.length;i++){ const c=cmdCell(W,i,B.ctop||0); if(!WIDE&&(i<(B.ctop||0)||i>=(B.ctop||0)+CMD_VIS)) continue; if(x>=c.x-6&&x<=c.x+c.w+6&&y>=c.y&&y<c.y+c.h+2) return i; } return -1; };
/* Auto and Speed, in the bottom corner of the commands (drawPaceWords, 127-auto-battle.js): one over the other, or for a finger side by
   side, a whole row high. Away while a list is over the commands */
const wideListUp=()=>!!B&&B.turn==='player'&&['skills','items','pep','team'].includes(B.menu), paceTap=()=>IS_TOUCH&&!padOn();
function widePace(){ const C=battleWins().cmd, x1=C.x+C.w-5, y1=C.y+C.h-5, w=Math.floor((C.w-12)/2)-2; if(wideListUp()) return {speed:{x:-9999,y:0,w:0,h:0},auto:{x:-9999,y:0,w:0,h:0}};
  if(paceTap()) return {auto:{x:x1-w,y:y1-23,w:w/2-1,h:23},speed:{x:x1-w/2+1,y:y1-23,w:w/2-1,h:23}};
  return {speed:{x:x1-w,y:y1-11,w,h:11},auto:{x:x1-w,y:y1-22,w,h:11}}; }

/* ---------- the enemies' list ----------
   A row each as the party has (nobody away or gone; a beaten one fades out of it), two of a kind told apart by a letter. Its columns: the
   name, its troubles, and its HP over a bar. The one being aimed at is lit */
function foeRows(){ const n={}, k={}; B.foes.forEach(f=>n[f.name]=(n[f.name]||0)+1); B.foes.forEach(f=>{ k[f.name]=(k[f.name]??-1)+1; f.lab=n[f.name]>1?f.name+' '+'ABCDEFGHIJ'[k[f.name]]:f.name; });
  return B.foes.filter(f=>!f.fled&&!(f.st.away&&!f.st.under)&&(f.hp>0||(f.fade||0)<1)); }
const foeRowH=n=>Math.min(21,partyRow(),Math.floor((WIDE_STRIP-6)/Math.max(1,n))), foeRowY=(W,j,n)=>W.foes.y+3+j*foeRowH(n);
const foeCol=W=>{ const R=W.foes, bw=Math.round(clamp(R.w*0.36,70,104)); return {x:R.x+R.w-10-bw,w:bw}; };
const foeLit=f=>B.turn==='player'&&B.menu==='target'&&B.tgt&&(B.tgt.all?B.tgt.list.includes(f):B.tgt.list[B.tgt.i]===f);
function drawFoesWindow(W){
  rpgWin(W.foes); const L=foeRows(), n=L.length, h=foeRowH(n), C=foeCol(W), a=b.globalAlpha;
  L.forEach((f,j)=>{ const y=foeRowY(W,j,n); b.globalAlpha=a*(1-(f.fade||0));
    if(foeLit(f)){ b.fillStyle='rgba(255,224,138,.24)'; b.beginPath(); b.roundRect(W.foes.x+5,y,W.foes.w-10,h-1,4); b.fill(); }
    gaugeEased('f'+B.foes.indexOf(f),C.x,y+h-5.5,C.w,3,f.hp,f.maxhp,f.boss?'#e8a03a':'#e8504a',f.boss?'#ffe0a0':'#ffa8a0');
    const I=f.hp>0?foeIcons(f):[]; if(I.length){ const S=Math.min(12.5,h-3), x1=C.x-5, x0=f.icX=Math.min(W.foes.x+9+TW(f.lab+(f.boss?" ★":""),21,true)+4,x1-S-(I.length-1)*Math.min(S+0.5,6.5)), st=I.length>1?Math.min(S+0.5,(x1-x0-S)/(I.length-1)):0; b.imageSmoothingEnabled=true;
      I.forEach((k,i)=>b.drawImage(iconPic(k),x0+i*st,y+(h-S)/2-0.5,S,S)); } else f.icX=C.x-1; });
  b.globalAlpha=a; }
function drawFoesWords(W){ const L=foeRows(), n=L.length, h=foeRowH(n), C=foeCol(W), up=(h-16)/2;
  L.forEach((f,j)=>{ const y=foeRowY(W,j,n); m.save(); m.globalAlpha*=1-(f.fade||0);
    TSfit(f.lab+(f.boss?" ★":""),W.foes.x+9,y+11.5+up,Math.max(30,(f.icX||C.x)-4-(W.foes.x+9)),h<17?18:21,f.boss?'#ffd870':'#f4f6ff',null,true);
    if(f.maxhp>1) TS(f.hp+"/"+f.maxhp,C.x+C.w,y+9.5+up,h<17?16:19,'#ffd0c8','right'); m.restore(); }); }
/* a name tapped in either list: who it is */
function wideRowAt(W,x,y){ if(!WIDE||wideListUp()) return null;
  if(inRect(W.foes,x,y)){ const L=foeRows(), f=L[Math.floor((y-W.foes.y-3)/foeRowH(L.length))]; return f&&f.hp>0?f:null; }
  if(inRect(W.party,x,y)) return topDown(B.party)[Math.floor((y-W.party.y-3)/partyRow())]||null;
  return null; }
/* ---------- fishing ----------
   Across the whole screen where the place has a wide painting (the pond; the gulf not yet: it stays in the column). The rod
   stands where it does in the column, on the painting's near bank; the reel goes to the right, the line's meter to the left
   of the rod, Stop to the corner. */
const fishWide=()=>hasWidePic(pondKey());
const TALL_FISH={reel:REEL.x,meter:LINE_METER.x,stop:FSTOP.x};
function placeFishing(){ const W=WIDE&&typeof G!=='undefined'&&G&&fishWide(); REEL.x=W?FX1()-92:TALL_FISH.reel; LINE_METER.x=W?-128:TALL_FISH.meter; FSTOP.x=W?FX1()-72:TALL_FISH.stop; }
placeMenus();
