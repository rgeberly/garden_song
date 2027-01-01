/* ================================================================
   WHERE EVERYONE LIVES (Dec 31, 2026; the user's yes to drafts/doors-and-kick-draft.md, part 1)
   Rooms behind doors that were only painted: Ginger's cottage, Lil and Bella's and the President's (his with an upstairs: KST) in the village, Doc's, Scooter's
   and the old newspaper's in the Back Lane, and Ruby's loft, up the stairs behind the side door of her shop. Since that afternoon Chason, Cap'n and Phil have
   rooms up the stairs in Big Bro's, the Chumgrinder and the Tipsy Toad (shop: its keeper has to know her, UP_ASK; open while it is), and the shack in
   Cypress Slough can be gone into while nobody's on its steps (its name says nothing of whose it is: the user, no spoilers). Painted in Gemini to match Gerald's (138-geralds-house.js),
   traced in tools/homes_map.py; their windows after dark tools/build_home_nights.py. HOMES: a line a house.
   - A door opens while whoever lives there is in and up, or from HOME_DAY's first hour to its last once they're at `hearts` hearts (Doc: three, always).
     Else it's a knock and a line. The President's is his own business (63-sapling.js) until he's been beaten; then he receives, 8 to 6. The newspaper's
     door isn't locked, only stuck: a kick opens it (141-map-kick.js), for good (dungS('homes').paper).
   - Where they are when: their days in 33-folk.js (HOME_AT and the ways beside it), their spots LIFE_SPOTS in 80-village-life.js. Sister Colette lives at
     the church, and nobody asks.
   - What she thinks, looking at things, and what they say at home: HOMEW, all mine, the user's to edit. Outlines: js/data/highlights.js.
   A home's size: how big people are drawn there against Gerald's (tools/map_check.py has the same); at: where she comes in; up: only by the stairs in it.
   To try it: ?alltest&home=<key>, or homeTest('<key>'[,hour]) in the console.
   ================================================================ */
/* (size: how big people are there against a plain room's 1; set Dec 31 (the user: she looked too small) by the beds, chairs, desks and doors, against how she stands by those in her own house: overnight/sz) */
const HOMES={
  gingerhome:{name:"Ginger's House",out:'town',door:[645,588],stand:[634,602],size:1.2,who:['Ginger'],hearts:2,lamps:[[237,118,96],[375,117,96]]},
  dochome:   {name:"Doc's House",out:'backlane',door:[1206,448],stand:[1194,470],size:1.16,who:['Doc'],hearts:3,lamps:[[491,330,120]]},
  kenhome:   {name:"The President's House",out:'town',door:[78,545],stand:[90,558],size:1.15,who:[],hearts:0,lamps:[]},
  kenup:     {name:"The President's Upstairs",out:'kenhome',up:true,door:[466,300],stand:[466,338],at:[336,233],size:1.1,who:[],hearts:0,lamps:[[280,180,100]]},
  lilhome:   {name:"Lil's House",out:'town',door:[321,89],stand:[314,98],at:[296,394],size:1.1,who:['Lil'],hearts:2,lamps:[[237,360,116],[517,265,60]]},
  philhome:  {name:"Scooter's House",out:'backlane',door:[711,197],stand:[710,210],size:1.2,who:['Scooter'],hearts:2,lamps:[]},
  oldpaper:  {name:"The Old Newspaper",out:'backlane',door:[833,268],stand:[834,300],size:1.16,who:[],hearts:0,lamps:[],dim:0.3},
  rubyroom:  {name:"Ruby's Room",out:'beach',door:[624,243],stand:[621,254],at:[300,455],size:1,who:['Ruby'],hearts:2,lamps:[[150,142,46],[178,140,46],[204,130,46],[227,117,46],[260,105,46],[290,113,46],[331,111,46],[354,104,46],[383,116,46],[404,129,46],[429,139,46],[457,139,46],[93,318,52]]},
  chasonup:  {name:"Chason's Room",out:'cafe',up:true,shop:true,door:[160,160],stand:[186,300],at:[188,356],size:1.1,who:[],hearts:0,lamps:[[420,394,90]]},
  capnup:    {name:"Cap'n's Loft",out:'fishshop',up:true,shop:true,door:[476,230],stand:[462,406],at:[340,275],size:1.1,who:[],hearts:0,lamps:[[331,219,100]]},
  philup:    {name:"Phil's Room",out:'bar',up:true,shop:true,door:[160,180],stand:[190,300],at:[182,362],size:1.1,who:[],hearts:0,lamps:[[342,182,110]]},
  shack:     {name:"The Slough Shack",out:'swamp',door:[786,288],stand:[786,304],at:[346,425],size:1.1,who:[],hearts:0,lamps:[[372,122,130]]}};
