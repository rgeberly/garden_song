/* ================================================================
   AN EVENING AT BAYSIDE PARK (the user's idea, Dec 26, 2026: "when villagers get to 5 hearts, the park would be a good place for each
   to have an optional 'date' or romance scene"; the plan for everyone: drafts/park-dates-draft.md). Cap'n's was the first.
   At five hearts, talking to him offers "Bayside Park?". He names the next dry day with no festival on it, half past six (she can ask
   for another); that morning there's a letter from him, a word of hers, a line on the calendar and on her map. He's under the park's
   lamp till he gives up (DATEC's from, here, at, till), and nobody else is there. Talking to him begins it (dateStart):
     the lamp -> the big oak or the flowers, hers to pick -> the dock, really fishing, with him talking all the while (dateFish) -> the
     shelter after dark -> goodnight.
   Three questions, each worth 2, 1 or 0 (their order's mixed up each time); 5 or 6 is a lovely evening, 3 or 4 a nice one. A hug can be
   offered after a nice one; after a lovely one a kiss too, asked for first. A lovely one leaves her one of his good flip-flops (on the
   shelf at home: KEEPSAKES) and a scene in Lore > Memories. Any evening but a lovely one can be tried again after DATE_AGAIN days, with
   other questions; one she forgets costs nothing. No hearts are ever lost.
   Every word is in DATEW: ['K', words, face] is Kaitlyn's, ['C', words, face] his; {day} is the day he's named.
   Kept in G.story.dates[name] {st: 'set', 'missed' or 'done', day, n, best, end, stop}.
   Doc's is 109-doc-evening.js, Bella's (a joke, the user's) 110-bella-evening.js. What's true of everyone's is here: DATEC[name] is how each
   one goes (when it starts and how long they wait, where they stand, what plays after the first stop, the painting, the keepsake), dateMore(name)
   hangs its lines, letter and memory up. One sweetheart at a time (the user, Dec 26): sweet() is who she kissed last (not Bella); before kissing
   somebody else she's asked if she's sure, and the first goes back to being a friend, no hearts lost (W.ex: what they say about it, once).
   To try it: ?alltest&date (she's at the park and he's there), ?alltest&date=ask (at his shop), or dateTest('ask'|'lamp'|'dock'|'night')
   in the console; dateTest('night',6) for how well it's gone so far.
   ================================================================ */
