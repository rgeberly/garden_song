/* ================================================================
   THE OLD ORCHARD (Jan 1, 2027, the user's: drafts/orchard-and-songs-draft.md)
   Place 'orchard', off the path past the clinic (the church square's east edge), behind brambles until the Heartwood's Young (GATES). Sunshine's
   and Gerald's once: six pecans, six satsumas, two stone rings where figs grew, a shed and a quail yard (156-quail.js), all found asleep.
   She wakes them by playing to them: one song a day, to any one of them. How it went goes by what the score's worth (STAR_SONG): an A wakes a tree at
   once, a B does two thirds of it, anything else a third (ORCH_FULL). A fig comes up from its old roots as a sapling and is grown FIG_DAYS later.
   A tree that's awake fruits by itself for good, every FRUIT_DAYS in its season (ORCH_KIND): pecans in fall, satsumas in winter, figs in summer.
   She shakes it (or kicks it) and walks over what falls. Its fruit has the stars of the best song it's had; playing to it again in season also
   ripens it there and then. Gerald's there some mornings once anything's awake (orchMorning).

   G.orch (save key 'or'): {t:{<site>:[how far awake 0-3, stars, the day it was last picked, the day a fig came up]}, day: the last day she played, coop:1 once
   it's mended, gate:1 open, met}; the quail's own things are in it too. Sites: ORCH_ART.sites (js/data/orchard.js): 0-5 pecans, 6-11 satsumas,
   12-13 the rings, 14 the quail yard, 15 the shed (which comes back once ORCH_SHED things are awake).

   How it's drawn: two paintings laid out alike, asleep (or asleep under snow) and the season's. ORC.cv is the ground put together from both: wholly the
   season's inside whatever's awake (orchard_sites.png says whose each bit is), softly less so away from it, and all of it once everything's awake
   (orchMask). Each prop is the asleep one or the season's by what it's part of. As something wakes, the new ground spreads out from it (ORC.wave).
   To try it: ?alltest&orchard, and orchTest('asleep'|'some'|'awake'|'ripe') in the console.
   ================================================================ */
const ORCHW={
  first:["(Pecans. Satsumas. ...Somebody kept chickens.)","(It isn't dead. It's just that nobody's been by.)"],
  bark:["(It's green, under the bark.)"],
  ring:["(There are roots down here. Old ones.)"],
  title:{pecan:"A Pecan Tree",satsuma:"A Satsuma Tree",fig:"A Fig Tree",ring:"A Ring of Stones"},
  play:"Play it a song", no:"Not now", shake:"Shake it",
  subs:{asleep:"It's fast asleep.",some:"It's stirring.",more:"It's nearly awake.",young:"It's coming up fast.",fall:"Pecans, in fall.",winter:"Satsumas, in winter.",summer:"Figs, in summer.",soon:"There'll be more in a few days."},
  which:"What will you play?",
  once:"One song a day out here. They like to think it over.",
  poor:"A bud, about as big as a freckle.", fair:"The whole tree creaked. In a good way.", up:"A fig, right up out of the old roots!",
  woke:{pecan:"The pecan tree's awake!",satsuma:"The satsuma tree's awake!",fig:"The fig tree's awake!"}, ripe:"It likes that one. It's in fruit again!", liked:"It liked that.",
  stars:n=>"★".repeat(n), got:(n,w)=>n+" "+w+"!",
  shed:["(The shed's standing up straight.)"],
  all:["(There you all are.)"],
  shedLook:[["(Grandma's ladder. It's got her initials burned in it.)","(...And Gerald's. Hers are higher up.)"]],
  gerald:[
    {t:["Your grandmother dug the holes. I held the trees up straight.","She told me they were crooked. They were."],w:3},
    {t:["Well, I'll be. Listen to that.","I thought this place had quit on us."],once:'orch1'},
    {t:"You don't pick a pecan. You ask the tree, and then you stand back.",w:3},
    {t:["We were going to make our fortune in satsumas, her and me.","We ate the first crop in a day and a half."],w:3},
    {t:["I quit coming, after. It's a big place to be quiet in.","It isn't quiet now."],w:2},
    {t:"Six trees for the squirrels and six for us. That was the deal. The squirrels never signed it.",w:2}],
  tell:{t:["There's an old orchard past the clinic, if the brambles have let go of it.","Your grandmother's and mine. I'd show you myself, but... well. You go on."],once:'orchtell'}
};
const ORCH_KIND={pecan:{k:'pecans',season:'fall',n:4,word:"pecans"},satsuma:{k:'satsuma',season:'winter',n:3,word:"satsumas"},fig:{k:'figs',season:'summer',n:4,word:"figs"}}, ORCH_FULL=3, FRUIT_DAYS=3, FIG_DAYS=4, ORCH_SHED=5;
Object.assign(GOODS,{figs:{name:"Figs",value:30,kind:'forage',where:'orchard',season:'summer',rare:true,col:'#6a3a80',eat:{hp:15,mp:15},flavor:"Warm off the tree, with the wasps politely asked to wait."}});

