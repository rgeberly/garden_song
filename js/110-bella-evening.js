/* ================================================================
   BELLA'S EVENING AT BAYSIDE PARK (the user's, Dec 26, 2026: "Bella as a joke. have a 'date' with Bella there, and for Bella's 'kiss' she licks
   Kaitlyn in the face"). A proper evening, done exactly the way Cap'n's and Doc's are, with a dog. It runs on 108-park-dates.js; Lil does the talking
   (W.by, ['Lil', words]). Five o'clock, home before dark: Lil drops her off and fetches her. The lamp -> the big oak or the sand -> the ball
   (bellaBall: three throws, the ball in the air is DATE.ball) -> the dock at sunset -> goodnight. It can't go badly, and it never counts against
   anybody's sweetheart (DATEC.Bella.joke). The keepsake's half a tennis ball. It can be done again after DATE_LATER days.
   Every word is in DATEW.Bella. To try it: ?alltest&bella, ?alltest&bella=ask|ball|dock, or bellaTest('ask'|'park'|'ball'|'dock').
   ================================================================ */
DATEW.Bella={ by:'Lil',
  morning:"And I've got a date at the park at five. With Bella.", soon:"It's nearly five. Bella will be at the park. She can't tell time, but she'll be there.",
  cal:d=>"Bayside Park with Bella "+(d==="today"||d==="tomorrow"?d:"on "+d)+", five o'clock.", map:"Bella, five o'clock",
  invite:[['K',"Bella? Do you want to go to the park?",'kaitlyn-warm-smile'],['C',"*freezes*",'bella-eureka'],['K',"The PARK, Bella.",'kaitlyn-grin'],['C',"*spins in a circle so fast that she falls over, and gets up as if that was the plan*",'bella-playful'],['Lil',"What did you say to her? ...You said the P word.",'lil-flustered'],['Lil',"Well, now you have to. That's the law.",'lil-friendly']],
  again:[['K',"Bella? Want to go to the p-",'kaitlyn-grin'],['C',"*is already sitting in the road, facing the park*",'bella-playful'],['Lil',"She heard the P. Oh, take her. Look at that face.",'lil-friendly']],
  when:"{day}, then. Five o'clock, under the lamp. I'll drop her off, and you have her home before dark.", other:"What do you mean, she's busy? She's a dog. ...Fine. {day}.",
  ask:["Five o'clock","{day}, at the park"], yes:"We'll be there", later:"Another day?", no:"Never mind",
  agreed:[['C',"*barks once. It's a yes.*",'bella-proud']],
  never:"*lies down flat in the road, as if somebody's let the air out*", wet:"With her fur? In THIS weather? Do you know what she smells like wet? Ask me when it's dry.",
  before:[["*has been sitting by the road since breakfast, looking toward the park*"],["*hears the word \"park\" in something you didn't say*"]],
  today:["*has had a bath. She smells like lavender, and she'll never forgive it.*"],
  letter:{from:"Bella",title:"Bella: tonight",text:["(There's one muddy paw print.)","(There's another one.)","(This corner's been chewed.)","P.S. She did all of this herself. I only held the paper. Five o'clock, under the lamp at Bayside Park. She can't tell time, so one of you has to.","Lil"]},
  ready:["An evening with Bella","She's already wagging."], go:"Let's go", wait:"One minute", waiting:"*sits. Stands. Sits. This is the longest minute of her life.*",
  meet:[['C',"*wags so hard that her back feet leave the ground*",'bella-playful']], meet2:[['C',"*has been waiting for you since the last time*",'bella-playful']],
  wear:{everyday:"*sniffs your flannel all over. She can tell you've been near a raccoon.*",nightbloom:"*sits up very straight. She hadn't known it was that kind of evening.*",sunday:"*puts one muddy paw on your nice dress. Then the other one.*",coat:"*climbs inside your coat. There's room.*"},
  shoes:[['K',"You look beautiful. Is that lavender?",'kaitlyn-warm-smile'],['C',"*sneezes*",'bella-snooty'],['K',"I thought we'd take a walk, watch the sunset, and I brought a ball.",'kaitlyn-bashful'],['C',"*stopped listening at \"ball\"*",'bella-eureka']],
  shoes2:[['K',"Same place? Same ball?",'kaitlyn-grin'],['C',"*She ate that ball. You both know it.*",'bella-snooty'],['K',"...I brought another ball.",'kaitlyn-side-eye']],
  where:["Where to first?","She'd like to go to all of it."], stops:{oak:"The big oak",sand:"The sand"},
  oak:{talk:[['C',"*There's ALWAYS a squirrel.*",'bella-proud']],q:["What's up there?","She's still staring into the tree."],a:[
    [2,"The squirrel",[['C',"*thumps her tail. Finally, somebody who sees it.*",'bella-playful']]],
    [1,"Nothing, Bella",[['C',"*looks at you with great pity*",'bella-snooty']]],
    [0,"Is it a cat?",[['C',"*growls, then checks behind you. Twice.*",'bella-jealous']]]]},
  sand:{talk:[['K',"What are you looking for?",'kaitlyn-questioning'],['C',"*digs faster*",'bella-playful']],q:["What's in the hole?","She's in it up to her shoulders."],a:[
    [2,"Help her dig",[['C',"*It's the best moment of her life.*",'bella-playful'],['K',"There's nothing in here, Bella.",'kaitlyn-big-smile'],['C',"*She knows. That isn't why you dig.*",'bella-proud']]],
    [1,"Treasure?",[['C',"*comes up with a bottle cap, and sets it on your boot. You're rich.*",'bella-proud']]],
    [0,"Fill it back in",[['C',"*sits down in the hole, so you can't*",'bella-snooty']]]]},
  squirrel:[['C',"*There's a squirrel.*",'bella-eureka']], squirrel2:[['K',"Bella, it's gone!",'kaitlyn-big-smile']], dig:[['C',"*digs*",'bella-playful']],
  on:[['K',"Okay. Ball?",'kaitlyn-grin'],['C',"*BALL.*",'bella-eureka']],
  ball:["The ball","She's ready. She's been ready since Tuesday."], throws:{near:"Throw it",far:"Throw it far",fake:"Pretend to throw it"},
  near:[[['C',"*brings it back. Won't let go of it. That's how the game works.*",'bella-proud']],[['C',"*brings back a stick. It's a better ball.*",'bella-proud'],['K',"That's a stick, Bella.",'kaitlyn-side-eye'],['C',"*looks at the stick. Looks at you. Disagrees.*",'bella-snooty']],[['C',"*stays right where she caught it, and gets to work*",'bella-playful']]],
  far:[[['K',"...Bella?",'kaitlyn-concerned'],['C',"*comes back with the ball, a leaf, and somebody's sock*",'bella-proud'],['K',"Whose sock is this?",'kaitlyn-amazed']],[['C',"*was gone a while. She's wet now. She won't say why.*",'bella-snooty']],[['C',"*brings it back very, very slowly, so that you know what it cost her*",'bella-puppy-eyes']]],
  fake:[[['C',"*runs. Stops. Looks back at you.*",'bella-puppy-eyes'],['K',"I'm sorry! I'm sorry. It's right here.",'kaitlyn-bashful']],[['C',"*doesn't move. That was beneath you.*",'bella-snooty']],[['C',"*pretends to run*",'bella-snooty'],['K',"...Okay, that's fair.",'kaitlyn-big-smile']]],
  ballEnd:[['K',"Can I have it back?",'kaitlyn-questioning'],['C',"*It's half a ball now. She's still deciding about the other half.*",'bella-playful']],
  dock:[['C',"*has seen the pelican*",'bella-jealous'],['C',"*The pelican has seen her.*",'bella-eureka']], brave:[['C',"*is protecting you, from back here*",'bella-puppy-eyes'],['K',"My hero.",'kaitlyn-warm-smile']],
  dock2:[['C',"*nods to the pelican. They've talked.*",'bella-snooty']], brave2:[['C',"*They have not talked.*",'bella-puppy-eyes']],
  sunset:[['K',"You know, you're the best listener in this whole town.",'kaitlyn-warm-smile'],['C',"*tilts her head*",'bella-playful'],['K',"I can tell you anything, and it never gets back to Lil.",'kaitlyn-bashful'],['C',"*tilts her head the other way. No promises.*",'bella-snooty']],
  happy:{talk:[['K',"Can I ask you something? A real one?",'kaitlyn-bashful'],['C',"*sits. She can be serious.*",'bella-proud']],q:["What will you ask her?","She's all ears. One's inside out."],a:[
    [2,"Are you happy?",[['C',"*thinks about it. There was a ball. There's a pelican, but it's over there. There's you.*",'bella-proud'],['C',"*thumps her tail till the whole dock shakes*",'bella-playful'],['K',"Yeah. Me too.",'kaitlyn-warm-smile']]],
    [1,"Are you Tricky Woo?",[['C',"*looks out at the water for a very long time*",'bella-snooty'],['K',"...I won't tell anybody.",'kaitlyn-side-eye']]],
    [0,"Who's a good girl?",[['C',"*It's a big question. She'd like to think that it's her.*",'bella-puppy-eyes'],['K',"It's you!",'kaitlyn-big-smile'],['C',"*falls over*",'bella-playful']]]]},
  bye:["The sun's going down","It's nearly too romantic."], ends:{night:"Goodnight, Bella",hug:"Rub her belly",kiss:"Ask to kiss her"},
  goodnight:[['K',"Goodnight, Bella.",'kaitlyn-warm-smile'],['C',"*would like it noted that she isn't tired*",'bella-puppy-eyes']],
  night:[['K',"Goodnight, Bella.",'kaitlyn-warm-smile'],['C',"*walks you to the end of the dock. Then she walks you back. She isn't done.*",'bella-puppy-eyes']],
  hug:[['C',"*falls over on her back, all four feet in the air*",'bella-playful'],['K',"Who's a good girl?",'kaitlyn-grin'],['C',"*She thinks it might be her. She'd like to hear it again.*",'bella-puppy-eyes'],['K',"YOU are!",'kaitlyn-big-smile']],
  kiss:[['K',"Bella? Can I k-",'kaitlyn-bashful']],
  kissed:[['K',"BLEGH! Bella! That was my whole face!",'kaitlyn-big-smile'],['C',"*licks her lips. No regrets.*",'bella-playful'],['K',"...Is that bait?",'kaitlyn-side-eye'],['C',"*It was under the bench.*",'bella-proud'],['K',"We're never telling anybody about this.",'kaitlyn-bashful'],['C',"*looks at the pelican. The pelican looks away.*",'bella-snooty']],
  gift:[['C',"*drops half a tennis ball on your boot*",'bella-proud'],['K',"This is half a ball.",'kaitlyn-questioning'],['Lil',"She ate the other half. That's how you know it's serious.",'lil-friendly']], got:"Got half a tennis ball! It's damp.",
  lil:[['Lil',"There's my girl! Did she behave herself?",'lil-friendly'],['K',"She was perfect.",'kaitlyn-warm-smile'],['Lil',"I was asking her.",'lil-friendly']], lilKiss:[['Lil',"...Why is your face wet?",'lil-flustered'],['K',"No reason.",'kaitlyn-bashful']],
  lilOff:[['Lil',"Say goodnight, Bella. We've got a big day tomorrow. I don't know with what.",'lil-friendly']],
  alone:k=>[...(k==='kiss'&&sweet()?[['K',"I'm not telling "+sweet()+" about this.",'kaitlyn-side-eye']]:[]),['K',"That's the best date I've ever been on.",'kaitlyn-big-smile'],['K',"...I should probably get out more.",'kaitlyn-side-eye']],
  missed:["*has decided to forgive you. It'll take one cookie. It'll take three.*"],
  after:{lovely:[["*has half a ball in her mouth. She'd like you to know that it's THE half a ball.*"],["*walks on your left now. That's your side.*"]]},
  about:{Lil:[['today',["Bella had a bath for this. I've got four new scratches.","You'd better show her a nice time."]],['after',["She came home smelling like low tide, and wouldn't tell me a thing.","I've never been so proud."]]],
    "Cap'n":[['mine',["Heard you kissed the dog.","...Me and a dog. I'm in good company."]]],Doc:[['mine',["I heard about you and Bella. I'm, um. I'm happy for you both.","Could you wash your face before you come in? I'm allergic. To, um. That."]]]},
  memory:["A Very Good Girl","An evening down at the bay with Bella"]
};
const BELLA_LAWN=[[690,546],[650,541]], BELLA_DOCK=[[384,338],[352,332]], LIL_COMES=[[600,334],[520,334],[440,332]];
DATEC.Bella={at:17*60,from:16*60+30,here:16*60+40,till:19*60,home:true,joke:true,spot:[812,340,4],hers:[848,344],cam:[830,316,1.25],art:'evening_bella',at2:[0.38,0.42],also:['bella-eureka','lil-friendly'],
  keep:'halfball',
  stops:{oak:{his:[[742,332],[690,290],[668,262]],hers:[[770,336],[712,300],[706,278]],cam:[640,214,1.1],first:n=>bellaOak(n)},sand:{cut:1,dir:6,his:[[700,336],[392,530]],hers:[[728,342],[424,500]],cam:[440,520,1.3],first:n=>[{run:()=>{ DATE.dig=G.t; OP.actors[n].dir=6; G.player.dir=5; }},{wait:900},...dateSays(n,DATEW.Bella.dig),{wait:900}]}},
  on:n=>bellaBall(n), memory:n=>{ const W=DATEW.Bella, D=datesS().Bella, S=W[D.stop]||W.oak, A=D.ans||[2,2]; return dateSays(n,[...W.meet,...W.shoes,...dateWent(S,A[0]),...W.on,...W.near[0],...W.near[1],...W.ballEnd,...W.dock,...W.brave,...W.sunset,...dateWent(W.happy,A[1]),...(D.end==='kiss'?[...W.kiss,...W.kissed]:D.end==='hug'?W.hug:W.night),...W.lil,...W.gift]); }};
