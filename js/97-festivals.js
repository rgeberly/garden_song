/* ================================================================
   THE SEASONS' FESTIVALS (Dec 24, 2026; the plan the user liked: drafts/festivals-christmas-rhythm-draft.md, part 1)
   The Holiday of spring, summer and fall (winter's is Christmas: 86-christmas.js). 24-festivals.js has their names, days, bunting
   and the calendar's flag; what happens at them is all here.
   - Everyone in the village is about the fair from 9 AM to 9 PM (FEST_SPOTS, folkHere), the shops shut meanwhile (festAway): on
     the plaza in spring and fall, on the beach in summer. In fall they're at the Tipsy Toad from 7 (Raisin Hell).
   - Three contests, in any order, 9 AM to 6 PM (FZ_ORDER): at the booth, or from whoever runs each. Each is once for its ribbon,
     then as often as she likes for fun. Three townsfolk go first, in front of her, the scoreboard moving as they do.
   - Prizes: a ribbon for first, second and third (FZ_PRIZE), and once all three are done the festival's cup, most ribbons winning
     (blue 3, red 2, yellow 1). They hang on the shelf at home for good (RIBBON_WALL).
   - The rivals get FZ_BETTER better a year. Sister Colette enters one contest a year (FZ_COLETTE), can't be beaten, and is gone
     before the ribbon, so it goes to whoever's next. She's never explained.
   - The fair stall (TOWN_SHOPS.fair): things found only that day.
   - The evening: something with no score (spring's lanterns, summer's fireworks), or fall's Raisin Hell.
   Kept in G.fest (save key fs) by festival and year, as it always was: 'harvest1': {place, entry} from before, and now
   {place, r:{<contest>:{p, sc}}, cup}: place is the whole festival's, set as the cup's given.
   A contest is an entry in FZG (scene 'fest', FZ its state): who runs it, its rivals, and its own start, tick, press and draw.
   The words are all in FESTW and in each contest's rivals. To try one: festTest('fall'|'spring'|'summer', what) in the test modes
   (what: a contest's id, 'all', 'cup', 'evening', 'shelf'), or &fest=fall in the address.
   ================================================================ */
const FESTW={
  spring:{open:["Welcome to the Blossom Festival! Everything that can bloom is showing off, so you may as well.","Three contests, any order. Do try the flower one. I'm judging it, and I've been looking forward to it since the last one."],back:"What'll it be, Kaitlyn?",
    night:"The contests are done for the day. There are lanterns by the fountain at seven. You should come."},
  summer:{open:["Ahoy! Welcome to the Fishin' Derby! Three contests, one ocean, no lifeguard.","Do 'em in any order you like. Biggest talker wins nothin'. I've checked."],back:"What'll it be, googan?",
    night:"Contests are done. Stick around for the fireworks at seven. I'm not allowed to light 'em anymore."},
  fall:{open:["Welcome to the Harvest Fair, sis! Three contests. Any order. Hydrate.","Most ribbons takes the cup. The cup does NOT hold a protein shake. I asked."],back:"What are we doing, sis?",
    night:"Contests are done for the day. Lil's throwing Raisin Hell at the Toad tonight. Eat something first."},
  early:"We're still setting up! Come back at nine.", over:"That's the fair for this year. Go get some rest.",
  cupWin:["And with the most ribbons, this year's cup goes to...","...Kaitlyn! Come up here!"], cupLose:"And with the most ribbons, this year's cup goes to... {who}!", cupKait:["I won the CUP?!","It has handles!"], cupNot:"Next year, that cup is coming home with me.",
  colette:{gone:"She's gone. She does that. Ribbon goes to the next in line.",next:"(Sister Colette left before the ribbons.)"},
  fun:"Just for fun this time. The ribbons are pinned.",
  shut:"Everyone's at the {fest}.", shutAt:{town:"on the plaza",beach:"down at the beach"},
  shelf:{none:"A shelf for ribbons. Room for plenty.",some:"My ribbons."},
  recital:"Winter Recital",      /* (a ribbon from a save where winter's was that, before Christmas) */
  stall:{spring:"I'm minding the stall! Everything on it is only here today. Like good weather.",summer:"Found, washed and labeled. Today only. Tomorrow I'll want it all back.",fall:"Gerald picked it, Lil found it, I'm just standing here looking nice."}
};

/* ---------- which festival, where ---------- */
const FEST_NIGHT=21*60, FEST_EVE=19*60, TOAD_LATE=24*60;
const festArea=()=>season()==='summer'?'beach':'town';
/* the booth and the stall (town and beach px, their feet) */
const FEST_AT={town:{booth:[437,484],stall:[287,484]},beach:{booth:[330,410],stall:[455,372]}};
Object.defineProperties(FEST_BOOTH,{x:{get:()=>FEST_AT[festArea()].booth[0]},y:{get:()=>FEST_AT[festArea()].booth[1]}});
const festHere=()=>!!festBooth()&&G.area===festArea(), festDay=()=>festHere()&&!openingOn()&&!tourOn();
/* about the fair now (and, for the shops, not in them) */
const festAbout=()=>{ const F=festBooth(); return !!F&&G.clock>=FEST_OPEN-20&&G.clock<(season()==='fall'?18*60+20:FEST_NIGHT); };
const festAway=()=>festAbout()&&G.clock>=FEST_OPEN-20&&G.clock<18*60;
const raisinHell=()=>season()==='fall'&&!!festBooth()&&G.clock>=18*60+20;
/* [who, x, y, which way they look, {how}]: kept clear of the walls, all four seasons' (checked by festSpotsBad in the console) */
const FEST_SPOTS={
  harvest:[['Chason',437,476,4,{booth:1}],['Ruby',287,476,4,{booth:1}],['Ginger',208,452,3],["Cap'n",522,384,5],['Doc',476,408,3],['Phil',560,420,5],['Scooter',345,497,4],['Sister Colette',228,366,3,{umb:1}],['Gerald',169,653,4,{shop:1}],['Lil',633,415,5,{shop:1}],['Bella',606,424]],
  blossom:[['Ginger',437,476,4,{booth:1}],['Ruby',287,476,4,{booth:1}],['Chason',208,452,3],["Cap'n",522,384,5],['Doc',476,408,3],['Phil',560,420,5],['Scooter',345,497,4],['Sister Colette',228,366,3,{umb:1}],['Gerald',169,653,4,{shop:1}],['Lil',633,415,5,{shop:1}],['Bella',606,424]],
  derby:[["Cap'n",330,401,4,{booth:1}],['Ruby',455,363,4,{booth:1}],['Chason',262,452,3],['Lil',560,352,5],['Bella',532,360],['Phil',590,366,6],['Doc',215,500,2],['Scooter',392,440,4],['Sister Colette',742,336,3,{umb:1}],['Gerald',640,300,4],['Ginger',668,306,5]],
  /* Raisin Hell, at the Toad (the room's 600 px) */
  toad:[['Lil',311,309,3],['Bella',338,318],['Phil',352,222,4,{shop:1}],["Cap'n",242,309,3],['Scooter',275,328,2],['Doc',381,381,1],['Ginger',398,412,4],['Gerald',432,382,6],['Chason',228,410,3],['Ruby',256,366,1],['Sister Colette',420,300,5]]
};
/* (from seven they gather for the evening: FZ_DUSK; whoever's standing by her for it is beside her: festBy) */
const FZ_DUSK={blossom:'lantern',derby:'shore'}, festBy=()=>{ const L=G.story.lantern; return L&&L.k===festKey()&&L.by?L.by:null; };
const festList=()=>{ const id=festNow().id, d=FZ_DUSK[id]; if(!d||G.clock<FEST_EVE-20||!FEST_SPOTS[d]) return FEST_SPOTS[id]; const by=festBy(), at=id==='blossom'?LAN.by:SHORE.by; return by?FEST_SPOTS[d].filter(q=>q[0]!==by).concat([[by,at[0],at[1],at[2]||0]]):FEST_SPOTS[d]; };
const festSpots=key=>{ if(openingOn()||tourOn()) return null; if(festAbout()&&key===festArea()) return festList(); if(raisinHell()&&key==='bar') return FEST_SPOTS.toad; return null; };
/* (whoever's at the fair is nowhere else; Lil and Gerald keep their own shops at their stands) */
folkHere=(was=>function(key){
  const on=!!festBooth()&&!openingOn()&&!tourOn()&&(festAbout()||raisinHell()); if(!on) return was(key);
  const ALL=raisinHell()&&!festAbout()?FEST_SPOTS.toad:festList(), names=new Set(ALL.map(q=>q[0])), S=festSpots(key), L=was(key), rest=L.filter(o=>!names.has(o.name)&&!(o.pet&&names.has('Bella')));
  if(!S) return rest;
  const edge=clamp((G.clock-(FEST_OPEN-20))/3,0,1)*(raisinHell()?1:clamp(((season()==='fall'?18*60+20:FEST_NIGHT)-G.clock)/3,0,1)*(FZ_DUSK[festNow().id]?clamp(Math.abs(G.clock-(FEST_EVE-20))/2.5,0,1):1));      /* (fading in as the fair begins and out as it ends, never popping) */
  return rest.concat(S.map(([n,x,y,dir,o])=>{ o=o||{}; const p=n==='Bella'?BELLA:FOLK_BY_NAME[n]&&FOLK_BY_NAME[n].obj; if(!p) return null;
    if(n==='Bella') return Object.assign(p,{x,y,dir:dir??4,moving:false,waiting:null,pose:null});
    const kind=o.shop&&{Lil:'junk',Gerald:'market',Phil:'bar'}[n];
    Object.assign(p,{x,y,dir,moving:false,shop:kind||undefined,reach:o.booth?1:kind?44:undefined,run:false,busk:false,sleepy:n==='Doc'&&!raisinHell(),fade:edge,act:null,seated:false,seg:null,umbrella:!!o.umb&&key!=='bar'});
    if(talkingTo(n)) p.dir=dirFromVec(G.player.x-x,G.player.y+9-y); return p; }).filter(Boolean)); })(folkHere);
lifeTick=(was=>function(dt){ if(festSpots(G.area)) return; was(dt); })(lifeTick);
/* Everyone at once: ten of them out means ten sheets of about 19 MB unpacked, more than a browser keeps, so one that draws from the
   pictures themselves (an iPhone, or a tab that's not in front: cutSheet, 00-core.js) unpacked them again every frame, 1.9 s of
   it. Standing about, they need a row each, so each is drawn from a little copy of the row they're in: every day, not only at a fair, wherever sheets
   can't be kept whole (fzSmall does nothing where they can). */
const FZ_ROWS=new WeakMap();
function fzRow1(im,A,sx,sy){ let M=FZ_ROWS.get(im); if(!M){ M={at:new Map(),cv:new Map()}; FZ_ROWS.set(im,M); for(const k in A.rows) A.rows[k].forEach((f,i)=>{ const q=f[0]+','+f[1]; if(!M.at.has(q)) M.at.set(q,[A.rows[k],i]); }); }
  const q=M.at.get(sx+','+sy); if(!q) return null; let C=M.cv.get(q[0]); if(!C){ const R=q[0]; C=document.createElement('canvas'); C.at=[]; let x=0; R.forEach(f=>{ C.at.push(x); x+=f[2]+2; }); C.width=x; C.height=Math.max(...R.map(f=>f[3])); const g=C.getContext('2d'); R.forEach((f,i)=>g.drawImage(im,f[0],f[1],f[2],f[3],C.at[i],0,f[2],f[3])); M.cv.set(R,C); }
  return [C,C.at[q[1]],0]; }
const fzSmall=(im,A,sx,sy)=>{ if(im._cut) im._cut(sx,sy,1,1); return im._cut||im.getContext||!A?null:fzRow1(im,A,sx,sy); };      /* (cut up already since Dec 24: cutSheet, 00-core.js; the row it's in made ready) */
folkFrame=(was=>function(p){ const F=was(p); if(!F||p.moving||F[0]!==folkSheet(p.art)) return F; const q=fzSmall(F[0],FOLK_ART[p.art],F[1],F[2]); if(q){ F[0]=q[0]; F[1]=q[1]; F[2]=q[2]; } return F; })(folkFrame);
/* (made in the dark as she arrives, or as a contest opens; and whoever's at the fair is waited for like anyone about) */
const fzWarm=(id,rows)=>{ const A=typeof FOLK_ART!=='undefined'&&FOLK_ART[id]; if(!A) return true; const im=folkSheet(id); if(!im) return false; rows.forEach(k=>{ const R=A.rows['idle_'+k]; if(R) fzSmall(im,A,R[0][0],R[0][1]); }); return true; };
folkReady=(was=>key=>{ const S=festSpots(key), ok=was(key); if(!S) return ok; return S.map(([n,x,y,dir])=>{ const F=FOLK_BY_NAME[n]; if(!F) return true; portraitImg(n.toLowerCase()); return fzWarm(F.art,[FOLK_DIRS[dir||0]]); }).every(Boolean)&&ok; })(folkReady);
/* no pests come near so many people, and Panama sells elsewhere that day (his cart stands where the booth does), and isn't at Lil's party */
{ const was=ROAM_MAX.beach; Object.defineProperty(ROAM_MAX,'beach',{enumerable:true,configurable:true,get:()=>season()==='summer'&&festAbout()?0:was}); }
panWant=(was=>function(){ const w=was(); return !PAN.test&&w&&festBooth()&&(w===festArea()||w==='bar')?null:w; })(panWant);
/* (to try after a map's walls change: whoever's standing in one, or can't be reached) */
function festSpotsBad(){ const out=[]; for(const [f,L] of Object.entries(FEST_SPOTS)){ const a=f==='toad'?'bar':f==='derby'||f==='shore'?'beach':'town'; for(const [n,x,y] of L){ if(placeSolidIn(a,x,y)) out.push(f+' '+n+' in a wall'); } } return out; }

/* ---------- ribbons and cups ---------- */
const FZ_ORDER={harvest:['patch','punt','show'],blossom:['flowers','cook','boards'],derby:['derby','boil','spit']};
const FZ_PRIZE=[300,150,75,25], FZ_CUP=1000, FZ_MIN=25, FZ_BETTER=0.03, FZ_COLETTE=['punt','boards','derby','patch'];
const fzYear=()=>festYear(G.day), fzRec=()=>{ const S=festState(), k=festKey(), R=S[k]||(S[k]={}); if(!R.r) R.r={}; return R; };
const fzDone=id=>{ const S=festState()[festKey()]; return S&&S.r&&S.r[id]; }, fzAll=()=>FZ_ORDER[festNow().id].every(id=>fzDone(id));
const RIBBON=[null,{name:"Blue ribbon",h:0,col:'#8ac8ff'},{name:"Red ribbon",h:1,col:'#ff9a8a'},{name:"Yellow ribbon",h:2,col:'#ffe08a'}];
const colHere=id=>FZ_COLETTE[(fzYear()-1)%4]===id;
/* the townsfolk's scores in a contest, the same all day: base and spread, better every year */
function fzRivals(id){ const C=FZG[id]; let s=(G.day*9301+49297+id.length*7919+id.charCodeAt(0)*131)%2147483647; const rr=()=>{ s=(s*16807)%2147483647; return s/2147483647; }; rr(); const k=1+FZ_BETTER*Math.min(6,fzYear()-1);
  const L=C.rivals.map(R=>({...R,sc:fzRound(C,(R.base+(rr()*2-1)*R.spread)*(C.fixed?1:k))}));
  if(C.colette&&colHere(id)) L.push({...C.colette,who:'Sister Colette',art:'colette',col:true,sc:1e9}); return L; }
const fzRound=(C,v)=>{ const q=C.step||1; return Math.round(v/q)*q; };
/* places: Sister Colette's over the top and out of it; a tie goes Kaitlyn's way */
function fzPlaces(B){ const L=B.slice().sort((a,z)=>(z.col?1:0)-(a.col?1:0)||z.sc-a.sc||(a.me?-1:z.me?1:0)); let p=0; L.forEach(r=>{ r.place=r.col?0:++p; }); return L; }
/* her ribbon for a contest, once a year */
function fzAward(id,board){ const me=board.find(r=>r.me), F=festNow(), R=fzRec(); if(R.r[id]) return 0; fzPlaces(board); R.r[id]={p:me.place,sc:me.sc,by:board.filter(r=>!r.me&&!r.col).map(r=>[r.who,r.place])}; const c=FZ_PRIZE[Math.min(4,me.place)-1]; G.coins+=c; return c; }
/* the cup: three points a blue, two a red, one a yellow, most winning, a tie hers */
function fzCup(){ const R=fzRec(), T={}; const add=(w,p)=>{ T[w]=(T[w]||0)+Math.max(0,4-p); }; for(const id of FZ_ORDER[festNow().id]){ const q=R.r[id]; if(!q) continue; add('Kaitlyn',q.p); (q.by||[]).forEach(([w,p])=>add(w,p)); }
  const L=Object.entries(T).sort((a,z)=>z[1]-a[1]||(a[0]==='Kaitlyn'?-1:z[0]==='Kaitlyn'?1:0)); return {who:L[0][0],place:L.findIndex(q=>q[0]==='Kaitlyn')+1,L}; }
function fzCupTime(){ const R=fzRec(), F=festNow(); if(R.place||!fzAll()) return false; const C=fzCup(), H=personNamed(F.host), won=C.who==='Kaitlyn', line=t=>({say:'npc',who:H,text:t}), W=FESTW;
  playStory(won?[line(W.cupWin[0]),line(W.cupWin[1]),{run:()=>{ sfxAt('festival_win'); fzConfetti(60); G.coins+=FZ_CUP; }},{popup:"Got the "+F.name+" cup!",item:{coins:FZ_CUP}},{say:'kaitlyn',text:W.cupKait[0],face:'kaitlyn-amazed'},{say:'kaitlyn',text:W.cupKait[1],face:'kaitlyn-big-smile'},{run:()=>{ R.place=1; R.cup=1; autoSave(); }}]
    :[line(W.cupLose.replace('{who}',C.who)),{run:()=>sfxAt('festival_place')},{say:'kaitlyn',text:W.cupNot,face:'kaitlyn-grin'},{run:()=>{ R.place=Math.max(2,C.place); autoSave(); }}]); return true; }
function fzConfetti(n){ if(G.scene==='fest'){ for(let i=0;i<n;i++) FZ.conf.push(fzPaper()); } }

/* ---------- their pictures: ribbons from the Prize Ribbon's, a cup drawn once ---------- */
const FZ_PIC={};
/* p: 1 blue, 2 red, 3 yellow; its number painted on */
function ribbonPic(p){ const k='r'+p; if(FZ_PIC[k]) return FZ_PIC[k]; const own=shopCut(['','first prize','ribbon 2nd','ribbon 3rd'][p]); if(own) return FZ_PIC[k]=own;      /* (their own pictures, Dec 24) */
  const im=shopCut('prize ribbon'); if(!im) return null; const c=document.createElement('canvas'); c.width=im.width; c.height=im.height; const g=c.getContext('2d'); g.drawImage(im,0,0);
  if(p>1){ const D=g.getImageData(0,0,c.width,c.height), d=D.data; for(let i=0;i<d.length;i+=4){ const r=d[i],q=d[i+1],l=d[i+2]; if(!d[i+3]||l<=r+12||l<=q-4) continue; const hi=Math.max(r,q,l)/255, sat=(l-Math.min(r,q))/Math.max(1,l);      /* (its blues, each to red or gold at the same strength) */
      const T=p===2?[1,1-sat*0.92,1-sat*0.84]:[1,1-sat*0.26,1-sat*0.86], v=Math.min(1,hi*(p===3?1.12:1))*255; d[i]=T[0]*v; d[i+1]=T[1]*v; d[i+2]=T[2]*v; } g.putImageData(D,0,0); }
  if(p>1){ const x=c.width*0.5, y=ribbonPic.mid*c.height, r=c.width*ribbonPic.r; g.fillStyle='#fff6dc'; g.beginPath(); g.arc(x,y,r,0,TAU); g.fill(); g.lineWidth=Math.max(1,r*0.16); g.strokeStyle='#3b2a20'; g.stroke(); g.fillStyle='#3b2a20'; g.font='bold '+Math.round(r*1.55)+'px '+FONT; g.textAlign='center'; g.textBaseline='middle'; g.fillText(p,x,y+r*0.1); }
  return FZ_PIC[k]=c; }
ribbonPic.mid=0.36; ribbonPic.r=0.2;
function cupPic(){ if(FZ_PIC.cup) return FZ_PIC.cup; const own=shopCut('festival cup'); if(own) return FZ_PIC.cup=own; const K=6, c=document.createElement('canvas'); c.width=44*K; c.height=52*K; const g=c.getContext('2d'); g.scale(K,K); g.translate(22,50); g.lineJoin=g.lineCap='round'; const ink='#3a2412';
  const gold=(x0,x1)=>{ const q=g.createLinearGradient(x0,0,x1,0); q.addColorStop(0,'#b8791e'); q.addColorStop(0.22,'#ffe9a0'); q.addColorStop(0.42,'#f2bf45'); q.addColorStop(0.8,'#c98a26'); q.addColorStop(1,'#93581a'); return q; };
  for(const s of [-1,1]){ g.beginPath(); g.moveTo(s*11,-41); g.bezierCurveTo(s*22,-43,s*21,-27,s*8.5,-25); g.lineWidth=4.4; g.strokeStyle=ink; g.stroke(); g.lineWidth=2.2; g.strokeStyle=s<0?'#ffdc80':'#cf9230'; g.stroke(); }
  g.beginPath(); g.moveTo(-10,-6); g.lineTo(10,-6); g.lineTo(12,0); g.lineTo(-12,0); g.closePath(); g.fillStyle='#6a4022'; g.fill(); g.lineWidth=1.5; g.strokeStyle=ink; g.stroke(); g.fillStyle='rgba(255,220,170,.35)'; g.fillRect(-9.4,-5.2,18.8,1.2);
  g.beginPath(); g.moveTo(-3,-22); g.quadraticCurveTo(-1.6,-13,-7,-6.4); g.lineTo(7,-6.4); g.quadraticCurveTo(1.6,-13,3,-22); g.closePath(); g.fillStyle=gold(-7,7); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-13,-46); g.bezierCurveTo(-13,-30,-9,-21,0,-20); g.bezierCurveTo(9,-21,13,-30,13,-46); g.closePath(); g.fillStyle=gold(-13,13); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(0,-46,13.4,2.6,0,0,TAU); g.fillStyle='#a86a1e'; g.fill(); g.stroke(); g.strokeStyle='rgba(255,246,200,.9)'; g.lineWidth=0.8; g.beginPath(); g.ellipse(0,-46.3,12.2,1.7,0,Math.PI*0.95,Math.PI*1.7); g.stroke();
  g.fillStyle='rgba(255,252,226,.75)'; g.beginPath(); g.ellipse(-6.4,-36,1.7,6,0.12,0,TAU); g.fill();
  g.save(); g.translate(1.5,-34); g.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, r=i%2?1.9:4.4; g.lineTo(Math.cos(a)*r,Math.sin(a)*r); } g.closePath(); g.fillStyle='#fff3c4'; g.fill(); g.lineWidth=0.7; g.strokeStyle='#9a6420'; g.stroke(); g.restore();
  return FZ_PIC.cup=c; }
const drawPic=(c,im,cx,cy,h)=>{ if(!im) return; const w=h*im.width/im.height; c.save(); c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high'; c.drawImage(im,cx-w/2,cy-h/2,w,h); c.restore(); };

/* ---------- the booth and the stall ----------
   a painted market stall seen from its corner (the user's pick, Dec 24; tools/build_stall.py: festival_stall.webp, what's behind whoever keeps
   it and all the rest side by side), its pinks turned to each season's colours, the booth's and the stall's. Places in it are px of
   the whole picture, 952 x 984 (SK of them to a sheet px); ST_MID, where its keeper stands (8 px above FEST_AT's spot), ST_K world px a picture
   px at Kaitlyn's full size. Its foot is on a slant, so where it's sorted against Kaitlyn goes by how far along it she is (stallFront, stallBack) */
const ST_K=0.145, SK=0.68, ST_MID=[474,815], ST_FOOT={lb:[45,812],fl:[212,978],fr:[868,814],br:[701,648]};
let IMG_STALL=null; const stallSheet=()=>{ if(!IMG_STALL) IMG_STALL=fetchImg('assets/sprites/festival_stall.webp'); return imgOk(IMG_STALL)?IMG_STALL:null; };
const ST_DYE={spring:[null,[104,0.62,0.9]],summer:[[206,0.92,0.92],[41,1.25,1]],fall:[[17,1.75,0.95],[41,1.25,0.98]]};          /* (its hue, and how much more colour and light: the booth's, the stall's; spring's booth is pink as painted) */
/* a picture of one part, in this season's colours, with what's set out on it: made once */
function stallPic(kind,part){ const key='s'+kind+part+season(); if(FZ_PIC[key]) return FZ_PIC[key]; const im=stallSheet(); if(!im) return null; const w=im.naturalWidth/2, h=im.naturalHeight, c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d',{willReadFrequently:true});
  const put=[]; if(part==='front'){ const U=kind==='booth'?[ribbonPic(1),ribbonPic(2),ribbonPic(3),cupPic()]:({spring:['sun hat','alpine lily','honeycomb'],summer:['conch shell','sea glass','message in a bottle'],fall:['rare can','sunset gentian','harvest basket']}[season()]||[]).map(k=>shopCut(k)); if(U.some(q=>!q)) return null;
    U.forEach((q,i)=>{ const n=U.length, t=(i+0.75)/(n+0.45), H=kind==='booth'?(i===3?158:104):112; put.push([q,272+t*560,(652-t*112)+(i%2?-6:8),H]); }); }
  g.drawImage(im,part==='front'?w:0,0,w,h,0,0,w,h); const dye=(ST_DYE[season()]||ST_DYE.fall)[kind==='booth'?0:1];
  if(dye){ const D=g.getImageData(0,0,w,h), d=D.data, [H,sk,lk]=dye, q=H/60, qi=Math.floor(q), f=q-qi; for(let i=0;i<d.length;i+=4){ const r=d[i], e=d[i+1], l=d[i+2]; if(!d[i+3]||r<e+10||l<e-16) continue;                 /* (its pinks: the wood is far less blue than green) */
      const mx=r/255, mn=Math.min(e,l)/255, S=Math.min(1,(mx-mn)/mx*sk), V=Math.min(1,mx*lk), a=V*(1-S), z=V*(1-S*f), u=V*(1-S*(1-f)), T=[[V,u,a],[z,V,a],[a,V,u],[a,z,V],[u,a,V],[V,a,z]][qi%6]; d[i]=T[0]*255; d[i+1]=T[1]*255; d[i+2]=T[2]*255; } g.putImageData(D,0,0); }
  g.imageSmoothingEnabled=true; g.imageSmoothingQuality='high'; for(const [q,x,y,H] of put){ const W=H*q.width/q.height; g.fillStyle='rgba(50,26,12,.32)'; g.beginPath(); g.ellipse((x+5)*SK,(y-2)*SK,W*0.46*SK,9*SK,0,0,TAU); g.fill(); g.drawImage(q,(x-W/2)*SK,(y-H)*SK,W*SK,H*SK); }
  return FZ_PIC[key]=c; }
/* the one on the west side of the village's fountain is turned the other way round, so both face out from it (the user, Dec 25) */
const stallFlip=X=>X===FEST_AT.town.stall[0]&&G.area==='town'?-1:1;
const stallAt=(X,Y,[px,py])=>{ const s=placeKait(Y)*ST_K; return [X+(px-ST_MID[0])*s*stallFlip(X),Y-8+(py-ST_MID[1])*s]; };
const stallLine=(X,Y,L,x)=>{ const P=L.map(q=>stallAt(X,Y,ST_FOOT[q])).sort((a,z)=>a[0]-z[0]); x=clamp(x,P[0][0],P[P.length-1][0]); for(let i=1;i<P.length;i++) if(x<=P[i][0]){ const [a,z]=[P[i-1],P[i]]; return a[1]+(z[1]-a[1])*(x-a[0])/Math.max(0.01,z[0]-a[0]); } return P[P.length-1][1]; };
const stallFront=(X,Y,x)=>stallLine(X,Y,['lb','fl','fr'],x), stallBack=(X,Y,x)=>stallLine(X,Y,['lb','br','fr'],x);
function drawStallPart(c,x,y,kind,part){ const im=stallPic(kind,part); if(!im) return; const s=placeKait(drawStallPart.y||y)*ST_K, w=952*s, h=984*s; c.save(); c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high'; c.drawImage(im,x-ST_MID[0]*s,y-8-ST_MID[1]*s,w,h); c.restore(); }
drawBooth=function(c,x,y,t){ const Y=FEST_BOOTH.y, s=placeKait(Y); drawStallPart.y=Y; drawStallPart(c,x,y,'booth','front'); drawStallPart.y=0; if(!hlDrawing&&festOpen()&&!fzAll()) newsMark(c,x+8*s,y-130*s,s,nearK(FEST_BOOTH.x,Y)); };
/* their shade on the ground: all of the foot's shape, and a longer one falling to the west as the village's painted ones do (the user, Dec 26) */
function stallShade(c,X,Y,ox,oy){ const F=['lb','fl','fr','br'].map(k=>stallAt(X,Y,ST_FOOT[k])), s=placeKait(Y), [dx,dy]=[-30*s,14*s], out=F.map(([x,y])=>[x-ox,y-oy]), far=out.map(([x,y])=>[x+dx,y+dy]), poly=P=>{ c.beginPath(); P.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q)); c.closePath(); c.fill(); };
  c.fillStyle='#000'; c.globalAlpha*=0.9; poly(hull([...out,...far])); }
/* the outline round a handful of points */
const hull=P=>{ P=P.slice().sort((a,z)=>a[0]-z[0]||a[1]-z[1]); const half=Q=>{ const H=[]; for(const p of Q){ while(H.length>1){ const [a,z]=H.slice(-2); if((z[0]-a[0])*(p[1]-a[1])-(z[1]-a[1])*(p[0]-a[0])<=0) H.pop(); else break; } H.push(p); } H.pop(); return H; }; return half(P).concat(half(P.slice().reverse())); };
const stallY=(X,Y)=>Math.max(Y-7.5,stallFront(X,Y,G.player.x)-3), boothY=()=>stallY(FEST_BOOTH.x,FEST_BOOTH.y);          /* (17-places.js draws the booth's front there) */
friendPlaceEnts=(was=>function(cam){ const E=was(cam); if(!festHere()) return E; const A=FEST_AT[G.area], [bx,by]=A.booth, [sx,sy]=A.stall, x=G.player.x, part=(X,Y,k,p)=>()=>{ const x=X-cam.x, y=Y-cam.y; b.save(); if(stallFlip(X)<0){ b.translate(2*x,0); b.scale(-1,1); } drawStallPart.y=Y; drawStallPart(b,x,y,k,p); drawStallPart.y=0; b.restore(); };
  const f=stallY, k=(X,Y)=>Math.min(Y-8.5,stallBack(X,Y,x)-3);
  E.push({y:k(bx,by),sh:c=>stallShade(c,bx,by,cam.x,cam.y),f:part(bx,by,'booth','back')},{y:k(sx,sy),sh:c=>stallShade(c,sx,sy,cam.x,cam.y),f:part(sx,sy,'stall','back')},{y:f(sx,sy),o:'fairstall',f:part(sx,sy,'stall','front')});
  E.push(...fzThings(cam)); return E; })(friendPlaceEnts);
/* solid: the ground they stand on, with room for her feet round it */
const inStall=(X,Y,x,y)=>{ const E=[stallAt(X,Y,ST_FOOT.lb)[0],stallAt(X,Y,ST_FOOT.fr)[0]], L=Math.min(...E)-5, R=Math.max(...E)+5; return x>L&&x<R&&y>stallBack(X,Y,x)-4&&y<stallFront(X,Y,x)+4; };
const stallSolid=(x,y)=>{ if(!festHere()) return false; const A=FEST_AT[G.area]; return [A.booth,A.stall].some(([X,Y])=>inStall(X,Y,x,y))||fzThingSolid(x,y); };
placeSolid=(was=>function(x,y,alone){ return stallSolid(x,y)||was(x,y,alone); })(placeSolid);
/* at its counter: before its long side, wherever along the slant */
const byStall=(X,Y,f=1)=>{ const P=G.player, x=(P.x-X)*stallFlip(X), d=P.y+9-stallFront(X,Y,P.x); return x>-46*f&&x<56*f&&d>-2&&d<36*f; };
const nearStallF=(f=1)=>festHere()&&byStall(...FEST_AT[G.area].stall,f);
/* (chatting with, or giving something to, whoever keeps it) */
const fzChat=n=>{ const p=FOLK_BY_NAME[n]&&FOLK_BY_NAME[n].obj; return p?folkOptions(p).filter(o=>o.id==='chat'||o.id==='gift'):[]; };
/* what's set out by whoever runs a contest: a heap of pumpkins, a stack of boards ([pictures of], x, y) */
const FEST_THINGS={harvest:[{x:496,y:492,k:'pumpkins'}],blossom:[{x:192,y:452,k:'boards'}],derby:[]};
const fzThings=cam=>(FEST_THINGS[festNow().id]||[]).map(T=>({y:T.y,o:T,sh:c=>{ const s=placeKait(T.y); c.globalAlpha*=0.7; c.fillStyle='#000'; c.beginPath(); c.ellipse(T.x-cam.x+3,T.y-cam.y-1,19*s,6*s,0,0,TAU); c.fill(); },f:()=>drawFestThing(b,T.k,T.x-cam.x,T.y-cam.y,placeKait(T.y))}));
const fzThingSolid=(x,y)=>(FEST_THINGS[festNow().id]||[]).some(T=>Math.hypot(x-T.x,(y-T.y+3)*1.7)<17*placeKait(T.y));
function drawFestThing(c,k,x,y,s){ if(k==='pumpkins'){ [[-11,-4,15],[10,-5,16],[0,-1,18],[-4,-13,14],[7,-13,12]].forEach(([dx,dy,h])=>drawCropIcon(c,'pumpkin',x+dx*s,y+(dy-h*0.42)*s,h*s)); } else if(k==='boards'){ const im=shopCut('pine boards'); if(im) return drawPic(c,im,x,y-13*s,29*s); for(let i=0;i<6;i++){ const w=30-(i%2)*2; drawPlank(c,x+(i%3-1)*1.2*s,y-(3+i*4.1)*s,w*s,4*s,i); } } }
/* a pine board seen end-on along its length: wd long, ht thick (its middle at x,y) */
function drawPlank(c,x,y,wd,ht,i){ c.save(); c.translate(x,y); c.lineJoin='round'; c.fillStyle=['#dcb173','#d2a464','#e4bd82'][(i||0)%3]; c.fillRect(-wd/2,-ht/2,wd,ht); c.fillStyle='rgba(255,240,205,.5)'; c.fillRect(-wd/2,-ht/2,wd,ht*0.28); c.fillStyle='rgba(110,66,30,.3)'; c.fillRect(-wd/2,ht*0.18,wd,ht*0.32);
  c.strokeStyle='#3a2414'; c.lineWidth=Math.max(0.5,Math.min(wd,ht)*0.12); c.strokeRect(-wd/2,-ht/2,wd,ht); c.restore(); }

