/* ================================================================
   WORLD
   ================================================================ */
/* ------------------------------------------------------------------
   The garden is a painted map. Everything below is expressed as a
   fraction of the map so the numbers survive a change of resolution.
   ------------------------------------------------------------------ */
const F=n=>Math.round(n*WORLD_W);

const POOL={x:F(.216),y:F(.789),w:F(.539),h:F(.141)};
const STALL={x:F(.145),y:F(.505)};                 /* where you shop from */
const STAND_AT={x:F(.121),y:F(.531)};              /* foot of the market stand picture, covering the painted table */
const HOUSE_DOOR={x:F(.735),y:F(.245)};
/* yard decorations once bought: fountain below the pool, lantern by the house's
   south-east corner, arch and bird bath on the lawn north of the stone rings */
const DECOR_SPOT={fountain:[F(.479),F(.983)],lantern:[F(.906),F(.286)],
                  arch:[F(.475),F(.322)],bath:[F(.736),F(.364)]};   /* the arch frames the gap between the two bushes */
/* their solid footprints: [dx,dy,radius] circles around the spot (the arch's two posts) */
const DECOR_SOLID={fountain:[[0,-4,24]],lantern:[[0,0,10]],arch:[[-38,0,7],[38,0,7]],bath:[[0,0,9]]};
const FROGS=[{x:F(.20),y:F(.76),k:0},{x:F(.78),y:F(.76),k:1},
             {x:F(.36),y:F(.95),k:2},{x:F(.62),y:F(.955),k:3}];

/* plots: nine rows in the tilled ground, eight in the raised bed,
   one tree in each stone ring */
const plots=[];
const GROUND_X=[.16,.25,.34], GROUND_Y=[.52,.60,.68];
GROUND_Y.forEach((gy,ri)=>GROUND_X.forEach((gx,ci)=>{
  if(ri===0&&ci===0) return;                        /* corner sits off the soil */
  plots.push({x:F(gx),y:F(gy),tree:false,raised:false,bed:0,
    sp:null,stage:0,growth:0,health:100, lock: ri===2?'bed5':null});
}));
const RAISED_X=[.585,.655,.725,.795], RAISED_Y=[.615,.675];
RAISED_Y.forEach((gy,ri)=>RAISED_X.forEach(gx=>{
  plots.push({x:F(gx),y:F(gy),tree:false,raised:true,bed:1,
    sp:null,stage:0,growth:0,health:100, lock: ri===1?'bed6':null});
}));
[[.6055,.473],[.7735,.473]].forEach((c,i)=>plots.push({
  x:F(c[0]),y:F(c[1]),tree:true,raised:false,bed:2+i,
  sp:null,stage:0,growth:0,health:100,lock:null}));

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
const IMG_CREATURES=new Image(); IMG_CREATURES.src=ASSET_CREATURES;
const CREATURE_KIND={bluebird:{weight:1,speed:0.08,cycle:620,bird:true},
                     monarch:{weight:2,speed:0.033,cycle:900},
                     bumblebee:{weight:2,speed:0.028,cycle:260},          /* a slow, buzzing drift */
                     hummingbird:{weight:1,speed:0.1,cycle:220,bird:true},  /* quick, wings a blur */
                     cardinal:{weight:1,speed:0.075,cycle:760,bird:true},
                     'carolina wren':{weight:1,speed:0.085,cycle:560,bird:true},
                     kestrel:{weight:0.7,speed:0.07,cycle:1050,bird:true}};   /* bigger, slower beats */
