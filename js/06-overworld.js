/* ================================================================
   WORLD SCENE
   ================================================================ */
/* into the garden with whatever game is loaded (see the title's menu in 13-main.js) */
function startGame(){ if(typeof wardrobeSync==='function') wardrobeSync(); G.scene='world';   /* (her clothes in her Wardrobe: 35-boutique.js) */ initMusic(); setMusic(areaMusic());
  if(ALL_TEST) everythingTest();
  say("Plant several beds — songs carry across the garden."); preloadSeasonMaps(); shopArtImg(); partyImg(); prebakeBattle(); if(openingOn()){ G.msgT=0; openingStart(); } else if(END_TEST){ G.msgT=0; endingStart(END_TEST[1]); } }
const SEED_DROP=0.15;    /* chance a harvest also gives back a seed */
/* the plot A would act on now: nothing else nearer in line for it (interact's order: the pool's steps, Ivy, a friend,
   the door, a frog), and none mid-song or in the pool */
function plotTarget(){
  if(G.cast||G.poolSeq||G.suit||G.indoors||G.area!=='garden') return null;
  if(atLadderTop()||nearIvy()||nearFriend()||nearDoor()||nearestFrog()) return null;
  return nearestPlot();
}
/* a bright outline round that plot's plant (or its ruined one, or its soil mound; an empty stone ring's rim), gently
   pulsing, so she knows which one she's at before pressing A: what's drawn there, drawn again into HL_CV as a flat
   silhouette in HL_COL, laid round it HL_PX screen px out in eight directions, under it */
const HL_CV=document.createElement('canvas'), HL_RING=document.createElement('canvas'), HL_COL='#fff6b0', HL_PX=1.1, HL_GLOW=2.5, HL_A=0.36;      /* (subtle: there if looked for, Dec 17) */
/* (since Dec 17, the user: thinner and fainter, and only the ring round it, drawn over everything after the front layer,
   so it shows through the pergola: plotHighlight is called then, not with the plot) */
function plotHighlight(p,x,y){
  const a=(0.7+0.3*Math.sin(G.t/260))*HL_A;
  if(p.tree&&!p.sp&&!p.dead){ b.save(); b.globalAlpha=a; b.strokeStyle=HL_COL; b.lineWidth=1.1;
    b.beginPath(); b.ellipse(x,y-2,24,13,0,0,TAU); b.stroke(); b.restore(); return; }
  const draw=p.dead?c=>drawRuined(c,x,y,p.tree):p.sp?c=>drawPlant(c,x,y,p.sp,p.stage,p.tree):c=>drawSoil(c,x,y);
  const w=p.tree?150:90, h=(p.sp?plantHeight(p):14)+(p.tree?40:24);
  hlAround(draw,x-w/2,y-h,x+w/2,y+12,a);
}
/* a thin ring (a: how strong) round what draw(c) draws within x0, y0 to x1, y1 (b's px): it alone, over everything */
function hlAround(draw,x0,y0,x1,y1,a){
  const T=b.getTransform(), q0=T.transformPoint({x:x0,y:y0}), q1=T.transformPoint({x:x1,y:y1}), pad=8;
  const X0=Math.floor(Math.min(q0.x,q1.x))-pad, Y0=Math.floor(Math.min(q0.y,q1.y))-pad, W=Math.ceil(Math.abs(q1.x-q0.x))+2*pad, H=Math.ceil(Math.abs(q1.y-q0.y))+2*pad;
  if(W<=0||H<=0) return;
  if(HL_CV.width<W||HL_CV.height<H){ HL_CV.width=Math.max(HL_CV.width,W); HL_CV.height=Math.max(HL_CV.height,H); }
  const c=HL_CV.getContext('2d'); c.setTransform(1,0,0,1,0,0); c.globalCompositeOperation='source-over'; c.clearRect(0,0,HL_CV.width,HL_CV.height);
  c.setTransform(T.a,T.b,T.c,T.d,T.e-X0,T.f-Y0); c.imageSmoothingEnabled=true; draw(c);
  c.setTransform(1,0,0,1,0,0); c.globalCompositeOperation='source-in'; c.fillStyle=HL_COL; c.fillRect(0,0,W,H); c.globalCompositeOperation='source-over';
  const r=Math.max(1,HL_PX*SC*Math.min(1.4,Math.hypot(T.a,T.b)/SC/WORLD_ZOOM));      /* (a little wider zoomed in) */
  /* the ring alone: it laid round in eight directions, less it itself (so drawn over everything it doesn't cover the plant) */
  if(HL_RING.width<W||HL_RING.height<H){ HL_RING.width=Math.max(HL_RING.width,W); HL_RING.height=Math.max(HL_RING.height,H); }
  const R=HL_RING.getContext('2d'); R.setTransform(1,0,0,1,0,0); R.globalCompositeOperation='source-over'; R.clearRect(0,0,HL_RING.width,HL_RING.height);
  for(let i=0;i<8;i++){ const an=i*Math.PI/4; R.drawImage(HL_CV,0,0,W,H,Math.cos(an)*r,Math.sin(an)*r,W,H); }
  R.globalCompositeOperation='destination-out'; R.drawImage(HL_CV,0,0,W,H,0,0,W,H); R.globalCompositeOperation='source-over';
  b.save(); b.setTransform(1,0,0,1,0,0);
  b.globalAlpha=a*0.2; b.globalCompositeOperation='lighter';                  /* (a soft glow round it, HL_GLOW px out) */
  for(let i=0;i<8;i++){ const an=i*Math.PI/4, g=HL_GLOW*SC*0.5; b.drawImage(HL_RING,0,0,W,H,X0+Math.cos(an)*g,Y0+Math.sin(an)*g,W,H); }
  b.globalAlpha=a; b.globalCompositeOperation='source-over'; b.drawImage(HL_RING,0,0,W,H,X0,Y0,W,H);
  b.restore();
}
/* the plot she's at: the nearest in reach (PLOT_REACH; the U-shaped bed's farther, so both its arms are in reach from
   the channel between them), the way she faces counting for PLOT_FACING px; in the raised bed mostly the way she faces */
const PLOT_REACH={ground:40,raised:78,tree:40}, PLOT_FACING=18;
function nearestPlot(f=1){
  const P=G.player, ax=P.aimX||0, ay=P.aimY||0;
  let best=null,bd=1e9;
  for(const p of plots){ if(!active(p))continue;
    const dx=p.x-P.x, dy=p.y-P.y, d=Math.hypot(dx,dy);
    if(d>=(p.raised?PLOT_REACH.raised:PLOT_REACH[p.tree?'tree':'ground']*f)) continue;    /* (the raised beds' prompt shows as far off as she can tend them: she can't get closer) */
    const dot=d?(dx*ax+dy*ay)/d:0;
    const s=p.raised?(1-dot)*90+d*0.3:d-dot*PLOT_FACING;      /* (in the U bed's channel, the one she faces: its corners from its top) */
    if(s<bd){ bd=s; best=p; } }
  return best;
}
let nearestFrog=(f=1)=>FROGS.find(fr=>(!fr.st||fr.st==='home')&&Math.hypot(fr.x-G.player.x,fr.y-G.player.y)<32*f);
const nearestPest=()=>G.pests.find(p=>Math.hypot(p.x-G.player.x,p.y-G.player.y)<26);
/* by the house's door, on its porch: the garden's ways in and out (AREA_ZONE.garden, 17-places.js) */
let nearDoor=(f=1)=>AREA_ZONE.garden?areaZoneAt('garden',G.player.x,G.player.y+9,Math.round(8*f))==='house'
                          :Math.hypot(HOUSE_DOOR.x-G.player.x,HOUSE_DOOR.y-G.player.y)<46*f;
function interact(){
  if(G.cast) return;                       /* mid-song */
  if(openingOn()){ opInteract(); return; }   /* (48-opening.js) */
  if(G.area!=='garden'){ placeInteract(); return; }
  if(G.indoors){ houseInteract(); return; }
  if(G.poolSeq) return;                    /* getting in or out of the pool */
  if(atLadderTop()){ goSwimming(); return; }
  if(atLadderWater()){ finishSwimming(); return; }
  if(G.suit) return;                       /* (swimming: nothing else to do from the water) */
  if(nearIvy()){ talkIvy(); return; }
  const fr=nearFriend(); if(fr){ talkFriend(fr); return; }       /* Tex, stuck on the ice */
  if(nearDizzy()){ patDizzy(); return; }                  /* (50-dizzy.js) */
  if(hoaInteract()||chestInteract()||gateInteract()) return;                             /* (53-chests.js, 62-gates.js) */
  if(nearDoor()){ travel(enterHouse,true); return; }
  const frog=nearestFrog();
  if(frog){
    if(G.frogT<=0){ everyoneUp().concat('kaitlyn').forEach(id=>member(id).hp=member(id).maxhp); G.frogT=gearOn('charm')?12000:25000;
      say(G.party.length>1?"A frog croaks a healing chord. Everyone's HP is full!":"A frog croaks a healing chord. HP full!");
      G.croak={t:0,x:frog.x,y:frog.y}; frogsGlad(frog);
      if(!(sfxAt('frog_heal')>0)&&AC){flute(2,AC.currentTime,.7,.6);flute(9,AC.currentTime+.05,.8,.5);} }   /* (sfx/frog croak.wav) */
    else { say("The frog blinks sleepily."); sfxAt('frog_sleepy'); frogLooks(frog); frog.sleepyT=G.t; }
    return;
  }
  if(nearRing()){ plantSeed(); return; }                   /* (the Heartwood Seed, in the clearing's ring: 44-trees.js) */
  const plot=nearestPlot();
  if(!plot){ say("Nothing here. Find a garden bed."); return; }
  if(plot.dead&&wormIn(plot)){ pickWorm(plot); return; }          /* for Tiny One */
  if(plot.dead){ plot.dead=false; plot.deadSp=null; say("Cleared away the ruined plant."); if(!(sfxAt('clear_dead')>0)) blip(260,0.08,0.12,'triangle'); return; }
  if(!plot.sp){ openSeedMenu(plot); return; }
  if(plot.stage>=3){ harvest(plot); return; }
  if(plot.growth>=plantNeed(plot)){ say("Fully grown! It will be ripe for harvest tomorrow."); return; }
  /* one song per plant per day keeps the days moving */
  if(plot.sungDay===G.day){ say("This plant already had its song today. Come back tomorrow!"); return; }
  startRhythm(plot);
}
/* Harvest goes into the basket (G.crops) for selling at the stall or eating;
   it earns XP, not coins. Returns the XP gained. */
/* a crop's EXP, at the party's level: its xp in twenty-fifths of what a pest there is worth (a Radish a quarter of a pest, an Avocado nearly one),
   so gardening stays a little extra all the way (Dec 20; it was the crop's xp itself, nothing by Lv.10) */
