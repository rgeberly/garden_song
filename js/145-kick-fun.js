/* ================================================================
   JUST FOR FUN, WITH A KICK (Dec 31, 2026, the user's)
   Gerald's drums (his house on Mount Smoky): kicked, they sound; which one by where her boot lands (drumAt, the place's own px). He says something the
   first time, if he's in (DRUMW). Made up in code (DRUM), or a recording once a moment has one (drum_kick, drum_snare, drum_tom, drum_floor, drum_hat,
   drum_crash: the sound effects editor).
   An old soccer ball at Bayside Park (BALL): kicked, it goes; walked into, it rolls on ahead of her; it bounces off what it meets, and in the bay it
   bobs about and washes back up. It's nobody's and does nothing. It stays where it was left (G.ball, save key 'bl').
   ================================================================ */
const DRUMW=[["Ha! That's a bass drum, all right. Most folks use the pedal.",'gerald-happy'],["Kick 'em all you want. I do.",'gerald-happy']];
const DRUM={
  thump(f0,f1,len,v){ if(!AC) return; const t=AC.currentTime, o=AC.createOscillator(), g=AC.createGain(); o.type='sine'; o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(f1,t+len*0.35); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(v,t+0.004); g.gain.exponentialRampToValueAtTime(0.0001,t+len); o.connect(g); g.connect(fxOut()); o.start(t); o.stop(t+len+0.02); },
  hiss(kind,freq,q,len,v){ if(!AC) return; const t=AC.currentTime, s=AC.createBufferSource(), f=AC.createBiquadFilter(), g=AC.createGain(); s.buffer=noiseBuf; s.loop=true; f.type=kind; f.frequency.value=freq; f.Q.value=q; g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(0.0001,t+len); s.connect(f); f.connect(g); g.connect(fxOut()); s.start(t,Math.random()*0.3); s.stop(t+len+0.02); },
  drum_kick(){ DRUM.thump(150,46,0.34,0.75); DRUM.hiss('lowpass',900,0.5,0.03,0.18); },
  drum_snare(){ DRUM.thump(235,170,0.12,0.3); DRUM.hiss('bandpass',2300,0.6,0.19,0.34); DRUM.hiss('highpass',5200,0.4,0.11,0.12); },
  drum_tom(hi){ DRUM.thump(hi?250:205,hi?160:125,0.36,0.5); DRUM.hiss('bandpass',1200,0.8,0.03,0.12); },
  drum_floor(){ DRUM.thump(140,82,0.5,0.6); DRUM.hiss('bandpass',800,0.8,0.035,0.12); },
  drum_hat(){ DRUM.hiss('highpass',7600,0.8,0.075,0.2); DRUM.hiss('bandpass',9800,3,0.05,0.12); },
  drum_crash(){ DRUM.hiss('highpass',4300,0.5,1.5,0.17); DRUM.hiss('bandpass',7200,1.4,0.9,0.1); DRUM.hiss('bandpass',3300,2.5,0.35,0.07); }
};
const DRUM_AT={x:441,y:386,rx:66,ry:52};
const drumAt=(x,y)=>x<411?y<384?'drum_crash':'drum_hat':x>464?y<366?'drum_crash':'drum_floor':y<378?'drum_tom':x<428?'drum_snare':'drum_kick';
let drumN=0;
KICKABLE.push({near:(x,y,r)=>G.area==='cabin'&&!G.indoors&&((x-DRUM_AT.x)/(DRUM_AT.rx+r*0.5))**2+((y-DRUM_AT.y)/(DRUM_AT.ry+r*0.5))**2<1?{x:DRUM_AT.x,y:DRUM_AT.y,hx:x,hy:y}:null,
  hit(q){ const d=drumAt(q.hx,q.hy); if(!(sfxAt(d)>0)) DRUM[d](q.hx>440); drumN++;
    const him=placePeople(curPlace()).find(o=>o.name==='Gerald'), S=G.story.once||(G.story.once={}); if(!him||S.drums>=DRUMW.length||drumN<3) return; const L=DRUMW[S.drums||0]; S.drums=(S.drums||0)+1; drumN=-6;
    setTimeout(()=>{ if(G.scene==='world'&&G.area==='cabin'&&!story&&!FT) playStory([{say:'npc',who:him,text:L[0],face:L[1]}]); },650); }});