const HOME_DAY=[8*60,22*60], HOME_KEYS=Object.keys(HOMES), HOME_DOORS=HOME_KEYS.filter(k=>!HOMES[k].up);
const HOMEW={
  /* what she says to herself the first time she lets herself in */
  first:{gingerhome:"(It smells like lavender in here.)",dochome:"(...Did he just move in?)",kenhome:"(Wipe your feet. Wipe them AGAIN.)",lilhome:"(It's so NICE in here. ...I should've wiped my feet.)",philhome:"(Oh, no. A BOY lives here.)",oldpaper:"(A newspaper! We had a newspaper?)",rubyroom:"(It's like the inside of a jewelry box.)",
    chasonup:"(It smells like garlic and socks. ...Mostly garlic.)",capnup:"(It's a boat! He put a boat upstairs!)",philup:"(It's so quiet up here. You can just hear the bar.)",shack:"(It wasn't locked. I don't think it CAN lock.)"},
  face:{gingerhome:'warm-smile',dochome:'questioning',kenhome:'side-eye',lilhome:'amazed',philhome:'grin',oldpaper:'amazed',rubyroom:'amazed',chasonup:'grin',capnup:'amazed',philup:'warm-smile',shack:'side-eye'},
  /* the stairs in the shops: not yet, and the first time they let her up */
  up:{Chason:{no:"That's my place up there, sis! Give me a minute to get to know you. And to find my socks.",yes:["You wanna see my place? Go on up, sis! Mind the bag. It hits back."]},
    "Cap'n":{no:"That's the captain's quarters. Crew only.",yes:["...Aye, you're crew. Go on up.","Mind the third step. And the pizza."]},
    Phil:{no:"Nothing up there but me, kid. And I'm down here.",yes:["Sure, go on up. If it hasn't got a label, don't drink it.","If it HAS got a label, don't drink it."]}},
  /* nobody comes to the door: asleep, out, or not yet */
  asleep:"No answer. The windows are dark.",
  out:{gingerhome:"No answer. There's a chickadee on the window box. It isn't talking either.",dochome:"No answer. The bell's still got its price tag on.",lilhome:"No answer. The mat says \"WIPE 'EM.\"",philhome:"No answer. The washing's still out.",rubyroom:"No answer. A card says \"Out being fabulous.\"",shack:"No answer. Something in there fell over, though."},
  ken:{open:["\"The President is RECEIVING MEMBERS. Please take a number.\"","(There's only one number. It's 1.)"],shut:"\"The President receives members between 8 AM and 6 PM.\"",garden:"No answer. He's out measuring something."},
  /* the first time she goes up, with him at his desk */
  kenUp:[{h:"Members MAY view the second floor. Members may NOT touch the spyglass."},{k:"(What spyglass?)"},{h:"...There is no spyglass."}],
  stuck:["(It isn't locked. It's just stuck.)","(It needs a good shove. ...Or a good something.)"], unstuck:"The door flew open!",
  /* time to go: whoever it is has to leave, or it's late */
  leave:{Ginger:"Oh! I've got to go and open up. Mind the finches on your way out.",Lil:"I gotta get to the stall before somebody buys something for what it's worth.",Scooter:"Well, them tips ain't gonna earn themselves.",Ruby:"The shop calls, darling. Out, out!",Doc:"I have to go in. They'll have made coffee. It'll be terrible."},
  late:"(It's late. I should go.)", kenLate:"Office hours are OVER.",
  /* ---------- Ginger's ---------- */
  feeders:[["(Four kinds of seed. Every feeder has a label.)","(This one says, \"NOT for the crow. He knows.\")"]],
  piano:[["(\"Lesson book two.\" She's penciled a little bird on every page that's hard.)"],["(The keys are warm. She was just playing.)"]],
  notebooks:[["(Field notebooks. Every bird she's ever seen, and the date, and the time.)","(The last page just says \"6:52. Him again. Whistling.\")","(...That's not a bird.)"]],
  violin:[["(It's older than anybody I know. There's a feather tucked in the lid.)"]],
  gerplants:[["(These are Gerald's. I'd know those pots anywhere.)","(She thinks he does everybody's.)"]],
  /* ---------- Doc's ---------- */
  boxes:[["(\"KITCHEN.\" \"BOOKS.\" \"MISC.\" \"MISC 2.\")","(There's dust on the tape. He's lived here eleven years.)"]],
  docbed:[["(It's made. It's really, really made.)","(I don't think anyone's ever slept in it.)"]],
  films:[["(He brings them home.)","(One chair's pulled out. The other one still has its tag on.)"]],
  /* ---------- the President's ---------- */
  tools:[["(Rulers, by length. Shears, by length.)","(There's an empty hook at the end. The label says \"LONG RULER (OUT).\")"]],
  minutes:[["(The minutes of the last meeting. He framed them.)","(\"Present: 1. Votes: 1. Motion carried.\")"],["(Every one of them says the same thing.)","(\"Present: 1.\" For years.)"]],
  minutes2:[["(There's a new one.)","(\"Present: 2.\")","(He's underlined the 2.)"]],
  rug:[["(One of the floorboards under here is loose.)"]], rugKen:["We do NOT discuss the rug."],
  spyglass:[["(The eyepiece is still warm.)","(It's pointed at my garden.)","(...It's pointed at my FROGS.)"]],
  wardrobe:[["(Nine of the same shirt.)","(There's a tenth one with a tie pinned to it. That one's for best.)"]],
  kenbed:[["(The corners are perfect. There's pencil on the sheets where he measured.)"]],
  villagemap:[["(It's Sweetbay, from above. There's a pin in every house.)","(Mine's got two.)"]],
  notebook:[["(\"6:02. Subject leaves house. Grass: 3 1/8 inches.\")","(\"6:40. Subject waters grass. Grass appears HAPPY. Suspicious.\")"],["(\"6:55. Subject waved. Did not wave back.\")","(It's crossed out, and there's something under it.)","(\"Should have.\")"]],
  cabinets:[["(One drawer for everybody in town. Mine's the thickest.)","(There's one that just says \"BUNTING.\")"]],
  desk:[["(A gavel. For one person.)"]],
  /* ---------- Lil's ---------- */
  coffee:[["(Six kinds of beans, in order of how mean they are.)","(The last jar's just got a skull on it.)"]],
  china:[["(One of the teacups has been broken and glued back together. You can hardly tell.)","(That's the one she keeps in front.)"]],
  plants:[["(They're all doing better than anything I've ever planted.)","(She's got a watering chart. They've got NAMES.)"]],
  trinkets:[["(Everything on here used to be broken.)","(These are the ones she couldn't sell. ...I mean, she COULD have.)"]],
  armchair:[["(One good chair, one good lamp.)","(There's dog hair on exactly half of it.)"]],
  dogbed:[["(It's nicer than my bed.)","(It's got her initials on it.)"]],
  /* ---------- Scooter's ---------- */
  trunk:[["(A sticker from everywhere he's ever been.)","(Sweetbay's is on the front. It's the only one he's put on straight.)"]],
  chair:[["(One good chair. There's an old schedule taped to it.)","(\"P: odd days. S: even days.\" Somebody's crossed out every P and drawn a smiley face.)"]],
  chess:[["(Cards and coins. The boys must've had a poker night.)","(There's an ace under the table. ...There's another one next to it.)"]],
  fridge:[["(Two beers, and a jar of pickles.)","(The pickles are older than I am.)"],["(I'm not opening the jar.)"]],
  dobro:[["(It's the only thing here that gets dusted.)"]],
  washing:[["(Sock. Sock. Sock. ...There are only three.)"]],
  /* ---------- the old newspaper's ---------- */
  press:[["(There's still a page set in it, backwards.)","(\"WE ARE SORRY TO\"...)","(That's as far as they got.)"]],
  pages:[["(\"TARPON EATS PRIZE HAT.\" \"MAYOR DENIES GOOSE.\")","(...I like this town.)"],["(\"FLORIDA MAN RIDES MANATEE TO WORK. STILL LATE.\")","(They had one of these guys back THEN?)"],["(\"LANE TO BE PAVED BY SPRING.\")","(It wasn't.)"],
    ["(\"FLORIDA MAN TRADES HORSE FOR SLOWER HORSE.\")","(He's smiling in the picture. So's the horse. The slow one.)"],["(\"FLORIDA MAN ELECTED MAYOR OF WRONG TOWN.\")","(There's more on page two. \"SERVES FULL TERM.\")"],["(This one's just drawings. A girl with a bow, and a boy.)","(\"VILLAGE SEARCHES THIRD NIGHT.\")"],["(\"WELL TO BE COVERED.\")","(It's the last one on the wall. There isn't another one after it.)"]],
  type:[["(Every letter there is, a hundred times over.)","(All the capitals are here but two.)"]],
  stacks:[["(They never sent these out. They're still tied up with string.)"]],
  typewriter:[["(There's a page in it.)","(\"People have started leaving the lane. I don't think I will.\")"]],
  /* ---------- Chason's, over Big Bro's ---------- */
  chasbag:[["(He's written on it, in marker. It says \"SORRY.\")"]],
  bench:[["(I can't lift the bar.)","(I can't lift the thing that goes on the END of the bar.)"]],
  chasbooks:[["(Cookbook. Cookbook. \"Know Your Knees.\" Cookbook.)","(One's turned around backwards. ...\"SO YOU'RE SHY.\")"]],
  chaschair:[["(One chair, one lamp. He's got it turned so you can see the church.)"]],
  /* ---------- Cap'n's, over the Chumgrinder ---------- */
  hammock:[["(It still sways. He must've just got up.)","(...That was hours ago.)"],["(The jaw on the wall's got a tag. It says \"LITTLE ONE.\")"]],
  capchest:[["(It's locked, and there's a sign on it.)","(\"NOT TREASURE. QUIT ASKIN'.\")"]],
  boatmodel:[["(He's building a tiny boat. There's a tiny plaque.)","(\"THE ONE HE OWES ME.\")"]],
  pizza:[["(Every one of these has one slice left in it.)","(The top box says \"BREAKFAST.\")"]],
  flops:[["(He's got GOOD flip-flops.)","(They've got their own shelf.)"]],
  /* ---------- Phil's, over the Tipsy Toad ---------- */
  bottles:[["(None of them has a label. There's a notebook.)","(\"No. 41: tastes like a Tuesday.\")"]],
  specs:[["(Reading glasses.)","(I didn't see these.)"]],
  philchess:[["(He's in the middle of a game. There's only the one chair.)","(He's left himself a note. \"WATCH HIS BISHOP.\")"]],
  phildogbed:[["(Phil doesn't have a dog, does he?)","(That looks about the right size for Bella...)"]],
  philbowl:[["(A water bowl, all washed out.)","(It's the one he keeps for Dizzy.)"]],
  records:[["(They're in order, from sad to happy.)","(The happy end's just the one record.)"]],
  /* ---------- the shack in the slough ---------- */
  clippings:[["(They're all about one guy.)"]],          /* (up close, each one can be read: wall, 148-clippings.js) */
  cans:[["(There's a number on the wall, and he keeps crossing it out.)","(It's up to 4,112.)"]],
  carseat:[["(It's the back seat of a car.)","(I looked outside. There isn't a car.)"]],
  mower:[["(He's making it go faster.)","(There isn't any grass out here.)"]],
  shackbed:[["(The pillow says it belongs to a hotel. So does the towel.)","(Two different hotels.)"]],
  yellowsign:[["(It's a road sign, but there's nothing on it.)","(It just means \"look out,\" I guess.)"]],
  flamingo:[["(There's a name tag on her.)","(\"DEBORAH.\")"]],
  mowtrophy:[["(\"FIRST PLACE.\")","(Second place is just the word \"FOOT.\")"]],
  icechest:[["(It's full of ice.)","(...How is there ICE?)"]],
  /* ---------- Ruby's ---------- */
  sewing:[["(She's making something very small. With a collar.)","(...It's for a dog.)"]],
  charts:[["(Star charts. She's drawn in a few of her own.)","(\"The Lost Shoe.\" \"The Good Shirt.\")"]],
  shoes:[["(Dancing shoes. The oldest ones are worn all the way through.)","(They're in the middle, where you'd see them first.)"]],
  mannequin:[["(It isn't finished. There's a note pinned on it.)","(\"For somebody brave.\")"]],
  shelves:[["(Every color there is. She's got four different blacks.)"]],
  rubyscope:[["(It isn't pointed at anybody. It's pointed UP.)"]],
  /* ---------- at home ---------- */
  lines:{
    Ginger:[{t:["Oh! You came. Sit anywhere. Not there, that's the wren's.","He isn't here now. But he'll know."],now:true},{t:"Listen. ...No, it's gone. That was a towhee.",w:3},{t:["I play a little before work. Just for the window.","It's a kinder crowd than the recital."],w:3},{t:["Somebody's been doing my window boxes. I never catch them at it.","I leave a thermos out. It comes back washed."],w:3}],
    Doc:[{t:["You're up early. Or I'm up late.","It's one of those."],now:true},{t:["I'll unpack this weekend.","I've been saying it since the last President."],w:3},{t:["It's quiet here. I thought I'd like that.","I'd sooner be at work. Don't tell anyone, they'll make me go."],w:3}],
    Lil:[{t:["Shoes, hon. Both of 'em.","I did this floor myself. On my knees. In JULY."],now:true},{t:["I'm up to my elbows in junk all day. I don't gotta LIVE in it."],w:3},{t:["That bed? That's hers. I sleep in the other one.","She lets me."],w:3},{t:["You want a coffee? There's regular, and there's lavender.","...There's lavender."],w:3}],
    Scooter:[{t:"Well, look who it is! Take the chair. It's my day, I'm givin' it to you.",now:true},{t:["Phil used to bunk here, till they gave him the room over the bar. He left me the chair.","Now that's a friend."],w:3},{t:["Poker night was a big one. I went in with four dollars and came out with a hat."],w:3},{t:["Slept in a boxcar, a church and a canoe. This is the first place that had a hook for my hat."],w:3}],
    Ruby:[{t:["Darling! You've caught me without my face on.","This is a different face. It's still very good."],now:true},{t:["I sew best at sunrise. Nobody's awake to have an opinion."],w:3},{t:["Those shoes have been out every window in town, darling.","I was in them for some of it."],w:3}]},
  ken:[["Number ONE? ...Number one. You may approach the desk."],["Your complaint has been noted. You haven't made one yet. I've left a space."],["The next meeting is Thursday. There's a chair.","There's always been a chair."],["You'll find the grass is now REGULATION length.","I went out and measured. It was relaxing."]],
  ken2:["The other member moved to adjourn after nine hours. NINE. He brought a CANDELABRA.","...It was a very good meeting."]
};
/* ---------- the places ---------- */
for(const k of HOME_KEYS){ const H=HOMES[k];
  PLACES[k]={key:k,name:H.name,room:true,quiet:true,w:600,h:600,floor:'#a8845a',wallCol:'#e8e0d0',wall:210,home:true,exits:[],doors:[],paths:[],trees:[],people:[],arrive:(a=>({[H.out]:{x:a[0],y:a[1],dir:0,fixed:true},garden:{x:a[0],y:a[1],dir:0}}))(H.at||[296,455])};
  PLACES[H.out].arrive[k]={x:H.stand[0],y:H.stand[1]-9,dir:4,fixed:true}; PLACE_KAIT[k]=1.2; PLACE_DEPTH[k]=[0,0.88*(H.size||1),600,1.55*(H.size||1)]; STEP_SOUND[k]='hardwood_step'; if(typeof WM_IN!=='undefined'&&!H.up) WM_IN[k]=WM_IN[H.out]||H.out; }          /* (a room over a shop: the village) */
