/* ================================================================
   THE DUNGEONS' PESTS (Dec 24, 2026; the design: drafts/new-pests-draft.md; their places: 89-dungeons.js)
   Down the well, aboard the Fermata, the catacombs (and the graveyard once it's spooky), under the Heartwood. `at` is the list of places each roams;
   how many at once is that place's DUNG[<place>].max. The bat swarm, cave cricket, root hand and bramble hound were in the game already.

   New in PESTS (the rest: 60-new-pests.js, 88-panama-jr.js, 12-battle.js):
     at      [places] it roams; atLv {place: its own level there}, when it isn't the same everywhere; lvs [from, to]: what the Bestiary says
     think   f=>the move it means to make (a name, a move, or nothing: the usual pick); not while Hushed
     atK     {place: [HP, attack, EXP]}: how many times its usual there (the later dungeons' parties hit several at once, every turn: Dec 24)
     alone   comes with no company and is nobody's; brings [species, fewest, most]: who comes with it; haunts {place:[x,y]}: always at that spot, one a day
     tough   the share of a blow that gets through unless it's a bite (Ivy's, Tex's, Dizzy's, Dracula's Midnight Snack)
     prick   the share of a blow by hand that comes back at whoever struck it (never the last of their HP)
     dirt    it goes down into the ground, not the water (kind 'dive', surface)
     sheer   how solid it's drawn (1: as anyone); gone: what's said as it falls, or f=>...; againPop: the word as it gets up again
   and in a move:
     do      what DO does in place of the usual (kind 'do'), or after it lands (hit, all)
     mpd     the share of max MP it takes off whoever it hits; mpHeal: how much of it it keeps, as HP for each MP
     snag    'food' or 'any': takes a cheap thing out of the bag (given back when it's beaten)
     frozen  its Bound is fright: Frozen
   How a pest is for now: f.st.thin (see-through: blows by hand go right through it), f.st.rolled (a ball: they bounce off), f.holds (whom the Mourner
   has hold of), f.beat (the round a Drummer's drumming lasts to), f.look (another way it stands).
   callFoe(sp, by) brings one more into the fight, wherever there's most room.
   ================================================================ */
{ const D=(name,o)=>({name,kind:'do',w:0,...o});
Object.assign(PESTS,{
  /* ---------- down the well (18 to 22) ---------- */
  crayfish:{name:"Blind Crayfish",hp:240,atk:50,def:22,agi:5,xp:169,coin:56,min:1,col:'#e8dcd4',lv:19,where:'well',at:['wellbottom','crawl'],takes:['poison','venom','burn','weak','sleep','bound','hush','confuse'],shrugs:"It can't see.",
    about:"White as a tooth, and no eyes at all. It's never once been surprised.",skills:[
    {name:"Claw",kind:'hit',pow:1,w:3,fx:'pinch'},
    {name:"Finds You",kind:'hit',pow:0.8,w:2,st:'bound',p:0.55,fx:'pinch'},
    {name:"Backs Up",kind:'guard',w:1,fx:'shell',say:"It scoots backwards, claws first."}]},
  mudpuppy:{name:"Mudpuppy",hp:300,atk:47,def:9,agi:11,xp:180,coin:60,min:1,col:'#a8705a',lv:20,where:'well',at:['wellbottom'],takes:['poison','venom','burn','weak','blind','scared','hush','confuse'],shrugs:"wriggles free",
    about:"A salamander that never grew up and never means to. It's smiling. It's always smiling.",skills:[
    {name:"Nip",kind:'hit',pow:1,w:3,fx:'bite'},
    {name:"Slime",kind:'hit',pow:0.7,w:2.5,st:'weak',p:0.7,fx:'gloom'},
    {name:"Gill Flutter",kind:'heal',heal:0.18,w:2,fx:'heal'}]},
  jackbox:{name:"Jack-in-the-Box",hp:300,atk:55,def:14,agi:16,xp:200,coin:66,min:1,col:'#c84a3a',lv:21,where:'well',at:['playroom','handshall'],atLv:{handshall:47},atK:{handshall:[2.8,1.3,1.5]},lvs:[21,55],
    about:"You know exactly when it's coming. It doesn't help.",gone(){ sfxAt('jack_giggle',0.8); return ""; },skills:[
    {name:"Glove",kind:'hit',pow:1,w:3,fx:'bash'},
    {name:"Winds Itself Up",kind:'charge',w:2,fx:'megaphone',say:"Round and round goes the weasel...",do:'wind'},
    {name:"Boing!",kind:'hit',pow:1.15,w:1,st:'scared',p:0.3,fx:'zoom'},
    D("Pop!",{hid:true})]},
  mourner:{name:"Mourner",hp:850,atk:58,def:12,agi:1,xp:520,coin:0,min:1,col:'#8a8680',lv:22,where:'well',haunts:{crawl:[380,372],otherside:[262,428]},atLv:{otherside:46},atK:{otherside:[2.6,1.3,1.5]},lvs:[22,54],alone:true,one:true,shy:true,noChamp:true,sheer:0.94,
    about:"Stood at the bottom so long it's turned to clay. It only wants someone to hold.",gone:"(It was only sad.)",
    think(f){ const id=f.holds; if(id&&standing(id)&&!has(id,'gulped')) return "Doesn't Let Go"; f.holds=null; return null; },skills:[
    {name:"Reaches",kind:'hit',pow:1,w:2.5,fx:'claw'},
    {name:"Wail",kind:'all',pow:0.22,w:2.5,st:'bound',p:0.4,frozen:true,fx:'wail',ms:1500},
    {name:"Holds On",kind:'hit',pow:0.55,w:2.5,st:'bound',p:1,drain:1,fx:'gloom',do:'hold'},
    {name:"Doesn't Let Go",kind:'hit',pow:0.6,w:0,st:'bound',p:1,drain:1,fx:'gloom',do:'hold',hid:true}]},

  /* ---------- the Fermata (30 to 34) ---------- */
  bilgerat:{name:"Bilge Rat",hp:510,atk:106,def:11,agi:21,xp:380,coin:100,min:1,col:'#5a5448',lv:30,where:'ship',at:['shipdeck','galley','hold'],
    about:"The garden kind went to sea and came back worse. It'll take a button off your coat while you're wearing it.",
    think(f){ return f.loot&&f.turns>f.lootAt?"Scurries Off":null; },skills:[
    {name:"Gnaw",kind:'hit',pow:1,w:3,st:'poison',p:0.25,fx:'bite'},
    {name:"Light Fingers",kind:'hit',pow:0.45,w:2,fx:'claw',snag:'any'},
    D("Scurries Off",{do:'off',hid:true,fx:'zoom'})]},
  deadgull:{name:"Dead Gull",hp:475,atk:110,def:9,agi:24,xp:395,coin:88,min:1,col:'#b8c8c4',lv:31,where:'ship',at:['shipdeck','quarterdeck'],fly:true,sheer:0.86,
    about:"It died, and it's still after your lunch.",think(f){ return f.st.thinN===B.roundN-1?"Snatch":null; },skills:[
    {name:"Snatch",kind:'hit',pow:1,w:3,fx:'dive',snag:'food'},
    {name:"Awful Racket",kind:'all',pow:0.35,w:1.5,st:'scared',p:0.22,fx:'caw'},
    D("Not Quite There",{w:2,do:'thin',fx:'fade'})]},
  barnacle:{name:"Barnacle Back",hp:295,atk:101,def:20,agi:6,xp:400,coin:104,min:1,col:'#9a9080',lv:31,where:'ship',at:['gundeck','hold'],tough:0.34,
    about:"More barnacle than crab by now. Blades skate right off it. Teeth don't.",skills:[
    {name:"Pinch",kind:'hit',pow:1,w:3,fx:'pinch'},
    {name:"Clamps On",kind:'hit',pow:0.9,w:2,st:'bound',p:0.4,fx:'pinch',mark:'crunch'},
    {name:"Pulls In",kind:'heal',heal:0.16,w:1.5,fx:'shell'}]},
  deckhand:{name:"Drowned Deckhand",hp:635,atk:115,def:15,agi:10,xp:430,coin:120,min:1,col:'#6a8a84',lv:32,where:'ship',at:['shipdeck','gundeck','hold','quarterdeck'],
    about:"Still on shift. Nobody told him about the ship, and nobody wants to be the one.",
    think(f){ return f.called||B.cap||B.foes.filter(g=>g.hp>0).length>3?Math.random()<0.6?"Cold Hands":"Rusty Swing":null; },skills:[
    {name:"Cold Hands",kind:'hit',pow:0.95,w:3,st:'bound',p:0.3,fx:'claw'},
    {name:"Rusty Swing",kind:'hit',pow:1.35,w:2,miss:0.15,fx:'claw'},
    D("All Hands!",{w:1.6,do:'call',fx:'megaphone'})]},
  cannon:{name:"Loose Cannon",hp:660,atk:125,def:24,agi:4,xp:450,coin:112,min:1,col:'#4a4a50',lv:33,where:'ship',at:['gundeck'],one:true,
    about:"Broke its rope three hundred years ago and hasn't stopped rolling since. It isn't mad at you. It isn't mad at anyone.",
    think(f){ if(f.shot===B.roundN-1) return "Smoulders"; f.shot=0; const O=liveFoes().filter(g=>g!==f); return Math.random()<0.72?(O.length&&Math.random()<O.length/(O.length+B.party.filter(standing).length)?"Fire at Anyone":"Fire!"):null; },skills:[
    {name:"Rolls Over You",kind:'hit',pow:0.8,w:3,fx:'bash'},
    {name:"Fire!",kind:'multi',hits:1,pow:1.75,w:0,fx:'ball',do:'shot',ms:1200},
    D("Fire at Anyone",{do:'wild',hid:true,fx:'ball'}),D("Smoulders",{do:'rest',say:"It's smoking. It needs a minute.",hid:true,fx:'still'})]},
  weevils:{name:"Hardtack Weevils",hp:420,atk:96,def:8,agi:17,xp:375,coin:80,min:1,col:'#b89a6a',lv:30,where:'ship',at:['galley'],songWeak:1.5,
    about:"They're taking the biscuit home. You were supposed to knock on it first.",skills:[
    {name:"Nibble",kind:'multi',pow:0.32,hits:4,w:3,fx:'bite'},
    {name:"In the Bag",kind:'all',pow:0.25,w:2.5,mpd:0.06,fx:'buzz'}]},

  /* ---------- the spooky graveyard and the catacombs (33 to 42) ---------- */
  scarecrow:{name:"Possessed Scarecrow",hp:1100,atk:156,def:12,agi:13,xp:590,coin:112,min:1,col:'#c8a050',lv:33,where:'graveyard',at:['graveyard'],one:true,brings:['crow',1,2],
    about:"It was put up to keep the crows off. They've come to an arrangement.",skills:[
    {name:"Straw Fist",kind:'hit',pow:1,w:3,fx:'bash'},
    {name:"Flaps Its Arms",kind:'all',pow:0.3,w:2,st:'scared',p:0.35,fx:'boo'},
    {name:"Pitchfork",kind:'hit',pow:1.35,w:1.6,st:'blind',p:0.3,fx:'peck'}]},
  gnome:{name:"Zombie Lawn Gnome",hp:570,atk:158,def:19,agi:9,xp:580,coin:118,min:1,col:'#b8443a',lv:34,where:'graveyard',at:['graveyard','catstair','gallery','heartsdoor'],pack:[0,1],
    again:0.5,againPop:"Clink!",againSay:"It was only knocked over!",about:"It fishes in a pond that isn't there anymore, for fish that aren't either. Knock it down twice.",skills:[
    {name:"Kneecaps",kind:'hit',pow:1,w:3,fx:'bash'},
    {name:"Pointy Hat",kind:'hit',pow:1.25,w:2,st:'weak',p:0.4,fx:'zoom'},
    {name:"Garden Ornament",kind:'guard',w:1.2,fx:'shell',say:"It holds very still. It's just a gnome."}]},
  mole:{name:"Gravedigger Mole",hp:980,atk:178,def:16,agi:14,xp:630,coin:124,min:1,col:'#4a4240',lv:36,where:'graveyard',at:['graveyard','gallery','chapel'],dirt:true,circles:"The dirt's moving...",
    surface:{name:"Comes Up Under You",kind:'hit',pow:1.5,fx:'claw',splash:true,hid:true},about:"Digs six feet, every time. It has no idea why six.",
    think(f){ return B.roundN===1||B.roundN<(f.st.diveN||-9)+3||Math.random()<0.45?null:"Digs"; },skills:[
    {name:"Shovel Claws",kind:'hit',pow:1,w:3,fx:'claw'},
    {name:"Fills It In",kind:'all',pow:0.5,w:1.6,st:'blind',p:0.3,fx:'trash'},
    {name:"Digs",kind:'dive',w:0,fx:'fade',say:"It's gone down a hole!"}]},
  pumpkin:{name:"Rotten Prize Pumpkin",hp:8200,acts:2,atk:232,def:20,agi:12,xp:26500,coin:520,min:1,col:'#d87a2a',lv:38,where:'graveyard',haunts:{graveyard:[318,462]},still:true,boss:true,size:1.1,few:true,
    intro:"First Prize. 1954.",noFlee:"It's rolled across the gate.",outro:"It falls in on itself, ribbon and all.",
    about:"Won everything, once. Nobody had the heart to throw it out. Somebody should have.",skills:[
    {name:"Vine Slap",kind:'hit',pow:0.9,w:3,fx:'bash',atk:'attack'},
    {name:"Candle Breath",kind:'all',pow:0.62,w:2,st:'weak',p:0.25,fx:'gloom',atk:'attack2',ms:1500},
    {name:"Seeds",kind:'multi',pow:0.42,hits:5,w:2,fx:'spines',atk:'attack2'},
    {name:"Something's Off",kind:'all',pow:0.2,w:1.4,st:'poison',p:0.4,fx:'gloom',atk:'attack2'},
    {name:"Rolls",kind:'hit',pow:1.35,w:1.6,st:'bound',p:0.3,fx:'ball',atk:'attack'}]},
  candle:{name:"Candle Wisp",hp:1080,atk:190,def:9,agi:18,xp:660,coin:120,min:1,col:'#9a5ae0',lv:38,where:'catacombs',at:['chapel','library','heartsdoor'],fly:true,songWeak:1.5,sheer:0.92,
    about:"Lit for somebody a long time ago. It burns on whatever's nearest. Tonight that's you.",skills:[
    {name:"Lick",kind:'hit',pow:0.95,w:3,mpd:0.05,fx:'curse'},
    {name:"Burns on You",kind:'all',pow:0.3,w:2.5,mpd:0.06,mpHeal:3,fx:'curse'},
    {name:"Gutters Out",kind:'all',pow:0.35,w:1.5,st:'blind',p:0.35,fx:'gloom'}]},
  bookworm:{name:"Bookworm",hp:1130,atk:204,def:13,agi:12,xp:695,coin:132,min:1,col:'#8ab04a',lv:39,where:'catacombs',at:['library'],
    about:"Has been through every book down here. Loved the middle of most of them.",skills:[
    {name:"Paper Cut",kind:'hit',pow:1,w:3,fx:'paper'},
    {name:"Shush!",kind:'all',pow:0.15,w:2.2,st:'hush',p:0.45,fx:'wail'},
    {name:"Long Story",kind:'all',pow:0.1,w:1.6,st:'sleep',p:0.25,fx:'paper'},
    {name:"Good Part",kind:'hit',pow:0.85,w:1.6,drain:0.9,fx:'bite'}]},

  /* ---------- under the Heartwood (43 to 48) ---------- */
  glowmoth:{name:"Glow Moth",hp:1250,atk:210,def:11,agi:26,xp:860,coin:138,min:1,col:'#a8e0d8',lv:44,where:'roots',at:['rootfall','knots'],fly:true,dodge:0.12,
    about:"There's never been a moon down here. It made its own.",skills:[
    {name:"Dusty Wings",kind:'hit',pow:1,w:3,fx:'bash'},
    {name:"Glow Dust",kind:'all',pow:0.25,w:2.4,st:'sleep',p:0.28,fx:'gloom'},
    {name:"At the Light",kind:'multi',pow:0.42,hits:3,w:2,fx:'dive'}]},
  molecricket:{name:"Mole Cricket",hp:1450,atk:226,def:20,agi:18,xp:880,coin:142,min:1,col:'#7a5236',lv:44,where:'roots',at:['rootfall','otherside'],dirt:true,circles:"Something's tunnelling...",
    surface:{name:"Under Your Feet",kind:'hit',pow:1.45,fx:'claw',splash:true,hid:true,back:true},about:"Half mole, half cricket, and neither side will claim it.",
    think(f){ return B.roundN<(f.st.diveN||-9)+3||B.roundN===1||Math.random()<0.5?null:"Tunnels"; },skills:[
    {name:"Spades",kind:'hit',pow:1,w:3,fx:'claw'},
    {name:"Deep Chirr",kind:'all',pow:0.45,w:1.6,st:'weak',p:0.3,fx:'buzz'},
    {name:"Tunnels",kind:'dive',w:0,fx:'fade',say:"It digs itself in!"}]},
  grub:{name:"Blight Grub",hp:1600,atk:216,def:10,agi:5,xp:885,coin:140,min:1,col:'#7a4a8a',lv:45,where:'roots',at:['rootfall','handshall','nest'],
    about:"What's wrong with the soil. It has a face, if you're quick.",skills:[
    {name:"Chomp",kind:'hit',pow:1,w:3,st:'poison',p:0.45,fx:'bite'},
    {name:"Purple Stuff",kind:'all',pow:0.4,w:2.2,st:'poison',p:0.4,mpd:0.05,fx:'gloom'},
    {name:"Swells Up",kind:'hide',heal:0.12,w:1.5,fx:'heal'}]},
  brambleknot:{name:"Bramble Knot",hp:1380,atk:222,def:22,agi:9,xp:900,coin:142,min:1,col:'#2a2430',lv:45,where:'roots',at:['knots','handshall'],prick:0.25,
    about:"No beginning and no end. Hitting it is exactly as good an idea as it looks.",skills:[
    {name:"Rolls Through",kind:'all',pow:0.6,w:2.4,fx:'spines'},
    {name:"Snags",kind:'hit',pow:0.95,w:3,st:'bound',p:0.35,fx:'spines'},
    {name:"Tightens",kind:'guard',w:1.2,fx:'shell',say:"It pulls itself in tighter."}]},
  pillbug:{name:"Giant Pill Bug",hp:1300,atk:226,def:24,agi:7,xp:890,coin:142,min:1,col:'#8a8a94',lv:45,where:'roots',at:['knots','nest'],
    about:"Just a pill bug, only the size of an armchair. It's as worried about this as you are.",
    think(f){ return f.balled===B.roundN-1?"Bowls You Over":f.hp<f.maxhp&&f.balled!==B.roundN&&Math.random()<0.5?"Rolls Up":null; },skills:[
    {name:"Trundles",kind:'hit',pow:1,w:3,fx:'bash'},
    D("Rolls Up",{w:2,do:'roll',fx:'shell'}),
    {name:"Bowls You Over",kind:'all',pow:0.82,w:0,fx:'ball'}]},
  echo:{name:"Echo",hp:1300,atk:226,def:10,agi:20,xp:915,coin:0,min:1,col:'#cfe4f0',lv:46,where:'roots',at:['knots'],sheer:0.55,noShadow:true,one:true,
    about:"Somebody said something down here once. It's still trying to remember what.",
    think(f){ const s=echoOf(); return s&&Math.random()<0.62?s:null; },skills:[
    {name:"...Hello?",kind:'hit',pow:0.9,w:3,fx:'wail'},
    {name:"Hush Now",kind:'hit',pow:0.7,w:1.4,st:'hush',p:0.6,fx:'wail'},
    {name:"Says It Back",kind:'hit',pow:1,w:0,fx:'wail'}]},
  cicada:{name:"Seventeen-Year Cicada",hp:1700,atk:230,def:21,agi:8,xp:960,coin:146,min:1,col:'#8a6a3a',lv:46,where:'roots',at:['handshall','knots'],one:true,
    about:"It's waited seventeen years for this. Try not to be what it was waiting for.",
    think(f){ if(f.shed){ const now=f.skNow; f.skNow=0; return now||Math.random()<0.38?"SCREECH":"Flies at You"; } if(f.turns>=2||f.hp<f.maxhp*0.35) return "Sheds"; return f.turns===0||Math.random()<0.6?"Waits":"Claws"; },skills:[
    {name:"Claws",kind:'hit',pow:0.95,w:3,fx:'claw'},
    D("Waits",{do:'rest',say:"It's waiting.",fx:'still'}),
    D("Sheds",{do:'shed',fx:'fade'}),
    {name:"SCREECH",kind:'all',pow:0.62,w:0,st:'hush',p:0.5,fx:'buzz',ms:1400,atk:'winged'},
    {name:"Flies at You",kind:'hit',pow:1.15,w:0,fx:'dive',atk:'winged',hid:true}]},
  tindrummer:{name:"Tin Drummer",hp:1360,atk:214,def:22,agi:19,xp:940,coin:150,min:1,col:'#b83a3a',lv:47,where:'roots',at:['knots','handshall','otherside','nest'],one:true,
    about:"Its key's still turning. Somebody down here winds it.",think(f){ return !(f.drumN>B.roundN-2)&&liveFoes().length>1?"Drum Roll":null; },skills:[
    {name:"Drumstick",kind:'hit',pow:1,w:3,fx:'bash'},
    D("Drum Roll",{w:0,do:'drum',fx:'megaphone'}),
    {name:"Paradiddle",kind:'multi',pow:0.36,hits:4,w:2.2,fx:'bash'}]},
  hornworm:{name:"Hornworm",hp:1700,atk:226,def:12,agi:6,xp:945,coin:146,min:1,col:'#7ab83a',lv:47,where:'roots',at:['rootfall','knots','nest'],
    about:"A tomato hornworm. It's eaten a great many tomatoes. Not those ones, it says.",skills:[
    {name:"Chews",kind:'hit',pow:0.95,w:3,drain:0.8,fx:'bite'},
    {name:"Little Horn",kind:'hit',pow:1.35,w:2,fx:'peck'},
    {name:"Tobacco Juice",kind:'all',pow:0.35,w:1.6,st:'weak',p:0.35,fx:'gloom'}]},
  claychild:{name:"Clay Children",hp:3100,acts:2,atk:172,def:14,agi:14,xp:1850,coin:0,min:1,col:'#a89a8a',lv:48,where:'roots',at:['handshall','nest'],one:true,proper:true,
    about:"Somebody made them so they'd have each other. They always come together.",gone:"One of them falls. The other sits down beside it, and stops.",skills:[
    {name:"Ring Around",kind:'all',pow:0.5,w:2,fx:'zoom'},
    {name:"Small Fists",kind:'multi',pow:0.42,hits:2,w:3,fx:'bash'},
    {name:"Pulls Your Sleeve",kind:'hit',pow:0.7,w:2,st:'bound',p:0.35,fx:'pinch'}]},
});
Object.assign(PEST_DROPS,{mourner:['wellclay','mourningveil'],claychild:['wellclay','clayhand'],crayfish:['paleclaw','cavepearl'],mudpuppy:['gillfrill','wishpenny'],jackbox:['windupkey','sparegrin'],tindrummer:['windupkey','drumstick'],
  bilgerat:['button','pieceofeight'],deadgull:['gullfeather','flipflop'],deckhand:['rustycutlass','bosunwhistle'],barnacle:['barnaclebit','barnacleshell'],weevils:['hardtack','lesserweevil'],cannon:['cannonball','loosescrew'],
  scarecrow:['strawfist','buttoneye'],gnome:['gnomehat','tinyrod'],mole:['diggingclaw','goldtooth'],pumpkin:['strawfist','firstprize'],candle:['violetwax','everwick'],bookworm:['chewedpage','oldspectacles'],
  roothand:['paleroot','ironwoodknot'],bramblehound:['blackthorn','blackthornfang'],glowmoth:['glowdust','mothcloak'],molecricket:['diggingclaw','goldenroot'],grub:['blightgoo','somepurple'],brambleknot:['blackthorn','thornclaws'],
  pillbug:['pillplate','marble'],echo:['jarhum','lastword'],cicada:['emptyshell','sevcandles'],hornworm:['littlehorn','halftomato']});
const F=(name,value,col,flavor)=>({name,value,kind:'drop',col,flavor});
Object.assign(GOODS,{
  wellclay:F("Well Clay",40,'#8a8680',"Cold, and it holds whatever shape you were thinking of."), clayhand:F("Little Clay Hand",620,'#a89a8a',"Still holding on to something."),
  paleclaw:F("Pale Claw",40,'#efe4dc',"You could read through it, if you had anything that short."), cavepearl:F("Cave Pearl",420,'#e8e4da',"A drip and a grain of sand, and nobody in any hurry."),
  gillfrill:F("Gill Frill",38,'#d8707a',"Feathery, and pink as a valentine."), wishpenny:F("Wishing Penny",440,'#b87a3c',"1931. Whatever it was, you hope they got it."),
  windupkey:F("Wind-Up Key",62,'#c8a040',"It's still turning, just a little."), sparegrin:F("Spare Grin",460,'#d84a3a',"In case the first one falls off."), drumstick:F("Drumstick",780,'#c89a5a',"The musical kind."),
  pieceofeight:F("Piece of Eight",560,'#c8ccd0',"One of eight. The rat wouldn't say where the other seven are."), flipflop:F("One Flip-Flop",480,'#3ab8c8',"It was somebody's favorite, and it washed up here first."),
  barnaclebit:F("Barnacle",44,'#b8b0a0',"Somebody's home. It's all right, they've moved."), hardtack:F("Hardtack Biscuit",30,'#c8a468',"Knock on it twice. If it knocks back, put it down."),
  lesserweevil:F("The Lesser Weevil",470,'#7a5a34',"There were two of them. You're always supposed to pick this one."), cannonball:F("Cannonball",66,'#3a3a40',"Heavier than it looks, and it looks heavy."),
  loosescrew:F("Loose Screw",520,'#a8a8b0',"So that's what it was."), strawfist:F("Fistful of Straw",44,'#d8b04a',"It let go of it finger by finger."), buttoneye:F("Button Eye",540,'#2a2a30',"It follows you around the room. So does the other one, wherever that is."),
  gnomehat:F("Little Red Hat",52,'#c83a34',"Ceramic. Chipped. Fits a thumb."), tinyrod:F("Tiny Fishing Rod",560,'#a87a44',"The line's six inches long. The hook's real."),
  diggingclaw:F("Digging Claw",58,'#d8ccb8',"Shaped like a shovel. It wore a shovel out first."), goldtooth:F("Gold Tooth",680,'#ffd24a',"Not the mole's. Best not to think about it."), goldenroot:F("Golden Root",820,'#ffcf5a',"It isn't gold. It's just very well."),
  firstprize:F("First Prize",1000,'#4a7ad0',"The ribbon's as blue as the day it won it."), everwick:F("Everlasting Wick",700,'#e8dcc0',"You've blown it out four times now."),
  chewedpage:F("Chewed Page",56,'#e8dcb8',"\"...and it was never spoken of ag\""), glowdust:F("Glow Dust",70,'#a8f0e0',"Enough to read by. It makes you sleepy to."),
  paleroot:F("Pale Root",64,'#e0d8b8',"It's never seen the sun. It leans toward you a little."), blackthorn:F("Black Thorn",64,'#2a2430',"Long as a finger, and it knows where yours are."),
  blightgoo:F("Blight",60,'#7a3a9a',"Purple. It's in a jar. Keep it in the jar."), somepurple:F("Something Purple",740,'#b06ae0',"It was in there when you looked. It's a different something now."),
  pillplate:F("Pill Bug Plate",68,'#8a8a94',"Curls up if you tickle it."), marble:F("Glass Marble",760,'#6ac0e0',"It must have thought this was the best pill bug it ever met."),
  jarhum:F("Jar of Humming",72,'#cfe4f0',"There's nothing in it. Hold it up to your ear."), lastword:F("The Last Word",860,'#f0f4ff',"You have it now. Use it wisely."),
  emptyshell:F("Empty Shell",68,'#b8864a',"Every whisker's there but the bug."), sevcandles:F("Seventeen Candles",820,'#f0a0b0',"One for each year. Nobody down there remembered."),
  littlehorn:F("Little Horn",66,'#d84a4a',"It never hurt anybody. It wanted you to know that."), halftomato:F("Half a Tomato",700,'#e0402a',"It says it found it like that."),
});
/* the finds of theirs that are worn (61-gear50.js) are kept as gear the first time, as ever */
}
/* the four that were in the game already. The bats and the cricket come up a good deal smaller in the well, the bats bigger in the catacombs; the root hand
   and the hound have the Onighee's numbers in its fight, and their own when they're met about the roots */
