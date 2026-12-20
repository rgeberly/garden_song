/* ================================================================
   THE EFFECT TESTER  (?fxtest on the end of the address)
   ================================================================
   A fight that never ends, with everyone at Lv.14 (like ?alltest; nothing is saved), and a
   panel down the right: pick a move, give it an effect sheet (EFFECTS: the art folder's
   effects/library/ and effects/<move name>.png, tools/build_effects.py), and set where it
   plays, how big, how fast... (FX_USE, FX_DEF in js/12-battle.js). Preview plays it at once;
   using the move in the fight shows it for real, since the fight reads the same settings.
   Save writes them all to js/data/fxuse.js (only with python serve.py running). */
const FXT={key:null,saved:null,tough:true,auto:true,on:'move',pv:null,seen:{},playing:null};
/* every move that can have an effect: {grp, name, key, user ('kaitlyn', a friend, 'foe'),
   tg ('foe' one pest, 'foes' every pest, 'party', 'one' one member, 'self'), hits, sk} */
function fxMoves(){
  const L=[], seen=new Set(), add=o=>{ o.key=o.key||soundKey(o.name); if(seen.has(o.grp+o.key)) return; seen.add(o.grp+o.key); L.push(o); };
  /* (mv: Kaitlyn's move; attack: a plain attack; pep: a Pep Rally; sps: the pests that have it) */
  MOVES.forEach(mv=>add({grp:"Kaitlyn",name:mv.name,user:'kaitlyn',mv,attack:mv.id==='kick',tg:mv.pow>0?(mv.all||mv.hits?'foes':'foe'):'party',hits:mv.hits||0}));
  ['ivy','tiny','tituba','tex','dracula'].forEach(id=>{ const I=PARTY_INFO[id];
    add({grp:I.name,name:I.attack,user:id,attack:true,tg:id==='tiny'?'party':'foe'});
    (ALLY_SKILLS[id]||[]).forEach(sk=>add({grp:I.name,name:sk.name,user:id,sk,hits:sk.pecks||0})); });
  PEP_SONGS.forEach(s=>add({grp:"Pep Rallies",name:s.name,user:'kaitlyn',pep:s,tg:s.pow||s.bindAll?'foes':'party'}));
  const pests={};
  /* (one with a party move's name, Bite, has an entry for each pest, keyed by its species: rat_bite;
     it never shares the friend's: fxKeys) */
  Object.keys(PESTS).forEach(sp=>(PESTS[sp].skills||[]).forEach(sk=>{ const own=partyMoveKeys().has(soundKey(sk.name)), k=soundKey(own?sp+' '+sk.name:sk.name);
    if(!['hit','all','multi','steal','heal','guard','charge','hide'].includes(sk.kind)) return;   /* (not the crops they eat) */
    const p=pests[k]||(pests[k]={name:sk.name,key:k,label:own?sk.name+" ("+PESTS[sp].name+")":null,sk,who:[],sps:[]}); p.who.push(PESTS[sp].name); p.sps.push(sp); }));
  Object.values(pests).sort((a,z)=>(a.label||a.name)<(z.label||z.name)?-1:1).forEach(p=>add({grp:"Pests",name:p.name,key:p.key,label:p.label,user:'foe',pestSkill:p.sk,sps:p.sps,
    tg:p.sk.kind==='all'?'party':['hit','steal','multi'].includes(p.sk.kind)?'one':'self',hits:p.sk.kind==='multi'?p.sk.hits:0,
    note:p.who.join(", ")}));
  /* (act: Meditate, Focus, or an item eaten or drunk) */
  add({grp:"Actions",name:"Meditate",user:'kaitlyn',act:'meditate',tg:'self',note:"Kaitlyn meditates"});
  add({grp:"Actions",name:"Focus",user:'kaitlyn',act:'focus',tg:'self',note:"Kaitlyn focuses"});
  add({grp:"Actions",name:"Food item",user:'kaitlyn',act:'food',tg:'one',note:"anything eaten in a fight: a crop, a snack"});
  add({grp:"Actions",name:"Drink item",user:'kaitlyn',act:'drink',tg:'one',note:"anything drunk in a fight: coffee, tea, cider..."});
  /* (dfields: the settings its drawn look takes, if not all of FXT_DRAWN) */
  add({grp:"Everyone",name:"heal",user:'kaitlyn',tg:'one',note:"anyone healed",dfields:['size','dx','dy','gain','spin']});
  Object.keys(STATUS).forEach(k=>add({grp:"Everyone",name:k,user:'foe',tg:'one',note:"a trouble: "+STATUS[k].name}));
  /* (defeatFx: as a beaten pest starts to fade; a boss's as Defeated's while it has nothing set) */
  add({grp:"Everyone",name:"Defeated",user:'foe',tg:'foe',note:"a pest beaten",dfields:['size','dx','dy','gain','spin']});
  add({grp:"Everyone",name:"Boss defeated",user:'foe',tg:'foe',note:"a boss beaten (as Defeated while this has nothing set)",dfields:['size','dx','dy','gain','spin']});
  return L;
}
const fxMove=()=>FXT.moves.find(o=>o.grp+o.key===FXT.sel);
/* the fight: n pests of a kind (or the garden's mix), tough enough never to be beaten */
const FXT_MIX=['raccoon','beetle','crow','rat','crab'];
function fxFight(n,sp){
  if(G.scene==='title'){ newGameState(); startGame(); }
  n=clamp(n||3,1,5); const kinds=sp&&PESTS[sp]?Array(n).fill(sp):FXT_MIX.slice(0,n);
  if(G.scene==='battle'&&B){ B.over='flee'; }
  G.scene='world'; B=null;
  startBattle({species:kinds[0],lv:PESTS[kinds[0]].lv,x:0,y:0},kinds,true);
  fxTough(); fxRefill(); B.introT=null;
}
function fxTough(){ if(!B||!FXT.tough) return;
  B.foes.forEach(f=>{ if(!f.fxTough){ f.fxTough=true; f.maxhp*=100; f.hp=f.maxhp; } }); }
