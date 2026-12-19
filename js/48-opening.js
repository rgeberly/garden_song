/* ================================================================
   THE OPENING: "Sunshine's Letter" (Dec 18, 2026)
   From drafts/opening-story-draft.md and section 1 of drafts/world-expansion-draft.md. A new game starts here.
   Every word said in it is in OPW, just below: edit them freely. A line is K('expression',"words") for Kaitlyn (her
   expressions: amazed, angry, bashful, battle-shout, big-smile, coffee, concerned, crying, determined, furious, grin,
   in-love, incantation, questioning, sad, side-eye, warm-smile) or N("Name","words") for one of the townsfolk.

   The stages (G.story.op, saved, so a game closed partway starts again at the stage it was in):
     garden   she walks in with her duffel bag; the garden's withered; thunder, then rain
     door     (she's yours to move: up to the house's door)
     letter   inside: the first half of the letter
     run      (yours again, running through the rain: doors that only knock, nothing to say where to go; the church
              square, west of town, is where it goes on)
     square   the mourners outside the church
     funeral  the graveyard: each says something at the grave and leaves
     grave    alone, the rain stopped, fog: the rest of the letter, then Sunshine's Song (the rhythm game; it can't be
              failed, and NECKLACE_ACC or better finds her necklace)
     after    sunbeams, and the Heartwood's seed
     walk     (yours: the walk home, the hummed song playing)
     home     the garden alive again; then the game goes on as it always did, and she plants the seed (44-trees.js)
   While it lasts (openingOn) there's no clock, no pests, no townsfolk but those in the scene, and no music but its own.
   To look at it: ?opening in the address (nothing is saved), then New Game; ?opening=funeral (or any stage above)
   starts there.
   ================================================================ */
