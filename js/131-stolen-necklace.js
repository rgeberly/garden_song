/* ================================================================
   THE STOLEN NECKLACE (Dec 29, 2026; the user's idea, and their answers: drafts/stolen-necklace-draft.md)
   1. The Heartwood's last root won't take without something of Sunshine's: her necklace (hwWhyNot; neckWants). Without it Kaitlyn's
      pointed to the grave (G.story.neckAsk: the day it asked; a note on her map), where an A on Sunshine's Song finds it as ever, or a
      gust of wind on the third try since (neckGust).
   2. With it the root takes, the tree's Ancient, and the hole under it stays shut (neckWaits: rootsReady, 94-roots.js) until
   3. that night (or the first one with nothing else in it: neckNightDue, by sleepNext): she hangs the necklace on her bedpost, and something
      comes for it (neckNight), over two paintings; out in the garden it goes down under the tree with it, and the hole's open.
      The necklace is gone from her gear and from whoever had it on (neckTake).
   4. Under the Heartwood a gold glint keeps one place ahead of her (drawGlint); in the Nest it won't give it up (NECKW.ours).
   5. In the ending Crystal gives it back (neckBack, before the children go: endRoots, 51-ending.js). From then on it's the best there is:
      30% more EXP and coins for the party, and it gets its wearer up again once a fight (EQUIP.sunnecklace's perks and words are read afresh).
   G.story.neck: {s:'given'|'stolen'|'back', day, by: who had it on and where}. A game that was already Ancient isn't touched: no theft, but the
   necklace is just as good after the ending. Not in the test modes, but for ?alltest&new=neck (neckTest) and the necklace on trial there.
   Paintings: the art folder's cutscenes/the stolen necklace/, python tools/build_meet.py neck_thief neck_wakes neck_back.
   Every word is in NECKW.
   ================================================================ */
const NECKW={
  cold:"(It's drinking, but it's still cold. ...It wants something of hers.)",
  where:"(Grandma's song. I should play it for her again.)",
  took:"(She holds Grandma's necklace against the bark. It's warm. ...The root takes.)",
  note:"The Heartwood wants something of Grandma's", noteLost:"It took Grandma's necklace",
  gust:[K('questioning',"...Where did that wind come from?")],
  night:[K('warm-smile',"(She hangs the necklace on her bedpost.)"),K('warm-smile',"Night, Grandma.")],
  thief:[AQ("...Warm."),AQ("Our sun."),AQ("Our shiny. Ours.")],
  wakes:[K('amazed',"...Hey. HEY!"),K('battle-shout',"That's my grandma's!")],
  down:[K('amazed',"It went down. Right under the Heartwood."),K('determined',"...First light. The minute there's any.")],
  morning:[K('determined',"It's light. That's all I was waiting for.")],
  hole:[K('questioning',"(A little gold link, right at the edge.)"),K('determined',"It took Grandma's necklace. I'm getting it BACK.")],
  sun:[AQ("Our sun...")], ours:[K('determined',"That isn't yours."),AQ("No. OURS.")],
  back:[GS('Crystal',"This is yours. We only wanted to keep warm.",{face:'crystal-sorry'}),GS('Sunshine',"It's hers, now.")],
  desc:["Grandma's. Warm, even in the rain. The party gets 10% more EXP.","Grandma's. Warm all the way through, now. The party gets 30% more EXP and coins, and it gets its wearer back up once a fight."]
};
const NECK={on:false,post:0,glow:false,test:false};
const neckS=()=>G.story&&G.story.neck||null, neckIs=s=>{ const n=neckS(); return !!n&&n.s===s; };
const neckGone=()=>neckIs('stolen'), neckWaits=()=>neckIs('given')&&!endingOn();
const neckHas=()=>!!(G.gear&&G.gear.sunnecklace);
/* ---------- what it's worth ---------- */
{ const E=EQUIP.sunnecklace, best=()=>!!(typeof G!=='undefined'&&G&&G.story&&G.story.ended), P0={xp:0.1}, P1={xp:0.3,coin:0.3,again:1};
  Object.defineProperty(E,'perks',{get:()=>best()?P1:P0,enumerable:true}); Object.defineProperty(E,'desc',{get:()=>NECKW.desc[best()?1:0],enumerable:true}); }
