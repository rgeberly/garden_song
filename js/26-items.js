/* ================================================================
   MORE THINGS TO BUY AND USE
   Food and drink at Big Bro's Bistro and the Tipsy Toad (cheap ones for one friend up to feasts
   for everyone), supplies at Lil's (things for a fight: braced, fired up, troubles to
   throw at pests and cures for the party's; a pest lure), a lozenge at Ginger's, bait and chum
   at Cap'n Dolph's, the Deep Forest's forage, and Tituba's Sticky Paws.
   A good's use (GOODS[k].use, or eat for forage) can have, besides hp/mp/hpAll/mpAll/coffee:
     revive: % of max HP a fallen friend gets back (out of a fight: a friend resting at home
             is back on their feet), clock: the clock's speed (2 or 0.5) for CLOCK_FX_MIN,
     lure: ms of more pests, bait / chum / potent: game minutes of rarer fish / quicker trips,
     guard / guardAll: braced (half damage) until their next turn, fire / fireAll: fired up
             (their next hit doubled, like Focus),
     foe / foeAll: a trouble thrown at one pest / every pest, cure: the troubles it cures
             (a list, or 'all').
   Fight-only things (battleOnly) wait for a fight; the clock, lure, bait, chum and coffee
   aren't offered in one (battleItems). Supplies (kind 'supply') are kept until used, like food, and not sold.
   ================================================================ */
