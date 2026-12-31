/* ================================================================
   FISHING at the mountain pond
   Each trip takes FISH_MIN minutes (less with chum: fishMinutes) and needs a rod and reel (RODS, sold at The Chumgrinder).
   Cast by swiping up (or holding J and letting go: the longer, the further), wait for a
   bite, set the hook by pulling the rod (swipe up, or W / up), then reel it in: on a touch screen wind the reel at the bottom right by circling
   your finger round it, and pull the rod back by dragging up over the bottom left (the
   rod rises; nothing else is drawn or said there); with keys hold J or Space to reel and
   W / up to raise the rod (S / down to lower it). The rod's angle sets the line's
   tension, shown on the meter at the left, which has a green zone: keep the tension in it
   while reeling to bring the fish in. The zone drifts as the fish fights and jumps when it
   makes a run; how big it is depends on the fish's strength against the rod (a better rod
   gives a bigger zone). Too tight (above the zone) for SNAP_MS and the line breaks; too
   slack (below it) and the fish runs line out. The bar at the top is the line out: it
   grows to the right as the fish takes line and shrinks as it's reeled in; if it reaches
   the right end the fish gets away. Let go of the rod and it sinks on its own. The fish
   roams across the water and darts off in its bursts, splashing (and now and then leaping
   clear). The rod bends with the tension. The usual pad and buttons are hidden here; Stop
   is top right.
   ================================================================ */
const FISH_MIN=30, FISH_MIN_CHUM=15, FISH_MIN_POTENT=10, HOOK_MS=1100, SNAP_MS=1600, THROW_MS=750, LINE_OUT=1.3;
/* Rods and reels, bought one after another: reel, how fast it winds line in; zone, how big
   the tension meter's green zone is (half its height, for an average fish); max, the
   strongest fish (power) it can land. */
const RODS=[null,
  {name:"Bamboo Rod & Reel",  cost:250, reel:0.85,zone:0.13,max:1.8, about:"A starter set. Fine for most fish, but no match for the real bruisers."},
  {name:"Spinning Rod & Reel",cost:800, reel:1.15,zone:0.17,max:2.3, about:"A proper spinning reel: a wider sweet spot, and it lands a Golden Koi."},
  {name:"Pro Rod & Reel",     cost:2000,reel:1.6, zone:0.22,max:99,  about:"Tournament grade: the widest sweet spot, and nothing in these waters can out-pull it."}];
/* the green zone's half-height for fish k on the rod: smaller for a stronger fish, much
   smaller for one too strong for the rod */
const zoneHalf=k=>{ const g=GOODS[k], R=rodNow(); return clamp(R.zone*clamp(1.3-0.24*g.power,0.5,1.15)*(g.power>R.max?0.55:1),0.05,0.26); };
let rodNow=()=>RODS[G.rod||1];
/* How long each fish is, in inches: [smallest usual, biggest usual, near-record], from
   typical sizes of the real species (a crab by its shell's width, an octopus arms and all,
   the dolphin a bottlenose). Most catches fall in the usual range, more often near its
   middle; now and then (LUNKER_P) a big one, up to the near-record: a "REEL" lunker. */
const FISH_SIZE={minnow:[1.5,3,4], perch:[6,10,15], trout:[10,18,26], bass:[12,18,26], catfish:[14,24,40],
  shad:[3,6,9], mullet:[10,18,24], flounder:[12,18,28], speckled:[14,22,30], salmon:[24,34,45],
  croaker:[8,14,20], crab:[4,6,9], octopus:[12,36,50], tarpon:[48,72,96], dolphin:[84,108,150], koi:[18,28,36],
  reddrum:[18,28,40], sheepshead:[12,16,24], pompano:[10,14,20], spanish:[14,20,30], pufferfish:[6,10,16],
  stingray:[18,30,48], tigershark:[84,132,168]};                 /* (the stingray tail and all) */
/* The farther out she casts, the bigger the fish (the user, Dec 21: "gotta cast out far to get a big one!"): far is how much
   of her best cast it was, 0..1. A short one brings smaller fish and hardly ever a lunker, one right out to the end about one in
   four; and out there the big kinds bite more, the small ones less (FAR_KIND, in pickFish). Decided as it bites, so a big one
   looks big under the water, pulls harder and leaps more (FS.size, FS.heft). */
const LUNKER_P=[0.02,0.24], FAR_KIND=0.3;
function fishLength(k,far=0.5){
  const [lo,hi,rec]=FISH_SIZE[k]||[6,12,20], big=Math.random()<LUNKER_P[0]+(LUNKER_P[1]-LUNKER_P[0])*far*far;
  const x=big?hi+(rec-hi)*Math.pow(Math.random(),1.5):lo+(hi-lo)*Math.pow((Math.random()+Math.random())/2,1.7-1.15*far);
  return {len:Math.round(x*10)/10,big};
}
/* a length for showing: half inches under 10 inches, whole ones up to 4 feet, then feet and
   inches ("2.5 in", "17 in", "6 ft 3 in"); a crab's is across its shell */
function inchText(n,k){
  const r=Math.round(n), t=n>=48?Math.floor(r/12)+" ft"+(r%12?" "+r%12+" in":""):(n<10?Math.round(n*2)/2:r)+" in";
  return t+(k==='crab'?" across":"");
}
const FISH_FADE=400;
/* how fast a hooked fish tires, a second (over the square root of how hard it pulls), and below what it's tired out */
const FISH_TIRE={base:0.02,zone:0.045,run:0.04,leap:0.05,rest:0.035,at:0.3};
const REEL={x:280,r:64}, ROD={x:62,h:84}, FSTOP={x:LW-70,y:14,w:60,h:26};
let FS=null;
/* Where the line can meet the water: 'near' 0 (far away) to 1 (close by), 'side' -1..1
   across it. In each pond picture's own pixels (FISH_WATER, from the far end of the water
   to the near water). */
const RIVER_WATER={far:{x:540,y:1062,half:180},near:{x:575,y:1250,half:225}},   /* the mountain pond (Dec 20: a tall piece of the wide paintings) */
  RIVER_WIDE={far:{x:1190,y:797,half:150},near:{x:1130,y:1000,half:290}};       /* the same whole, on a wide screen (scenes wide/): kept off its rocks */
const FISH_WATER={fishing:{far:{x:565,y:845,half:85},near:{x:760,y:1340,half:250}},
                  fishing_spring:RIVER_WATER, fishing_summer:RIVER_WATER, fishing_fall:RIVER_WATER, fishing_winter:RIVER_WATER,
                  fishing_spring_wide:RIVER_WIDE, fishing_summer_wide:RIVER_WIDE, fishing_fall_wide:RIVER_WIDE, fishing_winter_wide:RIVER_WIDE,
                  /* off the beach's dock (scenes/fishing_gulf, Dec 13): the open water between the dock's
                     two posts, from out by the horizon in to just off the dock's edge */
                  fishing_gulf:{far:{x:540,y:780,half:300},near:{x:540,y:1105,half:320}},
                  fishing_gulf_wide:{far:{x:1060,y:505,half:330},near:{x:1050,y:915,half:300}},
                  /* off Bayside Park's dock (scenes wide/fishing_bay, Dec 26) */
                  fishing_bay:{far:{x:330,y:830,half:230},near:{x:535,y:1105,half:300}},
                  fishing_bay_wide:{far:{x:830,y:610,half:190},near:{x:1010,y:925,half:285}}};       /* (Dec 21: its wide painting, between the dock's two posts) */
/* where the pond picture sits on the screen: covering it, its bottom on the band's; the pond's, on a tall screen, from the top
   down to a little above the bottom, where the reel and rod are, its last stretch mirrored under it (drawBackPic), so its water
   is higher; on a wide screen across it all, a little closer than whole */
const pondName=()=>pondKey()+(fishWide()?'_wide':'');
function fishPic(){ const im=fishImg(), T0=BAND_TOP(), T1=BAND_BOT(), r=im.naturalWidth/im.naturalHeight;
  if(fishWide()){ const h=Math.max(T1-T0,SCR_W/r)*1.1, w=h*r; return {x:LW/2-w/2,y:T1-h,w,h,s:h/im.naturalHeight}; }
  if(!atSea()){ const h=Math.max((T1-T0)*0.85,LW/r), w=h*r; return {x:(LW-w)/2,y:T0,w,h,s:h/im.naturalHeight}; }
  const h=Math.max(T1-T0,LW/r), w=h*r; return {x:(LW-w)/2,y:T1-h,w,h,s:h/im.naturalHeight}; }
function waterPt(near,side){
  const im=fishImg(), W=FISH_WATER[pondName()]||FISH_WATER.fishing, k=clamp(near,0,1);
  let x=W.far.x+(W.near.x-W.far.x)*k+side*(W.far.half+(W.near.half-W.far.half)*k), y=W.far.y+(W.near.y-W.far.y)*k;
  if(!im) return {x:LW/2,y:300,s:1};     /* (the fishing fades in only once it has loaded) */
  { const P=fishPic(); x=P.x+x*P.s; y=P.y+y*P.s; }
  return {x,y,s:0.55+0.75*k};             /* s: how big things look there */
}
/* how close the line's end is (dist 1 is where the cast lands) */
/* the fish whose pictures (shop items/<name>) face right; the rest face left (the crab and
   octopus face out at you). Update this when a fish's picture changes. (The Dec 5, 2026
   pixel-art fish all face left.) */