/* ---------- the place ---------- */
PLACES.orchard={key:'orchard',name:"The Old Orchard", ground:'#9aa45e', path:'#c8a878', w:864, h:864, plots:[], solids:[], water:[], rocks:[], buildings:[], paths:[], trees:[], exits:[], arrive:{square:{x:34,y:513,dir:2,fixed:true}}, people:[]};
PLACES.square.arrive.orchard={x:684,y:397,dir:6,fixed:true};
PLACE_KAIT.orchard=0.96; PLACE_DEPTH.orchard=[0,0.92,864,1.0]; ZONE_PATHS.push('orchard'); STEP_SOUND.orchard='grass_step'; DUSTY.orchard='grass'; PLACE_SHADE.orchard=35; GATES.orchard=3;
DRIFT_AT.fall.orchard=0.6; LIGHTS.orchard=[lit([[724,84.5],[742.6,85.5],[741,107.5],[729.5,106],[727,95.5],[724,95]],0.8)];      /* (the neighbour's window, in the Back Lane, round their washing) */
if(!AMBIENCE.places.orchard) AMBIENCE.places.orchard=JSON.parse(JSON.stringify(AMBIENCE.places.square));

/* ---------- what's awake ---------- */
const orchS=()=>G.orch||(G.orch={t:{}}), ORCH_SITES=ORCH_ART.sites, orchOf=i=>i<6?'pecan':i<12?'satsuma':'fig', orchT=i=>{ const S=orchS(); if(!S.t) S.t={}; return S.t[i]||[0,0,0,0]; };
const orchSet=(i,q)=>{ orchS().t[i]=q; }, orchPlants=()=>{ let n=0; for(let i=0;i<14;i++) if(orchT(i)[0]>=ORCH_FULL) n++; return n; };
const orchAwake=i=>i<14?orchT(i)[0]>=ORCH_FULL:i===14?!!orchS().coop:orchPlants()>=ORCH_SHED, orchAll=()=>ORCH_SITES.every((q,i)=>orchAwake(i));
const figGrown=i=>{ const T=orchT(i); return T[0]>=ORCH_FULL&&G.day>=T[3]+FIG_DAYS; };
const orchRipe=i=>{ const T=orchT(i), K=ORCH_KIND[orchOf(i)]; return T[0]>=ORCH_FULL&&season()===K.season&&(i<12||figGrown(i))&&G.day>=(T[2]||0)+FRUIT_DAYS; };
saveObj=(was=>function(){ const o=was.apply(this,arguments); if(G.orch) o.or=G.orch; return o; })(saveObj);
applySave=(was=>function(o){ const r=was.apply(this,arguments); G.orch=o&&o.or&&typeof o.or==='object'?o.or:null; Object.assign(ORC,{key:'',cv:null,old:null,wave:null,down:[],shake:null}); return r; })(applySave);

/* ---------- the painting, put together ---------- */
const ORC={key:'',cv:null,old:null,wave:null,mask:null,ids:null,down:[],shake:null,g:null,sitesIm:null,figIm:null,gateIm:null}, ORC_M=288, ORC_S=ORC_M/864;
const orchBase=()=>season()==='winter'?'orchard_frozen':'orchard_asleep', orchLit=()=>'orchard_'+season(), orchKeys=()=>orchAll()?[orchLit()]:ORCH_SITES.some((q,i)=>orchAwake(i))?[orchBase(),orchLit()]:[orchBase()];
const orchPic=k=>{ if(!ORC[k]) ORC[k]=fetchImg('assets/sprites/'+{sitesIm:'orchard_sites.png',figIm:'orchard_figs.webp',gateIm:'orchard_gate.webp'}[k]); return imgOk(ORC[k])?ORC[k]:null; };
/* whose each bit of ground is, at ORC_M px across */
function orchIds(){ if(ORC.ids) return ORC.ids; const im=orchPic('sitesIm'); if(!im) return null; const c=document.createElement('canvas'); c.width=c.height=ORC_M; const x=c.getContext('2d',{willReadFrequently:true}); x.imageSmoothingEnabled=false; x.drawImage(im,0,0,ORC_M,ORC_M); const d=x.getImageData(0,0,ORC_M,ORC_M).data, L=ORC.ids=new Uint8Array(ORC_M*ORC_M); for(let i=0;i<L.length;i++) L[i]=Math.round(d[i*4]/12); return L; }
function orchBlur(A,r){ const n=ORC_M, B0=new Float32Array(n*n); for(const [src,dst,step,line] of [[A,B0,1,n],[B0,A,n,1]]) for(let j=0;j<n;j++){ let s=0; const o=j*line; for(let k=-r;k<=r;k++) s+=src[o+clamp(k,0,n-1)*step]; for(let i=0;i<n;i++){ dst[o+i*step]=s/(2*r+1); s+=src[o+Math.min(n-1,i+r+1)*step]-src[o+Math.max(0,i-r)*step]; } } return A; }
/* how awake the ground is, 0 to 1 */
function orchMask(){ const I=orchIds(); if(!I) return null; const n=ORC_M, on=ORCH_SITES.map((q,i)=>orchAwake(i)), A=new Float32Array(n*n), Z=new Float32Array(n*n), all=on.every(Boolean), L=ORCH_SITES.map((q,i)=>[q,i]).filter(([q,i])=>on[i]&&i<15);
  if(all) return A.fill(1);
  for(let k=0;k<I.length;k++) Z[k]=I[k]&&!on[I[k]-1]?1:0; orchBlur(orchBlur(Z,3),3);          /* (what's still asleep keeps a little of its own ground round it) */
  for(let y=0;y<n;y++) for(let x=0;x<n;x++){ const k=y*n+x, id=I[k]; if(id){ A[k]=on[id-1]?1:0; continue; } const X=x/ORC_S, Y=y/ORC_S; let f=0;
    for(const [q] of L){ const t=clamp((Y-q[4])/((q[2]-q[4])||1),0,1), cx=q[3]+(q[1]-q[3])*t, cy=q[4]+(q[2]-q[4])*t, d=Math.hypot((X-cx)/(q[5]+14),(Y-cy)/(q[6]*0.55+18)); const g=clamp(1-(d-1)/1.15,0,1); f=1-(1-f)*(1-g*g*(3-2*g)*0.96); }
    A[k]=f*clamp(1-Z[k]*1.5,0,1); }
  return orchBlur(A,1); }
