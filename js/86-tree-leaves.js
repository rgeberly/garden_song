/* ================================================================
   THE SKILL TREES IN LEAF (the user, Dec 23, 2026: "if you fill out the entire branch of the skill tree, that branch
   fills with leaves/flowers/fruits and looks lovely. In the same art style as the image of the tree")
   The painting's own limbs in leaf, painted over it once a season and cut out (tools/build_tree_leaves.py: its head says how;
   js/data/treeleaves.js). Each limb is some thirty clusters: a grown node brings the few nearest it, the last node all the
   rest, bursting out from the trunk to the tips (LEAF_BURST ms), and the limb then sways and drops a petal now and then.
   Flowers and fruit take on their branch's colour. All three limbs full: more leaves close the gaps between them, and light
   fills the trunk. A root line grown all the way: rootlets, moss and little mushrooms (the same way).
   drawTreePage (44-trees.js) calls treeLeaves before the light on the lines, and treeLeafFall after it. Everything's made
   once a friend and season (LV) and let go a while after the page is left (LEAF_KEEP).
   ================================================================ */
const LEAF_BURST=1250, LEAF_SPRIG=260, LEAF_POP=460, LEAF_KEEP=9000, ROOT_GROW=1500;
const LV={season:null,sheet:null,map:null,roots:null,rmap:null,prep:null,who:null,limbs:null,rlimb:null,st:null,seen:0,since:0,fall:[]};
/* how flowers and fruit take their branch's colour, a season: how much of its hue, and how much they're stained with it (white petals
   only stain); deep: a fruit's is a richer one */
const LEAF_TINT={spring:{hue:0.85,stain:0.5},summer:{hue:0.6,stain:0,deep:true},fall:{hue:0,stain:0},winter:{hue:0.5,stain:0.7}};
/* what drifts down (driftPic's shapes, 31-world.js): [shape, light, dark]; 'col': its branch's colour */
const LEAF_FALL={spring:[['petal','#fff2ec','#ecbcb4'],['petal','col','#d87aa8']],summer:[['leaf','#b8e070','#3f7a34'],['leaf','#8cc85a','#2f6630']],
  fall:[['maple','#f6b53a','#a85a18'],['maple','#ee6a34','#962a14'],['maple','#ffd860','#b07820']],winter:[['petal','#ffffff','#a8c0dc'],['petal','col','#8fa8cc']]};
const leafSrc=n=>'assets/menus/tree_'+n+'.webp';
/* its pictures, asked for as the menu opens (and a little after the game starts, so they're usually here already) */
function leafLoad(){ const s=season();
  if(LV.season!==s){ Object.assign(LV,{season:s,sheet:fetchImg(leafSrc(s)),map:fetchImg(leafSrc(s+'_map')),prep:null,who:null,limbs:null,st:null}); }
  if(!LV.roots){ LV.roots=fetchImg(leafSrc('roots')); LV.rmap=fetchImg(leafSrc('roots_map')); } }
{ const open=openSys; openSys=function(){ leafLoad(); return open.apply(this,arguments); }; }
setTimeout(()=>{ try{ if(typeof G!=='undefined'&&G&&season()) leafLoad(); }catch(e){} },9000);
setInterval(()=>{ if(LV.season&&!LV.prep&&!LV.seen&&leafReady()) leafPrep();      /* (read ahead of time, so the page opens at once) */
  if(LV.seen&&performance.now()-LV.seen>LEAF_KEEP&&!(G.scene==='sys')){ LV.prep=LV.limbs=LV.rlimb=LV.who=LV.st=null; LV.seen=0; LV.fall=[]; } },4000);
