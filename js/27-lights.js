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
/* lights by place, in that place's px. Each comes from something painted there that gives light (the user, Dec 18: nothing
   glowing for no reason): a lamp, a lantern, a lit window, a flame.
   - a lamp or flame: x, y, radius, colour, strength (a), flicker (fl), how bright its middle is (core, 1 by default), and
     its glow drawn gy above where it lights the ground (a lamp up on a post: lampPost gives both, the lamp and the pool of
     light at its foot)
     its foot (foot), when she can stand right before it: its glow isn't laid over her then (lightHid; hid: a light's own say of how much shows)
   - a window: p, its panes' corners, lit from inside (lit(...)): the panes themselves, and a little of their light round them
   Windows whose rooms would be dark (attics, the empty houses of the Back Lane) aren't listed. */
const PANE='#ffcf7a';
const lit=(p,a=0.75,col=PANE)=>{ const X=p.map(q=>q[0]), Y=p.map(q=>q[1]), x0=Math.min(...X), x1=Math.max(...X), y0=Math.min(...Y), y1=Math.max(...Y);
  return {p,x:(x0+x1)/2,y:(y0+y1)/2,r:Math.max(x1-x0,y1-y0)*1.15,a,col}; };
/* (all of its light comes from the lamp itself: a second pool of it round the post's foot looked like something glowing down there: the user, Dec 27) */
const lampPost=(x,y)=>[{x,y,r:24,col:'#ffd890',a:1,core:2.4,fl:1},{x,y,r:64,col:'#ffcf88',a:0.55,core:0.1,fl:1}];
const LIGHTS={
  garden:[lit([[619,203],[632,207],[632,219],[619,215]],0.95),lit([[691,219],[707,223],[707,245],[691,239]],0.95),   /* the house's windows */
    /* (no pools of light on boards or steps, here or at the boutique or the Toad: only what gives light glows: the user, Dec 27) */
    {x:300,y:698,r:84,col:'#6ad8ff',a:0.85},{x:432,y:702,r:90,col:'#6ad8ff',a:0.85},{x:565,y:698,r:84,col:'#6ad8ff',a:0.85}],   /* the pool's underwater lights */
  bayside:[...lampPost(797.9,197.5),...lampPost(942.3,263.5)],      /* (its two lamps) */
  square:[...lampPost(274.5,478),...lampPost(545,434),               /* (its new painting, Dec 20: the lamps, the church's long windows, the clinic's) */
    lit([[51.9,297.8],[54.2,288.3],[59.9,283.8],[65.6,290.2],[68.2,301.6],[68.2,340.3],[51.9,330.4]],0.75),lit([[104.6,321.7],[107.2,313.3],[112.9,309.9],[119.0,316.4],[122.0,328.1],[122.0,369.1],[104.6,361.5]],0.75),lit([[164.1,327.4],[166.7,320.5],[171.3,317.5],[175.8,323.6],[177.3,331.9],[177.3,367.5],[164.1,372.8]],0.75),lit([[241.8,248.5],[244.4,243.2],[247.5,241.3],[250.9,245.5],[252.8,252.3],[252.8,269.4],[241.8,273.6]],0.75),lit([[278.5,289.5],[281.2,283.0],[284.2,280.8],[288.0,286.1],[289.9,295.2],[289.9,327.4],[278.5,330.4]],0.75),lit([[471.1,295.3],[486.3,302.3],[486.3,328.1],[471.1,321.1]],0.75),lit([[547.3,328.1],[563.7,334.0],[563.7,358.6],[547.3,351.6]],0.75),lit([[601.2,325.8],[618.8,318.8],[618.8,346.9],[601.2,353.9]],0.75),lit([[652.7,302.3],[670.3,294.1],[670.3,325.8],[652.7,332.8]],0.75),lit([[628.1,227.3],[644.5,221.5],[644.5,243.8],[628.1,248.4]],0.6)],
  beach:[ /* the boutique's windows: under the left and middle awnings, the door's glass and the light over it, the side wall's, the gable's */
    lit([[464,194],[488,199],[488,222],[464,210]],0.85),lit([[527,226],[549,234],[549,257],[527,243]],0.85),lit([[502,206],[513,211],[513,234],[502,228]],0.75),lit([[498,189],[515,197],[515,205],[498,197]],0.6),
    lit([[575,227],[600,224],[600,239],[575,253]],0.85),lit([[646,187],[657,181],[657,209],[646,214]],0.75),lit([[503,145],[511,149],[511,161],[503,157]],0.6),],
  mountain:[lit([[672,638],[684,639],[684,655],[672,653]],0.85),lit([[725,647],[731,648],[731,665],[725,664]],0.85),lit([[737,649],[743,650],[743,666],[737,666]],0.85)],   /* the cabin's */
  swamp:[{x:687.5,y:222.5,r:46,col:'#ffb860',a:1,fl:1,core:1.6},                                      /* the lantern on the old house's porch, and its windows (there's smoke from its stove) */
    lit([[722,209],[744,212],[744,245],[722,241]],0.8),lit([[905,209],[923,204],[923,240],[905,246]],0.8),lit([[953,186],[968,182],[968,215],[953,220]],0.8)],
  wellbottom:[{x:240,y:36,r:96,col:'#b4ccf4',a:0.85},{x:240,y:150,r:120,col:'#b4ccf4',a:0.42},{x:240,y:270,r:92,col:'#a8c0ea',a:0.26}],      /* (down the well: the moon up in its mouth, and what of it comes down) */
  crawl:[{x:452,y:78,r:84,col:'#ffd890',a:0.85},{x:460,y:178,r:78,col:'#ffd890',a:0.5},{x:468,y:262,r:64,col:'#ffd890',a:0.26},      /* (between the floorboards overhead, and its shafts) */
    {x:236,y:120,r:66,col:'#b4ccf4',a:0.78},{x:642,y:112,r:46,col:'#dcf0cc',a:0.72}],      /* (the moon through the lane's wall; the garden's daylight round the tomato vine) */
  playroom:[[140,444,466],[198,264,290],[427,196,216],[805,300,326]].map(([x,y,foot])=>({x,y,foot,r:56,col:'#ffd98c',a:0.82})),      /* (its glowing mushrooms) */
  /* under the Heartwood: mushrooms, the pale hands hanging in their hall, and at the other side of the well what comes through its roof, its way on and the blue moss (rootfall's: its shaft goes by the hour, 89-dungeons.js) */
  rootfall:[[493,340,362],[100,492,512],[492,658,678]].map(([x,y,foot])=>({x,y,foot,r:46,col:'#9cf0b8',a:0.55,core:0.1})),
  mossgarden:[[182,124,148],[218,160,180],[428,130,150],[386,158,180],[506,135,155],[525,207,230],[72,477,492],[216,563,580],[411,555,574]].map(([x,y,foot])=>({x,y,foot,r:36,col:'#a8f0bc',a:0.5,core:0.1})),
  knots:[[558,443,458],[408,425,440]].map(([x,y,foot])=>({x,y,foot,r:26,col:'#a8f0bc',a:0.5,core:0.12})),
  handshall:[[227,160,42],[295,137,34],[394,150,42],[430,96,28],[552,150,40],[500,114,28],[672,200,38],[705,113,28],[728,162,40],[815,132,28]].map(([x,y,r])=>({x,y,r,col:'#d2e6d2',a:0.55,core:0.2})),
  otherside:[{x:158,y:82,r:58,col:'#bcdcf0',a:0.7,core:0.4},{x:303,y:64,r:78,col:'#bcdcf0',a:0.8,core:0.4},{x:448,y:138,r:74,col:'#cfe2ee',a:0.8,core:0.4},{x:430,y:192,r:56,col:'#cfe2ee',a:0.5,core:0.2},
    ...[[426,318],[472,204],[332,432],[52,262],[198,447]].map(([x,y])=>({x,y,r:32,col:'#8cc8dc',a:0.45,core:0.2}))],
  /* the catacombs: every flame painted there (the stair's niches; the gallery's sconces and candelabra; the chapel's altar and the one lit stick, and its windows; the library's three
     wheels of candles, sconces, corridor and desk; the hearts' room but its violet braziers, which are 93-catacombs.js's; the banquet's stands and table) */
  catstair:[{x:270,y:26,r:96,col:'#b4ccf4',a:0.75,core:0.5},...[[164,188],[375,186],[99,242],[440,242],[33,339],[505,334],[73,456],[467,457],[31,533],[504,529]].map(([x,y,r=40])=>({x,y,r,col:'#ffc070',a:0.85,fl:1,core:1.1}))],
  gallery:[...[[114,176,34],[5,276,34],[257,152,38],[392,152,38],[568,152,38],[701,152,38],[848,179,34],[954,276,34],[155,183,52],[802,183,52],[95,385,62],[865,385,62]].map(([x,y,r=40])=>({x,y,r,col:'#ffc070',a:0.85,fl:1,core:1.1}))],
  chapel:[lit([[292,197],[292,107],[298,79],[317,52],[328,48],[342,56],[359,79],[364,107],[364,198]],0.42,'#c0b4ff'),{x:328,y:236,r:74,col:'#b0a4f4',a:0.4,core:0.1},lit([[550,205],[567,193],[567,300],[550,310]],0.3,'#a890e8'),...[[302,225,40],[356,223,40],[267,198,42],[390,197,42],[397,348,54]].map(([x,y,r=40])=>({x,y,r,col:'#ffc070',a:0.85,fl:1,core:1.1}))],
  library:[...[[295,90,60],[480,90,60],[664,90,60],[171,260],[390,219],[568,219],[788,257],[449,195,24],[511,195,24],[336,316,46,0.65],[309,368,46,0.65]].map(([x,y,r=36,a=0.85])=>({x,y,r,col:'#ffc070',a,fl:1,core:1.1}))],
  heartsdoor:[...[[87,214],[13,321],[154,176],[466,176],[573,254]].map(([x,y,r=38])=>({x,y,r,col:'#ffc070',a:0.85,fl:1,core:1.1}))],
  banquet:[{x:480,y:186,r:92,col:'#ff9a48',a:0.9,fl:1,hid:()=>hearthHid()},...[[179,140],[400,140],[560,140],[781,140],[90,195,50],[867,194,50],[396,202,32],[593,199,32],[435,104,30],[524,104,30]].map(([x,y,r=46])=>({x,y,r,col:'#ffc070',a:0.85,fl:1,core:1.1}))],
  /* the Fermata: her ghost lanterns, and in the galley its two (one still burns yellow), the stove's fire; the candle by the log */
  shipdeck:[[362,75],[719,123],[113,277],[683,419]].map(([x,y])=>({x,y,r:62,col:'#a8ffcc',a:0.85,core:0.7,fl:1})),
  gundeck:[[319,96],[657,156],[113,281],[609,402]].map(([x,y])=>({x,y,r:62,col:'#a8ffcc',a:0.85,core:0.7,fl:1})).concat([{x:65,y:40,r:34,col:'#a8ffcc',a:0.6,core:0.5,fl:1}]),
  galley:[{x:236.5,y:77,r:88,col:'#ffd890',a:0.85,core:0.6,fl:1},{x:318.6,y:138,r:62,col:'#a8ffcc',a:0.8,core:0.6,fl:1},{x:154,y:174,r:64,col:'#ff8a3a',a:0.8,core:0.9,fl:1},{x:158,y:214,r:52,col:'#ff9a4a',a:0.4,core:0.15,fl:1}],
  hold:[{x:657,y:146,r:70,col:'#a8ffcc',a:0.85,core:0.7,fl:1}],
  quarterdeck:[[487,58],[722,79]].map(([x,y])=>({x,y,r:72,col:'#a8ffcc',a:0.9,core:0.7,fl:1})).concat([{x:809.6,y:248,r:52,col:'#ffd890',a:0.85,core:0.8,fl:1}]),
  nest:[[876,222,42],[902,452,42],[796,242,24],[200,171,24],[244,195,20],[724,192,20]].map(([x,y,r])=>({x,y,r,col:'#c8f0a0',a:0.5,core:0.12})),
};
/* what's painted glowing all along a place, as one soft picture (tools/build_root_glow.py: the Heartwood's veins, down among its roots), the dark thinned
   under it and laid on as light, coming and going as slowly as something breathing asleep */
