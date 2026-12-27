/* ================================================================
   SKILL TREES AND THE HEARTWOOD (the user, Dec 17, 2026)
   Each friend has a Skill Tree (pause menu, Skill Tree; beside the deck of cards on a wide screen): three
   branches of what they do and three roots of what holds them up, a node for a Sprout (a fruit at a
   branch's tip for two). They earn a Sprout every second level (sproutsOf: half their level, plus the Heartwood's
   Kinship roots, less what's grown, so nothing is stored and an older save has its Sprouts at once). A
   tree can't grow taller than its roots hold up: a branch node needs as many root nodes grown as branch
   nodes (TREE_FREE more), and each node the one before it on its line.
   The Heartwood (its own tab) is everyone's: eight branches, one for each part of the game (HW_BRANCHES:
   the garden, the townsfolk, the party, fishing, the story and its bosses, songs, cooking, crafting),
   each a line of goals (HW goals: a name, how many, what counts). As each branch flourishes its light
   runs down the trunk into the roots: every goal reached gives Starloam, the soil of fallen stars, spent
   on the Heartwood's roots (HW_ROOTS), whose gifts are the whole party's. How many goals are reached sets
   its stage (HW_STAGES: from a seed to the Ancient Heartwood), for the story and the garden to come
   (heartwoodStage). Everything is data: a new branch, goal, root or friend is a few lines here.
   Effects (TREE effect words: FXW) go where gear's do: stats (statOf), perks (perkOf, partyPerk,
   immuneTo), and a few of their own (crit, dodge, kick, heal, regen, guard, focus, pep: 12-battle.js).
   ================================================================ */

/* ---------- what an effect is, in words ---------- */
const P100=v=>Math.round(v*100)+"%";
const FXW={hp:v=>"+"+v+" max HP",mp:v=>"+"+v+" max MP",str:v=>"+"+v+" Strength",agi:v=>"+"+v+" Agility",def:v=>"+"+v+" Defense",int:v=>"+"+v+" Intelligence",luk:v=>"+"+v+" Luck",
  crit:v=>"+"+P100(v)+" critical hit chance",dodge:v=>"+"+P100(v)+" chance to dodge",kick:v=>"+"+P100(v)+" kick damage",heal:v=>"+"+P100(v)+" healing",
  regen:v=>"Mends +"+P100(v)+" of max HP each turn",guard:v=>"-"+P100(v)+" damage while covering",focus:v=>"+"+v+"x Focus charge",pep:v=>"+"+P100(v)+" Pep gain",
  fang:v=>"+"+P100(v)+" plain attack damage",night:v=>"+"+P100(v)+" damage at night",rarefish:v=>"Rare fish x"+(1+v),
  song:v=>"+"+P100(v)+" song damage",venom:v=>"+"+P100(v)+" venom damage",venomTurns:v=>"Venom lasts +"+v+" turn"+(v>1?"s":""),steal:v=>"+"+v+" steal chance",bind:v=>"+"+P100(v)+" chance plain hits Bind",
  quiet:v=>"Pests go for them less",
  day:v=>"+"+P100(v)+" damage by day",gnaw:v=>"Ignores "+P100(v)+" of a pest's defense",inspire:v=>"Inspired "+P100(v)+" more often",songCost:v=>"Songs cost "+P100(v)+" less MP",songFirst:()=>"Songs go first in the round",
  mpRegen:v=>"+"+v+" MP each turn",rest:v=>"Focus and Meditate heal "+P100(v)+" HP",shake:()=>"Troubles wear off in half the time",fourth:()=>"First, and critical, every 4th round",
  coin:v=>"+"+P100(v)+" coins",xp:v=>"+"+P100(v)+" EXP",rare:v=>"+"+P100(v)+" rare drop rate",
  immune:v=>"Can't be "+v.map(s=>STATUS[s].name).join(" or "),
  hpPct:v=>"+"+P100(v)+" max HP for all",mpPct:v=>"+"+P100(v)+" max MP for all",grow:v=>"+"+P100(v)+" crop growth from songs",
  hearts:v=>"+"+P100(v)+" friendship gain",gather:v=>"+"+P100(v)+" chance a gathering spot gives two",bite:v=>"Fish bite "+P100(v)+" sooner",sprout:v=>"+"+v+" Sprout"+(v>1?"s":"")+" for every friend"};
/* (what two effects share, said once: "+6% max HP/MP for all", "+8% EXP and coins") */
function fxWords(fx){ const o={...fx}, L=[];
  if(o.hpPct&&o.hpPct===o.mpPct){ L.push("+"+P100(o.hpPct)+" max HP/MP for all"); delete o.hpPct; delete o.mpPct; }
  if(o.xp&&o.xp===o.coin){ L.push("+"+P100(o.xp)+" EXP and coins"); delete o.xp; delete o.coin; }
  return L.concat(Object.keys(o).map(k=>FXW[k]?FXW[k](o[k]):k)).join(". ")+"."; }
const TREE_STAT_KEYS=['hp','mp','str','agi','def','int','luk'];

/* ---------- each friend's tree ----------
   branches: three lines of four (leaf, blossom, leaf, fruit); roots: three lines of three leaves.
   n(name, effects, kind, words): words, a line of their own before what it does */
const tn=(name,fx,kind,say)=>({name,fx,kind:kind||'leaf',say});
const TREES={
  kaitlyn:{branches:[
    {name:"the Flute",col:'#ffb0e0',nodes:[tn("Lullaby Leaf",{int:3}),tn("Grace Note",{song:0.1},'bloom',"Every note lands a little truer."),tn("Steady Breath",{mp:8}),tn("Encore",{song:0.2,heal:0.2},'fruit',"The garden sings back.")]},
    {name:"Marching",col:'#ffd890',nodes:[tn("Light Step",{agi:3}),tn("Sharp Heel",{kick:0.2},'bloom',"Majorette training, put to good use."),tn("Balance",{str:3}),tn("Twirl",{crit:0.08,kick:0.15},'fruit',"A spin, a flash of boots, and down they go.")]},
    {name:"the Green Thumb",col:'#a8f0a0',nodes:[tn("Warm Hands",{heal:0.15}),tn("Pep Talk",{pep:0.2},'bloom',"Everyone stands a little taller."),tn("Kind Heart",{luk:3}),tn("Bountiful",{xp:0.08,coin:0.08},'fruit',"Good things grow around her.")]}],
    roots:[{name:"Grit",nodes:[tn("Sturdy Roots",{hp:8}),tn("Thick Skin",{def:2}),tn("Deep Breath",{hp:10})]},
      {name:"Spirit",nodes:[tn("Quiet Mind",{mp:6}),tn("Clear Head",{int:2}),tn("Wellspring",{mp:8})]},
      {name:"Footing",nodes:[tn("Sure Feet",{agi:2}),tn("Lucky Charm",{luk:2}),tn("Nimble",{dodge:0.04})]}]},
  ivy:{branches:[
    {name:"Venom",col:'#b8f080',nodes:[tn("Bitter Fang",{str:2}),tn("Lingering Venom",{venom:0.25,venomTurns:1},'bloom',"It keeps working long after she's gone."),tn("Cold Blood",{int:3}),tn("Viper's Kiss",{venom:0.4,crit:0.05},'fruit',"One bite is plenty.")]},
    {name:"Coils",col:'#f0c070',nodes:[tn("Strong Coils",{str:3}),tn("Constrictor",{bind:0.1},'bloom',"Once she has you, she has you."),tn("Patience",{def:2}),tn("Strangle",{bind:0.15,str:4},'fruit',"No one wriggles free.")]},
    {name:"Slithering",col:'#c0a8ff',nodes:[tn("Smooth Scales",{agi:3}),tn("Gone",{dodge:0.06},'bloom',"Was she ever there?"),tn("Keen Eyes",{luk:3}),tn("Ghost Scales",{dodge:0.08,immune:['bound']},'fruit',"Nothing can hold her.")]}],
    roots:[{name:"Grit",nodes:[tn("Sturdy Roots",{hp:6}),tn("Thick Scales",{def:2}),tn("Deep Breath",{hp:8})]},
      {name:"Spirit",nodes:[tn("Quiet Mind",{mp:5}),tn("Clear Head",{int:2}),tn("Wellspring",{mp:6})]},
      {name:"Footing",nodes:[tn("Low to the Ground",{agi:2}),tn("Lucky Charm",{luk:2}),tn("Nimble",{dodge:0.04})]}]},
  tiny:{branches:[
    {name:"the Chorus",col:'#fff0a0',nodes:[tn("Bright Voice",{int:3}),tn("Healing Trill",{heal:0.15},'bloom',"Every chirp a little warmer."),tn("Long Song",{mp:8}),tn("Hymn of Spring",{heal:0.25,song:0.1},'fruit',"Winter can't last.")]},
    {name:"Wings",col:'#a8e0ff',nodes:[tn("Quick Wings",{agi:3}),tn("Flutter",{dodge:0.06},'bloom',"Hard to hit what won't sit still."),tn("Lift",{luk:3}),tn("Swift Wings",{agi:5,dodge:0.08},'fruit',"First up, every morning.")]},
    {name:"the Nest",col:'#f0c8a0',nodes:[tn("Soft Down",{def:2}),tn("Warm Nest",{regen:0.03},'bloom',"A little rest between songs."),tn("Home Song",{hp:8}),tn("Brood",{regen:0.05,immune:['sleep']},'fruit',"Always the first awake.")]}],
    roots:[{name:"Grit",nodes:[tn("Sturdy Roots",{hp:6}),tn("Tough Feathers",{def:2}),tn("Deep Breath",{hp:8})]},
      {name:"Spirit",nodes:[tn("Quiet Mind",{mp:6}),tn("Clear Head",{int:2}),tn("Wellspring",{mp:8})]},
      {name:"Footing",nodes:[tn("Light Bones",{agi:2}),tn("Lucky Charm",{luk:2}),tn("Nimble",{dodge:0.04})]}]},
  tituba:{branches:[
    {name:"Claws",col:'#ffb090',nodes:[tn("Sharp Claws",{str:3}),tn("Soft Spots",{crit:0.06},'bloom',"She knows just where."),tn("Pounce",{agi:3}),tn("Nine Claws",{crit:0.1,str:4},'fruit',"One for every life.")]},
    {name:"Shadows",col:'#c0a8ff',nodes:[tn("Light Paws",{steal:8}),tn("Slip Away",{dodge:0.06},'bloom',"Out the window before you turn round."),tn("Night Eyes",{luk:3}),tn("Phantom Paws",{steal:15,rare:0.2},'fruit',"What's yours is hers.")]},
    {name:"Nine Lives",col:'#ffe0a0',nodes:[tn("Thick Fur",{hp:8}),tn("Patient Hunter",{focus:0.5},'bloom',"Wait for it..."),tn("Land on Her Feet",{def:2}),tn("Last Life",{regen:0.04,immune:['scared']},'fruit',"Still here. Still unimpressed.")]}],
    roots:[{name:"Grit",nodes:[tn("Sturdy Roots",{hp:6}),tn("Thick Fur",{def:2}),tn("Deep Breath",{hp:8})]},
      {name:"Spirit",nodes:[tn("Quiet Mind",{mp:5}),tn("Clear Head",{int:2}),tn("Wellspring",{mp:6})]},
      {name:"Footing",nodes:[tn("Silent Steps",{agi:2}),tn("Lucky Charm",{luk:2}),tn("Nimble",{dodge:0.04})]}]},
  tex:{branches:[
    {name:"Shells",col:'#a8d0ff',nodes:[tn("Hard Shell",{def:3}),tn("Bulwark",{guard:0.15},'bloom',"Stand behind him. Everyone does."),tn("Old Scars",{hp:10}),tn("Fortress",{def:6,guard:0.25},'fruit',"A hundred winters, and not a crack.")]},
    {name:"Snapping",col:'#ffc890',nodes:[tn("Strong Jaw",{str:3}),tn("Lockjaw",{bind:0.1},'bloom',"He doesn't let go. He forgets to."),tn("Heavy Head",{str:3}),tn("Ancient Jaw",{str:6,bind:0.15},'fruit',"Older than the fence posts.")]},
    {name:"Elder",col:'#c8f0c0',nodes:[tn("Slow Breath",{regen:0.03}),tn("Old Wisdom",{int:3},'bloom',"He's seen this before."),tn("Gentle",{heal:0.15}),tn("Wisdom of Ages",{regen:0.05,xp:0.08},'fruit',"Patience, child.")]}],
    roots:[{name:"Grit",nodes:[tn("Sturdy Roots",{hp:10}),tn("Thick Shell",{def:3}),tn("Deep Breath",{hp:12})]},
      {name:"Spirit",nodes:[tn("Quiet Mind",{mp:5}),tn("Clear Head",{int:2}),tn("Wellspring",{mp:6})]},
      {name:"Footing",nodes:[tn("Steady Feet",{agi:1}),tn("Lucky Charm",{luk:2}),tn("Nimble",{dodge:0.03})]}]},
};
const TREE_FREE=1;                 /* (branch nodes she may grow beyond her roots: the first one) */
/* every node of a friend's tree: {id, line 'b' or 'r', li (which line), i (its place on it), name, kind, fx, say} */
const TREE_NODES={};
function treeNodes(id){ if(TREE_NODES[id]) return TREE_NODES[id]; const T=TREES[id]; if(!T) return [];
  const L=[]; T.branches.forEach((B,li)=>B.nodes.forEach((x,i)=>L.push({...x,id:'b'+li+'n'+i,line:'b',li,i,col:B.col,branch:"Branch of "+B.name})));
  T.roots.forEach((R,li)=>R.nodes.forEach((x,i)=>L.push({...x,id:'r'+li+'n'+i,line:'r',li,i,col:'#e8c8a0',branch:"Root of "+R.name})));
  return TREE_NODES[id]=L; }
const treeOf=id=>{ const A=G.tree||(G.tree={}); return A[id]||(A[id]={}); };
const nodeCost=x=>x.kind==='fruit'?2:1;
const grownOn=(id,line)=>treeNodes(id).filter(x=>x.line===line&&treeOf(id)[x.id]).length;
/* how many branch nodes her roots hold up: TREE_FREE, one a root node, and one more for each root grown all the way
   (so all her roots hold all her branches); without: a root node left out (would cutting it leave too little?) */
function branchRoom(id,without){ const T=treeOf(id), on=x=>T[x.id]&&x.id!==without, R=treeNodes(id).filter(x=>x.line==='r');
  const lines=[...new Set(R.map(x=>x.li))], full=lines.filter(li=>R.filter(x=>x.li===li).every(on)).length;
  return TREE_FREE+R.filter(on).length+full; }
const NEED_ROOTS="Your tree needs stronger roots to hold more branches.";
function sproutsOf(id){ const M=member(id); if(!M||!TREES[id]) return 0;
  return Math.max(0,Math.floor(M.lv/2)+Math.round(hwPerk('sprout'))-treeNodes(id).filter(x=>treeOf(id)[x.id]).reduce((a,x)=>a+nodeCost(x),0)); }
/* can it grow? null if so, else why not, in words */
function whyNot(id,x){
  const T=treeOf(id); if(T[x.id]) return "Already grown.";
  if(x.i>0&&!T[x.id.replace(/n\d+$/,'n'+(x.i-1))]) return "Grow the "+(x.line==='r'?"root":"branch")+" before it first.";
  if(x.line==='b'&&grownOn(id,'b')>=branchRoom(id)) return NEED_ROOTS;
  if(sproutsOf(id)<nodeCost(x)) return "Needs "+nodeCost(x)+" Sprout"+(nodeCost(x)>1?"s":"")+". "+PARTY_INFO[id].name+" earns one every second level.";
  return null; }
let TREE_V=0;                      /* (bumped on any change: treeFx keeps its sums till then) */
function growNode(id,x){ const w=whyNot(id,x); if(w){ say(w); sfxAt('cant_do_that'); return false; }
  treeOf(id)[x.id]=1; TREE_V++; refitMember(id); treeBurst(x); sfxAt('tree_node')>0||sfxAt('level_up'); say(x.name+" grows! "+fxWords(x.fx)); autoSave(); return true; }
/* Pruning is Gerald's job (the user, Dec 17): talking to him opens the tree screens in his pruning mode (sys.prune,
   openPrune), where she picks the nodes to cut back, one at a time, for PRUNE_COST each (a Heartwood root twice that:
   PRUNE_HW), and gets its Sprouts or Starloam back. Only the last grown node of a line can go; a root not while the
   branches lean on it (the roots rule), nor a Kinship root whose Sprouts a friend has spent. */
