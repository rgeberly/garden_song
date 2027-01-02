/* ================================================================
   EVERYBODY ELSE'S EVENING AT BAYSIDE PARK (the user, Dec 26 and 27, 2026: "if you could build out the date scenes with every remaining
   character overnight"). How they work: this file. Whose they are: 113 (Ginger, Gerald), 114 (Phil, Lil), 115 (Scooter, Ruby), 116 (Chason,
   Sister Colette), 117 (Dracula, Panama). Asking, the letter, the lamp, the walk to a first stop and the goodnight are 108-park-dates.js's; friends'
   evenings all, but Dracula's, who may be asked for a kiss (the user), and Panama's, whose kiss is for his boy's head.
   What each has of their own in DATEC[name], besides 108's:
     act: what the two of them do {his, hers: where they stand, face: [his way, hers], cam, pass: minutes gone by, clock: no earlier than, play(n, next)},
     last: where it's told how it went, the same; pal: someone who comes along (Bella) {n, spot, stops: {key: path}, act, last};
     moment: true if the painting (art) is shown on a lovely evening, whatever the goodnight.
   Words in DATEW[name]: act and act2 (a second evening), did and did2 (after it), last and last2, q2 and q3 (a question for each evening).
   What they do: echoOpen (a few notes, or steps, to say back), and what's drawn: a chessboard (DATE.board), shadows on a blanket (DATE.shade), little
   candles going out on the bay (DATE.boats), paper labels (DATE.tags), a picnic (DATE.cloth), Panama Jr. (DATE.jr).
   To try one: ?alltest&evening=Ginger (or Gerald, Phil, Lil, Scooter, Ruby, Chason, Colette, Dracula, Panama), and eveTest('Ginger','ask'|'lamp'|'act'|'last', how well
   it's gone so far) in the console.
   ================================================================ */
const EVE_OFF=[[602,336],[720,340],[850,362]];
/* everyone where they should be, as a scene fades in */
function evePut(n,S){ const C=DATEC[n], [hd,kd]=S.face||[2,6]; dateAt(n,S.his,S.hers,hd); G.player.dir=kd; if(C.pal&&S.pal) opPut(C.pal.n,S.pal[0],S.pal[1],S.pal[2]??4,{fade:1,act:null,seated:false,umbrella:false}); OP.cam={x:S.cam[0],y:dateY(S.cam[1]),tx:S.cam[0],ty:dateY(S.cam[1])}; OP.z=OP.zTo=S.cam[2]; DATE.jr=S.jr||null; DATE.jrTo=null; if(S.clock) G.clock=Math.max(G.clock,S.clock); }
const eveAct=n=>{ const W=DATEW[n], A=DATEC[n].act, two=DATE.two, i=two?1:0; return [{fade:'out',ms:700},{run:()=>{ passTime(A.pass||20); evePut(n,A); if(A.set) A.set(n); }},{wait:300},{fade:'in',ms:800},{wait:400},...dateSays(n,two&&W.act2?W.act2:W.act),
  {run:()=>A.play(n,()=>playStory([...dateSays(n,two&&W.did2?W.did2:W.did||[]),{wait:200},...dateQ(n,W.q2[i],()=>[{fade:'out',ms:800},{run:()=>eveLast(n)}])]))}]; };
const eveHow=()=>DATE.pts>=DATE_LOVELY?'lovely':DATE.pts>=DATE_NICE?'nice':'poor';
/* the painting, up while something's said over it, and down again */
const evePaint=(L=[],hold=3400)=>[{run:()=>{ DATE.picTo=1; }},{until:()=>DATE.pic>=1||story.t>2600},{wait:L.length?1500:hold},...L,{run:()=>{ DATE.picTo=0; }},{until:()=>DATE.pic<=0||story.t>2600},{wait:250}];
function eveLast(n){ const W=DATEW[n], C=DATEC[n], S=C.last, i=DATE.two?1:0; DATE.shade=DATE.board=null; if(!S.keep) DATE.cloth=null; evePut(n,S); if(S.set) S.set(n);
  playStory([{fade:'out',ms:1},{wait:500},{fade:'in',ms:1000},{wait:500},...dateSays(n,DATE.two&&W.last2?W.last2:W.last),...dateQ(n,W.q3[i],()=>{ const how=eveHow(), pic=how==='lovely'&&C.moment&&!!sceneImg(C.art); return [{wait:400},...(pic?evePaint(dateSays(n,W.lovely)):dateSays(n,W[how])),{run:()=>dateBye(n,how)}]; })]); }
