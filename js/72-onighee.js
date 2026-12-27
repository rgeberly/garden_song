/* ================================================================
   THE ONIGHEE'S FIGHT (Dec 22, 2026; its design: drafts/dungeons-draft.md, "The Onighee's fight, as built"; the story: drafts/story-bible.md,
   sections 3 and 6). Nothing in the game leads to it yet (the caverns under the Heartwood come first): ?alltest&onighee starts it as soon as a game
   is in the world (&onighee=3 from its third part), and onigheeTest(part, level, ending) in the console (part 1-6 or 'one', 'two', 'six', 'eight',
   'cornered', 'fight'; ending false: back to the garden when it's won, without the ending). The real way in should call oniStart({...}).
   Every word of it is in ONIW and in the PESTS entries below: first drafts, to edit.

   One pest, the Onighee (Lv.48 always), that changes as each part's HP runs out (ONI_HP; it never falls before the end: getsUp):
     1  one head      PESTS.onighee      it skitters: out of reach (a move's away) till its next turn, except when it stops to giggle
     2  two heads     onighee2           a turn each; "You let go!" is a wind-up: hit it before the other head's turn and that head laughs
                                         and loses its move, else "No, YOU let go!" powers up a huge blow
     3  six limbs     onighee6           a second pair of arms; a mantis's snatch (Bound), a cricket's chirr (Hushed), it sheds its troubles
     4  eight limbs   onighee8           the two-headed spider: pounce, two bites (Poison), spun up in hair (Bound), up into the roots and
                                         down on everyone a round later
     5  cornered      onighee8c          no moves with names: it lashes out, hard; Hum is at the top of Kaitlyn's commands from now on, and
                                         ONI_HUMS turns of it end the fight (the brambles round it loosen with each)
     6  fought on     onighee8f          hit in ONI_ROUNDS (3) rounds while cornered, it gets back up (the first blow of a round counts, and each has
                                         its answer: oniFlinch, ONIW.flinch): three turns a round, Don't Let Go (two held at
                                         once), Right Down the Hole (one out of reach for a round: the pelican's B.gulped), the hum sung wrong (undoes
                                         guards, shells, covers and charges), and its biggest blow warned a round ahead. Hum still ends it.
   Since Dec 22 (the user's notes from playing it): as parts 2, 3, 4 and 6 begin it calls two of the caverns' pests up beside it (ONI_CALLS: Root Hands,
   Bramble Hounds; oniCall; again with Come Play! once they're beaten; they stand before it, foeSpot; they slink away when it's cornered and are worth
   nothing but a line in the Bestiary), Itsy Bitsy is eight hits on whoever (parts 4 and 6), each part has a move more (Tag!, Tug of War, Pattycake,
   Cat's Cradle), and it's a good deal tougher (ONI_HP, ONI_ATK). Its music is the graveyard's boss song (PESTS' music), boss2 once it fights on, none
   while it's cornered (fightTrack: a Pep Rally or a song comes back to whichever is on). All four of its forms go in the Bestiary when it's won.
   Won either way it goes into the ending (endingStart, 51-ending.js), where it's the spider that calms, comes apart down the middle into
   two halves and settles into two children (drawOnighee, below). Lost, she's back where the fight began (O.onLose; the test: the garden).

   How it's fitted to the battle code (12-battle.js) without changing it: B.oni holds the fight's own state, and these are wrapped here
   (each passes straight through when B.oni isn't set): foeTurn (its move is picked here by part and handed on as a forced move), foeHits
   (a move with oni: runs ONI_DO first), hitFoe (hits that interrupt an argument, or count as fighting on), getsUp (the next part's HP),
   afterAction (the change itself, once a move's over: oniChange), winFight, endBattle, nextActor, startTurn, the four command functions and
   runPlan (Hum), freeGulped and memberTicks (Down the Hole's words), and tintBand, drawWeather and backdropLife (no hour's tint, weather
   or petals in the cavern; the brambles are drawn from drawWeather's place). In 12-battle.js itself: backdropKey reads B.back.
   Its pictures: enemies/onighee (parts 1-2), enemies/onighee six, enemies/onighee eight (made in AutoSprite from the same character:
   build_art.py's ENEMIES, ENEMY_ANIM_LEAD, ENEMY_HALVE_KINDS; kinds 'grow' and 'settle' are new). Its voices are the user's recordings,
   set per move in FX_USE (ONI_SOUNDS, unless the effect tester has saved its own) and the moment 'onighee_hello'.
   ================================================================ */
const ONI_LV=48, ONI_HUMS=4, ONI_ROUNDS=3;
/* each part's HP, and its Attack as a share of PESTS.onighee's at Lv.48 */
const ONI_HP={1:2600,2:5000,3:5000,4:3600,6:9000}, ONI_ATK={1:1.15,2:1.22,3:1.28,4:1.22,5:1.25,6:1.3};
const ONI_BITSY={4:0.36,6:0.44};                     /* (Itsy Bitsy: each of its eight hits, as a share of a plain one) */
/* what it calls up out of the roots as each part begins (and again with Come Play!, ONI_CALL_EVERY rounds after the last, once they're beaten); never more
   than two at a time; none at first, and none while it's cornered (they slink away). ONI_ADD: each one's HP and Attack (Lv.45) */
