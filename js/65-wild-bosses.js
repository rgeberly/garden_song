/* ================================================================
   KATHMANDU AND FLORIDA MAN (Dec 21, 2026; as settled in drafts/world-expansion-draft.md, sections 3, 4 and 7). Their pictures and animations were made
   in AutoSprite (tools/autosprite_pests.py). Neither is needed for the story. All their words are first drafts, to edit: KATHW, FLORW and what's in PESTS.

   KATHMANDU, a cat who walks on two legs, on the dune trail after dark: about one night in KATH_NIGHTS, and every Holiday night. He's Lv.38 however weak she
     is, so meeting him early means running, on the map (he's slower than her) or from the fight (canFlee: the least the chance is, boss or not). She's
     warned: his prints cross the trail, there's a yowl, and two gold eyes in the grass that go out when she's near or after a while; only then does he
     come. Gone by morning. Beaten, he stays away KATH_AWAY days.
   FLORIDA MAN, on the side dock at the fish camp in Cypress Slough, by day and in decent weather, about one day in FLOR_DAYS. He doesn't come after anyone:
     she walks up, he talks, and a fight only starts if she takes him up on it. Beaten, he's away FLOR_AWAY days (court).
   To try them: ?alltest&kathmandu and ?alltest&florida make tonight and today theirs; wildTest('kathmandu'|'florida') in the console goes there.
   New to PESTS: canFlee (above), sees and chase (from how far it comes for her, and how much quicker than the others), againSay (what's said as it gets
   back up: again), and to a move: atk (which of its attack animations it plays).
   ================================================================ */
Object.assign(PESTS,{
  florida:{name:"Florida Man",proper:true, hp:2400,acts:2,atk:160,def:17,agi:12, xp:14400,coin:270,min:1,col:'#e8704a',lv:30,where:'swamp',boss:true,size:1.1,
          intro:"\"You're not the pizza.\"",noFlee:"Florida Man is between you and the boardwalk. He's stretching.",outro:"Florida Man does a cannonball off the dock! ",
          about:"You've read about him. All of it was true, and it was all the same Tuesday.",skills:[
    {name:"Swings a Lawn Chair",kind:'hit',pow:1,w:3,fx:'bash',atk:'attack'},
    {name:"Throws a Live Possum",kind:'hit',pow:1.1,w:2,st:'scared',p:0.5,fx:'trash',atk:'attack'},
    {name:"Wrestles an Alligator",kind:'multi',pow:0.5,hits:3,w:2,fx:'bite',atk:'attack2'},
    {name:"Steals a Golf Cart",kind:'all',pow:0.75,w:2,fx:'ball',atk:'attack2'},
    {name:"Refuses to Leave the Drive-Thru",kind:'hide',heal:0.12,w:1,fx:'snack',atk:'attack2',say:"He's ordering for everybody. It's going to be a while."},
    {name:"Drinks Something Blue",kind:'charge',w:1.2,fx:'fade',atk:'attack2',say:"The can says \"NOT FOR PEOPLE.\" He's powering up!"}]},
  kathmandu:{name:"Kathmandu",proper:true, hp:3500,acts:2,furyActs:3,atk:232,def:21,agi:26, xp:32400,coin:620,min:1,col:'#e8b83a',lv:38,where:'trail',boss:true,night:true,size:1.05,again:0.5,canFlee:0.4,sees:170,chase:1.9,trophy:true,
          intro:"\"Mmm. A midnight snack.\" Kathmandu steps out of the dark!",noFlee:"",outro:"Kathmandu bows, very low, and is gone. ",againSay:"\"That's ONE.\" Kathmandu gets up again!",
          about:"Walks on two legs because he thinks four looks desperate. Not in a hurry. Never has been.",skills:[
    {name:"Pounce",kind:'hit',pow:1.35,w:3,fx:'claw',atk:'attack'},
    {name:"Moon Rake",kind:'all',pow:0.75,w:2,fx:'claw',atk:'attack'},
    {name:"Shredding Frenzy",kind:'multi',pow:0.45,hits:4,w:2,fx:'claw',atk:'attack'},
    {name:"Night Yowl",kind:'all',pow:0.25,w:1.5,st:'scared',p:0.5,fx:'wail',atk:'attack2'},
    {name:"Plays With His Food",kind:'charge',w:1,fx:'fade',say:"Kathmandu yawns, and shows all of his teeth."}]},
});
Object.assign(PEST_DROPS,{florida:['scratchoff','lawnchair'],kathmandu:['moonwhisker','kathearring']});
Object.assign(GOODS,{
  scratchoff:  {name:"Scratch-Off Ticket",value:2,   kind:'drop',col:'#f060a0',flavor:"He already scratched it. He says the other half's still good."},
  lawnchair:   {name:"Lawn Chair",        value:420, kind:'drop',col:'#e8a030',flavor:"It's been in more fights than you have. It's won most of them."},
  moonwhisker: {name:"Moon Whisker",      value:240, kind:'drop',col:'#c8d8f4',flavor:"It hums a little when the moon's out. Or it purrs."},
  kathearring: {name:"Kathmandu's Earring",value:900,kind:'drop',col:'#e8b83a',flavor:"He took it off himself, and held it out. You've never been so afraid of good manners."},
});
Object.assign(EQUIP,{
  lawnchair:   {name:"Lawn Chair",slot:'acc',desc:"Folds out in one motion. +40 max HP, and whoever has it mends 15% of their HP when they Focus or Meditate.",own:()=>!!G.gear.lawnchair,stats:{hp:40},perks:{rest:0.15}},
  kathearring: {name:"Kathmandu's Earring",slot:'acc',desc:"+15 Agility. 12% more critical hits, and everything hits 25% harder at night.",own:()=>!!G.gear.kathearring,stats:{agi:15},perks:{crit:0.12,night:0.25}},
});
MAP_BIGGER.florida=0.85; MAP_BIGGER.kathmandu=0.92;
const WILD_Q=location.search;
/* a number from 0 to 1 that's a day's own in this save, the same all day (k: whose) */
const dayRoll=k=>{ const v=Math.sin((G.day*12.9898+(G.wxSeed||7)%977*0.317+k*78.233))*43758.5453; return v-Math.floor(v); };

