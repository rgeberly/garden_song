/* ================================================================
   THE VILLAGE TOUR (Dec 20, 2026; the user's idea): the first time Kaitlyn's in the village with Dizzy along, Dizzy shows her
   round it, on Grandma's old daily round. Dizzy did Sunshine's shopping, basket in her teeth and the list in the basket, so
   everyone on the way knows her, and that's how Kaitlyn meets them (metFolk). It sets up the time she leads, when they all help
   her out (drafts/story-bible.md, "Without Kaitlyn").
   How it goes: Dizzy walks ahead to the next stop at her own old pace, waiting whenever Kaitlyn falls behind and woofing for
   her; at each stop its person greets them (out of their door for the shops: Dizzy scratches at it). Kaitlyn is the player's
   to move the whole time. Going indoors or out of the village stops it where it was; it carries on the next time she's in
   the village before 6 PM (G.story.tour: the stop it's at, 'done', or 'no'). It's offered from 8 AM to half past four, and
   can be turned down for good ("I know my way around") by someone who's played before; closing the question asks again
   another day (G.story.tourAsk).
   Every word in it is in TOURW, to edit. All of it is a first draft of mine (the user's to check), but for Lil's first two
   lines, which are the opening's own (OPW.again).
   The stops are TOUR_STOPS (village px, feet): who, where they stand (at) or the door they come out of, where Dizzy waits
   (dz) and the way she walks there (leg), clear of the walls in every season.
   To try it: ?alltest&tour in the address (no console needed, so on a phone too; &tour=4 from the fifth stop), or ?alltest,
   then tourTest() in the console (tourTest(4)).
   ================================================================ */