Object.assign(PESTS.bats,{atK:{catstair:[1.75,1.45,1.3],gallery:[1.75,1.45,1.3],heartsdoor:[1.75,1.45,1.3]},at:['wellbottom','crawl','catstair','gallery','heartsdoor'],atLv:{wellbottom:19,crawl:19,catstair:36,gallery:36,heartsdoor:36},lvs:[19,44]});
Object.assign(PESTS.cavecricket,{at:['crawl','playroom'],atLv:{crawl:18,playroom:19},lvs:[18,37]});
PESTS.willo.at=['graveyard']; PESTS.willo.atK={graveyard:[2.2,1.4,1.3]}; PESTS.crow.atK={graveyard:[1.7,1.25,1.2]}; PESTS.willo.atLv={graveyard:35}; PESTS.crow.atLv={graveyard:33}; PESTS.willo.lvs=[17,43];
{ const own={roothand:{hp:1450,atk:212,xp:850,coin:0,lv:43,noChamp:false},bramblehound:{hp:1330,atk:214,xp:900,coin:134,lv:46,noChamp:false}};
  for(const k in own){ const P=PESTS[k]; for(const q in own[k]){ const his=P[q], mine=own[k][q]; Object.defineProperty(P,q,{enumerable:true,configurable:true,get:()=>typeof B!=='undefined'&&B&&B.oni?his:mine}); } }
  PESTS.roothand.at=['rootfall','handshall']; PESTS.bramblehound.at=['rootfall','knots','handshall'];
  PESTS.bramblehound.pack=[0,1]; }