const leafReady=()=>LV.season===season()&&imgOk(LV.sheet)&&imgOk(LV.map);
/* a picture's numbers (its red) and, if asked, its green as a see-through mask */
function leafIds(im,green){ const w=im.naturalWidth, h=im.naturalHeight, c=mkCanvas(w,h), x=c.getContext('2d',{willReadFrequently:true}); x.drawImage(im,0,0); const d=x.getImageData(0,0,w,h), D=d.data, id=new Uint8Array(w*h), dk=new Uint8Array(w*h);
  for(let p=0,q=0;p<id.length;p++,q+=4){ id[p]=D[q]; dk[p]=D[q+2]>127?1:0; if(green){ D[q+3]=D[q+1]; D[q]=D[q+1]=D[q+2]=255; } }
  if(green) x.putImageData(d,0,0); return {id,dk,w,h,bloom:green?c:null}; }
/* the season's clusters: each one's place, and each limb's box */
function leafPrep(){ if(LV.prep) return LV.prep; const M=leafIds(LV.map,true), D=TREE_LEAVES[LV.season], {id,w,h}=M;
  const C=D.c.map(([li,ax,ay,d,s])=>({li,ax,ay,d,s,x0:w,y0:h,x1:0,y1:0}));
  for(let y=0,p=0;y<h;y++) for(let x=0;x<w;x++,p++){ const n=id[p]; if(!n) continue; const c=C[n-1]; if(!c) continue; if(x<c.x0) c.x0=x; if(x>c.x1) c.x1=x; if(y<c.y0) c.y0=y; if(y>c.y1) c.y1=y; }
  const box=[0,1,2].map(li=>{ const L=C.filter(c=>c.li===li), x0=Math.max(0,Math.min(...L.map(c=>c.x0))-3), y0=Math.max(0,Math.min(...L.map(c=>c.y0))-3); return {x:x0,y:y0,w:Math.min(w,Math.max(...L.map(c=>c.x1))+4)-x0,h:Math.min(h,Math.max(...L.map(c=>c.y1))+4)-y0}; });
  return LV.prep={...M,C,box}; }
/* a limb's leaves as far as some step (all its clusters whose own step is less than k), and where they're cut from the
   others, a line of ink, as every leaf in the painting has */
/* loose scraps of leaf, taken out of a part-grown branch (m, k: its px and its line's) */
function leafScraps(m,k,w,h){ const seen=new Uint8Array(w*h), Q=new Int32Array(w*h);
  for(let s=0;s<seen.length;s++){ if(seen[s]||!m[s*4+3]) continue; let n=0, q=0; Q[n++]=s; seen[s]=1;
    while(q<n){ const p=Q[q++], x=p%w; for(const o of [x?p-1:-1,x<w-1?p+1:-1,p-w,p+w]) if(o>=0&&o<seen.length&&!seen[o]&&m[o*4+3]){ seen[o]=1; Q[n++]=o; } }
    if(n<LEAF_SCRAP) for(let i=0;i<n;i++) m[Q[i]*4+3]=k[Q[i]*4+3]=0; } }
const LEAF_SCRAP=420, LEAF_INK=[26,24,30];
function leafCut(li,on,part){ const P=leafPrep(), B=P.box[li], c=mkCanvas(B.w,B.h), x=c.getContext('2d'), m=x.createImageData(B.w,B.h), k=x.createImageData(B.w,B.h), id=P.id, dk=P.dk, W=P.w, H=P.h;      /* (part: a part-grown one, without the dark undergrowth) */
  const is=p=>{ const n=id[p]; return n>0&&on[n]&&!(part&&dk[p]); }, cut=p=>id[p]>0&&!is(p);
  for(let y=0,q=0;y<B.h;y++) for(let X=0;X<B.w;X++,q+=4){ const gx=B.x+X, gy=B.y+y, p=gy*W+gx; if(!is(p)) continue; m.data[q+3]=255;
    if(gx<2||gy<2||gx>W-3||gy>H-3) continue; const near=cut(p-1)||cut(p+1)||cut(p-W)||cut(p+W), far=!near&&(cut(p-2)||cut(p+2)||cut(p-2*W)||cut(p+2*W)||cut(p-W-1)||cut(p-W+1)||cut(p+W-1)||cut(p+W+1));
    if(near||far){ k.data[q]=LEAF_INK[0]; k.data[q+1]=LEAF_INK[1]; k.data[q+2]=LEAF_INK[2]; k.data[q+3]=near?235:150; } }
  if(part) leafScraps(m.data,k.data,B.w,B.h);
  x.putImageData(m,0,0); x.globalCompositeOperation='source-in'; x.drawImage(LV.sheet,B.x,B.y,B.w,B.h,0,0,B.w,B.h); x.globalCompositeOperation='source-over';
  const e=mkCanvas(B.w,B.h); e.getContext('2d').putImageData(k,0,0); return {c,ink:e}; }