const BSP=o=>({sp:2.6,...o});
/* three times round the tree, flat out */
const bellaOak=n=>{ const W=DATEW.Bella, ring=[[700,236],[676,150],[624,132],[566,150],[548,226],[600,276],[668,270]]; return [...dateSays(n,W.squirrel),opGo(n,[...ring,...ring,...ring],BSP({sp:3.2})),{run:()=>{ dogBark(1); }},{wait:1700},...dateSays(n,W.squirrel2),opDone(n),{run:()=>{ OP.actors[n].dir=7; G.player.dir=7; }},{wait:400}]; };
function dogBark(v){ if(!(sfxAt('bella_bark',v)>0)) blip(620,0.08,0.05,'square'); }
/* ---------- the ball ----------
   DATE.ball {f:[from],to,t0,ms,h} in the air, or {at:[x,y]} lying, or {held:1} in her mouth */
const bellaBall=n=>{ const W=DATEW.Bella; return [{fade:'out',ms:700},{run:()=>{ passTime(30); dateAt(n,BELLA_LAWN[1],BELLA_LAWN[0],6); OP.actors[n].dir=2; OP.cam={x:640,y:dateY(WIDE?588:566),tx:622,ty:dateY(WIDE?588:566)}; OP.z=OP.zTo=1.2; DATE.dig=0; DATE.ball=null; DATE.thrown=0; }},{wait:300},{fade:'in',ms:700},{wait:400},{run:()=>bellaAsk(n)}]; };
function bellaAsk(n){ const W=DATEW.Bella, i=DATE.thrown; if(i>=3){ playStory([...dateSays(n,W.ballEnd),{fade:'out',ms:800},{run:()=>bellaDock(n)}]); return; }
  askFolk(BELLA,{title:W.ball[0],sub:W.ball[1],answers:['near','far','fake'].map(k=>({name:W.throws[k],say:[{run:()=>bellaThrow(n,k)}]})),none:[{run:()=>bellaAsk(n)}]}); }