Object.assign(GOODS,{
  /* found rather than bought: having it also gives her its Wardrobe item (35-boutique.js, wardrobeSync).
     The Jaguar Bikini is only crafted, by Sister Colette, from Jaguar Pelts, the jaguar's common drop once the
     jaguar's a pest (PEST_DROPS; the Deeper Woods by day, Dec 15), sewn with silk from cocoons (CRAFTS in 32-social.js; the user, Dec 15) */
  jaguarbikini:{name:"Jaguar Bikini",   value:0, kind:'quest', col:'#dca64c', flavor:"Gold with dark rosettes. Wild. Ruby's Boutique could fit it to you."},
  jaguarpelt:{name:"Jaguar Pelt",       value:30, kind:'drop', col:'#d0a050', flavor:"A scrap of golden fur with black rosettes. Sister Colette could make something of these."},
  /* Big Bro's Bistro */
  muffin:    {name:"Blueberry Muffin",   value:0, kind:'food', col:'#6a70c4', use:{hp:35}, flavor:"Bursting with berries, with a crunchy sugar top."},
  latte:     {name:"Lavender Latte",     value:0, kind:'food', drink:true, col:'#b8a0d8', use:{mp:35}, flavor:"Floral, foamy and very calming."},
  quiche:    {name:"Garden Quiche",      value:0, kind:'food', col:'#e8c86a', use:{hp:30,mp:30}, flavor:"Eggs, cheese and whatever looked good at the market."},
  potpie:    {name:"Chicken Pot Pie",    value:0, kind:'food', col:'#d8a05a', use:{hpAll:40}, flavor:"Big enough to share. Chason insists you don't."},
  lemonade:  {name:"Pink Lemonade",      value:0, kind:'food', drink:true, col:'#f4a0b8', use:{mpAll:40}, flavor:"A whole pitcher, with glasses for everyone."},
  espresso:  {name:"Double Espresso",    value:0, kind:'food', drink:true, col:'#3a2010', use:{clock:2}, flavor:"The day flies by. So do you."},
  chamomile: {name:"Chamomile Tea",      value:0, kind:'food', drink:true, col:'#f0e0a0', use:{clock:0.5}, flavor:"Slow down. Smell the flowers. The day can wait."},
  cake:      {name:"Angel Food Cake",    value:0, kind:'food', col:'#fff4e0', use:{revive:40}, flavor:"So light it could lift anyone back on their feet."},
  sampler:   {name:"Big Bro's Sampler", value:0, kind:'food', col:'#e8a06a', use:{hpAll:65,mpAll:40}, flavor:"You gotta eat huge to get huge."},
  /* (Chason's protein and seafood) */
  shake:     {name:"Protein Shake",      value:0, kind:'food', drink:true, col:'#8a5a3a', use:{fire:1,hp:20}, flavor:"Chocolate, peanut butter and three scoops. Shaken by the biggest arms in Sweetbay."},
  omelette:  {name:"Six-Egg Omelette",   value:0, kind:'food', col:'#f0d040', use:{hp:50}, flavor:"Six eggs. Yolks too. Doc disapproves."},
  steakeggs: {name:"Steak & Eggs",       value:0, kind:'food', col:'#8a4a2a', use:{hp:60,mp:15}, flavor:"Breakfast of champions. Chason asked them."},
  fishtacos: {name:"Blackened Flounder Tacos", value:0, kind:'food', col:'#e8a040', use:{hp:40,mp:20}, flavor:"Spicy, smoky, with a squeeze of satsuma."},
  crabcakes: {name:"Crab Cakes",         value:0, kind:'food', col:'#d8a050', use:{mp:45}, flavor:"More crab than cake. That's the rule."},
  glazedsalmon:{name:"Satsuma-Glazed Salmon", value:0, kind:'food', col:'#f08050', use:{hp:50,mp:35}, flavor:"Seared hard, glazed sweet. Chef's kiss. Mwah."},
  shrimpgrits:{name:"Shrimp & Grits",    value:0, kind:'food', col:'#f0d8a0', use:{hpAll:35}, flavor:"Creamy, buttery, and loaded with shrimp. Comfort food with gains."},
  gumbo:     {name:"Seafood Gumbo",      value:0, kind:'food', col:'#6a3a1a', use:{hpAll:50,mpAll:20}, flavor:"Shrimp, crab and sausage, simmered all day. Cap'n's had four bowls."},
  whitewhale:{name:"The White Whale",    value:0, kind:'food', col:'#e8c070', use:{hpAll:80,mpAll:50}, flavor:"Fried catfish, shrimp, hush puppies and fries, piled as high as a mast. Chason's old nickname. He's at peace with it."},
  /* the Tipsy Toad */
  pretzel:   {name:"Soft Pretzel",       value:0, kind:'food', col:'#c8823a', use:{hp:35}, flavor:"Warm, salty and as big as your head."},
  toadhole:  {name:"Toad-in-the-Hole",   value:0, kind:'food', col:'#d8a04a', use:{hp:50,mp:15}, flavor:"Sausages in a puffy pudding. No toads were harmed."},
  mead:      {name:"Honey Mead",         value:0, kind:'food', drink:true, col:'#e8b84a', use:{mp:45}, flavor:"Sweet, golden and older than Phil. A lot older."},
  chowder:   {name:"Fisherman's Chowder",value:0, kind:'food', col:'#f0e8d0', use:{hpAll:45,mpAll:15}, flavor:"A pot of creamy chowder, thick with whatever the Cap'n caught."},
  wine:      {name:"Elderberry Wine",    value:0, kind:'food', drink:true, col:'#5a2a5a', use:{mpAll:45}, flavor:"A dusty bottle from the back. Phil says it's a very good year, and he'd know."},
  courage:   {name:"Liquid Courage",     value:0, kind:'food', drink:true, col:'#e8702a', use:{fire:1}, flavor:"One sip and you'll fight anything. Two and you'll fight the bartender."},
  feast:     {name:"Phil's Hearty Feast", pic:"gus's hearty feast", value:0, kind:'food', col:'#b8682a', use:{hpAll:70,mpAll:50}, flavor:"Roast, potatoes, pie and gravy. Nobody leaves hungry."},
  /* Lil's supplies */
  cheese:    {name:"Stinky Cheese",      value:0, kind:'supply', col:'#e8d070', use:{lure:180000}, flavor:"Every pest for miles can smell it. So can you."},
  lid:       {name:"Trash Can Lid",      value:0, kind:'supply', col:'#9aa0a8', use:{guard:1}, flavor:"A dented metal lid. Makes a fine shield."},
  umbrella:  {name:"Patio Umbrella",     value:0, kind:'supply', col:'#d85a5a', use:{guardAll:1}, flavor:"Big enough for the whole party to duck under."},
  pepper:    {name:"Pepper Shaker",      value:0, kind:'supply', col:'#3a3a3a', use:{foe:'blind'}, flavor:"Right in the eyes. Not very sporting."},
  rottenegg: {name:"Rotten Egg",         value:0, kind:'supply', col:'#c8d070', use:{foe:'poison'}, flavor:"Found it behind the shed. It's been there a while."},
  net:       {name:"Sticky Net",         value:0, kind:'supply', col:'#c8b88a', use:{foe:'bound'}, flavor:"Tangly, gluey and very hard to wriggle out of."},
  blanket:   {name:"Wet Blanket",        value:0, kind:'supply', col:'#6a8ab0', use:{foe:'weak'}, flavor:"Takes the fight right out of anyone."},
  powder:    {name:"Sleeping Powder",    value:0, kind:'supply', col:'#b8a8e8', use:{foe:'sleep'}, flavor:"One puff and it's off to dreamland."},
  mirror:    {name:"Funhouse Mirror",    value:0, kind:'supply', col:'#a8d8e8', use:{foe:'confuse'}, flavor:"Which way is up? Which one is me?"},
  stinkbomb: {name:"Stink Bomb",         value:0, kind:'supply', col:'#8aa84a', use:{foeAll:'scared'}, flavor:"Clears a room. Clears a garden."},
  antidote:  {name:"Antidote",           value:0, kind:'supply', col:'#6ac88a', use:{cure:['poison']}, flavor:"Tastes awful. Works wonders."},
  eyedrops:  {name:"Eye Drops",          value:0, kind:'supply', col:'#8ac8f0', use:{cure:['blind']}, flavor:"Blink, blink. All clear."},
  salts:     {name:"Smelling Salts",     value:0, kind:'supply', col:'#f0f0e0', use:{cure:['sleep','confuse']}, flavor:"One whiff and you're wide awake, and you know which way is up."},
  chocolate: {name:"Chocolate Bar",      value:0, kind:'supply', col:'#6a3a1a', use:{cure:['weak','scared']}, flavor:"Courage and strength, in a wrapper."},
  propranolol:{name:"Propranolol",       value:0, kind:'supply', noGift:true, col:'#c8b8f0', use:{steady:1200}, flavor:"From Doc, for nerves. Only on days you need one. He takes one every day."},
  tonic:     {name:"Cure-All Tonic",     value:0, kind:'supply', col:'#e85a8a', use:{cure:'all'}, flavor:"An old-timey bottle that claims to cure everything. It actually does."},
  /* Ginger's */
  lozenge:   {name:"Throat Lozenge",     value:0, kind:'supply', col:'#e8a0a0', use:{cure:['hush']}, flavor:"Honey and lemon. Gets your voice back."},
  /* Cap'n Dolph's */
  bait:      {name:"Live Bait",          value:0, kind:'supply', col:'#a8786a', use:{bait:120}, full:true, flavor:"Assorted live baits curated by the Cap'n. Doubles the rate of rare fish. Lasts 2 hours."},
  chum:      {name:"Chum Bucket",        value:0, kind:'supply', col:'#a84a4a', use:{chum:120}, full:true, flavor:"A bucket of frozen ground shad. Shortens the time needed to fish to 15 minutes. Lasts 2 hours."},
  /* stronger: a trip takes 10 minutes (potentMin, fishMinutes in 18-fishing.js) */
  potentchum:{name:"Potent Chum",        value:0, kind:'supply', col:'#6a5a2a', use:{potent:120}, full:true, flavor:"A bucket of chum that Cap'n accidentally stepped in, increasing potency. Shortens the time needed to fish to 10 minutes. Lasts 2 hours."},
  /* the sand fleas' rare find */
  sunscreen: {name:"Sunscreen",          value:0, kind:'supply', col:'#f0c060', use:{hp:20,guard:1}, flavor:"SPF 30. Blocks a shocking amount."},
  /* the Deep Forest's forage (where: gathered there, not on the mountain) */
  fiddlehead:{name:"Fiddleheads",        value:18, kind:'forage', where:'forest', season:'spring', col:'#7ab84a', eat:{hp:15}, flavor:"Curled-up baby ferns. Pick them before they unroll."},
  ramps:     {name:"Wild Ramps",         value:24, kind:'forage', where:'forest', season:'spring', col:'#8ac86a', flavor:"Like garlic and onion had a very strong baby."},
  blackberry:{name:"Blackberries",       value:20, kind:'forage', where:'forest', season:'summer', col:'#3a2a5a', eat:{hp:20}, flavor:"Sweet, dark and worth every thorn."},
  ginseng:   {name:"Wild Ginseng",       value:90, kind:'forage', where:'forest', season:'summer', col:'#d8b888', eat:{mp:30}, flavor:"A gnarled little root. Herbalists pay well for it."},
  hazelnut:  {name:"Hazelnuts",          value:22, kind:'forage', where:'forest', season:'fall',   col:'#a8784a', flavor:"The squirrels got here first, but they missed a few."},
  henwoods:  {name:"Hen of the Woods",   value:40, kind:'forage', where:'forest', season:'fall',   col:'#9a8060', eat:{hp:25,mp:10}, flavor:"A frilly mushroom as big as a hen, sitting at the foot of an oak."},
  turkeytail:{name:"Turkey Tail",        value:30, kind:'forage', where:'forest', season:'winter', col:'#8a6a5a', flavor:"Striped little shelf mushrooms, fanned out like a turkey's tail."},
  wintergreen:{name:"Wintergreen",       value:26, kind:'forage', where:'forest', season:'winter', col:'#3a7a4a', eat:{mp:15}, flavor:"Glossy leaves and red berries that taste like mint."},
  /* the black bear's rare drop: Tituba's (EQUIP) */
  stickypaws:{name:"Sticky Paws",        value:220, kind:'drop', col:'#f0b030', flavor:"Little siamese paws, dripping with wild honey. Everything sticks to them."},
});
/* bought to use, not to sell: food and drink, and supplies */
const boughtGood=k=>GOODS[k]&&(GOODS[k].kind==='food'||GOODS[k].kind==='supply');
const BATTLE_KEYS=['revive','guard','guardAll','fire','fireAll','foe','foeAll','cure'];
const battleOnly=e=>!!e&&['guard','guardAll','fire','fireAll','foe','foeAll','cure'].some(k=>e[k]);
const CLOCK_FX_MIN=360;                     /* the clock items last 6 hours of the game's day */
/* the timed effects that run in the game's minutes (passTime), and their pills */
const MIN_BUFFS=[['clockFast',"Fast clock",'#e8a03a'],['clockSlow',"Slow clock",'#7ac8e8'],
  ['baitMin',"Live bait",'#a8786a'],['chumMin',"Chum",'#c85a5a'],['potentMin',"Potent chum",'#8a7a2a'],['steadyMin',"Steady hands",'#b8a8f0']];   /* (new ones at the end: saved by place, tm) */
