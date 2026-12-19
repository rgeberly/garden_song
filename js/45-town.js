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
  [[258,210],[281,271]],   /* Ginger's door */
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
/* (traced from the winter painting, whose windows are lit: the same in every season. The shops are shut at night, their
   window displays low; people are home upstairs and in the cottages; the Tipsy Toad's are the brightest by far: the user,
   Dec 18) */
const TOWN_LIGHTS=[
  lit([[43,259],[88,268],[88,288],[43,275]],0.5),lit([[115,266],[140,259],[140,285],[115,292]],0.5),lit([[171,250],[196,243],[196,262],[171,272]],0.5),lit([[149,259],[159,256],[159,276],[149,279]],0.4),   /* Big Bro's, downstairs */
  lit([[61,153],[66,151],[70,156],[70,170],[61,167]],0.6),lit([[76,197],[88,200],[88,222],[76,218]],0.8),lit([[120,199],[132,196],[132,218],[120,222]],0.8),lit([[150,187],[161,184],[161,206],[150,210]],0.8),   /* and up */
  lit([[241,220],[263,214],[263,244],[241,250]],0.45),lit([[296,202],[318,198],[318,228],[296,234]],0.45),lit([[273,150],[289,147],[289,166],[273,169]],0.8),          /* the music shop's */
  lit([[408,82],[420,85],[420,106],[408,103]],1.3,'#ffb850'),lit([[423,85],[442,89],[442,112],[423,107]],1.3,'#ffb850'),lit([[446,90],[457,92],[457,114],[446,112]],1.3,'#ffb850'),   /* the Tipsy Toad's, all of them */
  lit([[497,95],[507,92],[507,109],[497,112]],1.2,'#ffb850'),lit([[548,73],[557,71],[557,87],[548,90]],1.2,'#ffb850'),lit([[545,126],[553,124],[553,134],[545,137]],1.2,'#ffb850'),
  lit([[458,153],[467,155],[467,170],[458,168]],1.3,'#ffb850'),lit([[492,150],[500,148],[500,162],[492,165]],1.3,'#ffb850'),
  {x:411,y:146,r:34,col:'#ffb860',a:1.1,core:2,fl:1},{x:432,y:196,r:44,col:'#ffb860',a:0.6,core:0.25,fl:1},   /* the lantern by its door, and its light on the step */
  lit([[515,182],[527,184],[527,200],[515,198]],0.6),lit([[530,245],[554,250],[554,276],[530,268]],0.6),       /* the Chumgrinder's */
  lit([[70,446],[75,443],[82,446],[82,459],[70,462]],0.7),lit([[104,468],[118,464],[118,480],[104,486]],0.75),lit([[12,512],[27,507],[27,528],[12,534]],0.75),    /* the cottages' */
  lit([[645,478],[659,482],[659,503],[645,498]],0.7),lit([[614,522],[626,526],[626,546],[614,541]],0.75),lit([[673,550],[686,554],[686,575],[673,570]],0.75),
  lit([[395,693],[407,697],[407,714],[395,709]],0.7),
  ...lampPost(262,79,112,40),...lampPost(440.5,214,288),...lampPost(174,423,522),...lampPost(545,434,518)];   /* the street lamps */
/* Where they stand and walk in it (Dec 18, 2026, once its walls were traced properly): the spots at each door, and every
   walk between two of them laid out over open ground, clear of walls, furniture and the request board in every season.
   A walk is used either way round. The morning run goes round the fountain, Phil on the inside (RUN_LAPS). */
const TOWN_AT={road:[633,675],stall:[633,415],cafe:[160,306],fish:[497,305],bar:[425,199],doc:[127,555],music:[287,274],plaza:[309,485],busk:[360,467],west:[22,332],gerald:[222,634]},
  TOWN_BY_STALL=[570,388], TOWN_STRETCH=[182,318], TOWN_BOARD=[357,573];   /* (the board: on the grass before the low wall, near the road in: the user, Dec 18) */
const TOWN_WALKS={'road stall':[[518,514],[554,478]],'stall bar':[[582,414],[478,310],[422,298]],'cafe bar':[[202,318],[230,330],[334,290]],
  'bar road':[[422,366],[446,402],[538,546]],'road fish':[[518,514],[502,318]],'fish bar':[[426,302],[418,254]],'west bar':[[178,354],[342,282]],
  'road cafe':[[434,534],[278,426],[266,386],[190,314]],'cafe music':[[202,318],[230,330],[266,318]],'road music':[[434,534],[278,426],[266,386],[266,318]],'music bar':[[266,318],[334,290],[418,266]],'plaza bar':[[330,500],[410,480],[446,410],[418,266]],'music fish':[[458,306]],'fish byStall':[[566,390]],
  'byStall bar':[[538,366],[478,310],[422,298]],'road plaza':[[434,534]],'gerald bar':[[246,548],[256,470],[262,400],[300,326]],'gerald road':[[252,594],[420,592],[500,560],[538,546]],'busk bar':[[430,438],[446,410],[418,266]],'cafe west':[[198,318],[198,338],[130,354]]};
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

/* Gerald's stand on the village green (Dec 19): the old garden's market stand (its picture MarketStand.png, CROP_ART.stand),
   until the village's painting has one of its own there (tools/perchance-prompts.md); then this goes. STALL: its foot, h its
   height in town px. And his cabin on Mount Smoky: nobody answers the door, but there are drums. */
const STALL={x:152,y:650,h:106};
const stallSolid=(x,y)=>G.area==='town'&&!openingOn()&&Math.abs(x-STALL.x)<42&&y>STALL.y-40+Math.abs(x-STALL.x)*0.35&&y<STALL.y+2;
const nearStall=(f=1)=>G.area==='town'&&!openingOn()&&Math.hypot(G.player.x-STALL.x-10,G.player.y+9-STALL.y)<58*f;
const geraldAway=()=>{ const s=folkSeg(FOLK_BY_NAME.Gerald); return !(s&&s.shop); };
function stallPic(c,k){ const A=CROP_ART.stand, im=IMG_CROPS; if(!A||!cropsReady()) return false; const [sx,sy,w,h]=A.r, q=STALL.h*k/h; c.drawImage(im,sx,sy,w,h,-w*q/2,-h*q,w*q,h*q); return true; }
function stallShadow(c,cam){ if(!cropsReady()) return; const x=STALL.x-cam.x, y=STALL.y-cam.y; groundShadow(c,g=>stallPic(g,1),x,y,36,'stall'); }
function drawGeraldStall(cam){ b.save(); b.translate(STALL.x-cam.x,STALL.y-cam.y); b.imageSmoothingEnabled=true; stallPic(b,1); b.restore(); }
const nearCabin=(f=1)=>G.area==='mountain'&&!openingOn()&&Math.hypot(G.player.x-CABIN_DOOR.x,G.player.y+9-CABIN_DOOR.y)<CABIN_DOOR.r*f;
function cabinKnock(){ sfx('knock_on_door'); const s=folkSeg(FOLK_BY_NAME.Gerald), late=!s&&G.clock>=22*60;
  say(late?"*Boom. Tssh. Boom-boom. Tssh.* He can't hear you over the drums.":s&&s.place==='mountain'?"No answer. He's out in the yard.":"No answer. Gerald must be in town."); }
