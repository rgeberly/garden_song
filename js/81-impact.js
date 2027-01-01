/* ================================================================
   IMPACT: every blow in a fight lands with weight (the user, Dec 22, 2026, of Kaitlyn's kicks in Nightbloom: "I'd like to see more
   battle animations with that sort of impact"). Their own kick code stays in 73-nightbloom.js; this is everyone else's:
   - a way there (WAYS, the user, Dec 24: "some of the sliding is a little excessive... time it with the frames of the animation"): nobody
     slides about while they stand and swing. Each move that takes somebody to the pest says how, frame by frame: Kaitlyn hops over
     (HOP, frames from her other moves), plants, kicks standing still and hops back; Tituba leaps; Ivy darts as she stretches out; Tiny One
     flies; Dracula glides in as he lunges; Tex takes a step. What has no way in WAYS stays where it stands (songs, Snakespit, fire).
   - time (warpK, and slashFrame for plain attacks): a coil, then the last frames before the blow go by quicker. The blow still lands
     when it did, so sounds, effects and the effect tester's timing are as they were.
   - weight (HEFT by who, BLOW_HEFT by skill): how long the blow stops everything (hit-stop), how hard it shakes, how far the pest is
     knocked back, the streaks that fly off it (blowFx), and a small push of the camera (B.punch; with the Battle camera on). In a move
     of several hits each is light but the last, which has it all.
   - pests (foeLunge): back a little first, then in, and a moment there.
   All of it only with FX2 on. It wraps the battle's own functions; what it can't wrap calls it: dashParty, foeLunge, warpK, wayDraw and
   waySize in drawBattleScene, drawMemberAt and drawMember (12-battle.js), and B.punch in battleCam (29-camera.js).
   ================================================================ */
const HEFT={kaitlyn:1.15,ivy:0.85,tiny:0.75,tituba:1.05,tex:1.5,dracula:1.15,dizzy:1};
/* (by skill id; anything else of theirs is as heavy as their plain attack) */
const BLOW_HEFT={karate:1.7,moon:1.55,hurricane:1.35,low:1.15,slam:2.1,shock:1.9,deathroll:1.75,constrict:1.2,coillash:1.3,pounce:1.4,catastrophe:1.8,moonslash:1.5,behind:1.6,inferno:1.7,hellfire:1.2,cooker:1.4};
const WARP=1.45;
const isBlow=A=>!!A&&!!A.team?!!A.blow:!!A&&A.who&&A.kind!=='enemy'&&!A.blink&&!A.loopMs&&(A.kind==='lunge'||A.kind==='kick'||!!A.sk&&physical(A.sk)&&!A.sk.song);
const nbKicks=A=>A.who==='kaitlyn'&&A.kind==='kick'&&typeof nbBatl==='function'&&nbBatl();      /* (hers in Nightbloom dash by themselves) */
/* ---------- how they get there ----------
   A step: [sheet, its frames in turn, share of its part's time, w0, w1, arc, h0, h1]: w how much of the way they are as it starts and ends
   (0 at home, 1 where the blow meets the pest), arc how high it goes over (in a leap), h how far off the ground at its start and end.
   No sheet: the move's own picture as it always plays. A way's parts: in (from the start till the first blow), after (what follows the
   last frame of it), again (the next blow of a chain: over to its pest, if it's another), out (home). hit: the frame the blow lands on.
   to: 'group' stands before all of them; far: no further than this; outMs, afterMs: how long those parts take */
const catBack=[['attack2',[1],0.2,1,1],['attack2',[2],0.5,1,0,16],['attack2',[2,1,0],0.3,0,0]], catIn=[['whirl',[2,3,4],0.26,0,0],['attack2',[12,13,14],0.44,0,1,34]];
/* his coat sweeping past as he goes (the user asked for it, Dec 26): a soft rush of cloth that falls in pitch, the hem fluttering, his boots brushing the ground.
   k: a little higher the second time. A recording can take its place (the moment drac_dash) */
function coatSweep(k=1,ac=AC,out=null){ if(!ac) return; const t=ac.currentTime, L=0.4/k, n=ac.createBufferSource(); n.buffer=wxNoise(); n.loop=true; const go=out||catOut('battle');
  const band=(type,f0,f1,q,pk,at,len)=>{ const f=ac.createBiquadFilter(), g=ac.createGain(); f.type=type; f.Q.value=q; f.frequency.setValueAtTime(f0*k,t); f.frequency.exponentialRampToValueAtTime(f1*k,t+L); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(pk,t+at); g.gain.linearRampToValueAtTime(pk*0.45,t+at+(len-at)*0.45); g.gain.linearRampToValueAtTime(0.0001,t+len); n.connect(f); f.connect(g); return g; };
  band('bandpass',1900,520,0.9,1.2,0.08,L).connect(go); band('lowpass',420,160,0.7,0.5,0.03,L*0.6).connect(go);
  const h=band('highpass',3200,2400,0.5,0.3,0.1,L*1.15), w=ac.createGain(), o=ac.createOscillator(), d=ac.createGain(); w.gain.value=0.6; o.frequency.value=31; d.gain.value=0.4; o.connect(d); d.connect(w.gain); h.connect(w); w.connect(go);
  n.start(t,Math.random()*0.8); n.stop(t+L*1.3); o.start(t); o.stop(t+L*1.3); }
/* Dracula goes home in two quick backdashes along the ground, as Alucard does (the user, Dec 26; for a moment it was a hop): off hard and slowing at once,
   his front foot up and his coat flared (frames of his second slash), a breath, and again. An arc of DASH is that: no height, all its speed at the start; OFF: his push into it, at one speed */
