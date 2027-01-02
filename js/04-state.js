/* ================================================================
   STATE
   ================================================================ */
const G={
  scene:'title',
  player:{x:338,y:396,dir:4,animT:0,walkT:0,idleT:0,moving:false,hp:30,maxhp:30,mp:12,lv:1,xp:0,next:60},
  coins:60, gardenLv:1, gardenXp:0, gardenNext:60, harvests:0,
  seeds:{strawberry:3,tomato:2,sunflower:2},
  unlocked:['strawberry','tomato','sunflower'],
  gear:{}, yard:{}, flute:'recorder',
  crops:{},                                 /* harvested, not yet sold or eaten */
  coffeeT:0, swim:false, mpTick:0, wildT:4000,
  snackT:0, calmT:0, lureT:0,               /* timed effects from eating crops (ms) */
  pests:[], pestTimer:9000, mtnPests:[],   /* pests in the garden, and on the mountain trail */
  msg:'', msgT:0, frogT:0, t:0, code:'',
  clock:6*60, day:1, indoors:false,      /* game minutes since midnight; see 14-daytime.js */
  party:['kaitlyn'], allies:{},          /* who fights (up to PARTY_MAX), in spot order; allies' own stats */
  slots:null,                            /* the five spots they stand in, top to bottom (see partySlots) */
  pep:0,                                 /* the Pep meter (PEP_MAX full), kept from fight to fight */
  story:{},                              /* how far each story has got; see 16-story.js */
  daily:{},                              /* once-a-day things: the day each was last done */
  area:'garden', goods:{}, gearOff:{},              /* where she is (17-places.js); things gathered and caught */
  diff:'normal',                         /* DIFFICULTY, from the Settings tab */
  slot:1,                                /* which save slot this game lives in */
  lore:{beat:{},fish:{},inch:1},         /* pests beaten (times) and fish caught ({n, best inches}), for the Lore tab */
  rod:0,                                 /* which rod and reel she has (RODS in 18-fishing.js; 0: none yet) */
  runMode:'hold', runOn:false,           /* how B runs: RUN_MODES */
  sheets:[],                             /* practice songs bought as sheet music (PRACTICE_SONGS ids) */
  names:{},                              /* names the player has given (id: name) */
  pawn:{},                               /* goods sold to Lil (Raisin Brands), which she'll sell back (key: how many) */
  equip:{},                              /* what each member wears: {id:{weapon,clothes,acc1,acc2}} (EQUIP keys) */
  play:0,                                /* play time (ms), shown in the menu */
  wxSeed:0,                              /* picks each day's weather (22-weather.js) */
  req:null,                              /* the town's request board (23-requests.js) */
  fest:null,                             /* how she placed at each festival (24-festivals.js) */
};
/* Difficulty (the user, Dec 16: casual players a good time, RPG veterans a challenge): spawn scales how often pests
   turn up on the map, hp and atk their HP and attack in battle, xp what a fight's worth; focus is how often a pest goes
   for whoever's worst off (FOCUS_WEAK on Normal), champ how often one's grumpy (x CHAMP_P), smart how much more
   it picks its special moves over its plain one, bossActs extra turns a round for a boss. */
const DIFFICULTY={
  story:  {name:"Story",  spawn:0.6, hp:0.7, atk:0.5, xp:1.25,focus:0.15,champ:0.4,smart:0.6, bossActs:0,about:"For the story and the garden: pests are few, soft and gentle, and fights are worth a quarter more EXP."},
  easy:   {name:"Easy",   spawn:0.8, hp:0.85,atk:0.75,xp:1.1, focus:0.3, champ:0.7,smart:0.85,bossActs:0,about:"Pests turn up less often, have less HP and hit a quarter softer."},
  normal: {name:"Normal", spawn:1,   hp:1,   atk:1,   xp:1,   focus:0.4, champ:1,  smart:1,   bossActs:0,about:"The garden as it was meant to be."},
  hard:   {name:"Hard",   spawn:1.1, hp:1.3, atk:1.35,xp:1,   focus:0.55,champ:1.6,smart:1.3, bossActs:0,about:"Tougher pests that hit harder, go for the weakest more and use their special moves more often."},
  extreme:{name:"Extreme",spawn:1.2, hp:1.6, atk:1.75,xp:1,   focus:0.7, champ:2.5,smart:1.6, bossActs:1,about:"For RPG veterans: pests are much tougher and smarter, more are grumpy, and bosses act once more a round."}};
const DIFF_ORDER=['story','easy','normal','hard','extreme'];
/* Running (twice walking speed): hold B to run, hold B to walk, or B switches */
const RUN_MODES={hold:"Hold B to run",walk:"Hold B to walk",toggle:"Hold B to switch"}, RUN_ORDER=['hold','walk','toggle'];
const runWanted=()=>{ const held=btnBHeld||GP.run||keys['shift'];          /* (the touch deck's B held, R1, Shift: cancel only cancels and kicks on a keyboard or a controller since Jan 1, 2027, the user's) */
  return G.runMode==='walk'?!held:G.runMode==='toggle'?G.runOn:held; };
