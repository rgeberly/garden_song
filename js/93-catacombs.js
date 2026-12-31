/* ================================================================
   THE VEIL LANTERN AND THE CATACOMBS (Dec 24, 2026; the plan: drafts/dungeons-draft.md, part 3, and drafts/story-bible.md; its hooks: js/89-dungeons.js)
   Every word is in CATW, just below, to edit; the dead ends' and doors' too.

   THE LANTERN stands in the graveyard, grown over with brambles till the Heartwood's Great (LANT_STAGE). A lights it, and the graveyard's the spooky one
     (catLit: placeMapKey gives 'graveyard_spooky'), with pests and a backdrop of its own and an open grave (HOLES) down to the stair. No time passes while it's lit
     or while she's below. It goes out as she leaves for the village or the lane (not while the animals are on their own: they have to get back in).
   THE FLAME (dungS('catacombs').flame, 1 to 0) burns down below in FLAME_MS of walking about, and goes back up at any lit candle (CAT_FIRES, A). While it's high
     there are things that aren't there otherwise: rows of candles (CAT_CANDLES), people in the pews (PEWS), two chests (CAT_GHOST), a heart by every name. When it's
     low they go, one by one, and it's darker, colder and more pests are about. Nothing she needs is ever one of them.
   THE ROOMS  the stair (names); the gallery (the wall that breaks: a pot roast); the chapel (three candlesticks to light: the window's snake, a chest); the library
     (the old book, a kitchen book); the five-hearts door (five of them, the first time) and the gate back up (bolted till it's been opened from inside).
   DRACULA (the pest 'dracboss') can't be beaten: the fight ends as he's down to DRAC_KEEP of his HP, at round DRAC_ROUNDS, or as the last of them falls (dracEnough). Then
     the bite, the memory, and the party's thrown out without her: dungS('catacombs').lost, startWithoutKaitlyn() (95-without-kaitlyn.js).
   quicheAtTheDoor() is what the quiche brings about: he eats it, and THE HEART COLLECTOR ('collector', Lv.42) comes out of him. Payment Due marks one of them: hit
     before their next turn, he takes a heart (HEART_SHARE of their max HP till it's over). Interest: everyone, harder for each heart he holds, and a little more each time (collInterest). Audit: he braces and counts for
     a round, and three different kinds of attack (a plain one, a skill, a song, an item) make him lose count: every heart comes back. B.coll is its state.
     Lost: they're at the five-hearts door, as they were before it. Won: the lantern's last flame, the sword's name, Dizzy at the top of the stair, dawn, home.
   He's drawn in code (collDraw) until he has sheets: put them in ENEMY_ANIM.collector and ENEMY_ART.collector (tools/build_art.py) and they're used instead.
   To try it: catTest('lantern'|'stair'|'gallery'|'chapel'|'library'|'door'|'dracula'|'bite'|'quiche'|'collector'|'after') in ?alltest, or ?alltest&catacombs (&catacombs=door).
   ================================================================ */
const CATW={
  /* the lantern */
  shut:[K('questioning',"(An old iron lamp post. The brambles have it all to themselves.)")],
  first:[K('questioning',"(There's a lantern on it. Old iron. There's even a candle in it.)"),K('concerned',"(...It's cold. Really cold.)")],
  firstLit:[K('amazed',"I didn't touch it!"),K('concerned',"(...The graveyard didn't look like this a minute ago.)")],
  /* the graveyard has to be cleared first: five fights, then what they were all growing round, then the stairs (the user, Dec 24) */
  clear:[K('determined',"(They're all over Sunshine's grave.)"),K('determined',"(No. Not here. I'm clearing out every last one of them.)")], count:n=>n+"/5 defeated",
  pump:[K('amazed',"(...That's a very big pumpkin.)"),K('side-eye',"(It's sitting on something.)")],
  opens:K('concerned',"(It's gone. ...So what's still moving?)"),
  tituba:{say:'tituba',text:"(Every hair on her is standing up. She'd like it known that she did that on purpose.)"},
  candle:"A candle end was lying in the bottom of the lantern. It burns violet too.",
  out:"(She closes the little iron door, and the flame goes to sleep.)",
  hole:[K('concerned',"(There are steps in this grave.)"),K('determined',"(...Of course there are.)")],
  bolted:K('questioning',"(More steps, and a gate at the bottom. It's bolted on the other side.)"),
  unbolted:"The bolt slides back. Fresh air.",
  low:"The violet flame's burning low.", flameOut:"The flame's out. It's only a cellar now. A big, cold cellar.",
  /* the stair */
  stair:[K('concerned',"(A hundred steps. I counted.)")], burns:"Her candle burns down as she goes. Any lit candle will light it again.",
  names:[[K('concerned',"(Names. Hundreds of them, all the way up.)"),K('questioning',"(Somebody's scratched a little heart next to each one. And ticked it.)")],
    [K('concerned',"(Agnes. Wilhelm. Little Thomas. Mrs. Odette Plum.)"),K('questioning',"(All ticked. Like a shopping list.)")],
    [K('concerned',"(The last one's just an L. It's ticked twice.)")]],
  namesAfter:[K('warm-smile',"(The hearts are gone. It's only their names now.)")],
  /* the gallery */
  wall:[K('questioning',"(This bit of wall's a slightly different grey. It sounds hollow.)")],
  wallCracked:[K('determined',"(There's a crack in it now. That was me.)")],
  roast:[K('amazed',"There's a pot roast in the wall."),K('questioning',"It's still warm.")],
  wallAfter:K('questioning',"(I've checked the rest of the wall. No potatoes.)"),
  /* the chapel */
  window:[K('questioning',"(A woman in a garden. She's smiling at somebody, only there's nobody there.)"),K('questioning',"(It's so dark in here. Four big candlesticks, and only one of them's lit.)")],
  glass:["","(Part of the window's come up bright.)","(Most of the window's bright now. It wants one more candle.)"],
  snake:K('amazed',"(...There's a snake in the glass. There wasn't a snake.)"),
  ivy:{say:'ivy',text:"(Ivy looks at the window for a long time.)"},
  windowLit:[K('warm-smile',"(A woman in a garden, telling a snake a joke.)")],
  pews:K('concerned',"(...Were there people sitting there?)"),
  /* the library */
  oldbook:[{say:'npc',who:{name:"An old book",ghost:'#ffd890',look:['library',356,360,72]},text:"\"...and the Demon of the Well asks for two, and only two. And when it has them it is quiet, and so must we be.\""},
    K('questioning',"(The rest is gone. Half the pages. Somebody cut them out, very neatly.)")],
  oldbook2:[K('concerned',"(\"It is quiet, and so must we be.\")")],
  kitchen:[K('questioning',"(\"One Hundred Suppers for Two.\" It's never been opened. The ribbon's still in its wrapper.)")],
  /* the five-hearts door */
  carved:[{say:'npc',who:{name:"Carved in the door",ghost:'#8a5cff',look:['heartsdoor',310,136,86]},text:"FIVE HEARTS, TOGETHER."},{say:'npc',who:{name:"Smaller, underneath",ghost:'#8a5cff',look:['heartsdoor',310,168,34]},text:"One at a time is also fine."}],
  few:(n)=>K('questioning',["","(One heart lit up. ...That one's me.)","(Two of the hearts lit up. That's us. It wants three more.)","(Three hearts. It wants two more.)","(Four hearts! ...One short.)"][n]||"(It wants five of us.)"),
  five:K('warm-smile',"(Five. That's all of us.)"),
  still:K('concerned',"(It won't budge.)"),
  /* Dracula */
  meet:[{say:'npc',who:{name:"???",ghost:'#8a5cff',look:'back'},text:"You are late."},K('questioning',"...For what?"),'turn',
    {say:'dracula',face:'dracula-amazed',text:"...Lisa?"},K('questioning',"Who's Lisa? I'm Kaitlyn."),
    {say:'dracula',face:'dracula-grin',text:"A hundred years, and you have not changed your hair."},{say:'dracula',face:'dracula-offended',text:"And you have brought...peasants."},
    {say:'tituba',text:"(Tituba has been called worse, but never by anybody this dusty.)",need:'tituba'},
    K('determined',"It was YOU. Something was draining the light right out of my grandma. Doc saw it."),
    {say:'dracula',face:'dracula-sad',text:"Light? ...I have had no light in here since they took you."},
    {say:'dracula',face:'dracula-grin',text:"But sit! The table is laid. It has been laid since Tuesday."},K('questioning',"Which Tuesday?"),{say:'dracula',face:'dracula-sad',text:"...I stopped asking."},
    K('determined',"I'm not Lisa, and I'm not sitting down."),{say:'dracula',face:'dracula-offended',text:"They took you from this table ONCE."},{say:'dracula',face:'dracula-offended',text:"NO ONE leaves this table."}],
  intro:"\"TREMBLE, mortals!\" Dracula draws his sword!", noFlee:"\"Nobody has asked to be EXCUSED,\" says Dracula.", enough:"\"ENOUGH.\"",
  bite:[{say:'dracula',face:'dracula-grin',text:"Hold still, my love. This is the romantic part."},K('concerned',"(...I can't move. I can't-)"),'hiss',{say:'ivy',text:"Hssssssssss!"},{say:'dracula',face:'dracula-amazed',text:"...What was that?"},
    K('concerned',"That's Ivy. She's telling you to let go of me."),'turn',{say:'dracula',face:'dracula-amazed',text:"A garden snake."},{say:'dracula',face:'dracula-sad',text:"...Who talks to you."}],
  memory:[{say:'dracula',face:'dracula-sad',text:"There was one in our garden. Every morning she asked it how the beets were."},{say:'dracula',face:'dracula-sad',text:"She said it was shy, and that one had to be patient."},'torches',
    {say:'dracula',face:'dracula-sad',text:"Somebody looked over the wall. That is all it takes. A wall, and a somebody."},
    {say:'dracula',face:'dracula-sad',text:"They saw her speak to the snake, and...they burned her for being a witch."},{say:'dracula',face:'dracula-sad',text:"And admittedly, she WAS a witch. Who else could speak to a snake?"},{say:'dracula',face:'dracula-sad',text:"But still. She was a good witch. She was MY witch."},'dark',{say:'dracula',face:'dracula-sad',text:"There was a quiche in the oven."}],
  keep:[{say:'dracula',face:'dracula-sad',text:"No."},{say:'dracula',face:'dracula-offended',text:"Not twice. They will not have you TWICE."},{say:'dracula',face:'dracula-sad',text:"You will stay here with me, Lisa. Where it is safe. Where there are no gardens."},K('concerned',"I'm not-"),
    'turn',{say:'dracula',face:'dracula-offended',text:"And YOU. The snake, the shell, the bird and the bad-tempered one."},{say:'dracula',face:'dracula-offended',text:"OUT!"}],
  gone:K('amazed',"IVY! Tituba! EVERYBODY!"),
  heap:{say:'tiny',text:"...cheep?"},
  /* the quiche */
  back:[K('amazed',"You came BACK!"),'round',{say:'dracula',face:'dracula-offended',text:"PEASANTS! I said OUT! How did you get past my-"},'sniff',{say:'dracula',face:'dracula-amazed',text:"...What is that?"},K('warm-smile',"I think it's supper."),'eat',
    {say:'dracula',face:'dracula-sad',text:"...It wants nutmeg."},{say:'dracula',face:'dracula-sad',text:"She always forgot the nutmeg."},{wait:900},{say:'dracula',face:'dracula-sad',text:"She is gone. Isn't she."},K('concerned',"...Yeah."),
    {say:'dracula',face:'dracula-sad',text:"And you are not Lisa."},K('warm-smile',"No. I'm Kaitlyn."),{say:'dracula',face:'dracula-sad',text:"It is a good name."},'smoke',{say:'dracula',face:'dracula-amazed',text:"I feel...lighter. Is that usual? Is it the eggs?"}],
  comes:[{say:'coll',text:"\"Five hearts. Together.\" It's on the DOOR."},{say:'coll',text:"I am owed five HEARTS."},'artichoke',{say:'coll',text:"What is THIS?"},K('questioning',"An artichoke heart. There were five."),{say:'coll',text:"I can SEE there were five."},
    K('concerned',"...Are you Death?"),{say:'coll',text:"EVERYBODY asks that. It's the hood."},{say:'coll',text:"Heart Collections. I've had his a hundred years, at a very good rate."},{say:'coll',text:"And you people have gone and FED him."},
    {say:'coll',text:"The books must balance. I'll take yours."},{say:'dracula',face:'dracula-offended',text:"You will NOT. Those are peasants, but they are MY peasants."}],
  slice:"There's quiche left. Everybody has a slice, quickly. HP and MP restored!",
  lostK:[K('concerned',"(Everybody's here. Ow. Everybody's here.)"),K('determined',"(He can't have mine. I'm using it.)")],
  again:[{say:'coll',text:"Back to settle up?"},K('determined',"Something like that.")],
  collIntro:"The Heart Collector opens his ledger. \"Let's see. Who's OVERDUE?\"", collNoFlee:"\"You can't walk away from a DEBT,\" says the Heart Collector.",
  due:n=>"\"Payment DUE, "+n+".\"", takes:n=>"He takes "+n+"'s heart!", counts:"\"Nobody move. I'm counting.\"", counting:"The Heart Collector is counting under his breath.", kinds:["\"One...\"","\"One...TWO...\""],
  lost:"\"...Now where was I? NO!\" Every heart goes back!", lostNone:"\"...Now where was I?\" He's lost count!", balances:"\"It all adds up.\" He looks pleased. That's bad.",
  held:n=>"The Heart Collector holds "+(n===1?"a heart":n+" hearts")+".",
  falls:[{say:'coll',text:"This isn't over. There's an APPEALS process."},'pages',{say:'coll',text:"...FIVE artichokes. How am I supposed to file that?"}],
  /* after */
  after:[{say:'dracula',face:'dracula-amazed',text:"All those little lights. He had so many."},{wait:700},'turn',{say:'dracula',face:'dracula-sad',text:"I owe you an apology. I am told one says it aloud."},{say:'dracula',face:'dracula-sad',text:"I am sorry. I took you for my wife, I locked you in, and I threw your snake at a door."},
    {say:'ivy',text:"(Ivy thinks about it. She'll accept, but she's going to be long about it.)",need:'ivy'},K('concerned',"Was it you? My grandma. Her light."),{say:'dracula',face:'dracula-amazed',text:"I have not been out of this room in a hundred years."},
    {say:'dracula',face:'dracula-sad',text:"But something else lives down here. Under the floor. I hear it at night."},{say:'dracula',face:'dracula-sad',text:"It giggles."},K('concerned',"...It giggles."),
    {say:'dracula',text:"The lantern in the graveyard is mine. I made it for her. To call her home."},{say:'dracula',face:'dracula-sad',text:"It calls the ones who linger. She never came. She was not a person who lingered."},{say:'dracula',text:"There is one flame left in it that can call somebody. I was saving it. ...I think I have finished saving it."}],
  lantern:"Got the Veil Lantern!",
  thanks:[K('warm-smile',"...Thank you."),{say:'dracula',face:'dracula-grin',text:"And I have renamed my sword. For you."}],
  name:n=>[{say:'dracula',face:'dracula-grin',text:"\""+n+".\""},K('questioning',"...That's my name backwards."),{say:'dracula',face:'dracula-offended',text:"It is how these things are DONE."}],
  stays:[K('questioning',"So that thing got out of you, and now you're just...you?"),{say:'dracula',text:"Beat the evil out, and the person is free. I had hoped I would feel taller."},{say:'dracula',face:'dracula-sad',text:"This village. Do they still have the torches?"},K('warm-smile',"They have a bistro."),
    {say:'dracula',face:'dracula-amazed',text:"...What is a bistro?"}],
  joins:"Count Dracula, retired, joins the party!",
  dawn:[K('amazed',"Dizzy! You waited up!"),'pet',{say:'dracula',face:'dracula-amazed',text:"What is THAT?"},K('warm-smile',"That's Dizzy."),'rise',K('concerned',"Wait. The SUN! Get back inside, or you'll-"),{say:'dracula',face:'dracula-sad',text:"...Kaitlyn. ...I've lived for over 400 years, and I've finally accepted my fate."},
    K('crying',"...So you're just going to burst into flames? Is that what Lisa would want?"),'round',{say:'dracula',face:'dracula-offended',text:"Burst into...heavens, no! A peasants' myth."},{wait:300},{say:'dracula',face:'dracula-sad',text:"I freckle. It's...unbecoming."},K('warm-smile',"...Me too."),K('grin',"Come on. They make sunscreen that goes up to a hundred SPF now."),
    {say:'dracula',face:'dracula-amazed',text:"A HUNDRED?"},'front',{say:'dracula',face:'dracula-grin',text:"Mwahaha! Look out, world, and tremble! The Count has been unleashed!"}],
  jar:[K('warm-smile',"(He's hung a jam jar with a candle end in it where the lantern was. It still burns violet. Habit, I guess.)")],
  goal:["Close the Heart Collector's account","Somebody's keeping a list, under the graves"],
};
/* ---------- what it remembers, and where she is ---------- */
const catS=()=>dungS('catacombs'), CAT_PLACES=DUNG_KEYS.filter(k=>dungOf(k)==='catacombs'), catBelow=()=>!G.indoors&&CAT_PLACES.includes(G.area), catYard=()=>!G.indoors&&G.area==='graveyard';
const catLit=()=>!!(G.dung&&G.dung.catacombs&&G.dung.catacombs.lit)&&!openingOn()&&!endingOn()&&(catYard()||catBelow());
const catAlone=()=>{ const S=catS(); return !!S.lost&&!S.back; };                    /* (the animals, while he has Kaitlyn) */
const LANT_STAGE=4, lantFree=()=>GATES_OFF||gateStage()>=LANT_STAGE||!!catS().lit||!!catS().first;
const FLAME_MS=600000, FLAME_LOW=0.3;
const catFlame=()=>{ const S=catS(); return S.flame===undefined?1:S.flame; };
/* how much of what's only there in the violet light is there (at: how high the flame must be for this one) */
const catSee=(at=0.22)=>catLit()?clamp((catFlame()-at)/0.07,0,1):0;
const CAT={A:{},on:false,t:0,flash:0,boom:0,mem:null,snake:0,hearts:0,lit5:0,open:0,wall:0,fx:[],up:0,puff:0,lampT:0,smoke:0};
const catImg={}, catPic=f=>catImg[f]||(catImg[f]=fetchImg('assets/sprites/'+f+'.webp')), catOk=i=>!!i&&i.complete&&i.naturalWidth>0;
const catWho=(id,L)=>G.party.includes(id)?L:[];
const catLines=(L,marks={})=>L.flatMap(s=>typeof s==='string'?(marks[s]||[]):s.need&&!G.party.includes(s.need)?[]:s.say==='coll'?{...s,say:'npc',who:COLL_WHO}:s);
const COLL_WHO={name:"The Heart Collector",art:'collector'};
/* her turned toward something she looks at */
const catFaceTo=(x,y)=>({run:()=>{ G.player.dir=dirFromVec(x-G.player.x,y-G.player.y-9); G.player.moving=false; }});
const catFar=(x,y)=>Math.hypot(G.player.x-x,(G.player.y+9-y)*1.25);
const catSnd=(k,v=1)=>({run:()=>sfxAt(k,v)});

/* ================= the lantern, the graveyard's other face ================= */
const LANT={x:492,y:432}, LANT_H=108, HOLES={catstair:{x:222,y:434,rx:25,ry:11},heartsdoor:{x:286,y:502,rx:20,ry:9}};
placeMapKey=(was=>function(area){ return area==='graveyard'&&catLit()?'graveyard_spooky':was(area); })(placeMapKey);
Object.assign(PLACES.graveyard.arrive,{catstair:{x:254,y:444,dir:2,fixed:true},heartsdoor:{x:286,y:519,dir:4,fixed:true}});
ROAM_KEY.graveyard='dg_graveyard'; Object.defineProperty(ROAM_MAX,'graveyard',{enumerable:true,configurable:true,get:()=>catLit()&&!CAT.on&&!catAlone()&&catPests('graveyard').length?5:0});
/* (which pests are about in one of their places: PESTS' `at`, 90-dungeon-pests.js) */
const catPests=k=>Object.keys(PESTS).filter(s=>PESTS[s].at&&PESTS[s].at.includes(k)&&!PESTS[s].boss);
const nearLant=(f=1)=>catYard()&&!openingOn()&&!endingOn()&&catFar(LANT.x,LANT.y)<50*f;
const catNearHole=()=>catYard()&&catLit()&&catOpen()?Object.keys(HOLES).find(k=>catFar(HOLES[k].x,HOLES[k].y)<54)||null:null;
/* (not Sunshine's grave while it's like that, nor her humming there) */
{ const w=graveInteract; graveInteract=function(){ return catLit()?false:w.apply(this,arguments); };
  const s=snowAt; snowAt=function(x,y){ return catLit()?false:s(x,y); }; }
