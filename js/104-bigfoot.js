/* ================================================================
   BIGFOOT AT HOME (Dec 25, 2026; the user's: his footprints lead to his den, the fight is there, then he's friendly, and once a week he plays
   hide-and-seek for a gift). He no longer turns up by luck in the Deep Forest (forestPool, 17-places.js).
   THE DEN: he's asleep in his nest (BF_NEST). She can wake him, and that's the fight (she's told if she looks too weak: BF_READY). His big bare
     prints cross the Deeper Woods to the cave's mouth, so he can be found.
   BEATEN (bf.beat, kept in G.story.bf): he sits up, no hard feelings, and gives her two prints of his photograph: one is the Blurry Photo to wear, the
     other for whoever wants one (Panama: the ship's story hangs on it, and it was a rare drop before, so it might never have turned up).
   HIDE-AND-SEEK, once every BF_WEEK days: she counts, he's off, and his prints show the way he went: one place in the Deeper Woods, one in the Deep
     Forest, and a hard one (BF_HARD) whose prints give out partway (the user, Dec 25: harder at the end) (BF_SPOTS: [x, y of his feet, how near she has to come]). Found, he lopes off to the next; the third time he gives her something (BF_GIFTS).
     It waits for her if she sleeps on it. bf.hide: {i: which place, s: the three of them}.
   He never speaks: what he does is told in (brackets). Every word is in BIGW. His pictures: tools/build_bigfoot.py (BIGFOOT_ART).
   To try it: ?alltest&bigfoot, or bigfootTest('asleep'|'beaten'|'friend'|'hide'|'last') in the console.
   ================================================================ */
const BF_READY=30, BF_WEEK=10, BF_H=100, BF_NEST={x:360,y:275}, BF_REACH=[366,352,74,46];     /* (BF_NEST: his feet, in the middle of it, its near rim over them: bfRim; BF_H: how tall he stands, world px, where she's drawn full size; BF_REACH: the ellipse her feet are in to be by him) */
const BF_SPOTS={deepwoods:[[398,574,52],[496,386,56],[266,522,48]],forest:[[248,355,54],[240,450,50],[446,577,54]]}, BF_HARD=[['deepwoods',1],['forest',0],['forest',2]];
/* the ways between: his cave's mouth and the way down to the Deep Forest in the Deeper Woods, the way up in the Deep Forest, and the den's arch (feet) */
const BF_WAYS={deepwoods:{den:[380,196],forest:[288,624]},forest:{deepwoods:[288,250]},den:{deepwoods:[360,934]}};
const BF_WHO={name:"Bigfoot"}, BW=text=>({say:'npc',who:BF_WHO,text});
const BIGW={
  prints:"(Footprints. Bare ones. ...I could lie down in one of those.)",
  found:[K('amazed',"(It's him. He's REAL. He's...)"),K('questioning',"(...snoring.)")],
  title:"Bigfoot", asleep:"He's fast asleep.", wake:"Wake him up", leave:"Let him sleep",
  early:K('concerned',"(He's as big as our porch. Maybe when I'm stronger.)"),
  start:[K('bashful',"Excuse me? Mr. Foot?"),BW("(One eye opens.)")],
  beaten:[BW("(He sits down, and the whole cave jumps.)"),BW("(He looks at you. He looks at his nest.)"),K('concerned',"I'm so sorry. You were asleep, and I just walked into your house."),
    BW("(He thinks about it.)"),BW("(He pats you on the head with one finger, very carefully.)"),BW("(He digs around under the nest, and holds something out.)")],
  /* (beaten in the Deep Forest, in a game from before he had a den) */
  knows:[BW("(He sits up. He looks at you for a long time.)"),BW("(He rubs his jaw, and grins. He remembers.)"),K('bashful',"No hard feelings?"),BW("(He digs around under the nest, and holds something out.)")],
  photo:"Got two prints of a Blurry Photo!",
  after:[K('questioning',"Is this... you?"),BW("(He nods. It's his good side.)"),K('grin',"I'll keep one, and give the other to somebody who'll love it.")],
  again:[BW("(He sits down, and grins, and rubs his jaw.)"),K('grin',"Good one!")],
  subs:["(He waves. He's cleared you a place to sit.)","(He's polishing a rock. It's a very good rock.)","(He's glad it's you.)"],
  hide:"Hide-and-seek", wrestle:"Wrestle", sit:"Sit with him a while", bye:"Never mind",
  offer:["(He points at you, and covers his eyes.)","(He points at the woods, and bounces.)"],
  count:[K('grin',"All right! I'll count. One... two... three..."),{fade:'out',ms:700}], ready:K('determined',"...nineteen, twenty! Ready or not, here I come!"), look:"(His footprints go out through the arch.)",
  wrestleGo:[BW("(He cracks his knuckles. He's delighted.)")],
  sat:["(Water drips somewhere. Neither of you says anything. It's nice.)","(He shows you his rocks, one at a time.)","(He falls asleep sitting up. You have a little nap too.)"],
  caught:[[K('grin',"Found you!"),BW("(He peeks between his fingers. He can't believe it.)")],[K('big-smile',"There you are!"),BW("(He was SURE about this one.)")],[K('grin',"Got you! That's three!")]],
  off:"(He's off again! Which way did he go?)",
  gift:[BW("(He laughs so hard that a bird falls off its branch.)"),BW("(Then he opens his other hand.)")], thanks:K('grin',"For me? Thank you! Same time next week?"), nod:BW("(He nods, and lopes off home.)"),
  empty:"(Nobody home. He's hiding!)" };
