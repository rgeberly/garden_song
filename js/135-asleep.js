/* ================================================================
   ASLEEP IN A FIGHT (Dec 29, 2026; the user: "play sleeping animation when a party member sleeps ... kaitlyn should stand and nod off with zzzs")
   Whoever has the Sleep trouble looks it, until they wake or are hit: Kaitlyn nods off on her feet (the battle row 'nod', in each of her
   fighting outfits: its first `into` frames are her dropping off, the rest a slow sway, there and back), Dracula sleeps bolt upright as he
   would in his coffin (PARTY_ART.dracula.nod), Ivy coils down, Tiny One fluffs up, Tituba sits and then curls up (her sleeping picture),
   Tex puts his head down and Dizzy lies down. Little Zs over them all. SLP: which frames (into: played once, ms each; hold: gone round,
   there and back, `hms` each) and where the Zs start (z: from their feet, their own px). Whoever has no frames yet stands, with Zs.
   Waking plays the way down backwards, quicker. No sound of its own: the trouble's.
   ================================================================ */
const SLP={ivy:{key:'focus',into:[0,1,2,3,4,5,6,7,8],ms:95,hold:[8,9,10,9],hms:420,z:[14,24]}, tiny:{key:'focus',into:[0,1,2,3,4,5,6,7,8],ms:85,hold:[8,9,10,9],hms:360,z:[12,27]},
  tituba:{key:'focus',into:[0,1,2,3,4,5,6,7,8,9],ms:90,hold:[9],hms:400,curl:520,z:[11,20]}, tex:{key:'focus',into:[0,1,2,3,4,5,6,7,8],ms:120,hold:[8,8,7,8,8,9],hms:420,z:[44,33]},
  dizzy:{key:'lie',into:Array.from({length:25},(_,i)=>i),ms:45,rest:'rest',hms:190,z:[36,26]}, dracula:{key:'nod',ms:80,hms:140,z:[14,122]}, kaitlyn:{ms:85,hms:150,z:[20,86]}};
const SLP_WAKE=0.4;                 /* (waking: how long beside dropping off) */
const asleepIn=id=>!!(B&&!B.over&&B.st&&B.st[id]&&B.st[id].sleep>0&&standing(id));
/* {t: ms asleep, or the way back up: up, 1 down to 0}, or null when they're awake and up */
function sleepState(id){
  const L=B.slp||(B.slp={}), on=asleepIn(id), mine=B.anim&&B.anim.who===id; let q=L[id];
  if(on&&!mine){ if(!q||q.up!==undefined) q=L[id]={t0:G.t-(q&&q.up?q.up*sleepInto(id):0)}; return {t:G.t-q.t0}; }
  if(!q) return null;
  if(mine||B.over){ delete L[id]; return null; }
  if(q.wake===undefined){ q.wake=G.t; q.from=Math.min(1,(G.t-q.t0)/sleepInto(id)); }
  q.up=q.from-(G.t-q.wake)/(sleepInto(id)*SLP_WAKE); if(q.up<=0){ delete L[id]; return null; } return {t:q.up*sleepInto(id),up:true}; }
const nodRow=()=>{ const r=batlRow('nod'); return r&&r.R.name==='nod'&&!!r.bikini===!!batlBikini()&&!!r.nb===!!ownFight()?r:null; };
function sleepInto(id){ const S=SLP[id]; if(!S) return 400; if(id==='kaitlyn'){ return (S.into||NOD_INTO)*S.ms; } if(id==='dracula'){ const a=PARTY_ART.dracula.nod; return (a?a.into:6)*S.ms; } return S.into.length*S.ms; }
const NOD_INTO=11;                  /* (of her 20 frames: tools/build_battle.py's 'nod') */
function drawAsleep(c,id,x,y,q){
  const S=SLP[id], into=sleepInto(id), pp=(t,ms,n)=>pingPong(Math.floor(t/ms),n);
  if(id==='kaitlyn'){ if(!nodRow()) return false; const n=batlN('nod'); drawBattleRow(c,'nod',q.t<into?Math.floor(q.t/S.ms):NOD_INTO+pp(q.t-into,S.hms,n-NOD_INTO),x,y); return true; }
  const A=PARTY_ART[id], a=S&&A&&A[S.key]; if(!a||!poseReady(a)) return false;
  if(id==='dracula'){ const n=a.f.length; partyFrame(c,a.f[q.t<into?Math.floor(q.t/S.ms):a.into+pp(q.t-into,S.hms,n-a.into)],a.ax,a.ay,x,y); return true; }
  if(q.t<into){ partyFrame(c,a.f[S.into[Math.min(S.into.length-1,Math.floor(q.t/S.ms))]],a.ax,a.ay,x,y); return true; }
  const t=q.t-into;
  if(S.rest&&A[S.rest]){ const r=A[S.rest]; partyFrame(c,r.f[Math.floor(t/S.hms)%r.f.length],r.ax,r.ay,x,y); return true; }
  const curl=S.curl&&sleepingImg(id);
  if(curl){ const k=clamp((t-250)/S.curl,0,1), f=A.stance, w=(f.bw||f.r[2])*2/SC*0.62, h=w*curl.naturalHeight/curl.naturalWidth*(1+Math.sin(G.t/900)*0.012);      /* (her usual size asleep: SLEEP_SIZE, 20-friends.js) */
    if(k<1){ c.save(); c.globalAlpha*=Math.min(1,2-2*k); partyFrame(c,a.f[S.hold[0]],a.ax,a.ay,x,y); c.restore(); }
    if(k>0){ c.save(); c.globalAlpha*=Math.min(1,2*k); c.imageSmoothingEnabled=true; c.drawImage(curl,x-w/2,y-h,w,h); c.restore(); } return true; }
  partyFrame(c,a.f[S.hold[Math.floor(t/S.hms)%S.hold.length]],a.ax,a.ay,x,y); return true; }
function drawZs(c,x,y,t){ if(t<0) return; for(let j=0;j<3;j++){ const v=t/2100-j/3; if(v<0) continue; const u=v%1; c.save(); c.globalAlpha*=Math.sin(u*Math.PI)*0.95; c.font='bold '+(8+u*7)+'px '+FONT; c.textAlign='center'; c.lineWidth=2.6; c.lineJoin='round'; c.strokeStyle='rgba(16,22,48,.8)';
    const zx=x+u*13+Math.sin(u*5+j)*2.4, zy=y-u*30; c.strokeText(j%2?'Z':'z',zx,zy); c.fillStyle='#eef4ff'; c.fillText(j%2?'Z':'z',zx,zy); c.restore(); } }
drawMemberAt=(was=>function(c,id,x,y,k){
  const q=B&&!B.gulped&&SLP[id]?sleepState(id):null; if(!q) return was(c,id,x,y,k);
  if(!drawAsleep(c,id,x,y,q)) was(c,id,x,y,k);
  if(c===b&&!q.up&&!shapeRec&&!(typeof hlDrawing!=='undefined'&&hlDrawing)) drawZs(c,x+SLP[id].z[0],y-SLP[id].z[1],q.t-sleepInto(id)*0.7); })(drawMemberAt);
