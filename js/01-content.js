/* ================================================================
   CONTENT
   ================================================================ */
/* grow: growth points to fill the bar (a good song gives ~130), less in its best season.
   New species go at the end: saves store plots by their place in this list. */
const SPECIES={
  strawberry:{name:"Strawberry",kind:'bed',fruit:'#e8433f',dk:'#9c1f1f',cost:20,value:40, xp:8, notes:10,grow:700, best:'spring',
              flavor:"Sweet, red and impossible to eat just one."},
  tomato    :{name:"Tomato",    kind:'bed',fruit:'#f0503a',dk:'#a4281c',cost:26,value:52, xp:10,notes:12,grow:820, best:'summer',
              flavor:"Technically a fruit. Emotionally a vegetable."},
  sunflower :{name:"Sunflower", kind:'bed',fruit:'#f0c44a',dk:'#a4801a',cost:30,value:60, xp:11,notes:12,grow:900, best:'summer',
              flavor:"A seed-packed face that always looks on the bright side."},
  blueberry :{name:"Blueberry", kind:'bed',fruit:'#5a70c4',dk:'#2b3a66',cost:24,value:48, xp:9, notes:11,grow:780, best:'spring',
              flavor:"Tiny blue bursts of brain fuel."},
  lemongrass:{name:"Lemongrass",kind:'bed',fruit:'#9ed860',dk:'#5f9436',cost:16,value:32, xp:7, notes:9, grow:600, best:'summer',
              flavor:"Smells so fresh that pests politely leave."},
  squash    :{name:"Squash",    kind:'bed',fruit:'#f0a02a',dk:'#a4610f',cost:34,value:68, xp:12,notes:13,grow:960, best:'fall',
              flavor:"Hearty and filling. Squash that hunger!"},
  melon     :{name:"Heirloom Melon",kind:'raised',fruit:'#8ad86a',dk:'#3f7a33',cost:48,value:118,xp:20,notes:14,grow:1150,best:'summer',
              flavor:"An old family variety, pampered in a raised bed."},
  satsuma   :{name:"Satsuma",   kind:'tree',fruit:'#ffa83a',dk:'#c06a12',cost:70,value:145,xp:20,notes:15,grow:1250,best:'winter',
              flavor:"Peels in one go if you're lucky. Zippy!"},
  muscadine :{name:"Muscadine", kind:'tree',fruit:'#7d4aa8',dk:'#42245c',cost:64,value:132,xp:18,notes:14,grow:1300,best:'fall',
              flavor:"Wild grapes with a musky perfume pests can't resist."},
  avocado   :{name:"Avocado",   kind:'tree',fruit:'#4a7a33',dk:'#26421b',cost:82,value:168,xp:22,notes:16,grow:1500,best:'spring',
              flavor:"Creamy, pricey and very good for you. Guac and roll!"},
  radish    :{name:"Radish",    kind:'bed',fruit:'#e0405a',dk:'#8a1f34',cost:12,value:26, xp:6, notes:8, grow:450, best:'spring',
              flavor:"Small, spicy and raring to go."},
  carrot    :{name:"Carrot",    kind:'bed',fruit:'#f0802a',dk:'#a4500f',cost:18,value:38, xp:7, notes:9, grow:640, best:'fall',
              flavor:"Crunchy and good for the eyes, or so the rabbits claim."},
  beet      :{name:"Beet",      kind:'bed',fruit:'#9a2050',dk:'#5a1030',cost:22,value:46, xp:8, notes:10,grow:720, best:'winter',
              flavor:"Earthy, sweet and impossible to beat."},
  /* pricey and quick, but not much of a meal */
  pumpkin   :{name:"Pumpkin",   kind:'ground',fruit:'#f08a2a',dk:'#a4520f',cost:56,value:132,xp:18,notes:12,grow:820,best:'fall',
              flavor:"Big, round and quick to grow, but mostly just good for pie."},
  collards  :{name:"Collard Greens",kind:'raised',fruit:'#3f8a4a',dk:'#1f5a2c',cost:42,value:104,xp:17,notes:13,grow:1050,best:'winter',
              flavor:"A little frost only makes them sweeter. Worth the long simmer."},
};
const SPECIES_ORDER=Object.keys(SPECIES);
/* what she buys and plants: a seed, or for a fruit tree a sapling */
const seedName=sp=>SPECIES[sp].name+(SPECIES[sp].kind==='tree'?" sapling":" seed");
/* seeds in the order of the seasons they do best in (for the shop and the bag) */
const SEASON_RANK={spring:0,summer:1,fall:2,winter:3};
const bySeason=L=>L.slice().sort((a,z)=>SEASON_RANK[SPECIES[a].best]-SEASON_RANK[SPECIES[z].best]||SPECIES_ORDER.indexOf(a)-SPECIES_ORDER.indexOf(z));
/* the order the shop gets them in: three to start, one more each garden level */
const UNLOCK_ORDER=['strawberry','tomato','sunflower','radish','blueberry','carrot','lemongrass','beet',
  'squash','melon','collards','pumpkin','satsuma','muscadine','avocado'];
const unlockedFor=lv=>UNLOCK_ORDER.slice(0,2+lv);
/* What eating a harvested crop does (from the Items menu). hp/mp restore that share (%) of
   the eater's max HP and MP (pctOf), so they keep up as she grows; the rest are timed in
   real ms: speed = walk 25% faster, calm = pests come half as often, lure = pests come
   twice as often (more battles, more XP). */
const EAT={
  strawberry:{hp:20},                blueberry:{mp:20},
  tomato:    {hp:15,mp:10},          sunflower:{speed:60000},
  lemongrass:{calm:120000},          squash:   {hp:35},
  melon:     {hp:40,mp:20},          satsuma:  {mp:30,speed:30000},
  muscadine: {lure:120000},          avocado:  {hp:55,mp:55},
  radish:    {hp:10},                carrot:   {mp:20},
  beet:      {hp:25,mp:10},          pumpkin:  {hp:15},
  collards:  {hp:30,mp:10},
};
/* a share (%) of a max, at least 1 */
const pctOf=(max,p)=>Math.max(1,Math.round(max*p/100));
function eatText(sp){
  const e=EAT[sp]||{}, L=[];
  if(e.hp) L.push("+"+e.hp+"% HP");
  if(e.mp) L.push("+"+e.mp+"% MP");
  if(e.speed) L.push("Perky Step (walk faster) for "+Math.round(e.speed/1000)+"s");
  if(e.calm) L.push("fewer pests for "+Math.round(e.calm/60000)+" min");
  if(e.lure) L.push("more pests for "+Math.round(e.lure/60000)+" min");
  return L.join(", ")||"tasty";
}
/* sale price of one harvested crop at the stall */
const sellPrice=sp=>Math.round(SPECIES[sp].value*(yardOn('arch')?1.15:1));
/* Pests. def softens hits on them, agi decides when they act; min: garden level they
   start turning up at; night: only after dark. On its turn a pest picks one of its
   skills by weight w:
     kind 'hit' one of the party, 'all' the whole party, 'multi' hits random members
     `hits` times, 'steal' takes coins, 'heal' mends itself (share of max HP),
     'guard' halves damage to it until its next turn, 'charge' makes its next hit
     double. pow scales its attack; st a status it may leave (chance p): poison,
     blind, sleep, weak, scared; drain heals it by that share of the damage; miss a
     chance to miss. fx is the effect drawn (see drawFoeFx). lv: the level it turns up
   at (stats grow from there, see pestStats); fly: hovers in battle; where:'mountain': only
   on the mountain trail; size: drawn bigger or smaller in
   battle (the HOA President towers over Kaitlyn; the raccoon is 0.7); about: its flavor. */