const DATEW={
  opt:"Bayside Park?", days:["Tomorrow","tomorrow"],
  other:n=>["What about "+n+"?","You two have been a bit sweet on each other."], sure:"I'm sure", hugs:"Just a hug, then", think:"Let me think",
  "Cap'n":{
    morning:"And I'm meeting Cap'n at the park this evening. Half past six!", soon:"It's nearly half past six. Cap'n will be at the park.",
    cal:d=>"Bayside Park with Cap'n "+(d==="today"?"this evening":d==="tomorrow"?d:"on "+d)+", half past six.", map:"Cap'n, half past six",
    ex:{Doc:["Heard about you and Doc. Good. He's got clean hands.","...You're keepin' the flip-flop, though."],any:["Heard you been seein' somebody. Good. You deserve somebody with both shoes.","...You're keepin' the flip-flop, though."]},
    invite:[['K',"Cap'n? Would you want to go to the park with me? Down by the bay. Some evening.",'kaitlyn-bashful'],['C',"The bay? With you?"],['C',"...Is there food?",'capn-concentrating'],['K',"There's a dock.",'kaitlyn-warm-smile'],['C',"Sold.",'capn-grin']],
    again:[['K',"Want to give the bay another try?",'kaitlyn-bashful'],['C',"Been hopin' you'd ask. I've been practicin'.",'capn-grin'],['K',"Practicing what?",'kaitlyn-questioning'],['C',"Standin' there.",'capn-concentrating']],
    when:"{day}, then. Soon as I've locked up. Half past six, under the lamp.", other:"Fish'll keep. How about {day}?",
    ask:["Half past six","{day}, at the park"], yes:"I'll be there", later:"Another day?", no:"Never mind",
    agreed:[['C',"Aight. I'll even wear shoes.",'capn-chuckle'],['C',"...Flip-flops. Let's not get carried away."]],
    never:"Door's open. It's always open. The hinge rusted.", wet:"Sky's no good all week, googan. Ask me again when my knees quit achin'.",
    before:[["{day}. Half past six. The bay.","I been breakin' in the good flip-flops."],["You're still comin' {day}?","I already told the fish."]],
    today:["Shop's shuttin' at six on the dot tonight.","I got a thing."],
    letter:{from:"Cap'n Dolph",title:"Cap'n: tonight",text:["Kaitlyn,","This is Cap'n Dolph Chumgrin, from the Chumgrinder. You know me.","It's tonight. Half past six, under the lamp at Bayside Park. Go past the church and keep west till your feet get wet, then back up a little.","I'll bring the rod. You just bring you.","I washed my feet. Properly. There was soap.","Cap'n Dolph","P.S. The stain is butter."]},
    ready:["An evening with Cap'n","It'll be dark before you're done."], go:"Let's go", wait:"One minute", waiting:"Take your time. The tide does.",
    /* under the lamp; he notices what she's wearing */
    meet:[['C',"There she is.",'capn-grin']], meet2:[['C',"Take two.",'capn-grin']],
    wear:{everyday:"You came as yourself. Best thing in the closet.",nightbloom:"Well. I'd have buttoned somethin', if I'd known.",sunday:"You look like church. The good part, when it lets out.",coat:"That's a fine coat. You could hide nine, ten mullet in there."},
    shoes:[['K',"You wore the flip-flops!",'kaitlyn-big-smile'],['C',"Both of 'em."],['K',"And you combed your hair.",'kaitlyn-warm-smile'],['C',"With a fork. The clean side.",'capn-chuckle'],['C',"Where to first?"]],
    shoes2:[['K',"Flip-flops again. I'm honored.",'kaitlyn-grin'],['C',"Two outings in one year. They've never been so tired."],['C',"Where to first?"]],
    where:["Where to first?","There's still some light."], stops:{oak:"The big oak",flowers:"The flowers"},
    oak:{talk:[['C',"Look at this old girl. Two hundred years, and never been seasick once."],['K',"That's because she's a tree.",'kaitlyn-side-eye'],['C',"That's what I'm sayin'. She found her spot."],['C',"I never stayed put a whole month till I opened the shop. Know what finally did it?",'capn-concentrating']],
      q:["What made him stay?","\"Go on. Guess.\""],a:[
        [2,"Somebody to eat with",[['C',"...Huh."],['C',"Folks always say it was the shark.",'capn-concentrating'],['C',"The shark only got me back to shore. It was supper kept me here.",'capn-grin']]],
        [1,"The shark?",[['C',"That got me to SHORE, googan. It ain't why I stayed.",'capn-chuckle']]],
        [0,"You ran out of gas?",[['C',"In front of everybody. Yeah."],['C',"But that's a different story, and I don't tell it.",'capn-concentrating']]]]},
    flowers:{talk:[['C',"So these are flowers."],['K',"They're azaleas.",'kaitlyn-warm-smile'],['C',"And they just sit here? Nobody eats 'em?",'capn-concentrating'],['K',"They're poisonous!",'kaitlyn-concerned'],['C',"...That clears up a lot about last Easter."],['C',"Truth is, I never cared for flowers. Know why?"]],
      q:["Why not flowers?","He's really asking."],a:[
        [2,"They don't last",[['C',"...Yeah.",'capn-sad'],['C',"Folks hand 'em to you at the worst times. And then they go and wilt on you, too."],['C',"Give me a rock. Give me a nice can.",'capn-grin']]],
        [1,"You can't fry them",[['C',"You can fry a squash blossom."],['C',"I'm gross, googan. I ain't uninformed.",'capn-chuckle']]],
        [0,"You're allergic?",[['C',"To what? Beauty?",'capn-grin'],['C',"*sneeze*"],['C',"...Little bit.",'capn-concentrating']]]]},
    on:[['C',"C'mon. I wanna show you somethin'. It's wet, and it's got teeth in it."],['K',"...Is it the bay?",'kaitlyn-side-eye'],['C',"It's the bay.",'capn-chuckle']],
    /* the dock */
    dock:[['C',"Evenin', Gerald."],['K',"The pelican's name is Gerald?",'kaitlyn-questioning'],['C',"Nope. But it bugs the other Gerald.",'capn-grin'],['C',"Here. My good rod. It was my dad's."],['C',"I don't lend it out. So let's say you're holdin' it for me."]],
    dock2:[['C',"Evenin', Gerald."],['K',"Good evening, Gerald.",'kaitlyn-grin'],['C',"Now you've got it. Here, hold my rod again.",'capn-grin']],
    fish:{ready:["Easy now. Let it swing.","Wind up like you're mad at it."],wait:["Now we wait. This is the good part.","Shh. I'm listenin' to 'em."],bite:["NOW, googan!"],reel:["There he is! Let him run. He's only showin' off.","Ha! He's got opinions, this one."],tight:["Ease up! Ease up! That's my dad's!"],slack:["He's laughin' at you! Rod up!"],tired:["He's about done. Bring him in sweet."],caught:["HA! Look at him! ...I loosened him for you."],junk:["That's a keeper. I'm serious. Keep it."],lost:["He'll tell his grandkids about you.","That's all right. He knows our names now."]},
    caught:[['C',"Nobody's ever gonna believe how big that was.",'capn-grin'],['K',"I've got it right here.",'kaitlyn-big-smile'],['C',"Give it till Tuesday. It'll grow."]],
    junk:[['C',"Now THAT you don't see every day.",'capn-chuckle'],['K',"You threw that in here, didn't you?",'kaitlyn-side-eye'],['C',"...Not recently."]],
    lost:[['K',"He got away.",'kaitlyn-sad'],['C',"Good. Now he owes us one.",'capn-grin']],
    q2:[{talk:[['C',"Thirty years I been on the water. Know what I miss?",'capn-concentrating']],q:["What does he miss?","He's looking at the water."],a:[
        [2,"The quiet",[['C',"...Yeah."],['C',"Before the gulls are up, even. You could hear the whole bay breathin'."],['C',"How'd you know that?"],['K',"I get up at six to sing to turnips.",'kaitlyn-warm-smile'],['C',"...Course you do.",'capn-grin']]],
        [1,"The fish?",[['C',"Googan. The fish are RIGHT THERE.",'capn-chuckle']]],
        [0,"Shoes?",[['C',"What shoes?",'capn-concentrating']]]]},
      {talk:[['C',"Say this dock broke loose and floated off, with us on it. What's the first thing you'd do?",'capn-concentrating']],q:["Adrift!","\"Think it over. It's an old dock.\""],a:[
        [2,"Catch us some supper",[['C',"Now THAT'S a first mate talkin'.",'capn-grin'],['C',"I had a crew of six once, and not a one of 'em thought of supper."]]],
        [1,"Play us a tune",[['C',"That'd keep the gulls off."],['C',"...In a nice way.",'capn-chuckle']]],
        [0,"Swim for it",[['C',"Without me?",'capn-sad'],['C',"With my rod?",'capn-concentrating']]]]}],
    /* after dark */
    night:[['C',"Sit a minute. Well, stand. That bench has a nail."],['C',"I'm gonna tell you somethin', and it's gonna come out funny, so don't laugh."],['C',"Folks laugh at me. That's fine. I aim for it. A fella smells like I do, he'd better be funny."]],
    night2:[['C',"Same spot. Same nail."],['C',"I got a real one this time. No bait on it."]],
    q3:[{talk:[['C',"But you never held your nose. Not one time. How come?",'capn-sad']],q:["\"How come?\"","He isn't joking."],a:[
        [2,"I like who's in there",[['C',"...",'capn-sad'],['C',"*He looks at the water for a while.*",'capn-sad'],['C',"Got me right in the gills."]]],
        [1,"I hold my breath",[['C',"HA!",'capn-grin'],['C',"...The whole time?",'capn-concentrating'],['K',"I play the flute. I can go two minutes.",'kaitlyn-grin']]],
        [0,"I have a cold",[['C',"All YEAR?",'capn-concentrating'],['K',"...It's a bad one.",'kaitlyn-bashful']]]]},
      {talk:[['C',"First time you ever walked in my shop. What'd you think? Honest.",'capn-concentrating']],q:["\"What'd you think?\"","He isn't joking."],a:[
        [2,"That you made me laugh",[['C',"...That was a bad week for laughin'.",'capn-sad'],['K',"It was.",'kaitlyn-sad'],['C',"Huh. Then I'm glad I was open."]]],
        [1,"\"What IS that smell?\"",[['C',"Chum."],['C',"...And me. But mostly chum.",'capn-chuckle']]],
        [0,"That it was a bathroom",[['C',"...Folks do ask.",'capn-concentrating']]]]}],
    lovely:[['C',"I had a whole joke ready for this part.",'capn-concentrating'],['C',"...I don't wanna tell it."]],
    nice:[['C',"Well. This was aight, googan.",'capn-grin'],['C',"This was REAL aight."]],
    poor:[['C',"Well! Nobody drowned.",'capn-chuckle']],
    bye:["It's getting late","The tide's going out."], ends:{night:"Goodnight, Cap'n",hug:"Hug him",kiss:"Ask to kiss him",shake:"Shake his hand"},
    shake:[['C',"Good grip."],['C',"...You'll wanna wash that.",'capn-concentrating']],
    goodnight:[['K',"Goodnight, Cap'n.",'kaitlyn-warm-smile'],['C',"Night, Kaitlyn. Mind the third board. I dropped some bait."]],
    hug:[['C',"Oof."],['C',"...You're the first one to ever do that on purpose.",'capn-sad'],['K',"You smell like soap!",'kaitlyn-big-smile'],['C',"I TOLD you there was soap.",'capn-grin']],
    kiss:[['K',"Dolph? Can I kiss you?",'kaitlyn-bashful'],['C',"...You sure?",'capn-concentrating'],['C',"You know where this mouth's been."],['K',"I've heard. In detail.",'kaitlyn-side-eye'],['K',"I'm sure.",'kaitlyn-warm-smile'],['C',"...Aight."]],
    kissed:[['K',"...Lemon?",'kaitlyn-in-love'],['C',"I ate a lemon. Doc said it'd help."],['K',"A whole one?",'kaitlyn-amazed'],['C',"With the peel.",'capn-grin']],
    gift:[['C',"Hold on. Here."],['K',"This is your flip-flop.",'kaitlyn-questioning'],['C',"The right one. Off the good pair."],['C',"Now they're only any use when we're in the same place."]],
    got:"Got Cap'n's good flip-flop! The right one.",
    off:[['C',"Night, Kaitlyn."],['C',"...Ahhh. That's better. Never could think with shoes on.",'capn-chuckle']],
    alone:[['K',"I'm smiling at a flip-flop.",'kaitlyn-in-love']],
    /* what he says afterwards, in the village */
    missed:["Waited down at the bay till nine. I figure you had your hands full.","Had a good talk with that pelican, though. Ask me again some time."],
    after:{poor:"Been thinkin' about the other night. Mostly about what I'd eat next time.",nice:"That was a nice evenin', down at the bay. I'd do it again. I'd bring a snack.",
      lovely:[["Threw the other one up on a nail. Been barefoot ever since.","Felt too fancy, all shod up like that."],["You still got my flip-flop?","Good. Don't wash it. That's where the luck is."]],
      kiss:[["Mornin', Kaitlyn.","...I didn't say googan. You catch that?"],["Ate another lemon.","...No reason."]]},
    memory:["The Good Pair","An evening down at the bay with Cap'n"]
  }
};
const DATE_AGAIN=5, DATE_LATER=10, DATE_LOVELY=5, DATE_NICE=3, DATE_LAMP=[812,338,4];
/* how each one's evening goes. at: when it's for, from: when they leave whatever they were doing, here: when they're at the park, till: when they give up;
   spot: where they wait, hers: where she stands to begin, cam: the view then; stops: her first stops; on(n): what plays after one; near/back: her steps for a
   hug or a kiss; off: their way home (offDone), offCam: the view then; art: the painting; gift(n): the steps that leave her something */
