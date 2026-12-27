/* ================================================================
   DOWN THE WELL (Dec 24, 2026; the plan: drafts/dungeons-draft.md, part 1; its hooks: js/89-dungeons.js; its walls and props: tools/well_map.py)
   In order:
   - the second night (secondNight): the first bedtime once the garden's Heartwood is Young. Something giggles its way through the garden and the
     village to the well in the Back Lane. She climbs down after it, or leaves it for another day; the well's open from then on (S.open), A at it.
     What she saw is never explained.
   - three places in the dark: the bottom, the crawl, the playroom. The giggle comes from the way to go (gigTick); in the crawl ahead, behind, overhead.
   - what A finds there (LOOKS): every word is in WELLW.
   - the Doll, at the table in the playroom (WD, dollTick): her music box plays Grandma's song with some notes wrong (boxPhrase), and while it plays
     the brambles over the small hole loosen. The fight's at DOLL FIGHT, below. Beaten, she comes home and sits on the hutch (houseDoll).
   dungS('well') (saved) is S here: seen (the day of the second night), open (the day the well was hers to climb down), night (that night's still on: the
   clock's held, and the rope leads home to bed), down (her first time at the bottom), btn (Bella's buttons), slip (she's seen it go down the hole),
   doll (the day the Doll was beaten).
   To try it: ?alltest&well, or wellTest('night'|'bottom'|'crawl'|'playroom'|'doll'|'after'|'home') in the console.
   ================================================================ */
const wellS=()=>dungS('well');
const WELL={night:false,gig:3000,at:-1,looks:{},dust:[],test:false};
const WELL_URL=/[?&]well\b(?:=(\w+))?/.exec(location.search);
const wellBeaten=()=>!!wellS().doll, wellOpen=()=>!!wellS().open||NO_SAVE&&!openingOn()&&!WELL.shut;
const WQ=t=>({say:'npc',who:{name:"???",ghost:'#1a1630',eyes:true,pet:true},text:t}), WHOA=t=>({say:'npc',who:{name:"HOA President"},text:t});
const WELLW={
  /* ---------- the second night ---------- */
  noise:[K('concerned',"...Not again.")],
  stay:[K('determined',"Stay, Dizzy. And this time I mean it.")],
  others:[K('questioning',"(The others are already at the door.)")],
  gate:[K('furious',"HEY!")],
  hoa:[WHOA("It is ONE THIRTY in the MORNING! Section nine! QUIET HOURS!"),K('concerned',"That wasn't me!"),WHOA("It's ALWAYS somebody!")],
  where:[K('questioning',"(How did it get all the way over THERE?)")],
  gone:[K('amazed',"(It went in the well.)")],
  said:[WQ("Play with me.")],
  lid:[K('side-eye',"(No cover on it. Wide open. Thank you SO much, HOA.)")],
  ask:{title:"The well",sub:["It's a long way down.","There's a rope."],down:"Climb down",no:"Not tonight",later:"Leave it for now"},
  down:[K('determined',"Okay. Okay okay okay.")],
  notNow:[K('concerned',"(Nope. Not in the dark. In the daylight. With a sandwich.)")],
  /* ---------- the well by day ---------- */
  before:[[K('questioning',"(Looks like a long way down...)"),K('concerned',"...Hello?")],[K('concerned',"(I'm not leaning any further than this.)")]],      /* (before the second night; faintly, something) */
  /* ---------- the bottom ---------- */
  dark:[K('concerned',"(It's only the dark.)"),K('concerned',"(\"Just the sun having a lie-down.\" Okay, Grandma.)")],
  handprints:[[K('questioning',"(Handprints, in the clay. Small ones.)"),K('concerned',"(And a row that's smaller.)")],[K('questioning',"(Two sizes. All the way round.)")]],
  lid2:[[K('questioning',"(It's the old well cover.)"),K('side-eye',"(So that's how he \"disposed\" of it.)")],[K('side-eye',"(He threw it down the well. The cover. OF the well.)")]],
  bucket:[[K('questioning',"(Half a bucket. You could carry half of something.)")]],
  bone:[[K('questioning',"(That's one of Big Bro's. You can tell by the rosemary.)"),K('concerned',"(Somebody's been eating very well down here.)")]],
  /* ---------- the crawl ---------- */
  prints:[[K('questioning',"(They go all the way along. Both kinds.)")],[K('concerned',"(Somebody dug this out by hand.)")]],
  tomatoes:[[K('amazed',"(Those are tomato roots. That's... that's my garden up there.)"),K('sad',"(So this is where your tomatoes went, Grandma.)")],[K('questioning',"(One pulled down by the roots. Very politely, for a robbery.)")]],
  chewed:[[K('questioning',"(A bite out of every single one.)"),K('concerned',"(And nobody finished theirs.)")]],
  floor:[[WHOA("...and WHO is giggling?"),K('concerned',"(Nobody move.)")],[WHOA("I can HEAR you not giggling!")],[WHOA("It's the PIPES. It's the pipes. It is only, EVER, the pipes.")]],
  wall:[[K('questioning',"(That's the wall in the Back Lane. From the wrong side.)")],[K('concerned',"(You could be in anybody's garden in a minute, from here.)")]],
  buttons:[K('questioning',"(Two little buttons.)"),K('amazed',"(These are off Bella's good coat!)")],
  gotButtons:"Got Bella's buttons!",
  lil:["Are those Bella's buttons? Off her good coat?",K('side-eye',"They were in a tunnel."),"...A tunnel.",K('side-eye',"Under the lane."),"*long breath* I'm going to wash these, and then I'm going to wash Bella."],
  /* ---------- the playroom ---------- */
  teaset:[[K('questioning',"(Tea for three. One of them gets a bottle cap.)")],[K('questioning',"(The pot's got a hole in it. Somebody pours anyway.)")]],
  jar:[[K('questioning',"(A tomato stalk in a jar.)"),K('warm-smile',"(Somebody wanted flowers.)")]],
  beds:[[K('questioning',"(Little beds. Handkerchiefs, and dish towels, and... that's MY dish towel.)")],[K('questioning',"(They're made. Somebody gets up, and makes the beds.)")]],
  string:[[K('questioning',"(A jump rope. It's been mended, and mended, and mended.)")]],
  shiny:[[K('questioning',"(Bottle caps and marbles, all pressed in by hand.)"),K('warm-smile',"(It's sort of lovely, actually.)")]],
  /* ---------- the old boarded-up house in the lane: a doorframe with two children's heights on it ---------- */
  notches:[[K('questioning',"(Boarded up. Nobody's lived here in a long, long time.)"),K('questioning',"(There are lines scratched in the stone by the door. Two rows of them, going up.)"),K('warm-smile',"(Oh! It's how tall they were. One for every birthday.)")],
    [K('questioning',"(One row goes up to seven. The other one stops at five.)"),K('concerned',"(And then they just...stop.)")],[K('questioning',"(There's a letter over each row. One's a C. The other one's a D.)")]],
  notches2:[[K('questioning',"(There's a letter over each row. One's a C. The other one's a D.)"),K('concerned',"(...Like on the doll.)")],[K('sad',"(Seven, and five.)")]],
  hole:[[K('questioning',"(There's air coming through. Cold air.)"),K('concerned',"(I'd have to be about six.)")],[K('concerned',"(The brambles won't budge. I've still got a thorn from the last time.)")]],
  chair:[[K('sad',"(It's quiet, without her.)")]],
  /* ---------- the Doll ---------- */
  sit:{title:"Tea for three",sub:"There's one place left at the table.",yes:"Sit down",no:"Not yet"},
  poured:[K('questioning',"(She's poured me a cup.)"),K('questioning',"(It's empty.)"),K('amazed',"(...She wants me to drink it.)")],
  again:[K('questioning',"(She's kept my place.)")],
  small:[K('amazed',"(She's... little.)")],
  torn:[K('sad',"(Torn right down the middle.)"),K('determined',"Hold still, you. I've got a needle in here somewhere.")],
  hem:[K('warm-smile',"There. That's better, isn't it?"),K('questioning',"(There are two letters sewn on the hem. D and C.)"),K('warm-smile',"(Such tiny stitches. Somebody took their time.)")],
  home:[K('warm-smile',"You're coming home with me. It's a very nice shelf.")],
  gotDoll:"The doll's coming home with you.",
  /* ---------- the fight ---------- */
  lift:"She picks up her skirt...", tear:"She tears right down the seam!", hand:[["One Half holds out her hand.","One Half holds out hers."],["The Other Half holds out her hand.","The Other Half holds out hers."]],
  alone:"She's looking for her other half.", needle:"She's threading a needle...", sewn:"She sews herself back together!", box:"The music box winds itself up.",
  /* ---------- lost ---------- */
  lost:[[K('questioning',"(...I'm back in the tunnel.)"),K('questioning',"(There's a blanket on me. It's made of handkerchiefs.)"),K('concerned',"(Somebody tucked me in.)")],[K('concerned',"(Tucked in again.)"),K('questioning',"(There's half a tomato by my head. ...For me?)")]],
  /* ---------- at home, on the hutch ---------- */
  shelf:[[K('warm-smile',"(She looks better already.)")],[K('questioning',"(I could've sworn she was facing the other way.)")],[K('warm-smile',"(D and C. Whoever you were, you sewed better than I do.)")]],
};