for(const k in HOMES) if(HOMES[k].up){ const o=HOMES[k].out, q=TOWN_SPOTS[{cafe:'cafe',fishshop:'fish',bar:'bar'}[o]]; PLACES.town.arrive[k]=q?{x:q[0],y:q[1]-9,dir:4,fixed:true}:PLACES.town.arrive[o]; }          /* (straight out to the street from upstairs: closing time, or by her map) */
/* ---------- who's in, and the doors ---------- */
const homesS=()=>dungS('homes'), homeWho=k=>HOMES[k].who.filter(n=>{ const s=folkSeg(FOLK_BY_NAME[n]); return s&&s.place===k; });
const kenIn=()=>hoaAt()==='done'&&G.clock>=8*60&&G.clock<18*60&&!(G.pests||[]).some(p=>p.species==='hoa');
function homeOpen(k){ const H=HOMES[k]; if(homesS().test===k) return true; if(k==='oldpaper') return !!homesS().paper; if(k==='kenhome'||k==='kenup') return kenIn(); if(k==='shack') return !florHere(); if(H.shop) return H.out==='bar'?barOpen():shopsOpen(); const day=G.clock>=HOME_DAY[0]&&G.clock<HOME_DAY[1], h=n=>heartsOf(n);
  if(k==='dochome'&&h('Doc')<H.hearts) return false; return homeWho(k).length>0||day&&H.who.some(n=>h(n)>=H.hearts); }