const leafDeep=hex=>{ const [r,g,bl]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255), mx=Math.max(r,g,bl), mn=Math.min(r,g,bl), f=v=>Math.round(255*(0.12+0.88*(v-mn)/((mx-mn)||1))); return 'rgb('+f(r)+','+f(g)+','+f(bl)+')'; };
/* the flowers and fruit of a limb in its branch's colour */
function leafTint(li,c,col){ const K=LEAF_TINT[LV.season]||{}, P=leafPrep(), B=P.box[li]; if(!K.hue&&!K.stain) return;
  const t=mkCanvas(B.w,B.h), x=t.getContext('2d'); x.drawImage(P.bloom,B.x,B.y,B.w,B.h,0,0,B.w,B.h); x.globalCompositeOperation='source-in'; x.fillStyle=K.deep?leafDeep(col):col; x.fillRect(0,0,B.w,B.h);
  x.globalCompositeOperation='destination-in'; x.drawImage(c,0,0);
  const g=c.getContext('2d'); if(K.hue){ g.globalCompositeOperation='color'; g.globalAlpha=K.hue; g.drawImage(t,0,0); } if(K.stain){ g.globalCompositeOperation='multiply'; g.globalAlpha=K.stain; g.drawImage(t,0,0); } g.globalCompositeOperation='source-over'; g.globalAlpha=1; }
/* a friend's limb with k of its nodes grown */
function leafLimb(id,li,k){ const key=id+LV.season; if(LV.who!==key){ LV.who=key; LV.limbs=[{},{},{}]; }
  const L=LV.limbs[li]; if(L[k]) return L[k]; const P=leafPrep(), col=TREES[id].branches[li].col, on=P.C.map(c=>c.li===li&&c.s<k); on.unshift(false);
  const {c,ink}=leafCut(li,on,k<4); leafTint(li,c,col); c.getContext('2d').drawImage(ink,0,0); return L[k]=c; }
/* its clusters each on their own, for bursting out (steps a to z), cut from the finished limb */
function leafBits(id,li,a,z){ const P=leafPrep(), B=P.box[li], full=leafLimb(id,li,z), W=P.w, ds=P.C.filter(c=>c.li===li&&c.s>=a&&c.s<z).map(c=>c.d), d0=Math.min(...ds), dd=Math.max(...ds)-d0||1;
  return P.C.map((c,i)=>({c,i})).filter(({c})=>c.li===li&&c.s>=a&&c.s<z).map(({c,i})=>{ const x0=Math.max(B.x,c.x0-1), y0=Math.max(B.y,c.y0-1), w=Math.min(B.x+B.w,c.x1+2)-x0, h=Math.min(B.y+B.h,c.y1+2)-y0, v=mkCanvas(w,h), x=v.getContext('2d'), m=x.createImageData(w,h), n=i+1, id0=P.id;
    for(let y=0,q=3;y<h;y++) for(let X=0;X<w;X++,q+=4){ const p=(y0+y)*W+x0+X; if(id0[p]===n||id0[p-1]===n||id0[p+1]===n||id0[p-W]===n||id0[p+W]===n) m.data[q]=255; }
    x.putImageData(m,0,0); x.globalCompositeOperation='source-in'; x.drawImage(full,x0-B.x,y0-B.y,w,h,0,0,w,h); return {v,x:x0,y:y0,ax:c.ax,ay:c.ay,d:(c.d-d0)/dd,r:((i*0.618)%1)-0.5}; }); }
