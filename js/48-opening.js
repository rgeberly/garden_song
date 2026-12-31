/* ================================================================
   THE OPENING: "Sunshine's Letter" (Dec 18, 2026)
   From drafts/opening-story-draft.md and section 1 of drafts/world-expansion-draft.md. A new game starts here.
   Every word said in it is in OPW, just below: edit them freely. A line is K('expression',"words") for Kaitlyn (her
   expressions: amazed, angry, bashful, battle-shout, big-smile, coffee, concerned, crying, determined, furious, grin,
   in-love, incantation, questioning, sad, side-eye, warm-smile) or N("Name","words") for one of the townsfolk.

   The stages (G.story.op, saved, so a game closed partway starts again at the stage it was in):
     park     first how she got here, the train and the mail boat (wayFirst: 111-way-to-sweetbay.js), once a game; then up the dock into
              Bayside Park, where a cat catches her eye (Tituba, though nobody says so), and after it by the park's far corner, across
              the grass well clear of the church, and through a quiet village to the garden (opPark; the user, Dec 27)
     garden   she walks in with her duffel bag; the garden's withered, the sky grey; thunder, but no rain yet
     door     (she's yours to move: up to the house. As she nears the steps Dizzy comes out to meet her, and falls: opDizzy, 50-dizzy.js)
     letter   inside: the first half of the letter
     run      she runs off west, past Dizzy, who's been told to wait. Then (yours again) in the village, where the rain comes on:
              doors that only knock, nothing to say where to go; the church square, west of town, is where it goes on
     square   the mourners outside the church
     funeral  the graveyard: each says something at the grave and leaves
     grave    alone, the rain stopped, fog: the rest of the letter, then Sunshine's Song (the rhythm game; it can't be
              failed, and an A or better finds her necklace: songWon)
     after    the sunbeam, and the Heartwood's seed; the humming starts
     walk     night: she's looking out over the hills in the wind; then she walks home by herself, slowly, through the dark village
     home     Dizzy, still waiting, wet through; the rug, the back of the letter, the seed planted, and bed as the song ends
     morning  Spring 2: the garden has healed, and Dizzy's on her feet
   (Dec 19: the rain later, Dizzy, the night and the morning: drafts/story-bible.md, section 5.)
   While it lasts (openingOn) there's no clock, no pests, no townsfolk but those in the scene, and no music but its own.
   To look at it: ?opening in the address (nothing is saved), then New Game; ?opening=funeral (or any stage above)
   starts there.
   ================================================================ */
const K=(face,text)=>({say:'kaitlyn',face:'kaitlyn-'+face,text});
const N=(name,text,more)=>{ const F=FOLK_BY_NAME[name]; return {say:'npc',who:F?F.obj:{name},face:F&&F.art.replace(/[^a-z]/g,'')+'-sad',text,...more}; };      /* (their sad face, once it's drawn: portrait sad.png in their folder; their usual one till then) */
const BELLA_SAYS=text=>({say:'npc',who:BELLA,text});
const OPW={
  /* off the mail boat, up the dock, and after the cat (opPark) */
  park:[K('big-smile',"Bayside Park! It hasn't changed one bit.")],
  cat:[K('amazed',"Oh! Hello, kitty!")],
  chase:[K('big-smile',"Hey, wait up! I used to chase every critter in this park when I was little!")],
  catGone:[K('grin',"Too fast for me. Bye, kitty!")],
  quiet:[K('warm-smile',"It's awfully quiet this morning. ...I'll say hi to everybody later. Grandma first!")],
  arrive:[K('big-smile',"Grandma! I'm home! Well, here at your home."),
    K('big-smile',"Two bachelor's degrees, Grandma. TWO. Music Performance AND Wildlife Rehabilitation. You said nobody would ever need both. Well, here I am, and I needed both!")],
  looks:[K('concerned',"...Grandma? Your garden..."),
    K('concerned',"You'd never let it get like this. Not in a million years.")],
  ring:[K('questioning',"There used to be a tree right there. A huge one. ...Where did it go?")],
  frogs:[K('sad',"Where are the frogs? There were always frogs.")],
  /* Dizzy, Grandma's old dog, comes out to meet her, and falls down the steps */
  dizzy:[K('big-smile',"Dizzy! Hey, girl!")],
  fell:[K('amazed',"Dizzy!")],
  wait:[K('concerned',"Good girl, good girl... easy. It'll be okay."),
    K('warm-smile',"Just wait here, baby. I'll go and get Grandma.")],
  notYet:[K('concerned',"(I should find Grandma first.)")],                  /* (trying to leave before she's been in the house) */
  mailbox:[K('concerned',"A wasp nest. In the mailbox. ...You know what, you guys keep the mail.")],      /* (A at the broken mailbox in the withered garden: 71-mail.js) */
  envelope:[K('questioning',"\"For my Kaitlyn\"...?")],
  letter1:["My sweet Kaitlyn,",
    "If you're reading this, you made it home, and I'm so proud of you I could bust. A double major! I still don't know what one of those is, but I told everyone at church anyway.",
    "I haven't been honest with you, sweetheart, and I'm sorry. I've been feeling poorly since this fall. Worse than I let on in my letters. I didn't want you worrying over your old grandma while you were finishing your studies. You'd have come running, and you needed to finish.",
    "Doc says it's nothing he's ever seen before. He's running his tests. By the time you get this, I might already be over at the clinic, so don't fret if the house is empty..."],
  clinic:[K('concerned',"The clinic..."),
    K('crying',"Grandma, why didn't you TELL me?")],
  back:[K('determined',"(The clinic's at the west end of town. Past the fountain, near the church.)")],      /* (trying to go back to the house, or any other way) */
  no:[K('amazed',"...No."),K('crying',"No, no, no...")],
  lil:[N('Lil',"Oh... oh, honey. Kaitlyn. She talked about you constantly. Like, *constantly*."),
    K('crying',"Is that... is she...?"),
    N('Lil',"I'm so sorry. She passed yesterday morning. Peacefully, Doc says. In her sleep."),
    N('Lil',"Oh, hon, you're all by yourself. ...Where are your parents?"),
    K('sad',"I don't know.")],
  doc:[N('Doc',"I'm... I'm Doctor Mick Sleepy. I was looking after her. I want you to know I tried everything. Every scan. Every test. Twice."),
    N('Doc',"I've never seen anything like it. It was like something was just... draining the light out of her, a little more every day. Nothing showed up. Her scans just...went dark. To nothing. I'm sorry. I'm so sorry."),
    K('crying',"She said you were running tests. She said... she said not to fret."),
    N('Lil',"That sounds like her. Come on. Walk with us. She'd want you there.")],
  service:[N('Sister Colette',"We're here to say goodbye to Sunshine. Our Sunshine. I don't think there's a soul in Sweetbay she didn't feed, fix, or scold at least once."),
    N('Sister Colette',"She used to say the world's got enough gloom in it already, so you'd best bring your own light. She brought plenty. Let's each take a moment.")],
  /* (who steps up to the grave, in this order, and what they say: a list for more than one line) */
  goodbyes:[
    ['Gerald',[N('Gerald',"Forty years we traded seeds over that fence. She'd never take my advice. She'd just grow it better and bring me one."),
               N('Gerald',"(He takes off his hat, and sets a single tulip down.)")]],
    ['Chason',[N('Chason',"She came by the bistro every Sunday. Ordered the same thing. Told me I needed to eat more vegetables. *Me.* ...She was right, too. She always was.")]],
    ['Ginger',[N('Ginger',"She hummed in my shop every time she came in. Same tune. I never found out what it was called.")]],
    ["Cap'n",[N("Cap'n","She had a great laugh, your grandma. Loud. Scared the fish. But she was aight. I even wore my nice flip-flops. Only pair I've got. ...She'd have laughed at that.")]],
    ['Phil',[N('Phil',"She never once paid for a drink. Never once ordered one, either. Just came in to make sure we were all behaving.")]],
    ['Doc',[N('Doc',"I'll keep looking. Whatever it was. I won't stop looking.")]],
    ['Lil',[N('Lil',"She sold me half the stuff on my shelves, you know. Then bought it back. Twice."),
            BELLA_SAYS("*whimpers*"),
            N('Lil',"(quietly) Bella, come on, sweetie. Let's give her some time.")]],
    ['Ruby',[N('Ruby',"She was my very first customer. Bought the loudest scarf in the shop, and wore it to pull weeds."),
             N('Ruby',"I did her hair this morning, honey. She looks beautiful.")]],
    ['Scooter',[N('Scooter',"...she might as well've been my grandma too. Aww, shit...it's not gonna be the same around town without ol' MeeMaw.")]]],
  /* (after Doc's words at the grave, he turns to her) */
  docAsks:[N('Doc',"I, um. There's a form. For next of kin. It needs a signature, and I don't... where are your parents?"),
    /* (she shakes, out on the map: opTremble) */
    {say:'kaitlyn',face:'kaitlyn-overwhelmed',face2:'kaitlyn-furious',text:"...I said I DON'T KNOW!"},      /* (face2: till the first is drawn) */
    N('Doc',"...Right. Sorry. I'm... I'm so sorry."),
    K('sad',"...I'll sign it.")],
  colette:[N('Sister Colette',"Take all the time you need, Kaitlyn.")],
  alone:[K('crying',"I'm sorry I wasn't here, Grandma."),
    K('crying',"I was so busy being proud of myself. I should have called more. I should have known something was wrong."),
    K('sad',"...You'd tell me to stop that. \"No moping in the garden, the plants can hear you.\""),
    /* (a gust of wind, and nothing said: opGust) */
    K('sad',"...I never finished reading your letter.")],
  letter2:["...and if I'm not at the clinic, well. Then I guess I've gone on ahead, and I'm sorry I couldn't wait for you. I tried, sweetheart. I did.",
    "Now listen to me. There's something wrong in this valley. I've felt it coming for a few years now. The pests get bolder every spring. The garden fights me harder every season. Folks in town feel it too, even if they'd never say so. Something dark is creeping in where it doesn't belong.",
    "I think the village could use your help. And I think you're exactly what it needs: someone with a song in her heart, and a soft spot for every critter that crawls, swims, or flies. (See? I knew those two degrees would come in handy together.)",
    "The farm is yours now. All of it, the house, the garden, the frogs, and whatever's been eating my tomatoes. I've left you a few seeds for the garden, too. Take good care of it all, and let it take care of you.",
    "And Kaitlyn, whatever comes...always spread a little sunshine where you go.",
    "All my love, forever and ever,",
    "Grandma Sunshine"],
  flute:[K('crying',"\"Always spread a little sunshine where you go.\""),
    K('sad',"You used to hum me a song. When I couldn't sleep. When I skinned my knee. When the thunder was too loud."),
    K('determined',"I never got a chance to play it for you. It was gonna be a little surprise. Well...here it is. Forgive me if it's not my best--it's been a rough day.")],
  /* before the song, and if it doesn't come to an A */
  notReady:[K('sad',"...I need to do this.")],
  soSo:[K('sad',"Ugh...I guess that'll have to do for now. I'll come back and play for you again after I've practiced.")],
  beams:[K('amazed',"...Oh."),K('warm-smile',"Was that you, Grandma?")],
  necklace:[K('questioning',"What's this? Grandma's necklace, out here?")],
  seed:[K('questioning',"Something's shining..."),K('amazed',"A seed? It's... warm.")],
  promise:[K('determined',"Okay. Okay. I'll take care of it. The farm, the village, all of it. I promise."),
    K('warm-smile',"I'll spread a little sunshine.")],
  /* that night: Dizzy, where she was told to wait */
  soaked:[K('amazed',"Oh no... Dizzy.")],
  soaked2:[K('crying',"You're soaking wet. I... I guess I told you to wait there for me to bring Grandma back, didn't I?")],
  sorry:[K('crying',"Good girl. Good girl. I'm so sorry."),
    K('sad',"Here. Let's get you inside.")],
  rug:[K('warm-smile',"There. By the fire. That's better, isn't it?")],
  /* (the mailman's packet, from the boat: 111-way-to-sweetbay.js) */
  biscuit:[K('sad',"I almost forgot. This is for you. The mailman said to tell you it's from him.")],
  biscuit2:[K('warm-smile',"Good girl manners, now. No puttin' on airs.")],
  back:[K('questioning',"(There's something on the back of Grandma's letter.)")],
  letter3:["P.S. Please watch out for old Dizzy. Keep her away from the stairs."],
  nowYouTell:[K('crying',"...NOW you tell me."),
    K('amazed',"...The seed!")],
  plant:[K('determined',"Right where the big tree was. That feels right.")],
  planted:[K('warm-smile',"Grow big, okay? Grandma would want you to.")],
  night:[K('sad',"Goodnight, Grandma.")],
  /* Spring 2 */
  morning:[K('questioning',"...Dizzy?")],
  up:[K('amazed',"You're up! Look at you!"),
    K('big-smile',"What is it, girl? You want to go out?")],
  stairs:[K('determined',"Nope. Not the stairs. Come here, you.")],      /* (she carries her down) */
  revived:[K('amazed',"The garden...!")],
  glow:[K('amazed',"Grandma's seed. It's glowing.")],
  frog:[K('big-smile',"Hi little buddy! I missed you too.")],
  /* the first talk with someone after the opening, instead of their usual hello, for those she spoke with that day */
  again:{
    'Lil':["Hey, hon. You came out. Good. Don't tell me how you're doing, you'll cry and then I'll cry, and I just put on mascara.",
      "I'm Lil, if it didn't stick. This is Raisin Brands. Everything has a place, and I know where every place is. Buy, sell, browse. Just don't rearrange."],
    'Doc':["Oh. Kaitlyn. Hi. I, um. I'm glad you came.","I'm still looking. At her scans. I look every night. ...I'm a better doctor than that day made me look. If anything hurts, come and see me. Even if it doesn't."]},
  tomatoes:[K('determined',"Alright, Grandma. Let's see what's been eating your tomatoes.")],
};
/* Visiting the grave, any time after: a line of the day from those that fit (if), then she can play the song again */
const GRAVE_LINES=[
  {t:"(Here lies Sunshine. She brought her own light.)"},
  {t:"The garden's blooming, Grandma. Your roses came back first.",if:()=>season()==='spring'},
  {t:"It's hot out, Grandma. You'd be in the pool by now, telling me to put my hat on.",if:()=>season()==='summer'},
  {t:"The leaves are turning. I saved you a good one.",if:()=>season()==='fall'},
  {t:"It's cold today. I brushed the snow off for you.",if:()=>season()==='winter'},
  {t:"I took in a snake. You'd have chased her out with a broom. She's sweet, I promise.",if:()=>G.story.ivy==='joined'},
  {t:"There's a bird living in your fireplace now. Long story.",if:()=>G.story.tiny==='joined'},
  {t:"The Heartwood's growing, Grandma. Gerald says you'd be pleased.",if:()=>hwPlanted()&&heartwoodStage()>0},
  {t:"I won at the festival! First place! You'd have been so loud about it.",if:()=>Object.values(G.fest||{}).some(p=>p&&p.place===1)},
];
const songWon=acc=>['S','A'].includes(accRank(acc));          /* (an A or better finds her necklace as well as the seed) */