const FISH_FACES_RIGHT=[];
/* how long a fish looks in the water, in the lure's px (the lure is about 15 long): by its
   usual length (FISH_SIZE's middle), squeezed so a minnow is barely bigger than the lure
   and a dolphin is big but still fits */
const fishPx=k=>{ const [lo,hi]=FISH_SIZE[k]||[6,12]; return 10+3.2*Math.pow((lo+hi)/2,0.75); };
/* the one on the line, by its own length */
const hookedPx=()=>FS&&FS.size?10+3.2*Math.pow(FS.size,0.75):fishPx(FS.fish);
/* how much harder than usual for its kind it pulls: a small one a little less, a lunker up to a third more */
const heftOf=(k,len)=>{ const [lo,hi]=FISH_SIZE[k]||[6,12]; return clamp(1+(len/((lo+hi)/2)-1)*0.4,0.85,1.35); };
/* How often a hooked fish leaps clear of the water, [fewest, most] times a catch (0: never);
   anything not listed, once or twice. */
const FISH_LEAPS={crab:0,minnow:[1,1],octopus:[1,1],trout:[3,4],speckled:[3,4],tarpon:[4,7],dolphin:[4,7],bass:[4,7],mullet:[4,7],
  spanish:[3,5],pufferfish:[1,1],stingray:[1,1],tigershark:[1,2]};
const leapsFor=k=>{ const L=FISH_LEAPS[k]??[1,2]; return L===0?0:ri(L[0],L[1]); };
const lineNear=()=>clamp(1-FS.dist,0,1)*0.95+0.05;
/* the reel sits near the bottom right of the screen, where a thumb can reach it */
const reelY=()=>Math.max(392,BAND_BOT()-98);
/* how long a trip takes: less with chum in the water (Chum Bucket 15, Potent Chum 10) */
const fishMinutes=()=>G.potentMin>0?FISH_MIN_POTENT:G.chumMin>0?FISH_MIN_CHUM:FISH_MIN;
/* the sea (off the beach's dock: atSea) has its own fish (GOODS' where:'sea') and these of the
   pond's too; the pond, all but the sea's own */
const SEA_TOO=['shad','mullet','flounder','speckled','croaker','crab','octopus','tarpon','dolphin'];
const atSea=()=>!!(PLACES[G.area]&&PLACES[G.area].sea);
/* Bayside Park's dock (PLACES.bayside.bay): what lives in Mobile Bay's brackish water (the user's list, Dec 26; red drum and sheepshead added so the
   colder months have more than shad). Now and then, BAY_BIG_P of the bites whatever the bait, something from the gulf has wandered in. */
const BAY_FISH=['catfish','croaker','shad','mullet','flounder','speckled','crab','reddrum','sheepshead'], BAY_BIG=['tarpon','dolphin','tigershark'], BAY_BIG_P=0.007;
const atBay=()=>!!(PLACES[G.area]&&PLACES[G.area].bay);
const fishHere=k=>atBay()?BAY_FISH.includes(k):atSea()?GOODS[k].where==='sea'||SEA_TOO.includes(k):GOODS[k].where!=='sea';
function pickFish(){
  if(atBay()&&Math.random()<BAY_BIG_P){ const B=BAY_BIG.filter(k=>!GOODS[k].seasons||GOODS[k].seasons.includes(season())); if(B.length) return B[ri(0,B.length-1)]; }
  const L=Object.keys(GOODS).filter(k=>{ const g=GOODS[k]; return g.kind==='fish'&&fishHere(k)&&(!g.seasons||g.seasons.includes(season()))&&(!g.night||isNight()); });
  /* (the rare ones, worth 70c or more, come twice as often with live bait on the hook (26-items.js), and twice
     again in her Fishing Shirt: the rarefish perk) */
  const rare=(G.baitMin>0||G.xmas&&G.xmas.worm>G.day?2:1)*(1+perkOf('kaitlyn','rarefish')), far=(FS&&FS.far!=null?FS.far:0.5)-0.5,
    w0=k=>{ const [lo,hi]=FISH_SIZE[k]||[6,12]; return GOODS[k].w*(GOODS[k].value>=70?rare:1)*Math.pow((lo+hi)/44,FAR_KIND*2*far); };
  /* (each kind's liked time of day and weather, and none rarer than FISH_FLOOR of the bites: 70-fish-wall.js) */
  const W0=fishFloor(Object.fromEntries(L.map(k=>[k,w0(k)]))), W=fishFloor(Object.fromEntries(L.map(k=>[k,W0[k]*fishLike(k)])),FISH_FLOOR_AFTER), w=k=>W[k];
  let t=L.reduce((a,k)=>a+w(k),0)*Math.random();
  for(const k of L){ t-=w(k); if(t<=0) return k; } return L[0];
}
function startFishing(){
  passTime(fishMinutes()); if(G.scene!=='world') return;          /* it might have got late */
  fishNew(rnd(1800,5200)/wxBite()/(1+hwPerk('bite'))/(G.potentMin>0?3:G.chumMin>0?2:1));
  padVec={x:0,y:0}; padId=null;
  sfxAt('fish_start'); placeFishing();                   /* (the reel and the meter, tall or wide: 58-wide-fields.js) */
  /* through black, until the pond, the rod and the reel have loaded (so their pictures
     are there from the first frame) */
  fadeThrough(()=>{ G.scene='fishing'; },()=>fishArtReady()&&imgReady(fishImg()===null?FISH_IMG[pondName()]:fishImg())&&fishFallsReady());
}
/* a line ready to cast, its bite so many ms after it lands (the derby has one after another: 97-festivals.js) */
function fishNew(wait){
  FS={phase:'ready',t:0,wait,fish:null,dist:1,tension:0.15,pull:0,burst:0,charge:0,sw:null,lunker:false,inT:0,
     snapT:0,slackT:0,reel:0,ang:0,reelId:null,lastA:null,spin:0,size:0,splash:[],
     lift:0,liftWant:0,rodId:null,rodY0:0,
     side:rnd(-0.3,0.3),sideTo:0,drops:[],rings:[],leap:null}; }
function endFishing(msg){ reelSound(true); FS=null; G.scene='world'; if(msg) say(msg); autoSave(); }
/* the reel's clicking while she winds it: louder and a little faster the harder she reels,
   and gone when she stops or the fish is landed or lost (off: stop it now) */
function reelSound(off){
  if(!FS) return;
  const k=FS.phase==='reel'&&!off?clamp(FS.reel,0,1.2):0;
  if(k>0.08){ if(!FS.reelSnd) FS.reelSnd=sfxLoopAt('fish_reel',0,1);
              if(FS.reelSnd) FS.reelSnd.set(Math.min(1,k),0.85+0.25*k); }
  else if(FS.reelSnd){ FS.reelSnd.stop(); FS.reelSnd=null; }
}
/* the cast: power 0..1 decides how far out the line lands */
function fishCast(power){
  FS.phase='cast'; FS.t=0; FS.dist=0.55+0.45*clamp(power,0,1); FS.far=clamp((power-0.3)/0.7,0,1); FS.charge=0;
  sfxAt('fish_cast');
}
/* pulling the rod: sets the hook on a bite, scares the fish off before one */
function fishPull(){
  if(FS.phase==='bite'){ FS.phase='reel'; FS.t=0; FS.lift=0.55; FS.zc=0.55; FS.zTo=0.55; FS.tension=0.55; FS.leaps=leapsFor(FS.fish); if(FS.leaps&&FS.lunker) FS.leaps++; FS.stam=1; FS.tired=false; FS.leapAt=rnd(500,1300); sfxAt('fish_hook'); fishSplash(0.6,'fish_churnin',undefined,hookedZ()); return; }
  if(FS.phase==='wait'){ FS.phase='lost'; FS.t=0; FS.msg="Too soon — you scared it off."; }
}
function fishHook(){
  if(FS.phase==='caught'||FS.phase==='lost'){ if(FS.t>500) endFishing(FS.phase==='caught'?null:FS.msg); }
}
function fishKey(k){
  if(!FS) return;
  if(isBack(k)){ endFishing("You reel in your line."); return; }
  if(isUp(k)) fishPull();
  else if(isOk(k)||k==='e') fishHook();
}
const inReel=(x,y)=>Math.hypot(x-REEL.x,y-reelY())<REEL.r+30;
/* pulling the rod back (touch): drag up anywhere over the bottom left, by the rod (nothing
   drawn there: the rod itself rises as it's pulled) */