const PESTS={
  beetle :{name:"Dung Beetle",  hp:26, atk:4, def:3, agi:3,  xp:14, coin:5, min:1, col:'#a8781e',lv:1,
          about:"Rolls its lunch around all day. Proud of it, too.",skills:[
    {name:"Headbutt",kind:'hit',pow:1,w:3,fx:'bash'},
    {name:"Dung Ball",kind:'all',pow:0.6,w:2,fx:'ball'}]},
  wasp   :{name:"Paper Wasp",   hp:20, atk:6, def:2, agi:10, xp:16, coin:6, min:1, col:'#e8b02a',lv:1,fly:true,
          about:"Builds paper houses and takes zero visitors.",skills:[
    {name:"Sting",kind:'hit',pow:1,w:3,st:'poison',p:0.4,fx:'sting'},
    {name:"Swarm Buzz",kind:'all',pow:0.55,w:2,fx:'buzz'}]},
  rat    :{name:"Garden Rat",   hp:34, atk:5, def:3, agi:8,  xp:20, coin:8, min:2, col:'#8a8072',lv:2,
          about:"Twitchy whiskers, sticky paws. Keep an eye on your coin purse.",skills:[
    {name:"Bite",kind:'hit',pow:1,w:3,fx:'bite'},
    {name:"Gnaw",kind:'hit',pow:0.7,w:2,st:'weak',p:0.6,fx:'bite'},
    {name:"Pilfer",kind:'steal',w:1,fx:'steal'}]},
  saddleback:{name:"Saddleback",hp:47, atk:8, def:4, agi:2,  xp:22, coin:9, min:2, col:'#8fc43a',lv:3,
          about:"Cute little saddle, very rude spines. Do not pet.",skills:[
    {name:"Sting",kind:'hit',pow:1,w:3,st:'poison',p:0.7,fx:'sting'},
    {name:"Spine Burst",kind:'all',pow:0.6,w:2,st:'poison',p:0.3,fx:'spines'}]},
  seagull:{name:"Seagull",      hp:45, atk:7, def:2, agi:12, xp:21, coin:9, min:2, col:'#e8eef4',lv:3,fly:true,
          about:"Miles from any beach and still screaming about chips.",skills:[
    {name:"Peck",kind:'hit',pow:1,w:3,fx:'peck'},
    {name:"Dive Bomb",kind:'hit',pow:1.6,w:2,miss:0.3,fx:'dive'},
    {name:"Snatch",kind:'steal',w:1,fx:'steal'}]},
  ghost  :{name:"Shy Ghost",    hp:47, atk:6, def:2, agi:7,  xp:27, coin:10,min:2, col:'#bfe8e0',night:true,lv:3,fly:true,
          about:"Only comes out after dark. Probably just wants a friend.",skills:[
    {name:"Boo!",kind:'hit',pow:0.5,w:2,st:'scared',p:0.7,fx:'boo'},
    {name:"Chill Touch",kind:'hit',pow:1,w:3,drain:0.5,fx:'chill'},
    {name:"Fade Away",kind:'guard',w:1,fx:'fade'}]},
  crab   :{name:"Hermit Crab",  hp:69, atk:7, def:8, agi:3,  xp:26, coin:10,min:3, col:'#c46a3a',lv:4,
          about:"Lives in a borrowed shell and pinches first, asks later.",skills:[
    {name:"Pinch",kind:'hit',pow:1,w:3,fx:'pinch'},
    {name:"Shell Up",kind:'guard',w:1,fx:'shell'},
    {name:"Claw Crush",kind:'hit',pow:1.5,w:1,fx:'pinch',mark:'crunch'}]},
  crow   :{name:"Spiteful Crow",hp:57, atk:8, def:3, agi:11, xp:28, coin:11,min:3, col:'#3a5aa8',lv:4,
          about:"Clever, petty and remembers your face. Forever.",skills:[
    {name:"Peck",kind:'hit',pow:1,w:3,fx:'peck'},
    {name:"Mocking Caw",kind:'hit',pow:0.4,w:2,st:'blind',p:0.8,fx:'caw'},
    {name:"Talon Rake",kind:'all',pow:0.7,w:2,fx:'claw'}]},
  raccoon:{name:"Raccoon",      hp:84, atk:12, def:5, agi:8,  xp:36, coin:14,min:4, col:'#8a8f96',lv:6,size:0.7,
          about:"A masked bandit with a gourmet taste for garbage.",skills:[
    {name:"Swipe",kind:'hit',pow:1,w:3,fx:'claw'},
    {name:"Trash Toss",kind:'all',pow:0.75,w:2,fx:'trash'},
    {name:"Snack Break",kind:'heal',heal:0.25,w:1,fx:'snack'}]},
  woo    :{name:"Tricky Woo",   hp:90, atk:13, def:4, agi:13, xp:40, coin:16,min:4, col:'#f4f4f4',lv:7,
          about:"The neighbors' dog. Too fast, too fluffy, too good at puppy eyes.",skills:[
    {name:"Nip",kind:'hit',pow:1,w:3,fx:'bite'},
    {name:"Puppy Eyes",kind:'hit',pow:0,w:2,st:'sleep',p:0.75,fx:'hearts'},
    {name:"Zoomies",kind:'multi',pow:0.6,hits:3,w:2,fx:'zoom'}]},
  vghost :{name:"Vengeful Ghost",hp:110,atk:19,def:4, agi:9,  xp:55, coin:20,min:5, col:'#8ac4f0',night:true,lv:9,fly:true,
          about:"A ghost with a grudge. Something about a lost prize pumpkin.",skills:[
    {name:"Wail",kind:'all',pow:0.8,w:2,st:'scared',p:0.3,fx:'wail'},
    {name:"Spectral Grasp",kind:'hit',pow:1.1,w:3,drain:0.5,fx:'chill'},
    {name:"Curse",kind:'hit',pow:0.5,w:1,st:'weak',p:1,fx:'curse'},
    {name:"Gather Gloom",kind:'charge',w:1,fx:'gloom'}]},
  /* the mountain's own (where:'mountain': never in the garden) */
  goat   :{name:"Mountain Goat",hp:116, atk:18, def:6.2, agi:12, xp:60, coin:20,min:1, col:'#d8d0c0',lv:9,where:'mountain',
          about:"Will eat your hat, your map and your lunch. Then headbutt you for dessert.",skills:[
    {name:"Headbutt",kind:'hit',pow:1,w:3,fx:'bash'},
    {name:"Bleat",kind:'all',pow:0.3,w:2,st:'scared',p:0.4,fx:'caw'},
    {name:"Ram Charge",kind:'charge',w:1,fx:'gloom'}]},
  boar   :{name:"Wild Boar",    hp:157, atk:23,def:7.4, agi:8,  xp:75, coin:26,min:1, col:'#6a5040',lv:11,where:'mountain',
          about:"Bristly, grumpy and built like a fridge. Snorts at everything, especially you.",skills:[
    {name:"Gore",kind:'hit',pow:1.1,w:3,fx:'bash'},
    {name:"Tusk Toss",kind:'hit',pow:1.5,w:1,miss:0.25,fx:'claw'},
    {name:"Mud Wallow",kind:'guard',w:1,fx:'shell'}]},
  bear   :{name:"Black Bear",   hp:235,atk:33,def:8.7, agi:7,  xp:121, coin:40,min:1, col:'#2e2a2a',lv:14,where:'mountain',
          about:"Mostly wants berries and naps. You are standing between it and both.",skills:[
    {name:"Swipe",kind:'hit',pow:1.1,w:3,fx:'claw'},
    {name:"Maul",kind:'hit',pow:1.7,w:1,fx:'bite'},
    {name:"Roar",kind:'all',pow:0.4,w:1,st:'scared',p:0.5,fx:'megaphone'},
    {name:"Honey Break",kind:'heal',heal:0.2,w:1,fx:'snack'}]},
  /* the Deep Forest's own (where:'forest'), past the mountain: Lv.11-16. pack: [min, max] more of
     its kind come with it; packBonus: each packmate still standing makes its hits that much harder;
     furyAt: the share of HP it gets furious at (FURY_AT otherwise); intro/noFlee/outro: a boss's lines;
     back: stands on the back row in battle; one: never more than one in a fight */
  wolf   :{name:"Timber Wolf",  hp:187,atk:43,def:8.9, agi:17, xp:143, coin:39,min:1, col:'#7a7a80',lv:19,where:'forest',pack:[1,2],packBonus:0.15,
          about:"Never alone. If you see one, count again.",skills:[
    {name:"Bite",kind:'hit',pow:1,w:3,fx:'bite'},
    {name:"Pack Howl",kind:'charge',w:1,fx:'megaphone'},
    {name:"Lunge",kind:'hit',pow:1.5,w:1,fx:'bite'}]},
  turkey :{name:"Wild Turkey",  hp:176,atk:41,def:7.4, agi:22, xp:139, coin:36,min:1, col:'#8a5a3a',lv:19,where:'forest',
          about:"Thinks it's the apex predator. Is extremely loud about it.",skills:[
    {name:"Peck",kind:'hit',pow:1,w:3,fx:'peck'},
    {name:"Peck Peck Peck",kind:'multi',pow:0.5,hits:3,w:2,fx:'peck'},
    {name:"Gobble",kind:'all',pow:0.3,w:1,st:'scared',p:0.3,fx:'megaphone'},
    {name:"Strut",kind:'guard',w:1,fx:'shell'}]},
  toadstool:{name:"Toadstool Sprite",hp:207,atk:42,def:10.4,agi:10,xp:151, coin:41,min:1, col:'#d04a3a',lv:20,where:'forest',
          about:"Mushrooms, mushrooms, crawlin' on your body.",skills:[
    {name:"Puff",kind:'hit',pow:0.8,w:3,st:'confuse',p:0.35,fx:'gloom'},
    {name:"Spore Cloud",kind:'all',pow:0.5,w:2,st:'poison',p:0.5,fx:'gloom'},
    {name:"Soak Up Rain",kind:'heal',heal:0.2,w:1,fx:'snack'}]},
  badger :{name:"Honey Badger", hp:266,atk:55,def:15.4,agi:13.5,  xp:181, coin:49,min:1, col:'#5a5a5a',lv:21,where:'forest',furyAt:0.5,
          about:"Doesn't care. About anything. Especially you.",skills:[
    {name:"Claw",kind:'hit',pow:1.1,w:3,fx:'claw'},
    {name:"Frenzy",kind:'multi',pow:0.6,hits:3,w:2,fx:'claw'},
    {name:"Dig In",kind:'guard',w:1,fx:'shell'}]},
  owl    :{name:"Great Horned Owl",hp:214,atk:58,def:7.7,agi:18.5,xp:186, coin:51,min:1, col:'#8a6a4a',lv:22,where:'forest',night:true,fly:true,
          about:"Asks 'who?' but already knows. It's you.",skills:[
    {name:"Silent Swoop",kind:'hit',pow:1.3,w:3,fx:'dive'},
    {name:"Glare",kind:'hit',pow:0.6,w:2,st:'blind',p:0.5,fx:'caw'},
    {name:"Hoot",kind:'all',pow:0.3,w:1,st:'hush',p:0.4,fx:'caw'}]},
  moose  :{name:"Bull Moose",   hp:394,atk:64,def:18.5,agi:11.5,  xp:240,coin:70,min:1, col:'#5a3a2a',lv:23,where:'forest',back:true,one:true,
          about:"Half a ton of bad mood on stilts.",skills:[
    {name:"Hoof",kind:'hit',pow:1,w:3,fx:'kick'},
    {name:"Antler Charge",kind:'hit',pow:1.4,w:2,st:'bound',p:0.3,fx:'zoom'},
    {name:"Stomp",kind:'all',pow:0.6,w:2,st:'weak',p:0.3,fx:'bash'},
    {name:"Bellow",kind:'charge',w:1,fx:'megaphone'}]},
  bigfoot:{name:"Bigfoot",proper:true,      hp:2250,acts:2,atk:168,def:17,agi:17,  xp:16500,coin:285,min:1,col:'#6a4a30',lv:32,where:'forest',boss:true,size:1.5,
          intro:"Bigfoot crashes out of the trees!",noFlee:"Bigfoot blocks the trail!",outro:"Bigfoot vanishes into the trees! ",
          about:"Real. Known as \"Meter\" in Europe.",skills:[
    {name:"Big Slap",kind:'hit',pow:1,w:3,fx:'bash'},
    {name:"Boulder Toss",kind:'hit',pow:1.5,w:2,fx:'bash'},
    {name:"Ground Pound",kind:'all',pow:0.8,w:2,st:'weak',p:0.4,fx:'bash'},
    {name:"Camera Shy",kind:'hide',heal:0.15,w:1,fx:'fade'}]},
  hoa    :{name:"HOA President",intro:"The HOA President demands a word!",noFlee:"The HOA President blocks the gate!",outro:"The HOA President retreats! ",hp:1250,acts:2,atk:73,def:8, agi:9,  xp:4750,coin:85,min:5, col:'#c9b48a',boss:true,few:true,size:1.4,lv:18,
          about:"Clipboard in hand and a bylaw for everything. Even your gnomes.",skills:[
    {name:"Citation",kind:'hit',pow:1.2,w:3,fx:'paper'},
    {name:"Noise Complaint",kind:'all',pow:0.8,w:2,fx:'megaphone'},
    {name:"Fine",kind:'steal',w:1,fx:'steal'},
    {name:"Bylaw Lecture",kind:'hit',pow:0,w:1,st:'sleep',p:0.8,fx:'paper'}]},
  /* the beach's own (where:'beach', Dec 15; the hermit crab and seagull turn up there too: BEACH_ALSO) */
  ghostcrab:{name:"Ghost Crab",  hp:55, atk:7, def:6, agi:12, xp:24, coin:10,min:1, col:'#e0d4a8',lv:4,where:'beach',pack:[1,2],
          about:"Pale as the sand and twice as fast. Pinches whatever it can't outrun.",skills:[
    {name:"Pinch",kind:'hit',pow:1,w:3,fx:'pinch'},
    {name:"Pinch Pinch",kind:'multi',pow:0.55,hits:2,w:2,fx:'pinch'},
    {name:"Burrow",kind:'guard',w:1,fx:'shell'}]},
  /* pierce: the blow ignores bracing and shells */
  heron  :{name:"Great Blue Heron",hp:70,atk:10,def:3.2, agi:9.5,  xp:31, coin:12,min:1, col:'#7a8aa8',lv:5,where:'beach',
          about:"Stands perfectly still for an hour. Then, suddenly, beak.",skills:[
    {name:"Jab",kind:'hit',pow:1,w:3,fx:'peck'},
    {name:"Spear",kind:'hit',pow:1.4,w:2,pierce:true,fx:'peck'},
    {name:"Stand Still",kind:'guard',w:1,fx:'shell'}]},
  /* (the rest of the beach's, Dec 16.) dodge: how often a physical blow misses it (dodged, 12-battle.js); noShadow: too small to cast one; gulp: swallows one
     of the party, who loses a turn and is spat back out; songWeak: how much harder songs hit it; sea: it also
     drifts about in the sea, the one pest that bothers her while she swims (39-sea-pests.js) */
  jelly  :{name:"Moon Jellyfish",hp:69, atk:9, def:3.2, agi:10.5, xp:33, coin:13,min:1, col:'#9ab8f0',lv:6,where:'beach',fly:true,dodge:0.2,sea:true,
          about:"No brain, no heart, no bones. Somehow still rude.",skills:[
    {name:"Sting",kind:'hit',pow:0.9,w:3,st:'poison',p:0.5,fx:'sting'},
    {name:"Tentacle Tangle",kind:'multi',pow:0.5,hits:3,w:2,st:'poison',p:0.15,fx:'sting'},
    {name:"Drift",kind:'guard',w:1,fx:'fade'}]},
  pelican:{name:"Brown Pelican", hp:118,atk:10, def:4.2, agi:4.5,  xp:42, coin:16,min:1, col:'#8a6a4a',lv:7,where:'beach',
          about:"Its beak can hold more than its belly can. It's willing to test that on you.",skills:[
    {name:"Beak Bonk",kind:'hit',pow:1,w:3,fx:'peck'},
    {name:"Gulp",kind:'hit',pow:0.6,w:2,gulp:true,fx:'bite'},
    {name:"Belly Flop",kind:'all',pow:0.6,w:1,fx:'bash'}]},
  horseshoe:{name:"Horseshoe Crab",hp:100,atk:11,def:15.9,agi:4.5,  xp:46, coin:17,min:1, col:'#8a5a30',lv:8,where:'beach',
          about:"Older than the dinosaurs, and it has seen off worse than you.",skills:[
    {name:"Tail Poke",kind:'hit',pow:0.9,w:3,fx:'sting'},
    {name:"Shell Bash",kind:'hit',pow:1.4,w:2,fx:'bash'},
    {name:"Dig In",kind:'guard',w:2,fx:'shell'}]},
  fleas  :{name:"Sand Flea Swarm",hp:94,atk:14,def:4.2, agi:17.5, xp:50, coin:18,min:1, col:'#d8b070',lv:9,where:'beach',songWeak:1.5,noShadow:true,
          about:"One is nothing. This isn't one. They can't stand a good tune.",skills:[
    {name:"Nibble",kind:'multi',pow:0.4,hits:3,w:3,fx:'bite'},
    {name:"Bite Bite Bite",kind:'multi',pow:0.35,hits:5,w:2,st:'blind',p:0.15,fx:'bite'},
    {name:"Scatter",kind:'guard',w:1,fx:'fade'}]},
  /* Cancer: under the dock the first time, always Lv.10 (dockTick, 39-sea-pests.js), then now and then on summer
     nights, at the party's level */
  cancer :{name:"Cancer",proper:true,        hp:800,acts:2,atk:39,def:10, agi:9,  xp:1550,coin:105,min:1, col:'#3a6ab0',lv:12,where:'beach',boss:true,few:true,size:1.25,night:true,
          intro:"Cancer, king of the dock, rises from the deep!",noFlee:"Cancer's claws block the way!",outro:"Cancer sinks back into the dark! ",
          about:"A blue crab the size of a truck, in armor it took from something bigger.",skills:[
    {name:"Big Pinch",kind:'hit',pow:1,w:3,fx:'pinch',mark:'crunch'},
    {name:"Don't Let Go",kind:'hit',pow:0.9,w:2,st:'bound',p:0.6,fx:'pinch',mark:'crunch'},
    {name:"Sideways Slam",kind:'all',pow:0.7,w:2,fx:'bash'},
    {name:"Hunker Down",kind:'guard',w:1,fx:'shell'}]},
  /* the shark of Summer 4, the only day it comes in (sharkTick, 39-sea-pests.js); trophy: always leaves its rare find */
  shark  :{name:"Chumgrinder",proper:true,     hp:20000,acts:2,furyActs:3,atk:640,def:28,agi:33,xp:96000,coin:2900,min:1, col:'#4a5a70',lv:60,where:'beach',boss:true,size:1.35,trophy:true,
          intro:"The water goes quiet. Then Chumgrinder comes up!",noFlee:"Chumgrinder is between you and the shore!",outro:"Chumgrinder slips away, until next summer! ",
          about:"Comes in once a year, on the busiest beach day of the summer. The mayor says the water's fine.",skills:[
    {name:"Bite",kind:'hit',pow:1,w:3,fx:'bite'},
    {name:"Bigger Bite",kind:'hit',pow:1.5,w:2,st:'bound',p:0.35,fx:'bite'},
    {name:"Breach",kind:'all',pow:0.75,w:2,st:'scared',p:0.35,fx:'dive'},
    /* (the user, Dec 16: truly wicked moves) Devour swallows one whole, through any shell or bracing, like the
       pelican's Gulp; Amity Calamity thrashes at random; Blood and Thunder takes one of her friends out at once,
       rarely, never in the first round and never Kaitlyn herself (kind 'doom': foeTurn) */
    {name:"Devour",kind:'hit',pow:1.5,pierce:true,gulp:true,w:2,fx:'bite'},
    {name:"Amity Calamity",kind:'multi',hits:6,pow:0.6,w:1.5,fx:'bite'},
    {name:"Blood and Thunder",kind:'doom',w:0.6,fx:'dive'},
    {name:"Circle",kind:'charge',w:1,fx:'fade'}]},
  /* the Deeper Woods' own (where:'deepwoods', Dec 15): Lv.15-17. day: only out by day (night: only after
     dark); lure: harder to run from (FLEE_LURE) */
  jaguar :{name:"Jaguar",       hp:375,atk:71,def:12.3, agi:20.5, xp:253,coin:73,min:1, col:'#d8a040',lv:24,where:'deepwoods',day:true,dodge:0.25,
          about:"Gold by the creek in the daylight. The spots are there so you don't see it coming.",skills:[
    {name:"Claw",kind:'hit',pow:1.1,w:3,fx:'claw'},
    {name:"Maul",kind:'hit',pow:1.7,w:1,st:'bound',p:0.4,fx:'bite'},
    {name:"Stalk",kind:'guard',w:1,fx:'fade'}]},
  panther:{name:"Panther",      hp:343,atk:74,def:10.8, agi:24.5, xp:253,coin:73,min:1, col:'#2a2a34',lv:24,where:'deepwoods',night:true,dodge:0.25,
          about:"The jaguar's shadow twin. At night you only see the eyes.",skills:[
    {name:"Claw",kind:'hit',pow:1.1,w:3,fx:'claw'},
    {name:"Pounce",kind:'hit',pow:1.5,w:2,fx:'dive'},
    {name:"Melt Into Shadow",kind:'guard',w:1,fx:'fade'}]},
  copperhead:{name:"Copperhead",hp:309,atk:63,def:11.8, agi:19, xp:229,coin:68,min:1, col:'#c07040',lv:23,where:'deepwoods',
          about:"Ivy's rival. Coppery, coiled and every bit as venomous as it looks.",skills:[
    {name:"Bite",kind:'hit',pow:0.9,w:3,st:'poison',p:0.5,fx:'bite'},
    {name:"Venom Strike",kind:'hit',pow:1.3,w:2,st:'poison',p:0.9,fx:'sting'},
    {name:"Coil",kind:'guard',w:1,fx:'shell'}]},
  snapper:{name:"Snapping Turtle",hp:493,atk:68,def:23.1,agi:9.5, xp:266,coin:78,min:1, col:'#5a6a3a',lv:25,where:'deepwoods',
          about:"Older than the trees and grumpier than all of them. It doesn't let go.",skills:[
    {name:"Snap",kind:'hit',pow:1.1,w:3,st:'bound',p:0.3,fx:'bite',mark:'chomp'},
    {name:"Death Grip",kind:'hit',pow:1.6,w:1,st:'bound',p:0.6,fx:'bite',mark:'chomp'},
    {name:"Pull In",kind:'guard',w:2,fx:'shell'}]},
  nightjar:{name:"Chuck-will's-widow",hp:315,atk:68,def:9.2,agi:21.5,xp:257,coin:75,min:1, col:'#7a6248',lv:25,where:'deepwoods',night:true,
          about:"Sings its own name all night long. Nobody knows who Chuck was, or what he left.",skills:[
    {name:"Peck",kind:'hit',pow:1,w:3,fx:'peck'},
    {name:"Good Mourning",kind:'all',pow:0.6,w:2,st:'scared',p:0.4,fx:'caw'},
    {name:"Lullaby",kind:'all',pow:0.3,w:1,st:'sleep',p:0.25,fx:'wail'}]},
  willo  :{name:"Will-o'-the-Wisp",hp:300,atk:70,def:7.7,agi:22.5,xp:270,coin:80,min:1, col:'#8ae8d8',lv:26,where:'deepwoods',night:true,fly:true,lure:true,
          about:"A light in the trees that wants to be followed. Don't.",skills:[
    {name:"Will-o'-Light",kind:'hit',pow:0.8,w:3,st:'confuse',p:0.5,fx:'gloom'},
    {name:"Lead Astray",kind:'all',pow:0.5,w:2,st:'confuse',p:0.25,fx:'wail'},
    {name:"Flicker",kind:'guard',w:1,fx:'fade'}]},
};
/* a pest's stats at a level: each level over its species' own (lv) adds a tenth */
/* A pest above its own level grows the way the party does: its HP in step with the party's
   (a straight line), its attack faster (the party's defence and HP both grow, so a hit must
   grow with both to hurt as much: PEST_ATK_CURVE). Its reward grows with its attack. */
