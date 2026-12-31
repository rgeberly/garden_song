/* ================================================================
   THE CHUMGRINDER'S OWN CHUM GRINDER (Dec 31, 2026, the user's idea)
   It's on the end of Cap'n's counter: highlighted, A turns the crank three times round and a squirt of chum lands on the counter. Cap'n doesn't mind; he
   thanks her. Now and then he comes over and turns it himself (GRIND_CAPN, one of his spots behind the counter: LIFE_SPOTS, 80-village-life.js).
   The crank is three pieces lifted out of the painting (python tools/build_grinder.py; GRINDER in js/data/grinder.js), so it's always drawn here.
   What's on the counter is wiped up by the next time she comes in. Words in GRINDW; sounds: the moments grinder_crank and grinder_squirt.
   ================================================================ */
const GRINDW={
  first:"(What does this do?)", oh:"(...Oh. It does THAT.)",
  capn:[["Well, look at that. That's one batch I ain't gotta grind.","You'd make a good deckhand, Kaitlyn. I mean it. Pay's in chum."],["Put yer shoulder in it! There ya go. That's a deckhand's arm."],["Smell that? That's the smell of somethin' big gettin' hungry."],["Much obliged, deckhand. Wipe yer hands. Not on the shirts."]],
  alone:"(Nobody saw that.)"};
const GRIND_K=600/GRINDER.w, GRIND_AT=[GRINDER.axle[0]*GRIND_K,GRINDER.axle[1]*GRIND_K], GRIND_OUT=[291,207.5], GRIND_FOOT=480*GRIND_K+0.03, GRIND_STAND=[262,293,34,17], GRIND_CAPN=[234,238,2,{w:2,grind:true}];
const GRND={a:0,left:0,v:0,out:0,bits:[],heap:[],t:0,sq:0,his:0}; let IMG_GRIND=null;
const grindHere=()=>G.area==='fishshop'&&!G.indoors;
let nearGrinder=()=>{ if(!grindHere()||GRND.left>0) return false; const P=G.player, [x,y,rx,ry]=GRIND_STAND; return Math.hypot((P.x-x)/rx,(P.y+9-y)/ry)<1; };
NEARS.push(['nearGrinder',()=>nearRaw.nearGrinder(),()=>[262,262],70]); nearGrinder=nearOnly('nearGrinder',nearGrinder,false);
/* turned: n times round (the crank starts and ends hanging down), then its squirt, how much of it */
function grindTurn(n,much){ GRND.left=n*TAU; GRND.out=much; GRND.v=0.004; GRND.sq=0; }
function grindTick(dt){ if(!grindHere()){ if(GRND.heap.length||GRND.left){ GRND.heap=[]; GRND.bits=[]; GRND.left=0; GRND.a=0; } return; }
  dt=Math.min(dt,50); GRND.t+=dt;
  if(GRND.left>0){ GRND.v=Math.min(GRND.v+dt*0.000009,0.0078); const st=Math.min(GRND.left,GRND.v*dt*(1+0.35*Math.sin(GRND.a))), was=GRND.left; GRND.left-=st; GRND.a+=st; if(GRND.a>=GRND.sq*Math.PI){ GRND.sq++; if(!(sfxAt('grinder_crank',0.9)>0)) grindCreak(GRND.sq%2); }
    if(was>TAU*0.55&&GRND.left<=TAU*0.55&&GRND.out){ if(!(sfxAt('grinder_squirt')>0)) grindSquelch(); for(let i=0;i<GRND.out;i++) GRND.bits.push({t:-i*rnd(18,34),x:GRIND_OUT[0]+rnd(0,2),y:GRIND_OUT[1]+rnd(-2.4,2.4),vx:rnd(0.018,0.075),vy:rnd(-0.03,0.012),r:rnd(1.3,2.7),g:rnd(219,231),c:Math.random()}); }
    if(GRND.left<=0){ GRND.a=0; GRND.left=0; } }
  for(const q of GRND.bits){ q.t+=dt; if(q.t<0||q.done) continue; q.vy+=0.00032*dt; q.x+=q.vx*dt; q.y+=q.vy*dt; if(q.y>=q.g){ q.y=q.g; q.done=true; GRND.heap.push({x:q.x,y:q.g,r:q.r*rnd(0.95,1.35),c:q.c}); } }
  GRND.bits=GRND.bits.filter(q=>!q.done); if(GRND.heap.length>26) GRND.heap.splice(0,GRND.heap.length-26);
  /* (Cap'n, at it himself) */ const C=FOLK_BY_NAME["Cap'n"], rt=C&&C.rt; if(rt&&!GRND.left&&folkSeg(C)&&folkSeg(C).place==='fishshop'&&!rt.moving&&Math.hypot(rt.x-GRIND_CAPN[0],rt.y-GRIND_CAPN[1])<3&&!talkingTo("Cap'n")){ if((GRND.his-=dt)<=0){ GRND.his=rnd(5200,9000); rt.wait=Math.max(rt.wait||0,3600); grindTurn(3,5); } } else if(!GRND.left) GRND.his=700; }