/* ================= sounds =================
   The giggle's two recordings, from wherever it is: quieter the further off, on that side of the speakers, and once more off the walls. */
function wellGiggle(x,y,vol=1,over){
  const P=G.player, dx=x-P.x, d=Math.hypot(dx,y-P.y-9), v=over?vol*0.75:vol*clamp(1.05-d/820,0.18,1), pan=over?0:clamp(dx/240,-0.92,0.92), id=Math.random()<0.5?'well_giggle':'well_giggle2';
  if(!(sfxAt(id,v,'other',pan)>0)){ if(typeof hoaGiggle==='function') hoaGiggle(); return; }
  if(PLACES[G.area]&&PLACES[G.area].cave) setTimeout(()=>sfxAt(id,v*0.26,'other',pan*0.5),390); }
/* the rope: a few slow creaks (made up) */
function ropeCreak(n=4){ if(!AC) return; if(sfxAt('well_rope')>0) return; const t0=AC.currentTime; for(let i=0;i<n;i++){ const t=t0+i*0.42, o=AC.createOscillator(), f=AC.createBiquadFilter(), g=AC.createGain(); o.type='sawtooth'; o.frequency.setValueAtTime(64+i%2*9,t); o.frequency.linearRampToValueAtTime(92+i%2*9,t+0.22);
    f.type='bandpass'; f.frequency.value=780+i%2*160; f.Q.value=7; g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(0.16,t+0.05); g.gain.exponentialRampToValueAtTime(0.0001,t+0.27); o.connect(f); f.connect(g); g.connect(catOut('other')); o.start(t); o.stop(t+0.3); } }
/* cloth tearing, and a stitch pulled through (made up) */
function clothRip(){ if(!AC||sfxAt('doll_rip')>0) return; const t0=AC.currentTime; for(let i=0;i<16;i++){ const t=t0+i*0.034+Math.random()*0.012, s=AC.createBufferSource(), f=AC.createBiquadFilter(), g=AC.createGain(); s.buffer=noiseBuf; f.type='bandpass'; f.Q.value=1.4; f.frequency.value=1500+i*150+Math.random()*500;
    g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(0.42,t+0.006); g.gain.exponentialRampToValueAtTime(0.0001,t+0.05); s.connect(f); f.connect(g); g.connect(fxOut()); s.start(t); s.stop(t+0.06); } }
function stitchSound(n=3){ if(!AC||sfxAt('doll_stitch')>0) return; const t0=AC.currentTime; for(let i=0;i<n;i++){ const t=t0+i*0.36, s=AC.createBufferSource(), f=AC.createBiquadFilter(), g=AC.createGain(); s.buffer=noiseBuf; f.type='bandpass'; f.Q.value=5; f.frequency.setValueAtTime(900,t); f.frequency.linearRampToValueAtTime(2600,t+0.17);
    g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(0.13,t+0.09); g.gain.exponentialRampToValueAtTime(0.0001,t+0.2); s.connect(f); f.connect(g); g.connect(fxOut()); s.start(t); s.stop(t+0.22); } }
/* Grandma's song on a music box, its notes and their timing from the recording's own (SONGS), an octave up, a little slow and winding down unevenly,
   with these ones wrong: [which note, how far off] */
const BOX_WRONG={4:-1,9:1,15:-2,23:-1}, BOX_LINES=[[0,10],[10,16],[16,27]];
let BOX_NOTES=null;
function boxNotes(){ if(BOX_NOTES) return BOX_NOTES; const S=typeof SONGS!=='undefined'&&SONGS.sunshine; if(!S) return BOX_NOTES=[]; const n=S.n.slice(0,27), t0=n[0].t; return BOX_NOTES=n.map((q,i)=>({t:(q.t-t0)*1.16,s:q.s+12+(BOX_WRONG[i]||0),bad:!!BOX_WRONG[i]})); }
/* one line of it (BOX_LINES) through dest, vol 0 to 1; gives back how long it lasts, s */
function boxPhrase(li,vol,dest){ const N=boxNotes().slice(...BOX_LINES[li%BOX_LINES.length]); if(!N.length) return 0; const a=N[0].t, len=N[N.length-1].t-a+1.3; if(!AC) return len; const t0=AC.currentTime+0.05;
  N.forEach((q,i)=>{ const t=t0+q.t-a+(i%3===1?0.035:0), f=hz(q.s); [[1,0.5,1.5],[4.02,0.13,0.45],[9.2,0.045,0.13]].forEach(([k,v,d])=>{ if(f*k>15000) return; const o=AC.createOscillator(), g=AC.createGain(); o.type='sine'; o.frequency.value=f*k*(1+(q.bad?0.004:0)); g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(v*vol,t+0.004); g.gain.exponentialRampToValueAtTime(0.0001,t+d); o.connect(g); g.connect(dest); o.start(t); o.stop(t+d+0.03); }); });
  return len; }
/* the box on the table: goes on and on, a line at a time, as loud as she's near it, till it's stopped */
const WBOX={on:false,li:0,next:0,g:null,p:null,gen:0};
function boxStart(){ if(WBOX.on) return; WBOX.on=true; WBOX.li=0; WBOX.next=G.t+300; }
function boxStop(){ if(!WBOX.on) return; WBOX.on=false; const g=WBOX.g; WBOX.g=null; if(g&&AC){ try{ g.gain.cancelScheduledValues(AC.currentTime); g.gain.setTargetAtTime(0.0001,AC.currentTime,0.02); }catch(e){} setTimeout(()=>{ try{ g.disconnect(); }catch(e){} },400); } }
function boxTick(x,y){ if(!WBOX.on) return; const P=G.player, d=Math.hypot(x-P.x,y-P.y-9), v=0.34*clamp(1.15-d/620,0.12,1), fresh=!WBOX.g;
  if(AC&&!WBOX.g){ WBOX.g=AC.createGain(); WBOX.p=AC.createStereoPanner?AC.createStereoPanner():null; WBOX.g.gain.value=v; if(WBOX.p){ WBOX.g.connect(WBOX.p); WBOX.p.connect(catOut('other')); } else WBOX.g.connect(catOut('other')); }
  const pn=clamp((x-P.x)/300,-0.8,0.8); if(AC&&(fresh||Math.abs(v-WBOX.v)>0.008||Math.abs(pn-WBOX.pn)>0.03)){ WBOX.v=v; WBOX.pn=pn; WBOX.g.gain.setTargetAtTime(v,AC.currentTime,0.12); if(WBOX.p) WBOX.p.pan.setTargetAtTime(pn,AC.currentTime,0.12); }
  if(G.t>=WBOX.next){ const L=boxPhrase(WBOX.li++,1,WBOX.g); WBOX.next=G.t+L*1000+(WBOX.li%BOX_LINES.length?150:1500); } }

/* (its face in the talk box: the dark, and two eyes. pet: no letter blips over the recording) */
endFace=(was=>function(who,x,y,w,h){ if(!who.eyes) return was(who,x,y,w,h); const cx=x+w/2, cy=y+h*0.52, bl=G.t%3700<130?0.12:1; b.save(); b.beginPath(); b.rect(x,y,w,h); b.clip(); const g=b.createRadialGradient(cx,cy,w*0.08,cx,cy,w*0.75); g.addColorStop(0,'#05040c'); g.addColorStop(1,'#12102a'); b.fillStyle=g; b.fillRect(x,y,w,h);
  [-1,1].forEach(s=>{ glowAt(cx+s*w*0.11,cy,w*0.1,'#cfe0ff',0.35*bl); b.fillStyle='#e8f0ff'; b.beginPath(); b.ellipse(cx+s*w*0.11,cy,w*0.026,w*0.034*bl,0,0,TAU); b.fill(); }); b.restore(); })(endFace);