/* ---------- at the booth, at the stall, and talking to whoever runs a contest ---------- */
const fzRunOpt=id=>{ const d=fzDone(id); return {id:'fest',name:FZG[id].name+(d?"  ·  "+(RIBBON[d.p]?RIBBON[d.p].name:"done"):""),mark:!d,run:()=>fzOpen(id)}; };
function festAsk(name,L){ ask={idx:0,top:0,kind:'talk',who:{name},L}; padVec={x:0,y:0}; padId=null; btnHeld=false; G.scene='ask'; }
boothTalk=function(){ const F=festNow(), W=FESTW[season()], H=personNamed(F.host), line=t=>({say:'npc',who:H,text:t}), S=G.story;
  if(G.clock<FEST_OPEN){ playStory([line(FESTW.early)]); return; } if(fzCupTime()) return;
  if(!festOpen()){ playStory([line(G.clock<FEST_NIGHT?W.night:FESTW.over)]); return; }
  const go=()=>{ G.scene='world'; festAsk(F.name,FZ_ORDER[F.id].map(fzRunOpt).concat(fzChat(F.host),[{id:'no',name:"Not now"}])); };
  if(S.festHi!==festKey()){ S.festHi=festKey(); playStory(W.open.map(line).concat([{run:go}])); } else { sfxAt('menu_confirm'); go(); } };
folkOptions=(was=>function(who){ const L=was(who); if(!festDay()||!festOpen()) return L; for(const id of FZ_ORDER[festNow().id]) if(FZG[id].host===who.name) L.splice(1,0,fzRunOpt(id)); return L; })(folkOptions);
/* the stall: what's on it only that day (fairRows) */
TOWN_SHOPS.fair={title:"The Fair Stall",tag:"",act:"Shop",tabs:[{name:"Today only",items:()=>fairRows()}]};
/* A here, and its gold outline */
placeInteract=(was=>function(){ if(festHere()&&!nearPlaceExit()&&!G.changing){ if(nearStallF()&&!nearBooth()){ const h=FESTW.stall[season()]; if(!festAbout()){ playStory([{say:'npc',who:personNamed('Ruby'),text:FESTW.over}]); return; }
      if(G.story.fairHi!==festKey()){ G.story.fairHi=festKey(); playStory([{say:'npc',who:personNamed('Ruby'),text:h},{run:()=>{ G.scene='world'; openTownShop('fair',personNamed('Ruby')); }}]); } else { sfxAt('menu_confirm'); festAsk("The Fair Stall",[{id:'shop',name:"Shop",run:()=>openTownShop('fair',personNamed('Ruby'))}].concat(fzChat('Ruby'),[{id:'no',name:"Never mind"}])); } return; }
    if(nearBooth()&&!nearTownDoor()){ boothTalk(); return; } if(fzEveUse()){ fzEveGo(); return; } } was(); })(placeInteract);
placeTarget=(was=>function(){ if(festHere()&&!nearPlaceExit()){ if(nearStallF()&&!nearBooth()) return sizeT('fairstall',...FEST_AT[G.area].stall,170,170); if(nearBooth()&&!nearTownDoor()) return sizeT('booth',FEST_BOOTH.x,FEST_BOOTH.y,170,170); const e=fzEveUse(); if(e) return e===true?null:e; } return was(); })(placeTarget);

/* ---------- the fair stall's things ---------- */
Object.assign(GOODS,{
  cigarminnows:{name:"Cigar Minnows",value:0,kind:'supply',col:'#8aa8b8',pic:'exotic bait',use:{bait:240},full:true,flavor:"A frozen box of the good stuff. Doubles the rate of rare fish. Lasts 4 hours, or until they thaw."},
  conch:{name:"Conch Shell",value:30,kind:'drop',col:'#f0c0a8',flavor:"Hold it up to your ear. It says to put more sunscreen on."},
  seaglass:{name:"Sea Glass",value:34,kind:'drop',col:'#9ad8c0',flavor:"Somebody's old bottle, after about forty years of being told to calm down."},
  bottlenote:{name:"Message in a Bottle",value:24,kind:'drop',col:'#b8d0a8',flavor:"\"To whoever finds this: sorry about the bottle.\" It's very neat handwriting. It might be Doc's."},
  scallop:{name:"Scallop Shell",value:32,kind:'drop',col:'#f4c8a8',pic:'scallop shell',flavor:"Half of it. The other half's out there somewhere, wondering."},
  amberglass:{name:"Amber Sea Glass",value:48,kind:'drop',col:'#e09a3a',pic:'amber sea glass',flavor:"It was a root beer bottle once. It's done very well for itself."},
  driftwood:{name:"Driftwood",value:28,kind:'drop',col:'#a8a090',pic:'driftwood',flavor:"It's been everywhere, and doesn't go on about it."},
  caramelapple:{name:"Caramel Apple",value:30,kind:'food',col:'#b8682a',use:{hp:35,mp:10},flavor:"There's an apple in there. Doc says that counts."},
  beachplum:{name:"Beach Plums",value:22,kind:'food',col:'#6a3a7a',pic:'beach plum',use:{hp:25,mp:10},flavor:"They look sour. They are. You'll have another one."},
  rarecan:{name:"Rare Can",value:60,kind:'drop',col:'#e8c050',flavor:"A limited edition. Crushed, which Lil says makes it rarer."}});
EQUIP.sunhat={name:"Sun Hat",slot:'acc',desc:"Straw, with a pink ribbon. From the Blossom Festival. +2 Defense, and hits 6% harder by day.",own:()=>!!G.gear.sunhat,stats:{def:2},perks:{day:0.06}};
for(const [n,...k] of [['Ruby','conch','seaglass','scallop'],['Lil','rarecan'],['Gerald','driftwood'],['Doc','bottlenote'],["Cap'n",'cigarminnows']]) if(LOVES[n]) LOVES[n].push(...k.filter(q=>!LOVES[n].includes(q)));
const FAIR_AT={spring:[['mtnlily',450],['snowdrop',80],['honeycomb',150]],summer:[['cigarminnows',350],['beachplum',60],['conch',90],['scallop',95],['driftwood',85],['seaglass',110],['amberglass',150],['bottlenote',75]],fall:[['caramelapple',90],['rarecan',900],['gentian',450],['henwoods',120],['ginseng',270]]};   /* (nothing here that a shop sells every day, nor anything found in the story) */
const fairRows=()=>{ const s=season(), L=(FAIR_AT[s]||[]).filter(([k])=>GOODS[k]).map(([k,c])=>{ const r=goodRow(k,c), g=GOODS[k]; if(!g.use&&!g.eat) r.desc=g.flavor; return r; }); if(s==='spring'&&!G.gear.sunhat) L.unshift({name:"Sun Hat",cost:900,art:{shop:'sun hat'},desc:EQUIP.sunhat.desc,buy:()=>{ G.gear.sunhat=1; }}); return L; };

/* ---------- sounds ---------- */
SFX_GROUPS.push("Festivals");
[['fest_go',"A turn begins","Her turn in a contest starting.",[['success_notification',0.4]]],['fest_point',"A point","A green one pulled, a flower put in.",[['pickup',0.45]]],['fest_pull',"Pulled a ripe one","Pick of the Patch.",[['harvesting',0.5]]],['fest_miss',"A miss","An empty mound, a note missed.",[['miss',0.35]]],['fest_rat',"That's a rat","Pick of the Patch.",[['chomp',0.6]]],
 ['fest_tug',"Tug","Each pull at the giant pumpkin.",[['whoosh',0.2]]],['fest_big',"The giant one","A giant pumpkin comes up.",[['low_boom',0.6]]],['fest_boot',"Boot meets pumpkin","Pumpkin Punt.",[['punch_strong',0.8]]],['fest_splat',"Splat","A pumpkin landing for good.",[['chomp',0.5],['heavy_hit',0.5]]],['fest_thud',"Bounce","A pumpkin bouncing.",[['kick_hit',0.4]]],
 ['fest_shine',"Polished","A crop polished just right.",[['magic_sparkle',0.4]]],['fest_card',"A judge's card","Each score turned over.",[['menu_talkbox_advance',0.9]]],['fest_break',"Boards breaking","Board Breaking.",[['punch_strong',0.8],['snap',0.7]]],['fest_bonk',"Boards not breaking","Board Breaking.",[['blocked',0.6]]],['fest_spit',"Ptoo","Seed Spitting.",[['light_swing_weapon',0.4]]],['fest_clink',"Mugs down","Last One Standing: a round begins.",[['stamp',0.5]]],['fest_out',"Somebody's out","Last One Standing.",[['heavy_hit',0.35]]],
 ['fest_lantern',"A lantern set down","On the fountain's water, or lit.",[['magic_floating_pad',0.4]]],['fest_boom',"A firework","Over the water.",[['low_boom',0.5]]]].forEach(([id,name,when,def])=>{ const M=SM(id,"Festivals",name,when,def); SFX_MOMENTS.push(M); SFX_BY_ID[M.id]=M; });

/* ================================================================
   A CONTEST (scene 'fest'): FZ.st goes 'talk' (words, turned with a press) -> 'rival' (each townsperson's turn, shown) -> 'talk'
   -> 'go' (hers) -> 'end' (the scoreboard, who's placed). FZG[id] has:
     name, host, unit(sc) (how a score reads), how (a line on how it's done), intro, rivals ({who,art,base,spread,say,done,face,ms,curve}),
     colette (her turn, the years it's hers), win, lose (the host's words), start(Z), tick(Z,dt), draw(Z,dt,L), press(Z), release(Z), key(Z,k),
     touch(Z,x,y), status(Z) (what the title's window says), live (a rival who works beside her, their score from tick)
   ================================================================ */
let FZ=null, FZT=[];                                  /* (FZT: the words to draw once the pictures are on the screen) */
const FZG={};
const say_=fn=>FZT.push(fn), fzIn=(r,x,y,p=4)=>x>=r.x-p&&x<=r.x+r.w+p&&y>=r.y-p&&y<=r.y+r.h+p;
const fzL=()=>{ const T0=BAND_TOP(), T1=BAND_BOT(); return {X0:FX0(),X1:FX1(),T0,T1,H:T1-T0,cx:LW/2,z:WIDE?1:clamp((T1-T0)/640,0.8,1.05)}; };
const FZ_BACK={}, fzPic=n=>{ if(!FZ_BACK[n]) FZ_BACK[n]=fetchImg('assets/scenes/'+n+'.jpg'); return imgOk(FZ_BACK[n])?FZ_BACK[n]:null; };
const fzBackOf=C=>{ const n=typeof C.back==='function'?C.back():C.back; return n+(WIDE&&!C.square?'_wide':''); };
function fzOpen(id){ const C=FZG[id]; ask=null; if(G.clock+FZ_MIN>FEST_CLOSE+FZ_MIN&&!C.night){ say(FESTW.over); G.scene='world'; return; } if(C.open){ C.open(); return; } fzScene(()=>fzStart(id),C); }
function fzScene(start,C){ padVec={x:0,y:0}; padId=null; btnHeld=false; ask=null; const bg=fzBackOf(C), faces=(C.rivals||[]).map(R=>R.art).concat(C.hostArt||[]); fzPic(bg); shopArtImg(); if(C.kicks) yardRivalImg(); if(C.pads) yardChason(); faces.forEach(a=>{ portraitImg(a); if(FOLK_ART[a]) folkSheet(a); });
  const t0=performance.now(); fadeThrough(()=>{ start(); G.scene='fest'; if(C.music) setMusic(C.music); },()=>!!fzPic(bg)&&!!shopArtImg()&&(!C.kicks||!!yardRivalImg())&&(!C.pads||!!yardChason())&&(faces.map(a=>fzWarm(a,['down','east','west','southeast','southwest'])).every(Boolean)||performance.now()-t0>9000)&&(!C.ready||C.ready()||performance.now()-t0>9000)); }
function fzStart(id,fun){ const C=FZG[id], done=!!fzDone(id)&&!C.night, RV=fzRivals(id); fun=fun||done;
  FZ={id,C,fun,st:'talk',t:0,say:'',face:'',sayT:0,pages:[],page:0,after:null,riv:null,turn:-1,pops:[],conf:[],shake:0,sel:0,S:{},held:false,
    board:RV.map((R,i)=>({who:R.who,art:R.art,sc:R.sc,show:0,R,col:R.col,live:!!R.live,slot:i})).concat([{who:"Kaitlyn",art:'kaitlyn',me:true,sc:0,show:0,slot:RV.length}])};
  if(C.start) C.start(FZ);
  if(fun){ FZ.board.forEach(r=>{ if(!r.live) r.show=r.sc; }); fzTalk([[FESTW.fun,C.hostArt]],fzGo); } else fzTalk(C.intro.map(t=>Array.isArray(t)?t:[t,C.hostArt]),()=>fzTurn(0)); }
function fzTalk(pages,after){ const Z=FZ; Z.st='talk'; Z.t=0; Z.pages=pages; Z.page=0; Z.after=after; fzSay(pages[0][0],9e9,pages[0][1]); }
function fzSay(t,ms,face){ FZ.say=t; FZ.sayT=ms||2200; FZ.face=face||FZ.C.hostArt; }
function fzPop(text,x,y,col,size,ms){ FZ.pops.push({text,x,y,col:col||'#ffe08a',size:size||26,t:0,ms:ms||900}); }
const fzMe=()=>FZ.board.find(r=>r.me), fzRow=w=>FZ.board.find(r=>r.who===w);
/* the townsfolk, one after another */
function fzTurn(i){ const Z=FZ, L=Z.board.filter(r=>!r.me&&!r.live); if(i>=L.length&&Z.C.noTurn){ fzGo(); return; } if(i>=L.length){ fzTalk([[Z.C.turn||"Your turn, Kaitlyn!",Z.C.hostArt]],fzGo); return; }
  const r=L[i]; Z.st='rival'; Z.t=0; Z.turn=i; Z.riv={r,R:r.R,t:0,ms:r.R.ms||Z.C.ms||4200,over:0,seed:i*7+G.day}; fzSay(r.R.say,9e9,r.R.face||r.art); if(Z.C.rivalStart) Z.C.rivalStart(Z,Z.riv); }
const CURVE={even:u=>u,falls:u=>u<0.45?u/0.45*0.88:0.88+0.12*(u-0.45)/0.55,late:u=>u*u,steady:u=>Math.floor(u*8)/8};
function fzRivalTick(dt){ const Z=FZ, q=Z.riv; q.t+=dt; if(!q.over){ const u=clamp((q.t-700)/(q.ms-900),0,1); if(!Z.C.ownCount&&!q.r.col) q.r.show=q.r.sc*(CURVE[q.R.curve]||CURVE.even)(u); if(q.t>=q.ms) fzRivalOver(); } else if(q.t>q.over+(q.r.col?3600:2600)) fzTurn(Z.turn+1); }
function fzRivalOver(){ const Z=FZ, q=Z.riv; q.t=Math.max(q.t,q.ms); q.over=q.t; q.r.show=q.r.sc; q.done=true; fzSay(q.R.done,9e9,q.R.doneFace||q.R.face||q.r.art); sfxAt('fest_card'); if(!q.r.col&&!Z.C.noPop) fzPop(Z.C.unit(q.r.sc),LW/2,fzL().T0+fzL().H*0.42,'#ffe08a',30,1500); }
function fzGo(){ const Z=FZ; Z.st='go'; Z.t=0; Z.riv=null; Z.sayT=0; sfxAt('fest_go'); if(Z.C.go) Z.C.go(Z); }
/* done: her score in, the places worked out, her ribbon if it's the one that counts */
function fzFinish(sc){ const Z=FZ, me=fzMe(), C=Z.C; Z.pops.length=0; me.sc=me.show=sc; me.turned=true; Z.board.forEach(r=>{ r.show=r.sc; }); fzPlaces(Z.board); Z.st='end'; Z.t=0; Z.place=me.place; Z.coins=0; Z.held=false;
  if(!Z.fun&&!C.night){ Z.coins=fzAward(Z.id,Z.board); folkTalked(C.host); befriend(C.host,2,'fest'); }
  const rib=!Z.fun&&Z.place<4; if(rib) for(let i=0;i<(Z.place===1?70:26);i++) Z.conf.push(fzPaper());
  const col=Z.board.some(r=>r.col); fzSay(col&&!Z.fun?FESTW.colette.gone:Z.place===1?C.win:C.lose,9e9,C.hostArt); sfxAt(Z.place===1?'festival_win':'festival_place'); passTime(Z.fun?10:FZ_MIN); if(!C.night) autoSave(); }
function fzLeave(){ const Z=FZ; if(!Z||Z.leaving) return; Z.leaving=true; sfxAt('menu_cancel'); const C=Z.C, then=Z.then; fadeThrough(()=>{ FZ=null; G.scene='world'; setMusic(areaMusic()); if(then) then(); else if(!C.night&&festHere()) fzCupTime(); }); }
const fzPaper=()=>({x:FX0()+Math.random()*SCR_W,y:BAND_TOP()-20-Math.random()*220,vx:rnd(-0.02,0.02),vy:rnd(0.07,0.15),r:Math.random()*6,w:rnd(3,6),col:['#ffd24a','#8ac8ff','#ff9a8a','#b8f0a0','#f0a8d8'][Math.floor(Math.random()*5)],t:0});

/* ---------- pressing ---------- */
const fzLate=()=>{ const e=window.event; return e&&e.isTrusted&&e.timeStamp>0?clamp(performance.now()-e.timeStamp,0,80):0; };
function fzPress(){ const Z=FZ; if(!Z||Z.leaving) return; if(Z.st==='talk'){ if(Z.t<160) return; if(Z.page<Z.pages.length-1){ Z.page++; Z.t=0; const p=Z.pages[Z.page]; fzSay(p[0],9e9,p[1]); sfxAt('talk_advance'); return; } const go=Z.after; Z.after=null; Z.sayT=0; if(go) go(); return; }
  if(Z.st==='rival'){ if(Z.riv.over){ if(Z.riv.t>Z.riv.over+300) fzTurn(Z.turn+1); } else if(Z.riv.t>300){ if(Z.C.rivalSkip) Z.C.rivalSkip(Z,Z.riv); fzRivalOver(); } return; }
  if(Z.st==='end'){ if(Z.t<900) return; if(Z.sel===0){ fzLeave(); return; } if(G.clock>=FEST_CLOSE&&!Z.C.night){ fzLeave(); return; } sfxAt('menu_confirm'); fzStart(Z.id,true); return; }
  if(Z.st==='go'&&Z.C.press){ Z.held=true; Z.C.press(Z); } }
function fzRelease(){ const Z=FZ; if(!Z||!Z.held) return; Z.held=false; if(Z.st==='go'&&Z.C.release) Z.C.release(Z); }
function fzKey(k){ const Z=FZ; if(!Z) return; if(k==='escape'||k==='h'){ if(Z.st==='go'&&Z.C.back1&&Z.C.back1(Z)) return; fzLeave(); return; }
  if(Z.st==='end'){ if(isLeft(k)||isRight(k)){ const n=isRight(k)?1:0; if(n!==Z.sel){ Z.sel=n; sfxAt('menu_move'); } } else if(isOk(k)||k==='e') fzPress(); return; }
  if(Z.st==='go'&&Z.C.key&&Z.C.key(Z,k)) return; if(isOk(k)||k==='e') fzPress(); }
function fzTouch(x,y){ const Z=FZ; if(!Z) return; if(Z.st!=='end'&&fzIn(fzStop(),x,y)){ fzLeave(); return; }
  if(Z.st==='end'){ const i=fzEndBtns().findIndex(r=>fzIn(r,x,y)); if(i>=0&&Z.t>=900){ Z.sel=i; fzPress(); } return; }
  if(Z.st==='go'&&Z.C.touch){ Z.held=true; if(Z.C.touch(Z,x,y)!==false) return; } fzPress(); }
addEventListener('keyup',e=>{ if(G&&G.scene==='fest'){ const k=keyAs(e.key.toLowerCase()); if(isOk(k)||k==='e') fzRelease(); } });
/* which of nine ways she's pointing: [across, down], -1 to 1 (the keys held, a controller's d-pad or left stick) */
function fzAim(){ let x=0, y=0; for(const k in keys) if(keys[k]){ if(isLeft(k)) x=-1; else if(isRight(k)) x=1; if(isUp(k)) y=-1; else if(isDown(k)) y=1; }
  if(typeof padList==='function'){ const L=padList(); if(L.length){ const P=padRead(L.find(q=>q.index===GP.idx)||L[0]); if(Math.hypot(P.x,P.y)>0.4){ x=Math.abs(P.x)>0.38?Math.sign(P.x):0; y=Math.abs(P.y)>0.38?Math.sign(P.y):0; } if(P.b[14]) x=-1; if(P.b[15]) x=1; if(P.b[12]) y=-1; if(P.b[13]) y=1; } } return [x,y]; }

/* ---------- drawing: what every contest has ---------- */
/* a painting behind it: its ground's edge (f of its height) at y, moved along by dx */
function fzBg(name,y,f,dx,zoom){ const im=fzPic(name), L=fzL(); if(!im){ px(b,L.X0-10,L.T0-10,SCR_W+20,L.H+20,'#20301c'); return; } const ar=im.naturalWidth/im.naturalHeight; dx=dx||0;
  const h=Math.max((y-L.T0+8)/f,(L.T1-y+8)/(1-f),(SCR_W+20)/ar)*(zoom||1), w=h*ar; b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; let x=L.cx-w/2-dx; const y0=y-h*f;
  /* (it goes on past its sides as its own reflection, so the edges meet) */
  let i=Math.floor((L.X0-10-x)/w), n=0; for(let X=x+i*w;X<L.X1+10&&n<4;i++,X+=w,n++){ if(Math.abs(i)%2){ b.save(); b.translate(X+w,y0); b.scale(-1,1); b.drawImage(im,0,0,w+0.6,h); b.restore(); } else b.drawImage(im,X,y0,w+0.6,h); } }
function fzTint(){ const L=fzL(), dw=DRAW_W; b.save(); b.translate(L.X0,0); DRAW_W=SCR_W; tintBand(b,L.T0-4,L.T1+4); DRAW_W=dw; b.restore(); }
const FZ_TALL=152;                                      /* (how tall Chason stands at z 1, screen px; everyone else by their sheets) */
/* a villager, their feet at x,y: row a row of their walking sheets ('idle_down'), o: rot, alpha, t (their own clock), sq (squash), walk */
function fzFolk(id,x,y,z,row,o){ o=o||{}; const A=FOLK_ART[id], im=A&&folkSheet(id); if(!im) return; const R=A.rows[row]||A.rows.idle_down, s=FZ_TALL*z/178, n=R.length, i=o.walk?Math.floor(G.t/62)%n:o.f!==undefined?clamp(Math.floor(o.f*n),0,n-1):folkIdleAt(n,id.length*977), [sx,sy,w,h,ox,oy]=R[i], q=fzSmall(im,A,sx,sy);
  b.save(); if(o.alpha!==undefined) b.globalAlpha*=o.alpha; if(!o.noShadow) yardShadow(x,y-2,36*z); b.translate(x,y); if(o.rot) b.rotate(o.rot); b.scale(s*(1-(o.sq||0)*0.5),s*(1+(o.sq||0))); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; if(q) b.drawImage(q[0],q[1],0,w,h,ox,oy,w,h); else b.drawImage(im,sx,sy,w,h,ox,oy,w,h); b.restore(); }
/* one of them kicking (the pads' pictures): k 'body' or 'low'; null when there's none. Gives where the boot is */
function fzFolkKick(id,x,y,z,k){ const A=yardRivalImg()&&YARD_RIVAL_ART[id], F=A&&(A[k]||A.body||A.low); if(!F) return null; const s=FZ_TALL*z/178; yardShadow(x,y-2,38*z); b.save(); b.translate(x,y); b.scale(s,s); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(YARD_RIVAL_IMG,F[0],F[1],F[2],F[3],F[4],F[5],F[2],F[3]); b.restore(); return [x+F[6]*s,y+(F[7]||-60)*s]; }
const fzBoot=(id,x,y,z,k)=>{ const A=typeof YARD_RIVAL_ART!=='undefined'&&YARD_RIVAL_ART[id], F=A&&(A[k]||A.body||A.low), s=FZ_TALL*z/178; return F?[x+F[6]*s,y+(F[7]||-60)*s]:[x+50*z,y-70*z]; };
/* Kaitlyn: standing (dir as on the maps), or a battle row's frame */
function fzKait(x,y,z,dir,moving){ yardShadow(x,y-2,32*z); b.save(); b.translate(x,y); const k=2.45*z; b.scale(k,k); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; drawKaitlyn(b,0,0,dir??4,G.t,false,!!moving); b.restore(); }
function fzKaitRow(x,y,z,row,f){ yardShadow(x,y-2,40*z); b.save(); b.translate(x,y); b.imageSmoothingEnabled=true; drawBattleRow(b,row,clamp(Math.floor(f),0,batlN(row)-1),0,3*z,2*z); b.restore(); }
function fzFace(face,x,y,h,r){ const f=portraitImg(face)||portraitImg(String(face).split('-')[0]); if(!f) return; const w=h*f.naturalWidth/f.naturalHeight; b.save(); b.beginPath(); b.roundRect(x,y,h,h,r===undefined?6:r); b.clip(); b.fillStyle='rgba(10,15,42,.35)'; b.fillRect(x,y,h,h); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(f,x+h/2-w/2,y,w,h); b.restore(); }
const fzStop=()=>{ const L=fzL(); return {x:(WIDE?L.X1:LW)-68,y:L.T0+8,w:60,h:26}; };
const fzTitleBox=()=>{ const L=fzL(); return WIDE?{x:L.X0+12,y:L.T0+8,w:176,h:48}:{x:8,y:L.T0+8,w:LW-84,h:26}; };
const fzTalkBox=()=>{ const L=fzL(); const x=Math.max(LW/2-230,L.X0+196); return WIDE?{x,y:L.T0+8,w:Math.min(LW/2+230,L.X1-76)-x,h:62}:{x:8,y:L.T0+38,w:LW-16,h:62}; };
const fzBoardBox=()=>{ const L=fzL(), n=FZ.board.length, at=FZ.boardAt; return at?WIDE?{x:at.x,y:at.y,w:168,h:14+n*31}:{x:at.x,y:at.y,w:LW-16,h:42}:WIDE?{x:L.X1-182,y:L.T0+78,w:174,h:14+n*31}:{x:8,y:L.T0+104,w:LW-16,h:42}; };
function fzTalkWin(){ const Z=FZ; if(!(Z.sayT>0)||!Z.say) return; const r=fzTalkBox(); rpgWin(r); fzFace(Z.face,r.x+5,r.y+5,52); say_(()=>{ const F0=WIDE?18.5:17, L=wrapLines(Z.say,F0,r.w-74), fs=L.length>3?14.5:F0, LL=L.length>3?wrapLines(Z.say,fs,r.w-74):L, n=Math.min(4,LL.length), gap=n>3?13.4:n>2?17:21; LL.slice(0,4).forEach((l,i)=>TS(l,r.x+66,r.y+r.h/2+5-(n-1)*gap/2+i*gap,fs,WIN_TXT.title)); if(Z.st==='talk'&&Math.floor(G.t/420)%2) TS("▼",r.x+r.w-13,r.y+r.h-7,12,WIN_TXT.note,'center'); }); }
/* the scoreboard: everybody's face and score, the leader first, sliding past each other as it changes */
function fzBoard(){ const Z=FZ, r=fzBoardBox(), L=Z.board.slice().sort((a,z)=>z.show-a.show||a.slot-z.slot); rpgWin(r); const n=L.length;
  L.forEach((q,i)=>{ q.at=q.at===undefined?i:q.at+(i-q.at)*Math.min(1,Z.dt/110); }); const now=Z.boardAt?null:Z.st==='rival'?Z.riv.r:Z.st==='go'?fzMe():null;
  Z.board.forEach(q=>{ const col=q.me?WIN_TXT.gold:WIN_TXT.title, sc=q.col?(q.show?"—":""):q.show||q.turned||Z.st==='end'||Z.fun&&!q.me?Z.C.unit(fzRound(Z.C,q.show),true):"", on=q===now||q.live&&Z.st==='go';
    if(WIDE){ const y=r.y+7+q.at*31; if(on){ b.fillStyle='rgba(150,180,255,.26)'; b.beginPath(); b.roundRect(r.x+4,y,r.w-8,30,5); b.fill(); } fzFace(q.art,r.x+7,y+1.5,27,5); say_(()=>{ TSfit(q.who,r.x+40,y+20,82,16,col,'left',q.me,0.66); TS(sc,r.x+r.w-9,y+20,17,col,'right',true); }); }
    else { const w=(r.w-6)/n, x=r.x+3+q.at*w; if(on){ b.fillStyle='rgba(150,180,255,.26)'; b.beginPath(); b.roundRect(x+1,r.y+3,w-2,r.h-6,5); b.fill(); } fzFace(q.art,x+4,r.y+7,28,5); say_(()=>{ TSfit(sc,x+35,r.y+27,w-37,17,col,'left',true,0.6); }); } }); }
/* the bar for a held press: its gold stretch from a to z, v how full */
function fzGauge(x,y,w,v,a,z,label){ rpgWin({x:x-w/2-10,y:y-12,w:w+20,h:36}); const X=x-w/2; b.fillStyle='#10163c'; b.beginPath(); b.roundRect(X,y-2,w,16,8); b.fill(); b.save(); b.beginPath(); b.roundRect(X,y-2,w,16,8); b.clip(); b.fillStyle='rgba(255,216,74,.55)'; b.fillRect(X+w*a,y-2,w*(z-a),16);
  const g=b.createLinearGradient(X,0,X+w,0); g.addColorStop(0,'#5ad0ff'); g.addColorStop(Math.min(0.98,a),'#ffd24a'); g.addColorStop(1,'#ff5a3a'); b.fillStyle=g; b.fillRect(X,y+1.5,w*clamp(v,0,1),9); b.fillStyle='#ffffff'; b.fillRect(X+w*clamp(v,0,1)-1.4,y-2,2.4,16); b.restore(); if(label) say_(()=>TO(label,x,y-20,19,'#ffe08a','center',true)); }
const fzCard=()=>{ const L=fzL(), n=FZ.board.length, h=48+n*30+56, w=Math.min(340,LW-16); return {x:LW/2-w/2,y:WIDE?L.T0+78:Math.max(L.T0+110,L.T0+(L.H-h)/2),w,h}; };
const fzEndBtns=()=>{ const C=fzCard(); return [LW/2-134,LW/2+6].map(x=>({x,y:C.y+C.h-44,w:128,h:34})); };
function fzEnd(){ const Z=FZ, L=fzL(), C=fzCard(), k=clamp(Z.t/260,0,1); b.globalAlpha=0.52*k; px(b,L.X0-10,L.T0-10,SCR_W+20,L.H+20,'#0c1022'); b.globalAlpha=1; panel(C.x,C.y,C.w,C.h);
  const R=!Z.fun&&Z.place<4?RIBBON[Z.place]:null, S=fzPlaces(Z.board);
  Z.board.forEach((q,i)=>{ const to=S.indexOf(q), e=clamp((Z.t-450-i*60)/420,0,1), at=(q.slot+(to-q.slot)*(1-Math.pow(1-e,3))), y=C.y+42+at*30; if(q.me){ b.fillStyle='rgba(255,214,110,.22)'; b.beginPath(); b.roundRect(C.x+8,y,C.w-16,29,5); b.fill(); } fzFace(q.art,C.x+44,y+1.5,26,5); const col=q.me?WIN_TXT.gold:WIN_TXT.title;
    if(!q.col&&q.place<4&&Z.t>900&&!Z.C.night){ const p=clamp((Z.t-900-(3-q.place)*220)/240,0,1); if(p>0){ const im=ribbonPic(q.place); drawPic(b,im,C.x+26,y+14.5,26*(1.5-0.5*p)); } } say_(()=>{ TSfit(q.who,C.x+78,y+20,112,18,col,'left',q.me); TS(q.col&&!Z.C.night?"(gone)":Z.C.unit(q.sc),C.x+C.w-16,y+20,18,q.col&&!Z.C.night?WIN_TXT.dim:col,'right',true); }); });
  fzEndBtns().forEach((r,i)=>winButton(r.x,r.y,r.w,r.h,Z.sel===i));
  say_(()=>{ TS(Z.C.title?Z.C.title(Z):R?R.name+"!":Z.fun?Z.C.name:Z.place>3?"No ribbon this time":Z.C.name,LW/2,C.y+30,25,R?R.col:WIN_TXT.title,'center',true); fzEndBtns().forEach((r,i)=>TS(i?"Again, for fun":"Done",r.x+r.w/2,r.y+22,18,WIN_TXT.title,'center',true)); if(Z.coins&&Z.t>1200) TS("+"+Z.coins+"c",C.x+C.w-14,C.y+30,18,WIN_TXT.gold,'right',true); }); }
