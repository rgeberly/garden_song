/* ================================================================
   SKILL TREES AND THE HEARTWOOD (the user, Dec 17, 2026)
   Each friend has a Skill Tree (pause menu, Skill Tree; beside the deck of cards on a wide screen): three
   branches of what they do and three roots of what holds them up, a node for a Sprout (a fruit at a
   branch's tip for two). They earn a Sprout a level (sproutsOf: their level less one, plus the Heartwood's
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
  crit:v=>"+"+P100(v)+" critical hits",dodge:v=>P100(v)+" chance to dodge a hit",kick:v=>"Kicks hit "+P100(v)+" harder",heal:v=>"Heals "+P100(v)+" more",
  regen:v=>"Mends "+P100(v)+" of max HP each turn",guard:v=>"Takes "+P100(v)+" less while covering",focus:v=>"Focus charges "+v+"x more",pep:v=>"Fills the Pep meter "+P100(v)+" faster",
  song:v=>"Songs hit "+P100(v)+" harder",venom:v=>"Venom does "+P100(v)+" more",steal:v=>"Steals work more often (+"+v+")",bind:v=>P100(v)+" chance a plain hit Binds",
  coin:v=>"The party finds "+P100(v)+" more coins",xp:v=>"The party gets "+P100(v)+" more EXP",rare:v=>"Rare finds "+P100(v)+" more often",
  immune:v=>"Can't be "+v.map(s=>STATUS[s].name).join(" or "),
  hpPct:v=>"Everyone has "+P100(v)+" more max HP",mpPct:v=>"Everyone has "+P100(v)+" more max MP",grow:v=>"Crops grow "+P100(v)+" more for each song",
  hearts:v=>"Friendship grows "+P100(v)+" faster",bite:v=>"Fish bite "+P100(v)+" sooner",sprout:v=>"Every friend gets "+v+" more Sprout"+(v>1?"s":"")};
const fxWords=fx=>Object.keys(fx).map(k=>FXW[k]?FXW[k](fx[k]):k).join(".  ")+".";
const TREE_STAT_KEYS=['hp','mp','str','agi','def','int','luk'];

/* ---------- each friend's tree ----------
   branches: three lines of four (leaf, blossom, leaf, fruit); roots: three lines of three leaves.
   n(name, effects, kind, words): words, a line of their own before what it does */
