/* ================================================================
   PANAMA JR. FIGHTS (Dec 23, 2026; the user's idea and their pick, both of these; the plan: the end of drafts/new-pests-draft.md)
   PANAMA JR. (panjr), three sparring matches, asked for at his father's cart ("Panama Jr." among the things to do there, once she's met him):
     1 from Lv.JR_READY (he's at least JR_LV[n] himself: Jan 1, 2027, as they're in their 20s or 30s by the time they meet him), 2 once the Heartwood's Young, 3 once it's Great; one a day at most. What he's like in each: JR_AS (PESTS.panjr reads the
     match being fought, B.jr.n, or the best she's had: its hp, atk, acts and skills are getters). It's sparring: whoever's hurt, down or out of MP is
     as they were before it (B.jr.snap), won, lost or walked away from, and no coins are lost. Prizes: JR_PRIZE.
   PANAMA JR. JR. (panjrjr), the same but smaller: this game's liquid metal. On the map wherever Bingbong is, one time in eight instead of him
     (JRJR_P, 60-new-pests.js); he runs quicker and for longer than Bingbong (shyAs), but not as quick as she runs. Worth a level and a half (it was three till Jan 1, 2027).
   Neither of them ever speaks. What they are is never explained. Every word: JRW, and PESTS' own; all first drafts, to edit.
   Saved: G.story.jr {won: matches won, day: the last day they sparred}, G.story.jrjr (she's fought the little one).
   Their pictures are AutoSprite's, animated from the user's pick of design (Dec 24; enemies/panama jr/); the little one uses his.
   (Dec 24: all three made harder, the user having crushed him at Lv.44 on Extreme: a focused Tituba's Zoomies into two Catastrophes did half his HP
   in a turn.)
   New to PESTS: slips (once Bound has cost it a turn it can't be Bound again for that many rounds), takes (the only troubles that work on it) and shrugs (what pops up for the rest), hello (its moment as a fight starts), cheer ([words,
   colour, dark] in VICTORY!'s place), shyAs, level: a number, how many levels it's worth; to a move: once (used once, under that share of its HP), kind 'express'.
   ?alltest: jrTest(1|2|3) in the console starts a match, jrTest('jr') finds the little one at the cove; ?alltest&pest=panjrjr has him in the garden.
   ================================================================ */
const JR_READY=20, JR_BASE=12, JR_LV=[0,24,34,45], JR_AS=[null,
  {hp:1100, atk:115,acts:1,  moves:["Tiny Kick","Pit Toss","Low Bow"]},
  {hp:1800,atk:50, acts:2,  moves:["Tiny Kick","Pit Toss","Crown Spin","Low Bow"]},
  {hp:2750,atk:48, acts:2, fury:3, moves:["Tiny Kick","Pit Toss","Crown Spin","Sugar Rush","Pineapple Express"]}];
const jrStory=()=>G.story.jr||(G.story.jr={won:0,day:0});
let JR_NEXT=null, JR_LIVE=null;               /* (the match asked for, till its fight is set up; the one being set up) */
const jrNo=()=>JR_LIVE?JR_LIVE.n:B&&B.jr?B.jr.n:clamp((G&&G.story&&G.story.jr&&G.story.jr.won)||0,1,3), jrAs=()=>JR_AS[jrNo()];
const JR_MOVES=[
  {name:"Tiny Kick",kind:'hit',pow:1.1,w:3,fx:'bash',atk:'attack'},
  {name:"Pit Toss",kind:'multi',pow:0.45,hits:3,w:2,fx:'ball',atk:'attack'},
  {name:"Crown Spin",kind:'all',pow:0.75,w:2,fx:'claw',atk:'attack2',ms:1150},
  {name:"Low Bow",kind:'guard',w:1,fx:'shell',say:"Panama Jr. bows, very low, and doesn't take his eyes off you."},
  {name:"Sugar Rush",kind:'charge',w:1.2,fx:'fade',say:"Panama Jr. is vibrating. He's powering up!"},
  {name:"Pineapple Express",kind:'express',pow:9,w:5,once:0.6,fx:'bash',atk:'attack2',ms:1250}];