const DASH=-1, OFF=1e-4, dracDash=k=>[['attack2',[2],0.07*k,1,0.85,OFF],['attack2',[10],0.32*k,0.85,0.5,DASH],['attack2',[11],0.07*k,0.5,0.5],['attack2',[2],0.07*k,0.5,0.35,OFF],['attack2',[10],0.32*k,0.35,0,DASH],['attack2',[11,12,13],0.15*k,0,0]], DRAC_DASH=520, DRAC_DONE={attack:13,attack2:12,attack3:19,attack4:27};
const TALL_DIZ=73;              /* (how tall she is in her fight's sheet: TALL in tools/build_dizzy.py) */
const WAYS={
  tituba:{
    attack:{hit:['attack',17],in:[...catIn,['attack2',[15],0.08,1,1],['attack',[13,14,15,16],0.22,1,1]],again:[['attack',[12,14,16],1,0,1]],after:[['attack',[17,18,19,20,21],1,1,1]],afterMs:190,out:catBack,outMs:300},
    attack2:{hit:['attack2',14],in:[['attack2',[2,4,6],0.3,0,0],['attack2',[8,10],0.2,0,0.06],['attack2',[12,13],0.5,0.06,1,30]],again:[['attack2',[5,8,11],0.6,0,0.3],['attack2',[12,13],0.4,0.3,1,14]],after:[['attack2',[14,15,16,17,18,19],1,1,1]],afterMs:230,out:catBack,outMs:300},
    /* Pounce, Fury Swipes, Moonlight Slash: down low, the wiggle, and all the way there; batting away as long as there are hits */
    spell:{hit:['spell',17],in:[['spell',[4,5,7,8,9,10,11,12,13,14],0.54,0,0],['spell',[16],0.1,0,0],['attack2',[13,14],0.36,0,1,42]],after:[['spell',[17,18,19,20,21,22,23,24],1,1,1]],loop:85,afterMs:330,out:catBack,outMs:300},
    whirl:{hit:['whirl',10],in:[['whirl',[1,2,3,4],0.4,0,0],['whirl',[5],0.12,0,0.04],['whirl',[6,7,8,9],0.48,0.04,1,16]],after:[['whirl',[10,11,6,7,8,9],1,1,1]],loop:62,afterMs:190,land:[['whirl',[12,13,14,15],1,1,1]],landMs:220,out:catBack,outMs:300},
    zoom:{lap:true,hit:['zoom',10]}},
  ivy:{
    attack:{hit:['attack',9],in:[['attack',[1,2,3],0.3,0,0],['attack',[4,5,6],0.44,0,0],['attack',[7,8],0.26,0,1]],again:[['attack',[3,5,7],0.6,0,0],['attack',[8],0.4,0,1]],after:[['attack',[9,10],1,1,1]],afterMs:130,out:[['attack',[11,12,13,14],1,1,0]],outMs:260},
    attack2:{hit:['attack2',10],in:[['attack2',[1,2,3,4],0.5,0,0],['attack2',[5,6,7,8,9],0.5,0,1]],again:[['attack2',[3,4],0.4,0,0],['attack2',[5,7,9],0.6,0,1]],after:[['attack2',[10,11,12,13],1,1,1]],afterMs:170,out:[['attack2',[15,16,17,18,19,20,21],1,1,0]],outMs:280},
    lash:{hit:['lash',8],in:[['lash',[1,2,3],0.6,0,0],['lash',[4,5,6,7],0.4,0,1]],after:[['lash',[8,9,10,11,12,13,14,15],1,1,1]],afterMs:430,out:[['lash',[16,17,18,19],1,1,0]],outMs:260}},
  tiny:{attack:{hit:['attack',8],in:[['attack',[2,4,5],0.24,0,0],['attack',[6,7,8,9,10,11,6,7],0.76,0,1,26,0,16]],after:[['attack',[6,9,11,7],1,1,1,0,16,16]],loop:60,jab:14,afterMs:130,out:[['attack',[6,7,8,9,10,11],0.85,1,0,26,16,0],['attack',[13],0.15,0,0]],outMs:420}},
  tex:{
    attack:{far:26,hit:['attack',13],in:[['attack',[1,2,3,4],0.32,0,0],['attack',[5,6,7,8,9],0.42,0,1],['attack',[10,11,12],0.26,1,1]],again:[['attack',[4,7,9,11,12],1,1,1]],after:[['attack',[13,14,15,16],1,1,1]],afterMs:180,out:[['attack',[17,18,19,20,21,22,23],1,1,0]],outMs:320},
    attack2:{far:26,hit:['attack2',15],in:[['attack2',[1,2,3,4,5,7,9],0.62,0,0],['attack2',[11,12,13,14],0.38,0,1]],again:[['attack2',[3,5,8,11,13,14],1,1,1]],after:[['attack2',[15,16,17,18,19],1,1,1]],afterMs:200,out:[['attack2',[20,21,22,23,24,25],1,1,0]],outMs:300},
    stomp:{far:38,hit:['stomp',13],in:[['stomp',[1,2,3,4],0.3,0,0],['stomp',[5,6,7,8,9,10,11],0.58,0,1],['stomp',[12],0.12,1,1]],after:[['stomp',[13,14,15,16],1,1,1]],afterMs:260,out:[['stomp',[17,18,19,20],1,1,0]],outMs:320},
    /* Shell Shock: into his shell, and there like a curling stone */
    spin:{hit:['spin',10],in:[['spin',[1,2,3,14,14],0.36,0,0],['spin',[4,5,6,7,8,9],0.64,0,1]],turns:2,after:[['spin',[10,11,12,13],1,1,0.94]],afterMs:200,out:[['spin',[4,5,6,7,8,9,10,11,12,13],0.72,0.94,0],['spin',[14,15,16,17,18],0.28,0,0]],outMs:620}},
  dracula:{
    /* (his slashes keep their own frames and pace, a chain's too: he glides in as his foot goes out; the last one's played to its end, done: the frame
       he's on guard again, and only then back home (dracDash). The user, Dec 26: he slid home still holding his last swing) */
    attack:{own:true,rush:170}, attack2:{own:true,rush:170},
    spell:{hit:['spell',7],in:[['spell',[1,2,3],0.4,0,0],['spell',[4,5],0.4,0,1],['spell',[6],0.2,1,1]],after:[['spell',[7,8,9,10,11,12],1,1,1]],afterMs:330,out:[['spell',[13,14,15,16,17,18],0.34,1,1],...dracDash(0.66)],outMs:790},
    bats:{hit:['bats',10],in:[['bats',[2,4],0.3,0,0],['bats',[5,6,7,8,9],0.7,0,1]],after:[['bats',[10,11,12,13,14],1,1,1]],loop:80,afterMs:200,out:[['bats',[15,16,17,18],0.8,1,0],['bats',[19,20],0.2,0,0]],outMs:420}},
  /* (the user, Dec 29: she goes up to them like everyone else, but walks: her own limp there, a bite, round, and her limp home. walk: ms a stride) */
  dizzy:{attack:{walk:400,hit:['attack',4],bite:[['attack',[1,2,3],1,1,1]],biteMs:250,after:[['attack',[4,5,6,7],1,1,1]],afterMs:330}}};
