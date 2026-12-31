/* ---------- what's in the sea at the beach (the user, Dec 16, 2026) ----------
   Three things the beach's water holds (the design: drafts/beach-and-deep-woods-draft.md):
   - Moon jellyfish drift about in it (pests in the beach's list with sea:true), SEA_JELLIES at most and
     slow to turn up, so swimming still feels safer than the sand. They keep to the water and only bother her
     while she's in it (pests on the sand leave her be then: updateMountainPests). Company there is more
     jellyfish. The fight is the beach's usual.
   - Cancer, the giant blue crab, under the dock: once the party's up to it (CANCER_READY), walking out to
     the dock's end the first time she feels it move and is asked whether to look (the ask window, kind
     'dock'; not again that day if she backs off). Always Lv.12 that time. Once he's been beaten he
     turns up now and then on summer nights, at the party's level (crabNight), gone by morning.
   - Chumgrinder, the great white, on Summer 4 only: its fin (shop items/Shark Fin) goes up and down out in
     the deep water. Swimming into it starts the fight, and very rarely (SHARK_HUNT a second she's
     swimming) it comes for her; out of the water she's safe. Beaten, it's gone till next summer
     (G.story.shark: the day it was). */
const SEA_JELLIES=2, JELLY_GAP=[16000,30000], JELLY_SPEED=0.017, SEA_PEST_MIN=14;
const CANCER_LV=12, CANCER_READY=10, CANCER_P=0.08;
const SHARK_DAY=4, SHARK_DEEP=[125,185], SHARK_SPEED=0.032, SHARK_CHASE=0.06, SHARK_HUNT=1/240;
let jellyT=6000, SHARK=null, dockArmed=true;
/* in the sea where a pest can be: out past the wet sand, as far as she can go */
const inSeaOk=(x,y)=>{ const d=seaDepth(x,y+9); return d>=SEA_PEST_MIN&&d<=SEA_MAX; };
function seaSpot(ok,far){ const M=curPlace(), P=G.player;
  for(let i=0;i<60;i++){ const x=rnd(30,placeW(M)-30), y=rnd(30,placeH(M)-30);
    if(ok(x,y)&&Math.hypot(x-P.x,y-P.y)>far) return {x,y}; }
  return null; }
/* the beach's, each frame (updateMountainPests): true when a fight starts */
function seaPestTick(dt){
  if(!seaMap()) return false;
  turtleTick(dt); return jellyTick(dt)||sharkTick(dt)||dockTick();
}
/* ---------- the sea turtle (Dec 21) ----------
   A loggerhead in the beach's sea by day, but in winter and on the day of the fin. She goes about her business; if Kaitlyn's swimming near she comes for
   a look, swims round her once or twice, and wanders off again. She's no one's pest. */
