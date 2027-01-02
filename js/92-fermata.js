/* ================================================================
   THE FERMATA (Dec 24, 2026; the plan: drafts/dungeons-draft.md, part 2; its hooks: js/89-dungeons.js; its walls and props: tools/ship_map.py)
   In order:
   - Panama, once he has his photo of Bigfoot, tells her about the ship (at the cove), and takes her from the jetty behind the sea cave's falls (js/98-sea-cave.js) in his boat (BOAT,
     shipBoat, drawBoatScene): not a word, and "Jajaja." on the other side. A at the foot of the gangplank goes back, any time. He waits on deck
     (PAN_PLACES' shipdeck).
   - Aboard it's the same night over and over: the clock's stopped (tickClock) until the Captain's relieved. The crew walk their watch with the same
     line each (CREW); lanterns she puts out are lit again when she comes back (LAMPS); the wheel turns by itself.
   - Four bells (BELLS), one a deck, each its own note; the crew whistle four notes over and over (whistleTick). Rung in that order, the rope across
     the quarterdeck's steps comes undone. Every note is drawn as it sounds (drawStave: on a real stave with a treble sign, in its bell's colour), so it can be
     done with the sound off.
   - What A finds (SHIP_LOOKS): every word is in SHIPW.
   - The Captain on the quarterdeck: THE CAPTAIN'S FIGHT, then capAfter.
   - The parcel, to Ginger (THE MURAMATSU).
   - Greg's locker on the gun deck (THE LOCKER), and Greg (GREG'S FIGHT), who isn't aboard: his note says "the big bridge", which is the boardwalk in Cypress Slough by
     Florida Man's fish camp (GREG_AT). Beaten, he gives up the Genji Gloves. Once the Heartwood's Ancient he writes, and in
     a second, harder fight (GREG_AGAIN, gregDue) he draws the blade he's been saving: the Excalipaw (gregPaw, SHIPW.paw), Tituba's.
   dungS('ship') (saved) is S here: aboard (the day she first came), rung (how many bells, in order), open (the rope's undone), recipe, captain (the day he
   was relieved), locker (she's read the door), sheet (the cheat sheet in the hold), note (she's opened it), greg (the day he was beaten), paw (the day he gave up the Excalipaw), met (she's met him), cut (cutlasses picked up).
   G.story.mura: {page (the order book shown), parcel, left (the day it was left with Ginger), letter (the day hers came), done}.
   To try it: ?alltest&ship, or shipTest('boat'|'deck'|'bells'|'gundeck'|'galley'|'hold'|'captain'|'fight'|'after'|'ginger'|'locker'|'greg'|'gregfight').
   ================================================================ */
const shipS=()=>dungS('ship'), aboard=()=>!G.indoors&&dungOf(G.area)==='ship', shipFree=()=>!!shipS().captain&&!SHIP.cap;        /* (relieved, and gone below: it's set, and the fog starts to go, partway through his goodbye) */
const SHIP={boat:null,crew:null,crewAt:null,tint:null,whT:4200,wh:null,marks:[],ropeT:-1,lamps:{},wrongT:-1e9,rungT:-1e9,wheel:0,looks:{},book:null,lock:null,cap:null,greg:null,bye:null};
const SHIPW=(()=>{ const C=(t,f)=>({say:'npc',who:{name:"The Captain"},text:t,...(f?{face:f}:{})}), CR=t=>C(t,'captain-relieved'), D=t=>({say:'npc',who:{name:"Deckhand"},text:t}), CK=t=>({say:'npc',who:{name:"The Cook"},text:t}),
  GR=t=>({say:'npc',who:{name:"Greg"},text:t}), FM=t=>({say:'npc',who:{name:"Florida Man"},text:t}), GI=(t,f)=>({say:'npc',who:FOLK_BY_NAME.Ginger.obj,text:t,...(f?{face:'ginger-'+f}:{})}), P=(t,f)=>({say:'npc',who:FOLK_BY_NAME.Panama.obj,text:t,...(f?{face:'panama-'+f}:{})});
  return {C,D,CK,GR,GI,P,
  /* ---------- getting there ---------- */
  offer:["You gave me the photo. So now I tell you something I don't tell.","In that cave there is water that falls. Behind it, more cave. I keep my boat there.",K('questioning',"What's on the other side?"),"A ship. She's been going to arrive for a hundred years.",
    "I went out one time to sell them pineapples.",K('questioning',"Did they buy any?"),"They said good evening. All of them. Every time.",P("If you want to see, go to the water. I'll be there first.",'warning')],
  water:[[K('questioning',"(The water goes right back into the dark. There's a ring in the post, and a bit of rope.)"),K('questioning',"(And no boat.)")],[K('concerned',"(You can hear a bell, if you hold your breath. A long way out.)")]],
  ask:{title:"The boat",sub:["He's holding it steady with one foot.","It's rocking a little. He isn't."],go:"Get in",no:"Not yet",not:["The fog's not going anywhere."]},
  back:{title:"Back to shore?",sub:["He's already untying it."],go:"Get in",no:"Not yet",not:["Okay. I have a sandwich."]},
  jajaja:[P("Jajaja.",'laughing')], jaja2:[K('side-eye',"(That's all he's going to say, isn't it.)")],
  boatOpt:"Back to shore",
  panama:[["They don't haggle. It's very sad.","I say a price, and they say good evening."],["I don't come any farther in than this. There's a man up there who writes down names."],["I sold a pineapple to the big one. Downstairs. The one with the gloves.",K('questioning',"Which big one?"),"You'll hear him."],
    ["You notice nobody here is late? A hundred years, and nobody is late."]],
  panamaAfter:[["It's quiet now. I took my hat off, and then I put it on again.","I was going to give them the pineapples for free. Tomorrow."],["She looks smaller, no? Without the fog."]],
  /* ---------- aboard ---------- */
  first:[K('amazed',"(It's a ship. It's a whole SHIP.)"),K('questioning',"(FERMATA, it says on the bell. In brass.)")],
  firstBook:K('concerned',"(...That's the one in Ginger's order book.)"),
  wait:"It's the same hour it was.",
  crew:[["Evening, miss. Mind the hatch."],["Good evening. Fog'll lift by morning."],["Evening. Nearly there now."],["Good evening, miss. Quiet night."]],
  crewK:[null,K('bashful',"Good evening."),K('questioning',"You said that already."),K('side-eye',"(Word for word.)")],
  lampOut:[K('questioning',"(It goes out like any other lamp.)")], lampBack:[K('concerned',"(I put that one out.)")],
  rope:["(There's a rope across the steps, and the knot's been wet for a hundred years.)","(It won't budge. It's a good knot.)"],
  whistle:[K('questioning',"(They're all whistling the same thing. Four notes, and round again.)")],
    rung:["Somewhere below, somebody gets to his feet.","Boots, overhead. More than one pair.","The whole ship's listening."],
  wrong:"Everybody sits down again.",
  open:[K('amazed',"(Something heavy just came undone, up on deck.)")], openHere:[K('amazed',"(The rope!)")],
  /* ---------- what A finds ---------- */
  cards:[["Don't tell us how it ends, miss. We like to find out."],["Your deal.","It's always my deal."]],
  cardsAsk:{title:"The card game",sub:"It's the same hand every time.",tell:"Tell them how it ends",leave:"Leave them to it",none:[]},
  cardsEnd:[K('questioning',"The one with the threes wins. He was going to fold."),"...","...I was going to FOLD?",K('warm-smile',"(Somebody laughs so hard his lantern goes out.)"),"Well, now we'll have to play another one."],
  cook:[["Supper's at eight bells, miss.",K('questioning',"There's nothing in the pot."),"There will be."],["You have to keep it moving, or it sticks.",K('concerned',"...Nothing sticks?"),"Nothing's the worst for it."]],
  cookRecipe:["You've found that, have you? It came aboard with the boxes in the hold.","Take it, miss. We've never once had the eggs."],
  recipeFalls:K('questioning',"(The bell's shaken something loose from the wall.)"),
  recipe:[K('questioning',"(It's a recipe card, in somebody's careful hand. Quiche.)"),K('questioning',"(Eggs, cream, thyme. Five... it says hearts. Artichokes, I think. I hope.)"),K('warm-smile',"(And on the bottom: \"He likes it with five.\")")],
  gotRecipe:"Got the Quiche Recipe!",
  shanty:[[K('questioning',"(A shanty book.)"),K('questioning',"(Whoever it belongs to drew a big R over every single rest.)"),K('bashful',"(I did that too. When I was six.)")],[K('questioning',"(R. R. R. There's one song that's nothing but.)")],[K('questioning',"(Inside the cover: \"Every Good Boy Does Fine.\")"),K('warm-smile',"(The lines, from the bottom up. That's how I learned it too.)")]],
  coffin:[[K('concerned',"(That's a coffin.)"),K('concerned',"(The lid's broken. ...The splinters go OUT.)")],[K('side-eye',"(Whoever it was, he folded the blanket.)")]],
  earth:[[K('questioning',"(Boxes and boxes of dirt. Somebody paid to ship DIRT.)"),K('questioning',"(It's not even good dirt. Gerald would be furious.)")],[K('questioning',"(FOREIGN SOIL. DO NOT PLANT.)")]],
  crate:[[K('questioning',"(A little crate, all by itself. SWEETBAY MUSIC. FRAGILE.)"),K('amazed',"(That's Ginger's shop!)"),K('questioning',"(It's locked. ...And somebody's been in it before.)"),K('side-eye',"(They nailed it up again very neatly. You can tell they felt bad.)")],[K('questioning',"(SWEETBAY MUSIC. FRAGILE. The Captain must have the key.)")]],
  sea:[[K('concerned',"(The sea's come in, and nobody's told them.)")]],
  log:[[K('questioning',"(The log. \"Fog. Holding our course.\")"),K('questioning',"(The next page. \"Fog. Holding our course.\")"),K('concerned',"(It goes all the way to the end, and then it starts over on top.)")],
    [K('questioning',"(The crew's roll, in the back. One of the names has been rubbed out.)"),K('side-eye',"(Next to it: \"Four letters, and he never stopped talking about his gloves.\")")]],
  logAfter:[[K('sad',"(The last line's in a different ink. \"Arrived.\")")]],
  wheel:[[K('questioning',"(It's turning. Nobody's got hold of it.)"),K('questioning',"(A little left. A little right. Like somebody who's done it all his life.)")]], wheelAfter:[[K('warm-smile',"(It's stopped.)")]],
  hammock:[[K('questioning',"(They're all rocking together. The ship isn't.)")]],
  bellAfter:[K('warm-smile',"(I don't think I should. They've only just got to sleep.)")],
  /* ---------- the Captain ---------- */
  capHello:[C("Good evening, miss. I don't have you on my list."),K('bashful',"I came over in the boat. ...The other boat."),C("We'll have you ashore by morning. There's a light due, off the port side. Any minute now."),
    K('questioning',"Captain... it's right there. You can see it from here."),C("I've been looking for it all night, miss. I'd have seen it."),K('sad',"You're here. You got here. It's been a hundred years."),C("..."),C("I'll thank you not to say so in front of the men.")],
  capAgain:[C("Good evening, miss. I don't have you on my list."),K('determined',"You do, though. We've done this part.")],
  capAsk:{title:"The Captain",sub:"His hand's on the hilt. It's shaking a little.",go:"\"The watch is over, Captain.\"",no:"Say good evening",not:[C("Good evening, miss. Mind the hatch.")]},
  capGo:[C("No one leaves his post on my ship."),C("ALL HANDS!")],
  man:"\"MAN YOUR POSTS!\"", manned:" come up through the deck!", load:"\"RUN OUT THE GUNS!\" Below, the gun deck starts to roll.", steady:"\"Steady as she goes.\" He shakes it off.",
  again:"One bell. Good evening, miss. It's the same night again.", kneel:"He goes down on one knee. The log's lying open in front of him.",
  capLost:[D("Mind the hatch, miss."),K('concerned',"Ow. ...Didn't we do this already?"),D("Good evening.")],
  relAsk:{title:"He's waiting for something.",sub:"The log's open, and there's a line for a name.",yes:"\"Captain, you're relieved.\"",how:"\"How long have you been out here?\"",nothing:"Say nothing"},
  relHow:[C("Since this evening, miss."),C("...It's been a long evening.")], relNothing:[C("..."),C("Somebody has to have the watch.")],
  relieved:[K('determined',"Captain, you're relieved."),{wait:2600},C("..."),CR("I stand relieved."),{wait:1100}],
  parcel:[CR("There's a parcel for Sweetbay. It's late."),K('warm-smile',"I'm going that way. I'll take it.")], gotParcel:"Got the parcel for Sweetbay!",
  shore:[CR("I never could find that shore."),K('warm-smile',"It's right there, Captain. See? That's the lighthouse, and that's Cap'n Dolph's porch light. He always forgets it."),{wait:1500},CR("...So it is."),{wait:900},CR("You'd better have this. I've seen what I was looking for.")],
  gotGlass:"Got the Spyglass!",
  bye:["Good night, miss.","Good night. Mind the hatch.","Night, miss. Would you look at that. Fog's lifting.","He did fold, you know.","I had it nearly thick enough."], byeK:K('warm-smile',"Good night."),
  capBye:[CR("Good night, miss."),K('warm-smile',"Good night, Captain.")],
  end:[{wait:1200},K('sad',"..."),K('warm-smile',"(He left his hat.)")],
  /* ---------- the Muramatsu ---------- */
  page:[GI("Oh, Kaitlyn. Can I show you something a little sad?"),GI("It's the shop's first order book. It came with the building, and the piano, and the mouse.")],
  page2:[GI("One flute, from Japan. By sea, on the Fermata. \"Expected.\"",'sad'),K('questioning',"When was it supposed to get here?"),GI("A hundred years ago in the spring. The ship never came in."),GI("Everybody who's had the shop has left the line there. In pencil you'd have rubbed it out, and it's ink, so..."),GI("...Well. You'd have to know for certain.",'blush')],
  parcelOpt:"The parcel", fluteOpt:"The flute",
  give:[K('warm-smile',"I've got a delivery for you. Sorry it's late."),GI("I'm not expecting any..."),{wait:700},GI("Kaitlyn. Where did you get this.",'surprised'),K('bashful',"The Captain asked me to bring it."),GI("...",'surprised'),
    GI("It has a hundred years of sea air in it. It'll want new pads, every one, and I'll have to send away for them."),GI("I can't just... I have to do this properly."),GI("I'll write to you when it's ready. A real letter.",'blush')],
  notYet:[GI("The pads haven't come yet. I've written to ask. Twice.",'blush'),GI("I'll send you a letter. I've already picked out the envelope.")],
  letter:{from:"Ginger",title:"Ginger: it's ready",text:["Dear Kaitlyn,","It's ready.","The pads came on Tuesday. I put in the last one this morning, and then I put the kettle on, because my hands were shaking, and then I forgot the kettle.","I haven't played it. I thought somebody else should be first.",
    "There's one thing left to do, and it's in the order book. Could you come by the shop? Any time before six. I'll have the good pen out.","Ginger","P.S. A wren was sitting on the case when I opened the shop. I let it stay."]},
  arrived:[GI("You'd better see this. I wanted somebody here when I did it.")], arrived2:[GI("There.",'blush'),{wait:600},GI("It wasn't ordered for anyone, you know. I looked. It only says who it's for on the last line."),GI("\"For whoever would play it.\""),GI("So.",'blush')],
  gotFlute:"Got the Muramatsu!",
  dracula:[{say:'dracula',text:"THAT flute?"},{say:'dracula',text:"FOUR NOTES! The whole way across! Some fool of a bosun got four notes out of it, and he NEVER STOPPED."},{say:'dracula',text:"I nearly staked MYSELF."},K('side-eye',"You were on the boat?"),{say:'dracula',text:"...I like boats."},
    K('side-eye',"Somebody'd been in the crate, too. They nailed it up again."),{say:'dracula',face:'dracula-sad',text:"I heard the Captain tell the mate that there was a Muramatsu in the hold."},{say:'dracula',face:'dracula-offended',text:"I heard MURAMASA. The cursed blade! The sword that is never satisfied!"},
    {say:'dracula',face:'dracula-offended',text:"It is practically the same WORD!"},K('questioning',"So you opened somebody else's package."),{say:'dracula',face:'dracula-amazed',text:"In the dead of night. With my bare hands. And there, upon the velvet..."},{say:'dracula',face:'dracula-sad',text:"...a flute."},
    {say:'dracula',text:"I put it back. I used every nail."},K('warm-smile',"Very neatly. You felt bad."),{say:'dracula',face:'dracula-offended',text:"I felt NOTHING."},{say:'dracula',face:'dracula-sad',text:"...I felt a little bad."}],
  /* (with Dracula along, in the hold) */
  coffinD:[[K('concerned',"(That's a coffin.)"),{say:'dracula',face:'dracula-amazed',text:"Is it? I had not noticed."},K('concerned',"The lid's broken. The splinters go OUT."),{say:'dracula',face:'dracula-offended',text:"The latch stuck."},K('side-eye',"And the blanket?"),{say:'dracula',text:"One folds one's blanket, Kaitlyn. One is not an animal."}],
    [{say:'dracula',face:'dracula-sad',text:"It was a very long crossing."}]],
  crateD:[[K('questioning',"(A little crate, all by itself. SWEETBAY MUSIC. FRAGILE.)"),K('amazed',"That's Ginger's shop! ...Somebody's been in it before."),{say:'dracula',text:"There is no need to open it. It is a flute."},K('side-eye',"How do you know it's a flute?"),{say:'dracula',face:'dracula-amazed',text:"...It has the SHAPE of a flute."},K('side-eye',"It's a box.")],
    [K('questioning',"(SWEETBAY MUSIC. FRAGILE. The Captain must have the key.)"),{say:'dracula',text:"I am not looking at it."}]],
  gingerAfter:["I walk past the order book, and I open it, and it still says it. \"Arrived.\"","I've done it eleven times today."],
  /* ---------- Greg ---------- */
  door:"IF FOUND, RETURN TO:", lockHello:[K('questioning',"(A locker. \"If found, return to...\" and then four letters to fill in.)"),K('questioning',"(...Return to WHO?)")],
  sheetPage:["HOW IT GOES","(do NOT lose this again)","red.   skip.   green.   red."],
  sheet:[[K('questioning',"(It's a cheat sheet for a tune. Somebody's done it in marker.)"),'page',K('questioning',"(Red, skip, green, red.)"),K('side-eye',"(...Red WHAT?)")],['page',K('questioning',"(Red, skip, green, red.)")]],
  lockWrong:"One knock, from the inside.", lockOpen:"The locker swings open.", lockTry:"Try it", lockLeave:"Leave it",
  note:["Nice try.","The big bridge.","Midnight. Bring friends.","- G."], noteK:[K('side-eye',"(Nice TRY? I got it RIGHT.)"),K('questioning',"(...What big bridge?)")], noteAgain:[K('side-eye',"(The big bridge. Midnight. Bring friends.)"),K('questioning',"(The only thing around here that goes over any water is that boardwalk in the slough.)")],
  gingerRest:[K('questioning',"Ginger, what do you call it when a tune skips one?"),"A rest. It's a note too, you know. It only holds still.",{text:"...My first teacher used to write an R over mine, so I wouldn't run past them.",face:'ginger-blush'}],
  gregSaw:"There's somebody enormous on the boardwalk. He's waving.",
  gregHello:[GR("You FOUND it! The BIG BRIDGE!"),K('side-eye',"This is a boardwalk."),GR("It goes over WATER! What do YOU call that?"),K('questioning',"...You're not a ghost."),GR("A what?"),K('questioning',"Everybody else on that ship's a ghost."),GR("I thought they were just shy! I was in that locker on and off since MARCH!")],
  gregDay:[K('side-eye',"It said midnight. It's the middle of the day."),GR("It's midnight SOMEWHERE!")],
  gregDuel:[GR("Name's Greg. I collect swords. FAMOUS ones. All of them real, I checked."),GR("These gloves? They do everything twice. I've never lost a fight, and I've never finished a sandwich in one go."),GR("So! You and your friends, and me and my friends! My friends are the swords!")],
  gregAsk:{title:"Greg",sub:"He's laying them out in order of how famous they are.",go:"\"All right, Greg.\"",no:"Not yet",not:[GR("Take your time! It's a BRIDGE! They stay where you put them!")]},
  gregBack:[GR("You came back! I've polished everything!")],
  gregLost:[GR("THAT was a good one! Did you see it? You were there!"),GR("Go again? Whenever you like! I'll be right here! On the BRIDGE!")],
  gregWon:[GR("HA! ...Ha! Oh, that was the BEST one."),GR("Nobody's ever done that. You did all of it, and you only had the ONE of everything."),GR("Here. Hold still. Hold THIS still."),{run:()=>sfxAt('ship_pen')},{wait:900}],
  /* the blade he's been saving (the user, Dec 24): the last thing in the fight, once he'd have gone down. Each: what he says (or what's seen), how long it stays */
  paw:[["\"WAIT! Wait. Time out.\"",1900],["\"You're GOOD. You're the best I've EVER fought.\"",2300],["\"There's one I've never drawn. I've been SAVING it.\"",2400],["\"For a truly WORTHY opponent. For YOU!\"",2300],["\"The most LEGENDARY blade of them ALL!\"",2400],
    ["\"BEHOLD! EXCALI...\"",2300],["\"...paw?\"",2000],["\"It's got little TOES.\"",2200],["\"This is for a CAT!\"",2300],["\"NINE YEARS I've been saving this!\"",2300]],
  /* (Jan 1, 2027, the user's: the last blade waits for a second fight, once the tree's Ancient: GREG_AGAIN) */
  gregNext:[GR("There's ONE I didn't draw! The LAST one! I'm SAVING it!"),K('questioning',"For what?"),GR("For NEXT time! Get STRONGER! Get your TREE stronger! I'll get stronger TOO! I'll do a PUSH-UP!")],
  gregAgain:[GR("KAITLYN! You got BIGGER! Not taller. BIGGER!"),K('side-eye',"Thanks, Greg."),GR("I did it! I did a PUSH-UP!"),K('questioning',"Just the one?"),GR("I did it REALLY WELL!"),K('questioning',"Didn't you give me your gloves?"),GR("I got OVEN MITTS! TWO pairs! I wear them on top of EACH OTHER! That's everything TWICE!")],
  gregAgainAsk:{title:"Greg",sub:"He's wearing four oven mitts.",go:"\"Let's see it, Greg.\"",no:"Not yet"},
  gregLetter:{from:"Greg",title:"Greg: NEXT TIME IS NOW",text:["KAITLYN!","IT'S GREG! FROM THE BRIDGE!","I can see your tree from here. It got HUGE! So I did my push-up. I did it this MORNING. I'm READY.","Remember the blade I was SAVING? I'm DONE saving it! Come back to the BRIDGE and let's DO THIS!","Bring snacks. I'm out of snacks.","GREG","P.S. Florida Man helped me with the stamp. It's a picture of him."]},
  gregAgainWon:[GR("HA! ...Ha! I KNEW it'd be you!")],
  gregPaw:[GR("Here. It's YOURS. I tried it on. It goes on my THUMB.")], pawFits:K('grin',"I know somebody it'll fit."), pawLater:K('questioning',"(...I'd have to know a cat.)"),
  gregSharpie:[K('questioning',"(Under GREG, in the same marker, it says KAITLYN. He's spelled it right and everything.)"),K('questioning',"Greg... why were you even on that ship?"),GR("Going home! Was that not the Pensacola ferry?"),K('concerned',"..."),GR("I THOUGHT it was taking a while!")],
  gregCat:[GR("How's the cat? Is she LEGENDARY?")],
  gregAfter:[[GR("Kaitlyn! How are the gloves? Did you finish a sandwich yet? You CAN'T, can you!")],[GR("The old captain never came back up. Nice fella! Never once checked my ticket!")],[K('warm-smile',"Greg, Pensacola's just down the coast. You could walk."),GR("And leave the BRIDGE?")]],
  /* he and Florida Man, whose dock it is */
  gregFlor:met=>[FM("HEY! BIG FELLA! That there's my DOCK!"),GR("It's a BRIDGE!"),FM("It's a DOCK! I got PAPERWORK!"),GR("...Is it LAMINATED?"),FM("You BET it is."),GR("(Oh, he's GOOD.)"),K(met?'side-eye':'questioning',met?"(It's a menu.)":"(Who's THAT?)")],
  florBet:FM("FIVE BUCKS ON THE LITTLE ONE!"), florWon:FM("HA! Pay up, turtle."), florLost:FM("Turtle says that's five bucks."),
  gregBoth:[[GR("Me and him race now! He's on the mower!"),K('questioning',"Who's winning?"),FM("The mower.")],[FM("He can stay. He's holding up my dock."),GR("BRIDGE!")]],
  florGreg:["There's a fella on my dock says it's a BRIDGE. Says it's a DUEL. I said I'll bring the chair."],
  capnBridge:[K('questioning',"Cap'n, is there a big bridge around here?"),"In Sweetbay? *scratches beard* Only thing that goes over any water is that boardwalk out in the slough.","Wouldn't call it big. Who's asking?"],
  sword:{excalibur:"\"EXCALIBUR! It came out of a LAKE!\"",durandal:"\"DURANDAL! It can cut a MOUNTAIN! I've tried!\"",masamune:"\"The MASAMUNE! It goes straight through whatever you're holding up!\"",joyeuse:"\"JOYEUSE! It changes color thirty times a day!\"",tizona:"\"TIZONA! Everybody's afraid of this one! I'M afraid of it!\"",burt:"\"And now... EXCALIBURT!\""},
  burt:"\"DEVASTATING!\"", both:"\"Now I'm using BOTH hands!\"",
  cutlass:"Got a Rusty Cutlass!",
  }; })();

