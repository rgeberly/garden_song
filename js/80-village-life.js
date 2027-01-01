/* ================================================================
   VILLAGE LIFE (the user, Dec 22, 2026: villagers "wander the world a bit more and feel a little more alive")
   What everyone does with themselves between the walks of their day (FOLK_PEOPLE's sched, 33-folk.js: that's unchanged):
   - Pottering about (LIFE_SPOTS, by "<name>@<place>"): from spot to spot, [x, y, which way to look, {options}], in the place's
     px, finding their way round the walls and furniture (lifeWay), resting LIFE_REST ms at each and looking at what's there. Behind
     a counter (LIFE_COUNTER: its two ends, x) they pace along it, never out from behind it, and come over to Kaitlyn's side when
     she steps up to it. They're back where their day's next walk starts in time for it (lifeEnd).
     Options: w: likelier; if: only when.
   - Talking to each other (LIFEW.chats): now and then one of two in the same place walks over to the other and they chat,
     a bubble over whoever's talking: a scribble from far off (d), the words themselves once Kaitlyn's near (LIFE_EAR). She can
     talk to either any time: they pick up where they were after.
   - Working (LIFE_ACTS): what each does with their hands, and how they gesture as they talk, from a sheet of their own (FOLK_ACTS,
     js/data/folkacts.js, tools/build_folk_acts.py), fetched only while they're where she is (folkActs, lifeFrame).
   - Scooter playing: his busking (a stay with busk in his sched) plays and sings; his songs go in SCOOTER_SONGS.
   updateFolk (33-folk.js) calls lifeTick once a frame and lifeMove for each of them who's somewhere with spots;
   drawPlace (17-places.js) calls lifeBubbles last. In the opening, the ending and Dizzy's tour they aren't on their usual day,
   so none of this happens to whoever's in the scene.
   To try it: lifeTest() in the console starts a chat between whoever's here (lifeTest('Lil','Phil') those two).
   All the words are in LIFEW, just below, to edit; new ones are also listed in drafts/village-life-words.md.
   ================================================================ */