const DATEC={"Cap'n":{at:18*60+30,from:18*60,here:18*60+20,till:21*60,spot:DATE_LAMP,hers:[848,342],cam:[830,316,1.25],art:'evening_capn',at2:[0.45,0.45],push:[0.43,0.53,0.5],also:['capn-eureka'],
  stops:{oak:{his:[[700,340],[624,318],[578,290]],hers:[[728,346],[656,324],[618,292]],cam:[600,250,1.15]},flowers:{his:[[846,384],[918,446],[914,502],[782,534]],hers:[[864,378],[936,442],[936,508],[820,536]],cam:[800,490,1.15]}},
  on:n=>dateToDock(n), near:[168,335], back:[176,336], off:[[164,322],[210,324],[620,332]], offCam:[196,296,1.2], keep:'flipflop',
  gift:n=>G.goods.flipflop>0?[]:[...dateSays(n,DATEW[n].gift),{run:()=>{ G.goods.flipflop=1; }},{popup:DATEW[n].got,item:{good:'flipflop'}}], bye:n=>dateSays(n,[DATEW[n].off[1]])}};
const dateObj=n=>n==='Bella'?BELLA:FOLK_BY_NAME[n].obj;
/* who she kissed last, if anyone (Bella's doesn't count) */
const sweet=()=>G.story.sweet||(datesS()["Cap'n"]&&datesS()["Cap'n"].end==='kiss'?"Cap'n":null);
/* on: whose evening it is now; pts: how well it's going; fish: the line's in the water {n: lost so far}; call: what he's saying as she fishes; pic: the painting's
   showing (k, how much) */