/* ================= the second night ================= */
const wellNightDue=()=>!openingOn()&&!endingOn()&&(!NO_SAVE||WELL.test)&&hwPlanted()&&heartwoodStage()>=3&&!(G.hw&&G.hw.shown<3)&&!wellS().seen&&!wellBeaten()&&!dizzyNight()&&!(G.story.dizFell>=G.day)&&!(typeof xmasUp==='function'&&(xmEve()||xmDay()));
sleepNext=(was=>function(){ if(sleep&&sleep.phase==='out'&&!sleep.nap&&!sleep.ko&&wellNightDue()){ sleep=null; secondNight(); return; } return was(); })(sleepNext);
/* (clear, and nobody else about: the first night's rain isn't this one's) */
wxOf=(was=>function(day){ return WELL.night&&day===G.day?'sunny':was(day); })(wxOf);
folkHere=(was=>function(key){ return WELL.night?[]:was(key); })(folkHere);
/* (whoever's coming is up and at the door already, not asleep by the fire) */
friendHere=(was=>function(id){ return WELL.night&&G.party.includes(id)?null:was(id); })(friendHere);
ivyHere=(was=>function(){ return WELL.night&&G.party.includes('ivy')?null:was(); })(ivyHere);
/* the way round the walls between two spots (feet, the place's px): tourWay's way, wherever she is */
function wellWay(a,b){
  const c=4, [AW,AH]=areaSize(), W=AW/c|0, H=AH/c|0, shut=(x,y)=>G.area==='garden'?solidAt(x,y):placeSolid(x,y,true);
  const clear=(p,q)=>{ const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/3)||1; for(let i=0;i<=n;i++) if(shut(p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n)) return false; return true; };
  if(clear(a,b)) return [];
  const at=p=>clamp(p[1]/c|0,0,H-1)*W+clamp(p[0]/c|0,0,W-1), mid=k=>[(k%W)*c+c/2,(k/W|0)*c+c/2], D=new Int32Array(W*H).fill(-1), s=at(a), e=at(b), Q=[e], N4=[[1,0],[-1,0],[0,1],[0,-1]]; D[e]=0;
  for(let h=0;h<Q.length&&D[s]<0;h++){ const k=Q[h], i=k%W, j=k/W|0; for(const [di,dj] of N4){ const ni=i+di, nj=j+dj, n=nj*W+ni; if(ni<0||nj<0||ni>=W||nj>=H||D[n]>=0) continue; const m=mid(n); if(n!==s&&shut(m[0],m[1])) continue; D[n]=D[k]+1; Q.push(n); } }
  if(D[s]<0) return [];
  const cells=[]; for(let k=s;k!==e;){ const i=k%W, j=k/W|0; let nx=-1; for(const [di,dj] of N4){ const n=(j+dj)*W+i+di; if(i+di>=0&&j+dj>=0&&i+di<W&&j+dj<H&&D[n]===D[k]-1){ nx=n; break; } } if(nx<0) return []; k=nx; cells.push(mid(k)); }
  const out=[]; let from=a, i=0; while(i<cells.length&&!clear(from,b)){ let j=cells.length-1; while(j>i&&!clear(from,cells[j])) j--; out.push(cells[j]); from=cells[j]; i=j+1; }
  return out; }
/* a step: she goes to these spots (feet), round whatever's in the way */
const wGo=(pts,o)=>({run:()=>{ const P=G.player, L=[]; let from=[P.x,P.y+9]; pts.forEach(p=>{ L.push(...wellWay(from,p),p); from=p; }); opGo('K',L.map(([x,y])=>[x,y-9]),o||{}).run(); }});
const wShade=o=>({run:()=>{ NIGHT1.shade=o?{...o}:null; }}), wSlip=(path,sp)=>({run:()=>{ NIGHT1.shade=Object.assign(NIGHT1.shade||{},{look:false,path:path.map(p=>p.slice()),sp}); }}), wGone={until:()=>!NIGHT1.shade||!NIGHT1.shade.path};
const wGig=(x,y,v)=>({run:()=>wellGiggle(x,y,v)}), wPan=(pan,v=0.6)=>({run:()=>{ const P=G.player; wellGiggle(P.x+pan*300,P.y,v); }});
const wAt=(area,x,y,dir)=>({run:()=>{ G.area=area; G.indoors=false; G.swim=false; placeImg(area); placeExtras(area); place(x,y-9,dir); exitArmed=false; OP.cam=null; }});
/* (the shadow in the village, the lane and the playroom: the garden draws its own, dizzyGardenEnts) */
const shadeEnts=cam=>{ const S=NIGHT1.shade; return S&&!G.indoors&&S.a!==0?[{y:S.over||S.y,f:()=>{ b.save(); if(S.a!==undefined) b.globalAlpha*=S.a; drawShade(b,S,S.x-cam.x,S.y-cam.y,placeKait(S.y)/WORLD_ZOOM*(S.k||1.15)); b.restore(); }}]:[]; };
const W_ROUTE={gate:[128,336],shade:[236,336],off:[[150,338],[60,340],[-30,342]], lane:[640,492]};
function secondNight(){
  const S=wellS(), dog=!!(G.story.dizzy&&!G.allies.dizzy), rug={x:DIZ_RUG.x,y:DIZ_RUG.y,face:false,wet:false}; S.seen=G.day; WELL.night=true; NIGHT1.on=true; NIGHT1.was=G.clock; NIGHT1.shade=null; OP.mv=[]; OP.actors={}; G.msgT=0;
  placeImg('garden'); if(typeof dcWorn==='function'&&dcWorn()==='sunday'){ delete G.style.wear.outfit; }          /* (not out of doors at one in the morning in her Sunday best) */
  playStory([{fade:'out',ms:1},{run:()=>{ setMusic(null); G.clock=25*60+20; portraitImg('hoa president'); G.area='garden'; G.indoors=true; G.poolSeq=null; G.suit=G.wet=G.swim=false; everyoneUp().concat('kaitlyn').forEach(id=>{ const M=member(id); M.hp=M.maxhp; M.mp=memberMaxMp(id); });
        houseImg(); place(HOUSE.wake.x,HOUSE.wake.y,4); if(dog) dizzySet({...rug,pose:'lie'}); }},opReady,{wait:1300},
    {run:()=>scratchSound(9)},{wait:1500},wPan(-0.7,0.22),{wait:1700},{fade:'in',ms:1500},{wait:500}].concat(WELLW.noise,
    [wPan(-0.8,0.3),{wait:1100}],dog?[{run:()=>dizzyPose('up')},{until:()=>DIZ.pose!=='up'},{run:()=>{ DIZ.face=false; sfx('dog_growl',0.4); }},{wait:700},opFace(2),...WELLW.stay]:[],G.party.length>1?WELLW.others:[],
    [opGo('K',[[244,430],[256,484]]),opDone('K'),{run:()=>sfxAt('door_open')},{fade:'out',ms:700},{run:()=>{ leaveHouse(); G.area='garden'; place(566,352,6); dizzyGone(); NIGHT1.shade={x:W_ROUTE.shade[0],y:W_ROUTE.shade[1],look:true,left:false,k:1.25}; placeImg('town'); placeExtras('town'); }},opReady,{run:()=>sfxAt('door_close')},{fade:'in',ms:1100},
      wGo([[486,372]]),opLook(W_ROUTE.shade[0]+40,W_ROUTE.shade[1]),{wait:1500},wGig(W_ROUTE.shade[0],W_ROUTE.shade[1],0.8),{wait:900}],WELLW.gate,
    [wSlip(W_ROUTE.off,0.3),{run:()=>scratchSound(10)},{wait:500},opLookBack,wGo([W_ROUTE.gate],{run:true}),wGone,wShade(null),opNear('K',50),{fade:'out',ms:700},
      /* the village */
      wAt('town',632,671,7),{run:()=>{ G.clock=25*60+30; OP.mv=[]; NIGHT1.shade={x:566,y:596,left:true,k:1.2}; placeImg('backlane'); placeExtras('backlane'); }},opReady,{fade:'in',ms:800},wSlip([[500,540],[438,470],[430,392],[424,236],[424,196]],0.23),wGo([[566,604]],{run:true}),opDone('K'),{wait:350}],WELLW.hoa,
    [wGo([[430,482]],{run:true}),opDone('K'),wShade(null),{wait:700},wPan(-1),opFace(6),{wait:1700},wPan(1),opFace(2),{wait:1700}],WELLW.where,
    [wGig(300,60,0.9),opFace(0),opLook(330,200),{wait:300},wShade({x:392,y:150,left:true,k:1.2}),wSlip([[330,104],[262,66],[200,20]],0.17),{run:()=>scratchSound(9)},wGone,wShade(null),opLookBack,wGo([[425,212],[258,74]],{run:true}),opNear('K',110),{fade:'out',ms:800},
      /* the lane */
      wAt('backlane',1187,524,6),{run:()=>{ G.clock=25*60+36; OP.mv=[]; NIGHT1.shade={x:760,y:488,left:true,k:1.15}; }},opReady,opLook(960,470),{fade:'in',ms:900},wGo([[812,494]],{run:true}),{wait:300},opLook(722,452),{wait:350},wSlip([[676,474],[648,452]],0.34),wGone,
      {run:()=>{ Object.assign(NIGHT1.shade,{over:474,look:true}); }},{wait:420},wSlip([[640,428],[634,408]],0.3),wGone,wShade(null),{run:()=>{ scratchSound(5); WELL.rope=G.t; }},opDone('K')],WELLW.gone,
    [opLookBack,wGo([W_ROUTE.lane],{dir:0}),opDone('K'),opLook(630,410),opClose(1.25),{wait:2200},{run:()=>{ sfxAt('well_play'); setTimeout(()=>sfxAt('well_play',0.45),520); }}],WELLW.said,[{wait:900}],WELLW.lid,
    [{run:()=>askWell(true)}]));
  story.fade=1; }
/* down the rope, or not: the second night's way on, and A at the well any time after */
function askWell(night){ const A=WELLW.ask, S=wellS(), T=night||S.night; if(night){ S.open=G.day; S.night=1; }
  const quit=()=>{ if(!T){ G.scene='world'; return; } playStory(WELLW.notNow.concat([{fade:'out',ms:1300},{run:wellBed}])); };
  askFolk(null,{title:A.title,sub:A.sub[night?0:1],answers:[{name:A.down,say:{run:()=>playStory((night?WELLW.down:[]).concat([{run:wellClimbDown}]))}},{name:T?A.no:A.later,say:{run:quit}}],none:{run:quit}}); }