function bellaThrow(n,k){ const W=DATEW.Bella, i=DATE.thrown++, P=G.player, A=OP.actors[n], from=[P.x-6,P.y-30], to=k==='far'?[236,562]:[536+i*14,530+i*16], home=BELLA_LAWN[1], next=[{run:()=>bellaAsk(n)}];
  const back={run:()=>{ DATE.ball=null; }};
  if(k==='fake'){ const lines=dateSays(n,W.fake[i]); playStory(i===0?[{run:()=>{ dogBark(0.8); }},opGo(n,[[572,534]],BSP({dir:2})),opDone(n),{wait:500},...lines,opGo(n,[home],BSP({sp:1.4,dir:2})),opDone(n),...next]:[{wait:600},...lines,...next]); return; }
  sfxAt('fish_cast',0.5); DATE.ball={f:from,to,t0:G.t,ms:k==='far'?1300:850,h:k==='far'?120:70}; OP.actors[n].dir=6; P.dir=6;
  const mouth=!(k==='near'&&i===1), last=k==='near'&&i===2;
  playStory([{wait:120},opGo(n,k==='far'?[[540,545],[430,560],[330,572],[240,572]]:[[to[0]+4,to[1]+3]],BSP({sp:3,dir:2})),{run:()=>dogBark(0.8)},opDone(n),{run:()=>{ DATE.ball=mouth?{held:1}:{held:2}; }},{wait:k==='far'?1500:450},opGo(n,k==='far'?[[330,572],[430,560],[540,545],home]:last?[[to[0]+6,to[1]+4]]:[home],BSP({sp:k==='far'&&i===2?1.1:2.2,dir:2})),opDone(n),{wait:200},...dateSays(n,W[k][i]),...(last?[]:[back]),...next]); }