function tickMinBuffs(min){ MIN_BUFFS.forEach(([k])=>{ if(G[k]>0) G[k]=Math.max(0,G[k]-min); }); }
const clockMul=()=>G.clockFast>0?2:G.clockSlow>0?0.5:1;
const minText=m=>{ m=Math.ceil(m); return m>=60?Math.floor(m/60)+"h "+String(m%60).padStart(2,'0')+"m":m+"m"; };
const troubleWords=L=>L==='all'?"every trouble":listAnd(L.map(s=>STATUS[s].name));
/* a good's effect in words */
function effText(e){
  if(!e) return "";
  return [e.hp&&"+"+e.hp+"% HP",e.mp&&"+"+e.mp+"% MP",e.hpAll&&"+"+e.hpAll+"% HP to everyone",
    e.mpAll&&"+"+e.mpAll+"% MP to everyone",e.coffee&&"Perky Step (walk faster) for "+Math.round(e.coffee/60000)+" min",
    e.revive&&"a fallen friend is back up with "+e.revive+"% HP",
    e.clock&&(e.clock>1?"the clock runs twice as fast":"the clock runs at half speed")+" for "+CLOCK_FX_MIN/60+" hours",
    e.lure&&"more pests for "+Math.round(e.lure/60000)+" min",
    e.bait&&"twice the rare fish for "+e.bait/60+" hours", e.chum&&"fishing takes "+FISH_MIN_CHUM+" minutes for "+e.chum/60+" hours", e.potent&&"fishing takes "+FISH_MIN_POTENT+" minutes for "+e.potent/60+" hours",
    e.steady&&"steady hands: songs are 10% slower for the rest of the day",
    e.guard&&"one friend braces (half damage until their next turn)", e.guardAll&&"everyone braces (half damage until their next turn)",
    e.fire&&"one friend gets fired up (next hit x2)", e.fireAll&&"everyone gets fired up (next hit x2)",
    e.foe&&STATUS[e.foe].name+" on one pest", e.foeAll&&STATUS[e.foeAll].name+" on every pest",
    e.cure&&"cures "+troubleWords(e.cure)].filter(Boolean).join(", ");
}
/* the friends resting at home after a fall (for a revive out of a fight) */
const restingFriends=()=>Object.keys(G.allies).filter(id=>isHurt(id));
/* use one good: its HP/MP go to member id, party-wide ones to everyone out with her; in a
   fight its guard, fire and cures too (a thrown one: throwInBattle). Returns what it did. */
