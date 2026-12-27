/* ================================================================
   DRACULA'S NIGHT AND PANAMA'S EVENING AT BAYSIDE PARK (Dec 27, 2026; how they work: 112-park-evenings.js). Dracula's: nine at night, a blanket for the
   sun, and shadow pictures on it; she may ask to kiss him (the user), and he'd like to be sure who's asking whom. Only once he's with her. Panama's: he
   brings his boy, it's no romance at all, and it ends with a kiss on the head for Panama Jr. and a piña colada each (the user, Dec 27). Only once the
   boy's carved. Every word is here, to edit: ['K', words, face] is Kaitlyn's, ['C', words, face] theirs.
   To try them: ?alltest&evening=dracula, ?alltest&evening=panama.
   ================================================================ */
DATEW.Dracula={
  morning:"And Dracula's at the park tonight. Nine o'clock. He's bringing something for the sun.", soon:"It's nearly nine. Dracula will be at the park. He'll have been there since seven-thirty.",
  cal:d=>"Bayside Park with Dracula "+(d==="today"?"tonight":d==="tomorrow"?"tomorrow night":"on "+d+" night")+", nine o'clock.", map:"Dracula, nine o'clock",
  invite:[['K',"Dracula? Would you like to go to the park with me? Some night?",'kaitlyn-warm-smile'],['C',"The park. With the GRASS."],['K',"After dark.",'kaitlyn-grin'],['C',"...You would ask ME? Out of doors?",'dracula-amazed'],['K',"I just did.",'kaitlyn-warm-smile'],['C',"I accept. TREMBLE.",'dracula-grin'],['C',"...Not you. In general."]],
  again:[['K',"Want to go back to the park?",'kaitlyn-warm-smile'],['C',"I have kept the blanket folded. In case.",'dracula-amazed']],
  when:"{day}. Nine o'clock. I shall arrive at half past seven, so as to be found waiting.", other:"Or {day}. I have not been busy in a hundred years.",
  ask:["Nine at night","{day}, at the park"], yes:"I'll be there", later:"Another night?", no:"Never mind",
  agreed:[['C',"I shall wear the coat."],['K',"You always wear the coat.",'kaitlyn-warm-smile'],['C',"I shall wear it BETTER.",'dracula-grin'],['K',"You always wear it well, Count.",'kaitlyn-bashful']],
  never:"I see. I shall brood. ...No, no. I enjoy it.", wet:"It will rain. All week. I have shaken my fist at it, and it has done no good.",
  before:[["{day}. Nine o'clock. I have told everybody.","The good peasant wished me luck. With his THUMB."],["I am practicing my conversation, for {day}.",{text:"So. ...How is your soil?",face:'dracula-grin'}]],
  today:["It is TONIGHT. I have been awake since noon.",{text:"With the curtains OPEN. A crack.",face:'dracula-amazed'}],
  letter:{from:"Dracula",title:"Dracula: tonight",text:["To Kaitlyn, who is not a peasant,","Tonight, at nine, by the bay, beyond the church. (I go round the church. It takes a moment.)","I shall bring a blanket. It is for the sun.","I am aware there should be no sun. But one does not become this old by trusting it.","Dracula, Count Emeritus","P.S. How does one sign a friendly letter? I have crossed out \"Beware.\""]},
  ready:["A night with Dracula","It'll be very late before you're done."], go:"Let's go", wait:"One minute", waiting:"Take a decade.",
  meet:[['C',"BEHOLD.",'dracula-grin'],['K',"Good evening, Count Dracula.",'kaitlyn-warm-smile'],['C',"...Good evening, Kaitlyn."],['C',"I have been standing like that since half past seven.",'dracula-sad']],
  meet2:[['C',"I stood more casually, this time."],['C',"Did you see? I LEANED.",'dracula-grin']],
  wear:{everyday:"The plaid. I have thought about it a good deal, and I believe it suits a lady of the garden.",nightbloom:"...I had a remark prepared. It has left me.",sunday:"...Forgive me. For a moment. ...No. It is you. You have dirt on your elbow. Good evening.",coat:"Ah! A COAT! At last, somebody in this village UNDERSTANDS!"},
  shoes:[['K',"What's the blanket for?",'kaitlyn-questioning'],['C',"The sun."],['K',"It's nine at night.",'kaitlyn-side-eye'],['C',"That is when one lets down one's guard.",'dracula-offended']],
  shoes2:[['K',"You brought the blanket.",'kaitlyn-warm-smile'],['C',"It worked last time.",'dracula-grin']],
  where:["Where to first?","\"I have not been asked that since the war. Do not ask which.\""], stops:{flowers:"The flowers",oak:"The big oak"},
  flowers:{talk:[['C',"Flowers. At night they are all one color. I find it restful."],['C',"She grew them. Lisa.",'dracula-sad'],['C',"You do not. You grow BEETS."]],
    q:["Flowers, or beets?","He's looking at you very carefully."],a:[
      [2,"You can't eat flowers",[['C',"HA!",'dracula-amazed'],['C',"...No. She would have chosen the opposite. In exactly that voice.",'dracula-sad'],['C',"How curious. I did not mind."]]],
      [1,"I could grow some flowers",[['C',"You could. And you would forget to look at them. You would be counting the turnips.",'dracula-grin']]],
      [0,"What's wrong with beets?",[['C',"Nothing! I LIKE a beet. It bleeds a little.",'dracula-grin'],['C',"One feels at home."]]]]},
  oak:{talk:[['C',"I knew a tree like this one. It was older than I was. Now it is not."],['C',"It has been some time since I sat down beside anyone. Is there a rule?",'dracula-sad']],
    q:["\"Is there a rule?\"","He's left a very polite amount of room."],a:[
      [2,"You could sit a little closer",[['C',"...Could I?",'dracula-amazed'],['C',"...I did not want to presume. But I accept."]]],
      [0,"You could stop looming",[['C',"I am not LOOMING. This is simply how far up I go.",'dracula-offended']]],
      [1,"No biting",[['C',"As if I would DRAIN such a charming young lady.",'dracula-offended'],['C',"...'twould be only a nibble, I can assure you.",'dracula-grin']]]]},
  on:[['C',"Come. There is a great deal of sky tonight. I intend to be looked at by it.",'dracula-grin']],
  act:[['C',"I have a skill I have shown no one in this village."],['K',"Is it scary?",'kaitlyn-questioning'],['C',"It is TERRIFYING. Hold up the blanket. So. And the lantern behind.",'dracula-grin'],['C',"BEHOLD."]],
  act2:[['C',"I have been practicing. On my own wall."],['C',"The blanket, if you please. BEHOLD.",'dracula-grin']],
  shades:[{k:'pest:bats',q:["What is it?","\"It is a creature of the NIGHT.\""],a:[["It's bats!",[['C',"BATS! Yes! You SAW them!",'dracula-amazed']]],["Moths?",[['C',"...They have TEETH.",'dracula-offended']]],["Bow ties?",[['C',"...They are bow ties with AMBITION.",'dracula-offended']]]]},
    {k:'pest:wolf',q:["And this?","\"The terror of the Carpathians.\""],a:[["A wolf!",[['C',"Correct! TREMBLE!",'dracula-grin'],['K',"It's really good!",'kaitlyn-big-smile'],['C',"...You are meant to tremble.",'dracula-sad']]],["Is that Dizzy?",[['C',"*He looks down at his hands.*",'dracula-amazed'],['C',"...It IS Dizzy."]]],["Chason?",[['C',"The large peasant has fewer ears."]]]]},
    {k:'pest:copperhead',talk:[['C',"*The next one's small. It hardly moves.*",'dracula-sad']],q:["What is it?","He's stopped saying \"behold.\""],a:[["A garden snake",[['C',"Yes.",'dracula-sad'],['C',"...I do not know why I made that one. My hands did it."]]],["A garden hose",[['C',"...Yes. Let it be a hose.",'dracula-sad'],['C',"That is better."]]],["Say nothing",[['C',"*He holds it there for a little while. Then he lets it go.*",'dracula-sad']]]]},
    {k:null,talk:[['C',"Now you. Frighten me."]],q:["Your turn","He's holding the lantern very steady."],a:[["A quiche",[['C',"It is a circle."],['K',"It's a QUICHE.",'kaitlyn-grin'],['C',"...It is the finest circle I have ever seen.",'dracula-amazed']],'circle'],["A heart",[['C',"*He looks at it for a long time.*",'dracula-sad'],['C',"I don't think I've said it. But thank you for reclaiming mine from the Collector."]],'heart'],["A dog",[['C',"That is also a wolf."],['K',"It's Dizzy.",'kaitlyn-warm-smile'],['C',"As I said, 'tis Dizzy, your stunted she-wolf.",'dracula-grin']],'dog']]}],
  did:[],
  q2:[{talk:[['C',"May I say something that is not charming?",'dracula-sad'],['C',"When I first saw your face, I was looking at somebody else's. You knew that. You have been very kind about it."],['C',"What do you see? When I look at you like that?"]],q:["\"What do you see?\"","He's put down the lantern."],a:[
      [2,"Somebody saying goodbye",[['C',"...",'dracula-amazed'],['C',"Yes."],['C',"I believe I am nearly done.",'dracula-sad']]],
      [1,"Somebody who misses his wife",[['C',"Every day.",'dracula-sad'],['C',"It is not so heavy as it was. I put it down, sometimes. Tonight, for nearly an hour."]]],
      [0,"Fangs, mostly",[['C',"*He closes his mouth.*",'dracula-offended'],['C',"...Mm-hm?"]]]]},
    {talk:[['C',"I went to the church wall again. ALONE."],['C',"There was a cat asleep on it."]],q:["What did he do?","He's proud of it. He's waiting to be asked."],a:[
      [2,"What did you do?",[['C',"I said good evening to the cat. Then I said good evening to the wall.",'dracula-sad'],['C',"Neither of them minded.",'dracula-amazed']]],
      [1,"Was it Tituba?",[['C',"It was. She rolled her eyes."],['C',"I found it steadying.",'dracula-grin']]],
      [0,"Aren't you allergic?",[['C',"That is the dark doctor.",'dracula-offended']]]]}],
  last:[['C',"*He leans out over the rail, and looks straight down.*",'dracula-sad'],['C',"The water does not show me. There is you. And there is a coat."],['C',"It never troubled me before. But everyone here smiles when they see me coming. I have begun to wonder what at."]],
  last2:[['C',"I looked in the water again. The coat looks well.",'dracula-grin'],['C',"...I have done this before, you know. Liked people. They do not last.",'dracula-sad']],
  q3:[{talk:[],q:["What does he look like?","He's asking the water."],a:[
      [1,"Kind",[['C',"...",'dracula-amazed'],['C',"I had hoped for \"terrible.\""],['C',"...but I can accept this.",'dracula-sad']]],
      [2,"Handsome",[['C',"I KNEW IT.",'dracula-grin'],['C',"I have said so for two hundred years, but none could confirm it!"]]],
      [0,"Pale",[['C',"I am AWARE of pale.",'dracula-offended']]]]},
    {talk:[['C',"When all of you are gone. I have done that part very badly, in the past. How is it done well?",'dracula-sad']],q:["\"How is it done well?\"","He means it."],a:[
      [2,"You still go to supper",[['C',"...That is all?",'dracula-amazed'],['K',"With whoever's there. That's all.",'kaitlyn-warm-smile'],['C',"I can do supper."]]],
      [1,"You remember us",[['C',"I think you would be...a difficult one to forget.",'dracula-sad']]],
      [0,"Don't think about it",[['C',"I had a hundred years of not thinking about it."],['C',"I do not recommend the room.",'dracula-sad']]]]}],
  lovely:[['C',"I looked for her tonight. Once. Out of habit.",'dracula-sad'],['C',"There was only you."],['C',"...I was not disappointed. I should like that noted."]],
  nice:[['C',"That was TOLERABLE.",'dracula-grin'],['C',"It is the second-highest word I have."]],
  poor:[['C',"I have had worse nights."],['C',"In one of them there were pitchforks.",'dracula-sad']],
  bye:["It's getting on midnight","For him that's about lunchtime."], ends:{night:"Goodnight, Dracula",hug:"Hug him",kiss:"Ask to kiss him",shake:"Bow"},
  shake:[['C',"*He bows lower. You bow lower. It goes on for some time.*",'dracula-grin']],
  goodnight:[['K',"Goodnight, Dracula.",'kaitlyn-warm-smile'],['C',"Goodnight. Let nothing else bite you.",'dracula-grin']],
  hug:[['C',"What is this? What are you doing? Where is the KNIFE?",'dracula-offended'],['K',"It's a hug.",'kaitlyn-warm-smile'],['C',"...Ah.",'dracula-amazed'],['C',"It may continue."]],
  kiss:[['K',"My dear Count? Can I...kiss you?",'kaitlyn-bashful'],['C',"Moi?",'dracula-amazed'],['C',"...You are quite certain it is I you are asking?"],['K',"I'm certain. Are you certain it's me?",'kaitlyn-warm-smile'],['C',"...",'dracula-sad'],['C',"Kaitlyn. Yes. I have never been so certain of a name."],['K',"Then close your eyes. And no teeth.",'kaitlyn-grin'],['C',"I would not DREAM.",'dracula-offended']],
  kissed:[['K',"...You're WARM!",'kaitlyn-in-love'],['C',"I am WHAT?",'dracula-offended'],['C',"...So I am.",'dracula-amazed'],['C',"How embarrassing. Tell no one, my dear lady."]],
  gift:[['C',"The sun did not come. So you may have the blanket."],['C',"But you must return it if there is an emergency.",'dracula-offended']], got:"Got The Blanket for the Sun!",
  off:[['C',"I shall now vanish. MYSTERIOUSLY.",'dracula-grin'],['C',"*He walks the whole way.*"],['C',"*You can see him till the gate.*"]],
  alone:[['K',"(He waved from the gate. With his whole arm.)",'kaitlyn-warm-smile']],
  missed:["You did not come. I was not hurt. I stood there not being hurt until eleven.",{text:"The pelican sat with me. We do not speak of it.",face:'dracula-sad'}],
  after:{poor:["I have reviewed our evening. The bats were strong. The conversation wanted garlic.",{text:"...That is an expression. Do not bring garlic.",face:'dracula-offended'}],nice:["I told the good peasant I had passed a pleasant evening. He asked what we did.","I said, \"Shadows.\" He took off his hat."],
    lovely:[["I made the shadow snake again last night. On my own wall.",{text:"It was only a snake.",face:'dracula-amazed'}],["The musical peasant asks why I am humming.",{text:"I do not HUM. ...What was I humming?",face:'dracula-offended'}]],
    kiss:[["Good morning.",{text:"...It IS good. I checked.",face:'dracula-amazed'}],["Everyone is saying \"Mornin', Count\" in a very particular TONE.",{text:"I believe the pelican talked.",face:'dracula-offended'}]]},
  ex:{Doc:["The dark doctor told me himself. He apologized nine times.","I LIKE him. It is very inconvenient."],"Cap'n":["I am told I have lost you to FEET.","...I wish you joy. And soap."],any:["I have heard. I shall be dignified.","*He's dignified for almost four seconds.* ...Is he TALL?"]},
  about:{Gerald:[['today',["The Count asked me if his hair looked \"foreboding.\"",{text:"I said it looked combed. He was real pleased.",face:'gerald-happy'}]]],Chason:[['kiss',["The Count came in and ordered BREAKFAST. In DAYLIGHT.",{text:"He asked for \"whatever happiness eats.\" I gave him waffles.",face:'chason-grin'}]]]},
  memory:["The Blanket for the Sun","A night down at the bay with Dracula"]
};
GOODS.sunblanket={name:"The Blanket for the Sun",value:0,kind:'quest',col:'#2a1a2a',noGift:true,flavor:"Black wool. It smells like an old library. It's never once been needed."}; KEEPSAKES.push('sunblanket');
/* the shadows: each made, guessed at, and let go; the last one's hers, and it's what she says it is */
function dracPlay(n,next){ const S=DATEW[n].shades; for(const s of S) if(s.k&&/^pest/.test(s.k)) enemySheet(s.k.slice(5)); if(typeof dizzySheet==='function') dizzySheet(); DATE.shade={k:null,a:0};
  evePicks(n,S.map(s=>({q:s.q,talk:[...(s.k?[{run:()=>{ DATE.shade.k=null; }},{wait:350},{run:()=>{ DATE.shade.k=s.k; DATE.shade.ka=0; }},{wait:700}]:[{run:()=>{ DATE.shade.k=null; }},{wait:350}]),...(s.talk||[])],a:s.a.map(([t,L,k])=>[t,k?()=>L:L,k?()=>{ DATE.shade.k=k; DATE.shade.ka=0; }:null])})),()=>{ DATE.shade=null; next(); }); }
