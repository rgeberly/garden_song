/* ================================================================
   THE PESTS OF THE COVE, THE SLOUGH, THE BACK LANE AND BIGFOOT'S DEN (Dec 20, 2026; the plan: drafts/new-pests-draft.md, their levels:
   drafts/level-50-balance-draft.md). Their pictures were made in AutoSprite (tools/autosprite_pests.py). All their words are mine, to edit.
   What's new to PESTS (what does it is in 12-battle.js, where each flag is read):
     tiny      every hit does 1 (3 for a critical or an inspired one), so do venom and poison; no trouble takes but Asleep, and that a quarter as often
     runs      [chance, chance once it's been hit]: runs off as its turn comes, from the second round on (f.fled: worth nothing)
     level     how much of a level it's worth, at its own level (Bingbong 0.5; it was a whole one till Jan 1, 2027, the user's)
     shy       on the map it runs from her instead of at her (shyTick, below)
     again     the HP it gets back up with, once, the first time it falls (a share of it; under 1 HP is 1 HP)
     friends   how often two or three of it come together
     still     stays where it is on the map
     ambush    has the first move of the fight
   and to a move: away (out of reach till its next turn), mug (a hit that takes a few coins too), say (its words for a guard), dead (it plays dead: the
   possum, its 'dead' animation).
   BINGBONG_P: how often a new pest on a map is Bingbong.
   ================================================================ */