function orchCompose(){ const K=orchKeys(), key=K.join('+')+':'+ORCH_SITES.map((q,i)=>orchAwake(i)?1:0).join(''); if(K.length<2){ ORC.key=''; ORC.cv=null; return placeKeyImg(K[0],'orchard'); }
  if(ORC.key===key&&ORC.cv) return ORC.cv; const A=placeKeyImg(K[0],'orchard'), Z=placeKeyImg(K[1],'orchard'), M=A&&Z&&orchMask(); if(!M) return ORC.cv||null;
  const n=ORC_M, mc=document.createElement('canvas'); mc.width=mc.height=n; const mx=mc.getContext('2d'), D=mx.createImageData(n,n); for(let i=0;i<M.length;i++) D.data[i*4+3]=Math.round(clamp(M[i],0,1)*255); mx.putImageData(D,0,0);
  const w=A.naturalWidth, t=document.createElement('canvas'), c=document.createElement('canvas'); t.width=t.height=c.width=c.height=w; const tx=t.getContext('2d'); tx.drawImage(mc,0,0,w,w); tx.globalCompositeOperation='source-in'; tx.drawImage(Z,0,0,w,w); const cx=c.getContext('2d'); cx.drawImage(A,0,0,w,w); cx.drawImage(t,0,0); t.width=0;
  Object.defineProperties(c,{complete:{value:true},naturalWidth:{value:w},naturalHeight:{value:w}}); c._free=()=>{ c.width=0; }; if(ORC.cv&&ORC.cv!==ORC.old) ORC.cv.width=0; ORC.cv=c; ORC.key=key;
  /* (the two paintings can go: 18 MB each unpacked; asked for again the next time something wakes) */
  for(const k of K){ const im=PLACE_IMG[k]; if(im&&im._free) im._free(); delete PLACE_IMG[k]; } return c; }
placeMapKey=(was=>function(area){ return area==='orchard'?orchKeys()[orchKeys().length-1]:was.apply(this,arguments); })(placeMapKey);
placeImg=(was=>function(area){ if(area!=='orchard') return was.apply(this,arguments); if(ORC.wave&&ORC.old) return ORC.old; return orchCompose(); })(placeImg);
placeRelease=(was=>function(area){ const r=was.apply(this,arguments); if(!PLACE_SEEN.includes('orchard')){ for(const k of ['cv','old']) if(ORC[k]&&ORC[k].getContext) ORC[k].width=0; Object.assign(ORC,{cv:null,old:null,key:'',wave:null}); } return r; })(placeRelease);
placeExtras=(was=>function(area){ was.apply(this,arguments); if(area==='orchard'){ orchKeys().forEach(k=>propImg(k)); ['sitesIm','figIm','gateIm'].forEach(orchPic); } })(placeExtras);
placeExtrasIn=(was=>function(area){ if(area!=='orchard') return was.apply(this,arguments); placeExtras(area); return orchKeys().every(k=>propImg(k)||PROP_IMG[k]&&PROP_IMG[k]._n>=2)&&!!orchPic('figIm'); })(placeExtrasIn);

/* ---------- its props: the asleep ones or the season's; a tree's shiver, its fruit ---------- */
const orchShakeX=i=>{ const S=ORC.shake; if(!S||S.i!==i) return 0; const t=G.t-S.t; return t>760?0:Math.sin(t/31)*2.3*Math.exp(-t/300); };
let orchField=null;
propEnts=(was=>function(key,aw,at,s,after,ry){ if(!/^orchard_/.test(key)) return was.apply(this,arguments); if(placeLoading) return [];
  const K=orchKeys(), own=ORCH_ART.own, W=ORC.wave, wk=W?clamp((G.t-W.t)/1500,0,1):1, L=[], put=(E,o,i,a)=>{ if(!E) return; const q=orchShakeX(o); L.push({...E,o:o>=0&&E.y>1?'orch'+o:undefined,f:()=>{ if(a<=0) return; if(q||a<1){ b.save(); b.translate(q,0); b.globalAlpha*=a; E.f(); b.restore(); } else E.f(); }}); };
  const A=was.call(this,K[0],aw,at,s,after,ry); if(K.length<2){ const O=own[K[0].slice(8)]; if(!W) { A.forEach((E,i)=>put(E,O[i],i,1)); return L; } }
  const Z=K.length>1?was.call(this,K[1],aw,at,s,after,ry):A, B0=K.length>1?A:was.call(this,orchBase(),aw,at,s,after,ry), OB=own[orchBase().slice(8)];
  const on=ORCH_SITES.map((q,i)=>orchAwake(i)), P=PROPS[orchBase()], M=ORC.field&&ORC.fieldKey===on.join()?ORC.field:(ORC.fieldKey=on.join(),ORC.field=orchMask());
  for(let i=0;i<OB.length;i++){ const o=OB[i]; let lit; if(o>=0) lit=on[o]; else { const r=P.list[i], x=Math.round((r[4]+r[2]/2)*864/P.w*ORC_S), y=Math.round((r[5]+r[3]*0.7)*864/P.w*ORC_S); lit=M?M[clamp(y,0,ORC_M-1)*ORC_M+clamp(x,0,ORC_M-1)]>0.5:false; }
    if(lit&&W&&o>=0&&W.on.includes(o)){ put(B0[i],o,i,1-wk); put(Z[i],o,i,wk); } else put(lit?Z[i]:B0[i],o,i,1); }
  return L; })(propEnts);
