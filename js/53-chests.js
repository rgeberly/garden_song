/* ================================================================
   TREASURE CHESTS, and Doc's lost X-ray films (Dec 20, 2026; the plan: drafts/new-features-draft.md, sections 1 and 2)
   CHESTS is every chest: where it stands (its place's own px, its foot), and what's in it:
     get    {film:n} one of Doc's films (FILMS, by its place in the list), {good:key,n}, {gear:key} or {coins:n}
     need   a friend who has to be with her to get it open (NEEDS: what it says without them, and with them)
     say    words of its own as it's opened
     mimic  a pest wearing it: a fight
     soon   its place isn't made yet (well, ship, catacombs, roots; later: none picked): x, y to be given then
   The list itself is js/data/chests.js, made in the prop editor's Chests layer (tools/prop-editor.html: drag them about, change
   what's in them). An id is never used again for another chest: it's how a save knows which have been opened.
   Each opens once and stays open (G.lore.chests, saved with the rest of the Lore). A chest is solid.
   FILMS are the reports, every word the user's to edit. A found film (G.lore.films) is Doc's once she's handed it in
   (G.lore.filmsIn: talk to him, Films), and he pays by how many he's got back (FILM_GIFTS). The last five are Sunshine's.
   The pictures on them are assets/sprites/xray_*.webp, from tools/build_xrays.py (filmPic; anything else named there, 'folk:<id>' or 'pest:<key>',
   is turned into an X-ray in code).
   ================================================================ */
/* a chest that needs a friend: what it's like without them, and what they do */
const NEEDS={
  tituba:{no:"Oh shucks, it's locked. If only I knew a good burglar...",aloud:true,yes:"(Tituba looks at the lock. The lock opens. She acts as if it had nothing to do with her.)"},
  ivy:{no:"It's shut tight, and the latch is on the inside. There's a gap about as wide as a garden hose.",yes:"(Ivy pours herself through the gap. A click. She comes out looking very pleased.)"},
  tiny:{no:"The key's right there. On a branch. Forty feet up.",yes:"(Tiny One comes back with the key. And a worm. The worm's for him.)"},
  tex:{no:"There's a boulder leaning on the lid. It isn't in a hurry.",yes:"(Tex leans on the boulder. Nothing happens for a good long while. Then the boulder gives up.)"},
  /* (nothing's said of him before he's with her: the user, Dec 24) */
  dracula:{no:"It's locked, and the keyhole's about as wide as a pin.",yes:"(Dracula turns to mist, and goes in at the keyhole. A click. He comes out with cobwebs on his collar.)"},
  song:{no:"It's asleep.",yes:"(It's a chest, and it's asleep. She plays it something gentle. The lid comes up with a yawn.)"}};
/* a chest that's someone's, shut till she's beaten them (the user, Dec 21: Florida Man's on the fish camp's porch could be had on a day he
   wasn't there, or by walking past him; he stands on the only steps up now: florSolid, 65-wild-bosses.js) */
const CHEST_BEAT={p2:{who:'florida',known:()=>!!G.story.florMet,no:"A padlock the size of my fist. Florida Man's, I'd bet. He'll have the key on him.",before:"A padlock the size of my fist. Somebody really likes whatever's in there."}};
const CHEST_R={w:15,h:8};                        /* px either side of its foot, and up from it, that's solid */
const chestOpen=id=>!!(G.lore.chests&&G.lore.chests[id]), chestsHere=()=>G.area==='garden'&&G.indoors||openingOn()?[]:CHESTS.filter(q=>q.area===G.area);
const chestsOpened=()=>Object.keys(G.lore.chests||{}).length, chestsLeft=()=>chestsHere().filter(q=>!chestOpen(q.id)).length;
let CHEST_ANIM=null;                              /* {id, t0} while one's opening */
const inChest=(q,x,y)=>Math.abs(x-q.x)<CHEST_R.w&&y>q.y-CHEST_R.h&&y<q.y+3;
const chestSolid=(x,y)=>chestsHere().some(q=>inChest(q,x,y)&&!inChest(q,G.player.x,G.player.y+9));      /* (never holding her, if she's somehow in one) */
let nearChest=(f=1)=>openingOn()||endingOn()?null:chestsHere().find(q=>!chestOpen(q.id)&&Math.hypot(G.player.x-q.x,G.player.y+9-q.y)<42*f)||null;
let withHer=id=>id==='song'||G.party.includes(id)&&!isHurt(id);
function chestInteract(){
  const q=nearChest(); if(!q) return false; const N=q.need&&NEEDS[q.need];
  if(N&&!withHer(q.need)){ sfxAt('cant_do_that'); playStory([{say:'kaitlyn',face:'kaitlyn-questioning',text:N.aloud?N.no:"("+N.no+")"}]); return true; }
  const L=CHEST_BEAT[q.id]; if(L&&!(beatN(L.who)>0)){ sfxAt('cant_do_that'); playStory([{say:'kaitlyn',face:'kaitlyn-questioning',text:"("+(L.known&&!L.known()?L.before:L.no)+")"}]); return true; }
  if(q.need==='tituba'&&typeof titubaChest==='function') return titubaChest(q);       /* (a scene of its own: 82-tituba-chest.js) */
  const go=[{run:()=>{ G.player.dir=dirFromVec(q.x-G.player.x,q.y-G.player.y-9); G.player.moving=false; CHEST_SEE={q,t0:G.t,t1:0}; }}];
  if(N) go.push({say:'kaitlyn',face:'kaitlyn-grin',text:N.yes});
  if(q.mimic) go.push({run:()=>{ CHEST_ANIM={id:q.id,t0:G.t}; sfxAt('chest_mimic'); }},{wait:700},{say:'kaitlyn',face:'kaitlyn-amazed',text:q.mimic==='raccoon'?"...Is that chest wearing a raccoon? No. Other way round.":"...That chest is looking at me."},
    {run:()=>{ CHEST_ANIM=null; markChest(q); giveChest(q); G.scene='world'; startBattle({species:q.mimic,lv:Math.round(partyLevel())+1,x:q.x,y:q.y,champ:true},[q.mimic]); }});
  else go.push({run:()=>{ CHEST_ANIM={id:q.id,t0:G.t}; sfxAt('chest_open'); }},{wait:1250},{run:()=>{ markChest(q); CHEST_ANIM=null; }},...giveChest(q));
  playStory(go); return true; }