Object.assign(PESTS,{
  /* Bottlenose Cove's */
  bingbong:{name:"Bingbong",proper:true, hp:8,atk:20,def:4,agi:60,xp:1,coin:3,min:1,col:'#9ae830',lv:31,where:'any',tiny:true,runs:[0.4,0.6],level:0.5,shy:true,friends:1/6,dodge:0.35,noChamp:true,
          about:"Says his name. Runs away. Everybody in Sweetbay has a theory.",skills:[
    {name:"Boing",kind:'hit',pow:0.5,w:2,fx:'bash'},
    {name:"Raspberry",kind:'guard',w:2,fx:'fade',say:"Bingbong blows a raspberry. Nothing happens."},
    {name:"Bingbong!",kind:'guard',w:2,fx:'megaphone',say:"\"BINGBONG!\" Nothing happens."}]},
  iguana :{name:"Green Iguana", hp:439,atk:80,def:15,agi:14,  xp:325,coin:92,min:1,col:'#6ac030',lv:30,where:'cove',ambush:true,
          about:"Falls out of palm trees when it's cold. Falls out of palm trees when it isn't, too.",skills:[
    {name:"Tail Whip",kind:'hit',pow:1,w:3,fx:'bash'},
    {name:"Chomp",kind:'hit',pow:1.4,w:2,fx:'bite'},
    {name:"Sunbathe",kind:'hide',heal:0.12,w:1,fx:'snack'}]},
  frigate:{name:"Magnificent Frigatebird", hp:390,atk:84,def:10.5,agi:27, xp:338,coin:104,min:1,col:'#2a2a34',lv:31,where:'cove',fly:true,
          about:"A pirate with wings. It's in the name. It chose the name.",skills:[
    {name:"Mug",kind:'hit',pow:0.9,w:3,mug:true,fx:'peck'},
    {name:"Broadside",kind:'hit',pow:1.5,w:2,miss:0.2,fx:'dive'},
    {name:"Plunder",kind:'steal',w:1,fx:'steal'}]},
  moray  :{name:"Moray Eel",    hp:448,atk:90,def:12,agi:19,  xp:345,coin:94,min:1,col:'#6a9a3a',lv:31,where:'cove',one:true,still:true,
          about:"Lives in a hole. Hates visitors. Loves visitors' fingers.",skills:[
    {name:"Bite",kind:'hit',pow:1,w:2,fx:'bite'},
    {name:"Lunge",kind:'hit',pow:1.6,w:3,away:true,fx:'bite'}]},
  octopus:{name:"Reef Octopus", hp:370,atk:85,def:9,agi:20,   xp:352,coin:96,min:1,col:'#d0482a',lv:32,where:'cove',
          about:"Nine brains, three hearts, eight arms and your bottle cap.",skills:[
    {name:"Double Slap",kind:'multi',pow:0.6,hits:2,w:3,fx:'bash'},
    {name:"Ink",kind:'all',pow:0.2,w:2,st:'blind',p:0.6,fx:'gloom'},
    {name:"Eight Arms",kind:'multi',pow:0.4,hits:2,w:2,st:'bound',p:0.6,fx:'pinch'}]},
  palmetto:{name:"Palmetto Bug",hp:338,atk:86,def:14,agi:24,  xp:365,coin:100,min:1,col:'#8a4a1c',lv:33,where:'cove',again:0.001,
          about:"It's not a cockroach. It's a palmetto bug. It's a cockroach.",skills:[
    {name:"Skitter",kind:'hit',pow:1,w:3,fx:'bite'},
    {name:"Flies at Your Face",kind:'hit',pow:0.8,w:2,st:'scared',p:0.6,fx:'dive'},
    {name:"Too Many Legs",kind:'multi',pow:0.45,hits:3,w:2,fx:'claw'}]},
  /* Cypress Slough's */
  gator  :{name:"Alligator",    hp:557,atk:84,def:24,agi:7.5, xp:320,coin:94,min:1,col:'#4a5a3a',lv:28,where:'swamp',one:true,
          about:"Not a log. That one's a log. That one's not a log.",skills:[
    {name:"Snap",kind:'hit',pow:1.1,w:3,fx:'bite'},
    {name:"Barrel Roll",kind:'hit',pow:1.6,w:2,st:'bound',p:0.4,fx:'bite'},
    {name:"Be a Log",kind:'guard',w:1,fx:'shell',say:"The Alligator is a log."}]},
  cottonmouth:{name:"Cottonmouth",hp:339,atk:75,def:11,agi:20,xp:268,coin:80,min:1,col:'#5a4a34',lv:26,where:'swamp',
          about:"Opens its mouth to show you the white. That's you being asked nicely.",skills:[
    {name:"Strike",kind:'hit',pow:1.1,w:3,st:'poison',p:0.6,fx:'bite'},
    {name:"Gape",kind:'all',pow:0.2,w:1,st:'scared',p:0.4,fx:'boo'},
    {name:"Coil",kind:'guard',w:1,fx:'shell'}]},
  mosquito:{name:"Mosquito Swarm",hp:266,atk:70,def:6,agi:25, xp:252,coin:70,min:1,col:'#8a8a70',lv:25,where:'swamp',fly:true,dodge:0.2,songWeak:1.5,
          about:"The state bird.",skills:[
    {name:"Bzzz",kind:'hit',pow:0.8,w:2,drain:0.5,fx:'buzz'},
    {name:"Blood Drive",kind:'multi',pow:0.35,hits:5,w:3,drain:0.5,fx:'sting'}]},
  armadillo:{name:"Armadillo",  hp:348,atk:69,def:27,agi:12,  xp:258,coin:74,min:1,col:'#9a948c',lv:25,where:'swamp',
          about:"Comes with its own armor and no idea where it's going.",skills:[
    {name:"Nose Dive",kind:'hit',pow:1,w:3,fx:'bash'},
    {name:"Bowling Ball",kind:'all',pow:0.7,w:2,fx:'ball'},
    {name:"Roll Up",kind:'guard',w:2,fx:'shell'}]},
  nutria :{name:"Nutria",       hp:376,atk:72,def:12,agi:11,  xp:262,coin:76,min:1,col:'#8a5a2c',lv:26,where:'swamp',pack:[0,1],
          about:"A rat the size of a dog, with teeth the color of a traffic cone.",skills:[
    {name:"Chomp",kind:'hit',pow:1.1,w:3,fx:'bite'},
    {name:"Gnaw",kind:'hit',pow:0.8,w:2,st:'weak',p:0.6,fx:'bite'},
    {name:"Wet Dog Shake",kind:'all',pow:0.4,w:1,st:'blind',p:0.3,fx:'trash'}]},
  /* the Back Lane's own (and some of the garden's come through: LANE_ALSO) */
  possum :{name:"Possum",       hp:215,atk:32,def:8.5,agi:8,  xp:112,coin:34,min:1,col:'#a8a4a8',lv:14,where:'backlane',
          about:"Fifty teeth and one idea.",skills:[
    {name:"Bite",kind:'hit',pow:1,w:3,fx:'bite'},
    {name:"Hiss",kind:'all',pow:0.3,w:1,st:'scared',p:0.35,fx:'caw'},
    {name:"Play Dead",kind:'hide',heal:0.15,dead:true,w:2,fx:'fade',say:"The Possum drops dead. Sure it does."}]},
  /* Bigfoot's Den's (the bats at the cove's sea cave too: COVE_ALSO) */
  bats   :{name:"Bat Swarm",    hp:347,atk:80,def:7,agi:24,   xp:298,coin:84,min:1,col:'#6a4a34',lv:28,where:'den',fly:true,dodge:0.15,
          about:"Five bats. They'd like you to know they've met you before.",skills:[
    {name:"Flutter Bite",kind:'multi',pow:0.4,hits:4,w:3,fx:'bite'},
    {name:"Screech",kind:'all',pow:0.4,w:2,st:'hush',p:0.35,fx:'wail'},
    {name:"Hang Around",kind:'guard',w:1,fx:'fade'}]},
  cavecricket:{name:"Cave Cricket",hp:381,atk:83,def:12,agi:23,xp:310,coin:88,min:1,col:'#d8b888',lv:29,where:'den',dodge:0.3,
          about:"Can't see you. Jumps at you anyway. That's how it finds out.",skills:[
    {name:"Jump",kind:'hit',pow:1.2,w:3,miss:0.15,fx:'bash'},
    {name:"Chirp",kind:'hit',pow:0.5,w:2,st:'hush',p:0.7,fx:'caw'}]},
});
/* what they leave: [ordinary, rare]; the rare ones are gear too (EQUIP, below and in 61-gear50.js) */
Object.assign(PEST_DROPS,{bingbong:['bingfuzz','bouncyball'],iguana:['iguanatail','iguanacrest'],frigate:['frigatefeather','pirateplume'],moray:['eelslime','morayclaws'],octopus:['bottlecap','inkpot'],palmetto:['wigglingleg','palmettocharm'],
  gator:['gatorscute','gatortooth'],cottonmouth:['cottontuft','cottonmouthfang'],mosquito:['mosquitowing','citronella'],armadillo:['armorplate','dilloshield'],nutria:['soggyfur','orangetooth'],
  possum:['halfhotdog','toetag'],bats:['batwing','batears'],cavecricket:['cricketleg','tinyfiddle']});
