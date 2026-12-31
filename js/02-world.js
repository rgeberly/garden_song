/* ================================================================
   WORLD
   ================================================================ */
/* ------------------------------------------------------------------
   The garden's layout (repainted Dec 17, 2026: maps/garden/garden_<season>, 3072 square, GARDEN.w x
   GARDEN.h garden px; a place like the others since: PLACES.garden, its walls, ways in and out and props
   from tools/garden_map.py): every spot its own systems use, in garden px, in one table.
   plots: in save order (a save keeps them by index, never by place: new ones go at the end, and each
   keeps its kind for good), each {x, y, kind: 'ground'|'raised'|'tree', lock: the yard upgrade that
   opens it}: the tilled patch's 4 x 3 (rows 1-3, columns A-D), the U-shaped raised bed's 9 (its base
   U1-U3 across the top, its arms L1-L3 and R1-R3 down either side of the channel she walks up) and the
   four stone rings in front of the Heartwood's clearing (the inner two first);
   pool: the water's rect, with its steps (ladder: their x, where she stands at their top and in the water
   at their foot, how far either side counts), what she can't cross in her clothes (edge: the water and a
   little round it; steps: the steps down) and the frogs' places in the water (frogSwim); frogs: their
   spots by the pool; decor and decorSolid: where each yard decoration stands and its solid circles
   [dx,dy,r]; door: the house's (on its porch); heartwood: where the Heartwood stands; birdhouse: the painted one at
   the top left, which opens the old market stall's shop for now (the user, Dec 17: until Gerald's stall in town); wake: where she comes to after losing a fight; ivy: Ivy
   hurt, and her spot once free; spawn, wander, roam: where pests turn up, amble, and may flee to.
   (The market stall left the garden on Dec 17: Gerald's, in town, will sell and buy what it did,
   openShop in 09-menu-shop.js.)
   ------------------------------------------------------------------ */
const GARDEN={w:864, h:864,
  pool:{x:231,y:646,w:402,h:105, ladder:{x:432,top:591,water:672,half:26},             /* (the painted water's own edges, Dec 17) */
    edge:{x0:225,x1:639,y0:640,y1:757}, steps:{x0:386,x1:479,y0:604},
    frogSwim:[[270,680],[598,680],[320,725],[548,725]],
    /* the painted water's own outline (its far edge narrower, in the painting's perspective, and the nook the steps go down
       into): the water's light, glints and her reflection keep to it (28-water.js) */
    water:[[240,643],[384,643],[388,640],[392,616],[472,616],[475,641],[477,643],[623,643],[624,654],[645,751],[217,750],[222,724],[239,650]]},
  frogs:[[127,610],[742,628],[278,786],[612,784]],
  decor:{fountain:[360,792],lantern:[751,354],arch:[432,604],bath:[190,240]},     /* (the user, Dec 17: the frog fountain on the deck below the pool, as far left of its middle as the chair is right, the arch over the pool's steps, where she changes, the bird bath by the birdhouse) */
  decorSolid:{fountain:[[0,-4,24]],lantern:[[0,0,10]],arch:[[-38,0,7],[38,0,7]],bath:[[0,0,9]]},
  door:{x:634,y:258}, heartwood:{x:434,y:220},           /* (heartwood: its foot, in the clearing: 44-trees.js) */
  wake:{x:432,y:585}, ivy:{hurt:{x:532,y:253},free:{x:287,y:253}},
  spawn:{x0:110,x1:760,y0:240,y1:620}, wander:{x0:110,x1:760,y0:240,y1:620}, roam:{x0:40,x1:824,y0:180,y1:820},
  /* (placed in the painting's perspective, Dec 17: each grid laid over its soil's corners, so rows close up toward the top) */
  /* (what's open from the first, the user, Dec 20: the ground plot's top two rows, three across, and the raised bed's near arm; Till the
     Back Row adds the third row, Till the Far Rows the fourth column, Second Bed Row the rest of the raised bed, Two More Rings the
     outer rings, which are grassed over till then: drawRingCovers) */
  plots:[[200,425,'ground'],[254,425,'ground'],[134,479,'ground'],[192,479,'ground'],[250,478,'ground'],          /* 0-1: row 1 B C; 2-4: row 2 A B C */
    [122,539,'ground','bed5'],[183,539,'ground','bed5'],[244,539,'ground','bed5'],                               /* 5-7: row 3 A B C */
    [561,418,'raised'],[559,459,'raised'],[558,502,'raised'],[557,546,'raised'],                                 /* 8: U1; 9-11: L1-L3 */
    [621,418,'raised','bed6'],[682,418,'raised','bed6'],[682,459,'raised','bed6'],[686,502,'raised','bed6'],      /* 12-13: U2 U3; 14-15: R1 R2 */
    [393,320,'tree'],[469,320,'tree'],                                                                          /* 16-17: the inner rings */
    [145,425,'ground'],[309,425,'ground','bed7'],[308,478,'ground','bed7'],[307,539,'ground','bed7'],             /* 18: row 1 A; 19-21: column D */
    [690,546,'raised','bed6'],                                                                                 /* 22: R3 */
    [329,297,'tree','rings2'],[533,296,'tree','rings2']].map(([x,y,kind,lock])=>({x,y,kind,lock:lock||null}))};   /* 23-24: the outer rings */