const rodTop=()=>reelY()-ROD.h/2;
const inRod=(x,y)=>x<REEL.x-REEL.r-24&&y>rodTop()-90&&y<BAND_BOT();
function fishTouch(x,y,id){
  if(!FS) return;
  if(x>FSTOP.x&&x<FSTOP.x+FSTOP.w&&y>FSTOP.y+BAND_TOP()&&y<FSTOP.y+FSTOP.h+BAND_TOP()){ endFishing("You reel in your line."); return; }
  if(FS.phase==='reel'&&inReel(x,y)){ FS.reelId=id; FS.lastA=Math.atan2(y-reelY(),x-REEL.x); return; }
  if(FS.phase==='reel'&&inRod(x,y)){ FS.rodId=id; FS.rodY0=y; FS.lift0=FS.lift; return; }
  /* a swipe: up to cast, or to pull the rod and set the hook */
  if(FS.phase==='ready'||FS.phase==='wait'||FS.phase==='bite'){ FS.sw={id,x,y}; return; }
  fishHook();
}
/* winding: how far round the finger has gone since last time */
function fishMove(x,y,id){
  if(FS&&FS.sw&&FS.sw.id===id&&(FS.phase==='wait'||FS.phase==='bite')&&FS.sw.y-y>30){ FS.sw=null; fishPull(); return; }
  if(FS&&FS.sw&&FS.sw.id===id&&FS.phase==='ready') FS.charge=clamp((FS.sw.y-y)/220,0,1);
  if(FS&&FS.rodId===id){ FS.liftWant=clamp(FS.lift0+(FS.rodY0-y)/ROD.h*1.1,0,1); return; }
  if(!FS||FS.reelId!==id) return;
  const a=Math.atan2(y-reelY(),x-REEL.x);
  if(FS.lastA!==null){ let d=a-FS.lastA; if(d>Math.PI) d-=2*Math.PI; if(d<-Math.PI) d+=2*Math.PI; FS.spin+=Math.abs(d); FS.ang+=Math.abs(d); }
  FS.lastA=a;
}
function fishUp(id){
  if(FS&&FS.sw&&FS.sw.id===id){ const sw=FS.sw; FS.sw=null;
    if(FS.phase==='ready'){ if(FS.charge>0.15) fishCast(0.3+FS.charge*0.7); else FS.charge=0; } }
  if(FS&&FS.reelId===id){ FS.reelId=null; FS.lastA=null; } if(FS&&FS.rodId===id){ FS.rodId=null; } }
/* landing a fish: the splash is kept down, and the catch sound (one of the catch_fish takes)
   waits until it's over (it's loudest for its first 0.6 s, gone by about 1 s) */
const CATCH_SPLASH=0.5, CATCH_SOUND_MS=1000;
/* a splash where the line meets the water (k: how hard, 0..1+): rings, droplets, a sound
   (snd: a recorded one, null for none; vol: its volume, if not from k). z: how big the fish
   is (splashZ; 1 a trout): a big one throws many more droplets, higher and wider and a
   little bigger, and wider rings, a small one fewer. */
const SPLASH_Z_OF=33;                     /* (the fishPx that splashes as z 1: a trout's) */
const splashZ=k=>clamp(fishPx(k)/SPLASH_Z_OF,0.45,3.4);
const hookedZ=()=>clamp(hookedPx()/SPLASH_Z_OF,0.45,3.4);
function fishSplash(k,snd,vol,z=1){
  const p=waterPt(lineNear(),FS.side), zr=Math.sqrt(z);
  for(let i=0;i<2+Math.round(k*2)+(z>1.5)+(z>2.5);i++) FS.rings.push({x:p.x,y:p.y,t:0,dur:(600+i*180)*Math.min(1.4,zr),r:(8+k*14)*p.s*zr,delay:i*90});
  for(let i=0;i<Math.round((6+k*14)*z);i++){ const a=-Math.PI*rnd(0.1,0.9);
    FS.drops.push({x:p.x+rnd(-4,4)*p.s*Math.pow(z,0.7),y:p.y,vx:Math.cos(a)*rnd(0.02,0.07)*p.s*zr,vy:Math.sin(a)*rnd(0.06,0.14)*(0.6+k*0.5)*p.s*zr,t:0,g:0.0004*p.s,r:Math.pow(z,0.25)*rnd(0.8,1.15)}); }
  if(snd===undefined) splashSound(0.25+k*0.35); else if(snd) sfx(snd,vol!==undefined?vol:Math.min(1,0.6+k*0.4));
}
const FISH_TURN_MS=420;
function updateFishing(dt){
  if(!(dt>0)) return;          /* (a frame of no time, as a browser that rounds its clock can give: the reel's turns a second were 0/0, and everything after it) */
  FS.t+=dt; reelSound();
  FS.splash.forEach(s=>s.t-=dt); FS.splash=FS.splash.filter(s=>s.t>0);
  FS.rings.forEach(r=>r.t+=dt); FS.rings=FS.rings.filter(r=>r.t<r.dur+r.delay);
  FS.drops.forEach(d=>{ d.t+=dt; d.x+=d.vx*dt; d.y+=d.vy*dt; d.vy+=d.g*dt; }); FS.drops=FS.drops.filter(d=>d.t<900);
  if(FS.leap){ FS.leap.t+=dt; if(FS.leap.t>=FS.leap.dur){ FS.leap=null; fishSplash(1,null,undefined,hookedZ()); } }
  /* the line's end drifts across the water: a hooked fish roams, darting in its bursts */
  const roam=FS.phase==='reel'?(FS.burst>0?1.4:0.35):0.08;
  if(Math.abs(FS.sideTo-FS.side)<0.05) FS.sideTo=FS.phase==='reel'?rnd(-0.85,0.85):rnd(-0.3,0.3);
  /* (it gathers speed, slows and turns about like something swimming, not at once: the user, Dec 31, whose line jumped as a fish turned. sideV: how fast it's
     going across; turn: which way it's facing, -1 to 1, through its narrow side in FISH_TURN_MS; runK: how much of a run it's in, for its darting) */
  { const s=Math.min(dt,50)/1000, want=clamp((FS.sideTo-FS.side)*4,-roam,roam); FS.sideV=(FS.sideV||0)+(want-(FS.sideV||0))*(1-Math.exp(-s*(FS.phase==='reel'?6:3))); FS.side=clamp(FS.side+FS.sideV*s,-0.95,0.95);
    if(Math.abs(FS.sideV)>0.07) FS.swimDir=FS.sideV>0?1:-1; const d=FS.swimDir||1; FS.turn=FS.turn===undefined?d:FS.turn+clamp(d-FS.turn,-2000*s/FISH_TURN_MS,2000*s/FISH_TURN_MS);
    FS.runK=(FS.runK||0)+((FS.burst>0?1:0)-(FS.runK||0))*(1-Math.exp(-s*7)); FS.dartP=(FS.dartP||0)+s*1000/(160-100*FS.runK); }
  /* getting ready: J held winds the cast up (back and forth), letting go throws it */
  if(FS.phase==='ready'){
    const key=keys['j']||keys[' ']||keys['enter'];
    if(FS.gpHeld){ FS.gpT=(FS.gpT||0)+dt; FS.charge=0.5-0.5*Math.cos(FS.gpT/700*Math.PI); }      /* (a controller: L2 held winds it up, R2 throws it, L2 let go puts it down: gpCast) */
    else if(key){ FS.held=(FS.held||0)+dt; FS.charge=0.5-0.5*Math.cos(FS.held/700*Math.PI); }
    else if(FS.held){ FS.held=0; fishCast(0.3+FS.charge*0.7); } }
  if(FS.phase==='cast'&&FS.t>THROW_MS){ FS.phase='wait'; FS.t=0; fishSplash(0.3,'droplet'); }
  else if(FS.phase==='wait'&&FS.t>FS.wait){ FS.phase='bite'; FS.t=0; FS.fish=pickFish(); { const L0=fishLength(FS.fish,FS.far); FS.size=L0.len; FS.lunker=L0.big; FS.heft=heftOf(FS.fish,L0.len); } fishJumps(FS.fish);      /* (its leaps load while it nibbles) */
    for(let i=0;i<8;i++) FS.splash.push({a:i*0.8,t:500}); sfxAt('fish_bite'); fishBuzz(FS.lunker); }
  else if(FS.phase==='bite'&&FS.t>HOOK_MS){ FS.phase='lost'; FS.t=0; FS.msg="It nibbled the bait and swam off."; }
  else if(FS.phase==='reel'){
    const g=GOODS[FS.fish], s=dt/1000, pw0=g.power*(FS.heft||1), pw=pw0*(0.4+0.6*(FS.stam??1));      /* (a tired fish pulls, runs and darts less: FS.stam) */
    /* how hard she's reeling: finger turns per second, or the key held */
    const key=keys['j']||keys[' ']||keys['enter'];
    const want=key?1:clamp(FS.spin/s/22,0,1.5); FS.spin=0;
    FS.reel+= (want-FS.reel)*Math.min(1,s*8);
    if(key) FS.ang+=s*9;
    /* the rod: its angle sets the tension. Keys raise (W / up) and lower (S / down) it;
       a finger drags it; left alone it sinks, faster while the fish makes a run */
    const up=keys['w']||keys['arrowup'], down=keys['s']||keys['arrowdown'];
    if(FS.rodId!==null) FS.lift+=(FS.liftWant-FS.lift)*Math.min(1,s*12);
    else FS.lift=clamp(FS.lift+(up?1.1:down?-1.1:-(0.16+(FS.burst>0?0.16*pw:0)))*s,0,1);
    /* the fish: a steady tug, with bursts that get stronger the bigger it is */
    FS.burst-=dt;
    if(FS.burst<=-ri(900,2400)/pw){ FS.burst=ri(500,1100);
      /* a new burst: it dashes off somewhere else with a splash, or leaps right out, and
         the green zone jumps */
      FS.sideTo=clamp(FS.side+rnd(0.5,1.1)*(Math.random()<0.5?-1:1),-0.9,0.9);
      FS.zTo=clamp(FS.zc+rnd(0.18,0.38)*(Math.random()<0.5?-1:1),0.22,0.82);
      fishSplash(0.35+pw*0.25,'fish_churnin'); }
    /* a leap clear of the water: the first soon after the hook, the rest spread out */
    if(!FS.leap&&FS.leaps>0&&FS.t>=FS.leapAt){ FS.leaps--; FS.stam=Math.max(0,(FS.stam??1)-FISH_TIRE.leap); FS.leap={t:0,dur:700,dir:FS.swimDir||(Math.random()<0.5?-1:1),jump:pickJump(FS.fish)}; fishSplash(0.8,'fish_jump',undefined,hookedZ());
      FS.leapAt=FS.t+((FISH_LEAPS[FS.fish]||[1,2])[1]>=3?rnd(1200,2600):rnd(2000,4000));     /* (sooner for a fish that leaps a lot) */ }
    FS.pull=pw*(FS.burst>0?0.9:0.3+0.15*Math.sin(FS.t/300));
    /* the green zone drifts about, and moves fast in a run */
    if(Math.abs(FS.zTo-FS.zc)<0.02) FS.zTo=clamp(FS.zc+rnd(-0.12,0.12),0.22,0.82);
    FS.zc+=(FS.zTo-FS.zc)*Math.min(1,s*(FS.burst>0?1.6+0.5*pw:0.6));
    FS.zh=zoneHalf(FS.fish);
    /* the tension follows the rod, with a little tug from the fish */
    const want2=clamp(FS.lift+0.03*Math.sin(FS.t/140)+(FS.burst>0?0.04:0),0,1.05);
    FS.tension+=(want2-FS.tension)*Math.min(1,s*9);
    const RD=rodNow(), strong=g.power>RD.max, over=FS.tension>FS.zc+FS.zh, under=FS.tension<FS.zc-FS.zh;
    FS.inZone=!over&&!under; FS.over=over; FS.under=under;
    /* it tires (the user, Dec 21): held in the zone with the reel turning, in its runs and its leaps; let slack, it gets its breath back */
    FS.stam=clamp((FS.stam??1)-(FISH_TIRE.base+(FS.inZone?FISH_TIRE.zone*Math.min(1,FS.reel):0)+(FS.burst>0?FISH_TIRE.run:0))*s/Math.sqrt(pw0)+(under?FISH_TIRE.rest*s:0),0,1);
    if(!FS.tired&&FS.stam<FISH_TIRE.at){ FS.tired=true; FS.tiredT=FS.t; sfxAt('fish_tired'); } else if(FS.tired&&FS.stam>FISH_TIRE.at+0.12) FS.tired=false;
    /* in the zone, reeling brings it in; out of it, reeling barely does; too slack and the
       fish runs line out; it fights a little in its runs even so */
    FS.dist=clamp(FS.dist-FS.reel*(FS.inZone?0.13:0.03)*RD.reel*(1+0.6*(1-(FS.stam??1)))*s+(under?(0.08+0.05*pw)*s:0)+(FS.burst>0?0.035*pw*s:0),strong?0.3:0,LINE_OUT);
    /* a fish too strong for this rod can't be landed: it wins in the end */
    if(strong&&FS.t>9000){ FS.phase='lost'; FS.t=0; FS.msg="Snap! That "+g.name+" was too strong for this rod."; sfxAt('fish_snap'); return; }
    FS.snapT=over?FS.snapT+dt:Math.max(0,FS.snapT-dt*1.5);
    if(FS.snapT>SNAP_MS){ FS.phase='lost'; FS.t=0; FS.msg="Snap! The line broke."; sfxAt('fish_snap'); }
    else if(FS.dist>=LINE_OUT){ FS.phase='lost'; FS.t=0; FS.msg="It ran off with the line and got away."; sfxAt('fish_away'); }
    else if(FS.dist<=0){ FS.phase='caught'; FS.t=0; fishSplash(1.2,'fish_jump',CATCH_SPLASH,hookedZ()); setTimeout(()=>sfxAt('fish_caught'),CATCH_SOUND_MS);
      G.goods[FS.fish]=(G.goods[FS.fish]||0)+1;
      if(GOODS[FS.fish].junk) FS.record=FS.wallNew=FS.lunker=false; else { const L=G.lore.fish[FS.fish]||(G.lore.fish[FS.fish]={n:0,best:0}); FS.record=L.n>0&&FS.size>L.best; FS.wallNew=FS.size>capnMark(FS.fish)&&FS.size>Math.max(L.best||0,L.wall||0); L.n++; L.best=Math.max(L.best,FS.size); }      /* (a boot's no fish: 103-beach-finds.js) */
    }
  }
}
/* The rod and reel pictures (fishing/Spinning Rod, Spinning Reel in the art folder, packed
   into assets/sprites/fishing.png), each with frames (rod_spin, reel_spin) played while the
   reel is wound: the rod laid along a line (its handle end at x0,y0, its tip at x1,y1; each
   rod picture carries where those are on it), the reel held at x0,y0 by FISH_ANCHOR and
   size across its longer side. False until there's a picture. */