/* the skills that go (by id): which way, if not the sheet they play; 'group' before all of them */
const WAY_SKILL={snitch:{},pounce:{},swipes:{to:'group'},moonslash:{to:'group'},burglar:{to:'group'},catastrophe:{to:'group'},zoomies:{},
  constrict:{},deathroll:{},coillash:{to:'group'},peck:{to:'group'},slam:{},cooker:{to:'none'},shock:{},snack:{},bats:{to:'group'}};
/* Kaitlyn's hop, in each of her looks, from frames of her other moves: down, up and over, down; and back the same way */
const HOP={
  plain:{ms:[220,0.2,340],in:[['moon',[3],0.2,0,0.03],['kick2',[4,5],0.6,0.03,1,1],['moon',[13],0.2,1,1]],out:[['moon',[13],0.2,1,0.97],['hurricane',[15],0.55,0.97,0,1],['hurricane',[16,17],0.25,0,0]]},
  bikini:{ms:[220,0.2,340],in:[['hurricane',[2],0.2,0,0.03],['moon',[9],0.6,0.03,1,1],['moon',[17],0.2,1,1]],out:[['moon',[17],0.2,1,0.97],['hurricane',[16],0.55,0.97,0,1],['hurricane',[17,18],0.25,0,0]]},
  nb:{ms:[165,0.15,260],in:[['moon',[2],0.18,0,0.03],['kick2',[4,5],0.62,0.03,1,1],['moon',[15],0.2,1,1]],out:[['moon',[15],0.2,1,0.97],['hurricane',[17],0.55,0.97,0,1],['moon',[16,17],0.25,0,0]]},
  sd:{ms:[220,0.2,340],in:[['karate',[4],0.2,0,0.03],['karate',[8,9],0.6,0.03,1,1],['karate',[21],0.2,1,1]],out:[['karate',[4],0.2,1,0.97],['karate',[19],0.55,0.97,0,1],['karate',[21],0.25,0,0]]},
  cb:{ms:[220,0.2,340],in:[['hop',[0],0.2,0,0.03],['hop',[1,2],0.6,0.03,1,1],['hop',[4],0.2,1,1]],out:[['hop',[0],0.2,1,0.97],['hop',[3],0.55,0.97,0,1],['hop',[4],0.25,0,0]]}};      /* (sd: her sundress, 132-sundress.js; cb: her winter coat, 144-coat-fights.js) */
/* her kicks once she's there: [frames before, ms], [frames from the blow on, ms], [frames back to her stance, ms]. The time each blow
   lands is about what it was: the hop goes where the row's first frames, her just standing there, were */