/* ---------- the last root ---------- */
const neckWants=()=>(!NO_SAVE||NECK.test)&&!neckS()&&!G.story.ended&&hwGrownN()===HW_STAGES[5][0]-1&&(G.hw.top||0)<5&&(G.hw.shown||0)<5;
hwWhyNot=(was=>function(x){ const w=was(x); return w||(neckWants()&&!neckHas()?NECKW.cold:null); })(hwWhyNot);
hwGrow=(was=>function(x){ const want=neckWants(); if(want&&!neckHas()&&!hwRoots()[x.id]&&hwWhyNot(x)===NECKW.cold&&!G.story.neckAsk){ G.story.neckAsk=G.day; G.story.neckTry=0; }
  const r=was(x); if(r&&want&&hwGrownN()>=HW_STAGES[5][0]){ G.story.neck={s:'given',day:G.day}; delete G.story.neckAsk; delete G.story.neckTry; say(NECKW.took); autoSave(); } return r; })(hwGrow);
/* out of the menu again after it asked: where to look for it */
let neckSaid=0;
updateWorld=(was=>function(dt){ was(dt); if(G.story&&G.story.neckAsk&&!neckSaid&&G.scene==='world'&&!story&&!neckHas()){ neckSaid=1; playStory([K('questioning',NECKW.where)]); } })(updateWorld);
/* at the grave: the third go since it asked finds it, whatever the score */
function neckGust(){ if(!G.story.neckAsk||neckHas()||neckGone()) return false; G.story.neckTry=(G.story.neckTry||0)+1; return G.story.neckTry>=3; }
const neckWind=()=>[{run:()=>windSound(3.6)},{wait:1500},...NECKW.gust,{wait:500}];
WM_NOTES.push(a=>a==='graveyard'&&!!G.story.neckAsk&&!neckHas()&&NECKW.note, a=>a==='garden'&&neckGone()&&NECKW.noteLost);
/* ---------- the night ---------- */
const neckNightDue=()=>neckWaits()&&(!NO_SAVE||NECK.test)&&!openingOn()&&(G.hw.shown||0)>=5&&(collectorBeaten()||NECK.test)&&!wellNightDue()&&!dizzyNight()&&!texLastDay()&&!withoutKait()&&!(typeof xmasUp==='function'&&(xmEve()||xmDay()));
sleepNext=(was=>function(){ if(sleep&&sleep.phase==='out'&&!sleep.nap&&!sleep.ko&&neckNightDue()){ sleep=null; neckNight(); return; } return was(); })(sleepNext);
wxOf=(was=>function(day){ return NECK.on&&day===G.day?'sunny':was(day); })(wxOf);
/* off her, or whoever wears it, and gone; and given back, to whoever had it if that place is still free */
function neckTake(){ const by=[]; for(const id in G.equip) for(const [s] of EQUIP_SLOTS) if((G.equip[id]||{})[s]==='sunnecklace'){ delete G.equip[id][s]; by.push([id,s]); refitMember(id); }
  delete G.gear.sunnecklace; G.story.neck={s:'stolen',day:G.day,by}; }
