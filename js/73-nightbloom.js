/* ================================================================
   KAITLYN'S NIGHTBLOOM OUTFIT (Dec 22, 2026; the user's pick, draft I: a black cheongsam with nightshade flowers, a purple sash,
   fingerless gloves, thigh-high stockings, ankle boots, her hair up in a bun with a nightshade clip)
   A Wardrobe outfit like Everyday and Bikini (35-boutique.js): hers once she has the Nightbloom (EQUIP.nightbloom, Sister
   Colette's gift in Big Bro's Backyard: 67-backyard.js), which brings its own clothes into her wardrobe (NB_ROWS' first options,
   from:'nightbloom'). The gear and the look are apart, as her Red Flannel's are: she can fight in the cheongsam dressed in her flannel,
   or wear the look with other gear on. Worn: G.style.wear.outfit==='nightbloom' (saved with her look, key sy); her bikini goes over it
   while she swims (G.suit) and she's back in it after.
   Its pictures (tools/build_nightbloom.py, js/data/nightbloom.js) have five parts in flat key colours, never shown: the game always
   paints them (36-style.js's styleBuild calls nbStylePaint; the doll, nbDollPaint), in NB_ROWS' colours: the dress (drawn yellow
   since Dec 22, painted black silk unless dyed: as black cloth it couldn't be told from her line), the sash and trim, gloves,
   stockings and boots; its flowers are as drawn unless dyed. Her sets: nb (standing and walking: NB_META, a walk row
   steps steps long), nbrun, batlnb (her battle rows: nbBatlRow, from 00-core.js's batlRow), konb (knocked out), ptnb (her portrait:
   every face of hers in the talk box, the menu and cut-ins while she wears it, as there's one picture: nbFaceFor).
   Her kick on the map and her kneeling are 149-outfit-moves.js's. Not in it: planting and the other story moves, and changing by the
   pool, where she just stands till she's in her bikini (drawSwimChange).
   ================================================================ */
const NB_OUTFIT='nightbloom';
const nbHas=()=>typeof NB_META!=='undefined'&&typeof NB_SETS!=='undefined';
const nbWorn=()=>nbHas()&&!!(G&&G.style&&G.style.wear&&G.style.wear.outfit===NB_OUTFIT);
const nbOn=()=>nbWorn()&&!G.suit&&!(typeof openingOn==='function'&&openingOn());
/* hers to wear: she has the cheongsam, or already has its dress in her wardrobe */
const nbOwned=()=>nbHas()&&!!(G&&(G.gear&&G.gear.nightbloom||G.goods&&G.goods.wd_nbdress_black>0));
/* ---- its clothes: Wardrobe rows like the others (WARDROBE_ROWS), each a part of her pictures; def: the colour a key part is painted
   when its option's v is null (so her own look counts as "nothing dyed": styleOn) ---- */