/* ---------- how far along it is ---------- */
const OPEN_TEST=location.search.match(/[?&]opening\b(?:=(\w+))?/);
const openingOn=()=>!!(G.story&&G.story.op), opIs=(...L)=>openingOn()&&L.includes(G.story.op);
/* who's in the scene, who's walking where, and the look of it (none of it saved: each stage sets its own) */
const OP={actors:{},mv:[],cam:null,beam:0,beamTo:0,seed:0,envelope:false,frog:null,wet:0,mus:1,musTo:1,musMs:2600,met:false,hum:false,fire:false,z:1,zTo:1,shock:0,shockTo:0,shake:0,gust:0};
const opWithered=()=>openingOn()&&!opIs('morning');
const opWx=()=>NIGHT1.on&&G.clock>24*60?'rain':endingOn()?endWx():!openingOn()?(G.story&&G.story.opDay===G.day?'sunny':null):opIs('park')?(G.area==='bayside'?'sunny':'cloudy'):opIs('garden','door','letter')?'cloudy':opIs('run')?(OP.rain?'rain':'cloudy'):opIs('square','funeral')?'rain':opIs('grave')?'fog':opIs('after')?'cloudy':'sunny';   /* (and fair weather the rest of that first day) */
/* the rain comes on over RAIN_IN ms (OP.wet: opTick), from the cloudy sky before it; and the music's own level meanwhile (OP.mus, toward
   OP.musTo over OP.musMs), for a tune to fade right out before the next fades in */
const RAIN_IN=3200; let opWxO=null;
function opWxNow(){ if(!opIs('run')||!OP.rain||OP.wet>=1) return null; const k=OP.wet, C=WX_KINDS.cloudy, R=WX_KINDS.rain;
  return opWxO=Object.assign(opWxO||{...R},{rain:Math.max(0.001,k*k),grey:C.grey+(R.grey-C.grey)*k,sun:C.sun+(R.sun-C.sun)*k}); }
const opMusicK=()=>OP.mus;
const opDuffel=()=>opIs('park','garden','door'), opRun=()=>opIs('run');
const opMusic=()=>opIs('park')?(OP.catGone?null:'calm_once'):opIs('after','walk','home')?(OP.hum?'sunshine_hum':null):opIs('morning')?(OP.hum?'spring_garden':null):null;      /* (OP.hum: its tune has started) */
const opQuiet=()=>openingOn()&&(!opIs('walk','home','morning')||G.area==='graveyard')&&!(opIs('park')&&G.area==='bayside');           /* (no birds or frogs: just the rain; and not the grave's own hum under the song) */
if(typeof ASSET_MUS!=='undefined') { ASSET_MUS.sunshine_hum='assets/audio/music_sunshine_hum.m4a'; ASSET_MUS.calm_once=ASSET_MUS.calm; TRACK_VOL.calm_once=TRACK_VOL.calm; }      /* (calm_once: the old garden song played through once, for the opening: ONCE in 03-audio.js) */
const OP_CLOCK={park:9.3,garden:9.5,door:9.5,letter:9.6,run:9.7,square:10,funeral:10.5,grave:11,after:11.2,walk:20.8,home:20.9,morning:7};
function opStage(s){ G.story.op=s; OP.rain=false; OP.wet=0; OP.hum=opIs('walk','home'); if(OP_CLOCK[s]) G.clock=OP_CLOCK[s]*60; }
/* a brand-new game (beginSlot, 13-main.js), or ?opening */
function openingNew(){
  if(NO_SAVE&&!OPEN_TEST) return;
  OP.catGone=false; opStage(OPEN_TEST&&OPEN_TEST[1]||'park'); G.story.opened=false; delete G.goods.hwseed; G.hw.planted=false; delete G.hw.shown;
  OP.ask=!OPEN_TEST&&typeof SLOTS!=='undefined'&&SLOTS.some(Boolean); opArtIn(); if(opIs('park')) wayLoad();      /* (the paintings it begins with, 111-way-to-sweetbay.js, asked for now) */
  if(opIs('walk','home')) G.goods.hwseed=1; if(opIs('morning')){ G.hw.planted=true; G.hw.shown=0; }
}
/* the game's on screen: play the stage it's at (startGame, 06-overworld.js) */
const OP_DARK={fade:'out',ms:1};
function openingStart(){
  G.daily.rained=G.day; G.pests=[]; opClear(); opArtIn();
  if(opIs('door')) opStage('garden');
  const go=()=>({park:()=>wayFirst(opPark),garden:opGarden,letter:opLetter,run:opRunOut,square:opSquare,funeral:opFuneral,grave:opGrave,after:()=>opAfter(G.story.opAcc||0),walk:opWalk,home:opHome,morning:opMorning}[G.story.op]||opGarden)();
  if(OP.ask){ OP.ask=false; opAt('garden','town');       /* (someone who's played before can skip it) */
    askFolk(null,{dark:true,title:"A new beginning",sub:"You've played before. See the opening again?",answers:[{name:"Yes, from the start",say:[OP_DARK,{run:go}]},{name:"Skip to the garden",say:[OP_DARK,{run:()=>{ opSkip(); FT={t:0,phase:'in',target:'world',ready:areaReady}; }}]}],none:[OP_DARK,{run:go}]}); return; }      /* (dark behind it, and on from there in the dark: nobody new should see the garden as it is yet. The user, Dec 27) */
  go();
}
/* (her bag, and Dizzy's pictures, asked for as it starts and waited for: areaReady, 13-main.js) */
function opArtIn(){ const d=dizzyMapImg(); if(typeof kaitMovesImg==='function') kaitMovesImg(); return duffelIn()&&(!!d||DIZ_IMG.dry._n>=8); }
function opSkip(){ OP.mus=OP.musTo=1; G.story.op=null; G.story.opened=true; G.story.dizzy=G.day; G.goods.hwseed=1; G.clock=6*60; opClear(); joinDizzy(); place(GARDEN.wake.x,GARDEN.wake.y,0); G.scene='world'; autoSave(); }
function opClear(){ OP.actors={}; OP.coffin=null; OP.cat=null; OP.mv=[]; OP.cam=null; OP.beam=OP.beamTo=0; OP.seed=0; OP.envelope=false; OP.frog=null; OP.fire=false; dizzyGone(); }
/* into an area, as if by its way from another */
function opAt(area,from){ G.area=area; G.indoors=false; G.swim=false; placeImg(area); const z=zoneArrival(area,from), a=z?{x:z.x,y:z.y-9,dir:z.dir}:PLACES[area].arrive[from]||Object.values(PLACES[area].arrive)[0]; place(a.x,a.y,a.dir); exitArmed=false; }