const cropXp=sp=>Math.max(1,Math.round(SPECIES[sp].xp/25*pestWorth(Math.round(partyLevel()))));
function harvestOne(plot){
  const S=SPECIES[plot.sp], xp=cropXp(plot.sp);
  cropGain(plot.sp,plot.star||1);          /* (as many stars as its best song: 151-crop-stars.js) */
  addXp(xp); addGardenXp(Math.round(S.xp*1.2)); G.harvests++; hwAdd('crop_'+plot.sp);   /* (the Heartwood's garden goals) */
  if(Math.random()<SEED_DROP) G.seeds[plot.sp]=(G.seeds[plot.sp]||0)+1;   /* seeds are mostly bought */
  Object.assign(plot,{sp:null,stage:0,growth:0,health:100,sungDay:0,fullDay:0,star:0});
  return xp;
}
function harvest(plot){
  let xp=0,n=0; const st=[0,0,0,0],  name=SPECIES[plot.sp].name;
  if(gearOn('basket')){
    plots.forEach(p=>{ if(active(p)&&p.sp&&p.stage>=3&&plotArea(p)===plotArea(plot)){ st[p.star||1]++; xp+=harvestOne(p); n++; } });
  } else { st[plot.star||1]++; xp=harvestOne(plot); n=1; }
  G.player.mp=Math.min(maxMp(),G.player.mp+2*n);
  say((n>1?"Harvested "+n+" crops!":"Harvested "+aOrAn(name)+"!")+(n>1?st[3]?"  "+(st[3]===n?"All":st[3])+" with ★★★":st[2]?"  "+(st[2]===n?"All":st[2])+" with ★★":"":"  "+starText(st[3]?3:st[2]?2:1))+"  "+xpEach(xp));
  sfxAt('harvest');
  autoSave();      /* (just the sound picked for it, the moment 'harvest': its three made-up notes are gone. The user, Dec 28) */
}
/* the pests that can turn up now (ghosts only come out after dark) */
const pestPool=()=>G.area==='mountain'?mtnPool():G.area==='forest'?Object.keys(PESTS).filter(k=>PESTS[k].where==='forest'&&!PESTS[k].boss):ROAM_KEY[G.area]?areaPool():
  Object.keys(PESTS).filter(k=>!PESTS[k].boss&&!PESTS[k].where&&PESTS[k].min<=G.gardenLv&&(!PESTS[k].night||isNight()));
const HOA_READY=14;           /* (the party's level before the HOA President, Lv.18, comes round: you can't run from him) */
function spawnPest(){
  if(G.pests.length>=(G.lureT>0?5:3)) return;
  /* with nothing growing, pests still turn up now and then and just wander, so
     there is always a way to earn a few coins */
  const planted=plots.filter(p=>active(p)&&p.sp);
  if(!planted.length&&Math.random()>WANDER_SPAWN) return;
  const pool=pestPool();
  let sp=pool[ri(0,pool.length-1)];
  if(G.gardenLv>=5&&hoaByLuck()&&partyLevel()>=HOA_READY&&Math.random()<0.07) sp='hoa';

  let x,y,guard=0;
  do{ const e=ri(0,3);
      const S=GARDEN.spawn; x=e===0?S.x0:e===1?S.x1:ri(S.x0,S.x1);
      y=e===2?S.y0:e===3?S.y1:ri(S.y0,S.y1);
  } while(!pestOpen(x,y)&&guard++<200);          /* (only where she can walk: 76-pest-paths.js) */
  if(!pestOpen(x,y)) return;
  const lv=pestLevel(sp);
  G.pests.push({species:sp,lv,x,y,target:planted.length?planted[ri(0,planted.length-1)]:null,hp:pestStats(sp,lv).hp,chew:0,champ:rollChamp(sp),born:G.t});
  if(sp==='hoa') say("The HOA President is inspecting your yard!");
}
/* In ?partytest or ?alltest, &pest=<species> (e.g. &pest=raccoon) keeps one of that pest in
   the garden, a little way from Kaitlyn, at the party's level so it doesn't run off: a new
   one comes a few seconds after each fight, to test it again and again. */
const TEST_PEST=NO_SAVE&&(location.search.match(/[?&]pest=(\w+)/)||[])[1]||null;
let testPestT=1500;
function keepTestPest(dt){
  if(!TEST_PEST||!PESTS[TEST_PEST]||G.pests.some(p=>p.species===TEST_PEST)) return;
  testPestT-=dt; if(testPestT>0) return; testPestT=3000;
  const P=G.player, lv=Math.round(G.party.reduce((a,id)=>a+member(id).lv,0)/G.party.length);
  let x=P.x+90, y=P.y; if(!pestOpen(x,y)) x=P.x-90; if(!pestOpen(x,y)){ x=P.x; y=P.y+60; }
  G.pests.push({species:TEST_PEST,lv,x,y,target:null,hp:pestStats(TEST_PEST,lv).hp,chew:0,born:G.t});
}
const WANDER_SPAWN=0.35;
const TIMID_GAP=3, TIMID_NEAR=90;   /* see updateWorld */   /* chance a pest still comes when nothing is planted */
function wanderSpot(){
  let x,y,guard=0;
  const S=GARDEN.wander; do{ x=ri(S.x0,S.x1); y=ri(S.y0,S.y1); } while(!pestOpen(x,y)&&guard++<60);
  return {x,y};
}
/* WASD / arrows / the pad move her at speed (px per ms) unless blocked(x,y) says no;
   used in the garden and in the house */
/* footsteps: one as each foot lands (two a walk cycle, a run row's four), in the sound of the ground where she is (STEP_SOUND; in winter, snow where it's painted: snowAt), and in the pool a churn of water every other step */
const STEP_MS=WALK_CYCLE/2;
const STEP_SOUND={garden:'grass_step',town:'gravel_step',mountain:'gravel_step',forest:'grass_step',
  house:'hardwood_step',cafe:'hardwood_step',music:'carpet_step',fishshop:'wood_step',bar:'wood_step',
  church:'tile_step',clinic:'hardwood_step',cabin:'hardwood_step',square:'gravel_step',beach:'sand_step',cove:'sand_step'};
/* (STEP_VOL: her footsteps are quieter than the step sounds' own level, which a move may use too;
   Settings > Sound > Footsteps turns them up or down from there) */
const STEP_VOL=0.45;
/* in the garden pool: a quiet churn of water every other step (its takes are long, so not
   every one), SWIM_STEP_VOL of the step sounds' level */
const SWIM_STEP_VOL=0.35; let swimStepN=0;
/* swimming: a louder churn with every stroke (SWIM_STROKE_VOL), and a splash at her hands */
const SWIM_STROKE_VOL=0.6;
function footstep(vol=1){
  if(G.swim&&G.player.running){ sfxAt('swim_stroke',vol*SWIM_STROKE_VOL,'steps'); swimSplash(); return; }
  if(G.swim){ if(swimStepN++%2===0) sfxAt('swim_step',vol*SWIM_STEP_VOL,'steps'); return; }
  const g=G.area==='garden'&&G.indoors?'house':G.area, room=g==='house'||!!(PLACES[g]&&PLACES[g].room);
  const bare=!room&&typeof SNOW!=='undefined'&&SNOW[g]&&season()==='winter';      /* (its winter painting: snow, or the paths and bricks it's been cleared from) */
  const sk=bare?snowAt(G.player.x,G.player.y+10)?'light_snow_step':'gravel_step':g==='bayside'?onPlanks(G.player.x,G.player.y+9)?'wood_step':onBaySand(G.player.x,G.player.y+9)?'sand_step':'grass_step':STEP_SOUND[g]||'grass_step';
  if(STEP_MOMENT[sk]) sfxAt(STEP_MOMENT[sk],vol*STEP_VOL,'steps'); else sfx(sk,vol*STEP_VOL,'steps');      /* (its moment: 57-sfx-moments.js) */
  footPrint();                                         /* (in snow or sand: 31-world.js) */
}
/* following a wall (the user, Dec 15): stopped dead, she turns up to SLIDE_DEG (7.5 at a time) either way (the nearest first) and
   goes on where the way's open a little ahead (SLIDE_LOOK), at her own pace; where the walls' grid steps, a
   sidestep up the stair. A wall further off her way than that stops her, so any slope can be followed
   with one of the eight directions. */
const SLIDE_DEG=+(new URLSearchParams(location.search).get('slide'))||45,    /* (45 to try, the user Dec 15; ?slide=22.5 in the address for another) */
  SLIDE_LOOK=[6,9,12,16,20];                                    /* (how far ahead the way's looked for: any of these open, as the walls' grid has stairs) */
const SLIDE_STEPS=[]; for(let d=7.5;d<SLIDE_DEG+1e-6;d+=7.5) SLIDE_STEPS.push(d); if(SLIDE_STEPS[SLIDE_STEPS.length-1]!==SLIDE_DEG) SLIDE_STEPS.push(SLIDE_DEG);
/* (pushing on into a nook, she'd go one way along it one frame and back the next, shaking: the user, Dec 20, by the Bistro's
   tables and a tree in town. So the side she went last is tried first while she's pushing the same way, and a slide straight
   back against the last one is no slide: she stops) */
function wallSlide(P,dx,dy,sp,blocked){
  const S=P.slide&&P.slide.dx*dx+P.slide.dy*dy>0.97?P.slide:null, sides=S&&S.s===-1?[-1,1]:[1,-1];
  const go=(mx,my,s)=>{ if(S&&S.mx*mx+S.my*my<-0.2*sp*sp) return false; P.x+=mx; P.y+=my; P.slide={dx,dy,s,mx,my}; return true; };
  for(const deg of SLIDE_STEPS) for(const s of sides){
    const a=deg*Math.PI/180, c=Math.cos(a), sn=Math.sin(a)*s, rx=dx*c-dy*sn, ry=dx*sn+dy*c;
    if(SLIDE_LOOK.every(L=>blocked(P.x+rx*L,P.y+ry*L))) continue;
    if(!blocked(P.x+rx*sp,P.y+ry*sp)){ if(go(rx*sp,ry*sp,s)) return true; continue; }
    const px=-dy*s, py=dx*s;                                    /* (a stair of the walls' grid: straight off the wall, toward the open side) */
    if(!blocked(P.x+px*sp,P.y+py*sp)){ if(go(px*sp,py*sp,s)) return true; }
  }
  return false;
}
/* Someone in her way (the user, Dec 16: a villager walked onto her and she couldn't move): running into them stops her at
   first (or she goes round); after THRU_WAIT ms of pushing on she squeezes past at THRU_SLOW of her pace, until she's clear of
   them. Stepping away from someone is always free. people(): who's about; folkInWay is asked with the walls (updatePlace). */
const FOLK_R=10, THRU_WAIT=450, THRU_SLOW=0.4;
const thru={t:0,on:false,hit:false};
function folkInWay(L,x,y){ if(thru.on) return false; const P=G.player;
  const hit=L.some(p=>{ const d=Math.hypot(x-p.x,y-p.y); return d<FOLK_R&&d<Math.hypot(P.x-p.x,P.y+9-p.y); });
  if(hit) thru.hit=true; return hit; }
function walkAmong(dt,speed,L,walls){
  const P=G.player, x0=P.x, y0=P.y;
  if(thru.on&&!L.some(p=>Math.hypot(P.x-p.x,P.y+9-p.y)<FOLK_R+3)){ thru.on=false; thru.t=0; }
  thru.hit=false;
  walk(dt,speed*(thru.on?THRU_SLOW:1),(x,y)=>walls(x,y)||folkInWay(L,x,y+9));
  const held=thru.hit&&P.moving&&Math.hypot(P.x-x0,P.y-y0)<speed*dt*0.3;
  if(!thru.on){ thru.t=held?thru.t+dt:Math.max(0,thru.t-dt*2); if(thru.t>=THRU_WAIT) thru.on=true; }
}
/* Left standing inside a wall (a scene set her down on one: the user, Dec 24, Dizzy on the bed's rail after the artichokes): pushing any way
   for STUCK_MS without moving, she steps out to the nearest open ground that leads somewhere (STUCK_ROOM cells of STUCK_GRID px), and
   it's hers to walk from there. Not in the pool or the sea, and never when a wall merely stops her: only if she's in it. */
