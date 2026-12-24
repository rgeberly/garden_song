/* ================================================================
   FESTIVALS
   Holiday (the last day of each season's week) is a festival in town: bunting over the
   plaza, a booth (FEST_BOOTH) open FEST_OPEN to FEST_CLOSE, and a contest. Kaitlyn enters
   once; the host judges her entry against three townsfolk (their scores are rolled once
   for the day) and hands out prizes (FEST_PRIZES). G.fest (save key fs) keeps each
   placing by festival and year ('harvest1': {place, entry}), for ribbons later.
   FESTIVALS is all the wording and who takes part: the townsfolk are expected to change.
     entries(): what she could enter now ({type, key, name}); score(e): how good it is
     rhythm: the entry is a song played in the rhythm game (score from accuracy)
   ================================================================ */
const FEST_BOOTH={x:470,y:330}, FEST_OPEN=9*60, FEST_CLOSE=18*60;
const FEST_PRIZES=[500,250,120,40];                     /* 1st, 2nd, 3rd, and for taking part */
const FLOWERS=['daisy','violet','snowdrop','mtnlily','edelweiss','gentian','frostrose'];
const bagGoods=keys=>keys.filter(k=>GOODS[k]&&(G.goods[k]||0)>0).map(k=>({type:'good',key:k,name:GOODS[k].name}));
const bagCrops=keys=>keys.filter(k=>SPECIES[k]&&(G.crops[k]||0)>0).map(k=>({type:'crop',key:k,name:SPECIES[k].name}));
const FESTIVALS={
  spring:{id:'blossom',name:"Blossom Festival",contest:"Flower Show",host:"Ginger",icon:'#f6a8c8',
    intro:["Welcome to the Blossom Festival!","Enter your loveliest flower in the Flower Show. Wildflowers, summit blooms, anything that's blooming!"],
    none:"You'll need a flower to enter: wildflowers from the mountain, a summit bloom, or a sunflower from your garden.",
    entries:()=>bagGoods(FLOWERS).concat(bagCrops(['sunflower'])),
    score:e=>e.type==='crop'?SPECIES[e.key].value*1.1:GOODS[e.key].value*(GOODS[e.key].rare?1.2:1),
    rivals:[["Scooter","a fistful of dandelions he swears are a rare breed",8,14],["Lil","a pot of marigolds",13,22],["Gerald","his prize tulips",18,30]]},
  summer:{id:'derby',name:"Fishing Derby",contest:"Fishing Derby",host:"Cap'n",icon:'#7ab8ff',
    intro:["Ahoy! Welcome to the Fishing Derby!","Biggest, finest fish wins. Show me what you've caught. I'll judge it up close. Very close."],
    none:"You'll need a fish to enter. Try the pond up the mountain trail.",
    entries:()=>bagGoods(Object.keys(GOODS).filter(k=>GOODS[k].kind==='fish')),
    score:e=>GOODS[e.key].value,
    rivals:[["Scooter","a very proud minnow",6,12],["Sister Colette","a black-finned catfish",22,38],["Gerald","a speckled trout",34,52]]},
  fall:{id:'harvest',name:"Harvest Fair",contest:"Harvest Fair",host:"Chason",icon:'#e8702a',
    intro:["Welcome to the Harvest Fair!","Bring your finest crop for the judging. I'm partial to a big pumpkin. Great for pie. Great for curls."],
    none:"You'll need a crop from your garden to enter.",
    entries:()=>bagCrops(Object.keys(SPECIES)),
    score:e=>SPECIES[e.key].value*(e.key==='pumpkin'?1.5:1)*(SPECIES[e.key].best==='fall'?1.15:1),
    rivals:[["Scooter","a lumpy potato",18,36],["Phil","a basket of chanterelles",42,70],["Gerald","a giant turnip",55,88]]},
  /* (winter's is Christmas: 86-christmas.js, no booth and no contest; the recital it was, below, is the Eve's playing at the church) */
  winter:{id:'recital',name:"Christmas Day",contest:"Christmas Day",host:"Ginger",icon:'#e04a3a',rhythm:true,xmas:true,flags:['#d8403a','#ffffff','#3f8a4a','#f0c44a'],
    intro:["Welcome to the Winter Recital!","Play us a song on your flute. Any song you know!"],
    none:"You'll need to know a song to play.",
    entries:()=>practiceSongs().map(s=>({type:'song',key:s.key,name:s.name,kind:s.kind})),
    score:e=>Math.round((e.acc||0)*100)+(e.kind==='Song'?8:e.kind==='Pep Rally'?4:0),
    rivals:[["Cap'n","a sea shanty, all nine verses",42,64],["Scooter","a dobro blues, sung like he means it",58,82],["Phil","a nocturne on the old piano",70,90]]}};