const tn=(name,fx,kind,say)=>({name,fx,kind:kind||'leaf',say});
const TREES={
  kaitlyn:{branches:[
    {name:"Melody",col:'#ffb0e0',nodes:[tn("Lullaby Leaf",{int:3}),tn("Grace Note",{song:0.1},'bloom',"Every note lands a little truer."),tn("Steady Breath",{mp:8}),tn("Encore",{song:0.2,heal:0.2},'fruit',"The garden sings back.")]},
    {name:"Footwork",col:'#ffd890',nodes:[tn("Light Step",{agi:3}),tn("Sharp Heel",{kick:0.2},'bloom',"Majorette training, put to good use."),tn("Balance",{str:3}),tn("Twirl",{crit:0.08,kick:0.15},'fruit',"A spin, a flash of boots, and down they go.")]},
    {name:"Green Thumb",col:'#a8f0a0',nodes:[tn("Warm Hands",{heal:0.15}),tn("Pep Talk",{pep:0.2},'bloom',"Everyone stands a little taller."),tn("Kind Heart",{luk:3}),tn("Bountiful",{xp:0.08,coin:0.08},'fruit',"Good things grow around her.")]}],
    roots:[{name:"Grit",nodes:[tn("Sturdy Roots",{hp:8}),tn("Thick Skin",{def:2}),tn("Deep Breath",{hp:10})]},
      {name:"Spirit",nodes:[tn("Quiet Mind",{mp:6}),tn("Clear Head",{int:2}),tn("Wellspring",{mp:8})]},
      {name:"Footing",nodes:[tn("Sure Feet",{agi:2}),tn("Lucky Charm",{luk:2}),tn("Nimble",{dodge:0.04})]}]},
  ivy:{branches:[
    {name:"Venom",col:'#b8f080',nodes:[tn("Bitter Fang",{str:2}),tn("Lingering Venom",{venom:0.25},'bloom',"It keeps working long after she's gone."),tn("Cold Blood",{int:3}),tn("Viper's Kiss",{venom:0.4,crit:0.05},'fruit',"One bite is plenty.")]},
    {name:"Coil",col:'#f0c070',nodes:[tn("Strong Coils",{str:3}),tn("Constrictor",{bind:0.1},'bloom',"Once she has you, she has you."),tn("Patience",{def:2}),tn("Strangle",{bind:0.15,str:4},'fruit',"No one wriggles free.")]},
    {name:"Shadow",col:'#c0a8ff',nodes:[tn("Slither",{agi:3}),tn("Gone",{dodge:0.06},'bloom',"Was she ever there?"),tn("Keen Eyes",{luk:3}),tn("Ghost Scales",{dodge:0.08,immune:['blind']},'fruit',"Light slides right off her.")]}],
    roots:[{name:"Grit",nodes:[tn("Sturdy Roots",{hp:6}),tn("Thick Scales",{def:2}),tn("Deep Breath",{hp:8})]},
      {name:"Spirit",nodes:[tn("Quiet Mind",{mp:5}),tn("Clear Head",{int:2}),tn("Wellspring",{mp:6})]},
      {name:"Footing",nodes:[tn("Low to the Ground",{agi:2}),tn("Lucky Charm",{luk:2}),tn("Nimble",{dodge:0.04})]}]},
  tiny:{branches:[
    {name:"Chorus",col:'#fff0a0',nodes:[tn("Bright Voice",{int:3}),tn("Healing Trill",{heal:0.15},'bloom',"Every chirp a little warmer."),tn("Long Song",{mp:8}),tn("Hymn of Spring",{heal:0.25,song:0.1},'fruit',"Winter can't last.")]},
    {name:"Wings",col:'#a8e0ff',nodes:[tn("Quick Wings",{agi:3}),tn("Flutter",{dodge:0.06},'bloom',"Hard to hit what won't sit still."),tn("Lift",{luk:3}),tn("Swift Wings",{agi:5,dodge:0.08},'fruit',"First up, every morning.")]},
    {name:"Nest",col:'#f0c8a0',nodes:[tn("Soft Down",{def:2}),tn("Warm Nest",{regen:0.03},'bloom',"A little rest between songs."),tn("Home Song",{hp:8}),tn("Brood",{regen:0.05,immune:['sleep']},'fruit',"Always the first awake.")]}],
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
    {name:"Shell",col:'#a8d0ff',nodes:[tn("Hard Shell",{def:3}),tn("Bulwark",{guard:0.15},'bloom',"Stand behind him. Everyone does."),tn("Old Scars",{hp:10}),tn("Fortress",{def:6,guard:0.25},'fruit',"A hundred winters, and not a crack.")]},
    {name:"Snapper",col:'#ffc890',nodes:[tn("Strong Jaw",{str:3}),tn("Lockjaw",{bind:0.1},'bloom',"He doesn't let go. He forgets to."),tn("Heavy Head",{str:3}),tn("Ancient Jaw",{str:6,bind:0.15},'fruit',"Older than the fence posts.")]},
    {name:"Elder",col:'#c8f0c0',nodes:[tn("Slow Breath",{regen:0.03}),tn("Old Wisdom",{int:3},'bloom',"He's seen this before."),tn("Gentle",{heal:0.15}),tn("Wisdom of Ages",{regen:0.05,xp:0.08},'fruit',"Patience, child.")]}],
    roots:[{name:"Grit",nodes:[tn("Sturdy Roots",{hp:10}),tn("Thick Shell",{def:3}),tn("Deep Breath",{hp:12})]},
      {name:"Spirit",nodes:[tn("Quiet Mind",{mp:5}),tn("Clear Head",{int:2}),tn("Wellspring",{mp:6})]},
      {name:"Footing",nodes:[tn("Steady Feet",{agi:1}),tn("Lucky Charm",{luk:2}),tn("Nimble",{dodge:0.03})]}]},
};
const TREE_FREE=1;                 /* (branch nodes she may grow beyond her roots: the first one) */
/* every node of a friend's tree: {id, line 'b' or 'r', li (which line), i (its place on it), name, kind, fx, say} */
const TREE_NODES={};
function treeNodes(id){ if(TREE_NODES[id]) return TREE_NODES[id]; const T=TREES[id]; if(!T) return [];
  const L=[]; T.branches.forEach((B,li)=>B.nodes.forEach((x,i)=>L.push({...x,id:'b'+li+'n'+i,line:'b',li,i,col:B.col,branch:B.name})));
  T.roots.forEach((R,li)=>R.nodes.forEach((x,i)=>L.push({...x,id:'r'+li+'n'+i,line:'r',li,i,col:'#e8c8a0',branch:R.name+" (root)"})));
  return TREE_NODES[id]=L; }
const treeOf=id=>{ const A=G.tree||(G.tree={}); return A[id]||(A[id]={}); };
const nodeCost=x=>x.kind==='fruit'?2:1;
const grownOn=(id,line)=>treeNodes(id).filter(x=>x.line===line&&treeOf(id)[x.id]).length;
function sproutsOf(id){ const M=member(id); if(!M||!TREES[id]) return 0;
  return Math.max(0,M.lv-1)+Math.round(hwPerk('sprout'))-treeNodes(id).filter(x=>treeOf(id)[x.id]).reduce((a,x)=>a+nodeCost(x),0); }
/* can it grow? null if so, else why not, in words */
function whyNot(id,x){
  const T=treeOf(id); if(T[x.id]) return "Already grown.";
  if(x.i>0&&!T[x.id.replace(/n\d+$/,'n'+(x.i-1))]) return "Grow the "+(x.line==='r'?"root":"branch")+" before it first.";
  if(x.line==='b'&&grownOn(id,'b')>=grownOn(id,'r')+TREE_FREE) return "Its roots must grow first: a tree can't grow taller than its roots hold up.";
  if(sproutsOf(id)<nodeCost(x)) return "Needs "+nodeCost(x)+" Sprout"+(nodeCost(x)>1?"s":"")+". "+PARTY_INFO[id].name+" earns one every level.";
  return null; }
let TREE_V=0;                      /* (bumped on any change: treeFx keeps its sums till then) */
function growNode(id,x){ const w=whyNot(id,x); if(w){ say(w); sfx('cant_do_that'); return false; }
  treeOf(id)[x.id]=1; TREE_V++; refitMember(id); treeBurst(x); sfx('level_up')>0||sfx('menu_confirm'); say(x.name+" grows! "+fxWords(x.fx)); autoSave(); return true; }