function useGood(k,id){
  const e=goodEffect(k); id=id||'kaitlyn'; const M=member(id), fight=G.scene==='battle'&&B;
  G.goods[k]--; if(G.goods[k]<=0) delete G.goods[k];
  const mm=memberMaxMp(id);
  let risen=null;
  if(e.revive){
    if(fight){ if(M.hp<=0){ sfxAt('revive_item'); M.hp=pctOf(M.maxhp,e.revive); if(B.st[id]) Object.keys(B.st[id]).forEach(s=>B.st[id][s]=0); }
      else M.hp=Math.min(M.maxhp,M.hp+pctOf(M.maxhp,e.revive)); }
    else if(isHurt(id)){ backUp(id,e.revive/100); risen=PARTY_INFO[id].name+" is back on their feet"; }       /* (back with her, if there's room) */
    else M.hp=Math.min(M.maxhp,M.hp+pctOf(M.maxhp,e.revive)); }
  if(e.hp) M.hp=Math.min(M.maxhp,M.hp+pctOf(M.maxhp,e.hp));
  if(e.mp) M.mp=Math.min(mm,M.mp+pctOf(mm,e.mp));
  if(e.hpAll||e.mpAll) (fight?B.party.filter(standing):everyoneUp()).forEach(p=>{ const N=member(p), nm=memberMaxMp(p);        /* (out of a fight, the friends at home too) */
    if(e.hpAll) N.hp=Math.min(N.maxhp,N.hp+pctOf(N.maxhp,e.hpAll)); if(e.mpAll) N.mp=Math.min(nm,N.mp+pctOf(nm,e.mpAll)); });
  if(e.coffee) G.coffeeT=Math.max(G.coffeeT,e.coffee);
  if(e.lure){ G.lureT=Math.max(G.lureT,e.lure); G.calmT=0; }
  if(e.clock){ if(e.clock>1){ G.clockFast=CLOCK_FX_MIN; G.clockSlow=0; } else { G.clockSlow=CLOCK_FX_MIN; G.clockFast=0; } }
  if(e.bait) G.baitMin=Math.max(G.baitMin||0,e.bait);
  if(e.chum) G.chumMin=Math.max(G.chumMin||0,e.chum);
  if(e.potent) G.potentMin=Math.max(G.potentMin||0,e.potent);
  if(e.steady) G.steadyMin=Math.max(G.steadyMin||0,e.steady);
  if(fight){ const up=B.party.filter(standing), spark=m=>{ const p=slotOf(m); burst(p.x,headOf(m)+14*p.s,'#fff6c8',8,0.08); };
    if(e.guard){ B.guard[id]=true; spark(id); }
    if(e.guardAll) up.forEach(m=>{ B.guard[m]=true; spark(m); });
    if(e.fire){ B.charged[id]=true; spark(id); }
    if(e.fireAll) up.forEach(m=>{ B.charged[m]=true; spark(m); });
    if(e.cure&&B.st[id]){ const L=e.cure==='all'?Object.keys(STATUS):e.cure; L.forEach(s=>{ if(B.st[id][s]) B.st[id][s]=0; }); spark(id); } }
  return risen||effText(e);
}
/* Doc's prescription (the user, Dec 19): thirty propranolol whenever she's out, asked for in his clinic (folkOptions). The first
   time he explains them */