const PEST_ATK_CURVE=L=>(4+L)*(18+1.4*L);
/* Past the first levels pests hit harder and last a little longer (PEST_LATE_ATK, PEST_LATE_HP a level from PEST_LATE),
   as the party's gear, skills and friends make it far stronger than its levels alone (the user, Dec 16: too easy
   later on). Bosses are set by hand. */
/* (Dec 20, for a story that ends near Lv.50: it stops growing PEST_LATE_CAP levels in, at Lv.17, or a pest at Lv.50 would hit
   three times as hard; later gear and the skill trees make up the rest: drafts/level-50-balance-draft.md) */
const PEST_LATE=6, PEST_LATE_ATK=0.05, PEST_LATE_HP=0.03, PEST_LATE_CAP=11;
function pestStats(sp,lv){
  const P=PESTS[sp], b=P.lv, L=Math.max(b,lv||b), d=L-b, kh=(L+2)/(b+2), ka=PEST_ATK_CURVE(L)/PEST_ATK_CURVE(b);
  const late=P.boss?0:clamp(L-PEST_LATE,0,PEST_LATE_CAP), la=1+PEST_LATE_ATK*late, lh=1+PEST_LATE_HP*Math.max(0,late-2);
  if(P.tiny){ const l=Math.max(1,lv||b); return {hp:P.hp,atk:P.atk*PEST_ATK_CURVE(l)/PEST_ATK_CURVE(b),def:P.def,agi:P.agi+Math.max(0,l-b),xp:P.level?Math.round(Array.from({length:Math.ceil(+P.level)},(_,i)=>xpNeed(l+i)*Math.min(1,P.level-i)).reduce((a,v)=>a+v,0)):P.xp,coin:P.coin}; }      /* (Bingbong: the same few HP at any level, and worth a whole one; Panama Jr. Jr. three) */
  return {hp:Math.round(P.hp*kh*lh),atk:P.atk*ka*la,def:P.def*(1+0.06*d),agi:P.agi+d*0.5,xp:Math.round(P.xp*ka),coin:Math.round(P.coin*kh)};
}
/* the party's level: the average of who's out */
const partyLevel=()=>{ const L=(G.party||[]).map(id=>member(id)&&member(id).lv).filter(Boolean); return L.length?L.reduce((a,v)=>a+v,0)/L.length:1; };
/* The level a new pest turns up at: near the party's (0-2 below), but never below its own and
   at most PEST_LV_REACH above it, so the first garden pests stay small; or its own plus a
   little as the garden grows, whichever is more. */
const PEST_LV_REACH=8;
/* what one pest at a level is worth in EXP, about (the levels are counted in it: xpNeed; so are harvests and crop songs) */
const pestWorth=L=>20*PEST_ATK_CURVE(Math.max(1,L))/PEST_ATK_CURVE(2);
function pestLevel(sp){
  const b=PESTS[sp].lv, grown=b+ri(0,Math.min(3,Math.floor((G.gardenLv-1)/2)));
  return Math.max(grown,Math.min(Math.round(partyLevel())-ri(0,2),b+PEST_LV_REACH));
}
/* Grumpy pests: now and then (CHAMP_P; never a boss) one turns up in a foul mood, glowing,
   tougher (CHAMP) and worth more, with a better chance of its rare drop (CHAMP_RARE x RARE_P,
   and always its ordinary one) */
const CHAMP_P=0.06, CHAMP={hp:1.8,atk:1.3,def:1.2,reward:2.5}, CHAMP_RARE=4;
let rollChamp=sp=>!PESTS[sp].boss&&Math.random()<CHAMP_P*(diff().champ||1);
/* what each pest may leave behind when it's beaten: [ordinary, rare] (GOODS keys), and
   the chances of each */
const PEST_DROPS={wolf:['wolffur','silverfang'],turkey:['turkeyfeather','wishbone'],toadstool:['puffball','morel'],badger:['badgerbristle','clawcharm'],
  owl:['owlfeather','moonfeather'],moose:['shedantler','velvetantler'],bigfoot:['footprint','blurryphoto'],beetle:['dungball','irishell'],wasp:['paperscrap','royaljelly'],rat:['button','lostring'],saddleback:['bristle','cocoon'],seagull:['gullfeather','stolenfry'],ghost:['ecto','locket'],crab:['shellshard','pearl'],crow:['blackfeather','spoon'],raccoon:['trinket','mask'],woo:['chewball','collar'],vghost:['wisp','ribbon'],goat:['goathair','bell'],boar:['tusk','truffle'],bear:['honeycomb','stickypaws'],hoa:['citation','gavel'],
  ghostcrab:['sanddollar','ghostlyclaw'],heron:['heronplume','stillwater'],jelly:['jellyblob','jellycharm'],pelican:['pelicanpouch','sunglasses'],horseshoe:['moltedshell','carapace'],
  fleas:['toenail','sunscreen'],cancer:['giantclaw','crabcrown'],shark:['sunglasses','sharktooth'],jaguar:['jaguarpelt','sunrosette'],panther:['pantherwhisker','shadowclaw'],
  copperhead:['shedskin','copperheadfang'],snapper:['turtlescute','oldsnapper'],nightjar:['featherjar','chuckswill'],willo:['wisplight','lanterncharm']};
const DROP_P=0.45, RARE_P=0.06;
/* the troubles anyone can be in, with how long they last (turns) and a tag colour */
const STATUS={poison:{name:"Poison",tag:"PSN",col:'#a05ad8',turns:3}, blind:{name:"Blind",tag:"BLD",col:'#5a5a6a',turns:3},
  burn:{name:"Burned",tag:"BRN",col:'#e0702a',turns:3},          /* (pests only: Tex's Slow Cooker, {n turns left, dmg each}) */
  sleep:{name:"Asleep",tag:"SLP",col:'#5a8ad8',turns:2}, weak:{name:"Weak",tag:"WK",col:'#d88a3a',turns:3},
  hush:{name:"Hushed",tag:"HSH",col:'#8a9ab0',turns:2},      /* no songs or skills (the owl's Hoot) */
  scared:{name:"Scared",tag:"SCR",col:'#6a4aa8',turns:2}, bound:{name:"Bound",tag:"BND",col:'#8a6a3a',turns:1},
  gulped:{name:"Gulped",tag:"GLP",col:'#c8925a',turns:1},     /* in the pelican's pouch (B.gulped): out of sight and reach, loses a turn */
  /* half the time they hit a teammate or themself instead (12-battle.js: confusedTurn) */
  confuse:{name:"Confused",tag:"CNF",col:'#e07ac8',turns:3},
  /* Ivy's venom: only pests get it (a fixed amount each turn, from her Intelligence) */
  venom:{name:"Venom",tag:"VNM",col:'#2f7a3a',turns:3}};
/* what a trouble makes somebody ("Can't be poisoned") */
const troubleBe=s=>s==='poison'?'poisoned':STATUS[s].name.toLowerCase();
const signed=n=>(n>0?"+":"")+n;
/* Garden gear: always working once bought (each can be switched off in the Equip tab).
   Sold at Lil's (Raisin Brands), but the Trellis Kit at the stall's Yard tab. */
const GEAR=[
  {id:'can',    name:"Watering Can",   cost:300, desc:"+25% song growth"},
  {id:'charm',  name:"Frog Charm",     cost:340, desc:"frogs heal 2x as often"},
  {id:'trellis',name:"Trellis Kit",    cost:560, desc:"double harmony bonus"},
  {id:'basket', name:"Harvest Basket", cost:680, desc:"harvest every ripe plant in that part of the garden at once"},
  {id:'apron',  name:"Seed Apron",     cost:600, desc:"plant as many seeds as you like at once, in that part of the garden"},
];
/* Equipment: what each party member wears, in four slots. EQUIP lists what can be worn:
   key: {name, slot 'weapon'|'clothes'|'acc' (either accessory slot), who: ids who can wear it
   (anyone if left out), desc, own(): whether she has it}. Empty until the items are chosen. */