const NB_ROWS=[
  {k:'nbdress',name:"Dress",outfit:NB_OUTFIT,part:'dress',def:[26,24,30],base:'nightbloom cheongsam',opts:[
    {id:'black',name:"Nightbloom",v:null,from:'nightbloom',pic:'nightbloom cheongsam',flavor:"Black silk, slit for kicking, and older than it looks."},
    {id:'midnight',name:"Midnight Cheongsam",v:[34,44,96],price:900,pic:'nightbloom cheongsam',flavor:"The same silk, dyed the blue of two in the morning."},
    {id:'crimson',name:"Crimson Cheongsam",v:[160,32,44],price:900,pic:'nightbloom cheongsam',flavor:"Red silk. Lucky, and hard to look away from."},
    {id:'jade',name:"Jade Cheongsam",v:[30,112,92],price:900,pic:'nightbloom cheongsam',flavor:"Deep green silk, cool as a stone from the creek."},
    {id:'plum',name:"Plum Cheongsam",v:[92,38,96],price:900,pic:'nightbloom cheongsam',flavor:"Plum silk, dark as the fruit."},
    {id:'ice',name:"Ice Blue Cheongsam",v:[196,220,236],price:900,pic:'nightbloom cheongsam',flavor:"Pale blue silk, like frost on a window."},
    {id:'ivory',name:"Ivory Cheongsam",v:[232,226,210],price:900,pic:'nightbloom cheongsam',flavor:"Ivory silk. Brave, in a fight."}]},
  {k:'nbsash',name:"Sash & trim",outfit:NB_OUTFIT,part:'sash',def:[92,56,150],base:'velvet ribbon',opts:[
    {id:'purple',name:"Nightshade Sash",v:null,from:'nightbloom',tint:[92,56,150],flavor:"A purple sash, and piping to match."},
    {id:'gold',name:"Gold Sash",v:[214,170,56],price:300,flavor:"A gold sash and gold piping. Very grand."},
    {id:'crimson',name:"Crimson Sash",v:[176,36,46],price:300,flavor:"A red sash, tied tight."},
    {id:'silver',name:"Silver Sash",v:[184,190,202],price:300,flavor:"A silver sash, pale as moonlight on water."},
    {id:'jade',name:"Jade Sash",v:[46,150,118],price:300,flavor:"A green sash and green piping."},
    {id:'black',name:"Black Sash",v:[40,38,46],price:300,flavor:"A black sash. Black on black on black."}]},
  {k:'nbflower',name:"Flowers",outfit:NB_OUTFIT,part:'flower',def:null,base:'wood violet',opts:[
    {id:'nightshade',name:"Nightshade Blooms",v:null,from:'nightbloom',flavor:"Purple nightshade, embroidered, and one for her hair. Pretty. Don't eat it."},
    {id:'moonflower',name:"Moonflower Blooms",v:[240,238,226],price:250,flavor:"White moonflowers, the kind that open after dark."},
    {id:'poppy',name:"Poppy Blooms",v:[212,48,40],price:250,flavor:"Red poppies, bright against the silk."},
    {id:'glory',name:"Morning Glory Blooms",v:[70,120,220],price:250,flavor:"Blue morning glories. They're up before she is."},
    {id:'marigold',name:"Marigold Blooms",v:[236,160,36],price:250,flavor:"Marigolds, gold as a garden border."},
    {id:'blush',name:"Camellia Blooms",v:[240,140,170],price:250,flavor:"Pink camellias. Alabama's own."}]},
  {k:'nbgloves',name:"Gloves",outfit:NB_OUTFIT,part:'gloves',def:[38,36,42],base:'genji gloves',opts:[
    {id:'black',name:"Black Gloves",v:null,from:'nightbloom',tint:[38,36,42],flavor:"Fingerless gloves. Good for a fist, and for a flute."},
    {id:'white',name:"White Gloves",v:[236,234,228],price:200,flavor:"White fingerless gloves."},
    {id:'purple',name:"Purple Gloves",v:[96,60,150],price:200,flavor:"Purple fingerless gloves, to go with the nightshade."},
    {id:'crimson',name:"Crimson Gloves",v:[170,34,44],price:200,flavor:"Red fingerless gloves."},
    {id:'leather',name:"Leather Gloves",v:[122,78,46],price:200,flavor:"Brown leather, worn soft."}]},
  {k:'nbstock',name:"Stockings",outfit:NB_OUTFIT,part:'stockings',def:[36,34,40],base:'white tights',opts:[
    {id:'black',name:"Black Stockings",v:null,from:'nightbloom',tint:[36,34,40],flavor:"Black thigh-highs."},
    {id:'white',name:"White Stockings",v:[238,236,230],price:250,flavor:"White thigh-highs."},
    {id:'grey',name:"Grey Stockings",v:[124,124,132],price:250,flavor:"Heather grey thigh-highs."},
    {id:'purple',name:"Purple Stockings",v:[84,54,132],price:250,flavor:"Purple thigh-highs."},
    {id:'crimson',name:"Crimson Stockings",v:[150,30,42],price:250,flavor:"Red thigh-highs."}]},
  {k:'nbboots',name:"Boots",outfit:NB_OUTFIT,part:'nbboots',def:[42,40,46],base:'brown boots',opts:[
    {id:'black',name:"Black Ankle Boots",v:null,from:'nightbloom',tint:[42,40,46],flavor:"Black ankle boots, light on their feet."},
    {id:'purple',name:"Purple Ankle Boots",v:[78,48,124],price:450,flavor:"Purple ankle boots."},
    {id:'white',name:"White Ankle Boots",v:[232,230,224],price:450,flavor:"White ankle boots. Brave, in a garden."},
    {id:'crimson',name:"Crimson Ankle Boots",v:[150,30,40],price:450,flavor:"Red ankle boots."},
    {id:'brown',name:"Brown Ankle Boots",v:[112,72,44],price:450,flavor:"Brown ankle boots, like her old ones' little sisters."}]}];
