/* ================================================================
   DOC'S EVENING AT BAYSIDE PARK (the user's yes, Dec 26, 2026; the plan: drafts/doc-evening-draft.md). It runs on 108-park-dates.js.
   At five hearts HE asks her (his own line, in 38-folk-lines.js, kept word for word; docAsks answers it: G.story.docAsk 1 asked, 2 yes);
   after that "Bayside Park?" is in his talk window. Half past eight, the next night without rain or fog, his Tipsy Toad nights too.
   He's just outside the lamp's light. Then:
     the swing or the flowers (hers to pick; a second evening is the other one) -> the bones of the sky -> the dock's rail -> goodnight.
   THE BONES OF THE SKY (SKY; starsOpen): over the painting (assets/scenes/stars_doc.jpg), stars drawn in code, more of them coming out as her
   eyes get used to it. He names two (SKY_FIND), she finds them; then she joins three to seven stars of her own (skyPick) and names it. It can't be
   failed. Hers is kept (G.story.dates.Doc.sky {p: points, n: name}): on clear nights it's in the water by the dock (bayStars), and after a lovely
   evening on a film of its own (skyFilm), the keepsake on the shelf at home.
   Every word is in DATEW.Doc. To try it: ?alltest&doc (he's at the park), ?alltest&doc=ask|stars|rail, or docTest('ask'|'park'|'stars'|'rail').
   ================================================================ */
