/* ================================================================
   MORE FOR THE TOWNSFOLK TO SAY (the user, Dec 16, 2026)
   Added to FOLK_TALK (33-folk.js, which picks them: folkLines):
   - MORE_TALK: everyday lines, mostly for those who had few (Phil, Scooter, Sister Colette, Ginger,
     Gerald, Ruby), from the art folder's people/<Name>/<name> info.txt. Each as in FOLK_TALK: words,
     or {t, if, now, w (as likely as that many lines)}; a line in t can be Kaitlyn's
     ({say:'kaitlyn',text}) or a step ({run}: then it's the last thing that happens).
   - HEART_TALK: two or more for each heart (1 to 5) each of them can have for her. The talk box
     shows the hearts a line goes with (drawTalk, 16-story.js), and the first talk after a new
     heart is always one of that heart's.
   Ginger, Gerald and Ruby have all their talk here (hello and all; Ruby's at work: RUBY_LINES, 35-boutique.js).
   ================================================================ */
const inWear=(row,id)=>!!(G.style&&G.style.wear&&G.style.wear[row]===id);
const blackClothes=()=>!G.suit&&(typeof nbOn==='function'&&nbOn()&&!styleVal('nbdress',styleWear())||inWear('flannel','black')||inWear('shirt','black')||inWear('skirt','black')||inWear('boots','black')||inWear('legs','black'));

/* Someone asks her something, with answers to pick from (the ask window, kind 'folk': 14-daytime.js). q: title, sub (the
   window's words), answers [{name, say: their reply, a step or a list as in a talk}], none: their reply if she backs out */
function askFolk(who,q){ ask={idx:0,top:0,kind:'folk',q:{...q,who}}; padVec={x:0,y:0}; padId=null; btnHeld=false; G.scene='ask'; }
const folkAskChoices=()=>ask.q.answers.map(a=>({id:'folk',name:a.name,say:a.say}));
function folkAnswer(q,c){ const L=c?c.say:q.none;
  playStory((Array.isArray(L)?L:[L]).map(t=>typeof t==='string'?{say:'npc',who:q.who,text:t}:t.say||t.run||t.text===undefined?t:{say:'npc',who:q.who,...t})); }   /* (a step: {run}) */
/* Phil asks her to a game of chess: three answers, all of them no */
const CHESS_ANSWERS=[{name:"No thanks",say:"*nods slowly* Smart. I'd have had you in nine moves."},
  {name:"Not today",say:"\"Not today.\" That's what Doc said. In spring."},
  {name:"Not really",say:"*sly grin* Most honest answer I've had all week."}];
const askChess=who=>askFolk(who,{title:"A game of chess?",sub:"Phil already has the board out.",answers:CHESS_ANSWERS,none:"*shrugs* The board's not going anywhere."});

/* Chason, at five hearts, asks what she thinks of Sister Colette. (What she is stays a mystery: these are only guesses.) */
const kaitSays=text=>({say:'kaitlyn',text});
const COLETTE_ANSWERS=[
  {name:"Vampire",say:[kaitSays("Vampire."),"THANK you. She won't go near my garlic bread. My GARLIC BREAD, sis. People cry over that bread.",
    "...So I took garlic off the menu. All of it. Don't tell anyone why."]},
  {name:"Witch",say:[kaitSays("Witch."),"See, I wondered. I had one bowl of her soup and deadlifted four hundred pounds.",
    "There was a frog in it. He looked relaxed. ...I'd have another bowl."]},
  {name:"Goth chick",say:[kaitSays("Goth chick."),"Right. Yeah. Goth. That's the simple answer.",
    "So, hypothetically, do goth chicks like protein? Asking for a friend. The friend is also huge."]},
  {name:"Your future wife(?)",say:[kaitSays("Your future wife...?"),"WHAT? No! Who said that? Did SHE say that? What were her exact words?!",
    "...Forget it. I've got biscuits burning.",kaitSays("You're not baking anything."),
    "I have never skipped leg day in my life, sis, and my knees just went."]}];
const askColette=who=>askFolk(who,{title:"Sister Colette?",sub:"Chason is trying very hard to look casual.",answers:COLETTE_ANSWERS,none:"...Never mind. Forget I asked. Drink some water."});
const coletteHere=()=>placePeople(curPlace()).some(p=>p.name==='Sister Colette');

/* the Tipsy Toad's green chartreuse: a wonderful bottle at a wonderful price, and always sold out (TOWN_SHOPS.bar) */
const CHARTREUSE_OUT=["Sold out. I can never find it.","Sold out. I had a guy. He had a guy.","Sold out. I check every week. Every week.",
  "Sold out. Somewhere a monk is laughing at me.","Sold out. I only leave it up so I can look at it.","Sold out. ...Don't look at me like that. I'm sad too."];
let chartN=0;
const chartreuseRow=()=>({name:"Green Chartreuse",cost:40,now:true,priced:true,btn:"Buy  ·  40c",art:{icon:'chartreuse'},
  desc:"Monks make it from 130 herbs and flowers. Fully restores HP and MP.",
  buy:()=>{ const who=shop.who||FOLK_BY_NAME.Phil.obj, idx=shop.idx, top=shop.top; sfxAt('cant_do_that');          /* (he says so, and the menu comes back where it was) */
    playStory([{say:'npc',who,text:CHARTREUSE_OUT[(G.day+chartN++)%CHARTREUSE_OUT.length]},{run:()=>{ openTownShop('bar',who); shop.idx=idx; shop.top=top; }}]);
    return false; }});

/* ---------- Ginger, Gerald and Ruby ----------
   Ginger Vedder, about forty, runs the music shop and teaches: piano, violin, flute. Loves birds and flowers. Kind, shy, a
   little too serious. Her name's said with two hard Gs, and at three hearts she finally tells someone. Gerald Baker ("Old
   Jerry"), nearly twenty years older: Sweetbay's gardener, with a stand on the green and a cabin up Mount Smoky, who's
   taken up the drums. Each likes the other, and neither has said so. Ruby, twenty-five: clothes, hair and makeup; she
   dances, and watches the stars. She has her eye on Scooter, and Lil has hers on Phil: friends, mostly. */