const KICK_WAY={
  plain:{kick:[[4,5,6,7],200,[8,9],150,[10,11,12,13],160],karate:[[2,3,4,5,6,7,8],430,[9,10,11,12],240,[13,14,15],170],moon:[[1,2,3,4,5,6,7,8],500,[9,10,11,12],260,[13,14],110],low:[[3,4,5],190,[6,7,8],150,[9,10,11,12],160],kick2:[[3,4,5,6,7,8,9],320,[10,11,12,13],200,[14,15,16,17,18,19],210],
    hurricane:{rise:[1,1,2],ground:0.24,spin:[3,4,5,6,7],hit:8,round:[8,9,10,11,12],end:[13,14,5,6,7,8,9,10,11,14],land:[15,16,17,18],ms:440,h:24}},
  bikini:{kick:[[8,9,10,11],220,[12],150,[13,14,15,16],170],karate:[[3,4,5,6,7,8,9,10,11,12],560,[13,14,15,16],250,[17,18,19],160],moon:[[7,8,9,10,11],430,[12,13,14,15,16],280,[17],90],kick2:[[3,4,5,6,7,8,9,10],330,[11,12,13,14,15],210,[16,17,18,19,20,21,22],220],
    hurricane:{rise:[1,2,3],ground:0.3,spin:[4,5,7,8,10],hit:11,round:[11,13,14,8,10],end:[12,13,14,7,8,10,11,13,14,15],land:[16,17,18],ms:440,h:0}},
  nb:{kick:[[3,4,5,6,7,8],180,[9,10],110,[11,12,13,14],110],karate:[[1,2,3,4,5,6,7,8,9,10],340,[11,12,13,14],170,[15,16,17],110],moon:[[3,4,5,6,7,8],350,[9,10,11,12,13],230,[14],70],low:[[3,4,5,6,7],170,[8,9],110,[10,11,12,13],110],kick2:[[3,4,5,6,7,8,9],220,[10,11,12,13],140,[14,15,16,17,18],130],
    hurricane:{rise:[0,1,2],ground:0.26,spin:[3,4,6,7,9],hit:10,round:[10,11,12,14],end:[15,16,8,9,10,11,12,14,16],land:[17,18],ms:330,h:12}},
  sd:{kick:[[4,5,6,7,8],200,[9,10,11],150,[12,13,14,15,16,17],170],karate:[[3,4,5,6,7,8,9,10],430,[11,12,13,14,15,16],250,[17,18,19,20,21],180],moon:[[2,3,4,5,6,7,8],480,[9,10,11,12,13,14,15,16],320,[17,18,19],120],low:[[3,4,5,6,7],190,[8,9,10],150,[11,12,13,14,15,16],160],kick2:[[3,4,5,6,7,8],310,[9,10,11,12,13],200,[14,15,16,17,18,19,20],210],
    hurricane:{rise:[1,2,3],ground:0.28,spin:[4,5,6,7],hit:8,round:[8,9,10,12,13,14,15],end:[15,5,6,7,8,9,10,12,13,14,15,16],land:[17,18,19],ms:440,h:14}},
  cb:{kick:[[4,5,6,7,8],200,[9,10,11,12],150,[13,14,15,16,17],170],karate:[[2,3,4,5,6,7,8],430,[9,10,11,12,13,14,15],280,[16,17,18,19],150],moon:[[1,2,3,4,5,6,7,8],470,[9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25],640,[26,27,28],150],low:[[2,3,4,5,6,7],190,[8,9,10],150,[11,12,13,14,15,16],160],kick2:[[3,4,5,6,7,8],310,[9,10,11,12,13],200,[14,15,16,17,18,19,20],210],
    hurricane:{rise:[1,2,3],ground:0.28,spin:[4,5,6,7,8,9,10,11],hit:12,round:[12,13,14,7,8,9,10,11],end:[12,13,14,7,8,9,10,11],land:[17,18,19],ms:440,h:14}}};
const kLook=()=>batlBikini()?'bikini':fightFit()||'plain';
/* how far past their feet's middle a picture reaches, at size 1 */
function reachOf(id,sheet,i){
  if(id==='kaitlyn'){ const r=batlRow(sheet), F=r&&r.R.f[clamp(i,0,r.R.n-1)]; return F?(F[4]+F[2])*2/SC/(r.hd||1):40; }
  const a=PARTY_ART[id]&&PARTY_ART[id][sheet], r=a&&a.f&&a.f[clamp(i,0,a.f.length-1)]; return r?(-a.ax+(r[5]||0)+r[2])*2/SC/(r[4]?OWN_HD[r[4]]||1:1):24; }
/* where they stand to strike pest f (null: before all of them), from home {x,y}: reach past their middle, far: at most */
function waySpot(W,f){
  const me=W.home, L=f?[f]:B.foes.filter(q=>q.hp>0||q.linger), P=L.length?L:B.foes, bx=P.map(foeBox), sp=P.map(foeSpot);
  const y=sp.reduce((a,q)=>a+q.y,0)/sp.length, z=wayZ(W,y-me.y), to=Math.min(...bx.map(r=>r.x+r.w*(W.deep||0.3))), x=to-me.x-W.reach*me.s*z, X=clamp(x,0,W.far||1e4), k=x>0?X/x:0;
  return {x:X,y:(y-me.y+(f?1.5:0))*(W.far?Math.min(1,k)*0.6:1)}; }