const TP=(name,text)=>({say:'npc',who:FOLK_BY_NAME[name].obj,text});
const TWOOF={run:()=>dizzyVoice('woof')}, TWHINE={run:()=>dizzyVoice('whine')};
const TOURW={
  /* she's just come into the village */
  start:[TWOOF,{wait:500},K('questioning',"Where to, girl?"),TWOOF,{wait:400},K('questioning',"...You want to show me something?")],
  askTitle:"Dizzy", ask:"Dizzy keeps looking back at you.", yes:"Follow her", no:"I know my way around",
  declined:[K('warm-smile',"I remember the way, girl. You take it easy.")],
  /* carrying on, another time */
  resume:[TWOOF,{wait:400},K('warm-smile',"Okay, okay. Where were we?")],
  stops:{
    'Lil':[TP('Lil',OPW.again.Lil[0]),TP('Lil',OPW.again.Lil[1]),
      BELLA_SAYS("*sniffs Dizzy all over, very seriously, then sneezes*"),
      TP('Lil',"No basket today, Diz? Look at you. Off the clock."),
      K('questioning',"Basket?"),
      TP('Lil',"She did your grandma's shopping, this last year. Basket in her teeth, list in the basket. Every shop in town knew the drill."),
      TP('Lil',"Go on, then. She knows the round better than any of us.")],
    "Cap'n":[TP("Cap'n","Well, if it ain't the courier! Tuesday already?"),
      TP("Cap'n","Oh. Hey, googan. Cap'n Dolph. I was the one in flip-flops. Rods, reels, bait, chum. Don't ask what's in the chum."),
      TP("Cap'n","Your grandma'd send this one down every Tuesday. I'd put the fish in her basket, and a fish head on top for the courier."),
      K('grin',"She got paid in fish heads?"),
      TP("Cap'n","Best-paid courier on the Gulf. Aight, Dizzy. Next Tuesday.")],
    'Phil':[TP('Phil',"We don't open till six, friend. ...Oh. Hey, Dizzy."),
      TP('Phil',"Phil. I keep the bar at the Tipsy Toad. From six, anyway. The rest of the day I just look in shops."),
      TP('Phil',"Your grandma looked in most evenings, on her way home. Dizzy'd go straight to her water bowl. It's still under the bar."),
      K('warm-smile',"You kept her bowl?"),
      TP('Phil',"Course I did. She's a regular.")],
    'Ginger':[TP('Ginger',"Oh! Hello. Hello, Dizzy."),
      TP('Ginger',"I'm Ginger. The music shop's mine. Lessons too: piano, violin, flute. ...You're the one with the music degree. She told me. She told everyone."),
      TP('Ginger',"Dizzy always waited right there on the step. Your grandma never bought any sheet music. She'd look through all of it, and hum, and buy one pencil."),
      K('warm-smile',"That sounds like her."),
      TP('Ginger',"There's a music stand inside, if you ever want somewhere to practice. Nobody will listen. I mean... I won't listen. Unless you want me to.")],
    'Chason':[TP('Chason',"DIZZY! There's my girl!"),
      TP('Chason',"Sorry, sis. Chason. Big Bro's Bistro. Breakfast, lunch, protein. You're hungry, I've got you."),
      TP('Chason',"Sundays your grandma saved a sausage end for this one. I'd cut it in four. She's got no back teeth."),
      TWOOF,{wait:500},
      K('grin',"...Do you still have sausage ends?"),
      TP('Chason',"Do I still have sausage ends. Sis.")],
    'Scooter':[TP('Scooter',"Ayyy, Dizzy! My number one fan!"),
      TP('Scooter',"Scooter, darlin'. I'm the music round here, when it ain't rainin'. Tips welcome. Requests extra."),
      TP('Scooter',"MeeMaw used to sit on the fountain's edge and listen. And this one'd lie right on my case, so nobody could put any money in it."),
      K('grin',"So she was your manager."),
      TP('Scooter',"Still is. Ain't paid her, neither.")],
    'Gerald':[TP('Gerald',"Well. Dizzy."),
      TP('Gerald',"(He crouches down, slowly, and scratches behind her ears. For a while he doesn't say anything.)"),
      TP('Gerald',"Gerald. Gerald Baker. Seeds, saplings, whatever'll grow, and I'll buy what you grow, too. Your grandma's list always ended here."),
      TP('Gerald',"Half of what she sent for, she didn't need. I think she just wanted this one to have the walk."),
      K('warm-smile',"Thank you, Gerald.")],
    board:[TWOOF,{wait:500},K('questioning',"The notice board?"),
      K('warm-smile',"Grandma took one down every day. Said it was on her way."),
      K('determined',"...Okay. Let's see what they need.")]},
  /* and the end of it: she lies down by the board for a rest, till Kaitlyn's gone */
  end:[K('warm-smile',"Thanks for the tour, Dizzy. Good girl.")],
  rest:"Dizzy lies down for a rest.",
};
const TOUR_STOPS=[
  {who:'Lil',     at:[633,415],dir:6, dz:[596,438], leg:[[518,514],[554,478],[596,438]]},
  {who:"Cap'n",   door:[497,305],     dz:[512,336], leg:[[570,392],[540,360],[512,336]]},
  {who:'Phil',    door:[425,199],     dz:[438,238], leg:[[478,320],[426,302],[438,238]]},
  {who:'Ginger',  door:[287,274],     dz:[302,306], leg:[[418,268],[334,290],[302,306]]},
  {who:'Chason',  door:[160,306],     dz:[198,324], leg:[[266,318],[230,330],[198,324]]},
  {who:'Scooter', at:[360,467],dir:6, dz:[326,484], leg:[[190,318],[266,386],[278,426],[326,484]]},
  {who:'Gerald',  at:[236,548],dir:2, dz:[262,528], leg:[[262,500],[262,528]]},         /* (up the path from his stand to meet them: down at it, the talk box would hide them) */
  {board:true,                        dz:[336,578], leg:[[256,560],[300,584],[336,578]]}];
const TOUR_SP=0.05, TOUR_FAR=130, TOUR_NEAR=100, TOUR_MEET=62, TOUR_WOOF=6500, TOUR_OUT=16;      /* (px a ms; px: she stops if Kaitlyn's this far behind, goes on once she's this near, greets at this; ms between woofs; px a shopkeeper steps out) */
const TOUR_CLOSER=2.2;      /* (the most a stop's view comes closer: tourLook) */
const TOUR={on:false,rest:false,leg:null,woofT:0,test:false};
const tourOn=()=>(TOUR.on||TOUR.tail)&&G.area==='town';                /* (tail: the tour's over, but someone's still on their way off) */
const tourCan=()=>G.area==='town'&&!G.indoors&&!openingOn()&&!endingOn()&&!NIGHT1.on&&G.story&&G.story.opened!==false&&!!G.allies.dizzy&&!isHurt('dizzy')&&!G.story.dizFell&&(!NO_SAVE||TOUR.test);
function tourDue(){
  const s=G.story&&G.story.tour; if(s==='done'||s==='no'||!tourCan()) return false;
  if(s==null) return G.story.tourAsk!==G.day&&G.clock>=8*60&&G.clock<16.5*60;
  return G.clock<18*60; }
/* who of the townsfolk the tour has, so their usual day keeps them out of the way: whoever's greeting them now (OP.actors, as in the
   opening) and those still to come (folkHere, 33-folk.js) */