const STUCK_MS=200, STUCK_GRID=5, STUCK_ROOM=90, STUCK_FAR=16;
const stuck={t:0,to:null};
function wayOut(P,blocked){
  const g=STUCK_GRID, N=STUCK_FAR, open=(i,j)=>!blocked(P.x+i*g,P.y+j*g), L=[];
  for(let i=-N;i<=N;i++) for(let j=-N;j<=N;j++) if(i||j) L.push([i,j,Math.hypot(i,j)]);
  L.sort((a,b)=>a[2]-b[2]); const nook=new Set();
  for(const [i,j] of L){ if(nook.has(i+','+j)||!open(i,j)) continue;
    const seen=new Set([i+','+j]), Q=[[i,j]];
    while(Q.length&&seen.size<STUCK_ROOM){ const [a,c]=Q.pop(); for(const [p,q] of [[1,0],[-1,0],[0,1],[0,-1]]){ const k=(a+p)+','+(c+q); if(!seen.has(k)&&open(a+p,c+q)){ seen.add(k); Q.push([a+p,c+q]); } } }
    if(seen.size>=STUCK_ROOM) return {x:P.x+i*g,y:P.y+j*g}; seen.forEach(k=>nook.add(k)); }
  return null; }
function stepOut(P,sp,dt,blocked,moved){
  if(stuck.to){ const T=stuck.to, d=Math.hypot(T.x-P.x,T.y-P.y); if(d>STUCK_GRID*STUCK_FAR*1.5||(stuck.on+=dt)>1500){ stuck.to=null; return; }      /* (she's been put somewhere else meanwhile) */
    if(d<=sp){ P.x=T.x; P.y=T.y; stuck.to=null; } else { P.x+=(T.x-P.x)/d*sp; P.y+=(T.y-P.y)/d*sp; } return; }
  if(moved||G.swim||G.suit||!blocked(P.x,P.y)){ stuck.t=0; return; }
  stuck.t+=dt; if(stuck.t<STUCK_MS) return; stuck.t=0; stuck.on=0; stuck.to=wayOut(P,blocked); }
function walk(dt,speed,blocked){
  const P=G.player;
  let dx=0,dy=0;
  if(keys['arrowleft']||keys['a']) dx-=1;
  if(keys['arrowright']||keys['d']) dx+=1;
  if(keys['arrowup']||keys['w']) dy-=1;
  if(keys['arrowdown']||keys['s']) dy+=1;
  dx+=padVec.x; dy+=padVec.y;
  const mm=Math.hypot(dx,dy);
  if(mm>0.15){
    dx/=mm; dy/=mm; P.aimX=dx; P.aimY=dy;
    /* boosts (running in the boots: twice as fast; coffee, a snack); on the touch pad they
       grow with how far it's pushed */
    P.running=running()&&!duffelOn();          /* (no running with her duffel bag) */
    const boost=(P.running?2:1)*(G.coffeeT>0?1.5:1)*(G.snackT>0?1.25:1);
    const onPad=padId!==null&&!(keys['w']||keys['a']||keys['s']||keys['d']||keys['arrowup']||keys['arrowdown']||keys['arrowleft']||keys['arrowright']);
    const mul=(onPad?1+(boost-1)*padAmp:boost)*(G.swim?0.62:1);
    const sp=speed*mul*dt;
    const nx=P.x+dx*sp, ny=P.y+dy*sp, ox=P.x, oy=P.y;
    if(!stuck.to){
    if(!blocked(nx,P.y)) P.x=nx;
    if(!blocked(P.x,ny)) P.y=ny;
    if(Math.hypot(P.x-ox,P.y-oy)<sp*0.5){ const mx=P.x, my=P.y; P.x=ox; P.y=oy;     /* (stopped by a wall, or nearly: along it, if it's not far off her way) */
      if(!wallSlide(P,dx,dy,sp,blocked)){ P.x=mx; P.y=my; } }
    else P.slide=null; }
    stepOut(P,sp,dt,blocked,P.x!==ox||P.y!==oy);
    P.dir=dirFromVec(dx,dy);
    // steps quicken with boots/coffee (and slow in water) so her feet don't slide
    const was=P.walkT; P.walkT+=dt*mul; P.moving=true; P.animT=P.walkT;
    const step=G.swim&&P.running?SWIM_CYCLE/2:P.running&&runReady?RUN_CYCLE/4:STEP_MS;   /* (a run row is two strides: four footfalls; a swim row two strokes) */
    if(Math.floor(P.walkT/step)>Math.floor(was/step)) footstep();
  } else {
    P.moving=false; P.running=false; P.walkT=0;
    P.idleT=(P.idleT||0)+dt; P.animT=P.idleT;
  }
  /* (no breathing loop while she stands: the map has enough sounds now) */
}
function updateWorld(dt){
  tickClock(dt);
  if(G.scene!=='world') return;          /* 2 AM sent her to bed */
  if(G.area!=='garden'||G.indoors){ if(!SUIT_PLACES.includes(G.area)||G.indoors){ G.poolSeq=null; G.suit=G.wet=false; } frogsHome(); }   /* (gone from the pool; at the beach she keeps her bikini: 37-beach.js) */
  if(G.area!=='garden'){ updatePlace(dt); return; }
  if(G.indoors){ updateHouse(dt); return; }
  hoaTick(dt); if(G.scene!=='world') return;
  if(updateCast(dt)) return;               /* she stands and plays a field song */
  const P=G.player;
  if(G.poolSeq) updatePoolSeq(dt);
  else walk(dt,WALK_SPEED*placePace(),inEdge((x,y)=>solidAt(x,y)||poolWall(x,y)));     /* (her pace with her size where she is: PLACE_DEPTH) */
  if(G.suit) poolRoom(dt);
  P.x=clamp(P.x,21,GARDEN.w-21); P.y=clamp(P.y,24,GARDEN.h-30);
  /* walking onto the path to town, the mountain or the dune trail takes her there (nearPlaceExit, as everywhere) */
  const ex=nearPlaceExit();
  if(ex&&exitArmed){ goTo(ex.to); return; }
  if(!ex) exitArmed=true;
  const wasSwim=G.swim;
  G.swim=season()!=='winter'&&inPool(P.x,P.y+9);   /* frozen in winter: she walks on the ice */
  if(G.swim&&!wasSwim){ say("Ahh. HP and MP restoring..."); poolSplash(P.x,P.y+POOL_LINE,1); }
  else if(!G.swim&&wasSwim) poolSplash(P.x,P.y+POOL_LINE,0.55);
  /* (in the water she's in her bikini, out of it not, but while she changes: a save made in
     the pool, or a trip elsewhere, sorts itself out) */
  if(!G.poolSeq){ if(G.swim&&!G.suit) G.suit=true; else if(G.suit&&!G.swim) G.suit=false; }
  if(G.swim) G.wet=true; else if(!G.suit&&!G.poolSeq) G.wet=false;
  if(G.wet&&!G.swim) drip(dt);
  if(G.swim){ G.swimFx=(G.swimFx||0)-dt;                  /* a ring now and then, a wake while she swims */
    if(G.swimFx<=0){ const sw=swimStroke(); G.swimFx=sw?100:P.moving?190:1100;
      if(sw) swimWake(); else poolRipple(P.x,P.y+POOL_LINE,P.moving); } }
  /* her HP and MP pills fade away once both are full (METER_FADE_AFTER, over METER_FADE_MS) */
  G.meterFull=G.swim&&P.hp>=P.maxhp&&P.mp>=maxMp()?(G.meterFull||0)+dt:0;
  /* the water restores everyone's HP and MP by a share of their most each tick (POOL_HP_TICK, POOL_MP_TICK; MP went a point at a time,
     slow at a high level: the user, Dec 21) */
  if(G.swim){ G.mpTick+=dt; if(G.mpTick>380){ G.mpTick=0;
    everyoneUp().forEach(id=>{ const M=member(id), mm=memberMaxMp(id); if(M.mp<mm) M.mp=Math.min(mm,M.mp+Math.max(1,Math.round(mm*POOL_MP_TICK)));
      if(M.hp<M.maxhp) M.hp=Math.min(M.maxhp,M.hp+Math.max(1,Math.round(M.maxhp*POOL_HP_TICK))); });
    if(!everyoneUp().some(id=>{ const M=member(id); return M.mp<memberMaxMp(id)||M.hp<M.maxhp; })) { if(!G.mpFullSaid) say("HP and MP full!"); G.mpFullSaid=true; } else G.mpFullSaid=false; } }
  if(!opWithered()) updateFrogs(dt); heartwoodTick(dt);
  for(const k of ['coffeeT','snackT','calmT','lureT']) if(G[k]>0) G[k]=Math.max(0,G[k]-dt);
  /* lantern and lemongrass keep pests away, muscadine draws them in */
  const pestMul=(yardOn('lantern')?1.4:1)*(G.calmT>0?2:1)*(G.lureT>0?0.5:1);
  const shy=!!(G.suit||G.poolSeq||openingOn());          /* in her bikini: pests keep away, and no fights */
  if(!shy){ keepTestPest(dt);
    G.pestTimer-=dt;
    if(G.pestTimer<=0){ G.pestTimer=rnd(10000,17000)*pestMul/(diff().spawn*wxSpawn()); spawnPest(); } }
  else pestsLeave(dt);
  const meanLv=G.party.reduce((a,id)=>a+member(id).lv,0)/G.party.length;
  for(const p of (shy?[]:G.pests)){
    if(Math.hypot(p.x-P.x,p.y-(P.y+6))<20&&!pestCalm(p)){ enterBattle(p); return; }     /* (not one she just ran from: pestCalm) */
    /* a pest well below the party (more than TIMID_GAP levels) turns tail when she comes near */
    const near=Math.hypot(p.x-P.x,p.y-P.y);
    p.flee=!PESTS[p.species].boss&&(p.lv||PESTS[p.species].lv)<meanLv-TIMID_GAP&&near<TIMID_NEAR+(p.flee?45:0);          /* (well clear of her before it stops: at one same distance it turned back and ran by turns, shaking) */
    if(p.flee){ const fx=(p.x-P.x)/(near||1), fy=(p.y-P.y)/(near||1), sp=0.05*dt;
      const R=GARDEN.roam, nx=clamp(p.x+fx*sp,R.x0,R.x1), ny=clamp(p.y+fy*sp,R.y0,R.y1);
      if(pestOpen(nx,p.y)) p.x=nx; if(pestOpen(p.x,ny)) p.y=ny; p.way=null;
      if(Math.abs(fx)>0.2) p.face=fx>0; p.roam=null; p.moving=true; continue; }
    if(!p.target||!p.target.sp||!active(p.target)){
      const growing=plots.filter(q=>active(q)&&q.sp);
      p.target=growing.length?growing[ri(0,growing.length-1)]:null;
    }
    /* no crop to chew: amble between random open spots on the lawn */
    if(!p.target&&(!p.roam||p.roamed)){ p.roam=wanderSpot(); p.roamed=false; p.roamF=null; }
    const spd=(p.species==='hoa'?0.017:0.024)*(p.slow||1)*(p.target?1:0.6);
    /* (round the walls, never over them: 76-pest-paths.js. It faces the way it's heading: only a clear sideways step turns it) */
    p.moving=false; const F=p.target?plotField(p.target):p.roamF&&p.roamK===PG.key?p.roamF:(p.roamF=roamField(p)); p.roamK=PG.key; if(!F) continue;
    const there=pestStep(p,F,spd*dt);
    if(!p.target) p.roamed=there;
    else if(there&&p.target.sp){ p.face=p.target.x>p.x;
      p.chew+=dt;
      if(p.chew>1600){ p.chew=0;
        const bite=p.species==='hoa'?12:6;
        p.target.health=Math.max(0,p.target.health-bite);
        setGrowth(p.target,p.target.growth-bite*1.5);
        if(p.target.health<=0){ say("A plant was ruined! Clear it away to replant.");
          Object.assign(p.target,{deadSp:p.target.sp,sp:null,stage:0,growth:0,health:100,dead:true,deadDay:G.day,sungDay:0,fullDay:0}); } } }
  }
  if(G.frogT>0) G.frogT-=dt;
  if(G.croak){ G.croak.t+=dt; if(G.croak.t>CROAK_MS) G.croak=null; }
  if(G.msgT>0) G.msgT-=dt;
  if(opWithered()){ WILD.length=0; return; }
  G.wildT-=dt;
  if(G.wildT<=0){ G.wildT=rnd(5000,12000); if(WILD.length<4) spawnWild(); }
  for(let i=WILD.length-1;i>=0;i--){
    const w=WILD[i]; w.t+=dt; w.x+=w.vx*dt; w.y+=w.vy*dt;
    if(w.x<-40||w.x>GARDEN.w+40) WILD.splice(i,1);
  }
}
/* The camera works in world px; the view shows SCR_W/ZV by VIEW_H/ZV of
   them (VIEW_H grows on tall screens). */