/* ---------- moving people about ----------
   opGo(who,path,{sp,run}): a step that sets someone off ('K' for her) along points, and opDone(who...): one that waits till
   they're there. opPut: they stand somewhere, facing dir. Places' own px, their feet (hers as G.player's). */
const opPut=(name,x,y,dir=4,more)=>{ OP.actors[name]=Object.assign(OP.actors[name]||{},{x,y,dir,moving:false,walkD:0,umbrella:openingOn()&&!!(wx().rain)&&name!=='Bella'},more); };
const opGo=(who,path,o={})=>({run:()=>{ OP.mv=OP.mv.filter(v=>v.who!==who); OP.mv.push({who,path:path.map(p=>p.slice()),...o}); }});
/* (till they've nearly come to the end of their way: px) */
const opNear=(who,px)=>({until:()=>{ const v=OP.mv.find(v=>v.who===who); if(!v) return true; const o=opWho(who); let x=o.x, y=o.y, d=0; v.path.forEach(([a,c])=>{ d+=Math.hypot(a-x,c-y); x=a; y=c; }); return d<px; }});
const opWho=w=>w==='K'?G.player:w==='cat'?OP.cat:OP.actors[w];
const opDone=(...who)=>({until:()=>!OP.mv.some(v=>!who.length||who.includes(v.who))});
/* (black till the place, everyone in it and their faces have loaded, or it's been long enough) */
const opReady={until:()=>areaReady()&&Object.keys(OP.actors).map(n=>(n==='Bella'?!!enemySheet('woo')&&!!bellaMapImg():!!folkSheet(FOLK_BY_NAME[n].art))&&!!portraitImg(n.toLowerCase())).concat(opIs('square','funeral')?['kaitlyn-furious','kaitlyn-crying','kaitlyn-sad','kaitlyn-amazed'].map(f=>!!portraitImg(f)):[]).every(Boolean)||story.t>12000};
const opFace=dir=>({run:()=>{ G.player.dir=dir; G.player.moving=false; }});
const opLook=(x,y)=>({run:()=>{ const c=OP.cam||{x:G.player.x,y:G.player.y}; OP.cam={x:c.x,y:c.y,tx:x,ty:y}; }}), opLookBack={run:()=>{ if(OP.cam) OP.cam.back=true; }};
const opClose=(z,now)=>({run:()=>{ OP.zTo=z; if(now) OP.z=z; }});      /* (the view comes this much closer, gently, or at once: 1 for the usual) */
const opCam=()=>OP.cam;
/* (the hum, after the Seed: it waits for the key item's sound to finish, then fades in gently. The user, Dec 20) */
const HUM_WAIT=4000, HUM_FADE=4500;
function opHumTick(){ if(!OP.humAt||G.t<OP.humAt) return; OP.humAt=0; restartTrack('sunshine_hum'); OP.mus=0; OP.musMs=HUM_FADE; OP.musTo=1; OP.hum=true; }
/* a view left behind when a scene's over eases back to her, quicker the longer it takes (she may be walking), and at once if she's gone somewhere else
   (the user, Dec 26: after an evening at the park nothing moved it any more, and it stayed where it was all the way into the village) */
function opCamHome(dt){ const C=OP.cam, P=G.player; if(!C) return; const at=G.area+(G.indoors?'*':''), gone=C.home&&C.home[0]!==at; if(!gone&&G.scene!=='world') return; if(!C.home) C.home=[at,0];
  if(gone||Math.hypot(P.x-C.x,P.y-C.y)>900){ OP.cam=null; OP.z=OP.zTo=1; return; } C.home[1]+=dt; const k=1-Math.exp(-dt/(520/(1+(C.home[1]/500)**2))); C.x+=(P.x-C.x)*k; C.y+=(P.y-C.y)*k; if(Math.hypot(P.x-C.x,P.y-C.y)<1.5) OP.cam=null; }
function opTick(dt){
  if(OP.mus!==OP.musTo){ const d=dt/OP.musMs; OP.mus=OP.mus<OP.musTo?Math.min(OP.musTo,OP.mus+d):Math.max(OP.musTo,OP.mus-d); }
  if(G.scene==='world') OP.zTo=1; if(OP.z!==OP.zTo){ OP.z+=(OP.zTo-OP.z)*(1-Math.exp(-dt/900)); if(Math.abs(OP.z-OP.zTo)<0.003) OP.z=OP.zTo; }
  OP.shock+=clamp(OP.shockTo-OP.shock,-dt/900,dt/SHOCK_IN); OP.shake=Math.max(0,OP.shake-dt); OP.gust=Math.max(0,OP.gust-dt);
  if(G.scene==='story'&&typeof HOA!=='undefined'&&HOA.off) hoaTick(dt); dizzyTick(dt); endTick(dt); endPupTick(dt); opHumTick();
  if(!openingOn()&&!endingOn()&&!NIGHT1.on&&!tourOn()&&!withoutKait()&&!(typeof eurOn==='function'&&eurOn())&&!(typeof dateOn==='function'&&dateOn())){ OP.musTo=1; OP.shock=OP.shockTo=0; opCamHome(dt); return; }          /* (another game loaded partway through a fade: its music comes back up) */
  if(OP.rain&&OP.wet<1) OP.wet=Math.min(1,OP.wet+dt/RAIN_IN);
  const P=G.player;
  for(const v of OP.mv.slice()){ const me=v.who==='K', o=opWho(v.who); if(!o){ OP.mv.splice(OP.mv.indexOf(v),1); continue; }
    if(v.wait>0){ v.wait-=dt; continue; }
    const base=me?WALK_SPEED*(G.indoors?houseKait():placePace())*(v.run?2:v.sp||1):FOLK_WALK*(v.sp||1); let st=base*dt;
    while(v.path.length&&st>0){ const [tx,ty]=v.path[0], dx=tx-o.x, dy=ty-o.y, d=Math.hypot(dx,dy); if(d>0.5) o.dir=dirFromVec(dx,dy);
      if(d<=st){ o.x=tx; o.y=ty; st-=d; v.path.shift(); } else { o.x+=dx/d*st; o.y+=dy/d*st; st=0; } }
    if(!me) o.walkD=(o.walkD||0)+base*dt; if(v.who==='Bella') o.face=o.dir>=1&&o.dir<=3;
    if(me){ P.running=!!v.run&&!duffelOn(); const was=P.walkT, q=v.run?2:v.sp||1; P.walkT+=dt*q; P.animT=P.walkT; const e=P.running&&runReady?RUN_CYCLE/4:STEP_MS; if(Math.floor(P.walkT/e)>Math.floor(was/e)) footstep(); }
    o.moving=true;
    if(!v.path.length){ o.moving=false; if(me){ P.walkT=0; P.running=false; } if(v.dir!==undefined) o.dir=v.dir; if(v.leave){ if(v.who==='cat') OP.cat=null; else delete OP.actors[v.who]; } OP.mv.splice(OP.mv.indexOf(v),1); } }
  if(G.scene==='story'&&!OP.mv.some(v=>v.who==='K')){ P.moving=false; P.idleT=(P.idleT||0)+dt; P.animT=P.idleT; }
  const C=OP.cam; if(C){ if(C.back){ C.tx=P.x; C.ty=P.y; } const k=1-Math.exp(-dt/520); C.x+=(C.tx-C.x)*k; C.y+=(C.ty-C.y)*k; if(C.back&&Math.hypot(C.tx-C.x,C.ty-C.y)<1) OP.cam=null; }
  if(opIs('door')&&G.scene==='world'&&!OP.met&&G.area==='garden'&&!G.indoors&&Math.hypot(P.x-DIZ_STEPS.foot[0],P.y+9-DIZ_STEPS.foot[1])<100) opDizzy();
  OP.beam+=clamp(OP.beamTo-OP.beam,-dt/2600,dt/BEAM_MS);
  if(OP.frog){ const f=OP.frog; f.t+=dt; const H=f.hops, i=Math.min(H.length-2,Math.floor(f.t/620)), k=clamp((f.t-i*620)/380,0,1); f.x=H[i][0]+(H[i+1][0]-H[i][0])*k; f.y=H[i][1]+(H[i+1][1]-H[i][1])*k; f.lift=16*4*k*(1-k); }
}
/* who's here, instead of the townsfolk's usual day (folkHere, 33-folk.js) */
function opFolk(){
  return Object.entries(OP.actors).map(([n,a])=>n==='Bella'?Object.assign(BELLA,{waiting:null,pose:null,...a}):Object.assign(FOLK_BY_NAME[n].obj,{shop:undefined,reach:undefined,sleepy:false,busk:false,run:false},a)); }

/* ---------- what she can do meanwhile ---------- */
/* A (interact, 06-overworld.js): just the house's door, and doors in town that only knock */
function opInteract(){
  if(opIs('door')&&G.area==='garden'&&nearDoor()){ if(!OP.met){ opDizzy(); return; } opStage('letter'); opLetter(); }
  else if(opIs('door')&&G.area==='garden'&&gateInteract()) return;      /* (the brambles over the ways out: 62-gates.js) */
  else if(opIs('run')&&G.area==='town'&&nearTownDoor()) sfxAt('door_knock');
}
/* a way out walked onto (goTo, 17-places.js): true if it isn't hers to take now, or a scene starts there instead */
function opExit(to){
  const no=L=>{ exitArmed=false; playStory(L.slice()); return true; };
  if(opIs('door')) return no(OPW.notYet);
  if(opIs('run')){ if(to==='square'){ opStage('square'); opSquare(); return true; } return no(OPW.back); }
  return true;
}

/* ---------- the letter ----------
   A step {letter:{lines,first}}: a sheet of paper over the view with Grandma's hand on it, a page at a time (A turns it) */
