/* ================================================================
   A LIVING WORLD
   - Footprints: where snow lies in the winter paintings (snowAt: SNOW, tools/build_snow.py; not
     on their bricks, paths and boards), and in the beach's sand all year (not on its planks:
     PLANKS, onPlanks). Nowhere else (the user, Dec 18). Each step leaves a print where her foot lands, one foot then the other, fading over
     PRINT_MS (footPrint, from footstep; drawPrints under everyone).
   - Drifting petals and leaves: blossom petals in spring, leaves in fall, carried across the
     view by a wind that gusts now and then (drawDrift, over everyone and under the hour's
     tint). How many: Settings > Special Effects > Floating motes.
   ================================================================ */
const PRINT_MS=24000, PRINT_MAX=70;
let PRINTS=[], printSide=1;
/* the beach's planks, where she leaves no print in the sand (world px; the walkways of
   tools/place_maps.py's SPEC: the boardwalk's deck, the path onto it and its steps, the dock,
   the boutique's steps and porch), a few px round each counting too */
const PLANKS={beach:[[[90.7,214.7],[134.2,224.9],[208.7,265.7],[208.7,295.2],[134.2,254.5],[92.6,231.7]],
  [[70.3,205.5],[118.5,201.8],[134.2,224.9],[92.6,231.4],[75.9,227.7]],
  [[208.7,265.7],[294.3,342.5],[298,370.2],[274,372.1],[264.7,355.4],[255.5,351],[208.7,295.2]],
  [[698.8,336.9],[743.3,326.7],[946,448.9],[921.9,465.6]],
  [[431.3,329.5],[438.7,314.7],[462.8,268.4],[475.8,275.8],[452.6,312.9],[449.8,333.2]],
  [[465.6,237.1],[553.5,290.7],[548.9,302.7],[485.9,263.8],[475.8,274.9],[462.8,268.4]]],
  /* the dune trail's boardwalk (from its walls, between the sand at either end: Dec 14) */
  trail:[[[463.8,250],[425.6,250],[430.6,259.4],[428.8,263.1],[300,323.8],[207.5,362.5],[144.4,398.1],[123.1,428.8],[135.6,471.9],
    [199.4,546.9],[224,594],[266,583],[236.2,541.9],[162.5,461.2],[153.8,436.9],[167.5,416.2],[218.1,389.4],[313.1,349.4],[455,282.5],[463.8,271.9]]],
  bayside:[[[244,323],[585,324],[586,364],[215,363],[198,385],[74,385],[74,374],[123,310],[240,309]]]};      /* (its dock and the shelter's floor) */
/* Bayside Park's sand, below the dock */
const BAY_SAND=[[212,614],[196,604],[196,592],[238,560],[296,538],[328,522],[344,504],[384,485],[392,454],[424,430],[440,408],[463,408],[463,441],[480,490],[463,510],[432,528],[420,545],[420,556],[438,566],[400,592],[370,594],[310,602],[280,612]];
const onBaySand=(x,y)=>{ let on=false; for(let i=0,P=BAY_SAND,j=P.length-1;i<P.length;j=i++){ const [a,c]=P[i],[d,e]=P[j]; if((c>y)!==(e>y)&&x<(d-a)*(y-c)/(e-c)+a) on=!on; } return on; };
function onPlanks(x,y){
  return (PLANKS[G.area]||[]).some(p=>{ let inside=false, near=false;
    for(let i=0,j=p.length-1;i<p.length;j=i++){ const [xi,yi]=p[i], [xj,yj]=p[j];
      if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi) inside=!inside;
      const dx=xj-xi, dy=yj-yi, t=clamp(((x-xi)*dx+(y-yi)*dy)/(dx*dx+dy*dy||1),0,1);
      if(Math.hypot(x-xi-t*dx,y-yi-t*dy)<7) near=true; }
    return inside||near; });
}
/* the cove's grass (world px): by the trail's near side, below the jungle, and before the stream's rocks */
const COVE_GRASS=[[[60,140],[300,200],[370,222],[510,240],[620,300],[560,330],[460,335],[440,320],[470,300],[450,280],[370,250],[310,215],[235,210],[150,195],[120,170]],[[145,240],[280,270],[325,305],[280,345],[400,405],[320,450],[310,490],[200,510],[130,530],[60,580],[0,590],[0,560],[200,470]],
  [[610,365],[640,340],[740,330],[800,335],[760,350],[650,372]],[[180,600],[230,575],[340,585],[340,600],[250,605]]];