const festYear=day=>Math.floor((day-1)/(DAYS_PER_SEASON*SEASONS.length))+1;
const festOn=(day=G.day)=>weekdayOf(day)==='Holiday';
const festNow=()=>festOn()?FESTIVALS[season()]:null;
const festKey=()=>festNow().id+festYear(G.day);
const festState=()=>G.fest||(G.fest={});
const festEntered=()=>!!festState()[festKey()];
const festOpen=()=>G.clock>=FEST_OPEN&&G.clock<FEST_CLOSE;
/* the festival on a day (the menu's calendar, the morning news) */
const festOf=day=>festOn(day)?FESTIVALS[seasonOf(day)]:null;
/* the booth's up (not at Christmas); the bunting's up (Christmas Eve too) */
const festBooth=()=>{ const F=festNow(); return F&&!F.xmas?F:null; }, festBunting=()=>festNow()||(season()==='winter'&&weekdayOf(G.day+1)==='Holiday'?FESTIVALS.winter:null);
const nearBooth=(f=1)=>G.area==='town'&&!!festBooth()&&Math.hypot(G.player.x-FEST_BOOTH.x,G.player.y-FEST_BOOTH.y-12)<30*f;
const boothSolid=(x,y)=>G.area==='town'&&!!festBooth()&&Math.abs(x-FEST_BOOTH.x)<24&&y>FEST_BOOTH.y-8&&y<FEST_BOOTH.y+4;

/* the morning's news: a festival today, or tomorrow */
function festMorning(){
  const f=festOf(G.day), t=festOf(G.day+1);
  return f?"It's the "+f.name+" in town today!":t?"Tomorrow is the "+t.name+" in town.":"";
}
/* the townsfolk's scores, the same all day */
function rivalScores(F){
  let s=G.day*9301+49297; const rr=()=>{ s=(s*16807)%2147483647; return s/2147483647; };
  return F.rivals.map(([who,entry,lo,hi])=>({who,entry,score:Math.round(lo+rr()*(hi-lo))}));
}

/* at the booth */
function boothTalk(){
  const F=festNow(), host=personNamed(F.host), line=t=>({say:'npc',who:host,text:t});
  if(festEntered()){ const P=festState()[festKey()];
    playStory([line(P.place===1?"Our champion! Congratulations again, Kaitlyn.":"Thanks for taking part this year, Kaitlyn! There's always next year.")]); return; }
  if(!festOpen()){ playStory([line(G.clock<FEST_OPEN?"We're still setting up! The "+F.contest+" opens at 9 AM.":"That's all for this year's "+F.name+". See you next year!")]); return; }
  const E=F.entries();
  if(!E.length){ playStory(F.intro.map(line).concat([line(F.none)])); return; }
  playStory(F.intro.map(line).concat([{run:()=>{ G.scene='world'; ask={idx:0,top:0,kind:'fest'}; G.scene='ask'; }}]));
}
const festChoices=()=>festNow().entries().map(e=>({id:'enter',name:e.name,e})).concat([{id:'no',name:"Not now"}]);
/* her entry: in it goes (a thing from the bag is given over), then the judging */
function festEnter(e){
  const F=festNow();
  if(F.rhythm){                                          /* the recital: play the song */
    startRhythm(null,{practice:true,free:true,notes:0,name:e.name,mp:0,song:e.key,cb:(acc,combo)=>{
      G.scene='world'; recordSong(e.key,acc,combo); e.acc=acc; festJudge(F,e,"playing "+e.name); }});
    return; }
  if(e.type==='crop'){ G.crops[e.key]--; if(G.crops[e.key]<=0) delete G.crops[e.key]; }
  else { G.goods[e.key]--; if(G.goods[e.key]<=0) delete G.goods[e.key]; }
  festJudge(F,e,"her "+e.name);
}
function festJudge(F,e,what){
  const me={who:"Kaitlyn",entry:what,score:F.score(e),me:true};
  const L=rivalScores(F).concat([me]).sort((a,b)=>b.score-a.score||(a.me?-1:1));   /* (a tie goes her way) */
  const place=L.indexOf(me)+1, prize=FEST_PRIZES[Math.min(place,4)-1];
  festState()[festKey()]={place,entry:e.name};
  const host=personNamed(F.host), line=t=>({say:'npc',who:host,text:t}), nm=x=>x.me?"Kaitlyn, "+(F.rhythm?x.entry:"with "+x.entry):x.who+", with "+x.entry;
  const steps=[line("Thank you, everyone! The judges have decided.")];
  steps.push(line("In third place... "+nm(L[2])+"!"));
  steps.push(line("Second place goes to "+nm(L[1])+"!"));
  steps.push(line("And the winner of this year's "+F.contest+" is... "+nm(L[0])+"!"));
  if(place>3) steps.push(line("Thank you for entering, Kaitlyn! Here's a little something for taking part."));
  steps.push({say:'kaitlyn',face:place===1?'kaitlyn-big-smile':place===2?'kaitlyn-grin':'kaitlyn-warm-smile',
    text:place===1?"I won?! Oh, wow!":place===2?"Second place! Not bad at all.":place===3?"Third! I'll take it.":"Next year, for sure."});
  steps.push({run:()=>{ G.coins+=prize; sfxAt(place===1?'festival_win':'festival_place');
    say((place===1?"1st place":place===2?"2nd place":place===3?"3rd place":"Thanks for entering")+" at the "+F.name+"! +"+prize+"c"); autoSave(); }});
  G.scene='world'; playStory(steps);
}

