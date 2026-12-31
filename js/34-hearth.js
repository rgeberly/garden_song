/* ================================================================
   THE HOUSE'S FIRES
   The house is painted twice (the art folder's maps/house interior and house interior
   (fires)): the lit one's fires, candles and lamps, where it differs from the plain one, are
   assets/sprites/house_fire.webp (build_art.py). Each fire here (HOUSE_FIRES, in the
   painting's own px, 864 x 1152) is drawn from it over the plain painting when it's lit
   (fireLit), flickering on its own (fireFlick); the hearth's flames also dance (drawn again,
   stretched and swaying, as light) and throw embers. In the evening and at night the room
   dims (houseDim) except round whatever is lit, and the lit ones glow warm over everyone.
   ================================================================ */
const HOUSE_PAINT_W=864;                      /* (the painting's width: its px to the house's, HOUSE.w/HOUSE_PAINT_W) */
/* kind: hearth, stove, lamp or candle; [x0,y0,x1,y1] the part of the lit painting to draw;
   the flame's middle (fx,fy) and the light's reach (r), painting px */
const HOUSE_FIRES=[
  {kind:'hearth', box:[470,268,594,462], fx:533, fy:350, r:300},
  {kind:'stove',  box:[624,434,670,472], fx:646, fy:454, r:120},
  {kind:'lamp',   box:[404,182,456,258], fx:430, fy:214, r:150},       /* the lantern by the window */
  {kind:'lamp',   box:[352,280,412,336], fx:384, fy:300, r:120},       /* by the bed */
  {kind:'lamp',   box:[700,376,740,422], fx:720, fy:396, r:130},       /* on the right wall */
  {kind:'candle', box:[504,190,534,230], fx:519, fy:204, r:60},        /* on the mantel */
  {kind:'candle', box:[600,196,616,212], fx:608, fy:203, r:46},
  {kind:'candle', box:[444,220,468,240], fx:456, fy:230, r:46},
  {kind:'candle', box:[236,490,270,518], fx:253, fy:503, r:60},        /* on the shelves */
  {kind:'candle', box:[240,566,256,586], fx:248, fy:576, r:44},
  {kind:'candle', box:[244,614,266,640], fx:255, fy:627, r:50}];
const FIRE_COL={hearth:'#ff9a3a', stove:'#ff8a3a', lamp:'#ffc070', candle:'#ffcf80'};
const IMG_FIRE=new Image(); let fireAsked=false;
function fireImg(){ if(!fireAsked){ fireAsked=true; fetchImg('assets/sprites/house_fire.webp',IMG_FIRE); } return imgOk(IMG_FIRE)?IMG_FIRE:null; }
const hourNow=()=>(G.clock/60)%24;
/* the room's dimming: none by day, deepening from 6 PM to 9 PM, lifting from 6 to 8 AM */
const HOUSE_DIM=0.5;
function houseDim(){ const h=G.clock/60;
  return HOUSE_DIM*(h>=18?clamp((h-18)/3,0,1):h<8?clamp((8-h)/2,0,1):0); }
const wetDay=()=>{ const w=typeof wxKey==='function'?wxKey():''; return w==='rain'||w==='storm'||w==='snow'||w==='fog'; };
/* lit or not: the hearth always but on a summer's day; lamps and candles from 5 PM till morning,
   and on a grey day; the stove at breakfast and supper time */