PESTS.panjr={name:"Panama Jr.",proper:true, get hp(){ return jrAs().hp; },get atk(){ return jrAs().atk; },get acts(){ return jrAs().acts; },get furyActs(){ return jrAs().fury||0; },
  def:9,agi:15,xp:1700,coin:0,min:1,col:'#f0b830',lv:JR_BASE,lvs:[JR_LV[1],JR_LV[3]+5],where:'',boss:true,few:true,canFlee:0.95,takes:['bound'],slips:2,shrugs:"He's a pineapple.",hello:'panjr_hello',
  intro:"Panama Jr. climbs down off the cart.",noFlee:"",outro:"",about:"Forty rings, one smile, and no known weaknesses. He watches the shop at night.",
  get skills(){ const L=jrAs().moves; return JR_MOVES.filter(s=>L.includes(s.name)); }};
PESTS.panjrjr={name:"Panama Jr. Jr.",proper:true, hp:20,atk:22,def:4,agi:66,xp:1,coin:4,min:1,col:'#f0b830',lv:31,where:'any',tiny:true,runs:[0.5,0.65],level:1.5,shy:true,dodge:0.45,noChamp:true,size:0.78,hello:'panjr_hello',
  shyAs:{sees:185,safe:320,pace:1.82,puff:8000,rest:1800}, cheer:["JR. JR.!",'#ffc21e','#3a2204'],
  about:"The same smile, but further down. He has somewhere to be.",skills:[
    {name:"Tinier Kick",kind:'hit',pow:0.5,w:2,fx:'bash',atk:'attack'},
    {name:"Wave",kind:'guard',w:2,fx:'fade',say:"Panama Jr. Jr. waves at everybody. Nothing happens."},
    {name:"Spin",kind:'guard',w:2,fx:'shell',atk:'attack2',ms:1150,say:"Panama Jr. Jr. goes round and round. Nothing happens."}]};
Object.assign(PEST_DROPS,{panjrjr:['goldshaving','leafcrown']});
Object.assign(GOODS,{
  goldshaving:{name:"Golden Shaving",value:650,kind:'drop',col:'#f0b830',flavor:"Curled, light, and warm. Somebody took this off somebody very carefully."},
  leafcrown:  {name:"Little Leaf Crown",value:1200,kind:'drop',col:'#5aa040',flavor:"It fits you. It shouldn't."},
});
Object.assign(EQUIP,{
  whittledcharm:{name:"Whittled Charm",slot:'acc',desc:"Panama made it out of what was left over. It's smiling. +5 to everything.",own:()=>!!G.gear.whittledcharm,stats:{str:5,int:5,def:5,agi:5,luk:5}},
  pineapplebelt:{name:"Pineapple Belt",slot:'acc',desc:"The champion's. There has only ever been one champion. Kicks and plain attacks hit 35% harder, and its owner is first to move in a fight.",own:()=>!!G.gear.pineapplebelt,perks:{kick:0.35,fang:0.35,firstOnce:1}},
  leafcrown:    {name:"Little Leaf Crown",slot:'acc',desc:"Six little leaves, still green. A 20% chance to dodge.",own:()=>!!G.gear.leafcrown,perks:{dodge:0.2}},
});
Object.assign(ENEMY_FPS_OF,{panjr:{walk:26},panjrjr:{walk:32}});          /* (his walk is two hops, 22 frames) */
/* how he stands ready: on guard, swaying; then his palm turns up and his fingers curl in, twice, and he's on guard again (the user, Dec 24:
   the sheet's own order didn't read as beckoning). Frames of the built sheet: look at them again if it's rebuilt */
const JR_BECKON=[0,0,1,2,2,1,0,0,22,21,21,22,0,0,12,13,14,15,16,17,7,7,17,16,15,16,17,7,7,17,16,15,14,13,12,11];
{ const S=ENEMY_ANIM.panjr.stance; if(S.f.length===23) S.f=JR_BECKON.map(i=>S.f[i]); }
ENEMY_ANIM.panjrjr=ENEMY_ANIM.panjr; ENEMY_ART.panjrjr=ENEMY_ART.panjr;