/* the parts its sets have (36-style.js's STYLE_ONLY: no flannel or skirt in them to dye) */
const NB_USE=['skin','freckles','hair','eyes','lips','blush'].concat(NB_ROWS.map(r=>r.part));
const NB_KEYS=['nb','nbrun','batlnb','konb','ptnb','ptnbbattle','nbpose'];
if(typeof NB_PARTS!=='undefined'){
  NB_PARTS.forEach(p=>{ if(!DOLL_PARTS.includes(p)) DOLL_PARTS.push(p); });
  NB_ROWS.forEach(r=>{ WARDROBE_ROWS.push(r); STYLE_ROWS.push(r);
    r.opts.forEach(o=>{ const c=o.v||o.tint||r.def;                 /* (their Wardrobe items, as 35-boutique.js makes the others') */
      GOODS[wardKey(r,o)]={name:o.name,value:0,kind:'wardrobe',col:c?'rgb('+c.join(',')+')':'#2a2830',flavor:o.flavor,pic:o.pic||r.base,tint:o.pic&&!(o.v&&o.pic==='nightbloom cheongsam')?null:(o.v||o.tint||null),ward:{row:r.k,id:o.id}}; }); });
  NB_KEYS.forEach(k=>{ STYLE_ONLY[k]=NB_USE; });
}
const nbSet=k=>NB_KEYS.includes(k)&&nbHas()&&!!NB_SETS[k];
/* her sets while she wears it (what a saved game and her changing wait for) */
const nbSets=()=>nbHas()?NB_KEYS.filter(k=>NB_SETS[k]&&(k!=='nbpose'||typeof G!=='undefined'&&!!(G.changing||G.poolSeq))):[];       /* (her pose after changing is only fetched as she changes) */
/* ---- its pictures, fetched when first wanted ---- */
const NB_IMG={};
const NB_FILE=()=>({nbpose:typeof NB_POSE!=='undefined'&&NB_POSE.img,nb:NB_META.img,nbrun:NB_RUN_META.img,batlnb:'assets/sprites/battle_nb.png',konb:'assets/sprites/ko_kaitlyn_nb.png',
  ptnb:typeof NB_FACES!=='undefined'&&NB_FACES.ptnb&&'assets/sprites/'+NB_FACES.ptnb,ptnbbattle:typeof NB_FACES!=='undefined'&&NB_FACES.ptnbbattle&&'assets/sprites/'+NB_FACES.ptnbbattle});