/* what's the same for all of them: how they come close, step back and go home, and the evening as it was, in Lore > Memories */
function eveMake(n,C){ const L=C.last; DATEC[n]=Object.assign({near:[L.his[0]+22,L.his[1]+2],back:L.hers,off:L.his[1]<360?[[L.his[0]+4,L.his[1]-9],[L.hers[0]+30,L.hers[1]-9],...EVE_OFF.filter(p=>p[0]>L.hers[0]+40)]:[[L.his[0]+10,L.his[1]+12],[L.hers[0]+60,L.hers[1]+14],[900,560],[960,440]],offCam:[L.hers[0]+30,L.hers[1]-40,1.15],
    on:n=>eveAct(n),bg:C.art,
    begin:n=>{ const P=C.pal; DATE.boats=[]; DATE.tags=[]; DATE.cloth=DATE.jr=DATE.board=DATE.shade=null; if(P){ opPut(P.n,...P.spot,{fade:1,act:null,seated:false,umbrella:false}); } if(C.jrAt) DATE.jr=C.jrAt; },
    go:(n,k,S)=>{ const P=C.pal; if(P&&P.stops[k]&&!S.cut) opGo(P.n,P.stops[k],{dir:0,sp:DATE_SP*WALK_SPEED*placePace()/FOLK_WALK}).run(); else if(P&&P.stops[k]) setTimeout(()=>{ if(DATE.on===n) opPut(P.n,...P.stops[k],{fade:1,act:null,seated:false,umbrella:false}); },1200); if(C.jrStops) DATE.jrTo=C.jrStops[k]; },
    gift:n=>{ const W=DATEW[n], had=G.goods[C.keep]>0; return had?[]:[...dateSays(n,W.gift),{run:()=>{ G.goods[C.keep]=1; }},{popup:W.got,item:{good:C.keep}}]; },
    bye:n=>{ const c=C.pal&&C.pal.n; if(c&&OP.actors[c]) opGo(c,(DATEC[n].off).map(p=>[p[0]+22,p[1]+4]),{sp:1.15}).run(); DATE.jrTo=null; if(DATE.jr) DATE.jr=null; return dateSays(n,DATEW[n].off); },
    memory:n=>{ const W=DATEW[n], D=datesS()[n], i=D.two?1:0, S=W[D.stop]||W[Object.keys(W.stops)[0]], A=D.ans||[2,2,2]; return dateSays(n,[...(i?W.meet2:W.meet),...(i&&W.shoes2.length?W.shoes2:W.shoes),...dateWent(S,A[0]),...(i&&W.act2?W.act2:W.act),...((i&&W.did2)||W.did||[]),...dateWent(W.q2[i],A[1]),...(i&&W.last2?W.last2:W.last),...dateWent(W.q3[i],A[2]),...W.lovely,...(D.end==='kiss'?[...W.kiss,...(W.kissed||[])]:D.end==='hug'?W.hug:[]),...W.gift]); }},C);
  dateMore(n); }
dateOver=(was=>function(){ was.apply(this,arguments); Object.assign(DATE,{board:null,shade:null,cloth:null,jr:null,jrTo:null,tags:[]}); ECHO=null; })(dateOver);
/* a question whose answers only change what's said next (and no harm in any of them) */
const evePick=(n,Q,next)=>{ const ask9=()=>askFolk(dateObj(n),{title:Q.q[0],sub:Q.q[1],answers:Q.a.map(([name,L,f])=>({name,say:[...(f?[{run:f}]:[]),...dateSays(n,typeof L==='function'?L():L),{run:next}]})),none:[{run:ask9}]}); return {run:ask9}; };
/* several, one after another, with anything there is to say between them */
const evePicks=(n,Qs,next)=>{ const go=i=>i>=Qs.length?next():playStory([...dateSays(n,Qs[i].talk||[]),...(Qs[i].before?[{run:Qs[i].before}]:[]),{wait:120},evePick(n,Qs[i],()=>go(i+1))]); go(0); };

/* ---------- saying it back: a few notes, or a few steps ----------
   echoOpen(n,{kind:'bird'|'dobro'|'dance', rounds:[{seq:[0-3...], say, ok, off}]}, next): they do a few; she does them back with the four ways (or the four
   pads). A wrong one sounds wrong and is asked for again. It can't be failed: `ok` or `off` is only what they say about it. 0 left, 1 down, 2 up, 3 right,
   low to high as notes. */