function fxRefill(){
  if(!B) return;
  B.party.forEach(id=>{ const M=member(id); M.hp=M.maxhp; M.mp=id==='kaitlyn'?maxMp():memberMaxMp(id); if(B.st[id]) B.st[id]={}; });
  B.foes.forEach(f=>{ f.hp=f.maxhp; f.fade=0; });
  G.pep=PEP_MAX;
}
/* each frame: keep everyone up while Tough is on */
function fxTick(){
  if(!FX_TEST||!B||G.scene!=='battle') return;
  const A=B.anim, o=fxMove();                           /* (the playing move's usual length and frames, for Timing) */
  if(A&&A.base&&o&&FXT.playing===o.grp+o.key&&(o.user==='foe'?A.kind==='enemy':A.who===(B.party.includes(o.user)?o.user:'kaitlyn'))){
    const n=animFrames(A), was=FXT.seen[o.key];
    if(!was||was.base!==A.base||was.n!==n||was.hit0!==A.hit0||was.atEnd!==!!A.atEnd){
      FXT.seen[o.key]={base:A.base,n,hit0:A.hit0,atEnd:!!A.atEnd,heard:was&&was.heard||[]}; fxShowTime(); }
    FXT.anim=A; FXT.animKey=o.key; }
  /* (the usual sounds it played: the anim keeps them after it's done) */
  const H=FXT.anim&&FXT.anim.heard, S=H&&FXT.seen[FXT.animKey];
  if(S){ const add=[...H].filter(k=>!S.heard.includes(k)); if(add.length){ S.heard=S.heard.concat(add).sort(); fxShowUsual(); } }
  if(FXT.tough){ fxTough();
    B.party.forEach(id=>{ const M=member(id); if(M.hp<M.maxhp*0.6) M.hp=M.maxhp; });
    B.foes.forEach(f=>{ if(f.hp<f.maxhp*0.6) f.hp=f.maxhp; }); }
}
/* play the selected move's effect now, as the settings say */
function fxPreview(){
  const o=fxMove(); if(!o) return fxSay("Pick a move first.");
  if(!B||G.scene!=='battle') return fxSay("Start a fight first (New fight).");
  if(o.grp==="Everyone") return fxEveryone(o);
  const U=fxUse(o.key); if(!U) return fxSay("Its drawn effect only shows in the move itself: Play the move.");
  const foe0=liveFoes()[0]||B.foes[0], user=o.user==='foe'?foe0:B.party.includes(o.user)?o.user:'kaitlyn';
  const tg=FXT.on!=='move'?FXT.on:o.sk?null:o.tg;
  const T=tg==='foe'?[foe0]:tg==='foes'?liveFoes():tg==='party'?B.party.filter(standing):tg==='one'?['kaitlyn']:tg==='self'?[user]
    :skillTargets(o.sk,foe0,'kaitlyn',user);
  const n=o.hits||0;
  if(n>1){ for(let i=0;i<n;i++) setTimeout(()=>{ if(!B) return; const L=tg==='party'||tg==='one'?B.party.filter(standing):liveFoes();
      sheetHitOn(o.key,L[i%L.length],i,n,user); },gameMs(i*FLURRY_GAP)); }
  else playUse(U,T,user);
  fxSay("");
}
/* heal and the troubles: through the game's own healFx and troubleFx, so they play as in a fight
   (the sheet set here, or else the drawn look and its sound) on whoever "Preview on" picks
   (Kaitlyn for "whoever the move hits"; heal only on the party) */
function fxEveryone(o){
  const foe0=liveFoes()[0]||B.foes[0], tg=FXT.on==='move'?(o.tg==='foe'?'foe':'one'):FXT.on;
  const T=tg==='foe'?[foe0]:tg==='foes'?liveFoes():tg==='party'?B.party.filter(standing):['kaitlyn'];
  if(o.key==='heal'){ const P=T.filter(t=>typeof t==='string');
    (P.length?P:['kaitlyn']).forEach(id=>healFx(id)); return fxSay(P.length?"":"Heal plays on the party: on Kaitlyn here."); }
  if(o.key==='defeated'||o.key==='boss_defeated'){ const P=T.filter(t=>typeof t==='object');
    (P.length?P:[foe0]).forEach(f=>defeatFx(f,o.name)); return fxSay(P.length?"":"It plays on pests: on one here."); }
  T.forEach(t=>troubleFx(t,o.key)); fxSay("");
}
/* Play the move: the selected move for real, with its user's animation, sound, name and
   timing, and nothing else: no one else in the round acts, and then it's back to picking
   moves (B.order empty, so nextActor starts a new round). It waits for the moves menu, and a
   pest's move starts a fight with a pest that has it if there isn't one. */
const fxIdle=()=>B&&G.scene==='battle'&&!B.over&&B.turn==='player'&&!B.anim&&!B.ult&&!B.prep;
function fxWhenIdle(go,tries){
  if(fxIdle()) return go();
  if((tries||0)>150) return fxSay("The fight is busy: try again in a moment.");
  fxSay("Waiting for the moves menu..."); setTimeout(()=>fxWhenIdle(go,(tries||0)+1),100);
}
function fxPlay(crit){
  const o=fxMove(); if(!o) return fxSay("Pick a move first.");
  FXT.crit=!!crit;
  if(o.grp==="Everyone") return fxPreview();           /* (heal and the troubles have no move of their own) */
  if(!B||G.scene!=='battle') fxFight(+document.getElementById('fxt-n').value,document.getElementById('fxt-sp').value);
  if(o.pestSkill&&!B.foes.some(f=>f.hp>0&&o.sps.includes(f.sp))){
    fxSay("Starting a fight with a "+PESTS[o.sps[0]].name+"..."); fxFight(+document.getElementById('fxt-n').value,o.sps[0]); }
  const me=B; fxWhenIdle(()=>{ if(B===me) fxPlayNow(o); });     /* (not if New fight was pressed meanwhile) */
}
function fxPlayNow(o){
  fxSay(""); fxRefill(); FXT.playing=o.grp+o.key;
  B.order=[]; B.plan={}; B.pepPick=null; B.inputAt=0; B.menu='cmd'; B.tgt=null; B.turn='busy';
  B.forceCrit=!!FXT.crit;                                /* (every hit critical, until the next round: beginRound) */
  B.forceTwin=!!document.getElementById('fxt-twin').checked;   /* (as if its user wore the Genji Gloves) */
  const foe0=liveFoes()[0];
  if(o.pestSkill){                                       /* a pest's move */
    const f=B.foes.find(f=>f.hp>0&&o.sps.includes(f.sp));
    if(!f){ B.turn='player'; return fxSay("No pest here has "+o.name+": Play the move again."); }
    f.st={}; if(FXT.crit) f.st.charge=1;                 /* (a pest's hits can't be critical: a powered-up huge blow instead) */
    B.turn='enemy'; foeTurn(f,PESTS[f.sp].skills.find(s=>s.name===o.name)); return; }
  if(o.pep){                                             /* a Pep Rally: the rhythm game first, if wanted */
    B.act=B.party.indexOf('kaitlyn');
    if(document.getElementById('fxt-rhythm').checked) playRally(o.pep); else { B.log=""; startUlt(o.pep,1); }
    return; }
  const id=B.party.includes(o.user)?o.user:'kaitlyn';
  B.act=B.party.indexOf(id); B.st[id]={};
  if(o.act){                                             /* Meditate, Focus, or an item (the first she has; she's hurt a bit first) */
    if(o.act!=='food'&&o.act!=='drink'){ B.plan[id]={kind:o.act}; runPlan(id); return; }
    const x=battleFood().find(x=>isDrink(x)===(o.act==='drink')); if(!x){ B.turn='player'; return fxSay("There's nothing to "+(o.act==='drink'?"drink.":"eat.")); }
    const M=member(id); M.hp=Math.round(M.maxhp*0.65); B.plan[id]={kind:'item',x,to:id}; runPlan(id); return; }
  const x=o.mv&&!o.attack?o.mv:o.sk||null;
  const kind=o.attack?(PARTY_INFO[id].tweet?'tweet':'attack'):x.hpCost&&id==='kaitlyn'?'karate':x.notes?'song':'skill';
  B.plan[id]={kind,x,f:foe0,to:'kaitlyn'};
  runPlan(id);
}
/* ---------- the panel ---------- */
const FXT_FIELDS=[
  {k:'size', label:"Size",       min:0.1,max:3,  step:0.05, tip:"x the usual: a little over twice a pest's width, or a member's height"},
  {k:'dx',   label:"Move across",min:-1, max:1,  step:0.02, tip:"by this share of its size (+ is right)"},
  {k:'dy',   label:"Move down",  min:-1, max:1,  step:0.02, tip:"by this share of its size (+ is down)"},
  {k:'fps',  label:"Speed (fps)",min:10, max:120,step:1,    tip:"frames a second (60 plays Effekseer's recording at double speed)"},
  {k:'gain', label:"Brightness", min:0,  max:5,  step:0.1,  tip:"drawn this many times over (it's light added to the scene)"},
  {k:'from', label:"First frame",min:0,  max:1,  step:1,    tip:"skip the frames before this"},
  {k:'to',   label:"Last frame", min:-1, max:1,  step:1,    tip:"stop after this frame (-1: play to the end)"},
  {k:'fade', label:"Fade out",   min:0,  max:1,  step:0.05, tip:"the last share of its frames fades away"},
  {k:'spin', label:"Turn",       min:-180,max:180,step:5,   tip:"degrees"},
  {k:'delay',label:"Delay (ms)", min:-1500,max:1500,step:10,tip:"after the move lands (below 0: before it lands, as soon as its user starts at the earliest)"},
];
/* the settings a drawn effect takes */
const FXT_DRAWN=['size','dx','dy','fps','gain','fade','spin','delay'];
const FXT_AT=[['each',"On each one it lands on"],['group',"Once, over all of them"],['self',"On whoever used it"],
  ['fly',"Flies from the user to each one"],['screen',"Once, over the middle of the field"]];
