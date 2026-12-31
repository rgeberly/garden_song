/* ================================================================
   A PUFF AND A FIT CHECK (Dec 29, 2026; the user's idea). Her everyday clothes have pictures of coming off and going on by the pool
   (drawSwimChange). No other outfit does, and none need be made: in any other (her Nightbloom, Sunday Dress, Winter Coat, and whatever comes
   next) a puff of petals covers her, she's changed inside it, and out she comes: into her bikini with the pose she has for it, back into an
   outfit with a turn all the way round (fitTurn: her standing pictures, the eight ways she faces) and a sparkle. The same turn is her fit
   check as she comes out of the armoire or the boutique's curtain in such an outfit (35-boutique.js's phase 'pose'), where she used to
   just stand. An outfit with a pose of its own: FIT_POSE[outfit]=(c,ms,sx,sy)=>drawn?, FIT_POSE_MS its length. Nightbloom has one (Dec 30, the
   user's: a little hop, a hand on her hip, a fist by her cheek: tools/build_nightbloom.py pose, NB_POSE); if it isn't made in time, she turns.
   At the beach's cabana she changes out of sight, as before.
   ================================================================ */
const FIT={PUFF:900, COVER:0.36, OPEN:0.52, TURN:1050, HOLD:750};       /* ms: the puff, how far through it she's changed and begins to show; her turn, and how long she stands after */
const FIT_POSE={}, FIT_POSE_MS={}, FIT_NB_MS=42;
const nbPosed=()=>typeof NB_POSE!=='undefined'&&nbOk('nbpose');
function nbPose(c,ms,sx,sy){ if(!nbPosed()) return false; const M=NB_POSE, i=clamp(Math.floor(ms/FIT_NB_MS),0,M.n-1), [lx,lk]=kaitLevel('nb',NB_ROW['idle_'+NB_META.dirs[4]]);
  drawDev(c,kaitImg(nbBase('nbpose'),'nbpose'),(i%M.per)*M.cw,Math.floor(i/M.per)*M.ch,M.cw,M.ch,sx+lx/SC,sy,lk,M.ch-M.foot,false); return true; }
Object.defineProperty(FIT_POSE,'nightbloom',{get:()=>nbPosed()?nbPose:null,enumerable:true}); FIT_POSE_MS.nightbloom=(typeof NB_POSE!=='undefined'?NB_POSE.n:0)*FIT_NB_MS+900;
/* the outfit she has on (under her bikini too) that isn't her everyday one, or null */
const fitOutfit=()=>typeof nbWorn==='function'&&nbWorn()?'nightbloom':typeof dcWorn==='function'?dcWorn():null;
const fitLen=()=>{ const o=fitOutfit(); return FIT_POSE[o]?FIT_POSE_MS[o]:FIT.TURN+FIT.HOLD; };
/* which way she faces, ms into her turn: all the way round, quick in the middle, back to us */
function fitTurn(ms){ const u=clamp(ms/FIT.TURN,0,1), e=u<0.5?2*u*u:1-2*(1-u)*(1-u); return (4+Math.round(e*8))%8; }
/* a few sparkles about her as she stops */
function fitSparkle(){ const P=G.player, k=(G.indoors?houseKait():placeKait()), h=G.indoors?0:0;
  for(let i=0;i<9;i++){ const a=i/9*Math.PI*2; glow({x:P.x+Math.cos(a)*17*k,y:P.y+12*k-34*k+Math.sin(a)*27*k+h,vx:Math.cos(a)*0.012,vy:Math.sin(a)*0.012-0.006,size:rnd(2,3.6),life:rnd(420,820),col:i%2?'#ffe9a8':'#ffd0e4',fin:true}); } }