const K=(face,text)=>({say:'kaitlyn',face:'kaitlyn-'+face,text});
const N=(name,text,more)=>{ const F=FOLK_BY_NAME[name]; return {say:'npc',who:F?F.obj:{name},face:F&&F.art.replace(/[^a-z]/g,'')+'-sad',text,...more}; };      /* (their sad face, once it's drawn: portrait sad.png in their folder; their usual one till then) */
const BELLA_SAYS=text=>({say:'npc',who:BELLA,text});
const OPW={
  arrive:[K('big-smile',"Grandma! I'm home! Well, here at your home."),
    K('big-smile',"Two bachelor's degrees, Grandma. TWO. Music Performance AND Wildlife Rehabilitation. You said nobody would ever need both. Well, here I am, and I needed both!")],
  looks:[K('concerned',"...Grandma? Your garden..."),
    K('concerned',"You'd never let it get like this. Not in a million years.")],
  ring:[K('questioning',"There used to be a tree right there. A huge one. ...Where did it go?")],
  rain:[K('sad',"Where are the frogs? There were always frogs.")],
  notYet:[K('concerned',"(I should find Grandma first.)")],                  /* (trying to leave before she's been in the house) */
  envelope:[K('questioning',"\"For my Kaitlyn\"...?")],
  letter1:["My sweet Kaitlyn,",
    "If you're reading this, you made it home, and I'm so proud of you I could bust. A double major! I still don't know what one of those is, but I told everyone at church anyway.",
    "I haven't been honest with you, sweetheart, and I'm sorry. I've been feeling poorly since this fall. Worse than I let on in my letters. I didn't want you worrying over your old grandma while you were finishing your studies. You'd have come running, and you needed to finish.",
    "Doc says it's nothing he's ever seen before. He's running his tests. By the time you get this, I might already be over at the clinic, so don't fret if the house is empty..."],
  clinic:[K('concerned',"The clinic..."),
    K('crying',"Grandma, why didn't you TELL me?")],
  back:[K('determined',"(The clinic's at the west end of town. Past the fountain, near the church.)")],      /* (trying to go back to the house, or any other way) */
  no:[K('amazed',"...No."),K('crying',"No, no, no...")],
  lil:[N('Lil',"Oh... oh, honey. You must be Kaitlyn. She talked about you constantly. Like, *constantly*."),
    K('crying',"Is that... is she...?"),
    N('Lil',"I'm so sorry. She passed yesterday morning. Peacefully, Doc says. In her sleep.")],
  doc:[N('Doc',"I'm... I'm Doctor Mick Sleepy. I was looking after her. I want you to know I tried everything. Every scan. Every test. Twice."),
    N('Doc',"I've never seen anything like it. It was like something was just... draining the light out of her, a little more every day. Nothing showed up. Her scans just...went dark. To nothing. I'm sorry. I'm so sorry."),
    K('crying',"She said you were running tests. She said... she said not to fret."),
    N('Lil',"That sounds like her. Come on. Walk with us. She'd want you there.")],
  service:[N('Sister Colette',"We're here to say goodbye to Sunshine. Our Sunshine. I don't think there's a soul in Sweetbay she didn't feed, fix, or scold at least once."),
    N('Sister Colette',"She used to say the world's got enough gloom in it already, so you'd best bring your own light. She brought plenty. Let's each take a moment.")],
  /* (who steps up to the grave, in this order, and what they say: a list for more than one line) */
  goodbyes:[
    ['Gerald',[N('Gerald',"Forty years we traded seeds over that fence. She'd never take my advice. She'd just grow it better and bring me one."),
               N('Gerald',"(He takes off his hat, and sets a single tulip down.)")]],
    ['Chason',[N('Chason',"She came by the bistro every Sunday. Ordered the same thing. Told me I needed to eat more vegetables. *Me.* ...She was right, too. She always was.")]],
    ['Ginger',[N('Ginger',"She hummed in my shop every single time she came in. Same little tune. I never did find out what it was called.")]],
    ["Cap'n",[N("Cap'n","She had a great laugh, your grandma. Loud. Scared the fish. But she was aight. I even wore my nice flip-flops. Only pair I've got. ...She'd have laughed at that.")]],
    ['Phil',[N('Phil',"She never once paid for a drink. Never once ordered one, either. Just came in to make sure we were all behaving.")]],
    ['Doc',[N('Doc',"I'll keep looking. Whatever it was. I won't stop looking.")]],
    ['Lil',[N('Lil',"She sold me half the stuff on my shelves, you know. Then bought it back. Twice."),
            BELLA_SAYS("*whimpers*"),
            N('Lil',"(quietly) Bella, come on, sweetie. Let's give her some time.")]],
    ['Ruby',[N('Ruby',"She was my very first customer. Bought the loudest scarf in the shop, and wore it to pull weeds."),
             N('Ruby',"I did her hair this morning, honey. She looks beautiful.")]],
    ['Scooter',[N('Scooter',"...she might as well've been my grandma too. Aww, shit...it's not gonna be the same around town without ol' MeeMaw.")]]],
  colette:[N('Sister Colette',"Take all the time you need, Kaitlyn.")],
  alone:[K('crying',"I'm sorry I wasn't here, Grandma."),
    K('crying',"I was so busy being proud of myself. I should have called more. I should have known something was wrong."),
    K('sad',"...You'd tell me to stop that. \"No moping in the garden, the plants can hear you.\""),
    K('sad',"I never finished reading it.")],
  letter2:["...and if I'm not at the clinic, well. Then I guess I've gone on ahead, and I'm sorry I couldn't wait for you. I tried, sweetheart. I did.",
    "Now listen to me. There's something wrong in this valley. I've felt it coming for a few years now. The pests get bolder every spring. The garden fights me harder every season. Folks in town feel it too, even if they'd never say so. Something dark is creeping in where it doesn't belong.",
    "I think the village could use your help. And I think you're exactly what it needs: someone with a song in her heart, and a soft spot for every critter that crawls, swims, or flies. (See? I knew those two degrees would come in handy together.)",
    "The farm is yours now. All of it, the house, the garden, the frogs, and whatever's been eating my tomatoes. Take good care of it, and let it take care of you.",
    "And Kaitlyn, whatever comes...always spread a little sunshine where you go.",
    "All my love, forever and ever,",
    "Grandma Sunshine"],
  flute:[K('crying',"\"Always spread a little sunshine where you go.\""),
    K('sad',"You used to hum me a song. When I couldn't sleep. When I skinned my knee. When the thunder was too loud."),
    K('determined',"I never got a chance to play it for you. It was gonna be a little surprise. Well...here it is. Forgive me if it's not my best--it's been a rough day.")],
  beams:[K('amazed',"...Oh."),K('warm-smile',"Was that you, Grandma?")],
  necklace:[K('questioning',"What's this? Grandma's necklace, out here?")],
  seed:[K('questioning',"Something's shining..."),K('amazed',"A seed? It's... warm.")],
  promise:[K('determined',"Okay. Okay. I'll take care of it. The farm, the village, all of it. I promise."),
    K('warm-smile',"I'll spread a little sunshine.")],
  homeFirst:[K('warm-smile',"(Home first.)")],                               /* (any other way, on the walk home) */
  revived:[K('amazed',"The garden...!")],
  frog:[K('big-smile',"Hi little buddy! I missed you too.")],
  where:[K('determined',"(That seed... I think I know just where it goes.)")],
  /* the first talk with someone after the opening, instead of their usual hello, for those she spoke with that day */
  again:{
    'Lil':["Hey, hon. You came out. Good. Don't tell me how you're doing, you'll cry and then I'll cry, and I just put on mascara.",
      "I'm Lil, if it didn't stick. This is Raisin Brands. Everything has a place, and I know where every place is. Buy, sell, browse. Just don't rearrange."],
    'Doc':["Oh. Kaitlyn. Hi. I, um. I'm glad you came.","I'm still looking. At her scans. I look every night. ...I'm a better doctor than that day made me look. If anything hurts, come and see me. Even if it doesn't."]},
  tomatoes:[K('determined',"Alright, Grandma. Let's see what's been eating your tomatoes.")],      /* (once she's planted it) */
};
/* Visiting the grave, any time after: a line of the day from those that fit (if), then she can play the song again */
const GRAVE_LINES=[
  {t:"(Here lies Sunshine. She brought her own light.)"},
  {t:"The garden's blooming, Grandma. Your roses came back first.",if:()=>season()==='spring'},
  {t:"It's hot out, Grandma. You'd be in the pool by now, telling me to put my hat on.",if:()=>season()==='summer'},
  {t:"The leaves are turning. I saved you a good one.",if:()=>season()==='fall'},
  {t:"It's cold today. I brushed the snow off for you.",if:()=>season()==='winter'},
  {t:"I took in a snake. You'd have chased her out with a broom. She's sweet, I promise.",if:()=>G.story.ivy==='joined'},
  {t:"There's a bird living in your fireplace now. Long story.",if:()=>G.story.tiny==='joined'},
  {t:"The Heartwood's growing, Grandma. Gerald says you'd be pleased.",if:()=>hwPlanted()&&heartwoodStage()>0},
  {t:"I won at the festival! First place! You'd have been so loud about it.",if:()=>Object.values(G.fest||{}).some(p=>p&&p.place===1)},
];
const NECKLACE_ACC=0.95;

