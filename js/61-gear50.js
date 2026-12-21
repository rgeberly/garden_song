/* ================================================================
   GEAR FOR THE WAY TO LV.50 (Dec 20, 2026; the plan, and where each comes from: drafts/level-50-balance-draft.md, section 6)
   All of it can be worn; what comes from a place that isn't made yet (the well, the Fermata, the catacombs, under the Heartwood) just can't be had till then
   (LATER, below, says which: that list is only for whoever builds those places). The rest is in the game now:
     the cove's, the slough's pests' rare drops (60-new-pests.js: PEST_DROPS), chests at the cove and in the slough (js/data/chests.js),
     Ginger's (the Tin Whistle; the Rosewood Flute once the Heartwood's Young; the Hummingbird Feather, given at four hearts), Lil's Thimble Helmet,
     and Sister Colette's crafts (CRAFTS_50).
   New perks (added up like the others: perkOf, 26-items.js), read in 12-battle.js:
     songHeal   each hit of her songs gives the party this share of their max HP       songBlind  how often a song's hit Blinds
     thorns     a blow that hurts them hurts whoever struck it, this share of it       poison     how often a plain hit Poisons
     first      acts first every round      firstOnce  only in the first              startle    how often each pest starts a fight Scared
     advice     Sage Advice also heals whoever he advises, this share of their max HP  thrice     a plain attack hits three times, each a pest at random
     again      the first time they'd fall in a fight, they're up again with 1 HP      quiet      pests go for them that much less
     partyImmune troubles nobody in the party can get while it's worn
   ================================================================ */