/* Bingbong now and then down here too (not in the rooms that are somebody's) */
for(const k of ['wellbottom','crawl','shipdeck','gundeck','galley','hold','quarterdeck','catstair','gallery','library','rootfall','knots','handshall']) BINGBONG_P[k]=1/60;
BINGBONG_P.nest=0.18; JRJR_AT.nest=1/5;      /* (the Nest: as good a place for them as behind the falls, the user, Dec 26) */

/* ---------- levels that aren't the same everywhere ---------- */
const lvAt=sp=>{ const P=PESTS[sp], a=P.atLv&&P.atLv[G.area]; return a==null?P.lv:a; };
pestLevel=(was=>function(sp){ const P=PESTS[sp], a=P.atLv&&P.atLv[G.area]; if(a==null) return was(sp); return Math.max(a,Math.min(Math.round(partyLevel())-ri(0,2),a+PEST_LV_REACH)); })(pestLevel);
pestStats=(was=>function(sp,lv){ const P=PESTS[sp], b0=P.lv; if(!P.atLv||!(lv<b0)) return was(sp,lv);
  const S=was(sp,b0), up=l=>clamp(l-PEST_LATE,0,PEST_LATE_CAP), hK=(lv+2)/(b0+2), aK=PEST_ATK_CURVE(lv)/PEST_ATK_CURVE(b0);
  return {hp:Math.round(S.hp*hK*(1+PEST_LATE_HP*Math.max(0,up(lv)-2))/(1+PEST_LATE_HP*Math.max(0,up(b0)-2))),atk:S.atk*aK*(1+PEST_LATE_ATK*up(lv))/(1+PEST_LATE_ATK*up(b0)),
    def:S.def*Math.max(0.6,1-0.03*(b0-lv)),agi:Math.max(1,S.agi-(b0-lv)*0.5),xp:Math.round(S.xp*aK),coin:Math.round(S.coin*hK)}; })(pestStats);