DATEW.Doc={
  morning:"And Doc's going to show me the stars tonight. Half past eight!", soon:"It's nearly half past eight. Doc will be at the park.",
  cal:d=>"Bayside Park with Doc "+(d==="today"?"tonight":d==="tomorrow"?"tomorrow night":"on "+d+" night")+", half past eight.", map:"Doc, half past eight",
  /* her answers, when he asks */
  asked:{q:["\"...I can pay you?\"","He's holding his breath."],a:[
    [1,"You don't have to pay me",[['C',"Oh, good.",'doc-grin'],['C',"I'd already been to the bank.",'doc-bashful']]],
    [1,"I'd love to",[['C',"You would?",'doc-eureka'],['C',"...I'd only prepared for the other answer. I have a pamphlet explaining some of my best qualities.",'doc-anxious'],['K',"Can I still have the pamphlet?",'kaitlyn-grin'],['C',"...It's mostly diagrams.",'doc-bashful']]],
    [0,"Not right now",[['C',"Of course. Yes. Good.",'doc-anxious'],['C',"...I'll leave it as pending."]]]]},
  invite:[['K',"Doc? About that finding you left as pending.",'kaitlyn-bashful'],['C',"...Yes?",'doc-anxious'],['K',"Yes.",'kaitlyn-warm-smile'],['C',"Yes as in \"yes, what,\" or yes as in-",'doc-anxious'],['K',"Yes, Doc.",'kaitlyn-grin'],['C',"Oh.",'doc-eureka']],
  again:[['K',"Would you want to go and look at the sky again?",'kaitlyn-bashful'],['C',"I've been keeping it open. The, um. The evening.",'doc-bashful'],['C',"All of them."]],
  when:"{day}? Half past eight. Bayside Park. It's very badly lit. It's perfect.", other:"Or {day}. {Day2} is also dark.",
  ask:["Half past eight","{day}, at the park"], yes:"I'll be there", later:"Another night?", no:"Never mind",
  agreed:[['C',"Good. Yes. I'll just go and, um. Sit down.",'doc-bashful'],['K',"You are sitting down.",'kaitlyn-side-eye'],['C',"Then I've already started.",'doc-grin']],
  never:"Of course. Yes. Good. ...I'll leave it as pending.", wet:"There isn't a clear night all week. I checked. I have a chart.",
  before:[["It's {day}. I've put it on the chart of my week.","It has its own color."],["I walked out to the park last night, to see where the dark is.","It's mostly everywhere. That's good."]],
  today:["It's tonight. I've had two naps.","Strategically."],
  letter:{from:"Doc",title:"Doc: tonight",text:["EXAM: Evening, outdoors.","COMPARISON: None.","INDICATION: I asked, and you said yes. I've reviewed it several times.","TECHNIQUE: Half past eight, Bayside Park, just outside the light of the lamp. Past the church, and keep west. Please don't bring a lantern.","FINDINGS: No rain. I've ironed something.","IMPRESSION: Looking forward to it.","Mick Sleepy, MD","P.S. Dictated but not read. No. I read it. I read it a lot."]},
  ready:["An evening with Doc","It'll be late before you're done."], go:"Let's go", wait:"One minute", waiting:"Take your time. I've, um. I've got all night. I usually do.",
  meet:[['C',"Over here. In the, um. In the dark.",'doc-bashful'],['C',"...That sounded different in my head.",'doc-anxious'],['K',"Have you been waiting long?",'kaitlyn-warm-smile'],['C',"No."],['C',"Since seven.",'doc-bashful']],
  meet2:[['C',"Same dark. I kept it for us.",'doc-grin'],['K',"How long have you been here?",'kaitlyn-side-eye'],['C',"Since six. I wanted to beat my time.",'doc-bashful']],
  wear:{everyday:[['C',"You wore the flannel. That's my favorite of your...",'doc-bashful'],['C',"Of all flannels.",'doc-anxious']],nightbloom:[['C',"...",'doc-eureka'],['K',"Doc? Breathe.",'kaitlyn-concerned'],['C',"Yes. Thank you. I knew I'd forgotten something.",'doc-anxious']],
    sunday:[['C',"You look like the first day of spring.",'doc-bashful'],['C',"In a, um. A non-allergic way.",'doc-anxious']],coat:[['C',"A coat. And it's very chic. Yes, not too bad, not too bad.",'doc-contemplating']]},
  shoes:[], shoes2:[],
  where:["Where to first?","He's brought two satsumas' worth of courage."], stops:{swing:"The swing",flowers:"The flowers"},
  other1:{swing:[['C',"We never did the swing. I've thought about it since.",'doc-contemplating']],flowers:[['C',"We never did the flowers. It's all right. I've taken something for them.",'doc-contemplating']]},
  swing:{talk:[['C',"It's a pendulum, really.",'doc-contemplating'],['C',"It takes the same time to come back, however high you go. Within reason. It only cares how long the rope is."],['K',"So there's no hurry.",'kaitlyn-warm-smile'],['C',"No. ...I like that about it.",'doc-grin'],['C',"I practiced asking you, you know. A great deal. Guess where.",'doc-bashful']],
    q:["Where did he practice?","\"Guess.\""],a:[
      [2,"In the mirror",[['C',"...How did you know that?",'doc-eureka'],['K',"You told me.",'kaitlyn-grin'],['C',"I TOLD you?",'doc-anxious'],['C',"...How was I?",'doc-bashful'],['K',"Better in person.",'kaitlyn-warm-smile']]],
      [1,"With Cap'n?",[['C',"Once. He said to lead with a fish.",'doc-contemplating'],['C',"...I had one ready.",'doc-bashful']]],
      [0,"In your sleep?",[['C',"I haven't ruled that out.",'doc-contemplating']]]]},
  flowers:{talk:[['C',"Azaleas. They're beau-",'doc-grin'],['C',"*sneeze*",'doc-anxious'],['C',"They're very-",'doc-grin'],['C',"*sneeze*",'doc-anxious'],['K',"We can go somewhere else!",'kaitlyn-concerned'],['C',"No, no. I'm enjoying them. I'm allergic to most nice things. Flowers. Dogs.",'doc-bashful'],['C',"...What do you suppose it really is?",'doc-contemplating']],
    q:["What makes him sneeze?","He'd like a second opinion."],a:[
      [2,"Nerves",[['C',"...That's what the literature says.",'doc-eureka'],['C',"I've never sneezed at YOU. I noticed that.",'doc-bashful'],['C',"I wrote it down."]]],
      [1,"Pollen",[['C',"That's, um. That's also the leading theory.",'doc-contemplating']]],
      [0,"Is it me?",[['C',"What? No! No.",'doc-anxious'],['C',"*sneeze*",'doc-anxious'],['C',"...That was a coincidence.",'doc-bashful']]]]},
  on:[['C',"Come on. It's darker further down. That's, um. That's a good thing.",'doc-bashful']],
  /* the stars */
  lawn:[['C',"It's darkest here. Your eyes need twenty minutes.",'doc-contemplating'],['K',"What do we do for twenty minutes?",'kaitlyn-questioning'],['C',"...I brought satsumas.",'doc-bashful']],
  lawn2:[['C',"Same spot. The grass is still flat from last time.",'doc-grin'],['K',"Did you bring satsumas?",'kaitlyn-grin'],['C',"I brought MORE satsumas.",'doc-grin']],
  dark:[['K',"(He brought five. He's had four.)",'kaitlyn-side-eye']], dark2:[['K',"(He brought nine. He's had seven.)",'kaitlyn-side-eye']],
  sky:[['C',"There. It's only a film, really. A very big one, with the light behind it.",'doc-grin'],['C',"And everyone's read it wrong. They see a bear.",'doc-contemplating'],['C',"I see a left hand.",'doc-bashful']],
  sky2:[['C',"It's moved a little since last time. They do that. I still see the hand.",'doc-grin'],['C',"Read me another one?",'doc-bashful']],
  find:{femur:"One long bone, with a knob at each end. It's lying down.",hand:"Now a hand. With one digit amputated. Count the fingers."},
  found:{femur:[['C',"The femur. That's it.",'doc-eureka'],['C',"Longest bone you've got. And that one is even longer than yours. Not to say that... I mean, I think your leg length is perfectly sufficient.",'doc-grin']],
    hand:[['C',"Twenty-seven bones.",'doc-grin'],['C',"That one's missing a finger. And a metacarpal. I'd want to ask it how.",'doc-contemplating'],['K',"Fishing with Cap'n?",'kaitlyn-side-eye'],['C',"...That's the leading theory.",'doc-bashful']]},
  wrong:{boat:"That's, um. That's a boat.",kite:"That's a kite. You can tell by the string.",femur:"That's still the femur. It's very settled.",hand:"Oh, you've seen the other one. Don't spoil it."},
  make:"Now you. Join some up, and I'll check it.", more:"Go on. It's trying to be something.", full:"That's seven. That's, um. That's a lot of bone.", done:"That's it", over:"Start over",
  name:["What is it?","\"I'll put down whatever you say.\""], names:{flute:"The Flute",pelican:"The Pelican",turnip:"The Turnip",hair:"Doc's Hair"},
  named:{flute:[['C',"...It's in tune.",'doc-eureka'],['C',"I don't know how I know that.",'doc-contemplating']],
    pelican:[['C',"Hollow bones. Pelicans. I ran to tell someone, the first time I saw that on a film.",'doc-grin'],['C',"There wasn't anyone to tell.",'doc-sad'],['K',"You can tell me.",'kaitlyn-warm-smile'],['C',"...They're HOLLOW, Kaitlyn.",'doc-eureka']],
    turnip:[['C',"You've put a turnip in the sky.",'doc-contemplating'],['C',"...Good. It needed one.",'doc-grin']],
    hair:[['C',"That isn't... Oh. Oh, that's quite good.",'doc-eureka'],['C',"The part's on the wrong side. But that's how I see it, too.",'doc-bashful']]},
  q2:[{talk:[['C',"People think I sit in the dark and look at images because I don't like anyone.",'doc-contemplating'],['C',"Why do you think I do it?"]],q:["Why the dark?","He's asking the sky, mostly."],a:[
      [2,"Pictures hold still",[['C',"...Yes.",'doc-eureka'],['C',"People can be so busy, and I can get overwhelmed.",'doc-contemplating'],['C',"You hold still, sometimes. When you're listening. It's very kind.",'doc-bashful']]],
      [1,"It's good for contrast",[['C',"It IS. Thank you.",'doc-grin'],['C',"Everyone thinks I made that up."]]],
      [0,"You're a vampire?",[['C',"I have a reflection.",'doc-contemplating'],['C',"I practice in it.",'doc-bashful']]]]},
    {talk:[['C',"I've redone the chart of my week.",'doc-contemplating'],['C',"There's still a yellow part. Do you remember what it is?",'doc-bashful']],q:["The yellow part","He looks hopeful."],a:[
      [2,"When I visit",[['C',"...It's all of tonight.",'doc-bashful'],['C',"I had to buy another highlighter.",'doc-grin']]],
      [1,"Satsumas?",[['C',"Those are orange.",'doc-contemplating'],['C',"They have their own chart."]]],
      [0,"Sleep",[['C',"There isn't a color for sleep.",'doc-contemplating'],['C',"I'll, um. I'll leave a space."]]]]}],
  up:[['C',"There's one more thing. It's better from the water.",'doc-contemplating']],
  /* the rail */
  rail:[['C',"I'm usually at the light box by now. Reviewing your grandmother's films.",'doc-contemplating'],['C',"I told you, the day of the funeral. I look every night.",'doc-sad'],['C',"Tonight I put them in the drawer.",'doc-sad'],['C',"I told them I was going out.",'doc-bashful']],
  railAfter:[['C',"I put her films away, you know. After. In a proper folder, with her name on it.",'doc-contemplating'],['C',"I'd wanted there to be something I missed.",'doc-sad'],['C',"There wasn't. It was only a very old story."]],
  rail2:[['C',"Same rail. Same water.",'doc-contemplating'],['C',"I've slept, since. Some. It isn't how I remembered it.",'doc-bashful']],
  q3:{first:{talk:[['C',"...Kaitlyn.",'doc-sad'],['C',"Did I miss something?",'doc-sad']],q:["\"Did I miss something?\"","He really wants to know."],a:[
      [2,"You tried everything. Twice.",[['C',"...I said that. I said that to you.",'doc-sad'],['K',"The first day. I believed you then, too.",'kaitlyn-warm-smile'],['C',"*He takes off his glasses, and cleans them for a long time.*",'doc-sad']]],
      [1,"She liked you",[['C',"She brought me soup.",'doc-bashful'],['C',"I was her doctor, and she brought ME soup.",'doc-sad']]],
      [0,"I don't know",[['C',"...No.",'doc-contemplating'],['C',"That's an honest answer. I don't get many of those. People usually say \"it's fine, Doc.\""]]]]},
    after:{talk:[['C',"So I don't have to look for anything now. I still wake up at two, though.",'doc-contemplating'],['C',"What do people DO, at night?",'doc-anxious']],q:["\"What do people do?\"","He really wants to know."],a:[
      [2,"This",[['C',"...This is very good.",'doc-bashful'],['C',"Nobody told me.",'doc-grin']]],
      [1,"Sleep?",[['C',"I've heard good things.",'doc-contemplating']]],
      [0,"Cap'n fishes",[['C',"Cap'n also eats what's on the dock.",'doc-anxious']]]]},
    second:{talk:[['C',"Your grandmother helped me name the clinic.",'doc-contemplating'],['C',"Do you remember what she said?"]],q:["Sunshine Radiology","He's told you this once."],a:[
      [2,"It should want you well",[['K',"\"It should sound like it wants you to get better.\"",'kaitlyn-warm-smile'],['C',"...Yes.",'doc-sad'],['C',"It makes me want to get better too. I read the sign on my way in. Even at two in the morning. Mostly then."]]],
      [1,"Put her name on it",[['C',"She said that was a coincidence.",'doc-contemplating'],['C',"Then she had me paint it bigger.",'doc-grin']]],
      [0,"It needed windows",[['C',"She did say that.",'doc-contemplating'],['C',"...Separately.",'doc-bashful']]]]}},
  lovely:[['C',"I wrote tonight's report yesterday. \"No significant findings.\" So I wouldn't be disappointed.",'doc-bashful'],['C',"...I'll have to amend it.",'doc-grin']],
  nice:[['C',"That was within normal limits.",'doc-grin'],['C',"I know how that sounds. It's the best thing I ever get to say to anybody.",'doc-bashful']],
  poor:[['C',"Well.",'doc-anxious'],['C',"Suspect non-survivable injury. ...Clinical correlation recommended.",'doc-contemplating']],
  bye:["It's getting very late","He's wide awake."], ends:{night:"Goodnight, Doc",hug:"Hug him",kiss:"Ask to kiss him",shake:"Shake his hand"},
  shake:[['C',"Good grip. Good, um. Good capillary refill.",'doc-contemplating']],
  goodnight:[['K',"Goodnight, Doc.",'kaitlyn-warm-smile'],['C',"Goodnight, Kaitlyn. Walk in the lit part.",'doc-bashful'],['C',"I'll be over in the other part."]],
  hug:[['C',"Oh.",'doc-eureka'],['C',"...Where do the arms go?",'doc-anxious'],['K',"You're doing fine.",'kaitlyn-warm-smile'],['C',"I can feel four of your ribs.",'doc-bashful'],['C',"They're, um. They're good ones.",'doc-grin']],
  kiss:[['K',"Mick? Can I kiss you?",'kaitlyn-bashful'],['C',"Yes. Um. Yes.",'doc-eureka'],['C',"Should I take my glasses off? If I take them off I can't see you, and if I leave them on they'll-",'doc-anxious'],['K',"Mick.",'kaitlyn-warm-smile'],['C',"Yes.",'doc-bashful'],['K',"Hold still.",'kaitlyn-in-love']],
  kissed:[['K',"...What's that noise?",'kaitlyn-questioning'],['C',"My pulse oximeter. It's been doing that since you got here.",'doc-bashful'],['K',"Is it supposed to?",'kaitlyn-concerned'],['C',"No.",'doc-contemplating'],['C',"...I don't think I'll treat it.",'doc-grin']],
  gift:[['C',"Oh. Here. I copied it down while you weren't looking. So it's on record.",'doc-bashful']], gift2:[['C',"It's the first one I've ever hung up that wasn't somebody's bad news.",'doc-sad']],
  giftAgain:[['C',"I've done you a new one. The, um. The old one's out of date.",'doc-bashful']],
  got:"Got A Film of the Sky!", film:n=>({who:"SKY, ONE VIEW",rep:"Technique: one blanket, no lantern. Read by Kaitlyn. IMPRESSION: "+n+". I agree.",pic:'sky'}),
  alone:[['K',"I hope he finds his way back in the dark.",'kaitlyn-in-love'],['K',"...What am I saying? It's Doc.",'kaitlyn-grin']],
  missed:["Oh! No, no, I'm sorry. I'm sure I said it wrong.","...There were five satsumas. There aren't now."],
  after:{poor:["I've been going over the other evening. There were some, um, limitations.","I'd recommend repeating it."],nice:["I slept last night. From about three until it was light out.","I told Lil. She wrote it down."],
    lovely:[["I only looked at one film last night. It was yours.","It's normal. It's so NORMAL.",{text:"...It's beautiful.",face:'doc-bashful'}]],
    kiss:[["My resting heart rate's up eleven percent.","I've decided to leave it."],["Phil asked why I was smiling. I said it was gas.","I panicked."]]},
  ex:{"Cap'n":["Cap'n told me. I'm, um. I'm happy for you.","Somebody should be keeping an eye on those feet."],any:["I heard. I'm, um. I'm okay. You look well.","...Your stars are still up. I check."]},
  about:{Lil:[['today',["Doc asked me for a bow tie. I've got nine.","He held one up to the mirror, said \"Oh, no,\" and left."]],['after',["Doc came by at eight in the MORNING. Awake. Humming.","I checked him for a fever."]]]},
  memory:["The Bones of the Sky","A dark lawn, five satsumas and a very big film"]
};
/* the lawn, the rail, the swing: where they stand (him, then her), world px */
const DOC_LAWN=[[690,546],[726,550]], DOC_RAIL=[[366,332],[402,332]];
DATEC.Doc={at:20*60+30,from:20*60,here:20*60+15,till:23*60+30,spot:[716,344,2],hers:[754,346],cam:[738,300,1.25],art:'evening_doc',at2:[0.48,0.5],also:['doc-eureka'],
  can:()=>!!G.story.docAsk, keep:'skyfilm',
  stops:{swing:{his:[[700,320],[676,276]],hers:[[742,320],[738,270]],cam:[704,206,1.2]},flowers:{his:[[690,392],[676,500],[720,540],[782,536]],hers:[[716,392],[690,510],[740,552],[822,538]],cam:[800,490,1.15]}},
  whereNext:(n,D)=>{ const k=D.stop==='swing'?'flowers':'swing'; playStory([...dateSays(n,DATEW.Doc.other1[k]),{run:()=>dateStop(n,k)}]); },
  on:n=>docToLawn(n), near:[386,333], back:[402,332], off:[[372,323],[420,322],[584,334],[700,350]], offCam:[440,296,1.15],
  kissed:()=>{ [0,900,1800,2350,2800,3150,3450].forEach((t,i)=>setTimeout(()=>{ if(DATE.on==='Doc'&&DATE.pic>0) oxBeep(i); },t)); },
  gift:n=>{ const W=DATEW.Doc, D=dateOf(n), had=G.goods.skyfilm>0, nm=D.sky?W.names[D.sky.n]:"A star"; return [...dateSays(n,had?W.giftAgain:W.gift),{run:()=>{ G.goods.skyfilm=1; }},{film:W.film(nm)},...(had?[]:[...dateSays(n,W.gift2),{popup:W.got,item:{good:'skyfilm'}}])]; },
  memory:n=>{ const W=DATEW.Doc, D=datesS().Doc, i=D.two?1:0, S=W[D.stop]||W.swing, A=D.ans||[2,2,2]; return dateSays(n,[...(i?W.meet2:W.meet),...dateWent(S,A[0]),...(i?W.lawn2:W.lawn),...(i?W.dark2:W.dark),...(i?W.sky2:W.sky),...(D.sky?W.named[D.sky.n]:[]),...dateWent(W.q2[i],A[1]),...(i?W.rail2:D.q3==='after'?W.railAfter:W.rail),...dateWent(W.q3[D.q3]||W.q3.first,A[2]),...W.lovely,...(D.end==='kiss'?[...W.kiss,...W.kissed]:D.end==='hug'?W.hug:[]),...W.gift,...W.gift2]); }};
