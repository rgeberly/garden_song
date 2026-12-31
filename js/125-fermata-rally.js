/* ===== FERMATA (Dec 28, 2026, the user's) =====
   Kaitlyn's last Pep Rally, learned with the Muramatsu (it was the Grand Finale; its rhythm game and song are still that one's:
   PEP_SONGS' `song`). Once the song's over: she plays the four notes the ship's crew were always whistling (BELL_ORDER,
   92-fermata.js), a bell answering each, and holds the last (that's what a fermata is); fog comes in over the field; out on the
   Gulf the Fermata's just there in the middle of the mist (she's a ghost ship: the user, Dec 28), runs out her guns and fires a broadside;
   and her eight cannonballs come down one after another, each on a pest at random and a hit of its own (PEP_SONGS' `balls`, `pow` each).
   Against Rally Cry (1.6 on every pest, a tenth less each for every one more): 2.5 times as much on one alone, about the same on three,
   less on four or five.
   All in ms from when she starts to play (FMT; U.t less ULT_GONE):
     notes     when each note sounds               sea      the picture goes over to the Gulf
     out       the guns run out                    fire     the first gun, bow to stern, `gap` between them
     field     the smoke clears on the field       land     the first ball strikes, `every` between them (fmStrike does the damage)
   It takes the place of the usual stage and notes (drawUltStage, drawUltFront) for this song alone; the cut-in is the usual one.
   The Gulf's picture goes over everything on the field, out of the camera's push-in (FM_BASE), so it hangs on drawFoeBars.
   What it needs is fetched as the rhythm game starts (fmFetch); without a picture it's drawn without it. */
const FMT={ms:7500,notes:[120,470,820,1170],sea:1800,out:2700,fire:3250,gap:92,field:4660,fall:4900,land:5480,every:168,fade:1100};
/* the ship's gunports, bow to stern (px of FAR_SHIP's picture) */
const FM_PORTS=[[348,610],[417,612],[485,617],[554,619],[628,618],[697,616],[767,612],[833,607]];
const FM_DOWN=560, smooth01=v=>{ const u=clamp(v,0,1); return u*u*(3-2*u); };      /* (FM_DOWN: how long before a ball lands it's aimed) */
const fmOn=()=>!!(B&&B.ult&&B.ult.s.id==='finale'), fmT=()=>B.ult.t-ULT_GONE;
function fmFetch(){ farShip(); crossingPic('night'); boatFogPic(); }

/* ---------- its sounds ---------- */
const fmSemi=f=>12*Math.log2(f/hz(0));
function fmNote(i){ const k=BELL_ORDER[i]; if(AC) try{ flute(fmSemi(BELLS[k].f*2),AC.currentTime,i===3?2.3:0.44,0.42); }catch(e){} bLater(()=>bellSound(k,0.55),170); }
const fmGun=i=>{ if(!(sfxAt('fermata_gun')>0)&&AC) try{ const t=AC.currentTime; shipTone(66-i*2,t,0.7,0.42,'sine'); shipNoise(t,0.5,0.34,1000,110,0.6); shipNoise(t,0.05,0.3,3200,900,0.8); }catch(e){} };
const fmWhistle=()=>{ if(!(sfxAt('fermata_whistle')>0)&&AC) try{ const t=AC.currentTime, d=(FMT.land-FMT.fall)/1000/paceK(); [[1500,430],[1320,370]].forEach(([a,z],i)=>{ const o=AC.createOscillator(), g=AC.createGain(); o.type='sine'; o.frequency.setValueAtTime(a,t+i*0.05); o.frequency.exponentialRampToValueAtTime(z,t+d);
    g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(0.07,t+d*0.7); g.gain.linearRampToValueAtTime(0.0001,t+d+0.02); o.connect(g); g.connect(fxOut()); o.start(t); o.stop(t+d+0.05); }); }catch(e){} };