/* (each line: who, words, and 'mad' if it's said angrily (Lil's scolding: her mad_<dir>); if: only then; d: the scribble in the bubble when it can't be heard. Keep a line short: it's a small bubble) */
const LIFEW={ chats:[
  {who:['Lil','Phil'],d:'...',L:[['Lil',"Long day, Phillip?"],['Phil',"I just got here."],['Lil',"So, yes."]],if:()=>G.area==='bar'},
  {who:['Lil','Phil'],d:'...',L:[['Lil',"I sorted your coasters. By stain."],['Phil',"I had a system."],['Lil',"No, you didn't."]],if:()=>G.area==='bar'},
  {who:['Lil','Phil'],d:'♥',L:[['Phil',"The usual?"],['Lil',"You remember my usual?"],['Phil',"It's water, Lil."],['Lil',"...You remembered."]],if:()=>G.area==='bar'},
  {who:['Lil','Phil'],d:'...',L:[['Lil',"Bella says hi."],['Phil',"She's right outside. I can hear her saying it."]],if:()=>G.area==='bar'},
  {who:['Lil','Phil'],d:'?',L:[['Lil',"Are you going to buy something, Phillip?"],['Phil',"Just looking."],['Lil',"...Take your time."]],if:()=>G.area==='town'},
  {who:['Lil','Phil'],d:'?',L:[['Phil',"What's this one do?"],['Lil',"Read the label."],['Phil',"It says \"Unknown.\""],['Lil',"Then we both know."]],if:()=>G.area==='town'},

  {who:['Chason','Phil'],d:'...',L:[['Chason',"Same as yesterday, bro?"],['Phil',"What'd I have yesterday?"],['Chason',"Nothing."],['Phil',"Same as yesterday."]],if:()=>G.area==='cafe'},
  {who:['Chason','Phil'],d:'!',L:[['Chason',"You gotta eat breakfast, man."],['Phil',"I had olives."],['Chason',"Olives aren't breakfast."],['Phil',"There were several."]],if:()=>G.area==='cafe'},
  {who:['Chason','Phil'],d:'!',L:[['Chason',"I almost had you on that last lap."],['Phil',"I was tying my shoe."],['Chason',"The whole lap?"],['Phil',"It's a long shoe."]]},

  {who:['Chason','Sister Colette'],d:'...',L:[['Chason',"I made yours rare."],['Sister Colette',"How rare?"],['Chason',"It's looking at you."],['Sister Colette',"...Good."]]},
  {who:['Chason','Sister Colette'],d:'...',L:[['Chason',"How's the soup, Sister?"],['Sister Colette',"Hot."],['Chason',"Too hot?"],['Sister Colette',"I said hot. Stop hovering."]]},
  {who:['Chason','Sister Colette'],d:'?',L:[['Chason',"Is that a new ring?"],['Sister Colette',"It's old."],['Chason',"How old?"],['Sister Colette',"...Your soup's boiling over."]]},
  {who:['Chason','Sister Colette'],d:'♥',L:[['Chason',"I finished that poem you lent me."],['Sister Colette',"And?"],['Chason',"I had to go stand in the walk-in for a while."],['Sister Colette',"...Good."]]},

  {who:['Ruby','Scooter'],d:'?',L:[['Ruby',"Darling, is that the same shirt?"],['Scooter',"No, ma'am. This is the other one."],['Ruby',"The other what?"],['Scooter',"The other same one."]]},
  {who:['Ruby','Scooter'],d:'♪',L:[['Scooter',"Play you somethin', Miss Ruby?"],['Ruby',"Something I can dance to."],['Scooter',"...How d'you feel about slow?"]]},
  {who:['Ruby','Scooter'],d:'♥',L:[['Ruby',"You're missing a button."],['Scooter',"Been missin' it since March."],['Ruby',"Hold still. ...There. No, keep holding still."]]},
  {who:['Ruby','Scooter'],d:'♪',L:[['Scooter',"You ever been sung to, Miss Ruby?"],['Ruby',"At, darling. Constantly. To? Hardly ever."]]},

  {who:['Gerald','Ginger'],d:'♪',L:[['Gerald',"Heard a wren this mornin'. Thought of you."],['Ginger',"Oh. ...What kind of wren?"],['Gerald',"Small."],['Ginger',"That's most of them."]]},
  {who:['Gerald','Ginger'],d:'♪',L:[['Ginger',"How are the drums, Gerald?"],['Gerald',"Loud."],['Ginger',"Good. That's... good."]]},
  {who:['Gerald','Ginger'],d:'...',L:[['Gerald',"Need anything hauled, Miss Ginger?"],['Ginger',"It's only a violin."],['Gerald',"I could haul a violin."]]},
  {who:['Gerald','Ginger'],d:'♥',L:[['Ginger',"You were tapping your foot, during the second verse."],['Gerald',"Didn't know you could see."],['Ginger',"I couldn't. I heard it. ...You were right on time."]]},

  {who:['Lil','Ruby'],d:'...',L:[['Ruby',"Darling, there's a label on your sleeve."],['Lil',"It says \"sleeve.\""]]},
  {who:['Lil','Ruby'],d:'!',L:[['Lil',"You took the good stool.",'mad'],['Ruby',"I took a stool, darling. Then it was the good one."]]},
  {who:['Lil','Ruby'],d:'?',L:[['Ruby',"What are we staring at?"],['Lil',"Nothing."],['Ruby',"He's polishing a glass, darling."],['Lil',"...He's very thorough."]]},

  {who:['Cap\'n','Doc'],d:'!',L:[["Cap'n","Doc. Look at this toe."],['Doc',"I, um. I only do the insides."],["Cap'n","So look inside it."]]},
  {who:['Cap\'n','Doc'],d:'?',L:[['Doc',"Is that... a french fry?"],["Cap'n","Pocket fry."],['Doc',"How long has it been in..."],["Cap'n","You want it or not?"]]},
  {who:['Cap\'n','Doc'],d:'...',L:[['Doc',"I took a film of my sandwich today."],["Cap'n","And?"],['Doc',"...Benign."]]},
  {who:['Cap\'n','Doc'],d:'...',L:[["Cap'n","What's wrong with my back, Doc?"],['Doc',"You sleep in a boat."],["Cap'n","What's wrong with the boat?"]]},

  {who:["Cap'n",'Lil'],d:'!',L:[['Lil',"Shoes, Dolph.",'mad'],["Cap'n","They're at home."],['Lil',"Doing what?",'mad']]},
  {who:["Cap'n",'Lil'],d:'!',L:[['Lil',"Who put a fish in drawer six?",'mad'],["Cap'n","It was cold in there."],['Lil',"It's a drawer, Dolph.",'mad']]},
  {who:["Cap'n",'Lil'],d:'?',L:[["Cap'n","Got any fish hooks in that junk of yours?"],['Lil',"Drawer nine. Under \"Regrets.\""]]},

  {who:['Phil','Scooter'],d:'...',L:[['Scooter',"Put it on my tab, Phil."],['Phil',"Your tab has a tab."]],if:()=>G.area==='bar'},
  {who:['Phil','Scooter'],d:'♪',L:[['Scooter',"Good crowd tonight."],['Phil',"There's six people here."],['Scooter',"That's double!"]],if:()=>G.area==='bar'},
  {who:['Phil','Scooter'],d:'!',L:[['Phil',"You owe me for that chair."],['Scooter',"That chair threw ME, Phil."]],if:()=>G.area==='bar'},

  {who:['Chason','Scooter'],d:'♪',L:[['Chason',"No playing in here, bro."],['Scooter',"I ain't playin' it. I'm just holdin' it."],['Chason',"It's making noise."],['Scooter',"That's the rain."]],if:()=>G.area==='cafe'},
  {who:['Chason','Scooter'],d:'...',L:[['Scooter',"What's the cheapest thing you got?"],['Chason',"Water."],['Scooter',"What's the second cheapest?"],['Chason',"Ice."]],if:()=>G.area==='cafe'},
  {who:["Cap'n",'Scooter'],d:'♪',L:[["Cap'n","Play the one about the boat."],['Scooter',"Which one about the boat?"],["Cap'n","The boat one."]]},
  {who:["Cap'n",'Scooter'],d:'♪',L:[['Scooter',"What rhymes with \"barnacle\"?"],["Cap'n","Nothin'."],['Scooter',"That don't rhyme at all."]]},
  {who:['Gerald','Scooter'],d:'♪',L:[['Gerald',"You play too fast, son."],['Scooter',"You drum too slow, Jerry."],['Gerald',"Then it comes out even."]]},

  {who:['Ginger','Phil'],d:'?',L:[['Phil',"How much is the piano?"],['Ginger',"The same as yesterday."],['Phil',"Hm. Still a piano, too."]],if:()=>G.area==='music'},
  {who:['Ginger','Phil'],d:'♪',L:[['Ginger',"You can play it, you know."],['Phil',"I'm just looking."],['Ginger',"...You're humming."]],if:()=>G.area==='music'},
  {who:['Ginger','Phil'],d:'?',L:[['Phil',"What's this?"],['Ginger',"A triangle."],['Phil',"What's it do?"],['Ginger',"...That was it."]],if:()=>G.area==='music'},
  {who:["Cap'n",'Phil'],d:'?',L:[['Phil',"What's in the chum?"],["Cap'n","Don't ask."],['Phil',"I just did."],["Cap'n","And I just didn't answer."]],if:()=>G.area==='fishshop'},
  {who:["Cap'n",'Phil'],d:'...',L:[["Cap'n","You gonna buy a rod?"],['Phil',"I don't fish."],["Cap'n","So what are ya doin' in here?"],['Phil',"Not fishing."]],if:()=>G.area==='fishshop'},
  {who:["Cap'n",'Phil'],d:'!',L:[['Phil',"You're barefoot."],["Cap'n","How else d'ya know where the floor is?"]]},

  {who:['Doc','Sister Colette'],d:'...',L:[['Doc',"You like the dark, too?"],['Sister Colette',"It doesn't make small talk."],['Doc',"...Sorry."],['Sister Colette',"You're fine. You barely make any."]]},
  {who:['Doc','Sister Colette'],d:'?',L:[['Sister Colette',"Show me the one with all the teeth."],['Doc',"That's, um. That's a pomegranate."],['Sister Colette',"...Show me again."]]},
  {who:['Doc','Gerald'],d:'...',L:[['Gerald',"My knee says rain."],['Doc',"I've seen your knee. It's, um. It's usually right."]]},
  {who:['Gerald','Phil'],d:'...',L:[['Gerald',"Quiet tonight."],['Phil',"Yep."],['Gerald',"..."],['Phil',"..."],['Gerald',"Good talk."]],if:()=>G.area==='bar'},
  {who:['Chason','Ginger'],d:'♪',L:[['Chason',"That thing you played this morning made me cry."],['Ginger',"I was tuning it."],['Chason',"It was so brave."]]},
  {who:['Chason',"Cap'n"],d:'!',L:[['Chason',"You eat a vegetable today, bro?"],["Cap'n","Fries."],['Chason',"That's not..."],["Cap'n","Potatoes. Look it up, googan."]]},
  {who:['Ginger','Lil'],d:'...',L:[['Lil',"I found you a metronome."],['Ginger',"That's a clock."],['Lil',"It ticks."],['Ginger',"...It does tick."]]},
  {who:['Ginger','Ruby'],d:'...',L:[['Ruby',"A little red would look divine on you, darling."],['Ginger',"Like a cardinal?"],['Ruby',"...Yes. Let's say a cardinal."]]},
  {who:['Gerald','Ruby'],d:'!',L:[['Ruby',"Gerald, darling. A new hat."],['Gerald',"This one's broke in."],['Ruby',"It's broken, darling. Not in."]]},
  {who:["Cap'n",'Ruby'],d:'!',L:[['Ruby',"Dolph. The feet. Under the table."],["Cap'n","They're breathin'."]]},
 ],
 /* what's in the bubble while someone's busy with something (LIFE_ACTS' say): one of these, picked each time */
 acts:{
  nose:["Hm.","There he is.","Mind your business.","Thinkin'."],
  fry:["Pocket fry.","Still warm.","Yesterday's. Better.","There's always one more."],
  pet:["Who's a lady? YOU are.","No digging today. Promise me.","You smell like a flower bed. Why?","Best employee I've got."],
 },
 /* the framed picture on Sister Colette's craft table ('k' Kaitlyn, 'c' Sister Colette; a third: whose face). first: the first look, if she's
    been up close to the brambles or not; then asked; later: once she's met the brambles after having seen it; again: any time after, one
    of these each time; alone: with nobody at the table */
 band:{
  met:[['k',"Those are the brambles. Sister, you have a PICTURE of the brambles?",'kaitlyn-amazed'],['c',"That's a logo."],['k',"...A logo.",'kaitlyn-questioning']],
  unmet:[['k',"Oh, that's... that's a really nice pile of sticks, Sister.",'kaitlyn-bashful'],['c',"Thank you. It's a logo."],['k',"A logo.",'kaitlyn-questioning']],
  asked:[['c',"It's a band. They play death metal. They're my favorite."],['k',"What does it say?",'kaitlyn-side-eye'],['c',"Nobody knows."],['k',"But the band knows.",'kaitlyn-questioning'],['c',"They've written to me twice to ask."]],
  later:[['k',"Sister. I've seen those. Out on the path. Those are BRAMBLES.",'kaitlyn-amazed'],['c',"The resemblance has been noted."],['k',"By who?",'kaitlyn-side-eye'],['c',"The drummer. He was very flattered."]],
  again:[
   [['k',"Is that an S?",'kaitlyn-questioning'],['c',"It's been suggested."]],
   [['k',"Maybe if I tilt my head...",'kaitlyn-side-eye'],['c',"It's upside down, if that helps."],['k',"Does it?",'kaitlyn-questioning'],['c',"No."]],
   [['k',"Are they any good?",'kaitlyn-questioning'],['c',"There's one song about a well-kept garden. I think of you."],['k',"Aw! ...What happens in it?",'kaitlyn-warm-smile'],['c',"I'd rather you didn't look it up."]],
   [['c',"They have a second logo. For formal occasions."],['k',"Can you read that one?",'kaitlyn-questioning'],['c',"Oh, goodness, no."]]],
  alone:[['k',"(It's a picture of... sticks? In a very nice frame.)",'kaitlyn-questioning']],
  aloneMet:[['k',"(It's the brambles. It's a framed picture of the brambles. ...Why is there a framed picture of the brambles?)",'kaitlyn-amazed']],
 }};