const viewWW=()=>SCR_W/ZV;
function camera(){ viewZ=zoomView(zoomCur*OP.z);        /* (OP.z: a scene coming closer: 48-opening.js) */ ZV=WORLD_ZOOM*viewZ;
  const vw=viewWW(), vh=VIEW_H/ZV, [W,H]=areaSize(), n=viewZ>1.2?SC:1, at=v=>Math.round(v*n)/n;      /* (zoomed in, in finer steps, so it scrolls smoothly) */
  const F=opCam()||G.player;                   /* (the opening looks about: 48-opening.js) */
  const x0=camAlong(at(F.x-vw/2),W,vw), y0=camAlong(at(F.y-vh/2+15),H,vh); lookHer((F.x-x0)*ZV,(F.y+12-y0)*ZV,76*placeKait(F.y)*ZV);
  return {x:lookAlong('x',x0,W-vw,ZV,at), y:lookAlong('y',y0,H-vh,ZV,at)}; }
/* LOOKING ABOUT (the user, Dec 27): on the map the right stick, or a finger dragged across it, moves the view some way off her, as far as the map's
   edge allows, and let go it comes back to her. LOOK.x, y: how far it's moved now, in view px (so it's the same at any zoom); s: where the stick's
   pushed this frame (gpPoll); lim: how far it can go before the map's edge, set as the view's worked out. The stick with L1 held zooms.
   None of it in a scene (mapFree). */
const LOOK={x:0,y:0,s:null,t:0,at:null,lim:{x:[0,0],y:[0,0]},her:{x:[0,0],y:[0,0]}}, LOOK_FAR={x:0.36,y:0.32};      /* (the most, as a share of the view: she's never off it) */
const mapFree=()=>G.scene==='world'&&!story&&!FT&&!G.poolSeq&&!G.changing;
/* the view's start along one side with the look added; max: the furthest it can start; z: view px for each of its own */
function lookAlong(k,v,max,z,at=q=>q){ if(max<=0){ LOOK.lim[k]=[0,0]; return v; } LOOK.lim[k]=[-v*z,(max-v)*z]; return LOOK[k]?clamp(v+at(LOOK[k]/z),0,max):v; }
/* how far each way it can go with her still whole in the view; x, y: her feet, tall: her height, all in view px */
function lookHer(x,y,tall){ const w=Math.max(24,tall*0.35), S=(lo,hi)=>[Math.min(0,lo),Math.max(0,hi)]; LOOK.her.x=S(x+w-SCR_W,x-w); LOOK.her.y=S(y+8-VIEW_H,y-tall); }
/* a finger on the map (one: two are a pinch), dragging it along: null until it's moved a little, so a tap doesn't nudge the view */
function lookFinger(){ const L=Object.values(touches).filter(t=>t.map); if(L.length!==1){ for(const t of L) t.a=null; return null; }
  const t=L[0]; if(!t.a){ t.a=[t.x,t.y]; t.go=false; } if(!t.go){ if(Math.hypot(t.x-t.a[0],t.y-t.a[1])<9) return null; t.go=true; t.a=[t.x+LOOK.x,t.y+LOOK.y]; }
  const q=lookTo(t.a[0]-t.x,t.a[1]-t.y); t.a=[q.x+t.x,q.y+t.y]; return q; }        /* (dragged past the most, it turns back at once when the finger does) */
const lookOne=(k,v,far)=>clamp(clamp(clamp(v,-far,far),...LOOK.her[k]),...LOOK.lim[k]), lookTo=(x,y)=>({x:lookOne('x',x,LOOK_FAR.x*SCR_W),y:lookOne('y',y,LOOK_FAR.y*VIEW_H)});
function lookTick(now){ const dt=clamp(now-(LOOK.t||now),0,60), at=G.area+(G.indoors?'*':''), s=LOOK.s; LOOK.t=now; LOOK.s=null;
  if(LOOK.at!==at){ LOOK.at=at; LOOK.x=LOOK.y=0; }
  if(!mapFree()) for(const i in touches) touches[i].map=false;          /* (a finger still down from before a scene or menu has to be put down again) */
  const f=mapFree()?lookFinger():null, q=f||(s&&mapFree()?lookTo(s.x*LOOK_FAR.x*SCR_W,s.y*LOOK_FAR.y*VIEW_H):{x:0,y:0}), k=1-Math.exp(-dt/(f?30:s?130:170));
  for(const c of ['x','y']){ LOOK[c]+=(q[c]-LOOK[c])*k; if(Math.abs(q[c]-LOOK[c])<0.3) LOOK[c]=q[c]; } }
/* the view's start along one side: kept inside the area, or, where the area is smaller than the
   view (a room on a tall phone), the area held still in the middle (clamp would flip between its ends) */
function camAlong(v,size,view){ return size<=view?(size-view)/2:clamp(v,0,size-view); }
/* where a world point lands in the garden view, in logical screen px */
const toView=(wx,wy,cam)=>[(wx-cam.x)*ZV,(wy-cam.y)*ZV];
/* how wide the soft patch under each yard decoration is (garden px) */
const DECOR_SHADOW_W={fountain:22,arch:[[-32,13],[32,13]],lantern:12,bath:14};   /* the arch: one under each post */
/* their shadows as dark and long as the painted things' round them (the user, Dec 21: they had next to none, the soft
   patch faint and the cast one flat at noon): a darker patch, the cast shape longer, kept once made */
const DECOR_SHADE={pool:0.75,len:2.6};
const decorShadow=(c,id,x,y)=>groundShadow(c,cc=>drawDecor(cc,id,0,0,0),x,y,DECOR_SHADOW_W[id]||16,0,cropsReady()?'decor'+id:null,DECOR_SHADE);
/* a frog's healing croak: green rings ripple out from it, notes rise, and sparkles
   lift off Kaitlyn as she's healed */
