/* ================================================================
   FESTIVALS: which there are, their days, bunting and the calendar's flag
   Holiday (the last day of each season) is a festival: spring's and fall's in town, summer's on the
   beach. What happens at them (the booth, the contests, everyone about them) is 97-festivals.js;
   winter's is Christmas (86-christmas.js). G.fest (save key fs) keeps each by festival and year
   ('harvest1': {place, ...}).
   ================================================================ */
const FEST_BOOTH={x:470,y:330}, FEST_OPEN=9*60, FEST_CLOSE=18*60;
const FESTIVALS={
  spring:{id:'blossom',name:"Blossom Festival",contest:"Flower Show",host:"Ginger",icon:'#f6a8c8'},
  summer:{id:'derby',name:"Fishing Derby",contest:"Fishing Derby",host:"Cap'n",icon:'#7ab8ff'},
  fall:{id:'harvest',name:"Harvest Fair",contest:"Harvest Fair",host:"Chason",icon:'#e8702a'},
  /* (no booth and no contests) */
  winter:{id:'recital',name:"Christmas Day",contest:"Christmas Day",host:"Ginger",icon:'#e04a3a',xmas:true,flags:['#d8403a','#ffffff','#3f8a4a','#f0c44a']}};

const festYear=day=>Math.floor((day-1)/(DAYS_PER_SEASON*SEASONS.length))+1;
const festOn=(day=G.day)=>weekdayOf(day)==='Holiday';
const festNow=()=>festOn()?FESTIVALS[season()]:null;
const festKey=()=>festNow().id+festYear(G.day);
const festState=()=>G.fest||(G.fest={});
const festOpen=()=>G.clock>=FEST_OPEN&&G.clock<FEST_CLOSE;
/* the festival on a day (the menu's calendar, the morning news) */
const festOf=day=>festOn(day)?FESTIVALS[seasonOf(day)]:null;
/* the booth's up (not at Christmas); the bunting's up (Christmas Eve too) */
const festBooth=()=>{ const F=festNow(); return F&&!F.xmas?F:null; }, festBunting=()=>festNow()||(season()==='winter'&&weekdayOf(G.day+1)==='Holiday'?FESTIVALS.winter:null);
const nearBooth=(f=1)=>festHere()&&Math.abs(G.player.x-FEST_BOOTH.x)<36*f&&G.player.y+9>FEST_BOOTH.y-2&&G.player.y+9<FEST_BOOTH.y+42*f;      /* (97-festivals.js: where it is, and its counter's walls) */
const boothSolid=()=>false;                             /* (its counter: stallSolid in 97-festivals.js) */

/* the morning's news: a festival today, or tomorrow */
function festMorning(){
  const f=festOf(G.day), t=festOf(G.day+1);
  const at=F=>F.id==='derby'?" at the beach":" in town"; return f?"It's the "+f.name+at(f)+" today!":t?"Tomorrow is the "+t.name+at(t)+".":"";
}
/* at the booth, and how it looks: 97-festivals.js */
let boothTalk=()=>{}, drawBooth=()=>{};

/* ---------- how a festival day looks: bunting over the plaza, lanterns after dark, the booth ---------- */
/* Tied to what's painted there (the user, Dec 24: it had floated since the village was repainted): the Bistro's awning (its top right corner),
   the Chumgrinder's roof (its top left), and the two lamp posts southeast and southwest of the fountain, under their lanterns; measured on the
   paintings, the same all four seasons. Each string: its two ends, how far it sags, and where it hangs front to back, so the tree and anyone
   nearer are in front of it (null: over everything). Town px. */
const BUNT_AT={bistro:[200.5,212],chum:[468,204.5],sw:[174.5,436],se:[545,449],a:[266,299],b:[394,281],c:[505,244]};      /* (a, b, c: the tops of the Derby's own poles on the beach, 97-festivals.js) */
const BUNTING=[['bistro','chum',21,290],['bistro','sw',12,null],['chum','se',14,null],['sw','se',22,519.5],['a','b',12,407,'beach'],['b','c',8,380,'beach']], buntOf=(a,over)=>BUNTING.map((q,i)=>i).filter(i=>(BUNTING[i][4]||'town')===a&&(over===undefined||(BUNTING[i][3]===null)===over));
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
  for(const [n,p] of [[an,a],[zn,z]]){ const r=n==='bistro'||n==='chum'?1.5:n.length===1?1.9:2.6; for(let j=-1;j<=1;j++){ g.beginPath(); g.moveTo(p[0]-r,p[1]+j*0.95+0.4); g.lineTo(p[0]+r,p[1]+j*0.95-0.4); g.strokeStyle='#3b2a20'; g.lineWidth=1.3; g.stroke(); g.strokeStyle='#b99a6a'; g.lineWidth=0.55; g.stroke(); } }       /* (its knot: a few turns round the post) */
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
const BUNT_LIT={}, buntLights=(a='town')=>BUNT_LIT[a]||(BUNT_LIT[a]=buntOf(a).flatMap(i=>buntString(i).H.filter(h=>h[3]).map(h=>({x:h[0],y:h[1]+3.5,r:12,col:'#ffd080',a:0.85,core:0.9}))));
/* (those that hang behind or before someone are drawn in step with everyone; the rest over them) */
friendPlaceEnts=(was=>function(cam){ const E=was(cam); if(festBunting()&&(G.area==='town'||festHere())) buntOf(G.area,false).forEach(i=>E.push({y:BUNTING[i][3],f:()=>drawBuntString(i,cam)})); return E; })(friendPlaceEnts);
function drawFestDecor(cam){ if(festBunting()&&G.area==='town') buntOf('town',true).forEach(i=>drawBuntString(i,cam)); }
/* a little flag for the calendar */
function festFlag(c,x,y,r,col){
  c.save(); c.translate(x,y); c.strokeStyle='#e8e0d0'; c.lineWidth=r*0.18; c.beginPath(); c.moveTo(-r*0.5,r); c.lineTo(-r*0.5,-r); c.stroke();
  c.fillStyle=col; c.beginPath(); c.moveTo(-r*0.45,-r); c.lineTo(r*0.9,-r*0.55); c.lineTo(-r*0.45,-r*0.1); c.closePath(); c.fill(); c.restore();
}