function tourHides(){ if(!tourOn()) return null; const i=typeof G.story.tour==='number'?G.story.tour:G.story.tour?TOUR_STOPS.length:0;
  return new Set(TOUR_STOPS.slice(i).filter(S=>S.door).map(S=>S.who).concat(Object.keys(OP.actors))); }      /* (those out of doors go about their day till it's their turn) */
const tourActors=()=>tourOn()?opFolk():[];
/* the view on everyone at a stop, so the talk box doesn't cover them (their feet a little above it). At the map's foot (the notice board) the view's own
   clamp keeps it from going far enough, so there it also comes closer, just enough to lift their feet clear of the box (OP.zTo, as opClose; it eases
   back by itself once she's walking again: opTick) */
const tourLook={run:()=>{ const L=[[G.player.x,G.player.y+12],[DIZ.x,DIZ.y]].concat(Object.values(OP.actors).map(a=>[a.x,a.y]));
  const x=L.reduce((s,p)=>s+p[0],0)/L.length, y=Math.max(...L.map(p=>p[1])), c=OP.cam||{x:G.player.x,y:G.player.y};
  const need=(TALK_ROOM+10)/Math.max(24,placeH(curPlace())-y-4), zv=Math.max(ZV,Math.min(need,ZV*TOUR_CLOSER)), vh=VIEW_H/zv;
  if(zv>ZV*1.01) OP.zTo=zv/WORLD_ZOOM/(zoomCur*zoomBase());          /* (what camera() makes of it: zoomView) */
  OP.cam={x:c.x,y:c.y,tx:x,ty:y+vh/2-15-Math.min(0.58*VIEW_H,VIEW_H-TALK_ROOM-10)/zv}; }};          /* (the lowest feet 0.58 of the way down the view, as it was, or higher where the view's short) */
function tourBegin(){
  const first=G.story.tour==null, P=G.player;
  TOUR.on=true; TOUR.rest=false; TOUR.leg=null; TOUR.woofT=TOUR_WOOF; OP.actors={}; OP.mv=[]; enemySheet('woo');
  const by=[[16,6],[-16,6],[0,10],[0,2]].find(o=>!placeSolid(P.x+o[0],P.y+9+o[1],true))||[16,6];      /* (beside her, not in a wall: she may have come out of a door) */
  dizzySet({x:P.x+by[0],y:P.y+9+by[1],face:false,pose:'stand',wet:false});
  tourSet(first?0:G.story.tour);
  if(!first){ playStory(TOURW.resume.concat([{run:()=>tourLeg(G.story.tour,true)}])); return; }
  const later={run:()=>{ G.story.tourAsk=G.day; TOUR.on=false; TOUR.rest=true; dizzyPose('lie'); }};
  playStory(TOURW.start.concat([{run:()=>askFolk(null,{title:TOURW.askTitle,sub:TOURW.ask,
    answers:[{name:TOURW.yes,say:{run:()=>{ G.story.tour=0; tourLeg(0); }}},{name:TOURW.no,say:TOURW.declined.concat([{run:()=>{ G.story.tour='no'; TOUR.on=false; TOUR.rest=true; dizzyPose('lie'); }}])}],none:later})}]));
}
/* whoever's out in the village by day (Lil, Scooter, Gerald): are they about there now, as their day has them? */
const tourAbout=n=>{ const F=FOLK_BY_NAME[n], s=folkSeg(F); return s&&s.place==='town'&&!s.route&&s.life&&F.rt.seg===s?F:null; };
/* those of them who aren't (it's early yet, or he's in out of the rain) stand waiting from the start, so nobody appears as she watches */
function tourSet(i){ for(const S of TOUR_STOPS.slice(i)) if(S.at&&!tourAbout(S.who)&&!OP.actors[S.who]) opPut(S.who,S.at[0],S.at[1],S.dir??4); }
/* someone out of doors goes back to their day after their stop (the user, Dec 24: Scooter and Gerald jumped back to their spots): they walk, by the villagers'
   own ways (rt.come: lifeMove, 80-village-life.js), or, if they've no spot out here now, off down the road */
function tourBack(n){ const a=OP.actors[n], F=FOLK_BY_NAME[n], s=folkSeg(F), rt=F.rt; if(!a) return;
  if(s&&s.place==='town'&&!s.route&&s.life){ lifeStop(rt); Object.assign(rt,{seg:s,x:a.x,y:a.y,dir:a.dir,moving:false,homing:false,tx:null,wait:0,dist:rt.dist||0,come:true}); delete OP.actors[n]; return; }
  const to=TOWN_AT[s&&s.place]||TOWN_AT.road; OP.mv=OP.mv.filter(v=>v.who!==n); OP.mv.push({who:n,path:tourWay([a.x,a.y],to).concat([to.slice()]),leave:true}); }
