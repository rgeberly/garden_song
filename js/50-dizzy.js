/* ================================================================
   DIZZY, Sunshine's old brindle dog (Dec 19, 2026; her whole part: drafts/story-bible.md, section 2)
   For now she's in the opening (48-opening.js) and at home on the rug afterward. Joining the party comes once she has her
   own art: until then she's a stand-in, Bella's own pictures made brown, striped and bigger (dizzyPic).
   DIZ is where she is and what she's doing: x, y her feet (the garden's or the house's px), face (true: to the right), pose
   ('stand', 'walk', 'fall', 'lie', 'up'), wet (soaked through), t (ms into the pose), path (the points she's walking to).
   ================================================================ */
const DIZ={on:false,x:0,y:0,face:false,pose:'stand',wet:false,t:0,path:null,sp:0.04};
const DIZ_S=1.3;                                 /* her size against a pest on the map (Bella's is 0.62) */
const DIZ_STEPS={door:[636,262],top:[627,275],foot:[598,328]};      /* garden px: the porch, the top of its steps and the foot */
const DIZ_RUG={x:286,y:296};                     /* house px: her end of the rug (the other's Ivy's) */
const DIZ_FALL=1250, DIZ_UP=1100;                /* ms */
const dizzySet=o=>Object.assign(DIZ,{on:true,path:null,t:0},o);
const dizzyGone=()=>{ DIZ.on=false; DIZ.path=null; };
const dizzyPose=p=>{ if(DIZ.pose!==p){ DIZ.pose=p; DIZ.t=0; } };
const dizzyGo=(path,sp)=>{ DIZ.path=path.map(p=>p.slice()); DIZ.sp=sp||0.04; DIZ.then='stand'; dizzyPose('walk'); };
function dizzyFall(){ DIZ.path=null; DIZ.thuds=0; dizzyPose('fall'); dizzyVoice('yelp'); }
/* her voice: lower than Bella's */
function dizzyVoice(k){ sndN++; if(!AC) return; const t=AC.currentTime, o=AC.createOscillator(), f=AC.createBiquadFilter(), g=AC.createGain();
  const L=k==='woof'?0.16:k==='yelp'?0.24:0.75; o.type=k==='whine'?'sine':'sawtooth'; f.type='bandpass'; f.Q.value=1.1; f.frequency.value=k==='woof'?620:1100;
  o.frequency.setValueCurveAtTime(k==='woof'?[250,330,170]:k==='yelp'?[520,900,560]:[430,640,560,470],t,L);
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(k==='woof'?0.5:k==='yelp'?0.2:0.12,t+0.03); g.gain.exponentialRampToValueAtTime(0.0001,t+L);
  if(k==='whine') o.connect(g); else { o.connect(f); f.connect(g); } g.connect(fxOut()); o.start(t); o.stop(t+L+0.02); }
function dizzyTick(dt){
  if(!DIZ.on) return; DIZ.t+=dt;
  if(DIZ.pose==='fall'){ const n=[0.22,0.5,0.8].filter(k=>DIZ.t/DIZ_FALL>k).length; while((DIZ.thuds||0)<n){ DIZ.thuds=(DIZ.thuds||0)+1; thud(); }
    if(DIZ.t>=DIZ_FALL){ [DIZ.x,DIZ.y]=DIZ_STEPS.foot; dizzyPose('lie'); } }
  else if(DIZ.pose==='up'&&DIZ.t>=DIZ_UP) dizzyPose('stand');
  if(DIZ.path){ let st=DIZ.sp*dt; while(DIZ.path.length&&st>0){ const [tx,ty]=DIZ.path[0], dx=tx-DIZ.x, dy=ty-DIZ.y, d=Math.hypot(dx,dy); if(Math.abs(dx)>1) DIZ.face=dx>0;
      if(d<=st){ DIZ.x=tx; DIZ.y=ty; st-=d; DIZ.path.shift(); } else { DIZ.x+=dx/d*st; DIZ.y+=dy/d*st; st=0; } }
    if(!DIZ.path.length){ DIZ.path=null; dizzyPose(DIZ.then||'stand'); } }
}
/* where she is in what's being drawn, or null: the scene's own (DIZ), or, with the opening behind her, in the garden the first
   day and on her rug from then on (G.story.dizzy: the day it was) */
function dizzyHere(){
  if(G.area!=='garden') return null;
  if(openingOn()||endingOn()) return DIZ.on?DIZ:null;
  const D=G.story&&G.story.dizzy; if(!D) return null;
  if(D===G.day&&DIZ.on) return G.indoors?null:DIZ;
  return G.indoors?{...DIZ_RUG,face:false,pose:'lie',t:0}:null;
}
const nearDizzy=()=>{ const d=!openingOn()&&dizzyHere(); return !!d&&Math.hypot(G.player.x-d.x,G.player.y+(G.indoors?0:9)-d.y)<34; };
const DIZZY_PATS=["Good girl.","Who's a good girl? ...Yes. It's still you.","(Her tail thumps the floor, twice.)","You just rest, baby."];
function patDizzy(){ dizzyVoice('whine'); playStory([{say:'kaitlyn',face:'kaitlyn-warm-smile',text:DIZZY_PATS[(G.day+(G.dizN=(G.dizN||0)+1))%DIZZY_PATS.length]}]); }