/* the garden's layout version, saved (gv): a save from an older layout puts her at the door (04-state.js) */
const GARDEN_V=1;
const POOL=GARDEN.pool;
const HOUSE_DOOR=GARDEN.door;
const DECOR_SPOT=GARDEN.decor, DECOR_SOLID=GARDEN.decorSolid;
const FROGS=GARDEN.frogs.map(([x,y],k)=>({x,y,k,face:x<GARDEN.pool.x+GARDEN.pool.w/2?1:-1}));   /* (k: which look, FROG_LOOKS; face: 1 right, -1 left, toward the pool to start) */

/* the plots, from the layout */
const plots=GARDEN.plots.map(q=>({x:q.x,y:q.y,tree:q.kind==='tree',raised:q.kind==='raised',
  sp:null,stage:0,growth:0,health:100,lock:q.lock}));

/* Growth a plant needs to fill its bar (SPECIES grow, less in its best season); the
   bar's thirds are its stages. */
const BEST_SEASON=0.7, SONG_GROWTH=130;      /* about what a good song gives, for estimates */
const growNeed=(sp,s)=>Math.round(SPECIES[sp].grow*(SPECIES[sp].best===(s||season())?BEST_SEASON:1));
const plantNeed=p=>growNeed(p.sp);
/* Set a plant's growth and work out its stage. A full bar ripens (stage 3, ready to
   harvest) only from the day after it filled; until then it stays at stage 2. A full
   plant stays full when the season (and so what it needs) changes. */
function setGrowth(p,g){
  const need=plantNeed(p), full=g>=need||(p.fullDay&&g>=p.growth);
  p.growth=full?need:clamp(g,0,need);
  if(full){ if(!p.fullDay) p.fullDay=G.day; } else p.fullDay=0;
  p.stage=full&&G.day>p.fullDay?3:Math.min(2,Math.floor(p.growth/(need/3)));
}
/* a new morning: bars that filled yesterday are ripe now */
function ripenPlants(){ plots.forEach(p=>{ if(p.sp) setGrowth(p,p.growth); }); }
const active=p=>!p.lock||G.yard[p.lock];
/* which part of the garden a plot is in: the ground plots, the raised beds, or the trees
   (the Harvest Basket and Seed Apron work across one part at a time) */
const plotArea=p=>p.tree?'trees':p.raised?'raised':'ground';