const PRUNE_COST=50, PRUNE_HW=2, PRUNER="Gerald";
const grownCount=id=>treeNodes(id).filter(x=>treeOf(id)[x.id]).length;
const pruning=()=>!!(sys&&sys.prune);
function pruneWhy(id,x){ const T=treeOf(id); if(!T[x.id]) return "Nothing grown here to cut.";
  if(T[x.id.replace(/n\d+$/,'n'+(x.i+1))]) return "Cut the one past it first.";
  if(x.line==='r'&&grownOn(id,'b')>branchRoom(id,x.id)) return "The branches are leaning on this root. Cut a branch first.";
  if(G.coins<PRUNE_COST) return "Pruning costs "+PRUNE_COST+"c.";
  return null; }
function pruneNode(id,x){ const w=pruneWhy(id,x); if(w){ say(w); sfxAt('cant_do_that'); return false; }
  G.coins-=PRUNE_COST; delete treeOf(id)[x.id]; TREE_V++; refitMember(id); treeBurst(x); sfxAt('menu_cancel');
  say("Snip! "+x.name+" is cut back: "+nodeCost(x)+" Sprout"+(nodeCost(x)>1?"s":"")+" back for "+PARTY_INFO[id].name+"."); autoSave(); return true; }
function hwPruneWhy(x){ const R=hwRoots(); if(!R[x.id]) return "Nothing grown here to cut.";
  if(R['h'+x.li+'n'+(x.i+1)]) return "Cut the one past it first.";
  if(x.fx.sprout){ const short=memberOrder().filter(id=>TREES[id]&&sproutsOf(id)<x.fx.sprout); if(short.length) return listAnd(short.map(id=>PARTY_INFO[id].name))+" spent those Sprouts. Cut back their trees first."; }
  if(G.coins<PRUNE_COST*PRUNE_HW) return "Pruning the Heartwood costs "+PRUNE_COST*PRUNE_HW+"c a root.";
  return null; }
function hwPrune(x){ const w=hwPruneWhy(x); if(w){ say(w); sfxAt('cant_do_that'); return false; }
  G.coins-=PRUNE_COST*PRUNE_HW; delete hwRoots()[x.id]; HW_V++; G.party.concat(Object.keys(G.allies||{})).forEach(id=>refitMember(id)); treeBurst(x); sfxAt('menu_cancel');
  say("Snip! "+x.name+" is cut back: "+x.cost+" Starloam back."); autoSave(); return true; }
/* Gerald's pruning: the tree screens, his way (page: 'Skill Tree' or 'Heartwood') */
function openPrune(page){
  openSys(); sys.prune=true; sysSetTab(SYSTABS.indexOf(page)); sys.focus='list';
  if(page==='Skill Tree'){ const L=memberOrder(), i=L.findIndex(id=>TREES[id]&&grownCount(id)>0); sys.who=Math.max(0,i); }
  sys.tnode=null; sys.hnode=null;
  if(typeof leafWas!=='undefined') leafWas={cards:'home',who:whoId(),tab:sys.tab,t:performance.now()};    /* (the cards leaf together as it opens) */
}
const prunePage=()=>sysTab()==='Skill Tree'?'Heartwood':'Skill Tree';
function pruneSwap(){ const w=whoId(); sysSetTab(SYSTABS.indexOf(prunePage())); sys.focus='list'; sys.who=memberOrder().indexOf(w); sys.tnode=null; sys.hnode=null; }
const pruneClose=()=>{ sys.prune=false; G.scene='world'; say("Gerald wipes his shears. \"Come back any time.\""); };
/* a grown node he could cut: a ring of little dashes in red */
function pruneRing(x,y,r){ const t=performance.now()/1000; b.save(); b.strokeStyle='rgba(255,140,120,.95)'; b.lineWidth=1.6; b.setLineDash([3,2.5]); b.lineDashOffset=t*10; b.beginPath(); b.arc(x,y,r,0,TAU); b.stroke(); b.restore(); }
/* what a friend's tree adds up to (kept till TREE_V changes) */
const TREE_SUM={};
function treeFx(id){ const S=TREE_SUM[id]; if(S&&S.v===TREE_V) return S;
  const o={v:TREE_V,stat:{},perk:{},immune:[]}; treeNodes(id).forEach(x=>{ if(!treeOf(id)[x.id]) return;
    for(const k in x.fx){ const v=x.fx[k]; if(k==='immune') o.immune.push(...v); else if(TREE_STAT_KEYS.includes(k)) o.stat[k]=(o.stat[k]||0)+v; else o.perk[k]=(o.perk[k]||0)+v; } });
  return TREE_SUM[id]=o; }
const treeStat=(id,k)=>TREES[id]?treeFx(id).stat[k]||0:0;
const treePerk=(id,k)=>TREES[id]?treeFx(id).perk[k]||0:0;
const treeImmune=(id,s)=>!!TREES[id]&&treeFx(id).immune.includes(s);

/* ---------- the Heartwood ----------
   A goal: {id, name, need, have() how many so far, loam: Starloam it gives (1)}. The counts the game
   didn't already keep are kept in G.hw.n (hwAdd: crops grown by kind, gifts, crafts) from Dec 17. */
const hwN=k=>((G.hw&&G.hw.n)||{})[k]||0;
function hwAdd(k,v=1){ const H=G.hw||(G.hw={n:{},roots:{}}); H.n=H.n||{}; H.n[k]=(H.n[k]||0)+v; }
const sumOf=o=>Object.values(o||{}).reduce((a,v)=>a+(typeof v==='number'?v:v&&v.n||0),0);
const heartsAtLeast=h=>Object.keys(G.hearts||{}).filter(nm=>heartsOf(nm)>=h).length;
const fishCaught=()=>sumOf(G.lore&&G.lore.fish), fishKinds=()=>Object.keys((G.lore&&G.lore.fish)||{}).length;
const beatN=k=>(G.lore&&G.lore.beat&&G.lore.beat[k])||0, beastKinds=()=>Object.keys((G.lore&&G.lore.beat)||{}).filter(k=>beatN(k)>0).length;
const songsAt=p=>songsOver(p);          /* (96-rhythm-extras.js) */
const treesGrown=()=>Object.keys(G.tree||{}).reduce((a,id)=>a+Object.keys(G.tree[id]).length,0);
const hg=(id,name,need,have,loam,hint,known)=>({id,name,need,have,loam:loam||1,hint,known});
/* (a goal that would give a story away is only hinted at till it's reached, or she's met who it's about: hint, known. Dec 19) */
const goalName=x=>x.hint&&!goalDone(x)&&!(x.known&&x.known())?x.hint:x.name;
const cropKinds=()=>Object.keys(SPECIES).filter(k=>k!=='artichoke'||G.unlocked.includes(k)).length, fishAll=()=>Object.keys(GOODS).filter(k=>GOODS[k].kind==='fish').length;
const craftKinds=()=>Object.keys((G.hw&&G.hw.n)||{}).filter(k=>/^craft_/.test(k)).length;
const HW_BRANCHES=[
  {k:'garden',name:"Growth",col:'#9af07a',glyph:'leaf',goals:[
    hg('harv20',"Harvest 20 crops",20,()=>G.harvests),hg('glv5',"Reach garden level 5",5,()=>G.gardenLv),hg('straw30',"Harvest 30 strawberries",30,()=>hwN('crop_strawberry')),
    hg('harv100',"Harvest 100 crops",100,()=>G.harvests,2),hg('kindsall',"Grow every kind of crop",cropKinds,()=>Object.keys((G.hw&&G.hw.n)||{}).filter(k=>/^crop_/.test(k)).length),hg('glv10',"Reach garden level 10",10,()=>G.gardenLv,2)]},
  {k:'folk',name:"Community",col:'#ff9ac8',glyph:'heart',goals:[
    hg('meet5',"Meet 5 townsfolk",5,()=>Object.keys((G.story&&G.story.met)||{}).length),hg('gift10',"Give 10 gifts",10,()=>hwN('gift')),hg('req5',"Finish 5 requests",5,()=>sumOf(G.req&&G.req.done)),
    hg('h3x3',"Two hearts with 3 friends",3,()=>heartsAtLeast(2)),hg('req20',"Finish 20 requests",20,()=>sumOf(G.req&&G.req.done),2),hg('h5',"Five hearts with someone",1,()=>heartsAtLeast(5),2)]},
  {k:'party',name:"Friendship",col:'#ffd890',glyph:'paw',goals:[
    hg('join2',"Two friends join you",2,()=>Object.keys(G.allies||{}).length),hg('nodes10',"Grow 10 skill tree nodes",10,treesGrown),hg('win50',"Win 50 fights",50,()=>sumOf(G.lore&&G.lore.beat)),
    hg('join4',"Four friends join you",4,()=>Object.keys(G.allies||{}).length,2),hg('lv15',"A friend reaches Lv.24",24,()=>Math.max(1,...Object.values(G.allies||{}).map(A=>A.lv))),hg('nodes40',"Grow 40 skill tree nodes",40,treesGrown,2)]},
  {k:'water',name:"Waters",col:'#8ad8ff',glyph:'fish',goals:[
    hg('fish10',"Catch 10 fish",10,fishCaught),hg('kinds8',"Catch 8 kinds of fish",8,fishKinds),hg('fish50',"Catch 50 fish",50,fishCaught),
    hg('kinds16',"Catch 16 kinds of fish",16,fishKinds),hg('fish150',"Catch 150 fish",150,fishCaught,2),hg('fishall',"Catch every kind of fish",fishAll,fishKinds,2)]},
  {k:'legend',name:"the Legend",col:'#ffb070',glyph:'star',goals:[
    hg('beasts10',"Defeat 10 kinds of pest",10,beastKinds),hg('hoa',"Overrule the HOA President",1,()=>beatN('hoa'),2,"Someone has rules about gardens",()=>knowBeast('hoa')),hg('cancer',"Beat Cancer",1,()=>beatN('cancer'),2,"Something big lives under the dock",()=>knowBeast('cancer')),
    hg('bigfoot',"Find Bigfoot",1,()=>beatN('bigfoot'),2,"Very large footprints, deep in the woods",()=>knowBeast('bigfoot')),hg('doll',"Mend the Doll",1,()=>beatN('doll'),1,"Somebody's laid the table for three",()=>knowBeast('doll')),hg('captain',"Relieve the Captain",1,()=>beatN('captain'),1,"A ship that's been nearly here for a hundred years",()=>knowBeast('captain')),hg('beasts25',"Defeat 25 kinds of pest",25,beastKinds),hg('champ10',"Beat 10 grumpy pests",10,()=>sumOf(G.lore&&G.lore.champ),3)]},
  {k:'song',name:"Melodies",col:'#e0b0ff',glyph:'note',goals:[
    hg('m200',"Flute Mastery 200",200,()=>fluteMastery()),hg('s90',"Score 90% on 3 songs",3,()=>songsAt(0.9)),hg('m1000',"Flute Mastery 1,000",1000,()=>fluteMastery()),
    hg('s95',"Score 95% on 8 songs",8,()=>songsAt(0.95),2),hg('m3000',"Flute Mastery 3,000",3000,()=>fluteMastery(),2)]},
  {k:'hearth',name:"the Hearth",col:'#ffc080',glyph:'bowl',goals:[
    hg('cook5',"Cook 5 dishes",5,()=>sumOf(G.lore&&G.lore.cooked)),hg('recipes4',"Cook 4 different dishes",4,()=>Object.keys((G.lore&&G.lore.cooked)||{}).length),
    hg('cook25',"Cook 25 dishes",25,()=>sumOf(G.lore&&G.lore.cooked),2),hg('recipes',"Cook every dish",()=>RECIPES.length,()=>Object.keys((G.lore&&G.lore.cooked)||{}).length,2)]},
  {k:'craft',name:"Craftsmanship",col:'#c8d0e0',glyph:'hammer',goals:[
    hg('craftk3',"Craft 3 different items",3,craftKinds),hg('craftk7',"Craft 7 different items",7,craftKinds),hg('craftk15',"Craft 15 different items",15,craftKinds,2)]},
  {k:'wonder',name:"Curiosity",col:'#ffe89a',glyph:'star',goals:[       /* (chests and Doc's films: 53-chests.js; the user, Dec 19: four or five more Starloam in all, these and the story's bosses) */
    hg('chest12',"Open 12 treasure chests",12,()=>chestsOpened()),hg('films10',"Bring Doc 10 lost films",10,()=>filmsIn())]},
];
const goalNeed=x=>typeof x.need==='function'?x.need():x.need;
const goalHave=x=>{ try{ return Math.max(0,x.have()||0); }catch(e){ return 0; } };
const goalDone=x=>goalHave(x)>=goalNeed(x);
const hwGoals=()=>HW_BRANCHES.reduce((a,B)=>a.concat(B.goals),[]);
const hwDone=()=>hwGoals().filter(goalDone).length;
/* the Heartwood's roots: the whole party's, bought with Starloam in order along each */
const hr=(name,cost,fx,say)=>({name,cost,fx,say});
const HW_ROOTS=[
  {name:"Vitality",col:'#ff9aa8',nodes:[hr("Strong Sap",2,{hpPct:0.05}),hr("Deep Water",3,{mpPct:0.06}),hr("Heartbeat",5,{hpPct:0.08})]},
  {name:"Bounty",col:'#ffe08a',nodes:[hr("Golden Loam",2,{coin:0.1}),hr("Learning Rings",3,{xp:0.1}),hr("Buried Treasure",5,{rare:0.25})]},
  {name:"Kinship",col:'#b8f0a0',nodes:[hr("Shared Roots",3,{sprout:1},"The tree feeds every friend's."),hr("Grafting",4,{sprout:1}),hr("One Forest",6,{sprout:2})]},
  {name:"Seasons",col:'#a8e0ff',nodes:[hr("Spring Rain",2,{grow:0.1}),hr("Forager's Fortune",3,{gather:0.15}),hr("Warm Welcome",4,{hearts:0.2})]},
  {name:"Starlight",col:'#d8b8ff',nodes:[hr("Night Bloom",3,{hpPct:0.04,mpPct:0.04}),hr("Falling Star",4,{xp:0.08,coin:0.08}),hr("The Old Light",7,{hpPct:0.06,mpPct:0.06,rare:0.15},"What the stars remember.")]},
];
/* all the Starloam every root takes (the test modes are given it) */
const hwAllCost=()=>HW_ROOTS.reduce((a,R)=>a+R.nodes.reduce((b2,x)=>b2+x.cost,0),0);
const hwRoots=()=>{ const H=G.hw||(G.hw={n:{},roots:{}}); return H.roots||(H.roots={}); };
const hwRootNodes=()=>HW_ROOTS.reduce((a,R,li)=>a.concat(R.nodes.map((x,i)=>({...x,id:'h'+li+'n'+i,li,i,col:R.col,branch:"Root of "+R.name}))),[]);
const starloam=()=>Math.max(0,((G.hw&&G.hw.gift)||0)+hwGoals().filter(goalDone).reduce((a,x)=>a+x.loam,0)-hwRootNodes().filter(x=>hwRoots()[x.id]).reduce((a,x)=>a+x.cost,0));
function hwWhyNot(x){ const R=hwRoots(); if(R[x.id]) return "Already grown.";
  if(x.i>0&&!R['h'+x.li+'n'+(x.i-1)]) return "Grow the root before it first.";
  if(starloam()<x.cost) return "Needs "+x.cost+" Starloam. Reach the Heartwood's goals to gather more.";
  return null; }
function hwGrow(x){ const w=hwWhyNot(x); if(w){ say(w); sfxAt('cant_do_that'); return false; }
  hwRoots()[x.id]=1; HW_V++; G.party.concat(Object.keys(G.allies||{})).forEach(id=>refitMember(id)); treeBurst(x); sfxAt('hw_root')>0||sfxAt('level_up'); say(x.name+" takes root. "+fxWords(x.fx)); autoSave(); return true; }
let HW_V=0, HW_SUM=null;
function hwPerk(k){ if(!HW_SUM||HW_SUM.v!==HW_V){ HW_SUM={v:HW_V,p:{}}; hwRootNodes().forEach(x=>{ if(hwRoots()[x.id]) for(const q in x.fx) HW_SUM.p[q]=(HW_SUM.p[q]||0)+x.fx[q]; }); }
  return HW_SUM.p[k]||0; }