function fireLit(f){
  if(openingOn()&&!opIs('morning')) return OP.fire&&f.kind==='hearth';      /* (a cold, empty house, till she lights the fire for Dizzy) */
  const h=hourNow(), dark=h>=17||h<7;
  if(f.kind==='hearth') return !(season()==='summer'&&h>=7&&h<18);
  if(f.kind==='stove') return (h>=6&&h<9)||(h>=17&&h<20);
  return dark||wetDay();
}
/* each fire's own flicker, 0..1 around ~0.85 (two waves and a little jitter) */
function fireFlick(i,kind){
  const t=G.t, q=kind==='hearth'?1:kind==='candle'?1.6:0.6;
  return clamp(0.84+0.08*Math.sin(t/(90/q)+i*1.7)+0.06*Math.sin(t/(37/q)+i*4.1)+(kind==='hearth'?0.05*Math.sin(t/23+i):0),0,1);
}
/* embers rising from the hearth (painting px) */
const EMBERS=[]; let emberT=0;
function updateEmbers(dt,f){
  emberT-=dt;
  if(emberT<=0){ emberT=rnd(90,260); EMBERS.push({x:f.fx+rnd(-28,28),y:f.fy+rnd(-4,18),vx:rnd(-0.012,0.012),vy:-rnd(0.03,0.07),t:0,life:rnd(700,1500),s:rnd(1.2,2.6)}); }
  for(let i=EMBERS.length-1;i>=0;i--){ const e=EMBERS[i]; e.t+=dt; e.x+=e.vx*dt+Math.sin((e.t+i*90)/160)*0.15; e.y+=e.vy*dt; if(e.t>e.life) EMBERS.splice(i,1); }
}
/* the lit parts, under everyone (pk: house px per painting px; at(x,y): a house point on screen) */
let fireLastT=0;
function drawFiresUnder(at,k,pk){
  const dt=clamp(G.t-fireLastT,0,50); fireLastT=G.t;
  const im=fireImg(); if(!im) return;
  const s=im.naturalWidth/HOUSE_PAINT_W;
  HOUSE_FIRES.forEach((f,i)=>{
    if(!fireLit(f)) return;
    const [x0,y0,x1,y1]=f.box, [dx,dy]=at(x0*pk,y0*pk), dw=(x1-x0)*pk*k, dh=(y1-y0)*pk*k, a=fireFlick(i,f.kind);
    b.save(); b.globalAlpha=a; b.drawImage(im,x0*s,y0*s,(x1-x0)*s,(y1-y0)*s,dx,dy,dw,dh);
    if(f.kind==='hearth'){
      /* the flames again, as light, stretched up from their foot and swaying, twice */
      const fy0=f.fy+34, [bx,by]=at(f.fx*pk,fy0*pk);
      b.globalCompositeOperation='lighter';
      for(let j=0;j<2;j++){ const ph=G.t/(140+j*60)+j*2;
        b.globalAlpha=0.22+0.1*Math.sin(ph*1.3);
        b.save(); b.translate(bx,by); b.transform(1,0,Math.sin(ph)*0.08,1,0,0); b.scale(1+0.03*Math.sin(ph*0.7),1+0.1*Math.sin(ph)+0.05);
        b.drawImage(im,(f.fx-44)*s,(f.fy-62)*s,88*s,96*s,-44*pk*k,-96*pk*k,88*pk*k,96*pk*k); b.restore(); }
      updateEmbers(dt,f);
      EMBERS.forEach(e=>{ const [ex,ey]=at(e.x*pk,e.y*pk), q=e.t/e.life;
        glowAt(ex,ey,e.s*4*k,'#ffb050',0.5*(1-q)); b.globalAlpha=0.9*(1-q); b.fillStyle=q<0.4?'#fff0b0':'#ff9040'; b.fillRect(ex-0.5,ey-0.5,1.2,1.2); }); }
    b.restore(); });
}
/* the lit fires on a prop (a candle on the shelves), drawn again over it once it's drawn in step
   with everyone (02-world.js propEnts): x,y,w,h its rect in painting px */