const running=()=>opRun()||(!G.swim||!!G.suit)&&runWanted();      /* (always: the Sturdy Boots are gone, the user, Dec 20) */   /* (in the pool: swimming) */
const diff=()=>DIFFICULTY[G.diff]||DIFFICULTY.normal;
/* an accessory works when it's owned and not switched off in the Gear tab */
const gearOn=id=>!!G.gear[id]&&!G.gearOff[id];
/* a yard upgrade works when it's built and not switched off (Items > Garden Gear) */
const yardOn=id=>!!G.yard[id]&&!G.gearOff[id];
/* a move, song or skill they can use: by their level, or (Kaitlyn's) one she knew before Dec 20's new order put it later (G.story.knew) */
const knewSkill=(id,k)=>{ const S=G.story; return !!S&&(id==='kaitlyn'&&!!S.knew&&S.knew.includes(k)||!!(S.knewAll&&S.knewAll[id]&&S.knewAll[id].includes(k))); };
const knowsSkill=(id,s)=>member(id).lv>=s.lv||knewSkill(id,s.id);
const moveList=()=>MOVES.filter(mv=>knowsSkill('kaitlyn',mv));
const fieldList=()=>FIELD.filter(f=>knowsSkill('kaitlyn',f));
const growingCount=()=>plots.filter(p=>active(p)&&p.sp&&p.stage<3).length;
function harmony(){
  const n=growingCount(), per=gearOn('trellis')?0.24:0.12;
  let h=Math.min(gearOn('trellis')?2.6:1.8,1+Math.max(0,n-1)*per);
  if(yardOn('fountain')) h+=0.2;
  return h;
}
function say(t){ G.msg=t; G.msgT=2900; }
/* ---------- party ----------
   Kaitlyn's stats live in G.player; friends who join keep theirs in G.allies (all of
   them, out or not), and G.party is who is out with her: Kaitlyn first, up to
   PARTY_MAX. Stats come from the level: base at Lv.1 plus grow for each level after.
   Strength powers plain attacks, Agility decides turn order, Defense softens hits,
   Intelligence powers songs and skills, Luck brings seeds and bonus coins.
   skills: what the second battle command is called for them; attack/pow: their free hit;
   venom: it always gives Venom (and may finish the foe); crit: added chance of a critical hit. */
const PARTY_MAX=5, HURT_DAYS=2;
const STATS=['hp','mp','str','agi','def','int','luk'];
const STAT_NAME={hp:"HP",mp:"MP",str:"Strength",agi:"Agility",def:"Defense",int:"Intelligence",luk:"Luck"};
const PARTY_INFO={
  kaitlyn:{name:"Kaitlyn", skills:"Skills", attack:"Quick Kick", pow:0.55, role:"Gardener · plays the flute · talks to her tomatoes, and they listen",
           base:{hp:30,mp:16,str:6,agi:6,def:4,int:7,luk:5}, grow:{hp:6,mp:2,str:2,agi:1.4,def:1.3,int:2,luk:1}},
  ivy:  {name:"Ivy",     skills:"Skills", attack:"Venom Bite", pow:0.55, venom:true, role:"Ring-necked snake · venomous bite · small, shy, and secretly very brave",
           base:{hp:24,mp:12,str:3,agi:9,def:3,int:5,luk:7}, grow:{hp:4,mp:1.5,str:1.5,agi:2,def:1,int:1.5,luk:1.5}},
  /* the healer: his free move is a Tweet that heals everyone (tweet: share of their max HP) */
  tiny:   {name:"Tiny One",skills:"Songs",  attack:"Tweet", pow:0, tweet:0.03, role:"Little brown bird · sings to heal · hatched by the fireplace, raised on worms",
           base:{hp:20,mp:14,str:2,agi:10,def:2,int:8,luk:6}, grow:{hp:4,mp:2.4,str:0.6,agi:1.8,def:0.8,int:2.2,luk:1.2}},
  /* the striker: quick, hits hard, and her claws find the soft spots (crit) */
  tituba: {name:"Tituba", skills:"Skills", attack:"Claw Swipe", pow:0.7, crit:0.12, role:"Siamese cat · sharp claws · goes where she pleases, and lately that's with Kaitlyn",
           base:{hp:26,mp:10,str:8,agi:11,def:3,int:4,luk:8}, grow:{hp:4.5,mp:1.4,str:2.2,agi:2,def:1,int:1,luk:1.6}},
  /* the tank: the slowest of them all, and the hardest to hurt */
  tex:    {name:"Tex", skills:"Skills", attack:"Bite", pow:0.6, role:"Old tortoise · slow and steady · has seen a hundred winters, and slept through most of them",
           base:{hp:40,mp:10,str:6,agi:2,def:9,int:5,luk:4}, grow:{hp:7,mp:1.4,str:1.85,agi:0.5,def:2.2,int:1.2,luk:0.8}},
};
/* names: the ones they start with, and any the player has given them */
const BORN_NAMES={}; for(const id in PARTY_INFO) BORN_NAMES[id]=PARTY_INFO[id].name;
function applyNames(){ for(const id in PARTY_INFO) PARTY_INFO[id].name=(G.names&&G.names[id])||BORN_NAMES[id]; }
function renameMember(id){
  const v=askText("A new name for "+PARTY_INFO[id].name+":",PARTY_INFO[id].name);
  if(v===null) return;
  const n=v.trim().slice(0,12);
  if(!n){ say("Names can't be blank."); return; }
  G.names[id]=n; applyNames(); say("From now on, "+n+"!"); autoSave();
}
const member=id=>id==='kaitlyn'?G.player:G.allies[id];
/* a member's stat: from their level, plus what they have equipped (not when asking about a
   given level: that's for level-up gains) */