function drawFest(dt){ const Z=FZ; if(!Z){ G.scene='world'; return; } Z.dt=dt; Z.t+=dt; Z.sayT-=dt; Z.shake=Math.max(0,Z.shake-dt); const C=Z.C, L=fzL();
  if(Z.st==='rival') fzRivalTick(dt); if(FZ!==Z) return; if(C.tick&&Z.st!=='end') C.tick(Z,dt); if(FZ!==Z) return; FZT=[];
  viewOn(); const sh=Z.shake>0?Math.sin(Z.shake/14)*Z.shake*0.012:0; b.save(); b.translate(sh,sh*0.6); C.draw(Z,dt,L); drawSceneGlow(dt); b.restore();
  if(Z.conf.length){ for(const p of Z.conf){ p.t+=dt; p.x+=p.vx*dt+Math.sin(p.t/300+p.r)*0.35; p.y+=p.vy*dt; } Z.conf=Z.conf.filter(p=>p.y<L.T1+12); }
  if(C.over) C.over(Z,L); const under=Z.st==='end'?FZT.length:0;
  if(Z.st!=='end'){ const t=fzTitleBox(), st=C.status?C.status(Z):''; if(!C.quiet) rpgWin(t); rpgWin(fzStop()); if(!C.noBoard) fzBoard(); say_(()=>{ const s=fzStop(); TS("Leave",s.x+s.w/2,s.y+18,17,WIN_TXT.title,'center',true); if(C.quiet) return; if(WIDE){ TSfit(C.name,t.x+10,t.y+20,t.w-20,18,WIN_TXT.title,'left',true); TSfit(st||C.sub||'',t.x+10,t.y+39,t.w-20,16,WIN_TXT.gold,'left'); } else { const w=st?TW(st,17,true)+10:0; TSfit(C.name,t.x+10,t.y+18.5,t.w-20-w,18,WIN_TXT.title,'left',true); TS(st,t.x+t.w-9,t.y+18.5,17,WIN_TXT.gold,'right',true); } }); }
  else fzEnd();
  for(const p of Z.conf){ b.save(); b.translate(p.x,p.y); b.rotate(p.r+p.t/260); b.scale(1,Math.cos(p.t/170+p.r)); b.fillStyle=p.col; b.fillRect(-p.w/2,-p.w/3,p.w,p.w*0.66); b.restore(); }
  fzTalkWin(); blit(); if(under){ const q=fzCard(); m.save(); m.beginPath(); m.rect(-9e3,-9e3,2e4,2e4); m.rect(q.x*SC,q.y*SC,q.w*SC,q.h*SC); m.clip('evenodd'); m.globalAlpha=0.55; } FZT.forEach((f,i)=>{ if(under&&i===under) m.restore(); f(); }); if(under&&FZT.length<=under) m.restore(); FZT=[];
  Z.pops=Z.pops.filter(p=>(p.t+=dt)<p.ms); Z.pops.forEach(p=>{ const u=p.t/p.ms, s=u<0.12?0.6+u/0.12*0.5:1.1-Math.min(0.1,(u-0.12)*0.5); m.globalAlpha=clamp((1-u)*3,0,1); TO(p.text,p.x,p.y-u*20,p.size*s,p.col,'center',true); m.globalAlpha=1; }); }

/* ================================================================
   FALL: PICK OF THE PATCH (from the tryout). Nine mounds, laid out like a stick's nine directions: point and press, or tap.
   Something comes up green, ripens (gold), goes over. Ripe is worth most; a rat isn't a carrot; once a round a giant pumpkin comes
   up and it's a tug of war with Gerald, who picks his own side all the while, slowly, and never makes a mistake.
   ================================================================ */
const PATCH_LEN=45000, PATCH_K=['carrot','radish','beet','squash','tomato','strawberry'], PATCH_RUN=[8,20], PATCH_HIS=[1750,1150], PATCH_ROW=()=>fzL().T0+(WIDE?96:172);
function patchAt(i){ const L=fzL(), a=i%3-1, q=Math.floor(i/3)-1; if(WIDE) return {x:L.cx+a*(112+q*14),y:L.T1-176+q*72,k:0.92*(1+q*0.13)}; const gap=Math.min(94,L.H*0.125), m=L.T0+L.H-gap-72-Math.max(0,L.H-480)*0.35;      /* (low enough that the scoreboard leaves their heads clear) */ return {x:L.cx+a*(108+q*6),y:m+q*gap,k:0.86*(1+q*0.1)}; }
const patchFolk=()=>{ const L=fzL(), t=patchAt(1); return WIDE?{me:[L.cx-292,L.T1-52,1],him:[L.cx+292,L.T1-52,1]}:{me:[48,t.y-34,0.72],him:[LW-48,t.y-34,0.72]}; };
const patchStage=m=>m.t<m.grow?'green':m.t<m.grow+m.ripe?'ripe':'over';
/* its bed and soil: the garden's own, painted (tools/build_patch_bed.py) */
let PATCH_IMG=null, PATCH_SOIL=null; const patchImg=()=>{ if(!PATCH_IMG) PATCH_IMG=fetchImg('assets/sprites/patch_bed.webp'); return imgOk(PATCH_IMG)?PATCH_IMG:null; };
function patchSoil(){ const im=patchImg(); if(!im) return '#7d5230'; if(!PATCH_SOIL){ const r=PATCH_BED.soil, c=document.createElement('canvas'); c.width=c.height=64; c.getContext('2d').drawImage(im,...r,0,0,64,64); PATCH_SOIL=b.createPattern(c,'repeat'); } return PATCH_SOIL; }
FZG.patch={name:"Pick of the Patch",host:'Gerald',hostArt:'gerald',back:'backdrop_fall',music:'battle',unit:v=>String(Math.round(v)),ms:4600,
  intro:["Fair's fair. Ripe ones only, Miss Kaitlyn. They'll shine when they're ready.","Green ones hardly count. And if it's got a tail, that's not a carrot. Leave it be."],turn:"Your turn, Miss Kaitlyn. I'll be right beside you. Pay me no mind.",
  rivals:[{who:'Scooter',art:'scooter',base:90,spread:8,curve:'falls',say:"Watch this, darlin'. I got hands like lightnin'.",done:"...Lightnin' don't strike twice, turns out.",face:'scooter-wink',doneFace:'scooter-sheepish'},
    {who:"Cap'n",art:"cap'n",base:126,spread:8,curve:'late',say:"These? These were ALREADY in my bucket. Count 'em.",done:"Nobody said it had to be THIS patch.",face:'capn-grin',doneFace:'capn-chuckle'},
    {who:'Gerald',art:'gerald',base:150,spread:0,live:true}],
  colette:{base:0,spread:0,say:"May I?",done:"They come up when I ask."},
  win:"Well, now. I'd shake your hand, but look at it.",lose:"No hurry, Miss Kaitlyn. That's the whole trick.",
  ready:()=>!!patchImg(),
  start(Z){ Z.S={M:Array(9).fill(null),run:0,best:0,next:500,his:900,fly:[],dirt:[],shy:0,big:null,bigDone:false,aim:4,lit:0}; const g=fzRow('Gerald'); g.show=g.sc=0; },
  go(Z){ this.start(Z); fzRow('Kaitlyn').show=0; },
  status:Z=>Z.st==='go'?Math.max(0,Math.ceil((PATCH_LEN-Z.t)/1000))+" s":"45 s",
  puff(P,n){ const S=FZ.S; for(let i=0;i<(n||9);i++) S.dirt.push({x:P.x+(Math.random()-0.5)*40*P.k,y:P.y-4,vx:(Math.random()-0.5)*0.2,vy:-0.08-Math.random()*0.16,t:0,s:1.6+Math.random()*3}); },
  press(Z){ const [x,y]=fzAim(); this.pick(Z,(y+1)*3+x+1); },
  touch(Z,x,y){ let i=-1,d=1e9; for(let j=0;j<9;j++){ const P=patchAt(j), q=Math.hypot(x-P.x,(y-P.y+18*P.k)*1.1); if(q<d){ d=q; i=j; } } if(Z.S.big||d<78) this.pick(Z,Z.S.big?4:i); },
  pick(Z,i){ const S=Z.S, me=fzMe(); if(S.big){ S.big.me++; S.big.jig=120; sfxAt('fest_tug'); this.puff(patchAt(4),5); return; } if(S.shy>0) return; S.aim=i; S.lit=160; const P=patchAt(i), m=S.M[i], up=P.y-66*P.k;
    if(!m||m.gone){ this.puff(P,6); sfxAt('fest_miss'); S.run=0; return; }
    if(m.k==='rat'){ m.gone=1; me.show=Math.max(0,me.show-4); S.shy=900; S.run=0; fzPop("-4",P.x,up,'#ff9a8a',26); sfxAt('fest_rat'); Z.shake=180; fzSay(pick1(["That one's got a tail.","Ma'am. That's a rat.","I let that one be."]),2000,'gerald'); return; }
    const s=patchStage(m); m.gone=1; if(s==='over'){ S.run=0; S.shy=420; fzPop("Gone over",P.x,up,'#ff9a8a',20); sfxAt('fest_miss'); return; }
    S.run++; S.best=Math.max(S.best,S.run); const mul=S.run>=PATCH_RUN[1]?3:S.run>=PATCH_RUN[0]?2:1, v=(s==='ripe'?3:1)*mul; me.show+=v; S.fly.push({k:m.k,x:P.x,y:P.y-20,t:0,s:(s==='ripe'?46:30)*P.k}); this.puff(P); fzPop("+"+v+(s==='ripe'?"":" green"),P.x,up,s==='ripe'?'#ffe08a':'#b8f0a0',s==='ripe'?28:19); sfxAt(s==='ripe'?'fest_pull':'fest_point');
    if(S.run===PATCH_RUN[0]||S.run===PATCH_RUN[1]) fzPop("x"+mul+"!",LW/2,patchAt(1).y-96,'#ffd24a',42,1200); },
  tick(Z,dt){ const S=Z.S; S.lit=Math.max(0,S.lit-dt); S.shy=Math.max(0,S.shy-dt); S.fly=S.fly.filter(f=>(f.t+=dt)<620); S.dirt=S.dirt.filter(d=>{ d.t+=dt; d.x+=d.vx*dt; d.y+=d.vy*dt; d.vy+=0.0007*dt; return d.t<520; });
    if(Z.st==='rival'){ const q=Z.riv; if(!q.over){ q.nx=(q.nx||700)-dt; if(q.nx<0){ q.nx=q.R.curve==='falls'?(q.t<q.ms*0.45?170:900):q.R.curve==='late'?Math.max(120,900-q.t*0.2):420; const P=patchAt(Math.floor(Math.random()*9)); S.fly.push({k:pick1(PATCH_K),x:P.x,y:P.y-20,t:0,s:42*P.k,him:true}); this.puff(P,5); sfxAt('fest_point'); } } return; }
    if(Z.st!=='go') return; const g=fzRow('Gerald'), him=(1+FZ_BETTER*Math.min(6,fzYear()-1)), q=clamp(Z.t/PATCH_LEN,0,1);
    if(Z.t>=PATCH_LEN&&!S.big){ g.sc=Math.round(g.show); fzFinish(Math.round(fzMe().show)); return; }
    if(S.big){ const B0=S.big, C=patchAt(4); B0.t+=dt; B0.jig=Math.max(0,B0.jig-dt); if(B0.t>500) B0.him+=dt*0.0050*him; const me=B0.me-B0.him; if(me>=7||me<=-7||B0.t>6500){ const won=me>0; if(won){ fzMe().show+=20; fzPop("+20  Got it!",LW/2,C.y-150,'#ffd24a',40,1400); fzSay("Well. That's a good arm you've got.",2600,'gerald-happy'); } else { g.show+=20; fzPop("Gerald's!",LW/2,C.y-150,'#dfe6ff',34,1400); fzSay("Had my eye on her since August.",2600,'gerald'); } sfxAt('fest_pull'); Z.shake=260; S.fly.push({k:'pumpkin',x:C.x,y:C.y-30,t:0,s:130,him:!won}); S.big=null; S.next=Z.t+700; S.his=Z.t+1200; this.puff(C,22); } return; }
    if(!S.bigDone&&Z.t>PATCH_LEN*0.55){ S.bigDone=true; S.M.fill(null); S.big={t:0,me:0,him:0,jig:0}; fzSay("Now THAT'S a pumpkin.",1800,'gerald-happy'); sfxAt('fest_big'); Z.shake=300; this.puff(patchAt(4),22); return; }
    S.M.forEach((m,i)=>{ if(!m) return; m.t+=dt; if(m.gone){ m.g=(m.g||0)+dt; if(m.g>260) S.M[i]=null; } else if(m.t>m.grow+m.ripe+m.over){ if(m.k!=='rat') S.run=0; S.M[i]=null; } });
    if(Z.t>S.next){ const F=S.M.map((m,i)=>m?-1:i).filter(i=>i>=0); if(F.length>3){ const r=Math.random()<0.13+q*0.07; S.M[pick1(F)]={k:r?'rat':pick1(PATCH_K),t:0,grow:r?300:lerp(620,380,q),ripe:r?900:lerp(1200,740,q),over:r?200:lerp(600,400,q)}; } S.next=Z.t+lerp(780,430,q)*(0.75+Math.random()*0.5); }
    if(Z.t>S.his){ g.show+=8; S.his=Z.t+lerp(PATCH_HIS[0],PATCH_HIS[1],q)/him; const P=patchFolk().him; S.fly.push({k:pick1(PATCH_K),x:P[0]-30*P[2],y:P[1]-20,t:0,s:34,him:true}); } },
  mound(Z,i,front){ const S=Z.S, {x,y,k}=patchAt(i), m=S.M[i]; b.save(); b.translate(x,y); b.scale(k,k);
    if(!front){ b.fillStyle='rgba(24,14,8,.4)'; b.beginPath(); b.ellipse(0,14,52,13,0,0,TAU); b.fill(); patchHeap(true); b.fillStyle=patchSoil(); b.fill(); b.strokeStyle='#2e1b0f'; b.lineWidth=2; b.stroke(); b.fillStyle='#2b190e'; b.beginPath(); b.ellipse(0,-1.6,27,8.4,0,0,TAU); b.fill(); }
    else { patchHeap(false); const g=b.createLinearGradient(0,-6,0,28); g.addColorStop(0,'rgba(226,170,112,.55)'); g.addColorStop(0.45,'rgba(190,130,80,.28)'); g.addColorStop(1,'rgba(40,22,10,.42)'); b.fillStyle=patchSoil(); b.fill(); b.fillStyle=g; b.fill(); b.strokeStyle='#2e1b0f'; b.lineWidth=2; b.beginPath(); b.moveTo(-46,12); b.quadraticCurveTo(-40,-9,-26,-2.4); b.quadraticCurveTo(0,10,26,-2.4); b.quadraticCurveTo(40,-9,46,12); b.stroke(); b.fillStyle='rgba(255,214,150,.16)'; for(const [a,q,r] of [[-29,5,5],[-17,11,6],[3,13,8],[21,10,5],[34,6,3]]){ b.beginPath(); b.ellipse(a,q,r,2,0,0,TAU); b.fill(); } }
    b.restore(); },
  draw(Z,dt,L){ const S=Z.S, top=patchAt(1), bot=patchAt(7), gy=top.y-72*top.k; fzBg(fzBackOf(this),gy-14,WIDE?0.62:0.6);
    /* the tilled bed */
    const wT=(WIDE?1:0.98)*(patchAt(2).x-L.cx+62*top.k), wB=patchAt(8).x-L.cx+70*bot.k, yT=top.y-44*top.k, yB=bot.y+44*bot.k, cx=L.cx; const bed=patchImg(), r=PATCH_BED[WIDE?'wide':'tall'];
    if(bed){ b.fillStyle='rgba(30,26,8,.22)'; b.beginPath(); b.ellipse(cx,yB-3,wB+10,13,0,0,TAU); b.fill(); b.drawImage(bed,r[0],r[1],r[2],r[3],cx-wB,yT-9,wB*2,yB-yT+17); }
    const F=patchFolk(), rv=Z.st==='rival'?Z.riv:null;
    if(S.big){ const g=S.big, C=patchAt(4), u=clamp(g.t/420,0,1), e=u*u*(3-2*u), k=clamp((g.me-g.him)/7,-1,1), J=g.jig>0?g.jig/120:0, z=WIDE?1:0.8, dx=WIDE?168:112, put=(P,s,f)=>{ const x=lerp(P[0],C.x-k*30+s*dx,e), y=lerp(P[1],C.y+46,e), zz=lerp(P[2],z,e); b.save(); b.translate(x,y); b.rotate(e*(s*0.1+s*(s<0?J*0.07:0.05*Math.max(0,Math.sin(G.t/160))))); b.translate(-x,-y); f(x,y,zz); b.restore(); return [x-s*9*zz,y-62*zz,e]; };
      const A=put(F.me,-1,(x,y,q)=>fzKait(x,y,q,3,false)), D=put(F.him,1,(x,y,q)=>fzFolk('gerald',x,y,q,'idle_southwest')); S.pull=[A,D]; }
    else if(!rv) fzKait(F.me[0],F.me[1],F.me[2],3,false); else { const u=rv.over?0:Math.max(0,Math.sin(rv.t/90))*0.05; fzFolk(rv.r.art,F.me[0],F.me[1],F.me[2],'idle_southeast',{sq:-u,rot:u*0.8}); }
    if(!S.big) fzFolk('gerald',F.him[0],F.him[1],F.him[2],Math.floor(G.t/1600)%2?'idle_southwest':'idle_down',{sq:-(Z.st==='go'&&S.his-Z.t<160?0.04:0)});
    if(S.big){ const g=S.big, C=patchAt(4), k=clamp((g.me-g.him)/7,-1,1), u=clamp(g.t/350,0,1), z=150*(WIDE?1:0.95)*(1-Math.pow(1-u,3)), J=g.jig>0?Math.sin(g.jig/9)*4:0; b.fillStyle='rgba(20,12,6,.45)'; b.beginPath(); b.ellipse(C.x,C.y+18,96,22,0,0,TAU); b.fill(); b.save(); b.translate(C.x-k*36+J,C.y+14); b.rotate(-k*0.16); drawCropIcon(b,'pumpkin',0,-z*0.42,z); b.restore();
      /* (a vine each to haul on) */ if(S.pull&&u>=1) S.pull.forEach(([x,y,e],i)=>{ const s=i?1:-1, x0=C.x-k*36+J+s*10, y0=C.y-z*0.84; for(const [w,c] of [[5,'#22301a'],[2.8,'#6f8f3c']]){ b.strokeStyle=c; b.lineWidth=w; b.lineCap='round'; b.beginPath(); b.moveTo(x0,y0); b.quadraticCurveTo((x0+x)/2,Math.max(y0,y)+4,lerp(x0,x,e),lerp(y0,y,e)); b.stroke(); } });
      const w=Math.min(300,LW-50,WIDE?2*(fzBoardBox().x-20-LW/2):999), y=C.y-(WIDE?118:128); rpgWin({x:LW/2-w/2-8,y:y-12,w:w+16,h:28}); b.fillStyle='#10163c'; b.fillRect(LW/2-w/2,y-3,w,10); b.fillStyle=k>0?'#ffd24a':'#8ab4ff'; b.fillRect(LW/2,y-4,-k*w/2,12); b.fillStyle='#fff'; b.fillRect(LW/2-1.5,y-7,3,18); const im1=portraitImg('kaitlyn'); if(Z.st==='go') say_(()=>TO(HT("Pull! Tap, tap, tap!",keyWords("Pull! Pull! Pull!")),LW/2,y-22,24,'#ffe08a','center',true)); }
    else { const [ax,ay]=Z.st==='go'?fzAim():[0,0], aim=padOn()||!IS_TOUCH?(ay+1)*3+ax+1:-1;
      for(let i=0;i<9;i++){ const P=patchAt(i), m=S.M[i]; this.mound(Z,i,false);
        if(m){ const st=m.k==='rat'?'rat':patchStage(m), up=m.gone?1-m.g/260:clamp(m.t/170,0,1)*clamp((m.grow+m.ripe+m.over-m.t)/160,0,1), e=1-Math.pow(1-clamp(up,0,1),3), wob=st==='ripe'?Math.sin(m.t/70)*0.05:0;
          if(!(m.gone&&m.k!=='rat')){ if(st==='ripe') glowAt(P.x,P.y-20*P.k,44*P.k,'#ffd860',0.75); b.save(); b.beginPath(); b.rect(P.x-60*P.k,P.y-130*P.k,120*P.k,134*P.k); b.clip(); b.translate(P.x,P.y+3*P.k+(1-e)*56*P.k); b.rotate(wob);
            if(st==='rat') drawEnemyArt(b,'rat',0,2,0.62*P.k,{kind:'stance',t:m.t}); else { const z=(st==='green'?0.62+0.3*clamp(m.t/m.grow,0,1):1.08)*P.k*0.92; if(st==='over') b.globalAlpha*=0.9; drawCropArt(b,'mature '+(SPECIES[m.k].name.toLowerCase()),0,0,z*(PATCH_Z[m.k]||1)); if(st==='over'){ b.globalCompositeOperation='source-atop'; b.globalCompositeOperation='source-over'; b.globalAlpha=0.35; b.fillStyle='#4a3620'; } } b.restore(); if(st==='over'&&!m.gone) patchFly(P,m); } }
        this.mound(Z,i,true); if(Z.st==='go'&&(i===aim||S.lit>0&&i===S.aim)){ b.strokeStyle=S.shy>0?'#ff9a8a':'#fff6d0'; b.lineWidth=2.4; b.beginPath(); b.ellipse(P.x,P.y+5*P.k,44*P.k,16*P.k,0,0,TAU); b.stroke(); } } }
    b.fillStyle='#6a4426'; S.dirt.forEach(d=>{ b.globalAlpha=1-d.t/520; b.fillRect(d.x,d.y,d.s,d.s); }); b.globalAlpha=1;
    S.fly.forEach(f=>{ const k=f.t/620, T=f.him&&!rv?F.him:F.me, x=lerp(f.x,T[0],1-Math.pow(1-k,2)), y=lerp(f.y,T[1]-40*T[2],k)-Math.sin(k*Math.PI)*88; b.save(); b.translate(x,y); b.rotate(k*(f.him?5:-5)); drawCropIcon(b,f.k,0,0,f.s*(1-k*0.45)); b.restore(); });
    if(Z.st==='go'&&S.run>=3&&!S.big) say_(()=>TO(S.run+" in a row"+(S.run>=PATCH_RUN[1]?"  x3":S.run>=PATCH_RUN[0]?"  x2":""),LW/2,PATCH_ROW(),19,'#b8f0a0','center',true)); }};
/* (how big each plant's drawn, so they're all about a mound's size) */
const PATCH_Z={carrot:0.8,radish:0.95,beet:0.95,squash:0.8,tomato:0.62,strawberry:0.8};
function patchHeap(top){ b.beginPath(); b.moveTo(-46,12); b.quadraticCurveTo(-40,-9,-26,-2.4); if(top) b.quadraticCurveTo(0,-15,26,-2.4); else b.quadraticCurveTo(0,10,26,-2.4); b.quadraticCurveTo(40,-9,46,12); b.quadraticCurveTo(0,28,-46,12); b.closePath(); }
/* (gone over: a couple of flies) */
function patchFly(P,m){ b.fillStyle='#2a2018'; for(let i=0;i<3;i++){ const a=m.t/120+i*2.1; b.beginPath(); b.arc(P.x+Math.cos(a)*18*P.k,P.y-(34+Math.sin(a*1.7)*10)*P.k,1.3,0,TAU); b.fill(); } }
const lerp=(a,z,k)=>a+(z-a)*k;

/* ================================================================
   FALL: PUMPKIN PUNT. Hold to wind up and let go in the gold; then Chason lobs the pumpkin, and she kicks as the ring closes on her
   boot: early sends it up, late sends it along the ground. One to practise, then the one that counts. S.p: the pumpkin's flight,
   in feet: where it is (x along, y up), launched at t0. Her belts help a touch (PUNT_BELT each).
   ================================================================ */