const RX_FIRST=["You get nervous before you play? Me too. Before most things.","This is propranolol. It slows your heart down a little, so your hands stay steady. The whole song feels slower.",
  "Only take one on the days you need it. ...I take one every day."], RX_AGAIN=["Out already? That's thirty performances. Or thirty Thursdays. Here you go."];
function docRefill(who){ const first=!G.story.rx; playStory((first?RX_FIRST:RX_AGAIN).map(text=>({say:'npc',who,text})).concat([{run:()=>{ G.story.rx=true; G.goods.propranolol=(G.goods.propranolol||0)+30; sfxAt('prescription'); say("Got 30 Propranolol!"); autoSave(); }}])); }
function eatGood(k,id){
  const g=GOODS[k], e=goodEffect(k);
  if(!e){ say(g.kind==='quest'||g.kind==='wardrobe'?g.flavor:"Better to sell the "+g.name+"."); sfxAt('cant_do_that'); return; }
  if(battleOnly(e)){ say("Save the "+g.name+" for a fight."); sfxAt('cant_do_that'); return; }
  id=id||'kaitlyn';
  const t=useGood(k,id), who=PARTY_INFO[id].name;
  say(e.revive?t+"! ("+g.name+")":(g.noGift?who+" took "+aOrAn(g.name):g.kind==='supply'?"Used the "+g.name:who+(g.kind==='food'?" had the ":" ate the ")+g.name)+": "+t+".");
  if(g.drink) sfxAt('drink'); else if(!(sfxAt('eat_item')>0)) blip(620,0.06,0.1,'sine'); autoSave();
}
/* ---------- ITEMS IN A FIGHT: all the rules, here (the user, Dec 22: healing items were too strong and too many;
   the reasoning and the numbers before and after: drafts/items-balance-draft.md) ----------
   Out of a fight everything works as it always did. In a fight:
   - A meal can't be eaten: no cooked dish (whatever its stars) and nothing off the Bistro's or the Toad's menu,
     but the few quick bites and drinks in FIGHT_SNACKS. So nothing bought or cooked heals the whole party in a fight.
   - Raw crops, forage and finds that heal can be eaten as before (one friend each), and every supply used as before.
   - Each friend can be fed FIGHT_BITES things that give HP or MP in one fight (bitesLimited: food, crops, forage, finds;
     not supplies, a revive, or a drink that only fires up); after that they're full (fullUp; counted in B.ate as it's eaten,
     with what's already planned for them this round).
   Food that heals but can't be used in a fight says "Not in fights." in the bag and the shops (fightWords). */