const EQUIP_SLOTS=[['weapon',"Weapon"],['clothes',"Clothes"],['acc1',"Accessory 1"],['acc2',"Accessory 2"]];
const EQUIP={
  /* Kaitlyn's weapons: her flutes (stats from FLUTE_INFO). Sold at Ginger's. */
  recorder:{name:"Wooden Recorder",slot:'weapon',who:['kaitlyn'],desc:"Her trusty first flute. No bonus.",own:()=>true,stats:{}},
  silver:  {name:"Silver Flute",   slot:'weapon',who:['kaitlyn'],cost:800, desc:"+3 Intelligence, +4 max MP.",own:()=>!!G.gear.silver,stats:FLUTE_INFO.silver.stats},
  dizi:    {name:"Mystic Dizi",    slot:'weapon',who:['kaitlyn'],cost:1800,desc:"+7 Intelligence, +10 max MP.",own:()=>!!G.gear.dizi,stats:FLUTE_INFO.dizi.stats},
  /* the finest flute there is, and the only one that lends her kicks its strength (Dec 23: its Lv.50 numbers). It comes off the Fermata, a
     hundred years late (92-fermata.js); the cost is what a save that bought it before gets back. In her hands a song forgives one wrong note (forgive, 11-rhythm.js) */
  muramatsu:{name:"Muramatsu",     slot:'weapon',who:['kaitlyn'],cost:40000,desc:"A master's handmade gold flute, weighted like a good kick. +25 Intelligence, +25 Strength, +25 max MP, +6 Luck, and it forgives one wrong note a song.",own:()=>!!G.gear.muramatsu,stats:FLUTE_INFO.muramatsu.stats},
  fife:    {name:"Bamboo Fife",    slot:'weapon',who:['kaitlyn'],cost:450, desc:"A light little fife. +2 Intelligence, +2 Agility.",own:()=>!!G.gear.fife,stats:FLUTE_INFO.fife.stats},
  /* the others' weapons */
  fangcaps:{name:"Fang Caps",pic:'silver fang caps',slot:'weapon',who:['ivy'],cost:480,desc:"Shiny caps for her fangs. +3 Strength.",own:()=>!!G.gear.fangcaps,stats:{str:3}},
  venomcaps:{name:"Venom Fang Caps",slot:'weapon',who:['ivy'],cost:620,desc:"Hollow caps that hold a little extra venom. +2 Strength, and her venom does 50% more.",own:()=>!!G.gear.venomcaps,stats:{str:2},perks:{venom:0.5}},
  brasswhistle:{name:"Brass Whistle",slot:'weapon',who:['tiny'],cost:650,desc:"A shiny little brass whistle. +5 Intelligence, +2 Agility.",own:()=>!!G.gear.brasswhistle,stats:{int:5,agi:2}},
  reedwhistle:{name:"Reed Whistle", slot:'weapon',who:['tiny'],cost:480,desc:"A tiny carved whistle to sing along with. +3 Intelligence, +3 max MP.",own:()=>!!G.gear.reedwhistle,stats:{int:3,mp:3}},
  /* clothes */
  flannel: {name:"Evergreen Flannel",slot:'clothes',who:['kaitlyn'],desc:"Her favorite green plaid shirt. +2 Defense.",own:()=>true,stats:{def:2}},
  /* her flannel in red over a black tank top (her pictures swap to tools/build_red.py's while she wears it) */
  redflannel:{name:"Red Flannel",slot:'clothes',who:['kaitlyn'],cost:600,desc:"Her plaid in red. Looks good over a black tank top. +3 Defense, +3 Strength.",own:()=>!!G.gear.redflannel,stats:{def:3,str:3}},
  sundress:{name:"Sunflower Sundress",slot:'clothes',who:['kaitlyn'],cost:1000,desc:"Light, violet and twirly, with sunflowers all over. +3 Defense, +4 Agility, and the party gets 10% more EXP.",own:()=>!!G.gear.sundress,stats:{def:3,agi:4},perks:{xp:0.1}},
  saltyshirt:{name:"Fishing Shirt",pic:'reel salty shirt',slot:'clothes',who:['kaitlyn'],cost:2500,desc:"Just like Cap'n Dolph's. +2 Defense, +1 Luck, and rare fish bite twice as often (on top of live bait).",own:()=>!!G.gear.saltyshirt,stats:{def:2,luk:1},perks:{rarefish:1}},
  slicker:{name:"Rain Slicker",slot:'clothes',who:['kaitlyn'],cost:650,desc:"A bright yellow slicker with a hood. +4 Defense, +3 Luck, and she can't be Blinded.",own:()=>!!G.gear.slicker,stats:{def:4,luk:3},perks:{immune:['blind']}},
  cardigan:{name:"Cozy Cardigan",slot:'clothes',who:['kaitlyn'],cost:750,desc:"A soft knitted cardigan with wooden buttons. +3 Defense, +4 Intelligence, +10 max MP.",own:()=>!!G.gear.cardigan,stats:{def:3,int:4,mp:10}},
  overalls:{name:"Garden Overalls",slot:'clothes',who:['kaitlyn'],cost:520,desc:"Sturdy denim with deep pockets. +2 Defense, +2 Strength.",own:()=>!!G.gear.overalls,stats:{def:2,str:2}},
  mosswrap:{name:"Mossy Wrap",     slot:'clothes',who:['ivy'],cost:400,desc:"Soft moss and ivy leaves. +2 Defense, +2 Agility.",own:()=>!!G.gear.mosswrap,stats:{def:2,agi:2}},
  acorncap:{name:"Acorn Cap",      slot:'clothes',who:['tiny'],cost:360,desc:"A little hat just her size. +2 Defense, +5 max HP.",own:()=>!!G.gear.acorncap,stats:{def:2,hp:5}},
  /* accessories (owned once bought: G.gear[key]) */
  metronome:{name:"Metronome",     slot:'acc',who:['kaitlyn'],cost:500,desc:"Keeps her songs in perfect time: they hit 10% harder.",own:()=>!!G.gear.metronome,perks:{song:0.1}},
  coinpurse:{name:"Coin Purse",    slot:'acc',cost:550,desc:"The party picks up 20% more coins from fights.",own:()=>!!G.gear.coinpurse,perks:{coin:0.2}},
  /* the best there is: plain attacks and damaging skills land twice (twinHit, 12-battle.js) */
  twincharm:{name:"Genji Gloves",  slot:'acc',desc:"Physical attacks land twice, each a little softer: even kicks, pecks, and bites. The name \"GREG\" seems to be written inside with a Sharpie.",own:()=>!!G.gear.twincharm,perks:{twin:1}},
  polish:  {name:"Flute Polish",   slot:'acc',who:['kaitlyn'],cost:420,desc:"The notes come easier. Her songs cost 15% less MP.",own:()=>!!G.gear.polish,perks:{songCost:0.15}},
  cloth:   {name:"Cleaning Cloth", slot:'acc',cost:480,desc:"A clean flute is a happy flute. 2 MP back at the start of each turn.",own:()=>!!G.gear.cloth,perks:{mpRegen:2}},
  kickers: {name:"Spiked Boots",slot:'acc',who:['kaitlyn'],cost:380,desc:"Kicks hit 10% harder.",own:()=>!!G.gear.kickers,perks:{kick:0.1}},
  fangpolish:{name:"Fang Polish",  slot:'acc',who:['ivy'],cost:450,desc:"Ivy's Venom Bite hits 15% harder.",own:()=>!!G.gear.fangpolish,perks:{fang:0.15}},
  scalecharm:{name:"Scale Charm",  slot:'acc',cost:380,desc:"+3 Defense.",own:()=>!!G.gear.scalecharm,stats:{def:3}},
  bell:    {name:"Silver Bell",    slot:'acc',who:['tiny'],cost:520,desc:"Tiny One's Tweet and healing songs heal 10% more.",own:()=>!!G.gear.bell,perks:{heal:0.1}},
  scarf:   {name:"Downy Scarf",    slot:'acc',cost:400,desc:"+15 max HP.",own:()=>!!G.gear.scarf,stats:{hp:15}},
  clover:  {name:"Four-Leaf Clover",slot:'acc',cost:300,desc:"+4 Luck.",own:()=>!!G.gear.clover,stats:{luk:4}},
  /* Tituba's and Tex's (sold at Lil's) */
  clawtips:{name:"Silver Claws",slot:'weapon',who:['tituba'],cost:520,desc:"A set of curved silver claws, sharp as can be. +4 Strength, more critical hits.",own:()=>!!G.gear.clawtips,stats:{str:4}},
  ribbon:  {name:"Velvet Ribbon",  slot:'clothes',who:['tituba'],cost:420,desc:"A soft ribbon with a bow. +1 Defense, +4 Agility.",own:()=>!!G.gear.ribbon,stats:{def:1,agi:4}},
  hoodie:  {name:"Cat Burglar Hoodie",slot:'clothes',who:['tituba'],cost:560,desc:"A tiny black hoodie with ear holes. +2 Defense, +3 Agility, and her steals work more often.",own:()=>!!G.gear.hoodie,stats:{def:2,agi:3},perks:{steal:10}},
  catnip:  {name:"Catnip Sachet",  slot:'acc',who:['tituba'],cost:450,desc:"Focus charges her next hit to x2.25 instead of x2.",own:()=>!!G.gear.catnip,perks:{focus:0.25}},
  moonstone:{name:"Moonstone Collar",slot:'acc',who:['tituba'],cost:600,desc:"An 8% chance to dodge a pest's hit.",own:()=>!!G.gear.moonstone,perks:{dodge:0.08}},
  dentures:{name:"Wooden Dentures",slot:'weapon',who:['tex'],cost:480,desc:"Someone's old wooden false teeth. +4 Strength, and pests go for him more.",own:()=>!!G.gear.dentures,stats:{str:4}},
  mossshell:{name:"Mossy Shell Cover",slot:'clothes',who:['tex'],cost:520,desc:"A cozy coat of moss for his shell. +3 Defense, +12 max HP.",own:()=>!!G.gear.mossshell,stats:{def:3,hp:12}},
  sunstone:{name:"Sun-Warmed Stone",slot:'acc',who:['tex'],cost:500,desc:"Mends 3% of his max HP at the start of each of his turns.",own:()=>!!G.gear.sunstone,perks:{regen:0.03}},
  shellpolish:{name:"Shell Polish", slot:'acc',who:['tex'],cost:450,desc:"He takes 15% less while covering someone.",own:()=>!!G.gear.shellpolish,perks:{guard:0.15}},
  /* found, not bought: rare drops in the Deep Forest (the first one found is kept to wear) */
  silverfang:{name:"Silver Wolf Fang",pic:'silver fang',slot:'weapon',who:['ivy'],desc:"A wolf's silver fang, fitted for Ivy. +7 Strength, +3 Luck.",own:()=>!!G.gear.silverfang,stats:{str:7,luk:3}},
  clawcharm:{name:"Claw Charm",    slot:'acc',desc:"A badger's claw on a cord. +10 Strength.",own:()=>!!G.gear.clawcharm,stats:{str:10}},
  wishbone:{name:"Golden Wishbone",slot:'acc',desc:"Make a wish. Skills and songs are inspired half again as often.",own:()=>!!G.gear.wishbone,perks:{inspire:0.5}},
  sunnecklace:{name:"Sunshine Necklace",slot:'acc',desc:"Grandma's. Warm, even in the rain. The party gets 10% more EXP.",own:()=>!!G.gear.sunnecklace,perks:{xp:0.1}},      /* (the opening: 95% or better on Sunshine's Song) */
  moonfeather:{name:"Moonlit Feather",slot:'acc',desc:"Hits 25% harder at night.",own:()=>!!G.gear.moonfeather,perks:{night:0.25}},
  /* pests' finds that can be worn (the first one found is kept to wear: gainDrop; DROP_GEAR
     names the ones whose gear has a key of its own), each with its find's picture */
  collar:{name:"Fancy Collar",slot:'acc',desc:"Tricky Woo's jewelled collar. The party picks up 30% more coins.",own:()=>!!G.gear.collar,perks:{coin:0.3}},
  lostring:{name:"Lost Ring",slot:'acc',desc:"A little gold ring. +4 Intelligence.",own:()=>!!G.gear.lostring,stats:{int:4}},
  locket:{name:"Ghostly Locket",slot:'acc',desc:"A faded picture of someone smiling. +3 Strength, and whoever wears it can't be Scared.",own:()=>!!G.gear.locket,stats:{str:3},perks:{immune:['scared']}},
  mtnbell:{name:"Mountain Bell",pic:'mountain bell',slot:'acc',desc:"Rings sweetly with every step. The party gets 15% more EXP.",own:()=>!!G.gear.mtnbell,perks:{xp:0.15}},
  spoon:{name:"Shiny Spoon",slot:'acc',desc:"Polished to a mirror shine by a crow. Rare finds turn up 25% more often.",own:()=>!!G.gear.spoon,perks:{rare:0.25}},
  pearlearring:{name:"Pearl Earring",pic:'pearl',slot:'acc',desc:"A hermit crab's pearl, set as an earring. +3 Intelligence, +6 max MP.",own:()=>!!G.gear.pearlearring,stats:{int:3,mp:6}},
  blurryphoto:{name:"Blurry Photo",slot:'acc',desc:"Definitely Bigfoot. Rare finds turn up twice as often.",own:()=>!!G.gear.blurryphoto,perks:{rare:1}},
  irishell:{name:"Iridescent Shell",slot:'clothes',who:['tex'],desc:"A beetle's shimmering shell, fitted over his own. +4 Defense, +4 Intelligence.",own:()=>!!G.gear.irishell,stats:{def:4,int:4}},
  velvetantler:{name:"Velvet Antler",slot:'weapon',who:['tex'],desc:"A moose's fuzzy antler to butt with. +9 Strength.",own:()=>!!G.gear.velvetantler,stats:{str:9}},
  gavel:{name:"Gavel",slot:'weapon',who:['tex'],desc:"Order in the garden! +8 Strength, and his plain hits sometimes Bind a pest.",own:()=>!!G.gear.gavel,stats:{str:8},perks:{bind:0.15}},
  silkcape:{name:"Silk Cape",slot:'clothes',who:['tiny'],desc:"Spun from a silk cocoon. +3 Defense, +6 max MP.",own:()=>!!G.gear.silkcape,stats:{def:3,mp:6}},
  /* a raccoon's rare drop (kept to wear the first time, like the forest's): a hat for Tituba */
  /* the black bear's rare drop: claws for Tituba, not strong, but things stick to them (STEAL_STICKY) */
  /* the beach's and the Deeper Woods' finds (Dec 15) */
  ghostlyclaw:{name:"Ghostly Claw",slot:'weapon',who:['tituba'],desc:"A ghost crab's pale claw, light and quick. +4 Strength, +5 Agility.",own:()=>!!G.gear.ghostlyclaw,stats:{str:4,agi:5}},
  stillwater:{name:"Stillwater Charm",pic:'stillwater charm',slot:'acc',who:['kaitlyn'],desc:"A heron standing on one leg, in carved wood. Rare fish bite more often.",own:()=>!!G.gear.stillwater,perks:{rarefish:0.5}},
  jellycharm:{name:"Moon Jelly Charm",slot:'acc',desc:"A moon jellyfish in glass, on a silver chain. +10 max HP, and whoever wears it can't be Poisoned.",own:()=>!!G.gear.jellycharm,stats:{hp:10},perks:{immune:['poison']}},
  sunglasses:{name:"Lost Sunglasses",slot:'acc',who:['kaitlyn'],desc:"Somebody's white-framed shades. +3% critical hit chance, and she can't be Blinded.",own:()=>!!G.gear.sunglasses,perks:{crit:0.03,immune:['blind']}},
  carapace:{name:"Ancient Carapace",slot:'clothes',who:['tex'],desc:"Horseshoe crab armor, half a billion years in the making. +6 Defense, +10 max HP.",own:()=>!!G.gear.carapace,stats:{def:6,hp:10}},
  crabcrown:{name:"Crab King's Crown",slot:'acc',desc:"A little gold crown with pincer points. +7 Strength, and whoever wears it can't be Bound.",own:()=>!!G.gear.crabcrown,stats:{str:7},perks:{immune:['bound']}},
  sharktooth:{name:"Shark Tooth",slot:'acc',desc:"Chumgrinder's own, black as night. +25 Strength, +10% critical hit chance.",own:()=>!!G.gear.sharktooth,stats:{str:25},perks:{crit:0.1}},
  sunrosette:{name:"Sun Rosette",slot:'acc',desc:"A gold medallion stamped with a jaguar's rosette. Hits 15% harder by day.",own:()=>!!G.gear.sunrosette,perks:{day:0.15}},
  shadowclaw:{name:"Shadow Claw",slot:'weapon',who:['tituba'],desc:"A black claw wrapped in shadow. +10 Strength, +3 Agility.",own:()=>!!G.gear.shadowclaw,stats:{str:10,agi:3}},
  copperheadfang:{name:"Copperhead Fang",slot:'weapon',who:['ivy'],desc:"Her rival's fang, fitted for Ivy. +8 Strength, and her venom does 50% more.",own:()=>!!G.gear.copperheadfang,stats:{str:8},perks:{venom:0.5}},
  oldsnapper:{name:"Old Snapper's Shell",slot:'clothes',who:['tex'],desc:"An old snapper's ridged shell, worn over his own. +7 Defense, +20 max HP.",own:()=>!!G.gear.oldsnapper,stats:{def:7,hp:20}},
  chuckswill:{name:"Chuck's Will",slot:'acc',who:['tiny'],desc:"Chuck left everything to whoever found this. The party gets 20% more EXP and coins.",own:()=>!!G.gear.chuckswill,perks:{xp:0.2,coin:0.2}},
  lanterncharm:{name:"Lantern Charm",slot:'acc',desc:"A little lantern that always shows the way. +10 Intelligence, and whoever wears it can't be Confused.",own:()=>!!G.gear.lanterncharm,stats:{int:10},perks:{immune:['confuse']}},
  stickypaws:{name:"Sticky Paws",slot:'weapon',who:['tituba'],desc:"Little siamese paws dripping with wild honey. +2 Strength, +3 Luck, and her steals work much more often.",own:()=>!!G.gear.stickypaws,stats:{str:2,luk:3}},
  mask:{name:"Bandit Mask",slot:'clothes',who:['tituba'],desc:"Tiny, stylish and suspicious. +3 Luck, +2 Agility, and her steals work more often.",own:()=>!!G.gear.mask,stats:{luk:3,agi:2}},
};
/* its picture (shop items/<name>; pic: when it was renamed since), and its description (who can wear it is shown by their
   faces: wearers, 42-wide-menus.js) */