/* where the fruit hangs: [dx, dy] of the crown's half size */
const FRUIT_AT=[[-0.52,0.18],[0.46,0.3],[-0.1,-0.34],[0.3,-0.3],[-0.3,-0.12],[0.1,0.34],[0.62,-0.02],[-0.62,-0.16],[0.05,0]];
function drawFruit(kind,x,y,r){ b.save(); b.translate(x,y); b.lineWidth=r*0.34; b.strokeStyle='rgba(44,26,14,.9)';
  if(kind==='pecan'){ for(const [dx,dy,a] of [[-0.75,0.1,0.5],[0.75,0.15,-0.5],[0,0.75,0]]){ b.save(); b.translate(dx*r,dy*r); b.rotate(a); b.fillStyle='#8c8a3c'; b.beginPath(); b.ellipse(0,0,r*0.56,r*0.95,0,0,TAU); b.fill(); b.stroke(); b.fillStyle='#8a5228'; b.beginPath(); b.ellipse(0,r*0.24,r*0.3,r*0.56,0,0,TAU); b.fill(); b.restore(); } }
  else if(kind==='satsuma'){ b.fillStyle='#f2902a'; b.beginPath(); b.ellipse(0,0,r*1.16,r*1.02,0,0,TAU); b.fill(); b.stroke(); b.fillStyle='rgba(255,232,170,.75)'; b.beginPath(); b.ellipse(-r*0.36,-r*0.36,r*0.3,r*0.22,-0.6,0,TAU); b.fill(); b.fillStyle='#4c7a2c'; b.beginPath(); b.arc(0,-r*0.8,r*0.24,0,TAU); b.fill(); }
  else { b.fillStyle='#6b3a78'; b.beginPath(); b.moveTo(0,-r*1.3); b.bezierCurveTo(r*0.5,-r*0.5,r*1.2,-r*0.2,r*0.9,r*0.6); b.bezierCurveTo(r*0.5,r*1.2,-r*0.5,r*1.2,-r*0.9,r*0.6); b.bezierCurveTo(-r*1.2,-r*0.2,-r*0.5,-r*0.5,0,-r*1.3); b.fill(); b.stroke(); b.fillStyle='rgba(230,190,240,.5)'; b.beginPath(); b.ellipse(-r*0.34,-r*0.05,r*0.18,r*0.42,0.3,0,TAU); b.fill(); }
  b.restore(); }
/* (a fig's crown stands over its ring) */
const orchQ=i=>{ const q=ORCH_SITES[i]; return i===12||i===13?[q[0],q[1],q[2],q[1],q[2]-66,50,34]:q; };
const orchFruitN=i=>ORCH_KIND[orchOf(i)].n+(orchT(i)[1]>=3?1:0)+(i%3===1?1:0);
const figPic=()=>{ const s=season(); return s==='fall'?1:s==='winter'?2:0; };
function drawFig(i,cam){ const im=orchPic('figIm'), q=ORCH_SITES[i], T=orchT(i); if(!im||T[0]<ORCH_FULL) return; const grown=figGrown(i), F=ORCH_ART.figs[grown?figPic():3], z=(grown?1:1+0.28*clamp(G.day-T[3],0,FIG_DAYS-1))*(ORC.wave&&ORC.wave.on.includes(i)?easeOutBack(clamp((G.t-ORC.wave.t-500)/900,0,1)):1), k=z/ORCH_ART.figK, x=q[1]-cam.x+orchShakeX(i), y=q[2]+3-cam.y; if(z<=0.02) return;
  if(!hlDrawing){ b.fillStyle='rgba(30,34,20,.26)'; b.beginPath(); b.ellipse(x+(grown?6:1),y+1,(grown?46:7)*z,(grown?14:2.6)*z,0,0,TAU); b.fill(); } b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(im,F[0],F[1],F[2],F[3],x-F[4]*k,y-F[5]*k,F[2]*k,F[3]*k); }
const easeOutBack=t=>t>=1?1:1+2.2*Math.pow(t-1,3)+1.2*Math.pow(t-1,2);