const onCoveGrass=(x,y)=>COVE_GRASS.some(P=>{ let on=false; for(let i=0,j=P.length-1;i<P.length;j=i++){ const [a,b]=P[i],[c,d]=P[j]; if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a) on=!on; } return on; });
/* snow under a point (world px), by the place's winter painting */
function snowAt(x,y){ const S=season()==='winter'&&!G.indoors&&typeof SNOW!=='undefined'&&SNOW[G.area]; if(!S) return false;
  if(!S.bits) S.bits=atob(S.d); const i=Math.floor(x/S.c), j=Math.floor(y/S.c); if(i<0||j<0||i>=S.w||j>=S.h) return false;
  const n=j*S.w+i; if(!(S.bits.charCodeAt(n>>3)>>(7-(n&7))&1)) return false;
  const p=G.area==='garden'&&GARDEN.pool; return !(p&&x>p.x&&x<p.x+p.w&&y>p.y&&y<p.y+p.h); }      /* (the pool's ice keeps none) */
function printGround(){
  if(G.indoors) return null; const pl=PLACES[G.area]; if(pl&&pl.room) return null;
  if(G.area==='beach'||G.area==='trail') return onPlanks(G.player.x,G.player.y+9)?null:'sand';      /* (all year: the sand, not its planks; the trail's sand ends, not its boardwalk) */
  if(G.area==='bayside') return onBaySand(G.player.x,G.player.y+9)?'sand':null;
  if(G.area==='seacave') return 'sand'; if(G.area==='grotto') return G.player.x>620?null:'sand';      /* (the sea cave: 98-sea-cave.js; not its jetty) */
  if(G.area==='cove') return onCoveGrass(G.player.x,G.player.y+9)?null:'sand';       /* (it never snows there: its grass keeps no prints) */
  return snowAt(G.player.x,G.player.y+10)?'snow':null;
}
function footPrint(){
  const kind=printGround(); if(!kind||G.swim) return;
  const P=G.player, ax=P.aimX||0, ay=(P.aimX||P.aimY)?P.aimY||0:1, d=Math.hypot(ax,ay)||1; printSide=-printSide;   /* (straight east or west aimY is 0: not "none") */
  const sc=kind==='sand'?placeKait():1;             /* (sand: the beach, where she's drawn smaller) */
  PRINTS.push({area:G.area,x:P.x-ay/d*3.5*sc*printSide,y:P.y+10+ax/d*2*sc*printSide,a:Math.atan2(ay,ax),kind,s:sc,t:G.t,
    bare:!!G.suit,side:printSide});                  /* (bare feet in her bikini: 37-beach.js) */
  if(PRINTS.length>PRINT_MAX) PRINTS.shift();
}
/* under everyone, in the place's px (b at WORLD_ZOOM, cam: the camera) */
function drawPrints(cam){
  PRINTS=PRINTS.filter(p=>G.t-p.t<PRINT_MS&&G.t>=p.t);
  b.save(); b.translate(-cam.x,-cam.y);
  PRINTS.forEach(p=>{ if(p.area!==G.area) return; const age=(G.t-p.t)/PRINT_MS, a=(1-age)*(1-age);
    b.save(); b.translate(p.x,p.y); b.rotate(p.a+Math.PI/2); if(p.s) b.scale(p.s,p.s);
    b.fillStyle=p.kind==='snow'?'rgba(96,116,170,'+(0.62*a)+')':'rgba(150,116,72,'+(0.42*a)+')';
    if(p.bare){                                      /* a bare foot: the ball and heel, the arch narrow on the inside, five toes */
      const sd=p.side||1;
      b.beginPath(); b.ellipse(0.3*sd,-1.6,2.1,2.6,0,0,TAU); b.fill(); b.beginPath(); b.ellipse(0,3.4,1.6,1.8,0,0,TAU); b.fill();
      b.beginPath(); b.ellipse(-0.7*sd,1,0.9,1.6,0,0,TAU); b.fill();
      [[-1.6,-5.4,0.95],[-0.4,-5.9,0.75],[0.7,-5.8,0.65],[1.6,-5.4,0.55],[2.3,-4.7,0.5]].forEach(([x,y,r])=>{ b.beginPath(); b.arc(x*sd,y,r,0,TAU); b.fill(); }); }
    else { b.beginPath(); b.ellipse(0,-1.8,2.6,3.8,0,0,TAU); b.fill(); b.beginPath(); b.ellipse(0,3.6,2.1,1.9,0,0,TAU); b.fill(); }
    b.restore(); });
  b.restore();
}

/* ---------- drifting petals and leaves (over the view, but in the place's own px, so they
   stay put on the ground as the camera moves: drawDrift(ox,oy), the camera in screen px) ----------
   Spring: cherry blossom petals (notched at the tip) and now and then a whole five-petal
   blossom; fall: maple, oak and plain pointed leaves with their veins and stems. Each is a
   little picture baked once (driftPic), tumbling as it falls (squashed as it turns over). */
