/* ================================================================
   DRACULA in the party (Dec 20, 2026; who he is: drafts/story-bible.md, section 3)
   The sixth friend, in the reserves once the Heart Collector's beaten. He hits hard and drains HP into himself, and can't heal
   anyone else. Nothing in the game makes him join yet (joinDracula is what the story should call); to try him: ?alltest (he's at home,
   swap him in on the Party page), or ?alltest&dracula, where he starts in Tex's place. In the console, draculaTest(n) starts a fight with
   n pests.
   He's drawn with stand-in pictures until his own are made: Kaitlyn's, recoloured (tools/build_dracula.py, js/data/dracula.js).
   What his skills do beyond what the others' can (useSkill, 12-battle.js): drain (he gets that share of the damage back), sureHit
   (nothing dodges it), bats (until his next turn half of what's aimed at him misses), hpCost (a share of his max HP instead of MP).
   ================================================================ */
PARTY_INFO.dracula={name:"Dracula",skills:"Skills",attack:"Nyltiak Slash",pow:0.75,crit:0.05,role:"Retired count · a fast blade and a slow apology · would like you to tremble, please",
  base:{hp:32,mp:13,str:9,agi:8,def:4,int:8,luk:4},grow:{hp:5.4,mp:1.7,str:2.3,agi:1.5,def:1.2,int:2,luk:0.8}};
BORN_NAMES.dracula="Dracula"; SPEAKER.dracula={name:"Dracula",col:'#ff9aa8'}; TALK_VOICE.dracula=[170,'sawtooth'];
PARTY_ART.dracula=DRACULA_ART; if(typeof PARTY_PORTRAITS!=='undefined') PARTY_PORTRAITS.push('dracula','dracula-grin','dracula-amazed','dracula-sad');
MEMBER_CLASS.dracula="Count Emeritus"; READY_MS.dracula=110; SPELL_COL.dracula=['#b0203c','#ffb0a0']; ATTACK_MARK.dracula='nyltiak'; ATTACK_SOUND.dracula='sword'; MARK_MS.nyltiak=460;
CUTIN_COL.dracula=['#1a0810','#7a1830','#ffc0b0']; PORT_COL.dracula=['#c8a8b4','#2c0c18']; PORT_Z.dracula=1.1;
OPT_STATS.dracula={str:1.5,int:1.1,def:0.9,agi:0.6,luk:0.4,mp:0.3,hp:0.35}; OPT_TWIN.dracula=14;
ALLY_SKILLS.dracula=[
  {id:'snack',   name:"Midnight Snack", lv:1, mp:4, pow:1.1, stat:'str', drain:0.5,
   desc:"Just a nibble. One foe, power x1.1 from Strength, and he gets back half of it as HP."},
  {id:'behind',  name:"Behind You",     lv:4, mp:6, pow:1.5, stat:'str', sureHit:true, crit:0.2, pose:'attack',
   desc:"He's gone. Then he isn't. One foe, power x1.5 from Strength. It can't be dodged, and it's often a critical hit."},
  {id:'bats',    name:"Cloud of Bats",  lv:6, mp:6, pecks:4, pow:0.5, stat:'str', full:true, bats:true,
   desc:"He comes apart, squeaking. Four hits at random foes, power x0.5 each from Strength, and half of what's aimed at him misses until his next turn."},
  {id:'hellfire',name:"Hellfire",       lv:8, mp:8, pecks:3, pow:0.85, stat:'int', full:true, sureHit:true,
   desc:"Out from under the cape, very hot. Three fireballs at random foes, power x0.85 each from Intelligence."},
  {id:'entrance',name:"Dramatic Entrance",lv:9, mp:4, scareAll:0.6, weakAll:0.3,
   desc:"The cape. The thunder. The pause. Each foe may be scared (60%) and weakened (30%). Some are only impressed."},
  {id:'sunair',  name:"Sun and Air",    lv:11,mp:11, pow:1.15, all:true,
   desc:"Wind and fire, round and round. Every foe, power x1.15. He's very proud of it. Don't ask about the name."},
  {id:'soulsteal',name:"Soul Steal",    lv:13,mp:12, pow:0.8, all:true, drain:0.35,
   desc:"A little light out of everyone. Every foe, power x0.8, and he gets back a third of it all as HP."},
  {id:'inferno', name:"Dark Inferno",   lv:14,mp:0, hpCost:0.25, pow:1.7, all:true,
   desc:"His very biggest. Every foe, power x1.7. It costs a quarter of his own HP, so he'll be peckish after."},
];
FXW.drain=v=>"+"+P100(v)+" HP drained";
TREES.dracula={branches:[
    {name:"the Blade",col:'#a8c0ff',nodes:[tn("Fencing Lessons",{str:3}),tn("Straight Edge",{crit:0.06},'bloom',"Four hundred years of practice. On and off."),tn("Good Posture",{agi:3}),tn("Nyltiak",{str:5,crit:0.08},'fruit',"It is how these things are done.")]},
    {name:"the Night",col:'#c0a0ff',nodes:[tn("Night Person",{night:0.08}),tn("Mist",{dodge:0.06},'bloom',"Now you see him. You were meant to."),tn("The Cape",{def:3}),tn("Moonrise",{night:0.17,dodge:0.06},'fruit',"He does his best work after supper.")]},
    {name:"the Table",col:'#ffb0a0',nodes:[tn("Appetite",{hp:8}),tn("Second Helping",{drain:0.1},'bloom',"He was told it's polite."),tn("Old Vintage",{mp:8}),tn("Bottomless",{drain:0.15,immune:['sleep']},'fruit',"He can't remember the last time he was full.")]}],
  roots:[{name:"Grit",nodes:[tn("Old Bones",{hp:8}),tn("Lined Cape",{def:2}),tn("Deep Breath",{hp:10},'leaf',"(Out of habit.)")]},
    {name:"Spirit",nodes:[tn("Quiet Crypt",{mp:6}),tn("Clear Head",{int:2}),tn("Wellspring",{mp:8})]},
    {name:"Footing",nodes:[tn("Light on His Feet",{agi:2}),tn("Lucky Charm",{luk:2}),tn("Nimble",{dodge:0.04})]}]};