/* their size where they are now against at home (the field's depth) */
const wayZ=(W,dy)=>depthScale(W.home.y0+dy)/depthScale(W.home.y0);
const wayEase=u=>u*u*(3-2*u);
/* a move's way, made as it starts: A.way {segs, home, spots} */
function wayMake(A){
  if(!A.who||A.kind==='enemy'||A.blink||A.mate||        /* (a friend hit, aimed at or confused: from where they stand) */
    A.kind!=='kick'&&A.kind!=='lunge'&&A.kind!=='spell'||typeof A.tgt==='string'||!B||B.over) return;
  const id=A.who, sk=A.sk, own=sk&&WAY_SKILL[sk.id]; if(sk&&!own&&A.kind!=='kick') return;
  const s=slotOf(id), home={x:s.x,y:s.y,s:s.s*(MEMBER_SIZE[id]||1),y0:PARTY_SPOTS[B.spot[id]!==undefined?B.spot[id]:2][1]}, f=A.tgt&&typeof A.tgt==='object'?A.tgt:null;
  const W={segs:[],home,reach:40,far:0,none:false,deep:A.kind==='kick'&&A.kickVar!=='moon'&&A.kickVar!=='hurricane'?0.46:0.3}, S=A.slashes; let t=0;
  const add=(st,ms,from,to)=>{ for(const [sheet,fr,sh,w0,w1,arc=0,h0=0,h1=0] of st){ const d=Math.max(1,ms*sh); W.segs.push({t0:t,t1:t+d,sheet,fr,w0,w1,arc,h0,h1,from,to}); t+=d; } };
  const upTo=T=>{ if(W.segs.length) W.segs[W.segs.length-1].t1=T; t=T; };
  if(A.kind==='kick'){
    const K=kLook(), H=HOP[K], V=S?S[0].k:A.kickVar||'kick', all=!f, R=KICK_WAY[K][V]; if(!R||!batlRow(V)) return;
    if(V==='hurricane'){ W.reach=reachOf(id,V,R.hit); W.spots=[waySpot(W,null)]; const n=A.sk0&&A.sk0.spins||2, gap=nbSpinGap(), h=R.h;
      /* (the user, Dec 26: right through them, down behind the last of them, and then the hop back; in the air at one steady pace and along one arc
         (W.air, read by wayAt), a turn more on the way in when they're far, so the first blow still lands among them) */
      const sx=Math.max(26,W.spots[0].x), L=liveFoes().length?liveFoes():B.foes, past=Math.min(FX1()-30,Math.max(...L.map(foeBox).map(r=>r.x+r.w))+26)-home.x, sh=Math.max(0.12,past/sx-1);
      W.spots[0]={...W.spots[0],x:sx};      /* (on a tall screen they're almost beside her: the way past them is measured from this) */
      const T0=A.dur*A.hitK, pass=gap*(n-1)+(A.twin?TWIN_GAP:0), tail=60; let fly=T0*(1-R.ground), turns=0; while(turns<2&&(1+sh)*fly/(fly+pass+tail)<0.74){ fly+=gap; turns++; }
      add([[V,R.rise,1,0,0,0,0,0]],T0*R.ground,-1,0); const up0=t; add([[V,R.spin,1,0,0]],T0*(1-R.ground),-1,0); for(let i=0;i<turns;i++) add([[V,R.round,1,0,0]],gap,-1,0); const hit=t;
      const N=Math.max(1,Math.round(pass/gap)); for(let i=0;i<N;i++) add([[V,R.round,1,0,0]],pass/N,-1,0); add([[V,R.round.slice(0,Math.max(1,Math.round(R.round.length*tail/gap))),1,0,0]],tail,-1,0);
      W.air={t0:up0,t1:t,w:1+sh,top:h+12}; add([[V,R.land,1,1+sh,1+sh]],190,-1,0);
      const D=Math.hypot(sx*(1+sh),W.spots[0].y); add(H.out.map(q=>[q[0],q[1],q[2],q[3]*(1+sh),q[4]*(1+sh),q[5]?clamp(D*0.2,30,WIDE?64:50):0]),clamp(H.ms[0]+D*H.ms[1]*0.7,H.ms[0],H.ms[2]*1.35),-1,0); A.dur=t; A.hitK=hit/t; A.way=W; return; }
    const spotsOf=i=>{ W.reach=reachOf(id,S?S[i].k:V,(KICK_WAY[K][S?S[i].k:V]||R)[2][0]); return waySpot(W,S&&i?A.next&&A.next[i]||f:f); };
    W.spots=[all?(W.reach=66,waySpot(W,null)):spotsOf(0)]; W.spotOf=spotsOf;
    const D=Math.hypot(W.spots[0].x,W.spots[0].y), hop=clamp(H.ms[0]+D*H.ms[1]*0.6,H.ms[0],H.ms[2]), high=clamp(D*0.17,12,WIDE?50:40), up=L=>L.map(q=>q[5]?[...q.slice(0,5),high]:q);
    add(up(H.in),hop,-1,0);
    if(S){ for(let i=0;i<S.length;i++){ const Q=KICK_WAY[K][S[i].k]||R, v=S[i].k, q=0.8, more=i<S.length-1; if(i) add([[v,Q[0].slice(1),1,0,1]],Q[1]*q,i-1,i); else add([[v,Q[0],1,1,1]],Q[1]*q,-1,0); S[i].t0=i?W.segs[W.segs.length-1].t0:0; S[i].hit=t; add([[v,Q[2],1,1,1]],more?Q[3]*0.8:Q[3],-1,i); if(!more) add([[v,Q[4],1,1,1]],Q[5],-1,i); else add([[v,Q[4].slice(0,2),1,1,1]],60,-1,i); S[i].t1=t; }
      add(up(H.out),hop*1.05,-1,S.length-1); A.hitK=S[0].hit/t; A.dur=t; A.way=W; return; }
    add([[V,R[0],1,1,1]],R[1],-1,0); const hit=t; add([[V,R[2],1,1,1]],Math.max(R[3],A.twin?TWIN_GAP+90:0),-1,0); add([[V,R[4],1,1,1]],R[5],-1,0); add(up(H.out),hop*1.05,-1,0);
    A.dur=t; A.hitK=hit/t; A.way=W; return; }
  /* the friends: their blows land just when they did */
  const name=S?S[0].k:A.pose==='attack'||A.kind==='lunge'&&!A.pose?'attack':A.pose&&A.pose!=='victory'?A.pose:A.kind==='spell'?'spell':'attack', Y=WAYS[id]&&WAYS[id][name]; if(!Y) return;
  if(!Y.own&&!(PARTY_ART[id]&&PARTY_ART[id][name]&&poseReady(PARTY_ART[id][name]))) return;
  const h=S?S[0].hit:animHit(A), n=sk&&sk.pecks||1, last=S?S[S.length-1].hit:h+(n-1)*FLURRY_GAP+(A.twin?TWIN_GAP:0), to=own&&own.to, mode=to==='group'||!f&&to!=='none'?null:f; W.none=to==='none';
  if(Y.lap){ const a=PARTY_ART[id][name].f.length, d=A.loopMs||A.dur; W.lap=true; W.spots=[{x:FX1()+80-home.x,y:0}]; const run=[8,9,10,11,12,13,14,15,16,17,18,19];
    add([[name,[1,3,5],0.2,0,0],[name,run,0.38,0,1],[name,run,0.3,-1,0],[name,[20,a-1],0.12,0,0]],d,-1,0); A.way=W; return; }
  W.far=Y.far||0; const hitOf=i=>{ const w=S?WAYS[id][S[i].k]||Y:Y; return w.own?[S?S[i].k:name,Math.round(chainLand(id,S?S[i].k:name)*chainN(id,S?S[i].k:name))]:w.hit; };
  const spotOf=i=>{ const q=hitOf(i); W.reach=Y.own?72:reachOf(id,q[0],q[1])*(q[0]==='spell'&&id==='dracula'?0.35:q[0]==='bats'?0.3:q[0]==='whirl'?0.5:1); return waySpot(W,S&&i?A.next&&A.next[i]||f:mode); };
  W.spots=[spotOf(0)]; W.spotOf=spotOf; W.jab=Y.jab&&n>1?{at:h,till:last,by:Y.jab}:null;
  if(Y.walk){                                     /* (as far as it is, at one easy pace: her feet keep to the ground; frames of the row carry on from leg to leg) */
    const a=PARTY_ART[id], R=a.walk, st=TALL_DIZ*2/SC*home.s*0.95, per=R.f.length/3; let k=0;
    const leg=(row,d,from,to,w0,w1,quick=1)=>{ const n=Math.max(2,Math.round(Math.abs(d)/st*per)), f=Array.from({length:n},(_,i)=>(k+i)%R.f.length); k+=n; add([[row,f,1,w0,w1,1e-5]],Math.min(1700,n/per*Y.walk)*quick,from,to); };
    const N=S?S.length:1; let last0=0;
    for(let i=0;i<N;i++){ const T0=t; if(i) W.spots[i]=null; const p=W.spots[0]; leg('walk',i?st*0.4:Math.hypot(p.x,p.y),i?i-1:-1,i,0,1); add(Y.bite,Y.biteMs,-1,i); if(S){ S[i].t0=T0; S[i].hit=t; } if(!i) last0=t; add(Y.after,i<N-1?Y.afterMs*0.7:Math.max(Y.afterMs,(n-1)*FLURRY_GAP+(A.twin?TWIN_GAP:0)+90),-1,i); if(S) S[i].t1=t; }
    leg('back',Math.hypot(W.spots[0].x,W.spots[0].y),-1,N-1,1,0,0.92); A.dur=t; A.hitK=last0/t; W.slow=true; A.way=W; return; }
  if(Y.own&&!S) return;                                                    /* (his chain's sheets not in yet: struck from where he stands) */
  if(Y.own){ const M=(ms,w0,w1,i)=>add([[null,null,1,w0,w1]],ms,-1,i); M(Math.max(1,h-Y.rush),0,0,0); M(h-t,0,1,0);
    for(let i=1;i<S.length;i++){ const q=S[i].hit; M(Math.max(1,q-t-130),1,1,i-1); add([[null,null,1,0,1]],q-t,i-1,i); }
    const z=S[S.length-1], n=DRAC_DONE[z.k], e=Math.max(last+120,n!=null&&n<z.z?z.t0+(n+1-z.a)*z.ms+(z.h?z.h[1]:0):z.t1); M(e-t,1,1,S.length-1); add(dracDash(1),DRAC_DASH,-1,S.length-1); A.dur=t; A.hitK=S[0].hit/t; A.way=W; return; }
  const loopTo=(st,T)=>{ const [sheet,fr,,w0,w1,arc,h0,h1]=st[0], N=Math.max(1,Math.round((T-t)/(Y.loop||90))), q=Array.from({length:N},(_,i)=>fr[i%fr.length]); add([[sheet,q,1,w0,w1,arc,h0,h1]],T-t,-1,W.k||0); };
  { const I=Y.turns?Y.in.map((q,i)=>i===Y.in.length-1?[q[0],[...q[1],10,11,12,13,...q[1]],...q.slice(2)]:q):Y.in; add(I,h,-1,0); upTo(h); }
  if(S) for(let i=1;i<S.length;i++){ const P=WAYS[id][S[i-1].k]||Y, Q=WAYS[id][S[i].k]||Y, g=S[i].hit-S[i-1].hit; W.k=i-1; add(P.after,Math.min(P.afterMs,g*0.4),-1,i-1); add(Q.again||Q.in,S[i].hit-t,i-1,i); upTo(S[i].hit); }
  W.k=S?S.length-1:0; const Z=S?WAYS[id][S[W.k].k]||Y:Y, e=Math.max(last+(n>1||A.twin?80:0),last-0+(n>1?0:Z.afterMs));
  if(Y.loop) loopTo(Z.after,e); else add(Z.after,e-t,-1,W.k); if(Z.land) add(Z.land,Z.landMs,-1,W.k); add(Z.out,Z.outMs,-1,W.k);
  if(!A.loopMs){ const hit=A.hitAt!=null?null:h; A.dur=Math.max(A.dur,t); if(hit!=null) A.hitK=h/A.dur; } else A.dur=Math.max(A.dur,t);
  A.way=W; }