/* its look changes in the dark, once the other painting's here */
/* the stairs: under the ground till the pumpkin's gone (GRAVE_COVER, part 6 of this) */
const catOpen=()=>{ const S=catS(); return !!(S.opened||S.down||S.short||S.collector); };
const catLoaded=()=>{ placeImg(G.area); return placeExtrasIn(G.area)&&catOk(placeImg(G.area)); };
const catWait=()=>{ const t0=performance.now(); return {until:()=>{ placeExtras(G.area); return catLoaded()||performance.now()-t0>9000; }}; };
const catSwitch=lit=>[{fade:'out',ms:520},{run:()=>{ const S=catS(); S.lit=lit?1:0; if(lit) S.flame=1; G.dg_graveyard=[]; placeExtras(G.area); }},catWait(),{wait:260},{fade:'in',ms:900}];
function catLantern(){ const S=catS(), face=catFaceTo(LANT.x,LANT.y);
  if(!lantFree()){ sfxAt('cat_thorns'); playStory([face,...CATW.shut]); return; }
  if(catLit()){ if(catAlone()) return playStory([face,CATW.still]); playStory([face,catSnd('cat_lantern_out'),{wait:200},{popup:CATW.out},...catSwitch(0),{run:()=>autoSave()}]); return; }
  if(S.first){ playStory([face,catSnd('cat_lantern'),{run:()=>{ CAT.lampT=G.t; }},{wait:700},...catSwitch(1),{run:()=>autoSave()}]); return; }
  playStory([face,...(S.collector?CATW.jar:CATW.first),{wait:300},catSnd('cat_lantern'),{run:()=>{ CAT.lampT=G.t; CAT.glowUp=1; }},{wait:1200},CATW.firstLit[0],...catSwitch(1),{wait:300},CATW.firstLit[1],
    ...catWho('tituba',[CATW.tituba]),{popup:CATW.candle},{run:()=>{ S.first=G.day; CAT.glowUp=0; autoSave(); }}]); }
/* it's out again once she's anywhere else */
updatePlace=(was=>function(dt){ if(G.dung&&G.dung.catacombs&&G.dung.catacombs.lit&&!catYard()&&!catBelow()&&!catAlone()){ G.dung.catacombs.lit=0; G.dg_graveyard=[]; CAT_PLACES.forEach(k=>{ G['dg_'+k]=[]; }); } return was(dt); })(updatePlace);
/* no time goes by under the violet light, nor weather */
const catHeld=()=>catLit()&&(catBelow()||catYard());
tickClock=(was=>function(dt){ if(catHeld()) return; return was(dt); })(tickClock);
drawWeather=(was=>function(...a){ if(G.area==='graveyard'&&catLit()&&G.scene!=='rhythm'&&!G.indoors) return; return was(...a); })(drawWeather);
tintBand=(was=>function(...a){ if(G.area==='graveyard'&&catLit()) return; return was(...a); })(tintBand);
/* how it sounds: night, a wind, something whispering now and then, and its own music (the user, Dec 12: the graveyard's tracks are for when it's dangerous; in Dec 25), with
   the graveyard's own for the fights there and in the catacombs under it (catGrim: 12-battle.js) */
const catGrim=()=>catYard()&&catLit()||catBelow();
const CAT_AMB={music:{spring:null,summer:null,fall:null,winter:null},mvol:1,mnight:false,layers:[{sound:'background_night',vol:0.2,pan:0,when:'always',muffle:0.3},{sound:'crows',vol:0.3,pan:0,when:'always',every:[16,38],wander:0.8},{sound:'ghost_sound_whisper',vol:0.22,pan:0,when:'always',every:[14,34],wander:0.9}]};
{ const own=()=>catYard()&&catLit(), at=()=>AMBIENCE.places, w=updateAmbience, mu=ambMusic;
  updateAmbience=function(){ if(!own()) return w(); const P=at(), o=P.graveyard; P.graveyard=CAT_AMB; try{ return w(); } finally{ P.graveyard=o; } };
  ambMusic=function(){ return own()?'graveyard':mu(); }; }

/* ================= the flame ================= */
/* lit candles she can light hers from: [x,y] her feet near it, its flames for the ring round it (x,y,rx,ry), the stick (the chapel's three to light first) */
const CAT_FIRES={
  catstair:[{x:140,y:292,at:[165,196,15,13],hl:'fireL'},{x:400,y:292,at:[378,196,15,13],hl:'fireR'},{x:98,y:560,at:[75,462,11,16]},{x:442,y:560,at:[466,462,11,16]}],
  gallery:[{x:104,y:480,at:[98,396,24,24],hl:'fire1'},{x:850,y:480,at:[859,396,24,24],hl:'fire2'},{x:164,y:282,at:[156,186,18,16]},{x:798,y:282,at:[803,186,18,16]}],
  chapel:[{x:262,y:425,at:[260,352,16,15],stick:1,tips:[[251,349],[259.5,342],[268,348]]},{x:397,y:425,at:[397,352,16,15]},{x:247,y:556,at:[243.5,482,16,15],stick:2,tips:[[234.5,478],[242.7,471],[252.6,478]]},{x:413,y:556,at:[413.5,482,16,15],stick:3,tips:[[403.6,478],[413.5,471],[423,478]]}],
  library:[{x:278,y:382,at:[324,350,24,26],hl:'candles',r:52}],
  heartsdoor:[{x:243,y:240,at:[243,186,15,16],hl:'brazierL'},{x:377,y:240,at:[377,186,15,16],hl:'brazierR'}],
  banquet:[{x:120,y:300,at:[91,206,16,16]},{x:848,y:300,at:[868,200,16,16]}]};
const stickLit=f=>!f.stick||!!(catS().candles&(1<<f.stick));
function catFire(){ if(!catLit()||!catBelow()) return null; const L=CAT_FIRES[G.area]||[]; let best=null, d=1e9; for(const f of L){ const q=catFar(f.x,f.y); if(q<(f.r||40)&&q<d){ best=f; d=q; } }
  if(!best) return null; return stickLit(best)?catFlame()<0.9?best:null:catFlame()>0?best:null; }
function catLight(f){ const S=catS(); G.player.dir=dirFromVec(f.at[0]-G.player.x,f.at[1]+40-G.player.y);
  if(!stickLit(f)){ S.candles=(S.candles||0)|(1<<f.stick); sfxAt('cat_candle'); CAT.fx.push({x:f.at[0],y:f.at[1],t:0}); S.flame=1; S.said=0; if((S.candles&14)===14&&!S.snake){ S.snake=G.day; catSnake(); } else if(!S.snake) say(CATW.glass[[1,2,3].filter(i=>S.candles&(1<<i)).length]||''); return; }
  sfxAt('cat_candle'); CAT.up=1; CAT.fx.push({x:f.at[0],y:f.at[1],t:0}); S.flame=1; S.said=0; }
function catBurn(dt){ const S=catS(); if(S.flame===undefined) S.flame=1; if(catAlone()){ S.flame=Math.max(S.flame,0.75); return; }
  const was=S.flame; S.flame=Math.max(0,S.flame-dt/FLAME_MS);
  if(was>FLAME_LOW&&S.flame<=FLAME_LOW&&!(S.said>0)){ S.said=1; say(CATW.low); }
  if(was>0&&S.flame<=0&&!(S.said>1)){ S.said=2; say(CATW.flameOut); sfxAt('cat_lantern_out'); } }

/* ================= A, solid things, ways ================= */
const catNear={ names:()=>catFar(118,575)<56||catFar(424,575)<56, wall:()=>catFar(478,262)<52, window:()=>catFar(328,298)<46, oldbook:()=>catFar(380,350)<34||catFar(345,470)<36, kitchen:()=>catFar(642,318)<34&&[0,1,7].includes(G.player.dir),
  door:()=>catFar(312,222)<44, gate:()=>catFar(540,540)<44 };
const catShape=(place,name,poly,y)=>shapeT(place,name,{over:true})||{poly,y:y||1e5,over:true};
/* what A does where she is: [what it's called for the gold line, what it does], or null (target and act read the same list, so they can't disagree) */
function catHere(){ const S=catS(), A=G.area;
  if(A==='graveyard'){ const h=catNearHole(); if(nearLant()) return [sizeT('lantern',LANT.x,LANT.y,60,130),catLantern];
    return h?[{oval:[HOLES[h].x,HOLES[h].y,HOLES[h].rx+3,HOLES[h].ry+3]},()=>catHole(h)]:null; }
  if(!catBelow()) return null;
  const f=catFire(), fire=f&&[f.hl&&shapeT(A,f.hl,{over:true})||{oval:f.at},()=>catLight(f)];
  if(fire&&!stickLit(f)) return fire;
  if(A==='catstair'&&catNear.names()) return [catShape(A,G.player.x<270?'names1':'names2',G.player.x<270?[[100,365],[164,365],[164,440],[100,440]]:[[376,365],[440,365],[440,440],[376,440]]),catNames];
  if(A==='gallery'&&catNear.wall()) return [S.wall?{poly:WALL_HOLE,y:1e5,over:true}:catShape(A,'wall',[[412,60],[546,60],[546,232],[412,232]]),catWall];
  if(A==='chapel'&&catNear.window()) return [catShape(A,'window',[[330,42],[366,92],[366,196],[293,196],[293,92]]),catWindow];
  if(A==='library'&&catNear.oldbook()) return [catShape(A,'oldbook',[[344,338],[395,346],[374,380],[318,368]]),catOldBook];
  if(A==='library'&&catNear.kitchen()) return [catShape(A,'cookbook',[[624,238],[656,238],[656,262],[624,262]]),catKitchen];
  if(A==='heartsdoor'&&catNear.door()) return [catShape(A,'banquet',[[310,62],[338,98],[345,130],[345,200],[276,200],[276,130],[283,98]]),catDoor];
  if(A==='heartsdoor'&&catNear.gate()) return [catShape(A,'graveyard',[[463,548],[463,470],[487,425],[515,440],[519,524]]),catGate];
  return fire||null; }
const catTarget=()=>{ const h=CAT.on?null:catHere(); return h?h[0]:null; }, catAct=()=>{ const h=CAT.on?null:catHere(); if(!h) return false; h[1](); return true; };
function catSolid(x,y){ const A=G.area;
  if(A==='graveyard'){ if(openingOn()||endingOn()) return false; const o=(q,rx,ry)=>((x-q.x)/rx)**2+((y-q.y)/ry)**2<1; if(o(LANT,15,8)) return true; return catLit()&&catOpen()&&(o(HOLES.catstair,31,15)||o(HOLES.heartsdoor,24,12)); }
  if(A==='banquet'&&dracHome()) return ((x-DRAC_AT[0])/20)**2+((y-DRAC_AT[1])/9)**2<1;
  return false; }
function catHole(k){ const S=catS(), h=HOLES[k], face=catFaceTo(h.x,h.y);
  if(k==='heartsdoor'&&!S.short){ sfxAt('cant_do_that'); playStory([face,CATW.bolted]); return; }
  if(k==='catstair'&&!S.down&&!catAlone()){ S.down=G.day; playStory([face,...CATW.hole,{run:()=>{ G.scene='world'; goTo('catstair'); }}]); return; }
  goTo(k); }
function catGate(){ const S=catS(); if(!S.short){ S.short=1; sfxAt('cat_bolt'); playStory([catFaceTo(490,500),{wait:500},{popup:CATW.unbolted},{run:()=>{ G.scene='world'; goTo('graveyard'); }}]); } else goTo('graveyard'); }
/* the small things she looks at */
function catNames(){ const S=catS(), L=S.collector?CATW.namesAfter:CATW.names[Math.min(S.names||0,CATW.names.length-1)]; S.names=(S.names||0)+1; if(S.names>=CATW.names.length) S.names=S.collector?S.names:1; playStory([{run:()=>{ G.player.dir=0; G.player.moving=false; }},...L]); }
function catWall(){ const S=catS(), face=catFaceTo(478,200);
  if(S.wall){ playStory([face,CATW.wallAfter]); return; }
  playStory([face,...(S.wk?CATW.wallCracked:CATW.wall)]); }
/* (the user, Dec 31: talking to it only hints; a kick cracks it, another cracks it wider, the third brings it down: catWallKick, hung on her boot in 145-kick-fun.js) */
function catWallKick(){ const S=catS(), face=catFaceTo(478,200); S.wk=(S.wk||0)+1; CAT.wk=G.t; if(S.wk<3){ sfxAt('cat_crack'); quakeMap(170+S.wk*70); catDust(479,170,4+S.wk*5); autoSave(); return; }
  playStory([face,catSnd('cat_wall'),{run:()=>{ CAT.wall=G.t; S.wall=G.day; quakeMap(420); catDust(478,190,22); }},{wait:1100},{popup:"Got a Pot Roast!",item:{good:'potroast'}},{run:()=>{ G.goods.potroast=(G.goods.potroast||0)+1; (G.lore.found||(G.lore.found={})).potroast=1; }},...CATW.roast]); }
function catWindow(){ const S=catS(); playStory([{run:()=>{ G.player.dir=0; G.player.moving=false; }},...(S.snake?CATW.windowLit:CATW.window)]); }
function catSnake(){ playStory([{wait:500},{run:()=>{ OP.cam={x:G.player.x,y:G.player.y,tx:330,ty:200}; }},{wait:700},{run:()=>{ CAT.snake=1; sfxAt('cat_snake'); }},{wait:2200},CATW.snake,...catWho('ivy',[CATW.ivy]),{run:()=>{ if(OP.cam) OP.cam.back=true; }},{until:()=>!OP.cam},{run:()=>autoSave()}]); }
function catOldBook(){ const S=catS(); playStory([catFaceTo(350,350),catSnd('cat_page'),...(S.book?CATW.oldbook2:CATW.oldbook),{run:()=>{ S.book=G.day; }}]); }
function catKitchen(){ playStory([catFaceTo(640,250),...CATW.kitchen]); }
/* ---------- the five-hearts door ---------- */
const catHearts=()=>catAlone()?0:Math.min(5,G.party.filter(id=>member(id).hp>0).length);
function catDoor(){ const S=catS(), face={run:()=>{ G.player.dir=0; G.player.moving=false; }};
  if(S.quiche&&!S.collector){ goTo('banquet'); return; }                      /* (he's still in there with his ledger) */
  if(S.door&&!catAlone()){ goTo('banquet'); return; }
  if(catAlone()){ playStory([face,...CATW.carved,{run:()=>sfxAt('cant_do_that')}]); return; }
  const n=catHearts(), light=k=>({run:()=>{ CAT.hearts=k; CAT.heartT=G.t; sfxAt('cat_heart'+Math.min(5,k)); }}), up=[]; for(let i=1;i<=n;i++) up.push(light(i),{wait:430});
  playStory([face,...CATW.carved,{wait:300},...up,{wait:500},...(n<5?[CATW.few(n),{run:()=>{ CAT.hearts=0; sfxAt('cant_do_that'); }}]
    :[CATW.five,{run:()=>{ sfxAt('cat_door'); quakeMap(900); CAT.open=0.001; }},{until:()=>CAT.open>=1},{run:()=>{ S.door=G.day; autoSave(); }},{wait:500},{run:()=>{ G.scene='world'; goTo('banquet'); }}])]); }
/* ---------- a small shake of the map ---------- */
let CAT_Q=0; const quakeMap=ms=>{ CAT_Q=Math.max(CAT_Q,ms); };
camera=(was=>function(){ const c=was(); if(CAT_Q>0&&(catBelow()||catYard())){ const a=Math.min(1,CAT_Q/500)*2.2; c.x+=Math.sin(G.t*0.09)*a; c.y+=Math.cos(G.t*0.11)*a*0.7; } return c; })(camera);
const catDust=(x,y,n)=>{ for(let i=0;i<n;i++) CAT.fx.push({x:x+rnd(-30,30),y:y+rnd(-34,34),vx:rnd(-0.03,0.03),vy:rnd(-0.03,0.05),t:0,dust:rnd(5,12),life:rnd(700,1500)}); };

/* ================= every frame ================= */
/* (she's free to walk) */
function catTick(dt){ if(catYardTick()) return true; if(!catLit()) { if(catBelow()&&!G.dung.catacombs.lit) catS().lit=1; return false; }
  if(catBelow()){ catBurn(dt); const S=catS();
    if(G.area==='banquet'&&!CAT.on){ if(!S.lost&&!catAlone()){ catMeet(); return true; } if(S.quiche&&!S.collector){ catAgain(); return true; } }
    if(G.area==='catstair'&&!S.stair&&!catAlone()&&G.player.y>240){ S.stair=G.day; playStory([...CATW.stair,{popup:CATW.burns}]); return true; }
    if(G.area==='heartsdoor') CAT.open=S.door&&!catAlone()||S.quiche?1:0; }
  return false; }
/* (always, a scene going on or not: walking the actors, the camera, what fades) */
function catAlways(dt){ CAT_Q=Math.max(0,CAT_Q-dt); if(CAT.up>0) CAT.up=Math.max(0,CAT.up-dt/900); if(CAT.flash>0) CAT.flash=Math.max(0,CAT.flash-dt/900);
  if(CAT.open>0&&CAT.open<1) CAT.open=Math.min(1,CAT.open+dt/1500);
  CAT.snake=clamp((CAT.snake||0)+(G.dung&&catS().snake?dt/1800:0),0,1);
  for(const p of CAT.fx) p.t+=dt; if(CAT.fx.length) CAT.fx=CAT.fx.filter(p=>p.t<(p.life||900));
  if(CAT.on||CAT.cam){ const P=G.player;
    for(const k in CAT.A){ const o=CAT.A[k]; o.t=(o.t||0)+dt; if(o.fadeTo!==undefined){ o.a=o.a===undefined?1:o.a; o.a+=clamp(o.fadeTo-o.a,-dt/(o.fadeMs||900),dt/(o.fadeMs||900)); } if(o.path&&o.path.length) catWalk(o,dt,FOLK_WALK*(o.sp||1)); }
    const M=CAT.K; if(M){ const was=P.walkT, sp=WALK_SPEED*placePace()*(M.sp||1); P.walkT+=dt*(M.sp||1); P.animT=P.walkT; if(Math.floor(P.walkT/STEP_MS)>Math.floor(was/STEP_MS)) footstep(); P.moving=true; catWalk(P,dt,sp,M.path); if(!M.path.length){ P.moving=false; P.walkT=0; if(M.dir!==undefined) P.dir=M.dir; CAT.K=null; } }
    else if(G.scene==='story'){ P.moving=false; P.idleT=(P.idleT||0)+dt; P.animT=P.idleT; } }
  const C=OP.cam; if(C&&!openingOn()&&!endingOn()&&!NIGHT1.on&&!tourOn()&&(catBelow()||catYard())){ if(C.back){ C.tx=G.player.x; C.ty=G.player.y; } const k=1-Math.exp(-dt/520); C.x+=(C.tx-C.x)*k; C.y+=(C.ty-C.y)*k; if(C.back&&Math.hypot(C.tx-C.x,C.ty-C.y)<1) OP.cam=null; }
  if(CAT.mem) CAT.mem.t+=dt; }
function catWalk(o,dt,sp,path){ path=path||o.path; let st=sp*dt; o.moving=true; while(path.length&&st>0){ const [tx,ty]=path[0], dx=tx-o.x, dy=ty-o.y, d=Math.hypot(dx,dy); if(d>0.5&&!o.fling){ o.dir=dirFromVec(dx,dy); o.flip=dx<0; }
    if(d<=st){ o.x=tx; o.y=ty; st-=d; path.shift(); } else { o.x+=dx/d*st; o.y+=dy/d*st; st=0; } } o.walkD=(o.walkD||0)+sp*dt; if(!path.length){ o.moving=false; if(o.dirTo!==undefined) o.dir=o.dirTo; } }
opTick=(was=>function(dt){ was(dt); catAlways(dt); })(opTick);
const catPut=(k,o)=>{ CAT.A[k]={t:0,dir:4,...o}; return CAT.A[k]; }, catGoes=(k,path,o={})=>({run:()=>{ if(k==='K'){ CAT.K={path:path.map(p=>p.slice()),...o}; return; } Object.assign(CAT.A[k],{path:path.map(p=>p.slice()),moving:true,dirTo:o.dir,...o}); }}),
  catDone=(...L)=>({until:()=>L.every(k=>k==='K'?!CAT.K:!CAT.A[k]||!(CAT.A[k].path&&CAT.A[k].path.length))});
const catLook=(x,y,z)=>({run:()=>{ const c=OP.cam||{x:G.player.x,y:G.player.y}; OP.cam={x:c.x,y:c.y,tx:x,ty:y}; if(z) OP.zTo=z; }});
/* into another place in the dark, with no fuss */
function catMove(area,x,y,dir){ const from=G.area; G.indoors=false; G.area=area; placeImg(area); placeExtras(area); placeRelease(from); dungWas=area; exitArmed=false; place(x,y,dir); OP.cam=null; if(CAT_PLACES.includes(area)) catS().lit=1; }
const catBegin=()=>{ CAT.on=true; CAT.A={}; CAT.K=null; }, catEnd=()=>{ CAT.on=false; CAT.A={}; CAT.K=null; CAT.mem=null; OP.cam=null; OP.zTo=1; if(typeof kaitRise==='function'&&typeof KACT!=='undefined'&&KACT) KACT=null; };