/* ---------- Kathmandu ---------- */
const KATH_NIGHTS=6, KATH_AWAY=10, KATH_LV=38, KATH_EYES=[5200,7500], KATH_COMES=4200, KATH_NEAR=95, KATH_FAR=215;
const KATHW={
  prints:"Paw prints. Cat prints. ...Each one's as big as your boot.", again:"Those prints again.",
  beaten:[K('amazed',"...We won? WE won?"),K('questioning',"He bowed. He was POLITE about it.")],
  tituba:{say:'tituba',text:"Hmph. (She sits down exactly where he was standing, and washes one paw. Slowly.)"} };
let KATH=null;
const kathNight=()=>G.area==='trail'&&isNight()&&!openingOn()&&(/[?&]kathmandu\b/.test(WILD_Q)||!!KATH&&KATH.test||!(G.story.kath&&G.day-G.story.kath<KATH_AWAY)&&(weekdayOf(G.day)==='Holiday'||dayRoll(1)<1/KATH_NIGHTS));
const trailOpen=(x,y)=>x>24&&y>60&&x<placeW(PLACES.trail)-24&&y<placeH(PLACES.trail)-40&&!placeSolid(x,y+9)&&!onBoardwalk(x,y);
function trailSpot(lo,hi){ const P=G.player; for(let i=0;i<80;i++){ const a=Math.random()*TAU, d=rnd(lo,hi), x=P.x+Math.cos(a)*d, y=P.y+Math.sin(a)*d; if(trailOpen(x,y)) return {x,y}; } return null; }
/* his prints: a line of them crossing the ground near her, as he was going */
function kathPrints(){ let best=[]; for(let i=0;i<30&&best.length<9;i++){ const s=trailSpot(35,120); if(!s) break; const a=Math.random()*TAU, L=[];
    for(let k=0;k<11;k++){ const w=Math.sin(k*0.5+i)*0.25, x=s.x+Math.cos(a+w)*k*15, y=s.y+Math.sin(a+w)*k*11, o=k%2?3.4:-3.4; if(!trailOpen(x,y)) break; L.push([x-Math.sin(a)*o,y+Math.cos(a)*o,a+w]); } if(L.length>best.length) best=L; } return best; }