const equipPic=k=>EQUIP[k].pic||EQUIP[k].name.toLowerCase();
const equipDesc=k=>EQUIP[k].desc;
/* is member id wearing key? what does their equipment add to stat k? */
const wears=(id,key)=>EQUIP_SLOTS.some(([s])=>(G.equip[id]||{})[s]===key);
function equipBonus(id,k){ const E=G.equip[id]; if(!E) return 0; let n=0;
  for(const [s] of EQUIP_SLOTS){ const it=EQUIP[E[s]]; if(it&&it.stats&&it.stats[k]) n+=it.stats[k]; } return n; }
/* after equipment changes: max HP follows, and HP and MP stay inside their new limits */
function refitMember(id){ const M=member(id); if(!M) return;
  M.maxhp=statOf(id,'hp'); M.hp=Math.min(M.hp,M.maxhp); M.mp=Math.min(M.mp,memberMaxMp(id));
  if(id==='kaitlyn') G.flute=equipOf('kaitlyn').weapon||'recorder'; }
/* a save from before equipment: Kaitlyn holds her flute and wears her flannel, with up to
   two of the accessories she'd bought (they used to just work) */
function fitOutKaitlyn(){
  const E=equipOf('kaitlyn'); if('clothes' in E||'weapon' in E) return;
  E.weapon=G.flute||'recorder'; E.clothes='flannel';
  const acc=['polish','kickers','cloth'].filter(k=>G.gear[k]); E.acc1=acc[0]||null; E.acc2=acc[1]||null;
}
const equipOf=id=>G.equip[id]||(G.equip[id]={});
const slotKind=slot=>slot.startsWith('acc')?'acc':slot;
/* what could go in a member's slot: nothing, or anything of that kind they can wear that
   nobody else has on (and isn't in their other accessory slot) */
function equipChoices(id,slot){
  const worn=new Set(); for(const m in G.equip) for(const s in G.equip[m]) if(!(m===id&&s===slot)&&G.equip[m][s]) worn.add(G.equip[m][s]);
  return [null].concat(equipOrder(id,slotKind(slot),Object.keys(EQUIP).filter(k=>{ const E=EQUIP[k];
    return E.slot===slotKind(slot)&&(!E.who||E.who.includes(id))&&(!E.own||E.own())&&!worn.has(k); })));
}
/* the Equip list's order (the user, Dec 23): weapons and clothes the best for whoever it is first (gearScore, as Optimize goes by);
   accessories together by what they mostly do, ACC_GROUPS, the best first in each */
const ACC_GROUPS=[
  ['attack',{str:1.3},['kick','crit','fang','night','drain','twin','venom','venomTurns','bind','focus','thrice','again','startle','day','gnaw','inspire','fourth']],
  ['songs and healing',{int:1.4,mp:0.4},['song','heal','songBlind','songHeal','advice','songCost','songFirst','mpRegen']],
  ['defense',{def:1,hp:0.3},['regen','guard','thorns','rest']],
  ['speed',{agi:1},['dodge','first','firstOnce','quiet']],
  ['luck',{luk:0.8},['steal']],
  ['troubles kept off',{},['immune','partyImmune','shake']],
  ['rewards',{},['xp','coin','rare','rarefish']]];
function accGroup(k){ const E=EQUIP[k], P={...(E.perks||{}),...(typeof GEAR_BONUS!=='undefined'&&GEAR_BONUS[k]||{})}; let best=0, at=ACC_GROUPS.length;
  ACC_GROUPS.forEach(([,S,L],i)=>{ let n=0; for(const s in S) n+=S[s]*Math.max(0,(E.stats||{})[s]||0); L.forEach(p=>{ if(P[p]) n+=p==='immune'?3:6; }); if(n>best){ best=n; at=i; } }); return at; }
function equipOrder(id,kind,L){ const sc={}, gr={}; L.forEach(k=>{ sc[k]=gearScore(id,k); gr[k]=kind==='acc'?accGroup(k):0; });
  return L.sort((a,z)=>gr[a]-gr[z]||sc[z]-sc[a]||EQUIP[a].name.localeCompare(EQUIP[z].name)); }
/* put k (an EQUIP key, or null for nothing) in one of a member's slots */
function wearEquip(id,slot,k){
  if(k==='redflannel'&&typeof RED_IMG!=='undefined') Object.values(RED_IMG).forEach(im=>{ if(im.decode) im.decode().catch(()=>{}); });   /* (her red pictures, ready before they're needed) */
  const cur=equipOf(id)[slot]||null; if(k===cur) return;
  equipOf(id)[slot]=k; refitMember(id);
  say(k?PARTY_INFO[id].name+" puts on the "+EQUIP[k].name+".":PARTY_INFO[id].name+" takes off the "+EQUIP[cur].name+".");
  if(!(sfxAt('equip')>0)) sfxAt('menu_confirm');            /* (sfx/equip.wav, once it's recorded) */
  autoSave();
}
/* ---------- Optimize (the user, Dec 16): the Equip page's button puts on a sensible set from what's free ----------
   Never what someone else has on. Each piece is scored for its wearer: its stats by how much they use them (OPT_STATS), its
   perks (OPT_PERKS), and what a few do that isn't in their numbers (OPT_EXTRA). A suggestion, not a science: many
   accessories are just different. */
const OPT_STATS={kaitlyn:{int:1.6,str:0.9,def:1,agi:0.6,luk:0.4,mp:0.3,hp:0.25},ivy:{str:1.6,int:0.3,def:1,agi:0.7,luk:0.4,mp:0.25,hp:0.3},
  tiny:{int:1.5,str:0.1,def:1,agi:0.8,luk:0.4,mp:0.4,hp:0.35},tituba:{str:1.6,int:0.2,def:0.9,agi:0.8,luk:0.6,mp:0.25,hp:0.3},tex:{str:1.1,int:0.2,def:1.5,agi:0.3,luk:0.3,mp:0.2,hp:0.35}};
const OPT_PERKS={song:60,venom:10,steal:0.35,bind:14,xp:18,coin:8,rare:3,rarefish:1,kick:27,fang:27,heal:60,focus:12,crit:55,dodge:45,regen:180,guard:28,night:20,day:34,songCost:45,mpRegen:3,songFirst:4,inspire:14,gnaw:40,shake:12,rest:50,
    quiet:12,startle:23,drain:40,advice:56,again:12,first:12,firstOnce:4,fourth:9,thorns:18,songBlind:44,songHeal:600,venomTurns:0.16,thrice:90,poison:24}, OPT_IMMUNE=2, OPT_BLOWS=['fang','night','day','gnaw','crit','inspire'],
  OPT_EXTRA={clawtips:3,mask:4,stickypaws:6},
  OPT_TWIN={kaitlyn:10,ivy:13,tiny:4,tituba:16,tex:12};