const FIGHT_SNACKS=['muffin','pretzel','latte','mead','shake','courage','cake','lastpineapple','mango','chococigar'];      /* (Panama's too, one friend each: what he sells before the last fight has to be of use in it, the user, Dec 26) */
const FIGHT_BITES=3;
const goodHeals=e=>!!e&&!!(e.hp||e.mp||e.hpAll||e.mpAll||e.revive);
function fightOK(k){ const g=GOODS[k], e=goodEffect(k); if(!g||!e) return false;
  if(g.kind==='food') return FIGHT_SNACKS.includes(k);
  return !!(e.hp||e.mp||e.hpAll||e.mpAll||BATTLE_KEYS.some(q=>e[q])); }
const fightWords=k=>GOODS[k].kind==='food'&&goodHeals(goodEffect(k))&&!fightOK(k)?" Not in fights.":"";
function bitesLimited(x){ if(typeof x!=='string') return false;
  if(!isGoodKey(x)){ const e=EAT[x]; return !!(e&&(e.hp||e.mp)); }
  const g=GOODS[x.slice(2)], e=goodEffect(x.slice(2)); return !!(g&&e&&g.kind!=='supply'&&(e.hp||e.mp)); }
const bitesOf=id=>(B&&B.ate&&B.ate[id])||0;
/* (Zoomies: its two moves count too, those picked so far, B.zoom.got, and once it's planned, its then) */
const fullUp=(x,to)=>bitesLimited(x)&&bitesOf(to)+Object.values(B.plan||{}).flatMap(P=>P?[P].concat(P.then||[]):[]).concat(B.zoom?B.zoom.got:[]).filter(P=>P&&P.kind==='item'&&P.to===to&&bitesLimited(P.x)).length>=FIGHT_BITES;
function noteBite(x,to){ if(B&&bitesLimited(x)){ B.ate=B.ate||{}; B.ate[to]=(B.ate[to]||0)+1; } }
/* what can be used in a fight: crops (by species) and goods ('g:'+key) that heal or help, or that can be thrown at a pest,
   in the user's order (Dec 22, fightRank): what gives HP, the least first; MP; both, by their sum; everyone's; revives; cures; what helps
   a friend (guards, fires up); what's thrown at pests. Favourites first, in the same order (a star by each: 12-battle.js) */
function fightRank(x){ const good=isGoodKey(x), e=(good?goodEffect(x.slice(2)):EAT[x])||{}, s=(e.guard||e.guardAll||e.fire||e.fireAll)?0.5:0;     /* (as much HP and something more: just after) */
  if(e.revive) return [4,e.revive]; if(e.hpAll||e.mpAll) return [3,(e.hpAll||0)+(e.mpAll||0)];
  if(e.hp&&e.mp) return [2,e.hp+e.mp+s]; if(e.mp) return [1,e.mp+s]; if(e.hp) return [0,e.hp+s];
  if(e.cure) return [5,e.cure==='all'?99:Array.isArray(e.cure)?e.cure.length:1];
  if(e.guard) return [6,0]; if(e.guardAll) return [6,1]; if(e.fire) return [6,2]; if(e.fireAll) return [6,3];
  if(e.foe) return [7,0]; if(e.foeAll) return [7,1]; return [8,0]; }