/* each frame on the trail (updateMountainPests, 17-places.js) */
function kathTick(dt){
  const L=roamList(), i=L.findIndex(p=>p.species==='kathmandu'), n=beatN('kathmandu');
  if(n>(G.story.kathBeat||0)){ G.story.kathBeat=n; G.story.kath=G.day; KATH=null; if(i>=0) L.splice(i,1); if(n===1) playStory([{wait:500}].concat(KATHW.beaten,G.party.includes('tituba')?[KATHW.tituba]:[],[{run:()=>autoSave()}])); return n===1; }
  if(!kathNight()){ if(i>=0) L.splice(i,1); if(!KATH||!KATH.test) KATH=null; return false; }
  if(!KATH||KATH.day!==G.day) KATH={day:G.day,test:KATH&&KATH.test,t:0,prints:null,eyes:null,out:i>=0};
  const S=KATH; S.t+=dt; enemySheet('kathmandu'); if(!S.prints) S.prints=kathPrints();
  if(!S.said&&S.t>1100){ S.said=true; if(!(i>=0)) say(G.story.kathSeen?KATHW.again:KATHW.prints); G.story.kathSeen=true; }
  if(!S.yowl&&S.t>3400){ S.yowl=true; if(!S.out) kathYowl(); }
  if(S.out) return false;
  if(!S.eyes&&S.t>KATH_EYES[0]){ const e=trailSpot(110,165); if(e) S.eyes={...e,t:0,a:0}; }
  if(S.eyes&&!S.gone){ const e=S.eyes; e.t+=dt; e.a=Math.min(1,e.t/900); if(e.t>KATH_EYES[1]||e.t>1300&&Math.hypot(e.x-G.player.x,e.y-G.player.y)<KATH_NEAR) S.gone=S.t; }
  if(S.gone&&S.t-S.gone>KATH_COMES&&G.scene==='world'){ const s=trailSpot(KATH_FAR,KATH_FAR+140); if(s){ const lv=Math.max(KATH_LV,Math.min(Math.round(partyLevel()),KATH_LV+PEST_LV_REACH)); S.out=true; L.push({species:'kathmandu',lv,x:s.x,y:s.y,hp:pestStats('kathmandu',lv).hp,roam:null}); } }
  return false; }
/* a yowl a long way off: Tituba's own meow, slowed right down, with its echo */
function kathYowl(){ if(sfxAt('kath_yowl')>0||!AC) return; const Q=typeof SOUNDS!=='undefined'&&SOUNDS.tituba_meow, B0=Q&&SND_BUF[Q.files[0]]; if(!B0) return;
  const out=AC.createGain(), f=AC.createBiquadFilter(); f.type='lowpass'; f.frequency.value=1100; out.gain.value=0.55*volK('other'); f.connect(out); out.connect(AC.destination);
  [[0,1],[0.42,0.4],[0.86,0.18]].forEach(([d,v])=>{ const s=AC.createBufferSource(), g=AC.createGain(), t=AC.currentTime+d; s.buffer=B0.buf; s.playbackRate.setValueAtTime(0.5,t); s.playbackRate.linearRampToValueAtTime(0.36,t+2.2); g.gain.value=v; s.connect(g); g.connect(f); s.start(t,B0.off); }); }
/* his prints on the ground (drawPlace) */
function kathEnts(cam){ const S=KATH; if(!S||G.area!=='trail'||!isNight()) return []; const E=[];
  if(S.prints&&S.prints.length) E.push({y:-1e6,f:()=>{ b.save(); b.fillStyle='#3a2a1c'; S.prints.forEach(([x,y,a])=>{ const s=placeKait(y); b.save(); b.translate(x-cam.x,y+9-cam.y); b.scale(s,s*0.72); b.rotate(a+Math.PI/2); b.globalAlpha=0.42;
      b.beginPath(); b.ellipse(0,1.6,3.6,2.9,0,0,TAU); b.fill(); [[-3.7,-1.9],[-1.4,-3.9],[1.4,-3.9],[3.7,-1.9]].forEach(([u,v])=>{ b.beginPath(); b.ellipse(u,v,1.25,1.6,u*0.12,0,TAU); b.fill(); }); b.restore(); }); b.restore(); }});
  return E; }
/* what shines in the dark, over the night's tint (drawPlace): the eyes in the grass, and his own as he comes (KATH_EYE: how high his near eye is in each
   frame of his sheets, the sheet's px over his feet; the far one a little before it) */