const CROAK_MS=1800;
function drawCroakFx(cam){
  const c=G.croak, k=c.t/CROAK_MS, fx=c.x-cam.x, fy=c.y-cam.y, P=G.player, kx=P.x-cam.x, ky=P.y-cam.y;
  for(let i=0;i<3;i++){ const q=clamp(k*1.5-i*0.2,0,1); if(q<=0||q>=1) continue;
    b.globalAlpha=(1-q)*0.7; b.strokeStyle=i%2?'#c8f0a0':'#7cd06a'; b.lineWidth=3-i*0.6;
    b.beginPath(); b.ellipse(fx,fy,q*140,q*80,0,0,7); b.stroke(); }
  for(let i=0;i<4;i++){ const q=(k*1.4+i/4)%1;
    noteGlyph(b,Math.round(fx+Math.sin(i*2+q*5)*10),Math.round(fy-14-q*34),i%2?'#c8f0a0':'#fff6d8',Math.sin(q*Math.PI)*(1-k)); }
  for(let i=0;i<8;i++){ const q=clamp(k*1.6-i*0.07,0,1), a=i*0.8;
    b.globalAlpha=Math.sin(q*Math.PI)*0.9;
    px(b,Math.round(kx+Math.cos(a)*14),Math.round(ky-q*40-6+Math.sin(a)*4),3,3,i%2?'#a8f0a0':'#e8ffd8'); }
  b.globalAlpha=1;
}
function drawWorld(){
  if(endingOn()&&END.part==='roots'){ drawEndRoots(); return; }      /* (51-ending.js) */
  viewOn();                                            /* (straight onto the screen: 00-core.js) */
  if(G.area!=='garden'){ drawPlace(); return; }
  if(G.indoors){ drawHouse(); return; }
  const cam=camera(); placeLoading=false;
  b.save(); b.beginPath(); b.rect(0,0,SCR_W,VIEW_H); b.clip();
  b.save(); b.scale(ZV,ZV);           /* the zoomed-out garden */
  drawMap(cam);
  if(!dryPool('garden')){ b.save(); b.translate(-cam.x,-cam.y); poolClip(b); b.translate(cam.x,cam.y); drawPoolRipples(cam); b.restore(); }                               /* rings and glints on the water (not on ice) */
  b.save(); b.scale(1/ZV,1/ZV); drawRainGround(b,0,VIEW_H,cam.x*ZV,cam.y*ZV,viewZ); b.restore();   /* (under everyone) */
  const ents=[];
  const tgt=G.scene==='world'&&!openingOn()?plotTarget():null;      /* (the plot A would act on: outlined, plotHighlight) */
  if(!opWithered()) plots.forEach(p=>{ if(!active(p))return;
    ents.push({y:p.y,sh:c=>{ if(!p.dead&&p.sp&&p.stage>0) groundShadow(c,cc=>drawPlant(cc,0,0,p.sp,p.stage,p.tree),p.x-cam.x,p.y-cam.y,p.tree?14:8,0,cropsReady()?p.sp+p.stage+(p.tree?'t':''):null); },f:()=>{ const x=p.x-cam.x, y=p.y-cam.y;
      if(!p.tree) drawSoil(b,x,y);
      if(p.dead){ drawRuined(b,x,y,p.tree); if(wormIn(p)) drawWorms(b,p,x,y); }
      else if(p.sp){ if(p.sungDay===G.day) drawSungGlow(b,p,x,y);
        if(p.stage>0) groundShadow(b,c=>drawPlant(c,0,0,p.sp,p.stage,p.tree),x,y,p.tree?14:8,0,cropsReady()?p.sp+p.stage+(p.tree?'t':''):null);
        { const z=sproutZ(p); if(z){ b.save(); b.translate(x,y); b.scale(z[0],z[1]); drawPlant(b,0,0,p.sp,p.stage,p.tree); b.restore(); } else drawPlant(b,x,y,p.sp,p.stage,p.tree); }      /* (just planted, it springs up) */
        drawMeter(b,x,y+(p.tree?26:14),p.growth/plantNeed(p),p.stage>=3,p.health);
        if(p.star>1&&Math.hypot(p.x-G.player.x,p.y-G.player.y)<70) starMark(x,y+(p.tree?26:14)-6,p.star);      /* (how many stars it'll have, as she comes near) */
        if(p.sungDay===G.day) drawSungNote(b,p,x,y); } }}); });
  Object.keys(DECOR_SPOT).forEach(id=>{ if(!G.yard[id])return;
    const [x,y]=DECOR_SPOT[id]; ents.push({y,sh:c=>decorShadow(c,id,x-cam.x,y-cam.y),f:()=>{
      decorShadow(b,id,x-cam.x,y-cam.y);
      drawDecor(b,id,x-cam.x,y-cam.y,G.t); }}); });
  /* the frogs, each on its own shadow (a soft patch, and its shape laid along the ground away
     from the sun, like everything else; its feet are 13 px below its spot) */
  (opWithered()?[]:OP.frog?FROGS.concat(OP.frog):FROGS).forEach(f=>ents.push({y:f.y,o:f,sh:c=>frogShadow(c,f,cam),f:()=>drawGardenFrog(f,cam)}));
  G.pests.forEach(p=>ents.push({y:p.y,sh:c=>{ const x=p.x-cam.x, y=p.y-cam.y, s=placeKait(p.y); c.translate(x,y); c.scale(s,s); c.translate(-x,-y); c.globalAlpha*=pestFade(p); pestShadow(c,p.species,x,y,G.t,p.face,p.ph||0,p.moving); },
    f:()=>{ const x=p.x-cam.x, y=p.y-cam.y, s=placeKait(p.y);     /* (scaled like her, round their feet) */
    b.save(); b.globalAlpha=pestFade(p); b.translate(x,y); b.scale(s,s); b.translate(-x,-y);
    drawPestWorld(b,p.species,x,y,G.t,p.face,p.ph||(p.ph=Math.random()*6.3),p.moving,p.champ); b.restore(); }}));
  WILD.forEach(w=>ents.push({y:w.bird?GARDEN.h+80:w.y,sh:c=>wildShadow(c,w,cam),f:()=>drawWild(b,w,cam)}));
  /* Ivy, at her own size like Kaitlyn (the zoom undone around her) */
  const bl=ivyHere();
  if(bl&&!bl.inside) ents.push({y:bl.y,o:'ivy',f:()=>{ const sx=bl.x-cam.x, sy=bl.y-cam.y;
    const kk=placeKait(bl.y)/WORLD_ZOOM; b.save(); b.translate(sx,sy); b.scale(kk,kk); b.translate(-sx,-sy);
    drawIvyMap(b,sx,sy,IVY_W,bl.mood,bl.flip,bl.moving); b.restore(); }});
  ents.push(...dizzyGardenEnts(cam),...endGardenEnts(cam),...chestEnts(cam),...gateEnts(cam),...hoaEnts(cam));      /* (...62-gates.js, 63-sapling.js) */      /* (50-dizzy.js, 51-ending.js, 53-chests.js) */
  ents.push(...friendGardenEnts(cam));             /* Tex, stuck on the ice in winter */
  ents.push(...heartwoodEnts(cam));                /* the Heartwood in its clearing (44-trees.js) */
  /* Kaitlyn is drawn at her size in the garden (placeKait: 0.8 since Dec 13, as in town), the zoom
     undone around her feet */
  ents.push({y:G.player.y+9,sh:c=>{ const sx=G.player.x-cam.x, sy=G.player.y+12-cam.y, kk=placeKait()/WORLD_ZOOM, sf=stepFade();
      if(G.swim||sf<=0) return; c.translate(sx,sy); c.scale(kk,kk); c.translate(-sx,-sy); drawKaitlynShadow(c,sx,sy,G.player.dir,G.player.animT||0,G.player.moving,false,sf); },
    f:()=>{
    const sx=G.player.x-cam.x, sy=G.player.y+12-cam.y, kk=placeKait()/WORLD_ZOOM;
    b.save(); b.translate(sx,sy); b.scale(kk,kk); b.translate(-sx,-sy);
    b.imageSmoothingEnabled=placeKait()!==1;
    const sf=stepFade(); if(!G.swim&&sf>0) drawKaitlynShadow(b,sx,sy,G.player.dir,G.player.animT||0,G.player.moving,false,sf);
    if(kaitlynSpecial()) drawKaitlynNow(b,sx,sy);   /* changing in or out of her bikini, or playing a field song */
    else if(G.swim&&swimStroke()){       /* swimming: lying in the water, the middle of her on the waterline */
      drawKaitlynSwim(b,sx,sy-WATER_UP,G.player.dir,G.player.animT||0);
      drawSwimMeter(b,sx,sy+meterY(true),G.player.hp/G.player.maxhp,G.player.mp/maxMp(),meterAlpha());
    } else if(G.swim){
      const wu=wadeUp();                 /* (on the steps the water's only partway up her) */
      b.save(); b.beginPath(); b.rect(sx-200,sy-1000,400,1000-wu); b.clip();
      drawKaitlyn(b,sx,sy,G.player.dir,G.player.animT||0,true,G.player.moving); b.restore();
      drawUnderwater(sx,sy,wu);
      if(FX2) drawWaterline(sx,sy-wu); else for(let i=-18;i<=18;i+=4) px(b,sx+i,sy-wu+((i%3)?0:2),3,2,'#8fd8ee');
      drawSwimMeter(b,sx,sy+meterY(false),G.player.hp/G.player.maxhp,G.player.mp/maxMp(),meterAlpha());   /* her HP and MP, filling as she soaks */
    } else { drawKaitlyn(b,sx,sy,G.player.dir,G.player.animT||0,false,G.player.moving); rimCapture(sx,sy,kk);
      propShadeHer(c=>drawKaitlyn(c,sx,sy,G.player.dir,G.player.animT||0,false,G.player.moving),sx,sy); }   /* (for the props' shadow on her) */   /* (for the night lights' rim on her: 27-lights.js) */
    b.restore();
  }});
  const now=performance.now(), gdt=Math.min(50,now-(drawWorld.last||now)); drawWorld.last=now;
  b.save(); b.translate(-cam.x,-cam.y); poolClip(b); drawSceneGlowUnder(gdt); b.restore();     /* the pool's ripples, under her: only on the painted water (the user, Dec 22) */
  drawWaterFx(cam,'garden',placeKait()/WORLD_ZOOM);   /* (reflections and light on the pool: 28-water.js) */
  drawPrints(cam);                                     /* (footprints in snow or sand: 31-world.js) */
  ents.push(...propEnts(propKey('garden'),GARDEN.w,(x,y)=>[x-cam.x,y-cam.y],1));     /* the trees and bushes she can walk behind, in step with everyone */
  ents.push(...hlSet((x,y)=>[x-cam.x,y-cam.y],1,G.player.y+9));      /* (what A does here: 49-highlights.js) */
  propShadeReset(); drawEnts(ents);                 /* (their shadows first, as one layer: 14-daytime.js) */
  /* the front layer (tree tops and the like) goes over everyone */
  const fr=frontImg(placeMapKey('garden')); if(fr){ b.imageSmoothingEnabled=true; b.drawImage(fr,-cam.x,-cam.y,GARDEN.w,GARDEN.h); }
  hlOver();                                            /* (an outline marked "over everything" in the prop editor: the garden left it out till Dec 22, so the door's vanished once it was ticked) */
  if(tgt) plotHighlight(tgt,tgt.x-cam.x,tgt.y-cam.y);      /* (over everything, the pergola and tree tops too: the user, Dec 17) */
  drawPopOuts(cam); if(G.cast) drawCastFx(cam);
  if(G.croak) drawCroakFx(cam);
  b.save(); b.translate(-cam.x,-cam.y); b.save(); poolClip(b); drawSceneGlow(gdt,true); b.restore(); drawSceneGlow(gdt,false); drawDrips(gdt); b.restore();   /* splashes (kept to the water too), other lights, drips (garden px) */
  /* shadows drift across the ground in world space, so they stay put
     relative to the garden while the camera moves */
  const day=daylight();
  drawCloudShadows(cam,day);
  b.restore();                                         /* back to screen px */
  /* the painting is lit from the upper right — follow it */
  const sun=b.createLinearGradient(SCR_W,0,0,VIEW_H);
  sun.addColorStop(0,'rgba(255,244,205,0.13)');
  sun.addColorStop(0.6,'rgba(255,240,190,0.03)');
  sun.addColorStop(1,'rgba(30,50,25,0.10)');
  b.globalAlpha=day; b.fillStyle=sun; b.fillRect(0,0,SCR_W,VIEW_H); b.globalAlpha=1;
  drawDrift(cam.x*ZV,cam.y*ZV);     /* (petals and leaves on the wind: 31-world.js) */
  nightView(b,cam,'garden');                          /* (the hour's tint, with the night's lights: 27-lights.js) */
  drawWeather(b,0,VIEW_H,cam.x*ZV,cam.y*ZV,viewZ);
  hdField(false,cam.x*ZV,cam.y*ZV);   /* the HD look (Settings > Special Effects) */
  b.restore();
  drawClockBack(); drawBuffsBack();
  blit();
  drawClockText(); drawBuffsText();
  if(placeLoading) TDots("Loading",1+Math.floor(G.t/400)%3,SCR_W/2,VIEW_H/2,WIDE?wpx(13):22,'#cfe0c4');   /* (its painting still on its way) */
  drawHUD();
}
/* ---------- the pool's water effects (FX2: soft light, like the battles') ----------
   In garden px; they live in the scene's glow list (drawn in drawWorld). POOL_LINE: where
   the water meets her, from her y (she's drawn at her own size around her feet, her
   waterline 21 of her px above them) */
const WATER_UP=29;                         /* the water comes up to her waist: her px above her feet */
const POOL_LINE=12-WATER_UP/WORLD_ZOOM;
const poolClip=c=>{ waterPath(c,WATERS.garden[0]); c.clip(); };          /* (the pool's painted outline: 28-water.js) */
function poolSplash(x,y,k){
  if(!(sfxAt('pool_splash',k)>0)&&!(k>=1&&sfx('jump_in_water')>0)&&!(sfx('fish_jump',0.5*k)>0)) blip(500,0.12,0.15,'sine');
  if(!FX2) return;
  glow({wet:true,x,y,ring:true,r0:3,r1:26*k+8,w:2.6,col:'#cfefff',life:760,a:0.9});
  glow({wet:true,x,y,ring:true,r0:2,r1:16*k+6,w:1.8,col:'#9fdcff',life:560,a:0.8});
  for(let i=0;i<Math.round(16*k);i++){ const a=rnd(-Math.PI*0.95,-Math.PI*0.05), sp=rnd(0.07,0.17)*(0.6+k*0.5);
    glow({wet:true,x:x+rnd(-5,5),y:y-4,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*1.5,g:0.00062,size:rnd(1.6,3),col:i%3?'#dff6ff':'#9fe0ff',life:rnd(520,860),streak:true}); }
  for(let i=0;i<5;i++) glow({wet:true,x:x+rnd(-10,10),y:y-rnd(2,10),vx:rnd(-0.01,0.01),vy:rnd(-0.03,-0.012),size:rnd(7,11),col:'#bfe8ff',life:rnd(420,640),a:0.35});
}
/* swimming: a wider wake (rings and foam where she kicks, behind her) every SWIM_WAKE_MS, and
   with each stroke a splash of drops where her hand comes down, ahead of her (SWIM_REACH
   garden px from her middle, the way she faces) */
const SWIM_REACH=26, METER_FADE_AFTER=2000, METER_FADE_MS=700;
/* (the pills sit just over her head: lower while she lies swimming, more so facing sideways,
   gliding between) */
const METER_Y=-64, SWIM_METER_Y={up:-60,down:-60,northeast:-58,southeast:-58,east:-54};
function meterY(swimming){ const t=swimming?SWIM_METER_Y[DIRMAP[G.player.dir&7][0]]:METER_Y;
  G.meterY=G.meterY==null?t:G.meterY+(t-G.meterY)*0.15; return G.meterY; }