/* ================= drawing it ================= */
const V_DEEP='#6a2cff', V_MID='#a45cff', V_PALE='#e6ccff';
/* a violet flame, its foot at (x,y), h tall: three layers, leaning and flickering (n: which one it is, so no two move alike) */
function catFlameAt(c,x,y,h,n=0,a=1){ if(a<=0||h<=0) return; const t=G.t/1000, s1=Math.sin(t*7.1+n*2.3), s2=Math.sin(t*11.7+n*4.1), H=h*(1+0.08*s1+0.05*s2), lean=h*(0.10*Math.sin(t*3.3+n)+0.05*s2);
  c.save(); c.translate(x,y); c.globalAlpha*=a;
  [[1,0.34,V_DEEP,0.85],[0.74,0.25,V_MID,0.95],[0.42,0.14,'#f6eaff',1]].forEach(([k,w,col,al])=>{ const hh=H*k, ww=h*w; c.globalAlpha=a*al; c.fillStyle=col; c.beginPath(); c.moveTo(0,0);
    c.bezierCurveTo(-ww*1.5,-hh*0.12,-ww*0.95,-hh*0.52,lean*k,-hh); c.bezierCurveTo(ww*0.75,-hh*0.55,ww*1.5,-hh*0.14,0,0); c.fill(); });
  c.restore(); }
/* the candles that are only there in the violet light: [x,y,height], [how high the flame must be for them] */
const CAT_CANDLES={gallery:[[462,500,9,0.14],[498,478,7,0.2],[457,452,8,0.26],[500,428,9,0.32],[460,402,7,0.38],[500,376,8,0.44],[462,350,7,0.5],[500,324,8,0.56],[464,300,7,0.62],[496,276,8,0.68]],
  library:[[566,452,9,0.16],[592,436,7,0.24],[620,428,8,0.32],[650,418,9,0.4],[668,394,7,0.48],[674,366,8,0.56],[668,340,7,0.64]]};
const catCandleA=q=>catLit()&&!catAlone()?clamp((catFlame()-q)/0.05,0,1):0;
function drawCatCandle(q,x,y,s,a,n){ const [,,h]=q, w=h*0.42*s, H=h*s; b.save(); b.globalAlpha*=a; b.fillStyle='rgba(10,6,24,.4)'; b.beginPath(); b.ellipse(x,y,w*1.5,w*0.55,0,0,TAU); b.fill();
  b.fillStyle='#1c1430'; b.beginPath(); b.roundRect(x-w/2-0.8*s,y-H-0.8*s,w+1.6*s,H+1.4*s,1.6*s); b.fill(); b.fillStyle='#d8cfe6'; b.beginPath(); b.roundRect(x-w/2,y-H,w,H,1.2*s); b.fill(); b.fillStyle='#a99cc4'; b.fillRect(x+w*0.12,y-H+0.6*s,w*0.36,H-0.8*s);
  catFlameAt(b,x,y-H+0.4*s,7.5*s,n); b.restore(); }
/* the people in the pews: where they sit (feet), how tall, how they wear their hair. Two eyes when she's close: they've turned to look */
const PEW_FOLK=[[213,385,1,0],[241,376,0.94,1],[118,474,1,3],[152,467,0.62,4],[205,458,1.02,2],[104,527,0.98,0],[180,512,1.05,2],[436,409,0.96,1],[500,422,1.04,3],[452,456,1,2],[508,471,0.6,4],[470,508,1.02,0],[528,520,0.98,1]];
/* (drawn once a kind, soft, their feet's middle at 60,150: hair 0 short, 1 a bun, 2 a hat, 3 long, 4 a child with two plaits) */
const PEW_PIC={};
function pewPic(h){ if(PEW_PIC[h]) return PEW_PIC[h]; const c=document.createElement('canvas'), g=c.getContext('2d'); c.width=240; c.height=320; g.scale(2,2);
  const body=()=>{ g.beginPath(); g.moveTo(24,150); g.bezierCurveTo(22,112,20,86,36,80); g.bezierCurveTo(48,76,52,75,53,66); g.lineTo(67,66); g.bezierCurveTo(68,75,72,76,84,80); g.bezierCurveTo(100,86,98,112,96,150); g.closePath(); g.fill(); g.beginPath(); g.ellipse(60,50,14.5,18,0,0,TAU); g.fill();
    if(h===0){ g.beginPath(); g.ellipse(60,42,16.5,14,0,0,TAU); g.fill(); } if(h===1){ g.beginPath(); g.ellipse(60,42,17,14.5,0,0,TAU); g.fill(); g.beginPath(); g.ellipse(62,24,8.5,7.5,0,0,TAU); g.fill(); }
    if(h===2){ g.beginPath(); g.ellipse(60,37,28,5.5,-0.05,0,TAU); g.fill(); g.beginPath(); g.moveTo(45,38); g.bezierCurveTo(45,14,52,17,60,20); g.bezierCurveTo(68,17,76,15,75,38); g.fill(); }
    if(h===3){ g.beginPath(); g.moveTo(43,52); g.bezierCurveTo(38,20,82,20,77,52); g.bezierCurveTo(78,70,84,84,80,96); g.bezierCurveTo(70,90,50,90,40,96); g.bezierCurveTo(36,84,42,70,43,52); g.fill(); }
    if(h===4){ g.beginPath(); g.ellipse(60,43,17,14,0,0,TAU); g.fill(); for(const s of [-1,1]){ g.beginPath(); g.ellipse(60+s*19,62,5,13,s*-0.25,0,TAU); g.fill(); } } };
  const q=g.createLinearGradient(0,18,0,150); q.addColorStop(0,'#d9c8ff'); q.addColorStop(0.45,'#9f7cf0'); q.addColorStop(0.8,'#6a45c8'); q.addColorStop(1,'rgba(80,44,170,0)'); g.filter='blur(5px)'; g.globalAlpha=0.55; g.fillStyle='#b48cff'; body(); g.filter='blur(1.1px)'; g.globalAlpha=1; g.fillStyle=q; body();
  g.filter='blur(3px)'; g.globalCompositeOperation='source-atop'; g.globalAlpha=0.35; g.fillStyle='#2c1470'; g.beginPath(); g.ellipse(60,72,17,7,0,0,TAU); g.fill(); g.beginPath(); g.ellipse(60,122,26,18,0,0,TAU); g.fill(); return PEW_PIC[h]=c; }
function drawPewGhost(q,i,x,y,s,a){ const [,,k,hat]=q, H=60*s*k, z=H/132, near=clamp(1-(Math.hypot(G.player.x-q[0],(G.player.y+9-q[1])*1.2)-60)/70,0,1), sd=Math.sign(G.player.x-q[0]||1), sway=Math.sin(G.t/1700+i*1.9), im=pewPic(hat);
  b.save(); b.translate(x,y); b.rotate(sway*0.018); b.globalAlpha*=a*(0.6+0.1*Math.sin(G.t/900+i*2.1)); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(im,-60*z,-150*z,120*z,160*z);
  if(near>0.25&&(G.t+i*700)%5200>170){ b.globalAlpha=a*near; b.fillStyle='#ffffff'; for(const e of [-1,1]){ b.beginPath(); b.ellipse((sd*4+e*5)*z,-98*z,1.9*z,2.7*z,0,0,TAU); b.fill(); } }
  b.restore(); }
/* little scratched hearts by the names, shining while the flame's high; none once the ledger's burnt */
const NAME_AT={catstair:[[10,112,112,128],[424,112,92,170],[106,372,56,56],[380,372,56,56]]}; let CAT_NAMES=null;
function catNameHearts(cam){ const S=catS(), a=catSee(0.25); if(a<=0||S.collector||catAlone()) return;
  if(!CAT_NAMES){ const L=[]; let k=7; const r=()=>(k=(k*16807)%2147483647)/2147483647; NAME_AT.catstair.forEach(([x,y,w,h],j)=>{ const n=j<2?26:8; for(let i=0;i<n;i++) L.push([x+r()*w,y+r()*h,r()*6.3,1.5+r()*0.9]); }); CAT_NAMES=L; }
  b.save(); for(const [x,y,ph,s] of CAT_NAMES){ const q=Math.sin(G.t/900+ph); if(q<-0.35) continue; b.globalAlpha=a*(0.2+0.5*(q+0.35)/1.35); b.fillStyle='#c79aff'; heartPath(b,x-cam.x,y-cam.y,s); b.fill(); } b.restore(); }
function heartPath(c,x,y,r){ c.beginPath(); c.moveTo(x,y+r*0.95); c.bezierCurveTo(x-r*1.5,y-r*0.1,x-r*0.85,y-r*1.15,x,y-r*0.38); c.bezierCurveTo(x+r*0.85,y-r*1.15,x+r*1.5,y-r*0.1,x,y+r*0.95); c.closePath(); }
/* the hole in the gallery's wall */
/* the cracks her kicks leave in it: from where her boot lands out along the stones, the second kick's longer and wider, with a chip gone */
const WALL_CRACKS=[[[479,176],[475,165],[478,157],[472,148],[474,140]],[[479,176],[488,180],[491,190],[488,198]],[[479,176],[469,181],[466,190],[459,194]],[[475,165],[466,161],[461,164]]],
  WALL_CRACKS2=[[[474,140],[466,131],[467,121],[458,112],[459,103]],[[478,157],[489,150],[492,138],[502,130],[505,120]],[[488,198],[496,206],[493,214],[500,221]],[[459,194],[450,199],[448,208],[440,213]],[[488,180],[501,176],[510,180],[522,173]],[[461,164],[449,167],[441,162],[431,165]],[[472,148],[462,146]],[[501,176],[506,167]]];
function catCracks(cam,n){ const k=clamp((G.t-(CAT.wk||-1e9))/130,0,1), line=(L,w,f)=>L.forEach(p=>{ const m=Math.max(1,(p.length-1)*f), at=i=>p[i]; [[0.7,0.7,'rgba(255,250,235,.3)',w*0.8],[0,0,'#191613',w]].forEach(([ox,oy,col,lw])=>{ for(let i=0;i<m&&i<p.length-1;i++){ const u=Math.min(1,m-i), a=at(i), z=at(i+1); b.strokeStyle=col; b.lineWidth=lw*(1-0.6*i/(p.length-1)); b.beginPath(); b.moveTo(a[0]-cam.x+ox,a[1]-cam.y+oy); b.lineTo(a[0]+(z[0]-a[0])*u-cam.x+ox,a[1]+(z[1]-a[1])*u-cam.y+oy); b.stroke(); } }); });
  b.save(); b.lineCap='round'; b.lineJoin='round'; line(WALL_CRACKS,n>1?2.1:1.5,n>1?1:k); if(n>1){ line(WALL_CRACKS2,1.7,k); b.fillStyle='#14110f'; [[[474,171],[481,169],[485,176],[480,183],[473,180]],[[487,148],[492,147],[491,153]],[[464,160],[468,163],[463,166]]].forEach(p=>{ b.beginPath(); p.forEach(([x,y],i)=>i?b.lineTo(x-cam.x,y-cam.y):b.moveTo(x-cam.x,y-cam.y)); b.closePath(); b.fill(); }); } b.restore(); }
const WALL_HOLE=[[447,135],[465,134],[466,126],[497,127],[499,134],[517,133],[518,149],[527,150],[526,166],[516,167],[515,182],[524,183],[522,197],[441,198],[440,185],[450,184],[449,168],[437,167],[438,151],[448,150]]; let CAT_HOLE=null;
function catHoleImg(){ if(CAT_HOLE) return CAT_HOLE; const s=4, x0=420, y0=110, w=124, h=160, c=document.createElement('canvas'), g=c.getContext('2d'); c.width=w*s; c.height=h*s; g.scale(s,s); g.translate(-x0,-y0);
  const P=k=>{ g.beginPath(); WALL_HOLE.forEach(([x,y],i)=>{ const X=481+(x-481)*k, Y=163+(y-163)*k; i?g.lineTo(X,Y):g.moveTo(X,Y); }); g.closePath(); };
  P(1.07); g.fillStyle='#6d6a68'; g.fill(); P(1); g.fillStyle='#0f0b18'; g.fill(); g.save(); P(1); g.clip(); const q=g.createLinearGradient(0,150,0,198); q.addColorStop(0,'rgba(60,44,70,0)'); q.addColorStop(1,'rgba(96,72,66,.9)'); g.fillStyle=q; g.fillRect(430,120,110,90);
  g.fillStyle='#4a4048'; g.fillRect(430,186,110,14); g.strokeStyle='#17121c'; g.lineWidth=1.3; g.beginPath(); g.moveTo(430,186); g.lineTo(540,186); g.stroke();
  g.fillStyle='#8d8490'; g.beginPath(); g.ellipse(481,186,17,4.6,0,0,TAU); g.fill(); g.stroke(); g.fillStyle='#5a525e'; g.beginPath(); g.ellipse(481,185.4,12,2.8,0,0,TAU); g.fill(); g.restore();
  g.strokeStyle='#15110f'; g.lineWidth=2.1; g.lineJoin='round'; P(1); g.stroke(); g.lineWidth=1.1; P(1.07); g.stroke();
  const stone=(x,y,r,a,col)=>{ g.save(); g.translate(x,y); g.rotate(a); g.fillStyle='rgba(12,8,16,.4)'; g.beginPath(); g.ellipse(0,r*0.62,r*1.25,r*0.34,-a,0,TAU); g.fill(); g.fillStyle=col; g.beginPath(); g.moveTo(-r,r*0.4); g.lineTo(-r*0.8,-r*0.5); g.lineTo(r*0.2,-r*0.72); g.lineTo(r,-r*0.2); g.lineTo(r*0.8,r*0.6); g.lineTo(-r*0.3,r*0.72); g.closePath(); g.fill(); g.strokeStyle='#15110f'; g.lineWidth=1.3; g.stroke(); g.restore(); };
  [[448,246,8,0.2,'#7b7873'],[463,252,6,-0.4,'#6c6965'],[507,248,9,0.1,'#83807a'],[522,254,5,0.6,'#6c6965'],[493,255,4,0,'#7b7873'],[437,254,4.5,1,'#83807a'],[478,247,5,-0.2,'#6f6c68']].forEach(v=>stone(...v));
  return CAT_HOLE={c,x:x0,y:y0,w,h}; }
/* the snake in the window: up out of the leaves in the right-hand pane, in glass like the rest of it, its face turned to hers */
const SNAKE_AT=[[354,170],[351.5,163],[346.5,157.5],[347.5,151],[353,146],[353.8,139.5],[348.5,135],[346.6,129.5],[350,124.6],[349.6,120.4],[346,119.2]]; let CAT_SNAKE=null;
function snakePic(){ if(CAT_SNAKE) return CAT_SNAKE; const s=8, x0=338, y0=112, c=document.createElement('canvas'), g=c.getContext('2d'); c.width=24*s; c.height=62*s; g.scale(s,s); g.translate(-x0,-y0); g.lineCap='round'; g.lineJoin='round';
  const P=[], A=SNAKE_AT, n=A.length; for(let i=0;i<n-1;i++){ const a=A[Math.max(0,i-1)], p=A[i], q=A[i+1], z=A[Math.min(n-1,i+2)]; for(let u=0;u<1;u+=0.05){ const f=k=>0.5*(2*p[k]+(q[k]-a[k])*u+(2*a[k]-5*p[k]+4*q[k]-z[k])*u*u+(3*p[k]-a[k]-3*q[k]+z[k])*u*u*u); P.push([f(0),f(1)]); } } P.push(A[n-1]);
  const w=i=>{ const q=i/P.length; return 1.5+1.9*Math.min(1,q*2.2)-1.4*Math.max(0,q-0.75); }, pass=(col,ex,dx=0,k=1)=>{ g.strokeStyle=col; for(let i=1;i<P.length;i++){ g.lineWidth=w(i)*k+ex; g.beginPath(); g.moveTo(P[i-1][0]+dx,P[i-1][1]); g.lineTo(P[i][0]+dx,P[i][1]); g.stroke(); } };
  pass('#15110f',1.1); pass('#4f8f62',0); pass('#86bb8c',0,-0.45,0.42); g.strokeStyle='#15110f'; g.lineWidth=0.42; for(let i=16;i<P.length-14;i+=27){ const [x,y]=P[i], [u,v]=P[i+1], d=Math.hypot(u-x,v-y)||1, r=w(i)/2; g.beginPath(); g.moveTo(x-(v-y)/d*r,y+(u-x)/d*r); g.lineTo(x+(v-y)/d*r,y-(u-x)/d*r); g.stroke(); }
  g.fillStyle='#15110f'; g.beginPath(); g.ellipse(345.4,119.4,3.1,2.35,-0.12,0,TAU); g.fill(); g.fillStyle='#5b9c6c'; g.beginPath(); g.ellipse(345.4,119.4,2.5,1.8,-0.12,0,TAU); g.fill(); g.fillStyle='#98c79c'; g.beginPath(); g.ellipse(345.6,118.8,1.5,0.7,-0.12,0,TAU); g.fill(); g.fillStyle='#15110f'; g.beginPath(); g.arc(344.5,119,0.42,0,TAU); g.fill();
  g.strokeStyle='#d8486a'; g.lineWidth=0.4; g.beginPath(); g.moveTo(342.8,119.9); g.lineTo(341.2,120.2); g.moveTo(341.2,120.2); g.lineTo(340.5,119.6); g.moveTo(341.2,120.2); g.lineTo(340.6,120.9); g.stroke(); return CAT_SNAKE={c,x:x0,y:y0,w:24,h:62,s}; }
function drawGlassSnake(cam,k){ const p=snakePic(), h=p.h*Math.min(1,k*1.15); b.save(); b.globalAlpha*=Math.min(1,k*2)*0.88; b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(p.c,0,(p.h-h)*p.s,p.w*p.s,h*p.s,p.x-cam.x,p.y+p.h-h-cam.y,p.w,h); b.restore();
  glowAt(348-cam.x,138-cam.y,30,'#9aff9a',(0.07+0.03*Math.sin(G.t/600))*k+(k<1?0.5*Math.sin(k*Math.PI):0)); }
/* the great door: its two leaves swing in, and warm candlelight comes through */
const DOOR_L=275, DOOR_R=346, DOOR_M=310, DOOR_HEARTS=[[310,120.5],[291,134],[328,134],[298,152],[321,152]];
function doorArch(cam){ b.beginPath(); const X=x=>x-cam.x, Y=y=>y-cam.y; b.moveTo(X(DOOR_L),Y(200)); b.lineTo(X(DOOR_L),Y(118)); b.quadraticCurveTo(X(DOOR_L+2),Y(86),X(DOOR_M),Y(63)); b.quadraticCurveTo(X(DOOR_R-2),Y(86),X(DOOR_R),Y(118)); b.lineTo(X(DOOR_R),Y(200)); b.closePath(); }
function drawGreatDoor(cam){ const o=CAT.open; if(o<=0) return; const im=placeImg('heartsdoor'); if(!catOk(im)) return; const e=1-(1-o)*(1-o), f=im.naturalWidth/620;
  b.save(); doorArch(cam); b.clip(); b.fillStyle='#120a10'; b.fillRect(DOOR_L-cam.x,60-cam.y,72,142); const g=b.createRadialGradient(DOOR_M-cam.x,170-cam.y,4,DOOR_M-cam.x,160-cam.y,72); g.addColorStop(0,'rgba(255,190,110,.95)'); g.addColorStop(0.5,'rgba(190,96,60,.6)'); g.addColorStop(1,'rgba(40,16,24,0)'); b.globalAlpha=e; b.fillStyle=g; b.fillRect(DOOR_L-cam.x,60-cam.y,72,142); b.globalAlpha=1;
  const k=1-0.8*e; b.drawImage(im,DOOR_L*f,60*f,(DOOR_M-DOOR_L)*f,142*f,DOOR_L-cam.x,60-cam.y,(DOOR_M-DOOR_L)*k,142); b.drawImage(im,DOOR_M*f,60*f,(DOOR_R-DOOR_M)*f,142*f,DOOR_R-(DOOR_R-DOOR_M)*k-cam.x,60-cam.y,(DOOR_R-DOOR_M)*k,142);
  b.fillStyle='rgba(10,6,16,'+(0.5*e)+')'; b.fillRect(DOOR_L-cam.x,60-cam.y,(DOOR_M-DOOR_L)*k,142); b.fillRect(DOOR_R-(DOOR_R-DOOR_M)*k-cam.x,60-cam.y,(DOOR_R-DOOR_M)*k,142); b.restore(); }