/* ---------- how a festival day looks: bunting over the plaza, lanterns after dark, the booth ---------- */
/* Tied to what's painted there (the user, Dec 24: it had floated since the village was repainted): the Bistro's awning (its top right corner),
   the Chumgrinder's roof (its top left), and the two lamp posts southeast and southwest of the fountain, under their lanterns; measured on the
   paintings, the same all four seasons. Each string: its two ends, how far it sags, and where it hangs front to back, so the tree and anyone
   nearer are in front of it (null: over everything). Town px. */
const BUNT_AT={bistro:[200.5,212],chum:[468,204.5],sw:[174.5,436],se:[545,449]};
const BUNTING=[['bistro','chum',21,290],['bistro','sw',12,null],['chum','se',14,null],['sw','se',22,519.5]];
const FLAG_COLS=['#c2483c','#dfae4c','#5c8db4','#7d9a4e','#d58c9c','#efe4cc'];
/* its pictures, made once: little cloth pennants with a hem and a fold, outlined as the paintings' things are, a bulb, and each string's rope */
const BUNT_K=6, BUNT_PIC={};
function buntCloth(col,v){ const key=col+v; if(BUNT_PIC[key]) return BUNT_PIC[key]; const c=document.createElement('canvas'); c.width=16*BUNT_K; c.height=18*BUNT_K; const g=c.getContext('2d'); g.scale(BUNT_K,BUNT_K); g.translate(8,2.5); g.lineJoin='round'; g.lineCap='round';
  const tip=[0.5,-0.7,1.1][v], P=()=>{ g.beginPath(); g.moveTo(-5,0); g.quadraticCurveTo(0,0.8,5,0); g.quadraticCurveTo(3.1+tip*0.4,6.2,tip,12.4); g.quadraticCurveTo(-3.3+tip*0.4,6.4,-5,0); g.closePath(); };
  P(); g.fillStyle=col; g.fill(); g.save(); g.clip();
  g.fillStyle='rgba(116,88,50,.13)'; g.fillRect(-8,-2,16,18); const s=g.createLinearGradient(-5,0,5,3); s.addColorStop(0,'rgba(255,246,220,.34)'); s.addColorStop(0.45,'rgba(255,246,220,0)'); s.addColorStop(1,'rgba(52,30,40,.34)'); g.fillStyle=s; g.fillRect(-8,-2,16,18);
  g.fillStyle='rgba(52,30,30,.2)'; g.beginPath(); g.moveTo(0.6+v*0.8,1); g.quadraticCurveTo(2.2,6,tip,12); g.quadraticCurveTo(0.4,6,-0.6+v*0.8,1); g.closePath(); g.fill();
  g.strokeStyle='rgba(255,248,226,.55)'; g.lineWidth=0.5; g.setLineDash([0.9,0.8]); g.beginPath(); g.moveTo(-4.2,1.9); g.quadraticCurveTo(0,2.7,4.2,1.9); g.stroke(); g.setLineDash([]); g.restore();
  P(); g.strokeStyle='#3b2a20'; g.lineWidth=0.85; g.stroke(); return BUNT_PIC[key]=c; }
function buntBulb(){ if(BUNT_PIC.bulb) return BUNT_PIC.bulb; const c=document.createElement('canvas'); c.width=8*BUNT_K; c.height=9*BUNT_K; const g=c.getContext('2d'); g.scale(BUNT_K,BUNT_K); g.translate(4,1);
  g.fillStyle='#4a3626'; g.fillRect(-0.9,0,1.8,1.9); g.beginPath(); g.ellipse(0,4,1.9,2.4,0,0,TAU); g.fillStyle='#f6d88a'; g.fill(); g.strokeStyle='#3b2a20'; g.lineWidth=0.7; g.stroke(); g.fillStyle='rgba(255,255,240,.85)'; g.beginPath(); g.ellipse(-0.6,3.2,0.5,0.8,0,0,TAU); g.fill(); return BUNT_PIC.bulb=c; }
