/* ================================================================
   TOWNSFOLK WITH THEIR OWN ART, ABOUT TOWN
   Lil (Raisin Brands, the junk shop), Chason (Big Bro's Bistro), Cap'n Dolph (the tackle shop)
   and Doc (Mick Sleepy), drawn from their own sheets (FOLK_ART, js/data/folk.js, built by
   tools/build_people.py: standing and walking, all eight directions; loaded while they're
   about, like a pest's), with faces for the talk box (FOLK_FACES).
   - Where they are is their day (FOLK_PEOPLE's sched, game minutes): standing in a spot
     (at), pottering about it (wander: how far), or walking a route through town (route:
     its points, walked so as to arrive by t1, so it's the same wherever she meets them).
     placePeople (17-places.js) adds whoever's in a place now (folkHere).
   - They stop and turn to her when she comes close. A day's part can be for some days only (on: Doc's
     nights at the Tipsy Toad).
   - What they say: FOLK_TALK (folkLines): a hello the first time, then a line a talk, picked
     for the day from those that fit (where they are, the time, season, weather, how well
     they know her); now:true lines (a chat at the bar, Chason mid-run) come first.
   ================================================================ */
const FOLK_WALK=0.065;                  /* world px per ms, strolling (a little slower than her) */
/* places in town (town px, their feet) */
const TOWN_SPOTS={road:[566,660],stall:[596,346],cafe:[156,240],fish:[525,240],bar:[420,116],doc:[74,548]};      /* (Doc: in the house's shade, the darkest open ground in town) */
/* the Tipsy Toad's way out (its px): down the open floor between the tables to the door */
const BAR_OUT=[[260,700],[260,760]];
/* Chason's morning run: round the fountain a few times (a ring of points) */
const RUN_RING=(laps,r)=>{ const L=[]; for(let i=0;i<=laps*16;i++){ const a=i/16*Math.PI*2; L.push([362+Math.cos(a)*r,384+Math.sin(a)*r*0.82]); } return L; };
const FOLK_PEOPLE=[
  {name:"Lil", art:'lil', sched:[
    {t0:7*60+40, t1:8*60, place:'town', route:[TOWN_SPOTS.road,[515,604],[500,540],[548,466],TOWN_SPOTS.stall]},
    {t0:8*60, t1:18*60, place:'town', at:TOWN_SPOTS.stall, dir:5, wander:24, shop:'junk'},
    {t0:18*60, t1:18*60+16, place:'town', route:[TOWN_SPOTS.stall,[500,300],[452,232],[436,150],TOWN_SPOTS.bar]},
    {t0:18*60+16, t1:DAY_END, place:'bar', at:[176,410], dir:3}]},
  {name:"Chason", art:'chason', sched:[
    {t0:7*60, t1:7*60+36, place:'town', run:true, route:[TOWN_SPOTS.road,[515,604],[500,540],[472,470]].concat(RUN_RING(3,110),[[400,300],[250,290],TOWN_SPOTS.cafe])},
    {t0:7*60+36, t1:8*60, place:'town', at:TOWN_SPOTS.cafe, dir:4, stretch:true},
    {t0:8*60, t1:18*60, place:'cafe', at:[358,430], dir:4, shop:'cafe', reach:36},
    {t0:18*60, t1:18*60+15, place:'town', route:[TOWN_SPOTS.cafe,[300,268],[452,232],[436,150],TOWN_SPOTS.bar]},
    {t0:18*60+15, t1:21*60+55, place:'bar', at:[232,604], dir:2},
    {t0:21*60+55, t1:22*60, place:'bar', route:[[232,604]].concat(BAR_OUT)},                    /* (out of the door, and home down the road) */
    {t0:22*60, t1:22*60+21, place:'town', route:[TOWN_SPOTS.bar,[436,150],[452,232],[500,300],[548,466],[500,540],[515,604],TOWN_SPOTS.road]}]},
  {name:"Cap'n", art:"cap'n", sched:[
    {t0:7*60+42, t1:8*60, place:'town', route:[TOWN_SPOTS.road,[515,604],[500,540],[520,420],[522,300],TOWN_SPOTS.fish]},
    {t0:8*60, t1:18*60, place:'fishshop', at:[340,300], dir:5, shop:'fishing'},          /* (on the floor, southeast of the counter) */
    {t0:18*60, t1:18*60+12, place:'town', route:[TOWN_SPOTS.fish,[470,236],[436,150],TOWN_SPOTS.bar]},
    {t0:18*60+12, t1:DAY_END, place:'bar', at:[345,500], dir:6}]},
  {name:"Doc", art:'doc', sched:[
    {t0:7*60+30, t1:18*60, place:'town', at:TOWN_SPOTS.doc, dir:3, wander:16, sleepy:true},
    /* a night or two a week at the Tipsy Toad (docOut), 6 to 9 PM, then back to work */
    {t0:18*60, t1:18*60+15, on:()=>docOut(), place:'town', route:[TOWN_SPOTS.doc,[150,525],[260,420],[300,268],[452,232],[436,150],TOWN_SPOTS.bar]},
    {t0:18*60+15, t1:20*60+50, on:()=>docOut(), place:'bar', at:[250,444], dir:7},
    {t0:20*60+50, t1:21*60, on:()=>docOut(), place:'bar', route:[[250,444]].concat(BAR_OUT)},   /* (out of the door) */
    {t0:21*60, t1:21*60+15, on:()=>docOut(), place:'town', route:[TOWN_SPOTS.bar,[436,150],[452,232],[300,268],[260,420],[150,525],TOWN_SPOTS.doc]},
    {t0:18*60, t1:DAY_END, place:'town', at:TOWN_SPOTS.doc, dir:3, wander:16, sleepy:true}]},
];
const FOLK_BY_NAME={}; FOLK_PEOPLE.forEach(F=>{ FOLK_BY_NAME[F.name]=F; F.obj={name:F.name,art:F.art,folk:F}; F.rt={}; });
const isFolk=n=>!!FOLK_BY_NAME[n];
const folkSeg=F=>F.sched.find(s=>G.clock>=s.t0&&G.clock<s.t1&&(!s.on||s.on()))||null;   /* (on: only some days) */
/* Doc's nights out: Thursdays and Saturdays */
const DOC_NIGHTS=['Thursday','Saturday'];
const docOut=()=>DOC_NIGHTS.includes(weekdayOf(G.day));
/* a route's length, and the point d along it with the way it heads there */
function routeLen(R){ if(R.len==null){ R.len=0; for(let i=1;i<R.length;i++) R.len+=Math.hypot(R[i][0]-R[i-1][0],R[i][1]-R[i-1][1]); } return R.len; }
function routeAt(R,d){
  for(let i=1;i<R.length;i++){ const [x0,y0]=R[i-1],[x1,y1]=R[i], l=Math.hypot(x1-x0,y1-y0);
    if(d<=l||i===R.length-1){ const k=l?clamp(d/l,0,1):1; return {x:x0+(x1-x0)*k,y:y0+(y1-y0)*k,dir:dirFromVec(x1-x0,y1-y0)}; }
    d-=l; }
  return {x:R[0][0],y:R[0][1],dir:4};
}
/* how far along a route they are (by the clock): setting off at its start at an easy stroll
   (FOLK_WALK) and waiting at its end if that gets them there early, or quicker if it must to
   arrive by its end (a run goes at the pace that takes its whole time) */
