/* ================================================================
   GEAR IN TIERS (Jan 1, 2027; the table, what was wrong before it, and why each is where it is: drafts/gear-tiers-draft.md, with the user's answers)
   Every piece of gear has a tier, shown as little leaves (drawTier): 1 Seed and Sprout, 2 Sapling, 3 Young, 4 Young to Great, 5 Great to Ancient, the best there
   is but for the ultimates; 'u' (a gold blossom) ultimate, from a quest or a game; 's' (a clover) one of a kind, which does something nothing else does.
   Two of the same tier are side-grades. Tiny One has no tier 1, Tex no tier 1 or 2: they join too late for it.
     GT          key: [tier, {what's different from where the piece is written: stats, perks, desc, cost, slot, who, name, pic}]
     GT_NEW      new pieces     GT_CRAFTS  how Sister Colette makes them (and the ones found as directions)
     GT_RETIRED  nobody sells these any more; whoever has one keeps it
     GT_CERTAIN  a rare find that always turns up by that many of that pest beaten: {pest: how many}
   Directions (rcp_<make>) are a key item found where the piece itself used to be: with them, Sister Colette can make it whether or not Kaitlyn's seen what it
   takes, and they're gone once it's made. Nobody who already has the piece needs them.
   Nothing anybody owns gets weaker, but for the Iridescent Shell, which was a shell for Tex and is a pin for anybody now.
   ================================================================ */