const LETTER_FONT="'Segoe Script','Bradley Hand','Snell Roundhand','Dancing Script','Apple Chancery',cursive", LETTER_PX=15.5, LETTER_LH=23, LETTER_W=268, LETTER_ROWS=()=>Math.max(8,Math.floor((Math.min(VIEW_H,430)-110)/LETTER_LH));
/* how fast the writing comes, a letter at a time, at about the pace a grandmother would read it aloud (ms: before the first, each
   letter, each space, and the breath after a comma, a sentence and a paragraph; fade: each letter's own); a tap shows the rest of
   the page, another turns it. Dec 20: by the letter, and a quarter faster than it was by the word */
const LETTER_PACE={first:400,letter:38,space:84,comma:190,stop:495,para:560,fade:240};
/* a page turned over from its left edge, and (the P.S.) the sheet turned round to its back: ms */
const LEAF_MS=760, OVER_MS=1000, LETTER_TV=1.25;          /* (LETTER_TV: how much bigger the sheet's drawn on a wide screen) */
function letterPages(paras){
  const out=[]; m.save(); m.setTransform(1,0,0,1,0,0); m.font=LETTER_PX*4+'px '+LETTER_FONT; const wide=t=>m.measureText(t).width/4; let page=[];
  const N0=LETTER_ROWS(), push=()=>{ if(page.length) out.push(page); page=[]; };
  paras.forEach((p,i)=>{ const L=[]; let ln='';
    p.split(' ').forEach(w=>{ const t=ln?ln+' '+w:w; if(wide(t)>LETTER_W&&ln){ L.push(ln); ln=w; } else ln=t; }); if(ln) L.push(ln);
    if(page.length&&(N0-page.length<4||L.length<3&&page.length+L.length+1>N0)) push(); else if(page.length) page.push('');      /* (a paragraph runs on to the next page, but not for a line or two) */
    L.forEach(x=>{ if(page.length>=N0) push(); page.push(x); }); });
  push(); let from=null;
  const pages=out.map((lines,i)=>{ const D=letterDone(lines,i?LEAF_MS:0,wide); D.from=from; D.turn=from?'leaf':null; from=D; return {letter:D}; });
  m.restore(); return pages;
}
/* a page: its rows, each with where every letter goes and when it's written (at, ms into the page; lead: ms of the page before it
   turning first) */
function letterDone(lines,lead,wide){
  let t=lead+LETTER_PACE.first; const rows=[];
  lines.forEach((ln,r)=>{ if(!ln){ t+=LETTER_PACE.para; return; } const at=[], x=[];
    for(let k=0;k<ln.length;k++){ at.push(t); x.push(wide(ln.slice(0,k))); const ch=ln[k], end=k===ln.length-1||/[\s"')]/.test(ln[k+1]);
      t+=ch===' '?LETTER_PACE.space:LETTER_PACE.letter; if(end&&/[.!?]/.test(ch)) t+=LETTER_PACE.stop; else if(end&&/[,;:]/.test(ch)) t+=LETTER_PACE.comma; }
    t+=LETTER_PACE.space; rows.push({ln,r,at,x,end:t}); });
  return {lines,rows,lead,end:t}; }
/* the P.S.: the last page's front again for a moment, then the sheet turned over, and what's on its back */
function letterBack(front,back){
  const F=letterPages(front).pop().letter; m.save(); m.setTransform(1,0,0,1,0,0); m.font=LETTER_PX*4+'px '+LETTER_FONT; const wide=t=>m.measureText(t).width/4;
  const lines=letterPages(back)[0].letter.lines, B2=letterDone(lines,OVER_MS,wide); m.restore(); B2.from=F; B2.turn='over';
  return [{letter:{...F,from:null,turn:null,still:true,end:0,auto:2000}},{run:paperSound},{letter:B2}]; }
/* a page rustling as it's turned */
function paperSound(){ if(!AC) return; const t=AC.currentTime, v=0.22*volK('other');
  [[0,0.30,2600,1],[0.16,0.34,3800,0.7],[0.4,0.22,2000,0.5]].forEach(([d,L,f0,k])=>{ const n=AC.createBufferSource(), f=AC.createBiquadFilter(), g=AC.createGain(); n.buffer=noiseBuf; n.loop=true; f.type='bandpass'; f.Q.value=0.7;
    f.frequency.setValueAtTime(f0,t+d); f.frequency.linearRampToValueAtTime(f0*1.5,t+d+L*0.5); f.frequency.linearRampToValueAtTime(f0*0.7,t+d+L);
    g.gain.setValueAtTime(0.0001,t+d); g.gain.linearRampToValueAtTime(v*k,t+d+L*0.25); g.gain.linearRampToValueAtTime(v*k*0.4,t+d+L*0.55); g.gain.linearRampToValueAtTime(0.0001,t+d+L);
    n.connect(f); f.connect(g); g.connect(AC.destination); n.start(t+d); n.stop(t+d+L+0.02); }); }
/* one sheet, its top left at 0,0: t ms into being written (Infinity: all of it), a how solid; blank: its back. ghost: the writing on
   its other side showing faintly through */
function drawSheetOf(D,w,h,t,a,ghost){
  m.save(); m.globalAlpha=a; m.save(); m.shadowColor='rgba(0,0,0,.55)'; m.shadowBlur=18*SC; m.shadowOffsetY=5*SC; const g=m.createLinearGradient(0,0,w,h); g.addColorStop(0,'#fbf3dc'); g.addColorStop(0.55,'#f4e7c4'); g.addColorStop(1,'#e6d3a6');
  m.fillStyle=g; m.beginPath(); m.moveTo(3,1); m.lineTo(w-2,3); m.lineTo(w,h-3); m.lineTo(w*0.5,h); m.lineTo(1,h-2); m.closePath(); m.fill(); m.restore();
  m.strokeStyle='rgba(120,88,40,.35)'; m.lineWidth=0.8; m.stroke();
  m.strokeStyle='rgba(150,120,70,.13)'; m.lineWidth=1; for(const q of [1/3,2/3]){ m.beginPath(); m.moveTo(6,h*q); m.lineTo(w-6,h*q+1); m.stroke(); }          /* (its folds) */
  m.fillStyle='#3b2a52'; m.font=LETTER_PX+'px '+LETTER_FONT; m.textAlign='left';
  if(ghost){ m.save(); m.globalAlpha=a*0.07; m.translate(w,0); m.scale(-1,1); ghost.rows.forEach(q=>m.fillText(q.ln,26,38+q.r*LETTER_LH)); m.restore(); }
  if(D) D.rows.forEach(q=>{ const y=38+q.r*LETTER_LH; if(t>=q.end+LETTER_PACE.fade){ m.globalAlpha=a; m.fillText(q.ln,26,y); return; }
    /* (the whole line at once, inked only as far as she's written: letter by letter they sat differently, and the writing seemed to change as a line was done: the user, Dec 24) */
    let F=0, Z=0; const n=q.ln.length; while(F<n&&t>=q.at[F]+LETTER_PACE.fade) F++; while(Z<n&&q.at[Z]<t) Z++; if(!Z) return;
    const X=k=>26+(k<n?q.x[k]:q.x[n-1]+40), x0=X(F), x1=Math.max(x0+1,X(Z)), ink=m.createLinearGradient(x0,0,x1,0); ink.addColorStop(0,'rgba(59,42,82,1)'); ink.addColorStop(1,'rgba(59,42,82,0)');
    m.save(); m.globalAlpha=a; m.fillStyle=ink; m.fillText(q.ln,26,y); m.restore(); });
  m.restore();
}
function drawLetter(D){
  const t=D.still?Infinity:story.t, a=D.turn?1:Math.min(1,story.t/320), rows=LETTER_ROWS(), w=LETTER_W+52, h=rows*LETTER_LH+58, x=(LW-w)/2, y=Math.max(8,(VIEW_H-h)/2)+(1-a)*10;
  const tv=WIDE?Math.min(LETTER_TV,(VIEW_H-12)/h):1;          /* (a wide screen: the whole sheet bigger, as much as fits) */
  wipeBuf(); scrim(0.42); blit();
  m.save(); m.scale(SC,SC); m.translate(x+w/2,y+h/2); m.rotate(-0.012); m.scale(tv,tv); m.translate(-w/2,-h/2);
  const u=D.turn?clamp(story.t/D.lead,0,1):1, q=u*u*(3-2*u), C=Math.cos(q*Math.PI), S=Math.sin(q*Math.PI);
  if(D.turn==='over'&&u<1){            /* (round to its back, about its middle) */
    m.save(); m.translate(w/2,0); m.transform(Math.max(0.004,Math.abs(C)),0.05*S*(C>0?1:-1),0,1,0,-6*S); m.translate(-w/2,0);
    if(C>0) drawSheetOf(D.from,w,h,Infinity,1); else drawSheetOf(null,w,h,0,1,D.from); m.fillStyle='rgba(40,24,8,'+(0.28*S).toFixed(3)+')'; m.fillRect(1,2,w-2,h-4); m.restore();
  } else {
    drawSheetOf(D,w,h,t,a,D.turn==='over'?D.from:null);
    if(D.turn==='leaf'&&u<1){          /* (the page before lifts by its right edge and goes over to the left, its shadow crossing this one) */
      const ex=w*Math.max(0,C), g=m.createLinearGradient(ex,0,ex+70*S+1,0); g.addColorStop(0,'rgba(50,30,10,'+(0.34*S).toFixed(3)+')'); g.addColorStop(1,'rgba(50,30,10,0)'); m.fillStyle=g; m.save(); m.beginPath(); m.rect(1,2,w-2,h-4); m.clip(); m.fillRect(ex,0,w-ex,h); m.restore();
      m.save(); m.transform(Math.abs(C)<0.004?0.004:C,-0.10*S,0,1,0,0); const al=C>0?1:clamp(1+C*1.15,0,1);
      if(C>0) drawSheetOf(D.from,w,h,Infinity,al); else drawSheetOf(null,w,h,0,al,null);
      m.globalAlpha=al; m.fillStyle='rgba(40,24,8,'+(0.22*S).toFixed(3)+')'; m.fillRect(1,2,w-2,h-4); m.restore(); } }
  if(!D.auto&&t>D.end+300&&Math.floor(G.t/400)%2===0){ m.globalAlpha=0.7; m.fillStyle='#8a6a3a'; m.beginPath(); m.moveTo(w-30,h-18); m.lineTo(w-18,h-18); m.lineTo(w-24,h-11); m.fill(); }
  m.restore();
}

/* ---------- drawn with the scene ---------- */
/* a black umbrella over someone in the rain: x, y their feet, h how tall they stand, c in the place's px */
function drawUmbrella(c,x,y,h){
  const r=h*0.4, ux=x+h*0.05, uy=y-h*1.02, sway=Math.sin(G.t/1300+x)*0.02;
  c.save(); c.translate(ux,y-h*0.52); c.rotate(0.05+sway); c.lineCap='round'; c.lineJoin='round';
  c.strokeStyle='#14151b'; c.lineWidth=h*0.026; c.beginPath(); c.moveTo(0,0); c.lineTo(0,uy-(y-h*0.52)-r*0.42); c.stroke();
  c.translate(0,uy-(y-h*0.52));
  const g=c.createLinearGradient(-r,-r*0.5,r,r*0.3); g.addColorStop(0,'#565c6e'); g.addColorStop(0.45,'#33374a'); g.addColorStop(1,'#1c1e2a');
  c.fillStyle=g; c.strokeStyle='#0b0c11'; c.lineWidth=h*0.02; c.beginPath(); c.moveTo(-r,r*0.16); c.bezierCurveTo(-r*0.92,-r*0.62,r*0.92,-r*0.62,r,r*0.16);
  const n=4; for(let i=0;i<n;i++){ const x1=r-2*r*(i+1)/n, xm=r-2*r*(i+0.5)/n; c.quadraticCurveTo(xm,-r*0.03+Math.abs(xm)/r*r*0.05,x1,r*0.16); } c.closePath(); c.fill(); c.stroke();
  c.strokeStyle='rgba(11,12,17,.6)'; c.lineWidth=h*0.011; for(const k of [-0.5,0,0.5]){ c.beginPath(); c.moveTo(0,-r*0.43); c.quadraticCurveTo(k*r*0.75,-r*0.34,k*r,r*0.14); c.stroke(); }
  c.restore();
}
/* light over the view (drawPlace, after the hour's tint and the weather): sunbeams breaking onto the grave, the seed's glow in its earth */
const GRAVE={x:420,y:388}, BEAM_MS=6200, OP_BEAM=document.createElement('canvas');      /* (the sunbeam: ms to open fully) */
function opLight(cam){
  if(OP.beam>0.005&&G.area==='graveyard'){ const [x,y]=toView(GRAVE.x-14,GRAVE.y+4,cam), z=viewZ, t=G.t/1000, B=OP.beam;
    /* (painted small and laid on big, so their edges are soft. One beam, the widest, comes down by itself to the grave; the others open
       round it after) */
    const q8=4, W8=Math.ceil(SCR_W/q8), H8=Math.ceil(VIEW_H/q8); if(OP_BEAM.width!==W8||OP_BEAM.height!==H8){ OP_BEAM.width=W8; OP_BEAM.height=H8; }
    const c=OP_BEAM.getContext('2d'); c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,W8,H8); c.setTransform(1/q8,0,0,1/q8,0,0); c.globalCompositeOperation='lighter'; c.filter='blur(1.6px)';
    [[0,40,1,0],[-78,26,0.5,0.45],[58,22,0.45,0.55],[-140,30,0.32,0.65],[112,26,0.36,0.72]].forEach(([dx,w,a,from],i)=>{ const q=clamp((B-from)/(i?0.28:0.5),0,1), K=q*q*(3-2*q)*a*(0.85+0.15*Math.sin(t*0.5+i*1.9)); if(K<=0) return;
      const top=y-560*z, sx=x+(dx*1.2-170)*z, bx=x+dx*0.8*z, foot=i?1:0.25+0.75*clamp(B/0.42,0,1), fx=sx+(bx-sx)*foot, fy=top+(y+24*z-top)*foot, wb=w*(0.4+0.6*foot);
      const g=c.createLinearGradient(0,top,0,fy); g.addColorStop(0,'rgba(255,236,170,0)'); g.addColorStop(0.25,'rgba(255,234,164,'+(0.5*K).toFixed(3)+')'); g.addColorStop(0.85,'rgba(255,238,184,'+(0.62*K).toFixed(3)+')'); g.addColorStop(1,'rgba(255,240,190,0)');
      c.fillStyle=g; c.beginPath(); c.moveTo(sx-w*0.4*z,top); c.lineTo(sx+w*0.4*z,top); c.lineTo(fx+wb*z,fy); c.lineTo(fx-wb*z,fy); c.closePath(); c.fill(); });
    c.filter='none'; b.save(); b.fillStyle='rgba(16,22,44,'+(0.34*Math.min(1,B*2)).toFixed(3)+')'; b.fillRect(0,0,SCR_W,VIEW_H); b.globalCompositeOperation='lighter'; b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(OP_BEAM,0,0,W8*q8,H8*q8); b.restore();
    glowAt(x,y,120*z,'#ffe9a8',0.26*clamp((B-0.3)/0.5,0,1)); }
  if(OP.seed&&G.area==='graveyard'){ const [x,y]=toView(GRAVE.x-14,GRAVE.y+16,cam), k=0.75+0.25*Math.sin(G.t/260), z=viewZ; glowAt(x,y,24*z,OP.seed===2?'#ffe08a':'#8affd8',0.8*k); glowAt(x,y,7*z,'#ffffff',0.95*k); }
}
/* the envelope on the kitchen table (drawHouse): at: house px to the view's, k: view px a house px */
function opEnvelope(at,k){
  if(!OP.envelope) return; const [x,y]=at(366,377), w=15*k, h=9.5*k;
  b.save(); b.translate(x,y); b.rotate(-0.16); b.fillStyle='rgba(30,16,6,.35)'; b.fillRect(-w/2+1,-h/2+1.6,w,h); b.fillStyle='#f6ecd2'; b.strokeStyle='#5a4024'; b.lineWidth=0.7; b.beginPath(); b.rect(-w/2,-h/2,w,h); b.fill(); b.stroke();
  b.beginPath(); b.moveTo(-w/2,-h/2); b.lineTo(0,h*0.1); b.lineTo(w/2,-h/2); b.stroke(); b.fillStyle='#b0404c'; b.beginPath(); b.arc(0,h*0.06,1.5*k,0,TAU); b.fill(); b.restore();
}