/* the oximeter: a little quicker each time */
function oxBeep(i){ if(!(sfxAt('oximeter',0.5)>0)) blip(i>2?1046:988,0.09,0.035,'sine'); }

/* ---------- he asks ---------- */
/* (first of all he has to say: his yawn used to get in before it every day) */
{ const L=FOLK_TALK.Doc.lines, e=L.find(e=>Array.isArray(e.t)&&/^Kaitlyn\.\.\.would you/.test(e.t[0])); if(e){ e.t=[...e.t,{run:()=>docAsks()}]; e.now=true; e.if=()=>!G.story.docAsk&&dateFree(); L.splice(L.indexOf(e),1); L.unshift(e); } }
function docAsks(){ const n='Doc', W=DATEW.Doc, who=dateObj(n), Q=W.asked, d=dateNext(G.day+1,n); dateFaces(n); G.story.docAsk=1;
  askFolk(who,{title:Q.q[0],sub:Q.q[1],answers:Q.a.map(([yes,name,L])=>({name,say:[...dateSays(n,L),...(yes?d?[{run:()=>{ G.story.docAsk=2; }},...dateSays(n,dateTold(W,W.when,d)),{run:()=>datePick(who,d)}]:dateSays(n,[['C',W.wet]]):[])]})),none:dateSays(n,Q.a[2][2])}); }