pestsLevel=(was=>function(){ const pool=pestPool(); if(!pool.length||!pool.some(k=>PESTS[k].atLv&&PESTS[k].atLv[G.area]!=null)) return was(); const pl=Math.round(partyLevel())-1;
  return Math.round(pool.reduce((s,k)=>{ const b=lvAt(k); return s+Math.max(b,Math.min(pl,b+PEST_LV_REACH)); },0)/pool.length); })(pestsLevel);

pestStats=(was=>function(sp,lv){ const S=was(sp,lv), k=PESTS[sp].atK&&PESTS[sp].atK[G.area]; if(k){ S.hp=Math.round(S.hp*k[0]); S.atk*=k[1]; S.xp=Math.round(S.xp*k[2]); } return S; })(pestStats);

/* ================================================================
   IN A FIGHT
   ================================================================ */
/* who comes along: no one's company if it's `alone`, and those it brings */
let FIGHT_ON=false;
areaPool=(was=>function(y){ const L=was(y); return FIGHT_ON?L.filter(k=>!PESTS[k].alone):L; })(areaPool);
startBattle=(was=>function(pest,kinds,quiet){ const sp=pest.species, P=PESTS[sp];
  if(!kinds&&!(pest.enc&&pest.enc[0])){ if(P.alone) kinds=[sp]; else if(P.brings){ const [w,a,z]=P.brings; kinds=[sp].concat(Array(Math.min(ri(a,z),Math.max(1,G.party.length-1))).fill(w)); } }
  FIGHT_ON=true; let r; try{ r=was(pest,kinds,quiet); } finally{ FIGHT_ON=false; }
  if(!B) return r;
  B.n0=0; B.how={};
  /* the Jack-in-the-Box goes off as the fight begins; and if the Mourner's wail had hold of her, it still has */
  const jack=B.foes.find(f=>f.sp==='jackbox'); if(jack&&!quiet){ const me=B; bLater(()=>{ if(B!==me||B.over) return; focus(jack); jack.flash=300; pop("Pop!",EX,EY-46,'#ffe08a',26); sfxAt('jack_pop'); B.party.forEach(id=>{ if(standing(id)&&Math.random()<0.4) addStatus(id,'scared'); }); },700); }
  if(sp==='mourner'&&pest.caught){ pest.caught=0; B.party.forEach(id=>{ if(Math.random()<0.6) freeze(id); }); }
  return r; })(startBattle);