/* off to stop i: whoever stands there (not a shop) sets off to meet her there from wherever they are */
function tourLeg(i,resumed){ const S=TOUR_STOPS[i]; if(!S){ tourEnd(); return; }
  if(S.at){ const F=tourAbout(S.who); if(F&&!OP.actors[S.who]){ const {x,y,dir}=F.rt; opPut(S.who,x,y,dir); if(Math.hypot(x-S.at[0],y-S.at[1])>2) OP.mv.push({who:S.who,path:tourWay([x,y],S.at).concat([S.at.slice()]),dir:S.dir??4}); }
    else opPut(S.who,S.at[0],S.at[1],S.dir??4); }
  const leg=resumed&&DIZ.on?tourJoin([DIZ.x,DIZ.y],S.leg):S.leg.map(p=>p.slice());
  TOUR.leg=(DIZ.on?tourWay([DIZ.x,DIZ.y],leg[0]):[]).concat(leg); TOUR.woofT=TOUR_WOOF; }
/* a leg carried on from somewhere else (tourBegin): from the point along it that's nearest a (the later one of two as near), not its first point, which
   could take her back past where she'd been */
function tourJoin(a,leg){ let best=null;
  for(let k=leg.length-1;k>=0;k--){ const q=leg[k], p=k?leg[k-1]:q, vx=q[0]-p[0], vy=q[1]-p[1], L=Math.hypot(vx,vy), u=L?clamp(((a[0]-p[0])*vx+(a[1]-p[1])*vy)/(L*L),0,1):1;
    const m=[p[0]+vx*u,p[1]+vy*u], d=Math.hypot(a[0]-m[0],a[1]-m[1]); if(!best||d<best.d-1) best={d,m,k,u}; }
  return (best.u<1?[best.m]:[]).concat(leg.slice(best.k).map(p=>p.slice())); }
/* a way round the walls from a to b (village px), its corners only; [] when she can go straight, or there's none. A leg starts from
   the stop before; carried on from another door or road, the tour starts from wherever Kaitlyn came in, and straight from there
   was through the buildings (Dec 22) */
function tourWay(a,b){
  const c=4, W=placeW(PLACES.town)/c|0, H=placeH(PLACES.town)/c|0, shut=(x,y)=>placeSolid(x,y,true);
  const clear=(p,q)=>{ const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/2)||1; for(let i=0;i<=n;i++) if(shut(p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n)) return false; return true; };
  if(clear(a,b)) return [];
  const at=p=>(p[1]/c|0)*W+(p[0]/c|0), mid=k=>[(k%W)*c+c/2,(k/W|0)*c+c/2], D=new Int32Array(W*H).fill(-1), s=at(a), e=at(b), Q=[e]; D[e]=0;
  for(let h=0;h<Q.length&&D[s]<0;h++){ const k=Q[h], i=k%W, j=k/W|0;
    for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){ const ni=i+di, nj=j+dj, n=nj*W+ni; if(ni<0||nj<0||ni>=W||nj>=H||D[n]>=0) continue;
      const m=mid(n); if(n!==s&&shut(m[0],m[1])) continue; D[n]=D[k]+1; Q.push(n); } }
  if(D[s]<0) return [];
  const cells=[]; for(let k=s;k!==e;){ const i=k%W, j=k/W|0; let nx=-1; for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){ const n=(j+dj)*W+i+di; if(i+di>=0&&j+dj>=0&&i+di<W&&j+dj<H&&D[n]===D[k]-1){ nx=n; break; } } if(nx<0) return []; k=nx; cells.push(mid(k)); }
  const out=[]; let from=a, i=0;
  while(i<cells.length&&!clear(from,b)){ let j=cells.length-1; while(j>i&&!clear(from,cells[j])) j--; out.push(cells[j]); from=cells[j]; i=j+1; }
  return out; }
