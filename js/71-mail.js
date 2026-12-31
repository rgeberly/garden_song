/* ================================================================
   THE MAILBOX (Dec 21, 2026; the idea: drafts/new-features-draft.md, "Letters")
   A mailbox on a post between the fence's end and the bird feeder, just above the path where it turns up toward the house, its
   door to the southeast as the feeder's front is (MAILBOX, garden px, its post's foot; a picture made in AutoSprite from the
   painted feeder, Dec 22: MAILBOX_ART, tools/build_mailbox.py, flag down or up and snowy copies for winter, drawn at the
   painting's own scale, not hers; the code-drawn one only if the picture hasn't come; solid; A reads it, with the gold outline like anything else: interact and actTarget are wrapped at the end, so they stay in
   step). Its flag's up and a little sealed note hangs over it (newsMark, 23-requests.js) while there's a letter not read yet. A
   letter is a sheet in the opening's letter look (letterPages, 48-opening.js); read ones are kept, and A lists them to read again.
   To add a letter: MAIL.<id>={from, title, text: paragraphs, or a function giving them}, and mailSend('<id>') when it should come
   (each id comes once), or a check in MAIL_CHECKS, run every morning (mailMorning, wrapped onto boardMorning).
   Kept in G.mail ({L:[{id, day, read}]}; save key ml, added to saveObj/applySave here).
   Chason's letters (the user, Dec 21): the morning after a tier of Big Bro's Backyard opens (yardTierOpen, 67-backyard.js), "A new
   challenger has arrived!", who, a word about them, and what to eat first (just flavour). Every word is in MAILW.
   In the console: mailTest('yard0'...'yard4') puts a letter in the box now.
   ================================================================ */
const MAILW={
  box:"Mailbox", empty:"The mailbox is empty.", flag:"The mailbox's flag is up.", more:"There's another letter in the box.",
  letters:{
    /* Miss Ruby's, on the 4th of fall, if she has no winter coat (the user, Dec 29: somebody has to warn her). The second is for when they've never met */
    rubycoat:{from:"Ruby",title:"Miss Ruby: SWEATER WEATHER",text:[
      "Kaitlyn, darling!",
      "It is SWEATER WEATHER. I had a pumpkin spice latte for breakfast, and then I had another one about it. My candle smells like pie. I'm wearing a scarf indoors. This is my season and nobody can stop me.",
      "Now. Serious face. (It's still a cute face.)",
      "Winter here is no joke, honey. That wind goes right through a flannel, and every minute you're out in it takes a little more out of you. Last year I walked to my mailbox in a cardigan and had to lie down after.",
      "You need a real coat. And wouldn't you know it, I've got one: warm wool, with a scarf, mittens and the sweetest hat. It'll keep you well. It'll also make those eyes of yours POP.",
      "Come see me before the snow does.",
      "Kisses, Miss Ruby"]},
    rubycoat2:{from:"Ruby",title:"Miss Ruby: SWEATER WEATHER",text:[
      "Hi, darling!",
      "We haven't met. I'm Miss Ruby, I have the boutique in the house on the beach, and I've heard ALL about that hair.",
      "It is SWEATER WEATHER. I had a pumpkin spice latte for breakfast, and then I had another one about it. This is my season and nobody can stop me.",
      "But serious face. Winter here is no joke, honey. That wind goes right through a flannel, and every minute you're out in it takes a little more out of you. Last year I walked to my mailbox in a cardigan and had to lie down after.",
      "You need a real coat. And wouldn't you know it, I've got one: warm wool, with a scarf, mittens and the sweetest hat. It'll keep you well. It'll also make your eyes POP. Lil says they're lovely.",
      "Come see me before the snow does.",
      "Kisses, Miss Ruby"]},
    yard0:{from:"Chason",title:"Chason: a new challenger!",text:[
      "Sis!",
      "A NEW CHALLENGER HAS ARRIVED!",
      "Two of them, really. Gerald and Ginger both came by the bistro asking about the pads. Not together. Ten minutes apart. Neither one would say why.",
      "Gerald's got shovel legs: strong, slow, not much lift. Ginger keeps perfect time and apologizes to the pad. Neither one can get a foot above their belt, so don't let it rattle you when they try.",
      "Whoever it is goes first, then you. Cleanest form takes it.",
      "Eat first. I'd say the Garden Salad. Light, so nothing sloshes.",
      "Any day before six. I'll hold the pads.",
      "Your big bro, Chason"]},
    yard1:{from:"Chason",title:"Chason: round two",text:[
      "Sis!",
      "HERE COMES A NEW CHALLENGER!",
      "Cap'n and Scooter. Word got around after Gerald and Ginger, and now it's a whole thing.",
      "Cap'n kicks barefoot. I've put a bucket of lemon water by the fence, and that's all I'll say. Scooter has never hurried in his life and somehow lands more than you'd think. Don't watch his face, watch his hips. He's quicker than he lets on.",
      "I'll be moving the pads earlier now. You'll see it coming if you watch me.",
      "Eat first: the Blackened Flounder Tacos. Just don't tell Phil.",
      "Your big bro, Chason"]},
    yard2:{from:"Chason",title:"Chason: round three",text:[
      "Sis!",
      "A NEW CHALLENGER HAS ARRIVED! (I know. I just like writing it.)",
      "Lil and Phil. She's sorted her kicks into three kinds and labeled them. He says he'll have you in nine. They'd both like it known that they did not sign up together.",
      "Lil hits like she's putting something back where it goes. Phil doesn't waste a thing, so if he's moving, it's already landed.",
      "\"I know not all that may be coming, but be it what it will, I'll go to it laughing.\" That's Stubb. Stubb would've been great on the pads.",
      "Eat first: Steak & Eggs. You'll want the iron.",
      "Your big bro, Chason"]},
    yard3:{from:"Chason",title:"Chason: round four?",text:[
      "Sis.",
      "A new challenger has... arrived? I think?",
      "There was a note under the bistro door this morning, written on a prescription pad. It says, \"I would like to participate. Thursdays are bad.\" It's signed Doc.",
      "Doc! He fell asleep in my soup of the day. Twice. It was two different soups.",
      "I said yes to be nice. Go easy on him, okay? I'll have a chair ready.",
      "Eat whatever you want first. Have the Protein Shake. Honestly, have dessert.",
      "Your big bro, Chason"]},
    yard4:{from:"Chason",title:"Chason: please read this one",text:[
      "Sis. Sit down for this one.",
      "A NEW CHALLENGER HAS ARRIVED. I didn't write that big because I'm excited.",
      "There was a card on the bistro counter when I unlocked this morning. Black envelope, no stamp. The door was still locked. It says Sister Colette would like \"a turn.\"",
      "I'm not telling you not to. I'm your big brother, not your dad. I'm telling you I've read Moby-Dick eleven times, and I know how it goes for the fella who thinks he's ready.",
      "If you do ask her, I'll hold the pads. I said I would. I hold the pads.",
      "Eat first: something you won't mind seeing again. Toast.",
      "If I'm not at the bistro after, check the hydrangeas.",
      "Chason"]}}};