function wellNightOff(){ WELL.night=false; NIGHT1.on=false; NIGHT1.shade=null; OP.mv=[]; OP.cam=null; OP.z=OP.zTo=1; dizzyGone(); }
function wellClimbDown(){ wellNightOff(); ropeCreak(5); G.scene='world'; goTo('wellbottom'); }
/* home, and into bed: the night's sleep, and the morning, are the game's own (14-daytime.js) */
function wellBed(){ const S=wellS(); delete S.night; wellNightOff(); sleep={phase:'out',t:1e6,early:false,nap:0}; setMusic(null); G.scene='sleep'; }
/* (that night, down there: the clock's hand waits for her) */
const wellIn=()=>!G.indoors&&dungOf(G.area)==='well';
tickClock=(was=>function(dt){ const S=wellS(); if(S.night&&S.seen!==G.day) delete S.night;          /* (carried home from down there, say) */
  if(S.night&&(wellIn()||G.area==='backlane')) return; return was(dt); })(tickClock);

/* the well in the lane: its ring of stones, traced for the gold outline, and its rope still swinging that night */
const WELL_RING={x:622,y:440,rx:64,ry:36,pts:[[542,378],[546,398],[546,428],[551,452],[566,466],[600,474],[640,474],[676,464],[694,448],[698,420],[702,392],[698,372],[684,360],[660,349],[628,344],[592,348],[560,360]]};
const nearWell=()=>G.area==='backlane'&&!G.indoors&&Math.hypot((G.player.x-WELL_RING.x)/1.25,(G.player.y+9-WELL_RING.y)*1.25)<76;
function wellTarget(){ if(!nearWell()) return null; const H=typeof HL_SHAPES!=='undefined'&&HL_SHAPES.backlane; return H&&H.well?shapeT('backlane','well',{over:true}):{poly:WELL_RING.pts,y:476,over:true}; }
function wellAct(){ if(!nearWell()||NIGHT1.on) return false; G.player.dir=dirFromVec(WELL_RING.x-G.player.x,WELL_RING.y-30-G.player.y-9); G.player.moving=false;
  if(wellOpen()){ if(!wellS().open) wellS().open=G.day; askWell(false); return true; }
  const n=WELL.looks.before=(WELL.looks.before||0)+1, L=WELLW.before[Math.min(n,WELLW.before.length)-1];
  playStory(L.concat([{wait:900},{run:()=>sfxAt('well_giggle',0.12)},{wait:1500}])); return true; }
{ const h=DUNG.backlane||(DUNG.backlane={}), t=h.target, a=h.act, e=h.ents; h.target=()=>wellTarget()||lookTarget()||(t?t():null); h.act=()=>wellAct()||lookAct()||(a?a():false); h.ents=cam=>(e?e(cam)||[]:[]).concat(shadeEnts(cam)); }
{ const h=DUNG.town||(DUNG.town={}), e=h.ents; h.ents=cam=>(e?e(cam)||[]:[]).concat(shadeEnts(cam)); }
PLACES.backlane.arrive.wellbottom={x:640,y:481,dir:4,fixed:true};

/* ================= in the dark ================= */
const WELL_LIT={up:32,la:0.96,col:'#ffd08a'}, WELL_DARK={wellbottom:{rgb:[18,18,40],a:0.86,r:118,...WELL_LIT,la:0.8},crawl:{rgb:[15,13,30],a:0.88,r:122,...WELL_LIT},playroom:{rgb:[17,13,32],a:0.87,r:124,...WELL_LIT}};      /* (up: how high her light is, about her middle, so her face is as well lit as her boots) */
/* where the giggle is, and how soon again */
const HOLE={x:817,y:214};
function gigTick(dt){
  const P=G.player, S=wellS(); if(S.doll||WBOX.on||WD.st&&WD.st!=='sit') return;
  let at=0, x=0, y=P.y, over=false;
  if(G.area==='wellbottom'){ x=470; y=240; }
  else if(G.area==='crawl'){ at=P.x<300?0:P.x<520?1:P.x<735?2:3; if(at===1) x=P.x-150; else if(at===2) over=true; else { x=P.x<300?Math.max(P.x+230,560):980; y=300; } }
  else { x=HOLE.x; y=HOLE.y; }
  if(at!==WELL.at){ if(WELL.at>=0||G.area!=='crawl') WELL.gig=Math.min(WELL.gig,650); WELL.at=at; }
  WELL.gig-=dt; if(WELL.gig>0) return; WELL.gig=rnd(5200,8800);
  wellGiggle(x,y,over?0.6:0.72,over);
  if(over) for(let i=0;i<16;i++) WELL.dust.push({x:P.x+rnd(-34,34),y:P.y-rnd(112,132),vy:rnd(0.02,0.05),g:P.y+rnd(-4,16),t:-rnd(0,900),s:rnd(0.7,1.7)}); }          /* (something's gone over: a little earth comes down) */
function dustTick(dt){ WELL.dust=WELL.dust.filter(d=>{ d.t+=dt; if(d.t<0) return true; d.vy+=0.00016*dt; d.y+=d.vy*dt; return d.y<d.g; }); }
function drawDust(cam){ if(!WELL.dust.length) return; b.fillStyle='#8a6a48'; WELL.dust.forEach(d=>{ if(d.t>=0) b.fillRect(d.x-cam.x,d.y-cam.y,d.s,d.s*1.5); }); }

/* ================= what's down there =================
   LOOKS: [name (of its outline, js/data/highlights.js, else the oval here), its lines in WELLW, where she stands (feet: x, y, how far each way), the oval round it] */
const LOOKS={
  backlane:[['house','notches',[448,289,30,20],[440,222,30,60]]],
  wellbottom:[['backlane','',[250,282,36,22],[240,214,13,58]],['lid','lid2',[178,318,40,18],[140,232,30,34]],['bucket','bucket',[88,320,40,20],[100,262,20,26]],['handprints','handprints',[214,264,20,20],[211,172,20,20]],['bone','bone',[292,272,20,16],[288,247,14,11]],['prints2','handprints',[330,286,36,18],[306,178,24,34]]],
  crawl:[['tomatoes','tomatoes',[688,362,36,22],[638,220,46,86]],['chewed','chewed',[644,364,26,24],[634,333,50,18]],['floor','floor',[450,358,58,32],[450,82,82,42]],['handprints','prints',[508,352,22,20],[504,192,26,26]],['prints2','prints',[348,372,38,22],[330,214,30,46]],['backwall','wall',[250,392,54,26],[233,142,60,56]]],
  playroom:[['string','string',[234,314,32,20],[250,306,34,16]],['shiny','shiny',[128,326,56,30],[150,110,44,60]],['teaset','teaset',[300,320,36,24],[326,222,70,30]],['jar','jar',[352,312,24,26],[366,176,28,40]],['beds','beds',[522,284,54,26],[524,206,68,46]],['beds2','beds',[668,316,46,30],[660,244,64,40]],['hole','hole',[786,346,48,28],[818,166,50,62]],['bed3','beds',[686,372,40,32],[768,398,86,50]]],
};
const LOOK_UP={floor:170,backwall:215,tomatoes:225};
const BUTTONS={x:282,y:376};
function lookNear(){ const L=LOOKS[G.area]; if(!L||NIGHT1.on) return null; const P=G.player, x=P.x, y=P.y+9;
  if(G.area==='crawl'&&!wellS().btn&&Math.hypot(x-BUTTONS.x,(y-BUTTONS.y)*1.3)<34) return {n:'buttons',o:[BUTTONS.x,BUTTONS.y,13,7]};
  let best=null, bd=1; for(const [n,w,[cx,cy,rx,ry],o] of L){ const d=Math.hypot((x-cx)/rx,(y-cy)/ry); if(d<bd){ bd=d; best={n,w,o}; } } return best; }
function lookTarget(){ const q=lookNear(); if(!q) return null; const H=typeof HL_SHAPES!=='undefined'&&HL_SHAPES[G.area]; return H&&H[q.n]?shapeT(G.area,q.n,{over:true}):{oval:q.o,over:true}; }
function lookAct(){ const q=lookNear(), S=wellS(), P=G.player; if(!q) return false; P.dir=dirFromVec(q.o[0]-P.x,q.o[1]-P.y-9); P.moving=false; WELL.gig=Math.max(WELL.gig,2600);
  if(q.n==='buttons'){ playStory(WELLW.buttons.concat([{run:()=>{ S.btn=G.day; G.goods.button=(G.goods.button||0)+2; (G.lore.found||(G.lore.found={})).button=1; }},{popup:WELLW.gotButtons,item:{good:'button'}}])); return true; }
  if(q.n==='backlane'){ if(wellS().night) wellRopeUp(); else { ropeCreak(4); goTo('backlane'); } return true; }
  const w=q.n==='teaset'&&wellBeaten()?'chair':q.n==='house'&&wellBeaten()?'notches2':q.w, k=G.area+w, n=WELL.looks[k]||0, L=WELLW[w][n%WELLW[w].length]; WELL.looks[k]=n+1;
  /* (what's up high, out of the view on a wide screen: she looks up at it) */
  const up=LOOK_UP[q.n]; if(up){ const f=L, B=[{run:()=>{ WELL.pan=true; opLook(q.o[0]*0.55+P.x*0.45,up).run(); }},{wait:900}], E=[opLookBack,{until:()=>!OP.cam},{run:()=>{ WELL.pan=false; }}];
    if(q.n!=='floor'){ playStory(B.concat(f,E)); return true; }
    /* (the President, pacing over her head: his steps stop, and then him) */ const pace=i=>({run:()=>sfxAt('step_wood',0.5,'other',(i%2?1:-1)*0.35)}); playStory(B.concat([0,1,2,3].flatMap(i=>[pace(i),{wait:400}]),[{wait:700}],L,[{wait:500},pace(4),{wait:400},pace(5)],E)); return true; }
  playStory(L.slice()); return true; }
