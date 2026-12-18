/* ================================================================
   THE NEW TOWN (Dec 17, 2026): Sweetbay repainted (the art folder's maps/town/town_<season>, the old
   ones in maps/town/old/). Its walls and ways in and out were traced for the new painting
   (tools/new_places.py's P['town']); everything placed in town px by hand before it (the townsfolk's
   spots and routes, Tituba's alley, Bella's hiding place, the request board, the festival booth and
   bunting, the doors' fallbacks) is moved onto it here, once, as the game loads: each point by
   TOWN_MOVE, matched spots old -> new (town px, 720 square), the points between moved as the nearest
   ones are (inverse-distance weighting). A rough start: anything that lands badly gets a spot of its
   own written in place of its old one. Night lights are set anew (TOWN_LIGHTS).
   ================================================================ */
const TOWN_MOVE=[
  [[566,660],[633,675]],   /* the road to the garden */
  [[596,346],[633,415]],   /* Lil's stall */
  [[156,240],[156,295]],   /* Big Bro's door */
  [[525,240],[506,299]],   /* the Chumgrinder's door */
  [[420,116],[434,193]],   /* the Tipsy Toad's door */
  [[74,548],[127,555]],    /* Doc's shade */
  [[258,210],[281,271]],   /* Rosa's door */
  [[62,272],[42,330]],     /* toward the church square */
  [[8,226],[22,332]],      /* the way west */
  [[318,452],[309,485]],   /* the plaza */
  [[362,452],[360,467]],   /* Scooter's pitch */
  [[362,384],[360,404]],   /* the fountain */
  [[398,142],[412,216]],   /* Tituba's spot */
  [[666,252],[675,267]],   /* behind Lil's stall */
  [[306,61],[245,40]],     /* the alley's top */
  [[300,352],[262,410]],   /* the request board */
  [[470,330],[470,350]],   /* the festival booth */
  [[515,604],[608,615]],[[500,540],[560,560]],[[548,466],[548,440]],   /* the road up from the garden */
  [[452,232],[394,250]],[[436,150],[414,212]],[[500,300],[450,318]],[[470,236],[440,300]],   /* the lane up to the Tipsy Toad */
  [[520,420],[492,366]],[[522,300],[485,302]],   /* by the Chumgrinder */
  [[566,330],[570,388]],[[163,258],[190,335]],[[104,300],[100,335]]];   /* Phil's afternoon by the stall; round Big Bro's terrace */
function townMovePt(x,y){
  let sx=0,sy=0,sw=0;
  for(const [[ox,oy],[nx,ny]] of TOWN_MOVE){ const d2=(x-ox)**2+(y-oy)**2; if(d2<1) return [nx,ny];
    const w=1/(d2*d2); sx+=w*(nx-ox); sy+=w*(ny-oy); sw+=w; }
  return [Math.round(x+sx/sw),Math.round(y+sy/sw)];
}
const TOWN_LIGHTS=[{x:156,y:262,r:70,col:'#ffc070',a:1,fl:1},{x:127,y:170,r:48,col:'#ffd090',a:0.7},   /* the café */
  {x:281,y:228,r:66,col:'#ffc070',a:1,fl:1},{x:288,y:162,r:46,col:'#ffd090',a:0.7},                   /* the music shop */
  {x:432,y:165,r:76,col:'#ffa850',a:1.1,fl:1},                                                       /* the Tipsy Toad, open at night */
  {x:506,y:255,r:66,col:'#ffc070',a:0.9,fl:1},{x:541,y:262,r:44,col:'#ffd090',a:0.6},               /* the Chumgrinder */
  {x:77,y:513,r:50,col:'#ffd090',a:0.7},{x:647,y:555,r:56,col:'#ffd090',a:0.7},                      /* the houses */
  {x:174,y:422,r:26,col:'#ffd890',a:1,core:2.2,fl:1},{x:545,y:429,r:26,col:'#ffd890',a:1,core:2.2,fl:1},   /* the lamps */
  {x:441,y:211,r:24,col:'#ffd890',a:1,core:2.2,fl:1},{x:262,y:72,r:24,col:'#ffd890',a:1,core:2.2,fl:1},
  {x:360,y:394,r:64,col:'#9ad8ff',a:0.6}];                                                           /* the fountain */
(function moveTown(){
  const done=new WeakSet();
  const pt=p=>{ if(!Array.isArray(p)||typeof p[0]!=='number'||done.has(p)) return; const [x,y]=townMovePt(p[0],p[1]); p[0]=x; p[1]=y; done.add(p); };
  const obj=o=>{ if(!o||done.has(o)) return; const [x,y]=townMovePt(o.x,o.y); o.x=x; o.y=y; done.add(o); };
  Object.values(TOWN_SPOTS).forEach(pt);
  for(const P of FOLK_PEOPLE) for(const e of P.sched||[]) if(e.place==='town'){ (e.route||[]).forEach(pt); pt(e.at); }
  [TITU_TOWN,BELLA_HIDE,BOARD,FEST_BOOTH].forEach(obj);
  TITU_ALLEY.forEach(pt); BELLA_PATH.forEach(pt); DOC_TOWN.forEach(pt); TO_SQUARE.forEach(pt);
  BUNTING.forEach(L=>L.forEach(pt));
  const T=PLACES.town; T.doors.forEach(obj); Object.values(T.arrive).forEach(obj); obj(T.fountain); obj(T.plaza);
  T.exits.forEach(obj); T.people.forEach(obj); T.blocks=[];
  if(typeof LIGHTS!=='undefined') LIGHTS.town=TOWN_LIGHTS;
})();

/* The new mountain (Dec 17, 2026): maps/mountain/mountain_<season>, the Smoky Mountains (the old ones in
   maps/mountain/old/), its walls and ways out traced by tools/new_places.py's P['mountain']. Its gathering
   spots are picked from its open ground each day, so only these move: the summit's flower, Tiny One's egg at
   the big pine's foot, the creek's pool for fishing, and the fallbacks for before its walls have loaded. */
(function moveMountain(){
  const M=PLACES.mountain;
  Object.assign(SUMMIT,{x:500,y:250});
  Object.assign(TINY_EGG,{x:580,y:1328});
  M.pond={x:912,y:1105,rx:162,ry:100};
  M.exits=[{x:312,y:1446,r:50,to:'garden',label:"Back to the garden"}]; M.arrive={garden:{x:312,y:1380,dir:0}};
  M.gather=[[500,250],[580,1300],[440,560],[300,940],[470,1150],[650,715]];
})();
