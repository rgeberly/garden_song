/* ================================================================
   THE GARDEN'S PESTS KEEP TO OPEN GROUND (the user, Dec 22, 2026)
   A pest never goes where Kaitlyn can't: it used to walk straight over walls to its plant, and one chewing a
   crop could stand on a wall, out of her reach. Now it finds its way round (the other maps' pests already keep
   off walls: updateMountainPests). A plant it can't get right up to, in the raised bed or a stone ring, it chews
   from the nearest open ground beside it (pestBite: a longer reach there).
   How: the garden as PG.S px squares, those she can walk to from GARDEN.wake (pestGround; made again when what's
   solid changes: a decoration, the Heartwood's growth, the season's pool); for a place to go, each square's
   distance to it by walking (pestField, kept by plot), which a pest follows downhill, straight on as far as
   it can see (pestStep).
   ================================================================ */
const PG={S:8, key:'', ok:null, W:0, H:0, plot:new Map()};
const pgSolid=(x,y)=>solidAt(x,y+9)||swimSeason()&&onPoolEdge(x,y+9);
const pgKey=()=>[G.season===undefined?season():G.season,season(),gardenLook(),Object.keys(G.yard||{}).filter(k=>G.yard[k]).join(),typeof heartwoodStage==='function'?heartwoodStage():0,G.gardenLv].join('|');
const pgLine=(x0,y0,x1,y1)=>{ const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/2); for(let i=1;i<=n;i++) if(!PG.ok[pgCell(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n)]) return false; return true; };      /* (all of it on open squares) */
const pgAt=c=>[(c%PG.W+0.5)*PG.S,(Math.floor(c/PG.W)+0.5)*PG.S];
const pgCell=(x,y)=>clamp(Math.floor(y/PG.S),0,PG.H-1)*PG.W+clamp(Math.floor(x/PG.S),0,PG.W-1);
const PG_NEAR=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.41],[1,-1,1.41],[-1,1,1.41],[-1,-1,1.41]];
/* every square's way to these (Infinity: none), only over `open` squares */
function pgFlood(from,open,till){          /* (till: a square to stop at once it's reached) */
  const {W,H}=PG, D=new Float32Array(W*H).fill(Infinity); let L=from.slice(); L.forEach(c=>{ D[c]=0; });
  for(let g=0,more=4;L.length&&g<900&&more;g++){ const N=[]; if(till!==undefined&&D[till]<Infinity) more--;
    for(const c of L){ const x=c%W, y=(c-x)/W;
      for(const [dx,dy,k] of PG_NEAR){ const u=x+dx, v=y+dy; if(u<0||v<0||u>=W||v>=H) continue; const q=v*W+u;
        if(!open(q)||D[q]<=D[c]+k||dx&&dy&&!(open(y*W+u)&&open(v*W+x))) continue; D[q]=D[c]+k; N.push(q); } }
    L=N; }
  return D; }
function pestGround(){
  const k=pgKey(); if(PG.ok&&PG.key===k) return PG.ok;
  if(!placeCol('garden')) return null;                    /* (its walls still loading) */
  PG.key=k; PG.W=Math.ceil(GARDEN.w/PG.S); PG.H=Math.ceil(GARDEN.h/PG.S); PG.plot.clear();
  const n=PG.W*PG.H, o=new Uint8Array(n); for(let c=0;c<n;c++){ const [x,y]=pgAt(c); o[c]=pgSolid(x,y)||pgSolid(x-3,y)||pgSolid(x+3,y)?0:1; }
  const D=pgFlood([pgCell(GARDEN.wake.x,GARDEN.wake.y)],c=>o[c]===1);
  PG.ok=new Uint8Array(n); for(let c=0;c<n;c++) PG.ok[c]=D[c]<Infinity?1:0;
  return PG.ok; }