const markChest=q=>{ (G.lore.chests||(G.lore.chests={}))[q.id]=G.day; };
/* what's in it, into her bag: the steps that show it */
const FILM_FIRST=[{say:'kaitlyn',face:'kaitlyn-questioning',text:"An X-ray? Out here? \"Property of Sunshine Radiology. If found, please don't look at it. If you've looked at it, please come and talk to me about it.\""},{say:'kaitlyn',face:'kaitlyn-grin',text:"I think Doc's missing something."}];
function giveChest(q){ const g=q.get;
  if(g.film!==undefined) return [{run:()=>{ (G.lore.films||(G.lore.films={}))[g.film]=G.day; }},{film:g.film},{popup:"Found one of Doc's lost films!"}].concat(filmsFound()?[]:FILM_FIRST);
  const give=()=>{ if(g.coins) G.coins+=g.coins; else if(g.gear) G.gear[g.gear]=1; else G.goods[g.good]=(G.goods[g.good]||0)+(g.n||1); };
  if(q.mimic){ give(); return []; }
  return [{run:give},{popup:g.coins?"Found "+g.coins+" coins!":g.gear?"Found the "+EQUIP[g.gear].name+"!":"Found "+(g.n>1?g.n+" x ":"")+(GOODS[g.good].found||GOODS[g.good].name)+"!",item:g}].concat(q.say?[{say:'kaitlyn',face:'kaitlyn-warm-smile',text:"("+q.say+")"}]:[]); }

/* gear found nowhere else (until Dec 20 two of them had the keys of things the shops sell, and took their place: a save that opened those chests gets
   both) */
const CHEST_GEAR_WAS={y2:'tinymetronome',f3:'mossblanket'};
const chestGearFix=()=>{ const O=G.lore&&G.lore.chests||{}; for(const id in CHEST_GEAR_WAS) if(O[id]&&!G.gear[CHEST_GEAR_WAS[id]]) G.gear[CHEST_GEAR_WAS[id]]=1;
  /* (two films changed places, Dec 27: whoever has opened a chest has the film that's in it now) */
  for(const q of CHESTS) if(q.get.film!=null&&O[q.id]){ const F=G.lore.films||(G.lore.films={}); if(!F[q.get.film]) F[q.get.film]=G.day||1; } };