const ONI_CALLS={2:['roothand'],3:['roothand','roothand'],4:['bramblehound','bramblehound'],6:['bramblehound','roothand']}, ONI_CALL_EVERY=5;
const ONI_ADD={roothand:[900,260],bramblehound:[620,245]};
const ONI_ADD_AT=[[-44,20],[40,30]], ONI_ADD_AT_WIDE=[[-124,8],[72,22]];      /* (where they stand, from its own spot: before it, either side) */
const ONI_SP={1:'onighee',2:'onighee2',3:'onighee6',4:'onighee8',5:'onighee8c',6:'onighee8f'};
const ONI_LASH=[1.9,1.65,1.4,1.15];                 /* (cornered: how hard it lashes out, by how many times she's hummed) */
const ONI_SILENCE=6200, ONI_QUIET=5200;             /* (won by force: how long nobody moves, and the longer wait before the ending's first hum) */
const ONI_HUM_AT=[[0.9,3.1],[3.3,8.3],[8.8,14.3],[16.3,20.2]];      /* (music_sunshine_hum's first four phrases, s) */
const ONIW={
  cornered:"(It isn't mean. It's cornered.)",
  flinch:["It flinches, and pulls its legs in under it. It isn't fighting back.","It's backed right up into the brambles. There's nowhere left for it to go."],
  called:"Something answers, down in the roots.", slink:"The others slink away into the dark.",
  laughs:"The other head laughs!", laughing:"It's laughing too hard to do anything.",
  apart:"Its head comes apart. Now there are two.",
  arms:"\"MINE!\" \"MINE!\"  ...It has more arms than it had.",
  legs:"It won't stop. More legs. More. Eight.",
  up:"It's gone up into the roots.", above:"Something's moving up in the roots.",
  shed:"It sheds its skin, and everything that was wrong with it.",
  hole:" is pulled down a hole!", climbs:" climbs back out of the hole!", holePop:"Gone!", backPop:"Back!",
  gather:"It pulls all eight legs in under it...",
  hums:["Kaitlyn hums. It stops, and listens.","Kaitlyn hums. The brambles ease.","Kaitlyn hums. It's trembling.","Kaitlyn hums."],
  stops:"...It's stopped.",
  rises:"It stops backing away.",
  falls:"It doesn't get up.",
  lost:"",
  humInfo:["Hum","Grandma's song."],
};
/* its moves: kinds as any pest's; oni: what ONI_DO does first; w 0 and kind 'guard' with no words: not a move, a change with sounds of its own (for the effect tester) */
{ const base={name:"Onighee",def:24,agi:30,xp:1,coin:0,min:1,col:'#3a3640',lv:ONI_LV,where:'roots',boss:true,noChamp:true,size:1,
    music:'graveyard_boss',intro:"\"Play with me.\"",noFlee:"It's between you and the way out.",outro:"",
    about:"Skitters. Giggles. Wants something, and can't say what."};
  const mark=name=>({name,kind:'guard',w:0,fx:'fade',say:"",hid:true});            /* (hid: not listed in the Bestiary) */
  const call={name:"Come Play!",kind:'oni',w:0,fx:'megaphone',oni:'call'};
  Object.assign(PESTS,{
  onighee:{...base,hp:ONI_HP[1],atk:335,acts:1,skills:[
    {name:"Skitter",kind:'hit',pow:1,w:3,fx:'claw',atk:'attack',away:true,oni:'skit'},
    {name:"Little Hands",kind:'hit',pow:0.7,w:2,st:'bound',p:0.6,fx:'pinch',atk:'attack',away:true,oni:'skit'},
    {name:"Ghee Ghee Ghee!",kind:'all',pow:0,w:2,st:'scared',p:0.3,fx:'boo',oni:'giggle'},
    {name:"Tag!",kind:'multi',pow:0.5,hits:3,w:2,fx:'claw',atk:'attack',away:true,oni:'skit'},
    mark("Comes Apart")]},
  onighee2:{...base,hp:ONI_HP[2],atk:335,acts:2,about:"Two heads now, and they don't agree. Stop one mid-shout and the other can't help laughing.",skills:[
    {name:"Yank",kind:'hit',pow:1.15,w:3,fx:'bite',atk:'attack'},
    {name:"Mine!",kind:'multi',pow:0.6,hits:2,w:2,fx:'claw',atk:'attack'},
    {name:"You let go!",kind:'oni',w:2,fx:'megaphone',oni:'argue'},
    {name:"No, YOU let go!",kind:'charge',w:0,fx:'megaphone',say:"\"No, YOU let go!\"  They're both furious!"},
    {name:"Both At Once",kind:'hit',pow:0.95,w:0,fx:'bash',atk:'attack'},
    {name:"Tug of War",kind:'multi',pow:0.55,hits:3,w:2,st:'weak',p:0.3,fx:'pinch',atk:'attack'},
    mark("Laughs"),mark("More Arms")]},
  onighee6:{...base,hp:ONI_HP[3],atk:335,acts:2,size:1,about:"Two more arms, folded like a mantis's. It rubs its hands together like a cricket. It's seen a lot of insects.",skills:[
    {name:"Snatch",kind:'hit',pow:1.3,w:3,st:'bound',p:0.5,fx:'pinch',atk:'attack'},
    {name:"Hands All Over",kind:'multi',pow:0.42,hits:4,w:3,fx:'claw',atk:'attack2'},
    {name:"Chirr",kind:'all',pow:0.25,w:1.5,st:'hush',p:0.45,fx:'wail'},
    {name:"Shed",kind:'oni',w:2.5,fx:'fade',oni:'shed'},
    {name:"Pattycake",kind:'all',pow:0.5,w:2,st:'confuse',p:0.2,fx:'bash',atk:'attack2'},
    call,mark("More Legs")]},
  onighee8:{...base,hp:ONI_HP[4],atk:335,acts:2,about:"Eight limbs. It never wanted to be this. Somebody could hum to it.",skills:[
    {name:"Pounce",kind:'hit',pow:1.5,w:3,fx:'bash',atk:'attack'},
    {name:"Two Bites",kind:'multi',pow:0.75,hits:2,w:2.5,st:'poison',p:0.5,fx:'bite',atk:'attack2'},
    {name:"Spin",kind:'hit',pow:0.6,w:1.5,st:'bound',p:1,fx:'pinch',atk:'attack2'},
    {name:"Two Giggles",kind:'all',pow:0.2,w:1.2,st:'scared',p:0.4,fx:'wail'},
    {name:"Up Into the Roots",kind:'oni',w:1.4,fx:'fade',oni:'up'},
    {name:"Drops",kind:'all',pow:1,w:0,fx:'dive',atk:'attack'},
    {name:"Itsy Bitsy",kind:'multi',pow:ONI_BITSY[4],hits:8,w:2.4,fx:'claw',atk:'attack2',ms:1500},
    {name:"Cat's Cradle",kind:'all',pow:0.45,w:1.3,st:'bound',p:0.2,fx:'pinch',atk:'attack2'},
    call,mark("Cornered")]},
  onighee8c:{...base,hp:1,atk:335,acts:1,noLore:true,skills:[
    {name:"Lashes Out",kind:'hit',pow:ONI_LASH[0],w:1,fx:'claw',atk:'attack'},
    mark("Flinches"),mark("Backs Away"),mark("Stops"),mark("Gets Back Up")]},
  onighee8f:{...base,hp:ONI_HP[6],atk:335,acts:3,noLore:true,skills:[
    {name:"Pounce",kind:'hit',pow:1.35,w:3,fx:'bash',atk:'attack'},
    {name:"Two Bites",kind:'multi',pow:0.7,hits:2,w:2.5,st:'poison',p:0.5,fx:'bite',atk:'attack2'},
    {name:"Don't Let Go",kind:'oni',pow:0.5,w:1.6,st:'bound',p:1,fx:'pinch',atk:'attack2',oni:'hold'},
    {name:"Right Down the Hole",kind:'oni',w:1.3,fx:'fade',atk:'attack2',oni:'hole'},
    {name:"The Hum, Sung Wrong",kind:'oni',pow:0.35,w:2.2,fx:'wail',oni:'wrong'},
    {name:"Gathers Itself",kind:'oni',w:1.2,fx:'fade',oni:'gather'},
    {name:"All Eight At Once",kind:'all',pow:1.2,w:0,fx:'bash',atk:'attack'},
    {name:"Itsy Bitsy",kind:'multi',pow:ONI_BITSY[6],hits:8,w:2.4,fx:'claw',atk:'attack2',ms:1500},
    call]},
  /* what it calls up out of the roots (ONI_CALLS; they're the caverns' own pests, here before their place is: drafts/new-pests-draft.md) */
  roothand:{name:"Root Hand",hp:ONI_ADD.roothand[0],atk:ONI_ADD.roothand[1],def:30,agi:12,xp:1,coin:0,min:1,col:'#b8b090',lv:45,where:'roots',noChamp:true,still:true,
    about:"A root that learned what hands are for. It holds on.",skills:[
    {name:"Grab",kind:'hit',pow:1,w:3,st:'bound',p:0.4,fx:'pinch'},
    {name:"Squeeze",kind:'hit',pow:1.45,w:2,fx:'bash'}]},
  bramblehound:{name:"Bramble Hound",hp:ONI_ADD.bramblehound[0],atk:ONI_ADD.bramblehound[1],def:20,agi:34,xp:1,coin:0,min:1,col:'#3a2a4a',lv:45,where:'roots',noChamp:true,packBonus:0.12,size:0.85,
    about:"The black brambles, on four legs. Where there's one there's another.",skills:[
    {name:"Thorn Bite",kind:'hit',pow:1,w:3,fx:'bite'},
    {name:"Briar Rush",kind:'multi',pow:0.6,hits:2,w:2,fx:'claw'}]},
  });
  ['onighee','onighee2','onighee6','onighee8'].forEach(k=>{ PESTS[k].xp=xpNeed(ONI_LV); }); }                 /* (a whole level: drafts/level-50-balance-draft.md) */