let IMG_FISHING=null;
/* where on its picture each piece is held at x0,y0 (fractions across and down): the reel by
   the round cap on its side, where the crank turns (the still and its frames share one box) */
const FISH_ANCHOR={reel:[0.614,0.718]};
/* where the line leaves the rod: the bottom of the tip ring (fractions across and down the
   rod's picture; the same on the still and its frames) */
const ROD_EYE=[0.985,0.026];
/* winding: the frame for how far round the crank is, so many frames a turn (the reel's bail
   spins round twice for each turn of the handle); the still otherwise */
const FISH_SPIN_FRAMES_PER_TURN={rod:8,reel:16};
function fishArtNow(k){
  const F=FISH_ART[k+'_spin'];
  if(!F||!FS||FS.phase!=='reel'||FS.reel<0.08) return FISH_ART[k];
  const n=Math.floor(FS.ang/(Math.PI*2)*(FISH_SPIN_FRAMES_PER_TURN[k]||8));
  return F[((n%F.length)+F.length)%F.length];
}
const fishArtReady=()=>{
  if(typeof FISH_ART==='undefined') return false;
  if(!IMG_FISHING) IMG_FISHING=fetchImg('assets/sprites/fishing.png');
  return IMG_FISHING.complete&&IMG_FISHING.naturalWidth>0;
};
/* laying a rod picture a along the line x0,y0 (handle end) to x1,y1 (tip): a point on the
   picture (px) to the screen */
function rodToScreen(a,x0,y0,x1,y1,px,py){
  const [,,w,h]=a, [bx,by,tx,ty]=a.length>=8?a.slice(4):[w/2,h,w/2,0];      /* its handle end and tip */
  const s=Math.hypot(x1-x0,y1-y0)/Math.hypot(tx-bx,ty-by), r=Math.atan2(y1-y0,x1-x0)-Math.atan2(ty-by,tx-bx);
  const dx=(px-bx)*s, dy=(py-by)*s;
  return {x:x0+dx*Math.cos(r)-dy*Math.sin(r), y:y0+dx*Math.sin(r)+dy*Math.cos(r), s, r, bx, by};
}
function drawFishingArt(k,x0,y0,x1,y1,size){
  if(!fishArtReady()||!FISH_ART[k]) return false;
  const a=fishArtNow(k), [sx,sy,w,h]=a, [ax,ay]=FISH_ANCHOR[k]||[0.5,0.5];
  b.save(); b.imageSmoothingEnabled=true; b.translate(x0,y0);
  if(size){ const s=size/Math.max(w,h); b.drawImage(IMG_FISHING,sx,sy,w,h,-w*s*ax,-h*s*ay,w*s,h*s); }
  else { const T=rodToScreen(a,x0,y0,x1,y1,0,0);
    b.rotate(T.r); b.scale(T.s,T.s); b.drawImage(IMG_FISHING,sx,sy,w,h,-T.bx,-T.by,w,h); }
  b.restore(); return true;
}
/* The lure on the end of the line: a little firetiger crankbait, nose along angle a, k as big
   as things look there, alpha see-through and deep (0..1) sinking into the water */
