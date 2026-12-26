/* ================================================================
   THE STORY'S FOUR DUNGEONS: WHAT THEY SHARE (Dec 24, 2026; the plan: drafts/dungeons-draft.md, the story: drafts/story-bible.md)
   Down the well (91-well.js), the Fermata (92-fermata.js), the catacombs (93-catacombs.js), under the Heartwood (94-roots.js); and the sea cave, the way to the ship (98-sea-cave.js); their pests
   (90-dungeon-pests.js). Each place is a line in DUNGEON_PLACES here and in tools/dungeon_places.py (its size and hers: keep them in step).
   A dungeon hangs what happens in its places on DUNG[<place>], any of:
     dark    {rgb,a,r}: how dark it is there, whatever the hour (a colour and how strong), and how far her own light reaches (world px; 0: none)
     lights  ()=>[...] or a list: its lamps and glows, as LIGHTS' are (27-lights.js); they flicker, and the dark is cut away round them
     max     how many pests roam there (0: none); which ones: PESTS' own `at` (a list of places), or pool()
     ents    cam=>[{y,f,sh,o}]: things standing in it, drawn in step with everyone (o: a name, for the gold outline)
     under   cam=>...: drawn on its floor, under everyone (b, the place's px less cam)
     over    cam=>...: drawn over everyone, before the dark
     top     cam=>...: drawn after the dark, as light (b, the place's px less cam)
     solid   (x,y)=>true where something of its own stands (feet)
     target  ()=>what A would do here, as actTarget gives it (sizeT(name,x,y,w,h), shapeT(place,name), {oval}); in the same order as act
     act     ()=>true if A did something
     tick    dt=>true to hold her still (a scene of its own going on); called every frame she's free to walk
     open    to=>false to shut a way out (walking into it, or A at it); shut  to=>what's said or done at a shut one
     a       [places]: ways out that take A (a rope, a ladder, a hatch) rather than being walked into
     enter   from=>...: she's just arrived; leave  to=>...
     noHome  true or ()=>true: Return to Home won't work
   Places that aren't dungeons can have them too (the back lane's well, the cove's boat, the graveyard's open grave), but the garden, which has a loop
   of its own (06-overworld.js): wrap what's needed there, as 71-mail.js does.
   What a dungeon remembers is G.dung[<dungeon>] (save key dg): dungS('well') gives it, made when it's first asked for.
   ================================================================ */