/* pruning gives back every Sprout, for a few coins a node: Old Pete's job (the user, Dec 17: askPrune, when she talks to him) */
const PRUNE_COST=50, PRUNER="Old Pete";
const grownCount=id=>treeNodes(id).filter(x=>treeOf(id)[x.id]).length;
function pruneTree(id){ const k=grownCount(id); if(!k){ say("Nothing's grown yet."); sfx('cant_do_that'); return; }
  const c=k*PRUNE_COST; if(G.coins<c){ say("Pruning "+PARTY_INFO[id].name+"'s tree costs "+c+"c."); sfx('cant_do_that'); return; }
  G.coins-=c; G.tree[id]={}; TREE_V++; refitMember(id); say(PARTY_INFO[id].name+"'s tree is pruned back: "+k+" nodes, for "+c+"c. Every Sprout is theirs to spend again."); sfx('menu_cancel'); autoSave(); }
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
const songsAt=p=>Object.values((G.lore&&G.lore.songs)||{}).filter(s=>(s.best||s.acc||0)>=p).length;
const treesGrown=()=>Object.keys(G.tree||{}).reduce((a,id)=>a+Object.keys(G.tree[id]).length,0);
const hg=(id,name,need,have,loam)=>({id,name,need,have,loam:loam||1});
const HW_BRANCHES=[
  {k:'garden',name:"Garden",col:'#9af07a',glyph:'leaf',goals:[
    hg('harv10',"Harvest 10 crops",10,()=>G.harvests),hg('glv3',"Reach garden level 3",3,()=>G.gardenLv),hg('straw30',"Grow 30 strawberries",30,()=>hwN('crop_strawberry')),
    hg('harv100',"Harvest 100 crops",100,()=>G.harvests,2),hg('kinds8',"Grow 8 kinds of crop",8,()=>Object.keys((G.hw&&G.hw.n)||{}).filter(k=>/^crop_/.test(k)).length),hg('glv8',"Reach garden level 8",8,()=>G.gardenLv,2)]},
  {k:'folk',name:"Townsfolk",col:'#ff9ac8',glyph:'heart',goals:[
    hg('meet5',"Meet 5 townsfolk",5,()=>Object.keys((G.story&&G.story.met)||{}).length),hg('gift10',"Give 10 gifts",10,()=>hwN('gift')),hg('req5',"Finish 5 requests",5,()=>sumOf(G.req&&G.req.done)),
    hg('h3x3',"Two hearts with 3 friends",3,()=>heartsAtLeast(2)),hg('req20',"Finish 20 requests",20,()=>sumOf(G.req&&G.req.done),2),hg('h5',"Five hearts with someone",1,()=>heartsAtLeast(5),2)]},
  {k:'party',name:"Fellowship",col:'#ffd890',glyph:'paw',goals:[
    hg('join2',"Two friends join you",2,()=>Object.keys(G.allies||{}).length),hg('nodes10',"Grow 10 skill tree nodes",10,treesGrown),hg('win50',"Win 50 fights",50,()=>sumOf(G.lore&&G.lore.beat)),
    hg('join4',"All four friends join you",4,()=>Object.keys(G.allies||{}).length,2),hg('lv15',"A friend reaches Lv.15",15,()=>Math.max(1,...Object.values(G.allies||{}).map(A=>A.lv))),hg('nodes40',"Grow 40 skill tree nodes",40,treesGrown,2)]},
  {k:'water',name:"Waters",col:'#8ad8ff',glyph:'fish',goals:[
    hg('fish10',"Catch 10 fish",10,fishCaught),hg('kinds8',"Catch 8 kinds of fish",8,fishKinds),hg('fish50',"Catch 50 fish",50,fishCaught),
    hg('kinds16',"Catch 16 kinds of fish",16,fishKinds,2),hg('sea',"Land a fish from the sea",1,()=>Object.keys((G.lore&&G.lore.fish)||{}).filter(k=>GOODS[k]&&GOODS[k].where==='sea').length),hg('fish150',"Catch 150 fish",150,fishCaught,2)]},
  {k:'legend',name:"Legend",col:'#ffb070',glyph:'star',goals:[
    hg('beasts10',"Meet 10 kinds of pest",10,beastKinds),hg('hoa',"Overrule the HOA President",1,()=>beatN('hoa'),2),hg('cancer',"Beat Cancer",1,()=>beatN('cancer'),2),
    hg('bigfoot',"Find Bigfoot",1,()=>beatN('bigfoot'),2),hg('beasts25',"Meet 25 kinds of pest",25,beastKinds),hg('shark',"Survive Chumgrinder",1,()=>beatN('shark'),3)]},
  {k:'song',name:"Melody",col:'#e0b0ff',glyph:'note',goals:[
    hg('m200',"Flute Mastery 200",200,()=>fluteMastery()),hg('s90',"Score 90% on 3 songs",3,()=>songsAt(0.9)),hg('m1000',"Flute Mastery 1,000",1000,()=>fluteMastery()),
    hg('s95',"Score 95% on 8 songs",8,()=>songsAt(0.95),2),hg('m3000',"Flute Mastery 3,000",3000,()=>fluteMastery(),2)]},
  {k:'hearth',name:"Hearth",col:'#ffc080',glyph:'bowl',goals:[
    hg('cook5',"Cook 5 dishes",5,()=>sumOf(G.lore&&G.lore.cooked)),hg('recipes4',"Cook 4 different dishes",4,()=>Object.keys((G.lore&&G.lore.cooked)||{}).length),
    hg('cook25',"Cook 25 dishes",25,()=>sumOf(G.lore&&G.lore.cooked),2),hg('recipes',"Cook every dish",()=>RECIPES.length,()=>Object.keys((G.lore&&G.lore.cooked)||{}).length,2)]},
  {k:'craft',name:"Craft",col:'#c8d0e0',glyph:'hammer',goals:[
    hg('craft3',"Have Sister Colette craft 3 things",3,()=>hwN('craft')),hg('craftk5',"5 different crafts",5,()=>Object.keys((G.hw&&G.hw.n)||{}).filter(k=>/^craft_/.test(k)).length),
    hg('craft15',"15 crafts",15,()=>hwN('craft'),2)]},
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
  {name:"Season",col:'#a8e0ff',nodes:[hr("Spring Rain",2,{grow:0.1}),hr("Still Water",3,{bite:0.15}),hr("Warm Welcome",4,{hearts:0.2})]},
  {name:"Starlight",col:'#d8b8ff',nodes:[hr("Night Bloom",3,{hpPct:0.04,mpPct:0.04}),hr("Falling Star",4,{xp:0.08,coin:0.08}),hr("The Old Light",7,{hpPct:0.06,mpPct:0.06,rare:0.15},"What the stars remember.")]},
];
const hwRoots=()=>{ const H=G.hw||(G.hw={n:{},roots:{}}); return H.roots||(H.roots={}); };
const hwRootNodes=()=>HW_ROOTS.reduce((a,R,li)=>a.concat(R.nodes.map((x,i)=>({...x,id:'h'+li+'n'+i,li,i,col:R.col,branch:R.name}))),[]);
const starloam=()=>hwGoals().filter(goalDone).reduce((a,x)=>a+x.loam,0)-hwRootNodes().filter(x=>hwRoots()[x.id]).reduce((a,x)=>a+x.cost,0);
function hwWhyNot(x){ const R=hwRoots(); if(R[x.id]) return "Already grown.";
  if(x.i>0&&!R['h'+x.li+'n'+(x.i-1)]) return "Grow the root before it first.";
  if(starloam()<x.cost) return "Needs "+x.cost+" Starloam. Reach the Heartwood's goals to gather more.";
  return null; }