let ECHO=null;
const ECHO_COL=['#79c0ff','#8fe39a','#ffd76a','#ff9fc0'], ECHO_FX={bird:{gap:330,first:700},dobro:{gap:430,first:650},dance:{gap:520,first:700}};
function echoOpen(n,o,next){ ECHO={n,o,next,i:0,st:'show',t:0,k:-1,at:0,got:[],miss:0,lit:-1,litT:-1e9,bad:-1e9,said:{t:o.rounds[0].say,face:o.face}}; padVec={x:0,y:0}; padId=null; btnHeld=false; G.scene='fishwall'; }
const echoSeq=()=>ECHO.o.rounds[ECHO.i].seq;
function echoSound(c,mine){ if(!AC) return; const t=AC.currentTime+0.01, K=ECHO.o.kind, vol=0.5; if(mine&&K!=='dance'){ flute([3,5,8,10][c],t,0.34,vol*0.8); return; }
  if(K==='bird'){ const o=AC.createOscillator(), g=AC.createGain(), f=[2050,2450,2950,3500][c]; o.type='sine'; o.frequency.setValueAtTime(f*0.86,t); o.frequency.exponentialRampToValueAtTime(f*1.08,t+0.06); o.frequency.exponentialRampToValueAtTime(f*0.95,t+0.2); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.13,t+0.02); g.gain.exponentialRampToValueAtTime(0.0001,t+0.22); o.connect(g); g.connect(fxOut()); o.start(t); o.stop(t+0.25); return; }
  if(K==='dobro'){ const s=[-9,-7,-4,-2][c]; pluck(s,t,0.9,0.9,fxOut()); pluck(s+12,t+0.012,0.5,0.28,fxOut()); pluck(s-12,t,0.7,0.3,fxOut()); return; }
  perc(t,'kick',0.5); pluck([3,5,8,10][c]-12,t,0.4,0.5,fxOut()); if(mine) pluck([3,5,8,10][c],t,0.3,0.22,fxOut()); }
/* a step: they lean that way as they take it */
const ECHO_DIR=[6,4,0,2];
function echoStep(who,c){ if(ECHO.o.kind!=='dance') return; const o=who==='K'?G.player:OP.actors[ECHO.n]; if(!o) return; o.dir=ECHO_DIR[c]; ECHO.step={who,c,t:0}; }
function echoTick(dt){ const E=ECHO, F=ECHO_FX[E.o.kind]; E.t+=dt; if(E.said) E.said.a=(E.said.a||0)+dt;
  if(E.st==='show'){ const S=echoSeq(), k=Math.floor((E.t-F.first)/F.gap); if(E.t>F.first&&k>E.k&&k<S.length){ E.k=k; E.lit=S[k]; E.litT=E.t; echoSound(S[k],false); echoStep('his',S[k]); } if(k>=S.length){ E.st='play'; E.got=[]; E.t0=E.t; if(E.o.kind==='dance'){ OP.actors[E.n].dir=2; } } }
  else if(E.st==='done'&&E.t-E.doneT>(E.said.t.length*34+900)){ E.i++; if(E.i>=E.o.rounds.length) echoEnd(); else { Object.assign(E,{st:'show',t:0,k:-1,got:[],miss:0,lit:-1,said:{t:E.o.rounds[E.i].say,face:E.o.face}}); } } }
function echoEnd(){ const f=ECHO.next, n=ECHO.n; ECHO=null; G.scene='world'; if(!DATEC[n]){ f(); return; } if(OP.actors[n]) OP.actors[n].dir=DATEC[n].act.face?DATEC[n].act.face[0]:2; G.player.dir=DATEC[n].act.face?DATEC[n].act.face[1]:6; f(); }
function echoHit(c){ const E=ECHO; if(!E) return; if(E.st==='done'){ E.doneT=-1e9; return; } if(E.st!=='play') return; const S=echoSeq(), want=S[E.got.length]; E.lit=c; E.litT=E.t; echoSound(c,true); echoStep('K',c);
  if(c!==want){ E.miss++; E.bad=E.t; if(E.o.kind==='bird'||E.o.kind==='dobro') setTimeout(()=>{ if(ECHO===E&&AC) blip(160,0.12,0.03,'triangle'); },150); if(E.miss%4===0){ Object.assign(E,{st:'show',t:0,k:-1,got:[],lit:-1}); } return; }      /* (four wrong: they do it again) */
  E.got.push(c); if(E.got.length>=S.length){ const r=E.o.rounds[E.i], fine=E.miss<=1; E.st='done'; E.doneT=E.t; E.said={t:fine?r.ok:r.off,face:fine?(E.o.okFace||E.o.face):E.o.face}; } }