FLUTE_INFO.driftflute={name:"Driftwood Flute",stats:{int:18,mp:12},body:'#d8d0c0',hi:'#fffaf0',dark:'#8a8272'};
Object.assign(FLUTE_INFO.boneflute.stats,{int:22,mp:12});
FLUTE_RANK.splice(FLUTE_RANK.indexOf('boneflute'),0,'driftflute');
const GT={
  /* ---------- Kaitlyn ---------- */
  recorder:[1],silver:[1],fife:[1],dizi:[2],rosewood:[3],muramatsu:['u'],
  boneflute:[5,{desc:"Older than the village. Older than the church. Every note of her songs that lands heals the party a little. +22 Intelligence, +12 max MP."}],
  flannel:[1],redflannel:[1],slicker:[1],cardigan:[1],overalls:[1],owlcloak:[3],sundress:['s'],saltyshirt:['s'],
  heronshawl:[1,{stats:{def:5,agi:4,int:4},desc:"Blue-grey, and still as water. +5 Defense, +4 Agility, +4 Intelligence."}],
  mourningveil:[4,{stats:{def:16},desc:"Somebody wore this for a very long time. +16 Defense, and nobody in the party can be Scared or Bound."}],
  nightbloom:['u',{def:18}],
  metronome:[1],kickers:[1],seaglasschime:[1],sunglasses:[1],legwarmers:[2],tinyfiddle:[3],fireflylantern:[3],ivyskin:[3],inkpot:[4],gatorguards:[4],moonchoker:[5],polish:['s'],tinymetronome:['s'],stillwater:['s'],
  /* ---------- Dizzy ---------- */
  dogdentures:[1],redcollar:[1],
  /* ---------- Ivy ---------- */
  fangcaps:[1],venomcaps:[1],tuskcaps:[2],badgerfangs:[3],cottonmouthfang:[4],twinfangs:[4],blackthornfang:[5],
  silverfang:[3,{stats:{str:11,luk:3},desc:"A wolf's silver fang, fitted for Ivy. +11 Strength, +3 Luck."}],
  copperheadfang:[3,{stats:{str:10},desc:"Her rival's fang, fitted for Ivy. +10 Strength, and her venom does 50% more."}],
  mosswrap:[1],woolcozy:[2],mossshawl:[4],barksleeve:[5],
  shedsilk:[3,{stats:{def:9,agi:5},desc:"Her old skin, taken in at the waist. She doesn't have a waist. +9 Defense, +5 Agility."}],
  iguanacrest:[4,{stats:{def:14},desc:"Bite her and find out. +14 Defense, and blows on her hurt whoever struck."}],
  eelsheath:[4,{stats:{def:15,agi:8},perks:{dodge:0.1},desc:"Nothing gets a grip on her. +15 Defense, +8 Agility, and a 10% chance to dodge."}],
  fangpolish:[1],ouroborosring:[5],rattlecharm:['s'],heatrock:['s'],
  /* ---------- Tiny One ---------- */
  tinwhistle:[2],bosunwhistle:[4],dawnwhistle:[5],brasswhistle:[1],reedwhistle:[1],acorncap:[1],
  hornwhistle:[2,{stats:{int:10,mp:6},desc:"It carries from one side of the mountain to the other. +10 Intelligence, +6 max MP."}],
  clayocarina:[4,{stats:{int:17,mp:8},desc:"Sea-cave clay, and it sounds like it. +17 Intelligence, +8 max MP."}],
  frigatepipe:[4,{stats:{int:22,agi:6},desc:"A wing bone, and it remembers the wind. +22 Intelligence, +6 Agility."}],
  silkcape:[2,{stats:{def:5,mp:8},desc:"Spun from a silk cocoon. +5 Defense, +8 max MP."}],
  thimblehelmet:[2,{stats:{def:6,luk:3},desc:"Steel. Dimpled. Fearsome. +6 Defense, +3 Luck."}],
  owlmantle:[3],mothcloak:[5],
  pirateplume:[4,{stats:{def:14,agi:6},desc:"A hat with more feather than bird under it. +14 Defense, +6 Agility."}],
  bell:[2,{cost:900,stats:{mp:6},perks:{heal:0.12},desc:"His Tweet and healing songs heal 12% more. +6 max MP."}],
  tuningfork:[2],nightsongs:[3],hummingbirdfeather:['s'],chuckswill:['s'],
  /* ---------- Tituba ---------- */
  clawtips:[1],ghostlyclaw:[1],tuskclaws:[2],gatorgauntlets:[4],thornclaws:[5],excalipaw:['u'],stickypaws:['s'],
  shadowclaw:[3,{stats:{str:12,agi:4},desc:"A black claw wrapped in shadow. +12 Strength, +4 Agility."}],
  morayclaws:[4,{stats:{str:18},desc:"Forty needles, five to a toe. +18 Strength."}],
  ribbon:[1],jaguarmantle:[3],tricorn:[4],velvetcape:[5],mask:['s'],
  hoodie:[2,{cost:1600,stats:{def:5,agi:5},desc:"A tiny black hoodie with ear holes. +5 Defense, +5 Agility, and her steals work more often."}],
  catnip:[1],moonstone:[1],silentcollar:[3],yarnball:['s'],
  /* ---------- Tex ---------- */
  dentures:[3,{cost:3800,stats:{str:11},desc:"Someone's old wooden false teeth. They still bite. +11 Strength, and pests go for him more."}],mossshell:[1],
  gavel:[3,{stats:{str:12},desc:"Order in the garden! +12 Strength, and his plain hits sometimes Bind a pest."}],
  antlerclub:[3],gatortooth:[4],ironwoodknot:[5],
  velvetantler:[3,{stats:{str:14},desc:"A moose's fuzzy antler to butt with. +14 Strength."}],
  reflexhammer:[3,{stats:{str:15},perks:{bind:0.15},desc:"A little rubber hammer. In the right jaws it's a big one. +15 Strength, and his bite may Bind."}],
  shellplates:[3,{stats:{def:9,hp:28},desc:"A shell for his shell. +9 Defense, +28 max HP."}],
  scutecover:[3],barnacleshell:[4],
  mossblanket:[3,{stats:{def:10,hp:20},perks:{regen:0.02},desc:"A hundred years of moss, off somebody else's shell. +10 Defense, +20 max HP, and he mends 2% of it each turn."}],
  oldsnapper:[3,{stats:{def:11,hp:26},desc:"An old snapper's ridged shell, worn over his own. +11 Defense, +26 max HP."}],
  sunstone:[3,{cost:2200,stats:{def:5},perks:{regen:0.04},desc:"+5 Defense, and he mends 4% of his max HP at the start of each of his turns."}],
  shellpolish:['s',{cost:1800,perks:{guard:0.25},desc:"He takes 25% less while covering someone. You can see your face in him."}],
  riverstone:[4],oldspectacles:[5],pocketwatch:['s'],
  /* ---------- Dracula ---------- */
  muramasa:[5],crissaegrim:['u'],smokingjacket:[4],signetring:[4],emptymirror:['s'],
  nyltiak:[4,{stats:{str:21,agi:4},desc:"A straight, narrow blade that leaves blue fire behind it. The name sounds familiar. +21 Strength, +4 Agility."}],
  batcape:[4,{name:"Bat-Wing Coat",stats:{def:18,agi:8},perks:{dodge:0.08},desc:"He says it's a bit much. He hasn't taken it off. +18 Defense, +8 Agility, and an 8% chance to dodge."}],
  twilightcloak:[5,{name:"Twilight Coat"}],
  /* ---------- anyone ---------- */
  leadapron:['s',{stats:{def:7,agi:-1},desc:"Doc insists. +7 Defense, -1 Agility, and no Poison gets through it."}],
  scalecharm:[1],scarf:[1],clover:[1],lostring:[1],buttonbracelet:[1],locket:[1],pearlearring:[1],sunhat:[1],jellycharm:[1],sanddollarpendant:[1],
  irishell:[1,{slot:'acc',who:null,stats:{def:3,int:3},desc:"A beetle's shimmering shell, on a pin. +3 Defense, +3 Intelligence."}],
  crabcrown:[2],whittledcharm:[3],batears:[3],graveposy:[3],clawcharm:[3],citronella:[3],dilloshield:[3],lanterncharm:[3],lawnchair:[4],fourleaf:[4],kathearring:[5],pineapplebelt:[5],
  sunnecklace:['s'],coinpurse:['s'],cloth:['s'],spoon:['s'],collar:['s'],mtnbell:['s'],toetag:['s'],wishbone:['s'],couchbell:['s'],moonfeather:['s'],sunrosette:['s'],orangetooth:['s'],bouncyball:['s'],leafcrown:['s'],blurryphoto:['s'],
  palmettocharm:['s'],twincharm:['s'],spyglass:['s'],sharktooth:['s'],
  stethoscope:['s',{perks:{crit:0.12,rare:0.25},desc:"You can hear just where it'll hurt, and what's in its pockets. +12% critical hit chance, and rare finds turn up 25% more often."}]};