const wellRopeUp=()=>playStory([{run:()=>ropeCreak(5)},{fade:'out',ms:1300},{wait:900},{run:wellBed}]);
/* the painted rope ends in the air; the rest of it, and a coil on the floor (tools/build_well_rope.py), which she keeps off: right under it, it hung over her */
const WELL_ROPE={x:200,y:156,w:84,h:124,foot:262}; let IMG_WROPE=null;
function wellRopeEnts(cam){ if(!IMG_WROPE) IMG_WROPE=fetchImg('assets/sprites/well_rope.png'); const R=WELL_ROPE; return imgOk(IMG_WROPE)?[{y:R.foot,f:()=>b.drawImage(IMG_WROPE,R.x-cam.x,R.y-cam.y,R.w,R.h)}]:[]; }
const ropeSolid=(x,y)=>Math.hypot((x-240)/27,(y-261)/11)<1;
PLACES.wellbottom.arrive.backlane={x:286,y:291,dir:4,fixed:true};
/* the third place at the table, a leaf for a plate and a bottle cap; and Bella's two buttons */
function drawThird(cam){ const x=388-cam.x, y=241-cam.y; b.save(); b.translate(x-13,y+3); b.rotate(-0.12); b.fillStyle='#6f8f45'; b.strokeStyle='#26301a'; b.lineWidth=1.1; b.beginPath(); b.moveTo(-10,0); b.quadraticCurveTo(-2,-6,10,-1); b.quadraticCurveTo(0,6,-10,0); b.fill(); b.stroke(); b.lineWidth=0.7; b.beginPath(); b.moveTo(-8,0); b.lineTo(8,-1); b.stroke(); b.restore();
  b.save(); b.translate(x+5,y-1); b.lineWidth=1; b.strokeStyle='#2c2016'; b.fillStyle='#b8902e'; b.beginPath(); for(let i=0;i<=22;i++){ const a=i/22*TAU, r=i%2?5.4:4.5; b.lineTo(Math.cos(a)*r,Math.sin(a)*r*0.6); } b.closePath(); b.fill(); b.stroke(); b.fillStyle='#f0dca0'; b.beginPath(); b.ellipse(0,-0.6,3.4,1.9,0,0,TAU); b.fill(); b.restore(); }
function drawButtons(cam){ if(wellS().btn) return; [[-6,0,'#d84a5a'],[5,3,'#e8b84a']].forEach(([dx,dy,col])=>{ const x=BUTTONS.x+dx-cam.x, y=BUTTONS.y+dy-cam.y; b.fillStyle='rgba(20,12,8,.4)'; b.beginPath(); b.ellipse(x+0.8,y+1.4,4.4,2.6,0,0,TAU); b.fill(); b.fillStyle=col; b.strokeStyle='#2a1a14'; b.lineWidth=0.9; b.beginPath(); b.ellipse(x,y,4,2.5,0,0,TAU); b.fill(); b.stroke(); b.fillStyle='#2a1a14'; b.fillRect(x-1.5,y-0.7,1,1); b.fillRect(x+0.6,y-0.7,1,1); }); }

/* the brambles over the small hole: the gates' own pieces (62-gates.js), over the painted ones; they let go a little while the music box plays */
/* (only inside the hole, cut along its painted rim, and with no shade on the ground: it's up in the wall) */
const HOLE_BR=[['arch left',-34,8,64,0.4],['arch right',36,10,66,1.9],['tangle',-20,2,92,2.7],['thicket',22,0,94,0.9],['shoots',-4,14,34,3.6],['creeper',14,18,26,5.1,true]];
let holeLoose=0;
function holeRim(cam){ const S=HL_SHAPES.playroom&&HL_SHAPES.playroom.hole; if(!S) return; const n=S.length, mid=i=>[(S[i%n][0]+S[(i+1)%n][0])/2-cam.x,(S[i%n][1]+S[(i+1)%n][1])/2-cam.y];
  b.beginPath(); b.moveTo(...mid(0)); for(let i=1;i<=n;i++) b.quadraticCurveTo(S[i%n][0]-cam.x,S[i%n][1]-cam.y,...mid(i)); b.closePath(); b.clip(); }
function holeEnts(cam){ if(!bramblesImg()) return []; const L=holeLoose; return [{y:250,o:'hole',f:()=>{ b.save(); holeRim(cam); HOLE_BR.forEach(([n,dx,dy,h,ph,flip])=>drawBrambles(b,{n,flat:1,h:h*(1-0.2*L),ph,s:0.008+0.012*L,flip},HOLE.x+dx*(1+0.62*L)-cam.x,240+dy+5*L-cam.y,1-0.22*L)); b.restore(); }}]; }

/* ================= the Doll at the table =================
   WD.st: 'sit' (slumped, her box going), 'up' (her head coming up: the box has stopped), 'wait' (looking at her), 'down' (back as she was) */
const DOLL_AT={x:446,y:300}, DOLL_NEAR=[84,64], DOLL_LV=23, WD={st:'',t:0,arm:true};
const dollHere=()=>G.area==='playroom'&&!wellBeaten(), dollS=()=>pestMapS('doll')*placeKait(DOLL_AT.y)/WORLD_ZOOM*0.305;          /* (as tall as Kaitlyn, standing, and a bit) */
const dollFrame=()=>WD.st==='up'?clamp(13+WD.t/1700*11,13,24):WD.st==='wait'?24:WD.st==='down'?clamp(7+WD.t/900*6,7,13):13;
function dollEnts(cam){ if(!dollHere()) return []; if(!enemySheet('doll')) return []; const at=()=>[DOLL_AT.x-cam.x,DOLL_AT.y-cam.y], pose={kind:'attack',f:dollFrame()};
  return [{y:DOLL_AT.y,o:'doll',sh:c=>{ const [x,y]=at(); groundShadow(c,cc=>drawEnemyArt(cc,'doll',0,0,dollS(),pose),x,y,20,0,'welldoll'+Math.round(pose.f)); },f:()=>{ const [x,y]=at(); drawEnemyArt(b,'doll',x,y,dollS(),pose); }}]; }
const dollSolid=(x,y)=>dollHere()&&Math.hypot((x-DOLL_AT.x)/33,(y-DOLL_AT.y+3)/14)<1;
const nearDoll=(f=1)=>dollHere()&&Math.hypot((G.player.x-DOLL_AT.x)/(DOLL_NEAR[0]*f),(G.player.y+9-DOLL_AT.y)/(DOLL_NEAR[1]*f))<1;
function dollTick(dt){
  holeLoose+=((WBOX.on?1:0)-holeLoose)*(1-Math.exp(-dt/(WBOX.on?900:260)));
  if(!dollHere()){ WD.st=''; boxStop(); return false; }
  enemySheet('doll'); enemySheet('dollleft'); enemySheet('dollright'); WD.t+=dt; if(!WD.st){ WD.st='sit'; WD.t=0; WD.arm=true; }
  if(WD.st==='down'&&WD.t>900){ WD.st='sit'; WD.t=0; }
  if(WD.st==='sit'){ boxStart(); boxTick(330,230); }
  if(!nearDoll(1.25)) WD.arm=true;
  if(WD.arm&&WD.st==='sit'&&G.scene==='world'&&!story&&nearDoll()&&enemySheet('doll')){ dollWakes(); return true; }
  return false; }
function dollWakes(){ WD.arm=false; const S=wellS(), first=!S.met; S.met=S.met||G.day;
  playStory([{run:()=>{ boxStop(); G.player.moving=false; G.player.dir=dirFromVec(DOLL_AT.x-G.player.x,DOLL_AT.y-G.player.y-9); }},{wait:first?1300:500},{run:()=>{ WD.st='up'; WD.t=0; sfxAt('doll_up'); }},{until:()=>{ WD.t+=16; return dollFrame()>=24; }},{run:()=>{ WD.st='wait'; }},{wait:first?700:200}].concat(first?[]:WELLW.again,[{run:askSit}])); }
function askSit(){ const A=WELLW.sit, S=wellS(), no=()=>{ WD.st='down'; WD.t=0; G.scene='world'; };
  askFolk(null,{title:A.title,sub:A.sub,answers:[{name:A.yes,say:{run:()=>playStory((S.sat?[]:WELLW.poured).concat([{run:()=>{ S.sat=G.day; G.scene='world'; dollFight(); }}]))}},{name:A.no,say:{run:no}}],none:{run:no}}); }
