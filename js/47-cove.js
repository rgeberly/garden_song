/* Bottlenose Cove's sea (Dec 18, 2026): waves washing up a curved shore, made from its painting's own foam and water
   (tools/build_cove_sea.py, COVE_SEA in js/data/cove.js), drawn over the painting and under everyone (drawWaterFx,
   28-water.js), before the hour's tint; off with Special Effects > Water at 0. Its waterfall and pools are 28-water.js's.
   - the foam runs up the sand quickly and slides back slowly (COVE_WASH_S, COVE_WASH), cut in thin slices along the shore, each
     at its own moment (covePhase), so the edge bends and no two stretches reach up together. Only its edge on the sand moves:
     further out each slice stretches less and less (foam's `edge`; COVE_REACH), so nothing tears from the still water. The
     beach's goes up and down, the cave's shore side to side. A faint film is left as it slides back.
   - the open water ripples a little, and swells run in to the shore, bent along it (COVE_SEA.lines: its own shape at growing
     distances), lighting the painted streaks as they pass (as at the beach: drawSea)
   - glints, and at night a moon glint. */
const COVE_WASH_S=7.5, COVE_WASH=13, COVE_REACH={beach:120,cave:80,wave:0}, COVE_SWELL_S=26, COVE_RIPPLE=0.8;     /* (seconds; px of its painting) */
const covePhase=u=>0.17*Math.sin(u*0.0046+1)+0.07*Math.sin(u*0.0131+2);
/* how far up the sand it is, 0 to 1: up in a third of the time, then back */
const coveWash=p=>{ const u=((p%1)+1)%1, s=u<0.36?u/0.72:0.5+(u-0.36)/1.28; return 0.5-0.5*Math.cos(s*TAU); };
const COVE_IMGS={}, coveImg=n=>{ const im=COVE_IMGS[n]||(COVE_IMGS[n]=fetchImg('assets/sprites/cove_'+n+'.webp')); return im.complete&&im.naturalWidth?im:null; };
const COVE_CV={};
/* one stretch of foam as it is now, in a canvas of its own (px of the painting): only the slices in view (and a few more, as she
   walks), made again every COVE_EVERY ms */
const COVE_EVERY=32;
function coveFoam(F,im,t,k,a0,a1){
  const c=COVE_CV[F.n]||(COVE_CV[F.n]=document.createElement('canvas')), M=24, G0=c.got; if(G0&&G0.k===k&&t>=G0.t&&t-G0.t<COVE_EVERY/1000&&a0>=G0.a0&&a1<=G0.a1) return [c,M];
  a0-=36; a1+=36; c.got={t,k,a0,a1}; if(c.width!==F.w+2*M||c.height!==F.h+2*M){ c.width=F.w+2*M; c.height=F.h+2*M; }
  const g=c.getContext('2d'), side=F.n==='cave', n=side?F.h:F.w, L=COVE_REACH[F.n], step=3, far=side?F.w:F.h, K=Math.min(1,k);
  g.globalAlpha=1; g.clearRect(0,0,c.width,c.height); g.imageSmoothingEnabled=true;
  const put=(i,s,l,d,m)=>{ if(l<=0||m<=0) return; side?g.drawImage(im,s,i,l,step,M+d,M+i,m,step):g.drawImage(im,i,s,step,l,M+i,M+d,step,m); };
  for(let i=Math.max(0,Math.floor(a0/step)*step);i<Math.min(n-step,a1);i+=step){
    const j=i/8, e0=F.edge[Math.floor(j)]||0, e1=F.edge[Math.min(F.edge.length-1,Math.floor(j)+1)]||e0, e=e0+(e1-e0)*(j%1), at=i+(side?F.y+900:F.x), p=t/COVE_WASH_S+covePhase(at)-(F.n==='wave'?0.3:0);
    const w=coveWash(p), A=COVE_WASH*K*(0.86+0.14*Math.sin(at*0.021+Math.floor(p)*2.4));
    if(!L){ g.globalAlpha=0.8+0.2*w; put(i,0,far,-A*0.55*w,far); continue; }                                     /* (the wave further out: all of it together) */
    const s0=Math.max(0,e-12), s1=Math.min(far,e+L), o=A*w, was=coveWash(p-0.11), film=was>w?A*was:0;
    if(film){ g.globalAlpha=0.34*Math.min(1,(was-w)*6); put(i,s0,Math.min(34,s1-s0),s0-film,34); }
    g.globalAlpha=0.82+0.18*w; put(i,s0,s1-s0,s0-o,s1-s0+o); put(i,s1,far-s1,s1,far-s1); }
  g.globalAlpha=1; return [c,M];
}
/* the swell's line when it's d px from the shore */
function coveLine(g,d){ const Q=COVE_SEA.lines, u=clamp((d-Q.from)/Q.step,0,Q.list.length-1), i=Math.min(Q.list.length-2,Math.floor(u)), q=u-i, A=Q.list[i], B=Q.list[i+1];
  g.beginPath(); let px, py; A.forEach(([x,y],n)=>{ const X=x+(B[n][0]-x)*q, Y=y+(B[n][1]-y)*q; if(!n) g.moveTo(X,Y); else g.quadraticCurveTo(px,py,(px+X)/2,(py+Y)/2); px=X; py=Y; }); g.lineTo(px,py); }
