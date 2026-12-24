/* ================================================================
   BIG BRO'S BACKYARD: the kicking game (Dec 21, 2026; the plan: drafts/new-features-draft.md, section 4)
   Behind the bistro Chason holds the pads and calls it, high, body or low, and a ring closes on the pad: kick that height as
   it gets there. Thirty kicks, quicker as they go. After the tenth he now and then switches at the last moment, after the
   fourteenth he calls two in a row, and every tenth is a big one: hold any kick, and let go in the gold.
   Talk to him at the bistro (folkOptions, 17-places.js) or openYard() in the console. It takes YARD_MIN minutes; the first
   time each day is worth EXP, up to what a song at the music stand is (practiceXp).
   How clean it was (her form, %) is a belt (BELTS), kept for good in G.lore.yard ({belt, best, n}): each past the first gives
   her kicks BELT_KICK more power and BELT_CRIT more critical hits (perkOf, wrapped at the end).
   A tell (the user, Dec 21): when he's going to switch, from the moment he calls it till he does, a glint twinkles at his eye,
   the pads shimmy, the closing ring is a broken line and a little sound plays (yard_tell): every time, never otherwise (YARD_EYE, yardGlint).
   Challenges (the user, Dec 21): once she's kicked the pads once, Chason's "Challenge" lists the villagers she's met
   (YARD_RIVALS, a tier each: YARD_TIERS; a tier shows once the Heartwood's big enough and the tiers before it are beaten: yardTierOpen). The rival goes first, a
   short show (st 'rival', YD.show: a few kicks that go as their form says), then her thirty kicks, quicker and trickier by tier
   (YARD_MODE), and she wins by matching their form or better. The first win over each: coins and hearts (G.lore.yard.won), and
   over Doc a stripe on her belt, worth one more belt (G.lore.yard.stripe, yardBeltN). Sister Colette (gag): she goes first, her
   one kick sends Chason flying, and that's that; it can't be won (G.lore.yard.col: he has a word about it next time).
   The rivals' kicks are stills made in AutoSprite, Doc in his gi, Sister Colette's one kick an animation (drawYardFolk,
   YARD_RIVAL_ART; their walking pictures and a gi drawn on, yardGi, only until those have loaded).
   On Status the belts' bonus is a group of its own, not counted in with her gear's (memberEffects, statusGroups, wrapped at the end).
   What he says is all in YARDW, the rivals' words in YARD_RIVALS. The pictures: tools/build_backyard.py (the yard by season, and Chason: YARD_ART); her kicks are
   her battle rows (karate, kick, low, moon, hurricane), in whatever she's wearing.
   ================================================================ */
const YARDW={
  hello:["Kick where I hold it, right as the ring closes. High, body, low.","Every tenth one, give me everything you've got."],
  back:["Show me what you've got, sis.","Shoes tied? Let's go.","I've been thinking about this all morning.","Pads are on. Whenever you're ready."],
  good:["Good! Again!","There it is, sis!","Hips! Use the hips!","Breathe OUT on the kick!","That's the one!","Beautiful. I felt that in my shoulders.","Oh, that had some MUSTARD on it."],
  miss:["Eyes on the pad!","I could've made a sandwich.","Wrong one. Shake it off.","Reset. Breathe.","Happens to everybody. Not to me, but to everybody."],
  two:["One-two!","Double up!","Two!"],
  big:"BIG ONE! Hold it...", last:"Last one. EVERYTHING you've got!",
  boom:["OKAY! Okay. Wow. Give me a second.","I saw my grandfather just now.","That one's going to show up on Doc's X-rays."],
  soft:"Let it fill up, then let it go.", late:"You gotta HOLD it, sis.",
  end:[[95,"I don't have anything left to teach you. I'm still gonna, though."],[79,"Look at you! Protein's on me."],[55,"That's real progress. Same time tomorrow?"],[0,"Everybody's first belt is white. Even mine was."]],
  belt:"New belt! Stand up straight, I'm tying it.",
  /* (challenges) */
  rival:"{who} goes first, then you. Cleanest form takes it. A tie's yours, sis.", turn:"Your turn, sis!", rematch:["Run it back!","Again? I love it. Pads up."],
  docIn:[["Doc? Sis, Doc falls asleep standing up. This'll be quick.",'chason-grin'],["*yawn* ...Sorry. Give me a moment. It's been a while since I tied this.",'doc'],["Doc?! Is that a black belt?",'kaitlyn-amazed'],["Residency was stressful. Some people take up golf.",'doc-grin'],["...I take it back.",'chason-sad']],
  colIn:[["Sis. No. Sis, come on. Pick anybody else. Pick Doc again.",'chason-sad'],["...She's already standing behind me, isn't she.",'chason-sad'],["I'll go first.",'colette']],
  colHold:"Hold it steady, Chason.",
  colAfter:[["...I held back.",'colette'],["He's fine. I can hear his heartbeat from here. ...It's quick.",'colette']],
  colGift:[["You watched all of it and didn't run. Most do.",'colette'],["Here. I wore this when I was younger. Never mind when. It still kicks.",'colette']],
  colEnd:"(from somewhere past the fence) ...I'm okay! Is she still there?",
  colNext:"We don't talk about what happened. ...The pads still smell like candle smoke."};
/* who she can challenge: tier (YARD_TIERS), the form to match, what the first win pays, and their words: hello (before their
   turn), done (after it), jeer and cheer (now and then as she kicks), win (she beat them) and lose */
const YARD_TIERS=['Easy','Medium','Hard','Expert','Master'], YARD_HEARTS=4;
const YARD_RIVALS=[
  {who:"Gerald",art:'gerald',tier:0,form:45,coins:150,noHigh:true,hello:"Haven't kicked a thing but a stuck wheelbarrow in thirty years. Let's see.",done:"*wheeze* That's about what the wheelbarrow got.",
    jeer:["Happens to my tomatoes too.","Easy now. Even beans miss the pole sometimes."],cheer:["Now that's keeping time. Wish my drumming did."],win:"Well, look at that! You kick like spring coming in.",lose:"Don't take it hard. I've been stomping shovels since before you were born."},
  {who:"Ginger",art:'ginger',tier:0,form:50,coins:150,noHigh:true,hello:"I teach rhythm for a living. How hard can it be? ...Please don't answer that.",done:"I counted it in four. The pads were in three.",
    jeer:["Rushing. You're rushing.","From the top, please."],cheer:["That was right on the beat."],win:"Well done. I'm going back to instruments that don't hit back.",lose:"Oh! I won? ...What do people do when they win?"},
  {who:"Cap'n",art:"cap'n",tier:1,form:60,coins:300,hello:"Took my boots off for this. You're welcome, and I'm sorry.",done:"*crunch* That was the knee, not the pad.",
    jeer:["Ha! Slipperier than a mullet!","That one got away from you."],cheer:["Now that's a keeper!"],win:"Beat fair and square. My knees thank you for it being over.",lose:"Forty-two and still got it. Don't tell my knees."},
  {who:"Scooter",art:'scooter',tier:1,form:64,coins:300,hello:"I kick back for a livin', darlin'. Kickin' forward's new.",done:"Whew. That's the most I've worked since that lunch.",
    jeer:["That one went wide as a Sunday, darlin'.","Tune it up, darlin'."],cheer:["Now that's got a beat to it!"],win:"Well, shoot. Reckon I'll write a song about it. A short one.",lose:"Don't tell Miss Ruby. ...Actually, do tell Miss Ruby."},
  {who:"Lil",art:'lil',tier:2,form:72,coins:500,hello:"I've sorted my kicks into high, body and low. Labeled. Let's go.",done:"If that pad was a certain somebody's hat rack... never mind. Your turn.",
    jeer:["Sloppy! Put it where it GOES!","That's not where that one lives!"],cheer:["Okay. That one was filed correctly."],win:"FINE. Fine! It's fine. I'm fine. ...Good kicking.",lose:"A place for everything, and you in second."},
  {who:"Phil",art:'phil',tier:2,form:76,coins:500,hello:"I've watched you train. I'll have you in nine kicks.",done:"Tilt, wait, don't talk. Works for kicks too.",
    jeer:["Saw that one coming from here. Twenty-ten.","Hm."],cheer:["...Didn't see that one coming."],win:"*nods slowly* Good game. I'd have had you at chess.",lose:"Nine kicks. I counted."},
  {who:"Doc",art:'doc',tier:3,form:85,coins:1000,gi:true,stripe:true,intro:'docIn',hello:"",done:"Impression: pad intact. Holder, less so. Clinical correlation recommended.",
    jeer:["I've read that kick before. Non-diagnostic.","Motion artifact. Hold still next time. ...No, don't."],cheer:["Clean. No acute findings."],win:"*bows* Remarkable. I almost never get to write that.",lose:"*bows* Get some rest. It's what I prescribe for everything. Mostly to myself."},
  {who:"Sister Colette",art:'colette',tier:4,gag:true,umb:true,intro:'colIn'}];
