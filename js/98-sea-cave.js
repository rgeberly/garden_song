/* ================================================================
   THE SEA CAVE (Dec 24, 2026; the user's plan). From the back of the cave's mouth in Bottlenose Cove into two places (their walls and props:
   tools/cave_map.py; how a dungeon's places hang together: 89-dungeons.js):
   - the Sea Cave (seacave): sand, blue-grey rock, tide pools, and a great waterfall down from a hole in the roof. A ledge goes round behind the
     falling water (CFALL: drawn over her there, see-through), and there, behind it, is the doorway on. Nobody says so.
   - Behind the Falls (grotto): dark, a skull, what's left of somebody's treasure, lanterns, black water, and the jetty where Panama keeps his boat
     (BOAT_AT, boatEnts, askBoat: 92-fermata.js), once she's given him his photo.
   Their pests are the cove's and the caves' own; it's the best place there is for Bingbong and Panama Jr. Jr. (BINGBONG_P, JRJR_AT).
   dungS('cave') {in, back (the days she first saw each), coin (she's had the treasure)}. Every word is in CAVEW. To try it: ?alltest&cave, or caveTest('cave'|'behind'|'boat').
   ================================================================ */
const CAVE=()=>dungS('cave'), CAVE_LOOKS={};
const CAVEW={
  first:[K('amazed',"(Oh.)"),K('amazed',"(...Oh, wow.)")],
  behind:[K('concerned',"(It's a lot colder back here.)"),K('questioning',"(And somebody's been keeping the lanterns lit.)")],
  skull:[[K('concerned',"(That's a skull.)"),K('questioning',"(It's been here long enough for a hermit crab to move in.)")],[K('questioning',"(Somebody's put a flower next to him.)"),K('concerned',"(It's a fresh one.)")]],
  treasure:[[K('amazed',"(A treasure chest! An actual TREASURE CHEST!)"),K('side-eye',"(...It's full of sand.)"),K('questioning',"(There's a note. \"I owe you one treasure. P.\")")],[K('side-eye',"(\"I owe you one treasure. P.\")")]],
  coin:"(And one coin, for the wait.)",
  boat:[[K('questioning',"(It used to be a rowboat. Now it's mostly holes.)")]],
};
/* ---------- the falling water ----------
   In the painting's px (4032 across): its edges at the top, partway and at the pool; from: how far down it she can be behind it; foot: what it stands at (feet
   above that are behind it). From the front it's solid (the user, Dec 25: the door behind it isn't to be seen; tools/cave_falls.py). While she's behind it (k,
   0 to 1) what's there shows through (back, cave_behind.webp, under her) and the painting's own water is laid over her at `veil`, and streaks of light run down all of it, quicker as they fall */