/* what he gives, in turn: [good, how many] (flower: the season's rare one) */
const BF_GIFTS=[['honeycomb',3],['flower',1],['truffle',2],['royaljelly',3],['cocoon',3],['flower',1]];
ASSET_PORTRAITS.bigfoot='assets/sprites/portrait_bigfoot.png';
Object.assign(PESTS.bigfoot,{where:'den',intro:"Bigfoot got up on the wrong side of the nest!",noFlee:"Bigfoot is between you and the way out!",outro:"Bigfoot has had enough. "});
SFX_MOMENTS.push(SM('bf_off',"Animals and voices","Bigfoot runs off","Found at hide-and-seek, he's away to the next place.",[['clearing_a_dead_plant',0.7],['grass_step',1,160],['grass_step',0.9,420],['grass_step',0.7,700]]),
  SM('bf_sit',"Animals and voices","Bigfoot sits down","Beaten, in his den.",[['low_boom',0.8]]),SM('bf_rustle',"Animals and voices","Bigfoot giggling in the bushes","Now and then, as she comes near where he's hiding.",[['clearing_a_dead_plant',0.35]]));

const bfS=()=>G.story.bf||(G.story.bf={}), bfBeaten=()=>beatN('bigfoot')>0, bfHere=()=>!withoutKait()&&!openingOn()&&!G.indoors;
const bfHide=()=>bfBeaten()&&bfS().hide||null, bfSpot=()=>{ const h=bfHide(); return h&&h.s[h.i]||null; };          /* [place, which] */
const bfDue=()=>!bfHide()&&(!bfS().day||G.day-bfS().day>=BF_WEEK);
let BF={run:null,pose:null,t:0,said:0,rust:0}, BF_IMG=null;
const bfImg=()=>{ if(!BF_IMG){ BF_IMG=fetchImg('assets/sprites/bigfoot_poses.webp'); } return BF_IMG; };

