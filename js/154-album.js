/* ================================================================
   MEMORIES SEEN AGAIN (Jan 1, 2027, the user's: "I'd like to be able to view the old scenes too instead of just see the dialogue")
   Lore > Memories plays each scene itself: the place, the day, the hour and the weather it was, everyone where they stood, walking,
   the sounds and the music. The scene's own functions are run (48-opening.js, 50-dizzy.js...), so an edit there shows here too.

   How: MEMO puts the whole game aside (memoKeep: every key of G and every scene's own state is kept as it is, and copies take
   their place), the memory is played on the copies, and then what was kept is put back (memoBack). So nothing a scene does to the
   game can stay, and nothing's ever given twice. Nothing is saved meanwhile (storeSet and the rest, below): a game closed partway
   through a memory is the game as it was when the menu was opened.

   MEMO_PLAY[id]: what a memory plays: a list of parts, each {set, go, cut, open, join}:
     go     starts the scene (its real function); set (before it) puts the stand-in game where it was then
     cut    functions that end the part when the scene gets to them (the next scene, a fight...)
     open   the scene starts without a fade of its own: it's faded in here, once the place is ready
     join   it goes straight on from the part before (no fade between)
   A part ends as its story does. One with no entry here is told as it always was, as talk over a picture (playMemory, 16-story.js).
   A new scene worth keeping: a line in MEMORIES and an entry here.
   ================================================================ */
const MEMO={on:false,M:null,parts:null,i:-1,fade:1,pre:false,cut:null,inn:0,id:0,loops:[],kept:null,away:0};
/* every scene's own state, and as it is when nothing's going on */
const MEMO_OBJ=[OP,DIZ,NIGHT1,END,TOUR,NECK,WELL,WD,TORN,CAT,SHIP,RT,WK,DATE,BL,BELLA_RT,HOA,FLOR,EUR,GLINT,LOOK,PAN,LIFE,CRY,ZOOM_AT].concat(FOLK_PEOPLE.map(F=>F.obj),FOLK_PEOPLE.map(F=>F.rt),[BELLA],FROGS,plots);
/* a copy of plain things, whatever's in them (pictures and the like stay themselves) */
function memoClone(v,seen=new Map()){
  if(!v||typeof v!=='object') return v; if(seen.has(v)) return seen.get(v); const p=Object.getPrototypeOf(v);
  if(Array.isArray(v)){ const a=[]; seen.set(v,a); v.forEach((x,i)=>{ a[i]=memoClone(x,seen); }); return a; }
  if(p!==Object.prototype&&p!==null||v.folk||v.sched) return v;
  const o={}; seen.set(v,o); for(const k of Object.keys(v)) o[k]=memoClone(v[k],seen); return o; }
const memoOwn=o=>Object.keys(o).filter(k=>{ const d=Object.getOwnPropertyDescriptor(o,k); return d&&'value' in d&&d.writable; });
const memoShallow=o=>{ const s={}; memoOwn(o).forEach(k=>{ s[k]=o[k]; }); return s; };
const memoPut=(o,s)=>{ memoOwn(o).forEach(k=>{ if(!(k in s)) delete o[k]; }); Object.assign(o,s); };
const MEMO_NEW=MEMO_OBJ.map(o=>memoShallow(o));                   /* (as they were as the game loaded) */
/* and what's kept in names of its own: [read, put, as it is when nothing's going on] */
const MEMO_LET=[[()=>sys,v=>{ sys=v; }],[()=>B,v=>{ B=v; },null],[()=>ask,v=>{ ask=v; },null],[()=>sleep,v=>{ sleep=v; },null],[()=>KACT,v=>{ KACT=v; },null],[()=>WAY,v=>{ WAY=v; },null],[()=>exitArmed,v=>{ exitArmed=v; },false],
  [()=>TITUC,v=>{ TITUC=v; },null],[()=>HS,v=>{ HS=v; },null],[()=>BF,v=>{ BF=v; },()=>({run:null,pose:null,t:0,said:0,rust:0})],[()=>KATH,v=>{ KATH=v; },null],[()=>LEFT_AT,v=>{ LEFT_AT=v; },null],[()=>TRAVEL_FROM,v=>{ TRAVEL_FROM=v; },null],
  [()=>areaTag,v=>{ areaTag=v; },null],[()=>areaTagWas,v=>{ areaTagWas=v; },null],[()=>MAP_ZOOM,v=>{ MAP_ZOOM=v; },1],[()=>zoomCur,v=>{ zoomCur=v; },1],[()=>zoomWhere,v=>{ zoomWhere=v; },null],[()=>PRINTS,v=>{ PRINTS=v; },()=>[]],[()=>DUST,v=>{ DUST=v; },()=>[]],
  [()=>dungWas,v=>{ dungWas=v; },null],[()=>homeNew,v=>{ homeNew=v; },null],[()=>homeBye,v=>{ homeBye=v; },null],[()=>fitCoatDay,v=>{ fitCoatDay=v; },-1],[()=>frogsIn,v=>{ frogsIn=v; },false],[()=>LV_UPS.slice(),v=>{ LV_UPS.length=0; LV_UPS.push(...v); },()=>[]],
  [()=>CHEST_ANIM,v=>{ CHEST_ANIM=v; },null],[()=>TITUC_STEP,v=>{ TITUC_STEP=v; },null],[()=>SKY,v=>{ SKY=v; },null],[()=>ECHO,v=>{ ECHO=v; },null],
  [()=>TREE_V,()=>{ TREE_V++; }],[()=>HW_V,()=>{ HW_V++; }]];