/* the puff: petals and soft cloud over her, u 0-1 through it, (sx,sy) her feet, in her own px */
const FIT_CLOUD=[]; for(let i=0;i<22;i++){ const a=i*2.399, r=Math.sqrt((i+0.5)/22); FIT_CLOUD.push([Math.cos(a)*r*17,-35+Math.sin(a)*r*35,9+(i*7%5)*1.5,(i*13%10)/10]); } FIT_CLOUD.reverse();
const fitR=(i,n)=>{ const v=Math.sin(i*127.1+n*311.7)*43758.5453; return v-Math.floor(v); };       /* (a number of its own for each petal, always the same) */
let FIT_PUFF=null;
function fitPuffPic(){ if(FIT_PUFF) return FIT_PUFF; const cv=FIT_PUFF=document.createElement('canvas'); cv.width=cv.height=96; const c=cv.getContext('2d');
  /* (one billow: lit from the upper left, a rosy shade round its lower right, and an edge you can see, so a heap of them reads as cloud) */
  let g=c.createRadialGradient(38,34,4,48,48,47); g.addColorStop(0,'#fff2f7'); g.addColorStop(0.42,'#fbdbe8'); g.addColorStop(0.72,'#efb4cd'); g.addColorStop(0.9,'#d98db2'); g.addColorStop(1,'#cf7fa8');
  c.fillStyle=g; c.fillRect(0,0,96,96); g=c.createRadialGradient(48,48,0,48,48,47); g.addColorStop(0,'rgba(0,0,0,1)'); g.addColorStop(0.8,'rgba(0,0,0,0.96)'); g.addColorStop(1,'rgba(0,0,0,0)');
  c.globalCompositeOperation='destination-in'; c.fillStyle=g; c.fillRect(0,0,96,96); return cv; }
/* the petals that blow by in spring (31-world.js), each a little picture already made, and now and then a whole blossom (Dec 29) */
const FIT_PETALS=[['petal','#ffe4ee','#f4a6c4',9.5],['petal','#fff0f5','#f8bcd2',9],['petal','#ffd3e2','#ec8cb0',9.5],['petal','#ffe4ee','#f4a6c4',8.5],['blossom','#ffe8f0','#f2a0c0',11.5]];
function drawFitPuff(c,sx,sy,u){ if(u<=0||u>=1) return; const pic=fitPuffPic(); c.save(); c.imageSmoothingEnabled=true; c.globalCompositeOperation='source-over';
  const grow=u<0.22?1-Math.pow(1-u/0.22,3):1+0.35*(u-0.22)/0.78, out=u<0.3?0:(u-0.3)/0.7;
  FIT_CLOUD.forEach(([x,y,r,q])=>{ const a=u<FIT.OPEN-0.06?1:clamp(1-(u-FIT.OPEN+0.06-q*0.05)/(0.36+q*0.14),0,1); if(a<=0) return;
    const R=r*1.4*grow*(1+out*0.25), X=sx+x*(grow*0.92+out*0.75), Y=sy+(-35+(y+35)*(grow*0.94+out*0.35))-out*7*(0.4+q); c.globalAlpha=a; c.drawImage(pic,X-R,Y-R,R*2,R*2); });
  /* (the petals: up from her feet in a whirl round her, wide enough to hide her, then flung out and falling) */
  const fly=u<FIT.OPEN-0.08?0:(u-FIT.OPEN+0.08)/(1.08-FIT.OPEN), up=Math.min(1,u/0.2);
  for(let i=0;i<96;i++){ const q=fitR(i,1), w=fitR(i,2), a=fitR(i,3)*6.283+u*(8.5-q*3), h=(q*1.06)*up, r=(12+w*13)*(1+fly*(0.9+w*1.3)), X=sx+Math.cos(a)*r, Y=sy+1-h*74+Math.sin(a)*r*0.34+fly*fly*(20+w*26);
    const k=(1-fly)*2.2; if(k<=0) continue; c.globalAlpha=Math.min(1,k); c.save(); c.translate(X,Y); c.rotate(a*1.7+i); c.scale(1,0.4+0.6*Math.abs(Math.sin(a*1.3+i)));
    const pet=FIT_PETALS[i%FIT_PETALS.length], d=pet[3]*(0.85+w*0.4); c.drawImage(driftPic(pet[0],pet[1],pet[2]),-d/2,-d/2,d,d); c.restore(); }
  c.restore(); }