const DATE={on:null,pts:0,stop:null,fish:null,call:null,said:{},pic:0,picTo:0,seed:0};
const dateOn=()=>!!DATE.on, datesS=()=>G.story.dates||(G.story.dates={});
function dateOf(n){ const D=datesS()[n]; if(D&&D.st==='set'&&(D.day<G.day||D.day===G.day&&G.clock>=DATEC[n].till&&!DATE.on))D.st='missed'; return D; }
/* tonight's: hers to go to (or going on), and he's off to it once the shop's shut */
const dateToday=n=>{ const D=dateOf(n); return !!D&&D.day===G.day&&(D.st==='set'||D.st==='done'&&!DATEC[n].home); };      /* (home: goes straight back to what they do) */
const dateNames=()=>Object.keys(DATEC);
const dateSet=n=>{ const D=dateOf(n); return !!D&&D.st==='set'; };
const dateFree=()=>!openingOn()&&!endingOn()&&!withoutKait()&&!NIGHT1.on;
const dateCan=n=>{ if(!DATEC[n]||heartsOf(n)<5||!dateFree()||DATEC[n].can&&!DATEC[n].can()) return false; const D=dateOf(n); return !D||D.st==='missed'||D.st==='done'&&G.day-D.day>=(D.best!=='lovely'?DATE_AGAIN:sweet()!==n?DATE_LATER:1e9); };      /* (a lovely one again after a while too, but for her sweetheart's) */
const dateDry=d=>!['rain','storm','snow','fog'].includes(wxOf(d))&&!festOf(d);
const dateNext=(from,n)=>{ for(let d=from;d<from+12;d++) if(dateDry(d)&&!dateNames().some(o=>o!==n&&dateSet(o)&&dateOf(o).day===d)) return d; return 0; };      /* (one a day) */
const dateDay=(d,mid)=>d===G.day?(mid?"today":"Today"):d===G.day+1?DATEW.days[mid?1:0]:weekdayOf(d);
let dateFill=(t,d,mid)=>t.replace('{day}',()=>dateDay(d,mid!==undefined?mid:!/^\{day\}/.test(t)));
const dateSays=(n,L)=>L.map(e=>Array.isArray(e)?(([w,text,face])=>w==='K'?{say:'kaitlyn',text,face}:{say:'npc',who:dateObj(FOLK_BY_NAME[w]||w==='Bella'?w:n),text,...(face?{face}:{})})(e):e);      /* (['Lil', words] is hers; anything else is a step) */
const dateTold=(W,t,d)=>[[W.by||'C',dateFill(t,d)]];

/* ---------- asking him ---------- */
function dateInvite(who){ const n=who.name, W=DATEW[n], d=dateNext(G.day+1,n); if(!d){ playStory(dateSays(n,[[W.by||'C',W.wet]])); return; }
  playStory([...dateSays(n,datesS()[n]?W.again:W.invite),...dateSays(n,dateTold(W,W.when,d)),{run:()=>datePick(who,d)}]); }
function datePick(who,d){ const n=who.name, W=DATEW[n], nx=dateNext(d+1,n), A=[{name:W.yes,say:[{run:()=>{ const D=datesS()[n]||(datesS()[n]={n:0}); D.st='set'; D.day=d; playStory([...dateSays(n,W.agreed),{run:()=>{ sfxAt('heart_up'); G.scene='world'; autoSave(); }}]); }}]}];
  if(nx&&d-G.day<6) A.push({name:W.later,say:[{run:()=>playStory([...dateSays(n,dateTold(W,W.other,nx)),{run:()=>datePick(who,nx)}])}]});
  A.push({name:W.no,say:W.never}); askFolk(who,{title:W.ask[0],sub:dateFill(W.ask[1],d),answers:A,none:W.never}); }
folkOptions=(was=>function(who){ const L=was(who); if(dateCan(who.name)) L.push({id:'date',name:DATEW.opt,run:()=>dateInvite(who)}); return L; })(folkOptions);
/* finding him under the lamp: it's that he's there for */
talkPerson=(was=>function(who){ const n=who.name; if(!DATE.on&&DATEC[n]&&G.area==='bayside'&&dateSet(n)&&dateOf(n).day===G.day){ const W=DATEW[n]; sfxAt('menu_confirm'); dateFaces(n); talkingWith=n;
    askFolk(who,{title:W.ready[0],sub:W.ready[1],answers:[{name:W.go,say:[{run:()=>dateStart(n)}]},{name:W.wait,say:W.waiting}],none:W.waiting}); return; }
  return was.apply(this,arguments); })(talkPerson);

/* ---------- the day of it: the letter, her good morning, the calendar and the map ---------- */
const dateMail=n=>'date_'+n.replace(/\W/g,'').toLowerCase();
MAIL_CHECKS.push(()=>{ for(const n of dateNames()) if(DATEW[n].letter&&dateSet(n)&&dateOf(n).day===G.day) mailSend(dateMail(n)); });
const dateTodays=()=>dateNames().find(n=>dateSet(n)&&dateOf(n).day===G.day);
morningTalk=(was=>function(o){ const L=was(o), n=dateTodays(); if(n) L.push({say:'kaitlyn',face:'kaitlyn-bashful',text:DATEW[n].morning}); return L; })(morningTalk);
calComing=(was=>function(){ const L=was(); dateNames().filter(dateSet).sort((a,z)=>dateOf(z).day-dateOf(a).day).forEach(n=>L.unshift([DATEW[n].cal(dateDay(dateOf(n).day,true)),'#ffb8d0'])); return L; })(calComing);
WM_NOTES.push(a=>{ const n=a==='bayside'&&dateTodays(); return n&&DATEW[n].map; });
tickClock=(was=>function(dt){ const c=G.clock; was.apply(this,arguments); if(G.scene!=='world'||G.area==='bayside') return; const n=dateTodays(); if(n&&c<DATEC[n].at-25&&G.clock>=DATEC[n].at-25) say(DATEW[n].soon); })(tickClock);
/* what they say before it and after, the letter and the memory: for each of them, once their DATEW and DATEC are in */
function dateMore(n){ const L=(FOLK_TALK[n]||(FOLK_TALK[n]={lines:[]})).lines, W=DATEW[n], D=()=>dateOf(n), fresh=()=>{ const d=D(); return !!d&&d.st==='done'&&G.day>d.day; }, soon=()=>dateSet(n)&&G.area!=='bayside', since=()=>G.day-D().day, mine=()=>D().end==='kiss'&&(DATEC[n].joke||sweet()===n), last=()=>D().last||D().best;
  if(W.letter) MAIL[dateMail(n)]=W.letter;
  L.unshift(...(W.ex?[{get t(){ return W.ex[sweet()]||W.ex.any; },now:true,get once(){ return 'dx'+n+((D()||{}).ex||0); },if:()=>{ const d=D(); return !!d&&d.end==='kiss'&&!DATEC[n].joke&&!!sweet()&&sweet()!==n; }}]:[]),
    {get t(){ return W.today; },now:true,if:()=>soon()&&D().day===G.day},
    ...W.before.map((q,i)=>({get t(){ return q.map(x=>typeof x==='string'?dateFill(x,D().day):{...x,text:dateFill(x.text,D().day)}); },now:true,if:()=>soon()&&D().day>G.day&&(D().day-G.day)%W.before.length===i})),
    {t:W.missed,now:true,get once(){ return 'dm'+n+((D()||{}).day||0); },if:()=>!!D()&&D().st==='missed'},
    ...['poor','nice'].filter(k=>W.after[k]).map(k=>({t:W.after[k],now:true,if:()=>fresh()&&last()===k&&since()===1})),
    ...(W.after.kiss||[]).map((t,i)=>({t,now:i===0,w:3,if:()=>fresh()&&mine()&&(i>0||since()===1)})),
    ...W.after.lovely.map((t,i)=>({t,now:i===0,w:3,if:()=>fresh()&&D().best==='lovely'&&(i>0||since()===(mine()&&W.after.kiss?2:1))})));
  if(W.about) for(const o in W.about) FOLK_TALK[o].lines.unshift(...W.about[o].map(([when,t])=>({t,now:true,get once(){ return 'da'+n+o+when+((D()||{}).day||0); },if:()=>when==='today'?dateSet(n)&&D().day===G.day&&G.area!=='bayside':fresh()&&since()<=3&&(when==='after'||when==='lovely'&&last()==='lovely'||when==='kiss'&&mine()||when==='mine'&&mine()&&sweet()===o)})));      /* (what the others say about it) */
  if(DATEC[n].memory) MEMORIES.push({id:'park_'+n.replace(/\W/g,'').toLowerCase(),name:W.memory[0],about:W.memory[1],get bg(){ const d=datesS()[n]; return d&&d.end==='kiss'?DATEC[n].art:DATEC[n].bg||'mem_bay'; },seen:()=>{ const d=datesS()[n]; return !!d&&d.best==='lovely'; },steps:()=>DATEC[n].memory(n)}); }