function memoKeep(){
  const K=MEMO.kept={g:new Map(Object.keys(G).map(k=>[k,G[k]])),obj:MEMO_OBJ.map(memoShallow),lets:MEMO_LET.map(L=>L[0]())};
  const seen=new Map(); for(const k of Object.keys(G)) if(k!=='scene') G[k]=memoClone(G[k],seen);
  MEMO_OBJ.forEach((o,i)=>{ if(!plots.includes(o)) memoPut(o,o===ZOOM_AT?memoShallow(o):memoClone(MEMO_NEW[i])); });
  MEMO_LET.forEach(([,put,v],i)=>{ if(v!==undefined) put(typeof v==='function'?v():v); });
  /* nobody about, nothing going on */
  for(const k of Object.keys(G)) if(/^(pests|\w+Pests)$/.test(k)) G[k]=[];
  Object.assign(G,{suit:false,wet:false,swim:false,poolSeq:null,changing:null,cast:null,msgT:0,frogT:0,indoors:false}); G.daily={}; }
function memoBack(){
  const K=MEMO.kept; if(!K) return; MEMO.kept=null; const t=G.t; if(typeof endHumLoop==='function') endHumLoop(false);
  for(const k of Object.keys(G)) if(!K.g.has(k)) delete G[k]; K.g.forEach((v,k)=>{ G[k]=v; }); G.t=t;
  MEMO_OBJ.forEach((o,i)=>memoPut(o,K.obj[i])); MEMO_LET.forEach(([,put],i)=>put(K.lets[i])); }

/* ---------- playing one ---------- */
function memoBegin(M){
  if(MEMO.on) memoEnd(); const parts=MEMO_PLAY[M.id](M); if(!parts) return false;
  if(typeof stopSfx==='function') stopSfx(); memoKeep(); Object.assign(MEMO,{on:true,M,parts,i:-1,fade:1,pre:false,cut:null,id:MEMO.id+1,loops:[],away:0,eve:null,timer:window.setTimeout});
  /* (what a scene had put off, a door shutting behind her, isn't done once it's been stopped) */
  MEMO.patched=function(f,ms,...a){ if(!MEMO.on||!MEMO.inn||typeof f!=='function') return MEMO.timer.call(window,f,ms,...a); const id=MEMO.id; return MEMO.timer.call(window,()=>{ if(MEMO.on&&MEMO.id===id) f(...a); },ms); };
  window.setTimeout=MEMO.patched;
  try{ memoPart(); }catch(e){ console.error(e); memoEnd(); return false; } return true; }
function memoEnd(){
  if(!MEMO.on) return; MEMO.on=false; if(window.setTimeout===MEMO.patched) window.setTimeout=MEMO.timer; MEMO.loops.forEach(h=>{ try{ h.stop(); }catch(e){} });
  if(typeof wayOver==='function'&&WAY) wayOver(); if(typeof stopSfx==='function') stopSfx(); story=null; memoBack(); MEMO.M=MEMO.parts=MEMO.eve=null; G.scene='sys'; FT={t:0,phase:'in',target:'sys',ready:()=>true}; hwTabs(); placeImg(G.area); placeRelease(G.area); }
/* the next part, or back to the menu */
function memoPart(){
  const S=MEMO, P=S.parts[S.i+1], dark=S.fade>0.5; B=null; ask=null; sleep=null; FT=null; G.scene='story'; story={steps:[],i:0,t:0,fade:S.fade,from:0,to:0,wide:WIDE}; S.cut=null; S.away=0;
  const go=()=>{ if(!P){ memoEnd(); return; } S.i++; OP.mv=[]; if(P.set) P.set(); S.cut=P.cut||null; S.pre=!!P.open; P.go(); };
  if(dark||P&&P.join) go(); else playStory([{wait:P?300:900},{fade:'out',ms:P?900:1300},{run:go}]); }