/* ---------- shaking one, and what falls ---------- */
const DOWN_MS=430;
function orchShake(i){ if(ORC.shake&&G.t-ORC.shake.t<700&&ORC.shake.i===i) return; ORC.shake={i,t:G.t}; sfxAt('tree_shake'); const q=orchQ(i), kind=orchOf(i), K=ORCH_KIND[kind], T=orchT(i).slice(), leafy=orchAwake(i)&&season()!=='winter'||orchAwake(i)&&kind==='satsuma';
  if(leafy&&FX2) for(let j=0;j<9;j++) POPS_OUT.push({crumb:true,x:q[3]+rnd(-q[5]*0.7,q[5]*0.7),y:q[4]+rnd(0,q[6]*0.6),x0:0,vx:rnd(-0.02,0.02),vy:rnd(-0.02,0.03),h:-rnd(10,40),t:0,s:rnd(2,3.6),col:(season()==='fall'&&kind==='pecan'?['#d8a83a','#c8842c','#e0bc58']:['#6a9a3c','#86b24a','#4f7f34'])[j%3],area:G.area});
  if(!orchRipe(i)) return; const n=orchFruitN(i), st=clamp(T[1]||1,1,3); T[2]=G.day; orchSet(i,T); cropGain(K.k,st,n); if(GOODS[K.k]&&G.lore&&G.lore.found) G.lore.found[K.k]=1;
  const P=G.player, side=clamp((P.x-q[1])/40,-1,1);
  for(let j=0;j<n;j++){ const f=FRUIT_AT[j%FRUIT_AT.length], x0=q[3]+f[0]*q[5]*0.9, y0=q[4]+f[1]*q[6]*0.8; let x=x0,y=q[2]; for(let t=0;t<14;t++){ x=q[1]+rnd(-1,1)*(q[5]*0.75)+side*14; y=q[2]+rnd(8,30)+(i>=12?30:0); if(!placeSolid(x,y,true)) break; x=P.x+rnd(-12,12); y=P.y+9+rnd(-5,5); } ORC.down.push({kind,k:K.k,x,y,x0,y0,t:-220-j*70,n:j}); }
  if(!ORC.sum||ORC.sum.t<G.t-4000) ORC.sum={n:0}; ORC.sum={k:K.k,n,got:0,st,t:G.t,word:K.word}; autoSave(); }
function orchTick(dt){ const P=G.player; for(const o of ORC.down){ o.t+=dt; if(o.t>=DOWN_MS&&!o.thud){ o.thud=true; sfxAt('fruit_drop',0.7+0.3*Math.random()); } if(o.t>DOWN_MS+260&&(Math.hypot(P.x-o.x,(P.y+9-o.y)*1.3)<17||o.t>16000)) orchPick(o); } if(ORC.down.some(o=>o.gone)) ORC.down=ORC.down.filter(o=>!o.gone);
  if(ORC.wave&&G.t-ORC.wave.t>3200){ if(ORC.old&&ORC.old!==ORC.cv&&ORC.old.getContext) ORC.old.width=0; ORC.old=null; ORC.wave=null; }
  const S=orchS(), to=S.gate?1:0; if(ORC.g===null||Math.abs(ORC.g-to)>1) ORC.g=to; ORC.g+=clamp(to-ORC.g,-dt/420,dt/420); }
function orchPick(o){ o.gone=true; popOut((c,x,y,box)=>orchIcon(c,o.k,x,y,box),o.x,o.y-4); POPS_OUT.length&&(POPS_OUT[POPS_OUT.length-1].dug=true); sfxAt('fruit_pick'); const S=ORC.sum; if(S&&S.k===o.k&&++S.got>=S.n){ say(ORCHW.got(S.n,S.word)+(S.st>1?" "+ORCHW.stars(S.st):"")); } }
const orchIcon=(c,k,x,y,box)=>SPECIES[k]?drawCropIcon(c,k,x,y,box):drawGoodIcon(c,k,x,y,box);
function drawDown(o,cam){ if(o.t<0){ drawFruit(o.kind,o.x0-cam.x+Math.sin(o.t/30)*0.8,o.y0-cam.y,2.7); return; } const k=clamp(o.t/DOWN_MS,0,1), e=k*k, x=o.x0+(o.x-o.x0)*k, y=o.y0+(o.y-o.y0)*e, q=o.t-DOWN_MS, hop=q>0&&q<220?Math.sin(q/220*Math.PI)*5:0; if(k>=1&&!hlDrawing){ b.fillStyle='rgba(30,34,20,.24)'; b.beginPath(); b.ellipse(x-cam.x,y-cam.y,5,1.9,0,0,TAU); b.fill(); } orchIcon(b,o.k,x-cam.x,y-5-hop-cam.y,13*placeKait(y)); }

/* ---------- playing to one ---------- */
const orchPlayed=()=>orchS().day===G.day;
function orchAsk(i){ const T=orchT(i), kind=orchOf(i), K=ORCH_KIND[kind], awake=T[0]>=ORCH_FULL, S=ORCHW.subs, ringy=i>=12&&!awake;
  const first=ringy?!orchS().ring&&ORCHW.ring:!awake&&!orchS().bark&&ORCHW.bark; if(first){ orchS()[ringy?'ring':'bark']=1; playStory([...first.map(text=>({say:'kaitlyn',face:'kaitlyn-questioning',text})),{run:()=>orchAsk(i)}]); return; }
  const sub=!awake?(T[0]?T[0]>1?S.more:S.some:S.asleep):i>=12&&!figGrown(i)?S.young:season()===K.season?S.soon:S[K.season], L=[];
  L.push({name:ORCHW.play,say:[{run:()=>orchPlayed()?(sfxAt('cant_do_that'),say(ORCHW.once)):orchSongs(i)}]},{name:ORCHW.no,say:[]});
  askFolk(null,{title:ORCHW.title[ringy?'ring':kind]+(awake&&T[1]>1?"  "+ORCHW.stars(T[1]):""),sub,answers:L,none:[]}); sfxAt('menu_confirm'); }