function folkRouteD(s,L){
  const ms=Math.max(0,G.clock-s.t0)*MS_PER_MINUTE, dur=(s.t1-s.t0)*MS_PER_MINUTE;
  return Math.min(L,ms*(s.run?L/dur:Math.max(FOLK_WALK,L/dur)));
}
/* Kaitlyn close by: they stop and look at her */
const FOLK_NOTICE=48;
const kaitNear=(x,y)=>G.area&&Math.hypot(G.player.x-x,G.player.y+9-y)<FOLK_NOTICE;
/* who of them is in place key now, where, facing which way, walking or not */
function folkHere(key){
  const L=[];
  for(const F of FOLK_PEOPLE){
    const s=folkSeg(F); if(!s||s.place!==key) continue;
    const o=F.obj, rt=F.rt;
    o.shop=s.shop; o.reach=s.reach; o.seg=s; o.run=!!s.run; o.sleepy=!!s.sleepy;
    if(s.route){ const R=s.route, L=routeLen(R), d=folkRouteD(s,L), p=routeAt(R,d);
      o.x=p.x; o.y=p.y; o.dir=p.dir; o.moving=d<L; o.walkD=d; }                    /* (walkD: how far they've come, for their steps: drawFolk) */
    else { if(rt.seg!==s){ rt.seg=s; rt.x=s.at[0]; rt.y=s.at[1]; rt.tx=null; rt.wait=rnd(1500,5000); rt.dir=s.dir??4; rt.moving=false; rt.dist=rt.dist||0; }
      o.x=rt.x; o.y=rt.y; o.dir=rt.dir; o.moving=rt.moving; o.walkD=rt.dist; }
    if(G.area===key&&kaitNear(o.x,o.y)&&!s.route){ o.moving=false; o.dir=dirFromVec(G.player.x-o.x,G.player.y+9-o.y); }
    L.push(o); }
  const lil=L.find(o=>o.name==="Lil"), apart=key==='town'&&bellaOut();
  if(apart) L.push(bellaWaiting(apart));                                          /* (not into the Tipsy Toad, nor near Tituba) */
  else if(lil&&(key!=='bar'||bellaInBar())) L.push(bellaHere(key,lil));          /* (her dog goes where she goes) */
  return L;
}
/* ---------- Bella, Lil's dog ----------
   A small Tricky Woo (the pest's own art, BELLA_S its size against a pest on the map) who goes
   where Lil goes: trotting along behind her while she walks, pottering about near her while
   she stands, stopping to look up at Kaitlyn when she comes close. She doesn't talk: her
   lines are barks, yaps, head tilts and whines (FOLK_TALK.Bella), with their sounds
   (bellaVoice). */
const BELLA_S=0.62, BELLA_NEAR=26;
const BELLA={name:"Bella", pet:true, species:'woo', reach:26};
const BELLA_RT={x:0,y:0,tx:null,wait:0,face:false,moving:false,place:null};
/* At night she isn't let into the Tipsy Toad (bellaInBar: only for Lil's Raisin Hell party,
   to come). While Lil's in there she waits outside its door, whining now and then (Tricky
   Woo's attack, 2nd frame), in the spot Tituba takes once she turns up (TITU_TOWN). While
   Tituba's there she hides from her instead, behind Lil's stall at the end of the path behind
   the buildings, shivering without a sound (7th frame): trotting along at Lil's heels to the
   Toad at 6 PM, she gets near Tituba (BELLA_SPOOK), turns tail and hurries there (BELLA_FLEE,
   BELLA_RT.fled). Once Tituba's joined the party she walks slowly back to the door (BELLA_BACK)
   and waits as usual. Kaitlyn arriving in town finds her already where she's headed. */