/* ---------- the matches ---------- */
const JR_PRIZE=[null,{gear:'whittledcharm'},{coins:2000},{gear:'pineapplebelt'}], JR_HEART=10;      /* (and JR_HEART points with Panama for the second) */
const JRW=(()=>{ const K=(text,f)=>({say:'kaitlyn',text,face:'kaitlyn-'+f}), P=(text,face)=>({text,...(face?{face:'panama-'+face}:{})}); return {
  opt:"Panama Jr.", title:"Fight Panama Jr.?", subs:["He's smiling.","He's still smiling.","He hasn't stopped smiling."], yes:"Fight him", no:"Not today",
  early:[P("He would like to fight you, someday.",'warning'),K("...Him?",'questioning'),"When you are ready. Eat. Sleep. Get stronger.","He'll wait. He's very good at it."],
  wait:["He says not yet.",K("He didn't say anything.",'side-eye'),"He says when the big tree in your garden is bigger. He can see it from here.",K("You can't see it from here.",'questioning'),"I can't."],
  rest:["He already fought today. He's resting.",K("How can you tell?",'questioning'),"Look at him."],
  ask:[null,
    [P("My son would like to fight you."),K("...The pineapple.",'questioning'),P("Please. He's right there.",'warning'),"He would like to fight you. I would not advise you do this."],
    ["He's been practicing.",K("I didn't see him move.",'concerned'),"Nobody does."],
    [P("This is the last one. He told me.",'warning'),K("What did he say?",'questioning'),"Nothing. For a long time.","Tell your friends to stretch."]],
  go:[K("All right, Panama Jr. Show me what you've got.",'determined')], none:["He understands. He'll be on the cart."],
  won:[null,
    [K("...I think I just got beat up by a fruit.",'amazed'),"You won.",K("I know! I'm as surprised as anybody!",'grin'),"He says you drop your left side. He says it with love."],
    [K("He's so much FASTER!",'amazed'),"One ring since spring.","He never lost two. He wants you to have this. It's from the dominoes.",K("...Some of these were yours, weren't they?",'side-eye'),"Forty."],
    ["...","He bowed.",K("Is that good?",'questioning'),P("He never bowed to me."),"This belt, he won it a long time ago. Don't ask where. Don't ask who.",K("I'll take good care of it, Panama Jr.",'warm-smile'),"He knows."]],
  lost:["It's okay. Everybody loses to him the first time.",K("How many people have there BEEN?",'amazed'),"He says you drop your left side."],
  fled:["He understands.",K("I just need a minute!",'concerned'),"He has a lot of those."],
  /* on the cart after that, and the little one */
  after:[
    {t:["He hasn't moved since you beat him.",K("Did I hurt him?",'concerned'),"No. He's proud."],if:()=>jrStory().won>=3,w:2},
    {t:["A man came to fight him this week. Big man. He wanted the belt.","I said, a girl has it. She lives by the big tree.",K("Panama!",'amazed'),"He looked at my son a little, and then he went home."],if:()=>jrStory().won>=3},
    {t:[K("I met your grandson!",'grin'),P("I don't have a grandson.",'warning'),K("Little? Pineapple? Runs away?",'questioning'),"...","He didn't tell me.",K("(They're both looking at Panama Jr. He's still smiling.)",'side-eye')],once:'panjrjr',now:true,if:()=>!!G.story.jrjr&&PANW.jr()&&!!panCart()},
    {t:["If you see the little one, tell him he can visit.","His abuelo made a chair for him. Es muy pequeno."],if:()=>!!(G.story.once&&G.story.once.panjrjr),w:2}]}; })();
{ const L=PANW.lines; PANW.lines=function(){ return L.call(PANW).concat(JRW.after); }; }
const jrDue=()=>{ const n=jrStory().won+1; return n>3?0:n; };
/* why there's no match just now, as what Panama says; null: there can be */
const jrWhyNot=()=>{ const n=jrDue(), S=jrStory(), st=typeof heartwoodStage==='function'?heartwoodStage():9; return partyLevel()<JR_READY?JRW.early:n>=2&&!GATES_OFF&&st<n+1?JRW.wait:S.day===G.day&&!ALL_TEST?JRW.rest:null; };
const jrLevel=n=>Math.max(JR_LV[n],Math.round(partyLevel())+(n>1?2:1));
function jrAsk(who){ const n=jrDue(), no=jrWhyNot(), lines=L=>L.map(t=>typeof t==='string'?{say:'npc',who,text:t}:t.say||t.run?t:{say:'npc',who,...t}); if(!n) return;
  talkingWith=who.name; if(no){ playStory(lines(no)); return; }
  enemySheet('panjr'); playStory(lines(JRW.ask[n]).concat([{run:()=>askFolk(who,{title:JRW.title,sub:JRW.subs[n-1],none:JRW.none,answers:[{name:JRW.yes,say:JRW.go.concat([{run:()=>jrFight(n)}])},{name:JRW.no,say:JRW.none}]})}])); }