/* ---------- how far along it is ---------- */
const OPEN_TEST=location.search.match(/[?&]opening\b(?:=(\w+))?/);
const openingOn=()=>!!(G.story&&G.story.op), opIs=(...L)=>openingOn()&&L.includes(G.story.op);
/* who's in the scene, who's walking where, and the look of it (none of it saved: each stage sets its own) */
const OP={actors:{},mv:[],cam:null,beam:0,beamTo:0,seed:0,envelope:false,frog:null,wet:0,mus:1,musTo:1,musMs:2600};
const opWithered=()=>openingOn()&&!opIs('home');
const opWx=()=>!openingOn()?(G.story&&G.story.opDay===G.day?'sunny':null):opIs('garden')?(OP.rain?'rain':'cloudy'):opIs('door','letter','run','square','funeral')?(OP.dry?'fog':'rain'):opIs('grave')?'fog':'sunny';   /* (and fair weather the rest of that first day) */
/* the rain comes on over RAIN_IN ms (OP.wet: opTick), from the cloudy sky before it; and the music's own level meanwhile (OP.mus, toward
   OP.musTo over OP.musMs), for a tune to fade right out before the next fades in */
const RAIN_IN=3200; let opWxO=null;
function opWxNow(){ if(!opIs('garden')||!OP.rain||OP.wet>=1) return null; const k=OP.wet, C=WX_KINDS.cloudy, R=WX_KINDS.rain;
  return opWxO=Object.assign(opWxO||{...R},{rain:Math.max(0.001,k*k),grey:C.grey+(R.grey-C.grey)*k,sun:C.sun+(R.sun-C.sun)*k}); }
const opMusicK=()=>OP.mus;
const opDuffel=()=>opIs('garden','door'), opRun=()=>opIs('run');
const opMusic=()=>opIs('after','walk')?'sunshine_hum':opIs('home')?'spring_garden':null;
const opQuiet=()=>openingOn()&&!opIs('after','walk','home');           /* (no birds or frogs: just the rain) */
if(typeof ASSET_MUS!=='undefined') ASSET_MUS.sunshine_hum='assets/audio/music_sunshine_hum.m4a';
function opStage(s){ G.story.op=s; OP.rain=false; OP.wet=0; OP.dry=false; G.clock={garden:9.5*60,door:9.5*60,letter:9.6*60,run:9.7*60,square:10*60,funeral:10.5*60,grave:11*60,after:11.2*60,walk:11.2*60,home:11.5*60}[s]; }
/* a brand-new game (beginSlot, 13-main.js), or ?opening */
function openingNew(){
  if(NO_SAVE&&!OPEN_TEST) return;
  opStage(OPEN_TEST&&OPEN_TEST[1]||'garden'); G.story.opened=false; delete G.goods.hwseed; G.hw.planted=false; delete G.hw.shown;
  OP.ask=!OPEN_TEST&&typeof SLOTS!=='undefined'&&SLOTS.some(Boolean); IMG_DUFFEL.src||(IMG_DUFFEL.src=DUFFEL_META.img);
  if(opIs('home')) G.goods.hwseed=1;
}
/* the game's on screen: play the stage it's at (startGame, 06-overworld.js) */
function openingStart(){
  G.daily.rained=G.day; G.pests=[]; opClear(); if(opDuffel()) IMG_DUFFEL.src||(IMG_DUFFEL.src=DUFFEL_META.img);
  if(opIs('door')) opStage('garden');
  const go=()=>({garden:opGarden,letter:opLetter,run:opRunOut,square:opSquare,funeral:opFuneral,grave:opGrave,after:()=>opAfter(G.story.opAcc||0),walk:opWalk,home:opHome}[G.story.op]||opGarden)();
  if(OP.ask){ OP.ask=false; opAt('garden','town');       /* (someone who's played before can skip it) */
    askFolk(null,{title:"A new beginning",sub:"You've played before. See the opening again?",answers:[{name:"Yes, from the start",say:{run:go}},{name:"Skip to the garden",say:{run:opSkip}}],none:{run:go}}); return; }
  go();
}
function opSkip(){ OP.mus=OP.musTo=1; G.story.op=null; G.story.opened=true; G.goods.hwseed=1; G.clock=6*60; opClear(); place(GARDEN.wake.x,GARDEN.wake.y,0); G.scene='world'; autoSave(); }
function opClear(){ OP.actors={}; OP.mv=[]; OP.cam=null; OP.beam=OP.beamTo=0; OP.seed=0; OP.envelope=false; OP.frog=null; }
/* into an area, as if by its way from another */
function opAt(area,from){ G.area=area; G.indoors=false; G.swim=false; placeImg(area); const z=zoneArrival(area,from), a=z?{x:z.x,y:z.y-9,dir:z.dir}:PLACES[area].arrive[from]||Object.values(PLACES[area].arrive)[0]; place(a.x,a.y,a.dir); exitArmed=false; }

