/* ================================================================
   MORE FOR THE TOWNSFOLK TO SAY (the user, Dec 16, 2026)
   Added to FOLK_TALK (33-folk.js, which picks them: folkLines):
   - MORE_TALK: everyday lines, mostly for those who had few (Phil, Scooter, Sister Colette, Rosa,
     Old Pete), from the art folder's people/<Name>/<name> info.txt. Each as in FOLK_TALK: words,
     or {t, if, now, w (as likely as that many lines)}; a line in t can be Kaitlyn's
     ({say:'kaitlyn',text}) or a step ({run}: then it's the last thing that happens).
   - HEART_TALK: two or more for each heart (1 to 5) each of them can have for her. The talk box
     shows the hearts a line goes with (drawTalk, 16-story.js), and the first talk after a new
     heart is always one of that heart's.
   Rosa and Old Pete, plain figures still, have their talk here too (hello and all). Ruby has no
   hearts yet: her lines are RUBY_LINES (35-boutique.js).
   ================================================================ */
const inWear=(row,id)=>!!(G.style&&G.style.wear&&G.style.wear[row]===id);
const blackClothes=()=>!G.suit&&(inWear('flannel','black')||inWear('shirt','black')||inWear('skirt','black')||inWear('boots','black')||inWear('legs','black'));

/* Someone asks her something, with answers to pick from (the ask window, kind 'folk': 14-daytime.js). q: title, sub (the
   window's words), answers [{name, say: their reply, a step or a list as in a talk}], none: their reply if she backs out */
function askFolk(who,q){ ask={idx:0,top:0,kind:'folk',q:{...q,who}}; padVec={x:0,y:0}; padId=null; btnHeld=false; G.scene='ask'; }
const folkAskChoices=()=>ask.q.answers.map(a=>({id:'folk',name:a.name,say:a.say}));
function folkAnswer(q,c){ const L=c?c.say:q.none;
  playStory((Array.isArray(L)?L:[L]).map(t=>typeof t==='string'?{say:'npc',who:q.who,text:t}:t.say||t.run?t:{say:'npc',who:q.who,...t})); }   /* (a step: {run}) */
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
const chartreuseRow=()=>({name:"Green Chartreuse",cost:40,now:true,art:{icon:'chartreuse'},
  desc:"Monks make it from 130 herbs and flowers. Fully restores HP and MP.",
  buy:()=>{ const who=shop.who||FOLK_BY_NAME.Phil.obj, idx=shop.idx, top=shop.top; sfx('cant_do_that');          /* (he says so, and the menu comes back where it was) */
    playStory([{say:'npc',who,text:CHARTREUSE_OUT[(G.day+chartN++)%CHARTREUSE_OUT.length]},{run:()=>{ openTownShop('bar',who); shop.idx=idx; shop.top=top; }}]);
    return false; }});