function orchSongs(i){ const L=practiceSongs().slice(), own=ORCH_KIND[orchOf(i)].k; L.sort((a,z)=>(z.key===own)-(a.key===own)); askFolk(null,{title:ORCHW.which,sub:ORCHW.title[orchOf(i)],answers:L.map(s=>({name:s.name,say:[{run:()=>orchPlay(i,s)}]})).concat([{name:ORCHW.no,say:[]}]),none:[]}); }
function orchPlay(i,s){ startRhythm(null,{practice:true,free:true,notes:0,name:s.name,mp:0,song:s.key,cb:(acc,combo)=>{ G.scene='world'; const best=recordSong(s.key,acc,combo); orchSung(i,acc*rxMul()); const t=titleNews(); if(t) setTimeout(()=>say(t.trim()),2600); }}); }
/* she's played to it, and it was worth w (1: perfect) */
function orchSung(i,w){ const S=orchS(), T=orchT(i).slice(), kind=orchOf(i), was=T[0], n=w>=STAR_SONG[3]?3:w>=STAR_SONG[2]?2:1; S.day=G.day; T[1]=Math.max(T[1],n);
  if(was>=ORCH_FULL){ if(season()===ORCH_KIND[kind].season&&(i<12||figGrown(i))&&G.day<(T[2]||0)+FRUIT_DAYS){ T[2]=G.day-FRUIT_DAYS; say(ORCHW.ripe); } else say(ORCHW.liked+(n>1?" "+ORCHW.stars(n):"")); orchSet(i,T); orchGlow(i,8); sfxAt('tree_branch',0.5); autoSave(); return; }
  const shed=orchAwake(15), all=orchAll(); T[0]=Math.min(ORCH_FULL,was+n);
  if(T[0]<ORCH_FULL){ orchSet(i,T); ORC.shake={i,t:G.t}; orchGlow(i,5+n*3); sfxAt('tree_creak'); say(n>1?ORCHW.fair:ORCHW.poor); autoSave(); return; }
  if(i>=12) T[3]=G.day; else T[2]=G.day-FRUIT_DAYS; orchWake([i],()=>orchSet(i,T)); addXp(Math.round(xpNeed(Math.round(partyLevel()))*0.05)); hwAdd&&hwAdd('tree');
  say(i>=12?ORCHW.up:ORCHW.woke[kind]); const more=!shed&&orchAwake(15), done=!all&&orchAll(); if(more) ORC.wave&&ORC.wave.on.push(15);
  if(more||done) setTimeout(()=>{ if(G.scene==='world'&&!story&&G.area==='orchard') playStory((done?ORCHW.all:ORCHW.shed).map(text=>({say:'kaitlyn',face:'kaitlyn-'+(done?'happy-tears':'warm-smile'),text}))); },3400); autoSave(); }
const orchGlow=(i,n)=>{ const q=orchQ(i); if(FX2) for(let j=0;j<n;j++) POPS_OUT.push({spark:true,x:q[3]+rnd(-q[5]*0.8,q[5]*0.8),y:q[4]+rnd(-q[6]*0.6,q[6]*0.8),t:-j*55,life:700+Math.random()*500,an:rnd(-2.6,-0.5),r:rnd(1.6,3.2),col:j%3?'#ffe9a8':'#c8f09a',area:G.area}); };
/* something wakes: do makes it so; the new ground spreads out from it over the old */
function orchWake(on,make){ const old=placeImg('orchard'), keep=old&&old===ORC.cv; if(keep) ORC.old=ORC.cv; else ORC.old=old; if(keep) ORC.cv=null; ORC.key=''; make(); ORC.wave={on,t:G.t,at:ORCH_SITES[on[0]]}; orchKeys().forEach(k=>{ placeKeyImg(k,'orchard'); propImg(k); }); orchGlow(on[0],26); sfxAt('orchard_wake'); }
function orchUnder(cam){ const W=ORC.wave; if(!W||!ORC.old) return; const nw=(()=>{ const o=ORC.old; ORC.old=null; try{ return orchCompose(); } finally{ ORC.old=o; } })(); if(!nw||nw===ORC.old){ W.t=G.t; return; }
  const t=clamp((G.t-W.t-250)/2700,0,1), R=t*t*(3-2*t)*420+1, x=W.at[1]-cam.x, y=W.at[2]-10-cam.y; b.save(); b.imageSmoothingEnabled=true; for(let j=0;j<7;j++){ b.save(); b.globalAlpha=j===6?1:0.16+j*0.09; b.beginPath(); b.ellipse(x,y,R*(1.16-j*0.05),R*(1.16-j*0.05)*0.8,0,0,TAU); b.clip(); b.drawImage(nw,-cam.x,-cam.y,864,864); b.restore(); } b.restore(); }

