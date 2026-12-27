/* ================================================================
   TITUBA AND THE LOCKED CHEST (Dec 22-23, 2026, the user's): a chest that needs a burglar (CHESTS' need:'tituba'), tried with her in the
   party. She turns up, strolls over, picks at the lock with her battle special, and it doesn't open; cats can't pick locks. Then she coughs
   up the key, the one on Doc's X-ray (FILMS, 53-chests.js: "there is a key in the stomach. The cat is not sorry"). The other such chest is a
   shorter one: she's done it before (G.story.tituKey counts them). Every word is in TITUCW, the user's to edit.
   Her cough: party/Tituba/special/cough.png (tools/build_specials.py), PARTY_ART.tituba.cough. Its sound's made up in code until one is picked
   in the sound effects editor (moments titu_cough, titu_pick, titu_key).
   ================================================================ */
const TITUCW={
  thanks:"Well... thanks for trying, Tituba. I guess cats can't pick locks.",
  key:"Is that... a KEY? How long has THAT been in there?",
  doc:"So THAT'S the cat on Doc's X-ray!",                /* (instead, once she's found that film) */
  sorry:"Mrrp. (She isn't sorry.)",
  damp:"It's still warm. Eww, eww, eww...",
  again:"Tituba? I don't suppose you've got...",
  how:"How many keys have you EATEN?"};
let TITUC=null;                                          /* {x,y,to,flip,anim,t,a,key} while she's at it */
const TITUC_PICK=1300, TITUC_COUGH=2300, TITUC_PACE=0.085, TITUC_HACKS=[0.22,0.37,0.52,0.65];      /* (ms; px a ms at size 1; when in the cough each heave is) */
/* which side of the chest she works from (-1 left of it), where there's the most open ground to walk in over */
function titucSide(q){ const open=s=>{ let n=0; for(let d=22;d<100;d+=6) if(!placeSolidAt(q.x+s*d,q.y+2)) n++; return n+(Math.sign(G.player.x-q.x)===s?-2.5:0); }; return open(-1)>=open(1)?-1:1; }
const placeSolidAt=(x,y)=>{ try{ return G.area==='garden'?solidAt(x,y):placeSolid(x,y); }catch(e){ return false; } };
function titucStart(q){ const s=titucSide(q), z=placeKait(q.y), hold=24*z+13; TITUC={x:q.x+s*(hold+72*z),y:q.y+1.5,to:q.x+s*hold,s,flip:s>0,anim:'in',t:0,a:0,z,qx:q.x,see:0}; }
let TITUC_STEP=null;      /* (Kaitlyn stepping aside: {x, t}) */
function titucTick(dt){ const W9=TITUC_STEP; if(W9){ const P=G.player, d=W9.x-P.x, st=WALK_SPEED*placePace()*0.75*dt; W9.t+=dt; if(G.scene!=='story'||W9.t>2500||Math.abs(d)<=st){ if(G.scene==='story') P.x=W9.x; P.moving=false; TITUC_STEP=null; } else { P.x+=Math.sign(d)*st; P.dir=d<0?6:2; P.moving=true; P.walkT=(P.walkT||0)+dt*0.75; P.animT=P.walkT; } } const C=TITUC; if(!C) return; C.t+=dt; C.a=C.out?Math.max(0,C.a-dt/420):Math.min(1,C.a+dt/380); C.see=C.out?C.a:Math.min(1,C.see+dt/500);
  if(C.anim==='in'){ const d=C.to-C.x, st=TITUC_PACE*C.z*dt; if(Math.abs(d)<=st){ C.x=C.to; C.anim='stand'; C.t=0; } else C.x+=Math.sign(d)*st; }
  if(C.anim==='pick'&&C.t>=TITUC_PICK*(C.n||1)){ C.anim='stand'; C.t=0; }
  if(C.anim==='cough'){ const k=C.t/TITUC_COUGH; while(C.hack<TITUC_HACKS.length&&k>=TITUC_HACKS[C.hack]) titucHack(C.hack++);
    if(k>=TITUC_HACKS[TITUC_HACKS.length-1]+0.03&&!C.key){ const f=C.flip?-1:1; C.key={x:C.x+f*21*C.z,y:C.y-9*C.z,vx:f*0.028*C.z,vy:-0.05*C.z,gy:C.y+3,n:0,r:0}; }
    if(k>=1){ C.anim='stand'; C.t=0; } }
  const K=C.key; if(K&&!K.got&&K.n<3){ K.x+=K.vx*dt; K.vy+=0.00042*C.z*dt; K.y+=K.vy*dt; K.r+=K.vx*dt*0.12/C.z; if(K.y>=K.gy&&K.vy>0){ K.y=K.gy; K.n++; K.vy*=-0.42; K.vx*=0.5; if(K.n<3) titucTink(K.n); else K.r=0.35; } }
  if(C.out&&C.a<=0) TITUC=null; }