/* (a question as it went, for the memory) */
const dateWent=(Q,p)=>{ const a=Q.a.find(a=>a[0]===p)||Q.a[0]; return [...Q.talk,['K',a[1]+(/[.?!"]$/.test(a[1])?"":"."),'kaitlyn-warm-smile'],...a[2]]; };

/* ---------- who's where: whoever it is at the park and nowhere else; the park to themselves ---------- */
const dateAt0=(n,o)=>{ const [x,y,d]=DATEC[n].spot; return Object.assign(o,{shop:undefined,reach:46,moving:false,fade:1,x,y,dir:talkingTo(n)?dirFromVec(G.player.x-x,G.player.y-y):d},n==='Bella'?{waiting:null,pose:null}:{sleepy:false,busk:false,run:false,umbrella:!!DATEC[n].umbrella,act:null,seated:false}); };
folkHere=(was=>function(key){ if(DATE.on) return key==='bayside'&&G.area==='bayside'?opFolk():was.apply(this,arguments).filter(p=>p.name!==DATE.on&&!(OP.actors[p.name]&&G.area==='bayside'));
  let L=was.apply(this,arguments); if(!dateFree()) return L;
  for(const n of dateNames()){ if(!dateToday(n)||G.clock<DATEC[n].from) continue; const D=dateOf(n);
    if(key==='bayside'&&D.st==='set'&&G.clock>=DATEC[n].here) return [dateAt0(n,dateObj(n))];
    L=L.filter(p=>p.name!==n&&!(key==='bayside'&&D.st==='set')); }
  return L; })(folkHere);


/* ---------- the evening ---------- */
/* every face it needs, asked for as it's about to begin */
const dateFaces=n=>[...new Set((JSON.stringify(DATEW[n]).match(/"(kaitlyn|capn|doc|bella|lil|ginger|gerald|phil|scooter|ruby|chason|colette|dracula|panama)-[a-z-]+"/g)||[]).map(s=>s.slice(1,-1)).concat('kaitlyn',DATEC[n].also||[],n.toLowerCase()))].forEach(portraitImg);
/* his lantern (tools/build_park_lantern.py), on the bench in the shelter: he leaves it lit for her, and it's there till she goes */
let IMG_LAMP=null; const DATE_LANTERN={x:126,y:327,h:17,foot:358}, lampImg=()=>{ if(!IMG_LAMP) IMG_LAMP=fetchImg('assets/sprites/park_lantern.webp'); return imgOk(IMG_LAMP)?IMG_LAMP:null; }, dateLit=()=>DATE.lamp===G.day&&G.area==='bayside';
DUNG.bayside.ents=(was=>cam=>{ const E=was(cam); if(dateLit()) E.push({y:DATE_LANTERN.foot,f:()=>{ const im=lampImg(), Q=DATE_LANTERN, w=Q.h*(im?im.naturalWidth/im.naturalHeight:1); if(im){ b.imageSmoothingEnabled=true; b.drawImage(im,Q.x-w/2-cam.x,Q.y-Q.h-cam.y,w,Q.h); } }}); return E; })(DUNG.bayside.ents);
lightsHere=(was=>function(area){ const L=was.apply(this,arguments); return area==='bayside'&&dateLit()?L.concat([[52,0.72,0.7],[92,0.42,0.18],[132,0.2,0.05]].map(([r,a,core])=>({x:DATE_LANTERN.x+(r>60?14:0),y:DATE_LANTERN.y-7,r,col:'#ffc070',a,core,fl:1}))):L; })(lightsHere);
const DATE_SP=0.86, dateGo=(n,his,hers,dir)=>[opGo(n,his,{dir,sp:DATE_SP*WALK_SPEED*placePace()/FOLK_WALK}),opGo('K',hers,{dir,sp:DATE_SP})];
const dateShade=([x,y])=>{ const [x0,y0,x1,y1]=PARK_ROOF.under; return x>x0&&x<x1&&y>y0&&y<y1; };
const dateAt=(n,a,k,dir)=>{ opPut(n,a[0],a[1],dir,{fade:1,act:null,seated:false,umbrella:!!DATEC[n].umbrella&&!dateShade(a)}); const P=G.player; P.x=k[0]; P.y=k[1]; P.dir=dir; P.moving=false; OP.mv=[]; };
const dateY=y=>y+(WIDE?0:44);                     /* (a tall screen: lifted clear of the talk box) */
const dateCam=(x,y,z)=>{ const P=G.player; if(!OP.cam) OP.cam={x:P.x,y:P.y}; OP.cam.tx=x; OP.cam.ty=dateY(y); OP.cam.back=false; OP.zTo=z; };
const dateFace=(n,his,hers)=>({run:()=>{ if(OP.actors[n]) OP.actors[n].dir=his; G.player.dir=hers; }});
const dateQ=(n,Q,next)=>[...dateSays(n,Q.talk),{run:()=>dateAsk(n,Q,next)}];
function dateAsk(n,Q,next){ const A=Q.a.slice(), s=(DATE.seed*7+Q.q[0].length)%6, o=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]][s];
  askFolk(dateObj(n),{title:Q.q[0],sub:Q.q[1],answers:o.map(i=>({name:A[i][1],say:[{run:()=>{ DATE.pts+=A[i][0]; DATE.ans.push(A[i][0]); (DATE.qs||(DATE.qs=[])).push(Q.q[0]); playStory([...dhMark(dateSays(n,A[i][2]),A[i][0]),...next()]); }}]})),none:[{run:()=>dateAsk(n,Q,next)}]}); }        /* (going back asks it again: he's waiting) */
function dateStart(n,pts){ const W=DATEW[n], D=dateOf(n)||(datesS()[n]={st:'set',day:G.day,n:0}), two=(D.n||0)>0, P=G.player, C=DATEC[n]; sceneImg(C.art); openImg(); if(FOLK_BY_NAME[n]) folkSheet(FOLK_BY_NAME[n].art);
  Object.assign(DATE,{on:n,pts:pts||0,ans:[],qs:[],stop:null,fish:null,call:null,pic:0,picTo:0,two,seed:G.day+(D.n||0)}); P.moving=false; P.running=false; G.msgT=0; OP.actors={}; OP.mv=[]; OP.cam=null; opPut(n,...C.spot,{fade:1,act:null,seated:false,umbrella:!!C.umbrella}); if(C.begin) C.begin(n);
  const w=typeof dcWorn==='function'&&dcWorn(), look=typeof nbWorn==='function'&&nbWorn()?'nightbloom':w&&W.wear[w]?w:'everyday';
  playStory([opGo('K',[C.hers],{dir:6,sp:DATE_SP}),{run:()=>{ dateCam(...C.cam); OP.actors[n].dir=2; }},opDone('K'),...dateSays(n,[...(two?W.meet2:W.meet),...(Array.isArray(W.wear[look])?W.wear[look]:[['C',W.wear[look]]]),...(two?W.shoes2:W.shoes)]),{run:()=>{ if(C.whereNext&&two&&D.stop) C.whereNext(n,D); else dateWhere(n); }}]); }
function dateWhere(n){ const W=DATEW[n], go=k=>[{run:()=>dateStop(n,k)}]; askFolk(dateObj(n),{title:W.where[0],sub:W.where[1],answers:Object.keys(W.stops).map(k=>({name:W.stops[k],say:go(k)})),none:[{run:()=>dateWhere(n)}]}); }
function dateStop(n,k){ const W=DATEW[n], S=DATEC[n].stops[k]; DATE.stop=k; if(DATEC[n].go) DATEC[n].go(n,k,S);
  const go=S.cut?[...dateGo(n,S.his.slice(0,1),S.hers.slice(0,1),6),{wait:500},{fade:'out',ms:600},{run:()=>{ OP.mv.length=0; passTime(10); dateAt(n,S.his[1],S.hers[1],S.dir); OP.cam={x:S.cam[0],y:dateY(S.cam[1]),tx:S.cam[0],ty:dateY(S.cam[1])}; OP.z=OP.zTo=S.cam[2]; }},{wait:300},{fade:'in',ms:600},{wait:200}]:[...dateGo(n,S.his,S.hers,0),{run:()=>dateCam(...S.cam)},opDone(),{wait:350}];
  playStory([...go,...(S.first?S.first(n):[]),...dateQ(n,W[k],()=>[...dateSays(n,W.on),...DATEC[n].on(n)])]); }
const dateToDock=n=>{ const W=DATEW[n]; return [{fade:'out',ms:700},{run:()=>{ passTime(30); dateAt(n,[540,330],[574,332],6); OP.cam={x:440,y:dateY(300),tx:372,ty:dateY(296)}; OP.z=OP.zTo=1.2; }},{wait:300},
    ...dateGo(n,[[366,332]],[[402,332]],0),{fade:'in',ms:800},opDone(),{wait:250},...dateSays(n,DATE.two?W.dock2:W.dock),{run:()=>dateFish(n)}]; };
/* her line in the water, his rod in her hands */
function dateFish(n){ DATE.fish={n:0,got:null}; DATE.call=null; DATE.said={}; G.scene='world'; const start=()=>{ placeFishing(); fishNew(rnd(1500,3200)); padVec={x:0,y:0}; padId=null; };
  fadeThrough(()=>{ start(); sfxAt('fish_start'); G.scene='fishing'; },()=>fishArtReady()&&imgReady(fishImg()===null?FISH_IMG[pondName()]:fishImg())&&fishFallsReady()); }
endFishing=(was=>function(msg){ if(!DATE.fish){ was(msg); return; } if(FT) return; const F=DATE.fish, got=FS.phase==='caught'; reelSound(true);
  if(!got&&msg!=="You reel in your line."&&F.n++<1){ fishNew(rnd(1200,2600)); FS.inT=0; padVec={x:0,y:0}; padId=null; return; }                                                    /* (one more go) */
  F.got=got?FS.fish:null; const n=DATE.on; fadeThrough(()=>{ FS=null; DATE.fish=null; DATE.call=null; G.scene='world'; setMusic(areaMusic()); dateDock(n,F.got); }); })(endFishing);
rodNow=(was=>()=>{ const R=was(); return DATE.fish&&(G.rod||1)<2?RODS[2]:R; })(rodNow);
/* what he has to say about it */
function dateCall(dt){ const W=DATEW[DATE.on].fish, C=DATE.call, was=DATE.said.ph, ph=FS.phase; if(C) C.t+=dt;
  const put=(k,all)=>{ const L=W[k], i=(DATE.said[k]||0); DATE.said[k]=i+1; if(!all&&i>=L.length) return; DATE.call={text:L[i%L.length],k,t:0,face:k==='caught'||k==='junk'?'capn-grin':k==='bite'?'capn-eureka':k==='tight'||k==='slack'||k==='lost'?'capn-concentrating':'capn-chuckle'}; };
  if(ph!==was){ DATE.said.ph=ph; if(ph==='ready') put('ready',1); else if(ph==='wait') put('wait',1); else if(ph==='bite') put('bite',1); else if(ph==='reel') put('reel',1); else if(ph==='caught') put(GOODS[FS.fish].junk?'junk':'caught',1); else if(ph==='lost') put('lost',1); }
  else if(ph==='reel'&&(!C||C.t>1500)){ if(FS.over&&FS.snapT>350&&!(C&&C.k==='tight')) put('tight',1); else if(FS.under&&FS.dist>0.75&&!(C&&C.k==='slack')) put('slack',1); else if(FS.tired&&!DATE.said.tired) put('tired'); }
  if(DATE.call&&DATE.call.t>3400) DATE.call=null; }
drawFishing=(was=>function(dt){ was(dt); if(!DATE.fish||!FS||!DATE.on) return; dateCall(dt); const C=DATE.call; if(!C) return; FZT=[]; viewOn(); const T0=BAND_TOP(), up=FS.phase==='caught'||FS.phase==='lost', r=WIDE?{x:FX0()+12,y:T0+90,w:clamp(SCR_W*0.5-20,270,330),h:58}:{x:LW/2-146,y:T0+(up?288:118),w:292,h:48};
  b.globalAlpha=clamp(Math.min(C.t/160,(3400-C.t)/220),0,1); rpgWin(r); fzFace(C.face,r.x+5,r.y+5,r.h-10); b.globalAlpha=1; say_(()=>{ const w=r.w-r.h-14, fs=WIDE?20:17, Q=wrapLines(C.text,fs,w).slice(0,2); Q.forEach((l,i)=>TS(l,r.x+r.h+5,r.y+r.h/2+6+(i-(Q.length-1)/2)*19,fs,WIN_TXT.body)); }); blit(); FZT.forEach(f=>f()); FZT=[]; })(drawFishing);
function dateDock(n,got){ const W=DATEW[n], D=dateOf(n), i=DATE.two?1:0; dateAt(n,[366,332],[402,332],0); OP.cam={x:380,y:dateY(296),tx:380,ty:dateY(296)}; OP.z=OP.zTo=1.2;
  playStory([dateFace(n,2,6),{wait:350},...dateSays(n,got?GOODS[got].junk?W.junk:W.caught:W.lost),dateFace(n,0,0),{wait:300},...dateQ(n,W.q2[i],()=>[{fade:'out',ms:800},{run:()=>dateNight(n)}])]); }
function dateNight(n){ const W=DATEW[n], i=DATE.two?1:0; G.clock=Math.max(G.clock,20*60+25); DATE.lamp=G.day; lampImg(); dateAt(n,[148,332],[175,336],0); OP.cam={x:196,y:dateY(300),tx:178,ty:dateY(296)}; OP.z=OP.zTo=1.35;
  playStory([{fade:'out',ms:1},{wait:500},{fade:'in',ms:1000},{wait:500},...dateSays(n,DATE.two?W.night2:W.night),dateFace(n,2,0),...dateQ(n,W.q3[i],()=>{ const how=DATE.pts>=DATE_LOVELY?'lovely':DATE.pts>=DATE_NICE?'nice':'poor'; return [dateFace(n,0,0),{wait:500},...dateSays(n,W[how]),dateFace(n,2,6),{run:()=>dateBye(n,how)}]; })]); }
function dateBye(n,how){ const W=DATEW[n], C=DATEC[n], K=C.byes?C.byes(how):how==='lovely'?['night','hug',...(W.kiss?['kiss']:[])]:how==='nice'?['night','hug']:['night','shake'];
  askFolk(dateObj(n),{title:W.bye[0],sub:W.bye[1],answers:K.map(k=>({name:W.ends[k],say:[{run:()=>k==='kiss'&&!DATEC[n].joke&&sweet()&&sweet()!==n?dateSure(n,how):dateEnd(n,how,k)}]})),none:[{run:()=>dateBye(n,how)}]}); }
/* (somebody else's sweetheart: never by accident) */
function dateSure(n,how){ const q=DATEW.other(sweet()); askFolk(dateObj(n),{title:q[0],sub:q[1],answers:[{name:DATEW.sure,say:[{run:()=>dateEnd(n,how,'kiss')}]},{name:DATEW.hugs,say:[{run:()=>dateEnd(n,how,'hug')}]},{name:DATEW.think,say:[{run:()=>dateBye(n,how)}]}],none:[{run:()=>dateBye(n,how)}]}); }
function dateEnd(n,how,k){ const W=DATEW[n], D=dateOf(n), C=DATEC[n], near=[opGo('K',[C.near],{dir:6,sp:0.3}),opDone('K'),{wait:250}], back=[opGo('K',[C.back],{dir:6,sp:0.3}),opDone('K'),dateFace(n,2,6)];
  const L=k==='kiss'?[...dateSays(n,W.kiss),...near,{run:()=>{ DATE.picTo=1; }},{until:()=>DATE.pic>=1||story.t>4000},{run:()=>{ if(C.kissed) C.kissed(); }},{wait:3600},{run:()=>{ DATE.picTo=0; pelicanDo('wings'); }},{until:()=>DATE.pic<=0||story.t>4000},{wait:300},...dateSays(n,W.kissed),...back]
    :k==='hug'?[...near,{wait:200},...dateSays(n,W.hug),...back]:dateSays(n,k==='shake'?W.shake:W.goodnight), had=(G.goods[C.keep]||0)>0, gift=how==='lovely'?C.gift(n):[];
  playStory([...L,...gift,...(k==='night'?[]:dateSays(n,W.goodnight)),opGo(n,C.off,{sp:1.15}),{run:()=>{ dateCam(...C.offCam); G.player.dir=2; }},{wait:1500},...(gift.length&&!had&&C.bye?C.bye(n):[]),{wait:900},
    {run:()=>{ const rank={poor:0,nice:1,lovely:2}; D.st='done'; D.n=(D.n||0)+1; D.day=G.day; D.last=how; if(!(rank[D.best]>=rank[how])) D.best=how; if(k==='kiss'||D.end!=='kiss') D.end=k; if(k==='kiss'&&!C.joke){ if(sweet()&&sweet()!==n) { const x=datesS()[sweet()]; if(x) x.ex=(x.ex||0)+1; } G.story.sweet=n; } D.stop=DATE.stop||'oak'; D.ans=DATE.ans.slice(); D.two=DATE.two?1:0; }},
    ...(how==='lovely'?dateSays(n,typeof W.alone==='function'?W.alone(k):W.alone):[]),...dateRate(n,how),{run:()=>{ dateOver(); autoSave(); }}]); }
function dateOver(){ Object.assign(DATE,{on:null,fish:null,call:null,picTo:0,pic:0}); OP.actors={}; OP.mv=[]; if(OP.cam) OP.cam.back=true; OP.zTo=1; talkingWith=null; }
/* (whatever else ended it; the painting coming and going) */
opTick=(was=>function(dt){ if(DATE.lamp&&(DATE.lamp!==G.day||G.area!=='bayside')) DATE.lamp=0; if(DATE.on&&G.scene==='world'&&!story&&!ask&&!FT&&!DATE.fish) dateOver(); was(dt); DATE.picT=DATE.pic>0?(DATE.picT||0)+dt:0; if(DATE.pic!==DATE.picTo) DATE.pic=DATE.pic<DATE.picTo?Math.min(DATE.picTo,DATE.pic+dt/1400):Math.max(DATE.picTo,DATE.pic-dt/1100); })(opTick);
/* the painting, over the whole view, under the words; it draws slowly nearer */
drawShock=(was=>function(){ was(); if(!DATE.on||DATE.pic<=0) return; const im=sceneImg(DATEC[DATE.on].art); if(!im) return; const k=DATE.pic, e=k*k*(3-2*k), W=SCR_W, H=VIEW_H, pu=DATEC[DATE.on].push||[0.47,0.47,0], pq=clamp(((DATE.picT||0)-900)/4600,0,1), pe=pq*pq*(3-2*pq);      /* (push: [x, y, how much closer]: it drifts in on them) */ DATE.near=k<0.02?0:(DATE.near||0)+0.00006*16, z=Math.max(W/im.naturalWidth,H/im.naturalHeight)*(1.02+Math.min(0.05,DATE.near))*(1+pu[2]*pe), w=im.naturalWidth*z, h=im.naturalHeight*z;
  m.save(); m.setTransform(SC,0,0,SC,0,0); m.globalAlpha=e; m.imageSmoothingEnabled=true; m.imageSmoothingQuality='high'; m.beginPath(); m.rect(0,0,W,H); m.clip(); const at=DATEC[DATE.on].at2||[0.47,0.47]; const px=clamp(W/2-w*(at[0]+(pu[2]?pu[0]-at[0]:0)*pe),W-w,0), py=clamp(H/2-h*(at[1]+(pu[2]?pu[1]-at[1]:0)*pe),H-h,0); m.drawImage(im,px,py,w,h); if(DATEC[DATE.on].over) DATEC[DATE.on].over(m,px,py,w,h); m.restore(); })(drawShock);

/* ---------- what's left of it: the flip-flop on the shelf, and a memory ---------- */
GOODS.flipflop={name:"One Good Flip-Flop",value:0,kind:'quest',col:'#8a5234',noGift:true,flavor:"The right one. Cap'n has the other."};
KEEPSAKES.push('flipflop');
Object.assign(ASSET_SCENES,{mem_bay:'assets/scenes/fishing_bay.jpg'});
DATEC["Cap'n"].memory=n=>{ const W=DATEW[n], D=datesS()[n], i=D.two?1:0, S=W[D.stop]||W.oak, A=D.ans||[2,2,2];
  return dateSays(n,[...(i?W.meet2:W.meet),...(i?W.shoes2:W.shoes).slice(0,-1),...dateWent(S,A[0]),...W.dock.slice(0,3),...dateWent(W.q2[i],A[1]),...(i?W.night2:W.night),...dateWent(W.q3[i],A[2]),...W.lovely,...(D.end==='kiss'?[...W.kiss,...W.kissed]:D.end==='hug'?W.hug:[]),...W.gift]); };
dateMore("Cap'n");

/* ---------- trying it ---------- */
function dateTest(what='lamp',pts,how){ if(!ALL_TEST&&!PARTY_TEST) return "Open the game with ?alltest first."; const n=typeof pts==='string'&&DATEC[pts]?pts:"Cap'n"; story=null; ask=null; B=null; FS=null; dateOver(); G.scene='world'; G.indoors=false; G.suit=false; G.pests=[]; addHeartsTo5(n);
  (G.story.met||(G.story.met={}))[n]=1; delete G.goods.flipflop; DATE.lamp=0; const d=dateNext(G.day)||G.day; G.day=d; const D=datesS()[n];
  if(what==='ask'){ delete datesS()[n]; G.clock=15*60; G.area='fishshop'; goTo('fishshop'); return "Talk to Cap'n: Bayside Park?"; }
  const again=pts==='again'||how==='again'; datesS()[n]={st:'set',day:G.day,n:again?1:0,best:again?'nice':undefined,stop:again?'swing':undefined}; G.clock=DATEC[n].at+2; G.area='bayside'; placeImg('bayside'); place(880,346,6); const go=f=>fadeThrough(()=>{ G.scene='world'; f(); },areaReady);
  if(what==='dock') go(()=>{ dateStart(n,typeof pts==='number'?pts:2); story=null; DATE.stop='oak'; G.clock=19*60+5; dateAt(n,[366,332],[402,332],0); OP.cam={x:380,y:dateY(296),tx:380,ty:dateY(296)}; OP.z=OP.zTo=1.2; playStory([...dateSays(n,DATEW[n].dock),{run:()=>dateFish(n)}]); });
  else if(what==='night') go(()=>{ dateStart(n,typeof pts==='number'?pts:4); story=null; DATE.stop='oak'; dateNight(n); }); else go(()=>{});
  return "Cap'n's under the lamp."; }
function addHeartsTo5(n){ (G.hearts||(G.hearts={}))[n]=Math.max(G.hearts[n]||0,HEART_AT[HEART_MAX]); (G.story.hl||(G.story.hl={}))[n]=HEART_MAX; }
{ const q=/[?&]date(?:=(\w+))?(?:&|$)/.exec(location.search); if(q){ const iv=setInterval(()=>{ try{ if(typeof G!=='undefined'&&G&&G.scene==='world'&&!B&&!story&&assetsReady>=5&&areaReady()&&!openingOn()){ clearInterval(iv); const s=dateTest(q[1]||'lamp'); if(typeof s==='string') setTimeout(()=>{ say(s); G.msgT=9000; },1200); } }catch(e){} },500); } }