/* where it has them at t ms, and what they look like: {x, y (from home), up, sheet, i} */
function wayAt(A,t){
  const W=A.way, L=W.segs; if(t>=L[L.length-1].t1) return {x:0,y:0,up:0,sheet:null}; const g=L.find(q=>t<q.t1), u=clamp((t-g.t0)/(g.t1-g.t0),0,1);
  const P=i=>{ if(i<0) return {x:0,y:0}; if(!W.spots[i]) { if(!(A.next&&A.next[i])) return P(i-1); W.spots[i]=W.spotOf(i); } return W.spots[i]; };
  const a=P(g.from), z=P(g.to), w=g.w0+(g.w1-g.w0)*(g.arc===DASH?1-Math.pow(1-u,2.4):g.arc?u:wayEase(u)); let x=a.x+(z.x-a.x)*w, y=a.y+(z.y-a.y)*(W.air?Math.min(1,w):w);
  if(W.air&&t>=W.air.t0&&t<W.air.t1){ const q=W.air, v=(t-q.t0)/(q.t1-q.t0), s=W.spots[0]; return {x:s.x*q.w*v,y:s.y*Math.min(1,q.w*v),up:q.top*4*v*(1-v),sheet:g.sheet,i:g.fr[Math.min(g.fr.length-1,Math.floor(u*g.fr.length))],g}; }
  if(W.none) x=y=0; if(W.lap&&w<0){ x=w*(W.home.x-FX0()+80); y=0; }
  if(W.jab&&t>W.jab.at&&t<W.jab.till+60) x-=Math.abs(Math.sin((t-W.jab.at)/FLURRY_GAP*Math.PI))*W.jab.by;
  return {x,y,up:g.h0+(g.h1-g.h0)*u+(g.arc>0?Math.sin(u*Math.PI)*g.arc:0),sheet:g.sheet,i:g.fr?g.fr[Math.min(g.fr.length-1,Math.floor(u*g.fr.length))]:0,g}; }