/* Frozen: Bound, but by fright */
function freeze(id){ if(immuneTo(id,'bound')){ const p=slotOf(id); pop("immune",p.x,headOf(id),'#e8eef8',16); return false; } (B.frozen||(B.frozen={}))[id]=1; (B.st[id]||(B.st[id]={})).bound=1;
  const s=slotOf(id); pop("Frozen!",s.x,headOf(id)-14,'#cfe0ee',20); burst(s.x,s.y-34*s.s,'#cfe0ee',9,0.07); return true; }
memberTicks=(was=>function(id){ const cold=B.frozen&&B.frozen[id]&&B.st[id]&&B.st[id].bound>0, held=B.foes.some(f=>f.hp>0&&f.holds===id); if(B.frozen) B.frozen[id]=0; const w=was(id);
  return w&&/held fast/.test(w)?cold?PARTY_INFO[id].name+" can't look away, or move.":held?PARTY_INFO[id].name+" is held tight. It's cold.":w:w; })(memberTicks);

/* what a move of the party's is, for those who mind: by hand (phys), a bite */
const BITERS=['ivy','tex','dizzy'], BITE_SKILLS=['snack','deathroll'], howNow=()=>B.turn==='enemy'?{phys:true}:B.how||{};
runMove=(was=>function(id,P,f,x,L){
  const sk=P.kind==='skill'?x:null, copy=x&&x.mock;
  B.how={by:id,phys:P.kind==='attack'||P.kind==='karate'||!!sk&&!copy&&physical(sk),bites:P.kind==='attack'&&BITERS.includes(id)||!!sk&&BITE_SKILLS.includes(sk.id),pricked:0};
  if(P.kind!=='item'&&P.kind!=='meditate'&&P.kind!=='focus'&&!copy) B.lastMove={id,kind:P.kind,x,phys:B.how.phys};
  /* a lullaby, or anything else that puts pests to sleep: the Mourner always does */
  if(x&&(x.id==='hypno'||x.id==='moonflower')&&L&&L.some(t=>t.sp==='mourner')) B.inspire=B.inspire||'mourner';
  if(x&&x.id==='lull') B.lulled=liveFoes().filter(t=>t.sp==='mourner');
  return was(id,P,f,x,L); })(runMove);
afterAction=(was=>function(){ if(B&&!B.over&&!(B.pending>0)){ if(B.lulled){ const L=B.lulled; B.lulled=null; L.forEach(f=>{ if(f.hp>0){ focus(f); f.st.sleep=2+ri(0,1); troubleFx(f,'sleep'); lets(f); B.log=big("It knows this one. It sleeps."); } }); } B.how={}; } return was(); })(afterAction);
/* the Mourner lets go */
function lets(f){ const id=f.holds; if(!id) return; f.holds=null; if(B.st[id]) B.st[id].bound=0; const s=slotOf(id); pop("free!",s.x,headOf(id)-10,'#dff0d8',17); }

hitFoe=(was=>function(f,dmg,label){
  const P=PESTS[f.sp], S=f.st, h=howNow(); if(S.away) return was(f,dmg,label);
  if(h.phys&&(S.thin||S.rolled)){ focus(f); f.flash=60; if(S.thin){ pop("whiff",EX,EY-10,'#cfe0ee',20); hitSound('miss',0.7); B.log="It goes right through!"; } else { pop("clonk",EX,EY-10,'#e8eef8',20); hitSound('blocked',0.8); B.log="It bounces off. A song might not."; }
    if(B.hitSnd) B.hitSnd=false; return 0; }
  let k=1; if(P.tough&&!h.bites) k*=P.tough;
  if(k!==1){ const d=Math.max(1,Math.round(dmg*k)); label=String(label||"").replace(String(dmg),String(d)); dmg=d; }
  const got=was(f,dmg,label);
  if(P.tough&&got>0){ if(h.bites){ focus(f); pop("Crunch!",EX,EY-40,'#ffe08a',19); } else hitSound('blocked',0.5); }
  if(f.holds&&(got>f.maxhp*0.07||S.sleep>0)) lets(f);
  if(f.sp==='claychild'&&f.hp>0&&got>0&&!S.cross){ S.cross=1; focus(f); pop("Let go!",EX,EY-44,'#ffb0a0',19); }
  if(P.prick&&h.phys&&h.by&&got>0&&B.turn!=='enemy'&&standing(h.by)){ const M=member(h.by), most=Math.round(M.maxhp*0.12)-(h.pricked||0), n=Math.min(M.hp-1,most,Math.max(1,Math.round(got*P.prick)));
    if(n>0){ M.hp-=n; h.pricked=(h.pricked||0)+n; const s=slotOf(h.by); pop("-"+n,s.x,headOf(h.by),'#c8a0e0'); hitSound('sting',0.4); } }
  return got; })(hitFoe);

/* its turn comes round: what lasted only till now is over */
foeTurn=(was=>function(f,force){ if(B&&!B.over&&f&&f.st){ const S=f.st; if(!force) S.thin=S.rolled=0; f.turns=f.turns||0; B.goBack=!!S.under&&S.under<B.roundN&&!!(PESTS[f.sp].surface||{}).back; } return was(f,force); })(foeTurn);
pickFoeSkill=(was=>function(f){ const P=PESTS[f.sp]; if(P.think&&!(f.st.hush>0)){ const r=P.think(f), s=typeof r==='string'?P.skills.find(k=>k.name===r):r; if(s) return s; } return was(f); })(pickFoeSkill);
/* the Mole Cricket goes for whoever stands furthest back */
pickFoeTarget=(was=>function(live){ if(B.goBack&&live.length>1){ B.goBack=false; return live.slice().sort((a,z)=>slotOf(a).x-slotOf(z).x)[0]; } return was(live); })(pickFoeTarget);

/* what `do` does: DO[name](f, move, targets), and it says what's happened */
const lootable=how=>{ const L=[]; for(const k in G.goods){ const g=GOODS[k]; if(!g||!(G.goods[k]>0)||g.kind==='key'||g.kind==='wardrobe'||EQUIP[k]) continue; const eat=!!(g.use||g.eat||g.cooked); if((g.value||0)<=(how==='food'?220:120)&&(how!=='food'||eat)) L.push('g_'+k); }
  if(how==='food') for(const k in G.crops) if(G.crops[k]>0) L.push('c_'+k); return L; };
