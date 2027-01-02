/* ================================================================
   HER KICK AND HER KNEELING IN EVERY OUTFIT (Jan 1, 2027; the user's: "in any outfit", "in all directions")
   Till now only her everyday clothes and the Winter Coat had a kick of their own on the maps, all eight ways: in the sundress, Nightbloom and her bikini it was
   the fight's, to the left or right and another size; and she only knelt to stroke Dizzy in her everyday clothes. Now each has its own pictures:
   OUTFIT_KICK (sundress, nb, bikini: a row each way, hit: the frame her foot lands on) and OUTFIT_KNEEL (those, the Sunday dress and the coat: one row of 25,
   as KAIT_MOVES' kneel), js/data/outfit_moves.js, from tools/build_outfit_moves.py. Their style sets are 'mapkick<o>' and 'kneel<o>', dyed as the
   rest of that outfit is. What starts them: kickLook ('of') in 141-map-kick.js, kaitAct('kneel') in 66-kait-moves.js. Without them it's as it was.
   ================================================================ */
/* the outfit she's drawn in just now, by these sheets' names, or null for her everyday clothes */
const omOf=()=>typeof suited==='function'&&suited()?'bikini':typeof dcOn==='function'&&dcOn()||(typeof nbOn==='function'&&nbOn()?'nb':null);
const OM_IMG={}, omMeta=(k,o)=>(k==='kick'?typeof OUTFIT_KICK!=='undefined'&&OUTFIT_KICK:typeof OUTFIT_KNEEL!=='undefined'&&OUTFIT_KNEEL||{})[o]||null;
const omKey=(k,o)=>(k==='kick'?'mapkick':'kneel')+o;
['kick','kneel'].forEach(k=>['sundress','nb','bikini','sunday','coat'].forEach(o=>{ const M=omMeta(k,o), key=omKey(k,o); if(!M) return; OM_IMG[key]={M,im:null};
  STYLE_ONLY[key]=o==='bikini'?SUIT_PARTS:o==='nb'?NB_USE:o==='sundress'?SD_USE:['skin','freckles','hair','eyes','lips','blush'];
  if(o==='nb'){ NB_KEYS.push(key); if(typeof NB_SETS!=='undefined'&&STYLE_SETS[key]) NB_SETS[key]=STYLE_SETS[key]; } }));
nbBase=(was=>function(k){ const q=OM_IMG[k]; return q?q.im||(q.im=fetchImg(q.M.img)):was(k); })(nbBase);
/* its picture, painted, or null till it's ready (asked for meanwhile) */
function omImg(k,o){ const M=omMeta(k,o); if(!M) return null; const key=omKey(k,o), im=nbBase(key); if(!im||!im.complete||!im.naturalWidth) return null; if(!styleMade(key)){ styleReady([key]); return null; } return kaitImg(im,key); }
/* how big her standing frame that way is drawn (kaitLevel), so nothing jumps as she kicks or kneels */
const omLevel=(o,d)=>o==='nb'?kaitLevel('nb',NB_ROW['idle_'+NB_META.dirs[d]]):o==='bikini'?undefined:kaitLevel(o,DC_ROW[o+'_idle_'+DC_ART[o].map.dirs[d]]);
/* her hand, stroking, isn't in quite the same place in every outfit, and a skirt spreads over Dizzy's face: how much further right and down she's to stand than
   in her everyday clothes for her hand to come down on Dizzy's head (dizzyPetSpot, 50-dizzy.js), sheet px, measured off the sheets */
const OM_HAND={sundress:[-14,-20],nb:[-16,-4],sunday:[-9,5],bikini:[-9,5],coat:[-15,-3]}, omHand=()=>{ const o=omOf(); return o&&omMeta('kneel',o)&&OM_HAND[o]||[0,0]; };
/* fetched and painted ahead while she's in it: both with her outfit's own sets */
const omKeys=o=>['kick','kneel'].filter(k=>omMeta(k,o)).map(k=>omKey(k,o));
dcSets=(was=>()=>{ const o=dcWorn(); return was().concat(o?omKeys(o):[]).filter((k,i,L)=>L.indexOf(k)===i); })(dcSets);
SUIT_SETS.in.push(...omKeys('bikini'));