/* place: [name, w, h, her size at the top, at the bottom, the dungeon, its battle backdrop, step sound, arrive (from: [x,y,dir], feet less 9; a fourth, 1: there exactly, not in the way's own middle: its y is then her feet)] */
const DUNGEON_PLACES={
  wellbottom:["Down the Well",480,480,1.10,1.45,'well','well_spring','gravel_step',{backlane:[240,273,4,1],crawl:[424,290,6,1]}],
  crawl:["The Crawl",900,506,1.40,1.85,'well','well_spring','gravel_step',{wellbottom:[80,350,2,1],playroom:[806,348,6,1]}],
  playroom:["The Playroom",900,506,1.40,1.85,'well','well_spring','gravel_step',{crawl:[88,325,2,1]}],
  shipdeck:["The Fermata",900,506,1.10,1.38,'ship','ship_spring','hardwood_step',{cove:[193,438,1],gundeck:[362,238,6,1],quarterdeck:[680,306,6]}],
  gundeck:["The Gun Deck",900,506,1.10,1.38,'ship','ship_spring','hardwood_step',{shipdeck:[450,220,4,1],galley:[149,189,2],hold:[794,336,4,1]}],
  galley:["The Galley",420,420,1.30,1.65,'ship','ship_spring','hardwood_step',{gundeck:[327,243,6]}],
  hold:["The Hold",900,506,1.10,1.38,'ship','ship_spring','hardwood_step',{gundeck:[713,250,4,1]}],
  quarterdeck:["The Quarterdeck",900,506,1.08,1.38,'ship','ship_spring','hardwood_step',{shipdeck:[222,385,1,1]}],
  catstair:["The Catacombs",540,720,0.75,1.42,'catacombs','catacombs_spring','tile_step',{graveyard:[275,68,4,1],gallery:[270,595,0,1]}],
  gallery:["The Long Gallery",960,540,1.05,1.40,'catacombs','catacombs_spring','tile_step',{catstair:[108,322,2,1],chapel:[855,322,6,1],library:[479,393,0,1]}],
  chapel:["The Lost Chapel",660,660,0.68,1.46,'catacombs','catacombs_spring','tile_step',{gallery:[137,356,2,1],heartsdoor:[464,277,4,1]}],
  library:["The Sunken Library",960,540,1.12,1.52,'catacombs','catacombs_spring','tile_step',{gallery:[479,305,4,1],heartsdoor:[814,410,6,1]}],
  heartsdoor:["The Five-Hearts Door",620,620,0.75,1.40,'catacombs','catacombs_spring','tile_step',{chapel:[89,326,2,1],library:[310,475,0,1],banquet:[312,229,4,1],graveyard:[557,524,1,1]}],
  banquet:["The Banquet Hall",960,540,1.05,1.40,'catacombs','banquet_spring','tile_step',{heartsdoor:[479,358,0,1]}],
  rootfall:["Under the Heartwood",600,800,1.00,1.40,'roots','roots_spring','gravel_step',{garden:[301,213,4,1],mossgarden:[324,758,0,1]}],
  mossgarden:["The Moss Garden",600,600,1.10,1.45,'roots','roots_spring','grass_step',{rootfall:[305,176,4,1],knots:[553,421,6,1],nest:[44,430,2,1]}],
  knots:["The Knots",960,540,1.00,1.30,'roots','roots_spring','gravel_step',{mossgarden:[55,272,2,1],handshall:[905,270,6,1],rootfall:[479,62,4,1],nest:[479,493,0,1]}],
  handshall:["The Hall of Hands",960,540,1.05,1.40,'roots','roots_spring','gravel_step',{knots:[60,291,2,1],otherside:[900,298,6,1]}],
  otherside:["The Other Side",500,500,1.20,1.55,'roots','roots_spring','gravel_step',{handshall:[46,373,2,1],nest:[402,219,5,1]}],
  nest:["The Nest",960,540,1.05,1.40,'roots','nest_spring','gravel_step',{otherside:[55,324,2,1]}],
  seacave:["The Sea Cave",960,540,0.80,1.35,'cave','seacave_spring','sand_step',{cove:[80,344,2,1],grotto:[534,235,4,1]}],
  grotto:["Behind the Falls",960,540,0.85,1.35,'cave','grotto_spring','sand_step',{seacave:[90,290,2,1]}],
  emptyhouse:["The Empty House",600,600,0.90,1.62,'house','backlane_spring','hardwood_step',{backlane:[300,455,0,1]}],      /* (in the Back Lane: 105-empty-house.js; no pests) */
};
const DUNG={}, DUNG_KEYS=Object.keys(DUNGEON_PLACES), dungOf=a=>DUNGEON_PLACES[a]&&DUNGEON_PLACES[a][5];
const inDungeon=()=>!G.indoors&&!!DUNGEON_PLACES[G.area];
/* what a dungeon remembers (saved) */
const dungS=d=>{ if(!G.dung) G.dung={}; return G.dung[d]||(G.dung[d]={}); };
/* what hangs on where she is now (or on area): its hooks, or an empty lot */
const dungH=area=>DUNG[area||G.area]||{}, dungCall=(k,...v)=>{ const f=!G.indoors&&!(withoutKait()&&wkOff(k))&&dungH()[k]; return typeof f==='function'?f(...v):f; };
for(const k of DUNG_KEYS){ const [name,w,h,s0,s1,d,back,step,arr]=DUNGEON_PLACES[k];
  PLACES[k]={name,cave:true,dungeon:d,ground:'#3a342e',path:'#6a5c4a',w,h,paths:[],trees:[],exits:[],people:[],arrive:Object.fromEntries(Object.entries(arr).map(([f,[x,y,dir,fixed]])=>[f,{x,y,dir,fixed:!!fixed}]))};
  PLACE_DEPTH[k]=[0,s0,h,s1]; PLACE_KAIT[k]=1; ZONE_PATHS.push(k); STEP_SOUND[k]=step; NO_FIREFLIES.push(k); ROAM_KEY[k]='dg_'+k; }
