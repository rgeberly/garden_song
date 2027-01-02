/* ================================================================
   THE SAPLING CHAPTER (Dec 20, 2026; as settled in drafts/story-bible.md, section 4)
   The Heartwood's a Sapling (3 roots, 10 kinds of pest): Mount Smoky and the Back Lane open (62-gates.js), and the first night comes with the next bedtime
   (50-dizzy.js). After Dizzy's fall, and only then, the other friends can turn up (friendsMay): Ivy first, IVY_AFTER days on. Then
     talk of the beach   people mention the dock (SAPW.dock, each once) till Cancer's beaten
     G.story.hoa         where the HOA President's part has got to:
       'letter'    the morning after Cancer's beaten: his summons is on the porch, and she picks it up as she comes out
       'summons'   his door in the village: he reads her his list
       'inspect'   from the next morning he's in the garden, measuring, every day till he's beaten, with one more little sign up each day. He never comes to
                   her: a fight only starts if she goes up to him and says so
       'done'      beaten; from then on he turns up by luck now and then, as he did before
     (a save that beat him before this chapter was made is 'done' already)
   Every word is in SAPW, to edit: what's said at his door is the user's own, but for the list of citations, the lamp posts and the goodbye.
   To try it: saplingTest('fall'|'letter'|'door'|'inspect'|'beaten') in the console, in ?alltest or ?partytest.
   ================================================================ */
const HOA_WHO={name:"HOA President"}, H_=t=>({say:'npc',who:HOA_WHO,text:t}), hoaSnd=(k,ms)=>[{run:()=>sfxAt(k)},{wait:ms||500}];
const SAPW={
  /* people talking about the beach: each says theirs once, once the Heartwood's a Sapling and till Cancer's beaten */
  dock:{"Cap'n":["Something's been at my crab traps, off the beach dock.","Not the CRABS. The crabs are fine. The TRAPS are gone."],
    'Ruby':["The dock was moving last night, darling. Up and down. Like it was breathing.","There wasn't any wind."],
    'Scooter':["Played at the end of the beach dock last night. Finished my last song, and I heard somebody clap.","Big. Slow. From underneath."],
    'Lil':["Bella won't set foot on the beach dock.","This is a dog who rolls in dead fish for FUN."],
    'Chason':["Went for a beach run, sis. Got to the dock. The dock moved.","New personal best, coming back."]},
  /* the summons, on the porch */
  found:[K('questioning',"A letter? It's stapled to the door frame. Four times.")],
  letter:["NOTICE","To the Occupant, Lot 1:",
    "It has come to the attention of the Sweetbay Homeowners' Association that your garden is in violation. The list of violations is too long for this letter, which has been kept to regulation length.",
    "You are to appear at the President's residence, between 8 AM and 6 PM. Wipe your feet before you leave home, and again when you arrive.",
    "This is your first and final notice.",
    "The President"],
  read:[K('questioning',"\"The Occupant\"?"),K('determined',"...I have a name.")],
  /* his door, before and after */
  before:["(There's a spyglass in the upstairs window. It just moved.)"], shut:"(\"Between 8 AM and 6 PM.\" The curtain twitches, though.)", after:"\"The President is NOT RECEIVING MEMBERS.\"",
  /* the talk at the door */
  door:[H_("Lot 1. You're late. The letter didn't say when, but you're late."),
    H_("Item one: grass, too long. Item two: grass, too short, beside the pool. Item three: frogs."),
    K('questioning',"What's wrong with the frogs?"),
    H_("They're not on the FORM. Item four: one tree, glowing, unapproved. Item five: humming."),
    K('concerned',"...You weren't at Grandma's funeral."),
    H_("Who?"),
    K('sad',"Grandma Sunshine."),
    H_("...Oh. You mean member-at-large #27. Her dues are late. That's another citation, and I see you are the inheriting party."),
    K('furious',"I'm not paying you ANYTHING."),
    H_("This was a tidy village! Then it's flowerpots on the walls. Music in the square. BUNTING. I had to dispose of that old well cover MYSELF."),
    H_("Some kids falling down the well 70 YEARS AGO is no excuse for having an eyesore like that TODAY!"),
    {run:()=>hoaGiggle()},{wait:1700},
    H_("That's the PIPES."),
    K('furious',"Goodbye."),
    H_("I'll be out tomorrow to inspect the garden! With the LONG ruler!")],
  leaves:[K('furious',"(\"Member-at-large number twenty-seven.\")")],
  /* the inspection */
  first:[K('questioning',"...Is he measuring the DIRT?")],
  hello:["Don't mind me. Fourteen violations so far. ...Fifteen. You moved.","Your bees are using the garden without a permit.","I've counted the leaves on this one. There's an odd one out. I've removed it.","I'm not trespassing. I'm INSPECTING. It says so on the hat. Under the fold."],
  title:"The HOA President", subs:["He's written \"mulch\" and underlined it twice.","He has a clipboard. The clipboard has its own clipboard.","He's asking a frog for its lot number."],
  stand:"Get out of the garden", leave:"Leave him to it", early:K('concerned',"(He looks like he could do this all day. I'd better be ready before I start anything.)"),
  fight:[K('furious',"Get. OUT. Of Grandma's. GARDEN."),H_("That's a NOISE violation!")],
  beaten:[H_("This isn't over! There's an APPEALS process! I'm the APPEALS process!"),K('grin',"You forgot your ruler!")],
  gone:[K('warm-smile',"...Member-at-large number twenty-seven would've liked that.")],
  /* the little signs, one more every morning he's here */
  signs:["\"NO LOITERING (FROGS).\"","\"SINGING BY APPOINTMENT ONLY.\"","\"MAXIMUM ONE (1) BUTTERFLY.\"","\"HAVE YOU CONSIDERED GRAVEL?\"","\"THIS SIGN IS THE CORRECT HEIGHT.\"","\"TREE UNDER REVIEW.\"","\"NO SIGNS.\"","\"IF YOU CAN READ THIS YOU ARE TOO CLOSE TO THE GRASS.\""]
};