/* ---------- moving people about ----------
   opGo(who,path,{sp,run}): a step that sets someone off ('K' for her) along points, and opDone(who...): one that waits till
   they're there. opPut: they stand somewhere, facing dir. Places' own px, their feet (hers as G.player's). */
const opPut=(name,x,y,dir=4,more)=>{ OP.actors[name]=Object.assign(OP.actors[name]||{},{x,y,dir,moving:false,walkD:0,umbrella:!!(wx().rain)&&name!=='Bella'},more); };
const opGo=(who,path,o={})=>({run:()=>{ OP.mv=OP.mv.filter(v=>v.who!==who); OP.mv.push({who,path:path.map(p=>p.slice()),...o}); }});
const opDone=(...who)=>({until:()=>!OP.mv.some(v=>!who.length||who.includes(v.who))});
/* (black till the place, everyone in it and their faces have loaded, or it's been long enough) */
const opReady={until:()=>areaReady()&&Object.keys(OP.actors).map(n=>n==='Bella'||!!folkSheet(FOLK_BY_NAME[n].art)&&!!portraitImg(n.toLowerCase())).every(Boolean)||story.t>12000};
const opFace=dir=>({run:()=>{ G.player.dir=dir; G.player.moving=false; }});
const opLook=(x,y)=>({run:()=>{ const c=OP.cam||{x:G.player.x,y:G.player.y}; OP.cam={x:c.x,y:c.y,tx:x,ty:y}; }}), opLookBack={run:()=>{ if(OP.cam) OP.cam.back=true; }};
const opCam=()=>OP.cam;
function opTick(dt){
  if(OP.mus!==OP.musTo){ const d=dt/OP.musMs; OP.mus=OP.mus<OP.musTo?Math.min(OP.musTo,OP.mus+d):Math.max(OP.musTo,OP.mus-d); }
  if(!openingOn()){ OP.musTo=1; return; }          /* (another game loaded partway through a fade: its music comes back up) */
  if(OP.rain&&OP.wet<1) OP.wet=Math.min(1,OP.wet+dt/RAIN_IN);
  const P=G.player;
  for(const v of OP.mv.slice()){ const me=v.who==='K', o=me?P:OP.actors[v.who]; if(!o){ OP.mv.splice(OP.mv.indexOf(v),1); continue; }
    if(v.wait>0){ v.wait-=dt; continue; }
    const base=me?WALK_SPEED*(G.indoors?houseKait():placePace())*(v.run?2:1):FOLK_WALK*(v.sp||1); let st=base*dt;
    while(v.path.length&&st>0){ const [tx,ty]=v.path[0], dx=tx-o.x, dy=ty-o.y, d=Math.hypot(dx,dy); if(d>0.5) o.dir=dirFromVec(dx,dy);
      if(d<=st){ o.x=tx; o.y=ty; st-=d; v.path.shift(); } else { o.x+=dx/d*st; o.y+=dy/d*st; st=0; } }
    if(!me) o.walkD=(o.walkD||0)+base*dt; if(v.who==='Bella') o.face=o.dir>=1&&o.dir<=3;
    if(me){ P.running=!!v.run&&!duffelOn(); const was=P.walkT, q=v.run?2:1; P.walkT+=dt*q; P.animT=P.walkT; const e=P.running&&runReady?RUN_CYCLE/4:STEP_MS; if(Math.floor(P.walkT/e)>Math.floor(was/e)) footstep(); }
    o.moving=true;
    if(!v.path.length){ o.moving=false; if(me){ P.walkT=0; P.running=false; } if(v.dir!==undefined) o.dir=v.dir; if(v.leave) delete OP.actors[v.who]; OP.mv.splice(OP.mv.indexOf(v),1); } }
  if(G.scene==='story'&&!OP.mv.some(v=>v.who==='K')){ P.moving=false; P.idleT=(P.idleT||0)+dt; P.animT=P.idleT; }
  const C=OP.cam; if(C){ if(C.back){ C.tx=P.x; C.ty=P.y; } const k=1-Math.exp(-dt/520); C.x+=(C.tx-C.x)*k; C.y+=(C.ty-C.y)*k; if(C.back&&Math.hypot(C.tx-C.x,C.ty-C.y)<1) OP.cam=null; }
  OP.beam+=(OP.beamTo-OP.beam)*(1-Math.exp(-dt/1400));
  if(OP.frog){ const f=OP.frog; f.t+=dt; const H=f.hops, i=Math.min(H.length-2,Math.floor(f.t/620)), k=clamp((f.t-i*620)/380,0,1); f.x=H[i][0]+(H[i+1][0]-H[i][0])*k; f.y=H[i][1]+(H[i+1][1]-H[i][1])*k; f.lift=16*4*k*(1-k); }
}
/* who's here, instead of the townsfolk's usual day (folkHere, 33-folk.js) */
function opFolk(){
  return Object.entries(OP.actors).map(([n,a])=>n==='Bella'?Object.assign(BELLA,{waiting:null,pose:null,...a}):Object.assign(FOLK_BY_NAME[n].obj,{shop:undefined,reach:undefined,sleepy:false,busk:false,run:false},a)); }