/* ---------- moving it on ---------- */
/* (each ball's pest is picked as it starts down, never one that those already on their way will finish, while there's another) */
const fmBalls=s=>Array.from({length:s.balls},(_,i)=>({i,at:FMT.land+i*FMT.every,f:null}));
const fmDmg=(s,f,acc)=>Math.max(1,soften(rallyPower()*s.pow*(0.35+acc*1.1)*songWeak(f)*(B.rallyK||1),foeDef(f),true));
function fmAim(q,U){ const L=liveFoes(), up=L.filter(f=>f.hp>U.fm.aims.reduce((a,o)=>a+(o.f===f&&!o.hit?o.d:0),0)), P=up.length?up:L.length?L:B.foes, f=P[ri(0,P.length-1)], r=foeBox(f), p=foeSpot(f);
  q.f=f; q.d=fmDmg(U.s,f,U.acc); q.x=clamp(p.x+(fmRnd(q.i+3,U.t)-0.5)*Math.min(r.w*0.7,WIDE?120:70),FX0()+20,FX1()-10); q.y=p.y+(fmRnd(q.i+8,U.t)-0.5)*10; }
/* one ball: a hit like any other; after the last, what they came to */
function fmStrike(q,U){ q.hit=1; B.pending=Math.max(0,(B.pending||0)-1); const left=U.fm.aims.some(o=>!o.hit);
  if(!B.over){ const f=q.f; f.rallied&&(U.early=(U.early||0)+f.rallied,f.rallied=0); fmLanded(q); sfxAt('fermata_land',q.i%2?0.7:0.9); U.all=(U.all||0)+hitFoe(f,q.d,""); if(!left) finishLate(f); }
  if(!left){ B.foes.forEach(f=>{ U.early=(U.early||0)+(f.rallied||0); f.rallied=0; }); U.lit=U.t; B.critT=200; const e=U.early||0; B.log=((U.all||0)+e).toLocaleString()+" damage in all!"+(e?"  "+e.toLocaleString()+" of it from flourishes!":""); } }
function fmLanded(q){ const s=1+(q.y-HORIZON)/260; quake(6,260);
  if(FX2){ for(let i=0;i<7;i++) glow({x:q.x+rnd(-8,8),y:q.y-rnd(2,14),vx:rnd(-0.12,0.12),vy:-rnd(0.06,0.2),size:rnd(2,5)*s,life:rnd(300,700),col:i%2?'#ffb050':'#ffe6a0'}); }
  burst(q.x,q.y-6,'#6a4a2c',10,0.14); burst(q.x,q.y-6,'#3a2a1c',7,0.1); }
updateUlt=(was=>function(dt){ if(!fmOn()) return was(dt); const U=B.ult; U.t+=dt; const t=fmT(), F=U.fm||(U.fm={n:0,g:0,done:{}}), once=(k,at,f)=>{ if(t>=at&&!F.done[k]){ F.done[k]=1; f(); } };
  if(!U.played&&t>=0){ U.played=true; const s=U.s; B.log=s.name; B.sheetMove=false;
    F.aims=fmBalls(s); B.pending=(B.pending||0)+s.balls;
    anim('hymn',FMT.ms,()=>{},{tgt:liveFoes()[0],heal:false,hitK:FMT.land/FMT.ms,noFx:true}); }
  if(U.played){ while(F.n<4&&t>=FMT.notes[F.n]) fmNote(F.n++); while(F.g<FM_PORTS.length&&t>=FMT.fire+F.g*FMT.gap){ fmGun(F.g++); quake(3,160); }
    once('duck',0,()=>duckMusic(FMT.ms/1000+0.6)); once('out',FMT.out,()=>rollSound()); once('whistle',FMT.fall,fmWhistle);
    F.aims.forEach(q=>{ if(!q.f&&t>=q.at-FM_DOWN) fmAim(q,U); if(!q.hit&&t>=q.at) fmStrike(q,U); }); }
  if(U.lit!==null&&U.t-U.lit>=FMT.fade){ B.ult=null; return 0; }
  return U.lit!==null?1-(U.t-U.lit)/FMT.fade:Math.min(1,U.t/160); })(updateUlt);
startUlt=(was=>function(s,acc){ if(s.id==='finale'){ fmFetch(); if(farShipIn()) farShipMade(0); } return was(s,acc); })(startUlt);
playRally=(was=>function(s){ if(s.id==='finale') fmFetch(); return was(s); })(playRally);

