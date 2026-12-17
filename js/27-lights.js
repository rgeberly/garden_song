/* ================================================================
   NIGHT LIGHTS (Settings > Special Effects > Night lights)
   After dark the hour's tint isn't laid over everything alike: it's cut away round each light
   (LIGHTS: windows, doors, lamps, the pool's underwater lights; the yard's Stone Lantern when
   it's out; a little moonlight round Kaitlyn herself), so the ground there keeps its colour,
   and a warm glow is added on top. Kaitlyn picks up the nearest light's colour on the side
   facing it (a rim light: her frame, captured as it's drawn, rimCapture, lit from there).
   nightView replaces tintView in the garden and the outdoor places; by day, or with the
   setting off, it is tintView.
   ================================================================ */
/* lights by place, in that place's px: x, y, radius, colour, strength (a), flicker (fl), how
   bright its middle is (core, 1 by default), and its glow drawn gy above where it lights the
   ground (a lamp up on a post) */
const LIGHTS={
  garden:[{x:548,y:103,r:22,col:'#ffcf7a',a:1,core:2.4},{x:575,y:134,r:22,col:'#ffcf7a',a:1,core:2.4},   /* the house's windows (as lit in the fall painting) */
    {x:601,y:149,r:22,col:'#ffcf7a',a:1,core:2.4},{x:638,y:134,r:22,col:'#ffcf7a',a:1,core:2.4},
    {x:592,y:150,r:66,col:'#ffc878',a:0.6},                                                     /* their light spilling out */
    {x:536,y:156,r:78,col:'#ffb860',a:1,fl:1},                                                  /* its porch lamp */
    {x:112,y:350,r:54,col:'#ffbe70',a:0.8,fl:1},                                                /* the stall's lantern */
    {x:215,y:622,r:78,col:'#6ad8ff',a:0.85},{x:350,y:646,r:84,col:'#6ad8ff',a:0.85},{x:487,y:622,r:78,col:'#6ad8ff',a:0.85}],   /* the pool */
  town:[{x:150,y:196,r:70,col:'#ffc070',a:1,fl:1},{x:100,y:176,r:48,col:'#ffd090',a:0.7},     /* the café */
    {x:258,y:196,r:66,col:'#ffc070',a:1,fl:1},{x:300,y:150,r:46,col:'#ffd090',a:0.7},          /* the music shop */
    {x:420,y:110,r:76,col:'#ffa850',a:1.1,fl:1},                                                /* the Tipsy Toad, open at night */
    {x:525,y:226,r:66,col:'#ffc070',a:0.9,fl:1},{x:575,y:160,r:44,col:'#ffd090',a:0.6},        /* the tackle shop's */
    {x:40,y:430,r:50,col:'#ffd090',a:0.7},{x:610,y:600,r:56,col:'#ffd090',a:0.7},               /* the houses */
    {x:362,y:372,r:64,col:'#9ad8ff',a:0.6}],                                                    /* the fountain */
  square:[{x:256,y:588,r:30,col:'#ffd890',a:1,core:2.2,fl:1},{x:508,y:480,r:30,col:'#ffd890',a:1,core:2.2,fl:1},   /* the lamps: their glass panels (painting px x 0.703) */
    {x:144,y:312,r:34,col:'#ffb860',a:1,fl:1},{x:216,y:279,r:34,col:'#ffb860',a:1,fl:1},             /* the church's wall lanterns */
    {x:137*0.703,y:495*0.703,r:20,col:'#ffd8a0',a:0.7,core:2},{x:335*0.703,y:410*0.703,r:20,col:'#ffd8a0',a:0.7,core:2},   /* its windows */
    {x:508,y:324,r:22,col:'#ffd890',a:0.9,core:2.2},{x:590,y:378,r:22,col:'#ffd890',a:0.9,core:2.2},   /* the clinic's windows (Doc works late) */
    {x:548,y:390,r:56,col:'#ffc878',a:0.7}],
  beach:[ /* the boutique's windowpanes (painting px x 1244/1344, Dec 13): under the left and middle awnings,
            the side wall's under its awning and the small one above, the gable's, the door's glass */
    {x:474.8,y:199.0,r:15,col:'#ffd08a',a:0.9,core:2.2},{x:537.8,y:231.4,r:16,col:'#ffd08a',a:0.9,core:2.2},{x:585.9,y:231.4,r:16,col:'#ffd08a',a:0.9,core:2.2},
    {x:650.7,y:192.5,r:11,col:'#ffd08a',a:0.8,core:2.2},{x:506.3,y:149.0,r:9,col:'#ffd08a',a:0.7,core:2.0},{x:504.4,y:214.7,r:8,col:'#ffd08a',a:0.6,core:2.0},
    {x:529.4,y:261.0,r:62,col:'#ffc070',a:0.45}],   /* (their warm light on the porch) */
};
const lightsK=()=>clamp((GFX.lights||0)/GFX_TUNED,0,1.3);
/* how much the lights show: nothing by day, all of it at night (from the tint's strength) */
function nightK(t){
  const h=G.clock/60; if(!(h>=sunsetHour()-0.4||h<6.6)) return 0;
  return clamp((t.a-0.3)/0.4,0,1)*lightsK();
}
function lightsHere(area){
  const L=(LIGHTS[area]||[]).slice();
  if(area==='garden'&&yardOn('lantern')){ const [x,y]=DECOR_SPOT.lantern; L.push({x,y:y-4,r:100,col:'#ffcf80',a:1,fl:1,gy:-36,core:0.35},{x,y:y-38,r:13,col:'#ffa848',a:1.1,fl:1,core:2.6}); }   /* (its light round its foot, and the flame in its firebox) */
  if(area==='town'&&typeof festNow==='function'&&festNow()) L.push({x:FEST_BOOTH.x,y:FEST_BOOTH.y,r:70,col:'#ffd080',a:0.9,fl:1});
  return L;
}
let rimCap=null;                       /* (where Kaitlyn was drawn this frame: rimCapture) */
function rimCapture(sx,sy,k){ rimCap={tf:b.getTransform(),sx,sy,k:k||1,t:G.t}; }   /* (k: her size there, place px to hers) */
const LM=document.createElement('canvas'), LMC=LM.getContext('2d');
const RIM=document.createElement('canvas'), RIMC=RIM.getContext('2d');
/* the hour's tint, with the lights cut out of it, then their glow (c: the view, in screen px;
   cam: the camera in the place's px, drawn at WORLD_ZOOM) */