/* digging: the hole she's made, the heap behind her, and the sand going over her shoulder */
function digEnts(E,cam){ const A=OP.actors.Bella; if(!A||!DATE.dig) return; const t=G.t-DATE.dig, s=placeKait(A.y), k=clamp(t/2600,0.15,1), hx=A.x-13*s, hy=A.y+1; E.push({y:A.y-6,f:()=>{ const X=hx-cam.x, Y=hy-cam.y; b.fillStyle='#8a6038'; b.beginPath(); b.ellipse(X,Y,12*s*k,5*s*k,0,0,TAU); b.fill(); b.fillStyle='#4e3220'; b.beginPath(); b.ellipse(X+0.6*s,Y+1*s*k,9.4*s*k,3.6*s*k,0,0,TAU); b.fill(); const Z=A.x+17*s-cam.x; b.fillStyle='#e8c48e'; b.strokeStyle='#8a6038'; b.lineWidth=0.8*s; b.beginPath(); b.moveTo(Z-11*s*k,Y+2); b.quadraticCurveTo(Z-2*s,Y-13*s*k,Z+12*s*k,Y+2); b.closePath(); b.fill(); b.stroke(); }});
  if(story&&story.steps[story.i]&&DATE.dig>0) E.push({y:A.y+2,f:()=>{ for(let i=0;i<18;i++){ const q=((t+i*43)%780)/780, r=(i*37%11)/11, x=hx+(10+30*r)*q*s, y=hy-Math.sin(q*Math.PI)*(14+18*(i*53%11)/11)*s; b.globalAlpha=1-q*0.6; b.fillStyle=i%3?'#c0905a':'#7c5632'; const z=(1.5+r*1.3)*s; b.fillRect(x-cam.x,y-cam.y,z,z); } b.globalAlpha=1; }}); }