/* ---------- the friends, after Dizzy's fall ---------- */
const IVY_AFTER=2, FRIENDS_AFTER=4;            /* (days after it: Ivy, and the others, each on their own day and season besides) */
const anyFriendMet=()=>['ivy','tiny','titu','tex'].some(k=>G.story[k])||Object.keys(G.allies||{}).some(id=>id!=='dizzy');
/* (a game with no Dizzy in it, from before the opening, isn't held up by her; nor one that's met a friend already) */
const friendsMay=n=>ALL_TEST||PARTY_TEST||anyFriendMet()||!G.story.dizzy||!!G.story.dizFell&&G.day>=G.story.dizFell+n;

/* ---------- talk of the dock ---------- */
for(const n in SAPW.dock) if(FOLK_TALK[n]&&FOLK_TALK[n].lines) FOLK_TALK[n].lines.push({t:SAPW.dock[n],once:'dock-'+n,now:true,w:4,if:()=>heartwoodStage()>=2&&!crabBeaten()&&!openingOn()});

/* ---------- the HOA President ---------- */
const HOA_LV=18, HOA_DOOR={x:80,y:552,r:30}, HOA_SPOTS=[[352,470],[352,560],[372,395],[300,392]], HOA_SIGNS=[[330,352],[392,430],[438,340],[372,610],[182,396],[468,268],[470,640],[120,392]];
const hoaAt=()=>G.story&&G.story.hoa;
/* each morning (wakeUp, 14-daytime.js) */
function saplingMorning(){ const S=G.story; if(beatN('hoa')>0&&S.hoa!=='done'&&S.hoa!=='inspect') S.hoa='done';
  if(!S.hoa&&crabBeaten()&&friendsIn(2)) S.hoa='letter';      /* (Ivy and Tituba both with her first: the user, Dec 29) */
  if(S.hoa==='due'){ S.hoa='inspect'; S.hoaDay=G.day; S.hoaBeat=beatN('hoa'); } }
/* (where he comes round by luck: only once this part of the story's behind her) */
const hoaByLuck=()=>hoaAt()==='done';
/* (once he's been beaten for the story he's only a pest who turns up in the garden, and can be run from like one; Cancer too, on his summer
   nights: the user, Jan 1) */
Object.defineProperty(PESTS.hoa,'canFlee',{configurable:true,enumerable:true,get:()=>hoaByLuck()?0.4:0});
if(PESTS.cancer) Object.defineProperty(PESTS.cancer,'canFlee',{configurable:true,enumerable:true,get:()=>beatN('cancer')>0?0.4:0});
/* the letter: the first moment she's outside */
function hoaLetterTick(){ if(hoaAt()!=='letter'||G.area!=='garden'||G.indoors||G.scene!=='world'||G.poolSeq||G.cast||story||NIGHT1.on) return; const near=Math.hypot(G.player.x-DIZ_STEPS.foot[0],G.player.y-DIZ_STEPS.foot[1])<150; if(!near) return;
  G.story.hoa='summons'; G.player.moving=false; playStory([{wait:300}].concat(SAPW.found,[{run:paperSound}],letterPages(SAPW.letter),SAPW.read,[{run:()=>autoSave()}])); }