/* ---------- Rosa and Old Pete ---------- */
FOLK_TALK["Rosa"]={hello:()=>[G.area==='music'?"Welcome to the music shop! I'm Rosa. If it has strings, keys or a reed, I've got it, and I've probably fallen asleep next to it."
      :"Oh, hello! I'm Rosa, from the music shop. If it has strings, keys or a reed, I've got it.",
    "You're Sunshine's granddaughter, with the flute! Oh, we're going to get along."],
  lines:[
    {t:"New sheet music comes in all the time. Have a look, and hum if you like one.",if:()=>G.area==='music'},
    {t:"That piano is older than I am, and it's had fewer repairs.",if:()=>G.area==='music'},
    {t:"Phil plays when he thinks I'm in the back. I'm never in the back.",if:()=>G.area==='music'},
    {t:"Phil played the old piano last night. Nobody knew he could. Now everybody wants a song, and he just grins.",if:atBar},
    {t:"I'm off duty, so I'm only humming. ...All right, that's a lie. I'm composing.",if:atBar},
    {t:"The frog on the sign is singing a low G. I've always thought so. Nobody believes me.",if:atBar},
    "Practice slow. Fast is only slow that's had its breakfast.",
    "Breathe like the water does, all the way to the end of the phrase. A flute's a river you hold in your hands.",
    "Mountain flowers press beautifully between the pages of a waltz. Never a march. Marches bruise them.",
    "Scooter traded me a song for a set of strings. The song was about not having any strings.",
    "If your high notes squeak, relax your jaw. If they still squeak, call it jazz.",
    "Everybody in this town hums something when they think they're alone. Cap'n's is a lullaby.",
    "Please don't ever bring me a puffball. One sneeze and I'm down a whole choir.",
    "A wrong note played with confidence is called an arrangement.",
    {t:"Hear that on the roof? Today's rain is in three-four time.",if:rainy},
    {t:"Spring! Listen. Everything out there is tuning up.",if:()=>season()==='spring'},
    {t:"Summer's when the wood swells and every guitar goes sharp. Me too, a little.",if:()=>season()==='summer'},
    {t:"Fall is a cello. I won't be taking questions.",if:()=>season()==='fall'},
    {t:"Cold instruments sulk. Tuck the flute inside your coat a minute before you play.",if:()=>season()==='winter'}]};
FOLK_TALK["Old Pete"]={hello:["Well, look here! You're Sunshine's grandbaby. Old Pete. I've been gardening since before dirt was popular.",
    "You need advice, you ask me. Some of it's even true."],
  lines:[
    {t:"The mountain path is north of your garden, you know.",if:()=>!atBar()},
    {t:"Mushrooms come up in the fall. The good ones are orange.",if:()=>!atBar()},
    {t:["Did I ever tell you about the summer my tomatoes grew as big as pumpkins?","...No? Well, neither did they. But it's a good story."],if:atBar},
    {t:"One mead for me. Any more and I start telling the truth, and nobody wants that.",if:atBar},
    {t:"Phil there asked me how I've lived so long. I said, \"I never ordered the special.\"",if:atBar},
    "Talk to your tomatoes. Compliments only. They hold a grudge.",
    "Plant by the moon, I always say. Then plant it all again by daylight, when you can see what you did.",
    "In my day a carrot was THIS long. Took two men and a mule.",
    "Worms are the best help you'll ever hire. They work all night and never once ask for lemonade.",
    "If it's wilting, water it. If it's drowning, don't. That's forty years of wisdom, no charge.",
    "Avocados. We never had those in my day. A pear with a secret, that's all that is.",
    "Pull a weed and two come to the funeral. Best bring snacks.",
    "The HOA says my shed's the wrong color. It's RUST. Rust isn't a color, it's an achievement.",
    {t:"My left knee said it'd rain. My right knee said it wouldn't. Never trust the right one.",if:rainy},
    {t:"Get your seeds in early, I say. Then get the second lot in, after the pests have had the first.",if:()=>season()==='spring'},
    {t:"Hot enough to pop the corn on the stalk. I've seen it happen. I had butter with me.",if:()=>season()==='summer'},
    {t:"Squash, pumpkins, collards. Fall's when a garden finally says thank you.",if:()=>season()==='fall'},
    {t:"A little frost sweetens your collards. Does nothing for my knees.",if:()=>season()==='winter'}]};

