/* ================================================================
   THE ENDING, a first draft (Dec 20, 2026; as settled in drafts/story-bible.md, section 6)
   ?ending in the address plays it, with nothing saved (New Game); ?ending=dawn or ?ending=town starts further on. Nothing in the
   game leads to it yet: the caverns under the Heartwood and the fight with the Onighee come first (endingStart is what the won
   fight should call).
   Every word is in ENDW: edit them freely, as in the opening.
   What's a stand-in until it's drawn or recorded (the prompts: tools/perchance-prompts.md): the cavern itself (drawEndRoots), the
   Onighee, the children and Sunshine (shapes of light cut from Kaitlyn's, Phil's and Ginger's own pictures: endGhost), Dizzy
   (50-dizzy.js), the Heartwood's last stage (the Ancient one, bigger: endTreeK) and the creature's hum (made from the duet).

   Parts:  roots  under the Heartwood: the hum, Sunshine, the children, goodbye
           dawn   the garden at sunrise: what the light's waiting for
           town   the next day: everyone, and the sunflowers
   ================================================================ */
const GHOSTS={Sunshine:{name:"Sunshine",ghost:'#ffe9a8'},Din:{name:"Din",ghost:'#a8d8ff'},Crystal:{name:"Crystal",ghost:'#ffc8e8'},Little:{name:"Sunshine",ghost:'#ffe9a8'}};
const GS=(n,text,more)=>({say:'npc',who:GHOSTS[n],text,...more});
const ENDW={
  tired:[K('concerned',"(It isn't mean. It's cornered.)"),
    K('determined',"(...It's shivering.)")],
  lantern:[K('concerned',"(...Nothing. It never worked for him, either.)")],
  beside:[K('crying',"...Grandma.")],
  who:[GS('Crystal',"...Din?"),GS('Din',"I'm here."),
    GS('Sunshine',"Kaitlyn, sweetheart. This is Din. And that's Crystal."),
    GS('Sunshine',"They were my very best friends. Mama said they'd moved away."),
    K('sad',"...The well.")],
  sorry:[GS('Din',"I pushed her. It was only a little. I tried to catch her."),
    GS('Crystal',"I pushed first."),
    GS('Din',"I'm sorry I let go."),
    GS('Crystal',"You didn't let go. You came with me."),
    GS('Din',"We were so cold. And it was so warm up there. We didn't know it was you."),
    GS('Sunshine',"I know you didn't. You only had to ask."),
    GS('Crystal',"We're sorry about your tomatoes."),
    K('amazed',"...It was YOU?"),
    GS('Sunshine',"Go on ahead, now, you two. I'll be right behind you.")],
  goodbye:[K('crying',"I wasn't there, Grandma."),
    GS('Sunshine',"You were on your way home. It was the last thing I knew, and it was the best thing I knew."),
    K('crying',"I don't want to let go."),
    GS('Sunshine',"Neither do I, sweetheart. But we both know what's right.")],
  /* the garden, at sunrise */
  glow:[K('questioning',"(...Not yet?)")],
  light:[K('sad',"...What are you waiting for, Grandma?")],
  fell:[K('amazed',"Dizzy!")],
  dizzy:[K('crying',"Good girl... good girl. Easy."),
    K('crying',"You've watched out for me for so long, but... I'll be okay."),
    K('warm-smile',"Do you... wanna go play with them?")],
  thanks:{label:"Dizzy",text:"Thank you."},
  /* the next day */
  town:[N('Lil',"Oh my GOD."),N('Ruby',"Honey, I have been here since six. I brought a chair."),
    N('Doc',"It's, um. It's very large. I don't have a better word. I looked for one."),
    N('Gerald',"...I pruned the last one by hand.")],
  /* (between Doc and Gerald, if he's one of them by then) */
  count:[{say:'dracula',text:"TREMBLE, mortal!"},N('Gerald',"Mornin', Count."),{say:'dracula',text:"...Good morning, Gerald."}],
  prune:[K('grin',"Well, you'd better get your ladder, Gerald."),
    N('Gerald',"My ladder?"),
    K('big-smile',"My sunflowers need full sun.")],
  collar:[K('warm-smile',"(Dizzy's collar, on the lowest branch. ...Somebody's polished it.)")],
};
const END_TEST=location.search.match(/[?&]ending\b(?:=(\w+))?/);
const END={on:false,part:null,mus:null,t0:0,from:0,oni:null,g:{},k:0,tree:0,spark:null,folk:null};
const endingOn=()=>END.on, endMusic=()=>END.mus, endWx=()=>END.on?'sunny':null;
if(typeof ASSET_MUS!=='undefined'){ ASSET_MUS.sunshine_duet='assets/audio/music_sunshine_duet.m4a'; ASSET_MUS.onighee_hum='assets/audio/onighee_hum.m4a'; }
/* a tune from a point in it, and waiting till it's got to another (s; kept by the clock where the sound can't play) */
const endPlay=(k,from)=>({run:()=>{ const a=trackFor(k); if(a) try{ a.loop=false; a.currentTime=from; }catch(e){} END.mus=k; END.t0=performance.now(); END.from=from; }});
const endAt=s=>({until:()=>(performance.now()-END.t0)/1000+END.from>=s});
function endingStart(part){
  OP.met=true; END.on=true; END.oni=null; END.g={}; END.tree=0; END.spark=null; END.folk=null; END.mus=null; OP.mv=[]; OP.cam=null; G.pests=[]; G.swim=false; G.suit=false;
  hwRoots(); G.hw.planted=true; HW_ROOTS.forEach((R,li)=>R.nodes.forEach((x,i)=>{ hwRoots()['h'+li+'n'+i]=1; })); HW_V++; G.hw.shown=HW_STAGES.length-1;
  ({dawn:endDawn,town:endTown}[part]||endRoots)(); }