let DRIFT=[], windT=0, gust=0, driftCam=null;
const DRIFT_KIND={
  spring:{pics:[['petal','#ffe4ee','#f4a6c4',5],['petal','#fff0f5','#f8bcd2',4],['blossom','#ffe8f0','#f2a0c0',1]],n:16,size:[3.2,4.6]},
  fall:{pics:[['maple','#f08a30','#b8401a',3],['maple','#e8502a','#962a14',2],['oak','#d89a3a','#8a5a1e',2],['leaf','#f0b848','#b07020',2],['leaf','#c8602a','#7a3416',2]],n:14,size:[4,6]}};
const DRIFT_PX=40, DRIFT_PICS={};
/* where they blow, and how thickly (the user, Dec 19): cherry blossoms only where there are cherry trees, autumn leaves there and on
   Mount Smoky, and just a few on the dune trail; nowhere else */
const DRIFT_AT={spring:{garden:1,town:1,square:1},fall:{garden:1,town:1,square:1,mountain:1,trail:0.3}};
function leafPath(c,kind){
  c.beginPath();
  if(kind==='petal'){ c.moveTo(0,0.95); c.bezierCurveTo(0.75,0.45,0.66,-0.62,0.22,-0.95); c.lineTo(0,-0.7); c.lineTo(-0.22,-0.95); c.bezierCurveTo(-0.66,-0.62,-0.75,0.45,0,0.95); }
  else if(kind==='maple'){ const R=[[0,-1],[0.13,-0.6],[0.36,-0.74],[0.3,-0.4],[0.86,-0.52],[0.62,-0.2],[0.78,-0.02],[0.4,0.06],[0.46,0.32],[0.12,0.2],[0,0.4]];
    R.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y)); for(let i=R.length-2;i>0;i--) c.lineTo(-R[i][0],R[i][1]); }
  else if(kind==='oak'){ c.moveTo(0,-1); const L=[[0.28,-0.82],[0.2,-0.6],[0.46,-0.46],[0.26,-0.26],[0.5,-0.06],[0.28,0.12],[0.4,0.34],[0.12,0.46],[0,0.55]];
    L.forEach(([x,y],i)=>{ const [px,py]=i?L[i-1]:[0,-1]; c.quadraticCurveTo((px+x)/2+0.14,(py+y)/2,x,y); });
    for(let i=L.length-2;i>=-1;i--){ const [x,y]=i>=0?L[i]:[0,-1], [px,py]=L[i+1]; c.quadraticCurveTo(-((px+x)/2+0.14),(py+y)/2,-x,y); } }
  else { c.moveTo(0,-1); c.quadraticCurveTo(0.62,-0.42,0,0.62); c.quadraticCurveTo(-0.62,-0.42,0,-1); }
  c.closePath();
}
function driftPic(kind,a,z){
  const key=kind+a+z; if(DRIFT_PICS[key]) return DRIFT_PICS[key];
  const S=DRIFT_PX, cv=document.createElement('canvas'); cv.width=cv.height=S; const c=cv.getContext('2d');
  c.translate(S/2,S/2); const R=S*0.46; c.scale(R,R); c.lineJoin='round'; c.lineCap='round';
  const shape=(dx,dy,rot,sc)=>{ c.save(); c.translate(dx,dy); c.rotate(rot); c.scale(sc,sc);
    leafPath(c,kind==='blossom'?'petal':kind);
    const g=c.createLinearGradient(0,1,0,-1); g.addColorStop(0,z); g.addColorStop(0.55,a); g.addColorStop(1,a);
    c.fillStyle=g; c.fill(); c.lineWidth=0.06; c.strokeStyle=z; c.globalAlpha=0.6; c.stroke(); c.globalAlpha=1;
    if(kind==='petal'||kind==='blossom'){ c.strokeStyle='rgba(255,255,255,.55)'; c.lineWidth=0.05; c.beginPath(); c.moveTo(0,0.7); c.lineTo(0,-0.4); c.stroke(); }
    else { c.strokeStyle=z; c.lineWidth=0.06; c.beginPath(); c.moveTo(0,kind==='maple'?0.4:0.6); c.lineTo(0,-0.8);   /* (its midrib, veins and stem) */
      if(kind==='maple'){ c.moveTo(0,0.1); c.lineTo(0.6,-0.4); c.moveTo(0,0.1); c.lineTo(-0.6,-0.4); c.moveTo(0,0.2); c.lineTo(0.36,0.22); c.moveTo(0,0.2); c.lineTo(-0.36,0.22); }
      else for(let i=0;i<3;i++){ const y=-0.4+i*0.3; c.moveTo(0,y+0.12); c.lineTo(0.3,y-0.06); c.moveTo(0,y+0.12); c.lineTo(-0.3,y-0.06); }
      c.stroke(); c.lineWidth=0.08; c.beginPath(); c.moveTo(0,kind==='maple'?0.4:0.6); c.lineTo(0.04,0.98); c.stroke(); }
    c.restore(); };
  if(kind==='blossom'){ for(let i=0;i<5;i++) shape(Math.sin(i*TAU/5)*0.5,-Math.cos(i*TAU/5)*0.5,i*TAU/5,0.52);
    c.fillStyle='#e0608a'; c.beginPath(); c.arc(0,0,0.16,0,TAU); c.fill();
    c.fillStyle='#fff2a0'; for(let i=0;i<6;i++){ c.beginPath(); c.arc(Math.cos(i)*0.2,Math.sin(i)*0.2,0.05,0,TAU); c.fill(); } }
  else shape(0,0,0,1);
  return DRIFT_PICS[key]=cv;
}
function drawDrift(ox,oy){
  const now=performance.now(), dt=Math.min(50,now-(drawDrift.last||now)); drawDrift.last=now;   /* (its own clock: the same speed at any frame rate) */
  const K=DRIFT_KIND[season()], thick=(DRIFT_AT[season()]||{})[G.area]||0, lv=typeof GFX!=='undefined'?(GFX.motes||0)/GFX_TUNED:1;
  if(!K||G.indoors||lv<=0||opWithered()||(PLACES[G.area]&&PLACES[G.area].room)||!thick||['rain','storm','snow'].includes(typeof wxKey==='function'?wxKey():'')){ DRIFT=[]; driftCam=null; return; }
  /* the camera moved, or zoomed: they stay where they were over the ground, and grow and shrink with it (a jump, to another
     place, starts afresh). z: the map's zoom, 1 the usual */
  ox=ox||0; oy=oy||0; const z=viewZ;
  if(driftCam&&driftCam.area===G.area){ const r=z/driftCam.z; if(r!==1||Math.hypot(ox-driftCam.x,oy-driftCam.y)<120) DRIFT.forEach(p=>{ p.x=(p.x+driftCam.x)*r-ox; p.y=(p.y+driftCam.y)*r-oy; }); else DRIFT=[]; }
  else if(driftCam) DRIFT=[];
  driftCam={x:ox,y:oy,area:G.area,z};
  windT-=dt; if(windT<=0){ windT=rnd(5000,11000); gust=1; } gust=Math.max(0,gust-dt/2600);
  const want=Math.round(K.n*thick*Math.min(1.3,lv)*DRAW_W/360/z), wind=(0.018+gust*0.05)*z;             /* (fewer in view the closer it is) */
  if(DRIFT.length>want+4) DRIFT.length=want+4;
  const pick=()=>{ const tot=K.pics.reduce((a,q)=>a+q[3],0); let r=rnd(0,tot); return K.pics.find(q=>(r-=q[3])<0)||K.pics[0]; };
  while(DRIFT.length<want){ const q=pick();
    DRIFT.push({x:rnd(-40,DRAW_W),y:rnd(-20,VIEW_H*0.8),vy:rnd(0.008,0.02),s:rnd(K.size[0],K.size[1])*(q[0]==='blossom'?1.15:1),
      pic:driftPic(q[0],q[1],q[2]),ph:rnd(0,TAU),sp:rnd(0.6,1.4),spin:rnd(-0.004,0.004),r:rnd(0,TAU),tilt:rnd(0,TAU),ts:rnd(0.0015,0.004)}); }
  b.save(); b.imageSmoothingEnabled=true;
  DRIFT.forEach(p=>{ p.x+=(wind*p.sp+Math.sin(G.t/600+p.ph)*0.012*z)*dt; p.y+=(p.vy+Math.cos(G.t/500+p.ph)*0.006)*z*dt;
    p.r+=p.spin*dt*(1+gust*3); p.tilt+=p.ts*dt*(1+gust*2);
    /* off an edge: back in on the side the wind brings them from (or the one the camera's heading to) */
    if(p.x>DRAW_W+40){ p.x=rnd(-60,-10); p.y=rnd(-20,VIEW_H*0.7); }
    else if(p.x<-80) p.x+=DRAW_W+110;
    if(p.y>VIEW_H+30){ p.y=rnd(-40,-10); p.x=rnd(-40,DRAW_W); }
    else if(p.y<-60) p.y+=VIEW_H+80;
    const fl=Math.cos(p.tilt);                               /* (turning over as it falls: its back a little darker) */
    b.save(); b.translate(p.x,p.y); b.rotate(p.r); b.scale(1,Math.max(0.18,Math.abs(fl)));
    b.globalAlpha=fl<0?0.78:0.92; const w=p.s*2.2*z;
    b.drawImage(p.pic,-w/2,-w/2,w,w);
    b.restore(); });
  b.restore();
}