dateFill=(was=>(t,d,mid)=>was(t.replace('{Day2}',()=>weekdayOf(d)),d,mid))(dateFill);

/* ---------- the lawn, and the sky over it ---------- */
const docToLawn=n=>{ const W=DATEW.Doc, two=DATE.two; return [{fade:'out',ms:700},{run:()=>{ passTime(15); sceneImg('stars_doc'); dateAt(n,DOC_LAWN[0],DOC_LAWN[1],0); OP.cam={x:708,y:dateY(590),tx:708,ty:dateY(590)}; OP.z=OP.zTo=1.35; }},{wait:300},{fade:'in',ms:700},{wait:300},...dateSays(n,two?W.lawn2:W.lawn),
  {fade:'out',ms:900},{run:()=>{ passTime(20); skyStart(); }},{until:()=>!!sceneImg('stars_doc')||story.t>6000},{wait:900},{fade:'in',ms:1600},{wait:900},...dateSays(n,two?W.dark2:W.dark),{wait:500},...dateSays(n,two?W.sky2:W.sky),{run:()=>starsOpen(two?'make':'find')}]; };
/* SKY: see (how much of it her eyes have found), tip (the view tipped up to it), st 'find'|'make'|'' (looking), i which bone, cur what's pointed at, got the bones
   found {k: when}, mine her stars (their numbers), said what he's just said */
let SKY=null;
const SKY_FIND=['femur','hand'];
/* the four that are there: points in a box, and which are joined */
const SKY_FIG={
  femur:{p:[[.03,.30],[.17,.10],[.26,.32],[.72,.66],[.97,.66],[.83,.90]],l:[[0,2],[1,2],[2,3],[3,4],[3,5]]},
  hand:{p:[[.50,.98],[.06,.52],[.33,.48],[.24,.08],[.52,.42],[.53,0],[.71,.52],[.95,.22]],l:[[0,1],[0,2],[2,3],[0,4],[4,5],[0,6],[6,7]]},
  boat:{p:[[.04,.62],[.24,.90],[.74,.90],[.97,.60],[.50,.62],[.52,.06]],l:[[0,1],[1,2],[2,3],[3,0],[4,5],[5,3]]},
  kite:{p:[[.48,.02],[.80,.34],[.50,.70],[.18,.34],[.66,.97]],l:[[0,1],[1,2],[2,3],[3,0],[2,4]]}};
/* where each is, as shares of the sky (wide, tall), and how big; and a few bright ones on their own */
const SKY_AT={wide:{femur:[.17,.40],hand:[.41,.32],boat:[.65,.46],kite:[.87,.30],s:112,one:[[.05,.14],[.29,.12],[.30,.72],[.53,.80],[.54,.10],[.76,.12],[.78,.74],[.96,.68],[.04,.80],[.42,.76]]},
  tall:{femur:[.27,.28],hand:[.74,.27],boat:[.29,.76],kite:[.75,.74],s:98,one:[[.05,.08],[.50,.07],[.95,.06],[.51,.50],[.05,.52],[.95,.50],[.52,.95],[.05,.95],[.96,.95]]}};