/* (a fight down there: the same dark at the edges, and a little of it over everyone) */
let WELL_VIG=null;
tintBand=(was=>function(c,y0,y1){ if(!wellIn()) return was(c,y0,y1); const w=DRAW_W, k=w+','+y0+','+y1; if(!WELL_VIG||WELL_VIG.k!==k){ const g=c.createRadialGradient(0,0,0.34,0,0,1); g.addColorStop(0,'rgba(14,10,34,.10)'); g.addColorStop(0.55,'rgba(12,8,30,.36)'); g.addColorStop(1,'rgba(8,5,22,.78)'); WELL_VIG={k,g}; }
  const rx=w*0.66, ry=(y1-y0)*0.6; c.save(); c.translate(w/2,y0+(y1-y0)*0.46); c.scale(rx,ry); c.fillStyle=WELL_VIG.g; c.fillRect(-w/2/rx,-(y1-y0)*0.46/ry,w/rx,(y1-y0)/ry); c.restore(); })(tintBand);
function dollFight(){ enterBattle({species:'doll',lv:DOLL_LV,x:DOLL_AT.x,y:DOLL_AT.y,hp:pestStats('doll',DOLL_LV).hp}); if(G.scene!=='battleIn'){ WD.st='down'; WD.t=0; } }

/* ================= the three places ================= */
const wellTick=dt=>{ if(G.scene==='world'&&!story) gigTick(dt); dustTick(dt); return false; };
Object.assign(DUNG.wellbottom||(DUNG.wellbottom={}),{dark:()=>WELL_DARK.wellbottom,a:['backlane'],noHome:true,max:1,target:lookTarget,act:lookAct,tick:wellTick,over:drawDust,ents:cam=>[...wellRopeEnts(cam),...shadeEnts(cam)],solid:ropeSolid,
  enter(){ const S=wellS(); WELL.at=-1; WELL.gig=2600; if(!S.down){ S.down=G.day; playStory([{wait:900},{run:()=>wellGiggle(470,240,0.72)},{wait:2100}].concat(WELLW.dark)); } }});
Object.assign(DUNG.crawl||(DUNG.crawl={}),{dark:()=>WELL_DARK.crawl,noHome:true,max:2,target:lookTarget,act:lookAct,tick:wellTick,over:drawDust,under:drawButtons,ents:shadeEnts,enter(){ if(!wellBeaten()) enemySheet('doll'); WELL.at=-1; WELL.gig=1500; WELL.dust=[]; }});
Object.assign(DUNG.playroom||(DUNG.playroom={}),{dark:()=>WELL_DARK.playroom,lights:()=>[{x:HOLE.x,y:HOLE.y-36,r:92,col:'#9a7aff',a:0.34+0.3*holeLoose,core:0}],noHome:true,max:()=>wellBeaten()&&wellS().doll<G.day?1:0,over:drawDust,
  target:()=>nearDoll()&&WD.st==='sit'?sizeT('doll',DOLL_AT.x,DOLL_AT.y,190,190):lookTarget(),act:()=>{ if(nearDoll()&&WD.st==='sit'){ dollWakes(); return true; } return lookAct(); },
  tick(dt){ if(dollTick(dt)) return true; return wellTick(dt); },solid:dollSolid,
  ents:cam=>[{y:290.4,f:()=>drawThird(cam)},...holeEnts(cam),...dollEnts(cam),...tornEnts(cam),...shadeEnts(cam)],
  /* the first time: it's just ahead of her, and it knows the way */
  enter(){ const S=wellS(); WELL.at=-1; WELL.gig=3000; WD.st=''; holeLoose=wellBeaten()?0:1; enemySheet('doll');
    if(!S.slip&&!wellBeaten()){ S.slip=G.day; boxStart(); WD.st='sit';
      playStory([{run:()=>{ NIGHT1.on=true; NIGHT1.shade={x:560,y:372,left:false,look:true,k:1.2}; }},opLook(620,300),{wait:1500},opLook(700,290),wSlip([[640,350],[730,332],[790,300],[812,262]],0.17),{run:()=>scratchSound(9)},wGone,{run:()=>{ NIGHT1.shade.path=[[822,196]]; NIGHT1.shade.sp=0.1; NIGHT1.shade.over=249; }},wGone,wShade(null),wGig(HOLE.x,HOLE.y,0.7),{wait:1500},opLookBack,{until:()=>!OP.cam},{run:()=>{ NIGHT1.on=false; }}]); } },
  leave(){ boxStop(); WD.st=''; }});
/* (the box goes on through a scene, but not through a fight, a menu that covers her, or another place) */
opTick=(was=>function(dt){ was(dt); const C=OP.cam; if(C&&WELL.pan&&!NIGHT1.on){ const P=G.player; if(C.back||G.scene!=='story'){ C.back=true; C.tx=P.x; C.ty=P.y; } const k=1-Math.exp(-dt/420); C.x+=(C.tx-C.x)*k; C.y+=(C.ty-C.y)*k; if(C.back&&Math.hypot(C.tx-C.x,C.ty-C.y)<1){ OP.cam=null; WELL.pan=false; } } if(WBOX.on){ if(!dollHere()||G.indoors||['battleIn','battle','title'].includes(G.scene)) boxStop(); else if(G.scene!=='world'){ boxTick(330,230); if(G.scene==='story'&&G.area==='playroom') holeLoose+=(1-holeLoose)*(1-Math.exp(-dt/900)); } } })(opTick);

/* ================= DOLL FIGHT =================
   The Doll (Lv.23, a boss of the story's: `few`). Whole: she swings an arm (Rag Arm), goes round and round into everybody (Merry-Go-Round), winds her music
   box (Music Box: some of them nod off), and picks up her skirt, which is all the warning there is: next round she bows, onto everyone (Curtsey: brace).
   At half her HP she tears in two, One Half and The Other Half (dollleft, dollright). They have two turns a round between them, each taken by whichever's
   been hurt more since the last (dollWho). They hold out their hands to each other, and it does nothing at all. One left standing alone looks about for the
   other, threads a needle, and sews her back on: the Doll again, with what the one had and DOLL_SEW of the whole (once she's sewn she stays sewn).
   B.doll is what's going on: {f, hurt, lift, alone, tear, sew, snap}. */
const DOLL_HALF=0.36, DOLL_SEW=0.2, DOLL_ALONE=['','','look','','needle','sew'],          /* (what each of her turns alone is: '' an ordinary one) */
  WR=(o)=>({fx:'bash',w:0,...o});
Object.assign(PESTS,{
  doll:{name:"Doll",hp:2900,acts:2,atk:185,def:12,agi:11,xp:7900,coin:150,min:1,col:'#6a88b0',lv:DOLL_LV,where:'playroom',boss:true,few:true,noChamp:true,size:1,
    intro:"The Doll gets up from the table.",noFlee:"She has hold of your sleeve.",outro:"",about:"She only wanted company for tea.",
    skills:[{name:"Rag Arm",kind:'hit',pow:0.62,w:3,fx:'bash',atk:'attack2'},{name:"Merry-Go-Round",kind:'all',pow:0.36,w:2,fx:'zoom',atk:'attack2',ms:1500},{name:"Music Box",kind:'all',pow:0,w:0,st:'sleep',p:0.36,fx:'wail',ms:3300,box:true},
      {name:"Curtsey",kind:'all',pow:0.8,w:0,fx:'bash',atk:'attack',ms:1700,bow:true},{name:"Picks Up Her Skirt",kind:'doll',do:'lift',pow:0,w:0,fx:'gloom',hid:true}]},
  dollleft:{name:"One Half",proper:true,hp:1260,atk:215,def:12,agi:11,xp:1,coin:0,min:1,col:'#6a88b0',lv:DOLL_LV,where:'playroom',boss:true,noChamp:true,noLore:true,size:1,noFlee:"She has hold of your other sleeve.",
    skills:[{name:"Rag Arm",kind:'hit',pow:0.6,w:3,fx:'bash'},{name:"Loose Stuffing",kind:'hit',pow:0.4,w:2,st:'blind',p:0.35,fx:'ball'},{name:"Holds Out Her Hand",kind:'doll',do:'hand',pow:0,w:0,fx:'gloom',hid:true,atk:'attack'},{name:"Threads a Needle",kind:'doll',do:'alone',pow:0,w:0,fx:'gloom',hid:true}]},
  dollright:{name:"The Other Half",proper:true,hp:1260,atk:215,def:12,agi:11,xp:1,coin:0,min:1,col:'#6a88b0',lv:DOLL_LV,where:'playroom',boss:true,noChamp:true,noLore:true,size:1,noFlee:"She has hold of your other sleeve.",
    skills:[{name:"Kick Up",kind:'hit',pow:0.56,w:3,fx:'bash'},{name:"Pirouette",kind:'multi',hits:3,pow:0.27,w:2,fx:'zoom'},{name:"Holds Out Her Hand",kind:'doll',do:'hand',pow:0,w:0,fx:'gloom',hid:true},{name:"Threads a Needle",kind:'doll',do:'alone',pow:0,w:0,fx:'gloom',hid:true}]},
});
UP_ON_WIN.push('doll');
const dollOn=()=>B&&!B.over&&B.doll, dSk=(sp,n)=>PESTS[sp].skills.find(s=>s.name===n);
/* the pick (pickFoeSkill): what she does, whole or in halves */
function dollPick(f){ const D=B.doll, r=B.roundN||1, sp=f.sp;
  if(sp==='doll'){ if(D.lift&&r>D.lift){ D.lift=0; D.bowAt=r; return dSk(sp,"Curtsey"); }
    if(!D.lift&&r>=2&&r>=(D.bowAt||0)+3&&Math.random()<0.5){ D.lift=r; return dSk(sp,"Picks Up Her Skirt"); }
    const awake=B.party.filter(id=>standing(id)&&!has(id,'sleep')).length; if(r>=(D.boxAt||-9)+3&&awake>1&&!D.lift&&Math.random()<0.4){ D.boxAt=r; return dSk(sp,"Music Box"); }
    return Math.random()<0.62?dSk(sp,"Rag Arm"):dSk(sp,"Merry-Go-Round"); }
  const other=B.foes.find(g=>g!==f&&g.hp>0&&PESTS[g.sp]); if(!other){ D.alone=(D.alone||0)+1; if(DOLL_ALONE[Math.min(D.alone,DOLL_ALONE.length-1)]) return dSk(sp,"Threads a Needle"); }
  else if(D.reach!==f&&Math.random()<(D.reach?0.75:0.3)) { D.reach=D.reach?null:f; D.second=!D.reach; return dSk(sp,"Holds Out Her Hand"); }
  const L=PESTS[sp].skills.filter(s=>s.w>0); return pickWeighted(L); }