const TURTLE_SPEED=0.02, TURTLE_NEAR=170, TURTLE_ROUND=[9000,15000]; let TURTLE=null;
const turtleOut=()=>season()!=='winter'&&G.clock>7*60&&G.clock<19.5*60&&!SHARK&&!wx().rain;
function turtleTick(dt){
  const P=G.player; if(!turtleOut()){ if(TURTLE&&(TURTLE.a-=dt/1500)<=0) TURTLE=null; return; }
  if(!TURTLE){ const s=seaSpot((x,y)=>seaDepth(x,y+9)>50&&inSeaOk(x,y),150); if(!s) return; TURTLE={x:s.x,y:s.y,a:0,to:null,t:rnd(0,999),face:true,look:0,bored:0,ring:900}; }
  const T=TURTLE, d=Math.hypot(P.x-T.x,P.y-T.y); T.a=Math.min(1,T.a+dt/2500); T.t+=dt; T.bored=Math.max(0,T.bored-dt);
  if(G.swim&&!T.look&&!T.bored&&d<TURTLE_NEAR){ T.look=rnd(...TURTLE_ROUND); T.ang=Math.atan2(T.y-P.y,T.x-P.x); T.turn=Math.random()<0.5?1:-1; }
  if(T.look&&(!G.swim||d>TURTLE_NEAR*1.5||(T.look-=dt)<=0)){ T.look=0; T.bored=26000; T.to=null; }
  if(T.look){ T.ang+=T.turn*dt/2600; T.to={x:P.x+Math.cos(T.ang)*52,y:P.y+8+Math.sin(T.ang)*30}; }
  else if(!T.to||Math.hypot(T.to.x-T.x,T.to.y-T.y)<8||T.stuck>700){ T.stuck=0; T.to=null; for(let i=0;i<12;i++){ const x=T.x+rnd(-170,170), y=T.y+rnd(-90,90); if(inSeaOk(x,y)&&seaDepth(x,y+9)>34){ T.to={x,y}; break; } } }
  if(!T.to) return; const dx=T.to.x-T.x, dy=T.to.y-T.y, D=Math.hypot(dx,dy)||1, sp=TURTLE_SPEED*(T.look?1.9:1)*dt, nx=T.x+dx/D*Math.min(sp,D), ny=T.y+dy/D*Math.min(sp,D);
  if(inSeaOk(nx,ny)){ T.x=nx; T.y=ny; if(Math.abs(dx)>4) T.face=dx>0; } else T.stuck=(T.stuck||0)+dt;
  T.ring-=dt; if(T.ring<=0){ T.ring=2600; poolRipple(T.x,T.y+3,false); }
}
/* just under the water, the sea's own colour over her, her shell's top out of it */
function turtleEnts(cam){ const T=TURTLE, F=T&&CREATURE_ART['sea turtle']; if(!F||G.area!=='beach'||!(IMG_CREATURES.complete&&IMG_CREATURES.naturalWidth)) return [];
  return [{y:T.y,f:()=>{ const [sx,sy,w,h]=F[Math.floor(T.t/(T.look?70:95))%F.length], s=0.5*placeKait(T.y), x=T.x-cam.x, y=T.y-cam.y+Math.sin(T.t/900)*1.5, a=clamp(T.a,0,1); b.save(); b.translate(x,y); if(!T.face) b.scale(-1,1); b.imageSmoothingEnabled=true;
    b.globalAlpha=0.22*a; b.fillStyle='#0a3a4a'; b.beginPath(); b.ellipse(3,12*s*2,w*s*0.42,h*s*0.16,0,0,TAU); b.fill();
    b.globalAlpha=0.62*a; b.filter='saturate(.7) hue-rotate(-8deg)'; b.drawImage(IMG_CREATURES,sx,sy,w,h,-w*s/2,-h*s/2,w*s,h*s); b.filter='none';
    b.globalAlpha=0.95*a; b.beginPath(); b.rect(-w*s/2,-h*s/2,w*s,h*s*0.34); b.clip(); b.drawImage(IMG_CREATURES,sx,sy,w,h,-w*s/2,-h*s/2,w*s,h*s); b.restore(); }}]; }