function statOf(id,k,lv){ const I=PARTY_INFO[id], at=lv||member(id).lv;
  const v=Math.floor(I.base[k]+I.grow[k]*(at-1)+1e-9)+(lv?0:equipBonus(id,k)+(typeof treeStat==='function'?treeStat(id,k):0));   /* (and their skill tree, and the Heartwood's roots: 44-trees.js) */
  if(lv||typeof hwPerk!=='function') return v; return k==='hp'?Math.round(v*(1+hwPerk('hpPct'))):k==='mp'?Math.round(v*(1+hwPerk('mpPct'))):v; }
const maxMp=()=>statOf('kaitlyn','mp');
const memberMaxMp=id=>statOf(id,'mp');
/* hurt in battle: home recovering, can't go out until HURT_DAYS later */
/* everyone on their feet: who's out with her, then the friends waiting at home (not those resting after a fall). What heals
   the whole party out of a fight reaches them all, and so can anything for one (the user, Dec 16) */
const everyoneUp=()=>G.party.concat(Object.keys(G.allies).filter(id=>!G.party.includes(id))).filter(id=>!isHurt(id)&&member(id).hp>0);
/* a friend resting at home is up again with this share of their HP, and back with her if there's room */
function backUp(id,share){ const A=G.allies[id]; A.hurtUntil=0; A.hp=Math.max(1,Math.min(A.maxhp,Math.round(A.maxhp*share)));
  if(G.party.length<PARTY_MAX&&!G.party.includes(id)){ G.party.push(id); partySlots(); } }
const isHurt=id=>id!=='kaitlyn'&&!!G.allies[id]&&G.allies[id].hurtUntil>G.day;
/* lv: the level they join at; by default two under Kaitlyn's, so a new friend can keep up */
function joinParty(id,lv){
  lv=lv||Math.max(1,G.player.lv-2);
  if(!G.allies[id]){ const hp=statOf(id,'hp',lv); G.allies[id]={lv,xp:0,next:xpNeed(lv),hp,maxhp:hp,mp:statOf(id,'mp',lv),hurtUntil:0}; }
  if(!G.party.includes(id)&&G.party.length<PARTY_MAX) G.party.push(id);
  partySlots();
}
/* send a friend out with Kaitlyn, or back home (returns false if they can't go) */
function toggleParty(id){
  if(id==='kaitlyn') return false;
  if(G.party.includes(id)){ G.party=G.party.filter(x=>x!==id); partySlots(); return true; }
  if(isHurt(id)||G.party.length>=PARTY_MAX) return false;
  G.party.push(id); partySlots(); return true;
}
/* The five spots the party stands in, top to bottom, in battle and on the Party page:
   G.slots, an id or null each. G.party is who's out, in spot order. Anything that
   changes G.party (joining, getting hurt, the tests) is caught up here: whoever left
   leaves their spot empty, whoever's new takes the free spot nearest the middle
   (SLOT_FILL), which is Kaitlyn's to begin with. */
const SLOT_FILL=[2,1,3,0,4];
function partySlots(){
  const seen=new Set();
  const S=(Array.isArray(G.slots)&&G.slots.length===PARTY_MAX?G.slots:Array(PARTY_MAX).fill(null))
    .map(id=>id&&G.party.includes(id)&&!seen.has(id)&&seen.add(id)?id:null);
  G.party.forEach(id=>{ if(S.includes(id)) return; const i=SLOT_FILL.find(j=>!S[j]); if(i!==undefined) S[i]=id; });
  G.slots=S; G.party=S.filter(Boolean);
  return S;
}
/* EXP needed to go from level lv to the next (Dec 16): about as many pests as the level, give or take, at what a pest at
   that level is worth (PEST_ATK_CURVE, as pestStats' xp); it was 60 x 1.45^(lv-1), which climbed away from what the
   pests give (Lv.14 took 70 fights). The first levels are much as they were. A save from before keeps how far along
   each level it was (xpRecurve, save key xv). */