const gingerHere=()=>placePeople(curPlace()).some(p=>p.name==='Ginger'), geraldHere=()=>placePeople(curPlace()).some(p=>p.name==='Gerald');
FOLK_TALK["Ginger"]={hello:()=>[G.area==='music'?"Oh. Hello. I'm Ginger. Welcome to the music shop."
      :"Oh. Hello. Ginger, from the music shop. I don't get out much.",
    "Sunshine's granddaughter, with the flute. I teach flute, if you ever want lessons. ...Good posture."],
  lines:[
    {t:"New sheet music comes in often. Hum if you like one.",if:()=>G.area==='music'},
    {t:"That piano is older than I am, and it's had fewer repairs.",if:()=>G.area==='music'},
    {t:"Phil plays when he thinks I'm in the back. I'm never in the back.",if:()=>G.area==='music'},
    {t:["A wren's nesting over that window. I moved my lessons to the other room.","She's a little sharp. She's trying."],if:()=>G.area==='music'&&season()==='spring',w:2},
    {t:["Fresh flowers on my counter every Tuesday. No one's said who.","I haven't asked. What if he stops?"],if:()=>G.area==='music',w:2},
    {t:["Gerald asked me to teach him to read a drum part. I said yes.","Then I stood in the back for a minute."],if:()=>G.area==='music',w:2},
    {t:"I like the company. At a little distance.",if:atBar},
    {t:"I was counting the ceiling beams. It's easier than talking. ...Thank you for talking.",if:atBar},
    {t:"Phil played the old piano last night. Now everyone wants a song. He just grins.",if:atBar},
    {t:"The frog on the sign is singing a low G. Nobody believes me.",if:atBar},
    {t:["Gerald taps the table when he's thinking. Four-four, a little behind.","I'm not listening. I only noticed."],if:()=>atBar()&&geraldHere(),w:4},
    "Practice slow. Fast is only slow that's had its breakfast.",
    "Breathe to the end of the phrase. A flute's a river you hold in your hands.",
    "Press wildflowers in a waltz. Never a march. Marches bruise them.",
    "Scooter traded me a song for a set of strings. The song was about not having any strings.",
    "If your high notes squeak, relax your jaw. If they still squeak, relax your jaw harder.",
    "Everyone here hums when they think they're alone. Cap'n's is a lullaby.",
    "No puffballs, please. One sneeze and I'm down a choir.",
    "A wrong note played with confidence is called a jazz note.",
    ["A mockingbird on my roof knows eleven songs. He learned four of them from my students.","With the mistakes."],
    "A rest isn't a break. It's quiet on purpose. I'm very good at those.",
    ["Was I frowning? I was counting.","...I do that."],
    "Someone told me a joke last week. I laughed this morning. It was a good one.",
    "Six students. Five want the drums. I don't teach the drums.",
    "Chickadees say their own name and not much else. It must save so much time.",
    {t:"Hear the roof? Today's rain is in three-four.",if:rainy},
    {t:"Spring. Everything out there is tuning up.",if:()=>season()==='spring'},
    {t:"Summer swells the wood. Every guitar goes sharp. Me too, a little.",if:()=>season()==='summer'},
    {t:"Fall is a cello. I won't be taking questions.",if:()=>season()==='fall'},
    {t:"Cold instruments sulk. Warm the flute in your coat first.",if:()=>season()==='winter'}]};
const geraldHome=()=>G.area==='mountain';
FOLK_TALK["Gerald"]={hello:()=>["Well, look here! Sunshine's grandbaby. Gerald Baker. Folks call me Old Jerry, and I let 'em.",
    atWork('Gerald')?"I sell seeds, I buy what you grow, and I give advice. The advice is free. Some of it's even true."
      :"I've got the stand on the green in town. I sell seeds, I buy what you grow, and I give advice. Some of it's even true."],
  lines:[
    {t:"The mountain path is north of your garden, you know. My cabin's up it. Can't miss it. Just follow the drums.",if:()=>!atBar()&&!geraldHome()},
    {t:"Mushrooms come up in the fall. The good ones are orange.",if:()=>!atBar()},
    {t:"Seeds in the front, tomatoes in the middle, advice in the back. Don't squeeze the tomatoes.",if:()=>atWork('Gerald')},
    {t:"I buy what you grow, and I eat some before I can sell it. That's called quality control.",if:()=>atWork('Gerald')},
    {t:["Ginger keeps a metronome in her shop window. I walk by and set my watch to it.","It's not on my way. I just do."],if:()=>atWork('Gerald'),w:2},
    {t:["That's my place behind me. One stove, one bed, one drum kit.","The bears have stopped coming by."],if:geraldHome,w:3},
    {t:"Up with the birds! I play 'em a little something on the snare. They've started leaving early.",if:()=>geraldHome()&&morning(),now:true},
    {t:"Hear that creek? Never once sped up on me. Best timekeeper in the county.",if:geraldHome,w:3},
    {t:"I painted my front room white and hung up black curtains. Couldn't tell you why. Felt like a song.",if:geraldHome,w:2},
    {t:["Did I ever tell you about the summer my tomatoes grew as big as pumpkins?","...No? Well, neither did they. But it's a good story."],if:atBar},
    {t:["One night at the Toad, Scooter had himself a couple drinks. Leaned over and confessed to me that he thinks I'm the best drummer alive!",kaitSays("That's Rich, Buddy.")],if:()=>G.story.met&&G.story.met.Scooter,w:2},      /* (Buddy Rich: the user, Dec 24) */
    {t:"One mead for me. Any more and I start telling the truth, and nobody wants that.",if:atBar},
    {t:"Phil there asked me how I've lived so long. I said, \"I never ordered the special.\"",if:atBar},
    {t:"That frog on the sign's got the right idea. If I ever get up the nerve to play a solo in here, I'm calling it \"Toad.\"",if:atBar,w:2},
    {t:["I always sit on this side. Better light.","...It's got nothing to do with who else sits on this side."],if:()=>atBar()&&gingerHere(),w:4},
    "Talk to your tomatoes. Compliments only. They hold a grudge.",
    "Plant by the moon, I always say. Then plant it all again by daylight, when you can see what you did.",
    "In my day a carrot was THIS long. Took two men and a mule.",
    "Worms are the best help you'll ever hire. They work all night and never once ask for lemonade.",
    "If it's wilting, water it. If it's drowning, don't. That's forty years of wisdom, no charge.",
    "Avocados. We never had those in my day. These kids and their technology...",
    "Pull a weed and two come to the funeral. Best bring snacks.",
    ["Can of beer, capful of dish soap, splash of mouthwash.","No, no. It's for the LAWN."],
    "Folks ask what I put on my roses. Tea. What kind? Whatever's left in the pot.",
    "The HOA says my cabin's the wrong color. It's LOGS.",
    ["I took up the drums last winter. Found a kit under a tarp at Lil's.","She had it filed under \"loud.\""],
    "Drumming's a lot like planting. Keep your rows even, and don't rush just because you're excited.",
    ["Did you know Ginger plays the piano, the violin AND the flute? That's three more than most people.","I play the snare. That's about half of one."],
    {t:"My left knee said it'd rain. My right knee said it wouldn't. Left's right; Doc agrees.",if:rainy},
    {t:"Get your seeds in early, I say. Then get the second lot in, after the pests have had the first.",if:()=>season()==='spring'},
    {t:["Hot enough to pop the corn on the stalk! I've seen it happen 'round here.","Cap'n brings a stick of butter in his pocket when he comes out here to fish, just in case. Always melts, but it don't seem to bother him."],if:()=>season()==='summer'},
    {t:"Squash, pumpkins, collards. Fall's when a garden finally says thank you.",if:()=>season()==='fall'},
    {t:"A little frost sweetens your collards. Does nothing for my knees.",if:()=>season()==='winter'}]};
