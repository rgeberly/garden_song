/* ================================================================
   THE HEARTWOOD'S GATES (Dec 20, 2026; the plan: drafts/world-expansion-draft.md, section 7, and drafts/story-bible.md, section 4)
   Black brambles lie across the ways to places the Heartwood isn't big enough to hold open yet: GATES says which stage each needs (HW_STAGES' place in
   the list). They're drawn over the way's own patch (the ways-in-and-out maps), solid, and gone for good once it's opened: the tree is never smaller than
   the biggest it's been (G.hw.top), so pruning can't shut anything again. They're there from the opening on (the user, Dec 27): she can look at them as she
   first comes into the garden (opInteract, 48-opening.js). Every save has them. The test modes don't (add &gates to the address to see them).
   What a stage asks for besides its roots is in STAGE_NEEDS (44-trees.js reads it): the Branch of the Legend has to have come far enough.
   ================================================================ */
const GATES={trail:1,beach:1, mountain:2,backlane:2, forest:3,deepwoods:3,swamp:3,den:3,cove:3};
/* what she says at them, by how often she's looked (the last one from then on) */
const GATEW=[["(Black brambles, all the way across the path. These weren't here when I was little.)","(...They're cold.)"],
  ["(They're thick as my arm. I'm not getting through that.)","(The ones nearest the garden look thinner, though. Like they don't want to be any closer to the tree.)"],
  ["(Still shut. ...The Heartwood's doing something to them. It just needs to be bigger.)"]];
/* what each stage asks for besides roots: [who's counted, how many, the words for it] */
const STAGE_NEEDS={2:[{have:()=>beastKinds(),need:10,t:"kinds of pest beaten"}],3:[{have:()=>beatN('cancer')>0?1:0,need:1,goal:'cancer'},{have:()=>beatN('hoa')>0?1:0,need:1,goal:'hoa'}],4:[{have:()=>beatN('doll')>0?1:0,need:1,goal:'doll'},{have:()=>beatN('captain')>0?1:0,need:1,goal:'captain'}]};
const GATES_OFF=(ALL_TEST||PARTY_TEST||END_TEST)&&!/[?&]gates\b/.test(location.search);
const stageNeeds=s=>(STAGE_NEEDS[s]||[]).filter(n=>n.have()<n.need);
const gateShut=to=>!GATES_OFF&&!!GATES[to]&&!endingOn()&&gateStage()<GATES[to];
/* a game well under way before there were gates (no G.hw.gv) keeps the paths it had: all of them if a friend had joined or it was past GATE_DAY, else
   what it takes to be where it was saved (G.hw.open: a stage's worth, for the gates alone). Called as a save is loaded (04-state.js) */
const GATE_DAY=10;
function gatesOldSave(){ if(!G.hw) G.hw={n:{},roots:{}}; if(G.hw.gv) return; G.hw.gv=1; if(anyFriendMet()||G.day>GATE_DAY) G.hw.open=3; else if(GATES[G.area]) G.hw.open=GATES[G.area]; }
const gateStage=()=>Math.max(heartwoodStage(),G.hw&&G.hw.open||0);
const placeOpen=to=>!gateShut(to);
/* the shut ways out of where she is: their patches, a little wider, as a map of what's solid; made again when the tree grows */
let GATE_MAP=null;
function gateMap(){
  const area=G.area, Z=AREA_ZONE[area]; if(!Z||GATES_OFF||G.indoors||endingOn()) return null; const st=gateStage();
  if(GATE_MAP&&GATE_MAP.area===area&&GATE_MAP.st===st&&GATE_MAP.Z===Z) return GATE_MAP;
  const shut={}; let any=false; ZONE_DESTS.forEach((d,i)=>{ if(GATES[d]&&st<GATES[d]&&(ZONE_PATHS.includes(d))){ shut[i+1]={to:d,x0:1e9,x1:-1,y0:1e9,y1:-1,n:0,sx:0,sy:0}; } });
  const M=new Uint8Array(Z.w*Z.h), R=Math.max(1,Math.round(12/Z.cell));
  for(let y=0;y<Z.h;y++) for(let x=0;x<Z.w;x++){ const s=shut[Z.Z[y*Z.w+x]]; if(!s) continue; any=true; s.n++; s.sx+=x; s.sy+=y; s.x0=Math.min(s.x0,x); s.x1=Math.max(s.x1,x); s.y0=Math.min(s.y0,y); s.y1=Math.max(s.y1,y);
    for(let j=-R;j<=R;j++) for(let i=-R;i<=R;i++) if(x+i>=0&&y+j>=0&&x+i<Z.w&&y+j<Z.h) M[(y+j)*Z.w+x+i]=1; }
  /* (each patch on its own: the beach has two ways to the cove) */
  const list=[]; if(any){ const seen=new Uint8Array(Z.w*Z.h); for(let y=0;y<Z.h;y++) for(let x=0;x<Z.w;x++){ const i0=y*Z.w+x, s=shut[Z.Z[i0]]; if(!s||seen[i0]) continue;
      const q=[i0]; seen[i0]=1; const g={to:s.to,x0:x,x1:x,y0:y,y1:y,n:0}; while(q.length){ const i=q.pop(), a=i%Z.w, c=(i/Z.w)|0; g.n++; g.x0=Math.min(g.x0,a); g.x1=Math.max(g.x1,a); g.y0=Math.min(g.y0,c); g.y1=Math.max(g.y1,c);
        for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){ const X=a+u, Y=c+v, k=Y*Z.w+X; if(X>=0&&Y>=0&&X<Z.w&&Y<Z.h&&!seen[k]&&Z.Z[k]===Z.Z[i0]){ seen[k]=1; q.push(k); } } }
      if(g.n>=4){ const c=Z.cell; list.push({to:g.to,x0:g.x0*c,x1:(g.x1+1)*c,y0:g.y0*c,y1:(g.y1+1)*c}); } } }
  return GATE_MAP={area,st,Z,M,list,any}; }