/* ---------- under the Heartwood ---------- */
const endFloor=()=>VIEW_H*(WIDE?0.64:0.6);
/* who's down there: x from the middle, y from the floor; a: how much they show; kid: shrunk to a child (0..1); tx, ty: on their way there */
const endPut=(n,o)=>({run:()=>{ END.g[n]=Object.assign(END.g[n]||{x:0,y:0,a:0,aTo:1,kid:0,kidTo:0,dir:2,sp:0.05},o); }});
const endGone=n=>({run:()=>{ delete END.g[n]; }});
function endTick(dt){
  if(!END.on) return;
  for(const n in END.g){ const g=END.g[n], e=1-Math.exp(-dt/700); g.a+=((g.aTo??1)-g.a)*e; g.kid+=((g.kidTo||0)-g.kid)*(1-Math.exp(-dt/900));
    if(g.tx!==undefined){ const dx=g.tx-g.x, dy=(g.ty??g.y)-g.y, d=Math.hypot(dx,dy), st=g.sp*dt; g.moving=d>st; if(d<=st){ g.x=g.tx; g.y=g.ty??g.y; } else { g.x+=dx/d*st; g.y+=dy/d*st; g.walkD=(g.walkD||0)+st; if(Math.abs(dx)>1) g.dir=dy<-Math.abs(dx)?(dx>0?1:7):dx>0?2:6; } } else g.moving=false; }
  if(END.oni){ const o=END.oni; o.split+=((o.splitTo||0)-o.split)*(1-Math.exp(-dt/900)); o.calm+=((o.calmTo||0)-o.calm)*(1-Math.exp(-dt/1600)); o.a+=((o.aTo??1)-o.a)*(1-Math.exp(-dt/900)); }
  if(END.treeTo) END.tree=Math.min(1,END.tree+dt/END_GROW_MS);
  const S=END.spark; if(S&&S.tx!==undefined){ const dx=S.tx-S.x, dy=S.ty-S.y, d=Math.hypot(dx,dy), st=0.05*dt; if(d<=st){ S.x=S.tx; S.y=S.ty; } else { S.x+=dx/d*st; S.y+=dy/d*st; } }
}
const END_KEEP=document.createElement('canvas');
/* somebody made of light: a picture of someone else's, in one colour, with a glow (a stand-in) */
function endGhost(n,x,y,g){
  const col=GHOSTS[n].ghost, k=n==='Sunshine'||n==='Little'?1-0.42*g.kid:n==='Din'?0.62:0.55, s=1.15*k, W=240, H=260, c0=END_KEEP; if(c0.width!==W*2){ c0.width=W*2; c0.height=H*2; }
  const c=c0.getContext('2d'); c.setTransform(1,0,0,1,0,0); c.globalCompositeOperation='source-over'; c.clearRect(0,0,W*2,H*2); c.setTransform(2,0,0,2,W,(H-14)*2); c.scale(s,s);
  const grown=n==='Sunshine'&&g.kid<0.5, p={art:grown?'ginger':'phil',dir:g.dir,moving:g.moving,walkD:(g.walkD||0)*1.6,x:0,y:0};
  if(n==='Din'||grown){ const F=folkFrame(p); if(F){ const [im,sx,sy,w,h,ox,oy]=F; c.scale(1/SC,1/SC); c.drawImage(im,sx,sy,w,h,ox,oy,w,h); } } else drawKaitlyn(c,0,0,g.dir,G.t,false,g.moving);
  c.setTransform(1,0,0,1,0,0); c.globalCompositeOperation='source-atop'; c.globalAlpha=0.62; c.fillStyle=col; c.fillRect(0,0,W*2,H*2); c.globalAlpha=1;
  const q=0.85+0.15*Math.sin(G.t/500+x); glowAt(x,y-34*k,64*k,col,0.5*g.a*q); glowAt(x,y-2,26*k,col,0.35*g.a);
  b.save(); b.globalAlpha=0.86*g.a; b.imageSmoothingEnabled=true; b.drawImage(c0,x-W/2,y-(H-14),W,H); b.restore();
}
/* the Onighee: a heap of wet hair, long arms, and a head that comes apart into two (a stand-in) */
function drawOnighee(x,y,o){
  const t=G.t/1000, jit=(1-o.calm)*Math.sin(G.t/31)*1.2, br=Math.sin(t*(1.6-o.calm))*1.5; b.save(); b.globalAlpha=o.a; b.translate(x+jit,y); b.lineCap='round';
  b.strokeStyle='#15131a'; b.lineWidth=5; for(const q of [-1,1]){ b.beginPath(); b.moveTo(q*12,-26+br); b.quadraticCurveTo(q*(38-8*o.calm),-34+br,q*(30-10*o.calm),-2); b.stroke(); b.lineWidth=2; for(let i=-1;i<2;i++){ b.beginPath(); b.moveTo(q*(30-10*o.calm),-2); b.lineTo(q*(36-10*o.calm)+i*4,2); b.stroke(); } b.lineWidth=5; }
  const hair=(hx,hy,r,long)=>{ b.fillStyle='#1c1922'; b.beginPath(); b.ellipse(hx,hy,r,r*1.05,0,0,TAU); b.fill(); b.strokeStyle='#26222e'; b.lineWidth=2.2; for(let i=-5;i<=5;i++){ b.beginPath(); b.moveTo(hx+i*r*0.16,hy-r*0.8); b.quadraticCurveTo(hx+i*r*0.26,hy,hx+i*r*0.24+Math.sin(t*1.3+i)*1.5,hy+long); b.stroke(); } };
  b.fillStyle='#19171f'; b.beginPath(); b.ellipse(0,-18+br,20,20,0,0,TAU); b.fill();
  for(const q of o.split>0.04?[-1,1]:[0]){ const hx=q*17*o.split, hy=-46+br-Math.abs(q)*2*o.split, r=q?13+2*(1-o.split):16; hair(hx,hy,r,q?24:34);
    const e=0.35+0.65*(1-o.calm); b.fillStyle='rgba(236,240,232,'+e.toFixed(2)+')'; b.beginPath(); b.arc(hx-4,hy+1,1.9,0,TAU); b.arc(hx+4,hy+1,1.9,0,TAU); b.fill(); }
  b.restore();
}
let END_BACK=null;
/* the cavern: dark earth, the tree's great roots, moss that glows, a hole of light far up (a stand-in, painted once) */
function endBack(){
  const W=Math.ceil(SCR_W), H=Math.ceil(VIEW_H); if(END_BACK&&END_BACK.w===W&&END_BACK.h===H) return END_BACK.cv;
  const cv=document.createElement('canvas'); cv.width=W*2; cv.height=H*2; const c=cv.getContext('2d'); c.scale(2,2); let sd=7; const rn=()=>(sd=(sd*16807)%2147483647)/2147483647, f=endFloor();
  const g=c.createRadialGradient(W/2,f*0.7,20,W/2,f*0.7,W*0.75); g.addColorStop(0,'#2a3a3c'); g.addColorStop(0.5,'#182226'); g.addColorStop(1,'#0a0d12'); c.fillStyle=g; c.fillRect(0,0,W,H);
  c.lineCap='round'; for(let i=0;i<16;i++){ const x=W*(i+0.5)/16+(rn()-0.5)*40, side=x<W/2?-1:1, w0=10+rn()*22; let px0=x, py=-10; const pts=[[px0,py]]; while(py<f+10-rn()*80){ py+=26+rn()*20; px0+=side*(rn()*18)+Math.sin(py/40+i)*9; pts.push([px0,py]); }
    if(Math.abs(x-W/2)<90&&rn()<0.7) continue; for(const [col,k] of [['#0c0f12',1.25],['#33281f',1],['#4a3a2b',0.45]]){ c.strokeStyle=col; pts.forEach(([X,Y],j)=>{ if(!j) return; c.lineWidth=Math.max(2,w0*k*(1-j/pts.length*0.7)); c.beginPath(); c.moveTo(pts[j-1][0]-(k<1?w0*0.12:0),pts[j-1][1]); c.lineTo(X-(k<1?w0*0.12:0),Y); c.stroke(); }); } }
  c.fillStyle='#1b2422'; c.beginPath(); c.ellipse(W/2,f+86,W*0.72,130,0,0,TAU); c.fill(); c.fillStyle='#24312d'; c.beginPath(); c.ellipse(W/2,f+44,W*0.5,62,0,0,TAU); c.fill();
  for(let i=0;i<70;i++){ const x=rn()*W, y=f+rn()*120-22; c.fillStyle='rgba(120,220,180,'+(0.08+rn()*0.2).toFixed(2)+')'; c.beginPath(); c.ellipse(x,y,2+rn()*7,1+rn()*2,0,0,TAU); c.fill(); }
  END_BACK={w:W,h:H,cv}; return cv; }