/* ambient wildlife */
const WILD=[];
/* Creatures that drift across the garden, animated from assets/sprites/creatures.png
   (frames listed in CREATURE_ART, all facing right). Each kind: how often it shows up,
   how fast it flies (world px per ms), one wing-beat cycle in ms, and whether it
   swoops (bird) or flutters (butterfly). New kinds in the sheet join in automatically. */
const IMG_CREATURES=fetchImg(ASSET_CREATURES);
const CREATURE_KIND={bluebird:{weight:1,speed:0.08,cycle:620,bird:true},
                     monarch:{weight:2,speed:0.033,cycle:900},
                     bumblebee:{weight:2,speed:0.028,cycle:260},          /* a slow, buzzing drift */
                     hummingbird:{weight:1,speed:0.1,cycle:220,bird:true},  /* quick, wings a blur */
                     cardinal:{weight:1,speed:0.075,cycle:760,bird:true},
                     'carolina wren':{weight:1,speed:0.085,cycle:560,bird:true},
                     kestrel:{weight:0.7,speed:0.14,cycle:1050,bird:true},
                     dragonfly:{weight:1.2,speed:0.07,cycle:130},          /* (Dec 21) quick, straight, its wings a flicker */
                     ladybug:{weight:1,speed:0.022,cycle:150},
                     'sea turtle':{weight:0,sea:true}};     /* (only in the beach's sea: 39-sea-pests.js) */   /* bigger, slower beats */
const creatureKind=k=>CREATURE_KIND[k]||{weight:1,speed:0.04,cycle:800};
function spawnWild(){
  const kinds=Object.keys(typeof CREATURE_ART!=='undefined'?CREATURE_ART:{}).filter(k=>creatureKind(k).weight>0);
  let kind='monarch';
  if(kinds.length){ let r=Math.random()*kinds.reduce((a,k)=>a+creatureKind(k).weight,0);
    kind=kinds.find(k=>(r-=creatureKind(k).weight)<0)||kinds[0]; }
  const K=creatureKind(kind), fromLeft=Math.random()<0.5;
  WILD.push({kind,bird:!!K.bird,x:fromLeft?-20:GARDEN.w+20,y:rnd(45,GARDEN.h-60),
    vx:(fromLeft?1:-1)*K.speed,vy:rnd(-0.009,0.009),
    t:rnd(0,1000),amp:rnd(6,16),per:rnd(500,1100)});
}
const wildShadow=(c,w,cam)=>groundShadow(c,null,w.x-cam.x,w.y-cam.y+24,w.bird?10:6,24);
function drawWild(c,w,cam){
  const x=w.x-cam.x, y=w.y+Math.sin(w.t/w.per)*w.amp-cam.y;
  wildShadow(c,w,cam);                   /* (a soft shadow on the ground below) */
  const F=typeof CREATURE_ART!=='undefined'&&CREATURE_ART[w.kind];
  if(F&&IMG_CREATURES.complete&&IMG_CREATURES.naturalWidth){
    const [sx,sy,fw,fh]=F[Math.floor(w.t/(creatureKind(w.kind).cycle/F.length))%F.length];
    c.save(); c.translate(x,y); c.scale((w.vx<0?-1:1)/SC,1/SC); c.imageSmoothingEnabled=true;
    c.drawImage(IMG_CREATURES,sx,sy,fw,fh,-fw/2,-fh/2,fw,fh); c.restore(); return;
  }
  /* until the sheet loads: a dot */
  px(c,Math.round(x)-1,Math.round(y)-1,3,3,w.bird?'#4a7ad0':'#f08a2a');
}


/* A little music note bobbing over a plant that has had its song today
   (FX_ART['music note'] in creatures.png), just above the top of the plant. */
function plantHeight(p){
  const a=CROP_ART[p.stage===0?'sprout':CROP_STAGE[p.stage]+' '+SPECIES[p.sp].name.toLowerCase()];
  return a?a.ay*CROP_STAGE_SCALE[p.stage]/SC:14;
}
/* Front layers (maps/<season>_front, maps/house_front): transparent pictures of the parts of
   a map she walks behind, drawn over her; each loads the first time it's wanted. */
