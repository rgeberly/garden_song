/* ================================================================
   DIZZY, Sunshine's old brindle dog (Dec 19, 2026; her whole part: drafts/story-bible.md, section 2)
   She's in the opening (48-opening.js), and joins the party the morning after it (joinDizzy), slow and a little weak, till her second fall: the
   first night once the Heartwood's a Sapling (firstNight, below), after which she keeps to the rug. Her pictures are the user's own (drawing her, below).
   DIZ is where she is and what she's doing: x, y her feet (the garden's or the house's px), face (true: to the right), dir (0-7, which way she's
   walking; none: as face says), pose ('stand', 'walk', 'fall', 'lie', 'up'), sprawl (lying as she fell), wet (soaked through), t (ms into the
   pose), path (the points she's walking to), d (how far she's come).
   ================================================================ */
const DIZ={on:false,x:0,y:0,face:false,pose:'stand',wet:false,t:0,path:null,sp:0.04};
const DIZ_STEPS={door:[636,262],top:[627,275],foot:[598,328]};      /* garden px: the porch, the top of its steps and the foot */
const DIZ_RUG={x:283,y:296};                     /* house px: her end of the rug (the other's Ivy's), in her bed there */
const DIZ_FALL=1250, DIZ_UP=2500, DIZ_TRY=1900;                /* ms */
const dizzySet=o=>Object.assign(DIZ,{on:true,in:!!G.indoors,path:null,t:0,dir:undefined,sprawl:false,shutT:0,calm:0},o);
const dizzyTo=(x,y)=>{ DIZ.face=x>DIZ.x; DIZ.dir=dirFromVec(x-DIZ.x,y-DIZ.y); };        /* (turned to look at x,y) */
const dizzyGone=()=>{ DIZ.on=false; DIZ.path=null; };
const dizzyPose=p=>{ if(DIZ.pose!==p){ DIZ.pose=p; DIZ.t=0; } };
const dizzyGo=(path,sp)=>{ DIZ.path=path.map(p=>p.slice()); DIZ.sp=sp||0.04; DIZ.then='stand'; dizzyPose('walk'); };
/* (her tumble's sound: sfx/dizzy fall.wav once it's recorded; till then a scrabble of claws on the boards and a bump on each step) */
function dizzyFall(){ DIZ.path=null; DIZ.thuds=0; DIZ.calm=0; dizzyPose('fall'); dizzyVoice('yelp'); DIZ.rec=sfxAt('dizzy_fall')>0; if(!DIZ.rec){ scratchSound(5); sfx('whoosh',0.3); } }
/* lying where she fell, she cries (Dec 27: the user's recording, sfx/dizzy cry.wav, the moment 'dizzy_cry'): once through, a breath of quiet, and again,
   fainter the further off Kaitlyn is, till she's knelt beside her and stroked (DIZ.calm: when). In the ending and on the first night that's the end of it;
   in the opening she starts again a while after she's left alone (CRY.again), and whenever a scene puts her there afresh (dizzySet) */
const CRY={h:null,t:0,gap:[1100,2300],again:7000,near:90,far:460,least:0.12};
function dizzyCries(dt){
  const d=DIZ, down=d.on&&d.sprawl&&d.pose==='lie'&&d.in===!!G.indoors&&!d.shutT, by=!!KACT&&KACT.k==='kneel'&&Math.abs(G.player.x-d.x)<70&&Math.abs(G.player.y-d.y)<50;
  if(down&&by) d.calm=G.t; else if(down&&d.calm&&openingOn()&&!endingOn()&&G.t-d.calm>CRY.again) d.calm=0;
  const want=down&&!d.calm&&!(sleep&&sleep.phase);
  if(!want){ if(CRY.h){ CRY.h.set(0,0,0.25); const h=CRY.h; setTimeout(()=>h.stop(),900); CRY.h=null; } CRY.t=0; return; }
  const k=clamp(1-(Math.hypot(G.player.x-d.x,G.player.y-d.y)-CRY.near)/(CRY.far-CRY.near),CRY.least,1)*(G.scene==='story'&&story&&story.fade>0.9?0.3:1);
  CRY.t-=dt;
  if(CRY.h){ CRY.h.set(k,0,0.2); if(CRY.t<=0){ CRY.h.stop(); CRY.h=null; CRY.t=CRY.gap[0]+Math.random()*(CRY.gap[1]-CRY.gap[0]); } }
  else if(CRY.t<=0){ CRY.h=sfxLoopAt('dizzy_cry',k); const s=sfxList('dizzy_cry')[0]; CRY.t=CRY.h?Math.max(400,soundDur(s.key)*1000-60):4000; } }