const nearHoaDoor=(f=1)=>G.area==='town'&&!openingOn()&&Math.hypot(G.player.x-HOA_DOOR.x,G.player.y+9-HOA_DOOR.y)<HOA_DOOR.r*f;
function hoaDoor(){ if(!nearHoaDoor()) return false; const s=hoaAt(), open=G.clock>=8*60&&G.clock<18*60; sfxAt('door_knock');
  if(s!=='summons'){ say(s==='done'||s==='due'||s==='inspect'?SAPW.after:SAPW.before[0]); return true; }
  if(!open){ say(SAPW.shut); return true; }
  playStory([{run:()=>{ G.player.dir=0; G.player.moving=false; }},{wait:700}].concat(hoaSnd('door_open',700),SAPW.door,hoaSnd('door_close',700),SAPW.leaves,[{run:()=>{ G.story.hoa='due'; autoSave(); }}])); return true; }
/* the inspection: pottering between a few spots about the plots, stopping to measure */
const HOA={x:HOA_SPOTS[0][0],y:HOA_SPOTS[0][1],i:0,wait:3000,face:true,moving:false,off:null};
const hoaHere=()=>hoaAt()==='inspect'&&G.area==='garden'&&!G.indoors&&!openingOn()&&!NIGHT1.on&&(HOA.off||G.clock>=7*60&&G.clock<20*60);
function hoaTick(dt){
  hoaLetterTick(); if(!hoaHere()){ HOA.off=null; return; } enemySheet('hoa');
  if(HOA.off){ const [tx,ty]=HOA.off[0]||[HOA.x,HOA.y], dx=tx-HOA.x, dy=ty-HOA.y, d=Math.hypot(dx,dy), st=0.075*dt; HOA.moving=true; HOA.face=dx>0; if(d<=st){ HOA.x=tx; HOA.y=ty; HOA.off.shift(); if(!HOA.off.length){ HOA.off=null; HOA.gone=true; } } else { HOA.x+=dx/d*st; HOA.y+=dy/d*st; } return; }
  if(G.scene!=='world') { HOA.moving=false; return; }
  if(beatN('hoa')>(G.story.hoaBeat||0)&&!story){ hoaBeaten(); return; }
  if(G.story.hoaSaw!==G.day&&Math.hypot(HOA.x-G.player.x,HOA.y-G.player.y)<190){ const n=G.story.hoaSaw; G.story.hoaSaw=G.day; if(!n) playStory(SAPW.first); }
  if(HOA.wait>0){ HOA.wait-=dt; HOA.moving=false; if(Math.hypot(HOA.x-G.player.x,HOA.y-G.player.y)<60) HOA.wait=Math.max(HOA.wait,800); return; }
  const [tx,ty]=HOA_SPOTS[HOA.i], dx=tx-HOA.x, dy=ty-HOA.y, d=Math.hypot(dx,dy), st=0.022*dt; HOA.moving=true; HOA.face=dx>0; if(d<=st){ HOA.x=tx; HOA.y=ty; HOA.i=(HOA.i+1)%HOA_SPOTS.length; HOA.wait=rnd(4000,8000); } else { HOA.x+=dx/d*st; HOA.y+=dy/d*st; } }
const nearHoa=(f=1)=>hoaHere()&&!HOA.off&&Math.hypot(G.player.x-HOA.x,G.player.y+9-HOA.y)<44*f;
const hoaSigns=()=>hoaAt()==='inspect'&&G.area==='garden'&&!G.indoors?HOA_SIGNS.slice(0,clamp(G.day-(G.story.hoaDay||G.day)+1,0,HOA_SIGNS.length)):[];
const nearHoaSign=(f=1)=>{ const L=hoaSigns(), i=L.findIndex(([x,y])=>Math.hypot(G.player.x-x,G.player.y+9-y)<24*f); return i<0?null:i; };
function hoaInteract(){
  if(nearHoa()){ const q=(G.day+(HOA.n=(HOA.n||0)))%SAPW.hello.length, sub=SAPW.subs[G.day%SAPW.subs.length]; HOA.n++; HOA.face=G.player.x>HOA.x; HOA.wait=2500; HOA.moving=false;
    playStory([{run:()=>{ G.player.dir=dirFromVec(HOA.x-G.player.x,HOA.y-G.player.y-9); G.player.moving=false; }},H_(SAPW.hello[q])].concat(partyLevel()<HOA_READY?[SAPW.early]:[],[{run:()=>askFolk(HOA_WHO,{title:SAPW.title,sub,
      answers:[{name:SAPW.stand,say:SAPW.fight.concat([{run:()=>{ G.scene='world'; enterBattle({species:'hoa',lv:HOA_LV,x:HOA.x,y:HOA.y,hp:pestStats('hoa',HOA_LV).hp}); }}])},{name:SAPW.leave,say:{run:()=>{}}}],none:{run:()=>{}}})}])); return true; }
  const i=nearHoaSign(); if(i!==null){ say(SAPW.signs[i%SAPW.signs.length]); sfxAt('talk_advance'); return true; }
  return false; }