/* ---------- on the field ---------- */
/* behind everyone: night and fog off the Gulf; when the smoke's cleared, where each ball is about to land, and where it did */
drawUltStage=(was=>function(a){ if(!fmOn()) return was(a); const U=B.ult, F=U.fm, t=fmT(), T0=BAND_TOP(), H=BAND_BOT()-T0, P=slotOf('kaitlyn'), late=t>=FMT.field;
  b.save(); b.globalAlpha=a*(late?0.6:0.95); const g=b.createRadialGradient(P.x+10,P.y-46*P.s,10,P.x+10,P.y-46*P.s,Math.max(H,SCR_W)*0.8); g.addColorStop(0,late?'#17323a':'#2b5f68'); g.addColorStop(0.4,late?'#0f252d':'#123039'); g.addColorStop(1,'#050d12'); b.fillStyle=g; b.fillRect(FX0()-40,T0-30,SCR_W+80,H+60);
  const f=late?0.4:clamp((t+500)/1700,0,1); b.translate(FX0()-30,0); fogBand(b,SCR_W+60,HORIZON-46,96,14,a*0.55*f,1.1); fogBand(b,SCR_W+60,HORIZON+6,120,-9,a*0.6*f,1.4); b.restore();
  if(F&&F.aims) for(const q of F.aims){ if(!q.f) continue; const s=1+(q.y-HORIZON)/260, k=clamp((t-q.at+FM_DOWN)/FM_DOWN,0,1), hit=t>=q.at; b.save(); b.fillStyle='#04080a'; b.globalAlpha=a*(hit?0.5:0.45*k); b.beginPath(); b.ellipse(q.x,q.y+1,(hit?23:7+13*k)*s*(q.f?1.2:0.9),(hit?6:2+3.6*k)*s*(q.f?1.2:0.9),0,0,TAU); b.fill(); b.restore(); } })(drawUltStage);
/* the sign over a note to be held as long as you like */
function fmSign(X,Y,k){ b.strokeStyle=b.fillStyle='#fff4d0'; b.lineWidth=1.1*k; b.beginPath(); b.arc(X,Y,4.6*k,Math.PI,0); b.stroke(); b.beginPath(); b.arc(X,Y-1.2*k,0.95*k,0,TAU); b.fill(); }
/* before everyone: her notes and their stave; then the balls coming down */
drawUltFront=(was=>function(dt,a){ if(!fmOn()) return was(dt,a); const U=B.ult, F=U.fm, t=fmT(), P=slotOf('kaitlyn'); if(t<0) return;
  if(t<FMT.sea+260){ const f=clamp(t/1700,0,1); b.save(); b.translate(FX0()-30,0); fogBand(b,SCR_W+60,P.y-26,84,22,a*0.62*f,1.5); b.restore();
    const k=WIDE?1.9:1.5, x=clamp(P.x+30,FX0()+60*k,FX1()-60*k), y=headOf('kaitlyn')-(typeof nbBatl==='function'&&nbBatl()&&!G.suit?26:3)*P.s-16*k, sa=clamp(t/160,0,1); drawStave(b,x,y,k,BELL_ORDER.map((q,i)=>i<F.n?{k:q,a:clamp((t-FMT.notes[i])/110,0,1)}:null),sa,4);
    /* (the sign over the last one: hold it as long as you like) */
    if(F.n>3){ const w=74*k, X=x-w/2+63*k, Y=y-20*k-0.6*k; b.save(); b.globalAlpha=sa*clamp((t-FMT.notes[3]-120)/240,0,1); fmSign(X,Y,k); b.restore(); }
    for(let i=0;i<F.n;i++){ const u=(t-FMT.notes[i])/1500; if(u>=1) continue; const c=BELLS[BELL_ORDER[i]].col, nx=P.x+(20+u*(WIDE?230:130))*P.s, ny=P.y-(66+u*26+Math.sin(u*5+i)*9)*P.s, al=Math.min(1,u*9)*(1-u); glowAt(nx,ny-5,16,c,al*0.8); b.globalAlpha=al; ultNote(b,nx,ny,15*P.s,c,Math.sin(u*4+i)*0.2,false); b.globalAlpha=1;
      if(u<0.5){ b.save(); b.globalAlpha=(0.5-u)*0.9; b.strokeStyle=c; b.lineWidth=1.4; b.beginPath(); b.ellipse(P.x+16*P.s,P.y-66*P.s,10+u*120,7+u*80,0,0,TAU); b.stroke(); b.restore(); } } }
  if(F.aims&&FX2) for(const q of F.aims) if(q.f) fmEarth(q,t-q.at,a);
  if(F.aims&&t>=FMT.field) for(const q of F.aims){ const u=(t-(q.at-430))/430; if(!q.f||u<=0||u>=1) continue; const s=1+(q.y-HORIZON)/260, T0=BAND_TOP(), y1=q.y-(q.f?26:6)*s, x0=q.x-(WIDE?170:96), y0=T0-50, v=u*u*0.35+u*0.65, X=x0+(q.x-x0)*v, Y=y0+(y1-y0)*v, r=(q.f?9:7)*s;
    b.save(); b.lineCap='round'; for(let i=5;i>0;i--){ const w=Math.max(0,v-i*0.035); b.globalAlpha=0.16*(6-i)/5; b.strokeStyle='#cfe0e2'; b.lineWidth=r*(1.7-i*0.22); b.beginPath(); b.moveTo(X,Y); b.lineTo(x0+(q.x-x0)*w,y0+(y1-y0)*w); b.stroke(); } b.restore(); fmBall(X,Y,r); } })(drawUltFront);
