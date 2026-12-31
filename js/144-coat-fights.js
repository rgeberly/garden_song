/* ================================================================
   KAITLYN FIGHTING IN HER WINTER COAT (Dec 31, 2026; the user's: "let kaitlyn fight in her winter coat")
   Until now a fight put her back in her everyday clothes. The coat (78-winter-coat.js, 77-sunday-dress.js) has fight rows of its own now, as her
   sundress does (132-sundress.js): every move, its fighting face, knocked out and asleep, and an eight-way kick for the maps (141-map-kick.js).
   Pictures: tools/build_coat_battle.py (js/data/coat_battle.js: CB_ART; its kick for the maps, MAPKICK_COAT). Sets: batlcoat, kocoat,
   ptcoatbattle, mapkickcoat; the coat keeps its own colours, only her hair, eyes and skin take a dye.
   Her looks in a fight are told apart by fightFit() (00-core.js): 'nb', 'sd', 'cb' (this one) or null. How her kicks go: CB_KICK_HIT here, and
   HOP.cb, KICK_WAY.cb in 81-impact.js (Harvest Moon: a kick straight up that goes on over into a backflip; the row 'hop' is how she jumps in); her throw THROW.cb in 124-team-moves.js.
   To try it: ?alltest, then dcWear('coat').
   ================================================================ */
const cbWorn=()=>dcWorn()==='coat';
const cbOn=()=>cbWorn()&&!G.suit&&!openingOn()&&!endingOn();
const CB_FILES=typeof CB_ART==='undefined'?{}:{batlcoat:CB_ART.battle&&'assets/sprites/battle_coat.png',kocoat:CB_ART.ko&&'assets/sprites/ko_kaitlyn_coat.png',ptcoatbattle:CB_ART.face&&'assets/sprites/'+CB_ART.face};
const MAPKICK_COAT=typeof CB_ART!=='undefined'&&CB_ART.kick||null; if(MAPKICK_COAT) CB_FILES.mapkickcoat=MAPKICK_COAT.img;
Object.keys(CB_FILES).forEach(k=>{ STYLE_ONLY[k]=['skin','freckles','hair','eyes','lips','blush']; });
nbBase=(was=>function(k){ const f=CB_FILES[k]; return f?DC_IMG[k]||(DC_IMG[k]=fetchImg(f)):was(k); })(nbBase);
const cbOk=k=>{ const im=nbBase(k); return !!im&&im.complete&&im.naturalWidth>0; };
/* ---------- in a fight ---------- */
const CB_FLUTE_LOOP=[16,27], CB_VICTORY_HOLD=24;
const CB_KICK_HIT={kick:0.47,karate:0.43,moon:0.33,low:0.47,hurricane:0.6,kick2:0.41};
const cbBatl=()=>cbWorn()&&!G.suit&&!!CB_FILES.batlcoat&&cbOk('batlcoat');
nbBatlRow=(was=>function(name){ if(cbBatl()){ const M=CB_ART.battle, R=M.rows.find(r=>r.name===name); if(R) return {R,img:kaitImg(nbBase('batlcoat'),'batlcoat'),bikini:false,nb:true,hd:M.hd||1,loop:CB_FLUTE_LOOP}; } return was(name); })(nbBatlRow);
/* knocked out */
const CB_KO_SHEET=75; if(typeof OWN_SHEET!=='undefined') OWN_SHEET[CB_KO_SHEET]=()=>styledImg('kocoat',nbBase('kocoat')); if(typeof CB_ART!=='undefined'&&CB_ART.ko) CB_ART.ko.r[4]=CB_KO_SHEET;
koOf=(was=>function(id){ return id==='kaitlyn'&&cbBatl()?CB_ART.ko&&cbOk('kocoat')?CB_ART.ko:null:was(id); })(koOf);
/* her face: the one portrait, and her fighting one for what's fierce, in a fight or out of it */
nbFaceFor=(was=>function(id){ if(!cbOn()||id!=='kaitlyn'&&!/^kaitlyn-/.test(id)||id==='kaitlyn-bikini-battle') return was(id);
  const k=/battle|determined|furious|angry|shout|incantation/.test(id)?'ptcoatbattle':'ptcoat'; return cbOk(k)?styledImg(k,nbBase(k)):was(id); })(nbFaceFor);