/* its stage, from how many goals are reached (for the story, and the garden's own Heartwood, to come) */
/* its stages, by how many of its roots are grown (the last: all of them) */
const HW_STAGES=[[0,"Seed"],[1,"Sprout"],[3,"Sapling"],[6,"Young Heartwood"],[10,"Great Heartwood"],[15,"Ancient Heartwood"]];
const hwGrownN=()=>{ const R=(G.hw&&G.hw.roots)||{}; return HW_ROOTS.reduce((a,Rt,li)=>a+Rt.nodes.filter((x,i)=>R['h'+li+'n'+i]).length,0); };
/* (a stage may ask for more than roots: STAGE_NEEDS, 62-gates.js. And it's never smaller than the biggest it's been, G.hw.top: a pruned root shuts nothing) */
const heartwoodStage=()=>{ const d=hwGrownN(); let s=0; for(let i=1;i<HW_STAGES.length&&d>=HW_STAGES[i][0]&&(GATES_OFF||!stageNeeds(i).length);i++) s=i;
  if(G.hw){ const t=Math.max(G.hw.top||0,G.hw.shown||0,s); if(t!==G.hw.top) G.hw.top=t; return t; } return s; };

/* ---------- drawing: the night, its glow ---------- */
const TREE_SEASON={spring:{a:'#ffb8e0',b:'#a8f0c0',sky:'#20123a'},summer:{a:'#fff0a0',b:'#8ff0a0',sky:'#0e1a3a'},fall:{a:'#ffc070',b:'#ff9a60',sky:'#22142a'},winter:{a:'#c8eaff',b:'#e8f6ff',sky:'#0c1430'}};
const GLOW_SPR={};
function glowSpr(col){ if(GLOW_SPR[col]) return GLOW_SPR[col]; const c=document.createElement('canvas'); c.width=c.height=64; const x=c.getContext('2d'), g=x.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,col); g.addColorStop(0.35,col+'88'); g.addColorStop(1,col+'00'); x.fillStyle=g; x.fillRect(0,0,64,64); return GLOW_SPR[col]=c; }
const lite=(x,y,r,col,a)=>{ b.save(); b.globalCompositeOperation='lighter'; b.globalAlpha=a; b.drawImage(glowSpr(col),x-r,y-r,r*2,r*2); b.restore(); };
/* the inside of a page as night: deep sky, stars, a mist at the soil line, and soil below (soil: its height, 0..1) */
function nightPage(R,soil){
  const s=TREE_SEASON[season()]||TREE_SEASON.spring, t=performance.now()/1000;
  b.save(); b.beginPath(); b.roundRect(R.x,R.y,R.w,R.h,6); b.clip();
  const sy=R.y+R.h*soil, g=b.createLinearGradient(0,R.y,0,sy); g.addColorStop(0,'#05081c'); g.addColorStop(0.7,s.sky); g.addColorStop(1,'#1a3a40'); b.fillStyle=g; b.fillRect(R.x,R.y,R.w,sy-R.y);
  const d=b.createLinearGradient(0,sy,0,R.y+R.h); d.addColorStop(0,'#1c1422'); d.addColorStop(1,'#07050c'); b.fillStyle=d; b.fillRect(R.x,sy,R.w,R.y+R.h-sy);
  for(let i=0;i<70;i++){ const x=R.x+((i*263.7)%R.w), y=R.y+((i*97.3)%(sy-R.y)), tw=0.35+0.65*Math.abs(Math.sin(t*0.9+i*1.7));          /* (stars) */
    b.fillStyle='rgba(230,236,255,'+(0.25+0.6*tw)*(i%4?0.6:1)+')'; b.fillRect(x,y,i%7?1:1.6,i%7?1:1.6); }
  for(let k=0;k<3;k++){ b.save(); b.globalCompositeOperation='lighter'; b.globalAlpha=0.07+0.03*Math.sin(t*0.4+k); const yy=R.y+(sy-R.y)*(0.12+0.13*k);     /* (an aurora, slow) */
    const g2=b.createLinearGradient(0,yy-18,0,yy+18); g2.addColorStop(0,'rgba(0,0,0,0)'); g2.addColorStop(0.5,k%2?'#8a6aff':'#3affc8'); g2.addColorStop(1,'rgba(0,0,0,0)'); b.fillStyle=g2;
    b.beginPath(); for(let x=0;x<=R.w;x+=12){ const y=yy+Math.sin(x/R.w*6+t*0.3+k*2)*9; x?b.lineTo(R.x+x,y-14):b.moveTo(R.x,y-14); } for(let x=R.w;x>=0;x-=12){ const y=yy+Math.sin(x/R.w*6+t*0.3+k*2)*9; b.lineTo(R.x+x,y+14); } b.fill(); b.restore(); }
  lite(R.x+R.w/2,sy,R.w*0.55,'#3ac8b0',0.22); lite(R.x+R.w/2,sy-6,R.w*0.3,s.b.slice(0,7),0.12);               /* (the glow where the tree meets the soil) */
  b.fillStyle='rgba(140,220,200,.35)'; b.fillRect(R.x,sy-1,R.w,1.5);
  b.restore();
}
/* motes rising, as from a living tree */
function motes(R,n,col){ const t=performance.now()/1000; for(let i=0;i<n;i++){ const p=((t*0.06*(0.6+(i%5)*0.15))+i*0.137)%1, x=R.x+R.w*(((i*0.618)%1)*0.9+0.05)+Math.sin(t*0.8+i)*6, y=R.y+R.h*(1-p);
  lite(x,y,3+(i%3),col,0.55*Math.sin(Math.PI*p)); } }
/* a curve, as a branch: the dark wood, a living vein of light down its middle (lit: how much light) */
/* a traced path (path: true; any number of points): the point u of the way along it, by its length, smoothed through
   its points (Catmull-Rom) */
function pathAt(P,u){ const n=P.length; if(!P.len){ let s=0; P.len=[0]; for(let i=1;i<n;i++){ s+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]); P.len.push(s); } }
  const L=P.len, d=clamp(u,0,1)*L[n-1]; let i=0; while(i<n-2&&L[i+1]<d) i++;
  const k=(d-L[i])/((L[i+1]-L[i])||1), p0=P[Math.max(0,i-1)], p1=P[i], p2=P[i+1], p3=P[Math.min(n-1,i+2)], k2=k*k, k3=k2*k;
  const f=j=>0.5*((2*p1[j])+(-p0[j]+p2[j])*k+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*k2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*k3); return [f(0),f(1)]; }
const asPath=P=>{ P.path=true; return P; };
function cubicAt(P,u){ if(P.path) return pathAt(P,u); const v=1-u; return [v*v*v*P[0][0]+3*v*v*u*P[1][0]+3*v*u*u*P[2][0]+u*u*u*P[3][0], v*v*v*P[0][1]+3*v*v*u*P[1][1]+3*v*u*u*P[2][1]+u*u*u*P[3][1]]; }
function bough(P,w0,w1,vein,lit){
  const N=18; for(let pass=0;pass<3;pass++){ b.beginPath(); for(let i=0;i<=N;i++){ const [x,y]=cubicAt(P,i/N); i?b.lineTo(x,y):b.moveTo(x,y); } }
  for(let i=0;i<N;i++){ const [x0,y0]=cubicAt(P,i/N), [x1,y1]=cubicAt(P,(i+1)/N), w=w0+(w1-w0)*i/N; b.lineCap='round';
    b.strokeStyle='#120a14'; b.lineWidth=w+2; b.beginPath(); b.moveTo(x0,y0); b.lineTo(x1,y1); b.stroke();
    b.strokeStyle='#3a2836'; b.lineWidth=w; b.stroke();
    b.strokeStyle='rgba(150,120,150,.35)'; b.lineWidth=Math.max(0.8,w*0.22); b.beginPath(); b.moveTo(x0-w*0.22,y0); b.lineTo(x1-w*0.22,y1); b.stroke(); }
  if(lit>0){ b.save(); b.globalCompositeOperation='lighter'; b.lineCap='round';
    for(let i=0;i<N;i++){ const [x0,y0]=cubicAt(P,i/N), [x1,y1]=cubicAt(P,(i+1)/N), w=(w0+(w1-w0)*i/N)*0.35; b.strokeStyle=vein; b.globalAlpha=0.55*lit; b.lineWidth=Math.max(1,w); b.beginPath(); b.moveTo(x0,y0); b.lineTo(x1,y1); b.stroke(); }
    b.restore(); }
}
/* a canopy: soft light and leaves along each branch (curves), in the season's colours; winter: bare, a sparkle of frost */
const CANOPY={spring:['#ffb8e0','#8fe0a0','#ffe0f0'],summer:['#7ae07a','#c8f080','#e8ffb0'],fall:['#ffa040','#ff7a50','#ffd070'],winter:['#c8e8ff','#ffffff','#a8d0ff']};
function canopy(curves,sz=1){ const C=CANOPY[season()]||CANOPY.spring, t=performance.now()/1000, wint=season()==='winter';
  curves.forEach((P,ci)=>{ for(let i=0;i<8;i++){ const u=0.3+0.7*i/7, [x,y]=cubicAt(P,u); lite(x,y,(30+i*4)*sz,C[i%2],wint?0.07:0.16); } });
  b.save(); curves.forEach((P,ci)=>{ for(let i=0;i<40;i++){ const u=0.25+0.75*((i*0.37+ci*0.11)%1), [x,y]=cubicAt(P,u), a=i*2.4+ci, d=(8+(i*7)%22)*sz, sw=Math.sin(t*1.3+i)*0.25;
    const lx=x+Math.cos(a)*d, ly=y+Math.sin(a)*d*0.8;
    if(wint){ b.fillStyle='rgba(230,245,255,'+(0.35+0.35*Math.abs(Math.sin(t*2+i)))+')'; b.fillRect(lx,ly,1.4,1.4); continue; }
    b.save(); b.fillStyle=C[i%3]; b.globalAlpha=0.55+0.3*((i%4)/4); b.translate(lx,ly); b.rotate(a+sw); b.beginPath(); b.ellipse(0,0,5*sz,2.6*sz,0,0,TAU); b.fill(); b.restore(); } }); b.restore(); }
/* light running along a curve (down: from its end to its start) */
function pulses(P,col,n,speed,down,a=1){ const t=performance.now()/1000; for(let i=0;i<n;i++){ let u=((t*speed)+i/n)%1; if(down) u=1-u; const [x,y]=cubicAt(P,u); lite(x,y,5,col,0.8*a*Math.sin(Math.PI*u)+0.15*a); } }
/* a node: an orb, its glyph by kind; st: 'got' | 'open' | 'shut' */
/* how solid a node's orb is (the user, Dec 17: see-through, the glow shows them) */
const ORB_SEE={got:0.72,open:0.62,shut:0.5};
function orb(x,y,kind,st,col,sel,sz=1,dim=1){      /* (dim: less of a glow, among a tree's leaves) */
  const t=performance.now()/1000, got=st==='got', open=st==='open', r=(kind==='fruit'?11:kind==='emblem'?15:8.5)*sz;
  if(got) lite(x,y,r*3.2*(0.5+0.5*dim),col,0.75*dim); else if(open) lite(x,y,r*2.4,col,0.25+0.2*Math.sin(t*3)); else lite(x,y,r*1.9,col,0.22);      /* (even a shut one glows a little, in its line's colour) */
  b.save(); b.translate(x,y); b.globalAlpha*=got?ORB_SEE.got:open?ORB_SEE.open:ORB_SEE.shut;
  const gr=b.createRadialGradient(-r*0.3,-r*0.35,r*0.1,0,0,r); gr.addColorStop(0,got?'#ffffff':open?'#5a6aa0':'#262c48'); gr.addColorStop(0.5,got?col:open?'#34407a':'#1a1f38'); gr.addColorStop(1,got?'#3a2a50':'#0e1124');
  b.fillStyle=gr; b.beginPath(); b.arc(0,0,r,0,TAU); b.fill(); b.lineWidth=1.4*sz; b.strokeStyle=got?'rgba(255,255,255,.9)':open?col:'rgba(140,150,200,.45)'; b.stroke();
  if(open){ b.setLineDash([2.5*sz,2.5*sz]); b.lineDashOffset=-t*8; b.strokeStyle='rgba(255,240,180,.85)'; b.beginPath(); b.arc(0,0,r+4*sz,0,TAU); b.stroke(); b.setLineDash([]); }
  b.restore();
  if(sel){ b.save(); b.strokeStyle='#ffe08a'; b.lineWidth=2.4*sz; b.shadowColor='#ffe08a'; b.shadowBlur=10*SC; b.beginPath(); b.arc(x,y,r+7*sz+Math.sin(t*5),0,TAU); b.stroke(); b.restore(); }
}
/* each node's glyph, in words (drawn over it on m) */
const GLYPH={leaf:"❦",bloom:"✿",fruit:"●",heart:"♥",note:"♪",star:"★",fish:"〰",paw:"✦",bowl:"◡",hammer:"⚒",root:"⚘"};
/* the moment something grows: a burst of light where it is (kept for drawTreeBursts) */
let TREE_BURST=null;
function treeBurst(x){ TREE_BURST={id:x.id,t:performance.now()}; }
function burstAt(x,y,col,id){ if(!TREE_BURST||TREE_BURST.id!==id) return; const k=(performance.now()-TREE_BURST.t)/700; if(k>1){ TREE_BURST=null; return; }
  lite(x,y,20+80*k,col,1-k); b.save(); b.strokeStyle=col; b.globalAlpha=1-k; b.lineWidth=2; b.beginPath(); b.arc(x,y,10+50*k,0,TAU); b.stroke(); b.restore(); }

/* ---------- the paintings behind the trees (the user's, Dec 17; tools/build_menus.py) ----------
   Each: its size; the part that must always show (box: x0,y0,x1,y1, fractions of the painting); where its ground is
   (soil); and where its lines run, traced by hand along its own branches and roots (a new painting needs them traced
   again). A friend's tree: b and r as cubic curves; the Heartwood: its fork, each branch's end and each root's end,
   spread over however many there are (`along`). */
const TREE_ART={
  tree:{key:'skill_tree',W:1536,H:1536,box:[0.12,0.02,0.88,0.97],soil:0.705,
    trunk:[[0.5,0.70],[0.49,0.62],[0.51,0.53],[0.495,0.465]],
    b:TREE_LEAVES.limbs.map(P=>asPath(P.map(p=>p.slice()))),        /* (the limbs' own middle lines, measured: tools/build_tree_leaves.py) */
    r:[[[0.47,0.73],[0.40,0.79],[0.32,0.86],[0.23,0.94]],[[0.50,0.73],[0.50,0.82],[0.49,0.90],[0.50,0.97]],[[0.53,0.73],[0.61,0.79],[0.70,0.87],[0.78,0.94]]]},
  hw:{key:'heartwood',W:2048,H:1152,box:[0.2,0.04,0.8,0.97],soil:0.705,fork:[0.5,0.44],
    ends:[[0.23,0.48],[0.26,0.30],[0.34,0.16],[0.44,0.09],[0.56,0.09],[0.66,0.16],[0.74,0.30],[0.77,0.48]],
    roots:[[[0.46,0.725],[0.41,0.755],[0.35,0.795],[0.30,0.84],[0.235,0.93]],[[0.47,0.73],[0.436,0.75],[0.404,0.80],[0.377,0.878],[0.351,0.954]],
      [[0.50,0.73],[0.497,0.80],[0.50,0.88],[0.50,0.965]],[[0.532,0.736],[0.575,0.80],[0.617,0.878],[0.649,0.954]],[[0.553,0.727],[0.607,0.765],[0.67,0.812],[0.735,0.869],[0.783,0.935]]]},
  hwp:{key:'heartwood_portrait',W:1152,H:1536,box:[0.02,0.05,0.98,0.97],soil:0.70,fork:[0.5,0.40],
    ends:[[0.08,0.47],[0.13,0.30],[0.25,0.17],[0.42,0.10],[0.58,0.10],[0.75,0.17],[0.87,0.30],[0.92,0.47]],
    roots:[[[0.45,0.725],[0.36,0.755],[0.25,0.782],[0.14,0.808],[0.05,0.842]],[[0.465,0.73],[0.40,0.766],[0.333,0.81],[0.258,0.866],[0.17,0.95]],
      [[0.49,0.73],[0.49,0.80],[0.495,0.88],[0.50,0.965]],[[0.54,0.73],[0.583,0.748],[0.658,0.813],[0.725,0.86],[0.783,0.91],[0.825,0.948]],[[0.555,0.725],[0.667,0.766],[0.80,0.795],[0.917,0.827],[0.985,0.858]]]}};