/* darkness first (FX_USE's dark: DARK_DEF in js/12-battle.js) */
const FXT_DARK=[
  {k:'preMs', label:"Dark first (ms)",min:0,  max:1500,step:10,  tip:"how long the field is dark before the move starts"},
  {k:'inMs',  label:"Fade out (ms)",  min:0,  max:1000,step:10,  tip:"how quickly it goes dark (from the start of the time above)"},
  {k:'outMs', label:"Fade back (ms)", min:0,  max:1500,step:10,  tip:"how long the field takes to come back, all lit as the move lands"},
  {k:'max',   label:"Darkness",       min:0,  max:1,   step:0.05,tip:"1: black"},
  {k:'size',  label:"Picture size",   min:0.1,max:2.5, step:0.05,tip:"x the field's width"},
  {k:'dx',    label:"Move across",    min:-1, max:1,   step:0.02,tip:"by this share of the field's width (+ is right)"},
  {k:'dy',    label:"Move down",      min:-1.5,max:1.5,step:0.02,tip:"by this share of the field's width (+ is down)"},
  {k:'grow',  label:"Grow",           min:-0.5,max:0.5,step:0.01,tip:"bigger by this share while it's up (below 0: shrinks)"},
  {k:'gain',  label:"Brightness",     min:0,  max:3,   step:0.05,tip:"the picture drawn this many times over"},
];
/* each of a move's sounds (FX_USE's sfx list: SFX_ITEM in js/12-battle.js) */
const FXT_SND=[
  {k:'delay',label:"Delay (ms)",min:-2000,max:2000,step:10,tip:"after the move lands, or with every hit after each one (below 0: before)"},
  {k:'vol',  label:"Volume",    min:0,    max:3,   step:0.05,tip:"times its usual loudness"},
];
/* a party move's timing (FX_USE's time: TIME_DEF in js/12-battle.js) */
const FXT_TIME=[
  {k:'len',label:"Length (ms)",min:0,   max:3000,step:10,  tip:"how long its animation plays (0: its usual length)"},
  {k:'hit',label:"Lands at",   min:0.01,max:0.99,step:0.01,tip:"how far through the animation the move lands: its damage, sounds, shake and sparks"},
];
/* (len is dropped at 0; hit is kept whenever it's set: a move's own landing point isn't always 0.55) */
const FXT_TKEEP={len:0,hit:undefined};
/* the timing shown for a move: what's set, else its own (as seen when it played) */
const fxTimeOf=o=>{ const t=(FX_USE[o.key]||{}).time||{}, s=FXT.seen[o.key];
  return {len:t.len||0,hit:t.hit!=null?t.hit:s&&s.hit0!=null?s.hit0:TIME_DEF.hit}; };