const BELLA_HIDE={x:666,y:252};                 /* town px: behind Raisin Brands */
const BELLA_SPOOK=64, BELLA_FLEE_SP=0.14, BELLA_BACK_SP=0.028;          /* px; world px per ms */
/* the way round the buildings between the Toad's door and her hiding place */
const BELLA_PATH=[[TITU_TOWN.x,TITU_TOWN.y],[440,190],[470,240],[590,282],[606,262],[640,248],[BELLA_HIDE.x,BELLA_HIDE.y]];
const bellaInBar=()=>false;                     /* (the Raisin Hell party will let her in) */
const tituThere=()=>{ const t=tituStage(); return (t==='stray'||t==='aloof')&&!!friendHere('tituba'); };
/* away from Lil in town: 'hide' (from Tituba) or 'door' (waiting for Lil), else null */
function bellaOut(){
  const s=folkSeg(FOLK_BY_NAME.Lil); if(!s) return null;
  const inBar=s.place==='bar'&&!bellaInBar(), titu=tituThere();
  if(titu&&(inBar||BELLA_RT.fled===G.day)) return 'hide';
  return inBar?'door':null;
}
/* where she is, away from Lil: on her way along BELLA_PATH (R.path: the points still to go),
   or there, waiting. Snapped there if Kaitlyn's only just come (R.seen: the game time she was
   last updated in town; the clock stands still in talks and menus, so those don't count). */
const bellaNow=()=>G.day*1e4+G.clock;
function bellaWaiting(o){
  const R=BELLA_RT, P=o==='hide'?BELLA_HIDE:TITU_TOWN;
  if(R.place!=='town'||bellaNow()-(R.seen||0)>2){ R.place='town'; R.x=P.x; R.y=P.y; R.path=null; R.apart=o; R.seen=bellaNow(); }
  if(R.apart!==o){ R.apart=o; R.path=bellaRoute(R,o); }
  const there=!R.path||!R.path.length;
  return Object.assign(BELLA,{x:R.x,y:R.y,moving:!there,face:there?o==='door':R.face,waiting:there?o:null,pose:there?{kind:'attack',f:o==='door'?1:6}:null});
}
/* the rest of BELLA_PATH from the point nearest her, toward 'hide' or 'door' */
function bellaRoute(R,o){
  const W=o==='hide'?BELLA_PATH:BELLA_PATH.slice().reverse();
  let n=0, d=1e9; W.forEach(([x,y],i)=>{ const e=Math.hypot(x-R.x,y-R.y); if(e<d){ d=e; n=i; } });
  return W.slice(n);
}
function bellaGoes(R,dt){
  const o=R.apart, sp=o==='hide'?BELLA_FLEE_SP:BELLA_BACK_SP;
  let st=sp*dt;
  while(R.path&&R.path.length&&st>0){ const [tx,ty]=R.path[0], dx=tx-R.x, dy=ty-R.y, d=Math.hypot(dx,dy);
    if(d<=st){ R.x=tx; R.y=ty; st-=d; R.path.shift(); }
    else { R.x+=dx/d*st; R.y+=dy/d*st; if(Math.abs(dx)>0.3) R.face=dx>0; st=0; } }
}
/* her lines while she waits (personLines, 19-tiny.js); hiding, not a sound (bellaVoice hears none) */
const BELLA_WAIT={
  door:["*whines at the Tipsy Toad's door*","*paws at the door, then looks up at you with big, sad eyes and whines*",
        "*lies down on the step with her nose to the gap under the door. A tiny whine.*"],
  hide:["*shivers silently behind the stall. She won't take her eyes off the Tipsy Toad.*",
        "*She's trembling all over, but she doesn't make a sound. Something out there has her spooked.*"]};