const meterAlpha=()=>1-clamp(((G.meterFull||0)-METER_FADE_AFTER)/METER_FADE_MS,0,1);
const swimDir=()=>{ const P=G.player, x=P.aimX||0, y=P.aimY||0, d=Math.hypot(x,y); return d?[x/d,y/d]:[0,1]; };
function swimWake(){
  if(!FX2) return;
  const P=G.player, [ax,ay]=swimDir(), x=P.x-ax*SWIM_REACH, y=P.y+POOL_LINE-ay*SWIM_REACH*0.7;
  glowUnder({x,y,ring:true,r0:5,r1:rnd(24,32),w:1.8,col:'#bfe8ff',life:900,a:0.6});
  for(let i=0;i<3;i++) glowUnder({x:x+rnd(-7,7),y:y+rnd(-3,3),vx:-ax*0.02+rnd(-0.02,0.02),vy:-ay*0.015+rnd(-0.02,0.01),
    size:rnd(2.2,3.6),col:'#eefaff',life:rnd(420,700),a:0.75});
  for(let i=0;i<2;i++) glow({wet:true,x:x+rnd(-5,5),y:y-2,vx:rnd(-0.04,0.04),vy:rnd(-0.1,-0.05),g:0.0005,size:rnd(1.2,2),col:'#dff6ff',life:rnd(280,420),streak:true});
}
function swimSplash(){
  if(!FX2) return;
  const P=G.player, [ax,ay]=swimDir(), side=(swimSplash.n=(swimSplash.n||0)+1)%2?1:-1;
  const x=P.x+ax*SWIM_REACH-ay*8*side, y=P.y+POOL_LINE+ay*SWIM_REACH*0.7+ax*4*side;
  glowUnder({x,y,ring:true,r0:3,r1:20,w:1.6,col:'#cfefff',life:640,a:0.7});
  for(let i=0;i<8;i++){ const a=rnd(-Math.PI*0.9,-Math.PI*0.1), sp=rnd(0.06,0.13);
    glow({wet:true,x:x+rnd(-4,4),y:y-3,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*1.4,g:0.0006,size:rnd(1.4,2.6),col:i%3?'#dff6ff':'#9fe0ff',life:rnd(420,700),streak:true}); }
}
/* a quiet ring where she floats, or a little wake (rings and drops behind her) as she swims */
function poolRipple(x,y,moving){
  if(!FX2) return;
  glowUnder({x,y,ring:true,r0:moving?5:8,r1:moving?17:24,w:moving?1.5:1.2,col:'#bfe8ff',life:moving?620:1300,a:moving?0.55:0.4});
  if(moving) for(let i=0;i<2;i++) glowUnder({x:x+rnd(-8,8),y:y-2,vx:rnd(-0.03,0.03),vy:rnd(-0.06,-0.03),g:0.0004,size:rnd(1.2,2),col:'#dff6ff',life:rnd(300,460)});
}
/* ---------- swimming ----------
   The pool's steps (LADDER: their x, where she stands at the top on the lawn, where she
   stands in the water at their foot, and how far either side of x counts as at them). At the
   top, "Go swimming" (A) has her change into her bikini (SWIM_IN_META) and walk down into
   the water. She can't get into the pool any other way, nor out but by the steps
   (poolWall): "Finish swimming" there walks her up, dripping (drip, while G.wet), and she changes back
   (SWIM_OUT_META; until it's made, the changing-in played backwards). The steps of either
   are G.poolSeq (steps, i, t; updatePoolSeq). In her bikini (G.suit) the pests leave the
   garden and none can start a fight (pestsLeave), as she has no battle art in it, and field
   songs wait. Not in winter: the pool's frozen and she walks on the ice. */
const LADDER=POOL.ladder;
/* in her clothes she keeps to the lawn: the pool and its stone edge (POOL_EDGE, feet in
   garden px) are walled off, and a little more above the steps (STEPS_EDGE), so she
   changes on the grass before them */
const POOL_EDGE=POOL.edge, STEPS_EDGE=POOL.steps;
const POOL_HP_TICK=0.04, POOL_MP_TICK=0.04;     /* the pool's HP and MP back each tick (every 380 ms): a share of the most (empty to full in about 10 s) */
const onPoolEdge=(x,fy)=>x>POOL_EDGE.x0&&x<POOL_EDGE.x1&&fy<POOL_EDGE.y1&&
  (fy>POOL_EDGE.y0||x>STEPS_EDGE.x0&&x<STEPS_EDGE.x1&&fy>STEPS_EDGE.y0);
const SWIM_CHANGE_MS=4096;                 /* 64 frames, 64 ms each: the length of their sounds */
const SWIM_SOUND={in:'kaitlyn_ready_to_swim',out:'kaitlyn_done_swimming'};   /* (from the first frame) */
const DRIP_STOP_FRAME=12;                  /* changing back, she's done toweling off at this frame (from 1) */
const swimSeason=()=>season()!=='winter';
const atLadderTop=()=>swimSeason()&&!G.suit&&!G.poolSeq&&Math.abs(G.player.x-LADDER.x)<LADDER.half&&
                      G.player.y>LADDER.top-14&&!inPool(G.player.x,G.player.y+9);
const atLadderWater=()=>!!G.suit&&G.swim&&!G.poolSeq&&Math.abs(G.player.x-LADDER.x)<LADDER.half+6&&G.player.y<LADDER.water+16;
const poolWall=(x,fy)=>swimSeason()&&(G.suit?!inPool(x,fy)||fy<POOL_TOP&&fy<G.player.y+9||poolFar(x,fy-9)>Math.max(0.01,poolFar(G.player.x,G.player.y)):onPoolEdge(x,fy));
/* (the user, Dec 22: she went too far north, over the deck, most of all swimming.) What has to stay inside the painted water is
   her at the waterline, which is WATER_UP of her px above her feet, not her feet: wading she stops at POOL_TOP, and swimming she's
   eased back (poolRoom) till all of her, as far as her stroke reaches the way she's facing (STROKE_REACH: up, down, left, right of
   her middle, in her swim sheet's px, measured), is off the edges. To move an edge: POOL_SIDE, garden px along the painted water;
   walls painted in the pool in the prop editor stop her too, like anywhere */
const POOL_SIDE={top:645, bottom:749, left:y=>240-(y-650)*0.225, right:y=>624+(y-654)*0.216};
const STROKE_REACH=[[78,60,62,62],[76,66,80,84],[24,42,80,84],[66,82,80,84],[74,82,78,78],[66,82,84,80],[24,42,86,80],[76,66,84,80]];
const swimK=()=>placeKait(G.player.y)/WORLD_ZOOM;
const POOL_TOP=676;                    /* (her feet as she wades: her waist just clear of the far edge) */
/* how far past each edge she'd be at (x,y): [top, bottom, left, right], 0 or less inside */
function poolPast(x,py){ const P=G.player, k=swimK(), y=py+12-WATER_UP*k, r=(P.running||swimStroke()?STROKE_REACH[P.dir&7]:[12,-99,24,24]).map(v=>v/SC*k);
  return [POOL_SIDE.top-(y-r[0]),y+r[1]-POOL_SIDE.bottom,POOL_SIDE.left(y)-(x-r[2]),x+r[3]-POOL_SIDE.right(y)]; }
const poolFar=(x,y)=>G.swim?poolPast(x,y).reduce((a,v)=>a+Math.max(0,v),0):0;
function poolRoom(dt){
  const P=G.player; if(!G.swim||!swimSeason()||G.poolSeq) return; const m=0.11*dt;
  const [over,under,l,q]=poolPast(P.x,P.y), to=(x,yy)=>{ if(inPool(x,yy+9)&&!solidAt(x,yy+9)){ P.x=x; P.y=yy; } };
  if(over>0) to(P.x,P.y+Math.min(m,over)); else if(under>0) to(P.x,P.y-Math.min(m,under));
  if(l>0) to(P.x+Math.min(m,l),P.y); else if(q>0) to(P.x-Math.min(m,q),P.y); }
/* on the steps the change is gradual: going down, her shadow and her reflection from the bank
   fade out before she reaches the water (stepFade: 1 at the top, 0 where she steps in,
   STEP_WET_Y), then the water rises up her legs to her waist by their foot (wadeUp, her px
   above her feet) and her reflection in it fades in (wadeIn); the other way going up */
const STEP_WET_Y=POOL.y+8-9;          /* (G.swim from here down: inPool at her feet) */
const onSteps=()=>swimSeason()&&Math.abs(G.player.x-LADDER.x)<LADDER.half+6;
const stepFade=()=>onSteps()?1-clamp((G.player.y-LADDER.top)/(STEP_WET_Y-4-LADDER.top),0,1):1;
const wadeIn=()=>onSteps()?clamp((G.player.y-STEP_WET_Y)/(LADDER.water-STEP_WET_Y),0,1):1;
const wadeUp=()=>WATER_UP*(0.12+0.88*wadeIn());
function goSwimming(){ startPoolSeq([{walk:{x:LADDER.x,y:LADDER.top}},{change:'in'},{walk:{x:LADDER.x,y:LADDER.water}}]); }
function finishSwimming(){ startPoolSeq([{walk:{x:LADDER.x,y:LADDER.water}},{walk:{x:LADDER.x,y:LADDER.top}},{change:'out'}]); }
function startPoolSeq(steps){ G.poolSeq={steps,i:0,t:0}; padVec={x:0,y:0}; for(const k in keys) keys[k]=false; }
function updatePoolSeq(dt){
  const S=G.poolSeq, P=G.player, st=S.steps[S.i];
  if(!st){ G.poolSeq=null; P.moving=false; return; }
  if(st.show){ P.moving=false; P.dir=4; S.t+=dt; if(S.t>=(typeof CABANA_WAY!=='undefined'?CABANA_WAY.SHOW_MS:300)){ S.i++; S.t=0; } return; }   /* (back out of the cabana's door: 37-beach.js) */
  if(st.walk){
    const dx=st.walk.x-P.x, dy=st.walk.y-P.y, d=Math.hypot(dx,dy), mul=G.swim?0.62:1, sp=WALK_SPEED*mul*dt;
    if(d<=sp){ P.x=st.walk.x; P.y=st.walk.y; S.i++; S.t=0; return; }
    P.x+=dx/d*sp; P.y+=dy/d*sp; P.dir=dirFromVec(dx,dy);
    const was=P.walkT; P.walkT+=dt*mul; P.moving=true; P.running=false; P.animT=P.walkT;
    if(Math.floor(P.walkT/STEP_MS)>Math.floor(was/STEP_MS)) footstep();
    return; }
  /* changing: facing us, standing still, its sound with it. It starts once her changing pictures and
     those it leads to are painted in her outfit, and ends only once they are (suitSetsReady, 36-style.js),
     so she's never seen a moment in the plain ones (her own red hair, the lime) */
  P.moving=false; P.walkT=0; P.dir=4; P.idleT=(P.idleT||0)+dt; P.animT=P.idleT;
  const ready=typeof suitSetsReady!=='function'||suitSetsReady(st.change);
  if(!S.t&&!ready) return;
  if(!S.t) sfxAt(st.change==='in'?'swim_ready':'swim_done');
  if(S.t+dt>=SWIM_CHANGE_MS&&!ready){ S.t=SWIM_CHANGE_MS-1; return; }
  S.t+=dt;
  if(st.change==='out'&&S.t>=(DRIP_STOP_FRAME-1)/64*SWIM_CHANGE_MS) G.wet=false;
  if(S.t>=SWIM_CHANGE_MS){ G.suit=st.change==='in'; S.i++; S.t=0;
    if(!G.suit) say("All dried off."); }
}
/* ---------- the frogs ----------
   Their pictures (Dec 21: the user's frog, creatures/new frog/, built into creatures.png by build_art.py --creatures):
   FX_ART['frog idle'] (sitting, its throat swelling, a blink), ['frog hop'] (a crouch, FROG_PREP frames; in the air, up to
   FROG_AIR; landing and settling) and ['frog happy'] (three glad bounces), each frame [sx,sy,w,h,ox,oy], its corner from the
   middle of its feet, 3 px a garden px, facing right (f.face -1: mirrored). One frog drawn; the others are it recoloured
   a little, made once (FROG_LOOKS by f.k, frogLook). Sized with Kaitlyn by how far down the garden it is (frogSize).
   Sitting, it mostly holds still: its idle once through, then a rest (FROG_IDLE, each frog its own). Now and then it takes
   a little hop about its spot (FROG_ROAM: every so long, within r of its home, not into walls or the pool, not while she's
   beside it). Healed by one, it bounces (frogsGlad: f.gladT; the others join in a moment later), and a frog that's
   already healed her today gives a slow blink (f.sleepyT, FROG_SLEEPY) and turns to look at her (frogLooks).
   When she gets into the water the frogs hop in after her, one at a time in a random order
   (FROG_GAP apart), each to its own place in the pool (FROG_SWIM, garden px of its feet),
   splash in, and paddle about near it, bobbing, with rings round them; when she gets out
   they hop back to their spots (FROGS' hx, hy). Each frog's st: home, hop, swim; a hop goes
   from (fx,fy) to (tx,ty) over f.ms (t below 0: crouching first), its picture's own leap and f.H more at the top.
   Not saved: away from the garden they're home at once (frogsHome). */