/* ---------- everyday lines for the rest ---------- */
const MORE_TALK={
  "Lil":[
    "Marigolds around your tomatoes keep the bugs off. Also they're orange, and orange is a top-three color. I have a list.",
    "Somebody donated a whole box of left gloves. Just lefts. I've been looking at people's hands funny ever since.",
    {t:"You know what they say. If it's not labeled, it's chaos. I say that. I'm who says it.",if:()=>atWork('Lil')}],
  "Chason":[
    "People think the secret ingredient's love. It's butter. Love is how much butter.",
    ["\"Call me Ishmael.\" Best opening line ever written. Mine's \"You hungry?\"","Gets right to the point. Same amount of whales."],
    {t:"Sit anywhere. Not there, that chair's on rest day.",if:()=>atWork('Chason')}],
  "Cap'n":[
    "You can tell a fish's age by its ear bones. You can tell mine by my knees. Listen. *crunch* Hear that? Forty-two.",
    "I don't get seasick. I get landsick. This floor's way too still.",
    {t:"New bait's in! Don't breathe through your nose by the second shelf. Or the third.",if:()=>atWork("Cap'n")}],
  "Doc":[
    "Did you know your ears never stop growing? Cap'n's are right on schedule.",
    "I once found a whole marble in a man's nose, and half a marble in a child's nose.",
    {t:["Could you hand me Sister Colette's chart? It's the one with a drawing of a bat on it.", "She drew it. I've left it in. It's very good."],if:()=>G.area==='clinic'}],
  "Phil":[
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
    {t:"Somebody asked me for \"something fun.\" I gave them water and an umbrella. They loved it.",if:atBar},
    {t:"Pond hockey's the only good thing about January. That, and nobody goes fishing.",if:()=>season()==='winter'}],
  "Scooter":[
    "Miss Ruby waved at me yesterday. Or she was dryin' her nails. Either way, I waved back for about a minute.",
    "I tried a real job once. Lasted till lunch. It was a real good lunch, though.",
    ["HOA says you can't hang a hammock on a public lamp post.","So I hung it on two."],
    "You ever notice them pigeons nod along when I play? That's what you call a fan base.",
    "I'm writin' a song that rhymes with \"Sweetbay.\" So far I got \"wheat hay.\" It's a work in progress.",
    "Sister Colette let me play in the church once. Afterward she said, \"...Louder.\" Best review I ever got.",
    "They say money can't buy happiness. I wouldn't know, I only ever rented some.",
    {t:"I don't drink all that much, darlin'. I spill most of it.",if:atBar},
    {t:"Hush now, Phil's fixin' to smile. ...Nope. Gas.",if:atBar},
    {t:"Mornin'! Well, it's mornin' to me. Anything before supper is.",if:()=>G.area==='town'&&G.clock<15*60},
    {t:"Summer nights are made for porches. I ain't got one, so I use everybody's.",if:()=>season()==='summer'}],
  "Sister Colette":[
    "...",
    "People see me and assume that I worship the Dark Lord. I mean, the devil.",
    ["This tattoo? The rose with the thorns. That's for my grandmother.","The thorns part. The rose is just to be pretty."],
    ["The candle tattoo on my wrist is for whoever I'm praying for that day.","Today it's Cap'n. His feet, specifically."],
    ["The skull tattoo says \"memento mori.\" It means \"remember that you'll die.\"","The cupcake under it was a dare. ...I stand by the cupcake."],
    "Scooter asked if I take requests. I said I only take confessions. He's been very quiet since.",
    ["The bats live in the bell tower. I didn't name them.", "...Their names are Ozzy and Dio."],
    /* (a witch? a vampire? neither? she never says: the user, Dec 16) */
    ["Garlic bread? No. I can't.","...It's a stomach thing. Stop writing that down."],
    "There are no mirrors in the church. I'm not hiding anything. I just never saw the point.",
    ["I've been at this church a long time.","...How long? What year is it?"],
    ["You can come in. You don't have to be invited.", "...I usually do."],
    ["I swear I left my broom by the door.","If you see it go by, tell me which way it was headed."],
    "The cauldron? It bubbles like that because it's soup. The frog is just visiting.",
    [{text:"The crows bring me the news. ...What? It's a small town. Everyone has a source.",sfx:'crows'}],
    ["I said a few words over your garden last night.","Don't worry about which words. Your beets will be enormous."],
    {t:"The sun and I have an understanding. I stay in here, and it stays out there.",if:()=>G.clock<18*60&&G.area==='church',w:2},
    {t:"Full moon soon. I'll be busy. Don't come by...or do. Bring a candle and don't ask questions.",if:()=>G.clock>=18*60,w:2},
    {t:"Chason keeps asking if I'd like my steak cooked more. No. Less. ...Less than that.",if:()=>G.area==='cafe',w:3},
    {t:"Doc couldn't find my pulse. He said it's \"probably the equipment.\" Sure. Let's say that.",if:()=>G.area==='clinic',w:4},
    {t:["Hi, Sister Colette. What are you doing here?"].map(text=>({say:'kaitlyn',text})).concat(["...I have diabetes.",{say:'kaitlyn',text:"...Oh..."},
        "And I need an MRI of the pancreas, apparently. Doc said the last one was normal, but recommended follow-up imaging."]),if:()=>G.area==='clinic',now:true},
    {t:"The waiting chairs creak when you breathe. I like it. It's like sitting in a haunted house.",if:()=>G.area==='clinic',w:4},
    {t:"Doc apologized to me eleven times while finding a vein. I was comforting HIM by the end.",if:()=>G.area==='clinic',w:4},
    {t:"...Your hair. It's black now. It suits you. Don't let anyone talk you out of it.",if:()=>inWear('hair','black'),w:5},
    {t:"Black clothes. Finally, somebody in this town with taste. I like the new you.",if:blackClothes,w:5},
    {t:"Both the hair and the clothes? ...Do you want to start a band? I'm serious. Don't laugh.",if:()=>inWear('hair','black')&&blackClothes(),w:4},
    {t:[{text:"I like the evenings out here. The bells, the crows. The crows mostly.",sfx:'crows'}],if:()=>G.area==='square'}],
  "Bella":[
    "*barks at the fountain. The fountain does not back down.*",
    "*carefully carries a single leaf across the plaza and will not say why*"]
};