const bellaWaitLines=o=>{ const L=BELLA_WAIT[o], n=(G.daily.bellaN=(G.daily.bellaN||0)+1); return [L[(G.day+n)%L.length]]; };
/* whining at the door now and then while Kaitlyn's near enough to hear */
let bellaWhineT=3000;
function bellaWhines(dt){
  if(G.area!=='town'||G.scene!=='world'||bellaOut()!=='door'||BELLA.waiting!=='door') return;
  if(Math.hypot(G.player.x-TITU_TOWN.x,G.player.y-TITU_TOWN.y)>150) return;
  if((bellaWhineT-=dt)>0) return;
  bellaWhineT=rnd(5000,10000);
  if(typeof SOUNDS!=='undefined'&&SOUNDS.bella_whine) sfx('bella_whine',0.6); else whineSound();
}
function bellaHere(key,lil){
  const R=BELLA_RT; BELLA.waiting=null; BELLA.pose=null; R.apart=null; R.path=null;
  /* at Lil's side when Kaitlyn's only just come (or she's somehow far off); else she runs to catch up */
  if(R.place!==key||bellaNow()-(R.seen||0)>2||Math.hypot(R.x-lil.x,R.y-lil.y)>260){ R.place=key; R.x=lil.x+14; R.y=lil.y+6; R.tx=null; R.wait=rnd(800,2500); R.moving=false; R.seen=bellaNow(); }
  BELLA.x=R.x; BELLA.y=R.y; BELLA.moving=R.moving; BELLA.face=R.face;
  if(G.area===key&&!lil.moving&&kaitNear(R.x,R.y)){ BELLA.moving=false; BELLA.face=G.player.x>R.x; }
  return BELLA;
}
function updateBella(dt){
  bellaWhines(dt);
  const R=BELLA_RT;
  if(G.area==='town'&&bellaOut()){ if(R.place==='town') R.seen=bellaNow(); bellaGoes(R,dt); return; }   /* (away from Lil) */
  const F=FOLK_BY_NAME.Lil, s=folkSeg(F); if(!s||s.place!==G.area) return;
  const lil=F.obj; if(R.place!==G.area) return;
  R.seen=bellaNow();
  if(G.area==='town'){ const T=tituThere()&&friendHere('tituba');                     /* (too near Tituba: off she runs) */
    if(T&&Math.hypot(R.x-T.x,R.y-T.y)<BELLA_SPOOK){ R.fled=G.day; return; } }
  if(!lil.moving&&kaitNear(R.x,R.y)){ R.moving=false; return; }                      /* (stopping to look at Kaitlyn, unless Lil's walking on) */
  let tx, ty, sp;
  if(lil.moving){ const a=((lil.dir??4)&7)*Math.PI/4;                     /* at her heels */
    tx=lil.x-Math.sin(a)*15+Math.cos(a)*6; ty=lil.y+Math.cos(a)*10+4; R.tx=null; R.wait=rnd(600,1800);
    sp=Math.min(0.16,0.02+Math.hypot(tx-R.x,ty-R.y)*0.004); }
  else { if(R.wait>0){ R.wait-=dt; R.moving=false; return; }
    if(R.tx==null){ for(let i=0;i<12;i++){ const a=Math.random()*TAU, r=8+Math.random()*(BELLA_NEAR-8), x=lil.x+Math.cos(a)*r, y=lil.y+4+Math.sin(a)*r*0.6;
        if(!placeSolidIn(G.area,x,y)){ R.tx=x; R.ty=y; break; } }
      if(R.tx==null){ R.wait=1500; return; } }
    tx=R.tx; ty=R.ty; sp=0.055; }
  const dx=tx-R.x, dy=ty-R.y, d=Math.hypot(dx,dy), st=sp*dt;
  if(d<=Math.max(st,1.5)){ R.moving=false; if(!lil.moving){ R.tx=null; R.wait=rnd(1500,6000); } return; }
  R.x+=dx/d*st; R.y+=dy/d*st; R.moving=true; if(Math.abs(dx)>0.3) R.face=dx>0;
}
/* drawn like a pest on the map, smaller; s: the place's size for her */
function drawBella(c,p,x,y,s){
  const walk=enemyAnim('woo','walk'), pose=p.pose&&enemyAnim('woo',p.pose.kind)?p.pose:walk?(p.moving?{kind:'walk',t:G.t}:{kind:'stance',t:G.t}):null, k=0.36*BELLA_S*s;
  if(p.waiting==='hide') x+=Math.sin(G.t/24)*0.45*s;                   /* (shivering) */
  if(curPlace().room){ c.fillStyle='rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(x,y,6*BELLA_S*s,2*BELLA_S*s,0,0,TAU); c.fill(); }
  else groundShadow(c,g=>{ if(p.face) g.scale(-1,1); drawEnemyArt(g,'woo',0,0,k,pose); },x,y,6*BELLA_S*s);   /* (out of doors: cast by the sun, like the pests') */
  c.save(); c.translate(x,y);
  if(p.face) c.scale(-1,1);                                   /* (her art faces left) */
  drawEnemyArt(c,'woo',0,0,k,pose); c.restore();
}
/* her sounds: a recording if there is one (sfx/bella bark.wav, bella whine.wav, bella tilt.wav),
   made-up ones until then */
function bellaVoice(text){
  const has=k=>typeof SOUNDS!=='undefined'&&SOUNDS[k];
  if(/yap|bark|arf|woof/i.test(text)){ if(has('bella_bark')) return sfx('bella_bark');
    const n=Math.min(3,(text.match(/yap|bark|arf|woof/gi)||[1]).length); for(let i=0;i<n;i++) yapSound(i*0.16); return; }
  if(/whine|whimper/i.test(text)){ if(has('bella_whine')) return sfx('bella_whine'); return whineSound(); }
  if(/growl/i.test(text)) return sfx('dog_growl',0.3);
  if(/tilt/i.test(text)){ if(has('bella_tilt')) return sfx('bella_tilt'); return chirpSound(); }
  if(/sneez/i.test(text)) return sneezeSound();
  if(/yawn/i.test(text)) return whineSound(true);
}
function yapSound(at){ sndN++; if(!AC) return; const t=AC.currentTime+(at||0);
  const o=AC.createOscillator(), f=AC.createBiquadFilter(), g=AC.createGain(); o.type='sawtooth';
  o.frequency.setValueAtTime(1150,t); o.frequency.exponentialRampToValueAtTime(600,t+0.085);
  f.type='bandpass'; f.frequency.value=1500; f.Q.value=1.3;
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.32,t+0.008); g.gain.exponentialRampToValueAtTime(0.0001,t+0.11);
  o.connect(f); f.connect(g); g.connect(fxOut()); o.start(t); o.stop(t+0.13); }
