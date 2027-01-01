/* 103-beach-finds.js: things to pick up on the beach, and junk to fish up (the user's, drafts/beach-and-deep-woods-draft.md; built Dec 25, 2026).
   - The beach: BEACH_N spots a day on the sand (BEACH_STORM more the morning after rain or a storm, when there's driftwood about), each with
     something from BEACH_FINDS: [good, how likely, seasons (all if left out)]. At most one message in a bottle and one shark tooth a day.
     Gathered as on the mountain (gatherSpots, gatherPicked and gatherAt in 17-places.js ask beachSpots and beachAt).
   - Junk: now and then (JUNK_P) what's on the hook, in either water, is a can or a boot, or once in a while the Rare Can. It's no fish: no
     record, no place on Cap'n's wall, nothing toward the fishing goals; none in the Fishing Derby. JUNK_SAYS: the line under each.
   To see it: ?alltest, then beachTest() or junkTest('oldboot') in the console. */
Object.assign(GOODS,{
  seaweed:{name:"Seaweed",value:10,kind:'drop',col:'#5a8a3a',flavor:"Chason says it's full of iodine. It's also full of sand."},
  fossiltooth:{name:"Fossil Shark Tooth",value:90,kind:'drop',col:'#6a6460',flavor:"Older than the beach it washed up on. Whoever lost it grew another one the same week."},
  oldcan:{name:"Can",value:2,kind:'drop',power:0.3,junk:true,col:'#a89080',flavor:"Not a rare one."},
  oldboot:{name:"Boot",value:3,kind:'drop',power:0.55,junk:true,col:'#6a5238',flavor:"The left one. The right one's still out there, living its life."}});
Object.assign(GOODS.rarecan,{power:0.3,junk:true});
['scallop','conch','sanddollar','fossiltooth','bottlenote','heronplume','turtlescute','button','bottlecap','shellshard'].forEach(k=>{ GOODS[k].one=true; });          /* ("Found a Conch Shell!", but "Found Driftwood!") */
if(LOVES["Cap'n"]&&!LOVES["Cap'n"].includes('fossiltooth')) LOVES["Cap'n"].push('fossiltooth');

/* ---------- the beach ---------- */
const BEACH_N=7, BEACH_STORM=3;
const BEACH_FINDS=[['scallop',4],['conch',3],['sanddollar',4,['spring','summer']],['driftwood',4],['seaglass',3],['amberglass',1],['seaweed',4,['spring','summer']],['beachplum',3,['summer','fall']],['fossiltooth',0.8],['bottlenote',0.35]];
const BEACH_ONE=['fossiltooth','bottlenote','amberglass'];
/* (hidden under something that stands in front of it: a palm's leaves, a roof) */
function beachHid(x,y,area='beach'){ const P=typeof PROPS!=='undefined'&&PROPS[propKey(area)]; if(!P) return false; const k=P.w/placeW(PLACES[area]), X=x*k, Y=(y-8)*k; return P.list.some(l=>l[6]>y*k&&X>l[4]-6*k&&X<l[4]+l[2]+6*k&&Y>l[5]-6*k&&Y<l[5]+l[3]+4*k); }
/* the ground she can get to, on a grid of 8 px, from where she comes in, without going over a way out (the user, Dec 31: things lay on the graveyard's ways
   out, or past them, where going for one took her off the map); findOk: nothing's put within FIND_OUT px of one either (every place's finds ask it, the
   mountain's and the forest's in 17-places.js and 26-items.js too) */
const FIND_OUT=32, findsReady=area=>!!placeCol(area)&&!!AREA_ZONE[area];
let REACH_KEY='', REACH=null;
function findOk(area,x,y){ const k=area+G.day; if(REACH_KEY!==k){ REACH_KEY=k; REACH=new Set(beachGround(area).map(([a,b])=>a/8*1e4+b/8)); } return REACH.has(Math.round(x/8)*1e4+Math.round(y/8))&&!areaZoneAt(area,x,y,FIND_OUT); }
function beachGround(area='beach'){ const M=PLACES[area], g=8, W=Math.ceil(placeW(M)/g), H=Math.ceil(placeH(M)/g), seen=new Uint8Array(W*H), a=Object.values(M.arrive||{}).find(p=>!placeSolidIn(area,p.x,p.y+9))||{x:200,y:200}, open=(i,j)=>i>=0&&j>=0&&i<W&&j<H&&!placeSolidIn(area,i*g,j*g)&&!areaZoneAt(area,i*g,j*g,0);
  const Q=[], put=(i,j)=>{ if(open(i,j)&&!seen[j*W+i]){ seen[j*W+i]=1; Q.push([i,j]); } }; put(Math.round(a.x/g),Math.round((a.y+9)/g));
  for(let j=0;j<H;j++) for(let i=0;i<W;i++) if(areaZoneAt(area,i*g,j*g,0)){ put(i+1,j); put(i-1,j); put(i,j+1); put(i,j-1); }        /* (in from every way in) */
  for(let q=0;q<Q.length;q++){ const [i,j]=Q[q]; for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){ const x=i+u, y=j+v; if(open(x,y)&&!seen[y*W+x]){ seen[y*W+x]=1; Q.push([x,y]); } } } return Q.map(([i,j])=>[i*g,j*g]); }