/* ---------- Chason's punching bag (upstairs at Big Bro's), and the can pile in the slough's shack (Dec 31, afternoon) ---------- */
const canClatter=()=>{ for(let i=0;i<9;i++) setTimeout(()=>{ const f=rnd(900,2300); DRUM.thump(f,f*0.8,rnd(0.05,0.12),rnd(0.03,0.08)); DRUM.hiss('bandpass',f*2.2,3,0.05,rnd(0.05,0.12)); },i*rnd(38,70)+(i>6?160:0)); };

KICKABLE.push({near:(x,y,r)=>G.area==='chasonup'&&!G.indoors&&Math.abs(x-150)<26+r*0.6&&Math.abs(y-404)<34+r*0.4?{x:150,y:360}:null, hit(){ sfxAt('kick_bag'); }});
KICKABLE.push({near:(x,y,r)=>G.area==='shack'&&!G.indoors&&((x-205)/(66+r*0.5))**2+((y-242)/(40+r*0.5))**2<1?{x:214,y:250}:null, hit(){ if(!(sfxAt('kick_cans')>0)) canClatter(); }});
/* ---------- the thin bit of wall in the catacombs' gallery (93-catacombs.js) ---------- */
KICKABLE.push({near:(x,y,r)=>G.area==='gallery'&&!G.indoors&&!CAT.on&&!catS().wall&&Math.abs(x-479)<34+r*0.4&&y<274+r*0.3&&y>190?{x:479,y:226}:null, hit:()=>catWallKick()});
/* ---------- the ball ---------- */
const BALL_AT=POT_LIST.find(q=>q.kind==='ball')||{x:780,y:575}, BALL={area:'bayside',at:[BALL_AT.x,BALL_AT.y],r:4.3,k:0.25,slow:480,vx:0,vy:0,z:0,vz:0,a:0,wet:0,land:null,hit:0};
/* the bay, up to its sand (the park's px) */
const BAY_WATER=[[-20,-20],[325,-20],[300,82],[262,100],[215,140],[262,166],[318,192],[368,200],[410,226],[430,262],[441,308],[432,372],[418,402],[384,440],[330,488],[262,534],[176,575],[96,602],[-20,540]];
const inBay=(x,y)=>{ let on=false; for(let i=0,P=BAY_WATER,j=P.length-1;i<P.length;j=i++){ const [a,c]=P[i],[d,e]=P[j]; if((c>y)!==(e>y)&&x<(d-a)*(y-c)/(e-c)+a) on=!on; } return on; };
const ballHere=()=>G.area===BALL.area&&!G.indoors&&!openingOn()&&!endingOn()&&!(typeof DATE!=='undefined'&&DATE&&DATE.on);
const ballAt=()=>G.ball||(G.ball={x:BALL.at[0],y:BALL.at[1]});
/* (down on the sand her own walls stop short of the water: there only its rocks stop a ball) */
const BAY_ROCKS=[[441,452,25,11],[456,470,14,8],[368,566,50,17],[335,181,34,12]];
const ballSolid=(x,y)=>x<8||y<8||x>1236||y>692||(inBay(x,y)||onBaySand(x,y)||inBay(x-28,y-18)||inBay(x-28,y+10)?BAY_ROCKS.some(([a,c,r,s])=>((x-a)/r)**2+((y-c)/s)**2<1):placeSolid(x,y,true));
KICKABLE.push({near(x,y,r){ if(!ballHere()||BALL.z>16) return null; const q=ballAt(); return Math.hypot(q.x-x,(q.y-y)*1.2)<r+8?q:null; },
  hit(q,vx,vy){ const w=rnd(-0.12,0.12), run=KK.on&&KK.on.run>0.3?1.25:1; BALL.vx=(vx-vy*w)*BALL.k*run*rnd(0.9,1.1); BALL.vy=(vy+vx*w)*BALL.k*run*rnd(0.9,1.1)*0.8; BALL.vz=rnd(0.09,0.15)*run; BALL.wet=0; if(!(sfxAt('ball_kick')>0)) sfxAt('map_kick_hit'); }});