/* (the place, everyone in it and their faces) */
const memoReady={until:()=>opReady.until()};
playStory=(was=>function(steps){ if(MEMO.on&&MEMO.pre){ MEMO.pre=false; let n=0; while(steps[n]&&steps[n].run) n++; steps=[{fade:'out',ms:1},...steps.slice(0,n),memoReady,{wait:300},{fade:'in',ms:1400},...steps.slice(n)]; } return was.call(this,steps); })(playStory);      /* (after the steps that set the scene) */
nextStep=(was=>function(){ if(!MEMO.on) return was(); if(story) MEMO.fade=story.fade; was(); if(MEMO.on&&!story) memoPart(); })(nextStep);
/* whatever else a scene opens (a fight, a question, the night) ends its part: cutFns are never even begun in a memory */
const memoCut=(f,name)=>function(...a){ if(MEMO.on&&(!name||MEMO.cut&&MEMO.cut.includes(name))){ if(story) MEMO.fade=story.fade; memoPart(); return; } return f.apply(this,a); };
enterBattle=memoCut(enterBattle); startBattle=memoCut(startBattle); fadeThrough=memoCut(fadeThrough); goTo=memoCut(goTo); startRhythm=memoCut(startRhythm);
opGarden=memoCut(opGarden,'opGarden'); opFuneral=memoCut(opFuneral,'opFuneral'); opAskSong=memoCut(opAskSong,'opAskSong'); opHome=memoCut(opHome,'opHome'); opToBed=memoCut(opToBed,'opToBed'); endDawn=memoCut(endDawn,'endDawn');
catBite=memoCut(catBite,'catBite'); startWithoutKaitlyn=memoCut(startWithoutKaitlyn,'startWithoutKaitlyn'); deepDown=memoCut(deepDown,'deepDown');
/* (a question is answered as it was, if the part says how: ask(q) gives the answer's number) */
askFolk=(was=>function(who,q){ const P=MEMO.on&&MEMO.parts[MEMO.i]; if(!MEMO.on) return was.apply(this,arguments); const i=P&&P.ask?P.ask(q):null; if(i==null||i===undefined){ if(story) MEMO.fade=story.fade; memoPart(); return; } folkAnswer({...q,who},q.answers[i]); })(askFolk);
zoomTick=(was=>function(now){ if(MEMO.on&&G.scene!=='story'&&!(FT&&FT.phase==='in')){ if(++MEMO.away>2) memoPart(); } else MEMO.away=0; return was.apply(this,arguments); })(zoomTick);
/* ---------- nothing's saved, nothing's remembered of it ---------- */
storeSet=(was=>function(){ if(!MEMO.on) return was.apply(this,arguments); })(storeSet); autoSave=(was=>function(){ if(!MEMO.on) return was.apply(this,arguments); })(autoSave);
saveWrite=(was=>function(){ if(!MEMO.on) return was.apply(this,arguments); })(saveWrite); saveSafe=(was=>function(){ if(!MEMO.on) return was.apply(this,arguments); })(saveSafe);
setZoom=(was=>function(z){ if(MEMO.on){ MAP_ZOOM=clamp(z,ZOOM_MIN,zoomMax()); return; } return was.apply(this,arguments); })(setZoom);
/* sounds that go on are stopped with it, and what's put off is its own (see memoBegin) */
sfxLoop=(was=>function(){ const h=was.apply(this,arguments); if(MEMO.on&&h) MEMO.loops.push(h); return h; })(sfxLoop);
updateStory=(was=>function(dt){ MEMO.inn++; try{ return was(dt); } finally { MEMO.inn--; } })(updateStory); storyTap=(was=>function(){ MEMO.inn++; try{ return was(); } finally { MEMO.inn--; } })(storyTap);
styleNext=(was=>function(){ const n=MEMO.inn; MEMO.inn=0; try{ return was(); } finally { MEMO.inn=n; } })(styleNext);
/* Back asks, and stops it */
memoryKey=(was=>function(k){ if(!MEMO.on||!story) return was(k); const q=story.quit;
  if(!q){ if(isBack(k)){ story.quit={i:0}; sfxAt('menu_confirm'); } return; }
  if(isOk(k)&&!q.i){ sfxAt('menu_confirm'); memoEnd(); return; } was(k); })(memoryKey);
playMemory=(was=>function(M){ if(MEMO_PLAY[M.id]&&memoBegin(M)) return; was(M); })(playMemory);

/* ---------- the day it was ----------
   G.story.memDay: the day each memory became one (0: before this was kept, and nothing says) */
function memoDays(){ const D=G.story.memDay, first=!D; if(!G.story||openingOn()||endingOn()) return; const o=D||{}; let n=0; for(const M of MEMORIES) if(o[M.id]===undefined&&M.seen()){ const w=MEMO_WHEN[M.id]; o[M.id]=w&&w()||(first?0:G.day); n++; } if(n||first) G.story.memDay=o; }
const memoDayOf=id=>{ const w=MEMO_WHEN[id]; return w&&w()||(G.story.memDay||{})[id]||0; };
let memoT=0;
opTick=(was=>function(dt){ was.apply(this,arguments); if(MEMO.on||G.scene!=='world') return; if((memoT+=dt)>2500){ memoT=0; memoDays(); } })(opTick);
const memoDate=n=>{ const d=(G.story.dates||{})[n]; return d&&d.day||0; };
const MEMO_WHEN={way:()=>1,park:()=>1,open1:()=>1,open2:()=>1,diz1:()=>1,diz2:()=>G.story.dizFell>1?G.story.dizFell-1:0,ivy1:()=>G.story.ivyDay,ivy2:()=>G.story.ivyDay?G.story.ivyDay+2:0,well2:()=>wellS().seen,well:()=>wellS().doll>1?wellS().doll:0,
  capt:()=>shipS().captain>1?shipS().captain:0,drac1:()=>catS().lost>1?catS().lost:0,drac2:()=>catS().given>1?catS().given:0,neck:()=>{ const n=G.story.neck; return n&&n.s==='stolen'?n.day:0; },end:()=>G.story.ended,end2:()=>G.story.ended,
  mary:()=>{ const d=(G.story.once||{}).bloodymary; return d>1?d:0; },chest:()=>{ const L=memoChests().map(q=>(G.lore.chests||{})[q.id]).filter(d=>d>1); return L.length?Math.min(...L):0; }};
for(const n in DATEC) if(DATEC[n].memory) MEMO_WHEN['park_'+n.replace(/\W/g,'').toLowerCase()]=()=>memoDate(n);