/* her voice: lower than Bella's */
function dizzyVoice(k){ if(k==='whine'&&DIZ.on&&DIZ.sprawl&&DIZ.pose==='lie'&&sfxList('dizzy_cry').length) return;        /* (she's crying: her own recording) */ sndN++; if(!AC) return; const t=AC.currentTime, o=AC.createOscillator(), f=AC.createBiquadFilter(), g=AC.createGain();
  const L=k==='woof'?0.16:k==='yelp'?0.24:0.75; o.type=k==='whine'?'sine':'sawtooth'; f.type='bandpass'; f.Q.value=1.1; f.frequency.value=k==='woof'?620:1100;
  o.frequency.setValueCurveAtTime(k==='woof'?[250,330,170]:k==='yelp'?[520,900,560]:[430,640,560,470],t,L);
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(k==='woof'?0.5:k==='yelp'?0.2:0.12,t+0.03); g.gain.exponentialRampToValueAtTime(0.0001,t+L);
  if(k==='whine') o.connect(g); else { o.connect(f); f.connect(g); } g.connect(fxOut()); o.start(t); o.stop(t+L+0.02); }
function dizzyTick(dt){
  shadeTick(dt); dizzyCries(dt);
  if(!DIZ.on) return; DIZ.t+=dt;
  if(DIZ.pose==='fall'){ const n=[0.22,0.5,0.8].filter(k=>DIZ.t/DIZ_FALL>k).length; while((DIZ.thuds||0)<n){ DIZ.thuds=(DIZ.thuds||0)+1; if(!DIZ.rec){ thud(); if(DIZ.thuds===3) setTimeout(thud,90); } }
    if(DIZ.t>=DIZ_FALL){ [DIZ.x,DIZ.y]=DIZ_STEPS.foot; DIZ.face=false; DIZ.dir=undefined; DIZ.sprawl=true; dizzyPose('lie'); } }
  else if(DIZ.pose==='up'&&DIZ.t>=DIZ_UP){ DIZ.dir=undefined; DIZ.sprawl=false; dizzyPose('stand'); }
  if(DIZ.path){ let st=DIZ.sp*dt; while(DIZ.path.length&&st>0){ const [tx,ty]=DIZ.path[0], dx=tx-DIZ.x, dy=ty-DIZ.y, d=Math.hypot(dx,dy); if(Math.abs(dx)>1) DIZ.face=dx>0; if(d>1) DIZ.dir=dirFromVec(dx,dy); DIZ.d=(DIZ.d||0)+Math.min(d,st)/placeKait(DIZ.y);
      if(d<=st){ DIZ.x=tx; DIZ.y=ty; st-=d; DIZ.path.shift(); } else { DIZ.x+=dx/d*st; DIZ.y+=dy/d*st; st=0; } }
    if(!DIZ.path.length){ DIZ.path=null; dizzyPose(DIZ.then||'stand'); } }
}
/* where she is in what's being drawn, or null: the scene's own (DIZ), or, with the opening behind her, in the garden the first
   day and on her rug from then on (G.story.dizzy: the day it was) */
function dizzyHere(){
  if(G.area!=='garden') return null;
  if(openingOn()||endingOn()||NIGHT1.on) return DIZ.on&&DIZ.in===!!G.indoors?DIZ:null;          /* (in: put down indoors or out; lying outside by the steps, she showed in the house's wall: Dec 24) */
  const D=G.story&&G.story.dizzy; if(!D) return null;
  if(G.party.includes('dizzy')&&!isHurt('dizzy')) return G.indoors&&G.clock>=20*60?{...DIZ_RUG,face:false,pose:'lie',t:0}:null;      /* (out with her; asleep on the rug at night) */
  if(D===G.day&&DIZ.on) return G.indoors?null:DIZ;
  return G.indoors?{...DIZ_RUG,face:false,pose:'lie',t:0}:null;
}
const nearDizzy=()=>{ const d=!openingOn()&&!NIGHT1.on&&dizzyHere(); return !!d&&Math.hypot(G.player.x-d.x,G.player.y+(G.indoors?0:9)-d.y)<34; };
/* where Kaitlyn kneels to stroke her (the user, Dec 22: her hand on the back of Dizzy's head and neck, not the ground in front of her): her feet from Dizzy's
   in sheet px, Dizzy facing left and Kaitlyn right, measured: her hand in the kneel's stroking frames (8-16) is 43 right of her feet and 32.5 up on average,
   and Dizzy's neck is where it is in each picture (sprawled as she fell, curled up, standing). She's drawn in front of Dizzy meanwhile (dizzySortY).
   opToDizzy: a story's step that runs her there (through any points first). */
const DIZ_PET={sprawl:[-64,-1.5],lie:[-61,-0.5],stand:[-69,-21.5]};
function dizzyPetSpot(d){ const o=DIZ_PET[d.pose==='lie'?(d.sprawl?'sprawl':'lie'):'stand'], f=d.face?-1:1, q=G.indoors?houseKait(d.y)/SC/houseK():placeKait(d.y)/WORLD_ZOOM/SC;
  return {x:d.x+f*o[0]*q, y:d.y+o[1]*q-(G.indoors?0:12), flip:!!d.face}; }