/* the earth and smoke a ball throws up, ms after it lands */
const fmRnd=(a,n)=>{ const v=Math.sin(a*12.9898+n*78.233)*43758.5453; return v-Math.floor(v); };
function fmEarth(q,ms,a){ if(ms<0||ms>1300) return; const hot=clamp(1-ms/330,0,1), s=(1+(q.y-HORIZON)/260)*(q.f?1.15:0.8), e=1-Math.exp(-ms/210), S=n=>fmRnd(q.x,n), al=clamp(ms/50,0,1)*clamp((1300-ms)/900,0,1);
  for(let i=0;i<9;i++){ const an=(S(i)-0.5)*2.5, d=(12+S(i+4)*30)*s*e, r=(8+(10+S(i+7)*13)*e)*s, X=q.x+Math.sin(an)*d*1.15, Y=q.y-Math.cos(an)*d-2*s-ms*0.008; fmPuffAt(i%3===2?'cool':'earth',X,Y,r,al*(i%3===2?0.5:0.8),S(i+2)*6); }
  if(hot>0){ const R=(20+30*e)*s; for(let i=0;i<5;i++){ const an=S(i+6)*TAU; fmPuffAt('warm',q.x+Math.cos(an)*R*0.42,q.y-R*0.5+Math.sin(an)*R*0.34,R*(0.5+S(i)*0.3),hot,S(i)*6); } glowAt(q.x,q.y-R*0.45,R*1.7,'#ff8a30',hot*0.9); glowAt(q.x,q.y-R*0.45,R*0.95,'#ffe9a8',hot*hot); }
  b.save(); b.globalAlpha=clamp((700-ms)/300,0,1)*clamp((ms-30)/60,0,1); for(let i=0;i<(q.f?12:7);i++){ const vx=(S(i+1)-0.5)*0.24, vy=-(0.13+S(i+9)*0.17), X=q.x+vx*ms*s, Y=q.y+(vy*ms+0.00042*ms*ms)*s, r=(1.1+S(i+3)*1.9)*s; if(Y>q.y+5) continue; b.fillStyle=i%2?'#4a3220':'#2c1e14'; b.beginPath(); b.ellipse(X,Y,r*1.2,r*0.85,S(i)*3,0,TAU); b.fill(); } b.restore(); }
function fmBall(x,y,r){ const g=b.createRadialGradient(x-r*0.35,y-r*0.4,r*0.1,x,y,r); g.addColorStop(0,'#8c999e'); g.addColorStop(0.35,'#3a444a'); g.addColorStop(1,'#0e1317'); b.save(); b.fillStyle=g; b.beginPath(); b.arc(x,y,r,0,TAU); b.fill(); b.lineWidth=Math.max(0.8,r*0.1); b.strokeStyle='#05080a'; b.stroke(); b.restore(); }