const echoLay=()=>{ const w=WIDE?Math.min(560,SCR_W-40):SCR_W-16, h=WIDE?172:188, x=(SCR_W-w)/2, y=VIEW_H-h-(WIDE?12:8), r=WIDE?27:25, gap=WIDE?70:Math.min(74,(w-60)/4), cx=x+w/2, py=y+h-r-12; return {x,y,w,h,r,pads:[0,1,2,3].map(i=>[cx+(i-1.5)*gap,py]),row:y+(WIDE?88:88)}; };
function echoKey(k){ const c=isLeft(k)?0:isDown(k)?1:isUp(k)?2:isRight(k)?3:-1; if(c>=0) echoHit(c); else if(isOk(k)&&ECHO.st==='done') echoHit(0); }
function echoTouch(x,y){ x+=sideX(); if(ECHO.st==='done'){ echoHit(0); return; } const L=echoLay(); let c=-1, d=L.r*1.45; L.pads.forEach(([a,q],i)=>{ const e=Math.hypot(a-x,q-y); if(e<d){ d=e; c=i; } }); if(c>=0) echoHit(c); }
function echoArrow(x,y,r,i,col){ b.save(); b.translate(x,y); b.rotate([Math.PI,Math.PI/2,-Math.PI/2,0][i]); b.fillStyle=col; b.beginPath(); b.moveTo(r*0.62,0); b.lineTo(-r*0.02,-r*0.55); b.lineTo(-r*0.02,-r*0.2); b.lineTo(-r*0.6,-r*0.2); b.lineTo(-r*0.6,r*0.2); b.lineTo(-r*0.02,r*0.2); b.lineTo(-r*0.02,r*0.55); b.closePath(); b.fill(); b.restore(); }
function drawEcho(dt){ echoTick(Math.min(60,dt)); drawWorld(); if(!ECHO) return; const E=ECHO, L=echoLay(), S=echoSeq(); FZT=[]; viewOn(); rpgWin({x:L.x,y:L.y,w:L.w,h:L.h});
  const C=E.said, fh=WIDE?52:46; if(C){ fzFace(C.face,L.x+8,L.y+8,fh); say_(()=>{ const w=L.w-fh-30, fs=WIDE?wpx(13):22, Q=wrapLines(C.t,fs,w).slice(0,2), lh=WIDE?22:19; Q.forEach((l,i)=>TS(l,L.x+fh+18,L.y+8+fh/2+6+(i-(Q.length-1)/2)*lh,fs,'#ffffff')); }); }
  /* the row: a mark for each of them, by which it is: theirs as they're done, hers filled in as she does them */
  const gap=WIDE?36:32, x0=L.x+L.w/2-(S.length-1)*gap/2, dance=E.o.kind==='dance'; if(!dance){ b.strokeStyle='rgba(220,230,255,.20)'; b.lineWidth=1; for(let q=0;q<4;q++){ const y=L.row+12-q*8; b.beginPath(); b.moveTo(x0-22,y); b.lineTo(x0+(S.length-1)*gap+22,y); b.stroke(); } }
  S.forEach((c,i)=>{ const shown=E.st!=='show'||i<=E.k, got=E.st!=='show'&&i<E.got.length, now=E.st==='play'&&i===E.got.length, x=x0+i*gap, y=dance?L.row:L.row+12-c*8; if(!shown) return; b.globalAlpha=E.st==='show'?1:got?1:0.3; const z=E.st==='show'&&i===E.k?1+0.4*Math.max(0,1-(E.t-E.litT)/220):1;
    if(dance) echoArrow(x,y+2,17*z,c,ECHO_COL[c]); else { b.fillStyle=ECHO_COL[c]; b.beginPath(); b.ellipse(x,y,7.6*z,5.6*z,-0.35,0,TAU); b.fill(); b.strokeStyle=ECHO_COL[c]; b.lineWidth=1.6; b.beginPath(); b.moveTo(x+6.5,y-2); b.lineTo(x+6.5,y-23); b.stroke(); }
    b.globalAlpha=1; if(now){ b.fillStyle='rgba(255,240,190,'+(0.65+0.3*Math.sin(E.t/170))+')'; b.beginPath(); b.moveTo(x-4,L.row+23); b.lineTo(x+4,L.row+23); b.lineTo(x,L.row+17); b.closePath(); b.fill(); } });
  L.pads.forEach(([x,y],i)=>{ const q=clamp(1-(E.t-E.litT)/260,0,1)*(E.lit===i?1:0), bad=E.t-E.bad<260&&E.lit===i, dim=E.st==='play'?1:0.55; b.globalAlpha=dim+(1-dim)*q; b.fillStyle=bad?'#5a5f78':'rgba(24,32,70,.92)'; b.beginPath(); b.arc(x,y,L.r*(1+0.08*q),0,TAU); b.fill(); if(q>0&&!bad){ b.globalAlpha=q*0.8; b.fillStyle=ECHO_COL[i]; b.beginPath(); b.arc(x,y,L.r*(1+0.08*q),0,TAU); b.fill(); } b.globalAlpha=dim+(1-dim)*q; b.strokeStyle=ECHO_COL[i]; b.lineWidth=2.4; b.beginPath(); b.arc(x,y,L.r*(1+0.08*q),0,TAU); b.stroke(); echoArrow(x,y,L.r*0.62,i,q>0.3&&!bad?'#1a2146':ECHO_COL[i]); }); b.globalAlpha=1;
  blit(); FZT.forEach(f=>f()); FZT=[]; }
{ const fk=fishWallKey, ft=fishWallTouch, fd=drawFishWall; fishWallKey=k=>ECHO?echoKey(k):fk(k); fishWallTouch=(x,y)=>ECHO?echoTouch(x,y):ft(x,y); drawFishWall=dt=>ECHO?drawEcho(dt):fd(dt); }