const skyLay=()=>{ const A=SKY_AT[WIDE?'wide':'tall'], W=SCR_W, top=WIDE?14:12, H=skyBox().sky-top, s=Math.min(A.s,H*(WIDE?.44:.40),W*.3), F={}, all=[]; for(const k in SKY_FIG){ const [cx,cy]=A[k]; F[k]=SKY_FIG[k].p.map(([x,y])=>{ const q=[cx*W+(x-.5)*s,top+cy*H+(y-.5)*s,k]; all.push(q); return q; }); } A.one.forEach(([x,y])=>{ const q=[x*W,top+y*H,'']; if(!all.some(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<(WIDE?20:24))) all.push(q); });      /* (none so close to another that a finger can't tell them apart) */ return {F,all,s}; };
/* the painting: a square, across the view; looking up, more of its sky shows (its people's heads at the foot of it). sky: how far down the sky goes then */
function skyBox(){ const W=SCR_W, H=VIEW_H, k=SKY?SKY.tip*SKY.tip*(3-2*SKY.tip):0, s=Math.max(W,H*(WIDE?1.44:1.32)), up=H-s*(WIDE?0.70:0.76), down=WIDE?H-s*0.965:Math.min(up,H-(TALK_ROOM||128)-s*0.915)-2, y=down+(up-down)*k; return {x:clamp(W/2-s*0.535,W-s,0),y,s,dy:y-up,foot:up+s*0.575,sky:Math.min(up+s*0.575,H-(WIDE?80:108))}; }
const SKY_DUST=(()=>{ let r=7919; const R=()=>(r=(r*48271)%2147483647)/2147483647; return Array.from({length:230},()=>[R(),R(),0.35+R()*R()*0.9,R()*TAU,R()]); })();
function skyStart(){ SKY={see:0,tip:0,st:'',i:0,cur:null,got:{},mine:[],t:0,said:null}; }
function drawSky(){ const S=SKY, im=sceneImg('stars_doc'), B=skyBox(), W=SCR_W, H=VIEW_H, dt=clamp(G.t-(S.at||G.t),0,60); S.at=G.t; S.t+=dt; S.see=Math.min(1,S.see+dt/9000); S.tip=clamp(S.tip+(S.up?1:-1)*dt/1300,0,1);
  viewOn(); b.save(); b.beginPath(); b.rect(0,0,W,H); b.clip(); fillScreen(b,'#0a1330'); if(im){ b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(im,B.x,B.y,B.s,B.s); if(B.y+B.s<H){ b.fillStyle='#10181c'; b.fillRect(0,B.y+B.s-1,W,H-B.y-B.s+1); } }
  /* the small ones: more and more of them, the longer she looks */
  const foot=B.foot+B.dy; for(const [x,y,z,p,o] of SKY_DUST){ const a=clamp((S.see*1.25-o)*4,0,1); if(a<=0) continue; const Y=y*foot, tw=0.62+0.38*Math.sin(G.t/(500+o*900)+p); b.globalAlpha=a*tw*(1-Math.pow(y,5)); b.fillStyle=o>0.8?'#ffe9c8':'#dfeaff'; const w=z*(WIDE?1.35:1.1); b.fillRect(x*W-w/2,Y-w/2,w,w); }
  b.globalAlpha=1; const L=skyLay(), dy=B.dy;
  /* the lines: his bones, then hers, drawing themselves in */
  const line=(P,Q,k,col,w)=>{ b.strokeStyle=col; b.lineWidth=w; b.beginPath(); b.moveTo(P[0],P[1]+dy); b.lineTo(P[0]+(Q[0]-P[0])*k,P[1]+(Q[1]-P[1])*k+dy); b.stroke(); }; b.lineCap='round';
  for(const k in S.got){ const F=SKY_FIG[k], t=(S.t-S.got[k])/420, a=S.st==='make'?0.22:clamp(1.25-(S.t-S.got[k])/9000,0.4,0.9); F.l.forEach(([i,j],n)=>{ const q=clamp(t-n*0.55,0,1); if(q>0) line(L.F[k][i],L.F[k][j],q,'rgba(190,220,255,'+a+')',1.5); }); }
  S.mine.forEach((n,i)=>{ if(!i) return; const q=i===S.mine.length-1?clamp((S.t-(S.mt||0))/260,0,1):1; line(L.all[S.mine[i-1]],L.all[n],q,'rgba(255,222,140,.92)',2); });
  if(S.st==='make'&&S.mine.length&&S.mine.length<7&&typeof S.cur==='number'&&!S.mine.includes(S.cur)){ b.setLineDash([3,5]); line(L.all[S.mine[S.mine.length-1]],L.all[S.cur],1,'rgba(255,222,140,.4)',1.3); b.setLineDash([]); }
  /* the bright ones */
  b.globalCompositeOperation='lighter'; L.all.forEach((q,n)=>{ const a=clamp(S.see*3-(n*0.37%1)*1.2,0,1); if(a<=0) return; const mine=S.mine.includes(n), lit=mine||S.st==='find'&&S.cur===q[2]&&q[2]||S.got[q[2]]!==undefined, r=(lit?9:5.6)*(0.9+0.1*Math.sin(G.t/430+n*1.7))*(WIDE?1.15:1), x=q[0], y=q[1]+dy; b.globalAlpha=a*(lit?0.95:0.62); const g=skyGlow(mine); b.drawImage(g,x-r,y-r,r*2,r*2); b.globalAlpha=a; b.fillStyle=mine?'#fff3cf':'#f4f8ff'; b.beginPath(); b.arc(x,y,(lit?1.9:1.35)*(WIDE?1.15:1),0,TAU); b.fill(); });
  /* now and then, one falls */
  if(S.see>0.7){ if(S.fall===undefined) S.fall=S.t+9000; const t=(S.t-S.fall)/650; if(t>1){ S.fall=S.t+rnd(16000,30000); S.fx=rnd(.15,.8); } else if(t>0){ const x=(S.fx||.3)*W+t*110, y=26+t*46; const g=b.createLinearGradient(x-46*t,y-19*t,x,y); g.addColorStop(0,'rgba(210,230,255,0)'); g.addColorStop(1,'rgba(235,244,255,'+(1-t)*0.9+')'); b.globalAlpha=1; b.strokeStyle=g; b.lineWidth=1.5; b.beginPath(); b.moveTo(x-46*t,y-19*t); b.lineTo(x,y); b.stroke(); } }
  b.globalCompositeOperation='source-over'; b.globalAlpha=1; b.restore(); }