Object.assign(GOODS,{
  bingfuzz:     {name:"Bingbong Fuzz",    value:180,kind:'drop',col:'#9ae830',flavor:"It's still blinking."},
  bouncyball:   {name:"Bouncy Ball",      value:320,kind:'drop',col:'#9ae830',flavor:"It won't stop. It has never stopped."},
  iguanatail:   {name:"Iguana Tail",      value:42, kind:'drop',col:'#6ac030',flavor:"It'll grow another one. It has already forgotten this one."},
  iguanacrest:  {name:"Iguana Spine Crest",value:300,kind:'drop',col:'#6ac030',flavor:"A row of spines on a strap. Ivy has been standing very straight since she saw it."},
  frigatefeather:{name:"Frigate Feather", value:44, kind:'drop',col:'#2a2a34',flavor:"Long, black and dramatic, like whoever dropped it."},
  pirateplume:  {name:"Pirate's Plume",   value:310,kind:'drop',col:'#2a2a34',flavor:"A pirate's hat, very small. Somebody made this for a bird."},
  eelslime:     {name:"Eel Slime",        value:40, kind:'drop',col:'#8ac83a',flavor:"A whole jar of it. You held the jar. That's how much there was."},
  morayclaws:   {name:"Moray Tooth Claws",value:310,kind:'drop',col:'#e8e0d0',flavor:"Needle teeth, set as claws. Tituba has already picked out who's first."},
  bottlecap:    {name:"Bottle Cap",       value:46, kind:'drop',col:'#d8403a',flavor:"Its favorite one. You feel bad about it. You do."},
  inkpot:       {name:"Ink Pot",          value:300,kind:'drop',col:'#5a3a8a',flavor:"Never runs dry. Never comes out, either."},
  wigglingleg:  {name:"Wiggling Leg",     value:44, kind:'drop',col:'#8a4a1c',flavor:"Just the leg. Still going."},
  palmettocharm:{name:"Palmetto Charm",   value:340,kind:'drop',col:'#a8501c',flavor:"Polished like a gem. You can't kill it. You can't kill whoever wears it, either. Not the first time."},
  gatorscute:   {name:"Alligator Scute",  value:42, kind:'drop',col:'#4a5a3a',flavor:"A plate off a gator's back. The gator was done with it."},
  gatortooth:   {name:"Gator Tooth",      value:310,kind:'drop',col:'#e0d0a0',flavor:"As long as a finger. They go through about three thousand of these."},
  cottontuft:   {name:"Cotton Tuft",      value:38, kind:'drop',col:'#f4f4f0',flavor:"It's just cotton. Where was it keeping cotton?"},
  cottonmouthfang:{name:"Cottonmouth Fang",value:290,kind:'drop',col:'#f0ead8',flavor:"Bone white, with a drop still on the tip. Don't."},
  mosquitowing: {name:"Mosquito Wing",    value:34, kind:'drop',col:'#c8c8c0',flavor:"The quiet part of a mosquito."},
  citronella:   {name:"Citronella Charm", value:280,kind:'drop',col:'#e8d050',flavor:"Smells like every summer porch there ever was. Keeps nothing away, but it helps."},
  armorplate:   {name:"Armor Plate",      value:38, kind:'drop',col:'#9a948c',flavor:"One band of nine. It has spares."},
  dilloshield:  {name:"Armadillo Shield", value:290,kind:'drop',col:'#8a8680',flavor:"Curls up when you're not looking."},
  soggyfur:     {name:"Soggy Fur",        value:36, kind:'drop',col:'#8a6a44',flavor:"It has been dry before. It didn't like it."},
  orangetooth:  {name:"Orange Tooth",     value:280,kind:'drop',col:'#ff8a1c',flavor:"That's its real color. It's the iron. Nobody asks to see twice."},
  halfhotdog:   {name:"Half a Hot Dog",   value:12, kind:'drop',col:'#d8904a',flavor:"Found in a possum's pouch. It was saving that."},
  toetag:       {name:"Toe Tag",          value:180,kind:'drop',col:'#d8b888',flavor:"\"Time of death: whenever's convenient.\""},
  batwing:      {name:"Bat Wing",         value:42, kind:'drop',col:'#6a4a34',flavor:"Soft as an old glove."},
  batears:      {name:"Bat Ears",         value:300,kind:'drop',col:'#8a5a44',flavor:"A headband. You can hear a moth change its mind."},
  cricketleg:   {name:"Cricket Leg",      value:44, kind:'drop',col:'#e0c8a0',flavor:"Mostly knee."},
  tinyfiddle:   {name:"Tiny Fiddle",      value:310,kind:'drop',col:'#b86a2c',flavor:"Cricket-sized, and in tune. It plays the saddest song in the world for you."},
});
/* the finds of theirs that aren't in the level-50 plan's list of gear (61-gear50.js has the rest) */
Object.assign(EQUIP,{
  citronella:  {name:"Citronella Charm",slot:'acc',desc:"The party's own porch candle. +40 max HP.",own:()=>!!G.gear.citronella,stats:{hp:40}},
  dilloshield: {name:"Armadillo Shield",slot:'acc',desc:"Rolls up around whoever wears it. +15 Defense, -5 Agility.",own:()=>!!G.gear.dilloshield,stats:{def:15,agi:-5}},
  orangetooth: {name:"Orange Tooth",slot:'acc',desc:"Worn with pride. Gnaws through a quarter of a pest's defense.",own:()=>!!G.gear.orangetooth,perks:{gnaw:0.25}},
  toetag:      {name:"Toe Tag",slot:'acc',desc:"Pests think you're already done. They go for whoever wears it a good deal less.",own:()=>!!G.gear.toetag,perks:{quiet:0.35}},
  batears:     {name:"Bat Ears",slot:'acc',desc:"+12 Agility, and whoever wears them can't be Hushed or Blinded.",own:()=>!!G.gear.batears,stats:{agi:12},perks:{immune:['hush','blind']}},
  tinyfiddle:  {name:"Tiny Fiddle",slot:'acc',who:['kaitlyn','tiny'],desc:"Songs hit 15% harder and heal 15% more.",own:()=>!!G.gear.tinyfiddle,perks:{song:0.15,heal:0.15}},
});