function gearScore(id,k){
  const E=EQUIP[k], W=OPT_STATS[id]||OPT_STATS.kaitlyn; let n=0.1;
  for(const s in E.stats||{}) n+=E.stats[s]*(W[s]||0.3);
  for(const p in E.perks||{}){ const v=E.perks[p]; n+=p==='immune'?v.length*OPT_IMMUNE:p==='twin'?(OPT_TWIN[id]||8):typeof v==='number'?v*(OPT_PERKS[p]||0)*(id==='tiny'&&OPT_BLOWS.includes(p)?0.4:1):0; }      /* (OPT_BLOWS: worth little to Tiny One, who hardly hits) */
  return n+(OPT_EXTRA[k]||0);
}
function optimizeGear(id){
  const E=equipOf(id), other=new Set(); for(const m in G.equip) if(m!==id) for(const s in G.equip[m]) if(G.equip[m][s]) other.add(G.equip[m][s]);
  const mine=EQUIP_SLOTS.map(([s])=>E[s]).filter(Boolean);
  const best=kind=>Object.keys(EQUIP).filter(k=>{ const q=EQUIP[k]; return q.slot===kind&&(!q.who||q.who.includes(id))&&(!q.own||q.own())&&!other.has(k); })
    .map(k=>[k,gearScore(id,k)+(mine.includes(k)?0.05:0)]).sort((a,z)=>z[1]-a[1]).map(x=>x[0]);          /* (a tie: what they've on already) */
  const acc=best('acc').slice(0,2), want={weapon:best('weapon')[0]||null,clothes:best('clothes')[0]||null};
  /* (an accessory kept stays in its slot) */
  want.acc1=acc.includes(E.acc1)?E.acc1:null; want.acc2=acc.includes(E.acc2)?E.acc2:null;
  acc.filter(k=>k!==want.acc1&&k!==want.acc2).forEach(k=>{ if(!want.acc1) want.acc1=k; else if(!want.acc2) want.acc2=k; });
  const n=EQUIP_SLOTS.filter(([s])=>(E[s]||null)!==want[s]).length, nm=PARTY_INFO[id].name;
  if(!n){ say(nm+" already has the best of what's free."); sfxAt('cant_do_that'); return; }
  EQUIP_SLOTS.forEach(([s])=>{ E[s]=want[s]; }); refitMember(id);
  say(nm+"'s gear is optimized: "+n+" change"+(n===1?"":"s")+"."); if(!(sfxAt('equip')>0)) sfxAt('menu_confirm'); autoSave();
}
/* what a piece of equipment adds, in short: "+3 Int  +4 MP" */
const equipStats=k=>{ const s=k&&EQUIP[k].stats||{}; return Object.keys(s).map(st=>(s[st]>0?"+":"")+s[st]+" "+(st==='hp'||st==='mp'?st.toUpperCase():STAT_NAME[st].slice(0,3))).join("  "); };
const YARD=[
  {id:'bed5',    name:"Till the Back Row", cost:680, desc:"+3 spots in the ground plot"},
  {id:'bed6',    name:"Second Bed Row",    cost:840, desc:"+5 spots in the raised bed"},          /* (finishes the U-shaped bed: 02-world.js's GARDEN.plots) */
  {id:'bed7',    name:"Till the Far Rows", cost:1100,desc:"+3 spots in the ground plot"},
  {id:'rings2',  name:"Two More Rings",    cost:1300,desc:"+2 stone rings for fruit trees"},
  {id:'fountain',name:"Frog Fountain",    cost:520, desc:"+0.2 harmony"},
  {id:'lantern', name:"Stone Lantern",    cost:360, desc:"pests arrive 40% slower"},
  {id:'arch',    name:"Flower Arch",      cost:440, desc:"+15% harvest coins"},
  {id:'trellis', name:"Trellis Kit",      cost:560, desc:"double harmony bonus", gear:true},   /* garden gear (G.gear), sold here*/
  {id:'bath',    name:"Bird Bath",        cost:400, desc:"+10% song growth"},
];
/* What she shouts as she kicks, now and then (KICK_SHOUT, 12-battle.js): spoken, never written on the screen (the user, Dec 26). Each is a recording of its own,
   sfx/shout <id>.wav in the art folder (a take 2 is "shout <id> 2.wav"; "shout <id> (+4).wav" is made 4 semitones higher as it's built), a moment of the
   sound editor's ("Kaitlyn's shouts"); a line with no recording yet isn't said. */
const KICK_SHOUTS=[['hiya',"Hiya!"],['take_that',"Take that!"],['boot',"May my boot aim true!"],['my_garden',"Not in MY garden!"],
  ['shoo',"Shoo!"],['out_you_go',"Out you go!"],['tomatoes',"Mind the tomatoes!"],['bastard',"Bastard!"],['kill_you',"I'll kill you!"],['coward',"You coward!"],
  ['eat_dirt',"Eat dirt!"],['bruisin',"Cruisin' for a bruisin'!"]];
/* (her special kicks') */
const KARATE_SHOUTS=[['hi_yah',"Hi-YAH!"],['kiai',"KIAI!"],['hwaa_cha',"Hwaa-CHA!"],['tatsumaki',"Tatsumaki senpukyaku!"],['aboykiblooken',"Aboykiblooken!"]];
/* one new song every two levels */
/* Kaitlyn's moves. song: played on the flute (the rhythm game, notes long); hpCost: a
   share of her max HP instead of MP. flavor: what it's like, for descriptions. */
const MOVES=[
  {id:'kick',  name:"Quick Kick",      lv:1, mp:0,  notes:0,  pow:0.55, heal:0, fx:'kick',
   flavor:"A quick, no-nonsense boot to the pest."},
  /* Karate Kick first, before the songs, so it reads as a move of its own */
  {id:'karate',name:"Karate Kick",     lv:9, mp:0,  hpCost:0.1, pow:1.1, heal:0, fx:'kick',
   flavor:"Hi-YAH! She puts her whole heart (and a little of her health) into it."},
  {id:'moon',  name:"Harvest Moon",    lv:16,mp:0,  hpCost:0.15,pow:1.1, heal:0, fx:'kick', all:true,
   flavor:"A flying flip kick that sweeps through every pest in reach. Hard on the landing."},
  /* (spins: goes through them all that many times; row: whose battle row it plays) */
  {id:'hurricane',name:"Hurricane Kick",lv:30,mp:0, hpCost:0.2, pow:0.85,heal:0, fx:'kick', all:true, spins:2, row:'hurricane',
   flavor:"Round and round and round. Somebody board up the windows."},
  {id:'sprout',name:"Sprout Strike",   lv:1, mp:3,  notes:4,  pow:0.9,  heal:0, fx:'sprout', song:true, weak:0.75,
   flavor:"A peppy tune that makes roots burst up underfoot."},
  {id:'lull',  name:"Frog Lullaby",    lv:3, mp:4,  notes:4,  pow:0,    heal:0.25,fx:'lull', song:true,
   flavor:"A croaky little bedtime song. The frogs harmonize, mostly in tune."},
  {id:'waltz', name:"Bramble Waltz",   lv:6, mp:6,  notes:6,  pow:1.5,  heal:0, fx:'waltz', song:true, bind:0.25,
   flavor:"One-two-three, thorns-thorns-thorns! Brambles whirl into the foe."},
  {id:'req',   name:"Wasp Requiem",    lv:12,mp:7,  notes:6,  pow:1.2,  heal:0, fx:'req', song:true, all:true, poison:0.75,
   flavor:"Summons an angry swarm."},
  {id:'thorn', name:"Thorn Nocturne",  lv:20,mp:9,  notes:8,  pow:0.5,  heal:0, fx:'thorn', song:true, hits:5,
   flavor:"A moody midnight melody that grows a forest of thorns."},
  {id:'hymn',  name:"Harvest Hymn",    lv:25,mp:12, notes:10, pow:2.0,  heal:0.25,fx:'hymn', song:true, all:true,
   flavor:"A golden anthem of plenty: smites the foe and feeds the soul."},
  /* (sleepEach: each foe's chance to nod off, half for a boss; healPer: everyone gets that share back for each foe it hits) */
  {id:'moonflower',name:"Moonflower Serenade",lv:37,mp:16,notes:10,pow:1.7,heal:0, fx:'lull', song:true, all:true, sleepEach:0.35,
   flavor:"Slow, white and sweet. It only opens after dark."},
  {id:'heartsong',name:"Heartwood Hymn",lv:44,mp:22,notes:12, pow:2.8,  heal:0, fx:'hymn', song:true, all:true, healPer:0.06,
   flavor:"The old tree hums along, very low. Every root for miles can feel it."},
];
/* Pep Rally songs. Kaitlyn learns them once she has a friend to fight beside (pepKnown),
   and more as friends join and when she finds the Muramatsu (learn). The Pep meter
   (G.pep, out of PEP_MAX) fills as the party takes hits, from fight to fight; when it's
   full she can play one after the last friend has chosen their move: a short rhythm game
   (song: its own recording; sec [from, to] in seconds would play just a stretch of it) before anyone moves,
   as strong as it's played. pow: a hit on every foe (from Intelligence, like her songs);
   bindAll: each foe may be Bound; cureAll: the party's troubles go; heal: a share of
   everyone's max HP back; chargeAll: everyone's
   next hit is doubled; shieldAll: no damage to the party this round. */
const PEP_MAX=100;
const PEP_SONGS=[
  {id:'rally', name:"Rally Cry",      song:'Rally Cry', pow:1.6, learn:()=>true,
   desc:"Everyone joins in, and the pests feel it. A hit on every foe: the stronger the whole party, the harder."},
  {id:'tangle',name:"Tangleroot Reel",song:'Tangleroot Reel', pow:0.8, bindAll:true, learn:()=>!!G.allies.ivy,
   desc:"A twisty jig that whips roots around the pests. A hit on every foe, and each may be Bound for a turn."},
  {id:'clean', name:"Clean Slate",    song:'Clean Slate', cureAll:true, heal:0.25, learn:()=>!!G.allies.tiny,
   desc:"A bright, clear tune that shakes off every trouble on the whole party and heals everyone 25% of their max HP."},
  {id:'hype',  name:"Hype Up",        song:'Hype Up', chargeAll:true, learn:()=>!!G.allies.tituba,
   desc:"Everyone's fired up: each one's next hit is twice as hard."},
  {id:'safe',  name:"Safe and Sound", song:'Safe and Sound', shieldAll:true, learn:()=>!!G.allies.tex,
   desc:"A slow, steady song like a shell around everyone. No one takes any damage this turn."},
  {id:'finale',name:"Fermata",        song:'Grand Finale', pow:0.5, balls:8, learn:()=>!!G.gear.muramatsu,
   desc:"The four notes the crew were always whistling, on the flute they were carrying. Somebody out on the Gulf still answers. Eight cannonballs, each on a foe at random: the fewer there are, the more each of them gets."},
];
const pepKnown=()=>Object.keys(G.allies).length>0&&!withoutKait();
const pepSongs=()=>PEP_SONGS.filter(s=>s.learn());
/* a move or skill in words: its flavor, then what it does (MP is shown beside it).
   Songs: heal is a share of everyone's max HP; hits: that many hits at random foes;
   weak, bind, poison: the chance of each on every foe it hits */
function moveDesc(mv){
  const L=[], pct=p=>Math.round(p*100)+"%";
  if(mv.pow>0) L.push((mv.hits?mv.hits+" hits at random foes":mv.all?"every foe":"one foe")+(mv.spins?", "+mv.spins+" kicks each":"")+", power x"+mv.pow+(mv.hits||mv.spins?" each":""));
  if(mv.weak) L.push(pct(mv.weak)+" chance to weaken");
  if(mv.bind) L.push(pct(mv.bind)+" chance to bind");
  if(mv.poison) L.push(pct(mv.poison)+" chance to poison each one");
  if(mv.sleepEach) L.push(pct(mv.sleepEach)+" chance to put each one to sleep");
  if(mv.healPer) L.push("heals the whole party "+pct(mv.healPer)+" of their max HP for each foe it hits");
  if(mv.heal) L.push("heals the whole party "+pct(mv.heal)+" of their max HP");
  if(mv.hpCost) L.push("costs "+Math.round(mv.hpCost*100)+"% of max HP");
  const what=L.join(", ");
  return (mv.flavor?mv.flavor+" ":"")+what.charAt(0).toUpperCase()+what.slice(1)+".";
}
/* friends' skills (MP): pow scales with Intelligence; bind: chance the foe loses a turn;
   heal: share of max HP; cure: clears poison, blindness and weakness; burst: x3 if the
   foe has Venom, x2 if Poison (x6 with both), and uses them up; scare: chance one foe is
   scared; spit: the chance of each of poison, venom and blindness on every foe hit */
