/* 138-geralds-house.js: Gerald's cabin on Mount Smoky, inside (Dec 31, 2026, the user's: "his gardening/flower stuff and a drum set").
   Place 'cabin', a room like the shops (17-places.js's PLACES; painted in Gemini, traced in tools/cabin_map.py; its fire: FIRES in tools/build_waters.py,
   ROOM_FIRE in 34-hearth.js). His door's never locked: once she's met him she can go in from 6 AM to 10 PM (CABIN_HOURS), whether he's there or not;
   after that he's at his drums and can't hear her (cabinKnock, 45-town.js), and she's shown out if she's inside (closingTime, 17-places.js). He's in
   from 8 PM on the nights he isn't at the Tipsy Toad (33-folk.js, LIFE_SPOTS in 80-village-life.js).
   The words are all in GERW: mine, the user's to edit. To try it: ?alltest&cabin (or &cabin=evening), or cabinTest('evening') in the console. */
const GERW={
  door:["(It's open. He told me it's always open.)"],
  late:"Well! That's me. I've got a drum to hit, and you've got a bed to get to.", lateAlone:"It's late. He'll want his house back.",
  /* what she thinks, looking at things: in turn, each time she looks */
  drums:[["(So this is what you can hear from the trail.)","(The stool's worn smooth. He really does practice.)"]],
  table:[["(His planting notes. Every year since before I was born.)","(This week just says, \"Thursday. Wear the good hat.\")"]],
  seeds:[["(Forty years of seeds, and every jar's labeled.)","(This one just says \"Don't.\")"]],
  curtains:[["(White room. Black curtains.)","(...There's a song in there somewhere.)"]],
  bed:[["(I know those stitches. That's one of Grandma's quilts.)","(There's one just like it on my bed.)"]],
  hearth:[["(The kettle's hot. I don't think it's ever been cold.)"]],
  bench:[["(He talks to these. I can tell.)","(They're standing up straight.)"]],
  /* what he says at home */
  lines:[
    {t:"Come in, come in! Don't mind the dirt. That's the good kind.",now:true},
    {t:"Mind the rug. It's the only thing holding the drums down.",w:3},
    {t:["I could play you something.","...I know the one. It's mostly \"boom.\""],w:3},
    {t:["Your grandmother made that quilt. Forty winters, and not one loose thread.","I offered to pay her for it. She told me to go prune something."],w:3},
    {t:["Kettle's on. It's always on.","I forget it's on."],w:2},
    {t:["Ginger wrote me out a drum part. On paper! With the little flags on it!","I haven't played it yet. I just look at it."],w:3}]
};
{ const face={drums:'warm-smile',table:'side-eye',seeds:'questioning',curtains:'questioning',bed:'warm-smile',hearth:'warm-smile',bench:'warm-smile'};
  for(const n in face) WELLW['ger_'+n]=GERW[n].map(L=>L.map(text=>({say:'kaitlyn',face:'kaitlyn-'+face[n],text})));
  GERW.lines.forEach(L=>FOLK_TALK.Gerald.lines.push({...L,if:()=>G.area==='cabin'})); }
/* [name, words, where she stands: middle and reach, where the thing is] (px of the room, 600 square; their outlines: js/data/highlights.js) */
LOOKS.cabin=[['drums','ger_drums',[441,396,92,70],[441,381,60,40]],['table','ger_table',[212,424,66,36],[194,420,46,30]],['seeds','ger_seeds',[323,230,40,30],[323,165,38,60]],['curtains','ger_curtains',[418,222,42,26],[418,142,30,36]],
  ['bed','ger_bed',[214,246,46,44],[172,225,52,60]],['hearth','ger_hearth',[410,304,58,50],[470,240,40,90]],['bench','ger_bench',[160,342,42,62],[124,310,48,44]]];
PLACES.mountain.arrive.cabin={x:680,y:711,dir:5,fixed:true};      /* (out again: by his steps) */
/* the evening: his windows go dark (as the house's do, nightPanesK; tools/build_cabin_night.py), and the room but for its lamps and the fire. What sun was
   on the floor is the moon then */
const CABIN_PANES=[140*3/7,260*3/7,1150*3/7,550*3/7]; let IMG_CABIN_PANES=null;
DUNG.cabin={target:()=>nearPerson()?null:lookTarget(), act:()=>nearPerson()?false:lookAct(),
  under(cam){ const a=nightPanesK(), im=IMG_CABIN_PANES||(IMG_CABIN_PANES=fetchImg('assets/sprites/cabin_night_panes.webp')); if(a<=0||!imgOk(im)) return; const [x,y,w,h]=CABIN_PANES; b.save(); b.globalAlpha=a; b.imageSmoothingEnabled=true; b.drawImage(im,x-cam.x,y-cam.y,w,h); b.restore(); },
  dark(){ const a=nightPanesK(); return a>0.01?{rgb:[16,18,40],a:0.5*a}:null; },
  lights(){ const a=nightPanesK(); return [[237,118,96],[375,117,96],[111,180,84]].map(([x,y,r])=>({x,y,r,col:'#ffd890',a:0.8*a,core:0.16,fl:1})).concat([{x:237,y:215,r:120,col:'#ffd890',a:0.35*a,core:0},{x:375,y:215,r:120,col:'#ffd890',a:0.35*a,core:0},{x:452,y:290,r:118,col:'#ffb060',a:0.8*a,core:0.1,fl:1}]); }};
function cabinTest(w){ if(!ALL_TEST&&!PARTY_TEST) return "Open the game with ?alltest first."; if(w==='evening'){ G.clock=20*60+20; if(geraldOut()) G.day++; } dungTest('cabin'); return "In Gerald's house."; }
{ const q=/[?&]cabin\b(?:=(\w+))?/.exec(location.search); if(q){ const iv=setInterval(()=>{ try{ if(typeof G!=='undefined'&&G&&G.scene==='world'&&!B&&assetsReady>=5&&areaReady()&&!openingOn()){ clearInterval(iv); say(cabinTest(q[1])); } }catch(e){} },500); } }