function whineSound(yawn){ sndN++; if(!AC) return; const t=AC.currentTime, L=yawn?0.7:0.6;
  const o=AC.createOscillator(), v=AC.createOscillator(), vg=AC.createGain(), g=AC.createGain(); o.type='sine';
  o.frequency.setValueCurveAtTime(yawn?[900,1150,700,420]:[760,1250,1100,900],t,L);
  v.frequency.value=7; vg.gain.value=yawn?10:35; v.connect(vg); vg.connect(o.frequency);
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.13,t+0.06); g.gain.setValueAtTime(0.13,t+L-0.15); g.gain.exponentialRampToValueAtTime(0.0001,t+L);
  o.connect(g); g.connect(fxOut()); o.start(t); v.start(t); o.stop(t+L+0.02); v.stop(t+L+0.02); }
function chirpSound(){ sndN++; if(!AC) return; const t=AC.currentTime, o=AC.createOscillator(), g=AC.createGain(); o.type='sine';
  o.frequency.setValueAtTime(520,t); o.frequency.exponentialRampToValueAtTime(860,t+0.17);
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.12,t+0.03); g.gain.exponentialRampToValueAtTime(0.0001,t+0.2);
  o.connect(g); g.connect(fxOut()); o.start(t); o.stop(t+0.22); }
function sneezeSound(){ sndN++; if(!AC||typeof noiseBuf==='undefined'||!noiseBuf) return; const t=AC.currentTime+0.12;
  chirpSound(); const nz=AC.createBufferSource(), f=AC.createBiquadFilter(), g=AC.createGain(); nz.buffer=noiseBuf;
  f.type='bandpass'; f.frequency.value=2600; f.Q.value=0.9;
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.3,t+0.01); g.gain.exponentialRampToValueAtTime(0.0001,t+0.14);
  nz.connect(f); f.connect(g); g.connect(fxOut()); nz.start(t); nz.stop(t+0.16); }
/* pottering about their spot: a few steps somewhere near it, a rest, again */
function updateFolk(dt){
  for(const F of FOLK_PEOPLE){
    const s=folkSeg(F); if(!s||s.route||!s.wander||s.place!==G.area) continue;
    folkHere(G.area); const rt=F.rt;
    if(kaitNear(rt.x,rt.y)){ rt.moving=false; continue; }
    if(rt.wait>0){ rt.wait-=dt; rt.moving=false; continue; }
    if(!rt.tx){ for(let i=0;i<12;i++){ const a=Math.random()*TAU, r=Math.random()*s.wander, x=s.at[0]+Math.cos(a)*r, y=s.at[1]+Math.sin(a)*r*0.7;
        if(!placeSolidIn(G.area,x,y)){ rt.tx=x; rt.ty=y; break; } }
      if(!rt.tx){ rt.wait=2000; continue; } }
    const dx=rt.tx-rt.x, dy=rt.ty-rt.y, d=Math.hypot(dx,dy), st=FOLK_WALK*dt;
    if(d<=st){ rt.x=rt.tx; rt.y=rt.ty; rt.tx=null; rt.wait=rnd(2500,7000); rt.moving=false;
      if(Math.random()<0.6) rt.dir=s.dir??4; }                              /* back to facing their usual way */
    else { rt.x+=dx/d*st; rt.y+=dy/d*st; rt.dist=(rt.dist||0)+st; rt.dir=dirFromVec(dx,dy); rt.moving=true; }
  }
  folkHere(G.area); updateBella(dt);
}
/* ---------- drawing ---------- */
const FOLK_SHEET={};
function folkSheet(id){
  const A=typeof FOLK_ART!=='undefined'&&FOLK_ART[id]; if(!A) return null;
  let S=FOLK_SHEET[id];
  if(!S){ const im=new Image(); S=FOLK_SHEET[id]={im,ready:false};
    im.onload=()=>{ (im.decode?im.decode():Promise.resolve()).catch(()=>{}).then(()=>{ S.ready=true; }); }; im.src=A.img; }
  return S.ready?S.im:null;
}
const FOLK_DIRS=['up','northeast','east','southeast','down','southwest','west','northwest'];
/* how tall one is drawn, in the place's px before K (for their name tag) */
const folkTall=p=>FOLK_ART[p.art]?FOLK_ART[p.art].h/SC:36;
/* one of them standing on x,y (feet), K their size here like hers; false until their sheet's in */
/* Their steps keep pace with how far they go (walkD): one row of their walk (a stride, two
   steps) carries them as far as Kaitlyn's stride does her (WALK_SPEED x WALK_CYCLE), as much
   farther as they're taller (FOLK_ART's h against her 165), FOLK_STRIDE times that for a
   kind of move (Chason's high-stepping run: run_<dir>, while his route says run). */