const along=(L,u)=>{ const f=u*(L.length-1), i=Math.min(L.length-2,Math.floor(f)), k=f-i; return [L[i][0]+(L[i+1][0]-L[i][0])*k,L[i][1]+(L[i+1][1]-L[i][1])*k]; };
/* fetched at start-up, so a page never opens without its painting (a, the painting; s, a tiny copy that fills round it;
   f, the painting with its sides faded, made the first time the page is wider than it) */
const ART_IMG={};
function artImg(key){ if(!ART_IMG[key]){ const a=fetchImg('assets/menus/'+key+'.webp'), s=fetchImg('assets/menus/'+key+'_blur.webp'); ART_IMG[key]={a,s,f:null}; } return ART_IMG[key]; }
Object.values(TREE_ART).forEach(S=>artImg(S.key));
const artOk=im=>im&&im.complete&&im.naturalWidth>0;
/* where a painting goes in an area: as big as lets its box show whole, the box in the middle, kept covering the area
   where it's big enough to */
function artFit(S,A){ const [x0,y0,x1,y1]=S.box, s=Math.min(A.w/((x1-x0)*S.W),A.h/((y1-y0)*S.H)), w=S.W*s, h=S.H*s;
  let ox=A.x+A.w/2-(x0+x1)/2*w, oy=A.y+A.h/2-(y0+y1)/2*h;
  if(w>=A.w) ox=clamp(ox,A.x+A.w-w,A.x); if(h>=A.h) oy=clamp(oy,A.y+A.h-h,A.y);
  return {S,A,s,w,h,ox,oy,soilY:oy+S.soil*h,at:(u,v)=>[ox+u*w,oy+v*h]}; }
function artFaded(I){ if(I.f) return I.f; const c=document.createElement('canvas'); c.width=I.a.naturalWidth; c.height=I.a.naturalHeight; const x=c.getContext('2d');
  x.drawImage(I.a,0,0); x.globalCompositeOperation='destination-in'; const g=x.createLinearGradient(0,0,c.width,0);
  g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(0.08,'#000'); g.addColorStop(0.92,'#000'); g.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=g; x.fillRect(0,0,c.width,c.height); return I.f=c; }
/* the painting, and round it (if the page is wider) its tiny copy blown up, darker, its ground in line; false if not here yet */
function drawArt(F){ const I=artImg(F.S.key), A=F.A; if(!artOk(I.a)) return false;
  b.save(); b.beginPath(); b.roundRect(A.x,A.y,A.w,A.h,6); b.clip(); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high';
  const wide=F.w<A.w-1||F.h<A.h-1;
  if(wide&&artOk(I.s)){ const sb=Math.max(A.w/F.S.W,A.h/F.S.H), wb=F.S.W*sb, hb=F.S.H*sb, oyb=clamp(F.soilY-F.S.soil*hb,A.y+A.h-hb,A.y);
    b.drawImage(I.s,A.x+A.w/2-wb/2,oyb,wb,hb); b.fillStyle='rgba(4,6,20,.3)'; b.fillRect(A.x,A.y,A.w,A.h); }
  b.drawImage(F.w<A.w-1?artFaded(I):I.a,F.ox,F.oy,F.w,F.h);
  b.restore(); return true; }
/* light along a grown line: a thin glowing vein over the painted wood */
function vein(P,col,a,w=2.2){ const N=18; b.save(); b.globalCompositeOperation='lighter'; b.lineCap='round'; b.strokeStyle=col;
  for(const [lw,al] of [[w*3,0.18],[w,0.7]]){ b.globalAlpha=a*al; b.lineWidth=lw; b.beginPath(); for(let i=0;i<=N;i++){ const [x,y]=cubicAt(P,i/N); i?b.lineTo(x,y):b.moveTo(x,y); } b.stroke(); }
  b.restore(); }
/* a line of a painting's, on the page: a cubic curve, or a path through its points */
const artLine=(F,L)=>{ const P=L.map(([u,v])=>F.at(u,v)); return L.path?asPath(P):P; };

/* ---------- a friend's tree on the page ---------- */
const TREE_T={b:[0.3,0.53,0.76,1],r:[0.38,0.68,0.98]};
const treeArea=P=>({x:P.x+8,y:P.y+(cardMode()?66:92),w:P.w-16,h:P.h-(cardMode()?66:92)-82});
const treeFit=P=>artFit(TREE_ART.tree,treeArea(P));
function treeLay(P,id,F0){ const F=F0||camView(treeFit(P),TCAM), S=F.S;
  return treeNodes(id).map(x=>{ const C=artLine(F,S[x.line][x.li]), [px,py]=cubicAt(C,TREE_T[x.line][x.i]); return {x,px,py}; }); }
const treeSel=id=>{ const L=treeNodes(id); let s=L.find(x=>x.id===sys.tnode); if(!s){ s=(pruning()?L.find(x=>!pruneWhy(id,x)):L.find(x=>!whyNot(id,x)))||L[0]; sys.tnode=s&&s.id; } return s; };
function drawTreePage(){
  const card=cardMode(), P=sysPage(), T=SYSW.tab, I=SYSW.info, id=whoId(), A=treeArea(P), s=TREE_SEASON[season()]||TREE_SEASON.spring, sel=treeSel(id); let lay=treeLay(P,id);
  if(card) drawCards(b);
  rpgWin(P); { const B0=sysBackBtn(), J=B0?{...I,h:B0.y-6-I.y}:I; rpgWin(J); if(B0) rpgWin(B0); drawSysTabs(T); drawSysInfo(J); }
  if(!card) portraitBox(id,P.x+12,P.y+10,64,76);
  if(!sys.trCam){ camReset(TCAM); sys.trCam=1; } treeCamTick(P,id);
  const Fa=camView(treeFit(P),TCAM), S=Fa.S, C=L=>artLine(Fa,L), soilY=Fa.soilY, tree=treeOf(id);
  if(!drawArt(Fa)) nightPage(A,(soilY-A.y)/A.h);
  lay=treeLay(P,id);
  b.save(); b.beginPath(); b.roundRect(A.x,A.y,A.w,A.h,6); b.clip();                    /* (zoomed in, what's past the page's edge stays there) */
  /* the tree leafs out as it's grown (86-tree-leaves.js), and light rises from the roots through all that's grown */
  const LS=treeLeaves(id,Fa,A), leafy=LS&&LS.full||0;
  S.r.forEach((L,li)=>{ const k=treeNodes(id).filter(x=>x.line==='r'&&x.li===li&&tree[x.id]).length; if(k){ vein(C(L),'#ffd8a0',LS&&LS.r[li].k?0.42:0.3+0.1*k); pulses(C(L),'#ffd8a0',2,0.22,true,0.6); } });
  const trunk=C(S.trunk); vein(trunk,s.b.slice(0,7),0.3+0.2*leafy,2.2+0.8*leafy); if(leafy) for(let i=0;i<5;i++) lite(...cubicAt(trunk,0.1+i*0.2),Fa.w*0.035,'#fff2c0',0.34*leafy*(0.75+0.25*Math.sin(performance.now()/700-i*1.3))); pulses(trunk,s.b.slice(0,7),3+Math.round(3*leafy),0.18,false,0.8);
  S.b.forEach((L,li)=>{ const k=treeNodes(id).filter(x=>x.line==='b'&&x.li===li&&tree[x.id]).length, col=k&&TREES[id].branches[li].col; if(k){ vein(C(L),col,(0.25+0.15*k)*(LS?0.5:1),LS?1.6:2.2); pulses(C(L),col,2,0.25,false,LS?0.45:0.7); } });
  treeLeafFall(id,Fa,LS);
  motes(A,22,s.a.slice(0,7));
  const pr=pruning();
  lay.forEach(({x,px,py})=>{ const st=tree[x.id]?'got':pr||whyNot(id,x)?'shut':'open'; if(LS&&x.line==='b'&&tree[x.id]) leafShade(px,py,(x.kind==='fruit'?11:8.5)*(card?1:0.8)); orb(px,py,x.kind,st,x.col,x===sel,card?1:0.8,x.line==='b'&&tree[x.id]&&LS?0.45:1); if(pr&&!pruneWhy(id,x)) pruneRing(px,py,(x.kind==='fruit'?15:12.5)*(card?1:0.8)); burstAt(px,py,x.col,x.id); });
  b.restore();
  drawTreeCursor();
  /* the chosen one, in words, below */
  const F={x:P.x+6,y:P.y+P.h-78,w:P.w-12,h:74}; nightWin(F); const why=sel&&(pr?pruneWhy(id,sel):whyNot(id,sel)), BT={x:F.x+F.w-100,y:F.y+F.h-28,w:90,h:21};
  if(sel){ b.fillStyle=pr?(why?'rgba(10,15,42,.5)':'rgba(255,140,120,.28)'):tree[sel.id]?'rgba(143,224,122,.2)':why?'rgba(10,15,42,.5)':'rgba(255,214,110,.25)'; b.beginPath(); b.roundRect(BT.x,BT.y,BT.w,BT.h,5); b.fill(); }
  blit();
  TAB_WORDS(T)(); drawSysInfoText(sysBackBtn()?{...I,h:sysBackBtn().y-6-I.y}:I);
  const k=card?1:0.82;
  const sp=sproutsOf(id), rg=grownOn(id,'r'), bg=grownOn(id,'b'), many=memberOrder().length>1;
  if(card){ WS(pr?"Gerald's Pruning":"Skill Tree",P.x+16,P.y+34,22,pr?'#ffc0b0':'#f4f6ff','left',true); WS(pr?PARTY_INFO[id].name+"'s tree  ·  "+PRUNE_COST+"c a cut":PARTY_INFO[id].name+"'s tree  ·  "+SEASON_NAME[season()],P.x+16,P.y+58,13.5,'#ffe08a');
    if(many) WS(HT("◀  ▶  or tap the cards","◀  ▶"),P.x+P.w-14,P.y+30,13,'#c8d4ff','right',true); }
  else { WS(PARTY_INFO[id].name,P.x+86,P.y+30,20*k,'#f4f6ff','left',true); WS("Skill Tree"+(many?"   ◀ ▶":""),P.x+86,P.y+52,13*k,'#ffe08a'); }
  WS("🌱 "+sp+" Sprout"+(sp===1?"":"s"),P.x+P.w-16,P.y+(card?58:74),14*k,'#b8f0a0','right',true);
  lay.forEach(({x,px,py})=>inRect(A,px,py)&&T_(GLYPH[x.kind]||"",px,py+4*k,10*k,tree[x.id]?'rgba(42,26,48,.7)':'rgba(200,210,255,.4)'));
  if(!sel) WSfit("Nothing left to grow. "+PARTY_INFO[id].name+"'s as good as she gets.",F.x+F.w/2,F.y+42,F.w-20,15*k,'#f4f6ff','center',true);
  if(sel){ const tw=TW(sel.branch,wpx(14.5*k),true); WSfit(sel.name,F.x+12,F.y+22,F.w-36-tw,15*k,'#f4f6ff','left',true); WS(sel.branch,F.x+F.w-12,F.y+22,14.5*k,sel.col,'right',true);
    const DL=wideLines((sel.say?sel.say+"  ":"")+fxWords(sel.fx),12.5*k,F.w-130), first=sel.say?wideLines(sel.say,12.5*k,F.w-130).length:0;
    treeRoll('t:'+id+':'+sel.id,DL,2,F.x+12,F.y+42,F.w-130,16,(ln,y)=>WS(ln,F.x+12,y,12.5*k,'#c8d4ff'));
    const bx=BT.x+BT.w/2, by=BT.y+BT.h/2+4.5;
    if(pr) WSfit(why?"":HT("Tap: cut","Cut")+" · "+PRUNE_COST+"c",bx,by,BT.w-6,11*k,'#ffb0a0','center',true);
    else WSfit(tree[sel.id]?"Grown":why?nodeCost(sel)+" Sprout"+(nodeCost(sel)>1?"s":""):HT("Tap: grow","Grow")+" · "+nodeCost(sel),bx,by,BT.w-6,11*k,tree[sel.id]?'#b8f0a0':why?'#7c84b0':'#ffe08a','center',true); }
  if(G.msgT>0) WSfit(G.msg,A.x+A.w/2,A.y+16,A.w-20,12.5*k,'#ffe08a','center');
  else if(pr&&!IS_TOUCH) WS(sideBtn('square','opt')+"The Heartwood",A.x+A.w-8,soilY+16,11*k,'#ffc0b0','right');
}
/* The left stick's cursor (the user, Dec 17): it moves freely over the tree (TCUR_SPEED page px a ms at full tilt), and the
   nearest node within TCUR_SNAP is picked; shown while it's in use (TCUR_SHOW after the last move), gone once the D-pad
   or a key moves the pick. */
const TCUR={on:false,x:0,y:0,t:0}, TCUR_SPEED=0.32, TCUR_SNAP=30, TCUR_SHOW=3000;
const treePageNow=()=>G.scene==='sys'&&!!sys&&sys.focus==='list'&&['Skill Tree','Heartwood'].includes(sysTab())&&!modal();
function treeStick(sx,sy,amp,dt){
  const P=sysPage(), hw=sysTab()==='Heartwood', A=hw?hwArea(P):treeArea(P);
  const pts=hw?hwLay(P).out.filter(o=>!o.emb).map(o=>({key:hwKeyOf(o),px:o.px,py:o.py})):treeLay(P,whoId()).map(o=>({key:o.x.id,px:o.px,py:o.py}));
  if(!TCUR.on){ const c=pts.find(o=>o.key===(hw?sys.hnode:sys.tnode))||pts[0]; TCUR.x=c?c.px:A.x+A.w/2; TCUR.y=c?c.py:A.y+A.h/2; TCUR.on=true; }
  const m=Math.hypot(sx,sy)||1; TCUR.x=clamp(TCUR.x+sx/m*amp*TCUR_SPEED*dt,A.x+4,A.x+A.w-4); TCUR.y=clamp(TCUR.y+sy/m*amp*TCUR_SPEED*dt,A.y+4,A.y+A.h-4); TCUR.t=performance.now();
  let best=null, bd=TCUR_SNAP; pts.forEach(o=>{ const d=Math.hypot(o.px-TCUR.x,o.py-TCUR.y); if(d<bd){ bd=d; best=o; } });
  if(best){ if(hw){ if(sys.hnode!==best.key) HWV.want=true; sys.hnode=best.key; } else { if(sys.tnode!==best.key) TCAM.want=true; sys.tnode=best.key; } }
}
function drawTreeCursor(){
  if(!TCUR.on) return; const age=performance.now()-TCUR.t; if(age>TCUR_SHOW){ TCUR.on=false; return; }
  const a=Math.min(1,(TCUR_SHOW-age)/500), x=TCUR.x, y=TCUR.y, t=performance.now()/1000;
  lite(x,y,16,'#fff4c8',0.5*a); b.save(); b.globalAlpha=a; b.strokeStyle='#ffe08a'; b.lineWidth=1.8; b.beginPath(); b.arc(x,y,7+Math.sin(t*6)*0.8,0,TAU); b.stroke();
  b.restore();
}
/* the window under a tree, in the night's colours (not the menus' blue) */
function nightWin(F){ b.save(); const g=b.createLinearGradient(0,F.y,0,F.y+F.h); g.addColorStop(0,'#141c48'); g.addColorStop(0.6,'#0c1830'); g.addColorStop(1,'#0a2a2c');
  b.fillStyle=g; b.beginPath(); b.roundRect(F.x+1,F.y+1,F.w-2,F.h-2,6); b.fill(); b.lineWidth=1.6; b.strokeStyle='rgba(150,235,215,.6)'; b.stroke();
  b.lineWidth=1; b.strokeStyle='#05060f'; b.beginPath(); b.roundRect(F.x-0.5,F.y-0.5,F.w+1,F.h+1,7); b.stroke(); b.restore();
  lite(F.x+F.w*0.3,F.y,F.w*0.3,'#3affc8',0.08); }