const PUNT_FULL=118, PUNT_BELT=0.012, PUNT_G=32, PUNT_LOB=950, PUNT_PPF=()=>WIDE?4.6:3.4;
/* power v (0 to 1.03) and the timing (ms, early is less than nothing) make a kick: angle (degrees), and how far it carries */
function puntShot(v,ms){ const pw=v>=0.97?0.66:v>=0.8?1:0.42+0.58*v/0.8, a=clamp(44-ms*0.17,7,82), q=1-Math.min(0.55,Math.max(0,Math.abs(ms)-22)/420), full=PUNT_FULL*(1+PUNT_BELT*yardBeltN()); return {a,R:Math.max(4,full*pw*q*Math.sin(2*a*Math.PI/180)),pw,ms}; }
/* a flight of R feet at a degrees, with its bounces: [[from, to, height, seconds]...] */
function puntPath(R,a){ const h=R*Math.tan(a*Math.PI/180)/4, L=[]; let x=0, r=R, H=h; const roll=clamp(1.25-a/70,0.25,1); for(let i=0;i<4&&r>1.4;i++){ L.push([x,x+r,H,Math.max(0.16,2*Math.sqrt(2*Math.max(0.3,H)/PUNT_G))]); x+=r; r*=i?0.4*roll:0.26*roll; H*=i?0.2:0.14; } return {L,end:x}; }
/* (a townsperson's: the carry that ends up at d feet) */
function puntTo(d,a){ let lo=1, hi=d; for(let i=0;i<24;i++){ const m=(lo+hi)/2; puntPath(m,a).end<d?lo=m:hi=m; } return puntPath((lo+hi)/2,a); }
const puntPos=(P,t)=>{ let s=t; for(let i=0;i<P.L.length;i++){ const [a,z,h,T]=P.L[i]; if(s<T){ const u=s/T; return {x:a+(z-a)*u,y:4*h*u*(1-u),i}; } s-=T; } return {x:P.end,y:0,i:P.L.length,done:true}; };
const puntPlace=()=>{ const L=fzL(); return {gy:WIDE?L.T1-74:L.T0+L.H*0.77,x:WIDE?L.cx-150:78,z:WIDE?1.08:0.98}; };
FZG.punt={name:"Pumpkin Punt",host:'Chason',hostArt:'chason',back:'backdrop_fall',music:'battle',kicks:true,ownCount:true,noPop:true,unit:(v,s)=>Math.round(v)+(s?"'":" feet"),ms:5200,
  intro:[["Pumpkin Punt! One pumpkin. One kick. Furthest one wins.",'chason-pumped'],["You get one to practice on. The second one counts. Hips, sis. It's all hips.",'chason-grin']],turn:"You're up, sis! First one's just for practice.",
  rivals:[{who:"Cap'n",art:"cap'n",base:78,spread:6,a:33,say:"We measurin' from where I'm standin', or from where I started walkin'?",done:"I'm countin' the part where it rolled into the road.",face:'capn-grin',doneFace:'capn-chuckle'},
    {who:'Lil',art:'lil',base:100,spread:6,a:46,say:"That pumpkin is in the WRONG PLACE.",done:"There. Now it's in several places.",face:'lil-furious',doneFace:'lil-friendly'},
    {who:'Doc',art:'doc',base:120,spread:5,a:41,say:"I'm so sorry about this. ...I'm talking to the pumpkin.",done:"Multiple displaced fragments. I apologized again.",face:'doc-anxious',doneFace:'doc'}],
  colette:{a:89,ms:5200,say:"Is there a limit?",done:"It'll be a while.",face:'colette',doneFace:'colette-eyes-closed'},
  win:"SIS. That one's got a zip code! Blue ribbon!",lose:"Good boot! Pumpkin had a family, but good boot.",
  start(Z){ Z.S={n:0,ph:'wait',t:0,v:0,cam:0,p:null,bits:[],kick:null,best:0,shots:[]}; },
  go(Z){ const S=Z.S; S.n=1; this.next(Z); fzSay("Hold it. Let go in the gold.",2600,'chason-pumped'); },
  next(Z){ const S=Z.S; S.ph='power'; S.t=0; S.v=0; S.p=null; S.bits=[]; S.kick=null; S.down=false; fzMe().show=0; },
  status:Z=>Z.st==='go'?(Z.S.n<2?"Practice":"This one counts"):"One kick",
  rivalStart(Z,q){ const S=Z.S; S.p=null; S.kick=null; S.bits=[]; S.cam=0; S.ph='rival'; S.fly=false; },
  rivalSkip(Z,q){ Z.S.cam=0; Z.S.p=null; Z.S.bits=[]; Z.S.fly=true; },
  launch(Z,P,who){ const S=Z.S; S.p={P,t:0,who,hits:0,rot:0}; { const [x,y]=this.bootAt(Z), q=puntPlace(); S.p.bx=x-q.x-46*q.z+7; S.p.by=q.gy-10-y; } Z.shake=240; sfxAt('fest_boot'); const p=puntPlace(), [x,y]=this.bootAt(Z); glow({x,y,size:22,life:170,col:'#ffffff'}); glow({x,y,ring:true,r0:4,r1:34,w:3,life:320,col:'#ffd860'}); if(FX2) blowFx(x-4,y,2,1,['#ffffff','#ffe08a','#ffb050']); },
  bootAt(Z){ const p=puntPlace(); if(Z.st==='rival'){ return fzBoot(Z.riv.r.art,p.x,p.gy,p.z,'body'); } const R=batlRow('kick'), F=R&&R.R.f[YARD_KICK.body.hit]; return F?[p.x+(F[4]+F[2])*2*p.z/SC/(R.hd||1)-5*p.z,p.gy-52*p.z]:[p.x+60*p.z,p.gy-52*p.z]; },
  press(Z){ const S=Z.S; if(S.ph==='power'){ S.down=true; sfxAt('yard_hold'); } else if(S.ph==='lob'){ const e=S.t-fzLate()-S.at; if(Math.abs(e)>330&&e<0){ return; } this.boot(Z,e); } else if(S.ph==='rest'&&S.t>500) this.after(Z); },
  release(Z){ const S=Z.S; if(S.ph!=='power'||!S.down) return; S.down=false; S.ph='lob'; S.t=0; S.at=PUNT_LOB+rnd(120,620); S.lob0=S.at-PUNT_LOB; fzPop(S.v>=0.97?"Too much!":S.v>=0.8?"Perfect!":S.v>0.6?"Good":"A little shy",puntPlace().x+40,puntPlace().gy-190*puntPlace().z,S.v>=0.8&&S.v<0.97?'#ffe08a':'#c8d4ff',24); },
  boot(Z,e){ const S=Z.S, sh=puntShot(S.v,e); S.ph='fly'; S.t=0; S.kick={t:0}; S.shot=sh; const w=Math.abs(e)<40?["PERFECT!",'#ffe08a']:Math.abs(e)<95?["Good",'#b8f0a0']:e<0?["Early: up it goes",'#c8d4ff']:["Late: along the ground",'#c8d4ff'], [x,y]=this.bootAt(Z); fzPop(w[0],x+10,y-44,w[1],28); this.launch(Z,puntPath(sh.R,sh.a)); },
  after(Z){ const S=Z.S, d=S.d||0; S.shots.push(d); if(S.n<2){ S.n=2; S.cam=0; this.next(Z); fzSay(d>95?"Do THAT again!":d>60?"Okay! Now that one counts.":"Shake it off. This one counts.",2400,'chason-pumped'); } else fzFinish(Math.round(d)); },
  splat(Z,x){ const S=Z.S; for(let i=0;i<16;i++) S.bits.push({x,y:1,vx:rnd(-9,13),vy:rnd(5,22),r:Math.random()*6,s:rnd(3,8),t:0,k:i%4===0}); sfxAt('fest_splat'); },
  tick(Z,dt){ const S=Z.S, p=S.p; S.t+=dt; if(S.kick) S.kick.t+=dt;
    if(Z.st==='rival'){ const q=Z.riv; if(!S.fly&&q.t>1500){ S.fly=true; S.kick={t:0}; this.launch(Z,q.r.col?{L:[[0,8,900,40]],end:8}:puntTo(q.r.sc,q.R.a),q); } }
    if(Z.st==='go'&&S.ph==='power'&&S.down){ S.v=Math.min(1.03,S.v+dt/1050); if(S.v>=1.03) this.release(Z); }
    if(Z.st==='go'&&S.ph==='lob'&&S.t>S.at+300){ S.ph='rest'; S.t=0; S.d=3; fzMe().show=3; S.p={P:{L:[],end:3},t:9,hits:9,rot:0,splat:true}; this.splat(Z,1); fzSay("It came right at you, sis.",2400,'chason-sad'); }
    if(p&&!p.splat){ p.t+=dt/1000; const q=puntPos(p.P,p.t); p.rot+=dt*(q.done?0:0.011)*(q.i?0.6:1); if(q.i>p.hits&&!q.done){ p.hits=q.i; sfxAt('fest_thud'); for(let i=0;i<5;i++) S.bits.push({x:q.x,y:0.5,vx:rnd(-4,8),vy:rnd(3,9),r:0,s:rnd(1.5,3),t:0,g:true}); }
      const row=Z.st==='rival'?Z.riv.r:fzMe(); if(!row.col) row.show=q.x; if(q.done){ p.splat=true; this.splat(Z,p.P.end); if(Z.st==='go'){ S.d=p.P.end; S.ph='rest'; S.t=0; row.show=Math.round(S.d); fzPop(Math.round(S.d)+" feet!",LW/2,fzL().T0+fzL().H*0.4,'#ffe08a',38,1700); } } }
    if(Z.st==='go'&&S.ph==='rest'&&S.t>2300) this.after(Z);
    S.bits=S.bits.filter(q=>{ q.t+=dt; const s=dt/1000; q.x+=q.vx*s; q.y+=q.vy*s; q.vy-=PUNT_G*1.4*s; if(q.y<0){ q.y=0; q.vx*=0.4; q.vy=0; } return !q.g||q.t<500; });
    /* the view goes with it */
    const ppf=PUNT_PPF(), pl=puntPlace(), at=p?(p.splat?p.P.end:puntPos(p.P,p.t).x):0, want=p&&!(Z.st==='rival'&&Z.riv.r.col)?Math.max(0,at*ppf-(WIDE?230:90)):0; S.cam+=(want-S.cam)*Math.min(1,dt/(S.p?90:260)); },
  draw(Z,dt,L){ const S=Z.S, p=puntPlace(), ppf=PUNT_PPF(), cam=S.cam, X=ft=>p.x+46*p.z+ft*ppf-cam, gy=p.gy; let vy=0; { const q=S.p&&!S.p.splat?puntPos(S.p.P,S.p.t):null; if(q){ const top=gy-60*p.z-q.y*ppf, lim=L.T0+(WIDE?130:200); if(top<lim&&!(Z.st==='rival'&&Z.riv.r.col)) vy=Math.min(lim-top,170); } S.vy=(S.vy||0)+(vy-(S.vy||0))*Math.min(1,dt/120); } b.save(); b.translate(0,S.vy);
    fzBg(fzBackOf(this),gy-44,WIDE?0.62:0.6,cam*0.22,1.12); if(S.vy>1){ b.fillStyle='#8fb6d8'; }
    /* the mown field going by, a flag every 25 feet */
    { const W=25*ppf, i0=Math.floor((L.X0-X(0))/W)-1; for(let i=i0;X(i*25)<L.X1+W;i++){ if(i%2===0){ b.fillStyle='rgba(255,246,190,.13)'; b.beginPath(); b.moveTo(X(i*25)+16,gy-40); b.lineTo(X(i*25)+W+16,gy-40); b.lineTo(X(i*25)+W-34,L.T1+20); b.lineTo(X(i*25)-34,L.T1+20); b.closePath(); b.fill(); }
        if(i>0){ const x=X(i*25)+4; b.strokeStyle='#3b2a20'; b.lineWidth=2.6; b.beginPath(); b.moveTo(x,gy-10); b.lineTo(x,gy-48); b.stroke(); b.strokeStyle='#e8dcc0'; b.lineWidth=1.3; b.stroke(); b.beginPath(); b.moveTo(x+0.6,gy-48); b.quadraticCurveTo(x+12,gy-46+Math.sin(G.t/260+i)*1.5,x+21,gy-41); b.quadraticCurveTo(x+11,gy-36,x+0.6,gy-34); b.closePath(); b.fillStyle=i%4===0?'#c2483c':'#dfae4c'; b.fill(); b.strokeStyle='#3b2a20'; b.lineWidth=1; b.stroke(); const n=i*25; say_(()=>TO(n,x,gy+8+S.vy,16,'#fff6dc','center',true)); } } }
    /* the furthest so far: a peg for everyone who's kicked */
    Z.board.forEach(r=>{ if(r.col||!(r.done||Z.riv&&Z.riv.r!==r&&r.show>0||Z.st==='go'&&!r.me)) return; const x=X(r.sc); if(x<L.X0-20||x>L.X1+20) return; b.fillStyle='#5a3a22'; b.fillRect(x-1.2,gy+2,2.4,12); fzFace(r.art,x-9,gy+12,18,9); });
    /* who's about */
    const col=Z.st==='rival'&&Z.riv.r.col; if(X(0)>L.X0-160){ const hx=p.x+(WIDE?168:150)-cam; fzFolk('chason',hx,gy-46,p.z*0.78,'idle_west'); for(let i=0;i<4;i++) drawCropIcon(b,'pumpkin',hx+32*p.z+[0,17,8,25][i]*p.z,gy-50-[0,1,11,3][i]*p.z,18*p.z);
      const kx=p.x-cam; if(Z.st==='rival'){ const k=S.kick, up=k&&k.t<520; if(up){ if(!fzFolkKick(Z.riv.r.art,kx,gy,p.z,'body')) fzFolk(Z.riv.r.art,kx,gy,p.z,'idle_east'); } else fzFolk(Z.riv.r.art,kx,gy,p.z,'idle_east',{rot:!S.fly&&Z.riv.t>900?-0.05*Math.sin(clamp((Z.riv.t-900)/600,0,1)*Math.PI):0}); if(!S.fly) { const [bx,by]=fzBoot(Z.riv.r.art,kx,gy,p.z,'body'); const u=clamp((Z.riv.t-600)/900,0,1); this.lob(hx,gy-30,bx,by,u,p.z); } }
      else if(Z.st==='go'){ const k=S.kick, hit=YARD_KICK.body.hit, n=batlN('kick'); let f=0; if(k) f=k.t<30?hit-1:k.t<230?hit:Math.min(n-1,hit+1+(k.t-230)/330*(n-2-hit)); else if(S.down) f=0; b.save(); if(S.down) b.translate(-6*S.v*p.z+Math.sin(G.t/22)*S.v*1.2,0); fzKaitRow(kx,gy,p.z,'kick',f); b.restore();
        if(S.ph==='lob'){ const [bx,by]=this.bootAt(Z), u=clamp((S.t-S.lob0)/PUNT_LOB,0,1.25), near=Math.abs(S.t-S.at)<45, r=(13+Math.max(0,1-u)*60)*p.z, a=clamp(u*4,0,1); this.lob(hx,gy-30,bx,by,u,p.z); if(u>0){ b.globalAlpha=a; b.lineWidth=5; b.strokeStyle='rgba(20,16,36,.55)'; b.beginPath(); b.arc(bx,by,r,0,TAU); b.stroke(); b.lineWidth=3.2; b.strokeStyle=near?'#ffffff':'#ffd24a'; b.beginPath(); b.arc(bx,by,r,0,TAU); b.stroke(); b.lineWidth=1.8; b.strokeStyle='rgba(255,255,255,.85)'; b.beginPath(); b.arc(bx,by,13*p.z,0,TAU); b.stroke(); b.globalAlpha=1; } } }
      else fzKait(kx,gy,p.z,2,false); }
    if(S.p&&!S.p.splat){ const q=puntPos(S.p.P,S.p.t), e=q.i?0:1-clamp(q.x/Math.max(1,Math.min(40,S.p.P.L[0]?S.p.P.L[0][1]*0.8:1)),0,1), x=X(q.x)+e*S.p.bx, y=gy-10-q.y*ppf-e*S.p.by; b.fillStyle='rgba(16,26,20,'+(0.32*clamp(1-q.y/60,0.25,1)).toFixed(3)+')'; b.beginPath(); b.ellipse(x,gy+1,13*clamp(1-q.y/90,0.4,1),3.4,0,0,TAU); b.fill(); b.save(); b.translate(x,y); b.rotate(S.p.rot); drawCropIcon(b,'pumpkin',0,0,30*p.z); b.restore(); }
    S.bits.forEach(q=>{ b.save(); b.translate(X(q.x),gy-q.y*ppf); b.rotate(q.r+q.t/200*(q.y>0?1:0)); if(q.g){ b.globalAlpha=1-q.t/500; b.fillStyle='#b8a05a'; b.fillRect(-q.s/2,-q.s/2,q.s,q.s); } else if(q.k){ b.fillStyle='#fff0c0'; b.beginPath(); b.ellipse(0,0,2.6,1.5,0,0,TAU); b.fill(); } else { b.fillStyle='#e8762a'; b.strokeStyle='#5a2a10'; b.lineWidth=0.9; b.beginPath(); b.moveTo(-q.s,q.s*0.3); b.quadraticCurveTo(0,-q.s*1.1,q.s,q.s*0.3); b.quadraticCurveTo(0,q.s*0.1,-q.s,q.s*0.3); b.closePath(); b.fill(); b.stroke(); b.fillStyle='#ffc46a'; b.fillRect(-q.s*0.5,q.s*0.02,q.s,q.s*0.16); } b.restore(); });
    b.restore(); fzTint(); },
  lob(hx,hy,bx,by,u,z){ if(u<=0){ drawCropIcon(b,'pumpkin',hx-16*z,hy-70*z,30*z); return; } const k=Math.min(1,u), x=hx-16*z+(bx+8*z-hx+16*z)*k+(u>1?-10*(u-1)*4:0), y=hy-70*z+(by-hy+70*z)*k-Math.sin(k*Math.PI)*62*z+(u>1?(u-1)*4*70*z:0); b.save(); b.translate(x,y); b.rotate(-u*4); drawCropIcon(b,'pumpkin',0,0,30*z); b.restore(); },
  over(Z,L){ const S=Z.S, p=puntPlace(); if(Z.st==='go'&&S.ph==='power') fzGauge(WIDE?p.x+70:LW/2,p.gy-(WIDE?212:214)*p.z,190,S.v,0.8,0.97,S.down?"":HT("Hold, then let go",keyWords("Hold "+(padOn()?PADCH.cross:"J")+", then let go"))); else if(Z.st==='go'&&S.ph==='lob'&&S.n<2) say_(()=>TO("Kick as the ring closes!",WIDE?p.x+70:LW/2,p.gy-226*p.z,20,'#ffe08a','center',true)); if(Z.st==='go'&&S.p) say_(()=>TO(Math.round(fzMe().show)+"'",LW/2,L.T0+(WIDE?108:180),30,'#ffffff','center',true)); if(Z.st==='rival'&&S.p&&!Z.riv.r.col) say_(()=>TO(Math.round(Z.riv.r.show)+"'",LW/2,L.T0+(WIDE?108:180),30,'#ffffff','center',true)); }};

/* ================================================================
   FALL: BEST IN SHOW. Pick a crop (or borrow Ginger's carrot), polish it in three strokes, each let go in the gold, and three judges
   turn over a card each, out of ten: Chason for its size (what it's worth), Ginger for its season, Doc for its finish.
   ================================================================ */
const SHOW_STROKES=[[1300,0.78,0.96],[1000,0.8,0.955],[780,0.82,0.95]];
const showSize=k=>clamp(Math.round(4+6*Math.log(SPECIES[k].value/26)/Math.log(150/26)),4,10), showSeason=k=>k==='pumpkin'?10:SPECIES[k].best==='fall'?9:SPECIES[k].best==='summer'?6:5;
const SHOW_SAY={size:[[10,"That is a UNIT."],[8,"Look at the shoulders on it!"],[6,"Solid. Good macros."],[0,"It's doing its best."]],
  season:[[10,"The very picture of fall."],[9,"Just what the month ordered."],[6,"Lovely. A little late for summer."],[0,"Charming. Wrong season."]],
  shine:[[10,"No acute findings."],[8,"Unremarkable. That's a compliment."],[5,"Mild surface irregularity."],[0,"I'd like to get another view."]]};
const showSaid=(w,v)=>SHOW_SAY[w].find(q=>v>=q[0])[1], SHOW_L=["Size","Season","Finish"], SHOW_J=[['size','chason'],['season','ginger'],['shine','doc']];
FZG.show={name:"Best in Show",host:'Ginger',hostArt:'ginger',back:'backdrop_fall',unit:v=>String(v),ms:5600,ownCount:true,fixed:true,sub:"Out of 30",
  intro:["Best in Show! Bring us the finest thing you've grown. Chason judges size, I judge the season, and Doc judges... finish, he calls it.","You'll have a cloth to polish it with. Gently. Stop when it shines."],turn:"Whenever you're ready, Kaitlyn. Show us what you've grown.",
  rivals:[{who:'Scooter',art:'scooter',base:15,spread:1,it:'artichoke',mix:[0.3,0.46],say:"I brought y'all a rose. Biggest one I ever saw.",done:"...What do you mean, you eat it?",face:'scooter-wink',doneFace:'scooter-sheepish'},
    {who:'Phil',art:'phil',base:20,spread:1,it:'chanterelle',mix:[0.2,0.45],say:"Chanterelles. Found 'em, washed 'em, talked to 'em.",done:"They're good listeners.",face:'phil-hands-on-chin',doneFace:'phil-grin'},
    {who:'Gerald',art:'gerald',base:26,spread:0,crop:'beet',mix:[0.36,0.32],say:"Just a beet. Nothing special about her. ...Don't you listen, Dolores.",done:"She's had a good life.",face:'gerald',doneFace:'gerald-happy'}],
  win:"It's beautiful. I may write something about it. In a major key. Congratulations!",lose:"It was lovely, Kaitlyn, truly. It just needed one more rest. Don't we all.",
  start(Z){ Z.S={ph:'wait',t:0,sel:0,L:cropList().map(k=>({k})).concat([{k:'carrot',lent:true}]),q:[],v:0,i:0}; }, go(Z){ Z.S.ph='pick'; },
  status:Z=>Z.st==='go'&&Z.S.ph==='polish'?"Polish "+Math.min(3,Z.S.i+1)+" of 3":"Out of 30",
  split:(sc,mix)=>{ const a=clamp(Math.round(sc*mix[0]),1,10), z=clamp(Math.round(sc*mix[1]),1,10); return [a,z,clamp(sc-a-z,0,10)]; },
  rivalStart(Z,q){ const c=this.split(q.r.sc,q.R.mix); q.cards=c; q.r.sc=c[0]+c[1]+c[2]; q.seen=0; }, rivalSkip(Z,q){ q.seen=3; },
  grid(Z){ const L=fzL(), n=Z.S.L.length, cols=WIDE?Math.min(8,Math.floor((SCR_W-214)/70)):4, w=WIDE?70:82, h=WIDE?66:72, rows=Math.ceil(n/cols), W=cols*w+16, H=rows*h+88, CX=WIDE?(L.X0+L.X1-186)/2:LW/2, x=CX-W/2, y=WIDE?L.T0+84:L.T0+Math.max(156,(L.H-H)/2+40); return {x,y,w:W,h:H,cols,cw:w,ch:h,at:i=>({x:x+8+(i%cols)*w,y:y+10+Math.floor(i/cols)*h,w:w-2,h:h-2}),btn:{x:CX-70,y:y+H-40,w:140,h:32}}; },
  key(Z,k){ const S=Z.S; if(S.ph!=='pick') return false; const G0=this.grid(Z), n=S.L.length; let i=S.sel; if(isLeft(k)) i--; else if(isRight(k)) i++; else if(isUp(k)) i-=G0.cols; else if(isDown(k)) i=Math.floor(i/G0.cols)<Math.floor((n-1)/G0.cols)?Math.min(n-1,i+G0.cols):i; else return false; if(i>=0&&i<n&&i!==S.sel){ S.sel=i; sfxAt('menu_move'); } return true; },
  touch(Z,x,y){ const S=Z.S; if(S.ph!=='pick') return false; const G0=this.grid(Z), i=S.L.findIndex((_,j)=>fzIn(G0.at(j),x,y,0)); if(i>=0){ if(S.sel===i) this.press(Z); else { S.sel=i; sfxAt('menu_move'); } } else if(fzIn(G0.btn,x,y)) this.press(Z); return true; },
  press(Z){ const S=Z.S; if(S.ph==='pick'){ const e=S.L[S.sel]; S.it=e; S.ph='polish'; S.t=0; S.i=0; S.q=[]; S.v=0; S.down=false; sfxAt('menu_confirm'); if(!Z.fun&&!e.lent){ G.crops[e.k]--; if(G.crops[e.k]<=0) delete G.crops[e.k]; } if(e.lent) fzSay("That one's mine. It's a carrot, but it tries.",2600,'ginger'); return; }
    if(S.ph==='polish'&&S.i<3&&S.t>250){ S.down=true; } },
  release(Z){ const S=Z.S; if(S.ph!=='polish'||!S.down) return; S.down=false; const [,a,z]=SHOW_STROKES[S.i], v=S.v, mid=(a+z)/2, q=v>z?Math.max(1,6-(v-z)*70):v>=a?10-Math.round(Math.abs(v-mid)/(z-a)*2):Math.max(1,9-(a-v)*16), p=this.spot(); S.q.push(q); S.i++; S.t=0; S.v=0; S.shine=(S.shine||0)+q/30; const w=v>z?["Too much!",'#ff9a8a']:v>=a?["Shining!",'#ffe08a']:q>5?["Nearly",'#b8f0a0']:["A little more",'#c8d4ff']; fzPop(w[0],p.x,p.y-84*p.z,w[1],27); sfxAt(v>=a&&v<=z?'fest_shine':'fest_miss');
    if(v>=a&&v<=z) for(let i=0;i<10;i++) glow({x:p.x+rnd(-34,34),y:p.y-rnd(10,70),vy:-0.03,size:rnd(3,7),life:rnd(400,800),col:'#fff2b8'}); if(S.i>=3){ S.ph='judge'; S.t=-500; S.seen=0; const sh=Math.round(S.q.reduce((x,y)=>x+y,0)/3); S.cards=[showSize(S.it.k),showSeason(S.it.k),clamp(sh,1,10)]; } },
  tick(Z,dt){ const S=Z.S; S.t+=dt; if(S.ph==='polish'&&S.down){ S.v=Math.min(1.05,S.v+dt/SHOW_STROKES[S.i][0]); if(S.v>=1.05) this.release(Z); }
    const flip=(q,t,row,talk)=>{ const n=clamp(Math.floor(t/1050)+1,0,3); if(t<0) return; q.seen=q.seen||0; while(q.seen<n){ row.show+=q.cards[q.seen]; const j=SHOW_J[q.seen]; if(talk) fzSay(showSaid(j[0],q.cards[q.seen]),1500,j[1]); q.seen++; sfxAt('fest_card'); } };
    if(Z.st==='rival'&&!Z.riv.over) flip(Z.riv,Z.riv.t-1700,Z.riv.r,false);
    if(Z.st==='go'&&S.ph==='judge'){ flip(S,S.t,fzMe(),true); if(S.t>4300) fzFinish(S.cards[0]+S.cards[1]+S.cards[2]); } },
  spot(){ const L=fzL(); return {x:L.cx,y:WIDE?L.T1-104:L.T0+L.H*0.7,z:WIDE?1.05:0.95}; },
  draw(Z,dt,L){ const S=Z.S, p=this.spot(), z=p.z, ty=p.y+18*z, X=WIDE?210:158; fzBg(fzBackOf(this),ty-92*z,WIDE?0.62:0.6); fzTint();
    /* the three judges behind a long table */
    SHOW_J.forEach(([,id],i)=>fzFolk(id,p.x+(i-1)*(WIDE?128:104),ty+4*z,z*0.94,'idle_down',{noShadow:true}));
    drawCloth(p.x-X,ty-52*z,X*2,24*z,60*z);
    const q=Z.st==='rival'?Z.riv:null, cards=q?q.cards:S.cards, seen=q?(q.over?3:q.seen):S.seen||0;
    SHOW_J.forEach((j,i)=>{ const cx=p.x+(i-1)*(WIDE?128:104), cy=ty-60*z; if(Z.st!=='talk'&&!(Z.st==='go'&&S.ph==='pick')) say_(()=>TO(SHOW_L[i],cx,ty-(i===1?140:165)*z,16,'#ffe9b8','center',true)); if(cards&&i<seen) judgeCard(cx+(WIDE?36:27)*z,cy-20*z,cards[i],z); });
    /* what's being shown, on a cushion before them */
    const it=q?q.R:S.it||(Z.st==='go'&&S.ph==='pick'?S.L[S.sel]:null), up=q?clamp((q.t-500)/420,0,1):1;
    yardShadow(p.x,ty+44*z,54*z); drawCushion(p.x,ty+40*z,z);
    if(it&&up>0){ const sz=(q&&q.R.who==='Gerald'?86:it.k==='pumpkin'?92:78)*z, y=ty+24*z-sz*0.45-(1-up)*120, sh=q?0.6:S.ph==='judge'?1:clamp((S.shine||0)+(S.down?S.v*0.2:0),0,1); if(sh>0.05) glowAt(p.x,y,sz*0.72,'#ffe9a0',0.55*sh); if(it.k||it.crop) drawCropIcon(b,it.k||it.crop,p.x,y,sz); else drawShopPic(it.it,p.x,y,sz,sz);
      if(sh>0.3&&Math.random()<sh*0.05) glow({x:p.x+rnd(-0.4,0.4)*sz,y:y+rnd(-0.4,0.3)*sz,size:rnd(5,9),life:420,col:'#ffffff'});
      if(S.ph==='polish'&&Z.st==='go'){ const k=S.down?Math.sin(S.v*30)*24*z:30*z; drawShopPic('cleaning cloth',p.x+k,y+(S.down?Math.cos(S.v*15)*9*z:8*z),34*z,34*z); } }
    if(WIDE||q){ const x=p.x-(WIDE?272:138)*(WIDE?1:0.98); if(q) fzFolk(q.r.art,x,ty+62*z,z*(WIDE?1:0.8),'idle_southeast'); else fzKait(x,ty+62*z,z*(WIDE?1:0.8),3,false); } else fzKait(LW*0.12,ty+66*z,z*0.8,3,false); },
  over(Z,L){ const S=Z.S; if(Z.st!=='go') return; const p=this.spot(); if(S.ph==='polish'&&S.i<3){ const s=SHOW_STROKES[S.i]; fzGauge(p.x,L.T0+(WIDE?118:190),200,S.v,s[1],s[2],S.i===0&&!S.down?HT("Hold to polish, let go when it shines",keyWords("Hold "+(padOn()?PADCH.cross:"J")+" to polish, let go when it shines")):""); }
    if(S.ph==='pick'){ const G0=this.grid(Z); rpgWin(G0); S.L.forEach((e,i)=>{ const r=G0.at(i), on=i===S.sel; if(on){ b.fillStyle='rgba(255,214,110,.3)'; b.beginPath(); b.roundRect(r.x,r.y,r.w,r.h,6); b.fill(); b.strokeStyle='#ffe08a'; b.lineWidth=1.4; b.stroke(); } drawCropIcon(b,e.k,r.x+r.w/2,r.y+r.h*0.4,38); say_(()=>TSfit(e.lent?"Ginger's":SPECIES[e.k].name,r.x+r.w/2,r.y+r.h-7,r.w-6,13,on?WIN_TXT.gold:WIN_TXT.body,'center',false,0.7)); });
      const e=S.L[S.sel]; winButton(G0.btn.x,G0.btn.y,G0.btn.w,G0.btn.h,true); say_(()=>{ TSfit(e.lent?"A carrot, on loan from Ginger":SPECIES[e.k].name+"  ·  you have "+G.crops[e.k],G0.btn.x+70,G0.btn.y-9,G0.w-20,16,WIN_TXT.title,'center',true); TS("Show this one",G0.btn.x+70,G0.btn.y+21,17,WIN_TXT.title,'center',true); }); } }};
/* a table with a cloth hanging down its front (x, y its top's back edge; d how deep the top looks, h how far the cloth hangs) */
function drawCloth(x,y,w,d,h){ const ink='#3b2a20', c1='#f1e6cc', c2=season()==='spring'?'#dd93a9':season()==='summer'?'#6aa2c4':'#c56a35'; b.save(); b.lineJoin='round'; yardShadow(x+w/2,y+d+h,w*0.52); const n=Math.round(w/26);
  b.beginPath(); b.moveTo(x+8,y); b.lineTo(x+w-8,y); b.lineTo(x+w,y+d); b.lineTo(x,y+d); b.closePath(); b.fillStyle=c1; b.fill(); b.save(); b.clip(); b.globalAlpha=0.55; b.fillStyle=c2; for(let i=0;i<n;i+=2){ b.beginPath(); b.moveTo(x+8+(w-16)*i/n,y); b.lineTo(x+8+(w-16)*(i+1)/n,y); b.lineTo(x+w*(i+1)/n,y+d); b.lineTo(x+w*i/n,y+d); b.closePath(); b.fill(); } b.fillRect(x,y+d*0.42,w,d*0.3); b.restore(); b.beginPath(); b.moveTo(x+8,y); b.lineTo(x+w-8,y); b.lineTo(x+w,y+d); b.lineTo(x,y+d); b.closePath(); b.strokeStyle=ink; b.lineWidth=1.8; b.stroke();
  const P=()=>{ b.beginPath(); b.moveTo(x,y+d); b.lineTo(x+w,y+d); b.lineTo(x+w-2,y+d+h-4); for(let i=n;i>0;i--) b.quadraticCurveTo(x+w*(i-0.5)/n,y+d+h+(i%2?5:-2),x+w*(i-1)/n+(i===1?2:0),y+d+h-4); b.closePath(); }; P(); b.fillStyle=c1; b.fill(); b.save(); b.clip(); b.globalAlpha=0.5; b.fillStyle=c2; for(let i=0;i<n;i+=2) b.fillRect(x+w*i/n,y+d,w/n,h+8); for(let j=0;j<h;j+=26) b.fillRect(x,y+d+j+8,w,13); b.globalAlpha=1;
  for(let i=0;i<n;i++){ const g=b.createLinearGradient(x+w*i/n,0,x+w*(i+1)/n,0); g.addColorStop(0,'rgba(60,34,40,.2)'); g.addColorStop(0.45,'rgba(255,250,235,.16)'); g.addColorStop(1,'rgba(60,34,40,.12)'); b.fillStyle=g; b.fillRect(x+w*i/n,y+d,w/n+0.5,h+8); } b.fillStyle='rgba(50,28,34,.22)'; b.fillRect(x,y+d,w,4); b.restore(); P(); b.strokeStyle=ink; b.lineWidth=1.8; b.stroke(); b.restore(); }
function drawCushion(x,y,z){ b.save(); b.translate(x,y); b.scale(z,z); b.beginPath(); b.moveTo(-48,-12); b.quadraticCurveTo(0,-22,48,-12); b.quadraticCurveTo(55,-1,47,9); b.quadraticCurveTo(0,16,-47,9); b.quadraticCurveTo(-55,-1,-48,-12); b.closePath(); const g=b.createLinearGradient(0,-20,0,14); g.addColorStop(0,'#a8405c'); g.addColorStop(0.5,'#7d2a44'); g.addColorStop(1,'#4f182c'); b.fillStyle=g; b.fill(); b.strokeStyle='#2a0e1a'; b.lineWidth=2; b.stroke(); b.fillStyle='rgba(255,200,210,.28)'; b.beginPath(); b.ellipse(-12,-11,28,3.6,-0.04,0,TAU); b.fill(); b.strokeStyle='#e2b64a'; b.lineWidth=1.6; b.beginPath(); b.moveTo(-50,1); b.quadraticCurveTo(0,9,50,1); b.stroke(); for(const s of [-1,1]){ b.fillStyle='#e2b64a'; b.strokeStyle='#2a0e1a'; b.lineWidth=1; b.beginPath(); b.moveTo(s*48,7); b.lineTo(s*56,17); b.lineTo(s*47,17); b.closePath(); b.fill(); b.stroke(); } b.restore(); }
function judgeCard(x,y,n,z,long){ b.save(); b.translate(x,y); b.rotate(0.05); b.scale(z,z); const card=shopCut('judge card');
  if(card){ const h=62, w=h*card.width/card.height; if(long){ b.fillStyle='#8a5c34'; b.strokeStyle='#2a1a10'; b.lineWidth=1.2; b.fillRect(-2.6,40,5.2,44); b.strokeRect(-2.6,40,5.2,44); } b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(card,-w/2,-h*0.274,w,h); b.restore(); say_(()=>T(n,x,y+7.5*z,27*z,n>=9?'#9a6408':'#2a2030','center',true)); return; }
  b.fillStyle='#8a5c34'; b.strokeStyle='#3b2a20'; b.lineWidth=1.4; b.beginPath(); b.rect(-2,10,4,long?70:26); b.fill(); b.stroke(); b.beginPath(); b.arc(0,0,17,0,TAU); b.fillStyle='#fffaf0'; b.fill(); b.lineWidth=2.4; b.strokeStyle='#3b2a20'; b.stroke(); b.lineWidth=1.6; b.strokeStyle=n>=9?'#d8a428':'#7a9ac8'; b.beginPath(); b.arc(0,0,14,0,TAU); b.stroke(); b.restore(); say_(()=>T(n,x,y+7.5*z,27*z,'#2a2030','center',true)); }

/* ================================================================
   THE FAIR'S EVENING: RAISIN HELL at the Tipsy Toad (Lil's party; Bella's allowed in). LAST ONE STANDING: muscadine wine and cider;
   a round is a verse of a sailors' tune (an old one, nobody's), tapped along to as the notes reach the mug. A miss is a hiccup, and
   LAST_HIC of them sits her down. The room sways more each round and the notes wander. One by one the others are done; Sister Colette
   never is, so the prize is for second place.
   ================================================================ */