const ALLY_SKILLS={
  ivy:[
    {id:'constrict',name:"Constrict",  lv:3, mp:3, pow:0.9, bind:0.6,
     desc:"A big, crushing hug. Not the friendly kind. One foe, power x0.9, may hold it still for a turn."},
    {id:'sss',      name:"Ssssss",     lv:6, mp:3, scare:1,
     desc:"She rears up and hisses her very scariest hiss. One foe is scared."},
    {id:'shed',     name:"Shed Skin",  lv:9, mp:4, heal:0.4, cure:true,
     desc:"Out with the old scales! Heals 40% of HP and cures poison, blindness and weakness."},
    {id:'spit',     name:"Snakespit",  lv:14,mp:8, pow:0.55, all:true, stat:'str', spit:0.5,
     desc:"Ptoo! A spray of venom over every foe, about as hard as her bite. Each one may be poisoned, envenomed or blinded (50% each)."},
    {id:'hypno',    name:"Hypnosis",   lv:18,mp:5, sleep:0.75,
     desc:"Look into my eyesss... Puts one foe to sleep for 2-3 turns."},
    {id:'burst',    name:"Venom Burst",lv:22,mp:10, pow:1.1, burst:true,
     desc:"Wakes up all that venom at once. Ouch. One foe, power x1.1: triple if it has Venom, double if Poison, six times with both. Uses them up."},
    {id:'deathroll',name:"Deathroll", lv:26,mp:14, pow:1.4, stat:'str', deathroll:true, rollHeal:0.3,
     desc:"She coils tight and spins. A sleeping foe never wakes up (a boss takes six times the damage), and Ivy gets back 30% of her HP. Awake, a crushing hit, power x1.4 from Strength."},
    /* (bindOne: the chance one of those it hit is held; toxin: venom, weak and hushed at once, a boss hushed half the time;
       ouro: up again at once with that share of her HP when she'd fall, once: reborn, 12-battle.js) */
    {id:'coillash', name:"Coil Lash",  lv:31,mp:11, pow:0.95, all:true, stat:'str', bindOne:0.8,
     desc:"Turns out most of her is tail. Every foe, power x0.95 from Strength, and an 80% chance to hold one of them still for a turn."},
    {id:'neurotoxin',name:"Neurotoxin",lv:37,mp:13, pow:1.2, toxin:true,
     desc:"The good stuff. She's been saving it. One foe, power x1.2, and it's envenomed, weakened and hushed all at once."},
    {id:'ouroboros',name:"Ouroboros",  lv:44,mp:16, ouro:0.5,
     desc:"The end is only the beginning, with a tail in its mouth. If Ivy would fall, she's up again at once with half her HP and no troubles. Lasts until then, or until the fight's over."},
  ],
  /* Tiny One (fieldUse: can be sung from the menu's Skills page too, to the same effect).
     mend (one friend) and mendAll (everyone standing) heal that share of their
     own max HP; regen: {n,share}, everyone also gets that share back at the start of each
     of their next n turns; clear: cures one friend's troubles; revive: wakes a friend who's
     down with that share of HP (or fills a friend who's up to full HP); pecks: that many hits at random foes, power pow from
     Agility; all: hits every foe (power from Intelligence), weak: chance each one's attack drops */
  tiny:[
    {id:'chirp',  name:"Cheery Chirp",  lv:1, mp:3, mend:0.5, song:true, fieldUse:true,
     desc:"A bright little chirp that perks anyone right up. Heals one friend 50% of their max HP."},
    {id:'peck',   name:"Peck Peck Peck",lv:2, mp:3, pecks:3, pow:0.5,
     desc:"Tiny beak, terrible manners. Three quick pecks at random foes, power x0.5 each from Agility."},
    {id:'clear',  name:"Clear Note",    lv:5, mp:3, clear:true, song:true,
     desc:"One pure, ringing note that shakes off whatever's wrong. Cures all of one friend's troubles."},
    {id:'chorus', name:"Dawn Chorus",   lv:8, mp:7, mendAll:0.3, song:true, fieldUse:true,
     desc:"The whole morning's worth of birdsong at once. Heals everyone 30% of their max HP."},
    {id:'trill',  name:"Disarming Trill",lv:12,mp:5, pow:0.7, all:true, weak:0.75, song:true,
     desc:"Small bird, very big voice. Every foe, power x0.7, and a 75% chance each one is weakened."},
    {id:'nest',   name:"A True Bird's Nest",lv:17,mp:10, mendAll:0.15, regen:{n:3,share:0.15}, song:true,
     desc:"A song about home, and everyone in it. Heals everyone 15% of their max HP, then 15% more at the start of each of their next 3 turns."},
    {id:'wake',   name:"Wake-Up Call",  lv:22,mp:8, revive:0.3, song:true, fieldUse:true,
     desc:"The loudest, most insistent good morning. Brings a friend who's down back into the fight with 30% of their max HP, or fills a friend who's still up to full HP."},
    /* (mendLow: that share of what each one's missing too; mock: the last song or skill the friend he picks used this fight, again, as his own
       (he goes last, so it can be this round's): doMock, 12-battle.js; reviveAll: everyone who's down, with that share of their HP) */
    {id:'lark',   name:"Lark Ascending",lv:29,mp:15, mendAll:0.2, mendLow:0.5, song:true,
     desc:"Up, and up, and up, until he's only a sound. Heals everyone 20% of their max HP, and half of whatever they're still missing."},
    {id:'mock',   name:"Mockingbird",   lv:36,mp:30, mock:true, song:true,
     desc:"He's been listening. Pick a friend: he goes last and sings back the last song or skill they used this fight as his own, with his own Intelligence. Not guards, kicks or blessings."},
    {id:'hallelujah',name:"Hallelujah Morning",lv:44,mp:32, reviveAll:0.5, song:true,
     desc:"Everybody up. EVERYBODY up. Every friend who's down is back in the fight with half their HP."},
  ],
  /* Tituba. stat: the stat a skill's power comes from (Intelligence if not given; Strength
     and Defense hits are physical, so Defense softens them fully); crit: added chance of a
     critical hit; weakAll, scareAll: chance each foe is weakened, scared; steal: tries to
     steal from the foe (see stealChance); full: pecks at full power (x1.5 like a single
     hit); night: power multiplied at night */
  tituba:[
    {id:'snitch',  name:"Snitch",         lv:1, mp:0, steal:true,
     desc:"Now you see it, now it's hers. Tries to steal an item from one foe (better with Luck and Agility)."},
    {id:'pounce',  name:"Pounce",         lv:1, mp:3, pow:1.2, stat:'str', crit:0.25,
     desc:"Wiggle, wiggle... leap! One foe, power x1.2 from Strength, with a big chance of a critical hit."},
    {id:'hiss',    name:"Hiss",           lv:4, mp:3, weakAll:0.5, scareAll:0.5,
     desc:"Ears back, fur up, very rude noise. Each foe may be scared (50%) and weakened (50%)."},
    {id:'swipes',  name:"Fury Swipes",    lv:9, mp:5, pecks:4, hitsBy:[3,5], pow:0.5, stat:'str', full:true,      /* (hitsBy: that many hits, at random, each time; pecks is what it comes to: the user, Dec 31) */
     desc:"A blur of claws. Three to five slashes at random foes, power x0.5 each from Strength."},
    {id:'ninelives',name:"Nine Lives",    lv:14,mp:6, heal:0.35, cure:true, pose:'victory', poseFrames:[17,32], poseMs:80,
     desc:"A cat always lands on her feet. Heals 35% of her HP and shakes off poison, blindness and weakness."},
    {id:'moonslash',name:"Moonlight Slash",lv:19,mp:9, pow:1.0, all:true, stat:'str', crit:0.15, night:1.25,
     desc:"One silver arc under the moon. Every foe, power x1.0 from Strength, with more critical hits. 25% stronger at night."},
    {id:'burglar', name:"Cat Burglar",    lv:24,mp:10, pecks:3, pow:0.75, stat:'str', full:true, steal:true,
     desc:"In, out, and nobody saw a thing. Three hits at random foes, power x0.75 each from Strength, each trying to steal."},
    /* (zoom: she picks two moves, and does both; prowl: nothing can hit her until her next turn, and her next blow is
       sure to be critical; critX: that many times as likely to be critical) */
    {id:'zoomies', name:"Wildcat",        lv:30,mp:12, zoom:true,
     desc:"It's three in the morning somewhere. She does two things this round, one straight after the other, each hitting a little softer."},
    {id:'prowl',   name:"Midnight Prowl", lv:37,mp:10, prowl:true,
     desc:"There was a cat here a second ago. Nothing can hit her until her next turn, and her next blow is sure to be a critical hit."},
    {id:'catastrophe',name:"Catastrophe", lv:44,mp:20, pecks:5, pow:0.8, stat:'str', full:true, critX:2,
     desc:"Everything on the shelf, and then the shelf. Five slashes at random foes, power x0.8 each from Strength, each twice as likely to be critical."},
  ],
  /* Tex. shell: hits on him are quartered until his next turn; cover: until his next turn
     he takes the hits aimed at the friend he picks (braced); coverAll: at everyone;
     graze: he mends himself at the start of each of his next n turns (like the Nest);
     fireUp: the friend he picks is fired up (their next hit is doubled, like Focus).
     Shell Up, Cover, Slow and Steady and VitaShell go first in the round (firstMove) */
  tex:[
    {id:'shell',   name:"Shell Up",       lv:1, mp:2, shell:true,
     desc:"In he goes. Hits on Tex do a quarter of the damage until his next turn."},
    {id:'cover',   name:"Cover",          lv:3, mp:3, cover:true,
     desc:"He plods in front of a friend. Until his next turn, hits meant for them hit Tex instead, and he's braced."},
    {id:'steady',  name:"Slow and Steady",lv:7, mp:6, guardAll:true,
     desc:"A calm old voice: no rush, no panic. Hits on everyone are halved until their next turn."},
    {id:'sage',    name:"Sage Advice",    lv:11,mp:5, fireUp:true,
     desc:"A few slow words of wisdom from a hundred winters. One friend is fired up: their next hit is twice as hard."},
    {id:'slam',    name:"Shell Slam",     lv:15,mp:6, pow:1.4, stat:'def',
     desc:"All that shell, all at once. One foe, power x1.4 from Defense."},
    {id:'graze',   name:"Graze",          lv:19,mp:5, graze:{n:3,share:0.15}, pose:'attack',
     desc:"A slow, thoughtful munch on some grass. Tex gets back 15% of his max HP at the start of each of his next 3 turns."},
    {id:'vitashell',name:"VitaShell",     lv:24,mp:9, coverAll:true,
     desc:"The biggest, bravest shell there ever was. Until his next turn, hits meant for anyone else hit Tex instead, and he's braced."},
    /* (burn: every foe it hits burns for three turns, at that power; bossBind: the chance on a boss; soul: for that many
       rounds blows on the party are halved, and he takes a fifth of each one meant for a friend) */
    {id:'cooker',  name:"Slow Cooker",    lv:30,mp:15, pow:0.5, all:true, stat:'str', burn:0.4,
     desc:"Lava. It isn't in any hurry either. Every foe, power x0.5 from Strength, and then they burn: power x0.4 more each turn for three turns."},
    {id:'shock',   name:"Shell Shock",    lv:37,mp:13, pow:1.7, stat:'def', bind:1, bossBind:0.4,
     desc:"You'd be surprised how fast he can turn round. One foe, power x1.7 from Defense, and it's too dazed to do anything next turn (a boss, 40% of the time)."},
    {id:'oldsoul', name:"Old Soul",       lv:44,mp:22, soul:3,
     desc:"He's seen worse. For three rounds, blows on the whole party are halved, and he quietly takes a fifth of each one meant for somebody else."},
  ],
};
const FIELD=[
  {id:'reprise',name:"Growth Reprise",lv:4, mp:6, desc:"+20% growth to every plant · once a day",
   flavor:"An encore for the garden. The plants can't help but grow along."},
  {id:'ward',   name:"Pest Ward",     lv:6, mp:8, desc:"drives every pest away, on any map",
   flavor:"A shrill, off-putting trill. Pests suddenly remember they left the stove on."},
  {id:'shower', name:"Sun Shower",    lv:12,mp:7, desc:"heals plants · ruined ones sprout again",
   flavor:"Rain and sunshine at once, like the sky can't make up its mind."},
];

/* ---------------- small sprites ---------------- */
function blitS(c,S,M,x,y,s){
  s=s||1;
  for(let yy=0;yy<S.length;yy++)for(let xx=0;xx<S[yy].length;xx++){
    const col=M[S[yy][xx]]; if(col) px(c,x+xx*s,y+yy*s,s,s,col); } }
/* four hand-drawn frogs; the toad is the fourth */
function drawFrog(c,x,y,t,idx){
  if(assetsReady<7) return;
  const i=((idx|0)%FROG_META.n+FROG_META.n)%FROG_META.n;
  const hop=Math.sin(t/500+i)>0.94?-3:0;
  drawDev(c,IMG_FROG,i*FROG_META.cw,0,FROG_META.cw,FROG_META.ch,
    x+11,y+24+hop,1,2);
}
const S_HOA=[
"......OOOOOOOO......",".....OvvvvvvvvO.....",".....OhhhhhhhhO.....",".....OFFFFFFFFO.....",
".....OFssssssFO.....",".....OFssssssFO.....",".....OFFFFFFFFO.....",".....OFFFmmFFFO.....",
".....OOFFFFFFOO.....","...OPPPPPPPPPPPPO...","...OPPPPPPPPPPPPO...","...OPPCCCCCCCCPPO...",
"...OPPCttttttCPPO...","...OPPCttttttCPPO...","...OPPCCCCCCCCPPO...","...OPPPPPPPPPPPPO...",
"....OKKKKKKKKKKO....","....OKKKKKKKKKKO....",".....OKKKOOKKKO.....",".....OFFFOOFFFO.....",
".....OFFFOOFFFO.....",".....OWWWOOWWWO.....",".....OWWWOOWWWO.....","....OWWWWOOWWWWO....",
"....OOOOO..OOOOO...."];
const M_HOA={O:'#2b1c12',v:'#2f6fc4',h:'#6b4a2a',F:'#f2cd9e',s:'#1a1410',
  m:'#a04a3a',P:'#e8e2be',C:'#8a6d45',t:'#f7f3e0',K:'#c9b48a',W:'#f0f0f0'};
/* a pest out in the garden: its battle picture, small, with a little bob (ghosts float) */
/* a pest on the garden map; flip: facing right (the art faces left) */
/* ph: its own phase, so each one bobs in its own steady rhythm */
/* the warm, pulsing glow behind a grumpy pest (r: its size, about half its height) */
function champAura(c,x,y,r,t){
  const a=0.42+0.18*Math.sin(t/260), g=c.createRadialGradient(x,y,0,x,y,r*1.6);
  g.addColorStop(0,'rgba(255,120,60,'+a+')'); g.addColorStop(0.55,'rgba(255,70,40,'+a*0.45+')'); g.addColorStop(1,'rgba(255,60,30,0)');
  c.save(); c.globalCompositeOperation='lighter'; c.fillStyle=g; c.beginPath(); c.arc(x,y,r*1.6,0,7); c.fill(); c.restore();
}
/* flyers that walk on the ground on the map (still flying in battle): the seagull hops around after food */
const MAP_WALKERS=['seagull'];
/* how big a pest is on the map: a share of its size in a fight, and MAP_BIGGER for those its fight size leaves too small
   beside the rest (the jaguar and panther, low and long, were smaller than a raccoon: the user, Dec 17) */
const MAP_BIGGER={jaguar:1.8,panther:1.65};
const pestMapS=sp=>(PESTS[sp].boss?0.72:0.36)*(MAP_BIGGER[sp]||1);
function pestShadow(c,sp,x,y,t,flip,ph,moving){ const P=PESTS[sp]; if(!P||P.noShadow) return;
  const onFoot=MAP_WALKERS.includes(sp), walk=enemyAnim(sp,'walk'), s=pestMapS(sp), lift=P.fly&&!onFoot?8:0;
  const pose=walk?(moving===false?(onFoot?{kind:'walk',f:0}:{kind:'stance',t:t+(ph||0)*1000}):{kind:'walk',t:t+(ph||0)*1000}):null;
  groundShadow(c,cc=>{ if(flip) cc.scale(-1,1); drawEnemyArt(cc,sp,0,0,s,pose); },x,y,P.boss?20:9,lift); }