function drawCoveSea(cam,k){
  if(typeof COVE_SEA==='undefined') return; const S=COVE_SEA, t=G.t/1000, f=placeW(PLACES.cove)/S.paint[0], pim=placeImg('cove'), [X,Y,W,H]=S.deep, deep=coveImg('deep'), streaks=coveImg('streaks');
  const vx0=cam.x/f, vy0=cam.y/f, vx1=(cam.x+SCR_W/ZV)/f, vy1=(cam.y+VIEW_H/ZV)/f, day=daylight(), night=typeof nightK==='function'&&nightK(tintAt(G.clock/60))>0.2;
  if(vx1<S.foam[1].x-40||vy1<S.deep[1]) return;                                     /* (none of it in view) */
  b.save(); b.translate(-cam.x,-cam.y); b.scale(f,f); b.imageSmoothingEnabled=true;
  if(pim&&deep){
    const sc=pim.naturalWidth/S.paint[0], y0=Math.max(Y,vy0)|0, y1=Math.min(Y+H,vy1), x0=Math.max(X,vx0), x1=Math.min(X+W,vx1), step=6;      /* (painting px: about 2 of the place's, as the beach's sea is cut; at 3 it was over 500 slices a frame) */
    const R=seaRect(x0,y0,Math.max(x0,x1),Math.max(y0,y1+step)), g=seaLayer(0,R); g.imageSmoothingEnabled=true;      /* (R: only the part of the screen the sea's in is cleared, drawn and laid on: 28-water.js) */
    if(x1>x0){ for(let y=y0;y<y1;y+=step){ const o=(Math.sin(y*0.066+t*0.9)*0.6+Math.sin(y*0.023-t*0.55)*0.4)*COVE_RIPPLE*2*k; g.drawImage(pim,x0*sc,y*sc,(x1-x0)*sc,step*sc,x0+o,y,x1-x0,step); }
      g.globalCompositeOperation='destination-in'; g.drawImage(deep,X,Y,W,H); if(R[2]>0&&R[3]>0){ b.save(); b.setTransform(1,0,0,1,0,0); b.drawImage(SEA_OC[0],R[0],R[1],R[2],R[3],R[0],R[1],R[2],R[3]); b.restore(); } }
    if(streaks&&x1>x0&&R[2]>0&&R[3]>0){ const h=seaLayer(1,R), Q=S.lines, far=Q.from+Q.step*(Q.list.length-1); h.lineCap='round'; h.lineJoin='round'; h.strokeStyle='#fff';
      for(let i=0;i<4;i++){ const u=(t/COVE_SWELL_S+i/4)%1, d=far*(1-u), a=Math.sin(Math.PI*Math.min(1,u*1.04));         /* (born far out, fading as it reaches the shore) */
        coveLine(h,d); for(const [lw,al] of [[84,0.16],[54,0.24],[28,0.34],[10,0.4]]){ h.lineWidth=lw; h.globalAlpha=al*a; h.stroke(); } }
      h.globalAlpha=1; h.globalCompositeOperation='destination-in'; const z=coveLit(deep,streaks); h.drawImage(z,X,Y,W,H);
      b.save(); b.setTransform(1,0,0,1,0,0); b.globalCompositeOperation='lighter'; b.globalAlpha=Math.min(1,0.5*k*(0.3+0.7*day)); b.drawImage(SEA_OC[1],R[0],R[1],R[2],R[3],R[0],R[1],R[2],R[3]); b.restore(); } }
  /* the foam: the painting under it, then the foam itself */
  const un=coveImg('under_'+season()), pics=S.foam.map(F=>coveImg('foam_'+F.n));
  if(un&&pics.every(Boolean)){ const [x,y,w,h]=S.under; b.drawImage(un,x,y,w,h);
    S.foam.forEach((F,i)=>{ if(F.x>vx1||F.x+F.w<vx0||F.y>vy1+30||F.y+F.h<vy0) return; const side=F.n==='cave', [c,M]=coveFoam(F,pics[i],t,k,(side?vy0-F.y:vx0-F.x)-6,(side?vy1-F.y:vx1-F.x)+6); b.drawImage(c,F.x-M,F.y-M); }); }
  b.globalCompositeOperation='lighter';
  S.glints.forEach(([x,y],i)=>{ if(x<vx0-20||x>vx1+20||y<vy0-20||y>vy1+20) return; const tw=Math.sin(t*(0.8+(i%9)*0.2)+i*2.4); if(tw<0.6) return; glowAt(x,y,2.6+tw*3+(i%3),'#f2fbff',(tw-0.6)*1.5*k*(night?0.45:0.85)); });
  if(night) for(let j=0;j<6;j++) glowAt(1790+Math.sin(t*1.3+j)*7,985+j*11-20,12-j*1.2,'#dfe8ff',0.45*k);
  b.restore();
}
/* what a swell lights up: the painted streaks, and the water itself faintly (made once) */
let COVE_LIT=null;
function coveLit(deep,streaks){ if(!COVE_LIT){ COVE_LIT=document.createElement('canvas'); COVE_LIT.width=streaks.naturalWidth; COVE_LIT.height=streaks.naturalHeight; const g=COVE_LIT.getContext('2d'); g.drawImage(streaks,0,0); g.globalAlpha=0.2; g.drawImage(deep,0,0); } return COVE_LIT; }
/* (the place waits for these too, so the waves don't start late: fallsReady, 28-water.js) */
const coveReady=()=>waterK()<=0||typeof COVE_SEA==='undefined'||['deep','streaks','under_'+season(),...COVE_SEA.foam.map(F=>'foam_'+F.n)].every(n=>!!coveImg(n)||COVE_IMGS[n]._n>=2);