/* ---------- the shock (the user, Dec 20) ----------
   From "...No." outside the church till everyone's gone, all of it's a blur to her: the view out of focus and doubled, dark but for a
   tunnel round her, and nobody has a name or a face (unnamed: the talk box, 16-story.js), as she knows none of them yet. Someone
   who's played before can tell who said what. The graveyard's first seen clearly once the rain has stopped. OP.shock, 0 to 1. */
const SHOCK_IN=2600, opShock=k=>({run:()=>{ OP.shockTo=k; }}), unnamed=s=>openingOn()&&s.say==='npc'&&OP.shockTo>0;
const SHOCK_CV=[0,1,2].map(()=>document.createElement('canvas'));
function drawShock(){
  const k=OP.shock; if(k<0.01||G.indoors) return; const W=SCR_W*SC, H=Math.round(VIEW_H*SC), e=k*k*(3-2*k), t=G.t/1000, beat=Math.pow(Math.max(0,Math.sin(t*TAU*0.95)),6);
  const [A,B2,C]=SHOCK_CV, fit=(c,w,h)=>{ if(c.width!==w||c.height!==h){ c.width=w; c.height=h; } const g=c.getContext('2d'); g.imageSmoothingEnabled=true; g.imageSmoothingQuality='high'; g.globalCompositeOperation='copy'; return g; };
  /* the view small, and smaller still: spread back up, they're soft */
  const aw=Math.round(W/7), ah=Math.round(H/7), bw=Math.round(W/26), bh=Math.round(H/26);
  fit(A,aw,ah).drawImage(cv,0,0,W,H,0,0,aw,ah); fit(B2,bw,bh).drawImage(A,0,0,bw,bh);
  const P=G.player, [px_,py_]=toView(P.x,P.y-18,camera()), cx=clamp(px_,SCR_W*0.25,SCR_W*0.75)*SC, cy=clamp(py_,VIEW_H*0.25,VIEW_H*0.62)*SC, R=Math.max(LW*SC*0.62,Math.min(W,H)*0.6)*(1+0.035*beat+0.02*Math.sin(t*0.7));
  m.save(); m.setTransform(1,0,0,1,0,0); m.beginPath(); m.rect(0,0,W,H); m.clip(); m.imageSmoothingEnabled=true; m.imageSmoothingQuality='high';
  const sway=(5+4*Math.sin(t*0.9))*SC*0.5*e, dy=Math.sin(t*0.6)*SC*1.2*e;
  m.globalAlpha=0.78*e; m.drawImage(A,-sway,dy,W,H); m.globalAlpha=0.42*e; m.drawImage(A,sway,-dy,W,H);                      /* (doubled) */
  /* out from the middle, no more than shapes */
  const g=fit(C,aw,ah); g.drawImage(B2,0,0,aw,ah); g.globalCompositeOperation='destination-in'; let r=g.createRadialGradient(cx/7,cy/7,R/7*0.3,cx/7,cy/7,R/7*0.85); r.addColorStop(0,'rgba(0,0,0,0)'); r.addColorStop(1,'#000'); g.fillStyle=r; g.fillRect(0,0,aw,ah);
  m.globalAlpha=e; m.drawImage(C,0,0,W,H);
  r=m.createRadialGradient(cx,cy,R*0.22,cx,cy,R); r.addColorStop(0,'rgba(8,10,20,'+(0.1*e).toFixed(3)+')'); r.addColorStop(0.5,'rgba(8,10,20,'+(0.34*e).toFixed(3)+')'); r.addColorStop(1,'rgba(6,8,16,'+(0.9*e).toFixed(3)+')');
  m.globalAlpha=1; m.fillStyle=r; m.fillRect(0,0,W,H); m.restore();
}
/* a face she can't take in: the portrait, a few px across, spread up again (made once each) */
const FACE_BLUR={};
function blurredFace(im){ const k=im.src||im.width+'x'+im.height; if(FACE_BLUR[k]) return FACE_BLUR[k];
  let c=im; for(const w of [96,40,16,9,20,60]){ const n=document.createElement('canvas'); n.width=w; n.height=Math.round(w*im.naturalHeight/im.naturalWidth); const g=n.getContext('2d'); g.imageSmoothingEnabled=true; g.imageSmoothingQuality='high'; g.drawImage(c,0,0,n.width,n.height); c=n; }
  const g=c.getContext('2d'); g.globalCompositeOperation='source-atop'; g.fillStyle='rgba(16,20,44,.38)'; g.fillRect(0,0,c.width,c.height); c.naturalWidth=c.width; c.naturalHeight=c.height; return FACE_BLUR[k]=c; }