const MAILBOX={x:108,y:297,r:6,reach:30}, MAILBOX_OLD={x:97,y:300};      /* (the withered one a little left, clear of the fallen feeder's broken post) */
const MAIL=MAILW.letters, MAIL_CHECKS=[];
const mailState=()=>G.mail&&G.mail.L?G.mail:(G.mail={L:[]});
const mailUnread=()=>mailState().L.filter(l=>!l.read&&MAIL[l.id]);
/* a letter comes (once each); true if it did */
function mailSend(id){ const M=mailState(); if(!MAIL[id]||M.L.some(l=>l.id===id)) return false; M.L.push({id,day:G.day,read:0}); M.told=0; return true; }
function mailMorning(){ MAIL_CHECKS.forEach(f=>{ try{ f(); }catch(e){} }); }
MAIL_CHECKS.push(()=>{ if(season()!=='fall'||dayOfSeason()<4||dcOwned('coat')||mailState().L.some(l=>/^rubycoat/.test(l.id)&&l.day>G.day-40)) return; const id=knownFolk('Ruby')?'rubycoat':'rubycoat2', M=mailState(); M.L=M.L.filter(l=>!/^rubycoat/.test(l.id)); mailSend(id); });      /* (another fall and still no coat: again) */
function mailTest(id){ const M=mailState(); M.L=M.L.filter(l=>l.id!==id); return mailSend(id); }
/* Chason's: the first tier of his that's open and not written about yet, one a morning */
MAIL_CHECKS.push(()=>{ if(typeof yardTierOpen!=='function'||!knownFolk('Chason')||!(G.lore.yard&&G.lore.yard.n>0)) return;
  for(let t=0;t<5;t++) if(yardTierOpen(t)&&mailSend('yard'+t)) return; });

/* ---------- the box in the garden ---------- */
/* (it stands there from the moment the garden's healed, the opening's last scene too; read only once she's free: the user, Dec 27) */
const mailboxUp=()=>G.area==='garden'&&!G.indoors&&!endingOn()&&gardenLook()!=='withered';
const nearMailbox=()=>mailboxUp()&&!openingOn()&&!G.cast&&!G.poolSeq&&!G.suit&&Math.hypot(G.player.x-MAILBOX.x,G.player.y+9-MAILBOX.y)<MAILBOX.reach;
/* in the withered garden (the opening, ?withered) it's the same box years on: leaning, dented, its door hanging open on a wasp
   nest (MAILBOX_ART.withered), at MAILBOX_OLD; no letters there, A is one line of hers (OPW.mailbox), only while she's free
   to walk about */