/* how her own thirty go, by the rival's tier (none: as Easy): off, how many kicks further along the pace starts; sw and two:
   [after which kick, how often] he switches and calls two; min: the shortest a ring takes */
const YARD_MODE=[{off:0,sw:[10,0.24],two:[14,0.3],min:540},{off:5,sw:[5,0.28],two:[10,0.3],min:540},{off:10,sw:[2,0.32],two:[6,0.36],min:520},{off:14,sw:[0,0.36],two:[3,0.4],min:500}];
/* where his eye is in each pose's picture (sheet px, as the pads'): the tell's glint */
const YARD_EYE={high:[122,42],body:[108,49],low:[124,48]};
const BELTS=[[0,'White','#f4f4f4'],[55,'Yellow','#ffd84a'],[68,'Orange','#ff9a3a'],[79,'Green','#5ac85a'],[88,'Blue','#5a8aff'],[95,'Black','#2a2a34']], BELT_KICK=0.02, BELT_CRIT=0.01;
const YARD_MIN=20, YARD_N=30, YARD_GOOD=155, YARD_PERFECT=75, YARD_FROM=8*60, YARD_TO=18*60;
/* each height: her battle row and the frame its foot lands on, and where the pad's middle is in his picture (sheet px) */
const YARD_KICK={high:{row:'karate',hit:11,pad:[51,64],col:'#ff8a5a',name:"HIGH"},body:{row:'kick',hit:9,pad:[49,175],col:'#ffd24a',name:"BODY"},low:{row:'low',hit:8,pad:[76,246],col:'#5ad0ff',name:"LOW"}};
const YARD_KEYS=['high','body','low'];
let YD=null, YARD_IMG=null;
const yardLore=()=>G.lore.yard||(G.lore.yard={belt:-1,best:0,n:0});
const yardWon=()=>yardLore().won||(yardLore().won={});
/* how many belts' worth of bonus she has: one for each belt past white, and Doc's stripe */
const yardBeltN=()=>{ const L=G&&G.lore&&G.lore.yard; return L?Math.max(0,L.belt)+(L.stripe?1:0):0; };
const yardBeltName=()=>{ const L=yardLore(); return (L.belt>=0?BELTS[L.belt][1]+" belt":"No belt yet")+(L.stripe?", Doc's stripe":""); };
/* who can be challenged now: met, and their tier reached */
/* a tier's open once the Heartwood's big enough (YARD_STAGE: Sapling, Young, Great, Ancient, and Ancient again for the Master) and
   every tier before it has been beaten, any one of its rivals (the user, Dec 21). Tiers not open yet aren't listed. Chason writes
   when one opens (71-mail.js). ?alltest: all open, to try them */
const YARD_STAGE=[2,3,4,5,5];
const yardTierWon=t=>YARD_RIVALS.some(R=>R.tier===t&&yardWon()[R.who]);
const yardTierOpen=t=>heartwoodStage()>=YARD_STAGE[t]&&YARD_STAGE.slice(0,t).every((_,i)=>yardTierWon(i));
const yardRivals=()=>YARD_RIVALS.filter(R=>knownFolk(R.who)&&(ALL_TEST||yardTierOpen(R.tier)));
function askYardRival(who){ ask={idx:0,top:0,kind:'talk',who,L:yardRivals().map(R=>({id:'rival',name:R.who+"  ·  "+YARD_TIERS[R.tier]+(yardWon()[R.who]?"  ✓":""),run:()=>openYard(R)})).concat([{id:'no',name:"Never mind"}])};
  padVec={x:0,y:0}; padId=null; btnHeld=false; G.scene='ask'; }
const yardOpen=who=>who.name==='Chason'&&G.area==='cafe'&&G.clock>=YARD_FROM&&G.clock+YARD_MIN<=YARD_TO&&!G.suit;
const yardChason=()=>{ if(!YARD_IMG) YARD_IMG=fetchImg('assets/sprites/backyard_chason.webp'); return imgOk(YARD_IMG)?YARD_IMG:null; };
const YARD_BG={}, yardBg=()=>{ const s=season(); if(!YARD_BG[s]) YARD_BG[s]=fetchImg('assets/scenes/backyard_'+s+'.jpg'); return imgOk(YARD_BG[s])?YARD_BG[s]:null; };
function openYard(R){ R=R&&R.who?R:null;
  yardChason(); yardBg(); padVec={x:0,y:0}; padId=null; btnHeld=false; ask=null; if(R){ folkSheet(R.art); portraitImg(R.art); yardRivalImg(); }
  fadeThrough(()=>{ yardStart(R); G.scene='yard'; setMusic('battle'); },()=>!!yardChason()&&!!yardBg()&&(!R||!!folkSheet(R.art)&&(typeof YARD_RIVAL_ART==='undefined'||!!yardRivalImg()||!!(YARD_RIVAL_IMG&&YARD_RIVAL_IMG._n>=3)))); }
/* (pages: what's said before it starts, [words, face] each, turned with a press; after: what the last press does, if not the start) */
function yardStart(R,again){ const L=yardLore(); R=R||null;
  const pages=R?(again?[[pick1(YARDW.rematch),'chason-pumped']]:R.intro?YARDW[R.intro]:[[YARDW.rival.replace('{who}',R.who),'chason-pumped'],[R.hello,R.art]])
    :L.col===1?[[YARDW.colNext,'chason-sad']]:L.n?[[pick1(YARDW.back),'chason-grin']]:YARDW.hello.map(t=>[t,'chason-grin']);
  if(!R&&L.col===1) L.col=2;
  YD={st:'intro',t:0,n:0,combo:0,best:0,pts:0,max:0,pad:null,next:900,kick:null,R,pages,page:0,after:null,say:pages[0][0],face:pages[0][1],sayT:9e9,shake:0,pops:[],pose:'rest',push:0,dust:[],sel:0,two:0,show:null}; }
function yardGo(){ const Y=YD; Y.st='go'; Y.t=0; Y.next=700; Y.pad=null; Y.pose='body'; if(Y.R) yardSay(YARDW.turn,1000,'chason-pumped'); else Y.sayT=600; sfxAt('yard_start'); }
const pick1=L=>L[Math.floor(Math.random()*L.length)];
const yardForm=()=>YD.max?Math.round(YD.pts/YD.max*100):100;
function yardSay(t,ms,face){ YD.say=t; YD.sayT=ms||1700; YD.face=face||'chason'; }
function yardPop(text,x,y,col,size){ YD.pops.push({text,x,y,col,size:size||26,t:0}); }
/* ---------- the calls ---------- */
const yardMode=()=>YARD_MODE[YD&&YD.R&&!YD.R.gag?YD.R.tier:0];
const yardLead=()=>Math.max(yardMode().min,1050-(YD.n+yardMode().off)*17), yardGap=()=>Math.max(300,720-(YD.n+yardMode().off)*13);
function yardCall(){ const Y=YD, two=Y.two>0, M=yardMode(); Y.n++;
  if(Y.n%10===0){ Y.two=0; Y.pose='shield'; Y.pad={big:true,t:0,v:0,down:false,done:false}; yardSay(Y.n===YARD_N?YARDW.last:YARDW.big,2600,'chason-pumped'); return; }
  const was=Y.pad&&Y.pad.k, k=pick1(two?YARD_KEYS.filter(x=>x!==was):YARD_KEYS), P=Y.pad={k,t:0,L:two?Math.max(400,yardLead()*0.62):yardLead(),done:false};
  if(two) Y.two=0;
  else if(Y.n>M.sw[0]&&Math.random()<M.sw[1]){ P.to=k; P.k=pick1(YARD_KEYS.filter(x=>x!==k)); sfxAt('yard_tell'); }      /* (the tell: its sound here, its look in drawYard) */
  else if(Y.n>M.two[0]&&Y.n%10<9&&Math.random()<M.two[1]){ Y.two=1; yardSay(pick1(YARDW.two),900,'chason-pumped'); }
  Y.pose=P.k; }