const opToDizzy=(via=[])=>({run:()=>{ const s=dizzyPetSpot(DIZ); OP.mv=OP.mv.filter(v=>v.who!=='K'); OP.mv.push({who:'K',path:via.map(p=>p.slice()).concat([[s.x,s.y]]),run:true,dir:2}); }});
const dizzySortY=(d,ky)=>KACT&&KACT.k==='kneel'&&Math.abs(G.player.x-d.x)<60&&Math.abs(ky-d.y)<30?Math.min(d.y,ky-0.01):d.y;
const DIZ_SHUT=1100;                 /* ms her eye takes to close (DIZ.shutT: when it began; the ending) */
const DIZZY_PATS=["Good girl.","Who's a good girl? ...Yes. It's still you.","(Her tail thumps the floor, twice.)","You just rest, baby."];
function patDizzy(){ dizzyVoice('whine');
  if(dizzyCan()){ playStory(DIZW.join.concat([{run:()=>joinDizzy()},{popup:DIZW.joined,who:'dizzy'}])); return; }          /* (a game from before she could come along) */
  /* (she steps to where her hand reaches Dizzy's neck and goes down on one knee, if nothing's in the way there) */
  const d=dizzyHere(), s=d&&dizzyPetSpot(d), P=G.player, ok=s&&Math.hypot(s.x-P.x,s.y-P.y)<70&&!(G.indoors?houseSolid(s.x,s.y):solidAt(s.x,s.y+9)); let was=0;
  const go=ok?[{until:()=>{ const dt=Math.min(50,G.t-(was||G.t)); was=G.t; const dx=s.x-P.x, dy=s.y-P.y, dd=Math.hypot(dx,dy), st=WALK_SPEED*(G.indoors?WORLD_ZOOM*houseKait()/houseK():placePace())*dt;
      if(dd<=st||story.t>2500){ P.x=s.x; P.y=s.y; P.moving=false; return true; } P.x+=dx/dd*st; P.y+=dy/dd*st; P.dir=dirFromVec(dx,dy); P.moving=true; P.walkT+=dt; P.animT=P.walkT; return false; }},{run:()=>kaitAct('kneel',s.flip)},{wait:500}]:[];
  playStory(go.concat([{say:'kaitlyn',face:'kaitlyn-warm-smile',text:DIZZY_PATS[(G.day+(G.dizN=(G.dizN||0)+1))%DIZZY_PATS.length]},{run:()=>kaitRise()}])); }

/* ---------- in the party, for a while (the user, Dec 20) ----------
   Every word of it's in DIZW, to edit. G.story.dizFell: the day of her second fall; what level she'd got to is kept in G.story.dizLv, for
   when she leads (drafts/story-bible.md, "Without Kaitlyn"). dizzyTest('join'|'night') in the console tries them. */
const DIZW={
  join:[K('questioning',"You want to come along, Dizzy?"),K('big-smile',"Okay, okay! You can come. But we take it slow.")],
  joined:"Dizzy joins the party!",
  /* the first night */
  noise:[K('questioning',"...What was that?")],
  stay:[K('determined',"(Something's out in the garden.)"),K('warm-smile',"Stay here, Dizzy. I'll be right back.")],
  shadow:[K('furious',"HEY! Get away from there!")],
  fine:[K('concerned',"It's okay. The little tree's okay. ...But something's been digging at its roots."),K('questioning',"...Big for a raccoon.")],
  no:[K('amazed',"Dizzy, no! Wait there, I'm com-")],
  fell:[K('crying',"Oh no, no, no. Easy, girl. I've got you. I've got you.")],
  morning:[K('warm-smile',"Morning, Dizzy. ...Dizzy?")],
  cant:[K('concerned',"You can't get up, can you?"),K('sad',"It's okay. It's okay. You keep the rug warm, and I'll see to the garden.")],
  leaves:"Dizzy stays home to rest."};
const dizzyCan=()=>!!(G.story&&G.story.dizzy&&!G.story.dizFell&&G.story.opened!==false&&!G.allies.dizzy&&!NO_SAVE||DIZ_TEST.on);
const DIZ_TEST={on:false};
function joinDizzy(){ const was=G.story.dizLv; joinParty('dizzy',was?was.lv:1); if(was) G.allies.dizzy.xp=was.xp||0; dizzyGone(); DIZ_TEST.on=false; prebakeBattle(); }
function dizzyLeaves(){ const A=G.allies.dizzy; if(A) G.story.dizLv={lv:A.lv,xp:A.xp}; delete G.allies.dizzy; G.party=G.party.filter(x=>x!=='dizzy'); partySlots(); if(G.equip) delete G.equip.dizzy; G.story.dizFell=G.day; }
PARTY_INFO.dizzy={name:"Dizzy",skills:"Skills",attack:"Gum",pow:0.5,role:"Grandma's old dog with vertigo · can't learn new tricks · would follow you anywhere, slowly",
  base:{hp:24,mp:4,str:5,agi:2,def:3,int:2,luk:6},grow:{hp:3.5,mp:0.5,str:1.2,agi:0.4,def:0.9,int:0.4,luk:1}};