const SKY_GLOW={}; function skyGlow(gold){ const k=gold?1:0; if(SKY_GLOW[k]) return SKY_GLOW[k]; const c=document.createElement('canvas'); c.width=c.height=48; const g=c.getContext('2d'), r=g.createRadialGradient(24,24,0,24,24,24), C=gold?'255,214,120':'170,205,255'; r.addColorStop(0,'rgba('+C+',.95)'); r.addColorStop(0.22,'rgba('+C+',.42)'); r.addColorStop(0.55,'rgba('+C+',.12)'); r.addColorStop(1,'rgba('+C+',0)'); g.fillStyle=r; g.fillRect(0,0,48,48); return SKY_GLOW[k]=c; }
/* (it's what's looked at, whatever's over it: their talk, a question, the star-gazing itself) */
drawWorld=(was=>function(){ if(!SKY){ was.apply(this,arguments); return; } if(!DATE.on||!['story','ask','fishwall'].includes(G.scene)){ SKY=null; was.apply(this,arguments); return; } drawSky(); blit(); if(!WIDE) drawHUD(); })(drawWorld);

/* ---------- finding them, and making one ---------- */
function starsOpen(st){ const S=SKY||(skyStart(),SKY); Object.assign(S,{st,open:true,up:true,said:{t:st==='find'?DATEW.Doc.find[SKY_FIND[S.i]]:DATEW.Doc.make,at:S.t,face:'doc-contemplating'},cur:st==='find'?'boat':0}); if(st==='make'){ S.mine=[]; const L=skyLay(); S.cur=skyNear(SCR_W/2,skyBox().sky*0.5,L.all); } padVec={x:0,y:0}; padId=null; btnHeld=false; G.scene='fishwall'; }
const skySay=(t,face)=>{ SKY.said={t,at:SKY.t,face}; };
const skyNear=(x,y,L)=>{ let i=0, d=1e9; L.forEach((q,n)=>{ const e=Math.hypot(q[0]-x,q[1]-y); if(e<d){ d=e; i=n; } }); return i; };
/* the next one that way */
function skyStep(from,L,dx,dy){ let i=-1, d=1e9; L.forEach((q,n)=>{ const x=q[0]-from[0], y=q[1]-from[1], f=x*dx+y*dy, s=Math.abs(x*dy)+Math.abs(y*dx); if(f<4) return; const e=f+s*1.9; if(e<d){ d=e; i=n; } }); return i; }
const skyMid=(L,k)=>{ const P=L.F[k]; return [P.reduce((a,q)=>a+q[0],0)/P.length,P.reduce((a,q)=>a+q[1],0)/P.length,k]; };
const skyBtns=()=>{ const h=WIDE?36:32, w=WIDE?136:112, R=skyWin(), y=WIDE?R.y+R.h-h:R.y-h-8; return WIDE?[{x:SCR_W-12-w,y,w,h},{x:SCR_W-20-2*w,y,w,h}]:[{x:SCR_W/2+4,y,w,h},{x:SCR_W/2-4-w,y,w,h}]; };
const skyWin=()=>WIDE?{x:12,y:VIEW_H-74,w:Math.min(400,SCR_W*0.47),h:62}:{x:8,y:VIEW_H-58,w:SCR_W-16,h:50};
function skyKey(k){ const S=SKY; if(!S||!S.open) return; const L=skyLay(), dir=isLeft(k)?[-1,0]:isRight(k)?[1,0]:isUp(k)?[0,-1]:isDown(k)?[0,1]:null;
  if(S.st==='find'){ if(dir){ const M=Object.keys(SKY_FIG).map(q=>skyMid(L,q)), i=skyStep(skyMid(L,S.cur),M,...dir); if(i>=0){ S.cur=M[i][2]; sfxAt('menu_move'); } } else if(isOk(k)) skyFind(S.cur); return; }
  if(dir){ if(S.cur==='done'||S.cur==='over'){ if(dir[1]<0) S.cur=S.was||0; else if(dir[0]) S.cur=S.cur==='done'?'over':'done'; sfxAt('menu_move'); return; }
    const i=skyStep(L.all[S.cur],L.all,...dir); if(i>=0){ S.cur=i; sfxAt('menu_move'); } else if(dir[1]>0&&S.mine.length){ S.was=S.cur; S.cur=S.mine.length>=3?'done':'over'; sfxAt('menu_move'); } return; }
  if(isOk(k)){ if(S.cur==='done') skyDone(); else if(S.cur==='over') skyOver(); else skyPick(S.cur); } else if(isBack(k)&&S.mine.length){ S.mine.pop(); sfxAt('menu_cancel'); } }
function skyTouch(x,y){ const S=SKY; if(!S||!S.open) return; x+=sideX(); const L=skyLay();         /* (taps come in the column's px) */
  if(S.st==='find'){ const i=skyNear(x,y,L.all), k=L.all[i][2]; if(k&&Math.hypot(L.all[i][0]-x,L.all[i][1]-y)<56){ S.cur=k; skyFind(k); } return; }
  const Q=skyBtns(), hit=r=>x>=r.x-4&&x<=r.x+r.w+4&&y>=r.y-4&&y<=r.y+r.h+4; if(S.mine.length&&hit(Q[1])){ skyOver(); return; } if(S.mine.length>=3&&hit(Q[0])){ skyDone(); return; }
  const i=skyNear(x,y,L.all); if(Math.hypot(L.all[i][0]-x,L.all[i][1]-y)<34){ S.cur=i; skyPick(i); } }
function skyFind(k){ const S=SKY, W=DATEW.Doc, want=SKY_FIND[S.i]; if(k!==want){ skySay(S.got[k]!==undefined||k!=='femur'?W.wrong[k]:W.wrong.femur,k==='hand'?'doc-bashful':'doc-contemplating'); sfxAt('menu_cancel'); return; }
  S.got[k]=S.t; S.open=false; starChime(SKY_FIG[k].l.length); S.i++; S.st=''; playStory([{wait:SKY_FIG[k].l.length*230+700},...dateSays('Doc',W.found[k]),{run:()=>starsOpen(S.i<SKY_FIND.length?'find':'make')}]); }
function skyPick(i){ const S=SKY, W=DATEW.Doc, M=S.mine; if(M[M.length-1]===i){ if(M.length>=3) skyDone(); else { M.pop(); sfxAt('menu_cancel'); } return; }        /* (the last one again: that's it, or not that one) */
  if(M.length>=7){ skySay(W.full,'doc-anxious'); sfxAt('cant_do_that'); return; } if(M.includes(i)&&i!==M[0]){ sfxAt('cant_do_that'); return; }      /* (back round to the first closes it) */
  M.push(i); S.mt=S.t; blip([523,587,659,784,880,988,1175][M.length-1],0.5,0.05,'sine'); if(M.length===2) skySay(W.more,'doc-grin'); if(M.length===7){ S.was=i; S.cur='done'; } }