/* Dec 20 (the user: the story ends near Lv.50, about 500 battles in; drafts/level-50-balance-draft.md): the first eight levels as
   they were, then each a good deal longer up to Lv.20, and a little longer each time after. XP_PACE: 1.2 is a fifth more battles
   past Lv.8, 0.8 a fifth fewer. */
const XP_PACE=1;
const xpPests=lv=>lv<=8?2.2+1.05*lv:(lv<=20?10.6+3.1*(lv-8):47.8+1.1*(lv-20))*XP_PACE;
const xpNeed=lv=>Math.round(pestWorth(lv)*xpPests(lv)/5)*5;
const xpNeed2=lv=>Math.round(pestWorth(lv)*(2.2+1.05*lv)/5)*5;      /* (as it was Dec 16 to 20: a save with xv 2) */
const xpNeedOld=lv=>Math.round(60*Math.pow(1.45,lv-1));
/* A save from before Dec 20 (xv under 3): the places and their pests moved up the levels, so everyone's lifted to match where they were in
   the story (liftLv), keeping their share of the level and of their HP and MP. Friends' skills moved by the same rule, so they keep
   theirs; of Kaitlyn's, whose order changed as well, those she knew are remembered (G.story.knew). */
const liftLv=lv=>lv<=6?lv:2*lv-6;
const KAIT_WAS={karate:10,moon:14,sprout:1,lull:3,waltz:5,req:7,thorn:9,hymn:11,reprise:4,ward:6,shower:8};      /* (the levels she learned them at) */
function xpRecurve(xv){
  const was=G.player.lv, now=liftLv(was), knew=MOVES.concat(FIELD).filter(s=>KAIT_WAS[s.id]<=was&&s.lv>now).map(s=>s.id); if(knew.length) G.story.knew=knew;
  for(const id of ['kaitlyn'].concat(Object.keys(G.allies||{}))){ const M=member(id); if(!M) continue;
    const k=clamp((M.xp||0)/(xv===2?xpNeed2:xpNeedOld)(M.lv),0,0.999), hp=clamp((M.hp||0)/Math.max(1,statOf(id,'hp')),0,1), mp=clamp((M.mp||0)/Math.max(1,statOf(id,'mp')),0,1);
    M.lv=liftLv(M.lv); M.next=xpNeed(M.lv); M.xp=Math.floor(k*M.next); M.maxhp=statOf(id,'hp'); M.hp=Math.round(hp*M.maxhp); M.mp=Math.round(mp*statOf(id,'mp')); }
  const D=G.story.dizLv; if(D){ const k=clamp((D.xp||0)/xpNeed2(D.lv),0,0.999); D.lv=liftLv(D.lv); D.xp=Math.floor(k*xpNeed(D.lv)); } }
/* Dec 29 (the user: "moves are being learned a little too quickly"): the moves spread out evenly from Lv.1 to 44, where there had been one every
   other level to Lv.22 and then few. A game from before keeps every one already known (G.story.knewAll by member; G.story.mv 2: done). SKILL_WAS: the levels till then */