function ballTick(dt){ if(!ballHere()){ BALL.vx=BALL.vy=BALL.vz=BALL.z=0; if(BALL.wet&&G.ball&&BALL.land){ G.ball.x=BALL.land[0]; G.ball.y=BALL.land[1]; } BALL.wet=0; return; }
  const q=ballAt(), P=G.player, B_=BALL; dt=Math.min(dt,50);
  if(!Number.isFinite(q.x)||!Number.isFinite(q.y)){ q.x=B_.at[0]; q.y=B_.at[1]; }
  if(B_.wet){ B_.wet+=dt; q.x+=B_.vx*dt; q.y+=B_.vy*dt; const d=Math.exp(-dt/260); B_.vx*=d; B_.vy*=d; q.x=clamp(q.x,14,1230); q.y=clamp(q.y,14,686);
    if(B_.wet>1700&&B_.land){ const dx=B_.land[0]-q.x, dy=B_.land[1]-q.y, l=Math.hypot(dx,dy)||1, s=0.035*dt; if(l<=s+1){ q.x=B_.land[0]; q.y=B_.land[1]; B_.wet=0; B_.vx=B_.vy=0; } else { q.x+=dx/l*s; q.y+=dy/l*s; B_.a+=s/B_.r*0.4*Math.sign(dx||1); } } return; }
  /* (walked into, it goes on ahead of her) */
  const px=q.x-P.x, py=q.y-P.y-9; if(P.moving&&B_.z<8&&Math.hypot(px,py*1.3)<11&&!KK.on){ const [ux,uy]=kickVec(P.dir); if(px*ux+py*uy>-4){ const v=P.running?0.17:0.1; if(B_.vx*ux+B_.vy*uy<v*0.7){ B_.vx=ux*v+px*0.003; B_.vy=(uy*v+py*0.003)*0.85; if(G.t-B_.hit>160){ B_.hit=G.t; sfxAt('ball_roll'); } } } }
  if(B_.z>0||B_.vz>0){ B_.z+=B_.vz*dt; B_.vz-=0.00042*dt; if(B_.z<=0){ B_.z=0; if(B_.vz<-0.05){ if(G.t-B_.hit>90) sfxAt('ball_bounce',clamp(-B_.vz*5,0.15,1)); B_.vz*=-0.5; } else B_.vz=0; } }
  const sp=Math.hypot(B_.vx,B_.vy); if(sp<0.004&&!B_.z){ B_.vx=B_.vy=0; } else {
    const n=Math.max(1,Math.ceil(sp*dt/4)); for(let i=0;i<n;i++){ const sx=B_.vx*dt/n, sy=B_.vy*dt/n; let hit=false; if(ballSolid(q.x+sx,q.y)){ B_.vx*=-0.55; hit=true; } else q.x+=sx; if(ballSolid(q.x,q.y+sy)){ B_.vy*=-0.55; hit=true; } else q.y+=sy; if(hit){ if(sp>0.05&&G.t-B_.hit>120){ B_.hit=G.t; sfxAt('ball_bounce',clamp(sp*4,0.2,1)); } break; } if(!inBay(q.x,q.y)) B_.land=[q.x,q.y]; }
    B_.a+=B_.vx*dt/B_.r*0.55+(Math.abs(B_.vx)<0.02?B_.vy*dt/B_.r*0.4:0); const f=Math.exp(-dt/(B_.z>0?1500:B_.slow)); B_.vx*=f; B_.vy*=f; }
  if(B_.z<1&&inBay(q.x,q.y)&&!ballDeck(q.x,q.y)){ B_.wet=1; B_.z=0; B_.vz=0; poolSplash(q.x,q.y,0.4); }
  if(ballSolid(q.x,q.y)&&!B_.vx&&!B_.vy){ q.x=B_.at[0]; q.y=B_.at[1]; } }