/* lines that don't all fit: the rest roll up after a moment, as in a fight (SCROLL_WAIT, SCROLL_LINE) */
const TROLL={key:null,t0:0};
function treeRoll(key,lines,vis,x,y,w,lh,draw){
  if(lines.length<=vis){ lines.forEach((ln,i)=>draw(ln,y+i*lh)); return; }
  if(TROLL.key!==key){ TROLL.key=key; TROLL.t0=TROLL.seen=performance.now(); TROLL.rest=0; }
  const n=lines.length-vis, span=SCROLL_WAIT*2+n*SCROLL_LINE, now=performance.now(), dt=now-TROLL.seen; TROLL.seen=now; let t=(now-TROLL.t0)%span; { const h=rollHand(TROLL,t,n*SCROLL_LINE,dt); if(h!==t){ t=Math.max(0,h); TROLL.t0=now-t; } }
  const k=clamp((t-SCROLL_WAIT)/SCROLL_LINE,0,n), i0=Math.floor(k), f=k-i0, e=i0+f*f*(3-2*f);
  clipTo(m,x,y-lh+2,w,lh*vis+3); m.globalAlpha=Math.min(1,0.15+t/250,(span-t)/250+0.15);
  lines.forEach((ln,i)=>{ if(i>e-1&&i<e+vis) draw(ln,y+(i-e)*lh); }); m.globalAlpha=1; unclip(m);
}
/* a glyph in the middle of a node (T, but on its own as the words of a node) */
const T_=(t,x,y,s,col)=>T(t,x,y,wpx(s),col,'center',true);
/* moving about the tree: to the nearest node that way */
function nearestFrom(L,cur,dx,dy){ let best=null, bd=1e9;
  L.forEach(o=>{ if(o===cur) return; const vx=o.px-cur.px, vy=o.py-cur.py, along=vx*dx+vy*dy; if(along<=4) return; const side=Math.abs(vx*dy-vy*dx), d=along+side*2.2; if(d<bd){ bd=d; best=o; } }); return best; }
/* Gerald offers to prune, once anything's grown */
const prunable=()=>Object.keys(TREES).some(id=>member(id)&&grownCount(id)>0)||Object.keys(hwRoots()).length>0;
function askPrune(who){
  askFolk(who,{title:"Some pruning?",sub:"\"Cut it back and it grows back right.\"",
    answers:[{name:"A friend's tree ("+PRUNE_COST+"c a cut)",say:["Let's have a look at it, then.",{run:()=>openPrune('Skill Tree')}]},
      {name:"The Heartwood ("+PRUNE_COST*PRUNE_HW+"c a cut)",say:["The old tree? Careful work, that. Costs a bit more.",{run:()=>openPrune('Heartwood')}]},
      {name:"Not today",say:"Suit yourself. A good tree knows when it's ready."}].filter(a=>hwPlanted()||!/Heartwood/.test(a.name)),
    none:"Suit yourself. A good tree knows when it's ready."}); }
/* The arrows and D-pad (the user, Dec 17): up and down go along the line it's on, toward a branch's tip or a root's end,
   down from a branch's first node to the first node of the root below it and back up again; left and right go to the
   line beside it at the same place (past the last, the next friend). The left stick moves a cursor instead (treeStick). */
function treeStepNode(id,x,k){
  const N=treeNodes(id), at=(line,li,i)=>N.find(q=>q.line===line&&q.li===li&&q.i===i), lines=line=>line==='b'?TREES[id].branches.length:TREES[id].roots.length;
  if(isUp(k)) return x.line==='b'?at('b',x.li,x.i+1):x.i>0?at('r',x.li,x.i-1):at('b',x.li,0);
  if(isDown(k)) return x.line==='b'?(x.i>0?at('b',x.li,x.i-1):at('r',x.li,0)):at('r',x.li,x.i+1);
  const d=isLeft(k)?-1:1, li=x.li+d; if(li<0||li>=lines(x.line)) return at(x.line,x.li,x.i+1);     /* (past the outermost line: on along it) */
  const len=N.filter(q=>q.line===x.line&&q.li===li).length; return at(x.line,li,Math.min(x.i,len-1));
}
function treeKey(k){
  const id=whoId(), L=treeLay(sysPage(),id), cur=L.find(o=>o.x.id===sys.tnode)||L[0];
  if(!cur&&(isUp(k)||isDown(k)||isOk(k))) return;                     /* (Dizzy: no tree of her own) */
  if(!cur&&(isLeft(k)||isRight(k))){ stepWho(isLeft(k)?-1:1); return; }
  if(isUp(k)||isDown(k)||isLeft(k)||isRight(k)){ TCUR.on=false; const nx=treeStepNode(id,cur.x,k);
    if(nx){ sys.tnode=nx.id; TCAM.want=true; } return; }
  if(isBack(k)&&TCAM.want){ TCAM.want=false; return; }                 /* (back: first the whole tree again) */
  if(isOk(k)){ if(pruning()) pruneNode(id,cur.x); else growNode(id,cur.x); return; }
  if(k==='q'||k==='e'){ stepWho(k==='q'?-1:1); return; }
  if(k==='o'){ if(pruning()) pruneSwap(); else say(PRUNER+" in town can prune "+PARTY_INFO[id].name+"'s tree: Sprouts back, "+PRUNE_COST+"c a cut."); return; }
  if(pruning()&&(isBack(k)||k==='m')){ pruneClose(); return; }
  if(isBack(k)) sys.focus='who'; else if(k==='m') G.scene='world';
}
function treeTouch(x,y){ const id=whoId(), P=sysPage(), L=treeLay(P,id);
  if(!cardMode()&&y<P.y+90){ stepWho(x<P.x+P.w/2?-1:1); return; }
  let best=null, bd=22; L.forEach(o=>{ if(!inRect(treeArea(P),o.px,o.py)) return; const d=Math.hypot(o.px-x,o.py-y); if(d<bd){ bd=d; best=o; } });
  const act=x0=>pruning()?pruneNode(id,x0):growNode(id,x0);
  if(best){ if(sys.tnode===best.x.id) act(best.x); else { sys.tnode=best.x.id; TCAM.want=true; } return; }
  const F={x:P.x+P.w-132,y:P.y+P.h-50,w:120,h:40}; if(inRect(F,x,y)){ const s=treeSel(id); if(s) act(s); } }

/* ---------- the Heartwood's page ---------- */
const hwArea=P=>({x:P.x+8,y:P.y+62,w:P.w-16,h:P.h-62-82});
/* the painting by the page's shape: the wide one, or the tall one on a phone held upright */
const hwFit=P=>{ const A=hwArea(P); return artFit(A.w/A.h>1.15?TREE_ART.hw:TREE_ART.hwp,A); };
/* where each branch and root runs: branches fan out from the fork through the crown, roots spread below */
/* The trees' camera (the user, Dec 17): a page opens on the whole tree; the first move to another node (keys, stick or
   tap) eases in (its zoom) and from then follows the node picked, the painting kept filling the page; back eases out
   again before leaving. The nodes stay their size, so they're smaller against the tree. A camera's u,v: where it
   looks, in fractions of the painting; z: how close. */
const TREE_ZOOM=1.8, HW_ZOOM=2.6, CAM_MS=240;
const HWV={z:1,u:0.5,v:0.5,want:false,t:0,zoom:HW_ZOOM}, TCAM={z:1,u:0.5,v:0.5,want:false,t:0,zoom:TREE_ZOOM};
function camReset(V){ V.z=1; V.want=false; V.t=0; }
const hwCamReset=()=>camReset(HWV);
function camView(F0,V){ const z=V.z; if(z<1.001) return F0;
  const A=F0.A, S=F0.S, w=F0.w*z, h=F0.h*z, k=Math.min(1,(z-1)/(V.zoom-1));
  let ox=A.x+A.w/2-V.u*w, oy=A.y+A.h/2-V.v*h;
  ox=w>=A.w?clamp(ox,A.x+A.w-w,A.x):A.x+(A.w-w)/2; oy=h>=A.h?clamp(oy,A.y+A.h-h,A.y):A.y+(A.h-h)/2;
  ox=F0.ox+(ox-F0.ox)*k; oy=F0.oy+(oy-F0.oy)*k;
  return {...F0,s:F0.s*z,w,h,ox,oy,soilY:oy+S.soil*h,at:(u,v)=>[ox+u*w,oy+v*h]}; }
const hwView=F0=>camView(F0,HWV);
/* once a frame, from the page: ease toward the node picked (sel: its place with the whole tree in view); the stick's
   cursor rides along with the painting */
function camTick(V,F0,sel){ const now=performance.now(), dt=V.t?Math.min(60,now-V.t):0; V.t=now; const before=camView(F0,V), e=1-Math.exp(-dt/CAM_MS);
  if(sel){ const u=(sel[0]-F0.ox)/F0.w, v=(sel[1]-F0.oy)/F0.h; if(V.z<1.01){ V.u=u; V.v=v; } else { V.u+=(u-V.u)*e; V.v+=(v-V.v)*e; } }
  V.z+=((V.want?V.zoom:1)-V.z)*e; if(Math.abs(V.z-1)<0.002&&!V.want) V.z=1;
  const after=camView(F0,V);
  if(TCUR.on){ TCUR.x=after.ox+(TCUR.x-before.ox)/before.w*after.w; TCUR.y=after.oy+(TCUR.y-before.oy)/before.h*after.h; } }
function hwCamTick(P){ const F0=hwFit(P), s=hwSelOf(hwLay(P,F0)); camTick(HWV,F0,s&&[s.px,s.py]); }
function treeCamTick(P,id){ const F0=treeFit(P), s=treeLay(P,id,F0).find(o=>o.x.id===sys.tnode); camTick(TCAM,F0,s&&[s.px,s.py]); }
function hwLay(P,F0){ const F=F0||hwView(hwFit(P)), S=F.S, A=F.A, n=HW_BRANCHES.length, [fx,fy]=S.fork, out=[], lines=[], at=([u,v])=>F.at(u,v);
  HW_BRANCHES.forEach((B,i)=>{ const [ex,ey]=along(S.ends,n>1?i/(n-1):0.5), sx=fx+(i-(n-1)/2)*0.008, sy=fy+0.01;
    const C=[[sx,sy],[sx+(ex-sx)*0.2,sy-(sy-ey)*0.6],[sx+(ex-sx)*0.65,ey+(sy-ey)*0.12],[ex,ey]].map(at); lines.push({kind:'b',B,C,i});
    out.push({emb:true,B,px:C[3][0],py:C[3][1]});
    B.goals.forEach((x,j)=>{ const [px,py]=cubicAt(C,0.3+0.56*j/Math.max(1,B.goals.length-1)); out.push({goal:x,B,px,py}); }); });
  const roots=hwRootNodes(), m=HW_ROOTS.length;
  HW_ROOTS.forEach((R,li)=>{ const C=asPath(S.roots[Math.round((m>1?li/(m-1):0.5)*(S.roots.length-1))].map(at)); lines.push({kind:'r',R,C,li});      /* (a root of its own each, as traced; more roots than traced share) */
    roots.filter(x=>x.li===li).forEach(x=>{ const [px,py]=cubicAt(C,[0.4,0.7,0.98][x.i]); out.push({root:x,px,py}); }); });
  const [cx,top]=F.at(fx,fy); return {A,F,out,lines,cx,top,sy:F.soilY}; }
const hwSelOf=L=>L.out.find(o=>(o.goal?o.goal.id+':'+o.B.k:o.root?o.root.id:'')===sys.hnode);
/* opening it: a slow fade out of the dark (HW_FADE), a sound of its own (sfx/heartwood.wav once it's recorded; till then a
   rising shimmer on the flute), and no ordinary melt (the user, Dec 17) */
const HW_FADE=2000;                     /* (2 s with its own sound: the user, Dec 17) */
function hwOpened(){ if(typeof melt!=='undefined') melt=null; sys.hwT=performance.now(); hwCamReset();
  if(!(sfxAt('hw_open')>0)&&AC){ const t0=AC.currentTime; [9,13,16,21,25,28].forEach((n,i)=>flute(n,t0+i*0.13,1.4-i*0.12,0.35)); } }
function hwFadeOver(){ const k=(performance.now()-(sys.hwT||0))/HW_FADE; if(k>=1) return; m.save(); m.setTransform(1,0,0,1,0,0); m.fillStyle='rgba(2,3,10,'+(1-k*k*(3-2*k))+')'; m.fillRect(0,0,cv.width,cv.height); m.restore(); }
function drawHeartwoodPage(){
  if(!sys.hwT) hwOpened(); hwCamTick(sysPage());
  const P=sysPage(), T=SYSW.tab, I=SYSW.info, L=hwLay(P), A=L.A, s=TREE_SEASON[season()]||TREE_SEASON.spring, stage=heartwoodStage();
  const pr=pruning();
  let sel=hwSelOf(L); if(!sel){ sel=(pr&&L.out.find(o=>o.root&&!hwPruneWhy(o.root)))||L.out.find(o=>o.root&&!hwWhyNot(o.root))||L.out.find(o=>o.goal&&!goalDone(o.goal))||L.out.find(o=>!o.emb); sys.hnode=sel&&(sel.goal?sel.goal.id+':'+sel.B.k:sel.root.id); }
  rpgWin(P); { const B0=sysBackBtn(), J=B0?{...I,h:B0.y-6-I.y}:I; rpgWin(J); if(B0) rpgWin(B0); drawSysTabs(T); drawSysInfo(J); }
  if(!drawArt(L.F)) nightPage(A,(L.sy-A.y)/A.h);
  b.save(); b.beginPath(); b.roundRect(A.x,A.y,A.w,A.h,6); b.clip();                    /* (zoomed in, what's past the page's edge stays there) */
  /* an aura in the crown, brighter as it grows; light runs down every branch that's flourishing, down the trunk, out to the roots */
  lite(L.cx,L.top,A.w*(0.18+0.04*stage),'#8affd8',0.06+0.025*stage);
  L.lines.filter(l=>l.kind==='r').forEach(l=>{ const k=hwRootNodes().filter(x=>x.li===l.li&&hwRoots()[x.id]).length; if(k){ vein(l.C,l.R.col,0.25+0.15*k); pulses(l.C,l.R.col,2,0.2,false,0.3+0.25*k); } });
  const trunk=[[L.cx,L.sy+4],[L.cx-4,L.sy-(L.sy-L.top)*0.35],[L.cx+4,L.top+(L.sy-L.top)*0.3],[L.cx,L.top]]; pulses(trunk,'#c8fff0',4,0.25,true,0.5+0.08*stage);
  L.lines.filter(l=>l.kind==='b').forEach(l=>{ const d=l.B.goals.filter(goalDone).length, f=d/l.B.goals.length; if(d){ vein(l.C,l.B.col,0.15+0.5*f); pulses(l.C,l.B.col,1+d,0.22,true,0.4+0.6*f); } });
  motes(A,30,s.a.slice(0,7));
  L.out.forEach(o=>{ const on=o===sel;
    /* (what's not reached yet is small and faint, so the painting shows through) */
    if(o.emb){ const d=o.B.goals.filter(goalDone).length, all=d===o.B.goals.length; b.save(); orb(o.px,o.py,'emblem',all?'got':d?'open':'shut',o.B.col,false,WIDE?0.7:0.55); b.restore(); return; }
    if(o.goal){ const got=goalDone(o.goal); b.save(); orb(o.px,o.py,'bloom',got?'got':'shut',o.B.col,on,(WIDE?0.8:0.62)*(got||on?1:0.85)); b.restore(); return; }
    { const st=hwRoots()[o.root.id]?'got':pr||hwWhyNot(o.root)?'shut':'open'; b.save(); orb(o.px,o.py,'leaf',st,o.root.col,on,(WIDE?0.85:0.68)*(st==='shut'&&!on?0.85:1)); b.restore(); } if(pr&&!hwPruneWhy(o.root)) pruneRing(o.px,o.py,12*(WIDE?0.9:0.7)); burstAt(o.px,o.py,o.root.col,o.root.id); });
  b.restore();
  drawTreeCursor();
  const F={x:P.x+6,y:P.y+P.h-78,w:P.w-12,h:74}; nightWin(F); const BT={x:F.x+F.w-100,y:F.y+F.h-28,w:90,h:21};
  if(sel&&sel.goal){ const x=sel.goal, h=Math.min(goalHave(x),goalNeed(x)); gauge(F.x+12,F.y+40,F.w-160,6,h,goalNeed(x),'#f0c84a','#fff0b0'); }
  if(sel&&sel.root){ const got=hwRoots()[sel.root.id], why=pr?hwPruneWhy(sel.root):hwWhyNot(sel.root); b.fillStyle=pr?(why?'rgba(10,15,42,.5)':'rgba(255,140,120,.28)'):got?'rgba(143,224,122,.2)':why?'rgba(10,15,42,.5)':'rgba(255,214,110,.25)'; b.beginPath(); b.roundRect(BT.x,BT.y,BT.w,BT.h,5); b.fill(); }
  blit();
  TAB_WORDS(T)(); drawSysInfoText(sysBackBtn()?{...I,h:sysBackBtn().y-6-I.y}:I);
  const k=WIDE?1:0.82;
  WS(pr?"Gerald's Pruning":"The Heartwood",P.x+16,P.y+32,22*k,pr?'#ffc0b0':'#f4f6ff','left',true); WS(HW_STAGES[stage][1],P.x+16,P.y+54,13*k,'#a8ffe8');
  if(stage<HW_STAGES.length-1){ const left=HW_STAGES[stage+1][0]-hwGrownN(), x0=P.x+22+TW(HW_STAGES[stage][1],wpx(13*k));      /* (how far to the next: a few dim words) */
    const wants=(left>0?["·  "+left+" more root"+(left===1?"":"s")+" to grow"]:[]).concat(GATES_OFF?[]:stageNeeds(stage+1).map(n=>"·  "+(n.goal?goalName(hwGoals().find(x=>x.id===n.goal)):n.have()+"/"+n.need+" "+n.t)));
    wants.forEach((t,i)=>{ if(WIDE&&!i) WS(t,x0,P.y+54,11.5*k,'rgba(225,255,245,.72)'); else WS(t,WIDE?x0:P.x+16,P.y+54+15*k*(WIDE?i:i+1),11.5*k,'rgba(225,255,245,.72)'); }); }
  WS("✦ "+starloam()+" Starloam",P.x+P.w-16,P.y+(WIDE?32:54),15*k,'#e8d0ff','right',true);
  L.out.forEach(o=>{ if(o.emb&&inRect(A,o.px,o.py)){ const all=o.B.goals.every(goalDone); T_(GLYPH[o.B.glyph]||"✦",o.px,o.py+3.5*k,9.5*k,all?'rgba(26,16,48,.7)':'rgba(200,210,255,.45)'); } });
  if(pr){ WS("The Heartwood's roots  ·  "+PRUNE_COST*PRUNE_HW+"c a cut",A.x+8,L.sy+16,11.5*k,'#ffc0b0','left'); if(!IS_TOUCH) WS(sideBtn('square','opt')+"Friends' trees",A.x+A.w-8,L.sy+16,11*k,'#ffc0b0','right'); }
  const label=(name,br,col)=>{ const tw=TW(br,wpx(14.5*k),true); WSfit(name,F.x+12,F.y+22,F.w-36-tw,15*k,'#f4f6ff','left',true); WS(br,F.x+F.w-12,F.y+22,14.5*k,col,'right',true); };
  if(sel&&sel.goal){ const x=sel.goal, done=goalDone(x);
    label(goalName(x),"Branch of "+sel.B.name,sel.B.col);
    WS(done?"Reached!":Math.min(goalHave(x),goalNeed(x)).toLocaleString()+" / "+goalNeed(x).toLocaleString(),F.x+F.w-140,F.y+46,12.5*k,done?'#b8f0a0':'#f4f6ff','left',true);
    WS("+"+x.loam+" Starloam",F.x+12,F.y+64,12*k,'#e8d0ff'); }
  else if(sel&&sel.root){ const x=sel.root, got=hwRoots()[x.id], why=pr?hwPruneWhy(x):hwWhyNot(x), bx=BT.x+BT.w/2, by=BT.y+BT.h/2+4.5;
    label(x.name,x.branch,x.col);
    treeRoll('h:'+x.id,wideLines((x.say?x.say+"  ":"")+fxWords(x.fx),12.5*k,F.w-130),2,F.x+12,F.y+42,F.w-130,16,(ln,y)=>WS(ln,F.x+12,y,12.5*k,'#c8d4ff'));
    if(pr) WSfit(why?"":"Cut · "+PRUNE_COST*PRUNE_HW+"c",bx,by,BT.w-6,11*k,'#ffb0a0','center',true);
    else WSfit(got?"Grown":why?x.cost+" Starloam":"Grow · "+x.cost+" ✦",bx,by,BT.w-6,11*k,got?'#b8f0a0':why?'#7c84b0':'#ffe08a','center',true); }
  if(G.msgT>0) WSfit(G.msg,A.x+A.w/2,A.y+14,A.w-20,12.5*k,'#ffe08a','center');
  hwFadeOver();
}
/* the Heartwood's the same: up toward a branch's emblem or down a root, down from a branch's first goal into the root
   below it, left and right to the branch or root beside it */