/* Scooter's own songs, heard near him while he plays: by the fountain (even days, noon to 6 PM: three minutes of real time, the user's), in the Tipsy Toad
   (every third evening, 8 to 10:30 PM) and now and then at Bayside Park. Real songs by a friend of the user's. python tools/build_scooter.py makes the
   recordings from the art folder's music/ ("Scooter <name>.wav"); a new one needs a line there and one here. Which one is up to chance, all of them before any
   comes round again; a set that ends in the middle of one fades out. With none here: only his notes */
const SCOOTER_SONGS=[
  {name:"Dreaming Awake", file:'assets/audio/scooter_dreaming_awake.m4a'},
  {name:"I Need My Heart", file:'assets/audio/scooter_i_need_my_heart.m4a'},
  {name:"Leave Like the Money", file:'assets/audio/scooter_leave_like_the_money.m4a'},
  {name:"The Fall of the Cabal", file:'assets/audio/scooter_the_fall_of_the_cabal.m4a'}
];

/* ---------- where they potter about ---------- */
const LIFE_COUNTER={bar:[285,440,274],cafe:[365,468,300],fishshop:[312,400,286],music:[245,350,304],boutique:[372,456,286]};    /* (how far along it they pace, x; and y, where someone stands in front of it) */
const LIFE_SPOTS={
  /* the Tipsy Toad: the hearth, the pool table, the darts, the bar's stools, the tables, the piano */
  'Lil@bar':[[311,309,2,{w:2}],[352,276,0,{w:3}],[262,276,0],[210,268,0],[405,285,3],[250,420,6]],
  'Chason@bar':[[228,410,6,{w:2}],[172,316,6],[305,276,0],[205,268,7],[165,368,6],[330,420,2]],
  "Cap'n@bar":[[242,309,4,{w:2}],[262,276,0,{w:2}],[176,340,6],[385,276,3],[345,380,0]],
  'Doc@bar':[[381,381,1,{w:3}],[330,300,2],[180,300,6],[339,273,0]],
  'Scooter@bar':[[275,328,2,{w:2}],[330,276,0,{w:2}],[210,268,0,{w:2}],[165,368,6,{w:2}],[405,370,2],[300,395,4]],
  'Ginger@bar':[[398,412,4,{w:2}],[425,366,2,{w:3}],[425,285,3],[340,395,1],[178,322,6]],
  'Gerald@bar':[[432,382,6,{w:0.01}],[425,300,3],[366,269,0],[190,330,6,{w:2}],[250,440,6]],
  'Ruby@bar':[[256,366,1,{w:3}],[300,340,4,{w:2}],[290,276,0],[405,285,3],[330,370,2]],
  'Phil@bar':[[352,222,4,{w:3}],[310,222,4],[400,222,4],[330,222,0],[420,222,0]],
  /* Big Bro's */
  'Chason@cafe':[[445,230,4,{w:2}],[430,230,0,{w:6}],[375,230,4,{w:2}],[375,230,0],[405,230,4]],
  'Phil@cafe':[[328,322,0,{w:2}],[250,296,0,{w:2}],[420,296,0],[240,380,6],[300,380,4]],
  'Scooter@cafe':[[352,410,7,{w:2}],[330,300,0],[240,370,6],[290,340,3]],
  'Sister Colette@cafe':[[363,340,2,{w:4}],[260,292,0],[340,300,0]],
  /* the Chumgrinder: the lures, the tanks, the buckets */
  "Cap'n@fishshop":[[352,228,4,{w:3}],[320,228,4],[395,228,4,{w:2}],[340,228,0],[400,228,0]],
  'Phil@fishshop':[[317,352,1],[285,330,6,{w:2}],[215,248,7],[372,345,2],[330,298,0],[290,410,6]],
  /* the music shop: the piano, the drums, the instruments on their stands */
  'Ginger@music':[[275,227,4,{w:3}],[310,227,4],[345,227,4],[290,227,0,{w:2}],[250,227,4]],
  'Phil@music':[[413,328,2,{w:3}],[400,310,1],[175,340,6,{w:2}],[190,420,6],[360,304,0]],
  /* the church, the clinic, the boutique */
  'Sister Colette@church':[[434,436,2,{w:8}],[300,262,0,{w:2}],[395,264,0],[245,425,6],[372,410,3]],
  'Doc@clinic':[[358,352,7,{w:3}],[322,250,0],[250,410,6,{w:2}],[416,402,0],[300,340,7,{w:2}]],
  'Sister Colette@clinic':[[372,424,2,{w:3}],[300,350,7],[362,395,0]],
  'Ruby@boutique':[[408,225,4,{w:3}],[380,225,4],[440,225,4],[395,225,0,{w:2}]],
  /* out of doors: Scooter about the plaza, Phil by Lil's stall */
  'Scooter@town':[[309,485,4,{w:2}],[330,470,1],[268,440,2],[284,410,2],[388,482,0],[352,535,4],[250,500,5]],
  'Lil@town':[[633,415,5,{w:3}],[610,412,5],[655,428,3],[622,430,4],[640,416,0,{w:2}]],
  'Gerald@town':[[169,653,4,{w:3}],[160,640,2],[166,674,3],[172,652,2,{w:2}]],
  'Gerald@cabin':[[185,352,6,{w:3}],[172,398,5,{w:2}],[372,386,2,{w:2}],[322,240,0],[402,330,2,{w:2}],[246,262,6]],      /* (his bench, the drums, his seeds, the fire: Dec 31) */
  /* at home (Dec 31: 146-homes.js) */
  'Ginger@gingerhome':[[374,332,2,{w:3}],[330,240,0,{w:2}],[150,330,6,{w:3}],[394,250,2]],
  'Doc@dochome':[[447,362,4]],
  'Lil@lilhome':[[345,270,2,{w:3}],[292,236,0,{w:2}],[186,322,6,{w:2}],[352,392,2,{w:2}]],
  'Scooter@philhome':[[300,250,0,{w:3}],[190,405,6,{w:2}],[340,330,2]],
  'Ruby@rubyroom':[[372,322,1,{w:3}],[330,245,0,{w:2}],[200,372,6,{w:2}],[418,372,2]],
  'Phil@town':[[570,388,3,{w:2}],[596,420,2,{w:2}],[560,410,5],[606,440,1]],
};
/* ---------- what they do with their hands ----------
   by "<name>@<place>", from their own sheets (FOLK_ACTS: tools/build_folk_acts.py): act, the row (cook is cook_down unless to says
   another way); n, times over; p, how likely each rest somewhere has it; at: only at spots facing one of these ways (4 unless given); near: only this far along (x).
   seat: [x,y], where they sit for it: they fade from where they stand onto it and back (lifeSeat). smoke: a cigar's (lifeSmoke).
   turn: it starts with something in their hands, so they turn away first and come back round with it, and turn away after to put it
   down; into: another row they go into it through, and back out by (Lil crouching down to Bella); ms: a frame. say: words in a
   bubble while they do it (from LIFEW.acts), sayAt ms in; if: only then; gap: at least this many ms before the same again */
const LIFE_ACTS={
  'Chason@cafe':[{act:'cook',to:'up',n:5,p:0.95,at:[0],near:430},{act:'cook',n:3,p:0.2,turn:true,at:[4]}],          /* (at the oven, his back to the room; now and then he brings the pan to the counter: the user, Dec 23) */
  'Phil@bar':[{act:'shake',n:5,p:0.6,turn:true}],
  'Lil@town':[{act:'pet',into:'crouch',n:4,p:0.35,at:[2,3,4,5],if:()=>lifePettable(),say:'pet',sayAt:2600,gap:60000},{act:'sort',n:3,p:0.6,turn:true,at:[4,5,3]}],
  'Sister Colette@church':[{act:'sew',to:'east',n:9,p:1,at:[2],near:434,seat:[461,452]},{act:'craft',n:3,p:0.35,turn:true,at:[3]}],      /* (on her stool, at her table: the user, Dec 23) */
  'Doc@clinic':[{act:'film',n:3,ms:120,p:0.7,turn:true,at:[7,0,6]}],
  "Cap'n@fishshop":[{act:'nose',p:0.16,say:'nose',sayAt:900,gap:120000},{act:'fry',p:0.25,say:'fry',sayAt:1300,gap:70000}],
  "Cap'n@bar":[{act:'fry',p:0.3,at:[4,5,3],say:'fry',sayAt:1300,gap:90000}],
  'Scooter@bar':[{act:'dart',to:'west',n:3,ms:84,p:1,at:[6],if:()=>G.player.x<120||G.player.x>200||G.player.y<290}],
  'Ginger@music':[{act:'violin',n:5,p:0.7,turn:true}],
  'Gerald@town':[{act:'water',n:4,p:0.65,turn:true,at:[4,5]}],
  'Gerald@cabin':[{act:'water',n:4,p:0.8,turn:true,at:[5]}],
  'Ruby@boutique':[{act:'dress',n:3,p:0.65,turn:true}],
  ...Object.fromEntries(['beach','cove','trail','swamp','town','mountain','bar'].map(a=>['Panama@'+a,[{act:'cigar',n:3,ms:150,p:0.4,smoke:true,at:[3,4,5,2]},{act:'whittle',n:4,ms:95,p:0.45,at:[3,4,5,2],if:()=>jrMay()}]])),      /* (the user's: a cigar, and a doll out of a pineapple) */
};
const LIFE_REST=[5200,13000], LIFE_EAR=120, LIFE_GAP=[14000,30000], LIFE_ACT_MS=80, LIFE_TURN=420, LIFE_TALK_MS=150;      /* (ms at a spot; px: how near Kaitlyn hears the words; ms between two chats) */