const FRONT_IMG={};
function frontImg(key){
  if(typeof FRONT_LAYERS==='undefined'||!FRONT_LAYERS.includes(key)) return null;
  key=tintOf(key);                                  /* (the beach's, by season: 17-places.js) */
  if(!FRONT_IMG[key]) FRONT_IMG[key]=fetchImg('assets/sprites/front_'+key+'.webp');
  return FRONT_IMG[key].complete&&FRONT_IMG[key].naturalWidth?FRONT_IMG[key]:null;
}
/* the rooms' props (js/data/props.js, tools/room_maps.py): what she can walk behind (a table and
   its chairs, a counter, a coat rack), cut from the painting along its dark outline and drawn in
   step with everyone by where it stands on the floor (its base), so she's behind it when her feet
   are behind its foot and in front of it otherwise; only its footprint is walled */
const PROP_IMG={}, PROP_CUT_OVER=8e6;
function propImg(key){
  if(typeof PROPS==='undefined'||!PROPS[key]) return null;
  const of=key; key=tintOf(key);
  const im=PROP_IMG[key]||(PROP_IMG[key]=fetchImg('assets/sprites/props_'+key+'.webp'));
  if(!im.complete||!im.naturalWidth) return null;
  if(!im._cut&&im.naturalWidth*im.naturalHeight*4>PROP_CUT_OVER) cutSheet(im,PROPS[of].list.map(p=>[p]));      /* (a piece each, so only those in view count: 00-core.js) */
  return im;
}
const frontReady=key=>typeof FRONT_LAYERS==='undefined'||!FRONT_LAYERS.includes(key)||!!frontImg(key);      /* (a place waits for it: she was over a room's near wall for a moment, Dec 20) */
const propsReady=key=>typeof PROPS==='undefined'||!PROPS[key]||!!propImg(key);
/* an area's props key: a place painted by season has its own for the painting shown (placeMapKey:
   town_fall, forest_spring; the garden garden_<season>, or garden_withered in the opening), a room or
   one painted once its name */
function propKey(area){
  const k=placeMapKey(area); return typeof PROPS!=='undefined'&&k&&PROPS[k]?k:area;
}
/* each piece as an entity {y, f}: y where it stands in the area's px (aw: the area's width, as
   the painting's px are to it), at(x,y) the screen's place for an area px, s the screen px per area
   px, after(x,y,w,h) anything to draw over the piece once it's drawn (its rect in painting px) */
/* ry: how much taller the place is drawn than its painting's own shape (PROP_STRETCH: Mount Smoky is 1446 high, its painting's shape 1440:
   its props were drawn 1440 high over a painting stretched to 1446, so they stood a few px off it, more toward its foot; the user, Dec 22) */