/* ---------- the ways ---------- */
const dungA=to=>(dungH().a||[]).includes(to), dungShut=to=>{ const h=dungH(); return !!h.open&&h.open(to)===false; };
/* a way that takes A, if she's at one (reach: how far round her feet it's looked for) */
function dungDoor(f=1){ const h=dungH(); if(G.indoors||!h.a||!AREA_ZONE[G.area]) return null; const d=areaZoneAt(G.area,G.player.x,G.player.y+9,Math.round(12*f)); return d&&h.a.includes(d)?{to:d}:null; }
nearPlaceExit=(was=>function(f=1){ const e=was(f); if(!e) return e; if(dungA(e.to)) return null;
  if(dungShut(e.to)){ if(exitArmed&&G.scene==='world'&&!story){ exitArmed=false; dungCall('shut',e.to); } return null; } return e; })(nearPlaceExit);
goTo=(was=>function(area){ dungCall('leave',area); return was(area); })(goTo);
/* (she's arrived: the first frame of a new place) */
let dungWas=null;
updatePlace=(was=>function(dt){ if(dungWas!==G.area){ const from=dungWas; dungWas=G.area; dungCall('enter',from); }
  if(!G.changing&&!G.cast&&dungCall('tick',dt)===true){ G.player.moving=false; updateFolk(dt); return; } return was(dt); })(updatePlace);
placeSolid=(was=>function(x,y,alone){ return was(x,y,alone)||dungCall('solid',x,y)===true; })(placeSolid);
/* ---------- A, and what it would do ---------- */
placeTarget=(was=>function(){ const t=dungCall('target'); if(t) return t; const d=dungDoor(); if(d) return HL_SHAPES[G.area]&&HL_SHAPES[G.area][d.to]?shapeT(G.area,d.to,{over:true}):null; return was(); })(placeTarget);
placeInteract=(was=>function(){ if(G.changing) return; if(dungCall('act')===true) return;
  const d=dungDoor(); if(d){ if(dungShut(d.to)) dungCall('shut',d.to); else goTo(d.to); return; } was(); })(placeInteract);
/* ---------- drawing (drawPlace calls these: 17-places.js) ---------- */
const dungEnts=cam=>dungCall('ents',cam)||[], dungUnder=cam=>dungCall('under',cam), dungOver=cam=>dungCall('over',cam), dungTop=cam=>dungCall('top',cam);
/* how dark it is there, whatever the hour: the night's own drawing (nightView, 27-lights.js) with that colour, cut away round its lights and round her */
let DARK_NOW=null;
tintAt=(was=>hour=>DARK_NOW?{rgb:DARK_NOW.rgb,a:DARK_NOW.a}:was(hour))(tintAt);
nightK=(was=>t=>DARK_NOW?Math.max(0.6,lightsK()):was(t))(nightK);
lightsHere=(was=>function(area){ const L=was(area), h=!G.indoors&&DUNG[area]; if(!h) return L;
  const own=typeof h.lights==='function'?h.lights():h.lights; if(own) L.push(...own);
  if(DARK_NOW&&DARK_NOW.r) L.push({x:G.player.x,y:G.player.y-(DARK_NOW.up||18)*placeKait(),r:DARK_NOW.r*placeKait(),col:DARK_NOW.col||'#ffe2b0',a:DARK_NOW.la||0.8,core:0,fl:1,soft:!!DARK_NOW.up});
  return L; })(lightsHere);