Object.assign(EQUIP,{
  tinymetronome:{name:"Tiny Metronome",slot:'acc',who:['kaitlyn'],desc:"It ticks a hair ahead of the beat, to keep you honest. Her songs go first in the round.",own:()=>!!G.gear.tinymetronome,perks:{songFirst:1}},
  yarnball:  {name:"Ball of Yarn",slot:'acc',who:['tituba'],desc:"She'd like it known that she's only holding it. Her steals work much more often.",own:()=>!!G.gear.yarnball,perks:{steal:15}},
  tuningfork:{name:"Tuning Fork",slot:'acc',who:['tiny'],desc:"He perches on it, humming. His songs heal 15% more.",own:()=>!!G.gear.tuningfork,perks:{heal:0.15}},
  heatrock:  {name:"Heat Rock",slot:'acc',who:['ivy'],desc:"Always warm. Nobody knows why. She mends 4% of her max HP each turn.",own:()=>!!G.gear.heatrock,perks:{regen:0.04}},
  mossblanket:{name:"Moss Blanket",slot:'clothes',who:['tex'],desc:"A hundred years of moss, off somebody else's shell. +6 Defense, +15 HP.",own:()=>!!G.gear.mossblanket,stats:{def:6,hp:15}},
  fourleaf:  {name:"Eight-Leaf Clover",slot:'acc',desc:"Pressed flat in an old hymnal. +8 Luck, +8% critical hit chance, and an 8% chance to dodge.",own:()=>!!G.gear.fourleaf,stats:{luk:8},perks:{crit:0.08,dodge:0.08}},
  leadapron: {name:"Lead Apron",slot:'clothes',desc:"Doc insists. +5 Defense, -1 Agility, and no Poison gets through it.",own:()=>!!G.gear.leadapron,stats:{def:5,agi:-1},perks:{immune:['poison']}},
  reflexhammer:{name:"Reflex Hammer",slot:'weapon',who:['tex'],desc:"A little rubber hammer. In the right jaws it's a big one. +12 Strength, and his bite may Bind.",own:()=>!!G.gear.reflexhammer,stats:{str:12},perks:{bind:0.1}},
  stethoscope:{name:"Stethoscope",slot:'acc',desc:"You can hear just where it'll hurt. +8% critical hit chance.",own:()=>!!G.gear.stethoscope,perks:{crit:0.08}},
});

/* ---------- Doc's films ----------
   who: whose it is (the small line at the top); rep: the report; pic: an X-ray there is (cat, bird, snake, turtle, woman), or whose
   picture to make one from: folk:<art id>, pest:<species>, or scan:<1-5>, Sunshine's */