/* ---------- drawing her ---------- */
/* a frame of Bella's sheet made hers, once: brown, brindled, darker when she's wet */
const DIZ_PICS={};
function dizzyPic(kind,i,wet){
  const key=kind+i+(wet?'w':''); if(DIZ_PICS[key]) return DIZ_PICS[key];
  const A=enemyAnim('woo',kind), im=A&&enemySheet('woo'); if(!im) return null;
  const [sx,sy,w,h]=A.f[i], cv=document.createElement('canvas'); cv.width=w; cv.height=h; const c=cv.getContext('2d'); c.drawImage(im,sx,sy,w,h,0,0,w,h);
  c.globalCompositeOperation='multiply'; c.fillStyle=wet?'#6a5348':'#a97c4e'; c.fillRect(0,0,w,h);
  c.strokeStyle=wet?'rgba(40,28,26,.5)':'rgba(70,42,24,.5)'; c.lineWidth=Math.max(1.2,w*0.022);                    /* (the brindle: from her own middle, so it keeps still) */
  for(let q=-6;q<=6;q++){ const x=w/2+q*w*0.085; c.beginPath(); c.moveTo(x+w*0.03,h*0.2); c.quadraticCurveTo(x-w*0.02,h*0.5,x+w*0.02,h*0.85); c.stroke(); }
  c.globalCompositeOperation='destination-in'; c.drawImage(im,sx,sy,w,h,0,0,w,h);
  return DIZ_PICS[key]={cv,ax:A.ax,ay:A.ay,k:ENEMY_ANIM.woo.k/SC};
}
/* x, y: her feet; s: the size of things there */
function drawDizzy(c,d,x,y,s){
  const walk=d.pose==='walk'&&enemyAnim('woo','walk'), kind=walk?'walk':'stance', A=enemyAnim('woo',kind); if(!A) return;
  const i=d.pose==='stand'||walk?Math.floor(G.t*enemyFps('woo',kind)*(walk?0.6:0.5)/1000)%A.f.length:0, P=dizzyPic(kind,i,d.wet), k=0.36*DIZ_S*s;
  let rot=0, sq=1, up=0;
  if(d.pose==='lie') sq=0.66+(d.asleep?0:0.015*Math.sin(G.t/700));                                  /* (breathing) */
  else if(d.pose==='up'){ const q=clamp(d.t/DIZ_UP,0,1); sq=0.66+0.34*q*q*(3-2*q); }
  else if(d.pose==='fall'){ const q=clamp(d.t/DIZ_FALL,0,1), [x0,y0]=DIZ_STEPS.top, [x1,y1]=DIZ_STEPS.foot, e=q*q*(3-2*q);
    x+=x0+(x1-x0)*e-d.x; y+=y0+(y1-y0)*e-d.y; up=Math.abs(Math.sin(q*Math.PI*3))*7*s*(1-q); rot=-e*TAU; sq=1-0.34*clamp((q-0.75)*4,0,1); }
  if(d.wet) x+=Math.sin(G.t/26)*0.3*s;                                                    /* (shivering) */
  if(!hlDrawing){ c.save(); c.globalAlpha=0.26; c.fillStyle='#1a2810'; c.beginPath(); c.ellipse(x,y,15*s*DIZ_S,4.2*s*DIZ_S,0,0,TAU); c.fill(); c.restore(); }
  if(!P) return;
  c.save(); c.translate(x,y-up); if(d.face) c.scale(-1,1);
  if(rot){ const h=P.ay*k*P.k*0.45; c.translate(0,-h); c.rotate(rot); c.translate(0,h); }
  c.scale(k*P.k,k*P.k*sq); c.imageSmoothingEnabled=true; c.drawImage(P.cv,-P.ax,-P.ay); c.restore();
}
/* among everyone in the garden (its px) or the house (at: its px to the view's, k: view px a house px) */
function dizzyGardenEnts(cam){ const d=!G.indoors&&dizzyHere(); return d?[{y:d.y,o:'dizzy',f:()=>{ drawDizzy(b,d,d.x-cam.x,d.y-cam.y,placeKait(d.y)); }}]:[]; }
function dizzyHouseEnts(at){ const d=dizzyHere(); if(!d) return []; const [x,y]=at(d.x,d.y); return [{y:d.y,o:'dizzy',f:()=>drawDizzy(b,d,x,y,houseKait(d.y)*WORLD_ZOOM)}]; }