const rubyWork=()=>atWork('Ruby');
FOLK_TALK["Ruby"]={hello:()=>rubyWork()?RUBY_HELLO:["...you got a boyfriend? That's okay. We can fix that.","I'm Ruby. Miss Ruby's Boutique, the house on the beach. Come and see me in the daytime, darling. Bring that hair."],
  lines:RUBY_LINES.map(t=>({t,if:rubyWork})).concat([
    {t:["Lie down. Look up. That one's Venus. That one's a shrimp boat.","Both gorgeous."],if:()=>G.area==='beach',now:true},
    {t:"No shoes, no shop, no plans. Just me and the tide. Dance with me, darling. ...Fine. Sway.",if:()=>G.area==='beach',w:2},
    {t:"People pay for sequins. Look at that water. Free sequins, every night, all the way out.",if:()=>G.area==='beach',w:2},
    {t:"I sew with the window open so I can hear the waves. Every hem I've ever done goes in and out a little.",if:()=>G.area==='beach',w:2},
    {t:"Dance first, drinks second, regrets never. Come ON, Phil, play something with hips.",if:atBar,now:true},
    {t:["He's playing that slow one again. I'm not looking at him. Am I looking at him?","How's my hair?"],if:atBar,w:3},
    {t:"Phil asked what I'm drinking. I said, \"Pink.\" He didn't even blink. That's a professional.",if:atBar,w:2},
    {t:"I danced with Chason once. It's like dancing with a very polite refrigerator.",if:atBar,w:2},
    "Your ends are thirsty, darling. Drink some water, and put some on your hair too.",
    "Rule one of makeup: blend. Rule two: blend again. There's no rule three. We're still blending.",
    "The fireflies were out over your garden last night. Real glitter, and no cleanup.",
    "Silk scarves, henna, and one good skillet. That's everything I moved here with.",
    ["Scooter rhymed \"Ruby\" with \"moo-bee\" last week. That isn't a word.","But I'm still humming that tune."],
    ["Lil and I are getting along this week. She only told me once that my skirt looks like a curtain.","...It was a curtain. A fabulously upcycled one."],
    "Lil says \"sequins aren't a category.\" Girl has a whole shelf of doorknobs...",
    "Lil's got her eye on the bartender. Good. She can keep it there.",
    "Ginger has cheekbones a painter would weep over, and she hides them behind a music stand. One day, darling. One day.",
    "Sister Colette's eyeliner has never once smudged. I asked her how. She said, \"Discipline.\" I got chills.",
    {t:"Rain. I'm not frizzing, I'm expanding.",if:rainy},
    {t:"Spring is when people remember they have ankles.",if:()=>season()==='spring'},
    {t:"Summer! Linen, darling. If it wrinkles, it's working.",if:()=>season()==='summer'},
    {t:["Raisin Hell's coming up. Lil does the drinks, I do the hair, and Sister Colette outlasts every one of us.","The amount she can drink is inhuman."],if:()=>season()==='fall',w:2},
    {t:"It's freezing, and I'm wearing sandals. Fashion isn't a season.",if:()=>season()==='winter'}])};