function skyOver(){ const S=SKY; S.mine=[]; if(typeof S.cur!=='number') S.cur=S.was||0; sfxAt('menu_cancel'); }
function skyDone(){ const S=SKY, n='Doc', W=DATEW.Doc, L=skyLay().all, P=S.mine.map(i=>L[i]); S.open=false; S.st=''; S.cur=null; starChime(P.length);
  const p=P.map(([x,y])=>[Math.round(x-SCR_W/2),Math.round(y)]), D=dateOf(n)||datesS()[n]; const name=()=>askFolk(dateObj(n),{title:W.name[0],sub:W.name[1],answers:Object.keys(W.names).map(k=>({name:W.names[k],say:[{run:()=>{ D.sky={p,n:k,day:G.day}; playStory([...dateSays(n,W.named[k]),{run:()=>{ if(SKY) SKY.up=false; }},{wait:700},...dateQ(n,W.q2[DATE.two?1:0],()=>[...dateSays(n,W.up),{fade:'out',ms:900},{run:()=>docRail(n)}])]); }}]})),none:[{run:name}]});
  playStory([{wait:1300},{run:name}]); }
function starChime(n){ for(let i=0;i<n;i++) setTimeout(()=>blip([784,988,1175,1319,1568,1760,1976][i%7],0.7,0.035,'sine'),i*230); }
{ const fk=fishWallKey, ft=fishWallTouch, fd=drawFishWall; fishWallKey=k=>SKY?skyKey(k):fk(k); fishWallTouch=(x,y)=>SKY?skyTouch(x,y):ft(x,y); drawFishWall=dt=>SKY?drawStars():fd(dt); }
function drawStars(){ const S=SKY, W=DATEW.Doc, L=skyLay(); drawWorld(); if(!SKY) return; FZT=[]; viewOn(); const dy=skyBox().dy;
  if(S.open){ /* what's pointed at: a soft ring (a bone: round all of it) */
    if(S.st==='find'){ const P=L.F[S.cur], [x,y]=skyMid(L,S.cur), r=L.s*0.66; b.strokeStyle='rgba(255,236,170,'+(0.5+0.2*Math.sin(G.t/300))+')'; b.lineWidth=1.6; b.setLineDash([5,7]); b.beginPath(); b.arc(x,y+dy,r,0,TAU); b.stroke(); b.setLineDash([]); }
    else if(typeof S.cur==='number'){ const q=L.all[S.cur]; b.strokeStyle='rgba(255,236,170,'+(0.75+0.2*Math.sin(G.t/260))+')'; b.lineWidth=1.8; b.beginPath(); b.arc(q[0],q[1]+dy,WIDE?12:10,0,TAU); b.stroke(); }
    if(S.st==='make'){ const Q=skyBtns(), on=[S.mine.length>=3,S.mine.length>0]; Q.forEach((r,i)=>{ if(!on[i]) return; const c=i?'over':'done', hot=S.cur===c; b.fillStyle=i?'rgba(38,48,86,.9)':'rgba(196,150,54,.95)'; b.beginPath(); b.roundRect(r.x,r.y,r.w,r.h,8); b.fill(); b.strokeStyle=hot?'#fff3c0':'rgba(240,244,255,.55)'; b.lineWidth=hot?2.8:1.3; b.stroke(); say_(()=>TSfit(i?W.over:W.done,r.x+r.w/2,r.y+r.h/2+6,r.w-12,WIDE?wpx(13.5):22,i?'#eef2ff':'#2a1a06','center',true)); }); }
    const C=S.said, r=skyWin(); if(C){ rpgWin(r); fzFace(C.face||'doc',r.x+5,r.y+5,r.h-10); say_(()=>{ const w=r.w-r.h-14, fs=WIDE?wpx(13):23, Q=wrapLines(C.t,fs,w).slice(0,2), lh=WIDE?22:18; Q.forEach((l,i)=>TS(l,r.x+r.h+5,r.y+r.h/2+6+(i-(Q.length-1)/2)*lh,fs,WIN_TXT.body)); }); } }
  blit(); FZT.forEach(f=>f()); FZT=[]; }

/* ---------- the rail ---------- */
function docRail(n){ const W=DATEW.Doc, D=dateOf(n), i=DATE.two?1:0, q=i?'second':G.story.ended?'after':'first', Q=W.q3[q]; D.q3=q; SKY=null; G.clock=Math.max(G.clock,21*60+40); dateAt(n,DOC_RAIL[0],DOC_RAIL[1],0); OP.cam={x:392,y:dateY(284),tx:372,ty:dateY(278)}; OP.z=OP.zTo=1.3;
  playStory([{fade:'out',ms:1},{wait:500},{fade:'in',ms:1000},{wait:700},...dateSays(n,i?W.rail2:q==='after'?W.railAfter:W.rail),dateFace(n,2,6),...dateQ(n,Q,()=>{ const how=DATE.pts>=DATE_LOVELY?'lovely':DATE.pts>=DATE_NICE?'nice':'poor'; return [dateFace(n,0,0),{wait:600},...dateSays(n,W[how]),dateFace(n,2,6),{run:()=>dateBye(n,how)}]; })]); }

/* ---------- the stars in the water ----------
   the night's own, while they're at the rail, and hers for good, on clear nights: just by the dock, upside down as they'd be, rippling. BAY_SKY: its middle and
   size (world px); BAY_DOTS: where the others may be (boxes of open water) */
const BAY_SKY={x:300,y:228,w:78,h:50}, BAY_DOTS=(()=>{ let r=104729; const R=()=>(r=(r*48271)%2147483647)/2147483647, B=[[250,60,190,110],[245,165,150,88],[30,60,200,150],[232,382,150,90],[60,440,230,70]]; return Array.from({length:120},()=>{ const q=B[R()*B.length|0]; return [q[0]+R()*q[2],q[1]+R()*q[3],0.4+R()*0.9,R()*TAU]; }); })();
const nightSky=()=>clamp(1-daylight()*4,0,1)*(['sunny','cloudy'].includes(wx().kind||wxOf(G.day))?1:0);
const skyFit=(P,w,h)=>{ const X=P.map(p=>p[0]), Y=P.map(p=>p[1]), x0=Math.min(...X), y0=Math.min(...Y), W=Math.max(...X)-x0||1, H=Math.max(...Y)-y0||1, s=Math.min(w/W,h/H); return P.map(([x,y])=>[(x-x0-W/2)*s,(y-y0-H/2)*s]); };
function bayStars(cam){ const D=datesS().Doc, here=DATE.on==='Doc'&&!SKY, a=here?1:nightSky(); if(!(here||D&&D.sky)||a<=0||G.area!=='bayside') return; const T=G.t; b.save(); b.globalCompositeOperation='lighter'; const dot=(x,y,r,al)=>{ b.globalAlpha=al; const g=skyGlow(0); b.drawImage(g,x-r*1.5,y-r*0.8,r*3,r*1.6); };
  if(here) for(const [x,y,z,p] of BAY_DOTS) dot(x-cam.x+Math.sin(T/900+p)*1.2,y-cam.y,1.5+z*1.3,(0.35+0.25*Math.sin(T/640+p*3))*a);
  if(D&&D.sky){ const Q=skyFit(D.sky.p,BAY_SKY.w,BAY_SKY.h).map(([x,y])=>[BAY_SKY.x+x-cam.x,BAY_SKY.y-y*0.82-cam.y]), wob=(x,y)=>x+Math.sin(T/700+y*0.22)*1.5+Math.sin(T/1130+y*0.09)*1.1;
    b.globalAlpha=0.34*a; b.strokeStyle='#ffe3a0'; b.lineWidth=0.8; b.beginPath(); for(let i=1;i<Q.length;i++){ const [x0,y0]=Q[i-1], [x1,y1]=Q[i]; for(let k=0;k<=8;k++){ const x=x0+(x1-x0)*k/8, y=y0+(y1-y0)*k/8; k?b.lineTo(wob(x,y),y):b.moveTo(wob(x,y),y); } } b.stroke();
    Q.forEach(([x,y],i)=>{ dot(wob(x,y),y,3.4,(0.7+0.2*Math.sin(T/520+i*2))*a); b.globalAlpha=0.9*a; b.fillStyle='#fff6dc'; b.beginPath(); b.ellipse(wob(x,y),y,1.1,0.65,0,0,TAU); b.fill(); }); }
  b.restore(); }