/* each root's own picture */
function leafRoots(){ if(LV.rlimb) return LV.rlimb; if(!imgOk(LV.roots)||!imgOk(LV.rmap)) return null; const M=leafIds(LV.rmap,false), {id,w,h}=M;
  return LV.rlimb=[1,2,3].map(n=>{ let x0=w,x1=0; for(let p=0;p<id.length;p+=1) if(id[p]===n){ const x=p%w; if(x<x0) x0=x; if(x>x1) x1=x; }
    const W=x1-x0+1, c=mkCanvas(W,h), x=c.getContext('2d'), m=x.createImageData(W,h); for(let y=0,q=3;y<h;y++) for(let X=0;X<W;X++,q+=4) if(id[y*w+x0+X]===n) m.data[q]=255;
    x.putImageData(m,0,0); x.globalCompositeOperation='source-in'; x.drawImage(LV.roots,x0,0,W,h,0,0,W,h); return {c,x:x0}; }); }

/* what's grown, and what's just changed: a line's step now (k), the one it's going from, and since when (null: settled) */
function foliageState(id){ const now=performance.now(), T=treeOf(id), N=treeNodes(id), b0=[0,1,2].map(li=>N.filter(x=>x.line==='b'&&x.li===li&&T[x.id]).length), r0=[0,1,2].map(li=>N.filter(x=>x.line==='r'&&x.li===li).every(x=>T[x.id])?1:0);
  let S=LV.st; if(!S||S.id!==id||S.season!==LV.season||now-LV.seen>600){ LV.st=S={id,season:LV.season,b:b0.map(k=>({k,was:k,t:null})),r:r0.map(k=>({k,was:k,t:null}))}; LV.fall=[]; if(!LV.seen||now-LV.seen>600) LV.since=now; }
  LV.seen=now;
  b0.forEach((k,li)=>{ const L=S.b[li]; if(L.k===k) return; L.was=L.k; L.k=k; L.t=now; L.bits=leafBits(id,li,Math.min(L.was,k),Math.max(L.was,k)); L.flung=false;
    if(k===4&&L.was<4){ TCAM.want=false; if(!(sfxAt('tree_branch')>0)&&AC){ const t0=AC.currentTime+0.05; [4,9,11,16,18,21,25,28,33].forEach((n,i)=>flute(n,t0+i*0.085,1.1,0.3-i*0.012)); } } });    /* (the whole branch in view as it bursts) */
  r0.forEach((k,li)=>{ const L=S.r[li]; if(L.k!==k){ L.was=L.k; L.k=k; L.t=now; if(k&&!(sfxAt('tree_root_full')>0)&&AC){ const t0=AC.currentTime+0.05; [4,9,13,16].forEach((n,i)=>flute(n,t0+i*0.14,1.2,0.22)); } } });
  return S; }
const treeAllFull=S=>S.b.every(L=>L.k===4&&L.t===null);

/* a limb swaying: in strips a few px tall, each a hair to the side of the one below, more toward the top (the strips' edges on
   whole screen px, so no seams show); A: how far, page px */
function leafSway(c,X,Y,W,H,A,ph,V){ const M=b.getTransform(), t=performance.now()/1000, n=Math.max(4,Math.round(H*M.d/16)), dev=v=>(Math.round(v*M.d+M.f)-M.f)/M.d;
  for(let i=0;i<n;i++){ const y0=i?dev(Y+H*i/n):Y, y1=i<n-1?dev(Y+H*(i+1)/n):Y+H; if(y1<V.y||y0>V.y+V.h||y1<=y0) continue; const u=1-(i+0.5)/n, dx=A*(0.3+0.7*u)*(Math.sin(t*0.9+ph-u*2.2)+0.45*Math.sin(t*2.1+ph*2-u*5));
    b.drawImage(c,0,(y0-Y)/H*c.height,c.width,(y1-y0)/H*c.height,X+dx,y0,W,y1-y0); } }
const leafEase=u=>{ if(u>=1) return 1; const s=1.9, q=u-1; return 1+(s+1)*q*q*q+s*q*q; };      /* (past full size and back) */