/* a custom move landing (foeHits) */
/* (what's said of it, as she starts on it and as it's done: these say it instead of their names) */
function dollSays(f,sk){ const D=B.doll, l=f.sp==='dollleft', a=DOLL_ALONE[Math.min(D.alone||0,DOLL_ALONE.length-1)];
  return sk.do==='lift'?WELLW.lift:sk.do==='hand'?WELLW.hand[l?0:1][D.second?1:0]:a==='look'?WELLW.alone:WELLW.needle; }
function dollDo(f,sk){ const D=B.doll; focus(f); const said=dollSays(f,sk);
  if(sk.do==='lift'){ for(let i=0;i<10;i++) glow({x:EX+rnd(-46,46),y:EY+50-rnd(0,8),vy:-rnd(0.02,0.05),size:rnd(2,3.4),life:rnd(600,1000),col:i%2?'#9ab8e8':'#e8f0ff',fin:true}); }
  else if(sk.do==='hand'){ D.near=Math.min(3,(D.near||0)+1); D.second=false; }
  else { const a=DOLL_ALONE[Math.min(D.alone||0,DOLL_ALONE.length-1)]; if(a==='sew'){ D.sew=f; return; } if(a==='needle') stitchSound(2); }
  B.log=big(said); }
/* stuffing in the air */
function stuffing(x,y,n){ for(let i=0;i<n;i++) glow({x:x+rnd(-18,18),y:y+rnd(-46,40),vx:rnd(-0.09,0.09),vy:-rnd(0.01,0.09),g:0.00009,size:rnd(2.4,5),life:rnd(700,1300),col:i%3?'#f0e6cc':'#cdbb94',fin:true}); }
/* torn down the seam: the whole one gives way to two */
function dollTear(){ const D=B.doll, f=D.f, me=B; D.tear=0; D.torn=true; B.turn='busy'; focus(f); f.shake=900; f.flash=200; clothRip(); B.stopT=Math.max(B.stopT||0,140); quake(3,420); B.log=big(WELLW.tear);
  bLater(()=>{ if(B!==me||B.over) return; const over=Math.max(0,f.maxhp*0.5-D.at), hp=Math.max(Math.round(f.maxhp*DOLL_HALF*0.6),Math.round(f.maxhp*DOLL_HALF-over/2)), mx=Math.round(f.maxhp*DOLL_HALF);
    const half=(sp,slot)=>({sp,lv:f.lv,hp,maxhp:mx,atk:f.atk,def:f.def,agi:f.agi,xp:0,coin:0,name:PESTS[sp].name,boss:true,champ:false,slot,st:{roundN:f.st.roundN},fade:0,flash:0,shake:0,mad:true,half:slot?1:-1});
    D.base={maxhp:f.maxhp,atk:f.atk}; D.split=G.t; D.hurt=[0,0]; D.lift=0; const [px,py]=[EX,EY]; B.foes=[half('dollleft',0),half('dollright',1)]; B.lastFoe=B.foes[0]; B.wane=null; f.hp=0;      /* (so what was picked for her goes to one of them: runPlan) */
    let n=0; B.order=B.order.map(o=>typeof o==='number'?n++:o).filter(o=>typeof o!=='number'||o<2); foeLines(); stuffing(px,py,26); burst(px,py,'#e8dcc0',14,0.14); bLater(nextActor,1500); },620); }
/* and sewn up again */
function dollSewn(){ const D=B.doll, f=D.sew, me=B; D.sew=null; D.alone=0; B.turn='busy'; focus(f); stitchSound(4); B.log=big(WELLW.sewn); f.flash=260; stuffing(EX,EY,10);
  bLater(()=>{ if(B!==me||B.over) return; const W=D.f, hp=Math.min(Math.round(D.base.maxhp*0.62),Math.round(f.hp+D.base.maxhp*DOLL_SEW)); D.sewn=true; f.hp=0; Object.assign(W,{hp,maxhp:D.base.maxhp,atk:D.base.atk,st:{roundN:f.st.roundN},fade:0,flash:300,shake:0,mad:true,slot:0,goneFx:false,linger:false}); D.split=0; D.lift=0; D.boxAt=B.roundN;
    B.foes=[W]; B.lastFoe=W; B.wane=null; let had=false; B.order=B.order.filter(o=>typeof o!=='number'||!had&&(had=true)).map(o=>typeof o==='number'?0:o); foeLines(); bLater(nextActor,1200); },1500); }
{ const start=startBattle; startBattle=function(pest,...a){ const r=start(pest,...a); if(B&&pest.species==='doll'){ enemySheet('dollleft'); enemySheet('dollright'); B.doll={f:B.foes[0],hurt:[0,0],snap:{}}; B.party.forEach(id=>{ const M=member(id); B.doll.snap[id]=[M.hp,M.mp]; }); } return r; };
  const pick=pickFoeSkill; pickFoeSkill=function(f){ if(!dollOn()||f.st.hush>0) return pick(f); const sk=dollPick(f); return sk; };
  const turn=foeTurn; foeTurn=function(f,force){ const D=dollOn(); if(D&&!force){ if(D.torn&&!D.sewn){ const L=B.foes.filter(g=>g.hp>0); if(L.length>1){ const w=D.hurt[0]===D.hurt[1]?f:B.foes[D.hurt[0]>D.hurt[1]?0:1]; f=w; D.alone=0; } D.hurt[B.foes.indexOf(f)]=0; } }
    const r=turn(f,force), own=D&&B&&B.prep&&B.prep.f===f&&PESTS[f.sp].skills.find(s=>s.kind==='doll'&&s.name===B.log); if(own) B.log=big(dollSays(f,own));
    if(D&&B&&B.prep&&B.prep.f===f&&B.log==="Music Box"){ B.log=WELLW.box; duckMusic(4.6); bLater(()=>boxPhrase(D.boxN=(D.boxN||0)%2,0.34,fxOut())&&D.boxN++,Math.max(0,PREP_MS-250)); } return r; };
  const hits=foeHits; foeHits=function(f,sk,...a){ if(sk&&sk.kind==='doll'&&dollOn()){ dollDo(f,sk); return; } return hits(f,sk,...a); };
  const up=getsUp; getsUp=function(f){ const D=dollOn(); if(!D||f.sp!=='doll'||D.torn) return up(f); if(f.hp>f.maxhp*0.5) return false; f.mad=true; if(!D.tear){ D.tear=1; D.at=f.hp; } else D.at=Math.min(D.at,f.hp); f.hp=Math.max(1,f.hp); return true; };
  const hit=hitFoe; hitFoe=function(f,dmg,label){ const r=hit(f,dmg,label), D=dollOn(); if(D&&D.torn&&!D.sewn){ const i=B.foes.indexOf(f); if(i>=0) D.hurt[i]+=r||0; } return r; };
  const due=()=>{ const D=dollOn(); if(!D||B.pending>0) return false; if(D.tear&&!D.torn){ dollTear(); return true; } if(D.sew){ if(D.sew.hp>0){ dollSewn(); return true; } D.sew=null; } return false; };
  const after=afterAction; afterAction=function(){ if(due()) return; return after(); };
  const next=nextActor; nextActor=function(){ if(due()) return; return next(); };
  /* the halves: side by side, coming apart from where she stood, and a little nearer each other with every hand held out */
  const spot=foeSpot; foeSpot=function(f){ const D=B&&B.doll; if(!D||!f.half) return spot(f); const q=spot(D.f), p={...q}, k=clamp((G.t-(D.split||0))/800,0,1), e=1-(1-k)*(1-k), w=(WIDE?92:58)-(D.near||0)*(WIDE?11:7);
    p.x=q.x+f.half*w*e; p.y=q.y+f.half*(WIDE?16:13)*e; p.s=foeSize(f.sp,p.y); return p; };
  const bars=foeBarAt; foeBarAt=function(){ const D=B.doll; if(D&&D.torn&&!D.sewn){ const k=(D.near||0)+':'+(G.t-D.split<900?G.t|0:0); if(D.barK!==k){ D.barK=k; B.barAt=null; } } return bars(); };
  /* counted once, as the Doll; what she's worth however she was beaten */
  const win=winRewards; winRewards=function(){ const D=B.doll; if(!D) return win(); const W=D.f, foes=B.foes; W.fled=false; B.foes=[W]; try{ return win(); } finally{ B.foes=foes; } };
  const end=endBattle; endBattle=function(){ const D=B&&B.doll; if(!D) return end(); const over=B.over;
    if(over==='win'){ end(); if(over==='win') dollBeaten(); return; }
    /* lost: nothing dropped, nobody hurt for days. She wakes at the tunnel's end, tucked in */
    for(const id in D.snap){ const M=member(id); if(M){ M.hp=Math.max(1,D.snap[id][0]); M.mp=D.snap[id][1]; } }
    B=null; releaseSheets(); G.area='crawl'; G.indoors=false; placeImg('crawl'); placeExtras('crawl'); place(790,348,4); roamList().length=0; exitArmed=false; dungWas='crawl'; WD.st=''; WD.arm=true; G.scene='world'; setMusic(areaMusic());
    const S=wellS(), n=S.lost||0; S.lost=n+1; playStory([{fade:'out',ms:1},{wait:900},{fade:'in',ms:1600},{wait:500}].concat(WELLW.lost[Math.min(n,WELLW.lost.length-1)],[{run:()=>autoSave()}])); }; }