/* ---------- the yard's gate: once the yard's mended, A swings it ---------- */
const GATE={h:[586.6,386.4],to:[42.9,15.6],open:[36.5,-21.3],tall:46.5,r:7};
const gateAt=k=>{ const a=k*Math.PI/2*0.94, c=Math.cos(a), s=Math.sin(a); return [GATE.to[0]*c+GATE.open[0]*s,GATE.to[1]*c+GATE.open[1]*s]; }, gateUp=()=>!!orchS().coop, gateShutNow=()=>gateUp()&&(ORC.g===null?!orchS().gate:ORC.g<0.6);
const segNear=(x,y,ax,ay,bx,by)=>{ const dx=bx-ax, dy=by-ay, t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy),0,1); return Math.hypot(x-ax-dx*t,(y-ay-dy*t)*1.2); };
const gateTo=(x,y)=>segNear(x,y,GATE.h[0],GATE.h[1],GATE.h[0]+GATE.to[0],GATE.h[1]+GATE.to[1]);
function drawYardGate(cam){ const im=orchPic('gateIm'); if(!im) return; const k=ORC.g===null?orchS().gate?1:0:ORC.g, [vx,vy]=gateAt(k*k*(3-2*k)), [w,h,foot]=ORCH_ART.gate, s=GATE.tall/foot, x=GATE.h[0]-cam.x, y=GATE.h[1]-cam.y; b.save();
  if(!hlDrawing){ b.fillStyle='rgba(34,30,18,.2)'; b.beginPath(); b.moveTo(x,y-1); b.lineTo(x+vx,y+vy-1); b.lineTo(x+vx+9,y+vy+5); b.lineTo(x+9,y+5); b.fill(); }
  b.transform(vx/w,vy/w,0,1,x,y-GATE.tall); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(im,0,0,w,h,0,0,w,h*s); b.restore(); }
function gateSwing(){ const S=orchS(); S.gate=S.gate?0:1; sfxAt(S.gate?'gate_open':'gate_close'); }

/* ---------- what A does there ---------- */
const orchNear=()=>{ const P=G.player; let best=null; for(let i=0;i<14;i++){ const q=ORCH_SITES[i], ring=i>=12, x=q[1], y=q[2], d=ring?Math.hypot((P.x-x)/q[5],(P.y+9-y)/q[6])*34-10:Math.hypot(P.x-x,(P.y+9-y)*1.25); if(d>(ring?38:36)) continue; const a=faceTo(x,y); if(a[1]>FACE_TOL+6) continue; const v=d+a[1]*0.25; if(!best||v<best.v) best={i,v}; } return best; };
const shedNear=()=>{ const P=G.player; return orchAwake(15)&&Math.abs(P.x-604)<44&&P.y+9>640&&P.y+9<676&&faceTo(604,630)[1]<FACE_TOL; };
const gateNear=()=>{ if(!gateUp()) return false; const P=G.player, mx=GATE.h[0]+GATE.to[0]/2, my=GATE.h[1]+GATE.to[1]/2, k=orchS().gate, [vx,vy]=gateAt(k?1:0), gx=GATE.h[0]+vx/2, gy=GATE.h[1]+vy/2; return gateTo(P.x,P.y+9)<27&&(faceTo(mx,my)[1]<FACE_TOL||faceTo(gx,gy)[1]<FACE_TOL); };
const ORCH_MORE=[];              /* ([{near(), target(), act()}]: the quail yard's own, 156-quail.js; asked first) */
const orchTarget=()=>{ if(nearPerson()||ORC.wave) return null; for(const M of ORCH_MORE) if(M.near()) return M.target(); if(gateNear()) return {o:'orchgate',at:(x,y)=>[x,y],box:[GATE.h[0]-3,GATE.h[1]-GATE.tall-30,GATE.h[0]+GATE.to[0]+4,GATE.h[1]+GATE.to[1]+4]};
  const n=orchNear(); if(!n) return shedNear()&&HL_SHAPES.orchard&&HL_SHAPES.orchard.shed?shapeT('orchard','shed'):null; const q=ORCH_SITES[n.i]; if(n.i>=12&&orchT(n.i)[0]<ORCH_FULL) return HL_SHAPES.orchard?shapeT('orchard',q[0].replace(' ','')):null; return sizeT('orch'+n.i,q[1],q[2]+6,n.i<12?q[5]*2+22:150,n.i<12?q[2]-q[4]+q[6]+22:130); };
function orchAct(){ if(nearPerson()) return false; if(ORC.wave) return true; for(const M of ORCH_MORE) if(M.near()){ M.act(); return true; } if(gateNear()){ gateSwing(); return true; }
  const n=orchNear(); if(n){ if(orchRipe(n.i)) orchShake(n.i); else orchAsk(n.i); return true; } if(shedNear()){ playStory(ORCHW.shedLook[0].map(text=>({say:'kaitlyn',face:'kaitlyn-warm-smile',text}))); return true; } return false; }
DUNG.orchard={target:orchTarget, act:orchAct, tick:dt=>{ orchTick(dt); return false; }, under:orchUnder, solid:(x,y)=>gateShutNow()&&gateTo(x,y)<GATE.r,
  ents(cam){ const E=[]; for(let i=0;i<14;i++){ const q=orchQ(i), K=orchOf(i); if(i>=12) E.push({y:q[2]+3,o:'orch'+i,f:()=>drawFig(i,cam)}); if(orchRipe(i)) E.push({y:q[2]+13,f:()=>{ const sx=orchShakeX(i), n=Math.min(FRUIT_AT.length,orchFruitN(i)+2); for(let j=0;j<n;j++){ const f=FRUIT_AT[j]; drawFruit(K,q[3]+f[0]*q[5]*0.9-cam.x+sx+Math.sin(G.t/900+j)*0.3,q[4]+f[1]*q[6]*0.8-cam.y,K==='satsuma'?2.5:2.3); } }}); }
    for(const o of ORC.down) E.push({y:o.t<DOWN_MS?o.y+2:o.y,f:()=>drawDown(o,cam)}); if(gateUp()){ const k=ORC.g===null?orchS().gate?1:0:ORC.g, v=gateAt(k); E.push({y:GATE.h[1]+v[1]/2+(k>0.5?1:0),o:'orchgate',f:()=>drawYardGate(cam)}); } return E; },
  enter(){ const S=orchS(); ORC.g=S.gate?1:0; if(!S.met&&!openingOn()&&!story){ S.met=1; exitArmed=false; playStory([{wait:500},...ORCHW.first.map(text=>({say:'kaitlyn',face:'kaitlyn-questioning',text}))]); } },
  leave(){ ORC.down=[]; ORC.shake=null; if(ORC.wave){ ORC.wave=null; ORC.old=null; } } };