BORN_NAMES.dizzy="Dizzy"; SPEAKER.dizzy={name:"Dizzy",col:'#e0b890'}; TALK_VOICE.dizzy=[210,'sine']; PARTY_ART.dizzy=DIZZY_ART; if(typeof PARTY_PORTRAITS!=='undefined') PARTY_PORTRAITS.push('dizzy');
MEMBER_CLASS.dizzy="Very Good Girl"; READY_MS.dizzy=190; SPELL_COL.dizzy=['#c89a60','#ffe8c0']; ATTACK_MARK.dizzy='gums'; ATTACK_SOUND.dizzy='chomp';
CUTIN_COL.dizzy=['#2a1c10','#7a5630','#ffe8c8']; PORT_COL.dizzy=['#e0c8a0','#4a3018']; PORT_Z.dizzy=1.2; OPT_STATS.dizzy={str:1.3,int:0.1,def:1.2,agi:0.5,luk:0.4,mp:0.1,hp:0.4}; OPT_TWIN.dizzy=10;
ALLY_SKILLS.dizzy=[{id:'rest',name:"Rest",lv:1,mp:0,pose:'rest',heal:0.35,desc:"She turns round twice, lies down, and sighs. Heals 35% of her own max HP."}];
let IMG_DIZZY=null; function dizzySheet(){ if(!IMG_DIZZY) IMG_DIZZY=fetchImg('assets/sprites/dizzy.webp'); return IMG_DIZZY.complete&&IMG_DIZZY.naturalWidth?IMG_DIZZY:null; }

/* ---------- the first night ----------
   The next time she goes to bed once the Heartwood's a Sapling (3 roots) and Dizzy's with her: scratching, rain, something low and quick
   by the tree; Dizzy comes out after her, and falls. What it was is never said. */
const NIGHT1={on:false,shade:null};
const dizzyNight=()=>!openingOn()&&!endingOn()&&(G.allies.dizzy?!isHurt('dizzy'):!!G.story.dizzy&&!NO_SAVE)&&!G.story.dizFell&&hwPlanted()&&heartwoodStage()>=2;
function scratchSound(n){ if(!AC) return; const t0=AC.currentTime, v=0.5*volK('other'); for(let i=0;i<(n||7);i++){ const t=t0+i*0.13+Math.random()*0.05, s=AC.createBufferSource(), f=AC.createBiquadFilter(), g=AC.createGain(); s.buffer=noiseBuf; f.type='bandpass'; f.Q.value=3; f.frequency.setValueAtTime(1500+Math.random()*700,t); f.frequency.linearRampToValueAtTime(800,t+0.08);
    g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(v*(0.5+Math.random()*0.5),t+0.012); g.gain.exponentialRampToValueAtTime(0.0001,t+0.1); s.connect(f); f.connect(g); g.connect(AC.destination); s.start(t); s.stop(t+0.12); } }
function firstNight(){
  const H=GARDEN.heartwood, [fx,fy]=DIZ_STEPS.foot, rug={x:DIZ_RUG.x,y:DIZ_RUG.y,face:false,wet:false}; enemySheet('woo'); placeImg('garden');
  const shade=o=>({run:()=>{ NIGHT1.shade=o; }}), slip=(path,sp)=>({run:()=>{ NIGHT1.shade=Object.assign(NIGHT1.shade||{},{path:path.map(p=>p.slice()),sp}); }}), gone={until:()=>!NIGHT1.shade||!NIGHT1.shade.path};
  NIGHT1.on=true; NIGHT1.was=G.clock; NIGHT1.shade=null; OP.mv=[]; G.msgT=0;
  playStory([{fade:'out',ms:1},{run:()=>{ setMusic(null); G.clock=25*60+20; G.area='garden'; G.indoors=true; G.poolSeq=null; G.suit=G.wet=G.swim=false; houseImg(); place(HOUSE.wake.x,HOUSE.wake.y,4); dizzySet({...rug,pose:'lie'}); }},opReady,{wait:1500},
    {run:()=>scratchSound(8)},{wait:1900},{run:()=>scratchSound(11)},{wait:900},{fade:'in',ms:1600},{wait:600}].concat(DIZW.noise,
    [{run:()=>scratchSound(6)},{wait:900},{run:()=>dizzyPose('up')},{until:()=>DIZ.pose!=='up'},opWoof()],DIZW.stay,
    [opGo('K',[[244,430],[256,484]]),opDone('K'),{run:()=>sfxAt('door_open')},{fade:'out',ms:800},{run:()=>{ leaveHouse(); G.area='garden'; place(566,352,6); dizzyGone(); NIGHT1.shade={x:H.x+26,y:H.y+14,dig:true}; }},opReady,{run:()=>sfxAt('door_close')},{fade:'in',ms:1300},
      opGo('K',[[520,346],[H.x+96,H.y+66]],{dir:7}),opNear('K',60),{run:()=>scratchSound(9)},opDone('K'),{wait:900}],DIZW.shadow,
    [{run:()=>{ NIGHT1.shade.dig=false; NIGHT1.shade.look=true; }},{wait:1100},{run:()=>{ scratchSound(12); sfxAt('night_shade'); }},slip([[H.x-20,H.y-30],[H.x-60,H.y-96],[H.x-84,H.y-190]],0.34),gone,shade(null),{wait:900},opGo('K',[[H.x+10,H.y+40]],{run:true,dir:0}),opDone('K'),{wait:700}],DIZW.fine,
    [{wait:400},{run:()=>{ sfxAt('door_open'); dizzySet({x:DIZ_STEPS.door[0],y:DIZ_STEPS.door[1],face:false,pose:'stand',wet:false}); }},opFace(2),{wait:500},opWoof(),{wait:500},{run:()=>dizzyGo([DIZ_STEPS.top],0.016)}],DIZW.no,
    [opFallCam,opClose(1.9),{until:()=>!DIZ.path},{run:dizzyFall},{wait:900},opLookBack,{until:()=>DIZ.pose!=='fall'},opToDizzy([[520,340]]),opClose(1.6),opDone('K'),opKneel,opWoof('whine'),{wait:1700}],DIZW.fell,[opWoof('whine'),{wait:900},{fade:'out',ms:2400},opClose(1,true),{wait:900},
      {run:()=>{ sleep={phase:'night',t:0,early:false,nap:0}; G.clock=NIGHT1.was; wakeUp(); sleep=null; dizzyLeaves(); dizzySet({...rug,pose:'lie'}); }},{wait:900},{fade:'in',ms:1600},{wait:500},opFace(2),{wait:500}],DIZW.morning,
    [{wait:700},opGo('K',[[256,318]],{dir:2}),opDone('K'),{run:()=>{ DIZ.pose='up'; DIZ.t=0; DIZ.try=true; }},{wait:DIZ_TRY},{run:()=>{ DIZ.try=false; DIZ.pose='lie'; }},opWoof('whine'),{wait:800}],DIZW.cant,[{popup:DIZW.leaves},{run:()=>{ NIGHT1.on=false; NIGHT1.shade=null; dizzyGone(); }},{wait:1}]));
  story.fade=1; }