/* ---------- out on the Gulf ---------- */
/* a puff of smoke, lumpy at its edge (cool; warm: lit by the gun it came from) */
const FM_PUFF={}; function fmPuff(kind){ if(FM_PUFF[kind]) return FM_PUFF[kind]; const cv=document.createElement('canvas'); cv.width=cv.height=256; const c=cv.getContext('2d'), col=kind==='warm'?'255,196,120':kind==='white'?'206,220,222':kind==='earth'?'122,92,62':'138,160,166'; let q=11; const r=()=>(q=q*16807%2147483647)/2147483647;
  for(let i=0;i<34;i++){ const an=r()*TAU, d=r()*70, R=26+r()*30, x=128+Math.cos(an)*d, y=128+Math.sin(an)*d, g=c.createRadialGradient(x,y-R*0.2,0,x,y,R); g.addColorStop(0,'rgba('+col+',.3)'); g.addColorStop(0.5,'rgba('+col+',.13)'); g.addColorStop(1,'rgba('+col+',0)'); c.fillStyle=g; c.fillRect(0,0,256,256); } return FM_PUFF[kind]=cv; }
const fmPuffAt=(kind,x,y,r,a,rot)=>{ if(a<=0) return; b.save(); b.globalAlpha=Math.min(1,a); b.translate(x,y); b.rotate(rot||0); b.imageSmoothingEnabled=true; b.drawImage(fmPuff(kind),-r,-r,r*2,r*2); b.restore(); };
let FM_BASE=null;
camBackdrop=(was=>function(dt,C){ if(fmOn()) FM_BASE=b.getTransform(); return was(dt,C); })(camBackdrop);
drawFoeBars=(was=>function(){ const r=was(); if(fmOn()) fmGulf(); return r; })(drawFoeBars);
function fmGulf(){ const t=fmT(), over=clamp((t-FMT.sea)/260,0,1), clear=clamp((t-FMT.field)/520,0,1); if(over<=0||clear>=1||!FM_BASE) return;
  const M=b.getTransform(), T0=BAND_TOP(), low=fmLow(), W=SCR_W, H=low-T0; b.save(); b.setTransform(FM_BASE); b.translate(FX0(),T0); b.beginPath(); b.rect(-12,-12,W+24,H+24); b.clip();
  if(t<FMT.field){ b.globalAlpha=over; const hz=H*(WIDE?0.62:0.6), p=clamp((t-FMT.sea)/(FMT.field-FMT.sea),0,1), k=Math.min(W*0.93/(FAR_SHIP.w*FAR_SHIP.u),H*(WIDE?0.72:0.56)/(FAR_SHIP.h*FAR_SHIP.u)), T=G.t/1000;
    b.fillStyle='#0b1c24'; b.fillRect(-12,-12,W+24,H+24); b.save(); b.translate(-12,-12); drawCrossing(b,W+24,H+24,hz+12,0,0.3+p*0.25,1); b.restore(); b.globalAlpha=over;
    const come=smooth01((t-FMT.sea-140)/1000), fired=(t-FMT.fire)/(FMT.gap*FM_PORTS.length), heel=t<FMT.fire?0:0.022*Math.sin(clamp(fired/2.4,0,1)*Math.PI), sx=W*0.5-p*5, sy=hz+H*0.075+Math.sin(T*1.1)*1.6;
    fogBand(b,W+12,hz-H*0.24,H*0.34,16,over*0.75,2);
    b.save(); b.translate(sx,sy); b.rotate(heel); if(come>0) drawShipFar(b,0,0,k,over*come,0); b.restore(); b.globalAlpha=over;
    /* (the mist she's come out of: thick all round her, and drawn off as she's there) */
    for(let i=0;i<16;i++){ const S=n=>fmRnd(i+70,n), an=S(1)*TAU, d=(0.25+S(2)*0.75)*(1+0.5*come), R=(0.17+S(3)*0.15)*W*(WIDE?0.62:1.25), lo=i%4===0; fmPuffAt(i%3?'white':'cool',sx+Math.cos(an)*d*W*0.36,sy-(lo?0:H*0.2)+Math.sin(an)*d*H*(lo?0.05:0.24)-come*3,R*(0.8+0.35*come),over*(lo?0.7:0.85*(1-come*0.86))*(0.7+0.3*Math.sin(T*0.9+i)),S(4)*6+T*0.05*(i%2?1:-1)); }
    const q=k*FAR_SHIP.u, at=i=>[sx+(FM_PORTS[i][0]-FAR_SHIP.mid)*q,sy+(FM_PORTS[i][1]-FAR_SHIP.h)*q];
    /* a little of her in the water */
    fogBand(b,W+12,hz-H*0.03,H*0.2,-20,over*(0.95-0.35*come),1.6);
    /* the guns run out: a slow match at every port */
    FM_PORTS.forEach((_,i)=>{ const [x,y]=at(i), m=clamp((t-FMT.out-i*45)/220,0,1), u=t-FMT.fire-i*FMT.gap; if(m<=0) return; if(u<0){ b.save(); b.fillStyle='#070d11'; b.beginPath(); b.ellipse(x,y+0.6*k,2.7*k*m,2.3*k*m,0,0,TAU); b.fill(); b.restore(); glowAt(x,y,(4.5+Math.sin(T*14+i*2))*k,'#ff9a40',0.7*m*over); glowAt(x,y,1.5*k,'#fff0c0',0.9*m*over); } });
    /* the broadside: flash, smoke, its light on the water, and the ball coming over our heads */
    FM_PORTS.forEach((_,i)=>{ const u=t-FMT.fire-i*FMT.gap; if(u<0) return; const [x,y]=at(i), S=n=>fmRnd(i,n), e=1-Math.exp(-u/420);
      for(let n=0;n<7;n++){ const an=(S(n)-0.5)*1.9+(x-W/2)/W*0.9, d=(14+S(n+3)*34)*k*e, r=(7+(20+S(n+5)*20)*e)*k, X=x+Math.sin(an)*d-u*0.012, Y=y+Math.cos(an)*d*0.34-u*0.02*S(n+1)-e*8*k; fmPuffAt('cool',X,Y,r,Math.min(1,u/60)*0.75,S(n)*6); fmPuffAt('warm',X,Y,r*0.85,0.85*clamp(1-u/260,0,1),S(n)*6); }
      const f=clamp(1-u/170,0,1); if(f>0){ glowAt(x,y,46*k*(0.6+0.4*f),'#ff9a38',f); glowAt(x,y+2*k,22*k,'#fff0b8',f); glowAt(x,y,9*k,'#ffffff',f); b.save(); b.globalCompositeOperation='lighter'; b.globalAlpha=0.55*f*over; const g=b.createLinearGradient(0,hz+H*0.07,0,H); g.addColorStop(0,'#ffa850'); g.addColorStop(1,'rgba(255,120,40,0)'); b.fillStyle=g; for(let n=0;n<7;n++) b.fillRect(x-(9-n*0.4)*k+Math.sin(n*2.3+T*9)*3*k,hz+H*0.08+n*H*0.034,(18-n*1.2)*k,1.6*k); b.restore(); } });
    FM_PORTS.forEach((_,i)=>{ const u=(t-FMT.fire-i*FMT.gap)/560; if(u<=0||u>=1) return; const [x,y]=at(i), z=u*u, X=x+(x-W/2)*z*1.6-(i%3-1)*18*z, Y=y+(-Math.sin(u*1.7)*H*0.3-z*H*0.62), r=(1.3+z*15)*k; if(Y>-r*2){ b.save(); b.globalAlpha=0.35; b.strokeStyle='#d8e4e4'; b.lineCap='round'; b.lineWidth=r*1.1; b.beginPath(); const v=Math.max(0,u-0.07), vz=v*v; b.moveTo(X,Y); b.lineTo(x+(x-W/2)*vz*1.6-(i%3-1)*18*vz,y+(-Math.sin(v*1.7)*H*0.3-vz*H*0.62)); b.stroke(); b.restore(); fmBall(X,Y,r); } });
    b.globalAlpha=1; }
  /* her smoke rolls over the whole picture, and clears on the field */
  const s=clamp((t-FMT.fire-600)/(FMT.field-FMT.fire-640),0,1)*(1-clear); if(s>0){ for(let i=0;i<24;i++){ const S=n=>fmRnd(i+40,n), R=(0.24+S(1)*0.26)*Math.max(W,H)*(0.7+0.5*s); fmPuffAt(i%3?'white':'cool',S(2)*W+(clear?(S(2)-0.5)*W*0.5*clear:0),H*(1.05-s*(0.25+S(3)*0.85)),R,s*0.95,S(4)*6+G.t/9000); }
    b.globalAlpha=Math.pow(s,4)*0.9; b.fillStyle='#b4c4c6'; b.fillRect(-12,-12,W+24,H+24); }
  b.restore(); b.setTransform(M); }