/* its later forms' pictures: two heads are in the first one's sheet (two, two attack); cornered and fought on are the spider's */
if(typeof ENEMY_ANIM!=='undefined'&&ENEMY_ANIM.onighee){ const A=ENEMY_ANIM.onighee, t=A.two||A.stance, ta=A['two attack']||A.attack;
  ENEMY_ANIM.onighee2={...A,stance:t,attack:ta,attack2:ta}; if(typeof ENEMY_ART!=='undefined') ENEMY_ART.onighee2=ENEMY_ART.onighee; }
if(typeof ENEMY_ANIM!=='undefined'&&ENEMY_ANIM.onighee8){ const A=ENEMY_ANIM.onighee8;
  ENEMY_ANIM.onighee8c={...A,stance:A.cornered||A.stance}; ENEMY_ANIM.onighee8f=A; if(typeof ENEMY_ART!=='undefined') ENEMY_ART.onighee8c=ENEMY_ART.onighee8f=ENEMY_ART.onighee8; }
/* (one decoded sheet for each picture, whatever it's called) */
[['onighee2','onighee'],['onighee8c','onighee8'],['onighee8f','onighee8']].forEach(([a,of])=>Object.defineProperty(ENEMY_SHEET,a,{configurable:true,get(){ if(!ENEMY_SHEET[of]) enemySheet(of); return ENEMY_SHEET[of]; },set(){}}));
Object.assign(ENEMY_FPS,{grow:7,settle:4});
Object.assign(ENEMY_FPS_OF,{onighee2:{stance:6,split:7},onighee6:{stance:6,grow:7},onighee8:{stance:6,cornered:7,grow:7,calm:5,'calm split':4,settle:4},onighee8c:{stance:7},onighee8f:{stance:6}});
if(typeof MAP_BIGGER!=='undefined'){ /* (it never roams a map) */ }
/* its voices, by move (the effect tester's own settings win: js/data/fxuse.js) */
/* [sound, how loud (times its usual: the voices were lost under the boss music at 1), delay]. A move's sound is timed from when it lands, so ONI_EARLY
   (well before that) starts a voice as the move itself starts; a change's (Comes Apart, More Arms...) plays as the change begins */
const ONI_EARLY=-700;
const ONI_SOUNDS={"Ghee Ghee Ghee!":[['gheegheeghee_(head_1)',2.1,ONI_EARLY]],"You let go!":[['gheegheeghee_(head_1)',1.9,ONI_EARLY]],"No, YOU let go!":[['gheegheeghee_(head_2)',2.1,ONI_EARLY]],"Laughs":[['gheegheeghee_(head_2)',2.1]],
  "Tag!":[['gheegheeghee_(head_1)',1.7,ONI_EARLY]],"Tug of War":[['gheegheeghee_(both_heads)',1.7,ONI_EARLY]],"Pattycake":[['gheegheeghee_(head_2)',1.7,ONI_EARLY]],"Cat's Cradle":[['gheegheeghee_(both_heads)',1.8,ONI_EARLY]],
  "Comes Apart":[['gheegheeghee_(both_heads)',2.3]],"More Arms":[['gheegheeghee_(both_heads_angry)',2.3]],"More Legs":[['gheegheeghee_(both_heads_angry)',2.5],['low_boom',1.6,500]],
  "Two Giggles":[['gheegheeghee_(both_heads)',2.1,ONI_EARLY]],"Cornered":[['trouble_scared',1.3]],"Flinches":[['trouble_scared',1.2]],"Backs Away":[['trouble_scared',1.5],['low_boom',0.9,150]],
  "Stops":[['gheegheeghee_(both_heads_calm_defeated)',2.3]],
  "Gets Back Up":[['gheegheeghee_(both_heads_angry)',2.6],['cinematic_impact',1.6]],"Right Down the Hole":[['play_with_me_(two_distorted)',2.3,ONI_EARLY]],"Come Play!":[['play_with_me_(two_heads)',2.3,ONI_EARLY]],      /* (both heads: Dec 27; once it's fought on, twisted: oniCalling) */
  "The Hum, Sung Wrong":[['curse_spell',1.5,ONI_EARLY]],"Itsy Bitsy":[['gheegheeghee_(both_heads)',1.9,ONI_EARLY],['slash',0.9,0,true]]};
/* (moves with a look from the effects library) */
const ONI_SHEETS={"Itsy Bitsy":{sheet:'claw4',hits:'each',size:0.8},"Cat's Cradle":{sheet:'thorns2',size:0.7,fade:0.4},"Pattycake":{sheet:'toonhit',size:0.8}};
if(typeof FX_USE!=='undefined'){ if(FX_USE.onighee_down_the_hole&&!FX_USE.onighee_right_down_the_hole) FX_USE.onighee_right_down_the_hole=FX_USE.onighee_down_the_hole;      /* (renamed Dec 22) */
  for(const n in ONI_SOUNDS){ const k=soundKey('onighee '+n); if(!FX_USE[k]) FX_USE[k]={sheet:'',...(ONI_SHEETS[n]||{}),sfx:{list:ONI_SOUNDS[n].map(([key,vol,delay,each])=>({key,vol,delay:delay||0,...(each?{each:true}:{})}))}}; } }