const PROP_STRETCH={mountain:1446/1440};
function propEnts(key,aw,at,s,after,ry=1){
  const P=typeof PROPS!=='undefined'&&PROPS[key], im=propImg(key); if(!P||!im) return [];
  const f=aw/P.w, fy=f*ry;
  return P.list.map(([sx,sy,w,h,x,y,base],i)=>({y:base*fy,f:()=>{ const [X,Y]=at(x*f,y*fy), T=b.getTransform(), l=T.a*X+T.e, t=T.d*Y+T.f, k=f*s;
    if(l>b.canvas.width||t>b.canvas.height||l+w*k*T.a<0||t+h*fy*s*T.d<0) return;                  /* (out of view) */
    b.imageSmoothingEnabled=true;
    if(SHADE.her&&!(typeof roofSee==='function'&&(roofSee(key,x,y,w,h)||{a:1}).a<0.98)) propShade(tintOf(key),i,im,sx,sy,w,h,X,Y,w*f*s,h*fy*s);      /* (she's drawn already: it's in front of her) */
    const see=(typeof titucSee==='function'?titucSee(x*f,y*fy,w*f,h*fy,base*fy):1)*(typeof chestFade==='function'?chestFade(x*f,y*fy,w*f,h*fy,base*fy):1);      /* (what's in front of a scene behind a building turns see-through: 82-tituba-chest.js) */
    const rf=typeof roofSee==='function'?roofSee(key,x,y,w,h):null;                /* (a roof she's under: its top part fades, its posts don't: 107-bayside.js) */
    if(rf&&rf.a<1){ const q=rf.y-y; b.save(); b.globalAlpha*=rf.a; b.drawImage(im,sx,sy,w,q,X,Y,w*f*s,q*fy*s); b.restore(); b.drawImage(im,sx,sy+q,w,h-q,X,Y+q*fy*s,w*f*s,(h-q)*fy*s); }
    else if(see<1){ b.save(); b.globalAlpha*=see; b.drawImage(im,sx,sy,w,h,X,Y,w*f*s,h*fy*s); b.restore(); } else b.drawImage(im,sx,sy,w,h,X,Y,w*f*s,h*fy*s);
    if(after) after(x,y,w,h); }}));          /* (after: what's lit on it, drawn again over it: the house's candles) */
}
/* Where a prop in front of Kaitlyn passes over her (the user, Dec 14; their pick of the editor's
   Edge styles, "4"): an outline round the prop just outside its edge (the pixels the prop editor
   outlines in pink), SHADE.line view px wide (LW across), in the colour of the prop pixel next to it
   taken halfway to black (SHADE.mix: near black by a counter's painted outline, dark green by leaves),
   round its solid parts only (specks and thin blades, sea oats' strands, are opened away first so they
   get no ring of their own), and beyond it a thin shadow on her, SHADE.px wide and fading out, in the
   prop's colour darkened (SHADE.tint); both on her only, the prop itself unchanged. Each scene clears
   it before drawing (propShadeReset), her drawing records her (propShadeHer: drawn again into a small
   canvas round her, SHADE.m), and each piece drawn after her lays its own outline-and-shadow image
   (shadeImg, made once per piece and size) on what of that canvas is her (propShade). */
const SHADE={line:0.55, px:1.2, a:0.45, mix:0.5, tint:0.3, her:null, m:document.createElement('canvas'), s:document.createElement('canvas'), img:{}};
function propShadeReset(){ SHADE.her=null; }
function propShadeHer(draw,sx,sy){
  const T=b.getTransform(), cv=b.canvas, pts=[[sx-90/SC,sy-210/SC],[sx+90/SC,sy-210/SC],[sx-90/SC,sy+30/SC],[sx+90/SC,sy+30/SC]].map(([x,y])=>T.transformPoint({x,y}));
  const x0=Math.max(0,Math.floor(Math.min(...pts.map(p=>p.x)))), y0=Math.max(0,Math.floor(Math.min(...pts.map(p=>p.y))));
  const x1=Math.min(cv.width,Math.ceil(Math.max(...pts.map(p=>p.x)))), y1=Math.min(cv.height,Math.ceil(Math.max(...pts.map(p=>p.y))));
  if(x1<=x0||y1<=y0) return;
  const m=SHADE.m, w=x1-x0, h=y1-y0; if(m.width<w||m.height<h){ m.width=Math.max(m.width,w); m.height=Math.max(m.height,h); }
  const c=m.getContext('2d'); c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,w,h);
  c.setTransform(T.a,T.b,T.c,T.d,T.e-x0,T.f-y0); c.imageSmoothingEnabled=b.imageSmoothingEnabled; draw(c);
  SHADE.her={x0,y0,w,h};
}
/* the distance from each pixel to the nearest one set in `src`, and which that is (two passes) */
function chamferAt(src,W,H){
  const d=new Float32Array(W*H), at=new Int32Array(W*H).fill(-1);
  for(let k=0;k<W*H;k++) if(src[k]){ d[k]=0; at[k]=k; } else d[k]=1e9;
  const step=(k,j,c)=>{ if(d[j]+c<d[k]){ d[k]=d[j]+c; at[k]=at[j]; } };
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const k=y*W+x; if(!d[k]) continue;
    if(x>0) step(k,k-1,1); if(y>0){ step(k,k-W,1); if(x>0) step(k,k-W-1,1.41); if(x<W-1) step(k,k-W+1,1.41); } }
  for(let y=H-1;y>=0;y--) for(let x=W-1;x>=0;x--){ const k=y*W+x; if(!d[k]) continue;
    if(x<W-1) step(k,k+1,1); if(y<H-1){ step(k,k+W,1); if(x<W-1) step(k,k+W+1,1.41); if(x>0) step(k,k+W-1,1.41); } }
  return {d,at};
}
/* a piece's outline-and-shadow image: its solid parts (it, opened by o+1 of its own px) grown by `o`
   in the outline's colour, then by `r0` more in shadow, darkest next to the outline */