function gateSolid(x,y){ const T=gateMap(); if(!T||!T.any) return false; const c=T.Z.cell, i=Math.floor(x/c), j=Math.floor(y/c); return i>=0&&j>=0&&i<T.Z.w&&j<T.Z.h&&T.M[j*T.Z.w+i]===1; }
const nearGate=()=>{ const T=gateMap(); if(!T||!T.any) return null; const x=G.player.x, y=G.player.y+9; return T.list.find(g=>x>g.x0-34&&x<g.x1+34&&y>g.y0-34&&y<g.y1+34)||null; };
function gateInteract(){ const g=nearGate(); if(!g) return false; const n=G.story.gateN||0, L=GATEW[Math.min(n,GATEW.length-1)]; G.story.gateN=n+1;
  playStory([{run:()=>{ G.player.dir=dirFromVec((g.x0+g.x1)/2-G.player.x,(g.y0+g.y1)/2-G.player.y-9); G.player.moving=false; }}].concat(L.map((t,i)=>({say:'kaitlyn',face:i?'kaitlyn-questioning':'kaitlyn-concerned',text:t})))); return true; }
/* ---------- drawing them ---------- */
/* Seven pieces (BRAMBLES, js/data/brambles.js, tools/build_gates.py) laid over each other, never the same way twice in a row (Dec 21; it was one picture
   over and over): tall tangles at the back with arching clumps at the ends, a hedge of them before those, then creepers and shoots out over the ground.
   Each stands by its own foot, is as big as she is there and more, and stirs a little. GATE_TALL: what stands tall, how tall against her (her height is
   69 of these); [piece, height, flipped?] */