const LAST_HIC=6, LAST_BEAT=[760,720,680,640,600,440], LAST_LEAD=2300, LAST_HIT=150;
/* the tune: four phrases of four beats, [beat, note (semitones from the low D), tapped from which round on] */
const LAST_TUNE=[[[0,7,0],[0.5,7,2],[1,7,0],[1.5,7,3],[2,7,0],[2.5,0,1],[3,3,0],[3.5,7,2]],[[0,5,0],[0.5,5,2],[1,5,0],[1.5,5,3],[2,5,0],[2.5,-2,1],[3,2,0],[3.5,5,2]],[[0,7,0],[0.5,7,2],[1,7,0],[1.5,7,3],[2,7,0],[2.5,9,1],[3,10,0],[3.5,12,2]],[[0,10,0],[1,7,0],[1.5,5,1],[2,2,0],[3,0,0],[3.5,0,4]]];
const LAST_OUT=[null,{who:'Ruby',t:"I'm FINE. Why is the piano looking at me?",face:'ruby-happy'},{who:"Cap'n",t:"Zzz... aye... hard to starboard... zzz.",face:"capn-concentrating"},{who:'Scooter',t:"I wrote a song about this. It goes... it goes...",face:'scooter-sheepish'},{who:'Phil',t:"I'm fine. (He says it from the floor.)",face:'phil-grin'}];
FZG.last={name:"Last One Standing",title:Z=>Z.S.won?"Second place!":"Down she goes",host:'Phil',hostArt:'phil',back:'backdrop_fall',night:true,noTurn:true,unit:(v,s)=>v>=1e8?"standing":s?String(v):v+(v===1?" round":" rounds"),quiet:true,noFun:true,
  intro:[["House rules. A round's a verse. Tap along when the note gets to the mug. Every miss is a hiccup.",'phil'],["Six hiccups and you sit down. Doc's on hand with crackers.",'doc-grin'],["Prize is for second place. We quit pretending about first years ago.",'phil-hands-on-chin'],["...",'colette']],
  rivals:[{who:'Ruby',art:'ruby',base:2,spread:0,live:true},{who:"Cap'n",art:"cap'n",base:3,spread:0,live:true},{who:'Scooter',art:'scooter',base:4,spread:0,live:true},{who:'Phil',art:'phil',base:5,spread:0,live:true},{who:'Sister Colette',art:'colette',base:1e9,spread:0,live:true,col:true}],
  win:"Second place! That's the real first. Here. Drink some water.",lose:"Good run. Sit by the fire. Doc's got the crackers.",
  start(Z){ Z.S={r:-1,ph:'wait',t:0,L:[],hic:0,out:[],sway:0,jolt:0,ripple:0}; Z.board.forEach(r=>{ r.show=0; r.col=r.who==='Sister Colette'; }); }, go(Z){ this.round(Z); },
  round(Z){ const S=Z.S; S.r++; S.ph='toast'; S.t=0; S.L=[]; const bt=LAST_BEAT[S.r], P=[[0,3],[1,3],[0,1],[2,3],[0,3],[0,1,2,3]][S.r]; P.forEach((p,j)=>LAST_TUNE[p].forEach(([q,n,from])=>S.L.push({t:LAST_LEAD+(j*4+q)*bt,n,tap:S.r>=from,ph:Math.random()*6}))); S.end=S.L[S.L.length-1].t+700; fzPop(S.r===5?"Just the two of them...":"Round "+(S.r+1),this.lay().x+this.lay().w/2,this.lay().y+94,'#ffe08a',34,1700); sfxAt('fest_clink'); },
  status:Z=>{ const S=Z.S; return Z.st==='go'?"Hiccups "+Math.min(LAST_HIC,S.hic)+" of "+LAST_HIC:""; },
  hic(Z){ const S=Z.S; S.hic++; S.jolt=1; S.ripple=1; blip(500,0.05,0.12,'square'); blip(760,0.07,0.1,'square'); fzPop("hic!",fzL().cx+rnd(-60,60),this.lay().y-46,'#ff9a8a',26); if(S.hic>=LAST_HIC&&S.r<5) this.down(Z,false); },
  press(Z){ const S=Z.S; if(S.ph!=='tap'&&S.ph!=='toast') return; const t=S.t-fzLate(); let best=null, d=1e9; for(const n of S.L) if(n.tap&&!n.hit&&!n.miss&&Math.abs(n.t-t)<d){ d=Math.abs(n.t-t); best=n; }
    if(best&&d<LAST_HIT+(S.r>3?15:0)){ best.hit=G.t; S.lit=1; blip(293.66*Math.pow(2,best.n/12),0.26,0.16,'triangle'); blip(587.3*Math.pow(2,best.n/12),0.16,0.05,'sine'); if(d<55){ const L=this.lay(); glow({x:L.x,y:L.y,ring:true,r0:12,r1:34,w:3,life:300,col:'#ffd860'}); } return; }
    if(S.ph==='tap'&&d>230&&S.t>LAST_LEAD-200&&S.t<S.end-500){ blip(160,0.12,0.1,'square'); this.hic(Z); } },
  down(Z,won){ const S=Z.S; S.ph='down'; S.t=0; S.won=won; const me=fzMe(); me.show=me.sc=won?6:S.r+1; me.fell=G.t; sfxAt('fest_out'); fzSay(won?"I'm... I'm gonna sit. Is she even... has she BLINKED?":"The floor's nice. It's a nice floor.",4200,won?'kaitlyn-overwhelmed':'kaitlyn-bashful'); },
  tick(Z,dt){ const S=Z.S; S.t+=dt; S.jolt=Math.max(0,S.jolt-dt/420); S.lit=Math.max(0,(S.lit||0)-dt/160); S.sway+=(Math.min(1,Math.max(0,S.r)/5)-S.sway)*Math.min(1,dt/900); if(Z.st!=='go') return;
    if(S.ph==='toast'&&S.t>1100){ S.ph='tap'; }
    if(S.ph==='tap'){ const bt=LAST_BEAT[S.r], k=Math.floor((S.t-LAST_LEAD)/bt); if(k>=0&&k!==S.beat&&S.t<S.end-500){ S.beat=k; blip(k%2?98:73.4,0.11,0.13,'triangle'); }
      for(const n of S.L){ if(!n.tap){ if(!n.hit&&S.t>=n.t){ n.hit=G.t; blip(293.66*Math.pow(2,n.n/12),0.18,0.06,'triangle'); } } else if(!n.hit&&!n.miss&&S.t>n.t+LAST_HIT+30){ n.miss=true; this.hic(Z); if(S.ph!=='tap') return; } }
      if(S.t>S.end){ S.beat=-1; Z.board.forEach(r=>{ if(!r.fell) r.show=r.col?1e8+S.r:S.r+1; }); if(S.r===5){ this.down(Z,true); return; } const o=LAST_OUT[S.r]; if(o){ S.ph='gag'; S.t=0; const r=fzRow(o.who); r.fell=G.t; r.show=r.sc=S.r+1; S.outN=(S.outN||0)+1; sfxAt('fest_out'); fzSay(o.t,2700,o.face); } else { S.ph='gag'; S.t=700; fzSay("Everybody's fine. Everybody's always fine after the first one.",2300,'phil-grin'); } } }
    else if(S.ph==='gag'&&S.t>2800) this.round(Z);
    else if(S.ph==='down'&&S.t>3600){ const col=fzRow('Sister Colette'); col.show=col.sc=1e9; if(!S.won) Z.board.forEach(r=>{ if(!r.fell&&!r.col&&!r.me){ r.sc=r.R.base; r.show=r.sc; } }); this.done(Z); } },
  done(Z){ const S=Z.S, R=fzRec(), first=!R.toad; Z.fun=true; fzFinish(fzMe().sc); Z.t=0; Z.place=S.won?2:9; if(S.won&&first){ R.toad=1; G.coins+=600; Z.coins=600; for(let i=0;i<60;i++) Z.conf.push(fzPaper()); befriend('Phil',3,'fest'); } fzSay(S.won?this.win:this.lose,9e9,S.won?'phil-grin':'phil'); sfxAt(S.won?'festival_win':'festival_place'); passTime(20); autoSave(); },
  lay(){ const L=fzL(); const x=WIDE?Math.max(L.X0+50,L.cx-230):64; return {x,y:WIDE?L.T0+124:L.T0+L.H*0.37,w:WIDE?Math.min(470,L.X1-214-x):LW-84,v:WIDE?0.2:0.15}; },
  draw(Z,dt,L){ const S=Z.S, sw=S.sway, im=barWall(), a=Math.sin(G.t/900)*sw*0.045+Math.sin(G.t/530)*sw*0.018, cy=L.T0+L.H/2; b.save(); b.translate(L.cx+Math.sin(G.t/1150)*sw*16+(S.jolt>0?Math.sin(S.jolt*30)*7*S.jolt:0),cy+Math.sin(G.t/700)*sw*7-(S.jolt>0?S.jolt*8:0)); b.rotate(a); const z0=1.07+sw*0.05; b.scale(z0,z0); b.translate(-L.cx,-cy);
    px(b,L.X0-60,L.T0-60,SCR_W+120,L.H+120,'#1d120c'); const cnt=WIDE?L.T1-104:L.T0+L.H*0.72;
    if(im){ const h=Math.max(cnt-L.T0+66,(SCR_W+90)/im.width*im.height), w=h*im.width/im.height; b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(im,L.cx-w/2,cnt+6-h,w,h); if(sw>0.15){ b.globalAlpha=Math.min(0.42,sw*0.42); b.drawImage(im,L.cx-w/2+Math.sin(G.t/800)*sw*15,cnt+6-h+Math.cos(G.t/640)*sw*4,w,h); b.globalAlpha=1; } }
    b.fillStyle='rgba(28,14,8,.36)'; b.fillRect(L.X0-60,L.T0-60,SCR_W+120,cnt-L.T0+66); for(const [x,y] of [[-0.27,0.3],[0.21,0.3]]) glowAt(L.cx+x*Math.min(SCR_W,760),L.T0+(cnt-L.T0)*y,120,'#ffb050',0.24+0.03*Math.sin(G.t/170+x*9));
    /* everyone along the bar, a face each */
    const order=['Ruby',"Cap'n",'Kaitlyn','Sister Colette','Scooter','Phil'], N=order.length, W=Math.min(SCR_W-30,WIDE?690:LW-8), cw=W/N, fh=Math.min(WIDE?104:80,cw*1.12);
    order.forEach((w,i)=>{ const r=fzRow(w), x=L.cx+(i-(N-1)/2)*cw, col=w==='Sister Colette', dn=r.fell?clamp((G.t-r.fell)/700,0,1):0, e=dn*dn, k=col?0:sw, up=S.ph==='toast'?Math.sin(clamp(S.t/900,0,1)*Math.PI):0; const face=r.me?(S.hic>4?'kaitlyn-overwhelmed':S.r>1?'kaitlyn-big-smile':'kaitlyn-grin'):col?'colette':{Ruby:'ruby-happy',"Cap'n":'capn-grin',Scooter:'scooter-laughing',Phil:'phil-grin'}[w];
      const im2=portraitImg(face)||portraitImg(r.art); if(im2&&dn<1){ const h=fh, wd=h*im2.naturalWidth/im2.naturalHeight; b.save(); b.beginPath(); b.rect(x-cw,cnt-fh*2.2,cw*2,fh*2.2+3); b.clip(); b.translate(x+Math.sin(G.t/620+i*1.7)*k*11+e*(i%2?16:-16),cnt+4+e*fh*1.2-(r.me&&S.jolt>0?S.jolt*10:0)); b.rotate(Math.sin(G.t/560+i*2.2)*k*0.14+e*(i%2?0.9:-0.9)); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(im2,-wd/2,-h,wd,h); b.restore(); }
      if(dn>=1){ const q=(G.t/1500+i*0.3)%1; say_(()=>{ m.globalAlpha=Math.sin(q*Math.PI)*0.9; TO(w==="Cap'n"?"z":w==='Ruby'?"hee":"~",x+q*10,cnt-8-q*26,17,'#eef4ff','center',true); m.globalAlpha=1; }); }
      if(!r.fell) drawShopPic(i%2?'mug of cider':'elderberry wine',x+cw*0.3,cnt-10-up*fh*0.55-(i%2?0:7),i%2?28:40,i%2?28:40); else drawShopPic(i%2?'mug of cider':'elderberry wine',x,cnt-(i%2?9:15),i%2?25:38,i%2?25:38); });
    drawBar(L.X0-70,cnt,SCR_W+140,L.T1-cnt+70);
    /* the notes, coming to the mug */
    if(Z.st==='go'&&(S.ph==='tap'||S.ph==='toast')){ const Y=this.lay(), X1=Y.x+Y.w; b.save(); b.fillStyle='rgba(20,12,22,.5)'; b.beginPath(); b.roundRect(Y.x-34,Y.y-34,Y.w+60,68,16); b.fill(); b.strokeStyle='rgba(255,224,160,.35)'; b.lineWidth=1.4; b.stroke(); const wob=sw*5; b.strokeStyle='rgba(255,236,200,.28)'; for(let j=-2;j<=2;j++){ b.beginPath(); for(let x=Y.x-22;x<=X1+14;x+=10){ const yy=Y.y+j*9+Math.sin(x/38+G.t/420+j*0.4)*wob; x===Y.x-22?b.moveTo(x,yy):b.lineTo(x,yy); } b.stroke(); }
      b.lineWidth=4.6; b.strokeStyle='rgba(20,16,36,.6)'; b.beginPath(); b.arc(Y.x,Y.y,17+S.lit*4,0,TAU); b.stroke(); b.lineWidth=2.8; b.strokeStyle=S.lit>0?'#ffffff':'#ffd24a'; b.beginPath(); b.arc(Y.x,Y.y,17+S.lit*4,0,TAU); b.stroke();
      const amp=[0,5,11,18,24,30][S.r]||0; b.beginPath(); b.rect(Y.x-34,Y.y-64,Y.w+60,128); b.clip(); for(const n of S.L){ const d=(n.t-S.t)*Y.v; if(d>Y.w+20||d<-50) continue; const go=clamp(d/70,0,1), x=Y.x+d+Math.sin(G.t/310+n.ph)*amp*0.35*go, y=Y.y-(n.n-4)*0.9*go+Math.sin(d/46+n.ph+G.t/500)*amp*go; if(n.tap){ if(n.hit) continue; drawBerry(x,y,n.miss?0.35:1,11); } else if(!n.hit) { b.fillStyle='rgba(255,232,190,.5)'; b.beginPath(); b.arc(x,y,3,0,TAU); b.fill(); } } b.restore(); }
    drawSceneGlow(dt); b.restore();
    if(sw>0.3){ const g=b.createRadialGradient(L.cx,cy,Math.min(SCR_W,L.H)*0.3,L.cx,cy,Math.max(SCR_W,L.H)*0.62); g.addColorStop(0,'rgba(60,10,50,0)'); g.addColorStop(1,'rgba(60,10,50,'+(sw*0.5).toFixed(2)+')'); b.fillStyle=g; b.fillRect(L.X0-10,L.T0-10,SCR_W+20,L.H+20); } },
  over(Z,L){ if(Z.st==='go'&&Z.S.r===0&&Z.S.ph!=='gag') say_(()=>TO(HT("Tap as each one reaches the ring",keyWords("Press "+(padOn()?PADCH.cross:"J")+" as each one reaches the ring")),this.lay().x+this.lay().w/2,this.lay().y+56,19,'#ffe08a','center',true)); }};
/* a muscadine (the notes) */
function drawBerry(x,y,a,r){ b.save(); b.globalAlpha*=a; const g=b.createRadialGradient(x-r*0.35,y-r*0.4,r*0.1,x,y,r); g.addColorStop(0,'#e0b8f0'); g.addColorStop(0.4,'#8a4ab4'); g.addColorStop(1,'#45205e'); b.fillStyle=g; b.beginPath(); b.arc(x,y,r,0,TAU); b.fill(); b.lineWidth=1.6; b.strokeStyle='#22102e'; b.stroke(); b.restore(); }
/* the Toad's back wall, cut from its painting; its bar's front, drawn */
let BAR_WALL=null, BAR_SRC=null; function barWall(){ if(BAR_WALL) return BAR_WALL; if(!BAR_SRC) BAR_SRC=fetchImg('assets/places/bar.jpg'); if(!imgOk(BAR_SRC)) return null; const u=BAR_SRC.naturalWidth/900, c=document.createElement('canvas'); c.width=Math.round(505*u); c.height=Math.round(210*u); c.getContext('2d').drawImage(BAR_SRC,206*u,94*u,505*u,210*u,0,0,c.width,c.height); return BAR_WALL=c; }
function drawBar(x,y,w,h){ b.save(); const g=b.createLinearGradient(0,y,0,y+16); g.addColorStop(0,'#c98d52'); g.addColorStop(1,'#9a6234'); b.fillStyle=g; b.fillRect(x,y,w,16); b.fillStyle='rgba(255,232,190,.4)'; b.fillRect(x,y+1.6,w,2); b.fillStyle='#6b4122'; b.fillRect(x,y+16,w,h); const n=Math.ceil(w/46); for(let i=0;i<=n;i++){ const X=x+i*46; b.fillStyle=i%2?'#74482a':'#663e21'; b.fillRect(X,y+16,46,h); b.strokeStyle='rgba(255,220,170,.12)'; b.lineWidth=1.4; b.strokeRect(X+7,y+27,32,Math.max(10,h-24)); b.strokeStyle='#2e1b0f'; b.lineWidth=1.2; b.beginPath(); b.moveTo(X,y+16); b.lineTo(X,y+h); b.stroke(); } b.fillStyle='rgba(24,12,8,.4)'; b.fillRect(x,y+16,w,5); b.strokeStyle='#2e1b0f'; b.lineWidth=2; b.strokeRect(x,y,w,16); b.restore(); }
folkOptions=(was=>function(who){ const L=was(who); if(who.name==='Phil'&&G.area==='bar'&&raisinHell()&&G.clock>=FEST_EVE&&G.clock<TOAD_LATE&&!openingOn()) L.splice(1,0,{id:'last',name:"Last One Standing",mark:!(festState()[festKey()]||{}).toad,run:()=>fzOpen('last')}); return L; })(folkOptions);
for(const [n,L] of Object.entries({Lil:["RAISIN HELL! It's a party AND a warning.","Look who's allowed in tonight! Bella! She has her own coaster!"],Phil:["One night a year I let the dog in. She's better behaved than Cap'n.","You here to stand, or just to drink?"],Ruby:["I've had half of one. The lights are SO friendly."],Scooter:["Lil said play somethin' loud. So I'm playin' it slow, but LOUD."],Doc:["I brought crackers. For everyone. For later."],Ginger:["I'll have the grape juice. ...This isn't grape juice."],Gerald:["Those are my muscadines, you know. I apologize in advance."],Chason:["One cup, then two waters. That's the program, sis."],"Cap'n":["Ain't never won it. Ain't never remembered it, neither."],'Sister Colette':["I only come for the company.","It's a pleasant evening. Everyone's so warm."],Bella:["*Bella has her own stool. She looks at you like you're on it.*"]})) if(FOLK_TALK[n]) L.forEach((t,i)=>FOLK_TALK[n].lines.push({t,if:()=>raisinHell()&&G.area==='bar',now:i===0,w:4}));
/* what they say about the fair, on the day */
const FAIR_SAY={harvest:{Chason:["Harvest Fair, sis! Best day of the year. Second best is leg day."],Ruby:["Smells like cinnamon and regret. I ate so much."],"Cap'n":["Only thing I don't like about the fair is the lack of fish."],Doc:["I love the fair. I'll see most of it tomorrow, at the clinic."],Phil:["I'm saving myself for tonight. Lil's throwing her party."],Scooter:["I'm enterin' everything, darlin'. I'm winnin' none of it."],Ginger:["I have to be fair to all the vegetables. It keeps me up at night."],Gerald:["Been waiting on this since I put the seed in."],Lil:["Party's at seven, at the Toad. RAISIN HELL. Wear something you don't like."],'Sister Colette':["I like to enter one a year. It wouldn't be fair, otherwise."]},
  blossom:{Chason:["Boards are stacked! Splinters are temporary. Boards are... also temporary."],Ruby:["I pressed a flower for everybody. Yours is in the hat. Probably."],"Cap'n":["Never saw so many flowers with nothin' to eat in 'em."],Doc:["*sneeze* Excuse me. *sneeze* Lovely. *sneeze*"],Phil:["Sat under the cherry tree an hour. It didn't say anything. Best talk I've had all week."],Scooter:["Wrote a tune about the flowers. Then I sat on one."],Ginger:["I've counted eleven kinds. In a very good key."],Gerald:["Everything's up and nothing's eaten it yet. Enjoy it."],Lil:["Bella ate a tulip. We don't talk about it."],'Sister Colette':["They open for the light. Some open for the dark."]},
  derby:{Chason:["Hydrate, sis. The sun is undefeated."],Ruby:["I'm one with the sand. Don't move me."],"Cap'n":["Fish don't know it's a contest. That's what's fair about it."],Doc:["Sunscreen. Every two hours. I'm wearing all of it."],Phil:["I don't fish. I just sit near it."],Scooter:["Got a line in the water and a song in my heart, and nothin' bitin' on either."],Ginger:["The waves are in six-eight. Listen."],Gerald:["Too much salt for growing. Nice to look at, though."],Lil:["You would not BELIEVE what people leave on a beach. I've filled two bags."],'Sister Colette':["It's bright. I don't mind it as much as they say."]}};
for(const id in FAIR_SAY) for(const n in FAIR_SAY[id]) if(FOLK_TALK[n]) FAIR_SAY[id][n].forEach(t=>FOLK_TALK[n].lines.push({t,if:()=>festDay()&&festNow().id===id&&festAbout(),now:true}));

/* ---------- the shelf at home ---------- */
const RIBBON_WALL={x:367,y:104,w:34};                   /* house px: over the woodpile, right of the chimney (its plank's middle) */
/* what she's won, the newest first: {id, year, name, r: [places], cup, place} (a placing from before the contests: just place) */
function festWon(){ const S=festState(), L=[]; for(const k in S){ const q=/^([a-z]+?)(\d+)$/.exec(k); if(!q) continue; const F=Object.values(FESTIVALS).find(f=>f.id===q[1]); if(!F) continue; const R=S[k], r=R.r&&FZ_ORDER[q[1]]?FZ_ORDER[q[1]].map(id=>R.r[id]?R.r[id].p:0).filter(p=>p>0&&p<4):R.place<4?[R.place]:[]; if(r.length||R.cup||R.toad) L.push({k,id:q[1],year:+q[2],name:F.xmas?FESTW.recital:F.name,r,cup:!!R.cup,toad:!!R.toad,ord:+q[2]*4+['blossom','derby','harvest','recital'].indexOf(q[1])}); } return L.sort((a,z)=>z.ord-a.ord); }
let FW_SIG='', FW_L=[]; const festWonNow=()=>{ const K=keepsakes(), s=JSON.stringify(festState())+K.join(); if(s!==FW_SIG){ FW_SIG=s; FW_L=festWon(); for(let i=0;i<K.length;i+=5) FW_L.push({keeps:K.slice(i,i+5),name:'Keepsakes',r:[]}); } return FW_L; };
/* (things she's been given or found that are for keeping, on a shelf of their own under the ribbons: the user, Dec 26) */
const KEEPSAKES=['oldornament','texleaf','goodstick','bowworm','hairbrush','quicherecipe','veillantern'], keepsakes=()=>openingOn()?[]:KEEPSAKES.filter(k=>GOODS[k]&&(G.goods[k]||0)>0&&SHOP_ART[(GOODS[k].pic||GOODS[k].name).toLowerCase()]);
/* the shelf itself: a plank on the bistro's kind of pegs, the last few ribbons hung under it and the last cups on it */
const wallNear=()=>festWonNow().length>0&&Math.abs(G.player.x-RIBBON_WALL.x)<34&&G.player.y<RIBBON_WALL.y+146&&G.player.y>RIBBON_WALL.y+20;
function drawRibbonWall(at,k){ const [x,y]=at(RIBBON_WALL.x,RIBBON_WALL.y), W=RIBBON_WALL.w*k, L=festWonNow(), R=L.flatMap(f=>f.r).slice(0,3), C=L.filter(f=>f.cup).slice(0,1), T=L.some(f=>f.toad), Q=L.filter(f=>f.keeps).flatMap(f=>f.keeps), KN=C.length&&T?0:C.length||T?1:2;
  b.save(); b.translate(x,y); b.lineJoin='round';
  if(!hlDrawing){ b.fillStyle='rgba(40,20,10,.26)'; b.fillRect(-W/2+2*k,3*k,W,4*k); }
  R.forEach((p,i)=>{ const n=R.length, X=(i-(n-1)/2)*11*k; if(!hlDrawing){ b.fillStyle='rgba(40,20,10,.22)'; b.fillRect(X-2.4*k,6*k,6.6*k,11*k); } drawPic(b,ribbonPic(p),X,11*k,15.5*k); });
  b.fillStyle='#8a5c34'; b.fillRect(-W/2,-1.6*k,W,4.2*k); b.fillStyle='#b98450'; b.fillRect(-W/2,-1.6*k,W,1.4*k); b.strokeStyle='#2e1b0f'; b.lineWidth=0.9*k; b.strokeRect(-W/2,-1.6*k,W,4.2*k);
  C.forEach((f,i)=>drawPic(b,cupPic(),(T?-7:0)*k,-11.6*k,20*k)); if(T) drawShopPic('mug of cider',(C.length?9:0)*k,-8*k,13*k,13*k);
  Q.slice(-KN||Q.length).forEach((g,i)=>{ if(i>=KN) return; const im=shopCut((GOODS[g].pic||GOODS[g].name).toLowerCase()); if(im) drawPic(b,im,(C.length||T?9:Math.min(KN,Q.length)<2?0:i?8:-8)*k,-8.4*k,14*k*Math.min(1,im.height/im.width)); });
  b.restore(); }
friendHouseEnts=(was=>function(k,cam){ const E=was(k,cam); if(festWonNow().length) E.push({y:140,o:'ribbons',f:()=>drawRibbonWall((x,y)=>[x*k,cam.top+(y-cam.y)*k],k)}); return E; })(friendHouseEnts);
houseInteract=(was=>function(){ if(wallNear()&&!openingOn()&&!houseTargetWas()){ fzShelf(); return; } was(); })(houseInteract);
const houseTargetWas=(was=>()=>was())(houseTarget);
houseTarget=(was=>function(){ const t=was(); return t||(wallNear()?sizeT('ribbons',RIBBON_WALL.x,RIBBON_WALL.y+22,150,150):null); })(houseTarget);
/* looking at it: every festival she's placed in, the newest first, three to a view */
const SHELF={name:"The shelf",host:'Kaitlyn',hostArt:'kaitlyn-warm-smile',back:'backdrop_fall',noBoard:true,night:true,status:()=>"",unit:v=>'',
  rows:()=>WIDE?3:Math.max(3,Math.floor((fzL().H-130)/128)), max(){ return Math.max(0,festWonNow().length-this.rows()); },
  key(Z,k){ const S=Z.S; if(isUp(k)||isDown(k)){ const t=clamp(S.top+(isDown(k)?1:-1),0,this.max()); if(t!==S.top){ S.top=t; sfxAt('menu_move'); } return true; } return false; },
  press(){ fzLeave(); }, touch(Z,x,y){ const L=fzL(); if(this.max()>0){ this.key(Z,y>L.T0+L.H*0.5?'arrowdown':'arrowup'); } return true; },
  draw(Z,dt,L){ const S=Z.S; S.at=(S.at||0)+(S.top-(S.at||0))*Math.min(1,dt/90); const g=b.createLinearGradient(0,L.T0,0,L.T1); g.addColorStop(0,'#d9c8a2'); g.addColorStop(1,'#b89c72'); b.fillStyle=g; b.fillRect(L.X0-10,L.T0-10,SCR_W+20,L.H+20);
    for(let x=L.X0-10-((L.X0-10)%54);x<L.X1+20;x+=54){ b.fillStyle='rgba(90,58,30,.13)'; b.fillRect(x,L.T0-10,1.6,L.H+20); b.fillStyle='rgba(255,246,220,.16)'; b.fillRect(x+1.6,L.T0-10,1.6,L.H+20); }
    { const r=b.createRadialGradient(L.cx,L.T0+L.H*0.4,60,L.cx,L.T0+L.H*0.4,Math.max(SCR_W,L.H)*0.62); r.addColorStop(0,'rgba(255,232,170,.35)'); r.addColorStop(1,'rgba(50,26,12,.45)'); b.fillStyle=r; b.fillRect(L.X0-10,L.T0-10,SCR_W+20,L.H+20); }
    const W=Math.min(WIDE?560:LW-24,SCR_W-24), top=L.T0+(WIDE?72:52), rh=WIDE?(L.H-88)/3:128, all=festWonNow(); b.save(); b.beginPath(); b.rect(L.X0,top-4,SCR_W,rh*this.rows()+14); b.clip();
    all.forEach((f,i)=>{ const y=top+(i-S.at)*rh+rh*0.62; if(y<top-60||y>L.T1+90) return; const x=L.cx-W/2; b.fillStyle='rgba(50,26,12,.3)'; b.fillRect(x+4,y+10,W-6,7); b.fillStyle='#8a5c34'; b.fillRect(x,y,W,11); b.fillStyle='#bd8a50'; b.fillRect(x,y,W,3.6); b.strokeStyle='#2e1b0f'; b.lineWidth=1.8; b.strokeRect(x,y,W,11);
      if(f.keeps){ const n=f.keeps.length, st=(W-24)/Math.max(n,4); f.keeps.forEach((g,j)=>{ const q=GOODS[g], im=shopCut((q.pic||q.name).toLowerCase()), cx=x+12+st*(j+0.5), h=48*Math.min(1,1.15*(im?im.height/im.width:1)); if(im) drawPic(b,im,cx,y-h/2,h); say_(()=>{ if(y<top+20||y>top+rh*this.rows()+10) return; TSfit(q.name,cx,y+(WIDE?31:27),st-6,WIDE?21:15,'#3b2412','center',true,0.6); }); }); return; }
      let X=x+(f.cup?92:36); if(f.cup) drawPic(b,cupPic(),x+46,y-31,66); f.r.slice(0,3).forEach(p=>{ drawPic(b,ribbonPic(p),X,y-25,52); X+=48; }); if(f.toad) drawShopPic('mug of cider',X+4,y-22,44,44);
      say_(()=>{ if(y<top+20||y>top+rh*this.rows()+10) return; TSfit(f.name,x+W-12,y-26,W-(X-x)-26,19,'#3b2412','right',true,0.6); TS("Year "+f.year,x+W-12,y-8,16,'#6a4626','right'); }); });
    b.restore(); if(this.max()>0) say_(()=>{ const y=L.T1-8; if(S.top<this.max()) TS("▼",L.cx,y,16,'#4a2c16','center'); if(S.top>0) TS("▲",L.cx,top+4,16,'#4a2c16','center'); }); }};
function fzShelf(){ padVec={x:0,y:0}; padId=null; btnHeld=false; sfxAt('menu_confirm'); fadeThrough(()=>{ FZ={id:'shelf',C:SHELF,st:'go',t:0,say:'',sayT:0,pops:[],conf:[],shake:0,sel:0,S:{top:0},board:[]}; G.scene='fest'; },()=>!!shopCut('prize ribbon')); }

/* ---------- the evening ---------- */
const FZ_EVE={};                                        /* by festival id: {use() (a target, or null), go()} */
const fzEveUse=()=>{ const F=festNow(), E=F&&FZ_EVE[F.id]; return E&&festHere()&&G.clock>=FEST_EVE&&G.clock<FEST_NIGHT?E.use():null; }, fzEveGo=()=>FZ_EVE[festNow().id].go();

/* ---------- to try it ---------- */
function festTest(which='fall',what='',yr=1){ if(!(PARTY_TEST||ALL_TEST)) return "Open the game with ?alltest first."; const d={spring:10,summer:20,fall:30}[which]; if(!d) return "festTest('fall'|'spring'|'summer', what)"; const F=FESTIVALS[which];
  G.day=d+(yr-1)*DAYS_PER_SEASON*SEASONS.length; story=null; ask=null; FZ=null; G.scene='world'; G.pests=[]; G.daily={}; G.indoors=false; G.clock=9*60+30; G.story.mourned=G.story.mourned||{}; boardMorning(); if(!what) delete festState()[F.id+yr];
  if(what==='evening'){ G.clock=19*60+10; if(which==='fall'){ G.area='bar'; placeImg('bar'); place(300,440,0); setMusic(areaMusic()); return "Raisin Hell"; } }
  if(what==='shelf'||what==='cup'){ const R={}; FZ_ORDER[F.id].forEach((id,i)=>R[id]={p:what==='cup'?1:i+1,sc:9,by:[['Scooter',what==='cup'?2:4]]}); festState()[F.id+yr]={r:R,...(what==='shelf'?{place:1,cup:1}:{})}; if(what==='shelf'){ G.area='garden'; G.indoors=true; houseImg(); place(366,238,0); setMusic(areaMusic()); return "The shelf"; } }
  const a=which==='summer'?'beach':'town', [x,y]=FEST_AT[a].booth; G.area=a; placeImg(a); place(x,y+22,0); setMusic(areaMusic()); if(what==='evening') place(which==='summer'?SHORE.x-6:LAN.x+10,which==='summer'?SHORE.y+2:LAN.y+8,0); if(FZG[what]) fzOpen(what); return F.name+(FZG[what]?": "+FZG[what].name:""); }
const FEST_URL=(/[?&]fest(?:=(\w+))?/.exec(location.search)||[]), FEST_STEP=FEST_URL.length?FEST_URL[1]||'fall':'';
startGame=(was=>function(){ const r=was.apply(this,arguments); if(FEST_STEP&&(PARTY_TEST||ALL_TEST)&&!openingOn()) festTest(FEST_STEP,(/[?&]what=(\w+)/.exec(location.search)||[])[1]||''); return r; })(startGame);

/* ================================================================
   SPRING: THE FLOWER SHOW. Ginger names what the vase is to be (BLOOM_THEME, one a year). Three flowers, hers or lent: each picked,
   then it rises and dips over the vase and a press sets it, best where the dashed line runs. Three judges, a card each out of ten:
   Ruby for the colors (how many belong), Gerald for how rare they are, Ginger for how they sit together (how near the line, and not
   three the same).
   ================================================================ */
const BLOOMS={ /* family of color, rarity out of ten, the picture (or one of the lent ones', repainted: like, to) */
  daisy:{c:'white',r:5},violet:{c:'purple',r:5},snowdrop:{c:'white',r:7},mtnlily:{c:'pink',r:10},edelweiss:{c:'white',r:10},gentian:{c:'blue',r:10},frostrose:{c:'blue',r:10},sunflower:{c:'yellow',r:6,crop:true,name:"Sunflower"}};
const BLOOM_LENT=[{n:"Red Rose",c:'red',like:'frost rose',to:'#d8303c'},{n:"Pink Rose",c:'pink',like:'frost rose',to:'#ee86a8'},{n:"Yellow Rose",c:'yellow',like:'frost rose',to:'#f2c23a'},{n:"Orange Lily",c:'orange',like:'alpine lily',to:'#f0842c'},{n:"Daisies",c:'white',pic:'wild daisy'},{n:"Violets",c:'purple',pic:'wood violet'},{n:"Blue Violets",c:'blue',like:'wood violet',to:'#4a78e0'}];
const BLOOM_THEME=[{n:"Sunrise",say:"This year's vase is \"Sunrise.\" Reds and pinks, oranges, golds. Everything that says good morning.",ok:['red','pink','orange','yellow']},{n:"Moonlight",say:"This year's vase is \"Moonlight.\" White, blue and purple. Quiet colors. The ones that whisper.",ok:['white','blue','purple']},
  {n:"First Day of Spring",say:"This year's vase is \"First Day of Spring.\" One warm, one cool, one white. Like the weather, before lunch.",one:[['red','pink','orange','yellow'],['blue','purple'],['white']]},{n:"Somebody's Blushing",say:"This year's vase is \"Somebody's Blushing.\" Reds, pinks and white. It isn't about anybody.",ok:['red','pink','white']}];
