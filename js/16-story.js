/* ================================================================
   STORY: conversations, cutscenes, and how Ivy joins
   A story scene ('story') plays a list of steps over the garden or the house
   (or over a full picture): lines of talk with the speaker's portrait, fades
   to and from black, a picture, a "joins the party" window, and plain
   functions that move people around between them. A tap or A moves on.
   ================================================================ */
/* the name players see is PARTY_INFO.ivy.name (which can be changed in the game) */
/* speakers' names in the talk box, in a colour each (on the blue window) */
const SPEAKER={kaitlyn:{name:"Kaitlyn",col:'#ffd08a'}, ivy:{get name(){ return PARTY_INFO.ivy.name; },col:'#e8e070'}};
const TALK_MS=28;                 /* typing speed: ms per letter */
let story=null;
function playStory(steps){
  const s0=steps[0], dark=s0&&s0.fade==='out'&&s0.ms===1?1:story&&G.scene==='story'?story.fade:0;          /* (a scene started from another's step, in the dark, starts in the dark; or one that begins black: {fade:'out',ms:1}) */
  story={steps:talkPages(steps),i:-1,t:0,fade:dark,from:0,to:0,wide:WIDE};
  storyFaces(steps);
  padVec={x:0,y:0}; padId=null; btnHeld=false; G.scene='story';
  nextStep();
}
/* everyone's face who speaks in it, asked for as it starts, so none is still blank when their line comes */
function storyFaces(S){ for(const s of S) if(s&&s.say) for(const id of [s.who&&s.who.name&&s.who.name.toLowerCase(),s.face,s.face2,s.who?null:s.say]) if(typeof id==='string') portraitImg(id); }
function nextStep(){
  story.i++; story.t=0;
  const s=story.steps[story.i];
  if(!s){ const mem=story.memory; story=null; if(mem){ G.scene='sys'; return; }     /* a memory: back to the menu */
    if(G.scene==='story') G.scene='world'; autoSave(); return; }   /* unless a step opened something */
  if(s.run){ const was=story; s.run(); if(story!==was) return;      /* (it started another scene, which has begun already: stepping on here skipped its first step) */
    if(G.scene!=='story'&&story.i>=story.steps.length-1){ story=null; return; } nextStep(); return; }
  if(s.art!==undefined){ storyArt(s.art); nextStep(); return; }          /* (a painting: 126-meetings.js) */
  if(s.fade){ story.from=story.fade; story.to=s.fade==='out'?1:0; }
  if(s.popup&&!sfxAt('found_popup')&&AC){ flute(9,AC.currentTime,.3,.6); flute(13,AC.currentTime+.12,.3,.6); flute(16,AC.currentTime+.24,.6,.6); }
  if(s.say){ storyVoice(s); story.blipN=0; }
}
/* the friends' recorded voices, on their lines that are just sounds: Tituba's "Mrrp" (or any
   line of hers with meow set: the first time she's seen), Tiny One's "Tweet!" */
const tituMeow=s=>s.say==='tituba'&&(s.meow||/^m+r+/i.test(s.text));
const voicedLine=s=>tituMeow(s)||s.say==='tiny'&&/^tweet/i.test(s.text)||!!(s.who&&s.who.pet);   /* (Bella: no letter blips, her own sounds) */
function storyVoice(s){
  if(s.sfx) sfx(s.sfx);                                  /* (a line with a sound of its own: Sister Colette's crows) */
  if(tituMeow(s)) sfxAt('tituba_meow');
  else if(s.say==='tiny'&&/^tweet/i.test(s.text)) sfxAt('tiny_tweet');
  else if(s.who&&s.who.pet&&typeof bellaVoice==='function') bellaVoice(s.text);
}
function updateStory(dt){
  if(story.quit) return;                      /* (Back pressed in a memory: it waits for the answer) */
  if(story.wide!==WIDE) talkRefit();          /* (the screen turned: the lines to come are paged for it) */
  const s=story.steps[story.i]; story.t+=dt;
  if(s.fade){ const k=clamp(story.t/(s.ms||600),0,1); story.fade=story.from+(story.to-story.from)*k; if(k>=1) nextStep(); }
  else if(s.until){ if(s.until()) nextStep(); }          /* until: something's done (someone's walked somewhere: 48-opening.js) */
  else if(s.letter&&s.letter.auto&&story.t>=s.letter.auto) nextStep();      /* (a page shown for a moment, then turned over by itself) */
  else if(s.wait&&story.t>=s.wait) nextStep();          /* wait: ms of the scene playing on its own (an animation) */
}
const typed=s=>Math.min(s.text.length,Math.floor(story.t/(TALK_MS*(story.slow||1))));       /* (story.slow: a scene whose talk types slower: the ending's, 51-ending.js) */
/* each speaker's voice: a soft little blip every other letter as their line types out, at a
   pitch of their own (TALK_VOICE; anyone else's from their name). Their portrait stays still
   (the user found a bobbing one distracting). */