const CFALL={edge:[[88,1796,2368],[500,1778,2374],[1140,1742,2392]], from:640, foot:1062, veil:0.5, top:440, k:0, back:null, box:[1690,440,760,680], w:4032, tile:null, over:null, cv:null};
const cfallAt=y=>{ const E=CFALL.edge; let i=0; while(i<E.length-2&&y>E[i+1][0]) i++; const [y0,a0,b0]=E[i],[y1,a1,b1]=E[i+1], u=clamp((y-y0)/(y1-y0),0,1); return [a0+(a1-a0)*u,b0+(b1-b0)*u]; };
const cfallBox=()=>{ const E=CFALL.edge, x0=Math.min(...E.map(e=>e[1]))-60, x1=Math.max(...E.map(e=>e[2]))+60; return [x0,0,x1-x0,E[E.length-1][0]+30]; };
/* a mask of it, soft at its sides (k: canvas px a painting px) */
function cfallMask(c,k,x0,y0,h,soft,a=1){ for(let y=Math.max(0,Math.round((CFALL.edge[0][0]-y0)*k));y<h*k;y++){ const [l,r]=cfallAt(y0+y/k), L=(l-x0)*k, R=(r-x0)*k, s=soft*k, g=c.createLinearGradient(L-s,0,R+s,0), w=R-L+2*s; g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(2*s/w,'rgba(0,0,0,'+a+')'); g.addColorStop(1-2*s/w,'rgba(0,0,0,'+a+')'); g.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=g; c.fillRect(0,y,c.canvas.width,1); } }
function cfallMake(){ const im=placeImg('seacave'); if(!im||!imgOk(im)) return false; if(CFALL.over&&CFALL.im===im) return true; CFALL.im=im;
  const [X,,W]=cfallBox(), H=CFALL.edge[CFALL.edge.length-1][0]+20-CFALL.top, q=im.naturalWidth/CFALL.w, o=CFALL.over=document.createElement('canvas'); o.width=Math.round(W*q); o.height=Math.round(H*q); const c=o.getContext('2d'); cfallMask(c,q,X,CFALL.top,H,34,CFALL.veil); { c.globalCompositeOperation='destination-in'; const g=c.createLinearGradient(0,0,0,240*q); g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,0,1)'); c.fillStyle=g; c.fillRect(0,0,o.width,o.height); } c.globalCompositeOperation='source-in'; c.drawImage(im,X*q,CFALL.top*q,W*q,H*q,0,0,o.width,o.height);
  /* streaks: a tile that repeats up and down */
  const t=CFALL.tile=document.createElement('canvas'); t.width=192; t.height=384; const g=t.getContext('2d'); let s=9; const R=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<150;i++){ const x=R()*192, y=R()*384, L=40+R()*150, w=0.8+R()*2.6, a=0.10+R()*0.34; for(const dy of [0,-384]){ const G2=g.createLinearGradient(0,y+dy,0,y+dy+L); G2.addColorStop(0,'rgba(255,255,255,0)'); G2.addColorStop(0.7,'rgba(240,255,255,'+a+')'); G2.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=G2; g.fillRect(x,y+dy,w,L); } }
  const m=CFALL.mask=document.createElement('canvas'); m.width=168; m.height=Math.round(cfallBox()[3]/W*168); cfallMask(m.getContext('2d'),168/W,X,0,cfallBox()[3],40); return true; }
const cfallIn=()=>{ const f=PLACES.seacave.w/CFALL.w, P=G.player, [l,r]=cfallAt(1000); return P.y+9<CFALL.foot*f&&P.y+9>CFALL.from*f&&P.x>(l-30)*f&&P.x<(r+30)*f; };
function cfallBack(cam){ if(hlDrawing) return; if(!CFALL.back) CFALL.back=fetchImg('assets/sprites/cave_behind.webp'); const dt=Math.min(60,Math.max(0,G.t-(CFALL.t||G.t))); CFALL.t=G.t; CFALL.k=clamp(CFALL.k+(cfallIn()?dt:-dt)/420,0,1); if(CFALL.k<=0||!imgOk(CFALL.back)) return;
  const f=PLACES.seacave.w/CFALL.w, [x,y,w,h]=CFALL.box; b.save(); b.globalAlpha*=CFALL.k; b.imageSmoothingEnabled=true; b.drawImage(CFALL.back,x*f-cam.x,y*f-cam.y,w*f,h*f); b.restore(); }
function drawCFall(cam){ if(!cfallMake()) return; const f=PLACES.seacave.w/CFALL.w, [X,,W,H]=cfallBox(), x=X*f-cam.x, y=-cam.y, w=W*f, h=H*f; if(x>viewWW()||x+w<0||y+h<0) return; b.save(); b.imageSmoothingEnabled=true;
  if(CFALL.k>0||cfallIn()) b.drawImage(CFALL.over,x,CFALL.top*f-cam.y,w,CFALL.over.height/CFALL.over.width*w);
  if(waterK()>0){ const cv=CFALL.cv||(CFALL.cv=document.createElement('canvas')), M=CFALL.mask; if(cv.width!==M.width){ cv.width=M.width; cv.height=M.height; } const c=cv.getContext('2d'), t=G.t/1000; c.globalCompositeOperation='source-over'; c.clearRect(0,0,cv.width,cv.height);
    for(const [v,z,a,dx] of [[150,1,0.85,0],[230,1.5,0.7,-60]]){ c.globalAlpha=a; const th=384*z, y0=(t*v)%th-th; for(let yy=y0;yy<cv.height;yy+=th) for(let xx=dx;xx<cv.width;xx+=192*z) c.drawImage(CFALL.tile,xx,yy,192*z,th); }
    c.globalAlpha=1; c.globalCompositeOperation='destination-in'; c.drawImage(M,0,0); b.globalCompositeOperation='lighter'; b.globalAlpha=(0.36-0.14*CFALL.k)*Math.min(1,waterK()); b.drawImage(cv,x,y,w,h); b.globalCompositeOperation='source-over'; b.globalAlpha=1; }
  b.restore(); }