/* ---------- finding their way ----------
   round the walls from a to b (the place's px): its corners, b last; null when there's no way */
function lifeWay(area,a,b){
  const C=placeCol(area); if(!C) return null; const c=PLACE_GRID, W=C.w, H=C.h, M=C.M;
  const clear=(p,q)=>{ const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/3)||1; for(let i=1;i<n;i++){ const x=p[0]+(q[0]-p[0])*i/n, y=p[1]+(q[1]-p[1])*i/n; if(placeSolidIn(area,x-4,y)||placeSolidIn(area,x+4,y)) return false; } return true; };      /* (with a little room each side) */
  if(clear(a,b)) return [b];
  const at=p=>clamp(p[1]/c|0,0,H-1)*W+clamp(p[0]/c|0,0,W-1), mid=k=>[(k%W)*c+c/2,(k/W|0)*c+c/2], s=at(a), e=at(b), D=new Int32Array(W*H).fill(-1), Q=new Int32Array(W*H); let n=1; Q[0]=e; D[e]=0;
  for(let h=0;h<n&&D[s]<0;h++){ const k=Q[h], i=k%W, d=D[k]+1;
    if(i>0&&D[k-1]<0&&(!M[k-1]||k-1===s)){ D[k-1]=d; Q[n++]=k-1; } if(i<W-1&&D[k+1]<0&&(!M[k+1]||k+1===s)){ D[k+1]=d; Q[n++]=k+1; }
    if(k>=W&&D[k-W]<0&&(!M[k-W]||k-W===s)){ D[k-W]=d; Q[n++]=k-W; } if(k+W<W*H&&D[k+W]<0&&(!M[k+W]||k+W===s)){ D[k+W]=d; Q[n++]=k+W; } }
  if(D[s]<0) return null;
  const P=[]; for(let k=s;k!==e;){ const d=D[k]-1, i=k%W; k=i>0&&D[k-1]===d?k-1:i<W-1&&D[k+1]===d?k+1:k>=W&&D[k-W]===d?k-W:k+W; P.push(mid(k)); } P.push(b);
  const out=[]; let from=a, i=0;
  while(i<P.length){ let j=P.length-1; while(j>i&&!clear(from,P[j])) j--; out.push(from=P[j]); i=j+1; }
  return out; }

/* ---------- pottering about ---------- */
const LIFE={area:null,talk:null,gap:6000,last:-1,on:true};
/* (which of their day's stays has spots: worked out once, as the game loads) */
function lifeSetUp(F){ for(const s of F.sched) if(s.busk) s.life={spots:[[...s.at,s.dir]],counter:null}; else if(!s.route&&!s.stretch&&LIFE_SPOTS[F.name+'@'+s.place]) s.life={spots:LIFE_SPOTS[F.name+'@'+s.place],counter:!!s.shop&&s.place!=='church'&&s.place!=='town'&&s.place!=='square'&&F.name!=='Scooter'?LIFE_COUNTER[s.place]:null}; }
LIFEW.chats.push(...PANW.chats);      /* (Panama's: his words are all in 79-panama.js) */
FOLK_PEOPLE.forEach(lifeSetUp);
/* when they've to be back where they started, game minutes: the next walk of theirs from here today, or when this stay ends */
function lifeEnd(F,s){ const rt=F.rt; if(rt.endDay===G.day&&rt.endSeg===s) return rt.end; let t=s.t1;
  let n=null; for(const e of F.sched) if(e!==s&&e.t0>G.clock&&(e.t0<t||e.t0===t&&!n)&&(!e.on||e.on())){ t=e.t0; n=e; }
  rt.home=n&&n.route&&n.place===s.place?n.route[0]:s.at; rt.end=t; rt.endDay=G.day; rt.endSeg=s; return t; }      /* (rt.home: and where that is) */
const lifeMins=(rt,[x,y])=>Math.hypot(rt.x-x,rt.y-y)*1.35/FOLK_WALK/MS_PER_MINUTE;
const lifeStop=rt=>{ rt.path=null; rt.moving=false; rt.goal=null; rt.act=null; };
/* set off for a spot: false if there's no way there */
function lifeGo(F,s,x,y,dir,o){ const rt=F.rt, W=s.life&&s.life.counter?[[x,y]]:lifeWay(G.area,[rt.x,rt.y],[x,y]); if(!W) return false;
  rt.path=W; rt.goal=[x,y]; rt.goalDir=dir; rt.goalO=o||null; rt.act=null; rt.held=0; return true; }
/* someone at, or on their way to, this spot already? */
const lifeTaken=(F,x,y,r=30)=>FOLK_PEOPLE.some(Q=>{ if(Q===F) return false; const s=Q.rt.seg; if(!s||s!==folkSeg(Q)||s.place!==G.area) return false; const g=Q.rt.goal; return Math.hypot(Q.rt.x-x,Q.rt.y-y)<r||g&&Math.hypot(g[0]-x,g[1]-y)<r; });
function lifePick(F,s){ const L=s.life.spots, rt=F.rt; let sum=0; const ok=L.filter(q=>{ const o=q[3]||{}; if(o.if&&!o.if()||Math.hypot(q[0]-rt.x,q[1]-rt.y)<8&&q[2]===rt.dir||lifeTaken(F,q[0],q[1])) return false; sum+=o.w||1; return true; });
  let r=Math.random()*sum; for(const q of ok){ r-=(q[3]||{}).w||1; if(r<=0) return q; } return null; }
/* she's at their counter: her side of it, where they'd come over to */
function lifeCustomer(F,s){ const P=G.player, C=s.life.counter; if(!C||P.moving) return null;
  return P.x>C[0]-70&&P.x<C[1]+60&&P.y>F.rt.y+20&&P.y<C[2]+24?clamp(P.x,C[0],C[1]):null; }
function lifeRest(rt){ rt.wait=rnd(LIFE_REST[0],LIFE_REST[1]); }
const actRow=(F,a,w)=>{ const A=typeof FOLK_ACTS!=='undefined'&&FOLK_ACTS[F.art]; return A&&A.rows[(w||a.act)+'_'+(a.to||'down')]; };
const actLen=(F,a)=>(a.turn?2*LIFE_TURN:0)+(a.into?2*actRow(F,a,a.into).length*LIFE_ACT_MS:0)+actRow(F,a).length*(a.ms||LIFE_ACT_MS)*(a.n||1);
function lifeAct(F){ const rt=F.rt, L=LIFE_ACTS[F.name+'@'+G.area]; if(!L||!folkActs(F.art)) return;
  for(const a of L) if(actRow(F,a)&&(a.at||[4]).includes(rt.dir)&&(!a.gap||G.t-(a.last||-1e9)>a.gap)&&(!a.near||Math.abs(rt.x-a.near)<12)&&(!a.if||a.if())&&Math.random()<(a.p||0.5)){ lifeDo(F,a); return; } }
function lifeDo(F,a){ const rt=F.rt; rt.act=a.act; rt.actA=a; rt.actT=G.t; rt.actEnd=G.t+actLen(F,a); a.last=G.t; rt.wait=Math.max(rt.wait||0,rt.actEnd-G.t+1200); }
/* their sheets of these, fetched as she comes where they are (lifeArrive), and let go when she's somewhere they aren't */
const ACT_SHEET={};
function folkActs(id){ const A=typeof FOLK_ACTS!=='undefined'&&FOLK_ACTS[id]; if(!A) return null; let S=ACT_SHEET[id];
  if(!S){ const im=new Image(); S=ACT_SHEET[id]={im,ready:false}; im.onload=()=>{ const ok=()=>{ S.ready=true; }; (im.decode?im.decode():Promise.resolve()).catch(()=>{}).then(ok); setTimeout(ok,1500); }; fetchImg(A.img,im); }
  return S.ready?S.im:null; }