const GT_RETIRED=['brasswhistle','reedwhistle','acorncap','mossshell'];
/* [key, tier, name, slot, whose, words, stats, perks, value, colour, the find's words] */
const GT_NEW=[
  ['smokyponcho',2,"Smoky Mountain Poncho",'clothes','kaitlyn',"It smells of goat when it rains. It rains a lot up there. +6 Defense, +5 Intelligence, +10 max HP.",{def:6,int:5,hp:10},null,190,'#7a9ab8',"Every stripe's a ridge. She put them in the right order."],
  ['driftflute',4,"Driftwood Flute",'weapon','kaitlyn',"It was a tree, and then a ship, and then a very long swim. +18 Intelligence, +12 max MP.",FLUTE_INFO.driftflute.stats,null,680,'#d8d0c0',"Smooth as a shell. The sea did most of the work."],
  ['rootcardigan',5,"Root-Knit Cardigan",'clothes','kaitlyn',"Nobody knitted it. It was warm when she found it. +19 Defense, +6 Intelligence, +12 max MP.",{def:19,int:6,mp:12},null,760,'#7a5a34',"It's put out a new leaf since this morning."],
  ['turkeycall',3,"Turkey Call",'weapon','tiny',"It does one impression. He does it better. +13 Intelligence, +6 max MP.",{int:13,mp:6},null,380,'#8a5a34',"Scrape the lid across the box, and hope nobody's looking."],
  ['sailponcho',4,"Sailcloth Poncho",'clothes','tiny',"Cut from a very small part of a very big sail. +16 Defense, +15 max HP.",{def:16,hp:15},null,620,'#d0a868',"The rest of the sail is still looking for it."],
  ['hollowstump',5,"Hollow Stump",'clothes','tex',"He climbed in to see if it fit. That was Tuesday. +26 Defense, +35 max HP.",{def:26,hp:35},null,760,'#6a4a2c',"There's room in there for one, if he isn't in a hurry to leave."]];