/* by one of them, outside (NEARS, 133-facing.js) */
let nearHome=(f=1)=>{ if(G.indoors||openingOn()||endingOn()||withoutKait()) return null; const P=G.player; return HOME_DOORS.find(k=>HOMES[k].out===G.area&&(k!=='kenhome'||hoaAt()==='done')&&Math.hypot(P.x-HOMES[k].stand[0],(P.y+9-HOMES[k].stand[1])*1.15)<19*f)||null; };
NEARS.push(['nearHome',()=>nearRaw.nearHome(),k=>HL_SHAPES[HOMES[k].out]&&HL_SHAPES[HOMES[k].out][k]?doorPoint(HOMES[k].out,k):HOMES[k].door,88]); nearHome=nearOnly('nearHome',nearHome,null);
const kSay=(face,text)=>({say:'kaitlyn',face:'kaitlyn-'+face,text});
let homeNew=null;      /* (the first time in: what she thinks, once she's there) */
function homeEnter(k){ const S=homesS(), D=()=>{ sfxAt('door_open'); goTo(k); }; G.player.moving=false; if(S[k]){ D(); return; }
  const go=()=>{ S[k]=G.day; homeNew=k; D(); }; if(k!=='kenhome'){ go(); return; }
  playStory([{run:()=>sfxAt('door_knock')},{wait:700},...HOMEW.ken.open.map(t=>kSay('questioning',t)),{run:go}]); }
function homeDoor(k){ G.player.dir=dirFromVec(HOMES[k].door[0]-G.player.x,HOMES[k].door[1]-G.player.y-9); G.player.moving=false; if(homeOpen(k)){ homeEnter(k); return; }
  if(k==='oldpaper'){ sfxAt('cant_do_that'); const n=homesS().tried=(homesS().tried||0)+1; playStory([kSay('questioning',HOMEW.stuck[n>1?1:0])]); return; }
  sfxAt('door_knock'); if(k==='kenhome'){ say((G.pests||[]).some(p=>p.species==='hoa')?HOMEW.ken.garden:HOMEW.ken.shut); return; }
  say(G.clock<6*60||G.clock>=22*60&&!homeWho(k).length&&HOMES[k].who.every(n=>!folkSeg(FOLK_BY_NAME[n]))?HOMEW.asleep:HOMEW.out[k]); }
/* the newspaper's: stuck, till it's kicked */
KICKABLE.push({near:(x,y,r)=>G.area==='backlane'&&!G.indoors&&!openingOn()&&!homesS().paper&&Math.abs(x-834)<17+r*0.5&&y<300+r*0.3&&y>262?{x:833,y:270}:null,
  hit(){ homesS().paper=G.day; sfxAt('door_open'); say(HOMEW.unstuck); autoSave(); }});
