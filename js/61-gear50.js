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
     advice     Sage Advice also heals whoever he advises, this share of their max HP  thrice     a plain attack hits four times, those after the first a pest at random (Dec 24; with the Genji Gloves eight times)
     again      the first time they'd fall in a fight, they're up again with 1 HP      quiet      pests go for them that much less
     day        hits harder by day (hitMul)                                      gnaw       goes through this share of a pest's defense (foeDef)
     inspire    inspired that much more often (inspireBase)                      songCost   songs cost that share less MP (mpCost)
     songFirst  her songs go first in the round (newRound)                       mpRegen    MP back at the start of each turn
     rest       Focus and Meditate mend this share of max HP                     shake      troubles last that share less (addStatus)
     fourth     every fourth round, first and critical (fourthNow)
     partyImmune troubles nobody in the party can get while it's worn
   ================================================================ */
FLUTE_INFO.rosewood={name:"Rosewood Flute",stats:{int:15,mp:14},body:'#8a3a34',hi:'#d89a84',dark:'#4a1a1c'};
FLUTE_INFO.boneflute={name:"Bone Flute",stats:{int:20,mp:10},body:'#e4dac0',hi:'#fffaf0',dark:'#9a8a6a'};
FLUTE_RANK.splice(FLUTE_RANK.indexOf('muramatsu'),0,'rosewood','boneflute');      /* (the Muramatsu's still the finest) */
OPT_EXTRA.muramatsu=6;
const has50=k=>()=>!!G.gear[k];
const G50=(name,slot,who,desc,stats,perks,cost)=>({name,slot,...(who?{who:[].concat(who)}:{}),desc,stats,...(perks?{perks}:{}),...(cost?{cost}:{})});
{ const E={
  /* Kaitlyn */
  rosewood:       G50("Rosewood Flute",'weapon','kaitlyn',"Dark, warm wood, and a sound to match. +15 Intelligence, +14 max MP.",FLUTE_INFO.rosewood.stats,null,14000),
  boneflute:      G50("Bone Flute",'weapon','kaitlyn',"Older than the village. Older than the church. Every note of her songs that lands heals the party a little. +20 Intelligence, +10 max MP.",FLUTE_INFO.boneflute.stats,{songHeal:0.02}),
  mourningveil:   G50("Mourning Veil",'clothes','kaitlyn',"Somebody wore this for a very long time. +12 Defense, and nobody in the party can be Scared or Bound.",{def:12},{partyImmune:['scared','bound']}),
  inkpot:         G50("Ink Pot",'acc','kaitlyn',"A drop on the flute's end goes a long way. +8 Intelligence, and her songs may Blind.",{int:8},{songBlind:0.25}),
  /* Ivy */
  cottonmouthfang:G50("Cottonmouth Fang",'weapon','ivy',"A swamp snake's fangs, capped for hers. +15 Strength, and her venom does 60% more.",{str:15},{venom:0.6}),
  blackthornfang: G50("Blackthorn Fang",'weapon','ivy',"Grown, not forged. It's still growing. +27 Strength, +5 Agility.",{str:27,agi:5}),
  shedsilk:       G50("Shed Silk",'clothes','ivy',"Her old skin, taken in at the waist. She doesn't have a waist. +6 Defense, +4 Agility.",{def:6,agi:4}),
  iguanacrest:    G50("Iguana Spine Crest",'clothes','ivy',"Bite her and find out. +10 Defense, and blows on her hurt whoever struck.",{def:10},{thorns:0.25}),
  mossshawl:      G50("Spanish Moss Shawl",'clothes','ivy',"It's neither Spanish nor moss, and she wears it beautifully. +16 Defense, and she can't be Poisoned.",{def:16},{immune:['poison']}),
  barksleeve:     G50("Bark Sleeve",'clothes','ivy',"A sleeve of the Heartwood's own bark. She has nowhere to put an arm, and it doesn't matter. +22 Defense, +20 max HP.",{def:22,hp:20}),
  rattlecharm:    G50("Rattle Charm",'acc','ivy',"Not hers. She does a very good impression, though. Pests often start a fight Scared.",{},{startle:0.45}),
  ouroborosring:  G50("Ouroboros Ring",'acc','ivy',"A snake eating its own tail. She finds it a bit much. +12 Strength, and her venom never wears off.",{str:12},{venomTurns:99}),
  /* Tiny One */
  tinwhistle:     G50("Tin Whistle",'weapon','tiny',"Six holes, one bird, no lessons. +9 Intelligence, +4 Agility.",{int:9,agi:4},null,2600),
  clayocarina:    G50("Clay Ocarina",'weapon','tiny',"It sounds like the sea cave it came out of. +15 Intelligence, +8 max MP.",{int:15,mp:8}),
  bosunwhistle:   G50("Bosun's Whistle",'weapon','tiny',"One blow of it and everyone stands up straight. +21 Intelligence, and his healing is 10% stronger.",{int:21},{heal:0.1}),
  dawnwhistle:    G50("Dawn Whistle",'weapon','tiny',"It only knows one song, and it's morning. +28 Intelligence, +5 Agility.",{int:28,agi:5}),
  thimblehelmet:  G50("Thimble Helmet",'clothes','tiny',"Steel. Dimpled. Fearsome. +5 Defense, +3 Luck.",{def:5,luk:3},null,1800),
  pirateplume:    G50("Pirate's Plume",'clothes','tiny',"A hat with more feather than bird under it. +10 Defense, +6 Agility.",{def:10,agi:6}),
  mothcloak:      G50("Moth-Wing Cloak",'clothes','tiny',"It flutters even when he doesn't. +20 Defense, and he can't be put to sleep.",{def:20},{immune:['sleep']}),
  hummingbirdfeather:G50("Hummingbird Feather",'acc','tiny',"From Ginger. He acts first in every round.",{},{first:1}),
  /* Tituba */
  morayclaws:     G50("Moray Tooth Claws",'weapon','tituba',"Forty needles, five to a toe. +16 Strength.",{str:16}),
  thornclaws:     G50("Thornclaws",'weapon','tituba',"She scratched one good chair with them, to be sure. +28 Strength, and her plain hits may Poison.",{str:28},{poison:0.25}),
  excalipaw:      G50("Excalipaw",'weapon','tituba',"The most legendary blade of them all. It fits exactly one person, and she isn't surprised. +33 Strength, +6 Luck, +8% critical hit chance.",{str:33,luk:6},{crit:0.08}),      /* (Greg's: 92-fermata.js) */
  tricorn:        G50("Captain's Tricorn",'clothes','tituba',"It was the Captain's. It fits her better, and she's told everyone. +16 Defense, +6 Luck.",{def:16,luk:6}),
  velvetcape:     G50("Little Velvet Cape",'clothes','tituba',"A cat. In a cape. +22 Defense, +6 Agility.",{def:22,agi:6}),
  silentcollar:   G50("Silent Collar",'acc','tituba',"No bell. At last. +10 Agility, and pests go for her a good deal less.",{agi:10},{quiet:0.5}),
  /* Tex */
  gatortooth:     G50("Gator Tooth",'weapon','tex',"He's holding it for a friend. +20 Strength, and his bite may Bind.",{str:20},{bind:0.15}),
  ironwoodknot:   G50("Ironwood Knot",'weapon','tex',"A root so hard it has never been bitten through. He's patient. +28 Strength, +8 Defense.",{str:28,def:8}),
  barnacleshell:  G50("Barnacle Shell",'clothes','tex',"A second shell on the first, with tenants. +20 Defense, and blows on him hurt whoever struck.",{def:20},{thorns:0.3}),
  pocketwatch:    G50("Pocket Watch",'acc','tex',"Stopped at four o'clock. Every fourth round he's early: he acts first, and what he lands is a critical hit.",{},{fourth:1}),
  oldspectacles:  G50("Old Spectacles",'acc','tex',"One lens is cracked. He looks over the top of them anyway. +16 Intelligence, and Sage Advice also heals whoever he advises.",{int:16},{advice:0.25}),
  /* Dracula */
  muramasa:       G50("Muramasa",'weapon','dracula',"It has never once been satisfied. +28 Strength, and Midnight Snack takes more.",{str:28},{drain:0.25}),
  crissaegrim:    G50("Crissaegrim",'weapon','dracula',"So light it's hardly there, and so quick it's there four times. His plain attack hits four times, those after the first a pest at random.",{},{thrice:1}),
  smokingjacket:  G50("Smoking Jacket",'clothes','dracula',"For after dinner. He's not allowed dinner. +16 Defense, +10 max MP.",{def:16,mp:10}),
  twilightcloak:  G50("Twilight Cloak",'clothes','dracula',"The color of the minute after sunset. It's his favorite minute. +22 Defense, and a 10% chance to dodge.",{def:22},{dodge:0.1}),
  signetring:     G50("Signet Ring",'acc','dracula',"It was in Sister Colette's drawer. She doesn't say why. +12 Strength, and what he drains is 30% more.",{str:12},{drain:0.3}),
  emptymirror:    G50("Empty Mirror",'acc','dracula',"Nobody's in it. A 20% chance to dodge.",{},{dodge:0.2}),
  /* anyone */
  bouncyball:     G50("Bouncy Ball",'acc',null,"Bingbong's. Whoever has it can't sit still. A 12% chance to dodge, and the party gets 25% more EXP.",{},{dodge:0.12,xp:0.25}),
  palmettocharm:  G50("Palmetto Charm",'acc',null,"The first time whoever wears it would fall in a fight, they're up again with 1 HP. You can't kill them. Not the first time.",{},{again:1})};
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
CRAFTS_50.forEach(C=>{ C.stage=C.make==='crissaegrim'?0:C.make==='signetring'?4:3; C.for={shedsilk:'ivy',rattlecharm:'ivy',silentcollar:'tituba',signetring:'dracula',crissaegrim:'dracula'}[C.make]; C.once=true; });
CRAFTS.push(...CRAFTS_50);
/* ---------- Sister Colette's own gear (Dec 22; the plan and why each is what it is: drafts/crafts-draft.md) ----------
   Made only by her, once each, a few at every stage of the Heartwood, from what can be found by then. [key, name, slot, whose, words, stats, perks, value,
   colour, the find's words, stage, fee, what it takes] */
const CRAFT_GEAR=[
  ['buttonbracelet',"Button Bracelet",'acc',null,"Every button somebody's lost, on one string. +2 to everything.",{str:2,int:2,def:2,agi:2,luk:2},null,60,'#e85a5a',"No two alike. The rats had quite a collection.",0,60,[['button',8]]],
  ['sanddollarpendant',"Sand Dollar Pendant",'acc',null,"It hums like a shell does, if you hold it close. +15 max MP.",{mp:15},null,120,'#f4f0e4',"A whole one. They never wash up whole.",1,150,[['sanddollar',5],['shellshard',4]]],
  ['seaglasschime',"Sea Glass Chime",'acc','kaitlyn',"It plays whatever the wind does. +8 max MP, and her songs hit 8% harder.",{mp:8},{song:0.08},150,'#6ac0b0',"Hang it anywhere and the weather joins in.",1,180,[['seaglass',3],['scallop',3],['driftwood',2]]],
  ['heronshawl',"Heron Feather Shawl",'clothes','kaitlyn',"Blue-grey, and still as water. +4 Defense, +3 Agility, +2 Intelligence.",{def:4,agi:3,int:2},null,160,'#8a9ab8',"It sheds the rain the way the bird did.",1,200,[['heronplume',5],['gullfeather',4]]],
  ['legwarmers',"Wool Leg Warmers",'acc','kaitlyn',"Goat's wool, knitted tight. Warm legs kick higher. +4 Agility, and her kicks hit 15% harder.",{agi:4},{kick:0.15},180,'#e8dcc0',"Scratchy for a day, and then you never take them off.",2,250,[['goathair',6],['honeycomb',2]]],
  ['tuskcaps',"Tusk Fang Caps",'weapon','ivy',"Boar's ivory, hollowed to fit. +6 Strength, +1 Defense.",{str:6,def:1},null,180,'#f0e8d0',"She keeps opening her mouth to show people.",2,250,[['tusk',4],['goathair',3]]],
  ['woolcozy',"Wool Coil Cozy",'clothes','ivy',"One very long sleeve. +4 Defense, +10 max HP.",{def:4,hp:10},null,160,'#e8dcc0',"Knitted in the round. All of it.",2,220,[['goathair',5],['bristle',4]]],
  ['hornwhistle',"Goat-Horn Whistle",'weapon','tiny',"It carries from one side of the mountain to the other. +7 Intelligence, +4 max MP.",{int:7,mp:4},null,180,'#e8dcc0',"The goat is still cross about it.",2,250,[['goathair',4],['tusk',2],['gullfeather',2]]],
  ['tuskclaws',"Tusk-Tip Claws",'weapon','tituba',"Four ivory points to a paw. +7 Strength, +2 Luck.",{str:7,luk:2},null,180,'#f0e8d0',"She's tried them on the sofa already.",2,250,[['tusk',3],['trinket',4]]],
  ['shellplates',"Horseshoe Shell Plates",'clothes','tex',"A shell for his shell. +5 Defense, +14 max HP.",{def:5,hp:14},null,180,'#8a6a48',"Older than turtles, the horseshoe crab. He respects that.",2,250,[['moltedshell',6],['shellshard',4]]],
  ['owlcloak',"Owl-Down Cloak",'clothes','kaitlyn',"You can't hear her coming in it. +8 Defense, +6 Intelligence, +10 max MP.",{def:8,int:6,mp:10},null,380,'#b89a70',"Soft as a held breath.",3,700,[['owlfeather',6],['wolffur',4],['cocoon',1]]],
  ['graveposy',"Graveyard Posy",'acc',null,"Nothing that's dead will bother you while it's on. +8 Luck, and whoever wears it can't be Scared or Hushed.",{luk:8},{immune:['scared','hush']},340,'#c83a4a',"A year of flowers from one small yard. They haven't wilted.",3,650,[['spiderlily',2],['camellia',2],['ghostpipe',2]]],
  ['fireflylantern',"Firefly Lantern",'acc','kaitlyn',"They blink in time, if she plays. Her songs hit 18% harder.",{},{song:0.18},400,'#b8e860',"Nobody's in there who doesn't want to be. Sister Colette asked.",3,800,[['wisplight',4],['featherjar',2]]],
  ['badgerfangs',"Badger-Claw Fangs",'weapon','ivy',"A digger's claws, turned to biting. +12 Strength, +3 Agility.",{str:12,agi:3},null,380,'#4a4048',"Brass at the root, black at the point.",3,700,[['badgerbristle',6],['pantherwhisker',3]]],
  ['owlmantle',"Owl-Feather Mantle",'clothes','tiny',"He looks twice his size in it. He knows. +8 Defense, +4 Intelligence.",{def:8,int:4},null,360,'#b89a70',"Two owl faces on the collar. Nobody stitched those.",3,600,[['owlfeather',5],['turkeyfeather',5]]],
  ['nightsongs',"Jar of Night Songs",'acc','tiny',"Whip-poor-wills and crickets, with the lid on. +15 max MP, and his songs mend 20% more.",{mp:15},{heal:0.2},400,'#6ac8f0',"Don't open it indoors.",3,800,[['featherjar',4],['cricketleg',4]]],
  ['jaguarmantle',"Jaguar-Pelt Mantle",'clothes','tituba',"Spots over stripes. She thinks it's slimming. +9 Defense, +5 Agility, and she steals a little more easily.",{def:9,agi:5},{steal:6},400,'#d8a04a',"The clasp is real gold. She checked.",3,700,[['jaguarpelt',4],['wolffur',4]]],
  ['antlerclub',"Antler Club",'weapon','tex',"All points. He just has to lean. +14 Strength, +2 Defense.",{str:14,def:2},null,380,'#d8c8a0',"A moose dropped it, and didn't come back for it.",3,700,[['shedantler',5],['badgerbristle',4]]],
  ['scutecover',"Scute Shell Cover",'clothes','tex',"Turtle over turtle, with armadillo at the seams. +12 Defense, +20 max HP.",{def:12,hp:20},null,420,'#4a4a52',"It takes two to buckle it on.",3,800,[['turtlescute',5],['armorplate',5]]],
  ['gatorguards',"Gator-Hide Shin Guards",'acc','kaitlyn',"For kicking things that bite. +8 Defense, and her kicks hit 30% harder.",{def:8},{kick:0.3},620,'#3a6a3a',"The buckles are off Florida Man's lawn chair. He hasn't noticed.",4,1500,[['gatorscute',6],['armorplate',4],['iguanatail',2]]],
  ['eelsheath',"Eel-Skin Sheath",'clothes','ivy',"Nothing gets a grip on her. +13 Defense, +6 Agility, and an 8% chance to dodge.",{def:13,agi:6},{dodge:0.08},620,'#2a6a70',"Still slick. It'll always be slick.",4,1500,[['eelslime',6],['shedskin',4],['soggyfur',4]]],
  ['twinfangs',"Twin Venom Fangs",'weapon','ivy',"Green glass, and something in it. +20 Strength, and her venom does 40% more.",{str:20},{venom:0.4},680,'#3aa84a',"Sister Colette wore gloves to make these. Two pairs.",4,1800,[['wigglingleg',5],['shedskin',6],['bottlecap',3]]],
  ['frigatepipe',"Frigate Pipe",'weapon','tiny',"A wing bone, and it remembers the wind. +20 Intelligence, +4 Agility.",{int:20,agi:4},null,680,'#f0ece0',"Play it on the shore and the gulls go quiet.",4,1800,[['frigatefeather',6],['bottlecap',4],['batwing',3]]],
  ['gatorgauntlets',"Gator-Claw Gauntlets",'weapon','tituba',"Somebody else's claws over her own. +21 Strength, +6% critical hit chance.",{str:21},{crit:0.06},680,'#3a6a3a',"She walks differently in them. Wider.",4,1800,[['gatorscute',6],['batwing',4],['iguanatail',3]]],
  ['riverstone',"Warm River Stone",'acc','tex',"He sits on it. +10 Defense, and he mends 6% of his max HP each turn.",{def:10},{regen:0.06},620,'#e8823a',"It was at the bottom of the slough, glowing. Sister Colette only washed it.",4,1500,[['gatorscute',4],['wisplight',3],['honeycomb',3]]],
  ['batcape',"Bat-Wing Cape",'clothes','dracula',"He says it's a bit much. He hasn't taken it off. +12 Defense, +6 Agility, and a 6% chance to dodge.",{def:12,agi:6},{dodge:0.06},620,'#2a2430',"The lining is the red he likes. She didn't ask which red.",4,1500,[['batwing',8],['pantherwhisker',4]]],
  ['moonchoker',"Moonwhisker Choker",'acc','kaitlyn',"His whiskers, and a sliver of the moon he walks under. +12 Intelligence, her songs hit 30% harder, and at night she's stronger still.",{int:12},{song:0.3,night:0.2},900,'#c8d0e8',"It purrs, some nights. Faintly.",5,2500,[['moonwhisker',3],['wisplight',6],['owlfeather',6]]]];
CRAFT_GEAR.forEach(([k,name,slot,who,desc,stats,perks,value,col,flavor])=>{ EQUIP[k]=G50(name,slot,who,desc,stats,perks); EQUIP[k].own=has50(k); GOODS[k]=drop50(name,value,col,flavor); });
/* (and Royal Jelly, for the kitchen: the wasps' is a rare find) */
const CRAFTS_NEW=CRAFT_GEAR.map(([k,,, who,,,,,,,stage,fee,needs])=>({make:k,fee,needs,stage,once:true,...(who?{for:who}:{})})).concat([{make:'royaljelly',fee:80,needs:[['honeycomb',2],['paperscrap',4]],stage:2}]);
CRAFTS.push(...CRAFTS_NEW); { const at=new Map(CRAFTS.map((C,i)=>[C,i])); CRAFTS.sort((a,z)=>(a.stage||0)-(z.stage||0)||at.get(a)-at.get(z)); }      /* (in the order they come) */
/* ?alltest has every piece of gear but hers, so they can be made there */
{ const all=everythingTest; everythingTest=function(){ const r=all.apply(this,arguments); CRAFT_GEAR.forEach(([k])=>{ delete G.gear[k]; delete G.goods[k]; for(const id in G.equip) for(const s in G.equip[id]) if(G.equip[id][s]===k) delete G.equip[id][s]; }); return r; }; }
/* where the rest will come from, once those places are made */
const LATER={well:{mourner:'mourningveil'},catacombs:{candle:'(common: violetwax)',bookworm:'oldspectacles',chests:['boneflute','ouroborosring','velvetcape','smokingjacket']},
  roots:{bramblehound:'blackthornfang',glowmoth:'mothcloak',brambleknot:'thornclaws',roothand:'ironwoodknot',chests:['barksleeve','dawnwhistle','muramasa','twilightcloak']},backlane:{house:'emptymirror (in: 105-empty-house.js)'}};
/* Ginger's present, at four hearts */
FOLK_TALK.Ginger.lines.push({t:["I found this on the windowsill of the shop. I think it was left for me. I don't know who by.","A hummingbird dropped it. They beat their wings fifty times a second, you know. Tiny One should have it.",{run:()=>{ G.gear.hummingbirdfeather=1; autoSave(); }},{popup:"Got the Hummingbird Feather!",item:{gear:'hummingbirdfeather'}}],hearts:4,now:true,once:'hummingbird',if:()=>!!G.allies.tiny,w:4});
/* what each is worth to Optimize beyond its numbers (01-content.js), and the words for the new perks (44-trees.js) */
OPT_EXTRA.mourningveil=6;         /* (every perk has a worth of its own now: OPT_PERKS) */
OPT_STATS.dracula=OPT_STATS.dracula||{str:1.6,int:0.3,def:1,agi:0.8,luk:0.4,mp:0.3,hp:0.3};
Object.assign(FXW,{songHeal:v=>"Song hits heal the party "+P100(v),songBlind:v=>"+"+P100(v)+" chance songs Blind",thorns:v=>"Blows on them hurt whoever struck",poison:v=>"+"+P100(v)+" chance plain hits Poison",first:()=>"Acts first every round",firstOnce:()=>"Acts first in the first round",
  startle:v=>P100(v)+" chance pests start Scared",advice:()=>"Sage Advice heals too",thrice:()=>"Plain attacks hit four times",again:()=>"Gets back up once a fight",drain:v=>"+"+P100(v)+" drained"});
{ const w=FXW.venomTurns; FXW.venomTurns=v=>v>=90?"Venom never wears off":w(v); }
OWN_FX.push('songHeal','songBlind','thorns','poison','first','firstOnce','startle','advice','thrice','again','drain');
const partyImmuneTo=s=>(B&&G.scene==='battle'?B.party.filter(standing):G.party).some(id=>EQUIP_SLOTS.some(([sl])=>{ const it=EQUIP[(G.equip[id]||{})[sl]]; return !!(it&&it.perks&&it.perks.partyImmune&&it.perks.partyImmune.includes(s)); }));

/* (the moves' levels, Dec 29: whoever knew one before keeps it: movesKept, 04-state.js) */
applySave=(was=>function(){ const r=was.apply(this,arguments); movesKept(); return r; })(applySave);