/* drawn over the painting, under the light and the nodes: F, where the painting is (artFit); A, the page's area */
function treeLeaves(id,F,A){
  if(!leafReady()){ leafLoad(); return null; } const S=foliageState(id), now=performance.now(), P=leafPrep(), Z=F.w/TREE_LEAVES.size, [bx,by]=TREE_LEAVES.box, X=x=>F.ox+(bx+x)*Z, Y=y=>F.oy+(by+y)*Z;
  const D=TREE_LEAVES[LV.season], full=treeAllFull(S), fade=clamp((now-LV.since)/350,0,1);
  b.save(); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.globalAlpha=fade;
  /* all three: the leaves between them, and a glow behind the crown */
  S.full=clamp((S.full||0)+(full?1:-3)*Math.min(60,now-(S.ft||now))/900,0,1); if(S.ft===undefined&&full) S.full=1; S.ft=now;
  if(S.full>0){ const c=TREE_SEASON[season()]||TREE_SEASON.spring, t=now/1000; lite(...F.at(0.5,0.34),F.w*0.36,c.a.slice(0,7),0.2*S.full*(1+0.2*Math.sin(t*0.8)));
    const [jx,jy,sy,jw,jh]=D.join, e=S.full; b.globalAlpha=fade*e; b.drawImage(LV.sheet,0,sy,jw,jh,X(jx),Y(jy)+(1-e)*6,jw*Z,jh*Z); b.globalAlpha=fade; }
  S.b.forEach((L,li)=>{ const B=P.box[li], up=L.k>L.was, lo=Math.min(L.k,L.was), whole=Math.abs(L.k-L.was)>1||L.k===4;
    const put=k=>{ if(k>0) leafSway(leafLimb(id,li,k),X(B.x),Y(B.y),B.w*Z,B.h*Z,1.5*Z,li*2.1,A); };
    if(L.t===null){ put(L.k); return; }
    const age=now-L.t, span=up?(whole?LEAF_BURST:LEAF_SPRIG):120; put(lo); let done=true;
    if(up&&L.k===4){ const u=clamp((age-span*0.75)/600,0,1); if(u>0){ b.save(); b.globalAlpha*=u; put(4); b.restore(); if(u<1) done=false; } }      /* (the shade between the leaves comes in behind them) */
    L.bits.slice().sort((p,q)=>up?q.d-p.d:p.d-q.d).forEach(o=>{ const u=up?(age-o.d*span-(o.r+0.5)*110)/LEAF_POP:1-(age-(1-o.d)*span)/260; if(up?u<1:u>0) done=false; if(u<=0) return;
      const s=up?leafEase(u):Math.min(1,u), ax=X(o.ax), ay=Y(o.ay); b.save(); b.translate(ax,ay); b.rotate((1-Math.min(1,u))*o.r*1.6); b.scale(s,s); b.drawImage(o.v,(o.x-o.ax)*Z,(o.y-o.ay)*Z,o.v.width*Z,o.v.height*Z); b.restore();
      if(up&&u<1&&whole) lite(X(o.x+o.v.width/2),Y(o.y+o.v.height/2),34*Z*(1+u)+6,TREES[id].branches[li].col,0.5*(1-u));
      if(!o.f&&u>0.35){ o.f=1; const m=up?(whole?1.1:0.5):0.9; if(Math.random()<m*0.75) leafDrop(id,li,(bx+o.x+o.v.width/2)/TREE_LEAVES.size,(by+o.y+o.v.height/2)/TREE_LEAVES.size,true); } });
    if(done){ L.t=null; L.bits=null; } });
  /* the roots */
  const R=leafRoots(), Q=TREE_LEAVES.roots; if(R) S.r.forEach((L,li)=>{ const age=L.t===null?1e9:now-L.t, u=L.k?Math.min(1,age/ROOT_GROW):1-Math.min(1,age/400); if(age>ROOT_GROW) L.t=null; if(u<=0) return;
    const [rx,ry]=Q.box, o=R[li], x=F.ox+(rx+o.x)*Z, y=F.oy+ry*Z, w=o.c.width*Z, h=o.c.height*Z; b.save();
    if(L.k&&u<1){ const [cx,cy]=F.at([0.46,0.5,0.54][li],0.70), e=1-(1-u)*(1-u); b.beginPath(); b.arc(cx,cy,F.w*0.44*e,0,TAU); b.clip(); } else b.globalAlpha*=u;
    b.drawImage(o.c,x,y,w,h); b.globalCompositeOperation='lighter'; b.globalAlpha*=0.05+0.05*Math.sin(now/1100+li*1.8); b.drawImage(o.c,x,y,w,h); b.restore(); });
  b.restore(); return S; }