function battleItems(){
  const L=goodsList().filter(fightOK).map(k=>'g:'+k).concat(cropList().filter(sp=>EAT[sp]&&(EAT[sp].hp||EAT[sp].mp))), R=new Map(L.map(x=>[x,fightRank(x)]));
  L.sort((a,z)=>{ const A=R.get(a), Z=R.get(z); return (itemFav(z)-itemFav(a))||A[0]-Z[0]||A[1]-Z[1]||itemName(a).localeCompare(itemName(z)); });
  return L;
}
const itemFav=x=>G.favs&&G.favs[isGoodKey(x)?x:'c:'+x]?1:0;
const itemEff=x=>typeof x==='string'&&isGoodKey(x)?goodEffect(x.slice(2)):null;
/* thrown at one pest, or every pest (foeAll): its trouble takes (a boss shakes it off half the time) */
function throwInBattle(x,f){
  const id=actor(), e=itemEff(x), s=e.foe||e.foeAll;
  B.turn='busy'; B.menu='cmd';
  const T=e.foeAll?liveFoes():[f&&f.hp>0?f:liveFoes()[0]].filter(Boolean);
  if(!FX2) hitSound('whoosh',0.6);          /* (else as it leaves their hand: 85-battle-poses.js) */
  anim('eat',800,()=>{ G.goods[x.slice(2)]--; if(G.goods[x.slice(2)]<=0) delete G.goods[x.slice(2)];
    T.forEach(t=>{ focus(t);
      if(t.boss&&Math.random()<0.5){ pop("shrugs it off",EX,EY-34,'#e8eef8',16); return; }
      foeStatus(t,s); });
    B.log=""; },{eater:id});
}
/* ---------- gear perks ----------
   Effects that add up over everything a member wears (EQUIP's perks), so the same kind
   stacks: coin, xp, rarefish (rare fish bite that share more often: pickFish), rare (shares more: 0.15 is +15%; the party's, added up over everyone
   standing: partyPerk), steal (points), song, venom (shares more), bind (a plain hit's chance
   to Bind), twin (the Genji Gloves), immune (troubles they can't get: immuneTo). */
/* what the older one-off gear does, as perks like any other's, so every bonus of a kind is added up in one place (Dec 19) */
const GEAR_BONUS={clawtips:{crit:0.06},mask:{steal:STEAL_MASK},stickypaws:{steal:STEAL_STICKY}};
function perkOf(id,k){ const E=G.equip[id]||{}; let n=0;
  for(const [s] of EQUIP_SLOTS){ const it=EQUIP[E[s]], v=it&&it.perks&&it.perks[k]; if(typeof v==='number') n+=v; const g=GEAR_BONUS[E[s]]; if(g&&g[k]) n+=g[k]; } return n+(typeof treePerk==='function'?treePerk(id,k):0); }   /* (and their skill tree's: 44-trees.js) */
const partyPerk=k=>(B&&G.scene==='battle'?B.party.filter(standing):G.party).reduce((a,id)=>a+perkOf(id,k),0)+(typeof hwPerk==='function'?hwPerk(k):0);   /* (and the Heartwood's roots, once) */
const immuneTo=(id,s)=>partyImmuneTo(s)||EQUIP_SLOTS.some(([sl])=>{ const it=EQUIP[(G.equip[id]||{})[sl]]; return !!(it&&it.perks&&it.perks.immune&&it.perks.immune.includes(s)); })||(typeof treeImmune==='function'&&treeImmune(id,s));
/* (the Rotten Egg was briefly kept as 'egg', Tiny One's egg's key: a save holding eggs with Tiny One past
   the egg stage gets them back as Rotten Eggs) */
function rottenEggFix(){ if(G.goods.egg>0&&G.story&&G.story.tiny&&G.story.tiny!=='egg'&&G.story.tiny!=='lost'){ G.goods.rottenegg=(G.goods.rottenegg||0)+G.goods.egg; delete G.goods.egg; } }
/* a save from before some finds could be worn: one of each it holds (and doesn't wear yet) becomes gear */
function dropsToGear(){
  Object.keys(G.goods).forEach(k=>{ const g=(typeof DROP_GEAR!=='undefined'&&DROP_GEAR[k])||k;
    if(G.goods[k]>0&&EQUIP[g]&&!EQUIP[g].cost&&!G.gear[g]&&GOODS[k]&&GOODS[k].kind==='drop'){ G.gear[g]=1; if(--G.goods[k]<=0) delete G.goods[k]; } });
}
/* ---------- what a member has going for them, for the Status page ----------
   Every bonus of a kind as one line, however many things it comes from (their gear, their skill tree, the Heartwood's
   roots): what's really added up in a fight (perkOf, partyPerk). party: everyone's. Plain stats show in the bars, but
   for the skill tree's, listed here too. */