const FOLK_STRIDE={walk:1,run:1.3};
const folkStride=(p,kind)=>WALK_SPEED*WALK_CYCLE*(FOLK_ART[p.art].h/165)*(FOLK_STRIDE[kind]||1)*(curPlace().room?ROOM_KAIT:1);
function drawFolk(c,p,x,y,K){
  const A=typeof FOLK_ART!=='undefined'&&FOLK_ART[p.art], im=A&&folkSheet(p.art); if(!im) return false;
  const dir=FOLK_DIRS[(p.dir??4)&7], kind=p.moving?(p.run&&A.rows['run_'+dir]?'run':'walk'):'idle';
  const row=A.rows[kind+'_'+dir]||A.rows.idle_down;
  const i=(p.moving?Math.floor((p.walkD||0)/folkStride(p,kind)*row.length):Math.floor((G.t+(p.x*7|0))/95))%row.length, [sx,sy,w,h,ox,oy]=row[i];
  spriteShadow(c,im,sx,sy,w,h,ox,oy,x,y,K/SC,!!curPlace().room);        /* (cast like hers: 14-daytime.js) */
  c.save(); c.translate(x,y);
  c.scale(K/SC,K/SC); c.imageSmoothingEnabled=true; c.drawImage(im,sx,sy,w,h,ox,oy,w,h);
  c.restore();
  if(p.sleepy&&folkDozing(p)){ c.save(); c.textAlign='center';                 /* (beside his head, clear of his name) */
    for(let j=0;j<3;j++){ const q=((G.t/1400)+j/3)%1; c.globalAlpha=Math.sin(q*Math.PI)*0.9;
      c.font='bold '+((5+q*3)*K)+'px '+FONT; c.fillStyle='rgba(20,30,60,.6)';
      const zx=x+(9+q*12)*K, zy=y-(folkTall(p)-8+q*12)*K;
      c.fillText(j%2?'Z':'z',zx+0.5,zy+0.5); c.fillStyle='#eef4ff'; c.fillText(j%2?'Z':'z',zx,zy); }
    c.restore(); }
  return true;
}
/* Doc nods off by day, now and then, when no one's talking to him */
const folkDozing=p=>G.clock>=9*60&&G.clock<17*60&&!p.moving&&!kaitNear(p.x,p.y)&&Math.floor(G.t/9000)%3!==0;

/* ---------- what they say ----------
   Each: hello (the first time they meet), and lines: a string, or {t: one or more lines,
   if: when it fits, hearts: at least that many, now: said first when it fits} */