const FXT_HITS=[['split',"A share of it on each hit"],['each',"All of it on each hit"],['once',"All of it once, on the first hit"]];
function fxSay(t){ const e=document.getElementById('fxt-msg'); if(e) e.textContent=t; }
const fxEl=(tag,attrs,kids)=>{ const e=document.createElement(tag); Object.assign(e,attrs||{}); (kids||[]).forEach(k=>e.append(k)); return e; };
function fxBuild(){
  const st=fxEl('style',{textContent:`
#fxt{position:fixed;top:0;right:0;bottom:0;width:${SIDE_W}px;overflow-y:auto;background:#161d2a;color:#e6ecff;
  font:13px/1.35 Verdana,sans-serif;padding:10px 12px 40px;border-left:2px solid #3d5240;user-select:auto;-webkit-user-select:auto;touch-action:auto}
#fxt h1{font-size:17px;margin:2px 0 6px;color:#ffe08a} #fxt h2{font-size:13px;margin:12px 0 5px;color:#a8d8a0;text-transform:uppercase;letter-spacing:.05em}
#fxt select,#fxt button,#fxt input[type=number]{font:inherit;background:#232c40;color:#e6ecff;border:1px solid #4a5a80;border-radius:5px;padding:4px 6px}
#fxt select{width:100%} #fxt button{cursor:pointer;margin:2px 4px 2px 0} #fxt button:hover{background:#2f3b58}
#fxt button.go{background:#3a6a3a;border-color:#6ab06a} #fxt button.go:hover{background:#4a7f4a}
#fxt .row{display:grid;grid-template-columns:92px 1fr 52px;gap:6px;align-items:center;margin:3px 0}
#fxt .row input[type=range]{width:100%} #fxt .row input[type=number]{width:52px;padding:2px 3px}
#fxt .note{color:#9aa6c8;font-size:11.5px} #fxt .key{color:#ffe08a;font-family:monospace}
#fxt .line{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:4px 0}
#fxt canvas{background:#000;border:1px solid #4a5a80;border-radius:4px;display:block;margin:6px 0}
#fxt-msg{color:#ffb070;min-height:1.3em} #fxt .dirty{color:#ffb070}
#fxt .snd{border:1px solid #33405e;border-radius:6px;padding:3px 6px;margin:5px 0;background:#1b2334}`});
  document.head.append(st);
  const P=fxEl('div',{id:'fxt'}); document.body.append(P);
  /* keys typed here stay here (not the game's) */
  ['keydown','keyup'].forEach(ev=>P.addEventListener(ev,e=>e.stopPropagation()));
  P.addEventListener('pointerdown',()=>{ try{ initAudio(); }catch(e){} });
  P.innerHTML=`<h1>Effect tester</h1>
<div class="note">Pick a move, give it an effect and set it up. Preview plays it now; using the move in the fight shows it for real. Nothing here is saved to your game.</div>
<h2>The fight</h2>
<div class="line">Pests <select id="fxt-n" style="width:auto">${[1,2,3,4,5].map(n=>`<option ${n===3?'selected':''}>${n}</option>`).join('')}</select>
 <select id="fxt-sp" style="flex:1;width:auto"><option value="">The garden's mix</option>${Object.keys(PESTS).map(k=>`<option value="${k}">${PESTS[k].name}</option>`).join('')}</select></div>
<div class="line"><button id="fxt-fight" class="go">New fight</button><button id="fxt-refill">Refill HP, MP and Pep</button></div>
<label class="line"><input type="checkbox" id="fxt-tough" checked> No one can be beaten</label>
<h2>The move</h2>
<select id="fxt-move"></select>
<div class="note" id="fxt-movenote"></div>
<h2>Its effect</h2>
<select id="fxt-sheet"></select>
<canvas id="fxt-cv" width="160" height="160"></canvas>
<div class="note" id="fxt-sheetnote"></div>
<div class="line">Where <select id="fxt-at" style="flex:1;width:auto">${FXT_AT.map(a=>`<option value="${a[0]}">${a[1]}</option>`).join('')}</select></div>
<div class="line">Drawn as <select id="fxt-blend" style="flex:1;width:auto"><option value="add">light, added to the scene</option><option value="paint">paint, laid over it (dark colours show)</option></select></div>
<div class="line">Layer <select id="fxt-layer" style="flex:1;width:auto"><option value="front">in front of everyone</option><option value="behind">behind the party and the pests</option></select></div>
<div class="line" id="fxt-hitsline">Several hits <select id="fxt-hits" style="flex:1;width:auto">${FXT_HITS.map(a=>`<option value="${a[0]}">${a[1]}</option>`).join('')}</select></div>
<div id="fxt-fields"></div>
<div class="line"><label style="flex:1"><input type="checkbox" id="fxt-flip"> Mirrored</label><button id="fxt-reset" title="Size, moves, speed, brightness, frames, fade, turn and delay go back to the effect's own; where it plays, how it's drawn and Mirrored stay">Sliders to default</button></div>
<h2>Darkness first</h2>
<label class="line"><input type="checkbox" id="fxt-dark"> The field goes dark, then the move starts, and it comes back as the move lands</label>
<div id="fxt-darkbox"><div class="line">Picture <select id="fxt-moon" style="flex:1;width:auto"></select></div>
<div id="fxt-dfields"></div>
<div class="line"><button id="fxt-dreset">Darkness to default</button><span class="note">Play the move to see it</span></div></div>
<h2>Sound</h2>
<div class="note">Its own sounds, as many as you like, each with its own delay:</div>
<div id="fxt-sndlist"></div>
<div class="line"><button id="fxt-sndadd">+ Add a sound</button></div>
<label class="line"><input type="checkbox" id="fxt-mute"> Mute its usual sounds</label>
<div class="note">Its usual sounds, each this many times as loud (0: silent):</div>
<div id="fxt-usual"></div>
<div class="note" id="fxt-sndnote"></div>
<h2>Timing</h2>
<div id="fxt-timebox"><div id="fxt-tfields"></div>
<div class="line"><button id="fxt-fprev" title="Land on the frame before">◀ frame</button><span id="fxt-frame" class="key" style="flex:1;text-align:center"></span><button id="fxt-fnext" title="Land on the next frame">frame ▶</button></div>
<div class="line"><button id="fxt-treset">Timing to default</button></div>
<div class="note" id="fxt-timenote"></div></div>
<div class="note" id="fxt-notime">Timing is for the party's own moves.</div>
<div class="line">Run the fight at <select id="fxt-speed" style="flex:1;width:auto"><option value="1">full speed</option><option value="0.5">half speed</option><option value="0.25">a quarter speed</option><option value="0.1">a tenth speed</option></select></div>
<div class="note">(Slowed down, recordings still play at full speed.)</div>
<div class="line"><button id="fxt-full" class="go">▶▶ Play the move</button><button id="fxt-crit" class="go">▶▶ Play the move (critical)</button><label class="note"><input type="checkbox" id="fxt-twin"> Genji Gloves (a physical move lands twice)</label><span class="note">the whole move: who uses it, their animation, sound and timing (critical: every hit is a critical one; a pest's move is a powered-up huge blow)</span></div>
<label class="line" id="fxt-rhythmline"><input type="checkbox" id="fxt-rhythm"> Play the rhythm game first</label>
<div class="line"><button id="fxt-play">▶ Preview</button>
 <select id="fxt-on" style="flex:1;width:auto"><option value="move">on whoever the move hits</option><option value="foe">on one pest</option><option value="foes">on every pest</option><option value="one">on Kaitlyn</option><option value="party">on the whole party</option></select></div>
<label class="line"><input type="checkbox" id="fxt-auto" checked> Preview again as I change things</label>
<div class="line"><button id="fxt-undo">Undo this move's changes</button><button id="fxt-none">Use its drawn effect</button></div>
<div id="fxt-msg"></div>
<h2>Keep them</h2>
<div class="line"><button id="fxt-save" class="go">Save all to the game</button><button id="fxt-copy">Copy as text</button></div>
<div class="note" id="fxt-state"></div>
<div class="note">Save writes js/data/fxuse.js (python serve.py must be running). Moves set up here play these effects in the real game too.</div>`;
  const $=id=>document.getElementById(id);
  /* moves, grouped */
  FXT.moves=fxMoves();
  const groups=[...new Set(FXT.moves.map(o=>o.grp))];
  $('fxt-move').innerHTML=groups.map(g=>`<optgroup label="${g}">${FXT.moves.filter(o=>o.grp===g).map(o=>
    `<option value="${o.grp+o.key}">${o.label||o.name}${typeof FX_USE!=='undefined'&&FX_USE[o.key]&&FX_USE[o.key].sheet?'  ✦':''}</option>`).join('')}</optgroup>`).join('');
  /* sheets: the library, then ones named after a move */
  const keys=Object.keys(EFFECTS).sort(), lib=keys.filter(k=>EFFECTS[k].lib), own=keys.filter(k=>!EFFECTS[k].lib);
  $('fxt-sheet').innerHTML=`<option value="">(none: its own drawn effect)</option>`
    +`<optgroup label="Library">${lib.map(k=>`<option value="${k}">${k}</option>`).join('')}</optgroup>`
    +(own.length?`<optgroup label="Named after a move">${own.map(k=>`<option value="${k}">${k}</option>`).join('')}</optgroup>`:'');
  $('fxt-fields').innerHTML=FXT_FIELDS.map(F=>`<div class="row" title="${F.tip}"><span id="fxt-l-${F.k}">${F.label}</span>
    <input type="range" id="fxt-r-${F.k}" min="${F.min}" max="${F.max}" step="${F.step}"><input type="number" id="fxt-v-${F.k}" step="${F.step}"></div>`).join('');
  $('fxt-moon').innerHTML=`<option value="">(none: just dark)</option>`+Object.keys(typeof EFFECT_STILLS!=='undefined'?EFFECT_STILLS:{}).map(k=>`<option value="${k}">${k}</option>`).join('');
  $('fxt-dfields').innerHTML=FXT_DARK.map(F=>`<div class="row" title="${F.tip}"><span>${F.label}</span>
    <input type="range" id="fxt-dr-${F.k}" min="${F.min}" max="${F.max}" step="${F.step}"><input type="number" id="fxt-dv-${F.k}" step="${F.step}"></div>`).join('');
  FXT.sndOpts=`<option value="">(pick a sound)</option>`+Object.keys(typeof SOUNDS!=='undefined'?SOUNDS:{}).sort().map(k=>`<option value="${k}">${k}</option>`).join('');
  $('fxt-tfields').innerHTML=FXT_TIME.map(F=>`<div class="row" title="${F.tip}"><span>${F.label}</span>
    <input type="range" id="fxt-tr-${F.k}" min="${F.min}" max="${F.max}" step="${F.step}"><input type="number" id="fxt-tv-${F.k}" step="${F.step}"></div>`).join('');
  /* wiring */
  $('fxt-fight').onclick=()=>{ fxFight(+$('fxt-n').value,$('fxt-sp').value); fxSay(""); };
  $('fxt-refill').onclick=()=>fxRefill();
  $('fxt-tough').onchange=e=>{ FXT.tough=e.target.checked; fxTough(); };
  $('fxt-auto').onchange=e=>FXT.auto=e.target.checked;
  $('fxt-on').onchange=e=>{ FXT.on=e.target.value; fxPreview(); };
  $('fxt-move').onchange=e=>{ FXT.sel=e.target.value; fxShow(); fxPreview(); };
  $('fxt-sheet').onchange=e=>{ const o=fxMove(); if(!o) return; const v=e.target.value;
    if(v) fxSet(o,{sheet:v}); else { FX_USE[o.key]=fxWithParts(o,{sheet:''}); fxState(); }      /* (back to the drawn effect, as it is) */
    fxShow(); if(v) fxPreview(); };
  $('fxt-at').onchange=e=>{ fxSet(fxMove(),{at:e.target.value}); fxChanged(); };
  $('fxt-hits').onchange=e=>{ fxSet(fxMove(),{hits:e.target.value}); fxChanged(); };
  $('fxt-blend').onchange=e=>{ fxSet(fxMove(),{blend:e.target.value}); fxChanged(); };
  $('fxt-layer').onchange=e=>{ fxSet(fxMove(),{layer:e.target.value}); fxChanged(); };
  $('fxt-flip').onchange=e=>{ fxSet(fxMove(),{flip:e.target.checked}); fxChanged(); };
  FXT_FIELDS.forEach(F=>{ const r=$('fxt-r-'+F.k), v=$('fxt-v-'+F.k);
    r.oninput=()=>{ v.value=r.value; fxSet(fxMove(),{[F.k]:+r.value}); fxChanged(true); };
    v.onchange=()=>{ r.value=v.value; fxSet(fxMove(),{[F.k]:+v.value}); fxChanged(); }; });
  $('fxt-reset').onclick=()=>{ const o=fxMove(); if(!o||!FX_USE[o.key]) return; const U={...FX_USE[o.key]};
    FXT_FIELDS.forEach(F=>delete U[F.k]); FX_USE[o.key]=U; fxShow(); fxChanged(); };
  $('fxt-dark').onchange=e=>{ const o=fxMove(); if(!o) return; fxDarkSet(o,e.target.checked?{}:null); fxShow(); fxDarkChanged(); };
  $('fxt-moon').onchange=e=>{ fxDarkSet(fxMove(),{moon:e.target.value}); fxDarkChanged(); };
  FXT_DARK.forEach(F=>{ const r=$('fxt-dr-'+F.k), v=$('fxt-dv-'+F.k);
    r.oninput=()=>{ v.value=r.value; fxDarkSet(fxMove(),{[F.k]:+r.value}); fxDarkChanged(true); };
    v.onchange=()=>{ r.value=v.value; fxDarkSet(fxMove(),{[F.k]:+v.value}); fxDarkChanged(); }; });
  $('fxt-dreset').onclick=()=>{ const o=fxMove(); if(!o||!(FX_USE[o.key]||{}).dark) return;
    const was=FX_USE[o.key].dark; FX_USE[o.key]={...FX_USE[o.key],dark:was.moon?{moon:was.moon}:{}}; fxShow(); fxDarkChanged(); };
  $('fxt-sndadd').onclick=()=>{ const o=fxMove(); if(!o) return; const L=fxSndList(o); L.push({...SFX_ITEM}); fxSndWrite(o,L); fxShowSounds(); };
  $('fxt-mute').onchange=e=>{ fxPartSet(fxMove(),'sfx',SFX_DEF,{mute:e.target.checked}); fxShow(); fxDarkChanged(); };   /* (fxShow redraws the usual sounds, greyed while muted) */
  FXT_TIME.forEach(F=>{ const r=$('fxt-tr-'+F.k), v=$('fxt-tv-'+F.k);
    r.oninput=()=>{ v.value=r.value; fxPartSet(fxMove(),'time',FXT_TKEEP,{[F.k]:+r.value}); fxShowTime(); fxDarkChanged(true); };
    v.onchange=()=>{ r.value=v.value; fxPartSet(fxMove(),'time',FXT_TKEEP,{[F.k]:+v.value}); fxShowTime(); fxDarkChanged(); }; });
  const fxFrameStep=d=>{ const o=fxMove(), s=o&&FXT.seen[o.key]; if(!s||!s.n) return;
    const h=fxTimeOf(o).hit, f=clamp(Math.floor(h*s.n+1e-6)+d,0,s.n-1);
    fxPartSet(o,'time',FXT_TKEEP,{hit:Math.round((f/s.n+0.001)*10000)/10000}); fxShowTime(); fxDarkChanged(); };
  $('fxt-fprev').onclick=()=>fxFrameStep(-1); $('fxt-fnext').onclick=()=>fxFrameStep(1);
  $('fxt-treset').onclick=()=>{ fxPartSet(fxMove(),'time',FXT_TKEEP,null); fxShowTime(); fxDarkChanged(); };
  $('fxt-speed').onchange=e=>{ playSpeed=+e.target.value; };
  $('fxt-play').onclick=fxPreview;
  $('fxt-full').onclick=()=>fxPlay(false); $('fxt-crit').onclick=()=>fxPlay(true);
  $('fxt-undo').onclick=()=>{ const o=fxMove(); if(!o) return; const was=FXT.saved[o.key];
    if(was) FX_USE[o.key]=JSON.parse(JSON.stringify(was)); else delete FX_USE[o.key]; fxShow(); fxPreview(); };
  $('fxt-none').onclick=()=>{ const o=fxMove(); if(!o) return; FX_USE[o.key]=fxWithParts(o,{sheet:''}); fxShow(); };
  $('fxt-save').onclick=fxSave;
  $('fxt-copy').onclick=()=>{ const t=fxText(); (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>fxSay("Copied."),()=>{ console.log(t); fxSay("Couldn't copy: it's in the console."); }); };
  FXT.sel=$('fxt-move').value; fxShow();
  requestAnimationFrame(fxSheetLoop);
}
/* change a move's settings (FX_USE, which the fight reads), keeping only what differs from its
   sheet's defaults (sheetDef); a new sheet starts from its own speed, brightness and blend */
