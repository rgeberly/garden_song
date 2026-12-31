/* ================================================================
   KAITLYN'S STUDIES (Dec 23, 2026, the user's idea: she's eager to bring up her two degrees, Music Performance and Wildlife
   Rehabilitation, and knows some outlandish things). Every word here is STUDYW, the user's to edit; the three marked (user) are
   theirs word for word.
     pests   what she remembers of each from class (each names its course, with a number: the user, Dec 24), said once, back on the map after she's beaten one: at most one a day
     folk    one time each, talking with someone: the lines are theirs unless K(...)
     ruby    after Ruby's hello, or the next time they talk if they've met
     cornered  in the ending, as the creature in the cavern backs away
   G.story.study: which of the pests' she's said; the rest use the talk's own once.
   ================================================================ */
const STUDYW=(()=>{ const K=(text,face)=>({say:'kaitlyn',face:'kaitlyn-'+(face||'grin'),text}); return {
  pests:{
    raccoon:"I took Advanced Raccoons 303 in college. It was mostly picking locks and looting dumpsters.",
    possum:"My final in Marsupial Medicine 210 was on possums. You just had to lie there.",
    turkey:"We took the Wild Turkeys 220 final outdoors. The turkeys were in charge.",
    crow:"In Corvid Studies 240, a crow graded my midterm. I got a B, and a button.",
    armadillo:"Mammals 101: armadillos have four babies, and it's always the same baby four times. Only question I got right.",
    cottonmouth:"I took Venomous Snakes 310 and 311. \"Is It Smiling, or Is It a Cottonmouth?\" Two semesters.",
    owl:"Owls 101 met at eight in the morning. Nobody came. Not even the owl.",
    moose:"Large Mammals 330 didn't have a class on moose. It had a waiver.",
    seagull:"For Senior Thesis 499, I wrote about seagulls. One of them ate it.",
    pelican:"I took Bird Dentistry 205. It's a very short textbook.",
    horseshoe:"My lab partner in Marine Biology 150 was a horseshoe crab. Ten eyes. Never missed a thing.",
    octopus:"I sat by an octopus in Invertebrates 201. Three hearts, nine brains, and it still copied off MY paper.",
    bigfoot:"In Primates 340, Professor Farnon always said there'd be no Bigfoot on the final. A little too quickly.",
    snapper:"Turtle Handling 110 teaches you how to pick up a snapping turtle. Putting it down is Turtle Handling 210.",
    mosquito:"In Entomology 101 we had to name every mosquito in the lab. I ran out at four thousand. There were a lot of Steves.",
    badger:"I signed up for Badger Handling 250. It only met once.",
    wolf:"In Wolf Vocalization 315 you had to howl in tune. It's the only class that counted for both my degrees.",
    copperhead:"Snakes 102: copperheads smell like cucumbers. I haven't trusted a salad bar since.",
    nightjar:"For Birdsong Ensemble 260, I played second flute to a chuck-will's-widow. It never once took a breath.",
    gator:"Gator Safety 101: you can hold an alligator's mouth shut with one hand. The homework was the other hand."},
  folk:{
    Gerald:{once:'study-splint',t:["What'd they teach you, up at that college?",K("Avian First Aid 201: how to splint a wren. And a sonata to play it while it mends."),"...Does the sonata help?",K("It helps ME.",'warm-smile')]},
    Ginger:{once:'study-bach',t:["Two degrees. What did you write about, if you don't mind my asking?",K("\"Do Owls Prefer Bach?\""),"...Do they?",K("They prefer mice.",'side-eye')]},
    Chason:{once:'study-goat',t:["You lift, sis? Be honest.",K("In Livestock Rescue 230 I carried a goat out of a flood for extra credit."),"SIS.",K("It was only a ten-point goat.")]},
    Lil:{once:'study-frame',t:["What's a wildlife degree go for these days, honey?",K("About eleven dollars an hour.",'side-eye'),"I'll give you twelve for the frame."]},
    /* (user: Professor Farnon's) */
    Doc:{once:'study-farnon',now:true,if:()=>['cancer','hoa','bigfoot','florida','kathmandu','shark'].some(k=>beatN(k)>0),t:["You fought a WHAT? ...Has anyone ever told you that you're very brave? Or, um. The other thing?",
      K("Professor Farnon did say I had the gumption of a heifer..."),K("...thrice-cured from consumption and brucellosis."),K("Even though I've only had brucellosis twice!"),"...I'd like to run some tests."]}},
  /* (user: the marching band, the majorette, and changing in seconds) */
  ruby:["The curtain's right there. Take all the time you need.",K("Oh, I won't need long! I played flute in the marching band. I was a majorette, too."),"...At the same time?",
    K("That was the tricky part. That's how I learned to change my clothes in seconds.",'big-smile'),"Darling. Where have you BEEN all my life?"],
  /* (user, word for word) */
  cornered:[K("In arachnid rehabilitation 303, we were taught that...",'concerned'),K("...when 6 knees bend like that, it means it's... sad.",'concerned'),K("It's sorry. It's... missing someone.",'concerned')]      /* (a page each, where she'd pause) */
}; })();
/* the townsfolk's (FOLK_TALK, 33-folk.js) */
for(const n in STUDYW.folk) if(FOLK_TALK[n]) FOLK_TALK[n].lines.push({w:2,...STUDYW.folk[n]});
{ const T=FOLK_TALK.Ruby, h=T&&T.hello, said=()=>(G.story.once||(G.story.once={})); if(T){
  T.hello=()=>{ const L=typeof h==='function'?h():h; if(!rubyWork()) return L; said()['study-ruby']=G.day; return L.concat(STUDYW.ruby); };
  T.lines.push({once:'study-ruby',now:true,if:()=>rubyWork(),t:STUDYW.ruby}); } }
ENDW.tired.push(...STUDYW.cornered);          /* (the cavern: 51-ending.js) */
/* what she remembers of a pest she's just beaten */
{ const e0=endBattle; endBattle=function(){
  const won=B&&B.over==='win'&&standing('kaitlyn'), L=B?[...new Set(B.foes.map(f=>f.sp))]:[], r=e0.apply(this,arguments);
  if(won&&G.scene==='world'&&!story&&!openingOn()&&!endingOn()&&!tourOn()&&!withoutKait()){ const S=G.story.study||(G.story.study={}); if(S.day!==G.day){ const k=L.find(k=>STUDYW.pests[k]&&!S[k]);
    if(k) setTimeout(()=>{ if(G.scene!=='world'||story||B||S[k]) return; S[k]=G.day; S.day=G.day; playStory([{say:'kaitlyn',face:'kaitlyn-grin',text:STUDYW.pests[k]}]); },700); } }
  return r; }; }