eveMake('Dracula',{can:()=>!!G.allies.dracula,at:21*60,from:19*60+30,here:19*60+30,till:23*60+45,spot:[716,344,2],hers:[756,346],cam:[738,298,1.25],art:'evening_dracula',at2:[0.48,0.4],keep:'sunblanket',also:['dracula-eureka'],
  stops:{flowers:{his:[[690,392],[676,500],[720,540],[782,536]],hers:[[720,392],[694,510],[744,552],[824,538]],cam:[800,488,1.15]},oak:{his:[[640,322],[578,290]],hers:[[672,326],[620,292]],cam:[600,248,1.15]}},
  act:{his:[690,546],hers:[730,550],cam:[710,502,1.3],face:[0,0],pass:20,play:dracPlay},
  last:{his:[366,332],hers:[404,332],cam:[382,294,1.3],face:[0,0],clock:22*60+20}});

/* ---------- Panama, and Panama Jr. ---------- */
DATEW.Panama={
  morning:"And I'm having piña coladas with Panama and Panama Jr. this evening. Before sundown!", soon:"It's nearly time. Panama will be at the park, with the boy.",
  cal:d=>"Bayside Park with Panama and Panama Jr. "+(d==="today"?"this evening":d==="tomorrow"?d:"on "+d)+", before sundown.", map:"Panama and the boy, before sundown",
  invite:[['K',"Panama? Would you like to come to the park with me some evening?",'kaitlyn-warm-smile'],['C',"This is a date?",'panama-warning'],['K',"As friends!",'kaitlyn-bashful'],['C',"Good. I was married one time, to a lighthouse. She was always looking around.",'panama-grin']],
  again:[['K',"Same bench? Same drinks?",'kaitlyn-grin'],['C',"The boy has had his hat on since Tuesday.",'panama-grin']],
  when:"{day}. Before the sun goes down. I bring the boy. He needs the air.", other:"Then {day}. The boy has nothing that day.",
  ask:["Before sundown","{day}, at the park"], yes:"I'll be there", later:"Another day?", no:"Never mind",
  agreed:[['C',"You like piña colada?"],['K',"I LOVE piña coladas!",'kaitlyn-big-smile'],['C',"I know. I saw it in your knees.",'panama-grin']],
  never:"Is fine. I already told the boy, but is fine.", wet:"It rains all week. His hair takes a very long time to dry.",
  before:[["{day}, chiquita. I told the boy. He doesn't sleep.","He also doesn't blink. But this is different."],["I'm collecting the ice for {day}.",{text:"From where, I don't say.",face:'panama-warning'}]],
  today:["Is today. The boy picked out my hat.",{text:"It's the same hat. He has good taste.",face:'panama-grin'}],
  letter:{from:"Panama",title:"Panama: this evening",text:["Chiquita,","This evening, before the sun goes down, at the park where the church ends and the water begins.","I bring the pineapple, the coconut, and the boy.","Don't bring a present for him. He already has a stick.","Panama","P.S. If a donkey asks for me, you never saw me."]},
  ready:["An evening with Panama","And the boy. The sun will be down before you're done."], go:"Let's go", wait:"One minute", waiting:"Take the time. The ice, she doesn't.",
  meet:[['C',"Buenas. Say hello to Kaitlyn, son."],['C',"..."],['C',"He's shy.",'panama-grin'],['K',"Hello, Panama Jr.",'kaitlyn-warm-smile']],
  meet2:[['C',"Buenas. He asked for you by name."],['C',"I do not know how. His mouth does not open.",'panama-warning']],
  wear:{everyday:"Good shirt. You could hide a whole pineapple in that shirt.",nightbloom:"Jajaja. The boy is blushing. You cannot see it. But I can see it.",sunday:"You look like my third wedding. The good one.",coat:"You're dressed for a colder conversation."},
  shoes:[['K',"Did you bring a blender?",'kaitlyn-questioning'],['C',"No."],['K',"How do you make them without a blender?",'kaitlyn-amazed'],['C',"With rhythm.",'panama-grin'],['C',"But first, we walk the boy."]],
  shoes2:[['C',"First, we walk the boy. He's been on the cart all day. He gets ideas.",'panama-grin']],
  where:["Where does the boy want to go?","He's looking at both. He's looking at everything."], stops:{swing:"The swing",sand:"The beach"},
  swing:{talk:[['C',"He's never been on a swing."],['C',"*He sets Panama Jr. on the seat, very gently. He steps back.*"],['C',"...Push him.",'panama-warning']],
    q:["How hard?","Panama's watching your hands."],a:[
      [2,"Very, very gently",[['C',"*It goes one inch. It comes back one inch.*"],['C',"...He's laughing. LOOK at him.",'panama-laughing'],['C',"Sí. That's how my father pushed."]]],
      [1,"Ask him",[['C',"He says higher."],['C',"I say no. We've had this talk.",'panama-warning']]],
      [0,"HARD!",[['C',"*He goes all the way round. He lands standing up.*",'panama-warning'],['C',"..."],['C',"...Again, he says.",'panama-laughing']]]]},
  sand:{talk:[['C',"The first time I came here, I buried my shoes. So I would have to come back."],['K',"Did you find them?",'kaitlyn-questioning'],['C',"No. This is how I know it works.",'panama-grin']],
    q:["Where's home, for Panama?","The boy's looking at him, too."],a:[
      [2,"Wherever the cart is",[['C',"...Sí."],['C',"She leaks a little. But sí.",'panama-grin']]],
      [1,"Wherever your shoes are",[['C',"Then I live in four places.",'panama-laughing']]],
      [0,"You should get a house",[['C',"I had one. It couldn't swim."]]]]},
  on:[['C',"Now. We work.",'panama-grin']],
  act:[['C',"Two glasses. One pineapple. You help."]],
  act2:[['C',"You remember how? Good. Forget it. Every time is the first time.",'panama-grin']],
  mix:[{q:["First, the pineapple","\"How much?\""],a:[["The whole thing",[['C',"The WHOLE thing. With the hat?",'panama-laughing'],['C',"...With the hat."]]],["One slice",[['C',"*He cuts it so thin that the sunset comes through it.*"],['C',"Is perfect. Is also not enough."]]],["Not Panama Jr.!",[['C',"*He puts his hand over the boy's eyes.*",'panama-warning'],['C',"We don't SAY that in front of him."]]]]},
    {q:["Then, the coconut","He has one. You didn't see him bring it."],a:[["Crack it on the rail",[['C',"*crack*"],['C',"...The pelican is awake.",'panama-warning']]],["Ask Panama Jr.",[['C',"*The coconut is open. You didn't see it happen.*",'panama-warning'],['C',"Thank you, son.",'panama-grin']]],["Is it ripe?",[['C',"*He knocks on it. He listens.*"],['C',"Somebody said come in.",'panama-laughing']]]]},
    {q:["And the last thing","\"The most important.\""],a:[["A little umbrella",[['C',"One for you. One for me."],['C',"And a very small one.",'panama-grin']]],["A pinch of salt",[['C',"*He takes off his hat. He puts it back on.*",'panama-warning'],['C',"Who TOLD you."]]],["Love",[['C',"That's what the trumpet is for."],['C',"*He holds it over the glass and blows two notes in.*",'panama-laughing']]]]}],
  did:[['K',"Oh, WOW.",'kaitlyn-big-smile'],['C',"Sí.",'panama-grin']],
  did2:[['K',"It's even BETTER.",'kaitlyn-big-smile'],['C',"The boy stirred.",'panama-grin']],
  q2:[{talk:[['C',"I've made this in nineteen countries."],['C',"In every one, somebody asks me, Panama, what are you running from?",'panama-warning']],q:["What do you say?","He's stirring with a very small spoon."],a:[
      [2,"Maybe you're looking for something",[['C',"...Nobody says that one."],['C',"*He takes a sip. He looks at the boy.*"],['C',"I found something. A very special piece of wood. That's all I'm going to say.",'panama-grin']]],
      [1,"The donkey",[['C',"ALSO the donkey.",'panama-laughing']]],
      [0,"The law?",[['C',"Which one?",'panama-warning']]]]},
    {talk:[['C',"The boy has a question. When you fix an animal, a wild one, you have to let it go after. What do you do then?"]],q:["What do you do then?","You think it might be Panama's question."],a:[
      [2,"I cry, and then I'm glad",[['C',"In that order?"],['K',"Usually.",'kaitlyn-warm-smile'],['C',"...I'll tell him. He worries about getting big.",'panama-grin']]],
      [1,"I give it a snack first",[['C',"He approves.",'panama-laughing']]],
      [0,"I don't look back",[['C',"ALWAYS look back."],['C',"This is how I lost the good donkey.",'panama-warning']]]]}],
  last:[['C',"The sun goes down in the glass. You see? First there, then there.",'panama-grin'],['C',"The boy is tired. When he's tired he gets quiet."],['C',"...He wants to know something, but he's embarrassed. So I ask."]],
  last2:[['C',"The sun goes down in the glass. Every time. I never get tired.",'panama-grin'],['C',"He's getting big. You see? His leaves."],['K',"He looks the same to me.",'kaitlyn-questioning'],['C',"You do not have to buy his hats. Now he wears a size 3 1/2. Before, he wore 3 1/4."]],
  q3:[{talk:[['C',"When a young man is made of wood. Is he still from his father?"]],q:["\"Is he still from his father?\"","He's completely serious. He always is."],a:[
      [2,"He has your eyebrows",[['C',"...",'panama-warning'],['C',"*Panama looks at the boy. The boy looks at Panama.*"],['C',"He does. He DOES!",'panama-laughing']]],
      [1,"Of course he is",[['C',"I told him this. He wanted to hear it from somebody with a diploma.",'panama-grin']]],
      [0,"He's from a tree",[['C',"We all have somebody on that side.",'panama-grin']]]]},
    {talk:[['C',"One day he's bigger than the cart. Then who pulls who?",'panama-warning']],q:["\"Who pulls who?\"","It's keeping him up at night."],a:[
      [2,"You take turns",[['C',"...Like with the good pillow."],['C',"Sí. We already know how to do this.",'panama-grin']]],
      [1,"He does. He's strong",[['C',"*He looks round, quickly.*",'panama-warning'],['C',"Who have you been talking to?"]]],
      [0,"Get a bigger cart",[['C',"She can hear you.",'panama-warning']]]]}],
  lovely:[['C',"Is perfect."],['C',"...I say it all the time. But this one, is true. Like all the others.",'panama-grin']],
  nice:[['C',"Is good. The boy says very good. He exaggerates.",'panama-grin']],
  poor:[['C',"I have had a worse evening."],['C',"Guatemala. A volcano.",'panama-warning']],
  bye:["The ice has melted","Somebody's fallen asleep. It's hard to tell."], ends:{night:"Goodnight, Panama",hug:"Hug Panama",kiss:"Kiss Junior goodnight"},
  goodnight:[['K',"Goodnight, Panama. Goodnight, Panama Jr.",'kaitlyn-warm-smile'],['C',"He says goodnight. He says it was the best one.",'panama-grin']],
  hug:[['C',"*He hugs you with one arm. The other arm has the drink.*",'panama-laughing'],['C',"Good. Strong. Don't spill."]],
  kiss:[['K',"Goodnight, Panama J-",'kaitlyn-warm-smile'],['C',"Wait."],['C',"He doesn't sleep if nobody says goodnight right. Since he was a branch."],['K',"May I?",'kaitlyn-bashful'],['C',"...Sí.",'panama-grin'],['C',"But keep it respectful. His father is watching.",'panama-warning']],
  kissed:[['C',"*He's looking at the water. He looks at it for quite a while.*"],['K',"Are you okay?",'kaitlyn-concerned'],['C',"There's something in my eye. Is a small umbrella."],['C',"Salud, chiquita.",'panama-grin'],['K',"Salud.",'kaitlyn-warm-smile']],
  gift:[['C',"This is for you. The very small one. It was his."],['C',"It doesn't work in the rain. We tried.",'panama-warning']], got:"Got A Very Small Umbrella!",
  off:[['C',"*He carries the boy off in the hat. The hat's very quiet.*"]],
  alone:[['K',"(...Did that pineapple just wave?)",'kaitlyn-questioning']],
  missed:["We waited. The boy drank yours.",{text:"...I don't know how. The glass was just empty.",face:'panama-warning'}],
  after:{poor:["The boy asks, was it the coconut? I tell him no. ...It was a little bit the coconut."],nice:["The boy keeps the glass. He won't let me wash it."],
    lovely:[["The boy asks about you. Every morning.","I say, she's a busy woman, she has turnips."],["He sleeps now. The whole night.",{text:"...Me too. Is perfect.",face:'panama-grin'}]]},
  about:{"Cap'n":[['after',["That Panama fella bought forty pounds of ice off me. Paid in buttons.","...Real good buttons."]]]},
  memory:["Salud","An evening down at the bay with Panama and Panama Jr."]
};
DATEW.Panama.shake=DATEW.Panama.goodnight;
GOODS.smallumbrella={name:"A Very Small Umbrella",value:0,kind:'quest',col:'#e8604c',noGift:true,flavor:"Paper, on a toothpick. It was Panama Jr.'s. It doesn't work in the rain. They tried."}; KEEPSAKES.push('smallumbrella');
eveMake('Panama',{can:()=>jrDone(),joke:true,byes:()=>['kiss','hug','night'],at:17*60,from:16*60,here:16*60,till:18*60,spot:DATE_LAMP,hers:[852,342],cam:[832,316,1.25],art:'evening_panama',at2:[0.52,0.42],keep:'smallumbrella',jrAt:[828,340,345],
  stops:{swing:{his:[[742,320],[742,272]],hers:[[700,320],[668,276]],cam:[704,206,1.2]},sand:{cut:1,dir:6,his:[[700,336],[392,530]],hers:[[728,342],[426,500]],cam:[424,482,1.25]}},jrStops:{swing:'swing',sand:'hand'},
  act:{his:[148,334],hers:[180,337],cam:[176,296,1.35],face:[2,6],pass:15,jr:[124,334,347],play:(n,next)=>evePicks(n,DATEW[n].mix,next)},
  last:{his:[148,334],hers:[180,337],cam:[176,292,1.35],face:[2,6],jr:[124,334,347],get clock(){ return sunsetHour()*60-20; }}});
/* (by the season's sunset, as Chason's: the sun's going down in the painting. The user, Dec 27) */
for(const [k,m] of [['at',-95],['from',-125],['here',-110],['till',-35]]) Object.defineProperty(DATEC.Panama,k,{get:()=>sunsetHour()*60+m,enumerable:true});
