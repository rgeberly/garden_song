/* ================================================================
   CHASON'S PICNIC AND SISTER COLETTE'S NIGHT AT BAYSIDE PARK (Dec 27, 2026; how they work: 112-park-evenings.js). Friends' both. Chason's: a picnic for
   six, and a poem he can't finish. Sister Colette's: nine at night, she asks the questions, and three little candles go out on the bay. What she is,
   and what she worships, is never settled here either. Every word is here, to edit: ['K', words, face] is Kaitlyn's, ['C', words, face] theirs.
   To try them: ?alltest&evening=chason, ?alltest&evening=colette.
   ================================================================ */
DATEW.Chason={
  morning:"And it's Chason's picnic! Before sundown. I'm not eating ANYTHING till then.", soon:"It's nearly time. Chason will be at the park, with the coolers.",
  cal:d=>"A picnic with Chason at Bayside Park "+(d==="today"?"this evening":d==="tomorrow"?d:"on "+d)+", before sundown.", map:"Chason, before sundown. Come hungry",
  invite:[['K',"Chason? Want to take a night off, and go to the park with me?",'kaitlyn-warm-smile'],['C',"Rest day."],['K',"...Is that a yes?",'kaitlyn-questioning'],['C',"Rest day's SACRED, sis. That's the biggest yes I've got.",'chason-grin']],
  again:[['K',"Is it rest day yet?",'kaitlyn-grin'],['C',"It is NOW.",'chason-pumped']],
  when:"{day}, while the sun's still up. Come hungry. That's not a suggestion.", other:"{day}. That's better. That's another whole day for the dough.",
  ask:["Before sundown","{day}, at the park"], yes:"I'll be there", later:"Another day?", no:"Never mind",
  agreed:[['C',"I'm packing light. Just the one cooler."],['C',"...Just the two coolers.",'chason-grin']],
  never:"No worries, sis. The invite doesn't expire. The egg salad does.", wet:"It's rain all week. The bread would suffer.",
  before:[["{day}'s the picnic, sis! I've started on the bread.","It takes three days. It's got its own pillow."],["Quick question about {day}. How many deviled eggs is too many?",{text:"Trick question. There's no number.",face:'chason-grin'}]],
  today:[{text:"It's TODAY, sis! DON'T EAT LUNCH!",face:'chason-pumped'}],
  letter:{from:"Chason",title:"Chason: PICNIC",text:["SIS!","PICNIC. BEFORE SUNDOWN. BAYSIDE PARK. PAST THE CHURCH, THEN WEST. LOOK FOR THE COOLERS.","I wrote that part big so you'd see it. This part's regular.","There's going to be a poem at the end. It isn't finished. I could use a spotter.","Chason","P.S. Stretch first."]},
  ready:["A picnic with Chason","The sun will be down before you're full."], go:"Let's go", wait:"One minute", waiting:"Take your time. Get hungrier.",
  meet:[['C',"SIS!",'chason-pumped'],['K',"How many coolers IS that?",'kaitlyn-amazed'],['C',"Four."],['C',"One's just ice. For the other ones.",'chason-grin']],
  meet2:[['C',"SIS! Round two! I got it down to three coolers!",'chason-pumped'],['C',"...And a wagon."]],
  wear:{everyday:"You wearing anything stretchy? No? We'll manage.",nightbloom:"Whoa. You look like you could kick the moon in half.",sunday:"Aw, sis. You look like the last page of a good book.",coat:"Good layers. Keep those muscles warm."},
  shoes:[['C',"Let's walk first. Get the appetite up."],['K',"I've got an appetite!",'kaitlyn-grin'],['C',"Get a BIGGER one."]],
  shoes2:[['C',"Same warmup. Don't skip the warmup.",'chason-grin']],
  where:["Where to first?","He's carrying all four coolers. He says it's fine."], stops:{oak:"The big oak",flowers:"The flowers"},
  oak:{talk:[['C',"This is my reading tree. I'm on the whale one again."],['C',"It's six hundred pages about a guy who can't let something go. You know what I'd have told him?"]],
    q:["What would he tell Ahab?","\"Take a guess, sis.\""],a:[
      [2,"\"You hungry?\"",[['C',"\"You HUNGRY?\" That's IT!",'chason-pumped'],['C',"Nobody on that whole boat ever asked the man if he'd EATEN!"]]],
      [1,"\"Let it go\"",[['C',"I would. I'd say it real nice. Over soup.",'chason-grin']]],
      [0,"\"Lift with your legs\"",[['C',"He's only got the one, sis.",'chason-sad']]]]},
  flowers:{talk:[['C',"My mom had these by the kitchen door."],['C',"Tiny lady. Four-foot-eleven. Carried in the groceries, the baby and the dog. One trip.",'chason-grin']],
    q:["How'd she do it?","He's being very careful not to touch the petals."],a:[
      [2,"She'd made up her mind",[['C',"...Yeah.",'chason-eureka'],['C',"She'd just decided. That was the whole program."],['C',"I can move a refrigerator, and I'm still working on that one.",'chason-grin']]],
      [1,"Good knees",[['C',"GREAT knees.",'chason-grin']]],
      [0,"It was two trips",[['C',"Don't you EVER.",'chason-just-do-it']]]]},
  on:[['C',"Okay. Now we EAT.",'chason-pumped']],
  act:[['K',"There's food for SIX here.",'kaitlyn-amazed'],['C',"Right. And there's two of us."],['C',"So that's three each. I did the math.",'chason-grin']],
  act2:[['K',"You said you cut it down!",'kaitlyn-amazed'],['C',"I did! It's for FIVE!",'chason-grin']],
  plates:[{q:["First plate","\"Start light.\" Nothing here is light."],a:[["The deviled eggs",[['C',"I smoked the paprika myself."],['C',"I smoked the PAPRIKA, sis.",'chason-pumped']]],["The bread",[['C',"Three days."],['C',"I read to it. It likes the short ones.",'chason-grin']]],["The salad",[['C',"...There's no salad.",'chason-sad'],['C',"I don't know who told you there was a salad."]]]]},
    {q:["Second plate","\"Don't slow down. That's how it gets you.\""],a:[["The pot roast",[['C',"Fourteen hours. I said goodnight to it.",'chason-grin']]],["The pasta",[['C',"That's for leg day. ...Every day's leg day, if you walk home.",'chason-grin']]],["I'm full",[['C',"*He looks at you like you've said it in another language.*",'chason-sad']]]]},
    {q:["Dessert","He's unwrapping it like it might wake up."],a:[["The cobbler",[['C',"That's Sunshine's.",'chason-sad'],['C',"She made me promise never to write it down. So I make it every week. So I don't lose it."]]],["The cake",[['C',"That's the backup dessert. You're the first person who's ever picked it."],['C',"Look how happy it is.",'chason-grin']]],["BOTH",[['C',"BOTH! THAT'S MY SISTER!",'chason-pumped']]]]}],
  did:[['K',"(I can't feel my legs. I think that's the potatoes.)",'kaitlyn-overwhelmed'],['C',"Okay. So. The poem.",'chason-talking'],['C',"*He unfolds a napkin. Then he unfolds it again.*"]],
  did2:[['K',"(I ate a fourth plate. I'd do it again.)",'kaitlyn-overwhelmed'],['C',"So. I finished the poem. I left it on the church steps, folded up real small.",'chason-talking'],['C',"It came BACK.",'chason-eureka']],
  q2:[{talk:[['C',"\"Your eyes are dark. Your boots are, too. The bells go quiet when you do.\"",'chason-talking'],['C',"\"I'd carry pews. I'd carry two. I'd carry...\""],['C',"...That's as far as I've got. It's been since March.",'chason-sad']],q:["\"I'd carry...\"","\"Spot me, sis.\""],a:[
      [2,"\"...whatever's hurting you\"",[['C',"...",'chason-sad'],['C',"Sis."],['C',"I've gotta go stand by the water a second.",'chason-sad']]],
      [1,"\"...the whole church, too\"",[['C',"I COULD, though.",'chason-just-do-it'],['C',"I've measured."]]],
      [0,"\"...a kangaroo\"",[['C',"I mean. If she needed one.",'chason-talking']]]]},
    {talk:[['C',"There wasn't any note. There was just one word circled. Black ink. Real neat.",'chason-talking']],q:["Which word?","He's got the napkin in a little frame."],a:[
      [2,"\"Carry\"",[['C',"\"CARRY!\" What does it MEAN, sis?",'chason-eureka'],['K',"I think it means she read it.",'kaitlyn-warm-smile'],['C',"...She READ it.",'chason-grin']]],
      [1,"\"Boots\"",[['C',"That's what I'd have picked! But no. \"Carry.\"",'chason-talking']]],
      [0,"\"Pews\"",[['C',"I really can carry two, though.",'chason-just-do-it']]]]}],
  last:[['C',"People see the arms. That's fine. I like the arms."],['C',"But they always ask me the same thing.",'chason-sad'],['C',"Go on. You ask me something. Anything you want."]],
  last2:[['C',"*He's looking over at the church. You can just see the bell tower from here.*",'chason-sad'],['C',"What if I never say it to her, sis?"]],
  q3:[{talk:[],q:["Ask him something","He's sitting up very straight."],a:[
      [2,"What are you reading?",[['C',"...The one about the rabbits.",'chason-grin'],['C',"I've read it six times. I always stop before the end."],['C',"I just like to know they're all still out in the field. Eating.",'chason-sad']]],
      [1,"How's your mom?",[['C',"She's good. She's real good."],['C',"She says I'm too thin.",'chason-grin']]],
      [0,"How much can you lift?",[['C',"Four-oh-five."],['C',"...That's okay. Everybody asks that one.",'chason-sad']]]]},
    {talk:[],q:["\"What if I never say it?\"","It's a big question. He's a big guy."],a:[
      [2,"I think she can hear it",[['C',"What? HOW?",'chason-eureka'],['K',"It's pretty loud, Chason.",'kaitlyn-warm-smile'],['C',"...It IS pretty loud.",'chason-grin']]],
      [1,"You'll say it",[['C',"With a spotter."],['K',"With a spotter.",'kaitlyn-grin'],['C',"Okay. Okay.",'chason-just-do-it']]],
      [0,"More steak for us",[['C',"That's DARK, sis.",'chason-sad']]]]}],
  lovely:[['C',"Best rest day I ever had."],['C',"I didn't count one single rep. I counted boats. Two.",'chason-grin']],
  nice:[['C',"Good picnic. Solid form. Great chewing.",'chason-grin']],
  poor:[['C',"Hey. We ate."],['C',"That's never a bad day.",'chason-grin']],
  bye:["The coolers are empty","All four of them."], ends:{night:"Goodnight, Chason",hug:"Hug him",shake:"Fist bump"},
  shake:[['C',"*He does it very, very gently.*",'chason-grin']],
  goodnight:[['K',"Goodnight, Chason.",'kaitlyn-warm-smile'],['C',"Night, sis. Drink some water."]],
  hug:[['C',"*Your feet leave the ground.*",'chason-grin'],['K',"CHASON! I can't BREATHE!",'kaitlyn-big-smile'],['C',"That's how you know it's working."]],
  gift:[['C',"Here. The napkin. The first draft."],['K',"You're giving me her poem?",'kaitlyn-amazed'],['C',"I know it by heart now."],['C',"And there's mustard on it.",'chason-grin']], got:"Got A Poem on a Napkin!",
  off:[['C',"*He picks up all four coolers. And the blanket. And the wagon.*",'chason-just-do-it']],
  alone:[['K',"(One trip.)",'kaitlyn-warm-smile']],
  missed:["Hey, sis. No worries about the picnic. I ate for both of us.",{text:"...I ate for all six of us. I had to lie down.",face:'chason-sad'}],
  after:{poor:["I've been thinking about that picnic. Next time, more eggs.",{text:"I know what you're going to say. MORE eggs.",face:'chason-just-do-it'}],nice:["I found one last deviled egg in the cooler this morning. I thought about you.","Then I ate it."],
    lovely:[["I said some of the poem out loud to a pot roast.",{text:"It held up. The poem did too.",face:'chason-grin'}],["The Little Sis table's got a flower on it now.",{text:"Don't get used to it. ...No. Get used to it.",face:'chason-grin'}]]},
  about:{'Sister Colette':[['after',["Chason walked past the church four times this morning. With a wagon.",{text:"...He waved. With the wagon.",face:'colette-eyes-closed'}]]],Phil:[['today',["Chason's bought every egg in the village.","I'm told it's for two people."]]]},
  memory:["One Trip","A picnic down at the bay with Chason"]
};
GOODS.napkinpoem={name:"A Poem on a Napkin",value:0,kind:'quest',col:'#f4ead2',noGift:true,flavor:"\"Your eyes are dark. Your boots are, too.\" It isn't for you. He wanted you to have it. There's mustard on it."}; KEEPSAKES.push('napkinpoem');
const PICNIC={x:742,y:556,w:92,h:34,check:'#c8383c',food:[['pasta primavera',-26,-6,13],['pot roast',-4,-9,14],['royal honey cake',20,-7,15],['deviled eggs',-14,4,11],['sunflower seed bread',10,5,12],['blackberry cobbler',30,5,12]]};
/* (his ends as the sun goes down, as it's painted: the user, Dec 27; so its hours go by the season's sunset, below) */
eveMake('Chason',{at:17*60,from:16*60,here:16*60,till:18*60,spot:DATE_LAMP,hers:[850,342],cam:[832,316,1.25],art:'evening_chason',at2:[0.5,0.46],moment:true,keep:'napkinpoem',also:['chason-eureka'],
  stops:{oak:{his:[[700,340],[624,318],[578,290]],hers:[[732,346],[660,324],[622,292]],cam:[600,250,1.15]},flowers:{his:[[846,384],[918,446],[914,502],[782,534]],hers:[[868,378],[936,442],[936,508],[822,536]],cam:[800,490,1.15]}},
  act:{his:[684,546],hers:[802,550],cam:[742,506,1.25],pass:20,set:()=>{ DATE.cloth=PICNIC; },play:(n,next)=>evePicks(n,DATEW[n].plates,next)},
  last:{his:[366,332],hers:[404,332],cam:[380,296,1.3],face:[0,0],get clock(){ return sunsetHour()*60-20; }}});