/* a pest that's just turned up on a map fades in over PEST_FADE_MS (the user, Dec 21: they popped in); born: G.t then, dropped once in */
const PEST_FADE_MS=900;
function pestFade(p){ if(!p.born) return 1; const k=(G.t-p.born)/PEST_FADE_MS; if(k<0||k>=1){ delete p.born; return 1; } return k*k*(3-2*k); }
function drawPestWorld(c,sp,x,y,t,flip,ph,moving,champ){
  /* (one with animations walks while it moves, and stands in its battle stance while it stops to chew, instead of bobbing;
     a flyer that walks on the map, the seagull, stands still on its first walking frame instead, on the ground) */
  const P=PESTS[sp], onFoot=MAP_WALKERS.includes(sp), walk=enemyAnim(sp,'walk');
  const pose=walk?(moving===false?(onFoot?{kind:'walk',f:0}:{kind:'stance',t:t+(ph||0)*1000}):{kind:'walk',t:t+(ph||0)*1000}):null;
  const fly=P.fly&&!onFoot, bob=walk?0:Math.abs(Math.sin(t/180+(ph||0)))*(fly?3:1.5), lift=fly?8:0, s=pestMapS(sp);
  /* its shadow: cast along the ground, or for a flyer a soft patch below it */
  pestShadow(c,sp,x,y,t,flip,ph,moving);
  if(champ&&c===b){ champAura(c,x,y-bob-lift-8,14,t);          /* a grumpy one glows, edged in red */
    champOutline(cc=>{ if(flip) cc.scale(-1,1); drawEnemyArt(cc,sp,0,0,s,pose); },x,y-bob-lift,0.65+0.25*Math.sin(t/260)); }
  const a0=c.globalAlpha; c.globalAlpha=a0*(P.night?.85:1)*(P.sheer||1);
  c.save(); if(flip){ c.translate(x,0); c.scale(-1,1); c.translate(-x,0); }
  drawEnemyArt(c,sp,x,y-bob-lift,s,pose);
  c.restore(); c.globalAlpha=a0;
}

/* ---------------- painted crops, soil and stand (assets/sprites/crops.png) ----------------
   Stage 0 is the shared sprout, 1 a smaller baby, 2 the baby, 3 mature (fruit trees are
   built larger). */
const IMG_CROPS=fetchImg(ASSET_CROPS);
const CROP_STAGE=['sprout','baby','baby','mature'], CROP_STAGE_SCALE=[1,0.8,1,1];
const cropsReady=()=>IMG_CROPS.complete&&IMG_CROPS.naturalWidth>0;
/* draw a crops.png picture standing on logical point x,y at scale s */
function drawCropArt(c,key,x,y,s){
  const a=CROP_ART[key]; if(!a||!cropsReady()) return false;
  const [sx,sy,w,h]=a.r, k=s||1;
  c.save(); c.scale(1/SC,1/SC); c.imageSmoothingEnabled=true;
  c.drawImage(IMG_CROPS,sx,sy,w,h,Math.round(x*SC-a.ax*k),Math.round(y*SC-a.ay*k),Math.round(w*k),Math.round(h*k));
  c.restore(); return true;
}
function drawPlant(c,x,y,sp,stage,tree){
  /* a fruit tree starts out as the sapling she planted */
  const sap=stage===0&&tree&&CROP_ART['sapling '+SPECIES[sp].name.toLowerCase()];
  const key=sap?'sapling '+SPECIES[sp].name.toLowerCase():stage===0?'sprout':CROP_STAGE[stage]+' '+SPECIES[sp].name.toLowerCase();
  drawCropArt(c,key,x,y,CROP_STAGE_SCALE[stage]);
}
/* what is left when pests eat a plant's health to zero; cleared with A/J */
function drawRuined(c,x,y,tree){
  if(drawCropArt(c,'damaged',x,y,tree?1.2:1)) return;
  px(c,x-1,y-12,2,12,'#6b5a3a'); px(c,x-6,y-8,5,2,'#8a6a3a'); px(c,x+1,y-10,5,2,'#8a6a3a');
}
/* a small picture of a picked crop (crops/harvest <name>; the grown plant until it has
   one) fitted into a box centred on cx,cy */
/* a crop's bag picture cut out on its own, so the whole sheet needn't be unpacked for it in a fight */
const CROP_CUT={};
function cropCut(sp){ if(CROP_CUT[sp]) return CROP_CUT[sp]; const n=SPECIES[sp]&&SPECIES[sp].name.toLowerCase(), a=n&&(CROP_ART['harvest '+n]||CROP_ART['mature '+n]); if(!a||!cropsReady()) return null;
  const k=document.createElement('canvas'); k.width=a.r[2]; k.height=a.r[3]; k.getContext('2d').drawImage(IMG_CROPS,a.r[0],a.r[1],a.r[2],a.r[3],0,0,a.r[2],a.r[3]); return CROP_CUT[sp]=k; }
function drawCropIcon(c,sp,cx,cy,box){
  const cut=cropCut(sp);
  if(cut){ const w=cut.width, h=cut.height, s=Math.min(box*SC/w,box*SC/h);
    c.save(); c.scale(1/SC,1/SC); c.imageSmoothingEnabled=true;
    c.drawImage(cut,0,0,w,h,Math.round(cx*SC-w*s/2),Math.round(cy*SC-h*s/2),w*s,h*s);
    c.restore(); return; }
  const S=SPECIES[sp]; px(c,cx-5,cy-5,10,10,S.fruit); px(c,cx-5,cy-5,5,5,S.dk);
}
/* a mound of soil for a garden spot (the plant stands in its middle) */
function drawSoil(c,x,y){
  if(drawCropArt(c,'soil',x,y+4,0.85)) return;
  c.globalAlpha=.55;
  px(c,x-7,y-4,14,9,'#3a2716'); px(c,x-5,y-2,10,5,'#7a5330');
  c.globalAlpha=1;
  px(c,x-5,y-2,10,1,'#9c6c44');
}
/* a plant's meter: its growth (the bar), and under it its health (0..100) in a thin second
   bar, green to orange to red, blinking when nearly gone. A bar that's completely full is a
   soft blue, like the light part of the menu windows (a ripe plant's glows). Soft rounded
   pills over a see-through backing, each with a little shine along its top. */
function pill(c,x,y,w,h,fill){ if(w<=0) return; c.fillStyle=fill; c.beginPath(); c.roundRect(x,y,Math.max(w,h),h,h/2); c.fill(); }
const shade=(c,y,h,top,bot)=>{ const g=c.createLinearGradient(0,y,0,y+h); g.addColorStop(0,top); g.addColorStop(1,bot); return g; };
const FULL_BAR=['#c8d4ff','#6a88dc'];
/* (each look of it is drawn once and kept, METER_PX px a garden px: a blurred glow and half a dozen rounded shapes for every
   plant every frame slowed a full garden: Dec 18. A ripe one's glow is a second picture over it, coming and going) */
const METER_PX=5, METER_PICS=new Map();
function drawMeter(c,cx,cy,pct,ready,health){
  const full=ready||pct>=1, hp=health===undefined?-1:Math.round(clamp(health,0,100)), off=hp>=0&&hp<=20&&!(Math.floor(Date.now()/250)%2), W=42, H=24;
  const pic=(key,draw)=>{ let im=METER_PICS.get(key); if(!im){ if(METER_PICS.size>160) METER_PICS.clear(); im=document.createElement('canvas'); im.width=W*METER_PX; im.height=H*METER_PX;
      const g=im.getContext('2d'); g.scale(METER_PX,METER_PX); draw(g); METER_PICS.set(key,im); } return im; };
  c.save(); c.imageSmoothingEnabled=true;
  c.drawImage(pic((full?'full':Math.round(clamp(pct,0,1)*52))+'|'+hp+'|'+off,g=>paintMeter(g,W/2,8,full?1:Math.round(clamp(pct,0,1)*52)/52,hp<0?undefined:hp,off)),cx-W/2,cy-8,W,H);
  if(ready){ c.globalAlpha*=0.55+0.35*Math.sin(Date.now()/240); c.drawImage(pic('glow',g=>{ g.shadowColor='rgb(170,200,255)'; g.shadowBlur=2.2*METER_PX; const w=26, x0=W/2-w/2; pill(g,x0,8,w,4,shade(g,8,4,...FULL_BAR)); g.shadowBlur=0; pill(g,x0+1,8.6,w-2,1.1,'rgba(255,255,255,0.45)'); }),cx-W/2,cy-8,W,H); }
  c.restore();
}
function paintMeter(c,cx,cy,pct,health,off){
  const w=26, hasHp=health!==undefined, x0=cx-w/2, full=pct>=1;
  c.save();
  pill(c,x0-2,cy-2,w+4,hasHp?10.5:8,'rgba(24,16,10,0.42)');               /* the backing */
  pill(c,x0,cy,w,4,'rgba(255,255,255,0.14)');                              /* the empty track */
  if(full) pill(c,x0,cy,w,4,shade(c,cy,4,...FULL_BAR));
  else { const fw=w*clamp(pct,0,1); if(fw>0) pill(c,x0,cy,fw,4,shade(c,cy,4,'#b8ec7a','#5aa83a')); }
  pill(c,x0+1,cy+0.6,(full?w:w*clamp(pct,0,1))-2,1.1,'rgba(255,255,255,0.45)');   /* the shine */
  if(hasHp){ const h=clamp(health/100,0,1), col=h>=1?FULL_BAR:h>0.6?['#d8f070','#9ac83a']:h>0.3?['#ffc070','#e08a30']:['#ff8a70','#d8402e'];
    pill(c,x0,cy+5.2,w,2.6,'rgba(255,255,255,0.12)');
    if(!off) pill(c,x0,cy+5.2,Math.max(2.6,w*h),2.6,shade(c,cy+5.2,2.6,...col)); }
  c.restore();
}
/* Kaitlyn's HP and MP as she soaks in the pool: two pills like a plant's meter, HP above in
   green and MP under it in blue, each glowing when full */
function drawSwimMeter(c,cx,cy,hp,mp,alpha=1){
  if(alpha<=0) return;
  const w=30, x0=cx-w/2, glowA=0.55+0.35*Math.sin(Date.now()/240);
  c.save(); c.globalAlpha=alpha;
  pill(c,x0-2,cy-2,w+4,12,'rgba(10,18,40,0.5)');                           /* the backing */
  [[cy,4.2,hp,['#c8f48a','#4ea836'],'170,240,140'],[cy+5.6,3.4,mp,['#b8e8ff','#3a8ae8'],'150,210,255']].forEach(([y,h,v,col,gl])=>{
    pill(c,x0,y,w,h,'rgba(255,255,255,0.14)');                              /* the empty track */
    if(v>=1){ c.shadowColor='rgba('+gl+','+glowA+')'; c.shadowBlur=5; }
    const fw=w*clamp(v,0,1); if(fw>0) pill(c,x0,y,fw,h,shade(c,y,h,...col));
    c.shadowBlur=0;
    if(fw>2) pill(c,x0+1,y+0.5,fw-2,h*0.27,'rgba(255,255,255,0.5)'); });    /* the shine */
  c.restore();
}
function drawStall(c,x,y){
  px(c,x-24,y-36,48,6,'#2b1c12');
  for(let i=0;i<8;i++) px(c,x-23+i*6,y-35,6,4,i%2?'#e8e2be':'#c9564a');
  px(c,x-21,y-30,42,21,'#a8865a'); px(c,x-21,y-30,42,2,'#c2a072');
  px(c,x-21,y-11,42,5,'#7d6238');
  px(c,x-23,y-9,5,15,'#6b4a2a'); px(c,x+18,y-9,5,15,'#6b4a2a');
  px(c,x-15,y-26,6,6,'#e8433f'); px(c,x-5,y-26,6,6,'#f0c44a'); px(c,x+6,y-26,6,6,'#5a70c4');
}
function drawDecor(c,id,x,y,t){
  if(drawCropArt(c,'decor '+id,x,y)) return;          /* painted, from the shop picture */
  if(id==='fountain'){ px(c,x-14,y-6,28,12,'#9aa6ac'); px(c,x-11,y-3,22,6,'#57b6d6');
    px(c,x-3,y-18,6,13,'#8f9aa0'); px(c,x-2,y-24+Math.sin(t/300)*3,3,6,'#8fd8ee');
    drawFrog(c,x-11,y-38,t,1); }
  else if(id==='lantern'){ px(c,x-8,y-3,16,6,'#8f9aa0'); px(c,x-5,y-15,10,12,'#a8b0b4');
    px(c,x-3,y-12,6,6,Math.floor(t/500)%2?'#ffe8a0':'#f0c44a'); px(c,x-11,y-20,22,5,'#8f9aa0'); }
  else if(id==='arch'){ px(c,x-21,y-33,5,33,'#8a6d45'); px(c,x+17,y-33,5,33,'#8a6d45');
    px(c,x-21,y-36,43,5,'#8a6d45');
    for(let i=0;i<14;i++) px(c,x-20+i*3,y-40+((i%3)*2),4,4,i%2?'#e88ab0':'#f0c44a'); }
  else if(id==='bath'){ px(c,x-11,y-5,22,8,'#c9d4d8'); px(c,x-8,y-3,16,5,'#57b6d6');
    px(c,x-3,y-14,6,10,'#a8b0b4'); px(c,x-9,y-17,18,5,'#c9d4d8'); }
}