const bloomTheme=()=>BLOOM_THEME[(fzYear()-1)%4], BLOOM_MS=[2500,2050,1650], BLOOM_AT=[0.42,0.86,0.5];
/* one of the lent flowers: another's picture, its petals repainted (the leaves stay green) */
function bloomPic(e){ const key='bl'+(e.like||e.pic||e.k)+(e.to||''); if(FZ_PIC[key]) return FZ_PIC[key]; const im=shopCut(e.like||e.pic||GOODS[e.k].name.toLowerCase()); if(!im) return null; if(!e.like) return FZ_PIC[key]=im; const c=document.createElement('canvas'); c.width=im.width; c.height=im.height; const g=c.getContext('2d'); g.drawImage(im,0,0); const D=g.getImageData(0,0,c.width,c.height), d=D.data, W=c.width, H=c.height, T=[1,3,5].map(i=>parseInt(e.to.slice(i,i+2),16)), rose=e.like==='frost rose', lily=e.like==='alpine lily';
  for(let i=0;i<d.length;i+=4){ if(!d[i+3]) continue; const r=d[i],q=d[i+1],l=d[i+2], y=(i/4/W|0)/H, v=(r*0.3+q*0.5+l*0.2)/255; let hit=rose?y<0.6:lily?r>q+18&&l>q-26&&y<0.62:l>q+22&&l>r-10; if(rose&&!hit){ const u=v*255; d[i]=u*0.42; d[i+1]=u*0.86; d[i+2]=u*0.36; continue; }      /* (the frost rose's stem, thawed) */
    if(!hit||v<0.09) continue; const k=rose?clamp((v-0.1)/0.8,0,1):lily?clamp((v-0.1)/0.66,0,1):clamp((v-0.05)/0.5,0,1), dark=0.24, mid=rose?0.72:0.7; for(let j=0;j<3;j++) d[i+j]=k<mid?T[j]*(dark+(1-dark)*k/mid):T[j]+(255-T[j])*(k-mid)/(1-mid)*0.72; }
  g.putImageData(D,0,0); return FZ_PIC[key]=c; }
const drawBloom=(e,x,y,h)=>e.crop?drawCropIcon(b,e.k,x,y,h):drawPic(b,bloomPic(e),x,y,h);
const bloomName=e=>e.n||e.name||GOODS[e.k].name;
/* the vase: a glazed jug, its mouth at y-46z, its foot at y */
function drawVase(x,y,z,part){ const im=shopCut('flower vase');
  if(im){ const h=50*z, w=h*im.width/im.height, X=x-w/2, Y=y-h, my=Y+h*0.085; b.save(); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high';      /* (its picture: all of it behind the flowers, then all but its mouth over their stems) */
    if(part!=='in'){ b.beginPath(); b.moveTo(X-4,my); b.lineTo(x-w*0.31,my); b.bezierCurveTo(x-w*0.27,my+h*0.072,x+w*0.27,my+h*0.072,x+w*0.31,my); b.lineTo(X+w+4,my); b.lineTo(X+w+4,y+4); b.lineTo(X-4,y+4); b.closePath(); b.clip(); } b.drawImage(im,X,Y,w,h); b.restore(); return; }
  b.save(); b.translate(x,y); b.scale(z,z); b.lineJoin='round'; const ink='#26304a', P=()=>{ b.beginPath(); b.moveTo(-17,-46); b.bezierCurveTo(-13,-38,-13,-35,-20,-28); b.bezierCurveTo(-29,-17,-22,-3,-13,0); b.lineTo(13,0); b.bezierCurveTo(22,-3,29,-17,20,-28); b.bezierCurveTo(13,-35,13,-38,17,-46); b.closePath(); };
  if(part==='in'){ b.beginPath(); b.ellipse(0,-46,17,4,0,0,TAU); b.fillStyle='#2c3c58'; b.fill(); b.strokeStyle=ink; b.lineWidth=1.8; b.stroke(); b.restore(); return; }
  P(); const g=b.createLinearGradient(-26,0,26,0); g.addColorStop(0,'#8fb4d8'); g.addColorStop(0.3,'#f4f8fc'); g.addColorStop(0.62,'#c9dcec'); g.addColorStop(1,'#6d93bd'); b.fillStyle=g; b.fill(); b.save(); b.clip(); b.strokeStyle='#4a78b4'; b.lineWidth=2; for(const yy of [-39,-5]){ b.beginPath(); b.moveTo(-26,yy); b.quadraticCurveTo(0,yy+5,26,yy); b.stroke(); } b.fillStyle='#4a78b4'; for(let i=-1;i<2;i++){ b.beginPath(); for(let j=0;j<5;j++){ const a=j*TAU/5-Math.PI/2; b.ellipse(i*13+Math.cos(a)*3,-18+Math.abs(i)*-1.5+Math.sin(a)*3,1.9,1.9,0,0,TAU); } b.fill(); } b.fillStyle='rgba(255,255,255,.55)'; b.beginPath(); b.ellipse(-12,-20,2.4,9,0.2,0,TAU); b.fill(); b.restore(); P(); b.strokeStyle=ink; b.lineWidth=2; b.stroke();
  b.beginPath(); b.ellipse(0,-46,17,4,0,0,Math.PI); b.strokeStyle='#f4f8fc'; b.lineWidth=2.4; b.stroke(); b.beginPath(); b.ellipse(0,-45,17.4,4.4,0,0,Math.PI); b.strokeStyle=ink; b.lineWidth=1.3; b.stroke(); b.restore(); }
const BLOOM_SAY={color:[[10,"I want to LIVE in that vase."],[7,"One of those is freelancing."],[0,"Oh! That's... a lot of feelings."]],rare:[[9,"Haven't seen one of those in years."],[6,"That's a nice find."],[4,"Good honest flowers."],[0,"I grow those. I grow a lot of those."]],sit:[[10,"Not a note out of place."],[8,"Lovely. It breathes."],[5,"One of them is a little flat. Musically."],[0,"It's very free. Jazz, almost."]]};
const BLOOM_J=[['color','ruby',"Colors"],['rare','gerald',"Rarity"],['sit','ginger',"Together"]], bloomSaid=(w,v)=>BLOOM_SAY[w].find(q=>v>=q[0])[1];
FZG.flowers={name:"Flower Show",host:'Ginger',hostArt:'ginger',back:'backdrop_spring',unit:v=>String(v),ms:5600,ownCount:true,fixed:true,sub:"Out of 30",
  get intro(){ return ["Three flowers, one vase. Ruby judges the colors, Gerald knows what's rare, and I look at how they sit together.",bloomTheme().say,"Bring your own, or borrow from my bucket. Nobody goes without a flower today."]; },turn:"Take your time, Kaitlyn. Listen to them. ...I know. But do.",
  rivals:[{who:"Cap'n",art:"cap'n",base:11,spread:1,mix:[0.18,0.6],set:[{k:'daisy'},{fish:'crab'},{k:'daisy'}],say:"Flowers, flowers, crab. It's what they call a focal point.",done:"He was in the bucket when I got here. He STAYS.",face:'capn-grin',doneFace:'capn-chuckle'},
    {who:'Phil',art:'phil',base:18,spread:1,mix:[0.38,0.24],set:[null,{k:'violet'},null],say:"Just the one. I asked the others and they were happy where they were.",done:"She likes the room. I can tell.",face:'phil',doneFace:'phil-grin'},
    {who:'Lil',art:'lil',base:21,spread:0,mix:[0.36,0.3],set:[{n:'',c:'red',like:'frost rose',to:'#d8303c'},{k:'mtnlily'},{n:'',c:'pink',like:'frost rose',to:'#ee86a8'}],say:"Somebody threw these OUT. Behind the CHURCH. Can you BELIEVE it?",done:"Bella picked the middle one. She's got an eye.",face:'lil',doneFace:'lil-friendly'}],
  win:"Oh, Kaitlyn. That isn't a vase, that's a chord. Blue ribbon!",lose:"It was lovely. I'd put it on my piano. I might, if you're not using it.",
  start(Z){ const own=[]; Object.keys(BLOOMS).forEach(k=>{ const n=BLOOMS[k].crop?G.crops[k]||0:G.goods[k]||0; if(n>0) own.push({k,...BLOOMS[k],n:undefined,have:n}); }); Z.S={ph:'wait',t:0,sel:0,i:0,set:[],q:[],L:own.concat(BLOOM_LENT.map(e=>({...e,r:3,lent:true})))}; }, go(Z){ Z.S.ph='pick'; Z.S.t=0; },
  status:Z=>"\""+bloomTheme().n+"\"",
  left:(S,e)=>e.lent?9:e.have-S.set.filter(q=>q.k===e.k).length,
  split:FZG.show.split, rivalStart(Z,q){ const c=this.split(q.r.sc,q.R.mix); q.cards=c; q.r.sc=c[0]+c[1]+c[2]; q.seen=0; }, rivalSkip(Z,q){ q.seen=3; },
  color(L){ const T=bloomTheme(); if(T.ok) return Math.round(L.filter(e=>T.ok.includes(e.c)).length/3*10); const free=L.slice(); let n=0; T.one.forEach(g=>{ const i=free.findIndex(e=>g.includes(e.c)); if(i>=0){ free.splice(i,1); n++; } }); return Math.round(n/3*10); },
  grid(Z){ const L=fzL(), n=Z.S.L.length, cols=WIDE?4:5, w=WIDE?64:66, h=WIDE?58:58, rows=Math.ceil(n/cols), W=cols*w+16, H=rows*h+44, x=WIDE?L.X0+12:LW/2-W/2, y=WIDE?L.T0+84:L.T0+154; return {x,y,w:W,h:H,cols,at:i=>({x:x+8+(i%cols)*w,y:y+8+Math.floor(i/cols)*h,w:w-2,h:h-2})}; },
  key(Z,k){ const S=Z.S; if(S.ph!=='pick') return false; const G0=this.grid(Z), n=S.L.length; let i=S.sel; if(isLeft(k)) i--; else if(isRight(k)) i++; else if(isUp(k)) i-=G0.cols; else if(isDown(k)) i=Math.floor(i/G0.cols)<Math.floor((n-1)/G0.cols)?Math.min(n-1,i+G0.cols):i; else return false; if(i>=0&&i<n&&i!==S.sel){ S.sel=i; sfxAt('menu_move'); } return true; },
  touch(Z,x,y){ const S=Z.S; if(S.ph!=='pick') return false; const G0=this.grid(Z), i=S.L.findIndex((_,j)=>fzIn(G0.at(j),x,y,0)); if(i>=0){ if(S.sel===i) this.press(Z); else { S.sel=i; sfxAt('menu_move'); } } return true; },
  press(Z){ const S=Z.S; if(S.ph==='pick'){ if(S.t<220) return; const e=S.L[S.sel]; if(this.left(S,e)<1){ sfxAt('cant_do_that'); return; } S.it=e; S.ph='set'; S.t=0; S.ph0=Math.random()<0.5?0:0.5; sfxAt('menu_confirm'); return; }
    if(S.ph==='set'&&S.t>200){ const y=this.lift(S,S.t-fzLate()), e=Math.abs(y-BLOOM_AT[S.i]), q=clamp(11-e*30,1,10), P=this.head(S.i,y); S.set.push({...S.it,y}); S.q.push(q); fzPop(q>8.6?"Just right!":q>6?"Lovely":y>BLOOM_AT[S.i]?"A bit tall":"A bit low",P.x,P.y-26,q>8.6?'#ffe08a':q>6?'#b8f0a0':'#c8d4ff',25); sfxAt(q>8.6?'fest_shine':'fest_point'); if(q>8.6) for(let i=0;i<9;i++) glow({x:P.x+rnd(-20,20),y:P.y+rnd(-20,20),vy:-0.03,size:rnd(3,6),life:rnd(400,800),col:'#fff2b8'});
      S.i++; S.t=0; if(S.i<3) S.ph='pick'; else { S.ph='judge'; S.t=-900; S.seen=0; const same=S.set.every(e=>bloomName(e)===bloomName(S.set[0])); S.cards=[this.color(S.set),Math.round(S.set.reduce((a,e)=>a+e.r,0)/3),clamp(Math.round(S.q.reduce((a,v)=>a+v,0)/3)-(same?3:0),1,10)];
        if(!Z.fun) S.set.forEach(e=>{ if(e.lent) return; const B=e.crop?G.crops:G.goods; B[e.k]--; if(!(B[e.k]>0)) delete B[e.k]; }); } } },
  lift:(S,t)=>0.6-0.55*Math.cos((Math.max(0,t)/BLOOM_MS[Math.min(2,S.i)]+S.ph0)*TAU),
  head(i,y){ const p=this.spot(), a=[-0.5,0,0.5][i], r=(30+44*y)*p.z, x0=p.x+(i-1)*4*p.z, y0=p.y-43*p.z; return {x:x0+Math.sin(a)*r,y:y0-Math.cos(a)*r,a,x0,y0,r}; },
  tick(Z,dt){ const S=Z.S; S.t+=dt; const flip=(q,t,row,talk)=>{ const n=clamp(Math.floor(t/1050)+1,0,3); if(t<0) return; q.seen=q.seen||0; while(q.seen<n){ row.show+=q.cards[q.seen]; const j=BLOOM_J[q.seen]; if(talk) fzSay(bloomSaid(j[0],q.cards[q.seen]),1500,j[1]); q.seen++; sfxAt('fest_card'); } };
    if(Z.st==='rival'&&!Z.riv.over) flip(Z.riv,Z.riv.t-1700,Z.riv.r,false); if(Z.st==='go'&&S.ph==='judge'){ flip(S,S.t,fzMe(),true); if(S.t>4300) fzFinish(S.cards[0]+S.cards[1]+S.cards[2]); } },
  spot(){ const L=fzL(), pick=0; return {x:L.cx+(WIDE?clamp((800-SCR_W)/160,0,1)*47:0),y:WIDE?L.T1-62:L.T0+L.H*0.86,z:WIDE?1.05:0.95}; },
  draw(Z,dt,L){ const S=Z.S, p=this.spot(), z=p.z, ty=p.y-22*z, X=WIDE?210:158; fzBg(fzBackOf(this),ty-92*z,WIDE?0.62:0.6); fzTint();
    BLOOM_J.forEach(([,id],i)=>fzFolk(id,p.x+(i-1)*(WIDE?128:104),ty+4*z,z*0.94,'idle_down',{noShadow:true})); drawCloth(p.x-X,ty-52*z,X*2,24*z,60*z);
    const q=Z.st==='rival'?Z.riv:null, cards=q?q.cards:S.cards, seen=q?(q.over?3:q.seen):S.seen||0, judged=Z.st!=='talk'&&!(Z.st==='go'&&S.ph!=='judge');
    BLOOM_J.forEach((j,i)=>{ const cx=p.x+(i-1)*(WIDE?128:104), cy=ty-60*z; if(judged) say_(()=>TO(j[2],cx,ty-(i===1?166:150)*z,16,'#ffe9b8','center',true)); if(cards&&i<seen) judgeCard(cx+(i===1?WIDE?56:44:WIDE?36:27)*z,cy-(i===1?62:20)*z,cards[i],z,i===1); });
    /* the vase and what's in it */
    yardShadow(p.x,p.y+3*z,42*z); drawVase(p.x,p.y,z,'in'); const up=q?clamp((q.t-450)/900,0,1):1, set=q?q.R.set.map((e,i)=>e&&{...e,y:BLOOM_AT[i]*(q.R.who==='Lil'?1:0.86)}):S.set;
    [0,2,1].forEach(i=>{ const e=set[i], live=Z.st==='go'&&S.ph==='set'&&S.i===i; if(!e&&!live) return; const u=q?clamp(up*3-i,0,1):1; if(u<=0) return; const y=live?this.lift(S,S.t):e.y, P=this.head(i,y); this.stem(live?S.it:e,i,P,z,(1-u)*70,live); });
    drawVase(p.x,p.y,z,'front');
    if(Z.st==='go'&&(S.ph==='set'||S.ph==='pick')){ b.save(); b.setLineDash([6,5]); b.lineCap='round'; for(const [w,c] of [[4.5,'rgba(20,16,36,.5)'],[2.2,'#fff3c4']]){ b.lineWidth=w; b.strokeStyle=c; b.beginPath(); const H=[0,1,2].map(i=>this.head(i,BLOOM_AT[i])); b.moveTo(H[0].x-22*z,H[0].y+16*z); b.quadraticCurveTo(H[0].x-4*z,H[0].y-6*z,(H[0].x+H[1].x)/2,(H[0].y+H[1].y)/2-6*z); b.quadraticCurveTo(H[1].x,H[1].y-10*z,(H[2].x+H[1].x)/2,(H[2].y+H[1].y)/2-6*z); b.quadraticCurveTo(H[2].x+4*z,H[2].y-6*z,H[2].x+22*z,H[2].y+16*z); b.stroke(); } b.setLineDash([]); if(S.ph==='set'){ const q0=this.head(S.i,BLOOM_AT[S.i]), k=0.6+0.4*Math.sin(G.t/160); b.globalAlpha=k; b.strokeStyle='#ffe08a'; b.lineWidth=2.4; b.beginPath(); b.arc(q0.x,q0.y,13*z,0,TAU); b.stroke(); } b.restore(); }
    if(q||(WIDE&&SCR_W>760)||(!WIDE&&judged)){ const x=p.x-(WIDE?272:138); if(q) fzFolk(q.r.art,x,ty+62*z,z*(WIDE?1:0.8),'idle_southeast'); else if(!(Z.st==='go'&&S.ph==='pick')) fzKait(x,ty+62*z,z*(WIDE?1:0.8),3,false); } },
  /* a flower with its head at P, its stem down into the vase */
  stem(e,i,P,z,off,live){ const h=(e.like==='frost rose'||e.k==='frostrose'?57:e.pic==='wood violet'||e.like==='wood violet'||e.k==='violet'||e.k==='snowdrop'?49:e.crop?40:58)*z, sw=live?Math.sin(G.t/260)*0.02:Math.sin(G.t/900+i*2)*0.01; b.save(); if(off){ b.globalAlpha=clamp(1.4-off/50,0,1); b.translate(0,-off); }
    b.translate(P.x0,P.y0); b.rotate(P.a+sw); b.translate(0,-P.r);      /* (turned about the vase's mouth, so whatever stem its picture has runs straight down into it) */
    b.strokeStyle='#2c4a22'; b.lineWidth=3.6*z; b.lineCap='round'; b.beginPath(); b.moveTo(0,P.r+4*z); b.lineTo(0,0); b.stroke(); b.strokeStyle='#5f9a48'; b.lineWidth=2*z; b.stroke(); if(e.fish) { glowAt(0,0,34*z,'#fff6d8',0.5); drawGoodIcon(b,e.fish,0,4*z,42*z); } else { b.beginPath(); b.rect(-80,-120,160,120+P.r+3*z); b.clip(); drawBloom(e,0,h*0.3,h); } b.restore(); },
  over(Z,L){ const S=Z.S; if(Z.st!=='go') return; const p=this.spot(); if(S.ph==='set'&&S.i===0) say_(()=>TO(HT("Tap when it meets the line",keyWords("Press "+(padOn()?PADCH.cross:"J")+" when it meets the line")),p.x,WIDE?L.T0+106:L.T0+178,18,'#ffe08a','center',true));
    if(S.ph==='pick'){ const G0=this.grid(Z), T=bloomTheme(), fits=e=>T.ok?T.ok.includes(e.c):true; rpgWin(G0); S.L.forEach((e,i)=>{ const r=G0.at(i), on=i===S.sel, n=this.left(S,e); if(on){ b.fillStyle='rgba(255,214,110,.3)'; b.beginPath(); b.roundRect(r.x,r.y,r.w,r.h,6); b.fill(); b.strokeStyle='#ffe08a'; b.lineWidth=1.4; b.stroke(); } b.save(); if(n<1) b.globalAlpha=0.3; drawBloom(e,r.x+r.w/2,r.y+r.h*0.5,r.h-10); b.restore(); if(!e.lent) say_(()=>TO("x"+Math.max(0,n),r.x+r.w-4,r.y+r.h-5,14,'#ffe08a','right',true)); });
      const e=S.L[S.sel]; say_(()=>{ TSfit(bloomName(e)+(e.lent?", on loan":""),G0.x+12,G0.y+G0.h-13,G0.w*0.62,16,WIN_TXT.title,'left',true); TS((S.i+1)+" of 3",G0.x+G0.w-12,G0.y+G0.h-13,16,WIN_TXT.gold,'right',true); }); } }};

/* ================================================================
   THE COOK-OFFS (spring's Picnic, a dish out of a hat; summer's Crab Boil, f97g). The kitchen's own cooking (54-cooking.js) with
   CKG.fest set: nothing's used up, no dish made, no time but the contest's; the three steps' average, out of 100, is the score.
   S.ph: 'hat' (the slip comes up), 'cook' (in the kitchen, scene 'cooking'), 'taste', then done.
   ================================================================ */
const COOK_HAT=['gardensalad','avotoast','sunbread','berryjam','honeycake','squashcasserole','cobbler','satsumatart'];
const cookTaste=v=>v>=92?"I need to sit down. No, I need to STAND UP.":v>=84?"SIS. That's a personal best and it isn't even mine.":v>=70?"That's good! That's really good. Is there more?":v>=50?"Okay! That's protein! ...Is it protein?":"I'm going to be brave about this.";
const cookOff=o=>({ready:()=>!!cookImg(),hostArt:'chason',host:'Chason',back:'backdrop_spring',unit:v=>String(Math.round(v)),ms:5200,fixed:false,sub:"Out of 100",turn:"Apron on, sis! You're up.",
  win:"Blue ribbon! I'm going to be thinking about that bite all week.",lose:"That was GOOD, sis. Judges are full. Judges is me.",
  start(Z){ Z.S={ph:'wait',t:0,R:null}; }, go(Z){ const S=Z.S; S.ph='hat'; S.t=0; S.id=this.dish(Z); S.R=RECIPES.find(r=>r.id===S.id); },
  status:Z=>"Out of 100", press(Z){ const S=Z.S; if(S.ph==='hat'&&S.t>900) this.cook(Z); else if(S.ph==='taste'&&S.t>1500) S.t=9999; },
  cook(Z){ const S=Z.S; S.ph='cook'; S.t=0; sfxAt('menu_confirm'); startCooking(S.R); CKG.fest=true; CKG.ings=S.R.needs.map(([k])=>typeof k==='object'?'redfish':k); },
  tick(Z,dt){ const S=Z.S; S.t+=dt; if(Z.st!=='go') return; if(S.ph==='hat'&&S.t>3400) this.cook(Z); if(S.ph==='taste'){ fzMe().show=S.sc*clamp((S.t-700)/1300,0,1); if(!S.said&&S.t>2000){ S.said=true; fzSay(cookTaste(S.sc),9e9,S.sc>=70?'chason-pumped':S.sc>=50?'chason-grin':'chason-sad'); fzPop(Math.round(S.sc),fzL().cx,fzL().T0+fzL().H*0.4,'#ffe08a',38,1700); sfxAt('fest_card'); } if(S.t>5200) fzFinish(Math.round(S.sc)); } },
  spot(){ const L=fzL(); return {x:L.cx,y:WIDE?L.T1-60:L.T0+L.H*0.82,z:WIDE?1.1:1}; },
  draw(Z,dt,L){ const S=Z.S, p=this.spot(), z=p.z, ty=p.y-20*z, X=WIDE?220:160, q=Z.st==='rival'?Z.riv:null; fzBg(fzBackOf(this),ty-96*z,WIDE?0.62:0.6); fzTint();
    const who=q?q.r.art:null; fzFolk('chason',p.x+(WIDE?150:112),ty+2*z,z*0.96,'idle_down',{noShadow:true}); if(who) fzFolk(who,p.x-(WIDE?96:60),ty+2*z,z*0.96,'idle_down',{noShadow:true}); else fzKait(p.x-(WIDE?96:60),ty+2*z,z*0.96,4,false);
    drawCloth(p.x-X,ty-52*z,X*2,24*z,64*z);
    const dish=q?q.R.dish:S.ph==='taste'?S.id:null, y=ty-36*z; if(dish){ const u=q?clamp((q.t-700)/2400,0,1):1, k=u<1?0.6+0.4*u:1; if(u>=1) glowAt(p.x+10*z,y-24*z,58*z,'#ffe9a0',0.35); if(q&&u<1){ cookPuff(p.x+10*z,y-16*z,z,u); } else { b.save(); drawShopPic((GOODS[dish].pic||GOODS[dish].name).toLowerCase(),p.x+10*z,y-26*z,66*z*k,66*z*k); b.restore(); for(let i=0;i<3;i++){ const v=((G.t/1900+i/3)%1); b.globalAlpha=0.28*(1-v)*v*4; b.fillStyle='#ffffff'; b.beginPath(); b.ellipse(p.x+(10+(i-1)*15+Math.sin(v*6+i)*4)*z,y-(50+v*42)*z,(5+v*9)*z,(7+v*10)*z,0,0,TAU); b.fill(); } b.globalAlpha=1; } }
    if(q&&q.t>2900) say_(()=>TO(GOODS[q.R.dish].name,p.x+10*z,ty+8*z,17,'#fff6dc','center',true));
    if(Z.st==='go'&&(S.ph==='hat'||S.ph==='cook')&&this.hat){ const u=clamp((S.t-350)/650,0,1), e=1-Math.pow(1-u,3), hx=p.x+10*z, hy=y-27*z; if(S.ph==='cook'||u>0){ const sy=hy-e*96*z, w=(30+110*clamp((S.t-800)/350,0,1))*z; b.save(); b.translate(hx,sy); b.rotate(Math.sin(G.t/400)*0.02); b.fillStyle='#fdf6e0'; b.strokeStyle='#4a3a28'; b.lineWidth=1.6; b.beginPath(); b.roundRect(-w/2,-34*z,w,68*z,4); b.fill(); b.stroke(); if(w>120*z){ drawShopPic((GOODS[S.id].pic||GOODS[S.id].name).toLowerCase(),0,-9*z,42*z,42*z); say_(()=>T(GOODS[S.id].name,hx,sy+27*z,17,'#4a2c16','center',true)); } b.restore(); } drawStrawHat(hx,hy,z); }
    if(Z.st==='go'&&S.ph==='hat'&&!this.hat) say_(()=>TO("Crab boil! Go, go, go!",p.x,ty-150*z,24,'#ffe08a','center',true)); },...o});
function cookPuff(x,y,z,u){ for(let i=0;i<7;i++){ const a=i*0.9+G.t/140, r=(16+Math.sin(G.t/90+i*2)*5)*z; b.fillStyle=i%2?'rgba(250,246,236,.95)':'rgba(228,220,206,.95)'; b.strokeStyle='rgba(70,54,44,.7)'; b.lineWidth=1.4; b.beginPath(); b.arc(x+Math.cos(a)*22*z,y+Math.sin(a)*11*z-6*z,r*0.8,0,TAU); b.fill(); b.stroke(); } }
/* a straw hat, brim up, for drawing names from: its mouth at x,y */
function drawStrawHat(x,y,z){ const im=shopCut('straw hat'); if(im){ drawPic(b,im,x,y+9*z,50*z); return; } b.save(); b.translate(x,y); b.scale(z,z); b.lineJoin='round'; const ink='#4a2e14'; b.beginPath(); b.moveTo(-26,2); b.bezierCurveTo(-24,26,-17,31,0,31); b.bezierCurveTo(17,31,24,26,26,2); b.closePath(); const g=b.createLinearGradient(-26,0,26,0); g.addColorStop(0,'#c79a4e'); g.addColorStop(0.35,'#f0d28c'); g.addColorStop(1,'#a87a36'); b.fillStyle=g; b.fill(); b.save(); b.clip(); b.strokeStyle='rgba(110,70,24,.38)'; b.lineWidth=1; for(let i=0;i<7;i++){ b.beginPath(); b.moveTo(-30,8+i*4); b.quadraticCurveTo(0,13+i*4,30,8+i*4); b.stroke(); } b.fillStyle='#b8483c'; b.beginPath(); b.moveTo(-30,4); b.quadraticCurveTo(0,13,30,4); b.lineTo(30,11); b.quadraticCurveTo(0,20,-30,11); b.fill(); b.restore(); b.strokeStyle=ink; b.lineWidth=2; b.beginPath(); b.moveTo(-26,2); b.bezierCurveTo(-24,26,-17,31,0,31); b.bezierCurveTo(17,31,24,26,26,2); b.stroke();
  b.beginPath(); b.ellipse(0,1,46,9,0,0,Math.PI); b.ellipse(0,1,24,4.4,0,Math.PI,0,true); b.closePath(); b.fillStyle='#e6c47c'; b.fill(); b.strokeStyle=ink; b.lineWidth=2; b.beginPath(); b.ellipse(0,1,46,9,0,0,Math.PI); b.stroke(); b.lineWidth=1.4; b.beginPath(); b.ellipse(0,1,24,4.4,0,0,Math.PI); b.stroke(); b.restore(); }
FZG.cook=cookOff({name:"Picnic Cook-Off",hat:true,dish:()=>COOK_HAT[Math.floor(Math.random()*COOK_HAT.length)],
  intro:[["Picnic Cook-Off! One hat. One dish. You cook what comes out of it.",'chason-pumped'],["Flour, pans, everything's on the table. All of it's on the house. Bistro joke.",'chason-grin']],
  rivals:[{who:'Phil',art:'phil',base:61,spread:5,dish:'risotto',curve:'steady',say:"Risotto. You stir it until it tells you to stop.",done:"It never told me. I'm still stirring, in here.",face:'phil-hands-on-chin',doneFace:'phil-grin'},
    {who:'Ginger',art:'ginger',base:75,spread:4,dish:'cobbler',curve:'even',say:"I've set a metronome. Seventy beats per minute. A cobbler is an andante.",done:"It came out a little allegro. At the edges.",face:'ginger',doneFace:'ginger-surprised'},
    {who:'Gerald',art:'gerald',base:87,spread:3,dish:'greensstew',curve:'steady',say:"My greens. Same way every year. Forty years now.",done:"Same as last year. Same as next year, I reckon.",face:'gerald',doneFace:'gerald-happy'}]});
/* the kitchen, when it's a contest's */
ckEnd=(was=>function(){ if(!CKG||!CKG.fest){ was(); return; } const C=CKG; ckQuiet(); motionOff(); C.i=C.steps.length-1; C.st='done'; C.t=-1e9; C.over=true; })(ckEnd);
ckStop=(was=>function(){ if(!CKG||!CKG.fest){ was(); return; } ckQuiet(); motionOff(); CKG=null; sfxAt('menu_cancel'); FZ=null; G.scene='world'; setMusic(areaMusic()); })(ckStop);
drawCooking=(was=>function(dt){ was(dt); const C=CKG; if(!C||!C.fest||!C.over||!FZ) return; CKG=null; G.scene='fest'; const S=FZ.S; S.ph='taste'; S.t=0; S.sc=clamp(C.S.reduce((a,v)=>a+v,0)/C.S.length,0,100); S.said=false; })(drawCooking);

/* ================================================================
   SPRING: BOARD BREAKING. Chason holds the boards, she holds the kick and lets go in the gold: one board, then two, then three... the
   bar quicker and the gold smaller each time. Two that don't break and she's done; the most she broke in one kick is her score.
   ================================================================ */