GT_NEW.forEach(([k,t,name,slot,who,desc,stats,perks,value,col,flavor])=>{ EQUIP[k]=G50(name,slot,who,desc,stats,perks); EQUIP[k].own=has50(k); GOODS[k]=drop50(name,value,col,flavor); GT[k]=[t]; });
for(const k in GT){ const E=EQUIP[k], D=GT[k][1]; if(!E||!D) continue; for(const q in D) if(q==='who'){ if(D.who) E.who=D.who; else delete E.who; } else if(q==='def') E.stats={...E.stats,def:D.def}; else E[q]=D[q];
  if(D.name&&GOODS[k]) GOODS[k].name=D.name; }
EQUIP.nightbloom.desc=EQUIP.nightbloom.desc.replace(/\+14 Defense/,"+18 Defense");
const tierOf=k=>GT[k]?GT[k][0]:0;
/* ---------- what's found as something else now ---------- */
const rcp=(name,pic,found,flavor)=>({name,pic,found,value:0,kind:'quest',col:'#e8c898',flavor});
Object.assign(GOODS,{
  rcp_mossshawl:rcp("Shawl Pattern",'shawl pattern',"a Shawl Pattern","For a shawl of Spanish moss. Somebody's drawn it with sleeves. Sister Colette could make it up."),
  rcp_clayocarina:rcp("Ocarina Directions",'ocarina directions',"directions for an ocarina","How to make an ocarina, and the clay to make it with. Sister Colette has the patience for it."),
  mossshawl:drop50("Spanish Moss Shawl",520,'#9aa884',"Combed, and combed again. There's nobody living in it now."),
  clayocarina:drop50("Clay Ocarina",480,'#7a8ea4',"White glaze and blue waves. Hold it up, and the sea's still in there."),
  mourninglace:{name:"Mourning Lace",value:180,kind:'drop',col:'#2a2834',flavor:"A torn piece of a veil, with fine pale roots grown all the way through it. It wants mending."}});
PEST_DROPS.mourner=[PEST_DROPS.mourner[0],'mourninglace'];
/* (Tex's for a while, and nothing's as old; it's what his Horseshoe Shell Plates start from now) */
delete EQUIP.carapace; GOODS.carapace.flavor="Heavy, bronze-dark and older than trees. Somebody clever could build on it.";
/* ---------- Sister Colette's ---------- */
const GT_CRAFTS=[
  {make:'smokyponcho',fee:300,stage:2,for:'kaitlyn',needs:[['goathair',3],['honeycomb',2]]},
  {make:'driftflute',fee:1800,stage:3,for:'kaitlyn',needs:[['driftwood',3],['cavepearl',1],['pieceofeight',1]]},
  {make:'turkeycall',fee:700,stage:3,for:'tiny',needs:[['turkeyfeather',3],['shedantler',2]]},
  {make:'sailponcho',fee:1500,stage:4,for:'tiny',needs:[['pieceofeight',1],['barnaclebit',3],['rustycutlass',2]]},
  {make:'mourningveil',fee:1500,stage:4,for:'kaitlyn',needs:[['mourninglace',1],['wellclay',2],['violetwax',2]]},
  {make:'mossshawl',fee:900,stage:3,rcp:true,needs:[['cottontuft',4],['eelslime',2],['cavepearl',1]]},
  {make:'clayocarina',fee:1200,stage:3,rcp:true,needs:[['frigatefeather',2],['eelslime',2],['bottlecap',2]]}];