/* ---------- everyday lines for the rest ---------- */
const MORE_TALK={
  "Lil":[
    ["Gerald bought a whole drum kit off me. He was carrying it out when Ginger walked by.","He dropped a cymbal on his foot and said, \"Afternoon.\""],
    "Ruby told me my hat has \"potential.\" POTENTIAL. It's a finished hat.",
    {t:["Ruby and I are fine. We're great, even.","She wore MY shade of blue to the Toad on Songday, but we're fine."],hearts:1},
    {t:["Nobody's ever outlasted Sister Colette at Raisin Hell. Chason tried.","He woke up in the bell tower, with a mysterious scar over his spleen. Doc said it's fine, you don't really need a spleen."],if:()=>season()==='fall',w:2},
    "Marigolds around your tomatoes keep the bugs off. Also they're orange, and orange is a top-three color. I have a list.",
    "Somebody donated a whole box of left gloves. Just lefts. I've been looking at people's hands funny ever since.",
    {t:"You know what they say. If it's not labeled, it's chaos. I say that. I'm who says it.",if:()=>atWork('Lil')}],
  "Chason":[
    ["Ginger came in the other day and barely picked at her food. I told her she eats like a bird.","She said, \"Nuthatch.\" No further explanation."],
    "People think the secret ingredient's love. It's butter. Love is how much butter.",
    ["\"Call me Ishmael.\" Great opening line. Mine's \"You hungry?\" Gets right to the point."],
    {t:"Sit anywhere. Not there, that chair's on rest day.",if:()=>atWork('Chason')}],
  "Cap'n":[
    "You can tell a fish's age by its ear bones. You can tell mine by my knees. Listen. *crunch* Hear that? Forty-two.",
    "I don't get seasick. I get landsick. This floor's way too still.",
    {t:"New bait's in! Don't breathe through your nose by the second shelf. Or the third.",if:()=>atWork("Cap'n")}],
  "Doc":[
    "Did you know your ears never stop growing? Cap'n's are right on schedule.",
    "I once found a whole marble in a man's nose, and a half marble in a child's nose.",
    {t:["Could you hand me Sister Colette's chart? It's the one with a drawing of a bat on it.", "She drew it. I've left it in. It's very good."],if:()=>G.area==='clinic'}],
  "Phil":[
    {t:["Gerald's voice drops half a step when Ginger walks in. I checked it against the piano."],if:atBar},
    {t:["If Ginger ever marries Gerald, I'm buying her a drum kit.","...Nobody ever gets that one."],hearts:2},
    "Banana peppers. Most underrated topping on a pizza. I'll die on that hill. It's a small hill. Nobody else is on it.",
    ["See these glasses? My doctor says my corrected vision's the best he's ever managed. Twenty-ten.","I can read the label on that bottle from here. I can also see that you don't believe me."],
    ["Lil's dog is so stupid. She barked at a spoon yesterday. For ten minutes.","...Bella hasn't been by today, has she? Not that I'm looking."],
    "Crab. The foulest of meats. It's a bug that learned to swim, and people dip it in butter.",
    "Cap'n's a cool guy. Good stories. I just like him better when I'm upwind.",
    ["Radiologists. They sit in a dark room all day, never see a patient, and end every sentence with \"clinical correlation recommended.\"","But not Dr. Mick Sleepy. He's the only one you can trust."],
    ["My football team's so bad this year, they lost on their week off.","...I'll be watching Sunday. I always do."],
    ["Lil says people should call us \"Phil and Lil.\" Like the twins in that cartoon with the babies.","...I don't think that's the comparison she was going for."],
    {t:["You play chess? I've got a board.","Want to play?",{run:()=>askChess(FOLK_BY_NAME.Phil.obj)}],if:()=>!atBar(),w:3},
    {t:["Ever had green chartreuse? Monks make it. A hundred and thirty plants in one bottle. Puts you right back together.","I put it on the menu and everything. ...I can never find it."],if:atBar,w:2},
    {t:"There's an art to a good pour. Tilt, wait, don't talk. That last part's most of it.",if:atBar},
    {t:["Ruby asked me for \"something fun.\" I gave her a pink lemonade with an umbrella in it.","She loved it and acted tipsy all night."],if:atBar},
    {t:"Pond hockey's the only good thing about January. That, and nobody goes fishing.",if:()=>season()==='winter'}],
  "Scooter":[
    ["Gerald asked me to jam. Him on drums, me on dobro, Miss Ginger on the fiddle.","He hit that cymbal, looked at her, and forgot to hit anything else."],
    "Miss Ruby waved at me yesterday. Or she was dryin' her nails. Either way, I waved back for about a minute.",
    "I tried a real job once. Lasted till lunch. It was a real good lunch, though.",
    ["HOA says you can't hang a hammock on a public lamp post.","So I hung it on two."],
    "You ever notice them pigeons nod along when I play? That's what you call a fan base.",
    ["Can you think of a lyric that rhymes with \"Sweetbay\"?","Cap'n suggested \"feetplay.\" So I'm still asking around."],
    "Sister Colette let me play in the church once. Afterward she said, \"...Louder.\" Best review I ever got.",
    "They say money can't buy happiness. I wouldn't know, unless you put more in my jar.",
    {t:"I don't drink all that much, darlin'. I spill half of it.",if:atBar},
    {t:"Mornin'! Well, it's mornin' to me. Anything before supper is.",if:()=>G.area==='town'&&G.clock<15*60},
    {t:"Summer nights are made for porches. I ain't got one, so I use everybody's.",if:()=>season()==='summer'}],
  "Sister Colette":[
    {t:["\"Raisin Hell.\" Lil and Ruby are always done by 2 AM.","...I'm usually just getting warmed up."],if:()=>season()==='fall',w:2},
    "Gerald came in to light a candle. He was in there an hour. He was just practicing a name.",
    "...",
    "People see me and assume that I worship the Dark Lord. I mean, the devil.",
    ["Hcruhc eht ot emoclew.","...excuse me. I meant, welcome to the church."],
    ["This tattoo? The rose with the thorns. That's for my mother.","The thorns part. The rose is just to be pretty."],
    ["The candle tattoo on my wrist is for whoever I'm praying for that day.","Today it's Cap'n. His feet, specifically."],
    ["The skull tattoo says \"memento mori.\" It means \"remember that you'll die.\"","The cupcake under it was a dare. ...I stand by the cupcake."],
    "Scooter asked if I take requests. I said I only take confessions. He's been very quiet since.",
    ["The bats live in the bell tower. I didn't name them.", "...Their names are Ozzy and Dio."],
    /* (a witch? a vampire? neither? she never says: the user, Dec 16) */
    ["Garlic bread? No. I can't.","...It's a stomach thing. Nothing more."],
    ["I went to Ruby's beach boutique once. She sells a shirt that I thought looked nice in black.","I tried it on, but I think her changing room mirror was malfunctioning."],
    ["I've been at this church a long time.","...How long? What year is it?"],
    "You can come in. You don't have to be invited.",
    ["I swear I left my broom by the door.","If you see it, tell me which way it was headed."],
    "The cauldron? It bubbles like that because it's soup. The frog is just visiting.",
    [{text:"The crows bring me the news. ...What? It's a small town. Everyone has a source.",sfx:'crows'}],
    ["I said a few words over your garden last night.","Don't worry about which words. Your beets will be enormous."],
    {t:"The sun and I have an understanding. I stay in here, and it stays out there.",if:()=>G.clock<18*60&&G.area==='church',w:2},
    {t:"Full moon soon. I'll be busy. Don't come by...or do. Bring a candle and don't ask questions.",if:()=>G.clock>=18*60,w:2},
    {t:["Chason always asks how I'd like my steak. Bloody, I say.","He serves it to me rare, but...these steaks have all clearly been bled."],if:()=>G.area==='cafe',w:3},
    {t:"Doc couldn't find my pulse. He said it's \"probably the equipment.\" But it seemed like he was just using his fingers.",if:()=>G.area==='clinic',w:4},
    {t:["Hi, Sister Colette. What are you doing here?"].map(text=>({say:'kaitlyn',text})).concat(["...I have diabetes.",{say:'kaitlyn',text:"...Oh..."},
        "And I need an MRI of the pancreas, apparently. Doc said he couldn't see anything on the last one due to artifacts, and recommended follow-up imaging. Again."]),if:()=>G.area==='clinic',now:true},
    {t:"The waiting chairs creak when you breathe. I like it. It's like sitting in a haunted house.",if:()=>G.area==='clinic',w:4},
    {t:["Doc apologized to me eleven times while finding a vein. I was comforting HIM by the end.","As he wept upon my shoulder, I noticed he has a very nice external jugular on the left. Don't you agree?"],if:()=>G.area==='clinic',w:4},
    {t:"...Your hair. It's black now. It suits you. Don't let anyone talk you out of it.",if:()=>inWear('hair','black'),w:5},
    {t:"Black clothes. Finally, somebody in this town with taste. I like the new you.",if:blackClothes,w:5},
    {t:"Black hair and black clothes? ...Do you want to start a band? I play the bass and the theremin.",if:()=>inWear('hair','black')&&blackClothes(),w:4},
    {t:[{text:"I like the evenings out here. The bells, the crows. Yes, even you two, Phobos and Deimos.",sfx:'crows'}],if:()=>G.area==='square'}],
  "Bella":[
    "*barks at the fountain. The fountain does not back down.*",
    "*carefully carries a single leaf across the plaza and will not say why*"]
};