const creatureKind=k=>CREATURE_KIND[k]||{weight:1,speed:0.04,cycle:800};
function spawnWild(){
  const kinds=Object.keys(typeof CREATURE_ART!=='undefined'?CREATURE_ART:{});
  let kind='monarch';
  if(kinds.length){ let r=Math.random()*kinds.reduce((a,k)=>a+creatureKind(k).weight,0);
    kind=kinds.find(k=>(r-=creatureKind(k).weight)<0)||kinds[0]; }
  const K=creatureKind(kind), fromLeft=Math.random()<0.5;
  WILD.push({kind,bird:!!K.bird,x:fromLeft?-20:WORLD_W+20,y:rnd(45,WORLD_H-60),
    vx:(fromLeft?1:-1)*K.speed,vy:rnd(-0.009,0.009),
    t:rnd(0,1000),amp:rnd(6,16),per:rnd(500,1100)});
}
function drawWild(c,w,cam){
  const x=w.x-cam.x, y=w.y+Math.sin(w.t/w.per)*w.amp-cam.y;
  /* a soft shadow on the ground below */
  groundShadow(c,null,x,w.y-cam.y+24,w.bird?10:6,24);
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
  if(!FRONT_IMG[key]) FRONT_IMG[key]=fetchImg('assets/sprites/front_'+key+'.webp');
  return FRONT_IMG[key].complete&&FRONT_IMG[key].naturalWidth?FRONT_IMG[key]:null;
}
/* the rooms' props (js/data/props.js, tools/room_maps.py): what she can walk behind (a table and
   its chairs, a counter, a coat rack), cut from the painting along its dark outline and drawn in
   step with everyone by where it stands on the floor (its base), so she's behind it when her feet
   are behind its foot and in front of it otherwise; only its footprint is walled */
const PROP_IMG={};
function propImg(key){
  if(typeof PROPS==='undefined'||!PROPS[key]) return null;
  if(!PROP_IMG[key]) PROP_IMG[key]=fetchImg('assets/sprites/props_'+key+'.webp');
  return PROP_IMG[key].complete&&PROP_IMG[key].naturalWidth?PROP_IMG[key]:null;
}
const propsReady=key=>typeof PROPS==='undefined'||!PROPS[key]||!!propImg(key);
/* an area's props key: a place painted by season has its own for the painting shown (placeMapKey:
   town_fall, forest_spring), the garden garden_<season> (none for the withered garden), a room or
   one painted once its name */
function propKey(area){
  if(area==='garden') return gardenLook()==='withered'?'none':'garden_'+season();
  const k=placeMapKey(area); return typeof PROPS!=='undefined'&&k&&PROPS[k]?k:area;
}
/* each piece as an entity {y, f}: y where it stands in the area's px (aw: the area's width, as
   the painting's px are to it), at(x,y) the screen's place for an area px, s the screen px per area
   px, after(x,y,w,h) anything to draw over the piece once it's drawn (its rect in painting px) */