const KATH_EYE={walk:[59,[122,122,122,120,118,118,122,122,124,126,126,124,122,120,118,118,118,120,122,124,124,124,124,122,122]],stance:[60,[122,122,122,124,124,124,124,124,122,122,122,124,124,124,122,122,122,122,122,122,122,122,122,122,122]]};
function kathShine(x,y,s,a,lid){ glowAt(x,y,7*s,'#ffb820',0.42*a); b.save(); b.globalAlpha=a; b.translate(x,y); b.scale(s,s); b.fillStyle='#ffe48a'; b.beginPath(); b.ellipse(0,0,1.7,1.15*lid,0,0,TAU); b.fill(); b.fillStyle='#3a2408'; b.fillRect(-0.3,-1*lid,0.6,2*lid); b.restore(); }
function kathGlow(cam){ if(G.area!=='trail'||!isNight()) return; const S=KATH, p=roamList().find(p=>p.species==='kathmandu'); if(!p&&!(S&&S.eyes)) return; b.save(); b.scale(ZV,ZV);
  const e=S&&S.eyes; if(e&&(!S.gone||S.t-S.gone<220)){ const s=placeKait(e.y), lid=(e.t%2900)<130||S.gone?0.15:1, a=e.a*(S.gone?1-(S.t-S.gone)/220:1); [-4,4].forEach(d=>kathShine(e.x-cam.x+d*s,e.y-cam.y-26*s,s*1.15,a,lid)); }
  if(p&&enemyAnim('kathmandu','walk')&&G.scene==='world'){ const kind=p.moving===false?'stance':'walk', [ex,L]=KATH_EYE[kind], i=Math.floor((G.t+(p.ph||0)*1000)*enemyFps('kathmandu',kind)/1000)%L.length, s=placeKait(p.y), k=pestMapS('kathmandu')*ENEMY_ANIM.kathmandu.k/SC*s, f=p.face?1:-1;
    [[0,0],[8.5,-0.7]].forEach(([u,v],n)=>kathShine(p.x-cam.x+f*(ex+u)*k,p.y-cam.y-(L[i]+v)*k,s*(n?0.75:1),1,(G.t%3700)<120?0.2:1)); }
  b.restore(); }

/* ---------- Florida Man ---------- */
const FLOR_DAYS=3, FLOR_AWAY=6, FLOR_LV=30, FLOR_READY=26, FLOR={x:722,y:361,face:false,n:0};
const FLOR_WHO={name:"Florida Man"}, FM=t=>({say:'npc',who:FLOR_WHO,text:t});
const FLORW={
  saw:"There's a man on the fish camp's dock. He's flexing at a turtle.",
  first:[FM("You're not the pizza."),K('questioning',"No, sir."),FM("That's fine. That's FINE. I got a possum."),
    FM("You're from Sweetbay? You know Dolph? Big guy, sells bait? Me and Dolph go WAY back. I owe that man a boat."),FM("Not money for a boat. A BOAT."),
    FM("And the running fella! Chason! We raced once. He was on foot. I was on a mower."),K('grin',"Who won?"),FM("The mower."),
    FM("Anyhow, this here's my dock. I got paperwork."),K('questioning',"That's a menu."),FM("It's LAMINATED.")],
  hello:["I'm not allowed in the drive-thru. Any drive-thru. It's a STATEWIDE thing.","You ever look a gator in the eye? Don't. They're shy.","My lawyer says I can't talk about the golf cart. So I'm just gonna POINT at it.","Know what's in this can? ME NEITHER.","I had a shirt this morning."],
  title:"Florida Man", subs:["He's doing lunges. Nobody asked.","He has a lawn chair, and he isn't sitting in it.","He's standing between you and absolutely nothing."],
  fight:"Fight him for the dock", leave:"Back away slowly", early:K('concerned',"(I don't think he feels pain. I'd better come back stronger.)"),
  start:[K('determined',"I'll fight you for it."),FM("HOLD MY CHAIR. ...No. Gimme that back. I need it.")],
  beaten:[FM("GOOD fight! GREAT fight! Same time tomorrow? No! I got court."),K('grin',"Good luck!"),FM("I'm on the JURY!")],
  capn:["You met him, didn't you? Shorts? Lawn chair?","That man owes me a boat."], chason:["You met my guy from the slough! Legend.","We don't talk about the mower, sis."] };
const florBeaten=()=>beatN('florida')>(G.story.florBeat||0);
const florHere=()=>G.area==='swamp'&&!openingOn()&&(FLOR.off||!(G.story.flor&&G.day-G.story.flor<FLOR_AWAY)&&(/[?&]florida\b/.test(WILD_Q)||FLOR.test||gregWaits()||dayRoll(2)<1/FLOR_DAYS)&&G.clock>=9*60&&G.clock<20*60&&!wx().storm&&wxOf(G.day)!=='storm'&&season()!=='winter');
const florSolid=(x,y)=>florHere()&&!FLOR.off&&Math.hypot(x-FLOR.x,y-FLOR.y)<18;     /* (he stands on the only steps up to his porch and its chest) */
const nearFlor=(f=1)=>florHere()&&!FLOR.off&&Math.hypot(G.player.x-FLOR.x,G.player.y+9-FLOR.y)<44*f;
/* each frame in the slough (updateMountainPests) */
function florTick(dt){
  if(florBeaten()){ G.story.florBeat=beatN('florida'); G.story.flor=G.day; FLOR.test=false; FLOR.off=1; FLOR.face=G.player.x>FLOR.x;
    playStory([{wait:500}].concat(FLORW.beaten,[{run:()=>{ FLOR.off=0; sfxAt('flor_splash'); for(let k=0;k<3;k++) poolRipple(FLOR.x+rnd(-8,8),FLOR.y-40+rnd(-4,4),k===0); autoSave(); }}])); return true; }
  if(!florHere()) return false; enemySheet('florida'); if(G.scene==='world'&&!nearFlor(1.6)) FLOR.face=Math.sin(G.t/2600)>0;
  if(FLOR.day!==G.day&&Math.hypot(FLOR.x-G.player.x,FLOR.y-G.player.y)<300){ FLOR.day=G.day; if(!G.story.florMet) say(FLORW.saw); }
  return false; }