/* ---------- by how well they know her: two or more a heart ---------- */
/* (once: said the first chance there is, and only once (folkLines); then the same talk may come up again like any other) */
const COLETTE_ASK=["Sis...what do you think about Sister Colette?",{run:()=>askColette(FOLK_BY_NAME.Chason.obj)}];
const GOTH_LOOK=["Sis...I see you're changing up your style, but I don't think the goth look really suits you.","There's only one lady who...nevermind."];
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
const HEART_TALK={
  "Lil":{
    1:["I priced a teacup for you. Two coins. For anyone else it's six. Don't make it weird.",
       "Want a real gardening secret? Coffee grounds around the blueberries. I learned that one from spilling."],
    2:["I set a watering can aside for you. The spout leaks a little. So do I, at weddings.",
       ["I only lost my temper once today. ONE time.","Cap'n asked if I had anything that smelled better than he does. Everything, Cap'n. EVERYTHING."]],
    3:[["My mom kept everything in piles. You'd lose a shoe for a year.","So I label things. It was never really about the spoons."],
       "Bella sleeps on those gloves you left here. I tried to take them back. She growled. They're hers now."],
    4:[["I was about to yell at a customer, and I thought, \"What would Kaitlyn do?\"","You'd have played him a song. So I just threw him out. I'm working on it."],
       "If I ever got a flat tire, you're who I'd call. I don't have a car. But still."],
    5:[["I've never let anyone rearrange the stall. Not once.","...You can move ONE thing. The teapot. I'll hold your hand the whole time."],
       ["If I ever leave Raisin Brands to somebody, it's you and Bella. She gets the tennis balls.","You get the system. Guard it with your life."]]},
  "Chason":{
    1:["I'm putting you down for second helpings. Permanently. It's on the chalkboard.",
       "Nice form with that watering can. Straight back, bend at the knees. Respect."],
    2:[["Try this sauce. No, don't tell me what's in it. Tell me how it makes you FEEL.","...\"Good\" is not a feeling, sis."],
       "Thoreau lived in the woods for two years on beans. Beans, sis! You'd have at least brought the man a squash."],
    3:[["My mom taught me to cook. Tiny lady. She could flip a cast iron skillet one-handed.","That's who I'm trying to be as strong as."],
       "I saved you the corner piece. People have fought over the corner piece. In here. With forks."],
    4:[["There's a little card on that table, even on our busiest day. It says \"Reserved for Little Sis.\"","I've turned the HOA President away from it twice."],
       ["I wrote you a training plan. Day one, eat. Day two, eat. Day three, a short walk.","You're already carrying a whole garden. I just want you fed."]],
    5:[["\"No man is an island.\" John Donne. Great line. Terrible at geography.","What I'm saying is you're stuck with me, kiddo."],
       ["First week I opened this place, I had three customers. One was a seagull.","Now I look up and you're at the counter, and it feels like it was always gonna work out."]]},
  "Cap'n":{
    1:["You can have a cast off my spot by the reeds. I don't share that spot. I barely share soap.",
       "Kept a fish head back for you. For soup. Or for company. It's got a nice face."],
    2:[["Tip from the Cap'n: when the fish goes fast, you go slow.","Works on fish, storms, and Lil."],
       "I told a gull all about you. He was real impressed. Then he took my sandwich."],
    3:[["Biggest fish I ever hooked? Great white shark. Off the beach last summer, on the 4th. Had him right there.","I let him go. ...Fine. He let ME go. Don't spread it around."],
       "I washed my feet for you. Well, I stood in the surf a minute. It's the thought."],
    4:[["This was my dad's compass. It doesn't point north anymore. Points sort of at lunch.","You ever feel lost, you come and borrow it, hear?"],
       "Somebody asked me who's the best angler in Sweetbay. Without thinking, I said you. Then I had to go and sit down."],
    5:[["I've eaten supper with a lot of crews. Most of 'em, you forget.","You pull up a crate any time, Kaitlyn. I'll even wipe it off."],
       ["I named my next boat after you. I haven't got her yet.","The Kaitlyn. Pretty, stubborn, and smells a little like dirt. She'll never sink."]]},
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
       ["Kaitlyn...would you...want to be my girlfriend?","I know I'm awkward. But radiologists make a lot of money. I can...pay you?"]]},
  "Phil":{
    1:["I had your usual poured before you walked in. You don't have a usual. You do now.",
       "You tip like somebody who's worked for a living. I noticed."],
    2:[["You're a good listener. Dangerous thing, around here.","People start telling you about their feet. Well. Cap'n does."],
       "I was going to make a joke about your flute. Then I heard you play it. So now I've got nothing."],
    3:[["Want to know how I can do everything? I get bored. I learn a thing. Then I get bored again.","This town's the first place I haven't got bored of."],
       ["Lil thinks I haven't noticed the lemons. Or the lipstick.","I notice. I'm just waiting for the right night. ...Don't say anything."]],
    4:[["I let Bella in once. Just once. It was raining.","She fell asleep on my foot, and I didn't move for two hours. If you tell Lil, I'll deny it."],
       "I came up with a drink and named it after you. Honey, lemon, a little fire at the end. It's not on the menu. You have to be you."],
    5:[["I've got a lot of regulars. I don't have a lot of friends.","You're not a regular."],
       ["If this place ever burns down, I'm saving the good bottle, the piano, and you. In that order.","...Fine. Not in that order."]]},
  "Rosa":{
    1:["I wrote your name on the good music stand. In pencil. We'll see about ink.",
       "You've been practicing. Your left hand's stopped arguing with your right."],
    2:["I put a ribbon in the book at your favorite page. You'll know which one. You always play it twice.",
       ["My sister and I played duets through the bedroom wall. Two knocks meant the chorus.","I knocked on the shop wall yesterday, just to see. Only the mice answered."]],
    3:[["I was going to be famous, you know. Big hall, velvet curtains. I had the dress.","Then I taught one child here to play one song, and I never did get on the train."],
       "Your grandmother couldn't carry a tune in a bucket. She sang anyway, loud, at every festival. I miss it terribly."],
    4:[["I found a page of music inside that old piano. No title, no name.","It's written for a flute. I think it's been waiting for you."],
       "When you play in your garden at night, I open my window. Don't you dare stop on my account."],
    5:[["Ink. I went over your name in ink today.","It's your music stand now, dear. For good."],
       ["I've had a hundred students. They send cards at the holidays.","You're the one I'd want to play the last song of the night with."]]},
  "Old Pete":{
    1:["I'd let you borrow my good hoe. I don't let most folks LOOK at my good hoe.",
       "You weed like you mean it. That's rare in the young."],
    2:[["I told Lil I once grew a radish as big as my head. She laughed. You didn't.","I appreciate that. It was only as big as my fist."],
       "I've got a jar of seeds with no label. Been scared to plant 'em for thirty years. Might be about time."],
    3:[["My wife planted the tulips out front of our place. Sixty-one of 'em. I count them every spring.","Sixty-two, this year. I think she's showing off."],
       "Your grandmother beat me at the Harvest Fair nine years running, and smiled the whole time. I never liked anybody so much."],
    4:[["I was fixing to quit, you know. Let the beds go to grass. What's an old man need with a garden?","Then you moved in and started making a racket with that flute. Everything perked up. Me included."],
       "I wrote down everything I know. Fourteen pages. Ten of 'em are true. I'll let you work out which."],
    5:[["I planted that jar of seeds.","Daisies. Thirty years, and it's plain old daisies. Prettiest things I ever grew. I wanted you to hear it first."],
       ["If I get to heaven and there's no garden, I'm turning right around.","You leave the gate open for me, hear?"]]},
  "Scooter":{
    1:["Third stone from the fountain's loose. That's where I keep my lucky pick, and half a biscuit. Now you know.",
       "When you walk by, I play a little faster. You got a real good walkin' tempo, darlin'."],
    2:[["I'll give you a rumor for free, just 'cause it's you.","...It's that I like havin' you around. It ain't much of a rumor."],
       "I taught one of your frogs to ribbit on the two and the four. You're welcome."],
    3:[["I ain't always been this cheerful. Slept in a barn one whole winter. Cold'll teach you a lot of sad songs.","Then I came through here and folks fed me. Hard to write a sad one after that."],
       ["You think Miss Ruby'd go for a fella with one good shirt?","It's a REAL good shirt, though."]],
    4:[["I put your name in a song. It's hard, darlin'. Nothin' rhymes with Kaitlyn.","So I rhymed it with \"waitin'.\" You're gonna cry."],
       "HOA man asked me where you live. I told him the cave in the deep woods. He wrote it down."],
    5:[["This dobro's been to eleven towns and pawned in nine of 'em.","Ain't been pawned once since I got here. I figure that's how you know you're home."],
       ["You ever leave Sweetbay, I'm comin' too. I'll carry the bags and complain in four-part harmony.","Can't do four parts by myself. I'll just complain four times."]]},
  "Sister Colette":{
    1:["You came back. People usually don't. ...Good.",
       "You left your trowel on a pew. I sharpened it. It's a weapon now. You're welcome."],
    2:[["I lit the black candle for you this morning.", "Don't panic. That's a good thing. It's vanilla."],
       "I named a gargoyle after you. The one with the nice smile. It's an honor. Don't argue."],
    3:[["When I was fifteen I played the loudest music I could find. Everyone told me to turn it down.","The old sister here told me to bring it to choir. So I stayed."],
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
for(const n in MORE_TALK) FOLK_TALK[n].lines.push(...MORE_TALK[n]);
for(const n in HEART_TALK) for(const h in HEART_TALK[n]) FOLK_TALK[n].lines.push(...HEART_TALK[n][h].map(t=>({t,hearts:+h})));