const DO={
  wind(){ if(!(sfxAt('jack_wind')>0)) jackTune(); },
  rest(f,sk){ B.log=sk.say||""; const r=foeBox(f); if(FX2) for(let i=0;i<6;i++) glow({x:r.x+r.w/2+rnd(-r.w/4,r.w/4),y:r.y+r.h*0.35,vy:-rnd(0.02,0.05),vx:rnd(-0.01,0.01),size:rnd(3,5),life:rnd(700,1100),col:'#8a8a90'}); },
  thin(f){ f.st.thin=1; f.st.thinN=B.roundN; focus(f); burst(EX,EY,'#cfe8e4',10,0.05); B.log=big("You can see right through it."); },
  roll(f){ f.st.rolled=1; f.balled=B.roundN; f.look=()=>({kind:f.st.rolled?'attack':'stance',...(f.st.rolled?{f:14}:{t:G.t+f.slot*700})}); focus(f); hitSound('shell_up',0.7); B.log=big("It rolls up tight."); },
  off(f){ f.fled=true; f.hp=0; sfx('whoosh',0.7); B.log=big(f.loot?"It's off with your "+lootName(f.loot)+"!":theFoe(f)+" scurries off."); f.loot=null; },
  /* the cannon doesn't mind who: one of the party (Fire!), or whoever's beside it */
  shot(f){ f.shot=B.roundN; boom(f); },
  wild(f,sk){ f.shot=B.roundN; boom(f); const O=liveFoes().filter(g=>g!==f&&!g.st.away); if(!O.length){ B.log="It hits the wall."; return; } const t=O[ri(0,O.length-1)]; focus(t); hitFoe(t,soften(f.atk*1.75*rnd(0.8,1.2),foeDef(t)),""); B.log=big("It hit "+theFoe(t).replace(/^The /,'the ')+"!"); },
  call(f){ const n=B.foes.filter(g=>g.hp>0).length; f.called=true; if(n>=4){ B.log="Nobody's left to come."; return; } const g=callFoe('deckhand',f); B.log=big(g?"Another one comes up through the boards!":"Nobody comes."); },
  drum(f){ f.drumN=B.roundN; B.foes.forEach(g=>{ if(g!==f&&g.hp>0){ g.beat=B.roundN+2; focus(g); burst(EX,EY,'#ffb060',7,0.09); } }); focus(f); if(!(sfxAt('drum_roll')>0)) drumRoll(); B.log=big("The others fall in step!"); },
  shed(f){ f.shed=true; f.name=f.name.replace("Seventeen-Year ",""); const h=Math.round(f.maxhp*0.4); f.hp=Math.min(f.maxhp,f.hp+h); Object.keys(f.st).forEach(k=>{ if(STATUS[k]) f.st[k]=0; }); f.st.venom=null; f.agi+=16; f.look=()=>({kind:'winged',t:G.t}); focus(f); f.flash=420; pop("+"+h,EX,EY-10,'#8fe07a'); burst(EX,EY,'#c8f0a0',16,0.14); f.skNow=1; B.log=big("Its back splits, and out come the wings!"); },
  hold(f,sk,T){ const id=T[0]; if(id&&standing(id)&&has(id,'bound')) f.holds=id; else f.holds=null; },
};
const lootName=k=>k.startsWith('c_')?(SPECIES[k.slice(2)]||{}).name||"dinner":GOODS[k.slice(2)].name;
function boom(f){ const r=foeBox(f); hitSound('heavy_hit',0.5); sfxAt('cannon_fire'); quake(7,420); if(FX2) for(let i=0;i<14;i++) glow({x:r.x+rnd(-4,8),y:r.y+r.h*0.45+rnd(-5,5),vx:-rnd(0.03,0.16),vy:rnd(-0.05,0.02),size:rnd(4,9),life:rnd(500,1000),col:i%3?'#a8a29a':'#ffb050'}); f.shake=300; }
/* a cheap thing out of the bag */
function snag(f,how){ if(f.loot) return; const L=lootable(how); if(!L.length) return; const k=L[ri(0,L.length-1)], [bag,key]=k.startsWith('c_')?[G.crops,k.slice(2)]:[G.goods,k.slice(2)]; bag[key]--; if(bag===G.goods&&bag[key]<=0) delete bag[key];
  f.loot=k; f.lootAt=f.turns; focus(f); pop(lootName(k)+"!",EX,EY-40,'#ffe08a',18); sfxAt('pest_snag'); B.log=big("It's got your "+lootName(k)+"!"); }
winRewards=(was=>function(){ B.foes.forEach(f=>{ if(!f.loot||f.fled) return; const k=f.loot; f.loot=null; if(k.startsWith('c_')) G.crops[k.slice(2)]=(G.crops[k.slice(2)]||0)+1; else { G.goods[k.slice(2)]=(G.goods[k.slice(2)]||0)+1; B.stolen.push(k.slice(2)); } });
  B.foes.forEach(f=>{ if(HAUNT[f.sp]) (G.story.haunt||(G.story.haunt={}))[f.sp+' '+G.area]=G.day; });
  return was(); })(winRewards);

/* one more comes: sp, called by f. Everyone else stays where they are (B.n0: how many the fight began with), and it takes the emptiest spot */
function callFoe(sp,by){ if(B.foes.length>=7) return null; if(!B.n0) B.n0=B.foes.length;
  const lv=by?by.lv:pestLevel(sp), S=pestStats(sp,lv), D=diff(), up=B.foes.filter(g=>g.hp>0).map(foeSpot), F=foeForm(5);
  let at=0, far=-1; F.forEach(([x,y],i)=>{ const d=Math.min(...up.map(p=>Math.hypot(p.x-x,(p.y-fieldY(y))*1.6)),999); if(d>far){ far=d; at=i; } });
  S.hp=Math.round(S.hp*D.hp*0.8); S.atk*=D.atk; S.xp=Math.round(S.xp*0.5); S.coin=Math.round(S.coin*0.5);
  const f={sp,lv,...S,maxhp:S.hp,name:PESTS[sp].name,boss:false,champ:false,slot:B.foes.length,at,called:true,turns:0,st:{},fade:0.99,flash:0,shake:0};
  const same=B.foes.filter(g=>g.sp===sp); if(same.length===1&&!/ [A-G]$/.test(same[0].name)) same[0].name+=" A"; if(same.length) f.name+=" "+"ABCDEFG"[same.length];
  B.foes.push(f); foeLines(); for(let i=1;i<=12;i++) bLater(()=>{ if(f.hp>0) f.fade=Math.max(0,0.99-i/12); },i*45); return f; }
foeSpot=(was=>function(f){ if(!B.n0||B.oni||B.doll) return was(f); const [x,y]=f.at!=null?foeForm(5)[f.at]:foeForm(B.n0)[f.slot]; return {x,y:fieldY(y),s:foeSize(f.sp,y),lift:PESTS[f.sp].fly?FLY_LIFT:0}; })(foeSpot);
/* the Drummer's: the others go sooner */
newRound=(was=>function(){ const L=B.foes.filter(f=>f.beat>B.roundN&&B.foes.some(g=>g.sp==='tindrummer'&&g.hp>0)); L.forEach(f=>f.agi+=18); try{ was(); } finally{ L.forEach(f=>f.agi-=18); } })(newRound);

/* the Echo says the party's last move back: {a move of its own}, or null when nobody's done anything yet */
function echoOf(){ const M=B.lastMove; if(!M) return null; const x=M.x||{}, name=M.kind==='attack'?PARTY_INFO[M.id].attack||"Quick Kick":M.kind==='tweet'?"Tweet":x.name||"Quick Kick", said="\""+name+"\"";
  const heals=x.heal||x.mend||x.mendAll||M.kind==='tweet'||x.regen||x.revive||x.reviveAll, all=x.all||x.pecks||x.hits;
  const sk=heals&&!(x.pow>0)?{name:said,kind:'heal',heal:0.16}:all?{name:said,kind:'all',pow:clamp(0.45+(x.pow||1)*0.08,0.45,0.75)}:x.pow>0||M.phys?{name:said,kind:'hit',pow:clamp(0.8+(x.pow||1)*0.15,0.9,1.5)}:null;
  if(!sk) return null; if(x.sleep||x.sleepEach){ sk.st='sleep'; sk.p=0.35; } else if(x.bind){ sk.st='bound'; sk.p=0.35; } else if(x.poison||x.spit||M.id==='ivy'){ sk.st='poison'; sk.p=0.4; } else if(x.weak||x.weakAll){ sk.st='weak'; sk.p=0.4; }
  const src=fxKeys(name).find(k=>FX_USE[k]&&FX_USE[k].sheet), own=soundKey('echo '+said); if(!FX_USE[own]) FX_USE[own]={...(src?{...FX_USE[src],gain:(FX_USE[src].gain||1)*0.7}:{sheet:'sonicboom'}),time:undefined,sfx:{list:[{key:'ghost_sound_whisper',vol:0.7}]}};
  return {...sk,w:0,fx:'wail',echo:true}; }