nightView=(was=>function(c,cam,area){ const D=dungCall('dark'); if(!D||!D.rgb){ was(c,cam,area); return; } DARK_NOW=D; try{ was(c,cam,area); } finally{ DARK_NOW=null; } })(nightView);
/* (a fight down there: no hour's tint over it) */
tintBand=(was=>function(c,y0,y1){ if(inDungeon()) return; was(c,y0,y1); })(tintBand);
/* its battle backdrop (backdropKey, 12-battle.js) */
const dungBack=()=>{ const h=!G.indoors&&dungH(); return h&&(h.back||DUNGEON_PLACES[G.area]&&DUNGEON_PLACES[G.area][6])||null; };
Object.assign(BACK_HORIZON,{well_spring:0.62,ship_spring:0.50,catacombs_spring:0.47,banquet_spring:0.44,roots_spring:0.60,nest_spring:0.62});
Object.assign(WIDE_BACK,{well_spring:{f:0.64},ship_spring:{f:0.55},catacombs_spring:{f:0.52},banquet_spring:{f:0.50},roots_spring:{f:0.62},nest_spring:{f:0.64}});
/* ---------- its pests (90-dungeon-pests.js): PESTS' `at` says which places each is in ---------- */
for(const k of DUNG_KEYS) Object.defineProperty(ROAM_MAX,k,{enumerable:true,configurable:true,get:()=>{ const n=dungH(k).max; return typeof n==='function'?n():n||0; }});
areaPool=(was=>function(y){ const h=dungH(); if(h.pool) return h.pool(); if(inDungeon()) return Object.keys(PESTS).filter(k=>PESTS[k].at&&PESTS[k].at.includes(G.area)&&!PESTS[k].boss); return was(y); })(areaPool);
/* ---------- home, and what's kept ---------- */
returnHome=(was=>function(){ if(!G.indoors&&dungCall('noHome')===true){ say("Not from down here."); sfxAt('cant_do_that'); return; } return was.apply(this,arguments); })(returnHome);
{ const s=saveObj; saveObj=function(){ const o=s(); o.dg=G.dung||{}; return o; }; }
{ const a=applySave; applySave=function(o){ const r=a.apply(this,arguments); G.dung=o&&o.dg||{}; dungWas=null; return r; }; }
/* ---------- under the Heartwood: how dark it is, and the daylight (or the moon) down the shaft by the hour (its veins' glow: PLACE_GLOW, 27-lights.js; what happens there: 94-roots.js) ---------- */
{ const D={rootfall:[[22,24,40],0.62,112],mossgarden:[[34,44,58],0.42,120],knots:[[22,24,38],0.62,112],handshall:[[24,28,38],0.66,116],otherside:[[20,24,38],0.6,124],nest:[[34,32,40],0.42,130]};
  for(const k in D){ const [rgb,a,r]=D[k], dark={rgb,a,r,la:0.6}; Object.assign(DUNG[k]||(DUNG[k]={}),{dark}); }
  DUNG.rootfall.lights=()=>{ const h=G.clock/60, d=clamp(h-5.5,0,1)*clamp(sunsetHour()+0.8-h,0,1), col=d>0.4?'#fff0cc':'#a8bce8', a=0.4+0.45*d; return [{x:301,y:26,r:104,col,a,core:0.5},{x:301,y:112,r:92,col,a:a*0.62,core:0.2},{x:301,y:214,r:84,col,a:a*0.5,core:0.1}]; }; }