/* ---------- by how well they know her: two or more a heart ---------- */
/* (once: said the first chance there is, and only once (folkLines); then the same talk may come up again like any other) */
const COLETTE_ASK=["Sis...what do you think about Sister Colette?",{run:()=>askColette(FOLK_BY_NAME.Chason.obj)}];
const GOTH_LOOK=["Sis...I see you're changing up your style, but I don't think the goth look really suits you.","There's only one lady who...never mind."];
MORE_TALK.Chason=(MORE_TALK.Chason||[]).concat([
  /* (when she wears something black: the first is the user's own) */
  {t:GOTH_LOOK,if:blackClothes,now:true,once:'goth'},
  {t:GOTH_LOOK,if:blackClothes,w:3},
  {t:["All black again, huh? It's a strong look. On some people.","On one person. I'm not naming names."],if:blackClothes,w:3},
  {t:["Whoa. Saw the black out of the corner of my eye and stood up REAL straight.","...Oh. It's you. Hey, sis. At ease, shoulders."],if:()=>blackClothes()&&!coletteHere(),w:3},
  {t:["They say black is slimming. We don't do slimming here, sis. We do BULKING.","Sit down. I'm making you a sandwich."],if:()=>blackClothes()&&atWork('Chason'),w:3},
  {t:["Where'd you get the black stuff? Asking for no reason.","Do they have it in XXXL? Also for no reason."],if:blackClothes,w:3},
  {t:COLETTE_ASK,if:()=>!coletteHere(),hearts:5,now:true,once:'colette'},
  {t:COLETTE_ASK,if:()=>!coletteHere(),hearts:5,w:2}]);
MORE_TALK.Ginger=[
  {t:["Can I tell you something? It's about my name.","It's said \"Ghin-gher.\" Two hard Gs. Like \"gig.\" Not like the root.",
    kaitSays("Ghin-gher. ...Wait. So the whole town's been saying it wrong?"),
    "For eleven years. It's on the sign. Then it was too late to say.",
    "You don't have to say it that way. I wanted one person to know."],hearts:3,now:true,once:'hardg'}];
/* Ruby, at three hearts, once: whose name that is in Scooter's song "Dreaming Awake" (the user, Dec 31) */
const BRITTANY_ANSWERS=[
  {name:"His girlfriend",say:["A girlfriend. Well! Good for him. ...He's got one shirt, darling. Where would she hang hers?",{text:"Whoever she really is, she sounds like a lucky girl.",face:'ruby-sad'}]},
  {name:"An ex",say:["An ex! Yes. That's very sad. For him.",{text:"...How ex, do you think? A year? Ten years?",face:'ruby-happy'}]},
  {name:"Maybe he's singing about you",say:[{text:"Me? Darling, my name's on the SIGN.",face:'ruby-blush'},{text:"...But he could have changed it. People do that, in songs. So nobody knows.",face:'ruby-blush'},{text:"Don't look at me. Look at a scarf.",face:'ruby-blush'}]}];
