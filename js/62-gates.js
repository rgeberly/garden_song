/* ================================================================
   THE HEARTWOOD'S GATES (Dec 20, 2026; the plan: drafts/world-expansion-draft.md, section 7, and drafts/story-bible.md, section 4)
   Black brambles lie across the ways to places the Heartwood isn't big enough to hold open yet: GATES says which stage each needs (HW_STAGES' place in
   the list). They're drawn over the way's own patch (the ways-in-and-out maps), solid, and gone for good once it's opened: the tree is never smaller than
   the biggest it's been (G.hw.top), so pruning can't shut anything again. Every save has them. The test modes don't (add &gates to the address to see them).
   What a stage asks for besides its roots is in STAGE_NEEDS (44-trees.js reads it): the Branch of the Legend has to have come far enough.
   ================================================================ */
const GATES={trail:1,beach:1, mountain:2,backlane:2, forest:3,deepwoods:3,swamp:3,den:3,cove:3};
/* what she says at them, by how often she's looked (the last one from then on) */
const GATEW=[["(Black brambles, all the way across the path. These weren't here when I was little.)","(...They're cold.)"],
  ["(They're thick as my arm. I'm not getting through that.)","(The ones nearest the garden look thinner, though. Like they don't want to be any closer to the tree.)"],
  ["(Still shut. ...The Heartwood's doing something to them. It just needs to be bigger.)"]];
/* what each stage asks for besides roots: [who's counted, how many, the words for it] */
const STAGE_NEEDS={2:[{have:()=>beastKinds(),need:10,t:"kinds of pest beaten"}],3:[{have:()=>beatN('cancer')>0?1:0,need:1,goal:'cancer'},{have:()=>beatN('hoa')>0?1:0,need:1,goal:'hoa'}]};
const GATES_OFF=(ALL_TEST||PARTY_TEST||END_TEST)&&!/[?&]gates\b/.test(location.search);
const stageNeeds=s=>(STAGE_NEEDS[s]||[]).filter(n=>n.have()<n.need);
const gateShut=to=>!GATES_OFF&&!!GATES[to]&&!openingOn()&&!endingOn()&&gateStage()<GATES[to];
/* a game well under way before there were gates (no G.hw.gv) keeps the paths it had: all of them if a friend had joined or it was past GATE_DAY, else
   what it takes to be where it was saved (G.hw.open: a stage's worth, for the gates alone). Called as a save is loaded (04-state.js) */
const GATE_DAY=10;
function gatesOldSave(){ if(!G.hw) G.hw={n:{},roots:{}}; if(G.hw.gv) return; G.hw.gv=1; if(anyFriendMet()||G.day>GATE_DAY) G.hw.open=3; else if(GATES[G.area]) G.hw.open=GATES[G.area]; }
const gateStage=()=>Math.max(heartwoodStage(),G.hw&&G.hw.open||0);
const placeOpen=to=>!gateShut(to);
/* the shut ways out of where she is: their patches, a little wider, as a map of what's solid; made again when the tree grows */
let GATE_MAP=null;
function gateMap(){
  const area=G.area, Z=AREA_ZONE[area]; if(!Z||GATES_OFF||G.indoors||openingOn()||endingOn()) return null; const st=gateStage();
  if(GATE_MAP&&GATE_MAP.area===area&&GATE_MAP.st===st&&GATE_MAP.Z===Z) return GATE_MAP;
  const shut={}; let any=false; ZONE_DESTS.forEach((d,i)=>{ if(GATES[d]&&st<GATES[d]&&(ZONE_PATHS.includes(d))){ shut[i+1]={to:d,x0:1e9,x1:-1,y0:1e9,y1:-1,n:0,sx:0,sy:0}; } });
  const M=new Uint8Array(Z.w*Z.h), R=Math.max(1,Math.round(9/Z.cell));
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
let IMG_BRAMBLES=null; const bramblesImg=()=>{ if(!IMG_BRAMBLES) IMG_BRAMBLES=fetchImg('assets/sprites/brambles.webp'); return imgOk(IMG_BRAMBLES)?IMG_BRAMBLES:null; };
/* (rows of them down a way that leaves sideways; two deep, and as many across as it's wide, on one that leaves up or down. Each stands by its own foot,
   and stirs a little) */
function gateEnts(cam){ const T=gateMap(); if(!T||!T.any) return []; bramblesImg(); const E=[], [W,H]=areaSize();
  T.list.forEach((g,gi)=>{ const w=g.x1-g.x0, h=g.y1-g.y0, side=g.x0<20||g.x1>W-20, cx=(g.x0+g.x1)/2, k=placeKait((g.y0+g.y1)/2), bw=96*k;
    const put=(x,y,i)=>E.push({y,o:'gate'+gi,f:()=>drawBrambles(b,x-cam.x,y-cam.y,bw,(i+gi)%2,i*1.7+gi)});
    if(side){ const n=Math.max(2,Math.round((h+22)/(20*k))); for(let i=0;i<n;i++) put(cx+(g.x0<20?bw*0.16:-bw*0.16)+(i%2?6:-6),g.y0+6+(h+16)*(n>1?i/(n-1):0.5),i); }
    else { const n=Math.max(1,Math.round((w+20)/(bw*0.72))); for(let r=0;r<2;r++) for(let i=0;i<n;i++) put(cx+(i-(n-1)/2)*bw*0.72+(r?bw*0.2:-bw*0.1),g.y1<H/2?g.y1+10-r*14*k:g.y0+(r?15*k:0),i*2+r); } });
  return E; }
function drawBrambles(c,x,y,w,flip,ph,a){ const im=bramblesImg(); if(!im) return; const h=w*im.naturalHeight/im.naturalWidth, q=Math.sin(G.t/1300+ph)*0.012; c.save(); c.globalAlpha=a===undefined?1:a;
  if(!hlDrawing){ c.save(); c.globalAlpha*=0.3; c.fillStyle='#141020'; c.beginPath(); c.ellipse(x,y-1,w*0.47,h*0.17,0,0,TAU); c.fill(); c.restore(); }
  c.translate(x,y); c.scale(flip?-1:1,1); c.transform(1,0,q,1,0,0); c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high'; c.drawImage(im,-w/2,-h+3,w,h); c.restore(); }