/* how far down the field shows (the windows cover the rest) */
const fmLow=()=>Math.min(BAND_BOT(),BWIN.cmd.y+10);

/* ---------- learning it ---------- */
/* with the flute, at Ginger's (getFlute, 92-fermata.js); a save that had the flute before Fermata: a word, once */
const FMW={
  try:[{say:'npc',who:FOLK_BY_NAME.Ginger.obj,text:"Would you...? I've been so good. I haven't even blown the dust off it.",face:'ginger-blush'},{say:'kaitlyn',text:"What should I play?",face:'kaitlyn-questioning'},{say:'npc',who:FOLK_BY_NAME.Ginger.obj,text:"Whatever comes."}],
  after:[{say:'npc',who:FOLK_BY_NAME.Ginger.obj,text:"...That isn't in any of my books."},{say:'kaitlyn',text:"They used to whistle it. On the ship.",face:'kaitlyn-warm-smile'},{say:'npc',who:FOLK_BY_NAME.Ginger.obj,text:"You held the last one."},{say:'kaitlyn',text:"It felt like somebody was going to answer."}],
  far:[{say:'npc',who:FOLK_BY_NAME.Ginger.obj,text:"Was that thunder?",face:'ginger-surprised'},{say:'kaitlyn',text:"...No. I don't think so.",face:'kaitlyn-side-eye'}],
  got:"Kaitlyn learned a Pep Rally: Fermata!",
  was:"Kaitlyn's Pep Rally \"Grand Finale\" is now \"Fermata\". Play it, and somebody out on the Gulf answers."};