/* ---------- what's drawn on the ground there: the picnic, the labels, Panama Jr., the candles ---------- */
const itemOn=(k,x,y,h)=>{ const im=shopCut(k); if(!im) return; const w=h*im.width/im.height; b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(im,x-w/2,y-h,w,h); };
function drawPicnic(x,y,Q){ const w=Q.w||74, h=Q.h||30; b.save(); b.translate(x,y); const P=(u,v)=>[(u-0.5)*w+(0.5-v)*14,(v-0.5)*h]; const quad=(u0,v0,u1,v1)=>{ b.beginPath(); b.moveTo(...P(u0,v0)); b.lineTo(...P(u1,v0)); b.lineTo(...P(u1,v1)); b.lineTo(...P(u0,v1)); b.closePath(); };
  b.fillStyle='rgba(16,26,20,.26)'; b.save(); b.translate(1,2.2); quad(0,0,1,1); b.fill(); b.restore(); b.fillStyle=Q.col||'#f6efe2'; quad(0,0,1,1); b.fill(); if(Q.check){ b.fillStyle=Q.check; const n=8, k=5; b.globalAlpha=0.5; for(let i=0;i<n;i+=2){ quad(i/n,0,(i+1)/n,1); b.fill(); } for(let j=0;j<k;j+=2){ quad(0,j/k,1,(j+1)/k); b.fill(); } b.globalAlpha=1; }
  b.strokeStyle=Q.line||'#5a2a2c'; b.lineWidth=0.9; quad(0,0,1,1); b.stroke(); b.restore(); for(const [k,dx,dy,z] of Q.food||[]) itemOn(k,x+dx,y+dy,z); }
/* a label on a thing: a little paper tag */
function drawTag(x,y,t){ b.save(); b.font='700 5px sans-serif'; const w=Math.min(64,Math.max(16,b.measureText(t).width+7)), h=8.5; b.translate(x,y); b.rotate(-0.05); b.fillStyle='rgba(20,20,30,.25)'; b.fillRect(-w/2+0.8,-h/2+1,w,h); b.fillStyle='#fff8dc'; b.strokeStyle='#6a4a20'; b.lineWidth=0.7; b.beginPath(); b.roundRect(-w/2,-h/2,w,h,1.4); b.fill(); b.stroke(); b.fillStyle='#e07a1c'; b.beginPath(); b.arc(-w/2+2.6,0,0.9,0,TAU); b.fill(); b.fillStyle='#2a1a10'; b.textAlign='center'; b.textBaseline='middle'; b.fillText(t,1,0.3); b.restore(); }
const jrPicH=y=>21*placeKait(y);
function drawJrAt(x,y){ const im=jrImg(); if(!imgOk(im)) return; const h=jrPicH(y+12), w=h*im.naturalWidth/im.naturalHeight; b.imageSmoothingEnabled=true; b.drawImage(im,x-w/2,y-h,w,h); }
/* the candles: each a little paper boat with a flame; out from the dock and away over the bay, slower and slower, bobbing */
const boatNow=B=>{ const t=(G.t-B.t0)/1000, k=1-Math.exp(-t/B.s); return [B.x+(B.tx-B.x)*k+Math.sin(t*0.6+B.p)*2.2,B.y+(B.ty-B.y)*k+Math.sin(t*0.9+B.p)*0.8,clamp(t/0.8,0,1)]; };
function boatLaunch(i){ const n=DATE.boats.length; DATE.boats.push({x:352+n*9,y:300,tx:[300,352,262][n%3],ty:[212,190,240][n%3],s:[11,15,18][n%3],p:n*2.1,t0:G.t,out:i}); sfxAt('park_candle')>0||blip(880,0.5,0.03,'sine'); }
function drawBoats(cam){ if(!DATE.boats||!DATE.boats.length||G.area!=='bayside') return; for(const B of DATE.boats){ const [x,y,a]=boatNow(B), X=x-cam.x, Y=y-cam.y, off=B.dark&&G.t<B.dark, f=off?0:0.85+0.15*Math.sin(G.t/90+B.p*7); b.save(); b.globalAlpha=a;
    if(f>0){ b.globalCompositeOperation='lighter'; glowAt(X,Y-6,15,'#ffc46a',0.34*f*a); for(let i=0;i<5;i++){ b.globalAlpha=a*f*0.34*(1-i/5); b.fillStyle='#ffcf80'; b.beginPath(); b.ellipse(X+Math.sin(G.t/260+i*1.4)*(1+i*0.4),Y+3+i*3.1,2.7-i*0.36,0.8,0,0,TAU); b.fill(); } b.globalCompositeOperation='source-over'; b.globalAlpha=a; }
    b.fillStyle='#f3e8cc'; b.strokeStyle='#5a4a34'; b.lineWidth=0.6; b.beginPath(); b.moveTo(X-5.4,Y-2); b.lineTo(X+5.4,Y-2); b.lineTo(X+3.4,Y+1.4); b.lineTo(X-3.4,Y+1.4); b.closePath(); b.fill(); b.stroke(); b.fillStyle=B.black?'#2a2430':'#fbf4e0'; b.fillRect(X-1.2,Y-6.4,2.4,4.6); if(f>0){ b.fillStyle='#ffe9a8'; b.beginPath(); b.ellipse(X,Y-8.3,1,1.9*f,0,0,TAU); b.fill(); } b.restore(); } }
{ const q=DUNG.bayside, E0=q.ents, T0=q.top; q.ents=cam=>{ const E=E0(cam); if(!DATE.on) return E; const C=DATE.cloth; if(C) E.push({y:C.y-60,f:()=>drawPicnic(C.x-cam.x,C.y-cam.y,{...C,food:[]})},...(C.food||[]).map(([k,dx,dy,z])=>({y:C.y+dy,f:()=>itemOn(k,C.x+dx-cam.x,C.y+dy-cam.y,z)})));
    for(const [x,y,t,foot] of DATE.tags||[]) E.push({y:foot||y+12,f:()=>drawTag(x-cam.x,y-cam.y,t)}); if(DATE.jr){ const seat=DATE.jrTo==='swing'&&OP.actors.Panama&&Math.hypot(OP.actors.Panama.x-742,OP.actors.Panama.y-272)<6, J=seat?[706+Math.sin(G.t/520)*0.8,217,236]:DATE.jr, P=!seat&&DATE.jrTo&&OP.actors.Panama; const x=P?P.x+11*placeKait(P.y):J[0], y=P?P.y-24*placeKait(P.y):J[1]; E.push({y:(P?P.y:J[2]||J[1])+0.5,f:()=>drawJrAt(x-cam.x,y-cam.y)}); }
    return E; }; q.top=cam=>{ if(T0) T0(cam); drawBoats(cam); }; }