/* ---------- where his prints go ---------- */
/* a way over open ground from one spot to another (each on, or beside, open ground), cut to a print every BF_STEP px; kept until the leg changes */
const BF_STEP=27, BF_CELL=8, BF_OFF=5, BF_TRAILS=new Map();
/* a print shows only in bare earth, not on grass, the river's rocks or his flat stones (the user, Dec 27): BARE_EARTH, js/data/dirt.js, from tools/build_dirt.py */
const bfDirt=(area,x,y)=>{ const D=BARE_EARTH[area], c=BARE_EARTH.cell; if(!D) return true; const i=Math.floor(x/c), R=D[Math.floor(y/c)]; return !!R&&i>=0&&i<R.length*4&&(parseInt(R[i>>2],16)>>(3-(i&3))&1)===1; };
/* the nearest place to x,y (a few px either way) where the whole foot, heel to toes, is on bare earth; null if there's none, and no print's left */
const BF_FOOT=[[-9,0],[-4,3],[-4,-3],[1,3],[1,-3],[6,4],[6,-4],[9,0]];
function bfFit(area,x,y,an){ if(!BARE_EARTH[area]) return [x,y]; const c=Math.cos(an), s=Math.sin(an)*0.78, was=G.area; G.area=area; const K=placeKait(y); G.area=was; let best=null, d=1e9; for(let u=-10;u<=10;u+=2.5) for(let v=-14;v<=14;v+=2){ const q=Math.hypot(u,v*1.2); if(q>=d) continue; const X=x+c*u-Math.sin(an)*v, Y=y+s*u+c*v*0.78; if(BF_FOOT.filter(([f,g])=>!bfDirt(area,X+(c*f-Math.sin(an)*g)*K*1.2,Y+(s*f+c*g*0.78)*K*1.2)).length<2){ d=q; best=[X,Y]; } } return best; }
function bfTrail(area,a,z){ const id=[area,a,z].join(); if(BF_TRAILS.has(id)) return BF_TRAILS.get(id); if(!placeCol(area)) return [];
  const M=PLACES[area], W=Math.floor(placeW(M)/BF_CELL), H=Math.floor(placeH(M)/BF_CELL), open=new Uint8Array(W*H), from=new Int32Array(W*H).fill(-1);
  for(let y=0;y<H;y++) for(let x=0;x<W;x++) open[y*W+x]=placeSolidIn(area,(x+0.5)*BF_CELL,(y+0.5)*BF_CELL)?0:1;
  const near=([px,py])=>{ let b=-1, d=1e9; for(let y=0;y<H;y++) for(let x=0;x<W;x++) if(open[y*W+x]){ const q=Math.hypot((x+0.5)*BF_CELL-px,(y+0.5)*BF_CELL-py); if(q<d){ d=q; b=y*W+x; } } return b; };
  /* (the shortest way, but he keeps to the path: a step off the dirt counts for BF_OFF) */
  const s=near(a), e=near(z), far=new Float32Array(W*H).fill(1e9), Q=new Set([s]); from[s]=s; far[s]=0;
  while(Q.size){ let c=-1, d=1e9; for(const q of Q) if(far[q]<d){ d=far[q]; c=q; } Q.delete(c); if(c===e) break; const x=c%W, y=(c-x)/W;
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){ const u=x+dx, v=y+dy, n=v*W+u; if(u<0||v<0||u>=W||v>=H||!open[n]||dx&&dy&&!(open[y*W+u]&&open[v*W+x])) continue; const q=d+(dx&&dy?1.41:1)*(bfDirt(area,(u+0.5)*BF_CELL,(v+0.5)*BF_CELL)?1:BF_OFF); if(q<far[n]-1e-4){ far[n]=q; from[n]=c; Q.add(n); } } }
  if(from[e]<0){ BF_TRAILS.set(id,[]); return []; }
  let P=[]; for(let c=e;;c=from[c]){ P.push([(c%W+0.5)*BF_CELL,(Math.floor(c/W)+0.5)*BF_CELL]); if(c===s) break; } P.reverse();
  for(let k=0;k<3;k++) P=P.map((p,i)=>{ const A=P[Math.max(0,i-2)], B_=P[Math.min(P.length-1,i+2)]; return [(A[0]+p[0]*2+B_[0])/4,(A[1]+p[1]*2+B_[1])/4]; });
  const out=[]; let left=BF_STEP*0.6, side=1; for(let i=1;i<P.length;i++){ const [x0,y0]=P[i-1], [x1,y1]=P[i], d=Math.hypot(x1-x0,y1-y0); let u=left;
    for(;u<=d;u+=BF_STEP){ const k=u/d, an=Math.atan2(y1-y0,x1-x0); side=-side; const X=x0+(x1-x0)*k-Math.sin(an)*5.5*side, Y=y0+(y1-y0)*k+Math.cos(an)*4*side, q=bfFit(area,X,Y,an); if(q) out.push([q[0],q[1],an,side]); } left=u-d; }
  if(BF_TRAILS.size>12) BF_TRAILS.clear(); BF_TRAILS.set(id,out); return out; }