const LURE_SINK_MS=450;
function drawLure(x,y,a,k,alpha,deep){
  b.save(); b.translate(x,y); b.rotate(a); b.scale(k*1.15,k*1.15); b.globalAlpha=Math.max(0,alpha);
  b.lineCap='round';
  b.strokeStyle='#5a5e66'; b.lineWidth=0.5;                       /* the treble hooks, belly and tail */
  [[0.4,2.2],[-4.6,0.6]].forEach(([hx,hy])=>{ b.beginPath(); b.moveTo(hx,hy-0.6); b.lineTo(hx,hy+0.9);
    b.moveTo(hx-1.1,hy+0.4); b.quadraticCurveTo(hx-1.2,hy+1.8,hx,hy+1.8); b.quadraticCurveTo(hx+1.2,hy+1.8,hx+1.1,hy+0.4); b.stroke(); });
  b.fillStyle='rgba(220,236,250,.75)'; b.beginPath();             /* the clear diving lip */
  b.moveTo(4.6,0.4); b.lineTo(7.4,2.2); b.lineTo(6.6,3.0); b.lineTo(4.0,1.4); b.closePath(); b.fill();
  const g=b.createLinearGradient(0,-2.4,0,2.4);                   /* the body: dark back, bright sides, orange belly */
  g.addColorStop(0,'#2d5a24'); g.addColorStop(0.35,'#a8c832'); g.addColorStop(0.62,'#e4e04a'); g.addColorStop(1,'#f07a28');
  b.fillStyle=g; b.beginPath(); b.ellipse(0,0,5.4,2.4,0,0,7); b.fill();
  b.save(); b.clip(); b.fillStyle='rgba(20,30,16,.75)';            /* tiger stripes */
  [-2.6,-0.8,1.0].forEach(sx=>{ b.beginPath(); b.moveTo(sx,-2.6); b.lineTo(sx+0.9,-2.6); b.lineTo(sx+0.3,0.6); b.lineTo(sx-0.4,0.6); b.fill(); });
  b.restore();
  b.strokeStyle='rgba(16,24,12,.8)'; b.lineWidth=0.35; b.beginPath(); b.ellipse(0,0,5.4,2.4,0,0,7); b.stroke();
  b.fillStyle='rgba(255,255,255,.55)'; b.beginPath(); b.ellipse(0.4,-1.3,3.4,0.45,0,0,7); b.fill();   /* shine */
  b.fillStyle='#fff6d0'; b.beginPath(); b.arc(3.3,-0.5,0.85,0,7); b.fill();                            /* eye */
  b.fillStyle='#141414'; b.beginPath(); b.arc(3.5,-0.5,0.45,0,7); b.fill();
  if(deep>0){ b.fillStyle='rgba(30,90,120,'+Math.min(0.9,deep)+')';                                   /* under the water */
    b.beginPath(); b.ellipse(0,0,5.6,2.6,0,0,7); b.fill(); }
  b.restore();
}
/* The line's tension meter at the left while reeling: a brushed-metal frame like the reel's,
   and behind glass the green zone to keep the tension in (it moves as the fish fights),
   too tight above it (red), too slack below (amber), and a pointer at the tension; it glows
   red as the line gets close to snapping. */
const LINE_METER={x:14,y:178,h:176,w:14};
function drawLineMeter(x,y,h){
  const w=LINE_METER.w, at=t=>y+clamp(1-t,0,1)*h, ty=at(FS.tension), zt=at(FS.zc+FS.zh), zb=at(FS.zc-FS.zh);
  b.save();
  if(FS.snapT>0){ b.shadowColor='rgba(255,60,40,'+((0.6+0.4*Math.sin(G.t/90))*Math.min(1,FS.snapT/(SNAP_MS*0.5)))+')'; b.shadowBlur=14; }
  const m=b.createLinearGradient(x-6,0,x+w+6,0);                       /* the frame */
  m.addColorStop(0,'#3e4148'); m.addColorStop(0.25,'#c4c7cd'); m.addColorStop(0.5,'#8e9299'); m.addColorStop(0.8,'#d6d9de'); m.addColorStop(1,'#4a4d54');
  b.fillStyle=m; b.beginPath(); b.roundRect(x-6,y-12,w+12,h+24,9); b.fill(); b.restore();
  b.strokeStyle='#15171b'; b.lineWidth=1; b.beginPath(); b.roundRect(x-6,y-12,w+12,h+24,9); b.stroke();
  [y-6,y+h+6].forEach(sy=>{ b.fillStyle='#2a2c32'; b.beginPath(); b.arc(x+w/2,sy,2.6,0,7); b.fill();   /* screws */
    b.fillStyle='#b8bcc3'; b.beginPath(); b.arc(x+w/2-0.6,sy-0.6,1.4,0,7); b.fill(); });
  b.fillStyle='#0b0e14'; b.beginPath(); b.roundRect(x-1.5,y-1.5,w+3,h+3,6); b.fill();
  b.save(); b.beginPath(); b.roundRect(x,y,w,h,5); b.clip();
  [['#7a2620','#b8503e',y,zt],['#2f9e44','#8ff08a',zt,zb],['#7a5a18','#b89040',zb,y+h]]
    .forEach(([c,hi,y0,y1],i)=>{ const g=b.createLinearGradient(x,0,x+w,0); g.addColorStop(0,c); g.addColorStop(0.45,hi); g.addColorStop(1,c);
      b.fillStyle=g; b.fillRect(x,y0,w,y1-y0); if(i<2){ b.fillStyle='rgba(0,0,0,.45)'; b.fillRect(x,y1-0.5,w,1); } });
  if(FS.inZone){ b.fillStyle='rgba(200,255,190,'+(0.18+0.12*Math.sin(G.t/120))+')'; b.fillRect(x,zt,w,zb-zt); }   /* the zone glows while you're in it */
  const sh=b.createLinearGradient(0,y,0,y+h); sh.addColorStop(0,'rgba(0,0,0,.25)'); sh.addColorStop(0.1,'rgba(0,0,0,0)');
  sh.addColorStop(0.9,'rgba(0,0,0,0)'); sh.addColorStop(1,'rgba(0,0,0,.3)'); b.fillStyle=sh; b.fillRect(x,y,w,h);
  b.fillStyle='rgba(255,255,255,.28)'; b.fillRect(x+2,y+3,2.5,h-6);   /* the glass's shine */
  b.restore();
  /* the pointer: a bar across the glass and an arrow on the frame */
  b.fillStyle='#15171b'; b.beginPath(); b.roundRect(x-3,ty-2.5,w+6,5,2.5); b.fill();
  b.fillStyle='#ffffff'; b.beginPath(); b.roundRect(x-2,ty-1.5,w+4,3,1.5); b.fill();
  b.beginPath(); b.moveTo(x+w+5,ty); b.lineTo(x+w+12,ty-5.5); b.lineTo(x+w+12,ty+5.5); b.closePath();
  b.fillStyle='#15171b'; b.fill(); b.beginPath(); b.moveTo(x+w+6.5,ty); b.lineTo(x+w+11,ty-3.6); b.lineTo(x+w+11,ty+3.6); b.closePath();
  b.fillStyle=FS.over?'#ff7a62':FS.under?'#ffe27a':'#a8f0a0'; b.fill();
}
/* a bite: a buzz on a phone that can (not iPhones, whose browsers don't allow it) */
function fishBuzz(big){ try{ if(navigator.vibrate) navigator.vibrate(big?[160,50,160,50,260]:[90,60,140]); }catch(e){} }
/* where the line leaves the rod laid from x0,y0 to x1,y1 (the tip itself without a picture) */
function rodEye(x0,y0,x1,y1){
  const dx=x1-x0, dy=y1-y0, L=Math.hypot(dx,dy)||1, bd=rodBend()*L;      /* (moved by the rod's bend) */
  if(!fishArtReady()||!FISH_ART.rod) return {x:x1-dy/L*bd,y:y1+dx/L*bd};
  const a=fishArtNow('rod'), e=rodToScreen(a,x0,y0,x1,y1,a[2]*ROD_EYE[0],a[3]*ROD_EYE[1]);
  return {x:e.x-dy/L*bd,y:e.y+dx/L*bd};
}
/* how far the rod's tip bends toward the fish (a share of its length): with the tension
   while reeling, a twitch on a bite, nearly straight otherwise */
function rodBend(){
  if(!FS) return 0;
  if(FS.phase==='reel') return 0.05+0.2*clamp(FS.tension,0,1.05)+(FS.burst>0?0.03*Math.sin(G.t/50):0);
  if(FS.phase==='bite') return 0.06+0.05*Math.abs(Math.sin(G.t/70));
  return 0.01;
}
/* the rod's picture bent along a curve: cut into slices across its length, each laid at
   its own place and angle on the curve (base x0,y0 to tip x1,y1, the tip pulled sideways
   by bend, a share of its length, more toward the tip as a real rod bends) */