/* (she plays: her flute pose, and the notes on their stave over her as they sound; FM_SOLO, when she began) */
let FM_SOLO=null; const FM_SOLO_MS=4100, FM_SOLO_GAP=560;
drawBeachKait=(was=>function(sx,sy){ const t=FM_SOLO==null?-1:G.t-FM_SOLO; if(t<0||t>FM_SOLO_MS||G.scene!=='story') return was(sx,sy);
  drawBattleRow(b,'flute',fluteFrame(t,90),sx,sy,1/(BATL_META.grow||1)); const a=clamp(t/200,0,1)*clamp((FM_SOLO_MS-t)/400,0,1), n=Math.min(4,Math.floor(t/FM_SOLO_GAP)+1); drawStave(b,sx+8,sy-78,0.95,BELL_ORDER.map((q,i)=>i<n?{k:q,a:clamp((t-i*FM_SOLO_GAP)/110,0,1)}:null),a,4);
  if(n>3){ b.save(); b.globalAlpha*=a*clamp((t-3*FM_SOLO_GAP-140)/240,0,1); fmSign(sx+8-37*0.95+63*0.95,sy-78-19.6,0.95); b.restore(); } return true; })(drawBeachKait);
const fmPlay=()=>{ FM_SOLO=G.t; BELL_ORDER.forEach((k,i)=>{ if(AC) try{ flute(fmSemi(BELLS[k].f*2),AC.currentTime+i*FM_SOLO_GAP/1000,i===3?2.4:0.62,0.42); }catch(e){} }); };
const fmFar=()=>{ if(AC) try{ const t=AC.currentTime; [0,0.2,0.38,0.6,0.79,1.02].forEach((d,i)=>{ shipTone(50-i,t+d,1.1,0.17,'sine'); shipNoise(t+d,0.9,0.045,220,70,0.7); }); }catch(e){} };
const fmLearn=()=>FMW.try.concat([{run:()=>{ duckMusic(9.5); fmPlay(); }},{wait:4300}],FMW.after,[{run:fmFar},{wait:2100}],FMW.far,[{popup:FMW.got}]);
let FM_NEWS=0; function fmNewsSoon(){ clearTimeout(FM_NEWS); FM_NEWS=setTimeout(()=>{ const S=G.story; if(!S||teamTests()||!G.gear||!G.gear.muramatsu||S.fermata) return; if(!teamFree()||!pepKnown()){ fmNewsSoon(); return; } S.fermata=G.day; playStory([{popup:FMW.was}]); },1500); }
applySave=(was=>function(o){ const r=was.apply(this,arguments); if(!teamTests()&&G.gear&&G.gear.muramatsu&&!(G.story&&G.story.fermata)) fmNewsSoon(); return r; })(applySave);