/* spray where it lands, and rings going out over the pool */
function cfallSpray(cam){ const f=PLACES.seacave.w/CFALL.w, [l,r]=cfallAt(1130), y=1130*f-cam.y, t=G.t/1000; if(waterK()<=0) return;
  for(let i=0;i<9;i++){ const p=(t*0.23+i*0.37)%1, x=(l+(r-l)*((i*0.618)%1))*f-cam.x+Math.sin(t+i*2)*5, a=Math.sin(p*Math.PI)*0.12; glowAt(x,y-p*20+4,22+p*26,'#dff6ff',a); } }
const cfallRings=cam=>{ const f=PLACES.seacave.w/CFALL.w, x=2070*f-cam.x, y=1175*f-cam.y, t=G.t/1000; if(waterK()<=0) return; b.save(); b.beginPath(); b.ellipse(2075*f-cam.x,1330*f-cam.y,780*f,196*f,0,0,TAU); b.clip(); b.lineWidth=1.1; for(let i=0;i<4;i++){ const p=(t*0.16+i/4)%1; b.strokeStyle='rgba(236,255,255,'+(0.42*Math.sin(Math.min(1,p*3)*Math.PI/2)*(1-p)).toFixed(3)+')'; b.beginPath(); b.ellipse(x,y,(70+150*p),(12+46*p),0,0,TAU); b.stroke(); } b.restore(); };
/* ---------- light ---------- */
/* the little blue plants in the cracks that give light, and specks of it drifting up through the dark (Dec 25, the user's: ethereal, not only spooky) */
const CAVE_BLOOMS=[[314,229],[183,257],[175,117],[609,162],[790,264]];
function caveDust(cam){ if(!FX2||hlDrawing) return; const t=G.t/1000, W=viewWW()+40, H=VIEW_H/ZV+40; for(let i=0;i<26;i++){ const sp=3+i%5, x=(((i*137.5+Math.sin(t*0.21+i*1.7)*16-cam.x)%W)+W)%W-20, y=((((i*89.3-t*sp)-cam.y)%H)+H)%H-20, tw=0.5+0.5*Math.sin(t*(0.7+i%4*0.22)+i*2.4); glowAt(x,y,1.6+i%3*0.7,i%4?'#bfeaff':'#d8c8ff',0.75*tw); if(!(i%6)) glowAt(x,y,7,'#8fd8ff',0.16*tw); } }
/* how much of the day is up in the hole in the roof */
const caveDay=()=>{ const h=G.clock/60; return clamp(h-5.5,0,1)*clamp(sunsetHour()+0.8-h,0,1); };
Object.assign(DUNG.seacave||(DUNG.seacave={}),{max:4,
  dark:()=>{ const d=caveDay(); return {rgb:[18,34,60],a:0.62-0.36*d,r:118,la:0.55}; },
  lights:()=>{ const d=caveDay(), col=d>0.4?'#eafaff':'#a8c4ff', a=0.22+0.06*d; return [{x:494,y:40,r:150,col,a,core:0.12},{x:494,y:150,r:130,col,a:a*0.6},{x:494,y:290,r:150,col:'#a8f0ee',a:a*0.6},{x:10,y:366,r:130,col:d>0.4?'#ffe9b8':'#9fb8f0',a:0.2+0.42*d},
    {x:268,y:436,r:62,col:'#7ae8e0',a:0.36},{x:610,y:438,r:54,col:'#7ae8e0',a:0.36},{x:750,y:333,r:40,col:'#7ae8e0',a:0.34},{x:900,y:470,r:120,col:'#6fd8e0',a:0.36}].concat(CAVE_BLOOMS.map(([x,y])=>({x,y,r:38,col:'#8fe4ff',a:0.34,core:0.12}))); },
  pool:()=>['bats','octopus','palmetto','moray'], under:cam=>{ cfallBack(cam); cfallRings(cam); }, ents:cam=>[{y:CFALL.foot*PLACES.seacave.w/CFALL.w,f:()=>{ if(!hlDrawing) drawCFall(cam); }}], top:cam=>{ cfallSpray(cam); caveDust(cam); },
  enter:()=>{ if(!CAVE().in&&!withoutKait()){ CAVE().in=G.day; playStory([{wait:900}].concat(CAVEW.first)); } }});
{ const L=[[233,195],[609,264],[814,275]], D=DUNG.grotto, T=D.target, A=D.act;
  /* what A finds: [words, near (x, y, rx, ry: her feet), the outline's oval] */
  const LOOK=[['skull',[326,384,36,24],[324,367,21,17]],['treasure',[386,248,48,24],[386,212,40,28]],['boat',[474,440,100,40],[474,430,92,46]]];
  const near=()=>{ const x=G.player.x, y=G.player.y+9; return LOOK.find(([,[cx,cy,rx,ry]])=>Math.hypot((x-cx)/rx,(y-cy)/ry)<1); };
  Object.assign(D,{max:3, dark:{rgb:[12,18,34],a:0.50,r:112,la:0.5}, lights:()=>L.map(([x,y])=>({x,y,r:92,col:'#ffc878',a:0.86,fl:1,core:0.2})).concat([{x:6,y:308,r:104,col:'#a8d8f0',a:0.42},{x:940,y:330,r:120,col:'#7affc8',a:0.16}]),
    pool:()=>['bats','octopus','cavecricket'],
    enter:from=>{ if(!CAVE().back&&from==='seacave'){ CAVE().back=G.day; playStory([{wait:900}].concat(CAVEW.behind)); } },
    target:()=>T()||(q=>q?shapeT('grotto',q[0]==='boat'?'oldboat':q[0])||{oval:q[2]}:null)(near()),
    act:()=>{ if(A()) return true; const q=near(); if(!q) return false; const n=CAVE_LOOKS[q[0]]||0, W=CAVEW[q[0]], P=G.player; CAVE_LOOKS[q[0]]=n+1; P.dir=dirTo(q[2][0],q[2][1]); P.moving=false;
      if(q[0]==='treasure'&&!CAVE().coin){ CAVE().coin=G.day; playStory(W[0].concat([{run:()=>{ G.coins+=1; }},{popup:"Got 1 coin!",item:{coins:1}},K('questioning',CAVEW.coin)])); } else playStory(W[q[0]==='treasure'?1:n%W.length]); return true; }}); }