const yardWant=P=>P.to&&P.t>P.L*0.55?P.to:P.k;
function yardKick(row,hit,ms){ YD.kick={row,hit,t:0,ms:ms||430}; }
function yardPress(k){ const Y=YD; if(!Y) return;
  if(Y.st==='intro'){ if(Y.page<Y.pages.length-1){ Y.page++; Y.say=Y.pages[Y.page][0]; Y.face=Y.pages[Y.page][1]; sfxAt('talk_advance'); return; }
    const go=Y.after; Y.after=null; if(go) go(); else if(Y.R) yardShowStart(); else yardGo(); return; }
  if(Y.st==='rival'){ const W=Y.show; if(W.gag) return; if(!W.over) yardShowOver(); else if(W.t>W.over+350) yardGo(); return; }
  if(Y.st==='end'){ if(Y.t<900) return; if(Y.sel||Y.gag){ yardLeave(); return; } sfxAt('menu_confirm'); if(G.clock+YARD_MIN>YARD_TO){ yardLeave(); return; } yardStart(Y.R,true); return; }
  const P=Y.pad, ev=window.event, late=ev&&ev.isTrusted&&ev.timeStamp>0?clamp(performance.now()-ev.timeStamp,0,80):0;
  if(!P||P.done){ if(!Y.kick&&k) yardKick(YARD_KICK[k].row,YARD_KICK[k].hit); return; }
  if(P.big){ if(!P.down){ P.down=true; sfxAt('yard_hold'); } return; }
  const K=YARD_KICK[k], d=Math.abs(P.t-late-P.L), want=yardWant(P); yardKick(K.row,K.hit);
  if(k!==want){ yardMiss("Wrong one"); return; }
  if(d<YARD_PERFECT) yardHit(100,"PERFECT!",'#ffe08a'); else if(d<YARD_GOOD) yardHit(65,"Good",'#b8f0a0'); else yardMiss(P.t<P.L?"Early":"Late"); }
function yardRelease(){ const Y=YD, P=Y&&Y.pad; if(!Y||Y.st!=='go'||!P||!P.big||!P.down||P.done) return;
  const v=P.v, last=Y.n===YARD_N, ok=v>0.8&&v<0.97; P.done=true; Y.max+=200; Y.kick={row:last?'hurricane':Y.n<=10?'karate':'moon',hit:last?5:Y.n<=10?11:9,t:0,ms:last?1150:820,big:true};      /* (the three big ones: Karate Kick, Harvest Moon, Hurricane Kick) */ const [x,y]=yardPadAt('shield');
  if(ok){ Y.pts+=200; Y.combo++; yardPop("BOOM!",x-10,y-56,'#ffd24a',44); sfxAt('yard_big'); Y.shake=460; Y.pose='knocked'; Y.push=1; yardSay(pick1(YARDW.boom),2000,'chason-grin'); yardSparks(x,y,true); yardBlow(x,y,last?3:2.4); }
  else { Y.pts+=80; yardPop(v>=0.97?"Too much!":"Not enough!",x-10,y-50,'#c8d4ff',26); sfxAt('yard_kick'); Y.shake=120; yardSay(YARDW.soft,1700); }
  Y.next=Y.t+(last?1900:1500); }
function yardHit(p,word,col){ const Y=YD, P=Y.pad; P.done=true; Y.combo++; Y.best=Math.max(Y.best,Y.combo); Y.pts+=p; Y.max+=100; const [x,y]=yardPadAt(yardWant(P)); yardPop(word,x,y-34,col,p===100?30:24); sfxAt(p===100?'yard_perfect':'yard_kick'); Y.shake=p===100?190:90; Y.push=p===100?0.4:0.22; yardSparks(x,y,p===100); yardBlow(x,y,p===100?1.5:0.9);
  if(Y.combo%6===0){ if(Y.R&&Y.combo%12===6) yardSay(pick1(Y.R.cheer),1700,Y.R.art); else yardSay(pick1(YARDW.good),1700,'chason-pumped'); } Y.next=Y.t+(Y.two?60:yardGap()); }
function yardMiss(w){ const Y=YD; if(Y.pad) Y.pad.done=true; Y.combo=0; Y.max+=100; Y.two=0; const [x,y]=yardPadAt(Y.pose); yardPop(w,x,y-34,'#ff9a8a',24); sfxAt('yard_miss'); if(Y.R&&Math.random()<0.35) yardSay(pick1(Y.R.jeer),1600,Y.R.art); else if(Math.random()<0.6) yardSay(pick1(YARDW.miss),1600); Y.next=Y.t+yardGap()+160; }
/* a kick's weight, as in a fight (81-impact.js): everything but the count holds a moment, streaks fly off the pad, and the view pushes in on it.
   w: 1 a good one, 1.5 a perfect one, 2.6 a big one. The call's own clock never stops, so the next one comes when it would have. */
function yardBlow(x,y,w){ const Y=YD; if(!FX2) return; Y.stop=30+44*w; Y.shake=Math.max(Y.shake,90+115*w); Y.zoom={t:0,ms:170+80*w,z:0.012*w,x,y};
  blowFx(x-6,y,w,1,w>1.2?['#ffffff','#ffe08a','#ffb050']:['#ffffff','#d8f0b0']); }
const yardZoom=dt=>{ const Z=YD.zoom; if(!Z) return 1; Z.t+=dt; if(Z.t>=Z.ms){ YD.zoom=null; return 1; } const u=Z.t/Z.ms; return 1+Z.z*(u<0.12?u/0.12:Math.pow(1-(u-0.12)/0.88,2)); };
function yardSparks(x,y,big){ glow({x,y,size:big?26:17,life:170,col:'#ffffff'}); glow({x,y,ring:true,r0:5,r1:big?42:26,w:big?4:2.6,life:360,col:'#ffd860'});
  for(let i=0;i<(big?14:7);i++){ const a=rnd(-1.4,1.4), sp=rnd(0.08,big?0.3:0.2); glow({x,y,vx:-Math.cos(a)*sp*0.5+(i%2?sp:0),vy:-Math.abs(Math.sin(a))*sp,drag:0.06,g:0.0004,size:rnd(2.4,4),life:rnd(300,560),col:i%3?'#ffd860':'#ff9a4a',streak:true}); } }
function yardEnd(){ const Y=YD, L=yardLore(), f=yardForm(); Y.st='end'; Y.t=0; Y.pad=null; Y.pose='rest'; Y.form=f; Y.belt=BELTS.filter(q=>f>=q[0]).length-1; Y.first=L.n===0; Y.up=Y.belt>L.belt; L.belt=Math.max(L.belt,Y.belt); Y.record=f>L.best&&L.n>0; L.best=Math.max(L.best,f); L.n++;
  const R=Y.R; if(R){ Y.win=f>=R.form; Y.prize=Y.win&&!yardWon()[R.who]; if(Y.prize){ yardWon()[R.who]=G.day; G.coins+=R.coins; befriend(R.who,YARD_HEARTS,'yard'); if(R.stripe) L.stripe=1; } }
  if(R) yardSay(Y.win?R.win:R.lose,9e9,R.art); else yardSay(Y.up&&!Y.first?YARDW.belt:YARDW.end.find(q=>f>=q[0])[1],9e9,f>=79?'chason-pumped':'chason-grin');
  sfxAt(R?(Y.win?'yard_won':'yard_lost'):Y.up&&Y.belt>0?'yard_belt':'yard_done');
  passTime(YARD_MIN); if(G.daily.yard!==G.day){ G.daily.yard=G.day;      /* (the day it was last done: G.daily is never emptied, so `true` gave its EXP once ever) */ Y.xp=Math.max(1,practiceXp(f/100)); addXp(Y.xp); folkTalked('Chason'); } autoSave(); }