/* his sword: the same name as somebody's, backwards: hers, whatever she's called (reversedName, from applyNames) */
EQUIP.nyltiak={name:"Nyltiak",pic:'nyltiak',slot:'weapon',who:['dracula'],desc:"A straight, narrow blade that leaves blue fire behind it. The name sounds familiar. +9 Strength, +2 Agility.",own:()=>!!(G.allies&&G.allies.dracula),stats:{str:9,agi:2}};

const reversedName=()=>[...(PARTY_INFO.kaitlyn.name||"Kaitlyn").trim().toLowerCase()].reverse().join('').replace(/(^|[ -])(\S)/g,(m,a,c)=>a+c.toUpperCase());
{ const named=applyNames, node=TREES.dracula.branches[0].nodes[3];
  applyNames=function(){ named(); const n=reversedName(); EQUIP.nyltiak.name=node.name=n; PARTY_INFO.dracula.attack=n+" Slash"; KEY_AS[n+" Slash"]="Nyltiak Slash"; }; applyNames(); }
const joinDracula=lv=>{ const first=!G.allies.dracula; joinParty('dracula',lv||Math.max(...G.party.map(id=>member(id).lv))); if(first){ equipOf('dracula').weapon='nyltiak'; refitMember('dracula'); } };
/* ?alltest: he's there with everything else (everythingTest, 12-battle.js) */
{ const all=everythingTest; everythingTest=function(lv){ const r=all.apply(this,arguments); joinDracula(lv||G.player.lv); G.allies.dracula.hp=G.allies.dracula.maxhp; G.allies.dracula.mp=memberMaxMp('dracula');
    if(/[?&]dracula\b/.test(location.search)){ G.slots=G.slots.map(id=>id==='tex'?'dracula':id); G.party=G.slots.slice(); partySlots(); } return r; }; }
function draculaTest(n){ if(!ALL_TEST) return "Open the game with ?alltest&dracula first."; startBattle({species:'wolf',lv:pestLevel('wolf'),x:0,y:0},['wolf','owl','toadstool','badger','turkey'].slice(0,clamp(n||3,1,5))); }

/* his own sheet (a frame with a fifth number is in it: partyFrame, 12-battle.js) */
let IMG_DRACULA=null; function draculaImg(){ if(!IMG_DRACULA){ IMG_DRACULA=new Image(); IMG_DRACULA.src='assets/sprites/dracula.webp'; } return IMG_DRACULA.complete&&IMG_DRACULA.naturalWidth?IMG_DRACULA:null; }

/* ---------- how his blows look ---------- */
/* the Nyltiak: one fast, straight cut, and blue fire left hanging along it (drawMarks; a clock of its own, M.t) */
function drawNyltiak(M,x,y,s,out){
  const cut=easeOut(M.t/90), L=46*s, a=-0.16, ca=Math.cos(a), sa=Math.sin(a), at=u=>[x+(-L+u*2*L)*ca,y+(-L+u*2*L)*sa], P=[]; for(let j=0;j<=14;j++) P.push(at(j/14*cut));
  glowPath(P,'#3a6aff',7*s*out,0.55*out); glowPath(P,'#a8d0ff',2.6*s*out,out); if(M.t<160) glowPath(P,'#ffffff',1.2*s,1);
  if(M.t<260&&Math.random()<0.8) for(let i=0;i<2;i++){ const [px_,py_]=at(Math.random()*cut); glow({x:px_,y:py_,vx:rnd(-0.01,0.02),vy:-rnd(0.03,0.08),size:rnd(3,6)*s,life:rnd(260,520),col:i?'#4a80ff':'#9ac8ff',a:0.8,fin:true}); }
}