placeInteract=(was=>function(){ if(!G.changing&&!withoutKait()){ const k=nearHome(); if(k){ homeDoor(k); return; } } was(); })(placeInteract);
placeTarget=(was=>function(){ const k=!withoutKait()&&nearHome(); return k?shapeT(G.area,k):was(); })(placeTarget);
/* time to leave: said by whoever's going, or thought (closingTime, 17-places.js) */
let homeBye=null;
function homeLast(k){ const L=homeWho(k); if(L.length) homeBye=L[0]; }
closingTime=(was=>function(){ const k=G.area==='kenup'?'kenhome':G.area, H=HOMES[k]; if(!H) return was(); if(story) return;
  if(H.shop){ G.player.moving=false; playStory([kSay('questioning',HOMEW.late),{run:()=>{ sfxAt('door_open'); goTo('town'); }}]); return; }          /* (upstairs as the shop shuts: down, and out by its door) */
  const n=k==='kenhome'?null:homeBye, go={run:()=>{ sfxAt('door_open'); goTo(H.out); }}; homeBye=null; G.player.moving=false;
  playStory([k==='kenhome'&&hoaAt()==='done'?H_(HOMEW.kenLate):n&&HOMEW.leave[n]&&G.clock<HOME_DAY[1]?{say:'npc',who:FOLK_BY_NAME[n].obj,text:HOMEW.leave[n]}:kSay('questioning',HOMEW.late),go]); })(closingTime);
/* ---------- the President, at his desk ---------- */
const KEN_AT={x:300,y:246,h:84}, KEN_REACH=74; let kenN=0;
const kenAt=()=>G.area==='kenhome'&&kenIn(), nearKen=()=>kenAt()&&Math.hypot(G.player.x-KEN_AT.x,(G.player.y+9-292)*1.4)<KEN_REACH&&Math.abs(G.player.x-KEN_AT.x)<66;
const metDrac=()=>!!(G.allies&&G.allies.dracula)||!!G.story.ended;
function kenTalk(){ G.player.moving=false; G.player.dir=0; const S=homesS(), L=metDrac()&&!S.two?(S.two=G.day,HOMEW.ken2):HOMEW.ken[(kenN++)%HOMEW.ken.length]; playStory(L.map(H_)); }
function kenEnts(cam){ if(!kenAt()) return []; enemySheet('hoa'); const k=placeKait(KEN_AT.y)/1.1; return [{y:KEN_AT.y,o:'ken',f:()=>{ const x=KEN_AT.x-cam.x, y=KEN_AT.y-cam.y; b.save(); b.translate(x,y); b.scale(k,k); b.translate(-x,-y); drawPestWorld(b,'hoa',x,y,G.t,G.player.x>KEN_AT.x,0,false,false); b.restore(); if(!hlDrawing&&bubbleOver(HOA_WHO)&&G.scene==='world') drawTalkBubble(b,HOA_WHO,x,y-KEN_AT.h*k,1.15); }}]; }
/* ---------- what's in them ----------
   [name (its outline's), what she thinks, where she stands: middle and reach, the thing] (px of the room, 600 square) */
Object.assign(LOOKS,{
  gingerhome:[['feeders','feeders',[152,300,36,50],[68,272,14,26]],['piano','piano',[395,325,34,44],[470,270,46,80]],['notebooks','notebooks',[322,248,46,26],[322,165,40,62]],['violin','violin',[440,415,34,40],[503,360,34,32]],['gerplants','gerplants',[158,470,46,24],[100,400,40,50]]],
  dochome:[['boxes','boxes',[205,380,50,80],[140,370,50,90]],['docbed','docbed',[362,250,26,46],[432,230,52,60]],['films','films',[372,372,34,40],[447,362,40,24]]],
  kenhome:[['tools','tools',[196,238,40,24],[240,128,40,40]],['minutes','minutes',[86,402,36,30],[50,324,15,34]],['rug','rug',[300,352,86,40],[300,352,96,44]],['cabinets','cabinets',[172,300,30,54],[128,260,50,100]],['desk','desk',[300,304,64,24],[300,248,70,40]]],
  kenup:[['spyglass','spyglass',[196,388,28,40],[230,385,30,24]],['wardrobe','wardrobe',[184,325,26,34],[140,320,36,60]],['kenbed','kenbed',[272,262,24,40],[210,240,46,60]],['villagemap','villagemap',[330,242,36,22],[340,137,36,26]],['notebook','notebook',[404,372,30,38],[472,385,36,44]]],
  lilhome:[['coffee','coffee',[420,310,52,26],[418,256,58,34]],['china','china',[300,238,34,26],[300,162,34,60]],['plants','plants',[184,300,28,40],[134,300,30,60]],['trinkets','trinkets',[446,320,24,50],[500,330,36,90]],['armchair','armchair',[186,346,44,26],[180,375,56,42]],['dogbed','dogbed',[350,384,26,38],[412,382,46,36]]],
  chasonup:[['chasbag','chasbag',[200,374,40,34],[150,352,34,56]],['bench','bench',[376,350,30,30],[432,325,54,44]],['chasbooks','chasbooks',[293,248,40,22],[293,166,38,62]],['chaschair','chaschair',[392,394,26,22],[450,402,54,40]]],
  capnup:[['hammock','hammock',[300,300,44,34],[230,208,96,60]],['capchest','capchest',[222,322,34,26],[193,268,40,36]],['boatmodel','boatmodel',[236,366,26,40],[154,370,72,50]],['boatmodel','boatmodel',[168,360,60,16],[154,370,72,50]],['pizza','pizza',[392,384,34,34],[448,394,50,46]],['flops','flops',[396,346,44,22],[459,168,24,24]]],
  philup:[['bottles','bottles',[282,258,26,24],[285,190,36,54]],['specs','specs',[334,258,22,22],[340,202,20,44]],['philchess','philchess',[160,368,56,16],[136,380,44,46]],['philchess','philchess',[232,398,20,34],[136,380,44,46]],['phildogbed','phildogbed',[412,374,32,24],[410,332,26,20]],['philbowl','philbowl',[362,358,20,20],[376,344,11,9]],['records','records',[420,392,28,56],[484,364,46,74]]],
  shack:[['clippings','clippings',[290,282,34,26],[300,130,130,66]],['cans','cans',[232,298,24,28],[205,230,60,46]],['carseat','carseat',[222,340,26,34],[166,298,46,62]],['mower','mower',[250,394,28,40],[160,384,72,56]],
    ['shackbed','shackbed',[374,286,44,22],[375,230,72,38]],['yellowsign','yellowsign',[416,306,16,22],[484,166,14,32]],['flamingo','flamingo',[424,326,16,18],[455,234,20,44]],['mowtrophy','mowtrophy',[420,350,16,20],[510,256,34,44]],['icechest','icechest',[400,412,28,26],[480,398,34,34]]],
  philhome:[['trunk','trunk',[396,246,30,22],[404,212,28,20]],['chair','chair',[190,395,36,38],[103,420,52,60]],['chess','chess',[352,400,28,46],[438,390,42,28]],['fridge','fridge',[395,318,28,46],[470,280,44,76]],['dobro','dobro',[278,252,28,26],[278,180,18,50]],['washing','washing',[140,320,34,40],[50,310,20,36]]],
  oldpaper:[['press','press',[300,420,42,44],[375,360,66,84]],['press','press',[440,420,34,40],[375,360,66,84]],['pages','pages',[300,245,56,28],[305,130,55,40]],['type','type',[212,262,34,44],[160,210,42,70]],['stacks','stacks',[172,425,34,40],[110,415,34,56]],['typewriter','typewriter',[372,262,28,26],[404,180,46,30]]],
  rubyroom:[['sewing','sewing',[364,290,28,40],[440,280,46,50]],['charts','charts',[172,330,28,30],[84,275,22,46]],['shoes','shoes',[170,306,26,26],[142,294,16,30]],['rubyscope','rubyscope',[208,296,26,24],[180,264,34,40]],['mannequin','mannequin',[432,392,34,34],[470,352,28,60]],['shelves','shelves',[320,232,50,22],[348,165,86,54]]]});
{ const F={feeders:'grin',piano:'warm-smile',notebooks:'side-eye',violin:'warm-smile',gerplants:'warm-smile',boxes:'concerned',docbed:'concerned',films:'concerned',tools:'questioning',minutes:'side-eye',minutes2:'warm-smile',rug:'questioning',spyglass:'amazed',cabinets:'side-eye',desk:'side-eye',coffee:'grin',china:'warm-smile',plants:'amazed',trinkets:'warm-smile',armchair:'grin',dogbed:'warm-smile',wardrobe:'grin',kenbed:'side-eye',villagemap:'side-eye',notebook:'side-eye',rubyscope:'warm-smile',chair:'grin',chess:'grin',fridge:'concerned',dobro:'warm-smile',washing:'questioning',press:'concerned',pages:'questioning',type:'amazed',stacks:'questioning',typewriter:'concerned',sewing:'warm-smile',charts:'warm-smile',shoes:'warm-smile',mannequin:'warm-smile',shelves:'amazed',trunk:'warm-smile',chasbag:'grin',bench:'concerned',chasbooks:'grin',chaschair:'warm-smile',hammock:'questioning',capchest:'side-eye',boatmodel:'grin',pizza:'side-eye',flops:'amazed',bottles:'side-eye',specs:'grin',philchess:'warm-smile',phildogbed:'side-eye',philbowl:'warm-smile',records:'warm-smile',clippings:'side-eye',cans:'amazed',carseat:'questioning',mower:'questioning',shackbed:'side-eye',yellowsign:'questioning',flamingo:'grin',mowtrophy:'grin',icechest:'questioning'};
  for(const n in F) WELLW[n]=HOMEW[n].map(L=>L.map((text,i)=>kSay(L.length>1&&!i?'questioning':F[n],text)));
  const sad=WELLW.pages, pg=(i,f,g)=>{ sad[i]=HOMEW.pages[i].map((t,j)=>kSay(j?g||f:f,t)); }; pg(0,'grin'); pg(1,'grin','questioning'); pg(2,'questioning','side-eye'); pg(3,'grin'); pg(4,'grin','side-eye'); pg(5,'concerned'); pg(6,'sad'); 
  WELLW.notebook[1]=HOMEW.notebook[1].map((t,i)=>kSay(['questioning','questioning','warm-smile'][i],t));
  for(const n in HOMEW.lines) HOMEW.lines[n].forEach(L=>FOLK_TALK[n].lines.push({...L,if:()=>!!(PLACES[G.area]&&PLACES[G.area].home)})); }