/* ---------- where they roam ---------- */
const COVE_ALSO=['bats'], LANE_ALSO=['rat','crow','raccoon','wasp','ghost'];
Object.assign(ROAM_MAX,{cove:5,swamp:5,backlane:4,den:4}); Object.assign(ROAM_KEY,{cove:'cvPests',swamp:'swpPests',backlane:'blPests',den:'denPests'});
/* Bingbong: about one new pest in ten at the cove, one in sixty in the wild places from the Young Heartwood on; one at a time */
const BINGBONG_P={cove:0.1,swamp:1/60,den:1/60,deepwoods:1/60};
{ const pool=areaPool; areaPool=y=>{ const L=pool(y); return G.area==='cove'?L.concat(COVE_ALSO):G.area==='backlane'?L.concat(LANE_ALSO.filter(k=>outNow(PESTS[k]))):L; };
  const roll=rollChamp; rollChamp=sp=>!PESTS[sp].noChamp&&roll(sp); }
const bingbongKind=()=>PESTS.panjrjr&&jrOut()&&Math.random()<(JRJR_AT[G.area]||JRJR_P)?'panjrjr':'bingbong', JRJR_P=1/8, JRJR_AT={};          /* (one in eight is Panama Jr. Jr. instead, once she's met his father: 88-panama-jr.js) */
const bingbongDue=()=>!!BINGBONG_P[G.area]&&!roamList().some(p=>PESTS[p.species].tiny)&&Math.random()<BINGBONG_P[G.area];
/* ---------- a shy one on the map: it runs from her, and gives out ----------
   It hops off once she's within SHY_SEES of it, a little quicker than she walks and well under her run (SHY_PACE of her walk, on average); after SHY_PUFF ms of
   being chased it sits down for SHY_REST to get its breath back. It never goes where she can't. */