/* ---------- a rival's turn: a short show ---------- */
function yardShowStart(){ const Y=YD, R=Y.R; Y.st='rival'; Y.t=0; Y.pad=null;
  if(R.gag){ Y.show={gag:true,t:0,step:0,blink:0,star:0}; Y.pose='shield'; yardSay(YARDW.colHold,1500,R.art); return; }
  /* (four kicks: so many missed as their form says, the rest good, or perfect for the better ones) */
  const n=4, miss=Math.floor((100-R.form)/24), res=Array.from({length:n},(_,i)=>i<miss?0:R.form>=70?2:1).sort(()=>Math.random()-0.5), ks=[];
  for(let i=0;i<n;i++) ks.push(pick1(YARD_KEYS.filter(k=>k!==ks[i-1])));
  /* (noHigh: Gerald and Ginger can't kick that high: he always holds one up for them, and their body kick misses it, every time) */
  if(R.noHigh){ const hi=ks.indexOf('high')>=0?ks.indexOf('high'):1+Math.floor(Math.random()*2); ks[hi]='high'; for(let i=0;i<n;i++) if(i!==hi&&ks[i]==='high') ks[i]=ks[i-1]==='body'||ks[i+1]==='body'?'low':'body';
    let left=Math.max(0,miss-ks.filter(k=>k==='high').length); ks.forEach((k,i)=>{ res[i]=k==='high'?0:left-->0?0:1; }); }
  Y.show={t:0,i:-1,res,ks,next:500,rk:null,over:0}; Y.sayT=0; }
function yardShowOver(){ const Y=YD, W=Y.show, R=Y.R, S=yardPlace(); W.over=W.t; W.rk=null; Y.pad=null; Y.pose='rest'; yardSay(R.done,9e9,R.art); yardPop(R.who+": "+R.form+"%",LW/2,S.gy-150*S.z,'#ffe08a',30); sfxAt('yard_done',0.6); }
function yardShowTick(dt){ const Y=YD, W=Y.show, R=Y.R; W.t+=dt; if(W.rk){ W.rk.t+=dt; if(W.rk.t>(W.rk.ms||YARD_RK)) W.rk=null; }
  if(W.gag){ const at=(ms,fn)=>{ if(W.t>=ms&&W.step<ms){ W.step=ms; fn(); } };
    if(W.blink>0) W.blink-=dt; if(W.star>0) W.star-=dt; if(Y.fly){ Y.fly.t+=dt; if(Y.fly.t>1250){ Y.fly=null; Y.gone=true; } }
    at(1750-YARD_COL_KICK*0.5,()=>{ if(yardRivalArt(R)&&yardRivalArt(R).anim&&yardRivalArt(R).anim.kick) W.rk={t:0,anim:'kick',ms:YARD_COL_KICK}; });
    at(1750,()=>{ if(!W.rk) W.blink=240; Y.fly={t:0}; Y.pose='knocked'; Y.shake=520; Y.sayT=0; sfxAt('yard_colette_kick'); const [x,y]=yardPadAt('shield'); yardSparks(x,y,true); yardSparks(x,y-14,true); });
    at(3000,()=>{ W.star=700; sfxAt('yard_colette_star'); });
    at(3500,()=>yardSay("...",1300,'kaitlyn-overwhelmed'));
    at(4800,()=>{ Y.shake=170; sfxAt('yard_colette_land'); });
    at(5400,()=>{ Y.st='intro'; Y.pages=YARDW.colAfter.concat(yardLore().gift?[]:YARDW.colGift); Y.page=0; Y.say=Y.pages[0][0]; Y.face=Y.pages[0][1]; Y.sayT=9e9; Y.after=yardGagEnd; });
    return; }
  if(W.over){ if(W.t>W.over+3200) yardGo(); return; }
  const P=Y.pad;
  if(P&&!P.done){ P.t+=dt; if(P.t>=P.L){ P.done=true; const r=W.res[W.i], [x,y]=yardPadAt(P.k), low=R.noHigh&&P.k==='high'; W.rk={t:0,k:low?'body':P.k};
      if(r){ yardPop(r>1?"PERFECT!":"Good",x,y-34,r>1?'#ffe08a':'#b8f0a0',r>1?30:24); sfxAt(r>1?'yard_perfect':'yard_kick'); Y.shake=r>1?190:90; Y.push=r>1?0.4:0.22; yardSparks(x,y,r>1); }
      else { yardPop(low?"Too low!":pick1(["Early","Late","Wrong one"]),x,y-34,'#ff9a8a',24); sfxAt('yard_miss'); }
      W.next=W.t+480; } }
  else if(W.t>=W.next){ if(W.i>=W.res.length-1){ yardShowOver(); return; } W.i++; const k=W.ks[W.i]; Y.pad={k,t:0,L:620,done:false}; Y.pose=k; } }
/* Sister Colette's turn is over, and so is everything else */
function yardGagEnd(){ const Y=YD, L=yardLore(); Y.st='end'; Y.t=0; Y.gag=true; Y.sel=0; Y.pad=null; L.col=1; yardSay(YARDW.colEnd,9e9,'chason-sad');
  if(!L.gift){ L.gift=1; Y.gift=true; G.gear[YARD_GIFT]=1; sfxAt('yard_gift'); } else sfxAt('yard_lost'); passTime(Math.round(YARD_MIN/2)); autoSave(); }
function yardLeave(){ sfxAt('menu_cancel'); if(YD&&YD.leaving) return; if(YD) YD.leaving=true; fadeThrough(()=>{ YD=null; G.scene='world'; setMusic(areaMusic()); }); }
function updateYard(dt){ const Y=YD; if(!Y) return; Y.t+=dt; Y.sayT-=dt; Y.shake=Math.max(0,Y.shake-dt); const held=Y.stop>0; Y.stop=Math.max(0,(Y.stop||0)-dt); if(!held) Y.push=Math.max(0,Y.push-dt/(Y.pose==='knocked'?1300:420));      /* (held a moment as a kick lands: yardBlow) */ Y.pops.forEach(p=>p.t+=dt); Y.pops=Y.pops.filter(p=>p.t<800);
  if(Y.kick){ if(!held||Y.kick.t<45) Y.kick.t+=dt; if(Y.kick.t>Y.kick.ms) Y.kick=null; }
  if(Y.st==='rival'){ yardShowTick(dt); return; }
  if(Y.st!=='go') return; const P=Y.pad;
  if(P&&!P.done){ P.t+=dt;
    if(P.big){ if(P.down){ P.v=Math.min(1.03,P.v+dt/1150); if(P.v>=1.03) yardRelease(); } else if(P.t>3400){ P.done=true; Y.max+=200; Y.combo=0; yardSay(YARDW.late,1700); Y.next=Y.t+1000; } }
    else { if(P.to&&!P.sw&&P.t>P.L*0.55){ P.sw=true; P.k=P.to; Y.pose=P.to; sfxAt('yard_switch'); } if(P.t>P.L+YARD_GOOD) yardMiss("Too late"); } }
  else if(Y.t>Y.next){ if(Y.n>=YARD_N) yardEnd(); else yardCall(); }
  else if(P&&P.done&&Y.t>Y.next-260&&Y.pose==='knocked') Y.pose='body'; }

/* ---------- pressing ---------- */
function yardBtns(){ const T1=BAND_BOT(); if(WIDE){ const big=IS_TOUCH&&!padOn(), w=big?104:84, h=big?82:60, x=FX1()-w-14; return YARD_KEYS.map((k,i)=>({k,x,y:LH-14-(3-i)*(h+8),w,h})); }
  const w=106, g=8, x0=(LW-w*3-g*2)/2; return YARD_KEYS.map((k,i)=>({k,x:x0+i*(w+g),y:T1-98,w,h:84})); }