/* (on the dock's planks: not in the water till it's over their edge) */
const ballDeck=(x,y)=>typeof onPlanks==='function'&&onPlanks(x,y);
kickTick=(was=>function(dt){ was(dt); ballTick(dt); })(kickTick);
function drawBall(cam){ const q=ballAt(), z=placeKait(q.y), r=BALL.r*z/0.8, x=q.x-cam.x, y=q.y-cam.y, bob=BALL.wet?Math.sin(G.t/380)*0.9:0, cut=shopCut('soccer ball'); b.save();
  if(BALL.wet){ b.globalAlpha=0.35; b.strokeStyle='#eaf6ff'; b.lineWidth=0.8; const k=(G.t%1500)/1500; b.beginPath(); b.ellipse(x,y,r*(1+k*1.4),r*(0.4+k*0.55),0,0,TAU); b.globalAlpha=0.4*(1-k); b.stroke(); }
  else { b.globalAlpha=0.32*(1-Math.min(0.6,BALL.z/60)); b.fillStyle='#161c10'; b.beginPath(); b.ellipse(x,y,r*0.95,r*0.36,0,0,TAU); b.fill(); }
  b.globalAlpha=1; if(BALL.wet){ b.beginPath(); b.rect(x-r*2,y-r*4,r*4,r*4.25); b.clip(); } b.translate(x,y-r*(BALL.wet?0.55:0.9)-BALL.z+bob); b.rotate(BALL.a); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; if(cut) b.drawImage(cut,-r,-r,r*2,r*2); else { b.fillStyle='#f4f2ea'; b.beginPath(); b.arc(0,0,r,0,TAU); b.fill(); } b.restore(); }
gateEnts=(was=>function(cam){ const L=was.apply(this,arguments); if(ballHere()){ const q=ballAt(); L.push({y:q.y,o:'ball',f:()=>drawBall(cam)}); } return L; })(gateEnts);
saveObj=(was=>function(){ const o=was.apply(this,arguments); if(G.ball){ const p=BALL.wet&&BALL.land||[G.ball.x,G.ball.y]; o.bl=p.map(Math.round); } return o; })(saveObj);
applySave=(was=>function(o){ const r=was.apply(this,arguments); G.ball=o&&Array.isArray(o.bl)&&o.bl.every(Number.isFinite)?{x:o.bl[0],y:o.bl[1]}:null; Object.assign(BALL,{vx:0,vy:0,z:0,vz:0,wet:0,land:null}); return r; })(applySave);
[SM('ball_kick',"Kicking on the map","The soccer ball","The old ball at Bayside Park, kicked.",[['kick_hit',0.55]]),
 SM('ball_bounce',"Kicking on the map","The ball bounces","Off the ground, a bench, a tree.",[['punch_strong',0.2]]),
 SM('ball_roll',"Kicking on the map","The ball, nudged","She walks into it and it rolls on ahead.",[['grass_step',0.4]]),
 SM('drum_kick',"Gerald's drums","The bass drum","Kicked.",[],{madeup:"a deep thump"}), SM('drum_snare',"Gerald's drums","The snare","Kicked.",[],{madeup:"a snare hit"}),
 SM('drum_tom',"Gerald's drums","The two small toms","Kicked, from behind.",[],{madeup:"a tom"}), SM('drum_floor',"Gerald's drums","The floor tom","Kicked.",[],{madeup:"a low tom"}),
 SM('drum_hat',"Gerald's drums","The hi-hat","Kicked.",[],{madeup:"a short tss"}), SM('drum_crash',"Gerald's drums","A crash cymbal","Kicked.",[],{madeup:"a long crash"})
].forEach(M=>{ SFX_MOMENTS.push(M); SFX_BY_ID[M.id]=M; });
[SM('kick_bag',"Kicking on the map","Chason's punching bag","Upstairs at Big Bro's, kicked.",[['punch_strong',0.55]]),
  SM('kick_cans',"Kicking on the map","The pile of cans","In the shack in Cypress Slough, kicked.",[],{madeup:"A clatter of cans, made up in code."})].forEach(M=>{ SFX_MOMENTS.push(M); SFX_BY_ID[M.id]=M; });