/* ================= things found here ================= */
Object.assign(GOODS,{
  parcel:{name:"Parcel for Sweetbay",value:0,kind:'quest',pic:'sweetbay music crate',col:'#8a6a44',flavor:"SWEETBAY MUSIC. FRAGILE. It's a hundred years late, and somebody packed it very carefully."}});
if(!GOODS.quicherecipe) GOODS.quicherecipe={name:"Quiche Recipe",value:0,kind:'quest',col:'#efe2c0',flavor:"A card in somebody's careful hand. \"He likes it with five.\""};
Object.assign(EQUIP,{spyglass:{name:"Spyglass",slot:'acc',desc:"The Captain's. He's seen what he was looking for. +12% critical hit chance, and its owner can't be Blinded.",own:()=>!!G.gear.spyglass,perks:{crit:0.12,immune:['blind']}}});

/* ================= sounds (made up, till there are recordings: 57-sfx-moments.js has their names) ================= */
/* the four bells: how many steps above the stave's bottom line (E) its note is, its colour, its pitch: low C, E, high C and G, as they're written. The locker's
   word is read off them (THE LOCKER): red is G, green is E. The order they're rung in is BELL_ORDER */
const BELLS={hold:{h:-2,col:'#8fb0ff',f:261.6,cracked:true},gundeck:{h:0,col:'#6fe89a',f:329.6},galley:{h:5,col:'#ffd866',f:523.3},shipdeck:{h:2,col:'#ff6f5e',f:392}}, BELL_ORDER=['gundeck','galley','shipdeck','hold'];
const shipOut=()=>fxOut(), shipSnd=(id,made)=>{ if(!sfxAt(id)&&AC) try{ made(AC.currentTime); }catch(e){} };
function shipTone(f,t,dur,vol,type,det){ const o=AC.createOscillator(), g=AC.createGain(); o.type=type||'sine'; o.frequency.value=f; if(det) o.detune.value=det;
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+0.006); g.gain.exponentialRampToValueAtTime(0.0001,t+dur); o.connect(g); g.connect(shipOut()); o.start(t); o.stop(t+dur+0.05); }
function shipNoise(t,dur,vol,f0,f1,q){ const n=AC.createBufferSource(), f=AC.createBiquadFilter(), g=AC.createGain(); n.buffer=noiseBuf; n.loop=true; f.type='bandpass'; f.Q.value=q||1; f.frequency.setValueAtTime(f0,t); f.frequency.linearRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(vol,t+dur*0.25); g.gain.linearRampToValueAtTime(0.0001,t+dur); n.connect(f); f.connect(g); g.connect(shipOut()); n.start(t); n.stop(t+dur+0.03); }
function bellSound(k,vol=1){ const Q=BELLS[k]; shipSnd('ship_bell_'+k,t=>{ const f=Q.f, v=0.2*vol;
    if(Q.cracked){ [[0.5,1.1,.7],[1,0.9,1],[1.03,0.7,.9],[2.31,0.4,.5],[3.17,0.25,.35]].forEach(([r,d,a])=>shipTone(f*r,t,d,v*a*0.8,'sine')); shipTone(f*1.01,t,0.35,v*0.22,'sawtooth'); shipNoise(t,0.16,v*0.5,2400,900,1.5); return; }
    [[0.5,3.2,.5],[1,2.8,1],[1.2,1.9,.35],[1.5,1.6,.28],[2,1.8,.55],[2.74,0.9,.3],[3.76,0.5,.18],[4.1,0.35,.14]].forEach(([r,d,a])=>shipTone(f*r,t,d,v*a,'sine',r>1?3:0)); shipNoise(t,0.05,v*0.4,5200,3000,1); }); }
function whistleNote(k,vol){ shipSnd('ship_whistle_'+k,t=>{ const f=BELLS[k].f*2, o=AC.createOscillator(), g=AC.createGain(), L=AC.createOscillator(), Lg=AC.createGain(); o.type='sine'; o.frequency.setValueAtTime(f*0.965,t); o.frequency.exponentialRampToValueAtTime(f,t+0.07);
    L.frequency.value=5.4; Lg.gain.value=f*0.008; L.connect(Lg); Lg.connect(o.frequency); const v=0.085*vol, d=0.52; g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(v,t+0.05); g.gain.setValueAtTime(v,t+d*0.7); g.gain.linearRampToValueAtTime(0.0001,t+d);
    o.connect(g); g.connect(shipOut()); o.start(t); L.start(t); o.stop(t+d+0.02); L.stop(t+d+0.02); shipNoise(t,d*0.9,v*0.10,f*1.5,f*1.7,2); }); }
const poleSound=()=>shipSnd('ship_pole',t=>{ shipNoise(t,0.5,0.05,900,420,1.1); shipNoise(t+0.45,1.0,0.035,500,260,0.8); });
const ropeSound=()=>shipSnd('ship_rope',t=>{ shipNoise(t,0.5,0.10,700,1500,3); shipNoise(t+0.45,0.25,0.16,400,160,0.9); shipTone(82,t+0.5,0.3,0.12,'sine'); });
const wheelClick=()=>shipSnd('ship_locker_turn',t=>{ shipTone(1250,t,0.04,0.045,'square'); shipNoise(t,0.04,0.06,2600,1800,2); });
const knockSound=()=>shipSnd('ship_locker_knock',t=>{ shipTone(118,t,0.17,0.34,'sine'); shipTone(236,t,0.08,0.10,'triangle'); shipNoise(t,0.05,0.12,700,300,1.2); });
const lockSound=()=>shipSnd('ship_locker_open',t=>{ shipTone(900,t,0.05,0.05,'square'); shipNoise(t+0.08,0.7,0.07,420,980,5); });
const gunsSound=()=>shipSnd('ship_guns',t=>{ [0,0.13,0.24,0.4].forEach((d,i)=>{ shipTone(62-i*3,t+d,0.6,0.38,'sine'); shipNoise(t+d,0.42,0.3,900,120,0.6); }); });
const rollSound=()=>shipSnd('ship_guns_roll',t=>{ shipNoise(t,1.5,0.16,140,320,0.9); [0.2,0.6,1.0].forEach(d=>shipTone(74,t+d,0.2,0.16,'triangle')); });
const penSound=t=>{ shipNoise(t,0.16,0.05,3200,4200,3); shipNoise(t+0.2,0.13,0.05,3000,3900,3); shipNoise(t+0.38,0.3,0.05,3400,2900,3); };

/* ================= pictures ================= */
/* the crew, the cook and Greg, one picture each till they have sheets (assets/sprites/stand_<id>.webp): how tall standing (world px at size 1), and where their feet's middle is across.
   A ghost has no feet to speak of: his picture fades out below the knee (ghostPic; seat: below the waist, for sitting at the table) */
const STAND={crewman:{H:74,mid:0.53},crewman2:{H:71,mid:0.5},crewman3:{H:69,mid:0.56},shipcook:{H:73,mid:0.55},greg:{H:100,mid:0.525}}, STAND_IM={};
const standIm=id=>{ const im=STAND_IM[id]||(STAND_IM[id]=fetchImg('assets/sprites/stand_'+id+'.webp')); return im.complete&&im.naturalWidth?im:null; };
function ghostPic(id,seat){ const T=SHIP.tint||(SHIP.tint={}), key=id+(seat?'-':''); if(T[key]) return T[key]; const im=standIm(id); if(!im) return null; const cv=document.createElement('canvas'); cv.width=im.naturalWidth; cv.height=im.naturalHeight; const c=cv.getContext('2d'); c.drawImage(im,0,0);
  c.globalCompositeOperation='destination-in'; const h=cv.height, q=c.createLinearGradient(0,0,0,h); q.addColorStop(0,'rgba(0,0,0,1)'); q.addColorStop(seat?0.46:0.70,'rgba(0,0,0,1)'); q.addColorStop(seat?0.66:0.97,seat?'rgba(0,0,0,0)':'rgba(0,0,0,.12)'); q.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=q; c.fillRect(0,0,cv.width,h); return T[key]=cv; }
/* one of them with his feet at x,y (view px), k: his size there; lean: tipped the way he's going */
function drawCrewStand(c,id,x,y,k,flip,a,seat,lean){ const D=STAND[id], im=id==='greg'||hlDrawing&&!seat?standIm(id):ghostPic(id,seat); if(!im) return; const w=im.width||im.naturalWidth, h=im.height||im.naturalHeight, s=D.H*k/h; c.save(); c.globalAlpha*=a; c.translate(x,y); if(lean) c.rotate(lean); if(flip) c.scale(-1,1); c.imageSmoothingEnabled=true; c.drawImage(im,-w*D.mid*s,-h*s,w*s,h*s); c.restore(); }
if(typeof PEOPLE_PORTRAITS!=='undefined') Object.assign(PEOPLE_PORTRAITS,{'the captain':'assets/sprites/portrait_captain.webp','captain-relieved':'assets/sprites/portrait_captain-relieved.webp',deckhand:'assets/sprites/portrait_crewman.webp','the cook':'assets/sprites/portrait_shipcook.webp',greg:'assets/sprites/portrait_greg.webp'});

/* Panama's boat, from the side, its bow to the left; two parts, what's behind whoever's in it and what's before: painted (Dec 25; PANBOAT, tools/build_boat.py) */
const boatPic=()=>PANBOAT.im||(PANBOAT.im=fetchImg('assets/sprites/panboat.webp')), boatPicIn=()=>{ const im=boatPic(); return im.complete&&im.naturalWidth>0||im._n>=8; };
/* at x,y (its waterline's middle), k view px a unit (she's 69 of them tall), flip: its bow to the right */
/* (out on the water: as dark as the hour, but toward its lamp. D: how light it is; made once for each) */
function boatPicAt(D){ const S=PANBOAT, im=boatPic(), key=Math.round(D*10); if(!im.complete||!im.naturalWidth||key>=10) return im; if(S.dk===key) return S.dkCv; const cv=S.dkCv||(S.dkCv=document.createElement('canvas')); cv.width=im.naturalWidth; cv.height=S.back[3]+4; const c=cv.getContext('2d'); c.drawImage(im,0,0);
  c.globalCompositeOperation='source-atop'; for(const p of [S.back,S.front]){ const g=c.createLinearGradient(p[0]+p[2]*0.06,0,p[0]+p[2],0), q=a=>'rgba(10,28,36,'+(a*(1-key/10)).toFixed(3)+')'; g.addColorStop(0,q(0.12)); g.addColorStop(0.3,q(0.42)); g.addColorStop(0.7,q(0.66)); g.addColorStop(1,q(0.74)); c.fillStyle=g; c.fillRect(p[0],p[1],p[2],p[3]); }
  S.dk=key; return cv; }