/* a string laid out: its rope's picture, and where each pennant or bulb hangs, how it leans */
const BUNT_STR=[];
function buntString(i){ if(BUNT_STR[i]) return BUNT_STR[i]; const [an,zn,sag]=BUNTING[i], a=BUNT_AT[an], z=BUNT_AT[zn], at=t=>[a[0]+(z[0]-a[0])*t,a[1]+(z[1]-a[1])*t+4*sag*t*(1-t)];
  const pts=[]; for(let j=0;j<=60;j++) pts.push(at(j/60)); const x0=Math.min(...pts.map(p=>p[0]))-5, y0=Math.min(...pts.map(p=>p[1]))-5, w=Math.max(...pts.map(p=>p[0]))-x0+5, h=Math.max(...pts.map(p=>p[1]))-y0+5, k=4;
  const c=document.createElement('canvas'); c.width=Math.ceil(w*k); c.height=Math.ceil(h*k); const g=c.getContext('2d'); g.scale(k,k); g.translate(-x0,-y0); g.lineJoin=g.lineCap='round';
  const rope=()=>{ g.beginPath(); pts.forEach((p,j)=>j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])); }; rope(); g.strokeStyle='#3b2a20'; g.lineWidth=1.5; g.stroke(); rope(); g.strokeStyle='#b99a6a'; g.lineWidth=0.7; g.stroke();
  for(const [n,p] of [[an,a],[zn,z]]){ const r=n==='bistro'||n==='chum'?1.5:2.6; for(let j=-1;j<=1;j++){ g.beginPath(); g.moveTo(p[0]-r,p[1]+j*0.95+0.4); g.lineTo(p[0]+r,p[1]+j*0.95-0.4); g.strokeStyle='#3b2a20'; g.lineWidth=1.3; g.stroke(); g.strokeStyle='#b99a6a'; g.lineWidth=0.55; g.stroke(); } }       /* (its knot: a few turns round the post) */
  let len=0; const L=[0]; for(let j=1;j<pts.length;j++) L.push(len+=Math.hypot(pts[j][0]-pts[j-1][0],pts[j][1]-pts[j-1][1])); const n=Math.max(3,Math.round(len/13.5)), H=[];
  for(let q=1;q<n;q++){ const d=len*q/n; if((zn==='sw'||zn==='se')&&an!=='sw'&&len-d<24) break; let j=1;      /* (none right over the lantern) */ while(L[j]<d) j++; const t=(j-1+(d-L[j-1])/(L[j]-L[j-1]))/60, [x,y]=at(t), [u,v]=at(Math.min(1,t+0.01)), [u0,v0]=at(Math.max(0,t-0.01)); let r=Math.atan2(v-v0,u-u0); if(r>Math.PI/2) r-=Math.PI; if(r<-Math.PI/2) r+=Math.PI; H.push([x,y,clamp(r,-0.95,0.95),q%4===0?1:0]); }
  return BUNT_STR[i]={c,x0,y0,w:c.width/k,h:c.height/k,H}; }
function drawBuntString(i,cam){ if(hlDrawing) return; const S=buntString(i), FC=festBunting().flags||FLAG_COLS, T=b.getTransform(), l=T.a*(S.x0-cam.x-8)+T.e, t=T.d*(S.y0-cam.y)+T.f;
  if(l>b.canvas.width||t>b.canvas.height||l+T.a*(S.w+16)<0||t+T.d*(S.h+16)<0) return;                                    /* (out of view) */
  b.save(); b.translate(-cam.x,-cam.y); b.imageSmoothingEnabled=true; b.drawImage(S.c,S.x0,S.y0,S.w,S.h); let f=0;
  S.H.forEach(([x,y,r,bulb],j)=>{ b.save(); b.translate(x,y); if(bulb) b.drawImage(buntBulb(),-4,-1,8,9); else { b.rotate(r+Math.sin(G.t/900+j*0.8+i*2)*0.055); b.drawImage(buntCloth(FC[(f+i)%FC.length],(j+i)%3),-8,-2.5,16,18); f++; } b.restore();
  });
  b.restore(); }
