/* ================================================================
   TEAM ATTACKS (the user, Dec 27, 2026: "can we get some team attacks?"; the plan and the user's changes to it: drafts/team-attacks-draft.md)
   Two of the party (or three, or five) spend their turns together. This file is how they work; each attack, its words and its show
   are in js/124-team-moves.js (TEAMS).
   - Picking one: "Team Up" comes up among somebody's commands when they know one with a friend who's standing and free (teamCmds). It
     takes both their turns: a pick the friend had already made is dropped (kept in the plan's `was`, for Back), and they're skipped when
     their turn to pick comes (plan, unplan, teamUndo: B.plan[friend]={kind:'with',by}).
   - When it goes: once, on the quicker one's turn (newRound; one that guards goes first of all). If one of them can't by then (asleep,
     held, down, mixed up, worn out), it's off, and whoever's left does their plain attack (teamTurn).
   - Cost: each pays x.mp (or x.hpCost of their HP). Then that same team needs TEAM_REST rounds before another (B.teamCd, by who's in it).
   - How strong: x.pow times what each one's own best move would have done to that pest that turn (teamBest), added together, so it keeps up
     with their levels, gear and trees by itself; 1.33 is a third more than their two turns apart.
   - Focus (the user's rule): each one who's focused adds their share: 50% with one of two, 100% with both; a fifth each of five
     (teamCharge). It raises heals and chances as well.
   - Now and then inspired, like any skill. Every hit is made by whoever strikes it (their critical chance, their gear).
   - Learning them: the fights a team has won together (G.team.n, by who's in it), and the moves they need (x.needs). When it's reached there's
     a short scene (teamNews). A save from before there were any is given what its levels would have earned (teamOldSave). In the
     test modes they're all known. G.team {n, k: learned, u: used, w: not announced yet}, save key tu.
   - The show: a timeline of its own (teamStage makes S, x.show(S) fills it in): for each of them stretches of time with a sheet, its frames
     and where they go (S.mv), hits and other things at their times (S.hit, S.all, S.do), and things of its own drawn in step
     with everyone (S.prop). B.anim is {kind:'team', team:S}: teamTick runs what's due, teamAt says where somebody is and what they
     look like, dashParty and drawMember draw them there.
   - The cut-in: a band split between their faces, with its name (teamCutin). The camera keeps all of them and the pest in view.
   Tests: teamTest('goodgirls') in ?alltest or ?partytest starts a fight with who it needs and picks it; ?alltest&team=goodgirls.
   ================================================================ */
const TEAM_REST=3, TEAM_CUT=1350, TEAMS=[];
const teamKey=L=>L.slice().sort().join('+');
const teamTests=()=>ALL_TEST||PARTY_TEST;
const teamData=()=>{ const T=G.team||(G.team={}); for(const k of ['n','k','u']) if(!T[k]) T[k]={}; if(!T.w) T.w=[]; return T; };
const teamOf=id=>TEAMS.find(x=>x.id===id);
const teamName=L=>listAnd(L.map(id=>PARTY_INFO[id].name));
/* everybody who's with her, home or out */
const teamMet=id=>id==='kaitlyn'||!!(G.allies&&G.allies[id]);
const teamSkills=x=>(x.needs||[]).every(([id,s])=>teamMet(id)&&knowsSkill(id,(id==='kaitlyn'?MOVES:ALLY_SKILLS[id]||[]).find(q=>q.id===s)||{lv:99,id:s}));
/* (five of them, for Five Hearts) */
const teamAll=()=>!withoutKait()&&Object.keys(TEAM_COL).filter(teamMet).length>=5;
const teamKnown=x=>x.any?teamAll()&&(teamTests()||!!teamData().k[x.id]):x.who&&(!x.who.every(teamMet)?false:teamTests()||!!x.free||!!teamData().k[x.id]);

/* ---------- how strong ---------- */
/* what one of them would do to pest f with their best move this turn (all: with the best that hits everyone), before chance */
function teamBest(id,f,all){
  return teamAs(id,()=>{ const n=Math.max(1,liveFoes().length), sp=spreadMul(n), d=foeDef(f), one=[], every=[], S=(raw,magic,hits,wide)=>{ const v=soften(raw*(wide?sp:1),d,magic)*hits; (wide?every:one).push(wide?v:v); if(wide) one.push(soften(raw,d,magic)*hits*0.8); };
    if(id==='kaitlyn'){ MOVES.filter(mv=>mv.pow>0&&knowsSkill(id,mv)).forEach(mv=>{
        if(mv.song) S(songPower()*mv.pow*(0.35+SONG_ACC*1.1)*songWeak(f),true,mv.hits||1,!!mv.all); else S(kickPower(mv.pow),false,mv.spins||1,!!mv.all); }); }
    else { const I=PARTY_INFO[id]; if(!I.tweet) S(statOf(id,'str')*1.5*(I.pow||1)*hitMul(id,'fang'),false,(perkOf(id,'thrice')>0?4:1)*(perkOf(id,'twin')>0?1.6:1),false);
      (ALLY_SKILLS[id]||[]).filter(s=>s.pow>0&&s.lv<=member(id).lv).forEach(s=>{ const st=s.stat||(s.pecks?'agi':'int');
        if(s.pecks) S(statOf(id,st)*(s.full?1.5:1)*s.pow*hitMul(id),false,s.pecks*(1+critChance(id)*0.75*((s.critX||1)-1)),false); else S(statOf(id,st)*1.5*s.pow*hitMul(id)*(s.song?songMul():1),!s.stat,1,!!s.all); }); }
    const best=L=>L.length?Math.max(...L):0; return all?Math.max(best(every),best(one)*0.55*sp):best(one)||1; }); }
/* something done as one of them: the crit chance, gear and Strength used are theirs */
function teamAs(id,fn){ const was=B.act, i=B.party.indexOf(id); if(i>=0) B.act=i; try{ return fn(); } finally{ if(B) B.act=was; } }
/* what their focusing adds, and uses up: a share for each of them (a Catnip Sachet's own on top) */
function teamCharge(who,spend){ let m=1; who.forEach(id=>{ if(B.charged[id]){ m+=(1+perkOf(id,'focus'))/who.length; if(spend) B.charged[id]=false; } }); return m; }