function drawFiresIn(at,k,pk,x,y,w,h){
  const im=fireImg(); if(!im) return;
  const s=im.naturalWidth/HOUSE_PAINT_W;
  HOUSE_FIRES.forEach((f,i)=>{
    if(f.kind==='hearth'||!fireLit(f)) return;
    const [x0,y0,x1,y1]=f.box; if(x1<x||x0>x+w||y1<y||y0>y+h) return;
    const [dx,dy]=at(x0*pk,y0*pk);
    b.save(); b.globalAlpha=fireFlick(i,f.kind); b.drawImage(im,x0*s,y0*s,(x1-x0)*s,(y1-y0)*s,dx,dy,(x1-x0)*pk*k,(y1-y0)*pk*k); b.restore(); });
}
/* the Bistro's oven and the Tipsy Toad's fireplace (Dec 18; the user: like the hearth at home): their flames, a seamless loop in
   the painting's own colours (tools/build_waters.py: fire_<room>.webp, FIRES), laid in the mouth under everyone, with embers; then its light, flickering
   on the bricks and the floor before it, over everyone (ROOM_FIRE: where embers rise from, and the glows: middle, reach, strength, colour). at(x,y): a painting px on screen; s: screen px each */
const ROOM_FIRE={
  cabin:{ember:[454,462,282,290], top:250, glow:[[458,280,64,0.24,'#ff9a3a'],[459,282,22,0.2,'#ffe0a0'],[432,300,130,0.12,'#ff8a3a']]},      /* (Gerald's) */
  banquet:{ember:[1046,1114,400,428], top:350, glow:[[1080,418,120,0.24,'#ff9a3a'],[1080,424,46,0.2,'#ffe0a0'],[1080,486,230,0.12,'#ff8a3a']]},      /* (the hall under the graveyard: lit, as it is in Dracula's scene; the user, Dec 30) */
  cafe:{ember:[726,758,272,284], top:254, glow:[[742,281,70,0.22,'#ff9a3a'],[742,281,26,0.2,'#ffe0a0'],[716,305,150,0.10,'#ff8a3a']]},
  bar:{ember:[212,226,505,524], top:462, glow:[[220,515,64,0.24,'#ff9a3a'],[219,518,24,0.2,'#ffe0a0'],[292,552,150,0.13,'#ff8a3a']]}};