function drawSkiff(c,part,x,y,k,flip,bob,D=1){ const im=boatPicAt(D), S=PANBOAT, [sx,sy,w,h]=S[part]; if(!(im.naturalWidth||im.width)) return; c.save(); c.translate(x,y+(bob||0)); if(flip) c.scale(-1,1); c.rotate(Math.sin(G.t/1500)*0.012); c.scale(k*S.k,k*S.k); c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high'; c.drawImage(im,sx,sy,w,h,-S.mid,-S.water,w,h); c.restore(); }
const SKIFF_LAMP=[(PANBOAT.lamp[0]-PANBOAT.mid)*PANBOAT.k,(PANBOAT.lamp[1]-PANBOAT.water)*PANBOAT.k];
const skiffLamp=(x,y,k,flip)=>[x+SKIFF_LAMP[0]*(flip?-1:1)*k,y+SKIFF_LAMP[1]*k];

/* Greg in a fight: his own sheet once it's made (enemies/greg, then ENEMY_ANIM.greg is in js/data/art.js); till then one picture of him on guard, breathing, leaning into what he does */
const GREG_PIC={w:512,h:560,k:0.88};
if(typeof GREG_ART!=='undefined'){ const D=GREG_ART, [,,w,h,x,y]=D.stance.f[0]; ENEMY_ANIM.greg={k:D.k,img:'assets/sprites/enemy_greg.webp',stance:D.stance,attack:D.attack,attack2:D.attack2,eat:D.eat}; ENEMY_FPS_OF.greg={stance:8};          /* (tools/build_greg.py: facing the party, each trimmed frame with its place in its cell) */
  const de=drawEnemyArt; drawEnemyArt=function(c,sp,cx,footY,s,pose){ if(sp!=='greg'||!pose) return de(c,sp,cx,footY,s,pose); const im=enemySheet('greg'); if(!im) return false; const A=enemyAnim('greg',pose.kind)||D.stance, n=A.f.length, i=pose.f!=null?clamp(Math.floor(pose.f),0,n-1):Math.floor((pose.t||0)*enemyFps('greg','stance')/1000)%n, [sx,sy,w,h,ox,oy]=A.f[i], k=(s||1)*D.k/SC;
    c.save(); c.translate(cx,footY); c.scale(k,k); c.imageSmoothingEnabled=true; c.drawImage(im,sx,sy,w,h,ox-A.ax,oy-A.ay,w,h); c.restore(); return true; }; }
if(typeof ENEMY_ANIM!=='undefined'&&!ENEMY_ANIM.greg){ const f=[[0,0,GREG_PIC.w,GREG_PIC.h]], K={ax:GREG_PIC.w*0.595,ay:GREG_PIC.h-3,f}; ENEMY_ANIM.greg={img:'assets/sprites/stand_greg-guard.webp',k:GREG_PIC.k,standin:true,stance:K,attack:K,attack2:K};
  const de=drawEnemyArt; drawEnemyArt=function(c,sp,cx,footY,s,pose){ if(sp!=='greg'||!pose||!ENEMY_ANIM.greg.standin) return de(c,sp,cx,footY,s,pose); const im=enemySheet('greg'); if(!im) return false; const A=ENEMY_ANIM.greg.stance, k=(s||1)*ENEMY_ANIM.greg.k/SC, atk=pose.kind!=='stance', t=atk?clamp((pose.f!=null?pose.f:0)+(pose.t||0)/700,0,1):0, br=1+0.012*Math.sin((pose.t||G.t)/520);
    c.save(); c.translate(cx,footY); if(atk) c.rotate(-0.10*Math.sin(clamp(t,0,1)*Math.PI)); c.scale(k,k*(atk?1:br)); c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high'; c.drawImage(im,0,0,GREG_PIC.w,GREG_PIC.h,-A.ax,-A.ay,GREG_PIC.w,GREG_PIC.h); c.restore(); return true; }; }

/* ================= the boat over ================= */
/* where it lies: behind the sea cave's falls, by the jetty (Dec 24; it was at the cave's mouth); by the ship, at the foot of the gangplank (world px, the middle of its waterline) */
const BOAT_AT={grotto:{x:790,y:388,stand:[762,336],r:46,flip:false},shipdeck:{x:74,y:470,stand:[157,464],r:36,flip:false,behind:[[180,376],[64,508],[-80,508],[-80,300],[180,300]]}};      /* (behind: only what's left of the gangplank's edge shows; it lies alongside, under it) */
const SHIP_UP=[288,322];          /* (where she's set down: up on the deck, by him) */
const boatMay=()=>!!G.story.panPhoto||NO_SAVE&&!openingOn(), boatHere=()=>!G.indoors&&BOAT_AT[G.area]&&(G.area==='shipdeck'||boatMay())?BOAT_AT[G.area]:null;
const nearFeet=(x,y,r)=>Math.hypot(G.player.x-x,(G.player.y+9-y)*1.25)<r;
const nearBoat=(f=1)=>{ const Q=BOAT_AT[G.area]; return !G.indoors&&!!Q&&nearFeet(Q.stand[0],Q.stand[1],Q.r*f); };
const boatPan=()=>FOLK_BY_NAME.Panama.obj;
function askBoat(back){ const W=back?SHIPW.back:SHIPW.ask; talkingWith='Panama'; askFolk(boatPan(),{title:W.title,sub:W.sub[(G.day+(shipS().trips||0))%W.sub.length],none:W.not,answers:[{name:W.go,say:[{run:()=>shipBoat(back)}]},{name:W.no,say:W.not}]}); }
/* the crossing: BOAT_MS there, less back. No words. A press after a moment goes straight to the other side */
const BOAT_MS=11500, BOAT_BACK=6500;
/* the open sea behind them, painted, by night and by day (tools/build_story_backs.py): the same water in both, its horizon CROSSING of the way down. The water slides past below it, slower the further off */
const CROSSING=0.4996, SEA_BACK={}, crossingPic=k=>SEA_BACK[k]||(SEA_BACK[k]=fetchImg('assets/scenes/crossing_'+k+'.jpg')), crossingIn=()=>['night','day'].every(k=>{ const im=crossingPic(k); return im.complete&&im.naturalWidth>0||im._n>=8; });
function drawCrossing(c,W,H,hz,D,t,dir){ const at=(k,a)=>{ const im=crossingPic(k); if(!im.complete||!im.naturalWidth||a<=0) return false; const w=im.naturalWidth, h=im.naturalHeight, hs=h*CROSSING, reach=0.34, z=Math.max(hz/hs,(H-hz)/(h-hs),(W+2*reach*(H-hz))/w), x=(W-w*z)/2, sh=dir*(-reach+2*reach*t);
    c.save(); c.globalAlpha=a; c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high'; c.drawImage(im,0,0,w,hs,x-dir*5*t,hz-hs*z,w*z,hs*z);
    c.beginPath(); c.rect(0,hz,W,H-hz); c.clip(); c.translate(0,hz); c.transform(1,0,sh,1+0.012*Math.sin(G.t/1400),0,0); c.drawImage(im,0,hs,w,h-hs,x,0,w*z,(h-hs)*z); c.restore(); return true; };
  const n=at('night',D>=1?0:1), d=at('day',D); return n||d; }
function shipBoat(back){ const S=shipS(), ms=back?BOAT_BACK:S.trips?BOAT_MS*0.72:BOAT_MS, to=back?'grotto':'shipdeck'; S.trips=(S.trips||0)+(back?0:1);
  folkSheet('panama'); placeImg(to); placeExtras(to); if(!back) CREW_IS.forEach(standIm);
  const first=!back&&!S.aboard;
  farShip(); boatPic(); crossingIn(); playStory([{fade:'out',ms:700},{until:()=>farShipIn()&&boatPicIn()&&crossingIn()},{run:()=>{ SHIP.boat={t0:G.t,ms,back,pole:0}; setMusic(null); }},{fade:'in',ms:1100},{until:()=>!SHIP.boat||G.t-SHIP.boat.t0>=ms||SHIP.boat.skip},{fade:'out',ms:900},
    {run:()=>{ dungCall('leave',to); SHIP.boat=null; for(const k in SEA_BACK) delete SEA_BACK[k]; const from=G.area; G.area=to; placeRelease(from); placeRelease(to); const q=back?BOAT_AT.grotto.stand:SHIP_UP; const P=G.player; P.x=q[0]; P.y=q[1]-9; P.dir=back?6:1; P.moving=false; exitArmed=false; dungWas=null; panamaPlace(); }},
    {until:()=>areaReady()&&placeExtrasIn(to)},{run:()=>{ setMusic(areaMusic()); if(!back&&SHIP.crewAt!==G.area) crewSet(); }},{fade:'in',ms:900},{wait:500}].concat(back?[]:SHIPW.jajaja,first?SHIPW.jaja2.concat([{wait:500}],SHIPW.first,G.story.mura&&G.story.mura.page?[SHIPW.firstBook]:[]):[],[{run:()=>{ if(!back&&!S.aboard) S.aboard=G.day; }}])); }
{ const tap=storyTap; storyTap=function(){ if(SHIP.boat&&G.t-SHIP.boat.t0>1800){ SHIP.boat.skip=true; return; } if(SHIP.book){ bookTap(); return; } tap(); };
  const dw=drawWorld; drawWorld=function(...a){ if(SHIP.boat){ drawBoatScene(); if(!WIDE) drawHUD(); return; } return dw(...a); }; }
/* fog: soft banks, one picture stretched and slid */
let FOG_PIC=null;
function boatFogPic(){ if(FOG_PIC) return FOG_PIC; const cv=document.createElement('canvas'); cv.width=512; cv.height=128; const c=cv.getContext('2d'); let q=7; const r=()=>(q=(q*16807)%2147483647)/2147483647;
  for(let i=0;i<30;i++){ const x=r()*512, y=64+(r()-0.5)*64, R=16+r()*40, a=0.07+r()*0.17; for(const X of [x,x-512,x+512]){ c.save(); c.translate(X,y); c.scale(2.1,0.62); const g=c.createRadialGradient(0,0,0,0,0,R); g.addColorStop(0,'rgba(196,222,222,'+a+')'); g.addColorStop(1,'rgba(196,222,222,0)'); c.fillStyle=g; c.beginPath(); c.arc(0,0,R,0,TAU); c.fill(); c.restore(); } } return FOG_PIC=cv; }
function fogBand(c,W,y,h,speed,a,z){ const im=boatFogPic(), w=Math.round(512*z), x0=-Math.round((((G.t/1000*speed)%w)+w)%w); c.save(); c.globalAlpha*=a; c.imageSmoothingEnabled=true; for(let x=x0;x<W;x+=w) c.drawImage(im,x,y,w,h); c.restore(); }
/* how much of day it is out there, 0 to 1 */
function shipDay(){ const h=G.clock/60; return clamp(h-5.5,0,1)*clamp(sunsetHour()+0.8-h,0,1); }
const BOAT_CV=document.createElement('canvas');
/* the two of them, dark against the fog but for the lamp's side: K across, y their feet */
const BOAT_PUSH=4400, BOAT_HIM=[36,-1], boatPush=()=>Math.floor(G.t/BOAT_PUSH*PANBOAT.f.length)%PANBOAT.f.length;
/* his pole, from his hand over the side and down into the water at y (units; the folk's own place, boatFolk's), with the ring it makes there */
function boatPole(c,x,y,k,D){ const im=boatPic(), S=PANBOAT, [lx,ly,m]=S.line[boatPush()], [sx,sy,w,h]=S.pole, hx=BOAT_HIM[0]+lx*S.pk, hy=BOAT_HIM[1]+ly*S.pk, wy=16.5, L=(wy-hy)*Math.hypot(1,m), an=-Math.atan(m), ww=w*S.pk*1.06; if(!im.complete||!im.naturalWidth) return;
  const tx=hx+m*(wy-hy); c.save(); c.translate(x,y); c.rotate(Math.sin(G.t/1500)*0.02); c.scale(k,k);
  c.save(); c.translate(hx,hy); c.rotate(an); c.imageSmoothingEnabled=true; c.drawImage(im,sx,sy,w,h,-ww/2,0,ww,L); c.fillStyle='rgba(16,32,38,'+(0.5*(1-0.88*(D||0))).toFixed(3)+')'; c.fillRect(-ww/2,0,ww,L); c.restore();
  /* (a bit of it seen on down through the water) */
  c.save(); c.globalAlpha*=0.22; c.translate(tx,wy); c.rotate(an); c.drawImage(im,sx,sy,w,40,-ww/2,0,ww,9); c.restore();
  c.lineWidth=0.7; for(let i=0;i<2;i++){ const p=(G.t/1700+i*0.5)%1; c.strokeStyle='rgba(214,238,236,'+(0.5*(1-p)).toFixed(3)+')'; c.beginPath(); c.ellipse(tx,wy,1.6+p*7,0.6+p*2,0,0,TAU); c.stroke(); } c.restore(); }
function boatFolk(c,x,y,k,D){ const Z=3, cv=BOAT_CV, W=150*Z, H=130*Z; if(cv.width!==W){ cv.width=W; cv.height=H; } const q=cv.getContext('2d'), sway=Math.sin(G.t/1500)*0.02; q.setTransform(1,0,0,1,0,0); q.globalCompositeOperation='source-over'; q.clearRect(0,0,W,H); q.scale(Z,Z); q.translate(75,112);
  /* him, poling (one push every BOAT_PUSH ms); the pole from his lower hand down is drawn over the boat's side: boatPole */
  { const im=boatPic(), S=PANBOAT, [sx,sy,w,h,ox,oy]=S.f[boatPush()]; if(im.complete&&im.naturalWidth){ q.save(); q.translate(BOAT_HIM[0],BOAT_HIM[1]); q.scale(S.pk,S.pk); q.imageSmoothingEnabled=true; q.imageSmoothingQuality='high'; q.drawImage(im,sx,sy,w,h,ox,oy,w,h); q.restore(); } }
  q.save(); q.translate(-22,1); q.imageSmoothingEnabled=true; drawKaitlyn(q,0,0,6,0,false,false); q.restore();
  q.setTransform(1,0,0,1,0,0); q.globalCompositeOperation='source-atop'; const g=q.createLinearGradient(20*Z,0,140*Z,0); const dk=v=>(v*(1-0.88*(D||0))).toFixed(3); g.addColorStop(0,'rgba(34,40,42,'+dk(0.30)+')'); g.addColorStop(0.5,'rgba(18,34,40,'+dk(0.62)+')'); g.addColorStop(1,'rgba(14,30,38,'+dk(0.80)+')'); q.fillStyle=g; q.fillRect(0,0,W,H);
  c.save(); c.translate(x,y); c.rotate(sway); c.scale(k,k); c.imageSmoothingEnabled=true; c.drawImage(cv,-75,-112,150,130); c.restore(); }
function folkFrameOf(id,dir,i){ const A=typeof FOLK_ART!=='undefined'&&FOLK_ART[id], im=A&&folkSheet(id); if(!im) return null; const R=A.rows['idle_'+FOLK_DIRS[dir&7]]||A.rows.idle_down; return [im,...R[i%R.length]]; }
/* the ship, as it comes up out of the fog: the painted one (fermata_far.webp, from tools/build_far_ship.py, whose numbers these are: its
   middle, its waterline, the lanterns and stern windows, px), dark at night and in the fog, its lanterns green. x,y: the middle of its
   hull, at the water; k: 1 is about 250 px long. D: how light it is. Kept ready in three sizes, or its ropes would sparkle far off */
const FAR_SHIP={w:1073,h:632,mid:608,u:0.235,lamps:[[431,533,14],[482,510,13],[751,506,14],[774,524,13],[1043,417,19],[1062,435,16]],panes:[[975,550],[1002,547],[1027,541]]}, FAR_IM={};
const farShip=()=>FAR_IM.im||(FAR_IM.im=fetchImg('assets/sprites/fermata_far.webp'));
const farShipIn=()=>{ const im=farShip(); return im.complete&&im.naturalWidth>0||im._n>=8; };
function farShipMade(D){ const key=Math.round(D*12); if(FAR_IM.key===key) return FAR_IM.cv; const im=farShip(); if(!im.complete||!im.naturalWidth) return null; const mx=(a,z)=>'rgb('+a.map((v,i)=>Math.round(v+(z[i]-v)*D)).join()+')', S=FAR_SHIP, L=[];
  for(let n=0,w=S.w,h=S.h;n<3;n++,w=Math.round(w/2),h=Math.round(h/2)){ const cv=document.createElement('canvas'); cv.width=w; cv.height=h; const c=cv.getContext('2d'); c.imageSmoothingQuality='high'; if(n){ c.drawImage(L[n-1],0,0,w,h); L.push(cv); continue; }
    c.drawImage(im,0,0); c.globalCompositeOperation='multiply'; c.fillStyle=mx([92,122,140],[246,248,250]); c.fillRect(0,0,w,h); c.globalCompositeOperation='source-over'; c.globalAlpha=0.42-0.2*D; c.fillStyle=mx([23,48,58],[150,176,184]); c.fillRect(0,0,w,h);
    c.globalAlpha=1; c.globalCompositeOperation='destination-in'; c.drawImage(im,0,0); L.push(cv); }
  FAR_IM.key=key; return FAR_IM.cv=L; }
function drawShipFar(c,x,y,k,a,D,lit=1){ const L=farShipMade(D); if(!L) return; const S=FAR_SHIP, q=k*S.u, need=q*Math.abs(c.getTransform().a), im=L[need>0.5?0:need>0.25?1:2];
  c.save(); c.globalAlpha*=a; c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high'; c.drawImage(im,x-S.mid*q,y-S.h*q,S.w*q,S.h*q); c.restore();
  const at=(px,py)=>[x+(px-S.mid)*q,y+(py-S.h)*q];
  for(const [px,py,r] of S.lamps){ const [X,Y]=at(px,py), f=0.86+0.14*Math.sin(G.t/170+px); glowAt(X,Y,r*k*f,'#6affc0',0.62*a*lit); glowAt(X,Y,2.6*k,'#eafff4',0.95*a*(0.25+0.75*lit)); }
  for(const [px,py] of S.panes){ const [X,Y]=at(px,py); glowAt(X,Y,7*k,'#c8f0a0',0.3*a*lit); } }
function drawBoatScene(){ const Q=SHIP.boat, W=SCR_W, H=VIEW_H, t=G.t-Q.t0, p=clamp(t/Q.ms,0,1), q=Q.back?1-p:p, hz=H*0.44, k=(WIDE?H/330:1.32), T=G.t/1000;
  if(typeof colOff==='function') colOff();
  /* (the watch over, the fog's thin and it's whatever hour it is: D, how light) */
  const free=shipFree(), D=free?shipDay():0, fg=free?0.42:1, mx=(a,z)=>'rgb('+a.map((v,i)=>Math.round(v+(z[i]-v)*D)).join()+')', night=free?1:0;
  const sea=drawCrossing(b,W,H,hz,D,p,Q.back?-1:1);
  if(!sea){ const s=b.createLinearGradient(0,0,0,hz); s.addColorStop(0,mx([10,23,34],[108,158,188])); s.addColorStop(0.6,mx([22,48,58],[164,200,212])); s.addColorStop(1,mx([51,86,90],[222,232,224])); b.fillStyle=s; b.fillRect(0,0,W,hz+2);
  const w=b.createLinearGradient(0,hz,0,H); w.addColorStop(0,mx([47,84,88],[150,196,200])); w.addColorStop(0.35,mx([23,54,64],[74,136,150])); w.addColorStop(1,mx([8,23,32],[28,78,98])); b.fillStyle=w; b.fillRect(0,hz,W,H-hz); }
  if(!sea&&night&&D<0.9){ b.save(); for(let i=0;i<70;i++){ const X=(i*0.7548%1)*W, Y=Math.pow(i*0.5698%1,1.3)*hz*0.86; b.globalAlpha=(1-D)*(0.25+0.5*(i*0.317%1))*(0.75+0.25*Math.sin(T*1.3+i)); b.fillStyle='#e8f2ff'; const R=0.5+0.7*(i*0.413%1); b.beginPath(); b.arc(X,Y,R,0,TAU); b.fill(); } b.restore(); }
  /* the ship ahead, larger and plainer the nearer they get */
  const e=q*q*(3-2*q), sk=k*(0.24+0.62*e), sx=W*(0.30-0.05*e), sy=hz+3+8*e, sa=free?clamp(0.55+q,0,1):clamp((q-0.14)/0.5,0,1); if(sa>0){ drawShipFar(b,sx,sy,sk,0.94*sa,D,1-0.8*D); b.save(); b.beginPath(); b.rect(0,sy,W,H-sy); b.clip(); b.globalAlpha=0.22*sa; b.translate(0,2*sy); b.scale(1,-1); drawShipFar(b,sx,sy,sk,0.5,D,1-0.9*D); b.restore(); }
  fogBand(b,W,hz-46*k,96*k,-9,0.95*fg,1.5*k);
  /* the water: long low lines, sliding by */
  b.save(); for(let i=0;i<46;i++){ const d=((i*0.618)%1), y=hz+6+Math.pow(d,1.7)*(H-hz), z=0.3+d*1.5, sp=(10+38*d)*(Q.back?-1:1), L=(26+(i*37%60))*z, x=(((i*197.3+T*sp)%(W+240))+W+240)%(W+240)-120, al=(0.05+0.15*d)*(0.6+0.4*Math.sin(T*1.1+i*1.7)); b.fillStyle='rgba(170,214,210,'+al.toFixed(3)+')'; b.beginPath(); b.ellipse(x,y,L,0.55*z+0.25,0,0,TAU); b.fill(); } b.restore();
  /* the boat */
  const bx=W*(Q.back?0.44:0.60)-(Q.back?-1:1)*W*0.045*Math.sin(p*Math.PI/2)*2, by=H*(WIDE?0.80:0.70), bob=Math.sin(T*1.15)*1.5*k, bk=k*(WIDE?1.02:1.0), flip=!!Q.back;
  const [lx,ly]=skiffLamp(bx,by+bob,bk,flip), f=0.9+0.1*Math.sin(G.t/130)*Math.sin(G.t/370);
  { const R=120*bk*f, g=b.createRadialGradient(lx,ly,0,lx,ly,R), a=0.30*(1-0.8*D); [[0,1],[0.12,0.80],[0.3,0.46],[0.55,0.18],[0.8,0.045],[1,0]].forEach(([p0,v])=>g.addColorStop(p0,'rgba(255,184,96,'+(a*v).toFixed(4)+')')); b.save(); b.globalCompositeOperation='lighter'; b.fillStyle=g; b.fillRect(lx-R,ly-R,R*2,R*2); b.restore(); }
  b.save(); b.globalAlpha=0.5; b.fillStyle='#06131a'; b.beginPath(); b.ellipse(bx,by+5*bk,72*bk,6.5*bk,0,0,TAU); b.fill(); b.restore();
  for(let i=0;i<9;i++){ const yy=by+(8+i*7)*bk, ww=(13-i)*(0.7+0.3*Math.sin(T*2.3+i*1.3))*bk; b.fillStyle='rgba(255,190,104,'+(0.34*(1-i/9)*(1-0.8*D)).toFixed(3)+')'; b.beginPath(); b.ellipse(lx+Math.sin(T*1.7+i)*3*bk,yy,Math.max(1,ww),1.3*bk,0,0,TAU); b.fill(); }
  drawSkiff(b,'back',bx,by,bk,flip,bob,D);
  b.save(); if(flip){ b.translate(2*bx,0); b.scale(-1,1); } boatFolk(b,bx,by+bob-11*bk,bk,D); b.restore();
  drawSkiff(b,'front',bx,by,bk,flip,bob,D); b.save(); if(flip){ b.translate(2*bx,0); b.scale(-1,1); } boatPole(b,bx,by+bob-11*bk,bk,D); b.restore(); glowAt(lx,ly,16*bk*f,'#ffd890',0.9*(1-0.75*D)); glowAt(lx,ly,5*bk,'#ffffff',0.8*(1-0.6*D));
  if(T-(Q.poleT||-9)>2&&boatPush()>18&&boatPush()<24){ Q.poleT=T; poleSound(); }
  b.save(); b.globalAlpha=0.8*fg*fg; fogBand(b,W,by-44*k,84*k,16*(flip?-1:1),0.62,1.9*k); fogBand(b,W,H-70*k,104*k,30*(flip?-1:1),0.75,2.4*k); b.restore();
  const v=b.createRadialGradient(W/2,H*0.58,H*0.25,W/2,H*0.55,Math.max(W,H)*0.72); v.addColorStop(0,'rgba(4,12,18,0)'); v.addColorStop(1,'rgba(4,12,18,'+(0.72*(1-0.75*D)).toFixed(3)+')'); b.fillStyle=v; b.fillRect(0,0,W,H);
  blit(); }
/* he's in it whenever she's down there: wherever else he was, he's got there first */
const PAN_BOAT={id:'coveboat',at:[800,382],dir:6};
{ const F=FOLK_BY_NAME.Panama, seg=(place,id,at,dir,shop)=>({t0:0,t1:DAY_END+60,place,at,dir,reach:44,...(shop?{shop}:{}),on:()=>panamaPlace()===id,life:{spots:[[at[0],at[1],dir]],counter:null}});
  PAN_PLACES.push({id:'shipdeck',w:0,when:()=>aboard(),at:[256,340],dir:6,spots:[[256,340,6],[248,346,4],[262,336,2]],stock:[['lastpineapple',55],['chococigar',45],['salts',40],['blanket',65],['tonic',140],['antidote',30],['eyedrops',30]]});
  F.sched.push(seg('shipdeck','shipdeck',[256,340],6,'panama'),{...seg('grotto','coveboat',PAN_BOAT.at,PAN_BOAT.dir),reach:0.01});
  const pp=panamaPlace; panamaPlace=function(){ return !G.indoors&&G.area==='grotto'&&boatMay()&&!openingOn()&&!endingOn()?'coveboat':pp(); }; }
FOLK_TALK.Panama.lines.push({t:SHIPW.offer,once:'panboat',now:true,if:()=>G.area==='cove'&&!!G.story.panPhoto},
  ...SHIPW.panama.map(t=>({t,now:false,w:14,if:()=>G.area==='shipdeck'&&!shipFree()})),...SHIPW.panamaAfter.map(t=>({t,w:18,if:()=>G.area==='shipdeck'&&shipFree()})));
{ const opts=folkOptions; folkOptions=function(who){ const L=opts(who); if(who.name==='Panama'&&G.area==='shipdeck') L.splice(1,0,{id:'boat',name:SHIPW.boatOpt,run:()=>shipBoat(true)}); return L; }; }
function boatEnts(cam){ const Q=boatHere(); if(!Q) return []; const x=Q.x-cam.x, k=placeKait(Q.y)*0.82, y=Q.y-cam.y, bob=Math.sin(G.t/900)*0.8; const [lx,ly]=skiffLamp(x,y+bob,k,Q.flip);
  const cut=f=>()=>{ if(!Q.behind){ f(); return; } b.save(); b.beginPath(); Q.behind.forEach(([px,py],i)=>b[i?'lineTo':'moveTo'](px-cam.x,py-cam.y)); b.closePath(); b.clip(); f(); b.restore(); };
  return [{y:Q.y-8,o:'boat',f:cut(()=>{ if(!hlDrawing){ b.save(); b.globalAlpha*=0.35; b.fillStyle='#06121a'; b.beginPath(); b.ellipse(x,y+4*k,72*k,7*k,0,0,TAU); b.fill(); b.restore(); } drawSkiff(b,'back',x,y,k,Q.flip,bob); })},{y:Q.y+1,o:'boat',whole:true,f:cut(()=>{ drawSkiff(b,'front',x,y,k,Q.flip,bob); if(!hlDrawing) glowAt(lx,ly,14*k,'#ffd890',0.8); })}]; }
const boatLight=()=>{ const Q=boatHere(); if(!Q) return []; const [x,y]=skiffLamp(Q.x,Q.y,placeKait(Q.y)*0.82,Q.flip); return [{x,y,r:86,col:'#ffcf80',a:0.85,fl:1}]; };

/* ================= the crew ================= */
/* loops round the main deck, each walked by one of them (kept clear of the gangplank, Panama and the steps); at: where on it he starts, 0 to 1 */
const CREW_LOOPS=[[[300,250],[330,206],[400,200],[490,212],[545,224],[600,260],[590,330],[520,396],[430,385],[330,356],[300,312]],[[120,185],[160,170],[250,190],[330,200],[400,200],[545,224],[620,238],[610,330],[610,388],[520,398],[430,387],[330,358],[296,300],[250,262],[170,262],[124,240]]];
const CREW=[{loop:0,at:0},{loop:0,at:0.52},{loop:1,at:0.2},{at:[588,428],dir:-1,bosun:true}];
const CREW_V=0.021;
const crewWho={name:"Deckhand",ghost:'#a8f0de'};
/* which of the three each of them is (the user, Dec 24: not all alike), and their faces in the talk box */
const CREW_IS=['crewman','crewman2','crewman3'], crewFace=id=>({name:"Deckhand",art:id,ghost:'#a8f0de'});
if(typeof PEOPLE_PORTRAITS!=='undefined') for(const id of CREW_IS) PEOPLE_PORTRAITS[id]='assets/sprites/portrait_'+id+'.webp';
function crewSet(){ SHIP.crewAt=G.area; const H=(x,y,o)=>({id:'crewman',x,y,flip:false,t0:Math.random()*4000,line:0,talk:0,big:[1,0.95,1.05,0.98][o.i&3],...o});
  if(shipFree()){ SHIP.crew=[]; return; } CREW_IS.forEach(id=>{ standIm(id); portraitImg(id); });
  SHIP.crew=G.area==='shipdeck'?CREW.map((c,i)=>{ const id=['crewman','crewman3','crewman','crewman2'][i]; if(c.bosun) return H(c.at[0],c.at[1],{bosun:true,line:i,i,id}); const L=CREW_LOOPS[c.loop]; let len=0; const seg=L.map((p,j)=>{ const q=L[(j+1)%L.length], d=Math.hypot(q[0]-p[0],q[1]-p[1]); len+=d; return d; }); const o=H(0,0,{L,seg,len,d:c.at*len,line:i,i,id}); crewAt(o); return o; })
    :G.area==='gundeck'?[H(471,349,{seat:true,flip:true,i:0,id:'crewman3'}),H(560,355,{seat:true,i:1,id:'crewman2'}),H(474,393,{seat:true,flip:true,i:2})]
    :G.area==='galley'?[H(196,224,{id:'shipcook',cook:true,i:0,big:1})]:[]; }
function crewAt(o){ let d=((o.d%o.len)+o.len)%o.len; for(let j=0;j<o.L.length;j++){ if(d<=o.seg[j]){ const p=o.L[j], q=o.L[(j+1)%o.L.length], f=o.seg[j]?d/o.seg[j]:0; o.x=p[0]+(q[0]-p[0])*f; o.y=p[1]+(q[1]-p[1])*f; if(Math.abs(q[0]-p[0])>4) o.flip=q[0]>p[0]; return; } d-=o.seg[j]; } }
const crewUp=()=>shipS().rung>0||G.t-SHIP.rungT<2600;                  /* (a bell's been rung right: they're on their feet, listening) */
function crewTick(dt){ if(SHIP.crewAt!==G.area) crewSet(); const free=G.scene==='world';
  for(const o of SHIP.crew){ if(!o.L) continue; const d=Math.hypot(o.x-G.player.x,o.y-G.player.y-9), stop=d<34||o.talk>G.t||G.t-SHIP.rungT<2600; o.moving=!stop&&free; if(stop){ if(d<60) o.flip=G.player.x>o.x; } else if(free){ o.d+=dt*CREW_V*(placeKait(o.y)/1.24)*(0.92+0.05*o.i); crewAt(o); } } }
const crewTall=o=>STAND[o.id].H*o.big;
const crewEnts=cam=>(SHIP.crewAt===G.area&&SHIP.crew||[]).map(o=>{ const K=placeKait(o.y), x=o.x-cam.x, y=o.y-cam.y, bob=Math.sin((G.t+o.t0)/900)*1.3*K, a=0.88+0.05*Math.sin((G.t+o.t0)/700), seat=o.seat&&!crewUp(), T=G.t+o.t0;
  o.lean=(o.lean||0)+((o.moving?(o.flip?0.045:-0.045):0)-(o.lean||0))*0.06;
  return {y:o.y+(o.seat?-6:0),o:'crew'+o.i,f:()=>{ if(!hlDrawing&&!o.seat) glowFoot(x,y,K); drawCrewStand(b,o.id,x+(o.moving?Math.sin(T/420)*0.6*K:0),y+(seat?17*K:0)+(hlDrawing?0:bob-3*K),K*o.big*(seat?0.98:1),o.flip,hlDrawing?1:a,seat,hlDrawing?0:o.lean); }}; });
/* (a little cold light on the planks under each, for a shadow) */
const glowFoot=(x,y,K,a=1)=>{ b.save(); b.globalAlpha*=0.20*a; b.fillStyle='#8ff4d8'; b.beginPath(); b.ellipse(x,y,14*K,4.2*K,0,0,TAU); b.fill(); b.restore(); };
const nearCrew=()=>{ let best=null,bd=34; for(const o of SHIP.crewAt===G.area&&SHIP.crew||[]){ if(o.seat||o.cook) continue; const d=Math.hypot(o.x-G.player.x,(o.y-G.player.y-9)*1.2); if(d<bd){ bd=d; best=o; } } return best; };
function talkCrew(o){ const n=(SHIP.said||(SHIP.said={}))[o.i]=((SHIP.said||{})[o.i]||0)+1, R=SHIPW.crewK[Math.min(n,3)]; o.talk=G.t+4000; o.flip=G.player.x>o.x; G.player.dir=dirTo(o.x,o.y);
  const all=Object.values(SHIP.said).reduce((a,v)=>a+v,0); playStory(SHIPW.crew[o.line].map(t=>({say:'npc',who:crewWho,face:o.id,text:t})).concat(all===1||n>1&&n<4?[n===1?SHIPW.crewK[1]:R]:[])); }
const dirTo=(x,y)=>{ const a=Math.atan2(y-G.player.y-9,x-G.player.x); return ((Math.round(a/(Math.PI/4))+2)%8+8)%8; };

/* ================= the notes: whistled, rung and seen ================= */
/* a treble sign, its curl round the G line at x,y; u: an eleventh of the space between two lines */
function drawClef(c,x,y,u){ c.beginPath(); c.moveTo(x+u,y+2*u); c.bezierCurveTo(x-7*u,y,x-6*u,y-12*u,x+3*u,y-11*u); c.bezierCurveTo(x+12*u,y-9*u,x+9*u,y+7*u,x,y+7*u); c.bezierCurveTo(x-13*u,y+6*u,x-10*u,y-14*u,x+2*u,y-24*u); c.bezierCurveTo(x+9*u,y-31*u,x+4*u,y-42*u,x,y-33*u); c.bezierCurveTo(x-3*u,y-22*u,x+4*u,y+6*u,x+3*u,y+15*u); c.bezierCurveTo(x+2*u,y+20*u,x-5*u,y+19*u,x-4*u,y+15*u); c.stroke(); }
/* a little music stave, treble sign and all (the user, Dec 24: a real one, so its notes can be read), each note in its bell's colour. k: how big, a: how solid */
function drawStave(c,x,y,k,L,a,slots){ const W=(slots||L.length)*13+22, x0=x-W*k/2, dy=5*k; c.save(); c.globalAlpha*=a; c.lineCap='round'; c.fillStyle='rgba(8,20,28,.72)'; c.beginPath(); c.roundRect(x0-4*k,y-4*dy-7*k,W*k+8*k,4*dy+17*k,5*k); c.fill();
  c.strokeStyle='rgba(222,240,236,.72)'; c.lineWidth=0.8*k; for(let i=0;i<5;i++){ c.beginPath(); c.moveTo(x0,y-i*dy); c.lineTo(x0+W*k,y-i*dy); c.stroke(); } c.strokeStyle='rgba(236,248,244,.95)'; c.lineWidth=1.15*k; drawClef(c,x0+8*k,y-dy,dy/11);
  L.forEach((q,i)=>{ if(!q) return; const N=BELLS[q.k], X=x0+(24+i*13)*k, Y=y-N.h*dy/2, up=N.h<4?1:-1, sx=X+up*3*k; c.save(); c.globalAlpha*=q.a==null?1:q.a; glowAtOn(c,X,Y,9*k,N.col,0.7); if(N.h<0){ c.strokeStyle='rgba(222,240,236,.8)'; c.lineWidth=0.9*k; c.beginPath(); c.moveTo(X-5.4*k,y+dy); c.lineTo(X+5.4*k,y+dy); c.stroke(); }
    c.fillStyle=N.col; for(const [col,lw] of [['#0c1c22',2],[N.col,1.2]]){ c.strokeStyle=col; c.lineWidth=lw*k; c.beginPath(); c.moveTo(sx,Y-up*0.6*k); c.lineTo(sx,Y-up*13*k); c.stroke(); }
    c.strokeStyle='#0c1c22'; c.lineWidth=0.9*k; c.beginPath(); c.ellipse(X,Y,3.6*k,2.6*k,-0.35,0,TAU); c.fill(); c.stroke(); c.restore(); }); c.restore(); }
const glowAtOn=(c,x,y,r,col,a)=>{ if(c===b){ glowAt(x,y,r,col,a); return; } };
/* who whistles, here: the bosun on deck, one of the card players, the cook; in the hold it comes down the ladder */
function whistler(){ const C=SHIP.crewAt===G.area&&SHIP.crew||[]; if(G.area==='shipdeck'){ let best=null,bd=1e9; for(const o of C){ const d=Math.hypot(o.x-G.player.x,o.y-G.player.y); if(d<bd){ bd=d; best=o; } } return best; } if(G.area==='hold') return {x:716,y:236,tall:150,up:true}; return C[G.area==='gundeck'?1:0]||null; }
const whistleOn=()=>aboard()&&G.area!=='quarterdeck'&&!shipS().open&&!shipFree();
function whistleTick(dt){ if(!whistleOn()){ SHIP.wh=null; return; }
  if(SHIP.wh){ const w=SHIP.wh; w.t+=dt; while(w.n<4&&w.t>=w.n*640){ const o=w.o, d=Math.hypot(o.x-G.player.x,o.y-G.player.y); whistleNote(BELL_ORDER[w.n],G.scene==='world'?clamp(1.25-d/420,0.3,1)*(o.up?0.6:1):0.35); w.n++; }
    if(w.t>640*4+1500){ SHIP.wh=null; SHIP.whT=G.area==='shipdeck'?5200:6800; } return; }
  if(G.scene!=='world'||G.t-SHIP.rungT<2200) return; if((SHIP.whT-=dt)<=0){ const o=whistler(); if(o){ SHIP.wh={t:0,n:0,o}; if(!shipS().heard){ shipS().heard=1; } } } }
function drawNotes(cam){ const w=SHIP.wh; if(w){ const o=w.o, K=placeKait(o.y), a=clamp(w.t/200,0,1)*clamp((640*4+1500-w.t)/500,0,1); let x=o.x-cam.x, y=o.y-cam.y-(o.up?o.tall:crewTall(o)*(o.seat?0.8:1)+14)*K; x=clamp(x,46*K,viewWW()-46*K); y=Math.max(y,40); drawStave(b,x,y,1.16*K,BELL_ORDER.map((k,i)=>i<w.n?{k,a:clamp((w.t-i*640)/160,0,1)}:null),a,4); }
  /* the bell just rung: its own note, then how many are right so far */
  for(const q of SHIP.marks){ const t=G.t-q.t, a=clamp(t/160,0,1)*clamp((2700-t)/500,0,1); if(a<=0) continue; const K=placeKait(q.y)||1; drawStave(b,clamp(q.x-cam.x,46*K,viewWW()-46*K),Math.max(40,q.y-cam.y-q.h*K-8*K*easeOut(clamp(t/500,0,1))),1.16*K,q.L,a,q.L.length); } SHIP.marks=SHIP.marks.filter(q=>G.t-q.t<2700); }

/* ================= the bells ================= */
/* where each hangs: feet of what holds it, where she stands, its outline */
const BELL_AT={
  shipdeck:{at:[320,178],r:28,foot:164,mark:[322,112,16],swing:[323,84],poly:[[314,86],[319,82],[328,82],[333,86],[335,97],[339,106],[307,106],[311,97]]},
  gundeck:{at:[528,316],r:30,foot:300,mark:[523,262,16],swing:[523,222],poly:[[514,226],[519,221],[528,221],[533,226],[535,238],[539,248],[507,248],[511,238]]},
  galley:{at:[262,208],r:30,foot:60,over:true,mark:[262,92,8],swing:[262,48],poly:[[254,52],[258,48],[267,48],[271,52],[272,62],[277,71],[248,71],[252,62]]},
  hold:{at:[245,274],r:36,foot:262,mark:[246,262,48],swing:null,poly:[[230,196],[242,188],[256,192],[268,206],[274,226],[272,250],[262,262],[240,264],[224,254],[220,230],[223,210]]}};
const nearBell=(f=1)=>{ const Q=BELL_AT[G.area]; return Q&&nearFeet(Q.at[0],Q.at[1],Q.r*f)?Q:null; };
function ringBell(){ const S=shipS(), k=G.area, Q=BELL_AT[k]; G.player.dir=dirTo(Q.mark[0],Q.mark[1]); const mark=L=>{ SHIP.marks=[{x:Q.mark[0],y:Q.mark[1]+Q.mark[2]+30,h:34+Q.mark[2],t:G.t,L}]; };
  if(shipFree()){ mark([{k}]); playStory(SHIPW.bellAfter); return; }                    /* (its note still shows: the locker needs it) */
  bellSound(k); SHIP.ring=G.t; SHIP.wh=null; SHIP.whT=Math.max(SHIP.whT,4600);
  if(S.open){ mark([{k}]); return; } const n=S.rung||0;
  if(n&&BELL_ORDER[n-1]===k){ mark([{k}]); return; }                    /* (the one just rung: only its sound) */
  if(BELL_ORDER[n]===k){ S.rung=n+1; SHIP.rungT=G.t; mark(BELL_ORDER.map((q,i)=>i<=n?{k:q}:null)); if(n<3) say(SHIPW.rung[n]); else bellsDone(); recipeLoose(k); return; }
  mark([{k}]); recipeLoose(k); if(n){ S.rung=0; SHIP.wrongT=G.t; say(SHIPW.wrong); sfx('low_boom',0.5); } }
/* the quiche recipe hangs by the galley's bell, and that bell has to be rung to come to the Captain, so she can't go without it (the user, Dec 24): if she hasn't
   looked at the card by then, the bell shakes it down */
function recipeLoose(k){ if(k!=='galley'||shipS().recipe||shipFree()||story) return; playStory([{wait:1500},SHIPW.recipeFalls].concat(recipeSteps())); }
function bellsDone(){ const S=shipS(); S.open=true; S.rung=0; SHIP.wh=null;
  playStory([{wait:1500},{run:()=>{ ropeSound(); quake2(260); if(G.area==='shipdeck') SHIP.ropeT=G.t; }},{wait:700}].concat(G.area==='shipdeck'?SHIPW.openHere:SHIPW.open)); }
const quake2=ms=>{ SHIP.quake=G.t+ms; };
/* the rope across the foot of the quarterdeck's steps, tied round the ends of their side boards (ROPE.a, ROPE.c); let go, it drops and lies there */
const ROPE={a:[667,273],c:[654,357],foot:300};
/* a length of twisted rope along points P, like the painted ones: w px thick */
function drawRopeAlong(c,P,w){ const path=()=>{ c.beginPath(); P.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.stroke(); }; c.lineCap=c.lineJoin='round'; c.strokeStyle='#241a12'; c.lineWidth=w+1.9; path(); c.strokeStyle='#94805c'; c.lineWidth=w; path(); c.strokeStyle='rgba(206,184,136,.75)'; c.lineWidth=w*0.36; path();
  c.strokeStyle='rgba(50,36,22,.85)'; c.lineWidth=0.75; let d=0; for(let i=1;i<P.length;i++){ const [x0,y0]=P[i-1],[x1,y1]=P[i], L=Math.hypot(x1-x0,y1-y0)||1, ux=(x1-x0)/L, uy=(y1-y0)/L; for(;d<L;d+=2.7){ const x=x0+ux*d, y=y0+uy*d; c.beginPath(); c.moveTo(x-uy*w*0.5-ux*1.1,y+ux*w*0.5-uy*1.1); c.lineTo(x+uy*w*0.5+ux*1.1,y-ux*w*0.5+uy*1.1); c.stroke(); } d-=L; } }
const curve=(a,q,z,n=14)=>Array.from({length:n+1},(_,i)=>{ const t=i/n, u=1-t; return [u*u*a[0]+2*u*t*q[0]+t*t*z[0],u*u*a[1]+2*u*t*q[1]+t*t*z[1]]; });
function ropeEnts(cam){ const S=shipS(); if(G.area!=='shipdeck'||shipFree()||S.open&&SHIP.ropeT<0) return []; const t=S.open?clamp((G.t-SHIP.ropeT)/650,0,1):0, a=S.open?clamp((4200-(G.t-SHIP.ropeT))/900,0,1):1; if(a<=0) return [];
  const x0=ROPE.a[0]-cam.x, y0=ROPE.a[1]-cam.y, x1=ROPE.c[0]-cam.x, y1=ROPE.c[1]-cam.y, e=t*t, sag=Math.sin(G.t/1100)*0.7, mx=(x0+x1)/2-12+sag, my=(y0+y1)/2+12;
  return [{y:ROPE.foot,o:'rope',f:()=>{ b.save(); b.globalAlpha*=a; const wrap=(x,y,ux,uy)=>{ for(let i=0;i<3;i++) drawRopeAlong(b,[[x+i*2.9*ux-1.5,y+i*2.9*uy-5],[x+i*2.9*ux+1.6,y+i*2.9*uy+5.5]],2.4); };
      if(!S.open){ drawRopeAlong(b,curve([x0,y0],[mx-6,my],[x1,y1]),3); drawRopeAlong(b,curve([x0,y0+3],[mx-1,my+9],[x1,y1+3]),2.6); const kx=mx+2.4, ky=my+3; drawRopeAlong(b,curve([kx,ky+2],[kx-6,ky+9],[kx-3,ky+17],6),2.2); drawRopeAlong(b,curve([kx+1,ky+2],[kx+6,ky+8],[kx+2,ky+14],6),2.2); drawRopeAlong(b,[[kx-3.6,ky-3],[kx+3.4,ky+3.4]],4); drawRopeAlong(b,[[kx+3.2,ky-3.2],[kx-3,ky+3.6]],3.2); }
      else { drawRopeAlong(b,curve([x0,y0],[x0-9-12*e,y0+16+14*e],[x0-6-26*e,y0+38+8*e]),3); drawRopeAlong(b,curve([x1,y1],[x1-9-14*e,y1-16+22*e],[x1-4-34*e,y1-38+46*e]),3); }
      wrap(x0+1,y0,0.95,-0.42); wrap(x1+1,y1,0.95,-0.42); b.restore(); }}]; }
const deckRopeSolid=(x,y)=>{ if(shipS().open||shipFree()) return false; const [ax,ay]=ROPE.a,[cx,cy]=ROPE.c, t=(y-ay)/(cy-ay); return t>-0.35&&t<1.2&&x>ax+(cx-ax)*t-12&&x<ax+(cx-ax)*t+16; };

/* ================= the lanterns ================= */
const LAMPS={deckA:{x:362,y:85,at:[392,190],r:26},deckB:{x:719,y:130,at:[690,214],r:34},deckC:{x:113,y:280,at:[128,296],r:30},deckD:{x:681,y:420,at:[664,404],r:30}};
const nearLamp=(f=1)=>{ if(G.area!=='shipdeck'||shipFree()) return null; for(const k in LAMPS){ const L=LAMPS[k]; if(!SHIP.lamps[k]&&nearFeet(L.at[0],L.at[1],L.r*f)) return k; } return null; };
function lampOut(k){ const L=LAMPS[k], S=shipS(); SHIP.lamps[k]=G.t; G.player.dir=dirTo(L.x,L.at[1]-20); shipSnd('ship_lamp',t=>shipNoise(t,0.28,0.07,1600,500,0.8)); if(!S.lampOut){ S.lampOut=1; playStory([{wait:500}].concat(SHIPW.lampOut)); } }
lightsHere=(was=>function(area){ const L=was(area); if(area==='shipdeck'){ const out=Object.keys(SHIP.lamps); if(out.length) return L.filter(q=>!out.some(k=>q.x!==undefined&&Math.hypot(q.x-LAMPS[k].x,q.y-LAMPS[k].y)<46&&q.r<400)).concat(boatLight()); return L.concat(boatLight()); } return area==='grotto'?L.concat(boatLight()):L; })(lightsHere);
function lampsDark(cam){ for(const k in SHIP.lamps){ const L=LAMPS[k], x=L.x-cam.x, y=L.y-cam.y, t=G.t-SHIP.lamps[k]; b.save(); b.globalAlpha=clamp(t/250,0,1); b.globalCompositeOperation='multiply'; const g=b.createRadialGradient(x,y,2,x,y,34); g.addColorStop(0,'rgba(34,46,52,1)'); g.addColorStop(0.35,'rgba(60,76,82,1)'); g.addColorStop(1,'rgba(255,255,255,0)'); b.fillStyle=g; b.beginPath(); b.arc(x,y,34,0,TAU); b.fill(); b.restore();
    if(t<1500) for(let i=0;i<4;i++){ const q=clamp((t-i*150)/1000,0,1); if(q<=0||q>=1) continue; b.save(); b.globalAlpha=0.3*Math.sin(q*Math.PI); b.fillStyle='#c8d6d4'; b.beginPath(); b.arc(x+Math.sin(q*5+i)*4,y-6-q*26,2.5+q*5,0,TAU); b.fill(); b.restore(); } } }

/* ================= things drawn: the locker, the little crate, the cutlasses ================= */
const LOCKER={x:247,y:158,w:48,h:58,at:[248,176],r:30}, CRATE_S={x:568,y:292,w:62,h:20,at:[566,308],r:34};
const boxPic=(()=>{ const P={}; return (id,w,h,paint)=>{ if(P[id]) return P[id]; const z=5, cv=document.createElement('canvas'); cv.width=w*z; cv.height=h*z; const c=cv.getContext('2d'); c.scale(z,z); c.lineJoin=c.lineCap='round'; paint(c,w,h); return P[id]=cv; }; })();
const DOOR_W=324, DOOR_H=360, WHEEL_AT=[0.296,0.426,0.559,0.69], WHEEL_Y=0.65;      /* (the door's picture, stand_greg-locker.webp: its four blank wheels) */
let DOOR_IM=null; const doorIm=()=>{ const im=DOOR_IM||(DOOR_IM=fetchImg('assets/sprites/stand_greg-locker.webp')); return im.complete&&im.naturalWidth?im:null; };
/* the locker on the gun deck: a stout cupboard, that door on its front; open, it hangs ajar */
function lockerPic(open){ const im=doorIm(); if(!im) return null; return boxPic(open?'lockO':'lock',56,66,c=>{ c.translate(3,3); const INK='#1a120c', W=48, H=58, t=7;
    c.strokeStyle=INK; c.lineWidth=1.4; c.fillStyle='#3d281a'; c.beginPath(); c.moveTo(0,t); c.lineTo(5,0); c.lineTo(W+2,0); c.lineTo(W+2,H-6); c.lineTo(W-4,H); c.lineTo(W-4,t); c.closePath(); c.fill(); c.stroke(); c.fillStyle='#7a5232'; c.beginPath(); c.moveTo(0,t); c.lineTo(5,0); c.lineTo(W+2,0); c.lineTo(W-4,t); c.closePath(); c.fill(); c.stroke();
    if(!open){ c.imageSmoothingQuality='high'; c.drawImage(im,0,t,W-4,H-t); return; }
    c.fillStyle='#150d08'; c.fillRect(0,t,W-4,H-t); c.strokeRect(0,t,W-4,H-t); c.strokeStyle='#4a3524'; c.lineWidth=1.6; c.beginPath(); c.moveTo(3,t+15); c.lineTo(W-6,t+15); c.stroke(); c.fillStyle='#e8dcb8'; c.save(); c.translate(28,t+32); c.rotate(-0.08); c.fillRect(-8,-9,16,17); c.fillStyle='#4a3a5a'; for(let i=0;i<4;i++) c.fillRect(-6,-6+i*3.4,i===3?3:11,0.9); c.restore();
    c.save(); c.translate(0,t); c.transform(0.3,0.16,0,1,0,0); c.imageSmoothingQuality='high'; c.drawImage(im,0,0,W-4,H-t); c.restore(); }); }
const cratePic=()=>boxPic('crate',52,38,c=>{ c.translate(3,3); const INK='#1c120a'; c.strokeStyle=INK; c.lineWidth=1.3; c.fillStyle='#a27a4a'; c.beginPath(); c.moveTo(0,9); c.lineTo(6,0); c.lineTo(46,0); c.lineTo(46,22); c.lineTo(40,31); c.lineTo(40,9); c.closePath(); c.fill(); c.stroke(); c.fillStyle='#6d4c2c'; c.beginPath(); c.moveTo(40,9); c.lineTo(46,0); c.lineTo(46,22); c.lineTo(40,31); c.closePath(); c.fill(); c.stroke(); c.fillStyle='#b98f58'; c.beginPath(); c.moveTo(0,9); c.lineTo(6,0); c.lineTo(46,0); c.lineTo(40,9); c.closePath(); c.fill(); c.stroke();
    c.fillStyle='#8c6639'; c.beginPath(); c.rect(0,9,40,22); c.fill(); c.stroke(); c.strokeStyle='rgba(30,18,8,.55)'; c.lineWidth=0.8; for(const y of [16.3,23.6]){ c.beginPath(); c.moveTo(1,y); c.lineTo(39,y); c.stroke(); } c.fillStyle='#a57c4a'; c.strokeStyle=INK; c.lineWidth=0.9; for(const x of [0,35.6]){ c.beginPath(); c.rect(x,9,4.4,22); c.fill(); c.stroke(); }
    c.fillStyle='#24160c'; c.textAlign='center'; c.font='bold 5.2px '+FONT; c.fillText('SWEETBAY',20,15.6); c.fillText('MUSIC',20,22.4); c.font='bold 4.6px '+FONT; c.fillStyle='#8c2018'; c.fillText('FRAGILE',20,29.2); c.fillStyle='#c9a24a'; c.beginPath(); c.roundRect(17.4,6.8,5.2,4.6,1); c.fill(); c.stroke(); });
const picEnt=(o,Q,im,wide)=>({y:Q.y,o,sh:c=>{},f:cam=>{}});
function boxEnt(o,Q,im,cam){ const K=placeKait(Q.y)/1.2, s=K*Q.h/(im.height/5-6), w=im.width/5*s, h=im.height/5*s, x=Q.x-cam.x, y=Q.y-cam.y; return {y:Q.y,o,f:()=>{ if(!hlDrawing){ b.save(); b.fillStyle='rgba(4,10,12,.42)'; b.beginPath(); b.ellipse(x+2,y-1,w*0.52,5*K,0,0,TAU); b.fill(); b.restore(); } b.imageSmoothingEnabled=true; b.drawImage(im,x-w/2,y-h+3*s,w,h); }}; }
/* (the art folder's 'shop items/Sweetbay Music Crate', long and low; the drawn one till the pictures are in) */
function crateEnt(cam){ const Q=CRATE_S, im=shopCut('sweetbay music crate'); if(!im) return boxEnt('crate',{...Q,h:30},cratePic(),cam); const K=placeKait(Q.y)/1.2, w=Q.w*K, h=w*im.height/im.width, x=Q.x-cam.x, y=Q.y-cam.y;
  return {y:Q.y,o:'crate',f:()=>{ if(!hlDrawing){ b.save(); b.fillStyle='rgba(4,10,12,.42)'; b.beginPath(); b.ellipse(x+2,y-1,w*0.53,4.5*K,0,0,TAU); b.fill(); b.restore(); } b.imageSmoothingEnabled=true; b.drawImage(im,x-w/2,y-h,w,h); }}; }
const boxSolid=(Q,x,y,deep=9)=>{ const K=placeKait(Q.y)/1.2; return Math.abs(x-Q.x)<Q.w*K/2+8&&y>Q.y-deep&&y<Q.y+5; };
const CUTLASSES=[[322,282],[566,276],[452,404]], cutLeft=()=>shipFree()?CUTLASSES.map((p,i)=>i).filter(i=>!(shipS().cut||[]).includes(i)):[];
const nearCut=()=>G.area==='shipdeck'?cutLeft().find(i=>nearFeet(CUTLASSES[i][0],CUTLASSES[i][1],28)):undefined;
function cutEnts(cam){ if(G.area!=='shipdeck') return []; return cutLeft().map(i=>{ const [X,Y]=CUTLASSES[i], x=X-cam.x, y=Y-cam.y, K=placeKait(Y); return {y:Y,o:'cut'+i,f:()=>{ if(!hlDrawing){ b.save(); b.fillStyle='rgba(4,10,12,.4)'; b.beginPath(); b.ellipse(x+3*K,y,8*K,2.6*K,0,0,TAU); b.fill(); b.restore(); } b.save(); b.beginPath(); b.rect(x-50*K,y-80*K,100*K,80*K); b.clip(); b.translate(x,y-15*K); b.rotate(1.95+(i-1)*0.16); drawShopPic('rusty cutlass',0,0,46*K,46*K); b.restore(); }}; }); }

/* ================= what A finds ================= */
/* by place: at, r: where she stands; poly, foot (over: over everyone); lines or run; if */
const shipOne=(id,L)=>{ const n=(SHIP.looks[id]=(SHIP.looks[id]||0)+1); return L[(n-1)%L.length]; };
const shipDrac=()=>G.party.includes('dracula');      /* (he came over on it himself, in the coffin) */
const SHIP_LOOKS={
  gundeck:[{id:'cards',at:[516,406],r:52,foot:372,poly:[[477,344],[482,325],[497,316],[517,313],[538,316],[553,327],[556,344],[545,358],[517,365],[488,358]],if:()=>!shipFree(),run:()=>lookCards()},
    {id:'cardsA',at:[516,406],r:52,foot:372,poly:[[477,344],[482,325],[497,316],[517,313],[538,316],[553,327],[556,344],[545,358],[517,365],[488,358]],if:shipFree,lines:[[K('warm-smile',"(They left it face up. ...He'd have WON.)")]]},
    {id:'hammock',at:[790,250],r:34,foot:120,over:true,poly:[[745,85],[754,96],[762,110],[775,125],[795,142],[815,150],[848,152],[868,146],[874,153],[850,166],[828,180],[795,182],[768,172],[757,155],[750,133],[742,108]],if:()=>!shipFree(),lines:SHIPW.hammock}],
  galley:[{id:'recipe',at:[226,216],r:22,foot:60,over:true,poly:[[206,97],[221,98],[221,119],[206,118]],if:()=>!shipS().recipe,run:()=>lookRecipe()},
    {id:'cook',at:[176,238],r:34,size:'crew0',if:()=>!shipFree(),run:()=>lookCook()},
    {id:'shanty',at:[236,308],r:36,size:'shanty',lines:SHIPW.shanty}],
  hold:[{id:'coffin',at:[505,325],r:40,foot:310,poly:[[367,276],[389,240],[437,220],[520,236],[533,281],[518,309],[407,290]],get lines(){ return shipDrac()?SHIPW.coffinD:SHIPW.coffin; }},{id:'coffin',at:[450,232],r:40,foot:310,poly:[[367,276],[389,240],[437,220],[520,236],[533,281],[518,309],[407,290]],get lines(){ return shipDrac()?SHIPW.coffinD:SHIPW.coffin; }},
    {id:'sheet',at:[312,190],r:38,size:'sheet',run:()=>lookSheet()},{id:'earth',at:[402,196],r:36,foot:178,poly:[[372,128],[428,126],[432,170],[376,174]],lines:SHIPW.earth},
    {id:'crate',at:CRATE_S.at,r:CRATE_S.r,size:'crate',if:()=>!shipFree(),get lines(){ return shipDrac()?SHIPW.crateD:SHIPW.crate; }}],
  quarterdeck:[{id:'log',at:[725,330],r:40,foot:372,poly:[[748,282],[782,268],[812,284],[780,308]],get lines(){ return shipFree()?SHIPW.logAfter:SHIPW.log; }},{id:'log',at:[790,392],r:34,foot:372,poly:[[748,282],[782,268],[812,284],[780,308]],get lines(){ return shipFree()?SHIPW.logAfter:SHIPW.log; }},
    {id:'wheel',at:[555,226],r:40,foot:205,poly:Array.from({length:20},(_,i)=>[555+50*Math.cos(i*TAU/20),147+50*Math.sin(i*TAU/20)]),get lines(){ return shipFree()?SHIPW.wheelAfter:SHIPW.wheel; }}],
  shipdeck:[]};
const nearLook=()=>{ if(nearChest()) return null; let best=null,bd=1e9; for(const L of SHIP_LOOKS[G.area]||[]){ if(L.if&&!L.if()||!nearFeet(L.at[0],L.at[1],L.r)) continue; const d=Math.hypot(G.player.x-L.at[0],G.player.y+9-L.at[1]); if(d<bd){ bd=d; best=L; } } return best; };
function lookCards(){ let who=0; const w={name:"Deckhand",ghost:'#a8f0de'}, L=t=>typeof t==='string'?{say:'npc',who:w,face:['crewman2','crewman3'][who++%2],text:t}:t; const W=SHIPW.cardsAsk; const n=SHIP.looks.cards||0;
  playStory(shipOne('cards',SHIPW.cards).map(L).concat(n%2===1?[{run:()=>askFolk(w,{title:W.title,sub:W.sub,none:[{wait:1}],answers:[{name:W.tell,say:SHIPW.cardsEnd},{name:W.leave,say:[{wait:1}]}]})}]:[])); }
function lookCook(){ const S=shipS(); playStory((S.recipe&&!S.cookSaid?(S.cookSaid=1,SHIPW.cookRecipe):shipOne('cook',SHIPW.cook)).map(t=>typeof t==='string'?SHIPW.CK(t):t)); }
const recipeSteps=()=>SHIPW.recipe.concat([{run:()=>{ shipS().recipe=G.day; G.goods.quicherecipe=1; }},{popup:SHIPW.gotRecipe,item:{good:'quicherecipe'}}]);
/* the cheat sheet pinned to one of the boxes in the hold (the user, Dec 24: the locker's hint is to be found somewhere else, and trickier): marker, and only the bells' colours */
function lookSheet(){ const S=shipS(), first=!S.sheet; S.sheet=S.sheet||G.day; playStory(SHIPW.sheet[first?0:1].flatMap(q=>q==='page'?bookStep('sheet'):[q])); }
const SHEET_AT=[291,152], sheetInk=(c,w,h,z)=>{ const F='px "Comic Sans MS","Marker Felt","Chalkboard SE",'+FONT; c.fillStyle='#f3ead0'; c.beginPath(); c.moveTo(0,h*0.02); c.lineTo(w*0.52,0); c.lineTo(w,h*0.025); c.lineTo(w*0.985,h*0.55); c.lineTo(w,h*0.97); c.lineTo(w*0.4,h); c.lineTo(w*0.012,h*0.98); c.closePath(); c.fill();
  c.strokeStyle='rgba(120,90,40,.55)'; c.lineWidth=z; c.stroke(); c.strokeStyle='rgba(120,90,40,.22)'; c.beginPath(); c.moveTo(w*0.5,0); c.lineTo(w*0.49,h); c.moveTo(0,h*0.5); c.lineTo(w,h*0.51); c.stroke();
  const P=SHIPW.sheetPage; c.textAlign='center'; c.fillStyle='#20242c'; const put=(t,y,fs)=>{ c.font='bold '+fs+F; const k=Math.min(1,w*0.88/c.measureText(t).width); c.font='bold '+fs*k+F; c.fillText(t,w/2,y); }; put(P[0],h*0.20,h*0.125); put(P[1],h*0.335,h*0.072);
  const dot=(x,col)=>{ c.save(); c.translate(w*x,h*0.565); c.rotate(-0.2); c.fillStyle=col; c.beginPath(); c.ellipse(0,0,h*0.085,h*0.072,0,0,TAU); c.fill(); c.strokeStyle='rgba(20,24,32,.6)'; c.lineWidth=1.3*z; c.stroke(); c.restore(); }; dot(0.155,'#e0402e'); dot(0.625,'#2fae5a'); dot(0.855,'#e0402e');
  c.strokeStyle='#20242c'; c.lineWidth=2*z; c.lineCap='round'; c.beginPath(); c.moveTo(w*0.30,h*0.60); c.quadraticCurveTo(w*0.39,h*0.40,w*0.475,h*0.585); c.moveTo(w*0.445,h*0.565); c.lineTo(w*0.477,h*0.59); c.lineTo(w*0.487,h*0.535); c.stroke();             /* (a hop over the one skipped) */
  const W=P[2].split(/\s+/); [0.155,0.39,0.625,0.855].forEach((x,i)=>{ c.fillStyle='#20242c'; c.font='bold '+h*0.082+F; c.fillText(W[i],w*x,h*0.79); }); };
const sheetPic=()=>boxPic('sheet',34,26,c=>{ c.translate(3,3); c.fillStyle='rgba(10,6,2,.45)'; c.fillRect(1,1.6,28,20); sheetInk(c,28,20,0.5); c.fillStyle='#b9bec2'; c.strokeStyle='#1a120c'; c.lineWidth=0.6; c.beginPath(); c.arc(14,1.8,1.3,0,TAU); c.fill(); c.stroke(); });
const sheetEnt=cam=>({y:166,o:'sheet',f:()=>{ const w=34*0.72, h=26*0.72; b.save(); b.translate(SHEET_AT[0]-cam.x,SHEET_AT[1]-cam.y); b.rotate(0.10); b.imageSmoothingEnabled=true; b.drawImage(sheetPic(),-w/2,-h/2,w,h); b.restore(); }});
function drawSheetPage(){ const Q=SHIP.book, a=clamp(Q.t/260,0,1), w=WIDE?430:330, h=w*0.70, x=(LW-w)/2, y=Math.max(10,(VIEW_H-h)/2-(WIDE?0:30))+(1-a)*10; wipeBuf(); scrim(0.5*a); blit(); m.save(); m.scale(SC,SC); m.globalAlpha=a; m.translate(x+w/2,y+h/2); m.rotate(-0.025); m.translate(-w/2,-h/2);
  m.save(); m.shadowColor='rgba(0,0,0,.55)'; m.shadowBlur=16*SC; m.shadowOffsetY=5*SC; m.fillStyle='#f3ead0'; m.fillRect(3,4,w-6,h-8); m.restore(); sheetInk(m,w,h,1); m.fillStyle='#b9bec2'; m.strokeStyle='#1a120c'; m.lineWidth=1.2; m.beginPath(); m.arc(w/2,11,5,0,TAU); m.fill(); m.stroke(); m.restore(); }
function lookRecipe(){ playStory(recipeSteps()); }

/* ================= the hooks ================= */
for(const k in PLACES) if(!PLACES[k].key) PLACES[k].key=k;          /* (Panama's looked for by it: placePeople) */
/* the wheel, turning by itself: a little left, a little right (ship_wheel.webp, tools/build_fermata.py: what's behind it, the wheel, its post); its usual prop
   is left out while it turns, but for the edge it lays on her when she's behind it */
const WHEEL_ART={x:2250,y:385,w:520,h:595,cx:254.5,cy:254.7,f:900/4032}, wheelIm=()=>{ const im=SHIP.wheelIm||(SHIP.wheelIm=fetchImg('assets/sprites/ship_wheel.webp')); return im.complete&&im.naturalWidth?im:null; };
const wheelTurn=()=>{ const t=SHIP.wheel; return (8.5*Math.sin(t/2.7)+4*Math.sin(t/1.13+1)+1.5*Math.sin(t/0.61))*Math.PI/180; };
propEnts=(was=>function(key,aw,at,s,...a){ const L=was(key,aw,at,s,...a); if(key!=='quarterdeck'||!L.length||shipFree()||!wheelIm()||typeof PROPS==='undefined'||!PROPS[key]) return L; const W=WHEEL_ART, f=aw/PROPS[key].w, pi=propImg(key); let last=-1;
  PROPS[key].list.forEach(([sx,sy,w,h,x,y,base],i)=>{ if(!base||x<W.x-10||y<W.y-10||x+w>W.x+W.w+10||y+h>W.y+W.h+10||base>W.y+W.h||!L[i]) return; last=i; L[i]={y:L[i].y,f:()=>{ if(SHADE.her){ const [X,Y]=at(x*f,y*f); propShade(tintOf(key),i,pi,sx,sy,w,h,X,Y,w*f*s,h*f*s); } }}; });
  if(last>=0) L.push({y:L[last].y+0.01,f:()=>{ const im=wheelIm(), [X,Y]=at(W.x*f,W.y*f), k=f*s; b.save(); b.imageSmoothingEnabled=true; b.translate(X+W.cx*k,Y+W.cy*k); b.rotate(wheelTurn()); b.drawImage(im,W.w,0,W.w,W.h,-W.cx*k,-W.cy*k,W.w*k,W.h*k); b.restore(); b.drawImage(im,W.w*2,0,W.w,W.h,X,Y,W.w*k,W.h*k); }}); return L; })(propEnts);
function wheelBack(cam){ const im=wheelIm(), W=WHEEL_ART, k=W.f; if(im&&!shipFree()){ b.imageSmoothingEnabled=true; b.drawImage(im,0,0,W.w,W.h,W.x*k-cam.x,W.y*k-cam.y,W.w*k,W.h*k); } }
/* the gun deck's hammocks, rocking together till the watch is over (ship_hammocks.webp, tools/build_fermata.py: what's behind each, over it the hammock).
   Each is held by its two ends: [x in the sheet, where in the painting, w, h, its ends] in px of the game's painting (2160 across) */
const HAMMOCKS=[[0,374,53,375,185,[385,117],[738,63]],[375,1333,119,261,198,[1346,129],[1583,231]],[636,1769,194,341,263,[1780,203],[2098,371]]], HAM_H=263;
function drawHammocks(cam){ if(shipFree()) return; const im=SHIP.hamIm||(SHIP.hamIm=fetchImg('assets/sprites/ship_hammocks.webp')); if(!im.complete||!im.naturalWidth) return; const k=900/2160, T=G.t/1000, w=Math.sin(T*1.15), sy=1-0.045*w, sh=0.055*w;
  b.save(); b.imageSmoothingEnabled=true; b.translate(-cam.x,-cam.y); b.scale(k,k); for(const [X,x,y,W,H,[ax,ay],[cx,cy]] of HAMMOCKS){ if((x+W)*k<cam.x||x*k>cam.x+viewWW()) continue; b.drawImage(im,X,0,W,H,x,y,W,H); const m1=(cy-ay)/(cx-ax), c0=ay-m1*ax;      /* (the line between its ends stays put; the sag below it swings) */
    b.save(); b.transform(1-sh*m1,(1-sy)*m1,sh,sy,-sh*c0,(1-sy)*c0); b.drawImage(im,X,HAM_H,W,H,x,y,W,H); b.restore(); } b.restore(); }
const shipCommon={noHome:()=>true,
  enter(from){ const S=shipS(); SHIP.crewAt=null; SHIP.lamps={}; SHIP.marks=[]; SHIP.wh=null; SHIP.whT=2600; SHIP.said={}; CREW_IS.forEach(standIm); if(G.area==='galley') standIm('shipcook'); if(G.area==='quarterdeck'){ wheelIm(); if(!shipFree()) enemySheet('captain'); }
    if(G.area==='shipdeck'){ if(S.open&&!S.ropeSeen&&!shipFree()){ S.ropeSeen=1; SHIP.ropeT=G.t+500; setTimeout(ropeSound,500); } if(S.lampOut===1&&from&&from!=='cove'&&!shipFree()){ S.lampOut=2; SHIP.lampBack=true; } } },
  leave(to){ if(dungOf(to)!=='ship'){ const S=shipS(); S.rung=0; SHIP.tint=SHIP.wheelIm=SHIP.hamIm=null; SHIP.crew=null; SHIP.crewAt=null;  } },
  tick(dt){ crewTick(dt); whistleTick(dt); const S=shipS(); if(!shipFree()) SHIP.wheel+=dt*0.001; if(SHIP.lampBack&&G.scene==='world'&&G.t-dungSince>1600){ SHIP.lampBack=false; playStory(SHIPW.lampBack); }
    if(G.area==='galley'&&S.open&&!S.recipe&&G.scene==='world'&&!story&&G.t-dungSince>1400) lookRecipe();      /* (a game from before the bell did it) */
    if(G.area==='shipdeck'&&S.heard&&S.heard===1&&SHIP.wh&&SHIP.wh.t>3200&&G.scene==='world'&&!story){ S.heard=2; playStory(SHIPW.whistle); } return shipSceneTick(dt); },
  over(cam){ if(G.area==='shipdeck') lampsDark(cam); }, top(cam){ drawNotes(cam); capTop(cam); }};
let dungSince=0;
const shipAdd=(k,o)=>{ const D=DUNG[k]||(DUNG[k]={}); for(const f of ['enter','leave']){ const was=D[f], mine=(o[f]||shipCommon[f]); D[f]=function(x){ if(was) was(x); if(f==='enter') dungSince=G.t; mine(x); }; }
  const j=(f,mine)=>{ if(!mine) return; const was=D[f]; D[f]=was?function(...a){ was.apply(this,a); return mine(...a); }:mine; }; j('over',shipCommon.over); j('top',shipCommon.top); j('under',o.under); D.tick=shipCommon.tick; D.noHome=true; Object.assign(D,Object.fromEntries(['ents','solid','target','act','open','shut','a','max'].filter(f=>o[f]!==undefined).map(f=>[f,o[f]]))); };
/* (traced in js/data/highlights.js where it's there: the prop editor's Highlights layer) */
const shipTraced=(n,T)=>{ const S=n&&HL_SHAPES[G.area]&&HL_SHAPES[G.area][n]; return S?{...T,poly:S}:T; };
const shipLookT=L=>L.size==='shanty'?sizeT('shanty',SHANTY[0],SHANTY[1]+10,50,40):L.size?sizeT(L.size,196,224,120,130):shipTraced(L.id==='cardsA'?'cards':L.id==='earth'&&L.at[0]>360?'earth2':L.id,{poly:L.poly,y:L.foot,over:!!L.over}), bellTarget=Q=>shipTraced('bell',{poly:Q.poly,y:Q.foot,over:!!Q.over});
const shipLookA=L=>{ if(L.poly){ const n=L.poly.length; G.player.dir=dirTo(L.poly.reduce((a,p)=>a+p[0],0)/n,Math.min(L.foot,L.poly.reduce((a,p)=>a+p[1],0)/n+30)); } if(L.run) L.run(); else playStory(shipOne(L.id,L.lines)); };
/* (their order's the same in both: what A would do, and doing it) */
shipAdd('shipdeck',{a:['cove','gundeck'],max:()=>shipFree()?2:1,
  ents:cam=>boatEnts(cam).concat(crewEnts(cam),ropeEnts(cam),cutEnts(cam)), solid:(x,y)=>deckRopeSolid(x,y),
  open:to=>to==='cove'?false:to==='quarterdeck'?!!shipS().open||shipFree():true, shut:to=>{ if(to==='cove'){ askBoat(true); return; } playStory([K('questioning',SHIPW.rope[(SHIP.looks.rope=(SHIP.looks.rope||0)+1)>1?1:0])]); },
  target:()=>{ if(nearBoat()) return {o:'boat',box:null,x:BOAT_AT.shipdeck.x,y:BOAT_AT.shipdeck.y,w:190,h:130,whole:true}; const o=nearCrew(); if(nearBell()) return bellTarget(nearBell()); const c=nearCut(); if(c!==undefined) return sizeT('cut'+c,CUTLASSES[c][0],CUTLASSES[c][1],70,90); if(ropeNear()) return sizeT('rope',658,330,90,150); const k=!nearPerson()&&!o&&!dungDoor()&&nearLamp(); if(k){ const L=LAMPS[k]; return {oval:[L.x,L.y,9,12]}; } return o&&!nearPerson()?{x:o.x,y:o.y,bubble:true,o:'crew'+o.i,w:80,h:110}:null; },
  act:()=>{ if(nearBoat()){ askBoat(true); return true; } if(nearBell()){ ringBell(); return true; } const c=nearCut(); if(c!==undefined){ (shipS().cut||(shipS().cut=[])).push(c); gainDrop('rustycutlass'); playStory([{popup:SHIPW.cutlass,item:{good:'rustycutlass'}}]); return true; } if(ropeNear()){ DUNG.shipdeck.shut('quarterdeck'); return true; } const o=nearCrew(), k=!nearPerson()&&!o&&!dungDoor()&&nearLamp(); if(k){ lampOut(k); return true; } if(o&&!nearPerson()){ talkCrew(o); return true; } return false; }});
const ropeNear=()=>!shipS().open&&!shipFree()&&nearFeet(640,316,34);
shipAdd('gundeck',{a:['shipdeck','hold'],max:2,under:cam=>drawHammocks(cam),ents:cam=>crewEnts(cam).concat((im=>im?[boxEnt('locker',LOCKER,im,cam)]:[])(lockerPic(!!shipS().note))),solid:(x,y)=>boxSolid(LOCKER,x,y),
  target:()=>nearBell()?bellTarget(nearBell()):nearLocker()?sizeT('locker',LOCKER.x,LOCKER.y,80,120):nearLook()?shipLookT(nearLook()):null,
  act:()=>{ if(nearBell()){ ringBell(); return true; } if(nearLocker()){ lockerAct(); return true; } const L=nearLook(); if(L){ shipLookA(L); return true; } return false; }});
/* the shanty book, left open on the table */
const SHANTY=[238,243], shantyPic=()=>boxPic('shanty',30,18,c=>{ c.translate(15,10); c.rotate(-0.10); c.fillStyle='rgba(20,10,4,.35)'; c.beginPath(); c.ellipse(1,3,13,5,0,0,TAU); c.fill(); const INK='#24160c'; c.strokeStyle=INK; c.lineWidth=1; c.fillStyle='#7c2f28'; c.beginPath(); c.moveTo(-12,4.6); c.lineTo(-9.4,-5.4); c.lineTo(9.8,-5.4); c.lineTo(12,4.6); c.closePath(); c.fill(); c.stroke();
    c.fillStyle='#efe2bd'; c.lineWidth=0.7; for(const d of [-1,1]){ c.beginPath(); c.moveTo(0,3.4); c.quadraticCurveTo(d*5,1.2,d*10.6,3.2); c.lineTo(d*8.6,-5.6); c.quadraticCurveTo(d*4,-7.2,0,-5.2); c.closePath(); c.fill(); c.stroke(); } c.strokeStyle='rgba(70,50,60,.75)'; c.lineWidth=0.4; for(const d of [-1,1]) for(let i=0;i<4;i++){ c.beginPath(); c.moveTo(d*1.4,-3.6+i*1.7); c.lineTo(d*(8.2+i*0.4),-4+i*1.8); c.stroke(); } c.strokeStyle='#a02a22'; c.lineWidth=0.8; for(const [x,y] of [[-6,-2.4],[4,-0.8],[6.6,1]]){ c.beginPath(); c.moveTo(x,y+1.6); c.lineTo(x,y-1); c.quadraticCurveTo(x+2.2,y-0.8,x+0.2,y+0.4); c.lineTo(x+1.6,y+1.6); c.stroke(); } });
const shantyEnt=cam=>({y:294,o:'shanty',f:()=>{ const w=30*0.86, h=18*0.86; b.imageSmoothingEnabled=true; b.drawImage(shantyPic(),SHANTY[0]-w/2-cam.x,SHANTY[1]-h/2-cam.y,w,h); }});
shipAdd('galley',{max:1,ents:cam=>crewEnts(cam).concat([shantyEnt(cam)]),solid:(x,y)=>!shipFree()&&Math.hypot((x-196)/1.5,y-224)<9,
  target:()=>{ const L=nearLook(), Q=nearBell(); if(Q&&!(L&&lookNearer(L,Q))) return bellTarget(Q); return L?shipLookT(L):null; }, act:()=>{ const L=nearLook(), Q=nearBell(); if(Q&&!(L&&lookNearer(L,Q))){ ringBell(); return true; } if(L){ shipLookA(L); return true; } return false; }});
const lookNearer=(L,Q)=>Math.hypot(G.player.x-L.at[0],G.player.y+9-L.at[1])<Math.hypot(G.player.x-Q.at[0],G.player.y+9-Q.at[1]);
shipAdd('hold',{a:['gundeck'],max:3,ents:cam=>[sheetEnt(cam)].concat(shipFree()?[]:[crateEnt(cam)]),solid:(x,y)=>!shipFree()&&boxSolid(CRATE_S,x,y,14),
  target:()=>nearBell()?bellTarget(nearBell()):nearLook()?(L=>L.size==='sheet'?sizeT('sheet',SHEET_AT[0],SHEET_AT[1]+12,40,34):L.size?sizeT('crate',CRATE_S.x,CRATE_S.y,90,70):shipLookT(L))(nearLook()):null,
  act:()=>{ if(nearBell()){ ringBell(); return true; } const L=nearLook(); if(L){ shipLookA(L); return true; } return false; }});
DUNG.quarterdeck=DUNG.quarterdeck||{}; { const u=DUNG.quarterdeck.under; DUNG.quarterdeck.under=cam=>{ if(u) u(cam); wheelBack(cam); }; }
shipAdd('quarterdeck',{max:0,ents:cam=>deckEnts(cam),solid:(x,y)=>{ const Q=onDeck(); if(!Q) return false; const w=1.8, d=(px,py)=>Math.hypot((px-Q.x)/w,py-Q.y); return d(x,y)<13&&d(G.player.x,G.player.y+9)>=13; },
  target:()=>{ const Q=onDeck(); if(Q&&nearFeet(Q.x,Q.y,50)) return {o:'boss',x:Q.x,y:Q.y,w:150,h:150,bubble:true}; const L=nearLook(); return L?shipLookT(L):null; },
  act:()=>{ const Q=onDeck(); if(Q&&nearFeet(Q.x,Q.y,50)){ G.player.dir=dirTo(Q.x,Q.y); talkCaptain(); return true; } const L=nearLook(); if(L){ shipLookA(L); return true; } return false; }});
/* (it's only always night aboard till the watch is over: after it, the decks lighten by day, as much as a night painting can) */
for(const k of ['shipdeck','quarterdeck']){ const N=DUNG[k].dark; if(N) DUNG[k].dark=()=>{ const n=typeof N==='function'?N():N; if(!n||!shipFree()) return n; return {...n,a:n.a*(1-0.85*shipDay())}; }; }
/* the jetty: his boat (or a ring in the post, till there is one) */
{ const D=DUNG.grotto||(DUNG.grotto={}); D.ents=boatEnts; D.target=()=>nearBoat()?(boatMay()?{o:'boat',x:BOAT_AT.grotto.x,y:BOAT_AT.grotto.y,w:190,h:130,whole:true}:{oval:[800,322,16,8]}):null;
  D.act=()=>{ if(!nearBoat()) return false; if(!boatMay()){ playStory(shipOne('water',SHIPW.water)); return true; } if(typeof suited==='function'&&suited()&&!G.suit) return false; askBoat(false); return true; }; }
PLACES.grotto.arrive.shipdeck={x:BOAT_AT.grotto.stand[0],y:BOAT_AT.grotto.stand[1]-9,dir:6,fixed:true};
/* no time passes aboard, nor can any be waited away, till it's morning there at last */
{ const tc=tickClock; tickClock=function(dt){ if(aboard()&&!shipFree()||SHIP.boat) return; return tc(dt); };
  const aw=askWait; askWait=function(){ if(G.scene==='world'&&aboard()&&!shipFree()){ say(SHIPW.wait); sfxAt('cant_do_that'); return; } return aw(); }; }

/* ================= the quarterdeck: the Captain ================= */
const CAP_AT={x:655,y:236}, CAP_KNEEL={x:560,y:318};
/* whoever's standing there now */
function onDeck(){ if(G.area!=='quarterdeck'||SHIP.bye||SHIP.cap) return null; const S=shipS(); return !S.captain?{...CAP_AT,who:'captain'}:null; }
/* talking with a tall one, the view goes up till his head's in it (on a tall screen it was cut off) */
const BOSS_TALL={captain:104};
camera=(was=>function(){ const c=was(); if(G.area!=='quarterdeck') { SHIP.camUp=0; return c; } const Q=G.scene==='story'||G.scene==='ask'?SHIP.cap||onDeck():null, near=Q&&Math.abs(Q.x-G.player.x)<200;
  const want=near?Math.max(0,Math.min(c.y,c.y-(Q.y-BOSS_TALL[Q.who||'captain']*placeKait(Q.y)))):0, dt=clamp(G.t-(SHIP.camT||0),0,60); SHIP.camT=G.t; SHIP.camUp=(SHIP.camUp||0)+(want-(SHIP.camUp||0))*(1-Math.exp(-dt/260)); if(SHIP.camUp>0.3) c.y-=SHIP.camUp; return c; })(camera);
const capScale=(sp,y,H)=>{ const A=enemyAnim(sp,'stance'); return A?H*placeKait(y)/(A.f[0][3]*ENEMY_ANIM[sp].k/SC):0.4; };
function drawBossAt(sp,x,y,cam,H,flip,pose,a){ const X=x-cam.x, Y=y-cam.y; b.save(); b.globalAlpha*=a==null?1:a; b.translate(X,Y); if(flip) b.scale(-1,1); drawEnemyArt(b,sp,0,0,capScale(sp,y,H),pose); b.restore(); }
function deckEnts(cam){ const L=[], S=shipS(), Q=onDeck(), C=SHIP.cap;
  if(Q&&Q.who==='captain'){ const near=Math.hypot(G.player.x-Q.x,G.player.y+9-Q.y)<110; L.push({y:Q.y,o:'boss',sh:c=>groundShadow(c,null,Q.x-cam.x,Q.y-cam.y,16,0),f:()=>drawBossAt('captain',Q.x,Q.y,cam,92,!near,{kind:'stance',t:G.t},0.94)}); }
  if(C) L.push({y:C.y,o:'boss',f:()=>{ const n=enemyAnim('captain','kneel'); drawBossAt('captain',C.x,C.y-(C.up?1+Math.sin(G.t/900):0),cam,92,C.flip,n&&C.k!=null?{kind:'kneel',f:C.k*(n.f.length-1)}:{kind:'stance',t:G.t},C.a); }},...(C.book?[{y:C.y+7,f:()=>drawLog(cam,C)}]:[]));
  if(SHIP.hat) L.push({y:SHIP.hat.y,f:()=>drawTricorn(cam,SHIP.hat)});
  if(SHIP.bye) SHIP.bye.forEach(o=>L.push({y:o.y,f:()=>{ const K=placeKait(o.y); glowFoot(o.x-cam.x,o.y-cam.y,K,o.a); drawCrewStand(b,o.id,o.x-cam.x,o.y-cam.y+Math.sin(G.t/900+o.i)*1.3*K-3*K,K*o.big,o.flip,0.82*o.a); }}));
  return L; }
function drawTricorn(cam,o){ const K=placeKait(o.y); b.save(); b.globalAlpha*=o.hatA==null?1:o.hatA; b.translate(o.x+o.hx-cam.x,o.y+3-cam.y); drawShopPic("captain's tricorn",0,-6*K,26*K,14*K); b.restore(); }
function drawLog(cam,C){ const K=placeKait(C.y), x=C.x-30-cam.x, y=C.y+8-cam.y; b.save(); b.translate(x,y); b.scale(K,K); b.fillStyle='rgba(4,10,12,.4)'; b.beginPath(); b.ellipse(1,1,16,4,0,0,TAU); b.fill(); b.fillStyle='#5a3420'; b.beginPath(); b.moveTo(-16,-1); b.lineTo(-11,-10); b.lineTo(12,-10); b.lineTo(16,-1); b.closePath(); b.fill(); b.fillStyle='#efe4c4'; b.beginPath(); b.moveTo(-14,-2.4); b.quadraticCurveTo(-7,-5,0,-2.6); b.lineTo(0,-10.4); b.quadraticCurveTo(-6,-12.6,-10,-10.6); b.closePath(); b.fill(); b.beginPath(); b.moveTo(14,-2.4); b.quadraticCurveTo(7,-5,0,-2.6); b.lineTo(0,-10.4); b.quadraticCurveTo(6,-12.6,11,-10.6); b.closePath(); b.fill(); b.strokeStyle='rgba(60,44,80,.7)'; b.lineWidth=0.5; for(let i=0;i<4;i++){ b.beginPath(); b.moveTo(-11+i*0.6,-4.6-i*1.5); b.lineTo(-2,-4.4-i*1.6); b.moveTo(2,-4.4-i*1.6); b.lineTo(i===0?5:11-i*0.6,-4.6-i*1.5); b.stroke(); } b.restore(); }
function capTop(cam){ if(G.area==='quarterdeck'&&SHIP.cap) { const C=SHIP.cap; glowAt(C.x-cam.x,C.y-cam.y-30,60,'#8ff0d8',0.16*(C.a==null?1:C.a)); } }
function talkCaptain(){ const S=shipS(), W=SHIPW.capAsk; const L=S.capMet?SHIPW.capAgain:SHIPW.capHello; S.capMet=(S.capMet||0)+1;
  playStory(L.concat([{run:()=>askFolk({name:"The Captain"},{title:W.title,sub:W.sub,none:W.not,answers:[{name:W.go,say:SHIPW.capGo.concat([{run:()=>capFight()}])},{name:W.no,say:W.not}]})}])); }

/* ---------- THE CAPTAIN'S FIGHT ----------
   Man Your Posts: two of the crew come up (addsUp), when none are left and CAP_CALL_EVERY rounds have gone. Broadside: the guns run out one round
   and fire the next (load), hard, on everyone: a round to brace in. Steady As She Goes: his troubles off, and braced. The Same Night Again: once, at a third
   of his HP, both sides are put back as they were two rounds before (hist). Beaten, he kneels (capKneel) and it's settled out of the fight (capRelieve).
   Lost: it's the same night again, at the foot of the steps; nothing's lost. */
const CAP_HP=4200, CAP_ATK=290, CAP_CALL_EVERY=4, CAP_AGAIN=1/3, CAP_ADD={hp:430,atk:92,def:14,agi:14}, CAP_ADD_AT=[[-58,12],[50,16]], CAP_ADD_AT_WIDE=[[-78,10],[74,14]];
PESTS.captain={name:"The Captain",proper:true,hp:CAP_HP,atk:CAP_ATK,acts:2,def:20,agi:19,xp:27000,coin:900,min:1,col:'#3a5a7a',lv:35,where:'quarterdeck',boss:true,noChamp:true,size:1.02,trophy:true,
  intro:"\"ALL HANDS!\"",noFlee:"There's nowhere to go. It's a boat.",outro:"",about:"Been at the rail all night, looking for a light. He's very polite about it.",skills:[
    {name:"Cutlass",kind:'hit',pow:1.05,w:3,fx:'slash',atk:'attack'},
    {name:"Cutlass Drill",kind:'multi',pow:0.5,hits:3,w:2,fx:'slash',atk:'attack2'},
    {name:"Walk the Rail",kind:'hit',pow:0.95,w:1.6,st:'weak',p:0.6,fx:'bash',atk:'attack2'},
    {name:"Man Your Posts",kind:'cap',cap:'man',w:0,fx:'megaphone'},
    {name:"Run Out the Guns",kind:'cap',cap:'load',w:0,fx:'megaphone'},
    {name:"Broadside",kind:'all',pow:1.5,w:0,fx:'blast',cap:'fire',ms:1250},
    {name:"Steady As She Goes",kind:'cap',cap:'steady',w:0,fx:'shell'},
    {name:"The Same Night Again",kind:'cap',cap:'again',w:0,fx:'fade'}]};
PEST_DROPS.captain=['rustycutlass','tricorn']; GOODS.tricorn={...GOODS.rustycutlass,name:"Captain's Tricorn",value:900,col:'#2a3a5a',flavor:"It was the Captain's. The brim's been salted by every sea there is."};
if(typeof ENEMY_ANIM!=='undefined'&&ENEMY_ANIM.captain&&ENEMY_ANIM.captain.kneel){ const A=ENEMY_ANIM.captain, k=A.kneel; ENEMY_ANIM.captaink={...A,stance:{...k,f:[k.f[k.f.length-1]]}}; PESTS.captaink={...PESTS.captain,noLore:true}; if(typeof ENEMY_ART!=='undefined') ENEMY_ART.captaink=ENEMY_ART.captain;
  Object.defineProperty(ENEMY_SHEET,'captaink',{configurable:true,get(){ if(!ENEMY_SHEET.captain) enemySheet('captain'); return ENEMY_SHEET.captain; },set(){}}); }
Object.assign(ENEMY_FPS_OF,{captain:{stance:7}});
const capOn=()=>!!(B&&B.cap), capSnap=()=>Object.fromEntries(G.party.map(id=>[id,[member(id).hp,member(id).mp]]));
function capFight(o){ o=o||{}; enemySheet('captain'); enemySheet('deckhand'); const P=G.player; G.scene='world'; SHIP.capNext={snap:capSnap(),...o}; if(o.quick){ startBattle({species:'captain',lv:35,x:P.x,y:P.y},['captain']); return; } enterBattle({species:'captain',lv:35,x:P.x,y:P.y,hp:1},['captain']); if(G.scene==='world') SHIP.capNext=null; }
const capAdds=live=>B.foes.filter(f=>f.add&&(!live||f.hp>0));
function capCall(){ const D=diff(); let n=0; B.cap.callAt=B.roundN||0; const few=B.party.length<4?1:2;
  while(capAdds(true).length<few){ const live=capAdds(true), addN=live.some(f=>f.addN===0)?1:0, hp=Math.round(CAP_ADD.hp*(D.hp||1)), f={sp:'deckhand',lv:33,...CAP_ADD,xp:0,coin:0,atk:CAP_ADD.atk*(D.atk||1),maxhp:hp,hp,name:PESTS.deckhand.name,boss:false,champ:false,add:true,addN,st:{},fade:1,flash:0,shake:0,bornT:G.t};
    let i=B.foes.findIndex(g=>g.add&&g.hp<=0&&g.addN===addN); if(i<0) i=B.foes.findIndex(g=>g.add&&g.hp<=0); if(i>=0){ f.slot=i; B.foes[i]=f; } else { f.slot=B.foes.length; B.foes.push(f); }
    const p=foeSpot(f); for(let k=0;k<12;k++) glow({x:p.x+rnd(-20,20),y:p.y-rnd(0,14),vy:-rnd(0.03,0.09),size:rnd(2,4),life:rnd(500,900),col:k%2?'#9ff0dc':'#5ab0a4'}); n++; }
  const A=capAdds(true); A.forEach(f=>{ f.name=PESTS.deckhand.name+(A.length>1?" "+"AB"[A.indexOf(f)]:""); }); if(n){ foeLines(); quake(2,300); } return n; }
function capAddsGo(){ B.foes.forEach(f=>{ if(f.add&&f.hp>0){ f.hp=0; f.left=true; f.goneFx=true; f.st={}; } }); }
function capPick(f){ const C=B.cap, P=PESTS.captain, S=n=>P.skills.find(s=>s.name===n), r=B.roundN||1, ill=!!(f.st.venom||f.st.burn||f.st.poison>0||f.st.weak>0||f.st.blind>0||f.st.confuse>0||f.st.scared>0);
  if(C.load&&C.load<r){ C.load=0; C.fired=r; return S("Broadside"); }
  if(f.st.hush>0) return P.skills[0];
  if(PESTS.deckhand&&!capAdds(true).length&&r>=C.callAt+CAP_CALL_EVERY&&!C.load) return S("Man Your Posts");
  if(!C.load&&r>=(C.fired||0)+3&&r>=3&&Math.random()<0.6){ return S("Run Out the Guns"); }
  if(ill&&r>=(C.steadyAt||-9)+3&&Math.random()<0.5) return S("Steady As She Goes");
  return S(oniWeighted([["Cutlass",3],["Cutlass Drill",C.last==="Cutlass Drill"?0.6:2],["Walk the Rail",C.last==="Walk the Rail"?0:1.6]])); }
const CAP_DO={
  man(f){ B.log=big(capCall()?(capAdds(true).length>1?"Two of the crew":"One of the crew")+(capAdds(true).length>1?SHIPW.manned:SHIPW.manned.replace(' come',' comes')):""); },
  load(){ B.cap.load=B.roundN||1; B.log=big(SHIPW.load); rollSound(); quake(1.4,900); },
  fire(f,sk,T,ch,cv,sh,hits){ gunsSound(); quake(8,700); for(let i=0;i<26;i++){ const s=slotOf(B.party[i%B.party.length]); glow({x:s.x+rnd(-34,34),y:s.y-rnd(0,70),vx:rnd(-0.05,0.05),vy:-rnd(0.02,0.08),size:rnd(3,7),life:rnd(400,1000),col:i%3?'#ffb060':'#d8d0c4'}); } hits(f,sk,T,ch,cv,sh); },
  steady(f){ const F=f.st; ['poison','weak','blind','scared','confuse','sleep','bound','hush'].forEach(k=>{ F[k]=0; }); F.venom=null; F.burn=null; F.guard=1; B.cap.steadyAt=B.roundN||0; focus(f); glow({x:EX,y:EY,ring:true,r0:52,r1:30,w:3,life:600,col:'#9ad4ff'}); B.log=big(SHIPW.steady); }};
/* (how things stand as a round starts) */
const capKeep=()=>{ B.cap.hist[B.roundN||1]={foe:B.cap.f.hp,party:Object.fromEntries(B.party.map(id=>[id,[member(id).hp,member(id).mp]])),pep:G.pep,load:0}; };
/* the same night again: everyone and everything as it was at the start of the round two before this one */
function capAgain(){ const C=B.cap, f=C.f, r=B.roundN||1, h=C.hist[Math.max(1,r-2)]||C.hist[r]||C.hist[1]; C.back=0; C.again=true; B.turn='busy'; B.menu='cmd'; B.tgt=null; B.prep=null; B.camWant={foe:f}; C.flash=G.t; bellSound('shipdeck',1.2); quake(2,1200); focus(f);
  B.log=big(SHIPW.again);
  anim('enemy',2100,()=>{ if(!B||B.cap!==C) return; if(B.gulped) freeGulped(); C.load=h.load; f.hp=Math.max(f.hp,Math.min(f.maxhp,h.foe)); f.st={roundN:f.st.roundN}; pop("+"+Math.max(0,f.hp-Math.round(f.maxhp*CAP_AGAIN)).toLocaleString(),EX,EY-30,'#9ff0dc',24);
      B.party.forEach(id=>{ const M=member(id), q=h.party[id]; if(!q) return; const s=slotOf(id), d=q[0]-M.hp; if(d>0) pop("+"+d,s.x,headOf(id),'#8fe07a'); else if(d<0) pop(""+d,s.x,headOf(id),'#a8c8d0'); M.hp=Math.max(1,q[0]); M.mp=q[1]; B.st[id]={}; B.guard[id]=false; B.charged[id]=false; for(let i=0;i<5;i++) glow({x:s.x+rnd(-14,14),y:s.y-rnd(0,60),vy:-rnd(0.02,0.05),size:rnd(2,3.5),life:rnd(600,1000),col:'#9ff0dc'}); });
      if(h.pep!=null) G.pep=h.pep; },{fx:'oni',targets:[],self:true,foe:f,hitK:0.6}); }
function capKneel(){ const C=B.cap, f=C.f; if(C.done) return; C.done='win'; C.kneel=0; B.turn='busy'; B.menu='cmd'; B.tgt=null; B.order=[]; B.camWant={foe:f}; if(B.gulped) freeGulped(); capAddsGo(); f.hp=1; f.st={}; f.fade=0; f.atkNow='kneel'; fightTrack(null); quake(2,300); B.log="";
  anim('enemy',2700,()=>{ if(B&&B.cap===C){ if(PESTS.captaink) f.sp='captaink'; B.log=big(SHIPW.kneel); } },{fx:'oni',targets:[],self:true,foe:f,hitK:0.985});
  bLater(capLeave,5200); }
function capLeave(){ const C=B.cap, xp=Math.round(PESTS.captain.xp*(1+partyPerk('xp'))*(diff().xp||1)), coin=Math.round(PESTS.captain.coin*(1+partyPerk('coin')));
  { const a=AC; AC=null; try{ everyone().forEach(id=>addXpTo(id,xp)); } finally{ AC=a; } } G.lore.beat.captain=(G.lore.beat.captain||0)+1; G.coins+=coin; SHIP.won={xp,coin}; C.dead&&0;
  G.party.forEach(id=>{ const M=member(id); if(!(M.hp>0)) M.hp=1; }); B=null; releaseSheets(); SHIP.result='win'; if(C.noEnd){ G.scene='world'; setMusic(areaMusic()); return; } capRelieve(); }
{ const st=startBattle; startBattle=function(p,...a){ const N=p&&p.species==='captain'&&SHIP.capNext; if(p&&p.species==='captain') SHIP.capNext=null; const r=st(p,...a); if(p&&p.species==='captain'&&B){ const f=B.foes[0]; B.cap={f,hist:{},callAt:2-CAP_CALL_EVERY,load:0,fired:0,again:false,back:0,done:null,snap:N&&N.snap||capSnap(),noEnd:N&&N.noEnd,onLose:N&&N.onLose}; f.mad=true; capKeep(); if(PESTS.deckhand) enemySheet('deckhand'); } return r; };
  const nr=newRound; newRound=function(){ nr(); if(capOn()) capKeep(); };
  const turn=foeTurn; foeTurn=function(f,force){ if(!capOn()||B.cap.f!==f||force) return turn(f,force); const C=B.cap; if(C.done) return; if(C.back){ capAgain(); return; } const sk=capPick(f); C.last=sk.name; turn(f,sk); };
  const hits=foeHits; foeHits=function(f,sk,T,ch,cv,sh){ const h=capOn()&&sk&&sk.cap&&CAP_DO[sk.cap]; return h?h(f,sk,T,ch,cv,sh,hits):hits(f,sk,T,ch,cv,sh); };
  const up=getsUp; getsUp=function(f){ const C=capOn()&&B.cap; if(!C||C.f!==f) return up(f); if(f.hp>0||C.done) return false; f.hp=1; if(!C.again) C.back=1; else C.fell=1; return true; };
  const hit=hitFoe; hitFoe=function(f,d,l){ const r=hit(f,d,l), C=capOn()&&B.cap; if(C&&C.f===f&&r>0&&!C.again&&!C.done&&f.hp<=f.maxhp*CAP_AGAIN) C.back=1; return r; };
  const spot=foeSpot; foeSpot=function(f){ const C=capOn()&&B.cap; if(!C) return spot(f); const [x0,y0]=foeForm(1)[0]; if(!f.add) return {x:x0,y:fieldY(y0),s:foeSize(f.sp,y0),lift:0}; const [dx,dy]=(WIDE?CAP_ADD_AT_WIDE:CAP_ADD_AT)[f.addN||0], y=y0+dy; return {x:x0+dx,y:fieldY(y),s:foeSize(f.sp,y),lift:0}; };
  const after=afterAction; afterAction=function(){ const C=B&&!B.over&&B.cap; if(C){ if(C.done) return; if(!(B.pending>0)){ if(C.fell){ capKneel(); return; } if(C.back){ capAgain(); return; } } } return after(); };
  const next=nextActor; nextActor=function(){ const C=capOn()&&B.cap; if(C&&!B.over){ if(C.done) return; if(C.fell){ capKneel(); return; } } return next(); };
  const win=winFight; winFight=function(){ const C=capOn()&&B.cap; if(!C||B.over) return win(); if(C.done) return; if(C.f.hp<=0) getsUp(C.f); if(C.fell) capKneel(); else if(C.back) capAgain(); else bLater(nextActor,600); };
  const end=endBattle; endBattle=function(){ const C=capOn()&&B.cap; if(!C||B.over!=='lose') return end(); for(const id in C.snap){ const M=member(id); if(M){ M.hp=Math.max(1,C.snap[id][0]); M.mp=C.snap[id][1]; } } B=null; releaseSheets(); SHIP.result='lost'; G.scene='world'; if(C.noEnd||C.onLose){ setMusic(areaMusic()); C.onLose&&C.onLose(); return; }
    shipPut('shipdeck',620,316,2,[{wait:400}].concat(SHIPW.capLost)); };
  /* (hung on the pests' bars, which every fight draws over the field: no weather's drawn in a fight aboard) */
  const fb=drawFoeBars; drawFoeBars=function(...a){ if(capOn()&&G.scene==='battle'){ const C=B.cap, c=b; B.foes.forEach(f=>{ if(f.add&&f.hp>0&&f.fade>0) f.fade=clamp(1-(G.t-f.bornT)/520,0,1); }); if(C.flash){ const t=G.t-C.flash, a0=t<900?Math.sin(clamp(t/900,0,1)*Math.PI/2):clamp(1-(t-1250)/800,0,1); if(a0>0){ c.save(); c.globalAlpha=0.72*a0; c.fillStyle='#bff4e6'; c.fillRect(-600,-20,1600,900); c.restore(); } else if(t>900) C.flash=0; } } return fb(...a); };
}
/* put her somewhere aboard, in the dark, then on with the story */
function shipPut(area,x,y,dir,steps){ playStory([{fade:'out',ms:1},{run:()=>{ const from=G.area; if(from!==area){ dungCall('leave',area); G.area=area; placeRelease(from); placeRelease(area); placeImg(area); placeExtras(area); } dungWas=null; const P=G.player; P.x=x; P.y=y-9; P.dir=dir; P.moving=false; exitArmed=false; }},{until:()=>areaReady()&&placeExtrasIn(area)},{run:()=>setMusic(areaMusic())},{fade:'in',ms:900}].concat(steps||[])); }

/* ---------- relieving him ---------- */
const SHIP_WAIT=(fn,ms)=>({until:()=>{ const q=SHIP.seq||(SHIP.seq={}); if(q.f!==fn){ q.f=fn; q.t=G.t; } const k=clamp((G.t-q.t)/ms,0,1); fn(k); if(k>=1){ SHIP.seq=null; return true; } return false; }});
function capRelieve(){ enemySheet('captain'); CREW_IS.forEach(id=>{ standIm(id); portraitImg(id); }); standIm('shipcook'); SHIP.cap={x:CAP_KNEEL.x,y:CAP_KNEEL.y,k:1,a:1,flip:false,book:true}; const P=G.player;
  playStory([{fade:'out',ms:1},{run:()=>{ if(G.area!=='quarterdeck'){ G.area='quarterdeck'; dungWas=null; placeImg('quarterdeck'); placeExtras('quarterdeck'); } P.x=CAP_KNEEL.x-78; P.y=CAP_KNEEL.y-1; P.dir=2; P.moving=false; exitArmed=false; setMusic(null); }},{run:()=>{ SHIP.t0=G.t; }},{until:()=>areaReady()&&(!!enemySheet('captain')||G.t-SHIP.t0>9000)},{fade:'in',ms:1300},{wait:900},{run:capAsk}]); }
function capAsk(){ const W=SHIPW.relAsk, back=[{run:capAsk}]; askFolk({name:"The Captain"},{title:W.title,sub:W.sub,none:SHIPW.relNothing.concat(back),answers:[{name:W.yes,say:[{run:capGoodnight}]},{name:W.how,say:SHIPW.relHow.concat(back)},{name:W.nothing,say:SHIPW.relNothing.concat(back)}]}); }
const BYE_IS=['crewman','crewman3','crewman2','crewman','shipcook'];
const byeStep=(i,line)=>[{run:()=>{ const o=SHIP.bye.find(q=>q.i===i); if(o) o.talk=true; }},{...(i===4?SHIPW.CK:SHIPW.D)(line),...(i<4?{face:BYE_IS[i]}:{})},{run:()=>{ const o=SHIP.bye.find(q=>q.i===i); if(o){ o.go=G.t; o.moving=true; o.flip=false; } }},{wait:850}];
function capGoodnight(){ const S=shipS(), C=SHIP.cap||(SHIP.cap={x:CAP_KNEEL.x,y:CAP_KNEEL.y,k:1,a:1,book:true});
  /* the crew, come up to see him off: in a line from the steps */
  const crewIn=()=>{ SHIP.bye=SHIPW.bye.map((t,i)=>({i,id:BYE_IS[i],big:[1,0.95,1.05,0.98,1][i],x:[352,392,322,430,372][i],y:[300,330,346,292,372][i],a:0,flip:true,in:G.t+i*220})); };
  const hat=!G.gear.tricorn;                     /* (on his feet again with it held to his chest, and it's all he leaves) */
  playStory(SHIPW.relieved.concat([SHIP_WAIT(k=>{ C.k=hat?1-k*(1-13/24):1-k; },hat?1500:2400),{run:()=>{ if(hat) C.up=1; else C.k=null; C.book=false; }},{wait:700}],SHIPW.parcel,[{run:()=>{ G.goods.parcel=1; (G.story.mura||(G.story.mura={})).parcel=G.day; }},{popup:SHIPW.gotParcel,item:{good:'parcel'}}],SHIPW.shore.slice(0,1),[{run:()=>{ S.captain=G.day; S.open=true; SHIP.fogT=G.t; }},{wait:2600}],meetIn('st_capt',1500),SHIPW.shore.slice(1),
    [{run:()=>{ G.gear.spyglass=1; }},{popup:SHIPW.gotGlass,item:{gear:'spyglass'}},...meetOut({run:()=>{ SHIP.dawn=1; }}),{run:crewIn},{wait:1900}],SHIPW.bye.slice(0,1).flatMap((t,i)=>byeStep(i,t)),[SHIPW.byeK],SHIPW.bye.slice(1).flatMap((t,i)=>byeStep(i+1,t)),[{wait:900}],SHIPW.capBye,
    [SHIP_WAIT(k=>{ C.a=1-k; if(hat){ C.up=0; SHIP.hat=SHIP.hat||{x:C.x,y:C.y+2,hx:-20,hatA:0}; SHIP.hat.hatA=k; } },2600),{run:()=>{ SHIP.cap=null; SHIP.bye=null; setMusic(areaMusic()); }}],G.gear.tricorn?SHIPW.end.slice(0,2):SHIPW.end,
    [{run:()=>{ SHIP.hat=null; if(SHIP.won){ say("+"+SHIP.won.xp.toLocaleString()+" EXP  +"+SHIP.won.coin+"c"); SHIP.won=null; } }},...(G.gear.tricorn?[]:[{run:()=>gainDrop('tricorn')},{popup:"Got the Captain's Tricorn!",item:{gear:'tricorn'}}]),{run:()=>autoSave()}])); }
/* the crew going below: each walks to the steps and is gone before he gets there */
function shipSceneTick(dt){ return false; }
{ const us=updateStory; updateStory=function(dt){ if(SHIP.bye) SHIP.bye.forEach(o=>{ if(o.go){ o.x-=dt*0.034; o.y+=dt*0.017; o.a=clamp(1-(G.t-o.go)/2300,0,1); } else o.a=clamp((G.t-o.in)/900,0,1); }); if(SHIP.book) SHIP.book.t+=dt; return us(dt); }; }

/* ================= THE MURAMATSU: the parcel, to Ginger ================= */
const muraS=()=>G.story.mura||(G.story.mura={});
/* the order book, over the shop: 'expected', or being written in ('arrived') */
function openBook(kind){ SHIP.book={kind,t:0}; if(typeof paperSound==='function') paperSound(); }
const bookStep=kind=>[{run:()=>openBook(kind)},{until:()=>!SHIP.book}];
function bookTap(){ const Q=SHIP.book, end=Q.kind==='arrived'?3600:900; if(Q.t<end){ if(Q.t>400) Q.t=end; return; } SHIP.book=null; sfxAt('talk_advance'); }
{ const ds=drawStory; drawStory=function(){ ds(); if(SHIP.book) SHIP.book.kind==='sheet'?drawSheetPage():drawOrderBook(); }; }
const BOOK_ROWS=[["Two dozen reeds, assorted","Arrived"],["One upright piano","Arrived. (Three men.)"],["A metronome","Arrived. Slow."],["One flute, from Japan. By sea, on the Fermata","Expected"]];
function drawOrderBook(){ const Q=SHIP.book, a=clamp(Q.t/260,0,1), w=WIDE?430:336, h=WIDE?330:330, x=(LW-w)/2, y=Math.max(10,(VIEW_H-h)/2)+(1-a)*10, F=LETTER_FONT;
  wipeBuf(); scrim(0.5*a); blit(); m.save(); m.scale(SC,SC); m.globalAlpha=a; m.translate(x+w/2,y+h/2); m.rotate(0.008); m.translate(-w/2,-h/2);
  m.save(); m.shadowColor='rgba(0,0,0,.55)'; m.shadowBlur=18*SC; m.shadowOffsetY=5*SC; m.fillStyle='#4a2c1c'; m.beginPath(); m.roundRect(-8,-7,w+16,h+14,7); m.fill(); m.restore();
  const g=m.createLinearGradient(0,0,w,0); g.addColorStop(0,'#d8c493'); g.addColorStop(0.07,'#f1e5c2'); g.addColorStop(0.9,'#efe1ba'); g.addColorStop(1,'#d9c594'); m.fillStyle=g; m.fillRect(0,0,w,h); m.strokeStyle='rgba(120,90,40,.4)'; m.lineWidth=1; m.strokeRect(0.5,0.5,w-1,h-1);
  m.strokeStyle='rgba(90,120,150,.28)'; for(let q=72;q<h-14;q+=26){ m.beginPath(); m.moveTo(14,q); m.lineTo(w-14,q); m.stroke(); } m.strokeStyle='rgba(180,70,60,.35)'; m.beginPath(); m.moveTo(40,48); m.lineTo(40,h-12); m.stroke();
  m.fillStyle='#4a3422'; m.textAlign='center'; m.font='bold 19px '+FONT; m.fillText('SWEETBAY MUSIC',w/2,26); m.font='13px '+FONT; m.fillText('Orders',w/2,42); m.textAlign='left';
  const ink='#6a5a68'; let Y=94; BOOK_ROWS.forEach(([what,how],i)=>{ const last=i===3; m.fillStyle=ink; m.font=(WIDE?16:15)+'px '+F; m.fillText((i+1)+'.',18,Y); const L=wrapInk(what,w-66); L.forEach((t,j)=>m.fillText(t,50,Y+j*26)); Y+=L.length*26; m.fillStyle=last?'#5a4a5a':'#8a7a78'; m.fillText(how,74,Y);
    if(last){ const W=m.measureText(how).width; if(Q.kind==='arrived'){ const s=clamp((Q.t-900)/500,0,1), z=clamp((Q.t-1800)/1300,0,1); if(!Q.snd1&&Q.t>900){ Q.snd1=1; shipSnd('ship_pen',penSound); } if(!Q.snd2&&Q.t>1800){ Q.snd2=1; shipSnd('ship_pen',penSound); }
        m.strokeStyle='#1c1430'; m.lineWidth=1.8; m.lineCap='round'; if(s>0){ m.beginPath(); m.moveTo(72,Y-4); m.quadraticCurveTo(72+(W+4)*s*0.5,Y-8,72+(W+6)*s,Y-5.5); m.stroke(); }
        if(z>0){ m.font='bold '+(WIDE?20:19)+'px '+F; const X=74+W+16, A=m.measureText('Arrived').width; m.save(); m.beginPath(); m.rect(X-3,Y-24,(A+10)*z,36); m.clip(); m.fillStyle='#1c1430'; m.fillText('Arrived',X,Y); m.restore(); } }
      else { const p=clamp((Q.t-300)/600,0,1); m.strokeStyle='rgba(150,110,30,'+(0.55*p)+')'; m.lineWidth=1.6; m.beginPath(); m.ellipse(74+W/2,Y-5,(W/2+12)*p,12,0,0,TAU); if(p>0) m.stroke(); } } Y+=26; });
  m.restore(); }
function wrapInk(t,w){ const L=[]; let ln=''; t.split(' ').forEach(q=>{ const z=ln?ln+' '+q:q; if(m.measureText(z).width>w&&ln){ L.push(ln); ln=q; } else ln=z; }); if(ln) L.push(ln); return L; }
FOLK_TALK.Ginger.lines.push({t:SHIPW.page.concat(bookStep('expected'),SHIPW.page2,[{run:()=>{ muraS().page=G.day; }}]),once:'mura_page',now:true,hearts:2,if:()=>G.area==='music'&&!muraS().parcel},
  {t:SHIPW.gingerAfter,if:()=>!!muraS().done,w:3},{t:SHIPW.gingerRest,once:'greg_rest',now:true,if:()=>!!shipS().locker&&!!shipS().sheet&&!shipS().note});
function giveParcel(){ playStory(SHIPW.give.concat([{run:()=>{ const M=muraS(); M.left=G.day; M.page=M.page||G.day; delete G.goods.parcel; }}])); }
/* it's ready once the Heartwood's Ancient (MURA_STAGE; the user, Dec 24: not before, as it's the finest flute there is), and two nights after she left it at the soonest: a letter
   from Ginger comes that morning, and then she can fetch it, whether she's read it or not */
const MURA_STAGE=5, muraReady=()=>{ const M=G.story.mura; return !!(M&&M.left&&M.letter); };
MAILW.letters.ginger_flute=SHIPW.letter;
MAIL_CHECKS.push(()=>{ const M=G.story.mura; if(!M||!M.left||M.done||M.letter||G.day<M.left+2||heartwoodStage()<MURA_STAGE) return; M.letter=G.day; mailSend('ginger_flute'); });
MAILW.letters.greg_again=SHIPW.gregLetter;
MAIL_CHECKS.push(()=>{ if(shipS().greg&&gregDue()) mailSend('greg_again'); });      /* (he wants a rematch) */
function getFlute(){ const M=muraS(); if(!muraReady()){ playStory(SHIPW.notYet); return; } const drac=G.party.includes('dracula');
  playStory(SHIPW.arrived.concat(bookStep('arrived'),SHIPW.arrived2,[{run:()=>{ G.gear.muramatsu=1; M.done=G.day; if(drac) M.drac=G.day; }},{popup:SHIPW.gotFlute,item:{gear:'muramatsu'}}],fmLearn(),[{run:()=>{ G.story.fermata=G.day; }}],drac?SHIPW.dracula:[],[{run:()=>autoSave()}])); }
{ const opts=folkOptions; folkOptions=function(who){ const L=opts(who); if(who.name==='Ginger'&&G.area==='music'){ const M=G.story.mura; if(M&&M.parcel&&!M.left&&G.goods.parcel) L.unshift({id:'parcel',name:SHIPW.parcelOpt,mark:true,run:giveParcel}); else if(M&&M.left&&!M.done) L.unshift({id:'flute',name:SHIPW.fluteOpt,mark:muraReady(),run:getFlute}); } return L; }; }

/* ================= THE LOCKER =================
   Four letters, GREG, made harder by the user (Dec 24): the door gives nothing away but "if found, return to". Down in the hold a cheat sheet says "red. skip. green. red."
   (lookSheet); the bells' and the whistling's notes on their stave say red is G and green is E; and the shanty book in the galley has an R over every rest, and which
   line's which inside its cover. Once she's seen the sheet, Ginger says a skip's a rest (gingerRest). */
const LOCK_WORD='GREG', ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZ', nearLocker=()=>nearFeet(LOCKER.at[0],LOCKER.at[1],LOCKER.r);
function lockerAct(){ const S=shipS(); G.player.dir=0; if(S.note){ playStory(SHIPW.noteAgain); return; } if(!S.locker){ S.locker=G.day; playStory(SHIPW.lockHello.concat([{run:openLocker}])); return; } openLocker(); }
function openLocker(){ SHIP.lock={L:SHIP.lockL||[0,0,0,0],i:0,roll:[0,0,0,0],t:0,shake:-1e9,open:0}; padVec={x:0,y:0}; padId=null; btnHeld=false; G.scene='fishwall'; sfxAt('menu_confirm'); }
function closeLocker(){ SHIP.lockL=SHIP.lock.L; SHIP.lock=null; G.scene='world'; sfxAt('menu_cancel'); }
function lockTurn(i,d){ const Q=SHIP.lock; if(Q.open) return; Q.i=i; Q.L[i]=(Q.L[i]+d+26)%26; Q.roll[i]=d; Q.rollT=G.t; wheelClick(); }
function lockTry(){ const Q=SHIP.lock, S=shipS(); if(Q.open){ if(Q.t-Q.openT>900){ SHIP.lock=null; G.scene='world'; playStory(SHIPW.noteK); } return; }
  if(Q.L.map(n=>ABC[n]).join('')===LOCK_WORD){ Q.open=1; Q.openT=Q.t; S.note=G.day; lockSound(); standIm('greg'); autoSave(); return; } Q.shake=G.t; Q.msg=G.t; knockSound(); }
/* 0-3 a letter, 4 Try it, 5 Leave it */
function lockKey(k){ const Q=SHIP.lock; if(!Q) return; if(Q.open){ if(isOk(k)||isBack(k)) lockTry(); return; } if(isBack(k)){ closeLocker(); return; }
  if(isLeft(k)||isRight(k)){ const d=isLeft(k)?-1:1; Q.i=Q.i<4?clamp(Q.i+d,0,3):Q.i===4&&d>0?5:Q.i===5&&d<0?4:Q.i; sfxAt('menu_move'); return; }
  if(isUp(k)||isDown(k)){ if(Q.i<4) lockTurn(Q.i,isUp(k)?1:-1); else { Q.i=isUp(k)?Q.back||0:Q.i; sfxAt('menu_move'); } return; }
  if(isOk(k)){ if(Q.i===5) closeLocker(); else if(Q.i===4) lockTry(); else if(Q.i<3){ Q.i++; sfxAt('menu_move'); } else { Q.back=3; Q.i=4; sfxAt('menu_move'); } } }
/* the door fills the screen's middle, its letters in its own wheels; under it, Try it and Leave it */
const lockLay=()=>{ const foot=62, h=Math.min(VIEW_H-foot-14,(LW-16)*DOOR_H/DOOR_W,WIDE?392:400), w=h*DOOR_W/DOOR_H, x=(LW-w)/2, y=(VIEW_H-h-foot)/2+2, bw=(w-26)/2; return {x,y,w,h,cw:w*0.118,ch:h*0.15,cx:i=>x+w*WHEEL_AT[i],cy:y+h*WHEEL_Y,btn:[{x:x+8,y:y+h+14,w:bw,h:38},{x:x+w-8-bw,y:y+h+14,w:bw,h:38}]}; };
function lockTouch(X,Y){ const Q=SHIP.lock; if(!Q) return; if(Q.open){ lockTry(); return; } const L=lockLay();
  const hit=r=>X>=r.x-4&&X<=r.x+r.w+4&&Y>=r.y-6&&Y<=r.y+r.h+8; if(hit(L.btn[0])){ Q.i=4; lockTry(); return; } if(hit(L.btn[1])){ closeLocker(); return; } for(let i=0;i<4;i++) if(Math.abs(X-L.cx(i))<L.w*0.066&&Math.abs(Y-L.cy)<L.ch/2+44){ lockTurn(i,Y<L.cy?1:-1); return; } if(X<L.x||X>L.x+L.w||Y<L.y||Y>L.y+L.h) closeLocker(); }
{ const fk=fishWallKey, ft=fishWallTouch, fd=drawFishWall; fishWallKey=k=>SHIP.lock?lockKey(k):fk(k); fishWallTouch=(x,y)=>SHIP.lock?lockTouch(x,y):ft(x,y); drawFishWall=dt=>SHIP.lock?drawLocker(dt):fd(dt); }
function drawLocker(dt){ const Q=SHIP.lock, L=lockLay(), S=clamp((G.t-Q.shake)/380,0,1), jx=S<1?Math.sin(S*30)*3.4*(1-S):0, im=doorIm(), {x,y,w,h}=L; Q.t+=dt; heldWorld(); wipeBuf(); scrim(0.66); colOn(); b.save(); b.translate(jx,0);
  const INK='#170f09', open=Q.open?easeOut(clamp((Q.t-Q.openT)/750,0,1)):0, z=w/336;
  if(open>0){ /* inside: a shelf, a hook, and the note, on a nail */
    b.fillStyle='#120b07'; b.fillRect(x+w*0.035,y+h*0.04,w*0.93,h*0.92); const g=b.createLinearGradient(x,0,x+w,0); g.addColorStop(0,'rgba(90,60,36,.0)'); g.addColorStop(1,'rgba(90,60,36,.35)'); b.fillStyle=g; b.fillRect(x+w*0.035,y+h*0.04,w*0.93,h*0.92); b.fillStyle='#4a3220'; b.fillRect(x+w*0.035,y+h*0.17,w*0.93,8*z); b.fillStyle='rgba(0,0,0,.5)'; b.fillRect(x+w*0.035,y+h*0.17+8*z,w*0.93,5*z); b.strokeStyle='#8a7a60'; b.lineWidth=3*z; b.beginPath(); b.moveTo(x+w*0.8,y+h*0.19); b.arc(x+w*0.8-7*z,y+h*0.19+14*z,8*z,-0.3,Math.PI*0.95); b.stroke();
    b.save(); b.translate(x+w*0.54,y+h*0.585); b.rotate(-0.035); b.fillStyle='rgba(0,0,0,.45)'; b.fillRect(-w*0.33+3,-h*0.23+5,w*0.66,h*0.46); b.fillStyle='#efe3c0'; b.fillRect(-w*0.33,-h*0.23,w*0.66,h*0.46); b.fillStyle='rgba(150,110,60,.16)'; b.beginPath(); b.arc(w*0.2,h*0.13,17*z,0,TAU); b.arc(w*0.2,h*0.13,13*z,0,TAU,true); b.fill(); b.fillStyle='#8a8f92'; b.strokeStyle=INK; b.lineWidth=1; b.beginPath(); b.arc(0,-h*0.23+9*z,4*z,0,TAU); b.fill(); b.stroke(); b.restore(); }
  if(im){ b.save(); b.translate(x,y); if(open>0) b.transform(1-open*0.90,open*0.10,0,1,0,0); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.shadowColor='rgba(0,0,0,.6)'; b.shadowBlur=14; b.shadowOffsetY=5; b.drawImage(im,0,0,w,h); b.shadowColor='transparent';
    b.restore(); }
  /* the wheel picked: lit, with a little arrow over and under each */
  if(!open) for(let i=0;i<4;i++){ const cx=L.cx(i), on=Q.i===i, W=L.cw, H=L.ch; if(on){ b.strokeStyle='#fff0b0'; b.lineWidth=2.6; b.beginPath(); b.roundRect(cx-W/2,L.cy-H/2,W,H,4); b.stroke(); } b.fillStyle=on?'#ffe48a':'rgba(240,206,130,.62)'; b.strokeStyle='rgba(30,16,8,.8)'; b.lineWidth=1.2; for(const s of Q.msg&&G.t-Q.msg<2600?[1]:[-1,1]){ const ay=L.cy+s*(H/2+h*0.052); b.beginPath(); b.moveTo(cx-9*z,ay-s*4.5*z); b.lineTo(cx+9*z,ay-s*4.5*z); b.lineTo(cx,ay+s*6.5*z); b.closePath(); b.fill(); b.stroke(); } }
  b.restore(); if(!open) L.btn.forEach((r,i)=>{ const on=Q.i===4+i; b.fillStyle=i?'#5a4630':'#c79a3c'; b.beginPath(); b.roundRect(r.x,r.y,r.w,r.h,7); b.fill(); b.strokeStyle=on?'#fff0b8':INK; b.lineWidth=on?3:1.6; b.stroke(); });
  blit();
  if(!open){ TSfit(SHIPW.door,x+w*0.51+jx,y+h*0.235,w*0.56,WIDE?wpx(15):21,'#fff3d2','center',true);
    for(let i=0;i<4;i++){ const r=clamp((G.t-(Q.rollT||-1e9))/110,0,1), off=Q.i===i&&Q.roll[i]?(1-r)*18*Q.roll[i]:0; m.save(); m.beginPath(); m.rect((L.cx(i)-L.cw/2+jx)*SC,(L.cy-L.ch/2)*SC,L.cw*SC,L.ch*SC); m.clip(); TS(ABC[Q.L[i]],L.cx(i)+jx,L.cy+h*0.030+off,h*0.21,'#2a1606','center',true); m.restore(); }
    if(Q.msg&&G.t-Q.msg<2600) TSfit(SHIPW.lockWrong,x+w*0.51,y+h*0.555-h*0.012,w*0.6,WIDE?wpx(13):17,'#fff0b0','center',true);
    TSfit(SHIPW.lockTry,L.btn[0].x+L.btn[0].w/2,L.btn[0].y+25,L.btn[0].w-10,WIDE?wpx(15):20,'#24140a','center',true); TSfit(SHIPW.lockLeave,L.btn[1].x+L.btn[1].w/2,L.btn[1].y+25,L.btn[1].w-10,WIDE?wpx(15):20,'#f2e2bc','center',true); }
  else if(open>0.5){ m.save(); m.scale(SC,SC); m.globalAlpha=clamp((open-0.5)*2,0,1); m.translate(x+w*0.54,y+h*0.585); m.rotate(-0.035); m.fillStyle='#1c1430'; m.textAlign='left'; let fs=w*0.058; const F='px "Comic Sans MS","Marker Felt","Chalkboard SE",'+FONT; m.font='bold '+fs+F; const wd=Math.max(...SHIPW.note.map(t=>m.measureText(t).width)); if(wd>w*0.56){ fs*=w*0.56/wd; m.font='bold '+fs+F; } SHIPW.note.forEach((t,i)=>m.fillText(t,i===3?w*0.12:-w*0.28,-h*0.23+h*0.10+i*fs*1.75)); m.restore(); } }

/* ================= GREG'S FIGHT =================
   Lv.48; everything he does lands twice (gregHits), the second at GREG_TWICE. Every other turn he draws a famous sword, announces it, and uses it; one of them,
   Excaliburt, is a fake that always does exactly 1. At half HP: BOTH hands, a turn more a round and two swords at once. Nothing's lost by losing. */
/* (the rematch: GREG_AGAIN {hp, atk, lv}; SHIP.gregRe while it's on. The first fight is just the swords and the gloves) */
const GREG_AGAIN={hp:17000,atk:640,lv:50}, gregDue=()=>{ const S=shipS(); return !!S.greg&&!S.paw&&S.greg!==G.day&&!G.gear.excalipaw&&(GATES_OFF||heartwoodStage()>=5); };
const GREG_HP=17000, GREG_ATK=640, GREG_TWICE=0.8, GREG_SWORDS=[['excalibur',{pow:1.25,kind:'hit',col:'#ffe9a0',fx:'slash'}],['durandal',{pow:0.62,kind:'all',col:'#ffb070',fx:'slash'}],['masamune',{pow:0.78,kind:'hit',pierce:true,col:'#a8d8ff',fx:'slash'}],['burt',{burt:true,kind:'hit',pow:0.01,col:'#ff8ad0',fx:'bash'}],['joyeuse',{pow:0.5,kind:'all',st:'confuse',p:0.22,col:'#d0a0ff',fx:'slash'}],['tizona',{pow:0.95,kind:'hit',st:'scared',p:0.45,col:'#9affb0',fx:'slash'}]];
const GREG_NAMES={excalibur:"Excalibur",durandal:"Durandal",masamune:"The Masamune",joyeuse:"Joyeuse",tizona:"Tizona",burt:"Excaliburt"};
PESTS.greg={name:"Greg",proper:true,hp:GREG_HP,atk:GREG_ATK,acts:2,furyActs:3,def:26,agi:24,get xp(){ return Math.round(xpNeed(48)*0.55); },coin:2400,min:1,col:'#d83a2a',lv:48,where:'swamp',boss:true,noChamp:true,canFlee:0.95,slips:2,size:1.12,
  intro:"\"All of these are REAL, by the way!\"",noFlee:"",outro:"",about:"Collects famous swords. Got on the wrong boat. Hasn't noticed either thing.",skills:[
    {name:"Big Friendly Swing",kind:'hit',pow:0.72,w:3,fx:'bash',atk:'attack'},{name:"Whoops, Everybody",kind:'all',pow:0.42,w:1.8,fx:'bash',atk:'attack2'},{name:"Bear Hug",kind:'hit',pow:0.55,w:1.4,st:'bound',p:0.35,fx:'pinch',atk:'attack2'},{name:"Stops for a Sandwich",kind:'heal',heal:0.05,w:0.8,fx:'snack',atk:'eat',ms:2600,say:"He eats half of it. Twice."},
    {name:"Draws a Famous Sword",kind:'guard',w:0,fx:'slash'}]};
const gregOn=()=>!!(B&&B.gr), gregSk=(k,s)=>({name:GREG_NAMES[k],w:0,atk:'attack',ms:1000,...s,greg:k});
function gregPick(f){ const O=B.gr; O.n=(O.n||0)+1; const hush=f.st.hush>0;
  if(O.n%2===0&&!hush){ const L=GREG_SWORDS.filter(s=>!O.used.includes(s[0])), S=(L.length?L:(O.used=[],GREG_SWORDS))[ri(0,(L.length||GREG_SWORDS.length)-1)]; O.used.push(S[0]); O.sword=S; return gregSk(S[0],S[1]); }
  O.sword=null; const P=PESTS.greg.skills.filter(s=>s.w>0&&!(s.kind==='heal'&&(f.hp>f.maxhp*0.8||(O.ate||0)>=2)&&true)); return hush?PESTS.greg.skills[0]:oniWeighted(P.map(s=>[s,s.name===O.last?s.w*0.3:s.w])); }
function gregShow(k){ const S=GREG_SWORDS.find(s=>s[0]===k), f=B.gr.f, p=foeSpot(f); B.gr.show={k,t:G.t,col:S[1].col}; B.log=big(SHIPW.sword[k]); sfxAt('pep_ready')||blip(1200,0.2,0.1,'triangle'); }
function gregTurn(f,orig){ const O=B.gr; if(!O.both&&f.hp<f.maxhp*0.5){ O.both=true; f.mad=true; B.turn='busy'; B.camWant={foe:f}; focus(f); quake(4,500); B.log=big(SHIPW.both); O.show={k:'excalibur',t:G.t,col:'#ffe9a0',two:true}; pop("!!",EX,EY-60,'#ffd24a',30); f.atk*=1.08; bLater(()=>{ if(B&&B.gr===O&&!B.over) nextActor(); },2300); return; }
  const sk=gregPick(f); O.last=sk.name; if(!sk.greg){ if(sk.kind==='heal') O.ate=(O.ate||0)+1; orig(f,sk); return; }
  if(f.st.bound>0||f.st.sleep>0||f.st.scared>0||f.st.confuse>0){ orig(f,sk); return; }
  B.turn='busy'; B.camWant={foe:f}; gregShow(sk.greg); bLater(()=>{ if(B&&B.gr===O&&!B.over&&f.hp>0) orig(f,sk); },1700); }
function gregHits(f,sk,T,ch,cv,sh,hits){ if(sk.kind!=='hit'&&sk.kind!=='all'||!T.length){ hits(f,sk,T,ch,cv,sh); return; } const O=B.gr;
  if(sk.burt){ const id=T[0], land=n=>{ if(!B||B.over||!standing(id)) return; const s=slotOf(id), M=member(id); M.hp=Math.max(1,M.hp-1); pop("-1",s.x+n*12,headOf(id)-n*6,'#ff8a8a',22); hitSound('miss'); }; B.pending=(B.pending||0)+1; land(0); bLater(()=>{ B.pending--; land(1); B.log=big(SHIPW.burt); },300); return; }
  hits(f,sk,T,ch,cv,sh); B.pending=(B.pending||0)+1; bLater(()=>{ B.pending--; if(!B||B.over||f.hp<=0) return; const L=sk.kind==='all'?B.party.filter(id=>standing(id)&&!has(id,'gulped')):T.filter(standing); if(L.length){ const was=B.log; hits(f,{...sk,pow:sk.pow*GREG_TWICE,p:(sk.p||0)*0.5},L,ch,cv,null); B.log=[was,B.log].filter(Boolean).join("  "); if(B.log.length>70) B.log=B.log.slice(was.length).trim(); } },320); }
function gregFight(o){ o=o||{}; SHIP.gregRe=!!o.re; const lv=o.re?GREG_AGAIN.lv:48; enemySheet('greg'); const P=G.player, snap=capSnap(); G.scene='world'; SHIP.gregNext={snap,...o}; if(o.quick) startBattle({species:'greg',lv,x:P.x,y:P.y},['greg']); else { enterBattle({species:'greg',lv,x:P.x,y:P.y,hp:1},['greg']); if(G.scene==='world'){ SHIP.gregNext=null; SHIP.gregRe=false; } } }
{ const st=startBattle; startBattle=function(p,...a){ const N=p&&p.species==='greg'&&SHIP.gregNext; if(p&&p.species==='greg') SHIP.gregNext=null; const r=st(p,...a); if(p&&p.species==='greg'&&B){ const f=B.foes[0], re=!!(N&&N.re); if(re){ const kh=GREG_AGAIN.hp/GREG_HP; f.maxhp=Math.round(f.maxhp*kh); f.hp=f.maxhp; f.atk*=GREG_AGAIN.atk/GREG_ATK; } { let hp=f.hp; Object.defineProperty(f,'hp',{enumerable:true,configurable:true,get:()=>hp,set:v=>{ if(v<=0&&B&&B.gr&&B.gr.re&&B.gr.f===f&&B.gr.paw!==3){ v=1; if(!B.gr.paw) B.gr.paw=1; } hp=v; }}); }          /* (the second time, he can't go down till he's drawn the last one: gregPaw) */
    B.gr={f,used:[],n:0,snap:N&&N.snap||capSnap(),noEnd:N&&N.noEnd,re}; f.mad=true; f.madNot=true; } return r; };
  const fa=foeActs; if(typeof foeActs==='function') try{ foeActs=function(f){ return fa(f); }; }catch(e){}          /* (a const there: his extra turn is newRound's, below) */
  const nr=newRound; newRound=function(){ const O=gregOn()&&B.gr; if(O) O.f.mad=!!O.both; nr(); if(O) O.f.mad=true; };
  const next=nextActor; nextActor=function(){ if(gregOn()&&!B.over&&(B.gr.paw===1||B.gr.paw===2)){ gregPaw(); return; } return next(); };
  const turn=foeTurn; foeTurn=function(f,force){ if(gregOn()&&B.gr.f===f&&B.gr.paw){ gregPaw(); return; } return gregOn()&&B.gr.f===f&&!force?gregTurn(f,turn):turn(f,force); };
  const hits=foeHits; foeHits=function(f,sk,T,ch,cv,sh){ return gregOn()&&B.gr.f===f?gregHits(f,sk,T,ch,cv,sh,hits):hits(f,sk,T,ch,cv,sh); };
  const end=endBattle; endBattle=function(){ const O=gregOn()&&B.gr; if(!O) return end(); const over=B.over; for(const id in O.snap){ const M=member(id); if(M){ M.hp=Math.max(1,M.hp,O.snap[id][0]); M.mp=Math.max(M.mp,O.snap[id][1]); } } SHIP.result=over;
    if(over==='win') end(); else { B=null; releaseSheets(); G.scene='world'; setMusic(areaMusic()); } if(O.noEnd) return; gregAfter(over); };
  const fb=drawFoeBars; drawFoeBars=function(...a){ const r=fb(...a); if(gregOn()&&G.scene==='battle'){ if(B.gr.pawT!=null) drawPaw(); if(B.gr.show) gregSword(b); } return r; }; }
/* The last of his swords (SHIPW.paw), when he'd have gone down (paw: 1 due, 2 going on, 3 done): the field goes dark but for him, a light comes up over his head, brighter
   and brighter, and then it's a cat's. Then he's beaten. The words keep their own time whatever the fight's speed. */
function gregPaw(){ const O=B.gr, f=O.f; if(O.paw===2) return; O.paw=2; B.turn='busy'; B.order=[]; B.menu=''; f.mad=false; f.st={}; O.show=null; B.camWant={foe:f}; focus(f); shopCut('excalipaw'); O.art=gregArt(); meetPic(O.art); const me=B, L=SHIPW.paw, wait=(fn,ms)=>bLater(()=>{ if(B===me&&!B.over) fn(); },ms*(typeof paceK==='function'?paceK():1)); O.pawT=G.t; O.pawI=0;
  const beat=i=>{ if(i>=L.length){ O.pawEnd=G.t; O.paw=3; f.hp=0; winFight(); return; } O.pawI=i; O.pawAt=G.t; if(i===5) O.artT=G.t; B.camWant={foe:f}; B.log=big(L[i][0]);
    if(i===0) quake(3,300); if(i===4){ sfxAt('pep_ready')||blip(700,0.3,0.1,'triangle'); quake(2.5,1800); } if(i===5){ sfxAt('pep_ready')||blip(1200,0.4,0.12,'triangle'); quake(6,500); } if(i===6){ O.pawDim=G.t; blip(196,0.35,0.1,'sine'); }
    wait(()=>beat(i+1),L[i][1]); };
  beat(0); }
function drawPaw(){ const O=B.gr, f=O.f, p=foeSpot(f), i=O.pawI, t=(G.t-O.pawAt)/(paceK?paceK():1), T=(G.t-O.pawT)/(paceK?paceK():1), out=B.over?clamp((G.t-(O.pawEnd||0))/500,0,1):0; if(out>=1) return;
  const dark=0.66*clamp(T/900,0,1)*(i>=6?1-0.55*clamp((i>6?900:t)/900,0,1):1)*(1-out), H=(WIDE?92:104)*p.s/0.7, x=p.x+(WIDE?0:38), y=WIDE?p.y-H*1.06-34:p.y-H*0.98, up=i<3?0:i===3?0.25*clamp(t/1500,0,1):i===4?0.25+0.75*clamp(t/2200,0,1):i===5?1:Math.max(0,1-clamp((i>6?800:t)/800,0,1));
  { const g=b.createRadialGradient(x,p.y-H*0.55,H*0.4,x,p.y-H*0.55,H*1.7); g.addColorStop(0,'rgba(3,5,18,0)'); g.addColorStop(1,'rgba(3,5,18,'+dark+')'); b.fillStyle=g; b.fillRect(FX0(),BAND_TOP(),SCR_W,BAND_BOT()-BAND_TOP()); }
  const art=i>=5&&drawPawArt(i,G.t-O.artT,t,out);      /* (told over a painting from here: 128-story-scenes.js) */
  if(up>0.01&&!(art&&(i>5||t>620))){ b.save(); b.beginPath(); b.rect(FX0(),BAND_TOP(),SCR_W,BAND_BOT()-BAND_TOP()); b.clip(); b.globalCompositeOperation='lighter'; b.translate(x,y); for(let n=0;n<12;n++){ const a=n/12*TAU+G.t/2600, L=(70+34*Math.sin(n*2.3+G.t/420))*up; b.globalAlpha=(0.16+0.1*Math.sin(n*1.7+G.t/300))*up; b.fillStyle=n%2?'#ffe9a0':'#bfe4ff'; b.beginPath(); b.moveTo(0,0); b.lineTo(Math.cos(a-0.09)*L,Math.sin(a-0.09)*L); b.lineTo(Math.cos(a+0.09)*L,Math.sin(a+0.09)*L); b.closePath(); b.fill(); } b.restore();
    glowAt(x,y,72*up,'#fff0b0',0.9*up); glowAt(x,y,34*up,'#ffffff',up); }
  const im=shopCut('excalipaw'); if(im&&i>=5&&!art){ const K=i===5?clamp((t-500)/500,0,1):1, w=40, h=w*(im.height/im.width), bob=Math.sin(G.t/500)*1.2; if(K>0){ b.save(); b.globalAlpha=K*(1-out); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.translate(x,y+bob); b.rotate(Math.PI); b.drawImage(im,-w/2,-h/2,w,h); b.restore(); }      /* (claws up, as a sword's held up) */ }
  if(i===5){ const q=1-clamp((t-500)/420,0,1), a=clamp(t/500,0,1)*q; if(a>0){ b.save(); b.globalAlpha=a*0.9; b.fillStyle='#fffbe8'; b.fillRect(FX0(),BAND_TOP(),SCR_W,BAND_BOT()-BAND_TOP()); b.restore(); } } }
/* the sword he's just drawn, held up over his head in its own light */
function gregSword(c){ const Q=B.gr.show, t=G.t-Q.t; if(t>1900){ B.gr.show=null; return; } const p=foeSpot(B.gr.f), a=clamp(t/160,0,1)*clamp((1900-t)/300,0,1), up=easeOut(clamp(t/420,0,1)), H=(WIDE?92:104)*p.s/0.7, burt=Q.k==='burt';
  const one=(dx,rot)=>{ c.save(); c.globalAlpha=a; c.translate(p.x+dx+(WIDE?0:36),WIDE?p.y-H*1.06-up*14:p.y-H*0.74-up*6);      /* (on a tall screen in his free fist: over his head the message window hides it) */
     c.rotate(rot); const L=74, bw=burt?9:6.4; c.shadowColor=Q.col; c.shadowBlur=14*SC; c.lineJoin='round';
    c.fillStyle=burt?'#ffb8e0':'#eef4fa'; c.strokeStyle='#1b2030'; c.lineWidth=1.6; c.beginPath(); c.moveTo(-bw/2,0); c.lineTo(-bw/2,-L*up+7); c.lineTo(0,-L*up); c.lineTo(bw/2,-L*up+7); c.lineTo(bw/2,0); c.closePath(); c.fill(); c.shadowBlur=0; c.stroke(); c.strokeStyle=burt?'#ff80c4':Q.col; c.lineWidth=1.3; c.beginPath(); c.moveTo(0,-3); c.lineTo(0,-L*up+9); c.stroke();
    c.fillStyle=burt?'#7ad0ff':'#d8a83a'; c.strokeStyle='#1b2030'; c.lineWidth=1.4; c.beginPath(); c.roundRect(-12,-2,24,5,2); c.fill(); c.stroke(); c.fillStyle=burt?'#ffe24a':'#6a3020'; c.beginPath(); c.roundRect(-2.6,3,5.2,14,2); c.fill(); c.stroke(); c.beginPath(); c.arc(0,19,3.4,0,TAU); c.fillStyle='#d8a83a'; c.fill(); c.stroke();
    if(burt){ c.save(); c.translate(9,1); c.rotate(0.3+Math.sin(G.t/160)*0.2); c.strokeStyle='#e8e8e8'; c.lineWidth=0.7; c.beginPath(); c.moveTo(0,0); c.lineTo(5,7); c.stroke(); c.fillStyle='#ffffff'; c.strokeStyle='#1b2030'; c.beginPath(); c.roundRect(1,7,11,8,1); c.fill(); c.stroke(); c.fillStyle='#c82a2a'; c.fillRect(3,10,7,1.6); c.restore(); } c.restore(); };
  if(Q.two){ const d=WIDE?26:8; one(-d,WIDE?-0.32:-0.2); one(d,0.32); } else one(0,Math.sin(t/300)*0.03); }
/* Where he is (the user, Dec 24): "the big bridge" is the boardwalk in Cypress Slough, by Florida Man's fish camp, from when she's read his note; he stays on after.
   Florida Man is on his dock every fair day till they've fought, and has things to say about whose bridge it is. */
const GREG_AT={x:492,y:381}, GREG_R=62;
const gregHere=()=>G.area==='swamp'&&!openingOn()&&!!shipS().note, gregWaits=()=>!!shipS().note&&(!shipS().greg||shipS().greg===G.day||gregDue()), gregFlor=()=>gregHere()&&florHere()&&!FLOR.off;
const gregSolid=(x,y)=>{ if(!gregHere()) return false; const d=(px,py)=>Math.hypot((px-GREG_AT.x)/2.4,py-GREG_AT.y); return d(x,y)<11&&d(G.player.x,G.player.y+9)>=11; };
const nearGreg=()=>gregHere()&&Math.hypot(G.player.x-GREG_AT.x,G.player.y+9-GREG_AT.y)<GREG_R;
const gregTarget=()=>nearGreg()?{o:'greg',x:GREG_AT.x,y:GREG_AT.y,w:150,h:150,bubble:true}:null;
function gregInteract(){ if(!nearGreg()) return false; G.player.dir=dirTo(GREG_AT.x,GREG_AT.y); G.player.moving=false; talkGreg(); return true; }
function gregTick(){ if(!gregHere()) return; standIm('greg'); portraitImg('greg'); portraitImg('florida man'); if(gregWaits()) enemySheet('greg'); if(SHIP.gregSaw!==G.day&&!shipS().met&&Math.hypot(G.player.x-GREG_AT.x,G.player.y-GREG_AT.y)<330){ SHIP.gregSaw=G.day; say(SHIPW.gregSaw); } }
florEnts=(was=>function(cam){ const L=was(cam); if(!gregHere()) return L; const Q=GREG_AT;
  L.push({y:Q.y,o:'greg',sh:c=>groundShadow(c,null,Q.x-cam.x,Q.y-cam.y,18,0),f:()=>{ const K=placeKait(Q.y), x=Q.x-cam.x, y=Q.y-cam.y; if(!hlDrawing){ b.save(); b.globalAlpha*=0.3; b.fillStyle='#04100f'; b.beginPath(); b.ellipse(x,y-1,23*K,6*K,0,0,TAU); b.fill(); b.restore(); }
    b.save(); b.translate(x,y); b.scale(1,1+0.010*Math.sin(G.t/520)); drawCrewStand(b,'greg',0,0,K,SHIP.gregFace!=null?SHIP.gregFace<0:G.player.x<Q.x-10,1); b.restore(); if(bubbleOver('greg')) drawTalkBubble(b,'greg',x,y-102*K,Math.max(0.6,K/WORLD_ZOOM*1.15)); }}); return L; })(florEnts);
/* the two of them, shouting across the water: turned to each other while they do */
const florTurns=L=>[{run:()=>{ SHIP.gregFace=1; FLOR.face=false; }},...L,{run:()=>{ SHIP.gregFace=null; FLOR.face=G.player.x>FLOR.x; }}];
camera=(was=>function(){ const c=was(); if(G.area!=='swamp'){ SHIP.gregCam=0; return c; } const on=SHIP.gregFace!=null&&G.scene==='story', dt=clamp(G.t-(SHIP.gregCamT||0),0,60); SHIP.gregCamT=G.t; SHIP.gregCam=(SHIP.gregCam||0)+((on?1:0)-(SHIP.gregCam||0))*(1-Math.exp(-dt/240));
  { const near=G.scene==='story'&&gregHere()&&Math.hypot(G.player.x-GREG_AT.x,G.player.y-GREG_AT.y)<GREG_R+40; SHIP.gregCamY=(SHIP.gregCamY||0)+((near?1:0)-(SHIP.gregCamY||0))*(1-Math.exp(-dt/240)); if(SHIP.gregCamY>0.005){ const top=Math.max(0,GREG_AT.y-124); if(c.y>top) c.y+=(top-c.y)*SHIP.gregCamY; } }      /* (and up, for the whole of him) */
  if(SHIP.gregCam>0.005){ const w=SCR_W/ZV, want=clamp((GREG_AT.x+FLOR.x)/2+(w<290?(290-w)/2:0)-w/2,0,placeW(PLACES.swamp)-w); c.x+=(want-c.x)*SHIP.gregCam; } return c; })(camera);      /* (the view goes over to take them both in, or on a tall screen, him) */
const florGregSays=()=>gregHere()&&!shipS().met?SHIPW.florGreg[0]:null;      /* (Florida Man, asked before she's been to see him: florInteract) */
function talkGreg(){ const S=shipS(), W=SHIPW.gregAsk, day=G.clock>=6*60&&G.clock<19*60;
  if(gregDue()){ const A=SHIPW.gregAgainAsk; playStory((S.again?SHIPW.gregBack:SHIPW.gregAgain).concat([{run:()=>{ S.again=S.again||G.day; askFolk({name:"Greg"},{title:A.title,sub:A.sub,none:W.not,answers:[{name:A.go,say:(gregFlor()?florTurns([SHIPW.florBet]):[]).concat([{run:()=>gregFight({re:true})}])},{name:A.no,say:W.not}]}); }}])); return; }
  if(S.greg){ const F=gregFlor(), L0=S.paw?SHIPW.gregAfter.concat([SHIPW.gregCat]):SHIPW.gregAfter, L=F?L0.concat(SHIPW.gregBoth.map(florTurns)):L0; playStory(shipOne('greg',L)); return; }
  const flor=gregFlor()&&!S.flor; if(flor) S.flor=G.day; const two=flor?florTurns(SHIPW.gregFlor(!!G.story.florMet)):[];
  const L=S.met?SHIPW.gregBack.concat(two):SHIPW.gregHello.concat(day?SHIPW.gregDay:[],two,SHIPW.gregDuel); S.met=S.met||G.day;
  playStory(L.concat([{run:()=>askFolk({name:"Greg"},{title:W.title,sub:W.sub,none:W.not,answers:[{name:W.go,say:(gregFlor()?florTurns([SHIPW.florBet]):[]).concat([{run:()=>gregFight()}])},{name:W.no,say:W.not}]})}])); }
const pawGiven=()=>[{run:()=>{ shipS().paw=G.day; G.gear.excalipaw=Math.max(1,G.gear.excalipaw||0); }},{popup:"Got the Excalipaw!",item:{gear:'excalipaw'}},G.allies&&G.allies.tituba?SHIPW.pawFits:SHIPW.pawLater,{run:()=>autoSave()}];
function gregAfter(over){ const S=shipS(); if(over!=='win'){ playStory([{wait:350}].concat(SHIPW.gregLost,gregFlor()?florTurns([SHIPW.florLost]):[])); return; } const F=gregFlor()?florTurns([SHIPW.florWon]):[], re=SHIP.gregRe; SHIP.gregRe=false; S.greg=G.day; if(re){ playStory([{wait:350}].concat(SHIPW.gregAgainWon,SHIPW.gregPaw,pawGiven(),F)); return; }
  playStory([{wait:350}].concat(SHIPW.gregWon,[{run:()=>{ G.gear.twincharm=Math.max(1,G.gear.twincharm||0); }},{popup:"Got the Genji Gloves!",item:{gear:'twincharm'}}],SHIPW.gregSharpie,G.gear.excalipaw?[]:SHIPW.gregNext,F,[{run:()=>autoSave()}])); }
FOLK_TALK["Cap'n"].lines.push({t:SHIPW.capnBridge,once:'bigbridge',now:true,w:4,if:()=>!!shipS().note&&!shipS().met});
TALK_VOICE['the captain']=[210,'triangle']; TALK_VOICE.deckhand=[300,'sine']; TALK_VOICE['the cook']=[250,'sine']; TALK_VOICE.greg=[170,'square'];

/* ================= trying it ================= */
const SHIP_URL=/[?&]ship\b(?:=(\w+))?/.exec(location.search);
function shipTest(what){ if(!ALL_TEST&&!PARTY_TEST) return "Open the game with ?alltest first."; if(B) return "a fight is on"; story=null; ask=null; SHIP.boat=SHIP.lock=SHIP.book=SHIP.cap=SHIP.bye=SHIP.hat=null; G.indoors=false; G.scene='world'; const S=shipS(); what=what||'deck'; G.story.panPhoto=G.story.panPhoto||G.day; (G.story.met||(G.story.met={})).Panama=1; (G.story.once||(G.story.once={})).panfoot=1;
  const go=(k,x,y)=>dungTest(k,x,y), fresh=()=>{ delete S.captain; delete S.open; delete S.rung; delete S.ropeSeen; }, done=()=>{ S.captain=S.captain||G.day; S.open=true; };
  if(what==='boat'){ go('grotto',BOAT_AT.grotto.stand[0]-60,BOAT_AT.grotto.stand[1]-9); G.player.dir=2; return "The boat's to the right."; }
  if(what==='deck'||what==='bells'){ fresh(); go('shipdeck'); return what==='bells'?"Gun deck, galley, deck, hold.":"The main deck."; }
  if(what==='open'){ fresh(); S.open=true; go('shipdeck',600,300); return "The rope's undone."; }
  if(what==='gundeck'||what==='galley'||what==='hold') { return go(what); }
  if(what==='captain'){ fresh(); S.open=true; go('quarterdeck'); return "He's at the rail."; }
  if(what==='fight'){ fresh(); S.open=true; go('quarterdeck',560,300); capFight(); return "The Captain."; }
  if(what==='relieve'){ fresh(); S.open=true; go('quarterdeck',500,310); capRelieve(); return "He's waiting."; }
  if(what==='after'){ done(); go('shipdeck'); return "The morning after."; }
  if(what==='ginger'||what==='flute'){ done(); const M=muraS(); M.parcel=G.day; delete M.done; delete M.letter; if(what==='flute'){ G.day=Math.max(4,G.day); M.left=G.day-3; M.letter=G.day; mailTest('ginger_flute'); } else { delete M.left; G.goods.parcel=1; } G.area='music'; G.clock=12*60; placeImg('music'); placeExtras('music'); const a=Object.values(PLACES.music.arrive)[0]; G.player.x=a.x; G.player.y=a.y; dungWas=null; return "Ginger's behind the counter."; }
  if(what==='page'){ G.scene='world'; playStory(SHIPW.page.concat(bookStep('expected'),SHIPW.page2)); return "The order book."; }
  if(what==='sheet'){ delete S.sheet; go('hold',312,187); return "The cheat sheet's on the box."; }
  if(what==='locker'){ delete S.note; go('gundeck',LOCKER.at[0],LOCKER.at[1]-9); return "The locker."; }
  if(what==='greg'){ S.note=G.day; delete S.greg; delete S.met; delete S.flor; G.clock=11*60; go('swamp',390,390); return "On the big bridge."; }
  if(what==='gregagain'){ S.note=G.day; S.greg=Math.max(0,G.day-1)||0.5; delete S.paw; delete S.again; delete G.gear.excalipaw; G.clock=11*60; go('swamp',425,390); return "He's been training."; }
  if(what==='gregfight'){ S.note=G.day; delete S.greg; go('swamp',425,390); gregFight(); return "Greg."; }
  return "boat, deck, bells, open, gundeck, galley, hold, captain, fight, relieve, after, ginger, flute, page, sheet, locker, greg, gregfight, gregagain"; }
if(SHIP_URL){ const iv=setInterval(()=>{ try{ if(typeof G!=='undefined'&&G&&G.scene==='world'&&!B&&assetsReady>=5&&areaReady()&&!openingOn()){ clearInterval(iv); shipTest(SHIP_URL[1]||'boat'); } }catch(e){} },500); }