let IMG_BRAMBLES=null; const bramblesImg=()=>{ if(!IMG_BRAMBLES) IMG_BRAMBLES=fetchImg('assets/sprites/brambles.webp'); return imgOk(IMG_BRAMBLES)?IMG_BRAMBLES:null; };
const GATE_TALL=[['tangle',92],['thicket',84]], gateRnd=(a,b)=>{ const s=Math.sin(a*127.1+b*311.7+17.3)*43758.5453; return s-Math.floor(s); };
/* a way's pieces, worked out once: x, y their feet, h how tall */
function gatePieces(g,gi,W,H){
  const side=g.x0<20||g.x1>W-20, cx=(g.x0+g.x1)/2, k=placeKait((g.y0+g.y1)/2), L=[], r=(i,j)=>gateRnd(gi*13+i+g.x0*0.37,j+g.y0*0.11);
  const put=(n,x,y,h,flip,i)=>L.push({n,x,y,h:h*k*(0.92+0.18*r(i,7)),flip,ph:i*1.7+gi,s:0.006+0.008*r(i,8)});
  if(side){                                /* (a way off to the side: from the back to the front, down its opening) */
    const out=g.x0<20?-1:1, h=g.y1-g.y0+30*k, n=Math.max(3,Math.round(h/(21*k))), x0=cx-out*17*k;
    for(let i=0;i<n;i++){ const y=g.y0-8*k+h*i/(n-1), u=i/(n-1), T=GATE_TALL[(i+gi)%2], low=u>0.7;
      put(low?'hedge':T[0],x0+(r(i,1)-0.5)*22*k+out*8*k,y,low?44:T[1]*(1-0.22*u),r(i,2)>0.5,i);
      if(i%2===0) put(out<0?'arch right':'arch left',x0-out*(20+8*r(i,3))*k,y+3,low?48:62,false,i+20);
      if(i%2||i===n-1) put(r(i,4)>0.45?'creeper':'shoots',x0-out*(34+12*r(i,5))*k,y+7*k,r(i,4)>0.45?26:30,r(i,6)>0.5,i+40); }
  } else {                                 /* (one leaving up or down: along it) */
    const up=g.y1<H/2, w=g.x1-g.x0+34*k, y=up?g.y1+25*k:g.y0+14*k, n=Math.max(2,Math.round(w/(40*k)));
    for(let i=0;i<n;i++){ const T=GATE_TALL[(i+gi)%2]; put(T[0],cx-w/2+w*(i+0.5)/n+(r(i,1)-0.5)*10*k,y-12*k+r(i,2)*5*k,T[1]*(up?0.86:1),r(i,3)>0.5,i); }
    put('arch right',cx-w/2-2*k,y-4*k,66,false,20); put('arch left',cx+w/2+2*k,y-4*k,66,false,21);
    const m=Math.max(1,Math.round(w/(74*k))); for(let i=0;i<m;i++) put('hedge',cx-w/2+w*(i+0.5)/m+(r(i,4)-0.5)*14*k,y+(2+r(i,5)*4)*k,42,r(i,6)>0.5,i+10);
    const q=Math.max(2,Math.round(w/(48*k))); for(let i=0;i<q;i++){ const c=r(i,9)>0.4; put(c?'creeper':'shoots',cx-w/2+w*(i+0.5)/q+(r(i,10)-0.5)*20*k,y+(9+6*r(i,11))*k,c?26:28,r(i,12)>0.5,i+40); } }
  return L; }
function gateEnts(cam){ const T=gateMap(); if(!T||!T.any) return []; bramblesImg(); const E=[], [W,H]=areaSize();
  T.list.forEach((g,gi)=>{ if(!g.pieces) g.pieces=gatePieces(g,gi,W,H);
    if(!hlDrawing&&(g.x1-cam.x<-160||g.x0-cam.x>SCR_W/Math.min(viewZ,ZV)+160)) return;
    const L=g.pieces.map(q=>({y:q.y,o:'gate'+gi,f:()=>drawBrambles(b,q,q.x-cam.x,q.y-cam.y)}));
    L.reduce((a,e)=>e.y>=a.y?e:a).whole=L;          /* (the one drawn last has them all, for the gold outline round the lot: hlEnt, 49-highlights.js) */
    E.push(...L); });
  return E; }
/* what A would look at here (actTarget, 49-highlights.js): the brambles she's by, all their pieces as one thing (box: round them, the place's px) */
function gateTarget(){ const g=nearGate(), T=g&&gateMap(); if(!g||!g.pieces||!bramblesImg()) return null; let x0=1e9, y0=1e9, x1=-1e9, y1=-1e9;
  g.pieces.forEach(q=>{ const R=BRAMBLES[q.n]; if(!R) return; const w=R[2]*q.h/R[3]*0.6+q.h*0.1; x0=Math.min(x0,q.x-w); x1=Math.max(x1,q.x+w); y0=Math.min(y0,q.y-q.h-4); y1=Math.max(y1,q.y+8); });
  return x1>x0?{o:'gate'+T.list.indexOf(g),box:[x0,y0,x1,y1]}:null; }
function drawBrambles(c,q,x,y,a){ const im=bramblesImg(), R=BRAMBLES[q.n]; if(!im||!R) return; const s=q.h/R[3], w=R[2]*s, sway=Math.sin(G.t/1500+q.ph)*q.s; c.save(); c.globalAlpha=a===undefined?1:a;
  if(!hlDrawing&&!q.flat){ c.save(); c.globalAlpha*=q.h>40?0.26:0.16; c.fillStyle='#120e1c'; c.beginPath(); c.ellipse(x,y-1,w*0.42,Math.min(q.h*0.11,w*0.14),0,0,TAU); c.fill(); c.restore(); }
  c.translate(x,y); c.transform(q.flip?-1:1,0,sway,1,0,0); c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high'; c.drawImage(im,R[0],R[1],R[2],R[3],-w/2,-R[4]*s,w,q.h); c.restore(); }