const hwKeyOf=o=>o.goal?o.goal.id+':'+o.B.k:o.root.id;
function hwStepNode(L,cur,k){
  const nB=HW_BRANCHES.length, nR=HW_ROOTS.length, goal=(bi,j)=>{ const B=HW_BRANCHES[bi]; return B&&B.goals[j]&&L.out.find(o=>o.goal===B.goals[j]); }, root=(li,i)=>L.out.find(o=>o.root&&o.root.li===li&&o.root.i===i);
  if(cur.goal){ const bi=HW_BRANCHES.indexOf(cur.B), j=cur.B.goals.indexOf(cur.goal);
    if(isUp(k)) return goal(bi,j+1); if(isDown(k)) return j>0?goal(bi,j-1):root(Math.round(bi*(nR-1)/Math.max(1,nB-1)),0);
    const b2=bi+(isLeft(k)?-1:1); return b2>=0&&b2<nB?goal(b2,Math.min(j,HW_BRANCHES[b2].goals.length-1)):goal(bi,j+1); }
  const li=cur.root.li, i=cur.root.i;
  if(isDown(k)) return root(li,i+1); if(isUp(k)) return i>0?root(li,i-1):goal(Math.round(li*(nB-1)/Math.max(1,nR-1)),0);
  const l2=li+(isLeft(k)?-1:1); return l2>=0&&l2<nR?root(l2,Math.min(i,HW_ROOTS[l2].nodes.length-1)):root(li,i+1);
}
function hwKey(k){ const L=hwLay(sysPage()), pts=L.out.filter(o=>!o.emb), cur=hwSelOf(L)||pts[0];
  if(isUp(k)||isDown(k)||isLeft(k)||isRight(k)){ TCUR.on=false; const nx=hwStepNode(L,cur,k); if(nx){ sys.hnode=hwKeyOf(nx); HWV.want=true; } return; }
  if(isBack(k)&&HWV.want){ HWV.want=false; return; }                 /* (back: first the whole tree again) */
  if(k==='o'&&pruning()){ pruneSwap(); return; }
  if(pruning()&&(isBack(k)||k==='m')){ pruneClose(); return; }
  if(isOk(k)){ if(cur.root){ if(pruning()) hwPrune(cur.root); else hwGrow(cur.root); } else say(goalDone(cur.goal)?"Reached: its light runs down to the roots.":"Not yet: "+Math.min(goalHave(cur.goal),goalNeed(cur.goal))+" of "+goalNeed(cur.goal)+"."); return; }
  if(isBack(k)) sys.focus='tabs'; else if(k==='m') G.scene='world';
}
function hwTouch(x,y){ const L=hwLay(sysPage()); let best=null, bd=20; L.out.forEach(o=>{ if(o.emb||!inRect(L.A,o.px,o.py)) return; const d=Math.hypot(o.px-x,o.py-y); if(d<bd){ bd=d; best=o; } });
  if(!best) return; const key=best.goal?best.goal.id+':'+best.B.k:best.root.id; if(sys.hnode===key&&best.root){ if(pruning()) hwPrune(best.root); else hwGrow(best.root); } else { sys.hnode=key; HWV.want=true; } }

/* ---------- the Heartwood in the garden (Dec 17, 2026) ----------
   It grows in the clearing at the top of the garden (GARDEN.heartwood, garden px of its foot), one picture a stage
   (heartwoodStage, 0-5, and HW_LAST, its last, after the ending: the art folder's maps/garden/heartwood <n> <name>, by tools/build_heartwood.py into
   assets/sprites/heartwood.webp and HEARTWOOD_ART). Drawn in step with everyone by its foot, so she's behind its
   crown and in front of its trunk; round its trunk is solid (HW_FOOT); after dark it glows
   (heartwoodLights). When it reaches a new stage it shows the next time she's in the garden: the old picture
   fades into the new one over HW_GROW_MS, with a chime and a word (G.hw.shown: the stage last shown, saved). */
const IMG_HEARTWOOD=new Image(), IMG_HW_PARTS=new Image(); let hwImgWanted=false;
/* HW_FOOT: what's solid a stage, an oval round its trunk's base and its roots (rx, ry, and dy: how far its middle is below the foot, above it if less than 0;
   garden px; the user, Dec 17: the bigger trees' trunks stand behind their foot, on their root plate) */
const HW_FOOT=[[20,8,0],[20,8,0],[18,7,-4],[33,12,-4],[72,21,-8],[88,27,-4],[118,34,-6]], HW_GROW_MS=2600;      /* (its whole root plate, nearly: she doesn't walk on its roots, the user, Dec 17) */
/* the plain tree or one with a thin dark line round its trunk and leaves (the user's to try: Settings > Special Effects >
   Heartwood outline, kept in this browser, kgs-hwline) */
let HW_LINE=true;                      /* (always: the user's pick, Dec 17; its Settings switch is gone) */
const hwSheet=()=>'assets/sprites/heartwood'+(HW_LINE?'_line':'')+'.webp';
function setHwLine(on){ HW_LINE=!!on; try{ localStorage.setItem('kgs-hwline',HW_LINE?'1':'0'); }catch(e){} if(hwImgWanted) fetchImg(hwSheet(),IMG_HEARTWOOD); }
let hwGrowAnim=null;                   /* {from, to, t} while it grows */
/* ?hwstage=1..7 in the address shows that stage (the 7th: after the ending), to look at each (nothing grows meanwhile) */
const HW_TEST=(n=>n>=1&&n<=7?n-1:null)(+new URLSearchParams(location.search).get('hwstage'));
/* what's solid, from its parts (the user, Dec 17: she's never on its roots or its own ground): every garden px its base
   covers in its picture, and its trunk's foot below the top of its base, grown by HW_ROOM (her feet's room: across,
   behind, in front); until its parts have loaded, the oval (HW_FOOT) */
const HW_ROOM=[6,4,4], HWSOLID={};
/* (and nothing further back than HW_BACK garden px above its foot, so there's a way round behind it, between its trunk
   and the ring's back stones: the user, Dec 17; its ground's far side is hidden by its trunk anyway) */
const HW_BACK=[-99,-99,-8,-12,-22,-24,-28];
function hwSolidGrid(i){ if(HWSOLID[i]!==undefined) return HWSOLID[i]; if(!hwReady(IMG_HW_PARTS)) return null;
  const [sx,sy,w,h,fx,fy,k]=HEARTWOOD_ART[i], c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d');
  g.drawImage(IMG_HW_PARTS,sx,sy,w,h,0,0,w,h); const d=g.getImageData(0,0,w,h).data, lab=p=>Math.round(d[p*4]/80);
  let top=h; for(let p=0;p<w*h;p++) if(lab(p)===1){ top=Math.floor(p/w); break; }
  const [ax,ab,af]=HW_ROOM, x0=-Math.ceil(fx*k)-ax, y0=-Math.ceil(fy*k)-ab, GW=Math.ceil(w*k)+ax*2+2, GH=Math.ceil(h*k)+ab+af+2, on=new Uint8Array(GW*GH);
  const yb=Math.max(top,Math.ceil(fy+(HW_BACK[i]!==undefined?HW_BACK[i]:-99)/k));
  for(let y=yb;y<h;y++) for(let x=0;x<w;x++){ const v=lab(y*w+x); if(v!==1&&v!==2) continue;
    const gx=Math.floor((x-fx)*k)-x0, gy=Math.floor((y-fy)*k)-y0;
    for(let j=-ab;j<=af;j++) for(let q=-ax;q<=ax;q++){ const X=gx+q, Y=gy+j; if(X>=0&&Y>=0&&X<GW&&Y<GH) on[Y*GW+X]=1; } }
  return HWSOLID[i]={x0,y0,GW,GH,on}; }
function heartwoodSolid(x,y){
  if(typeof HEARTWOOD_ART==='undefined'||!GARDEN.heartwood||!hwPlanted()) return false;
  const S=hwSolidGrid(heartwoodShown());
  if(S){ const X=Math.floor(x-GARDEN.heartwood.x)-S.x0, Y=Math.floor(y-GARDEN.heartwood.y)-S.y0; return X>=0&&Y>=0&&X<S.GW&&Y<S.GH&&S.on[Y*S.GW+X]===1; }
  const [rx,ry,dy]=HW_FOOT[heartwoodShown()]||HW_FOOT[0], H=GARDEN.heartwood;
  return ((x-H.x)/rx)**2+((y-H.y-(dy||0))/ry)**2<1;
}
/* the stage on show (a new one waits until she's in the garden to grow into it) */
function heartwoodShown(){ if(HW_TEST!==null) return HW_TEST; const s=heartwoodStage(); if(G.hw&&G.hw.shown===undefined) G.hw.shown=s; return G.hw?G.hw.shown:s; }
function heartwoodTick(dt){
  if(!G.hw||HW_TEST!==null||G.area!=='garden'||G.indoors) return;
  if(hwGrowAnim){ if(G.scene==='world'||G.scene==='story'){ hwGrowAnim.t+=dt; if(hwGrowAnim.t>=HW_GROW_MS) hwGrowAnim=null; } return; }
  if(G.scene!=='world'||!hwPlanted()) return;
  const s=heartwoodStage(), was=heartwoodShown();
  if(s>was&&IMG_HEARTWOOD.complete&&IMG_HEARTWOOD.naturalWidth){
    hwGrowAnim={from:was,to:s,t:0}; G.hw.shown=s; sfxAt('hw_stage');
    say("The Heartwood has grown: "+HW_STAGES[s][1]+"!"+(Object.values(GATES).includes(s)&&!GATES_OFF?"  Out along the paths, something lets go.":"")); autoSave(); }
}
/* Its layers (the user, Dec 17): its base (roots and the ground round them), its trunk (bark and branches) and its canopy
   (the leaves), from heartwood_parts.png (build_heartwood.py), made once a stage (hwLayers). Only the trunk and canopy cast
   a shadow (cast: soft, of all of them above its foot): on the ground (hwShadow, under everyone) and on its base, laid
   over the roots; and the canopy shades the trunk below it, further down when the sun's high and to the side when it's
   low (HW_CANOPY_DROP garden px, HW_CANOPY_SHADE). They're put together into one picture (hwComposite), again only
   when the sun has moved enough to show. */
const HW_CANOPY_DROP=18, HW_CANOPY_SHADE=0.42, HWL={};
/* each stage's trunk for its shadow (garden px): how wide either side of its foot, and how far above its foot the
   picture below is only its trunk (its roots and ground below that cast no shadow); the seed's none */
const HW_TRUNK=[[0,0],[2,24],[3,22],[8,34],[22,56],[28,62],[36,78]];
/* (how far, garden px, its shadow's shape fades from all of it into its trunk's strip; and its trunk shaded up from its
   base on its shadow side, fading out, as a tree shades itself: HW_SELF, its strength, up HW_TRUNK's line's height) */
const HW_FEATHER=14, HW_SELF=0.35;
const mkCanvas=(w,h)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; return c; };
const hwReady=im=>im.complete&&im.naturalWidth>0;
function hwSun(){ const s=shadeSun(); return {str:s.strength*wxShade(),gx:s.gx,gy:s.gy,len:s.len}; }      /* (the shadows' light: 14-daytime.js) */
/* the pool of shade under its crown (its middle and how wide, garden px round its foot): the painted trees all stand in one */
const hwPool=i=>{ const A=HEARTWOOD_ART[i], F=HW_FOOT[i]||HW_FOOT[0]; if(i<2) return {rx:F[0]*1.2+6,ry:F[1]*1.4+4,dy:F[2]||0}; const rx=A[2]*A[6]*0.46; return {rx,ry:rx*0.36,dy:(F[2]||0)}; };
/* Snow on the Heartwood's base in winter: its grass and dirt, and the tops of its roots, whitened by how light (upward
   facing) each pixel is (HW_SNOW: least and most), its dark lines and the roots' shaded sides left as they are, with a
   cool blue in the shade like the garden's snow */