const atBar=()=>G.area==='bar', evening=()=>G.clock>=20*60, morning=()=>G.clock<11*60;
/* at their own counter or stall right now (their day's part with a shop, where she is) */
const atWork=n=>{ const s=folkSeg(FOLK_BY_NAME[n]); return !!(s&&s.shop&&s.place===G.area); };
/* Bella beside Lil (not shut out of the Tipsy Toad) */
const bellaBy=()=>!atBar()||bellaInBar();
const rainy=()=>{ const w=typeof wxOf==='function'&&wxOf(G.day); return w==='rain'||w==='storm'; };
const FOLK_TALK={
  /* (hello: words, or a function giving them by where they meet: folkLines) */
  "Lil":{hello:()=>atWork('Lil')?["Welcome to Raisin Brands! I'm Lil. Lillian Raisin, if you're my mother.",
      "I know it looks like a yard sale. It's not. Everything has a place, and I know where every place is. Buy, sell, browse. Just don't rearrange."]
      :["Hi! I'm Lil. Lillian Raisin, if you're my mother. I run Raisin Brands, the stall on the plaza.",
        "It looks like a yard sale. It's not. Come by in the day and see for yourself. Buy, sell, browse. Just don't rearrange."],
    lines:[
      {t:"Morning! Early bird gets first pick of the junk. That's you. You're the bird.",if:()=>atWork('Lil')&&morning()},
      {t:"Every shelf here is sorted. By kind, then by color, then by how much I like it.",if:()=>atWork('Lil')},
      {t:"If you move that teapot, I will know. I will always know.",if:()=>atWork('Lil')},
      "Water in the morning, not at night. Wet leaves overnight are a party for fungus.",
      "Pine straw off the mountain makes great mulch. Keeps the soil damp and the weeds grumpy.",
      "Muscadines love a sunny fence. And I love muscadines. Just putting that out there.",
      "Bella chewed through three tennis balls this week. She's either teething or she thinks she's a raccoon.",
      {t:["People keep saying my Bella looks just like that Tricky Woo menace. Look at this face. Is that a menace?","Bella is a lady. She has never dug up a single garden. ...Okay, one garden. It was mine."],if:bellaBy},
      {t:"Bella, leave the nice gardener's boots alone. She's not a chew toy. ...Mostly she's not.",if:bellaBy},
      "If Cap'n tracks his bare feet through my shop one more time, I'm charging him a mopping fee.",
      "Doc came by looking for an old X-ray light box. Of course I had one. Shelf four, between the lamps and the other lamps.",
      "You know what? I was having a great day. Then someone asked if my stuff was free. It is NOT free.",
      {t:"Coffee first. Then I'm a delight. Before coffee, I'm a raisin.",if:morning},
      {t:"Rain's great for the garden and terrible for cardboard boxes. Guess which one I have more of.",if:rainy},
      {t:"Chason tried to give me a honey bun. Way too sweet. My teeth hurt just looking at it.",hearts:1},
      {t:["Wait. You fought a little white dog? Curly fur, fancy collar, very naughty?","Bella's been right here with me all day. Haven't you, Bella? ...Why is your collar extra shiny today?"],if:()=>knowBeast('woo')&&bellaBy()},
      {t:"Doc's out tonight! Took me three weeks to get him away from his X-rays. Be nice to him.",if:()=>atBar()&&docOut()&&G.clock<21*60},
      {t:["Raisin Hell's coming up this fall! My party at the Tipsy Toad. Five free drinks each.","You're coming. That wasn't a question."],if:()=>season()==='fall'||season()==='summer'},
      {t:"Gus makes the best toddy in Willowbrook. And he has such... strong forearms. For pouring. Never mind.",hearts:2},
      {t:["Don't tell Gus I'm here for the company.","I'm here for the cider. Mostly. ...Is my hair okay?"],if:atBar,now:true},
      {t:"Cap'n just put his feet up on the table. His BARE feet. On the TABLE. Where PEOPLE EAT.",if:atBar},
      {t:"My poor Bella's stuck out there on the step. No dogs in the Toad, he says. Rules are rules, he says. Hmph!",if:()=>atBar()&&!bellaInBar()}]},
  "Chason":{hello:()=>[atWork('Chason')?"Hey hey! Welcome to Big Bro's Bistro! I'm Chason. Most folks call me Chef. Or Big Bro. Or \"that huge guy.\""
                                       :"Hey hey! I'm Chason. I run Big Bro's Bistro, the café on the plaza. Most folks call me Chef. Or Big Bro. Or \"that huge guy.\"",
      "You're the new gardener, right? Excellent. Bring me your best veggies and I'll make something that'll make you cry. Happy tears. Mostly."],
    lines:[
      "Protein, carbs and something green. That's the secret to everything. Well, that and squats.",
      {t:"You look tired. Eat something. No, a real something. Sit.",if:()=>atWork('Chason')},
      "Fresh flounder with a squeeze of satsuma? Chef's kiss. I literally kiss my fingers. Mwah.",
      "Avocado on everything. Toast, salads, smoothies. I'd put it on cereal if people let me.",
      ["So I'm rereading Moby-Dick, right? And it hits me: Ahab's whole problem was he never ate a proper breakfast.","Obsession on an empty stomach! Also, the whale. But mostly breakfast. Anyway, where was I..."],
      "\"Tis an ill cook that cannot lick his own fingers.\" Shakespeare. Smart guy. Probably lifted.",
      {t:"Oh look, it's the flute virtuoso. Play me something while I chop. Something with a good tempo for dicing.",if:()=>atWork('Chason')},
      "Who keeps bringing Stolen Fries into my bistro? Gulls carry those around for DAYS.",
      "Cap'n eats like a garbage disposal. I love feeding him. Zero complaints. Also zero standards.",
      "Catch me a salmon this fall and I'll make you something worth the trouble.",
      {t:"Squash season is the best season. Don't tell the other seasons.",if:()=>season()==='summer'||season()==='fall'},
      {t:["Can't talk, morning run! Two more laps!","...Okay, I can talk a little. Stretch your calves. Hydrate. Okay, bye!"],if:()=>G.area==='town'&&G.clock<7*60+36,now:true},
      {t:"Just stretching before the doors open. Hamstrings don't stretch themselves, kid.",if:()=>G.area==='town'&&G.clock>=7*60+36&&G.clock<8*60,now:true},
      {t:"You know, you remind me of my little sister. She also never ate breakfast. Eat breakfast.",hearts:2},
      {t:["Soda water for me, thanks. Gotta keep the temple clean.","Gus keeps trying to sneak me a mead. Nice try, Gus."],if:atBar,now:true},
      {t:"Early night for me. Big day tomorrow. Every day's a big day.",if:atBar}]},
  "Cap'n":{hello:["Ahoy there! Cap'n Dolph Chumgrin, at your service. Bait, tackle, and the finest fish stories this side of the bay.",
      "Don't mind the feet. Shoes are just little prisons for your toes."],
    lines:[
      "Here's a secret: chum the water so they bite quick, AND put live bait on the hook for the big ones.",
      "Catfish bite after dark. Bring patience. Mostly patience.",
      "Salmon run in the fall, tarpon in the summer. Fish keep a calendar, same as you.",
      "A better reel keeps the line in check when a big one runs. Your arms will thank me.",
      "Different season, different fish. Try the pond again when the leaves change.",
      "Ever eaten a fish eyeball? Tastes like the ocean said hi.",
      "I'll eat anything once. Twice if it's free.",
      "Found a fry in my pocket from... last week? Still good.",
      "Lil says my feet are \"a public health issue.\" I say they're a lifestyle.",
      "Big Bro's chowder is the best thing in this town. After me.",
      "Flip-flops? Those are for weddings and funerals. I own one nice pair.",
      "Lavender latte? Coffee should taste like coffee and regret.",
      ["What do you call a fish with no eyes? A fsh.","What do you call a fish with no guts? Lunch. I gutted forty this morning. Want to guess what was in number thirty-nine? ...You'll never eat a hot dog again."],
      ["Doc says I've got the bones of a man half my age.","I told him I've got the bones of a man in my freezer, too. ...Fish bones! It's bait! Why's everyone looking at me like that?"],
      {t:["You've got the calves of a deckhand, you know that? Great for hauling nets.","And for... other things. Which I won't list. Somewhere, Lil is glaring at me. I can feel it."],hearts:1},
      {t:"Caught a dolphin once. ...Okay, a mahi-mahi. Same name. Don't tell anyone.",hearts:1},
      {t:"Well, aren't you a sight for sore eyes. Mine are always sore. Salt water.",hearts:2},
      {t:"Pond's frozen solid. I'm landlocked. Tell me a fish story, I'm dying here.",if:()=>season()==='winter'},
      {t:"Barefoot season! ...Every season's barefoot season.",if:()=>G.area==='town'},
      {t:["Gus! Another round, and whatever's in that pot. I don't need to know.","Want a fry? Found it on the way over. Still warm. Ish."],if:atBar,now:true}]},
  "Doc":{hello:["Oh! Hello. Hi. I'm Doctor Sleepy. Mick Sleepy. Everyone calls me Doc, which is... fine. It's shorter than my Latin.",
      "I'm the village doctor. Well. Radiologist. It's the same thing. Mostly. If anything hurts, I can image it."],
    lines:[
      "Your gait looks great. No antalgic component at all. That's, uh, a compliment.",
      "Most problems are one CT scan away from being solved. Or at least well documented.",
      "Have you ever had a full-body MRI? You should. Everyone should. For fun.",
      "I'd love to show you my X-ray collection sometime. There's a cat who swallowed a key. Very rare.",
      "Cap'n came in with a fishhook through his thumb again. He wanted the hook back afterward.",
      "Lil sold me an X-ray light box for five coins. I'd have paid fifty. Please don't tell her.",
      "Chef Chason keeps telling me to eat more protein. I eat whatever's in the vending machine.",
      "Mushrooms are just... fungus. On purpose. Why would anyone eat that?",
      "I'm allergic to cats. And dogs. And, honestly, most things with fur.",
      "Satsumas are nature's vitamin capsules. Lovely peel, too. Very radiolucent.",
      "Someday I'll open a proper clinic in town. With a real X-ray machine. And a nap room. For patients. Mostly.",
      {t:["*yawn* Sorry. Night shift.","Every shift is night shift."],if:()=>G.clock>=9*60&&G.clock<17*60,now:true},
      {t:"I wasn't asleep. I was resting my eyes. Diagnostically.",if:()=>G.clock>=9*60&&G.clock<17*60},
      {t:"Still up? Me too. I'm always up. Sleep is for people without an imaging backlog.",if:()=>evening()&&!atBar(),now:true},
      {t:["Oh! Kaitlyn. Hi. I only come out a night or two a week. Lil insists.","One drink, then back to work. The X-rays won't read themselves. ...Well. Some of them do now. Don't tell them I said that."],if:atBar,now:true},
      {t:"Lil says I need \"a life.\" I have one. It's mostly in grayscale.",if:atBar},
      {t:"You have, um, very nice posture. Good spinal alignment. I mean... nice day, isn't it?",hearts:1},
      {t:"If you ever need anything looked at, my door's always open. Even at 2 AM. Especially at 2 AM.",hearts:2}]},
  /* Lil's dog: no words, just what she does (bellaVoice plays the sounds) */
  "Bella":{hello:["*sniffs your boots very, very thoroughly*","*sneezes, wags, and decides you're alright*"],
    lines:[
      "*Yap! Yap!*",
      "*tilts her head to one side*",
      "*tilts her head to the other side*",
      "*whines and stares hard at your pockets*",
      "*wags so hard her whole back half wiggles*",
      {t:"*sits. Looks at Lil. Looks at you. Looks at your pockets.*",if:()=>!BELLA.waiting},
      "*flops over for a belly rub*",
      "*sniffs your flute very suspiciously, then sneezes*",
      "*growls at a leaf. The leaf blows away. She looks very pleased with herself.*",
      "*Yap!*",
      {t:"*Yap! Yap! Yap!*",if:()=>G.area==='town'&&G.clock<10*60},
      {t:"*shakes the rain off all over your boots*",if:rainy},
      {t:"*curls up under Lil's stool, one eye open*",if:atBar},
      {t:"*yawns an enormous yawn and squeaks at the end*",if:evening},
      {t:"*stares at you. You stare back. She looks away first... and licks her chops.*",if:()=>knowBeast('woo')},
      {t:"*whines at Cap'n's bare feet*",if:atBar}]},
};
/* their lines today: the hello the first time; else one that fits (now: ones first), a
   different one each time she talks to them, the same order all day */
function folkLines(who){
  const T=FOLK_TALK[who.name]; if(!T) return who.lines||["..."];
  const met=G.story.met||(G.story.met={});
  if(!met[who.name]){ met[who.name]=G.day; return typeof T.hello==='function'?T.hello():T.hello; }
  const D=G.daily.folkN&&G.daily.folkN.day===G.day?G.daily.folkN:(G.daily.folkN={day:G.day}), n=D[who.name]||0; D[who.name]=n+1;
  const fits=T.lines.filter(e=>typeof e==='string'||Array.isArray(e)||((!e.if||e.if())&&heartsOf(who.name)>=(e.hearts||0)));
  const now=fits.filter(e=>e.now);
  let pick;
  if(n===0&&now.length) pick=now[0];
  else { let s=G.day*48271+n*7919; for(const ch of who.name) s=(s*31+ch.charCodeAt(0))%2147483647;
    const pool=fits.filter(e=>!e.now); pick=pool[s%pool.length]; }
  const t=typeof pick==='string'?pick:Array.isArray(pick)?pick:pick.t;
  return Array.isArray(t)?t:[t];
}