function oniVoice(name){ const S=sfxFor(name,'onighee'); if(S&&S.list) S.list.forEach(x=>playSfxUse(x,!(x.delay>0))); }
/* the cavern, as a backdrop (the ending's painting: scenes wide/heartwood cavern) */
if(typeof BACKDROPS!=='undefined'){ BACKDROPS.push('roots'); BACK_HORIZON.roots=0.63; WIDE_BACK.roots={f:0.66};
  if(typeof WIDE_PICS!=='undefined') WIDE_PICS.push('backdrop_roots');
  const im=f=>fetchImg('assets/scenes/'+f+'.jpg');
  Object.defineProperty(BACK_IMG,'backdrop_roots',{configurable:true,get(){ return this._r||(this._r=im('heartwood_cavern')); },set(){}});
  Object.defineProperty(BACK_IMG,'backdrop_roots_wide',{configurable:true,get(){ return this._rw||(this._rw=im('heartwood_cavern_wide')); },set(){}}); }

const oniHp=ph=>Math.max(1,Math.round(ONI_HP[ph]*(diff().hp||1)));
const oniOn=()=>!!(B&&B.oni);
/* ---------- starting it ---------- */
/* o: phase (1-6) to begin at; noEnd: no ending after (the test, and measuring); onLose: what a loss does once she's back on her feet */
function oniStart(o){ o=o||{};
  ['onighee','onighee6','roothand','bramblehound'].forEach(enemySheet); bramblesImg();
  const snap={}; G.party.forEach(id=>{ const M=member(id); snap[id]=[M.hp,M.mp]; });
  startBattle({species:'onighee',lv:ONI_LV,x:0,y:0},['onighee']);
  const f=B.foes[0]; f.mad=true;                        /* (no "Furious!" at half HP: its parts are its own) */
  B.oni={f,ph:1,to:0,hums:0,hitR:{},flinch:0,callAt:-9,beat:{},skits:0,head:2,talk:0,skip:0,argued:-9,up:0,upAt:-9,gather:0,gatherAt:-9,holeAt:-9,last:'',atk0:f.atk,def0:f.def,
         snap,noEnd:!!o.noEnd,onLose:o.onLose||null,brT:0,done:null,won:null};
  B.back='roots'; f.maxhp=f.hp=oniHp(1); f.atk=B.oni.atk0*ONI_ATK[1]; backdropImg();
  bLater(()=>sfxAt('onighee_hello',2.2),700);
  oniSheets();
  if(o.phase>1){ oniSet(o.phase); if(ONI_CALLS[o.phase]) oniCall(ONI_CALLS[o.phase]); }
}
/* the looks of every part's moves, fetched as the fight starts (the battle's own list is only the first part's) */
function oniSheets(){ if(!FX2) return; const paint=paintSheets();
  Object.values(ONI_SP).concat(Object.keys(ONI_ADD)).forEach(sp=>PESTS[sp].skills.forEach(sk=>{ const U=fxUse(sheetFor(sk.name,sp)); if(!U) return; sheetImg(U.sheet);
    if(paint.includes(U.sheet)){ const im=SHEET_IMG[U.sheet], go=()=>paintImg(U.sheet); if(im.complete&&im.naturalWidth) go(); else im.addEventListener('load',go,{once:true}); } })); }