const fxKeepOnSwap=U=>{ const o={...(U||{})}; delete o.fps; delete o.gain; delete o.blend; delete o.from; delete o.to; return o; };
function fxSet(o,ch){ if(!o) return;
  const sh=ch.sheet!==undefined?ch.sheet:(FX_USE[o.key]||{}).sheet, D=sheetDef(sh);   /* (the new sheet's own speed and blend) */
  const U={...D,...(ch.sheet!==undefined&&ch.sheet!==(FX_USE[o.key]||{}).sheet?fxKeepOnSwap(FX_USE[o.key]):FX_USE[o.key]||{}),...ch}, out={sheet:U.sheet};
  Object.keys(FX_DEF).forEach(k=>{ if(k!=='sheet'&&U[k]!==D[k]) out[k]=U[k]; });
  if(U.dark) out.dark=U.dark; if(U.sfx) out.sfx=U.sfx; if(U.time) out.time=U.time;
  FX_USE[o.key]=out; fxState(); }
let fxAutoT=0;
/* (a drawn effect only shows in the move itself: it plays the move again, if the fight is free) */
function fxChanged(drag){ fxState(); if(!FXT.auto) return; clearTimeout(fxAutoT);
  const o=fxMove(), sheet=o&&fxUse(o.key);
  fxAutoT=setTimeout(()=>{ if(sheet||!o||o.grp==="Everyone") fxPreview(); else if(fxIdle()) fxPlay(); },drag?350:60); }