function hoaBeaten(){ G.player.moving=false; HOA.face=G.player.x>HOA.x; HOA.gone=false;
  playStory([{wait:500}].concat(SAPW.beaten.slice(0,1),[{run:()=>{ HOA.off=[[300,392],[180,330],[24,318]]; }},{wait:500}],SAPW.beaten.slice(1),[{until:()=>!HOA.off||HOA.gone},{run:()=>{ G.story.hoa='done'; HOA.off=null; autoSave(); }},{wait:700}],SAPW.gone)); }
/* a laugh, a long way down */
function hoaGiggle(){ if(sfxAt('hoa_giggle')>0||!AC) return; const t0=AC.currentTime, f=AC.createBiquadFilter(), g0=AC.createGain(); f.type='lowpass'; f.frequency.value=950; g0.gain.value=0.5*volK('other'); f.connect(g0); g0.connect(AC.destination);
  [0,0.15,0.29,0.42,0.54,0.95,1.08,1.2].forEach((d,i)=>{ const o=AC.createOscillator(), g=AC.createGain(), t=t0+d, h=760-(i%5)*46+(i>4?60:0); o.type='triangle'; o.frequency.setValueAtTime(h*1.18,t); o.frequency.exponentialRampToValueAtTime(h*0.82,t+0.1);
    g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(0.34*(1-i*0.08),t+0.014); g.gain.exponentialRampToValueAtTime(0.0001,t+0.12); o.connect(g); g.connect(f); o.start(t); o.stop(t+0.14); }); }
/* among everyone in the garden */
function hoaEnts(cam){ const E=hoaSigns().map(([x,y],i)=>({y,o:'hoasign'+i,f:()=>drawHoaSign(b,x-cam.x,y-cam.y,placeKait(y),i)}));
  if(hoaHere()) E.push({y:HOA.y,o:'hoa',sh:c=>{ const x=HOA.x-cam.x, y=HOA.y-cam.y, s=placeKait(HOA.y); c.translate(x,y); c.scale(s,s); c.translate(-x,-y); pestShadow(c,'hoa',x,y,G.t,HOA.face,0,HOA.moving); },
    f:()=>{ const x=HOA.x-cam.x, y=HOA.y-cam.y, s=placeKait(HOA.y); b.save(); b.translate(x,y); b.scale(s,s); b.translate(-x,-y); drawPestWorld(b,'hoa',x,y,G.t,HOA.face,0,HOA.moving,false); b.restore(); }});
  return E; }
/* (like the ones on his own lawn: a round sign with a red rim, on a stick) */
function drawHoaSign(c,x,y,s,i){ c.save(); c.translate(x,y); c.rotate(((i*37)%7-3)*0.018); c.scale(s,s); if(!hlDrawing){ c.fillStyle='rgba(20,30,20,.25)'; c.beginPath(); c.ellipse(1,0,7,2.2,0,0,TAU); c.fill(); }
  c.lineJoin='round'; c.fillStyle='#7a5a3a'; c.strokeStyle='#2a1c14'; c.lineWidth=1; c.fillRect(-1.3,-17,2.6,17); c.strokeRect(-1.3,-17,2.6,17); c.beginPath(); c.arc(0,-22,7.6,0,TAU); c.fillStyle='#b8302c'; c.fill(); c.stroke(); c.beginPath(); c.arc(0,-22,5.5,0,TAU); c.fillStyle='#f6f0e2'; c.fill();
  c.strokeStyle='#5a4a44'; c.lineWidth=0.9; for(let k=-1;k<=1;k++){ c.beginPath(); c.moveTo(-3.2+Math.abs(k)*0.5,-22+k*2.1); c.lineTo(3.2-Math.abs(k)*(0.5+(i%3)*0.5),-22+k*2.1); c.stroke(); } c.restore(); }
function saplingTest(step){ if(!ALL_TEST&&!PARTY_TEST) return "Open the game with ?alltest first."; const S=G.story; G.scene='world'; story=null; G.area='garden'; G.indoors=false; G.clock=9*60; S.hoaBeat=beatN('hoa'); delete S.hoaSaw;
  if(step==='fall') return dizzyTest('night'); if(step==='letter'){ S.hoa='letter'; place(DIZ_STEPS.foot[0]-20,DIZ_STEPS.foot[1]+16,4); return "On the porch."; }
  if(step==='door'){ S.hoa='summons'; G.area='town'; placeImg('town'); place(HOA_DOOR.x+8,HOA_DOOR.y,0); return "At his door."; }
  if(step==='inspect'||step==='beaten'){ S.hoa='inspect'; S.hoaDay=G.day-3; if(step==='beaten') S.hoaBeat=-1; place(HOA.x+34,HOA.y+4,6); return "In the garden."; }
  return "Steps: fall, letter, door, inspect, beaten"; }