function shadeImg(key,i,im,sx,sy,w,h,o,r0){
  const id=key+':'+i+':'+o+':'+r0; if(SHADE.img[id]) return SHADE.img[id];
  const r=o+r0, W=w+2*r, H=h+2*r, c=document.createElement('canvas'); c.width=W; c.height=H;
  const x=c.getContext('2d'); x.drawImage(im,sx,sy,w,h,r,r,w,h);
  const d=x.getImageData(0,0,W,H), A=d.data, col=new Uint8ClampedArray(A), N=W*H, sil=new Uint8Array(N), off=new Uint8Array(N);
  for(let k=0;k<N;k++){ sil[k]=A[k*4+3]>127?1:0; off[k]=1-sil[k]; }
  const rs=o+1, inside=chamferAt(off,W,H).d, core=new Uint8Array(N);        /* (its solid parts: opened) */
  for(let k=0;k<N;k++) core[k]=sil[k]&&inside[k]>rs?1:0;
  const back=chamferAt(core,W,H).d, solid=new Uint8Array(N);
  for(let k=0;k<N;k++) solid[k]=sil[k]&&back[k]<=rs+0.5?1:0;
  const {d:dist,at}=chamferAt(solid,W,H), m=1-SHADE.mix, t=SHADE.tint;
  for(let k=0;k<N;k++){ const v=dist[k];
    if(sil[k]||v>r+1){ A[k*4+3]=0; continue; }                                    /* (under the piece: it covers that) */
    const s0=at[k]*4;
    if(v<=o+0.2){ A[k*4]=col[s0]*m; A[k*4+1]=col[s0+1]*m; A[k*4+2]=col[s0+2]*m; A[k*4+3]=255; continue; }      /* (the outline) */
    const a=Math.max(0,1-(v-o)/(r0+1)); A[k*4]=col[s0]*t; A[k*4+1]=col[s0+1]*t; A[k*4+2]=col[s0+2]*t; A[k*4+3]=Math.round(SHADE.a*a*a*255); }
  x.putImageData(d,0,0);
  return SHADE.img[id]=c;
}
function propShade(key,i,im,sx,sy,w,h,X,Y,dw,dh){
  const H=SHADE.her, T=b.getTransform(), k=Math.hypot(T.a,T.b)*dw/w/viewZ;            /* (screen px a piece px, at the usual zoom: the edge grows with the map, and each piece's is made just once) */
  const o=Math.max(1,Math.round(SHADE.line*SC/k)), r0=Math.max(1,Math.round(SHADE.px*SC/k)), r=o+r0, pad=r*dw/w;
  const pts=[[X-pad,Y-pad],[X+dw+pad,Y+dh+pad]].map(([x,y])=>T.transformPoint({x,y}));
  if(Math.max(pts[0].x,pts[1].x)<H.x0||Math.min(pts[0].x,pts[1].x)>H.x0+H.w||Math.max(pts[0].y,pts[1].y)<H.y0||Math.min(pts[0].y,pts[1].y)>H.y0+H.h) return;
  const s=SHADE.s; if(s.width<H.w||s.height<H.h){ s.width=Math.max(s.width,H.w); s.height=Math.max(s.height,H.h); }
  const c=s.getContext('2d'); c.setTransform(1,0,0,1,0,0); c.globalCompositeOperation='source-over'; c.clearRect(0,0,H.w,H.h);
  c.setTransform(T.a,T.b,T.c,T.d,T.e-H.x0,T.f-H.y0); c.imageSmoothingEnabled=true;
  c.drawImage(shadeImg(key,i,im,sx,sy,w,h,o,r0),X-pad,Y-pad,dw+2*pad,dh+2*pad);
  c.setTransform(1,0,0,1,0,0); c.globalCompositeOperation='destination-in'; c.drawImage(SHADE.m,0,0);      /* (on her only) */
  b.save(); b.setTransform(1,0,0,1,0,0); b.drawImage(s,0,0,H.w,H.h,H.x0,H.y0,H.w,H.h); b.restore();
  /* ...and what of her this piece covers is hers no more: the next piece's edge isn't drawn over it (a faint
     line showed where two pieces of one wall or rail met, Dec 16) */
  const m=SHADE.m.getContext('2d'); m.save(); m.setTransform(T.a,T.b,T.c,T.d,T.e-H.x0,T.f-H.y0); m.globalCompositeOperation='destination-out'; m.imageSmoothingEnabled=false;
  m.drawImage(im,sx,sy,w,h,X,Y,dw,dh); m.restore();
}
/* a soft golden glow that breathes behind a plant that has had its song today */
function drawSungGlow(c,p,x,y){
  const h=Math.max(14,plantHeight(p)), cy=y-h*0.45, r=h*0.62+8, a=0.32+Math.sin(G.t/520+p.x)*0.1;
  if(!SUNG_GLOW){ SUNG_GLOW=document.createElement('canvas'); SUNG_GLOW.width=SUNG_GLOW.height=96; const q=SUNG_GLOW.getContext('2d'), g=q.createRadialGradient(48,48,1,48,48,48);      /* (made once: Dec 18) */
    g.addColorStop(0,'rgba(255,236,150,1)'); g.addColorStop(0.6,'rgba(255,214,110,0.45)'); g.addColorStop(1,'rgba(255,214,110,0)'); q.fillStyle=g; q.fillRect(0,0,96,96); }
  c.save(); c.globalCompositeOperation='lighter'; c.globalAlpha=a; c.imageSmoothingEnabled=true; c.drawImage(SUNG_GLOW,x-r*0.85,cy-r,r*1.7,r*2); c.restore();
}
let SUNG_GLOW=null;
function drawSungNote(c,p,x,y){
  const F=typeof FX_ART!=='undefined'&&FX_ART['music note'];
  const top=y-plantHeight(p)-6+Math.sin(G.t/420+p.x)*2;
  if(F&&IMG_CREATURES.complete&&IMG_CREATURES.naturalWidth){
    const [sx,sy,fw,fh]=F[Math.floor(G.t/45)%F.length];
    c.save(); c.translate(x+6,top); c.scale(1/SC,1/SC); c.imageSmoothingEnabled=true;
    c.drawImage(IMG_CREATURES,sx,sy,fw,fh,-fw/2,-fh,fw,fh); c.restore(); return;
  }
  noteGlyph(c,Math.round(x+3),Math.round(top-14),'#2b1c12',1);
}