const yardStop=()=>({x:(WIDE?FX1():LW)-70,y:BAND_TOP()+10,w:60,h:26}), yardEndBtns=()=>{ const y=yardCard().y+yardCard().h-46; return YD&&YD.gag?[{x:LW/2-61,y,w:122,h:34}]:[{x:LW/2-128,y,w:122,h:34},{x:LW/2+6,y,w:122,h:34}]; };
const yardIn=(r,x,y)=>x>=r.x-4&&x<=r.x+r.w+4&&y>=r.y-4&&y<=r.y+r.h+4;
function yardTouch(x,y){ if(!YD) return; if(YD.st!=='end'&&yardIn(yardStop(),x,y)){ yardLeave(); return; }
  if(YD.st==='end'){ const i=yardEndBtns().findIndex(r=>yardIn(r,x,y)); if(i>=0&&YD.t>=900){ YD.sel=i; yardPress(); } return; }
  if(YD.st==='intro'||YD.st==='rival'){ yardPress(); return; }
  const h=yardBtns().find(r=>yardIn(r,x,y)); if(h){ YD.lit={k:h.k,t:G.t}; yardPress(h.k); return; }
  if(YD.pad&&YD.pad.big){ yardPress('body'); return; }
  /* (or the pad itself) */
  const near=YARD_KEYS.map(k=>[k,Math.hypot(x-yardPadAt(k)[0],y-yardPadAt(k)[1])]).sort((a,z)=>a[1]-z[1])[0]; if(near[1]<48) yardPress(near[0]); }
function yardKey(k){ if(!YD) return; if(k==='escape'||k==='h'){ yardLeave(); return; }
  if(YD.st==='end'){ if(isLeft(k)||isRight(k)){ YD.sel=isRight(k)?1:0; sfxAt('menu_move'); } else if(isOk(k)) yardPress(); return; }
  if(YD.st==='intro'||YD.st==='rival'){ if(isOk(k)||k==='e') yardPress(); return; }
  const h=isUp(k)?'high':isDown(k)?'low':isLeft(k)||isRight(k)||isOk(k)||k==='e'?'body':null; if(h){ YD.lit={k:h,t:G.t}; yardPress(h); } }
addEventListener('keyup',()=>{ if(G&&G.scene==='yard') yardRelease(); });      /* (a tap's and a controller's: onTouchEnd, gpUp) */

/* ---------- drawing it ---------- */
/* where they stand: her at the left, him at the right; everything's sized by how tall he is */
const yardPlace=()=>{ const T0=BAND_TOP(), T1=BAND_BOT(), gy=WIDE?LH-64:T0+(T1-T0)*0.71; return {gy,hx:LW/2+(WIDE?70:72),kx:LW/2-84,z:WIDE?1.2:1.18}; };
const YARD_CHASON=156;                    /* (how tall he stands, at z 1; she's 127 in her fighting stance: drawBattleRow at 2) */
function yardPadAt(pose){ const S=yardPlace(), A=YARD_ART[pose]||YARD_ART.body, k=YARD_CHASON*S.z/YARD_TALL, p=pose==='shield'||pose==='knocked'?[51,116]:(YARD_KICK[pose]||YARD_KICK.body).pad; return [S.hx+(p[0]-A[4])*k,S.gy-(A[3]-p[1])*k]; }
function drawYardChason(S,pose,dx,sq){ const im=yardChason(), A=YARD_ART[pose]; if(!im||!A) return; const k=YARD_CHASON*S.z/YARD_TALL; b.save(); b.translate(S.hx+dx,S.gy); b.scale(1-sq*0.5,1+sq); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(im,A[0],A[1],A[2],A[3],-A[4]*k,-A[3]*k,A[2]*k,A[3]*k); b.restore(); }
/* a villager facing him: feet on x,y, s screen px a sheet px. Their kicks are stills (YARD_RIVAL_ART, tools/build_backyard.py --rivals:
   kick {t, k: the height}, shown while show; or {anim, ms}: Sister Colette's one kick, played through); standing, their walking
   pictures' idle, but Doc his karate stance (a loop) and Sister Colette under her umbrella. Until the pictures have loaded: the
   walking pictures leaning into a lunge, and Doc's gi drawn on (yardGi). */
let YARD_RIVAL_IMG=null;
const yardRivalImg=()=>{ if(typeof YARD_RIVAL_ART==='undefined') return null; if(!YARD_RIVAL_IMG) YARD_RIVAL_IMG=fetchImg('assets/sprites/backyard_rivals.webp'); return imgOk(YARD_RIVAL_IMG)?YARD_RIVAL_IMG:null; };
const yardRivalArt=R=>yardRivalImg()?YARD_RIVAL_ART[R.art]:null;
function drawYardFolk(R,x,y,s,kick,show){ const RA=yardRivalArt(R);
  if(RA){ let F=null; const AN=RA.anim||{};
    if(kick&&kick.anim&&AN[kick.anim]) F=AN[kick.anim][Math.min(AN[kick.anim].length-1,Math.floor(kick.t/kick.ms*AN[kick.anim].length))];
    else if(kick&&show&&RA[kick.k]) F=RA[kick.k];
    else if(!kick||!kick.k||RA[kick.k]) F=AN.ready?AN.ready[Math.floor(G.t/115)%AN.ready.length]:AN.kick?AN.kick[0]:RA.ready;
    if(F){ yardShadow(x,y-2,38*s); b.save(); b.translate(x,y); b.scale(s,s); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(YARD_RIVAL_IMG,F[0],F[1],F[2],F[3],F[4],F[5],F[2],F[3]); b.restore(); return; } }
  const A=typeof FOLK_ART!=='undefined'&&FOLK_ART[R.art], im=A&&folkSheet(R.art); if(!im) return;
  const still=RA&&kick&&RA[kick.k], sw=kick&&!still?Math.sin(clamp(kick.t/YARD_RK,0,1)*Math.PI):0, umb=R.umb&&A.rows.umbidle_east, walk=!umb&&sw>0.08&&A.rows.walk_east, row=umb||walk||A.rows.idle_east||A.rows.idle_down;
  const [sx,sy,w,h,ox,oy]=row[walk?Math.floor(row.length*0.3):folkIdleAt(row.length,R.art.length*977)];
  yardShadow(x,y-2,38*s); b.save(); b.translate(x,y); b.rotate(-0.2*sw); b.scale(s,s); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(im,sx,sy,w,h,ox,oy,w,h); if(R.gi) yardGi(A.h); b.restore(); }
const YARD_COL_KICK=560;                   /* (Sister Colette's kick, start to finish; it lands half way) */
const YARD_RK=480;                         /* (how long a rival's kick shows, ms) */
/* Doc's karate outfit, till it's drawn: a black belt and a headband over his white coat (sheet px, his feet at 0,0, facing right) */
function yardGi(h){ const wy=-h*0.455, hy=-h*0.935, fl=Math.sin(G.t/170)*2; b.lineJoin='round'; b.lineWidth=1.2;
  b.fillStyle='#17171d'; b.strokeStyle='#000'; b.beginPath(); b.roundRect(-15,wy-4,31,8,2); b.fill();
  b.beginPath(); b.moveTo(7,wy); b.lineTo(3,wy+24); b.lineTo(8,wy+25); b.lineTo(11,wy+3); b.lineTo(15,wy+22); b.lineTo(20,wy+20); b.lineTo(14,wy-1); b.closePath(); b.fill(); b.beginPath(); b.roundRect(6,wy-5,9,10,3); b.fill();
  b.fillStyle='#f6f6f2'; b.strokeStyle='#2a2a34'; for(const d of [0,5]){ b.beginPath(); b.moveTo(-11,hy-2); b.lineTo(-28,hy+2+d+fl); b.lineTo(-27,hy+7+d+fl); b.lineTo(-11,hy+3); b.closePath(); b.fill(); b.stroke(); }
  b.beginPath(); b.roundRect(-13,hy-3.5,28,7,2.5); b.fill(); b.stroke(); b.fillStyle='#e0362a'; b.beginPath(); b.arc(9,hy,2.4,0,TAU); b.fill(); }