GT_CRAFTS.forEach(C=>{ C.once=true; if(C.rcp){ C.always=true; C.when=()=>G.goods['rcp_'+C.make]>0; } });
CRAFTS.push(...GT_CRAFTS);
{ const C=CRAFTS.find(q=>q.make==='shellplates'); Object.assign(C,{stage:3,fee:800,needs:[['moltedshell',3],['carapace',1],['turtlescute',2]]}); }
{ const at=new Map(CRAFTS.map((C,i)=>[C,i])); CRAFTS.sort((a,z)=>(a.stage||0)-(z.stage||0)||at.get(a)-at.get(z)); }
craftMake=(was=>function(C){ const r=was(C); if(r&&C.rcp) delete G.goods['rcp_'+C.make]; return r; })(craftMake);
/* ---------- certain by then ---------- */
const GT_CERTAIN={mourner:1,hoa:1,roothand:4,bramblehound:4,glowmoth:4,brambleknot:4};
/* (i: which of those just beaten it is: 12-battle.js's winFight, before they're counted) */
function certainFind(f,i,beaten){ const n=GT_CERTAIN[f.sp]; if(!n||f.add) return false; const k=PEST_DROPS[f.sp][1], g=DROP_GEAR[k]||k;
  if(G.gear[g]||(G.lore.found||{})[k]||f.sp==='mourner'&&G.gear.mourningveil) return false;
  return beatN(f.sp)+beaten.slice(0,i+1).filter(q=>q.sp===f.sp).length>=n; }
/* ---------- a game from before ---------- */
applySave=(was=>function(){ const r=was.apply(this,arguments);
  if(G.gear.carapace){ delete G.gear.carapace; G.goods.carapace=(G.goods.carapace||0)+1; }
  for(const id in G.equip) for(const s in G.equip[id]){ const k=G.equip[id][s]; if(k&&(!EQUIP[k]||EQUIP[k].slot!==slotKind(s))) delete G.equip[id][s]; }
  everyone().forEach(id=>refitMember(id)); return r; })(applySave);
/* (?alltest: what she makes is hers to make there, as ever, and nothing that isn't to be had any more) */
everythingTest=(was=>function(){ const r=was.apply(this,arguments); GT_CRAFTS.map(C=>C.make).concat(GT_RETIRED).forEach(k=>{ delete G.gear[k]; delete G.goods[k]; for(const id in G.equip) for(const s in G.equip[id]) if(G.equip[id][s]===k) delete G.equip[id][s]; }); G.party.forEach(id=>{ refitMember(id); const M=member(id); M.hp=M.maxhp; }); return r; })(everythingTest);

/* ---------- the leaves ----------
   drawTier(c,k,x,y,h,o): k's tier in a row, h tall, from x with its middle at y (o.right: ending at x; o.mid: round x), on either canvas: m is the screen's own px
   (SC of them to a game px), b the game's. tierW(k,h): how wide that is. Each mark is drawn once at its size and kept. */