function drawDoorHearts(cam){ const n=CAT.open>0?5:CAT.hearts; if(!n) return; const fade=1-CAT.open; if(fade<=0) return;
  DOOR_HEARTS.slice(0,n).forEach(([x,y],i)=>{ const pop=i===n-1?Math.max(0,1-(G.t-(CAT.heartT||0))/420):0, r=6.6*(1+0.35*pop), X=x-cam.x, Y=y-cam.y; b.save(); b.globalAlpha=fade; b.fillStyle='#ff6fa0'; heartPath(b,X,Y,r); b.fill(); b.globalAlpha=0.7*fade; b.fillStyle='#ffd0e0'; heartPath(b,X-r*0.12,Y-r*0.16,r*0.48); b.fill(); b.restore(); glowAt(X,Y,15+14*pop,'#ff5a94',(0.5+0.4*pop)*fade); }); }
/* the lantern on its post, by the graveyard's path; after the Collector a jam jar hangs where it was */
let CAT_JAR=null; const lantHave=()=>!!catS().given;
function lantPic(lit){ let im=catPic('veil_lantern'); if(!lantHave()&&lantFree()){ const on=catPic('veil_lantern_lit'); if(lit&&catOk(on)) im=on; }      /* (the lit one's asked for as soon as it could be lit) */
  if(!catOk(im)||!lantHave()) return catOk(im)?im:null; if(CAT_JAR) return CAT_JAR;
  const c=document.createElement('canvas'), g=c.getContext('2d'); c.width=im.naturalWidth; c.height=im.naturalHeight; g.drawImage(im,0,0); g.clearRect(40,46,38,62);
  g.strokeStyle='#15110f'; g.lineWidth=2; g.beginPath(); g.moveTo(59,44); g.lineTo(59,58); g.stroke(); g.fillStyle='rgba(206,226,236,.42)'; g.beginPath(); g.roundRect(48,62,22,30,5); g.fill(); g.stroke(); g.fillStyle='#b08a4a'; g.beginPath(); g.roundRect(49,57,20,7,2); g.fill(); g.stroke(); g.fillStyle='#e6dcc4'; g.fillRect(55,80,8,10); g.lineWidth=1.2; g.strokeRect(55,80,8,10); g.fillStyle='rgba(255,255,255,.7)'; g.fillRect(51,67,2.4,16);
  return CAT_JAR=c; }
const lantFlame=()=>{ const s=LANT_H*placeKait(LANT.y)/260; return lantHave()?[LANT.x+(59-22)*s,LANT.y-(260-80)*s,s]:[LANT.x+(59.5-22)*s,LANT.y-(260-86)*s,s]; };
const LANT_THORNS=[{n:'thicket',h:62,ph:1,s:0.03,dx:4,dy:-2},{n:'creeper',h:46,ph:3,s:0.02,dx:14,dy:3},{n:'tangle',h:74,ph:2,s:0.02,dx:-6,dy:-1},{n:'shoots',h:44,ph:4,s:0.04,dx:20,dy:1,flip:true}];
function lantEnts(cam){ if(openingOn()||endingOn()) return []; const lit=catLit()||CAT.glowUp, im=lantPic(lit), k=placeKait(LANT.y), s=LANT_H*k/260, x=LANT.x-cam.x, y=LANT.y-cam.y, free=lantFree(); if(!im) return [];
  const L=[{y:LANT.y,o:'lantern',f:()=>{ b.save(); if(!hlDrawing){ b.fillStyle='rgba(12,10,22,.3)'; b.beginPath(); b.ellipse(x,y,15*k,5*k,0,0,TAU); b.fill(); } b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(im,x-22*s,y-257*s,78*s,260*s); b.restore(); if(lit&&!hlDrawing&&lantHave()){ const [fx,fy]=lantFlame(); catFlameAt(b,fx-cam.x,fy-cam.y,9*k,1); } }}];
  if(!free) LANT_THORNS.forEach((q,i)=>L.push({y:LANT.y+0.5+q.dy*0.1+(q.dy>0?q.dy:0),o:'lantern',f:()=>drawBrambles(b,{...q,h:q.h*k},x+q.dx*k,y+q.dy)}));
  return L; }
/* Dracula at his table, when he's in there and nothing else is going on */
const DRAC_AT=[480,238], dracHome=()=>false;
/* ---------- what hangs on each place (89-dungeons.js) ---------- */
const catCold=()=>1-clamp((catFlame()-0.02)/0.45,0,1);
function catDark(){ if(CAT.mem||CAT.dawn) return {rgb:[20,14,40],a:0}; if(CAT.warm) return {rgb:[40,24,40],a:0.3*(1-CAT.warm),r:0}; const c=catCold(), f=0.9+0.05*Math.sin(G.t/310)+0.05*Math.sin(G.t/171), warm=G.area==='banquet';
  return {rgb:[Math.round(30-16*c),Math.round(18+2*c),Math.round(58-6*c)],a:(warm?0.42:0.56)+0.2*c,r:catAlone()?70:(112-62*c)*f,col:c>0.9?'#8fa8d8':'#bb8cff',la:0.62-0.34*c}; }
const violetLight=(x,y,r,a=0.75)=>({x,y,r,a,col:'#a565ff',core:0.7,fl:1});
function catLights(){ const L=[], A=G.area; if(A==='graveyard'){ if(!catLit()) return CAT.glowUp?[(()=>{ const [x,y]=lantFlame(); return violetLight(x,y-3,90,0.9); })()]:L; const [x,y]=lantFlame(); L.push(violetLight(x,y-3,105,0.95),...(catOpen()?[{x:HOLES.catstair.x,y:HOLES.catstair.y,r:44,a:0.4,col:'#8a5cff',core:0,fl:1}]:[])); return L; }
  if(A==='chapel'){ let n=0; CAT_FIRES.chapel.forEach(f=>{ if(f.stick&&stickLit(f)){ n++; L.push(violetLight(f.at[0],f.at[1]-4,56)); } }); if(n) L.push({x:330,y:122,r:46+18*n,a:0.2+0.16*n,col:'#c8a0ff',core:0,fl:0}); }          /* (the window comes up with each) */
  if(A==='heartsdoor') L.push(violetLight(244,186,78,0.85),violetLight(376,186,78,0.85),{x:548,y:470,r:70,a:0.35,col:'#9ab4e0',core:0,fl:0});
  if(A==='heartsdoor'&&CAT.open>0) L.push({x:310,y:178,r:86*CAT.open,a:0.7,col:'#ffb060',core:0,fl:1});
  (CAT_CANDLES[A]||[]).forEach((q,i)=>{ const a=catCandleA(q[3]); if(a>0.02&&i%2===0) L.push(violetLight(q[0]+(i%4?-3:3),q[1]-q[2]-3,34,0.6*a)); });
  return L; }
function catEnts(cam){ const A=G.area, L=[];
  (CAT_CANDLES[A]||[]).forEach((q,i)=>{ const a=catCandleA(q[3]); if(a>0) L.push({y:q[1],f:()=>drawCatCandle(q,q[0]-cam.x,q[1]-cam.y,placeKait(q[1]),a,i)}); });
  if(A==='chapel'&&!catAlone()){ const a=catSee(0.24); if(a>0) PEW_FOLK.forEach((q,i)=>L.push({y:q[1]-24,f:()=>drawPewGhost(q,i,q[0]-cam.x,q[1]-10-cam.y,placeKait(q[1]),a)}));
  } if(A==='chapel') CAT_FIRES.chapel.forEach((f,i)=>{ if(f.stick&&stickLit(f)) L.push({y:548+(f.y>500?1:-131),f:()=>f.tips.forEach(([x,y],j)=>catFlameAt(b,x-cam.x,y-cam.y,9,i*3+j))}); });
  for(const k in CAT.A){ const o=CAT.A[k]; if(o.hide) continue; L.push(catActor(k,o,cam)); }
  return L; }
/* one of a scene's people: a villager's art (art), a friend (fr), Dizzy, or a drawing of its own (f) */
function catActor(k,o,cam){ const s=placeKait(o.y)/WORLD_ZOOM, al=o.a===undefined?1:o.a, wrap=f=>()=>{ if(al<=0) return; b.save(); if(al<1) b.globalAlpha*=al; f(o.x-cam.x,o.y-cam.y); b.restore(); };
  if(o.art) return {y:o.y,o:'cat'+k,sh:c=>{ if(al>0.4) folkShadow(c,o,o.x-cam.x,o.y-cam.y,s); },f:wrap((x,y)=>drawFolk(b,o,x,y,s))};
  if(o.fr) return {y:o.y,o:'cat'+k,f:wrap((x,y)=>drawFriendMap(b,o.fr,x,y-(o.lift||0),FRIEND_MAP*s,o.anim||(o.moving?'walk':undefined),o.mood,!!o.flip))};
  return {y:o.y,o:'cat'+k,f:wrap((x,y)=>o.f(x,y,s*WORLD_ZOOM,o))}; }
function catUnder(cam){ const S=catS();
  if(G.area==='gallery'&&S.wk&&!S.wall) catCracks(cam,S.wk);
  if(G.area==='gallery'&&S.wall){ const H=catHoleImg(), k=CAT.wall?clamp((G.t-CAT.wall)/260,0,1):1; b.save(); b.globalAlpha=k; b.imageSmoothingEnabled=true; b.drawImage(H.c,H.x-cam.x,H.y-cam.y,H.w,H.h); b.restore(); }
  if(G.area==='heartsdoor') drawGreatDoor(cam); }
function catOver(cam){ for(const p of CAT.fx) if(p.dust){ const q=p.t/p.life; b.save(); b.globalAlpha=0.5*(1-q); b.fillStyle='#b8b0a8'; b.beginPath(); b.arc(p.x+p.vx*p.t-cam.x,p.y+p.vy*p.t+0.00002*p.t*p.t-cam.y,p.dust*(0.5+q),0,TAU); b.fill(); b.restore(); } }
function catTop(cam){ const A=G.area, S=catS(), P=G.player;
  if(A==='catstair') catNameHearts(cam);
  if(A==='chapel'&&CAT.snake>0) drawGlassSnake(cam,CAT.snake);
  if(A==='heartsdoor') drawDoorHearts(cam);
  for(const p of CAT.fx) if(!p.dust){ const q=p.t/900; glowAt(p.x-cam.x,p.y-cam.y,14+34*q,V_MID,0.8*(1-q)); }
  /* the flame in her hand, going up as she lights it again; and when it's low, her breath */
  if(catBelow()&&!CAT.on&&!CAT.mem){ const s=placeKait(), up=CAT.up; if(up>0) glowAt(P.x-cam.x,P.y-26*s-cam.y,40*(2-up),V_MID,0.5*up);
    const c=catCold(); if(c>0.45){ const q=(G.t%2900)/1500; if(q<1){ const d=P.dir>=1&&P.dir<=3?1:P.dir>=5?-1:0; if(P.dir!==0){ const bx=P.x+d*(8+10*q)*s-cam.x, by=P.y+12-(d?56+6*q:53-4*q)*s-cam.y, r=(3+6*q)*s, g=b.createRadialGradient(bx,by,0,bx,by,r); g.addColorStop(0,'rgba(226,234,255,'+0.42*Math.sin(q*Math.PI)*c+')'); g.addColorStop(1,'rgba(226,234,255,0)'); b.fillStyle=g; b.beginPath(); b.arc(bx,by,r,0,TAU); b.fill(); } } } }
  for(const k in CAT.A){ const o=CAT.A[k]; if(o.top&&!o.hide&&o.a!==0) o.top(o.x-cam.x,o.y-cam.y,placeKait(o.y),o); }
  if(CAT.over) CAT.over(cam);
  if(CAT.mem) drawCatMemory(); 
  if(CAT.flash>0){ b.save(); b.globalAlpha=Math.min(1,CAT.flash); b.fillStyle=CAT.flashCol||'#f4ecff'; b.fillRect(-2,-2,SCR_W/ZV+4,VIEW_H/ZV+4); b.restore(); } }
for(const k of CAT_PLACES) Object.assign(DUNG[k]||(DUNG[k]={}),{dark:catDark,lights:catLights,max:()=>CAT.on||catAlone()||k==='heartsdoor'||k==='banquet'||!catPests(k).length?0:(k==='gallery'?3:k==='catstair'?1:2)+(catCold()>0.7?1:0),
  ents:catEnts,under:catUnder,over:catOver,top:catTop,solid:catSolid,target:catTarget,act:catAct,tick:catTick,noHome:()=>catAlone()||CAT.on,enter:from=>{ const S=catS(); S.lit=1; if(from==='graveyard'||S.flame===undefined) S.flame=1; CAT.hearts=0; CAT.snake=S.snake?1:0; if(from==='graveyard') S.said=0; },
  open:to=>to==='banquet'?!!catS().door&&!catAlone():true});
DUNG.heartsdoor.a=['banquet','graveyard']; 
Object.assign(DUNG.graveyard||(DUNG.graveyard={}),{dark:()=>catLit()?{rgb:[28,16,60],a:0.34,r:74,col:'#c8b0ff',la:0.35}:null,lights:catLights,ents:cam=>lantEnts(cam).concat(Object.keys(CAT.A).filter(k=>!CAT.A[k].hide).map(k=>catActor(k,CAT.A[k],cam))),top:cam=>{ if(CAT.dawnLight) drawCatDawn(cam); if(CAT.over) CAT.over(cam); },under:drawGraveCovers,over:catOver,solid:catSolid,target:catTarget,act:catAct,tick:catTick,pool:()=>catLit()?catPests('graveyard'):[]});
Object.defineProperty(DUNG.graveyard,'back',{configurable:true,get:()=>catLit()?'graveyard_spooky':null});
/* ---------- the flame, by the clock ---------- */
function drawCatHud(){ if(!catBelow()||CAT.on||catAlone()||G.scene==='story'||clockHidden()) return; const f=catFlame(), w=34, h=48, top=clockY()<20, x=top?CLOCK.x-w-4:CLOCK.x+CLOCK.w-w, y=top?clockY():clockY()-h-4,      /* (over the clock on a wide screen: beside it, a message lay over it) */
     cx=x+w/2, low=f<FLAME_LOW&&f>0, gut=low?0.75+0.25*Math.sin(G.t/90)*Math.sin(G.t/233):1;
  rpgWin({x,y,w,h},CLOCK_GLASS); const sH=4+10*f, by=y+h-7;           /* (the candle's shorter, the less there is) */
  b.save(); b.fillStyle='rgba(8,8,28,.55)'; b.beginPath(); b.ellipse(cx,by+0.5,9.5,2.6,0,0,TAU); b.fill(); b.fillStyle='#c79a4a'; b.beginPath(); b.ellipse(cx,by-0.5,9,2.3,0,0,TAU); b.fill(); b.fillStyle='#8a6428'; b.beginPath(); b.ellipse(cx,by-0.9,6.2,1.4,0,0,TAU); b.fill();
  b.fillStyle='#e9e0f2'; b.beginPath(); b.roundRect(cx-3.6,by-1-sH,7.2,sH,1.6); b.fill(); b.fillStyle='#b9a9d2'; b.fillRect(cx+1,by-0.4-sH,2.2,sH-1); b.strokeStyle='#2a1c3c'; b.lineWidth=1.1; b.beginPath(); b.moveTo(cx,by-1-sH); b.lineTo(cx,by-3.4-sH); b.stroke(); b.restore();
  if(f>0){ const fh=(7+13*f)*gut; glowAt(cx,by-3-sH-fh*0.4,fh*1.05,V_MID,0.55*gut); catFlameAt(b,cx,by-2-sH,fh,9); }
  else { const q=(G.t%2600)/2600; b.save(); b.strokeStyle='rgba(210,214,235,'+(0.5*(1-q))+')'; b.lineWidth=1.3; b.beginPath(); b.moveTo(cx,by-4-sH); b.bezierCurveTo(cx-4,by-10-sH-6*q,cx+4,by-15-sH-6*q,cx+Math.sin(G.t/500)*2,by-20-sH-6*q); b.stroke(); b.restore(); } }
drawClockBack=(was=>function(){ was(); drawCatHud(); })(drawClockBack);
/* what's only there in the violet light: two of the chests, fading in and out with it (their place is nowhere while it's low) */
const CAT_GHOST={k3:'gallery',k7:'library'};
CHESTS.forEach(q=>{ const at=CAT_GHOST[q.id]; if(at&&!q.soon){ Object.defineProperty(q,'area',{configurable:true,enumerable:true,get:()=>catSee(0.3)>0?at:'-'}); q.ghost=1; } if(q.id==='k6'&&!q.soon) Object.defineProperty(q,'area',{configurable:true,enumerable:true,get:()=>G.dung&&catS().snake?'chapel':'-'}); });
drawChest=(was=>function(c,q,x,y,s){ if(!q.ghost) return was(c,q,x,y,s); const a=catSee(0.3); c.save(); c.globalAlpha*=a*0.92; was(c,q,x,y,s); c.restore(); if(!hlDrawing) glowAt(x,y-9*s,24*s,V_MID,0.3*a); })(drawChest);

/* what speaks without being anybody (a door, a book, a back by the fire) shows itself in the talk box: a piece of the painting, or his shape, dark */
let CAT_BACK=null;
endFace=(was=>function(who,x,y,w,h){ const L=who.look; if(!L) return was(who,x,y,w,h);
  b.save(); b.beginPath(); b.roundRect(x,y,w,h,4); b.clip(); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high';
  if(L==='back'){ const im=portraitImg('dracula'); glowAt(x+w/2,y+h*0.45,w*0.8,'#a83a18',0.5+0.06*Math.sin(G.t/230));
    if(im&&!CAT_BACK){ CAT_BACK=document.createElement('canvas'); CAT_BACK.width=im.naturalWidth; CAT_BACK.height=im.naturalHeight; const g=CAT_BACK.getContext('2d'); g.drawImage(im,0,0); g.globalCompositeOperation='source-in'; g.fillStyle='#120a12'; g.fillRect(0,0,CAT_BACK.width,CAT_BACK.height); }
    if(CAT_BACK){ const ph=h-4, pw=ph*CAT_BACK.width/CAT_BACK.height; b.drawImage(CAT_BACK,x+(w-pw)/2,y+4,pw,ph); } }
  else{ const im=placeKeyImg(L[0],L[0]); if(im){ const k=im.naturalWidth/placeW(PLACES[L[0]]), sh=L[3], sw=sh*w/h; b.drawImage(im,(L[1]-sw/2)*k,(L[2]-sh/2)*k,sw*k,sh*k,x,y,w,h); } glowAt(x+w/2,y+h/2,w*0.7,who.ghost,0.14+0.03*Math.sin(G.t/500)); }
  b.restore(); })(endFace);

/* ================= the two fights ================= */
PEOPLE_PORTRAITS['the heart collector']='assets/sprites/portrait_collector.webp'; TALK_VOICE['the heart collector']=[92,'triangle'];
Object.assign(PESTS,{
  dracboss:{name:"Dracula",proper:true,stands:['spell','bats'],hp:9500,acts:2,atk:360,slips:3,def:24,agi:25,xp:0,coin:0,min:1,col:'#7a1830',lv:40,where:'banquet',boss:true,size:1.08,noLore:true,noChamp:true,noFlee:CATW.noFlee,intro:CATW.intro,outro:"",music:'boss2',about:"",skills:[
    {name:"Slash",kind:'hit',pow:1.15,w:3,fx:'claw',atk:'attack'},
    {name:"Midnight Snack",kind:'hit',pow:0.95,w:2,fx:'bite',atk:'attack2',drain:0.6},
    {name:"Cloud of Bats",kind:'multi',pow:0.42,hits:4,w:2,fx:'caw',atk:'bats'},
    {name:"Hellfire",kind:'multi',pow:0.55,hits:3,w:2,fx:'coatfire',atk:'spell',ms:1500},
    {name:"Soul Steal",kind:'all',pow:0.5,w:1.5,fx:'curse',atk:'spell',drain:0.3},
    {name:"Dramatic Entrance",kind:'all',pow:0.2,w:1,fx:'wail',atk:'spell',st:'scared',p:0.35,once:0.99}]},
  collector:{name:"Heart Collector",hp:13400,acts:3,atk:740,slips:3,def:22,agi:21,xp:33000,coin:900,min:1,col:'#4a3f4c',lv:42,where:'banquet',boss:true,size:1.1,noChamp:true,noFlee:CATW.collNoFlee,intro:CATW.collIntro,outro:"",music:'boss',
    about:"He's never written off a debt in his life. He loses count when too much goes on at once.",skills:[
    {name:"Collection",kind:'hit',pow:0.82,w:3,fx:'bash',atk:'attack'},
    {name:"Payment Due",kind:'due',w:2.4,fx:'curse'},
    {name:"Interest",kind:'all',pow:0.46,w:2,fx:'curse',atk:'attack'},
    {name:"Late Fees",kind:'multi',pow:0.48,hits:3,w:1.4,fx:'paper',atk:'attack'},
    {name:"Audit",kind:'audit',w:2,fx:'fade'}]}});