function jellyTick(dt){
  const L=roamList(), P=G.player;
  if(season()==='winter'){ for(let i=L.length-1;i>=0;i--) if(L[i].sea) L.splice(i,1); return false; }
  jellyT-=dt*(diff().spawn*wxSpawn());
  if(jellyT<=0){ jellyT=rnd(...JELLY_GAP);
    if(L.filter(p=>p.sea).length<SEA_JELLIES&&!(G.calmT>0)){ const s=seaSpot(inSeaOk,170);
      if(s){ const lv=pestLevel('jelly'); enemySheet('jelly'); L.push({species:'jelly',sea:true,lv,x:s.x,y:s.y,hp:pestStats('jelly',lv).hp,roam:null,champ:rollChamp('jelly'),born:G.t}); } } }
  for(const p of L){ if(!p.sea) continue;
    const near=Math.hypot(p.x-P.x,p.y-(P.y+6)), calm=!G.swim||pestCalm(p);
    if(near<20&&!calm){ enterBattle(p); return true; }
    if(near<95&&!calm) p.roam={x:P.x,y:P.y+6};
    else if(!p.roam||Math.hypot(p.roam.x-p.x,p.roam.y-p.y)<6||p.stuck>600){ p.stuck=0; p.roam=null;
      for(let i=0;i<10;i++){ const x=p.x+rnd(-90,90), y=p.y+rnd(-70,70); if(inSeaOk(x,y)){ p.roam={x,y}; break; } } }
    p.moving=false; if(!p.roam) continue;
    const dx=p.roam.x-p.x, dy=p.roam.y-p.y, d=Math.hypot(dx,dy)||1, sp=JELLY_SPEED*(near<95&&!calm?1.35:1)*dt, nx=p.x+dx/d*sp, ny=p.y+dy/d*sp;
    if(inSeaOk(nx,ny)){ p.x=nx; p.y=ny; p.face=dx>0; p.moving=true; } else p.stuck=(p.stuck||0)+dt;
    p.ring=(p.ring===undefined?rnd(0,1500):p.ring)-dt; if(p.ring<=0){ p.ring=1500; poolRipple(p.x,p.y+2,false); }
  }
  return false;
}
/* one in the water (drawPlace; x, y on the view, s her size there): just under it, see-through, its bell at the top */
function drawSeaPest(p,x,y,s){
  const t=G.t+(p.ph||(p.ph=Math.random()*6.3))*1000, bob=Math.sin(t/700)*1.6, k=0.4;
  b.save(); b.translate(x,y+10*s+bob); b.scale(s,s); if(p.face) b.scale(-1,1);
  if(p.champ) glowAt(0,-14,18,'#ff7050',0.35);
  b.globalAlpha=0.72; drawEnemyArt(b,p.species,0,0,k,enemyAnim(p.species,'walk')?{kind:'walk',t:t*0.6}:null); b.restore(); b.globalAlpha=1;
}
/* ---------- Cancer ---------- */
const crabBeaten=()=>!!(G.lore.beat&&G.lore.beat.cancer>0);
/* the next pest to turn up on the beach is him: a summer night, once he's been beaten, one at a time (spawnMtnPest) */
const crabNight=()=>G.area==='beach'&&season()==='summer'&&isNight()&&crabBeaten()&&!roamList().some(p=>p.species==='cancer')&&Math.random()<CANCER_P;
const atDockEnd=()=>{ const D=PLACES.beach.pond; return Math.hypot((G.player.x-D.x)/(D.rx+30),(G.player.y+9-D.y)/(D.ry+30))<1; };
/* the two who can join by now (the user, Dec 29): one of them with her before Cancer can be fought, both before the HOA President calls (63-sapling.js) */
const friendsIn=n=>(ALL_TEST||PARTY_TEST?9:(ivyStage()==='joined'?1:0)+(tituStage()==='joined'?1:0))>=n;
const CANCER_ALONE=[['amazed',"Whoa! The whole dock just moved."],['concerned',"(Something's under there. Something BIG.)"],['determined',"(...I'm not stomping on that by myself. I'd want a friend with me.)"]];
function dockTick(){
  const L=roamList(), i=isNight()?-1:L.findIndex(p=>p.species==='cancer'); if(i>=0) L.splice(i,1);      /* (gone by morning) */
  const at=!G.swim&&atDockEnd(); if(!at){ dockArmed=true; return false; }
  if(!dockArmed) return false; dockArmed=false;
  if(crabBeaten()||G.daily.dock===G.day||partyLevel()<CANCER_READY||G.poolSeq||G.cast) return false;
  if(!friendsIn(1)){ G.daily.dock=G.day; sfxAt('cancer_appears'); playStory(CANCER_ALONE.map(q=>({say:'kaitlyn',face:'kaitlyn-'+q[0],text:q[1]}))); return true; }      /* (not on her own: the user, Dec 29) */
  G.daily.dock=G.day; enemySheet('cancer'); sfxAt('cancer_appears');
  playStory([{say:'kaitlyn',face:'kaitlyn-concerned',text:"Whoa! The whole dock just moved."},
    {say:'kaitlyn',face:'kaitlyn-concerned',text:"There's something under there. Something big. Is it... wearing armor?"},{run:askDock}]);
  return true;
}
function askDock(){ ask={idx:0,top:0,kind:'dock'}; padVec={x:0,y:0}; padId=null; btnHeld=false; G.scene='ask'; }
const dockChoices=()=>[{id:'look',name:"Stomp on the boards"},{id:'no',name:"Back away slowly"}];
function dockAnswer(c){
  if(c&&c.id==='look') enterBattle({species:'cancer',lv:CANCER_LV,x:G.player.x,y:G.player.y,hp:pestStats('cancer',CANCER_LV).hp});
  else say("Maybe another day. With a bigger boot.");
}
/* ---------- Chumgrinder ---------- */
const sharkDay=()=>G.area==='beach'&&!G.indoors&&season()==='summer'&&dayOfSeason()===SHARK_DAY&&G.story.shark!==G.day;
const sharkSea=(x,y)=>{ const d=seaDepth(x,y+9); return d>=SHARK_DEEP[0]&&d<=SHARK_DEEP[1]; };
function sharkTick(dt){
  if(SHARK&&SHARK.pest&&(G.lore.beat.shark||0)>SHARK.beat){ G.story.shark=G.day; SHARK=null; autoSave(); }      /* (just beaten) */
  if(!sharkDay()){ SHARK=null; return false; }
  const P=G.player;
  if(!SHARK||SHARK.day!==G.day){ const s=seaSpot(sharkSea,150); if(!s) return false; enemySheet('shark'); SHARK={...s,day:G.day,to:null,hunt:false,ring:0,thump:0}; }
  const S=SHARK, d=Math.hypot(S.x-P.x,S.y-(P.y+6));
  if(G.daily.fin!==G.day&&d<330&&G.scene==='world'){ G.daily.fin=G.day; say(G.swim?"That's a fin. THAT'S A FIN!":"Is that a fin? Way out there?"); }
  S.calm=Math.max(0,(S.calm||0)-dt);
  if(!G.swim) S.hunt=false; else if(!S.hunt&&!S.calm&&Math.random()<SHARK_HUNT*dt/1000) S.hunt=true;
  if(G.swim&&d<26&&!S.calm){ S.hunt=false; S.calm=20000; S.beat=G.lore.beat.shark||0;
    S.pest={species:'shark',lv:PESTS.shark.lv,x:S.x,y:S.y,hp:pestStats('shark',PESTS.shark.lv).hp}; enterBattle(S.pest); return true; }
  if(S.hunt){ S.to={x:P.x,y:P.y+6}; S.thump-=dt; if(S.thump<=0){ S.thump=clamp(d*4,170,900); S.beatN=(S.beatN||0)+1; sharkThump(S.beatN%2); } }
  else if(!S.to||S.was||Math.hypot(S.to.x-S.x,S.to.y-S.y)<10){ S.to=null; for(let i=0;i<20;i++){ const x=S.x+rnd(-240,240), y=S.y+rnd(-150,150); if(sharkSea(x,y)){ S.to={x,y}; break; } } if(!S.to) S.to=seaSpot(sharkSea,0); }
  S.was=S.hunt; if(!S.to) return false;
  const dx=S.to.x-S.x, dy=S.to.y-S.y, l=Math.hypot(dx,dy)||1, v=(S.hunt?SHARK_CHASE:SHARK_SPEED)*dt, nx=S.x+dx/l*v, ny=S.y+dy/l*v;
  if(S.hunt?inSeaOk(nx,ny):seaDepth(nx,ny+9)>=40){ S.x=nx; S.y=ny; if(Math.abs(dx)>3) S.face=dx>0; } else if(!S.hunt) S.to=null;
  S.ring-=dt; if(S.ring<=0){ S.ring=S.hunt?110:260; poolRipple(S.x-(S.face?9:-9),S.y+1,true); }
  return false;
}
/* two low notes, closer together as it nears (its own two, a low thud and a lower one) */
function sharkThump(n){ blip(n?58:73,0.16,0.4,'triangle'); blip(n?29:36,0.2,0.35,'sine'); }
function sharkEnts(cam){
  if(!SHARK||!sharkDay()) return [];
  const S=SHARK;
  return [{y:S.y,f:()=>{ const x=S.x-cam.x, y=S.y-cam.y+Math.sin(G.t/420)*1.2, w=34;
    b.save(); b.translate(x,y); if(!S.face) b.scale(-1,1); drawShopPic('shark fin',0,-w*0.36,w,w); b.restore(); }}];
}