function neckGive(){ const n=neckS()||{}; G.gear.sunnecklace=1; for(const [id,s] of n.by||[]) if(G.equip[id]&&!G.equip[id][s]){ G.equip[id][s]='sunnecklace'; refitMember(id); } G.story.neck={s:'back',day:G.day}; }
/* (her necklace on the bedpost by her head, house px: NECK.post 1 while it's there) */
const NECK_POST=[208.6,169], NECK_PEND=[94,127,49,90];      /* (the post by the lamp, just under its knob; and where the flower is in the necklace's own picture) */
inBedEnts=(was=>function(at){ const L=was(at); if(NECK.post&&L.length) L.push({y:206,f:()=>{ const [x,y]=at(...NECK_POST), [x1]=at(NECK_POST[0]+10,NECK_POST[1]), k=(x1-x)/10, im=shopCut('sunshine necklace'), sway=Math.sin(G.t/1300)*0.35; if(!im) return;
    b.save(); b.translate(x,y); b.scale(k,k); b.globalCompositeOperation='lighter'; const g=b.createRadialGradient(sway,12,0,sway,12,19), q=0.85+0.15*Math.sin(G.t/700); g.addColorStop(0,'rgba(255,205,110,'+0.42*q+')'); g.addColorStop(1,'rgba(255,170,60,0)'); b.fillStyle=g; b.fillRect(-20,-8,40,40); b.globalCompositeOperation='source-over';
    b.lineCap='round'; for(const [c,w] of [['#6a4210',1.15],['#f3bf52',0.6]]){ b.strokeStyle=c; b.lineWidth=w; b.beginPath(); b.moveTo(-3.7,0); b.quadraticCurveTo(-2.4,5,sway,8.6); b.quadraticCurveTo(2.6,5,3.7,0); b.stroke(); }
    b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; const [sx,sy,w,h]=NECK_PEND, W=5.6; b.drawImage(im,sx,sy,w,h,sway-W/2,8,W,W*h/w); b.restore(); }}); return L; })(inBedEnts);
/* (what the shadow has in its hand as it goes) */
drawShade=(was=>function(c,s,x,y,k){ was(c,s,x,y,k); if(!NECK.glow||s!==NIGHT1.shade) return; const X=x+(s.left===false?1:-1)*9*k, Y=y-7*k, q=0.8+0.2*Math.sin(G.t/130); c.save(); c.globalCompositeOperation='lighter';
  for(const [r,a] of [[30,0.5],[13,0.8],[5,1],[3,1]]){ const g=c.createRadialGradient(X,Y,0,X,Y,r*k); g.addColorStop(0,'rgba(255,214,120,'+a*q+')'); g.addColorStop(1,'rgba(255,170,60,0)'); c.fillStyle=g; c.fillRect(X-r*k,Y-r*k,2*r*k,2*r*k); } c.restore(); })(drawShade);
const neckOff=()=>{ NECK.on=NECK.glow=false; NECK.post=0; NIGHT1.on=false; NIGHT1.bed=null; NIGHT1.shade=null; OP.mv=[]; OP.cam=null; OP.z=OP.zTo=1; dizzyGone(); };
function neckNight(){
  const dog=!!(G.story.dizzy&&!G.allies.dizzy), [hx,hy]=[RHOLE.x,RHOLE.y]; NECK.on=NIGHT1.on=true; NIGHT1.was=G.clock; NIGHT1.shade=null; OP.mv=[]; OP.actors={}; G.msgT=0; placeImg('garden'); holeImg(); shadePic();
  if(['sunday'].includes(dcWorn())) delete G.style.wear.outfit;       /* (not out of doors at three in the morning in her Sunday best) */
  playStory([{fade:'out',ms:1},{run:()=>{ setMusic(null); G.clock=25*60+50; G.area='garden'; G.indoors=true; G.poolSeq=null; G.suit=G.wet=G.swim=false; everyoneUp().concat('kaitlyn').forEach(id=>{ const M=member(id); M.hp=M.maxhp; M.mp=memberMaxMp(id); });
        houseImg(); inBedImg(); quiltImg(); place(230,262,6); NIGHT1.bed={shut:0}; NECK.post=1; if(dog) dizzySet({x:DIZ_RUG.x,y:DIZ_RUG.y,face:false,wet:false,pose:'lie'}); }},opReady,opClose(1.5,true),{wait:600},{fade:'in',ms:1600},{wait:700},...NECKW.night,{wait:500},{run:()=>{ NIGHT1.bed.shut=G.t; }},{wait:1900},{fade:'out',ms:2600},{wait:1500},
    /* hours later: something small and wet on the boards */
    {run:()=>{ scratchSound(5); }},{wait:1500},{run:()=>scratchSound(3)},{wait:900},...meetIn('neck_thief',2600),...NECKW.thief,{wait:700},{run:()=>sfxAt('door_open')},{wait:250},
    {art:'neck_wakes'},{until:()=>!!meetPic('neck_wakes')&&storyArtIn()||story.t>12000},{wait:500},...NECKW.wakes,{run:()=>rootGiggle()},{wait:900},
    {fade:'out',ms:450},{art:null},{run:()=>{ neckTake(); NECK.post=0; NIGHT1.bed=null; NECK.glow=true; leaveHouse(); G.area='garden'; G.indoors=false; G.clock=26*60-4; OP.z=OP.zTo=1.9; place(552,346,6); dizzyGone(); const [ax,ay]=RHOLE.at;
        NIGHT1.shade={x:518,y:338,left:true,look:false,path:[[502,308],[484,293],[ax+6,ay+12],[ax,ay-8]],sp:0}; OP.cam={x:500,y:318,tx:462,ty:292}; }},opReady,{fade:'in',ms:500},{run:()=>{ if(NIGHT1.shade) NIGHT1.shade.sp=0.15; }},{wait:350},{run:()=>{ opGo('K',[[514,330],[502,308],[490,298],[437,300]],{run:true,dir:0}).run(); }},
    {until:()=>!NIGHT1.shade||!NIGHT1.shade.path},{run:()=>{ NIGHT1.shade=null; NECK.glow=false; NECK.fall=G.t; sfx('whoosh',0.5); }},{run:()=>opLook(hx+20,hy+20).run()},opDone('K'),{wait:900},{run:()=>rootGiggle(hx,0.4)},{wait:1000},...NECKW.down,{wait:500},{fade:'out',ms:1500},
    {run:()=>{ neckOff(); sleep={phase:'out',t:1e6,early:false,nap:0}; setMusic(null); G.scene='sleep'; }}]);
  story.fade=1; }