const PLACE_GLOW={rootfall:0,mossgarden:0.7,knots:1.4,nest:2.1}, PLACE_GLOW_IMG={};
function placeGlow(area){ if(PLACE_GLOW[area]===undefined) return null; for(const k in PLACE_GLOW_IMG) if(k!==area) delete PLACE_GLOW_IMG[k];
  const im=PLACE_GLOW_IMG[area]||(PLACE_GLOW_IMG[area]=fetchImg('assets/sprites/glow_'+area+'.webp')); return im.complete&&im.naturalWidth?{im,a:0.62+0.38*Math.sin(G.t/1900+PLACE_GLOW[area])}:null; }
const lightsK=()=>clamp((GFX.lights||0)/GFX_TUNED,0,1.3);
/* how much the lights show: nothing by day, all of it at night (from the tint's strength) */
function nightK(t){
  const h=G.clock/60; if(!(h>=sunsetHour()-0.4||h<6.6)) return 0;
  return clamp((t.a-0.3)/0.4,0,1)*lightsK();
}
/* strings of little lights painted along the eaves (the village's in winter: tools/town_winter.py): their glow is one picture, laid over
   that part of the painting (x,y,w,h in the place's px), the darkness thinned under it */
const STRING_LIGHTS={town:{season:'winter',src:'assets/sprites/string_lights.webp',x:22.5,y:126.5625,w:686.25,h:253.125}};
function stringLights(area){ const S=STRING_LIGHTS[area]; if(!S||season()!==S.season) return null; if(!S.img) S.img=fetchImg(S.src); return S.img.complete&&S.img.naturalWidth?S:null; }
function lightsHere(area){
  const L=area==='garden'&&openingOn()&&!OP.fire&&!opIs('morning')?[]:(LIGHTS[area]||[]).slice();      /* (nobody home: 48-opening.js) */
  if(typeof cartLights==='function') L.push(...cartLights(area));      /* (Panama's cart's lantern: 79-panama.js) */
  if(area==='garden'&&typeof heartwoodLights==='function') L.push(...heartwoodLights());   /* (the Heartwood's glow: 44-trees.js) */
  if(area==='garden'&&yardOn('lantern')){ const [x,y]=DECOR_SPOT.lantern; L.push({x,y:y-38,r:84,col:'#ffcf80',a:0.8,fl:1,core:0.15},{x,y:y-38,r:13,col:'#ffa848',a:1.1,fl:1,core:2.6}); }   /* (the flame in its firebox, and its light) */
  if(typeof festBooth==='function'&&festBooth()&&area===festArea()) L.push({x:FEST_BOOTH.x,y:FEST_BOOTH.y,r:70,col:'#ffd080',a:0.9,fl:1});
  return L;
}
/* (how much of a light with a foot she's standing before, 0 to 1: the glow would wash her face out) */
function lightHid(l){ const P=G.player, k=placeKait(), y=P.y+12; if(!l.foot||y<l.foot||y-66*k>l.y) return 0; return clamp((24*k-Math.abs(P.x-l.x))/(12*k),0,1)*clamp((y-l.foot)/6,0,1); }
let rimCap=null;                       /* (where Kaitlyn was drawn this frame: rimCapture) */
function rimCapture(sx,sy,k){ rimCap={tf:b.getTransform(),sx,sy,k:k||1,t:G.t}; }   /* (k: her size there, place px to hers) */
const LM=document.createElement('canvas'), LMC=LM.getContext('2d');
const RIM=document.createElement('canvas'), RIMC=RIM.getContext('2d'), GLB=document.createElement('canvas'), GLBC=GLB.getContext('2d');
/* the hour's tint, with the lights cut out of it, then their glow (c: the view, in screen px;
   cam: the camera in the place's px, drawn at ZV) */
