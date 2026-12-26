/* ================================================================
   FIGHTS AND FISHING ACROSS A WIDE SCREEN (the user, Dec 20, 2026)
   Like the menus (41-wide.js), both keep the 360-wide column's coordinates, its middle at 180, and spread out of it to
   both sides: FX0 is the screen's left edge there (0 in portrait) and SCR_W its width, so a whole-field fill is
   fillRect(FX0(),y,SCR_W,h), never (0,y,LW,h). What's shared with the map and drawn by DRAW_W from 0 (the weather, the
   hour's tint, the light, the vignette) goes through across().
   placeBattle, called with the menus' placeMenus whenever the screen's shape changes, sets the tall or the wide numbers:
   where the ground begins (HORIZON), the party's five spots and the pests' (PARTY_SPOTS, foeForm), how size goes with
   depth, and the windows (BWIN), which on a wide screen are one strip along the bottom: the commands in two columns, what
   the picked one does, and the party. A list opens over the first two, its description beside it.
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
  const cw=Math.round(clamp(w*0.27,176,250)), pw=Math.round(clamp(w*0.38,232,360)), px0=x0+w-pw, ix=x0+cw+gap, iw=px0-gap-ix;
  Object.assign(BWIN.cmd,{x:x0,y,w:cw,h}); Object.assign(BWIN.info,{x:ix,y,w:iw,h}); Object.assign(BWIN.party,{x:px0,y,w:pw,h});
  /* (a list where the commands and what they do were; on a narrower screen its description goes over the party) */
  const lw=Math.min(350,w), left=px0-gap-(x0+lw+gap), over=left<150;
  Object.assign(BWIN.list,{x:x0,y,w:lw,h}); Object.assign(BWIN.linfo,{x:x0+lw+gap,y,w:over?w-lw-gap:left,h}); BWIN.linfo.over=over;
  { const x=typeof FOE_LIST!=='undefined'&&FOE_LIST?Math.max(LW/2-230,FX0()+194):LW/2-230; Object.assign(BWIN.msg,{x,y:8,w:Math.min(460,FX1()-10-x)}); } Object.assign(BWIN.foe,{x:LW/2-120,y:56,w:240});
}
/* the commands: one column, or on a wide screen two of three, read down (of four, closer together, with a seventh command: the Onighee's Hum
   put Flee in a third column, outside the window: Dec 22; cmdRowsW) */
const CMD_COL=3, cmdRowsW=()=>Math.max(CMD_COL,Math.ceil(CMDS.length/2)), cmdPitch=W=>cmdRowsW()>CMD_COL?Math.floor((W.cmd.h-12)/cmdRowsW()):28,
  cmdCell=(W,i,ct)=>WIDE?{x:W.cmd.x+6+Math.floor(i/cmdRowsW())*Math.floor((W.cmd.w-12)/2),y:W.cmd.y+6+(i%cmdRowsW())*cmdPitch(W),w:Math.floor((W.cmd.w-12)/2)-2,h:cmdPitch(W)-2}
  :{x:W.cmd.x+6,y:cmdTop(W)+(i-ct)*CMD_ROW,w:W.cmd.w-12,h:CMD_ROW-2};
const cmdAt=(W,x,y)=>{ for(let i=0;i<CMDS.length;i++){ const c=cmdCell(W,i,B.ctop||0); if(!WIDE&&(i<(B.ctop||0)||i>=(B.ctop||0)+CMD_VIS)) continue; if(x>=c.x-6&&x<=c.x+c.w+6&&y>=c.y&&y<c.y+c.h+2) return i; } return -1; };
/* ---------- fishing ----------
   Across the whole screen where the place has a wide painting (the pond; the gulf not yet: it stays in the column). The rod
   stands where it does in the column, on the painting's near bank; the reel goes to the right, the line's meter to the left
   of the rod, Stop to the corner. */
const fishWide=()=>hasWidePic(pondKey());
const TALL_FISH={reel:REEL.x,meter:LINE_METER.x,stop:FSTOP.x};
function placeFishing(){ const W=WIDE&&typeof G!=='undefined'&&G&&fishWide(); REEL.x=W?FX1()-92:TALL_FISH.reel; LINE_METER.x=W?-128:TALL_FISH.meter; FSTOP.x=W?FX1()-72:TALL_FISH.stop; }
placeMenus();