const ROD_SLICES=14;
function drawBentRod(x0,y0,x1,y1,bend){
  if(!fishArtReady()||!FISH_ART.rod) return false;
  const a=fishArtNow('rod'), [sx,sy,w,h]=a, [bx,by,tx,ty]=a.length>=8?a.slice(4):[w/2,h,w/2,0];
  const dx=x1-x0, dy=y1-y0, L=Math.hypot(dx,dy), nx=-dy/L, ny=dx/L;       /* the side it bends to (toward the water) */
  const s=L/Math.hypot(tx-bx,ty-by), picA=Math.atan2(ty-by,tx-bx);
  const P=t=>[x0+dx*t+nx*bend*L*t*t, y0+dy*t+ny*bend*L*t*t], ang=t=>Math.atan2(dy+ny*bend*L*2*t,dx+nx*bend*L*2*t);
  const ux=(tx-bx), uy=(ty-by), ul=Math.hypot(ux,uy), u=[ux/ul,uy/ul], n=[-u[1],u[0]], BIG=400;
  b.save(); b.imageSmoothingEnabled=true;
  for(let i=0;i<ROD_SLICES;i++){
    const t0=i/ROD_SLICES, t1=(i+1)/ROD_SLICES, tm=(t0+t1)/2, [px,py]=P(tm);
    const q0=[bx+ux*(t0-0.004),by+uy*(t0-0.004)], q1=[bx+ux*(t1+0.004),by+uy*(t1+0.004)], qm=[bx+ux*tm,by+uy*tm];
    b.save(); b.translate(px,py); b.rotate(ang(tm)-picA); b.scale(s,s); b.translate(-qm[0],-qm[1]);
    b.beginPath(); b.moveTo(q0[0]+n[0]*BIG,q0[1]+n[1]*BIG); b.lineTo(q1[0]+n[0]*BIG,q1[1]+n[1]*BIG);
    b.lineTo(q1[0]-n[0]*BIG,q1[1]-n[1]*BIG); b.lineTo(q0[0]-n[0]*BIG,q0[1]-n[1]*BIG); b.closePath(); b.clip();
    b.drawImage(IMG_FISHING,sx,sy,w,h,0,0,w,h); b.restore(); }
  b.restore(); return true;
}
/* (the pond picture for the season, scenes/fishing_<season>: see fishImg) */
/* Its leaping animations (FISH_JUMPS, js/data/jumps.js, built by tools/build_jumps.py from the
   art folder's fishing/jumps/): loaded when it bites, one picked at random each leap (if it
   has loaded; else its still picture leaps, tilting along the arc). Each frame knows where
   the fish's mouth is (m), so the line stays tied to it. */
const JUMP_IMG={};
const jumpsOf=k=>typeof FISH_JUMPS!=='undefined'&&GOODS[k]&&FISH_JUMPS[GOODS[k].name.toLowerCase()]||[];
function fishJumps(k){ jumpsOf(k).forEach(e=>{ if(!JUMP_IMG[e.file]) JUMP_IMG[e.file]=fetchImg(e.file); }); }
function pickJump(k){ const L=jumpsOf(k).filter(e=>{ const im=JUMP_IMG[e.file]; return im&&im.complete&&im.naturalWidth; });
  return L.length?L[Math.floor(Math.random()*L.length)]:null; }
/* a leaping fish: where it is, its tilt, which frame of its animation (fi), its scale on the
   sheet (js), and where its mouth is (the line stays on it) */
function leapPose(fx,fy,ws){
  const q=FS.leap.t/FS.leap.dur, g=GOODS[FS.fish], dir=FS.leap.dir, hgt=Math.sin(q*Math.PI)*(30+g.power*10)*ws;
  const x=fx+dir*(q-0.5)*28*ws, y=fy-hgt, L=hookedPx()*ws*1.15, J=FS.leap.jump;
  if(J){ const fi=Math.min(J.n-1,Math.floor(q*J.n)), js=L/J.ref[2], fl=dir>0?-1:1, [px,py]=J.m[fi];      /* (drawn facing left: mirrored leaping right) */
    return {q,x,y,a:0,dir,J,fi,js,mx:x+fl*(px-J.ref[0])*js,my:y+(py-J.ref[1])*js}; }
  const a=dir*(q-0.5)*2.2, r=typeof SHOP_ART!=='undefined'&&SHOP_ART[g.name.toLowerCase()];
  const hw=r?L*r[2]/Math.max(r[2],r[3])/2:L/2;                    /* half its length as drawn (its nose: FISH_FACES_RIGHT) */
  return {q,x,y,a,dir,mx:x+Math.cos(a)*dir*hw*0.9,my:y+Math.sin(a)*dir*hw*0.9};
}
/* The hooked fish's shadow under the water: its own picture (shop items/<name>) as a dark
   silhouette, flattened, facing the way it swims. */
const FISH_SIL={};
function fishSilhouette(k){
  if(FISH_SIL[k]) return FISH_SIL[k];
  const r=typeof SHOP_ART!=='undefined'&&SHOP_ART[GOODS[k].name.toLowerCase()], img=r&&shopArtImg();
  if(!img||!img.complete||!img.naturalWidth) return null;
  const [sx,sy,w,h]=r, c=document.createElement('canvas'); c.width=w; c.height=h;
  const x=c.getContext('2d'); x.drawImage(img,sx,sy,w,h,0,0,w,h);
  /* its mouth on the picture: the middle of the front end of it (the last few columns on
     the side it faces), or its middle for one that faces out at you (FISH_FACES_OUT) */
  const d=x.getImageData(0,0,w,h).data, on=(px,py)=>d[(py*w+px)*4+3]>40, right=FISH_FACES_RIGHT.includes(k);
  let mouth=[w/2,h/2];
  if(!FISH_FACES_OUT.includes(k)){ let edge=-1;
    for(let i=0;i<w&&edge<0;i++){ const px=right?w-1-i:i; for(let py=0;py<h;py++) if(on(px,py)){ edge=i; break; } }
    let ys=0,n=0; const band=Math.max(2,Math.round(w*0.04));
    for(let i=edge;i<edge+band&&i<w;i++){ const px=right?w-1-i:i; for(let py=0;py<h;py++) if(on(px,py)){ ys+=py; n++; } }
    if(n){ const mx=edge+w*0.03; mouth=[right?w-1-mx:mx,ys/n]; } }
  return FISH_SIL[k]={c,w,h,mouth};
}
/* the catches whose pictures face out at you: the line goes to their middle */
const FISH_FACES_OUT=['crab','octopus'];
/* where the shadow is, its wobble and the way it faces, and where its mouth is (the line goes
   there while the fish is under the water) */
function shadowPose(k,x,y,ws,dir){
  /* (dir: -1 to 1, partway through a turn it's seen narrower, its mouth going round with it; one that faces out at you doesn't turn) */
  const q=FISH_FACES_OUT.includes(k)?1:Math.sin(clamp(dir,-1,1)*Math.PI/2), S=fishSilhouette(k), rot=Math.sin(G.t/300)*0.12, f1=FISH_FACES_RIGHT.includes(k)?1:-1, fl=(q<0?-1:1)*Math.max(0.2,Math.abs(q))*f1;
  if(!S) return {k,x,y,rot,fl,S:null,mx:x,my:y};
  const s=hookedPx()*ws*1.15/Math.max(S.w,S.h), lx=(S.mouth[0]-S.w/2)*s*q*f1, ly=(S.mouth[1]-S.h/2)*s*0.55;
  return {k,x,y,rot,fl,S,s,mx:x+lx*Math.cos(rot)-ly*Math.sin(rot),my:y+lx*Math.sin(rot)+ly*Math.cos(rot)};
}
function drawFishShadow(P){
  const S=P.S; if(!S) return;
  b.save(); b.translate(P.x,P.y); b.rotate(P.rot); b.globalAlpha=0.42;
  b.scale(P.fl,0.55); b.imageSmoothingEnabled=true;
  b.drawImage(S.c,-S.w*P.s/2,-S.h*P.s/2,S.w*P.s,S.h*P.s);
  b.restore();
}
const LINE_EASE=220;
const FISH_IMG={};
const pondKey=()=>{ const has=k=>typeof SCENES!=='undefined'&&SCENES.includes(k);
  if(atBay()&&has('fishing_bay')) return 'fishing_bay';
  if(atSea()&&has('fishing_gulf')) return 'fishing_gulf';         /* (off the beach's dock: scenes/fishing_gulf, one picture all year; the hour's light comes from tintBand) */
  if(atSea()&&has('fishing_sea')) return 'fishing_sea';
  const k='fishing_'+season(); return has(k)?k:'fishing'; };
/* the gulf's night picture (scenes/fishing_gulf_night), if there is one; its horizon in the
   picture's px (fishing_gulf at 1080 wide) */
const GULF_HORIZON=720, BAY_HORIZON=[604,453];             /* (the bay's: its tall picture, its wide one) */
/* how far into the night it is (0 by day, 1 deep in it), from the hour's tint, whatever the lights' setting */
function gulfDark(){ const h=G.clock/60; if(!(h>=sunsetHour()-0.4||h<6.6)) return 0; return clamp((tintAt(h).a-0.3)/0.4,0,1); }
function gulfNight(){ if(typeof SCENES==='undefined'||!SCENES.includes('fishing_gulf_night')) return null;
  const nk='gulfNight'+(fishWide()?'_wide':''); if(!FISH_IMG[nk])FISH_IMG[nk]=fetchImg('assets/scenes/fishing_gulf_night'+(fishWide()?'_wide':'')+'.jpg');
  const im=FISH_IMG[nk]; return im.complete&&im.naturalWidth?im:null; }