function drawEndRoots(){
  b.save(); b.beginPath(); b.rect(0,0,SCR_W,VIEW_H); b.clip(); b.imageSmoothingEnabled=true; b.drawImage(endBack(),0,0,SCR_W,VIEW_H);
  const cx=SCR_W/2, f=endFloor(), L=END.light||0;
  glowAt(cx+10,-10,190,'#bfe8ff',0.25+0.2*L); for(let i=0;i<14;i++){ const q=(G.t/9000+i*0.137)%1; glowAt(cx+Math.sin(i*2.1+q*3)*SCR_W*0.4,f+30-q*f*0.9,2.2,'#a8ffe8',0.5*Math.sin(q*Math.PI)); }
  const E=[]; if(END.oni) E.push([END.oni.y||0,()=>drawOnighee(cx+END.oni.x,f+(END.oni.y||0),END.oni)]);
  for(const n in END.g){ const g=END.g[n]; if(n!=='K') E.push([g.y,()=>endGhost(n,cx+g.x,f+g.y,g)]); }
  const k=END.g.K; if(k) E.push([k.y,()=>{ const x=cx+k.x, y=f+k.y; b.save(); b.translate(x,y); b.scale(1.15,1.15); b.globalAlpha=0.3; b.fillStyle='#000'; b.beginPath(); b.ellipse(0,0,11,3,0,0,TAU); b.fill(); b.globalAlpha=1; drawKaitlyn(b,0,0,k.dir,G.t,false,k.moving); b.restore(); if(k.hold) glowAt(x+(k.hold>0?14:-14),y-26,9,'#ffe9a8',0.7); }]);
  E.sort((a,z)=>a[0]-z[0]).forEach(e=>e[1]()); b.restore(); blit();
}
function endRoots(){
  const K0={x:-64,y:8,dir:2,a:1};
  playStory([{fade:'out',ms:1},{run:()=>{ END.part='roots'; G.area='garden'; G.indoors=false; G.clock=4*60; END.oni={x:70,y:0,split:0,splitTo:0,calm:0,calmTo:0,a:1}; END.light=0; }},endPut('K',K0),{wait:600},{fade:'in',ms:2200},{wait:900}].concat(ENDW.tired,ENDW.lantern,
    [{wait:700},endPlay('sunshine_duet',74.4),{wait:5000},{run:()=>{ END.oni.calmTo=0.5; }},endAt(100.5),endPut('Sunshine',{x:-112,y:4,dir:2,a:0,aTo:1}),endAt(103.5),{run:()=>{ END.oni.calmTo=1; END.g.K.dir=6; }},endAt(109)],ENDW.beside,
    [{run:()=>{ END.g.K.dir=2; }},endAt(145.2),{wait:1600},{run:()=>{ END.mus=null; }},{wait:2600},
     /* it hums it back: one head, then two, then two children */
     endPlay('onighee_hum',0),endAt(12),{run:()=>{ END.oni.splitTo=1; }},endAt(20),endPut('Din',{x:56,y:4,dir:6,a:0}),endPut('Crystal',{x:86,y:6,dir:6,a:0}),{run:()=>{ END.oni.aTo=0; }},endAt(29.5),{run:()=>{ END.mus=null; END.oni=null; }},{wait:1400}],ENDW.who,[{wait:500}],ENDW.sorry,
    [endPut('Din',{tx:20,ty:-60,sp:0.05}),endPut('Crystal',{tx:36,ty:-64,sp:0.05}),{wait:1500},endPut('Din',{tx:14,ty:-VIEW_H,sp:0.09}),endPut('Crystal',{tx:26,ty:-VIEW_H,sp:0.09}),{wait:3600},endGone('Din'),endGone('Crystal'),{run:()=>{ END.g.K.dir=6; END.g.K.hold=-1; }},{wait:900}],ENDW.goodbye,
    /* nobody speaks; they let go at the same time, and the hand that comes away is a little girl's */
    [{wait:2600},{run:()=>{ END.g.K.hold=0; }},endPut('Sunshine',{kidTo:1,tx:-128}),{wait:2400},endPut('Sunshine',{tx:-20,ty:-50,sp:0.09}),{wait:1600},{run:()=>{ END.g.K.dir=0; }},endPut('Sunshine',{tx:12,ty:-VIEW_H,sp:0.12}),{wait:4200},endGone('Sunshine'),{wait:1800},{fade:'out',ms:3200},{wait:1500},{run:endDawn}]));
}