Object.assign(GOODS,{
  potroast:{name:"Pot Roast",value:0,kind:'food',col:'#8a4a28',use:{hp:100},flavor:"It was in a wall. It's perfectly good."},
  ledgerpage:{name:"Page of the Ledger",value:260,kind:'drop',col:'#d8ccb0',flavor:"A list of names, with a line through every one. The lines are fading."},
  brassheart:{name:"Little Brass Scales",value:1100,kind:'drop',col:'#c8963c',flavor:"Whatever you put on them, they come out even. He'd have hated that."},
  veillantern:{name:"Veil Lantern",value:0,kind:'quest',pic:'veil lantern',flavor:"Old iron, and cold to hold. One flame left in it that can call somebody. Just the one."}});
PEST_DROPS.collector=['ledgerpage','brassheart'];
for(const [k,of] of [['midnight_snack'],['cloud_of_bats'],['hellfire'],['soul_steal'],['dramatic_entrance'],['enough','dark_inferno']]) if(FX_USE[of||k]&&!FX_USE['dracboss_'+k]) FX_USE['dracboss_'+k]=JSON.parse(JSON.stringify(FX_USE[of||k]));
for(const k of ['dracboss_hellfire','hellfire']) if(FX_USE[k]) Object.assign(FX_USE[k],{from:20});      /* (the sheet from where the fireball bursts: its flight is drawCoatFire's) */
SELF_KINDS.push('due','audit');
/* ---------- how they look ----------
   Dracula: his own pictures as the boss, facing the party (tools/build_dracboss.py, js/data/dracboss.js; each trimmed frame with its place in its cell). The Collector: one picture so far (stand_collector.webp), swaying and leaning in code; once
   ENEMY_ANIM.collector has a sheet (img), that's used and none of this is. */
{ const D=DRACBOSS_ART, [,,w,h,x,y]=D.stance.f[0]; ENEMY_ANIM.dracboss={k:D.k,img:'assets/sprites/enemy_dracboss.webp',...Object.fromEntries(['stance','attack','attack2','spell','bats'].map(k=>[k,{ax:D.ax,ay:D.ay,f:D[k].f}]))};
  ENEMY_ART.dracboss={ax:(D.ax-x)*D.k,ay:(D.ay-y)*D.k,r:[0,0,w*D.k,h*D.k]}; }
ENEMY_FPS_OF.dracboss={stance:12};
/* Hellfire (the user, Dec 24): he flings his coat open and the fireballs fly out of it, one for each hit, gathering in its lining and landing as each hit does */
const COAT_FLY=430, COAT_AT=[[0.62,0.40],[0.74,0.30],[0.58,0.55],[0.80,0.48]];
/* (his own in the party's: turned round, at whoever it was aimed at, or if they've fallen before it's off, someone else) */
const coatBox=id=>{ const s=slotOf(id), h=s.y-headOf(id), w=h*1.06; return {x:s.x-w*0.5,y:s.y-h,w,h}; };
function drawCoatFire(targets){ const A=B.anim, f=A&&A.foe, mine=!f&&A&&A.aims; if(!f&&!mine) return; const r=f?foeBox(f):coatBox(A.who), hit=animHit(A), own=footY(f||A.who), L0=[];      /* (each at its own depth on its way, so whoever stands nearer is over it: inDepth, 12-battle.js) */
  targets.forEach((id,i)=>{ const at=hit+i*FLURRY_GAP, q=(A.t-(at-COAT_FLY))/COAT_FLY; if(q<-0.75||q>=1) return; if(mine&&(q<0.1||!id)&&!liveFoes().includes(id)){ const L=liveFoes(); if(!L.length) return; id=A.aims[i]=L[ri(0,L.length-1)]; } const [u,v]=COAT_AT[i%COAT_AT.length], x0=r.x+r.w*(mine?1-u:u), y0=r.y+r.h*v, S=sheetSpot(id), g=clamp(1+q/0.75,0,1), w=0.9+0.1*Math.sin(G.t/38+i*2);
    const spot=p=>{ const e=p*p*(0.45+0.55*p); return [x0+(S.x-x0)*e,y0+(S.y-y0)*e-Math.sin(Math.PI*p)*(16+i*9)]; };
    if(q<=0){ L0.push({y:own,f:()=>{ const z=g*g; glowAt(x0,y0,30*z*w,'#ff5a1e',0.8*z); glowAt(x0,y0,14*z*w,'#ffc25a',z); glowAt(x0,y0,6*z,'#fff4d0',z); }}); return; }      /* (gathering in the lining) */
    L0.push({y:own+(footY(id)-own)*q,f:()=>{ for(let n=9;n>=1;n--){ const p=q-n*0.035; if(p<0) continue; const [x,y]=spot(p), k=1-n/10; glowAt(x+Math.sin(G.t/50+n*1.7)*2,y-n*0.7,(9+15*k)*w,n>5?'#c8300f':'#ff6a22',0.5*k+0.08); }
    const [x,y]=spot(q); glowAt(x,y,34*w,'#ff5a1e',0.85); glowAt(x,y,17*w,'#ffb648',1); glowAt(x,y,8,'#fff6dc',1); }}); }); inDepth(L0); }
drawFoeFx=(was=>function(fx,k,targets){ if(fx!=='coatfire') return was(fx,k,targets); })(drawFoeFx);
drawFoeBars=(was=>function(...a){ const A=B&&B.anim; if(A&&A.kind==='enemy'&&A.fx==='coatfire'&&A.foe&&!B.over) drawCoatFire(A.targets||[]); else if(A&&A.aims&&FX2&&!B.over) drawCoatFire(A.aims); return was(...a); })(drawFoeBars);      /* (drawn here, over everyone: a move with a sheet has no drawn effects of its own) */
const COLL_REAL=!!(ENEMY_ANIM.collector&&ENEMY_ANIM.collector.img), COLL_PIC={w:405,h:560,foot:0.62,k:0.98,jars:[[185,257],[205,265],[226,253],[242,280],[271,309]]};
if(!COLL_REAL){ ENEMY_ART.collector={ax:COLL_PIC.w*COLL_PIC.foot*COLL_PIC.k,ay:(COLL_PIC.h-4)*COLL_PIC.k,r:[0,0,COLL_PIC.w*COLL_PIC.k,COLL_PIC.h*COLL_PIC.k]}; }
const collImg=()=>{ const im=catPic('stand_collector'); return catOk(im)?im:null; };
enemySheet=(was=>function(sp){ return sp==='collector'&&!COLL_REAL?collImg():was(sp); })(enemySheet);
drawEnemyArt=(was=>function(c,sp,cx,footY,s,pose){
  if(sp==='dracboss'){ const im=enemySheet(sp); if(!im) return false; const A=enemyAnim(sp,pose&&pose.kind)||ENEMY_ANIM.dracboss.stance, n=A.f.length, i=pose&&pose.f!=null?clamp(Math.floor(pose.f),0,n-1):Math.floor(((pose&&pose.t)||0)*enemyFps(sp,'stance')/1000)%n, [sx,sy,w,h,ox,oy]=A.f[i], k=(s||1)*DRACBOSS_ART.k/SC;
    c.save(); c.translate(cx,footY); c.scale(k,k); c.imageSmoothingEnabled=true; c.drawImage(im,sx,sy,w,h,ox-A.ax,oy-A.ay,w,h); c.restore(); return true; }
  if(sp==='collector'&&!COLL_REAL){ const im=collImg(); if(!im) return false; const k=(s||1)*COLL_PIC.k/SC, A=B&&B.anim&&B.anim.foe&&B.anim.foe.sp==='collector'&&!B.anim.self?B.anim:null, q=A?clamp(A.t/A.ms,0,1):0, t=pose&&pose.t!=null?pose.t:0, aud=B&&B.coll&&B.coll.audit;
    const lean=A?-0.17*Math.sin(Math.min(1,q*1.35)*Math.PI)+0.05*Math.sin(clamp(q*4,0,1)*Math.PI):Math.sin(t/1300)*0.012+(aud?0.03:0), br=1+Math.sin(t/900)*0.006;
    c.save(); c.translate(cx,footY); c.rotate(lean); c.scale(k,k*br); c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high'; c.drawImage(im,-COLL_PIC.w*COLL_PIC.foot,-(COLL_PIC.h-4)); c.restore();
    if(c===b&&B&&B.coll&&!hlDrawing){ const n=Object.keys(B.coll.held).length, ca=Math.cos(lean), sa=Math.sin(lean); COLL_PIC.jars.slice(0,n).forEach(([x,y],i)=>{ const X=(x-COLL_PIC.w*COLL_PIC.foot)*k, Y=(y-COLL_PIC.h)*k; glowAt(cx+X*ca-Y*sa,footY+X*sa+Y*ca,(17+3*Math.sin(G.t/160+i))*s,'#ff4a6a',0.75+0.2*Math.sin(G.t/160+i)); }); }
    return true; }
  return was(c,sp,cx,footY,s,pose); })(drawEnemyArt);
/* ---------- Dracula: he can't be beaten, not like this ---------- */
const DRAC_KEEP=0.42, DRAC_ROUNDS=7, DRAC_END={name:"ENOUGH.",kind:'all',pow:12,fx:'curse',atk:'spell',ms:1500,pierce:true};
const bagSnap=()=>JSON.stringify([G.goods,G.crops,G.seeds]), bagBack=s=>{ [G.goods,G.crops,G.seeds]=JSON.parse(s); };
function dracEnough(){ const D=B&&B.drac; if(!D||D.done||B.over) return; D.done=1; const f=D.f; B.turn='enemy'; B.order=[]; B.skipParty=true; B.log=big(CATW.enough); f.st={roundN:f.st.roundN}; if(B.pending) B.pending=0;
  sfxAt('cat_enough'); quake(5,900); focus(f); for(let i=0;i<26;i++) glow({x:EX+rnd(-50,50),y:EY+rnd(-10,60),vy:-rnd(0.05,0.16),size:rnd(4,8),life:rnd(600,1300),col:i%2?'#ff3a4a':'#7a3aff',fin:true}); bLater(()=>{ if(B&&B.drac) foeTurn(f,DRAC_END); },1500); }
function dracOver(){ const D=B&&B.drac; if(!D||D.gone) return; D.gone=1; bLater(()=>{ if(!B||!B.drac) return; const S=B.drac; bagBack(S.bag); if(S.pep!==undefined) G.pep=S.pep;
    B.party.forEach(id=>{ const M=member(id); M.hp=Math.max(1,Math.round(M.maxhp*0.5)); M.mp=Math.max(M.mp,S.snap[id][1]); }); B=null; releaseSheets(); G.scene='world'; setMusic(null); if(S.test) return S.test(); catBite(); },1700); }
/* ---------- the Heart Collector ---------- */
const HEART_SHARE=0.2, AUDIT_REST=3, COLL_BY=[1,0.42,0.58,0.74,0.93,1];      /* (COLL_BY: his HP by how many of them there are; his blows go by its 0.6th power) */
const collUp=()=>B.party.filter(standing), collNeed=()=>Math.min(3,Math.max(2,collUp().length));
function collTake(id){ const C=B.coll, M=member(id); if(C.held[id]) return; C.held[id]=M.maxhp; M.maxhp=Math.max(1,Math.round(M.maxhp*(1-HEART_SHARE))); M.hp=Math.min(M.hp,M.maxhp); const s=slotOf(id); C.fly.push({x:s.x,y:(s.y+headOf(id))/2,t:0}); sfxAt('cat_heart_take'); pop("♥",s.x,headOf(id)-16,'#ff6a8a',30); }
function collBack(all){ const C=B&&B.coll; if(!C) return 0; let n=0; for(const id in C.held){ const M=member(id), was=M.maxhp; M.maxhp=C.held[id]; if(all&&M.hp>0){ M.hp=Math.min(M.maxhp,M.hp+M.maxhp-was); const s=slotOf(id); healFx(id); pop("♥",s.x,headOf(id)-10,'#ff9ab0',26); } n++; } C.held={}; return n; }
/* (it compounds: a little more each time he charges it, till an audit goes wrong and he loses his place) */
function collInterest(C,sk,held){ const n=C.rate||0; C.rate=n+1; return {...sk,name:"Interest at "+(10+n*5)+"%",pow:sk.pow*(1+0.2*n)*(1+0.1*held)}; }
function collKind(P){ return P.kind==='attack'||P.kind==='tweet'?'attack':P.kind==='song'||P.x&&P.x.song?'song':P.kind==='skill'||P.kind==='karate'?'skill':P.kind; }
/* something hit him while he's counting */
function collHit(f){ const C=B.coll, A=C.audit; if(!A||!C.kind||A.broke) return; if(A.kinds[C.kind]) return; A.kinds[C.kind]=1; const n=Object.keys(A.kinds).length, need=collNeed();
  if(n>=need){ A.broke=true; return; } focus(f); pop(CATW.kinds[Math.min(n,CATW.kinds.length)-1],EX,EY-24-n*18,'#ffe6a0',20); }
function collBroke(f){ const C=B.coll, n=Object.keys(C.held).length; C.audit=null; C.lastAudit=B.roundN; C.rate=0; f.st.guard=0; f.st.bound=1; focus(f); B.gapMs=1500; B.log=big(n?CATW.lost:CATW.lostNone); collBack(true); sfxAt('cat_lost_count'); quake(4,420);
  for(let i=0;i<18;i++) glow({x:EX+rnd(-20,20),y:EY+rnd(-20,30),vx:rnd(-0.12,0.02),vy:-rnd(0.04,0.14),size:rnd(3,6),life:rnd(600,1100),col:'#ff8aa0',fin:true}); }
{ const start=startBattle; startBattle=function(pest,...a){ const r=start(pest,...a), sp=pest.species; if(!B) return r;
    if(sp==='dracboss'||sp==='collector'){ const snap={}; B.party.forEach(id=>{ const M=member(id); snap[id]=[M.hp,M.mp]; });
      if(sp==='dracboss') B.drac={f:B.foes[0],snap,bag:bagSnap(),pep:G.pep,test:pest.test}; else { B.coll={f:B.foes[0],snap,held:{},due:null,dueHit:false,audit:null,lastAudit:0,kind:null,fly:[],test:pest.test}; B.foes[0].mad=true; const f=B.foes[0], n=B.party.length; f.hp=f.maxhp=Math.round(f.maxhp*(COLL_BY[n]||1)); f.atk*=(COLL_BY[n]||1)**0.6; } } return r; };
  /* Dracula never goes below what he keeps, and that's when it ends */
  const up=getsUp; getsUp=function(f){ const D=B&&B.drac; if(D&&f===D.f){ const lo=Math.round(f.maxhp*DRAC_KEEP); if(f.hp<lo||f.hp<=0){ f.hp=lo; D.end=true; } return false; } return up(f); };
  const worn=wornOut; wornOut=function(){ const D=B&&B.drac; if(!D) return worn(); if(B.over||B.party.some(standing)) return false; D.end=true; if(D.done) dracOver(); else if(!D.fell){ D.fell=1; D.done=1; bLater(()=>{ if(B&&B.drac){ B.log=big(CATW.enough); dracOver(); } },900); } return true; };
  const after=afterAction; afterAction=function(){ if(!B||B.over) return after(); const D=B.drac, C=B.coll;
    if(D){ if(D.done){ if(B.pending>0){ bLater(afterAction,120); return; } dracOver(); return; } if(D.end&&!(B.pending>0)){ dracEnough(); return; } }
    if(C&&!(B.pending>0)&&C.f.hp>0){ if(C.due&&C.dueHit&&member(C.due).maxhp){ const id=C.due; C.due=null; C.dueHit=false; if(!C.held[id]){ B.log=big(CATW.takes(PARTY_INFO[id].name)); collTake(id); } } if(C.audit&&C.audit.broke) collBroke(C.f); C.kind=null; }
    return after(); };
  const round=newRound; newRound=function(){ round(); const D=B&&B.drac; if(D&&B.roundN>DRAC_ROUNDS&&!D.done){ B.order=[]; bLater(dracEnough,60); } };
  const next=nextActor; nextActor=function(){ if(B&&!B.over&&B.drac&&B.drac.done) return; return next(); };
  const foe=foeTurn; foeTurn=function(f,force){ const C=B&&B.coll, D=B&&B.drac; if(D&&D.end&&!D.done){ dracEnough(); return; } if(!C||f!==C.f||force||B.over) return foe(f,force); const A=C.audit;
    if(A){ if(B.roundN<=A.till){ focus(f); f.st.guard=1; B.log=CATW.counting; bLater(nextActor,900); return; }
      C.audit=null; C.lastAudit=B.roundN; f.st.guard=0; f.st.charge=1; const h=Math.round(f.maxhp*0.04); f.hp=Math.min(f.maxhp,f.hp+h); focus(f); pop("+"+h,EX,EY-10,'#8fe07a'); sfxAt('cat_balance'); B.log=big(CATW.balances); bLater(nextActor,nextWait(1500)); return; }
    return foe(f,force); };
  const pick=pickFoeSkill; pickFoeSkill=function(f){ const C=B&&B.coll, V=B&&B.drac; if(V&&f===V.f){ const L=PESTS.dracboss.skills; if(f.st.hush>0){ const s=L.slice(0,3).filter(x=>x!==V.last), q=s[ri(0,s.length-1)]; V.last=q; return q; }      /* (Hushed: his sword, his teeth and his bats, no spells) */
      let s=V.last?pick(f):L[5]; for(let i=0;i<6&&s===V.last;i++) s=pick(f); V.last=s; return s; }          /* (he comes in as he would; and never the same thing twice running) */
    if(!C||f!==C.f) return pick(f); const hush=f.st.hush>0, K=n=>PESTS.collector.skills.find(s=>s.name===n), held=Object.keys(C.held).length, open=collUp().filter(id=>!C.held[id]), rn=B.roundN||1;
    /* (Hushed: it's all in writing, so the bills and the late fees still come; he can't audit either, and no heart comes home without one) */
    if(rn===1&&!C.said1){ C.said1=1; return K("Payment Due"); }
    const w=[["Collection",C.due?4.5:2.4],["Payment Due",!C.due&&open.length>1&&f.lastSk!=='due'?2.6:0],["Interest",hush?0:1.9+held*0.5],["Late Fees",1.5],["Audit",!hush&&held>0&&rn-(C.lastAudit||0)>=AUDIT_REST&&rn>1?1+held*1.3:0]]; let t=w.reduce((a,x)=>a+x[1],0)*Math.random(); for(const [n,v] of w){ t-=v; if(t<=0&&v>0) return n==="Interest"?collInterest(C,K(n),held):K(n); } return K("Collection"); };
  const who=pickFoeTarget; pickFoeTarget=function(live){ const C=B&&B.coll; if(C&&C.due&&live.includes(C.due)&&Math.random()<0.75) return C.due; return who(live); };
  const pep=pepFill; pepFill=function(id,n){ const C=B&&B.coll; if(C&&C.due===id&&n>0) C.dueHit=true;
    if(C&&C.fee&&n>0&&B.turn==='enemy'&&G.coins>0){ const k=Math.min(G.coins,ri(35,60)), s=slotOf(id); G.coins-=k; C.took=(C.took||0)+k; pop("-"+k+"c",s.x,headOf(id)-20,'#ffd24a'); }      /* (late fees: all back once it's over, either way) */
    return pep(id,n); };
  const hits=foeHits; foeHits=function(f,sk,...a){ const C=B&&B.coll; if(!C||f!==C.f) return hits(f,sk,...a); focus(f); if(C.due&&sk.kind!=='audit') C.tried=true; C.fee=sk.name==='Late Fees';
    if(sk.kind==='due'){ const L=collUp().filter(id=>!C.held[id]); if(!L.length){ B.log=""; return; } C.due=L[ri(0,L.length-1)]; C.dueHit=false; C.tried=false; C.dueT=G.t; sfxAt('cat_stamp'); B.log=big(CATW.due(PARTY_INFO[C.due].name)); return; }
    if(sk.kind==='audit'){ C.audit={till:B.roundN+1,kinds:{},broke:false}; f.st.guard=1; sfxAt('cat_page'); B.log=big(CATW.counts); return; }
    if(a[1]) sk={...sk,pow:sk.pow*0.7};                 /* (after an audit goes his way: hard, but never someone from full to nothing) */
    return hits(f,sk,...a); };
  const tick=memberTicks; memberTicks=function(id){ const C=B&&B.coll; if(C&&C.due===id&&!C.dueHit&&C.tried) C.due=null;      /* (he always gets one try at it) */ return tick(id); };
  const mv=runMove; runMove=function(id,P,...a){ if(B&&B.coll) B.coll.kind=collKind(P); return mv(id,P,...a); };
  const hit=hitFoe; hitFoe=function(f,...a){ const n=hit(f,...a); if(B&&B.coll&&f===B.coll.f&&n>0&&B.turn!=='enemy') collHit(f); return n; };
  const win=winFight; winFight=function(){ const C=B&&B.coll; if(C&&!B.over&&!C.test){ const S=catS(); S.collector=G.day; } if(C&&!B.over){ collBack(false); G.coins+=C.took||0; C.took=0; } return win(); };
  const end=endBattle; endBattle=function(){ const C=B&&B.coll; if(!C) return end(); const over=B.over, snap=C.snap; collBack(false); G.coins+=C.took||0; C.took=0;
    if(over==='win'){ B.party.forEach(id=>{ const M=member(id); M.hp=Math.max(1,M.hp); }); const T=C.test; end(); if(T) T('win'); else catAfter(); return; }
    for(const id in snap){ const M=member(id); if(M){ M.hp=Math.max(1,snap[id][0]); M.mp=snap[id][1]; } } const T=C.test; B=null; releaseSheets(); G.scene='world'; setMusic(areaMusic()); if(T) T('lose'); else catLost(); };
  /* over the field: the bill on whoever's marked, a heart flying to him, and how many he has */
  const tags=drawStatusTags; drawStatusTags=function(...a){ const r=tags(...a); const C=B&&B.coll; if(C&&!B.over) drawCollMarks(C); return r; }; }
