/* ================================================================
   PHIL'S AFTERNOON AND LIL'S EVENING AT BAYSIDE PARK (Dec 27, 2026; how they work: 112-park-evenings.js). Friends' both. Phil's: she says yes to the
   chess at last; three in the afternoon, so he's back to open the bar (two real positions, one for each time: a mate in one). Lil's: Bella comes too,
   there's an agenda, and everything gets a label. Every word is here, to edit: ['K', words, face] is Kaitlyn's, ['C', words, face] theirs,
   ['Bella', words] what Bella does. To try them: ?alltest&evening=phil, ?alltest&evening=lil.
   ================================================================ */
DATEW.Phil={
  morning:"And I said yes to Phil's chess game! Three o'clock, at the park.", soon:"It's nearly three. Phil will be at the park.",
  cal:d=>"Chess with Phil at Bayside Park "+(d==="today"||d==="tomorrow"?d:"on "+d)+", three o'clock.", map:"Phil, three o'clock",
  invite:[['K',"Phil? About that game of chess.",'kaitlyn-side-eye'],['C',"No thanks, not today, or not really?",'phil-grin'],['K',"Yes, actually.",'kaitlyn-grin'],['C',"...",'phil-eureka'],['C',"I don't have anything ready for that one."],['K',"Outside, though. Down at the park.",'kaitlyn-warm-smile']],
  again:[['K',"Rematch?",'kaitlyn-grin'],['C',"I've been losing to you in my head all week.",'phil-hands-on-chin']],
  when:"{day}. Three o'clock. I've got to open at six.", other:"{day}'s fine, too. I'm mostly free till I'm not.",
  ask:["Three o'clock","{day}, at the park"], yes:"I'll be there", later:"Another day?", no:"Not really",
  agreed:[['C',"I'll bring the board."],['C',"You bring an excuse.",'phil-grin']],
  never:"There it is. That one I'm used to.", wet:"Rain all week. The board warps.",
  before:[["{day}. Three.","I'm not nervous. I dusted the pieces, is all."],["You know how the horse moves, right?",{text:"Just checking. No reason.",face:'phil-grin'}]],
  today:["Three o'clock. I've lost twice already.","I was playing myself."],
  letter:{from:"Phil",title:"Phil: today",text:["Kaitlyn,","Three o'clock. Bayside Park. Past the church, keep west.","You can have white.","Phil","P.S. Don't tell Lil it's at the park. She'll bring a clipboard."]},
  ready:["An afternoon with Phil","You'll be done before he opens."], go:"Let's go", wait:"One minute", waiting:"Take your time. It's the only thing on the clock.",
  meet:[['C',"On time. That's one move to you.",'phil-grin']],
  meet2:[['C',"One to nothing. I've made my peace with it."],['K',"Have you?",'kaitlyn-side-eye'],['C',"No.",'phil-no-drink']],
  wear:{everyday:"The flannel. Classic opening.",nightbloom:"That's not fair play.",sunday:"You dressed up to beat me. Okay.",coat:"Sharp. You look like somebody who knows openings."},
  shoes:[['K',"Where's the board?",'kaitlyn-questioning'],['C',"Later. I've been indoors since Tuesday."],['C',"Which way's the walk?"]],
  shoes2:[['C',"Walk first. It's a tradition. We've done it once."]],
  where:["Which way?","He's squinting at the sun like it owes him money."], stops:{oak:"The big oak",sand:"The beach"},
  oak:{talk:[['C',"I came out here my first day in town. Sat right there."],['C',"Gave the place a week. That was four years ago.",'phil-hands-on-chin']],
    q:["Why did he stay?","He's got one eyebrow up."],a:[
      [2,"You weren't bored yet",[['C',"...Still not.",'phil-eureka'],['C',"It's getting embarrassing.",'phil-grin']]],
      [1,"The mushrooms?",[['C',"The mushrooms helped."]]],
      [0,"The fishing?",[['C',"*He gives you a long, long look.*",'phil-no-drink']]]]},
  sand:{talk:[['C',"Look at that. Crab tracks."],['C',"Sideways. The whole way. Never once looks where it's going.",'phil-no-drink']],
    q:["What's he got against crabs?","\"Go on.\""],a:[
      [2,"It's a bug that learned to swim",[['C',"THANK you.",'phil-eureka'],['C',"I've been saying it for years. They just melt more butter."]]],
      [1,"One pinched you",[['C',"...Once."],['C',"I was thirty-one.",'phil-sad']]],
      [0,"I love crab",[['C',"And we were having such a nice afternoon.",'phil-sad']]]]},
  on:[['C',"All right. There's a bench. Let's see it.",'phil-grin']],
  act:[['C',"White's yours."],['C',"This has been set up at my place for about a year."],['K',"For who?",'kaitlyn-questioning'],['C',"Whoever said yes.",'phil-hands-on-chin'],{fade:'out',ms:500},{run:()=>passTime(25)},{wait:300},{fade:'in',ms:500},['K',"(He hasn't said one word in twenty minutes. He's having a wonderful time.)",'kaitlyn-side-eye'],['C',"Your move."]],
  act2:[['C',"White's yours. Winner keeps white."],{fade:'out',ms:500},{run:()=>passTime(25)},{wait:300},{fade:'in',ms:500},['K',"(He's hummed twice. I think that's bad news for him.)",'kaitlyn-side-eye'],['C',"Your move.",'phil-hands-on-chin']],
  /* the board (white in capitals, the far row first), and her three moves: [what it's called, from, to, what he says]; the first is the one */
  games:[{q:["Your move","You're white. He's left something open."],rows:["6k1","1b3ppp","8","8","8","2N5","3r1PPP","4R1K1"],
      a:[["The rook, all the way up",'e1','e8',[['C',"...",'phil-eureka'],['C',"Huh."],['K',"Is that...?",'kaitlyn-amazed'],['C',"That's checkmate."]]],["The knight, to the middle",'c3','d5',[['C',"Bold."],['C',"It isn't it. But it's bold. Put it back.",'phil-grin']]],["A little pawn, one step",'h2','h3',[['C',"That's the chess version of clearing your throat.",'phil-grin'],['C',"Try again."]]]]},
    {q:["Your move","You're white. He's looking at the bay on purpose."],rows:["5rk1","1b3ppp","2n5","7Q","8","3B4","5PPP","6K1"],
      a:[["The queen takes that pawn",'h5','h7',[['C',"*He looks at the bishop, way over there, looking right back at him.*",'phil-eureka'],['C',"...I forgot about him."],['K',"Checkmate!",'kaitlyn-big-smile'],['C',"I'd noticed.",'phil-hands-on-chin']]],["The bishop takes that pawn",'d3','h7',[['C',"Close. He just steps into the corner. Rude, but legal."],['C',"Again.",'phil-grin']]],["The king, for some air",'g1','f1',[['C',"He does look like he needs it."],['C',"Again.",'phil-grin']]]]}],
  did:[], 
  q2:[{talk:[['C',"Good game."],['K',"(That was a very big hole to leave in the back row.)",'kaitlyn-side-eye']],q:["Did he let you win?","He's putting the pawns away. One at a time."],a:[
      [2,"You said nine moves",[['C',"I did say that.",'phil-hands-on-chin'],['C',"I never said whose.",'phil-grin']]],
      [1,"I'm just that good",[['C',"You are."],['C',"You also hum when you've got something. I'd work on that.",'phil-grin']]],
      [0,"You'd never do that",[['C',"*He looks at the pelican. The pelican looks at him.*"],['C',"Never.",'phil-grin']]]]},
    {talk:[['C',"That's two."],['C',"My dad taught me. Never let me win. Not once. I was twenty-six before I beat him.",'phil-hands-on-chin']],q:["What did his dad say?","He's setting the king down very straight."],a:[
      [2,"\"Took you long enough\"",[['C',"...Word for word.",'phil-eureka'],['C',"Then he bought the whole bar a round. He doesn't even drink."]]],
      [1,"\"I'm proud of you\"",[['C',"He'd never say it. He had the waitress say it."],['C',"Runs in the family.",'phil-hands-on-chin']]],
      [0,"\"You cheated\"",[['C',"He checked."],['C',"Twice.",'phil-grin']]]]}],
  last:[['C',"*He sets all the pieces up again. He doesn't start a game.*"],['C',"That dog hasn't been by in a while."],['C',"The stupid one.",'phil-hands-on-chin'],['K',"Bella?",'kaitlyn-side-eye'],['C',"Is that her name."]],
  last2:[['C',"*He sets all the pieces up again. He leaves one off, for somebody to ask about.*",'phil-hands-on-chin'],['C',"I told you once I was waiting for the right night. With Lil.",'phil-thinking-of-lil']],
  q3:[{talk:[],q:["\"Is that her name.\"","He knows her name."],a:[
      [2,"You miss her",[['C',"She barked at a spoon, Kaitlyn. For ten minutes.",'phil-no-drink'],['C',"..."],['C',"It was a good ten minutes.",'phil-sad']]],
      [1,"I'll tell Lil you asked",[['C',"Don't.",'phil-no-drink'],['C',"...Tell her I've still got the spoon."]]],
      [0,"She goes to Cap'n's now",[['C',"...Does she.",'phil-sad'],['C',"Well. It smells like more over there."]]]]},
    {talk:[['C',"How would you know? If it was the right one."]],q:["\"How would you know?\"","He isn't grinning. It's odd."],a:[
      [2,"When you're tired of waiting",[['C',"...Huh.",'phil-eureka'],['C',"I didn't see that one coming. I see everything coming.",'phil-thinking-of-lil']]],
      [1,"When she laughs",[['C',"She yells."],['C',"...She yells a certain way.",'phil-thinking-of-lil']]],
      [0,"There's no right night",[['C',"That's what I tell people at closing. It never cheers anybody up.",'phil-hands-on-chin']]]]}],
  lovely:[['C',"I pour for a lot of people. Most of them talk the whole time."],['C',"This was better.",'phil-hands-on-chin']],
  nice:[['C',"Good game. Good company. I'd put it on the menu.",'phil-grin']],
  poor:[['C',"Well."],['C',"The bishop had fun.",'phil-grin']],
  bye:["It's getting on for five","He's got a bar to open."], ends:{night:"See you at the Toad",hug:"Hug him",shake:"\"Good game\""},
  shake:[['K',"Good game.",'kaitlyn-warm-smile'],['C',"Good game."],['C',"*It's a very serious handshake.*",'phil-grin']],
  goodnight:[['K',"See you at the Toad?",'kaitlyn-warm-smile'],['C',"Yours'll be poured."]],
  hug:[['C',"...Okay.",'phil-eureka'],['C',"That's solid form. Did Chason teach you that?"],['K',"Kind of.",'kaitlyn-grin'],['C',"Figures.",'phil-grin']],
  gift:[['C',"Here."],['K',"This is your king.",'kaitlyn-amazed'],['C',"You took it. Rules are rules."],['K',"What are you going to play with?",'kaitlyn-questioning'],['C',"I've been using a cork."],['C',"It's undefeated.",'phil-grin']], got:"Got Phil's King!",
  off:[['C',"Don't tell anybody I lost."],['C',"...Tell Lil I lost.",'phil-thinking-of-lil']],
  alone:[['K',"(He let me win.)",'kaitlyn-side-eye'],['K',"(...DID he?)",'kaitlyn-questioning']],
  missed:["I played the pelican. He took my queen.","Literally. She was cedar. Ask me again some time."],
  after:{poor:["I looked at that game again. We were both terrible.",{text:"It was nice.",face:'phil-grin'}],nice:["Somebody asked if I play chess. I said, \"Not indoors.\""],
    lovely:[["I replayed it. The whole game. Twice.",{text:"...You really were going to win.",face:'phil-hands-on-chin'}],["The cork lost to Chason last night. First loss.","He picked it up and apologized to it."]]},
  about:{Lil:[['today',["Phillip took his chess board out for a WALK. I saw him!",{text:"Who's he playing? I can play! I can learn to play by three!",face:'lil-flustered'}]],['after',["So he's a chess man. I got a book. The horse goes in an L.",{text:"An L, Kaitlyn. For LIL.",face:'lil-batting-eyelashes'}]]]},
  memory:["Nine Moves","An afternoon down at the bay with Phil"]
};
GOODS.philking={name:"Phil's King",value:0,kind:'quest',col:'#2a2420',noGift:true,flavor:"A black king, cedar, a little chewed. You won it fair and square. Probably."}; KEEPSAKES.push('philking');
/* the game: the board up over the view, her three moves; a wrong one goes back */
function philPlay(n,next){ const J=DATEW[n].games[DATE.two?1:0], set=()=>{ DATE.board={rows:J.rows,a:DATE.board?DATE.board.a:0}; };
  const go=()=>{ set(); const A=J.a, o=[[0,1,2],[1,0,2],[1,2,0],[2,0,1]][(DATE.seed+(DATE.tries||0))%4]; askFolk(dateObj(n),{title:J.q[0],sub:J.q[1],answers:o.map(i=>({name:A[i][0],say:[{run:()=>{ DATE.board.move={f:A[i][1],t:A[i][2],t0:G.t}; sfxAt('chess_move')>0||blip(210,0.05,0.09,'triangle'); }},{wait:900},...dateSays(n,A[i][3]),{run:()=>{ if(i===0){ DATE.board=null; next(); } else { DATE.tries=(DATE.tries||0)+1; go(); } }}]})),none:[{run:go}]}); };
  go(); }