/* the prints to show in this place now: before he's been met, on his way home; while he's hiding, from the last place to this one */
function bfPrints(all){ const A=G.area, W=BF_WAYS; if(!W[A]) return [];
  if(!bfBeaten()||!bfS().beat) return A==='deepwoods'?bfTrail(A,W.deepwoods.forest,W.deepwoods.den):[];
  const h=bfHide(); if(!h) return []; const [to,n]=h.s[h.i], z=BF_SPOTS[to][n], p=h.i?h.s[h.i-1]:null, L=[];
  if(!p){ if(A==='den') return bfTrail(A,[366,370],W.den.deepwoods); return A===to?bfTrail(A,W.deepwoods.den,z):[]; }
  const last=T=>all||h.i<2?T:T.slice(0,Math.ceil(T.length*0.55));          /* (the last time, he's been treading carefully) */
  const a=BF_SPOTS[p[0]][p[1]]; if(p[0]===to) return A===to?last(bfTrail(A,a,z)):[];
  if(A===p[0]) return bfTrail(A,a,W[A][to]); return A===to?last(bfTrail(A,W[A][p[0]],z)):L; }
/* one print: a big bare foot, toes the way he was going */
let BF_PRINT=null;
function bfPrint(){ if(BF_PRINT) return BF_PRINT; const c=document.createElement('canvas'); c.width=96; c.height=60; const x=c.getContext('2d'); let col='#e8d0a0', dx=1.6, dy=2.2;
  const e=(a,b2,r,q)=>{ x.beginPath(); x.ellipse(a+dx,b2+dy,r,q,0,0,TAU); x.fill(); };
  for(let k=0;k<2;k++){ x.fillStyle=col; e(20,31,14,13); e(38,33,19,11); e(56,31,17,17); e(79,17,7.5,6.5); e(82,28,5.6,5); e(81,37,5,4.6); e(78,45,4.4,4.2); e(73,51,3.8,3.6); col='#1c1006'; dx=dy=0; } return BF_PRINT=c; }
function bfUnder(cam){ if(!bfHere()) return; const L=bfPrints(); if(!L.length) return; const im=bfPrint(), M=VIEW_H/ZV+30;
  b.save(); b.globalAlpha=0.62; b.imageSmoothingEnabled=true; for(const [x,y,a,s] of L){ if(x<cam.x-30||y<cam.y-30||x>cam.x+DRAW_W/ZV+30||y>cam.y+M) continue; const k=placeKait(y)*0.34; b.save(); b.translate(x-cam.x,y-cam.y); b.scale(1,0.78); b.rotate(a); b.scale(k,k*s); b.drawImage(im,-48,-30); b.restore(); } b.restore(); }

/* ---------- him ---------- */
/* where he is and what he's doing in this place now: {x,y,pose} or null */
function bfNow(){ if(!bfHere()) return null; if(BF.run) return BF.run.area===G.area?BF.run:null; const h=bfHide();
  if(h){ const [a,n]=h.s[h.i], q=BF_SPOTS[a][n]; return a===G.area?{x:q[0],y:q[1],pose:BF.pose||'hiding',near:q[2]}:null; }
  return G.area==='den'?{...BF_NEST,pose:BF.pose||(bfBeaten()?'friendly':'asleep')}:null; }
const nearBf=()=>{ const q=bfNow(); if(!q||BF.run) return null; const x=G.player.x, y=G.player.y+9; return (q.near?Math.hypot(x-q.x,y-q.y)<q.near:Math.hypot((x-BF_REACH[0])/BF_REACH[2],(y-BF_REACH[1])/BF_REACH[3])<1)?q:null; };
function drawBf(c,q,x,y,K){ const A=BIGFOOT_ART[q.pose], im=bfImg(); if(!A||!imgOk(im)) return; const h=BF_H*A[4]*K, w=h*A[2]/A[3], br=q.pose==='asleep'?1+0.022*Math.sin(G.t/900):1+0.008*Math.sin(G.t/620), jig=q.pose==='hiding'?Math.sin(G.t/46)*0.7*Math.max(0,Math.sin(G.t/1500)-0.72)*3.4:0;
  c.save(); c.translate(x+jig,y); c.scale(1/br**0.5,br); c.imageSmoothingEnabled=true; c.drawImage(im,A[0],A[1],A[2],A[3],-w/2,-h,w,h); c.restore(); }