/* onto a seat and off it again: a quick fade where they stand, and in on the seat (o: what's drawn of them) */
const LIFE_SIT=260;
function lifeSeat(o,rt){ if(talkingTo(o.name)) rt.actEnd=Math.max(rt.actEnd,G.t+LIFE_SIT*2+400);      /* (she doesn't get up while they talk) */
  const a=o.act, e=G.t-rt.actT, l=rt.actEnd-G.t, T=LIFE_SIT;
  if(e<T||l<T){ o.act=null; o.fade=clamp(1-Math.min(e,l)/T,0,1); return; }
  [o.x,o.y]=a.seat; o.dir=2; o.seated=true; o.moving=false; o.fade=clamp(Math.min(e,l)/T-1,0,1); }
/* Panama's cigar: a thread of smoke off its tip while it's up by his mouth, and a slow cloud as he breathes out (k: how far through) */
const LIFE_PUFF=[];
function lifeSmoke(F,dt){ const rt=F.rt, a=rt.actA, n=actRow(F,a).length*(a.ms||LIFE_ACT_MS), k=((G.t-rt.actT)%n)/n, h=folkTall(F.obj)*placeKait(rt.y)/WORLD_ZOOM, out=k>0.36&&k<0.74, up=k<0.16||k>0.88; rt.puff=(rt.puff||0)-dt;
  if(rt.puff>0||!out&&!up) return; rt.puff=out?95:110;
  LIFE_PUFF.push(out?{x:rt.x+rnd(-1,2)*h/76,y:rt.y-h*0.86,vx:rnd(0.004,0.013),vy:rnd(-0.011,-0.004),r:h*0.022,g:h*0.13,t:0,life:rnd(1900,2900),a:0.5}:{x:rt.x-h*0.135,y:rt.y-h*0.9,vx:rnd(-0.002,0.004),vy:-0.014,r:h*0.01,g:h*0.045,t:0,life:1500,a:0.42}); }
let puffT=0;
function drawPuffs(cam){ const dt=clamp(G.t-puffT,0,60); puffT=G.t; for(let i=LIFE_PUFF.length-1;i>=0;i--){ const p=LIFE_PUFF[i]; p.t+=dt; if(p.t>p.life){ LIFE_PUFF.splice(i,1); continue; } const u=p.t/p.life, x=(p.x+p.vx*p.t+Math.sin(p.t/420+p.x)*p.g*0.12-cam.x)*ZV, y=(p.y+p.vy*p.t-cam.y)*ZV, r=(p.r+p.g*Math.sqrt(u))*ZV;
    m.save(); m.scale(SC,SC); m.globalAlpha=p.a*Math.min(1,u*8)*Math.pow(1-u,1.3); const G2=m.createRadialGradient(x,y,0,x,y,r); G2.addColorStop(0,'#b4b2ba'); G2.addColorStop(0.55,'rgba(168,166,176,.75)'); G2.addColorStop(1,'rgba(160,158,170,0)');      /* (grey enough to show on white sand, pale enough on the slough) */ m.fillStyle=G2; m.beginPath(); m.arc(x,y,r,0,7); m.fill(); m.restore(); } }
/* the frame of someone busy, talking or playing (folkFrame, 33-folk.js): null, and they stand as usual */
const TALK_WAY=['','east','east','east','down','west','west','west'];
function lifeFrame(p,A,im){ const X=typeof FOLK_ACTS!=='undefined'&&FOLK_ACTS[p.art], s=X&&folkActs(p.art); if(!s) return null;
  if(p.act){ const a=p.act, R=X.rows, to='_'+(a.to||'down'), row=R[a.act+to]; let e=G.t-p.actT; if(!row||!a.act) return null; folkRow=a.act+to;
    if(a.turn){ if(e<LIFE_TURN){ folkRow='idle_up'; return [im,...A.rows.idle_up[0]]; } e-=LIFE_TURN; }
    if(a.into){ const I=R[a.into+to], l=I.length*LIFE_ACT_MS; if(e<l) return [s,...I[Math.floor(e/LIFE_ACT_MS)]]; e-=l; const w=row.length*(a.ms||LIFE_ACT_MS)*(a.n||1); if(e>=w) return [s,...I[clamp(I.length-1-Math.floor((e-w)/LIFE_ACT_MS),0,I.length-1)]]; }
    const ms=a.ms||LIFE_ACT_MS; if(e>=row.length*ms*(a.n||1)){ folkRow=a.turn?'idle_up':'idle_'+FOLK_DIRS[(p.dir??4)&7]; return a.turn?[im,...A.rows.idle_up[0]]:null; }
    return [s,...row[Math.floor(e/ms)%row.length]]; }
  if(p.busk){ const R=X.rows, S=R.sing_down, P=R.play_down; if(!S||!P) return null; folkRow='play_down'; const f=Math.floor(G.t/BUSK_MS), n=P.length, v=f%(n*8); return [s,...(v<n*3?P:S)[v%n]]; }      /* (three times round playing, five singing) */
  const w=TALK_WAY[p.dir&7], T=p.mad&&X.rows['mad_'+w]||X.rows['talk_'+w]; if(!T) return null; folkRow='talk_'+w; const f=Math.floor((G.t-p.gest)/LIFE_TALK_MS); return [s,...T[f<T.length?f:0]]; }
/* Lil petting Bella: she comes to where the hand is (updateBella) and stays till it's done */
const lifePettable=()=>BELLA_RT.place===G.area&&!BELLA.waiting&&!BELLA_RT.moving&&Math.hypot(BELLA_RT.x-FOLK_BY_NAME.Lil.rt.x,BELLA_RT.y-FOLK_BY_NAME.Lil.rt.y)<44&&!placeSolidIn(G.area,...petAt(FOLK_BY_NAME.Lil.rt));
const petAt=rt=>{ const k=placeKait(rt.y); return [rt.x+31*k,rt.y+2.5]; };
function lifePetSpot(){ const F=FOLK_BY_NAME.Lil, rt=F.rt; if(rt.act!=='pet'||!rt.seg||rt.seg.place!==G.area) return null; const [x,y]=petAt(rt); return {x,y}; }
function lifeMove(F,s,dt){
  const rt=F.rt, P=G.player; if(!LIFE.on) return;
  if(rt.act&&(G.t>=rt.actEnd||rt.path)) rt.act=null;
  if(talkingTo(F.name)){ rt.moving=false; return; }
  const end=lifeEnd(F,s), H=rt.home, back=end-G.clock<lifeMins(rt,H)+4;
  if(back&&!rt.homing){ rt.homing=true; if(LIFE.talk&&(LIFE.talk.a===F||LIFE.talk.b===F)) lifeTalkEnd(); lifeStop(rt); if(Math.hypot(rt.x-H[0],rt.y-H[1])>1) lifeGo(F,s,H[0],H[1],s.dir??4); }
  if(rt.come){ rt.come=false; if(!back){ rt.homing=false; lifeGo(F,s,s.at[0],s.at[1],s.dir??4); } }          /* (just turned to the next part of their day, here too: walking over to it) */
  if(!back) rt.homing=false;
  if(rt.path){
    const q=rt.path[0], dx=q[0]-rt.x, dy=q[1]-rt.y, d=Math.hypot(dx,dy), st=FOLK_WALK*(rt.homing&&end-G.clock<lifeMins(rt,H)?1.5:1)*dt;
    /* Kaitlyn's in the way: they wait for her a moment, looking at her, then ease past */
    const kx=P.x-rt.x, ky=P.y+9-rt.y, kd=Math.hypot(kx,ky);
    if(!s.life.counter&&kd<20&&(kx*dx+ky*dy)>0.3*kd*d&&rt.held<1300){ rt.held+=dt; rt.moving=false; rt.dir=dirFromVec(kx,ky); return; }
    if(d<=st){ rt.x=q[0]; rt.y=q[1]; rt.path.shift();
      if(!rt.path.length){ rt.path=null; rt.goal=null; rt.moving=false; rt.dir=rt.goalDir??4; lifeRest(rt); if(!(LIFE.talk&&(LIFE.talk.a===F||LIFE.talk.b===F))) lifeAct(F); } }
    else { rt.x+=dx/d*st; rt.y+=dy/d*st; rt.dist=(rt.dist||0)+st; rt.dir=dirFromVec(dx,dy); rt.moving=true; }
    return; }
  rt.moving=false;
  if(LIFE.talk&&(LIFE.talk.a===F||LIFE.talk.b===F)||rt.homing) return;
  const cx=s.life.counter&&lifeCustomer(F,s);
  if(cx!=null&&cx!==false){ if(Math.abs(cx-rt.x)>14){ if(!rt.serving) lifeGo(F,s,cx,s.at[1],4); rt.serving=true; } else rt.dir=4; rt.wait=Math.max(rt.wait||0,1500); return; }
  rt.serving=false;
  if(rt.wait>0){ rt.wait-=dt; return; }
  if(!s.life.counter&&Math.hypot(P.x-rt.x,P.y+9-rt.y)<42){ rt.wait=900; return; }              /* (not walking off as she comes up to them) */
  const q=lifePick(F,s); if(!q||end-G.clock<lifeMins(rt,q)+Math.hypot(q[0]-H[0],q[1]-H[1])/FOLK_WALK/MS_PER_MINUTE+14||!lifeGo(F,s,q[0],q[1],q[2],q[3])) rt.wait=3000; }