/* a four-pointed glint (the tell at his eye; the star he becomes) */
function yardGlint(x,y,r,rot){ glowAt(x,y,r*1.5,'#fff2b0',0.4); b.save(); b.translate(x,y); b.rotate(rot||0); b.beginPath(); for(let i=0;i<8;i++){ const a=i*Math.PI/4, d=i%2?r*0.17:i%4?r*0.62:r; b.lineTo(Math.cos(a)*d,Math.sin(a)*d); } b.closePath(); b.fillStyle='#ffffff'; b.strokeStyle='rgba(255,196,60,.95)'; b.lineWidth=1.4; b.fill(); b.stroke(); b.restore(); }
/* her: her stance, or the kick K, stepping in so the boot meets the pad; zk: smaller while she waits her turn */
function drawYardKait(S,x,y,K,zk){ const z=2*S.z*zk; let row='kick', f=0, dx=0, up=0;
  if(K){ const n=batlN(K.row)||1, q=K.t; row=K.row;
    if(K.big&&K.row==='hurricane'){ const F=batlRow(K.row).R.f, u=clamp(q/K.ms,0,1); let h=0; for(let i=1;i<n*0.55;i++) if(F[i]&&F[i][4]+F[i][2]>F[h][4]+F[h][2]) h=i; const R=F[h], reach=(R[4]+R[2])*z/SC/(batlRow(K.row).hd||1), D=yardPadAt('shield')[0]-6*S.z-x-reach;      /* (from the frame of her first turn whose boot's furthest out, on the shield as it lands; then round and home) */
      f=Math.min(n-1,h+Math.floor(u*(n-h))); dx=D*(u<0.35?1:Math.pow(1-(u-0.35)/0.65,1.6)); up=Math.sin(clamp(0.45+u*0.62,0,1)*Math.PI)*24*S.z; }
    else { f=q<30?K.hit-1:q<200?K.hit:Math.min(n-1,K.hit+1+(q-200)/(K.ms-200)*(n-2-K.hit)); f=Math.floor(f);
      const R=batlRow(K.row).R.f[Math.min(n-1,K.hit)], reach=(R[4]+R[2])*z/SC/(batlRow(K.row).hd||1), to=yardPadAt(K.big?'shield':K.row==='karate'?'high':K.row==='low'?'low':'body')[0]-10*S.z; dx=(to-x-reach)*(q<200?1:Math.max(0,1-(q-200)/(K.ms-260))); } }
  /* (where she was a moment ago, fading, as she goes in and as she comes back) */
  if(K&&FX2&&Math.abs(dx)>8){ const q=K.t, g=q<120?[[0.3,0.14],[0.62,0.26]]:q>200&&q<330&&!(K.big&&K.row==='hurricane')?[[1.35,0.12],[1.16,0.22]]:[];
    for(const [u,a] of g){ b.save(); b.globalAlpha*=a*(q<120?1-q/140:1); b.translate(x+Math.min(dx*u,q>200?1e9:dx),y); b.imageSmoothingEnabled=true; drawBattleRow(b,row,f,0,3*S.z-up,z); b.restore(); } }
  yardShadow(x+dx,y-2,42*S.z*zk); b.save(); b.translate(x+dx,y); if(!K){ const br=1+Math.sin(G.t/420)*0.01; b.scale(1,br); } b.imageSmoothingEnabled=true; drawBattleRow(b,row,f,0,3*S.z-up,z); b.restore(); }