/* ---------- who can, and when ---------- */
/* busy with another team attack this round already */
const teamBusy=id=>{ const P=B.plan&&B.plan[id]; return !!(P&&(P.kind==='with'||P.kind==='team')); };
const teamReady=id=>B.party.includes(id)&&standing(id)&&!!B.inputs&&B.inputs.includes(id)&&!teamBusy(id);
const teamCost=x=>x.any?"Once a fight":x.hpCost?Math.round(x.hpCost*100)+"% HP each":x.mp?(x.payer?PARTY_INFO[x.payer].name+"'s "+x.mp+" MP":x.mp+" MP each"):"Free";
const teamPays=(x,id)=>x.payer&&x.payer!==id?true:x.hpCost?member(id).hp>Math.ceil(member(id).maxhp*x.hpCost):member(id).mp>=(x.mp||0);
/* who'd be in it: its own cast, or for Five Hearts everybody out */
const teamCast=x=>x.any?B.party.slice():x.who;
/* why it can't be done right now ('' if it can) */
function teamWhyNot(x){
  if(x.any&&B.fiveDone) return "Once a fight, and they've done it.";
  const me=actor(), W=teamCast(x), rest=(B.teamCd&&B.teamCd[teamKey(W)]||0)-(B.roundN||0)-1;
  const no=W.find(id=>id!==me&&!teamReady(id)); if(no) return PARTY_INFO[no].name+(!standing(no)?" is down.":teamBusy(no)?" is busy with a friend.":" can't just now.");
  if(rest>0) return "They need "+(rest===1?"another round":rest+" more rounds")+" first.";
  const p=W.find(id=>!teamPays(x,id)); if(p) return x.hpCost?PARTY_INFO[p].name+" is too worn out for that.":"Not enough MP: "+PARTY_INFO[p].name+" needs "+x.mp+".";
  if(x.can){ const w=x.can(); if(w) return w; } return ''; }
/* the ones to show somebody: all they know with those who are out (not the rally's, nor a hidden one till its moment) */
const teamListOf=id=>!B||B.zoom?[]:TEAMS.filter(x=>x.any?teamFive()&&B.party.includes(id):x.who.includes(id)&&x.who.every(m=>B.party.includes(m))&&(x.when?x.when():teamKnown(x)));
/* "Team Up" among the commands, only while there's something in it; on a tall screen the rows sit a little closer for the sixth */
let CMD_WAS=null;
function teamCmds(){
  const i=CMDS.indexOf('team'), want=!!(B&&!B.over&&B.inputs&&B.party[B.act]&&teamListOf(actor()).length); if(want&&i<0) CMDS.splice(CMDS.indexOf('skills')+1,0,'team'); else if(!want&&i>=0) CMDS.splice(i,1);
  const tight=!WIDE&&CMDS.length>6; CMD_VIS=tight?6:5; CMD_ROW=tight?19:23; if(B) B.ctop=clamp(B.ctop||0,0,Math.max(0,CMDS.length-CMD_VIS)); }
startTurn=(was=>function(){ was(); teamCmds(); })(startTurn);
endBattle=(was=>function(){ const r=was.apply(this,arguments); teamCmds(); return r; })(endBattle);
cmdName=(was=>function(c,id){ return c==='team'?"Team Up":was(c,id); })(cmdName);
cmdInfo=(was=>function(c,id){ if(c!=='team') return was(c,id); const L=teamListOf(id), W=[...new Set(L.flatMap(teamCast))].filter(m=>m!==id); return ["Team Up","Two turns, one attack · with "+teamName(W)]; })(cmdInfo);
cmdUsable=(was=>function(c,id){ return c==='team'?teamListOf(id).some(x=>!teamWhyNot(x)):was(c,id); })(cmdUsable);
pickCmd=(was=>function(c){ if(c!=='team') return was(c); openSub('team'); const L=teamListOf(actor()), i=L.findIndex(x=>!teamWhyNot(x)); if(i>0) setSub(i); })(pickCmd);
/* (Five Hearts: any five of them, all standing, Kaitlyn one of them; it's all five of their turns, and once a fight. Dec 28, the user: it no longer takes the Pep meter) */
const teamFive=()=>{ const x=TEAMS.find(q=>q.any); return x&&teamKnown(x)&&B.party.length===5&&B.party.includes('kaitlyn')&&B.party.every(standing)?x:null; };
subList=(was=>function(){ if(B.menu==='team') return teamListOf(actor()); return was(); })(subList);
subInfo=(was=>function(x){ if(B.menu!=='team'||!x) return was(x); const w=teamWhyNot(x); return [x.name,(w?w+"  ":"")+x.desc]; })(subInfo);
useSub=(was=>function(x){
  if(B.menu!=='team') return was(x);
  const w=teamWhyNot(x); if(w){ B.log=w; sfxAt('cant_do_that'); return; }
  const go=f=>plan({kind:'team',x,who:teamOrder(x),f}); if(x.tgt==='foe') chooseFoe(f=>go(f)); else if(x.tgt==='foes') chooseAll('foe',()=>go()); else chooseAll('ally',()=>go(),x.tgt==='us'?x.who:null); })(useSub);

/* who's in it, in the order they go: Five Hearts, the quickest first and Kaitlyn last */
const teamOrder=x=>x.any?B.party.slice().sort((a,z)=>(a==='kaitlyn')-(z==='kaitlyn')||statOf(z,'agi')-statOf(a,'agi')):x.who.slice();

/* ---------- the plan ---------- */
/* (the friend's own pick, if they'd made one, is dropped; whoever's busy is passed over) */
plan=(was=>function(P){
  if(P.kind==='team'){ const me=actor(); P.was={}; P.who.forEach(id=>{ if(id===me) return; if(B.plan[id]) P.was[id]=B.plan[id]; B.plan[id]={kind:'with',by:me}; }); teamWarm(P.x); }
  was(P); })(plan);
/* Back, to whoever picked it: their friends get their own picks back (unplan, 12-battle.js, which passes over whoever's in somebody else's) */
function teamUndo(P){ if(P&&P.kind==='team') P.who.forEach(m=>{ const Q=B.plan[m]; if(!Q||Q.kind!=='with') return; delete B.plan[m]; if(P.was[m]) B.plan[m]=P.was[m]; }); }