/* one heave: a dry hack in the throat, the last with something in it */
function titucHack(i){ if(i===0&&(TITUC.snd=sfxAt('titu_cough'))>0||TITUC.snd>0||!AC) return;
  const last=i===TITUC_HACKS.length-1, t=AC.currentTime, len=last?0.46:0.24, n=AC.createBuffer(1,Math.ceil(AC.sampleRate*len),AC.sampleRate), d=n.getChannelData(0);
  for(let j=0;j<d.length;j++){ const u=j/d.length; d[j]=(Math.random()*2-1)*Math.min(1,u*26)*Math.pow(1-u,last?1.4:2.2)*(0.55+0.45*Math.sin(j/AC.sampleRate*TAU*(last?34:46))); }
  const s=AC.createBufferSource(), f=AC.createBiquadFilter(), f2=AC.createBiquadFilter(), g=AC.createGain(); s.buffer=n; f.type='bandpass'; f.Q.value=2.6; f.frequency.setValueAtTime(last?1250:1500,t); f.frequency.exponentialRampToValueAtTime(last?380:620,t+len);
  f2.type='peaking'; f2.frequency.value=2600; f2.gain.value=7; g.gain.value=last?1.5:1.05; s.connect(f); f.connect(f2); f2.connect(g); g.connect(catOut('other')); s.start(t); }
function titucTink(n){ if(n===1&&(TITUC.tk=sfxAt('titu_key'))>0||TITUC.tk>0||!AC) return; const t=AC.currentTime; [2640,3960,5570].forEach((h,i)=>{ const o=AC.createOscillator(), g=AC.createGain(); o.type='sine'; o.frequency.value=h*(n>1?1.05:1); g.gain.setValueAtTime(0.09/(i+1)/n,t); g.gain.exponentialRampToValueAtTime(0.0006,t+0.34-i*0.07); o.connect(g); g.connect(catOut('other')); o.start(t); o.stop(t+0.4); }); }
function titucKeyPic(c,x,y,s,r){ c.save(); c.translate(x,y-2.6*s); c.rotate(r); c.lineCap='round'; c.lineJoin='round';
  const line=()=>{ c.beginPath(); c.arc(-3.6*s,0,2.1*s,0,TAU); c.moveTo(-1.5*s,0); c.lineTo(5*s,0); c.moveTo(4.6*s,0); c.lineTo(4.6*s,2.3*s); c.moveTo(2.6*s,0); c.lineTo(2.6*s,1.8*s); c.stroke(); };
  c.strokeStyle='#3a2408'; c.lineWidth=2.7*s; line(); c.strokeStyle='#ffd45a'; c.lineWidth=1.3*s; line(); c.restore(); }
function drawTituc(c,cam){ const C=TITUC, A=PARTY_ART.tituba; if(!C||C.a<=0) return; const s=FRIEND_MAP*C.z/WORLD_ZOOM, x=C.x-cam.x, y=C.y-cam.y;
  c.save(); c.globalAlpha*=C.a; const P=C.anim==='pick'?A.spell:C.anim==='cough'?A.cough:null;
  if(P&&P.f){ const n=P.f.length, i=C.anim==='pick'?Math.floor(C.t%TITUC_PICK/TITUC_PICK*n):Math.min(n-1,Math.floor(C.t/TITUC_COUGH*n));
    c.save(); c.globalAlpha*=0.28; c.fillStyle='#1a2810'; c.beginPath(); c.ellipse(x,y,95*2/SC*s*0.42,Math.max(2,95*2/SC*s*0.09),0,0,7); c.fill(); c.restore();
    c.save(); c.translate(x,y); c.scale((C.flip?-1:1)*s,s); c.imageSmoothingEnabled=true; partyFrame(c,P.f[clamp(i,0,n-1)],P.ax,P.ay,0,0); c.restore(); }
  else drawFriendMap(c,'tituba',x,y,s,C.anim==='in'?'walk':null,null,C.flip);
  c.restore(); }