/* her mouth, px of her map sheet from her feet, by which way she faces (read off BELLA_MAP's frames, where her head keeps quite still) */
/* her stick is a picture (the user): [which, how far it's turned to lie level, how long] */
let BELLA_STICK=['the good stick',0.55,23];
const BELLA_MOUTH=[[0,-46],[22,-44],[33,-40],[22,-36],[-6,-37],[-22,-36],[-33,-40],[-22,-44]];
DUNG.bayside.ents=(was=>cam=>{ const E=was(cam); if(DATE.on==='Bella') digEnts(E,cam); const Q=DATE.on==='Bella'&&DATE.ball, A=Q&&OP.actors.Bella; if(!Q) return E; let x,y,h=0,foot; const s=placeKait(Q.held&&A?A.y:580)*1.0;
  if(Q.held&&A){ const d=(A.dir??2)&7, [mx,my]=BELLA_MOUTH[d], k=BELLA_K()*s; x=A.x+mx*k; y=A.y; h=-my*k-(Q.held===2?0:3*s); foot=A.y+(d===0||d===1||d===7?-1:1); }
  else { const t=clamp((G.t-Q.t0)/Q.ms,0,1); x=Q.f[0]+(Q.to[0]-Q.f[0])*t; y=Q.f[1]+30+(Q.to[1]-Q.f[1]-30)*t; h=30*(1-t)+Math.sin(t*Math.PI)*Q.h*(1-0*t); if(t>=1) h=Math.abs(Math.sin((G.t-Q.t0-Q.ms)/130))*9*Math.max(0,1-(G.t-Q.t0-Q.ms)/700); foot=y; }
  E.push({y:foot,f:()=>{ const X=x-cam.x, Y=y-cam.y; if(!Q.held){ b.fillStyle='rgba(20,24,40,.28)'; b.beginPath(); b.ellipse(X,Y,3.4*s,1.3*s,0,0,TAU); b.fill(); }
    if(Q.held===2){ const st=shopCut(BELLA_STICK[0]); if(st){ const q=Math.sin(((A.dir??2)&7)*Math.PI/4), L=BELLA_STICK[2]*s, z=L/Math.hypot(st.width,st.height); b.save(); b.translate(X+q*5.5*s,Y-h-0.2*s); if(q<-0.1) b.scale(-1,1); if(Math.abs(q)>0.9) b.scale(0.7,0.92); b.rotate(BELLA_STICK[1]); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(st,-st.width*z/2,-st.height*z/2,st.width*z,st.height*z); b.restore(); return; }
      b.save(); b.translate(X,Y-h); b.rotate(0.1); { const q=Math.sin(((A.dir??2)&7)*Math.PI/4); b.translate(q*5.5*s,0.6*s); if(Math.abs(q)>0.9) b.scale(0.62,0.9); }      /* (crosswise in her teeth: side on, seen a little end on) */ b.lineCap='round'; b.strokeStyle='#2c1c10'; b.lineWidth=3.4*s; b.beginPath(); b.moveTo(-11*s,0); b.lineTo(12*s,-1*s); b.moveTo(4*s,0); b.lineTo(8*s,-5*s); b.stroke(); b.strokeStyle='#9a6a3c'; b.lineWidth=1.8*s; b.stroke(); b.restore(); return; }
    b.fillStyle='#cfe03a'; b.strokeStyle='#26300e'; b.lineWidth=0.9*s; b.beginPath(); b.arc(X,Y-h-3*s,3.2*s,0,TAU); b.fill(); b.stroke(); b.strokeStyle='#f4f6da'; b.lineWidth=0.7*s; b.beginPath(); b.arc(X-2.6*s,Y-h-3*s,2.6*s,-0.9,0.9); b.stroke(); }}); return E; })(DUNG.bayside.ents);