const FROG_SWIM=POOL.frogSwim;
const FROG_HOP_MS=640, FROG_HOP_H=12, FROG_GAP=380, FROG_SUNK=7, FROG_PADDLE=0.008;
const FROG_PREP=5, FROG_AIR=12, FROG_PREP_MS=55, FROG_SETTLE_MS=75, FROG_GLAD_MS=80;
const FROG_IDLE={ms:105,rest:[3200,7600]}, FROG_SLEEPY={ms:125,seq:[1,2,3,4,4,4,4,3,2,1]};
const FROG_ROAM={every:[9000,26000],r:15,ms:400,least:6,shy:46};
const FROG_AT=0.9;                         /* (the size Kaitlyn is, placeKait, where a frog is as big as it's drawn) */
/* each frog's colours: none for the first, the user's own; then how far its hue is turned (degrees), and its colour and light */
const FROG_LOOKS=[null,{hue:-10,sat:1.04,lit:1.04},{hue:15,sat:0.96,lit:0.93},{hue:-30,sat:0.74,lit:0.9}];
const FROG_PICS=[];
const frogArt=()=>typeof FX_ART!=='undefined'&&FX_ART['frog idle']&&FX_ART['frog hop']&&FX_ART['frog happy']&&IMG_CREATURES.complete&&IMG_CREATURES.naturalWidth>0;
function frogLook(k){
  k=((k|0)%FROG_LOOKS.length+FROG_LOOKS.length)%FROG_LOOKS.length;
  if(FROG_PICS[k]) return FROG_PICS[k];
  const F={idle:FX_ART['frog idle'],hop:FX_ART['frog hop'],happy:FX_ART['frog happy']}, L=FROG_LOOKS[k];
  if(!L) return FROG_PICS[k]={img:IMG_CREATURES,F};
  /* its own little sheet: every frame laid out again, its colours turned */
  const cv=document.createElement('canvas'), out={}; let x=0, y=0, row=0; const W=1024, at=[];
  Object.keys(F).forEach(m=>F[m].forEach((r,i)=>{ if(x+r[2]>W){ x=0; y+=row+1; row=0; } at.push([m,i,x,y]); x+=r[2]+1; row=Math.max(row,r[3]); }));
  cv.width=W; cv.height=y+row; const g=cv.getContext('2d',{willReadFrequently:true});
  at.forEach(([m,i,dx,dy])=>{ const r=F[m][i]; g.drawImage(IMG_CREATURES,r[0],r[1],r[2],r[3],dx,dy,r[2],r[3]); (out[m]=out[m]||[])[i]=[dx,dy,r[2],r[3],r[4],r[5]]; });
  try{ const d=g.getImageData(0,0,cv.width,cv.height), p=d.data, a=L.hue*Math.PI/180, c=Math.cos(a), s=Math.sin(a);
    const M=[0.213+c*0.787-s*0.213,0.715-c*0.715-s*0.715,0.072-c*0.072+s*0.928, 0.213-c*0.213+s*0.143,0.715+c*0.285+s*0.140,0.072-c*0.072-s*0.283, 0.213-c*0.213-s*0.787,0.715-c*0.715+s*0.715,0.072+c*0.928+s*0.072];
    for(let i=0;i<p.length;i+=4){ if(!p[i+3]) continue; const r=p[i], gg=p[i+1], bl=p[i+2];
      let R=M[0]*r+M[1]*gg+M[2]*bl, Gn=M[3]*r+M[4]*gg+M[5]*bl, B=M[6]*r+M[7]*gg+M[8]*bl; const lum=0.213*R+0.715*Gn+0.072*B;
      const w=clamp((gg-Math.max(r,bl))/36,0,1);             /* (only its green: its eyes, belly and mouth stay as they are) */
      p[i]=r+((lum+(R-lum)*L.sat)*L.lit-r)*w; p[i+1]=gg+((lum+(Gn-lum)*L.sat)*L.lit-gg)*w; p[i+2]=bl+((lum+(B-lum)*L.sat)*L.lit-bl)*w; }
    g.putImageData(d,0,0); }catch(e){}
  return FROG_PICS[k]={img:cv,F:out};
}
const frogSize=f=>G.area==='garden'&&!G.indoors?placeKait(f.y+13)/FROG_AT:1;
const frogRest=f=>FROG_IDLE.rest[0]+((f.k|0)*379%997)/997*(FROG_IDLE.rest[1]-FROG_IDLE.rest[0]);
/* which picture a frog shows now: [move, frame] */
function frogFrame(f){
  if(f.st==='hop'){ const ms=f.ms||FROG_HOP_MS;
    if(f.t<0) return ['hop',clamp(Math.floor((1+f.t/(FROG_PREP*FROG_PREP_MS))*FROG_PREP),0,FROG_PREP-1)];
    if(f.t<ms) return ['hop',FROG_PREP+Math.min(FROG_AIR-FROG_PREP-1,Math.floor(f.t/ms*(FROG_AIR-FROG_PREP)))];
    return ['hop',Math.min(FX_ART['frog hop'].length-1,FROG_AIR+Math.floor((f.t-ms)/FROG_SETTLE_MS))]; }
  if((f.lift||0)>0.2){                                       /* (moved by something else, the opening's frog: by how high it is) */
    f.top=Math.max(f.top||0,f.lift); const u=f.lift/f.top*0.5, k=f.lift>=(f.was||0)?u:1-u; f.was=f.lift;
    return ['hop',FROG_PREP+Math.min(FROG_AIR-FROG_PREP-1,Math.floor(k*(FROG_AIR-FROG_PREP)))]; }
  f.was=0;
  const n=FX_ART['frog happy'].length;
  if(f.happy) return ['happy',Math.floor(G.t/FROG_GLAD_MS)%n];
  if(f.gladT!==undefined){ const i=Math.floor((G.t-f.gladT)/FROG_GLAD_MS); if(i>=0&&i<n) return ['happy',i]; if(i>=n) f.gladT=undefined; }
  if(f.sleepyT!==undefined){ const i=Math.floor((G.t-f.sleepyT)/FROG_SLEEPY.ms); if(i>=0&&i<FROG_SLEEPY.seq.length) return ['idle',FROG_SLEEPY.seq[i]]; f.sleepyT=undefined; }
  const N=FX_ART['frog idle'].length, go=N*FROG_IDLE.ms, q=(G.t+(f.k|0)*2711)%(go+frogRest(f));
  return ['idle',q<go?Math.floor(q/FROG_IDLE.ms):0];
}
/* one picture of it, the middle of its feet at x, y; flat: standing on the ground whatever the frame (for its shadow) */
function frogPic(c,f,m,i,x,y,s,flat){
  const L=frogLook(f.k), r=L.F[m][i]; if(!r) return;
  c.save(); c.translate(x,y); c.scale((f.face<0?-1:1)*s/SC,s/SC); c.imageSmoothingEnabled=true;
  c.drawImage(L.img,r[0],r[1],r[2],r[3],r[4],flat?-r[3]:r[5],r[2],r[3]); c.restore(); }
/* how far off the ground its picture has it (garden px) */
const frogRise=(m,i)=>{ const r=FX_ART['frog '+m][i]; return r?Math.max(0,-(r[5]+r[3]))/SC:0; };
let frogsIn=false;
function frogsHome(){ frogsIn=false;
  FROGS.forEach(f=>{ if(f.hx!==undefined){ f.x=f.hx; f.y=f.hy; } f.st='home'; f.wait=0; f.lift=0; }); }
function frogHop(f,tx,ty,o){ Object.assign(f,{st:'hop',fx:f.x,fy:f.y,tx,ty,t:0,ms:FROG_HOP_MS,H:FROG_HOP_H},o||{});
  if(Math.abs(tx-f.x)>0.5) f.face=tx>f.x?1:-1; }
const frogWet=(x,y)=>inPool(x,y+13);
function frogLooks(f){ const dx=G.player.x-f.x; if(Math.abs(dx)>3) f.face=dx>0?1:-1; }
/* the frog that healed her bounces, and the others on the lawn after it */
function frogsGlad(frog){ frogLooks(frog); frog.gladT=G.t; frog.sleepyT=undefined;
  FROGS.filter(f=>f!==frog&&(!f.st||f.st==='home')).forEach((f,n)=>f.gladT=G.t+260+n*170); }
/* a little hop about its spot */
function frogRoam(f){
  for(let n=0;n<6;n++){ const a=rnd(0,Math.PI*2), d=rnd(FROG_ROAM.least,FROG_ROAM.r), tx=f.hx+Math.cos(a)*d, ty=f.hy+Math.sin(a)*d*0.6;
    if(Math.hypot(tx-f.x,ty-f.y)<FROG_ROAM.least) continue;
    if([[0,0],[-9,0],[9,0],[0,-5],[0,4]].some(([ox,oy])=>solidAt(tx+ox,ty+13+oy)||frogWet(tx+ox,ty+oy)||onPoolEdge(tx+ox,ty+13+oy))) continue;
    if(Math.hypot(tx-G.player.x,ty+4-G.player.y)<20) continue;
    frogHop(f,tx,ty,{t:-FROG_PREP*FROG_PREP_MS,ms:FROG_ROAM.ms,H:0}); return; } }