function drawCollMarks(C){ if(C.due&&standing(C.due)){ const s=slotOf(C.due), q=clamp((G.t-(C.dueT||0))/220,0,1), z=(2.4-1.4*q)*(1+0.03*Math.sin(G.t/200)), x=s.x-2, y=headOf(C.due)-20+Math.sin(G.t/420)*2; b.save(); b.globalAlpha=q; b.translate(x,y); b.rotate(-0.12); b.scale(z,z);
    b.fillStyle='#f4ead0'; b.strokeStyle='#2a1c18'; b.lineWidth=1.4; b.beginPath(); b.rect(-10,-12,20,23); b.fill(); b.stroke(); b.strokeStyle='#a89878'; b.lineWidth=1; for(let i=0;i<3;i++){ b.beginPath(); b.moveTo(-7,-8+i*3.4); b.lineTo(i===2?2:7,-8+i*3.4); b.stroke(); } b.fillStyle='#c81e3a'; heartPath(b,0,5,4.2); b.fill(); b.restore(); }
  C.fly=C.fly.filter(p=>{ if(!p.g) p.g=G.t; p.t=G.t-p.g; const r=foeBox(C.f), q=clamp(p.t/900,0,1), e=q*q*(3-2*q), x=p.x+(r.x+r.w*0.5-p.x)*e, y=p.y+(r.y+r.h*0.5-p.y)*e-Math.sin(q*Math.PI)*46; b.save(); b.fillStyle='#ff5a7a'; heartPath(b,x,y,8); b.fill(); b.fillStyle='#ffd0da'; heartPath(b,x-1.4,y-1.6,3.4); b.fill(); b.restore(); glowAt(x,y,20,'#ff5a7a',0.6); return q<1; }); }

/* ================= the scenes ================= */
const catZ=z=>WIDE?z:z*0.78;      /* (a tall screen's narrower: a little further off, so everyone who's talking is in it) */
const catY=(y,d=44)=>WIDE?y:y+d;                /* (and lower, clear of the words) */
const catFriends=()=>G.party.filter(id=>id!=='kaitlyn'&&id!=='dracula'), catBlack={fade:'out',ms:1};
const drac=o=>catPut('D',{art:'dracula',name:'Dracula',...o}), dracFace=d=>({run:()=>{ const o=CAT.A.D; if(o){ o.dir=d; o.dirTo=d; } }});
/* the party behind her: where each stands (feet) */
const catStand=(L,o={})=>catFriends().forEach((id,i)=>{ const q=L[i%L.length]; catPut(id,{fr:id,x:q[0],y:q[1],flip:!!q[2],...(typeof o==='function'?o(id,i):o)}); });
const HALL=[[386,368],[576,368],[344,392],[618,392],[310,360]];
const catArt=()=>{ folkSheet('dracula'); lisaImg(); lisaBack(); enemySheet('dracboss'); collImg(); portraitImg('the heart collector'); ['dracula','dracula-grin','dracula-amazed','dracula-sad','dracula-offended'].forEach(portraitImg); return catOk(draculaImg())&&!!enemySheet('dracboss')&&!!lisaImg()&&!!folkSheet('dracula'); };
const catReady=()=>{ const t0=performance.now(); return {until:()=>{ placeExtras(G.area); return catArt()&&catLoaded()||performance.now()-t0>12000; }}; };
const catFight=(sp,lv)=>({run:()=>{ G.scene='world'; enterBattle({species:sp,lv,x:G.player.x,y:G.player.y,hp:pestStats(sp,lv).hp}); }});
/* ---------- the first time in his hall ---------- */
function catMeet(){ const S=catS(); catBegin(); catArt(); G.player.moving=false; CAT.fromFade=true;
  drac({x:480,y:236,dir:0}); catStand(HALL.map(([x,y])=>[x,y+70]));
  playStory([catReady(),{wait:300},catGoes('K',[[480,330]],{dir:0}),...catFriends().map((id,i)=>catGoes(id,[HALL[i%5]])),catDone('K'),WIDE?catLook(480,288,1.25):catLook(480,278,0.74),{wait:900},...catLines(CATW.meet,{turn:[{wait:500},dracFace(4),{wait:600},...meetIn('st_drac',1300)]}),...meetOut(),{wait:300},
    {run:()=>{ sfxAt('cat_enough'); quakeMap(700); }},{wait:700},{run:()=>{ OP.zTo=1; }},catFight('dracboss',Math.max(40,Math.round(partyLevel())+2))]); }
/* ---------- he has won ---------- */
function catBite(){ const S=catS(); catBegin(); catMove('banquet',470,342,2); G.scene='world'; setMusic(null);
  const at={ivy:[404,366],tex:[346,378],tituba:[582,370],tiny:[630,384],dizzy:[372,398]};
  playStory([catBlack,{run:()=>{ drac({x:500,y:352,dir:6}); catFriends().forEach(id=>{ const q=at[id]||[440,430]; catPut(id,{fr:id,x:q[0],y:q[1],anim:id==='tex'?'fumble':id==='tituba'?'curl':undefined,flip:q[0]>500}); }); OP.cam={x:484,y:322,tx:484,ty:322}; OP.z=OP.zTo=catZ(1.55); OP.shock=0; }},catReady(),{wait:900},{fade:'in',ms:1600},{wait:700},
    ...catLines(CATW.bite,{hiss:[catGoes('D',[[492,351]],{sp:0.4,dir:6}),catDone('D'),{run:()=>{ sfx('ssssss',0.9); const o=CAT.A.ivy; if(o) Object.assign(o,{path:[[430,360]],sp:0.9}); }},{wait:700}],turn:[dracFace(5),{wait:300}]}),{wait:500},
    {until:lisaBackIn},{run:()=>{ CAT.mem={t:0,ph:0,k:0}; sfxAt('cat_memory'); }},{wait:3700},...catLines(CATW.memory,{torches:[{run:()=>{ CAT.mem.t1=G.t; sfxAt('cat_torches'); }},{wait:1500}],dark:[{run:()=>{ CAT.mem.t2=G.t; }},{wait:2000}]}),{wait:900},
    {run:()=>{ CAT.mem.out=G.t; }},{wait:1300},{run:()=>{ CAT.mem=null; for(const k in LISA_BIM) delete LISA_BIM[k]; }},...catLines(CATW.keep,{turn:[dracFace(5),{wait:300}]}),
    {run:()=>{ sfxAt('cat_out'); quakeMap(1500); CAT.flash=1; CAT.flashCol='#e8dcff'; OP.zTo=1.1; catFriends().forEach((id,i)=>{ const o=CAT.A[id]; Object.assign(o,{path:[[440+i*28,470+i*6],[480,545]],sp:7,fling:true,fadeTo:0,fadeMs:900,moving:true}); }); if(typeof windSound==='function') windSound(2.2); }},{wait:450},CATW.gone,{run:()=>sfxAt('cat_slam')},{fade:'out',ms:900},{wait:700},
    /* outside: the four of them, in a heap; the door says what it said */
    {run:()=>{ CAT.A={}; catMove('heartsdoor',-600,120,4); CAT.open=0; CAT.hearts=0; S.lost=G.day; S.flame=1; OP.cam={x:310,y:300,tx:310,ty:300}; OP.z=OP.zTo=catZ(1.15); const H={ivy:[286,322],tex:[318,340],tituba:[352,326],tiny:[318,316],dizzy:[250,334]}; catFriends().forEach(id=>{ const q=H[id]||[300,350]; catPut(id,{fr:id,x:q[0],y:q[1],lift:id==='tiny'?30:0,anim:id==='tex'?'fumble':id==='tituba'?'curl':undefined}); }); }},catReady(),{wait:600},{fade:'in',ms:1300},{wait:900},
    ...catWho('tiny',[CATW.heap]),{wait:500},{run:()=>{ OP.cam={x:OP.cam.x,y:OP.cam.y,tx:310,ty:220}; }},{wait:900},...CATW.carved,{wait:500},{fade:'out',ms:900},{run:()=>{ catEnd(); place(312,268,4); autoSave(); G.scene='world'; if(typeof startWithoutKaitlyn==='function') startWithoutKaitlyn(); else quicheAtTheDoor(); }}]); }
/* his garden, all in shadows: a wall, rows of beets, her walking in and kneeling to a small snake (her shape is Kaitlyn's own, in a long dress: lisaScene);
   then who looks over the wall; then nothing but the oven */
const LISA_IMG={im:null}, lisaImg=()=>{ if(!LISA_IMG.im) LISA_IMG.im=fetchImg('assets/sprites/lisa.webp'); return imgOk(LISA_IMG.im)?LISA_IMG.im:null; };
/* Lisa (tools/build_lisa.py): Kaitlyn's own shape, in a long dress, against the low sun. c: where the middle of her feet is; tall: her height standing; rim: how much sun is on her edge */
let LISA_CV=null;      /* (one frame of her, inked over as the garden darkens, so she never stands out paler than the dark) */
function lisaDraw(c,k,i,x,y,tall,rim,a=1){ const im=lisaImg(); if(!im||typeof LISA_ART==='undefined') return; const F=LISA_ART[k], [sx,sy,w,h,ox,oy]=F[clamp(Math.floor(i),0,F.length-1)], z=tall/LISA_ART.h, g=c.globalAlpha; c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high'; c.globalAlpha=g*a; let src=im, ux=sx, uy=sy; const dk=1-rim; if(dk>0.02){ LISA_CV=LISA_CV||document.createElement('canvas'); if(LISA_CV.width<w||LISA_CV.height<h){ LISA_CV.width=Math.max(LISA_CV.width,w); LISA_CV.height=Math.max(LISA_CV.height,h); } const q=LISA_CV.getContext('2d'); q.globalCompositeOperation='source-over'; q.globalAlpha=1; q.clearRect(0,0,LISA_CV.width,LISA_CV.height); q.drawImage(im,sx,sy,w,h,0,0,w,h); q.globalCompositeOperation='source-atop'; q.globalAlpha=0.94*dk; q.fillStyle='#0a050c'; q.fillRect(0,0,w,h); src=LISA_CV; ux=uy=0; }
  c.drawImage(src,ux,uy,w,h,x+ox*z,y+oy*z,w*z,h*z);
  if(rim>0){ c.globalAlpha=g*a*rim; c.drawImage(im,sx,sy+LISA_ART.rim,w,h,x+ox*z,y+oy*z,w*z,h*z); } c.globalAlpha=g; }
/* she walks in from the left (LISA_IN: from, till, ms), stops, and goes down on one knee with a hand out (LISA_DOWN: when, how long); up again as the torches come */
const LISA_IN=[500,3300], LISA_STRIDE=1450, LISA_DOWN=[3500,2700], LISA_UP=1500;
const lisaPool=(x,y,w,a)=>{ if(a<=0||!lisaBack()) return; const g=b.globalAlpha; b.save(); b.translate(x,y); b.scale(1,0.16); const q=b.createRadialGradient(0,0,w*0.25,0,0,w); q.addColorStop(0,'rgba(24,10,14,'+(0.5*a).toFixed(3)+')'); q.addColorStop(1,'rgba(24,10,14,0)'); b.fillStyle=q; b.fillRect(-w,-w,w*2,w*2); b.restore(); b.globalAlpha=g; };
function lisaScene(t1,s,cx,y,t){ const M=CAT.mem, T=M.t, x1=cx-36*s, tall=128*s, rim=1-t1, [a,z]=LISA_IN, u=clamp((T-a)/(z-a),0,1), v=105/128*tall/LISA_STRIDE, far=v*(z-a);      /* (as far as her stride carries her) */
  const down=M.t1?1-clamp((G.t-M.t1-250)/LISA_UP,0,1):clamp((T-LISA_DOWN[0])/LISA_DOWN[1],0,1);
  lisaPool(x1-far*(1-u)+(u<1?0:down*4*s),y,(15+9*down)*s,1);
  if(u<1){ const n=LISA_ART.walk.length, back=(z-T)/LISA_STRIDE; lisaDraw(b,'walk',(((8/n-back)%1+1)%1)*n,x1-far*(1-u),y,tall,rim); }      /* (she stops with her feet together) */
  else { const q=clamp((T-z)/180,0,1), n=LISA_ART.kneel.length, br=Math.sin(t/1100)*0.0035; if(q<1) lisaDraw(b,'walk',8,x1,y,tall,rim); b.save(); b.translate(x1,y); b.scale(1,1+br); lisaDraw(b,'kneel',down*(n-1),0,0,tall,rim,q); b.restore(); }
  return [x1+72*s,M.t1?1:clamp((T-LISA_DOWN[0]-1500)/1500,0,1)]; }