/* ---------- the dock, at sunset, and Lil ---------- */
function bellaDock(n){ const W=DATEW.Bella, two=DATE.two, P=G.player; DATE.ball=null; G.clock=Math.max(G.clock,Math.min(sunsetHour()*60-20,19*60+20)); dateAt(n,BELLA_DOCK[1],BELLA_DOCK[0],0); OP.cam={x:380,y:dateY(300),tx:352,ty:dateY(292)}; OP.z=OP.zTo=1.25; folkSheet(FOLK_BY_NAME.Lil.art);
  playStory([{fade:'out',ms:1},{wait:400},{fade:'in',ms:1000},{wait:500},dateFace(n,7,7),...dateSays(n,two?W.dock2:W.dock),{run:()=>pelicanDo('wings')},{wait:500},{run:()=>dogBark(0.7)},opGo(n,[[372,346],[412,340]],BSP({dir:6})),opDone(n),{wait:300},...dateSays(n,two?W.brave2:W.brave),{wait:300},opGo('K',[[380,332]],{dir:0,sp:0.5}),opGo(n,[[412,334]],{dir:0,sp:0.8}),opDone(),{wait:500},...dateSays(n,W.sunset),dateFace(n,6,2),...dateQ(n,W.happy,()=>[{wait:300},{run:()=>bellaBye(n)}])]); }