for(const [k,m] of [['at',-95],['from',-125],['here',-110],['till',-35]]) Object.defineProperty(DATEC.Chason,k,{get:()=>sunsetHour()*60+m,enumerable:true});

/* ---------- Sister Colette ---------- */
const colEnded=()=>!!G.story.ended;
DATEW['Sister Colette']={
  morning:"And Sister Colette's at the park tonight. Nine o'clock. \"Not before.\"", soon:"It's nearly nine. Sister Colette will be at the park. She's probably been there a while.",
  cal:d=>"Bayside Park with Sister Colette "+(d==="today"?"tonight":d==="tomorrow"?"tomorrow night":"on "+d+" night")+", nine o'clock. Not before.", map:"Sister Colette, nine o'clock",
  invite:[['K',"Sister Colette? Would you like to come to the park with me?",'kaitlyn-warm-smile'],['C',"When?"],['K',"Some evening?",'kaitlyn-questioning'],['C',"How late an evening?"],['K',"...How late do you like?",'kaitlyn-side-eye'],['C',"Good answer.",'colette-eyes-closed']],
  again:[['K',"Would you like to go again?",'kaitlyn-warm-smile'],['C',"I have more questions.",'colette-eyes-closed']],
  when:"{day}. Nine o'clock. Not before.", other:"{day}, then. It'll be darker.",
  ask:["Nine at night","{day}, at the park"], yes:"I'll be there", later:"Another night?", no:"Never mind",
  agreed:[['C',"Bring nothing."],['C',"Wear shoes you don't mind burying."],['C',"...Getting wet. I said \"getting wet.\"",'colette-eyes-closed']],
  never:"...I'll put the shovel back.", wet:"Rain. All week. I don't mind it. The candles do.",
  before:[["{day}. Nine o'clock.","...I'm looking forward to it. This is what that looks like."],[{text:"Phobos says you've told people about {day}.",sfx:'crows'},"Good. Then there'll be witnesses."]],
  today:["Tonight. Nine.","Walk. Don't run. The gulls startle."],
  letter:{from:"C. Imperator",title:"Sister Colette: tonight",text:["Kaitlyn.","Nine o'clock. The bay. You could find it in the dark. You'll have to.","I will have some questions.","C. Imperator","P.S. This letter will not burst into flames. People ask."]},
  ready:["A night with Sister Colette","It'll be very late before you're done."], go:"Let's go", wait:"One minute", waiting:"Take your time. I have.",
  meet:[['C',"You came alone."],['K',"You said to bring nothing.",'kaitlyn-side-eye'],['C',"...Yes.",'colette-eyes-closed'],['C',"That was the test."]],
  meet2:[['C',"You came back."],['C',"...Good.",'colette-eyes-closed']],
  wear:{everyday:"Flannel. Honest.",nightbloom:"You wore it. ...Turn around. Slowly. ...Good. The nightshade approves.",sunday:"You're very bright. I'll stand on the other side.",coat:"A long coat, after dark. You've been paying attention."},
  shoes:[['K',"It's so quiet.",'kaitlyn-warm-smile'],['C',"I asked it to be."],['C',"I'm doing the asking tonight. Everybody brings me their questions. I've been saving mine.",'colette-eyes-closed']],
  shoes2:[['K',"More questions?",'kaitlyn-grin'],['C',"I've been told I don't ask enough of them. I asked who said so."]],
  where:["Where to first?","\"The dark parts. You pick.\""], stops:{oak:"The big oak",swing:"The swing"},
  oak:{talk:[['C',"This tree was very small once."],['K',"You mean, it must have been.",'kaitlyn-questioning'],['C',"...Must have been. Yes.",'colette-eyes-closed'],['C',"First question. It's an easy one. What do you pray for?"]],
    q:["\"What do you pray for?\"","She'd really like to know."],a:[
      [2,"That everybody gets home",[['C',"...That's most of mine."],['C',"The rest is Cap'n's feet.",'colette-eyes-closed']]],
      [1,"Rain, mostly",[['C',"Practical. I'll put in a word."]]],
      [0,"I don't, really",[['C',"Honest. I've known bishops who wouldn't say it.",'colette-eyes-closed']]]]},
  swing:{talk:[['C',"*She sits down on the swing. It doesn't creak.*",'colette-eyes-closed'],['C',"First question. It's an easy one. Are you afraid of the dark?"]],
    q:["\"Are you afraid of the dark?\"","She isn't swinging. The swing is."],a:[
      [2,"Not with you in it",[['C',"..."],['C',"Most people put it the other way round.",'colette-eyes-closed']]],
      [1,"A little",[['C',"Good. It likes to be taken seriously."]]],
      [0,"Are you?",[['C',"I'm afraid of the beach at noon."]]]]},
  on:[['C',"Come down to the water."]],
  act:[['C',"Hold these."],['K',"They're so little.",'kaitlyn-amazed'],['C',"They only have to get across."],['C',"It's an old thing. You light one, and you say who it's for, and you let it go. You can say it out loud or not. The water doesn't gossip.",'colette-eyes-closed']],
  act2:[['C',"I made more boats. My hands were bored."],['C',"The same as before. Who's it for?",'colette-eyes-closed']],
  get lights(){ return [{q:["The first candle","\"Somebody you know.\""],a:[["Grandma",[['C',"*She lights it with her thumb. You decide not to ask.*",'colette-eyes-closed'],['C',"She'd say it was too much fuss. Then she'd watch it all the way out.",'colette-sad']]],
      ["Dizzy",colEnded()?[['C',"...It went straight out. It didn't wobble once.",'colette-sad']]:[['C',"She's asleep by your fire."],['C',"So it's only to say thank you. Those go the farthest.",'colette-eyes-closed']]],
      ["Me",[['C',"...Good."],['C',"Nobody ever does that. I've been waiting for somebody to do that.",'colette-eyes-closed']]]]},
    {q:["The second candle","\"Somebody you don't.\""],a:[["Somebody who's lost",colEnded()?[['C',"*She watches it go.*",'colette-sad'],['C',"I think they got home."]]:[['C',"*She looks at that one for a long time.*",'colette-sad'],['C',"...Light another. There's more than one of them."]]],["Somebody lonely",[['C',"That one's going to be busy.",'colette-sad']]],["The fish",[['C',"They'll think it's a very small moon.",'colette-eyes-closed']]]]},
    {talk:[['C',"The last one's mine."]],q:["The third candle","She hasn't said who it's for."],a:[["Say nothing",[['C',"...Thank you.",'colette-sad'],['C',"*It goes out farther than the other two. It never flickers.*",'colette-eyes-closed']]],["Who's it for?",[['C',"Somebody I knew. It was a long time ago.",'colette-sad'],['K',"How long?",'kaitlyn-questioning'],['C',"...What year is it?",'colette-eyes-closed']]],["Is it for Chason?",[['C',"*The candle goes out.*"],['C',"*It lights again.*",'colette-eyes-closed'],['C',"...No."]]]]}]; },
  did:[], did2:[],
  q2:[{talk:[['C',"Second question. It's harder."],['C',"What do you think I am?"]],q:["\"What do you think I am?\"","Her face isn't giving you anything."],a:[
      [2,"My friend",[['C',"..."],['C',"That wasn't one of the three I was expecting.",'colette-sad']]],
      [1,"Very, very goth",[['C',"*She looks down at herself.*"],['C',"...I hadn't noticed.",'colette-eyes-closed']]],
      [0,"A vampire?",[['C',"People do ask."],['C',"They never wait for the answer.",'colette-eyes-closed'],['K',"...What's the answer?",'kaitlyn-questioning'],['C',"*A fish jumps.*"],['C',"Anyway."]]]]},
    {talk:[['C',"Second question. It's harder."],['C',"What would you do with forever?"]],q:["\"What would you do with forever?\"","She's watching the last little light."],a:[
      [2,"Learn everybody's names",[['C',"...It takes longer than you'd think.",'colette-sad'],['C',"And then there are always new ones.",'colette-eyes-closed']]],
      [1,"Practice the flute",[['C',"You'd be unbearable by the second century."]]],
      [0,"Sleep in",[['C',"That's the first forty years.",'colette-eyes-closed']]]]}],
  last:[['C',"Last question. It isn't hard. It's only that I don't ask it.",'colette-sad'],['C',"I leave the church door open at night. I tell people it's for the air."]],
  last2:[['C',"There's room next to mine. Under the willow. I told you that."],['C',"You never said.",'colette-sad']],
  q3:[{talk:[['C',"If it was late. And there was nobody in there but me. Would you come in?"]],q:["\"Would you come in?\"","She's straightening a cuff that's already straight."],a:[
      [2,"You don't have to invite me",[['C',"..."],['C',"*She laughs. Just once. Every bird in the park wakes up.*",'colette-eyes-closed']]],
      [1,"I'd bring soup",[['C',"No garlic."],['C',"...But yes.",'colette-eyes-closed']]],
      [0,"Is there a draft?",[['C',"There's always a draft. We've never found where it comes from."]]]]},
    {talk:[],q:["\"You never said.\"","She's asking about the plot next door."],a:[
      [2,"Only a long time from now",[['C',"...I can wait."],['C',"I'm very good at it.",'colette-eyes-closed']]],
      [1,"Is there a view?",[['C',"The mountain."],['C',"And the sunrise. If you like that sort of thing."]]],
      [0,"No, thank you",[['C',"...More room for the bats.",'colette-sad']]]]}],
  lovely:[['C',"There's something I don't say to people."],['C',"..."],['C',"I still don't say it. But you know which one it was.",'colette-eyes-closed']],
  nice:[['C',"That was almost pleasant."],['C',"I'll have to go and sit down somewhere.",'colette-eyes-closed']],
  poor:[['C',"I've had worse evenings. One of them had a plague in it."],['C',"...A play. One of them had a play in it.",'colette-eyes-closed']],
  bye:["The bells are about to ring","She's looking at the tower as if it had asked her something."], ends:{night:"Goodnight, Sister Colette",hug:"Hug her",shake:"Nod"},
  shake:[['C',"*She nods back. It feels like being knighted.*",'colette-eyes-closed']],
  goodnight:[['K',"Goodnight, Sister Colette.",'kaitlyn-warm-smile'],['C',"Walk straight home. If somebody calls your name, and it isn't me, don't turn round."],['C',"...It's usually Cap'n.",'colette-eyes-closed']],
  hug:[['C',"I don't really do hugs."],['K',"I know.",'kaitlyn-warm-smile'],['C',"This isn't one. We're standing very close.",'colette-eyes-closed'],['C',"Don't tell anyone. I'd have to do it again.",'colette-sad']],
  gift:[['C',"This one's for you. For home."],['K',"It's black.",'kaitlyn-questioning'],['C',"It's vanilla.",'colette-eyes-closed']], got:"Got A Black Candle!",
  off:[['C',"*She goes without a sound.*",'colette-eyes-closed'],['C',"*A minute later, very faintly, from the church: a bass guitar.*",'colette-eyes-closed']],
  alone:[['K',"(...How did she get there so FAST?)",'kaitlyn-questioning']],
  missed:["Nine o'clock came. Then ten. You didn't.","I don't mind waiting. I've had practice. Ask me again."],
  after:{poor:["I've reviewed that evening. I was too cheerful."],nice:["I slept through a whole afternoon. That's your doing.","I'm not angry."],
    lovely:[["One of the candles came back this morning. By itself. It was still lit.","...I've put it in the window."],["I said your name again last night. You've moved up the list.","You're ahead of Cap'n now. He bathed."]]},
  about:{Chason:[['today',["You're hanging out with Sister Colette TONIGHT?",{text:"...Tell her I said hi. Don't tell her I said it like THAT.",face:'chason-just-do-it'}]],['after',["Did she say anything? About anybody? Tall guy? Makes a steak?",{say:'kaitlyn',face:'kaitlyn-side-eye',text:"There was a candle."},{text:"A CANDLE!",face:'chason-pumped'}]]]},
  memory:["Little Boats","A night down at the bay with Sister Colette"]
};
GOODS.blackcandle={name:"A Black Candle",value:0,kind:'quest',col:'#241c2a',noGift:true,flavor:"Vanilla. You've burned it every night since. It hasn't gotten any shorter."}; KEEPSAKES.push('blackcandle');
eveMake('Sister Colette',{at:21*60,from:19*60,here:20*60+30,till:23*60+45,spot:[716,344,2],hers:[756,346],cam:[738,300,1.25],art:'evening_colette',at2:[0.5,0.50],moment:true,keep:'blackcandle',
  stops:{oak:{his:[[640,322],[578,290]],hers:[[672,326],[620,292]],cam:[600,250,1.15]},swing:{his:[[742,320],[708,280]],hers:[[700,320],[670,276]],cam:[704,206,1.2]}},
  act:{his:[402,332],hers:[438,332],cam:[372,268,1.2],face:[0,0],pass:20,set:()=>{ DATE.boats=[]; },play:(n,next)=>evePicks(n,DATEW[n].lights.map((Q,i)=>({...Q,a:Q.a.map(([t,L])=>[t,L,()=>{ boatLaunch(i); const B=DATE.boats[DATE.boats.length-1]; if(i===2&&/Chason/.test(t)) B.dark=G.t+4200; }])})),next)},
  last:{his:[148,334],hers:[176,337],cam:[196,280,1.25],face:[2,6],clock:22*60+20}});