/* ---------- the game as it was: how far along ---------- */
/* in her own everyday clothes, as she is in the paintings too; what she wears now is hers again after */
function memoPlain(){ G.style=null; G.look=null; for(const id in G.equip) if(id==='kaitlyn'&&G.equip[id]) delete G.equip[id].clothes; }
/* the first days: nobody but her, and nothing grown, built or bought */
function memoEarly(day){
  Object.assign(G,{day,party:['kaitlyn'],slots:null,allies:{},equip:{},style:null,look:null,gear:{},goods:{},crops:{},yard:{},gearOff:{},flute:'recorder',tree:{},hw:{n:{},roots:{}},mail:{L:[]},basket:null,fest:{},dung:{},story:{opened:true,dizzy:1,mourned:1,once:{},met:{}}});
  plots.forEach(p=>Object.assign(p,{sp:null,dead:false,deadSp:null,stage:0,growth:0,health:100})); TREE_V++; HW_V++; partySlots(); }
/* the Heartwood at a stage (0 Seed to 5 Ancient) */
function memoTree(st){ const R={}; hwRootNodes().slice(0,HW_STAGES[Math.min(st,5)][0]).forEach(x=>{ R[x.id]=1; }); G.hw={n:{},...G.hw,roots:R,planted:true,shown:st,top:st}; HW_V++; }
/* after Dizzy's fall, on that day, with whoever had come by then (each friend's own memory says when) */
function memoThen(id,def,st=2){ const d=memoDayOf(id)||def, S=G.story, had=[['ivy','ivy','ivy2'],['tiny','tiny','tiny3'],['tituba','titu','titu2'],['tex','tex','tex1']].filter(([f,k,m])=>S[k]==='joined'&&memoDayOf(m)&&memoDayOf(m)<d), once={...S.once};
  memoEarly(Math.max(3,d)); Object.assign(G.story,{dizFell:2,once}); memoTree(st); had.forEach(([f,k])=>{ G.story[k]='joined'; joinParty(f,5); }); return G.day; }
/* later on: as it is now, but that day */
function memoLate(id){ const d=memoDayOf(id); if(d) G.day=d; memoPlain(); }
function memoAt(area,x,y,dir=4){ G.area=area; G.indoors=false; G.swim=false; placeImg(area); placeExtras(area); place(x,y,dir); dungWas=DUNG[area]?area:null; exitArmed=false; }
function memoIn(x,y,dir=4){ G.area='garden'; enterHouse(); houseImg(); place(x,y,dir); }
/* the opening, at a stage of it */
function memoOpening(stage){ const acc=G.story.opAcc, had=!!(G.gear.sunnecklace||G.story.neck); memoEarly(1); G.story={once:{},met:{},opened:false,opAcc:acc===undefined?0.95:acc}; if(had&&!songWon(G.story.opAcc)) G.story.opAcc=0.95; OP.catGone=false; opClear(); opStage(stage);
  G.hw.planted=false; delete G.hw.shown; if(opIs('walk','home')) G.goods.hwseed=1; if(opIs('morning')){ G.hw.planted=true; G.hw.shown=0; G.day=2; } HW_V++; }
/* to where the story has her next, before it goes on */
const memoWalk=(path,o,then)=>playStory([opGo('K',path,o),opDone('K'),{run:then}]);