/* the near side of the nest, over him while he's in it: the painting's own (world px, along its twigs) */
const BF_RIM=[[280,243],[296,252],[310,262],[324,264],[336,269],[350,277],[362,284],[380,279],[404,272],[412,266],[428,262],[436,252],[452,262],[440,300],[290,300],[268,262]];
function bfRim(cam){ const im=placeImg('den'); if(!im||!imgOk(im)) return; const k=im.naturalWidth/PLACES.den.w, [x0,y0,w,h]=[262,240,196,62]; b.save(); b.beginPath(); BF_RIM.forEach(([x,y],i)=>b[i?'lineTo':'moveTo'](x-cam.x,y-cam.y)); b.closePath(); b.clip(); b.imageSmoothingEnabled=true; b.drawImage(im,x0*k,y0*k,w*k,h*k,x0-cam.x,y0-cam.y,w,h); b.restore(); }
function bfEnts(cam){ if(BF.run) bfRunTick(); const q=bfNow(); if(!q) return []; const x=q.x-cam.x, y=q.y-cam.y, K=placeKait(G.area==='den'&&!q.path?326:q.y);      /* (in his nest, as big as he was at its edge: the user liked his size) */
  if(q.path) return [{y:q.y,o:'bigfoot',f:()=>{ b.save(); b.globalAlpha*=clamp(q.a,0,1); b.translate(x,y); b.scale(K,K); b.translate(-x,-y); drawPestWorld(b,'bigfoot',x,y,G.t,q.face,0,true,false); b.restore(); }}];
  return [{y:q.y,o:'bigfoot',sh:q.pose==='asleep'?null:c=>groundShadow(c,cc=>drawBf(cc,q,0,0,K),x,y,24*K,0),f:()=>{ drawBf(b,q,x,y,K); if(G.area==='den'&&!hlDrawing) bfRim(cam); if(q.pose==='asleep'&&!hlDrawing) bfZs(x-40*K,y-44*K); }}]; }
function bfZs(x,y){ b.save(); b.textAlign='center'; for(let j=0;j<2;j++){ const u=(G.t/2600+j*0.5)%1; b.globalAlpha=Math.sin(u*Math.PI)*0.8; b.font='bold '+(7+u*5)+'px sans-serif'; b.fillStyle='#20243a'; b.fillText('z',x-u*10+0.6,y-u*22+0.6); b.fillStyle='#eef4ff'; b.fillText('z',x-u*10,y-u*22); } b.restore(); }
/* he's off: along his next prints, quick, and gone in BF_RUN ms */
const BF_RUN=1500;
function bfRun(){ const q=bfNow(), h=bfHide(); if(!q||!h) return; h.i++; BF.pose=null; const T=bfPrints(true).map(p=>[p[0],p[1]]); BF.run={area:G.area,x:q.x,y:q.y,a:1,t:0,at:G.t,path:T.length?T:[[q.x+60,q.y]],face:true}; sfxAt('bf_off'); }
function bfRunTick(){ const R=BF.run; if(!R) return; const dt=Math.min(60,Math.max(0,G.t-R.at)); R.at=G.t; R.t+=dt; R.a=Math.min(1,(BF_RUN-R.t)/500); let go=0.13*dt; while(go>0&&R.path.length){ const [x,y]=R.path[0], d=Math.hypot(x-R.x,y-R.y); if(d<=go){ R.x=x; R.y=y; go-=d; R.path.shift(); } else { R.face=x>R.x; R.x+=(x-R.x)/d*go; R.y+=(y-R.y)/d*go; go=0; } } if(R.t>=BF_RUN) BF.run=null; }

const bfGone=()=>{ bfRunTick(); return !BF.run; };

/* ---------- what happens ---------- */
const bfFace={run:()=>{ const q=bfNow(), P=G.player; if(q) P.dir=dirFromVec(q.x-P.x,q.y-20-P.y-9); P.moving=false; }}, bfPose=p=>({run:()=>{ BF.pose=p; }});
function bfFight(){ G.scene='world'; BF.pose=null; const lv=Math.max(PESTS.bigfoot.lv,Math.min(partyLevel(),PESTS.bigfoot.lv+PEST_LV_REACH)); enterBattle({species:'bigfoot',lv,x:BF_NEST.x,y:BF_NEST.y,hp:pestStats('bigfoot',lv).hp}); }
const bfNone=()=>({run:()=>{}});
function bfPhoto(){ G.gear.blurryphoto=1; if(!G.story.panPhoto) G.goods.blurryphoto=(G.goods.blurryphoto||0)+1; (G.lore.found||(G.lore.found={})).blurryphoto=1; }
/* beaten, the next moment she's in his den: he's friends with her (once), or just pleased (a rematch) */
function bfSettle(){ const S=bfS(), n=beatN('bigfoot'), first=!S.beat; S.beat=n; enemySheet('bigfoot');
  playStory([{run:()=>{ BF.pose='friendly'; sfxAt('bf_sit'); quakeMap(500); }},{wait:700}].concat(first?[...(S.met?BIGW.beaten:BIGW.knows),{run:bfPhoto},{popup:G.story.panPhoto?"Got a Blurry Photo!":BIGW.photo,item:{good:'blurryphoto'}},...(G.story.panPhoto?BIGW.after.slice(0,2):BIGW.after)]:BIGW.again,[{run:()=>{ BF.pose=null; autoSave(); }}])); }