const SKILL_WAS={waltz:5,karate:8,req:10,moon:14,thorn:16,hymn:22,hurricane:26,moonflower:34,sss:5,shed:6,spit:12,hypno:16,burst:18,deathroll:22,coillash:26,neurotoxin:34,clear:4,chorus:6,trill:10,nest:14,wake:18,lark:26,mock:34,hiss:3,swipes:6,ninelives:12,moonslash:16,burglar:18,zoomies:26,prowl:34,steady:6,sage:10,slam:12,graze:16,vitashell:18,cooker:26,shock:34};
function movesKept(){ const S=G.story; if(!S||S.mv===2) return; const K={}; for(const id of ['kaitlyn'].concat(Object.keys(G.allies||{}))){ const M=member(id); if(!M) continue; const L=(id==='kaitlyn'?MOVES:ALLY_SKILLS[id]||[]).filter(s=>SKILL_WAS[s.id]<=M.lv&&s.lv>M.lv).map(s=>s.id); if(L.length) K[id]=L; } if(Object.keys(K).length) S.knewAll=K; S.mv=2; }
/* what a member learns on reaching a level (names) */
function learnedAt(id,lv){
  return skillBook(id).filter(s=>s.lv===lv&&!knewSkill(id,s.id)).map(s=>s.name);
}
/* every skill a member has or will have, in order: {name,lv,mp,desc,field?} */
function skillBook(id){
  if(id==='kaitlyn') return MOVES.filter(mv=>mv.id!=='kick').map(mv=>({...mv,desc:moveDesc(mv)}))
    .concat(FIELD.map(f=>({...f,field:true,song:true,desc:f.flavor+" Field song: "+f.desc+"."})))
    .sort((a,z)=>a.lv-z.lv);
  return (ALLY_SKILLS[id]||[]);
}
/* Level-ups wait on G.lvUps for the level-up screen (shown when back in the garden). */
const LV_UPS=[];
function addXpTo(id,n){
  const M=member(id);
  M.xp+=n;
  while(M.xp>=M.next){
    M.xp-=M.next; const from=M.lv; M.lv++; M.next=xpNeed(M.lv);
    const gains={}; STATS.forEach(k=>{ const d=statOf(id,k,M.lv)-statOf(id,k,from); if(d) gains[k]=d; });
    M.maxhp=statOf(id,'hp');           /* HP and MP are not refilled: that's for sleep, frogs and the pool */
    LV_UPS.push({id,from,lv:M.lv,gains,learned:learnedAt(id,M.lv)});
    if(AC){flute(14,AC.currentTime,.3,.7);flute(18,AC.currentTime+.12,.4,.7);flute(21,AC.currentTime+.24,.6,.7);}
  }
}
/* EXP from anything goes to Kaitlyn and every friend, at home or out with her, so nobody's left behind (the user, Dec 24) */
const everyone=()=>(withoutKait()?[]:['kaitlyn']).concat(Object.keys(G.allies));
const addXp=n=>everyone().forEach(id=>addXpTo(id,n));
const xpEach=n=>"+"+n+" EXP"+(everyone().length>1?" each":"");
function addGardenXp(n){
  G.gardenXp+=n;
  while(G.gardenXp>=G.gardenNext){
    G.gardenXp-=G.gardenNext; G.gardenLv++;
    G.gardenNext=Math.floor(G.gardenNext*1.5);
    const nx=UNLOCK_ORDER.find(s=>!G.unlocked.includes(s));
    if(nx){ G.unlocked.push(nx); G.seeds[nx]=(G.seeds[nx]||0)+1;
      say("Garden Lv."+G.gardenLv+"! "+SPECIES[nx].name+" now in the shop."); }
    else say("Garden reached Lv."+G.gardenLv+"!");
  }
}
/* ---------- save ---------- */
function saveObj(){
  return {v:7,p:[G.player.lv,G.player.xp,G.player.next,G.player.hp,G.player.maxhp,G.player.mp,
    Math.round(G.player.x),Math.round(G.player.y)],
    c:G.coins,g:[G.gardenLv,G.gardenXp,G.gardenNext,G.harvests],
    s:G.seeds,u:G.unlocked,ge:G.gear,y:G.yard,fl:G.flute,cr:G.crops,t:[G.day,Math.floor(G.clock),G.indoors?1:0,G.area],gd:G.goods,
    pa:G.party,ps:partySlots(),pp:G.pep,al:G.allies,st:G.story,dl:G.daily,gf:G.gearOff,df:G.diff,lr:G.lore,rd:G.rod,jm:G.runMode,nm:G.names,sh:G.sheets,pw:G.pawn,eq:G.equip,xv:3,gv:GARDEN_V,tr:G.tree||{},hw:G.hw||{n:{},roots:{}},pt:Math.round((G.play||0)/1000),fv:Object.keys(G.favs||{}),wx:G.wxSeed,rq:G.req,fs:G.fest,lk:G.look||null,sy:G.style||null,hr:G.hearts||{},hv:2,lf:G.lovesFound||{},hf:G.hatesFound||{},tm:MIN_BUFFS.map(([k])=>Math.round(G[k]||0)),
    /* a plot: species index, -1 empty; ruined: -10-index of what it was (-2 if unknown) */
    pl:plots.map(p=>[p.dead?(p.deadSp?-10-SPECIES_ORDER.indexOf(p.deadSp):-2):p.sp?SPECIES_ORDER.indexOf(p.sp):-1,p.stage,Math.round(p.growth),Math.round(p.health),p.sungDay||0,p.fullDay||0,p.deadDay||0])};
}
function exportCode(){ try{ return btoa(unescape(encodeURIComponent(JSON.stringify(saveObj())))); }catch(e){ return ''; } }
function applySave(o){
  if(!o||o.v!==7) return false;
  const P=G.player;
  [P.lv,P.xp,P.next,P.hp,P.maxhp,P.mp,P.x,P.y]=o.p; P.next=xpNeed(P.lv);
  G.coins=o.c; [G.gardenLv,G.gardenXp,G.gardenNext,G.harvests]=o.g;
  G.seeds=o.s||{}; G.unlocked=[...new Set([...(o.u||[]),...unlockedFor(o.g?o.g[0]:1)])]; G.gear=o.ge||{}; G.yard=o.y||{}; G.crops=o.cr||{};
  G.flute=o.fl||'recorder';
  /* (members the game doesn't know, like an old id, are left behind) */
  G.allies=Object.fromEntries(Object.entries(o.al||{}).filter(([id])=>PARTY_INFO[id])); G.party=(o.pa||['kaitlyn']).filter(id=>id==='kaitlyn'||G.allies[id]);
  G.slots=o.ps||null; partySlots(); G.pep=o.pp||0;
  for(const id in G.allies){ const A=G.allies[id];          /* older saves had no EXP for friends */
    if(A.xp===undefined) A.xp=0; A.next=xpNeed(A.lv); A.hurtUntil=A.hurtUntil||0; }
  G.runMode=o.jm||'hold';
  G.names=o.nm||{}; applyNames();
  G.sheets=o.sh||[];
  G.pawn=o.pw||{}; G.equip=o.eq||{}; G.play=(o.pt||0)*1000; fitOutKaitlyn(); G.flute=G.equip.kaitlyn.weapon||'recorder';
  for(const id in G.allies) G.allies[id].maxhp=statOf(id,'hp');      /* with their equipment */
  P.maxhp=statOf('kaitlyn','hp');
  G.favs=Object.fromEntries((o.fv||[]).map(k=>[k,1]));          /* (favourite items: 10-menu-pause.js) */
  G.wxSeed=o.wx||0;                                  /* (the weather's seed: a new one for older saves) */
  G.req=o.rq||null;                                  /* (the request board, 23-requests.js) */
  /* Dec 3, 2026: Chason, Cap'n Dolph and Lil took over from Mabel, Mr. Hollis and Juniper; a
     request one of them pinned up passes to who took over (friendship starts afresh). Dec 4:
     Jason became Chason, and keeps his friendship. Dec 12: Phil and Scooter took over from Gus
     and Milo the same way */
  if(G.req){ const NEW={Mabel:'Chason','Mr. Hollis':"Cap'n",Juniper:'Lil',Jason:'Chason',Gus:'Phil',Milo:'Scooter',Rosa:'Ginger','Old Pete':'Gerald'};
    (G.req.list||[]).forEach(r=>{ if(NEW[r.who]) r.who=NEW[r.who]; });
    if(G.req.done&&G.req.done.Jason){ G.req.done.Chason=(G.req.done.Chason||0)+G.req.done.Jason; delete G.req.done.Jason; }
    for(const [was,is] of [['Rosa','Ginger'],['Old Pete','Gerald']]) if(G.req.done&&G.req.done[was]){ G.req.done[is]=(G.req.done[is]||0)+G.req.done[was]; delete G.req.done[was]; } }
  G.fest=o.fs||null; G.look=o.lk||null; G.style=o.sy||null;   /* (G.style: the boutique's colours, owned and worn: 35-boutique.js) */ G.hearts=o.hr||{}; G.lovesFound=o.lf||{}; G.hatesFound=o.hf||{};   /* (her look, from the wardrobe: 30-home.js; friendship: 32-social.js) */
  MIN_BUFFS.forEach(([k],i)=>{ G[k]=(o.tm&&o.tm[i])||0; });     /* (the clock, bait and chum timers, in game minutes: 26-items.js) */                                 /* (festival placings, 24-festivals.js) */
  G.story=o.st||{}; G.daily=o.dl||{};
  for(const M of [G.hearts,G.lovesFound,G.hatesFound,G.story.met,G.story.hl,G.daily.talked,G.daily.gifts]) for(const [was,is] of [['Jason','Chason'],['Rosa','Ginger'],['Old Pete','Gerald']]) if(M&&M[was]!==undefined){ M[is]=M[was]; delete M[was]; }   /* (Jason is Chason now; Rosa, Dec 18, Ginger; Old Pete, Dec 19, Gerald) */ G.tree=o.tr||{}; G.hw=o.hw||{n:{},roots:{}}; if(typeof TREE_V!=='undefined'){ TREE_V++; HW_V++; }   /* (skill trees and the Heartwood: 44-trees.js) */ if((o.xv||0)<3) xpRecurve(o.xv); if(o.hv!==2) heartsUpgrade(G.hearts);   /* (friendship's points from before hearts grew: 32-social.js) */ G.gearOff=o.gf||{}; G.diff=DIFFICULTY[o.df]?o.df:'normal';
  if(!(G.player.hp>0)) G.player.hp=1;
  if(o.t){ [G.day,G.clock]=o.t; G.indoors=!!o.t[2]; G.area=PLACES[o.t[3]]?o.t[3]:'garden'; preloadSeasonMaps(); }
  G.goods=o.gd||{}; dropsToGear(); rottenEggFix();          /* (finds that can be worn now: 26-items.js) */
  G.lore=o.lr||{beat:{},fish:{},inch:1};
  for(const id in G.allies) G.allies[id].maxhp=statOf(id,'hp'); P.maxhp=statOf('kaitlyn','hp');          /* (again, now that the skill trees, the Heartwood and Doc's check-ups are back: without them everyone's max was short until something refitted it; Dec 25) */
  if(typeof gatesOldSave==='function') gatesOldSave();          /* (62-gates.js) */
  if(typeof chestGearFix==='function') chestGearFix();          /* (53-chests.js) */
  /* saves from before lengths were in inches (by species): their biggest catches were in
     made-up centimetres, so those start over */
  if(!G.lore.inch){ for(const k in G.lore.fish) G.lore.fish[k].best=0; G.lore.inch=1; }
  /* saves from before rods were sold: anyone who has fished keeps a starter rod */
  G.rod=o.rd!==undefined?o.rd:Object.keys(G.lore.fish).length||Object.keys(G.goods).some(k=>GOODS[k]&&GOODS[k].kind==='fish')?1:0;
  /* saves from before the Lore tab: the fish in the bag were surely caught */
  for(const k in G.goods) if(GOODS[k]&&GOODS[k].kind==='fish'&&G.goods[k]>0&&!G.lore.fish[k]) G.lore.fish[k]={n:G.goods[k],best:0};
  /* the Bestiary's record of drops found (G.lore.found): older saves count what's in the bag,
     worn, or sold to Lil */
  if(!G.lore.found){ G.lore.found={};
    for(const sp in PEST_DROPS) PEST_DROPS[sp].forEach(k=>{ if(G.goods[k]>0||G.gear[k]&&EQUIP[k]&&!EQUIP[k].cost||G.pawn[k]>0) G.lore.found[k]=1; }); }
  /* the Bandit Mask became Tituba's to wear: one in the bag from before is hers now */
  if(G.goods.mask>0&&!G.gear.mask){ G.gear.mask=1; if(!--G.goods.mask) delete G.goods.mask; }
  /* a place whose layout changed since the save: don't leave her stuck in a tree */
  if(G.area!=='garden'&&placeSolid(P.x,P.y+9,true)){ const A=PLACES[G.area].arrive||{}, z=zoneArrival(G.area,PLACES[G.area].room?'town':'garden'), a=A.garden||(z?{x:z.x,y:z.y-9}:A.town||A.square||Object.values(A).find(q=>q&&q.x!==undefined)); if(a){ P.x=a.x; P.y=a.y; } }      /* (a room has no way from the garden: until Dec 23 a save in one whose walls had changed wouldn't open) */
  /* saved out in the garden as it was laid out before (gv: GARDEN_V, 02-world.js), or in a wall: she's at the house's door */
  if(G.area==='garden'&&!G.indoors&&((o.gv||0)<GARDEN_V||solidAt(P.x,P.y+9))){ const z=zoneArrival('garden','house'), a=z?{x:z.x,y:z.y-9}:PLACES.garden.arrive.house; P.x=a.x; P.y=a.y; }
  /* the plots by index (a save from before Dec 17 has 18; the new ones start empty) */
  plots.forEach(p=>Object.assign(p,{sp:null,dead:false,deadSp:null,stage:0,growth:0,health:100,sungDay:0,fullDay:0,deadDay:0}));
  (o.pl||[]).forEach((v,i)=>{ const p=plots[i]; if(!p)return;
    p.sp=v[0]>=0?SPECIES_ORDER[v[0]]:null; p.dead=v[0]===-2||v[0]<=-10; p.deadSp=v[0]<=-10?SPECIES_ORDER[-10-v[0]]:null; p.stage=v[1]; p.growth=v[2]; p.health=v[3]; p.sungDay=v[4]||0; p.fullDay=v[5]||0; p.deadDay=v[6]||0; });
  buildWorld(); return true;
}
/* ask for typed text in the browser's own window; null if cancelled, or where the browser won't show one */
function askText(q,was){ try{ return prompt(q,was===undefined?'':was); }catch(e){ say("This browser can't ask for typing."); return null; } }
function importCode(s){ try{ return applySave(JSON.parse(decodeURIComponent(escape(atob(s.trim()))))); }catch(e){ return false; } }
/* Saves go to Claude's artifact storage when the game runs as an artifact, and to
   this browser's localStorage everywhere else (a website, or python serve.py). There are
   SAVE_SLOTS games side by side; slot 1 keeps the key the single save always had, and
   kgs7_last remembers the one played last. */