function beachSpots(){
  const D=G.daily; if(D.bday===G.day&&D.bspots) return D.bspots; if(!findsReady('beach')||(typeof PROPS!=='undefined'&&!PROPS[propKey('beach')])) return null;
  if(D.bday!==G.day) D.bpicked=[]; D.bday=G.day;
  let s=(G.day*52711+(G.wxSeed||0)%9973+19)%2147483647; const rr=()=>{ s=(s*16807)%2147483647; return s/2147483647; }; rr();
  const storm=G.day>1&&['rain','storm'].includes(wxOf(G.day-1)), F=BEACH_FINDS.filter(f=>!f[2]||f[2].includes(season())), had=[], S=beachGround(), out=[], ways=Object.values(PLACES.beach.arrive||{});
  const area=G.area; G.area='beach';                              /* (onPlanks goes by where she is) */
  try{ for(let i=0;i<3000&&out.length<BEACH_N+(storm?BEACH_STORM:0);i++){ const [x,y]=S[Math.floor(rr()*S.length)]; if(onPlanks(x,y)||beachHid(x,y)||areaZoneAt('beach',x,y,FIND_OUT)||ways.some(w=>Math.hypot(w.x-x,w.y-y)<46)||(typeof CABANA!=='undefined'&&Math.hypot(CABANA.x-x,CABANA.y-y)<40)) continue;
      if([[-10,0],[10,0],[0,-8]].some(([u,v])=>placeSolidIn('beach',x+u,y+v))||out.some(o=>Math.hypot(o[0]-x,o[1]-y)<85)) continue;
      const L=F.filter(f=>!had.includes(f[0])), w=f=>f[1]*(storm&&f[0]==='driftwood'?2.5:1); let t=L.reduce((a,f)=>a+w(f),0)*rr(), k=L[0][0]; for(const f of L){ t-=w(f); if(t<=0){ k=f[0]; break; } }
      if(BEACH_ONE.includes(k)) had.push(k); out.push([x,y,k]); } } finally{ G.area=area; }
  return D.bspots=out; }
const beachPicked=()=>G.daily.bpicked||(G.daily.bpicked=[]);
const beachAt=i=>{ const S=G.daily.bspots; return S&&S[i]&&GOODS[S[i][2]]&&!beachPicked().includes(i)?S[i][2]:null; };
function beachTest(){ G.daily.bday=0; G.daily.bspots=null; G.indoors=false; G.scene='world'; G.area='beach'; const a=Object.values(PLACES.beach.arrive)[0]; place(a.x,a.y,4); return (beachSpots()||[]).map(q=>q.join(' ')); }

/* ---------- the Deeper Woods ---------- */
/* a few finds a day where she can walk: the Deep Forest's own forage for the season, now and then an owl's feather, and rarely a truffle */
const DEEP_N=5, DEEP_FINDS=()=>Object.keys(GOODS).filter(k=>GOODS[k].kind==='forage'&&!GOODS[k].rare&&GOODS[k].season===season()&&GOODS[k].where==='forest').map(k=>[k,4]).concat([['owlfeather',1.6],['truffle',0.7]]);
function deepSpots(){ const D=G.daily; if(D.dwday===G.day&&D.dwspots) return D.dwspots; if(!findsReady('deepwoods')||(typeof PROPS!=='undefined'&&!PROPS[propKey('deepwoods')])) return null;
  if(D.dwday!==G.day) D.dwpicked=[]; D.dwday=G.day; let s=(G.day*39119+(G.wxSeed||0)%7919+53)%2147483647; const rr=()=>{ s=(s*16807)%2147483647; return s/2147483647; }; rr();
  const S=beachGround('deepwoods'), F=DEEP_FINDS(), out=[]; for(let i=0;i<3000&&out.length<DEEP_N;i++){ const [x,y]=S[Math.floor(rr()*S.length)];
    if(areaZoneAt('deepwoods',x,y,FIND_OUT)||y>370&&y<430||beachHid(x,y,'deepwoods')||          /* (y: not on the stream's stepping stones) */
      [[380,196],[288,612]].some(w=>Math.hypot(w[0]-x,w[1]-y)<44)||[[-9,0],[9,0],[0,-8]].some(([u,v])=>placeSolidIn('deepwoods',x+u,y+v))||out.some(o=>Math.hypot(o[0]-x,o[1]-y)<60)||CHESTS.some(c=>c.area==='deepwoods'&&Math.hypot(c.x-x,c.y-y)<34)) continue;
    let t=F.reduce((a,f)=>a+f[1],0)*rr(), k=F[0][0]; for(const f of F){ t-=f[1]; if(t<=0){ k=f[0]; break; } } if(k==='truffle'&&out.some(o=>o[2]===k)) k=F[0][0]; out.push([x,y,k]); }
  return D.dwspots=out; }