const FILMS=[
  {who:"FOOT, THREE VIEWS",rep:"Indication: \"stepped on something.\" Findings: fishhook, fishhook, fishhook, sand dollar. IMPRESSION: Cap'n.",pic:'foot'},
  {who:"CAT, AP",rep:"Indication: won't eat. Findings: there is a key in the stomach. IMPRESSION: 1. Key. 2. The cat is not sorry.",pic:'cat'},
  {who:"CHEST",rep:"Indication: none given. Findings: no image obtained. Equipment normal. Repeated. No image obtained. IMPRESSION: Sister Colette. Will not repeat.",pic:'blank'},
  {who:"CHEST",rep:"Indication: curiosity. Findings: the patient would not stop flexing. IMPRESSION: Chason. Please book a longer slot.",pic:'chason'},
  {who:"HAND, BOTH",rep:"Findings: six rings. One still has its price tag. IMPRESSION: Lil. She offered me a deal on it during the exposure.",pic:'rings'},
  {who:"SKULL, LATERAL",rep:"Indication: \"bet you can't find anything.\" Findings: one raised eyebrow. IMPRESSION: Phil. He says it doesn't count.",pic:'skull'},
  {who:"KNEE, LEFT",rep:"Indication: \"it's fine.\" Findings: it is not fine. IMPRESSION: Gerald. Advised rest. He's gone back to digging. I can see him from the window.",pic:'knee'},
  {who:"HANDS, BOTH",rep:"Findings: very long fingers. No arthritis. She ran a scale on the plate. IMPRESSION: Ginger. I asked her to stop. She asked what key.",pic:'hands'},
  {who:"TORTOISE",rep:"Findings: a tortoise. Inside it, the same tortoise. IMPRESSION: Very good tortoise. Follow up in fifty years.",pic:'turtle'},
  {who:"SNAKE, ELEVEN VIEWS",rep:"One would not fit. Findings: ribs. IMPRESSION: More ribs.",pic:'snake'},
  {who:"BIRD, AP",rep:"The bones are HOLLOW. I ran to tell the front desk. IMPRESSION: Normal, for a bird. We do not have a front desk.",pic:'bird'},
  {who:"DOG, ABDOMEN",rep:"Findings: one earring. Three buttons. A receipt, legible. IMPRESSION: 1. Bella. 2. Lil overcharged somebody for a lamp.",pic:'dog'},
  {who:"UNKNOWN, WALK-IN",rep:"The patient arrived alone, wearing my spare coat. Findings: my sandwich. IMPRESSION: Raccoon.",pic:'raccoon'},
  {who:"CHEST",rep:"Indication: \"something's rattlin'.\" Findings: harmonica, left shirt pocket. IMPRESSION: Scooter. We were both so relieved.",pic:'harmonica'},
  {who:"FEET, STANDING",rep:"Findings: I have never seen heels from this angle. IMPRESSION: Ruby. Do not attempt at home. I attempted it at home.",pic:'heels'},
  {who:"SPINE",rep:"Indication: \"prove it.\" Findings: spine present. I checked twice. IMPRESSION: The HOA President. He has billed me for the time.",pic:'spine'},
  {who:"FRUIT",rep:"Indication: he insisted. Findings: pineapple. Wearing a hat. IMPRESSION: A gentleman with a cart. He paid in pineapple.",pic:'pineapple'},
  {who:"LARGE FOOT, ONE VIEW",rep:"Found on the step with the film already in it. No name. No shoe size, either: I ran out of ruler. IMPRESSION: Motion blur.",pic:'bigfoot'},
  {who:"CHEST, SELF, 3 AM",rep:"Findings: normal heart. Repeated. Normal heart. IMPRESSION: Then I don't know what it is.",pic:'chest'},
  {who:"HAND, RIGHT",rep:"Indication: \"Go on, do mine. I've always wondered.\" Findings: arthritis. Two old breaks. Good dirt under every nail. IMPRESSION: A gardener. She wanted a copy for the fridge.",pic:'old_hand'},
  /* Sunshine's own, in the order he took them */
  {who:"CHEST. SUNSHINE. NOVEMBER",rep:"Indication: a cough. Findings: a small dark patch, low on the left. I don't know that shape. IMPRESSION: Probably nothing. Six weeks.",pic:'scan:1'},
  {who:"CHEST. SUNSHINE. DECEMBER",rep:"The dark patch is larger. No edges. It isn't tissue and it isn't air. I've been through my books. She brought me soup.",pic:'scan:2'},
  {who:"CHEST. SUNSHINE. JANUARY",rep:"Repeated on the other machine. The same. I've asked everyone I know. I told her to hold still. She said she was.",pic:'scan:3'},
  {who:"CHEST. SUNSHINE. FEBRUARY",rep:"There's less of her on the film every time. She hummed all through it. She told me not to look like that.",pic:'scan:4'},
  {who:"CHEST. SUNSHINE. MARCH",rep:"Findings: none. The film's dark from edge to edge. IMPRESSION:",pic:'scan:5'},
];
const SCANS=[20,21,22,23,24];
const filmsHeld=()=>Object.keys(G.lore.films||{}).map(Number).filter(i=>!(G.lore.filmsIn||{})[i]), filmsIn=()=>Object.keys(G.lore.filmsIn||{}).length, filmsFound=()=>Object.keys(G.lore.films||{}).length;
/* what Doc gives, by how many he's got back */
const FILM_GIFTS=[
  [1,{good:'tonic',n:1},"You found one. You FOUND one. Um. Here. It isn't much. I wasn't expecting anybody to find one."],
  [4,{good:'tonic',n:3},"Four! I've got four hooks filled. I keep looking over at them."],
  [7,{gear:'leadapron'},"You should have this. For safety. I have another one. I have several. I worry."],
  [10,{light:true},"I've been looking at where you found them all. The wind, that day. I think I can work out where the rest came down. Could I see your map?"],
  [14,{gear:'reflexhammer'},"This is my good reflex hammer. I thought... a tortoise looked at it, once. With interest."],
  [17,{coins:600},"The insurance sent a check for the lost ones. They aren't lost now, so it's... I think it's yours."],
  [20,{gear:'stethoscope'},"It was my first one. You can have it. I'd only listen to my own with it."],
];
function handFilms(who){
  const L=filmsHeld(), before=filmsIn(), S=t=>({say:'npc',who,text:t}), out=[]; if(!L.length) return;
  out.push(S(L.length>1?"You've got... that's "+L.length+" of them. Oh. Oh, good. Let me get the hooks.":"Is that one of mine? ...It is. It is. Let me get a hook."));
  if(!G.story.films) out.push(S("The storm, the day of the funeral. It blew the window in. My whole library went out over the valley."),S("I haven't told anyone. It's only films. It's only... everybody I've ever looked after."),{run:()=>{ G.story.films=G.day; }});
  out.push({run:()=>{ const M=G.lore.filmsIn||(G.lore.filmsIn={}); L.forEach(i=>M[i]=G.day); befriend('Doc',L.length); sfxAt('films_hung'); autoSave(); }},{popup:"Doc hangs "+(L.length>1?"them":"it")+" up: "+(before+L.length)+" of "+FILMS.length});
  /* (several of his thank-yous earned in one go: he says only the last, and the rest are just handed over. Dec 22: they all played, back to back) */
  FILM_GIFTS.filter(([n])=>n>before&&n<=before+L.length).forEach(([n,g,t],j,A)=>out.push(...(j===A.length-1?[{...S(t),face:'doc-grin'}]:[]),{run:()=>{ if(g.coins) G.coins+=g.coins; else if(g.gear) G.gear[g.gear]=1; else if(g.light) G.gear.lightbox=1; else G.goods[g.good]=(G.goods[g.good]||0)+g.n; }},
    {popup:g.coins?"Got "+g.coins+" coins!":g.gear?"Got the "+EQUIP[g.gear].name+"!":g.light?WMAPW.found:"Got "+(g.n>1?g.n+" x ":"a ")+GOODS[g.good].name+"!",item:g}));
  const M=G.lore.filmsIn||{}, was=SCANS.every(i=>M[i]), now=SCANS.every(i=>M[i]||L.includes(i));
  if(now&&!was) out.push(...scanScene(who)); else if(L.some(i=>SCANS.includes(i))) out.push(S("...That one's hers. I know it by heart. Give it here. It goes at the end."));
  playStory(out); }