const HW_SNOW=[0.3,0.95], SNOW_RGB=[238,243,250], SNOW_SHADE=[196,208,228];
/* (how much of it lies on each pixel, 0 to 1: all on the roots and ground, thinning up the trunk's foot. The parts meet there in hard corners, which showed as squares: Dec 24) */
function hwSnowAt(pd,w,h){ const A=new Float32Array(w*h), B=new Float32Array(w*h), R=Math.round(w/26); for(let p=0;p<w*h;p++){ const j=Math.round(pd[p*4]/80); if(j){ A[p]=j===1?1:0; B[p]=1; } }
  const box=F=>{ const T=new Float32Array(w*h); for(let y=0;y<h;y++){ let s=0; for(let x=-R;x<w;x++){ if(x+R<w) s+=F[y*w+x+R]; if(x-R-1>=0) s-=F[y*w+x-R-1]; if(x>=0) T[y*w+x]=s; } }
    for(let x=0;x<w;x++){ let s=0; for(let y=-R;y<h;y++){ if(y+R<h) s+=T[(y+R)*w+x]; if(y-R-1>=0) s-=T[(y-R-1)*w+x]; if(y>=0) F[y*w+x]=s; } } };
  box(A); box(B); box(A); box(B); for(let p=0;p<w*h;p++){ const q=B[p]>0?clamp((A[p]/B[p]-0.12)/0.72,0,1):0; A[p]=q*q*(3-2*q); } return A; }
function hwSnow(c,W){ const g=c.getContext('2d'), d=g.getImageData(0,0,c.width,c.height), D=d.data;
  for(let p=0;p<D.length;p+=4){ if(!D[p+3]||!W[p>>2]) continue; const r=D[p],gg=D[p+1],b=D[p+2], l=(r*0.3+gg*0.59+b*0.11)/255;
    if(l<0.16) continue;                                                  /* (its outline and deepest shade) */
    const k=W[p>>2]*(HW_SNOW[0]+(HW_SNOW[1]-HW_SNOW[0])*clamp((l-0.16)/0.5,0,1)), sh=clamp((0.55-l)/0.4,0,1);
    const tr=SNOW_RGB[0]+(SNOW_SHADE[0]-SNOW_RGB[0])*sh, tg=SNOW_RGB[1]+(SNOW_SHADE[1]-SNOW_RGB[1])*sh, tb=SNOW_RGB[2]+(SNOW_SHADE[2]-SNOW_RGB[2])*sh;
    D[p]=r+(tr-r)*k; D[p+1]=gg+(tg-gg)*k; D[p+2]=b+(tb-b)*k; }
  g.putImageData(d,0,0); }
function hwLayers(i){ const C=HWL[i]; const ill=typeof treeSick==='function'&&treeSick(); if(C&&C.src===IMG_HEARTWOOD.src&&C.season===season()&&C.ill===ill) return C;
  if(!hwReady(IMG_HEARTWOOD)||!hwReady(IMG_HW_PARTS)) return null;
  Object.keys(HWL).forEach(j=>{ if(+j!==i&&!END.on&&!(hwGrowAnim&&(+j===hwGrowAnim.from||+j===hwGrowAnim.to))) delete HWL[j]; });   /* (only what's shown kept: they're big) */
  const [sx,sy,w,h,fx,fy]=HEARTWOOD_ART[i], mk=(cw,ch)=>{ const c=document.createElement('canvas'); c.width=cw||w; c.height=ch||h; return c; };
  const pc=mk(), pg=pc.getContext('2d'); pg.drawImage(IMG_HW_PARTS,sx,sy,w,h,0,0,w,h); const pd=pg.getImageData(0,0,w,h).data;
  const L={src:IMG_HEARTWOOD.src,season:season(),ill,key:''};
  ['base','trunk','canopy'].forEach((nm,j)=>{ const m=mk(), g=m.getContext('2d'), id=g.createImageData(w,h);
    for(let p=0;p<w*h;p++) if(Math.round(pd[p*4]/80)===j+1) id.data[p*4+3]=255;
    g.putImageData(id,0,0); g.globalCompositeOperation='source-in'; g.drawImage(IMG_HEARTWOOD,sx,sy,w,h,0,0,w,h); L[nm]=m; });
  if(ill) treePale(L);                                                       /* (off its color after the Heart Collector: 100-sick-tree.js) */
  if(season()==='winter'){ const W=hwSnowAt(pd,w,h); hwSnow(L.base,W); hwSnow(L.trunk,W); hwSnow(L.canopy,W); }                 /* (its ground and roots under snow, like the garden's: the user, Dec 18) */
  const [r,g2,bl]=SHADOW_RGB[season()];
  const soft=names=>{ const tc=mk(), tg=tc.getContext('2d'); names.forEach(nm=>tg.drawImage(L[nm],0,0));
    tg.globalCompositeOperation='source-in'; tg.fillStyle='rgb('+r+','+g2+','+bl+')'; tg.fillRect(0,0,w,h);
    tg.globalCompositeOperation='destination-out'; tg.fillRect(0,Math.round(fy),w,h);
    const s=mk(Math.ceil(w/3),Math.ceil(h/3)), sg=s.getContext('2d'); sg.imageSmoothingEnabled=true; sg.drawImage(tc,0,0,s.width,s.height); return s; };
  /* what casts its shadow (the user, Dec 17): its whole picture's shape above HW_TRUNK's line near its base, and below
     that only a strip as wide as its trunk, right down to its foot, so the shadow meets the trunk and none of its ground
     or roots casts one */
  { const [th,top]=HW_TRUNK[i]||[0,0], k=HEARTWOOD_ART[i][6], tc=mk(), tg=tc.getContext('2d');
    if(th>0){ const yt=fy-top/k, t=th/k, F=HW_FEATHER/k;
      /* a mask, soft-edged: all of it above the line, fading into a strip the trunk's width (itself soft at its sides)
         over F, the strip down to its foot */
      const M=mk(), mg=M.getContext('2d'); mg.fillStyle='#fff'; mg.fillRect(0,0,w,Math.max(0,yt-F));
      const gv=mg.createLinearGradient(0,yt-F,0,yt); gv.addColorStop(0,'#fff'); gv.addColorStop(1,'rgba(255,255,255,0)'); mg.fillStyle=gv; mg.fillRect(0,yt-F,w,F);
      const gh=mg.createLinearGradient(fx-t*1.4,0,fx+t*1.4,0); gh.addColorStop(0,'rgba(255,255,255,0)'); gh.addColorStop(0.25,'#fff'); gh.addColorStop(0.75,'#fff'); gh.addColorStop(1,'rgba(255,255,255,0)');
      mg.fillStyle=gh; mg.fillRect(fx-t*1.4,yt-F,t*2.8,fy-(yt-F));
      tg.drawImage(IMG_HEARTWOOD,sx,sy,w,h,0,0,w,h); tg.globalCompositeOperation='destination-in'; tg.drawImage(M,0,0);
      tg.globalCompositeOperation='destination-out'; tg.fillRect(0,Math.round(fy-(HW_PIVOT[i]||0)/k),w,h);      /* (nothing below where its trunk meets the ground) */
      tg.globalCompositeOperation='source-in'; tg.fillStyle='rgb('+r+','+g2+','+bl+')'; tg.fillRect(0,0,w,h); }
    const s=mk(Math.ceil(w/3),Math.ceil(h/3)), sg=s.getContext('2d'); sg.imageSmoothingEnabled=true; sg.drawImage(tc,0,0,s.width,s.height); L.cast=s; }
  L.canSoft=soft(['canopy']); { const s=mk(Math.ceil(w/1.5),Math.ceil(h/1.5)), g=s.getContext('2d'); g.drawImage(L.canopy,0,0,s.width,s.height); g.globalCompositeOperation='source-in'; g.fillStyle='rgb('+r+','+g2+','+bl+')'; g.fillRect(0,0,s.width,s.height); L.canSharp=s; } L.comp=mk(); L.tmp=mk(); L.pv=(HW_PIVOT[i]||0)/HEARTWOOD_ART[i][6];
  return HWL[i]=L; }
/* the ground's shadow, laid along it away from the sun as hers is (spriteShadow's way), in the stage's own px round its foot */
const HW_SHADOW_LEN=3;                 /* (its shadow this many times as long as hers for its height: the user, Dec 17, a tall tree's reaches far) */
/* (laid from where its trunk meets the ground, HW_PIVOT garden px above its foot (the root plate's middle, in front of
   and below it), so the shadow's sides run out from the trunk's sides at its base: the user, Dec 17) */
const HW_PIVOT=[0,0,4,13,18,24,30];
/* (its trunk's shape laid along the ground, and its crown's as a crown's falls: round, as wide as it is, leafy at its edge, where the sun puts
   it (the user, Dec 26: laid along like the trunk it came out thin and small, and then too big and smooth-edged). Its edge is the crown's own
   leaves, turned a few ways and laid over each other. All one flat picture, made again as the sun moves, so nothing in it doubles up) */
const HW_CROWN=0.9;                    /* (how wide, next to the crown itself) */
const HW_LEAFY=[[0,1],[0.5,0.97],[-0.55,0.98],[1.35,0.93],[-1.4,0.92],[Math.PI,0.95]];   /* (each turn of it, and its size) */
function hwCrown(L,w,h){ if(L.crown!==undefined) return L.crown; const c=L.canSoft; let x0=1e9,x1=-1,y0=1e9,y1=-1; try{ const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data; for(let y=0;y<c.height;y++) for(let x=0;x<c.width;x++) if(d[(y*c.width+x)*4+3]>90){ if(x<x0) x0=x; if(x>x1) x1=x; if(y<y0) y0=y; if(y>y1) y1=y; } }catch(e){}
  return L.crown=x1<=x0?null:{sx:x0,sy:y0,sw:x1-x0+1,sh:y1-y0+1,cx:(x0+x1+1)/2*w/c.width,cy:(y0+y1+1)/2*h/c.height,rx:(x1-x0+1)/2*w/c.width,ry:(y1-y0+1)/2*h/c.height}; }
function hwCastPic(L,S,fx,fy,w,h){ const n=S.len*HW_SHADOW_LEN, pv=L.pv||0, T=GROUND_TILT, C=hwCrown(L,w,h), key=[S.gx,S.gy,n].map(v=>Math.round(v*40)).join(); if(L.castK===key) return L.castP;
  const M=(x,y)=>[S.gy*x-n*S.gx*y,-S.gx*T*x-n*S.gy*T*y], P=[M(-fx,-(fy-pv)),M(w-fx,-(fy-pv)),M(-fx,0),M(w-fx,0)], D=[];
  if(C){ const rx=C.rx*HW_CROWN, ry=rx*T*1.04, lay=C.ry*0.22; for(const t of [-1,1]){ const v=C.cy+t*lay-(fy-pv), x=C.cx-fx-n*S.gx*v, y=-n*S.gy*T*v; D.push([x,y,rx,ry]); P.push([x-rx,y-ry],[x+rx,y+ry]); } }
  const X0=Math.min(...P.map(p=>p[0]))-6, X1=Math.max(...P.map(p=>p[0]))+6, Y0=Math.min(...P.map(p=>p[1]))-6, Y1=Math.max(...P.map(p=>p[1]))+6, c=mkCanvas(Math.ceil(X1-X0),Math.ceil(Y1-Y0)), g=c.getContext('2d');
  g.imageSmoothingEnabled=true; g.translate(-X0,-Y0); g.save(); g.transform(S.gy,-S.gx*T,-n*S.gx,-n*S.gy*T,0,0); g.drawImage(L.cast,-fx,-(fy-pv),w,h); g.restore();
  const [r,g2,bl]=SHADOW_RGB[season()]; g.fillStyle='rgb('+r+','+g2+','+bl+')'; const s=w/L.canSharp.width; D.forEach(([x,y,rx,ry],j)=>{ g.save(); g.translate(x,y); g.scale(1,ry/rx); HW_LEAFY.forEach(([a,z],i)=>{ if(i%2!==j&&i) return; g.save(); g.rotate(a+j*0.25); g.scale(rx/C.rx*z,rx/C.ry*z); g.drawImage(L.canSharp,C.sx*3/s,C.sy*3/s,C.sw*3/s,C.sh*3/s,-C.rx,-C.ry,C.rx*2,C.ry*2); g.restore(); }); g.beginPath(); g.arc(0,0,rx*0.66,0,TAU); g.fill(); g.restore(); });
  L.castK=key; return L.castP={c,x:X0,y:Y0,w:X1-X0,h:Y1-Y0}; }
function hwCastOn(c,L,S,fx,fy,w,h){ const P=hwCastPic(L,S,fx,fy,w,h); c.translate(0,-(L.pv||0)); c.drawImage(P.c,P.x,P.y,P.w,P.h); }
function hwComposite(i){ const L=hwLayers(i); if(!L) return null; const S=hwSun(), q=v=>Math.round(v*40)/40;
  const key=[q(S.str),q(S.gx),q(S.gy),q(S.len),season()].join(); if(L.key===key) return L.comp; L.key=key;
  const [sx,sy,w,h,fx,fy,k]=HEARTWOOD_ART[i], c=L.comp.getContext('2d'), t=L.tmp.getContext('2d'), sun=S.str>0.01;
  c.setTransform(1,0,0,1,0,0); c.globalAlpha=1; c.globalCompositeOperation='source-over'; c.clearRect(0,0,w,h); c.drawImage(L.base,0,0);
  { const Q=hwPool(i), [r,g2,bl]=SHADOW_RGB[season()], rx=Q.rx/k, rgb='rgba('+r+','+g2+','+bl+',';         /* (the shade under its crown, over its roots) */
    c.save(); c.globalCompositeOperation='source-atop'; c.translate(fx,fy+Q.dy/k); c.scale(1,Q.ry/Q.rx); const gr=c.createRadialGradient(0,0,rx*0.25,0,0,rx);
    gr.addColorStop(0,rgb+'.34)'); gr.addColorStop(0.7,rgb+'.2)'); gr.addColorStop(1,rgb+'0)'); c.fillStyle=gr; c.beginPath(); c.arc(0,0,rx,0,TAU); c.fill(); c.restore(); }
  if(sun){ c.save(); c.globalCompositeOperation='source-atop'; c.globalAlpha=Math.min(1,0.3*HW_SHADE)*S.str; c.imageSmoothingEnabled=true; c.translate(fx,fy); hwCastOn(c,L,S,fx,fy,w,h); c.restore(); }
  t.setTransform(1,0,0,1,0,0); t.globalAlpha=1; t.globalCompositeOperation='source-over'; t.clearRect(0,0,w,h); t.drawImage(L.trunk,0,0);
  if(sun){ const D=HW_CANOPY_DROP/k, ln=Math.min(S.len,1.2); t.globalCompositeOperation='source-atop'; t.globalAlpha=HW_CANOPY_SHADE*S.str; t.imageSmoothingEnabled=true;
    t.drawImage(L.canSoft,S.gx*D*0.7*ln,D*(1.1-0.5*Math.min(ln,1)),w,h); t.globalCompositeOperation='source-over'; t.globalAlpha=1; }
  if(sun){ const [th,top]=HW_TRUNK[i]||[0,0];          /* (the ground's cast shadow carried on up its trunk's foot, fading out, so there's no edge where they meet) */
    if(th>0){ const X=L.tmp2||(L.tmp2=mkCanvas(w,h)), xg=X.getContext('2d'), fh=top/k*0.9;
      xg.setTransform(1,0,0,1,0,0); xg.globalAlpha=1; xg.globalCompositeOperation='source-over'; xg.clearRect(0,0,w,h);
      xg.save(); xg.imageSmoothingEnabled=true; xg.translate(fx,fy); hwCastOn(xg,L,S,fx,fy,w,h); xg.restore();
      xg.globalCompositeOperation='destination-in'; const gm=xg.createLinearGradient(0,fy-(L.pv||0)+6,0,fy-(L.pv||0)-fh); gm.addColorStop(0,'#000'); gm.addColorStop(0.35,'rgba(0,0,0,.75)'); gm.addColorStop(1,'rgba(0,0,0,0)');
      xg.fillStyle=gm; xg.fillRect(0,0,w,h);
      t.save(); t.globalCompositeOperation='source-atop'; t.globalAlpha=Math.min(1,0.3*HW_SHADE)*S.str; t.drawImage(X,0,0); t.restore(); } }
  if(sun){ const [th,top]=HW_TRUNK[i]||[0,0];          /* (its trunk shaded up from its base on its shadow side, fading out as it rises) */
    if(th>0){ const sd=S.gx>=0?1:-1, cx=fx+sd*th/k*0.7, ry=top/k, rx=th/k*2.4, [r,g2,bl]=SHADOW_RGB[season()];
      t.save(); t.globalCompositeOperation='source-atop'; t.globalAlpha=HW_SELF*S.str; t.translate(cx,fy); t.scale(rx/ry,1);
      const gr=t.createRadialGradient(0,0,0,0,0,ry); gr.addColorStop(0,'rgba('+r+','+g2+','+bl+',1)'); gr.addColorStop(0.55,'rgba('+r+','+g2+','+bl+',.55)'); gr.addColorStop(1,'rgba('+r+','+g2+','+bl+',0)');
      t.fillStyle=gr; t.beginPath(); t.arc(0,0,ry,0,TAU); t.fill(); t.restore(); } }
  c.drawImage(L.tmp,0,0); c.drawImage(L.canopy,0,0); return L.comp; }