DUNG.bayside.top=(was=>cam=>{ if(was) was(cam); bayStars(cam); })(DUNG.bayside.top);

/* ---------- A Film of the Sky ---------- */
GOODS.skyfilm={name:"A Film of the Sky",value:0,kind:'quest',col:'#23345c',noGift:true,flavor:"Doc copied your stars down with a white pencil. Read by Kaitlyn. He agrees."};
KEEPSAKES.push('skyfilm');
/* her own stars on it, so it's drawn (small: the picture for the shelf and the bag) */
const SKY_PICS={};
function skyFilm(small){ const D=datesS().Doc, sky=D&&D.sky||{p:[[0,0],[40,30],[90,20],[120,60]],n:'flute'}, key=(small?'s':'b')+JSON.stringify(sky.p)+sky.n; if(SKY_PICS[small?1:0]&&SKY_PICS[small?1:0].key===key) return SKY_PICS[small?1:0].cv;
  const cv=document.createElement('canvas'), W=cv.width=small?180:300, H=cv.height=small?240:400, c=cv.getContext('2d'), k=W/300; const g=c.createLinearGradient(0,0,0,H); g.addColorStop(0,'#0a1326'); g.addColorStop(1,'#101f3a'); c.beginPath(); c.roundRect(0,0,W,H,small?10:4); c.clip(); c.fillStyle=g; c.fillRect(0,0,W,H); let r=3571; const R=()=>(r=(r*48271)%2147483647)/2147483647; for(let i=0;i<90;i++){ c.globalAlpha=0.15+R()*0.4; c.fillStyle='#cfe0ff'; const z=(0.7+R()*1.2)*k*(small?1.3:1); c.fillRect(R()*W,R()*H,z,z); }
  const Q=skyFit(sky.p,W*0.7,H*0.5).map(([x,y])=>[W/2+x,H*0.46+y]); c.globalAlpha=0.92; c.strokeStyle='#eef4ff'; c.lineCap=c.lineJoin='round'; c.lineWidth=(small?6:3)*k; c.beginPath(); Q.forEach(([x,y],i)=>i?c.lineTo(x+Math.sin(i*3)*1.2*k,y):c.moveTo(x,y)); c.stroke(); Q.forEach(([x,y])=>{ const z=(small?20:16)*k; c.globalCompositeOperation='lighter'; c.globalAlpha=0.9; c.drawImage(skyGlow(0),x-z,y-z,z*2,z*2); c.globalCompositeOperation='source-over'; c.globalAlpha=1; c.fillStyle='#fff'; c.beginPath(); c.arc(x,y,(small?7:4.5)*k,0,TAU); c.fill(); });
  c.globalAlpha=0.85; c.fillStyle='#dfe9ff'; if(!small){ c.font='italic 17px "Comic Sans MS","Segoe Print",cursive'; c.textAlign='right'; c.fillText(DATEW.Doc.names[sky.n]||'',W-18,H-20); c.font='bold 15px '+FONT; c.textAlign='left'; c.fillText('L',18,28); } else { c.fillRect(W*0.12,H*0.9,W*0.4,6*k); } c.globalAlpha=1; if(small){ c.strokeStyle='#1a1420'; c.lineWidth=9*k; c.beginPath(); c.roundRect(3,3,W-6,H-6,9); c.stroke(); }
  SKY_PICS[small?1:0]={key,cv}; return cv; }
filmPic=(was=>p=>p==='sky'?skyFilm():was(p))(filmPic);
SHOP_ART['a film of the sky']=[0,0,180,240];
shopCut=(was=>key=>key==='a film of the sky'?skyFilm(true):was(key))(shopCut);
dateMore('Doc');

/* ---------- trying it ---------- */
function docTest(what='park',pts){ if(!ALL_TEST&&!PARTY_TEST) return "Open the game with ?alltest first."; const n='Doc'; SKY=null; G.story.docAsk=what==='ask'?0:2; if(what==='ask'){ dateOver(); story=null; ask=null; B=null; addHeartsTo5(n); (G.story.met||(G.story.met={}))[n]=1; delete datesS()[n]; G.clock=12*60; G.scene='world'; goTo('clinic'); return "Talk to Doc: he asks."; }
  delete G.goods.skyfilm; const r=dateTest('lamp',n,typeof pts==='number'||pts==='again'?pts:undefined); if(what==='park') return "Doc's just outside the lamplight.";
  const iv=setInterval(()=>{ if(G.scene!=='world'||FT||G.area!=='bayside') return; clearInterval(iv); dateStart(n,typeof pts==='number'?pts:2); story=null; DATE.stop='swing'; if(what==='stars') playStory(docToLawn(n)); else { dateOf(n).sky={p:[[-90,40],[-40,90],[10,60],[60,100],[100,50]],n:'pelican',day:G.day}; docRail(n); } },120); return "..."; }
{ const q=/[?&]doc(?:=(\w+))?(?:&|$)/.exec(location.search); if(q){ const iv=setInterval(()=>{ try{ if(typeof G!=='undefined'&&G&&G.scene==='world'&&!B&&!story&&assetsReady>=5&&areaReady()&&!openingOn()){ clearInterval(iv); const s=docTest(q[1]||'park'); setTimeout(()=>{ say(s); G.msgT=9000; },1200); } }catch(e){} },500); } }