/* ---------- its turn ---------- */
const teamPlanOf=id=>{ if(!B.plan) return null; for(const k in B.plan){ const P=B.plan[k]; if(P&&P.kind==='team'&&P.who.includes(id)) return P; } return null; };
/* the order: once for all of them, at the quickest one's place (newRound asks who's to be left out) */
const teamSkip=id=>{ const P=teamPlanOf(id); return !!P&&teamLead(P)!==id; };
const teamLead=P=>{ const up=P.who.filter(standing); return (up.length?up:P.who).slice().sort((a,z)=>statOf(z,'agi')-statOf(a,'agi'))[0]; };
/* called by nextActor for whoever's turn it is; true if it's been taken care of */
function teamTurn(id){
  const P=teamPlanOf(id); if(!P||B.skipParty) return false; const x=P.x, who=P.who, S=[]; let off='';
  who.forEach(m=>{ delete B.plan[m]; });
  for(const m of who){ if(!standing(m)){ off=off||PARTY_INFO[m].name+" is down."; continue; }
    const why=memberTicks(m); if(B.over) return true; S.push(B.st[m]); if(!standing(m)){ off=off||PARTY_INFO[m].name+" is down."; continue; }
    (B.ticked||(B.ticked={}))[m]=why?0:B.roundN; if(why) off=off||why; else if(has(m,'confuse')) off=off||PARTY_INFO[m].name+" is too mixed up to keep in step."; }
  if(!off){ const p=who.find(m=>!teamPays(x,m)); if(p) off=PARTY_INFO[p].name+" is too worn out for "+x.name+"."; }
  B.wane=null; B.turn='busy'; B.menu='cmd';
  if(off){ const L=who.filter(m=>standing(m)&&B.ticked&&B.ticked[m]===B.roundN), T=liveFoes(); S.forEach((s,i)=>{ if(!L.some(m=>B.st[m]===s)) wane(s); });
    L.forEach(m=>{ B.plan[m]=PARTY_INFO[m].tweet?{kind:'tweet'}:{kind:'attack',f:P.f&&P.f.hp>0?P.f:T[ri(0,T.length-1)]}; }); B.order=B.order.filter(o=>!L.includes(o)); B.order.unshift(...L); B.log=big(off); bLater(nextActor,nextWait(1200)); return true; }
  B.ticked={}; B.wanes=S; teamGo(x,who,P.f); return true; }
/* the show itself: paid for, the cut-in, then away */
function teamGo(x,who,f){
  const L=liveFoes(); if(!L.length){ bLater(nextActor,100); return; } if(x.tgt==='foe'&&!(f&&f.hp>0)) f=L[ri(0,L.length-1)];
  if(f&&f.st.away){ const O=L.filter(t=>!t.st.away); if(O.length) f=O[ri(0,O.length-1)]; }
  who.forEach(m=>{ const M=member(m); if(x.payer&&x.payer!==m) return; if(x.hpCost){ const c=Math.ceil(M.maxhp*x.hpCost), s=slotOf(m); M.hp=Math.max(1,M.hp-c); pop("-"+c,s.x,headOf(m),'#ffb0a8'); } else M.mp-=x.mp||0; });
  const lead=teamLead({who}); B.act=B.party.indexOf(lead); if(x.any) B.fiveDone=true; (B.teamCd||(B.teamCd={}))[teamKey(who)]=(B.roundN||1)+TEAM_REST; teamData().u[x.id]=1;
  B.log=x.name; B.inspire=!!(B.forceCrit||Math.random()<Math.max(...who.map(inspireBase))); teamCutin(x,who); B.camWant={who:lead,f:f||null,team:who};
  const ready=teamWarm(x), me=B, t0=TEAM_CUT-150, go=t=>{ if(B!==me||B.over) return; if(!ready()&&t<WARM_MAX){ bLater(()=>go(t+60),60); return; }
    const S=teamStage(x,who,f); B.log=""; B.sheetMove=false; B.twin=B.twinSoft=false; B.kickVar='kick'; B.pending=(B.pending||0)+S.hits;
    anim('team',S.end,()=>{},{team:S,noFx:true,hitAt:0,multi:S.hits>1}); if(f) focus(f); };
  bLater(()=>go(0),t0); }
/* an effect sheet or picture it needs, asked for as it's picked */
function teamWarm(x){ const W=[]; if(FX2) (x.sheets||[]).forEach(k=>{ if(!haveSheet(k)) return; const im=sheetImg(k)||SHEET_IMG[k]; if(document.hidden||!im||!im.decode) return; const w={ok:false}; W.push(w); const go=()=>im.decode().then(()=>{ w.ok=true; },()=>{ w.ok=true; }); if(im.complete&&im.naturalWidth) go(); else { im.addEventListener('load',go,{once:true}); im.addEventListener('error',()=>{ w.ok=true; },{once:true}); } });
  const own=(x.pics||[]).map(p=>p()); return ()=>W.every(w=>w.ok)&&own.every((im,i)=>!im||im.complete===undefined||im.complete||im===true); }
newRound=(was=>function(){ was(); if(!B) return; B.order=B.order.filter(o=>typeof o==='number'||!teamSkip(o));
  /* (one that goes first goes at the front of the round, whoever picked it; and after a Slow Dance the pests go last) */
  if(B.dance&&B.dance.last===B.roundN) B.order=[...B.order.filter(o=>typeof o!=='number'),...B.order.filter(o=>typeof o==='number')];
  for(const k in B.plan){ const P=B.plan[k]; if(P&&P.kind==='team'&&P.x.first){ const l=teamLead(P); B.order=[l,...B.order.filter(o=>o!==l)]; } } })(newRound);
/* (one that has to be up before anything lands: first of all) */
firstMove=(was=>P=>!!(P&&P.kind==='team'&&P.x.first)||was(P))(firstMove);

/* ---------- what some of them leave behind ---------- */
/* B.dance {till: the last round it lasts, last: the round the pests go last}; B.nest {n: the round, by, with}; B.porch: the last round nobody gets a trouble */
const teamSoften=d=>B.dance&&B.dance.till>=(B.roundN||0)?Math.max(1,Math.round(d/2)):d;
const teamPorch=()=>!!B&&B.porch>=(B.roundN||0);
/* Don't Reach in There: whatever touches Tex gets Ivy (never the last of it) */
function teamTouched(f,id){ const N=B.nest; if(!N||N.n!==B.roundN||id!=='tex'||!standing('ivy')||f.hp<=1) return; const d=Math.min(f.hp-1,PESTS[f.sp].tiny?1:Math.max(1,Math.round(teamBest('ivy',f)*0.55*N.k))); f.hp-=d; f.flash=200; f.shake=260; focus(f); pop("-"+d,EX,EY-24,'#9ad05a'); if(FX2) markFoe('fangs',f); hitSound('bite',0.8);
  { const s=slotOf('tex'); N.pop=G.t; N.at={x:s.x,y:s.y}; } if(!f.st.venom) foeStatus(f,'venom',venomDmg('ivy'),'ivy'); }
/* (on somebody's info window) */
const teamLasting=id=>{ const L=[], r=B.roundN||0; if(B.dance&&B.dance.till>=r) L.push(["Slow dancing",'#c8b0ff',"blows on the party are halved",B.dance.till-r+1]); if(B.nest&&B.nest.n===r&&id==='tex') L.push(["Company in the shell",'#9ad05a',"whatever touches him gets bitten",1]); if(B.porch>=r) L.push(["On the porch",'#ffd890',"no new troubles",B.porch-r+1]); return L; };