function hwDrawStage(i,x,y,a){
  const A=HEARTWOOD_ART[i]; if(!A) return;
  const [sx,sy,w,h,fx,fy,k]=A, comp=hwComposite(i);
  b.save(); b.globalAlpha*=a; b.imageSmoothingEnabled=true;
  if(comp) b.drawImage(comp,0,0,w,h,x-fx*k,y-fy*k,w*k,h*k); else b.drawImage(IMG_HEARTWOOD,sx,sy,w,h,x-fx*k,y-fy*k,w*k,h*k);
  b.restore();
}
/* its shadow on the ground (the user, Dec 17: it blends it in): a soft shade on the grass round its root plate, whatever
   the sun, and the one the sun casts from its trunk and canopy (hwLayers' cast), laid along the ground as hers is */
const HW_SHADE=1.7;                     /* (its cast shadow this much darker than hers: a big tree's shade is deep) */
function hwShadow(c,i,x,y){ const A=HEARTWOOD_ART[i]; if(!A) return; const [sx,sy,w,h,fx,fy,k]=A, Q=hwPool(i), Lk=shK(c);
  const [r,g,bl]=SHADOW_RGB[season()], rgb='rgba('+r+','+g+','+bl+',';
  c.save(); c.translate(x,y+Q.dy); c.scale(1,Q.ry/Q.rx); const gr=c.createRadialGradient(0,0,Q.rx*0.25,0,0,Q.rx);
  gr.addColorStop(0,rgb+Math.min(1,0.38*Lk)+')'); gr.addColorStop(0.7,rgb+Math.min(1,0.22*Lk)+')'); gr.addColorStop(1,rgb+'0)'); c.fillStyle=gr; c.beginPath(); c.arc(0,0,Q.rx,0,TAU); c.fill(); c.restore();
  const L=hwLayers(i), S=hwSun();
  if(L&&S.str>0.01){ c.save(); c.translate(x,y); c.scale(k,k); c.globalAlpha=Math.min(1,0.3*HW_SHADE*S.str*Lk); c.imageSmoothingEnabled=true; hwCastOn(c,L,S,fx,fy,w,h); c.restore(); } }
/* ---------- its last growth and the ring of stones (the user, Dec 21) ----------
   The clearing's stones are painted, so for the last stage they're cut from the painting one by one (RING_STONES, by
   tools/build_ring_stones.py): the ground under them is grassed over, and as the tree swells (endTreeK) each one's shoved: at its
   sides the roots come up under them and they're left tipped on top (up), or pushed away over the grass; those in front and
   behind are only jostled. Where each ends up (ringTo) is worked out from its place, always the same. */
const HWRING_IMG={}, ringLook=()=>placeMapKey('garden').replace('garden_','');
const ringPics=()=>{ if(typeof RING_STONES==='undefined') return null; const k=ringLook(); if(!RING_STONES.looks.includes(k)) return null;
  const s=HWRING_IMG.s||(HWRING_IMG.s=fetchImg('assets/sprites/ring_stones.webp')), g=HWRING_IMG[k]||(HWRING_IMG[k]=fetchImg('assets/sprites/ring_ground_'+k+'.webp')); if(imgOk(s)&&!HWRING_IMG.dim){ const c=HWRING_IMG.dim=mkCanvas(s.naturalWidth,s.naturalHeight), x=c.getContext('2d'); x.drawImage(s,0,0); x.globalCompositeOperation='multiply'; x.fillStyle='#a8b49a'; x.fillRect(0,0,c.width,c.height); x.globalCompositeOperation='destination-in'; x.drawImage(s,0,0); }      /* (in the tree's shade) */
  return imgOk(s)&&imgOk(g)?{s,dim:HWRING_IMG.dim,g,row:RING_STONES.looks.indexOf(k)*RING_STONES.dy}:null; };
const hwRingK=()=>HW_TEST===HW_LAST?1:endTreeK();
let RING_TO=null;
function ringTo(){ if(RING_TO) return RING_TO; const H=GARDEN.heartwood, R=(i,n)=>{ const v=Math.sin(i*127.1+n*311.7)*43758.5453; return v-Math.floor(v); };
  return RING_TO=RING_STONES.s.map(([sx,sy,w,h,x,y],i)=>{ const u=(x-435)/102, v=(y-218.5)/63.2, side=Math.abs(u), sg=Math.sign(u)||1, tip=(R(i,1)<0.5?-1:1); let to;
    if(v<-0.62) to={x:x+u*7,y:y-3-R(i,2)*4,a:tip*(0.05+R(i,3)*0.16)};                          /* (behind it) */
    else if(v>0.72) to={x:x+u*9+(R(i,2)-0.5)*5,y:y+1+R(i,4)*5,a:tip*(0.06+R(i,3)*0.24)};           /* (in front) */
    else if(R(i,5)<0.36) to={x:x+sg*(30+R(i,2)*16),y:y+v*8+R(i,4)*8,a:tip*(0.25+R(i,3)*0.6)};       /* (pushed right off) */
    else to={x:x+sg*(2+R(i,2)*15)-sg*(1-side)*18,y:y-5-R(i,4)*10,a:sg*(0.16+R(i,3)*0.5)*(R(i,6)<0.75?1:-1),up:true};   /* (up on a root) */
    to.t0=0.06+R(i,7)*0.34; to.t1=Math.min(0.97,to.t0+0.34+R(i,8)*0.2); return to; }); }
function drawRingStones(cam,up){ const e=hwRingK(); if(e<=0) return; const P=ringPics(); if(!P) return; const k=RING_STONES.k, T=ringTo(), H=GARDEN.heartwood;
  b.save(); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high';
  if(!up){ const [x,y,w,h]=RING_STONES.box; b.drawImage(P.g,x-cam.x,y-cam.y,w,h); }
  RING_STONES.s.map((s,i)=>i).sort((i,j)=>T[i].y-T[j].y).forEach(i=>{ const to=T[i]; if(!!to.up!==up) return; const [sx,sy,w,h,x,y]=RING_STONES.s[i], q0=clamp((e-to.t0)/(to.t1-to.t0),0,1), q=1-(1-q0)*(1-q0), hop=Math.sin(q0*Math.PI)*(to.up?7:4), rock=q0>0&&q0<1?Math.sin(G.t/60+i)*0.05:0;
    const X=x+(to.x-x)*q-cam.x, Y=y+(to.y-y)*q-hop-cam.y, W2=w/k, H2=h/k; b.fillStyle='rgba(18,26,20,'+(to.up?0.34*q:0.2*q)+')'; if(q>0){ b.beginPath(); b.ellipse(X+1.5,Y+H2*0.42,W2*0.5,H2*0.24,0,0,TAU); b.fill(); }
    b.save(); b.translate(X,Y); b.rotate(to.a*q+rock); b.drawImage(P.s,sx,P.row+sy,w,h,-W2/2,-H2/2,W2,H2); { const sh=(to.up?1:Math.abs((to.x-434)/150)<1&&to.y<262?0.75:0.2)*q; if(sh>0){ b.globalAlpha*=sh; b.drawImage(P.dim,sx,P.row+sy,w,h,-W2/2,-H2/2,W2,H2); } } b.restore(); });
  b.restore(); }
/* its entity for the garden's drawing (06-overworld.js's drawWorld) */
function heartwoodEnts(cam){
  if(typeof HEARTWOOD_ART==='undefined'||!GARDEN.heartwood||!hwPlanted()) return [];
  if(!hwImgWanted){ hwImgWanted=true; fetchImg(hwSheet(),IMG_HEARTWOOD); fetchImg('assets/sprites/heartwood_parts.png',IMG_HW_PARTS); }
  if(!IMG_HEARTWOOD.complete||!IMG_HEARTWOOD.naturalWidth) return [];
  const H=GARDEN.heartwood;
  const e1=endTreeK();              /* (0 to 1: how far it's grown into its last stage, in the ending and ever after: 51-ending.js) */
  if(e1>0) return [{y:H.y,sh:c=>{ c.translate(H.x-cam.x,H.y-cam.y); if(e1<0.5) hwShadow(c,heartwoodShown(),0,0); else hwShadow(c,HW_LAST,0,0); },f:()=>{ const x=H.x-cam.x, y=H.y-cam.y;
    const at=(i,z,a)=>{ if(a<=0) return; b.save(); b.translate(x,y); b.scale(z,z); hwDrawStage(i,0,0,a); b.restore(); };
    if(e1<1) at(heartwoodShown(),1+0.38*e1,1-clamp((e1-0.55)/0.45,0,1)); at(HW_LAST,0.74+0.26*e1,clamp(e1/0.6,0,1));          /* (the old picture swelling as the new one comes in over it) */
    if(END.on&&END.tree<1) for(let i=0;i<26;i++){ const q=(END.tree*2.4+i/26)%1; glowAt(x+Math.sin(i*2.3+q*3)*(60+i*7),y-q*330-10,3.4,i%2?'#a8ffe8':'#fff4c8',Math.sin(q*Math.PI)*0.9); } drawRingStones(cam,true); }}];
  return [{y:H.y,sh:c=>hwShadow(c,hwGrowAnim?hwGrowAnim.to:heartwoodShown(),H.x-cam.x,H.y-cam.y),f:()=>{ const x=H.x-cam.x, y=H.y-cam.y, g=hwGrowAnim;
    if(g){ const k=clamp(g.t/HW_GROW_MS,0,1), e=k*k*(3-2*k);
      if(g.from!==null) hwDrawStage(g.from,x,y,1-e); hwDrawStage(g.to,x,y,e);   /* (from null: just planted) */
      if(FX2) for(let i=0;i<10;i++){ const q=(k*1.6+i/10)%1; glowAt(x+Math.sin(i*2.3+k*4)*(30+i*4),y-q*120-10,2.6,i%2?'#a8ffe8':'#fff4c8',Math.sin(q*Math.PI)*(1-k*0.5)); } }
    else hwDrawStage(heartwoodShown(),x,y,1); if(HW_TEST===HW_LAST) drawRingStones(cam,true); }}];
}
/* its glow after dark, growing with it (27-lights.js's lightsHere) */
const HW_LAST=6;
function heartwoodLights(){
  if(!GARDEN.heartwood||!hwPlanted()) return [];
  if(endTreeK()>0.5){ const H=GARDEN.heartwood; return [{x:H.x,y:H.y,r:150,col:'#ffe08a',a:0.8,fl:1,core:0.6},{x:H.x,y:H.y,r:110,col:'#ffe8a0',a:0.85,gy:-150,core:0.6}].concat([[-98,-150],[-70,-190],[-25,-215],[30,-205],[82,-180],[108,-140],[-60,-120],[62,-118]].map(([dx,dy],i)=>({x:H.x+dx,y:H.y,r:20,col:'#ffd878',a:0.6,gy:dy,fl:1,core:0.8}))); }
  const s=heartwoodShown(), H=GARDEN.heartwood, A=typeof HEARTWOOD_ART!=='undefined'&&HEARTWOOD_ART[s], tall=A?A[5]*A[6]:20;
  return [{x:H.x,y:H.y,r:34+s*16,col:'#8affd8',a:0.45+s*0.08,fl:1,core:0.6},{x:H.x,y:H.y,r:22+s*10,col:'#8affd8',a:0.5+s*0.06,gy:-tall*0.55,core:0.5}];
}

/* ---------- the Heartwood Seed (Dec 17; the plan: drafts/world-expansion-draft.md) ----------
   A new game starts with the seed in her bag and nothing in the clearing's ring (hwNewGame). A by the ring ("Plant seed",
   nearRing) plants it (plantSeed): from then the tree stands there, growing from its Seed stage, and the menu has its
   Heartwood page (hwTabs; hidden till then). A save from before has no G.hw.planted: it's planted already. In
   the opening she finds it at her grandma's grave (48-opening.js). Gerald tells her about the old tree the first time
   she talks to him after (PETE_HW, talkPerson in 17-places.js). */
GOODS.hwseed={name:"Heartwood Seed",value:0,kind:'quest',col:'#f2d27a',flavor:"Warm in her hand, with a soft light inside it."};
const hwPlanted=()=>HW_TEST!==null||!G.hw||G.hw.planted!==false;
function hwNewGame(){ if(NO_SAVE&&!OPEN_TEST) return;      /* (the test modes: planted, as before) */
  G.hw=G.hw||{n:{},roots:{}}; G.hw.planted=false; G.hw.gv=1; delete G.hw.shown; G.goods.hwseed=1; }
const PLANT_REACH=44;                  /* (garden px from the ring's middle, her feet) */
const nearRing=()=>!hwPlanted()&&G.goods.hwseed>0&&!!GARDEN.heartwood&&Math.hypot(G.player.x-GARDEN.heartwood.x,G.player.y+9-GARDEN.heartwood.y)<PLANT_REACH;
const PLANT_AT=30;                     /* (where she kneels: garden px in front of the ring's middle, facing it) */
function plantSeed(){
  const P=G.player, H=GARDEN.heartwood; P.moving=false; P.walkT=0;
  if(!solidAt(H.x,H.y+PLANT_AT)){ P.x=H.x; P.y=H.y+PLANT_AT-9; } P.dir=dirFromVec(H.x-P.x,H.y-P.y-9);
  playStory([{say:'kaitlyn',face:'kaitlyn-determined',text:"Right where the big tree was. That feels right."}].concat(plantGrow(),
    [{say:'kaitlyn',face:'kaitlyn-warm-smile',text:"Grow big, okay? Grandma would want you to."}]));
}
/* (the seed into the ground and its first glow: the opening's too, at night: 48-opening.js) */
const plantGrow=()=>{ const P=G.player; return [{run:()=>kaitAct('plant')},{wait:1500},
    {run:()=>{ if(--G.goods.hwseed<=0) delete G.goods.hwseed; G.hw.planted=true; G.hw.shown=0; hwGrowAnim={from:null,to:0,t:0};
      sfxAt('seed_planted')>0||sfxAt('found_popup'); hwTabs();
      for(let d=0;d<80&&heartwoodSolid(P.x,P.y+9);d+=2) P.y+=2; if(KACT) KACT.y=P.y; }},   /* (never left standing in its roots) */
    {wait:HW_GROW_MS},...opRise]; };
/* the menu's tabs, only those there's something in yet: the Heartwood once it's planted, the Party once a friend has joined, the
   Lore once any of it's known (the user, Dec 19: no spoilers) */
const TABS_ALL=SYSTABS.slice(), TAB_OPEN={Heartwood:()=>hwPlanted(),Party:()=>Object.keys(G.allies||{}).length>0,Lore:()=>loreKinds().length>0};
function hwTabs(){ const L=TABS_ALL.filter(t=>!TAB_OPEN[t]||TAB_OPEN[t]()); if(L.join()===SYSTABS.join()) return;
  SYSTABS.splice(0,SYSTABS.length,...L); if(typeof placeMenus==='function') placeMenus(); }
{ const open=openSys; openSys=function(){ hwTabs(); return open.apply(this,arguments); }; }
/* Gerald, the first talk after it's planted (the user's to rewrite) */
const PETE_HW=["You planted it in the ring. ...Good. That's where it belongs.",
  "That was the old Heartwood's spot. Your grandma and me, we pruned that tree forty years. Kept this whole valley green, that tree did. Then it started going grey, same time the pests got mean.",
  "It went the night she did. Didn't think it'd left a seed.",
  "You look after it. Grow its roots deep, and it'll push back whatever's out there. I'll keep the branches tidy when you need me."];

