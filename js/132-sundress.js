/* ================================================================
   KAITLYN'S SUNFLOWER SUNDRESS (Dec 29, 2026; the user's pick: violet, all over sunflowers)
   The look that comes with the Sunflower Sundress (EQUIP.sundress: Lil sells it, +3 Defense, +4 Agility, 10% more EXP for the party), as her
   Nightbloom clothes come with theirs. The gear and the look are apart: G.style.wear.outfit is 'sundress' while she's in it.
   On the maps, in the menus and talking it's one of the outfits of 77-sunday-dress.js (DC, DC_ROWS, DC_ART.sundress), but unlike the Sunday
   Dress and the Winter Coat she fights in it too, so the rest is here: her battle rows (sdBatlRow: BATLS), her second portrait for a fight,
   knocked out, how her kicks go (SD_KICK_HIT, and HOP.sd, KICK_WAY.sd in 81-impact.js), and its dyes: one part, 'sundress' (the violet
   cloth), sold by Ruby once she has the dress; the sunflowers stay as they're drawn.
   Pictures: tools/build_sundress.py, js/data/sundress.js (SD_ART). ownFight() (00-core.js): she's in an outfit with fight rows of its own.
   To try it: ?alltest, then dcWear('sundress') in the console; dcWear(null) takes it off.
   ================================================================ */
const sdWorn=()=>dcWorn()==='sundress';
const sdOn=()=>sdWorn()&&!G.suit&&!openingOn()&&!endingOn();
/* ---------- its pictures (dcBase, wrapped: the fight's three as well) ---------- */
const SD_FILES=typeof SD_ART==='undefined'?{}:{batlsundress:SD_ART.battle&&'assets/sprites/battle_sundress.png',kosundress:SD_ART.ko&&'assets/sprites/ko_kaitlyn_sundress.png',ptsundressbattle:SD_ART.faces&&SD_ART.faces.ptsundressbattle&&'assets/sprites/'+SD_ART.faces.ptsundressbattle};
const SD_USE=['skin','freckles','hair','eyes','lips','blush','sundress'];
['sundress','sundressrun','ptsundress'].concat(Object.keys(SD_FILES)).forEach(k=>{ STYLE_ONLY[k]=SD_USE; });
nbBase=(was=>function(k){ const f=SD_FILES[k]; return f?DC_IMG[k]||(DC_IMG[k]=fetchImg(f)):was(k); })(nbBase);
const sdOk=k=>{ const im=nbBase(k); return !!im&&im.complete&&im.naturalWidth>0; };
/* ---------- its dye: the cloth, keeping its folds ---------- */
if(typeof SD_ART!=='undefined'&&!DOLL_PARTS.includes('sundress')) DOLL_PARTS.push('sundress');
const sdCol=sel=>{ const o=styleOptOf('sundress',sel); return o&&o.v||null; };
nbStylePaint=(was=>async function(k,T){ await was(k,T); if(STYLE_ONLY[k]!==SD_USE) return; const c=sdCol(T.sel); if(c) await T.tint('sundress',c,nbContrast(c)+0.15,0.15); })(nbStylePaint);
nbDollPaint=(was=>function(which,T){ was(which,T); if(which!=='sundress') return; const c=sdCol(T.sel); if(c) T.tint('sundress',c,nbContrast(c)+0.15,0.15); })(nbDollPaint);
/* ---------- in a fight ---------- */
const SD_FLUTE_LOOP=[16,27], SD_VICTORY_HOLD=24;
const SD_KICK_HIT={kick:0.47,karate:0.5,moon:0.43,low:0.47,hurricane:0.4,kick2:0.41};       /* (where each lands, as BIKINI_KICK_HIT) */
const sdBatl=()=>sdWorn()&&!G.suit&&!!(SD_FILES.batlsundress)&&sdOk('batlsundress');
function sdBatlRow(name){ if(!sdBatl()) return null; const M=SD_ART.battle, R=M.rows.find(r=>r.name===name);
  return R?{R,img:kaitImg(nbBase('batlsundress'),'batlsundress'),bikini:false,nb:true,hd:M.hd||1,loop:SD_FLUTE_LOOP}:null; }
nbBatlRow=(was=>function(name){ return sdBatlRow(name)||was(name); })(nbBatlRow);
/* knocked out */
const SD_KO_SHEET=74; if(typeof OWN_SHEET!=='undefined') OWN_SHEET[SD_KO_SHEET]=()=>styledImg('kosundress',nbBase('kosundress'));
koOf=(was=>function(id){ return id==='kaitlyn'&&sdBatl()?SD_ART.ko&&sdOk('kosundress')?SD_ART.ko:null:was(id); })(koOf);
/* her face: the one portrait, and her fighting one for what's fierce, in a fight or out of it */
nbFaceFor=(was=>function(id){ if(!sdOn()||id!=='kaitlyn'&&!/^kaitlyn-/.test(id)||id==='kaitlyn-bikini-battle') return was(id);
  const k=/battle|determined|furious|angry|shout|incantation/.test(id)?'ptsundressbattle':'ptsundress'; return sdOk(k)?styledImg(k,nbBase(k)):null; })(nbFaceFor);
/* ---------- what they say of it, of an evening at Bayside Park (108-park-dates.js) ---------- */
const SDW={
  "Cap'n":"Sunflowers. Every fish in this bay's gonna think it's noon.",
  Doc:[['C',"Sunflowers. They turn to face the light, you know.",'doc-bashful'],['C',"...I seem to be doing it, too.",'doc-anxious']],
  Bella:"*sniffs every sunflower on your skirt. None of them are real. She forgives you.*",
  Ginger:"I counted the sunflowers. ...Sorry. I count things.",
  Gerald:"Prettiest sunflowers I've seen all year. And I GREW some.",
  Phil:"Sunflowers. So I'll be staring at the board tonight, and losing anyway.",
  Lil:"That's MY sundress! I sold you that! It never looked like THAT on the hanger.",
  Scooter:"Whole field of sunflowers, and me without a song about one. Gimme a minute.",
  Ruby:"Violet and GOLD! Nobody's brave enough, darling. Nobody but you.",
  Chason:"Look at you, sis! You're a whole Saturday.",
  "Sister Colette":"Sunflowers. ...They look at it all day. On purpose.",
  Dracula:"Sunflowers. ...I have not stood so near the sun in a very long time. It is kinder than I remember.",
  Panama:"Sunflowers. A pineapple is only a sunflower with ambition."
};
if(typeof DATEW!=='undefined') for(const n in SDW) if(DATEW[n]&&DATEW[n].wear) DATEW[n].wear.sundress=SDW[n];