foeHits=(was=>function(f,sk,targets,charged,cover,sheet){
  if(!B||B.over) return;
  if(sk.kind==='do'){ focus(f); if(DO[sk.do]) DO[sk.do](f,sk,targets); return; }
  const S=f.st, atk=f.atk, before={}; B.party.forEach(id=>before[id]=member(id).hp);
  if(f.beat>=B.roundN&&B.foes.some(g=>g.sp==='tindrummer'&&g.hp>0)) f.atk*=1.25;
  if(S.cross){ f.atk*=1.3; }
  /* (Bound by fright: not vines round them) */
  let add=null; if(sk.frozen){ add=addStatus; addStatus=(id,s)=>s==='bound'?freeze(id):add(id,s); }
  try{ was(f,sk,targets,charged,cover,sheet); } finally{ if(add) addStatus=add; if(sk.kind==='multi'&&targets.length>1) bLater(()=>{ f.atk=atk; },targets.length*FLURRY_GAP+40); else f.atk=atk; }
  if(!B||B.over) return;
  if(S.cross) S.cross=0;
  const hurt=[...new Set(targets)].filter(id=>member(id).hp<before[id]);
  if(sk.mpd){ let n=0; hurt.forEach(id=>{ const M=member(id), d=Math.min(M.mp,Math.max(1,Math.round(memberMaxMp(id)*sk.mpd))); if(d<=0) return; M.mp-=d; n+=d; const s=slotOf(id); pop("-"+d+" MP",s.x,headOf(id)-22,'#8ac0ff',18); });
    if(n&&sk.mpHeal&&f.hp>0){ const h=Math.min(f.maxhp-f.hp,n*sk.mpHeal); if(h>0){ f.hp+=h; focus(f); pop("+"+h,EX,EY-10,'#8fe07a'); } } }
  if(sk.snag&&hurt.length&&f.hp>0) snag(f,sk.snag);
  if(sk.do&&DO[sk.do]) DO[sk.do](f,sk,targets);
})(foeHits);

/* its last words */
defeatFx=(was=>function(f,as){ const P=f&&f.sp&&PESTS[f.sp]; if(P&&P.gone&&!as&&B&&!f.fled&&!f.saidBye){ f.saidBye=true; const t=typeof P.gone==='function'?P.gone(f):P.gone; if(t) B.log=big(t); } return was(f,as); })(defeatFx);

/* down a hole: dirt thrown up, and a mound that goes about (drawBattleScene draws it for one that's under: dirtMound) */
diveSplash=(was=>function(f,k){ if(!PESTS[f.sp].dirt) return was(f,k); const p=foeSpot(f), n=Math.round(18*k); sfxAt('pest_dig',Math.min(1,0.5+k*0.4)); if(k>0.8) quake(3,220);
  for(let i=0;i<n;i++) glow({x:p.x+rnd(-24,24)*p.s,y:p.y-rnd(0,6),vx:rnd(-0.09,0.09)*k,vy:-rnd(0.08,0.2)*k,g:0.0005,size:rnd(2,4.5),life:rnd(420,760),col:i%3?'#7a5a3c':'#4a3626',dirt:true}); })(diveSplash);
const DIRT=['#3a2a1e','#5a4230','#7a5c42'];
function dirtMound(f){ const p=foeSpot(f), s=p.s, x=p.x+Math.sin(G.t/520+f.slot)*26*s, y=p.y, j=Math.sin(G.t/70)*0.8;
  b.save(); b.fillStyle='rgba(20,14,10,.4)'; b.beginPath(); b.ellipse(x,y+1,34*s,8*s,0,0,7); b.fill();
  [[0,-3,26,13],[-15,0,13,8],[16,0,12,7],[3,-8,15,9]].forEach(([dx,dy,w,h],i)=>{ b.fillStyle=DIRT[i%2]; b.beginPath(); b.ellipse(x+dx*s,y+dy*s+(i%2?j:-j),w*s,h*s,0,0,7); b.fill(); b.fillStyle=DIRT[2]; b.beginPath(); b.ellipse(x+(dx-3)*s,y+(dy-h*0.45)*s+(i%2?j:-j),w*0.45*s,h*0.28*s,0,0,7); b.fill(); });
  b.restore(); }

/* ================================================================
   THE MOURNER, ON THE MAP
   ================================================================
   It stands where it stands (haunts), and is slow to turn: from behind it she can go by. Before it and near, it wails: she can't move for a moment, and
   it comes. It gives up after a few steps, and goes back to standing. Once it's been sat with (beaten), it isn't there again till tomorrow. */
const MN={see:128,turn:1100,wail:900,hold:1900,walk:3400,rest:5200,pace:0.034};
let MOURN_HELD=0;
function mournTick(p,dt,near,calm){ const P=G.player, t=G.t; p.moving=false;
  if(p.face===undefined) p.face=false; if(!p.home) p.home=[p.x,p.y];
  if(p.go>0){ p.go-=dt; const dx=P.x-p.x, dy=P.y+6-p.y, d=Math.hypot(dx,dy)||1, q=MN.pace*dt; if(p.go<MN.walk&&d>14){ const nx=p.x+dx/d*q, ny=p.y+dy/d*q; if(!placeSolid(nx,ny+9)){ p.x=nx; p.y=ny; p.moving=true; } if(Math.abs(dx)>3) p.face=dx>0; }
    if(p.go<=0){ p.rest=t+MN.rest; MOURN_HELD=0; } return; }
  const side=P.x>p.x; if(side!==p.face){ p.turnT=(p.turnT||0)+(near<200?dt:0); if(p.turnT>MN.turn){ p.face=side; p.turnT=0; } } else p.turnT=0;
  if(near<MN.see&&!calm&&!(p.rest>t)&&side===p.face&&Math.abs(P.x-p.x)>6&&G.scene==='world'&&!G.changing){ p.go=MN.walk+MN.wail; MOURN_HELD=t+MN.wail*0.4+MN.hold; p.caughtTill=MOURN_HELD; sfxAt('mourn_wail'); p.wailT=t; } }
shyTick=(was=>function(p,dt,near,calm){ if(p.species==='mourner'){ mournTick(p,dt,near,calm); return; } return was(p,dt,near,calm); })(shyTick);
/* those with a spot of their own (haunts), put there and taken away: HAUNT says how many days one's gone once it's beaten, and when it's there at all.
   The pumpkin squats among the stones while the lantern's lit, from the party's Lv.35 (PUMPKIN_READY; it can't be run from) */
const PUMPKIN_READY=35, HAUNT={mourner:{days:1},pumpkin:{days:10,when:()=>typeof catLit==='function'&&catLit()&&partyLevel()>=PUMPKIN_READY}};
const hauntBeaten=(sp,a)=>{ const M=G.story.haunt; return M&&M[sp+' '+a]!==undefined?G.day-M[sp+' '+a]:1e9; };
function hauntTick(){ const L=roamList(); if(!L||!PLACE_COL[G.area]) return; for(const sp in HAUNT){ const H=PESTS[sp].haunts[G.area], W=HAUNT[sp]; if(!H) continue; const i=L.findIndex(p=>p.species===sp);
    if(hauntBeaten(sp,G.area)<W.days||W.when&&!W.when()){ if(i>=0) L.splice(i,1); continue; } if(i>=0||Math.hypot(G.player.x-H[0],G.player.y-H[1])<70) continue;
    enemySheet(sp); L.push({species:sp,lv:pestLevel(sp),x:H[0],y:H[1],hp:3,champ:false,ph:0,face:G.player.x>H[0]}); } }
updateMountainPests=(was=>function(dt){ const m=roamList().find(p=>p.species==='mourner'); const r=was(dt); if(r&&m&&m.caughtTill>G.t) m.caught=1; if(r) MOURN_HELD=0; return r; })(updateMountainPests);
/* (held: whatever she did this frame is undone; her place is hers again when it's over) */
updatePlace=(was=>function(dt){ const P=G.player, here=!G.indoors&&Object.keys(HAUNT).some(k=>PESTS[k].haunts[G.area]); if(!here){ MOURN_HELD=0; return was(dt); }
  hauntTick(); const held=MOURN_HELD>G.t&&G.scene==='world', x=P.x, y=P.y, d=P.dir, w=P.walkT, a=G.area; was(dt);
  if(held) OP.shake=600; else if(OP.shake===600) OP.shake=0;               /* (she's trembling: kaitShake) */
  if(held&&G.scene==='world'&&G.area===a){ P.x=x; P.y=y; P.dir=d; P.moving=false; if(w!==undefined) P.walkT=w; }
  if(!ROAM_MAX[G.area]&&G.scene==='world'&&G.area===a&&roamList().some(p=>p.species==='mourner')) updateMountainPests(dt); })(updatePlace);