const deepPicked=()=>G.daily.dwpicked||(G.daily.dwpicked=[]);
const deepAt=i=>{ const S=G.daily.dwspots; return S&&S[i]&&GOODS[S[i][2]]&&!deepPicked().includes(i)?S[i][2]:null; };

/* ---------- Cypress Slough and the Back Lane (Dec 26) ---------- */
/* a few finds a day in each: `n` how many, `ok` where they may lie (in the slough only on its two banks, never on the planks), `finds` as the beach's; one of each in `one` a day */
const WILD_FINDS={
  swamp:{n:4,ok:(x,y)=>x<176&&y<344||x>1044&&y>600,one:['turtlescute','heronplume'],finds:[['blackberry',4,['summer','fall']],['violet',3,['spring']],['mint',3,['spring','summer']],['driftwood',3],['turkeytail',2.5,['fall','winter']],['shellshard',2],['heronplume',1.2],['turtlescute',0.6]]},
  backlane:{n:5,ok:()=>true,paved:(x,y)=>((x-620)/240)**2+((y-440)/152)**2<1||x>845&&!(y>495&&x<985),one:['seaglass','bottlecap'],finds:[['daisy',4,['spring']],['violet',3,['spring']],['wildberry',2,['spring']],['raspberry',3,['summer']],['blackberry',3,['summer']],['mint',2,['summer']],['chestnut',4,['fall']],['pinecone',3,['fall','winter']],['winterberry',3,['winter']],['button',2],['bottlecap',0.7],['seaglass',0.6]]}};
/* Bayside Park and the graveyard (the user, Dec 28: more of a reason to go): things found nowhere else, by season. `fits`: shells on the sand, and what grows on the grass */
Object.assign(GOODS,{
  spanishmoss:{name:"Spanish Moss",value:12,kind:'forage',where:'bayside',col:'#9aa890',flavor:"It isn't Spanish, and it isn't moss. It's doing very well anyway."},
  magnolia:{name:"Magnolia Blossom",value:30,kind:'forage',where:'bayside',season:'spring',col:'#f6eed8',flavor:"As big as a dinner plate, and it knows it."},
  pecans:{name:"Pecans",value:26,kind:'forage',where:'bayside',season:'fall',col:'#9a5a30',eat:{hp:20},flavor:"There are two ways to say it. Families have split up over less."},
  ghostpipe:{name:"Ghost Pipes",value:38,kind:'forage',where:'graveyard',season:'summer',col:'#dce4f4',flavor:"There's no green in it anywhere. Whatever it's living on, it isn't sunlight."},
  spiderlily:{name:"Red Spider Lily",value:34,kind:'forage',where:'graveyard',season:'fall',col:'#d82a30',flavor:"Comes up overnight, where there was nothing yesterday. Nobody ever sees it arrive."},
  camellia:{name:"Camellia",value:32,kind:'forage',where:'graveyard',season:'winter',col:'#f0607a',flavor:"Everything else has gone to bed. It's just getting started."}});
['magnolia','spiderlily','camellia'].forEach(k=>{ GOODS[k].one=true; });
for(const [n,...k] of [['Ruby','magnolia'],['Gerald','pecans','camellia'],['Sister Colette','ghostpipe'],['Dracula','spiderlily'],['Ginger','camellia']]) if(LOVES[n]) LOVES[n].push(...k.filter(q=>!LOVES[n].includes(q)));
WILD_FINDS.bayside={n:6,gap:85,ok:(x,y)=>!onPlanks(x,y)&&!(typeof PARK_ROOF!=='undefined'&&x>PARK_ROOF.under[0]&&x<PARK_ROOF.under[2]&&y>PARK_ROOF.under[1]&&y<PARK_ROOF.under[3]),fits:(k,x,y)=>(GOODS[k].kind==='forage'||k==='heronplume')!==onBaySand(x,y),one:['heronplume','seaglass','conch'],
  finds:[['spanishmoss',4],['magnolia',5,['spring','summer']],['pecans',5,['fall','winter']],['daisy',2,['spring']],['heronplume',0.8],['scallop',3],['driftwood',3],['shellshard',2],['conch',1],['seaglass',1]]};