function tourPause(){ TOUR.on=TOUR.tail=false; TOUR.rest=false; TOUR.leg=null; OP.actors={}; OP.mv=[]; OP.cam=null; dizzyGone(); }
function tourEnd(){ G.story.tour='done'; TOUR.on=false; TOUR.rest=true; TOUR.tail=OP.mv.length>0; }
/* the greeting at stop i */
function tourStop(i){
  const S=TOUR_STOPS[i], n=S.who, steps=[];
  const meet={run:()=>{ const a=OP.actors[n], P=G.player; P.moving=false; P.running=false; if(!a) return;
    P.dir=dirFromVec(a.x-P.x,a.y-P.y-9); a.dir=dirFromVec(P.x-a.x,P.y+9-a.y); dizzyTo(a.x,a.y); }};
  if(S.door) steps.push({run:()=>{ dizzyTo(...S.door); G.player.moving=false; scratchSound(5); }},{wait:1000},
    {run:()=>{ sfxAt('door_open'); opPut(n,S.door[0],S.door[1],4); }},opGo(n,[[S.door[0],S.door[1]+TOUR_OUT]]),opDone(n));
  if(S.board) steps.push({run:()=>{ const P=G.player; P.moving=false; P.dir=dirFromVec(BOARD.x-P.x,BOARD.y-P.y-9); dizzyTo(BOARD.x,BOARD.y); }},tourLook,...TOURW.stops.board,
    {run:()=>{ if(typeof boardFill==='function') boardFill(); }},...TOURW.end,{run:()=>dizzyPose('lie')},TWHINE,{popup:TOURW.rest},opLookBack,{until:()=>!OP.cam},{run:tourEnd});
  else { if(S.at) steps.push({run:()=>{ G.player.moving=false; }},{until:()=>!OP.mv.some(v=>v.who===n)||story.t>9000});
    steps.push(meet,tourLook,...TOURW.stops[n],{run:()=>{ metFolk(n); folkTalked(n); }},{wait:200});
    if(S.door) steps.push(opGo(n,[S.door]),opDone(n),{run:()=>{ sfxAt('door_close'); delete OP.actors[n]; }});
    steps.push(opLookBack,{run:()=>{ if(S.at) tourBack(n); G.story.tour=i+1; tourLeg(i+1); }}); }
  playStory(steps);
}
/* each frame of world or story (13-main.js) */
const TOUR_URL=location.search.match(/[?&]tour\b(?:=(\d+))?/);
function tourTick(dt){
  if(TOUR_URL&&!TOUR.urlDone&&G.scene==='world'&&(ALL_TEST||PARTY_TEST)){ TOUR.urlDone=true; tourTest(TOUR_URL[1]?+TOUR_URL[1]:undefined); return; }      /* (?alltest&tour) */
  if((TOUR.on||TOUR.rest)&&(G.area!=='town'||G.indoors||G.scene==='title')){ tourPause(); return; }
  if(TOUR.tail&&!OP.mv.length){ TOUR.tail=false; OP.actors={}; }
  if(G.scene!=='world') return;
  if(!TOUR.on){ if(!TOUR.rest&&tourDue()) tourBegin(); return; }
  const i=G.story.tour; if(typeof i!=='number') return;
  const S=TOUR_STOPS[i]; if(!S){ tourEnd(); return; }
  const P=G.player, d=Math.hypot(P.x-DIZ.x,P.y+9-DIZ.y);
  if(DIZ.path&&d>TOUR_FAR){ TOUR.leg=DIZ.path; DIZ.path=null; dizzyPose('stand'); }          /* (she's fallen behind: wait for her) */
  else if(!DIZ.path&&TOUR.leg&&TOUR.leg.length&&d<TOUR_NEAR){ dizzyGo(TOUR.leg,TOUR_SP); TOUR.leg=null; }
  if(DIZ.path) return;
  dizzyTo(P.x,P.y+9);
  if(!(TOUR.leg&&TOUR.leg.length)&&d<TOUR_MEET){ tourStop(i); return; }
  if(d>TOUR_NEAR&&(TOUR.woofT-=dt)<0){ TOUR.woofT=TOUR_WOOF; dizzyVoice('woof'); }
}
/* Dizzy among everyone in the village (drawPlace, 17-places.js) */
function tourEnts(cam){ if(!(TOUR.on||TOUR.rest)||G.area!=='town'||!DIZ.on) return [];
  return [dizzyEnt(DIZ,DIZ.x-cam.x,DIZ.y-cam.y,placeKait(DIZ.y))]; }
/* ?alltest: tourTest() (or tourTest(n), from stop n) in the village, with Dizzy along */
function tourTest(n){ if(!ALL_TEST&&!PARTY_TEST) return "Open the game with ?alltest first.";
  TOUR.test=true; G.story.opened=true; delete G.story.dizFell; delete G.story.tourAsk; G.story.dizzy=G.story.dizzy||G.day;
  if(!G.allies.dizzy){ if(G.party.length>=PARTY_MAX) G.party=G.party.filter(x=>x!=='tex'); partySlots(); joinDizzy(); }
  G.story.tour=n==null?undefined:n; tourPause(); if(G.clock<8*60||G.clock>=16.5*60) G.clock=10*60;
  if(G.area!=='town'){ G.indoors=false; opAt('town','garden'); }
  G.scene='world'; return n?"From stop "+n+".":"Walk about the village: Dizzy will start it."; }