opTick=(was=>function(dt){ was(dt); grindTick(dt); })(opTick);
/* the crank: its arm swings round the axle, nearly side on to us, so it goes up and down and only a little across; the grip always points off the end */
function drawGrinder(cam){ if(!IMG_GRIND) IMG_GRIND=fetchImg('assets/sprites/grinder.webp'); const k=GRIND_K, X=GRIND_AT[0]-cam.x, Y=GRIND_AT[1]-cam.y, D=GRINDER;
  if(imgOk(IMG_GRIND)){ const ex=D.elbow[0]-D.axle[0], ey=D.elbow[1]-D.axle[1], c=Math.cos(GRND.a), s=Math.sin(GRND.a), dx=ex*c-s*7, dy=ey*c, pic=(n,x,y)=>{ const [sx,sy,w,h,px,py]=D[n]; b.drawImage(IMG_GRIND,sx,sy,w,h,px-x,py-y,w,h); };
    b.save(); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.translate(X,Y); b.scale(k,k); const far=s>0, grip=()=>{ b.save(); b.translate(dx,dy); pic('grip',...D.elbow); b.restore(); };
    if(far) grip(); b.save(); b.transform(1,0,(dx-ex*(dy/ey))/ey,dy/ey||0.001,0,0); pic('arm',...D.axle); b.restore(); if(!far) grip(); pic('boss',...D.axle); b.restore(); }
  if(GRND.heap.length||GRND.bits.length){ const blob=(x,y,r,q,flat)=>{ b.beginPath(); b.ellipse(x-cam.x,y-cam.y,r+0.7,(r*flat)+0.7,0,0,TAU); b.fillStyle='#3a1512'; b.fill(); b.beginPath(); b.ellipse(x-cam.x,y-cam.y,r,r*flat,0,0,TAU); b.fillStyle=q<0.4?'#a8483c':q<0.75?'#c06a58':'#8c3a34'; b.fill(); b.beginPath(); b.ellipse(x-cam.x-r*0.25,y-cam.y-r*flat*0.35,r*0.35,r*flat*0.25,0,0,TAU); b.fillStyle='rgba(255,214,196,.55)'; b.fill(); };
    GRND.heap.slice().sort((p,q)=>p.y-q.y).forEach(q=>blob(q.x,q.y,q.r,q.c,0.62)); GRND.bits.forEach(q=>{ if(q.t>0) blob(q.x,q.y,q.r,q.c,0.9); }); } }
gateEnts=(was=>function(cam){ const L=was.apply(this,arguments); if(grindHere()) L.push({y:GRIND_FOOT,o:'grinder',f:()=>drawGrinder(cam)}); return L; })(gateEnts);
function grinderAct(){ const P=G.player, S=G.story.once||(G.story.once={}), first=!S.grinder, him=placePeople(curPlace()).find(o=>o.name==="Cap'n"); P.moving=false; P.dir=dirFromVec(262-P.x,240-P.y-9); S.grinder=(S.grinder||0)+1; const L=GRINDW.capn[(S.grinder-1)%GRINDW.capn.length];
  playStory([...(first?[{say:'kaitlyn',face:'kaitlyn-questioning',text:GRINDW.first}]:[]),{run:()=>grindTurn(3,13)},{until:()=>!GRND.left&&!GRND.bits.length},{wait:350},...(first||!him?[{say:'kaitlyn',face:'kaitlyn-'+(him?'amazed':'side-eye'),text:him?GRINDW.oh:GRINDW.alone}]:[]),...(him?L.map(text=>({say:'npc',who:him,text})):[])]); }
placeInteract=(was=>function(){ if(!G.changing&&nearGrinder()){ grinderAct(); return; } was(); })(placeInteract);
placeTarget=(was=>function(){ return nearGrinder()?shapeT('fishshop','grinder',{over:true}):was(); })(placeTarget);
LIFE_SPOTS["Cap'n@fishshop"].push(GRIND_CAPN);
/* made up till they're recorded: a dry creak each half turn, and then the squelch */
function grindCreak(hi){ if(!AC) return; const t=AC.currentTime, o=AC.createOscillator(), f=AC.createBiquadFilter(), g=AC.createGain(), n=hi?392:318; o.type='sawtooth'; o.frequency.setValueAtTime(n,t); o.frequency.linearRampToValueAtTime(n*1.22,t+0.09); o.frequency.linearRampToValueAtTime(n*1.05,t+0.17); f.type='bandpass'; f.frequency.value=1500; f.Q.value=5; g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(0.05,t+0.02); g.gain.exponentialRampToValueAtTime(0.0001,t+0.2); o.connect(f); f.connect(g); g.connect(fxOut()); o.start(t); o.stop(t+0.22); DRUM.hiss('bandpass',700,1.2,0.12,0.05); }
function grindSquelch(){ if(!AC) return; for(let i=0;i<5;i++) setTimeout(()=>{ DRUM.hiss('lowpass',rnd(420,900),4,rnd(0.06,0.14),rnd(0.16,0.3)); DRUM.thump(rnd(150,240),rnd(60,90),0.09,0.1); },i*rnd(45,80)); }
[SM('grinder_crank',"At the Chumgrinder","The grinder's crank","Each half turn of it, by Kaitlyn or Cap'n.",[],{madeup:"a dry creak"}), SM('grinder_squirt',"At the Chumgrinder","A squirt of chum","It lands on the counter.",[],{madeup:"a squelch"})].forEach(M=>{ SFX_MOMENTS.push(M); SFX_BY_ID[M.id]=M; });