/* ---------- the stage ---------- */
/* how big somebody is where they're standing (y: the field's, on the screen) */
const teamSize=y=>{ const g=fieldY(101)-fieldY(100); return depthScale(100+(y-fieldY(100))/g); };
const TEAM_HOP=()=>HOP[kLook()];
function teamStage(x,who,f){
  const S={x,who,f:f||null,seg:{},pos:{},home:{},ev:[],props:[],end:0,hits:0,n:0,k:1}; who.forEach(id=>{ const s=slotOf(id); S.home[id]={x:s.x,y:s.y}; S.pos[id]={x:s.x,y:s.y,up:0}; S.seg[id]=[]; });
  S.foes=liveFoes(); S.k=teamCharge(who,true); S.boss=S.foes.some(q=>q.boss); S.mid={x:(FX0()+FX1())/2,y:(fieldY(262)+fieldY(300))/2};
  /* the open ground between the party and the pests, a little nearer than Kaitlyn, so nobody's hidden behind her */
  { const O=B.party.filter(id=>!who.includes(id)&&standing(id)).map(slotOf), R=O.length?Math.max(...O.map(s=>s.x))+34:Math.max(...who.map(id=>S.home[id].x)), F=Math.min(...S.foes.map(q=>foeBox(q).x)), k=slotOf('kaitlyn'); S.spot={x:Math.max(R,(R+F)/2-6),y:Math.max(k.y,S.mid.y)+8,up:0}; }
  /* somebody from t0 for ms: sheet k (null: their stance; 'map': Dizzy's walking pictures; or a function (c) that draws them), its frames fr in turn (or
     a function of ms), and o: to {x,y,up}, arc (how high over), ease ('in','out','lin'), flip, a [from,to], spin [from,to] turns, sc size, loop ms a frame, hold: the last frame stays till their next */
  S.mv=(id,t0,ms,k,fr,o={})=>{ const p=S.pos[id], z=o.to?{x:o.to.x??p.x,y:o.to.y??p.y,up:o.to.up??p.up}:{...p}; S.seg[id].push({t0,t1:t0+ms,k,fr,a:{...p},z,o}); S.pos[id]=z; S.end=Math.max(S.end,t0+ms); return t0+ms; };
  S.do=(t,fn)=>{ S.ev.push({t,fn}); S.end=Math.max(S.end,t+1); };
  S.snd=(t,k,v=1)=>S.do(t,()=>typeof k==='function'?k(v):hitSound(k,v));
  /* a hit: by, who it's on (a pest, or 'rand'), share of the whole blow; o: crit (certain), sure (can't be dodged), heft, mark, snd, then(f,d) */
  S.hit=(t,by,on,share,o={})=>{ S.hits++; S.ev.push({t,hit:{by,on,share,o}}); S.end=Math.max(S.end,t+260); };
  S.all=(t,by,share,o={})=>S.hit(t,by,'all',share,o);
  S.prop=(t0,t1,y,draw)=>{ S.props.push({t0,t1,y,draw}); S.end=Math.max(S.end,t1); };
  S.fx=(t,key,at,size,o={})=>S.do(t,()=>teamFx(key,typeof at==='function'?at():at,size,o));
  /* where to stand to reach pest q with that frame of that sheet */
  S.front=(id,q,k,i,deep=0.3)=>{ const r=foeBox(q), p=foeSpot(q), y=p.y+1.5, s=teamSize(y)*(MEMBER_SIZE[id]||1); return {x:Math.max(S.home[id].x,r.x+r.w*deep-(k?reachOf(id,k,i):40)*s),y,up:0}; };
  S.back=(q,d=60)=>{ const r=foeBox(q), p=foeSpot(q); return {x:Math.min(FX1()-26,r.x+r.w+d),y:p.y+2,up:0}; };
  S.chest=q=>{ const r=foeBox(q); return {x:r.x+r.w/2,y:r.y+r.h*0.48}; };
  /* before all of them at once */
  S.group=(id,reach=66)=>{ const L=liveFoes(), P=L.length?L:S.foes, y=P.reduce((a,q)=>a+foeSpot(q).y,0)/P.length, x=Math.min(...P.map(q=>{ const r=foeBox(q); return r.x+r.w*0.3; })); return {x:Math.max(S.home[id].x,x-reach*teamSize(y)*(MEMBER_SIZE[id]||1)),y,up:0}; };
  /* the sky, behind everyone: how dark (or a drawing of its own), eased in and out */
  S.skies=[]; S.sky=(t0,t1,o={})=>{ S.skies.push({t0,t1,in:300,out:350,...o}); S.end=Math.max(S.end,t1); };
  /* a pest up in the air: how high at u */
  S.tosses=[]; S.toss=(q,t0,t1,fn)=>{ S.tosses.push({q,t0,t1,fn}); };
  S.pick=()=>{ const L=liveFoes(); return L.length?L[S.n++%L.length]:S.last||S.foes[0]; };
  /* over to somewhere, and home again, the way each of them does */
  S.go=(id,t,to,ms)=>teamHop(S,id,t,to,ms,true); S.back2=(id,t,ms)=>teamHop(S,id,t,{...S.home[id],up:0},ms,false);
  x.show(S); S.ev.sort((a,z)=>a.t-z.t); who.forEach(id=>S.seg[id].sort((a,z)=>a.t0-z.t0)); S.end+=60; S.at=0; return S; }
/* a leap there (inn) or back: hers in its own frames, the friends' in frames of theirs; ms: how long (by the distance, if not said) */
const TEAM_LEAP={tituba:{inn:[['whirl',[3,4],0.2],['attack2',[12,13,14],0.8]],out:[['attack2',[1],0.15],['attack2',[2],0.6],['attack2',[2,1,0],0.25]],arc:34},
  tiny:{inn:[['attack',[6,7,8,9,10,11,6,7],1]],out:[['attack',[6,7,8,9,10,11],1]],arc:26}, ivy:{inn:[['attack',[4,5,6],1]],out:[['attack',[11,12,13,14],1]],arc:0},
  tex:{inn:[['attack',[5,6,7,8,9],1]],out:[['attack',[17,18,19,20,21,22,23],1]],arc:0}};