/* the thing by the tree: low, long-limbed, a little like a child on its hands and knees, and never clear */
function shadeTick(dt){ const s=NIGHT1.shade; if(!s||!s.path) return; let st=s.sp*dt; while(s.path.length&&st>0){ const [tx,ty]=s.path[0], dx=tx-s.x, dy=ty-s.y, d=Math.hypot(dx,dy); s.left=dx<0; if(d<=st){ s.x=tx; s.y=ty; st-=d; s.path.shift(); } else { s.x+=dx/d*st; s.y+=dy/d*st; st=0; } } if(!s.path.length) s.path=null; }
let IMG_SHADE=null;
const shadePic=()=>{ if(!IMG_SHADE&&typeof SHADE_ART!=='undefined') IMG_SHADE=fetchImg('assets/sprites/shade.webp'); return IMG_SHADE&&imgOk(IMG_SHADE)?IMG_SHADE:null; };
startGame=(was=>function(){ const r=was.apply(this,arguments); setTimeout(shadePic,5000); return r; })(startGame);      /* (fetched soon after a game opens, so it's there when it's wanted) */
/* its picture: the Onighee's own crawl, small and all but black (python tools/build_shade.py); hurrying off it scuttles, digging it paws at the ground, else it only breathes */
const SHADE_TALL=30, SHADE_STRIDE=62;
function drawShade(c,s,x,y,k){
  const im=shadePic(); if(im){ const t=G.t, run=!!s.path, W=SHADE_ART.walk, L=run||s.dig?W:SHADE_ART.still, n=L.length, pp=(v,a,z)=>{ const m=z-a, q=Math.floor(v)%(2*m); return a+(q>m?2*m-q:q); };
      if(run){ const d=s.px===undefined?0:Math.hypot(s.x-s.px,s.y-s.py); s.gone=(s.gone||0)+d; } s.px=s.x; s.py=s.y;
      const i=run?Math.floor((s.gone||0)/SHADE_STRIDE*n)%n:s.dig?pp(t/52,1,4):pp(t/210,0,n-1), f=L[i], z=SHADE_TALL*k/SHADE_ART.tall, dir=s.left===false?-1:1; c.save(); c.translate(x,y);
      const g=c.createRadialGradient(0,0,1,0,0,24*k); g.addColorStop(0,'rgba(6,4,12,.55)'); g.addColorStop(1,'rgba(6,4,12,0)'); c.save(); c.scale(1,0.34); c.fillStyle=g; c.beginPath(); c.arc(0,0,24*k,0,TAU); c.fill(); c.restore();
      c.scale(z*dir,z); c.imageSmoothingEnabled=true; c.globalAlpha*=0.86; c.drawImage(im,f[0],f[1],f[2],f[3],-f[4],-f[5],f[2],f[3]);
      if(s.look||run){ const blink=!run&&(t%3700)<130; if(!blink){ f[6].forEach(([ex,ey])=>{ const X=ex-f[4], Y=ey-f[5], e=c.createRadialGradient(X,Y,0.3,X,Y,5.4); e.addColorStop(0,'rgba(216,240,255,.85)'); e.addColorStop(0.35,'rgba(216,240,255,.4)'); e.addColorStop(1,'rgba(216,240,255,0)'); c.fillStyle=e; c.beginPath(); c.arc(X,Y,5.4,0,TAU); c.fill(); }); } }      /* (soft, as the rest of it is) */
      c.restore(); return; }
  const t=G.t, run=!!s.path, q=run?Math.sin(t/38):s.dig?Math.sin(t/70):0, dir=s.left===false?1:-1; c.save(); c.translate(x,y); c.scale(k*dir,k); c.globalAlpha=0.9;
  const g=c.createRadialGradient(0,-11,2,0,-11,26); g.addColorStop(0,'rgba(8,6,16,.75)'); g.addColorStop(1,'rgba(8,6,16,0)'); c.fillStyle=g; c.beginPath(); c.ellipse(0,-9,26,17,0,0,TAU); c.fill();
  c.strokeStyle='#07060d'; c.lineCap='round'; c.lineJoin='round'; c.lineWidth=2.6;                                       /* (its limbs, too many joints in them) */
  [[7,-12,14+q*5,-15-Math.abs(q)*3,15+q*7,0],[5,-11,10-q*5,-14,8-q*7,0],[-8,-11,-14-q*4,-16,-15-q*7,0],[-6,-10,-9+q*4,-13,-6+q*7,0]].forEach(([a,b1,c1,d,e,f])=>{ c.beginPath(); c.moveTo(a,b1); c.quadraticCurveTo(c1,d,e,f); c.stroke(); });
  c.fillStyle='#07060d'; c.beginPath(); c.ellipse(-1,-12,10.5,6+Math.sin(t/240)*0.5,-0.12,0,TAU); c.fill(); c.beginPath(); c.arc(10,-16+(s.dig?3+q*1.6:0),5.6,0,TAU); c.fill();
  for(let i=0;i<5;i++){ c.beginPath(); c.moveTo(7+i*1.3,-20); c.quadraticCurveTo(2-i,-21+i*2,-3+i+Math.sin(t/160+i)*1.6,-13+i*1.4); c.lineWidth=1.1; c.stroke(); }                     /* (hair, hanging) */
  if(s.look||run){ c.fillStyle='#d8f0ff'; c.globalAlpha=0.9; c.beginPath(); c.arc(11.5,-16.5,1,0,TAU); c.arc(8,-16.3,1,0,TAU); c.fill(); }
  c.restore(); }