function hwGrow(x){ const w=hwWhyNot(x); if(w){ say(w); sfx('cant_do_that'); return false; }
  hwRoots()[x.id]=1; HW_V++; G.party.concat(Object.keys(G.allies||{})).forEach(id=>refitMember(id)); treeBurst(x); sfx('level_up')>0||sfx('menu_confirm'); say(x.name+" takes root. "+fxWords(x.fx)); autoSave(); return true; }
let HW_V=0, HW_SUM=null;
function hwPerk(k){ if(!HW_SUM||HW_SUM.v!==HW_V){ HW_SUM={v:HW_V,p:{}}; hwRootNodes().forEach(x=>{ if(hwRoots()[x.id]) for(const q in x.fx) HW_SUM.p[q]=(HW_SUM.p[q]||0)+x.fx[q]; }); }
  return HW_SUM.p[k]||0; }
/* its stage, from how many goals are reached (for the story, and the garden's own Heartwood, to come) */
const HW_STAGES=[[0,"Seed"],[3,"Sprout"],[8,"Sapling"],[15,"Young Heartwood"],[24,"Great Heartwood"],[34,"Ancient Heartwood"]];
const heartwoodStage=()=>{ const d=hwDone(); let s=0; HW_STAGES.forEach(([at],i)=>{ if(d>=at) s=i; }); return s; };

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
function cubicAt(P,u){ const v=1-u; return [v*v*v*P[0][0]+3*v*v*u*P[1][0]+3*v*u*u*P[2][0]+u*u*u*P[3][0], v*v*v*P[0][1]+3*v*v*u*P[1][1]+3*v*u*u*P[2][1]+u*u*u*P[3][1]]; }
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
function orb(x,y,kind,st,col,sel,sz=1){
  const t=performance.now()/1000, got=st==='got', open=st==='open', r=(kind==='fruit'?11:kind==='emblem'?15:8.5)*sz;
  if(got) lite(x,y,r*3.2,col,0.75); else if(open) lite(x,y,r*2.4,col,0.25+0.2*Math.sin(t*3));
  b.save(); b.translate(x,y);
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

/* ---------- a friend's tree on the page ---------- */
/* where each line runs, in the tree's area (0..1 across and down; the soil at SOIL) */
const SOIL=0.6;
const TREE_LINES={b:[[[0.5,0.47],[0.34,0.45],[0.2,0.32],[0.12,0.08]],[[0.5,0.36],[0.46,0.26],[0.54,0.16],[0.5,0.03]],[[0.5,0.47],[0.66,0.45],[0.8,0.32],[0.88,0.08]]],
  r:[[[0.5,0.62],[0.4,0.7],[0.22,0.78],[0.1,0.96]],[[0.5,0.62],[0.48,0.74],[0.52,0.86],[0.5,0.98]],[[0.5,0.62],[0.6,0.7],[0.78,0.78],[0.9,0.96]]]};
const TREE_T={b:[0.3,0.53,0.76,1],r:[0.38,0.68,0.98]};
const treeArea=P=>({x:P.x+8,y:P.y+(cardMode()?66:92),w:P.w-16,h:P.h-(cardMode()?66:92)-82});
const curveIn=(A,L)=>L.map(([u,v])=>[A.x+u*A.w,A.y+v*A.h]);
function treeLay(P,id){ const A=treeArea(P);
  return treeNodes(id).map(x=>{ const C=curveIn(A,TREE_LINES[x.line][x.li]), [px,py]=cubicAt(C,TREE_T[x.line][x.i]); return {x,px,py}; }); }
const treeSel=id=>{ const L=treeNodes(id); let s=L.find(x=>x.id===sys.tnode); if(!s){ s=L.find(x=>!whyNot(id,x))||L[0]; sys.tnode=s&&s.id; } return s; };
function drawTreePage(){
  const card=cardMode(), P=sysPage(), T=SYSW.tab, I=SYSW.info, id=whoId(), A=treeArea(P), s=TREE_SEASON[season()]||TREE_SEASON.spring, sel=treeSel(id), lay=treeLay(P,id);
  if(card) drawCards(b);
  rpgWin(P); { const B0=sysBackBtn(), J=B0?{...I,h:B0.y-6-I.y}:I; rpgWin(J); if(B0) rpgWin(B0); drawSysTabs(T); drawSysInfo(J); }
  if(!card) portraitBox(id,P.x+12,P.y+10,64,76);
  nightPage({x:A.x,y:A.y,w:A.w,h:A.h},SOIL);
  const tree=treeOf(id), C=L=>curveIn(A,L);
  /* the roots, the trunk, the branches; light rises from the roots through all that's grown */
  TREE_LINES.r.forEach((L,li)=>{ const k=treeNodes(id).filter(x=>x.line==='r'&&x.li===li&&tree[x.id]).length; bough(C(L),9,3,'#ffd8a0',k?0.4+0.2*k:0.05); if(k) pulses(C(L),'#ffd8a0',2,0.22,true,0.6); });
  canopy(TREE_LINES.b.map(C),card?1:0.7);
  const trunk=C([[0.5,0.63],[0.47,0.52],[0.53,0.44],[0.5,0.34]]); bough(trunk,card?28:20,card?15:11,s.b.slice(0,7),0.6); pulses(trunk,s.b.slice(0,7),3,0.18,false,0.8);
  [[-1],[1]].forEach(([d])=>bough(C([[0.5,0.57],[0.5+d*0.02,0.6],[0.5+d*0.04,0.63],[0.5+d*0.07,0.68]]),card?13:9,3,'#ffd8a0',0.2));        /* (where it flares down into the soil) */
  TREE_LINES.b.forEach((L,li)=>{ const k=treeNodes(id).filter(x=>x.line==='b'&&x.li===li&&tree[x.id]).length, col=TREES[id].branches[li].col; bough(C(L),card?17:11,3,col,k?0.35+0.17*k:0.05); if(k) pulses(C(L),col,2,0.25,false,0.7); });
  motes(A,22,s.a.slice(0,7));
  lay.forEach(({x,px,py})=>{ const st=tree[x.id]?'got':whyNot(id,x)?'shut':'open'; orb(px,py,x.kind,st,x.col,x===sel,card?1:0.8); burstAt(px,py,x.col,x.id); });
  /* the chosen one, in words, below */
  const F={x:P.x+6,y:P.y+P.h-78,w:P.w-12,h:74}; rpgWin(F); const why=sel&&whyNot(id,sel);
  if(sel){ b.fillStyle=tree[sel.id]?'rgba(143,224,122,.22)':why?'rgba(10,15,42,.4)':'rgba(255,214,110,.25)'; b.beginPath(); b.roundRect(F.x+F.w-126,F.y+30,116,36,6); b.fill(); }
  blit();
  TAB_WORDS(T)(); drawSysInfoText(sysBackBtn()?{...I,h:sysBackBtn().y-6-I.y}:I);
  const k=card?1:0.82;
  const sp=sproutsOf(id), rg=grownOn(id,'r'), bg=grownOn(id,'b'), many=memberOrder().length>1;
  if(card){ WS("Skill Tree",P.x+16,P.y+34,22,'#f4f6ff','left',true); WS(PARTY_INFO[id].name+"'s tree  ·  "+SEASON_NAME[season()],P.x+16,P.y+58,13.5,'#ffe08a');
    if(many) WS(HT("◀  ▶  or tap the cards","◀  ▶"),P.x+P.w-14,P.y+30,13,'#c8d4ff','right',true); }
  else { WS(PARTY_INFO[id].name,P.x+86,P.y+30,20*k,'#f4f6ff','left',true); WS("Skill Tree"+(many?"   ◀ ▶":""),P.x+86,P.y+52,13*k,'#ffe08a'); }
  WS("🌱 "+sp+" Sprout"+(sp===1?"":"s"),P.x+P.w-16,P.y+(card?58:74),14*k,'#b8f0a0','right',true);
  WS("Roots "+rg+"  ·  Branches "+bg+" of "+(rg+TREE_FREE),A.x+8,A.y+A.h*SOIL+16,11.5*k,'#ffd8a0','left');
  TREES[id].branches.forEach((B,li)=>{ const [ex,ey]=cubicAt(C(TREE_LINES.b[li]),1); WSfit(B.name,li===1?ex+16:ex+(li===0?-6:6),li===1?ey+5:ey-14,90,12.5*k,B.col,li===2?'right':'left',true); });
  lay.forEach(({x,px,py})=>T_(GLYPH[x.kind]||"",px,py+4*k,10*k,tree[x.id]?'#2a1a30':'rgba(200,210,255,.55)'));
  if(sel){ WSfit(sel.name,F.x+12,F.y+22,F.w-150,15*k,'#f4f6ff','left',true); WS(sel.branch+" · "+({leaf:"leaf",bloom:"blossom",fruit:"fruit"})[sel.kind],F.x+F.w-12,F.y+22,11.5*k,sel.col,'right',true);
    const L=wideLines((sel.say?sel.say+"  ":"")+fxWords(sel.fx),12.5*k,F.w-150); L.slice(0,why&&!tree[sel.id]?1:2).forEach((ln,i)=>WS(ln,F.x+12,F.y+42+i*16,12.5*k,i===0&&sel.say?'#ffe8b8':'#c8d4ff'));
    WSfit(tree[sel.id]?"Grown":why?(sp<nodeCost(sel)&&!/first|roots/.test(why)?nodeCost(sel)+" Sprout"+(nodeCost(sel)>1?"s":""):"Not yet"):(padOn()?PADCH.cross:IS_TOUCH?"Tap":"J")+": grow · "+nodeCost(sel),F.x+F.w-68,F.y+53,108,12.5*k,tree[sel.id]?'#b8f0a0':why?'#8a94c4':'#ffe08a','center',true);
    if(why&&!tree[sel.id]) WSfit(why,F.x+12,F.y+F.h-8,F.w-150,11*k,'#ffb0a8','left'); }
  if(G.msgT>0) WSfit(G.msg,A.x+A.w/2,A.y+16,A.w-20,12.5*k,'#ffe08a','center');
  else WS(PRUNER+" prunes trees in town",A.x+A.w-8,A.y+A.h*SOIL+16,11*k,'#8a94c4','right');
}
/* a glyph in the middle of a node (T, but on its own as the words of a node) */
const T_=(t,x,y,s,col)=>T(t,x,y,wpx(s),col,'center',true);
/* moving about the tree: to the nearest node that way */
function nearestFrom(L,cur,dx,dy){ let best=null, bd=1e9;
  L.forEach(o=>{ if(o===cur) return; const vx=o.px-cur.px, vy=o.py-cur.py, along=vx*dx+vy*dy; if(along<=4) return; const side=Math.abs(vx*dy-vy*dx), d=along+side*2.2; if(d<bd){ bd=d; best=o; } }); return best; }
let PRUNE_ASK=0;
/* Old Pete offers to prune any tree with something grown on it */
function askPrune(who){
  const L=memberOrder().filter(id=>TREES[id]&&grownCount(id)>0);
  askFolk(who,{title:"Prune a tree?",sub:"\"Cut it back and it grows back right.\" "+PRUNE_COST+"c a node",
    answers:L.map(id=>({name:PARTY_INFO[id].name+"  ("+grownCount(id)+", "+grownCount(id)*PRUNE_COST+"c)",
      say:["Hold still now. Snip, snip...",{run:()=>pruneTree(id)}]})).concat([{name:"Not today",say:"Suit yourself. A good tree knows when it's ready."}]),
    none:"Suit yourself. A good tree knows when it's ready."}); }
function treeKey(k){
  const id=whoId(), L=treeLay(sysPage(),id), cur=L.find(o=>o.x.id===sys.tnode)||L[0];
  const dir=isUp(k)?[0,-1]:isDown(k)?[0,1]:isLeft(k)?[-1,0]:isRight(k)?[1,0]:null;
  if(dir){ const nx=nearestFrom(L,cur,dir[0],dir[1]); if(nx) sys.tnode=nx.x.id; else if(dir[0]) stepWho(dir[0]); return; }
  if(isOk(k)){ growNode(id,cur.x); return; }
  if(k==='q'||k==='e'){ stepWho(k==='q'?-1:1); return; }
  if(k==='o'){ say(PRUNER+" in town can prune "+PARTY_INFO[id].name+"'s tree: every Sprout back, "+PRUNE_COST+"c a node."); return; }
  if(isBack(k)) sys.focus='who'; else if(k==='m') G.scene='world';
}
function treeTouch(x,y){ const id=whoId(), P=sysPage(), L=treeLay(P,id);
  if(!cardMode()&&y<P.y+90){ stepWho(x<P.x+P.w/2?-1:1); return; }
  let best=null, bd=22; L.forEach(o=>{ const d=Math.hypot(o.px-x,o.py-y); if(d<bd){ bd=d; best=o; } });
  if(best){ if(sys.tnode===best.x.id) growNode(id,best.x); else sys.tnode=best.x.id; return; }
  const F={x:P.x+P.w-132,y:P.y+P.h-50,w:120,h:40}; if(inRect(F,x,y)){ const s=treeSel(id); if(s) growNode(id,s); } }

/* ---------- the Heartwood's page ---------- */
const hwArea=P=>({x:P.x+8,y:P.y+62,w:P.w-16,h:P.h-62-82});
const HW_SOIL=0.64;
/* where each branch and root runs: branches fan out from the trunk's crown, roots spread below */
function hwLay(P){ const A=hwArea(P), n=HW_BRANCHES.length, cx=A.x+A.w/2, top=A.y+A.h*0.36, out=[], lines=[];
  HW_BRANCHES.forEach((B,i)=>{ const a=Math.PI*(1.08+0.84*i/(n-1)), ex=cx+Math.cos(a)*A.w*0.47, ey=top+Math.sin(a)*A.h*0.34;
    const C=[[cx+(i-(n-1)/2)*3,top+8],[cx+(ex-cx)*0.25,top-A.h*0.05],[cx+(ex-cx)*0.7,ey+A.h*0.12],[ex,ey]]; lines.push({kind:'b',B,C,i});
    out.push({emb:true,B,px:ex,py:ey});
    B.goals.forEach((x,j)=>{ const [px,py]=cubicAt(C,0.24+0.62*j/Math.max(1,B.goals.length-1)); out.push({goal:x,B,px,py}); }); });
  const roots=hwRootNodes(), m=HW_ROOTS.length, sy=A.y+A.h*HW_SOIL;
  HW_ROOTS.forEach((R,li)=>{ const u=m>1?li/(m-1):0.5, ex=A.x+A.w*(0.08+0.84*u), ey=A.y+A.h*(0.95+(Math.abs(u-0.5)<0.2?0.04:0));
    const C=[[cx,sy+2],[cx+(ex-cx)*0.2,sy+A.h*0.1],[cx+(ex-cx)*0.75,sy+A.h*0.12],[ex,ey]]; lines.push({kind:'r',R,C,li});
    roots.filter(x=>x.li===li).forEach(x=>{ const [px,py]=cubicAt(C,[0.38,0.68,0.98][x.i]); out.push({root:x,px,py}); }); });
  return {A,out,lines,cx,top,sy}; }
const hwSelOf=L=>L.out.find(o=>(o.goal?o.goal.id+':'+o.B.k:o.root?o.root.id:'')===sys.hnode);
function drawHeartwoodPage(){
  const P=sysPage(), T=SYSW.tab, I=SYSW.info, L=hwLay(P), A=L.A, s=TREE_SEASON[season()]||TREE_SEASON.spring, stage=heartwoodStage();
  let sel=hwSelOf(L); if(!sel){ sel=L.out.find(o=>o.root&&!hwWhyNot(o.root))||L.out.find(o=>o.goal&&!goalDone(o.goal))||L.out.find(o=>!o.emb); sys.hnode=sel&&(sel.goal?sel.goal.id+':'+sel.B.k:sel.root.id); }
  rpgWin(P); { const B0=sysBackBtn(), J=B0?{...I,h:B0.y-6-I.y}:I; rpgWin(J); if(B0) rpgWin(B0); drawSysTabs(T); drawSysInfo(J); }
  nightPage(A,HW_SOIL);
  /* an aura behind the crown, brighter as it grows */
  lite(L.cx,L.top,A.w*(0.3+0.06*stage),'#8affd8',0.12+0.035*stage); lite(L.cx,L.top,A.w*0.16,'#fff4c8',0.06+0.025*stage);
  /* the roots (lit where grown), the trunk, the branches; light runs down every branch that's flourishing, down the trunk, out to the roots */
  L.lines.filter(l=>l.kind==='r').forEach(l=>{ const k=hwRootNodes().filter(x=>x.li===l.li&&hwRoots()[x.id]).length; bough(l.C,9,3,l.R.col,0.25+0.25*k); pulses(l.C,l.R.col,2,0.2,false,0.3+0.25*k); });
  canopy(L.lines.filter(l=>l.kind==='b').map(l=>l.C),WIDE?1.1:0.75);
  const trunk=[[L.cx,L.sy+4],[L.cx-8,L.sy-A.h*0.1],[L.cx+8,L.top+A.h*0.12],[L.cx,L.top+6]]; bough(trunk,WIDE?40:26,WIDE?22:15,'#a8ffe8',0.5+0.08*stage);
  [[-1],[1]].forEach(([d])=>bough([[L.cx,L.sy-10],[L.cx+d*8,L.sy-2],[L.cx+d*16,L.sy+8],[L.cx+d*30,L.sy+22]],18,4,'#c8fff0',0.3)); pulses(trunk,'#c8fff0',4,0.25,true,0.9);
  L.lines.filter(l=>l.kind==='b').forEach(l=>{ const d=l.B.goals.filter(goalDone).length, f=d/l.B.goals.length; bough(l.C,WIDE?14:10,3,l.B.col,0.15+0.7*f); if(d) pulses(l.C,l.B.col,1+d,0.22,true,0.4+0.6*f); });
  motes(A,30,s.a.slice(0,7));
  L.out.forEach(o=>{ const on=o===sel;
    if(o.emb){ const d=o.B.goals.filter(goalDone).length; orb(o.px,o.py,'emblem',d===o.B.goals.length?'got':d?'open':'shut',o.B.col,false,WIDE?1:0.75); return; }
    if(o.goal){ orb(o.px,o.py,'bloom',goalDone(o.goal)?'got':'shut',o.B.col,on,WIDE?0.9:0.7); return; }
    orb(o.px,o.py,'leaf',hwRoots()[o.root.id]?'got':hwWhyNot(o.root)?'shut':'open',o.root.col,on,WIDE?0.9:0.7); burstAt(o.px,o.py,o.root.col,o.root.id); });
  const F={x:P.x+6,y:P.y+P.h-78,w:P.w-12,h:74}; rpgWin(F);
  if(sel&&sel.goal){ const x=sel.goal, h=Math.min(goalHave(x),goalNeed(x)); gauge(F.x+12,F.y+40,F.w-160,6,h,goalNeed(x),'#f0c84a','#fff0b0'); }
  blit();
  TAB_WORDS(T)(); drawSysInfoText(sysBackBtn()?{...I,h:sysBackBtn().y-6-I.y}:I);
  const k=WIDE?1:0.82;
  WS("The Heartwood",P.x+16,P.y+32,22*k,'#f4f6ff','left',true); WS(HW_STAGES[stage][1]+"  ·  goals "+hwDone()+" of "+hwGoals().length,P.x+16,P.y+54,13*k,'#a8ffe8');
  WS("✦ "+starloam()+" Starloam",P.x+P.w-16,P.y+(WIDE?32:54),15*k,'#e8d0ff','right',true);
  L.out.forEach(o=>{ if(o.emb){ T_(GLYPH[o.B.glyph]||"✦",o.px,o.py+5*k,13*k,'#1a1030'); const i=HW_BRANCHES.indexOf(o.B), end=i===0||i===HW_BRANCHES.length-1, side=o.px<L.cx?-1:1;          /* (the outermost: under their emblem; the rest beside it, outward) */
    if(end) WSfit(o.B.name,o.px,o.py+34*k,90,11.5*k,o.B.col,'center',true); else { const lx=o.px+side*20*k, al=side<0?'right':'left', room=al==='right'?lx-A.x-4:A.x+A.w-4-lx; WSfit(o.B.name,lx,o.py+5,Math.max(30,Math.min(90,room)),11.5*k,o.B.col,al,true); } } });
  WS("Roots: the whole party's",A.x+8,A.y+A.h*HW_SOIL+16,11.5*k,'#e8d0ff','left');
  if(sel&&sel.goal){ const x=sel.goal, done=goalDone(x);
    WSfit(x.name,F.x+12,F.y+24,F.w-150,15*k,'#f4f6ff','left',true); WS(sel.B.name+" branch",F.x+F.w-12,F.y+24,11.5*k,sel.B.col,'right',true);
    WS(done?"Reached!":Math.min(goalHave(x),goalNeed(x)).toLocaleString()+" / "+goalNeed(x).toLocaleString(),F.x+F.w-140,F.y+46,12.5*k,done?'#b8f0a0':'#f4f6ff','left',true);
    WS("+"+x.loam+" Starloam"+(done?" gathered":" when reached"),F.x+12,F.y+64,12*k,'#e8d0ff'); }
  else if(sel&&sel.root){ const x=sel.root, got=hwRoots()[x.id], why=hwWhyNot(x);
    WSfit(x.name,F.x+12,F.y+24,F.w-150,15*k,'#f4f6ff','left',true); WS(x.branch+" root",F.x+F.w-12,F.y+24,11.5*k,x.col,'right',true);
    wideLines((x.say?x.say+"  ":"")+fxWords(x.fx),12.5*k,F.w-150).slice(0,why&&!got?1:2).forEach((ln,i)=>WS(ln,F.x+12,F.y+42+i*16,12.5*k,'#c8d4ff'));
    WSfit(got?"Grown":why?x.cost+" Starloam":(padOn()?PADCH.cross:IS_TOUCH?"Tap":"J")+": grow · "+x.cost+" ✦",F.x+F.w-68,F.y+53,116,12.5*k,got?'#b8f0a0':why?'#8a94c4':'#ffe08a','center',true);
    if(why&&!got) WSfit(why,F.x+12,F.y+F.h-8,F.w-150,11*k,'#ffb0a8','left'); }
  if(G.msgT>0) WSfit(G.msg,A.x+A.w/2,A.y+14,A.w-20,12.5*k,'#ffe08a','center');
}
function hwKey(k){ const L=hwLay(sysPage()), pts=L.out.filter(o=>!o.emb), cur=hwSelOf(L)||pts[0];
  const dir=isUp(k)?[0,-1]:isDown(k)?[0,1]:isLeft(k)?[-1,0]:isRight(k)?[1,0]:null;
  if(dir){ const nx=nearestFrom(pts,cur,dir[0],dir[1]); if(nx) sys.hnode=nx.goal?nx.goal.id+':'+nx.B.k:nx.root.id; return; }
  if(isOk(k)){ if(cur.root) hwGrow(cur.root); else say(goalDone(cur.goal)?"Reached: its light runs down to the roots.":"Not yet: "+Math.min(goalHave(cur.goal),goalNeed(cur.goal))+" of "+goalNeed(cur.goal)+"."); return; }
  if(isBack(k)) sys.focus='tabs'; else if(k==='m') G.scene='world';
}
function hwTouch(x,y){ const L=hwLay(sysPage()); let best=null, bd=20; L.out.forEach(o=>{ if(o.emb) return; const d=Math.hypot(o.px-x,o.py-y); if(d<bd){ bd=d; best=o; } });
  if(!best) return; const key=best.goal?best.goal.id+':'+best.B.k:best.root.id; if(sys.hnode===key&&best.root) hwGrow(best.root); else sys.hnode=key; }