/* ---------- its pests ---------- */
Object.assign(BINGBONG_P,{seacave:0.16,grotto:0.2}); Object.assign(JRJR_AT,{seacave:1/5,grotto:1/5});
/* (the moray's always at the edge of a tide pool) */
const CAVE_EELS=[[186,440],[350,441],[540,440],[680,441],[702,336]];
spawnMtnPest=(was=>function(){ const L=roamList(), n=L.length; was(); if(G.area!=='seacave'||L.length===n) return; const p=L[L.length-1]; if(p.species!=='moray') return; const P=G.player, O=CAVE_EELS.filter(([x,y])=>Math.hypot(x-P.x,y-P.y)>130&&!L.some(q=>q!==p&&Math.hypot(q.x-x,q.y-y)<30)); if(!O.length){ L.pop(); return; } const q=O[ri(0,O.length-1)]; p.x=q[0]; p.y=q[1]; })(spawnMtnPest);
/* ---------- the way in, from the back of the mouth ---------- */
PLACES.cove.arrive.seacave={x:1024,y:280,dir:4,fixed:true};
function caveTest(what){ if(!ALL_TEST&&!PARTY_TEST) return "Open the game with ?alltest first."; if(what==='boat') return shipTest('boat'); if(what==='behind') return dungTest('grotto'); if(what==='door') return dungTest('seacave',400,232); return dungTest('seacave'); }
{ const q=/[?&]cave\b(?:=(\w+))?/.exec(location.search); if(q){ const iv=setInterval(()=>{ try{ if(typeof G!=='undefined'&&G&&G.scene==='world'&&!B&&assetsReady>=5&&areaReady()&&!openingOn()){ clearInterval(iv); caveTest(q[1]||'cave'); } }catch(e){} },500); } }