const TALK_VOICE={kaitlyn:[620,'triangle'],ivy:[430,'sine'],tiny:[1180,'sine'],tituba:[780,'triangle'],tex:[250,'triangle'],
  gus:[230,'square'],chason:[200,'square'],lil:[820,'triangle'],ginger:[940,'sine'],"cap'n":[320,'triangle'],doc:[560,'sine'],gerald:[300,'square'],ruby:[720,'triangle']};
function talkVoice(s){ const k=s.who?s.who.name.toLowerCase():s.say;
  if(TALK_VOICE[k]) return TALK_VOICE[k];
  let h=0; for(const ch of String(k)) h=(h*31+ch.charCodeAt(0))%997; return [380+h%520,h%2?'triangle':'sine']; }
function talkBlips(s,n){
  if(n<=(story.blipN||0)){ story.blipN=Math.min(story.blipN||0,n); return; }
  const was=story.blipN||0; story.blipN=n;
  if(n>=s.text.length&&story.t>=1e8||voicedLine(s)) return;          /* (skipped to the end: no burst; a recorded meow or tweet: no blips over it) */
  for(let i=was;i<n;i++){ const ch=s.text[i]; if(i%2||!/[a-z0-9]/i.test(ch)) continue;
    const [f,type]=talkVoice(s); blip(f*(0.94+((i*7)%5)*0.03)*(/[aeiou]/i.test(ch)?1.06:1),0.055,0.045*volK('other'),type); break; }
}
/* a tap first finishes the line being typed, then moves on */
function storyTap(){
  if(story&&story.quit){ memoryKey('enter'); return; }
  const s=story&&story.steps[story.i]; if(!s) return;
  if(s.say){ if(typed(s)<s.text.length) story.t=1e9; else { sfxAt('talk_advance'); nextStep(); } }
  else if(s.popup&&story.t>450) nextStep();
  else if(s.film!==undefined&&story.t>500){ const n=s.film==='stack'?0:((typeof s.film==='object'?s.film:FILMS[s.film]).rep.length+2)*22; if(story.t<n) story.t=n; else { sfxAt('talk_advance'); nextStep(); } }      /* (one of Doc's films: 53-chests.js) */
  else if(s.letter&&story.t>400){ if(story.t<s.letter.end) story.t=s.letter.end+LETTER_PACE.fade; else { const n=story.steps[story.i+1]; if(n&&n.letter) paperSound(); else if(!s.letter.auto) sfxAt('talk_advance'); nextStep(); } }      /* (the rest of the page first: 48-opening.js) */
}
/* pictures for story scenes load on first use */
const SCENE_IMG={};
function sceneImg(name){
  if(!SCENE_IMG[name])SCENE_IMG[name]=fetchImg(ASSET_SCENES[name]||'assets/scenes/'+name+'.jpg');
  const im=SCENE_IMG[name]; return im.complete&&im.naturalWidth?im:null;
}
let TALK_ROOM=128;     /* TALK_ROOM: the talk box and its margin (a wide screen's is taller: placeMenus) */
/* the screen above the deck (all of it without one) */
const storyArea=()=>deckShown()?SCREEN_H-DECK_H:SCREEN_H;
function drawStory(){
  let bottom=VIEW_H;
  const pic=story.memory&&story.memory.bg;    /* a memory's talk shows over its picture, dimmed */
  if(pic){
    /* the picture fills the screen above the deck, trimmed at the edges to fit */
    bottom=storyArea();
    fillScreen(b,'#0d1410'); colOn();
    const im=sceneImg(pic);
    if(im){
      const s=Math.max(LW/im.naturalWidth,bottom/im.naturalHeight), w=im.naturalWidth*s, h=im.naturalHeight*s;
      b.save(); b.beginPath(); b.rect(0,0,LW,bottom); b.clip(); b.imageSmoothingEnabled=true;
      b.drawImage(im,(LW-w)/2,(bottom-h)/2,w,h); b.restore(); }
    b.fillStyle='rgba(20,14,30,.62)'; b.fillRect(0,0,LW,bottom);
    blit(); drawSides();
  } else { drawWorld(); drawShock(); colOn(); }          /* (the opening's blur: 48-opening.js) */
  const s=story.steps[story.i];
  if(story.band) drawBandBig(bottom);                 /* (the picture on Sister Colette's table: 80-village-life.js) */
  if(s&&s.say) drawTalk(s,bottom);
  if(s&&s.popup&&s.card) s.card(story.t);              /* (a card of its own: how an evening went, 119-evening-hearts.js) */
  else if(s&&s.popup) drawPopup(s.popup,s.who,popPicOk(s.item)?s.item:null);       /* (item: what was found, shown big: 84-feel.js) */
  if(s&&s.letter) drawLetter(s.letter);
  if(s&&s.film!==undefined) drawFilm(s.film);
  if(story.fade>0){ m.save(); m.setTransform(1,0,0,1,0,0); m.globalAlpha=story.fade;
    m.fillStyle='#0d1410'; m.fillRect(0,0,SCR_W*SC,SCREEN_H*SC); m.restore(); }
  drawEndCard();                                     /* (51-ending.js) */
  if(story.quit) drawMemoryQuit();
}
/* the talk box along the bottom of the view: portrait, name, the line typing out */
/* The talk box is always the same size (TALK_LINES rows of words), so the portrait in it stays
   the same size too: a longer line is split into pages before the story plays (talkPages), each
   a step of its own, turned with A like the next line (a recorded meow or tweet goes with the
   first page only) */