/* the party's places this frame moved by it (drawBattleScene; p.lift: up off their shadow), copies of them a moment ago behind (p.ghosts:
   each as they were then), and dust where they push off and come down */
function dashParty(L){
  const A=B.anim, W=A&&A.way; if(!FX2||!W||A.t<0) return; const p=L.find(q=>q.id===A.who); if(!p||p.flip) return;
  const s=wayAt(A,A.t), g=[]; for(const [d,a] of [[96,0.12],[62,0.2],[30,0.32]]){ if(A.t<d||W.slow) continue; const q=wayAt(A,A.t-d); if(Math.hypot(q.x-s.x,q.y-s.y)>9) g.push({x:p.x+q.x,y:p.y+q.y-q.up,a,t:A.t-d}); }
  if(s.g!==W.last){ const was=W.last; W.last=s.g; if(s.g&&s.g.arc===OFF){ wayDust(p.x+s.x+10,p.y+s.y,0.6); if(!(sfxAt('drac_dash')>0)) coatSweep(s.g.w0>0.7?1:1.14); } if(was&&was.arc>14||s.g&&s.g.arc>14) wayDust(p.x+s.x,p.y+s.y,A.who==='kaitlyn'?1:0.6); }
  p.ghosts=g; p.among=s.x>30&&(A.who==='kaitlyn'||A.who==='dracula');            /* (a small one behind a nearer pest would be lost: they're drawn over it) */
   p.x+=s.x; p.y+=s.y; p.lift=s.up; W.dy=s.y; }
/* (what heals them on the way, Dracula's Midnight Snack, shows where they are, not where they started) */
{ const m0=mendMember; mendMember=function(id,h){ const A=B&&B.anim; if(!FX2||!A||A.who!==id||!A.way||B.over) return m0(id,h); const s=wayAt(A,Math.max(0,A.t)), at=slotOf;
    slotOf=function(q){ const p=at(q); return q===id?{...p,x:p.x+s.x,y:p.y+s.y-s.up}:p; }; try{ return m0(id,h); } finally{ slotOf=at; } }; }
function wayDust(x,y,k){ if(typeof seaFight==='function'&&seaFight()) return; for(let i=0;i<7*k;i++) glow({x:x+rnd(-14,14)*k,y:y+rnd(-2,2),vx:rnd(-0.05,0.05),vy:-rnd(0.004,0.025),size:rnd(3,6)*k,life:rnd(260,480),col:i%3?'#d8c8a8':'#fff2d8',fin:true,a:0.35}); }
/* (drawMember) bigger as they come nearer the front of the field */
const waySize=id=>{ const A=B.anim, W=FX2&&A&&A.who===id&&A.way; return W&&W.dy?wayZ(W,W.dy):1; };
/* (drawMemberAt) the way's own picture for now, if it has one: true once drawn */
function wayDraw(c,id,x,y){
  const A=B.anim; if(!FX2||!A||A.who!==id||!A.way||A.t<0||B.over||!standing(id)) return false; const s=wayAt(A,A.t);
  if(!s.sheet){ if(s.g) return false; drawStance(c,id,x,y); return true; }
  if(id==='kaitlyn'){ drawBattleRow(c,s.sheet,s.i,x,y); return true; }
  const a=PARTY_ART[id][s.sheet]; if(!a||!poseReady(a)) return false; partyFrame(c,a.f[Math.min(a.f.length-1,s.i)],a.ax,a.ay,x,y); return true; }