/* ---------- the garden at sunrise ---------- */
const END_GROW_MS=5200;
const endTreeK=()=>{ if(!(END.on&&END.tree>0||G.story&&G.story.ended)) return 0; const q=END.on?END.tree:1; return q*q*(3-2*q); };           /* (0 to 1, into its last stage: heartwoodEnts, 44-trees.js) */
const endPup=o=>({run:()=>{ END.pup=o?{...DIZ,pose:'stand',wet:false,a:0,s:1,...o}:null; }});
function endDawn(){
  const H=GARDEN.heartwood, [fx,fy]=DIZ_STEPS.foot, [dx,dy]=DIZ_STEPS.door, foot=[H.x+96,H.y+34];
  playStory([{fade:'out',ms:1},{run:()=>{ END.part='dawn'; END.g={}; END.oni=null; G.area='garden'; G.indoors=false; G.clock=5*60+40; placeImg('garden'); pupImg(); place(H.x-14,H.y+96,1); exitArmed=false; dizzyGone(); END.spark={x:foot[0],y:foot[1],a:1}; }},{until:()=>areaReady()||story.t>12000},{wait:900},{fade:'in',ms:4200},{wait:2200}].concat(ENDW.glow,
    [opFace(2),{wait:1600}],ENDW.light,
    /* the first few notes, and indoors somebody's ears come up */
    [{wait:900},endPlay('sunshine_hum',0.9),endAt(4.6),{run:()=>{ END.mus=null; }},{wait:1400},{run:()=>sfxAt('door_open')},{wait:700},opDog({x:dx,y:dy,face:false,pose:'stand',wet:false}),opFace(2),opWoof(),{wait:800},
     {run:()=>dizzyGo([DIZ_STEPS.top],0.012)},{until:()=>!DIZ.path},{wait:250},{run:dizzyFall},{wait:420}],ENDW.fell,
    [opDogStill,opGo('K',[[516,330],OP_BY],{run:true,dir:2}),opClose(1.6),opDone('K'),opKneel,{wait:1900},opWoof('whine'),{wait:900}],ENDW.dizzy,
    /* she closes her eyes; her spirit stands up beside her, still old; then a puppy, and off to the tree */
    [{wait:2200},{run:()=>{ DIZ.asleep=true; }},{wait:2200},endPup({x:fx-4,y:fy+20,face:false,aTo:0.95}),{run:()=>sfxAt('end_pup')},{wait:2600},{say:'npc',who:GHOSTS.Sunshine,label:ENDW.thanks.label,text:ENDW.thanks.text,dog:true},{wait:500},
     {run:()=>{ END.pup.sTo=0.64; END.pup.young=true; dizzyVoice('yelp'); }},{wait:1900},opClose(1),{run:()=>{ END.pup.path=[[512,330],[505,298],foot]; END.pup.sp=0.11; END.pup.pose='walk'; dizzyVoice('yelp'); kaitRise(); }},{until:()=>!END.pup.path},{wait:900},
     {run:()=>{ END.spark.tx=H.x; END.spark.ty=H.y-30; END.pup.path=[[H.x+6,H.y+6]]; END.pup.pose='walk'; END.pup.aTo=0; }},{wait:2600},{run:()=>{ END.spark=null; END.pup=null; END.treeTo=1; sfxAt('end_tree'); }},opFace(7),{wait:END_GROW_MS+2400},{fade:'out',ms:4200},{wait:2200},{run:endTown}]));
}
/* ---------- the day after ---------- */
const END_CROWD={'Lil':[356,352,1],'Ruby':[392,372,0],'Doc':[312,344,1],'Gerald':[470,366,7],'Ginger':[498,352,7],'Phil':[336,378,1],'Chason':[536,366,7],'Scooter':[296,362,1],"Cap'n":[580,346,7],'Sister Colette':[276,322,2]};
function endTown(){
  const H=GARDEN.heartwood, plain=L=>L.map(s=>s.say==='npc'?{...s,face:undefined}:s);      /* (their usual faces, not the funeral's) */
  playStory([{fade:'out',ms:1},{run:()=>{ END.part='town'; END.tree=1; END.treeTo=1; END.spark=null; END.pup=null; dizzyGone(); G.area='garden'; G.indoors=false; G.clock=9*60; place(436,392,0); exitArmed=false; END.mus='spring_garden'; END.folk={...END_CROWD}; Object.keys(END_CROWD).forEach(n=>folkSheet(FOLK_BY_NAME[n].art)); }},{until:()=>areaReady()&&Object.keys(END_CROWD).every(n=>folkSheet(FOLK_BY_NAME[n].art))||story.t>12000},{wait:700},{fade:'in',ms:2600},opClose(0.8,true),opLook(H.x,H.y-60),{wait:3000}].concat(ENDW.collar,[{wait:900}],plain(ENDW.town.slice(0,3)),
    /* (Sister Colette looks up at it, then at her, and says nothing) */
    [{run:()=>{ END.folk['Sister Colette']=[276,322,1]; }},{wait:1700},{run:()=>{ END.folk['Sister Colette']=[276,322,3]; }},{wait:1500}],G.allies.dracula?plain(ENDW.count):[],plain(ENDW.town.slice(3)),[opClose(1),opLookBack,{wait:900},opFace(2)],plain(ENDW.prune),
    [{wait:2200},{fade:'out',ms:3600},{run:()=>{ END.card=true; END.cardT=G.t; }},{wait:6500},{run:()=>{ END.card=false; END.on=false; END.folk=null; END.mus=null; G.story.ended=G.day; G.story.dizzy=0; }},{fade:'in',ms:2200}]));
}
/* ---------- drawn in the garden ---------- */
function endGardenEnts(cam){ if(!END.on) return [];
  const L=[], P=END.pup, S=END.spark;
  if(END.folk) for(const n in END.folk){ const [x,y,dir]=END.folk[n], p={art:FOLK_BY_NAME[n].art,name:n,x,y,dir,moving:false}; L.push({y,f:()=>drawFolk(b,p,x-cam.x,y-cam.y,placeKait(y)/WORLD_ZOOM)}); }
  if(END.folk&&G.allies.dracula) L.push({y:356,f:()=>drawFriendMap(b,'dracula',430-cam.x,356-cam.y,FRIEND_MAP*placeKait(356)/WORLD_ZOOM)});
  if(P) L.push({y:P.y,f:()=>{ const x=P.x-cam.x, y=P.y-cam.y, q=P.s; glowAt(x,y-10*q,40*q,'#fff4d0',0.5*P.a); b.save(); b.globalAlpha=P.a*0.8; b.translate(x,y); b.scale(q,q); b.filter='brightness(1.7) saturate(.5)'; const y1=P.young?clamp((1-P.s)*3,0,1):0; if(y1<1){ b.globalAlpha=P.a*0.8*(1-y1); drawDizzy(b,{...P,t:0},0,0,placeKait(P.y)); } if(y1>0){ b.filter='brightness(1.3)'; b.globalAlpha=P.a*0.9*y1; drawPuppy(b,P,0,0,placeKait(P.y)); } b.restore(); }});
  if(S) L.push({y:S.y,f:()=>{ const x=S.x-cam.x, y=S.y-cam.y-12+Math.sin(G.t/600)*3; glowAt(x,y,34,'#ffe9a8',0.6); glowAt(x,y,7,'#ffffff',0.95); }});
  return L; }