/* (no "what a good sleep" the morning after) */
morningTalk=(was=>function(o){ const L=was(o), n=neckS(); if(!neckGone()||n.day!==G.day-1) return L; const back=o.back&&o.back.length?L.filter(s=>o.back.some(q=>String(s.text).includes(q))).slice(0,1):[]; return [...NECKW.morning,...back]; })(morningTalk);
/* the way it went: a light sinking out of sight in the hole, and in the morning one gold link at its edge */
drawHole=(was=>function(x,y){ was(x,y); const t=NECK.fall?G.t-NECK.fall:9e9; if(t>=0&&t<1500) glowAt(x,y+4,30*(1-t/2200),'#ffc860',0.6*(1-t/1500));
  if(neckGone()&&!rootS().ladder&&!NECK.on){ const X=x+RHOLE.rx+7, Y=y+7, q=Math.pow(Math.max(0,Math.sin(G.t/620)),6); b.save(); b.strokeStyle='#6a4210'; b.lineWidth=1.9; b.beginPath(); b.ellipse(X,Y,2.1,1.4,-0.4,0,TAU); b.stroke(); b.strokeStyle='#ffd76a'; b.lineWidth=0.9; b.stroke(); b.restore(); glowAt(X+1,Y-1,5+5*q,'#ffe6a0',0.35+0.5*q); } })(drawHole);
/* ---------- under the Heartwood: a glint of gold by the way on, always one place ahead ---------- */
const GLINT_WAY={rootfall:'mossgarden',mossgarden:'knots',knots:'handshall',handshall:'otherside',otherside:'nest'};
const GLINT={area:null,at:null,a:0,t:0};
function drawGlint(cam){ const to=GLINT_WAY[G.area]; if(!to||!neckGone()) return; if(GLINT.area!==G.area){ const z=zoneArrival(G.area,to); Object.assign(GLINT,{area:G.area,at:z&&[z.x,z.y-14],a:1,t:G.t}); }
  if(!GLINT.at) return; const [x,y]=GLINT.at, d=Math.hypot(G.player.x-x,G.player.y-y); if(d<150&&GLINT.a===1) GLINT.a=0.999; if(GLINT.a<1) GLINT.a=Math.max(0,GLINT.a-0.018); if(GLINT.a<=0) return;       /* (it's off again as she comes near) */
  const k=GLINT.a, u=G.t-GLINT.t, X=x-cam.x+Math.sin(u/900)*7, Y=y-cam.y+Math.sin(u/610)*4-(1-k)*10, q=0.7+0.3*Math.sin(u/150); glowAt(X,Y,30,'#ffb850',0.42*k*q); glowAt(X,Y,11,'#ffd878',0.85*k*q); glowAt(X,Y,3.6,'#fffbe8',k); }