/* the three places, a different lot each time: the Deeper Woods, the Deep Forest, and a hard one (never where he's just been) */
function bfStart(){ const S=bfS(), a=dayRoll(7)<0.5?0:2, c=Math.floor(dayRoll(8)*3), H=BF_HARD.filter(([p,i])=>p!=='forest'||i!==c), last=H[Math.floor(dayRoll(9)*H.length)];
  S.hide={i:0,s:[['deepwoods',a],['forest',c],last]}; }
function bfFound(){ const S=bfS(), h=S.hide, i=h.i, end=i>=2;
  if(!end){ playStory([bfFace,bfPose('friendly'),{wait:300},...BIGW.caught[i],{run:bfRun},{until:bfGone},{run:()=>{ autoSave(); }},{say:'kaitlyn',text:BIGW.off}]); return; }
  let [k,n]=BF_GIFTS[(S.n||0)%BF_GIFTS.length]; if(k==='flower') k=SUMMIT_FLOWER[season()];
  playStory([bfFace,bfPose('friendly'),{wait:300},...BIGW.caught[2],...BIGW.gift,{run:()=>{ G.goods[k]=(G.goods[k]||0)+n; (G.lore.found||(G.lore.found={}))[k]=1; S.n=(S.n||0)+1; S.day=G.day; }},
    {popup:n>1?"Got "+n+" x "+GOODS[k].name+"!":"Got "+aOrAn(GOODS[k].name)+"!",item:{good:k}},BIGW.thanks,BIGW.nod,{run:()=>{ const q=bfNow(); delete S.hide; BF.pose=null; const T=(BF_WAYS[G.area]&&bfTrail(G.area,[q.x,q.y],Object.values(BF_WAYS[G.area])[0])||[]).map(p=>[p[0],p[1]]); BF.run={area:G.area,x:q.x,y:q.y,a:1,t:0,at:G.t,path:T,face:true}; sfxAt('bf_off'); }},{until:bfGone},{run:()=>autoSave()}]); }
/* (never past bedtime: she'd be sent home in the middle of it) */
const bfPass=min=>passTime(Math.max(0,Math.min(min,DAY_END-3-G.clock)));
function bfSit(){ const S=bfS(), first=S.sat!==G.day; S.sat=G.day; playStory([{fade:'out',ms:500},{run:()=>{ bfPass(30); if(first) for(const id of G.party){ const m_=member(id), h=statOf(id,'hp'), p=statOf(id,'mp'); m_.hp=Math.min(h,Math.max(m_.hp,0)+Math.round(h*0.25)); m_.mp=Math.min(p,m_.mp+Math.round(p*0.25)); } }},{wait:300},{fade:'in',ms:600},BW(BIGW.sat[G.day%BIGW.sat.length]),{run:()=>autoSave()}]); }
function bfAct(){ const q=nearBf(); if(!q) return false; const S=bfS(); enemySheet('bigfoot');
  if(bfHide()){ bfFound(); return true; }
  if(!bfBeaten()){ const early=partyLevel()<BF_READY;
    playStory([bfFace].concat(S.met?[]:BIGW.found,[{run:()=>{ S.met=S.met||G.day; }}],early?[BIGW.early]:[],[{run:()=>askFolk(BF_WHO,{title:BIGW.title,sub:BIGW.asleep,answers:[{name:BIGW.leave,say:bfNone()},{name:BIGW.wake,say:BIGW.start.concat([{run:bfFight}])}],none:bfNone()})}])); return true; }
  const due=bfDue(), A=[]; if(due) A.push({name:BIGW.hide,say:BIGW.count.concat([{run:()=>{ bfStart(); BF.said=G.day; placeExtras('deepwoods'); bfPass(10); }},{wait:1200},{fade:'in',ms:600},BIGW.ready,{say:'kaitlyn',text:BIGW.look},{run:()=>autoSave()}])});
  A.push({name:BIGW.sit,say:{run:bfSit}},{name:BIGW.wrestle,say:BIGW.wrestleGo.concat([{run:bfFight}])},{name:BIGW.bye,say:bfNone()});
  playStory([bfFace].concat(due?BIGW.offer.map(BW):[],[{run:()=>askFolk(BF_WHO,{title:BIGW.title,sub:BIGW.subs[G.day%BIGW.subs.length],answers:A,none:bfNone()})}])); return true; }