const mailboxOld=()=>G.area==='garden'&&!G.indoors&&!endingOn()&&gardenLook()==='withered'&&!!IMG_MAILBOX&&!!MAILBOX_ART.withered;
const nearOldMailbox=()=>mailboxOld()&&G.scene==='world'&&!G.cast&&Math.hypot(G.player.x-MAILBOX_OLD.x,G.player.y+9-MAILBOX_OLD.y)<MAILBOX.reach;
const mailboxSolid=(x,y)=>mailboxUp()?Math.hypot(x-MAILBOX.x,y-MAILBOX.y)<MAILBOX.r:mailboxOld()&&Math.hypot(x-MAILBOX_OLD.x,y-MAILBOX_OLD.y)<MAILBOX.r;
/* (x, y: the post's foot; s: her size there, for the note over it) */
const IMG_MAILBOX=typeof MAILBOX_ART!=='undefined'?fetchImg(MAILBOX_ART.src):null;
const mailboxPic=(c,x,y,up)=>{ const A=MAILBOX_ART, i=(up?1:0)+(season()==='winter'?2:0);
  c.save(); c.imageSmoothingEnabled=true; c.drawImage(IMG_MAILBOX,i*A.w,0,A.w,A.h,x-A.fx/A.k,y-A.fy/A.k,A.w/A.k,A.h/A.k); c.restore(); };
const mailboxShadow=(c,x,y)=>{ if(!IMG_MAILBOX||!imgOk(IMG_MAILBOX)) return; const up=mailUnread().length>0;
  groundShadow(c,cc=>mailboxPic(cc,0,0,up),x,y,8,0,'mailbox'+(up?1:0),DECOR_SHADE); };
const mailboxOldPic=(c,x,y)=>{ const A=MAILBOX_ART, W=A.withered; if(!imgOk(IMG_MAILBOX)) return;
  c.save(); c.imageSmoothingEnabled=true; c.drawImage(IMG_MAILBOX,W.x,0,W.w,W.h,x-W.fx/A.k,y-W.fy/A.k,W.w/A.k,W.h/A.k); c.restore(); };
const mailboxOldShadow=(c,x,y)=>{ if(imgOk(IMG_MAILBOX)) groundShadow(c,cc=>mailboxOldPic(cc,0,0),x,y,8,0,'mailboxOld',DECOR_SHADE); };
function drawMailbox(c,x,y,s){ const up=mailUnread().length>0;
  if(IMG_MAILBOX&&imgOk(IMG_MAILBOX)){ if(!hlDrawing) mailboxShadow(c,x,y); mailboxPic(c,x,y,up); } else mailboxDrawn(c,x,y,s,up);
  if(up&&!hlDrawing){ const d=Math.hypot(G.player.x-MAILBOX.x,G.player.y-MAILBOX.y); newsMark(c,x,y-(MAILBOX_TOP+10*s),s,clamp((230-d)/90,0,1));
    const M=mailState(); if(!M.told&&G.scene==='world'){ M.told=1; say(MAILW.flag); } } }
const MAILBOX_TOP=typeof MAILBOX_ART!=='undefined'?MAILBOX_ART.fy/MAILBOX_ART.k:50;      /* (how tall it stands, garden px) */
function mailboxDrawn(c,x,y,s,up){ const L='#2a1a12';
  c.save(); c.translate(x,y); c.scale(s,s); c.lineJoin='round'; c.lineWidth=1.1;
  if(!hlDrawing){ c.globalAlpha=0.28; c.fillStyle='#1a2810'; c.beginPath(); c.ellipse(1,-0.5,9,2.8,0,0,TAU); c.fill(); c.globalAlpha=1; }
  c.fillStyle='#8a6038'; c.strokeStyle=L; c.beginPath(); c.rect(-2.4,-31,4.8,31); c.fill(); c.stroke(); c.fillStyle='rgba(40,24,10,.25)'; c.fillRect(0.6,-30.4,1.4,29.8);
  c.fillStyle='#6e4a2a'; c.beginPath(); c.rect(-9,-33,18,3); c.fill(); c.stroke();                                   /* (the shelf it sits on) */
  /* the flag, behind the box: up while there's a letter not read */
  c.fillStyle='#e8b23a'; c.beginPath(); if(up){ c.rect(5.4,-52,1.6,13); c.rect(7,-52,7,5.2); } else c.rect(1,-38.6,12,1.6); c.fill(); c.stroke(); if(up){ c.fillStyle='#d6453a'; c.fillRect(7.6,-51.4,5.8,4); }
  c.fillStyle='#b5493a'; c.beginPath(); c.moveTo(-11,-33); c.lineTo(-11,-41); c.quadraticCurveTo(-11,-48,0,-48); c.quadraticCurveTo(11,-48,11,-41); c.lineTo(11,-33); c.closePath(); c.fill(); c.stroke();
  c.fillStyle='rgba(255,236,210,.28)'; c.beginPath(); c.moveTo(-8.6,-41.6); c.quadraticCurveTo(-8.2,-46,0,-46.2); c.lineTo(0,-44.6); c.quadraticCurveTo(-6.4,-44.4,-6.8,-41.6); c.closePath(); c.fill();
  c.strokeStyle='rgba(42,26,18,.55)'; c.lineWidth=0.8; c.beginPath(); c.moveTo(-7.4,-33.6); c.lineTo(-7.4,-41.4); c.stroke(); c.fillStyle='#f0d890'; c.beginPath(); c.arc(-9.4,-38,0.9,0,TAU); c.fill();      /* (its door, and the knob) */
  c.restore(); }