const roomFire=area=>typeof FIRES!=='undefined'&&FIRES[area]&&ROOM_FIRE[area]?FIRES[area]:null;
const OVEN_EMBERS=[], FIRE_IMGS={}; let ovenLast=0, ovenT=0, ovenIn='';
const ovenFlick=()=>clamp(0.82+0.09*Math.sin(G.t/95)+0.07*Math.sin(G.t/41+2)+0.04*Math.sin(G.t/23+1),0,1);
function drawRoomFire(area,at,s){
  const O=roomFire(area), R=ROOM_FIRE[area]; if(!O) return; const ovenImg=FIRE_IMGS[area]||(FIRE_IMGS[area]=fetchImg('assets/sprites/fire_'+area+'.webp')); if(!imgOk(ovenImg)) return;
  if(ovenIn!==area){ ovenIn=area; OVEN_EMBERS.length=0; }
  const n=Math.floor(G.t/1000/O.loop*O.n)%O.n, w=O.cw*O.z, h=O.ch*O.z, [x,y]=at(O.x,O.y), dt=clamp(G.t-ovenLast,0,50); ovenLast=G.t;
  b.save(); b.imageSmoothingEnabled=true; b.drawImage(ovenImg,(n%O.cols)*w,Math.floor(n/O.cols)*h,w,h,x,y,O.cw*s,O.ch*s);
  ovenT-=dt; if(ovenT<=0){ ovenT=rnd(160,420); OVEN_EMBERS.push({x:rnd(R.ember[0],R.ember[1]),y:rnd(R.ember[2],R.ember[3]),vx:rnd(-0.006,0.006),vy:-rnd(0.014,0.03),t:0,life:rnd(500,1000)}); }
  for(let i=OVEN_EMBERS.length-1;i>=0;i--){ const e=OVEN_EMBERS[i], q=(e.t+=dt)/e.life; e.x+=e.vx*dt+Math.sin(e.t/110+i)*0.06; e.y+=e.vy*dt; if(q>=1||e.y<R.top){ OVEN_EMBERS.splice(i,1); continue; }
    const [ex,ey]=at(e.x,e.y); glowAt(ex,ey,3.2*s,'#ffb050',0.5*(1-q)); b.globalAlpha=0.9*(1-q); b.fillStyle=q<0.4?'#fff0b0':'#ff9040'; b.fillRect(ex-0.45*s,ey-0.45*s,0.9*s,0.9*s); b.globalAlpha=1; }
  b.restore();
}
/* how much of the hall's hearth shows while Dracula stands right before it (its bright heart shone through his coat) */
function hearthHid(){ if(G.area!=='banquet') return 1; const D=typeof CAT!=='undefined'&&CAT.A&&CAT.A.D, by=o=>o&&o.y>205&&o.y<255?0.8*clamp((44-Math.abs(o.x-480))/24,0,1):0; return 1-Math.max(by(D),by(G.player)*1.15); }        /* (or Kaitlyn) */
function drawRoomGlow(area,at,s){
  const a=ovenFlick()*(area==='banquet'?hearthHid():1), eve=0.7+0.5*(1-daylight());
  ROOM_FIRE[area].glow.forEach(([gx,gy,r,k,col])=>{ const [x,y]=at(gx,gy); glowAt(x,y,r*s*(0.96+0.08*a),col,k*a*eve); });
}
/* the evening's dimming, cut away round each lit fire, then their glow laid on as light, over everyone */
const HDIM=document.createElement('canvas'), HDIMC=HDIM.getContext('2d');
function drawFiresOver(at,k,pk,top,h){
  const dim=houseDim(), lit=HOUSE_FIRES.map((f,i)=>fireLit(f)?{f,i,a:fireFlick(i,f.kind)}:null).filter(Boolean);
  if(dim>0.01){
    const W=Math.round(LW*SC/2), H=Math.round(VIEW_H*SC/2), s=W/LW;
    if(HDIM.width!==W||HDIM.height!==H){ HDIM.width=W; HDIM.height=H; }
    HDIMC.globalCompositeOperation='source-over'; HDIMC.clearRect(0,0,W,H);
    HDIMC.fillStyle='rgba(14,16,40,'+dim+')'; HDIMC.fillRect(0,top*s,W,h*s);
    HDIMC.globalCompositeOperation='destination-out';
    lit.forEach(({f,a})=>{ const [x,y]=at(f.fx*pk,f.fy*pk), r=f.r*pk*k*(0.92+0.08*a);
      const g=HDIMC.createRadialGradient(x*s,y*s,0,x*s,y*s,r*s);
      g.addColorStop(0,'rgba(0,0,0,0.95)'); g.addColorStop(0.4,'rgba(0,0,0,0.6)'); g.addColorStop(1,'rgba(0,0,0,0)');
      HDIMC.fillStyle=g; HDIMC.beginPath(); HDIMC.arc(x*s,y*s,r*s,0,TAU); HDIMC.fill(); });
    b.drawImage(HDIM,0,0,LW,VIEW_H);
    if(WIDE){ b.fillStyle='rgba(14,16,40,'+dim+')'; b.fillRect(-SCR_W,top,SCR_W,h); b.fillRect(LW,top,SCR_W,h); } }
  /* the warm glow: always round the hearth and stove, the small ones more after dark */
  const night=0.4+dim*1.2;
  lit.forEach(({f,a})=>{ const [x,y]=at(f.fx*pk,f.fy*pk), small=f.kind==='candle'||f.kind==='lamp';
    glowAt(x,y,f.r*pk*k*0.55*(0.95+0.1*a),FIRE_COL[f.kind],Math.min(0.5,(small?0.14:0.22)*a*night));
    glowAt(x,y,f.r*pk*k*(small?0.12:0.2),'#fff0c8',Math.min(0.6,(small?0.3:0.22)*a*night)); });
}