/* ---------- what she can do meanwhile ---------- */
/* A (interact, 06-overworld.js): just the house's door, and doors in town that only knock */
function opInteract(){
  if(opIs('door')&&G.area==='garden'&&nearDoor()){ opStage('letter'); opLetter(); }
  else if(opIs('run')&&(G.area==='garden'?nearDoor():nearTownDoor())){ if(G.area==='garden') playStory(OPW.back.slice()); else sfx('knock_on_door'); }
}
const opLabel=()=>opIs('door')&&G.area==='garden'&&nearDoor(PROMPT_REACH)?"Go inside":null;
/* a way out walked onto (goTo, 17-places.js): true if it isn't hers to take now, or a scene starts there instead */
function opExit(to){
  const no=L=>{ exitArmed=false; playStory(L.slice()); return true; };
  if(opIs('door')) return no(OPW.notYet);
  if(opIs('run')){ if(to==='square'){ opStage('square'); opSquare(); return true; } return to==='town'&&G.area==='garden'?false:no(OPW.back); }
  if(opIs('walk')){ if(to==='garden'){ opHome(); return true; } return ['graveyard>square','square>town'].includes(G.area+'>'+to)?false:no(OPW.homeFirst); }
  return true;
}

/* ---------- the letter ----------
   A step {letter:{lines,first}}: a sheet of paper over the view with Grandma's hand on it, a page at a time (A turns it) */
const LETTER_FONT="'Segoe Script','Bradley Hand','Snell Roundhand','Dancing Script','Apple Chancery',cursive", LETTER_PX=15.5, LETTER_LH=23, LETTER_W=268, LETTER_ROWS=()=>Math.max(8,Math.floor((Math.min(VIEW_H,430)-110)/LETTER_LH));
/* how fast the words come, at about the pace a grandmother would read them aloud (ms: before the first, each word and each letter
   in it, and the breath after a comma, a sentence and a paragraph); a tap shows the rest of the page, another turns it */