WILD_FINDS.graveyard={n:5,gap:95,ok:(x,y)=>!(typeof SUN_GRAVE!=='undefined'&&Math.hypot(x-SUN_GRAVE[0],y-SUN_GRAVE[1])<44),one:['blackfeather','button'],
  finds:[['violet',5,['spring']],['daisy',2,['spring']],['ghostpipe',5,['summer']],['mint',2,['summer']],['spiderlily',5,['fall']],['chestnut',2,['fall']],['camellia',5,['winter']],['pinecone',2,['winter']],['blackfeather',1.2],['button',0.8]]};
const wildDay=k=>{ const D=G.daily, W=D.wild&&D.wild.day===G.day?D.wild:(D.wild={day:G.day}); return W[k]||(W[k]={s:null,p:[]}); };
function wildSpots(k=G.area){ const Q=WILD_FINDS[k], D=wildDay(k); if(D.s) return D.s; if(!findsReady(k)||(typeof PROPS!=='undefined'&&!PROPS[propKey(k)])) return null;
  let s=(G.day*44017+(G.wxSeed||0)%8191+k.length*977)%2147483647; const rr=()=>{ s=(s*16807)%2147483647; return s/2147483647; }; rr();
  const S=beachGround(k).filter(([x,y])=>Q.ok(x,y)), F=Q.finds.filter(f=>!f[2]||f[2].includes(season())), out=[], ways=Object.values(PLACES[k].arrive||{}); if(!S.length) return D.s=out;
  for(let i=0;i<2000&&out.length<Q.n;i++){ const [x,y]=S[Math.floor(rr()*S.length)];
    if(areaZoneAt(k,x,y,FIND_OUT)||beachHid(x,y,k)||ways.some(w=>Math.hypot(w.x-x,w.y-y)<48)||[[-10,0],[10,0],[0,-8]].some(([u,v])=>placeSolidIn(k,x+u,y+v))||out.some(o=>Math.hypot(o[0]-x,o[1]-y)<(Q.gap||(k==='swamp'?56:120)))||CHESTS.some(c=>c.area===k&&Math.hypot(c.x-x,c.y-y)<36)) continue;
    const pv=Q.paved&&Q.paved(x,y), L=F.filter(f=>!(Q.one.includes(f[0])&&out.some(o=>o[2]===f[0]))&&!(pv&&GOODS[f[0]].kind==='forage')&&(!Q.fits||Q.fits(f[0],x,y))); if(!L.length) continue; if(pv&&out.some(o=>Q.paved(o[0],o[1]))) continue;         /* (nothing grows out of the paving: at most one lost thing lies on it) */
    let t=L.reduce((a,f)=>a+f[1],0)*rr(), g=L[0][0]; for(const f of L){ t-=f[1]; if(t<=0){ g=f[0]; break; } } out.push([x,y,g]); }
  return D.s=out; }
const wildPicked=()=>wildDay(G.area).p;
const wildAt=i=>{ const S=wildDay(G.area).s; return S&&S[i]&&GOODS[S[i][2]]&&!wildPicked().includes(i)?S[i][2]:null; };

/* ---------- junk ---------- */
if(DISLIKES.Dracula) DISLIKES.Dracula.push('oldboot');      /* (what a peasant would give; the rest of his are in 93-catacombs.js, which loads before there are any boots) */
const JUNK_P=0.06, JUNK_RARE=0.12, JUNK_SAYS={oldcan:"It didn't put up much of a fight.",oldboot:"Size eleven. Somewhere there's a wet sock.",rarecan:"A limited edition. Look at it shine."};
Object.assign(FISH_SIZE,{oldcan:[4,5,5.5],oldboot:[11,12,13],rarecan:[4,5,5.5]}); Object.assign(FISH_LEAPS,{oldcan:0,oldboot:0,rarecan:0}); FISH_FACES_OUT.push('oldcan','oldboot','rarecan');
let junkNext=null;
pickFish=(was=>function(){ const j=junkNext; junkNext=null; if(j) return j; if(!(typeof derbyOn==='function'&&derbyOn())&&Math.random()<JUNK_P) return Math.random()<JUNK_RARE?'rarecan':Math.random()<0.5?'oldcan':'oldboot'; return was.apply(this,arguments); })(pickFish);
const isJunk=k=>!!(GOODS[k]&&GOODS[k].junk);
function junkTest(k='oldboot'){ junkNext=k; return "The next bite's a "+GOODS[k].name+": go fishing."; }