function nbBase(k){
  if(!NB_KEYS.includes(k)||!nbHas()) return null;
  if(!NB_IMG[k]){ const f=NB_FILE()[k]; if(!f) return null; NB_IMG[k]=fetchImg(f); }
  return NB_IMG[k];
}
const nbOk=k=>{ const im=nbBase(k); return !!im&&im.complete&&im.naturalWidth>0&&styleMade(k); };
/* ---- painting it: each row's part in the colour worn (sel: a wear), or its own; tint(part,rgb,contrast,keep) is the caller's ---- */
const nbCol=(r,sel)=>{ const o=styleOptOf(r.k,sel); return o&&o.v||r.def; };
const nbContrast=rgb=>0.45+0.5*(0.299*rgb[0]+0.587*rgb[1]+0.114*rgb[2])/255;      /* (a dark dye keeps less of the key's shading: black stays black) */
async function nbStylePaint(k,T){
  if(!nbSet(k)) return;
  for(const r of NB_ROWS){ const c=nbCol(r,T.sel); if(c) await T.tint(r.part,c,nbContrast(c),0.12); }
}
function nbDollPaint(which,T){
  if(which!=='nb') return;
  NB_ROWS.forEach(r=>{ const c=nbCol(r,T.sel); if(c) T.tint(r.part,c,nbContrast(c),0.12); });
}
/* ---- on the map: standing, walking (a row's steps: how many steps its frames hold) and running ---- */
const NB_ROW={}; if(nbHas()) NB_META.rows.forEach((r,i)=>{ NB_ROW[r.anim+'_'+r.dir]=i; });
const NB_IDLE_MS=83;
function nbFrame(dir,frameT,moving){
  if(!nbOn()||!nbOk('nb')) return null;
  if(moving&&G.player.running&&nbOk('nbrun')){ const R=NB_RUN_META, row=dir&7, n=R.rows[row].n, i=Math.floor(frameT/(RUN_CYCLE/n))%n;
    return {img:kaitImg(nbBase('nbrun'),'nbrun'),sx:i*R.cw,sy:row*R.ch,cw:R.cw,ch:R.ch,foot:R.foot,flip:false,lv:kaitLevel('nbrun',row)}; }
  const M=NB_META, row=NB_ROW[(moving?'walk':'idle')+'_'+M.dirs[dir&7]], r=M.rows[row], n=r.n;
  const i=Math.floor(frameT/(moving?WALK_CYCLE*(r.steps||2)/2/n:NB_IDLE_MS))%n;
  return {img:kaitImg(nbBase('nb'),'nb'),sx:i*M.cw,sy:row*M.ch,cw:M.cw,ch:M.ch,foot:M.foot,flip:false,lv:kaitLevel('nb',row)};
}
/* ---- in a fight: her rows (stance, flute, victory, kick, karate, moon, low, hurricane), once painted ---- */
const nbBatl=()=>nbWorn()&&!G.suit&&typeof NB_BATL_META!=='undefined'&&nbOk('batlnb');
const NB_FLUTE_LOOP=[14,25];            /* (her flute row: out it comes, then these frames go round) */
const NB_KICK_HIT={kick:0.47,karate:0.55,moon:0.5,low:0.47,hurricane:0.36,kick2:0.46};      /* (where each lands, as BIKINI_KICK_HIT: her leg out on frame 9 of 20, 11 of 21 after Karate Kick's spin, 8 of 18) */
const NB_VICTORY_HOLD=14;
/* her kicks in it are quick and hard (the user, Dec 22: they felt slow for the best outfit in the game): each lasts NB_KICK_MS (alone;
   NB_CHAIN_MS for the two of the Genji Gloves), she coils, then snaps through the last frames to the blow (NB_SNAP: more is snappier),
   stays on it NB_HOLD of the move, and is back in no time; she dashes NB_DASH px in to land it, with a shade of herself behind her
   (nbKickDraw), and the blow stops everything longer and shakes harder (NB_JOLT: ms stopped, how hard, for how long) */
const NB_KICK_MS={kick:640,karate:960,moon:1060,low:660,hurricane:1240,kick2:740}, NB_CHAIN_MS={kick:860,kick2:940};
const NB_SNAP={kick:1.7,karate:1.35,moon:1.4,low:1.7,kick2:1.7}, NB_HOLD=0.13, NB_DASH={kick:34,karate:40,low:30,kick2:34,moon:16}, NB_JOLT=[125,4.6,280];
const nbSpinGap=()=>nbBatl()?Math.round(SPIN_GAP*NB_KICK_MS.hurricane/KICKS.hurricane.dur):SPIN_GAP;
/* how far through its frames a kick is, k of the way through its time */
function nbKickK(v,k){ const p=NB_SNAP[v], h=NB_KICK_HIT[v]; if(!p||h==null) return k;
  if(k<h) return h*Math.pow(k/h,p); if(k<h+NB_HOLD) return h+0.004; const u=(k-h-NB_HOLD)/(1-h-NB_HOLD); return h+(1-h)*(1-Math.pow(1-u,1.35)); }
/* how far in she dashes: most of the way till her boot meets who she's kicking (NB_DASH at least, NB_FAR at most) */
const NB_FAR=88;
function nbDash(v){
  const A=B&&B.anim, D=NB_DASH[v]||0; if(!A||!A.tgt||typeof A.tgt!=='object'||v==='moon') return D;
  if(A.nbD==null){ const r=nbBatlRow(v), F=r&&r.R.f[Math.min(r.R.n-1,Math.floor(NB_KICK_HIT[v]*r.R.n))], q=foeSpot(A.tgt), me=slotOf('kaitlyn'); 
    A.nbD=F&&q&&me?clamp((q.x-30*(q.s||1)-me.x)/(me.s||1)-(F[4]+F[2])*2/SC/r.hd,D,NB_FAR):D; }
  return A.nbD; }