const OWN_FX=['kick','fang','song','night','crit','dodge','heal','regen','guard','focus','pep','venom','venomTurns','steal','bind','rarefish','quiet','day','gnaw','inspire','songCost','songFirst','mpRegen','rest','shake','fourth'];
const PARTY_FX=['coin','xp','rare'], pct=v=>Math.round(v*100)+"%";
function memberEffects(id){
  const L=[], add=(t,party)=>L.push({t,party:!!party}), words=(fx,party)=>{ if(Object.keys(fx).length) fxWords(fx).replace(/\.$/,'').split('. ').forEach(t=>add(t,party)); };
  const own={}, all={}, worn=EQUIP_SLOTS.map(([s])=>(G.equip[id]||{})[s]).filter(Boolean);
  OWN_FX.forEach(k=>{ const v=perkOf(id,k); if(v) own[k]=v; });
  if(typeof treeStat==='function') TREE_STAT_KEYS.forEach(k=>{ const v=treeStat(id,k); if(v) own[k]=v; });
  if(perkOf(id,'twin')>0) add("Physical attacks land twice, at 80%");
  words(own);
  if(worn.includes('dentures')) add("Pests go for him more");
  Object.keys(STATUS).filter(s=>immuneTo(id,s)).forEach(s=>add("Can't be "+troubleBe(s)));
  if(typeof hwPerk==='function'&&typeof hwRootNodes==='function') hwRootNodes().filter(x=>hwRoots()[x.id]).forEach(x=>{ for(const k in x.fx) if(!PARTY_FX.includes(k)) all[k]=(all[k]||0)+x.fx[k]; });
  PARTY_FX.forEach(k=>{ const v=partyPerk(k); if(v) all[k]=v; });
  words(all,true);
  return L; }
/* ---------- the shops' rows ---------- */
/* (full: its flavor says just what it does, the user's own words, so that's shown instead) */
const goodRow=(k,cost)=>({name:GOODS[k].name,cost,art:{good:k},desc:GOODS[k].full?GOODS[k].flavor:cap(effText(goodEffect(k)))+"."+fightWords(k),
  stock:SHOP_MAX_QTY,have:G.goods[k]||0,buy:()=>addGood(k)});
const CAFE_MENU=[['coffee',30],['tea',24],['bun',28],['muffin',18],['latte',22],['quiche',45],['potpie',300],
  ['lemonade',300],['espresso',60],['chamomile',120],['cake',500],['sampler',1000],
  ['shake',80],['omelette',40],['steakeggs',70],['fishtacos',55],['crabcakes',60],['glazedsalmon',150],['shrimpgrits',250],
  ['gumbo',700],['whitewhale',3000]];
const BAR_MENU=[['cider',200],['toddy',200],['pretzel',18],['toadhole',35],['mead',38],['courage',200],
  ['chowder',600],['wine',400],['feast',2500]];
const JUNK_SUPPLIES=[['cheese',60],['lid',40],['umbrella',160],['pepper',50],['rottenegg',45],['net',70],['blanket',55],
  ['powder',85],['mirror',90],['stinkbomb',130],['antidote',25],['eyedrops',25],['salts',35],['chocolate',30],['tonic',120]];
const MUSIC_SUPPLIES=[['lozenge',30]], FISH_SUPPLIES=[['bait',500],['chum',200],['potentchum',400]];
const goodRows=L=>L.map(([k,c])=>goodRow(k,c));

/* ---------- the Deep Forest's pickups: like the mountain's, in spots of their own each day ---------- */
const FOREST_GATHER_N=6;            /* (was 10) */
function forestGatherToday(){
  if(G.daily.fday===G.day&&G.daily.fspots) return;
  if(G.daily.fday!==G.day) G.daily.fpicked=[];
  G.daily.fday=G.day; G.daily.fspots=null;
  const M=PLACES.forest; if(!placeCol('forest')||!AREA_ZONE.forest) return;
  let s=G.day*69621+11; const rr=()=>{ s=(s*16807)%2147483647; return s/2147483647; };
  const L=[];
  for(let i=0;i<4000&&L.length<FOREST_GATHER_N;i++){ const x=Math.round(40+rr()*(M.w-80)), y=Math.round(60+rr()*(M.h-120));
    const open=!placeSolidIn('forest',x,y)&&!placeSolidIn('forest',x-10,y)&&!placeSolidIn('forest',x+10,y)&&!placeSolidIn('forest',x,y-10);
    if(open&&L.every(([a,b])=>Math.hypot(a-x,b-y)>80)&&findOk('forest',x,y)) L.push([x,y]); }
  G.daily.fspots=L;
}