function dizzyTest(step){ if(!ALL_TEST&&!PARTY_TEST) return "Open the game with ?alltest first."; G.story.dizzy=G.story.dizzy||Math.max(1,G.day-1); delete G.story.dizFell;
  if(step==='join'){ DIZ_TEST.on=true; delete G.allies.dizzy; if(G.party.length>=PARTY_MAX) G.party=G.party.slice(0,PARTY_MAX-1); G.area='garden'; G.indoors=true; houseImg(); place(DIZ_RUG.x-24,DIZ_RUG.y+14,2); G.scene='world'; return "Pat her."; }
  if(step==='night'){ if(!G.allies.dizzy){ if(G.party.length>=PARTY_MAX) G.party=G.party.filter(x=>x!=='tex'); partySlots(); joinDizzy(); } firstNight(); return "The first night."; }
  return "Steps: join, night"; }

/* ---------- drawing her ----------
   Her own sheets (the user's, Dec 20; tools/build_dizzy.py makes DIZZY_MAP): standing, limping and a sad little run, the eight ways; her tumble
   down the steps, and asleep. She limps, or runs when she's going at DIZ_RUN px a ms or more, her steps paced by how far she's come (DIZ.d). */
const DIZ_RUN=0.062, DIZ_STRIDE={walk:27,run:30};      /* (px a stride, where Kaitlyn's full size) */
const DIZ_IMG={}, DIZ_DIRS=['up','northeast','east','southeast','down','southwest','west','northwest'];
function dizzyMapImg(wet){ const k=wet===2?'soaked':wet?'wet':'dry'; if(!DIZ_IMG.dry) DIZ_IMG.dry=fetchImg(DIZZY_MAP.img); if(!imgOk(DIZ_IMG.dry)) return null; if(DIZ_IMG[k]) return DIZ_IMG[k];
  const im=DIZ_IMG.dry, cv=document.createElement('canvas'); cv.width=im.naturalWidth; cv.height=im.naturalHeight; const c=cv.getContext('2d'); c.drawImage(im,0,0);        /* (soaked: her coat darker and cooler, made once; her own soaked drawing, wet 2, is part of the way there already, so both come out alike) */
  c.globalCompositeOperation='multiply'; c.fillStyle=wet===2?'#d4d2dc':'#bcb9c4'; c.fillRect(0,0,cv.width,cv.height); c.globalCompositeOperation='destination-in'; c.drawImage(im,0,0); return DIZ_IMG[k]=cv; }
/* as a puppy, in the ending: standing, or running flat out */
let DIZ_PUP=null; const pupImg=()=>DIZ_PUP||(DIZ_PUP=fetchImg(DIZZY_PUP.img));
function drawPuppy(c,d,x,y,s){ const im=pupImg(); if(!imgOk(im)) return; const R=DIZZY_PUP.rows, k=s/WORLD_ZOOM/SC, run=d.pose==='walk', row=run?R['run_'+DIZ_DIRS[dizDir(d)&7]]:R[d.face?'idle_east':'idle_west'],
    [sx,sy,w,h,ox,oy]=row[run?Math.floor((d.d||0)/DIZ_PUP_STRIDE/DIZZY_PUP.strides.run%1*row.length):0];
  c.save(); c.translate(x,y+(run?0:-Math.abs(Math.sin(G.t/150))*2.2*s)); c.scale(k,k); c.imageSmoothingEnabled=true; c.drawImage(im,sx,sy,w,h,ox,oy,w,h); c.restore(); }          /* (standing she can't keep still) */