for(const a in GLINT_WAY) if(typeof DUNG!=='undefined'&&DUNG[a]) DUNG[a].top=(was=>function(cam){ const r=was&&was.apply(this,arguments); drawGlint(cam); return r; })(DUNG[a].top);
/* ---------- in the ending: just before the children go on ahead ---------- */
const neckEnd=L=>neckGone()?[...L.slice(0,-1),{wait:500},...meetIn('neck_back',1600),...NECKW.back,{wait:2600},{run:neckGive},...meetOut(),{wait:600},L[L.length-1]]:L;
/* ---------- its paintings on a wide screen and a tall one; and in Lore > Memories ---------- */
Object.assign(MEET_AT,{
  neck_thief:{w:[0.36,0.3,0.42],t:[0.3,0.5,1, 0.5,0.5,1, 9000]},
  neck_wakes:{w:[0.36,0.3,0.36],t:[0.74,0.5,1, 0.24,0.5,1, 3400]},
  neck_back: {w:[0.36,0.24,0.24],t:[0.4,0.5,1, 0.6,0.5,1, 11000]}});
MEMORIES.splice(MEMORIES.findIndex(m=>m.id==='end'),0,{id:'neck',name:"Our Shiny",about:"What came in the night for Grandma's necklace",bg:'meet_neck_thief',seen:()=>neckGone()||neckIs('back'),steps:()=>[...meetIn('neck_thief'),...NECKW.thief,{art:'neck_wakes'},{until:()=>!!meetPic('neck_wakes')&&storyArtIn()||story.t>12000},...NECKW.wakes]});
/* to try it: neckTest('root'|'grave'|'night'|'hole'|'nest'|'end') in ?alltest, or ?alltest&new=neck for the night */
function neckTest(step='night'){ if(!ALL_TEST&&!PARTY_TEST) return "Open the game with ?alltest first."; story=null; ask=null; sleep=null; B=null; NECK.test=true; neckSaid=0; G.scene='world'; G.pests=[]; G.indoors=false; G.area='garden'; G.suit=G.swim=false; delete G.story.neck; delete G.story.neckAsk; delete G.story.ended; G.gear.sunnecklace=1;
  const R=hwRoots(), all=hwRootNodes(); all.forEach(x=>{ R[x.id]=1; }); HW_V++; G.hw.shown=G.hw.top=5; const H=GARDEN.heartwood; place(H.x+60,H.y+60,7);
  if(step==='root'||step==='grave'){ const last=all.filter(x=>hwRoots()[x.id]&&x.i===2)[0]||all[all.length-1]; delete R[last.id]; HW_V++; G.hw.shown=G.hw.top=4; if(step==='grave'){ delete G.gear.sunnecklace; for(const id in G.equip) for(const [s] of EQUIP_SLOTS) if(G.equip[id][s]==='sunnecklace') delete G.equip[id][s]; G.story.neckAsk=G.day; G.story.neckTry=0; neckSaid=1; G.area='graveyard'; placeImg('graveyard'); place(GRAVE.x+14,GRAVE.y+40,0); } return "The last root: "+last.name; }
  equipOf('kaitlyn').acc1='sunnecklace'; G.story.neck={s:'given',day:G.day}; if(step==='night'){ neckNight(); return "The night."; }
  neckTake(); const S=rootS(); delete S.won; if(step==='hole'){ delete S.ladder; G.clock=9*60; return "By the hole."; } S.ladder=1; if(step==='nest') return rootTest('onighee'); endingStart('roots'); return "The ending."; }
newTest=(was=>function(w){ return w==='neck'?neckTest('night'):was(w); })(newTest);