const TIER_IM={}, TIER_STEP=0.86;
function tierMark(kind,px){ const key=kind+px, was=TIER_IM[key]; if(was) return was; const cv=document.createElement('canvas'), n=Math.ceil(px*1.16); cv.width=cv.height=n; const c=cv.getContext('2d'), s=px/20; c.translate(n/2,n/2); c.scale(s,s); c.lineJoin='round'; c.lineCap='round';
  const line='#16241a';
  if(kind==='leaf'){ c.rotate(0.5); const body=()=>{ c.beginPath(); c.moveTo(0,-10); c.bezierCurveTo(7.4,-5.4,7,4,0,8.2); c.bezierCurveTo(-7,4,-7.4,-5.4,0,-10); c.closePath(); };
    c.strokeStyle=line; c.lineWidth=3.4; c.beginPath(); c.moveTo(0,7); c.lineTo(0,10); c.stroke(); body(); c.stroke(); const g=c.createLinearGradient(-6,-8,6,8); g.addColorStop(0,'#c8f58a'); g.addColorStop(0.55,'#74cf4e'); g.addColorStop(1,'#3a9a48'); c.fillStyle=g; body(); c.fill();
    c.strokeStyle='#6a9a3a'; c.lineWidth=1.6; c.beginPath(); c.moveTo(0,7); c.lineTo(0,10); c.stroke(); c.strokeStyle='rgba(28,92,44,.75)'; c.lineWidth=1.3; c.beginPath(); c.moveTo(0,-6.5); c.lineTo(0,7.5); c.moveTo(0,0.5); c.lineTo(3.4,-2.4); c.moveTo(0,0.5); c.lineTo(-3.4,-2.4); c.stroke(); }
  else if(kind==='bloom'){ const petals=f=>{ for(let i=0;i<5;i++){ c.save(); c.rotate(i*TAU/5); c.beginPath(); c.ellipse(0,-5.4,4.1,4.9,0,0,TAU); f(); c.restore(); } };
    c.strokeStyle='#4a2c08'; c.lineWidth=3; petals(()=>c.stroke()); petals(()=>{ const g=c.createRadialGradient(0,-1,0.5,0,-5,6.5); g.addColorStop(0,'#f0a020'); g.addColorStop(0.5,'#ffd24a'); g.addColorStop(1,'#fff2b0'); c.fillStyle=g; c.fill(); }); petals(()=>{ c.strokeStyle='rgba(150,90,10,.45)'; c.lineWidth=0.8; c.stroke(); });
    c.fillStyle='#b05a10'; c.beginPath(); c.arc(0,0,2.9,0,TAU); c.fill(); c.fillStyle='#ffe9a0'; c.beginPath(); c.arc(-0.6,-0.7,1.3,0,TAU); c.fill(); }
  else { const heart=f=>{ for(let i=0;i<4;i++){ c.save(); c.rotate(i*TAU/4+TAU/8); c.beginPath(); c.moveTo(0,-0.8); c.bezierCurveTo(-7,-5,-4.6,-10.4,0,-7.6); c.bezierCurveTo(4.6,-10.4,7,-5,0,-0.8); c.closePath(); f(); c.restore(); } };
    c.strokeStyle=line; c.lineWidth=3.2; c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(1,5,4,9.4); c.stroke(); heart(()=>c.stroke()); c.strokeStyle='#4aa08a'; c.lineWidth=1.5; c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(1,5,4,9.4); c.stroke();
    heart(()=>{ const g=c.createLinearGradient(0,-10,0,0); g.addColorStop(0,'#a8f5dc'); g.addColorStop(1,'#2f9c86'); c.fillStyle=g; c.fill(); }); }
  return TIER_IM[key]=cv; }
const tierKind=t=>t==='u'?'bloom':t==='s'?'clover':'leaf', tierN=t=>typeof t==='number'?t:t?1:0, tierW=(k,h)=>{ const n=tierN(tierOf(k)); return n?h*(1+(n-1)*TIER_STEP*0.82):0; };
function drawTier(c,k,x,y,h,o){ const t=tierOf(k), n=tierN(t); if(!n) return 0; o=o||{}; const u=c===m?SC:1, px=Math.max(8,Math.round(h*SC*(c===m?1:1))), im=tierMark(tierKind(t),px), w=tierW(k,h), s=h*im.width/px; x=o.right?x-w:o.mid?x-w/2:x;
  c.save(); c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high'; if(o.a!=null) c.globalAlpha*=o.a; for(let i=0;i<n;i++) c.drawImage(im,(x+h/2+i*h*TIER_STEP*0.82-s/2)*u,(y-s/2)*u,s*u,s*u); c.restore(); return w; }

rsTake();      /* (Sister Colette's re-set goes by these numbers: without this, opening a game would put the old ones back) */