const TALK_LINES=3;
/* its measurements: a tall screen's as ever; a wide screen's (a TV across the room) taller, its words about the pause menu's size there
   (wpx: screen px, 42-wide-menus.js), the portrait's box grown with it. font: what a line is measured at, a little over what it's drawn at (row). */
const TALK_TV={h:132,name:15.5,row:15,font:15.6,hearts:14.5,more:12};
function talkLay(){
  if(!WIDE) return {h:112,fw:86,tx:108,name:20,nameY:26,hearts:19,heartY:25,row:21,rowY:50,pitch:19,font:23,tw:TALK_BOX.w-120,more:16};
  const V=TALK_TV, h=V.h, fw=Math.round(86*(h-18)/94), tx=9+fw+14;
  return {h,fw,tx,name:wpx(V.name),nameY:30,hearts:wpx(V.hearts),heartY:29,row:wpx(V.row),rowY:59,pitch:24,font:wpx(V.font),tw:TALK_BOX.w-tx-14,more:wpx(V.more)};
}
const talkRows=t=>{ const Y=talkLay(); return wrapLines(t,Y.font,Y.tw); };
function talkRefit(){ story.wide=WIDE; const i=Math.max(0,story.i), S=story.steps; story.steps=S.slice(0,i).concat(talkPages(S.slice(i))); }
function talkPages(steps){
  const out=[];
  steps.forEach(s=>{
    if(!s||!s.say||typeof s.text!=='string'){ out.push(s); return; }
    const L=talkRows(s.text);
    if(L.length<=TALK_LINES){ out.push(s); return; }
    talkSplit(s.text).forEach((text,i)=>{
      const page={...s,text};
      if(i>0){ delete page.meow; delete page.sound; }
      out.push(page); }); });
  return out;
}
/* a long line's pages (Dec 22): turned at the end of a sentence where one ends, so a page isn't left holding a last word by itself
   ("...at least" / "once."); a sentence longer than a page, or sentences that would take a page more than the words need, are shared evenly by rows. The words are as they were. */