KICKABLE.push({near:(x,y,r)=>{ if(G.area!=='orchard'||G.indoors) return null; for(let i=0;i<14;i++){ const q=ORCH_SITES[i]; if(i>=12?orchT(i)[0]>=ORCH_FULL&&Math.hypot((x-q[1])/q[5],(y-q[2])/q[6])<1.12:Math.hypot(x-q[1],(y-q[2])*1.3)<13+r*0.8) return {x:q[1],y:q[2],i}; } return null; }, hit(q){ sfxAt('map_kick_wall'); orchShake(q.i); }});

/* ---------- Gerald, some mornings ---------- */
const orchMorning=()=>orchPlants()>0&&!openingOn()&&dayOfSeason()%3===1&&!['rain','storm','snow'].includes(wxOf(G.day))&&!festOf(G.day);
{ const F=FOLK_BY_NAME.Gerald, AT=[352,470], SPOTS=[[352,470,0],[246,396,1],[470,420,7],[300,700,3]].map(p=>p), plain=p=>p.slice();
  for(const s of F.sched) if(s.t0<GERALD_DOWN.end&&(s.place==='mountain'||s.place==='town')&&s.t1<=GERALD_DOWN.end){ const on=s.on; s.on=()=>!orchMorning()&&(!on||on()); }
  const DOWN=trip(8*60+10,[['orchard',[AT,[200,505],[20,513]]],['square',[[694,398],[528,492],[516,522],[666,672],[676,688]].map(plain)],['town',[[22,332],[214,514],[214,522],TOWN_AT.gerald.slice()]]],{on:orchMorning});
  F.sched.unshift({t0:0,t1:5*60+30,place:'mountain',at:CABIN_YARD,dir:4,wander:16,on:orchMorning},{t0:5*60+30,t1:8*60+10,place:'orchard',at:AT,dir:0,reach:32,on:orchMorning,life:{spots:SPOTS,counter:null}},...DOWN);
  FOLK_TALK.Gerald.lines.unshift(...ORCHW.gerald.map(L=>({...L,now:L.once?undefined:true,if:()=>G.area==='orchard'})),{...ORCHW.tell,if:()=>G.area!=='orchard'&&!gateShut('orchard')&&!(G.orch&&G.orch.met)&&!openingOn()}); }

/* ---------- sounds (made up until there are recordings) ---------- */
[SM('tree_shake',"The orchard","A tree shaken","Shaking or kicking a tree in the orchard.",[['harvest',0.5]]),
 SM('tree_creak',"The orchard","A tree stirs","A song that got a tree part of the way.",[['harvest',0.35]],{madeup:true}),
 SM('fruit_drop',"The orchard","Fruit lands","Each one as it hits the grass.",[['grass_step',0.7]]),
 SM('fruit_pick',"The orchard","Fruit picked up","Each one as she walks over it.",[['menu_move',0.6]]),
 SM('orchard_wake',"The orchard","A tree wakes","The colour coming back.",[],{madeup:true}),
 SM('gate_open',"The orchard","The yard's gate opens","The quail yard's gate.",[['open_door',0.5]]),
 SM('gate_close',"The orchard","The yard's gate closes","The quail yard's gate.",[['close_door',0.5]])
].forEach(M=>{ SFX_MOMENTS.push(M); SFX_BY_ID[M.id]=M; });
sfxAt=(was=>function(id){ const r=was.apply(this,arguments); if(id==='orchard_wake'&&!(r>0)&&AC){ const t=AC.currentTime+0.02; [0,3,5,8,10,12,15].forEach((n,i)=>flute(n,t+i*0.13,0.5+i*0.05,0.34)); } return r; })(sfxAt);

/* ---------- trying it ---------- */
function orchTest(w){ if(!ALL_TEST&&!PARTY_TEST) return "Open the game with ?alltest first."; const S=orchS(); S.day=0; const up=(i,p)=>orchSet(i,[p,p?3:0,0,p?G.day-9:0]);
  if(w==='asleep') G.orch={t:{}}; if(w==='some') [1,4,7,12].forEach(i=>up(i,3)); if(w==='awake'||w==='ripe'){ for(let i=0;i<14;i++) up(i,3); S.coop=1; }
  ORC.key=''; dungTest('orchard'); return "The old orchard, "+season()+"."; }
{ const q=/[?&]orchard\b(?:=(\w+))?/.exec(location.search); if(q){ const iv=setInterval(()=>{ try{ if(typeof G!=='undefined'&&G&&G.scene==='world'&&!B&&assetsReady>=5&&areaReady()&&!openingOn()){ clearInterval(iv); say(orchTest(q[1])); } }catch(e){} },500); } }