/* coming in: they're already about the place, not all where their stay began */
/* is he here now, not just the last we knew of him: gone for the day, what he was last doing stays noted, and Panama's cigar went on smoking where he'd
   stood (the user, Dec 28) */
const lifeIn=F=>{ const s=F.rt.seg; return !!s&&s===folkSeg(F)&&s.place===G.area; };
/* everyone at what they're up to before she first sees the place (drawPlace, 17-places.js): it came a frame or two late, and they jumped to it */
function lifeSettle(){ if(!LIFE.on||LIFE.area===G.area||openingOn()||endingOn()||!placeCol(G.area)) return; folkHere(G.area); lifeArrive(); }
function lifeArrive(){ LIFE.area=G.area; for(const F of FOLK_PEOPLE){ const s=folkSeg(F); if(s&&s.place===G.area) folkActs(F.art); else delete ACT_SHEET[F.art]; }
  LIFE_PUFF.length=0; LIFE.away=G.t; LIFE.talk=null; LIFE.gap=rnd(3500,9000);
  for(const F of FOLK_PEOPLE){ const s=F.rt.seg; if(!s||s!==folkSeg(F)||s.place!==G.area||!s.life) continue; lifeStop(F.rt); F.rt.homing=false; F.rt.wait=rnd(800,6000);
    if(G.clock-s.t0<12||lifeEnd(F,s)-G.clock<30||!placeCol(G.area)) continue;
    const q=lifePick(F,s); if(q&&Math.hypot(G.player.x-q[0],G.player.y+9-q[1])>46&&(s.life.counter||lifeWay(G.area,s.at,q))){ F.rt.x=q[0]; F.rt.y=q[1]; F.rt.dir=q[2]; lifeAct(F); } } }

/* ---------- talking to each other ---------- */
const lifeFree=F=>{ const s=F.rt.seg; return !!(s&&s===folkSeg(F)&&s.place===G.area&&s.life&&!s.busk&&!F.rt.homing&&!F.rt.act&&!F.rt.serving&&!talkingTo(F.name)&&lifeEnd(F,s)-G.clock>36&&lifeCustomer(F,s)==null); };
function lifeChatPick(n1,n2){ const L=LIFEW.chats, ok=[]; for(let i=0;i<L.length;i++){ const c=L[i]; if(i===LIFE.last||n1&&!(c.who.includes(n1)&&c.who.includes(n2))||c.if&&!c.if()) continue;
    const A=FOLK_BY_NAME[c.who[0]], B=FOLK_BY_NAME[c.who[1]]; if(A&&B&&lifeFree(A)&&lifeFree(B)&&!(LIFE.said&&LIFE.said[i]===G.day)) ok.push(i); }
  return ok.length?ok[Math.floor(Math.random()*ok.length)]:-1; }
function lifeTalkStart(i){
  const c=LIFEW.chats[i]; let A=FOLK_BY_NAME[c.who[0]], B=FOLK_BY_NAME[c.who[1]]; const ca=A.rt.seg.life.counter, cb=B.rt.seg.life.counter; if(ca&&cb) return false;
  if(ca) [A,B]=[B,A];                                          /* (A goes to B: whoever's behind a counter stays there) */
  const a=A.rt, q=B.rt, k=B.rt.seg.life.counter, w=c.L.some(l=>l[2])?1.6:1;      /* (w: room for a pointing finger) */ lifeStop(q); q.wait=0;
  const near=k?[[q.x,k[2]],[q.x-22,k[2]],[q.x+22,k[2]]]:[[q.x-31*w,q.y],[q.x+31*w,q.y],[q.x-28*w,q.y+(w>1?4:10)],[q.x+28*w,q.y+(w>1?4:10)],[q.x-26*w,q.y-(w>1?6:12)],[q.x+26*w,q.y-(w>1?6:12)]];
  near.sort((u,v)=>Math.hypot(u[0]-a.x,u[1]-a.y)-Math.hypot(v[0]-a.x,v[1]-a.y));
  for(const [x,y] of near){ if(placeSolidIn(G.area,x,y)||lifeTaken(A,x,y,k?20:24)||Math.hypot(G.player.x-x,G.player.y+9-y)<22) continue;
    if(Math.hypot(a.x-x,a.y-y)<4||lifeGo(A,A.rt.seg,x,y,dirFromVec(q.x-x,q.y-y))){ LIFE.talk={a:A,b:B,c,i,n:-1,t:0,wait:0}; LIFE.last=i; return true; } }
  return false; }
function lifeTalkEnd(){ const K=LIFE.talk; if(!K) return; LIFE.talk=null; LIFE.gap=rnd(LIFE_GAP[0],LIFE_GAP[1]); for(const F of [K.a,K.b]){ F.obj.gest=0; if(!F.rt.path) F.rt.wait=rnd(700,3500); } }
const lifeFace=(F,Q)=>{ F.rt.dir=dirFromVec(Q.rt.x-F.rt.x,Q.rt.y-F.rt.y); };
function lifeTick(dt){
  if(!LIFE.on) return; if(LIFE.area!==G.area){ lifeSettle(); if(LIFE.area!==G.area){ if(!areaReady()) return; lifeArrive(); } } if(tourOn()){ LIFE.talk=null; return; }
  for(const F of FOLK_PEOPLE){ const rt=F.rt; if(rt.act&&rt.actA&&rt.actA.smoke&&lifeIn(F)&&folkActs(F.art)) lifeSmoke(F,dt); }
  const K=LIFE.talk;
  if(!K){ LIFE.gap-=dt; if(LIFE.gap>0) return; LIFE.gap=2500; const i=lifeChatPick(); if(i>=0) lifeTalkStart(i); return; }
  const ok=F=>{ const s=F.rt.seg; return s&&s===folkSeg(F)&&s.place===G.area&&!F.rt.homing&&!talkingTo(F.name); };
  if(!ok(K.a)||!ok(K.b)||(K.wait+=dt)>16000&&K.n<0){ lifeTalkEnd(); return; }
  if(K.a.rt.path) return;                                        /* (on the way over) */
  if((K.t-=dt)>0) return;
  if(K.n<0){ lifeFace(K.a,K.b); lifeFace(K.b,K.a); (LIFE.said=LIFE.said||{})[K.i]=G.day; }
  if(++K.n>=K.c.L.length){ lifeTalkEnd(); return; }
  const [who,t,mad]=K.c.L[K.n]; K.who=FOLK_BY_NAME[who]; K.text=t; K.rows=null; K.t0=G.t; K.t=clamp(1500+t.length*52,1900,5200);
  for(const F of [K.a,K.b]) { F.obj.gest=F===K.who?G.t:0; F.obj.mad=F===K.who&&!!mad; } }           /* (gest: they move as they talk: folkFrame) */