lookAct=(was=>function(){ const q=HOMES[G.area]&&lookNear(); if(q&&q.n==='minutes'&&metDrac()&&!homesS().min2){ homesS().min2=G.day; playStory(WELLW.minutes2.slice()); return true; }
  if(q&&q.n==='rug'&&kenAt()){ G.player.moving=false; playStory(WELLW.rug[0].concat(HOMEW.rugKen.map(H_))); return true; } return was(); })(lookAct);
/* ---------- their evenings: the windows go dark, and what light there is ---------- */
let IMG_HOME_PANES=null; const homePanes=()=>IMG_HOME_PANES||(IMG_HOME_PANES=fetchImg('assets/sprites/home_night_panes.webp'));
for(const k of HOME_KEYS){ const H=HOMES[k]; DUNG[k]={
  target:()=>nearPerson()?null:nearKen()?{o:HOA_WHO,bubble:true}:lookTarget(), act:()=>{ if(nearPerson()) return false; if(nearKen()){ kenTalk(); return true; } return lookAct(); },
  tick(){ homeLast(k); if(KST[k]&&G.scene==='world'&&!story&&!G.changing&&KST[k].on(G.player)){ kstStart(k); return true; } if(homeNew===k&&G.scene==='world'&&!story&&areaReady()){ homeNew=null; playStory([{wait:450},kSay(HOMEW.face[k],HOMEW.first[k])]); return true; } }, ents:k==='kenhome'?kenEnts:undefined,
  under(cam){ const a=nightPanesK(), im=homePanes(); if(a<=0||!imgOk(im)||typeof HOME_PANES==='undefined') return; b.save(); b.globalAlpha=a; b.imageSmoothingEnabled=true; for(const [sx,sy,sw,sh,x,y,w,h] of HOME_PANES[k]||[]) b.drawImage(im,sx,sy,sw,sh,x-cam.x,y-cam.y,w,h); b.restore(); },
  dark(){ const a=nightPanesK(), d=(H.dim||0)+(1-(H.dim||0))*a; return d>0.01?{rgb:[16,18,40],a:(H.lamps.length?0.5:0.4)*d}:null; },
  lights(){ const a=Math.max(nightPanesK(),k==='dochome'?0.25:0), L=H.lamps.map(([x,y,r])=>({x,y,r,col:'#ffd890',a:0.8*a,core:0.16,fl:1})); if(H.lamps.length&&k!=='rubyroom') H.lamps.forEach(([x,y])=>L.push({x,y:y+98,r:120,col:'#ffd890',a:0.35*a,core:0})); if(k==='rubyroom') L.push({x:300,y:190,r:190,col:'#ffd890',a:0.4*a,core:0},{x:300,y:330,r:170,col:'#ffd890',a:0.22*a,core:0}); return L; }}; }
