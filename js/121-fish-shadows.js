/* ================================================================
   FISH UNDER THE FISHING SPOTS (the user, Dec 27, 2026)
   A few fish always going slowly round in the water where she can fish (a place's pond: Mount Smoky's pool, the end of
   the beach's dock, the shelter at Bayside Park), so it can be seen from a way off that there's something to do there.
   They keep inside the gold ring that comes up when she's near enough to fish (pondOval, which 49-highlights.js draws),
   so it goes round them. Seen from above and a little in front, like the ground: soft dark shapes in the water's own
   deep colour, bending as they swim, now and then one rising to touch the top (a ring). Drawn over the water and under
   everything else (drawWaterFx, 28-water.js), always, whatever the Water setting.
   ================================================================ */
/* where the ring goes: [middle x, middle y, half across, half down], the place's px */
const pondOval=p=>p.oval||[p.x,p.y,Math.min(34,p.rx),Math.min(15,p.ry)];
/* each place's: a, how dark they are; col, their colour; pale, how much paler the water is round them */
const POND_FISH={mountain:{a:0.76,col:'#08191c',pale:0.42,big:1.15}, beach:{a:0.64,col:'#0a3446',pale:0.16}, bayside:{a:0.62,col:'#0e303c',pale:0.12}};
/* each fish: its size, how far out it goes round, how fast (turns a minute, backwards if less than 0), where it starts */
const POND_SWIM=[[1,0.66,2.1,0],[0.78,0.5,2.6,2.5],[0.9,0.7,1.8,4.1],[0.6,0.28,-3.1,1.2]];
/* where fish i is at t seconds, 0..1 of the way to the ring each way, and how hard it's swimming: it dawdles, then goes on */
function pondAt(i,t){ const [,r,rpm,a0]=POND_SWIM[i], w=rpm*Math.PI/30, a=a0+w*t+0.55*Math.sin(t*0.31+i*2.1), q=r+0.1*Math.sin(t*0.43+i*1.7);
  return [Math.cos(a)*q,Math.sin(a)*q+0.05*Math.sin(t*0.7+i)]; }
/* one fish seen from above, its nose at +x, L long: a tapering body bending in a wave that grows toward its tail */
function pondFishPath(c,L,ph,sw,fat){
  const N=9, up=[], dn=[], at=u=>[L*(0.5-u),Math.sin(ph-u*4.4)*L*0.085*u*u*sw], wd=u=>L*fat*Math.pow(Math.sin(Math.PI*Math.min(1,Math.pow(u*1.06+0.02,0.62))),0.9);
  for(let i=0;i<=N;i++){ const u=i/N*0.84, [x,y]=at(u), w=Math.max(L*0.014,wd(u)); up.push([x,y-w]); dn.push([x,y+w]); }
  const [tx,ty]=at(1), k=Math.cos(ph-4.4)*0.5*sw;
  c.beginPath(); c.moveTo(L*0.505,0); up.forEach(p=>c.lineTo(p[0],p[1])); c.lineTo(tx-L*0.03,ty-L*0.13+k*L*0.05); c.lineTo(tx+L*0.06,ty); c.lineTo(tx-L*0.03,ty+L*0.13+k*L*0.05); dn.reverse().forEach(p=>c.lineTo(p[0],p[1])); c.closePath();
  /* and its two side fins */
  const [fx,fy]=at(0.3), fw=wd(0.3)*0.8; for(const s of [-1,1]){ c.moveTo(fx+L*0.05,fy+s*fw); c.lineTo(fx-L*0.07,fy+s*(fw+L*0.075)); c.lineTo(fx-L*0.05,fy+s*fw*0.8); } }
function drawPondFish(cam,area){
  const P=PLACES[area]&&PLACES[area].pond, S=POND_FISH[area]; if(!P||!S) return;
  const [cx,cy,rx,ry]=pondOval(P), M=rx+20; if(cx+M<cam.x||cx-M>cam.x+SCR_W/ZV||cy+M<cam.y||cy-M>cam.y+VIEW_H/ZV) return;
  const t=G.t/1000, sq=clamp(ry/rx*1.12,0.4,0.62);                 /* (sq: how flat the water lies, as the ring does) */
  b.save(); b.translate(cx-cam.x,cy-cam.y);
  /* the water a little paler where they are, so they stand out from the stones and after dark */
  { b.save(); b.scale(1,ry/rx); const g=b.createRadialGradient(0,0,rx*0.15,0,0,rx*1.02); g.addColorStop(0,'rgba(176,222,226,'+S.pale+')'); g.addColorStop(0.6,'rgba(176,222,226,'+S.pale*0.7+')'); g.addColorStop(1,'rgba(176,222,226,0)'); b.fillStyle=g; b.beginPath(); b.arc(0,0,rx*1.02,0,7); b.fill(); b.restore(); }
  POND_SWIM.forEach(([z],i)=>{ const [x,y]=pondAt(i,t), [x1,y1]=pondAt(i,t+0.12), vx=(x1-x)*rx, vy=(y1-y)*ry/sq, v=Math.hypot(vx,vy)/0.12, L=rx*0.56*z*(S.big||1);
    b.save(); b.translate(x*rx,y*ry); b.scale(1,sq); b.rotate(Math.atan2(vy,vx)); b.fillStyle=S.col;
    const ph=t*(3.2+v*0.12)+i*1.9, sw=0.7+Math.min(0.6,v*0.05);
    b.globalAlpha=S.a*0.42; pondFishPath(b,L*1.12,ph,sw,0.2); b.fill(); b.globalAlpha=S.a*0.75; pondFishPath(b,L,ph,sw,0.15); b.fill(); b.restore(); });
  /* one comes up and touches the top */
  const every=4.2, n=Math.floor(t/every), u=(t-n*every)/1.7; if(u<1){ const [x,y]=pondAt(n%3,n*every), r=rx*(0.06+0.34*easeOut(u)); b.strokeStyle='#e8fbff'; b.globalAlpha=0.5*(1-u)*(1-u); b.lineWidth=0.7;
    b.beginPath(); b.ellipse(x*rx,y*ry,r,r*sq,0,0,7); b.stroke(); if(u>0.18){ const q=r*0.55; b.globalAlpha*=0.7; b.beginPath(); b.ellipse(x*rx,y*ry,q,q*sq,0,0,7); b.stroke(); } }
  b.restore(); }