/* each frame she's free to walk there */
function bfTick(dt){ if(!bfHere()) return false; const S=bfS(), P=G.player;
  if(G.area==='den'&&bfBeaten()&&beatN('bigfoot')>(S.beat||0)&&Math.hypot(P.x-BF_REACH[0],P.y+9-BF_REACH[1])<95){          /* (once she's by him: carried home from the fight, that's the next time she comes) */ bfSettle(); return true; }
  if(G.area==='deepwoods'&&!bfBeaten()&&!S.prints&&bfPrints().some(p=>Math.hypot(p[0]-P.x,p[1]-P.y-9)<26)){ S.prints=G.day; say(BIGW.prints); }
  const q=bfNow(); if(q&&q.near){ const d=Math.hypot(q.x-P.x,q.y-P.y-9); BF.rust-=dt; if(d<150&&BF.rust<=0){ BF.rust=rnd(2600,4200); sfxAt('bf_rustle',1-d/220); } }
  if(G.area==='den'&&bfHide()&&BF.said!==G.day&&Math.hypot(P.x-BF_REACH[0],P.y+9-BF_REACH[1])<70&&!bfHide().i){ BF.said=G.day; say(BIGW.empty); }
  return false; }
for(const k of ['den','deepwoods','forest']){ const D=DUNG[k]||(DUNG[k]={}), T=D.target, A=D.act, U=D.under, E=D.ents, I=D.tick, N=D.enter, S0=D.solid;
  Object.assign(D,{target:()=>{ const q=nearBf(); return q?sizeT('bigfoot',q.x,q.y,120,120):T?T():null; }, act:()=>bfAct()||(A?A():false), under:cam=>{ if(U) U(cam); bfUnder(cam); }, ents:cam=>(E?E(cam)||[]:[]).concat(bfEnts(cam)), tick:dt=>bfTick(dt)||(I?I(dt):false),
    enter:from=>{ if(N) N(from); BF.run=null; BF.pose=null; bfImg(); if(k==='den'||bfHide()) enemySheet('bigfoot'); },
    solid:(x,y)=>{ if(S0&&S0(x,y)) return true; const h=bfSpot(); if(!h||h[0]!==k||BF.run) return false; const q=BF_SPOTS[k][h[1]]; return Math.hypot((x-q[0])/22,(y-q[1])/9)<1; }}); }
/* ---------- to try it ---------- */
function bigfootTest(what){ if(!ALL_TEST&&!PARTY_TEST) return "Open the game with ?alltest first."; if(B) return "a fight is on"; story=null; ask=null; what=what||'asleep'; G.story.bf={}; BF.run=BF.pose=null; const be=G.lore.beat||(G.lore.beat={}); be.bigfoot=what==='asleep'?0:1; if(what!=='asleep'&&what!=='beaten') bfS().beat=1;
  G.indoors=false; G.scene='world'; if(what==='asleep'){ dungTest('deepwoods',288,590); return "His prints go up the trail to the cave; he's at the back of it."; }
  if(what==='hide'||what==='last'){ bfStart(); if(what==='last') bfS().hide.i=2; const q=bfSpot(); dungTest(q[0],...(q[0]==='deepwoods'?what==='hide'?[380,214]:[288,590]:[288,268])); return "Follow the prints."; }
  dungTest('den',366,372); return what==='beaten'?"He's just been beaten.":"A by him."; }
{ const q=/[?&]bigfoot\b(?:=(\w+))?/.exec(location.search); if(q){ const iv=setInterval(()=>{ try{ if(typeof G!=='undefined'&&G&&G.scene==='world'&&!B&&assetsReady>=5&&areaReady()&&!openingOn()){ clearInterval(iv); say(bigfootTest(q[1])); } }catch(e){} },500); } }