function teamHop(S,id,t,to,ms,inn){
  const p=S.pos[id], D=Math.hypot(to.x-p.x,to.y-p.y); if(!inn&&D<3&&!(p.up>1)) return t;
  if(id==='kaitlyn'){ const H=TEAM_HOP(), d=ms||clamp(H.ms[0]+D*H.ms[1]*0.6,H.ms[0],H.ms[2]), arc=clamp(D*0.17,12,WIDE?50:40), A=inn?H.in:H.out;
    A.forEach(([k,fr,sh,w0,w1,air])=>{ const a={x:p.x+(to.x-p.x)*w1,y:p.y+(to.y-p.y)*w1,up:0}; S.mv(id,t,d*sh,k,fr,{to:a,arc:air?arc:0,ease:'lin'}); t+=d*sh; }); return t; }
  if(id==='dracula'){ const d=ms||(inn?260:460); if(inn) return S.mv(id,t,d,'attack2',[2],{to,ease:'out'});
    const at=w=>({x:to.x+(p.x-to.x)*w,y:to.y+(p.y-to.y)*w,up:0}); [[0.44,0.42],[0,0.42]].forEach(([w,sh],i)=>{ S.do(t,()=>{ if(!(sfxAt('drac_dash')>0)) coatSweep(i?1.14:1); }); t=S.mv(id,t,d*sh,'attack2',[10],{to:at(w),ease:'out'}); t=S.mv(id,t,d*0.08,'attack2',[11],{}); }); return S.mv(id,t,70,'attack2',[12,13],{}); }
  if(id==='dizzy'){ const d=ms||clamp(D*2.6,300,900); return S.mv(id,t,d,'map',to.x>=p.x?'run_east':'run_west',{to,ease:'lin'}); }
  const L=TEAM_LEAP[id], d=ms||clamp(200+D*0.7,240,520); (inn?L.inn:L.out).forEach(([k,fr,sh],i,A)=>{ const w=A.slice(0,i+1).reduce((a,q)=>a+q[2],0), big=sh>=0.5; S.mv(id,t,d*sh,k,fr,{to:big?to:undefined,arc:big?L.arc:0}); t+=d*sh; }); if(S.pos[id].x!==to.x) S.pos[id]={...to}; return t; }
/* where somebody is at t, and what they look like: {x, y, up, k, i, flip, al, spin, sc} */
function teamAt(S,id,t){
  const L=S.seg[id]; if(!L) return null; let g=null; for(const q of L){ if(q.t0<=t) g=q; else break; } const h=S.home[id]; if(!g) return {x:h.x,y:h.y,up:0,k:null,i:0,al:1,sc:1,g:null};
  const o=g.o, raw=(t-g.t0)/Math.max(1,g.t1-g.t0), over=raw>=1, u=clamp(raw,0,1), e=o.ease==='lin'?u:o.ease==='in'?u*u:o.ease==='out'?1-Math.pow(1-u,2.4):u*u*(3-2*u), n=Array.isArray(g.fr)?g.fr.length:0;
  const live=!over||o.hold; return {x:g.a.x+(g.z.x-g.a.x)*e+(o.sway&&!over?Math.sin((t-g.t0)/(o.swayMs||230))*o.sway:0),y:g.a.y+(g.z.y-g.a.y)*e,up:g.a.up+(g.z.up-g.a.up)*e+(o.arc?Math.sin(u*Math.PI)*o.arc:0),
    k:live?g.k:null,i:!live?0:typeof g.fr==='function'?g.fr(t-g.t0,u):typeof g.fr==='string'?g.fr:n?g.fr[o.loop?Math.floor((t-g.t0)/o.loop)%n:Math.min(n-1,Math.floor(u*n))]:0,
    flip:live&&!!o.flip,al:o.a?o.a[0]+(o.a[1]-o.a[0])*u:1,spin:live&&o.spin?(o.spin[0]+(o.spin[1]-o.spin[0])*u)*TAU:0,sc:o.sc||1,g,ms:t-g.t0}; }
const teamNow=()=>{ const A=B&&B.anim; return A&&A.team&&A.t>=0?A:null; };
/* (wherever they've got to is where their healing, numbers and troubles show) */
let TEAM_FLAT=0;                         /* (but the party's window keeps its order) */
topDown=(was=>function(L){ TEAM_FLAT++; try{ return was(L); } finally{ TEAM_FLAT--; } })(topDown);
slotOf=(was=>function(id){ const A=TEAM_FLAT?null:teamNow(); if(!A||!A.team.seg[id]) return was(id); const s=teamAt(A.team,id,A.t); return {x:s.x,y:s.y-s.up,s:teamSize(s.y)}; })(slotOf);
/* what's due by now (drawBattleScene, once a frame) */
function teamTick(A){
  const S=A.team; S.tosses.forEach(q=>{ q.q.toss=A.t>=q.t0&&A.t<q.t1?q.fn((A.t-q.t0)/(q.t1-q.t0)):0; }); while(S.at<S.ev.length&&S.ev[S.at].t<=A.t){ const E=S.ev[S.at++]; if(!B||B.over&&B.over!=='win') return; if(E.hit) teamHit(S,E.hit); else E.fn(); } }
function teamHit(S,h){
  B.pending=Math.max(0,B.pending-1); if(B.over) return; const o=h.o, L=liveFoes(); let T;
  if(h.on==='all') T=L.length?L:[S.last||S.foes[0]]; else { let f=typeof h.on==='function'?h.on():h.on==='rand'?S.pick():h.on||S.f; if(!f||f.hp<=0&&!f.linger) f=L.length?L[ri(0,L.length-1)]:S.last||f; T=f?[f]:[]; }
  const A=B.anim; A.blow=!o.magic; A.heft=o.heft||1.25; S.last=T[0]; const ids=[].concat(h.by);
  T.forEach(f=>teamAs(ids[0],()=>{
    focus(f); if(has(ids[0],'blind')&&!o.sure&&Math.random()<0.5){ pop("miss",EX,EY-10,'#e8eef8'); hitSound('miss'); return; } if(!o.sure&&!o.magic&&dodged(f)) return;
    const base=S.x.pow*Math.max(S.x.base?S.x.base(f):0,S.who.reduce((a,id)=>a+teamBest(id,f,h.on==='all'),0)), dmg=Math.max(1,Math.round(base*h.share*S.k*(o.mul?o.mul(f):1)*rnd(0.93,1.07)));
    if(FX2&&o.mark) [].concat(o.mark).forEach(k=>markFoe(k,f,{...(o.jit?{jx:rnd(-12,12),jy:rnd(-12,12)}:{}),...(o.dir?{dir:o.dir,col:'#c8d8ff'}:{}),...(o.red?{red:true}:{})})); else if(!FX2) burst(EX-10,EY+16,'#ffe6a0',10,0.15);
    B.hitSnd=o.snd?[].concat(o.snd).map(k=>hitSound(k,o.vol||1)).some(Boolean):false; const fc=B.forceCrit; if(o.crit) B.forceCrit=true; B.critUp=o.critUp||0;
    let d=0; try{ d=hitFoe(f,dmg,""); } finally{ B.forceCrit=fc; B.critUp=0; } if(o.then) o.then(f,d||0); }));
  if(B&&!B.over){ B.log=tallyText()||B.log; finishLate(S.last); } }