FLUTE_INFO.rosewood={name:"Rosewood Flute",stats:{int:15,mp:14},body:'#8a3a34',hi:'#d89a84',dark:'#4a1a1c'};
FLUTE_INFO.boneflute={name:"Bone Flute",stats:{int:20,mp:10},body:'#e4dac0',hi:'#fffaf0',dark:'#9a8a6a'};
FLUTE_RANK.push('rosewood','boneflute');
const has50=k=>()=>!!G.gear[k];
const G50=(name,slot,who,desc,stats,perks,cost)=>({name,slot,...(who?{who:[].concat(who)}:{}),desc,stats,...(perks?{perks}:{}),...(cost?{cost}:{})});
{ const E={
  /* Kaitlyn */
  rosewood:       G50("Rosewood Flute",'weapon','kaitlyn',"Dark, warm wood, and a sound to match. +15 Intelligence, +14 max MP.",FLUTE_INFO.rosewood.stats,null,14000),
  boneflute:      G50("Bone Flute",'weapon','kaitlyn',"Older than the village. Older than the church. Every note of her songs that lands heals the party a little. +20 Intelligence, +10 max MP.",FLUTE_INFO.boneflute.stats,{songHeal:0.02}),
  mourningveil:   G50("Mourning Veil",'clothes','kaitlyn',"Somebody wore this for a very long time. +12 Defense, and nobody in the party can be Scared or Bound.",{def:12},{partyImmune:['scared','bound']}),
  inkpot:         G50("Ink Pot",'acc','kaitlyn',"A drop on the flute's end goes a long way. +4 Intelligence, and her songs may Blind.",{int:4},{songBlind:0.18}),
  /* Ivy */
  cottonmouthfang:G50("Cottonmouth Fang",'weapon','ivy',"A swamp snake's fangs, capped for hers. +15 Strength, and her venom does 60% more.",{str:15},{venom:0.6}),
  blackthornfang: G50("Blackthorn Fang",'weapon','ivy',"Grown, not forged. It's still growing. +27 Strength, +5 Agility.",{str:27,agi:5}),
  shedsilk:       G50("Shed Silk",'clothes','ivy',"Her old skin, taken in at the waist. She doesn't have a waist. +6 Defense, +4 Agility.",{def:6,agi:4}),
  iguanacrest:    G50("Iguana Spine Crest",'clothes','ivy',"Bite her and find out. +10 Defense, and blows on her hurt whoever struck.",{def:10},{thorns:0.25}),
  mossshawl:      G50("Spanish Moss Shawl",'clothes','ivy',"It's neither Spanish nor moss, and she wears it beautifully. +16 Defense, and she can't be Poisoned.",{def:16},{immune:['poison']}),
  barksleeve:     G50("Bark Sleeve",'clothes','ivy',"A sleeve of the Heartwood's own bark. She has nowhere to put an arm, and it doesn't matter. +22 Defense, +20 max HP.",{def:22,hp:20}),
  rattlecharm:    G50("Rattle Charm",'acc','ivy',"Not hers. She does a very good impression, though. Pests may start a fight Scared.",{agi:3},{startle:0.35}),
  ouroborosring:  G50("Ouroboros Ring",'acc','ivy',"A snake eating its own tail. She finds it a bit much. Her venom never wears off.",{str:6},{venomTurns:99}),
  /* Tiny One */
  tinwhistle:     G50("Tin Whistle",'weapon','tiny',"Six holes, one bird, no lessons. +9 Intelligence, +4 Agility.",{int:9,agi:4},null,2600),
  clayocarina:    G50("Clay Ocarina",'weapon','tiny',"It sounds like the sea cave it came out of. +15 Intelligence, +8 max MP.",{int:15,mp:8}),
  bosunwhistle:   G50("Bosun's Whistle",'weapon','tiny',"One blow of it and everyone stands up straight. +21 Intelligence, and his healing is 10% stronger.",{int:21},{heal:0.1}),
  dawnwhistle:    G50("Dawn Whistle",'weapon','tiny',"It only knows one song, and it's morning. +28 Intelligence, +5 Agility.",{int:28,agi:5}),
  thimblehelmet:  G50("Thimble Helmet",'clothes','tiny',"Steel. Dimpled. Fearsome. +5 Defense, +3 Luck.",{def:5,luk:3},null,1800),
  pirateplume:    G50("Pirate's Plume",'clothes','tiny',"A hat with more feather than bird under it. +10 Defense, +6 Agility.",{def:10,agi:6}),
  mothcloak:      G50("Moth-Wing Cloak",'clothes','tiny',"It flutters even when he doesn't. +20 Defense, and he can't be put to sleep.",{def:20},{immune:['sleep']}),
  hummingbirdfeather:G50("Hummingbird Feather",'acc','tiny',"From Ginger. He acts first in every round.",{agi:4},{first:1}),
  /* Tituba */
  morayclaws:     G50("Moray Tooth Claws",'weapon','tituba',"Forty needles, five to a toe. +16 Strength.",{str:16}),
  thornclaws:     G50("Thornclaws",'weapon','tituba',"She scratched one good chair with them, to be sure. +28 Strength, and her plain hits may Poison.",{str:28},{poison:0.25}),
  tricorn:        G50("Captain's Tricorn",'clothes','tituba',"It was the Captain's. It fits her better, and she's told everyone. +16 Defense, +6 Luck.",{def:16,luk:6}),
  velvetcape:     G50("Little Velvet Cape",'clothes','tituba',"A cat. In a cape. +22 Defense, +6 Agility.",{def:22,agi:6}),
  silentcollar:   G50("Silent Collar",'acc','tituba',"No bell. At last. +6 Agility, and pests go for her a good deal less.",{agi:6},{quiet:0.5}),
  /* Tex */
  gatortooth:     G50("Gator Tooth",'weapon','tex',"He's holding it for a friend. +20 Strength, and his bite may Bind.",{str:20},{bind:0.15}),
  ironwoodknot:   G50("Ironwood Knot",'weapon','tex',"A root so hard it has never been bitten through. He's patient. +28 Strength, +8 Defense.",{str:28,def:8}),
  barnacleshell:  G50("Barnacle Shell",'clothes','tex',"A second shell on the first, with tenants. +20 Defense, and blows on him hurt whoever struck.",{def:20},{thorns:0.3}),
  pocketwatch:    G50("Pocket Watch",'acc','tex',"Stopped at four o'clock. For once, he's early: he acts first in the first round.",{luk:5},{firstOnce:1}),
  oldspectacles:  G50("Old Spectacles",'acc','tex',"One lens is cracked. He looks over the top of them anyway. Sage Advice also heals whoever he advises.",{int:8},{advice:0.25}),
  /* Dracula */
  muramasa:       G50("Muramasa",'weapon','dracula',"It has never once been satisfied. +28 Strength, and Midnight Snack takes more.",{str:28},{drain:0.25}),
  crissaegrim:    G50("Crissaegrim",'weapon','dracula',"So light it's hardly there, and so quick it's there three times. His plain attack hits three times, each a pest at random.",{},{thrice:1}),
  smokingjacket:  G50("Smoking Jacket",'clothes','dracula',"For after dinner. He's not allowed dinner. +16 Defense, +10 max MP.",{def:16,mp:10}),
  twilightcloak:  G50("Twilight Cloak",'clothes','dracula',"The color of the minute after sunset. It's his favorite minute. +22 Defense, and a 10% chance to dodge.",{def:22},{dodge:0.1}),
  signetring:     G50("Signet Ring",'acc','dracula',"It was in Sister Colette's drawer. She doesn't say why. +6 Strength, and what he drains is 20% more.",{str:6},{drain:0.2}),
  emptymirror:    G50("Empty Mirror",'acc','dracula',"He isn't in it. Pests can't find him either, one time in seven.",{agi:4},{dodge:0.14}),
  /* anyone */
  bouncyball:     G50("Bouncy Ball",'acc',null,"Bingbong's. Whoever has it can't sit still. +8 Agility.",{agi:8}),
  palmettocharm:  G50("Palmetto Charm",'acc',null,"The first time whoever wears it would fall in a fight, they're up again with 1 HP. You can't kill them. Not the first time.",{def:4},{again:1})};
  for(const k in E){ E[k].own=has50(k); EQUIP[k]=E[k]; } }