/* all five of hers, one over another, with the lights off */
const scanScene=who=>{ const S=t=>({say:'npc',who,face:'doc-sad',text:t}); return [S("That's all five of hers."),S("I go over them every nightmare. In order, one at a time, dictating the same report. The font is always red."),{wait:500},S("...I'm out of hooks on this box. They'll have to go one over another. Just for now."),{wait:400},{film:'stack'},
  {say:'kaitlyn',face:'kaitlyn-amazed',text:"...It's a shape."},S("It's motion. It's two exposures. I told her to hold still."),{say:'kaitlyn',face:'kaitlyn-concerned',text:"Doc. She said she was."},{wait:700},S("...It's motion. It has to be."),{run:()=>{ G.story.scans=G.day; }}]; };
function lookFilms(who){ const L=Object.keys(G.lore.filmsIn||{}).map(Number).sort((a,z)=>a-z); askFolk(who,{title:"The light box",sub:L.length+" of "+FILMS.length+" hooks filled",
    answers:L.map(i=>({name:FILMS[i].who.replace('. ',', '),say:[{film:i},{run:()=>lookFilms(who)}]})).concat(G.story.scans?[{name:"All five of hers",say:[{film:'stack'},{run:()=>lookFilms(who)}]}]:[]),none:{run:()=>{}}}); }
{ const opts=folkOptions; folkOptions=function(who){ const L=opts(who); if(who.name==='Doc'){ const n=filmsHeld().length; if(n) L.push({id:'films',name:"Films ("+n+")",mark:true,run:()=>handFilms(who)}); if(filmsIn()&&G.area==='clinic') L.push({id:'look',name:"The light box",run:()=>lookFilms(who)}); } return L; }; }

/* ---------- a film on the light box ---------- */
const FILM_PICS={};
/* someone's picture as an X-ray: their outline a pale glow, what's light in it bone */
function filmPic(p){
  if(FILM_PICS[p]) return FILM_PICS[p]; const [k,id]=p.split(':');
  if(!id&&k!=='none'){ const im=FILM_PICS['@'+p]||(FILM_PICS['@'+p]=fetchImg('assets/sprites/xray_'+p+'.webp')); return imgOk(im)?im:null; }
  if(k==='scan'||k==='stack'){ const base=filmPic('sunshine'); return base?FILM_PICS[p]=scanPic(k==='stack'?9:+id,base):null; }
  const cv=document.createElement('canvas'); cv.width=300; cv.height=400; const c=cv.getContext('2d'); c.fillStyle='#05080f'; c.fillRect(0,0,300,400);
  if(k==='none'){ const g=c.createRadialGradient(150,200,10,150,200,220); g.addColorStop(0,'#101a28'); g.addColorStop(1,'#04060c'); c.fillStyle=g; c.fillRect(0,0,300,400); return FILM_PICS[p]=cv; }
  const t=document.createElement('canvas'); t.width=300; t.height=400; const g=t.getContext('2d'); g.imageSmoothingEnabled=true;
  if(k==='folk'){ const A=FOLK_ART[id], im=A&&folkSheet(id); if(!im) return null; const [sx,sy,w,h]=A.rows.idle_down[0], s=570/h; g.drawImage(im,sx,sy,w,h,150-w*s/2,14,w*s,h*s); }
  else { if(!imgOk(IMG_EN)||!ENEMY_ART[id]) return null; const [sx,sy,w,h]=ENEMY_ART[id].r, s=Math.min(270/w,330/h); g.drawImage(IMG_EN,sx,sy,w,h,150-w*s/2,200-h*s/2,w*s,h*s); }
  const d=g.getImageData(0,0,300,400), D=d.data;
  for(let i=0;i<D.length;i+=4){ const a=D[i+3]/255; if(!a) continue; const l=(D[i]*0.3+D[i+1]*0.59+D[i+2]*0.11)/255, v=0.16+0.75*Math.pow(Math.max(0,1-Math.abs(l-0.55)*1.2),2); D[i]=255*v*0.72; D[i+1]=255*v*0.9; D[i+2]=255*Math.min(1,v*1.08); D[i+3]=255*a*0.86; }
  g.putImageData(d,0,0); c.filter='blur(5px)'; c.globalAlpha=0.7; c.drawImage(t,0,0); c.filter='blur(0.7px)'; c.globalAlpha=1; c.drawImage(t,0,0); c.filter='none';
  if(k==='folk'){ c.lineCap='round'; c.strokeStyle='rgba(214,238,255,.34)'; c.lineWidth=6;                    /* (ribs, roughly) */
    for(let i=0;i<7;i++) for(const q of [-1,1]){ c.beginPath(); c.moveTo(150,196+i*20); c.quadraticCurveTo(150+q*40,186+i*20,150+q*54,220+i*20); c.stroke(); } c.fillStyle='rgba(224,242,255,.4)'; c.fillRect(146,160,8,200); }
  return FILM_PICS[p]=cv; }