/* she shakes for a second where she stands (drawPlace: kaitShake) */
const SHAKE_MS=1100, opTremble=[{run:()=>{ OP.shake=SHAKE_MS; }},{wait:SHAKE_MS+150}], kaitShake=()=>OP.shake>0?Math.sin(G.t/13)*1.7*Math.min(1,OP.shake/250,(SHAKE_MS-OP.shake)/200+0.25):0;
/* the wind gets up and dies down again (the fog goes faster with it: gustK, 22-weather.js). Her hair blowing in it is still to be drawn */
const GUST_MS=3000, opGustTo=flip=>({run:()=>{ OP.gust=GUST_MS; kaitAct('wind',flip,GUST_MS); windSound(GUST_MS/1000+0.8); }}), opGust=opGustTo(false), gustK=()=>OP.gust>0?Math.sin(Math.PI*OP.gust/GUST_MS):0;
function windSound(L){ if(!AC) return; const t=AC.currentTime, n=AC.createBufferSource(), f=AC.createBiquadFilter(), g=AC.createGain(), hp=AC.createBiquadFilter(); n.buffer=wxNoise(); n.loop=true;
  f.type='bandpass'; f.Q.value=0.9; f.frequency.setValueAtTime(260,t); f.frequency.linearRampToValueAtTime(620,t+L*0.4); f.frequency.linearRampToValueAtTime(430,t+L*0.55); f.frequency.linearRampToValueAtTime(700,t+L*0.68); f.frequency.linearRampToValueAtTime(240,t+L);
  hp.type='highpass'; hp.frequency.value=160; g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(0.75,t+L*0.35); g.gain.linearRampToValueAtTime(0.45,t+L*0.55); g.gain.linearRampToValueAtTime(0.8,t+L*0.68); g.gain.linearRampToValueAtTime(0.0001,t+L);
  n.connect(f); f.connect(hp); hp.connect(g); g.connect(catOut('weather')); n.start(t); n.stop(t+L+0.1); }

/* ---------- the scenes ---------- */
const opThunder={run:()=>{ WX.flash=1; WX.double=true; setTimeout(()=>thunder(true),450); }};
/* off the mail boat: up the dock, after the cat, and round to the garden without a look at the church (the user, Dec 27). OP.cat {x,y,dir,moving,run,walkD}:
   Tituba's own map sheet (95-without-kaitlyn.js), drawn by opCatEnts below. Paths are clear of the walls in every season */
const CAT_SP=2.9, KAIT_SP=1.7;
const opCat=(x,y,dir)=>({run:()=>{ OP.cat={x,y,dir,moving:false,walkD:0}; }}), opCatRun=(path,o)=>({run:()=>{ if(OP.cat) OP.cat.run=true; opGo('cat',path,{sp:CAT_SP,...o}).run(); }}), opMeow={run:()=>sfxAt('tituba_meow')};
function opCatEnts(cam){ const a=OP.cat; if(!a||!openingOn()||!imgOk(tituMapImg())) return []; const K=placeKait(a.y)/WORLD_ZOOM, A={dir:a.dir,moving:a.moving,run:a.run,d:a.walkD}, at=(c,f)=>{ c.save(); c.translate(a.x-cam.x,a.y-cam.y); c.scale(K,K); f(); c.restore(); };
  return [{y:a.y-0.5,o:'opcat',sh:c=>at(c,()=>wkShade(c,'tituba',A,0,0,false)),f:()=>at(b,()=>{ if(!hlDrawing) wkShade(b,'tituba',A,0,0,false); wkTituba(b,A,0,0); })}]; }
friendPlaceEnts=(was=>cam=>was(cam).concat(opCatEnts(cam)))(friendPlaceEnts);
/* how close the view is up the dock and across the square, whatever the player's own map zoom (the user's own was 2.8 when they asked for it); from the
   village on the map zoom is the usual 100%, theirs to change (the user, Dec 27) */
const OP_NEAR=sq=>WIDE?2.8:sq?2.55:1.6, opZoomAt=z=>{ OP.z=OP.zTo=z/(zoomCur||1); };
function opPark(){
  const faces=['big-smile','amazed','grin','warm-smile'].map(f=>'kaitlyn-'+f), ready={until:()=>opReady.until()&&(imgOk(tituMapImg())&&faces.every(f=>!!portraitImg(f))||story.t>12000)};
  playStory([{fade:'out',ms:1},{run:()=>{ opStage('park'); opClear(); OP.catGone=false; G.story.parkCat=1; OP.mus=OP.musTo=1; opAt('bayside','square'); place(172,342,2); opZoomAt(OP_NEAR()); exitArmed=false; G.msgT=0; }},opCat(652,352,2),ready,{wait:400},
      opGo('K',[[300,344],[548,344]],{sp:KAIT_SP,dir:2}),{fade:'in',ms:1600},opNear('K',150)].concat(OPW.park,[opLook(604,340),opDone('K'),{wait:250},{run:()=>{ OP.cat.dir=6; sfxAt('tituba_meow'); }},{wait:900}],OPW.cat,
    [opGo('K',[[596,349]],{sp:1.1,dir:2}),{wait:450},opLookBack,opCatRun([[676,392],[676,440],[676,512],[790,566],[940,588]],{dir:7}),{wait:900}],OPW.chase,
    [opGo('K',[[656,384],[674,440],[676,512],[786,560],[870,578]],{sp:KAIT_SP+0.2}),opNear('K',70),opMeow,opCatRun([[1010,604],[1090,618],[1180,622],[1226,652],[1270,684]],{leave:true}),
      opGo('K',[[870,578],[1010,606],[1090,618],[1180,622],[1226,650],[1262,680]],{sp:KAIT_SP+0.2}),opNear('K',90),{fade:'out',ms:900},
    /* the church square's far corner, by the grass */
    {run:()=>{ OP.mv=[]; opAt('square','bayside'); place(-14,704,1); opZoomAt(OP_NEAR(true));      /* (closer on a tall screen, or the church's steps show, with nobody at them) */ exitArmed=false; }},opCat(78,668,2),opReady,{wait:200},
      opCatRun([[150,646],[290,612],[430,602],[540,606],[584,640],[668,690]],{leave:true}),opGo('K',[[28,690],[130,652],[282,614],[430,604],[538,608],[578,638],[650,676]],{sp:KAIT_SP+0.1}),{fade:'in',ms:900},opNear('K',95),{fade:'out',ms:1000},
    /* the village, with nobody about: up the street by the Toad and gone */
    {run:()=>{ OP.mv=[]; opAt('town','square'); place(40,340,2); setZoom(1); zoomCur=1; OP.z=OP.zTo=1; exitArmed=false; }},opCat(206,332,6),opReady,{wait:200},
      opGo('K',[[120,338],[262,336]],{sp:KAIT_SP,dir:1}),{fade:'in',ms:1000},opLook(296,290),opCatRun([[262,326],[326,286],[348,214],[352,150],[334,92],[306,61]],{leave:true}),opDone('K','cat'),{run:()=>{ OP.catGone=true; }},{wait:350},opMeow,{wait:700}],OPW.catGone,
    [opLookBack,opFace(4),{wait:900}],OPW.quiet,[opGo('K',[[238,420],[320,492],[576,618],[640,674]],{sp:KAIT_SP-0.3}),opNear('K',80),{fade:'out',ms:1300},{run:()=>{ opClear(); OP.z=OP.zTo=1; opStage('garden'); autoSave(); opGarden(); }}]));
}
function opGarden(){
  const dark=!!story&&G.scene==='story'&&story.fade>0.5;          /* (on from the village's fade to black: it has to come back up here. It didn't, Dec 27) */
  OP.met=false; opAt('garden','town'); const P=G.player, y=P.y; P.x=Math.max(24,P.x-4);
  playStory([...(dark?[opReady]:[]),opGo('K',[[90,y],[190,296],[232,262]],{dir:2}),...(dark?[{fade:'in',ms:1400}]:[]),{wait:900},opDone('K')].concat(OPW.arrive,
    [opLook(250,470),{wait:1900}],OPW.looks.slice(0,1),[opLook(430,235),opFace(1),{wait:1500}],OPW.ring,[opLookBack,opFace(4),{wait:900}],OPW.looks.slice(1),
    [opThunder,{wait:2400}],OPW.frogs,
    [{run:()=>{ OP.cam=null; opStage('door'); }}]));
}
/* Dizzy comes out to meet her, and goes down the steps on her own nose; then she's told to wait there. She lies as she fell from then on, while
   she's petted, while Kaitlyn's inside and as she runs off (the user, Dec 24) */