/* ---------- the stairs indoors (the user, Dec 31): walked up to, she goes on up by herself. Below, the flight runs on up past the ceiling; above, she comes
   up out of the well. The top steps are the same ones in both paintings, so as the rooms change over the view is held on them, one room melting into the other
   with the steps quite still, and only then eases back to where it usually is. on: she's at the foot (or the top) and headed that way; way: her feet, up or
   down the steps; out: where she goes from there. KST_LINK: [the room below, the one above, how many times bigger the steps are above, x, y]: a point of the
   room below times that, plus x, y, is the same point of the one above (measured on the paintings: measure again if either's painted again) ---------- */
const KST_LINK=[['kenhome','kenup',1,-35.3,182],['cafe','chasonup',1,30.7,186.3],['bar','philup',1,20.7,186.3],['fishshop','capnup',1.32,-179.3,155.4]];
const upward=P=>P.moving&&(P.dir===0||P.dir===1||P.dir===7), kstAt=(foot,top,y)=>[foot[0]+(top[0]-foot[0])*(foot[1]-y)/(foot[1]-top[1]),y];          /* (the middle of a flight, so far up it) */
const KST={
  kenhome:{to:'kenup',on:P=>P.y+9<338&&P.x>440&&P.x<494&&upward(P),way:[[466,320],kstAt([466,319],[443,61],134)],out:[[466,320],[466,342]],dir:4},
  kenup:{to:'kenhome',on:P=>P.y+9<256&&P.x>372&&P.moving&&P.dir>=1&&P.dir<=5,way:[[404,236],[410,243],[415,316]],out:[[410,243],[404,235],[372,236],[336,242]],dir:6},
  cafe:{to:'chasonup',on:P=>P.y+9<306&&P.x>108&&P.x<166&&upward(P),way:[[134,290],kstAt([134,289],[152,56],128)],out:[[134,290],[140,314]],dir:3},
  chasonup:{to:'cafe',on:P=>P.y+9<270&&P.x<247&&P.moving&&P.dir>=5&&P.dir<=7,way:[[238,238],[212,235],[189,234],[187,243],[178,314]],out:[[188,243],[190,234],[232,235],[256,264]],dir:3},
  bar:{to:'philup',on:P=>P.y+9<281&&P.x<180&&upward(P),way:[[147,264],kstAt([146.5,262],[161.6,56],128)],out:[[147,264],[158,288]],dir:3},
  philup:{to:'bar',on:P=>P.y+9<268&&P.x<258&&P.moving&&(P.dir===0||P.dir>=5),way:[[246,244],[236,234],[190,234],[187,243],[178,314]],out:[[188,243],[190,234],[236,234],[246,244],[252,264]],dir:3},
  fishshop:{to:'capnup',on:P=>P.y+9<319&&P.x>438&&upward(P),way:[[466,308],kstAt([466,306],[444.5,61],122)],out:[[466,308],[464,332]],dir:4},
  capnup:{to:'fishshop',on:P=>P.y+9<276&&P.x>312&&P.moving&&(P.dir<=2||P.dir===7),way:[[345,258],[358,237],[404,236],[408,250],[414,316]],out:[[408,250],[402,236],[358,238],[338,274]],dir:5}};
/* (over a shop: whoever keeps it has to know her a little, and says so the first time) */
const UP_ASK={chasonup:'Chason',capnup:"Cap'n",philup:'Phil'}, UP_HEARTS=2; let upNo=0;
function shopStairs(k){ const S=KST[k]; if(!S||G.scene!=='world'||story||G.changing||withoutKait()||!S.on(G.player)) return false; const up=S.to, n=UP_ASK[up], P=G.player, H=homesS(), him=FOLK_BY_NAME[n]&&FOLK_BY_NAME[n].obj;
  if(H.test!==up&&!H[up]&&heartsOf(n)<UP_HEARTS){ P.moving=false; if(G.t-upNo<900){ P.y+=2; return true; } playStory([{say:'npc',who:him,text:HOMEW.up[n].no},{run:()=>{ upNo=G.t; P.y+=6; P.dir=4; }}]); return true; }
  if(!H[up]){ P.moving=false; H[up]=G.day; homeNew=up; playStory([...HOMEW.up[n].yes.map(text=>({say:'npc',who:him,text})),{run:()=>kstStart(k)}]); return true; }
  kstStart(k); return true; }
for(const k of ['cafe','fishshop','bar']) DUNG[k]={...(DUNG[k]||{}),tick:()=>shopStairs(k)};
let kst=null;          /* (her walking there now: {path, dir, len, size: [her size as it starts, as it ends] or none}) */
const kstLen=(P,path)=>{ let x=P.x, y=P.y+9, n=0; for(const [a,c] of path){ n+=Math.hypot(a-x,c-y); x=a; y=c; } return n; };
function kstTick(dt){ const P=G.player; if(!kst) return; if(kstView&&G.t-kstView.t<KST_MELT*0.8) dt*=0.3;          /* (she slows as one room melts into the other, so there aren't two of her) */
  let st=WALK_SPEED*placePace()*0.86*dt;
  while(kst.path.length&&st>0){ const [tx,ty]=kst.path[0], dx=tx-P.x, dy=ty-9-P.y, d=Math.hypot(dx,dy); if(d>0.5) P.dir=dirFromVec(dx,dy); if(d<=st){ P.x=tx; P.y=ty-9; st-=d; kst.path.shift(); } else { P.x+=dx/d*st; P.y+=dy/d*st; st=0; } }
  if(kst.size) herStairs=kst.size[0]+(kst.size[1]-kst.size[0])*clamp(1-kstLen(P,kst.path)/Math.max(1,kst.len),0,1);
  const was=P.walkT; P.running=false; P.moving=true; P.walkT+=dt; P.animT=P.walkT; if(Math.floor(P.walkT/STEP_MS)>Math.floor(was/STEP_MS)) footstep();
  if(!kst.path.length&&!kst.on){ if(kst.dir!==undefined) P.dir=kst.dir; P.moving=false; P.walkT=0; kst=null; } }