/* its sky: drawn over the backdrop, behind everyone (drawBattleScene); `far`: a long way off, so the camera moving in hardly moves it */
function teamSky(A){ if(A.t<0) return; A.team.skies.forEach(k=>{ if(A.t<k.t0||A.t>=k.t1) return; const a=Math.min(1,(A.t-k.t0)/k.in,(k.t1-A.t)/k.out), x=FX0()-60, w=SCR_W+120, y=BAND_TOP()-60, h=BAND_BOT()-BAND_TOP()+160;
  b.save(); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; if(k.dark){ b.globalAlpha=a*k.dark; b.fillStyle=k.col||'#080a24'; b.fillRect(x,y,w,h); b.globalAlpha=1; } if(k.far&&B.camNow&&B.camNow.on){ const C=B.camNow; b.translate(C.fx,C.fy); b.scale(1/C.z,1/C.z); b.translate(-C.fx-C.dx,-C.fy-C.dy); camApply(b,C,0.12); } if(k.draw) k.draw(b,a,A.t-k.t0,(A.t-k.t0)/(k.t1-k.t0)); b.restore(); }); }
/* an effect sheet at {x,y} (y2: whose feet it's in step with), size across */
function teamFx(key,q,size,o={}){ if(!FX2||!haveSheet(key)||!q) return; const U={...sheetDef(key),sheet:key,...o}, [a,z]=fxRange(U), P=playSheet(U,q.x+U.dx*size,q.y+U.dy*size,size,a,z,o.x2,o.y2); P.d=o.d; return P; }

/* ---------- drawing them ---------- */
/* (dashParty, drawBattleScene: where each of the party is this frame, and copies of the quick ones behind) */
dashParty=(was=>function(L){ const A=teamNow(); if(!A) return was(L); const S=A.team;
  L.forEach(p=>{ const s=teamAt(S,p.id,A.t); if(!s) return; p.x=s.x; p.y=s.y; p.lift=s.up; p.free=!!s.g; if(s.al<=0.02) p.a=0; p.among=!!s.g&&s.x>S.home[p.id].x+30;
    if(FX2){ const g=[]; for(const [d,a] of [[96,0.12],[62,0.2],[30,0.32]]){ if(A.t<d) continue; const q=teamAt(S,p.id,A.t-d); if(q.k===s.k&&Math.hypot(q.x-s.x,(q.y-q.up)-(s.y-s.up))>11&&q.al>0.5) g.push({x:q.x,y:q.y-q.up,a,t:A.t-d}); } p.ghosts=g;
      if(s.g!==S['l'+p.id]){ const w=S['l'+p.id]; S['l'+p.id]=s.g; if(w&&w.o.arc>14||s.g&&s.g.o.arc>14) wayDust(s.x,s.y,p.id==='kaitlyn'||p.id==='dracula'?1:0.6); } } }); })(dashParty);
drawMember=(was=>function(c,id,x,y,k){ const A=teamNow(), S=A&&A.team; if(!S||!S.seg[id]||!standing(id)) return was(c,id,x,y,k); const s=teamAt(S,id,A.t); if(s.al<=0.02) return;
  const z=teamSize(s.y)*(MEMBER_SIZE[id]||1)*s.sc; c.save(); if(s.al<1) c.globalAlpha*=s.al; c.translate(x,y); c.scale(s.flip?-z:z,z); if(s.spin){ const m=(id==='kaitlyn'||id==='dracula'?-46:-22); c.translate(0,m); c.rotate(s.spin); c.translate(0,-m); }
  teamPose(c,id,s); c.restore(); })(drawMember);
function teamPose(c,id,s){
  if(typeof s.k==='function'){ s.k(c,s); return; }
  if(s.k==='map'){ teamMap(c,id,s); return; }
  if(!s.k){ drawStance(c,id,0,0); return; }
  if(id==='kaitlyn'){ drawBattleRow(c,s.k,s.i,0,0); return; }
  const a=PARTY_ART[id]&&PARTY_ART[id][s.k]; if(!a||!poseReady(a)||!a.f){ if(s.k==='ready'){ drawReady(c,id,0,0,s.ms); return; } drawStance(c,id,0,0); return; }
  partyFrame(c,a.f[clamp(s.i|0,0,a.f.length-1)],a.ax,a.ay,0,0); }
/* Dizzy's walking pictures, as big as she is in a fight (h: her height there; mouth: where she'd hold something, her own px) */
const DIZ_TEAM=73/62;
function teamMap(c,id,s){ const im=dizzyMapImg(), R=im&&DIZZY_MAP.rows[s.i], i=R?Math.floor((s.g.o.still?0:s.ms)/(s.g.o.pace||42))%R.length:0; if(!R){ drawStance(c,id,0,0); return; }
  const [sx,sy,w,h,ox,oy]=R[i], k=2/SC*DIZ_TEAM; c.save(); c.scale(k,k); c.imageSmoothingEnabled=true; c.drawImage(im,sx,sy,w,h,ox,oy,w,h); if(s.g.o.mouth){ const m=(MOUTHS.dizzy[s.i]||[])[i]; if(m) s.g.o.mouth(c,m); } c.restore(); }
/* its own things, in step with everyone (after the effects: drawToss) */
drawToss=(was=>function(){ was(); const A=teamNow(); if(!A) return; const S=A.team, L=S.props.filter(p=>A.t>=p.t0&&A.t<p.t1); if(!L.length) return;
  inDepth(L.map(p=>({y:typeof p.y==='function'?p.y(A.t):p.y,f:()=>{ b.save(); p.draw(b,(A.t-p.t0)/(p.t1-p.t0),A.t-p.t0); b.restore(); }}))); })(drawToss);
/* the camera: all of them where they are now, and the pest (or all of them) */
camTarget=(was=>function(){ const W=B.camWant; if(!W||!W.team||B.finisher) return was(); const A=teamNow(), S=A&&A.team, P=W.team.map(id=>{ const s=S?teamAt(S,id,A.t):slotOf(id); return [s.x,s.y-(s.up||0)*0.6-46]; }), L=liveFoes();
  if(A&&!(S.x.tgt==='party'||S.x.tgt==='us')) (W.f&&W.f.hp>0?[W.f]:L).forEach(f=>{ const r=foeBox(f); P.push([r.x+r.w/2,r.y+r.h/2]); });
  const xs=P.map(p=>p[0]), ys=P.map(p=>p[1]), w=Math.max(...xs)-Math.min(...xs)+130, z=clamp(SCR_W*0.8/w,1,S&&S.x.cam||1+CAM_ZOOM*0.95); return {x:(Math.min(...xs)+Math.max(...xs))/2,y:(Math.min(...ys)+Math.max(...ys))/2,z}; })(camTarget);