function florInteract(){ if(!nearFlor()) return false; const S=G.story, first=!S.florMet; S.florMet=S.florMet||G.day; FLOR.face=G.player.x>FLOR.x;
  playStory([{run:()=>{ G.player.dir=dirFromVec(FLOR.x-G.player.x,FLOR.y-G.player.y-9); G.player.moving=false; }}].concat(first?FLORW.first:[FM(florGregSays()||FLORW.hello[(G.day+FLOR.n++)%FLORW.hello.length])],partyLevel()<FLOR_READY?[FLORW.early]:[],
    [{run:()=>askFolk(FLOR_WHO,{title:FLORW.title,sub:FLORW.subs[(G.day+FLOR.n)%FLORW.subs.length],answers:[{name:FLORW.fight,say:FLORW.start.concat([{run:()=>{ G.scene='world'; enterBattle({species:'florida',lv:FLOR_LV,x:FLOR.x,y:FLOR.y,hp:pestStats('florida',FLOR_LV).hp}); }}])},{name:FLORW.leave,say:{run:()=>{}}}],none:{run:()=>{}}})}])); return true; }
function florEnts(cam){ if(!florHere()) return []; const at=()=>[FLOR.x-cam.x,FLOR.y-cam.y,placeKait(FLOR.y)];
  return [{y:FLOR.y,o:'florida',sh:c=>{ const [x,y,s]=at(); c.translate(x,y); c.scale(s,s); c.translate(-x,-y); pestShadow(c,'florida',x,y,G.t,FLOR.face,0,false); },
    f:()=>{ const [x,y,s]=at(); b.save(); b.translate(x,y); b.scale(s,s); b.translate(-x,-y); drawPestWorld(b,'florida',x,y,G.t,FLOR.face,0,false,false); b.restore(); }}]; }
/* two who know him say so, once she's met him */
for(const [n,t] of [["Cap'n",FLORW.capn],['Chason',FLORW.chason]]) if(FOLK_TALK[n]&&FOLK_TALK[n].lines) FOLK_TALK[n].lines.push({t,once:'florida-'+n,now:true,w:4,if:()=>!!G.story.florMet&&!openingOn()});

/* beaten with Kaitlyn knocked out, she's carried home and never sees the trail or the slough that day (carriedHome, 12-battle.js; L: what she says as
   she wakes): Kathmandu's first line is said then, after it (she didn't see him bow, and Tituba's part is where he stood); Florida Man's is his own goodbye on his dock, so it's
   not said at all. Either way it's settled now, not the next time she's there, days later */
function wildWoke(L){
  const n=beatN('kathmandu'); if(n>(G.story.kathBeat||0)){ const first=!G.story.kathBeat; G.story.kathBeat=n; G.story.kath=G.day; KATH=null; G.trlPests=(G.trlPests||[]).filter(p=>p.species!=='kathmandu'); if(first&&L) L.push(KATHW.beaten[0]); }
  if(florBeaten()){ G.story.florBeat=beatN('florida'); G.story.flor=G.day; FLOR.test=false; FLOR.off=0; } }
function wildTest(who){ if(!ALL_TEST&&!PARTY_TEST) return "Open the game with ?alltest first."; story=null; G.scene='world'; G.indoors=false;
  if(who==='kathmandu'){ G.area='trail'; placeImg('trail'); G.clock=21*60; G.trlPests=[]; KATH={day:-1,test:true}; delete G.story.kath; place(270,660,0); return "Look at the ground."; }
  if(who==='florida'){ G.area='swamp'; placeImg('swamp'); G.clock=11*60; FLOR.test=true; FLOR.off=0; FLOR.day=0; delete G.story.flor; place(FLOR.x-34,FLOR.y+16,2); return "On the dock."; }
  return "Steps: kathmandu, florida"; }