function updateFrogs(dt){
  const want=G.swim&&swimSeason();
  if(want!==frogsIn){ frogsIn=want;                       /* off they go, one after another */
    FROGS.map((f,i)=>i).sort(()=>Math.random()-0.5).forEach((i,n)=>FROGS[i].wait=(want?320:220)+n*FROG_GAP);
    if(G.area==='garden'&&!G.indoors) setTimeout(()=>sfxAt('frogs_hop'),want?320:220); }   /* (sfx/frog hop.wav: all of them hopping, one sound) */
  FROGS.forEach((f,i)=>{
    if(f.hx===undefined){ f.hx=f.x; f.hy=f.y; f.st='home'; }
    if(f.st==='hop'){ const ms=f.ms||FROG_HOP_MS; f.t+=dt; const k=clamp(f.t/ms,0,1);
      f.x=f.fx+(f.tx-f.fx)*k; f.y=f.fy+(f.ty-f.fy)*k; f.lift=(f.H===undefined?FROG_HOP_H:f.H)*4*k*(1-k);
      if(k>=1){ f.lift=0; const wet=frogWet(f.x,f.y);
        if(wet){ f.st='swim'; f.pt=null; f.ring=rnd(300,900); poolSplash(f.x,f.y+13-FROG_SUNK/2,0.4); }
        else if(f.t>=ms+(FX_ART['frog hop'].length-FROG_AIR)*FROG_SETTLE_MS||!frogArt()){ f.st='home'; f.roam=rnd(...FROG_ROAM.every); }   /* (settled) */
        if(f.st!=='hop') f.ms=f.H=undefined; }
      return; }
    if((f.st==='home')===frogsIn){ if((f.wait-=dt)>0) return;  /* its turn to hop in or out */
      if(frogsIn){ const [tx,ty]=FROG_SWIM[i%FROG_SWIM.length]; frogHop(f,tx,ty,{t:-FROG_PREP*FROG_PREP_MS}); }
      else { poolRipple(f.x,f.y+13-FROG_SUNK/2,true); frogHop(f,f.hx,f.hy); }
      return; }
    if(f.st==='home'){                                         /* sitting: a little hop now and then */
      if(f.roam===undefined) f.roam=rnd(...FROG_ROAM.every);
      if(f.gladT!==undefined||f.sleepyT!==undefined||!frogArt()) return;
      if((f.roam-=dt)<=0){ f.roam=rnd(...FROG_ROAM.every);
        if(G.area==='garden'&&!G.indoors&&G.scene==='world'&&Math.hypot(f.x-G.player.x,f.y-G.player.y)>FROG_ROAM.shy&&frogFrame(f)[1]===0) frogRoam(f); }
      return; }
    if(f.st==='swim'){                                         /* paddling about near its place */
      const [hx,hy]=FROG_SWIM[i%FROG_SWIM.length];
      if(!f.pt||Math.hypot(f.pt[0]-f.x,f.pt[1]-f.y)<2){ f.pt=null;
        if((f.rest=(f.rest||0)-dt)<=0){ f.rest=rnd(1500,4200);
          const nx=hx+rnd(-34,34), ny=hy+rnd(-12,12); if(frogWet(nx,ny)) f.pt=[nx,ny]; } }
      if(f.pt){ const dx=f.pt[0]-f.x, dy=f.pt[1]-f.y, d=Math.hypot(dx,dy), s=Math.min(d,FROG_PADDLE*dt);
        f.x+=dx/d*s; f.y+=dy/d*s; if(Math.abs(dx)>3) f.face=dx>0?1:-1; }
      if((f.ring-=dt)<=0){ f.ring=f.pt?rnd(260,380):rnd(1400,2400); poolRipple(f.x,f.y+13-FROG_SUNK/2,!!f.pt); } }
  });
}
/* a frog where it is: on the lawn on its shadow, in the air over its shadow, or in the water
   up to its middle (its lower part faint under the water, a light line where it meets it) */
function drawGardenFrog(f,cam){
  const x=f.x-cam.x, y=f.y-cam.y;
  if(!frogArt()){ frogShadow(b,f,cam); drawFrog(b,x-11,y-11-(f.lift||0),G.t,f.k); return; }   /* (till the sheet's loaded: the old drawn ones) */
  if(f.st===undefined&&f.px!==undefined&&Math.abs(f.x-f.px)>0.05) f.face=f.x>f.px?1:-1;       /* (one moved by something else faces the way it goes) */
  f.px=f.x;
  const s=frogSize(f), [m,i]=frogFrame(f);
  if(f.st==='swim'){
    const bob=Math.sin(G.t/420+f.k*1.7)*0.8, sunk=FROG_SUNK*s, wl=y+13-sunk+bob;
    b.save(); b.beginPath(); b.rect(x-30,wl,60,40); b.clip(); b.globalAlpha*=0.28;
    frogPic(b,f,m,i,x,y+13+bob,s); b.restore();
    b.save(); b.beginPath(); b.rect(x-30,wl-60,60,60); b.clip();
    frogPic(b,f,m,i,x,y+13+bob,s); b.restore();
    if(!hlDrawing){ b.save(); b.globalAlpha*=0.55; b.strokeStyle='#dff6ff'; b.lineWidth=0.8;
      b.beginPath(); b.ellipse(x,wl,11*s,2.4*s,0,0,Math.PI*2); b.stroke(); b.restore(); }
    return; }
  frogShadow(b,f,cam);
  frogPic(b,f,m,i,x,y+13-(f.st==='hop'?f.lift||0:0),s);
}
function frogShadow(c,f,cam){ if(f.st==='swim'||frogWet(f.x,f.y)) return;
  if(!frogArt()){ groundShadow(c,cc=>drawFrog(cc,-11,-24,G.t,f.k),f.x-cam.x,f.y-cam.y+13,8*(1-(f.lift||0)/48)); return; }
  const s=frogSize(f), [m,i]=frogFrame(f), up=frogRise(m,i)*s+(f.st==='hop'?f.lift||0:0), still=m==='idle'&&i===0;
  groundShadow(c,cc=>frogPic(cc,f,m,i,0,0,s,true),f.x-cam.x,f.y-cam.y+13,9.5*s*(1-Math.min(0.6,up/40)),0,still?'frog'+(f.face<0?'L':'R')+Math.round(s*50):null); }
/* water running off her as she climbs out and changes back: drops (DRIPS, garden px) that
   fall from her hair and body (her figure is about DRIP_H tall above her feet) to the
   ground and leave a little ring there. Drawn as drops, not light, so they show on the
   bright lawn (drawDrips). */
const DRIP_H=62, DRIP_G=0.0011; let dripT=0, DRIPS=[];
function drip(dt){
  dripT-=dt; if(dripT>0) return; dripT=rnd(35,90);
  const P=G.player, foot=P.y+12, k=typeof placeKait==='function'?placeKait():1;   /* (her size here: DRIP_H was her height at 1) */
  DRIPS.push({x:P.x+rnd(-6,6)*k,y:foot-rnd(DRIP_H*0.3,DRIP_H*0.55)*k,vy:rnd(0,0.02),foot:foot+rnd(-2,2)*k});   /* (from her waist down: the user, Dec 15) */
}
function drawDrips(dt){
  if(!DRIPS.length) return;
  b.save();
  DRIPS=DRIPS.filter(d=>{ d.vy+=DRIP_G*dt; d.y+=d.vy*dt;
    if(d.y>=d.foot){ if(FX2&&Math.random()<0.5) glowUnder({x:d.x,y:d.foot,ring:true,r0:1,r1:rnd(3,6),w:1,col:'#bfe8ff',life:380,a:0.5}); return false; }
    const len=1.6+d.vy*12;
    b.globalAlpha=0.9; b.fillStyle='#4f9fd0';                    /* a drop: darker edge, bright middle */
    b.beginPath(); b.ellipse(d.x,d.y,1.15,len*0.6+0.5,0,0,TAU); b.fill();
    b.fillStyle='#e8f8ff'; b.beginPath(); b.ellipse(d.x-0.2,d.y-0.2,0.55,len*0.35+0.3,0,0,TAU); b.fill();
    return true; });
  b.restore();
}
/* in her bikini: every pest about runs off by the nearest way out of the garden */
function pestsLeave(dt){
  const P=G.player;
  for(let i=G.pests.length-1;i>=0;i--){ const p=G.pests[i];
    p.moving=true; p.target=null; p.roam=null; p.flee=true; const F=pestExit();
    if(!F||pestStep(p,F,0.09*dt)) G.pests.splice(i,1); }
}
/* her legs under the water (in her own px, feet at sy): drawn again below the waterline
   (UW_TOP above her feet), tinted the pool's blue, faint and fading with depth (UW_A, UW_DEPTH),
   each row nudged sideways by a slow ripple, as if seen through the water */
const UW_K=2, UW_W=120, UW_H=80, UW_FOOT=64, UW_TOP=WATER_UP, UW_A=0.55, UW_DEPTH=32, UW_TINT='rgba(60,140,185,.6)';
/* her when she's not just standing or walking: changing in or out of her bikini, or playing a
   field song (her battle flute animation). drawKaitlynNow draws whatever she shows (also her
   reflection's frame: 28-water.js) */
function kaitlynSpecial(){ const ch=G.poolSeq&&G.poolSeq.steps[G.poolSeq.i]; return !!(ch&&ch.change&&SWIM_IMG.in)||!!G.cast; }
function drawKaitlynNow(c,sx,sy){
  const ch=G.poolSeq&&G.poolSeq.steps[G.poolSeq.i], P=G.player;
  if(ch&&ch.change&&ch.hidden) return;                                 /* (changing out of sight, in the beach's cabana) */
  if(ch&&ch.change&&drawSwimChange(c,ch.change,Math.min(1,G.poolSeq.t/SWIM_CHANGE_MS),sx,sy)) return;
  if(G.cast){ drawBattleRow(c,'flute',fluteFrame(G.cast.t,90),sx,sy,1/(BATL_META.grow||1)); return; }
  drawKaitlyn(c,sx,sy,P.dir,P.animT||0,!!G.swim,P.moving);
}
let UW_CV=null;
function drawUnderwater(sx,sy,wu){
  if(!animReady) return;
  if(!UW_CV){ UW_CV=document.createElement('canvas'); UW_CV.width=UW_W*UW_K; UW_CV.height=UW_H*UW_K; }
  const c=UW_CV.getContext('2d'), ox=UW_W/2;
  c.setTransform(1,0,0,1,0,0); c.globalCompositeOperation='source-over'; c.clearRect(0,0,UW_CV.width,UW_CV.height);
  c.setTransform(UW_K,0,0,UW_K,0,0); c.imageSmoothingEnabled=false;
  drawKaitlyn(c,ox,UW_FOOT,G.player.dir,G.player.animT||0,true,G.player.moving);
  c.setTransform(1,0,0,1,0,0); c.globalCompositeOperation='source-atop';
  c.fillStyle=UW_TINT; c.fillRect(0,0,UW_CV.width,UW_CV.height); c.globalCompositeOperation='source-over';
  const y0=UW_FOOT-(wu===undefined?UW_TOP:wu);
  b.save(); b.imageSmoothingEnabled=true;
  for(let y=y0;y<UW_H;y+=2){ const d=(y-y0)/UW_DEPTH; if(d>=1) break;
    b.globalAlpha=UW_A*(1-d*d);
    const wx=Math.sin(G.t/280+y*0.5)*Math.min(1,0.3+d*2);
    b.drawImage(UW_CV,0,y*UW_K,UW_CV.width,2*UW_K,sx-ox+wx,sy-UW_FOOT+y,UW_W,2); }
  b.restore();
}
/* where the water meets her (in her own px, around her feet): a soft bright line that bobs */
function drawWaterline(sx,wy){
  const bob=Math.sin(G.t/420)*0.8, pts=[];
  for(let j=0;j<=24;j++){ const a=Math.PI*(j/24); pts.push([sx+Math.cos(a)*16,wy+bob+Math.sin(a)*3.6]); }
  b.save(); b.globalCompositeOperation='lighter'; b.globalAlpha=0.22; b.fillStyle='#9fdcff';
  b.beginPath(); b.ellipse(sx,wy+bob,17,4.2,0,0,TAU); b.fill(); b.restore();
  glowPath(pts,'#bfefff',1.3,0.75);
  for(let i=0;i<3;i++){ const q=(G.t/700+i/3)%1, a=Math.PI*(0.15+0.7*((i*0.37+G.t/5000)%1));
    glowAt(sx+Math.cos(a)*15,wy+bob+Math.sin(a)*3.4,2.4,'#ffffff',Math.sin(q*Math.PI)*0.7); }
}