function bellaBye(n){ const W=DATEW.Bella; askFolk(BELLA,{title:W.bye[0],sub:W.bye[1],answers:['night','hug','kiss'].map(k=>({name:W.ends[k],say:[{run:()=>bellaEnd(n,k)}]})),none:[{run:()=>bellaBye(n)}]}); }
function bellaEnd(n,k){ const W=DATEW.Bella, D=dateOf(n), had=G.goods.halfball>0, paint=[{run:()=>{ DATE.picTo=1; }},{wait:250},{run:()=>lickSound()},{until:()=>DATE.pic>=1||story.t>4000},{wait:3200},{run:()=>{ DATE.picTo=0; pelicanDo('head'); }},{until:()=>DATE.pic<=0||story.t>4000},{wait:300}];
  playStory([...(k==='kiss'?[...dateSays(n,W.kiss),...paint,...dateSays(n,W.kissed)]:dateSays(n,k==='hug'?W.hug:W.night)),{run:()=>{ opPut('Lil',LIL_COMES[0][0],LIL_COMES[0][1],6,{fade:1,act:null,seated:false,umbrella:false}); dateCam(430,300,1.15); }},opGo('Lil',LIL_COMES.slice(1),{dir:6,sp:1.3}),opDone('Lil'),dateFace(n,2,2),
    ...dateSays(n,W.lil),...(k==='kiss'?dateSays(n,W.lilKiss):[]),...(had?[]:[...dateSays(n,W.gift),{run:()=>{ G.goods.halfball=1; }},{popup:W.got,item:{good:'halfball'}}]),...dateSays(n,W.lilOff),...(k==='night'?[]:dateSays(n,W.goodnight)),
    opGo('Lil',[[520,334],[600,336],[720,338]],{sp:1.1}),{wait:350},opGo(n,[[440,336],[520,338],[600,340],[720,342]],{sp:1.15}),{wait:2100},...dateSays(n,W.alone(k)),
    {run:()=>{ D.st='done'; D.n=(D.n||0)+1; D.day=G.day; D.best=D.last='lovely'; if(k==='kiss'||D.end!=='kiss') D.end=k; D.stop=DATE.stop||'oak'; D.ans=DATE.ans.slice(); }},...dateRate(n,DATE.ans.every(p=>p===2)?'lovely':DATE.ans.some(p=>p)?'nice':'poor'),{run:()=>{ DATE.ball=null; dateOver(); autoSave(); }}]); }
/* a big wet one (a recording if there is one) */
function lickSound(){ if(sfxAt('bella_lick')>0) return; if(!AC) return; const t=AC.currentTime+0.35; for(let i=0;i<2;i++){ const n=AC.createBufferSource(), L=AC.sampleRate*0.32|0, B=AC.createBuffer(1,L,AC.sampleRate), D=B.getChannelData(0); for(let j=0;j<L;j++) D[j]=(Math.random()*2-1)*Math.sin(j/L*Math.PI); n.buffer=B; const f=AC.createBiquadFilter(), g=AC.createGain(); f.type='bandpass'; f.Q.value=4; f.frequency.setValueAtTime(420,t+i*0.55); f.frequency.exponentialRampToValueAtTime(1900,t+i*0.55+0.28); g.gain.value=0.5; n.connect(f); f.connect(g); g.connect(fxOut()); n.start(t+i*0.55); } }

GOODS.halfball={name:"Half a Tennis Ball",value:0,kind:'quest',col:'#b8cc34',noGift:true,flavor:"Bella has the other half. Not on her. In her."};
KEEPSAKES.push('halfball');
dateMore('Bella');

/* ---------- trying it ---------- */
function bellaTest(what='park',pts){ if(!ALL_TEST&&!PARTY_TEST) return "Open the game with ?alltest first."; const n='Bella'; if(what==='ask'){ dateOver(); story=null; ask=null; B=null; addHeartsTo5(n); (G.story.met||(G.story.met={}))[n]=1; G.story.met.Lil=1; delete datesS()[n]; G.clock=11*60; G.day=dateNext(G.day)-1||G.day; G.scene='world'; goTo('town'); return "Bella's with Lil, at the stall."; }
  delete G.goods.halfball; dateTest('lamp',n,pts); if(what==='park') return "Bella's under the lamp.";
  const iv=setInterval(()=>{ if(G.scene!=='world'||FT||G.area!=='bayside') return; clearInterval(iv); dateStart(n,2); story=null; DATE.stop='oak'; DATE.ans=[2]; if(what==='ball') playStory(bellaBall(n)); else bellaDock(n); },120); return "..."; }
{ const q=/[?&]bella(?:=(\w+))?(?:&|$)/.exec(location.search); if(q){ const iv=setInterval(()=>{ try{ if(typeof G!=='undefined'&&G&&G.scene==='world'&&!B&&!story&&assetsReady>=5&&areaReady()&&!openingOn()){ clearInterval(iv); const s=bellaTest(q[1]||'park'); setTimeout(()=>{ say(s); G.msgT=9000; },1200); } }catch(e){} },500); } }