function fishImg(){
  const k=pondName();
  if(!FISH_IMG[k]) FISH_IMG[k]=fetchImg('assets/scenes/'+k+'.jpg');
  return FISH_IMG[k].complete&&FISH_IMG[k].naturalWidth?FISH_IMG[k]:null;
}
/* the falls painted in the fishing picture, moving (Dec 22; Mount Smoky's pond, every season: the gulf has none): a seamless
   loop of each baked from the picture (tools/build_fish_falls.py: assets/sprites/falls_fish_<season>.webp, FISH_FALLS in
   js/data/fishfalls.js, in the tall picture's px; FISH_FALLS_WIDE: where those are in the wide one), laid over it where it's
   drawn, under the soft look, the hour's tint and everything else. Fishing waits for it (fishFallsReady). Off with Special
   Effects > Water at 0. */
const FISH_FALLS_IMG={};
function fishFallsImg(){ const k=pondKey();
  if(typeof FISH_FALLS==='undefined'||!FISH_FALLS[k]||waterK()<=0) return null;
  return FISH_FALLS_IMG[k]||(FISH_FALLS_IMG[k]=fetchImg('assets/sprites/falls_'+k.replace('fishing','fish')+'.webp')); }
const fishFallsReady=()=>{ const im=fishFallsImg(); return !im||(im.complete&&im.naturalWidth>0)||im._n>=2; };
function drawFishFalls(P){
  const im=fishFallsImg(); if(!im||!im.complete||!im.naturalWidth) return;
  const F=FISH_FALLS[pondKey()], wd=fishWide(), k=wd?FISH_FALLS_WIDE[0]:1, dx=wd?FISH_FALLS_WIDE[1]:0, s=P.s*k;
  const n=Math.floor(G.t/1000/FALLS_LOOP*FALLS_N)%FALLS_N, cx=n%F.cols*F.cell[0], cy=Math.floor(n/F.cols)*F.cell[1];
  F.list.forEach(([sx,sy,w,h,x,y])=>b.drawImage(im,cx+sx,cy+sy,w,h,P.x+(x+dx)*s,P.y+y*s,w*s,h*s));
}
function drawFishing(dt){
  updateFishing(dt);
  const T0=BAND_TOP(), T1=BAND_BOT(), im=fishImg();
  if(im){ const P=fishPic(); b.save(); b.imageSmoothingEnabled=true; drawBackPic(b,im,P.x,P.y,P.w,P.h,T1);
    const bay=pondKey()==='fishing_bay', nk=bay||pondKey()==='fishing_gulf'?gulfDark():0;
    if(nk>0){ const nim=bay?null:gulfNight();                        /* (the gulf after dark: its night picture, once painted, blended in) */
      if(nim){ b.globalAlpha=nk; b.drawImage(nim,P.x,P.y,P.w,P.h); b.globalAlpha=1; }
      else { /* (until then: its sky and clouds dimmed more than the sea, so the white clouds don't read as day) */
        const hz=P.y+(bay?BAY_HORIZON[fishWide()?1:0]:GULF_HORIZON)*P.s, g=b.createLinearGradient(0,P.y,0,hz);
        g.addColorStop(0,'rgba(8,14,40,'+(0.62*nk)+')'); g.addColorStop(1,'rgba(14,22,52,'+(0.42*nk)+')');
        b.fillStyle=g; b.fillRect(P.x,P.y,P.w,hz-P.y); } }
    drawFishFalls(P); if(bay) bayBird(P,dt);                 /* (a pelican flying by now and then: 107-bayside.js) */
    b.restore(); }
  else { b.fillStyle='#000'; b.fillRect(FX0(),T0,SCR_W,T1-T0); }                     /* (still loading) */
  const wide=fn=>fishWide()?across(fn):fn();                 /* (what's drawn by DRAW_W, across it all) */
  if(im&&HD()) wide(()=>hdSoften(T0,T1-T0,{top:1,bot:0}));           /* the HD look: the far shore soft, the water's shine glowing */
  /* where the line meets the water: far away at first, closer as it's reeled, and
     wherever the fish has taken it across */
  const W=waterPt(lineNear(),FS.side);
  let fx=W.x, fy=W.y, ws=W.s;
  const LP=FS.leap&&FS.fish?leapPose(fx,fy,ws):null;        /* a fish leaping clear, the line on its mouth */
  /* the rod, from the bottom left; its tip swings up as it is pulled back */
  const wind=FS.phase==='ready'?FS.charge:0;               /* winding up a cast tips the rod back */
  const wd=fishWide(), baseX=wd?-44:26, baseY=T1-(wd?4:36), tipX=(wd?34:74)+FS.lift*8-wind*40, tipY=T1-(wd?330:290)-FS.lift*50+wind*30;   /* (its picture is long and slim) */
  const eye=rodEye(baseX,baseY,tipX,tipY);                 /* where the line leaves the rod */
  /* in the air: the line's end (the lure) arcs from the rod tip out to where it lands */
  let lureA=0;
  if(FS.phase==='ready'){ fx=eye.x+6; fy=eye.y+40; }
  else if(FS.phase==='cast'){ const q=clamp(FS.t/THROW_MS,0,1);
    fx=eye.x+(W.x-eye.x)*q; fy=eye.y+(W.y-eye.y)*q-Math.sin(q*Math.PI)*90; ws=0.9+(W.s-0.9)*q;
    lureA=Math.atan2((W.y-eye.y)-Math.cos(q*Math.PI)*Math.PI*90,W.x-eye.x); }   /* nose along its flight */
  drawBentRod(baseX,baseY,tipX,tipY,rodBend());
  /* the line, half see-through; in the water its end bobs (hard when something bites) */
  const inWater=FS.phase!=='cast'&&FS.phase!=='ready';
  const bob=!inWater?0:(FS.phase==='bite'?Math.sin(G.t/40)*4:Math.sin(G.t/400)*1.5)*ws;
  b.strokeStyle='rgba(255,255,255,.5)'; b.lineWidth=1;
  /* the hooked fish's shadow under the water (not while it's leaping): the line goes to its mouth */
  let SP=null;
  if((FS.phase==='reel'||FS.phase==='caught')&&!FS.leap&&FS.fish){
    const rk=FS.runK||0, dart=Math.sin(FS.dartP||0)*(2+rk);
    SP=shadowPose(FS.fish,fx+dart*ws,fy+7*ws,ws,FS.turn??1); }
  /* where the line ends; from its shadow to it leaping, and back, the end slides over rather than jumping (LINE_EASE ms) */
  let ex=LP?LP.mx:SP?SP.mx:fx, ey=LP?LP.my:SP?SP.my:fy+bob;
  { const at=LP?'leap':SP?'under':inWater?'lure':'air', E=FS.lineAt, now=G.t; if(E&&E.at!==at&&at!=='air'&&E.at!=='air'){ E.dx=E.x-ex; E.dy=E.y-ey; E.t=now; } const S=FS.lineAt=E||{dx:0,dy:0,t:-1e9}; S.at=at;
    const k=clamp(1-(now-S.t)/LINE_EASE,0,1), e=k*k*(3-2*k); ex+=S.dx*e; ey+=S.dy*e; S.x=ex; S.y=ey; }
  b.beginPath(); b.moveTo(eye.x,eye.y); b.quadraticCurveTo((eye.x+ex)/2,(eye.y+ey)/2+(1-FS.tension)*40,ex,ey); b.stroke();
  /* the lure: seen only while it flies out, then it sinks out of sight */
  if(FS.phase==='cast') drawLure(fx,fy,lureA,ws,1,0);
  else if(FS.phase==='wait'&&FS.t<LURE_SINK_MS){ const q=FS.t/LURE_SINK_MS; drawLure(fx,fy+q*5*ws,0.5*q,ws,1-q,q); }
  /* winding up a cast (keys): how far it'll go */
  if(FS.phase==='ready'&&FS.charge>0){ const gy=T1-150; gauge(110,gy,140,8,FS.charge,1,'#f0c84a','#fff0b0');
    /* (a little fish at the near end, a big one at the far) */
    const S=fishSilhouette('bass'); if(S) [[98,13,1-FS.charge],[276,40,FS.charge]].forEach(([x,L,on])=>{ const s=L/S.w; b.save(); b.globalAlpha=0.3+0.6*on; b.imageSmoothingEnabled=true; b.drawImage(S.c,x-L/2,gy+4-S.h*s/2,L,S.h*s); b.restore(); }); }
  if(FS.phase!=='cast'&&FS.phase!=='ready'){
    if(SP) drawFishShadow(SP);                                     /* the fish's shadow under the line */
    FS.rings.forEach(r=>{ const q=clamp((r.t-r.delay)/r.dur,0,1); if(q<=0) return;
      b.globalAlpha=(1-q)*0.8; b.strokeStyle='#ffffff'; b.lineWidth=1.4;
      b.beginPath(); b.ellipse(r.x,r.y+2,r.r*(0.4+q*1.6),r.r*(0.4+q*1.6)*0.32,0,0,7); b.stroke(); });
    b.globalAlpha=1;
    FS.splash.forEach(s=>{ const r=(500-s.t)/500*22*ws; b.globalAlpha=s.t/500; b.strokeStyle='#ffffff'; b.lineWidth=1.5;
      b.beginPath(); b.ellipse(fx,fy+3,r,r*0.35,0,0,7); b.stroke(); b.globalAlpha=1; });
    /* a leap: the fish arcs out of the water and back in */
    if(LP&&LP.J){ const J=LP.J, im=JUMP_IMG[J.file], c=J.cell, sx=(LP.fi%J.cols)*c, sy=Math.floor(LP.fi/J.cols)*c;   /* its animation */
      b.save(); b.translate(LP.x,LP.y); b.scale(LP.dir>0?-1:1,1); b.imageSmoothingEnabled=true;
      b.globalAlpha=clamp(Math.min(LP.q,1-LP.q)*8,0,1);
      b.drawImage(im,sx,sy,c,c,-J.ref[0]*LP.js,-J.ref[1]*LP.js,c*LP.js,c*LP.js); b.restore(); b.globalAlpha=1; }
    else if(LP){ const q=LP.q, g=GOODS[FS.fish];
      b.save(); b.translate(LP.x,LP.y); b.rotate(LP.a);
      /* its own picture (shop items/<name>), nose first */
      const pk=g.name.toLowerCase(), r=typeof SHOP_ART!=='undefined'&&SHOP_ART[pk], img=r&&shopArtImg();
      if(img){ const [sx,sy,w,h]=r, L=hookedPx()*ws*1.15, s=L/Math.max(w,h);      /* (as big as it is, beside the lure: fishPx) */
        b.scale(FS.leap.dir*(FISH_FACES_RIGHT.includes(FS.fish)?1:-1),1); b.imageSmoothingEnabled=true;
        b.globalAlpha=clamp(Math.min(q,1-q)*8,0,1);             /* coming out of and back into the water */
        b.drawImage(img,sx,sy,w,h,-w*s/2,-h*s/2,w*s,h*s); }
      b.restore(); }
    FS.drops.forEach(d=>{ b.globalAlpha=Math.max(0,1-d.t/900); b.fillStyle='#ffffff';
      b.beginPath(); b.arc(d.x,d.y,(1.3*ws+0.4)*(d.r||1),0,7); b.fill(); });
    b.globalAlpha=1;
  }
  wide(()=>{ drawRainGround(b,T0+(T1-T0)*0.3,T1); }); rainOnPond();      /* (rings on the pond: 28-water.js) */
  wide(()=>{ tintBand(b,T0,T1);            /* the hour's light, as in the garden (under the gauges) */
  drawWeather(b,T0,T1);
  if(HD()){ hdLight(dt,1,T0,T1); hdVignette(T0,T1); } });     /* the HD look's light, motes and vignette */
  /* tension (left) and distance (top) gauges */
  if(FS.phase==='reel'){
    drawLineMeter(LINE_METER.x,LINE_METER.y,LINE_METER.h);
    /* the line out: more to the right as the fish takes line; all the way and it's gone */
    const out=FS.dist/LINE_OUT, warn=out>0.78;
    gauge(70,T0+60,220,8,FS.dist,LINE_OUT,warn?'#e8604a':'#6aa8e8',warn?'#ffb09a':'#c8e4ff');
    const mx=70+220*clamp(out,0,1); glowAt(mx,T0+64,6,warn?'#ff8a70':'#a8d0ff',0.9);
    /* how much fight it has left */
    const st=FS.stam??1; gauge(70,T0+78,220,5,st,1,st<FISH_TIRE.at?'#e8a04a':'#5ac87a',st<FISH_TIRE.at?'#ffd08a':'#b8f0c0');
  }
  /* the reel to wind */
  if(IS_TOUCH||FS.phase==='reel'){
    const R=REEL, ry=reelY();
    b.save(); b.shadowColor='rgba(0,0,0,.5)'; b.shadowBlur=8; b.shadowOffsetY=3;
    drawFishingArt('reel',R.x,ry,0,0,R.r*2.1); b.restore();
    /* the crank, sized to the reel, in the art's colours: a silver arm, a black knob */
    const hx=R.x+Math.cos(FS.ang)*R.r*0.66, hy=ry+Math.sin(FS.ang)*R.r*0.66, kr=R.r*0.17;
    b.lineCap='round'; b.beginPath(); b.moveTo(R.x,ry); b.lineTo(hx,hy);
    b.strokeStyle='#1c1e23'; b.lineWidth=R.r*0.14; b.stroke();
    b.strokeStyle='#a4a8b0'; b.lineWidth=R.r*0.08; b.stroke();
    b.strokeStyle='rgba(255,255,255,.45)'; b.lineWidth=R.r*0.025; b.stroke(); b.lineCap='butt';
    b.fillStyle='#1c1e23'; b.beginPath(); b.arc(R.x,ry,R.r*0.14,0,7); b.fill();
    b.fillStyle='#8a8e96'; b.beginPath(); b.arc(R.x,ry,R.r*0.09,0,7); b.fill();
    b.fillStyle='#0c0d10'; b.beginPath(); b.arc(hx,hy,kr,0,7); b.fill();
    const kg=b.createRadialGradient(hx-kr*0.35,hy-kr*0.35,kr*0.1,hx,hy,kr*0.9); kg.addColorStop(0,'#5a5d66'); kg.addColorStop(1,'#141519');
    b.fillStyle=kg; b.beginPath(); b.arc(hx,hy,kr*0.82,0,7); b.fill();
  }
  rpgWin({x:FSTOP.x,y:FSTOP.y+T0,w:FSTOP.w,h:FSTOP.h});
  if(FS.phase==='lost') rpgWin({x:40,y:150,w:280,h:90});
  if(FS.phase==='caught'){ const key=GOODS[FS.fish].name.toLowerCase(), pic=typeof SHOP_ART!=='undefined'&&SHOP_ART[key];
    rpgWin(pic?{x:40,y:112,w:280,h:168}:{x:40,y:150,w:280,h:130});
    if(pic) drawShopPic(key,180,144,60,40); }      /* its picture (shop items/<name>), when there is one */
  /* coming in: a short fade from black */
  if(FS.inT<FISH_FADE){ FS.inT+=dt; b.fillStyle='rgba(0,0,0,'+(1-FS.inT/FISH_FADE)+')'; b.fillRect(FX0(),T0,SCR_W,T1-T0); }
  blit();
  TS("Stop",FSTOP.x+FSTOP.w/2,FSTOP.y+T0+18,18,'#f4f6ff','center',true);
  const say2=(t,y,sz,col)=>TS(t,180,y,sz,col||'#f4f6ff','center',true);
  if(FS.phase==='ready') say2(padOn()?"Hold "+PADCH.l2+", press "+PADCH.r2+" to cast!":HT("Swipe up to cast!","Hold J, let go to cast!"),T0+40,24,'#ffe08a');
  else if(FS.phase==='cast') say2("Casting...",T0+40,24);
  else if(FS.phase==='wait') say2("Waiting for a bite...",T0+40,22);
  else if(FS.phase==='bite'){ TO("!",fx,fy-18,64,'#ffe04a','center',true,2); say2(HT("Swipe up — pull the rod!","W / ↑ — pull the rod!"),T0+40,24,'#ffe08a'); }
  else if(FS.phase==='reel'){
    TS("Line",LINE_METER.x+LINE_METER.w/2,LINE_METER.y-18,15,'#f4f6ff','center',true); const wow=FS.lunker&&FS.t<2600; TS(wow?"Ooh, it's a big one!":padOn()?"Spin "+PADCH.rs+" to reel it in!":"Reel it in!",180,T0+48,wow?23:20,wow?'#ffb04a':'#f4f6ff','center',true);
    TS("in",64,T0+67,13,'#c8d4ff','right'); TS("away",296,T0+67,13,'#c8d4ff'); TS("fight",64,T0+84,12,'#b8f0c0','right');
    if(FS.tired&&!FS.over&&!FS.under&&FS.t-(FS.tiredT||0)<2600) say2("It's tiring — reel it in!",T0+104,20,'#ffd08a');
    if(FS.over) say2(HT("Too tight — lower the rod!","Too tight — ease off! (S / ↓)"),T0+104,20,'#ff8a7a');
    else if(FS.under) say2(HT("Too slack — raise the rod!","Too slack — raise the rod! (W / ↑)"),T0+104,20,'#ffe08a'); }
  else if(FS.phase==='caught'){ const g=GOODS[FS.fish];
    say2("You caught "+aOrAn(g.name)+"!",190,24,'#ffe08a'); say2(g.junk?JUNK_SAYS[FS.fish]:inchText(FS.size,FS.fish)+(typeof derbyOn==='function'&&derbyOn()?" · back he goes!":" · sells for "+goodsPrice(FS.fish)+"c"),222,18,'#c8d4ff');
    if(FS.wallNew) say2("Big enough for Cap'n's wall!",246,20,'#ffb04a'); else if(FS.lunker) say2("That's a \"REEL\" lunker!",246,20,'#ffb04a'); else if(FS.record) say2("Your biggest one yet!",246,18,'#b8f0a0');
    if(FS.t>500) say2(HT("tap to continue",""),268,16,'#8a94c4'); }
  else if(FS.phase==='lost'){ say2(FS.msg,190,20); if(FS.t>500) say2(HT("tap to continue",""),222,16,'#8a94c4'); }
}