function yardShadow(x,y,r){ b.save(); b.fillStyle='rgba(16,26,20,.3)'; b.beginPath(); b.ellipse(x,y,r,r*0.2,0,0,TAU); b.fill(); b.restore(); }
function drawYard(dt){
  updateYard(dt); const Y=YD; if(!Y) return; const T0=BAND_TOP(), T1=BAND_BOT(), TH=T1-T0, S=yardPlace(), im=yardBg(), X0=FX0();
  viewOn();
  const sh=Y.shake>0?Math.sin(Y.shake/14)*Y.shake*0.012:0; b.save(); b.translate(sh,sh*0.6); { const zx=Y.zoom, zz=yardZoom(dt); if(zx&&zz>1){ b.translate(zx.x,zx.y); b.scale(zz,zz); b.translate(-zx.x,-zx.y); } }
  if(im){ /* (its lawn's edge, 0.645 of the way down, a little behind them; a mirrored piece under it where it runs out) */
    const h=Math.max(SCR_W*(WIDE?1.02:1.5),(S.gy-T0-46)/0.645)*1.02, x=LW/2-h*(WIDE?0.5:0.47), y=S.gy-46*S.z-h*0.645; b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(im,x,y,h,h);
    if(y+h<T1+6){ b.save(); b.translate(0,2*(y+h)); b.scale(1,-1); b.drawImage(im,x,y,h,h); b.restore(); } }
  else px(b,X0,T0,SCR_W,TH,'#20301c');
  { const dw=DRAW_W; b.save(); b.translate(X0,0); DRAW_W=SCR_W; tintBand(b,T0-4,T1+4); DRAW_W=dw; b.restore(); }
  /* him: breathing, rocked back by a good one, sliding back from a big one; about to switch, the pads shimmy and his eye glints */
  const P=Y.pad, R=Y.R, W=Y.show, tell=Y.st==='go'&&P&&!P.done&&P.to&&!P.sw, scared=W&&W.gag&&Y.st==='rival'&&!Y.fly&&!Y.gone;
  const back=(Y.push>0?Math.sin(Math.min(1,Y.push)*Math.PI*0.5)*(Y.pose==='knocked'?26:12)*S.z:0)+(tell?Math.sin(G.t/24)*2.6*S.z:0)+(scared?Math.sin(G.t/17)*1.7:0);
  /* (with a rival: whoever's turn it isn't waits behind) */
  const theirs=!!R&&(Y.st==='rival'||Y.st==='intro'||!!Y.gag), fs=YARD_CHASON*S.z/178, wx=S.kx-54*S.z, wy=S.gy-13*S.z;
  if(R){ if(theirs) drawYardKait(S,wx,wy,null,0.94); else drawYardFolk(R,wx,wy,fs*0.94); }
  if(Y.fly){ const q=Y.fly.t, A=YARD_ART.knocked, im=yardChason(), k=YARD_CHASON*S.z/YARD_TALL*Math.max(0.1,1-q/1300); if(im){ b.save(); b.translate(S.hx+q*0.24*S.z,S.gy-90*S.z-q*0.5*S.z); b.rotate(q*0.013); b.imageSmoothingEnabled=true; b.drawImage(im,A[0],A[1],A[2],A[3],-A[2]*k/2,-A[3]*k/2,A[2]*k,A[3]*k); b.restore(); } }
  else if(!Y.gone){ yardShadow(S.hx+back+4,S.gy-3,46*S.z); drawYardChason(S,Y.pose,back,Math.sin(G.t/420)*0.008); }
  if(tell){ const A=YARD_ART[Y.pose], e=YARD_EYE[Y.pose], k=YARD_CHASON*S.z/YARD_TALL; if(A&&e) yardGlint(S.hx+back+(e[0]-A[4])*k,S.gy-(A[3]-e[1])*k,(12+Math.sin(G.t/55)*3.5)*S.z,Math.sin(G.t/200)*0.5); }
  if(W&&W.star>0){ const q=1-W.star/700; yardGlint(Math.min(FX1()-36,S.hx+150*S.z),T0+54,Math.sin(q*Math.PI)*15*S.z,q*2.2); }
  if(Y.pose==='knocked'&&!Y.fly&&!Y.gone&&Y.push>0.35&&Math.random()<0.5) glow({x:S.hx+back-rnd(6,26),y:S.gy-rnd(0,4),vx:rnd(-0.02,0.01),vy:-rnd(0.01,0.03),size:rnd(4,8),life:520,col:'#d8c8a0'});
  /* whoever's kicking */
  if(theirs){ const rk=W&&W.rk, RA=yardRivalArt(R); let dx=0, show=false;
    if(R.gag&&RA&&RA.anim&&RA.anim.kick) dx=clamp(yardPadAt('shield')[0]-S.kx-98*fs,-24,30);       /* (she stands where her boot reaches the shield) */
    else if(rk&&RA&&RA[rk.k]){ const q=clamp(rk.t/YARD_RK,0,1), e=Math.min(1,q/0.16,(1-q)/0.24); show=e>0.55; dx=(yardPadAt(rk.k)[0]-4*S.z-RA[rk.k][6]*fs-S.kx)*e*(2-e); }      /* (a step in, the kick held on the pad, a step back) */
    else if(rk) dx=(yardPadAt(rk.k)[0]-44*S.z-S.kx)*Math.sin(clamp(rk.t/YARD_RK,0,1)*Math.PI);
    if(W&&W.blink>0) dx=yardPadAt('shield')[0]-50*S.z-S.kx; drawYardFolk(R,S.kx+dx,S.gy,fs,rk,show); }
  else drawYardKait(S,S.kx,S.gy,Y.kick,1);
  /* the ring closing on the pad */
  if(P&&!P.done&&!P.big&&(Y.st==='go'||Y.st==='rival')){ const K=YARD_KICK[P.k], [x,y]=yardPadAt(P.k), q=clamp(P.t/P.L,0,1.15), near=Math.abs(P.t-P.L)<YARD_PERFECT, r=(15+Math.max(0,1-q)*62)*S.z, a=clamp(q*2.4,0,1);
    glowAt(x,y,24*S.z,K.col,0.45*a); b.globalAlpha=a; b.lineWidth=5.5; b.strokeStyle='rgba(20,16,36,.55)'; b.beginPath(); b.arc(x,y,r,0,TAU); b.stroke(); b.lineWidth=3.6; b.strokeStyle=near?'#ffffff':K.col; if(tell){ b.setLineDash([7*S.z,6*S.z]); b.lineDashOffset=-G.t/14; } b.beginPath(); b.arc(x,y,r,0,TAU); b.stroke(); b.setLineDash([]);      /* (broken while he's about to switch) */
    b.lineWidth=2; b.strokeStyle='rgba(255,255,255,.85)'; b.beginPath(); b.arc(x,y,15*S.z,0,TAU); b.stroke(); b.globalAlpha=1; }
  drawSceneGlow(dt); b.restore();
  /* the big one's gauge */
  if(P&&P.big&&!P.done){ const w=200, x=LW/2-w/2, y=S.gy-206*S.z, v=clamp(P.v,0,1); rpgWin({x:x-10,y:y-26,w:w+20,h:54}); b.fillStyle='#10163c'; b.beginPath(); b.roundRect(x,y+2,w,16,8); b.fill(); b.save(); b.beginPath(); b.roundRect(x,y+2,w,16,8); b.clip(); b.fillStyle='rgba(255,216,74,.5)'; b.fillRect(x+w*0.8,y+2,w*0.17,16);
    const g=b.createLinearGradient(x,0,x+w,0); g.addColorStop(0,'#5ad0ff'); g.addColorStop(0.8,'#ffd24a'); g.addColorStop(1,'#ff5a3a'); b.fillStyle=g; b.fillRect(x,y+5,w*v,10); b.restore(); }
  /* the windows: how it's going, what he says, the three kicks */
  const hx=WIDE?X0+12:8, vs=!!Y.R&&!Y.R.gag, hw={x:hx,y:T0+8,w:WIDE?168:186,h:vs?64:46}; if(Y.st!=='end'){ if(!Y.R||vs) rpgWin(hw); rpgWin(yardStop()); }
  const talk=Y.st==='intro'||Y.st==='end'||Y.sayT>0, tw=WIDE?Math.min(430,SCR_W-400):LW-16, tk={x:LW/2-tw/2,y:Y.st==='end'?yardCard().y+yardCard().h+8:WIDE?T0+8:T0+62+(vs?18:0),w:tw,h:62};
  if(talk&&Y.st!=='end'){ rpgWin(tk); const f=portraitImg(Y.face)||portraitImg('chason'); if(f){ const h=52, w=h*f.naturalWidth/f.naturalHeight; b.save(); b.beginPath(); b.roundRect(tk.x+6,tk.y+5,52,52,6); b.clip(); b.imageSmoothingEnabled=true; b.drawImage(f,tk.x+32-w/2,tk.y+5,w,h); b.restore(); } }
  if(Y.st==='go') yardBtns().forEach(r=>{ const K=YARD_KICK[r.k], on=Y.lit&&Y.lit.k===r.k&&G.t-Y.lit.t<140; b.globalAlpha=0.94; rpgWin(r); b.globalAlpha=1; if(on){ b.fillStyle='rgba(255,255,255,.3)'; b.beginPath(); b.roundRect(r.x+2,r.y+2,r.w-4,r.h-4,5); b.fill(); }
    b.fillStyle=K.col; b.strokeStyle='#14182e'; b.lineWidth=1.6; const cx=r.x+r.w/2, cy=r.y+r.h*0.37, d=r.k==='high'?-1:r.k==='low'?1:0; b.beginPath(); if(d){ b.moveTo(cx,cy+13*d); b.lineTo(cx-15,cy-8*d); b.lineTo(cx+15,cy-8*d); } else { b.moveTo(cx+14,cy); b.lineTo(cx-9,cy-14); b.lineTo(cx-9,cy+14); } b.closePath(); b.fill(); b.stroke(); });
  let C=null; if(Y.st==='end'){ b.globalAlpha=0.5; px(b,X0,T0,SCR_W,TH,'#0d1410'); b.globalAlpha=1; C=yardCard(); panel(C.x,C.y,C.w,C.h); if(!Y.gag) yardBelt(LW/2,C.y+112,BELTS[Y.belt][2],clamp((Y.t-250)/380,0,1)); yardEndBtns().forEach((r,i)=>winButton(r.x,r.y,r.w,r.h,Y.gag||Y.sel===i)); rpgWin(tk); const f=portraitImg(Y.face)||portraitImg('chason'); if(f){ const h=52, w=h*f.naturalWidth/f.naturalHeight; b.save(); b.beginPath(); b.roundRect(tk.x+6,tk.y+5,52,52,6); b.clip(); b.imageSmoothingEnabled=true; b.drawImage(f,tk.x+32-w/2,tk.y+5,w,h); b.restore(); } }
  blit();
  if(Y.st!=='end'){ if(vs&&Y.st!=='go'){ TSfit("vs "+Y.R.who,hw.x+10,hw.y+20,hw.w-20,18,WIN_TXT.title,'left',true); TS(YARD_TIERS[Y.R.tier],hw.x+10,hw.y+38,16,WIN_TXT.gold); if(Y.show&&Y.show.over) TSfit("Form "+Y.R.form+"%",hw.x+10,hw.y+56,hw.w-20,15,WIN_TXT.note); }
    else if(!Y.R||vs){ TS(Y.n?"Kick "+Math.min(Y.n,YARD_N)+" of "+YARD_N:YARD_N+" kicks",hw.x+10,hw.y+20,18,WIN_TXT.title,'left',true); TS("Form "+yardForm()+"%",hw.x+10,hw.y+38,16,WIN_TXT.gold); if(Y.combo>1) TS(Y.combo+" in a row",hw.x+hw.w-10,hw.y+38,15,WIN_TXT.good,'right');
      if(vs) TSfit("To match: "+Y.R.who+" "+Y.R.form+"%",hw.x+10,hw.y+56,hw.w-20,15,WIN_TXT.note); } const s=yardStop(); TS("Stop",s.x+s.w/2,s.y+18,18,WIN_TXT.title,'center',true); }
  if(talk){ wrapLines(Y.say,17,tk.w-76).slice(0,3).forEach((l,i,L)=>TS(l,tk.x+66,tk.y+(L.length>2?20:L.length>1?27:36)+i*17,17,WIN_TXT.body)); if(Y.st==='intro'&&Math.floor(G.t/400)%2===0) TS("▼",tk.x+tk.w-14,tk.y+tk.h-8,15,WIN_TXT.gold,'center'); }
  if(Y.st==='go'){ const G3=padOn()?['','','']:IS_TOUCH?['','','']:['W','D','S'], SYM=['triangle','circle','cross'], ARW=['\u25B2','\u25B6','\u25BC']; yardBtns().forEach((r,i)=>{ TS(YARD_KICK[r.k].name,r.x+r.w/2,r.y+r.h-14,18,YARD_KICK[r.k].col,'center',true); if(G3[i]) TS(G3[i],r.x+12,r.y+18,14,WIN_TXT.note,'center',true);
    if(padOn()){ T(ARW[i],r.x+14,r.y+22,13,WIN_TXT.note,'center'); padSym(m,SYM[i],(r.x+r.w-16)*SC,(r.y+17)*SC,14*SC); } }); }      /* (a controller: the d-pad's way or the face button where it sits, either one) */
  if(P&&P.big&&!P.done) TS(P.down?"...and let GO!":"Hold it!",LW/2,S.gy-206*S.z-7,19,WIN_TXT.gold,'center',true);
  Y.pops.forEach(p=>{ const q=p.t/800, z=p.size*(q<0.12?1.5-q*4:1); m.save(); m.globalAlpha=1-q*q*q; TO(p.text,clamp(p.x,60,LW-60),p.y-q*26,z,p.col,'center',true,1.6); m.restore(); });
  if(C&&Y.gag){ TS("Sister Colette wins",LW/2,C.y+48,28,WIN_TXT.title,'center',true); TS("One kick.",LW/2,C.y+78,21,WIN_TXT.gold,'center',true); TS("Chason can't hold the pads.",LW/2,C.y+(Y.gift?112:140),16,WIN_TXT.note,'center');
    if(Y.gift){ TS("Sister Colette gave you",LW/2,C.y+152,15.5,WIN_TXT.body,'center'); TSfit(EQUIP[YARD_GIFT].name,LW/2,C.y+178,C.w-24,22,WIN_TXT.good,'center',true); } }
  if(C){ const R=Y.R; if(!Y.gag){ TSfit(R?(Y.win?"You win!":R.who+" wins"):BELTS[Y.belt][1]+" belt",LW/2,C.y+40,C.w-24,30,WIN_TXT.title,'center',true); TS("Form "+Y.form+"%"+(R?"   ·   "+R.who+" "+R.form+"%":""),LW/2,C.y+66,R?19:21,WIN_TXT.gold,'center',true);
    const n=yardBeltN(); if(Y.prize) TSfit("+"+R.coins+"c   ·   "+R.who+" ♥"+(R.stripe?"   ·   a stripe for her belt":""),LW/2,C.y+160,C.w-20,16,WIN_TXT.good,'center'); else TS(Y.record?"Your cleanest yet!":"Best "+yardLore().best+"%   ·   "+Y.best+" in a row",LW/2,C.y+160,16,Y.record?WIN_TXT.good:WIN_TXT.note,'center');
    if(n>0) TS("Her kicks: +"+Math.round(n*BELT_KICK*100)+"% power, +"+Math.round(n*BELT_CRIT*100)+"% critical",LW/2,C.y+181,15.5,Y.up||Y.prize&&R.stripe?WIN_TXT.good:WIN_TXT.body,'center'); if(Y.xp) TS("+"+Y.xp.toLocaleString()+" EXP",LW/2,C.y+202,18,WIN_TXT.gold,'center',true); }
    yardEndBtns().forEach((r,j)=>TS(j||Y.gag?"Done":"Again",r.x+r.w/2,r.y+23,18,Y.sel===j||Y.gag?WIN_TXT.title:WIN_TXT.body,'center',true)); }
}
const yardCard=()=>({x:LW/2-152,y:(WIDE?BAND_TOP()+36:BAND_TOP()+Math.max(60,(BAND_BOT()-BAND_TOP()-330)/2)),w:304,h:262});
/* a belt, tied: k, how far it's come in */
function yardBelt(x,y,col,k){ if(k<=0) return; const w=112*k, e=col==='#2a2a34'?'#6a6a80':'rgba(30,24,40,.75)'; b.save(); b.lineJoin='round'; b.lineWidth=2; b.strokeStyle=e; b.fillStyle=col; b.beginPath(); b.roundRect(x-w,y-9,w*2,18,3); b.fill(); b.stroke(); b.strokeStyle='rgba(0,0,0,.18)'; b.lineWidth=1.2; for(const d of [-4,0,4]){ b.beginPath(); b.moveTo(x-w+3,y+d); b.lineTo(x+w-3,y+d); b.stroke(); }
  if(k>=1){ b.strokeStyle=e; b.lineWidth=2; b.fillStyle=col; for(const s of [-1,1]){ b.beginPath(); b.moveTo(x+s*4,y); b.lineTo(x+s*26,y+32); b.lineTo(x+s*12,y+37); b.lineTo(x-s*2,y+8); b.closePath(); b.fill(); b.stroke(); } b.beginPath(); b.roundRect(x-13,y-13,26,26,7); b.fill(); b.stroke(); } b.restore(); }