MORE_TALK.Ruby=(MORE_TALK.Ruby||[]).concat([{t:["In one of Scooter's songs, he sings about \"my Brittany.\"","Who do you think she might be?",{run:()=>askFolk(FOLK_BY_NAME.Ruby.obj,{title:"Who's Brittany?",sub:"Ruby is folding the same scarf again.",answers:BRITTANY_ANSWERS,none:{text:"Whoever she is, she sounds like a lucky girl.",face:'ruby-sad'}})}],hearts:3,once:'brittany',now:true}]);
const HEART_TALK={
  "Lil":{
    1:["I priced a teacup for you. Two coins. For anyone else it's six. Don't make it weird.",
       "Want a real gardening secret? Coffee grounds around the blueberries. I learned that one from spilling."],
    2:["I set a watering can aside for you. The spout leaks a little. So do I, at weddings.",
       ["I only lost my temper once today. ONE time.","Cap'n asked what the weird smell was around my stall. As if he couldn't see the stink lines emanating off his own feet."]],
    3:[["My mom kept everything in piles. You'd lose a shoe for a year.","So I label things. It was never really about the spoons."],
       "Bella sleeps on those gloves you left here. I tried to take them back. She growled. They're hers now."],
    4:[["I was about to yell at a customer, and I thought, \"What would Kaitlyn do?\"","You'd have played him a song. So I just threw him out. I'm working on it."],
       "If I ever got a flat tire, you're who I'd call. I don't have a car. But still."],
    5:[["I've never let anyone rearrange the stall. Not once.","...but you can move something. ONE thing. I'll hold your hand the whole time."],
       ["If I ever leave Raisin Brands to somebody, it's you and Bella. She gets the tennis balls.","You get the system. Guard it with your life."]]},
  "Chason":{
    1:["I'm putting you down for second helpings. Permanently. It's on the chalkboard.",
       "Nice form with that watering can. Straight back, bend at the knees. Respect."],
    2:[["Try this sauce. No, don't tell me what's in it. Tell me how it makes you FEEL.","...\"Good\" is not a feeling, sis."],
       "Thoreau lived in the woods for two years on beans. Beans, sis! You'd have at least brought the man a squash."],
    3:[["My mom taught me to cook. Tiny lady. She could flip a cast iron skillet one-handed.","That's who I'm trying to be as strong as."],
       "I saved you the corner piece, and melted some extra cheese on top."],
    4:[["There's a little card on that table, even on our busiest day. It says \"Reserved for Little Sis.\"","I've turned the HOA President away from it twice."],
       ["I wrote you a training plan. Day one, eat. Day two, eat. Day three, eat and do some kicks.","You're already carrying a whole garden. I just want you fed."]],
    5:[["\"No man is an island.\" John Donne. Good line, but we'll prove him wrong.","With you as my spotter, I can get as huge as the continent."],
       ["First week I opened this place, I had three customers. One was a seagull.","Now I look up and you're at the counter, and it feels like it was always gonna work out."]]},
  "Cap'n":{
    1:["You can have a cast off my spot by the reeds. I don't share that spot. I barely share soap.",
       "Kept a fish head back for you. For soup. Or for company. It's got a nice face."],
    2:[["Tip from the Cap'n: when the fish goes fast, you go slow.","Works on fish, storms, and Lil."],
       "I told a gull all about you. He was real impressed. Then he took my sandwich."],
    3:[["Biggest fish I ever hooked? So there I was...","Summer on the beach, the 4th. I was 28 years old. I'd been chumming all evening, and then I seen 'im comin'.","Great. White. Shark. For real.","I was fishing with a whole baby dolphin, and he devoured it like it was nothing. Must have been pushing twenty-five hundred pounds.","Had him right there. I let him go.","...Fine. He let ME go. And I was lucky to make it out alive. *shiver*","He's probably still out there somewhere, even bigger and meaner.","In my mind, I call him \"Chumgrinder.\" I named the shop after him, not the other way around.","Now I call the 4th of summer Fin Dependence Day. And I stay inside."],
       "I washed my feet for you. Well, I stood in the surf a minute. In a pretty clean spot."],
    4:[["This was my dad's compass. It doesn't point north anymore. Points sort of at lunch...which conveniently can be found anywhere.","You ever feel lost, you come and borrow it, hear?"],
       ["Somebody asked me who's the best angler in Sweetbay. Without thinking, I said you.","Then I had to go and sit down and contemplate my life. Had a Captain's moment."]],
    5:[["I've eaten supper with a lot of crews. Most of 'em, you forget.","You pull up a crate any time, Kaitlyn. I'll even wipe it off."],
       ["I named my next boat after you. I haven't got her yet.","The Double Majorette. Pretty, stubborn, and smells a little like dirt. She'll never sink."]]},
  "Doc":{
    1:["I, um, cleaned the good stethoscope today. In case you came by. With a heart. Which you have.",
       "You're always so well hydrated. That's... I mean it as a compliment. It's one of the better things a person can be."],
    2:[["I practiced saying hello to you in the mirror this morning.","It went better in the mirror."],
       "I left a satsuma on my desk for you. Then I ate it. So I put out another one. I ate that too."],
    3:[["People think I sit in the dark because I don't like anyone.","It's only that pictures hold still. People are harder to read. You're... nearly legible."],
       "I made a chart of my week. The blue part is work. The small yellow part is when you visit."],
    4:[["I turned the clinic lights on today. All of them. For a whole hour.","It was awful. But I thought you might like it brighter."],
       ["I've read eleven thousand chest films. Normal heart, normal heart, normal heart.","Then you walk in, and mine does something I'd want to follow up in six weeks."]],
    5:[["I have a finding to report. It looks chronic. No treatment recommended.","It's happiness. Mild. I'll keep monitoring it."],
       ["I set an alarm so I'd be awake in the daytime. To talk to you.","...Is it daytime now? I've lost track. But I'm awake."],
       ["Kaitlyn...would you...want to go out some time?","I know I'm awkward. But radiologists make a lot of money. I can...pay you?"]]},
  "Phil":{
    1:["I had your usual poured before you walked in. You don't have a usual. You do now.",
       "You tip like somebody who's worked for a living. I noticed."],
    2:[["You're a good listener. Dangerous thing, around here.","People start telling you about their feet. Well. Cap'n does."],
       "I was going to make a joke about your flute. Then I heard you play it. So now I've got nothing."],
    3:[["Want to know how I can do everything? I get bored. I learn a thing. Then I get bored again.","This town's the first place I haven't got bored of."],
       ["Lil thinks I haven't noticed the lemons. Or the lipstick.",{text:"I notice. I'm just waiting for the right night. ...Don't say anything.",face:'phil-thinking-of-lil'}]],
    4:[["I let Bella in once. Just once. It was raining.","She fell asleep on my foot, and I didn't move for two hours. If you tell Lil, I'll deny it."],
       "I came up with a drink and named it after you. Honey, lemon, a little fire at the end. It's not on the menu. You have to be you."],
    5:[["I've got a lot of regulars. I don't have a lot of friends.","You're not a regular."],
       ["If this place ever burns down, I'm saving the good bottle, the piano, and you. In that order.","...Fine. First the bottle, then we'll carry the piano out together."]]},
  "Ginger":{
    1:["I wrote your name on the good music stand. In pencil. We'll see about ink.",
       "You've been practicing. Your left hand's stopped arguing with your right."],
    2:["I put a ribbon at your favorite page. You always play it twice.",
       ["Chason called me \"sis.\" He calls you that too?","Then we're sisters. And Colette. She's a \"sister.\" ...That was a joke."]],
    3:[["I was going to be famous. Big hall, velvet curtains. I had the dress.","Then I taught one child here one song, and missed the train.","...That child was Scooter. I should have been famous."],
       "Your grandmother couldn't play a thing. Her humming was as pretty as birdsong. I miss it."],
    4:[["I found a page of music inside the old piano. No title, no name.","It's for flute. I think it's been waiting for you."],
       ["When you play in your garden at night, I open my window.","The owls listen too. Good company."]],
    5:[["I went over your name in ink today.","It's your music stand now."],
       ["I wrote my name in a margin yesterday. With a different last name.","It looked like somebody who plays the drums. Or bakes gingerbread.","...Don't tell Gerald."]]},
  "Gerald":{
    1:["I'd let you borrow my good hoe. I know you'd take care of it.",
       "You weed like you mean it. That's rare in a young'un."],
    2:[["I told Lil I once grew a radish as big as my head. She laughed. You didn't.","I appreciate that. My head ain't so big as it used to be."],
       "I've got a jar of seeds with no label. Been scared to plant 'em for thirty years. Might be about time."],
    3:[["I've got tulips out front of the cabin. Sixty-one of 'em, from my mama's bulbs. I count them every spring.","Sixty-two, this year. I think she's showing off."],
       "Your grandmother beat me at the Harvest Fair nine years running, and smiled the whole time. I miss that ol' biddy."],
    4:[["I was fixing to quit, you know. Let the beds go to grass. What's an old man need with a garden?","Then you moved in and started making a racket with that flute. Everything perked up. Me included."],
       ["Ginger told me how her name's really said. All these years, and I'd had it wrong.","I've been practicing on the trail. The whole mountain's heard me get it right. She hasn't, yet."]],
    5:[["I planted that jar of old seeds.","Daisies. Thirty years, and it's plain old daisies. Prettiest things I ever grew. I wanted you to hear it first."],
       ["Suppose a fella's got near twenty years on a lady. Suppose he'd like to ask her to supper anyhow.","...You can quit grinning. I said SUPPOSE."],
       ["If I get to heaven and there's no garden, I'm turning right around.","You leave the gate open for me, hear?"]]},
  "Ruby":{
    1:["You've got color instincts, darling. Raw ones. Like a magpie.",
       "I saved you the good hanger. The padded one. I don't do that."],
    2:[["Lil asked who does my hair. I said I do. She said, \"Hm.\"","What the heck is \"hm\"?"],
       ["I read your stars. You're going to meet somebody tall.","It might be a tree. The stars are vague."]],
    3:[["Everybody thinks I'm so sure of myself. I practice it. Every morning, in the mirror, with my coffee.","Some days the mirror believes it before I do."],
       ["Scooter wrote a song called \"Window Shopping.\" It's about a fella who walks past a shop six times a day.","I left him a new shirt on the lamp post. He thinks it's from the HOA."]],
    4:[["I was nineteen. Eleven dollars and a sewing machine. I slept on the beach the first week.","That's how I learned the stars. There wasn't anything else on."],
       "Come out some night when it's clear. I'll bring the blanket, you bring the flute, and the fireflies can do the lights."],
    5:[["I'm making you a dress. No, you can't see it. It's for the day something wonderful happens.","I don't know what yet. I'm just making sure you'll be dressed for it."],
       ["I always wanted a sister to do hair with.","Then you walked in with dirt on your nose and a twig behind your ear, and I thought, oh. There she is."]]},
  "Scooter":{
    1:["Third stone from the fountain's loose. That's where I keep my lucky pick, and half a biscuit. Now you know.",
       "When you walk by, I play a little faster. You got a real good walkin' tempo, darlin'."],
    2:[["I'll give you a rumor for free, just 'cause it's you.","...It's that I like havin' you around. It ain't much of a rumor."],
       "I taught one of your frogs to ribbit on the two and the four. You're welcome."],
    3:[["I ain't always been this cheerful. Slept in a barn one whole winter. Cold'll teach you a lot of sad songs.","Then I came back here, and folks fed me like I'd only been gone a day. Hard to write a sad one after that."],
       ["You think Miss Ruby'd go for a fella with one good shirt?","It's a REAL good shirt, though."]],
    4:[["I put your name in a song. It's hard, darlin'. Nothin' rhymes with Kaitlyn.","So I rhymed it with \"waitin'.\" You're gonna cry."],
       "HOA man asked me where you live. I told him the cave in the deep woods. He wrote it down."],
    5:[["This dobro's been to eleven towns and pawned in nine of 'em.","Ain't been pawned once since I got back. I figure that's how you know you're home."],
       ["You ever leave Sweetbay, I'm comin' too. I'll carry the bags and complain in four-part harmony.","Can't do four parts by myself. I'll just complain four times."]]},
  "Sister Colette":{
    1:[["You came back.", "...Good."],
       "You left your trowel on a pew. I sharpened it. It's a weapon now. You're welcome."],
    2:[["I lit the black candle for you this morning.", "Don't panic. That's a good thing. It's vanilla."],
       "I named a gargoyle after you. The one with the nice smile. It's an honor. Don't argue."],
    3:[["Mwahahaha! You fool!","Oh, hello there, Kaitlyn. I was just remembering a funny thing Doc said. He wasn't trying to be funny."],
       ["Chason said my boots were \"sick.\" So I told him his gold shoes looked like vomit."]],
    4:[["I don't really do hugs.","...That was your chance. You took too long."],
       "At night I pray for everyone here by name. You're near the top. Right after the ones who really need it. So, Cap'n and Scooter.",
       ["...apparently \"sick\" is a compliment. So I made Chason an obsidian santoku as penance for besmirching his shoes.","Here's its twin. Listen, you can hear his heartbeat. That rhythm...he's benching."]],
    5:[["You never flinched at me. Not even the first day. Well. A little.","But you looked at me like a person. I won't forget that."],
       ["I've got a spot picked out in the graveyard, under the willow. Nice view. There's room next to it.","...That's me saying we're best friends. Is that not how people say it?"],
       "Me and Doc? We both favor the darkness, but...no. I need a guy with muscles. Huge."]},
  "Bella":{
    1:[["*brings you half a stick. Keeps the better half.*"],
       "*sits on your foot. This is your foot's job now.*"],
    2:[["*rests her chin on your boot and sighs like she's had a very long day*"],
       "*spins in a circle, barks once, and waits for applause*"],
    3:[["*steals your glove, runs ten feet, and brings it back so you can do it all again*"],
       "*hears your flute case click and sits up straight, ears high*"],
    4:[["*digs up her oldest, smelliest, very best bone and sets it on your boot. She means it.*"],
       "*growls at a passing seagull on your behalf*"],
    5:[["*falls asleep against your leg. Her paws twitch. She's chasing something wonderful.*"],
       "*looks at you, tilts her head, and howls. It's nearly in tune with your flute.*"]}
};
/* The ravens (the user, Dec 19): Ginger's the only one who ever says so. Everyone else calls them crows, and nobody brings it up again. */
MORE_TALK.Ginger.push({t:["Everyone says crows. They're ravens, you know, the pair on the church.","...We don't get ravens here.",{say:'kaitlyn',face:'kaitlyn-questioning',text:"I thought it was just me."}],once:'ravens',if:()=>!!(G.story.met&&G.story.met['Sister Colette']),w:3});
/* Who voted for the HOA President? Nobody (the user, Dec 19). Once she's had the pleasure of meeting him; each says it once. */
{ const ask={say:'kaitlyn',face:'kaitlyn-questioning',text:"Who did you vote for, for HOA president?"}, met=()=>knowBeast('hoa');
  const V={'Lil':["Not HIM. Ugh. Who'd I vote for? Well... I didn't go to the meeting. I was washing Bella."],'Phil':["Wasn't me.","...I didn't go. Somebody has to run the bar while nobody goes to the meeting."],'Chason':["Not that guy, sis. Come on.","I mean, I didn't VOTE vote. The meeting was on leg day."],
    "Cap'n":["I'd sooner vote for the crab.","There was a meeting?"],'Scooter':["Wasn't me, darlin'. I ain't got an address to vote from."],'Gerald':["Not me. Never would.","...Missed the meeting. Tomatoes don't stake themselves."],'Ginger':["Not him. I had a lesson that evening."],
    'Doc':["I assumed someone else had. Voted. For someone else.","...I was asleep. It was at two in the afternoon."],'Ruby':["Honey, I vote with my feet. And my feet were at the beach."]};
  for(const n in V) (MORE_TALK[n]||(MORE_TALK[n]=[])).push({t:[ask].concat(V[n]),once:'vote-'+n,if:met,w:2});
  (MORE_TALK['Sister Colette']||(MORE_TALK['Sister Colette']=[])).push({t:[{...ask,text:"Who did you vote for, for president, last time?"},"Warren G. Har...","...oh. You mean the HOA. I haven't voted in... a while."],once:'vote-colette',if:met,w:2}); }