const SHY_SEES=125, SHY_SAFE=230, SHY_PACE=1.12, SHY_PUFF=5000, SHY_REST=2200, SHY_HOP=430;
/* (a pest's own: PESTS' shyAs {sees, safe, pace, puff, rest}) */
function shyTick(p,dt,near,calm){
  const own=PESTS[p.species].shyAs||{}, sees=own.sees||SHY_SEES, pace=own.pace||SHY_PACE, puff=own.puff||SHY_PUFF, rest=own.rest||SHY_REST, safe=own.safe||SHY_SAFE;
  const P=G.player, W=placeW(curPlace()), H=placeH(curPlace()); p.moving=false;
  if(p.waits){ if(Math.hypot(G.player.x-p.waits[0],G.player.y-p.waits[1])<4) return; p.waits=null; }      /* (jrTest: till she's moved) */
  if(p.tired>0){ p.tired-=dt; p.hop=0; if(p.tired<=0) p.puff=0; return; }
  if(!p.scared&&near<sees&&!calm) p.scared=true; if(p.scared&&near>safe){ p.scared=false; p.roam=null; }
  p.puff=Math.max(0,(p.puff||0)+(p.scared&&near<sees*1.3?dt:-dt*0.5)); if(p.puff>puff){ p.tired=rest; return; }
  p.hop=((p.hop||0)+dt)%SHY_HOP; if(p.hop/SHY_HOP>0.76) return;                          /* (a short stop between hops) */
  const open=(x,y)=>x>24&&y>60&&x<W-24&&y<H-30&&!placeSolid(x,y+9)&&!inSea(x,y+9), sp=WALK_SPEED*placePace()*(p.scared?pace:0.55)/0.76*dt;
  if(p.scared){ if(!p.aim||p.aimT<=0){ p.aimT=260; let best=null, bs=-1e9; for(let i=0;i<16;i++){ const a=i/16*TAU, cx=Math.cos(a), cy=Math.sin(a); let far=0; for(const d of [12,26,44,66,90]){ if(!open(p.x+cx*d,p.y+cy*d)) break; far=d; }
      if(!far) continue; const nx=p.x+cx*far, ny=p.y+cy*far, s=Math.hypot(nx-P.x,ny-P.y)+far*0.5+(p.aim?(cx*p.aim[0]+cy*p.aim[1])*14:0)+Math.random()*8; if(s>bs){ bs=s; best=[cx,cy]; } } p.aim=best; } p.aimT-=dt; }
  else { if(!p.roam||Math.hypot(p.roam.x-p.x,p.roam.y-p.y)<8||p.stuck>500){ p.stuck=0; p.roam=null; for(let i=0;i<10;i++){ const x=p.x+rnd(-110,110), y=p.y+rnd(-110,110); if(open(x,y)){ p.roam={x,y}; break; } } }
    if(!p.roam){ p.aim=null; return; } const d=Math.hypot(p.roam.x-p.x,p.roam.y-p.y)||1; p.aim=[(p.roam.x-p.x)/d,(p.roam.y-p.y)/d]; }
  if(!p.aim) return; const nx=p.x+p.aim[0]*sp, ny=p.y+p.aim[1]*sp;
  if(open(nx,ny)){ p.x=nx; p.y=ny; p.face=p.aim[0]>0; p.moving=true; } else { p.stuck=(p.stuck||0)+dt; p.aimT=0; } }