/* f(k): the frame to draw then; x moves in as it lands. Her shades only on the scene itself (c is b), not in her shadow or a flash of her */
function nbKickDraw(c,v,k,x,y,frame){
  const h=NB_KICK_HIT[v], D=nbDash(v), off=u=>u<0||u>1?0:u<h?D*Math.pow(u/h,2.4):u<h+NB_HOLD?D:D*Math.pow(1-(u-h-NB_HOLD)/(1-h-NB_HOLD),2);
  if(c===b&&FX2&&!hlDrawing&&k>h*0.6&&k<h+NB_HOLD+0.08){ const a=c.globalAlpha;
    for(const [d,al] of [[0.13,0.16],[0.065,0.28]]) { const q=Math.min(k,h+0.02)-d; if(q<=0) continue; c.globalAlpha=a*al; drawBattleRow(c,v,frame(q),x+off(q)-6,y); }
    c.globalAlpha=a; }
  drawBattleRow(c,v,frame(k),x+off(k),y); }
function nbBatlRow(name){
  if(!nbBatl()) return null; const R=NB_BATL_META.rows.find(r=>r.name===name);
  return R?{R,img:kaitImg(nbBase('batlnb'),'batlnb'),bikini:false,nb:true,hd:NB_BATL_META.hd||1,loop:NB_FLUTE_LOOP}:null;
}
/* knocked out (64-knocked-out.js's koOf) */
const NB_KO_SHEET=73;
if(typeof OWN_SHEET!=='undefined') OWN_SHEET[NB_KO_SHEET]=()=>styledImg('konb',nbBase('konb'));
const nbKo=()=>nbBatl()&&typeof NB_KO!=='undefined'&&nbOk('konb')?NB_KO:null;
/* ---- her face: the one portrait, for every expression, while she wears it (null: not hers to give, or not painted yet) ---- */
function nbFaceFor(id){
  if(id!=='kaitlyn'&&!/^kaitlyn-/.test(id)||id==='kaitlyn-bikini-battle'||!nbOn()) return null;
  const fight=/battle|determined|furious|angry|shout|incantation/.test(id), k=fight&&nbSet('ptnbbattle')?'ptnbbattle':'ptnb';
  if(!nbSet(k)) return null; const base=nbBase(k), im=styledImg(k,base);
  return im&&im!==base&&im.naturalWidth?im:null;
}
/* ---- the doll (35-boutique.js): its figure is DOLL.nb, and its face her portrait made in the look tried on ---- */
const dollInNb=()=>!!boutique&&!!DOLL.nb&&nbHas()&&(boutique.mode==='makeover'?nbOn():dollOutfit().k===NB_OUTFIT);
function nbDollPt(sel){
  const key=JSON.stringify(sel); if(DOLL.nbKey===key) return; DOLL.nbKey=key;
  if(!nbSet('ptnb')) return; const base=nbBase('ptnb');
  if(!DOLL.nbParts2)DOLL.nbParts2=fetchImg('assets/sprites/'+NB_SETS.ptnb);
  const go=()=>{ if(DOLL.nbKey!==key) return; const P=DOLL.nbParts2;
    if(!(base.complete&&base.naturalWidth&&P.complete&&P.naturalWidth)){ setTimeout(go,80); return; }
    styleBuild('ptnb',base,P,sel,null,true).then(cv=>{ if(DOLL.nbKey===key) DOLL.nbPt=cv; }).catch(()=>{}); };
  go();
}
/* to try it without the gift: nbTest() in the console (the test modes): gives the cheongsam and puts the look on */
function nbTest(on){ G.gear.nightbloom=1; wardrobeSync(); styleOf(); if(on===false) delete G.style.wear.outfit; else G.style.wear.outfit=NB_OUTFIT; if(typeof styleWarm==='function') styleWarm(); return nbSets(); }