/* a soft puff and a sweep of cloth (made up, till there's a recording: moment outfit_puff) */
function fitSound(){ if(sfxAt('outfit_puff')>0||!AC) return; try{ coatSweep(1.25,AC,catOut('other')); }catch(e){} }

/* ---- by the pool ---- */
const fitStep=()=>{ const S=G.poolSeq, st=S&&S.steps[S.i]; return st&&st.change&&!st.hidden&&fitOutfit()?S:null; };
const fitSetsIn=way=>way==='in'?suitSetsReady('in'):[...(typeof nbWorn==='function'&&nbWorn()?nbSets():[]),...dcSets()].map(k=>styleMade(k)).every(Boolean);
updatePoolSeq=(was=>function(dt){
  const S=fitStep(); if(!S) return was(dt);
  const st=S.steps[S.i], P=G.player, F=S.fit||(S.fit={t:0}), at=FIT.PUFF*FIT.COVER, open=FIT.PUFF*FIT.OPEN, inn=st.change==='in';
  P.moving=false; P.walkT=0; P.idleT=(P.idleT||0)+dt; P.animT=P.idleT;
  const ready=fitSetsIn(st.change);
  if(!F.t){ P.dir=4; if(!ready) return; G.wet=false; if(typeof DRIPS!=='undefined') DRIPS.length=0; fitSound(); }       /* (no drops left hanging over the petals) */
  if(!F.on&&F.t+dt>=at){ if(!ready) return; F.on=true; G.suit=inn; if(!inn) G.wet=false; }        /* (inside the puff) */
  F.t+=dt; const after=F.t-open, len=inn?(POSE.bikini.to-POSE.bikini.from+1)*POSE_FRAME_MS:fitLen();
  if(after>0){ if(!inn&&!FIT_POSE[fitOutfit()]) P.dir=fitTurn(after); if(!F.lit&&after>=(inn?len*0.55:FIT.TURN)){ F.lit=true; fitSparkle(); } }
  if(after>=len){ S.i++; S.t=0; S.fit=null; P.dir=4; if(!inn) say("All dried off."); }
})(updatePoolSeq);
/* (the user's own line: said in the coat, before she changes for a swim, once a day) */
const FIT_COAT="Is it so cold I need to wear a coat, or so hot I need to cool off in the water? I need to make up my mind...";
let fitCoatDay=-1;
goSwimming=(was=>function(){ if(fitOutfit()!=='coat'||G.suit||fitCoatDay===G.day||story) return was.apply(this,arguments);
  fitCoatDay=G.day; playStory([{say:'kaitlyn',face:'kaitlyn-questioning',text:FIT_COAT},{run:()=>setTimeout(()=>{ if(G.scene==='world'&&!story&&!G.poolSeq) was(); },0)}]); })(goSwimming);
drawKaitlynNow=(was=>function(c,sx,sy){
  const S=fitStep(), F=S&&S.fit; if(!F||!F.t) return was(c,sx,sy);
  const after=F.t-FIT.PUFF*FIT.OPEN, P=G.player;
  const posed=after>0&&(G.suit?drawChangeFrame(c,'in',Math.min(POSE.bikini.to,POSE.bikini.from+Math.floor(after/POSE_FRAME_MS)),sx,sy):FIT_POSE[fitOutfit()]&&FIT_POSE[fitOutfit()](c,after,sx,sy));
  if(!posed){ if(G.suit&&F.on&&after<=0) drawChangeFrame(c,'in',POSE.bikini.from,sx,sy); else drawKaitlyn(c,sx,sy,P.dir,P.animT||0,false,false); }
  drawFitPuff(c,sx,sy,F.t/FIT.PUFF);
})(drawKaitlynNow);