/* one of those looking over the wall: the villagers' own shapes (LISA_ART.folk), Gerald's hat, Lil's ponytail and all; x, y: the middle of the head, its top; h: how tall, down to the chest */
function wallFolk(c,x,y,h,i){ const im=lisaImg(); if(!im||typeof LISA_ART==='undefined') return; const [sx,sy,w,hh,ox]=LISA_ART.folk[i%LISA_ART.folk.length], z=h/hh; c.imageSmoothingEnabled=true; c.drawImage(im,sx,sy,w,hh,x+ox*z,y,w*z,h); }
/* a beet: leaves up on their stalks, its shoulder out of the ground */
/* a pitchfork held up among them: the middle of its top, its holder's size, its lean (LISA_ART.fork; the wall hides the end of its shaft) */
function wallFork(c,x,y,k,lean){ const im=lisaImg(); if(!im||typeof LISA_ART==='undefined'||!LISA_ART.fork) return; const [sx,sy,w,h,ox]=LISA_ART.fork[0], z=0.46*k; c.save(); c.translate(x,y); c.rotate(lean); c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high'; c.drawImage(im,sx,sy,w,h,ox*z,0,w*z,h*z); c.restore(); }
function beetTop(c,x,y,tall,sw,n,rim){ c.save(); c.translate(x,y); c.transform(1,0,-sw,1,0,0); lisaDraw(c,'beet',n&1,0,0,tall,rim); c.restore(); }
/* the garden and the hills behind it, painted (tools/build_story_backs.py): all of it, and again the wall and what's before it, for those who rise behind it. In shares of its height: top, the wall's top; soil, where she stands; cut, where the wall's own picture starts */
const LISA_BACK={top:0.5044,soil:0.815,cut:565/1134}, LISA_BIM={}, lisaBack=()=>{ const L=['back','wall','soil'].map((k,i)=>LISA_BIM[k]||(LISA_BIM[k]=fetchImg('assets/scenes/lisa_'+k+(i===1?'.webp':'.jpg')))); return L.every(im=>im.complete&&im.naturalWidth>0)?L:null; }, lisaBackIn=()=>!!lisaBack()||Object.values(LISA_BIM).some(im=>im._n>=8);
/* the evening they came: the painting made dark and red once (a multiply every frame is slow on a phone), and laid over the morning's */
function lisaNight(i){ const K='n'+i; if(LISA_BIM[K]) return LISA_BIM[K]; const im=lisaBack()[i], w=1344, h=Math.round(im.naturalHeight*w/im.naturalWidth), cv=document.createElement('canvas'), c=cv.getContext('2d'), H=i===2?h*400:i?h/(1-LISA_BACK.cut):h, y0=h-H; cv.width=w; cv.height=h; c.imageSmoothingQuality='high'; c.drawImage(im,0,0,w,h);
  c.globalCompositeOperation='saturation'; c.globalAlpha=0.45; c.fillStyle='#808080'; c.fillRect(0,0,w,h); c.globalAlpha=1; c.globalCompositeOperation='multiply'; const g=c.createLinearGradient(0,y0,0,h); [[0,'#1c0a1c'],[0.3,'#6a1c24'],[0.5,'#c8502a'],[0.52,'#5a2a2c'],[0.8,'#38191e'],[1,'#1c0c12']].forEach(([o,v])=>g.addColorStop(o,v)); c.fillStyle=g; c.fillRect(0,0,w,h);
  if(i===1){ c.globalCompositeOperation='destination-in'; c.drawImage(im,0,0,w,h); } return LISA_BIM[K]=cv; }
function drawCatMemory(){ const M=CAT.mem, W=SCR_W/ZV, H=VIEW_H/ZV, t=G.t, inn=clamp(M.t/1200,0,1)*(M.out?1-clamp((G.t-M.out)/1100,0,1):1), t1=M.t1?clamp((G.t-M.t1)/1400,0,1):0, dk=M.t2?clamp((G.t-M.t2)/1500,0,1):0, s=Math.min(W/250,H/330), cx=W/2, gy=WIDE?H*0.63:Math.min(H*0.6,H-156/ZV-16*s), pic=lisaBack(), pw=pic?pic[0].naturalWidth/pic[0].naturalHeight:1, ph=pic?Math.max((gy+8*s)/LISA_BACK.soil,W*1.1/pw):0, py=gy+8*s-LISA_BACK.soil*ph, top=pic?py+LISA_BACK.top*ph:gy-60*s, foot=gy-10*s;
  /* (the painting, by morning and then by torchlight; i: 0 all of it, 1 the wall and what's before it; the earth goes on down from its foot as a picture of its own, 2) */
  const back=i=>{ const x=cx-ph*pw*0.53, y=i?py+LISA_BACK.cut*ph:py, h=i?ph*(1-LISA_BACK.cut):ph, down=i&&y+h<H; b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; for(const [n,a] of [[0,t1<1?1:0],[1,t1]]){ if(a<=0) continue; b.globalAlpha=inn*a; const of=k=>n?lisaNight(k):pic[k]; if(down){ const im=of(2); b.drawImage(im,x,y+h-0.6,ph*pw,ph*pw*pic[2].naturalHeight/pic[2].naturalWidth); } b.drawImage(of(i),x,y,ph*pw,h); } b.globalAlpha=inn; };
  b.save(); b.globalAlpha=inn; const mix=(a,z)=>a.map((v,i)=>Math.round(v+(z[i]-v)*t1)), rgb=v=>'rgb('+v+')', ink=rgb(mix([74,40,34],[10,5,9])), fill=(q,...L)=>{ L.forEach(([o,c])=>q.addColorStop(o,rgb(c))); return q; };
  if(pic) back(0); else {
  b.fillStyle=fill(b.createLinearGradient(0,0,0,foot),[0,mix([204,140,96],[34,10,22])],[0.55,mix([232,176,112],[96,28,28])],[1,mix([246,208,146],[206,84,36])]); b.fillRect(-2,-2,W+4,H+4);
  { const sx=cx+34*s, sy=top-34*s, g=b.createRadialGradient(sx,sy,0,sx,sy,120*s); g.addColorStop(0,'rgba(255,246,214,'+0.95*(1-t1)+')'); g.addColorStop(0.2,'rgba(255,240,196,'+0.8*(1-t1)+')'); g.addColorStop(0.27,'rgba(255,230,170,'+0.42*(1-t1)+')'); g.addColorStop(1,'rgba(255,214,140,0)'); b.fillStyle=g; b.fillRect(-2,-2,W+4,H+4); }
  }
  /* who's behind the wall, rising into sight, with their torches */
  if(t1>0) [[-147,0,-1],[-118,1,1],[-80,2,0,1],[48,3,-1],[88,4,0,-1],[122,5,1]].forEach(([dx,h,torch,fork],i)=>{ const x=cx+dx*s, up=clamp(t1*1.7-(i%3)*0.25,0,1), k=s*(0.64+(i%2)*0.07), y=top+20*s-(33+(i%3)*4)*s*up*up*(3-2*up)+Math.sin(t/480+i*1.7)*0.9*s; b.fillStyle=b.strokeStyle='#1c0810';
      if(torch){ const fx=x+torch*21*k, fy=y-27*k, f=1+0.14*Math.sin(t/74+i*2)+0.08*Math.sin(t/31+i); b.lineWidth=2.8*k; b.lineCap='round'; b.beginPath(); b.moveTo(fx-torch*3*k,y+44*k); b.lineTo(fx,fy+4*k); b.stroke(); b.lineWidth=6*k; b.beginPath(); b.moveTo(fx,fy+5*k); b.lineTo(fx,fy+1*k); b.stroke();
        const fl=(w,l,c)=>{ b.fillStyle=c; b.beginPath(); b.moveTo(fx-w*k,fy); b.bezierCurveTo(fx-w*1.5*k,fy-l*0.4*k,fx-w*0.3*k,fy-l*0.6*k,fx+Math.sin(t/120+i)*2.4*k,fy-l*f*k); b.bezierCurveTo(fx+w*0.6*k,fy-l*0.6*k,fx+w*1.5*k,fy-l*0.4*k,fx+w*k,fy); b.closePath(); b.fill(); }; fl(5.4,23,'#d8501e'); fl(3.8,16,'#f39a34'); fl(2.1,9,'#ffe6a0'); glowAt(fx,fy-8*k,40*k,'#ff7a2a',0.3*up*inn); b.globalAlpha=inn; }
      if(fork) wallFork(b,x+fork*15*k,y-84*k,k,fork*0.1+Math.sin(t/900+i)*0.02);
      wallFolk(b,x,y-33*k,74*k,h); });
  /* the wall and the ground */
  if(pic){ back(1); const g=b.createLinearGradient(0,gy+6*s,0,H); g.addColorStop(0,'rgba(20,8,10,0)'); g.addColorStop(1,'rgba(20,8,10,0.62)'); b.fillStyle=g; b.fillRect(-2,gy,W+4,H-gy+4); } else {
  { const im=lisaImg(); if(im) for(let j=0;j<2;j++){ const a=j?t1:1; if(a<=0) continue; const [sx,sy,w,h,,oy]=LISA_ART.wall[j], z=(foot-top+8*s)/(h-oy), y=top-3*s-oy*z, ww=w*z; b.globalAlpha=inn*a; b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; for(let x=cx-Math.ceil(cx/ww)*ww-ww*0.3;x<W;x+=ww) b.drawImage(im,sx+0.5,sy,w-1,h,x,y,ww+0.6,h*z); } b.globalAlpha=inn; }
  b.fillStyle=fill(b.createLinearGradient(0,foot,0,H),[0,mix([112,64,42],[30,10,16])],[0.5,mix([70,38,30],[14,6,10])],[1,mix([44,24,22],[8,4,7])]); b.fillRect(-2,foot,W+4,H-foot+4);
  for(let x=cx%(34*s)-34*s,n=0;x<W+20*s;x+=34*s,n++) beetTop(b,x,foot+4*s,74*s,Math.sin(t/1300+n)*0.05,n,1-t1);
  }
  /* her, and the snake up on its tail, listening (gone once the torches come) */
  b.fillStyle=b.strokeStyle=ink; { const y=gy+8*s, [sx0,up]=lisaScene(t1,s,cx,y,t), e=up*up*(3-2*up); b.fillStyle=b.strokeStyle=ink;
    const sk=1-clamp(t1*1.8,0,1), n=e<1?Math.min(6,e*7):6+Math.abs((t/190)%14-7)*0.99; if(sk>0) lisaPool(sx0+6*s,y,17*s,sk); if(sk>0) lisaDraw(b,'snake',n,sx0+6*s,y+1*s,122*s,1-t1,sk); }      /* (rearing up as she kneels, then swaying a little) */
  if(!pic) for(let n=0,x=cx-Math.ceil(cx/(46*s))*46*s+10*s;x<W+30*s;x+=46*s,n++){ if(Math.abs(x-cx-8*s)<62*s) continue; beetTop(b,x,gy+(17+(n%2)*5)*s,122*s,Math.sin(t/1200+n*2)*0.05,n+1,1-t1); }
  /* and then dark, and a little square of light: the oven, still going */
  if(dk>0){ b.globalAlpha=inn*dk; b.fillStyle='#070308'; b.fillRect(-2,-2,W+4,H+4); const ox=cx, oy=gy-52*s, a=inn*clamp(dk*1.6-0.6,0,1); b.globalAlpha=a; b.fillStyle='#160c0c'; b.beginPath(); b.roundRect(ox-34*s,oy-26*s,68*s,56*s,5*s); b.fill(); const g=b.createRadialGradient(ox,oy+3*s,2*s,ox,oy+3*s,26*s); g.addColorStop(0,'#ffd27a'); g.addColorStop(0.6,'#e0702a'); g.addColorStop(1,'#5a1c12'); b.fillStyle=g; b.beginPath(); b.roundRect(ox-21*s,oy-12*s,42*s,28*s,3*s); b.fill();
    b.fillStyle='#2a100c'; b.beginPath(); b.ellipse(ox,oy+10*s,14*s,3.6*s,0,0,TAU); b.fill(); b.fillStyle='#120608'; for(let i=0;i<3;i++) b.fillRect(ox-21*s,oy-6*s+i*7*s,42*s,1.1*s); b.globalAlpha=1; glowAt(ox,oy+2*s,64*s*(1+0.03*Math.sin(t/300)),'#ff9a4a',0.55*a); }
  b.restore(); }
/* ---------- the quiche, at the door ----------
   Called once the others are back at the five-hearts door with it, Kaitlyn still inside: from here she's back among them. What 95-without-kaitlyn.js
   must undo first it does in kaitlynBack(), called in the dark if it's there. */
const itemAct=(key,w)=>(x,y,s)=>{ const im=shopCut(key), R=SHOP_ART[key]; if(!im||!R) return; const W=w*s, h=W*R[3]/R[2]; b.fillStyle='rgba(10,6,20,.35)'; b.beginPath(); b.ellipse(x,y-1,W*0.5,W*0.16,0,0,TAU); b.fill(); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(im,x-W/2,y-h,W,h); };
function quicheAtTheDoor(){ const S=catS(); catBegin(); catArt(); S.lit=1; S.flame=1; if(!S.lost) S.lost=G.day; const front=[[262,300],[358,300],[240,340],[380,340]];
  const up=[]; for(let i=1;i<=5;i++) up.push({run:()=>{ CAT.hearts=i; CAT.heartT=G.t; sfxAt('cat_heart'+i); }},{wait:480});
  playStory([{fade:'out',ms:500},{run:()=>{ if(G.area!=='heartsdoor') catMove('heartsdoor',-600,120,4); else place(-600,120,4); CAT.open=0; CAT.hearts=0; OP.cam={x:310,y:236,tx:310,ty:236}; OP.z=OP.zTo=catZ(1.2); catStand(front); catPut('Q',{f:itemAct('five-heart quiche',20),x:310,y:252}); }},catReady(),{wait:300},{fade:'in',ms:900},{wait:900},...up,{wait:500},
    {run:()=>{ sfxAt('cat_door'); quakeMap(900); CAT.open=0.001; }},{until:()=>CAT.open>=1},{wait:700},{fade:'out',ms:800},
    {run:()=>{ if(typeof kaitlynBack==='function') kaitlynBack(); if(!G.party.includes('kaitlyn')) G.party.unshift('kaitlyn'); CAT.A={}; catMove('banquet',337,222,4); CAT.on=true; drac({x:432,y:330,dir:4}); catStand(HALL.map(([x,y])=>[x,y+90])); OP.cam={x:430,y:catY(290),tx:430,ty:catY(290)}; OP.z=OP.zTo=catZ(1.2); }},catReady(),{wait:500},{fade:'in',ms:1000},
    ...catFriends().map((id,i)=>catGoes(id,[[[262,378],[304,398],[350,404],[226,356]][i%4]],{sp:1.3})),{wait:900},...catLines(CATW.back,{round:[{run:()=>{ CAT.K={path:[[250,236],[192,236],[176,262],[186,306],[318,344]],sp:1.6,dir:2}; }}],sniff:[catPutStep('Q',{f:itemAct('five-heart quiche',17),x:404,y:372}),catSnd('cat_sniff'),{wait:900},dracFace(5)],eat:[catDone('K'),{run:()=>{ delete CAT.A.Q; sfxAt('cat_eat'); }},{wait:1500}],smoke:[{run:()=>{ CAT.smoke=1; sfxAt('cat_smoke'); }},{wait:1700}]}),
    {run:()=>{ catPut('C',{f:drawCollMap,x:600,y:338,a:0,fadeTo:1,fadeMs:1600}); quakeMap(600); OP.cam={x:OP.cam?OP.cam.x:430,y:OP.cam?OP.cam.y:catY(290),tx:500,ty:catY(290)}; sfxAt('cat_appear'); }},{wait:1900},{run:()=>{ CAT.smoke=0; }},dracFace(2),{run:()=>{ G.player.dir=2; }},
    ...catLines(CATW.comes,{artichoke:[{wait:600}]}),{popup:CATW.slice},{run:()=>{ sfx('heal_four',0.8); G.party.forEach(id=>{ const M=member(id); M.hp=M.maxhp; M.mp=memberMaxMp(id); }); S.quiche=G.day; S.back=G.day; autoSave(); }},{wait:300},{run:()=>{ OP.zTo=1; }},catFight('collector',Math.max(42,Math.round(partyLevel())))]); }
const catPutStep=(k,o)=>({run:()=>catPut(k,o)});
/* the Heart Collector on the map: the same picture, at the size he is */
function drawCollMap(x,y,s,o){ const im=collImg(); if(!im&&!COLL_REAL) return; b.fillStyle='rgba(8,4,16,.45)'; b.beginPath(); b.ellipse(x,y,20*s,6*s,0,0,TAU); b.fill();
  if(COLL_REAL){ drawEnemyArt(b,'collector',x,y,0.62*s,{kind:'stance',t:G.t}); return; } const h=96*s, w=h*COLL_PIC.w/COLL_PIC.h, q=Math.sin(G.t/1300)*0.012; b.save(); b.translate(x,y); b.rotate(q); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(im,-w*COLL_PIC.foot,-h*0.993,w,h); b.restore(); }
/* the smoke that comes out of Dracula and gathers on the right */
CAT.over=cam=>{ if(!CAT.smoke||!CAT.A.D) return; const D=CAT.A.D; b.save(); for(let i=0;i<26;i++){ const q=((G.t/2100)+i/26)%1, e=q*q*(3-2*q), x=D.x+(600-D.x)*e+Math.sin(q*9+i)*12*(1-q), y=D.y-34+(-70*Math.sin(q*Math.PI))+(q*8)+Math.cos(i*2.4+q*6)*7; b.globalAlpha=0.5*Math.sin(q*Math.PI); b.fillStyle=i%3?'#140a1c':'#3a1a5a'; b.beginPath(); b.arc(x-cam.x,y-cam.y,(5+9*Math.sin(q*Math.PI))*(0.8+(i%4)*0.12),0,TAU); b.fill(); } b.restore(); };
/* back to try him again */
function catAgain(){ const S=catS(); if(S.collector){ catAfter(); return; } catBegin(); catArt(); catPut('C',{f:drawCollMap,x:588,y:336}); drac({x:396,y:338,dir:2}); catStand(HALL.map(([x,y])=>[x-30,y+70]));
  playStory([catReady(),{wait:200},catGoes('K',[[480,340]],{dir:2}),...catFriends().map((id,i)=>catGoes(id,[[HALL[i%5][0]-30,HALL[i%5][1]+8]])),catDone('K'),...catLines(CATW.again),catFight('collector',Math.max(42,Math.round(partyLevel())))]); }
function catLost(){ catEnd(); catBegin(); catMove('heartsdoor',312,268,4); CAT.open=1; catStand([[262,296],[362,300],[236,336],[388,338]],id=>id==='tex'?{anim:'fumble'}:id==='tituba'?{anim:'curl'}:{});
  playStory([catBlack,catReady(),{wait:500},{fade:'in',ms:1200},{wait:400},...CATW.lostK,{run:()=>{ for(const k in CAT.A) Object.assign(CAT.A[k],{fadeTo:0,fadeMs:500}); }},{wait:560},{run:()=>{ catEnd(); autoSave(); }}]); }
/* ---------- he's beaten ---------- */
function catAfter(){ const S=catS(); catBegin(); if(G.area!=='banquet') catMove('banquet',452,346,2); else place(452,346,2); setMusic(null); const waits=typeof wkWaits==='function'&&wkWaits(), DUP=[{run:()=>dizzyPose('up')},{run:()=>dizzyVoice('woof')},{until:()=>DIZ.pose!=='up'}]; G.scene='world'; S.collector=S.collector||G.day; CAT.warm=0;
  playStory([catBlack,{run:()=>{ catPut('C',{f:drawCollMap,x:588,y:336}); drac({x:392,y:340,dir:2}); catStand([[330,374],[368,396],[292,392],[322,344]]); OP.cam={x:490,y:catY(314,18),tx:490,ty:catY(314,18)}; OP.z=OP.zTo=catZ(1.15); }},catReady(),{wait:500},{fade:'in',ms:1100},{wait:400},...catLines(CATW.falls,{pages:[{run:()=>{ CAT.pages=G.t; sfxAt('cat_pages'); CAT.A.C.fadeTo=0; CAT.A.C.fadeMs=5200; }},{wait:1200}]}),{wait:1800},{run:()=>{ delete CAT.A.C; sfxAt('cat_lights'); CAT.warm=0.001; }},{until:()=>(CAT.warm=Math.min(1,CAT.warm+0.012))>=1},{run:()=>{ CAT.pages=0; OP.cam={x:490,y:catY(314,18),tx:430,ty:catY(322,24)}; }},
    dracFace(4),{wait:500},...catLines(CATW.after,{turn:[dracFace(2),{run:()=>{ G.player.dir=6; }}]}),{run:()=>{ G.goods.veillantern=1; S.given=G.day; sfx('get_key_item',0.9); }},{popup:CATW.lantern,item:{good:'veillantern'}},...catLines(CATW.thanks),{wait:200},...catLines(CATW.name(reversedName())),{wait:400},...catLines(CATW.stays),
    {run:()=>{ joinDracula(); const M=G.allies.dracula; if(M){ M.hp=M.maxhp; M.mp=memberMaxMp('dracula'); } }},{popup:CATW.joins,who:'dracula'},{fade:'out',ms:1100},
    /* the top of the stair, as it gets light */
    {run:()=>{ CAT.A={}; CAT.warm=0; S.lit=0; CAT.dawn=true; CAT.clockWas=G.clock; G.clock=5*60+20; CAT.dawnLight=0.001; if(waits) dungS('catacombs').without.wait=false; catMove('graveyard',326,436,2); drac({x:286,y:440,dir:2}); catStand([[330,470],[364,466],[396,474],[256,452]]); dizzySet({x:384,y:442,face:false,pose:'lie'}); catPut('Z',{f:(x,y,s)=>{ drawDizzy(b,DIZ,x,y,s,false); },x:384,y:442}); OP.cam={x:336,y:catY(436,24),tx:336,ty:catY(436,24)}; OP.z=OP.zTo=catZ(1.2); setMusic(null); }},catReady(),{wait:700},{fade:'in',ms:1800},{wait:600},...(waits?[]:DUP),
    ...catLines(waits?WKW.top.slice(0,3).concat(CATW.dawn.slice(1)):CATW.dawn,{pet:[{run:()=>{ const s=dizzyPetSpot(DIZ); CAT.K={path:[[s.x,s.y]],sp:1.5,dir:2}; CAT.pet=s; }},catDone('K'),{run:()=>kaitAct('kneel',CAT.pet.flip)},{wait:1900}],rise:[{run:()=>kaitRise()},{wait:700},...(waits?DUP:[]),{run:()=>{ G.player.dir=6; if(CAT.K) CAT.K.dir=6; }},{wait:250},dracFace(1)],round:[dracFace(2),{wait:250}],front:[dracFace(4),{wait:250}]}),...(waits?[{run:()=>{ CAT.K=null; G.player.dir=2; }},...WKW.top.slice(3)]:[]),{fade:'out',ms:1500},{wait:400},
    {run:()=>{ dizzyGone(); catEnd(); CAT.dawn=false; CAT.dawnLight=0; G.scene='world'; sleep={phase:'out',t:1e6,early:false,nap:0}; G.scene='sleep'; }}]); }
function drawCatDawn(cam){ const k=0.5+0.5*Math.sin(G.t/2600); b.save(); b.globalCompositeOperation='lighter'; const W=SCR_W/ZV, H=VIEW_H/ZV, g=b.createLinearGradient(W,0,0,H); g.addColorStop(0,'rgba(255,170,96,.34)'); g.addColorStop(0.5,'rgba(255,150,110,.14)'); g.addColorStop(1,'rgba(120,90,160,.04)'); b.globalAlpha=0.85+0.15*k; b.fillStyle=g; b.fillRect(0,0,W,H); b.restore(); }
/* the ledger coming apart: pages, a name on each, going up and out like sparks */
{ const w=CAT.over; CAT.over=cam=>{ w(cam); if(!CAT.pages) return; const T=G.t-CAT.pages; b.save(); for(let i=0;i<34;i++){ const t=T-i*130; if(t<0||t>2600) continue; const q=t/2600, x=580+Math.sin(i*2.7)*24+Math.sin(q*5+i)*26, y=300-q*150-(i%5)*6, a=Math.sin(Math.min(1,q*1.5)*Math.PI/1.5); b.save(); b.translate(x-cam.x,y-cam.y); b.rotate(Math.sin(q*7+i)*0.9); b.globalAlpha=a; const burn=clamp((q-0.45)/0.4,0,1); b.fillStyle=burn>0.6?'#ffb060':'#efe2c4'; b.strokeStyle='#5a4632'; b.lineWidth=0.8; const w2=9*(1-burn*0.8), h2=11*(1-burn*0.8); b.fillRect(-w2/2,-h2/2,w2,h2); b.strokeRect(-w2/2,-h2/2,w2,h2); b.restore(); if(burn>0) glowAt(x-cam.x,y-cam.y,9,'#ff9a4a',0.8*a); } b.restore(); }; }

/* ================= the graveyard, cleared =================
   (the user, Dec 24: not the stairs, nor the pumpkin, at once.) The first time it's lit there are only pests, all over Sunshine's grave: five fights won there (S.clear, a
   counter at the foot of the screen: drawCatCount), then the pumpkin comes up (S.pumpSeen), whatever the party's level, and with it beaten (S.pump) the ground falls in over
   both stairs (S.opened; catOpen). Till then they're closed graves, the fall painting's own in this light (GRAVE_COVER: tools/build_grave_cover.py). Never for the animals on
   their own. A save that had been down already has it open. The pumpkin that grows back later keeps to its own rule (HAUNT, 90-dungeon-pests.js). */
const CLEAR_N=5, GRAVE_COVER={catstair:[0,112,77,248,580],heartsdoor:[114,107,61,350,684]}, SUN_GRAVE=[404,388], PUMP_AT=PESTS.pumpkin.haunts.graveyard;      /* (cover: x, w, h in the sheet, and its place, the painting's px of 1024) */
const catClearing=()=>catYard()&&catLit()&&!catAlone()&&!catOpen();
{ const H=HAUNT.pumpkin; H.when=()=>{ if(!catLit()||catAlone()) return false; const S=catS(); return catOpen()?partyLevel()>=PUMPKIN_READY:!!S.pumpSeen&&!S.pump; }; }
function drawGraveCovers(cam){ if(!catLit()||catAlone()) return; const q=CAT.sink?clamp((G.t-CAT.sink)/1500,0,1):catOpen()?1:0; if(q>=1) return; const im=catPic('gravecover'); if(!catOk(im)) return; const k=720/1024;
  for(const n in GRAVE_COVER){ const [sx,w,h,x,y]=GRAVE_COVER[n]; b.save(); b.globalAlpha*=1-q*q; b.imageSmoothingEnabled=true; b.drawImage(im,sx,0,w,h,x*k-cam.x,y*k-cam.y+5*q,w*k,h*k); b.restore(); } }
winRewards=(was=>function(){ if(catClearing()){ const S=catS(); if(B.foes.some(f=>f.sp==='pumpkin'&&!f.fled)) S.pump=G.day; else if(!S.pumpSeen&&B.foes.some(f=>!f.fled)&&(S.clear||0)<CLEAR_N){ S.clear=(S.clear||0)+1; CAT.clearT=0; } } return was.apply(this,arguments); })(winRewards);
/* she steps clear of (x,y) if she's within r of it, to the nearest of these that's open */
const catClear=(L,r)=>{ const P=G.player; if(!L.some(([x,y])=>Math.hypot(P.x-x,(P.y+9-y)*1.2)<r)) return []; const to=[[398,452],[344,408],[262,392],[372,520],[340,470]].filter(([x,y])=>!placeSolid(x,y+9)&&!L.some(([a,c])=>Math.hypot(a-x,(c-y-9)*1.2)<r)).sort((p,q)=>Math.hypot(p[0]-P.x,p[1]-P.y)-Math.hypot(q[0]-P.x,q[1]-P.y))[0]; return to?[catGoes('K',[to],{sp:1.5}),catDone('K')]:[]; };
const catCamBack=[{run:()=>{ if(OP.cam) OP.cam.back=true; OP.zTo=1; }},{until:()=>!OP.cam}];
/* every frame she's free to walk there; true: a scene's begun */
function catYardTick(){ if(!catClearing()||LV_UPS.length) return false; const S=catS(), P=G.player; catPic('gravecover'); if(!S.pump&&hauntBeaten('pumpkin','graveyard')<1e9) S.pump=G.day;
  const [px,py]=PUMP_AT, face=(x,y)=>catFaceTo(x,y);
  if(S.pump){ playStory([{wait:700},...catClear(Object.values(HOLES).map(h=>[h.x,h.y]),46),face(HOLES.catstair.x,HOLES.catstair.y),{run:()=>quakeMap(900)},{wait:500},CATW.opens,catLook(250,452,1.2),{wait:800},{run:()=>{ sfxAt('cat_door'); quakeMap(2400); }},{wait:700},{run:()=>{ CAT.sink=G.t; for(const n in HOLES){ catDust(HOLES[n].x,HOLES[n].y,18); } }},{wait:700},{run:()=>{ for(const n in HOLES) catDust(HOLES[n].x,HOLES[n].y,10); }},{wait:1500},{run:()=>{ S.opened=G.day; CAT.sink=0; }},...catCamBack,{run:()=>autoSave()}]); return true; }
  if(!S.vow){ playStory([{wait:300},{run:()=>{ const L=catPests('graveyard'), R=G.dg_graveyard=[]; [[438,396],[350,410],[398,424]].forEach(([x,y],i)=>{ if(placeSolid(x,y+9)) return; const sp=L[(G.day+i)%L.length], lv=pestLevel(sp); enemySheet(sp); R.push({species:sp,lv,x,y,hp:pestStats(sp,lv).hp,roam:null,champ:false,born:G.t,bored:G.t+7000,face:x<404}); }); }},face(...SUN_GRAVE),catLook(...SUN_GRAVE,1.35),{wait:1300},...CATW.clear,...catCamBack,{run:()=>{ S.vow=G.day; CAT.clearT=0; autoSave(); }}]); return true; }
  if((S.clear||0)>=CLEAR_N&&!S.pumpSeen){ playStory([{wait:900},...catClear([[px,py]],74),face(px,py),{run:()=>{ quakeMap(1600); sfxAt('cat_pumpkin'); }},catLook(px,py-14,1.25),{wait:900},{run:()=>{ S.pumpSeen=G.day; const R=roamList(); enemySheet('pumpkin'); if(!R.some(p=>p.species==='pumpkin')) R.push({species:'pumpkin',lv:pestLevel('pumpkin'),x:px,y:py,hp:3,champ:false,ph:0,face:P.x>px,born:G.t}); quakeMap(700); catDust(px,py,30); }},{wait:1500},...CATW.pump,...catCamBack,{run:()=>autoSave()}]); return true; }
  if(roamList().filter(p=>!PESTS[p.species].boss).length<3) G.mtnT=Math.min(G.mtnT??0,1600);              /* (never long to wait for the next) */
  return false; }
/* how many so far: five little flames, lit one by one */
const catCountBox=()=>{ const w=196, h=38, up=WIDE&&!wideStrip()&&G.msgT>0?66:0; return WIDE?{x:Math.round((SCR_W-w)/2),y:VIEW_H-h-9-up,w,h}:{x:Math.round((SCR_W-w)/2),y:clockY()-h-7,w,h}; };
const catCounting=()=>catClearing()&&!!catS().vow&&!catS().pumpSeen&&!CAT.on&&(G.scene==='world'||G.scene==='story'&&!(story&&story.steps[story.i]&&(story.steps[story.i].say||story.steps[story.i].popup)));
function drawCatCount(){ if(!catCounting()) return; const Q=catCountBox(), n=catS().clear||0; if(CAT.clearT===0) CAT.clearT=G.t; const t=G.t-(CAT.clearT||-1e9); rpgWin(Q,CLOCK_GLASS);
  for(let i=0;i<CLEAR_N;i++){ const x=Q.x+18+i*14, y=Q.y+Q.h/2+9, on=i<n, new_=on&&i===n-1&&t<900, z=new_?1+0.9*Math.sin(clamp(t/900,0,1)*Math.PI):1; b.fillStyle=on?'#e9e0f2':'rgba(233,224,242,.35)'; b.fillRect(x-2,y-6,4,7); if(on){ glowAt(x,y-10,9*z,V_MID,0.6); catFlameAt(b,x,y-6,10*z,i); } else { b.strokeStyle='rgba(233,224,242,.35)'; b.lineWidth=1; b.beginPath(); b.moveTo(x,y-6); b.lineTo(x,y-9); b.stroke(); } } }
function drawCatCountText(){ if(!catCounting()) return; const Q=catCountBox(); TSfit(CATW.count(catS().clear||0),Q.x+88,Q.y+Q.h/2+6,Q.w-98,29,WIN_TXT.title,'left',true); }
drawClockBack=(was=>function(){ was(); drawCatCount(); })(drawClockBack); drawClockText=(was=>function(){ was(); drawCatCountText(); })(drawClockText);

/* ================= the Heartwood ================= */
{ const L=HW_BRANCHES.find(x=>x.k==='legend'); if(L&&!L.goals.some(g=>g.id==='collector')) L.goals.push(hg('collector',CATW.goal[0],1,()=>beatN('collector'),1,CATW.goal[1],()=>knowBeast('collector')));
  const N=STAGE_NEEDS[5]||(STAGE_NEEDS[5]=[]); if(!N.some(n=>n.goal==='collector')) N.push({have:()=>beatN('collector')>0?1:0,need:1,goal:'collector'}); }

/* ================= sounds (stand-ins from what there is; the editor can change them) ================= */
SFX_MOMENTS.push(
  SM('cat_thorns','The catacombs','The lantern, grown over','A at the lamp post in the graveyard while the brambles have it.',[['grass_step',0.5]]),
  SM('cat_lantern','The catacombs','The Veil Lantern lights','The violet flame comes up in it.',[['fire_spell',0.35],['mystical_chime',0.5,120]]),
  SM('cat_lantern_out','The catacombs','A violet flame goes out','The lantern pinched out, or her own burnt down.',[['ghost_sound_exhale',0.35]]),
  SM('cat_candle','The catacombs','Lighting her candle','A at a lit candlestick, or lighting a dead one.',[['fire_spell',0.22],['magic_sparkle',0.3,60]]),
  SM('cat_crack','The catacombs','The wall cracks','Her boot, and the gallery wall gives a little.',[['heavy_hit',0.55],['snap',0.7,40],['gravel_step',0.6,170]]),
  SM('cat_wall','The catacombs','The wall comes down','A bit of the gallery wall falls in.',[['magic_stone_slide',0.7],['heavy_hit',0.6,260],['low_boom',0.4,320]]),
  SM('cat_snake','The catacombs','The snake in the window','All the chapel\'s candles lit.',[['mystical_chime',0.6],['magic_appear',0.4,300]]),
  SM('cat_page','The catacombs','An old page turns','The old book; the Heart Collector starting to count.',[['light_swing_weapon',0.3]]),
  ...[1,2,3,4,5].map(i=>SM('cat_heart'+i,'The catacombs','The great door\'s hearts, '+i,'A heart lights on the five-hearts door.',[['magic_button_click',0.4+i*0.06],...(i===5?[['mystical_chime',0.6,80]]:[])])),
  SM('cat_door','The catacombs','The great door opens','',[['magic_stone_slide',0.9],['low_boom',0.6,700]]),
  SM('cat_bolt','The catacombs','The gate is unbolted','The way back up to the graveyard, from inside.',[['close_door',0.5],['open_door',0.6,420]]),
  SM('cat_enough','The catacombs','Dracula has had enough','',[['cinematic_impact',0.7],['curse_spell',0.5,200]]),
  SM('cat_memory','The catacombs','His garden','The memory begins.',[['aura_choir',0.4]]),
  SM('cat_torches','The catacombs','The torches','Over the garden wall.',[['big_fire',0.5],['low_boom',0.5]]),
  SM('cat_out','The catacombs','Out!','They\'re thrown out of the hall.',[['whoosh',1],['cinematic_impact',0.7]]),
  SM('cat_slam','The catacombs','The great door slams','',[['close_door',1],['low_boom',0.9]]),
  SM('cat_sniff','The catacombs','Dracula smells the quiche','',[['ghost_sound_breathe',0.4]]),
  SM('cat_eat','The catacombs','Dracula eats','',[['chew',0.8],['eat',0.7,700]]),
  SM('cat_smoke','The catacombs','What was in him comes out','',[['ghost_sound_exhale',0.8],['curse_spell',0.4,300]]),
  SM('cat_appear','The catacombs','The Heart Collector appears','',[['low_boom',0.8],['aura_choir',0.4,200]]),
  SM('cat_stamp','The catacombs','Payment Due','',[['stamp',0.9]]),
  SM('cat_heart_take','The catacombs','He takes a heart','',[['ghost_sound_breathe',0.7],['low_boom',0.6]]),
  SM('cat_lost_count','The catacombs','He loses count','Every heart comes back.',[['correct_order',0.7],['heal_four',0.6,200]]),
  SM('cat_balance','The catacombs','It all adds up','The audit went his way.',[['stamp',0.8],['energy',0.6,150]]),
  SM('cat_pages','The catacombs','The ledger burns','',[['fire_spell',0.4],['aura_choir',0.5,300]]),
  SM('cat_pumpkin','The catacombs','The pumpkin comes up','In the graveyard, after the fifth fight.',[['low_boom',0.9],['heavy_hit',0.5,500]]),
  SM('cat_lights','The catacombs','The lights come up','',[['magic_sparkle',0.6],['heartwood',0.4,200]]));

/* ================= to try it ================= */
const CAT_URL=/[?&]catacombs\b(?:=(\w+))?/.exec(location.search);
function catTest(step='lantern'){ if(!NO_SAVE) return "Open the game with ?alltest first."; const S=G.dung.catacombs={}, P=G.player; if(G.story.haunt) delete G.story.haunt['pumpkin graveyard']; CAT.sink=0; G.dg_graveyard=[]; story=null; B=null; catEnd(); CAT.open=0; CAT.warm=0; CAT.smoke=0; CAT.dawn=false; delete G.goods.veillantern;
  if(!G.party.includes('kaitlyn')) G.party.unshift('kaitlyn'); G.party=G.party.filter(id=>id!=='dracula'); G.party.forEach(id=>{ const M=member(id); M.hp=M.maxhp; M.mp=memberMaxMp(id); });
  const go=(k,x,y)=>{ S.lit=S.first=S.down=S.stair=1; S.flame=1; dungTest(k,x,y); };
  const L={lantern:()=>dungTest('graveyard',470,448),pumpkin:()=>{ S.first=S.vow=S.lit=1; S.flame=1; S.clear=4; dungTest('graveyard',470,470); },opens:()=>{ S.first=S.vow=S.lit=S.pumpSeen=S.pump=1; S.flame=1; S.clear=5; (G.story.haunt=G.story.haunt||{})['pumpkin graveyard']=G.day; dungTest('graveyard',400,460); },stair:()=>go('catstair'),gallery:()=>go('gallery'),chapel:()=>go('chapel'),library:()=>go('library'),door:()=>go('heartsdoor',312,300),
    dracula:()=>{ go('banquet'); S.door=1; },bite:()=>{ go('banquet'); S.door=1; S.lost=1; catBite(); },quiche:()=>{ go('heartsdoor',312,300); S.door=1; S.lost=G.day; quicheAtTheDoor(); },
    collector:()=>{ go('banquet'); S.door=S.lost=S.quiche=S.back=1; },after:()=>{ go('banquet'); S.door=S.lost=S.quiche=S.back=S.collector=1; catAfter(); }};
  if(!L[step]) return Object.keys(L).join(' '); G.scene='world'; L[step](); return step; }
if(ALL_TEST&&CAT_URL){ const all=everythingTest; everythingTest=function(...a){ const r=all.apply(this,a); setTimeout(()=>{ const go=()=>G.scene==='world'&&!story?catTest(CAT_URL[1]||'lantern'):setTimeout(go,300); go(); },600); return r; }; }
/* (as it gets light at the top of the stair it's a clear morning, whatever the day turns out to be) */
wxOf=(was=>function(day){ return CAT.dawn&&day===G.day&&!WX_FORCE?'sunny':was(day); })(wxOf);

/* ================= Dracula about Sweetbay =================
   Once the Collector's gone and he isn't out with Kaitlyn: never by day (he says why). Where he goes in the evening goes round every four days (the user, Dec 26:
   "walking around various places of the village"): the plaza, the church square, the graveyard, Doc's clinic, Bayside Park, the Tipsy Toad. He doesn't walk from
   one to the next where anyone can see: he fades (puff, folkHere). In ?alltest he's about whenever he's joined and not in the party. */
const DRACW={
  info:{role:"Count Emeritus",where:"Never by day. Evenings: the plaza, the church square, the graveyard, Bayside Park, now and then Doc's; and always, in the end, the Tipsy Toad",
    about:"Count Dracula, retired. He'd dearly like to be frightening. Sweetbay has decided he's a nice old gentleman who dresses up.",
    hint:"Something hot and full of garlic, anything red in a glass, and roses.",hate:"Straw, old boots, and anything eaten out of the hand. He finds it...rustic."},
  hello:["You know me already, Kaitlyn. But one ought to do it properly.",{text:"I am Count DRACULA. ...Of the third cottage on the left.",face:'dracula-grin'}],
  lines:[
    {text:"I said \"TREMBLE, mortal!\" to my good peasant with the straw hat. He said, \"Mornin', Count.\" It was eight in the evening.",face:'dracula-offended'},
    {text:"\"Good evening, large peasant,\" I said. He has made me a sandwich. It is this LONG.",face:'dracula-amazed',if:()=>G.area==='town'},
    {t:[{text:"The peasant with the feet says there is a shark who owes money here.",face:'dracula-amazed'},{text:"In my day the sharks had castles.",face:'dracula-sad'}]},
    {t:[{text:"Garlic? A rumor. My cousin started it.",face:'dracula-offended'},K('questioning',"So you like garlic bread?"),{text:"The large peasant has put it back on the menu FOR me. I had four.",face:'dracula-grin'}]},
    {t:[{text:"I require more of the lotion.",face:'dracula-sad'},K('questioning',"You bought six bottles on Thursday."),"It was SUNNY on Thursday.",{text:"We will not speak of my ears.",face:'dracula-offended'}],if:()=>G.area==='town'},
    {text:"The one with the clipboard has written to me about my shutters. They are \"always closed.\" That is no peasant. That is an OFFICIAL.",face:'dracula-offended'},
    {text:"The musical peasant has asked if I \"know any bangers.\" I told him I know a great many. He seemed pleased. What is a banger?",face:'dracula-amazed',if:()=>G.area==='bar'},
    {text:"I asked the bar-peasant for something red. He gave me a cherry soda. I have had three.",face:'dracula-grin',if:()=>G.area==='bar'},
    {t:["The bell here rings at nine. I do not flinch.",{text:"I flinch a LITTLE.",face:'dracula-offended'}],now:true,if:()=>G.area==='square'},
    {t:["A very good graveyard. Quiet. Well kept.",{text:"My compliments to whoever does the edges.",face:'dracula-grin'}],now:true,if:()=>G.area==='graveyard'},
    {t:[{text:"The tired peasant and I do not sleep at the same hours.",face:'dracula-grin'},"It is very companionable. He showed me a photograph of a knee."],now:true,if:()=>G.area==='clinic'},
    {t:["The large bird does not tremble.",{text:"I have been at it for an hour.",face:'dracula-offended'}],now:true,if:()=>G.area==='bayside'&&G.day%8<4},
    {t:["These bushes flower in the dark, too. No one asked it of them.",{text:"I RESPECT this.",face:'dracula-grin'}],now:true,if:()=>G.area==='bayside'},
    {t:["The good Sister and I say good evening. That is all we say.",{text:"It is a very THOROUGH good evening.",face:'dracula-sad'}]},
    /* (the Muramatsu, if he wasn't there when Ginger handed it over: 92-fermata.js) */
    {t:SHIPW.dracula.map(q=>q.say==='dracula'?{text:q.text,face:q.face}:q).concat([{run:()=>{ muraS().drac=G.day; }}]),once:'mura_drac',now:true,if:()=>!!muraS().done&&!muraS().drac},
    {hearts:2,t:["Your snake told me a joke. I did not follow it.",{text:"Lisa would have.",face:'dracula-sad'}]},
    {hearts:3,t:[{text:"I have planted beets. Behind the cottage.",face:'dracula-sad'},K('warm-smile',"How are they?"),{text:"...I have not asked them yet. I am working up to it.",face:'dracula-sad'}]},
    {hearts:4,t:[{text:"I took down the portrait. The one I had turned to the wall.",face:'dracula-sad'},"I had remembered her sadder than she was. She is LAUGHING in it, Kaitlyn. She was laughing at me."]},
    {hearts:5,t:[{text:"There is still a chair laid for her. I have moved it to the window.",face:'dracula-sad'},K('warm-smile',"So she can see the garden?"),{text:"So that I can.",face:'dracula-sad'}]}],
  chats:[
    {who:['Dracula','Gerald'],d:'!',L:[['Dracula',"TREMBLE, mortal!"],['Gerald',"Mornin', Count."],['Dracula',"...Good morning, Gerald."]]},
    {who:['Dracula','Chason'],d:'!',L:[['Dracula',"Good evening, large peasant."],['Chason',"Count! My man! You eat today?"],['Dracula',"I do not eat. ...What is there?"]]},
    {who:['Dracula',"Cap'n"],d:'?',L:[['Dracula',"Ah. The peasant with the feet."],["Cap'n","Everybody's got feet."],['Dracula',"Not like that."]]},
    {who:['Dracula','Scooter'],d:'♪',L:[['Dracula',"Something frightening, musical peasant, if you please."],['Scooter',"I got one about taxes."],['Dracula',"...No. Too much."]]},
    {who:['Dracula','Phil'],d:'...',L:[['Dracula',"I never drink...wine."],['Phil',"That's grape juice."],['Dracula',"...Another."]],if:()=>G.area==='bar'},
    {who:['Dracula','Lil'],d:'?',L:[['Lil',"How's the nose, Count?"],['Dracula',"It has peeled."],['Lil',"Honey, they make it in a STICK now."]]}],
};
const dracHere=()=>(ALL_TEST||!!(G.dung&&G.dung.catacombs&&G.dung.catacombs.collector))&&!withoutKait()&&!!G.allies.dracula&&!G.party.includes('dracula')&&!isHurt('dracula');
{ const life=L=>({spots:L,counter:null}), PL=[[300,470,4],[430,470,3],[330,505,2],[262,452,2],[410,512,0]], BL=[[405,370,2,{w:2}],[311,309,2],[262,276,0,{w:2}],[330,340,4],[190,330,6]];
  const SL=[[330,470,4],[420,470,1],[300,440,0],[470,517,4]], GL=[[338,420,4],[300,360,0],[400,470,5]], CL=[[330,404,2],[372,424,0],[300,350,7]], KL=[[800,540,0,{w:2}],[400,342,0,{w:2}],[152,370,5],[600,285,4]];
  const P={town:PL,bar:BL,square:SL,graveyard:GL,clinic:CL,bayside:KL}, H=(h,m)=>h*60+(m||0), WAY=[[['town',H(18,40),H(20,30)],['bar',H(20,30),H(25)]],[['square',H(18,40),H(20,20)],['graveyard',H(20,20),H(21,50)],['bar',H(21,50),H(25)]],
    [['town',H(18,40),H(20,30)],['clinic',H(20,30),H(22,10)],['bar',H(22,10),H(25)]],[['square',H(18,40),H(19,50)],['bayside',H(19,50),H(23)],['bar',H(23),H(25)]]];
  const F={name:"Dracula",art:'dracula',sched:WAY.flatMap((L,i)=>L.map(([place,t0,t1])=>({t0,t1,place,at:P[place][0].slice(0,2),dir:P[place][0][2],reach:40,puff:true,on:()=>dayOfSeason()%4===i&&dracHere(),life:life(P[place])})))};
  F.obj={name:F.name,art:F.art,folk:F}; F.rt={}; FOLK_PEOPLE.push(F); FOLK_BY_NAME.Dracula=F; FOLK.push('Dracula'); FOLK_INFO.Dracula=DRACW.info; FOLK_TALK.Dracula={hello:DRACW.hello,lines:DRACW.lines.map(e=>e.text?{t:[{text:e.text,face:e.face}],if:e.if}:e)};      /* (a line of FOLK_TALK's has its words in `t`) */
 
  LOVES.Dracula=['sunscreen','wine','frostrose','gumbo','feast','oldbottle'].filter(k=>GOODS[k]); DISLIKES.Dracula=['strawfist','halfhotdog','stolenfry','hardtack'].filter(k=>GOODS[k]);      /* (what's too peasant-y, not official papers, which he respects: the user, Dec 27) */
  HATE_MOST.Dracula={keys:['strawfist','oldboot'],head:"Dracula holds it at arm's length. He is not a PEASANT."};
  if(typeof FOLK_FACES!=='undefined'&&FOLK_FACES.dracula) delete FOLK_FACES.dracula.standing;      /* (his everyday face is the close one at an angle, as his others are: the user, Dec 24) */
  GIFT_MOOD.Dracula={love:'dracula-amazed',like:'dracula-grin',fine:'dracula',hate:'dracula-offended'}; LIFEW.chats.push(...DRACW.chats); }