/* ---------- Scooter's songs, and his darts ---------- */
const BUSK_MS=84, SCOOT={k:0,i:-1,el:null};
/* how loud his playing is where she stands (0 to 1), and the place's own music down for it, all the way once he's near (03-audio.js's trackVol asks scooterK) */
const scooterK=()=>clamp(1-1.7*SCOOT.k,0,1), SCOOT_OUT=4000, SCOOT_SC=['world','talk','story','ask','shop','sys','calendar','map','levelup'];          /* (SCOOT_OUT: the last of a set fades over this long, ms) */
/* (every frame, whatever's on the screen: 13-main.js; from the village's own tick he'd have sung on over the title, or after she'd gone by the map) */
function scooterPlays(dt){ if(!SCOOTER_SONGS.length||!G||!G.story||SCOOT.k<=0&&!SCOOT_SC.includes(G.scene)) return; const F=FOLK_BY_NAME.Scooter, s=folkSeg(F), T=tourHides(), sc=G.scene;
  /* (a talk, a shop or the menu over the map doesn't stop him, only quietens him a little) */
  const on=!!s&&!!s.busk&&s.place===G.area&&!G.indoors&&!B&&SCOOT_SC.includes(sc)&&!openingOn()&&!endingOn()&&!(T&&T.has('Scooter'))&&!(typeof DATE!=='undefined'&&DATE&&DATE.on), d=on&&Number.isFinite(F.obj.x)?Math.hypot(G.player.x-F.obj.x,G.player.y-F.obj.y):1e9,          /* (no place yet, as she arrives: far off. Without this the sum came out as no number at all, and every song in the game went quiet till it was opened again) */
     left=on?(s.t1-G.clock)*MS_PER_MINUTE:0;
  const want=on?Math.max(clamp((280-d)/190,0,1),PLACES[G.area].room?0.65:0)*(sc==='world'?1:0.6)*clamp(left/SCOOT_OUT,0,1):0; SCOOT.k+=clamp(want-SCOOT.k,-dt/1200,dt/1200); if(!Number.isFinite(SCOOT.k)) SCOOT.k=0; let a=SCOOT.el;
  if(SCOOT.k<=0.001){ if(a&&!a.paused) a.pause(); return; }
  if(!on){ scooterVol(a); return; }
  if(!a){ a=SCOOT.el=new Audio(); a.preload='auto'; a.onended=()=>{ SCOOT.next=true; }; a.onerror=()=>{ if(a.getAttribute('src')){ SCOOT.next=true; SCOOT.wait=G.t+3000; } }; }
  const set=G.day+' '+s.t0+' '+s.place; if(SCOOT.set!==set){ SCOOT.set=set; SCOOT.next=true; }          /* (a new set: another song. Gone off and come back, he's where she left him) */
  if(SCOOT.askT>0){ SCOOT.askT-=dt; if(SCOOT.askT<=0) SCOOT.next=true; }
  if(SCOOT.next&&left>12000&&!(SCOOT.wait>G.t)){ SCOOT.next=false; scooterNext(); }
  scooterVol(a); if(a.paused&&!SCOOT.next&&a.getAttribute('src')) a.play().catch(()=>{}); }
function scooterVol(a){ if(!a) return; const v=clamp(0.75*volK('fmusic')*SCOOT.k*(SCOOT.askT>0?SCOOT.askT/SCOOT_ASK:1),0,1); a.volume=v; a.muted=v<=0||!VOL_SETS&&SCOOT.k<0.35; }          /* (on a phone that can't set a volume he's heard or he isn't) */
/* the next song: from a shuffled pile of them, never the one just played */
function scooterNext(){ const q=SCOOT.ask; SCOOT.ask=null; if(q!=null&&SCOOTER_SONGS[q]){ if(SCOOT.pile) SCOOT.pile=SCOOT.pile.filter(i=>i!==q); SCOOT.i=q; SCOOT.el.src=SCOOTER_SONGS[q].file; return; }          /* (asked for) */
  if(!SCOOT.pile||!SCOOT.pile.length){ SCOOT.pile=SCOOTER_SONGS.map((_,i)=>i).sort(()=>Math.random()-0.5); if(SCOOT.pile.length>1&&SCOOT.pile[0]===SCOOT.i) SCOOT.pile.push(SCOOT.pile.shift()); } SCOOT.i=SCOOT.pile.shift(); SCOOT.el.src=SCOOTER_SONGS[SCOOT.i].file; }
/* A request (the user, Dec 31): while he's playing she can ask for one of the songs he usually plays, from the window when she talks to him. He finishes the
   line he's on (SCOOT_ASK ms, fading) and starts it; the pile goes on as it was after it. Words: SCOOTW */
const SCOOTW={opt:"Request a song",title:"Which one?",sub:"His fingers don't stop while he listens.",now:"  (playing)",
  again:["\"That's the one I'm on, darlin'. Stick around, it gets better.\"","\"You're hearin' it. That's what I call service.\""],
  yes:["\"Good ear. This one's for you.\"","\"Oh, I know that one. I know it real well.\"","*tips an imaginary hat* \"Comin' right up.\"","\"Requests cost extra. ...I'm kiddin'. Mostly.\""]};
const SCOOT_ASK=900;
const scooterOn=()=>{ const s=folkSeg(FOLK_BY_NAME.Scooter); return !!(s&&s.busk&&s.place===G.area&&SCOOT.el&&SCOOT.k>0); };
function scooterAsk(who){ const say=(L,i)=>L[(G.day+i+(SCOOT.asks||0))%L.length];
  askFolk(who,{title:SCOOTW.title,sub:SCOOTW.sub,answers:SCOOTER_SONGS.map((S,i)=>({name:S.name+(i===SCOOT.i?SCOOTW.now:""),say:[i===SCOOT.i?say(SCOOTW.again,i):say(SCOOTW.yes,i),{run:()=>{ if(i!==SCOOT.i){ SCOOT.ask=i; SCOOT.askT=SCOOT_ASK; SCOOT.asks=(SCOOT.asks||0)+1; } }}]})),none:"\"Suit yourself. I got all evenin'.\""}); }
folkOptions=(was=>function(who){ const L=was(who); if(who.name==='Scooter'&&SCOOTER_SONGS.length>1&&scooterOn()) L.splice(1,0,{id:'song',name:SCOOTW.opt,run:()=>scooterAsk(who)}); return L; })(folkOptions);
/* the darts he throws from the left of the Tipsy Toad's floor at the board on its wall, where they stay till he's done (or someone's tidied up) */
const DART={hit:[50,313],from:[-13,-47],go:14,ms:260,at:[]};          /* (hit: the board's middle, the room's px; from: his hand, from his feet; go: the frame he lets go on) */
function dartSound(){ if(!AC) return; const t=AC.currentTime, o=AC.createOscillator(), g=AC.createGain(); o.type='triangle'; o.frequency.setValueAtTime(210,t); o.frequency.exponentialRampToValueAtTime(90,t+0.06);
  g.gain.setValueAtTime(0.14,t); g.gain.exponentialRampToValueAtTime(0.0001,t+0.09); o.connect(g); g.connect(fxOut()); o.start(t); o.stop(t+0.1); }
function drawDarts(c,cam){ if(G.area!=='bar') return; const F=FOLK_BY_NAME.Scooter, rt=F.rt, a=rt.act==='dart'&&rt.actA; if(!a&&!DART.at.length) return;
  const row=a&&actRow(F,a), one=a?row.length*a.ms:1, e=a?G.t-rt.actT:0, n=a?Math.floor(e/one):9, q=a?(e-n*one-DART.go*a.ms)/DART.ms:9, k=placeKait(rt.y);
  if(a&&DART.t!==rt.actT){ DART.t=rt.actT; DART.at=[]; }
  const put=(x,y,r)=>{ c.save(); c.translate(x,y); c.rotate(r); c.scale(1.7,1.7); c.strokeStyle="#241a1c"; c.lineWidth=1.5; c.beginPath(); c.moveTo(-4,0); c.lineTo(3,0); c.stroke(); c.strokeStyle='#c9ccd6'; c.lineWidth=0.7; c.beginPath(); c.moveTo(-4,0); c.lineTo(0,0); c.stroke(); c.fillStyle='#d8323a'; c.beginPath(); c.moveTo(1,0); c.lineTo(5,-2); c.lineTo(5,2); c.closePath(); c.fill(); c.restore(); };
  if(a&&q>=1&&DART.at.length<=n&&n<(a.n||1)){ DART.at.push([DART.hit[0]+rnd(-7,7)+5,DART.hit[1]+rnd(-14,14)]); DART.gone=G.t+22000; if(!(sfxAt('dart_hit',0.5)>0)) dartSound(); }
  for(const p of DART.at) put(p[0]-cam.x,p[1]-cam.y,0.18);
  if(a&&q>=0&&q<1){ const x0=rt.x+DART.from[0]*k, y0=rt.y+DART.from[1]*k, [x1,y1]=DART.hit; put(x0+(x1-x0)*q-cam.x,y0+(y1-y0)*q-Math.sin(q*Math.PI)*7-cam.y,(0.5-q)*0.5); }
  if(!a&&G.t>DART.gone) DART.at=[]; }