/* a node's little pool of night, so it's plain to see among the leaves */
function leafShade(x,y,r){ b.save(); const g=b.createRadialGradient(x,y,r*0.5,x,y,r*2.1); g.addColorStop(0,'rgba(8,10,34,.72)'); g.addColorStop(0.55,'rgba(8,10,34,.42)'); g.addColorStop(1,'rgba(8,10,34,0)'); b.fillStyle=g; b.beginPath(); b.arc(x,y,r*2.1,0,TAU); b.fill(); b.restore(); }

/* ---------- what falls ---------- (places in fractions of the painting, so they move with it) */
function leafDrop(id,li,u,v,burst){ if(LV.fall.length>90) return; const K=LEAF_FALL[LV.season]||LEAF_FALL.spring, q=K[Math.floor(Math.random()*K.length)], col=TREES[id].branches[li].col, a=Math.random()*TAU;
  LV.fall.push({pic:driftPic(q[0],q[1]==='col'?col:q[1],q[2]),u,v,vx:burst?Math.cos(a)*0.09:-0.008,vy:burst?Math.sin(a)*0.07-0.05:0,t:0,ph:a,sp:0.7+Math.random()*0.7,z:0.0085+Math.random()*0.005,r:a}); }
function treeLeafFall(id,F,S){ if(!S) return; const now=performance.now(), dt=Math.min(50,now-(LV.ft||now))/1000; LV.ft=now;
  const all=S.full>0.5; S.b.forEach((L,li)=>{ if(L.k<4||L.t!==null||Math.random()>dt*(all?0.75:0.42)) return; const C=leafPrep().C.filter(c=>c.li===li), c=C[Math.floor(Math.random()*C.length)], [bx,by]=TREE_LEAVES.box;
    leafDrop(id,li,(bx+(c.x0+c.x1)/2)/TREE_LEAVES.size,(by+(c.y0+c.y1)/2)/TREE_LEAVES.size,false); });
  b.save(); b.imageSmoothingEnabled=true;
  LV.fall=LV.fall.filter(p=>{ p.t+=dt; const e=Math.exp(-dt*1.6); p.vx*=e; p.vy=p.vy*e+0.045*(1-e); p.u+=p.vx*dt+Math.sin(p.t*1.7*p.sp+p.ph)*0.016*dt; p.v+=p.vy*dt; p.r+=dt*p.sp*1.1; const end=p.v>0.69?1:0; p.a=Math.min(p.a??1,1)-(end?dt*0.8:0); if(p.a<=0) return false;
    if(end){ p.vy=0; p.vx=0; p.r-=dt*p.sp*1.1; } const [x,y]=F.at(p.u,p.v), z=p.z*F.w; b.save(); b.globalAlpha=p.a*Math.min(1,p.t*5); b.translate(x,y); b.rotate(p.r); b.scale(1,end?0.6:0.55+0.45*Math.abs(Math.cos(p.t*1.9*p.sp+p.ph))); b.drawImage(p.pic,-z,-z,z*2,z*2); b.restore(); return true; });
  b.restore();
  if(S.full>0) for(let i=0;i<18;i++){ const t=now/1000, k=Math.sin(t*(0.7+(i%5)*0.13)+i*2.4); if(k>0) lite(...F.at(0.14+0.72*((i*0.618)%1),0.05+0.42*((i*0.381)%1)),(3+(i%3)*1.4)*F.w/560,i%3?'#fff4c8':(TREE_SEASON[season()]||TREE_SEASON.spring).b.slice(0,7),0.85*k*S.full); } }