function propEnts(key,aw,at,s,after){
  const P=typeof PROPS!=='undefined'&&PROPS[key], im=propImg(key); if(!P||!im) return [];
  const f=aw/P.w;
  return P.list.map(([sx,sy,w,h,x,y,base],i)=>({y:base*f,f:()=>{ const [X,Y]=at(x*f,y*f); b.imageSmoothingEnabled=true;
    if(SHADE.her) propShade(key,i,im,sx,sy,w,h,X,Y,w*f*s,h*f*s);      /* (she's drawn already: it's in front of her) */
    b.drawImage(im,sx,sy,w,h,X,Y,w*f*s,h*f*s);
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
  const g=c.createRadialGradient(x,cy,1,x,cy,r);
  g.addColorStop(0,'rgba(255,236,150,'+a+')'); g.addColorStop(0.6,'rgba(255,214,110,'+a*0.45+')');
  g.addColorStop(1,'rgba(255,214,110,0)');
  c.save(); c.globalCompositeOperation='lighter'; c.fillStyle=g;
  c.beginPath(); c.ellipse(x,cy,r*0.85,r,0,0,7); c.fill(); c.restore();
}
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

/* the painted map replaces the old procedurally drawn one */
function buildWorld(){ /* nothing to build — the map is an image */ }
function drawMap(cam){
  const map=currentMap();                /* this season's painting */
  if(!map||!map.complete) return;
  b.save(); b.scale(1/SC,1/SC); b.imageSmoothingEnabled=true;   /* drawn zoomed out */
  b.drawImage(map,Math.round(-cam.x*SC),Math.round(-cam.y*SC),WORLD_W*SC,WORLD_H*SC);
  b.restore();
}
const inPool=(x,y)=> x>POOL.x+F(.02)&&x<POOL.x+POOL.w-F(.02)&&
                     y>POOL.y+F(.02)&&y<POOL.y+POOL.h-F(.01);
/* Walk-through zones (maps/transitions, as assets/sprites/garden_zones.png on the walls'
   grid): 1 the path to town, 2 the trail to the mountain, 3 the house door, 4 the path to the
   beach, which goes to the dune trail since Dec 14 (magenta, from the art folder's light turquoise). Walking into
   a path takes her there; the door still waits for A. */
let ZONES=null, ZONES_RAW=null; const DOOR_REACH=7;   /* ZONES_RAW: as painted (where she arrives) */     /* cells, 2 garden px each */
(function loadZones(){
  if(typeof GARDEN_ZONES==='undefined'||!GARDEN_ZONES) return;
  const im=new Image();
  im.onload=()=>{ const C=MAP_META.cells, cv=document.createElement('canvas'); cv.width=cv.height=C;
    const g=cv.getContext('2d'); g.imageSmoothingEnabled=false; g.drawImage(im,0,0,C,C);
    const d=g.getImageData(0,0,C,C).data, Z=new Uint8Array(C*C);
    for(let i=0,j=0;i<Z.length;i++,j+=4){ const r=d[j], gr=d[j+1], bl=d[j+2];
      Z[i]=r>200&&gr<80&&bl>200?4:r>200&&gr<80?1:r>200&&gr>150?2:bl>200&&r<80?3:0; }
    /* the door reaches a little further up and to the right (DOOR_REACH cells), so the
       prompt stays while she walks right up to it */
    const Z0=Z.slice();
    for(let y=0;y<C;y++) for(let x=0;x<C;x++) if(Z0[y*C+x]===3)
      for(let d=1;d<=DOOR_REACH;d++) for(let e=0;e<=DOOR_REACH;e++){
        const xx=x+e, yy=y-d; if(xx<C&&yy>=0&&!Z[yy*C+xx]) Z[yy*C+xx]=3; }
    ZONES=Z; ZONES_RAW=Z0; };
  im.src='assets/sprites/garden_zones.png';
})();
function zoneAt(x,y){
  if(!ZONES) return 0;
  const C=MAP_META.cells, cx=Math.floor(x/WORLD_W*C), cy=Math.floor(y/WORLD_H*C);
  return cx<0||cy<0||cx>=C||cy>=C?0:ZONES[cy*C+cx];
}
/* the zone under her feet, or a little ahead of her while she's walking (the trail's zone
   is right at the map's edge, where she can't quite stand) */
function herZone(reach){
  const P=G.player, fx=P.x, fy=P.y+9, r=reach||24;
  return zoneAt(fx,fy)||(P.moving?zoneAt(fx+(P.aimX||0)*r,fy+(P.aimY||0)*r):0);
}
function solidAt(x,y){
  if(x<8||y<8||x>WORLD_W-8||y>WORLD_H-8) return true;
  for(const id in DECOR_SOLID){ if(!G.yard[id]) continue;
    const [sx,sy]=DECOR_SPOT[id];
    for(const [dx,dy,r] of DECOR_SOLID[id]) if(Math.hypot(x-sx-dx,y-sy-dy)<r) return true; }
  const M=GARDEN_COL[season()]||COL;           /* this season's walls (or the first ones) */
  if(!M) return false;
  const C=MAP_META.cells;
  const cx=Math.floor(x/WORLD_W*C), cy=Math.floor(y/WORLD_H*C);
  if(cx<0||cy<0||cx>=C||cy>=C) return true;
  return M[cy*C+cx]===1;
}