/* a move's darkness (FX_USE[key].dark), sound (.sfx) and timing (.time), each only what differs from its defaults
   (DARK_DEF, SFX_DEF; null: none; a sound with no key and no mute is none). A move with no entry
   yet gets one that keeps what it plays now (its own sheet, or its drawn effect). */
const fxWithParts=(o,U)=>{ const E=FX_USE[o.key]||{}, out={...U}; if(E.dark) out.dark=E.dark; if(E.sfx) out.sfx=E.sfx; if(E.time) out.time=E.time; return out; };
function fxPartSet(o,part,DEF,ch){ if(!o) return;
  const U=FX_USE[o.key]||{sheet:haveSheet(o.key)&&!EFFECTS[o.key].lib?o.key:''};
  const D={...(U[part]||{}),...(ch||{})}, out={};
  Object.keys(DEF).forEach(k=>{ if(D[k]!==undefined&&D[k]!==DEF[k]) out[k]=D[k]; });
  const none=ch===null||part==='sfx'&&!(out.list&&out.list.length)&&!out.mute&&!(out.vols&&Object.keys(out.vols).length)||part==='time'&&!Object.keys(out).length;
  const N={...U}; if(none) delete N[part]; else N[part]=out; FX_USE[o.key]=N; fxState(); }
const fxDarkSet=(o,ch)=>fxPartSet(o,'dark',DARK_DEF,ch);
let fxDarkT=0;
/* (darkness and sound show in the move itself: it plays again, or heal's or a trouble's preview) */
function fxDarkChanged(drag){ fxState(); if(!FXT.auto) return; clearTimeout(fxDarkT);
  fxDarkT=setTimeout(()=>{ const o=fxMove(); if(o&&o.grp==="Everyone") fxPreview(); else if(fxIdle()) fxPlay(); },drag?450:80); }
/* the panel shows the selected move's settings */
function fxShow(){
  const $=id=>document.getElementById(id), o=fxMove(); if(!o) return;
  const S=(FX_USE[o.key]||{}).sheet, U={...sheetDef(S),...(FX_USE[o.key]||{})}, E=EFFECTS[U.sheet], on=!!(U.sheet&&E), drawn=!on, DF=o.dfields||FXT_DRAWN;
  $('fxt-movenote').innerHTML=`Key <span class="key">${o.key}</span>${o.note?" · "+o.note:""}${o.hits?" · "+o.hits+" hits":""}`
    +(!FX_USE[o.key]&&haveSheet(o.key)?" · plays effects/"+o.name+".png":"");
  $('fxt-sheet').value=U.sheet&&E?U.sheet:'';
  $('fxt-sheetnote').textContent=on?E.n+" frames, "+E.cell+" px"+(E.add?", made on black":", see-through")+(E.fps?", plays at "+E.fps+" fps":"")
    :o.dfields?"Its own drawn look: size, moves, brightness, turn and mirror change it. Preview to see it."
    :o.grp==="Everyone"?"Its own drawn look: the sliders change it. Preview to see it."
    :drawn?"Its own drawn effect. Size, moves, brightness, fade, turn and mirror change it, and speed and delay change what's drawn while the move plays (the sparks and marks as it lands follow its size, moves and brightness). Play the move to see it.":"";
  $('fxt-at').value=U.at; $('fxt-hits').value=U.hits; $('fxt-flip').checked=!!U.flip; $('fxt-blend').value=U.blend; $('fxt-layer').value=U.layer;
  $('fxt-hitsline').style.display=o.hits>1?'':'none';
  $('fxt-rhythmline').style.display=o.pep?'':'none';
  $('fxt-full').title=o.grp==="Everyone"?"Heal and the troubles aren't moves of their own: this plays it as Preview does":"";
  FXT_FIELDS.forEach(F=>{ const r=$('fxt-r-'+F.k), v=$('fxt-v-'+F.k);
    if(F.k==='from'||F.k==='to'){ r.max=on?E.n-1:1; }
    r.value=U[F.k]; v.value=U[F.k]; r.disabled=v.disabled=!(on||drawn&&DF.includes(F.k));
    $('fxt-l-'+F.k).textContent=drawn&&F.k==='fps'?"Speed (60: as is)":drawn&&F.k==='gain'?"Brightness (2: as is)":F.label; });
  ['fxt-at','fxt-hits','fxt-blend','fxt-layer','fxt-play','fxt-none'].forEach(id=>$(id).disabled=!on&&!(id==='fxt-play'&&o.grp==="Everyone"));   /* (heal and troubles preview their drawn look too) */
  $('fxt-flip').disabled=!(on||drawn);
  const dk=(FX_USE[o.key]||{}).dark, DK={...DARK_DEF,...(dk||{})}, canDark=o.grp!=="Everyone";
  $('fxt-dark').checked=!!dk; $('fxt-dark').disabled=!canDark; $('fxt-darkbox').style.display=dk&&canDark?'':'none';
  $('fxt-moon').value=DK.moon||'';
  FXT_DARK.forEach(F=>{ $('fxt-dr-'+F.k).value=DK[F.k]; $('fxt-dv-'+F.k).value=DK[F.k]; });
  const sd=(FX_USE[o.key]||{}).sfx||{};
  $('fxt-mute').checked=!!sd.mute;
  fxShowSounds(); fxShowTime(); fxShowUsual();
  $('fxt-sndnote').textContent=o.grp==="Everyone"?"They play as the look shows (Delay after that). Mute: its usual sound is silent."
    :"Delay: after the move lands (below 0: before it, from the start of the move at the earliest)."+(fxMulti(o)?" With every hit: after each hit instead (below 0: before it).":"")
    +" Mute: its usual sounds are silent while it plays, and nothing made-up plays in their place.";
  fxState();
}
/* its own sounds (FX_USE's sfx list), as the tester keeps them: each SFX_ITEM, only what differs
   saved (a row not yet given a sound is kept here, and the game passes over it) */