const opBiscuit={run:()=>{ sfxAt('dizzy_biscuit'); setTimeout(()=>sfxAt('dizzy_biscuit'),620); setTimeout(()=>sfxAt('dizzy_biscuit'),1240); }};
const opDog=o=>({run:()=>dizzySet(o)}), opWoof=k=>({run:()=>dizzyVoice(k||'woof')}), opDogStill={until:()=>!DIZ.path&&DIZ.pose!=='fall'&&DIZ.pose!=='up'};
const OP_BY=[569,329];
/* (the view goes to her on the steps as she goes down them: the user, Dec 20) */
const opFallCam={run:()=>{ const [a,c]=DIZ_STEPS.top, [d,e]=DIZ_STEPS.foot; OP.cam={x:G.player.x,y:G.player.y,tx:(a+d)/2,ty:(c+e)/2-14}; }};                           /* (where she kneels by her, at the foot of the steps) */
function opDizzy(){
  OP.met=true; const P=G.player, far=Math.hypot(P.x-OP_BY[0],P.y-OP_BY[1]), [x0,y0]=DIZ_STEPS.door;
  playStory([{run:()=>sfxAt('door_open')},{wait:700},opDog({x:x0,y:y0,face:false,pose:'stand',wet:false}),opGo('K',far>24&&P.y<OP_BY[1]-18?[OP_BY]:[[P.x,P.y]],{dir:1}),{wait:700},opWoof(),{wait:500}].concat(OPW.dizzy,
    [opWoof(),{run:()=>dizzyGo([DIZ_STEPS.top],0.012)},opFallCam,opClose(1.9),{until:()=>!DIZ.path},{wait:250},{run:dizzyFall},{wait:420}],OPW.fell,
    [opDogStill,opLookBack,opToDizzy(),opClose(1.6),opDone('K'),opKneel,opWoof('whine'),{wait:1700}],OPW.wait,opRise,[opClose(1),{wait:500}]));
}
function opLetter(){
  playStory([{run:()=>sfxAt('door_open')},{fade:'out',ms:900},
    {run:()=>{ G.area='garden'; enterHouse(); houseImg(); OP.envelope=true; OP.seed=0; setTimeout(()=>sfxAt('door_close'),250); }},opReady,{fade:'in',ms:1200},
    opGo('K',[[256,470],[300,424],[322,404]],{dir:2}),opDone('K'),{wait:500}].concat(OPW.envelope,
    [{run:()=>{ OP.envelope=false; sfxAt('talk_advance'); }}],letterPages(OPW.letter1),OPW.clinic,
    [opGo('K',[[300,430],[256,484]],{run:true}),{wait:350},{run:()=>sfxAt('door_open')},{fade:'out',ms:600},{run:()=>{ opStage('run'); opRunOut(); }}]));
}
/* out of the door and off west, past Dizzy; then (hers to move) the village, and the rain coming on */
function opRunOut(){
  opClear(); FOLK_PEOPLE.forEach(F=>folkSheet(F.art));            /* (everyone's, ready for the square) */
  G.area='garden'; leaveHouse(); exitArmed=false; enemySheet('woo'); const [fx,fy]=DIZ_STEPS.foot;
  playStory([{fade:'out',ms:1},opDog({x:fx,y:fy,face:false,pose:'lie',wet:false}),opReady,{run:()=>sfxAt('door_close')},{fade:'in',ms:700},
    opGo('K',[DIZ_STEPS.top,[619,308],[616,326],[596,338],[520,346],[300,348],[30,342]],{run:true})      /* (down the steps' near side and round her; she's only lying there by now, quiet: crying as Kaitlyn ran by was too mean, the user, Dec 28) */,opNear('K',110),{fade:'out',ms:800},
    {run:()=>{ dizzyGone(); OP.mv=[]; opAt('town','garden'); exitArmed=false; }},opReady,{fade:'in',ms:800},{wait:500},opThunder,{wait:1500},{run:()=>{ OP.rain=true; OP.wet=0; }}]); story.fade=1;
}
function opSquare(){
  playStory([{fade:'out',ms:700},{run:()=>{ opClear(); opAt('square','town'); OP.coffin=OP_COFFIN; coffinImg();
      opPut('Sister Colette',291,434,4); opPut('Chason',244,476,1); opPut("Cap'n",288,492,0); opPut('Ginger',366,448,7); opPut('Phil',326,506,0); opPut('Scooter',380,484,7);
      opPut('Lil',344,476,1); opPut('Gerald',398,462,7); opPut('Ruby',264,506,1); opPut('Bella',360,486,6,{face:false}); opPut('Doc',314,458,1); }},opReady,{fade:'in',ms:900},
    opGo('K',[[572,609],[510,545],[466,518]],{run:true,dir:6}),opDone('K'),{wait:700},opShock(1),{wait:500}].concat(OPW.no,
    [opGo('Lil',[[398,498],[436,512]],{dir:2}),opGo('Bella',[[388,506],[420,522]],{dir:2}),opDone('Lil')],OPW.lil,
    [opGo('Doc',[[358,498],[424,484]],{dir:3}),opDone('Doc')],OPW.doc,
    [{fade:'out',ms:1500},{run:()=>{ opStage('funeral'); opFuneral(true); }}]));
}
/* the coffin, at the foot of the church steps as she comes round the corner (Dec 21; people/props/coffin.png; at the graveyard the grave's painted, already
   filled in): x, y its near corner's foot, in the square's px, w how wide */
const OP_COFFIN={x:347,y:413,w:53}; let IMG_COFFIN=null; const coffinImg=()=>IMG_COFFIN||(IMG_COFFIN=fetchImg('assets/sprites/coffin.webp'));
function opEnts(cam){ const C=OP.coffin, im=C&&coffinImg(); if(!C||!imgOk(im)) return [];
  return [{y:C.y,f:()=>{ const h=C.w*im.naturalHeight/im.naturalWidth, x=C.x-cam.x, y=C.y-cam.y; b.save(); b.globalAlpha=0.32; b.fillStyle='#10141c'; b.beginPath(); b.ellipse(x+3,y-h*0.2,C.w*0.54,h*0.26,-0.62,0,TAU); b.fill(); b.globalAlpha=1;
    b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.filter='brightness(.88) saturate(.72)'; b.drawImage(im,x-C.w/2,y-h,C.w,h); b.restore(); }}]; }
/* where they stand at the grave, and the way out, down the path between the gateposts */
const OP_STAND={'Chason':[518,424,7],'Ginger':[506,464,7],"Cap'n":[536,386,7],'Phil':[446,508,0],'Doc':[336,446,1],'Lil':[372,478,1],'Scooter':[408,504,0],'Gerald':[480,490,7],'Ruby':[430,536,0]};
const OP_WAY=[[440,470],[462,520],[500,560],[540,620],[556,706]], OP_FRONT=[402,432];
function opFuneral(dark){
  const G0=OPW.goodbyes, steps=[{fade:'out',ms:1},{run:()=>{ OP.shock=OP.shockTo=1; opClear(); opAt('graveyard','square'); place(454,420,7); exitArmed=false;
      opPut('Sister Colette',342,388,3); for(const n in OP_STAND) opPut(n,...OP_STAND[n]); opPut('Bella',354,486,0,{face:true}); }},opReady,{wait:500},{fade:'in',ms:1800},{wait:700}].concat(OPW.service);
  G0.forEach(([n,L])=>{ const leave=[opGo(n,OP_WAY,{leave:true})]; if(n==='Lil') leave.push(opGo('Bella',[[376,486]].concat(OP_WAY.map(([x,y])=>[x-12,y+4])),{leave:true}));
    const asks=n==='Doc'?[{run:()=>{ OP.actors.Doc.dir=2; }},opFace(6),{wait:500},OPW.docAsks[0],...opTremble,...OPW.docAsks.slice(1),{wait:700},opFace(7)]:[];
    steps.push(opGo(n,[OP_FRONT],{dir:1}),opDone(n),{wait:250},...L,...asks,...leave,{wait:500}); });
  steps.push(opGo('Sister Colette',[[372,428],[424,438]],{dir:3}),opDone('Sister Colette'),{wait:300},...OPW.colette,opGo('Sister Colette',OP_WAY,{leave:true}),{wait:2600},
    {fade:'out',ms:2400},{wait:900},{run:()=>{ opStage('grave'); opGrave(); }});
  playStory(steps); if(dark) story.fade=1;
}
function opGrave(){
  loadSong('sunshine'); placeImg('garden'); const A=OPW.alone, last=A.length-1;
  playStory([{fade:'out',ms:1},{run:()=>{ OP.shock=OP.shockTo=0; opClear(); opAt('graveyard','square'); place(446,428,7); exitArmed=false; }},opReady,{wait:2600},{fade:'in',ms:3800},{wait:1200}].concat(A.slice(0,last),      /* (black a good while: the rain's had time to stop; and the first she really sees of the place) */
    [{wait:500},opGust,{wait:GUST_MS}],A.slice(last),letterPages(OPW.letter2),OPW.flute,
    [{run:()=>opAskSong(()=>playStory([{fade:'out',ms:900},{run:()=>playSunshine(acc=>{ G.story.opAcc=acc; opStage('after'); opAfter(acc); })},{until:()=>false}]))}]));      /* (black till the song has loaded) */
}
/* "Ready to play?": the song starts when she says so. Show me how: a short lesson (playLesson, 11-rhythm.js), then asked again */
function opAskSong(go){
  const again=()=>opAskSong(go), no=OPW.notReady.concat([{run:again}]);
  askFolk(null,{title:"Sunshine's Song",sub:"Ready to play?",answers:[{name:"I'm ready",say:{run:go}},{name:"Show me how to play",say:{run:()=>padOn()?gripOpen(()=>playLesson(again)):playLesson(again)}}      /* (with a controller, how to hold it first: the user, Dec 24) */,{name:"Not yet",say:no}],none:no}); }
/* her song for Grandma, over the graveyard's painting (bg: drawRhythm, 11-rhythm.js) */
function playSunshine(done){
  startRhythm(null,{practice:true,free:true,notes:0,name:"Sunshine's Song",mp:0,song:'sunshine',bg:()=>{ const im=placeImg('graveyard'); return im; },stop:()=>{ G.scene='world'; done(0); },      /* (Stop, partway: the story goes on) */
    cb:(acc,combo)=>{ G.scene='world'; recordSong('sunshine',acc,combo); done(acc); }});
}
const opNecklace=()=>[{run:()=>{ OP.seed=2; }},{wait:600}].concat(OPW.necklace,[{run:()=>{ OP.seed=0; G.gear.sunnecklace=1; }},{popup:"Got the Sunshine Necklace!",item:{gear:'sunnecklace'}}]);
function opAfter(acc){
  restartTrack('sunshine_hum');
  playStory([{fade:'out',ms:1},{run:()=>{ opClear(); opAt('graveyard','square'); place(446,428,7); exitArmed=false; }},opReady,{fade:'in',ms:1600},{wait:songWon(acc)?1500:700}].concat(songWon(acc)?[]:OPW.soSo.concat([{wait:1500}]),[
    {run:()=>{ OP.beamTo=1; sfxAt('op_beams'); }},{wait:BEAM_MS+600}],OPW.beams,
    songWon(acc)&&!G.gear.sunnecklace?opNecklace():[],
    [{run:()=>{ OP.seed=1; }},{wait:900}],OPW.seed,[{run:()=>{ OP.seed=0; G.goods.hwseed=1; OP.humAt=G.t+HUM_WAIT; }},{popup:"Got the Heartwood Seed!",item:{good:'hwseed'}}],OPW.promise,
    [{until:()=>!OP.humAt},{wait:1800},{fade:'out',ms:3000},{wait:900},{run:()=>{ opStage('walk'); opWalk(); }}]));
}
/* the walk home, by herself, at an old slow pace through the dark: the graveyard, the church square, the village, each fading into the next */
const OP_STROLL=0.6, opStroll=(area,from,path,more)=>[{run:()=>{ OP.mv=[]; opAt(area,from); if(path[0]) place(path[0][0],path[0][1],G.player.dir); exitArmed=false; }},opReady].concat(more||[],
  [opGo('K',path.slice(1),{sp:OP_STROLL}),{fade:'in',ms:1500},opNear('K',95),{fade:'out',ms:1500}]);