const SAVE_SLOTS=6, slotKey=n=>n>1?'kgs7_'+n:'kgs7';
function storeGet(k){
  try{ if(window.storage) return window.storage.get(k).then(r=>r&&r.value||null).catch(()=>null); }catch(e){}
  let v=null, at=0; try{ v=localStorage.getItem(k); at=+localStorage.getItem(k+'_at')||0; }catch(e){}
  return !DISK?Promise.resolve(v):fetch('api/save-copy?k='+k,{cache:'no-store'}).then(r=>r.ok?r.text().then(s=>[s,+r.headers.get('X-Saved')||0]):['',0]).then(([s,t])=>{
    if(!s||v!==null&&at>t) return v; if(!NO_SAVE&&s!==v) try{ localStorage.setItem(k,s); localStorage.setItem(k+'_at',String(t)); }catch(e){} return s; }).catch(()=>v);
}
/* On this computer (serve.py) every save is written to the disk as well, and the newer of that and the browser's own is the one opened: the
   app's browser pane keeps its storage in memory only, and a crash took two games (Dec 28, 2026); and so the same games are there in the
   desktop player (tools/play.pyw), the pane or any browser here. Only what really went into the browser's storage is sent, so a test with
   that stubbed out never touches the copies. A game going in two windows at once: the one started last keeps it, and the other says so and
   stops saving (OTHER_WIN). serve.py keeps older copies too (saves/ in the art folder). */