const fxSndList=o=>(((FX_USE[o.key]||{}).sfx||{}).list||[]).map(sfxItem);
const fxSndTidy=x=>{ const out={key:x.key||''}; if(x.delay) out.delay=x.delay; if(x.vol!==1) out.vol=x.vol; if(x.each) out.each=true; return out; };
const fxSndWrite=(o,L)=>fxPartSet(o,'sfx',SFX_DEF,{list:L.length?L.map(fxSndTidy):null});
/* (a move of several quick hits: its sounds can play with every hit) */
const fxMulti=o=>!!o&&o.hits>1;                 /* (a pest's too: they land one after another) */
/* an older entry's one sound (key, delay, vol) as the first of its list */
function fxSndMigrate(){ Object.keys(FX_USE).forEach(k=>{ const S=FX_USE[k].sfx; if(!S||S.key===undefined&&S.delay===undefined&&S.vol===undefined) return;
  const N=sfxNorm(S), out={}; if(N.list.length) out.list=N.list.map(fxSndTidy); if(N.mute) out.mute=true; if(N.vols) out.vols=N.vols;
  const U={...FX_USE[k]}; if(Object.keys(out).length) U.sfx=out; else delete U.sfx; FX_USE[k]=U; }); }
/* hear a sound as it is (not through the playing move's settings) */
function fxHear(k,v){ if(!k) return; if(typeof SOUNDS!=='undefined'&&SOUNDS[k]) return sfxOwn(k,v);
  const was=SFX_OWN; SFX_OWN=true; try{ playOne(k,0.5*v); } finally{ SFX_OWN=was; } }
/* the list of its own sounds: each a box with its sound, ▶, ✕ (take it off), Delay, Volume and,
   for a move of several hits, With every hit */
function fxShowSounds(){
  const box=document.getElementById('fxt-sndlist'), o=fxMove(); if(!box||!o) return;
  const L=fxSndList(o), multi=fxMulti(o);
  box.innerHTML=L.length?L.map((x,i)=>`<div class="snd" data-i="${i}">
    <div class="line"><select data-f="key" style="flex:1;width:auto">${FXT.sndOpts}</select><button data-a="play" title="Hear it" style="padding:2px 6px">▶</button><button data-a="del" title="Take this sound off" style="padding:2px 6px">✕</button></div>
    ${FXT_SND.map(F=>`<div class="row" title="${F.tip}"><span>${F.label}</span><input type="range" data-f="${F.k}" min="${F.min}" max="${F.max}" step="${F.step}" value="${x[F.k]}"><input type="number" data-f="${F.k}" step="${F.step}" value="${x[F.k]}"></div>`).join('')}
    ${multi?`<label class="line" title="Delay then counts from each hit"><input type="checkbox" data-f="each"${x.each?' checked':''}> With every hit (${o.hits} times)</label>`:''}</div>`).join('')
    :`<div class="note">(None: just its usual sounds.)</div>`;
  box.querySelectorAll('.snd').forEach(card=>{ const i=+card.dataset.i, sel=card.querySelector('select');
    sel.value=L[i].key||'';
    const upd=(ch,drag)=>{ const o=fxMove(), L2=fxSndList(o); if(!L2[i]) return; L2[i]={...L2[i],...ch}; fxSndWrite(o,L2); if(L2[i].key) fxDarkChanged(drag); };
    sel.onchange=()=>{ upd({key:sel.value}); };
    card.querySelectorAll('input[type=range],input[type=number]').forEach(e=>{ const k=e.dataset.f, twin=()=>card.querySelectorAll(`input[data-f="${k}"]`);
      e.oninput=()=>{ if(e.type!=='range') return; twin().forEach(t=>t.value=e.value); upd({[k]:+e.value},true); };
      e.onchange=()=>{ twin().forEach(t=>t.value=e.value); upd({[k]:+e.value}); }; });
    const ck=card.querySelector('input[type=checkbox]'); if(ck) ck.onchange=()=>upd({each:ck.checked});
    card.querySelector('[data-a=play]').onclick=()=>{ const x=fxSndList(fxMove())[i]; if(x) fxHear(x.key,x.vol); };
    card.querySelector('[data-a=del]').onclick=()=>{ const o=fxMove(), L2=fxSndList(o); L2.splice(i,1); fxSndWrite(o,L2); fxShowSounds(); fxShowUsual(); fxDarkChanged(); }; });
}
/* the move's usual sounds (as heard when it played, and any already set), each with its volume
   (FX_USE's sfx.vols: 1 as usual, 0 silent) */