const BRK_MAX=10, brkMs=n=>1250*Math.pow(0.93,n-1), brkZone=n=>{ const w=0.25*Math.pow(0.85,n-1)+yardBeltN()*0.0025, c=[0.8,0.72,0.84,0.66,0.78,0.86,0.7,0.82,0.75,0.88][n-1]; return [c-w/2,c+w/2]; }, BRK_W=6.4;
FZG.boards={name:"Board Breaking",host:'Chason',hostArt:'chason',back:'backdrop_spring',music:'battle',kicks:true,pads:true,ownCount:true,fixed:true,noPop:true,unit:(v,s)=>s?String(Math.round(v)):Math.round(v)+(Math.round(v)===1?" board":" boards"),ms:5200,
  intro:[["Board Breaking! I hold them. You break them. Every time you do, I add one.",'chason-pumped'],["Two that don't break and you're done. Kick THROUGH it, sis. Not at it. Through it.",'chason-grin']],turn:"You're up! Think about something on the other side of me. ...Not a wall.",
  rivals:[{who:"Cap'n",art:"cap'n",base:3,spread:0.4,say:"I've broke bigger'n that fallin' off a boat.",done:"Three! And a toe. The toe counts.",face:'capn-grin',doneFace:'capn-chuckle'},
    {who:'Phil',art:'phil',base:5,spread:0.4,say:"I don't hit the board. I just go where it was going to be broken.",done:"Five of them agreed.",face:'phil',doneFace:'phil-grin'},
    {who:'Doc',art:'doc',base:7,spread:0.4,say:"I know precisely where everything in a foot can break. I wish I didn't.",done:"Seven. I'm so sorry. Were those from a nice tree?",face:'doc-anxious',doneFace:'doc-bashful'}],
  colette:{ms:4600,say:"All of them, please.",done:"They were tired.",face:'colette',doneFace:'colette-eyes-closed'},
  win:"SIS. That's a FENCE. You kicked a FENCE. Blue ribbon!",lose:"My hands are ringing and I love it. Come back next year and finish the job.",
  start(Z){ Z.S={n:0,ph:'wait',t:0,v:0,bits:[],kick:null,best:0,miss:0,stack:1,rock:0}; }, go(Z){ const S=Z.S; S.best=0; S.miss=0; S.n=1; S.bits=[]; this.next(Z); fzSay("Hold it, sis. Let go in the gold.",2600,'chason-pumped'); },
  next(Z){ const S=Z.S; S.ph='power'; S.t=0; S.v=0; S.down=false; S.stack=S.n; S.gone=false; S.kick=null; },
  status:Z=>Z.st==='go'?(Z.S.miss?"One miss":"Two misses and out"):"One kick a round",
  rivalStart(Z,q){ const S=Z.S; q.k=0; S.stack=q.r.col?BRK_MAX:1; S.gone=false; S.kick=null; S.bits=[]; q.ms=q.r.col?5200:1500+620*(q.r.sc+1)+500; }, rivalSkip(Z,q){ Z.S.gone=true; Z.S.kick=null; Z.S.bits=[]; },
  spot(){ const L=fzL(); return {x:L.cx-(WIDE?58:62),y:WIDE?L.T1-66:L.T0+L.H*0.8,z:WIDE?1.16:1}; },
  bootAt(Z){ const p=this.spot(); if(Z.st==='rival') return Z.riv.r.col?[p.x+44*p.z,p.y-84*p.z]:fzBoot(Z.riv.r.art,p.x,p.y,p.z,'body'); const R=batlRow('kick'), F=R&&R.R.f[YARD_KICK.body.hit]; return F?[p.x+(F[4]+F[2])*2*p.z/SC/(R.hd||1)-5*p.z,p.y-52*p.z]:[p.x+60*p.z,p.y-52*p.z]; },
  press(Z){ const S=Z.S; if(S.ph==='power'&&S.t>150){ S.down=true; sfxAt('yard_hold'); } },
  release(Z){ const S=Z.S; if(S.ph!=='power'||!S.down) return; S.down=false; S.v=clamp(S.v-fzLate()/brkMs(S.n),0,1.03); const [a,z]=brkZone(S.n), ok=S.v>=a&&S.v<=z, near=!ok&&Math.min(Math.abs(S.v-a),Math.abs(S.v-z))<0.05; S.ph='kick'; S.t=0; S.kick={t:0}; S.ok=ok; this.hit(Z,ok,S.n); const [x,y]=this.bootAt(Z);
    if(ok){ S.best=S.n; fzMe().show=S.n; fzPop(S.n===BRK_MAX?"TEN!":S.n===1?"One!":S.n+" boards!",x+20,y-70,'#ffe08a',30,1100); } else { S.miss++; fzPop(S.v>z?(near?"A hair too much":"Too much"):near?"So close!":"Not enough",x+10,y-70,'#c8d4ff',26,1100); fzSay(S.miss<2?["Shake it out. One more go.","Board one, sis zero. ONE more."][S.n%2]:"And that's the board's round. Good fight!",2600,S.miss<2?'chason-just-do-it':'chason-grin'); } },
  hit(Z,ok,n){ const S=Z.S, [x,y]=this.bootAt(Z), z=this.spot().z; S.rock=ok?1:0.5; if(ok){ S.gone=true; Z.shake=140+n*22; sfxAt('fest_break'); for(let i=0;i<Math.min(10,n);i++) for(const s of [-1,1]) S.bits.push({x:x+4+i*BRK_W*z,y:y+s*17*z,vx:rnd(0.02,0.16)+i*0.006,vy:s<0?-rnd(0.12,0.34):-rnd(0.02,0.18),r:Math.PI/2+rnd(-0.1,0.1),w:rnd(-0.012,0.012),h:32*z,wd:BRK_W*z,i,t:0}); for(let i=0;i<8+n*2;i++) S.bits.push({x:x+rnd(0,20),y:y+rnd(-26,26)*z,vx:rnd(-0.12,0.26),vy:-rnd(0.05,0.36),r:0,w:rnd(-0.02,0.02),h:rnd(4,9),wd:rnd(1.4,2.6),i:i,t:0}); if(FX2) blowFx(x,y,2,1,['#ffffff','#ffe08a','#d8a860']); }
    else { Z.shake=90; sfxAt('fest_bonk'); glow({x,y,ring:true,r0:4,r1:22,w:2.5,life:260,col:'#c8d4ff'}); } glow({x,y,size:ok?24:14,life:160,col:'#ffffff'}); },
  tick(Z,dt){ const S=Z.S; S.t+=dt; S.rock=Math.max(0,S.rock-dt/420); if(S.kick) S.kick.t+=dt; const gy=this.spot().y;
    S.bits=S.bits.filter(q=>{ q.t+=dt; q.x+=q.vx*dt; q.y+=q.vy*dt; q.vy+=0.0011*dt; q.r+=q.w*dt; if(q.y>gy-2){ q.y=gy-2; q.vy*=-0.25; q.vx*=0.55; q.w*=0.3; } return q.t<1500; });
    if(Z.st==='rival'&&!Z.riv.over){ const q=Z.riv; if(q.r.col){ if(!q.k&&q.t>2700){ q.k=1; S.kick={t:0}; this.hit(Z,true,BRK_MAX); } return; } const k=Math.floor((q.t-1100)/620)+1; if(q.t>1100&&k>q.k&&q.k<=q.r.sc){ q.k=k; const ok=k<=q.r.sc; S.stack=k; S.kick={t:0}; this.hit(Z,ok,k); if(ok) q.r.show=k; } else if(S.gone&&S.kick&&S.kick.t>380&&q.k<=q.r.sc){ S.gone=false; S.stack=q.k+1; } }
    if(Z.st==='go'){ if(S.ph==='power'&&S.down){ S.v+=dt/brkMs(S.n); if(S.v>=1.03) this.release(Z); } if(S.ph==='kick'&&S.t>(S.ok?880:1350)){ if(S.ok){ if(S.n>=BRK_MAX){ fzFinish(S.best); return; } S.n++; } else if(S.miss>=2){ fzFinish(S.best); return; } this.next(Z); } } },
  draw(Z,dt,L){ const S=Z.S, p=this.spot(), z=p.z, q=Z.st==='rival'?Z.riv:null; fzBg(fzBackOf(this),p.y-46*z,WIDE?0.62:0.6); fzTint(); const n=S.stack, [bx,by]=this.bootAt(Z), w=BRK_W*z;
    /* him, behind however many boards there are, rocked back as they go */
    const A=YARD_ART.shield, im=yardChason(), k=FZ_TALL*1.02*z/YARD_TALL, hx=bx+4*z+n*w+(A[4]-51)*k+S.rock*10*z, sq=S.rock*0.04; yardShadow(hx,p.y-2,44*z); if(im){ b.save(); b.translate(hx,p.y); b.rotate(S.rock*0.05); b.scale(1-sq,1+sq*0.4); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(im,A[0],A[1],A[2],A[3],-A[4]*k,-A[3]*k,A[2]*k,A[3]*k); b.restore(); }
    if(!S.gone) for(let i=n-1;i>=0;i--){ b.save(); b.translate(bx+4*z+(i+0.5)*w+S.rock*4*z,by+(i%2)*0.8*z); b.rotate(Math.PI/2+S.rock*0.02); drawPlank(b,0,0,66*z,w,i); b.restore(); }
    /* the pile that's waiting */
    for(let i=0;i<Math.max(0,BRK_MAX-n);i++) drawPlank(b,p.x+(WIDE?240:178)*z+(i%3-1)*2*z,p.y-(6+i*6.6)*z,58*z,6.4*z,i);
    const kk=S.kick; if(q){ if(q.r.col) fzFolk(q.r.art,p.x+(q.t>2400&&q.t<3300?6*z:0),p.y,z,'idle_east'); else if(kk&&kk.t<330) fzFolkKick(q.r.art,p.x,p.y,z,'body')||fzFolk(q.r.art,p.x,p.y,z,'idle_east'); else fzFolk(q.r.art,p.x,p.y,z,'idle_east'); }
    else if(Z.st==='go'){ const hit=YARD_KICK.body.hit, N=batlN('kick'); let f=0; if(kk) f=kk.t<30?hit-1:kk.t<260?hit:Math.min(N-1,hit+1+(kk.t-260)/330*(N-2-hit)); b.save(); if(S.down) b.translate(-6*S.v*z+Math.sin(G.t/22)*S.v*1.2,0); fzKaitRow(p.x,p.y,z,'kick',f); b.restore(); } else fzKait(p.x,p.y,z,2,false);
    S.bits.forEach(o=>{ b.save(); b.globalAlpha=clamp((1500-o.t)/300,0,1); b.translate(o.x,o.y); b.rotate(o.r); drawPlank(b,0,0,o.h,o.wd,o.i); b.restore(); }); b.globalAlpha=1; },
  over(Z,L){ const S=Z.S, p=this.spot(); if(Z.st==='go'&&S.ph!=='wait'){ const [a,z]=brkZone(S.n), y=WIDE?L.T0+126:L.T0+192; fzGauge(LW/2-(WIDE?20:0),y,210,S.v,a,z,S.ph==='power'&&S.n===1&&!S.down?HT("Hold, then let go",keyWords("Hold "+(padOn()?PADCH.cross:"J")+", then let go")):S.n+(S.n===1?" board":" boards")); }
    if(Z.st==='rival'&&Z.riv.k&&!Z.riv.r.col) say_(()=>TO(Math.max(1,Math.round(Z.riv.r.show)),LW/2,L.T0+(WIDE?112:184),32,'#ffffff','center',true)); }};

/* ================================================================
   SPRING'S EVENING: LANTERNS ON THE FOUNTAIN. From seven everyone's gathered round it with a paper lantern each on the water. She
   can set one down too, on her own or with anyone who's three hearts fond of her; they stay by her till the evening's over.
   ================================================================ */
const LAN={x:328,y:453,me:[351,457],by:[379,457]}, LAN_WORDS={
  hello:"One lantern each. You can make a wish, or just look at it. Both work.", ask:"Set a lantern on the water", alone:"Just me", again:"It's still going, that one of mine.", lone:"(It turns around twice, and goes to find the others.)", mine:"Look at them all.",
  by:{Ginger:["They're all moving in the same time. Nobody's told them to.","I don't usually stay out for this. I'm glad I did."],Ruby:["Mine's the crooked one. I gave it a flower so it'd feel better.","Scoot over. No, closer. It's cold and you're warm."],Chason:["I used to try to blow them all out. ...I was eight, sis.","This is my rest day. This. Right here."],"Cap'n":["Every one of 'em floats. I've had boats couldn't say that.","Don't tell the crew. I like the quiet ones."],Doc:["I made a wish. It was mostly about your vitamin D.","No, I made another one, too."],
    Phil:["You ever notice they don't go anywhere, and it still feels like a trip?","Nice night. Glad you're in it."],Scooter:["I had a song for this. Then I looked at it, and it didn't need one.","Don't go tellin' folks I said that, darlin'."],'Sister Colette':["Somebody used to light these for me. It was a long time ago.","Thank you for asking me. People usually forget to."],Gerald:["Your grandmother made the first ones. Out of seed packets.","That one there would've been hers. The one that won't stay with the others."],Lil:["Every year I say I'm not going to cry. Every YEAR.","It's pollen. Don't you look at me."]}};
const lanKey=()=>festKey(), lanOn=()=>festHere()&&festNow().id==='blossom'&&G.clock>=FEST_EVE-15&&G.clock<FEST_NIGHT&&!openingOn(), lanMine=()=>G.story.lantern&&G.story.lantern.k===lanKey()?G.story.lantern:null;
FEST_SPOTS.lantern=[['Ginger',437,476,4,{booth:1}],['Ruby',287,476,4,{booth:1}],['Lil',272,378,2],['Bella',286,366],['Gerald',300,352,3],['Chason',324,345,4],['Doc',398,345,4],['Phil',424,354,5],["Cap'n",448,372,6],['Scooter',462,392,6],['Sister Colette',246,398,2,{umb:1}]];
/* a paper lantern: h px tall, its candle's light on it */
function lanternPic(col){ const k='lan'+col; if(FZ_PIC[k]) return FZ_PIC[k]; const own=shopCut('paper lantern'); if(own){ const c=document.createElement('canvas'); c.width=own.width; c.height=own.height; const g=c.getContext('2d'); g.drawImage(own,0,0); g.globalCompositeOperation='source-atop'; g.globalAlpha=0.16; g.fillStyle=col; g.fillRect(0,0,c.width,c.height*0.72); return FZ_PIC[k]=c; }      /* (each paper a little its own colour) */
  const K=8, c=document.createElement('canvas'); c.width=16*K; c.height=18*K; const g=c.getContext('2d'); g.scale(K,K); g.translate(8,16.5); g.lineJoin='round'; const ink='#4a2a1a'; g.beginPath(); g.moveTo(-6.6,-1.6); g.lineTo(6.6,-1.6); g.lineTo(5.6,0.6); g.lineTo(-5.6,0.6); g.closePath(); g.fillStyle='#8a5c34'; g.fill(); g.lineWidth=0.8; g.strokeStyle=ink; g.stroke();
  g.beginPath(); g.moveTo(-5,-1.6); g.lineTo(-5.7,-13); g.lineTo(5.7,-13); g.lineTo(5,-1.6); g.closePath(); g.fillStyle=col; g.fill(); g.save(); g.clip(); const r=g.createRadialGradient(0,-5,0.4,0,-6,8.4); r.addColorStop(0,'rgba(255,255,235,1)'); r.addColorStop(0.35,'rgba(255,240,170,.85)'); r.addColorStop(1,'rgba(255,190,90,0)'); g.fillStyle=r; g.fillRect(-8,-15,16,15); g.strokeStyle='rgba(90,44,20,.5)'; g.lineWidth=0.6; g.beginPath(); g.moveTo(0,-13); g.lineTo(0,-1.6); g.moveTo(-6,-7.6); g.lineTo(6,-7.6); g.stroke(); g.restore(); g.strokeStyle=ink; g.lineWidth=0.95; g.stroke(); return FZ_PIC[k]=c; }
const LAN_COL=['#ffd9a0','#ffc4b0','#ffe6a8','#f6c0d0','#ffd0a0','#fbe0b8'];
/* where each is on the water: all the way round the basin (the user, Dec 26), carried slowly round it one after another; hers is the last, set down in front */
const LAN_TURN=96000, lanSpin=()=>LAN.set?LAN.set>1e14?0:(G.t-LAN.set)/LAN_TURN*TAU:G.t/LAN_TURN*TAU;
function lanAt(i,n){ const a=Math.PI/2+(i+1)/n*TAU+lanSpin(), r=1-(i%2&&i<n-1?0.16:0)+Math.sin(G.t/2600+i*2.1)*0.025; return {x:359.5+Math.cos(a)*47*r,y:393.5+Math.sin(a)*19.5*r+Math.sin(G.t/900+i)*0.35}; }
function lanList(){ const L=[], M=lanMine(), n=M?12:11; for(let i=0;i<11;i++) L.push({...lanAt(i,n),col:LAN_COL[i%6],h:9.5}); if(M){ const e=LAN.set?clamp((G.t-LAN.set)/5200,0,1):1, to=lanAt(11,12), fr={x:357,y:418}, k=e*e*(3-2*e); L.push({x:fr.x+(to.x-fr.x)*k+Math.sin(e*9)*1.6*(1-e),y:fr.y+(to.y-fr.y)*k,col:'#fff0b0',h:10.5,me:true}); } return L.sort((a,z)=>a.y-z.y); }
/* the fountain's own middle, in village px: those at the back pass behind it */
const LAN_COLUMN=[[331.5,344],[388.5,344],[386,360],[374,371],[371.5,381],[377,396.5],[343.5,396.5],[349,381],[347.5,371],[335,360]];
function drawLanterns(cam){ const K=clamp((G.clock-(FEST_EVE-15))/12,0,1)*clamp((FEST_NIGHT-G.clock)/6,0,1); if(K<=0) return; b.save(); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; for(const l of lanList()){ const far=l.y<393&&Math.abs(l.x-360)<40; if(far){ b.save(); b.beginPath(); b.rect(l.x-cam.x-20,l.y-cam.y-20,40,40); LAN_COLUMN.forEach(([x,y],i)=>i?b.lineTo(x-cam.x,y-cam.y):b.moveTo(x-cam.x,y-cam.y)); b.closePath(); b.clip('evenodd'); }
    const x=l.x-cam.x, y=l.y-cam.y, im=lanternPic(l.col), h=l.h, w=h*im.width/im.height, a=l.me&&LAN.set&&G.t-LAN.set<500?(G.t-LAN.set)/500:1;
    b.globalAlpha=0.3*K*a; b.save(); b.translate(x,y+0.6); b.scale(1,-0.55); b.drawImage(im,-w/2,-h,w,h); b.restore(); b.globalAlpha=K*a; b.drawImage(im,x-w/2,y-h+1,w,h); if(far) b.restore(); } b.restore(); }