/* Sunshine's scans: her chest (base: her film, xray_sunshine.webp), and the dark in it growing (n: 1-5), with less of her on the film every
   time; 9: all five over each other, the lights off: two heads */
function scanPic(n,base){
  const W=base.naturalWidth, H=base.naturalHeight, cv=document.createElement('canvas'); cv.width=W; cv.height=H; const c=cv.getContext('2d'), st=n===9, less=st?0.8:[0,0.12,0.3,0.55,1][n-1];
  c.drawImage(base,0,0); c.globalCompositeOperation='source-atop'; c.globalAlpha=less; c.fillStyle='#070a12'; c.fillRect(0,0,W,H); c.globalAlpha=1; c.scale(W/300,H/400);
  if(!st){ const x=196-n*6, y=262-n*11, rx=13+n*n*6.5, ry=17+n*n*9; for(let i=0;i<9;i++){ const a=i/9*TAU+n, q=0.55+((i*37+n*13)%10)/22;                                /* (no edges: soft lobes over each other) */
      const px=x+Math.cos(a)*rx*0.42, py=y+Math.sin(a)*ry*0.42, r=Math.max(rx,ry)*q, g=c.createRadialGradient(px,py,0,px,py,r); g.addColorStop(0,'rgba(1,2,5,.62)'); g.addColorStop(0.5,'rgba(1,2,5,.34)'); g.addColorStop(1,'rgba(1,2,5,0)'); c.fillStyle=g; c.fillRect(px-r,py-r,r*2,r*2); } }
  else { c.filter='blur(8px)'; c.fillStyle='rgba(120,150,190,.5)'; c.fillRect(0,0,300,400); c.globalAlpha=0.9; c.fillStyle='#020308'; c.strokeStyle='#020308'; c.lineCap='round';      /* (hunched, long-armed, and two heads close together, leaning apart) */
    c.beginPath(); c.moveTo(112,250); c.quadraticCurveTo(150,200,188,250); c.quadraticCurveTo(206,330,190,400); c.lineTo(110,400); c.quadraticCurveTo(94,330,112,250); c.fill();
    for(const q of [-1,1]){ c.lineWidth=17; c.beginPath(); c.moveTo(150+q*10,236); c.lineTo(150+q*25,192); c.stroke(); c.beginPath(); c.ellipse(150+q*31,164+q*5,21,27,q*0.3,0,TAU); c.fill();
      c.lineWidth=5; for(let h=-2;h<=2;h++){ c.beginPath(); c.moveTo(150+q*31+h*9,150); c.quadraticCurveTo(150+q*36+h*11,196,150+q*33+h*12,236); c.stroke(); }
      c.lineWidth=11; c.beginPath(); c.moveTo(150+q*36,250); c.quadraticCurveTo(150+q*92,262,150+q*88,340); c.lineTo(150+q*78,388); c.stroke(); c.lineWidth=4; for(let h=-1;h<=1;h++){ c.beginPath(); c.moveTo(150+q*78,384); c.lineTo(150+q*76+h*9,400); c.stroke(); } } c.globalAlpha=1; c.filter='none'; }
  return cv; }