const DIZ_PUP_STRIDE=26;
/* standing soaked through, side on: she's drawn so (R.wet), shivering, not just darkened */
const dizSoaked=d=>!!d.wet&&d.pose!=='walk'&&d.pose!=='lie'&&d.pose!=='fall'&&d.pose!=='up'&&dizDir(d)%4===2;
const dizDir=d=>d.dir!==undefined?d.dir:d.face?2:6;
/* the frame she's in: [x,y,w,h, its top left from her feet, turned round or not] */
function dizzyFrame(d){ const R=DIZZY_MAP.rows, at=(row,i,flip)=>{ i=Math.max(0,Math.min(row.length-1,i)); return [...row[i],!!flip,i]; }, T=R.tumble, n=T.length;
  if(d.pose==='fall') return at(T,Math.floor(clamp(d.t/DIZ_FALL,0,0.999)*n),false);
  if(d.pose==='lie') return d.sprawl?at(T,n-1,d.face):at(R.sleep,Math.floor(G.t/170)%R.sleep.length,d.face);
  if(d.pose==='up'){ const q=clamp(d.t/DIZ_UP,0,1); if(d.try) return at(R.up,3+Math.round(Math.sin(clamp(d.t/DIZ_TRY,0,1)*Math.PI)*9),d.face);                     /* (try: she can't, quite) */
    if(d.sprawl) return q<0.12?at(T,n-1,d.face):at(R.up,8+Math.floor((q-0.12)/0.88*(R.up.length-8)),d.face); return at(R.up,Math.floor(q*R.up.length),d.face); }      /* (her own getting up, Dec 25: her head, her front legs, then her back ones) */
  if(dizSoaked(d)) return at(R.wet,Math.floor(G.t/75)%R.wet.length,d.face);
  const dir=DIZ_DIRS[dizDir(d)&7], kind=d.pose==='walk'?(d.sp>=DIZ_RUN?'run':'walk'):'idle', row=R[kind+'_'+dir];
  return at(row,kind==='idle'?folkIdleAt(row.length,4111):Math.floor(((d.d||0)/DIZ_STRIDE[kind]/DIZZY_MAP.strides[kind]%1)*row.length)); }
/* her shadow (the user, Dec 24: walking, it lay away from her paws, as it was laid like a person's, from two feet close together): the body's own soft
   shape on the ground under her, along the way she stands, and by day carried on a little the way the sun throws it. DIZ_FEET, by the way she faces:
   its middle above her nearest paw, how wide and deep, its slope, and how tall she is there, sheet px */
const DIZ_FEET={up:[-6,17,13,0,60],northeast:[-13,34,10,-0.55,62],east:[-6,45,10,0,58],southeast:[-13,34,10,0.55,62],down:[-6,17,13,0,60],southwest:[-13,34,10,-0.55,62],west:[-6,45,10,0,58],northwest:[-13,34,10,0.55,62],lie:[-7,48,11,0,34],sprawl:[-15,50,11,-0.3,26]};
function dizzyShade(c,d,x,y,k,indoors,flip){
  if(shSkip(c)) return; const lying=d.pose==='lie'||d.pose==='up', [cy,rx,ry,m0,tall]=DIZ_FEET[lying?(d.sprawl||d.pose==='up'?'sprawl':'lie'):DIZ_DIRS[dizDir(d)&7]], m1=flip?-m0:m0;
  const rgb=shadeRGB().join(','), s=shadeSun(), L=shK(c); c.save(); c.translate(x,y); c.scale(k,k);
  if(s.strength>0&&!indoors){ const X=tall*s.len*s.gx, Y=tall*s.len*s.gy*GROUND_TILT, n=10; c.save(); c.globalAlpha=Math.min(1,0.34*s.strength*wxShade()*L); c.fillStyle='rgb('+rgb+')'; c.transform(1,m1,0,1,0,cy); c.beginPath();
    for(let i=0;i<=n;i++){ const u=i/n, z=0.84-0.12*u, ex=X*u, ey=(Y-m1*X)*u; c.moveTo(ex+rx*z,ey); c.ellipse(ex,ey,rx*z,ry*z,0,0,TAU); } c.fill(); c.restore(); }
  c.save(); c.globalAlpha=Math.min(1,L); c.transform(1,m1,0,1,0,cy); c.scale(rx/22,ry/22); const g=c.createRadialGradient(0,0,0,0,0,22); g.addColorStop(0,'rgba('+rgb+',.46)'); g.addColorStop(.6,'rgba('+rgb+',.28)'); g.addColorStop(1,'rgba('+rgb+',0)');
  c.fillStyle=g; c.beginPath(); c.arc(0,0,22,0,TAU); c.fill(); c.restore(); c.restore(); }