const pestOpen=(x,y)=>{ const ok=pestGround(); return !ok||!!ok[pgCell(x,y)]; };
/* the way to a place: {D, bite}: bite, how near counts as there (as near as open ground comes, and a little) */
function pestField(x,y,near){
  const ok=pestGround(); if(!ok) return null; let best=Infinity; const at=[];
  for(let c=0;c<ok.length;c++) if(ok[c]){ const [a,b]=pgAt(c), d=Math.hypot(a-x,b-y); at.push([c,d]); if(d<best) best=d; }
  const bite=Math.max(near,best+6); return {D:pgFlood(at.filter(q=>q[1]<=bite).map(q=>q[0]),c=>ok[c]===1),bite}; }
/* the way to a spot on open ground, for one that's just wandering */
function roamField(p){ const ok=pestGround(); return ok?{D:pgFlood([pgCell(p.roam.x,p.roam.y)],c=>ok[c]===1,pgCell(p.x,p.y))}:null; }
function plotField(p){ if(!pestGround()) return null; const i=plots.indexOf(p); if(!PG.plot.has(i)) PG.plot.set(i,pestField(p.x,p.y,10)); return PG.plot.get(i); }
/* a step along it; true once there */
function pestStep(p,F,sp){
  const ok=PG.ok; let c=pgCell(p.x,p.y);
  if(!ok[c]&&p.way&&p.wayF===F){}          /* (clipping a wall's corner on its way: on it goes. It used to turn back for the open square, set off again and clip it again, shaking on the spot: the user, Dec 22) */
  else if(!ok[c]){ let b=null, bd=1e9; for(let q=0;q<ok.length;q++) if(ok[q]){ const [x,y]=pgAt(q), d=Math.hypot(x-p.x,y-p.y); if(d<bd){ bd=d; b=[x,y]; } } p.way=b; p.wayF=F; }       /* (something's been built where it stood: off it) */
  else { if(!(F.D[c]>0)||F.D[c]===Infinity){ p.way=null; return true; }
    if(!p.way||p.wayF!==F||Math.hypot(p.way[0]-p.x,p.way[1]-p.y)<0.5){
      let q=c, to=null; for(let i=0;i<14&&F.D[q]>0;i++){ const x=q%PG.W, y=(q-x)/PG.W; let n=q;
        for(const [dx,dy] of PG_NEAR){ const u=x+dx, v=y+dy, r=v*PG.W+u; if(u<0||v<0||u>=PG.W||v>=PG.H||!ok[r]||F.D[r]>=F.D[n]||dx&&dy&&!(ok[y*PG.W+u]&&ok[v*PG.W+x])) continue; n=r; }
        if(n===q) break; q=n; const a=pgAt(q); if(!pgLine(p.x,p.y,a[0],a[1])) break; to=a; }
      if(!to&&F.D[c]>0){ to=pgAt(c); if(Math.hypot(to[0]-p.x,to[1]-p.y)<0.5) to=null; }          /* (to the middle of its own square first) */
      p.way=to; p.wayF=F; } }
  if(!p.way){ return true; }
  const dx=p.way[0]-p.x, dy=p.way[1]-p.y, d=Math.hypot(dx,dy)||1, s=Math.min(sp,d); p.x+=dx/d*s; p.y+=dy/d*s; p.moving=true;
  if(Math.abs(dx)>Math.abs(dy)*0.25) p.face=dx>0;
  return false; }
/* off out of the garden by the nearest way (she's in her bikini): the paths she'd take */
function pestExit(){
  const ok=pestGround(); if(!ok) return null; if(PG.plot.has('out')) return PG.plot.get('out');
  const at=[]; for(let c=0;c<ok.length;c++) if(ok[c]){ const [x,y]=pgAt(c), z=areaZoneAt('garden',x,y+9,0); if(z&&z!=='house') at.push(c); }
  const F=at.length?{D:pgFlood(at,c=>ok[c]===1)}:null; PG.plot.set('out',F); return F; }