const FILM_BOX={w:212,h:283};
const filmRows=(F,tw)=>F.rep?wrapLines('"'+F.rep+'"',WIDE?wpx(13.2):19,tw-28):[];          /* (wide: a TV's sizes, wpx) */
function drawFilm(n){
  const t=story.t, k=clamp(t/700,0,1), on=k<1?(Math.sin(k*40)>0?1:0.35)*k:0.97+0.03*Math.sin(performance.now()/90), F=n==='stack'?{who:"CHEST. SUNSHINE. ALL FIVE",rep:"",pic:'stack:1'}:typeof n==='object'?n:FILMS[n];
  const im=filmPic(F.pic), W=FILM_BOX.w, H=FILM_BOX.h, x=WIDE?LW/2-W-22:(LW-W)/2, y=WIDE?Math.max(14,(VIEW_H-H)/2):26;
  wipeBuf(); scrim(0.62); colOn();
  b.save(); b.fillStyle='#2a3040'; b.strokeStyle='#0a0e1c'; b.lineWidth=3; b.beginPath(); b.roundRect(x-9,y-9,W+18,H+18,7); b.fill(); b.stroke(); b.fillStyle='rgb('+[214,232,250].map(v=>Math.round(v*on*(n==='stack'?0.5:1))).join()+')'; b.fillRect(x,y,W,H);
  if(im){ const iw=im.naturalWidth||im.width, ih=im.naturalHeight||im.height, s=Math.min((W-12)/iw,(H-12)/ih), e=1-Math.pow(1-k,3); b.globalAlpha=k; b.imageSmoothingEnabled=true; b.drawImage(im,x+(W-iw*s)/2,y+(H-ih*s)/2-(1-e)*40,iw*s,ih*s); b.globalAlpha=1; }
  b.fillStyle='#8a94a8'; b.fillRect(x+W*0.2,y-6,W*0.6,5); b.restore();
  const tx=WIDE?LW/2+2:16, ty=WIDE?y+10:y+H+22, tw=WIDE?Math.min(380,SCR_W/2-24):LW-32, L=filmRows(F,tw), lh=WIDE?23:20, th=(WIDE?46:40)+L.length*lh+18; panel(tx,ty,tw,th); blit();
  if(WIDE) TSfit(F.who,tx+14,ty+28,tw-28,wpx(12.5),'#ffe08a','left',true,0.7); else TS(F.who,tx+14,ty+25,18,'#ffe08a','left',true); const shown=Math.floor(t/22); let c=0; L.forEach((l,i)=>{ const q=l.slice(0,Math.max(0,shown-c)); c+=l.length; if(q) TS(q,tx+14,ty+(WIDE?54:48)+i*lh,WIDE?wpx(13):19,'#f4f6ff'); });
  if(t>900&&Math.floor(G.t/400)%2===0) TS("▼",tx+tw-14,ty+th-9,15,WIN_TXT.gold,'center'); }

/* ---------- drawing a chest ---------- */
/* (its pictures are among the shop items': 'chest closed', 'chest open', and 'chest raccoon', what's in one of them; drawn in code till the sheet's
   loaded. x, y its foot; s the size of things there) */
const CHEST_W=29, chestPic=(q,A,done)=>done?'chest open':A===null?'chest closed':q.mimic==='raccoon'?'chest raccoon':A>210?'chest open':'chest closed';
function chestGlow(c,q,x,y,s,h,A,done){
  if(A!==null) glowAt(x,y-h,46*s*clamp(A/420,0,1),'#fff0b4',q.mimic?0:0.8);
  else if(!done&&q.need==='song') for(let i=0;i<2;i++){ const z=((G.t/1700)+i/2)%1; c.save(); c.globalAlpha=Math.sin(z*Math.PI)*0.9; c.font='bold '+(6+z*4)*s+'px '+FONT; c.fillStyle='#eef4ff'; c.fillText('z',x+(8+z*9)*s,y-h-z*13*s); c.restore(); } }
function drawChest(c,q,x,y,s){
  const im=shopArtImg(), A0=CHEST_ANIM&&CHEST_ANIM.id===q.id?G.t-CHEST_ANIM.t0:null, was=chestOpen(q.id), R=typeof SHOP_ART!=='undefined'&&SHOP_ART[chestPic(q,A0,was)], R0=R&&SHOP_ART['chest closed'];
  if(im&&R0){ const k=CHEST_W*s/R0[2], w=R[2]*k, h=R[3]*k, hop=A0===null?0:Math.max(0,Math.sin(clamp(A0/210,0,1)*Math.PI))*3*s+(q.mimic&&A0<700?Math.abs(Math.sin(A0/45))*1.2*s:0), sq=A0===null||A0<210?1:1+Math.exp(-(A0-210)/90)*0.09; c.save();
    if(!hlDrawing){ c.globalAlpha=0.28; c.fillStyle='#1a2810'; c.beginPath(); c.ellipse(x,y-1.5*s,CHEST_W*s*0.56,CHEST_W*s*0.17,0,0,TAU); c.fill(); c.globalAlpha=1; }
    c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high';
    if(R!==R0&&chestPic(q,A0,was)==='chest open'){ c.translate(2*x,0); c.scale(-1,1); }   /* (the open chest's picture faces the other way: mirrored, so it doesn't turn as it opens: the user, Dec 21) */
    c.drawImage(shopCut(chestPic(q,A0,was)),x-w/2,y-h*sq+1.5*s-hop,w,h*sq); c.restore(); if(!hlDrawing) chestGlow(c,q,x,y,s,h*0.75,A0,was); return; }
  const A=A0, done=was, e=done?1:A===null?0:1-Math.pow(1-clamp(A/420,0,1),3), w=27*s, h=15*s, lw=1.3*s; c.save(); c.lineJoin='round';
  if(!hlDrawing){ c.globalAlpha=0.26; c.fillStyle='#1a2810'; c.beginPath(); c.ellipse(x,y,w*0.62,w*0.17,0,0,TAU); c.fill(); c.globalAlpha=1; }
  c.lineWidth=lw; c.strokeStyle='#2c1a0e';
  const lid=()=>{ c.save(); c.translate(x,y-h); c.scale(1,1-e*1.7); c.fillStyle=e>0.59?'#5a3418':'#a8662e'; c.beginPath(); c.moveTo(-w/2,0); c.lineTo(-w/2,-5*s); c.quadraticCurveTo(0,-15*s,w/2,-5*s); c.lineTo(w/2,0); c.closePath(); c.fill(); c.stroke(); c.fillStyle='#e8b84a'; [-10,7].forEach(a=>c.fillRect(a*s,-9.5*s,3*s,9.5*s)); c.restore(); };
  if(e>0.59) lid(); c.fillStyle='#8a5226'; c.beginPath(); c.roundRect(x-w/2,y-h,w,h,2*s); c.fill(); c.stroke(); if(e>0.3){ c.fillStyle='#2a1408'; c.fillRect(x-w/2+lw,y-h+lw*0.4,w-lw*2,3*s); }
  c.fillStyle='#e8b84a'; c.fillRect(x-10*s,y-h,3*s,h); c.fillRect(x+7*s,y-h,3*s,h); if(e<=0.59) lid();
  c.lineWidth=lw*0.8; c.fillStyle='#ffe08a'; c.beginPath(); c.roundRect(x-3*s,y-h-2*s,6*s,7*s,1.2*s); c.fill(); c.stroke(); c.restore();
  if(hlDrawing) return;
  chestGlow(c,q,x,y,s,h+6*s,A,done); }