/* the garden's painting (assets/places/garden_<season>.webp, or the withered garden: placeMapKey), at its size */
function buildWorld(){ /* nothing to build: the map is an image */ }
function drawMap(cam){
  const map=placeImg('garden');
  if(!map){ placeLoading=true; return; }              /* (still on its way: "Loading...", and the clock waits) */
  b.imageSmoothingEnabled=true; b.drawImage(map,-cam.x,-cam.y,GARDEN.w,GARDEN.h);
  drawRingStones(cam,false);          /* (the clearing's stones, once the Heartwood's last growth has shoved them about: 44-trees.js) */
  drawRingCovers(cam);
}
/* the two outer stone rings, grassed over until Two More Rings is bought (the user, Dec 20: all four are painted alike, so it
   wasn't clear which could be used). tools/build_ring_cover.py: RING_COVER, assets/sprites/ringcover_<look>.webp */
const RING_IMG={};
const ringCoverImg=()=>{ const look=placeMapKey('garden'); if(!look||typeof RING_COVER==='undefined') return null; const k=look.replace('garden_',''); return RING_COVER[k]?RING_IMG[k]||(RING_IMG[k]=Object.assign(new Image(),{onerror(){ this.failed=true; },src:'assets/sprites/ringcover_'+k+'.webp'})):null; };
const ringsReady=()=>{ if(G.yard&&G.yard.rings2) return true; const im=ringCoverImg(); return !im||imgOk(im)||im.failed; };
/* (and walked over while they're only grass, their walls being painted for the rings: the user, Dec 28) */
const ringGrass=(x,y)=>{ if(G.yard&&G.yard.rings2||typeof RING_COVER==='undefined') return false; const C=RING_COVER[(placeMapKey('garden')||'').replace('garden_','')]; return !!C&&C.boxes.some(([bx,by,w,h])=>((x-bx-w/2)/(w*0.56))**2+((y-by-h/2)/(h*0.62))**2<1); };
function drawRingCovers(cam){
  if(G.yard&&G.yard.rings2||typeof RING_COVER==='undefined') return;
  const im=ringCoverImg(); if(!im||!imgOk(im)) return; const C=RING_COVER[placeMapKey('garden').replace('garden_','')];
  C.boxes.forEach(([x,y,w,h],i)=>{ const [sx,sy,sw,sh]=C.src[i]; b.drawImage(im,sx,sy,sw,sh,x-cam.x,y-cam.y,w,h); }); }