/* a crate of them to take one from */
function drawLanCrate(c,x,y,s){ c.save(); c.translate(x,y); c.scale(s,s); c.lineJoin='round'; c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high'; [[-6,-9],[6,-9.5],[0,-7.5]].forEach(([dx,dy],i)=>{ const im=lanternPic(LAN_COL[i*2]); { const w=12*Math.max(1,im.width/im.height); c.drawImage(im,dx-w/2,dy-9,w,w*im.height/im.width); } }); for(let i=0;i<2;i++) drawPlank(c,0,-2.6-i*5,26,4.8,i); c.restore(); }
friendPlaceEnts=(was=>function(cam){ const E=was(cam); if(!lanOn()) return E; const f=typeof fallsEnts==='function'?fallsEnts(cam)[0]:null; E.push({y:(f?f.y:440)+0.02,f:()=>drawLanterns(cam)},{y:LAN.y,o:'lantern',f:()=>drawLanCrate(b,LAN.x-cam.x,LAN.y-cam.y,placeKait(LAN.y))}); return E; })(friendPlaceEnts);

placeSolid=(was=>function(x,y,alone){ return lanOn()&&Math.hypot(x-LAN.x,(y-LAN.y+2)*1.8)<12||was(x,y,alone); })(placeSolid);
lightsHere=(was=>function(area){ const L=was(area); if(area==='town'&&lanOn()){ const K=clamp((G.clock-(FEST_EVE-15))/12,0,1); lanList().forEach(l=>L.push({x:l.x,y:l.y-4,r:l.me?13:10,col:l.me?'#ffe49a':'#ffb870',a:(l.me?0.5:0.34)*K,core:0.2})); L.push({x:359,y:404,r:110,col:'#ffb060',a:0.2*K,fl:1}); } return L; })(lightsHere);
FZ_EVE.blossom={ use:()=>{ const P=G.player; return (Math.abs(P.x-LAN.x)<46&&P.y+9>444&&P.y+9<484||Math.abs(P.x-359)<34&&P.y+9>444&&P.y+9<470)?sizeT('lantern',LAN.x,LAN.y,120,120):null; },
  go(){ const W=LAN_WORDS, K=t=>({say:'kaitlyn',text:t,face:'kaitlyn-warm-smile'}); if(lanMine()){ playStory([K(W.again)]); return; } sfxAt('menu_confirm'); const near=FEST_SPOTS.lantern.map(q=>q[0]).filter(n=>n!=='Bella'&&knownFolk(n)&&heartsOf(n)>=3);
    playStory([{say:'npc',who:personNamed('Ginger'),text:W.hello},{run:()=>{ G.scene='world'; festAsk(W.ask,near.map(n=>({id:'by',name:"With "+n,run:()=>lanSet(n)})).concat([{id:'by',name:W.alone,run:()=>lanSet(null)},{id:'no',name:"Not yet"}])); }}]); }};
function lanSet(n){ const W=LAN_WORDS, S=G.story, who=n&&personNamed(n), L=n?W.by[n]||[]:[], K=t=>({say:'kaitlyn',text:t,face:'kaitlyn-warm-smile'});
  playStory([{fade:'out',ms:600},{run:()=>{ S.lantern={k:lanKey(),by:n||undefined}; LAN.set=1e15; place(LAN.me[0],LAN.me[1]-9,0); { const q=ZV/WORLD_ZOOM/(zoomCur*zoomBase()); OP.z=q*(WIDE?1.35:1.15); OP.zTo=q*(WIDE?1.6:1.4); } OP.cam={x:363,y:418,tx:363,ty:412}; }},{fade:'in',ms:900},{wait:700},{run:()=>{ LAN.set=G.t; sfxAt('fest_lantern'); }},{wait:3600},
    ...(L[0]?[{say:'npc',who,text:L[0]}]:[]),{wait:1500},...(L[1]?[{say:'npc',who,text:L[1]}]:[]),K(n?W.mine:W.lone),{wait:1800},{run:()=>{ OP.cam=null; OP.zTo=1; if(n) befriend(n,3,'fest'); passTime(15); autoSave(); }}]); }

/* ================================================================
   SUMMER: THE FISHING DERBY. Five minutes of the real thing off the end of the dock (18-fishing.js, scene 'fishing', with derbyOn()):
   the bites come quicker, a caught or lost one goes straight on to the next cast, and every fish goes back. Points go by length
   (derbyPts). Cap'n and Scooter fish beside her (their catches made up beforehand to add up to their scores: derbyPlan) and are
   called out as they land; Sister Colette lets hers go before they're measured, but for the year it's her contest.
   ================================================================ */
const DERBY_MS=300000, DERBY_LAST=30000, derbyPts=len=>Math.max(1,Math.round(1.6*Math.pow(len,0.72)));
const derbyOn=()=>!!FZ&&FZ.id==='derby'&&FZ.st==='go'&&G.scene==='fishing';
const DERBY_SAY={"Cap'n":["That's a keeper! I'm not keepin' him.","Ha! Look at the chin on him.","Caught him talkin'. Rookie mistake.","That one owed me money.","Measured him with me thumb. It's a big thumb."],Scooter:["WOO! Did y'all see that? Did you SEE that?","That's one for the album cover, darlin'.","I sang to him. He came right up.","He winked at me. I swear he winked.","...I may have hooked my own shoe."],'Sister Colette':["(She looks at it. It looks at her. She lets it go.)","(It swam up by itself.)","(She says something to it. It nods.)","(She didn't cast.)"]};
FZG.derby={name:"The Derby",host:"Cap'n",hostArt:"cap'n",back:()=>'fishing_gulf',unit:(v,s)=>Math.round(v)+(s?"":" points"),sub:"Longest fish, most points",fixed:false,ownCount:true,
  intro:[["Five minutes. Every fish gets measured, thanked, and let go. The longer he is, the more he's worth.",'capn-grin'],["Scooter and the Sister are on the dock too. And me. I'm the host AND I'm winnin' it. It's in the rules. I wrote 'em.",'capn-chuckle']],turn:"Rods up! And... fish!",
  rivals:[{who:'Scooter',art:'scooter',base:140,spread:9,live:true,curve:'falls'},{who:"Cap'n",art:"cap'n",base:208,spread:9,live:true,curve:'even'}],
  colette:{live:true,curve:'even'},
  win:"Well, sink me. Blue ribbon to the googan! ...I taught her everything she knows. Write that down.",lose:"That's how it's done! Don't look in me bucket. There's nothin' in me bucket.",
  start(Z){ Z.S={t:0,n:0,best:0,call:null,q:[],own:0}; if(!Z.board.some(r=>r.col)) Z.board.splice(2,0,{who:'Sister Colette',art:'colette',sc:0,show:0,R:{who:'Sister Colette',art:'colette',curve:'even'},live:true,slot:2,lets:true}); Z.board.forEach((r,i)=>r.slot=i); Z.board.forEach(r=>{ if(!r.me) r.plan=derbyPlan(r); if(!Z.fun) r.show=0; }); if(Z.fun) Z.board.forEach(r=>{ r.show=0; }); },
  go(Z){ Z.S.t=0; fzMe().show=0; Z.say=''; Z.sayT=0; fishImg(); derbyCast(true); fadeThrough(()=>{ G.scene='fishing'; },()=>fishArtReady()&&imgReady(fishImg()===null?FISH_IMG[pondName()]:fishImg())); },
  status:Z=>"Out of the dock's end", draw(Z,dt,L){ const n=fzBackOf(this); fzBg(n,L.T0+L.H*(WIDE?0.44:0.5),WIDE?0.44:0.5); fzTint(); const y=L.T1-(WIDE?16:60), z=WIDE?1.05:0.9; const P=WIDE?[["scooter",-250],["cap'n",-120],["colette",190]]:[["scooter",-128],["cap'n",-52],["colette",122]]; P.forEach(([id,dx])=>fzFolk(id,L.cx+dx,y,z,id==='colette'?'idle_southwest':'idle_down')); fzKait(L.cx+(WIDE?40:36),y,z,4,false); }};
/* what one of them lands, and when: [ms, fish, inches, points], adding up to their score */
function derbyPlan(r){ const L=[], sea=Object.keys(GOODS).filter(k=>GOODS[k].kind==='fish'&&(GOODS[k].where==='sea'||SEA_TOO.includes(k))&&FISH_SIZE[k]&&!GOODS[k].base&&k!=='dolphin'&&k!=='tigershark'); let t=ri(9000,16000); const lets=r.lets, col=r.col, tot=lets?0:col?999:r.sc; let left=tot;
  if(lets){ while(t<DERBY_MS-9000){ const k=sea[ri(0,sea.length-1)]; L.push([t,k,FISH_SIZE[k][2],0]); t+=ri(38000,62000); } return L; }
  const cv=r.R.curve==='falls'; while(left>0&&L.length<40){ const k=sea[ri(0,sea.length-1)], [lo,hi]=FISH_SIZE[k], len=Math.round(col?FISH_SIZE[k][2]:rnd(lo,hi)); let p=derbyPts(len); if(p>left+3){ p=left; } p=Math.min(p,left); L.push([0,k,len,p]); left-=p; }
  const n=L.length; L.forEach((q,i)=>{ const u=(i+0.5)/n, w=cv?0.62*Math.pow(u,1.5)+0.05:u*0.94+0.02; q[0]=clamp(w*DERBY_MS+rnd(-4000,4000),7000,DERBY_MS-3000); }); return L.sort((a,z)=>a[0]-z[0]); }
function derbyCast(first){ placeFishing(); fishNew(rnd(700,2300)/wxBite()); FS.inT=first?0:FISH_FADE; padVec={x:0,y:0}; padId=null; }
rodNow=(was=>()=>{ const R=was(); return derbyOn()&&(G.rod||1)<2?RODS[2]:R; })(rodNow);         /* (Cap'n lends her a proper one, if hers isn't) */
endFishing=(was=>function(msg){ if(!derbyOn()){ was(msg); return; } if(msg==="You reel in your line."){ reelSound(true); FS=null; FZ=null; G.scene='world'; setMusic(areaMusic()); passTime(5); return; } reelSound(true); if(FZ.S.t>=DERBY_MS) derbyDone(); else derbyCast(); })(endFishing);
function derbyDone(){ if(FZ.S.over) return; FZ.S.over=true; const Z=FZ; reelSound(true); sfxAt('festival_place'); fadeThrough(()=>{ FS=null; G.scene='fest'; Z.board.forEach(r=>{ if(!r.me) r.show=r.sc; }); fzFinish(Math.round(Z.S.own)); }); }
function derbyTick(dt){ const Z=FZ, S=Z.S; S.t+=dt; Z.dt=dt; Z.t+=dt; Z.board.forEach(r=>{ if(r.me||!r.plan) return; while(r.plan.length&&r.plan[0][0]<=S.t){ const [,k,len,p]=r.plan.shift(); r.sum=(r.sum||0)+p; r.n=(r.n||0)+1; const W=DERBY_SAY[r.who]; S.q.push({r,k,len,p,say:r.lets||r.n%2===1?W[(r.n>>(r.lets?0:1))%W.length]:'',t:0}); if(S.q.length>2) S.q.splice(0,S.q.length-2); } r.show+=((r.col?0:r.sum||0)-r.show)*Math.min(1,dt/300); if(r.col) r.show=r.sum?1:0; });
  if(S.call){ S.call.t+=dt; if(S.call.t>(S.q.length?1700:3000)) S.call=null; } if(!S.call&&S.q.length){ S.call=S.q.shift(); sfxAt('fest_point'); }
  const me=fzMe(); me.show+=(S.own-me.show)*Math.min(1,dt/220); if(!FS||S.over) return;
  if(FS.phase==='caught'&&!FS.der){ FS.der=true; const p=derbyPts(FS.size); S.own+=p; S.n++; G.goods[FS.fish]--; if(G.goods[FS.fish]<=0) delete G.goods[FS.fish]; S.pop={t:0,p}; }      /* (every one goes back) */
  if((FS.phase==='caught'&&FS.t>1900)||(FS.phase==='lost'&&FS.t>1300)){ if(S.t>=DERBY_MS) derbyDone(); else derbyCast(); return; }
  if(S.t>=DERBY_MS&&(FS.phase==='ready'||FS.phase==='cast'||FS.phase==='wait'||FS.phase==='bite'||S.t>DERBY_MS+DERBY_LAST)) derbyDone(); }
drawFishing=(was=>function(dt){ was(dt); if(!derbyOn()||!FS) return; derbyTick(dt); if(!derbyOn()||!FS) return; const Z=FZ, S=Z.S, T0=BAND_TOP(), left=Math.max(0,DERBY_MS-S.t), hide=!WIDE&&(FS.phase==='caught'||FS.phase==='lost'); FZT=[]; viewOn();
  const tb=WIDE?{x:FX0()+12,y:T0+8,w:112,h:34}:{x:8,y:T0+10,w:92,h:28}; rpgWin(tb); say_(()=>TS(left>0?Math.floor(left/60000)+":"+String(Math.floor(left/1000)%60).padStart(2,'0'):"Last one!",tb.x+tb.w/2,tb.y+tb.h/2+7,left>0?22:17,left<30000?'#ff9a8a':WIN_TXT.gold,'center',true));
  if(!hide){ derbyBoard(T0); const C=S.call; if(C&&!(FS.phase==='reel'&&(FS.over||FS.under))){ const r=WIDE?{x:FX0()+12,y:T0+48,w:clamp(SCR_W*0.5-150,196,262),h:50}:{x:LW/2-142,y:T0+164,w:300,h:44}, k=clamp(C.t/160,0,1); b.globalAlpha=k; rpgWin(r); fzFace(C.r.lets||C.r.col?'colette':C.r.art+(C.r.who==="Cap'n"?'':''),r.x+5,r.y+5,r.h-10); b.globalAlpha=1; say_(()=>{ const x=r.x+r.h+4, w=r.w-r.h-12; TSfit(C.r.lets?GOODS[C.k].name:GOODS[C.k].name+", "+inchText(C.len,C.k)+(C.p&&!C.r.col?"  +"+C.p:""),x,r.y+(C.say?18:r.h/2+6),w,15,WIN_TXT.gold,'left',true,0.6); if(C.say){ const Q=wrapLines(C.say,13.5,w).slice(0,2); Q.forEach((l,i)=>TS(l,x,r.y+(Q.length>1?31:35)+i*12.5,Q.length>1?12.5:13.5,WIN_TXT.body)); } }); } }
  blit(); FZT.forEach(f=>f()); FZT=[]; if(S.pop&&(S.pop.t+=dt)<1300){ const u=S.pop.t/1300; m.globalAlpha=clamp((1-u)*3,0,1); TO("+"+S.pop.p,LW/2,T0+(WIDE?98:226)-u*18,44,'#ffe08a','center',true); m.globalAlpha=1; } })(drawFishing);
function derbyBoard(T0){ const Z=FZ, was=fzBoardBox, st=Z.st; Z.boardAt=WIDE?{x:FX1()-176,y:T0+46}:{x:8,y:T0+116}; fzBoard(); Z.boardAt=null; }

/* ================================================================
   SUMMER: THE CRAB BOIL COOK-OFF (cookOff, f97f): everyone makes the same thing.
   ================================================================ */
FZG.boil=cookOff({name:"Crab Boil Cook-Off",hat:null,back:'backdrop_beach_spring',dish:()=>'crabboil',
  intro:[["Crab Boil Cook-Off! Same pot, same crab, same beach. Only difference is YOU.",'chason-pumped'],["The crab signed a waiver. I'm kidding. ...I'm kidding, Doc.",'chason-grin']],
  rivals:[{who:'Lil',art:'lil',base:64,spread:5,dish:'crabboil',curve:'even',say:"I found this pot by the ROAD. A perfectly good POT.",done:"It might have been a hubcap. Great hubcap!",face:'lil',doneFace:'lil-friendly'},
    {who:'Scooter',art:'scooter',base:77,spread:4,dish:'crabboil',curve:'falls',say:"My mama's recipe. Step one, darlin': turn it up.",done:"Step two was turn it back down. I remember that now.",face:'scooter-wink',doneFace:'scooter-sheepish'},
    {who:"Cap'n",art:"cap'n",base:88,spread:3,dish:'crabboil',curve:'steady',say:"Never you mind why there's two crabs in mine. He brought a friend.",done:"I'll be honest with ye. That second one was from the bistro.",face:'capn-grin',doneFace:'capn-chuckle'}]});

/* ================================================================
   SUMMER: SEED SPITTING. A press for the angle, a press for the puff, three goes, the best counts. A breeze off the water moves the
   best angle a little each go. Spit too hard and it only goes down her chin.
   ================================================================ */
const SPIT_FULL=39, SPIT_A=[1350,1200,1050], SPIT_P=[1350,1200,1050], spitPPF=()=>WIDE?Math.min(12.5,(SCR_W-270)/40):6.6;
const spitFeet=(a,v,w)=>v>0.965?rnd(1.5,3):Math.max(1,SPIT_FULL*(0.18+0.82*Math.pow(v/0.93,1.35))*Math.sin(2*clamp(a-w,2,88)*Math.PI/180));
FZG.spit={name:"Seed Spitting",host:'Phil',hostArt:'phil',back:'backdrop_beach_spring',unit:(v,s)=>(Math.round(v*10)/10).toFixed(1)+(s?"'":" feet"),step:0.1,ms:4600,ownCount:true,sub:"Best of three",
  intro:[["Seed Spitting. You get a melon and three seeds. You spit them. We measure.",'phil'],["Mind the breeze. And don't swallow one. You know what happens. ...Nothing. But people worry.",'phil-hands-on-chin']],turn:"Melon's all yours. Face the water.",
  rivals:[{who:'Doc',art:'doc',base:19,spread:1,a:38,say:"I'd like it noted that I know the reach of a droplet. In detail.",done:"I'm sorry. I'll wipe that up.",face:'doc-anxious',doneFace:'doc-bashful'},
    {who:'Scooter',art:'scooter',base:28,spread:1.4,a:58,say:"You need diaphragm for this, darlin'. I sing. I'm all diaphragm.",done:"First one went in my hair. We ain't countin' that.",face:'scooter-wink',doneFace:'scooter-sheepish'},
    {who:'Lil',art:'lil',base:35.6,spread:0.7,a:47,say:"I've been practicing since MARCH. Bella holds the tape measure.",done:"BELLA. BELLA, WHAT'S IT SAY? Good girl!",face:'lil',doneFace:'lil-friendly'}],
  win:"That one's still rolling. Blue ribbon. Somebody get her some water.",lose:"Good seed. It'll be a melon someday. That's the real prize. This one's the pretend one.",
  start(Z){ Z.S={ph:'wait',t:0,n:0,best:0,a:0,v:0,w:0,seeds:[],fly:null}; }, go(Z){ this.next(Z); fzMe().show=0; },
  next(Z){ const S=Z.S; S.n++; S.ph='angle'; S.t=0; S.w=[rnd(-9,-3),rnd(3,10),rnd(-6,6)][(S.n+G.day)%3]; S.lean=0; },
  status:Z=>Z.st==='go'?"Go "+Math.min(3,Z.S.n)+" of 3":"Best of three",
  spot(){ const L=fzL(); return {x:WIDE?L.X0+90:52,y:WIDE?L.T1-60:L.T0+L.H*0.8,z:WIDE?1.1:0.92}; },
  mouth(){ const p=this.spot(); return [p.x+17*p.z,p.y-94*p.z]; },
  angleAt:(S,t)=>45-39*Math.cos(t/SPIT_A[S.n-1]*TAU), powAt:(S,t)=>0.5-0.5*Math.cos(t/SPIT_P[S.n-1]*TAU),
  press(Z){ const S=Z.S; if(S.t<140) return; if(S.ph==='angle'){ S.a=this.angleAt(S,S.t-fzLate()); S.ph='power'; S.t=0; sfxAt('menu_confirm'); } else if(S.ph==='power'){ S.v=this.powAt(S,S.t-fzLate()); this.spit(Z,spitFeet(S.a,S.v,S.w),S.a,S.v>0.965); S.ph='fly'; S.t=0; } else if(S.ph==='rest'&&S.t>400) S.t=9999; },
  spit(Z,d,a,chin){ const S=Z.S, h=d*Math.tan(clamp(a,14,70)*Math.PI/180)/4; S.fly={d,h:chin?0.6:h,t:0,ms:chin?420:560+d*26,who:Z.st==='rival'?Z.riv.r:fzMe(),chin,tr:[]}; S.lean=1; sfxAt('fest_spit'); const [x,y]=this.mouth(); if(chin) fzPop("Down the chin!",x+46,y-26,'#ff9a8a',24); else fzPop("Ptoo!",x+26,y-16,'#ffffff',22,600); for(let i=0;i<5;i++) S.seeds.push({drop:true,x,y,vx:rnd(0.03,0.12),vy:rnd(-0.1,0.02),t:0}); },
  rivalStart(Z,q){ Z.S.fly=null; Z.S.sp=false; Z.S.w=0; }, rivalSkip(Z,q){ const S=Z.S; if(S.fly||!S.sp){ S.seeds.push({who:q.r,d:q.r.sc}); } S.fly=null; S.sp=true; },
  tick(Z,dt){ const S=Z.S; S.t+=dt; S.lean=Math.max(0,(S.lean||0)-dt/420); S.seeds=S.seeds.filter(q=>{ if(!q.drop) return true; q.t+=dt; q.x+=q.vx*dt; q.y+=q.vy*dt; q.vy+=0.0006*dt; return q.t<420; });
    if(Z.st==='rival'&&!S.sp&&Z.riv.t>1700){ S.sp=true; this.spit(Z,Z.riv.r.sc,Z.riv.R.a,false); }
    const f=S.fly; if(f){ f.t+=dt; const u=Math.min(1,f.t/f.ms); if(!f.me||true) f.who.show=Math.max(Z.st==='go'?S.best:0,f.d*u); if(f.t>=f.ms){ S.seeds.push({who:f.who,d:f.d}); S.fly=null; sfxAt('fest_point'); if(Z.st==='go'){ const d=Math.round(f.d*10)/10; fzPop(d.toFixed(1)+" feet"+(d>S.best&&S.n>1?"! Best yet":""),LW/2,fzL().T0+fzL().H*0.42,'#ffe08a',30,1400); S.best=Math.max(S.best,d); fzMe().show=S.best; S.ph='rest'; S.t=0; } else fzPop(this.unit(f.d),LW/2,fzL().T0+fzL().H*0.42,'#ffe08a',30,1400); } }
    if(Z.st==='go'&&S.ph==='rest'&&S.t>1500){ if(S.n>=3) fzFinish(S.best); else this.next(Z); } },
  draw(Z,dt,L){ const S=Z.S, p=this.spot(), z=p.z, k=spitPPF(), X=ft=>p.x+24*z+ft*k, gy=p.y; fzBg(fzBackOf(this),gy-40,WIDE?0.62:0.6); fzTint();
    /* a lane raked in the sand, a line every five feet */
    b.fillStyle='rgba(120,80,40,.10)'; b.beginPath(); b.moveTo(X(0)-6,gy-20); b.lineTo(X(41),gy-20); b.lineTo(X(41)+16,gy+22); b.lineTo(X(0)-14,gy+22); b.closePath(); b.fill();
    for(let f=5;f<=40;f+=5){ const x=X(f); b.strokeStyle=f%10?'rgba(110,74,40,.34)':'rgba(110,74,40,.62)'; b.lineWidth=f%10?1.4:2; b.beginPath(); b.moveTo(x-3,gy-20); b.lineTo(x+6,gy+22); b.stroke(); if(f%10===0) say_(()=>TO(f,x+8,gy+38,15,'#fff6dc','center',true)); }
    if(S.wind===undefined) S.wind=[]; 
    /* who's about: Phil with the tape, and Bella */
    fzFolk('phil',X(WIDE?37:33),gy-34,z*0.8,'idle_down');
    S.seeds.forEach(q=>{ if(q.drop){ b.globalAlpha=1-q.t/420; b.fillStyle='#e8f6ff'; b.fillRect(q.x-1,q.y-1,2.2,2.2); b.globalAlpha=1; return; } const x=X(q.d); b.fillStyle='#2a1a12'; b.beginPath(); b.ellipse(x,gy+2,3.4,2,0.3,0,TAU); b.fill(); const fl=shopCut('contest flag'); if(fl){ const h=38, w=h*fl.width/fl.height; b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(fl,x-w*0.07,gy+3-h,w,h); fzFace(q.who.art,x-10,gy-h-15,20,10); } else { b.strokeStyle='#3b2a20'; b.lineWidth=1.8; b.beginPath(); b.moveTo(x,gy+1); b.lineTo(x,gy-24); b.stroke(); fzFace(q.who.art,x-10,gy-42,20,10); } });
    const q=Z.st==='rival'?Z.riv:null, id=q?q.r.art:null, back=q?(!S.sp?clamp((q.t-900)/700,0,1):0):Z.st==='go'&&(S.ph==='power'||S.ph==='angle')?(S.ph==='power'?this.powAt(S,S.t):0.12):0, rot=-0.13*back+0.2*Math.max(0,(S.lean||0)); b.save(); b.translate(p.x,gy); b.rotate(rot); b.translate(-p.x,-gy); if(id) fzFolk(id,p.x,gy,z,'idle_east'); else fzKait(p.x,gy,z,2,false); b.restore();
    const f=S.fly; if(f){ const u=clamp(f.t/f.ms,0,1), [mx,my]=this.mouth(), x=mx+(X(f.d)-mx)*u, base=my+(gy-my)*u*u, y=f.chin?my+(gy-my)*u*u:base-Math.sin(u*Math.PI)*f.h*k*0.9; f.tr.push([x,y]); if(f.tr.length>9) f.tr.shift(); b.lineCap='round'; for(let i=1;i<f.tr.length;i++){ b.strokeStyle='rgba(255,255,255,'+(i/f.tr.length*0.5).toFixed(2)+')'; b.lineWidth=1.8; b.beginPath(); b.moveTo(...f.tr[i-1]); b.lineTo(...f.tr[i]); b.stroke(); } b.save(); b.translate(x,y); b.rotate(f.t/50); b.fillStyle='#1e120c'; b.beginPath(); b.ellipse(0,0,4.4,2.6,0,0,TAU); b.fill(); b.fillStyle='rgba(255,255,255,.7)'; b.fillRect(-1.6,-1.4,1.6,0.9); b.restore(); }
    /* a slice of the melon by her */
    drawWedge(p.x-31*z,gy+3*z,z); },
  over(Z,L){ const S=Z.S; if(Z.st!=='go') return; const p=this.spot(), [mx,my]=this.mouth(), z=p.z;
    /* the breeze */
    { const y=WIDE?L.T0+92:L.T0+170, x=WIDE?p.x+24:LW/2, n=Math.abs(S.w)<4?1:Math.abs(S.w)<8?2:3, s=S.w>0?-1:1; rpgWin({x:x-54,y:y-14,w:108,h:26}); say_(()=>TS("Breeze",x-46,y+5,15,WIN_TXT.title)); b.strokeStyle='#a8e0ff'; b.lineWidth=2.4; b.lineCap='round'; for(let i=0;i<n;i++){ const cx=x+16+i*13+Math.sin(G.t/200+i)*1.4; b.beginPath(); b.moveTo(cx-s*4,y-6); b.lineTo(cx+s*3,y); b.lineTo(cx-s*4,y+6); b.stroke(); } }
    if(S.ph==='angle'||S.ph==='power'){ const a=S.ph==='angle'?this.angleAt(S,S.t):S.a, R=62*z; b.save(); b.translate(mx,my); b.beginPath(); b.moveTo(0,0); b.arc(0,0,R,-84*Math.PI/180,-6*Math.PI/180); b.closePath(); b.fillStyle='rgba(16,22,60,.45)'; b.fill(); b.strokeStyle='rgba(220,230,255,.7)'; b.lineWidth=1.4; b.stroke(); b.beginPath(); b.moveTo(0,0); b.arc(0,0,R,-(45+S.w+7)*Math.PI/180,-(45+S.w-7)*Math.PI/180); b.closePath(); b.fillStyle='rgba(255,216,74,.42)'; b.fill(); b.strokeStyle='#fff'; b.lineWidth=3; b.lineCap='round'; b.beginPath(); b.moveTo(0,0); b.lineTo(Math.cos(a*Math.PI/180)*R,-Math.sin(a*Math.PI/180)*R); b.stroke(); b.restore(); }
    const gx=WIDE?LW/2-20:LW/2, y=WIDE?L.T0+128:L.T0+222; if(S.ph==='power') fzGauge(gx,y,200,this.powAt(S,S.t),0.84,0.965,"Now the puff"); else if(S.ph==='angle') say_(()=>TO(S.n===1?HT("Tap to set the angle",keyWords("Press "+(padOn()?PADCH.cross:"J")+" to set the angle")):"Set the angle",gx,y-12,19,'#ffe08a','center',true)); }};

/* a slice of watermelon on a crate */
function drawWedge(x,y,z){ const cr=shopCut('melon crate'); if(cr){ yardShadow(x,y+1*z,20*z); drawPic(b,cr,x,y-24*z,50*z); return; } const im=shopCut('watermelon wedge'); if(im){ b.save(); b.translate(x,y); b.scale(z,z); for(let i=0;i<2;i++) drawPlank(b,0,-4-i*7,30,6.6,i); b.restore(); drawPic(b,im,x,y-29*z,30*z); return; }
  b.save(); b.translate(x,y); b.scale(z,z); b.lineJoin='round'; for(let i=0;i<2;i++) drawPlank(b,0,-4-i*7,30,6.6,i); b.translate(0,-15); const ink='#2c3a1c', arc=(r,c)=>{ b.beginPath(); b.arc(0,-17,r,0,Math.PI); b.closePath(); b.fillStyle=c; b.fill(); }; arc(17,'#3f8a3a'); arc(15,'#e4f2c0'); arc(13.4,'#ea4a4a'); b.fillStyle='rgba(255,190,170,.6)'; b.beginPath(); b.ellipse(-4,-14.6,6,1.4,0,0,TAU); b.fill(); b.fillStyle='#2a1410'; for(const [sx,sy] of [[-8,-13],[-3,-9.6],[3,-12.6],[7.6,-9.8],[0,-5.8]]){ b.beginPath(); b.ellipse(sx,sy,0.9,1.5,0.2*sx/8,0,TAU); b.fill(); } b.beginPath(); b.arc(0,-17,17,0,Math.PI); b.closePath(); b.strokeStyle=ink; b.lineWidth=1.7; b.stroke(); b.restore(); }

/* ================================================================
   SUMMER'S EVENING: FIREWORKS OVER THE WATER, from the end of the dock, everyone's backs along the bottom. No score. They go up by
   themselves (FW_SHOW: [ms, kind, across, how high]), and a press sends up one more. A burst is one path a frame, its light on the
   water the same path upside down, so it's cheap.
   ================================================================ */
const FW_ALL=['gerald','lil',"cap'n",'chason','ruby','scooter','phil','doc','ginger','colette'], SHORE={x:452,y:414,by:[480,414]};
FEST_SPOTS.shore=[["Cap'n",330,401,4,{booth:1}],['Ruby',455,363,4,{booth:1}],['Chason',250,476,3],['Doc',288,466,3],['Lil',392,424,3],['Bella',408,430],['Phil',512,392,3],['Scooter',546,380,3],['Gerald',580,368,3],['Ginger',612,356,3],['Sister Colette',742,336,3,{umb:1}]];
const FW_COL=['#ffb52e','#ff5a48','#4aa8ff','#7be05a','#ff6ad0','#fff0b8','#ff8a2a','#8f78ff'];
/* the shapes: [across, up] at 1 across, and how they fall. (A peony's a ball of sparks, seen from outside; a willow's falls and falls) */
const fwBall=n=>Array.from({length:n},(_,i)=>{ const z=1-2*(i+0.5)/n, r=Math.sqrt(1-z*z), a=i*2.39996; return [Math.cos(a)*r,z]; }), fwLoop=(n,f)=>Array.from({length:n},(_,i)=>f(i/n*TAU));
const FW_KIND={ peony:()=>fwBall(64).concat(fwBall(16).map(p=>[p[0]*0.45,p[1]*0.45])), ring:()=>fwLoop(40,t=>[Math.cos(t),Math.sin(t)*0.42]).concat(fwBall(26).map(p=>[p[0]*0.5,p[1]*0.5])), willow:()=>fwBall(54), heart:()=>fwLoop(46,t=>[16*Math.pow(Math.sin(t),3)/16,(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/16]),
  flower:()=>fwLoop(60,t=>{ const r=0.5+0.5*Math.abs(Math.cos(t*2.5)); return [Math.cos(t)*r,Math.sin(t)*r]; }).concat(fwBall(12).map(p=>[p[0]*0.2,p[1]*0.2])),
  fish:()=>{ const L=fwLoop(34,t=>[Math.cos(t)*0.78-0.16,Math.sin(t)*0.42]); for(let i=0;i<7;i++){ const u=i/6; L.push([0.62+0.38*u,0.4*u],[0.62+0.38*u,-0.4*u]); } for(let i=-2;i<3;i++) L.push([1,i*0.16]); L.push([-0.6,0.12],[-0.55,0.15],[-0.55,0.09]); return L; } };
const FW_LIFE=k=>k==='willow'?3900:2700, FW_WAIT=1450;
/* the show: a couple of bursts always in the sky, a pair now and then, and everything at once at the end */
const FW_SHOW=(()=>{ const L=[], K=['peony','willow','ring','flower','peony','heart','ring','willow','peony','fish','peony','flower','willow','ring','peony','heart','willow','peony','flower','ring','peony','willow']; let t=900; K.forEach((k,i)=>{ L.push([t,k,k==='fish'?-0.1:((i*0.618+0.2)%1-0.5)*1.7,k==='fish'?0.72:0.56+((i*0.37)%1)*0.36]); if(i%4===3) L.push([t+260,'peony',((i*0.41+0.6)%1-0.5)*1.7,0.5+((i*0.23)%1)*0.36]); t+=k==='fish'?2300:FW_WAIT+(i*430)%500; }); t+=900;
  for(let i=0;i<26;i++) L.push([t+i*190+(i>17?700:0),['peony','ring','willow','peony','flower','peony','heart','willow'][i%8],((i*0.618+0.1)%1-0.5)*1.95,0.42+((i*0.29)%1)*0.52]); return L; })(), FW_END=FW_SHOW[FW_SHOW.length-1][0]+5600, FW_FISH=FW_SHOW.find(q=>q[1]==='fish')[0]+1900, FW_BIG=FW_SHOW[FW_SHOW.length-1][0];
const FW_SAY=[[3000,"Ruby","Ooooooh."],[9600,"Doc","We're at a safe distance. I measured. Twice."],[13900,"Phil","I can hear the colors."],[FW_FISH,"Cap'n","There he is! I asked for a fish! I ASKED for one!"],[FW_FISH+4600,"Ginger","That one was a B flat!"],[FW_FISH+9200,"Lil","Bella's under the blanket. Bella's FINE."],[FW_FISH+14200,"Sister Colette","They don't last. That's why you look."],[FW_BIG+1500,"Chason","BOOM! ...Sorry, baby turtles."]];
FZG.fireworks={name:"Fireworks",night:true,noTurn:true,ready(){ if(!FW_ALL.every(a=>!FOLK_ART[a]||!!folkSheet(a))) return false; for(const id of this.who()) for(const lit of [0,1]) if(!FZ_PIC['bk'+id+lit]&&fwBack(id,lit)) return false; return true; },quiet:true,noBoard:true,host:"Cap'n",hostArt:"cap'n",back:()=>'fishing_gulf_night',rivals:[],unit:v=>'',status:()=>"",intro:[["Everybody down to the water! Mind the step. Mind the other step.",'capn-grin']],
  start(Z){ Z.S={t:0,L:[],i:0,s:0,F:[],n:0,lit:0,cap:null}; for(const k in FZ_PIC) if(k.startsWith('bk')) delete FZ_PIC[k]; /* (everyone's backs are made one a frame while it's dark: ready; hers in what she's wearing tonight) */ }, go(Z){ Z.S.t=0; }, press(Z){ this.send(Z,(Math.random()-0.5)*1.6,rnd(0.5,0.95),null,true); }, touch(Z,x,y){ const L=fzL(), hz=this.hz(L); this.send(Z,clamp((x-L.cx)/this.across(),-1.25,1.25),clamp((hz-y)/(hz-this.top(L)),0.35,1),null,true); return true; },
  hz:L=>L.T0+L.H*(WIDE?0.53:0.56), top:L=>L.T0+(WIDE?34:84), across:()=>SCR_W*(WIDE?0.37:0.36),
  send(Z,x,h,k,mine){ const S=Z.S; if(mine&&S.F.length>17) return; const K=['peony','ring','willow','flower','heart','peony']; k=k||K[Math.floor(Math.random()*K.length)]; S.n++; const c=FW_COL[S.n%FW_COL.length], rot=k==='peony'||k==='willow'||k==='flower'?Math.random()*6:k==='ring'?rnd(-0.5,0.5):0, C=Math.cos(rot), s=Math.sin(rot);
    S.F.push({k,x,h,t:0,b:0,up:820+h*420,col:k==='heart'?'#ff4a86':k==='willow'?'#ffb840':k==='fish'?'#3ab8ff':c,c2:k==='willow'?'#ffe9b0':k==='fish'?'#e4f8ff':k==='heart'?'#ff9ac0':FW_COL[(S.n*3+2)%FW_COL.length],p:FW_KIND[k]().map(p=>[p[0]*C-p[1]*s,p[0]*s+p[1]*C]),R:(k==='willow'?1.22:k==='fish'?1.2:k==='peony'?1.05:1)*rnd(0.92,1.14)}); blip(300,0.25,0.012,'sine'); },
  tick(Z,dt){ const S=Z.S; if(Z.st!=='go') return; S.t+=dt; while(S.i<FW_SHOW.length&&FW_SHOW[S.i][0]<=S.t){ const [,k,x,h]=FW_SHOW[S.i++]; this.send(Z,x,h,k); } while(S.s<FW_SAY.length&&FW_SAY[S.s][0]<=S.t){ const [,who,w]=FW_SAY[S.s++]; S.cap={who,w,t:0}; } if(S.cap&&(S.cap.t+=dt)>3300) S.cap=null;
    let lit=0; S.F.forEach(f=>{ f.t+=dt; if(!f.boom&&f.t>=f.up){ f.boom=true; f.b=0; sfxAt('fest_boom'); if(f.k==='willow') setTimeout(()=>{ if(FZ===Z) for(let i=0;i<4;i++) blip(2400+i*300,0.03,0.006,'triangle'); },500); } else if(f.boom) f.b+=dt; if(f.boom) lit+=Math.pow(clamp(1-f.b/FW_LIFE(f.k),0,1),2); }); S.lit+=(Math.min(1,lit*0.7)-S.lit)*Math.min(1,dt/120); S.F=S.F.filter(f=>!f.boom||f.b<FW_LIFE(f.k));
    if(S.t>FW_END&&!S.F.length&&!S.bye){ S.bye=true; G.story.fireworks=festKey(); passTime(30); fzTalk([["That's the lot! Safe home, everybody. Mind the step.",'capn-grin']],fzLeave); } },
  /* where a burst's sparks are, so long after it: how far out, how far fallen */
  out:(f,ms)=>{ const w=f.k==='willow', t=Math.max(0,ms); return [1-Math.pow(1-Math.min(1,t/(w?1500:1150)),3.2),(w?0.00000019:0.00000016)*t*t]; },
  draw(Z,dt,L){ const S=Z.S, hz=this.hz(L), top=this.top(L), W=this.across(), sea=0.44; fzBg(fzBackOf(this),hz,WIDE?0.402:0.502); if(!WIDE){ const g=b.createLinearGradient(0,L.T0,0,L.T1); g.addColorStop(0,'rgba(6,8,34,.62)'); g.addColorStop(0.5,'rgba(6,8,34,.42)'); g.addColorStop(1,'rgba(6,8,34,.3)'); b.fillStyle=g; b.fillRect(L.X0-10,L.T0-10,SCR_W+20,L.H+20); }      /* (the tall painting's clouds are bright: darker, so the sparks have a night to be in) */
    if(S.lit>0.02) glowAt(L.cx,hz-L.H*0.2,SCR_W*0.62,'#5a5ab0',0.16*S.lit);
    b.save(); b.beginPath(); b.rect(L.X0-10,L.T0-10,SCR_W+20,L.H+20); b.clip(); b.globalCompositeOperation='lighter'; b.lineCap='round';
    for(const f of S.F){ const X=L.cx+f.x*W, Y=hz-(hz-top)*f.h; if(!f.boom){ const at=u=>hz+(Y-hz)*(1-Math.pow(1-clamp(u,0,1),2.2)), u=f.t/f.up; for(const [d,w,c] of [[0.16,1.1,'rgba(255,190,110,.35)'],[0.07,1.7,'rgba(255,226,160,.8)'],[0.015,2.6,'#fff6dc']]){ b.strokeStyle=c; b.lineWidth=w; b.beginPath(); b.moveTo(X+Math.sin(u*9-d*4)*1.4,at(u-d)); b.lineTo(X+Math.sin(u*9)*1.4,at(u)); b.stroke(); } continue; }
      const w=f.k==='willow', u=f.b/FW_LIFE(f.k), R0=(WIDE?96:80)*f.R, a=clamp((1-u)*1.75,0,1)*clamp(0.4+f.b/650,0,1), n=f.p.length, tw=u>0.5, tick=Math.floor(f.b/80), H=[0,w?260:120,w?980:380].map(d=>this.out(f,f.b-d));
      if(f.b<300){ const q=1-f.b/300; glowAt(X,Y,R0*(0.5+0.8*(1-q)),f.b<90?'#ffffff':f.c2,0.6*q); } glowAt(X,Y+H[0][1]*R0*0.5,R0*1.5,f.col,0.34*Math.pow(1-u,1.6)); glowAt(X,hz+(hz-Y)*sea*0.8+10,R0*1.15,f.col,0.12*Math.pow(1-u,1.6));
      /* a path for each color: from where its sparks were to where they are, and the same upside down in the water */
      const P=(part,i1,i0,flip)=>{ const [e1,f1]=H[i1], [e0,f0]=H[i0]; b.beginPath(); for(let i=part;i<n;i+=2){ if(tw&&(i*7+tick)%5<(u-0.5)*6) continue; const [px,py]=f.p[i], x1=X+px*R0*e1, y1=Y-py*R0*e1+f1*R0, x0=X+px*R0*e0, y0=Y-py*R0*e0+f0*R0; if(flip){ if(y1<hz){ const v=hz+(hz-y1)*sea+3, s=Math.sin(v*0.42+G.t/210)*2.6; b.moveTo(x1+s-3.4,v); b.lineTo(x1+s+3.4,v+0.4); } } else if(y1<hz-2){ b.moveTo(x0,Math.min(y0,hz-2)); b.lineTo(x1+0.01,y1); } } b.stroke(); };
      for(let q=0;q<2;q++){ b.strokeStyle=q?f.c2:f.col; b.globalAlpha=a*0.38; b.lineWidth=w?1.5:1.7; P(q,1,2); b.globalAlpha=a; b.lineWidth=w?1.7:2.3; P(q,0,1); b.globalAlpha=a*0.3; b.lineWidth=1.5; P(q,0,0,true); }
      if(u<0.36){ b.globalAlpha=0.8*(1-u/0.36); b.strokeStyle='#fffdf2'; b.lineWidth=w?2:2.8; P(0,0,0); P(1,0,0); } b.globalAlpha=1; }
    b.restore();
    /* everyone's backs, and a little of the light on them */
    const y=L.T1+(WIDE?58:52), z=WIDE?1.02:0.84, ids=this.who(), gap=WIDE?Math.min(72,(SCR_W-60)/11):70; b.save(); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; ids.forEach((id,i)=>{ const x=L.cx+(i-(ids.length-1)/2)*gap; [0,1].forEach(lit=>{ const im=lit&&S.lit<0.03?null:fwBack(id,lit); if(!im) return; const k=FZ_TALL*z/178/2, w=im.width*k, h=im.height*k; b.globalAlpha=lit?S.lit:1; b.drawImage(im,x-w/2,y-h+Math.sin(G.t/900+i*1.7)*0.8,w,h); }); }); b.restore(); },
  who:()=>WIDE?['gerald','lil',"cap'n",'chason','ME','ruby','scooter','phil','doc','ginger','colette']:['chason',"cap'n",'ME','ruby','lil'],
  /* what somebody says is written over their heads, as a window would hide the sky */
  over(Z,L){ const S=Z.S; if(Z.st!=='go') return; const y=L.T1-(WIDE?112:118); if(S.cap){ const q=S.cap, a=clamp(Math.min(q.t/200,(3300-q.t)/400),0,1); say_(()=>{ const T=wrapLines(q.w,WIDE?20:18,Math.min(LW-20,SCR_W-60)); m.save(); m.globalAlpha=a; TO(q.who,LW/2,y-T.length*22+3,16,'#ffd86a','center',true); T.forEach((l,i)=>TO(l,LW/2,y-(T.length-1-i)*22,WIDE?20:18,'#ffffff','center',true)); m.restore(); }); }
    else if(S.t>5200&&S.t<8800) say_(()=>TO(HT("Tap the sky to send one up",keyWords("Press "+(padOn()?PADCH.cross:"J")+" to send one up")),LW/2,y,17,'#ffe9b8','center',true)); }};
/* somebody from behind, dark against the water (twice the sheet's size; lit: with a firework's light on them, laid over by how much there is) */
function fwBack(id,lit){ const k='bk'+id+(lit?1:0); if(FZ_PIC[k]) return FZ_PIC[k]; const c=document.createElement('canvas'); let g; if(id==='ME'){ c.width=260; c.height=400; g=c.getContext('2d'); g.translate(130,392); const s=2*178/FZ_TALL*2.45; g.scale(s,s); g.imageSmoothingEnabled=true; drawKaitlyn(g,0,0,0,0,false,false); } else { const A=FOLK_ART[id], im=A&&folkSheet(id); if(!im) return null; const R=A.rows.idle_up||A.rows.idle_down, [sx,sy,w,h]=R[0]; c.width=w*2; c.height=h*2; g=c.getContext('2d'); g.imageSmoothingEnabled=true; g.drawImage(im,sx,sy,w,h,0,0,w*2,h*2); }
  g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation='source-atop'; g.fillStyle=lit?'rgba(20,20,58,.5)':'rgba(8,12,34,.72)'; g.fillRect(0,0,c.width,c.height); if(lit){ const q=g.createLinearGradient(0,0,0,c.height*0.6); q.addColorStop(0,'rgba(190,190,255,.16)'); q.addColorStop(1,'rgba(190,190,255,0)'); g.fillStyle=q; g.fillRect(0,0,c.width,c.height); } return FZ_PIC[k]=c; }
FZ_EVE.derby={ use:()=>{ const P=G.player; return Math.abs(P.x-SHORE.x)<38&&Math.abs(P.y+9-SHORE.y-4)<26?sizeT('blanket',SHORE.x,SHORE.y,150,90):null; }, go(){ sfxAt('menu_confirm'); FW_ALL.forEach(a=>{ if(FOLK_ART[a]) folkSheet(a); }); for(const k in FZ_PIC) if(k.startsWith('bk')) delete FZ_PIC[k]; fzScene(()=>fzStart('fireworks'),FZG.fireworks); }};
/* a blanket on the sand to sit on for them */
const shoreOn=()=>festHere()&&festNow().id==='derby'&&G.clock>=FEST_EVE-15&&G.clock<FEST_NIGHT&&!openingOn();
function drawBlanket(c,x,y,s){ c.save(); c.translate(x,y); c.scale(s,s); c.lineJoin='round'; const P=()=>{ c.beginPath(); c.moveTo(-28,-9); c.lineTo(20,-13); c.lineTo(31,5); c.lineTo(-20,10); c.closePath(); }; P(); c.fillStyle='#f3ead4'; c.fill(); c.save(); c.clip(); c.fillStyle='rgba(196,72,62,.62)'; for(let i=0;i<5;i++){ const u=i/5, v=u+0.1, p=(t,q)=>[-28+48*t+(8+3*t)*q,-9-4*t+(19-1*t)*q]; c.beginPath(); c.moveTo(...p(u,0)); c.lineTo(...p(v,0)); c.lineTo(...p(v,1)); c.lineTo(...p(u,1)); c.fill(); c.beginPath(); c.moveTo(...p(0,u)); c.lineTo(...p(1,u)); c.lineTo(...p(1,v)); c.lineTo(...p(0,v)); c.fill(); } c.restore(); P(); c.strokeStyle='#4a2a22'; c.lineWidth=1.2; c.stroke(); c.restore(); }
friendPlaceEnts=(was=>function(cam){ const E=was(cam); if(shoreOn()) E.push({y:SHORE.y-24,o:'blanket',f:()=>drawBlanket(b,SHORE.x-cam.x,SHORE.y-cam.y,placeKait(SHORE.y))}); return E; })(friendPlaceEnts);
/* the Derby's bunting, on three poles of its own (the strings are 24-festivals.js's: BUNT_AT's a, b, c are their tops) */
const POLES=[[266,416,'a'],[394,398,'b'],[505,362,'c']];
function drawPole(x,y,top){ if(hlDrawing) return; b.save(); b.fillStyle='rgba(110,74,40,.35)'; b.beginPath(); b.ellipse(x,y,6.5,2.4,0,0,TAU); b.fill(); const g=b.createLinearGradient(x-2.4,0,x+2.4,0); g.addColorStop(0,'#e0b67a'); g.addColorStop(0.45,'#c0905a'); g.addColorStop(1,'#7c5230'); b.fillStyle=g; b.strokeStyle='#3a2414'; b.lineWidth=1; b.lineJoin='round'; b.beginPath(); b.moveTo(x-2.1,y+0.6); b.lineTo(x-1.7,top-4); b.lineTo(x+1.7,top-4); b.lineTo(x+2.1,y+0.6); b.closePath(); b.fill(); b.stroke(); b.beginPath(); b.arc(x,top-6,2.7,0,TAU); b.fillStyle='#dfae4c'; b.fill(); b.stroke();
  b.fillStyle='#efdcae'; b.beginPath(); b.ellipse(x,y+0.8,5,1.8,0,Math.PI,TAU); b.fill(); b.restore(); }
friendPlaceEnts=(was=>function(cam){ const E=was(cam); if(G.area==='beach'&&festHere()) POLES.forEach(([x,y,n])=>E.push({y,sh:c=>{ c.fillStyle='#000'; c.globalAlpha*=0.8; c.beginPath(); c.ellipse(x-cam.x+8,y-cam.y+1,10,2,0.12,0,TAU); c.fill(); },f:()=>drawPole(x-cam.x,y-cam.y,BUNT_AT[n][1]-cam.y)})); return E; })(friendPlaceEnts);
placeSolid=(was=>function(x,y,alone){ return G.area==='beach'&&festHere()&&POLES.some(([X,Y])=>Math.abs(x-X)<5&&Math.abs(y-Y)<4)||was(x,y,alone); })(placeSolid);
lightsHere=(was=>function(area){ const L=was(area); if(area==='beach'&&festHere()) L.push(...buntLights('beach')); return L; })(lightsHere);