/* A few stand where there's nothing to hide behind: one of the painted bushes or rocks of the place (or a neighbour's), drawn again in front of the chest. By chest:
   [the place it's from, where that piece is there (its top left, world px), how wide to draw it, how far right of the chest its middle is, how far below the chest's foot it stands] */
const CHEST_COVER={f1:['forest',330,322,38,7,4], w1:['forest',330,322,38,-4,4], w2:['deepwoods',236,507,40,8,4], p1:['trail',270,155,34,-5,4]};
/* (behind the falling water in the Sea Cave, it can't be seen till she's behind it too) */
const chestSeen=q=>q.id==='c1'&&typeof CFALL!=='undefined'?CFALL.k:1;
function chestCover(q,cam){ const [a,x,y,w,dx,dy]=CHEST_COVER[q.id], P=PLACES[a], k=propKey(a), R=typeof PROPS!=='undefined'&&PROPS[k], im=propImg(k); if(!R||!im) return; const f=P.w/R.w;
  let g=null, d0=14; for(const p of R.list){ const d=Math.hypot(p[4]*f-x,p[5]*f-y); if(d<d0){ d0=d; g=p; } } if(!g) return; const h=w*g[3]/g[2];
  b.save(); b.imageSmoothingEnabled=true; b.drawImage(im,g[0],g[1],g[2],g[3],q.x+dx-w/2-cam.x,q.y+dy-h-cam.y,w,h); b.restore(); }
/* a hidden one (the user, Dec 27: "some should be almost invisible or completely invisible", found by the gold ring as she comes near, or by her map's dots):
   the ring's laid over whatever hides it, and as one's opened what stands in front of it turns see-through (propEnts asks chestFade) */
let CHEST_SEE=null;
const chestSeeK=()=>{ const C=CHEST_SEE; if(!C) return 0; if(!C.t1&&!story) C.t1=G.t; const k=C.t1?1-(G.t-C.t1)/500:Math.min(1,(G.t-C.t0)/350); if(C.t1&&k<=0){ CHEST_SEE=null; return 0; } return clamp(k,0,1); };
const chestFade=(x,y,w,h,base)=>{ const C=CHEST_SEE; if(!C||base<=C.q.y||x>C.q.x+18||x+w<C.q.x-18||y>C.q.y||y+h<C.q.y-26) return 1; return 1-0.8*chestSeeK(); };
const chestRing=cam=>{ const q=nearChest(); return q?[{y:G.player.y+9>q.y?q.y+0.01:1e6,o:'chest'+q.id,f:()=>{ if(hlDrawing) drawChest(b,q,q.x-cam.x,q.y-cam.y,placeKait(q.y)); }}]:[]; };
const chestEnts=cam=>chestsHere().flatMap(q=>[{y:q.y,f:()=>{ const a=chestSeen(q); if(a<=0) return; b.save(); b.globalAlpha*=a; drawChest(b,q,q.x-cam.x,q.y-cam.y,placeKait(q.y)); b.restore(); }}].concat(CHEST_COVER[q.id]?[{y:q.y+CHEST_COVER[q.id][5],f:()=>{ if(hlDrawing) return; const a=chestFade(q.x-10,q.y-20,20,20,q.y+1); b.save(); b.globalAlpha*=a; chestCover(q,cam); b.restore(); }}]:[])).concat(chestRing(cam),typeof titucEnts==='function'?titucEnts(cam):[]);