/* ---------- what a belt's worth, and his door ---------- */
/* (kick: her kicks' power, hitMul through kickPower; crit: her critical hits, critBase, 12-battle.js. Status lists them as a group
   of their own, "Big Bro's Backyard", so they're left out of her gear's and tree's lines there: YARD_FX_OFF) */
/* Sister Colette's gift, the first time she's watched her turn (G.lore.yard.gift): Kaitlyn's best clothes, made for kicking. How it
   looks on her (a Wardrobe outfit) waits for the user's art: drafts in the art folder's party/Kaitlyn/outfits/nightbloom/drafts/ */
const YARD_GIFT='nightbloom';
EQUIP[YARD_GIFT]={name:"Nightbloom",pic:'nightbloom cheongsam',slot:'clothes',who:['kaitlyn'],desc:"Black silk, slit for kicking, and older than it looks. +14 Defense, +8 Strength, +6 Agility, her kicks do 30% more, and one blow in ten misses her.",own:()=>!!G.gear[YARD_GIFT],stats:{def:14,str:8,agi:6},perks:{kick:0.3,dodge:0.1}};
/* (a perfect kick is the user's punch strong.wav first) */
let YARD_FX_OFF=false;
{ const p=perkOf; perkOf=function(id,k){ const n=p(id,k); if(id!=='kaitlyn'||k!=='kick'&&k!=='crit'||YARD_FX_OFF) return n; return n+yardBeltN()*(k==='kick'?BELT_KICK:BELT_CRIT); }; }
const yardFx=()=>fxWords({kick:yardBeltN()*BELT_KICK,crit:yardBeltN()*BELT_CRIT}).replace(/\.$/,'').split('. ');
{ const me=memberEffects; memberEffects=function(id){ if(id!=='kaitlyn'||!yardBeltN()) return me.apply(this,arguments); let L; YARD_FX_OFF=true; try{ L=me.apply(this,arguments); } finally{ YARD_FX_OFF=false; }
    const at=L.findIndex(e=>e.party), add=yardFx().map(w=>({t:"Backyard: "+w,w,party:false,yard:true})); L.splice(at<0?L.length:at,0,...add); return L; }; }
{ const sg=statusGroups; statusGroups=function(id){ const Gs=sg(id), L=memberEffects(id).filter(e=>e.yard); if(!L.length) return Gs;
    Gs[0][1]=Gs[0][1].filter(t=>!L.some(e=>e.t===t)); Gs.splice(Gs[0][1].length?1:0,Gs[0][1].length?0:1,["Big Bro's Backyard: "+yardBeltName(),L.map(e=>e.w),'#ffc8a0']); return Gs; }; }
{ const o=folkOptions; folkOptions=function(who){ const L=o(who); if(yardOpen(who)){ L.push({id:'yard',name:"Kick the pads",run:openYard}); if(yardLore().n>0&&yardRivals().length) L.push({id:'rival',name:"Challenge",run:()=>askYardRival(who)}); } return L; }; }
/* (its moments are in 57-sfx-moments.js's list, after the rest of the Backyard's, so the sound editor has them) */
