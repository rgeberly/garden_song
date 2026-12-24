/* Where everyone in a fight stands (Dec 20, 2026; the user: Tex's back foot and the moose's front one were off their shadows).
   A shadow used to be its shape folded down along one straight line, but four feet are never on one line: the far ones stand
   higher up the screen. So now each foot is found on the stance's first frame (footing: the low points of its outline, how low
   each is), the body's shadow is folded along the line that fits them best, and each leg's shadow is drawn on its own, bent so
   that it starts right at its foot and joins the body's at the top of the leg (footShadow). A pest that flies, or has no feet
   to find, is as before (12-battle.js castShadow).
   FEET sets a pest's or friend's by hand where they're found wrong, in game px at size 1 from its feet's middle, y down:
     skip    [[x0, x1], ...]: what's low there isn't a foot (a claw held up, a tail, a chin)
     reach   how far above the lowest foot another can be (else a share of its height)
     feet    [[x0, x1, y], ...]: these feet, not the ones found */
const FEET={ raccoon:{skip:[[50,99]]}, wolf:{skip:[[52,99]]}, nightjar:{skip:[[24,99]]}, tituba:{skip:[[-60,-22]]}, horseshoe:{skip:[[45,99]]}, cancer:{skip:[[-10,6]]},      /* (tails, and Cancer's cloth) */
  pelican:{feet:[[-18,-1,-3],[0,14,0]]}, iguana:{feet:[[-52,-38,-14],[-14,16,-16]]}, armadillo:{skip:[[-99,-40]]},      /* (its tail hangs lower; the armadillo's nose) */
  jaguar:{reach:26}, panther:{reach:30}, crab:{reach:20} };
const FOOT_UP=1;              /* (a shadow starts this much above the lowest edge of a foot, so they overlap) */
const FOOTING=new Map();
const footProbe=document.createElement('canvas'), footC=footProbe.getContext('2d',{willReadFrequently:true});
/* {a,b: the body's line y=a+b*x; top: where the legs begin; feet:[{x0,x1,x,y}]}, or null for nothing drawn (yet) */
function footing(draw,o){
  const W=360, H=100, FX=180, FY=84; if(footProbe.width!==W){ footProbe.width=W; footProbe.height=H; }
  footC.setTransform(1,0,0,1,0,0); footC.clearRect(0,0,W,H); footC.setTransform(1,0,0,1,FX,FY); draw(footC); footC.setTransform(1,0,0,1,0,0);
  const d=footC.getImageData(0,0,W,H).data, low=new Float32Array(W).fill(-999); let max=-999, L=W, R=0;
  for(let x=0;x<W;x++) for(let y=H-1;y>=0;y--) if(d[(y*W+x)*4+3]>110){ L=Math.min(L,x); R=x; if(!(o.skip||[]).some(([p,q])=>x-FX>=p&&x-FX<=q)){ low[x]=y-FY; max=Math.max(max,y-FY); } break; }
  if(max<-900) return null;
  let feet=[];
  if(o.feet) feet=o.feet.map(([x0,x1,y])=>({x0,x1,x:(x0+x1)/2,y}));
  else {
    const reach=o.reach||clamp((R-L)*0.13,5,15), dip=2.5; let f=null;
    /* from left to right: a foot is a low stretch, and the next begins once the outline has risen `dip` above both */
    for(let x=L;x<=R+1;x++){ const v=x<=R?low[x]:-999;
      if(f&&v<f.y-dip){ if(!f.up||v<f.up) f.up=v; f.rise=true; }
      if(f&&(v<max-reach-dip||f.rise&&v>f.up+dip)){ feet.push(f); f=null; }
      if(!f&&v>=max-reach) f={y:v,x0:x,x1:x,up:0};
      if(f&&!f.rise){ if(v>f.y) f.y=v; }
      if(f&&v>=f.y-dip) f.x1=x; }
    if(f) feet.push(f);
    feet.forEach(f=>{ while(low[f.x0]<f.y-dip&&f.x0<f.x1) f.x0++; f.x0-=FX; f.x1-=FX; f.x=(f.x0+f.x1)/2; });
    feet=feet.filter(f=>f.x1-f.x0>=2);
  }
  if(!feet.length) return {a:max-FOOT_UP,b:0,top:max-FOOT_UP,feet:[]};
  feet.forEach(f=>f.y-=FOOT_UP);
  /* the body's line: the best fit through them, never steep */
  const n=feet.length, mx=feet.reduce((s,f)=>s+f.x,0)/n, my=feet.reduce((s,f)=>s+f.y,0)/n, vx=feet.reduce((s,f)=>s+(f.x-mx)**2,0);
  /* (feet close together, a bird's, say little about which way the ground runs) */
  const wide=clamp(((n>1?feet[n-1].x-feet[0].x:0)/(R-L+1)-0.25)/0.3,0,1);
  const b=n>1&&vx>60?wide*clamp(feet.reduce((s,f)=>s+(f.x-mx)*(f.y-my),0)/vx,-0.16,0.16):0, a=my-b*mx, hi=Math.min(...feet.map(f=>f.y));
  return {a,b,top:hi-(o.leg||8),feet};
}
/* a pest's, or a friend's: found once, from the first frame of their stance; null till that's loaded */
function foeFooting(sp){ let g=FOOTING.get(sp); if(g) return g; const st=enemyAnim(sp,'stance'); if(st&&!enemySheet(sp)) return null;
  g=footing(c=>drawEnemyArt(c,sp,0,0,1,st?{kind:'stance',f:0}:undefined),FEET[sp]||{}); if(g) FOOTING.set(sp,g); return g; }