/* "Play with me!" as it calls: both heads together, and twisted once it's fought on (a sound of the effect tester's own is left alone) */
function oniCalling(ph){ const U=FX_USE[soundKey('onighee Come Play!')];
  if(U&&U.sfx&&U.sfx.list) U.sfx.list.forEach(x=>{ if(/^play_with_me_\(two_/.test(x.key)) x.key=ph===6?'play_with_me_(two_distorted)':'play_with_me_(two_heads)'; }); }
/* straight to a part, with no change played (the test) */
function oniSet(ph){ const O=B.oni, f=O.f; oniCalling(ph);
  O.ph=ph; O.to=0; f.sp=ONI_SP[ph]; f.atk=O.atk0*ONI_ATK[ph]; f.maxhp=f.hp=ph===5?1:oniHp(ph); f.st={}; f.atkNow=null; O.phRound=B.roundN||0;
  if(ph>=3) enemySheet('onighee8'); if(ph>=5){ O.brT=G.t; fightTrack(ph===6?'boss2':null); } }
/* ---------- what it calls up ---------- */
const oniAdds=live=>B.foes.filter(f=>f.add&&(!live||f.hp>0));
function oniCount(f){ const O=B.oni; if(f&&f.add&&f.hp<=0&&!f.left&&!f.counted){ f.counted=true; O.beat[f.sp]=(O.beat[f.sp]||0)+1; } }
/* L: species; each takes a free place of the two (one beaten is replaced where it stood) and comes up out of the ground; they act from the next round */
function oniCall(L){ const O=B.oni, D=diff(); let n=0; O.callAt=B.roundN||0;
  L.forEach(sp=>{ const live=oniAdds(true); if(live.length>=ONI_ADD_AT.length) return;
    const addN=live.some(f=>f.addN===0)?1:0, P=PESTS[sp], S={hp:P.hp,atk:P.atk,def:P.def,agi:P.agi,xp:0,coin:0}, hp=Math.max(1,Math.round(S.hp*(D.hp||1)));
    const f={sp,lv:PESTS[sp].lv,...S,atk:S.atk*(D.atk||1),maxhp:hp,hp,name:PESTS[sp].name,boss:false,champ:false,add:true,addN,st:{},fade:1,flash:0,shake:0,bornT:G.t};
    let i=B.foes.findIndex(g=>g.add&&g.hp<=0&&g.addN===addN); if(i<0) i=B.foes.findIndex(g=>g.add&&g.hp<=0);
    if(i>=0){ oniCount(B.foes[i]); f.slot=i; B.foes[i]=f; } else { f.slot=B.foes.length; B.foes.push(f); }
    const p=foeSpot(f); burst(p.x,p.y-6,'#4a4038',14,0.13); for(let k=0;k<8;k++) glow({x:p.x+rnd(-22,22),y:p.y-rnd(0,10),vy:-rnd(0.02,0.07),size:rnd(2,3.5),life:rnd(500,900),col:k%2?'#8a7a68':'#5a5468'}); n++; });
  const A=oniAdds(true); A.forEach(f=>{ const same=A.filter(g=>g.sp===f.sp); f.name=PESTS[f.sp].name+(same.length>1?" "+"AB"[same.indexOf(f)]:""); });
  if(n){ foeLines(); quake(2,300); sfx('low_boom',1.2); } return n; }
/* they go (it's cornered, or it's over): no blow, no dust */
function oniAddsGo(){ let n=0; B.foes.forEach(f=>{ if(f.add&&f.hp>0){ f.left=true; f.hp=0; f.goneFx=true; f.st={}; n++; } }); return n; }
/* (each frame: one just called fades in) */
function oniTick(){ if(!oniOn()) return; B.foes.forEach(f=>{ if(f.add&&f.hp>0&&f.fade>0) f.fade=clamp(1-(G.t-f.bornT)/520,0,1); }); }
/* ---------- its turn ---------- */
const oniWeighted=L=>{ let t=L.reduce((a,x)=>a+x[1],0)*Math.random(); for(const x of L){ t-=x[1]; if(t<=0&&x[1]>0) return x[0]; } return L[0][0]; };
function oniPick(f){ const O=B.oni, P=PESTS[f.sp], S=n=>P.skills.find(s=>s.name===n), F=f.st, was=O.last;
  if(O.ph===1){ if(F.hush>0) return P.skills[0];
    return O.skits>=2||O.skits>=1&&Math.random()<0.5?S("Ghee Ghee Ghee!"):S(oniWeighted([["Skitter",3],["Little Hands",2.2],["Tag!",was==="Tag!"?0:2]])); }
  if(O.ph===2){ O.head=O.head===1?2:1;
    if(F.charge) return S("Both At Once");
    if(O.talk){ O.talk=0; return S("No, YOU let go!"); }
    if(F.hush>0) return P.skills[0];
    if(O.head===1&&B.roundN>O.argued+1&&Math.random()<0.6) return S("You let go!");
    return S(oniWeighted([["Yank",3],["Mine!",2.2],["Tug of War",was==="Tug of War"?0:1.8]])); }
  if(O.ph===3){ if(F.hush>0) return P.skills[0];
    const ill=!!(F.venom||F.poison>0||F.burn||F.weak>0||F.blind>0||F.scared>0||F.confuse>0);
    return S(oniWeighted([["Snatch",3],["Hands All Over",3],["Chirr",was==="Chirr"?0:1.5],["Pattycake",was==="Pattycake"?0:1.8],["Shed",ill&&was!=="Shed"?2.5:0],["Come Play!",oniCallW()]])); }
  if(O.ph===4){ if(O.up){ O.up=0; f.fade=0; return S("Drops"); }
    if(F.hush>0) return P.skills[0];
    return S(oniWeighted([["Pounce",3],["Two Bites",2.5],["Spin",was==="Spin"?0:1.5],["Two Giggles",was==="Two Giggles"?0:1.2],["Itsy Bitsy",was==="Itsy Bitsy"?0:2.4],["Cat's Cradle",was==="Cat's Cradle"?0:1.3],["Come Play!",oniCallW()],["Up Into the Roots",B.roundN>(O.phRound||0)&&B.roundN>O.upAt+3?1:0]])); }
  if(O.ph===5){ P.skills[0].pow=ONI_LASH[Math.min(O.hums,ONI_LASH.length-1)]; return P.skills[0]; }
  if(O.gather&&O.gather<B.roundN){ O.gather=0; return S("All Eight At Once"); }
  if(F.hush>0) return P.skills[0];
  const boosted=B.party.some(id=>standing(id)&&(B.guard[id]||B.shell[id]||B.charged[id]||B.regen[id]&&B.regen[id].n>0))||!!B.cover||!!B.soul;
  return S(oniWeighted([["Pounce",3],["Two Bites",2.5],["Itsy Bitsy",was==="Itsy Bitsy"?0:2.4],["Come Play!",oniCallW()],["Don't Let Go",was==="Don't Let Go"?0:1.6],["Right Down the Hole",canGulp()&&B.roundN>O.holeAt+1?1.3:0],
    ["The Hum, Sung Wrong",was==="The Hum, Sung Wrong"?0:boosted?2.2:0.4],["Gathers Itself",!O.gather&&B.roundN>O.gatherAt+2?1.2:0]])); }
/* (Come Play!: only once the last ones are beaten, and not straight after) */
const oniCallW=()=>{ const O=B.oni; return ONI_CALLS[O.ph]&&!oniAdds(true).length&&B.roundN>=O.callAt+ONI_CALL_EVERY?2.2:0; };
function oniTurn(f,orig){ const O=B.oni;
  if(O.done) return;
  if(O.to){ oniChange(O.to); return; }                  /* (a change still owed, by poison or a counter: it takes this turn) */
  if(O.ph===2&&O.skip){ O.skip=0; O.head=O.head===1?2:1; B.log=ONIW.laughing; bLater(nextActor,1300); return; }
  if(O.ph===4&&O.up&&O.up>=B.roundN){ B.log=ONIW.above; bLater(nextActor,1300); return; }
  const sk=oniPick(f); O.last=sk.name; orig(f,sk); }
/* what its own moves do (f, the move, who it's aimed at..., and the battle's own foeHits to hand on to) */
const ONI_DO={
  skit(f,sk,T,ch,cv,sh,hits){ hits(f,sk,T,ch,cv,sh); B.oni.skits++; if(sk.away&&f.hp>0) f.st.away=1; },      /* (a flurry doesn't set it itself) */
  call(f){ const O=B.oni; B.log=oniCall(ONI_CALLS[O.ph]||[])?big(ONIW.called):""; },
  giggle(f,sk,T,ch,cv,sh,hits){ hits(f,sk,T,ch,cv,sh); B.oni.skits=0; },
  argue(f){ const O=B.oni; O.talk=1; O.argued=B.roundN; B.log=big("\"You let go!\""); },
  shed(f){ const F=f.st; ['venom','poison','burn','weak','blind','scared','confuse','sleep','bound','hush'].forEach(k=>{ F[k]=0; }); F.venom=null; F.burn=null; F.guard=1;
    focus(f); for(let i=0;i<14;i++) glow({x:EX+rnd(-40,40),y:EY+rnd(-10,40),vy:rnd(0.02,0.06),vx:rnd(-0.02,0.02),size:rnd(2,4),life:rnd(500,900),col:i%2?'#cfc8b8':'#8a8478'});
    B.log=ONIW.shed; },
  up(f){ const O=B.oni; f.st.away=1; O.up=O.upAt=B.roundN; f.fade=0.985; sfx('whoosh',0.7); B.log=big(ONIW.up); },
  hold(f,sk,T,ch,cv,sh,hits){ const L=B.party.filter(id=>standing(id)&&!has(id,'gulped')).sort(()=>Math.random()-0.5).slice(0,2);
    if(L.length) hits(f,{...sk,kind:'hit'},L,ch,null,null); },
  hole(f){ const O=B.oni, L=B.party.filter(id=>standing(id)&&!has(id,'gulped')); if(!canGulp()||L.length<2){ B.log=""; return; }
    const id=L[ri(0,L.length-1)], s=slotOf(id); O.holeAt=B.roundN; B.gulped={id,f}; (B.st[id]||(B.st[id]={})).gulped=1; B.guard[id]=false;
    pop(ONIW.holePop,s.x,headOf(id)-14,'#cfe0d8',22); burst(s.x,s.y-20,'#4a4a52',14,0.14); quake(3,260); B.log=big(PARTY_INFO[id].name+ONIW.hole); },
  wrong(f,sk,T,ch,cv,sh,hits){ B.party.forEach(id=>{ B.guard[id]=false; B.shell[id]=false; B.charged[id]=false; if(B.regen[id]) B.regen[id].n=0; if(B.bats) B.bats[id]=false; if(B.prowl) B.prowl[id]=false; });
    B.cover=null; B.soul=null; B.shieldAll=false;
    const L=B.party.filter(id=>standing(id)&&!has(id,'gulped')); if(L.length) hits(f,{...sk,kind:'all'},L,ch,null,null); },
  gather(f){ const O=B.oni; O.gather=O.gatherAt=B.roundN; focus(f); for(let i=0;i<12;i++) glow({x:EX+rnd(-50,50),y:EY+40-rnd(0,8),vy:-rnd(0.03,0.07),size:rnd(2.5,4),life:rnd(600,900),col:i%2?'#ff7050':'#ffc070',fin:true}); B.log=big(ONIW.gather); },
};
/* ---------- its changes ---------- */
const ONI_CHANGE={
  2:{say:'apart',snd:"Comes Apart",kind:'split',ms:1900,q:3},
  3:{say:'arms',snd:"More Arms",kind:'grow',ms:2100,q:4},
  4:{say:'legs',snd:"More Legs",kind:'grow',ms:2300,q:6},
  5:{say:'cornered',snd:"Cornered",kind:null,ms:1500,q:0},
  6:{say:'rises',snd:"Gets Back Up",kind:'attack',ms:1700,q:7}};
function oniChange(to){ const O=B.oni, f=O.f, C=ONI_CHANGE[to]; O.to=0; O.ph=to; oniCalling(to); O.phRound=B.roundN||0;
  f.sp=ONI_SP[to]; f.st={roundN:f.st.roundN}; f.fade=0; f.atk=O.atk0*ONI_ATK[to]; f.atkNow=C.kind; O.talk=O.skip=O.up=O.gather=0; O.last='';
  if(to===6){ f.maxhp=f.hp=oniHp(6); O.hums=0; fightTrack('boss2'); }
  if(to===5){ O.brT=G.t; fightTrack(null); if(B.gulped) freeGulped(); if(oniAddsGo()) bLater(()=>{ if(B.oni&&B.oni.ph===5&&!B.oni.done) pop(ONIW.slink,EX,EY-70,'#b8b0c8',16); },900); }
  if(to===3||to===4) enemySheet('onighee8');
  if(to===4) delete ENEMY_SHEET.onighee;               /* (its first sheet isn't wanted again: let it go) */
  B.turn='busy'; B.menu='cmd'; B.tgt=null; B.prep=null; B.camWant={foe:f}; B.log=big(ONIW[C.say]); oniVoice(C.snd); if(C.q) quake(C.q,C.ms*0.8);
  focus(f); if(to!==5) for(let i=0;i<18;i++) glow({x:EX+rnd(-60,60),y:EY+rnd(-30,50),vx:rnd(-0.05,0.05),vy:-rnd(0.01,0.06),size:rnd(2,4.5),life:rnd(600,1200),col:i%3?'#b8b0c8':'#5a5468'});
  anim('enemy',C.ms,()=>{ if(ONI_CALLS[to]&&B.oni&&B.oni.ph===to) oniCall(ONI_CALLS[to]); },{fx:'oni',targets:[],self:true,foe:f});
}
/* hit while it's cornered: it doesn't turn on her at once (the user, Dec 22: one hit by accident did it). The first blow of a round counts, and each
   has its own answer; the ONI_ROUNDS-th is the one that turns it */
function oniFlinch(n){ const O=B.oni, f=O.f; focus(f); f.shake=700; oniVoice(n>1?"Backs Away":"Flinches"); quake(n>1?3:1.6,n>1?420:260);
  pop(n>1?"!!":"!",EX,EY-56,'#e8e0f4',24); B.log=big(ONIW.flinch[Math.min(n,ONIW.flinch.length)-1]); }
/* ---------- humming ---------- */
let ONI_HUM_A=null, ONI_HUM_T=0;
function oniHumPlay(a,z){ try{ if(typeof ASSET_MUS==='undefined'||!ASSET_MUS.sunshine_hum) return; if(!ONI_HUM_A){ ONI_HUM_A=new Audio(ASSET_MUS.sunshine_hum); ONI_HUM_A.preload='auto'; }
    const A=ONI_HUM_A, v=clamp(0.9*volK('fmusic'),0,1); A.pause(); A.currentTime=a; A.volume=v; A.muted=v<=0; const p=A.play(); if(p&&p.catch) p.catch(()=>{});
    clearTimeout(ONI_HUM_T); ONI_HUM_T=setTimeout(()=>{ let k=1; const iv=setInterval(()=>{ k-=0.1; try{ A.volume=Math.max(0,v*k); }catch(e){} if(k<=0){ clearInterval(iv); try{ A.pause(); }catch(e){} } },40); },(z-a)*1000); }catch(e){} }
function oniHum(id){ const O=B.oni, n=O.hums, [a,z]=ONI_HUM_AT[Math.min(n,ONI_HUM_AT.length-1)], len=(z-a)*1000, s=slotOf(id);
  B.turn='busy'; B.menu='cmd'; B.tgt=null; B.log=""; B.camWant={who:id,f:O.f}; oniHumPlay(a,z); duckMusic(len/1000+0.4);
  for(let i=0;i<10;i++) bLater(()=>{ if(B&&B.pops) glow({x:s.x+14,y:headOf(id)+18,vx:rnd(0.03,0.09),vy:-rnd(0.01,0.04),size:rnd(2.5,4),life:rnd(900,1500),col:i%2?'#ffe9a8':'#fff8e0'}); },i*220);
  anim('meditate',Math.min(len,3200),()=>{ O.hums++; O.hummed=B.roundN; B.guard[id]=true; focus(O.f);
    for(let i=0;i<10;i++) glow({x:EX+rnd(-50,50),y:EY+rnd(0,50),vy:-rnd(0.02,0.05),size:rnd(2,3.5),life:rnd(700,1200),col:'#ffe9a8',fin:true});
    B.log=big(ONIW.hums[Math.min(n,ONIW.hums.length-1)]); if(O.hums>=ONI_HUMS) O.won='hum'; },{hitK:0.75});
}
/* ---------- its ends ---------- */
function oniEnd(how){ const O=B.oni, f=O.f; if(O.done) return; O.done=how; O.won=null; O.to=0;
  B.turn='busy'; B.menu='cmd'; B.tgt=null; B.order=[]; B.camWant={foe:f}; if(B.gulped) freeGulped(); oniAdds().forEach(oniCount); oniAddsGo();
  f.hp=1; f.maxhp=Math.max(1,f.maxhp); f.sp='onighee8c'; f.st={}; f.fade=0; f.atkNow=null;
  if(how==='hum'){ oniVoice("Stops"); B.log=big(ONIW.stops); } else { fightTrack(null); quake(3,500); B.log=big(ONIW.falls); }
  bLater(oniLeave,how==='hum'?4800:ONI_SILENCE);
}
function oniLeave(){ const O=B.oni, how=O.done, xp=Math.round(PESTS.onighee.xp*(1+partyPerk('xp'))*(diff().xp||1));
  { const a=AC; AC=null; try{ everyone().forEach(id=>addXpTo(id,xp)); } finally{ AC=a; } }      /* (quietly: no level-up notes into that silence; the level-up screens wait till she's back in the world) */
  /* (every form of it goes in the Bestiary, and whatever it called that was beaten) */
  ['onighee','onighee2','onighee6','onighee8'].forEach(k=>{ G.lore.beat[k]=(G.lore.beat[k]||0)+1; }); for(const k in O.beat) G.lore.beat[k]=(G.lore.beat[k]||0)+O.beat[k];
  /* (whoever's down is back on their feet for what comes next) */
  G.party.forEach(id=>{ const M=member(id); if(!(M.hp>0)) M.hp=1; });
  B=null; oniCmds(); releaseSheets(); ['onighee','onighee6','roothand','bramblehound'].forEach(k=>delete ENEMY_SHEET[k]); ONI_RESULT=how;
  if(O.noEnd){ G.scene='world'; setMusic(areaMusic()); return; }
  oniEnding(how);
}
let ONI_RESULT=null;
/* into the ending: her line's been said already; won by force, a longer silence first */
function oniEnding(how){ const t=ENDW.tired; ENDW.tired=how==='force'?[{wait:ONI_QUIET}]:[]; try{ endingStart(); } finally{ ENDW.tired=t; } }
function oniLost(){ if(ONIW.lost) say(ONIW.lost); }
/* ---------- Hum, in Kaitlyn's commands once it's cornered ---------- */
function oniCmds(){ const want=oniOn()&&B.oni.ph>=5&&!B.oni.done&&B.party[B.act]==='kaitlyn', i=CMDS.indexOf('hum');
  if(want&&i<0) CMDS.unshift('hum'); else if(!want&&i>=0) CMDS.splice(i,1); }
/* ---------- over the field: the brambles that close in round it when it's cornered, loosening as she hums ---------- */
const ONI_BRAMBLES=[['arch left',-90,8,128,0.3,false],['thicket',98,4,112,1.7,false],['shoots',-44,24,50,2.9,false],['hedge',34,28,54,4.1,true],['creeper',-104,30,42,5.3,false]];
/* (on a tall screen she stands right beside it: the tall pieces go behind it, only low ones between them) */
const ONI_BRAMBLES_TALL=[['arch left',100,4,118,0.3,true],['thicket',58,8,64,1.7,false],['shoots',-70,24,40,2.9,false],['hedge',6,30,44,4.1,true],['creeper',-84,32,32,5.3,false]];
function oniOver(c){ const O=B.oni; if(!O||O.ph<5||!bramblesImg()) return; const p=foeSpot(O.f), grow=clamp((G.t-O.brT)/1100,0,1), g=grow*grow*(3-2*grow);
  O.loose=(O.loose||0)+((O.hums/ONI_HUMS)-(O.loose||0))*0.04; const L=O.ph===6?Math.max(O.loose,0.55):O.loose, a=(1-0.72*L)*(O.done==='hum'?0.5:1);
  c.save(); if(WIDE) c.translate(sideX(),0);          /* (drawWeather is drawn across a wide screen: back to the column's own places) */
  (WIDE?ONI_BRAMBLES:ONI_BRAMBLES_TALL).forEach(([n,dx,dy,h,ph,flip])=>drawBrambles(c,{n,h:h*p.s*g*(1-0.3*L),ph,s:0.012,flip},p.x+dx*p.s*(1+0.45*L),p.y+dy*p.s,a*g)); c.restore(); }

/* ================= fitted round the battle's own functions ================= */
{ const turn=foeTurn; foeTurn=function(f,force){ return !oniOn()||B.oni.f!==f||force?turn(f,force):oniTurn(f,turn); };
  const hits=foeHits; foeHits=function(f,sk,T,ch,cv,sh){ const h=oniOn()&&sk&&sk.oni&&ONI_DO[sk.oni]; return h?h(f,sk,T,ch,cv,sh,hits):hits(f,sk,T,ch,cv,sh); };
  const up=getsUp; getsUp=function(f){ const O=oniOn()&&B.oni; if(!O||O.f!==f) return up(f); if(f.hp>0||O.done) return false;
    if(O.ph<4){ O.to=O.ph+1; f.maxhp=f.hp=oniHp(O.to); return true; }
    if(O.ph===4){ O.to=5; f.maxhp=f.hp=1; return true; }
    if(O.ph===5){ f.hp=1; return true; }
    return false; };
  const hit=hitFoe; hitFoe=function(f,dmg,label){ const O=oniOn()&&B.oni, ph=O&&O.ph, r=hit(f,dmg,label);
    if(O&&O.f===f&&r>0&&B.turn!=='enemy'&&!O.done&&!O.to){
      if(ph===2&&O.talk){ O.talk=0; O.skip=1; focus(f); pop(ONIW.laughs,EX,EY-48,'#e8e0f4',20); oniVoice("Laughs"); }
      if(ph===5&&!O.hitR[B.roundN]){ O.hitR[B.roundN]=1; const n=Object.keys(O.hitR).length; if(n>=ONI_ROUNDS) O.to=6; else O.flinch=n; } }
    if(O&&O.f===f&&ph===6&&f.hp<=0&&!O.done&&oniAdds(true).length){ oniAdds().forEach(oniCount); oniAddsGo(); if(typeof startFinisher==='function') startFinisher(f); }      /* (it's down: what it called goes with it) */
    return r; };
  /* (it stands where it would by itself, whoever's been called; they stand before it) */
  const spot=foeSpot; foeSpot=function(f){ const O=oniOn()&&B.oni; if(!O) return spot(f);
    const [x0,y0]=foeForm(1)[0];
    if(!f.add) return {x:x0,y:fieldY(y0),s:foeSize(f.sp,y0),lift:0};
    const [dx,dy]=(WIDE?ONI_ADD_AT_WIDE:ONI_ADD_AT)[f.addN||0], y=y0+dy; return {x:x0+dx,y:fieldY(y),s:foeSize(f.sp,y),lift:0}; };
  const after=afterAction; afterAction=function(){ const O=B&&!B.over&&B.oni; if(O){ if(O.done) return; if(!(B.pending>0)){ if(O.won){ oniEnd(O.won); return; } if(O.to){ oniChange(O.to); return; } if(O.flinch){ const n=O.flinch; O.flinch=0; oniFlinch(n); } } } return after(); };
  const next=nextActor; nextActor=function(){ const O=oniOn()&&B.oni; if(O&&O.done) return;
    if(O&&!B.over&&O.ph===6&&O.f.hp<=0){ oniAdds().forEach(oniCount); oniAddsGo(); }          /* (it fell to venom or the like: what it called goes too) */
    return next(); };
  const win=winFight; winFight=function(){ const O=oniOn()&&B.oni; if(!O||B.over) return win(); if(O.done) return; const f=O.f;
    if(O.ph<6){ if(f.hp<=0) getsUp(f); if(O.to) oniChange(O.to); else bLater(nextActor,600); return; }
    oniEnd('force'); };
  const end=endBattle; endBattle=function(){ const O=oniOn()&&B.oni; if(!O) return end();
    if(B.over!=='lose'){ B.oni=null; oniCmds(); return end(); }
    for(const id in O.snap){ const M=member(id); if(M){ M.hp=O.snap[id][0]; M.mp=O.snap[id][1]; } }
    B=null; oniCmds(); releaseSheets(); ['roothand','bramblehound'].forEach(k=>delete ENEMY_SHEET[k]); ONI_RESULT='lost'; G.scene='world'; setMusic(areaMusic()); (O.onLose||oniLost)(); };
  const st=startTurn; startTurn=function(){ oniCmds(); return st(); };
  const cn=cmdName; cmdName=function(c,id){ return c==='hum'?ONIW.humInfo[0]:cn(c,id); };
  const cu=cmdUsable; cmdUsable=function(c,id){ return c==='hum'?true:cu(c,id); };
  const ci=cmdInfo; cmdInfo=function(c,id){ return c==='hum'?ONIW.humInfo:ci(c,id); };
  const pc=pickCmd; pickCmd=function(c){ return c==='hum'?plan({kind:'hum'}):pc(c); };
  const rp=runPlan; runPlan=function(id){ const P=B&&B.plan&&B.plan[id]; if(P&&P.kind==='hum'){ delete B.plan[id]; if(oniOn()&&!B.oni.done) oniHum(id); else bLater(nextActor,150); return; } return rp(id); };
  const fg=freeGulped; freeGulped=function(){ const g=B&&B.gulped; if(!g||!oniOn()) return fg(); B.gulped=null; if(B.st[g.id]) B.st[g.id].gulped=0;
    const s=slotOf(g.id); pop(ONIW.backPop,s.x,headOf(g.id),'#cfe0d8',20); burst(s.x,s.y-30,'#6a6a72',12,0.12); sfx('whoosh',0.5); };
  const mt=memberTicks; memberTicks=function(id){ const r=mt(id); return oniOn()&&typeof r==='string'&&/spat back out/.test(r)?big(PARTY_INFO[id].name+ONIW.climbs):r; };
  /* (under the Heartwood: no hour's light, no weather, no petals) */
  const cave=()=>oniOn()&&G.scene==='battle';
  const tb=tintBand; tintBand=function(...a){ if(cave()) return; return tb(...a); };
  const dw=drawWeather; drawWeather=function(c,...a){ if(cave()){ oniTick(); oniOver(c); return; } return dw(c,...a); };
  const bl=backdropLife; backdropLife=function(...a){ if(cave()) return; return bl(...a); };
  /* the ending's creature is the spider now: cornered and shivering; as the song reaches it it sinks down to rest; where the harmony comes in
     it comes apart down the middle into two halves, each a head, two arms and two legs, and they settle into two children (51-ending.js sets
     o.calmTo and o.splitTo). Its first pictures are only till the spider's sheet has loaded */
  const od=drawOnighee; drawOnighee=function(x,y,o){ const sp='onighee8'; if(!(enemySheet(sp)&&enemyAnim(sp,'settle')&&enemyAnim(sp,'calm split'))) return od(x,y,o);
    const k=o.split>0.02||o.splitTo?'split':o.calmTo>=1?'calm':'cornered'; if(o.k8!==k){ o.k8=k; o.t8=G.t; }
    const t=G.t-o.t8, n=q=>ENEMY_ANIM[sp][q].f.length, at=q=>t*enemyFps(sp,q)/1000; let pose, small=0;      /* (small: the two children end up child-sized) */
    if(k==='cornered') pose={kind:'cornered',t};
    else if(k==='calm') pose={kind:'calm',f:Math.min(n('calm')-1,at('calm'))};
    else { const i=at('calm split'), n1=n('calm split'); const j=(t-n1*1000/enemyFps(sp,'calm split'))*enemyFps(sp,'settle')/1000; pose=i<n1?{kind:'calm split',f:i}:{kind:'settle',f:Math.min(n('settle')-1,j)}; if(i>=n1){ const q=clamp(j/n('settle'),0,1); small=q*q*(3-2*q); } }
    const shiver=k==='cornered'?(1-o.calm)*Math.sin(G.t/31)*0.7:0, br=k==='calm'?1+Math.sin(G.t/900)*0.012:1;
    b.save(); b.globalAlpha=o.a*0.4; b.fillStyle='#05070a'; b.beginPath(); b.ellipse(x+8,y,58,8,0,0,TAU); b.fill(); b.globalAlpha=o.a;
    b.translate(x+10+shiver,y); b.scale(1,br); drawEnemyArt(b,sp,0,0,0.62*(1-0.3*small),pose); b.restore(); };
  const es=endingStart; endingStart=function(...a){ enemySheet('onighee8'); return es(...a); };
}
/* ---------- trying it ---------- */
const ONI_URL=/[?&]onighee\b(?:=(\w+))?/.exec(location.search);
const ONI_PARTS={one:1,two:2,six:3,eight:4,cornered:5,fight:6};
function onigheeTest(part,lv,ending){ if(typeof TEST_URL!=='undefined'&&!TEST_URL&&!/alltest|partytest|fxtest/.test(location.search)) return 'only in ?alltest or ?partytest';
  if(B) return 'a fight is on';
  const ph=clamp(+part||ONI_PARTS[part]||1,1,6);
  if(lv||/[?&]alltest/.test(location.search)&&!/[?&]lv=/.test(location.search)) everythingTest(lv||ONI_LV);
  oniTestParty();
  G.party.forEach(id=>{ const M=member(id); M.maxhp=statOf(id,'hp'); M.hp=M.maxhp; M.mp=id==='kaitlyn'?maxMp():memberMaxMp(id); });
  G.indoors=false; G.area='garden'; G.scene='world'; oniStart({phase:ph,noEnd:ending===false});
  return "The Onighee, part "+ph; }
/* the party as it would be by then, so a test is an honest one (the user, Dec 22: theirs had nothing on and no trees grown): all but the last two of the
   Heartwood's roots, every Sprout spent on their trees, and the best of the gear on (Optimize's picks) */
function oniTestParty(){ const quiet=f=>{ const s=say, a=sfxAt; say=()=>{}; sfxAt=()=>0; try{ f(); } finally{ say=s; sfxAt=a; } };
  { const R=hwRoots(), N=hwRootNodes(), most=N.length-2; for(let go=true;go;){ go=false; for(const x of N){ if(Object.keys(R).length>=most) break; if(!hwWhyNot(x)){ R[x.id]=1; HW_V++; go=true; } } } }
  G.party.forEach(id=>{ if(!TREES[id]) return; for(let go=true;go;){ go=false; for(const x of treeNodes(id)) if(!whyNot(id,x)){ treeOf(id)[x.id]=1; TREE_V++; go=true; } } });
  quiet(()=>G.party.forEach(id=>{ try{ optimizeGear(id); }catch(e){} })); G.party.forEach(id=>refitMember(id)); }
if(ONI_URL){ const iv=setInterval(()=>{ try{ if(typeof G!=='undefined'&&G&&G.scene==='world'&&!B&&assetsReady>=5&&areaReady()&&!openingOn()){ clearInterval(iv); onigheeTest(ONI_URL[1]||1); } }catch(e){} },500); }