const DISK=/^(localhost|127\.0\.0\.1)$/.test(location.hostname), DISK_LAST={}, DISK_MINE={}, WIN_ID=Math.random().toString(36).slice(2); let OTHER_WIN=false;
function diskCopy(k,v){ try{ if(!DISK||DISK_LAST[k]===v||localStorage.getItem(k)!==v) return; DISK_LAST[k]=v; const again=()=>{ if(DISK_LAST[k]===v) DISK_LAST[k]=null; };
  localStorage.setItem(k+'_at',String(Date.now()));
  fetch('api/save-copy',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({k,v,win:WIN_ID,first:!DISK_MINE[k]})}).then(r=>{ if(r.ok) DISK_MINE[k]=1; else if(r.status===409){ OTHER_WIN=true; say("This game's open in another window now. This one has stopped saving."); } else again(); }).catch(again); }catch(e){} }
/* the party test (?partytest, see 12-battle.js) never saves anything */
const NO_SAVE=/[?&](partytest|alltest|fxtest|opening|ending)\b/.test(location.search);
/* ?alltest: the same, and any game started or loaded has everyone at Lv.14 and every item
   (everythingTest, 12-battle.js); the effect tester (?fxtest) too */
const ALL_TEST=/[?&](alltest|fxtest)\b/.test(location.search);
function storeSet(k,v){
  if(NO_SAVE||OTHER_WIN) return;
  try{ if(window.storage){ window.storage.set(k,v).catch(()=>{}); return; } }catch(e){}
  try{ localStorage.setItem(k,v); }catch(e){}
  diskCopy(k,v);
}
/* (when it really saves, and Autosave off: 143-saving.js) */
function autoSave(){ storeSet(slotKey(G.slot||1),exportCode()); }
/* load this slot's game (resolves true if there was one) */
function autoLoad(){ return storeGet(slotKey(G.slot||1)).then(s=>!!(s&&importCode(s))); }
/* what's in each slot, for the title screen: null (empty) or {lv,day,coins} */
const SLOTS=Array(SAVE_SLOTS).fill(null); let lastSlot=1;
function peekSave(s){
  try{ const o=JSON.parse(decodeURIComponent(escape(atob(s.trim())))); if(!o||o.v!==7) return null;
    return {lv:(o.xv||0)<3?liftLv(o.p[0]):o.p[0],coins:o.c,day:o.t?o.t[0]:1,pt:o.pt||0}; }catch(e){ return null; }
}
function readSlots(){
  return Promise.all(SLOTS.map((_,i)=>storeGet(slotKey(i+1)))).then(L=>{ L.forEach((s,i)=>SLOTS[i]=s?peekSave(s):null); })
    .then(()=>storeGet('kgs7_last')).then(v=>{ const n=+v;
      lastSlot=n>=1&&n<=SAVE_SLOTS&&SLOTS[n-1]?n:(SLOTS.findIndex(x=>x)+1||1); });
}
/* a brand-new game: the state everything starts in (taken before anything loads) */
let FRESH_SAVE=null;
function newGameState(){
  applySave(JSON.parse(JSON.stringify(FRESH_SAVE)));
  G.pests=[]; LV_UPS.length=0; G.cast=null; G.swim=false; G.msgT=0;
  if(typeof hwNewGame==='function') hwNewGame();          /* (the Heartwood Seed, not planted yet: 44-trees.js) */
}
setInterval(()=>{ if(G.scene==='world') autoSave(); },15000);