/* (drawn with the chests: 06-overworld.js, 17-places.js) */
const titucEnts=cam=>TITUC?[{y:TITUC.y+0.5,o:'tituc',f:()=>drawTituc(b,cam)}].concat(TITUC.key&&!TITUC.key.got?[{y:TITUC.key.gy+1,f:()=>titucKeyPic(b,TITUC.key.x-cam.x,TITUC.key.y-cam.y,0.95*TITUC.z,TITUC.key.r)}]:[]):[];
/* these chests are hidden behind things: whatever stands in front of the scene is see-through while it's on (propEnts, 02-world.js) */
const titucSee=(x,y,w,h,base)=>{ const C=TITUC; if(!C||!(C.see>0)||base<C.y) return 1; const x0=Math.min(C.x,C.qx,G.player.x)-26*C.z, x1=Math.max(C.x,C.qx,G.player.x)+26*C.z, y0=Math.min(C.y,G.player.y)-70*C.z, y1=Math.max(C.y,G.player.y+9)+4; return x>x1||x+w<x0||y>y1||y+h<y0?1:1-0.8*C.see; };
/* the scene: steps of a story, ending with the chest opened */
function titubaChest(q){
  const T=TITUCW, S=G.story, again=S.tituKey>0, still={until:()=>!TITUC||TITUC.anim==='stand'}, face=()=>{ if(TITUC) G.player.dir=dirFromVec(TITUC.x-G.player.x,TITUC.y-G.player.y-9); };
  const go=[{run:()=>{ G.player.dir=dirFromVec(q.x-G.player.x,q.y-G.player.y-9); G.player.moving=false; sfxAt('cant_do_that'); const o=OWN_SHEET[6]; if(o) o(); }},
    {say:'kaitlyn',face:'kaitlyn-questioning',text:again?T.again:NEEDS.tituba.no},opClose(1.55),{run:()=>{ const P=G.player, z=placeKait(q.y), s=titucSide(q), x=q.x-s*28*z; if(Math.abs(P.x-q.x)<22*z&&P.y+9>q.y&&!placeSolidAt(x,P.y+9)) TITUC_STEP={x,t:0}; }},{until:()=>!TITUC_STEP},      /* (out of the way, so the chest shows: the user, Dec 27) */
    {run:()=>{ G.player.dir=dirFromVec(q.x-G.player.x,q.y-G.player.y-9); titucStart(q); }},{say:'tituba',text:"Mrrow."},still,{wait:260}];
  const cough=[{run:()=>{ face(); Object.assign(TITUC,{anim:'cough',t:0,hack:0,flip:TITUC.s<0}); }},{until:()=>!TITUC||TITUC.anim==='stand'&&TITUC.key&&TITUC.key.n>=3},{wait:350}];
  if(!again) go.push({run:()=>{ Object.assign(TITUC,{anim:'pick',t:0,n:2}); sfxAt('titu_pick'); setTimeout(()=>{ if(TITUC) sfxAt('titu_pick'); },TITUC_PICK); }},still,{wait:700},{say:'kaitlyn',face:'kaitlyn-sad',text:T.thanks},{wait:500},...cough,
      {say:'kaitlyn',face:'kaitlyn-amazed',text:(G.lore.films||{})[1]?T.doc:T.key},{say:'tituba',text:T.sorry},{run:()=>{ TITUC.key.got=true; sfxAt('found_popup',0.6); }},{say:'kaitlyn',face:'kaitlyn-overwhelmed',text:T.damp});
  else go.push(...cough,{say:'kaitlyn',face:'kaitlyn-overwhelmed',text:T.how},{run:()=>{ TITUC.key.got=true; sfxAt('found_popup',0.6); }});
  go.push({run:()=>{ S.tituKey=(S.tituKey||0)+1; G.player.dir=dirFromVec(q.x-G.player.x,q.y-G.player.y-9); CHEST_ANIM={id:q.id,t0:G.t}; sfxAt('chest_open'); }},{wait:1250},{run:()=>{ markChest(q); CHEST_ANIM=null; }},...giveChest(q),{run:()=>{ if(TITUC) TITUC.out=true; }});
  playStory(go); return true; }
/* ?alltest: titubaChestTest() in the console puts her by the first of those chests, shut again */
function titubaChestTest(n=0){ const q=CHESTS.filter(c=>c.need==='tituba')[n]; if(!q) return; delete (G.lore.chests||{})[q.id]; if(!n) delete G.story.tituKey; TITUC=null; goTo(q.area); const put=()=>{ if(G.area===q.area&&G.scene==='world'){ G.player.x=q.x; G.player.y=q.y+12; } else setTimeout(put,150); }; setTimeout(put,300); }