function nightView(c,cam,area){
  const t=tintAt(G.clock/60), k=nightK(t);
  if(k<=0.01||t.a<0.002){ tintView(c); return; }
  const P=G.player, z=WORLD_ZOOM, toS=(x,y)=>[(x-cam.x)*z,(y-cam.y)*z];
  const fl=(L,i)=>L.fl?1+0.05*Math.sin(G.t/97+i*2.1)+0.03*Math.sin(G.t/41+i):1;
  const L=lightsHere(area).map((l,i)=>({...l,r:l.r*fl(l,i)}));
  /* the darkness, at half the view's resolution, with soft holes where the lights are */
  const W=Math.round(LW*SC/2), H=Math.round(VIEW_H*SC/2), s=W/LW;
  if(LM.width!==W||LM.height!==H){ LM.width=W; LM.height=H; }
  LMC.globalCompositeOperation='source-over'; LMC.globalAlpha=1;
  LMC.fillStyle='rgb('+t.rgb.join(',')+')'; LMC.fillRect(0,0,W,H);
  LMC.globalCompositeOperation='destination-out';
  L.forEach(l=>{ const [x,y]=toS(l.x,l.y), r=l.r*z;
    if(x<-r||y<-r||x>LW+r||y>VIEW_H+r) return;
    const g=LMC.createRadialGradient(x*s,y*s,0,x*s,y*s,r*s), a=Math.min(1,l.a*k);
    g.addColorStop(0,'rgba(0,0,0,'+(a*0.92)+')'); g.addColorStop(0.45,'rgba(0,0,0,'+(a*0.6)+')'); g.addColorStop(1,'rgba(0,0,0,0)');
    LMC.fillStyle=g; LMC.beginPath(); LMC.arc(x*s,y*s,r*s,0,TAU); LMC.fill(); });
  c.save(); c.globalCompositeOperation='multiply'; c.globalAlpha=t.a; c.drawImage(LM,0,0,LW,VIEW_H); c.restore();
  /* the lights' own colour, laid on as light */
  L.forEach(l=>{ const [x,y]=toS(l.x,l.y+(l.gy||0)), c=l.core===undefined?1:l.core;
    glowAt(x,y,l.r*z*(c>1?1.3:0.95),l.col,Math.min(0.9,0.32*l.a*k*Math.max(1,c*0.75))); glowAt(x,y,l.r*z*(c>1?0.45:0.3),'#fff4d8',Math.min(0.85,0.22*c*l.a*k)); });   /* (a small bright one: a window, a flame) */
  drawRim(c,L,k);
}
/* Kaitlyn lit from the side facing the nearest light, in its colour, when she's near one */
function drawRim(c,L,k){
  const C=rimCap, P=G.player; rimCap=null;
  if(!C||!L.length||G.swim||G.cast) return;
  let best=null, bf=0;
  L.forEach(l=>{ const d=Math.hypot(l.x-P.x,l.y-(P.y-20)), f=1-d/(l.r*1.7); if(f>bf){ bf=f; best=l; } });
  if(!best) return;
  const W=c.canvas.width, H=c.canvas.height;
  if(RIM.width!==W||RIM.height!==H){ RIM.width=W; RIM.height=H; }
  const at=C.tf.transformPoint(new DOMPoint(C.sx,C.sy)), bx=Math.max(0,at.x-260), by=Math.max(0,at.y-560), bw=Math.min(W-bx,520), bh=Math.min(H-by,640);
  if(bw<=0||bh<=0) return;
  RIMC.setTransform(1,0,0,1,0,0); RIMC.globalCompositeOperation='source-over'; RIMC.clearRect(bx,by,bw,bh);
  RIMC.setTransform(C.tf); drawKaitlyn(RIMC,C.sx,C.sy,P.dir,P.animT||0,false,P.moving);
  /* the light's spot, in the canvas's own px (through the scene's transform at that point) */
  const lp=C.tf.transformPoint(new DOMPoint(C.sx+(best.x-P.x)/C.k,C.sy+(best.y-P.y)/C.k)), D=Math.hypot(at.x-lp.x,at.y-lp.y), R=D+70;
  RIMC.setTransform(1,0,0,1,0,0); RIMC.globalCompositeOperation='source-in';
  const g=RIMC.createRadialGradient(lp.x,lp.y,0,lp.x,lp.y,R);
  g.addColorStop(0,best.col); g.addColorStop(clamp((D-90)/R,0.02,0.9),best.col); g.addColorStop(1,'rgba(0,0,0,0)');   /* (bright on the side facing it, gone across her) */
  RIMC.fillStyle=g; RIMC.fillRect(bx,by,bw,bh); RIMC.globalCompositeOperation='source-over';
  c.save(); c.setTransform(1,0,0,1,0,0); c.globalCompositeOperation='lighter'; c.globalAlpha=clamp(0.42*bf*k*best.a,0,0.34);
  c.drawImage(RIM,bx,by,bw,bh,bx,by,bw,bh); c.restore();
}
