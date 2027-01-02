/* ================================================================
   BATTLE
   The party (Kaitlyn and up to four friends, G.party) against a pest and maybe a few
   of its friends (B.foes, never more than the party). Every round, everyone still
   standing acts once, quickest (Agility) first: party members pick Attack, Skills,
   Meditate, Items or Flee, then who it's for when there's a choice; each pest uses
   one of its skills (PESTS). Poison, sleep and the like (STATUS) tick at the start
   of each turn. If Kaitlyn falls the fight is lost; a friend who falls goes home
   hurt for a couple of days.
   ================================================================ */
/* the foe in focus (being hit, or acting): about its middle; see focus() */
let EX=262, EY=210;
/* Where the party stands (feet): one fixed spot for each of the five party spots
   (G.slots), top to bottom, an arrowhead with the middle one (Kaitlyn's, to begin with)
   at its tip. Whoever is in a spot stands there, however many are along.
   The foes stand on the right; four or
   five follow one of BATTLE_LAYOUTS (the first pest's spot first). */
/* (spread a little further apart top to bottom; Kaitlyn's spot, the middle, a little lower
   so she doesn't hide the face of whoever stands above her) */
const PARTY_SPOTS=[[86,194],[42,229],[132,270],[40,301],[88,334]];
const FOE_FORM={1:[[262,262]],2:[[250,236],[300,300]],3:[[300,206],[238,258],[306,316]]};   /* three zigzag so none hides another */
const BATTLE_LAYOUTS={
  rows: {4:[[240,262],[222,204],[228,318],[306,262]],              /* three in front, two behind */
         5:[[240,262],[222,204],[228,318],[306,232],[312,292]]},
  arrow:{4:[[232,262],[276,214],[276,310],[320,262]],              /* an arrowhead pointing at the party */
         5:[[232,262],[276,214],[276,310],[318,238],[320,288]]}};
let BATTLE_LAYOUT='rows';
const foeForm=n=>WIDE?wideFoes(n):n>3?BATTLE_LAYOUTS[BATTLE_LAYOUT][n]:FOE_FORM[n];
/* how big pests are drawn in a fight: each kind always the same, however many there are (it went from full size alone down to two thirds in
   a five, so the same rat seemed to grow and shrink from one fight to the next: the user, Dec 22); a boss bigger. Standing further back or
   nearer changes it only FOE_DEPTH as much as the party */
const FOE_SCALE=0.82, BOSS_SCALE=1, FOE_DEPTH=0.4;
const foeSize=(sp,y)=>(PESTS[sp].boss?WIDE?WIDE_BOSS_SCALE:BOSS_SCALE:WIDE?WIDE_FOE_SCALE:FOE_SCALE)*(PESTS[sp].size||1)*(1+(depthScale(y)-1)*FOE_DEPTH);
const FLY_LIFT=30;   /* flyers hover this high over their shadow */
/* the backdrop's depth: anyone standing further back (higher up) is drawn a little smaller,
   anyone nearer a little bigger, all the same at Kaitlyn's usual spot */
let DEPTH_Y=262, DEPTH_K=0.0013;                    /* (these, HORIZON, PARTY_SPOTS and BWIN have wide numbers too: placeBattle, 58-wide-fields.js) */
const depthScale=y=>clamp(1+(y-DEPTH_Y)*DEPTH_K,0.8,1.1);
/* The spots above are for a screen of LH. On a taller one (the windows sit lower) the
   field stretches down to fill the space: everyone spreads out top to bottom, keeping the
   size their spot gives them. The same on every backdrop. */
const FIELD_TOP=196, FIELD_BOT=330;
function fieldY(y){
  const dn=Math.max(0,BAND_BOT()-LH), top=FIELD_TOP+dn*0.15, bot=FIELD_BOT+dn*0.9;
  return top+(y-FIELD_TOP)*(bot-top)/(FIELD_BOT-FIELD_TOP);
}
const CMDS=['attack','skills','meditate','focus','items','flee'];
let CMD_VIS=5;                       /* rows the commands window shows; it scrolls to the rest (Flee); six, closer together, with Team Up among them (teamCmds, 123-team-attacks.js) */
const KILL_CHANCE=0.10;              /* Ivy's venom can finish a (non-boss) foe outright */
const EXTRA_FOE=0.7;                 /* the chance of one more pest for each friend along */
/* how many pests a full party of five meets: n pests, w the chance in 100 */
const FULL_PARTY_FOES=[{n:1,w:10},{n:2,w:20},{n:3,w:40},{n:4,w:20},{n:5,w:10}];
let B=null;
const listAnd=L=>L.length<2?L.join(''):L.slice(0,-1).join(", ")+" and "+L[L.length-1];
/* kinds: exactly which pests (for tests); otherwise friends of the pest may tag along */
/* ---------- into a battle ----------
   The screen as it was freezes, flashes, and shatters: its pieces spin away from the
   middle and fall into the dark, with streaks of light bursting out. The battle is set up
   in the dark (startBattle, when BI_SETUP comes), then fades in over BI_FADE. Anything slow
   to set up happens out of sight. */
const BI_FLASH=170, BI_SETUP=900, BI_FADE=420, BI_COLS=7, BI_ROWS=12;
let BI=null;
function enterBattle(pest,kinds){
  const cv=m.canvas, snap=document.createElement('canvas'); snap.width=cv.width; snap.height=cv.height;
  snap.getContext('2d').drawImage(cv,0,0);
  const W=cv.width, H=cv.height, ox=W/2, oy=H*0.45, pw=W/BI_COLS, ph=H/BI_ROWS, shards=[];
  for(let r=0;r<BI_ROWS;r++) for(let c=0;c<BI_COLS;c++){
    const x=c*pw, y=r*ph, cx=x+pw/2-ox, cy=y+ph/2-oy, d=Math.hypot(cx,cy)||1, sp=rnd(0.5,1.1)*W/1000;
    shards.push({x,y,w:pw,h:ph,vx:cx/d*sp+rnd(-0.1,0.1)*W/1000,vy:cy/d*sp*0.7-rnd(0.1,0.35)*W/1000,
      vr:rnd(-0.006,0.006),delay:(d/Math.hypot(ox,oy))*120+rnd(0,40)}); }
  BI={t:0,pest,kinds,snap,shards,ox,oy,set:false};
  enemySheet(pest.species); pestPool().forEach(enemySheet);      /* (any pest that might join, loading while the screen shatters) */
  G.scene='battleIn'; sfx('battle_start'); if(PESTS[pest.species].boss) sfx('cinematic_impact'); setMusic(PESTS[pest.species].music||(PESTS[pest.species].boss?'boss':typeof catGrim==='function'&&catGrim()?'graveyard_battle':'battle'));
}
/* drawn over the whole screen, after everything else */
function drawBattleIn(dt){
  const I=BI; if(!I) return; I.t+=dt;
  const c=m, W=c.canvas.width, H=c.canvas.height, t=I.t;
  c.save(); c.setTransform(1,0,0,1,0,0); c.fillStyle='#000'; c.fillRect(0,0,W,H);
  if(t<BI_FLASH){                                 /* the frozen screen, flashing white */
    c.drawImage(I.snap,0,0); c.fillStyle='rgba(255,255,255,'+(0.75*Math.sin(Math.PI*t/BI_FLASH))+')'; c.fillRect(0,0,W,H); }
  else {
    const g=W/1000*0.0016, k=t-BI_FLASH;
    /* streaks of light bursting out from the middle */
    c.globalCompositeOperation='lighter';
    let sd=7; const r=()=>(sd=(sd*16807+11)%2147483647)/2147483647;
    for(let i=0;i<26;i++){ const a=r()*TAU, len=(0.2+r()*0.5)*W, p=Math.min(1,k/260), fade=Math.max(0,1-k/520);
      if(fade<=0) break; const r0=p*len*0.9, r1=r0+len*0.35*(1-p*0.5);
      c.strokeStyle='rgba(255,240,200,'+(0.9*fade)+')'; c.lineWidth=(3+r()*5)*W/1000*SC; c.lineCap='round';
      c.beginPath(); c.moveTo(I.ox+Math.cos(a)*r0,I.oy+Math.sin(a)*r0); c.lineTo(I.ox+Math.cos(a)*r1,I.oy+Math.sin(a)*r1); c.stroke(); }
    c.globalCompositeOperation='source-over';
    /* the pieces, spinning off and falling, shrinking and darkening as they go */
    I.shards.forEach(s=>{ const u=Math.max(0,k-s.delay); if(u<=0){ c.drawImage(I.snap,s.x,s.y,s.w,s.h,s.x,s.y,s.w,s.h); return; }
      const x=s.x+s.w/2+s.vx*u, y=s.y+s.h/2+s.vy*u+g*u*u, sc=Math.max(0,1-u/700), a=Math.max(0,1-u/620);
      if(a<=0) return;
      c.save(); c.translate(x,y); c.rotate(s.vr*u); c.scale(sc,sc); c.globalAlpha=a;
      c.drawImage(I.snap,s.x,s.y,s.w,s.h,-s.w/2,-s.h/2,s.w,s.h);
      c.strokeStyle='rgba(255,255,255,.55)'; c.lineWidth=2*W/1000*SC/2; c.strokeRect(-s.w/2,-s.h/2,s.w,s.h);
      c.fillStyle='rgba(0,0,0,'+(1-a)*0.6+')'; c.fillRect(-s.w/2,-s.h/2,s.w,s.h);
      c.restore(); });
  }
  c.restore();
  /* in the dark: the battle is set up, then fades in */
  if(t>=BI_SETUP&&!I.set){ I.set=true; startBattle(I.pest,I.kinds,true); BI=null; B.introT=0; B.arrT=0; }      /* (they arrive as it opens: 84-feel.js) */
}
/* the battle fading in from black (over the windows and buttons too) */
function drawBattleFadeIn(dt){
  if(!B||B.introT==null||B.introT>=BI_FADE) return;
  B.introT+=Math.min(dt,40);
  const c=m, a=1-clamp(B.introT/BI_FADE,0,1); if(a<=0) return;
  c.save(); c.setTransform(1,0,0,1,0,0); c.fillStyle='rgba(0,0,0,'+a+')'; c.fillRect(0,0,c.canvas.width,c.canvas.height); c.restore();
}
/* a boss with `few` (the ones the story asks for: Cancer, the HOA President) by how many of the party are there: its HP and attack
   were set for four or five, and at that point she may have only Ivy. [none, one, two...] */
const FEW_HP=[1,0.42,0.6,0.8,0.95,1], FEW_ATK=[1,0.7,0.82,0.92,1,1];
function startBattle(pest,kinds,quiet){
  padVec={x:0,y:0}; padId=null; btnHeld=false;        /* a held pad must not scroll the menu */
  const slots=partySlots(), party=G.party.filter(id=>!isHurt(id)), boss=!!PESTS[pest.species].boss;
  const spot={}; slots.forEach((id,i)=>{ if(id) spot[id]=i; });       /* each one's spot (PARTY_SPOTS) */
  /* one more for each extra member, most of the time; a full party of five meets 1-5
     (FULL_PARTY_FOES) */
  /* a pest she ran from brings the same company back, at the same levels and as grumpy
     (pest.enc, kept when she flees: endBattle) */
  const enc=!kinds&&pest.enc&&pest.enc[0]&&pest.enc[0].sp===pest.species?pest.enc:null;
  if(enc) kinds=enc.map(e=>e.sp);
  if(!kinds){ kinds=[pest.species];
    const pk=PESTS[pest.species].pack, two=party.length<3; if(pk) for(let i=ri(pk[0],two?pk[0]:pk[1]);i>0;i--) kinds.push(pest.species);   /* (a pack comes together; the least of it, and nobody else with it, for one or two of the party: three Ghost Crabs could wear a Lv.6 pair down, Dec 25) */
    if(PESTS[pest.species].friends&&Math.random()<PESTS[pest.species].friends) for(let i=ri(1,2);i>0;i--) kinds.push(pest.species);          /* (Bingbong, now and then) */
    const more=boss||two&&kinds.length>1?0:party.length===5?pickWeighted(FULL_PARTY_FOES).n-1
      :Array.from({length:party.length-1}).filter(()=>Math.random()<EXTRA_FOE).length;
    for(let i=0;i<more&&kinds.length<(pest.sea?3:5);i++){ const pool=(pest.sea?['jelly']:G.area==='trail'?areaPool(pest.y):pestPool()).filter(k=>!(PESTS[k].one&&kinds.includes(k)));   /* (only one moose) */
      if(pool.length) kinds.push(pool[ri(0,pool.length-1)]); } }
  const D=diff();                      /* the Settings tab's difficulty */
  const foes=kinds.map((sp,i)=>{ const lv=enc?enc[i].lv:i?(PESTS[sp].tiny?pest.lv:pestLevel(sp)):(pest.lv||PESTS[sp].lv), S=pestStats(sp,lv);
    const champ=enc?!!enc[i].champ:i?rollChamp(sp):!!pest.champ;           /* (the one she walked into was grumpy on the map too) */
    if(champ){ S.hp*=CHAMP.hp; S.atk*=CHAMP.atk; S.def*=CHAMP.def; S.xp=Math.round(S.xp*CHAMP.reward); S.coin=Math.round(S.coin*CHAMP.reward); }
    if(PESTS[sp].few){ const n=party.length; S.hp*=FEW_HP[n]||1; S.atk*=FEW_ATK[n]||1; }      /* (a boss of the story's gives a small party a chance) */
    S.hp=Math.round(S.hp*D.hp); S.atk*=D.atk;
    return {sp,lv,...S,maxhp:S.hp,hp:S.hp,name:(champ?"Grumpy ":"")+PESTS[sp].name,boss:!!PESTS[sp].boss,champ,
            slot:i,st:{},fade:0,flash:0,shake:0}; });
  /* the first pest keeps the middle spot; of the rest, flyers take the spots furthest back
     (they hover up into the sky there, not into whoever stands behind them). A big one (back:
     the moose) always takes the spot furthest from the party, so it doesn't loom over Kaitlyn. */
  const F=foeForm(foes.length), backs=foes.filter(f=>PESTS[f.sp].back), first=backs.includes(foes[0])?null:foes[0];
  /* (of the back row, the spot highest up, so smaller pests stand in front of it, not hidden behind) */
  const maxX=Math.max(...F.map(p=>p[0])), back=i=>F[i][0]>=maxX-20;
  const far=foes.map((f,i)=>i).filter(i=>!(first&&i===first.slot)).sort((a,z)=>(back(z)-back(a))||(back(a)?F[a][1]-F[z][1]:F[z][0]-F[a][0]));
  backs.forEach((f,i)=>f.slot=far[i]);
  const taken=new Set(backs.map(f=>f.slot).concat(first?[first.slot]:[]));
  const rest=foes.filter(f=>f!==first&&!backs.includes(f)), spots=foes.map((f,i)=>i).filter(i=>!taken.has(i)).sort((a,z)=>F[a][1]-F[z][1]);
  rest.sort((a,z)=>(PESTS[z.sp].fly?1:0)-(PESTS[a.sp].fly?1:0)).forEach((f,i)=>f.slot=spots[i]);
  /* two of a kind get letters */
  foes.forEach(f=>{ const same=foes.filter(g=>g.sp===f.sp); if(same.length>1) f.name+=" "+"ABCDE"[same.indexOf(f)]; });
  B={pest,sea:!!pest.sea,foes,boss,party,spot, act:0, menu:'cmd', idx:0, sub:0, top:0, readyT:0,
     guard:{},                       /* members braced by Meditate or Focus */
     shell:{},                       /* members in their shell (Tex's Shell Up): hits on them quartered */
     cover:null,                     /* Tex's Cover: {by, to}, hits aimed at `to` go to `by` */
     charged:{},                     /* members whose next hit is doubled (Focus) */
     regen:{},                       /* members mending each turn: {n turns left, share of max HP} */
     st:{},                          /* members' troubles: st[id][status]=turns left */
     order:[], turn:'busy', tgt:null, inspect:null, prep:null, banner:null, lastFoe:foes[0],
     log:boss?PESTS[pest.species].intro:foes.length===1?cap(aOrAn(foes[0].name))+" blocks your path!"
        :foes.length===2?listAnd(foes.map(f=>f.name))+" block your path!":"A party of pests blocks your path!",
     stolen:[],                      /* what Tituba has snitched this fight */
     wane:null,                      /* the troubles to count down when the next one acts (see wane) */
     over:null,pops:[],fx:[],anim:null,shout:null};
  B.party.forEach(id=>B.st[id]={});
  G.scene='battle'; fightTrack(PESTS[pest.species].music||(boss?'boss':typeof catGrim==='function'&&catGrim()?'graveyard_battle':'battle')); if(!quiet){ sfx('battle_start'); if(boss) sfx('cinematic_impact'); } partyImg(); backdropImg();
  const hello=foes.find(f=>PESTS[f.sp].hello); if(hello) bLater(()=>sfxAt(PESTS[hello.sp].hello),650);          /* (Panama Jr.: a knock of wood) */
  if(foes.some(f=>f.sp==='bingbong')) bLater(()=>sfxAt('bingbong_hello'),650);          /* ("I am Bingbong": the user, Dec 21) */
  if(suited()){ portraitImg('kaitlyn'); portraitImg('kaitlyn-bikini-battle'); }              /* (her portrait in her bikini, made before a cut-in wants it) */
  { const p=Math.max(0,...party.map(id=>perkOf(id,'startle'))); if(p>0) foes.forEach(f=>{ if(!f.boss&&Math.random()<p) foeStatus(f,'scared'); }); }          /* (the Rattle Charm) */
  foeLines(); loadBattleSheets(); if(FX2) battleItems().forEach(warmItem);      /* (their pictures, cut now while the fight fades in) */
  if(boss) B.bigLog=B.log;                         /* (its opening line gets its moment before the menus come: BOSS_HOLD) */
  bLater(nextActor,(quiet?BI_FADE+400:900)+(boss?BOSS_HOLD-900:0));
}
/* the pests' ground lines (see groundLine), worked out now, before the first frame: read
   back in the middle of drawing one, each cost that frame tens of milliseconds */
function foeLines(){
  B.foes.forEach(f=>{ const p=foeSpot(f); if(p.lift) return;
    if(foeLine(f.sp,p.s)||enemyAnim(f.sp,'stance')) return;
    const art=c=>drawEnemyArt(c,f.sp,0,0,p.s), rec=[]; silhouette(art,'#000',rec,true);
    const key=rec.join('|'); if(!GROUND_LINE.has(key)){ const g=groundLine(art); if(g) GROUND_LINE.set(key,g); } });
}
const standing=id=>member(id).hp>0;
const actor=()=>B.party[B.act];
const hittable=f=>f.hp>0||f.linger&&moreHits();
const liveFoes=()=>B.foes.filter(hittable);      /* (linger: the last pest, beaten while a move still has hits to land: hitFoe) */
const allDown=()=>!B.foes.some(f=>f.hp>0);
/* just over a member's head, for numbers that pop up */
const HEAD_UP={kaitlyn:110,dracula:128};          /* (how far above their feet the top of a tall one's head is: the cursor goes over it. Dracula's, Dec 22) */
const headOf=id=>{ const s=slotOf(id); return s.y-(HEAD_UP[id]||36*(MEMBER_SIZE[id]||1))*s.s; };
/* where a member stands (feet) and how big they're drawn there */
function slotOf(id){ const [x,y]=PARTY_SPOTS[B.spot[id]!==undefined?B.spot[id]:2]; return {x,y:fieldY(y),s:depthScale(y)}; }
/* where a foe stands: feet, size and how high it hovers */
function foeSpot(f){ const n=B.foes.length, [x,y]=foeForm(n)[f.slot];
  return {x,y:fieldY(y),s:foeSize(f.sp,y),lift:(PESTS[f.sp].fly?FLY_LIFT:0)+(f.toss||0)}; }      /* (toss: kicked up in the air for a moment: a team attack) */
/* each side numbered top to bottom on the screen: the order Up and Down step through */
/* (a flyer counts where it's drawn, up in the air) */
const shownY=x=>{ if(typeof x!=='object') return slotOf(x).y; const p=foeSpot(x); return p.y-p.lift; };
let topDown=L=>L.slice().sort((a,z)=>shownY(a)-shownY(z));
/* point EX,EY (where hits and effects land) at a foe */
function focus(f){ if(!f) return; const p=foeSpot(f); EX=p.x; EY=p.y-p.lift-52*p.s; }
/* a foe's picture, as a box (taps, tags and the target pointer) */
function foeBox(f){ const p=foeSpot(f), a=typeof ENEMY_ART!=='undefined'&&ENEMY_ART[f.sp], k=p.s/SC*(a&&a.q||1);
  const w=a?a.r[2]*k:60*p.s, h=a?a.r[3]*k:60*p.s;
  return {x:p.x-(a?a.ax*k:w/2),y:p.y-p.lift-(a?a.ay*k:h),w,h}; }
function pop(txt,x,y,col,size){ B.pops.push({txt,x,y,t:1100,col,size,fx2:FX2}); }
/* Critical hits: a party member's hit lands extra hard now and then, more often the
   luckier they are */
/* (Tituba's claws add PARTY_INFO crit, and some skills B.critUp for their own hits) */
/* critBase: from Luck, her own sharpness and gear (shown in the menu); a skill's own boost on top in battle */
const CRIT_MUL=1.75, CRIT_KEEP=0.75, critBase=id=>(0.03+statOf(id,'luk')*0.004+((PARTY_INFO[id]&&PARTY_INFO[id].crit)||0))*CRIT_KEEP
  +perkOf(id,'crit');   /* (CRIT_KEEP: a quarter less, as inspired skills crit too; what gear and trees add counts in full, as it says: Dec 24) */
/* how often a pest's blow misses them, and how often a skill or song of theirs is inspired (on Status and Equip, like the crit rate: the user, Dec 24) */
const DODGE_MAX=0.6, dodgeBase=id=>Math.min(DODGE_MAX,perkOf(id,'dodge')), inspireBase=id=>INSPIRE_P*(1+perkOf(id,'inspire'));
const critChance=id=>critBase(id)+((B&&B.critUp)||0);
/* Inspired: now and then (INSPIRE_P) a skill or song gets the cut-in (29-camera.js), and then
   it's at its best: every hit critical, its chances certain (Hypnosis, Constrict's hold,
   Snakespit, Snitch...: lucky), its healing half as much again (INSPIRE_HEAL, in mendMember).
   Not for a guard or a cure, which it wouldn't change (inspirable). B.inspire lasts the move. */
const INSPIRE_P=0.10, INSPIRE_HEAL=1.5;
const lucky=p=>!!(B&&B.inspire)||Math.random()<p;
const inspirable=x=>!!x&&!(x.shell||x.cover||x.coverAll||x.guardAll||x.fireUp||x.clear||x.cureAll||x.ouro||x.prowl||x.zoom||x.soul);
const inspireMul=()=>B&&B.inspire?INSPIRE_HEAL:1;
function burst(x,y,col,n,spd){
  if(FX2){ for(let i=0;i<(n||10);i++){ const a=rnd(0,Math.PI*2), sp=rnd(0.35,1)*(spd||0.13);     /* glowing, in FX2 */
    glow({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*0.6-0.06,drag:0.05,g:0.0002,size:rnd(2.6,4.2),life:rnd(450,700),col}); } return; }
  for(let i=0;i<(n||10);i++)
  B.fx.push({x,y,vx:rnd(-1,1)*(spd||0.13),vy:rnd(-0.19,0.03),t:520,col,g:0.001}); }

/* ---------- livelier effects (FX2) ----------
   A hit freezes everything for a moment (hit-stop), shakes the scene, knocks the pest back
   with a squash, and throws off glowing sparks and a ring of light; damage numbers pop in.
   Glows are soft round lights drawn with 'lighter', so overlapping light adds up and
   shines. Sprout Strike's vines are drawn smooth and leafy instead of from squares.
   ?oldfx in the address turns all this off, to compare. */
let FX2=!/[?&]oldfx\b/.test(location.search);
const TAU=Math.PI*2, GLOW_IMG={};
const hexA=(h,a)=>'rgba('+parseInt(h.slice(1,3),16)+','+parseInt(h.slice(3,5),16)+','+parseInt(h.slice(5,7),16)+','+a+')';
/* a soft round light of that colour, white at its heart (made once per colour) */
function glowImg(col){
  if(GLOW_IMG[col]) return GLOW_IMG[col];
  const cv=document.createElement('canvas'); cv.width=cv.height=64; const c=cv.getContext('2d');
  const g=c.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(0.2,hexA(col,0.95)); g.addColorStop(0.5,hexA(col,0.35)); g.addColorStop(1,hexA(col,0));
  c.fillStyle=g; c.fillRect(0,0,64,64); return GLOW_IMG[col]=cv;
}
/* one glowing particle: x,y, vx,vy (px/ms), g (gravity), drag (share of speed lost per
   16 ms), size (radius), life (ms), col; streak: stretched along its motion; ring: an
   expanding ring from r0 to r1, w thick; fin: fades in (rising motes) */
/* (outside battle, in the rhythm game and the garden, they go in a list of the scene's own,
   cleared when the scene changes: drawSceneGlow) */
/* (glowUnder: on the ground, drawn under everyone, like the pool's ripples: drawSceneGlowUnder) */
let SCENE_GLOW=[], SCENE_GLOW_UNDER=[], SCENE_GLOW_AT=null;
function glowList(){
  if(G.scene==='battle'&&B) return B.glow||(B.glow=[]);
  if(SCENE_GLOW_AT!==G.scene){ SCENE_GLOW_AT=G.scene; SCENE_GLOW=[]; SCENE_GLOW_UNDER=[]; }
  return SCENE_GLOW;
}
const glowP=p=>fxdGlow({t:0,life:600,size:5,vx:0,vy:0,g:0,drag:0,a:1,...p});
function glow(p){ glowList().push(glowP(p)); }
function glowUnder(p){ if(G.scene==='battle'){ glow(p); return; } glowList(); SCENE_GLOW_UNDER.push(glowP(p)); }
/* (wet: only the pool's splashes, or only the rest; left out, all of them) */
function drawSceneGlow(dt,wet){ if(SCENE_GLOW_AT!==G.scene) return; if(wet===undefined){ SCENE_GLOW=drawGlowL(SCENE_GLOW,dt); return; }
  const A=SCENE_GLOW||[], mine=drawGlowL(A.filter(p=>!!p.wet===wet),dt); SCENE_GLOW=A.filter(p=>!!p.wet!==wet).concat(mine); }
function drawSceneGlowUnder(dt){ if(SCENE_GLOW_AT===G.scene) SCENE_GLOW_UNDER=drawGlowL(SCENE_GLOW_UNDER,dt); }
function drawGlow(dt){ B.glow=drawGlowL(B.glow,dt); }
function drawGlowL(L,dt){
  if(!L||!L.length) return L||[];
  b.save(); b.globalCompositeOperation='lighter';
  L.forEach(p=>{ p.t+=dt; const k=p.t/p.life; if(k>=1) return;
    const d=Math.pow(1-p.drag,dt/16); p.vx*=d; p.vy*=d; p.vy+=p.g*dt; p.x+=p.vx*dt; p.y+=p.vy*dt;
    const a=p.a*(p.fin&&k<0.2?k/0.2:1)*Math.pow(1-k,p.ring?1.5:1.1);
    b.globalAlpha=a;
    if(p.ring){ const r=p.r0+(p.r1-p.r0)*(1-Math.pow(1-k,3));
      b.strokeStyle=hexA(p.col,1); b.lineWidth=p.w*(1-k)+0.6;
      b.beginPath(); b.ellipse(p.x,p.y,r,r*0.62,0,0,TAU); b.stroke(); return; }
    const s=p.size*(1-k*0.4);
    if(p.streak){ const v=Math.hypot(p.vx,p.vy), len=s+v*60;
      b.save(); b.translate(p.x,p.y); b.rotate(Math.atan2(p.vy,p.vx));
      b.drawImage(glowImg(p.col),-len,-s*0.55,len*2,s*1.1); b.restore(); return; }
    b.drawImage(glowImg(p.col),p.x-s,p.y-s,s*2,s*2); });
  b.restore(); b.globalAlpha=1;
  return L.filter(p=>p.t<p.life);
}
/* the scene shakes (mag px, for ms), easing off */
function quake(mag,ms){ if(!B.quake||B.quake.mag*B.quake.t/B.quake.ms<mag) B.quake={mag,t:ms,ms}; }
/* a blow landing at x,y: a flash, a ring of light and a spray of sparks */
const IMPACT={gold:['#fff2c0','#ffd060','#ffb830'],crit:['#fff2c0','#ff9a30','#ff8a20'],
  hurt:['#ffe4e0','#ff8a7a','#ff6050'],shield:['#e8f6ff','#9ad4ff','#7ac0ff']};
function impactFx(x,y,crit,pal){
  const k=crit?1.5:1, [core,ring,hot]=IMPACT[pal||(crit?'crit':'gold')];
  glow({x,y,size:24*k,life:170,col:core});
  glow({x,y,ring:true,r0:4,r1:30*k,w:3.5*k,life:340,col:ring});
  for(let i=0;i<(crit?18:12);i++){ const a=rnd(0,TAU), sp=rnd(0.12,0.32)*k;
    glow({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*0.75-0.04,drag:0.09,g:0.0004,size:rnd(3.2,5.4)*k,life:rnd(320,560),col:hot,streak:true}); }
}
/* Sprout Strike, FX2: vines curl up around the pest, leafing out as they grow, with green
   motes rising; when it lands they burst into leaves and light, then wither away */
const VINE={sprout:{dark:'#24552b',stem:'#6cc35e',leafD:'#3f8f45',leaf:'#8fe07a',mote:['#8fe07a','#e8ffb0'],bud:'#b8f890',flash:'#c8f8a0',ring:'#9ee880',spark:['#8fe07a','#fff6b0']},
  hymn:{dark:'#7a5a18',stem:'#e8c050',leafD:'#b88a2a',leaf:'#ffe08a',mote:['#ffd060','#fff6c8'],bud:'#fff0a0',flash:'#fff0b0',ring:'#ffd870',spark:['#ffd060','#ffffff']}};
function drawSproutFx2(k,kind){
  const V=VINE[kind||'sprout'], A=B.anim, gx=EX, gy=EY+38, grow=Math.min(1,k*1.8), fade=k<0.6?1:Math.max(0,1-(k-0.6)/0.4);
  /* rising motes, a steady few per frame while it grows */
  A.emit=A.emit||0; while(A.emit<A.t&&k<0.6){ A.emit+=28;
    glow({x:gx+rnd(-26,26),y:gy-rnd(0,10),vx:rnd(-0.01,0.01),vy:-rnd(0.03,0.07),size:rnd(2,3.5),life:rnd(600,900),col:Math.random()<0.7?V.mote[0]:V.mote[1],fin:true}); }
  if(k>=0.55&&!A.burst){ A.burst=true;
    glow({x:gx,y:gy-34,size:26,life:220,col:V.flash});
    glow({x:gx,y:gy-30,ring:true,r0:6,r1:44,w:4,life:420,col:V.ring});
    for(let i=0;i<18;i++){ const a=rnd(0,TAU), sp=rnd(0.08,0.24);
      glow({x:gx,y:gy-30,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-0.05,drag:0.06,g:0.0003,size:rnd(2.5,4.5),life:rnd(450,750),col:i%3?V.spark[0]:V.spark[1],streak:i%2===0}); } }
  b.save(); b.globalAlpha=fade; b.lineCap='round'; b.lineJoin='round';
  for(let v=0;v<5;v++){
    const bx=gx+(v-2)*11, dir=v%2?1:-1, H=62+((v*17)%20), n=Math.max(2,Math.round(28*grow));
    const pt=s=>[bx+Math.sin(s*5.2+v)*(8+s*13)*dir, gy-s*H];
    /* the stem, thick at the root and thin at the tip: a dark edge, then its green */
    for(const [w0,col] of [[4.2,V.dark],[2.4,V.stem]]){
      for(let i=1;i<n;i++){ const s0=(i-1)/27, s1=i/27, [x0,y0]=pt(s0), [x1,y1]=pt(s1);
        b.lineWidth=w0*(1-s1*0.6); b.strokeStyle=col; b.beginPath(); b.moveTo(x0,y0); b.lineTo(x1,y1); b.stroke(); } }
    /* leaves along it, unfurling as the stem passes them */
    for(let j=1;j<=4;j++){ const s=j*0.2; if(s>grow) break;
      const open=Math.min(1,(grow-s)*5), [lx,ly]=pt(s), side=j%2?1:-1;
      b.save(); b.translate(lx,ly); b.rotate(side*0.9+dir*0.2); b.scale(open,open);
      b.fillStyle=V.leafD; b.beginPath(); b.ellipse(side*5,0,5.5,2.6,0,0,TAU); b.fill();
      b.fillStyle=V.leaf; b.beginPath(); b.ellipse(side*5,-0.6,3.6,1.4,0,0,TAU); b.fill(); b.restore(); }
    /* a bud of light at the growing tip */
    if(grow<1&&k<0.6){ const [tx,ty]=pt(grow); b.save(); b.globalCompositeOperation='lighter'; b.globalAlpha=0.8*fade;
      b.drawImage(glowImg(V.bud),tx-6,ty-6,12,12); b.restore(); }
  }
  b.restore(); b.globalAlpha=1;
}
/* --- FX2 drawing helpers --- */
/* a soft light at x,y (radius r) */
function glowAt(x,y,r,col,a){ if(a<=0) return; b.save(); b.globalCompositeOperation='lighter'; b.globalAlpha=Math.min(1,a);
  b.drawImage(glowImg(col),x-r,y-r,r*2,r*2); b.restore(); }
/* a line of light along pts: a wide soft glow, then a bright thin core */
function glowPath(pts,col,w,a){ if(a<=0||pts.length<2) return;
  b.save(); b.globalCompositeOperation='lighter'; b.lineCap='round'; b.lineJoin='round';
  for(const [lw,al,c] of [[w*3,0.22,col],[w*1.6,0.45,col],[w*0.6,0.9,'#ffffff']]){
    b.globalAlpha=a*al; b.strokeStyle=c; b.lineWidth=lw; b.beginPath(); b.moveTo(pts[0][0],pts[0][1]);
    for(let i=1;i<pts.length;i++) b.lineTo(pts[i][0],pts[i][1]); b.stroke(); }
  b.restore(); }
/* every `ms` of an animation's time, call fn (time-based, so the same on any frame rate) */
function emitEvery(A,key,ms,fn){ A[key]=A[key]==null?A.t-ms:A[key]; while(A[key]+ms<=A.t){ A[key]+=ms; fn(); } }
/* once, the first time an animation passes k */
function onceAt(A,key,k,at,fn){ if(k>=at&&!A[key]){ A[key]=true; fn(); } }
/* where each pest still in the fight is: its middle */
const foeMids=()=>liveFoes().map(f=>{ const r=foeBox(f); return {x:r.x+r.w*0.45,y:r.y+r.h*0.55,f}; });
/* the friends' spells, in their own colours (heals are always green) */
const SPELL_COL={ivy:['#b06ae0','#e8c0ff'],tituba:['#8aa8ff','#f0f4ff'],tex:['#d8a840','#fff0b0'],heal:['#7fd86a','#e8ffd8']};

/* FX2 versions of the party's moves (drawSpellFx falls back to the old ones without FX2):
   true if it drew one */
function drawSpellFx2(kind,k,ax,ay){
  const A=B.anim; if(!A) return false;
  if(kind==='sprout'||kind==='hymn'){ drawSproutFx2(k,kind); return true; }
  if(kind==='waltz'){
    /* Bramble Waltz: three thorny whips sweep round the pest, then snap tight round it */
    const thorny=(pts,a)=>{ if(a<=0) return; b.save(); b.globalAlpha=a; b.lineCap='round'; b.lineJoin='round';
      for(const [lw,c] of [[5,'#2c1838'],[2.6,'#8a5ab0']]){ b.strokeStyle=c; b.lineWidth=lw; b.beginPath(); b.moveTo(pts[0][0],pts[0][1]);
        for(let i=1;i<pts.length;i++) b.lineTo(pts[i][0],pts[i][1]); b.stroke(); }
      b.fillStyle='#e0c0f0';
      for(let i=2;i<pts.length-1;i+=3){ const [x0,y0]=pts[i-1],[x1,y1]=pts[i+1], nx=-(y1-y0), ny=x1-x0, l=Math.hypot(nx,ny)||1;
        const [x,y]=pts[i]; b.beginPath(); b.moveTo(x+nx/l*1.6,y+ny/l*1.6); b.lineTo(x+nx/l*6,y+ny/l*6); b.lineTo(x+(x1-x0)*0.3,y+(y1-y0)*0.3); b.fill(); }
      b.restore(); };
    const cx=EX, cy=EY+12, arc=(r,a0,len,n)=>{ const P=[]; for(let i=0;i<=n;i++){ const a=a0+len*i/n; P.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r*0.62]); } return P; };
    if(k<0.55){ for(let s=0;s<3;s++){ const r=52-k*36, a0=s*2.1+k*8, len=Math.min(1,k*2.2)*2.3;
        thorny(arc(r,a0,len,22),1); glowAt(...arc(r,a0+len,0,1)[0],5,'#d8a0ff',0.7); } }
    else { const q=(k-0.55)/0.45; thorny(arc(32-q*7,0,TAU,48),1-q*q); }
    onceAt(A,'snap',k,0.55,()=>{ glow({x:cx,y:cy,ring:true,r0:40,r1:22,w:4,life:360,col:'#c890f0'});
      for(let i=0;i<14;i++){ const a=rnd(0,TAU), sp=rnd(0.08,0.2); glow({x:cx+Math.cos(a)*26,y:cy+Math.sin(a)*16,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*0.6,drag:0.08,size:rnd(2.5,4),life:rnd(350,550),col:i%2?'#c890f0':'#ffe0ff',streak:true}); } });
    return true;
  }
  if(kind==='req'){
    /* Wasp Requiem: a swarm of glowing wasps spirals in on every pest, then poison blooms over each */
    if(k<0.6) liveFoes().forEach((f,n)=>{ const p=foeSpot(f), cx=p.x, cy=p.y-p.lift-52*p.s+10, sc=p.s;
      for(let i=0;i<10;i++){ const a=i*0.63+k*10+n*1.3, r=(60-k*60)*(0.7+0.3*Math.sin(i+n))*sc, x=cx+Math.cos(a)*r, y=cy+Math.sin(a)*r*0.55;
        const tx=cx+Math.cos(a-0.35)*(r+6), ty=cy+Math.sin(a-0.35)*(r+6)*0.55;
        glowPath([[tx,ty],[x,y]],'#e8a020',1.4,0.6); glowAt(x,y,5,'#ffc030',0.9);
        b.fillStyle='#2a1a0a'; b.beginPath(); b.ellipse(x,y,1.8,1.2,a,0,TAU); b.fill(); } });
    onceAt(A,'bloom',k,0.55,()=>foeMids().forEach(p=>{ glow({x:p.x,y:p.y,ring:true,r0:4,r1:30,w:3,life:420,col:'#a8e050'});
      for(let i=0;i<9;i++) glow({x:p.x+rnd(-14,14),y:p.y+rnd(-10,8),vx:rnd(-0.03,0.03),vy:-rnd(0.01,0.04),size:rnd(6,10),life:rnd(700,1000),col:i%3?'#8ccf40':'#b070e0',a:0.7,fin:true}); }));
    return true;
  }
  if(kind==='thorn'){
    /* Thorn Nocturne: the ground darkens under every pest and petals of moonlight fall;
       then with each of its hits a cluster of thorns bursts up under that pest (thornBurst) */
    const gather=Math.min(1,k/0.55)*(k<0.85?1:Math.max(0,1-(k-0.85)/0.15));
    liveFoes().forEach(f=>{ const p=foeSpot(f); b.save(); b.globalAlpha=0.35*gather; b.fillStyle='#1a1028';
      b.beginPath(); b.ellipse(p.x,p.y-2,34*p.s*gather,5*p.s,0,0,TAU); b.fill(); b.restore(); });
    if(k>0.55&&k<0.8) glowAt(EX,EY,90,'#c8b0f0',(0.8-k)/0.25*0.35);
    emitEvery(A,'petal',60,()=>{ if(k<0.85){ const L=liveFoes(), f=L[ri(0,Math.max(0,L.length-1))]; if(!f) return; const p=foeSpot(f);
      glow({x:p.x+rnd(-40,40),y:p.y-rnd(60,110)*p.s,vx:rnd(-0.02,0.02),vy:rnd(0.02,0.05),size:rnd(2,3),life:900,col:'#e0d0ff',fin:true}); } });
    return true;
  }
  if(kind==='lull'){
    /* Frog Lullaby: soft green notes and motes drift up round her, the frog bobbing along */
    emitEvery(A,'note',90,()=>glow({x:ax+rnd(-30,30),y:ay-rnd(20,60),vx:rnd(-0.01,0.01),vy:-rnd(0.02,0.05),size:rnd(2.5,4),life:1000,col:Math.random()<0.6?'#9ee880':'#f0fff0',fin:true}));
    for(let i=0;i<6;i++){ const q=(k*1.3+i/6)%1, x=ax+Math.sin(i*2.3+q*5)*28, y=ay-30-q*70, a=Math.sin(q*Math.PI);
      glowAt(x,y,9,'#b8f0a0',a*0.6); noteGlyph(b,Math.round(x),Math.round(y),i%2?'#e8ffe0':'#a8e890',a); }
    const bo=Math.abs(Math.sin(G.t/180))*4; glowAt(ax+34,ay-30-bo,18,'#a8e890',0.35); standFrog(b,ax+45,ay-2-bo,1.25,{k:0,happy:true});
    return true;
  }
  if(kind==='kick'||kind==='lunge') return true;       /* a blow: its mark comes as it lands (drawMarks) */
  if(kind==='meditate'||kind==='focus'){
    /* calm rings of light settling round them, and motes rising (warm ones for Focus) */
    const fo=kind==='focus', C=fo?['#ffb070','#ffe0a0']:['#9ad4ff','#c8f0b0'];
    for(let i=0;i<3;i++){ const p=clamp(k*1.4-i*0.22,0,1); if(p<=0||p>=1) continue;
      const P=[]; for(let j=0;j<=32;j++){ const a=j/32*TAU; P.push([ax+Math.cos(a)*(46-p*30),ay-4+Math.sin(a)*(12-p*7)]); }
      glowPath(P,C[i%2],1.6,(1-p)*0.9); }
    emitEvery(A,'mote',70,()=>{ if(k<0.85) glow({x:ax+rnd(-26,26),y:ay-rnd(0,20),vy:-rnd(0.04,0.08),vx:rnd(-0.01,0.01),size:rnd(2.2,3.4),life:900,col:C[Math.random()<0.5?0:1],fin:true}); });
    return true;
  }
  if(kind==='spell'){
    /* a friend's magic in their own colour: motes gather round them, then (an attack) orbs
       streak at the pest */
    const C=A.heal?SPELL_COL.heal:SPELL_COL[A.who]||SPELL_COL.ivy;
    const T=HEAD_UP[A.who]?HEAD_UP[A.who]*slotOf(A.who).s:0, cy=T?ay-T*0.55:ay-14;      /* (round a tall one's body, from the knees to the shoulders, not at their feet as a small friend's: the user, Dec 26) */
    for(let i=0;i<10;i++){ const a=i*0.63+G.t/250, r=(T?30:20)+Math.sin(G.t/200+i)*6;
      glowAt(ax+Math.cos(a)*r,cy+Math.sin(a)*r*0.5+(T?((i*0.37+G.t/2600)%1-0.5)*T*0.5:0),T?5.5:4.5,C[i%2],Math.sin(Math.min(1,k*1.4)*Math.PI)*0.9*(T?Math.sin(((i*0.37+G.t/2600)%1)*Math.PI):1)); }
    if(!A.heal&&!A.sheet&&k>0.45&&k<0.75){ const q=(k-0.45)/0.3;
      for(let i=0;i<5;i++){ const pt=t=>[ax+(EX-ax)*t+Math.sin(i*1.7+t*6)*6, cy+(EY+20-cy)*t-Math.sin(t*Math.PI)*24+i*3];
        const P=[]; for(let j=0;j<=6;j++) P.push(pt(Math.max(0,q-0.18+0.03*j)));
        glowPath(P,C[0],1.6,0.8); glowAt(...pt(q),6,C[1],1); } }
    return true;
  }
  if(kind==='sing'){
    /* a little bird's song: glowing notes bob up, then drift to the party (a heal) or fly at the pests */
    for(let i=0;i<6;i++){ const q=(k*1.6+i/6)%1, a=Math.sin(q*Math.PI)*(1-k*0.6);
      let x=ax+Math.sin(i*2.3+q*5)*14, y=ay-30-q*40;
      if(!A.heal&&k>0.4){ const p=clamp((k-0.4)/0.35,0,1); x+=(EX-x)*p; y+=(EY+10-y)*p; }
      glowAt(x,y,13,A.heal?'#b8f0a0':'#ffd890',a*0.9); noteGlyph(b,Math.round(x),Math.round(y),i%2?(A.heal?'#c8f0b0':'#ffd08a'):'#fff6d8',a); }
    return true;
  }
  if(kind==='eat'){
    emitEvery(A,'mote',60,()=>{ if(k<0.8) glow({x:ax+rnd(-20,20),y:ay-rnd(50,70),vy:-rnd(0.03,0.06),size:rnd(2.4,3.6),life:800,col:Math.random()<0.5?'#8fe07a':'#ffe08a',fin:true}); });
    return true;
  }
  return false;
}
/* FX2, Thorn Nocturne: a cluster of moonlit thorns bursts up under pest f (one per hit) */
const THORN_MS=620;
function thornBurst(f){ const p=foeSpot(f); (B.thorns||(B.thorns=[])).push({x:p.x,y:p.y-1,s:p.s,t:0,seed:Math.random()*100});
  glow({x:p.x,y:p.y-30*p.s,ring:true,r0:6,r1:34*p.s,w:3,life:360,col:'#c8b0f0'}); }
function drawThorns(dt){
  const L=B.thorns; if(!L||!L.length) return;
  L.forEach(T=>{ T.t+=dt; const t=T.t, rise=t<110?1-Math.pow(1-t/110,3):t<300?1:Math.max(0,1-(t-300)/(THORN_MS-300));
    if(rise<=0) return;
    b.save(); b.globalAlpha=0.5*rise; b.fillStyle='#1a1028'; b.beginPath(); b.ellipse(T.x,T.y,30*T.s,5*T.s,0,0,TAU); b.fill(); b.restore();
    /* five slim thorns fanning outward, the middle ones tallest */
    for(let i=0;i<5;i++){ const r=Math.sin(T.seed+i*7.3), off=(i-2)/2, x=T.x+off*16*T.s+r*2,
        h=rise*(62-Math.abs(off)*18+((i*13+T.seed)%14))*T.s, lean=off*0.42+r*0.08, w=2.8*T.s;
      if(h<2) continue;
      const tip=[x+h*lean,T.y-h], mid=[x+h*lean*0.35,T.y-h*0.5], g=b.createLinearGradient(x,T.y,tip[0],tip[1]);
      g.addColorStop(0,'#1e1230'); g.addColorStop(0.55,'#4a2e72'); g.addColorStop(1,'#cbb6f4');
      b.fillStyle=g; b.beginPath(); b.moveTo(x-w,T.y); b.quadraticCurveTo(mid[0]-w*0.6,mid[1],tip[0],tip[1]);
      b.quadraticCurveTo(mid[0]+w*0.6,mid[1],x+w,T.y); b.fill();
      b.strokeStyle='rgba(230,215,255,0.55)'; b.lineWidth=0.8; b.beginPath(); b.moveTo(x+w*0.3,T.y-h*0.15); b.quadraticCurveTo(mid[0]+w*0.2,mid[1],tip[0],tip[1]); b.stroke();
      glowAt(tip[0],tip[1],5,'#e0d0ff',0.6*rise); } });
  B.thorns=L.filter(T=>T.t<THORN_MS);
}
/* ---------- troubles taking hold (FX2) ----------
   When a trouble lands on a pest or a member, a short look of its own plays on them, with a
   sound, instead of words: poison (and venom, in green) drips down them, Z's float up from
   a sleeper, arrows sink past the weakened, sweat flies off the scared, ink puffs over the
   blinded, vines cinch round the bound. Then the usual marker shows. The sound is a
   recording, sfx/trouble <kind>.wav, once there is one; until then a little made-up one. */
const TROUBLE_MS={poison:1100,venom:1100,blood:1100,sleep:1400,weak:1000,scared:900,blind:1000,bound:900,hush:1000,confuse:1300,burn:1100};
function troubleFx(who,kind){
  if(!B||!TROUBLE_MS[kind]) return;
  const r=typeof who==='object'?foeBox(who):(()=>{ const s=slotOf(who), top=headOf(who); return {x:s.x-18*s.s,y:top-4,w:36*s.s,h:s.y-top+4}; })();
  const D=drawnFor('trouble '+kind)||drawnFor(kind), S=sfxFor('trouble '+kind)||sfxFor(kind);   /* (the effect tester's settings) */
  if(!playMoveSheet(sheetFor('trouble '+kind)||sheetFor(kind),[who])) (B.tfx||(B.tfx=[])).push({kind,r,t:-(D?Math.max(0,D.delay):0),seed:Math.random()*10,D});
  playSfxList(S,true);
  if(!(S&&S.mute)&&!hitSound('trouble_'+kind)) troubleSound(kind);
}
function troubleSound(kind){
  if(!AC) return; const t=AC.currentTime;
  const tone=(type,f0,f1,t0,dur,vol,vib)=>{ const o=AC.createOscillator(), g=AC.createGain(); o.type=type;
    o.frequency.setValueAtTime(f0,t+t0); o.frequency.exponentialRampToValueAtTime(f1,t+t0+dur);
    if(vib){ const l=AC.createOscillator(), lg=AC.createGain(); l.frequency.value=vib[0]; lg.gain.value=vib[1]; l.connect(lg); lg.connect(o.frequency); l.start(t+t0); l.stop(t+t0+dur); }
    g.gain.setValueAtTime(0.0001,t+t0); g.gain.exponentialRampToValueAtTime(vol,t+t0+0.02); g.gain.exponentialRampToValueAtTime(0.0001,t+t0+dur);
    o.connect(g); g.connect(fxOut()); o.start(t+t0); o.stop(t+t0+dur+0.02); };
  if(kind==='poison'||kind==='venom'){ const k=kind==='venom'?0.8:1;      /* bloop-bloop-bloop */
    for(let i=0;i<3;i++) tone('sine',700*k-i*120,260*k-i*40,i*0.11,0.1,0.18); }
  else if(kind==='sleep'){ tone('sine',1100,330,0,0.55,0.16,[7,25]); tone('sine',330,520,0.55,0.25,0.12,[7,20]); }   /* a sleepy slide whistle */
  else if(kind==='weak') tone('triangle',330,140,0,0.45,0.2,[5,8]);           /* wah-wahh */
  else if(kind==='scared') tone('square',620,1300,0,0.22,0.06,[28,60]);       /* eep! */
  else if(kind==='blind'){ const nz=AC.createBufferSource(), f=AC.createBiquadFilter(), g=AC.createGain();   /* poof */
    nz.buffer=noiseBuf; f.type='lowpass'; f.frequency.setValueAtTime(2400,t); f.frequency.exponentialRampToValueAtTime(300,t+0.35);
    g.gain.setValueAtTime(0.25,t); g.gain.exponentialRampToValueAtTime(0.0001,t+0.4); nz.connect(f); f.connect(g); g.connect(fxOut()); nz.start(t); nz.stop(t+0.42); }
  else if(kind==='bound'){ tone('sawtooth',150,110,0,0.18,0.08,[18,10]); tone('sawtooth',130,95,0.2,0.2,0.08,[18,10]); }   /* creak, creak */
  else if(kind==='burn'){ for(let i=0;i<4;i++) tone('sawtooth',170+i*30,70,i*0.09,0.14,0.05,[31,40]); }   /* crackle */
  else if(kind==='confuse'){ tone('sine',520,780,0,0.3,0.12,[9,90]); tone('sine',780,420,0.3,0.4,0.1,[9,90]); }   /* woozy wobble */
  else if(kind==='hush'){ const nz=AC.createBufferSource(), f=AC.createBiquadFilter(), g=AC.createGain();   /* shhh */
    nz.buffer=noiseBuf; f.type='highpass'; f.frequency.value=3200; g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.16,t+0.08);
    g.gain.exponentialRampToValueAtTime(0.0001,t+0.48); nz.connect(f); f.connect(g); g.connect(fxOut()); nz.start(t); nz.stop(t+0.5); }
}
function drawTroubles(dt){
  const L=B.tfx; if(!L||!L.length) return;
  L.forEach(T=>{ T.t+=T.t<0||!T.D?dt:dt*T.D.fps/60; if(T.t<0) return; const k=T.t/TROUBLE_MS[T.kind]; if(k>=1) return;
    const {x,y,w,h}=T.r, cx=x+w*0.5, fade=k<0.75?1:1-(k-0.75)/0.25;
    b.save(); b.lineCap='round'; b.lineJoin='round';
    const wasD=FXD; if(T.D){ drawnAround(T.D,cx,y+h*0.5,k); FXD={D:T.D,ax:cx,ay:y+h*0.5,mode:'frame'}; }   /* (the effect tester's settings) */
    if(T.kind==='poison'||T.kind==='venom'||T.kind==='blood'){          /* (blood: the red drops between the green ones when Dracula bites too: teamBlood, 124-team-moves.js) */
      /* drops slide down the body, leaving a thin glowing trail, and splat near the bottom */
      const red=T.kind==='blood', col=red?'#d8283c':T.kind==='venom'?'#5ac86a':'#a060d0', hi=red?'#ffb0b0':T.kind==='venom'?'#c8f0b0':'#e0b0ff';
      for(let i=0;i<3;i++){ const d=clamp((T.t-i*180)/700,0,1); if(d<=0) continue;
        const dx=cx+(i-1+(red?0.5:0))*w*0.22+Math.sin(T.seed+i)*3, y0=y+h*0.12, y1=y+h*0.8, yy=y0+(y1-y0)*d*d;
        glowPath([[dx,y0],[dx,yy]],col,2,0.5*fade);
        if(d<1){ b.globalAlpha=fade; b.fillStyle=col; b.beginPath(); b.moveTo(dx,yy-10); b.quadraticCurveTo(dx+5.4,yy-1.5,dx,yy+4.5);
          b.quadraticCurveTo(dx-5.4,yy-1.5,dx,yy-10); b.fill(); b.fillStyle=hi; b.beginPath(); b.arc(dx-1.5,yy-1.5,1.5,0,TAU); b.fill(); b.globalAlpha=1; }
        else if(!T['s'+i]){ T['s'+i]=true; glow({x:dx,y:y1,ring:true,r0:2,r1:12,w:2,life:380,col}); } }
    } else if(T.kind==='burn'){
      /* little flames lick up from the feet */
      for(let i=0;i<7;i++){ const q=((T.t/420+i*0.37+T.seed)%1), fx=cx+(i-3)*w*0.13+Math.sin(T.t/90+i*2)*2.5, fy=y+h*0.92-q*h*0.5;
        glowAt(fx,fy,(1-q)*9+2,i%3?'#ff7a28':'#ffd060',(1-q)*0.9*fade); }
    } else if(T.kind==='sleep'){
      /* three Z's drift up and to the side, each bigger than the last */
      for(let i=0;i<3;i++){ const q=clamp((T.t-i*260)/900,0,1); if(q<=0||q>=1) continue;
        const zx=cx+w*0.25+q*22+i*8, zy=y+h*0.15-q*40-i*6, sz=10+i*4;
        glowAt(zx,zy,sz,'#c8b8ff',0.5*Math.sin(q*Math.PI));
        b.globalAlpha=Math.sin(q*Math.PI); b.fillStyle='#f4f0ff'; b.strokeStyle='#4a3a8a'; b.lineWidth=1.2;
        b.font='bold '+sz+'px Verdana'; b.textAlign='center'; b.strokeText('Z',zx,zy); b.fillText('Z',zx,zy); b.globalAlpha=1; }
    } else if(T.kind==='weak'){
      /* blue arrows sink down past them */
      for(let i=0;i<3;i++){ const q=clamp((T.t-i*120)/700,0,1); if(q<=0||q>=1) continue;
        const ax=cx+(i-1)*w*0.3, ay=y+h*0.1+q*h*0.6, a=Math.sin(q*Math.PI);
        glowPath([[ax-5,ay-5],[ax,ay],[ax+5,ay-5]],'#7aa0e0',2,a); glowPath([[ax,ay-12],[ax,ay]],'#7aa0e0',1.6,a*0.7); }
    } else if(T.kind==='scared'){
      /* sweat drops fly off the head, and a "!!" pops up */
      for(let i=0;i<4;i++){ const q=clamp(T.t/600,0,1), side=i%2?1:-1, sx=cx+side*(w*0.3+q*16+i*2), sy=y+h*0.15-Math.sin(q*Math.PI)*14+q*q*20;
        b.globalAlpha=fade*(1-q*0.5); b.fillStyle='#bfe8ff'; b.beginPath(); b.ellipse(sx,sy,2,3,side*0.5,0,TAU); b.fill(); }
      const pq=clamp(T.t/180,0,1), ps=8+pq*4-(pq>=1?Math.min(2,(T.t-180)/60):0);
      b.globalAlpha=fade; b.font='bold '+ps.toFixed(1)+'px Verdana'; b.textAlign='center'; b.fillStyle='#ffe060'; b.strokeStyle='#5a3a10'; b.lineWidth=1.2;
      b.strokeText('!!',cx+w*0.35,y-2); b.fillText('!!',cx+w*0.35,y-2); b.globalAlpha=1;
    } else if(T.kind==='blind'){
      /* a puff of dark ink over the head */
      for(let i=0;i<6;i++){ const q=clamp(T.t/700,0,1), a=i*1.05+T.seed, rr=(4+q*12)*(0.7+0.3*Math.sin(i*2.3));
        b.globalAlpha=0.55*fade*(1-q*0.5); b.fillStyle=i%2?'#2a2438':'#3e3850';
        b.beginPath(); b.arc(cx+Math.cos(a)*q*10,y+h*0.2+Math.sin(a)*q*6,rr,0,TAU); b.fill(); }
    } else if(T.kind==='hush'){
      /* a music note over the head, struck through in red */
      const q=clamp(T.t/250,0,1), nx=cx, ny=y-6-q*6;
      noteGlyph(b,Math.round(nx),Math.round(ny),'#f4f6ff',fade);
      glowPath([[nx-9,ny+7],[nx+9,ny-9]],'#ff5040',2.4,fade*clamp((T.t-180)/150,0,1));
    } else if(T.kind==='confuse'){
      /* little stars circling the head, and a wobbling "?" */
      const q=clamp(T.t/250,0,1), hy=y+h*0.08;
      for(let i=0;i<4;i++){ const a=T.t/260+i*TAU/4, sx=cx+Math.cos(a)*w*0.42, sy=hy+Math.sin(a)*5;
        glowAt(sx,sy,6,i%2?'#ffe08a':'#ff9ad8',0.7*fade*q);
        b.globalAlpha=fade*q; b.fillStyle=i%2?'#fff4c0':'#ffd0f0'; b.beginPath();
        for(let j=0;j<10;j++){ const r=j%2?1.4:3.6, aa=j*Math.PI/5-Math.PI/2+a; b.lineTo(sx+Math.cos(aa)*r,sy+Math.sin(aa)*r); } b.fill(); }
      b.globalAlpha=fade*q; b.font='bold 14px Verdana'; b.textAlign='center'; b.fillStyle='#ffe0f4'; b.strokeStyle='#5a1a4a'; b.lineWidth=1.4;
      const qx=cx+Math.sin(T.t/120)*3, qy=hy-12; b.strokeText('?',qx,qy); b.fillText('?',qx,qy); b.globalAlpha=1;
    } else if(T.kind==='bound'){
      /* two vine loops tighten round them */
      for(let i=0;i<2;i++){ const q=easeOut(T.t/450), rx=(w*0.75-q*w*0.25), ry=6+i*2, yy=y+h*(0.45+i*0.22), P=[];
        for(let j=0;j<=24;j++){ const a=j/24*TAU; P.push([cx+Math.cos(a)*rx,yy+Math.sin(a)*ry]); }
        b.globalAlpha=fade; b.strokeStyle='#3a6a2a'; b.lineWidth=3; b.beginPath(); P.forEach((p,j)=>j?b.lineTo(p[0],p[1]):b.moveTo(p[0],p[1])); b.stroke();
        b.strokeStyle='#8ad060'; b.lineWidth=1.4; b.stroke(); b.globalAlpha=1; }
    }
    FXD=wasD; b.restore(); b.globalAlpha=1; });
  B.tfx=L.filter(T=>T.t<TROUBLE_MS[T.kind]);
}
/* ---------- hit marks (FX2) ----------
   What a blow leaves where it lands, by what made it: Ivy's two fangs, Tituba's claw
   rake, Tex's big chomp, Kaitlyn's kick (a burst; Karate Kick's bigger), Tiny One's beak
   jabs, and the pests' bites, pinches, claws, pecks, stings and bashes on the party. Each
   plays on its own clock (B.marks) from the moment of the hit. dir: 1 when the blow comes
   from the left (the party hitting a pest), -1 from the right (a pest hitting the party). */
const MARK_MS={roll:760,fangs:620,claws:480,chomp:560,crunch:560,gums:640,kick:360,karate:460,beak:320,pinch:520,sting:620,bash:400,bite:520};
/* each member's own hit (their regular attack), and skills that hit like it */
const ATTACK_MARK={kaitlyn:'kick',ivy:'fangs',tituba:'claws',tex:'chomp'};
const SKILL_MARK={peck:'beak',pounce:'claws',burglar:'claws',slam:'bash'};
/* the pests' blows, by their effect */
/* (a pest's move can have a mark of its own, sk.mark: Tex's beak for a turtle's snap, and closed sideways for a big crab's claw: the user, Dec 27) */
const foeMark=sk=>sk.mark||FOE_MARK[sk.fx];
const FOE_MARK={bite:'bite',pinch:'pinch',claw:'claws',peck:'beak',bash:'bash',dive:'bash',sting:'sting',spines:'sting'};
function hitMark(type,x,y,s,dir,opt){ if(!FX2||!MARK_MS[type]) return;
  if(FXD){ const D=FXD.D; x+=D.dx*DRAWN_PX; y+=D.dy*DRAWN_PX; s=(s||1)*D.size; if(D.flip) dir=-(dir||1); }   /* (a move's drawn-effect settings) */
  (B.marks||(B.marks=[])).push({type,x,y,s:s||1,dir:dir||1,t:0,seed:Math.random()*100,...opt});
  if(type==='chomp'||type==='crunch'||type==='karate') quake(type==='karate'?5:3.5,260); }
/* on a pest (where a blow lands on it), or on a member; MARK_SCALE: how big they all are */
const MARK_SCALE=1.6;
function markFoe(type,f,opt){ const r=foeBox(f); hitMark(type,r.x+r.w*0.42,r.y+r.h*0.5,foeSpot(f).s*MARK_SCALE,1,opt); }
function markMember(type,id,opt){ const s=slotOf(id); hitMark(type,s.x+6*s.s,(s.y+headOf(id))/2,s.s*MARK_SCALE,-1,opt); }
const easeOut=q=>1-Math.pow(1-clamp(q,0,1),3);
/* a jaw or a claw closing on something, drawn round 0,0 by fn on a canvas of its own, its cut-off back end faded away (from -w to -w*fade), then laid at x,y */
let JAW_CV=null;
function jawSoft(x,y,w,R,fade,turn,fn){ const T=b.getTransform(), k=Math.hypot(T.a,T.b)||1, n=Math.min(700,Math.ceil(R*2*k)), c=JAW_CV||(JAW_CV=document.createElement('canvas')); if(c.width<n||c.height<n){ c.width=c.height=n; } const g=c.getContext('2d'); g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation='source-over'; g.globalAlpha=1; g.clearRect(0,0,c.width,c.height);
  g.setTransform(n/(2*R),0,0,n/(2*R),n/2,n/2); g.lineCap=g.lineJoin='round'; const was=b; b=g; try{ fn(); } finally{ b=was; } g.globalCompositeOperation='destination-in'; const q=g.createLinearGradient(-w,0,-w*fade,0); q.addColorStop(0,'rgba(0,0,0,0)'); q.addColorStop(1,'#000'); g.fillStyle=q; g.fillRect(-R,-R,2*R,2*R);
  b.save(); b.translate(x,y); b.scale(turn[0],1); b.rotate(turn[1]); b.imageSmoothingEnabled=true; b.drawImage(c,0,0,n,n,-R,-R,2*R,2*R); b.restore(); }
function drawMarks(dt){
  const L=B.marks; if(!L||!L.length) return;
  L.forEach(M=>{ M.t+=dt; const T=MARK_MS[M.type], q=M.t/T; if(q>=1) return;
    const x=M.x, y=M.y, s=M.s, dir=M.dir, out=q<0.55?1:1-(q-0.55)/0.45;     /* out: fades over the last part */
    b.save(); b.lineCap='round'; b.lineJoin='round';
    if(M.type==='nyltiak') drawNyltiak(M,x,y,s,out);          /* (52-dracula.js) */
    else if(M.type==='roll'){
      /* a death roll: a coil of dark green and violet spins round the pest, tighter and
         tighter, then bursts as it crushes */
      const q=M.t/T, spin=q*14, r=(30-q*16)*s;
      for(let c=0;c<2;c++){ const P=[]; for(let j=0;j<=40;j++){ const u=j/40, a=spin+c*Math.PI+u*TAU*1.4;
          P.push([x+Math.cos(a)*r*(0.6+0.4*u),y+Math.sin(a)*r*0.55*(0.6+0.4*u)+(u-0.5)*10*s]); }
        glowPath(P,c?'#9a6ad0':'#4ab060',2.4*s*(1-q*0.4),q<0.85?1:(1-q)/0.15); }
      if(q>0.7&&!M.burst){ M.burst=true; glow({x:x,y:y,size:26*s,life:220,col:'#e0c8ff'});
        glow({x:x,y:y,ring:true,r0:6*s,r1:44*s,w:4,life:420,col:'#9ae080'});
        for(let i=0;i<14;i++){ const a=rnd(0,TAU), sp=rnd(0.1,0.28); glow({x:x,y:y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*0.7,drag:0.08,size:rnd(2.5,4.5),life:rnd(350,600),col:i%2?'#9a6ad0':'#7ad070',streak:true}); }
        quake(4,260); }
    } else if(M.type==='fangs'){
      /* two curved fangs stab in, then two glowing punctures and drips of venom */
      const stab=easeOut(M.t/110), lift=(1-stab)*-14*s;
      for(const side of [-1,1]){ const fx=x+side*6*s, tip=y+6*s, top=tip-24*s+lift;
        /* a snake's fang: slim as a needle, curving back toward the mouth (each side mirrored) */
        if(M.t<260){ b.globalAlpha=M.t<200?1:1-(M.t-200)/60;
          b.fillStyle='#fbf6ff'; b.strokeStyle='#8a6ab0'; b.lineWidth=0.8;
          const bw=1.8*s, tx=fx+side*1.5*s, ty=tip+lift, bend=-side*6*s;
          b.beginPath(); b.moveTo(fx-bw,top); b.quadraticCurveTo(fx-bw+bend,top+(ty-top)*0.6,tx,ty);
          b.quadraticCurveTo(fx+bw+bend,top+(ty-top)*0.55,fx+bw,top); b.closePath(); b.fill(); b.stroke(); b.globalAlpha=1; }
        if(stab>=1){ glowAt(fx+side*1.5*s,tip,7*s,'#ff7090',out*0.9); glowAt(fx+side*1.5*s,tip,3*s,'#ffffff',out); } }
      if(M.t>=110&&!M.drip){ M.drip=true;
        for(const side of [-1,1]) for(let i=0;i<3;i++) glow({x:x+side*8.5*s,y:y+7*s,vx:rnd(-0.01,0.01),vy:rnd(0.02,0.05),g:0.0002,size:rnd(2,3),life:rnd(500,800),col:M.red?(i%2?'#ff4a5a':'#ffb0a8'):i%2?'#8fe07a':'#c8f0a0'}); }
    } else if(M.type==='claws'){
      /* three curved slashes raked across, drawn in fast, then thinning away (silver for
         the party, red for a pest) */
      const col=M.col||(dir>0?'#c8d8ff':'#ff8a7a');
      for(let i=0;i<3;i++){ const d=clamp((M.t-i*30)/90,0,1); if(d<=0) continue;
        /* spaced across the line of the slash (perpendicular to it), 11 px apart */
        const px_=0.68*(i-1)*11*s, py_=-0.73*(i-1)*11*s*dir;
        const P=[]; for(let j=0;j<=10;j++){ const u=j/10*d; P.push([x+(-16+u*32)*s*dir+px_, y+(-16+u*30)*s+py_*dir*dir-Math.sin(u*Math.PI)*4*s]); }
        glowPath(P,col,1.7*s*(0.4+0.6*out),out); }
    } else if(M.type==='crunch'){
      /* a crab's claw shuts on it from above: a big curved finger with a knobbly edge, and the smaller one that meets it (the user, Dec 27: it had the tortoise's beak) */
      const snap=easeOut(M.t/150), open=(1-snap)*0.55, w=21*s; b.globalAlpha=M.t<300?1:out;
      jawSoft(x,y,w,34*s,0.25,[dir,-Math.PI*0.40],()=>{ b.lineWidth=1.4; const finger=(up,z,c0,c1)=>{ b.save(); b.translate(-w,0); b.rotate(-up*open); b.translate(w,0); b.beginPath(); b.moveTo(-w,-up*12*z*s); b.bezierCurveTo(-w*0.35,-up*21*z*s,w*0.72,-up*17*z*s,w*1.05,up*1.2*s); b.quadraticCurveTo(w*0.78,-up*5*z*s,w*0.55,-up*4.6*z*s);
          for(const [q,h] of [[0.42,1.2],[0.3,4.4],[0.14,0.8],[0.0,4.2],[-0.18,0.6],[-0.36,3.6],[-0.6,1.4]]) b.lineTo(w*q,-up*h*z*s); b.lineTo(-w,-up*1.2*s); b.closePath(); const g=b.createLinearGradient(0,-up*17*z*s,0,0); g.addColorStop(0,c0); g.addColorStop(1,c1); b.fillStyle=g; b.fill(); b.strokeStyle='#4a1812'; b.stroke();
          b.strokeStyle='rgba(255,214,190,.75)'; b.lineWidth=1.7; b.beginPath(); b.moveTo(-w*0.5,-up*15*z*s); b.bezierCurveTo(-w*0.1,-up*17.2*z*s,w*0.5,-up*14.6*z*s,w*0.8,-up*7.5*z*s); b.stroke(); b.lineWidth=1.4; b.restore(); };
        finger(-1,0.72,'#c04a34','#e88a6a'); finger(1,1,'#cf5238','#f09a78'); });
      b.globalAlpha=1;
      if(snap>=1&&!M.shut){ M.shut=true; glow({x:x,y:y,ring:true,r0:6*s,r1:36*s,w:4,life:380,col:'#ffd0b0'});
        for(let i=0;i<8;i++){ const a=rnd(0,TAU); glow({x:x,y:y,vx:Math.cos(a)*0.12,vy:Math.sin(a)*0.08,drag:0.1,size:rnd(2.5,4),life:rnd(300,450),col:'#ffc8a0',streak:true}); } }
    } else if(M.type==='chomp'){
      /* an old tortoise's toothless beak, in profile facing the pest: a horn upper beak with a
         strong hook at its front snaps down onto a short, chunky lower one */
      const snap=easeOut(M.t/150), gap=(1-snap)*20*s, w=20*s, [c1,c2,cd,cl]=['#a08a5a','#8c7848','#3e3220','#e4d0a0'];
      b.globalAlpha=M.t<300?1:out; jawSoft(x,y,w,34*s,0.35,[dir,0],()=>{
      b.fillStyle=c1; b.strokeStyle=cd; b.lineWidth=1.3;
      b.beginPath(); b.moveTo(-w,-gap-11*s); b.quadraticCurveTo(w*0.2,-gap-16*s,w*0.8,-gap-9*s);    /* over the top */
      b.quadraticCurveTo(w*1.15,-gap-4*s,w*0.95,-gap+8*s);                                        /* down into the hook */
      b.quadraticCurveTo(w*0.75,-gap+1*s,w*0.45,-gap-1*s); b.lineTo(-w,-gap-2*s); b.closePath(); b.fill(); b.stroke();
      b.strokeStyle=cl; b.lineWidth=1.6; b.beginPath(); b.moveTo(-w*0.8,-gap-11.5*s); b.quadraticCurveTo(w*0.2,-gap-14.5*s,w*0.75,-gap-8*s); b.stroke();
      b.fillStyle=c2; b.strokeStyle=cd; b.lineWidth=1.3;
      b.beginPath(); b.moveTo(-w,gap+1*s); b.lineTo(w*0.5,gap+1*s); b.quadraticCurveTo(w*0.45,gap+7*s,-w*0.1,gap+8.5*s);
      b.quadraticCurveTo(-w*0.6,gap+9*s,-w,gap+8*s); b.closePath(); b.fill(); b.stroke(); });
      b.globalAlpha=1;
      if(snap>=1&&!M.shut){ M.shut=true; glow({x:x,y:y,ring:true,r0:6*s,r1:36*s,w:4,life:380,col:'#ffe8b0'});
        for(let i=0;i<8;i++){ const a=rnd(0,TAU); glow({x:x,y:y,vx:Math.cos(a)*0.12,vy:Math.sin(a)*0.08,drag:0.1,size:rnd(2.5,4),life:rnd(300,450),col:'#ffe0a0',streak:true}); } }
    } else if(M.type==='gums'){
      /* old Dizzy's: a soft grey muzzle closes on it, more gum than tooth, holds on, wobbles, and leaves it wet */
      const snap=easeOut(M.t/170), wob=M.t>170&&M.t<430?Math.sin(M.t/26)*0.07:0, gap=(1-snap)*15*s, w=19*s, a=M.t<430?1:out;
      b.globalAlpha=a; jawSoft(x,y,w,34*s,0.3,[dir,wob],()=>{ b.lineWidth=1.3; b.strokeStyle='#33241c';
      const gum=(up)=>{ b.fillStyle='#d98a8e'; b.beginPath(); b.moveTo(-w*0.75,up*(gap+1*s)); b.quadraticCurveTo(0,up*(gap-1.6*s),w*0.72,up*(gap+0.6*s)); b.lineTo(w*0.7,up*(gap+4*s)); b.lineTo(-w*0.75,up*(gap+4.5*s)); b.closePath(); b.fill(); b.stroke(); },
        tooth=(tx,up,h)=>{ b.fillStyle='#fff6de'; b.beginPath(); b.moveTo(tx-1.7*s,up*(gap+1.4*s)); b.quadraticCurveTo(tx-0.6*s,up*(gap+1.4*s-h*s),tx+0.5*s,up*(gap+1.4*s-h*s)); b.quadraticCurveTo(tx+1.6*s,up*(gap+0.6*s),tx+1.9*s,up*(gap+1.4*s)); b.closePath(); b.fill(); b.stroke(); };
      /* below: her chin, white with age */
      gum(1); tooth(w*0.5,1,3.4); b.fillStyle='#d8cdc0'; b.beginPath(); b.moveTo(-w,gap+3.6*s); b.quadraticCurveTo(0,gap+2*s,w*0.78,gap+2.8*s); b.quadraticCurveTo(w*0.92,gap+7*s,w*0.4,gap+9.5*s); b.quadraticCurveTo(-w*0.4,gap+12*s,-w,gap+10.5*s); b.closePath(); b.fill(); b.stroke();
      /* above: her muzzle, grey going brown, a soft lip hanging over, and a big wet nose */
      gum(-1); tooth(w*0.34,-1,3); { const g=b.createLinearGradient(-w,0,w,0); g.addColorStop(0,'#8a6c54'); g.addColorStop(0.55,'#cdbfb0'); g.addColorStop(1,'#e6ddd2'); b.fillStyle=g; }
      b.beginPath(); b.moveTo(-w,-gap-3*s); b.quadraticCurveTo(-w*0.2,-gap+1.4*s,w*0.35,-gap-1.4*s); b.quadraticCurveTo(w*0.8,-gap-1*s,w*0.98,-gap-5.5*s); b.quadraticCurveTo(w*0.96,-gap-12*s,w*0.45,-gap-13*s); b.quadraticCurveTo(-w*0.2,-gap-14.5*s,-w,-gap-17*s); b.closePath(); b.fill(); b.stroke();
      b.fillStyle='#2a2226'; b.beginPath(); b.ellipse(w*0.9,-gap-10.5*s,4.4*s,3.5*s,0.25,0,TAU); b.fill(); b.fillStyle='rgba(255,255,255,.75)'; b.beginPath(); b.ellipse(w*0.94,-gap-12*s,1.3*s,0.8*s,0.2,0,TAU); b.fill();
      b.fillStyle='rgba(70,52,42,.7)'; for(const [px,py] of [[0.42,-5.6],[0.56,-7],[0.62,-4.6]]){ b.beginPath(); b.arc(w*px,-gap+py*s,0.7*s,0,TAU); b.fill(); } });
      b.globalAlpha=1;
      if(snap>=0.98&&!M.shut){ M.shut=true; glow({x,y,ring:true,r0:5*s,r1:24*s,w:2.5,life:320,col:'#ffe0c8'}); }
      if(M.t>=430&&!M.wet){ M.wet=true; for(let i=0;i<7;i++) glow({x:x+rnd(-12,12)*s,y:y+rnd(-3,8)*s,vx:rnd(-0.03,0.03),vy:rnd(-0.02,0.03),g:0.00022,size:rnd(2,3.6),life:rnd(480,760),col:i%2?'#bfe6ff':'#eaf8ff'}); }
    } else if(M.type==='bite'){
      /* a pest's bite: two curved jaw lines snap together, each with a row of small needle teeth */
      const snap=easeOut(M.t/110), gap=(1-snap)*14*s+1.5*s, R=15*s, a=M.t<260?1:out;
      for(const up of [-1,1]){
        const jaw=u=>[x+(u-0.5)*2*R, y+up*gap+up*Math.sin(u*Math.PI)*R*0.4];
        const P=[]; for(let j=0;j<=12;j++) P.push(jaw(j/12));
        glowPath(P,'#ff8a7a',1.6*s,a);
        b.globalAlpha=a; b.fillStyle='#fffaf6';
        for(let i=1;i<=5;i++){ const [tx,ty]=jaw(i/6), len=(3.6+Math.sin(i*1.7)*0.8)*s;
          b.beginPath(); b.moveTo(tx-1*s,ty); b.lineTo(tx,ty-up*len); b.lineTo(tx+1*s,ty); b.closePath(); b.fill(); }
        b.globalAlpha=1; }
      if(snap>=1&&!M.shut){ M.shut=true; glow({x:x,y:y,ring:true,r0:4*s,r1:22*s,w:2.5,life:300,col:'#ffb0a0'}); }
    } else if(M.type==='pinch'){
      /* a pinch: two slender crescent pincers close from either side */
      const snap=easeOut(M.t/120), gap=(1-snap)*16*s+2*s, a=M.t<260?1:out;
      for(const side of [-1,1]){
        /* each pincer: an outer and inner curve meeting in points at top and bottom */
        const cx=x+side*gap, outer=[], inner=[];
        for(let j=0;j<=12;j++){ const u=j/12, yy=y+(u-0.5)*26*s, bow=Math.sin(u*Math.PI);
          outer.push([cx+side*bow*11*s,yy]); inner.push([cx+side*bow*6*s,yy]); }
        b.globalAlpha=a; b.fillStyle='#e06a50'; b.strokeStyle='#7a2a20'; b.lineWidth=1;
        b.beginPath(); b.moveTo(outer[0][0],outer[0][1]); outer.forEach(p=>b.lineTo(p[0],p[1]));
        inner.slice().reverse().forEach(p=>b.lineTo(p[0],p[1])); b.closePath(); b.fill(); b.stroke();
        b.globalAlpha=1; glowPath(inner,'#ffc0a8',1*s,a*0.8); }
      if(snap>=1&&!M.shut){ M.shut=true; glow({x:x,y:y,ring:true,r0:4*s,r1:22*s,w:2.5,life:300,col:'#ffb0a0'}); }
    } else if(M.type==='kick'||M.type==='karate'||M.type==='bash'){
      /* a comic-style impact: spikes of light bursting out from the point of contact */
      const big=M.type==='karate', col=M.type==='bash'?'#ffd0c0':big?'#ffb050':'#fff0b0', n=big?14:10, k=easeOut(M.t/(big?160:120));
      b.save(); b.globalCompositeOperation='lighter';
      for(let i=0;i<n;i++){ const a=i/n*TAU+M.seed, len=(big?40:28)*s*(0.7+0.3*Math.sin(i*2.7+M.seed))*k, r0=6*s*k;
        const w=(big?6:4.5)*s*out, ca=Math.cos(a), sa=Math.sin(a)*0.8;
        b.globalAlpha=out; b.fillStyle=hexA(col,0.9);
        b.beginPath(); b.moveTo(x+ca*r0-sa*w,y+sa*r0+ca*w*0.8); b.lineTo(x+ca*(r0+len),y+sa*(r0+len)); b.lineTo(x+ca*r0+sa*w,y+sa*r0-ca*w*0.8); b.fill(); }
      b.restore(); glowAt(x,y,(big?22:16)*s,'#ffffff',out*(1-q));
    } else if(M.type==='beak'){
      /* a quick sharp jab: a wedge darting in, and a little star */
      const k=easeOut(M.t/80), ox=x+(M.jx||0)*s, oy=y+(M.jy||0)*s, back=(1-k)*14*s*dir;
      if(M.t<160){ b.globalAlpha=1-M.t/160; b.fillStyle='#ffe0a0'; b.strokeStyle='#8a5a20'; b.lineWidth=1;
        b.beginPath(); b.moveTo(ox-back-10*s*dir,oy-4*s); b.lineTo(ox-back,oy); b.lineTo(ox-back-10*s*dir,oy+4*s); b.closePath(); b.fill(); b.stroke(); b.globalAlpha=1; }
      if(k>=1) for(let i=0;i<4;i++){ const a=i*Math.PI/2+M.seed; glowPath([[ox,oy],[ox+Math.cos(a)*9*s*out,oy+Math.sin(a)*9*s*out]],'#ffe8a0',1.4*s,out); }
    } else if(M.type==='sting'){
      /* a puncture that glows, and a ring of venom spreading from it */
      const k=easeOut(M.t/100);
      if(M.t<160) glowPath([[x+18*s*(1-k)*-dir+4*s*-dir,y-3*s*(1-k)],[x,y]],'#e0e0e0',1.6*s,1);
      glowAt(x,y,6*s,'#c070ff',out); glowAt(x,y,2.5*s,'#ffffff',out);
      if(k>=1&&!M.ring){ M.ring=true; glow({x:x,y:y,ring:true,r0:3*s,r1:22*s,w:2.5,life:520,col:'#b070e0'});
        for(let i=0;i<5;i++) glow({x:x+rnd(-6,6)*s,y:y+rnd(-4,4)*s,vy:-rnd(0.01,0.03),size:rnd(3,5),life:rnd(500,700),col:'#a060d0',a:0.7,fin:true}); }
    }
    b.restore(); b.globalAlpha=1; });
  B.marks=L.filter(M=>M.t<MARK_MS[M.type]);
}
/* ---------- effect sheets (EFFECTS: animations made in Effekseer, tools/build_effects.py) ----------
   Loaded the first time they're wanted. A sheet made on black is drawn as added light, so
   its black is see-through. SKILL_SHEET: friends' skills with one; a skill with several
   hits plays an equal share of its frames on each hit's pest, as the hit lands. */
/* SHEET_GAIN: an added-light sheet is drawn this many times over, so it still shows on the
   bright garden (it was made on black) */
const SKILL_SHEET={swipes:'fury_swipes'}, SHEET_FPS=60, SHEET_GAIN=2, SHEET_IMG={};
const haveSheet=key=>typeof EFFECTS!=='undefined'&&!!EFFECTS[key];
function sheetImg(key){
  if(!haveSheet(key)) return null;
  if(!SHEET_IMG[key]) SHEET_IMG[key]=fetchImg(EFFECTS[key].file);
  const im=SHEET_IMG[key]; return im.complete&&im.naturalWidth?im:null;
}
/* Every move can have a sheet, found by its key (its name keyed like the sounds: "Harvest
   Hymn" -> harvest_hymn; a pest's own "<pest> <move>" first, e.g. hermit_crab_shell_up, then
   just the move's). Kaitlyn's kicks and songs, a friend's attack or skill, a Pep Rally, a
   pest's move, and general ones: heal (anyone healed) and a trouble's (poison, sleep... or
   trouble_<kind>). It plays as the move lands and stands in for the move's drawn effect
   (B.anim.noFx). Which sheet and how: FX_USE (js/data/fxuse.js, made in the effect tester,
   ?fxtest), or else effects/<move name>.png as it is (a library sheet only plays through FX_USE):
     sheet   an EFFECTS key ('' for none: the drawn effect)
     at      'each': on everyone it lands on; 'group': once, over all of them; 'self': on
             whoever used it; 'fly': flies from whoever used it to each one; 'screen': once,
             over the middle of the field
     size    x the usual size (for a pest, a little over twice its width; a member, their height)
     dx, dy  moved by that share of its size (+ right, + down)
     fps     frames a second; gain: an added-light sheet drawn that many times over (brighter)
     blend   'add': light added to the scene; 'paint': laid over it like paint (paintImg)
     from,to the frames it plays (to -1: to the end); fade: the last share of them fades out
     flip    mirrored; spin: turned that many degrees
     hits    a move of several hits: 'split' plays a share of the frames on each hit's pest,
             'each' all of them on each, 'once' all of them on the first
     delay   ms after the move lands
     layer   'front': over everyone; 'behind': on the field behind the party and the pests */
const FX_DEF={sheet:'',at:'each',size:1,dx:0,dy:0,fps:SHEET_FPS,gain:SHEET_GAIN,blend:'add',from:0,to:-1,fade:0,flip:false,spin:0,hits:'split',delay:0,layer:'front'};
/* a sheet's own defaults: one with a see-through background (not made on black: RPG Maker's,
   or Effekseer's "Original image") is drawn as it is ('paint'), once, and at its own speed
   when the build gives one (fps: RPG Maker's play at 15) */
const sheetDef=k=>{ const E=haveSheet(k)&&EFFECTS[k];
  return !E?FX_DEF:{...FX_DEF,fps:E.fps||SHEET_FPS,gain:E.add?SHEET_GAIN:1,blend:E.add?'add':'paint'}; };
function fxUse(key){
  if(!key||typeof EFFECTS==='undefined') return null;
  const U=typeof FX_USE!=='undefined'&&FX_USE[key];
  if(U) return U.sheet&&haveSheet(U.sheet)?{...sheetDef(U.sheet),...U}:null;
  return haveSheet(key)&&!EFFECTS[key].lib?{...sheetDef(key),sheet:key}:null;
}
/* the keys a move's settings are looked up by: a pest's own first (its species and name, rat_bite),
   then the move's name, unless a party member has a move of that name (Bite, Shell Up, Peck Peck
   Peck): a pest never takes a friend's settings (partyMoveKeys) */
let PARTY_MOVE_KEYS=null;
function partyMoveKeys(){
  if(!PARTY_MOVE_KEYS){ const K=PARTY_MOVE_KEYS=new Set(), add=n=>n&&K.add(soundKey(n));
    MOVES.forEach(mv=>add(mv.name)); PEP_SONGS.forEach(s=>add(s.name));
    Object.keys(PARTY_INFO).forEach(id=>{ add(PARTY_INFO[id].attack); (ALLY_SKILLS[id]||[]).forEach(sk=>add(sk.name)); }); }
  return PARTY_MOVE_KEYS;
}
const fxKeys=(name,sp)=>(sp?[soundKey(sp+' '+name),soundKey(PESTS[sp].name+' '+name)]:[])
  .concat(sp&&partyMoveKeys().has(soundKey(name))?[]:[soundKey(name)]);
function sheetFor(name,sp){
  if(!FX2||!name) return null;
  return fxKeys(name,sp).find(fxUse)||null;
}
/* A move with no sheet keeps its drawn effects, and FX_USE can adjust them too (an entry
   with sheet ''): size, nudge (dx, dy in DRAWN_PX), turn and mirror around where it lands,
   brightness (gain/2: 2 is as drawn) and fade, and the speed (fps/60) and delay of what's drawn
   while the move plays (drawnFx). The sparks and marks it leaves as it lands take its size,
   nudge and brightness (FXD, set while they're made: fxdGlow, hitMark). */
const DRAWN_PX=100;
function drawnFor(name,sp){
  if(!FX2||!name||typeof FX_USE==='undefined') return null;
  const k=fxKeys(name,sp).find(k=>FX_USE[k]), U=k&&FX_USE[k];
  return U&&!U.sheet?{...FX_DEF,...U}:null;
}
/* what a move's effect needs as it starts (anim takes it from B.sheetMove): its sheet (it then
   stands in for the drawn effect), who it lands on (T, a function: for a sheet that starts
   before the move lands, with a negative delay; null for a move of several random hits), who
   used it, and the settings for its drawn effects when it has no sheet */
const moveFx=(name,sp,sheet,T,user)=>({key:sheet||null,T,user,D:sheet?null:drawnFor(name,sp),dark:darkFor(name,sp),snd:sfxFor(name,sp),tim:timeFor(name,sp)});
/* A party member's move timing (FX_USE's time, set in the effect tester): len, how long its
   animation plays (ms; 0: its usual length), and hit, how far through it the move lands (0-1: the
   frame showing then is hit x its frame count: animFrames). Its damage, sounds, shake, sparks and
   marks come then, and so does all that's timed from it: a sheet's and a sound's delay, the
   darkness lifting, and its drawn effect (stretched so what it drew landing at 0.55 lands there). */
const TIME_DEF={len:0,hit:0.55};
/* (only what's set: a move without hit lands at its own point, anim's extra.hitK, else 0.55) */
function timeFor(name,sp){
  if(sp||!name||typeof FX_USE==='undefined') return null;
  const k=fxKeys(name).find(k=>FX_USE[k]&&FX_USE[k].time);
  return k?FX_USE[k].time:null;
}
/* how many frames the move's user plays across it (0: a still pose, or one timed on its own) */
function animFrames(A){
  if(!A||!A.who) return 0; const id=A.who, kind=A.kind;
  if(id==='kaitlyn'){ if(kind==='kick') return batlN(B.kickVar||'kick'); if(SONG_FX.includes(kind)) return batlN('flute'); }
  const P=PARTY_ART[id]; if(!P||A.pose==='victory') return 0; if(A.pose&&A.pose!=='attack'&&P[A.pose]) return P[A.pose].f.length;
  if(kind==='spell') return P.spell?P.spell.f.length:0;
  if(kind==='lunge'||kind==='sing'||A.pose==='attack') return P.attack?P.attack.f.length:0;
  return 0;
}
/* k (0-1 through the move) for its drawn effect, which was made to land at 0.55 */
function hitAlign(A,k){ const h=A&&A.hitK; if(h==null||Math.abs(h-0.55)<0.001) return k;
  const H=clamp(h,0.02,0.98); return k<H?k*0.55/H:0.55+(k-H)*0.45/(1-H); }
/* A move's sounds (FX_USE's sfx, set in the effect tester): list, any number of SOUNDS, each
   (SFX_ITEM) played delay ms after the move lands (below 0: before, from its start at the
   earliest), vol times as loud; each: a move of several quick hits (flurry) plays it with every
   hit instead, delay ms after each one (below 0: before it). mute: its usual sounds are silent
   while it plays (sfxGate: every sfx but its own, and the made-up flute and blips, until its
   animation ends and its last hits have landed); vols: each usual sound's loudness, by key.
   Heal and the troubles play theirs as they show (delay after that). (An older entry has one
   sound as key, delay, vol: it's the list's first.) */
const SFX_DEF={list:null,mute:false,vols:null};
const SFX_ITEM={key:'',delay:0,vol:1,each:false};
const sfxItem=x=>{ const it={...SFX_ITEM}; for(const k in x) if(x[k]!==undefined) it[k]=x[k]; return it; };
function sfxNorm(U){
  const L=(U.list||[]).slice(); if(U.key) L.unshift({key:U.key,delay:U.delay,vol:U.vol});
  return {mute:!!U.mute,vols:U.vols||null,list:L.filter(x=>x&&x.key).map(sfxItem)};
}
function sfxFor(name,sp){
  if(!FX2||!name||typeof FX_USE==='undefined') return null;
  const k=fxKeys(name,sp).find(k=>FX_USE[k]&&FX_USE[k].sfx);
  return k?sfxNorm(FX_USE[k].sfx):null;
}
/* game time to real time: timers run slower with the fight (the effect tester's slow motion) */
/* Battle speed (the user, Dec 16): 1x, 1.5x or 2x, from the button at the top right of a fight, F, a controller's square or
   the Settings; kept on this device (kgs-pace). It quickens the fight's clock (paceK in the main loop and gameMs); the rhythm
   game keeps its own time, and long sounds fade out as their move ends (sfx). The effect tester has a speed of its own. */
const PACES=[1,1.5,2,4];
let BATTLE_PACE=(()=>{ try{ const v=+localStorage.getItem('kgs-pace'); return PACES.includes(v)?v:1; }catch(e){ return 1; } })();
function setPace(v){ BATTLE_PACE=v; try{ localStorage.setItem('kgs-pace',String(v)); }catch(e){} }
function stepPace(d){ const i=PACES.indexOf(BATTLE_PACE), j=d?clamp(i+d,0,PACES.length-1):(i+1)%PACES.length;      /* (d: L2 slower, R2 quicker, stopping at the ends: the user, Dec 22; none: round) */
  if(j===i){ sfxAt('cant_do_that'); return; } setPace(PACES[j]); sfxAt('menu_toggle'); }
const paceK=()=>B&&G.scene==='battle'&&!FX_TEST?BATTLE_PACE:1;
/* (at the end of the info window's second line, under the hint of triangle's; its words keep clear of it: PACE_W) */
const PACE_W=60, paceW=()=>padOn()?98:PACE_W, paceBtn=()=>{ if(WIDE) return widePace().speed; const I=battleWins().info; return {x:I.x+I.w-paceW()-3,y:I.y+17,w:paceW(),h:15}; };      /* (and "Auto" over it: 127-auto-battle.js) */
const gameMs=ms=>(ms||0)/((typeof playSpeed==='number'&&playSpeed>0?playSpeed:1)*paceK());
/* a timer for this fight only: it does nothing if the fight has ended or another has begun */
function bLater(fn,ms){ const me=B; return setTimeout(()=>{ if(B===me) fn(); },gameMs(ms)); }
/* a move's own sound, which its settings don't silence or scale */
let SFX_OWN=false;
function sfxOwn(key,vol){ const was=SFX_OWN; SFX_OWN=true; try{ return sfx(key,vol); } finally{ SFX_OWN=was; } }
/* one of a move's sounds (SFX_ITEM): now, or after its delay. once: not again if the same one
   played in the last 100 ms (heal and the troubles, which show on each one they land on) */
const SFX_USE_LAST={};
function playSfxUse(x,now,once){ if(!x||!x.key) return;
  const go=()=>{ if(once){ const t=performance.now(), k=x.key+'|'+x.delay+'|'+x.vol;
      if(t-(SFX_USE_LAST[k]||-1e9)<100) return; SFX_USE_LAST[k]=t; }
    sfxOwn(x.key,x.vol); };
  if(now||!(x.delay>0)) go(); else bLater(go,x.delay); }
const playSfxList=(S,once)=>{ if(S&&S.list) S.list.forEach(x=>playSfxUse(x,false,once)); };
/* the playing move (its anim, or what's set up for it, B.sheetMove, before it starts; a
   flurry's late hits hand theirs on: withMove): snd, its sound settings (mute, and vols, how
   loud each of its usual sounds plays, by key, times its usual; 0 silent), and heard, the
   usual sounds it's played, for the tester's list */
let MOVE_A=null;
function withMove(A,fn){ const was=MOVE_A; MOVE_A=A; try{ return fn(); } finally{ MOVE_A=was; } }
const curMove=()=>MOVE_A||B&&(B.anim||B.sheetMove)||null;
const moveSnd=()=>{ const M=curMove(); return M&&M.snd||null; };
const moveMuted=()=>{ const S=moveSnd(); return !!(S&&S.mute); };
function usualVol(key){
  if(SFX_OWN) return 1;
  const M=curMove(); if(M&&key) (M.heard||(M.heard=new Set())).add(key);
  const S=M&&M.snd; if(!S) return 1; if(S.mute) return 0;
  const v=S.vols&&S.vols[key]; return v==null?1:v;
}
sfxGate=usualVol;
/* a usual sound the playing move has turned off (nothing made-up plays in its place) */
const silenced=k=>!usualVol(k);
let FXD=null;
function withFxd(D,ax,ay,mode,fn){ if(!D) return fn(); const was=FXD; FXD={D,ax,ay,mode};
  try{ return fn(); } finally{ FXD=was; } }
/* a glow made while a move's drawn-effect settings are on: 'frame' (drawn as it plays) moves
   it with the canvas around ax,ay; 'hit' (as it lands) grows it where it is */
function fxdGlow(p){
  if(!FXD) return p;
  const D=FXD.D, s=D.size, a=(D.spin||0)*Math.PI/180, c=Math.cos(a), n=Math.sin(a), fl=D.flip?-1:1;
  const turn=(x,y)=>[x*fl*c-y*n,x*fl*n+y*c];
  if(FXD.mode==='frame'){ const [x,y]=turn((p.x-FXD.ax)*s,(p.y-FXD.ay)*s); p.x=FXD.ax+x; p.y=FXD.ay+y; }
  p.x+=D.dx*DRAWN_PX; p.y+=D.dy*DRAWN_PX;
  const [vx,vy]=turn(p.vx*s,p.vy*s); p.vx=vx; p.vy=vy;
  p.size*=s; if(p.r0!=null) p.r0*=s; if(p.r1!=null) p.r1*=s; if(p.w) p.w*=s;
  p.a*=D.gain/2; return p;
}
/* the drawn effect of a move as it plays (fn(k), k 0..1), with its settings, around cx,cy (where it
   lands, EX,EY, unless given: Meditate's, Focus's and an item's are around whoever uses them) */
function drawnFx(A,k,fn,cx,cy){
  k=hitAlign(A,k);
  const D=A&&A.dfx; if(!D) return fn(k);
  const L=A.loopMs||A.dur, kk=(k*L-D.delay)*(D.fps/60)/L; if(kk<0||kk>1) return;
  if(cx==null){ cx=EX; cy=EY; }
  b.save(); drawnAround(D,cx,cy,kk); withFxd(D,cx,cy,'frame',()=>fn(kk)); b.restore();
}
/* the canvas set for drawn-effect settings D around cx,cy, kk (0..1) of the way through (fade) */
function drawnAround(D,cx,cy,kk){
  const fade=D.fade>0&&kk>1-D.fade?clamp((1-kk)/D.fade,0,1):1, br=D.gain/2;
  if(fade<1||br!==1) b.filter='opacity('+fade+') brightness('+br+')';
  b.translate(cx+D.dx*DRAWN_PX,cy+D.dy*DRAWN_PX); if(D.spin) b.rotate(D.spin*Math.PI/180);
  b.scale(D.size*(D.flip?-1:1),D.size); b.translate(-cx,-cy);
}
/* the frames a use plays */
function fxRange(U){ const n=EFFECTS[U.sheet].n, a=clamp(U.from|0,0,n-1);
  return [a,U.to<0||U.to>=n?n-1:Math.max(a,U.to|0)]; }
/* play frames from..to of a use's sheet, centred on x,y (on to x2,y2 if it flies), size across (scene px) */
function playSheet(U,x,y,size,from,to,x2,y2){ sheetImg(U.sheet);
  const S={U,x,y,x2,y2,size,from,to,t:-Math.max(0,U.delay||0)}; (B.sheets||(B.sheets=[])).push(S); return S; }   /* (a negative delay: anim's early) */
/* a use played on targets (pests, or members by id); part [i,n]: hit i of n's share of the frames */
function playUse(U,targets,user,part){
  let [a,z]=fxRange(U);
  if(part){ const N=z-a+1, [i,n]=part, s=a+Math.floor(i*N/n); z=Math.max(s,a+Math.floor((i+1)*N/n)-1); a=s; }
  let T=[...new Set(targets||[])].filter(t=>t!=null);
  if((U.at==='self'||!T.length)&&user!=null) T=[user];
  if(!T.length) return;
  const put=(q,size,q2)=>playSheet(U,q.x+U.dx*size,q.y+U.dy*size,size,a,z,q2&&q2.x+U.dx*size,q2&&q2.y+U.dy*size);
  if(U.at==='group'&&T.length>1){ const P=T.map(sheetSpot), x=P.reduce((s,q)=>s+q.x,0)/P.length, y=P.reduce((s,q)=>s+q.y,0)/P.length;
    const spread=Math.max(...P.map(q=>Math.hypot(q.x-x,q.y-y)));
    put({x,y},clamp(spread*2+140,140,340)*U.size); return; }
  if(U.at==='screen'){ const P=B.party.map(sheetSpot).concat(B.foes.map(sheetSpot));
    put({x:LW/2,y:P.reduce((s,q)=>s+q.y,0)/P.length},LW*(WIDE?1.7:1)*U.size); return; }
  if(U.at==='fly'&&user!=null){ const from=sheetSpot(user);
    T.forEach(t=>{ const q=sheetSpot(t), S=put(from,q.size*U.size,q); S.d=footY(user); S.d2=footY(t); }); return; }
  T.forEach(t=>{ const q=sheetSpot(t); put(q,q.size*U.size).d=footY(t); });
}
/* The sheets a fight could play (its members' moves and Pep Rallies, its pests' moves, heal and
   the troubles) load as it starts (paint ones made ready too, a few at a time) and are let go
   when it ends: unpacked, each takes a few MB, too much to keep them all on a phone. */
function battleSheets(){
  const K=new Set(), add=k=>{ const U=fxUse(k); if(U) K.add(U.sheet); };
  B.party.forEach(id=>{ add(soundKey(PARTY_INFO[id].attack));
    (id==='kaitlyn'?MOVES:ALLY_SKILLS[id]||[]).forEach(mv=>add(soundKey(mv.name))); });
  PEP_SONGS.concat({name:'heal'}).forEach(s=>add(soundKey(s.name)));
  Object.keys(STATUS).forEach(k=>{ add(k); add(soundKey('trouble '+k)); });
  Object.values(SKILL_SHEET).forEach(add);
  ['focus','meditate','healing_item','food_item','drink_item','defeated','boss_defeated'].forEach(add);   /* (Focus, Meditate, items, and pests beaten: any fight may) */
  B.foes.forEach(f=>(PESTS[f.sp].skills||[]).forEach(sk=>add(sheetFor(sk.name,f.sp))));
  return [...K];
}
function loadBattleSheets(){
  if(!FX2) return;
  const paint=paintSheets();
  battleSheets().forEach((k,i)=>{ sheetImg(k); const im=SHEET_IMG[k];
    const ready=()=>{ if(paint.includes(k)) setTimeout(()=>paintImg(k),60*i); };
    if(im.complete&&im.naturalWidth) ready(); else im.addEventListener('load',ready,{once:true}); });
}
/* a move's own pictures ready before it starts (the user, Dec 24: items stuttered): its effect sheet unpacked off to one side (decode), and for an item its picture cut out of
   the big sheet of goods, which is slow to unpack. warmMove starts that as the move's name shows; it says whether it's ready yet, and runPlan holds the move for it, WARM_MAX at most */
const WARM_MAX=2500;
function warmSheet(k){ const U=k&&fxUse(k); if(!U||!FX2) return null; const im=SHEET_IMG[U.sheet]||(sheetImg(U.sheet),SHEET_IMG[U.sheet]); if(!im||!im.decode||document.hidden) return null;
  const W={ok:false}; const go=()=>im.decode().then(()=>{ W.ok=true; },()=>{ W.ok=true; }); if(im.complete&&im.naturalWidth) go(); else { im.addEventListener('load',go,{once:true}); im.addEventListener('error',()=>{ W.ok=true; },{once:true}); } return W; }
function warmItem(x){ if(isGoodKey(x)){ const g=GOODS[x.slice(2)]; if(g) shopCut(g.pic||g.name.toLowerCase()); } else if(!cropCut(x)) shopCut(x); }
function warmMove(P){ const x=P&&P.x, L=[]; if(P&&P.kind==='item'){ warmItem(x); const own=isDrink(x)?'drink_item':'food_item'; L.push(warmSheet(fxUse(own)?own:'healing_item')); } else if(x&&x.name) L.push(warmSheet(sheetFor(x.name)));
  const W=L.filter(Boolean); return ()=>W.every(w=>w.ok); }
const PREFETCHED=new Set();
function releaseSheets(){ if(FX_TEST) return;
  Object.keys(SHEET_IMG).forEach(k=>delete SHEET_IMG[k]); Object.keys(PAINT_IMG).forEach(k=>delete PAINT_IMG[k]); }
/* the sheets moves play (the library's others load only in the effect tester) */
const usedSheets=()=>typeof EFFECTS==='undefined'?[]:[...new Set(Object.keys(EFFECTS).filter(k=>!EFFECTS[k].lib)
  .concat(typeof FX_USE==='undefined'?[]:Object.values(FX_USE).map(U=>U.sheet).filter(haveSheet)))];
const paintSheets=()=>typeof FX_USE==='undefined'?[]:[...new Set(Object.values(FX_USE).filter(U=>U.blend==='paint'&&haveSheet(U.sheet)&&EFFECTS[U.sheet].add).map(U=>U.sheet))];
/* hit i of n lands on t (a pest or a member): its share of the frames, or as the use says */
function sheetHitOn(key,t,i,n,user){ const U=fxUse(key); if(!U) return;
  if(U.hits==='once'){ if(i===0) playUse(U,U.at==='group'||U.at==='screen'?liveFoes():[t],user); return; }
  playUse(U,[t],user,U.hits==='each'?null:[i,n]); }
const sheetHit=(key,f,i,n)=>sheetHitOn(key,f,i,n,actor());
/* where a sheet plays over someone: a pest, or a member (by id); its middle and size */
function sheetSpot(t){
  if(typeof t==='object'){ const r=foeBox(t); return {x:r.x+r.w*0.5,y:r.y+r.h*0.55,size:clamp(r.w*2.2,100,210)}; }
  const s=slotOf(t), top=headOf(t); return {x:s.x,y:(s.y+top)/2,size:clamp((s.y-top)*2.4,90,200)};
}
function playMoveSheet(key,targets,user){
  const U=fxUse(key); if(!U) return false;
  const E=B.anim&&B.anim.early; if(E&&E.done&&E.key===key) return true;      /* (it started early) */
  playUse(U,targets,user); return true;
}
/* who a friend's skill lands on, for its sheet */
function skillTargets(sk,f,to,id){
  if(sk.reviveAll) return B.party.slice();
  if(sk.mendAll||sk.cureAll||sk.guardAll||sk.coverAll||sk.regen||sk.soul) return B.party.filter(standing);
  if(sk.mend||sk.cover||sk.clear||sk.revive||sk.fireUp) return [to];
  if(sk.shell||sk.graze||sk.heal||sk.ouro||sk.prowl||sk.zoom||sk.mock) return [id];             /* (heal: her own, Shed Skin, Nine Lives) */
  if(sk.all) return liveFoes();
  return f?[f]:[id];
}
/* (a long sheet keeps every other frame: step 2, each one lasts two) */
const sheetFrame=S=>S.from+Math.floor(Math.max(0,S.t)*S.U.fps/1000/(EFFECTS[S.U.sheet].step||1));
/* one frame of a sheet, into c */
function drawSheet(c,S){
  const U=S.U, E=EFFECTS[U.sheet], im=sheetImg(U.sheet), f=sheetFrame(S); if(!im||f>S.to) return;
  const k=S.to>S.from?(f-S.from)/(S.to-S.from):1, a=U.fade>0&&k>1-U.fade?clamp((1-k)/U.fade,0,1):1;
  const x=S.x2==null?S.x:S.x+(S.x2-S.x)*k, y=S.y2==null?S.y:S.y+(S.y2-S.y)*k;
  /* (blend 'add': light, either kind; 'paint': one made on black as paint (paintImg), a see-through one as it is) */
  const paint=U.blend==='paint', src=paint&&E.add?paintImg(U.sheet):im; if(!src) return;
  c.save(); if(!paint) c.globalCompositeOperation='lighter'; c.imageSmoothingEnabled=true;
  c.translate(x,y); if(U.spin) c.rotate(U.spin*Math.PI/180); if(U.flip) c.scale(-1,1);
  const g=Math.max(0,U.gain);                       /* (2.5: twice, and a third time at half strength) */
  for(let i=0;i<Math.ceil(g);i++){ c.globalAlpha=a*Math.min(1,g-i);
    c.drawImage(src,(f%E.cols)*E.cell,Math.floor(f/E.cols)*E.cell,E.cell,E.cell,-S.size/2,-S.size/2,S.size,S.size); }
  c.restore();
}
/* effects in step with everyone (the user, Dec 26: "ordered in layers from south to north like props on maps"): each at a depth, the feet's y of whoever it's on
   (a flying one's from its user's to its target's), and whoever stands nearer than that is over it. L: [{y, f}], f draws on b. What's behind the nearer ones is
   drawn as ever, then they're laid back over it from a copy of the scene as it was, so any kind of light or paint comes out the same. No y: over everyone.
   FXOCC: how each was drawn this frame (occ), with its y and whose it is; whoever's making the move is never over it. */
let FXOCC=[]; const SNAP_CV=document.createElement('canvas'), MASK_CV=document.createElement('canvas');
const footY=t=>typeof t==='object'?foeSpot(t).y:slotOf(t).y;
function inDepth(L){ if(!L.length) return;
  const me=B.anim&&!B.anim.team&&B.anim.who, near=y=>y==null?[]:FXOCC.filter(o=>o.y>y+1.5&&o.who!==me); L=L.slice().sort((a,z)=>(a.y==null?1e9:a.y)-(z.y==null?1e9:z.y));
  if(!FX2||!L.some(q=>near(q.y).length)){ L.forEach(q=>q.f()); return; }
  const M=b.getTransform(), W=b.canvas.width, H=b.canvas.height, all=near(L[0].y); for(const c of [SNAP_CV,MASK_CV]) if(c.width!==W||c.height!==H){ c.width=W; c.height=H; }
  /* (just the part of the screen they're in) */
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; all.forEach(o=>{ x0=Math.min(x0,o.x-o.r); x1=Math.max(x1,o.x+o.r); y0=Math.min(y0,o.y-o.h); y1=Math.max(y1,o.y+14); });
  const X=clamp(Math.floor(x0*M.a+M.e),0,W), Y=clamp(Math.floor(y0*M.d+M.f),0,H), w=clamp(Math.ceil(x1*M.a+M.e),0,W)-X, h=clamp(Math.ceil(y1*M.d+M.f),0,H)-Y; if(w<2||h<2){ L.forEach(q=>q.f()); return; }
  const s=SNAP_CV.getContext('2d'), k=MASK_CV.getContext('2d'); s.setTransform(1,0,0,1,0,0); s.globalAlpha=1; s.globalCompositeOperation='copy'; s.drawImage(b.canvas,X,Y,w,h,0,0,w,h);
  for(let i=0;i<L.length;i++){ L[i].f(); const O=near(L[i].y), nx=L[i+1]; if(!O.length||nx&&near(nx.y).length===O.length) continue;      /* (the next is behind the same ones: once for both) */
    k.setTransform(1,0,0,1,0,0); k.globalAlpha=1; k.globalCompositeOperation='source-over'; k.clearRect(0,0,w,h); k.setTransform(M.a,M.b,M.c,M.d,M.e-X,M.f-Y); O.forEach(o=>{ k.save(); o(k); k.restore(); });
    k.setTransform(1,0,0,1,0,0); k.globalAlpha=1; k.globalCompositeOperation='source-in'; k.drawImage(SNAP_CV,0,0,w,h,0,0,w,h);
    b.save(); b.setTransform(1,0,0,1,0,0); b.globalAlpha=1; b.globalCompositeOperation='source-over'; b.filter='none'; b.drawImage(MASK_CV,0,0,w,h,X,Y,w,h); b.restore(); } }
const occOf=(fn,y,x,r,h,who)=>Object.assign(fn,{y,x,r,h,who});
/* the sheets in front of everyone (and moves them all on) */
function drawSheets(dt){
  const L=B.sheets; if(!L||!L.length) return;
  L.forEach(S=>{ S.t+=dt; }); const on=L.filter(S=>S.t>=0&&S.U.layer!=='behind');
  if(on.length) inDepth(on.map(S=>{ const u=S.d2==null||S.to<=S.from?0:clamp((sheetFrame(S)-S.from)/(S.to-S.from),0,1); return {y:S.d==null?null:S.d2==null?S.d:S.d+(S.d2-S.d)*u,f:()=>drawSheet(b,S)}; }));
  B.sheets=L.filter(S=>S.t<0||sheetFrame(S)<=S.to);
}
/* layer 'behind': drawn with the front ones (after the hour's tint, so they look the same either
   way) but on a canvas of their own with everyone standing on the field cut out of it (occ: how
   each was drawn), so they show behind them; one pass for light, one for paint */
const BEHIND_CV=document.createElement('canvas');
function drawSheetsBehind(occ){
  const L=(B.sheets||[]).filter(S=>S.t>=0&&S.U.layer==='behind'); if(!L.length) return;
  const cv=BEHIND_CV, x=cv.getContext('2d');
  if(cv.width!==b.canvas.width||cv.height!==b.canvas.height){ cv.width=b.canvas.width; cv.height=b.canvas.height; }
  for(const paint of [false,true]){ const M=L.filter(S=>(S.U.blend==='paint')===paint); if(!M.length) continue;
    x.setTransform(1,0,0,1,0,0); x.globalAlpha=1; x.globalCompositeOperation='source-over'; x.clearRect(0,0,cv.width,cv.height);
    x.setTransform(b.getTransform());
    M.forEach(S=>drawSheet(x,S));
    x.globalCompositeOperation='destination-out';
    occ.forEach(fn=>{ x.save(); fn(x); x.restore(); });
    x.globalCompositeOperation='source-over';
    b.save(); b.setTransform(1,0,0,1,0,0); b.globalAlpha=1; b.globalCompositeOperation=paint?'source-over':'lighter';
    b.drawImage(cv,0,0); b.restore(); }
}
/* blend 'paint': a sheet made on black drawn like paint instead of added light, so dark and
   cool colours (a blue swirl) still show on the bright garden: each pixel as opaque as it is
   bright, in its own colour at full strength. Made once per sheet, the first time it's wanted. */
const PAINT_IMG={};
function paintImg(key){
  if(PAINT_IMG[key]) return PAINT_IMG[key];
  const im=sheetImg(key); if(!im) return null;
  const c=document.createElement('canvas'); c.width=im.naturalWidth; c.height=im.naturalHeight;
  const x=c.getContext('2d'); x.drawImage(im,0,0);
  const D=x.getImageData(0,0,c.width,c.height), d=D.data;
  for(let i=0;i<d.length;i+=4){ const m=Math.max(d[i],d[i+1],d[i+2]);
    if(m<3){ d[i+3]=0; continue; } const k=255/m; d[i]*=k; d[i+1]*=k; d[i+2]*=k; d[i+3]=m; }
  x.putImageData(D,0,0); return PAINT_IMG[key]=c;
}
/* FX2: HP coming back: a ring of light at their feet and a column of rising motes */
function healFx(id){
  /* (the heal sheet, when there is one, unless the move plays one of its own) */
  playSfxList(sfxFor('heal'),true);
  if(!(B.anim&&B.anim.noFx)&&playMoveSheet(sheetFor('heal'),[id])) return;
  const s=slotOf(id), top=headOf(id);
  withFxd(drawnFor('heal'),s.x,s.y,'frame',()=>{          /* (the effect tester's size, nudge, turn and brightness) */
    glow({x:s.x,y:s.y-2,ring:true,r0:8*s.s,r1:30*s.s,w:2.5,life:500,col:'#8fe07a'});
    for(let i=0;i<10;i++) glow({x:s.x+rnd(-14,14)*s.s,y:s.y-rnd(0,s.y-top),vy:-rnd(0.03,0.07),size:rnd(2.4,3.8),life:rnd(600,900),col:i%2?'#8fe07a':'#e8ffd8',fin:true}); });
}
/* FX2: a pest beaten, as it starts to fade away: the effect tester's "Defeated" (a boss's: "Boss
   defeated", or Defeated's while that has nothing set), its sheet or else a puff of dust (its size,
   nudge, turn and brightness from the tester; brightness 0 hides it), and its sounds */
function defeatFx(f,as){                  /* (as: which one, for the tester's Preview) */
  const name=as||(f.boss&&typeof FX_USE!=='undefined'&&FX_USE.boss_defeated?'Boss defeated':'Defeated');
  playSfxList(sfxFor(name),true);
  if(!as){ const own=soundKey(PESTS[f.sp].name+' (defeated)'); if(typeof SOUNDS!=='undefined'&&SOUNDS[own]&&!f.fled) sfx(own); }      /* (a pest's own last words: "bingbong (defeated)") */
  if(playMoveSheet(sheetFor(name),[f],null)||!FX2) return;
  const r=foeBox(f), cx=r.x+r.w/2, cy=r.y+r.h*0.62, big=name==='Boss defeated'||f.boss?1.6:1;
  withFxd(drawnFor(name),cx,cy,'frame',()=>{
    glow({x:cx,y:r.y+r.h-4,ring:true,r0:r.w*0.15,r1:r.w*0.55*big,w:3,life:520,col:'#fff2d0',a:0.7});
    for(let i=0;i<Math.round(14*big);i++) glow({x:cx+rnd(-r.w*0.4,r.w*0.4),y:cy+rnd(-r.h*0.35,r.h*0.3),vx:rnd(-0.04,0.04),vy:-rnd(0.01,0.05),
      size:rnd(3,6)*big,life:rnd(450,800),col:i%3?'#e0d8c8':'#fff8e0',fin:true,a:0.6}); });
}
/* hold (ms): a recorded voice that runs longer than the move; its animation loops until
   the voice is done. The move lands at its usual time, or with atEnd (Kaitlyn's songs)
   its effect plays last, landing as the song ends (it runs a little past the hold) */
/* the Genji Gloves: a move set to land twice (B.twin, from runMove) runs its landing again
   TWIN_GAP later, its opening (darkness, a song, its voice) only once; not on a foe already
   beaten, and the fight waits for it (B.pending) */
const TWIN_GAP=260;
/* the physical skills the Genji Gloves double (by id): Shell Slam, Constrict, Peck Peck Peck, Pounce,
   Fury Swipes, Moonlight Slash, Cat Burglar */
const TWIN_SKILLS=['snack','behind','slam','constrict','peck','pounce','swipes','moonslash','burglar'];
function twinHit(onHit,extra){
  return ()=>{ B.pending=(B.pending||0)+1; onHit(); if(!B||B.over){ if(B) B.pending--; return; }        /* (counted before the first lands: moreHits) */
    bLater(()=>{ const t=extra&&!extra.twinAll&&extra.tgt, T=t&&typeof t==='object'?t:null;      /* (twinAll: a move on every pest) */
      /* (a pest it was aimed at that's down is struck again only if it's the last one, lingering; the count's kept until this landing's done) */
      if(B&&!B.over&&liveFoes().length&&!(T&&T.hp<=0&&!T.linger&&!B.foes.some(f=>f.linger))){ B.twinAgain=true; try{ onHit(); } finally{ B.twinAgain=false; } }
      if(!B) return; B.pending--; finishLate(T||B.foes.find(f=>f.linger)||B.foes[B.foes.length-1]); },TWIN_GAP); };   /* (twinAgain: the opening's sounds, once; then the slow motion, if that was the last) */
}
function anim(kind,dur,onHit,extra){ const M=B.sheetMove||{}; B.sheetMove=false;   /* (moveFx) */
  B.tally=null;                                        /* (what this move does, added up: tally) */
  if(B.twin){ B.twin=false; onHit=twinHit(onHit,extra); }
  const TM=extra&&extra.slashes?{}:M.tim||{}, base=dur; if(TM.len>0) dur=TM.len;                      /* (its timing, from the effect tester: timeFor) */
  if(kind==='kick'&&!(extra&&extra.slashes)&&typeof nbBatl==='function'&&nbBatl()) dur=NB_KICK_MS[B.kickVar||'kick']||dur;       /* (quicker in Nightbloom: 73-nightbloom.js) */
  const hit0=extra&&extra.hitK!=null?extra.hitK:0.55, bk=extra&&extra.slashes?null:kind==='kick'&&batlBikini()?BIKINI_KICK_HIT[B.kickVar||'kick']:kind==='kick'&&ownFight()?fitKicks()[B.kickVar||'kick']:null,
    hitK=bk!=null?bk:TM.hit!=null?clamp(TM.hit,0.01,0.99):hit0;
  B.anim={kind,t:0,dur,base,hit0,hit:false,onHit,who:kind==='enemy'?null:actor(),noFx:!!M.key,dfx:M.D||null,dark:M.dark||null,
    snd:M.snd||null,heard:M.heard||null,...extra,hitK};
  const A=B.anim;
  /* (darkness first: the field goes dark, then the move starts. A voice or song has already
     started, so the move keeps time with it: its hold is that much shorter) */
  if(A.dark){ const pre=Math.max(0,A.dark.preMs); A.t=-pre; if(A.hold>0) A.hold=Math.max(0,A.hold-pre); }
  if(A.hold>dur){ A.loopMs=dur;
    if(A.atEnd){ A.fxFrom=A.hold-dur*A.hitK; A.dur=A.fxFrom+dur; }
    else { A.fxFrom=0; A.dur=A.hold; }
    A.hitAt=A.fxFrom+dur*A.hitK; }
  else if(A.atEnd&&A.hold>0) A.hitAt=A.hold;      /* (a pose shorter than the move, Nine Lives': it lands as the pose ends) */
  /* a sheet with a negative delay starts that long before the move lands (from the start at the
     earliest); when it lands, playMoveSheet leaves it be */
  const U=M.key&&M.T&&fxUse(M.key);
  if(U&&U.delay<0){ const hit=animHit(A);
    A.early={key:M.key,U,T:M.T,user:M.user,at:Math.max(0,hit+U.delay)}; } }
/* Darkness first (FX_USE's dark, set in the effect tester; Moonlight Slash: striking from the
   darkness): the field fades to black over inMs, stays dark for the rest of preMs before the move
   starts (anim's clock starts below 0) and while it plays, and fades back over outMs, all lit again
   as it lands. max: how dark (1 black). A picture (moon: one of EFFECT_STILLS, made on black, drawn
   as light so its black never shows) can be up while it's dark: size x the field's width, moved by
   dx, dy of that width from the middle, growing by grow while it's up, gain times as bright. The
   effects and sparks shine over it. */
const DARK_DEF={preMs:220,inMs:120,outMs:260,max:1,moon:'',size:0.62,dx:0,dy:0,grow:0.1,gain:1};
function darkFor(name,sp){
  if(!FX2||!name||typeof FX_USE==='undefined') return null;
  const k=fxKeys(name,sp).find(k=>FX_USE[k]&&FX_USE[k].dark);
  return k?{...DARK_DEF,...FX_USE[k].dark}:null;
}
const animHit=A=>A.hitAt!=null?A.hitAt:(A.fxFrom||0)+(A.hitK!=null?A.hitK:0.55)*(A.loopMs||A.dur);
/* how far into the dark (0-1) */
function darkAmt(A){ const D=A&&A.dark; if(!D) return 0;
  const hit=animHit(A), t=A.t, e=v=>{ v=clamp(v,0,1); return v*v*(3-2*v); };
  return Math.min(D.inMs>0?e((t+D.preMs)/D.inMs):1, D.outMs>0?e((hit-t)/D.outMs):t<hit?1:0); }
const STILL_IMG={};
function stillImg(k){
  if(typeof EFFECT_STILLS==='undefined'||!EFFECT_STILLS[k]) return null;
  if(!STILL_IMG[k]) STILL_IMG[k]=fetchImg(EFFECT_STILLS[k]);
  const im=STILL_IMG[k]; return im.complete&&im.naturalWidth?im:null;
}
function drawDark(){ const A=B.anim, f=darkAmt(A); if(f<=0) return; const D=A.dark;
  b.save(); b.setTransform(1,0,0,1,0,0); b.globalAlpha=f*clamp(D.max,0,1); b.fillStyle='#000'; b.fillRect(0,0,b.canvas.width,b.canvas.height); b.restore();   /* (all of it: on a tall screen the field reaches past LH) */
  const im=D.moon&&stillImg(D.moon); if(!im) return;
  const p=clamp((A.t+D.preMs)/(animHit(A)+D.preMs),0,1), w=LW*D.size*(1-D.grow/2+D.grow*p), h=w*im.naturalHeight/im.naturalWidth;
  const cx=LW/2+D.dx*LW, cy=(BAND_TOP()+BAND_BOT())/2+D.dy*LW, g=Math.max(0,D.gain);
  b.save(); b.globalCompositeOperation='lighter'; b.imageSmoothingEnabled=true;
  for(let i=0;i<Math.ceil(g);i++){ b.globalAlpha=f*Math.min(1,g-i); b.drawImage(im,cx-w/2,cy-h/2,w,h); }
  b.restore(); }
function earlySheet(){ const E=B.anim&&B.anim.early;
  if(E&&!E.done&&B.anim.t>=E.at){ E.done=true; playUse({...E.U,delay:0},E.T(),E.user); } }
/* the move's own sounds (sfx), each at its time; one due as or after it lands is left out if it
   missed (missed). Those played with every hit of a flurry (each) are flurry's. end: the move's
   animation is over, so any still to come are timed from here. */
function moveSounds(A,end){ const S=A&&A.snd; if(!S||!S.list) return;
  const at=animHit(A);
  S.list.forEach(x=>{ if(x.done||A.multi&&x.each) return;
    const due=at+x.delay; if(!end&&A.t<due) return;
    x.done=true; if(A.missed&&x.delay>=0) return;
    if(A.t>=due) playSfxUse(x,true); else bLater(()=>playSfxUse(x,true),due-A.t); }); }
/* friends' skills with a recorded voice of their own (other Tiny One songs: tiny_songs) */
const SKILL_SOUND={peck:'tiny_peckpeckpeck',trill:'tiny_disarmingtrill',wake:'tiny_wakeupcall'};
/* other skills' voices: sfx/<skill name> (soundKey), when there's one (Ssssss, Fury Swipes, Shell Up...) */
const skillVoice=sk=>{ const k=soundKey(sk.name); return typeof SOUNDS!=='undefined'&&SOUNDS[k]?k:null; };
/* play a voice or song and return its length (s): as long as it would be when the move's
   settings silence it, so the move keeps its timing (0 if it can't play yet) */
function voiceLen(key){ const n=sfx(key); if(n>0) return n; return silenced(key)?soundDur(key):0; }
/* the sound of a friend's plain attack landing, and of a pest's blow landing (by its fx);
   anything else that hits: heavy_hit (thud() until it loads) */
const ATTACK_SOUND={kaitlyn:'kick_hit',ivy:'bite',tituba:'slash',tex:'chomp'};
const FOE_HIT_SOUND={bite:'bite',pinch:'pinch',peck:'peck',sting:'sting',spines:'sting',claw:'slash',bash:'heavy_hit',dive:'heavy_hit',kick:'heavy_hit',zoom:'heavy_hit'};
/* (true too when the move's settings silence it: then nothing made-up plays instead) */
const hitSound=(k,vol)=>sfx(k,vol)>0||silenced(k);
const has=(id,s)=>B.st[id]&&B.st[id][s]>0;
function addStatus(id,s){ if(immuneTo(id,s)||teamPorch()){ const p=slotOf(id); pop("immune",p.x,headOf(id),'#e8eef8',16); return; } if(!B.st[id]) B.st[id]={}; B.st[id][s]=Math.max(1,Math.ceil((STATUS[s].turns+(s==='sleep'?ri(0,1):0))*(1-Math.min(0.9,perkOf(id,'shake'))))); troubleFx(id,s); }      /* (shake: the Couch Bell) */
/* (slips: Panama Jr. can't be held again so soon) */
const slipsIt=f=>{ const n=PESTS[f.sp].slips; if(!n||!B||!(f.freeAt>(B.roundN||0))) return false; focus(f); pop("slips it",EX,EY-30,'#ffe08a',18); return true; };
/* a trouble on a pest: turns left, or for Venom {n turns left, dmg each turn} */
function foeStatus(f,s,dmg,by){ { const T=PESTS[f.sp].takes; if(T&&!T.includes(s)){ focus(f); pop(PESTS[f.sp].shrugs||"no effect",EX,EY-30,'#ffe08a',18); return; } }          /* (takes: the only troubles that work on it) */
  if(s==='bound'&&slipsIt(f)) return;
  if(f.st.away||PESTS[f.sp].tiny&&(s!=='sleep'||Math.random()>0.25)) return; if(s==='venom') f.st.venom={n:STATUS.venom.turns+(by?Math.round(perkOf(by,'venomTurns')):0),dmg};   /* (by: whose venom: Ivy's Lingering Venom lasts longer) */ else if(s==='burn') f.st.burn={n:STATUS.burn.turns,dmg}; else f.st[s]=STATUS[s].turns+(s==='sleep'?ri(0,1):0); troubleFx(f,s); }
const venomDmg=id=>Math.round((2+statOf(id,'int')*0.5)*(1+perkOf(id,'venom')));
/* Blind and Weak count down once the turn they hampered is over (B.wane: whose they are),
   so they last all their turns */
function wane(S){ ['blind','weak','hush'].forEach(k=>{ if(S[k]>0) S[k]--; }); }
/* who got which trouble, for the log: {"Poisoned":[foes], ...} -> "  Poisoned: Paper Wasp." */
/* (troubles now show as a look and a sound, troubleFx, rather than words) */
function gotLog(by){ return ""; }
const total=got=>got.reduce((a,t)=>a+(parseInt(t)||0),0);
function gotLogOld(by){ return Object.keys(by).filter(k=>by[k].length).map(k=>"  "+k+": "+listAnd(by[k].map(t=>t.name))+".").join(""); }
/* Tituba's Snitch: (25 + 0.7 Luck + 0.5 Agility)% to steal from a pest, once per pest. It's
   the pest's rare thing Luck% of the time, otherwise its ordinary one. */
const stealChance=id=>clamp((25+0.7*statOf(id,'luk')+0.5*statOf(id,'agi')+perkOf(id,'steal'))/100,0,1);
const STEAL_MASK=15, STEAL_STICKY=25;     /* (the Bandit Mask: 15 points more; Sticky Paws: 25) */
/* a drop or a stolen thing goes in the basket: gear the first time (EQUIP), goods after;
   the Bestiary remembers it was found (G.lore.found) */
const DROP_GEAR={bell:'mtnbell',pearl:'pearlearring',cocoon:'silkcape'};     /* (a find whose gear has another key) */
function gainDrop(k){ const g=DROP_GEAR[k]||k;
  if(EQUIP[g]&&!EQUIP[g].cost&&!G.gear[g]) G.gear[g]=1; else G.goods[k]=(G.goods[k]||0)+1;
  (G.lore.found||(G.lore.found={}))[k]=1; }
function trySteal(id,f){
  const D=PEST_DROPS[f.sp];
  if(!D||f.stolen) return {why:'empty'};
  if(!lucky(stealChance(id))) return {why:'miss'};
  const k=Math.random()<statOf(id,'luk')/100?D[1]:D[0];
  gainDrop(k); f.stolen=k; B.stolen.push(k);
  focus(f); pop(GOODS[k].name+"!",EX,EY-34,'#ffe08a',20); burst(EX,EY,'#ffe08a',10,0.12);
  return {k};
}
/* "The Garden Rat", but plain "Bigfoot" (a name of its own: PESTS' proper) */
const theFoe=f=>(PESTS[f.sp].proper?"":"The ")+f.name;
/* (gnaw: the Orange Tooth goes through that share of it) */
const foeDef=f=>f.def*(1-(B&&B.turn!=='enemy'&&actor()?Math.min(0.9,perkOf(actor(),'gnaw')):0));
const songWeak=f=>PESTS[f.sp].songWeak||1;      /* (the sand fleas: songs hit them half as hard again) */
/* A move that hits every foe hits each one a little softer the more there are: x1 for one,
   0.9 for two, down to 0.6 for five (so the total still grows a little with each one) */
const spreadMul=n=>1-0.1*(clamp(n,1,5)-1);
/* damage after the target's Defense softens it (magic only half minds it) */
const soften=(raw,def,magic)=>Math.max(1,Math.round(raw*16/(16+def*(magic?0.5:1))));

/* ---------- a round ----------
   Everyone standing picks their move first, one at a time top to bottom as they stand
   (B.inputs; B.plan[id] is what they picked; Back goes to the one before). Then, after a
   Pep Rally if the meter was full and she plays one, everyone and every pest acts,
   quickest (Agility) first (B.order). Guarding moves take hold as the round starts. */
function beginRound(){
  if(!B||B.over) return;
  if(allDown()){ winFight(); return; }
  B.plan={}; B.pepPick=null; B.shieldAll=false; B.skipParty=false; B.forceCrit=false; B.forceTwin=false; B.inspire=false;
  B.inputs=topDown(B.party).filter(id=>standing(id)&&!(B.st[id].sleep>0)&&!(B.st[id].bound>0)&&!(B.st[id].gulped>0));
  B.inputAt=0;
  if(B.inputs.length) askInput(); else startActions();
}
function askInput(){ B.act=B.party.indexOf(B.inputs[B.inputAt]); startTurn(); B.log=PARTY_INFO[actor()].name+"'s move?"; }
/* a member's move is picked (P: {kind, x the skill, song or item, f the foe, to the friend}):
   on to the next, then maybe a Pep Rally, then the actions */
/* (Zoomies: she picks two moves more, one after the other, and does both in her turn: P.then, B.zoom while they're picked) */
function plan(P){
  if(P.kind==='skill'&&P.x&&P.x.zoom){ B.zoom={P,got:[]}; startTurn(); B.log="Wildcat! What first?"; return; }
  if(B.zoom){ B.zoom.got.push(P); if(B.zoom.got.length<2){ startTurn(); B.log="And then?"; return; }
    P={...B.zoom.P,then:B.zoom.got}; B.zoom=null; }
  B.plan[actor()]=P; B.tgt=null; B.inputAt++; while(B.inputAt<B.inputs.length&&(B.plan[B.inputs[B.inputAt]]||{}).kind==='with') B.inputAt++;      /* (whoever's in a friend's team attack is passed over: 123-team-attacks.js) */
  if(B.inputAt<B.inputs.length){ askInput(); return; }
  if(pepReady()){ B.act=B.party.indexOf('kaitlyn'); startTurn(); B.menu='pep'; B.sub=0; B.top=0;
    B.log="The Pep meter is full! Play a Pep Rally?"; B.pepAt=performance.now(); sfxAt('pep_ready'); return; }
  startActions();
}
/* Back: the one before picks again (false if this is the first) */
function unplan(){
  if(B.zoom){ if(B.zoom.got.length){ B.zoom.got.pop(); startTurn(); B.log="Wildcat! What first?"; } else { B.zoom=null; startTurn(); B.log=PARTY_INFO[actor()].name+"'s move?"; } sfxAt('menu_cancel'); return true; }
  if(!B.inputAt) return false;
  B.inputAt--; while(B.inputAt>0&&(B.plan[B.inputs[B.inputAt]]||{}).kind==='with') B.inputAt--; teamUndo(B.plan[B.inputs[B.inputAt]]); delete B.plan[B.inputs[B.inputAt]]; askInput(); sfxAt('menu_cancel'); return true;
}
const pepReady=()=>pepKnown()&&(G.pep||0)>=PEP_MAX&&standing('kaitlyn')&&!(B.st.kaitlyn&&(B.st.kaitlyn.sleep>0||B.st.kaitlyn.bound>0||B.st.kaitlyn.gulped>0))&&pepSongs().length>0;
/* the moves are picked: guards go up, the order is set, a Pep Rally plays, and away */
function startActions(){
  B.turn='busy'; B.menu='cmd'; B.tgt=null; B.zoom=null; B.again=null;
  for(const id in B.plan) for(const P of [B.plan[id],...(B.plan[id].then||[])]){ const x=P.x||{};
    if(P.kind==='meditate'||P.kind==='focus'||x.shell||x.cover||x.coverAll) B.guard[id]=true;
    /* (a Trash Can Lid or Patio Umbrella braces them from the start of the round too) */
    const ie=P.kind==='item'&&itemEff(P.x); if(ie&&ie.guard&&P.to) B.guard[P.to]=true; if(ie&&ie.guardAll) B.party.filter(standing).forEach(m=>{ B.guard[m]=true; });
    if(x.shell) B.shell[id]=true;
    if(x.cover&&P.to) B.cover={by:id,to:P.to};
    if(x.coverAll) B.cover={by:id,all:true};
    if(x.guardAll) B.party.filter(standing).forEach(m=>{ B.guard[m]=true; }); }
  newRound();
  if(B.pepPick){ const s=B.pepPick; B.pepPick=null; playRally(s); return; }
  bLater(nextActor,300);
}
/* Tex's guarding moves (Shell Up, Cover, Slow and Steady, VitaShell) go before anyone else's,
   so they're seen to take hold first */
let firstMove=P=>{ const x=P&&P.x; return !!(x&&(x.shell||x.cover||x.coverAll||x.guardAll)); };
/* how many turns a pest has a round: its acts (furious: its furyActs), and on Extreme a boss one more */
const foeActs=f=>{ const P=PESTS[f.sp]; return (f.mad&&P.furyActs||P.acts||1)+(f.boss?diff().bossActs||0:0); };
/* (the Pocket Watch: every fourth round he's first, and what he lands is critical) */
const fourthNow=id=>!!(B&&B.roundN&&B.roundN%4===0&&perkOf(id,'fourth')>0);
function newRound(){
  B.roundN=(B.roundN||0)+1;                /* (a pest that acts more than once a round counts its troubles once: foeTurn) */
  /* (Mockingbird waits till everyone's had their turn: there has to be something to sing back) */
  const lastMove=P=>!!(P&&P.x&&P.x.mock);
  const L=B.party.filter(standing).map(id=>({id,a:statOf(id,'agi')+rnd(0,4)+(perkOf(id,'first')>0||B.roundN===1&&perkOf(id,'firstOnce')>0||fourthNow(id)||perkOf(id,'songFirst')>0&&B.plan[id]&&B.plan[id].kind==='song'?600:0)+(firstMove(B.plan[id])?1000:lastMove(B.plan[id])?-1000:0)}));
  B.foes.forEach((f,i)=>{ if(f.hp>0) L.push({id:i,a:f.agi+rnd(0,4)+(PESTS[f.sp].ambush&&B.roundN===1?900:0)}); });      /* (ambush: the iguana, out of its tree) */
  B.order=L.sort((x,y)=>y.a-x.a).map(o=>o.id);
  /* a pest with acts gets that many turns a round: the extra ones fall anywhere in it */
  const n0=L.filter(o=>o.a>=1000).length;
  B.foes.forEach((f,i)=>{ if(f.hp>0) for(let k=1;k<foeActs(f);k++) B.order.splice(ri(n0,B.order.length),0,i); });
}
/* whoever is next acts: a party member does what they picked, a pest (by number) takes
   its turn; when everyone has, a new round */
function nextActor(){
  if(!B||B.over) return;
  if(B.wane){ wane(B.wane); B.wane=null; } if(B.wanes){ B.wanes.forEach(wane); B.wanes=null; }      /* (wanes: everyone's in a team attack) */
  if(B.gulped&&(B.gulped.f.hp<=0||!standing(B.gulped.id)||!has(B.gulped.id,'gulped'))) freeGulped();
  if(allDown()){ winFight(); return; }
  if(!B.order.length){ beginRound(); return; }
  const id=B.order.shift();
  if(typeof id==='number'){ const f=B.foes[id]; if(f.hp<=0){ nextActor(); return; }
    B.turn='enemy'; bLater(()=>foeTurn(f),TURN_GAP); return; }
  if(teamTurn(id)) return;                               /* (two or more of them together: 123-team-attacks.js) */
  if(!standing(id)||B.skipParty){ nextActor(); return; }
  B.act=B.party.indexOf(id);
  if(B.again&&B.again.id===id&&B.again.L.length){ B.plan[id]=B.again.L.shift(); runPlan(id); return; }      /* (Zoomies: her two moves, in the same turn) */
  const done=B.ticked&&B.ticked[id]===B.roundN, why=done?null:memberTicks(id); if(done){ B.ticked[id]=0; B.wane=B.st[id]; }      /* (ticked: their turn had begun already, for a team attack that was called off) */
  if(B.over) return;
  if(why){ B.turn='busy'; B.log=why; bLater(nextActor,nextWait(1100)); return; }
  runPlan(id);
}
function startTurn(){ B.turn='player'; B.menu='cmd'; B.idx=0; B.ctop=0; B.readyT=0; B.tgt=null; }
/* a member does what they picked: a foe that's gone is swapped for another; a friend
   who's down can't be helped (but Wake-Up Call is for them) */
function runPlan(id){
  const P=B.plan[id]; delete B.plan[id];
  const nm=PARTY_INFO[id].name, x=P&&P.x, L=liveFoes();
  const fizzle=t=>{ B.turn='busy'; B.log=t; bLater(nextActor,1000); };
  if(!P){ B.turn='busy'; bLater(nextActor,150); return; }      /* (asleep when the moves were picked) */
  if(has(id,'confuse')&&confusedTurn(id)) return;
  let f=P.f; if(f&&f.hp<=0||typeof f==='string'&&!standing(f)) f=L[ri(0,L.length-1)];
  if(f&&typeof f!=='string'&&f.st.away){ const O=L.filter(t=>!t.st.away); if(O.length) f=O[ri(0,O.length-1)]; }      /* (out of reach just now: another) */
  if(P.to&&!standing(P.to)&&!(x&&(x.revive||(itemEff(x)||{}).revive))) return fizzle(nm+" turns to help "+PARTY_INFO[P.to].name+", but they're down.");
  if(P.kind==='item'&&!(itemCount(x)>0)) return fizzle("No "+itemName(x)+" left!");
  if(x&&P.kind!=='item'&&!canPay(x,id)) return fizzle(nm+" is too worn out for "+x.name+".");
  /* a skill, song or item shows its name for a moment first (NAME_MS); a plain attack
     (or Meditate, Focus, Tiny One's Tweet) just goes, with the text box clear */
  const plain=P.kind==='attack'||P.kind==='tweet'||P.kind==='meditate'||P.kind==='focus';
  if(plain) B.log="";
  else { B.turn='busy'; B.log=P.kind==='item'?itemName(x):x.name;
    if(P.kind!=='item'){ B.inspire=inspirable(x)&&(B.forceCrit||Math.random()<inspireBase(id));     /* (the tester's critical play is inspired too) */
      if(B.inspire) startCutin(id,x,P.kind); B.camWant={who:id,f}; }     /* (29-camera.js) */
    const ready=warmMove(P), go=t=>{ if(!B||B.over) return; if(ready()||t>=WARM_MAX) runMove(id,P,f,x,L); else bLater(()=>go(t+60),60); }; bLater(()=>go(0),NAME_MS); return; }
  runMove(id,P,f,x,L);
}
/* (the user, Dec 24: twice at full strength was too much; two at 0.8 make 1.6) */
const TWIN_HIT=0.8, ZOOM_HIT=0.9;
function runMove(id,P,f,x,L){
  /* (the Genji Gloves: physical moves land twice: a plain attack on a pest, Karate Kick and Harvest
     Moon, and the skills in TWIN_SKILLS) */
  B.twin=(perkOf(id,'twin')>0||B.forceTwin)&&(          /* (forceTwin: the effect tester's Genji Gloves box) */
    P.kind==='attack'&&typeof f==='object'||P.kind==='karate'||P.kind==='skill'&&x&&TWIN_SKILLS.includes(x.id));
  B.twinSoft=B.twin;               /* (kept for the move: a plain attack's chain puts B.twin out) */
  if(P.kind==='item'){ if(itemCount(x)>0){ const e=itemEff(x); if(e&&(e.foe||e.foeAll)) throwInBattle(x,f); else eatInBattle(x,P.to||id); } return; }
  if(P.kind==='attack') doAttack(f);
  else if(P.kind==='tweet') doTweet();
  else if(P.kind==='meditate') doMeditate();
  else if(P.kind==='focus') doFocus();
  else if(P.kind==='karate') useKarate(x,f);
  else if(P.kind==='song') useSong(x,x.pow>0?(!x.all&&!x.hits?f:L[0]):null);
  else if(x.mock) doMock(x,P.copy);
  else { B.then=P.then||null; useSkill(x,P.f?f:null,P.to); }
  if((P.kind==='song'||P.kind==='skill')&&mockable(x)) (B.heard||(B.heard={}))[id]={x,kind:P.kind,f:P.f?f:null,to:P.to};
}
/* Tiny One's Mockingbird: the last song or skill the friend he picked (P.copy) used this fight (B.heard, by who), sung back as his
   own, from his own Intelligence, in his own voice, with the look it always has; he goes last, so it can be this round's. Not
   guards, kicks paid for in HP, or what only works on oneself. With nothing of theirs to sing back, a Tweet. (The user, Dec 21:
   he went last and sang back whatever came last, which was always Tex's; now he picks whose, and it costs 30 MP.) */
const mockable=x=>!(x.mock||x.shell||x.cover||x.coverAll||x.guardAll||x.ouro||x.prowl||x.zoom||x.soul||x.graze||x.heal&&!x.notes);
function mockOf({x,kind}){
  const base={id:'mock_'+x.id,name:x.name,mp:0,song:true};
  if(kind==='song'){ const more={weak:x.weak,poison:x.poison,sleepEach:x.sleepEach,healPer:x.healPer,healAll:x.pow>0?x.heal:0};
    return x.hits?{...base,pecks:x.hits,pow:x.pow,stat:'int',full:true}:x.pow>0?{...base,pow:x.pow,all:x.all,bind:x.all?0:x.bind,...more}:{...base,mendAll:x.heal}; }
  const k={...x,...base,pose:null}; delete k.hpCost; if(x.pecks) k.stat='int'; else delete k.stat; return k; }
function doMock(x,who){
  const id=actor(), R=B.heard&&B.heard[who], L=liveFoes(); member(id).mp-=x.mp;
  if(!R){ B.log=(who?PARTY_INFO[who].name+" hasn't given him anything to sing back":"There's nothing to sing back")+", so he just sings."; doTweet(); return; }
  const f=R.f?(R.f.hp>0?R.f:L[ri(0,L.length-1)]):null, up=B.party.filter(standing), to=R.to&&standing(R.to)?R.to:up[ri(0,up.length-1)];
  B.log="♪ "+R.x.name; useSkill(mockOf(R),f||(R.x.all||R.x.pecks||R.x.mendAll?null:L[0]),to); }
/* Ivy's Ouroboros (B.ouro): whoever has it on and would fall is up again at once, once. True if so; words is what to say */
const rebornSay=id=>B&&B.rise===id&&!(B.rise=null)?PARTY_INFO[id].name+" gets back up!":PARTY_INFO[id].name+" sheds her skin and rises again!";
function reborn(id){
  if(!standing(id)&&!(B.ouro&&B.ouro[id])&&perkOf(id,'again')>0&&!(B.again1&&B.again1[id])){ (B.again1||(B.again1={}))[id]=true; const M=member(id), s=slotOf(id); M.hp=1; pop("Still up!",s.x,headOf(id),'#ffe08a',24); if(FX2) glow({x:s.x,y:(s.y+headOf(id))/2,ring:true,r0:8,r1:46,w:4,life:560,col:'#ffc070'}); B.rise=id; return true; }      /* (the Palmetto Charm) */
  if(!(B.ouro&&B.ouro[id])||standing(id)) return false;
  const M=member(id), s=slotOf(id), h=Math.max(1,Math.round(M.maxhp*B.ouro[id])); B.ouro[id]=0; M.hp=h; B.st[id]={}; B.regen[id]=null;
  pop("+"+h,s.x,headOf(id),'#c8b0ff',26); sfx('holy_spell');
  if(FX2){ healFx(id); glow({x:s.x,y:(s.y+headOf(id))/2,ring:true,r0:8,r1:52,w:4,life:620,col:'#a88af0'}); } else burst(s.x,headOf(id)+14*s.s,'#c8b0ff',12,0.1);
  return true; }
/* the highlighted command, keeping it in view */
function setCmd(i){ B.idx=i; B.ctop=WIDE?0:clamp(B.ctop||0,Math.max(0,i-CMD_VIS+1),i); }
/* a member's troubles at the start of their turn; returns why they can't act, if so */
function memberTicks(id){
  const S=B.st[id], M=member(id), name=PARTY_INFO[id].name, s=slotOf(id);
  B.wane=S;                              /* Blind and Weak count this turn when it's over */
  B.guard[id]=false;                    /* Meditate's or Focus's bracing lasts until now */
  B.shell[id]=false; if(B.bats) B.bats[id]=false; if(B.prowl) B.prowl[id]=false; if(B.soul&&B.soul.by===id&&--B.soul.n<=0) B.soul=null; if(B.cover&&B.cover.by===id) B.cover=null;     /* and Shell Up's and Cover's */
  const R=B.regen[id]; if(R&&R.n>0){ R.n--; mendMember(id,M.maxhp*R.share); }   /* A True Bird's Nest */
  { const rg=perkOf(id,'regen'); if(rg>0&&M.hp<M.maxhp) mendMember(id,M.maxhp*rg); }
  { const mr=perkOf(id,'mpRegen'); if(mr>0) M.mp=Math.min(memberMaxMp(id),M.mp+mr); }   /* (the Cleaning Cloth) */   /* (and a skill tree's mending)           /* Tex's Sun-Warmed Stone */
  let why=null;
  if(S.poison>0&&B.shieldAll) S.poison--;            /* (Safe and Sound keeps even poison off) */
  else if(S.poison>0){ const d=Math.max(1,Math.round(M.maxhp*0.07)); M.hp=Math.max(0,M.hp-d); S.poison--;
    pop("-"+d,s.x,headOf(id),'#c88ae0'); why=name+" takes "+d+" from poison."; if(reborn(id)){ B.log=big(rebornSay(id)); return big(rebornSay(id)); } if(!standing(id)){ downed(id); return big(why+"  "+name+" is down!"); } }
  if(S.gulped>0){ freeGulped(); return big(name+" is spat back out, soggy but fine!"); }
  if(S.bound>0){ S.bound=0; return name+" is held fast and can't move!"; }     /* (until Dec 16, 2026 being Bound did nothing to the party) */
  if(S.sleep>0){ S.sleep--; return name+" is fast asleep..."; }
  if(S.scared>0){ S.scared--; if(Math.random()<0.5) return name+" is too scared to move!"; }
  return why&&!standing(id)?why:null;
}
/* The pelican's Gulp: one of the party in its pouch (B.gulped: {id, f the pelican}), not drawn and out of everyone's
   reach; spat back out on their own turn, which they lose, or at once if the pelican's beaten */
function freeGulped(){ const g=B.gulped; if(!g) return; B.gulped=null; if(B.st[g.id]) B.st[g.id].gulped=0;
  const s=slotOf(g.id); pop("Ptoo!",s.x,headOf(g.id),'#ffe0b0',20); burst(s.x,s.y-30,'#bfe8ff',12,0.12); if(!hitSound('splash',0.4)) blip(240,0.12,0.18); }
const canGulp=()=>!B.gulped&&B.party.filter(standing).length>1;
/* a party member at 0 HP, Kaitlyn too: the fight goes on while anyone's still standing (the user, Dec 20; until then her falling ended it),
   and she can be brought back like the others (Wake-Up Call, Angel Food Cake). Still down at its end, she's taken home to bed: carriedHome */
function wornOut(){ if(B.over||B.party.some(standing)) return false; B.over='lose'; B.log=B.party.length>1?"Everyone is worn out...":"Kaitlyn is worn out..."; return true; }
function downed(id){
  big(B.log=((B.log||"")+"  "+PARTY_INFO[id].name+" is down!").trim()); wornOut();
}
/* the move that wins the fight hit more than once: its "... damage in all!" stays up TALLY_HOLD ms of real time after its last hit, however
   quick the fight's going, before the victory (the user, Dec 24: "it was so quick I couldn't even read it"). How much of that is left */
const TALLY_HOLD=1700;
function tallyHold(){ const T=B.tally; if(!T||!(T.hits>1)||T.at==null) return 0; const t=tallyText(); if(t&&B.log!==t) B.log=t; B.tallyUp=true; return clamp(TALLY_HOLD-(last-T.at),0,TALLY_HOLD); }
/* the next one acts (or the fight is over); called when a move's animation ends */
function afterAction(){
  if(!B||B.over) return;
  B.camWant=null;                                     /* (the camera eases back out) */
  if(B.pending>0){ bLater(afterAction,120); return; }      /* a flurry's last hits still to land */
  B.inspire=false; if(B.sure) for(const k in B.sure) if(B.sure[k]===2) B.sure[k]=0;
  if(allDown()){ const w=tallyHold(); if(w>0){ B.turn='busy'; const me=B; setTimeout(()=>{ if(B===me&&!B.over) winFight(); },w); return; } winFight(); return; }
  const gap=B.gapMs!=null?B.gapMs:TURN_GAP; B.gapMs=null;           /* (gapMs: a move whose own end took the pause up, Focus: 85-battle-poses.js) */
  bLater(nextActor,nextWait(gap)); B.turn='busy';
}

/* ---------- what each member can pick ---------- */
const skillList=id=>id==='kaitlyn'?moveList().filter(mv=>mv.id!=='kick'):(ALLY_SKILLS[id]||[]).filter(s=>s.lv<=member(id).lv&&!(s.zoom&&B&&B.zoom));
/* crops and goods that heal (26-items.js). Asked for every frame by the commands' window, and sorting a full bag each time was a
   third of a fight's script time: the list is kept until what's in the bag changes (bagSig: a sum over what's held) */
const BAG_KEPT={sig:null,list:null};
function bagSig(){ let h=0; for(const k in G.goods) h+=(G.goods[k]||0)*(k.length*31+k.charCodeAt(0)); for(const k in G.crops) h+=(G.crops[k]||0)*(k.length*37+k.charCodeAt(0)+7); for(const k in G.favs||{}) if(G.favs[k]) h+=k.length*41+k.charCodeAt(2)*3; return h; }
const battleFood=()=>{ const s=bagSig(); if(BAG_KEPT.sig!==s){ BAG_KEPT.sig=s; BAG_KEPT.list=battleItems(); } return BAG_KEPT.list.slice(); };
/* The Pep Rally choice (the user, Dec 22: easy to mash confirm through it): "Save it for later" is first and picked to start with,
   a sound (the moment pep_ready) and a flash of the window say it's come up, and nothing can be picked for PEP_GUARD_MS (real time,
   whatever the fight's speed), so presses meant for the move before don't land on it */
const PEP_SAVE={save:true,name:"Save it for later"}, PEP_GUARD_MS=700;
const pepFresh=()=>B&&B.menu==='pep'?clamp(1-(performance.now()-(B.pepAt||0))/PEP_GUARD_MS,0,1):0;
const itemRoom=x=>{ const w=battleWins().list.w; return Math.min(w-212-TW("x"+itemCount(x),21)-8,w-260); }, itemFits=x=>TW(itemText(x),19)<=itemRoom(x)+1,
  itemFlavor=x=>(isGoodKey(x)?GOODS[x.slice(2)].flavor:SPECIES[x]&&SPECIES[x].flavor)||"";
let subList=()=>B.menu==='items'?battleFood():B.menu==='pep'?[PEP_SAVE].concat(pepSongs()):skillList(actor());
/* Karate Kick and the like cost a share of max HP instead of MP */
const hpCostOf=(sk,id)=>Math.max(1,Math.ceil(member(id).maxhp*sk.hpCost));
/* (songCost: the Flute Polish) */
const mpCost=(sk,id)=>{ const c=sk.song?perkOf(id,'songCost'):0; return c&&sk.mp?Math.max(1,Math.round(sk.mp*(1-c))):sk.mp; };
const canPay=(sk,id)=>sk.hpCost?member(id).hp>hpCostOf(sk,id):member(id).mp>=mpCost(sk,id);
const costText=(sk,id)=>sk.hpCost?hpCostOf(sk,id)+" HP":mpCost(sk,id)+" MP";
/* the chance to get away: better the quicker the party is than the pests */
function fleeChance(){
  const avg=L=>L.reduce((a,v)=>a+v,0)/Math.max(1,L.length);
  const pa=avg(B.party.filter(standing).map(id=>statOf(id,'agi'))), fa=avg(liveFoes().map(f=>f.agi));
  return clamp(0.5+(pa-fa)*0.04,Math.max(0.15,...liveFoes().map(f=>PESTS[f.sp].canFlee||0)),0.95)*(liveFoes().some(f=>PESTS[f.sp].lure)?FLEE_LURE:1);
}
const FLEE_LURE=0.6;      /* (a will-o'-the-wisp leads you astray: harder to get away) */
function cmdName(c,id){
  return {attack:"Attack",skills:PARTY_INFO[id].skills,meditate:"Meditate",focus:"Focus",items:"Items",flee:"Flee"}[c];
}
function cmdUsable(c,id){
  if(c==='skills') return skillList(id).length>0&&!has(id,'hush');
  if(c==='items') return battleFood().length>0;
  if(c==='flee') return canRun();
  return true;
}
/* title and one line of description for the info window */
function cmdInfo(c,id){
  const I=PARTY_INFO[id];
  if(c==='attack') return id==='kaitlyn'?[I.attack,"Free · power from Strength"]
                        :I.tweet?[I.attack,"Free · heals everyone "+Math.round(I.tweet*100)+"% of their max HP"]
                        :I.venom?[I.attack,"Free · always gives Venom · may finish the foe"]
                        :[I.attack,"Free · power from Strength"+(I.crit?" · sharp: more critical hits":"")];
  if(c==='skills') return has(id,'hush')?[I.skills,"Hushed! No songs or skills for now"]:skillList(id).length?[I.skills,id==='kaitlyn'?"Flute songs (♪) and moves":I.tweet?"Songs (♪) and pecks · uses MP":"Use a skill · uses MP"]
                                              :[I.skills,"None learned yet"];
  if(c==='meditate') return ["Meditate","Half damage till your turn · 5–10% HP/MP back"];
  if(c==='focus') return ["Focus","Half damage till your turn · next hit doubled"];
  if(c==='items') return battleFood().length?["Items","Eat something from your basket"]:["Items","No healing food in your basket"];
  return !canRun()?["Flee","You can't run from "+(B.foes.find(f=>f.boss)||{}).name+"!"]
               :["Flee","Run back to the garden · "+Math.round(fleeChance()*100)+"% chance"];
}
function subInfo(x){
  if(!x) return B.menu==='items'?["Items","Harvest crops to eat them in battle"]:["Skills","None learned yet"];
  if(B.menu==='items') return [itemName(x),itemFits(x)?itemFlavor(x):itemText(x)];         /* (what it does is on its row: said again here only if it didn't fit there. The user, Dec 22) */
  if(B.menu==='pep') return x.save?[x.name,"Keep the meter full for another time."]:["♪ "+x.name,x.desc];
  const id=actor();
  if(id==='kaitlyn') return [(x.song?"♪ ":"")+x.name,moveDesc(x)];
  return [(x.song?"♪ ":"")+x.name,x.desc];
}

/* ---------- picking who a move is for ----------
   With more than one to choose from the menu waits (B.menu 'target', B.tgt) for a
   pick: arrows and A, or a tap on them; back returns to where it came from. */
/* Always a pick, even with only one to choose (so the foe's HP shows, and no misfires).
   The lists run top to bottom on the screen. */
/* (friends: the party standing come after the pests, for a plain attack on one of them) */
function chooseFoe(then,friends){
  const L=topDown(liveFoes()).concat(friends?topDown(B.party.filter(standing)):[]);
  B.tgt={kind:'foe',list:L,i:Math.max(0,L.indexOf(B.lastFoe)),then,back:B.menu}; B.menu='target';
  sfxAt('menu_confirm');
}
/* a friend: anyone standing, or those in `list`; the pointer starts on `start` (or whoever's turn it is) */
/* who a heal's likeliest meant for, so a hurried press isn't wasted (the user, Dec 24): the pointer starts on whoever's lowest on what it gives back, for a cure whoever has the
   most troubles it cures, never on someone too full to eat it (skip). e: {hp, mp, cure}; one already being healed this round counts as less hurt. Null if nobody needs it */
function neediest(e,L,skip){
  const ill=n=>{ const S=e.cure&&B&&B.st&&B.st[n]; return S?(e.cure==='all'?Object.keys(STATUS):[].concat(e.cure)).filter(s=>S[s]>0).length:0; };
  const coming=(n,k)=>B&&B.plan?Object.values(B.plan).flatMap(P=>P?[P].concat(P.then||[]):[]).filter(P=>P&&P.to===n&&(P.kind==='item'?((itemEff(P.x)||EAT[P.x]||{})[k]):k==='hp'&&P.x&&P.x.mend)).length*0.4:0;
  const lack=n=>{ const M=member(n), h=e.hp?Math.max(0,1-M.hp/M.maxhp-coming(n,'hp')):0, p=e.mp?Math.max(0,1-M.mp/Math.max(1,memberMaxMp(n))-coming(n,'mp')):0; return h+p*(e.hp?0.4:1)+ill(n); };
  let best=null, most=0; for(const n of L){ if(skip&&skip(n)) continue; const w=lack(n); if(w>most+1e-6){ most=w; best=n; } } return best; }
function chooseAlly(then,list,start){
  const L=topDown(list||B.party.filter(standing));
  B.tgt={kind:'ally',list:L,i:Math.max(0,L.indexOf(start||actor())),then,back:B.menu}; B.menu='target';
  sfxAt('menu_confirm');
}
/* a move on every foe (or every friend, or those in `list`): all of them are pointed at,
   and one press lets it go */
function chooseAll(kind,then,list){
  const L=topDown(list||(kind==='foe'?liveFoes():B.party.filter(standing)));
  B.tgt={kind,all:true,list:L,i:0,then:()=>then(),back:B.menu}; B.menu='target';
  sfxAt('menu_confirm');
}
/* looking at anyone, pests first (kind 'look'): OK shows their info, back returns to where it came from */
function lookRound(){ const L=topDown(liveFoes()).concat(topDown(B.party)); if(!L.length) return;
  B.tgt={kind:'look',list:L,i:Math.max(0,L.indexOf(B.lastFoe)),then:()=>{},back:B.menu}; B.menu='target'; sfxAt('menu_confirm'); }
function pickTarget(i){
  const t=B.tgt, x=t.list[i]; B.tgt=null; B.menu='cmd';
  if(t.kind==='foe'&&!t.all&&typeof x==='object') B.lastFoe=x;
  t.then(x);
}
function cancelTarget(){ B.menu=B.tgt.back; B.tgt=null; sfxAt('menu_cancel'); }
/* the foe or member drawn at x,y, if any */
function whoAt(x,y){
  for(const f of liveFoes()){ const r=foeBox(f); if(x>=r.x-6&&x<=r.x+r.w+6&&y>=r.y-6&&y<=r.y+r.h+6) return f; }
  for(const id of B.party){ const s=slotOf(id), h=(id==='kaitlyn'?104:52)*s.s;
    if(Math.abs(x-s.x)<=26*s.s&&y>=s.y-h&&y<=s.y+8) return id; }
  return null;
}

/* ---------- input ---------- */
const SUB_ROWS=3, SUB_ROW=21, SUB_Y0=20;
function setSub(i){ B.sub=i; if(i<B.top) B.top=i; if(i>=B.top+SUB_ROWS) B.top=i-SUB_ROWS+1; }
function openSub(kind){ B.menu=kind; B.sub=0; B.top=0; sfxAt('menu_confirm'); }
function battleKey(k){
  if(!B)return;
  if(B.over){ if(!winSkip()&&!winGuard()) endBattle(); return; }
  if(k==='f'){ stepPace(); return; }
  /* a friend's or pest's info (the user, Dec 16): I, or a controller's triangle, with someone pointed at shows theirs; else it
     goes round everyone (lookRound) to pick from. With it up, left and right go on to the next */
  if(B.inspect){ const T=B.tgt&&B.tgt.kind==='look'?B.tgt:null;
    if(T&&(isLeft(k)||isRight(k)||isUp(k)||isDown(k))){ const n=T.list.length; T.i=(T.i+(isLeft(k)||isUp(k)?n-1:1))%n; B.inspect=T.list[T.i]; sfxAt('menu_move'); } else B.inspect=null;
    return; }
  if(B.turn!=='player')return;
  if(k==='i'){ const T=B.menu==='target'&&B.tgt; if(T&&!T.all){ B.inspect=T.list[T.i]; sfxAt('menu_confirm'); } else if(!T) lookRound(); else sfxAt('cant_do_that'); return; }
  if(B.menu==='target'){
    const n=B.tgt.list.length;
    if(isUp(k)||isLeft(k)) B.tgt.i=(B.tgt.i+n-1)%n;
    if(isDown(k)||isRight(k)) B.tgt.i=(B.tgt.i+1)%n;
    if(isOk(k)){ if(B.tgt.kind==='look'){ B.inspect=B.tgt.list[B.tgt.i]; sfxAt('menu_confirm'); } else pickTarget(B.tgt.i); }
    else if(isBack(k)) cancelTarget();
  } else if(B.menu==='cmd'){
    const n=CMDS.length, flee=CMDS.indexOf('flee');
    if(isUp(k)) setCmd((B.idx+n-1)%n);
    if(isDown(k)) setCmd((B.idx+1)%n);
    if(WIDE&&(isLeft(k)||isRight(k))){ const r=cmdRowsW(); setCmd(B.idx<r?Math.min(n-1,B.idx+r):B.idx-r); }        /* (two columns of four: 58-wide-fields.js) */
    if(isOk(k)) pickCmd(CMDS[B.idx]);
    /* cancel goes back to the one before; for the first, it points at Flee first, so a
       stray press doesn't run away */
    if(isBack(k)&&!unplan()){ if(B.idx===flee) tryFlee(); else setCmd(flee); }
  } else {
    const L=subList(), n=L.length;
    if(isUp(k)&&n) setSub((B.sub+n-1)%n);
    if(isDown(k)&&n) setSub((B.sub+1)%n);
    if(isOk(k)&&n) useSub(L[B.sub]);
    else if(isBack(k)&&B.menu==='pep'){ if(!pepFresh()) unplan(); }
    else if(isBack(k)||isOk(k)) B.menu='cmd';
  }
}
const inRect=(r,x,y)=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h;
function battleTouch(x,y){
  if(!B)return;
  if(B.over){ if(!winSkip()&&!winGuard()) endBattle(); return; }
  { const p=paceBtn(); if(inRect({x:p.x-5,y:p.y-5,w:p.w+10,h:p.h+10},x,y)){ stepPace(); return; } }
  if(B.inspect){ B.inspect=null; return; }
  const W=battleWins(), row=wideRowAt(W,x,y), who=row||whoAt(x,y);          /* (row: a name tapped in the party's list or the enemies', on a wide screen) */
  if(B.turn==='player'&&B.menu==='target'){
    const i=who?B.tgt.list.indexOf(who):-1;
    if(i>=0&&B.tgt.kind==='look'){ B.tgt.i=i; B.inspect=who; sfxAt('menu_confirm'); } else if(i>=0) pickTarget(i); else cancelTarget();
    return;
  }
  const list=B.menu==='skills'||B.menu==='items'||B.menu==='pep'||B.menu==='team';
  const onWin=B.turn==='player'&&(list?inRect(W.list,x,y)||inRect(W.linfo,x,y)||WIDE&&inRect(W.party,x,y):!row&&(inRect(W.cmd,x,y)||inRect(W.party,x,y)||inRect(W.info,x,y)));
  /* a tap on anyone in the scene: what they're like and what's troubling them */
  if(who&&!onWin){ B.inspect=who; sfxAt('menu_confirm'); return; }
  if(B.turn!=='player')return;
  if(!list){
    /* a tap on a command uses it straight away */
    const i=cmdAt(W,x,y);
    if(i>=0&&i<CMDS.length){ setCmd(i); pickCmd(CMDS[i]); }
  } else {
    /* a tap on a row uses it; anywhere outside the list goes back */
    const L=W.list;
    if(!inRect(L,x,y)){ if(B.menu!=='pep') B.menu='cmd'; return; }
    const j=Math.floor((y-L.y-SUB_Y0)/SUB_ROW), sl=subList(), i=B.top+j;
    if(j>=0&&j<SUB_ROWS&&i<sl.length){ setSub(i); useSub(sl[i]); }
  }
}
/* a command picked: the move (and who it's for) is set down for when their turn comes */
function pickCmd(c){
  if(c==='attack'){ if(PARTY_INFO[actor()].tweet) chooseAll('ally',()=>plan({kind:'tweet'})); else chooseFoe(f=>plan({kind:'attack',f}),true); }
  else if(c==='skills') openSub('skills');
  else if(c==='meditate') chooseAlly(()=>plan({kind:'meditate'}),[actor()]);    /* (pointed at themselves: one more press) */
  else if(c==='focus') chooseAlly(()=>plan({kind:'focus'}),[actor()]);
  else if(c==='items') openSub('items');
  else tryFlee();
}
/* a skill, song or item from the list (or a Pep Rally): check it can be paid for, then
   who it's for */
function useSub(x){
  const id=actor();
  if(B.menu==='pep'){ if(pepFresh()>0) return; B.pepPick=x.save?null:x;
    if(x.save) B.log="Kaitlyn saves the rally for later.";
    startActions(); return; }
  if(B.menu==='items'){
    const e=itemEff(x);
    if(e&&e.revive){ const down=B.party.filter(m=>!standing(m));       /* (a revive: for someone who's down) */
      if(!down.length){ B.log="No one is down."; sfxAt('cant_do_that'); return; }
      chooseAlly(to=>plan({kind:'item',x,to}),down,down.find(m=>!Object.values(B.plan||{}).some(P=>P&&P.to===m&&(P.x&&P.x.revive||P.kind==='item')))); }
    else if(e&&e.foeAll) chooseAll('foe',()=>plan({kind:'item',x,to:id}));
    else if(e&&e.foe) chooseFoe(f=>plan({kind:'item',x,f,to:id}));
    else if(e&&(e.hpAll||e.mpAll||e.guardAll||e.fireAll)) chooseAll('ally',()=>plan({kind:'item',x,to:id}));
    else chooseAlly(to=>{ if(fullUp(x,to)){ B.log=PARTY_INFO[to].name+" is full."; sfxAt('cant_do_that'); B.menu='items'; return; }    /* (FIGHT_BITES, 26-items.js) */
      plan({kind:'item',x,to}); },null,neediest(e||EAT[x]||{},topDown(B.party.filter(standing)),n=>fullUp(x,n)));
    return;
  }
  if(!canPay(x,id)){ B.log=x.hpCost?"Too worn out for that!":id==='kaitlyn'?"Not enough Music Points!":"Not enough MP!"; sfxAt('cant_do_that'); return; }
  const others=B.party.filter(m=>m!==id&&standing(m));
  const go=(f,to)=>plan({kind:x.hpCost&&actor()==='kaitlyn'?'karate':x.notes?'song':'skill',x,f,to});
  if(x.hpCost){ if(x.all) chooseAll('foe',()=>go()); else chooseFoe(f=>go(f)); }
  else if(x.notes){ if(x.pow>0&&!x.all&&!x.hits) chooseFoe(f=>go(f));
    else chooseAll(x.pow>0?'foe':'ally',()=>go()); }
  else if(x.mend||x.clear) chooseAlly(to=>go(null,to),null,neediest({hp:x.mend,cure:x.clear?'all':null},topDown(B.party.filter(standing))));
  else if(x.mock){ if(!others.length){ B.log="There's no one to copy!"; sfxAt('cant_do_that'); return; }      /* Mockingbird: whose to sing back */
    const H=B.heard||{}, ready=others.find(m=>H[m]||B.plan[m]&&mockable(B.plan[m].x||{})&&(B.plan[m].kind==='song'||B.plan[m].kind==='skill'));
    chooseAlly(to=>plan({kind:'skill',x,copy:to}),others,ready||others[0]); }
  else if(x.ouro||x.prowl||x.zoom) chooseAlly(()=>go(),[id]);      /* on themselves */
  else if(x.soul) chooseAll('ally',()=>go());
  else if(x.reviveAll){ if(B.party.every(standing)){ B.log="Everybody's already up."; sfxAt('cant_do_that'); return; } chooseAll('ally',()=>go(),B.party.filter(m=>!standing(m))); }
  else if(x.fireUp) chooseAlly(to=>go(null,to),B.party.filter(standing),others[0]||id);   /* Sage Advice: anyone up */
  else if(x.cover||x.coverAll){
    /* friends still standing, not Tex himself */
    if(!others.length){ B.log="There's no one to cover!"; sfxAt('cant_do_that'); return; }
    if(x.cover) chooseAlly(to=>go(null,to),others,others[0]);
    else chooseAll('ally',()=>go(),others); }
  /* Wake-Up Call: anyone, down or up (the pointer starts on the first one who's down) */
  else if(x.revive) chooseAlly(to=>go(null,to),B.party,B.party.find(m=>!standing(m))||neediest({hp:1},topDown(B.party)));
  else if(x.heal||x.shell||x.graze) chooseAlly(()=>go(),[id]);        /* on themselves */
  else if(x.mendAll||x.cureAll||x.guardAll) chooseAll('ally',()=>go());
  else if(x.all||x.pecks||x.weakAll||x.scareAll) chooseAll('foe',()=>go());
  else chooseFoe(f=>go(f));
}

/* ---------- the party's moves ---------- */
/* Flee: tried at once, for everyone. If it fails the party loses the round (the pests
   still get theirs). */
const canRun=()=>!B.boss||B.foes.some(f=>PESTS[f.sp].canFlee);            /* (a boss that lets her: Kathmandu, 65-wild-bosses.js) */
function tryFlee(){
  if(!canRun()){ B.log=PESTS[B.pest.species].noFlee; sfxAt('cant_do_that'); return; }
  B.turn='busy';
  if(Math.random()<fleeChance()){ B.over='flee'; B.log="You slipped away."; return; }
  B.plan={}; B.skipParty=true; startActions(); B.log="Couldn't get away!";
}
/* one that gets back up the first time it falls (PESTS' again: the Palmetto Bug, Kathmandu) */
function getsUp(f){ const P=PESTS[f.sp]; if(f.hp>0||!P.again||f.again) return false; f.again=true; f.hp=Math.max(1,Math.round(f.maxhp*P.again)); pop(P.againPop||"Still alive!",EX,EY-46,'#ffe08a',22); B.log=big(P.againSay||"It's STILL alive!"); return true; }
function hitFoe(f,dmg,label){
  if(f.st.away){ focus(f); pop("out of reach",EX,EY-10,'#e8eef8',18); B.log="It's out of reach!"; return 0; }          /* (the moray, back in its hole till its next turn) */
  const sure=B.turn!=='enemy'&&!!(B.sure&&B.sure[actor()]); if(sure) B.sure[actor()]=2;      /* (Midnight Prowl: used up when the move's over, afterAction) */
  const crit=B.turn!=='enemy'&&(B.forceCrit||B.inspire||sure||fourthNow(actor())||Math.random()<critChance(actor()));   /* (forceCrit: the effect tester's Play the move (critical)) */
  if(crit){ const d=Math.round(dmg*CRIT_MUL); label=label.replace(String(dmg),String(d))+"  Critical hit!"; dmg=d; }
  /* the Genji Gloves: both landings are a little softer (TWIN_HIT); so are both of Zoomies' moves (ZOOM_HIT) */
  const softer=B.turn==='enemy'?1:(B.twinSoft?TWIN_HIT:1)*(B.again&&B.again.id===actor()?ZOOM_HIT:1);
  if(softer<1){ const d=Math.max(1,Math.round(dmg*softer)); label=label.replace(String(dmg),String(d)); dmg=d; }
  /* a guarding pest takes half from every hit until its next turn (when it lets its guard down) */
  if(f.st.guard){ const d=Math.max(1,Math.round(dmg/2)); label=label.replace(String(dmg),String(d))+"  It's guarding!"; dmg=d; }
  if(PESTS[f.sp].tiny){ dmg=crit?3:1; label=""; }                       /* (Bingbong: every hit does 1) */
  { const T=tally(); T.n+=dmg; T.hits++; T.at=last; }
  f.hp=Math.max(0,f.hp-dmg); f.shake=crit?520:340; f.flash=crit?320:200; focus(f);
  getsUp(f);
  /* the last pest, beaten while this move still has hits to land, stands and takes every one of them; on the final hit it goes,
     slow motion and all (the user, Dec 22) */
  if(f.hp<=0&&moreHits()&&!B.foes.some(o=>o!==f&&o.hp>0)) f.linger=true;
  if(f.hp<=0&&allDown()&&!moreHits()) startFinisher(f);            /* (the last one: slow motion, 29-camera.js; on a move's final hit, not before: moreHits) */
  if(FX2){ const r=foeBox(f); f.hitT=0; f.hitBig=crit;
    B.stopT=Math.max(B.stopT||0,crit?130:70); quake(crit?5:2.2,crit?340:200);
    impactFx(r.x+r.w*0.42,r.y+r.h*0.5,crit); }
  if(crit){ pop("-"+dmg+"!",EX,EY-10,'#ff9a3a',52); pop("CRITICAL!",EX,EY-42,'#fff07a',28); B.critT=260; if(!hitSound('critical_hit')) blip(980,0.05,0.18,'square'); }
  else pop("-"+dmg,EX,EY-10,'#ffd24a');
  if(f.st.guard) hitSound('blocked',0.7);
  if(B.hitSnd) B.hitSnd=false; else if(!hitSound('heavy_hit',0.8)) thud();     /* (unless the blow brought its own) */
  if(f.hp>0&&f.st.sleep&&Math.random()<0.4){ f.st.sleep=0; if(f.st.was) f.st.was.sleep=false; }   /* a hit may wake it */
  if(f.hp>0&&f.st.confuse>0&&Math.random()<CONFUSE_CLEAR) f.st.confuse=0;   /* or clear its head */
  return dmg;                                       /* (what it took: after a critical or a guard) */
}
/* A quick pest (PESTS' dodge: the jellyfish, jaguar and panther) may slip away from a physical blow (a plain attack, a
   kick, a friend's claws and slams), not a song or magic, nor an inspired move, nor while it's asleep or held.
   The words are the user's (an inside joke): smoothly() */
const physical=sk=>!!sk.stat||TWIN_SKILLS.includes(sk.id);
const smoothly=n=>n+" smoothly dodged!";
function dodged(f){ const p=f&&PESTS[f.sp]&&PESTS[f.sp].dodge;
  if(f&&f.st.away){ focus(f); pop("out of reach",EX,EY-10,'#e8eef8',18); hitSound('miss'); B.log="It's out of reach!"; return true; }
  if(!p||f.hp<=0||B.forceCrit||B.inspire||f.st.sleep>0||f.st.bound>0||Math.random()>=p) return false;
  focus(f); pop("dodge",EX,EY-10,'#e8eef8'); hitSound('miss'); const T=tally(), s=smoothly(theFoe(f)); if(!T.said.includes(s)) T.said.push(s);
  B.log=tallyText(); return true; }
/* what a move has done so far (B.tally, fresh with each anim): every hit's damage, both landings of the Genji Gloves
   included, what was snitched, and who dodged. The total shows once it has hit more than once. */
const tally=()=>B.tally||(B.tally={n:0,hits:0,took:[],said:[]});
const tallyText=()=>{ const T=tally(); return [T.hits>1?T.n+" damage in all!":"",T.took.length?"Snitched "+listAnd(T.took)+"!":"",...T.said].filter(Boolean).join("  "); };
/* Blind members miss half their attacks */
function missed(id,f){ if(dodged(f)){ if(B.anim&&!tally().hits) B.anim.missed=true; return true; }
  if(has(id,'blind')&&Math.random()<0.5){ B.log=PARTY_INFO[id].name+" misses!"; hitSound('miss');
  if(B.anim) B.anim.missed=true; return true; } return false; }      /* (its own sounds from then on don't play: moveSounds) */
/* how hard a member hits: Weak takes 40% off; the Moonlit Feather adds 25% at night */
const weakMul=id=>has(id,'weak')?0.6:1;
/* how much harder a blow of theirs lands: every bonus they have of its kind (kick, fang, song; and at night, the Moonlit Feather's),
   from gear and tree alike, added together into one (+30% and +20% make +50%: the user, Dec 19) */
const hitMul=(id,kind)=>weakMul(id)*(1+(kind?perkOf(id,kind):0)+perkOf(id,isNight()?'night':'day'));      /* (day: the Sun Rosette) */
const kickPower=pow=>statOf('kaitlyn','str')*1.5*pow*hitMul('kaitlyn','kick');
/* Kaitlyn's kicks: the battle row (battle.png) plays, the hit lands partway through */
/* Focus: a member's next hit (every hit of that one move) is twice as hard; this uses it up */
function useCharge(id){ const m=B.charged[id]?2+perkOf(id,'focus'):1; B.charged[id]=false; return m; }   /* (x2.5 with Tituba's Catnip Sachet) */
const KICK_SHOUT=0.25;               /* how often a kick comes with a shout */
/* Each kick's battle row (battle.png), how long it plays (ms) and how far through it lands:
   Quick Kick's foot meets the pest on frame 9 of 20, Karate Kick's on 10 (its flash), and
   Harvest Moon's flip comes down on 10. (The effect tester's Timing can change them.) */
const KICKS={kick:{dur:1100,hit:0.4},karate:{dur:1500,hit:0.45},moon:{dur:1700,hit:0.46},hurricane:{dur:1700,hit:0.34},kick2:{dur:1250,hit:0.45}};       /* (Hurricane Kick: round twice in the air, each turn a hit; kick2: her second plain attack, a turning back kick, Dec 22) */
/* in her bikini (battle_bikini.png) they land on their own frames, whatever the tester's Timing says: Quick
   Kick's foot out on frame 13 of 25, Karate Kick's impact flash on 15 of 23 (the user: the hit and its
   sound there), Harvest Moon's high kick on 13 of 25 */
const BIKINI_KICK_HIT={kick:0.49,karate:0.615,moon:0.5,hurricane:0.36,kick2:0.44};
/* f: the foe, or null for every one (Harvest Moon: each takes spreadMul of it) */
/* spins: goes through them that many times, a moment apart (Hurricane Kick) */
const SPIN_GAP=300;
const nbJolt=()=>{ if(FX2&&nbBatl()){ B.stopT=Math.max(B.stopT||0,NB_JOLT[0]); quake(NB_JOLT[1],NB_JOLT[2]); } };          /* (a kick in Nightbloom: 73-nightbloom.js) */
function kick(f,pow,name,row,shouts,shout,spins){
  if(Math.random()<(shout===undefined?1:shout)){ const L=shouts.filter(([id])=>shoutReady(id)); if(L.length) sfxAt('shout_'+L[ri(0,L.length-1)][0]); }
  const chain=row==='kick'&&f&&attackChain('kaitlyn'); if(chain&&chain.length===1) row=chain[0];       /* (her plain kick: one of her two at random, or with the Genji Gloves both: chainAttack) */
  const K=KICKS[row]||KICKS.kick, T=()=>f?[f]:liveFoes();
  B.kickVar=BROW[row]!==undefined||row==='kick2'?row:'kick';
  const sheet=sheetFor(name); B.sheetMove=moveFx(name,null,sheet,T,'kaitlyn');
  if(chain&&chain.length>1){ chainAttack('kaitlyn','kick',chain,f,(t,i,n,cm)=>{ if(t.hp>0&&missed('kaitlyn',t)) return;
      focus(t); if(sheet) sheetHitOn(sheet,t,i,n,'kaitlyn'); const dmg=soften(kickPower(pow)*rnd(0.85,1.15)*cm,foeDef(t));
      if(FX2) markFoe('kick',t); else { burst(EX-20,EY+16,'#ffe6a0',16,0.19); burst(EX-30,EY+34,'#d8c49a',12,0.13); }
      B.hitSnd=hitSound('kick_hit'); hitFoe(t,dmg,""); nbJolt(); B.log=tallyText()||B.log; }); return; }
  anim('kick',K.dur,()=>{
    if(missed('kaitlyn',f)) return;
    const L0=T().filter(hittable); if(!L0.length) return;
    focus(L0[0]); if(sheet) playMoveSheet(sheet,L0,'kaitlyn');
    const cm=useCharge('kaitlyn'), sp=spreadMul(L0.length), A=B.anim;
    for(let i=1;i<(spins||1);i++){ B.pending=(B.pending||0)+1; bLater(()=>{ const L=T().filter(hittable); B.pending--; if(!B.over) withMove(A,()=>{ pass(L); B.log=tallyText()||B.log; }); },nbSpinGap()*i); }      /* (who's struck counted before the count's let go: the last pest lingers for the final spin) */
    const pass=L=>L.forEach(t=>{ if(!f&&dodged(t)) return; const dmg=soften(kickPower(pow)*sp*rnd(0.85,1.15)*cm,foeDef(t));
      if(FX2) markFoe(row==='kick'||row==='kick2'?'kick':'karate',t); else { burst(EX-20,EY+16,'#ffe6a0',16,0.19); burst(EX-30,EY+34,'#d8c49a',12,0.13); }
      B.hitSnd=t===L[0]?hitSound('kick_hit'):true; hitFoe(t,dmg,name+" lands for "+dmg+"!"+(cm>1?"  A focused blow!":"")); });
    pass(L0); nbJolt();
    B.log=tallyText()||B.log;         /* (the total, when it hit more than once: Harvest Moon, the Genji Gloves) */
  },{tgt:f||null,hitK:K.hit});
}
/* ---- PLAIN ATTACKS IN A CHAIN (Dec 22; it grew out of Dracula's slashes, 52-dracula.js) ----
   A member's plain attacks are sheets of their own: PARTY_ART[id].attack, attack2... (CHAIN_KEYS; Kaitlyn's are her battle rows kick
   and kick2). Alone, a plain attack plays one of them at random (the first CHAIN_SOLO[id] of them: Dracula's third and fourth are
   only for his combos). With the Genji Gloves it plays the first then the second, and each lands: not anim's twinHit, which stays
   for skills and her other kicks. Dracula's Crissaegrim (thrice) is four hits, the first four sheets,
   those after the first on a pest at random; with the Gloves too, eight (CHAIN_ORDER: which sheets, in what order, for that many hits).
   Chained, the end of one and the start of the next are cut so they flow (CHAIN_CUT[id][key]: [first frame when another comes before,
   last frame + 1 when another follows]; else a tenth off its start and a fifth off its end) and they play quicker (CHAIN_PACE, a
   member's own in CHAIN_PACE_OF). A sheet lasts ATTACK_MS alone (CHAIN_LEN[id][key] for another; her kicks KICKS' dur) and lands
   CHAIN_LAND[id][key] of the way through it; CHAIN_HOLD[id][key]: [frame, ms] stays that long more on that frame (Dracula's kneel) (Dracula's: DRACULA_ART.slash, from the build; her kicks: kickLand).
   The first hit is the move's own landing (anim's onHit); every later one lands by the move's clock (slashTick, from drawBattleScene),
   so a blow's freeze or the last blow's slow motion keeps them in step with the swings. Every one lands, as a flurry's do: once no
   pest is left standing they go on striking the last one hit (linger), so a chain adds up to its "damage in all". */
const CHAIN_KEYS=['attack','attack2','attack3','attack4'], ATTACK_MS=900, CHAIN_PACE=0.72;
const CHAIN_ORDER={}, CHAIN_SOLO={}, CHAIN_LEN={}, CHAIN_PACE_OF={}, CHAIN_HOLD={},
  /* (the friends' second attacks, made Dec 22: Ivy's low strike along the ground, Tituba rearing up to rake down, Tex's neck shot out low) */
  CHAIN_CUT={ivy:{attack:[2,12],attack2:[1,20]},tituba:{attack:[8,26],attack2:[1,24]},tex:{attack:[2,20],attack2:[1,24]}},
  CHAIN_LAND={ivy:{attack:0.6,attack2:0.435},tituba:{attack:0.57,attack2:0.5},tex:{attack:0.54,attack2:0.577}};
const fitKicks=()=>({nb:NB_KICK_HIT,sd:SD_KICK_HIT,cb:CB_KICK_HIT})[fightFit()];
const kickLand=k=>{ const T=batlBikini()?BIKINI_KICK_HIT:ownFight()?fitKicks():null, v=T&&T[k]!=null?T[k]:(KICKS[k]||{}).hit; return v!=null?v:(T&&T.kick)||KICKS.kick.hit; };
/* which sheets a member has to attack with, in order (her second kick only once the outfit she's in has its row) */
function chainKeys(id,most){
  if(id==='kaitlyn'){ const a=batlRow('kick'), b=batlRow('kick2'); return a?(b&&!!b.bikini===!!a.bikini&&!!b.nb===!!a.nb?['kick','kick2']:['kick']):[]; }
  const P=PARTY_ART[id]; return P?((CHAIN_ORDER[id]||{})[most]||CHAIN_KEYS).filter(k=>P[k]&&P[k].f&&P[k].f.length).slice(0,most||9).filter(k=>poseReady(P[k])):[]; }      /* (most: asking after a sheet fetches it, so only those that could play) */
const chainN=(id,k)=>id==='kaitlyn'?batlN(k)||1:PARTY_ART[id][k].f.length;
const chainLand=(id,k)=>{ if(id==='kaitlyn') return kickLand(k); const P=PARTY_ART[id], v=P.slash&&P.slash[k]!=null?P.slash[k]:(CHAIN_LAND[id]||{})[k]; return v!=null?v:0.55; };
const chainMs=(id,k)=>(CHAIN_LEN[id]||{})[k]||(id==='kaitlyn'?(nbBatl()&&NB_CHAIN_MS[k])||(KICKS[k]||KICKS.kick).dur:ATTACK_MS);
/* the sheets this plain attack plays: one at random, or with the Genji Gloves (B.twin) or the Crissaegrim their first, second... in turn */
function attackChain(id){
  const n=(perkOf(id,'thrice')>0?4:1)*(B.twin?2:1), K=chainKeys(id,n===1?CHAIN_SOLO[id]:n); if(!K.length) return null;
  if(n===1) return [K[Math.floor(Math.random()*Math.min(K.length,CHAIN_SOLO[id]||K.length))]];
  return Array.from({length:n},(_,i)=>K[i%K.length]); }
/* each sheet's stretch of the move: k its key, a..z the frames played, t0..t1 ms, hit: when it lands */
function slashSegs(id,keys){
  const n=keys.length, pace=n>1?CHAIN_PACE_OF[id]||CHAIN_PACE:1; let t=0;
  return keys.map((k,i)=>{ const L=chainN(id,k), C=(CHAIN_CUT[id]||{})[k]||[Math.round(L*0.1),Math.round(L*0.8)], a=i>0?Math.min(C[0],L-1):0, z=i<n-1?clamp(C[1],a+1,L):L, ms=chainMs(id,k)/L*pace,
    land=Math.round(chainLand(id,k)*L), H=(CHAIN_HOLD[id]||{})[k], h=H&&H[0]>=a&&H[0]<z?H:null, s={k,a,z,ms,t0:t,t1:t+(z-a)*ms+(h?h[1]:0),h}; s.hit=s.t0+(Math.min(z-1,Math.max(a,land))-a)*ms+(h&&land>h[0]?h[1]:0); t=s.t1; return s; }); }
/* the sheet and frame to show now (drawMemberAt, while B.anim.slashes) */
function slashFrame(A){
  const S=A.slashes, t=Math.max(0,A.t), s=S.find(q=>t<q.t1)||S[S.length-1];
  let u=t-s.t0; if(s.h){ const at=(s.h[0]-s.a+1)*s.ms; u=u<at?u:Math.max(at-1,u-s.h[1]); }                    /* (held on a frame) */
  return {k:s.k,i:clamp(s.a+Math.floor(u/s.ms),s.a,s.z-1)}; }
/* play them: strike(t,i,n,cm) lands hit i of n on pest t (cm: Focus). o.stray: the hits after the first go to a pest at random (the
   Crissaegrim); else the one picked, or once it's down another; with none left standing, the last one hit (flurry's way).
   o.whoosh: a swish as each later swing starts */
function chainAttack(id,kind,keys,f,strike,o){
  o=o||{}; B.twin=false;                                   /* (the Genji Gloves are the second sheet here, not anim's twinHit) */
  const S=slashSegs(id,keys), n=S.length, dur=S[n-1].t1; let last=f, cm=1;
  const any=()=>{ const L=liveFoes(); return L.length?L[Math.floor(Math.random()*L.length)]:last; };
  /* (who the next hit's for is picked as this one lands, so they can go over to it: wayMake, 81-impact.js) */
  const next=[], pick=i=>i===0||!o.stray?(f.hp>0?f:any()):any();
  const go=i=>{ const q=next[i], t=q&&(q.hp>0||!liveFoes().length)?q:pick(i); if(!t) return; last=t; strike(t,i,n,cm); if(i<n-1&&B&&!B.over) next[i+1]=pick(i+1); };
  anim(kind,dur,()=>{ cm=useCharge(id); go(0); },{tgt:f,multi:n>1,slashes:S,hitK:S[0].hit/dur,slashNext:1,slashHit:go,next,whoosh:o.whoosh}); }
/* the later hits, by the move's own clock (drawBattleScene) */
function slashTick(A){
  const S=A.slashes; if(!S||!A.hit) return;
  while(A.slashNext<S.length&&A.t>=S[A.slashNext].t0&&!S[A.slashNext].sw){ S[A.slashNext].sw=1; if(A.whoosh) hitSound('whoosh',0.5); }
  while(A.slashNext<S.length&&A.t>=S[A.slashNext].hit){ const i=A.slashNext++; if(B.over) break; A.slashHit(i); } }
function doAttack(f){
  if(typeof f==='string'){ attackFriend(f); return; }
  const id=actor(), I=PARTY_INFO[id];
  B.turn='busy';
  if(id==='kaitlyn'){ kick(f,I.pow,"Quick Kick",'kick',KICK_SHOUTS,KICK_SHOUT); return; }
  /* the others' free hit, from Strength. Ivy's is a weak bite, but the venom always takes,
     and now and then it's too much */
  const sheet=sheetFor(I.attack); B.sheetMove=moveFx(I.attack,null,sheet,()=>[f],id);
  const chain=attackChain(id);
  if(chain){ const two=perkOf(id,'thrice')>0; hitSound('whoosh',0.6);
    chainAttack(id,'lunge',chain,f,(t,i,n,cm)=>{ if(t.hp>0&&missed(id,t)) return;
      focus(t); if(sheet){ if(n>1) sheetHitOn(sheet,t,i,n,id); else playMoveSheet(sheet,[t],id); }
      const dmg=soften(statOf(id,'str')*1.5*I.pow*hitMul(id,'fang')*cm*rnd(0.85,1.15),foeDef(t));
      if(FX2&&ATTACK_MARK[id]) markFoe(ATTACK_MARK[id],t); else burst(EX-20,EY+20,'#ffe6a0',14,0.17);
      B.hitSnd=!!ATTACK_SOUND[id]&&hitSound(ATTACK_SOUND[id]);
      hitFoe(t,dmg,n>1?"":I.name+"'s "+I.attack+" hits for "+dmg+"!"+(cm>1?"  A focused blow!":"")); B.log=tallyText()||B.log;
      if(t.hp>0&&Math.random()<perkOf(id,'bind')) foeStatus(t,'bound');            /* (the Gavel) */
      if(t.hp>0&&Math.random()<perkOf(id,'poison')) foeStatus(t,'poison');         /* (the Thornclaws) */
      if(t.hp<=0||!I.venom) return;
      foeStatus(t,'venom',venomDmg(id),id); burst(EX,EY+10,'#5ab06a',12,0.12);
      if(!t.boss&&Math.random()<KILL_CHANCE){ t.hp=0; B.log=big(PARTY_INFO.ivy.name+"'s venom finishes it!"); }
    },{stray:two,whoosh:true}); return; }
  /* (below: a member with no attack sheet at all) */
  /* the Crissaegrim: four hits, those after the first a pest at random */
  if(perkOf(id,'thrice')>0){ hitSound('whoosh',0.6); anim('lunge',900,()=>{ const cm=useCharge(id), n0=[0]; flurry(4,(t,up)=>{ if(!n0[0]++&&f.hp>0) t=f; if(t.hp<=0||missed(id,t)) return; if(sheet) sheetHitOn(sheet,t,n0[0]-1,4,id); focus(t); const dmg=soften(statOf(id,'str')*1.5*I.pow*hitMul(id,'fang')*cm*rnd(0.85,1.15),foeDef(t));
      if(FX2&&ATTACK_MARK[id]) markFoe(ATTACK_MARK[id],t); B.hitSnd=!!ATTACK_SOUND[id]&&hitSound(ATTACK_SOUND[id]); hitFoe(t,dmg,""); B.log=tallyText()||B.log; }); },{tgt:f,multi:true}); return; }
  hitSound('whoosh',0.6);                        /* (after its settings are in place, so they cover it) */
  anim('lunge',900,()=>{
    if(missed(id,f)) return;
    focus(f); if(sheet) playMoveSheet(sheet,[f],id); const cm=useCharge(id), power=statOf(id,'str')*1.5*I.pow*hitMul(id,'fang')*cm;
    const dmg=soften(power*rnd(0.85,1.15),foeDef(f));
    if(FX2&&ATTACK_MARK[id]) markFoe(ATTACK_MARK[id],f); else burst(EX-20,EY+20,'#ffe6a0',14,0.17);
    B.hitSnd=!!ATTACK_SOUND[id]&&hitSound(ATTACK_SOUND[id]);
    hitFoe(f,dmg,I.name+"'s "+I.attack+" hits for "+dmg+"!"+(cm>1?"  A focused blow!":"")); B.log=tallyText()||B.log;
    if(f.hp>0&&Math.random()<perkOf(id,'bind')) foeStatus(f,'bound');            /* (the Gavel) */
    if(f.hp>0&&Math.random()<perkOf(id,'poison')) foeStatus(f,'poison');         /* (the Thornclaws) */
    if(f.hp<=0||!I.venom) return;
    foeStatus(f,'venom',venomDmg(id),id);
    burst(EX,EY+10,'#5ab06a',12,0.12);
    if(!f.boss&&Math.random()<KILL_CHANCE){ f.hp=0; B.log=big(PARTY_INFO.ivy.name+"'s venom finishes it!"); }
  },{tgt:f});
}
/* A member hits a friend (picked, or when confused): their own plain attack, softened by the
   friend's Defense, with no Pep for it (pepFill isn't called). It always wakes a sleeper, and
   may shake off confusion (CONFUSE_CLEAR). */
const CONFUSE_CLEAR=0.5;
function attackFriend(to){
  const id=actor(), I=PARTY_INFO[id], s=slotOf(to);
  B.turn='busy'; B.menu='cmd';
  const aim=()=>{ EX=s.x; EY=headOf(to)+(s.y-headOf(to))*0.4; };
  const land=()=>{ aim(); if(missed(id)) return;
    const raw=id==='kaitlyn'?kickPower(I.pow):statOf(id,'str')*1.5*I.pow;
    hitFriend(to,soften(raw*hitMul(id)*useCharge(id)*rnd(0.85,1.15),statOf(to,'def')),id==='kaitlyn'?'kick_hit':ATTACK_SOUND[id]); };
  aim();
  if(id==='kaitlyn'){ B.kickVar='kick'; anim('kick',KICKS.kick.dur,land,{tgt:null,mate:to,hitK:KICKS.kick.hit}); }
  else { hitSound('whoosh',0.6); anim('lunge',900,land,{tgt:null,mate:to}); }
}
function hitFriend(to,dmg,snd){
  const M=member(to), s=slotOf(to);
  M.hp=Math.max(0,M.hp-dmg); pop("-"+dmg,s.x,headOf(to),'#ff8a8a');
  if(FX2){ (B.mhit||(B.mhit={}))[to]={t:0,big:false}; impactFx(s.x+8*s.s,(s.y+headOf(to))/2,false,'hurt'); B.stopT=Math.max(B.stopT||0,60); quake(1.8,180); }
  else burst(s.x,s.y-80,'#ff9a8a',8);
  if(!(snd&&hitSound(snd))) hitSound('heavy_hit',0.8);
  if(reborn(to)){ B.log=big(rebornSay(to)); return; }
  const S=B.st[to]; if(S&&M.hp>0){ if(S.sleep>0) S.sleep=0; if(S.confuse>0&&Math.random()<CONFUSE_CLEAR) S.confuse=0; }
  B.log=""; if(!standing(to)){ B.log=big(PARTY_INFO[to].name+" is down!"); wornOut(); }
}
/* Confused: each turn it counts down, and half the time (instead of their move) a member hits
   a teammate or themself, a pest one of the pests (itself too) with its plain hit; Tiny One, whose
   own move is a healing Tweet, tweets for the pests instead. True when that's what happened. */
function confusedTurn(id){
  const S=B.st[id]; S.confuse--;
  if(Math.random()>=0.5) return false;
  const up=B.party.filter(standing), to=up[ri(0,up.length-1)];
  B.turn='busy'; B.log=PARTY_INFO[id].name+" is confused!"; troubleFx(id,'confuse');
  bLater(()=>{ if(!B||B.over) return; B.act=B.party.indexOf(id); B.log="";
    if(PARTY_INFO[id].tweet) doTweet(true); else attackFriend(to); },1100);     /* (Tiny One's own move heals: the pests, now) */
  return true;
}
function foeConfused(f){
  const L=liveFoes(), t=L[ri(0,L.length-1)], sk=PESTS[f.sp].skills.find(s=>s.pow>0)||{pow:1,fx:'bash'};
  B.log=theFoe(f)+" is confused!"; troubleFx(f,'confuse');
  bLater(()=>{ if(!B||B.over) return; B.log=""; hitSound('whoosh',0.6);
    anim('enemy',900,()=>{ focus(t); const dmg=soften(f.atk*sk.pow*rnd(0.8,1.2)*(f.st.weak>0?0.6:1),foeDef(t));
      B.hitSnd=hitSound(FOE_HIT_SOUND[sk.fx]||'heavy_hit'); hitFoe(t,dmg,""); },{fx:sk.fx,targets:[],self:true,foe:f}); },1100);
}
/* Kaitlyn's kicks paid for with a little of her HP: Karate Kick (twice a Quick Kick) and
   Harvest Moon (as hard, at every pest: all), each with its own battle row */
function useKarate(mv,f){
  const id=actor(), M=member(id), c=hpCostOf(mv,id), s=slotOf(id);
  M.hp=Math.max(1,M.hp-c); pop("-"+c,s.x,headOf(id),'#ffb0a8');
  B.turn='busy'; B.menu='cmd';
  kick(mv.all?null:f,mv.pow,mv.name,mv.row||mv.id,KARATE_SHOUTS,KICK_SHOUT,mv.spins);
}
const songPower=()=>statOf('kaitlyn','int')*1.3*hitMul('kaitlyn','song')*songMul();   /* (Songday: stronger) */
/* Tiny One's healing, with the Silver Bell on */
const healMul=id=>(id==='tiny'?songMul():1)*(1+perkOf(id,'heal'));     /* (Tiny One's heals are songs) */
/* Kaitlyn's songs play out on their own like anyone's skill (no rhythm game): as strong
   as a song played at SONG_ACC */
const SONG_ACC=0.82;
/* what her gear adds to every hit of a song: the Bone Flute's healing, the Ink Pot's ink */
function songExtras(t,d){ if(!d) return; const h=perkOf('kaitlyn','songHeal'), p=perkOf('kaitlyn','songBlind'); if(h>0) B.party.filter(standing).forEach(id=>{ if(member(id).hp<member(id).maxhp) mendMember(id,member(id).maxhp*h); }); if(p>0&&t.hp>0&&Math.random()<p) foeStatus(t,'blind'); }
function useSong(mv,f){
  G.player.mp-=mpCost({...mv,song:true},'kaitlyn'); B.turn='busy'; B.menu='cmd';
  /* the song's own recording (sfx/<song name>): she plays it through, and its effect lands
     as it ends (anim's atEnd) */
  const sheet=sheetFor(mv.name);
  B.sheetMove=moveFx(mv.name,null,sheet,mv.pow>0&&mv.hits?null:()=>mv.pow>0?(mv.all?liveFoes():f?[f]:[]):B.party.filter(standing),'kaitlyn');
  const acc=SONG_ACC, len=voiceLen(soundKey(mv.name));
  if(len){ if(!silenced(soundKey(mv.name))) duckMusic(len); } else if(!moveMuted()) playOne('flute',0.5);
  B.log=mv.name;
  {
    anim(mv.fx,1500,()=>{
      if(sheet&&!(mv.pow>0&&mv.hits)) playMoveSheet(sheet,mv.pow>0?(mv.all?liveFoes():f?[f]:[]):B.party.filter(standing),'kaitlyn');
      /* healing songs reach the whole party: a share of each one's max HP */
      if(mv.heal) B.party.filter(standing).forEach(id=>mendMember(id,member(id).maxhp*mv.heal*songMul()));
      const pc="", healed=mv.heal?"  Everyone heals!":"";
      const songHit=(t,cm)=>soften(songPower()*mv.pow*(0.35+acc*1.1)*cm*songWeak(t),foeDef(t),true);
      if(mv.pow>0&&mv.hits){
        /* hits at whoever's still there, a moment apart (every one lands: see flurry) */
        const cm=useCharge('kaitlyn'), got=[]; let hitN=0;
        flurry(mv.hits,(t,up)=>{ const dmg=songHit(t,cm);
          if(sheet) sheetHitOn(sheet,t,hitN++,mv.hits,'kaitlyn'); else if(FX2&&mv.fx==='thorn') thornBurst(t);
          const d=hitFoe(t,dmg,""); songExtras(t,d); got.push(up&&t.hp<=0?d+" (it runs off)":String(d));
          B.log=total(got)+" damage in all!"; });
      } else if(mv.pow>0&&f){
        /* a song for everyone hits every pest still there; then each may be troubled */
        const T=mv.all?liveFoes():[f], cm=useCharge('kaitlyn'), by={Weakened:[],Bound:[],Poisoned:[]}, sp=spreadMul(T.length);
        let all=0;
        T.forEach(t=>{ const dmg=songHit(t,cm*sp);
          { const d=hitFoe(t,dmg,mv.name+" hits for "+dmg+"!"+pc); all+=d; songExtras(t,d); }
          if(t.hp<=0) return;
          if(mv.weak&&lucky(mv.weak)){ foeStatus(t,'weak'); by.Weakened.push(t); }
          if(mv.bind&&lucky(mv.bind)){ foeStatus(t,'bound'); by.Bound.push(t); }
          if(mv.sleepEach&&lucky(mv.sleepEach*(t.boss?0.5:1))) foeStatus(t,'sleep');
          if(mv.poison&&Math.random()<mv.poison){ foeStatus(t,'poison'); by.Poisoned.push(t); } });
        if(mv.healPer) B.party.filter(standing).forEach(id=>mendMember(id,member(id).maxhp*mv.healPer*T.length*songMul()));
        B.log=T.length>1?all+" damage in all!":"";
      } else B.log="";
    },{tgt:f,hold:len*1000,atEnd:true,multi:mv.pow>0&&mv.hits>1});
  }
}
/* ---------- Pep Rally (PEP_SONGS) ----------
   Played before anyone moves: the meter empties, the rhythm game plays the song's stretch,
   then it lands, as strong as it was played (attacks and Tangleroot Reel; the others
   always work). Then the round goes on. */
function playRally(s){
  B.turn='busy'; B.act=B.party.indexOf('kaitlyn'); G.pep=0;
  startRhythm(null,{notes:0,name:s.name,mp:0,song:s.song,section:s.sec,pep:s,cb:acc=>{
    G.scene='battle'; B.menu='cmd'; B.log=""; startUlt(s,acc);
  }});
}
/* ---------- the Pep Rally's "ultimate" moment ----------
   After the rhythm game: a flash, and the field goes dark behind everyone, with focus
   lines rushing in on Kaitlyn and staves of notes waving past. A cut-in sweeps across
   (her portrait, the song's name, notes racing by) with a whoosh, a boom and a bright
   chord (a recording, sfx/pep cutin.wav, if there is one). Then she plays on the dark
   stage, notes and comic pops flying off her flute, and as the song lands there's a flash
   and the light comes back.
   Times from the start: the cut-in slides in over ULT_IN, starts to go at ULT_OUT and is
   gone at ULT_GONE, when she starts to play (for ULT_PLAY); the dark lifts over ULT_FADE
   once the song lands. */
const ULT_IN=260, ULT_OUT=1300, ULT_GONE=1520, ULT_PLAY=1800, ULT_FADE=450;
function startUlt(s,acc){
  B.ult={t:0,s,acc,seed:Math.floor(Math.random()*9999)+1,notes:[],pops:[],lit:null,lastPop:0};
  B.critT=200; duckMusic(3.6);
  B.sheetMove=moveFx(s.name,null,null,null,'kaitlyn');   /* (the Pep Rally's sound settings cover its cut-in too) */
  ultStinger();
}
function ultStinger(){
  if(hitSound('pep_cutin')||!AC) return;
  const t=AC.currentTime;
  /* a whoosh: noise through a filter sweeping up */
  const nz=AC.createBufferSource(), bp=AC.createBiquadFilter(), ng=AC.createGain();
  nz.buffer=noiseBuf; bp.type='bandpass'; bp.Q.value=1.1; bp.frequency.setValueAtTime(350,t); bp.frequency.exponentialRampToValueAtTime(5200,t+0.3);
  ng.gain.setValueAtTime(0.0001,t); ng.gain.exponentialRampToValueAtTime(0.55,t+0.14); ng.gain.exponentialRampToValueAtTime(0.001,t+0.42);
  nz.connect(bp); bp.connect(ng); ng.connect(fxOut()); nz.start(t); nz.stop(t+0.45);
  /* a deep boom as it lands */
  const o=AC.createOscillator(), og=AC.createGain(); o.type='sine';
  o.frequency.setValueAtTime(150,t+0.2); o.frequency.exponentialRampToValueAtTime(38,t+0.75);
  og.gain.setValueAtTime(0.0001,t); og.gain.setValueAtTime(0.0001,t+0.19); og.gain.exponentialRampToValueAtTime(0.7,t+0.21); og.gain.exponentialRampToValueAtTime(0.001,t+0.85);
  o.connect(og); og.connect(fxOut()); o.start(t); o.stop(t+0.9);
  /* and a bright chord, rolled up quickly, that rings */
  [1046.5,1318.5,1568,2093].forEach((f,i)=>{ const o=AC.createOscillator(), g=AC.createGain(), st=t+0.2+i*0.03;
    o.type=i%2?'triangle':'square'; o.frequency.value=f;
    g.gain.setValueAtTime(0.0001,st); g.gain.exponentialRampToValueAtTime(i%2?0.13:0.045,st+0.02); g.gain.exponentialRampToValueAtTime(0.001,st+1.1);
    o.connect(g); g.connect(fxOut()); o.start(st); o.stop(st+1.15); });
}
/* moves the moment on; returns how dark the stage is (0 once it's over) */
function updateUlt(dt){
  const U=B.ult; if(!U) return 0;
  U.t+=dt;
  if(!U.played&&U.t>=ULT_GONE){ U.played=true; const s=U.s; B.log=s.name;
    const was=B.sheetMove;                   /* (set up in startUlt, so its cut-in had its settings) */
    B.sheetMove=moveFx(s.name,null,sheetFor(s.name),()=>s.pow||s.bindAll?liveFoes():B.party.filter(standing),'kaitlyn');
    if(was&&was.heard) B.sheetMove.heard=was.heard;
    playOne('flute',0.5);
    anim(s.pow?'hymn':'lull',ULT_PLAY,()=>{ rallyLands(s,U.acc); U.lit=U.t; B.critT=320; quake(6,360); },
      {tgt:s.pow?liveFoes()[0]:null,heal:!s.pow&&!s.bindAll}); }
  if(U.lit!==null&&U.t-U.lit>=ULT_FADE){ B.ult=null; return 0; }
  return U.lit!==null?1-(U.t-U.lit)/ULT_FADE:Math.min(1,U.t/160);
}
/* a music note, drawn smooth: head, stem and flag, or two joined by a beam (sz: its height) */
function ultNote(c,x,y,sz,col,rot,two){
  c.save(); c.translate(x,y); c.rotate(rot||0); c.fillStyle=col; c.strokeStyle=col;
  const r=sz*0.2, sx=r*1.05;
  c.beginPath(); c.ellipse(0,0,r*1.25,r*0.9,-0.4,0,TAU); c.fill();
  if(two){ c.beginPath(); c.ellipse(sz*0.62,-sz*0.12,r*1.25,r*0.9,-0.4,0,TAU); c.fill(); }
  c.lineWidth=Math.max(0.8,sz*0.09);
  c.beginPath(); c.moveTo(sx,0); c.lineTo(sx,-sz);
  if(two){ c.moveTo(sz*0.62+sx,-sz*0.12); c.lineTo(sz*0.62+sx,-sz*1.12); c.stroke();
    c.lineWidth=sz*0.18; c.beginPath(); c.moveTo(sx,-sz+sz*0.08); c.lineTo(sz*0.62+sx,-sz*1.12+sz*0.08); }
  else { c.stroke(); c.beginPath(); c.moveTo(sx,-sz); c.quadraticCurveTo(sx+sz*0.45,-sz*0.72,sx+sz*0.3,-sz*0.4); }
  c.stroke(); c.restore();
}
const ULT_COLS=['#ffe08a','#ff9ad0','#a8e0ff','#b8f0a0'];
/* the dark stage, over the backdrop and behind everyone: deep purple round Kaitlyn going
   black at the edges, focus lines rushing in on her (dealt afresh every few frames), and
   two staves of notes waving past */
function drawUltStage(a){
  const U=B.ult, T0=BAND_TOP(), T1=BAND_BOT(), H=T1-T0, P=slotOf('kaitlyn'), cx=P.x, cy=P.y-44*P.s;
  b.save(); b.globalAlpha=a*0.94;
  const g=b.createRadialGradient(cx,cy,8,cx,cy,H*0.85); g.addColorStop(0,'#4a1a5e'); g.addColorStop(0.45,'#1a0a28'); g.addColorStop(1,'#040208');
  b.fillStyle=g; b.fillRect(FX0()-10,T0,SCR_W+20,H);
  let sd=Math.floor(U.t/55)*7919+U.seed; const r=()=>(sd=(sd*16807+11)%2147483647)/2147483647;
  b.fillStyle='#ffffff';
  for(let i=0;i<58;i++){ const an=r()*TAU, w=0.004+r()*0.014, r0=62+r()*80, R=Math.max(H*1.3,SCR_W);
    b.globalAlpha=a*(0.1+r()*0.28);
    b.beginPath(); b.moveTo(cx+Math.cos(an)*r0,cy+Math.sin(an)*r0);
    b.lineTo(cx+Math.cos(an-w)*R,cy+Math.sin(an-w)*R); b.lineTo(cx+Math.cos(an+w)*R,cy+Math.sin(an+w)*R); b.fill(); }
  const notes=[];
  b.globalAlpha=1; b.globalCompositeOperation='lighter'; b.lineWidth=0.9;
  for(let k=0;k<2;k++){ const y0=T0+H*(0.2+k*0.36), ph=U.t/320+k*2.2, dir=k?-1:1, wav=x=>Math.sin(x/62+ph)*15*dir;
    b.strokeStyle=k?'rgba(255,130,200,'+(0.4*a)+')':'rgba(255,215,120,'+(0.4*a)+')';
    for(let l=0;l<5;l++){ b.beginPath(); for(let x=FX0()-12;x<=FX1()+12;x+=8){ const y=y0+l*4.2+wav(x); x===FX0()-12?b.moveTo(x,y):b.lineTo(x,y); } b.stroke(); }
    for(let n=0;n<Math.round(6*SCR_W/LW);n++){ const span=SCR_W+80, x=FX0()+((n*67+U.t*0.3*dir)%span+span)%span-40;
      notes.push([x,y0+8.4+wav(x)+((n*3)%5-2)*2.1,k,n]); } }
  b.restore();
  notes.forEach(([x,y,k,n])=>{ glowAt(x,y-4,9,k?'#ff8ac8':'#ffd860',a*0.55); b.globalAlpha=a; ultNote(b,x,y,10,k?'#ffd0ea':'#fff2c0',0,n%3===0); });
  b.globalAlpha=1;
}
/* in front of everyone while she plays: notes flying off her flute, and comic pops */
function drawUltFront(dt,a){
  const U=B.ult, T0=BAND_TOP(), H=BAND_BOT()-T0, P=slotOf('kaitlyn'), fx=P.x+16*P.s, fy=P.y-66*P.s;
  if(U.played&&U.lit===null){
    if(Math.random()<dt/55) U.notes.push({x:fx,y:fy,vx:rnd(-0.02,0.2),vy:rnd(-0.16,-0.03),t:0,life:rnd(650,1050),col:ULT_COLS[ri(0,3)],rot:rnd(-0.5,0.5),vr:rnd(-0.004,0.004),sz:rnd(8,13)});
    if(U.t-U.lastPop>330&&U.pops.length<3){ U.lastPop=U.t;
      U.pops.push({x:rnd(FX0()+36,FX1()-36),y:rnd(T0+30,T0+H*0.55),t:0,r:rnd(18,26),rot:rnd(-0.35,0.35),col:ULT_COLS[ri(0,3)],word:['♪','♫','!!','♪!'][ri(0,3)]}); }
  }
  U.notes.forEach(n=>{ n.t+=dt; n.x+=n.vx*dt; n.y+=n.vy*dt; n.rot+=n.vr*dt; const q=1-n.t/n.life;
    glowAt(n.x+2,n.y-n.sz*0.5,n.sz,n.col,q*a*0.7); b.globalAlpha=Math.max(0,q*a); ultNote(b,n.x,n.y,n.sz,n.col,n.rot,n.sz>11); });
  U.notes=U.notes.filter(n=>n.t<n.life);
  U.pops.forEach(p=>{ p.t+=dt; const sc=p.t<120?p.t/120*1.25:p.t<200?1.25-0.25*(p.t-120)/80:1, al=p.t>420?1-(p.t-420)/140:1;
    if(al<=0) return;
    b.save(); b.translate(p.x,p.y); b.rotate(p.rot); b.scale(sc,sc); b.globalAlpha=al*a;
    b.beginPath(); for(let i=0;i<28;i++){ const an=i/28*TAU, rr=i%2?p.r*0.62:p.r*(i%4?1:1.18); b.lineTo(Math.cos(an)*rr,Math.sin(an)*rr*0.8); } b.closePath();
    b.fillStyle='#fffbe8'; b.fill(); b.lineWidth=1.6; b.strokeStyle='#2a1430'; b.stroke();
    b.beginPath(); for(let i=0;i<28;i++){ const an=i/28*TAU, rr=(i%2?p.r*0.62:p.r)*0.72; b.lineTo(Math.cos(an)*rr,Math.sin(an)*rr*0.8); } b.closePath();
    b.fillStyle=p.col; b.fill();
    b.font='bold '+Math.round(p.r*0.9)+'px '+FONT; b.textAlign='center'; b.textBaseline='middle'; b.lineJoin='round'; b.lineWidth=2.4; b.strokeStyle='#2a1430';
    b.strokeText(p.word,0,1); b.fillStyle='#ffffff'; b.fillText(p.word,0,1);
    b.restore(); });
  U.pops=U.pops.filter(p=>p.t<560); b.globalAlpha=1;
}
/* The cut-in, over everything (windows too), on the screen canvas so her portrait stays
   sharp: a tilted band sweeping in from the right, plum to pink to gold, with streaks and a
   staff of notes racing through it, her portrait sliding in at the left with two
   afterimages, and the song's name slamming in at the right. It squashes away at ULT_OUT. */
function drawUltBand(){
  const U=B.ult; if(!U||U.t>=ULT_GONE) return;
  const t=U.t, T0=BAND_TOP(), T1=BAND_BOT(), cy=T0+(T1-T0)*0.4, BH=96;
  const e=1-Math.pow(1-clamp(t/ULT_IN,0,1),3), o=clamp((t-ULT_OUT)/(ULT_GONE-ULT_OUT),0,1);
  const h=BH*(1-o*o), slide=(1-e)*SCR_W*1.35-o*o*SCR_W*0.25; if(h<1) return;
  m.save(); m.scale(SC,SC); m.translate(LW/2+slide,cy); m.rotate(-0.075);
  const X0=-SCR_W*0.75, W=SCR_W*1.5;
  /* its glow and rims */
  m.fillStyle='rgba(255,240,200,.9)'; m.fillRect(X0,-h/2-3,W,h+6);
  m.fillStyle='#ffd24a'; m.fillRect(X0,-h/2-1.6,W,h+3.2);
  m.save(); m.beginPath(); m.rect(X0,-h/2,W,h); m.clip();
  const g=m.createLinearGradient(-LW/2,0,LW/2,0);
  g.addColorStop(0,'#2a0a3a'); g.addColorStop(0.32,'#9a1a5a'); g.addColorStop(0.62,'#f0506a'); g.addColorStop(1,'#ffb43c');
  m.fillStyle=g; m.fillRect(X0,-h/2,W,h);
  /* slanted darker bars and white streaks racing left */
  m.fillStyle='rgba(20,0,30,.16)';
  for(let i=0,n=Math.ceil(W/34)+2;i<n;i++){ const x=X0+((i*34-t*0.22)%(34*n)+34*n)%(34*n); m.beginPath(); m.moveTo(x,-h/2); m.lineTo(x+14,-h/2); m.lineTo(x-8,h/2); m.lineTo(x-22,h/2); m.fill(); }
  let sd=U.seed; const r=()=>(sd=(sd*16807+11)%2147483647)/2147483647;
  m.fillStyle='#ffffff';
  for(let i=0;i<30;i++){ const y=(r()-0.5)*h*0.95, len=30+r()*90, sp=1.1+r()*1.4, x=X0+((r()*W-t*sp)%W+W)%W;
    m.globalAlpha=0.18+r()*0.45; m.fillRect(x,y,len,0.5+r()*1.3); }
  m.globalAlpha=1;
  /* a staff across its lower part, notes racing along it */
  const sy=h*0.16; m.strokeStyle='rgba(255,236,170,.55)'; m.lineWidth=0.7;
  for(let l=0;l<5;l++){ m.beginPath(); m.moveTo(X0,sy+l*4); m.lineTo(X0+W,sy+l*4); m.stroke(); }
  for(let n=0;n<9*SCR_W/LW;n++){ const x=X0+((n*57-t*0.55)%W+W)%W; ultNote(m,x,sy+4+((n*5)%7-3)*2,11,n%2?'#fff2c0':'#ffffff',0,n%3===1); }
  /* her portrait, two afterimages trailing it */
  const im=portraitImg(suited()?'kaitlyn-bikini-battle':'kaitlyn'); if(im){                  /* (in her bikini, her portrait in it) */
    const ph=BH*1.62, pw=ph*im.naturalWidth/im.naturalHeight, pin=1-Math.pow(1-clamp((t-60)/300,0,1),3);
    const px0=-LW/2+4-(1-pin)*120+t*0.012, py=-10-0.39*ph;
    m.imageSmoothingEnabled=true;
    [[-26,0.16],[-13,0.3]].forEach(([dx,al])=>{ m.globalAlpha=al*pin; m.drawImage(im,px0+dx,py,pw,ph); });
    m.globalAlpha=1; m.drawImage(im,px0,py,pw,ph); }
  m.restore();
  /* the song's name, slammed in from the right */
  const nk=clamp((t-140)/200,0,1), nx=LW/2-12+Math.pow(1-nk,3)*220, name=U.s.name.toUpperCase()+"!";
  let size=32; m.font='italic bold '+size+'px '+FONT; const tw=m.measureText(name).width;
  if(tw>LW*0.6){ size=Math.floor(size*LW*0.6/tw); m.font='italic bold '+size+'px '+FONT; }
  m.textAlign='right'; m.textBaseline='alphabetic'; m.lineJoin='round';
  m.globalAlpha=nk*(1-o); m.lineWidth=5; m.strokeStyle='#2a0a24'; m.strokeText(name,nx,h*0.02+6);
  const tg=m.createLinearGradient(0,-size*0.6,0,6); tg.addColorStop(0,'#ffffff'); tg.addColorStop(1,'#ffe48a');
  m.fillStyle=tg; m.fillText(name,nx,h*0.02+6);
  m.font='bold 12px '+FONT; m.lineWidth=3; m.strokeText("★ PEP RALLY ★",nx-4,-size*0.78+6); m.fillStyle='#ffd24a'; m.fillText("★ PEP RALLY ★",nx-4,-size*0.78+6);
  m.globalAlpha=1; m.restore();
}
/* A rally is the whole party's (the user, Dec 24): Kaitlyn's INT as for any song, and RALLY_SHARE of the better of STR and INT of each friend
   still standing, so it keeps up as they grow: about a round and a half to two rounds of everybody's own moves, played well, at any level
   (it was hers alone, and by Lv.30 less than one round: overnight/rallysim.js) */
const RALLY_SHARE=0.3;
const rallyPower=()=>{ const I=statOf('kaitlyn','int'); return songPower()*(1+RALLY_SHARE*(B?B.party:G.party).filter(id=>id!=='kaitlyn'&&member(id).hp>0).reduce((a,id)=>a+Math.max(statOf(id,'str'),statOf(id,'int')),0)/Math.max(1,I)); };
function rallyLands(s,acc){
  const pc="  ("+Math.round(acc*100)+"%)", up=B.party.filter(standing);
  const sparkle=m=>{ const p=slotOf(m); burst(p.x,headOf(m)+14*p.s,'#fff6c8',8,0.08); };
  /* (a song may do more than one of these: Tangleroot Reel hits and binds, Clean Slate
     cures and heals) */
  const said=[];
  playMoveSheet(sheetFor(s.name),s.pow||s.bindAll?liveFoes():up,'kaitlyn');
  if(s.pow){ const T=liveFoes(), sp=spreadMul(T.length); let all=0, early=0; T.forEach(t=>{ early+=t.rallied||0; t.rallied=0; all+=hitFoe(t,Math.max(1,soften(rallyPower()*s.pow*sp*(0.35+acc*1.1)*songWeak(t)*(B.rallyK||1),foeDef(t),true)),""); });      /* (her flourishes' hits as she played were on top of this: 96-rhythm-extras.js) */
    if(T.length>1||early) said.push((all+early).toLocaleString()+" damage in all!"+(early?"  "+early.toLocaleString()+" of it from flourishes!":"")); }
  if(s.bindAll){ const got=liveFoes().filter(t=>Math.random()<0.4+0.6*acc); got.forEach(t=>{ foeStatus(t,'bound'); focus(t); burst(EX,EY+10,'#8a6a3a',10,0.1); });
    if(!got.length) said.push("The pests wriggle free."); }
  if(s.cureAll){ up.forEach(m=>{ Object.keys(STATUS).forEach(k=>B.st[m][k]=0); sparkle(m); }); said.push("Troubles shaken off!"); }
  if(s.heal) up.forEach(m=>mendMember(m,member(m).maxhp*s.heal*songMul()*(B.rallyK||1)));
  if(s.chargeAll){ up.forEach(m=>{ B.charged[m]=true; sparkle(m); }); said.push("Everyone's fired up!"); }
  if(s.shieldAll){ B.shieldAll=true; up.forEach(sparkle); said.push("Everyone's safe this turn!"); }
  B.log=said.join("  ");
}
/* the Pep meter fills a little with every hit the party takes (more for a big one):
   PEP_HIT for any hit, plus PEP_HURT times the share of max HP it took */
const PEP_HIT=3, PEP_HURT=8;
function pepFill(id,dmg){
  if(!pepKnown()||dmg<=0) return;
  const was=G.pep||0; G.pep=Math.min(PEP_MAX,was+Math.round((PEP_HIT+PEP_HURT*dmg/Math.max(1,member(id).maxhp))*(1+perkOf(id,'pep'))));
  if(was<PEP_MAX&&G.pep>=PEP_MAX) B.pepFlash=1200;
}
/* A move of n quick hits, a moment apart: each lands on someone still standing, or, once
   they're all beaten, on the last one it hit, so a flurry is never cut short. hit(t, up):
   up, whether t was standing. B.pending keeps beaten pests from fading, and the win from
   coming, until the last hit has landed. */
/* Its sounds set to play with every hit (sfx list's each) play delay ms after each one (before,
   below 0), and the hits that land after its animation is over still go by its sound settings
   (withMove). */
const FLURRY_GAP=170;
/* are more hits of this move still to land (a flurry's, the Genji Gloves' second, Dracula's chain)? The last pest's slow motion
   waits for the final one (the user, Dec 22) */
const moreHits=()=>!!B&&(B.pending>0||!!(B.anim&&B.anim.slashes&&B.anim.slashNext<B.anim.slashes.length));
/* the final hit didn't strike (a miss): the slow motion comes anyway, once nothing more is to land */
function finishLate(f){ if(B&&!B.over&&!B.finisher&&f&&allDown()&&!moreHits()&&typeof startFinisher==='function') startFinisher(f); }
function flurry(n,hit){
  let last=null; B.pending=(B.pending||0)+n;      /* (A.aims: who each is for, when it's picked before: Hellfire's, already on their way) */
  const A=B.anim, D=A&&A.dfx, S=A&&A.snd;         /* (the move's drawn-effect settings, for its sparks) */
  if(S&&S.list) S.list.filter(x=>x.each).forEach(x=>{
    for(let i=0;i<n;i++) bLater(()=>playSfxUse(x,true),Math.max(0,i*FLURRY_GAP+x.delay)); });
  for(let i=0;i<n;i++) bLater(()=>{
    B.pending--;
    if(B.over) return;
    const L=liveFoes(), t=A&&A.aims&&L.includes(A.aims[i])?A.aims[i]:L.length?L[ri(0,L.length-1)]:last||B.foes[B.foes.length-1];
    last=t; withMove(A,()=>withFxd(D,EX,EY,'hit',()=>hit(t,t.hp>0))); finishLate(t);
  },i*FLURRY_GAP);
}
/* healing: +h HP to member id, with a pop and a few sparkles */
function mendMember(id,h){
  const M=member(id), s=slotOf(id); h=Math.max(1,Math.round(h*inspireMul()));
  M.hp=Math.min(M.maxhp,M.hp+h); pop("+"+h,s.x,headOf(id),'#8fe07a');
  if(FX2) healFx(id); else burst(s.x,headOf(id)+14*s.s,'#c8f0b0',7,0.08); return h;
}
/* Tiny One's Tweet: everyone standing gets back a share of their max HP (PARTY_INFO tweet) */
/* (onFoes: confused, he cheers up the pests instead: confusedTurn) */
function doTweet(onFoes){
  const id=actor(), I=PARTY_INFO[id];
  B.turn='busy'; B.menu='cmd';
  const who=()=>onFoes?liveFoes():B.party.filter(standing);
  const sheet=sheetFor(I.attack); B.sheetMove=moveFx(I.attack,null,sheet,who,id);
  const len=voiceLen('tiny_tweet');              /* (after its settings are in place, so they cover it) */
  anim('sing',1100,()=>{
    if(sheet) playMoveSheet(sheet,who(),id);
    if(onFoes) liveFoes().forEach(f=>{ const h=Math.max(1,Math.round(f.maxhp*I.tweet*healMul(id))); f.hp=Math.min(f.maxhp,f.hp+h);
      focus(f); pop("+"+h,EX,EY-10,'#8fe07a'); });
    else B.party.filter(standing).forEach(m=>mendMember(m,member(m).maxhp*I.tweet*healMul(id)));
    B.log="";
    if(!len&&AC){ flute(19,AC.currentTime,.12,.3); flute(23,AC.currentTime+.1,.14,.3); }
  },{heal:true,hold:len*1000-200});
}
/* a friend's skill (ALLY_SKILLS); f is the foe it's aimed at, to the friend it's for */
function useSkill(sk,f,to){
  if(sk.hitsBy) sk={...sk,pecks:ri(...sk.hitsBy),hitsBy:null};      /* (Fury Swipes: three to five) */
  const id=actor(), M=member(id), name=PARTY_INFO[id].name;
  const sings=sk.song?" sings ":" uses ", st=sk.stat||'int', magic=!sk.stat;   /* power from Intelligence is magic */
  if(sk.hpCost) M.hp-=hpCostOf(sk,id); else M.mp-=mpCost(sk,id); B.turn='busy'; B.menu='cmd';
  /* (Dracula: what he's drained comes back to him) */
  const drain=n=>{ if(sk.drain&&n>0&&standing(id)) mendMember(id,n*(sk.drain+perkOf(id,'drain'))); };
  const spell=PARTY_ART[id]&&PARTY_ART[id].spell;      /* their own spell animation, when they have one */
  const kind=sk.blink?'lunge':sk.graze?'meditate':sk.deathroll||sk.steal&&!sk.pecks?'lunge':spell?'spell':sk.song?'sing':sk.heal||sk.ouro||sk.prowl||sk.soul?'meditate':'lunge';
  const kind_heal=!!(sk.ouro||sk.prowl||sk.zoom||sk.soul||sk.reviveAll||sk.heal||sk.mend||sk.mendAll||sk.cureAll||sk.guardAll||sk.clear||sk.revive||sk.shell||sk.cover||sk.coverAll||sk.graze||sk.fireUp);
  /* their recorded voice: from the start, or (pecks) with the hits */
  const voice=SKILL_SOUND[sk.id]||(id==='tiny'&&sk.song?'tiny_songs':null)||skillVoice(sk), atHit=voice&&sk.pecks;
  B.hitSnd=!!voice;                            /* (its voice does for the sound of its first hit) */
  const sheet=sheetFor(sk.name)||(FX2&&fxUse(SKILL_SHEET[sk.id])&&SKILL_SHEET[sk.id])||null; B.sheetMove=moveFx(sk.name,null,sk.pecks?null:sheet,sk.pecks?null:()=>skillTargets(sk,f,to,id),id);
  const len=voice&&!atHit?voiceLen(voice):0;
  /* pose 'victory' (Nine Lives: Tituba's eyeroll) plays its frames poseFrames (first, last; all of
     them without), poseMs a frame, and the move lands as they end */
  const V=sk.pose==='victory'&&PARTY_ART[id]&&PARTY_ART[id].victory,
    PF=V?(sk.poseFrames||[0,V.f.length-1]).map(i=>clamp(i,0,V.f.length-1)):null, poseLen=V?(PF[1]-PF[0]+1)*(sk.poseMs||80):0;
  anim(kind,sk.pose==='coat'?1750:spell?1400:sk.song?1300:1000,()=>{
    if(atHit&&!B.twinAgain) sfx(voice);
    if(sheet&&!sk.pecks) playMoveSheet(sheet,skillTargets(sk,f,to,id),id);
    /* Zoomies: her two moves come straight after (nextActor, B.again) */
    if(sk.zoom){ const L=B.then||[]; B.then=null; if(L.length){ B.again={id,L:L.slice()}; B.order.unshift(...L.map(()=>id)); }
      const s=slotOf(id); burst(s.x,s.y-10*s.s,'#fff0b0',12,0.16); B.log="Wildcat!"; return; }
    if(sk.ouro){ (B.ouro||(B.ouro={}))[id]=sk.ouro; const s=slotOf(id); if(FX2) glow({x:s.x,y:(s.y+headOf(id))/2,ring:true,r0:44,r1:18,w:3,life:700,col:'#a88af0'}); else burst(s.x,headOf(id)+14*s.s,'#c8b0ff',8,0.06);
      B.log=name+" bites her own tail."; return; }
    if(sk.prowl){ (B.prowl||(B.prowl={}))[id]=true; (B.sure||(B.sure={}))[id]=1; const s=slotOf(id); burst(s.x,s.y-18*s.s,'#6a6aa8',12,0.08); B.log=name+" slips out of sight."; return; }
    if(sk.soul){ B.soul={by:id,n:sk.soul}; B.party.filter(standing).forEach(m=>{ const s=slotOf(m); burst(s.x,headOf(m)+20*s.s,'#f0d090',6,0.06); }); B.log=name+" stands for everyone."; return; }
    if(sk.reviveAll){ const D=B.party.filter(m=>!standing(m)); if(!D.length){ B.log="Everybody's already up."; return; }
      D.forEach(m=>{ B.st[m]={}; B.regen[m]=null; mendMember(m,member(m).maxhp*sk.reviveAll*healMul(id)); }); sfx('holy_spell'); B.log=big(listAnd(D.map(m=>PARTY_INFO[m].name))+(D.length>1?" are":" is")+" back up!"); return; }
    /* Tiny One's songs */
    if(sk.mend){ const h=mendMember(to,member(to).maxhp*sk.mend*healMul(id));
      B.log=""; return; }
    /* Tex */
    if(sk.shell){ B.shell[id]=true; B.guard[id]=true; const s=slotOf(id); burst(s.x,headOf(id)+20*s.s,'#bfe8ff',8,0.06);
      B.log=name+" pulls into his shell."; return; }
    if(sk.cover){ B.cover={by:id,to}; B.guard[id]=true; const s=slotOf(to); burst(s.x,headOf(to)+20*s.s,'#bfe8ff',8,0.06);
      B.log=name+" guards "+PARTY_INFO[to].name+"."; return; }
    /* VitaShell: Cover for everyone at once */
    if(sk.coverAll){ B.cover={by:id,all:true}; B.guard[id]=true;
      B.party.filter(m=>m!==id&&standing(m)).forEach(m=>{ const s=slotOf(m); burst(s.x,headOf(m)+20*s.s,'#bfe8ff',6,0.06); });
      B.log=name+" guards everyone."; return; }
    /* Sage Advice: the friend he picks is fired up (their next hit is doubled) */
    if(sk.fireUp){ if(perkOf(id,'advice')>0&&member(to).hp<member(to).maxhp) mendMember(to,member(to).maxhp*perkOf(id,'advice')); B.charged[to]=true; const s=slotOf(to); burst(s.x,headOf(to)+14*s.s,'#ffc070',10,0.08); B.log=PARTY_INFO[to].name+" is fired up!"; return; }
    /* Graze: Tex mends himself at the start of each of his next few turns */
    if(sk.graze){ B.regen[id]={n:sk.graze.n,share:sk.graze.share*inspireMul()}; const s=slotOf(id); burst(s.x,headOf(id)+20*s.s,'#8fe07a',8,0.06);
      B.log=name+" will mend for "+sk.graze.n+" turns."; return; }
    /* Tituba's Hiss: each foe may be scared, and may be weakened */
    if(sk.weakAll||sk.scareAll){ const by={Scared:[],Weakened:[]};
      liveFoes().forEach(t=>{ let any=false;
        if(sk.scareAll&&lucky(sk.scareAll)){ foeStatus(t,'scared'); by.Scared.push(t); any=true; }
        if(sk.weakAll&&lucky(sk.weakAll)){ foeStatus(t,'weak'); by.Weakened.push(t); any=true; }
        if(any){ focus(t); burst(EX,EY+10,'#f0b070',8,0.1); } });
      B.log=by.Scared.length||by.Weakened.length?"":"No one's impressed."; return; }
    /* Ivy's Ssssss: one foe is scared */
    if(sk.scare){
      if(lucky(sk.scare)){ foeStatus(f,'scared'); B.log=""; }
      else B.log=theFoe(f)+" isn't scared.";
      return; }
    /* Tituba's Snitch */
    if(sk.steal&&!sk.pecks){ const r=trySteal(id,f);
      B.log=r.k?big("Snitched a "+GOODS[r.k].name+"!")
        :r.why==='miss'?"Nothing snitched."
        :"Nothing left to steal.";
      return; }
    if(sk.mendAll){ B.party.filter(standing).forEach(m=>{ mendMember(m,(member(m).maxhp*sk.mendAll+(member(m).maxhp-member(m).hp)*(sk.mendLow||0))*healMul(id));
        if(sk.regen) B.regen[m]={n:sk.regen.n,share:sk.regen.share*healMul(id)*inspireMul()}; });
      B.log=sk.regen?"Everyone will keep mending for "+sk.regen.n+" turns.":""; return; }
    if(sk.clear){ const S=B.st[to]||(B.st[to]={}); Object.keys(STATUS).forEach(k=>S[k]=0);
      const s=slotOf(to); burst(s.x,headOf(to)+14*s.s,'#fff6c8',8,0.08);
      B.log=PARTY_INFO[to].name+"'s troubles are gone!"; return; }
    if(sk.revive){ const T=member(to);
      if(standing(to)){ const h=T.maxhp-T.hp;          /* someone who's up is filled to full */
        if(h>0) mendMember(to,h);
        B.log=h>0?"":PARTY_INFO[to].name+" was already at full HP."; return; }
      B.st[to]={}; B.regen[to]=null; sfx('holy_spell'); mendMember(to,T.maxhp*sk.revive*healMul(id));
      B.log=big(PARTY_INFO[to].name+" is back up!"); return; }
    if(sk.pecks){
      /* quick pecks at whoever's still there, a moment apart */
      /* (full: each at a single hit's full power; steal: each also tries to steal first) */
      const cm=useCharge(id); let hitN=0; if(sk.bats) (B.bats||(B.bats={}))[id]=true;        /* (a cloud of bats: hard to hit till his next turn) */
      flurry(sk.pecks,(t,up)=>{
        if(sheet) sheetHit(sheet,t,hitN++,sk.pecks);
        else if(FX2&&SKILL_MARK[sk.id]) markFoe(SKILL_MARK[sk.id],t,{jx:rnd(-10,10),jy:rnd(-10,10)});
        if(sk.steal&&up){ const r=trySteal(id,t); if(r.k) tally().took.push(GOODS[r.k].name); }
        if(has(id,'blind')&&Math.random()<0.5){ focus(t); pop("miss",EX,EY-10,'#e8eef8'); hitSound('miss'); }
        else if(!(up&&!sk.sureHit&&dodged(t))){ const dmg=soften(statOf(id,sk.stat||'agi')*(sk.full?1.5:1)*sk.pow*hitMul(id)*cm*rnd(0.85,1.15),foeDef(t));
          if(sk.critX) B.critUp=critChance(id)*(sk.critX-1); hitFoe(t,dmg,""); if(sk.critX) B.critUp=0; burst(EX-10,EY+16,'#ffe6a0',8,0.14); }
        B.log=tallyText()||B.log; if(tally().took.length) big(B.log); });
      return;
    }
    if(sk.cureAll){ B.party.filter(standing).forEach(m=>{ const S=B.st[m]||(B.st[m]={});
        Object.keys(STATUS).forEach(k=>S[k]=0); const s=slotOf(m); burst(s.x,headOf(m)+14*s.s,'#fff6c8',7,0.08); });
      B.log="Every trouble is shaken off!"; return; }
    if(sk.guardAll){ B.party.filter(standing).forEach(m=>{ B.guard[m]=true; const s=slotOf(m); burst(s.x,headOf(m)+20*s.s,'#bfe8ff',6,0.06); });
      B.log="Everyone braces."; return; }
    if(sk.all&&sk.pow){
      const cm=useCharge(id), T=liveFoes(), moon=sk.night&&isNight()?sk.night:1, sp=spreadMul(T.length);
      const by={Weakened:[],Poisoned:[],Envenomed:[],Blinded:[]};
      B.critUp=sk.crit||0; let got=0;
      T.forEach(t=>{ if(physical(sk)&&dodged(t)) return;
        const dmg=soften(statOf(id,st)*1.5*sk.pow*moon*sp*cm*hitMul(id)*(sk.song?songMul():1)*rnd(0.9,1.1),foeDef(t),magic);
        got+=hitFoe(t,dmg,"")||0;
        if(t.hp<=0) return;
        if(sk.weak&&lucky(sk.weak)){ foeStatus(t,'weak'); by.Weakened.push(t); }
        if(sk.poison&&lucky(sk.poison)) foeStatus(t,'poison');
        if(sk.sleepEach&&lucky(sk.sleepEach*(t.boss?0.5:1))) foeStatus(t,'sleep');
        /* Slow Cooker: burning for the next few turns (foeTurn), as hard each time as it would have hit */
        if(sk.burn) foeStatus(t,'burn',soften(statOf(id,sk.stat||'int')*1.5*sk.burn*sp*cm*hitMul(id),foeDef(t),magic));
        /* Snakespit: a separate chance of each */
        if(sk.spit){
          if(lucky(sk.spit)){ foeStatus(t,'poison'); by.Poisoned.push(t); }
          if(lucky(sk.spit)){ foeStatus(t,'venom',venomDmg(id),id); by.Envenomed.push(t); }
          if(lucky(sk.spit)){ foeStatus(t,'blind'); by.Blinded.push(t); } } });
      B.critUp=0; drain(got);
      if(sk.bindOne){ const U=T.filter(t=>t.hp>0); if(U.length&&lucky(sk.bindOne)) foeStatus(U[ri(0,U.length-1)],'bound'); }      /* (Coil Lash) */
      if(sk.healPer||sk.healAll) B.party.filter(standing).forEach(m=>mendMember(m,member(m).maxhp*((sk.healPer||0)*T.length+(sk.healAll||0))*healMul(id)));
      B.log=[tallyText(),moon>1?"The moon makes it stronger!":""].filter(Boolean).join("  ");
      return;
    }
    if(sk.sleep){      /* Hypnosis: the foe nods off for a few turns (a boss shrugs it off more often) */
      if(PESTS[f.sp].takes&&!PESTS[f.sp].takes.includes('sleep')){ foeStatus(f,'sleep'); B.log=""; }
      else if(lucky(sk.sleep*(f.boss?0.5:1))){ f.st.sleep=2+ri(0,1); troubleFx(f,'sleep'); B.log=""; }
      else B.log=theFoe(f)+" shakes it off.";
      return;
    }
    if(sk.heal){
      const h=Math.round(M.maxhp*sk.heal*inspireMul()), s=slotOf(id);
      M.hp=Math.min(M.maxhp,M.hp+h); pop("+"+h,s.x,headOf(id),'#8fe07a');
      if(sk.cure) ['poison','blind','weak'].forEach(k=>B.st[id][k]=0);
      if(sk.restAll) B.party.filter(m=>m!==id&&standing(m)).forEach(m=>mendMember(m,member(m).maxhp*sk.restAll));      /* (Dizzy's Rest, without Kaitlyn: 95-without-kaitlyn.js) */
      B.log="";
      return;
    }
    /* Deathroll: a sleeping foe is finished at once (a boss takes x6) and Ivy mends; awake,
       a hard hit */
    if(sk.deathroll){ const cm=useCharge(id), asleep=f.st.sleep>0;
      if(FX2) markFoe('roll',f);
      if(asleep&&!f.boss){ const n=B.pops.length; hitFoe(f,f.hp,""); B.pops.length=Math.min(B.pops.length,n); B.log=big(theFoe(f)+" never woke up."); }          /* (no number: it isn't a wound. The user, Dec 29) */
      else { const dmg=soften(statOf(id,st)*1.5*sk.pow*(asleep?6:1)*cm*hitMul(id)*rnd(0.9,1.1),foeDef(f),magic);
        hitFoe(f,dmg,""); B.log=asleep?"A crushing roll! (x6)":""; }
      if(asleep) mendMember(id,M.maxhp*sk.rollHeal);
      return; }
    if(physical(sk)&&!sk.sureHit&&dodged(f)) return;
    /* Venom Burst: x3 for Venom, x2 for Poison (x6 with both), and they're used up */
    const cm=useCharge(id); let bm=1;
    if(sk.burst){ if(f.st.venom) bm*=3; if(f.st.poison>0) bm*=2; if(bm>1){ f.st.venom=null; f.st.poison=0; } }
    const dmg=soften(statOf(id,st)*1.5*sk.pow*cm*bm*hitMul(id)*(sk.song?songMul():1)*rnd(0.9,1.1),foeDef(f),magic);
    B.critUp=sk.crit||0;
    if(FX2&&SKILL_MARK[sk.id]) markFoe(SKILL_MARK[sk.id],f);
    const got=hitFoe(f,dmg,name+"'s "+sk.name+" hits for "+dmg+"!"+(bm>1?"  The venom bursts! (x"+bm+")":"")+(cm>1?"  A focused blow!":""));
    B.critUp=0; B.log=tally().hits>1?tallyText():B.log; drain(got);
    if(f.hp>0&&sk.toxin){ foeStatus(f,'venom',venomDmg(id),id); foeStatus(f,'weak'); if(lucky(f.boss?0.5:1)) foeStatus(f,'hush'); }      /* (Neurotoxin) */
    if(f.hp>0&&sk.weak&&!sk.all&&lucky(sk.weak)) foeStatus(f,'weak');
    if(f.hp>0&&sk.bind&&lucky(f.boss&&sk.bossBind!=null?sk.bossBind:sk.bind)&&!slipsIt(f)){ f.st.bound=1; troubleFx(f,'bound'); }
  },{heal:kind_heal,tgt:f,blink:!!sk.blink&&!!f,twinAll:!!sk.all,hold:Math.max(len*1000-200,poseLen),sheet:!!sheet,multi:sk.pecks>1,...(sk.pose==='coat'?{hitK:0.62,aims:Array.from({length:sk.pecks},()=>{ const L=liveFoes(); return L[ri(0,L.length-1)]; })}:{}),pose:sk.pose||null,poseMs:sk.poseMs,poseFrames:PF,...(poseLen>len*1000-200?{atEnd:true}:{})});
}
/* Focus: braced like Meditate (half damage until their next turn), and the next hit they
   land is twice as hard */
function doFocus(){
  const id=actor(), name=PARTY_INFO[id].name;
  B.turn='busy';
  const sheet=sheetFor('Focus'); B.sheetMove=moveFx('Focus',null,sheet,()=>[id],id);
  anim('focus',1100,()=>{ B.guard[id]=true; B.charged[id]=true; { const r=perkOf(id,'rest'), M=member(id); if(r>0&&M.hp<M.maxhp) mendMember(id,M.maxhp*r); }      /* (rest: the Lawn Chair) */
    if(sheet) playMoveSheet(sheet,[id],id);
    B.log=name+" focuses.";
    if(!hitSound('focus')&&AC&&!moveMuted()){ flute(14,AC.currentTime,.4,.35); flute(19,AC.currentTime+.15,.5,.3); } });
}
/* half damage until their next turn, and 5-10% of HP and MP back */
function doMeditate(){
  const id=actor(), M=member(id), name=PARTY_INFO[id].name;
  B.turn='busy';
  const sheet=sheetFor('Meditate'); B.sheetMove=moveFx('Meditate',null,sheet,()=>[id],id);
  anim('meditate',1100,()=>{ if(sheet) playMoveSheet(sheet,[id],id);
    const mx=memberMaxMp(id);
    const h=Math.max(1,Math.round(M.maxhp*(rnd(0.05,0.10)+perkOf(id,'rest')))), p=Math.max(1,Math.round(mx*rnd(0.05,0.10)));
    M.hp=Math.min(M.maxhp,M.hp+h); M.mp=Math.min(mx,M.mp+p); B.guard[id]=true;
    const s=slotOf(id); pop("+"+h,s.x,headOf(id),'#8fe07a');
    B.log="";
    if(AC&&!moveMuted()){ flute(9,AC.currentTime,.5,.35); flute(13,AC.currentTime+.18,.6,.3); }
  });
}
/* the one whose turn it is eats, or hands it to `to` */
function eatInBattle(sp,to){
  const id=actor(), name=PARTY_INFO[id].name;
  to=to||id; noteBite(sp,to);
  B.turn='busy'; B.menu='cmd';
  /* (in the effect tester: "Food item" for anything eaten, a crop or a snack, and "Drink item"
     for anything drunk (GOODS' drink: coffee, tea, cider...), each as "Healing item" says while
     it has nothing set) */
  const drink=isDrink(sp), own=drink?'Drink item':'Food item', fx=typeof FX_USE!=='undefined'&&FX_USE[soundKey(own)]?own:'Healing item';
  /* (one for everyone: its look on each of them, and each one's HP back over their head) */
  const e=itemEff(sp), all=!!(e&&(e.hpAll||e.mpAll||e.guardAll||e.fireAll)), who=()=>all?B.party.filter(standing):[to];
  const sheet=sheetFor(fx); B.sheetMove=moveFx(fx,null,sheet,who,id);
  anim('eat',800,()=>{ const W=who(); if(sheet) playMoveSheet(sheet,W,id);
    const before=W.map(m=>member(m).hp), item=itemName(sp), text=useItem(sp,to);
    W.forEach((m,i)=>{ const gain=member(m).hp-before[i], s=slotOf(m);
      if(gain>0) pop("+"+gain,s.x,headOf(m),'#8fe07a');
      if(all&&FX2&&!sheet) healFx(m); });
    B.log="";
    /* (its usual sound: a gulp, or a munch) */
    if(drink) sfx('drink'); else if(!hitSound('eat')&&!hitSound('eat_crop')&&AC&&!moveMuted()){ blip(620,0.06,0.1,'sine'); flute(9,AC.currentTime+.06,.25,.4); }
  },{eater:to});
}

/* ---------- a pest's turn ----------
   Anything but its plain first skill is a special move: it flashes and the move's
   name shows (B.prep, B.banner) a moment before it lets loose. */
const PREP_MS=1800;
/* the pause between one fighter's move and the next (ms), and how long a move's name shows
   before it happens (NAME_MS) */
const TURN_GAP=650, NAME_MS=1800;
/* (force: this skill, whatever it would pick: the effect tester's Play the move) */
function foeTurn(f,force){
  if(!B||B.over||wornOut()) return;
  const P=PESTS[f.sp], F=f.st;
  /* a pest that acts more than once a round (a boss) takes its poison and venom, and counts
     its troubles down, only on its first turn of the round, so they last it as long as anyone */
  const first=F.roundN!==B.roundN; F.roundN=B.roundN;
  /* gone under (kind 'dive': Chumgrinder): just the fin going round for the rest of that round, then up again with its surface move */
  if(F.under&&!force){ if(F.under>=B.roundN){ B.log=P.circles||"It's still down there..."; diveSplash(f,0.4); bLater(nextActor,1500); return; } }
  const rises=!!F.under&&!force; F.under=0;
  F.guard=0; F.dead=0; F.away=0; focus(f); if(first) B.wane=F;
  /* Bingbong runs off as his turn comes round again */
  if(P.runs&&!force&&B.roundN>1&&!(F.sleep>0)&&Math.random()<P.runs[f.hp<f.maxhp?1:0]){ f.fled=true; f.hp=0; sfx('whoosh',0.7); B.log=big(theFoe(f)+" runs off!"); bLater(()=>{ if(!B||B.over) return; if(allDown()) winFight(); else nextActor(); },1100); return; }
  /* Venom (a set amount) and Poison (7% of its max HP, as for the party) */
  const ven=first&&!!F.venom, poi=first&&F.poison>0, brn=first&&!!F.burn;
  if(ven||poi||brn){ let d=0;
    if(brn){ d+=F.burn.dmg; if(--F.burn.n<=0) F.burn=null; }
    if(ven){ d+=F.venom.dmg; if(--F.venom.n<=0) F.venom=null; }
    if(poi){ d+=Math.max(1,Math.round(f.maxhp*0.07)); F.poison--; }
    if(P.tiny) d=1;
    f.hp=Math.max(0,f.hp-d); pop("-"+d,EX,EY-10,ven||poi?'#c88ae0':'#ff9a4a'); burst(EX,EY+10,ven?'#5ab06a':poi?'#b06ae0':'#ff7a28',8,0.1);
    B.log=""; getsUp(f);
    if(f.hp<=0){ bLater(()=>{ if(!B||B.over) return; if(allDown()) winFight(); else nextActor(); },900); return; } }
  if(F.bound>0){ F.bound--; if(P.slips) f.freeAt=(B.roundN||0)+P.slips; B.log=theFoe(f)+" can't move!"; bLater(nextActor,1400); return; }
  /* (its later turns that round go as its first did: F.was) */
  if(first) F.was={sleep:F.sleep>0,scared:F.scared>0,confuse:F.confuse>0};
  const on=k=>first?F[k]>0:!!(F.was&&F.was[k]);
  if(on('sleep')){ if(first) F.sleep--; B.log=theFoe(f)+" is asleep."; bLater(nextActor,1400); return; }
  if(on('scared')){ if(first) F.scared--; if(Math.random()<0.5){ B.log=theFoe(f)+" is too scared to move!"; bLater(nextActor,1400); return; } }
  if(on('confuse')){ if(first) F.confuse--; if(Math.random()<0.5){ foeConfused(f); return; } }
  /* badly hurt (FURY_AT of its HP; half for a boss), it gets furious, once: hits harder from now on */
  if(!f.mad&&f.hp<f.maxhp*(f.boss?0.5:P.furyAt||FURY_AT)){ f.mad=true; f.atk*=FURY_ATK;
    pop("Furious!",EX,EY-34,'#ff7a50'); burst(EX,EY,'#ff7050',10,0.12); }
  const charged=F.charge; F.charge=0;
  /* a charged-up pest always lets loose with its strongest hit */
  F.rising=rises&&P.surface?1:0;               /* (still just the fin till it breaks the water) */
  let sk=force||rises&&P.surface||(charged?P.skills.filter(s=>s.kind==='hit').sort((a,z)=>z.pow-a.pow)[0]:pickFoeSkill(f));
  f.turns=(f.turns||0)+1; f.lastSk=sk.kind; (f.did||(f.did={}))[sk.name]=1; f.atkNow=sk.atk||null;            /* (atk: which of its attacks it plays) */
  const out=B.party.filter(id=>standing(id)&&!has(id,'gulped')&&!(B.prowl&&B.prowl[id])&&!(id==='dizzy'&&withoutKait())), live=out.length?out:B.party.filter(standing);      /* (not whoever's in a pelican's pouch; and without Kaitlyn the others keep old Dizzy behind them) */
  let targets=sk.kind==='all'?live:sk.kind==='multi'?Array.from({length:sk.hits},()=>live[ri(0,live.length-1)])
               :sk.kind==='express'?[live[ri(0,live.length-1)]]:sk.kind==='hit'||sk.kind==='steal'?[pickFoeTarget(live)]
               :sk.kind==='doom'?[live.filter(id=>id!=='kaitlyn')].map(L=>L[ri(0,L.length-1)]).filter(Boolean):[];
  if(sk.kind==='doom'&&!targets.length){ sk=P.skills.filter(s=>s.kind==='hit').sort((a,z)=>z.pow-a.pow)[0]; targets=[pickFoeTarget(live)]; }   /* (no friend to strike: its biggest bite) */
  /* Tex's Cover: what's aimed at the one he covers (or anyone, with VitaShell) hits him
     (not a hit on everyone) */
  const C=B.cover, moved=t=>!!(C&&sk.kind!=='all'&&sk.kind!=='doom'&&standing(C.by)&&t!==C.by&&(C.all||t===C.to));
  const savedFrom=[...new Set(targets.filter(moved))];
  if(savedFrom.length) targets=targets.map(t=>moved(t)?C.by:t);
  const cover=savedFrom.length?{by:C.by,to:savedFrom}:null;
  const go=()=>{ if(!B||B.over) return; B.prep=null;
    if(sk===P.skills[0]&&!charged) B.log="";
    const sheet=sheetFor(sk.name,f.sp); B.sheetMove=moveFx(sk.name,f.sp,sheet,()=>targets,f);
    if(targets.length&&sk.kind!=='all') hitSound('whoosh',0.6);
    const multi=sk.kind==='multi'&&targets.length>1;          /* (its hits land one after another: foeHits) */
    anim('enemy',sk.ms||(multi?1300:900),()=>{ if(sheet&&!multi) playMoveSheet(sheet,targets,f); foeHits(f,sk,targets,charged,cover,multi&&sheet); },
      {fx:sk.fx,targets,self:!targets.length,foe:f,multi}); };
  if(sk!==P.skills[0]||charged){
    B.camWant={foe:f};                                   /* (the camera looks its way: 29-camera.js) */
    B.prep={f,t:0};
    B.log=sk.name;
    blip(740,0.05,0.12,'triangle'); bLater(go,PREP_MS);
  } else go();
}
/* A pest's choice of move: it heals only when hurt (more when badly hurt) and braces more
   when low; otherwise as its skills' weights say. */
const FURY_AT=0.3, FURY_ATK=1.25;
function pickFoeSkill(f){
  const P=PESTS[f.sp], r=f.hp/f.maxhp; if(f.st.hush>0) return P.skills[0];      /* (Hushed, by Neurotoxin: only its plainest move) */
  const D=diff(), doomOk=(f.turns||0)>=2&&B.party.some(id=>id!=='kaitlyn'&&standing(id)&&!has(id,'gulped'))&&f.lastSk!=='doom';
  const w=P.skills.map((s,i)=>(i?D.smart||1:1)*(s.once&&(f.did&&f.did[s.name]||r>s.once)?0:s.kind==='doom'&&!doomOk?0:s.gulp&&!canGulp()?0:s.kind==='dive'&&(B.roundN<2||B.roundN<(f.st.diveN||-9)+4)?0:s.kind==='heal'||s.kind==='hide'?(r>0.7?0:r<0.35?s.w*4:s.w):s.kind==='guard'&&r<0.35?s.w*2:s.w));
  let t=w.reduce((a,v)=>a+v,0)*Math.random();
  for(let i=0;i<w.length;i++){ t-=w[i]; if(t<=0&&w[i]>0) return P.skills[i]; }
  return P.skills[0];
}
/* who it goes for: often (FOCUS_WEAK) whoever is worst off, otherwise anyone */
const FOCUS_WEAK=0.4, DENTURE_DRAW=0.35;
function pickFoeTarget(live){
  const bait=live.find(id=>wears(id,'dentures'));                      /* (Tex's Wooden Dentures draw them) */
  if(bait&&Math.random()<DENTURE_DRAW) return bait;
  if(live.length>1){ const L=live.filter(id=>!(Math.random()<perkOf(id,'quiet'))); if(L.length) live=L; }          /* (quiet: pests go for them less: the Toe Tag, the Silent Collar) */
  if(Math.random()<(diff().focus??FOCUS_WEAK)){ const r=id=>member(id).hp/member(id).maxhp, low=Math.min(...live.map(r));
    const worst=live.filter(id=>r(id)<=low+0.001); return worst[ri(0,worst.length-1)]; }   /* (any of those tied for worst off) */
  return live[ri(0,live.length-1)];
}
function pickWeighted(list){ let t=list.reduce((a,s)=>a+s.w,0)*Math.random();
  for(const s of list){ t-=s.w; if(t<=0) return s; } return list[0]; }
/* sheet: a move of several hits (multi) that has an effect sheet plays its share of it with each hit */
function foeHits(f,sk,targets,charged,cover,sheet){
  if(!B||B.over) return;
  const F=f.st, P0=PESTS[f.sp]; focus(f);
  if(FX2&&(sk.kind==='guard'||sk.kind==='charge'||sk.kind==='heal'||sk.kind==='hide')){ const r=foeBox(f), cx=r.x+r.w/2, cy=r.y+r.h*0.6;
    if(sk.kind==='guard') glow({x:cx,y:cy,ring:true,r0:r.w*0.7,r1:r.w*0.45,w:3,life:600,col:'#9ad4ff'});
    else for(let i=0;i<12;i++) glow({x:cx+rnd(-r.w/2,r.w/2),y:r.y+r.h-rnd(0,8),vy:-rnd(0.03,0.07),size:rnd(2.5,4),life:rnd(600,900),
      col:sk.kind==='charge'?(i%2?'#ff7050':'#ffc070'):(i%2?'#8fe07a':'#e8ffd8'),fin:true}); }
  if(sk.dead) F.dead=G.t;
  if(sk.kind==='dive'){ F.away=1; F.under=F.diveN=B.roundN||1; diveSplash(f,1); B.log=big(sk.say||theFoe(f)+" goes under!"); return; }
  if(sk.splash){ F.rising=0; diveSplash(f,1.2); }
  if(sk.kind==='guard'){ if(!P0.tiny) F.guard=1; B.log=sk.say||theFoe(f)+" is guarding."; return; }
  if(sk.kind==='charge'){ F.charge=1; B.log=big(sk.say||theFoe(f)+" is powering up!"); return; }
  if(sk.kind==='hide'){ F.guard=1; }                 /* (Camera Shy: braces as it heals) */
  if(sk.kind==='heal'||sk.kind==='hide'){ const h=Math.round(f.maxhp*sk.heal); f.hp=Math.min(f.maxhp,f.hp+h);
    pop("+"+h,EX,EY-10,'#8fe07a'); B.log=sk.say||""; return; }
  if(sk.kind==='doom'){ const id=targets[0], s=slotOf(id), name=PARTY_INFO[id].name;     /* Blood and Thunder: one of her friends, down at once */
    if(!standing(id)) return; if(B.prowl&&B.prowl[id]){ pop("miss",s.x,headOf(id),'#e8eef8'); hitSound('miss'); B.log=""; return; } member(id).hp=0; pop("KO!",s.x,headOf(id),'#ff5050',26);
    if(FX2){ impactFx(s.x+8*s.s,(s.y+headOf(id))/2,true,'hurt'); B.stopT=Math.max(B.stopT||0,160); quake(6,520); } else burst(s.x,s.y-80,'#ff5050',14);
    if(typeof thunder==='function') thunder(true); if(typeof WX!=='undefined') WX.flash=1;
    B.log=big(reborn(id)?rebornSay(id):name+" is struck down!"); wornOut(); return; }      /* (Dec 21: it may have been the last one standing) */
  if(sk.kind==='express'){ const id=targets[0], s=slotOf(id), name=PARTY_INFO[id].name;     /* Pineapple Express: whoever it is, down to 1 HP and not a point further (Panama Jr.) */
    if(!standing(id)) return; if(B.prowl&&B.prowl[id]){ pop("miss",s.x,headOf(id),'#e8eef8'); hitSound('miss'); B.log=""; return; }
    if(B.shieldAll){ pop("0",s.x,headOf(id),'#bfe8ff'); if(FX2) impactFx(s.x+8*s.s,(s.y+headOf(id))/2,false,'shield'); hitSound('blocked'); B.log="Nothing gets through!"; return; }
    const M=member(id), n=Math.max(0,M.hp-1); M.hp=1; pepFill(id,n); pop("-"+n,s.x,headOf(id),'#ff8a8a',30);
    if(FX2){ impactFx(s.x+8*s.s,(s.y+headOf(id))/2,true,'hurt'); hurtFx(id,2,false,false); B.stopT=Math.max(B.stopT||0,170); quake(6,480); } else burst(s.x,s.y-80,'#ffd24a',14);
    if(!hitSound('critical_hit')) blip(180,0.09,0.2); hitSound('heavy_hit');
    B.log=big((cover?PARTY_INFO[cover.by].name+" takes it for "+listAnd(cover.to.map(m=>PARTY_INFO[m].name))+"!  ":"")+name+" is hanging on with 1 HP!"); return; }
  if(sk.kind==='steal'){
    const id=targets[0], luck=statOf(id,'luk');
    if(F.blind>0&&Math.random()<0.5){ B.log="It grabs at thin air!"; return; }
    if(Math.random()<luck*0.02){ B.log=PARTY_INFO[id].name+" keeps a tight grip on the coin purse!"; return; }
    const n=Math.min(G.coins,Math.round(f.atk*1.5+ri(0,6))); G.coins-=n;
    const s=slotOf(id); pop("-"+n+"c",s.x,headOf(id),'#ffd24a');
    B.log=big(theFoe(f)+" makes off with "+n+"c!"); return;
  }
  /* one blow at member id (snd: what to hear; dealt: the damage it's done, for the total) */
  const lines=[]; let dealt=0, hits=0;
  const one=(id,snd)=>{
    if(!standing(id)) return;
    const name=PARTY_INFO[id].name, s=slotOf(id), M=member(id);
    if(B.prowl&&B.prowl[id]){ pop("miss",s.x,headOf(id),'#e8eef8'); snd.miss=true; return; }      /* (Midnight Prowl) */
    if(sk.miss&&Math.random()<sk.miss){ pop("miss",s.x,headOf(id),'#e8eef8'); snd.miss=true; return; }
    if(F.blind>0&&Math.random()<0.5){ pop("miss",s.x,headOf(id),'#e8eef8'); snd.miss=true; return; }
    if(sk.pow>0&&Math.random()<dodgeBase(id)+(B.bats&&B.bats[id]?0.5:0)){ pop("dodge",s.x,headOf(id),'#e8eef8'); snd.miss=true; if(!lines.includes(smoothly(name))) lines.push(smoothly(name)); return; }   /* (Tituba's Moonstone Collar) */
    if(sk.pow>0&&B.shieldAll){          /* Safe and Sound: nothing gets through this round */
      pop("0",s.x,headOf(id),'#bfe8ff'); snd.block=true; if(FX2) impactFx(s.x+8*s.s,(s.y+headOf(id))/2,false,'shield'); else burst(s.x,s.y-80,'#bfe8ff',8);
      if(!lines.includes("Nothing gets through!")) lines.push("Nothing gets through!"); }
    else if(sk.pow>0){
      const braced=B.guard[id];         /* braced: half damage until their next turn (a quarter in a shell) */
      const pack=1+(PESTS[f.sp].packBonus||0)*B.foes.filter(g=>g!==f&&g.sp===f.sp&&g.hp>0).length;   /* (packmates standing) */
      const polish=cover&&cover.by===id?1-Math.min(0.8,perkOf(id,'guard')):1;      /* (Tex's Shell Polish, while covering) */
      const raw=f.atk*sk.pow*rnd(0.8,1.2)*(F.weak>0?0.6:1)*(charged?2:1)*pack*polish*(sk.pierce?1:B.shell[id]?0.25:braced?0.5:1);   /* (pierce: the heron's Spear goes through) */
      let dmg=soften(raw,statOf(id,'def'));
      if(perkOf(id,'firstHalf')>0&&!(B.half||(B.half={}))[id]){ B.half[id]=1; dmg=Math.max(1,Math.round(dmg/2)); }      /* (Tituba always lands on her feet: Doc's check-up, 102-checkups.js) */
      /* Old Soul: half of it, and Tex quietly takes a fifth of what was meant for someone else */
      if(B.soul&&standing(B.soul.by)){ const by=B.soul.by, share=by!==id?Math.max(1,Math.round(dmg*0.2)):0; dmg=Math.max(1,Math.round(dmg/2));
        if(share){ const T=member(by), ts=slotOf(by); T.hp=Math.max(0,T.hp-share); pop("-"+share,ts.x,headOf(by),'#e0c080'); if(!standing(by)&&!reborn(by)){ lines.push(PARTY_INFO[by].name+" is down!"); B.fell=true; } } }
      dmg=teamSoften(dmg);                          /* (Slow Dance: half) */
      M.hp=Math.max(0,M.hp-dmg); pepFill(id,dmg); dealt+=dmg; hits++; snd.hit=true; if(B.shell[id]) snd.block=true; teamTouched(f,id);
      /* a hit may wake you, as it may a pest */
      const S=B.st[id]; if(S&&S.sleep>0&&M.hp>0&&Math.random()<0.4) S.sleep=0;
      if(S&&S.confuse>0&&M.hp>0&&Math.random()<CONFUSE_CLEAR) S.confuse=0;
      pop("-"+dmg,s.x,headOf(id),'#ff8a8a');
      if(FX2){ const hw=hurtHeft(dmg,M.maxhp,charged,f.boss); (B.mhit||(B.mhit={}))[id]={t:0,big:!!charged||hw>1.5}; impactFx(s.x+8*s.s,(s.y+headOf(id))/2,charged,'hurt');
        if(foeMark(sk)) markMember(foeMark(sk),id,{jx:rnd(-6,6),jy:rnd(-6,6)});
        hurtFx(id,hw,B.guard[id]||B.shell[id],moreHits()); }      /* (as heavy as it hurt: 81-impact.js) */
      else burst(s.x,s.y-80,'#ff9a8a',8);
      if(perkOf(id,'thorns')>0&&f.hp>1&&standing(id)){ const n=Math.min(f.hp-1,PESTS[f.sp].tiny?1:Math.max(1,Math.round(dmg*perkOf(id,'thorns')))); f.hp-=n; pop("-"+n,EX,EY-24,'#b8e07a'); f.flash=140; }          /* (never the last of it) */
      if(sk.drain){ const h=Math.round(dmg*sk.drain); f.hp=Math.min(f.maxhp,f.hp+h); pop("+"+h,EX,EY-10,'#8fe07a'); }
      if(charged&&!lines.includes("A huge blow!")) lines.push("A huge blow!");
      if(sk.mug&&G.coins>0){ const n=Math.min(G.coins,Math.round(f.atk*0.35+ri(0,8))); G.coins-=n; pop("-"+n+"c",s.x,headOf(id)-20,'#ffd24a'); lines.push("It snatched "+n+"c!"); }
    }
    if(standing(id)&&sk.st&&Math.random()<sk.p) addStatus(id,sk.st);
    if(standing(id)&&sk.gulp&&canGulp()){ B.gulped={id,f}; (B.st[id]||(B.st[id]={})).gulped=1; pop("Gulp!",s.x,headOf(id)-14,'#ffe0b0',22); }
    if(!standing(id)){ if(reborn(id)) lines.push(rebornSay(id)); else { lines.push(name+" is down!"); B.fell=true; wornOut(); } }
  };
  /* its blow's own sound (FOE_HIT_SOUND), a block, a miss */
  const sounds=snd=>{ if(snd.hit&&!hitSound(FOE_HIT_SOUND[sk.fx]||'heavy_hit')) blip(180,0.09,0.2);
    if(snd.block) hitSound('blocked'); else if(snd.miss&&!snd.hit) hitSound('miss'); };
  /* the text: who Tex covered, the damage (in all, when it hit more than once), who's down */
  const say=()=>{ const L=lines.slice();
    if(hits>1||hits&&sk.kind==='multi'&&targets.length>1) L.unshift(dealt+" damage in all!");   /* (a flurry's from its first hit, as the party's) */
    if(cover) L.unshift(PARTY_INFO[cover.by].name+" takes it for "+listAnd(cover.to.map(m=>PARTY_INFO[m].name))+"!");
    if(B.over!=='lose') B.log=L.join("  "); if(B.fell){ B.fell=false; big(B.log); } };
  if(sk.kind==='multi'&&targets.length>1){
    /* a move of several hits lands them one after another, a moment apart (as the party's flurries):
       each with its sound and its share of the sheet, the move's own sounds set to play with every
       hit (each), and its settings still on for the ones after its animation (withMove) */
    const A=B.anim, D=A&&A.dfx, S=A&&A.snd, n=targets.length;
    B.pending=(B.pending||0)+n;
    if(S&&S.list) S.list.filter(x=>x.each).forEach(x=>{
      for(let i=0;i<n;i++) bLater(()=>playSfxUse(x,true),Math.max(0,i*FLURRY_GAP+x.delay)); });
    targets.forEach((id,i)=>bLater(()=>{ B.pending--; if(B.over) return;
      if(!standing(id)){ const up=B.party.filter(m=>standing(m)&&!has(m,'gulped')); if(!up.length) return; id=up[ri(0,up.length-1)]; }   /* (whoever's still up) */
      withMove(A,()=>withFxd(D,EX,EY,'hit',()=>{ if(sheet) sheetHitOn(sheet,id,i,n,f);
        const snd={}; one(id,snd); sounds(snd); say(); })); },i*FLURRY_GAP));
    return; }
  const snd={};                         /* (what to hear: one of each, however many it hit) */
  targets.forEach(id=>one(id,snd));
  say(); sounds(snd);
  if(sk.away&&f.hp>0) F.away=1;                 /* (back in its hole) */
}

/* ---------- victory: rewards are given at once, the screen then shows them ---------- */
/* poses played once from the win and then held on this frame, not looped (the user, Dec 21): Dracula's bow, held at its deepest; Kaitlyn's
   V's in her bikini, held with both hands up */
/* Kaitlyn in her everyday clothes takes a win one of three ways, at random, never the same twice running (the user, Dec 29: her old one looked
   dated): the flute tossed up, a twirl, the catch; a recital bow; a jump and a thumbs up. Rows of battle.png, played once and held.
   (?alltest&win=vbow in the address: that one every time) */
const WINS=['vtoss','vbow','vthumb'], WIN_FRAME_MS=85; let WIN_ROW=null;
const WIN_URL=(/[?&]win=(\w+)/.exec(location.search)||[])[1];
function pickWin(){ if(WINS.includes(WIN_URL)) return WIN_URL; const L=WINS.filter(w=>w!==WIN_ROW); return L[Math.floor(Math.random()*L.length)]; }
const VICTORY_HOLD={dracula:34,bikini:18};       /* (Dracula's: his sword raised, then his bow, held there: DRACULA_ART.vhold) */
/* A win: everyone strikes their victory pose until a press (winSkip), then the results fade in over
   the whole screen and each EXP bar fills (WIN_FILL ms, ticking as it goes). */
const SEED_LOOT=0.10, POSE_MS=2500, RESULTS_FADE=400, WIN_DELAY=POSE_MS+RESULTS_FADE+150, WIN_FILL=1400, WIN_GUARD=WIN_DELAY+300;
/* the victory window, along the bottom under the party: the rewards, then a row (name,
   level, EXP bar) for each one standing */
const VW={top:32,step:38,foot:30};
const vwHeight=n=>VW.top+n*VW.step+VW.foot;
function winFight(){
  if(B.over) return;
  if(B.gulped) freeGulped();
  if(B.foes.every(f=>f.fled)){ B.over='flee'; B.log=B.foes.length>1?"They all got away!":theFoe(B.foes[0])+" got away!"; return; }          /* (Bingbong) */
  B.over='win'; B.wonT=G.t; WIN_ROW=B.winRow=pickWin(); const boss=B.boss&&B.foes.find(f=>PESTS[f.sp].boss&&PESTS[f.sp].outro);          /* (a beaten boss doesn't flee: its outro is its exit, endBattle) */
  /* no "<pest> flees the garden!" (the user, Dec 22: not needed); a finishing move of several hits keeps its total up ("1200 damage in
     all!" is the fun of it); a boss with its own words is still "beaten" */
  const won=boss?theFoe(boss)+" is beaten!":"";
  B.log=B.tally&&B.tally.hits>1?tallyText()||won:won;
  setMusic('victory'); winRewards(); { const t=B.foes.find(f=>PESTS[f.sp].level&&!f.fled); if(t) bingbongWon(t.sp); }
}
/* Luck (the luckiest one standing) helps find seeds and sometimes bonus coins */
function winRewards(){
  const up=B.party.filter(standing), beaten=B.foes.filter(f=>!f.fled);
  const luck=Math.max(...up.map(id=>statOf(id,'luk')));
  const seed=Math.random()<SEED_LOOT+luck*0.004&&G.unlocked.length?G.unlocked[ri(0,G.unlocked.length-1)]:null;
  const bonus=Math.random()<luck*0.015;
  /* (gear perks: the party's EXP, coins and rare finds, added up over everyone standing) */
  const xp=Math.round(beaten.reduce((a,f)=>a+f.xp,0)*(1+partyPerk('xp'))*(diff().xp||1));
  const coins=Math.round(beaten.reduce((a,f)=>a+f.coin,0)*(bonus?1.5:1)*(1+partyPerk('coin')));
  /* (everyone learns from a win, the fallen and whoever's at home too, so nobody's left behind: the user, Dec 24) */
  const all=B.party.concat(everyone().filter(id=>!B.party.includes(id))), from={}; all.forEach(id=>{ const M=member(id); from[id]={lv:M.lv,xp:M.xp,next:M.next}; });
  /* drops: each pest may leave an ordinary thing, or (rarely) a special one */
  const drops=B.stolen.slice();            /* what Tituba snitched is already in the basket */
  beaten.forEach((f,i)=>{ const D=PEST_DROPS[f.sp]; if(!D) return;
    const k=PESTS[f.sp].trophy||certainFind(f,i,beaten)||Math.random()<RARE_P*(f.champ?CHAMP_RARE:1)*(1+partyPerk('rare'))?D[1]:f.champ||Math.random()<DROP_P?D[0]:null;
    if(k){ gainDrop(k); drops.push(k); } });   /* (gear: the first one found is kept to wear) */
  B.win={xp,coins,bonus,seed,from,who:all,t:0,drops,tick:0};
  G.coins+=coins; if(seed) G.seeds[seed]=(G.seeds[seed]||0)+1;
  G.pests=G.pests.filter(p=>p!==B.pest); roamLists().forEach(k=>G[k]=G[k].filter(p=>p!==B.pest));
  beaten.forEach(f=>{ G.lore.beat[f.sp]=(G.lore.beat[f.sp]||0)+1;      /* for the Bestiary (champ: the grumpy ones) */
    if(f.champ){ const C=G.lore.champ||(G.lore.champ={}); C[f.sp]=(C[f.sp]||0)+1; } });
  all.forEach(id=>addXpTo(id,xp));
}
/* a moment's pause so the key that won the fight doesn't also close the screen */
const winGuard=()=>B.over==='win'&&B.win&&B.win.t<WIN_GUARD;
/* the poses hold until a key or tap (after a moment, so the press that won the fight
   doesn't count); then the results come in */
const POSE_GUARD=700;
function winSkip(){
  if(B.over!=='win'||!B.win||B.win.posed) return false;
  if(B.win.t>=POSE_GUARD){ B.win.posed=true; B.win.t=POSE_MS; }
  return true;
}
/* a member's EXP bar as it fills, levelling up the same way addXpTo does */
function xpShown(id){
  const w=B.win, k=clamp((w.t-WIN_DELAY)/WIN_FILL,0,1), f=w.from[id||'kaitlyn'];
  let lv=f.lv, xp=f.xp+w.xp*k, next=f.next;
  while(xp>=next){ xp-=next; lv++; next=xpNeed(lv); }
  return {lv,xp:Math.floor(xp),next,k};
}
/* a pest she ran from won't start another fight, or come after her, for CALM_MIN game minutes */
const CALM_MIN=10;
const pestCalm=p=>!!p&&p.calmDay===G.day&&G.clock<(p.calmTill||0);
/* won against one of these with her down, she's simply back up with 1 HP where she fell (the user, Dec 22: Florida Man, whose goodbye is on his dock) */
const UP_ON_WIN=['florida'];
function endBattle(){
  if(B.over==='win'&&!standing('kaitlyn')&&B.pest&&UP_ON_WIN.includes(B.pest.species)) G.player.hp=1;
  const out=!standing('kaitlyn'), by=B.party.filter(id=>id!=='kaitlyn'&&standing(id)); let lost=0;          /* (out: she's still down) */
  if(B.over==='win'){ const w=B.win;      /* rewards were given when the fight was won */
    if(B.boss&&PESTS[B.pest.species].outro) say(PESTS[B.pest.species].outro); }      /* (no "Won! +12c +30xp": the victory screen says it: the user, Dec 22; a boss's parting words stay) */
  else if(B.over==='lose'){
    G.pests=G.pests.filter(p=>p!==B.pest); roamLists().forEach(k=>G[k]=G[k].filter(p=>p!==B.pest));
    lost=Math.floor(G.coins*0.5); G.coins-=lost; }
  else if(B.foes.every(f=>f.fled)){ G.pests=G.pests.filter(p=>p!==B.pest); roamLists().forEach(k=>G[k]=G[k].filter(p=>p!==B.pest)); say(B.foes[0].name.replace(/ [A-E]$/,'')+" got away. It'll be back."); }
  else { B.pest.x+=rnd(-60,60); B.pest.y+=rnd(-60,60); say("You slipped away. It'll leave you be for a little while.");
    B.pest.enc=B.foes.map(f=>({sp:f.sp,lv:f.lv,champ:f.champ}));       /* (the same lot, if she meets it again) */
    B.pest.calmDay=G.day; B.pest.calmTill=G.clock+CALM_MIN; B.pest.roam=null; }   /* (and it leaves her alone for a while: pestCalm) */
  /* friends who fell go home to recover */
  const hurt=B.party.filter(id=>id!=='kaitlyn'&&!standing(id));
  hurt.forEach(id=>{ const A=G.allies[id]; A.hurtUntil=G.day+HURT_DAYS+(out?1:0); A.hp=0; G.party=G.party.filter(x=>x!==id); });
  if(hurt.length) say(listAnd(hurt.map(id=>PARTY_INFO[id].name))+" got hurt and went home to rest (back in "+HURT_DAYS+" days).");
  B=null; releaseSheets(); if(out){ carriedHome(by,lost); return; }
  G.scene='world'; setMusic(areaMusic()); autoSave(true);
}
/* still down when it ended, won or lost: home to bed, and up again the next morning with 1 HP (the user, Dec 20). by: who was left standing
   to take her there; lost: coins dropped, if everyone fell. What she says then: KO_TALK (wakeUp, 14-daytime.js) */
const KO_TALK={won:[["concerned","Ow... ow. Okay. I'm in bed."],["warm-smile","{who} must have got me home. Good {team}."]],
  lost:[["concerned","Ow... ow. Okay. I'm in bed."],["questioning","How did I get home?"],["sad","...And I've dropped {n} coins somewhere."]]};
function carriedHome(by,lost){
  G.player.hp=1; G.poolSeq=null; G.suit=G.wet=G.swim=false; G.msgT=0; const t=s=>s.replace('{who}',listAnd(by.map(id=>PARTY_INFO[id].name))).replace('{team}',by.length>1?'team':'friend').replace('{n}',lost);
  sleep={phase:'out',t:1e6,early:false,nap:0,ko:(by.length?KO_TALK.won:KO_TALK.lost.slice(0,lost>0?3:2)).map(([f,x])=>({say:'kaitlyn',face:'kaitlyn-'+f,text:t(x)}))};
  if(typeof wildWoke==='function') wildWoke(sleep.ko);          /* (Kathmandu or Florida Man beaten with her down: 65-wild-bosses.js) */
  setMusic(null); G.scene='sleep'; }

/* ---------- drawing the party ----------
   Out of turn a member holds their battle stance (Kaitlyn's is pose.png, the others'
   come from party.webp); on their turn they ease into their ready loop. Kaitlyn's
   kick, flute and victory rows come from battle.png. Each draws onto c (the scene, or
   the silhouette canvas for shadows and flashes). */
let IMG_PARTY=null;
function partyImg(){
  if(!IMG_PARTY) IMG_PARTY=fetchImg(ASSET_PARTY);          /* (tried again if it fails: fetchImg, 00-core.js) */
  if(!IMG_PARTY.complete||!IMG_PARTY.naturalWidth) return null; if(!IMG_PARTY._cut) cutSheet(IMG_PARTY,framesIn(PARTY_ART)); return IMG_PARTY;
}
const READY_MS={kaitlyn:70,ivy:50,tituba:60,tex:80}, READY_FADE=220;
/* (a frame's fifth number: whose own sheet it's in, 1 Dracula's (52-dracula.js), 2 Dizzy's (50-dizzy.js)) */
/* (a sheet of its own with more px for its size: OWN_HD, by the same number; Dracula's) */
const OWN_HD={};
const OWN_SHEET={1:()=>draculaImg(),2:()=>dizzySheet()};
/* (is a pose's sheet here yet: until it is, their usual one plays) */
const poseReady=a=>{ const o=a&&a.f&&a.f[0]&&a.f[0][4]; if(!o) return !!a; const im=OWN_SHEET[o]&&OWN_SHEET[o](); return !!im&&(im.naturalWidth>0||im.complete===undefined); };
/* a party.webp frame at 2 device px per sheet px, its ax,ay on the given feet */
function partyFrame(c,r,ax,ay,x,y){
  let img=r&&r[4]?OWN_SHEET[r[4]]():partyImg(); if(!img||!r) return false;       /* (a fifth number: in a sheet of its own, 52-dracula.js) */
  let [sx,sy,w,h]=r;
  /* (one of Kaitlyn's, in her Red Flannel: from its own sheet) */
  const q=!r[4]&&typeof RED_PARTY!=='undefined'&&RED_PARTY[sx+','+sy];
  if(q&&kaitRed()&&redOk('party')){ img=RED_IMG.party; [sx,sy]=q; }
  /* (her frames from their own sheet, with her thin black line round her (tools/outline.py), recoloured in her
     outfit once that's made: 36-style.js; party.webp's only until it has loaded) */
  if(q&&typeof styledImg==='function'){ const s=styledImg('party',kaitRed()&&redOk('party')?RED_IMG.party:kaitPartyImg());
    if(s&&s.complete&&s.naturalWidth){ img=s; [sx,sy]=q; } }
  const k=2/SC/(r[4]?OWN_HD[r[4]]||1:1); c.save(); c.translate(x,y); c.scale(k,k);
  c.drawImage(img,sx,sy,w,h,-ax+(r[5]||0),-ay+(r[6]||0),w,h); c.restore(); return true;       /* (a sixth and seventh: its place in its pose: tools/build_specials.py) */
}
function drawStance(c,id,x,y){
  if(id==='kaitlyn'){ if(batlBikini()||ownFight()) drawBattleRow(c,'stance',0,x,y); else drawPose(c,0,x,y); return; }   /* (in her bikini: its stance's first frame) */
  const A=PARTY_ART[id], s=A&&A.stance;
  if(s) partyFrame(c,s.r,s.ax,s.ay,x,y);
  else if(A) partyFrame(c,A.ready[0],A.ax,A.ay,x,y);
}
function drawReady(c,id,x,y,t){
  if(id==='kaitlyn'&&(batlBikini()||ownFight())){ drawBattleRow(c,'stance',Math.floor(t/READY_MS.kaitlyn)%(batlN('stance')||1),x,y); return; }   /* (her bikini's ready loop) */
  const A=PARTY_ART[id];
  if(!A){ drawStance(c,id,x,y); return; }
  const n=A.ready.length, j=Math.floor(t/(READY_MS[id]||60)), C=READY_CALM[id];
  let i=READY_BACK[id]?pingPong(j,n):j%n;
  if(C){ const L=C.base*C.every+(n-C.base), q=j%L; i=q<C.base*C.every?q%C.base:C.base+q-C.base*C.every; }
  partyFrame(c,A.ready[i],A.ax,A.ay,x,y);
}
/* a ready loop with a flourish in it: its first `base` frames go round `every` times before the rest plays once (the user, Dec 21:
   Dracula raised his sword every 4 s; now his cape blows, and the sword comes up now and then) */
/* a loop whose end doesn't meet its start goes there and back again (Dracula's head jumped each time round: the user, Dec 22) */
const READY_BACK={dracula:true}, pingPong=(j,n)=>{ if(n<2) return 0; const q=j%(2*n-2); return q<n?q:2*n-2-q; };
const READY_CALM={};          /* (a ready loop with a flourish: its first `base` frames `every` times, then the rest. Dracula's is just his stance now: Dec 22) */
const SONG_FX=['sprout','lull','waltz','req','thorn','hymn'];
/* Dracula's Behind You (a skill's blink; the user, Dec 21): he fades out where he stands (to BLINK.out of the move), is behind the pest,
   facing left, for his attack (it lands in the middle of it), then fades out there (BLINK.gone) and back in at home. Where he's drawn
   and how much of him: {x,y,a,flip}, or null when it isn't his blink */
const BLINK={out:0.16,back:0.84,gone:0.92,reach:110};
function blinkAt(id,k){
  const A=B.anim; if(!A||A.who!==id||!A.blink||B.over||!A.tgt||A.t<0) return null;
  const s=slotOf(id), f=A.tgt, q=foeSpot(f), r=foeBox(f), bx=Math.min(FX1()-30,Math.max(q.x,r.x+r.w*0.55)+BLINK.reach*s.s), by=q.y+2,            /* (a sword's length off, so it's the blade that meets it, not him: the user, Dec 24) */
     puff=(x,y,n)=>{ if(!FX2) return;
    glow({x,y:y-30,ring:true,r0:6,r1:40,w:3,life:420,col:'#c04a7a'});
    for(let i=0;i<n;i++) glow({x:x+rnd(-18,18),y:y-rnd(8,60),vx:rnd(-0.05,0.05),vy:-rnd(0.02,0.06),size:rnd(2,3.5),life:rnd(350,650),col:i%3?'#a03060':'#ffb0c8',fin:true}); };
  if(k<BLINK.out){ if(!A.puff0){ A.puff0=1; puff(s.x,s.y,10); } return {x:s.x,y:s.y,a:1-k/BLINK.out}; }
  if(!A.puff1){ A.puff1=1; puff(bx,by,10); }
  if(k<BLINK.gone) return {x:bx,y:by,a:Math.min(1,(k-BLINK.out)/0.05,(BLINK.gone-k)/(BLINK.gone-BLINK.back)),flip:true};
  if(!A.puff2){ A.puff2=1; puff(bx,by,8); }
  return {x:s.x,y:s.y,a:(k-BLINK.gone)/(1-BLINK.gone)}; }
/* a won fight for whoever would sooner lie down (Dizzy: the user, Dec 27): she stands a moment, goes down slowly, and stays there asleep, breathing */
const LIE={wait:500,ms:105,breath:190};
function lieDown(c,A,x,y){ const t=G.t-(B.wonT||0)-LIE.wait, i=Math.floor(t/LIE.ms), n=A.lie.f.length;
  if(t<0){ partyFrame(c,A.lie.f[0],A.lie.ax,A.lie.ay,x,y); return; }
  if(i<n){ partyFrame(c,A.lie.f[i],A.lie.ax,A.lie.ay,x,y); return; }
  partyFrame(c,A.rest.f[Math.floor((t-n*LIE.ms)/LIE.breath)%A.rest.f.length],A.rest.ax,A.rest.ay,x,y); }
/* a member at their size for where they stand (see depthScale), around their feet */
const MEMBER_SIZE={tiny:0.75};               /* drawn smaller (or bigger) in battle than their art */
function drawMember(c,id,x,y,k){
  if(B.gulped&&B.gulped.id===id&&!B.over) return;          /* (in the pelican's pouch) */
  if(B.prowl&&B.prowl[id]&&!B.over&&!c.prowling){ c.save(); c.globalAlpha=0.32; c.prowling=true; try{ drawMember(c,id,x,y,k); } finally{ c.prowling=false; c.restore(); } return; }      /* (Midnight Prowl: hardly there) */
  const s=slotOf(id).s*(MEMBER_SIZE[id]||1)*waySize(id);          /* (waySize: nearer or further off on their way to a pest, 81-impact.js) */
  if(s===1){ drawMemberAt(c,id,x,y,k); return; }
  c.save(); c.translate(x,y); c.scale(s,s); drawMemberAt(c,id,0,0,k); c.restore();
}
function drawMemberAt(c,id,x,y,k){
  const mine=B.anim&&B.anim.who===id, kind=mine?B.anim.kind:null;
  if(mine&&wayDraw(c,id,x,y)) return;                 /* (on their way to a pest, or striking it there: 81-impact.js) */
  if(mine&&B.anim.blink){ const h=(B.anim.hitK-BLINK.out)/(BLINK.back-BLINK.out), P=PARTY_ART[id], c0=P&&P.slash&&P.attack?(P.slash.attack*P.attack.f.length+0.3)/P.attack.f.length:h, u=clamp((k-BLINK.out)/(BLINK.back-BLINK.out),0,1);        /* (Behind You: his attack, all of it behind them, the blade there as it lands) */
    k=!FX2||!(h>0.05&&h<0.95)?u:u<h?c0*Math.pow(u/h,1.5):c0+(1-c0)*(u-h)/(1-h); }
  else if(mine) k=warpK(B.anim,k);          /* (the last frames before a blow quicker: 81-impact.js) */
  if(mine&&B.anim.loopMs) k=(Math.max(0,B.anim.t)%B.anim.loopMs)/B.anim.loopMs;     /* looping while their voice goes on */
  if(id==='kaitlyn'){
    if((B.over==='lose'||!standing(id))&&koDraw(c,id,x,y)) return;                /* (64-knocked-out.js) */
    if(B.over==='lose'||!standing(id)){ if(batlBikini()||ownFight()){ c.globalAlpha=.45; drawStance(c,id,x,y); c.globalAlpha=1; } else drawPose(c,1,x,y); return; }   /* (no fallen pose in her bikini yet: her stance, faint) */
    if(B.over==='win'){ const n=batlN('victory')||1, i=Math.floor((G.t-(B.wonT||0))/85), nb=ownFight(); if(!nb&&!batlBikini()&&batlN(B.winRow||WINS[0])){ const w=B.winRow||WINS[0]; drawBattleRow(c,w,Math.min(Math.max(0,Math.floor((G.t-(B.wonT||0))/WIN_FRAME_MS)),batlN(w)-1),x,y); return; }
      drawBattleRow(c,'victory',batlBikini()?Math.min(i,Math.min(VICTORY_HOLD.bikini,n-1)):nb?Math.min(i,{nb:NB_VICTORY_HOLD,sd:SD_VICTORY_HOLD,cb:CB_VICTORY_HOLD}[fightFit()],n-1):i%n,x,y); return; }   /* (in her bikini: her V's once, then held) */
    if(kind==='kick'&&B.anim.slashes){ const q=slashFrame(B.anim); if(nbBatl()){ const n=batlN(q.k)||1; nbKickDraw(c,q.k,(q.i+0.5)/n,x,y,u=>Math.min(n-1,Math.floor(u*n))); return; } drawBattleRow(c,q.k,q.i,x,y); return; }       /* (her two kicks in a row: chainAttack) */
    if(kind==='kick'){ const v=B.kickVar||'kick', n=batlN(v)||1; if(v==='hurricane'){ const q=clamp((k-0.1)/0.75,0,1); x+=Math.sin(q*Math.PI)*46; if(!batlBikini()&&!ownFight()) y-=Math.sin(q*Math.PI)*24; }      /* (up off the ground and toward them as she spins) */
      if(nbBatl()&&v!=='hurricane'){ nbKickDraw(c,v,k,x,y,u=>Math.floor(nbKickK(v,u)*n)); return; }
      drawBattleRow(c,v,Math.floor(k*n),x,y); return; }
    if(SONG_FX.includes(kind)){ const n=batlN('flute')||1, A=B.anim; drawBattleRow(c,'flute',A.loopMs?fluteFrame(A.t,A.loopMs/n):Math.floor(k*n),x,y); return; }
  }
  if(!standing(id)&&koDraw(c,id,x,y)) return;
  if(!standing(id)){ c.globalAlpha=.45; drawStance(c,id,x,y); c.globalAlpha=1; return; }
  /* a win: their victory loop, or until they have one, a happy bounce on their spell's
     coiled-up frames */
  if(B.over==='win'&&PARTY_ART[id]&&PARTY_ART[id].lie){ lieDown(c,PARTY_ART[id],x,y); return; }
  if(B.over==='win'){ const A=PARTY_ART[id]||{}, v=A.victory||A.spell;
    if(v){ const f=A.victory?v.f:v.f.slice(4,7), h=A.victory&&VICTORY_HOLD[id], t=Math.floor((h!==undefined?G.t-(B.wonT||0):G.t)/(A.victory?80:160)), i=h!==undefined?Math.min(t,h,f.length-1):t%f.length;
      partyFrame(c,f[i],v.ax,v.ay,x,y-(A.victory?0:Math.abs(Math.sin(G.t/240))*5)); return; } }
  if(mine&&B.anim.pose==='victory'&&PARTY_ART[id]&&PARTY_ART[id].victory){ const v=PARTY_ART[id].victory;
    const [a,z]=B.anim.poseFrames||[0,v.f.length-1];
    partyFrame(c,v.f[Math.min(z,a+Math.floor(Math.max(0,B.anim.t)/(B.anim.poseMs||80)))],v.ax,v.ay,x,y); return; }
  if(mine&&B.anim.pose&&B.anim.pose!=='victory'&&B.anim.pose!=='attack'&&PARTY_ART[id]&&PARTY_ART[id][B.anim.pose]&&poseReady(PARTY_ART[id][B.anim.pose])){ const a=PARTY_ART[id][B.anim.pose];      /* (a pose of their own: Dizzy lying down for a moment, the special moves in 68-specials.js) */
    partyFrame(c,a.f[Math.min(a.f.length-1,Math.floor(k*a.f.length))],a.ax,a.ay,x,y); return; }
  if(kind==='spell'){ const a=PARTY_ART[id].spell;
    partyFrame(c,a.f[Math.min(a.f.length-1,Math.floor(k*a.f.length))],a.ax,a.ay,x,y); return; }
  if(mine&&B.anim.slashes){ const q=slashFrame(B.anim), a=PARTY_ART[id]&&PARTY_ART[id][q.k]; if(a){ partyFrame(c,a.f[q.i],a.ax,a.ay,x,y); return; } }   /* (a plain attack: one of their sheets, or several in turn: chainAttack) */
  if(kind==='lunge'||kind==='sing'||B.anim&&mine&&B.anim.pose==='attack'){ const a=PARTY_ART[id]&&PARTY_ART[id].attack;   /* (pose: a skill that plays their attack, as Graze's bite) */
    if(a) partyFrame(c,a.f[Math.min(a.f.length-1,Math.floor(k*a.f.length))],a.ax,a.ay,x,y);
    else drawReady(c,id,x,y,B.anim.t+1500);                       /* the strike part of the loop */
    return; }
  const ready=B.turn==='player'&&!B.over&&actor()===id;
  const f=ready?clamp(B.readyT/READY_FADE,0,1):0;
  if(f<1) drawStance(c,id,x,y);
  if(f>0){ const a0=c.globalAlpha; c.globalAlpha=a0*f; drawReady(c,id,x,y,B.readyT); c.globalAlpha=a0; }
}
/* ---------- shadows and flashes ----------
   A sprite drawn (feet at 0,0) into a spare canvas and filled with one colour: laid
   flat on the ground for its shadow (the light is up and to the left, so it falls
   down and to the right), or over the sprite for a white flash. */
const SHAPE_W=400, SHAPE_H=280, SHAPE_FX=200, SHAPE_FY=262;     /* (wide enough for the alligator's nose, which a 200 px one left out of its flash, red edge and shadow: Dec 21) */
/* Two spare canvases: full size for flashes (over the sprite, so they stay sharp), and
   SHADE_RES px per game px for shadows (soft dark shapes anyway). Drawing every shadow at
   full size each frame was what made big fights crawl on phones. */
const SHADE_RES=1;
const mkShape=()=>{ const cv=document.createElement('canvas'), c=cv.getContext('2d'); return {cv,c,res:0,ext:[0,0,0,0],box:null}; };
const FLASH_CV=mkShape(), SHADE_CV=mkShape();
/* what's drawn into the spare canvas (each picture, its part and how it's placed), so a
   shadow's ground line is worked out once per animation frame */
let shapeRec=null;
const shapeDraw=CanvasRenderingContext2D.prototype.drawImage, shapeFill=CanvasRenderingContext2D.prototype.fillRect;
/* (and where on the spare canvas it all landed, S.box [x,y,w,h] in its own px: the shape is a small part of a canvas wide enough for
   an alligator, and a flash or a red edge laid on whole was mostly empty px, eight times over for the edge. Anything drawn another
   way than as pictures, a code-drawn frog, makes it the whole canvas: S.all) */
for(const S of [FLASH_CV,SHADE_CV]){ S.c.drawImage=function(img,...a){
  const t=this.getTransform();
  if(shapeRec) shapeRec.push((img.src||img.width)+':'+a.slice(0,4).join(',')+':'+[t.a,t.b,t.e,t.f].map(v=>v.toFixed(1)).join(','));
  const n=a.length, x=n>=8?a[4]:a[0], y=n>=8?a[5]:a[1], w=n>=8?a[6]:n>=4?a[2]:(img.naturalWidth||img.width), h=n>=8?a[7]:n>=4?a[3]:(img.naturalHeight||img.height), E=S.ext;
  for(const [px,py] of [[x,y],[x+w,y],[x,y+h],[x+w,y+h]]){ const X=t.a*px+t.c*py+t.e, Y=t.b*px+t.d*py+t.f; if(X<E[0]) E[0]=X; if(Y<E[1]) E[1]=Y; if(X>E[2]) E[2]=X; if(Y>E[3]) E[3]=Y; }
  return shapeDraw.call(this,img,...a); };
  for(const k of ['fill','stroke','fillRect','strokeRect','fillText','strokeText','putImageData']){ const f=S.c[k]; S.c[k]=function(){ S.all=true; return f.apply(this,arguments); }; } }
/* a shape's canvas laid on b with its feet at x,y: just the part with anything in it */
function shapeOn(S,x,y){ const [bx,by,bw,bh]=S.box, r=S.res; if(bw>0&&bh>0) b.drawImage(S.cv,bx,by,bw,bh,x-SHAPE_FX+bx/r,y-SHAPE_FY+by/r,bw/r,bh/r); }
function silhouette(draw,col,rec,shade){
  const S=shade?SHADE_CV:FLASH_CV, r=shade?SHADE_RES:SC, c=S.c;
  if(S.res!==r){ S.res=r; S.cv.width=SHAPE_W*r; S.cv.height=SHAPE_H*r; }
  if(S.res!==r||!S.box) S.box=[0,0,S.cv.width,S.cv.height];
  c.setTransform(1,0,0,1,0,0); c.globalCompositeOperation='source-over'; c.globalAlpha=1;
  c.clearRect(S.box[0],S.box[1],S.box[2],S.box[3]);            /* (what the last one left) */
  shapeRec=rec||null; S.ext=[1e9,1e9,-1e9,-1e9]; S.all=false;
  c.setTransform(r,0,0,r,SHAPE_FX*r,SHAPE_FY*r); draw(c);
  shapeRec=null;
  { const W=S.cv.width, H=S.cv.height, E=S.ext, x0=S.all?0:clamp(Math.floor(E[0])-2,0,W), y0=S.all?0:clamp(Math.floor(E[1])-2,0,H), x1=S.all?W:clamp(Math.ceil(E[2])+2,x0,W), y1=S.all?H:clamp(Math.ceil(E[3])+2,y0,H);
    S.box=[x0,y0,x1-x0,y1-y0]; }
  c.setTransform(1,0,0,1,0,0); c.globalAlpha=1; c.globalCompositeOperation='source-in';
  c.fillStyle=col; shapeFill.call(c,S.box[0],S.box[1],S.box[2],S.box[3]); c.globalCompositeOperation='source-over';
  return S.cv;
}
/* Where a sprite stands on the ground, as a line through its two feet: y=a+b*x in sprite
   px (feet at 0,0, y down). In a three-quarter view the back foot stands a little higher
   up the screen than the front one, so a shadow folded down from one flat line leaves a
   gap under the back foot; folding it along this line keeps both feet on their shadow.
   Flat (0,0) when it can't find two feet close enough in height. */
const GROUND_LINE=new Map();
/* draw(c) paints the sprite with its feet at 0,0. It's painted for this into a canvas
   kept in ordinary memory (willReadFrequently), just the strip around its feet, and read
   from there: reading back a canvas the graphics card draws (the shadow canvas, as this
   used to) made the browser stop and wait for it, up to 50 ms at the start of a fight. */
const PROBE=document.createElement('canvas'), probeC=PROBE.getContext('2d',{willReadFrequently:true});
function groundLine(draw){
  const R=SHADE_RES, top=Math.round((SHAPE_FY-48)*R), H=Math.round(58*R), W=SHAPE_W*R;
  if(PROBE.width!==W||PROBE.height!==H){ PROBE.width=W; PROBE.height=H; }
  probeC.setTransform(1,0,0,1,0,0); probeC.globalAlpha=1; probeC.clearRect(0,0,W,H);
  probeC.setTransform(R,0,0,R,SHAPE_FX*R,SHAPE_FY*R-top); draw(probeC); probeC.setTransform(1,0,0,1,0,0);
  const d=probeC.getImageData(0,0,W,H).data, bot=new Int32Array(W).fill(-1);
  for(let x=0;x<W;x++) for(let y=H-1;y>=0;y--) if(d[(y*W+x)*4+3]>100){ bot[x]=y; break; }
  let x1=-1; for(let x=0;x<W;x++) if(bot[x]>=0&&(x1<0||bot[x]>bot[x1])) x1=x;
  if(x1<0) return null;                                  /* nothing drawn (yet) */
  let x2=-1; for(let x=0;x<W;x++) if(bot[x]>=0&&Math.abs(x-x1)>=12*R&&(x2<0||bot[x]>bot[x2])) x2=x;
  if(x2<0||bot[x1]-bot[x2]>14*R) return [0,0];          /* one foot only, or the other is in the air */
  const L=(x,y)=>[x/R-SHAPE_FX,(top+y)/R-SHAPE_FY], [ax,ay]=L(x1,bot[x1]), [bx,by]=L(x2,bot[x2]);
  const sl=clamp((by-ay)/(bx-ax),-0.6,0.6);
  return [ay-sl*ax,sl];
}
/* its shadow on the ground at x,y; lift: how high it hovers (the shadow drops further
   away and fainter). Folded along the ground line through its feet (see groundLine). */
const SHADOW_K=0.55, SHADOW_T=0.26;
/* line: their feet (foeLine, memberLine), or a ground line to fold along, instead of working one out from this frame */
function castShadow(draw,x,y,lift,a,line){
  const rec=lift?null:[], S=silhouette(draw,'#14200c',rec,true), l=lift||0;
  if(!l&&line&&line.foot){ footShadow(S,line.foot,line.s,x,y,a); return; }
  b.save(); b.globalAlpha=a*(l?0.75:1);
  if(l){ b.translate(x+l*0.45,y+l*0.12); b.transform(1,0,-SHADOW_K,-SHADOW_T*0.8,0,0); }
  else {
    const key=rec.join('|'); let g=line||GROUND_LINE.get(key);
    if(!g){ g=groundLine(draw)||[0,0]; if(GROUND_LINE.size>600) GROUND_LINE.clear(); GROUND_LINE.set(key,g); }
    const [ga,gb]=g, K=SHADOW_K, T=SHADOW_T;
    b.translate(x,y); b.transform(1+K*gb,gb*(1+T),-K,-T,K*ga,(1+T)*ga);
  }
  b.drawImage(S,-SHAPE_FX,-SHAPE_FY,SHAPE_W,SHAPE_H); b.restore();
}
/* what a friend's or a pest's shadow is laid along: their feet, found once from their stance and kept for every pose
   (59-footing.js, which also has the ones set by hand; worked out frame by frame, a raised foot, a lowered head or a tail
   could pass for a foot and tip the whole shadow to a new angle); null till their pictures have loaded */
const foeLine=(sp,s)=>{ const g=foeFooting(sp); return g&&{foot:g,s}; };
const memberLine=(id,s)=>{ const g=memberFooting(id); return g&&{foot:g,s:s===undefined?slotOf(id).s*(MEMBER_SIZE[id]||1):s}; };
/* a grumpy pest's red edge: its shape in red, a little out on every side, under it */
function champOutline(draw,x,y,a){
  if(a<=0) return;
  const S=silhouette(draw,'#ff4a2a');
  b.save(); b.globalAlpha*=Math.min(1,a);
  for(const [dx,dy] of [[-1.5,0],[1.5,0],[0,-1.5],[0,1.5],[-1,-1],[1,-1],[-1,1],[1,1]]) shapeOn(FLASH_CV,x+dx,y+dy);
  b.restore();
}
function flashOver(draw,x,y,a){
  if(a<=0) return;
  const S=silhouette(draw,'#ffffff');
  b.save(); b.globalAlpha=Math.min(1,a); shapeOn(FLASH_CV,x,y); b.restore();
}

function wrapT(text,x,y,w,size,col){
  const words=text.split(' '); let line='',yy=y;
  for(const wd of words){ const test=line?line+' '+wd:wd;
    if(TW(test,size)>w){ T(line,x,yy,size,col); line=wd; yy+=17; } else line=test; }
  T(line,x,yy,size,col);
}
/* effects for the move playing; ax,ay are the feet of whoever is acting */
function drawSpellFx(kind,k,ax,ay){
  if(FX2&&drawSpellFx2(kind,k,ax,ay)) return;
  if(kind==='sprout'||kind==='hymn'){
    for(let i=0;i<7;i++){
      const h=Math.min(1,k*1.6)*62, a=i*1.05+Math.sin(G.t/200)*0.2;
      for(let s=0;s<h;s+=3){
        const x=EX+Math.sin(s/13+a)*(13+s*0.14), y=EY+34-s;
        px(b,Math.round(x),Math.round(y),3,3,s%12<6?'#4a9450':'#6fbc68'); } }
    if(k>0.55) for(let i=0;i<11;i++){
      const a=i*0.6+k*7, r=(k-0.55)*135;
      px(b,Math.round(EX+Math.cos(a)*r),Math.round(EY+Math.sin(a)*r),4,4,
        kind==='hymn'?'#ffe08a':'#8fe07a'); }
  } else if(kind==='waltz'){
    for(let s=0;s<3;s++){
      const p=clamp(k*1.5-s*0.18,0,1); if(p<=0||p>=1) continue;
      b.save(); b.translate(EX,EY+6); b.rotate(-0.9+p*2.4+s*0.5);
      for(let r=12;r<52;r+=4){ px(b,r,-2,4,4,'#7a4aa8'); px(b,r,-2,3,3,'#c88ae0'); }
      b.restore(); }
  } else if(kind==='req'){
    for(let i=0;i<10;i++){
      const a=i*0.63+k*9, r=48-k*36;
      px(b,Math.round(EX+Math.cos(a)*r),Math.round(EY+Math.sin(a)*r*0.6),5,4,'#e8b02a');
      px(b,Math.round(EX+Math.cos(a)*r),Math.round(EY+Math.sin(a)*r*0.6),3,2,'#3a2a12'); }
  } else if(kind==='thorn'){
    const rise=Math.min(1,k*1.8);
    for(let i=0;i<9;i++){
      const x=EX-45+i*11, h=rise*(66+((i*13)%26));
      for(let s=0;s<h;s+=3){
        px(b,x+Math.round(Math.sin(s/10+i)*4),Math.round(EY+45-s),4,4,s%15<7?'#3a2a5a':'#6b4a8a');
        if(s%21===0) px(b,x+5,Math.round(EY+45-s),3,3,'#e0d0f0'); } }
    if(k>0.62&&k<0.78){ b.globalAlpha=(0.78-k)/0.16; px(b,0,0,LW,LH,'#e8dcf7'); b.globalAlpha=1; }
  } else if(kind==='lull'){
    for(let i=0;i<11;i++){
      const a=i*0.63+G.t/400, r=24+Math.sin(G.t/300+i)*8;
      const y=ay-30-((k*90+i*10)%90);
      px(b,Math.round(ax+Math.cos(a)*r),Math.round(y),4,4,'#8fe07a');
      px(b,Math.round(ax+Math.cos(a)*r),Math.round(y),2,2,'#e0ffd0'); }
    const bo=Math.abs(Math.sin(G.t/180))*4;
    standFrog(b,ax+45,ay-2-bo,1.25,{k:0,happy:true});
  } else if(kind==='kick'||kind==='lunge'){
    if(k>0.48&&k<0.72){
      const s=(k-0.48)/0.24;
      for(let i=0;i<11;i++){
        const a=-1.1+i*0.22, r=9+s*34;
        px(b,Math.round(EX-24+Math.cos(a)*r),Math.round(EY+16+Math.sin(a)*r),4,4,
          i%2?'#fff3b0':'#ffd24a'); }
      b.globalAlpha=1-s;
      px(b,EX-36,EY+9,15,4,'#ffffff'); px(b,EX-30,EY+3,4,15,'#ffffff');
      b.globalAlpha=1;
    }
  } else if(kind==='meditate'||kind==='focus'){
    /* calm rings settling around them, and motes drifting up (warm ones for Focus) */
    const fo=kind==='focus';
    for(let i=0;i<3;i++){
      const p=clamp(k*1.4-i*0.22,0,1); if(p<=0||p>=1) continue;
      b.globalAlpha=(1-p)*0.8; b.strokeStyle=fo?(i%2?'#ffd08a':'#ff9a6a'):(i%2?'#bfe8ff':'#c8f0b0'); b.lineWidth=2;
      b.beginPath(); b.ellipse(ax,ay-4,46-p*30,12-p*7,0,0,7); b.stroke(); }
    b.globalAlpha=1;
    for(let i=0;i<9;i++){
      const y=ay-((k*120+i*14)%120), x=ax+Math.sin(i*1.7+G.t/300)*26;
      b.globalAlpha=Math.min(1,(ay-y)/30)*0.9; px(b,Math.round(x),Math.round(y),3,3,fo?(i%2?'#fff0c8':'#ffc07a'):(i%2?'#e8fff0':'#bfe8ff')); }
    b.globalAlpha=1;
  } else if(kind==='spell'){
    /* venom magic: purple motes gather round them, then (for an attack) fly at the foe */
    const heal=B.anim&&B.anim.heal;
    for(let i=0;i<10;i++){ const a=i*0.63+G.t/250, r=18+Math.sin(G.t/200+i)*6;
      b.globalAlpha=Math.sin(Math.min(1,k*1.4)*Math.PI)*0.85;
      px(b,Math.round(ax+Math.cos(a)*r),Math.round(ay-14+Math.sin(a)*r*0.5),3,3,heal?(i%2?'#c8f0b0':'#e8fff0'):(i%2?'#b06ae0':'#e0b0ff')); }
    b.globalAlpha=1;
    if(!heal&&k>0.45&&k<0.75){ const q=(k-0.45)/0.3;
      for(let i=0;i<5;i++){ const x=ax+(EX-ax)*q+Math.sin(i*1.7+q*6)*6, y=ay-14+(EY+20-ay+14)*q-Math.sin(q*Math.PI)*24+i*3;
        b.fillStyle='#8a3ac8'; b.beginPath(); b.arc(x,y,3.4,0,7); b.fill(); b.fillStyle='#e0b0ff'; b.beginPath(); b.arc(x-1,y-1,1.4,0,7); b.fill(); } }
  } else if(kind==='sing'){
    /* a little bird's song: notes bob up from them, then drift over to the party (a heal)
       or fly at the pests */
    const heal=B.anim&&B.anim.heal;
    for(let i=0;i<6;i++){ const q=(k*1.6+i/6)%1, a=Math.sin(q*Math.PI)*(1-k*0.6);
      let x=ax+Math.sin(i*2.3+q*5)*14, y=ay-30-q*40;
      if(!heal&&k>0.4){ const p=clamp((k-0.4)/0.35,0,1); x+=(EX-x)*p; y+=(EY+10-y)*p; }
      noteGlyph(b,Math.round(x),Math.round(y),i%2?(heal?'#c8f0b0':'#ffd08a'):'#fff6d8',a); }
  } else if(kind==='eat'){
    for(let i=0;i<7;i++){
      const y=ay-60-k*50-i*6, x=ax+Math.sin(i*2.1)*22;
      b.globalAlpha=1-k; px(b,Math.round(x),Math.round(y),4,4,i%2?'#8fe07a':'#ffe08a'); }
    b.globalAlpha=1;
  }
}
/* ---------------- the battle screen ----------------
   A painted garden backdrop for the season and hour, and classic RPG windows:
   message along the top (and below it, while picking a pest, its name, level and HP); along the bottom the
   commands, the party (room for three) and what the highlighted choice does. The
   Songs / Skills / Items lists open over the commands and the party. */
const BWIN={msg:{x:8,y:8,w:344,h:42}, foe:{x:8,y:56,w:196,h:32},
            cmd:{x:8,y:348,w:128,h:126}, party:{x:142,y:348,w:210,h:86}, info:{x:142,y:440,w:210,h:34},
            list:{x:8,y:348,w:344,h:86}, linfo:{x:8,y:440,w:344,h:34}, foes:{x:0,y:0,w:0,h:0}};      /* (foes: the enemies' own list, on a wide screen: 58-wide-fields.js) */
const PARTY_ROW=27, FOE_ROW=24; let CMD_ROW=23, HORIZON=150;
/* the message along the top shows each new line for this long, then goes; centred, in
   MSG_FONT, the window growing for a second line */
const MSG_MS=3000, MSG_FONT=30;
/* the important ones (a boss coming, a steal, someone down or back up, a pest powering up: big(t)) stay up BIG_MS, and
   whatever's next waits until they've had BIG_HOLD (a boss's opening line BOSS_HOLD): nextWait */
const BIG_MS=6000, BIG_HOLD=2600, BOSS_HOLD=3400;
const big=t=>{ if(B) B.bigLog=t; return t; };
const nextWait=ms=>B&&B.log&&B.log===B.bigLog?Math.max(ms,BIG_HOLD-(B.logSeen===B.log?B.logT:0)):ms;
/* a window's words that don't fit its lines (vis): after SCROLL_WAIT they roll up a line at a time to the end, wait, and
   start again (key: what's shown; a new one starts from its top). clip: the window's own lines' room */
const SCROLL_WAIT=2000, SCROLL_LINE=1100;
/* A controller's right stick rolls whatever's rolling by hand (the user, Dec 22): ROLL_V, how far it's pushed (-1 up to 1 down: gpPoll), at twice
   the list's own speed just past its middle and ROLL_FAST times it all the way; let go, the list stays put for ROLL_REST and then goes on by
   itself from there. S: the list's own record; t: where its clock is; run: how long its roll lasts. Returns where the clock should be */
let ROLL_V=0; const ROLL_FAST=6, ROLL_REST=3500;
function rollHand(S,t,run,dt){
  const v=ROLL_V; if(v){ S.rest=ROLL_REST; const p=Math.abs(v); return clamp(clamp(t,SCROLL_WAIT,SCROLL_WAIT+run)+Math.sign(v)*(2+(ROLL_FAST-2)*p*p)*dt,SCROLL_WAIT,SCROLL_WAIT+run); }
  if(S.rest>0){ S.rest-=dt; return t-dt; } return t; }
function rollLines(slot,key,lines,vis,x,y,w,lh,draw,dt){
  if(lines.length<=vis){ lines.forEach((ln,i)=>draw(ln,y+i*lh)); return; }
  const R=B.roll||(B.roll={}), S=R[slot]&&R[slot].key===key?R[slot]:(R[slot]={key,t:0}); S.t+=dt;
  const n=lines.length-vis, span=SCROLL_WAIT*2+n*SCROLL_LINE; S.t=rollHand(S,S.t,n*SCROLL_LINE,dt); if(S.t>=span) S.t=0;
  const k=clamp((S.t-SCROLL_WAIT)/SCROLL_LINE,0,n), i0=Math.floor(k), f=k-i0, e=i0+f*f*(3-2*f);
  clipTo(m,x,y-lh+2,w,lh*vis+3); m.globalAlpha=Math.min(1,0.15+S.t/250,(span-S.t)/250+0.15);
  lines.forEach((ln,i)=>{ if(i>e-1&&i<e+vis) draw(ln,y+(i-e)*lh); });
  m.globalAlpha=1; unclip(m);
}
const msgLines=W=>wrapLines(B.log||"",MSG_FONT,W.msg.w-24).slice(0,2);
const msgWin=W=>{ const h=msgLines(W).length>1?62:W.msg.h; return {...W.msg,h,...(pawArtOn()?{y:W.cmd.y-h-16}:{})}; };      /* (over a painting it goes to the foot: 128-story-scenes.js) */
/* with more than three in the party, its rows shrink to fit (one line each) */
const partyRow=()=>WIDE?Math.min(PARTY_ROW,Math.floor((WIDE_STRIP-6)/B.party.length)):B.party.length>3?16:PARTY_ROW;
/* The top windows sit at the top of the scene and the bottom ones at its bottom edge,
   so on tall screens the fight fills the space (above the deck on touch screens). */
function battleWins(){
  const t=BAND_TOP(), dn=BAND_BOT()-LH, s=(r,d)=>({x:r.x,y:r.y+d,w:r.w,h:r.h}), W={dn};
  for(const k in BWIN) W[k]=s(BWIN[k],k==='msg'||k==='foe'?t:dn);
  W.k=W.party.w/210;                               /* (the party's columns, spread over a wider window) */
  return W;
}
const cmdTop=W=>W.cmd.y+6;
/* what drifts across each season's battles */
const BACKDROP={spring:{drift:'petal'},summer:{drift:null},fall:{drift:'leaf'},winter:{drift:'snow'}};
/* Every window in the game: a smooth gradient from light blue at the top to deep blue at
   the bottom, a white rim and a dark outline, a little see-through (WIN_GLASS; `glass`
   overrides it, e.g. the clock). Words on windows use WIN_TXT's colours, drawn with TS. */
const WIN_GLASS=0.85;
function rpgWin(r,glass){
  const {x,y,w,h}=r, a=b.globalAlpha, rad=Math.min(5.5,h/2-1);
  b.globalAlpha=a*(glass===undefined?WIN_GLASS:glass);
  const g=b.createLinearGradient(0,y,0,y+h); g.addColorStop(0,'#6a88dc'); g.addColorStop(0.45,'#33489e'); g.addColorStop(1,'#10164a');
  b.fillStyle=g; b.beginPath(); b.roundRect(x+1,y+1,w-2,h-2,rad); b.fill();
  b.globalAlpha=a; b.lineWidth=2; b.strokeStyle='#e6eaf6'; b.beginPath(); b.roundRect(x+1,y+1,w-2,h-2,rad); b.stroke();
  b.lineWidth=1; b.strokeStyle='#0a0f2a'; b.beginPath(); b.roundRect(x-0.5,y-0.5,w+1,h+1,rad+1); b.stroke();
}
/* the colours of words on windows: titles and names, body text, quieter notes, hints and
   things you can't have, prices and highlights, good news, bad news, MP */
const WIN_TXT={title:'#f4f6ff',body:'#c8d4ff',note:'#aab6e8',dim:'#8a94c4',off:'#7c84b0',gold:'#ffe08a',good:'#b8f0a0',bad:'#ff9a8a',mp:'#a8d8ff'};
/* a gauge in a window: dark track, bright fill with a highlight */
function gauge(x,y,w,h,v,max,col,hi){
  b.fillStyle='#0a0f2a'; b.beginPath(); b.roundRect(x-1,y-1,w+2,h+2,(h+2)/2); b.fill();
  b.fillStyle='#262c5c'; b.beginPath(); b.roundRect(x,y,w,h,h/2); b.fill();
  const f=Math.max(0,Math.round(w*clamp(v/max,0,1)));
  if(f>0){ b.fillStyle=col; b.beginPath(); b.roundRect(x,y,f,h,h/2); b.fill();
    b.fillStyle=hi; b.fillRect(x+h/2,y+1,Math.max(0,f-h),Math.max(1,h/3)); }
}
/* the highlighted row in a window: a soft blue bar and the flute cursor */
function winCursor(x,y,w,h){
  b.fillStyle='rgba(150,180,255,.28)'; b.beginPath(); b.roundRect(x,y,w,h,4); b.fill();
  fluteCursor(x+26,y+h/2);
}
/* text with a dark shadow, for the blue windows and the scene */
function TS(t,x,y,size,col,align,bold){ T(t,x+0.8,y+0.8,size,'#0a0f2a',align,bold); T(t,x,y,size,col,align,bold); }
/* text with a full dark outline (damage numbers, the victory banner) */
function TO(t,x,y,size,col,align,bold,w){ const o=w||1.2;
  for(const [dx,dy] of [[-o,0],[o,0],[0,-o],[0,o],[-o,-o],[o,o],[-o,o],[o,-o]]) T(t,x+dx,y+dy,size,'#1a1430',align,bold);
  T(t,x,y,size,col,align,bold); }
/* The season's painted backdrop (backdrops/<season>; on the mountain its own,
   backdrops/mountain_<season>), placed so where its ground begins (BACK_HORIZON, a share of
   its height) lines up with HORIZON, and big enough to cover the whole scene (black until
   it loads; it's made ready ahead, see prebakeBattle). */
const BACK_HORIZON={spring:0.60,summer:0.60,fall:0.60,winter:0.60,
  mountain_spring:0.60,mountain_summer:0.60,mountain_fall:0.60,mountain_winter:0.60,
  forest_spring:0.55, forest_summer:0.56, forest_fall:0.56, forest_winter:0.56, deepwoods_spring:0.60, deepwoods_summer:0.60, deepwoods_fall:0.60, deepwoods_winter:0.60, beach_spring:0.56, beach_winter:0.56,
  trail_spring:0.58, trail_summer:0.58, trail_fall:0.58, trail_winter:0.58,
  sea_summer:0.47, swamp_spring:0.47, cove_spring:0.61, backlane_spring:0.47, backlane_summer:0.53, backlane_fall:0.53, backlane_winter:0.53, seacave_spring:0.66, grotto_spring:0.58, den_spring:0.54, graveyard_spooky:0.50}, BACK_IMG={};      /* (Dec 21: the new places' own) */
/* The garden's, mountain's and (Dec 25) the woods', lane's and sea cave's (all pieces of the wide paintings) and every one on a wide screen stop that many scene px
   short of the band's bottom, behind the command windows, so more of the painting shows; a mirrored copy of its last stretch
   fills the rest (drawBackPic). WIDE_BACK: a wide painting's own horizon (f), how much closer than it must be (z), and where
   it's cut when it's wider than the screen (x: 0 keeps its left edge, 1 its right): the beach's sand, not its sea. */
const BACK_TAIL=s=>WIDE?88:/^((mountain_)?(spring|summer|fall|winter)|(forest|deepwoods|backlane)_(summer|fall|winter)|seacave_spring|grotto_spring|nest_spring)$/.test(s)?118:0;
const WIDE_BACK={beach_spring:{f:0.6,z:1.2,x:0}, trail_spring:{f:0.62}, trail_summer:{f:0.62}, trail_fall:{f:0.62}, trail_winter:{f:0.62},
  sea_summer:{f:0.66,x:0,z:1.06}, swamp_spring:{f:0.58}, cove_spring:{f:0.67}, backlane_spring:{f:0.52}, den_spring:{f:0.58}, graveyard_spooky:{f:0.58}, beach_winter:{f:0.58}, forest_spring:{f:0.56}, forest_summer:{f:0.56}, forest_fall:{f:0.56}, forest_winter:{f:0.56}, deepwoods_spring:{f:0.58}, deepwoods_summer:{f:0.58}, deepwoods_fall:{f:0.58}, deepwoods_winter:{f:0.58}, backlane_summer:{f:0.53}, backlane_fall:{f:0.53}, backlane_winter:{f:0.53}, seacave_spring:{f:0.67}, grotto_spring:{f:0.6}};
function drawBackPic(c,im,x,y,w,h,bot){
  const gap=bot-(y+h); if(gap<=0){ c.drawImage(im,x,y,w,h); return; }
  const g1=gap+1, k=Math.min(1,g1/h)*im.naturalHeight;         /* (the picture's last rows, upside down, and a little way in under it, so no line shows where they meet) */
  c.save(); c.translate(0,2*(y+h)-1); c.scale(1,-1);
  c.drawImage(im,0,im.naturalHeight-k,im.naturalWidth,k,x,y+h-g1,w,g1); c.restore();
  c.drawImage(im,x,y,w,h);
  /* (and a soft shade down over it, for when the windows aren't there to cover it) */
  const g=c.createLinearGradient(0,bot-gap*1.4,0,bot); g.addColorStop(0,'rgba(8,12,28,0)'); g.addColorStop(0.35,'rgba(8,12,28,.3)'); g.addColorStop(1,'rgba(8,12,28,.72)');
  c.fillStyle=g; c.fillRect(x,bot-gap*1.4,w,gap*1.4);
}
/* (a place's own for the season, else its own spring's, else any of its own: the beach's, the
   trail's, the forests'; the Deep Forest and Deeper Woods else the mountain's; else the garden's) */
const backdropKey=()=>{ if(B&&B.back) return B.back;      /* (a fight with a backdrop of its own: the Onighee's cavern, 72-onighee.js) */
  const s=season(), has=k=>typeof BACKDROPS!=='undefined'&&BACKDROPS.includes(k), a=G.area; if(typeof dungBack==='function'&&dungBack()&&has(dungBack())) return dungBack(); if(seaFight()&&has('sea_summer')) return 'sea_summer';      /* (the party on the dock's end, the pests in the water) */
  if(a&&a!=='garden'){ if(has(a+'_'+s)) return a+'_'+s; if(a==='deepwoods'&&has('forest_'+s)) return 'forest_'+s; if(has(a+'_spring')) return a+'_spring';
    const any=typeof BACKDROPS!=='undefined'&&BACKDROPS.find(k=>k.startsWith(a+'_')); if(any) return any; }
  if(a==='deepwoods'&&has('forest_spring')) return 'forest_spring';
  return (a==='mountain'||a==='forest'||a==='deepwoods')&&has('mountain_'+s)?'mountain_'+s:s; };
const hasBackdrop=()=>typeof BACKDROPS!=='undefined'&&BACKDROPS.includes(backdropKey());
/* Everything a battle draws that's slow the first time, done ahead (when the game starts
   and each new day), so a fight opens without a stall: the sprite sheets decoded, each
   friend's ground line for every spot they could stand in (memberLine), and the HD
   backdrops (hdPrebake). The first fight used to freeze for a quarter of a second. */
function prebakeBattle(){
  hdPrebake(); partyImg(); if(typeof styleWarm==='function') styleWarm();     /* (her outfit's battle pictures: 36-style.js) */
  if(typeof EFFECT_STILLS!=='undefined') Object.keys(EFFECT_STILLS).forEach(stillImg);   /* (the pictures a darkness can show) */
  /* (every effect sheet a move plays, fetched so it's on hand; each fight unpacks its own: loadBattleSheets) */
  if(!PREFETCHED.size) usedSheets().forEach(k=>{ PREFETCHED.add(k); fetch(EFFECTS[k].file).catch(()=>{}); });
  if(typeof PARTY_PORTRAITS!=='undefined') PARTY_PORTRAITS.forEach(portraitImg);        /* (every portrait, expressions too, for talk) */
  if(typeof PARTY_SLEEPING!=='undefined') PARTY_SLEEPING.forEach(sleepingImg);        /* (friends curled up asleep at home: 20-friends.js) */
  fishArtReady(); fishImg(); rhythmArt(); rhythmPic('vine'); rhythmPic('flute'); postImg(); rhythmPic('stamp');   /* (fishing's and the rhythm game's pictures, loading early too) */
  const sheets=[IMG_PARTY,typeof kaitPartyImg==='function'?kaitPartyImg():null,koSheet(),koKait(),IMG_EN,IMG_BATL,IMG_POSE,IMG_PT].concat(kaitRed()?[RED_IMG.party,RED_IMG.batl,RED_IMG.pose,RED_IMG.pt]:[]).filter(Boolean);   /* (her Red Flannel's, while she wears it) */
  Promise.all(sheets.map(im=>im.decode?im.decode().catch(()=>{}):null)).then(()=>{
    /* (drawn once, tiny, into the canvases a battle draws them into, so they're uploaded
       and ready there too) */
    /* (a corner at full size: drawn shrunk, the browser decodes a small copy instead) */
    [SHADE_CV.c,FLASH_CV.c,b,probeC].forEach(c=>sheets.forEach(im=>{ try{ if(im.naturalWidth) c.drawImage(im,0,0,8,8,0,0,8,8); }catch(e){} }));
    SHADE_CV.box=FLASH_CV.box=null;      /* (the next shape clears the whole of each) */
    if(assetsReady<5) return;
    allMembers().forEach(id=>PARTY_SPOTS.forEach(([,y])=>memberLine(id,depthScale(y)*(MEMBER_SIZE[id]||1))));
    pestPool().forEach(sp=>{ groundLine(c=>drawEnemyArt(c,sp,0,0,1)); enemySheet(sp); foeLine(sp,1); });        /* (the pests' sheet, ready for reading too) */
    /* and a shadow, a flyer's shadow and a flash drawn once, faintly (the next frame covers
       them): the browser readies its way of drawing them, which took 40 ms the first time */
    const st=c=>drawStance(c,'kaitlyn',0,0);
    castShadow(st,180,240,0,0.01,[0,0.05]); castShadow(st,180,240,20,0.01); flashOver(st,180,240,0.01); });
}
/* a backdrop's picture (loading it the first time it's asked for) */
function backImgFor(s){
  const k='backdrop_'+s+(hasWidePic('backdrop_'+s)?'_wide':'');       /* (its wide painting, on a wide screen) */
  if(!BACK_IMG[k]) BACK_IMG[k]=fetchImg('assets/scenes/'+k+'.jpg');
  return BACK_IMG[k];
}
function backdropImg(){
  if(!hasBackdrop()) return null; const im=backImgFor(backdropKey());
  return im.complete&&im.naturalWidth?im:null;
}
/* where backdrop s's picture goes for the band T0..T1: covering it, its ground line
   (BACK_HORIZON) on HORIZON. [x,y,w,h] in scene px. */
function backPlace(im,s,T0,T1){
  const D=hasWidePic('backdrop_'+s)&&WIDE_BACK[s]||{}, f=D.f||BACK_HORIZON[s]||0.5, r=im.naturalWidth/im.naturalHeight;
  const h=Math.max((T1-BACK_TAIL(s)-HORIZON)/(1-f),(HORIZON-T0)/f,SCR_W/r)*(D.z||1), w=h*r;
  return [FX0()-(w-SCR_W)*(D.x===undefined?0.5:D.x),HORIZON-f*h,w,h];
}
/* part 'life': only what drifts across it (its picture's been drawn already, in layers: 122-back-layers.js) */
function drawBattleBackdrop(dt,part){
  const P=BACKDROP[season()]||BACKDROP.spring, T0=BAND_TOP(), T1=BAND_BOT(), im=backdropImg();
  if(part==='life'){}
  else if(im){
    const [x,y,w,h]=backPlace(im,backdropKey(),T0,T1);
    b.save(); b.imageSmoothingEnabled=true;
    { const z=1+12/SCR_W; b.translate(LW/2,HORIZON); b.scale(z,z); b.translate(-LW/2,-HORIZON); }      /* (a little over the edges, as the camera drifts) */
    /* with depth of field and bloom (Settings > Special Effects; made ahead, hdPrebake) */
    if(GFX.dof||GFX.bloom) b.drawImage(hdBackdrop(im,x,y,w,h,T0,T1),FX0(),T0,SCR_W,T1-T0);
    else drawBackPic(b,im,x,y,w,h,T1); b.restore();
  } else { b.fillStyle='#000'; b.fillRect(FX0(),T0,SCR_W,T1-T0); }      /* its painting is still loading */
  backdropLife(P,T0,T1,dt);
}
/* over the backdrop: drifting petals/leaves/snow, the hour */
function backdropLife(P,T0,T1,dt){
  /* petals, leaves or snow drifting across (not underground) */
  if(P.drift&&!(PLACES[G.area]&&PLACES[G.area].cave)&&placeMapKey(G.area)!=='graveyard_spooky'){
    if(!B.amb) B.amb=[];
    if(B.amb.length<18*SCR_W/LW&&Math.random()<dt/260*SCR_W/LW) B.amb.push({x:rnd(FX0()-20,FX1()),y:T0-6,vx:rnd(0.004,0.02),vy:rnd(0.012,0.03),
      a:rnd(0,6.3),t:0});
    const col=P.drift==='snow'?'#ffffff':P.drift==='leaf'?'#d8642a':'#f6b8d0';
    B.amb.forEach(p=>{ p.t+=dt; p.x+=p.vx*dt+Math.sin((p.t+p.a*300)/500)*0.12; p.y+=p.vy*dt;
      b.fillStyle=col; b.globalAlpha=.85; b.beginPath();
      if(P.drift==='snow') b.arc(p.x,p.y,1.4,0,7); else b.ellipse(p.x,p.y,2.6,1.4,p.t/300+p.a,0,7);
      b.fill(); b.globalAlpha=1; });
    B.amb=B.amb.filter(p=>p.y<T1+6);
  }
  /* (the colour of the hour goes over the whole scene, fighters and all: tintBand, in drawBattle) */
}
/* ---------- the pest's attack effects ----------
   fx (PESTS skills) drawn from the pest to each target over the attack's k (0..1);
   contact is a little past halfway. */
function drawFoeFx(fx,k,targets){
  const from={x:EX-24,y:EY+18};
  const T=(targets||[]).map(id=>{ const s=slotOf(id); return {x:s.x+8*s.s,y:s.y-62*s.s}; });
  const hit=clamp((k-0.45)/0.4,0,1), on=k>0.45&&k<0.9;
  const along=(t,arc)=>T.map(p=>({x:from.x+(p.x-from.x)*t,y:from.y+(p.y-from.y)*t-Math.sin(t*Math.PI)*arc}));
  /* FX2: slashes, sparks, venom and wisps glow; thrown things (and the swarm) stay solid */
  const soft=FX2&&!['ball','trash','paper','steal','buzz'].includes(fx);
  const dot=(x,y,r,col,a)=>{ b.globalAlpha=a===undefined?1:a; b.fillStyle=col; b.beginPath(); b.arc(x,y,r,0,7); b.fill(); b.globalAlpha=1;
    if(soft) glowAt(x,y,r*3,col,(a===undefined?1:a)*0.5); };
  const line=(x1,y1,x2,y2,col,w,a)=>{ b.globalAlpha=a===undefined?1:a; b.strokeStyle=col; b.lineWidth=w;
    b.beginPath(); b.moveTo(x1,y1); b.lineTo(x2,y2); b.stroke(); b.globalAlpha=1;
    if(soft) glowPath([[x1,y1],[x2,y2]],col,w*0.8,(a===undefined?1:a)*0.5); };
  if(['bash','pinch','bite','peck','claw','dive'].includes(fx)){
    /* slashes, bite marks or an impact star where it lands (FX2: the hit marks, drawMarks) */
    if(on&&!FX2) T.forEach(p=>{ const a=1-hit;
      if(fx==='claw') for(let i=0;i<3;i++) line(p.x-14+i*8,p.y-16,p.x-2+i*8,p.y+14,'#ffffff',2.5,a);
      else if(fx==='bite'||fx==='pinch'){ for(let i=0;i<4;i++){ dot(p.x-9+i*6,p.y-8+hit*6,2.2,'#ffffff',a); dot(p.x-9+i*6,p.y+8-hit*6,2.2,'#ffffff',a); } }
      else { for(let i=0;i<8;i++){ const an=i*0.785, r=6+hit*16; line(p.x+Math.cos(an)*r*0.4,p.y+Math.sin(an)*r*0.4,p.x+Math.cos(an)*r,p.y+Math.sin(an)*r,i%2?'#ffe08a':'#ffffff',2,a); } } });
    if(fx==='dive'&&k<0.5) for(let i=0;i<5;i++) line(EX+20+i*6,EY-20+i*9,EX+50+i*6,EY-50+i*9,'#ffffff',1.5,0.6);
  } else if(fx==='sting'||fx==='spines'){
    /* needles fly in, then a puff of venom */
    if(k<0.55) along(k/0.55,8).forEach(p=>{ for(let i=0;i<(fx==='spines'?4:1);i++) line(p.x+i*5,p.y+i*3-4,p.x+i*5+9,p.y+i*3-6,'#3a2a1a',2); });
    else if(on) T.forEach(p=>{ for(let i=0;i<7;i++) dot(p.x+Math.cos(i)*hit*16,p.y+Math.sin(i*1.7)*hit*12,2.5,'#b06ae0',1-hit); });
  } else if(fx==='ball'||fx==='trash'||fx==='paper'){
    /* something lobbed at them: dung balls, trash, citations */
    if(k<0.55) along(k/0.55,fx==='paper'?20:60).forEach((p,i)=>{
      if(fx==='paper'){ b.save(); b.translate(p.x,p.y); b.rotate(k*12+i); b.fillStyle='#ffffff'; b.fillRect(-6,-8,12,16);
        b.fillStyle='#8a94c4'; for(let j=0;j<4;j++) b.fillRect(-4,-5+j*3.5,8,1); b.restore(); }
      else { dot(p.x,p.y,fx==='ball'?7:6,fx==='ball'?'#6a4a22':'#8a8f96'); if(fx==='trash') dot(p.x+3,p.y-3,3,'#c4c9d0'); } });
    else if(on) T.forEach(p=>{ for(let i=0;i<9;i++){ const an=i*0.7; dot(p.x+Math.cos(an)*hit*20,p.y+Math.sin(an)*hit*14,3,fx==='ball'?'#7a5a2a':fx==='paper'?'#ffffff':'#9aa0a8',1-hit); } });
  } else if(fx==='buzz'){
    /* a swarm all over them */
    T.forEach(p=>{ for(let i=0;i<10;i++){ const an=G.t/90+i*0.63; dot(p.x+Math.cos(an*1.3)*18*Math.min(1,k*2),p.y+Math.sin(an)*14*Math.min(1,k*2),1.8,'#2a2a1a',0.9); dot(p.x+Math.cos(an*1.3)*18*Math.min(1,k*2)+1,p.y+Math.sin(an)*14*Math.min(1,k*2),1.2,'#f0c03a',0.9); } });
  } else if(fx==='caw'||fx==='megaphone'){
    /* sound waves rolling from the pest over them */
    for(let i=0;i<4;i++){ const q=clamp(k*1.6-i*0.18,0,1); if(q<=0||q>=1) continue;
      if(FX2){ const P=[]; for(let j=0;j<=16;j++){ const a=Math.PI*(0.75+0.5*j/16); P.push([from.x+20+Math.cos(a)*q*220,from.y+Math.sin(a)*q*220]); }
        glowPath(P,fx==='caw'?'#8a7ad8':'#ffd24a',2.4,(1-q)*0.9); continue; }
      b.globalAlpha=(1-q)*0.8; b.strokeStyle=fx==='caw'?'#2a2a4a':'#ffd24a'; b.lineWidth=3;
      b.beginPath(); b.arc(from.x+20,from.y,q*220,Math.PI*0.75,Math.PI*1.25); b.stroke(); }
    b.globalAlpha=1;
  } else if(['boo','wail','gloom','curse','chill'].includes(fx)){
    /* ghostly wisps around them (and the drain back to the pest) */
    const col=fx==='chill'?'#bfe8ff':fx==='curse'?'#a05ad8':'#8a7ad8';
    if(fx==='wail'){ b.globalAlpha=Math.sin(k*Math.PI)*0.25; px(b,FX0(),BAND_TOP(),SCR_W,BAND_BOT()-BAND_TOP(),'#2a1a4a'); b.globalAlpha=1; }
    (fx==='gloom'?[{x:EX,y:EY}]:T).forEach(p=>{ for(let i=0;i<7;i++){ const an=G.t/220+i*0.9, r=10+Math.sin(G.t/150+i)*6+(1-Math.min(1,k*2))*20;
      dot(p.x+Math.cos(an)*r,p.y+Math.sin(an)*r*0.7,fx==='chill'?2:3,col,Math.sin(k*Math.PI)*0.85); } });
    if(fx==='chill'&&k>0.6) T.forEach(p=>{ const q=(k-0.6)/0.4; for(let i=0;i<4;i++) dot(p.x+(from.x-p.x)*q+Math.sin(i+k*9)*6,p.y+(from.y-p.y)*q+i*3,2,'#8fe07a',1-q*0.5); });
  } else if(fx==='hearts'){
    along(Math.min(1,k*1.3),30).forEach((p,i)=>{ for(let j=0;j<3;j++){ const x=p.x+j*9-9, y=p.y+Math.sin(G.t/120+j)*4;
      if(FX2) glowAt(x,y+2,9,'#ff8ab8',0.7);
      b.fillStyle='#ff8ab8'; b.beginPath(); b.arc(x-2,y,2.6,0,7); b.arc(x+2,y,2.6,0,7); b.fill();
      b.beginPath(); b.moveTo(x-4.6,y+1); b.lineTo(x,y+6); b.lineTo(x+4.6,y+1); b.fill(); } });
  } else if(fx==='zoom'){
    for(let i=0;i<8;i++){ const y=200+i*16, x=FX1()-(k*1.4%1)*SCR_W*1.2+i*14; line(x,y,x+46,y,'#ffffff',2,0.6); }
  } else if(fx==='shell'){
    b.globalAlpha=Math.sin(k*Math.PI)*0.5; b.fillStyle='#c8ccd8'; b.beginPath(); b.ellipse(EX,EY+20,46,44,0,Math.PI,0); b.fill(); b.globalAlpha=1;
    if(FX2){ const P=[]; for(let j=0;j<=20;j++){ const a=Math.PI+Math.PI*j/20; P.push([EX+Math.cos(a)*46,EY+20+Math.sin(a)*44]); }
      glowPath(P,'#bfe0ff',2,Math.sin(k*Math.PI)*0.8); glowAt(EX-14,EY-6,10,'#ffffff',Math.sin(k*Math.PI)*0.5); }
  } else if(fx==='snack'){
    for(let i=0;i<8;i++) dot(EX+Math.cos(i*0.8+k*6)*30,EY+20-k*40+Math.sin(i)*8,2.5,i%2?'#8fe07a':'#ffe08a',1-k);
  } else if(fx==='steal'){
    if(k>0.5) T.forEach(p=>{ const q=(k-0.5)/0.5; for(let i=0;i<3;i++){ const x=p.x+(from.x-p.x)*q+i*6, y=p.y+(from.y-p.y)*q-Math.sin(q*Math.PI)*30+i*4;
      dot(x,y,3.6,'#a8781e'); dot(x,y,2.6,'#ffd24a'); } });
  }
}
/* Troubles as little round icons by each fighter's back (the party faces right, the pests
   left), one under another; a tap on them tells what each one does. Also a pest that's
   guarding or charging, and a member braced by Meditate. */
const ICON_COL={guard:'#3a8a5a',charge:'#d84a3a',regen:'#4aa84a',ouro:'#8a6ad0',prowl:'#3a3a68',soul:'#b8862e'}, ICON_ALPHA=0.6;
function foeIcons(f){ const F=f.st;
  return ['venom','poison','burn','blind','scared','bound','weak','sleep','hush','confuse','guard','charge'].filter(k=>!!F[k]); }
function memberIcons(id){ const S=B.st[id]||{};
  return Object.keys(STATUS).filter(k=>S[k]>0).concat(B.guard[id]?['guard']:[],B.charged[id]?['charge']:[],B.regen[id]&&B.regen[id].n>0?['regen']:[],
    B.ouro&&B.ouro[id]?['ouro']:[],B.prowl&&B.prowl[id]?['prowl']:[],B.soul&&B.soul.by===id?['soul']:[]); }
function statusIcon(x,y,k,c){ c=c||b;
  const r=3.9, col=ICON_COL[k]||(STATUS[k]&&STATUS[k].col)||'#888';
  c.fillStyle='#0a0f2a'; c.beginPath(); c.arc(x,y,r+0.8,0,7); c.fill();
  c.fillStyle=col; c.beginPath(); c.arc(x,y,r,0,7); c.fill();
  c.fillStyle='#ffffff'; c.strokeStyle='#ffffff'; c.lineWidth=0.9; c.lineCap='round'; c.lineJoin='round';
  c.beginPath();
  if(k==='venom'){       /* a little skull and crossbones */
    c.lineWidth=0.7; c.moveTo(x-2.3,y-0.3); c.lineTo(x+2.3,y+2.5); c.moveTo(x+2.3,y-0.3); c.lineTo(x-2.3,y+2.5); c.stroke();
    [[-2.3,-0.3],[2.3,-0.3],[-2.3,2.5],[2.3,2.5]].forEach(([dx,dy])=>{ c.beginPath(); c.arc(x+dx,y+dy,0.55,0,7); c.fill(); });
    c.beginPath(); c.arc(x,y-1.1,1.75,0,7); c.fill(); c.fillRect(x-0.95,y+0.1,1.9,1.0);
    c.fillStyle=STATUS.venom.col; c.fillRect(x-1.0,y-1.45,0.75,0.75); c.fillRect(x+0.25,y-1.45,0.75,0.75); }
  else if(k==='poison'){ c.moveTo(x,y-2.6); c.quadraticCurveTo(x+2.1,y+0.2,x+1.6,y+1.2); c.arc(x,y+1,1.65,0.1,Math.PI-0.1); c.quadraticCurveTo(x-2.1,y+0.2,x,y-2.6); c.fill(); }
  else if(k==='blind'){ c.ellipse(x,y,2.5,1.4,0,0,7); c.stroke(); c.beginPath(); c.moveTo(x-2.2,y+2); c.lineTo(x+2.2,y-2); c.stroke(); }
  else if(k==='sleep'){ c.moveTo(x-1.6,y-1.7); c.lineTo(x+1.6,y-1.7); c.lineTo(x-1.6,y+1.7); c.lineTo(x+1.6,y+1.7); c.stroke(); }
  else if(k==='weak'){ c.moveTo(x,y-2.3); c.lineTo(x,y+1.8); c.moveTo(x-1.7,y+0.2); c.lineTo(x,y+2.1); c.lineTo(x+1.7,y+0.2); c.stroke(); }
  else if(k==='scared'){ c.moveTo(x,y-2.3); c.lineTo(x,y+0.6); c.stroke(); c.beginPath(); c.arc(x,y+2,0.6,0,7); c.fill(); }
  else if(k==='bound'){ c.arc(x-0.9,y,1.5,0,7); c.stroke(); c.beginPath(); c.arc(x+0.9,y,1.5,0,7); c.stroke(); }
  else if(k==='confuse'){ c.arc(x,y-0.9,1.4,Math.PI*1.05,Math.PI*2.35); c.lineTo(x,y+0.9); c.stroke(); c.beginPath(); c.arc(x,y+2.2,0.55,0,7); c.fill(); }
  else if(k==='hush'){ c.arc(x-0.7,y+1.4,1.05,0,7); c.fill(); c.beginPath(); c.moveTo(x+0.3,y+1.3); c.lineTo(x+0.3,y-2.3); c.lineTo(x+1.6,y-1.6); c.stroke();
    c.beginPath(); c.moveTo(x-2.4,y+2.4); c.lineTo(x+2.4,y-2.4); c.stroke(); }
  else if(k==='guard'){ c.moveTo(x-2,y-2); c.lineTo(x+2,y-2); c.lineTo(x+2,y); c.quadraticCurveTo(x+1.6,y+1.8,x,y+2.5); c.quadraticCurveTo(x-1.6,y+1.8,x-2,y); c.closePath(); c.fill(); }
  else if(k==='burn'){ c.moveTo(x,y-2.8); c.quadraticCurveTo(x+2.4,y-0.4,x+1.9,y+1.2); c.arc(x,y+1,1.9,0.1,Math.PI-0.1); c.quadraticCurveTo(x-2,y-0.2,x-0.6,y-0.9); c.quadraticCurveTo(x-0.5,y-2,x,y-2.8); c.fill(); }
  else if(k==='ouro'){ c.lineWidth=1.1; c.arc(x,y,2,-0.5,Math.PI*1.65); c.stroke(); c.beginPath(); c.arc(x+1.75,y-0.95,0.85,0,7); c.fill(); }      /* (a snake with its tail in its mouth) */
  else if(k==='prowl'){ c.arc(x,y,2.4,-0.9,Math.PI*0.95); c.quadraticCurveTo(x+0.6,y+0.4,x+1.5,y-1.9); c.fill(); }      /* (a sliver of moon) */
  else if(k==='soul'){ c.arc(x,y+0.9,2.5,Math.PI,0); c.closePath(); c.fill(); c.fillRect(x-1.8,y+1.3,0.9,1); c.fillRect(x+0.9,y+1.3,0.9,1); }      /* (a little shell) */
  else if(k==='regen'){ c.moveTo(x,y-2.3); c.lineTo(x,y+2.3); c.moveTo(x-2.3,y); c.lineTo(x+2.3,y); c.stroke(); }
  else if(k==='charge'){ c.moveTo(x+0.6,y-2.6); c.lineTo(x-1.4,y+0.3); c.lineTo(x+0.2,y+0.3); c.lineTo(x-0.6,y+2.6); c.lineTo(x+1.4,y-0.4); c.lineTo(x-0.2,y-0.4); c.closePath(); c.fill(); }
  c.lineCap='butt'; c.lineJoin='miter';
}
/* each icon drawn once, whole, into a little picture (ICON_PIC), so it can be laid over the
   scene see-through all at once (drawn piece by piece at ICON_ALPHA, its layers added up to
   nearly solid) */
const ICON_PIC={}, ICON_PX=36, ICON_BOX=10;
function iconPic(k){
  if(ICON_PIC[k]) return ICON_PIC[k];
  const cv=document.createElement('canvas'); cv.width=cv.height=ICON_PX; const c=cv.getContext('2d');
  c.scale(ICON_PX/ICON_BOX,ICON_PX/ICON_BOX); statusIcon(ICON_BOX/2,ICON_BOX/2,k,c);
  return ICON_PIC[k]=cv;
}
/* (only while the moves are being picked: in the middle of the action they'd be in the way) */
function drawStatusTags(){
  const column=(x,y,list)=>{ b.globalAlpha=ICON_ALPHA; b.imageSmoothingEnabled=true;
    list.forEach((k,i)=>b.drawImage(iconPic(k),x-ICON_BOX/2,y+i*9.5-ICON_BOX/2,ICON_BOX,ICON_BOX)); b.globalAlpha=1; };
  if(B.over==='win'||B.turn!=='player'||WIDE) return;                 /* (on a wide screen everyone's are by their names: nameIcons, drawFoesWindow. The user, Dec 30) */
  /* (the party's are only by their names since Dec 30, the user's: nameIcons. A pest's name isn't on the screen, so theirs stay beside them) */
  if(!B.over) liveFoes().forEach(f=>{ const L=foeIcons(f), r=foeBox(f); if(L.length) column(r.x+r.w+1,r.y+r.h*0.3,L); });
}
/* their troubles again by their name in the party's window, before the HP (the user, Dec 29), all through the round: as many as fit side by
   side, closer together when there are more */
function nameIcons(m,W,y,PR,compact){ const L=standing(m)?memberIcons(m):[]; if(!L.length) return;
  const q=W.k, up=WIDE?(PR-16)/2:0, S=compact?(WIDE?12.5:11):12, x1=W.party.x+(compact?(WIDE?83:81)*q:80*q)-(compact?0:4), x0=W.party.x+9+(compact?TW(PARTY_INFO[m].name,WIDE?21:20,true):TW("Lv."+member(m).lv,17))+4,
    cy=compact?y+6.5+up:y+20.5, step=Math.min(S+0.5,L.length>1?Math.max(3.5,(x1-x0-S)/(L.length-1)):S), a=b.globalAlpha; b.imageSmoothingEnabled=true;
  L.forEach((k,i)=>b.drawImage(iconPic(k),x0+i*step,cy-S/2,S,S)); b.globalAlpha=a; }
/* what a tap on someone shows: who they are, how they're doing, and what each of their
   troubles does */
const ST_DESC={poison:"loses 7% of max HP every turn",blind:"attacks miss half the time",
  sleep:"can't act (a hit may wake them)",weak:"hits do 40% less damage",scared:"half the time too scared to move",
  bound:"held fast: loses a turn",gulped:"in a pelican's pouch: loses a turn",guard:"braced: hits on it are halved until its next turn",charge:"its next hit is twice as hard",
  braced:"hits on them are halved until their next turn", charged:"their next hit is twice as hard",
  hush:"can't use songs or skills",burn:"burning every turn",confuse:"half the time hits a teammate or themself instead"};
function inspectInfo(x){
  const out={lines:[]}, add=(t,col,size,bold)=>out.lines.push({t,col:col||'#c8d4ff',size:size||17,bold});
  const trouble=(name,col,what,left)=>add("• "+name+": "+what+(left?" ("+left+" turn"+(left===1?"":"s")+" left)":"")+".",col,17);
  if(typeof x==='object'){ const f=x, P=PESTS[f.sp], F=f.st;
    out.title=f.name+(f.boss?"  ★":""); out.lv=f.lv; out.col=f.boss?'#ffd870':'#f4f6ff';
    add("HP "+f.hp+" / "+f.maxhp+"    Attack "+Math.round(f.atk)+"    Defense "+Math.round(f.def)+"    Agility "+Math.round(f.agi),'#f4f6ff',17);
    if(P.about) add(P.about,'#c8d4ff',17);
    /* what it may drop or have stolen from it (the same two: PEST_DROPS), ???? until found, as in the Bestiary */
    const D=PEST_DROPS[f.sp], fd=k=>G.lore.found&&G.lore.found[k]?GOODS[k].name:"????";
    if(D) add("Drops & steals: "+fd(D[0])+"   ·   Rare: "+fd(D[1])+(f.stolen?"   (already stolen from)":""),'#ffd0a0',16);
    const S=[];
    if(F.venom) S.push(["Venom",'#8fe0a0',"takes "+F.venom.dmg+" HP every turn",F.venom.n]);
    if(F.poison>0) S.push(["Poison",'#e0b0ff',ST_DESC.poison,F.poison]);
    if(F.burn) S.push(["Burned",'#ffb080',"burns for "+F.burn.dmg+" HP every turn",F.burn.n]);
    if(F.hush>0) S.push(["Hushed",'#b8c4d8',"only its plainest move for now",F.hush]);
    if(F.blind>0) S.push(["Blind",'#c8c8d8',ST_DESC.blind,F.blind]);
    if(F.scared>0) S.push(["Scared",'#c0a8ff',ST_DESC.scared,F.scared]);
    if(F.bound) S.push(["Bound",'#d8b07a',ST_DESC.bound,0]);
    if(F.weak) S.push(["Weak",'#f0b070',ST_DESC.weak,F.weak]);
    if(F.sleep) S.push(["Asleep",'#9ac0ff',ST_DESC.sleep,F.sleep]);
    if(F.confuse>0) S.push(["Confused",'#f0a8e0',ST_DESC.confuse,F.confuse]);
    if(F.guard) S.push(["Guarding",'#8fe0a8',ST_DESC.guard,0]);
    if(F.charge) S.push(["Charged up",'#ff9a8a',ST_DESC.charge,0]);
    if(S.length){ add("Troubles","#ffe08a",18,true); S.forEach(s=>trouble(...s)); } else add("Nothing troubling it.",'#8a94c4',16);
    return out;
  }
  const id=x, I=PARTY_INFO[id], M=member(id), St=B.st[id]||{};
  out.title=I.name; out.lv=M.lv; out.col='#f4f6ff';
  add("HP "+M.hp+" / "+M.maxhp+"    MP "+M.mp+" / "+memberMaxMp(id),'#f4f6ff',17);
  add(["str","agi","def","int","luk"].map(k=>STAT_NAME[k].slice(0,3)+" "+statOf(id,k)).join("   "),'#c8d4ff',16);
  add(I.role,'#aab6e8',16);
  const S=Object.keys(STATUS).filter(k=>St[k]>0).map(k=>[STATUS[k].name,'#e0b0ff',ST_DESC[k],St[k]]);
  if(B.guard[id]) S.push(["Braced",'#8fe0a8',ST_DESC.braced,0]);
  if(B.charged[id]) S.push(["Charged up",'#ff9a8a',ST_DESC.charged,0]);
  if(B.regen[id]&&B.regen[id].n>0) S.push(["Mending",'#8fe07a',"gets "+Math.round(B.regen[id].share*100)+"% of max HP back each turn",B.regen[id].n]);
  if(B.ouro&&B.ouro[id]) S.push(["Ouroboros",'#c8b0ff',"back up at once if she falls, one time",0]);
  if(B.prowl&&B.prowl[id]) S.push(["Prowling",'#a8b0e0',"nothing can hit her until her next turn",0]);
  if(B.sure&&B.sure[id]) S.push(["Ready to pounce",'#ffe08a',"her next blow is sure to be critical",0]);
  teamLasting(id).forEach(q=>S.push(q));
  if(B.soul&&B.soul.n>0&&standing(B.soul.by)) S.push(["Old Soul",'#f0d090',"blows on the party are halved",B.soul.n]);
  if(S.length){ add("Troubles","#ffe08a",18,true); S.forEach(s=>trouble(...s)); } else add("Feeling fine.",'#8a94c4',16);
  return out;
}
const INSPECT={x:14,w:332,pad:12};
/* the inspect window's lines, wrapped, and its height */
function inspectLayout(){
  const I=inspectInfo(B.inspect), rows=[];
  I.lines.forEach(l=>wrapLines(l.t,l.size,INSPECT.w-INSPECT.pad*2).forEach((t,i)=>rows.push({...l,t:i&&l.t.startsWith("•")?"   "+t:t})));
  return {I,rows,h:40+rows.length*15+20};
}
function drawBattle(dt){ drawBattleScene(dt); drawUltBand(); drawCutin(dt); }      /* (a big move's cut-in: 29-camera.js) */
function drawBattleScene(dt){
  if(B.stopT>0){ B.stopT-=dt; dt=0; }          /* FX2 hit-stop: a blow freezes everything for a moment */
  if(B.turn==='player') B.readyT+=dt;
  let k=0;
  if(B.anim){
    /* k: how far its effect has got (a move held for a long voice plays its effect once,
       at the usual speed, from fxFrom; the rest is just the looping pose: fxOn) */
    B.anim.t+=dt; k=clamp((B.anim.t-(B.anim.fxFrom||0))/(B.anim.loopMs||B.anim.dur),0,1); earlySheet();
    if(!B.anim.hit&&(B.anim.hitAt!=null?B.anim.t>=B.anim.hitAt:k>=(B.anim.hitK!=null?B.anim.hitK:0.55))){ B.anim.hit=true;
      if(B.anim.onHit) withFxd(B.anim.dfx,EX,EY,'hit',B.anim.onHit); }
    if(B&&B.anim&&B.anim.slashes) withFxd(B.anim.dfx,EX,EY,'hit',()=>slashTick(B.anim));       /* (a chain's later hits: chainAttack) */
    if(B&&B.anim&&B.anim.team) teamTick(B.anim);               /* (a team attack's hits and the rest of its show) */
    if(B&&B.anim){ const A=B.anim, end=A.t>=A.dur; moveSounds(A,end);    /* (after it lands: a miss has said so) */
      if(end){ B.anim=null; afterAction(); } }
  }
  const fxOn=!B.anim||!B.anim.loopMs||(B.anim.t>=B.anim.fxFrom&&B.anim.t<B.anim.fxFrom+B.anim.loopMs);
  /* the victory poses hold until a press (winSkip), then the results come in */
  if(B.win) B.win.t=B.win.posed?B.win.t+dt:Math.min(B.win.t+dt,POSE_MS-1);
  if(B.prep) B.prep.t+=dt;
  if(B.banner){ B.banner.t-=dt; if(B.banner.t<=0) B.banner=null; }
  if(B.inspect&&typeof B.inspect==='object'&&B.inspect.hp<=0) B.inspect=null;
  /* FX2: the scene (not the windows) shakes after a blow */
  let qx=0,qy=0; if(B.quake){ B.quake.t-=dt; if(B.quake.t<=0) B.quake=null;
    else { const q=B.quake.mag*B.quake.t/B.quake.ms; qx=Math.round(rnd(-1,1)*q); qy=Math.round(rnd(-1,1)*q*0.6); } }
  const CAM=B.camNow=battleCam(dt);              /* (the battle camera: 29-camera.js) */
  b.save(); b.translate(qx,qy);
  camBackdrop(dt,CAM);
  if(CAM.on) camApply(b,CAM,1);
  across(()=>drawRainGround(b,BAND_TOP()+(BAND_BOT()-BAND_TOP())*0.5,BAND_BOT()));   /* (on the ground, under everyone) */
  const ultA=updateUlt(dt); if(ultA>0) drawUltStage(ultA); if(B.anim&&B.anim.team) teamSky(B.anim);      /* (a team attack's own sky: 123-team-attacks.js) */
  const occ=[];                                  /* (how each pest and member was drawn: drawSheetsBehind) */
  /* the pests, back to front: shadow, sprite, and a white flash when hit or about to
     use a special move. One lunges at whoever it attacks (further for a dive, a dash
     for zoomies). */
  const A=B.anim&&B.anim.kind==='enemy'?B.anim:null;
  B.foes.slice().sort((a,z)=>foeSpot(a).y-foeSpot(z).y).forEach(f=>{
    if(f.shake>0) f.shake-=dt; if(f.flash>0) f.flash-=dt;
    if((f.hp<=0&&!moreHits())||B.over==='win'){                         /* a beaten pest fades away (once the move's hits are all in: moreHits) */
      f.linger=false;
      if(!f.fade&&!f.goneFx&&f.hp<=0){ f.goneFx=true; if(!f.fled) defeatFx(f); }
      f.fade=Math.min(1,f.fade+dt/450); }
    if(f.fade>=1) return;
    if(f.st.under&&PESTS[f.sp].dirt){ dirtMound(f); return; }          /* (gone down into the ground: 90-dungeon-pests.js) */
    if(f.hitT!=null) f.hitT+=dt;
    const rc=FX2&&f.hitT!=null&&f.hitT<300?1-f.hitT/300:0;                /* FX2 recoil, 1 -> 0 */
    const p=foeSpot(f), me=A&&A.foe===f, sh=FX2?Math.round(rc*rc*(f.hitBig?12:8)*(f.knock||1)):f.shake>0?Math.round(Math.sin(G.t/25)*3):0;
    /* a pest with animations stands in its battle stance, and plays its attack as it lunges (a shorter lunge:
       the attack moves it forward too) */
    /* (one with two attacks plays either, picked as it starts) */
    if(me&&!A.atkKind) A.atkKind=f.atkNow||(enemyAnim(f.sp,'attack2')&&Math.random()<0.5?'attack2':'attack');
    const atk=me&&(!A.self||f.atkNow)&&enemyAnim(f.sp,A.atkKind), pose=atk?{kind:A.atkKind,f:(A.multi||!FX2||!(A.hitK>0)||k>=A.hitK?k:A.hitK*Math.pow(k/A.hitK,1.3))*atk.f.length}:f.st.dead&&enemyAnim(f.sp,'dead')?{kind:'dead',f:Math.min(24,(G.t-f.st.dead)/45)}:(f.st.under||f.st.rising)&&enemyAnim(f.sp,'fin')?{kind:'fin',t:G.t}:f.look?f.look(f):{kind:'stance',t:G.t+f.slot*700};      /* (dead: the possum, playing it; look: another way it stands for now, 90-dungeon-pests.js) */
    const eL=me&&!A.self&&!(PESTS[f.sp].stands||[]).includes(A.atkKind)?Math.round(A.fx==='dive'||A.fx==='zoom'?Math.sin(k*Math.PI)*(A.fx==='dive'?(WIDE?-200:-110):WIDE?-300:-150):foeLunge(A,k,atk?-30:-46)):0;      /* (foeLunge: 81-impact.js) */
    const eY=me&&A.fx==='dive'?Math.round(Math.sin(k*Math.PI)*(40+p.lift)):0;
    /* ground pests stand still on their shadows; flyers hover and bob */
    const night=PESTS[f.sp].night, bob=p.lift?Math.sin(G.t/420+f.slot*2.1)*4:0;
    const x=p.x+sh+eL+arriveX(f)+(f.fled?f.fade*150:0), y=p.y-p.lift+bob+eY-(f.fled?Math.abs(Math.sin(f.fade*9))*16:0), art=c=>drawEnemyArt(c,f.sp,0,0,p.s,pose);
    if(seaFight()) seaRipple(x,p.y,p.s,f); else if(!PESTS[f.sp].noShadow) castShadow(art,x,p.y,p.lift-eY,0.36*(1-f.fade),foeLine(f.sp,p.s));      /* (the sand fleas: too small to cast one) */
    if(f.champ&&f.fade<1){ const r=foeBox(f); b.globalAlpha=1-f.fade; champAura(b,x,y-r.h*0.45,r.h*0.5,G.t+f.slot*400);   /* a grumpy one glows, */
      champOutline(art,x,y,(1-f.fade)*(0.65+0.25*Math.sin((G.t+f.slot*400)/260))); }                                       /* edged in red */
    b.globalAlpha=(1-f.fade)*(f.st.away&&!f.st.under||f.st.thin?0.3:1)*(PESTS[f.sp].sheer||1)*(night?.88:1)*(me&&A.fx==='fade'?1-Math.sin(k*Math.PI)*0.7:1);
    const sq=rc*rc*(f.hitBig?0.18:0.12)*Math.cos((1-rc)*9);                /* a squash that springs back */
    if(sq){ b.save(); b.translate(x,y); b.scale(1+sq,1-sq); b.translate(-x,-y); }
    drawEnemyArt(b,f.sp,x,y,p.s,pose);
    { const al=b.globalAlpha, bx=foeBox(f); occ.push(occOf(f.redraw=c=>{ c.globalAlpha=al; if(sq){ c.translate(x,y); c.scale(1+sq,1-sq); c.translate(-x,-y); } drawEnemyArt(c,f.sp,x,y,p.s,pose); },p.y,x,Math.max(bx.w,bx.h)*1.1,bx.h*1.7+p.lift+20,f)); }
    b.globalAlpha=1;
    const prep=B.prep&&B.prep.f===f?Math.abs(Math.sin(B.prep.t/90))*0.75:0;
    flashOver(art,x,y,Math.max(f.flash/250,prep)*(1-f.fade));
    if(sq) b.restore();
  });
  /* the party, back to front, each in place playing their own animations */
  let who=null;
  const placed=B.party.map(id=>{ const s=slotOf(id), bl=blinkAt(id,k);
    const p=bl?{id,x:bl.x,y:bl.y,a:bl.a,flip:bl.flip}:{id,x:s.x,y:s.y,a:1};
    if(B.anim&&B.anim.who===id) who={id,x:p.x,y:p.y};
    return p; });
  dashParty(placed); if(who){ const p=placed.find(p=>p.id===who.id); if(p){ who.x=p.x; who.y=p.y-(p.lift||0); } } if(B.arrT!=null){ arriveTick(dt); placed.forEach(p=>{ p.x+=arriveX(p.id); }); } placed.sort((a,z)=>a.y-z.y);          /* (whoever's striking, on their way to it: 81-impact.js) */
  /* FX2: a member just hit is knocked back (left) and flashes */
  const mrc=id=>{ const h=B.mhit&&B.mhit[id]; return h&&h.t<300?1-h.t/300:0; };
  if(B.mhit) for(const id in B.mhit){ B.mhit[id].t+=dt; if(B.mhit[id].t>400) delete B.mhit[id]; }
  placed.forEach(p=>{ const r=mrc(p.id); if(r) p.x-=Math.round(r*r*(B.mhit[p.id].big?12:8)); });
  placed.forEach(p=>{ if(koLying(p.id)){ koShadow(c=>drawMember(c,p.id,0,0,k),p.x,p.y); return; } const g=p.flip||p.free?null:memberLine(p.id); if(p.a>0.02) castShadow(c=>{ if(p.flip) c.scale(-1,1); drawMember(c,p.id,0,0,k); },p.x,p.y,p.lift||0,0.32*p.a,g); });
  /* Meditate's and Focus's rings and motes go behind the party */
  const behind=B.anim&&who&&(B.anim.kind==='meditate'||B.anim.kind==='focus');
  if(behind&&fxOn&&!B.anim.noFx) drawnFx(B.anim,k,kk=>drawSpellFx(B.anim.kind,kk,who.x,who.y),who.x,who.y-20);
  placed.forEach(p=>{
    if(B.turn==='player'&&!B.over&&actor()===p.id){        /* a warm glow under whoever's turn it is */
      b.globalAlpha=.35+Math.sin(G.t/260)*.12; b.fillStyle='#ffe08a';
      const s=slotOf(p.id).s; b.beginPath(); b.ellipse(p.x,p.y+1,30*s,8*s,0,0,7); b.fill(); b.globalAlpha=1; }
    if(p.a<1||p.flip){ if(p.a>0.02){ b.save(); b.globalAlpha*=p.a; if(p.flip){ b.translate(p.x,0); b.scale(-1,1); b.translate(-p.x,0); } drawMember(b,p.id,p.x,p.y,k); b.restore(); } return; }      /* (Behind You: blinkAt) */
    const py=p.y-(p.lift||0); if(p.ghosts) for(const g of p.ghosts){ const t0=B.anim.t; b.save(); b.globalAlpha*=g.a; B.anim.t=g.t; try{ drawMember(b,p.id,g.x,g.y,k); } finally{ B.anim.t=t0; b.restore(); } }
    drawMember(b,p.id,p.x,py,k); occ.push(occOf(c=>drawMember(c,p.id,p.x,py,k),p.y,p.x,120,190,p.id));
    if(p.among) B.foes.filter(f=>f.fade<1&&f.redraw&&foeSpot(f).y>p.y+3).sort((a,z)=>foeSpot(a).y-foeSpot(z).y).forEach(f=>{ b.save(); f.redraw(b); b.restore(); });      /* (over among the pests: those nearer than them are in front) */
    const r=mrc(p.id); if(r>0.3) flashOver(c=>drawMember(c,p.id,0,0,k),p.x,p.y,(r-0.3)/0.7);
  });
  if(typeof blFront==='function') blFront();           /* (the log in the forests' corner, over whoever's there: 122-back-layers.js) */
  across(()=>tintBand(b,BAND_TOP(),BAND_BOT()));       /* the hour's light over the field and everyone on it (the effects shine on top) */
  across(()=>{ if(!(PLACES[G.area]&&PLACES[G.area].cave)) drawWeather(b,BAND_TOP(),BAND_BOT()); if(HD()) hdLight(dt,1-ultA); });
  if(B.ult&&ultA>0) drawUltFront(dt,ultA);
  drawDark();                                    /* (darkness first: the field dark, the effects shining over it) */
  FXOCC=occ;
  if(A){ focus(A.foe); if(!A.noFx) inDepth([{y:(A.targets||[]).length===1&&typeof A.targets[0]==='string'?footY(A.targets[0]):null,f:()=>drawnFx(A,k,kk=>drawFoeFx(A.fx,kk,A.targets))}]); }
  else if(B.anim&&who&&!behind&&fxOn&&!B.anim.noFx){ if(B.anim.tgt) focus(B.anim.tgt); const self=B.anim.kind==='eat'; inDepth([{y:self||B.anim.kind==='spell'||B.anim.kind==='sing'?who.y:null,f:()=>drawnFx(B.anim,k,kk=>drawSpellFx(B.anim.kind,kk,who.x,who.y),self?who.x:null,self?who.y-30:null)}]); }
  drawFoeBars();                                 /* (everybody's bars go on by the clock, and what some fights lay over the field: 84-feel.js) */
  drawToss();                                    /* (an item held up and tossed: 85-battle-poses.js) */
  drawStatusTags();
  /* picking a target: a bouncing pointer over whoever is picked */
  const picking=B.turn==='player'&&B.menu==='target'&&B.tgt, tg=picking&&!B.tgt.all?B.tgt.list[B.tgt.i]:null;
  /* a pointer over a head: gold for who it's aimed at, a smaller white one over whoever's
     turn it is */
  const pointer=(tx,ty,big,col)=>{ const w=big?9:6, h=big?13:9;
    b.fillStyle='#0a0f2a'; b.beginPath(); b.moveTo(tx-w,ty-h); b.lineTo(tx+w,ty-h); b.lineTo(tx,ty+1); b.fill();
    b.fillStyle=col; b.beginPath(); b.moveTo(tx-w+2,ty-h+1); b.lineTo(tx+w-2,ty-h+1); b.lineTo(tx,ty-1.5); b.fill(); };
  const overHead=x=>typeof x==='object'?(r=>({x:r.x+r.w/2,y:Math.max(BAND_TOP()+14,r.y-4)}))(foeBox(x)):{x:slotOf(x).x,y:headOf(x)-14};
  if(B.turn==='player'&&!B.over&&!(picking&&B.tgt.kind==='ally'&&B.tgt.list.includes(actor()))){
    const p=overHead(actor()); pointer(p.x,p.y+Math.sin(G.t/200)*2,false,'#f4f6ff'); }
  if(picking) (B.tgt.all?B.tgt.list:[tg]).forEach(x=>{ const p=overHead(x); pointer(p.x,p.y+Math.sin(G.t/140)*3,true,'#ffe08a'); });
  const won=B.over==='win'&&B.win, xs=won?xpShown(B.win.who[0]):null;
  /* victory sparkles */
  if(won&&B.win.t<1600&&Math.random()<dt/40)
    { const sp={x:rnd(FX0()+30,FX1()-30),y:rnd(40,200),vx:rnd(-0.02,0.02),vy:rnd(-0.06,-0.01),t:700,col:Math.random()<0.5?'#ffe08a':'#ffffff',g:0.00005};
      if(FX2) glow({x:sp.x,y:sp.y,vx:sp.vx,vy:sp.vy,size:rnd(2.5,4),life:900,col:sp.col,fin:true}); else B.fx.push(sp); }
  B.fx.forEach(f=>{ f.t-=dt; f.x+=f.vx*dt; f.y+=f.vy*dt; f.vy+=dt*f.g;
    b.globalAlpha=Math.min(1,f.t/300); px(b,Math.round(f.x),Math.round(f.y),3,3,f.col); b.globalAlpha=1; });
  B.fx=B.fx.filter(f=>f.t>0);
  drawThorns(dt);
  drawMarks(dt);
  drawTroubles(dt);
  drawSheetsBehind(occ);
  drawSheets(dt);
  drawGlow(dt);
  if(HD()) across(()=>hdVignette());
  b.restore();                                   /* (the shake ends here: the windows stay put) */

  const pick=B.turn==='player'&&!B.over, W=battleWins(), dn=W.dn, id=actor(), pepBar=W=>WIDE?{x:W.party.x+32,y:W.party.y-11,w:W.party.w-32,h:5}:{x:40,y:W.cmd.y-11,w:312,h:5};
  /* a name in the party window: dim when down, green once they've picked their move */
  const nameCol=m=>!standing(m)?"#8a90b8":pick&&B.plan&&B.plan[m]?'#b8f0a0':"#f4f6ff";
  const list=(B.menu==='skills'||B.menu==='items'||B.menu==='pep'||B.menu==='team')&&pick, L=list?subList():null;
  const PR=partyRow(), compact=PR<PARTY_ROW, partyUp=!list||WIDE&&!BWIN.linfo.over; let msgA=0;
  /* the pests' window shows only while picking one: its name, HP and level */
  const FW=tg&&typeof tg==='object'&&!WIDE?{x:W.foe.x,y:W.foe.y,w:W.foe.w,h:8+FOE_ROW}:null, FB=FW?FW.y+FW.h:W.foe.y;
  /* a special move's name: a little window by whoever it is */
  let bannerAt=null;
  if(B.banner){ const r=foeBox(B.banner.f), [bx,by]=camPt(r.x+r.w/2,r.y-34), w=TW(B.banner.txt,24,true)+24, cx=clamp(bx,FX0()+6+w/2,FX1()-6-w/2);
    bannerAt={x:cx-w/2,y:Math.max(FB+6,by),w,h:24,cx}; }
  const fadeIn=t=>Math.min(1,t/250);
  if(!B.over){
    if(B.log!==B.logSeen){ B.logSeen=B.log; B.logT=0; } else B.logT+=dt;
    msgA=B.log?clamp(((B.log===B.bigLog?BIG_MS:MSG_MS)-B.logT)/250,0,1):0;
    if(B.tallyUp&&B.log) msgA=1;             /* (tallyHold) */
    if(msgA>0){ b.globalAlpha=msgA; rpgWin(msgWin(W)); b.globalAlpha=1; }
    if(FW){ rpgWin(FW); gaugeEased('f'+B.foes.indexOf(tg),FW.x+10,FW.y+22,FW.w-20,5,tg.hp,tg.maxhp,'#e8604a','#ffb09a'); }
    if(list){
      rpgWin(W.list); rpgWin(W.linfo);
      { const f=pepFresh(); if(f>0){ b.save(); b.globalAlpha=0.45*f; px(b,W.list.x+3,W.list.y+3,W.list.w-6,W.list.h-6,'#ffe9a0'); b.restore(); } }   /* (the Pep Rally choice has just come up) */
      const st=glide(B,'sub',B.top,B.menu+':'+B.act);              /* (scrolling smoothly: glide) */
      if(L.length){ clipTo(b,W.list.x,W.list.y+SUB_Y0-1,W.list.w,SUB_ROWS*SUB_ROW+1);
        winCursor(W.list.x+6,W.list.y+SUB_Y0+(B.sub-st)*SUB_ROW,W.list.w-12,SUB_ROW-1); unclip(b); }
    } else {
      rpgWin(W.cmd); if(WIDE) drawFoesWindow(W,PR); else rpgWin(W.info);
      const cst=glide(B,'cmd',WIDE?0:B.ctop||0,B.act);      /* (a wide screen never scrolls it: with the cursor down on Flee this said it did, and Attack slid out of sight. Dec 29) */
      if(pick&&!picking){ const c=cmdCell(W,B.idx,cst); clipTo(b,W.cmd.x,cmdTop(W)-1,W.cmd.w,WIDE?W.cmd.h-8:CMD_VIS*CMD_ROW+1); winCursor(c.x,c.y,c.w,c.h); unclip(b); }
    }
    if(partyUp){                                   /* (on a wide screen the party's window stays up beside a list) */
      rpgWin(W.party); const q=W.k, gy=compact?PR-(WIDE?6:5):17;
      topDown(B.party).forEach((m,i)=>{ const y=W.party.y+3+i*PR, M=member(m);     /* top to bottom, as they stand */
        const lit=pick&&(picking&&(B.tgt.kind==='ally'||typeof tg==='string'||B.tgt.kind==='look')?(B.tgt.all?B.tgt.list.includes(m):m===tg):m===id);
        if(lit){ b.fillStyle='rgba(150,180,255,.22)'; b.beginPath(); b.roundRect(W.party.x+5,y,W.party.w-10,PR-(compact?1:2),4); b.fill(); }
        gaugeEased(m,W.party.x+82*q,y+gy,58*q,compact?3:5,M.hp,M.maxhp,'#e8504a','#ffa8a0');       /* (they drain and fill: 84-feel.js) */
        gaugeEased(m+'mp',W.party.x+150*q,y+gy,50*q,compact?3:5,M.mp,memberMaxMp(m),'#4aa8f0','#b0e0ff'); nameIcons(m,W,y,PR,compact); });
    }
    /* the Pep meter, just above the windows: gold and glowing when full */
    if(pepKnown()){ const P=pepBar(W), full=(G.pep||0)>=PEP_MAX, glow=full?0.5+Math.sin(G.t/160)*0.5:0;
      if(B.pepFlash>0) B.pepFlash-=dt;
      if(full){ b.globalAlpha=0.2+glow*0.3+(B.pepFlash>0?0.4:0); b.fillStyle='#ffe08a'; b.beginPath(); b.roundRect(P.x-3,P.y-3,P.w+6,P.h+6,(P.h+6)/2); b.fill(); b.globalAlpha=1; }
      gauge(P.x,P.y,P.w,P.h,G.pep||0,PEP_MAX,full?'#ffc84a':'#e8709a',full?'#fff3b0':'#ffc0d8'); }
  } else if(won&&B.win.t>=POSE_MS) drawResultsBack();
  else if(won){}
  else rpgWin({x:60,y:300+dn,w:240,h:84});
  if(bannerAt&&!B.inspect){ b.globalAlpha=Math.min(1,B.banner.t/250); rpgWin(bannerAt); b.globalAlpha=1; }
  const insp=B.inspect?inspectLayout():null, IY=FB+8;   /* under the pests' window, if it's up */
  if(insp) rpgWin({x:INSPECT.x,y:IY,w:INSPECT.w,h:insp.h});
  /* a critical hit flashes the whole scene */
  if(B.critT>0){ B.critT-=dt; b.fillStyle='rgba(255,250,220,'+(Math.max(0,B.critT)/260*0.45)+')'; b.fillRect(FX0(),BAND_TOP(),SCR_W,BAND_BOT()-BAND_TOP()); }
  blit();

  if(!B.over){
    const log=B.log;
    if(pepKnown()){ const P=pepBar(W); TS("Pep",WIDE?P.x-30:10,P.y+6,16,(G.pep||0)>=PEP_MAX?'#ffe08a':'#ffc0d8',null,true); }
    if(msgA>0){ m.globalAlpha=msgA; const M=msgWin(W);
      msgLines(W).forEach((ln,i,a)=>TS(ln,M.x+M.w/2,M.y+(a.length>1?23:28)+i*20,MSG_FONT,'#f4f6ff','center'));
      m.globalAlpha=1; }
    drawPaceWords();
    if(WIDE&&!list) drawFoesWords(W,PR);
    if(FW){ const f=tg, y=FW.y+17;
      TS(f.name+(f.boss?"  ★":""),FW.x+10,y,23,f.boss?'#ffd870':'#f4f6ff',null,true);
      TS("Lv."+f.lv,FW.x+FW.w-10,y,20,'#c8d4ff','right',true); }
    if(partyUp) topDown(B.party).forEach((m,i)=>{ const q=W.k, X=W.party.x, y=W.party.y+3+i*PR, M=member(m), mx=memberMaxMp(m), up=WIDE?(PR-16)/2:0;
      if(compact){     /* one line: name, then HP and MP over thin gauges (level on a tap) */
        TS(PARTY_INFO[m].name,X+9,y+11.5+up,WIDE?21:20,nameCol(m),null,true);
        TS(M.hp+"/"+M.maxhp,X+141*q,y+9.5+up,WIDE?19:17,'#ffd0c8','right');
        TS(M.mp+"/"+mx,X+201*q,y+9.5+up,WIDE?19:17,'#c8e8ff','right'); return; }
      TS(PARTY_INFO[m].name,X+9,y+12,23,nameCol(m),null,true);
      TS("Lv."+M.lv,X+9,y+24,17,'#aab6e8');
      TS("HP",X+82*q-2,y+12,17,'#ffb0a8',null,true);
      TS(M.hp+"/"+M.maxhp,X+141*q,y+12,19,'#f4f6ff','right');
      TS("MP",X+150*q-2,y+12,17,'#a8d8ff',null,true);
      TS(M.mp+"/"+mx,X+201*q,y+12,19,'#f4f6ff','right'); });
    if(list){
      const R=W.list, pep=B.menu==='pep', title=B.menu==='items'?"Items":pep?"Pep Rally":B.menu==='team'?"Team Up":PARTY_INFO[id].skills;
      TS(title,R.x+12,R.y+15,23,'#ffe08a',null,true);
      if(B.menu!=='items'&&!pep) TS("HP "+member(id).hp+"   MP "+member(id).mp+"/"+memberMaxMp(id),R.x+R.w-12,R.y+15,19,'#c8d4ff','right');
      if(!L.length) TS(B.menu==='items'?"Nothing to eat yet — harvest some crops!":"No skills learned yet.",
        R.x+R.w/2,R.y+SUB_Y0+30,20,'#aab6e8','center');
      const st=glide(B,'sub',B.top,B.menu+':'+B.act), s0=Math.floor(st);
      clipTo(m,R.x,R.y+SUB_Y0-1,R.w,SUB_ROWS*SUB_ROW+1);
      L.slice(s0,s0+SUB_ROWS+1).forEach((x,j)=>{ const i=s0+j, y=R.y+SUB_Y0+(i-st)*SUB_ROW+15, sel=i===B.sub;
        if(pep) TSfit((x.save?"":"♪ ")+x.name,R.x+40,y,R.w-52,24,x.save?'#c8d4ff':'#f4f6ff',null,sel);
        else if(B.menu==='items'){                  /* (name, what it does, how many: each kept to its own room) */
          const n="x"+itemCount(x), nw=TW(n,21);
          TSfit(itemName(x),R.x+40,y,itemFav(x)?138:152,24,'#f4f6ff',null,sel);
          if(itemFav(x)) favStar(m,(R.x+188)*SC,(y-6)*SC,4.6*SC,true);
          TSfit(itemText(x),R.x+200,y,itemRoom(x),19,'#b8f0a0');      /* (clear of the scroll arrows at R.w-50) */
          TS(n,R.x+R.w-12,y,21,'#f4f6ff','right');
        } else if(B.menu==='team'){ const ok=!teamWhyNot(x), c=teamCost(x), cw=TW(c,21);
          TSfit(x.name,R.x+40,y,R.w-52-cw-10,24,ok?(teamData().u[x.id]||teamTests()?'#f4f6ff':'#ffe08a'):'#7c84b0',null,sel); TS(c,R.x+R.w-12,y,21,!ok?'#7c84b0':x.hpCost?'#ffb0a8':'#a8d8ff','right');
        } else { const ok=canPay(x,id), c=costText(x,id), cw=TW(c,21);
          TSfit((x.song?"♪ ":"")+x.name,R.x+40,y,R.w-52-cw-10,24,ok?'#f4f6ff':'#7c84b0',null,sel);
          TS(c,R.x+R.w-12,y,21,!ok?'#7c84b0':x.hpCost?'#ffb0a8':'#a8d8ff','right'); } });
      unclip(m);
      if(B.top>0) TS("▲",R.x+R.w-50,R.y+SUB_Y0+8,14,'#c8d4ff','center');
      if(B.top+SUB_ROWS<L.length) TS("▼",R.x+R.w-50,R.y+R.h-4,14,'#c8d4ff','center');
      /* the row shows the name, so the window is all description (two lines) */
      const [t1,t2]=subInfo(L[B.sub]), LS=WIDE?21:19, dl=L.length?wrapLines(t2,LS,W.linfo.w-20-(WIDE?0:paceW())):[t1];
      rollLines('sub',B.menu+':'+id+':'+B.sub,dl,WIDE?4:2,W.linfo.x+4,W.linfo.y+(WIDE?21:15),W.linfo.w-8,WIDE?18:14,(ln,y)=>TS(ln,W.linfo.x+10,y,LS,L.length?'#c8d4ff':'#f4f6ff',null,!L.length),dt);
    } else {
      const ct=WIDE?0:B.ctop||0, cst=glide(B,'cmd',ct,B.act), c0=Math.floor(cst);
      clipTo(m,W.cmd.x,cmdTop(W)-1,W.cmd.w,WIDE?W.cmd.h-8:CMD_VIS*CMD_ROW+1);
      const cmdFs=WIDE?Math.min(...CMDS.map(c=>fitText(cmdName(c,id),cmdCell(W,0,cst).w-38,25,true)[1])):CMD_ROW<23?23:27;      /* (a wide screen: all one size, the longest word's: "Meditate" alone was smaller. Dec 22) */
      CMDS.slice(c0,WIDE?undefined:c0+CMD_VIS+1).forEach((c,j)=>{ const i=c0+j, C=cmdCell(W,i,cst), ok=cmdUsable(c,id);
        TSfit(cmdName(c,id),C.x+34,C.y+(WIDE?Math.round(C.h*0.73):CMD_ROW<23?13.5:16),C.w-(WIDE?38:44),cmdFs,!pick||picking?'#9aa4d0':ok?'#f4f6ff':'#7c84b0',null,pick&&!picking&&i===B.idx); });
      unclip(m);
      if(ct>0) TS("▲",W.cmd.x+W.cmd.w-14,W.cmd.y+12,13,'#c8d4ff','center');
      if(!WIDE&&ct+CMD_VIS<CMDS.length) TS("▼",W.cmd.x+W.cmd.w-14,W.cmd.y+W.cmd.h-5,13,'#c8d4ff','center');
      if(!WIDE){ const ac=B.anim&&B.anim.kind==='enemy'?B.anim.foe:B.prep?B.prep.f:null;
      const allOf=L=>L.length===1?(typeof L[0]==='object'?L[0].name:PARTY_INFO[L[0]].name):B.tgt.kind==='foe'?"Every foe":L.length===B.party.filter(standing).length?"Everyone":listAnd(L.map(m=>PARTY_INFO[m].name));
      const [t1,t2]=picking&&B.tgt.all?[allOf(B.tgt.list),"Press again to go"]
        :picking&&B.tgt.kind==='look'?["Look at whom?",HT("Tap someone","")]
        :picking?(typeof tg==='object'?[tg.name,"HP "+tg.hp+"/"+tg.maxhp+" · Lv."+tg.lv]:[PARTY_INFO[tg].name,"HP "+member(tg).hp+"/"+member(tg).maxhp])
        :pick?cmdInfo(CMDS[B.idx],id):[B.turn==='enemy'&&ac?theFoe(ac)+"'s turn":"…",""];
      TS(t1,W.info.x+10,W.info.y+(WIDE?21:14),WIDE?24:21,'#f4f6ff',null,true);
      rollLines('cmd',id+':'+t1+(picking?'':':'+t2),wrapLines(t2,WIDE?20:18,W.info.w-16-(WIDE?6:paceW())),WIDE?3:1,W.info.x+4,W.info.y+(WIDE?41:28),W.info.w-8-(WIDE?0:paceW()),WIDE?18:14,(ln,y)=>TS(ln,W.info.x+10,y,WIDE?20:18,'#c8d4ff'),dt); }
    }
  }
  if(bannerAt&&!B.inspect){ m.globalAlpha=Math.min(1,B.banner.t/250); TS(B.banner.txt,bannerAt.cx,bannerAt.y+17,24,'#ffe08a','center',true); m.globalAlpha=1; }
  B.pops.forEach(p=>{ p.t-=dt; p.y-=dt*0.03;
    if(p.fx2){ /* FX2: it pops in big, settles, and springs up a little */
      const e=1100-p.t, sc=e<90?0.6+0.9*e/90:e<230?1.5-0.5*(e-90)/140:1, up=16*(1-Math.pow(1-Math.min(1,e/320),3));
      const [cx,cy]=camPt(p.x,p.y);                 /* (where the camera shows that spot) */
      m.globalAlpha=Math.min(1,p.t/400); TO(p.txt,cx,cy-up,(p.size||40)*sc,p.col,'center',true,(p.size?2:1.6)*sc); m.globalAlpha=1; return; }
    const hop=Math.max(0,Math.sin((1100-p.t)/140))*6*Math.max(0,(p.t-600)/500), [cx,cy]=camPt(p.x,p.y);
    m.globalAlpha=Math.min(1,p.t/400); TO(p.txt,cx,cy-hop,p.size||40,p.col,'center',true,p.size?2:1.6); m.globalAlpha=1; });
  B.pops=B.pops.filter(p=>p.t>0);
  if(insp){
    const {I,rows}=insp, X=INSPECT.x+INSPECT.pad;
    TS(I.title,X,IY+22,23,I.col,null,true);
    TS("Lv."+I.lv,INSPECT.x+INSPECT.w-INSPECT.pad,IY+22,20,'#c8d4ff','right',true);
    rows.forEach((r,i)=>TS(r.t,X,IY+42+i*15,r.size,r.col,null,r.bold));
    TS((B.tgt&&B.tgt.kind==="look"?HT("tap to close","◀ ▶ next  ·  any key to close"):HT("tap to close","any key to close")),INSPECT.x+INSPECT.w-INSPECT.pad,IY+insp.h-8,15,'#8a94c4','right');
  }
  if(won&&B.win.t>=POSE_MS){ drawResultsWords(); return; }
  if(won){
    const w=B.win, pop=clamp(w.t/280,0,1);
    /* the banner drops in and settles */
    const size=Math.round(58+(1-pop)*30), by=96-(1-pop)*20;
    if(B.bingT){ m.globalAlpha=1; drawBingbong(by+16); } else { m.globalAlpha=pop; TO("VICTORY!",180,by,size,'#ffd24a','center',true,2.2);
    T("VICTORY!",180,by-size*0.04,size,'rgba(255,250,210,.35)','center',true); } m.globalAlpha=1;
    return;
  }
  if(B.over){
    if(B.over==='lose'&&!B.loseSnd){ B.loseSnd=true; sfxOwn('fail_level'); }   /* (whatever the move that did it silences) */
    TS(B.over==='lose'?"Defeated...":"Got away!",180,334+dn,30,'#f4f6ff','center',true);
    TS(HT("tap to continue",""),180,364+dn,17,'#c8d4ff','center');
  }
}

/* ---------------- the results ----------------
   After the poses, a window over the whole screen: what was won (coins and the purse,
   anything left behind, a seed) and a row per member standing (portrait, level, the EXP
   bar filling with a tick, LEVEL UP!). Room for five. */
const RES={pad:10, head:96, row:62};
function resultsBox(){ const T0=BAND_TOP(), T1=BAND_BOT(); return {x:RES.pad,y:T0+RES.pad,w:LW-RES.pad*2,h:T1-T0-RES.pad*2}; }
/* Fitting the results in: what was found, the same things stacked ("Rat Tail x3"); then,
   if the list doesn't fit under the party, two columns, then shorter party rows, then
   tighter lines, and at worst "+N more" */
function resultsLayout(){
  const w=B.win, R=resultsBox(), n=w.who.length, items=[];
  (w.drops||[]).forEach(k=>{ const it=items.find(t=>t.good===k); if(it) it.n++; else items.push({good:k,n:1}); });
  if(w.seed) items.push({seed:w.seed,n:1});
  const FOUND=26, FOOT=26;
  let row=RES.row, cols=1, lh=22;
  const avail=()=>R.h-RES.head-n*row-8-FOUND-FOOT, need=()=>Math.ceil(Math.max(1,items.length)/cols)*lh;
  if(need()>avail()) cols=2;
  if(need()>avail()) row=Math.max(46,Math.floor((R.h-RES.head-8-FOUND-FOOT-need())/n));
  if(need()>avail()) lh=17;
  const perCol=Math.max(1,Math.floor(avail()/lh)), room=perCol*cols;
  return {R,row,cols,lh,perCol,items,more:items.length>room?items.length-(room-1):0,dy:R.y+RES.head+n*row+8};
}
/* where found item i goes: its column's left edge and its line's middle */
const foundAt=(L,i)=>({x:L.R.x+16+Math.floor(i/L.perCol)*(L.R.w-32)/L.cols, y:L.dy+30+(i%L.perCol)*L.lh});
function drawResultsBack(){
  const w=B.win, a=clamp((w.t-POSE_MS)/RESULTS_FADE,0,1), R=resultsBox();
  b.save(); b.globalAlpha=a;
  b.fillStyle='rgba(6,10,30,.55)'; b.fillRect(FX0(),BAND_TOP(),SCR_W,BAND_BOT()-BAND_TOP());
  rpgWin(R);
  const L=resultsLayout(), row=L.row;
  w.who.forEach((id,i)=>{ const y=R.y+RES.head+i*row, x=xpShown(id);
    b.fillStyle='#0a0f2a'; b.fillRect(R.x+12,y+4,44,row-12);
    const im=portraitImg(id);
    if(im){ const ph=row-14, pw=ph*im.naturalWidth/im.naturalHeight;
      b.save(); b.beginPath(); b.rect(R.x+13,y+5,42,row-14); b.clip(); b.imageSmoothingEnabled=true;
      b.drawImage(im,R.x+34-pw/2,y+5,pw,ph); b.restore(); }
    gauge(R.x+66,y+Math.round(row*0.58),R.w-80,7,x.xp,x.next,'#f0c84a','#fff0b0'); });
  const sz=L.lh<22?14:18;
  L.items.slice(0,L.more?L.perCol*L.cols-1:L.items.length).forEach((it,i)=>{ const p=foundAt(L,i);
    if(it.good) drawGoodIcon(b,it.good,p.x+10,p.y,sz); else drawShopPic(seedName(it.seed).toLowerCase(),p.x+10,p.y,sz*0.8,sz); });
  b.restore();
  /* the bars fill with a ticking sound */
  const k=clamp((w.t-WIN_DELAY)/WIN_FILL,0,1);
  if(k>0&&k<1&&w.t-w.tick>70){ w.tick=w.t; if(AC) blip(520+k*520,0.025,0.05,'triangle'); }
}
function drawResultsWords(){
  const w=B.win, a=clamp((w.t-POSE_MS)/RESULTS_FADE,0,1), R=resultsBox(), xs=xpShown(w.who[0]);
  m.globalAlpha=a;
  TO("VICTORY!",180,R.y+40,44,'#ffd24a','center',true,2);
  const got=Math.round(w.coins*xs.k);
  TS("EXP +"+Math.round(w.xp*xs.k)+(w.who.length>1?" each":""),R.x+16,R.y+72,20,'#ffe08a',null,true);
  TS((w.bonus?"lucky!  ":"")+"+"+got+"c",R.x+R.w-16,R.y+66,21,'#ffe08a','right',true);
  TS("purse: "+(G.coins-w.coins+got)+"c",R.x+R.w-16,R.y+84,15,'#aab6e8','right');
  const LY=resultsLayout(), row=LY.row;
  w.who.forEach((id,i)=>{ const x=xpShown(id), f=w.from[id], y=R.y+RES.head+i*row;
    TS(PARTY_INFO[id].name,R.x+66,y+20,21,'#f4f6ff',null,true);
    TS("Lv."+x.lv,R.x+R.w-16,y+20,19,x.lv>f.lv?'#ffe08a':'#c8d4ff','right',true);
    if(x.lv>f.lv&&Math.floor(G.t/240)%2===0) TS("LEVEL UP!",R.x+66+TW(PARTY_INFO[id].name,21,true)+12,y+20,17,'#ffb04a',null,true);
    TS(x.xp+" / "+x.next+" EXP",R.x+R.w-16,y+row-6,14,'#aab6e8','right'); });
  const dy=LY.dy, fs=LY.lh<22?15:18, colW=(R.w-32)/LY.cols;
  TS("Found",R.x+16,dy+12,17,'#c8d4ff',null,true);
  if(!LY.items.length) TS("nothing this time",R.x+44,dy+34,16,'#8a94c4');
  const shown=LY.more?LY.perCol*LY.cols-1:LY.items.length;
  LY.items.slice(0,shown).forEach((it,i)=>{ const p=foundAt(LY,i), g=it.good&&GOODS[it.good], rare=g&&g.value>=40;
    let t=(g?g.name:seedName(it.seed))+(it.n>1?" x"+it.n:"")+(rare?(LY.cols>1?" ★":"  ★ rare!"):"");
    while(t.length>3&&TW(t,fs,true)>colW-34) t=t.slice(0,-2)+"…";
    TS(t,p.x+28,p.y+6,fs,rare?'#ffb0ff':g?'#f4f6ff':'#b8f0a0',null,true); });
  if(LY.more){ const p=foundAt(LY,shown); TS("+"+LY.more+" more",p.x+28,p.y+6,fs,'#aab6e8',null,true); }
  if(!winGuard()&&xs.k>=1) TS(HT("tap to continue",""),180,R.y+R.h-14,16,'#8a94c4','center');
  m.globalAlpha=1;
}
/* ---------------- level up ----------------
   Each level gained (LV_UPS, from battles, songs and the rest) gets its own blue
   screen once she's back in the garden: who, the new level, every stat with what it
   rose by, and anything learned. A tap or A moves on. */
let lvT=0;
function levelUpTap(){ if(lvT<400) return; LV_UPS.shift(); lvT=0; if(!LV_UPS.length){ G.scene='world'; sfxAt('menu_confirm'); } else sfx('level_up'); }
function drawLevelUp(dt){ try{ drawLevelUpIn(dt); } finally{ bigOff(); } }      /* (a wide screen: its words bigger, bigOn in 10-menu-pause.js) */
function drawLevelUpIn(dt){
  lvT+=dt;
  const U=LV_UPS[0], I=PARTY_INFO[U.id], T0=BAND_TOP(), T1=BAND_BOT();
  const g=b.createLinearGradient(0,T0,0,T1); g.addColorStop(0,'#1c2a6e'); g.addColorStop(1,'#0a1030');
  b.fillStyle=g; fillAcross(T0,T1);
  for(let i=0;i<24*SCR_W/LW;i++){ const x=acrossX()+(i*67+G.t*0.02*(1+i%3))%SCR_W, y=T0+((i*131)%(T1-T0)); b.globalAlpha=.25+.25*Math.sin(G.t/300+i);
    px(b,Math.round(x),Math.round(y),2,2,i%3?'#ffe08a':'#ffffff'); }
  b.globalAlpha=1;
  const W={x:LV_BOX.x,y:118,w:LV_BOX.w,h:322};
  rpgWin(W);
  b.fillStyle='#0a0f2a'; b.fillRect(W.x+14,W.y+14,88,100);
  const im=portraitImg(U.id);
  if(im){ const ph=96, pw=ph*im.naturalWidth/im.naturalHeight;
    b.save(); b.beginPath(); b.rect(W.x+16,W.y+16,84,96); b.clip(); b.imageSmoothingEnabled=true;
    b.drawImage(im,W.x+58-pw/2,W.y+16,pw,ph); b.restore(); }
  STATS.forEach((k,i)=>{ if(U.gains[k]){ b.fillStyle='rgba(255,224,138,.10)'; b.fillRect(W.x+12,W.y+128+i*21-14,W.w-24,19); } });
  blit(); bigOn();
  const pop=clamp(lvT/280,0,1), size=Math.round(56+(1-pop)*26);
  m.globalAlpha=pop; TO("LEVEL UP!",180,92-(1-pop)*16,size,'#ffd24a','center',true,2.2); m.globalAlpha=1;
  TS(I.name,W.x+114,W.y+40,30,'#f4f6ff',null,true);
  TS("Lv."+U.from+"  →  Lv."+U.lv,W.x+114,W.y+70,26,'#ffe08a',null,true);
  wrapLines(I.role,15,W.w-114-12).slice(0,2).forEach((ln,i)=>TS(ln,W.x+114,W.y+90+i*14,15,'#aab6e8'));      /* (wrapped: the user, Dec 20) */
  STATS.forEach((k,i)=>{ const y=W.y+128+i*21, d=U.gains[k]||0, now=statOf(U.id,k,U.lv);
    TS(STAT_NAME[k],W.x+24,y,20,d?'#f4f6ff':'#8a94c4',null,!!d);
    const wx0=WIDE?34:0;          /* (wide: bigger numbers, further apart) */
    TS(String(now-d),W.x+200+wx0,y,20,'#aab6e8','right');
    TS("→",W.x+222+wx0*1.6,y,18,'#8a94c4','center');
    TS(String(now),W.x+262+wx0*2.6,y,20,d?'#ffffff':'#aab6e8','right',!!d);
    if(d) TS("+"+d,W.x+W.w-20,y,20,'#ffe08a','right',true); });
  let y=W.y+128+STATS.length*21+6;
  if(U.learned.length) U.learned.forEach(n=>{ TSfit("Learned "+n+"!",180,y,W.w-24,21,'#b8f0a0','center',true); y+=20; });
  if(LV_UPS.length>1) TS("("+(LV_UPS.length-1)+" more)",W.x+W.w-12,W.y+W.h-10,15,'#8a94c4','right');
  if(lvT>400&&Math.floor(G.t/500)%2===0) TS(HT("tap to continue",""),180,W.y+W.h+22,17,'#c8d4ff','center');
}

/* ---------- the party test ----------
   Open the game with ?partytest on the end of its address to try out big fights: nothing
   is saved, Kaitlyn (Lv.6) is joined by four Ivys, and it's spring. In the console,
   partyTestFight(5,'rows') starts a fight with that many pests in that layout
   (BATTLE_LAYOUTS); the party is as big as the number of pests, at least 4. */
const PARTY_TEST=/[?&](partytest|alltest|fxtest)\b/.test(location.search), TEST_PESTS=['raccoon','beetle','crow','rat','crab'];   /* none of them fly */
function partyTestSetup(){
  if(G.scene==='title'){ newGameState(); startGame(); }
  const lv=6, ivys=['ivy','ivy2','ivy3','ivy4'];
  ivys.forEach((id,i)=>{
    if(!PARTY_INFO[id]){ PARTY_INFO[id]={...PARTY_INFO.ivy,name:"Ivy "+(i+1)}; BORN_NAMES[id]=PARTY_INFO[id].name;
      ALLY_SKILLS[id]=ALLY_SKILLS.ivy; if(PARTY_ART.ivy) PARTY_ART[id]=PARTY_ART.ivy; READY_MS[id]=READY_MS.ivy; }
    const hp=statOf(id,'hp',lv);
    G.allies[id]={lv,xp:0,next:xpNeed(lv),hp,maxhp:hp,mp:statOf(id,'mp',lv),hurtUntil:0}; });
  const P=G.player; P.lv=lv; P.maxhp=statOf('kaitlyn','hp',lv); P.hp=P.maxhp; P.mp=maxMp();
  G.day=1;                                   /* spring, for its roomy backdrop */
  G.gear.boots=true; delete G.gearOff.boots;  /* (she can run, and swim in the pool) */
}
/* ?alltest (nothing is saved): Kaitlyn and all four friends at Lv.lv (44, where the last skills come; &lv=20 in the address
   for another), all of them out
   with her and their stories done, and every item: all gear, flutes and things to wear,
   the yard all built, every seed (10) and crop (5), five of every good, the best rod,
   all the sheet music, and 50,000 coins. */
function everythingTest(lv){
  lv=lv||clamp(+((/[?&]lv=(\d+)/.exec(location.search)||[])[1])||44,1,60); const P=G.player, S=G.story;
  if(typeof hwAllCost==='function'){ G.hw=G.hw||{n:{},roots:{}}; G.hw.gift=hwAllCost(); G.hw.planted=true; delete G.goods.hwseed; }      /* (Starloam to grow the whole Heartwood: 44-trees.js) */
  { const M=S.met||(S.met={}); FOLK.concat('Bella').forEach(n=>{ if(!M[n]) M[n]=1; }); }                     /* (everyone in town met, so all they offer can be tried: the user, Dec 21) */
  if(typeof yardLore==='function'){ const Y=yardLore(); Y.n=Math.max(Y.n||0,1); }                             /* (the pads kicked once: Chason's Challenge shows; 67-backyard.js) */
  P.lv=lv; P.xp=0; P.next=xpNeed(lv); P.maxhp=statOf('kaitlyn','hp',lv); P.hp=P.maxhp;
  ['ivy','tiny','tituba','tex'].forEach(id=>{ const hp=statOf(id,'hp',lv);
    G.allies[id]={lv,xp:0,next:xpNeed(lv),hp,maxhp:hp,mp:statOf(id,'mp',lv),hurtUntil:0}; });
  Object.assign(S,{ivy:'joined',ivyDay:G.day-10,tiny:'joined',titu:'joined',tituHint:true,tex:'joined'});
  G.slots=['tex','ivy','kaitlyn','tiny','tituba']; G.party=G.slots.slice(); partySlots();   /* the test line-up, top to bottom */
  Object.keys(EQUIP).forEach(k=>G.gear[k]=true); GEAR.forEach(g=>G.gear[g.id]=true);
  YARD.forEach(y=>(y.gear?G.gear:G.yard)[y.id]=true); delete G.gearOff.boots; buildWorld();
  G.unlocked=Object.keys(SPECIES); G.unlocked.forEach(sp=>{ G.seeds[sp]=10; G.crops[sp]=5; });
  /* (not Tiny One's egg; one of what's kept, and no spares of gear, but the photo Panama wants) */
  Object.keys(GOODS).filter(k=>k!=='egg'&&k!=='hwseed').forEach(k=>{ const n=GOODS[k].kind==='quest'?1:GOODS[k].kind==='wardrobe'?G.goods[k]||0:k==='blurryphoto'?1:spareGear(k)?0:5; if(n) G.goods[k]=n; else delete G.goods[k]; });
  /* every skill tree grown (the user, Dec 24); the Heartwood only planted, with the Starloam to grow it */
  Object.keys(TREES).forEach(id=>{ const T=treeOf(id); treeNodes(id).forEach(x=>T[x.id]=1); }); TREE_V++;
  G.rod=RODS.length-1; G.sheets=PRACTICE_SONGS.filter(s=>s.cost).map(s=>s.id);
  G.coins=Math.max(G.coins,50000); P.mp=maxMp();
}
function partyTestFight(n,layout){
  if(!PARTY_TEST) return "Open the game with ?partytest first.";
  partyTestSetup(); if(layout) BATTLE_LAYOUT=layout;
  n=clamp(n||5,1,5); G.party=['kaitlyn','ivy','ivy2','ivy3','ivy4'].slice(0,Math.max(n,4));
  startBattle({species:TEST_PESTS[0],lv:5,x:0,y:0},TEST_PESTS.slice(0,n));
  return n+" pests, "+G.party.length+" in the party, layout "+BATTLE_LAYOUT;
}
