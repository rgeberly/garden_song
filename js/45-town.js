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
/* Where they stand and walk in it (Dec 18, 2026, once its walls were traced properly): the spots at each door, and every
   walk between two of them laid out over open ground, clear of walls, furniture and the request board in every season.
   A walk is used either way round. The morning run goes round the fountain, Phil on the inside (RUN_LAPS). */
const TOWN_AT={road:[633,675],stall:[633,415],cafe:[160,306],fish:[497,305],bar:[425,199],doc:[127,555],music:[287,274],plaza:[309,485],busk:[360,467],west:[22,332]},
  TOWN_BY_STALL=[570,388], TOWN_STRETCH=[182,318], TOWN_BOARD=[357,573];   /* (the board: on the grass before the low wall, near the road in: the user, Dec 18) */
const TOWN_WALKS={'road stall':[[518,514],[554,478]],'stall bar':[[582,414],[478,310],[422,298]],'cafe bar':[[202,318],[230,330],[334,290]],
  'bar road':[[422,366],[446,402],[538,546]],'road fish':[[518,514],[502,318]],'fish bar':[[426,302],[418,254]],'west bar':[[178,354],[342,282]],
  'road cafe':[[434,534],[278,426],[266,386],[190,314]],'cafe music':[[202,318],[230,330],[266,318]],'music fish':[[458,306]],'fish byStall':[[566,390]],
  'byStall bar':[[538,366],[478,310],[422,298]],'road plaza':[[434,534]],'busk bar':[[430,438],[446,410],[418,266]],'cafe west':[[198,318],[198,338],[130,354]]};
const RUN_LAPS=r=>{ const L=[]; for(let i=0;i<=3*16+8;i++){ const a=i/16*Math.PI*2; L.push([368+Math.cos(a)*r,407+Math.sin(a)*r*0.82]); } return L; };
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
  /* the spots and walks of its own, over the moved ones */
  const at=Object.assign({byStall:TOWN_BY_STALL},TOWN_AT);
  const near=q=>Object.keys(at).reduce((m,k)=>Math.hypot(at[k][0]-q[0],at[k][1]-q[1])<Math.hypot(at[m][0]-q[0],at[m][1]-q[1])?k:m);
  for(const P of FOLK_PEOPLE) for(const e of P.sched||[]) if(e.place==='town'){
    if(e.run) e.route=P.name==='Phil'?[at.road,[518,514]].concat(RUN_LAPS(88),[[194,314],TOWN_STRETCH]):[at.road,[518,514]].concat(RUN_LAPS(104),[[266,382],[190,314],at.cafe]);
    else if(e.route){ const f=near(e.route[0]), t=near(e.route[e.route.length-1]), w=TOWN_WALKS[f+' '+t], v=TOWN_WALKS[t+' '+f];
      if(w||v) e.route=[at[f],...(w||v.slice().reverse()),at[t]]; }
    else if(e.stretch&&P.name==='Phil') e.at=TOWN_STRETCH;
    else if(P.name==='Phil') e.at=TOWN_BY_STALL; }
  Object.keys(TOWN_AT).forEach(k=>{ TOWN_SPOTS[k][0]=TOWN_AT[k][0]; TOWN_SPOTS[k][1]=TOWN_AT[k][1]; });
  [BOARD.x,BOARD.y]=TOWN_BOARD;
  BELLA_PATH.splice(0,BELLA_PATH.length,[TITU_TOWN.x,TITU_TOWN.y],[662,242],[BELLA_HIDE.x,BELLA_HIDE.y]);      /* (behind the Chumgrinder) */
  if(typeof LIGHTS!=='undefined') LIGHTS.town=TOWN_LIGHTS;
})();

/* The new mountain (Dec 17, 2026): maps/mountain/mountain_<season>, the Smoky Mountains (the old ones in
   maps/mountain/old/), its walls, props and ways out traced in tools/mountain_map.py (Dec 18). Its gathering
   spots are picked from its open ground each day, so only these move: the summit's flower, Tiny One's egg at
   the big pine's foot, the creek's pool for fishing, and the fallbacks for before its walls have loaded. */
(function moveMountain(){
  const M=PLACES.mountain;
  Object.assign(SUMMIT,{x:500,y:250});
  Object.assign(TINY_EGG,{x:580,y:1328});
  M.pond={x:905,y:1135,rx:175,ry:122};              /* (reached from its bank, below the big rock: its walls retraced Dec 18) */
  M.exits=[{x:412,y:1446,r:50,to:'garden',label:"Back to the garden"}]; M.arrive={garden:{x:412,y:1390,dir:0}};
  M.gather=[[500,250],[520,1330],[480,560],[300,940],[470,1150],[650,715]];
})();