/* (in the bag, once she has a second one, or before it's worn) */
const drop50=(name,value,col,flavor)=>({name,value,kind:'drop',col,flavor});
Object.assign(GOODS,{
  shedsilk:drop50("Shed Silk",220,'#d8c8a8',"Snakeskin and silk, sewn so fine you can't tell which is which."), rattlecharm:drop50("Rattle Charm",260,'#c8a868',"It rattles when nobody's touching it."),
  silentcollar:drop50("Silent Collar",420,'#2a2a34',"Velvet, with a moonstone where the bell would be."), signetring:drop50("Signet Ring",520,'#e8c050',"A bat, on black stone. It's warm."), crissaegrim:drop50("Crissaegrim",900,'#d8e4f0',"It weighs nothing. It looks as if it's in two places."),
  mourningveil:drop50("Mourning Veil",360,'#1c1a24',"Black lace, with fine pale roots grown all the way through it."), blackthornfang:drop50("Blackthorn Fang",480,'#2a2430',"Two black thorns, and a drop of something on each."), bosunwhistle:drop50("Bosun's Whistle",420,'#a89a54',"Green with age. It still gives orders."),
  mothcloak:drop50("Moth-Wing Cloak",460,'#e0d8c0',"Two wings, no moth. Best not to ask the moth."), thornclaws:drop50("Thornclaws",480,'#2a2430',"Five black thorns to a paw. Mind the furniture."), ironwoodknot:drop50("Ironwood Knot",480,'#4a3a2c',"A knot of root nobody's ever untied."),
  barnacleshell:drop50("Barnacle Shell",430,'#9a9484',"Somebody's roof, and everybody's house."), oldspectacles:drop50("Old Spectacles",440,'#c8b070',"They've read everything. One of the lenses regrets it."),
  rustycutlass:drop50("Rusty Cutlass",48,'#8a6a50',"More rust than cutlass. Three of these would make one good sword."), violetwax:drop50("Violet Wax",50,'#9a5ae0',"It drips upward, a little, if you look away.")});