eveMake('Phil',{at:15*60,from:14*60,here:14*60+30,till:17*60,home:true,spot:DATE_LAMP,hers:[848,342],cam:[830,316,1.25],art:'evening_phil',at2:[0.5,0.4],moment:true,keep:'philking',also:['phil-eureka'],
  stops:{oak:{his:[[700,340],[624,318],[578,290]],hers:[[728,346],[656,324],[618,292]],cam:[600,250,1.15]},sand:{cut:1,dir:6,his:[[700,336],[392,530]],hers:[[728,342],[424,500]],cam:[424,482,1.25]}},
  act:{his:[148,334],hers:[176,337],cam:[178,296,1.35],face:[2,6],pass:15,play:philPlay},
  last:{his:[148,334],hers:[176,337],cam:[186,296,1.35],face:[0,6],clock:16*60}});

/* ---------- Lil, and Bella ---------- */
DATEW.Lil={
  morning:"And it's Lil's evening at the park! There's an agenda. Half past six.", soon:"It's nearly half past six. Lil will be at the park. She's probably timing me.",
  cal:d=>"Bayside Park with Lil "+(d==="today"?"this evening":d==="tomorrow"?d:"on "+d)+", half past six SHARP.", map:"Lil, half past six SHARP",
  invite:[['K',"Lil? Want to come to the park with me some evening?",'kaitlyn-warm-smile'],['C',"The PARK? Is there something for sale?",'lil-eureka'],['K',"No.",'kaitlyn-grin'],['C',"...Nothing at ALL?",'lil-flustered'],['K',"It's just nice.",'kaitlyn-warm-smile'],['C',"I'll bring a bag anyway."]],
  again:[['K',"Want to go back to the park?",'kaitlyn-warm-smile'],['C',"I've already done a second agenda! It's color-coded!",'lil-friendly']],
  when:"{day}! Half past six, once I've counted the spoons.", other:"{day}'s good! I can move the spoons!",
  ask:["Half past six, SHARP","{day}, at the park"], yes:"I'll be there", later:"Another day?", no:"Never mind",
  agreed:[['C',"It's on the list. It's got its own color.",'lil-friendly'],['K',"What color?",'kaitlyn-questioning'],['C',"ORANGE, Kaitlyn.",'lil-batting-eyelashes']],
  never:"No, it's fine! I'll un-write it. I wrote it in marker, but it's FINE.", wet:"It's raining ALL WEEK! I'm not doing this hair in the rain!",
  before:[["I've got {day} down for the park. I laminated it.","You can't un-laminate, so be there."],["Is there a theme, for {day}? There should be a theme.","...I'm bringing a theme."]],
  today:["It's TODAY! I've had the label maker charging since noon!"],
  letter:{from:"Lil Raisin",title:"Lil: AGENDA",text:["AGENDA","6:30. Arrive. (Lamp.)","6:31. Say hello. (You.)","6:32. Say hello. (Me.)","6:45. Look at things that aren't for sale.","8:00. Feelings, if there's time.","Go past the church and keep west. I've labeled the path.","Lil","P.S. Bella's coming. She said so."]},
  ready:["An evening with Lil","And Bella. It'll be dark before you're done."], go:"Let's go", wait:"One minute", waiting:"ONE minute. I'm counting.",
  meet:[['C',"You're here! You're on TIME! I could CRY!",'lil-friendly'],['Bella',"*sits on your foot.*"]],
  meet2:[['C',"Six-thirty. ON the dot. I tell everybody about you.",'lil-friendly'],['Bella',"*sits on your other foot, for balance.*"]],
  wear:{everyday:"The good flannel! That's a forty-coin flannel. Don't let anybody tell you thirty.",nightbloom:"WHO made that. I'm not mad. I just need a NAME.",sunday:"Oh, you look like a wedding cake. The GOOD kind.",coat:"Is that wool? Let me feel. That's WOOL."},
  shoes:[['C',"I've got the label maker, a thermos, and a backup thermos."],['Bella',"*has brought a stick. It's for everybody.*"],['C',"Item one! Where do we start?",'lil-friendly']],
  shoes2:[['C',"I only brought ONE thermos. I'm growing.",'lil-batting-eyelashes'],['Bella',"*has brought the same stick.*"]],
  where:["Item one","\"There's a box to check.\""], stops:{oak:"The big oak",flowers:"The flowers"},
  oak:{talk:[['C',"Look at the SIZE of it. Where would you even KEEP it?"],['K',"It's a tree. They keep it here.",'kaitlyn-side-eye'],['C',"That's so sensible."],['C',"My mom would've had three. In the hall.",'lil-sad'],['C',"*click click click* She's labeled the oak. It says OAK."]],
    q:["Why does she label things?","Nobody ever asks. They just look."],a:[
      [2,"So nothing gets lost",[['C',"...",'lil-sad'],['C',"You remembered that. About the shoe.",'lil-flustered'],['C',"I'm fine. It's POLLEN."],['Bella',"*leans on her.*"]]],
      [1,"It looks nice",[['C',"It DOES look nice! Thank you! Nobody notices the SPACING!",'lil-friendly']]],
      [0,"Because you're bossy",[['C',"I'm not BOSSY! Sit THERE! No, THERE!",'lil-furious'],['Bella',"*sits there. No, there.*"]]]]},
  flowers:{talk:[['C',"Okay. Coral. Magenta. And whatever THAT is. I'd file that under \"loud.\""],['C',"Phillip gave me a flower once.",'lil-batting-eyelashes'],['C',"Well. He gave me a lemon.",'lil-flustered']],
    q:["What did she do with the lemon?","She's gone the color of the azaleas."],a:[
      [2,"You kept it",[['C',"...It's in the good drawer.",'lil-flustered'],['C',"It's very small now."]]],
      [1,"Lemonade?",[['C',"I THOUGHT about it! That's what a NORMAL person would've done!",'lil-flustered']]],
      [0,"You threw it at him",[['C',"That was a DIFFERENT lemon!",'lil-furious']]]]},
  on:[['C',"Item two! We're four minutes behind! It's fine! I built in five!",'lil-friendly']],
  act:[['C',"Now. This is what I do for fun."],['C',"Everything's worth something to somebody. You look at it, and you say WHAT. Out loud. And then you stick it on.",'lil-friendly'],['C',"You do the words. I'll do the clicking."]],
  act2:[['C',"They're still ON! Nobody's peeled a single one!",'lil-friendly'],['C',"Fresh roll. Let's go again."]],
  tags:[{q:["The bench","It's got a nail in it. Everybody says so."],a:[["ONE NAIL",[['C',"Honest! THAT'S good labeling!",'lil-friendly']]],["RESERVED",[['C',"For who?",'lil-friendly'],['C',"...Oh. For US.",'lil-flustered']]],["FREE",[['C',"FREE? Kaitlyn. NEVER.",'lil-furious'],['C',"I'm writing \"three-fifty\" on the back."]]]],at:[128,334,360]},
    {q:["The pelican","He's holding very still. He's never been appraised before."],a:[["NOT FOR SALE",[['C',"Smart. He'd haggle.",'lil-friendly'],['Bella',"*has never agreed with anything more.*"]]],["GENTLY USED",[['C',"*The pelican reads his label. Then he eats it.*",'lil-flustered'],['C',"That's a REVIEW."]]],["MANAGER",[['C',"...He does have the posture.",'lil-friendly']]]],at:[306,322,313]},
    {q:["The whole bay","She's holding the last bit of the roll."],a:[["PRICELESS",[['C',"You can't just PUT that.",'lil-furious'],['C',"...Put it. Put it right there.",'lil-friendly']]],["TO SHARE",[['C',"...I don't have a shelf for that one.",'lil-flustered'],['C',"I'll build one."]]],["AS IS",[['C',"As is."],['C',"...Yeah. I'd take it as is.",'lil-friendly']]]],at:[430,322,345]}],
  did:[['C',"*click* Item three.",'lil-flustered'],['C',"You're going to be Phillip."],['K',"I'm going to be what?",'kaitlyn-amazed']],
  did2:[['C',"Item three. An UPDATE.",'lil-batting-eyelashes']],
  q2:[{talk:[['C',"It's PRACTICE. I walk in. I look normal. I say, \"Hi, Phillip.\" And you say...?",'lil-flustered']],q:["You're Phillip","She's fixing her hat."],a:[
      [2,"\"Saved you the good stool.\"",[['C',"...",'lil-batting-eyelashes'],['C',"He'd say that. He DOES say that. He saves me that stool.",'lil-flustered'],['C',"Kaitlyn. He SAVES me that STOOL.",'lil-eureka']]],
      [1,"\"...Huh.\"",[['C',"That's HIM! That's EXACTLY him! I hate it!",'lil-furious'],['C',"Do it again.",'lil-batting-eyelashes']]],
      [0,"\"Hello, gorgeous!\"",[['C',"He would NEVER.",'lil-furious'],['C',"...Say it one more time.",'lil-batting-eyelashes']]]]},
    {talk:[['C',"I said \"hi\" to him. A NORMAL hi. And he said \"hi\" back, and he gave me a straw.",'lil-flustered'],['C',"It's orange.",'lil-batting-eyelashes']],q:["The orange straw","She's brought it. It's in a little bag."],a:[
      [2,"That's one of your top three",[['C',"TOP THREE!",'lil-eureka'],['C',"He knows my TOP THREE!"],['Bella',"*barks. It seemed like the moment.*"]]],
      [1,"It's a nice straw",[['C',"It's a VERY nice straw.",'lil-friendly']]],
      [0,"It's just a straw",[['C',"Don't you DARE.",'lil-furious']]]]}],
  last:[['C',"Eight o'clock. Feelings.",'lil-flustered'],['C',"I wasn't going to do this one. But it's on the agenda.",'lil-sad'],['C',"I yell. I know I yell."]],
  last2:[['C',"Eight o'clock. Feelings. I brought notes this time.",'lil-friendly'],['Bella',"*is asleep on the notes.*"],['C',"...I'll do it from memory."]],
  q3:[{talk:[['C',"When people hear me coming, do they go out the back?",'lil-sad']],q:["\"Do they?\"","Even the label maker's gone quiet."],a:[
      [2,"I come in the front",[['C',"...You do.",'lil-sad'],['C',"Every day. You even wipe your feet."],['C',"NOBODY wipes their feet.",'lil-flustered']]],
      [1,"You yell because you care",[['C',"I yell because they put the FORKS in with the SPOONS!",'lil-furious'],['C',"...But that, too.",'lil-flustered']]],
      [0,"Well, Cap'n does",[['C',"GOOD!",'lil-furious'],['C',"...He always comes back, though. Him and his stupid feet.",'lil-sad']]]]},
    {talk:[['C',"If it was a real shop. With a door, and a bell on it. What would you call it?",'lil-sad']],q:["What would you call it?","She's got one blank label left."],a:[
      [2,"Raisin Brands. It's perfect",[['C',"...It IS perfect, isn't it.",'lil-friendly'],['C',"*click* There. That's official."]]],
      [1,"Phil and Lil's",[['C',"KAITLYN!",'lil-flustered'],['C',"...How big would the sign be?",'lil-batting-eyelashes']]],
      [0,"\"Junk\"",[['C',"It's CURATED!",'lil-furious']]]]}],
  lovely:[['C',"I'm not going to cry. I've got nowhere to put it.",'lil-sad'],['Bella',"*offers her the stick.*"]],
  nice:[['C',"This was good. I'd give it four stars. I've never GIVEN four.",'lil-friendly']],
  poor:[['C',"It's fine! It's FINE! We ran eleven minutes over, is all!",'lil-flustered']],
  bye:["Item nine: go home","Bella's asleep on your foot."], ends:{night:"Goodnight, Lil",hug:"Hug her",shake:"Shake on it"},
  shake:[['C',"Firm! GOOD. That's a signed deal.",'lil-friendly']],
  goodnight:[['K',"Goodnight, Lil. Goodnight, Bella.",'kaitlyn-warm-smile'],['C',"Goodnight! Walk on the LABELED side!",'lil-friendly']],
  hug:[['C',"You're so WARM. What are you, a STOVE?",'lil-flustered'],['C',"...Don't let go yet."],['C',"Okay. Now.",'lil-sad']],
  gift:[['C',"Hold still."],['C',"*click*",'lil-friendly'],['K',"You labeled me.",'kaitlyn-amazed'],['C',"Read it.",'lil-flustered'],['K',"...\"KEEPER.\"",'kaitlyn-bashful']], got:"Got A Label!",
  off:[['C',"Bella! UP! We've got a laminator to turn off!",'lil-friendly']],
  alone:[['K',"(I'm not taking it off.)",'kaitlyn-warm-smile']],
  missed:["I waited! With TWO thermoses!",{text:"...Bella ate the agenda. It's fine. We'll do it again.",face:'lil-sad'}],
  after:{poor:["I've done a new agenda. It's just the one word. It says \"RELAX.\"",{text:"I'm very nervous about it.",face:'lil-flustered'}],nice:["I went by the park this morning. The labels are still up.",{text:"I straightened one.",face:'lil-friendly'}],
    lovely:[["You've still got it on! The label!",{text:"...I'm not looking at you. I've got something in both eyes.",face:'lil-sad'}],["I moved a spoon this morning. Just to see. And I left it.",{text:"For an HOUR, Kaitlyn.",face:'lil-friendly'}]]},
  about:{Phil:[['today',["Lil closed up early. She had a thermos in each hand.","Should I be worried?"]],['after',["Lil said \"hi\" to me yesterday. Just \"hi.\" Then she stood there.",{text:"...It was a good hi.",face:'phil-thinking-of-lil'}]]],"Cap'n":[['after',["Found a label on my back this mornin'. Says \"WASH.\"","Been there since the weekend, I think."]]]},
  memory:["Keep","An evening down at the bay with Lil, and Bella"]
};
GOODS.lillabel={name:"A Label",value:0,kind:'quest',col:'#fff3c8',noGift:true,flavor:"It says KEEPER. It doesn't come off. You haven't tried."}; KEEPSAKES.push('lillabel');
/* (what she called the bench and the pelican is on them in the painting too: patches from tools/label_lil.py) */
let IMG_LILLAB=null; const lilLabelImg=()=>{ if(!IMG_LILLAB) IMG_LILLAB=fetchImg('assets/scenes/evening_lil_labels.png'); return imgOk(IMG_LILLAB)?IMG_LILLAB:null; };
const lilLabels=(c,x,y,w,h)=>{ const S=DATE.names||{}, im=lilLabelImg(); if(!im) return; const k=w/1600; [S[0],S[1]].forEach(t=>{ const R=LIL_LABELS[t]; if(R) c.drawImage(im,R[0],R[1],R[2],R[3],x+R[4]*k,y+R[5]*k,R[2]*k,R[3]*k); }); };
eveMake('Lil',{over:lilLabels,at:18*60+30,from:18*60,here:18*60+20,till:21*60,spot:DATE_LAMP,hers:[852,342],cam:[834,316,1.25],art:'evening_lil',at2:[0.5,0.57],push:[0.5,0.34,0.001],moment:true,keep:'lillabel',also:['lil-eureka','bella'],
  pal:{n:'Bella',spot:[832,358,2],stops:{oak:[[716,356],[640,340],[600,312]],flowers:[[856,400],[928,462],[928,520],[802,552]]}},
  stops:{oak:{his:[[700,340],[624,318],[578,290]],hers:[[736,346],[660,324],[624,292]],cam:[602,250,1.15]},flowers:{his:[[846,384],[918,446],[914,502],[782,534]],hers:[[868,378],[936,442],[936,508],[826,536]],cam:[802,490,1.15]}},
  act:{his:[366,332],hers:[408,332],pal:[386,344,0],cam:[372,296,1.2],face:[0,0],pass:25,play:(n,next)=>{ const W=DATEW[n]; DATE.tags=[]; DATE.names={}; lilLabelImg(); evePicks(n,W.tags.map(Q=>({...Q,a:Q.a.map(([t,L])=>['"'+t+'"',L,()=>{ sfxAt('park_label')>0||(blip(520,0.04,0.05,'square'),setTimeout(()=>blip(390,0.05,0.05,'square'),90)); DATE.tags.push([Q.at[0],Q.at[1],t,Q.at[2]]); DATE.names[W.tags.indexOf(Q)]=t; }])})),next); }},
  last:{his:[148,334],hers:[178,337],pal:[168,350,2],cam:[178,298,1.35],face:[2,6],clock:20*60}});