opTick=(was=>function(dt){ kstTick(dt); was(dt); if(kst) G.player.moving=true; })(opTick);
const kstGo=(path,dir)=>({run:()=>{ kst={path:path.map(p=>p.slice()),dir}; }}), kstUp={until:()=>!kst};
/* the view held on the steps as the rooms change over: {area, x, y, z: where it's held, t: since when}; KST_MELT: how long one melts into the other; KST_EASE: and it eases back */
let kstView=null, kstSwap=null, kstCam={x:0,y:0,z:1}; const KST_MELT=340, KST_EASE=1100;
camera=(was=>function(){ let r=was(); const V=kstView;
  if(V&&(V.area!==G.area||G.t-V.t>KST_MELT*0.6+KST_EASE)) kstView=null;
  else if(V){ const q=clamp((G.t-V.t-KST_MELT*0.6)/KST_EASE,0,1), e=q*q*(3-2*q), z=V.z+(ZV-V.z)*e; ZV=z; viewZ=z/WORLD_ZOOM; r={x:V.x+(r.x-V.x)*e,y:V.y+(r.y-V.y)*e}; }
  kstCam={x:r.x,y:r.y,z:ZV}; return r; })(camera);
/* (held there, the view can run past the painting's edge: the dark round it goes on) */
drawPlaceEdges=(was=>function(pim,cam,P){ was(pim,cam,P); if(!kstView) return; const W=placeW(P), H=placeH(P), vw=viewWW(), vh=VIEW_H/ZV, iw=pim.naturalWidth, ih=pim.naturalHeight, l=-cam.x, t=-cam.y;
  if(t>0) b.drawImage(pim,0,0,iw,2,l,0,W,t+0.5); if(t+H<vh) b.drawImage(pim,0,ih-2,iw,2,l,t+H-0.5,W,vh-t-H+1); if(l>0) b.drawImage(pim,0,0,2,2,0,0,l+0.5,vh); if(l+W<vw) b.drawImage(pim,iw-2,0,2,2,l+W-0.5,0,vw-l-W+1,vh); })(drawPlaceEdges);
/* (at the start of a frame, while the last one's still there to melt from) */
meltKeep=(was=>function(now){ if(kstSwap){ const f=kstSwap; kstSwap=null; if(MELT_CV.width!==cv.width||MELT_CV.height!==cv.height){ MELT_CV.width=cv.width; MELT_CV.height=cv.height; }
    const g=MELT_CV.getContext('2d'); g.globalCompositeOperation='copy'; g.drawImage(cv,0,0); f(); was(now); melt={t0:now,ms:KST_MELT,w:cv.width,h:cv.height}; return; } was(now); })(meltKeep);
function kstReady(k){ const was=G.area; G.area=k; try{ return areaReady(); }catch(e){ return true; } finally{ G.area=was; } }
function kstStart(k){ const S=KST[k], T=KST[S.to], P=G.player, H=homesS(), first=k==='kenhome'&&!H.up&&kenAt(); P.moving=false;
  placeImg(S.to); placeExtras(S.to); if(typeof placeCol==='function') placeCol(S.to);
  const L=KST_LINK.find(q=>q.includes(k)), up=L[0]===k, s=up?L[2]:1/L[2], x=up?L[3]:-L[3]/L[2], y=up?L[4]:-L[4]/L[2], map=(a,c)=>[a*s+x,c*s+y], end=S.way[S.way.length-1];
  const sizeAt=(a,c)=>{ const D=PLACE_DEPTH[a], t=clamp((c-D[0])/(D[2]-D[0]),0,1); return D[1]+(D[3]-D[1])*t; };          /* (her size in a room, so far down it) */
  const swap=()=>{ if(first) H.up=G.day; const was=G.area, C=kstCam; [P.x,P.y]=map(P.x,P.y+9); P.y-=9; G.area=S.to; G.indoors=false; exitArmed=false; const [cx,cy]=map(C.x,C.y);
    kstView={area:S.to,x:cx,y:cy,z:C.z/s,t:G.t}; if(!PLACE_SEEN.includes(was)) PLACE_SEEN.unshift(was); placeRelease(S.to); const path=T.out.map(p=>p.slice()); kst={path,dir:T.dir}; kst.len=kstLen(P,path); kst.size=[herStairs*s,sizeAt(S.to,path[path.length-1][1])]; herStairs=kst.size[0]; };
  playStory([...(first?HOMEW.kenUp.map(q=>q.h?H_(q.h):kSay('questioning',q.k)):[]),
    {run:()=>{ const path=S.way.map(p=>p.slice()), a=map(...end); kst={path,on:true}; kst.len=kstLen(P,path); kst.size=[placeKait(),sizeAt(S.to,a[1])/s]; }},
    {until:()=>kst.path.length<2&&Math.hypot(end[0]-P.x,end[1]-9-P.y)<5}, {until:()=>kstReady(S.to)||story.t>9000}, {run:()=>{ kstSwap=swap; }}, {until:()=>!kstSwap}, kstUp, {run:()=>{ herStairs=0; }}]); }
/* Bella at home: in her bed, and up on her feet when Kaitlyn comes near */
bellaHere=(was=>function(key,lil){ if(key!=='lilhome') return was(key,lil); const R=BELLA_RT; Object.assign(R,{place:key,x:411,y:384,tx:null,moving:false,seen:bellaNow(),face:false}); const P=G.player, d=dirFromVec(P.x-R.x,P.y+9-R.y); R.dir=Math.hypot(P.x-R.x,P.y-R.y)<130?d:6;
  return Object.assign(BELLA,{waiting:null,pose:null,x:R.x,y:R.y,moving:false,face:false,dir:R.dir,walkD:R.walkD}); })(bellaHere);
function homeTest(k,h){ if(!ALL_TEST&&!PARTY_TEST) return "Open the game with ?alltest first."; if(!HOMES[k]) return "Homes: "+HOME_KEYS.join(', '); if(h!==undefined) G.clock=h*60; if(k==='kenhome'||k==='kenup') G.story.hoa='done'; if(HOMES[k].shop&&h===undefined) G.clock=(HOMES[k].out==='bar'?20:11)*60; homesS().paper=1; homesS().test=k; homesS()[k]=homesS()[k]||1; dungTest(k); return "In "+HOMES[k].name+"."; }
{ const q=/[?&]home=(\w+)/.exec(location.search); if(q){ const iv=setInterval(()=>{ try{ if(typeof G!=='undefined'&&G&&G.scene==='world'&&!B&&assetsReady>=5&&areaReady()&&!openingOn()){ clearInterval(iv); say(homeTest(q[1])); } }catch(e){} },500); } }