function nightView(c,cam,area){
  const t=tintAt(G.clock/60), k=nightK(t);
  if(k<=0.01||t.a<0.002){ tintView(c); return; }
  const P=G.player, z=ZV, toS=(x,y)=>[(x-cam.x)*z,(y-cam.y)*z];
  const fl=(L,i)=>L.fl?1+0.05*Math.sin(G.t/97+i*2.1)+0.03*Math.sin(G.t/41+i):1;
  const L=lightsHere(area).map((l,i)=>({...l,r:l.r*fl(l,i)}));
  /* the darkness, at half the view's resolution, with soft holes where the lights are */
  const W=Math.round(SCR_W*SC/2), H=Math.round(VIEW_H*SC/2), s=W/SCR_W;
  if(LM.width!==W||LM.height!==H){ LM.width=W; LM.height=H; }
  LMC.globalCompositeOperation='source-over'; LMC.globalAlpha=1;
  LMC.fillStyle='rgb('+t.rgb.join(',')+')'; LMC.fillRect(0,0,W,H);
  LMC.globalCompositeOperation='destination-out';
  const panes=(c,l,k0)=>{ c.beginPath(); l.p.forEach((q,i)=>{ const [x,y]=toS(q[0],q[1]); i?c.lineTo(x*k0,y*k0):c.moveTo(x*k0,y*k0); }); c.closePath(); c.fill(); };
  L.forEach(l=>{ const [x,y]=toS(l.x,l.y), r=l.r*z; l.off=x<-r||y<-r||x>SCR_W+r||y>VIEW_H+r;
    if(l.off) return;
    if(l.p){ LMC.fillStyle='rgba(0,0,0,'+Math.min(0.97,(0.35+0.65*l.a)*k)+')'; panes(LMC,l,s); }
    const g=LMC.createRadialGradient(x*s,y*s,0,x*s,y*s,r*s), a=Math.min(1,l.a*k)*(l.p?0.45:1);
    g.addColorStop(0,'rgba(0,0,0,'+(a*0.92)+')'); g.addColorStop(0.45,'rgba(0,0,0,'+(a*0.6)+')'); g.addColorStop(1,'rgba(0,0,0,0)');
    LMC.fillStyle=g; LMC.beginPath(); LMC.arc(x*s,y*s,r*s,0,TAU); LMC.fill(); });
  const G1=stringLights(area), [gx,gy]=G1?toS(G1.x,G1.y):[0,0];
  if(G1){ LMC.globalAlpha=0.8*k; LMC.drawImage(G1.img,gx*s,gy*s,G1.w*z*s,G1.h*z*s); LMC.globalAlpha=1; }
  const G2=placeGlow(area), g2=G2&&(()=>{ const u=G2.im.naturalWidth/PLACES[area].w, x0=Math.max(0,cam.x), y0=Math.max(0,cam.y), w=Math.min(PLACES[area].w,cam.x+SCR_W/z)-x0, h=Math.min(PLACES[area].h,cam.y+VIEW_H/z)-y0;      /* (only what's in view of it) */
    if(!(w>1&&h>1)) return null; const lay=(c,q)=>c.drawImage(G2.im,x0*u,y0*u,w*u,h*u,(x0-cam.x)*z*q,(y0-cam.y)*z*q,w*z*q,h*z*q), H1=SHADE.her;
    if(!H1||c.canvas!==b.canvas||!H1.w||!H1.h) return lay;
    /* (what of her shows is cut out of it, as propShade keeps it: a mushroom behind her shone through her) */
    /* (the box on the darkness's whole px, so no edge of it shows) */
    const T=c.getTransform(), dn=(v,e,a)=>Math.floor((v-e)/a*s)/s, up=(v,e,a)=>Math.ceil((v-e)/a*s)/s, bx=dn(H1.x0,T.e,T.a), by=dn(H1.y0,T.f,T.d), bw=up(H1.x0+H1.w,T.e,T.a)-bx, bh=up(H1.y0+H1.h,T.f,T.d)-by;
    const X0=Math.round(bx*T.a+T.e), Y0=Math.round(by*T.d+T.f), W1=Math.round(bw*T.a), H2=Math.round(bh*T.d);
    if(GLB.width<W1||GLB.height<H2){ GLB.width=Math.max(GLB.width,W1); GLB.height=Math.max(GLB.height,H2); }
    GLBC.setTransform(1,0,0,1,0,0); GLBC.clearRect(0,0,W1,H2); GLBC.setTransform(T.a,0,0,T.d,T.e-X0,T.f-Y0); lay(GLBC,1);
    GLBC.setTransform(1,0,0,1,0,0); GLBC.globalCompositeOperation='destination-out'; GLBC.drawImage(SHADE.m,0,0,H1.w,H1.h,H1.x0-X0,H1.y0-Y0,H1.w,H1.h); GLBC.globalCompositeOperation='source-over';
    return (c,q)=>{ c.save(); c.beginPath(); c.rect(-99,-99,(SCR_W+198),(VIEW_H+198)); c.rect(bx*q,by*q,bw*q,bh*q); c.clip('evenodd'); lay(c,q); c.restore(); c.drawImage(GLB,0,0,W1,H2,bx*q,by*q,bw*q,bh*q); }; })();
  if(g2){ LMC.globalAlpha=(0.55+0.4*G2.a)*k; g2(LMC,s); LMC.globalAlpha=1; }
  c.save(); c.globalCompositeOperation='multiply'; c.globalAlpha=t.a; c.drawImage(LM,0,0,SCR_W,VIEW_H); c.restore();
  if(G1){ c.save(); c.globalCompositeOperation='lighter'; c.globalAlpha=k*(0.62+0.05*Math.sin(G.t/900)); c.drawImage(G1.img,gx,gy,G1.w*z,G1.h*z); c.restore(); }
  if(g2){ c.save(); c.globalCompositeOperation='lighter'; c.globalAlpha=Math.min(1,k)*(0.07+0.2*G2.a); g2(c,1); c.restore(); }
  /* the lights' own colour, laid on as light */
  L.forEach(l=>{ if(l.off) return; const [x,y]=toS(l.x,l.y+(l.gy||0)), hid=(l.foot?1-0.85*lightHid(l):1)*(l.hid?l.hid():1);
    if(l.p){ c.save(); c.globalAlpha=Math.min(0.8,0.5*l.a*k); c.fillStyle=l.col; panes(c,l,1); c.restore();          /* (the panes lit up, their bars still showing) */
      glowAt(x,y,l.r*z*1.5,l.col,Math.min(0.6,0.3*l.a*k)); glowAt(x,y,l.r*z*0.6,'#fff0c8',Math.min(0.5,0.26*l.a*k)); return; }
    if(l.soft){ const R=l.r*z*0.95, g=c.createRadialGradient(x,y,0,x,y,R), q=a=>hexA(l.col,a*Math.min(1,l.a*k)); g.addColorStop(0,q(0.17)); g.addColorStop(0.25,q(0.14)); g.addColorStop(0.55,q(0.055)); g.addColorStop(1,q(0));      /* (her light in the dark, 89-dungeons.js: a true gradient, as the little glow picture blown up this big showed its squares) */
      c.save(); c.globalCompositeOperation='lighter'; c.fillStyle=g; c.fillRect(x-R,y-R,R*2,R*2); c.restore(); return; }
    const c0=l.core===undefined?1:l.core;
    glowAt(x,y,l.r*z*(c0>1?1.3:0.95),l.col,hid*Math.min(0.9,0.32*l.a*k*Math.max(1,c0*0.75))); glowAt(x,y,l.r*z*(c0>1?0.45:0.3),'#fff4d8',hid*Math.min(0.85,0.22*c0*l.a*k)); });   /* (a small bright one: a window, a flame) */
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
  /* (the box round her: as big as she's drawn here: measured, she reaches 10 of her own px each side of her feet, 55 up and none down, so 36, 84 and 16; never more than it was, 520 x 640. On a phone that's a ninth of it) */
  const u=Math.hypot(C.tf.a,C.tf.b), hx=Math.min(260,Math.ceil(36*u)), up=Math.min(560,Math.ceil(84*u)), dn=Math.min(80,Math.ceil(16*u));
  const at=C.tf.transformPoint(new DOMPoint(C.sx,C.sy)), bx=Math.max(0,Math.floor(at.x-hx)), by=Math.max(0,Math.floor(at.y-up)), bw=Math.min(W-bx,2*hx), bh=Math.min(H-by,up+dn);
  if(bw<=0||bh<=0) return;
  RIMC.setTransform(1,0,0,1,0,0); RIMC.globalCompositeOperation='source-over'; RIMC.clearRect(bx,by,bw,bh);
  RIMC.setTransform(C.tf); drawKaitlyn(RIMC,C.sx,C.sy,P.dir,P.animT||0,false,P.moving);
  /* the light's spot, in the canvas's own px (through the scene's transform at that point) */
  const lp=C.tf.transformPoint(new DOMPoint(C.sx+(best.x-P.x)/C.k,C.sy+(best.y-P.y)/C.k)), D=Math.hypot(at.x-lp.x,at.y-lp.y), R=D+70;
  RIMC.setTransform(1,0,0,1,0,0); RIMC.globalCompositeOperation='source-in';
  const g=RIMC.createRadialGradient(lp.x,lp.y,0,lp.x,lp.y,R);
  g.addColorStop(0,best.col); g.addColorStop(clamp((D-90)/R,0.02,0.9),best.col); g.addColorStop(1,'rgba(0,0,0,0)');   /* (bright on the side facing it, gone across her) */
  RIMC.fillStyle=g; RIMC.fillRect(bx,by,bw,bh);
  /* (only what of her shows: what a prop in front covers is gone from SHADE.m, propShade in 02-world.js) */
  if(SHADE.her&&c.canvas===b.canvas){ const H1=SHADE.her; RIMC.save(); RIMC.beginPath(); RIMC.rect(bx,by,bw,bh); RIMC.clip(); RIMC.globalCompositeOperation='destination-in'; RIMC.drawImage(SHADE.m,0,0,H1.w,H1.h,H1.x0,H1.y0,H1.w,H1.h); RIMC.restore(); }
  RIMC.globalCompositeOperation='source-over';
  c.save(); c.setTransform(1,0,0,1,0,0); c.globalCompositeOperation='lighter'; c.globalAlpha=clamp(0.42*bf*k*best.a,0,0.34);
  c.drawImage(RIM,bx,by,bw,bh,bx,by,bw,bh); c.restore();
}