/* ---------- the Fermata: always night aboard, by moonlight and her lanterns (LIGHTS, 27-lights.js), and the fog she sails in (its scenes: 92-fermata.js) ---------- */
{ const D={shipdeck:[[14,30,46],0.34,120],gundeck:[[14,28,38],0.4,116],galley:[[28,22,22],0.34,124],hold:[[12,24,34],0.5,112],quarterdeck:[[14,30,48],0.3,124]};
  for(const k in D){ const [rgb,a,r]=D[k]; Object.assign(DUNG[k]||(DUNG[k]={}),{dark:{rgb,a,r,la:0.55}}); }
  for(const k of ['shipdeck','quarterdeck']) DUNG[k].top=cam=>shipFog(cam); }
/* the fog over her two open decks: one soft tile (FOG.pic, made once), laid on twice at two sizes, drifting past each other, still over the ground as she
   walks. It lifts over FOG.lift ms once the Captain's gone (SHIP.fogT, then dungS('ship').captain). a: how thick (thinner with Special Effects > Floating motes turned down) */
const FOG={pic:null, w:256, h:128, a:0.62, lift:9000, layers:[[600,300,6.5,1.6,0.6],[960,480,-3.4,2.3,0.55]]};      /* (each layer: how big a tile is, world px; its drift, px a second, and slow rise and fall; its strength) */
const fogK=()=>{ if(!dungS('ship').captain) return 1; const t=typeof SHIP!=='undefined'&&SHIP.fogT; return t&&G.t>=t?clamp(1-(G.t-t)/FOG.lift,0,1):0; };
function fogPic(){ if(FOG.pic) return FOG.pic; const c=FOG.pic=document.createElement('canvas'); c.width=FOG.w; c.height=FOG.h; const g=c.getContext('2d'); let s=11; const R=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<34;i++){ const x=R()*FOG.w, y=R()*FOG.h, r=26+R()*46, q=0.24+R()*0.2, a=0.10+R()*0.16; for(const dx of [-FOG.w,0,FOG.w]) for(const dy of [-FOG.h,0,FOG.h]){ if(x+dx+r<0||x+dx-r>FOG.w||y+dy+r*q<0||y+dy-r*q>FOG.h) continue;
      g.save(); g.translate(x+dx,y+dy); g.scale(1,q); const G2=g.createRadialGradient(0,0,0,0,0,r); G2.addColorStop(0,'rgba(186,208,216,'+a+')'); G2.addColorStop(0.5,'rgba(182,205,214,'+a*0.55+')'); G2.addColorStop(1,'rgba(180,204,214,0)'); g.fillStyle=G2; g.beginPath(); g.arc(0,0,r,0,TAU); g.fill(); g.restore(); } }
  return c; }
function shipFog(cam){ const k=fogK()*clamp(0.5+(GFX.motes||0)*0.1,0.5,1); if(k<=0.01) return; const im=fogPic(), t=G.t/1000, vw=SCR_W/ZV, vh=VIEW_H/ZV; b.save(); b.imageSmoothingEnabled=true;
  FOG.layers.forEach(([w,h,v,up,a],i)=>{ b.globalAlpha=Math.min(1,k*FOG.a*a*1.6); let x0=((t*v-cam.x)%w+w)%w-w, y0=((up*4*Math.sin(t/11+i*2)-cam.y+i*90)%h+h)%h-h; for(let y=y0;y<vh;y+=h) for(let x=x0;x<vw;x+=w) b.drawImage(im,x,y,w,h); });
  b.restore(); }
/* put her in one of their places, from the console: dungTest('crawl') or dungTest('crawl',x,y) */
function dungTest(k,x,y){ const P=PLACES[k]; if(!P) return DUNG_KEYS.join(' '); const a=Object.values(P.arrive)[0]; G.indoors=false; G.area=k; placeImg(k); placeExtras(k); dungWas=null; exitArmed=false;
  G.player.x=x===undefined?a.x:x; G.player.y=y===undefined?a.y:y; G.player.dir=a.dir||4; G.scene='world'; return P.name; }