/* (the user, Dec 25) it's night, and she's by the wall at the back of the graveyard, looking out over the hills, the view close and the wind in her hair; then it
   eases back out and she sets off, past the grave and down the path. OP_VIEW: where she stands, the user's own spot, and how much closer the view is */
const OP_VIEW=[583,295,1.9];
function opWalk(){
  playStory([{fade:'out',ms:1},{run:()=>{ opClear(); OP.hum=true; OP.beamTo=OP.beam=0; opAt('graveyard','square'); place(OP_VIEW[0],OP_VIEW[1],1); exitArmed=false; G.msgT=0; const x=OP_VIEW[0]+16, y=OP_VIEW[1]-40; OP.cam={x,y,tx:x,ty:y}; }},opClose(OP_VIEW[2],true),opReady,{wait:500},
    opGustTo(true),{fade:'in',ms:1900},{wait:GUST_MS-1900+900},opGustTo(true),{wait:GUST_MS+700},opLookBack,opClose(1),{wait:900},
    opGo('K',[[588,304],[586,312],[579,322],[568,337],[546,345],[522,359],[496,392],[467,418],[455,444],[463,480],[506,520],[510,546],[510,618],[468,660]],{sp:OP_STROLL}),opNear('K',95),{fade:'out',ms:1500}].concat(
    opStroll('square','graveyard',[[335,175],[359,199],[387,225],[401,253],[396,281],[375,316],[368,352],[366,445],[492,527],[572,609],[645,674]]),
    opStroll('town','square',[[62,337],[320,478],[576,618],[630,668]]),
    [{run:()=>{ opStage('home'); opHome(); }}]));
}
/* Dizzy, where she was left; in to the fire; the seed; and bed as the song ends */
const HUM_END=145.5, HUM_LAST=13200;             /* (its last phrase: s from its start, and how long it is, ms) */
const opPutOut=()=>{ const [fx,fy]=DIZ_STEPS.foot; dizzySet({x:fx,y:fy,face:false,pose:'stand',wet:true}); };
function opHome(){
  const H=GARDEN.heartwood;
  playStory([{fade:'out',ms:1},{run:()=>{ OP.mv=[]; opClear(); OP.hum=true; OP.musTo=1; opAt('garden','town'); place(30,342,2); opPutOut(); }},opReady,
    opGo('K',[[300,348],[470,352]],{sp:OP_STROLL}),{fade:'in',ms:2200},opNear('K',60),opWoof('whine'),opDone('K'),{wait:600}].concat(OPW.soaked,
    [opClose(1.6),opToDizzy(),opDone('K'),opKneel,{wait:1700}],OPW.soaked2,[opWoof('whine'),{wait:1300}],OPW.sorry,
    [{fade:'out',ms:1500},opClose(1,true),{run:()=>{ sfxAt('door_open'); G.area='garden'; enterHouse(); place(334,340,6); OP.fire=true; dizzySet({x:250,y:404,face:true,pose:'stand',wet:true}); }},opReady,{wait:600},{run:()=>sfxAt('door_close')},{fade:'in',ms:1500},
      {run:()=>{ dizzyGo([[268,340],[DIZ_RUG.x,DIZ_RUG.y]],0.03); DIZ.then='lie'; }},{until:()=>!DIZ.path},{wait:900}],
    /* told over a painting (128-story-scenes.js); on her knees by her when it's gone */
    meetIn('st_fire',1300),OPW.rug,[{wait:3600}],meetOut(opToDizzy(),opDone('K'),{run:()=>kaitAct('kneel',DIZ.face)}),[{wait:700}],OPW.biscuit,[opBiscuit,{wait:2300}],OPW.biscuit2,[{wait:500}],opRise,OPW.back,letterBack(OPW.letter2,OPW.letter3),OPW.nowYouTell,
    [{fade:'out',ms:1100},{run:()=>{ sfxAt('door_open'); dizzyGone(); G.area='garden'; leaveHouse(); place(H.x+70,H.y+70,7); }},opReady,{fade:'in',ms:1300},opGo('K',[[H.x+4,H.y+44],[H.x,H.y+PLANT_AT-9]],{sp:OP_STROLL,dir:0}),opDone('K'),{wait:500}],OPW.plant,
    plantGrow(),OPW.planted,[{wait:1500},{fade:'out',ms:1500},
      {run:()=>{ sfxAt('door_open'); G.area='garden'; enterHouse(); place(244,356,0); OP.fire=true; dizzySet({...{x:DIZ_RUG.x,y:DIZ_RUG.y},face:true,pose:'lie',wet:false}); }},opReady,{fade:'in',ms:1500},
      opGo('K',[[HOUSE.wake.x,HOUSE.wake.y]],{sp:OP_STROLL,dir:6}),opDone('K'),{wait:600}],OPW.night,
    opLastPhrase(),[{run:opToBed}]));
}
/* the song's last phrase, and the light going with it (from wherever the song had got to: she reads at her own pace) */
function opLastPhrase(){
  const t=()=>{ const a=TRACKS.sunshine_hum; return a&&!a.paused&&curTrack==='sunshine_hum'?a.currentTime:null; }; let end=0;
  return [{run:()=>{ const q=t(); OP.musMs=800; if(q!==null&&q>=HUM_END-2){ end=(HUM_END-q)*1000; return; } OP.musTo=0; }},{wait:850},
    {run:()=>{ const a=TRACKS.sunshine_hum; if(OP.musTo===0){ if(a) try{ a.currentTime=HUM_END; }catch(e){} OP.musMs=250; OP.musTo=1; } end=performance.now()+HUM_LAST+end; }},
    {wait:1200},{fade:'out',ms:8200},{until:()=>performance.now()>end||t()===null},{run:()=>{ OP.hum=false; OP.musTo=1; }},{wait:700}];
}
/* a night's sleep, the game's own (wakeUp, 14-daytime.js); she wakes to opMorning (sleepNext) */
function opToBed(){ G.hw.planted=true; sleep={phase:'out',t:1e6,early:false,nap:0}; G.scene='sleep'; G.msgT=0; }
/* Spring 2: no music, birds through the walls; then the garden, green again */
function opMorning(){
  opStage('morning'); placeImg('garden'); restartTrack('spring_garden'); OP.mv=[]; OP.hum=false;
  const [fx,fy]=DIZ_STEPS.foot, H=GARDEN.heartwood;
  playStory([{run:()=>{ G.area='garden'; G.indoors=true; houseImg(); place(HOUSE.wake.x,HOUSE.wake.y,4); dizzySet({x:DIZ_RUG.x,y:DIZ_RUG.y,face:true,pose:'lie',wet:false}); }},{wait:2400},opFace(2)].concat(OPW.morning,
    [{run:()=>dizzyPose('up')},opDogStill,opWoof(),{wait:500},opWoof(),{wait:400}],OPW.up,
    [{run:()=>dizzyGo([[272,400],[262,478]],0.045)},{wait:500},opGo('K',[[244,340],[244,430],[238,470]],{dir:2}),opDone('K'),{until:()=>!DIZ.path},opWoof(),{wait:700}],OPW.stairs,
    [{fade:'out',ms:1300},{run:()=>{ sfxAt('door_open'); leaveHouse(); G.area='garden'; place(552,346,6); dizzySet({x:fx+8,y:fy+10,face:false,pose:'stand',wet:false}); }},opReady,{run:()=>sfxAt('door_close')},{wait:900},
      {run:()=>{ OP.mus=0; OP.musMs=5200; OP.musTo=1; OP.hum=true; }},{fade:'in',ms:4200},{wait:900}],OPW.revived,
    [opLook(H.x+10,H.y+40),opFace(7),{wait:2200}],OPW.glow,[opLookBack,opFace(6),{wait:1300},
      {run:()=>{ OP.frog={x:430,y:392,k:1,t:0,hops:[[430,392],[462,380],[492,368],[520,358]]}; sfxAt('frogs_hop'); }},{wait:2000},{run:()=>{ sfxAt('frog_heal'); G.croak={t:0,x:520,y:358}; if(OP.frog) OP.frog.happy=true; }},{wait:1500}],OPW.frog,
    [opWoof(),{run:()=>{ const P=G.player; P.dir=dirFromVec(DIZ.x-P.x,DIZ.y-P.y-9); P.moving=false; dizzyTo(P.x,P.y+9); }},{wait:500}],DIZW.join,      /* (turned to Dizzy for it, not the frog: the user, Dec 20) */[{run:()=>joinDizzy()},{popup:DIZW.joined,who:'dizzy'},{wait:400}],OPW.tomatoes,
    [{run:()=>{ const f=OP.frog; if(f&&FROGS[0]) Object.assign(FROGS[0],{hx:FROGS[0].hx||FROGS[0].x,hy:FROGS[0].hy||FROGS[0].y,x:f.x,y:f.y,st:'hop',fx:f.x,fy:f.y,tx:FROGS[0].hx||FROGS[0].x,ty:FROGS[0].hy||FROGS[0].y,t:0}); openingEnd(); }}]));
}
/* and from here it's the game as it always was: the second day, the seed in the ground, and Dizzy in the party
   (50-dizzy.js) */
function openingEnd(){ opClear(); G.story.mourned=1; OP.musTo=1; G.story.op=null; G.story.opened=true; G.story.opDay=G.day; G.story.dizzy=G.day; if(!G.allies.dizzy) joinDizzy();
  G.frogT=0; exitArmed=false; say("Plant several beds — songs carry across the garden."); }

/* ---------- the grave, after ---------- */
let nearGrave=(f=1)=>G.area==='graveyard'&&!openingOn()&&Math.hypot(G.player.x-GRAVE.x-14,G.player.y+9-GRAVE.y-34)<44*f;
function graveInteract(){
  if(!nearGrave()) return false;
  const L=GRAVE_LINES.filter(e=>!e.if||e.if()), e=L[(G.day*7+(G.graveN=(G.graveN||0)+1))%L.length];
  playStory([{say:'kaitlyn',face:'kaitlyn-'+(e.face||'warm-smile'),text:e.t},{run:()=>askFolk(null,{title:"Sunshine's Song",sub:"Play it for her?",
    answers:[{name:"Play it",say:{run:()=>playSunshine(acc=>{ const L2=[K('warm-smile',"...I hope you heard that.")]; const won=songWon(acc), gust=!won&&neckGust(); playStory((won||gust)&&!G.gear.sunnecklace&&!neckGone()?L2.concat(gust?neckWind():[],opNecklace()):L2);      /* (131-stolen-necklace.js) */ })}},{name:"Not today",say:{run:()=>{}}}],none:{run:()=>{}}})}]);
  return true;
}