/* ---------- Sister Colette's band ----------
   A framed picture on a floor easel behind her craft table (the user, Dec 23: at the table's edge it looked ready to fall) (assets/sprites/band_picture.webp: tools/build_band_picture.py): BAND's x, y its foot in the
   church's px, w how wide, base the easel's feet on the floor (the table, whose foot is further down, is drawn over its legs). A by the table looks at it (placeInteract, placeTarget);
   it's shown big over the talk (drawStory). It changes nothing solid. Kept: G.story.band, 1 seen before she'd met the brambles, 2 after */
const BAND={x:491,y:353,w:40,base:396};
let IMG_BAND=null; const bandImg=()=>{ if(!IMG_BAND) IMG_BAND=fetchImg('assets/sprites/band_picture.webp'); return imgOk(IMG_BAND)?IMG_BAND:null; };
const nearBand=()=>{ const P=G.player; return G.area==='church'&&P.dir<=3&&P.x>416&&P.x<BAND.x+40&&P.y>362&&P.y<432; };
function drawBand(c,x,y,k){ const im=bandImg(); if(!im) return; const w=BAND.w*k, h=w*im.naturalHeight/im.naturalWidth; c.save(); c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high';
  /* its easel: a mast up behind it, two legs splayed to the floor, and the ledge it sits on */
  const f=(BAND.base-BAND.y)*k, wood=(L,t)=>{ c.lineCap='round'; for(const [s,g] of [['#24140c',1.5],['#8a5a34',0],['#b07c4c',-1.5]]){ c.strokeStyle=s; c.lineWidth=Math.max(0.5,(t+g)*k*0.95); if(g<0) c.globalAlpha*=0.55; c.beginPath(); for(const [x0,y0,x1,y1] of L){ c.moveTo(x+x0*k,y+y0*k); c.lineTo(x+x1*k,y+y1*k); } c.stroke(); if(g<0) c.globalAlpha/=0.55; } };
  wood([[0,-h/k-7,0,4]],2.6); wood([[-9,-h/k*0.8,-19,f/k],[9,-h/k*0.8,19,f/k]],2.6);
  c.drawImage(im,x-w/2,y-h,w,h); wood([[-BAND.w*0.46,1.2,BAND.w*0.46,1.2]],2.8); c.restore(); }
const bandEnts=cam=>G.area!=='church'?[]:[{y:BAND.base,o:BAND,f:()=>drawBand(b,BAND.x-cam.x,BAND.y-cam.y,1)}];
let bandN=0;
function lookBand(){ const W=LIFEW.band, S=G.story, met=(S.gateN||0)>0, who=(FOLK_BY_NAME['Sister Colette'].obj), here=placePeople(curPlace()).includes(who); let L;
  if(!here) L=met?W.aloneMet:W.alone;
  else if(!S.band){ L=(met?W.met:W.unmet).concat(W.asked); S.band=met?2:1; }
  else if(met&&S.band<2){ L=W.later; S.band=2; }
  else L=W.again[bandN++%W.again.length];
  if(here) metFolk(who.name);
  playStory(L.map(([w,text,face])=>w==='k'?{say:'kaitlyn',text,face}:{say:'npc',who,text,face})); story.band=true; }
/* the picture, big, over the view as they talk about it (drawStory) */
function drawBandBig(bottom){ const im=bandImg(); if(!im||!story.band||story.i<0) return; const top=16, room=bottom-talkLay().h-26-top, r=im.naturalHeight/im.naturalWidth, w=Math.min(LW-44,room/r), h=w*r, q=clamp((story.bandT=(story.bandT||0)+16)/260,0,1), y=top+(room-h)/2;
  m.save(); m.scale(SC,SC); m.globalAlpha=q; m.imageSmoothingEnabled=true; m.imageSmoothingQuality='high'; m.shadowColor='rgba(0,0,0,.6)'; m.shadowBlur=18; m.drawImage(im,(LW-w)/2,y,w,h); m.restore(); }

/* ---------- the bubbles ----------
   drawn over everything, in screen px: a small scribble, or the words when Kaitlyn's near enough to hear them */
const lifeSay=k=>{ const L=LIFEW.acts[k]||[k]; return L[Math.floor(Math.random()*L.length)]; };
const lifeHears=(x,y)=>Math.hypot(G.player.x-x,G.player.y+9-y)<LIFE_EAR;
function lifeBubbles(cam){ if(LIFE_PUFF.length) drawPuffs(cam);
  const K=LIFE.talk; if(K&&K.n>=0&&K.who&&K.t>120&&!K.a.rt.path) lifeBubble(cam,K.who.obj,K,lifeHears((K.a.rt.x+K.b.rt.x)/2,(K.a.rt.y+K.b.rt.y)/2),K.c.d);
  for(const F of FOLK_PEOPLE){ const rt=F.rt; if(rt.act&&rt.actA&&rt.actA.say&&lifeIn(F)&&G.t-rt.actT>(rt.actA.sayAt||0)){ if(!rt.sayK||rt.sayK.t0!==rt.actT) rt.sayK={t0:rt.actT,text:lifeSay(rt.actA.say),rows:null}; lifeBubble(cam,F.obj,rt.sayK,lifeHears(rt.x,rt.y),'...'); } } }
function lifeBubble(cam,p,K,hear,d){
  const k=placeKait(p.y)/WORLD_ZOOM, up=bubbleOver(p)?22*k:0, x=(p.x-cam.x)*ZV, y=(p.y-cam.y-folkTall(p)*k-7-up)*ZV; if(x<-20||x>SCR_W+20||y<-10||y>VIEW_H+40) return;
  const q=clamp((G.t-K.t0)/150,0,1), fs=WIDE?wpx(8.6):21;
  if(!hear){ m.save(); m.globalAlpha=q; lifeBox(x,y,26,17,x); T(d||'...',x,y-8,WIDE?wpx(9.5):24,'#4a4468','center',true); m.restore(); return; }
  if(!K.rows||K.fs!==fs||K.tx!==TEXT_SIZE){ K.rows=wrapLines(K.text,fs,WIDE?150:148); K.fs=fs; K.tx=TEXT_SIZE; K.w=Math.max(...K.rows.map(r=>TW(r,fs))); }
  const lh=(fontPx(fs)/SC)*1.28, w=K.w+14, h=K.rows.length*lh+8, beside=y<h+30, off=16*k*ZV+w/2+6, cx=clamp(beside?x+(x+off+w/2>SCR_W-4?-off:off):x,w/2+4,SCR_W-w/2-4), by=beside?Math.max(y+up*ZV+28*k*ZV,h+30):y;      /* (too near the top of the screen: beside their head instead) */
  m.save(); m.globalAlpha=q; lifeBox(cx,by,w,h,beside?null:clamp(x,cx-w/2+9,cx+w/2-9)); K.rows.forEach((r,i)=>T(r,cx,by-4-h+lh*(i+0.78)+3,fs,'#2c2840','center')); m.restore(); }
function lifeBox(x,y,w,h,tx){ m.save(); m.scale(SC,SC); m.lineJoin='round'; const top=y-4-h;
  m.beginPath(); m.roundRect(x-w/2,top,w,h,6); if(tx!=null){ m.moveTo(tx-4,y-4.4); m.lineTo(tx,y+1.5); m.lineTo(tx+4,y-4.4); m.closePath(); } m.strokeStyle='rgba(38,30,52,.85)'; m.lineWidth=2; m.stroke(); m.fillStyle='#fffdf6'; m.fill();
  if(tx!=null){ m.beginPath(); m.rect(tx-3.6,y-7,7.2,3); m.fill(); } m.restore(); }
/* to try it: a chat now, between any two here, or these two */
function lifeTest(a,b){ LIFE.said={}; LIFE.talk=null; const i=lifeChatPick(a,b); return i>=0&&lifeTalkStart(i)?LIFEW.chats[i].who.join(' & '):'no one free to talk here'; }