const inPool=(x,y)=> x>POOL.x+6&&x<POOL.x+POOL.w-6&&
                     y>POOL.y+8&&y<POOL.y+POOL.h-4;           /* (her feet in the water) */
/* The garden's ways in and out are AREA_ZONE.garden's, as every place's (17-places.js: the paths to town, the
   mountain and the dune trail, walked onto; the house's door, on its porch, with A) */
/* is x,y blocked in the garden: its edge, a yard decoration, the Heartwood's foot (44-trees.js) or its walls
   (maps/garden/garden_collision, read as every place's: placeSolidIn) */
const FALLEN_BIRDHOUSE=[[124,267],[157,250],[180,242],[197,239],[197,257],[174,264],[135,277],[124,277]];      /* (knocked over in the withered garden) */
function solidAt(x,y){
  if(x<8||y<8||x>GARDEN.w-8||y>GARDEN.h-8) return true;
  for(const id in DECOR_SOLID){ if(!G.yard[id]) continue;
    const [sx,sy]=DECOR_SPOT[id];
    for(const [dx,dy,r] of DECOR_SOLID[id]) if(Math.hypot(x-sx-dx,y-sy-dy)<r) return true; }
  if(typeof heartwoodSolid==='function'&&heartwoodSolid(x,y)) return true;
  if(typeof chestSolid==='function'&&chestSolid(x,y)||typeof gateSolid==='function'&&gateSolid(x,y)) return true;          /* (53-chests.js, 62-gates.js) */
  if(gardenLook()==='withered'&&inPoly(FALLEN_BIRDHOUSE,x,y)) return true;
  if(ringGrass(x,y)) return false;
  return placeSolidIn('garden',x,y);
}