/* (its bulbs, lit after dark: lights of the village's, 27-lights.js, added in 86-christmas.js's lightsHere) */
let BUNT_LIT=null; const buntLights=()=>BUNT_LIT||(BUNT_LIT=BUNTING.flatMap((q,i)=>buntString(i).H.filter(h=>h[3]).map(h=>({x:h[0],y:h[1]+3.5,r:12,col:'#ffd080',a:0.85,core:0.9}))));
/* (those that hang behind or before someone are drawn in step with everyone; the rest over them) */
friendPlaceEnts=(was=>function(cam){ const E=was(cam); if(G.area==='town'&&festBunting()) BUNTING.forEach((q,i)=>{ if(q[3]!==null) E.push({y:q[3],f:()=>drawBuntString(i,cam)}); }); return E; })(friendPlaceEnts);
function drawFestDecor(cam){ if(G.area==='town'&&festBunting()) BUNTING.forEach((q,i)=>{ if(q[3]===null) drawBuntString(i,cam); }); }
function drawBooth(c,x,y,t){
  const F=festNow(), s=placeKait(FEST_BOOTH.y);
  c.save(); c.translate(x,y); c.scale(s,s);
  c.fillStyle='rgba(20,14,6,.3)'; c.beginPath(); c.ellipse(0,1,30,6,0,0,TAU); c.fill();
  c.fillStyle='#6b4524'; c.fillRect(-26,-46,3,46); c.fillRect(23,-46,3,46);             /* poles */
  c.fillStyle='#a8743e'; c.fillRect(-28,-16,56,16); c.fillStyle='#8a5a30'; c.fillRect(-28,-16,56,3);   /* counter */
  for(let i=0;i<7;i++){ c.fillStyle=i%2?'#ffffff':F.icon; c.beginPath();                    /* striped canopy */
    c.moveTo(-30+i*60/7,-46); c.lineTo(-30+(i+1)*60/7,-46); c.lineTo(-30+(i+1)*60/7,-40); c.quadraticCurveTo(-30+(i+0.5)*60/7,-35,-30+i*60/7,-40); c.closePath(); c.fill(); }
  c.fillStyle='#f4ecd8'; c.fillRect(-14,-31,28,10); c.fillStyle=F.icon; c.fillRect(-12,-29,24,6);   /* the sign */
  /* a prize ribbon pinned to the counter */
  c.fillStyle='#3a6ad8'; c.beginPath(); c.arc(0,-9,4,0,TAU); c.fill(); c.fillRect(-3,-7,2.5,6); c.fillRect(0.5,-7,2.5,6);
  c.fillStyle='#ffe08a'; c.beginPath(); c.arc(0,-9,1.6,0,TAU); c.fill();
  c.restore();
  if(!festEntered()&&festOpen()) newsMark(c,x,y-62*s,s,nearK(FEST_BOOTH.x,FEST_BOOTH.y));          /* come and enter (23-requests.js) */
}
/* a little flag for the calendar */
function festFlag(c,x,y,r,col){
  c.save(); c.translate(x,y); c.strokeStyle='#e8e0d0'; c.lineWidth=r*0.18; c.beginPath(); c.moveTo(-r*0.5,r); c.lineTo(-r*0.5,-r); c.stroke();
  c.fillStyle=col; c.beginPath(); c.moveTo(-r*0.45,-r); c.lineTo(r*0.9,-r*0.55); c.lineTo(-r*0.45,-r*0.1); c.closePath(); c.fill(); c.restore();
}
/* the entry window (drawn by drawAsk) */
function drawFestAsk(V){
  const F=festNow();
  TS(F.contest,LW/2,ASK.y+32,28,WIN_TXT.title,'center',true);
  TS(F.rhythm?"Pick a song to play for the town.":"Pick your entry. It goes to the judges!",LW/2,ASK.y+56,16,WIN_TXT.body,'center');
  TS("1st: "+FEST_PRIZES[0]+"c  ·  2nd: "+FEST_PRIZES[1]+"c  ·  3rd: "+FEST_PRIZES[2]+"c",LW/2,ASK.y+75,14,WIN_TXT.note,'center');
  askEach(V,(c,j)=>{ const y=ASK.y+ASK.top+(j-ASKF)*askRow()+20;
    if(c.id!=='enter'){ TS(c.name,LW/2+12,y+9,22,WIN_TXT.title,'center',true); return; }
    const e=c.e, n=e.type==='crop'?G.crops[e.key]:e.type==='good'?G.goods[e.key]:null;
    TS(e.name,ASK.x+46,y+2,fitSize(e.name,20,ASK.w-90,true),WIN_TXT.title,'left',true);
    TS(n!=null?"x"+n:e.kind||"",ASK.x+46,y+19,14,WIN_TXT.mp,'left'); });
}