function fxShowUsual(){
  const box=document.getElementById('fxt-usual'), o=fxMove(); if(!box||!o) return;
  const sd=(FX_USE[o.key]||{}).sfx||{}, V=sd.vols||{}, s=FXT.seen[o.key];
  const keys=[...new Set([...(s&&s.heard||[]),...Object.keys(V)])].sort();
  if(o.grp==="Everyone"){ box.innerHTML=`<div class="note">(Its usual sound: Mute silences it.)</div>`; return; }
  if(!keys.length){ box.innerHTML=`<div class="note">(Play the move to list them.)</div>`; return; }
  box.innerHTML=keys.map(k=>`<div class="row" style="grid-template-columns:92px 1fr 52px 26px"><span class="key" style="font-size:11px;overflow:hidden;text-overflow:ellipsis" title="${k}">${k}</span>
    <input type="range" min="0" max="3" step="0.05" data-k="${k}" value="${V[k]!=null?V[k]:1}"${sd.mute?' disabled':''}><input type="number" step="0.05" data-k="${k}" value="${V[k]!=null?V[k]:1}"${sd.mute?' disabled':''}><button data-play="${k}" title="Hear it" style="padding:2px 4px">▶</button></div>`).join('');
  const set=(k,v)=>{ const o=fxMove(), W={...(((FX_USE[o.key]||{}).sfx||{}).vols||{})}; if(v===1) delete W[k]; else W[k]=v;
    fxPartSet(o,'sfx',SFX_DEF,{vols:Object.keys(W).length?W:null}); };
  box.querySelectorAll('input').forEach(e=>{ const k=e.dataset.k, twin=()=>box.querySelectorAll(`input[data-k="${k}"]`);
    e.oninput=()=>{ if(e.type!=='range') return; twin().forEach(x=>x.value=e.value); set(k,+e.value); fxDarkChanged(true); };
    e.onchange=()=>{ twin().forEach(x=>x.value=e.value); set(k,+e.value); fxDarkChanged(); }; });
  box.querySelectorAll('button').forEach(b=>b.onclick=()=>{ const k=b.dataset.play, V2=(((FX_USE[o.key]||{}).sfx||{}).vols||{}), v=V2[k]!=null?V2[k]:1;
    fxHear(k,v); });
}
/* the Timing section: a party member's own moves only (not a Pep Rally, a pest's, heal or a trouble) */
const fxTimed=o=>!!o&&o.user!=='foe'&&!o.pep&&o.grp!=="Everyone";
function fxShowTime(){
  const $=id=>document.getElementById(id), o=fxMove(); if(!o||!$('fxt-timebox')) return;
  const on=fxTimed(o); $('fxt-timebox').style.display=on?'':'none'; $('fxt-notime').style.display=on?'none':''; if(!on) return;
  const T=fxTimeOf(o), s=FXT.seen[o.key];
  /* (one that lands as its song or pose ends: anim's atEnd, as seen when it played, else by what it is) */
  const atEnd=s&&s.atEnd!=null?s.atEnd:!!(o.mv&&o.mv.notes||o.sk&&o.sk.pose);
  FXT_TIME.forEach(F=>{ $('fxt-tr-'+F.k).value=T[F.k]; $('fxt-tv-'+F.k).value=T[F.k]; });
  $('fxt-tr-hit').disabled=$('fxt-tv-hit').disabled=atEnd;
  const len=T.len>0?T.len:s&&s.base;
  $('fxt-frame').textContent=atEnd?"(it lands as it ends)":s&&s.n?"lands on frame "+(Math.floor(T.hit*s.n+1e-6)+1)+" of "+s.n:s?"(a still pose: no frames)":"";
  $('fxt-fprev').disabled=$('fxt-fnext').disabled=atEnd||!(s&&s.n);
  $('fxt-timenote').textContent=atEnd?(o.sk&&o.sk.pose?"It lands as its pose ends, so Lands at doesn't apply. ":"A song lands as its recording ends, so Lands at doesn't apply. ")
      +"Length sets how long one loop of the animation is while it plays; an effect's or a sound's Delay counts from the landing."
    :(s?"Its usual length is "+s.base+" ms, landing "+Math.round(s.hit0*100)+"% through. ":"Play the move once to see its usual length and frames. ")
    +(len?"It lands "+Math.round(len*T.hit)+" ms in. ":"")
    +"Its damage, sounds, shake and sparks come then, and an effect's or a sound's Delay counts from then. A voice or song longer than the move holds it, looping.";
}
function fxState(){
  const e=document.getElementById('fxt-state'); if(!e) return;
  const dirty=JSON.stringify(fxTidy(FX_USE))!==JSON.stringify(fxTidy(FXT.saved));
  e.innerHTML=dirty?'<span class="dirty">Changes not saved yet.</span>':"Everything's saved.";
}
/* in a steady order, without moves set to nothing that weren't anything before */
/* (a sheet, settings for its drawn effect, or "Use its drawn effect" for a move with a sheet of its own) */
const fxKeep=(U,k)=>!!(U.sheet||Object.keys(U).length>1||k&&haveSheet(k)&&!EFFECTS[k].lib);
function fxTidy(L){ const out={}; Object.keys(L).sort().forEach(k=>{ if(fxKeep(L[k],k)||FXT.saved&&FXT.saved[k]) out[k]=L[k]; }); return out; }
function fxText(){ const L=fxTidy(FX_USE);
  return "/* made by the effect tester (?fxtest, Save): which effect sheet each move plays and how (see FX_DEF in js/12-battle.js) */\n"
    +"const FX_USE={\n"+Object.keys(L).filter(k=>fxKeep(L[k],k)).map(k=>JSON.stringify(k)+":"+JSON.stringify(L[k])).join(",\n")+"\n};\n"; }
function fxSave(){
  fetch('/api/fx-save',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:fxText()})})
    .then(r=>r.json()).then(r=>{ if(!r.ok) throw new Error(r.error);
      FXT.saved=JSON.parse(JSON.stringify(FX_USE)); fxState(); fxSay("Saved to js/data/fxuse.js."); })
    .catch(e=>fxSay("Couldn't save ("+(e.message||e)+"). Is python serve.py running? Copy as text instead."));
}
/* the little preview of the sheet itself, looping */
function fxSheetLoop(t){
  requestAnimationFrame(fxSheetLoop);
  const cv=document.getElementById('fxt-cv'), o=fxMove(); if(!cv||!o) return;
  const c=cv.getContext('2d'), U={...sheetDef((FX_USE[o.key]||{}).sheet),...(FX_USE[o.key]||{})}, E=EFFECTS[U.sheet];
  /* on a patch of the garden's green, so it looks as it will in a fight */
  c.globalCompositeOperation='source-over'; c.globalAlpha=1; c.fillStyle='#6f9a4e'; c.fillRect(0,0,cv.width,cv.height);
  if(!U.sheet||!E){ c.fillStyle='#2a3a22'; c.font='12px Verdana'; c.textAlign='center'; c.fillText(o.grp==="Everyone"?"no effect":"its drawn effect",80,84); return; }
  const paint=U.blend==='paint', im=paint&&E.add?paintImg(U.sheet):sheetImg(U.sheet); if(!im) return;
  const [a,z]=fxRange(U), n=z-a+1, fps=U.fps/(E.step||1), f=a+Math.floor(t*fps/1000)%(n+Math.round(fps*0.4));   /* (a short rest between loops) */
  if(f>z) return;
  const k=n>1?(f-a)/(n-1):1, al=U.fade>0&&k>1-U.fade?(1-k)/U.fade:1;
  c.save(); c.translate(80,80); if(U.spin) c.rotate(U.spin*Math.PI/180); if(U.flip) c.scale(-1,1);
  if(!paint) c.globalCompositeOperation='lighter';
  const g=Math.max(0,U.gain);
  for(let i=0;i<Math.ceil(g);i++){ c.globalAlpha=al*Math.min(1,g-i); c.drawImage(im,(f%E.cols)*E.cell,Math.floor(f/E.cols)*E.cell,E.cell,E.cell,-80,-80,160,160); }
  c.restore();
}
/* start: once the title is up, into a fight */
function fxStart(){
  if(typeof G==='undefined'||G.scene!=='title'){ setTimeout(fxStart,300); return; }
  fxSndMigrate();
  FXT.saved=JSON.parse(JSON.stringify(FX_USE));
  fxBuild(); fxFight(3,'');
  setInterval(fxTick,100);
}
if(FX_TEST){ if(typeof FX_USE==='undefined') window.FX_USE={}; addEventListener('load',()=>setTimeout(fxStart,300)); }