function endPupTick(dt){ const P=END.pup; if(!P) return; P.a+=((P.aTo??1)-P.a)*(1-Math.exp(-dt/800)); if(P.sTo) P.s+=(P.sTo-P.s)*(1-Math.exp(-dt/450));
  if(P.path){ let st=(P.sp||0.05)*dt; while(P.path.length&&st>0){ const [tx,ty]=P.path[0], dx=tx-P.x, dy=ty-P.y, d=Math.hypot(dx,dy); if(Math.abs(dx)>1) P.face=dx>0; if(d>1) P.dir=(Math.round(Math.atan2(dx,-dy)/(Math.PI/4))+8)%8; P.d=(P.d||0)+Math.min(d,st)/placeKait(P.y); if(d<=st){ P.x=tx; P.y=ty; st-=d; P.path.shift(); } else { P.x+=dx/d*st; P.y+=dy/d*st; st=0; } } if(!P.path.length){ P.path=null; P.pose='stand'; delete P.dir; } } }
/* the last card, over the black (drawStory) */
function drawEndCard(){ if(!END.card) return; const a=clamp((G.t-END.cardT)/1800,0,1); m.save(); m.globalAlpha=a; T("The End",LW/2,SCREEN_H*0.48,52,"#ffe9a8","center",true); m.restore(); }
/* a speaker made of light has no portrait yet: a soft light instead (drawTalk) */
function endFace(who,x,y,w,h){ const q=0.9+0.1*Math.sin(G.t/500); b.save(); b.beginPath(); b.rect(x,y,w,h); b.clip(); glowAt(x+w/2,y+h/2,w*0.62*q,who.ghost,0.75); glowAt(x+w/2,y+h/2,w*0.2,'#ffffff',0.8); b.restore(); }