/* ---------- what's shown over the view: the chessboard, the shadows on the blanket ---------- */
/* where it goes: beside the question on a wide screen, over the top of the view on a tall one */
const evePanel=()=>WIDE?{x:Math.max(14,sideX()/2-118),y:(VIEW_H-236)/2-34,s:236}:{x:(SCR_W-162)/2,y:7,s:162};
/* chess: pieces as letters, white in capitals, 8 rows from the far side; from and to light up as the move's made */
function chessPiece(c,k,x,y,s,white){ c.save(); c.translate(x,y); c.scale(s/45,s/45); c.fillStyle=white?'#fbf6e8':'#33302f'; c.strokeStyle=white?'#3a3330':'#0e0c0c'; c.lineWidth=white?1.7:1.3; c.lineJoin='round'; const base=()=>{ c.beginPath(); c.roundRect(11,34.5,23,4.6,2); c.fill(); c.stroke(); };
  const body=(a,w)=>{ c.beginPath(); c.moveTo(22.5-w,a); c.quadraticCurveTo(22.5-w*0.35,24,13.5,34.5); c.lineTo(31.5,34.5); c.quadraticCurveTo(22.5+w*0.35,24,22.5+w,a); c.closePath(); c.fill(); c.stroke(); };
  if(k==='p'){ body(20,5); c.beginPath(); c.arc(22.5,16.5,5.6,0,TAU); c.fill(); c.stroke(); }
  else if(k==='r'){ c.beginPath(); c.moveTo(15,34.5); c.lineTo(16.4,18); c.lineTo(13,18); c.lineTo(13,9.5); c.lineTo(17,9.5); c.lineTo(17,12.5); c.lineTo(20.4,12.5); c.lineTo(20.4,9.5); c.lineTo(24.6,9.5); c.lineTo(24.6,12.5); c.lineTo(28,12.5); c.lineTo(28,9.5); c.lineTo(32,9.5); c.lineTo(32,18); c.lineTo(28.6,18); c.lineTo(30,34.5); c.closePath(); c.fill(); c.stroke(); }
  else if(k==='n'){ c.beginPath(); c.moveTo(14,34.5); c.bezierCurveTo(14,25,22,23,20.5,19); c.bezierCurveTo(18,21,14.5,24.5,11.4,23.4); c.bezierCurveTo(9.4,22,10.4,19,13,16.6); c.bezierCurveTo(14.4,12,17,9.6,20,9); c.lineTo(20.6,5.6); c.lineTo(23.8,8.8); c.bezierCurveTo(31.5,11.5,33,22,31.4,34.5); c.closePath(); c.fill(); c.stroke(); c.fillStyle=white?'#3a3330':'#d8d0c4'; c.beginPath(); c.arc(17.6,14.6,1.1,0,TAU); c.fill(); }
  else if(k==='b'){ body(22,5.6); c.beginPath(); c.moveTo(22.5,7.4); c.bezierCurveTo(15,13,15.6,20.5,18.6,22.6); c.lineTo(26.4,22.6); c.bezierCurveTo(29.4,20.5,30,13,22.5,7.4); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.arc(22.5,6.4,1.9,0,TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(22.5,12.5); c.lineTo(25.8,16.4); c.stroke(); }
  else if(k==='q'){ c.beginPath(); c.moveTo(13.4,34.5); c.lineTo(9,14.5); c.lineTo(15.6,22); c.lineTo(17,10.5); c.lineTo(22.5,21); c.lineTo(28,10.5); c.lineTo(29.4,22); c.lineTo(36,14.5); c.lineTo(31.6,34.5); c.closePath(); c.fill(); c.stroke(); for(const [a,q] of [[9,13],[17,9],[28,9],[36,13]]){ c.beginPath(); c.arc(a,q,2,0,TAU); c.fill(); c.stroke(); } }
  else { c.beginPath(); c.moveTo(22.5,18); c.bezierCurveTo(28,9.5,38,14.5,35,22); c.bezierCurveTo(33.6,26,31.4,29,31.4,34.5); c.lineTo(13.6,34.5); c.bezierCurveTo(13.6,29,11.4,26,10,22); c.bezierCurveTo(7,14.5,17,9.5,22.5,18); c.closePath(); c.fill(); c.stroke(); c.lineWidth=2.2; c.beginPath(); c.moveTo(22.5,15.4); c.lineTo(22.5,6); c.moveTo(19,9.2); c.lineTo(26,9.2); c.stroke(); }
  base(); c.restore(); }
function drawChess(c,B,P){ const s=P.s/9, x0=P.x+s*0.5, y0=P.y+s*0.5; B.a=Math.min(1,(B.a||0)+0.06); c.globalAlpha=B.a; c.fillStyle='rgba(10,10,20,.4)'; c.beginPath(); c.roundRect(P.x+3,P.y+5,P.s,P.s,8); c.fill(); c.fillStyle='#5c3a22'; c.strokeStyle='#24150c'; c.lineWidth=2; c.beginPath(); c.roundRect(P.x,P.y,P.s,P.s,7); c.fill(); c.stroke();
  for(let j=0;j<8;j++) for(let i=0;i<8;i++){ c.fillStyle=(i+j)%2?'#9a6b45':'#ecd9b4'; c.fillRect(x0+i*s,y0+j*s,s+0.4,s+0.4); } const sq=t=>[t.charCodeAt(0)-97,8-t[1]], M=B.move, k=M?clamp((G.t-M.t0)/620,0,1):0, e=k*k*(3-2*k);
  if(M) for(const t of [M.f,M.t]){ const [i,j]=sq(t); c.fillStyle='rgba(255,224,90,.42)'; c.fillRect(x0+i*s,y0+j*s,s,s); }
  B.rows.forEach((r,j)=>{ let i=0; for(const q of r){ if(/\d/.test(q)){ i+=+q; continue; } const here=M&&sq(M.f), to=M&&sq(M.t); let X=i, Y=j; if(here&&here[0]===i&&here[1]===j){ X+=(to[0]-i)*e; Y+=(to[1]-j)*e; } else if(to&&to[0]===i&&to[1]===j&&k>0.8){ i++; continue; } chessPiece(c,q.toLowerCase(),x0+X*s,y0+Y*s,s,q!==q.toLowerCase()); i++; } }); c.globalAlpha=1; }
/* the blanket held up with the lantern behind it, and what his hands make on it. sh.k: 'pest:<key>', 'party:<id>' (their stance), or a shape in SHADES */
const SHADES={circle:(c,s)=>{ c.beginPath(); c.ellipse(0,0,s*0.42,s*0.36,0,0,TAU); c.fill(); },heart:(c,s)=>{ c.beginPath(); c.moveTo(0,s*0.4); c.bezierCurveTo(-s*0.75,-s*0.1,-s*0.36,-s*0.62,0,-s*0.2); c.bezierCurveTo(s*0.36,-s*0.62,s*0.75,-s*0.1,0,s*0.4); c.fill(); }};
const SHPIC_CV={}; function shadeShape(k){ if(SHPIC_CV[k]) return SHPIC_CV[k]; const [w,id]=k.split(':'); let im,r; if(w==='pest'){ const A=ENEMY_ANIM[id], s=A&&enemySheet(id); if(s&&A.stance){ im=s; r=A.stance.f?A.stance.f[0]:A.stance[0]; } else if(imgOk(IMG_EN)&&ENEMY_ART[id]){ im=IMG_EN; r=ENEMY_ART[id].r; } } else if(w==='img'){ const p=portraitImg(id); if(p){ im=p; r=[0,0,p.naturalWidth,p.naturalHeight]; } } else if(w==='dog'){ const p=typeof dizzySheet==='function'&&dizzySheet(); if(p&&DIZZY_MAP.rows){ const R=DIZZY_MAP.rows.idle_right||DIZZY_MAP.rows.idle_down||Object.values(DIZZY_MAP.rows)[0]; im=p; r=R[0]; } }
  if(!im||!r) return null; const c=document.createElement('canvas'), z=Math.min(1,260/Math.max(r[2],r[3])); c.width=Math.ceil(r[2]*z); c.height=Math.ceil(r[3]*z); const g=c.getContext('2d'); g.drawImage(im,r[0],r[1],r[2],r[3],0,0,c.width,c.height); g.globalCompositeOperation='source-in'; g.fillStyle='#2a1408'; g.fillRect(0,0,c.width,c.height); return SHPIC_CV[k]=c; }
function drawShades(c,H,P){ H.a=Math.min(1,(H.a||0)+0.05); const w=P.s, h=P.s*0.86, x=P.x, y=P.y+P.s*0.05, t=G.t; c.save(); c.globalAlpha=H.a; c.fillStyle='rgba(8,8,18,.45)'; c.beginPath(); c.roundRect(x-6,y-6,w+12,h+12,10); c.fill();
  c.beginPath(); c.moveTo(x,y+4); for(let i=0;i<=12;i++) c.lineTo(x+w*i/12,y+Math.sin(i/12*Math.PI)*7+(i%12?2:0)); for(let i=12;i>=0;i--) c.lineTo(x+w*i/12,y+h+Math.sin(i*1.1+t/900)*3); c.closePath(); const g=c.createRadialGradient(x+w*0.5,y+h*0.56,8,x+w*0.5,y+h*0.56,w*0.66); const f=0.94+0.06*Math.sin(t/120)*Math.sin(t/77); g.addColorStop(0,'rgba(255,226,150,'+f+')'); g.addColorStop(0.45,'#e0a052'); g.addColorStop(1,'#5a3018'); c.fillStyle=g; c.fill(); c.clip(); c.globalAlpha=0.10*H.a; c.fillStyle='#000'; for(let i=1;i<7;i++){ c.fillRect(x+w*i/7+Math.sin(t/1100+i)*2,y,5,h+6); }
  if(H.k){ H.ka=Math.min(1,(H.ka||0)+0.05); const wob=1+0.02*Math.sin(t/300), S=h*0.74; c.translate(x+w/2+Math.sin(t/640)*3,y+h*0.54); c.scale(wob,wob*(H.k==='pest:bats'?1+0.10*Math.sin(t/110):1)); c.globalAlpha=0.86*H.ka*H.a; c.filter='blur(1.4px)'; if(SHADES[H.k]){ c.fillStyle='#2a1408'; SHADES[H.k](c,S); } else { const q=shadeShape(H.k); if(q){ const z=Math.min(S/q.height,w*0.8/q.width); c.drawImage(q,-q.width*z/2,-q.height*z/2,q.width*z,q.height*z); } } c.filter='none'; }
  c.restore(); }
drawShock=(was=>function(){ was(); if(!DATE.on||!(DATE.board||DATE.shade)||DATE.pic>0.5) return; const P=evePanel(); m.save(); m.setTransform(SC,0,0,SC,0,0); if(DATE.board) drawChess(m,DATE.board,P); else drawShades(m,DATE.shade,P); m.restore(); })(drawShock);

/* ---------- trying them ---------- */
const EVE_NAMES={ginger:'Ginger',gerald:'Gerald',phil:'Phil',lil:'Lil',scooter:'Scooter',ruby:'Ruby',chason:'Chason',colette:'Sister Colette',dracula:'Dracula',panama:'Panama',capn:"Cap'n",doc:'Doc',bella:'Bella'};
function eveTest(who='ginger',what='lamp',pts,two){ if(!ALL_TEST&&!PARTY_TEST) return "Open the game with ?alltest first."; const n=EVE_NAMES[String(who).toLowerCase().replace(/^sister /,'')]||who, C=DATEC[n]; if(!C) return Object.values(EVE_NAMES).join(', '); if(C.keep) delete G.goods[C.keep];
  if(what==='ask'){ dateOver(); story=null; ask=null; B=null; G.indoors=false; addHeartsTo5(n); (G.story.met||(G.story.met={}))[n]=1; delete datesS()[n]; G.scene='world'; const o=dateObj(n); folkOptions(o); dateInvite(o); return n+"."; }
  dateTest('lamp',n,two?'again':pts); if(two&&datesS()[n]) datesS()[n].stop=Object.keys(C.stops)[0]; if(what==='lamp') return n+" is at the park.";
  const iv=setInterval(()=>{ if(G.scene!=='world'||FT||G.area!=='bayside') return; clearInterval(iv); dateStart(n,pts===undefined?4:pts); story=null; DATE.stop=Object.keys(C.stops)[0]; DATE.ans=[2]; if(what==='act') playStory(eveAct(n)); else { DATE.ans=[2,2]; eveLast(n); } },120); return "..."; }
{ const q=/[?&]evening=(\w+)(?:,(\w+))?/.exec(location.search); if(q){ const iv=setInterval(()=>{ try{ if(typeof G!=='undefined'&&G&&G.scene==='world'&&!B&&!story&&assetsReady>=5&&areaReady()&&!openingOn()){ clearInterval(iv); const s=eveTest(q[1],q[2]||'lamp'); setTimeout(()=>{ say(s); G.msgT=9000; },1200); } }catch(e){} },500); } }