/* x, y: her feet; s: the size of things there */
function drawDizzy(c,d,x,y,s,indoors){
  const im=dizzyMapImg(dizSoaked(d)?2:d.wet); if(!im) return; const F=dizzyFrame(d), [sx,sy,w,h,ox,oy,flip]=F, k=s/WORLD_ZOOM/SC;
  if(d.pose==='fall'){ const q=clamp(d.t/DIZ_FALL,0,1), [x0,y0]=DIZ_STEPS.top, [x1,y1]=DIZ_STEPS.foot, e=q*q*(3-2*q); x+=x0+(x1-x0)*e-d.x; y+=y0+(y1-y0)*e-d.y-Math.abs(Math.sin(q*Math.PI*3))*5*s*(1-q); }
  if(d.wet&&!dizSoaked(d)) x+=Math.sin(G.t/26)*0.3*s;                                                    /* (shivering) */
  if(!hlDrawing){ if(d.pose==='fall') spriteShadow(c,im,sx,sy,w,h,ox,oy,x,y,k,true); else dizzyShade(c,d,x,y,k,indoors,flip); }
  c.save(); c.translate(x,y); if(flip) c.scale(-1,1); c.scale(k,k); c.imageSmoothingEnabled=true; c.drawImage(im,sx,sy,w,h,ox,oy,w,h);
  /* her eye closing, as she lies where she fell (the ending): a lid of her own grey coming down over it, then its dark line (her eye is x 20-24, y 37-39 of that picture) */
  if(d.shutT&&d.sprawl&&d.pose==='lie'&&!hlDrawing){ const q=clamp((G.t-d.shutT)/DIZ_SHUT,0,1); c.fillStyle='#a5998f'; c.fillRect(ox+19.6,oy+36.6,5.8,3.5*q); if(q>=1){ c.fillStyle='#4a3a30'; c.fillRect(ox+20,oy+39.3,5,0.9); } }
  c.restore();
}
/* among everyone in the garden (its px) or the house (at: its px to the view's, k: view px a house px) */
function dizzyGardenEnts(cam){ const S=NIGHT1.shade, L=S&&!G.indoors?[{y:S.y,f:()=>drawShade(b,S,S.x-cam.x,S.y-cam.y,placeKait(S.y)/WORLD_ZOOM*1.15)}]:[], d=!G.indoors&&dizzyHere(); if(KACT&&KACT.bag&&!G.indoors) L.push(bagEnt(cam)); return d?L.concat([dizzyEnt(d,d.x-cam.x,d.y-cam.y,placeKait(d.y))]):L; }
const dizzyEnt=(d,x,y,s)=>({y:dizzySortY(d,G.player.y+9),o:'dizzy',sh:c=>drawDizzyShadow(c,d,x,y,s),f:()=>drawDizzy(b,d,x,y,s)});
function drawDizzyShadow(c,d,x,y,s){ if(!dizzyMapImg(d.wet)||d.pose==='fall') return; dizzyShade(c,d,x,y,s/WORLD_ZOOM/SC,G.indoors,dizzyFrame(d)[6]); }
/* her bed, by the fire (the user, Dec 24; the user's pick: tools/build_dog_bed.py, P 6 px a house px, 72 x 48 of them, its cushion's middle at 36,25): all of
   it behind her, and its front wall over her. It's always there, whoever's in it; only its foot is solid (houseSolid, 15-house.js) */
const DIZ_BED={x:287,y:290,rx:29,ry:9.5}; let IMG_DOG_BED=null; const dogBedImg=()=>IMG_DOG_BED||(IMG_DOG_BED=fetchImg('assets/sprites/dog_bed.webp'));
const inDogBed=(x,y)=>((x-DIZ_BED.x)/DIZ_BED.rx)**2+((y-DIZ_BED.y)/DIZ_BED.ry)**2<1, dogBedSolid=(x,y)=>inDogBed(x,y)&&!inDogBed(G.player.x,G.player.y);      /* (never keeping her in) */
function dogBedEnts(at){ const im=dogBedImg(); if(!imgOk(im)) return []; const [x,y]=at(DIZ_BED.x,DIZ_BED.y), k=houseK(), w=im.naturalWidth/2, h=im.naturalHeight;
  const lay=i=>{ b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(im,i*w,0,w,h,x-36*k,y-25*k,72*k,48*k); };
  return [{y:DIZ_BED.y-DIZ_BED.ry,f:()=>{ b.save(); b.globalAlpha=0.3; b.fillStyle='#24160c'; b.beginPath(); b.ellipse(x+1.5*k,y+3.5*k,33*k,14*k,0,0,TAU); b.fill(); b.restore(); lay(0); }},{y:DIZ_RUG.y+0.5,f:()=>{ const d=dizzyHere(); if(!(d&&d.pose==='lie'&&Math.hypot(d.x-DIZ_RUG.x,d.y-DIZ_RUG.y)<6)) return lay(1); b.save(); b.beginPath(); b.rect(x-14*k,y-40*k,60*k,80*k); b.clip(); lay(1); b.restore(); }}]; }      /* (asleep in it, her chin lies on top of its side, at the left: the user, Dec 24) */
function dizzyHouseEnts(at){ const d=dizzyHere(), bed=dogBedEnts(at); if(!d) return bed; const [x,y]=at(d.x,d.y); return [...bed,{y:dizzySortY(d,G.player.y),o:'dizzy',f:()=>drawDizzy(b,d,x,y,houseKait(d.y)*WORLD_ZOOM,true)}]; }