/* how far through its frames a move is drawn, k of the way through its time: the blow on the frame it always landed on */
function warpK(A,k){ if(!FX2||!isBlow(A)||A.slashes||nbKicks(A)||A.kickVar==='hurricane'||!(A.hitK>0)) return k; return k<A.hitK?A.hitK*Math.pow(k/A.hitK,WARP):k; }
{ const f0=slashFrame; slashFrame=function(A){ const S=A.slashes; if(!FX2||!S||nbKicks(A)) return f0(A);          /* (each of a plain attack's swings the same way) */
    const t=Math.max(0,A.t), s=S.find(q=>t<q.t1)||S[S.length-1], h=s.hit-s.t0, u=t-s.t0; if(!(h>0)||u>=h) return f0(A);
    const a0=A.t; A.t=s.t0+h*Math.pow(Math.max(0,u)/h,1.3); try{ return f0(A); } finally{ A.t=a0; } }; }
/* a pest's own lunge: d its full reach (below 0: toward them); h: when it lands */
function foeLunge(A,k,d){ const h=A.hitK||0.55; if(!FX2||A.multi) return Math.sin(k*Math.PI)*d;
  if(k<h*0.45) return -d*0.22*Math.sin(k/(h*0.45)*Math.PI); if(k<h) return d*Math.pow((k-h*0.45)/(h*0.55),2.6); if(k<h+0.12) return d; const u=(k-h-0.12)/(0.88-h); return d*Math.pow(1-clamp(u,0,1),2); }
/* what flies off a blow, the way it was struck (dir 1: to the right) */
function blowFx(x,y,w,dir,cols){
  const n=Math.round(5+w*5); for(let i=0;i<n;i++){ const a=rnd(-0.5,0.5), v=rnd(0.22,0.5)*(0.7+w*0.3);
    glow({x:x-dir*4,y:y+rnd(-8,8),vx:dir*Math.cos(a)*v,vy:Math.sin(a)*v*0.8-0.03,drag:0.1,g:0.0003,size:rnd(3,5.5),life:rnd(240,430),col:cols[i%cols.length],streak:true}); }
  if(w>=1.5) glow({x,y,ring:true,r0:10,r1:26+26*w,w:3+w,life:420,col:cols[0]}); }
const BLOW_COL=['#fff6dc','#ffd880','#ffb050'], HURT_COL=['#ffe8e0','#ff9a80','#ff7060'];
function punchCam(w){ const z=0.013*w; if(!B.punch||B.punch.z*(1-B.punch.t/B.punch.ms)<z) B.punch={t:0,ms:210+60*w,z}; }
const punchZ=dt=>{ const P=B&&B.punch; if(!P) return 1; P.t+=dt; if(P.t>=P.ms){ B.punch=null; return 1; } const u=P.t/P.ms; return 1+P.z*(u<0.12?u/0.12:Math.pow(1-(u-0.12)/0.88,2)); };
/* a blow the party takes: how heavy, by how much of them it took (a tenth of their HP is a usual one), and what of it shows: braced, it's a clang on a
   shield, not a knock */
const hurtHeft=(dmg,max,charged,boss)=>clamp(dmg/Math.max(1,max)*7.5,0.35,2.2)+(charged?0.5:0)+(boss?0.2:0);
function hurtFx(id,w,braced,more){ const s=slotOf(id), k=more?0.6:1;
  B.stopT=Math.max(B.stopT||0,more?Math.min(66,30+22*w):34+42*w); quake((0.9+1.35*w)*k*(braced?0.7:1),150+85*w);
  if(w>0.7) blowFx(s.x+8*s.s,(s.y+headOf(id))/2,Math.min(2,w)*k,-1,braced?['#e8f6ff','#9ad4ff','#6aa8e8']:HURT_COL); if(w>1.25&&!more) punchCam(w*0.8); }
/* how heavy this move's blows are, and whether this is its last */
const heftOfMove=A=>A&&A.team?A.heft||1.2:A?(A.sk&&BLOW_HEFT[A.sk.id])||(A.who==='kaitlyn'&&A.kind==='kick'&&BLOW_HEFT[A.kickVar])||HEFT[A.who]||1:1;
{ const a0=anim; anim=function(kind,dur,onHit,extra){ const tw=!!B.twin, r=a0(kind,dur,onHit,extra), A=B.anim; if(A){ A.sk=B.nowSk||null; A.kickVar=kind==='kick'?B.kickVar||'kick':null; A.twin=tw; if(FX2) wayMake(A); } B.nowSk=null; return r; };
  const u0=useSkill; useSkill=function(sk,f,to){ if(sk.hitsBy) sk={...sk,pecks:ri(...sk.hitsBy),hitsBy:null}; B.nowSk=sk; const r=u0(sk,f,to); if(B) B.nowSk=null; return r; };
  const h0=hitFoe; hitFoe=function(f,dmg,label){
    const s0=B.stopT||0, r=h0(f,dmg,label); if(!FX2||!B||!(r>0)||B.turn==='enemy') return r;
    const A=B.anim, crit=f.hitBig, w=heftOfMove(A)*(crit?1.25:1), more=moreHits(), blow=isBlow(A), k=(more?0.55:1)*(blow?1:0.7);
    f.knock=clamp(w*(more?0.6:1),0.5,2);
    B.stopT=Math.max(s0,more?Math.min(72,34+22*w):Math.min(195,44+48*w+(crit?26:0)));      /* (set afresh: a flurry flows, its last blow stops) */
    quake((1.1+1.75*w)*k+(crit?1.6:0),170+90*w);
    if(blow){ const q=foeBox(f); blowFx(q.x+q.w*0.36,q.y+q.h*0.5,w*k,1,BLOW_COL); }
    if(!more||w>1.6) punchCam(w*k*(crit?1.3:1)); return r; }; }