function talkSplit(text){
  const rows=talkRows, fits=t=>rows(t).length<=TALK_LINES, W=text.split(' '), S=[]; let cur='';
  W.forEach((w,i)=>{ cur=cur?cur+' '+w:w; if(/[.!?\u2026]["')*\]]*$/.test(w)&&!/^(Mr|Mrs|Ms|Dr|St|Jr|vs)\.$/.test(w)||i===W.length-1){ S.push(cur); cur=''; } });      /* (sentences: a word ending one, quotes and brackets after it) */
  const out=[]; cur='';
  const even=(t,to=out)=>{ const L=rows(t), n=Math.ceil(L.length/TALK_LINES), lo=Math.floor(L.length/n), more=L.length%n; for(let i=0,p=0;p<n;p++){ const k=lo+(p<more?1:0); to.push(L.slice(i,i+k).join(' ')); i+=k; } return to; };
  S.forEach(q=>{ const t=cur?cur+' '+q:q; if(fits(t)){ cur=t; return; } if(cur) out.push(cur); cur=''; if(fits(q)) cur=q; else { even(q); cur=out.pop(); } });      /* (its last page may take what follows) */
  if(cur) out.push(cur);
  return out.length>Math.ceil(rows(text).length/TALK_LINES)?even(text,[]):out;      /* (never more pages than it needs: else its rows shared evenly) */
}
function drawTalk(s,bottom){
  const {x,w}=TALK_BOX, Y=talkLay(), L=talkRows(s.text).slice(0,TALK_LINES), h=Y.h, fw=Y.fw, y=bottom-h-12, dim=unnamed(s), who=dim?{name:"???",col:'#9aa0c0'}:s.who?{name:s.who.name,col:'#c8b8ff'}:SPEAKER[s.say];   /* (always this size: talkPages) */
  wipeBuf();
  panel(x,y,w,h);
  b.fillStyle='rgba(10,15,42,.55)'; b.beginPath(); b.roundRect(x+9,y+9,fw,h-18,4); b.fill();
  /* townsfolk by name; face: another portrait (a baby's, or Kaitlyn's expressions: kaitlyn-<expression>),
     their usual one if it hasn't loaded */
  const id=s.who?s.who.name.toLowerCase():s.say, im=(s.face&&portraitImg(s.face))||(s.face2&&portraitImg(s.face2))||portraitImg(id);      /* (face2: another while the first's still to be drawn) */
  talkBlips(s,typed(s));
  if(im){ if(s.who&&s.who.ghost&&!dim&&typeof endFaceBack==='function') endFaceBack(s.who,x+9,y+9,fw,h-18); const ph=h-22, pw=ph*im.naturalWidth/im.naturalHeight;
    b.save(); b.beginPath(); b.rect(x+9,y+9,fw,h-18); b.clip(); b.imageSmoothingEnabled=true;
    b.drawImage(dim?blurredFace(im):im,x+9+(fw-pw)/2,y+11,pw,ph); b.restore(); }
  else if(s.who&&s.who.ghost) endFace(s.who,x+9,y+9,fw,h-18);        /* (51-ending.js) */
  else if(s.who&&!hasFace(id)){ b.save(); b.translate(x+9+fw/2,y+h-8); b.scale(2.6*fw/86,2.6*fw/86); drawPerson(b,{...s.who,x:0,y:0}); b.restore(); }
  blit();
  TS(dim?who.name:s.label||who.name,x+Y.tx,y+Y.nameY,Y.name,who.col,'left',true);       /* label: a one-off name for this line */
  /* (a line they say for how well they know her: the hearts it goes with, like a gift's card: folkLines) */
  if(s.hearts) TS("♥".repeat(s.hearts)+"♡".repeat(Math.max(0,HEART_MAX-s.hearts)),x+w-12,y+Y.heartY,Y.hearts,'#ff9ab8','right',true);
  if(s.dh) dhDraw(s,x+w-12,y+Y.heartY,Y.hearts);        /* (three hearts for how an answer went over: 119-evening-hearts.js) */
  const n=typed(s);
  L.reduce((acc,ln,i)=>{
    const left=Math.max(0,n-acc); if(left>0) TS(ln.slice(0,left),x+Y.tx,y+Y.rowY+i*Y.pitch,Y.row,WIN_TXT.title);
    return acc+ln.length+1; },0);
  if(n>=s.text.length&&Math.floor(G.t/400)%2===0) TS("▼",x+w-14,y+h-10,Y.more,WIN_TXT.gold,'center');
}
/* a window in the middle of the view, e.g. someone joining the party (who: shown in it) */
function drawPopup(text,who,pic){
  const low=pic&&pic.cup&&typeof CUPT!=='undefined'&&G.t>=CUPT&&G.t-CUPT<CUP_MS; if(low) pic=null;      /* (the festival's cup: she's holding it up herself, so the window keeps to the foot of the view, clear of her) */
  const tv=WIDE, w=tv?470:300, h=low?(tv?68:58):tv?(who||pic?152:98):who||pic?126:76, x=(LW-w)/2, y=low?Math.round(VIEW_H-h-(tv?22:12)):Math.round(VIEW_H/2-h/2), ty=y+(low?(tv?36:28):tv?(who||pic?100:38):who||pic?93:34);          /* (wide: taller, its words a TV's size) */
  wipeBuf();
  scrim(low?.08:.35);
  panel(x,y,w,h);
  b.fillStyle='rgba(255,224,138,.7)'; b.fillRect(x+10,y+8,w-20,1.5);
  if(pic) drawPopPic(pic,LW/2,y+(tv?46:43),story.t);
  if(who==='ivy') drawIvyMap(b,LW/2,y+62,64,null,false,false);
  if(who==='dizzy') drawDizzy(b,{pose:'stand',face:true},LW/2,y+74,1.7,true);
  if(who==='tiny') drawTinyBird(b,LW/2,y+70,52,false);
  if(who==='tituba'||who==='tex') drawFriendMap(b,who,LW/2,y+76,who==='tex'?0.5:0.75);
  if(who==='dracula') drawFriendMap(b,who,LW/2,y+(tv?84:80),FRIEND_MAP*1.02);
  blit();
  const fs=tv?wpx(15.5):24; wrapLines(text,fs,w-28,tv).forEach((ln,i)=>TS(ln,LW/2,ty+i*(tv?25:18),fs,WIN_TXT.title,'center',true));
  if(story.t>450&&Math.floor(G.t/500)%2===0) TS(HT("tap",""),LW/2,y+h-(tv?8:6),tv?wpx(11):16,WIN_TXT.dim,'center');
}
/* going from one place to another: footsteps over a fade to black and back (~2 s) */
const TRAVEL_MS=1000;
/* door: through a door (the house, a shop), so it opens, and shuts behind her on the far side
   (or a sound's key to play there instead: a shop's bell) */
function travel(arrive,door){
  playStory([{run:()=>{ [0,330,660].forEach(d=>setTimeout(()=>footstep(0.8),d)); if(door) sfxAt('door_open'); }},{fade:'out',ms:TRAVEL_MS},
             {run:()=>{ arrive(); restartTrack('battle'); if(door) setTimeout(()=>door===true?sfxAt('door_close'):door==='enter_shop'?sfxAt('shop_enter'):sfx(door),250); }},
             {fade:'in',ms:TRAVEL_MS}]);
}
function place(x,y,dir){ const P=G.player; P.x=x; P.y=y; P.dir=dir; P.moving=false; P.walkT=0; G.swim=false; }

/* ---------------- Ivy ----------------
   From day 5 she lies hurt in the shade of the house. Kaitlyn takes her in, and she
   recovers on the rug over three days (sad, unsure, happy), is let go in the
   north-west corner of the garden, comes back, and joins the party. After that she
   sleeps at the foot of the bed from 8 PM. G.story.ivy: 'recover' | 'released' |
   'joined' (unset before), G.story.ivyDay: the day she was taken in. */
const IVY_DAY=5, IVY_SLEEPS=20*60, IVY_W=20;
const IVY_HURT=GARDEN.ivy.hurt, IVY_FREE=GARDEN.ivy.free;      /* garden px */
const IVY_RUG={x:229,y:291}, IVY_BED={x:234,y:314};         /* house px: on the round rug, well clear of Dizzy's bed (the user, Dec 28); at the foot of the bed */
/* where she wanders after being let go (not saved: she starts at IVY_FREE) */
const BL={x:IVY_FREE.x,y:IVY_FREE.y,tx:0,ty:0,wait:1200,flip:false,moving:false};
function ivyStage(){ return G.story.ivy||((G.story.dizFell||G.day>=IVY_DAY)&&friendsMay(IVY_AFTER)?'hurt':null); }      /* (friendsMay: 63-sapling.js) */
const recoverDay=()=>G.day-G.story.ivyDay+1;          /* 1 on the day she is taken in */
/* where she is now and how she feels: {x,y,inside,mood,flip,moving}, or null */
function ivyHere(){
  const s=ivyStage();
  if(s==='hurt') return {x:IVY_HURT.x,y:IVY_HURT.y,inside:false,mood:'sad'};
  if(s==='recover'){ const d=recoverDay();
    return {x:IVY_RUG.x,y:IVY_RUG.y,inside:true,mood:d<=1?'sad':d===2?'unsure':'happy'}; }
  if(s==='released') return {x:BL.x,y:BL.y,inside:false,mood:'happy',flip:BL.flip,moving:BL.moving};
  if(s==='joined'){
    /* hurt in battle she rests on the rug; left at home she waits there; at night she sleeps */
    if(isHurt('ivy')) return {x:IVY_RUG.x,y:IVY_RUG.y,inside:true,mood:'sad'};
    if(G.clock>=IVY_SLEEPS) return {x:IVY_BED.x,y:IVY_BED.y,inside:true,mood:'sleep'};
    if(!G.party.includes('ivy')) return {x:IVY_RUG.x,y:IVY_RUG.y,inside:true,mood:'happy'};
  }
  return null;
}
function nearIvy(f=1){
  const bl=ivyHere(), P=G.player;
  if(!bl||bl.mood==='sleep'||bl.inside!==G.indoors) return false;
  return G.indoors?Math.hypot(P.x-bl.x,P.y-bl.y)<52*f:Math.hypot(P.x-bl.x,P.y+10-bl.y)<34*f;
}
function talkIvy(){
  const s=ivyStage();
  if(s==='hurt') playStory(ivyMeets());
  else if(s==='recover'){ const d=recoverDay();
    if(d<=1) playStory([{say:'ivy',text:"Ssss..."}]);
    else if(d===2) playStory([{say:'ivy',text:"Ssss...?"}]);
    else playStory(ivyLetGo()); }
  else if(s==='released') playStory(ivyJoins());
  else if(s==='joined') playStory([{say:'ivy',text:isHurt('ivy')?"Ssss... (She's still sore. Back in "+(G.allies.ivy.hurtUntil-G.day)+" day"+(G.allies.ivy.hurtUntil-G.day===1?"":"s")+".)"
                                                                    :"Ssss! (Add "+PARTY_INFO.ivy.name+" to your party from the menu.)"}]);
}
const ivyMeets=()=>[
  ...meetIn('ivy_hurt',1900),
  {say:'kaitlyn',face:'kaitlyn-concerned',text:"Oh no! This poor snake looks hurt..."},
  {say:'kaitlyn',face:'kaitlyn-determined',text:"...but maybe I can rehabilitate her. Let's get you inside, poor baby."},
  {fade:'out'},
  {run:()=>{ G.story.ivy='recover'; G.story.ivyDay=G.day; G.indoors=true; houseImg(); place(318,412,6); }},
  {art:'ivy_table'},
  {fade:'in',ms:1500},
  {wait:600},
  {say:'kaitlyn',face:'kaitlyn-in-love',text:"You're so pretty, with your little ring around your neck. It's like a little golden necklace."},
  {say:'kaitlyn',face:'kaitlyn-big-smile',text:"...you're so fancy, I think I'll call you Bling!"},   /* (she hates it) */
  {art:'ivy_hiss'},
  {say:'ivy',label:"Snake",text:"HISSS!"},
  {say:'kaitlyn',face:'kaitlyn-bashful',text:"Umm, then how about Ivy? Since you're a poisonous little creeper."},
  {art:'ivy_table'},
  {say:'ivy',text:"...venomousss."},
  {say:'kaitlyn',face:'kaitlyn-side-eye',text:"(...huh? Am I hearing things?)"},
  ...meetOut(),
];
const ivyLetGo=()=>[
  ...meetIn('ivy_better'),
  {say:'ivy',text:"Ssss!"},
  {say:'kaitlyn',face:'kaitlyn-warm-smile',text:"Wow Ivy, you're looking much better! I'll miss you, but I think it's time to let you go."},
  {fade:'out'},
  {run:()=>{ G.story.ivy='released'; G.indoors=false; place(IVY_FREE.x+30,IVY_FREE.y-8,6);
    Object.assign(BL,{x:IVY_FREE.x,y:IVY_FREE.y,tx:0,ty:0,wait:1400}); }},
  {art:'ivy_free'},
  {fade:'in',ms:1500},
  {wait:900},
  {say:'kaitlyn',face:'kaitlyn-warm-smile',text:"Go on, Ivy! You're free now."},
  ...meetOut(),
];
const ivyJoins=()=>[
  ...meetIn('ivy_back',1500),
  {say:'ivy',text:"Ssss! Sssss! ...sssss?"},
  {say:'kaitlyn',face:'kaitlyn-questioning',text:"Huh? Are you saying...you want to stay with me?"},
  {fade:'out',ms:900},
  {art:'ivy_steps'},
  {fade:'in',ms:2400},
  {say:'kaitlyn',face:'kaitlyn-big-smile',text:"Well, I could certainly use a helper! Let's look after each other from here on out, okay?"},
  {say:'ivy',text:"Yesssss!"},
  {say:'kaitlyn',face:'kaitlyn-amazed',text:"What?! You can...talk?"},
  {say:'ivy',text:"Ssss...?"},
  ...meetOut({run:()=>{ G.story.ivy='joined'; joinParty('ivy'); }}),
  {popup:"Ivy the ring-necked snake joins the party!",who:'ivy'},
];
/* let go, she ambles around near where she was set down */
function updateIvy(dt){
  if(ivyStage()!=='released') return;
  if(BL.wait>0){ BL.wait-=dt; BL.moving=false; return; }
  const dx=BL.tx-BL.x, dy=BL.ty-BL.y, d=Math.hypot(dx,dy);
  if(!BL.tx||d<1.5){
    let guard=0;
    do{ const a=rnd(0,6.28), r=rnd(10,36); BL.tx=IVY_FREE.x+Math.cos(a)*r; BL.ty=IVY_FREE.y+Math.sin(a)*r*0.6; }
    while(solidAt(BL.tx,BL.ty)&&guard++<12);
    if(solidAt(BL.tx,BL.ty)){ BL.tx=IVY_FREE.x; BL.ty=IVY_FREE.y; }
    BL.wait=rnd(700,2400); BL.moving=false; return;
  }
  const step=Math.min(0.02*dt,d);
  BL.x+=dx/d*step; BL.y+=dy/d*step; BL.flip=dx<0; BL.moving=true;
}
/* ?partytest: jump to a step of Ivy's story (in the console), standing next to her:
   'hurt' (day 5, by the house), 'recover' (her first day on the rug), 'better' (her third
   day: talk to let her go), 'released' (wandering in the north-west corner: talk to have
   her join) or 'home' (joined, waiting on the rug while out of the party). */
function ivyTest(step){
  if(!PARTY_TEST) return "Open the game with ?partytest first.";
  if(G.scene==='title'){ newGameState(); startGame(); }
  const S=G.story; G.scene='world'; story=null; G.clock=9*60; G.day=Math.max(G.day,IVY_DAY);
  delete S.ivy; delete S.ivyDay; G.party=G.party.filter(id=>id!=='ivy');
  const garden=(x,y,dir)=>{ G.area='garden'; G.indoors=false; placeImg('garden'); place(x,y,dir); };
  const inside=()=>{ G.area='garden'; G.indoors=true; houseImg(); place(321,294,6); };
  if(step==='hurt') garden(IVY_HURT.x-30,IVY_HURT.y-6,2);
  else if(step==='recover'){ S.ivy='recover'; S.ivyDay=G.day; inside(); }
  else if(step==='better'){ S.ivy='recover'; S.ivyDay=G.day-2; inside(); }
  else if(step==='released'){ S.ivy='released'; Object.assign(BL,{x:IVY_FREE.x,y:IVY_FREE.y,tx:0,ty:0,wait:1400}); garden(IVY_FREE.x+30,IVY_FREE.y-8,6); }
  else if(step==='home'){ S.ivy='joined'; S.ivyDay=G.day-4; joinParty('ivy'); G.party=G.party.filter(id=>id!=='ivy'); inside(); }
  else return "Steps: hurt, recover, better, released, home";
  return "Ivy's story: "+step+" (day "+G.day+", "+season()+")";
}
/* Her battle stance, small, with a shadow and how she feels floating over her head.
   x,y is where she lies, w her length (logical px); flip faces her left. */
function drawIvyMap(c,x,y,w,mood,flip,moving){
  const A=PARTY_ART.ivy, s=A&&A.stance, img=partyImg();
  c.globalAlpha=hlDrawing?0:.28; c.fillStyle='#1a2810';
  c.beginPath(); c.ellipse(x,y,w*0.46,w*0.1,0,0,7); c.fill(); c.globalAlpha=1;
  let top=y-w*0.6;
  if(s&&img){
    const [sx,sy,sw,sh]=s.r, k=w/(s.bw||sw), wob=moving?Math.sin(G.t/110)*0.06:0;
    c.save(); c.translate(x,y); c.scale((flip?-1:1)*k*(1+wob),k*(1-wob)); c.imageSmoothingEnabled=true;
    c.drawImage(img,sx,sy,sw,sh,-s.ax,-s.ay,sw,sh); c.restore();
    top=y-s.ay*k;
  }
  if(mood) drawMood(c,x+(flip?-1:1)*w*0.22,top-8,mood);
}
/* a little emoji face (sad, unsure, happy), or Zzz for sleep */
function drawMood(c,x,y,mood){
  y+=Math.sin(G.t/380)*1.5;
  if(mood==='sleep'){
    c.save(); c.textAlign='center'; c.lineWidth=1.4; c.strokeStyle='#2a3050'; c.fillStyle='#eef2ff';
    for(let i=0;i<3;i++){ const p=(G.t/1500+i/3)%1, sz=5+i*2;
      c.globalAlpha=Math.sin(p*Math.PI); c.font='bold '+sz+'px '+FONT;
      const zx=x+p*9+i*3, zy=y-p*12;
      c.strokeText('z',zx,zy); c.fillText('z',zx,zy); }
    c.restore(); return;
  }
  c.fillStyle='rgba(0,0,0,.25)'; c.beginPath(); c.arc(x+0.6,y+1,6.6,0,7); c.fill();
  c.fillStyle='#ffd54a'; c.strokeStyle='#7a4a10'; c.lineWidth=0.9;
  c.beginPath(); c.arc(x,y,6.2,0,7); c.fill(); c.stroke();
  c.fillStyle='rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(x-2,y-3.2,2.4,1.2,-0.4,0,7); c.fill();
  c.fillStyle='#4a2a08';
  c.beginPath(); c.ellipse(x-2.1,y-1,0.9,1.2,0,0,7); c.fill();
  c.beginPath(); c.ellipse(x+2.1,y-1,0.9,1.2,0,0,7); c.fill();
  c.strokeStyle='#4a2a08'; c.lineWidth=1; c.lineCap='round'; c.beginPath();
  if(mood==='sad') c.arc(x,y+4.4,2.6,1.15*Math.PI,1.85*Math.PI);
  else if(mood==='happy') c.arc(x,y+0.8,2.8,0.15*Math.PI,0.85*Math.PI);
  else { c.moveTo(x-2.3,y+2.6); c.lineTo(x+2.3,y+2.6); }
  c.stroke(); c.lineCap='butt';
  if(mood==='sad'){ c.fillStyle='#7cc4f0'; c.beginPath(); c.ellipse(x+4.2,y+1.6,0.9,1.4,0,0,7); c.fill(); }
}

/* ---------- Memories (Lore > Memories) ----------
   The friends' scenes, to see again: their talk, pictures and fades, without what they
   did at the time (no run steps, nothing waiting on an animation). Each opens once its
   moment has happened; the talk shows over the memory's picture (bg), dimmed. */
const MEMORIES=[
  {id:'ivy1', name:"A Snake in the Garden", about:"Finding Ivy hurt by the house", bg:'meet_ivy_hurt', seen:()=>!!G.story.ivy, steps:()=>ivyMeets()},
  {id:'ivy2', name:"Ivy Stays", about:"Letting her go, and her coming back", bg:'meet_ivy_better', seen:()=>G.story.ivy==='joined', steps:()=>ivyLetGo().concat(ivyJoins())},
  {id:'tiny1',name:"The Fallen Egg", about:"An egg under the pine, and a nest by the fire", bg:'meet_tiny_egg', seen:()=>!!G.story.tiny, steps:()=>tinyEggFound().concat(G.story.tiny!=='egg'?tinyBuildsNest():[])},
  {id:'tiny2',name:"Hatching Day", about:"Tiny One comes out of his shell", bg:'meet_tiny_hello', seen:()=>['baby','grown','joined'].includes(G.story.tiny), steps:()=>[...meetIn('tiny_nest'),...tinyHatches()]},
  {id:'tiny3',name:"All Grown Up", about:"Tiny One joins the party", bg:'meet_tiny_grown', seen:()=>G.story.tiny==='joined', steps:()=>tinyJoins()},
  {id:'titu1',name:"Outside the Tipsy Toad", about:"A Siamese cat with no time for anyone", bg:'meet_titu_hello', seen:()=>!!G.story.titu, steps:()=>tituMeets()},
  {id:'titu2',name:"A Fish for Tituba", about:"The way to a cat's heart", bg:'meet_titu_fish', seen:()=>G.story.titu==='joined', steps:()=>tituFed('catfish')},
  {id:'tex1', name:"A Tortoise on the Ice", about:"Tex, stuck on his back on the frozen pool", bg:'meet_tex_ice', seen:()=>!!G.story.tex, steps:()=>texMeets()},
];
function playMemory(M){
  const steps=M.steps().filter(s=>s&&!s.run&&!s.wait&&(!s.until||s.pics)&&!s.out);        /* (pics: waiting for its paintings; out: back to the map, 126-meetings.js) */
  sceneImg(M.bg); stopSfx&&stopSfx();
  playStory((steps[0]&&steps[0].fade==='out'?[]:[{fade:'in',ms:900}]).concat(steps,[{fade:'out',ms:700}]));
  story.memory=M; story.fade=story.from=1;
}
/* Back while a memory plays asks whether to stop it (the user, Dec 27); it waits meanwhile (story.quit {i}: 0 Yes, 1 No) */
const memoryBox=()=>{ const w=WIDE?380:270, h=WIDE?112:96; return {x:(LW-w)/2,y:Math.round((storyArea()-TALK_ROOM)/2-h/2),w,h}; };
const memoryBtn=(Q,i)=>{ const w=(Q.w-42)/2, h=WIDE?36:32; return {x:Q.x+14+i*(w+14),y:Q.y+Q.h-h-13,w,h}; };
function memoryKey(k){
  const q=story.quit;
  if(!q){ if(isBack(k)&&(story.memory||story.skip)){ story.quit={i:0}; sfxAt('menu_confirm'); } return; }
  if(isLeft(k)||isRight(k)||isUp(k)||isDown(k)){ q.i=1-q.i; sfxAt('menu_move'); }
  else if(isBack(k)||isOk(k)&&q.i){ story.quit=null; sfxAt('menu_cancel'); }
  else if(isOk(k)&&story.skip){ const go=story.skip; sfxAt('menu_confirm'); story.quit=story.skip=null; story.steps.splice(story.i+1,1e4,{fade:'out',ms:600},{run:go}); nextStep(); }      /* (a scene of the story that can be skipped: 111-way-to-sweetbay.js) */
  else if(isOk(k)){ stopSfx(); if(typeof wayOver==='function') wayOver(); story=null; G.scene='sys'; sfxAt('menu_confirm'); }
}
function memoryTouch(x,y){ const Q=memoryBox(), i=[0,1].find(i=>inRect(memoryBtn(Q,i),x,y)); if(i!=null){ story.quit.i=i; memoryKey('enter'); } else if(!inRect(Q,x,y)) memoryKey('escape'); }
function drawMemoryQuit(){
  const Q=memoryBox();
  wipeBuf(); b.fillStyle='rgba(13,20,16,.4)'; b.fillRect(acrossX(),0,SCR_W,storyArea()); panel(Q.x,Q.y,Q.w,Q.h);      /* (down to the picture's foot) */
  [0,1].forEach(i=>{ const r=memoryBtn(Q,i); rpgWin(r,0.95); if(story.quit.i===i) winCursor(r.x+3,r.y+3,r.w-6,r.h-6); });
  blit();
  TS(story.skip?"Skip ahead to Bayside Park?":"Stop watching this memory?",LW/2,Q.y+(WIDE?36:30),WIDE?wpx(16):20,WIN_TXT.title,'center',true);
  ["Yes","No"].forEach((t,i)=>{ const r=memoryBtn(Q,i); TS(t,r.x+r.w/2,r.y+r.h/2+6,WIDE?wpx(15.5):20,story.quit.i===i?'#fff6c8':'#f4f6ff','center'); });
}