/* Big Bro's Backyard's challenges (67-backyard.js): after she's kicked the pads, beaten someone, or watched Sister Colette's turn */
{ const Y=()=>(G.lore&&G.lore.yard)||{}, won=n=>()=>!!(Y().won&&Y().won[n]), col=()=>!!Y().col, more=(n,l)=>(MORE_TALK[n]||(MORE_TALK[n]=[])).push(l);
  more('Chason',{t:["Anybody in town can step up in the Backyard, sis. I hold the pads, you two kick.","...Almost anybody."],if:()=>Y().n>0,w:2});
  more('Chason',{t:["I came down in somebody's hydrangeas. Took me an hour to walk back.","Sister Colette was already at the bistro when I got there. Finishing my lunch special."],if:col,once:'yard-col',w:4});
  more('Sister Colette',{t:["Chason left a fruit basket on the church steps. The card just says \"please.\""],if:col,w:3});
  more('Doc',{t:["The belt? I keep it in the film drawer. Filed under S, for \"stress.\""],if:won('Doc'),w:3});
  more('Phil',{t:"Nine kicks. I miscounted. It happens to the best eyes.",if:won('Phil'),w:2});
  more('Lil',{t:"I've relabeled Chason's pads. \"High,\" \"Body,\" \"Low,\" and \"Rematch.\"",if:won('Lil'),w:2});
  more('Ginger',{t:"I've been practicing my kicks against the metronome. It's winning.",if:won('Ginger'),w:2}); }
for(const n in MORE_TALK) FOLK_TALK[n].lines.push(...MORE_TALK[n]);
for(const n in HEART_TALK) for(const h in HEART_TALK[n]) FOLK_TALK[n].lines.push(...HEART_TALK[n][h].map(t=>({t,hearts:+h})));