function memberFooting(id){ const k=id+(id==='kaitlyn'&&batlBikini()?':bikini':id==='kaitlyn'&&typeof nbBatl==='function'&&nbBatl()?':nb':''); let g=FOOTING.get(k); if(g) return g; g=footing(c=>drawStance(c,id,0,0),FEET[id]||{}); if(g) FOOTING.set(k,g); return g; }
/* the shadow: its shape S (12-battle.js silhouette) laid on the ground in parts on a canvas of its own, then onto the field at
   x,y; g: its footing, s: its size */
const FOOT_CV={cv:document.createElement('canvas'),X:160,Y:46,W:470,H:120};
function footShadow(S,g,s,x,y,alpha){
  const O=FOOT_CV, cv=O.cv, R=SHADE_RES; if(cv.width!==O.W*R){ cv.width=O.W*R; cv.height=O.H*R; }
  /* (only where the shape is: SHADE_CV.box, 12-battle.js, says what part of S has anything in it, each piece laid down is noted in E,
     and just that much is cleared next time and laid on the field: ten shadows a frame were nearly two screens of mostly empty px) */
  const c=cv.getContext('2d'); c.setTransform(1,0,0,1,0,0); if(O.box) c.clearRect(O.box[0],O.box[1],O.box[2],O.box[3]); else c.clearRect(0,0,cv.width,cv.height); c.imageSmoothingEnabled=true;
  const SB=S===SHADE_CV.cv&&SHADE_CV.box?SHADE_CV.box:[0,0,S.width,S.height], sx0=SB[0]/R-SHAPE_FX, sy0=SB[1]/R-SHAPE_FY, sx1=sx0+SB[2]/R, sy1=sy0+SB[3]/R, E=[1e9,1e9,-1e9,-1e9];
  const note=(x0,y0,x1,y1)=>{ const t=c.getTransform(); for(const [px,py] of [[x0,y0],[x1,y0],[x0,y1],[x1,y1]]){ const X=t.a*px+t.c*py+t.e, Y=t.b*px+t.d*py+t.f; if(X<E[0]) E[0]=X; if(Y<E[1]) E[1]=Y; if(X>E[2]) E[2]=X; if(Y>E[3]) E[3]=Y; } };
  const K=SHADOW_K, T=SHADOW_T, a=g.a*s, bb=g.b, top=Math.round(g.top*s);
  /* the part of the shape from (x0,y0) to (x1,y1), folded down; ux,uy: how much more it moves for each px below the top of the legs */
  const part=(x0,y0,x1,y1,ux,uy)=>{ x0=Math.max(x0,-SHAPE_FX,sx0); x1=Math.min(x1,SHAPE_W-SHAPE_FX,sx1); y0=Math.max(y0,-SHAPE_FY,sy0); y1=Math.min(y1,SHAPE_H-SHAPE_FY,sy1); if(x1<=x0||y1<=y0) return;
    c.setTransform(R*(1+K*bb),R*(1+T)*bb,R*(-K+ux),R*(-T+uy),R*(O.X+K*a-ux*top),R*(O.Y+(1+T)*a-uy*top));
    c.drawImage(S,(x0+SHAPE_FX)*R,(y0+SHAPE_FY)*R,(x1-x0)*R,(y1-y0)*R,x0,y0,x1-x0,y1-y0); note(x0,y0,x1,y1); };
  part(-SHAPE_FX,-SHAPE_FY,SHAPE_W-SHAPE_FX,top+1,0,0);
  let from=-SHAPE_FX; const F=g.feet;
  F.forEach((f,i)=>{ const fx=f.x*s, fy=f.y*s, end=i+1<F.length?Math.round((f.x1+F[i+1].x0)/2*s):SHAPE_W-SHAPE_FX, off=a+bb*fx-fy, h=fy-top;      /* (off: how far the body's line is below this foot) */
    part(from,top,end,SHAPE_H-SHAPE_FY,-K*off/h,-(1+T)*off/h); from=end; });
  if(!F.length) part(from,top,SHAPE_W-SHAPE_FX,SHAPE_H-SHAPE_FY,0,0);
  /* right under each foot, a small dark patch, so it stands on the ground and not over it: the lowest few px of the foot itself,
     pressed flat and a little wider (so there's none under one that's lifted) */
  c.setTransform(R,0,0,R,R*O.X,R*O.Y); const q=Math.max(2,4*s);
  F.forEach(f=>{ const x0=f.x0*s-1, w=(f.x1-f.x0)*s+2, y0=f.y*s-q+1.5; if(x0<-SHAPE_FX||x0+w>SHAPE_W-SHAPE_FX) return;
    for(const [e,h] of [[1,3.4],[2.6,2.2]]){ c.drawImage(S,(x0+SHAPE_FX)*R,(y0+SHAPE_FY)*R,w*R,q*R,x0-e+0.8,f.y*s+0.9-h*s/2,w+2*e,h*s); note(x0-e+0.8,f.y*s+0.9-h*s/2,x0-e+0.8+w+2*e,f.y*s+0.9-h*s/2+h*s); } });
  const bx=clamp(Math.floor(E[0])-2,0,cv.width), by=clamp(Math.floor(E[1])-2,0,cv.height), bw=clamp(Math.ceil(E[2])+2,bx,cv.width)-bx, bh=clamp(Math.ceil(E[3])+2,by,cv.height)-by; O.box=[bx,by,bw,bh];
  if(bw>0&&bh>0){ b.save(); b.globalAlpha*=alpha; b.imageSmoothingEnabled=true; b.drawImage(cv,bx,by,bw,bh,x-O.X+bx/R,y-O.Y+by/R,bw/R,bh/R); b.restore(); }
}