/* Sister Colette's (the Crissaegrim: in her window from the day Dracula joins, whatever Kaitlyn's come across, and gone once it's made: the user, Dec 20) */
const CRAFTS_50=[{make:'shedsilk',fee:400,needs:[['shedskin',3],['cocoon',1]]},{make:'rattlecharm',fee:600,needs:[['shedskin',4],['cottontuft',4],['cricketleg',2]]},{make:'silentcollar',fee:900,needs:[['pantherwhisker',6],['cottontuft',4]]},
  {make:'signetring',fee:1500,needs:[['batwing',6],['violetwax',4]],when:()=>!!G.allies.dracula,once:true},{make:'crissaegrim',fee:2500,needs:[['rustycutlass',3],['violetwax',6],['wisplight',4]],when:()=>!!G.allies.dracula,always:true,once:true}];
CRAFTS.push(...CRAFTS_50);
/* where the rest will come from, once those places are made */
const LATER={well:{mourner:'mourningveil'},ship:{deckhand:'bosunwhistle (common: rustycutlass)',barnacle:'barnacleshell',captain:'tricorn',chest:['pocketwatch']},catacombs:{candle:'(common: violetwax)',bookworm:'oldspectacles',chests:['boneflute','ouroborosring','velvetcape','smokingjacket']},
  roots:{bramblehound:'blackthornfang',glowmoth:'mothcloak',brambleknot:'thornclaws',roothand:'ironwoodknot',chests:['barksleeve','dawnwhistle','muramasa','twilightcloak']},backlane:{house:'emptymirror (once Dracula has joined)'}};
/* Ginger's present, at four hearts */
FOLK_TALK.Ginger.lines.push({t:["I found this on the windowsill of the shop. I think it was left for me. I don't know who by.","A hummingbird dropped it. They beat their wings fifty times a second, you know. Tiny One should have it.",{run:()=>{ G.gear.hummingbirdfeather=1; autoSave(); }},{popup:"Got the Hummingbird Feather!"}],hearts:4,now:true,once:'hummingbird',if:()=>!!G.allies.tiny,w:4});
/* what each is worth to Optimize beyond its numbers (01-content.js), and the words for the new perks (44-trees.js) */
Object.assign(OPT_EXTRA,{boneflute:12,mourningveil:6,inkpot:8,iguanacrest:4,rattlecharm:8,ouroborosring:16,hummingbirdfeather:12,thornclaws:6,silentcollar:6,barnacleshell:6,pocketwatch:4,oldspectacles:14,muramasa:10,crissaegrim:62,signetring:8,emptymirror:6,palmettocharm:12,toetag:6,twilightcloak:4,citronella:3});
OPT_STATS.dracula=OPT_STATS.dracula||{str:1.6,int:0.3,def:1,agi:0.8,luk:0.4,mp:0.3,hp:0.3};
Object.assign(FXW,{songHeal:v=>"Song hits heal the party "+P100(v),songBlind:v=>"+"+P100(v)+" chance songs Blind",thorns:v=>"Blows on them hurt whoever struck",poison:v=>"+"+P100(v)+" chance plain hits Poison",first:()=>"Acts first every round",firstOnce:()=>"Acts first in the first round",
  startle:v=>P100(v)+" chance pests start Scared",advice:()=>"Sage Advice heals too",thrice:()=>"Plain attacks hit three times",again:()=>"Gets back up once a fight",drain:v=>"+"+P100(v)+" drained"});
{ const w=FXW.venomTurns; FXW.venomTurns=v=>v>=90?"Venom never wears off":w(v); }
OWN_FX.push('songHeal','songBlind','thorns','poison','first','firstOnce','startle','advice','thrice','again','drain');
const partyImmuneTo=s=>(B&&G.scene==='battle'?B.party.filter(standing):G.party).some(id=>EQUIP_SLOTS.some(([sl])=>{ const it=EQUIP[(G.equip[id]||{})[sl]]; return !!(it&&it.perks&&it.perks.partyImmune&&it.perks.partyImmune.includes(s)); }));