/* ---------- the cut-in: a band split between their faces, and its name ---------- */
const TEAM_COL={kaitlyn:['#1e4a2a','#4f9a54'],ivy:['#28401a','#7f9a34'],tiny:['#4a341a','#b08a4a'],tituba:['#2a1a3a','#7a58b8'],tex:['#2c3416','#7a8a3e'],dracula:['#3a1018','#a8303c'],dizzy:['#3a2c20','#9a7a5a']};
function teamCutin(x,who){
  const face=id=>id!=='kaitlyn'?(x.faces&&x.faces[id]||id):suited()?'kaitlyn-bikini-battle':x.kface||'kaitlyn-determined';
  B.cutin={team:who.slice().sort((a,z)=>(a!=='kaitlyn')-(z!=='kaitlyn')),faces:who.reduce((o,id)=>(o[id]=face(id),o),{}),name:x.name,t:0,star:!!B.inspire}; sfxAt('team_up'); }
drawCutin=(was=>function(dt){ const U=B&&B.cutin; if(!U||!U.team) return was(dt); U.t+=dt; if(U.t>=TEAM_CUT){ B.cutin=null; return; }
  const t=U.t, T0=BAND_TOP(), T1=BAND_BOT(), n=U.team.length, cy=T0+(T1-T0)*(WIDE?0.33:0.36), BH=WIDE?104:n>2?84:92, W=SCR_W*1.3, o=clamp((t-TEAM_CUT+240)/240,0,1), h=BH*(1-o*o)*easeOut(t/120); if(h<1) return;
  m.save(); m.scale(SC,SC); m.translate(LW/2,cy); m.fillStyle='rgba(8,12,30,'+(0.42*Math.min(1,t/140)*(1-o))+')'; m.fillRect(-SCR_W,-LH*2,SCR_W*2,LH*4); m.rotate(-0.06);
  m.fillStyle='rgba(255,255,255,.92)'; m.fillRect(-W/2,-h/2-2.5,W,h+5); const S=13, w=(SCR_W+30), X=i=>-w/2+w*i/n;
  for(let i=0;i<n;i++){ const id=U.team[i], col=TEAM_COL[id]||TEAM_COL.kaitlyn, k=easeOut((t-i*70)/230), side=i%2?1:-1, x0=i?X(i):-W/2, x1=i<n-1?X(i+1):W/2, off=(1-k)*side*SCR_W*0.6+o*o*side*SCR_W*0.8;
    m.save(); m.beginPath(); m.moveTo(x0+S,-h/2); m.lineTo(x1+S,-h/2); m.lineTo(x1-S,h/2); m.lineTo(x0-S,h/2); m.closePath(); m.clip();
    const a=Math.max(x0,-SCR_W/2), z=Math.min(x1,SCR_W/2), g=m.createLinearGradient(a,0,z,0); g.addColorStop(0,col[i%2]); g.addColorStop(1,col[1-i%2]); m.fillStyle=g; m.fillRect(x0-S,-h/2,x1-x0+S*2,h);
    m.fillStyle='rgba(255,255,255,.09)'; for(let j=-1,q=Math.ceil((x1-x0)/34)+2;j<q;j++){ const X1=x0+j*34+(t*0.05*side)%34; m.beginPath(); m.moveTo(X1,-h/2); m.lineTo(X1+11,-h/2); m.lineTo(X1-7,h/2); m.lineTo(X1-18,h/2); m.fill(); }
    const im=portraitImg(U.faces[id])||portraitImg(id), fr=im&&cutinFrame(im); if(fr){ const ph=BH/fr.h, pw=ph*im.naturalWidth/im.naturalHeight, mx=(a+z)/2-side*t*0.006+off; m.imageSmoothingEnabled=true; m.imageSmoothingQuality='high'; m.drawImage(im,mx-fr.cx*pw,-BH/2-fr.top*ph,pw,ph); }
    m.restore(); if(i){ m.strokeStyle='#fff'; m.lineWidth=2.6; m.beginPath(); m.moveTo(x0+S,-h/2); m.lineTo(x0-S,h/2); m.stroke(); } }
  /* its name under it, and what it is over it */
  const nk=clamp((t-170)/200,0,1), al=nk*(1-o), nm=U.name.toUpperCase(); let fs=WIDE?38:33; m.font='italic bold '+fs+'px '+FONT; while(fs>16&&m.measureText(nm).width>(WIDE?SCR_W*0.7:LW*0.92)){ fs--; m.font='italic bold '+fs+'px '+FONT; }
  m.textAlign='center'; m.lineJoin='round'; m.globalAlpha=al; const pop1=1+0.35*Math.pow(1-nk,2); m.save(); m.translate(0,BH/2+fs*0.95); m.scale(pop1,pop1); m.lineWidth=6.5; m.strokeStyle='#1a1430'; m.strokeText(nm,0,0); m.fillStyle='#ffe27a'; m.fillText(nm,0,0); m.restore();
  m.font='italic bold 16px '+FONT; m.lineWidth=4.5; m.strokeStyle='#1a1430'; const tag=U.star?"TEAM UP!  INSPIRED!":"TEAM UP!"; m.strokeText(tag,0,-BH/2-9); m.fillStyle=U.star?'#ffb8e8':'#fff'; m.fillText(tag,0,-BH/2-9); m.globalAlpha=1; m.restore(); })(drawCutin);

/* ---------- learning them ---------- */
/* a fight won: counted for everyone who came through it, in twos and threes */
winFight=(was=>function(){ const had=B.over, r=was.apply(this,arguments); if(!had&&B.over==='win'&&!NO_TEAM_COUNT()) teamCount(B.party.filter(standing)); return r; })(winFight);
const NO_TEAM_COUNT=()=>!!B.jr;                          /* (sparring with Panama Jr. leaves everyone as they were) */
function teamCount(L){ const N=teamData().n, add=q=>{ const k=teamKey(q); N[k]=(N[k]||0)+1; }; for(let i=0;i<L.length;i++) for(let j=i+1;j<L.length;j++){ add([L[i],L[j]]); for(let k=j+1;k<L.length;k++) add([L[i],L[j],L[k]]); } if(L.length===5&&L.includes('kaitlyn')) N.five=(N.five||0)+1; teamCheck(); }
const teamFights=x=>teamData().n[teamKey(x.who)]||0;
/* any that have been earned by now: kept, and to be told about (quiet: without a word) */
function teamCheck(quiet){ if(teamTests()) return; const T=teamData(); TEAMS.forEach(x=>{ if(T.k[x.id]||x.when||(x.any?!teamAll()||!(T.n.five>0):!x.who.every(teamMet))||!x.free&&!x.any&&(teamFights(x)<x.fights||!teamSkills(x))) return; T.k[x.id]=1; if(!quiet) T.w.push(x.id); }); if(T.w.length||T.old) teamNewsSoon(); }
/* the scene: what they've worked out, once she's free to notice */
let TEAM_NEWS=0; function teamNewsSoon(){ clearTimeout(TEAM_NEWS); TEAM_NEWS=setTimeout(teamNews,900); }
const teamFree=()=>mapFree()&&!B&&!ask&&!LV_UPS.length&&!openingOn()&&!endingOn()&&!withoutKait()&&!tourOn()&&!(typeof dungHeld==='function'&&dungHeld())&&!(G.msgT>400);
function teamNews(){
  const T=teamData(); if(!T.w.length&&!T.old) return; if(!teamFree()){ teamNewsSoon(); return; }
  if(T.old){ delete T.old; const L=T.w.map(teamOf).filter(Boolean); T.w=[]; if(!L.length) return; playStory([{popup:L.length>1?"All those fights side by side: they've worked out "+L.length+" team attacks! They're under Team Up in a fight, and at the end of everyone's Skills.":teamName(L[0].who)+" have a team attack: "+L[0].name+"! It's under Team Up in a fight."}]); return; }
  const x=teamOf(T.w.shift()); if(x&&T.k[x.id]) playStory([{popup:(x.any?"All five of them":teamName(x.who))+" worked something out: "+x.name+"!"+(Object.keys(T.k).length>1?"":"  It's under Team Up in a fight.")},...(typeof x.learn==='function'?x.learn():x.learn||[])]); if(T.w.length) teamNewsSoon(); }
