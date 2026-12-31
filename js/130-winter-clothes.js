/* ================================================================
   THE VILLAGERS' WINTER CLOTHES (Dec 29, 2026; the user approved each design)
   Out of doors in winter everyone who has them wears them: standing and walking, all eight ways, from sheets of their own
   (tools/build_people.py's WINTER: '<id>w' in FOLK_ART; Bella's sweater, tools/build_bella_walk.py --winter: BELLA_WINTER).
   Indoors, down in the dungeons and for an evening at the park (which ends in a painting of it) they're in their usual ones.
   Nothing else knows about it: a person's drawn by the same functions, their art swapped for as long as each runs.
   Their little jobs out of doors (LIFE_ACTS) are drawn in their usual clothes, so in winter they just stand about, but for those with
   a winter sheet of it (FOLK_ACTS['<id>w']); and Sister Colette leaves her parasol at home: she has a hood.
   ================================================================ */
const winterIn=key=>typeof season==='function'&&G&&season()==='winter'&&!!PLACES[key]&&!PLACES[key].room&&!(typeof DUNGEON_PLACES!=='undefined'&&DUNGEON_PLACES[key])&&!openingOn()&&!endingOn();
const winterArt=(p,key=G.area)=>{ const w=p&&p.art&&!p.umbrella&&winterIn(key)&&p.art+'w'; return w&&typeof FOLK_ART!=='undefined'&&FOLK_ART[w]&&!(typeof DATE!=='undefined'&&DATE.on&&DATE.on===p.name)?w:null; };
const inWinter=(p,go)=>{ const w=winterArt(p), a=p.art; if(!w) return go(); p.art=w; try{ return go(); } finally{ p.art=a; } };
folkFrame=(was=>function(p){ return inWinter(p,()=>was(p)); })(folkFrame);
folkShadow=(was=>function(c,p,...a){ return inWinter(p,()=>was(c,p,...a)); })(folkShadow);
drawFolk=(was=>function(c,p,...a){ return inWinter(p,()=>was(c,p,...a)); })(drawFolk);
/* (their winter sheet is the one to wait for as she sets off there) */
folkReady=(was=>function(key){ if(!winterIn(key)) return was(key); if(typeof BELLA_WINTER!=='undefined') bellaDress(true); return FOLK_PEOPLE.map(F=>{ const s=folkSeg(F); if(!s||s.place!==key) return true; portraitImg(F.name.toLowerCase()); const w=winterArt(F.obj,key); if(w&&FOLK_ACTS[w]) folkActs(w); if(!w) folkActs(F.art); return !!folkSheet(w||F.art); }).every(Boolean); })(folkReady);
folkHere=(was=>function(key){ const L=was.apply(this,arguments); if(winterIn(key)) for(const o of L) if(o.art==='colette'&&FOLK_ART.colettew) o.umbrella=false; return L; })(folkHere);
/* (their jobs: only what there's a winter picture of) */
lifeAct=(was=>function(F){ const w=winterArt(F.obj); if(!w) return was(F); const k=F.name+'@'+G.area, L=LIFE_ACTS[k], A=FOLK_ACTS[w]; if(!L||!A) return; const M=L.filter(a=>Object.keys(A.rows).some(r=>r.startsWith(a.act+'_'))); if(!M.length||!folkActs(w)) return; LIFE_ACTS[k]=M; try{ was(F); } finally{ LIFE_ACTS[k]=L; } })(lifeAct);
/* Bella: her map sheet is one or the other (BELLA_MAP's own things swapped over) */
const BELLA_CLOSET={on:false,usual:null,img:{}};
function bellaDress(on){ const C=BELLA_CLOSET; if(typeof BELLA_WINTER==='undefined'||C.on===on) return; if(!C.usual) C.usual={img:BELLA_MAP.img,h:BELLA_MAP.h,rows:BELLA_MAP.rows}; C.img[C.on?'w':'u']=IMG_BELLA_MAP; C.on=on; Object.assign(BELLA_MAP,on?BELLA_WINTER:C.usual); IMG_BELLA_MAP=C.img[on?'w':'u']||null; }
const bellaWinter=()=>winterIn(G.area)&&!(typeof DATE!=='undefined'&&DATE.on==='Bella');
bellaFrame=(was=>function(p){ const w=bellaWinter(); bellaDress(w); if(!w||!p.pose) return was(p); const q=p.pose; p.pose=null; try{ return was(p); } finally{ p.pose=q; } })(bellaFrame);      /* (waiting at the Tipsy Toad's door she'd be drawn in the pest's own pictures, with no sweater: in winter she just stands there) */