function mailOpen(){ const U=mailUnread(); sfxAt('mail_open'); if(U.length){ mailRead(U[0]); return; }
  const L=mailState().L.filter(l=>MAIL[l.id]); if(!L.length){ say(MAILW.empty); return; }
  ask={idx:0,top:0,kind:'talk',who:{name:MAILW.box},L:L.slice().reverse().map(l=>({id:'mail',name:MAIL[l.id].title,run:()=>mailRead(l)})).concat([{id:'no',name:"Never mind"}])};
  padVec={x:0,y:0}; padId=null; btnHeld=false; G.scene='ask'; }
function mailRead(l){ const D=MAIL[l.id], text=typeof D.text==='function'?D.text():D.text; l.read=1; sfxAt('mail_read');
  playStory(letterPages(text).concat([{run:()=>{ if(mailUnread().length) say(MAILW.more); autoSave(); }}])); }

/* ---------- hooked in ---------- */
{ const s=saveObj; saveObj=function(){ const o=s(); o.ml=G.mail||{L:[]}; return o; }; }
{ const a=applySave; applySave=function(o){ const r=a.apply(this,arguments); G.mail=o&&o.ml&&o.ml.L?o.ml:{L:[]}; return r; }; }
{ const b0=boardMorning; boardMorning=function(){ b0.apply(this,arguments); mailMorning(); }; }
{ const s0=solidAt; solidAt=function(x,y){ return mailboxSolid(x,y)||s0(x,y); }; }
{ const h=hoaEnts; hoaEnts=function(cam){ const E=h(cam); if(mailboxOld()) E.push({y:MAILBOX_OLD.y,o:'mailbox',sh:c=>mailboxOldShadow(c,MAILBOX_OLD.x-cam.x,MAILBOX_OLD.y-cam.y),f:()=>{ const x=MAILBOX_OLD.x-cam.x, y=MAILBOX_OLD.y-cam.y; if(!hlDrawing) mailboxOldShadow(b,x,y); mailboxOldPic(b,x,y); }});
  else if(mailboxUp()) E.push({y:MAILBOX.y,o:'mailbox',sh:c=>mailboxShadow(c,MAILBOX.x-cam.x,MAILBOX.y-cam.y),f:()=>drawMailbox(b,MAILBOX.x-cam.x,MAILBOX.y-cam.y,placeKait(MAILBOX.y))}); return E; }; }      /* (the garden's own things: drawWorld, 06-overworld.js) */
/* (A at the box, when nothing else there would take it: what's outlined is what A does) */
{ const a0=actTarget, i0=interact;
  actTarget=function(){ const t=a0(); if(t||G.scene!=='world') return t; return nearOldMailbox()?sizeT('mailbox',MAILBOX_OLD.x+10,MAILBOX_OLD.y,46,58):nearMailbox()?sizeT('mailbox',MAILBOX.x,MAILBOX.y,40,58):t; };
  interact=function(){ if(nearOldMailbox()&&!a0()){ playStory(OPW.mailbox.slice()); return; } if(nearMailbox()&&!a0()){ mailOpen(); return; } i0(); }; }
[SM('mail_open',"Garden","The mailbox opened","A at the mailbox.",[['close_door',0.35]]),
 SM('mail_read',"Garden","A letter unfolded","A letter from the mailbox comes up to read.",[['files',0.6]])
].forEach(M=>{ SFX_MOMENTS.push(M); SFX_BY_ID[M.id]=M; });