/* a save from before team attacks: the fights its levels stand for (about two and a half a level past the 8th) */
function teamOldSave(){ const T=teamData(); TEAMS.forEach(x=>{ if(!x.who||x.any||!x.who.every(teamMet)) return; const lv=Math.min(...x.who.map(id=>member(id).lv)), n=Math.max(0,Math.round((lv-8)*2.6)); T.n[teamKey(x.who)]=n; }); if(teamAll()) T.n.five=1; T.old=1; teamCheck(); if(!T.w.length) delete T.old; }
saveObj=(was=>function(){ const o=was.apply(this,arguments), T=teamData(); o.tu={n:T.n,k:T.k,u:T.u,w:T.w,...(T.old?{old:1}:{})}; return o; })(saveObj);
applySave=(was=>function(o){ const r=was.apply(this,arguments), q=o&&o.tu; G.team=q?{n:{...q.n},k:{...q.k},u:{...q.u},w:(q.w||[]).slice(),...(q.old?{old:1}:{})}:null; if(!teamTests()){ if(q) teamCheck(); else if(typeof FRESH_SAVE==='undefined'||o!==FRESH_SAVE) teamOldSave(); else teamData(); } return r; })(applySave);
/* (a new skill can be the last thing one was waiting for) */
addXpTo=(was=>function(id,n){ const l=member(id)&&member(id).lv, r=was.apply(this,arguments); if(member(id)&&member(id).lv>l&&!B) teamCheck(); return r; })(addXpTo);
/* what's on somebody's Skills page after their own: what they know with those who've joined, and a "????" for each still to come (10-menu-pause.js) */
const teamBook=id=>TEAMS.filter(x=>x.any?teamAll():!x.when&&x.who.includes(id)&&x.who.every(teamMet)).map(x=>({team:x,name:x.name,lv:0,desc:x.desc,with:x.who.filter(m=>m!==id)}));
const teamWith=s=>s.team.any?"all of them":teamName(s.with);
/* its row on the Skills page: a little heart, its name, who with, and what it costs (10-menu-pause.js) */
function teamRow(s,P,y,h,sel){ const x=s.team, ok=teamKnown(x), yy=y+h*0.68, c=ok?teamCost(x):teamFights(x)<x.fights?teamFights(x)+"/"+x.fights:"", w="with "+teamWith(s), cw=c?TW(c,ez(15,13))+10:0, nm=ok?x.name:"????", fs=ez(18,14.5), room=P.w-56-cw, ws=ez(13.5,11.5), nw=Math.min(TW(nm,fs,sel),room);
  TSfit(nm,P.x+44,yy,room,fs,ok?'#ffc8dc':'#7c84b0',null,sel); if(room-nw>TW(w,ws)+14) TS(w,P.x+P.w-14-cw,yy,ws,'#aab6e8','right'); if(c) TS(c,P.x+P.w-12,yy,ez(15,13),ok?'#a8d8ff':'#8a94c4','right'); }
/* what's still in the way of one: "12 of 25 fights together.  Kaitlyn has a move still to learn." */
const teamToGo=x=>{ if(x.any) return "Win a fight with all five of them still standing."; const n=teamFights(x), W=[...new Set((x.needs||[]).filter(([id,k])=>!knowsSkill(id,skillBook(id).find(s=>s.id===k)||{lv:99})).map(q=>q[0]))]; return (n<x.fights?n+" of "+x.fights+" fights together.":"They've had plenty of fights together.")+(W.length?"  "+teamName(W)+(W.length>1?" each have":" has")+" a move still to learn.":""); };
const teamFoot=s=>{ const x=s.team, w="With "+teamWith(s); return teamKnown(x)?[x.name+"  ·  "+teamCost(x),w+". "+x.desc]:["????",w+". "+teamToGo(x)]; };

/* ---------- trying them ---------- */
function teamTest(id,lv,foes){
  if(!teamTests()) return "Open the game with ?alltest first."; const x=teamOf(id); if(!x) return TEAMS.map(q=>q.id).join(', '); story=null; ask=null; B=null; G.scene='world';
  if((x.who||[]).includes('dizzy')&&!G.allies.dizzy) joinDizzy(lv||G.player.lv); const five=['tituba','ivy','kaitlyn','tiny','tex']; let P=x.any?five:five.filter(m=>x.who.includes(m)||m==='kaitlyn'); x.who&&x.who.forEach(m=>{ if(!P.includes(m)) P.push(m); });
  if(!x.any) for(const m of five) if(P.length<4&&!P.includes(m)) P.push(m); G.slots=[null,null,null,null,null]; const at={kaitlyn:2}; let i=0; P.forEach(m=>{ if(m==='kaitlyn'){ G.slots[2]=m; return; } while(i===2) i++; G.slots[i++]=m; }); G.party=G.slots.filter(Boolean); partySlots(); if(lv) G.party.forEach(m=>{ member(m).lv=lv; refitMember(m); });
  G.party.forEach(m=>{ const M=member(m); M.hp=M.maxhp=statOf(m,'hp'); M.mp=memberMaxMp(m); }); const n=foes||(x.tgt==='foe'?2:3), kinds=['wolf','badger','owl','turkey','moose'].slice(0,n); startBattle({species:'wolf',lv:lv||pestLevel('wolf'),x:0,y:0},kinds); if(x.start) x.start(); return x.name; }
{ const q=/[?&]team=(\w+)/.exec(location.search); if(q&&teamTests()){ const iv=setInterval(()=>{ try{ if(typeof G!=='undefined'&&G&&G.scene==='world'&&!B&&!story&&assetsReady>=3){ clearInterval(iv); setTimeout(()=>teamTest(q[1]),600); } }catch(e){} },300); } }