const LETTER_PACE={first:500,word:105,letter:48,comma:240,stop:620,para:700,fade:420};
function letterPages(paras){
  const out=[]; m.save(); m.setTransform(1,0,0,1,0,0); m.font=LETTER_PX*4+'px '+LETTER_FONT; const wide=t=>m.measureText(t).width/4; let page=[];
  const N0=LETTER_ROWS(), push=()=>{ if(page.length) out.push(page); page=[]; };
  paras.forEach((p,i)=>{ const L=[]; let ln='';
    p.split(' ').forEach(w=>{ const t=ln?ln+' '+w:w; if(wide(t)>LETTER_W&&ln){ L.push(ln); ln=w; } else ln=t; }); if(ln) L.push(ln);
    if(page.length&&(N0-page.length<4||L.length<3&&page.length+L.length+1>N0)) push(); else if(page.length) page.push('');      /* (a paragraph runs on to the next page, but not for a line or two) */
    L.forEach(x=>{ if(page.length>=N0) push(); page.push(x); }); });
  push();
  const pages=out.map((lines,i)=>{ let t=LETTER_PACE.first; const words=[];
    lines.forEach((ln,r)=>{ let x=0; if(!ln){ t+=LETTER_PACE.para; return; }
      ln.split(' ').forEach(w=>{ words.push({w,x,r,at:t}); x+=wide(w+' '); const n=w.replace(/[^a-z0-9]/gi,'').length;
        t+=LETTER_PACE.word+n*LETTER_PACE.letter+(/[.!?]["')]*$/.test(w)?LETTER_PACE.stop:/[,;:]["')]*$/.test(w)?LETTER_PACE.comma:0); }); });
    return {letter:{lines,words,end:t,last:i===out.length-1}}; });
  m.restore(); return pages;
}
function drawLetter(D){
  const t=story.t, a=Math.min(1,t/320), rows=LETTER_ROWS(), w=LETTER_W+52, h=rows*LETTER_LH+58, x=(LW-w)/2, y=Math.max(8,(VIEW_H-h)/2)+(1-a)*10;
  wipeBuf(); scrim(0.42); blit();
  m.save(); m.scale(SC,SC); m.globalAlpha=a; m.translate(x+w/2,y+h/2); m.rotate(-0.012); m.translate(-w/2,-h/2);
  m.save(); m.shadowColor='rgba(0,0,0,.55)'; m.shadowBlur=18*SC; m.shadowOffsetY=5*SC; const g=m.createLinearGradient(0,0,w,h); g.addColorStop(0,'#fbf3dc'); g.addColorStop(0.55,'#f4e7c4'); g.addColorStop(1,'#e6d3a6');
  m.fillStyle=g; m.beginPath(); m.moveTo(3,1); m.lineTo(w-2,3); m.lineTo(w,h-3); m.lineTo(w*0.5,h); m.lineTo(1,h-2); m.closePath(); m.fill(); m.restore();
  m.strokeStyle='rgba(120,88,40,.35)'; m.lineWidth=0.8; m.stroke();
  m.strokeStyle='rgba(150,120,70,.13)'; m.lineWidth=1; for(const q of [1/3,2/3]){ m.beginPath(); m.moveTo(6,h*q); m.lineTo(w-6,h*q+1); m.stroke(); }          /* (its folds) */
  m.fillStyle='#3b2a52'; m.font=LETTER_PX+'px '+LETTER_FONT; m.textAlign='left';
  D.words.forEach(q=>{ const k=clamp((t-q.at)/LETTER_PACE.fade,0,1); if(k<=0) return; m.globalAlpha=a*k; m.fillText(q.w,26+q.x,38+q.r*LETTER_LH); });
  if(t>D.end+300&&Math.floor(G.t/400)%2===0){ m.globalAlpha=0.7*a; m.fillStyle='#8a6a3a'; m.beginPath(); m.moveTo(w-30,h-18); m.lineTo(w-18,h-18); m.lineTo(w-24,h-11); m.fill(); }
  m.restore();
}

/* ---------- drawn with the scene ---------- */
/* a black umbrella over someone in the rain: x, y their feet, h how tall they stand, c in the place's px */
function drawUmbrella(c,x,y,h){
  const r=h*0.4, ux=x+h*0.05, uy=y-h*1.02, sway=Math.sin(G.t/1300+x)*0.02;
  c.save(); c.translate(ux,y-h*0.52); c.rotate(0.05+sway); c.lineCap='round'; c.lineJoin='round';
  c.strokeStyle='#14151b'; c.lineWidth=h*0.026; c.beginPath(); c.moveTo(0,0); c.lineTo(0,uy-(y-h*0.52)-r*0.42); c.stroke();
  c.translate(0,uy-(y-h*0.52));
  const g=c.createLinearGradient(-r,-r*0.5,r,r*0.3); g.addColorStop(0,'#565c6e'); g.addColorStop(0.45,'#33374a'); g.addColorStop(1,'#1c1e2a');
  c.fillStyle=g; c.strokeStyle='#0b0c11'; c.lineWidth=h*0.02; c.beginPath(); c.moveTo(-r,r*0.16); c.bezierCurveTo(-r*0.92,-r*0.62,r*0.92,-r*0.62,r,r*0.16);
  const n=4; for(let i=0;i<n;i++){ const x1=r-2*r*(i+1)/n, xm=r-2*r*(i+0.5)/n; c.quadraticCurveTo(xm,-r*0.03+Math.abs(xm)/r*r*0.05,x1,r*0.16); } c.closePath(); c.fill(); c.stroke();
  c.strokeStyle='rgba(11,12,17,.6)'; c.lineWidth=h*0.011; for(const k of [-0.5,0,0.5]){ c.beginPath(); c.moveTo(0,-r*0.43); c.quadraticCurveTo(k*r*0.75,-r*0.34,k*r,r*0.14); c.stroke(); }
  c.restore();
}
/* light over the view (drawPlace, after the hour's tint and the weather): sunbeams breaking onto the grave, the seed's glow in its earth */
const GRAVE={x:420,y:388};
function opLight(cam){
  if(OP.beam>0.01&&G.area==='graveyard'){ const [x,y]=toView(GRAVE.x-10,GRAVE.y+4,cam), z=viewZ, t=G.t/1000;
    b.save(); b.globalCompositeOperation='lighter';
    [[-150,34,0.5],[-96,22,0.75],[-52,40,1],[4,18,0.6],[44,28,0.8]].forEach(([dx,w,a],i)=>{ const top=y-520*z, sx=x+(dx-190)*z, k=OP.beam*a*(0.75+0.25*Math.sin(t*0.5+i*1.9)), bx=x+dx*0.62*z;
      const g=b.createLinearGradient(0,top,0,y+26*z); g.addColorStop(0,'rgba(255,236,170,0)'); g.addColorStop(0.3,'rgba(255,236,170,'+(0.17*k).toFixed(3)+')'); g.addColorStop(0.85,'rgba(255,240,190,'+(0.2*k).toFixed(3)+')'); g.addColorStop(1,'rgba(255,240,190,0)');
      b.fillStyle=g; b.beginPath(); b.moveTo(sx-w*0.4*z,top); b.lineTo(sx+w*0.4*z,top); b.lineTo(bx+w*z,y+26*z); b.lineTo(bx-w*z,y+26*z); b.closePath(); b.fill(); });
    b.restore(); glowAt(x,y,130*z,'#ffe9a8',0.2*OP.beam); }
  if(OP.seed&&G.area==='graveyard'){ const [x,y]=toView(GRAVE.x-14,GRAVE.y+16,cam), k=0.75+0.25*Math.sin(G.t/260), z=viewZ; glowAt(x,y,24*z,OP.seed===2?'#ffe08a':'#8affd8',0.8*k); glowAt(x,y,7*z,'#ffffff',0.95*k); }
}
/* the envelope on the kitchen table (drawHouse): at: house px to the view's, k: view px a house px */
function opEnvelope(at,k){
  if(!OP.envelope) return; const [x,y]=at(366,377), w=15*k, h=9.5*k;
  b.save(); b.translate(x,y); b.rotate(-0.16); b.fillStyle='rgba(30,16,6,.35)'; b.fillRect(-w/2+1,-h/2+1.6,w,h); b.fillStyle='#f6ecd2'; b.strokeStyle='#5a4024'; b.lineWidth=0.7; b.beginPath(); b.rect(-w/2,-h/2,w,h); b.fill(); b.stroke();
  b.beginPath(); b.moveTo(-w/2,-h/2); b.lineTo(0,h*0.1); b.lineTo(w/2,-h/2); b.stroke(); b.fillStyle='#b0404c'; b.beginPath(); b.arc(0,h*0.06,1.5*k,0,TAU); b.fill(); b.restore();
}

/* ---------- the scenes ---------- */
const opThunder={run:()=>{ WX.flash=1; WX.double=true; setTimeout(()=>thunder(true),450); }};
function opGarden(){
  opAt('garden','town'); const P=G.player, y=P.y; P.x=Math.max(24,P.x-4);
  playStory([opGo('K',[[90,y],[190,296],[232,262]],{dir:2}),{wait:900},opDone('K')].concat(OPW.arrive,
    [opLook(250,470),{wait:1900}],OPW.looks.slice(0,1),[opLook(430,235),opFace(1),{wait:1500}],OPW.ring,[opLookBack,opFace(4),{wait:900}],OPW.looks.slice(1),
    [opThunder,{wait:1500},{run:()=>{ OP.rain=true; OP.wet=0; }},{wait:3400}],OPW.rain,
    [{run:()=>{ OP.cam=null; opStage('door'); }}]));
}
function opLetter(){
  playStory([{run:()=>sfx('open_door')},{fade:'out',ms:900},
    {run:()=>{ G.area='garden'; enterHouse(); houseImg(); OP.envelope=true; OP.seed=0; setTimeout(()=>sfx('close_door'),250); }},opReady,{fade:'in',ms:1200},
    opGo('K',[[256,470],[300,424],[322,404]],{dir:2}),opDone('K'),{wait:500}].concat(OPW.envelope,
    [{run:()=>{ OP.envelope=false; sfx('menu_talkbox_advance'); }}],letterPages(OPW.letter1),OPW.clinic,
    [opGo('K',[[300,430],[256,484]],{run:true}),{wait:350},{run:()=>sfx('open_door')},{fade:'out',ms:600},{run:()=>{ opStage('run'); opRunOut(); }}]));
}
/* (hers to move: out into the rain) */
function opRunOut(){
  opClear(); FOLK_PEOPLE.forEach(F=>folkSheet(F.art));            /* (everyone's, ready for the square) */
  G.area='garden'; leaveHouse(); exitArmed=false;
  playStory([{fade:'out',ms:1},{run:()=>sfx('close_door')},{fade:'in',ms:700}]); story.fade=1;
}
function opSquare(){
  playStory([{fade:'out',ms:700},{run:()=>{ opClear(); opAt('square','town');
      opPut('Sister Colette',193,426,4); opPut('Chason',146,470,1); opPut("Cap'n",190,486,0); opPut('Ginger',268,442,7); opPut('Phil',228,500,0); opPut('Scooter',282,478,7);
      opPut('Lil',246,470,1); opPut('Gerald',300,456,7); opPut('Ruby',166,500,1); opPut('Bella',262,480,6,{face:false}); opPut('Doc',216,452,1); }},opReady,{fade:'in',ms:900},
    opGo('K',[[500,640],[430,560],[368,512]],{run:true,dir:6}),opDone('K'),{wait:700}].concat(OPW.no,
    [opGo('Lil',[[300,492],[338,506]],{dir:2}),opGo('Bella',[[290,500],[322,516]],{dir:2}),opDone('Lil')],OPW.lil,
    [opGo('Doc',[[260,492],[326,478]],{dir:3}),opDone('Doc')],OPW.doc,
    [{fade:'out',ms:1500},{run:()=>{ opStage('funeral'); opFuneral(true); }}]));
}
/* where they stand at the grave, and the way out, down the path between the gateposts */
const OP_STAND={'Chason':[518,424,7],'Ginger':[506,464,7],"Cap'n":[536,386,7],'Phil':[446,508,0],'Doc':[336,446,1],'Lil':[372,478,1],'Scooter':[408,504,0],'Gerald':[480,490,7],'Ruby':[430,536,0]};
const OP_WAY=[[440,470],[462,520],[500,560],[540,620],[556,706]], OP_FRONT=[402,432];
function opFuneral(dark){
  const G0=OPW.goodbyes, steps=[{fade:'out',ms:1},{run:()=>{ opClear(); opAt('graveyard','square'); place(454,420,7); exitArmed=false;
      opPut('Sister Colette',342,388,3); for(const n in OP_STAND) opPut(n,...OP_STAND[n]); opPut('Bella',354,486,0,{face:true}); }},opReady,{wait:500},{fade:'in',ms:1800},{wait:700}].concat(OPW.service);
  G0.forEach(([n,L])=>{ const leave=[opGo(n,OP_WAY,{leave:true})]; if(n==='Lil') leave.push(opGo('Bella',[[376,486]].concat(OP_WAY.map(([x,y])=>[x-12,y+4])),{leave:true}));
    steps.push(opGo(n,[OP_FRONT],{dir:1}),opDone(n),{wait:250},...L,...leave,{wait:500}); });
  steps.push(opGo('Sister Colette',[[372,428],[424,438]],{dir:3}),opDone('Sister Colette'),{wait:300},...OPW.colette,opGo('Sister Colette',OP_WAY,{leave:true}),{wait:2600},
    {fade:'out',ms:2400},{wait:900},{run:()=>{ opStage('grave'); opGrave(); }});
  playStory(steps); if(dark) story.fade=1;
}
function opGrave(){
  loadSong('sunshine'); placeImg('garden');
  playStory([{fade:'out',ms:1},{run:()=>{ opClear(); opAt('graveyard','square'); place(446,428,7); exitArmed=false; }},opReady,{wait:2600},{fade:'in',ms:3800},{wait:1200}].concat(OPW.alone,      /* (black a good while: the rain's had time to stop) */

    letterPages(OPW.letter2),OPW.flute,[{fade:'out',ms:900},{run:()=>playSunshine(acc=>{ G.story.opAcc=acc; opStage('after'); opAfter(acc); })},{until:()=>false}]));      /* (black till the song has loaded) */
}
/* her song for Grandma, over the graveyard's painting (bg: drawRhythm, 11-rhythm.js) */
function playSunshine(done){
  startRhythm(null,{practice:true,free:true,notes:0,name:"Sunshine's Song",mp:0,song:'sunshine',bg:()=>{ const im=placeImg('graveyard'); return im; },stop:()=>{ G.scene='world'; done(0); },      /* (Stop, partway: the story goes on) */
    cb:(acc,combo)=>{ G.scene='world'; recordSong('sunshine',acc,combo); done(acc); }});
}
const opNecklace=()=>[{run:()=>{ OP.seed=2; }},{wait:600}].concat(OPW.necklace,[{run:()=>{ OP.seed=0; G.gear.sunnecklace=1; }},{popup:"Got the Sunshine Necklace!"}]);
function opAfter(acc){
  placeImg('garden');
  playStory([{fade:'out',ms:1},{run:()=>{ opClear(); opAt('graveyard','square'); place(446,428,7); exitArmed=false; }},opReady,{fade:'in',ms:1600},{run:()=>{ OP.beamTo=1; }},{wait:2600}].concat(OPW.beams,
    acc>=NECKLACE_ACC&&!G.gear.sunnecklace?opNecklace():[],
    [{run:()=>{ OP.seed=1; }},{wait:900}],OPW.seed,[{run:()=>{ OP.seed=0; G.goods.hwseed=1; }},{popup:"Got the Heartwood Seed!"}],OPW.promise,
    [{run:()=>{ opStage('walk'); OP.beamTo=0.35; }}]));
}
function opWalk(){ opAt('graveyard','square'); place(446,432,3); exitArmed=false; G.scene='world'; }
function opHome(){
  /* (the humming fades right out in the dark, then the garden and its music come up together) */
  if(!opIs('home')) OP.musTo=0; OP.musMs=3000;
  playStory([{fade:'out',ms:2400},{wait:1500},{run:()=>{ OP.mus=0; opStage('home'); opClear(); opAt('garden','town'); G.player.x=Math.max(24,G.player.x-4); }},opReady,{wait:900},
    {run:()=>{ OP.musMs=5200; OP.musTo=1; }},{fade:'in',ms:4200},
    opGo('K',[[90,313],[176,300]],{dir:3}),opDone('K'),{wait:300}].concat(OPW.revived,
    [{run:()=>{ OP.frog={x:282,y:372,k:1,t:0,hops:[[282,372],[256,352],[230,334],[210,322]]}; sfx('frog_hop'); }},{wait:2000},{run:()=>{ sfx('frog_croak'); G.croak={t:0,x:210,y:322}; if(OP.frog) OP.frog.happy=true; }},{wait:1500}],OPW.frog,OPW.where,
    [{run:()=>{ const f=OP.frog; if(f&&FROGS[0]) Object.assign(FROGS[0],{hx:FROGS[0].hx||FROGS[0].x,hy:FROGS[0].hy||FROGS[0].y,x:f.x,y:f.y,st:'hop',fx:f.x,fy:f.y,tx:FROGS[0].hx||FROGS[0].x,ty:FROGS[0].hy||FROGS[0].y,t:0}); openingEnd(); }}]));
}
/* and from here it's the game as it always was: the first day, the seed in her bag, the ring waiting */
function openingEnd(){ opClear(); G.story.mourned=1; OP.musTo=1; G.story.op=null; G.story.opened=true; G.story.opDay=G.day; G.story.opTom=1; G.frogT=0; exitArmed=false;
  say("Plant several beds — songs carry across the garden."); }
/* what she says once the seed's in the ground (plantSeed, 44-trees.js) */
const opPlanted=()=>{ if(!G.story.opTom) return []; delete G.story.opTom; return OPW.tomatoes; };

/* ---------- the grave, after ---------- */
const nearGrave=(f=1)=>G.area==='graveyard'&&!openingOn()&&Math.hypot(G.player.x-GRAVE.x-14,G.player.y+9-GRAVE.y-34)<44*f;
function graveInteract(){
  if(!nearGrave()) return false;
  const L=GRAVE_LINES.filter(e=>!e.if||e.if()), e=L[(G.day*7+(G.graveN=(G.graveN||0)+1))%L.length];
  playStory([{say:'kaitlyn',face:'kaitlyn-'+(e.face||'warm-smile'),text:e.t},{run:()=>askFolk(null,{title:"Sunshine's Song",sub:"Play it for her?",
    answers:[{name:"Play it",say:{run:()=>playSunshine(acc=>{ const L2=[K('warm-smile',"...I hope you heard that.")]; playStory(acc>=NECKLACE_ACC&&!G.gear.sunnecklace?L2.concat(opNecklace()):L2); })}},{name:"Not today",say:{run:()=>{}}}],none:{run:()=>{}}})}]);
  return true;
}
