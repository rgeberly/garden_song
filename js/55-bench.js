/* ================================================================
   ?bench: a speed test to run on a phone (the user, Dec 20: the village ran at 20-34 FPS on their phone, the garden at 60,
   and a computer can't say why, as its browser does the drawing differently). Add ?bench to the address, load a game and
   go somewhere: 3 s after she arrives, with her standing still, it draws the place for BENCH_MS with each part of the
   drawing left out in turn (BENCH_STEPS: the game's own functions swapped for ones that draw nothing) and counts the
   frames, then shows the table over the map until she goes somewhere else. What saves the most frames is what costs
   the most. Nothing is saved or changed.
   ================================================================ */
const BENCH=/[?&]bench\b/.test(location.search), BENCH_MS=2500, BENCH_SETTLE=600, BENCH_WAIT=3000;
const BENCH_OFF={
  props:{propEnts:()=>[]},
  folk:{drawFolk:()=>true,folkShadow:()=>true},
  water:{drawFalls:()=>{},drawCalm:()=>{},basinReflect:()=>{},calmReflect:()=>{},fallsEnts:()=>[],drawSea:()=>{},drawCoveSea:()=>{}},
  shadows:{shadowPass:()=>{}},
  hud:{drawHUD:()=>{}},
  weather:{drawWeather:()=>{},drawRainGround:()=>{},drawDrift:()=>{}}};
const BENCH_STEPS=[["As it is",[]],["No props",['props']],["No villagers",['folk']],["No water",['water']],["No shadows",['shadows']],
  ["No weather or leaves",['weather']],["No HUD",['hud']],["Effects off",['gfx']],["All of those off",['props','folk','water','shadows','weather','hud','gfx']]];
let bench=null, benchArea=null, benchSince=0;
function benchSwap(parts){
  const keep={fns:{},gfx:null};
  parts.forEach(p=>{ if(p==='gfx'){ keep.gfx={...GFX}; GFX_ITEMS.forEach(([k])=>GFX[k]=0); return; }
    for(const [n,f] of Object.entries(BENCH_OFF[p])) if(typeof window[n]==='function'){ keep.fns[n]=window[n]; window[n]=f; } });
  return ()=>{ for(const n in keep.fns) window[n]=keep.fns[n]; if(keep.gfx) Object.assign(GFX,keep.gfx); }; }
function benchTick(now){
  if(!BENCH) return;
  const here=G.scene==='world'?G.area+(G.indoors?':in':''):null;
  if(here!==benchArea){ if(bench&&bench.undo) bench.undo(); bench=null; benchArea=here; benchSince=now; }
  if(!here) return;
  if(!bench){ if(now-benchSince>BENCH_WAIT&&!G.player.moving) bench={i:0,t0:now,n:0,res:[],undo:benchSwap(BENCH_STEPS[0][1])}; return; }
  if(bench.done) return;
  const t=now-bench.t0; if(t>BENCH_SETTLE) bench.n++;
  if(t>=BENCH_SETTLE+BENCH_MS){ bench.undo(); bench.res.push(Math.round(bench.n*1000/(t-BENCH_SETTLE)));
    if(++bench.i<BENCH_STEPS.length){ bench.t0=now; bench.n=0; bench.undo=benchSwap(BENCH_STEPS[bench.i][1]); }
    else { bench.done=true; bench.undo=null; console.log('bench',G.area,BENCH_STEPS.map((s,i)=>s[0]+': '+bench.res[i]).join(', ')); } } }
function drawBench(){
  if(!BENCH||!benchArea) return;
  const W=290, L=bench?bench.done?BENCH_STEPS.length+3:2:1, H=26+L*17, x=(SCR_W-W)/2, y=40;
  m.save(); m.setTransform(SC,0,0,SC,0,0); m.globalAlpha=0.9; m.fillStyle='rgba(8,12,34,.9)'; m.strokeStyle='#e6eaf6'; m.lineWidth=1.5;
  m.beginPath(); m.roundRect(x,y,W,H,8); m.fill(); m.stroke(); m.globalAlpha=1; m.font='bold 13px '+FONT; m.textBaseline='alphabetic';
  const row=(a,b2,i,col)=>{ m.fillStyle=col||'#e8f0ff'; m.textAlign='left'; m.fillText(a,x+12,y+22+i*17); if(b2!==undefined){ m.textAlign='right'; m.fillText(b2,x+W-12,y+22+i*17); } };
  if(!bench) row("Speed test: stand still...",undefined,0,'#ffe08a');
  else if(!bench.done){ row("Speed test ("+(bench.i+1)+" of "+BENCH_STEPS.length+")",undefined,0,'#ffe08a'); row(BENCH_STEPS[bench.i][0],undefined,1); }
  else { row("Speed test: "+(PLACES[G.area]&&PLACES[G.area].name||G.area),"FPS",0,'#ffe08a');
    BENCH_STEPS.forEach((s,i)=>row(s[0],String(bench.res[i]),i+1,i&&bench.res[i]>bench.res[0]*1.15?'#9cf0a0':undefined));
    row("Screen "+REFRESH_HZ+" Hz, drawn "+cv.width+"x"+cv.height,undefined,BENCH_STEPS.length+1,'#aab6e8');
    row("Go somewhere else to test again",undefined,BENCH_STEPS.length+2,'#aab6e8'); }
  m.restore(); }
{ const ft=fpsTick; fpsTick=function(now){ ft(now); benchTick(now); drawBench(); }; }