function jrFight(n,lv){ lv=lv||jrLevel(n); const S=jrStory(), P=G.player; G.scene='world'; JR_NEXT={n,day:G.day,snap:Object.fromEntries(G.party.map(id=>[id,[member(id).hp,member(id).mp]]))};
  enterBattle({species:'panjr',lv,x:P.x,y:P.y,hp:1}); if(G.scene==='world') JR_NEXT=null; }          /* (she won't fight in her Sunday dress) */
{ const start=startBattle; startBattle=function(pest,...a){ const J=pest&&pest.species==='panjr'&&JR_NEXT; if(pest&&pest.species==='panjr') JR_NEXT=null;
    if(pest&&pest.species==='panjrjr') G.story.jrjr=G.story.jrjr||G.day;
    if(J){ JR_LIVE=J; try{ const r=start(pest,...a); if(B) B.jr=J; return r; } finally { JR_LIVE=null; } }
    return start(pest,...a); };
  const end=endBattle; endBattle=function(){ const J=B&&B.jr; if(!J) return end(); const over=B.over, n=J.n, S=jrStory(); S.day=J.day;
    for(const id in J.snap){ const M=member(id); if(M){ M.hp=Math.max(M.hp,J.snap[id][0]); M.mp=Math.max(M.mp,J.snap[id][1]); } }
    if(over==='win'){ S.won=Math.max(S.won,n); end(); } else { B=null; releaseSheets(); G.scene='world'; setMusic(areaMusic()); }
    jrAfter(over,n); }; }
function jrAfter(over,n){ const who=FOLK_BY_NAME.Panama.obj, L=over==='win'?JRW.won[n]:over==='lose'?JRW.lost:JRW.fled, z=JR_PRIZE[n];
  const S=L.map(t=>typeof t==='string'?{say:'npc',who,text:t}:t.say?t:{say:'npc',who,...t});
  if(over==='win'){ const at=n===1?S.length:n===2?S.length-2:S.length-2, name=z.coins?z.coins.toLocaleString()+" coins":"the "+EQUIP[z.gear].name;
    S.splice(at,0,{run:()=>{ if(z.coins) G.coins+=z.coins; else G.gear[z.gear]=1; if(n===2) befriend('Panama',JR_HEART); }},{popup:"Got "+name+"!",item:z}); }
  talkingWith='Panama'; playStory([{wait:350}].concat(S,[{run:()=>autoSave()}])); }
{ const opts=folkOptions; folkOptions=function(who){ const L=opts(who); if(who.name==='Panama'&&PANW.jr()&&panCart()&&jrDue()) L.push({id:'jr',name:JRW.opt,mark:!jrWhyNot(),run:()=>jrAsk(who)}); return L; }; }
/* to try them */
function jrTest(n){ if(!ALL_TEST&&!PARTY_TEST) return "Open the game with ?alltest first."; story=null; ask=null; G.scene='world'; G.indoors=false;
  if(n==='jr'){ G.area='cove'; placeImg('cove'); place(330,430,0); const L=roamList(); L.length=0; const p={species:'panjrjr',lv:pestLevel(areaPool()[0]),x:530,y:400,hp:20,roam:null,born:G.t,waits:[330,430]}; L.push(p);
    /* (once the cove's walls are in: off them, both of them, should they ever change) */
    const open=o=>{ for(let r=0;r<400&&placeSolid(o.x,o.y+9,true);r+=6){ const x=o.x, y=o.y; for(let a=0;a<16;a++){ const X=x+r*Math.cos(a*Math.PI/8), Y=y+r*Math.sin(a*Math.PI/8); if(!placeSolid(X,Y+9,true)&&!placeSolid(X+12,Y+9,true)&&!placeSolid(X-12,Y+9,true)){ o.x=X; o.y=Y; break; } } } };
    const wait=setInterval(()=>{ if(G.area!=='cove') return clearInterval(wait); if(!placeCol('cove')) return; clearInterval(wait); open(G.player); open(p); p.waits=[G.player.x,G.player.y]; },60); return "He's over there, to the right. He waits till you move."; }
  n=n||jrDue()||1; const S=jrStory(); S.won=n-1; S.day=0; (G.story.once||(G.story.once={})).panjr=1; panamaAt('beach'); jrFight(n); return "Match "+n; }