/* ---------- an evening at the park, as it went ---------- */
const memoEve=()=>MEMO.on&&DATE.on&&MEMO.eve;
dateAsk=(was=>function(n,Q,next){ const E=memoEve(); if(!E) return was.apply(this,arguments); const p=E.ans[DATE.ans.length]??2, a=Q.a.find(a=>a[0]===p)||Q.a[0]; DATE.pts+=a[0]; DATE.ans.push(a[0]); playStory([...dateSays(n,[['K',a[1]+(/[.?!"]$/.test(a[1])?"":"."),'kaitlyn-warm-smile'],...a[2]]),...next()]); })(dateAsk);
dateWhere=(was=>function(n){ const E=memoEve(); if(!E) return was.apply(this,arguments); dateStop(n,DATEC[n].stops[E.stop]?E.stop:Object.keys(DATEC[n].stops)[0]); })(dateWhere);
dateBye=(was=>function(n,how){ const E=memoEve(); if(!E) return was.apply(this,arguments); dateEnd(n,how,E.end||'hug'); })(dateBye); bellaBye=(was=>function(n){ const E=memoEve(); if(!E) return was.apply(this,arguments); bellaEnd(n,E.end||'hug'); })(bellaBye);
dateFish=(was=>function(n){ if(!memoEve()) return was.apply(this,arguments); playStory([{wait:300},{fade:'out',ms:700},{wait:500},{run:()=>{ dateDock(n,'reddrum'); story.fade=1; story.steps.splice(story.i,0,{wait:200},{fade:'in',ms:800}); story.i--; nextStep(); }}]); })(dateFish);
echoOpen=(was=>function(n,o,next){ if(!memoEve()) return was.apply(this,arguments); next(); })(echoOpen); dateRate=(was=>function(){ return memoEve()?[]:was.apply(this,arguments); })(dateRate);
/* her stars, where she put them (or the first name there is, if they weren't kept) */
starsOpen=(was=>function(st){ const E=memoEve(); if(!E) return was.apply(this,arguments); const W=DATEW.Doc, n='Doc', K=E.sky&&W.named[E.sky.n]?E.sky.n:Object.keys(W.named)[0]; if(!SKY) skyStart(); SKY.up=true; SKY.st=''; SKY.cur=null;
  playStory([{wait:1500},{run:()=>{ if(E.sky){ const L=skyLay().all; SKY.mine=E.sky.p.map(([x,y])=>skyNear(SCR_W/2+x,y,L)); starChime(SKY.mine.length); } }},{wait:2600},...dateSays(n,W.named[K]),{run:()=>{ if(SKY) SKY.up=false; }},{wait:700},...dateQ(n,W.q2[DATE.two?1:0],()=>[...dateSays(n,W.up),{fade:'out',ms:900},{run:()=>docRail(n)}])]); })(starsOpen);
/* what she said to anything else there: the first (and to Bella: thrown near, pretended, thrown far) */
const memoEveAsk=q=>q.title===DATEW.Bella.ball[0]?[0,2,1][DATE.thrown%3]:0;
function memoEvening(n){ const D=(G.story.dates||{})[n]||{}, C=DATEC[n]; return [{ask:memoEveAsk,open:true,set(){ memoLate('park_'+n.replace(/\W/g,'').toLowerCase()); MEMO.eve={ans:D.last==='lovely'&&D.ans&&D.ans.length>2?D.ans.slice():[2,2,2],stop:D.stop,end:D.end,sky:D.sky};
    G.clock=C.at+2; memoAt('bayside',880,346,6); delete G.goods[C.keep]; (G.story.dates||(G.story.dates={}))[n]={...D,st:'set',day:G.day,n:D.two?1:0,best:D.two?'nice':undefined}; },go(){ dateStart(n,0); }}]; }

const MEMO_PLAY={
  park:()=>[{cut:['opGarden'],set:()=>memoOpening('park'),go:()=>opPark()}],
  /* the garden gone wild, Dizzy, the letter, the rain, and the square */
  open1:()=>[{set:()=>memoOpening('garden'),go:()=>opGarden()},
    {join:true,go:()=>opDizzy()},
    {join:true,go:()=>memoWalk([[596,338],[616,326],[619,308],DIZ_STEPS.top],{dir:0},()=>{ opStage('letter'); opLetter(); })},
    {join:true,cut:['opFuneral'],go:()=>playStory([opGo('K',[[576,618],[500,566]],{run:true}),opNear('K',30),{run:()=>{ opStage('square'); opSquare(); }}])}],
  /* the goodbyes, the letter's end, what the song brought, and the walk home */
  open2:()=>[{cut:['opAskSong'],set:()=>memoOpening('funeral'),go:()=>opFuneral(true)},
    {cut:['opHome'],go(){ opStage('after'); opAfter(G.story.opAcc); }}],
  diz1:()=>[{cut:['opToBed'],set:()=>memoOpening('home'),go:()=>opHome()},{open:true,set:()=>memoOpening('morning'),go:()=>opMorning()}],
  diz2:()=>[{set(){ const d=Math.max(2,memoDayOf('diz2')||G.day), once=G.story.once; memoEarly(d); G.story.once={...once}; memoTree(2); joinParty('dizzy',3); G.clock=21*60; },go:firstNight}],
  /* the friends: where she was, then the paintings */
  ivy1:()=>[{open:true,set(){ memoThen('ivy1',5); G.clock=9.5*60; memoAt('garden',IVY_HURT.x-30,IVY_HURT.y-6,2); },go:()=>playStory([{wait:1300},...ivyMeets()])}],
  ivy2:()=>[{open:true,set(){ const d=memoThen('ivy2',8); Object.assign(G.story,{ivy:'recover',ivyDay:d-2}); G.clock=9*60; memoIn(IVY_RUG.x+36,IVY_RUG.y+6,6); },go:()=>playStory([{wait:1200},...ivyLetGo()])},
    {open:true,set(){ G.day++; G.clock=9.5*60; Object.assign(BL,{x:IVY_FREE.x,y:IVY_FREE.y,tx:0,ty:0,wait:1e6,moving:false}); memoAt('garden',IVY_FREE.x+30,IVY_FREE.y-8,6); },go:()=>playStory([{wait:1200},...ivyJoins()])}],
  tiny1:()=>[{open:true,set(){ memoThen('tiny1',TINY_FALL); G.clock=10*60; memoAt('mountain',TINY_EGG.x-14,TINY_EGG.y-6,2); },go:()=>playStory([{wait:1300},...tinyEggFound()])},
    ...(G.story.tiny==='egg'?[]:[{open:true,set(){ G.clock=16*60; Object.assign(G.goods,{egg:1,twig:TINY_NEED,pinestraw:TINY_NEED}); G.story.tiny='egg'; memoIn(TINY_NEST.x,TINY_NEST.y+30,0); },go:()=>playStory([{wait:1200},...tinyBuildsNest()])}])],
  tiny2:()=>[{open:true,set(){ const d=memoThen('tiny2',TINY_FALL+3); Object.assign(G.story,{tiny:'nest',tinyNest:d-1}); G.clock=8*60; memoIn(TINY_NEST.x,TINY_NEST.y+30,0); },go:()=>playStory([{wait:1200},...tinyHatches()])}],
  tiny3:()=>[{open:true,set(){ const d=memoThen('tiny3',TINY_FALL+8); Object.assign(G.story,{tiny:'baby',tinyFed:TINY_WORMS,tinyFull:d-1}); G.clock=8*60; memoIn(TINY_NEST.x,TINY_NEST.y+30,0); },go:()=>playStory([{wait:1200},...tinyJoins()])}],
  titu1:()=>[{open:true,set(){ memoThen('titu1',TITU_DAY+2); const pc=MEMO.kept.g.get('story').parkCat; if(pc) G.story.parkCat=pc; G.clock=18.6*60; memoAt('town',TITU_TOWN.x-30,TITU_TOWN.y+16,2); },go:()=>playStory([{wait:1300},...tituMeets()])}],
  titu2:()=>[{open:true,set(){ memoThen('titu2',TITU_DAY+4); Object.assign(G.story,{titu:'aloof',tituHint:MEMO.kept.g.get('story').tituHint}); G.goods.catfish=1; G.clock=18.6*60; memoAt('town',TITU_TOWN.x-30,TITU_TOWN.y+16,2); },go:()=>playStory([{wait:1300},...tituFed('catfish')])}],
  tex1:()=>[{open:true,set(){ memoThen('tex1',TEX_DAY); G.clock=10*60; const p=texIce(); memoAt('garden',p.x-34,p.y-4,2); },go:()=>playStory([{wait:1300},...texMeets()])}],
  well2:()=>[{ask:()=>0,set(){ memoLate('well2'); G.dung.well={}; G.clock=21*60; memoIn(HOUSE.wake.x,HOUSE.wake.y); },go:()=>secondNight()}],
  well:()=>[{open:true,set(){ memoLate('well'); G.dung.well={...G.dung.well,doll:undefined,shelf:0}; G.clock=25*60+50; memoAt('playroom',DOLL_AT.x-60,DOLL_AT.y+20,2); },go:()=>dollBeaten()}],
  capt:()=>[{ask:()=>0,set(){ memoLate('capt'); const S=shipS(); delete S.captain; S.open=true; delete G.gear.tricorn; delete G.gear.spyglass; G.story.mura={}; SHIP.won=null; G.clock=22*60; memoAt('quarterdeck',500,310,2); },go:()=>capRelieve()}],
  drac1:()=>[{set(){ memoLate('drac1'); memoNoDrac(); G.dung.catacombs={lit:1,first:1,down:1,stair:1,flame:1,door:1,opened:1}; G.clock=22*60; memoAt('banquet',470,420,0); },go:()=>catMeet()},
    {cut:['startWithoutKaitlyn'],set(){ catS().lost=1; },go:()=>catBite()}],
  drac2:()=>[{set(){ memoLate('drac2'); memoNoDrac(); G.dung.catacombs={lit:1,first:1,down:1,stair:1,flame:1,door:1,opened:1,lost:Math.max(1,G.day-1)}; G.goods.fivequiche=1; G.clock=22*60; memoAt('heartsdoor',312,300,0); },go:()=>quicheAtTheDoor()},
    {set(){ const S=catS(); S.quiche=S.back=S.collector=1; },go:()=>catAfter()}],
  neck:()=>[{set(){ memoLate('neck'); G.gear.sunnecklace=1; (G.equip.kaitlyn||(G.equip.kaitlyn={})).acc1='sunnecklace'; G.story.neck={s:'given',day:G.day}; delete G.story.ended; G.clock=22*60; memoIn(230,262,6); },go:()=>neckNight()}],
  /* the Nest, and what was said at the bottom of it */
  end:()=>[{open:true,cut:['deepDown'],set(){ memoLate('end'); memoUnended(); delete rootS().met; G.clock=10*60; memoAt('nest',650,392,0); },go:()=>nestMeet()},
    {cut:['endDawn'],set:memoUnended,go:()=>endingStart('roots')}],
  end2:()=>[{set(){ memoLate('end2'); memoUnended(); },go:()=>endingStart('dawn')}],
  hoa:()=>[{open:true,set(){ memoLate('hoa'); Object.assign(G.story,{hoa:'inspect',hoaDay:G.day-3,hoaBeat:beatN('hoa'),hoaSaw:G.day}); G.clock=10*60; Object.assign(HOA,{x:HOA_SPOTS[0][0],y:HOA_SPOTS[0][1],i:0,off:null,gone:false,moving:false}); memoAt('garden',HOA.x+34,HOA.y+4,6); },go:()=>hoaBeaten()}],
  bf:()=>[{open:true,set(){ memoLate('bf'); G.story.bf={...G.story.bf,beat:0,hide:undefined,met:1}; G.clock=14*60; G.lore.beat={...G.lore.beat,bigfoot:Math.max(1,beatN('bigfoot'))}; memoAt('den',366,372,0); },go:()=>bfSettle()}],
  /* (the first of those chests she came to) */
  chest:()=>{ const d=MEMO_WHEN.chest(), q=memoChests().find(c=>(G.lore.chests||{})[c.id]===d)||memoChests()[0]; return [{open:true,set(){ memoLate('chest'); delete G.story.tituKey; delete (G.lore.chests||{})[q.id]; G.clock=11*60; if(!G.party.includes('tituba')) G.party=['kaitlyn','tituba']; G.slots=null; partySlots(); memoAt(q.area,q.x,q.y+14,0); },go:()=>titubaChest(q)}]; },
  mary:()=>[{open:true,set(){ memoLate('mary'); delete G.story.once.bloodymary; G.clock=21*60+20; memoAt('bar',250,420,0); },go:()=>bloodyMary()}]
};
const memoChests=()=>CHESTS.filter(c=>c.need==='tituba');
const memoNoDrac=()=>{ delete G.allies.dracula; G.party=G.party.filter(x=>x!=='dracula'); G.slots=null; partySlots(); };
function memoUnended(){ delete G.story.ended; if(!G.story.dizzy) G.story.dizzy=1; if(G.story.neck&&G.story.neck.s==='back') G.story.neck={s:'stolen',day:G.day,by:[]}; if(rootS().won) delete rootS().won; }
for(const n in DATEC) if(DATEC[n].memory) MEMO_PLAY['park_'+n.replace(/\W/g,'').toLowerCase()]=()=>memoEvening(n);

/* ---------- and some that weren't kept before ---------- */
{ const at=(id,...L)=>MEMORIES.splice(MEMORIES.findIndex(m=>m.id===id),0,...L), done=()=>G.story.opened===true&&!!G.story.mourned, lines=(W,...ks)=>ks.flatMap(k=>[].concat(W[k]).flat(3).filter(s=>s&&s.say&&s.text));
  at('open1',{id:'park',name:"Too Fast for Me",about:"Off the boat, and straight after a stranger",bg:'mem_bay',seen:()=>done()&&!!G.story.parkCat,steps:()=>lines(OPW,'park','cat','chase','catGone','quiet')});
  at('well',{id:'well2',name:"Play With Me",about:"A voice in the night, and a hole at the end of a lane",bg:'mem_well',seen:()=>!!wellS().seen,steps:()=>lines(WELLW,'noise','gate','hoa','where','gone','said','lid')});
  at('well2',{id:'hoa',name:"The Inspection",about:"The HOA President, his ruler, and the garden that passed",seen:()=>G.story.hoa==='done',steps:()=>[...SAPW.beaten,...[].concat(SAPW.gone)].filter(s=>s&&s.say)},
    {id:'chest',name:"The Key",about:"A locked chest, and where the key had been",seen:()=>G.story.tituKey>0,steps:()=>[TITUCW.thanks,TITUCW.key,TITUCW.damp].map(text=>({say:'kaitlyn',text}))});
  at('capt',{id:'mary',name:"Last Orders",about:"Raisin Hell, and the whole room gone quiet",seen:()=>!!(G.story.once||{}).bloodymary,steps:()=>[{say:'npc',who:FOLK_BY_NAME.Phil.obj,text:EURW.phil}]},
    {id:'bf',name:"His Good Side",about:"Somebody very big, woken up in his own home",seen:()=>!!(G.story.bf&&G.story.bf.beat),steps:()=>[...BIGW.beaten,...BIGW.after]});
  MEMORIES.splice(MEMORIES.findIndex(m=>m.id==='end')+1,0,{id:'end2',name:"The Morning After",about:"Sunrise in the garden, and everyone in it",bg:'mem_garden',seen:()=>!!G.story.ended,steps:()=>lines(ENDW,'light','fell','dizzy','town')}); }

/* ---------- the album ----------
   Lore > Memories as photographs (ALBUM_ART, from tools/build_album.py: a small picture of each), ALB().n across, each with its name
   under it, and the one picked told at the foot with the day it was. One she hasn't had yet is an empty place in the album, unnamed.
   sys.idx is which, sys.top the line at the top, as the other lists have them. */
let ALBUM_IM=null;
/* (an evening's painting of a kiss only if it ended in one) */
const albumPic=M=>{ if(M.id.startsWith('park_')&&ALBUM_ART.ids.includes(M.id+'_hug')){ const n=Object.keys(DATEC).find(n=>'park_'+n.replace(/\W/g,'').toLowerCase()===M.id), D=n&&(G.story.dates||{})[n]; if(!D||D.end!=='kiss') return M.id+'_hug'; } return M.id; };
const albumIm=()=>ALBUM_IM||(ALBUM_IM=fetchImg('assets/menus/album.webp')), albumPage=()=>sysTab()==='Lore'&&sys.lore==='memories'&&!sys.loreSel;
/* the photographs' measurements: n across, each w by h with its picture pw by ph, lines every rh, fit of them showing */
function ALB(){ const P=sysPage(), n=WIDE?3:2, gx=8, gy=6, w=(P.w-20-gx*(n-1))/n, y0=P.y+pageRowsY()-10, room=P.h-pageRowsY()+10-footH()-8, strip=WIDE?20:19, ideal=(w-8)*9/16+4+strip+gy, fit=Math.max(1,Math.round(room/ideal)), rh=Math.floor(room/fit*10)/10, h=rh-gy;
  return {P,n,gx,gy,w,h,rh,fit,y0,x0:P.x+10,strip,pw:w-8,ph:h-4-strip,room}; }
const albumAt=(L,i)=>({x:L.x0+(i%L.n)*(L.w+L.gx),y:L.y0+(Math.floor(i/L.n)-sys.vtop)*L.rh});
function albumSee(i){ const L=ALB(), r=Math.floor(i/L.n); if(r<sys.top) sys.top=r; if(r>=sys.top+L.fit) sys.top=r-L.fit+1; sys.top=clamp(sys.top,0,Math.max(0,Math.ceil(MEMORIES.length/L.n)-L.fit)); }
function drawAlbum(){ const L=ALB(), A=typeof ALBUM_ART!=='undefined'?ALBUM_ART:null, im=albumIm(), on=sys.focus==='list';
  MEMORIES.forEach((M,i)=>{ const c=albumAt(L,i); if(c.y+L.h<L.y0-4||c.y>L.y0+L.room+4) return; const sel=on&&i===sys.idx, x=c.x, y=c.y;
    if(!M.seen()){ b.fillStyle='rgba(8,12,38,.38)'; b.beginPath(); b.roundRect(x+1,y+1,L.w-2,L.h-2,4); b.fill(); b.strokeStyle=sel?'#ffd24a':'rgba(200,212,255,.22)'; b.lineWidth=sel?2:1; b.stroke();
      b.strokeStyle='rgba(200,212,255,.34)'; b.lineWidth=1.6; for(const [cx,cy,a,d] of [[x+7,y+7,1,1],[x+L.w-7,y+7,-1,1],[x+7,y+L.h-7,1,-1],[x+L.w-7,y+L.h-7,-1,-1]]){ b.beginPath(); b.moveTo(cx+a*9,cy); b.lineTo(cx,cy); b.lineTo(cx,cy+d*9); b.stroke(); } return; }      /* (an empty place: the corners that'll hold one) */
    b.fillStyle='rgba(0,0,10,.35)'; b.beginPath(); b.roundRect(x+1.5,y+2.5,L.w,L.h,3); b.fill();
    b.fillStyle=sel?'#fffdf4':'#efe9da'; b.beginPath(); b.roundRect(x,y,L.w,L.h,3); b.fill();
    b.fillStyle='#2a3160'; b.fillRect(x+4,y+4,L.pw,L.ph);
    const k=A?A.ids.indexOf(albumPic(M)):-1; if(k>=0&&im.complete&&im.naturalWidth){ const sx=(k%A.n)*A.w, sy=Math.floor(k/A.n)*A.h, ar=L.pw/L.ph, sh=Math.min(A.h,A.w/ar), sw=sh*ar; b.save(); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; if(on&&!sel) b.globalAlpha=0.88;
      b.drawImage(im,sx+(A.w-sw)/2+0.5,sy+(A.h-sh)/2+0.5,sw-1,sh-1,x+4,y+4,L.pw,L.ph); b.restore(); }
    if(sel){ b.strokeStyle='#ffd24a'; b.lineWidth=2.5; b.beginPath(); b.roundRect(x-0.5,y-0.5,L.w+1,L.h+1,4); b.stroke(); } }); }
function drawAlbumWords(){ const L=ALB(); MEMORIES.forEach((M,i)=>{ const c=albumAt(L,i); if(c.y+L.h<L.y0-4||c.y>L.y0+L.room+4||!M.seen()) return; const [u,s]=fitText(M.name,L.w-10,WIDE?17:16,true); T(u,c.x+L.w/2,c.y+L.h-L.strip/2+(WIDE?4.5:5),s,'#3a2c22','center',true); }); }
/* the day at the foot: "Spring 7", and the year after the first */
function albumDay(M){ const d=memoDayOf(M.id); if(!(d>0)||M.way&&!G.story.opened) return ""; const k=G.day; G.day=d; try{ const y=Math.floor((d-1)/(DAYS_PER_SEASON*4))+1; return SEASON_NAME[season()]+" "+dayOfSeason()+(y>1?", year "+y:""); } finally { G.day=k; } }
/* whether there's more of it up or down, and the day of the one picked */
function albumMore(){ const L=ALB(), P=L.P, n=Math.ceil(MEMORIES.length/L.n), x=P.x+P.w-16-TW("◀ back",15), M=sys.focus==='list'&&MEMORIES[sys.idx];
  TS("▼",x-8,P.y+26,14,sys.top+L.fit<n?'#ffe08a':'#4a5590','right'); TS("▲",x-24,P.y+26,14,sys.top>0?'#ffe08a':'#4a5590','right');
  if(M&&M.seen()){ const d=albumDay(M); if(d) TS(d,P.x+P.w-16,P.y+P.h-footH()-4+22,15,'#ffe08a','right',true); } }
sysSee=(was=>function(i){ if(albumPage()){ albumSee(i); return; } was(i); })(sysSee);
/* up and down a line, staying in the column, and round from the end; a page at a time; side to side along them all */
const albumGo=i=>{ sys.idx=clamp(i,0,MEMORIES.length-1); albumSee(sys.idx); };
sysStep=(was=>function(d){ if(!albumPage()) return was(d); const n=ALB().n, N=MEMORIES.length, c=sys.idx%n, r=Math.floor(sys.idx/n)+d, R=Math.ceil(N/n); albumGo(r<0?(R-1)*n+c:r>=R?c:r*n+c); })(sysStep);
sysPageBy=(was=>function(d){ if(!albumPage()) return was(d); const L=ALB(), R=Math.ceil(MEMORIES.length/L.n), r=Math.floor(sys.idx/L.n); sys.top=clamp(sys.top+d*L.fit,0,Math.max(0,R-L.fit)); albumGo(clamp(r+d*L.fit,0,R-1)*L.n+sys.idx%L.n); })(sysPageBy);
const albumBusy=()=>sys.pick||sys.ask||sys.slotPick||sys.pack||sys.share;
sysKey=(was=>function(k){ if(albumPage()&&sys.focus==='list'&&!albumBusy()&&(isLeft(k)||isRight(k))){ albumGo((sys.idx+(isLeft(k)?-1:1)+MEMORIES.length)%MEMORIES.length); return; } return was(k); })(sysKey);
sysTouch=(was=>function(x,y){ if(albumPage()&&sys.focus==='list'&&!albumBusy()){ const L=ALB(); if(x>L.P.x&&x<L.P.x+L.P.w&&y>L.y0-3&&y<L.y0+L.room+3){ const c=Math.floor((x-L.x0)/(L.w+L.gx)), r=Math.floor((y-L.y0)/L.rh+sys.vtop), i=r*L.n+c;
    if(c>=0&&c<L.n&&i>=0&&i<MEMORIES.length){ if(sys.idx===i) sysActivate(i); else albumGo(i); } return; } } return was(x,y); })(sysTouch);