/* how high it is in its hop just now (map px), and the drops flying off it while it's out of breath */
const shyHop=p=>PESTS[p.species].shy&&p.hop&&p.hop/SHY_HOP<0.76?Math.sin(p.hop/SHY_HOP/0.76*Math.PI)*(p.scared?13:8):0;
function drawPuffed(p,x,y,s){ if(!(p.tired>0)) return; b.save(); b.fillStyle='#9ad8ff'; for(let i=0;i<4;i++){ const q=((G.t/520)+i/4)%1, a=-0.5-i*0.7; b.globalAlpha=1-q; b.beginPath(); b.arc(x+Math.cos(a)*(8+q*13)*s,y+(-13+Math.sin(a)*(5+q*12)+q*q*13)*s,1.7*s,0,TAU); b.fill(); } b.restore(); }

/* ---------- beating Bingbong: his own fanfare ---------- */
function bingbongWon(sp){ ['level_up','perfect'].forEach((k,i)=>setTimeout(()=>sfx(k,0.8),i*260)); [523,659,784,1047,784,1047,1319].forEach((f,i)=>setTimeout(()=>blip(f,0.14,0.22,'square'),i*95)); if(B){ B.bingT=performance.now(); B.bingSp=sp; } }
/* (in VICTORY!'s place while everyone's cheering: 12-battle.js; stamped down like a rating) */
function drawBingbong(y){ const t=performance.now()-B.bingT, q=clamp(t/220,0,1), sc=1+(1-q)*(1-q)*2.2; m.save(); m.scale(SC,SC); m.translate(180,y); m.rotate(-0.08+Math.sin(t/300)*0.02); m.scale(sc,sc); m.globalAlpha=q;
  m.font='bold 46px '+FONT; m.textAlign='center'; m.textBaseline='middle'; m.lineJoin='round'; const W=PESTS[B.bingSp]&&PESTS[B.bingSp].cheer||["BINGBONG!",'#7ed820','#14300a']; m.lineWidth=12; m.strokeStyle=W[2]; m.strokeText(W[0],0,0); m.lineWidth=6; m.strokeStyle='#ffffff'; m.strokeText(W[0],0,0); m.fillStyle=W[1]; m.fillText(W[0],0,0); m.restore(); }