/* ================= after ================= */
/* her, small: torn, then mended (the art folder's shop items/Torn Doll.png, Mended Doll.png). k: 'torn' or 'mended'; x,y: under the middle of her; h: how tall */
const littleDoll=()=>{ const im=shopArtImg(); return SHOP_ART['mended doll']&&imgOk(im)?im:null; };
function drawLittleDoll(c,k,x,y,h){ const im=littleDoll(), R=SHOP_ART[k+' doll']; if(!im||!R) return; const s=h/R[3]; c.save(); c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high'; c.drawImage(im,R[0],R[1],R[2],R[3],x-R[2]*s/2,y-h,R[2]*s,h); c.restore(); }
const TORN={k:null,x:0,y:0};
const tornEnts=cam=>TORN.k&&G.area==='playroom'?[{y:TORN.y,f:()=>{ const x=TORN.x-cam.x, y=TORN.y-cam.y; b.fillStyle='rgba(12,8,16,.34)'; b.beginPath(); b.ellipse(x,y-1,15,4.5,0,0,TAU); b.fill(); drawLittleDoll(b,TORN.k,x,y+2,30); }}]:[];
function dollBeaten(){ const S=wellS(), P=G.player; S.doll=G.day; WD.st=''; boxStop(); G.area='playroom'; dungWas='playroom'; holeLoose=0; TORN.k='torn'; TORN.x=DOLL_AT.x-30; TORN.y=DOLL_AT.y+34; littleDoll(); roamList().length=0;
  if(Math.hypot(P.x-TORN.x,P.y+9-TORN.y)<40||placeSolid(P.x,P.y+9)) place(TORN.x-62,TORN.y-3,2);
  playStory([{run:()=>{ NIGHT1.on=true; NIGHT1.shade=null; P.dir=dirFromVec(TORN.x-P.x,TORN.y-P.y-9); }},{wait:900}].concat(WELLW.small,[wGo([[TORN.x-30,TORN.y+4]],{dir:2}),opDone('K'),opKneel,{wait:500}],WELLW.torn,
    [{fade:'out',ms:700},{run:()=>stitchSound(4)},{wait:1500},{run:()=>stitchSound(4)},{wait:1500},{run:()=>{ TORN.k='mended'; }},{fade:'in',ms:900},{wait:500}],WELLW.hem,WELLW.home,
    [{run:()=>{ TORN.k=null; }},{popup:WELLW.gotDoll,item:{coins:1,wdoll:true}},...opRise,{wait:700},
      /* cold air; a laugh; and off it goes */
      {run:()=>{ sfxAt('well_cold'); opGust.run&&opGust.run(); }},{wait:1200},opFace(2),{wait:500},opLook(700,290),{wait:900},wGig(HOLE.x,HOLE.y,0.8),{wait:1300},{run:()=>{ scratchSound(12); setTimeout(()=>scratchSound(9),900); }},{wait:900},wGig(HOLE.x+400,HOLE.y,0.4),{wait:1500},opLookBack,{until:()=>!OP.cam},{run:()=>{ NIGHT1.on=false; S.doll=G.day; autoSave(); }}])); }
drawPopPic=(was=>function(p,cx,cy,t){ if(!p.wdoll) return was(p,cx,cy,t); const e=t<110?0.4+0.8*t/110:t<240?1.2-0.2*(t-110)/130:1; b.save(); b.translate(cx,cy); b.scale(e,e); glowAt(0,0,52,'#fff0c0',0.5); drawLittleDoll(b,'mended',0,34,68); b.restore(); })(drawPopPic);

/* ---------- at home, on the bed ---------- */
const HUTCH_DOLL={x:172,y:199,h:25,base:502,stand:[238,246]};      /* (on Kaitlyn's pillow since Dec 26: the shelf's candle was too near her) */
const dollHome=()=>wellBeaten()&&!openingOn()&&!endingOn();
dizzyHouseEnts=(was=>function(at){ const L=was(at); if(!dollHome()||!littleDoll()) return L; const [x,y]=at(HUTCH_DOLL.x,HUTCH_DOLL.y), [x1]=at(HUTCH_DOLL.x+1,HUTCH_DOLL.y), k=x1-x; return [...L,{y:HUTCH_DOLL.base*HOUSE.w/864+0.2,o:'littledoll',f:()=>drawLittleDoll(b,'mended',x,y,HUTCH_DOLL.h*k)}]; })(dizzyHouseEnts);

/* (A by the shelf, when there's nothing else to do there) */
const nearHutchDoll=()=>dollHome()&&!!littleDoll()&&Math.hypot((G.player.x-HUTCH_DOLL.stand[0])/22,(G.player.y+9-HUTCH_DOLL.stand[1])/9)<1;
{ const was=houseTarget, act=houseInteract; const by=()=>{ if(!nearHutchDoll()) return false; const t=was(); return !t||!t.o; };      /* (up by the pillow, before the bed itself: not before a friend) */
  houseTarget=function(){ return !by()?was():(sizeT('littledoll',HUTCH_DOLL.x,HUTCH_DOLL.y,60,50)); };
  houseInteract=function(){ if(by()){ const S=wellS(), n=S.shelf||0, L=WELLW.shelf; S.shelf=n+1; G.player.dir=dirFromVec(HUTCH_DOLL.x-G.player.x,HUTCH_DOLL.y-20-G.player.y-9); G.player.moving=false; playStory(L[n%L.length].slice()); return; } return act(); }; }

/* ---------- Bella's buttons ---------- */
if(FOLK_TALK.Lil&&FOLK_TALK.Lil.lines) FOLK_TALK.Lil.lines.push({t:WELLW.lil,once:'bella-buttons',now:true,w:4,if:()=>!!wellS().btn&&!openingOn()});

/* ================= to try it ================= */
function wellTest(step){ if(!ALL_TEST&&!PARTY_TEST) return "Open the game with ?alltest first."; story=null; ask=null; sleep=null; B=null; wellNightOff(); G.scene='world'; G.indoors=false; G.msgT=0; const S=wellS(); TORN.k=null;
  if(step==='night'){ G.dung.well={}; WELL.test=true; WELL.looks={}; if(!G.story.dizzy) G.story.dizzy=1; delete G.allies.dizzy; G.party=G.party.filter(x=>x!=='dizzy'); G.story.dizFell=G.story.dizFell||Math.max(1,G.day-1); secondNight(); return "The second night."; }
  if(step==='bottom'){ delete S.down; dungTest('wellbottom'); return "At the bottom."; }
  if(step==='crawl'){ dungTest('crawl'); return "The crawl."; }
  if(step==='playroom'){ delete S.doll; delete S.slip; delete S.met; delete S.sat; dungTest('playroom'); return "The playroom."; }
  if(step==='doll'){ delete S.doll; S.slip=1; dungTest('playroom'); dungWas='playroom'; dollFight(); return "The Doll."; }
  if(step==='after'){ dungTest('playroom',DOLL_AT.x-60,DOLL_AT.y+20); dungWas='playroom'; dollBeaten(); return "After the Doll."; }
  if(step==='home'){ S.doll=S.doll||G.day; G.area='garden'; enterHouse(); place(146,460,0); return "On the hutch."; }
  return "Steps: night, bottom, crawl, playroom, doll, after, home"; }
if(WELL_URL){ const iv=setInterval(()=>{ try{ if(typeof G!=='undefined'&&G&&G.scene==='world'&&!B&&assetsReady>=5&&areaReady()&&!openingOn()){ clearInterval(iv); wellTest(WELL_URL[1]||'night'); } }catch(e){} },500); }