/* ================================================================
   LOOKS AND SOUNDS
   ================================================================
   (first picks from the effects library and the recordings there are; the effect tester's own settings, fxuse.js, win) */
{ const L={ /* 'species move': [sheet, {settings}, [[sound, vol, delay, each]...]] */
  'crayfish claw':['claw1',{},[['pinch',0.9]]], 'crayfish finds you':['claw4',{size:0.9},[['pinch',1],['snap',0.6,90]]],
  'mudpuppy nip':['',{},[['bite',0.8]]], 'mudpuppy slime':['toonwater',{size:0.8},[['bubbles_short',0.9]]], 'mudpuppy gill flutter':['recover1_a',{},[['bubbles_long',0.6]]],
  'jackbox glove':['toonhit',{},[['punch_strong',0.8]]], 'jackbox boing!':['stairbroken',{size:0.9},[['punch_strong',0.9]]], 'jackbox winds itself up':['',{},[]],
  'mourner reaches':['dark1',{size:0.9},[['ghost_sound_exhale',0.8]]], 'mourner wail':['sonicboom',{at:'group',size:0.9,gain:0.8},[['ghost_sound_scream',0.7]]], 'mourner holds on':['dark_meteor',{},[['ghost_sound_breathe',1]]], "mourner doesn't let go":['dark_meteor',{},[['ghost_sound_breathe',0.9]]],
  'bilgerat gnaw':['',{},[['chew',0.8]]], 'bilgerat light fingers':['steal1_a',{},[]],
  'deadgull snatch':['peck2',{},[['peck',0.9]]], 'deadgull awful racket':['sonicboom',{at:'group',size:0.8,gain:0.75},[['crows',0.7]]], 'deadgull not quite there':['',{},[['ghost_sound_exhale',0.7]]],
  'barnacle pinch':['claw1',{},[['pinch',1]]], 'barnacle clamps on':['stairbroken',{size:0.8},[['shell_slam',0.8]]], 'barnacle pulls in':['guard1_a',{},[['shell_up',0.8]]],
  'deckhand cold hands':['break1_a',{size:0.85},[['ice_spell',0.4]]], 'deckhand rusty swing':['slash_slash',{},[['light_swing_weapon',0.9],['slash',0.8,120]]], 'deckhand all hands!':['',{},[['knock_on_door',0.8]]],
  'cannon fire!':['blow2',{size:1.15},[]], 'cannon rolls over you':['dust',{},[['low_boom',0.6]]],
  'weevils nibble':['',{},[['chew',0.5,0,true]]], 'weevils in the bag':['steal1_b',{},[['chew',0.7]]],
  'scarecrow straw fist':['toonhit',{size:0.9},[['heavy_hit',0.8]]], 'scarecrow flaps its arms':['',{},[['whoosh',0.8],['crows',0.6,120]]], 'scarecrow pitchfork':['needles2',{},[['slash',0.8]]],
  'gnome kneecaps':['toonhit',{size:0.8},[['kick_hit',0.8]]], 'gnome pointy hat':['needles',{},[['sting',0.9]]],
  'mole shovel claws':['claw4',{},[['slash',0.8]]], 'mole fills it in':['dust',{size:1.1},[['gravel_step',1],['gravel_step',0.8,130]]], 'mole comes up under you':['stairbroken',{},[]],
  'pumpkin vine slap':['toonhit',{size:1.2},[['heavy_hit',1]]], 'pumpkin candle breath':['fireball_side',{at:'fly'},[['big_fire',0.9]]], 'pumpkin seeds':['needles2',{},[['peck',0.7,0,true]]], "pumpkin something's off":['magicdark',{},[['bubbles_long',0.8]]], 'pumpkin rolls':['dust',{size:1.3},[['low_boom',0.8]]],
  'candle lick':['action_b',{size:0.8},[['ghost_burn',0.6]]], 'candle burns on you':['magicarea',{size:0.8},[['fire_spell',0.6]]], 'candle gutters out':['dark_meteor2',{},[['ghost_sound_exhale',0.7]]],
  'bookworm paper cut':['slash_flash',{size:0.8},[['slash',0.6]]], 'bookworm shush!':['sonicboom',{at:'group',size:0.6,gain:0.6},[['ghost_sound_whisper',0.9]]], 'bookworm long story':['chanting_a',{},[['magic_floating_pad',0.6]]], 'bookworm good part':['',{},[['chew',0.9]]],
  'glowmoth dusty wings':['light1',{size:0.8},[['light_swing_weapon',0.7]]], 'glowmoth glow dust':['sparkle_screen',{at:'group'},[['magic_sparkle',0.7]]], 'glowmoth at the light':['light_bomb',{size:0.7},[['whoosh',0.5,0,true]]],
  'molecricket spades':['claw4',{},[['slash',0.8]]], 'molecricket deep chirr':['sonicboom',{at:'group',size:0.9,gain:0.8},[['low_boom',0.5]]], 'molecricket under your feet':['stairbroken',{},[]],
  'grub chomp':['',{},[['chomp',0.9]]], 'grub purple stuff':['magicdark',{},[['bubbles_long',0.7]]], 'grub swells up':['magicarea',{at:'self',size:0.8},[['bubbles_short',0.7]]],
  'brambleknot rolls through':['thorns2',{},[['thorn_nocturne',0]]], 'brambleknot snags':['blood_spikes2',{size:0.8},[['sting',0.8]]],
  'pillbug trundles':['dust',{size:0.9},[['heavy_hit',0.7]]], 'pillbug bowls you over':['stairbroken',{},[['shell_slam',0.9]]],
  'echo ...hello?':['sonicboom',{size:0.8,gain:0.5},[['ghost_sound_whisper',0.9]]], 'echo hush now':['sylph1_moon',{size:0.8},[['ghost_sound_exhale',0.8]]], 'echo says it back':['sonicboom',{size:0.8,gain:0.6},[['ghost_sound_whisper',0.8]]],
  'cicada flies at you':['claw4',{},[['whoosh',0.7],['slash',0.7,150]]], 'cicada claws':['claw4',{},[['slash',0.8]]], 'cicada screech':['sonicboom',{at:'group',size:1.1,gain:1},[['ghost_sound_scream',0.5]]],
  'tindrummer drumstick':['toonhit',{size:0.8},[['kick_hit',0.8]]], 'tindrummer paradiddle':['toonhit',{size:0.6,hits:'each'},[['wood_step',1,0,true]]],
  'hornworm chews':['',{},[['chew',1]]], 'hornworm little horn':['needles',{},[['sting',0.9]]], 'hornworm tobacco juice':['toonwater',{size:0.9},[['bubbles_short',0.9]]],
  'claychild ring around':['magictornade',{at:'group',size:0.9},[['whoosh',0.8]]], 'claychild small fists':['toonhit',{size:0.7,hits:'each'},[['punch_strong',0.4,0,true]]], 'claychild pulls your sleeve':['dark1',{size:0.7},[['ghost_sound_whisper',0.7]]]};
  if(typeof FX_USE!=='undefined') for(const n in L){ const [sheet,o,S]=L[n], k=soundKey(n); if(!FX_USE[k]) FX_USE[k]={sheet,...o,...(S.length?{sfx:{list:S.filter(s=>s[1]>0).map(([key,vol,delay,each])=>({key,vol,delay:delay||0,...(each?{each:true}:{})}))}}:{})}; } }
MAP_BIGGER.mourner=1.1; MAP_BIGGER.scarecrow=1.3; ENEMY_FPS_OF.cicada={winged:12};
/* made up in code until they're recorded: its tune, running down ("Pop! Goes the Weasel"), and the drum */
function jackTune(){ if(!AC) return; const t0=AC.currentTime, N=[0,0,2,2,4,7,4,0], G0=fxOut(); let at=0; N.forEach((n,i)=>{ const t=t0+at, o=AC.createOscillator(), p=AC.createOscillator(), g=AC.createGain(), q=AC.createGain(), f=1046*Math.pow(2,n/12)*(1-i*0.006);
    o.type='sine'; p.type='sine'; o.frequency.value=f; p.frequency.value=f*3.01; q.gain.value=0.18; g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.13,t+0.006); g.gain.exponentialRampToValueAtTime(0.0001,t+0.5); o.connect(g); p.connect(q); q.connect(g); g.connect(G0); o.start(t); p.start(t); o.stop(t+0.55); p.stop(t+0.55); at+=(i%2?0.13:0.2)*(1+i*0.09); }); }
function drumRoll(){ if(!AC) return; const t0=AC.currentTime, D0=fxOut(); for(let i=0;i<15;i++){ const last=i===14, t=t0+i*0.052+(last?0.07:0), s=AC.createBufferSource(), f=AC.createBiquadFilter(), g=AC.createGain(), v=last?0.3:0.07+i*0.007; s.buffer=noiseBuf; f.type='bandpass'; f.frequency.value=last?1500:2100; f.Q.value=0.7;
    g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(0.0001,t+(last?0.16:0.06)); s.connect(f); f.connect(g); g.connect(D0); s.start(t,i*0.03%0.4); s.stop(t+0.18); } }
