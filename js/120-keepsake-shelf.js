/* ================================================================
   THE SHELF AT HOME (Dec 27, 2026, the user's): three planks on the east wall, over the trunk. Her ribbons and cups stand on the top
   one, and on the two under it up to six of the keepsakes she's been given (KEEPSAKES, 97-festivals.js on). The rest are in the trunk;
   she picks which are out. Whatever's out does everyone a small good turn, only while it's out (SHELF_FX, the words by fxWords).
     G.story.shelf   {on: [six ids or null], seen: {id: 1}}: a new one goes up by itself the first time she's home with it, if there's
                     room (shelfSync); after that where it stands is up to her
     SHELF_FX        what each does: a stat for everyone (hp, mp, str...), one of the party's own (xp, coin, rare, hpPct, mpPct, grow,
                     hearts, bite: added once, through hwPerk) or each one's (crit, dodge, heal...: perkOf). A new keepsake needs a line.
     SHELF_AT        where things stand on the painted one in the room, house px. The close-up is assets/menus/shelf.webp
                     (tools/build_shelf.py); both have three planks, so they match
   The screen: arrows between the places, the planks and the trunk; confirm on a place picks what stands there, on the trunk takes
   anything out or puts it away. Back closes the list, then the screen. Taps do the same. On Status: a group of its own.
   ================================================================ */
const SHELF_FX={oldornament:{xp:0.05},texleaf:{def:3},goodstick:{str:3},bowworm:{bite:0.12},hairbrush:{hearts:0.1},quicherecipe:{hpPct:0.03},veillantern:{night:0.05},flipflop:{rare:0.1},skyfilm:{int:3},halfball:{agi:3},
  fourreasons:{song:0.04},azaleacut:{grow:0.1},philking:{crit:0.02},lillabel:{coin:0.05},luckypick:{luk:3},dressscrap:{mpPct:0.03},napkinpoem:{heal:0.05},blackcandle:{inspire:0.2},sunblanket:{day:0.04},smallumbrella:{dodge:0.02}};
const SHELF_ALL=['xp','coin','rare','hpPct','mpPct','grow','hearts','bite','gather'], SHELF_N6=6;
let SHELF_OFF=false;
const shelfOn=()=>{ const S=G.story.shelf; return S&&S.on||[]; }, shelfOut=()=>shelfOn().filter(id=>id&&(G.goods[id]||0)>0);
const shelfFx=k=>{ if(SHELF_OFF||!G||!G.story||!G.story.shelf||openingOn()) return 0; let v=0; for(const id of G.story.shelf.on) if(id&&SHELF_FX[id]&&SHELF_FX[id][k]&&(G.goods[id]||0)>0) v+=SHELF_FX[id][k]; return v; };
perkOf=(was=>function(id,k){ return was(id,k)+(SHELF_ALL.includes(k)?0:shelfFx(k)); })(perkOf);
equipBonus=(was=>function(id,k){ return was(id,k)+shelfFx(k); })(equipBonus);
hwPerk=(was=>function(k){ return was(k)+(SHELF_ALL.includes(k)?shelfFx(k):0); })(hwPerk);
const shelfWord=id=>SHELF_FX[id]?fxWords(SHELF_FX[id]).replace(/\.$/,''):"";
/* what's new goes up by itself, what she no longer has comes down */
function shelfSync(){ const S=G.story.shelf||(G.story.shelf={on:[],seen:{}}), K=keepsakes(); while(S.on.length<SHELF_N6) S.on.push(null); let ch=false;
  S.on.forEach((id,i)=>{ if(id&&!K.includes(id)){ S.on[i]=null; ch=true; } });
  K.forEach(id=>{ if(S.seen[id]) return; S.seen[id]=1; const i=S.on.indexOf(null); if(i>=0){ S.on[i]=id; ch=true; } }); if(ch) shelfMax(); return S; }
function shelfMax(){ ['kaitlyn'].concat(Object.keys(G.allies)).forEach(checkMax); }
memberEffects=(was=>function(id){ if(!shelfOut().length||openingOn()) return was.apply(this,arguments); let L; SHELF_OFF=true; try{ L=was.apply(this,arguments); } finally{ SHELF_OFF=false; } return L; })(memberEffects);
statusGroups=(was=>function(id){ let Gs; SHELF_OFF=true; try{ Gs=was(id); } finally{ SHELF_OFF=false; } const all={}; shelfOut().forEach(k=>{ for(const q in SHELF_FX[k]) all[q]=(all[q]||0)+SHELF_FX[k][q]; }); if(!Object.keys(all).length||openingOn()) return Gs;
  const L=fxWords(all).replace(/\.$/,'').split('. '), i=Gs.findIndex(g=>/whole party|everyone/i.test(g[0])); Gs.splice(i<0?Gs.length:i,0,["The shelf at home",L,'#e8c890']); return Gs.filter(g=>g[1].length||/whole party|everyone/i.test(g[0])); })(statusGroups);

/* ---------- in the room ---------- */
const SHELF_AT={top:[[473.4,386.3],[468.4,377.1],[463.2,367.9]],on:[[459.4,382.6],[465.8,394.1],[472.2,405.7],[458.6,402.6],[464.3,413.2],[470,423.9]]};
const shelfAny=()=>keepsakes().length>0||festWon().length>0, wallNear=()=>G.player.x>384&&G.player.x<432&&G.player.y>434&&G.player.y<478&&shelfAny();
const goodPic=g=>shopCut((GOODS[g].pic||GOODS[g].name).toLowerCase());
let SHELF_ROOM={sig:'',T:[]};
function shelfRoom(){ const on=shelfSync().on, s=on.join()+JSON.stringify(festState()); if(s!==SHELF_ROOM.sig){ const W=festWon(), T=[...W.filter(f=>f.cup).slice(0,2).map(()=>'cup'),...(W.some(f=>f.toad)?['mug']:[])]; SHELF_ROOM={sig:s,T}; } return on; }
function drawShelfThings(at,k){ if(hlDrawing) return; const on=shelfRoom(); b.save(); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high';
  const put=(im,p,h)=>{ if(!im) return; const [x,y]=at(...p), w=im.naturalWidth||im.width, q=im.naturalHeight||im.height, H=h*Math.min(1,q/w*1.05)*k; b.fillStyle='rgba(30,14,6,.34)'; b.beginPath(); b.ellipse(x-1*k,y,H*0.36,H*0.13,0,0,TAU); b.fill(); drawPic(b,im,x,y-H/2+0.6*k,H); };
  for(let i=SHELF_ROOM.T.length-1;i>=0;i--) put(SHELF_ROOM.T[i]==='cup'?cupPic():shopCut('mug of cider'),SHELF_AT.top[i],11.5); on.forEach((g,i)=>{ if(g) put(goodPic(g),SHELF_AT.on[i],10); }); b.restore(); }
friendHouseEnts=(was=>function(k,cam){ const E=was(k,cam); if(!openingOn()&&shelfAny()) E.push({y:140,f:()=>drawShelfThings((x,y)=>[x*k,cam.top+(y-cam.y)*k],k)}); return E; })(friendHouseEnts);
{ const before=houseTarget;
  houseInteract=(was=>function(){ if(!openingOn()&&wallNear()&&!before()){ fzShelf(); return; } was(); })(houseInteract);
  houseTarget=function(){ const t=before(); return t||(!openingOn()&&wallNear()?shapeT('house','shelf'):null); }; }

/* ---------- close up ---------- */
let IMG_SHELF=null; const shelfImg=()=>{ if(!IMG_SHELF) IMG_SHELF=fetchImg('assets/menus/shelf.webp'); return imgOk(IMG_SHELF)?IMG_SHELF:null; };
const SHELFW={full:"The shelf's full. Something has to come down first.",none:"Nothing in the trunk just now.",ribbons:"For ribbons",empty:"Room for something",away:"Put it away in the trunk",trunk:"The trunk",up:"on the shelf"};
const SHELF={name:"The shelf",host:'Kaitlyn',hostArt:'kaitlyn-warm-smile',back:'backdrop_fall',noBoard:true,night:true,status:()=>"",unit:v=>'',
  /* rh: from one plank's top to the next; y0: the first's top; W: how wide the painted planks are; F: the foot, the trunk at its left and what's picked beside it */
  geo(L){ const fh=WIDE?62:66, top=L.T0+(WIDE?64:42), H=L.T1-8-fh-top, rh=Math.min(WIDE?130:172,(H-8)/3), y0=top+(H-rh*3)/2+rh*0.64, W=WIDE?Math.min(SCR_W+4,rh/0.158):Math.max(SCR_W+30,rh/0.2), w=Math.min(W-(WIDE?70:0),WIDE?620:LW-16,SCR_W-16); 
    const fw=Math.min(WIDE?640:LW-16,SCR_W-16), F={x:L.cx-fw/2,y:L.T1-8-fh,w:fw,h:fh}; return {rh,y0,W,w,x:L.cx-w/2,F,T:{x:F.x,y:F.y,w:WIDE?176:124,h:fh},I:{x:F.x+(WIDE?184:130),y:F.y,w:F.w-(WIDE?184:130),h:fh}}; },
  slot(Q,i){ const c=i%3, r=1+Math.floor(i/3), cw=Q.w/3; return {x:Q.x+cw*c+3,y:Q.y0+r*Q.rh-Q.rh*0.63,w:cw-6,h:Q.rh*0.98}; },
  fit(Q){ return Math.max(1,Math.floor(Q.w/(WIDE?196:165))); },
  start(S){ S.L=festWon(); shelfSync(); S.r=1; S.c=0; S.f=0; S.pick=null; if(!keepsakes().length) S.r=S.L.length?0:3; },
  rowsOf(){ return FZ.S.L.length?[0,1,2,3]:[1,2,3]; },
  key(Z,k){ const S=Z.S, P=S.pick; if(P){ const n=P.L.length; if(isUp(k)||isDown(k)){ P.i=(P.i+(isDown(k)?1:n-1))%n; sfxAt('menu_move'); return true; } if(k==='pageup'||k==='pagedown'){ P.i=clamp(P.i+(k==='pagedown'?5:-5),0,n-1); sfxAt('menu_move'); return true; } return isLeft(k)||isRight(k); }
    const R=this.rowsOf(); if(isUp(k)||isDown(k)){ const i=clamp(R.indexOf(S.r)+(isDown(k)?1:-1),0,R.length-1); if(R[i]!==S.r){ S.r=R[i]; sfxAt('menu_move'); } return true; }
    if(isLeft(k)||isRight(k)){ const d=isRight(k)?1:-1; if(S.r===0){ const m=Math.max(0,S.L.length-this.fit(this.geo(fzL()))), f=clamp(S.f+d,0,m); if(f!==S.f){ S.f=f; sfxAt('menu_move'); } } else if(S.r<3){ const c=(S.c+d+3)%3; S.c=c; sfxAt('menu_move'); } return true; }
    return false; },
  open(i){ const S=FZ.S, on=shelfOn(), K=keepsakes(); let L; if(i<0) L=K.map(id=>({id})); else { L=K.filter(id=>!on.includes(id)).map(id=>({id})); if(on[i]) L.unshift({id:null,name:SHELFW.away}); }
    if(!L.length){ sfxAt('cant_do_that'); fzSay(SHELFW.none,2400,this.hostArt); return; } S.pick={slot:i,L,i:0,at:0}; sfxAt('menu_confirm'); },
  take(){ const S=FZ.S, P=S.pick, on=shelfOn(), q=P.L[P.i]; if(!q) return;
    if(P.slot>=0){ on[P.slot]=q.id; S.pick=null; } else { const at=on.indexOf(q.id); if(at>=0) on[at]=null; else { const e=on.indexOf(null); if(e<0){ sfxAt('cant_do_that'); fzSay(SHELFW.full,2600,this.hostArt); return; } on[e]=q.id; } }
    sfxAt('equip'); S.hop=q.id; S.hopT=G.t; shelfMax(); autoSave(); },
  press(Z){ const S=Z.S; if(S.pick){ this.take(); return; } if(S.r===3) this.open(-1); else if(S.r>0) this.open((S.r-1)*3+S.c); },
  back1(Z){ if(!Z.S.pick) return false; Z.S.pick=null; sfxAt('menu_cancel'); return true; },
  box(P){ const L=fzL(), rh=WIDE?44:46, n=Math.min(P.L.length,Math.floor((L.H-(WIDE?150:190))/rh)), w=Math.min(WIDE?470:LW-16,SCR_W-20), h=n*rh+46; return {x:L.cx-w/2,y:L.T0+(L.H-h)/2+8,w,h,rh,n,top:clamp(P.i-Math.floor(n/2),0,P.L.length-n)}; },
  touch(Z,x,y){ const S=Z.S, Q=this.geo(fzL()); if(S.pick){ const P=S.pick, B0=this.box(P); if(!fzIn(B0,x,y)){ this.back1(Z); return true; } const j=Math.floor((y-B0.y-38)/B0.rh); if(j<0&&P.top>0||y<B0.y+38){ P.i=clamp(P.i-B0.n,0,P.L.length-1); return true; } if(j>=0&&j<B0.n&&P.L[P.top+j]){ P.i=P.top+j; this.take(); } return true; }
    if(fzIn(Q.T,x,y)){ S.r=3; this.press(Z); return true; } for(let i=0;i<SHELF_N6;i++) if(fzIn(this.slot(Q,i),x,y,0)){ const r=1+Math.floor(i/3), c=i%3; if(S.r===r&&S.c===c||!shelfOn()[i]){ S.r=r; S.c=c; this.press(Z); } else { S.r=r; S.c=c; sfxAt('menu_move'); } return true; }
    if(S.L.length&&y<Q.y0+Q.rh*0.4&&y>Q.y0-Q.rh*0.7){ S.r=0; this.key(Z,x>LW/2?'arrowright':'arrowleft'); } return true; },
  draw(Z,dt,L){ const S=Z.S, im=shelfImg(), Q=this.geo(L), {rh,y0,W}=Q, on=shelfOn(), plank=W*0.2*0.375*0.9, tags=[], big=rh*0.56; b.save(); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.fillStyle='#c9b286'; b.fillRect(L.X0-10,L.T0-10,SCR_W+20,L.H+20);
    if(im){ const iw=im.naturalWidth, bh=im.naturalHeight/4, k=W/iw, d=14*k, x0=L.cx-W/2; const band=(i,y,src,n)=>{ const s0=src*bh, sh=Math.min(bh,n/k); if(W<SCR_W+20){ const side=(SCR_W+20-W)/2+2; b.drawImage(im,0,s0,7,sh,x0-side,y,side+1,sh*k+0.7); b.drawImage(im,iw-7,s0,7,sh,x0+W-1,y,side+1,sh*k+0.7); } b.drawImage(im,0,s0,iw,sh,x0,y,W,sh*k+0.7); };
      { const y=y0-d, h=y-(L.T0-10), wall=70; b.drawImage(im,0,bh-wall-2,iw,wall,L.X0-10,L.T0-10,SCR_W+20,h+1); } [0,1,2].forEach(i=>band(i,y0+i*rh-d,i,i<2?rh:Math.min(bh*k,L.T1+12-(y0+2*rh-d)))); const e=y0+2*rh-d+bh*k; if(e<L.T1+12) b.drawImage(im,0,bh*3-72,iw,70,L.X0-10,e-0.5,SCR_W+20,L.T1+14-e); }
    { const r=b.createRadialGradient(L.cx,L.T0+L.H*0.45,60,L.cx,L.T0+L.H*0.45,Math.max(SCR_W,L.H)*0.66); r.addColorStop(0,'rgba(255,232,170,.16)'); r.addColorStop(1,'rgba(40,20,8,.42)'); b.fillStyle=r; b.fillRect(L.X0-10,L.T0-10,SCR_W+20,L.H+20); }
    /* (a label hangs on the plank's own face, from about its middle: the user, Dec 27) */
    const tag=(t,cx,y,mw,dim)=>{ const fs=WIDE?16:12.5, N=wrapLines(t,fs,mw-10,true).slice(0,2), lh=fs*1.02, tw=Math.min(mw,Math.max(...N.map(q=>TW(q,fs,true)))+12), th=N.length*lh+5; b.globalAlpha=dim?0.6:1; b.fillStyle='rgba(30,14,6,.3)'; b.fillRect(cx-tw/2+1.5,y+2,tw,th); b.fillStyle='#f6ead0'; b.fillRect(cx-tw/2,y,tw,th); b.strokeStyle='rgba(90,58,30,.7)'; b.lineWidth=1; b.strokeRect(cx-tw/2,y,tw,th); b.globalAlpha=1; N.forEach((q,i)=>tags.push([q,cx,y+fs*0.86+2.5+i*lh,tw-6,fs])); };
    const stand=(q,cx,y,h,mw)=>{ if(!q) return 0; const iw=q.naturalWidth||q.width, ih=q.naturalHeight||q.height, H=Math.min(h,(mw||h*1.15)*ih/iw); b.fillStyle='rgba(30,14,6,.32)'; b.beginPath(); b.ellipse(cx,y+1,H*0.42*iw/ih,H*0.06,0,0,TAU); b.fill(); drawPic(b,q,cx,y-H/2+2,H); return H*iw/ih; };
    const lit=(r,on2)=>{ if(!on2||S.pick) return; const a=0.75+0.25*Math.sin(G.t/260); b.save(); b.fillStyle='rgba(255,226,140,.16)'; b.beginPath(); b.roundRect(r.x,r.y,r.w,r.h,8); b.fill(); b.strokeStyle='rgba(255,220,120,'+a+')'; b.lineWidth=2; b.stroke(); b.restore(); };
    /* the ribbons */
    { const n=this.fit(Q), m=Math.min(n,S.L.length), cw=Q.w/n; lit({x:Q.x,y:y0-rh*0.63,w:Q.w,h:rh*0.98},S.r===0); if(!S.L.length) tag(SHELFW.ribbons,L.cx,y0+plank*0.48,150,true);
      for(let i=0;i<m;i++){ const f=S.L[S.f+i]; if(!f) break; const cx=L.cx+(i-(m-1)/2)*cw, T=[...(f.cup?[0]:[]),...f.r.slice(0,3),...(f.toad?[9]:[])], st=Math.min(big*0.8,(cw-20)/Math.max(1,T.length)); T.forEach((p,j)=>{ const X=cx+(j-(T.length-1)/2)*st; if(p===0) stand(cupPic(),X,y0,big*1.05); else if(p===9) stand(shopCut('mug of cider'),X,y0,big*0.8); else drawPic(b,ribbonPic(p),X,y0-big*0.5,big*0.86); }); tag(f.name+", year "+f.year,cx,y0+plank*0.48,cw-8); }
      if(S.L.length>n) say_(()=>{ if(S.f>0) TS("◀",Q.x+8,y0-big*0.4,16,'#4a2c16','center'); if(S.f<S.L.length-n) TS("▶",Q.x+Q.w-8,y0-big*0.4,16,'#4a2c16','center'); }); }
    for(let i=0;i<SHELF_N6;i++){ const r=this.slot(Q,i), g=on[i], y=y0+(1+Math.floor(i/3))*rh, cx=r.x+r.w/2; lit(r,S.r===1+Math.floor(i/3)&&S.c===i%3); if(g){ const hop=S.hop===g&&G.t-S.hopT<360?Math.sin((G.t-S.hopT)/360*Math.PI)*rh*0.1:0; stand(goodPic(g),cx,y-hop,big,r.w*0.8); tag(GOODS[g].name,cx,y+plank*0.48,r.w); } }
    b.restore();
    /* the foot: the trunk, and what's picked */
    const n=keepsakes().length-shelfOut().length, C=shopCut('chest closed'), T0=Q.T, I=Q.I; winButton(T0.x,T0.y,T0.w,T0.h,S.r===3&&!S.pick); if(C) drawPic(b,C,T0.x+(WIDE?36:29),T0.y+T0.h/2,WIDE?46:38); rpgWin(I);
    const g=S.r===0||S.r===3?null:on[(S.r-1)*3+S.c];
    say_(()=>{ const tx=T0.x+(WIDE?68:54), tw=T0.w-(WIDE?76:60); TSfit(SHELFW.trunk,tx,T0.y+T0.h/2-3,tw,WIDE?18:16,WIN_TXT.title,'left',true); TSfit(n?n+(n>1?" things":" thing"):"Empty",tx,T0.y+T0.h/2+17,tw,WIDE?16:14.5,WIN_TXT.gold,'left');
      if(S.r===3){ TSfit("What's on the shelf helps everyone a little.",I.x+12,I.y+I.h/2+6,I.w-24,WIDE?17:14.5,WIN_TXT.body,'left',false,0.6); } else if(S.r===0){ const f=S.L[S.f]; if(f) TSfit("Every festival she's placed in.",I.x+12,I.y+I.h/2+6,I.w-24,WIDE?17:15,WIN_TXT.body,'left'); }
      else if(g){ TSfit(GOODS[g].name,I.x+12,I.y+I.h/2-4,I.w-24,WIDE?19:16.5,WIN_TXT.title,'left',true); TSfit(shelfWord(g)+(SHELF_FX[g]&&Object.keys(SHELF_FX[g]).some(k=>TREE_STAT_KEYS.includes(k))?" for all":""),I.x+12,I.y+I.h/2+18,I.w-24,WIDE?17:15,WIN_TXT.good,'left'); }
      else TSfit(SHELFW.empty,I.x+12,I.y+I.h/2+6,I.w-24,WIDE?17:15,WIN_TXT.dim,'left'); });
    say_(()=>tags.forEach(([t,cx,y,mw,fs])=>{ const [u,z]=fitText(t,mw,fs,true,0.55); T(u,cx,y,z,'#3b2412','center',true); }));
    if(S.pick) SHELF_PICK(S.pick); }};
function SHELF_PICK(P){ const B0=SHELF.box(P), L=fzL(), on=shelfOn(); P.top=B0.top; P.at+=(B0.top-P.at)*Math.min(1,FZ.dt/80); if(Math.abs(P.at-B0.top)<0.01) P.at=B0.top;
  const under=FZT.slice(); FZT.length=0;          /* (what's under the list is dimmed: its words too, and none under the window itself) */
  under.forEach(f=>FZT.push(()=>{ m.save(); m.beginPath(); m.rect(-9e3,-9e3,2e4,2e4); m.rect(B0.x*SC,B0.y*SC,B0.w*SC,B0.h*SC); m.clip('evenodd'); m.globalAlpha=0.4; f(); m.restore(); }));
  b.save(); b.fillStyle='rgba(12,14,30,.55)'; b.fillRect(L.X0-10,L.T0-10,SCR_W+20,L.H+20); b.restore(); rpgWin(B0);
  const y0=B0.y+38, H=B0.n*B0.rh; b.save(); b.beginPath(); b.rect(B0.x+4,y0-2,B0.w-8,H+4); b.clip(); const row=j=>y0+(j-P.at)*B0.rh, see=j=>row(j)>y0-B0.rh&&row(j)<y0+H;
  P.L.forEach((q,j)=>{ if(!see(j)) return; const y=row(j); if(j===P.i){ b.fillStyle='rgba(150,180,255,.28)'; b.beginPath(); b.roundRect(B0.x+7,y,B0.w-14,B0.rh-3,6); b.fill(); } const im=q.id?goodPic(q.id):shopCut('chest closed'); if(im){ b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; drawPic(b,im,B0.x+34,y+B0.rh/2-1,B0.rh-10); } }); b.restore();
  say_(()=>{ TS(P.slot<0?SHELFW.trunk:"What goes here?",B0.x+B0.w/2,B0.y+25,19,WIN_TXT.title,'center',true); m.save(); m.beginPath(); m.rect((B0.x+4)*SC,(y0-2)*SC,(B0.w-8)*SC,(H+4)*SC); m.clip();
    P.L.forEach((q,j)=>{ if(!see(j)) return; const y=row(j), up=P.slot<0&&on.includes(q.id), tw=B0.w-74-(up?(WIDE?98:84):0); if(!q.id){ TSfit(q.name,B0.x+62,y+B0.rh/2+5,B0.w-74,WIDE?18:16.5,WIN_TXT.body,'left'); return; } TSfit(GOODS[q.id].name,B0.x+62,y+B0.rh/2-3,tw,WIDE?18:16.5,WIN_TXT.title,'left',true); TSfit(shelfWord(q.id),B0.x+62,y+B0.rh/2+15,tw,WIDE?16:14.5,WIN_TXT.good,'left'); if(up) TS(SHELFW.up,B0.x+B0.w-14,y+B0.rh/2+5,WIDE?15:13.5,WIN_TXT.gold,'right'); }); m.restore();
    if(P.top>0) TS("▲",B0.x+B0.w-20,B0.y+24,15,WIN_TXT.note,'center'); if(P.top+B0.n<P.L.length) TS("▼",B0.x+B0.w/2,B0.y+B0.h+10,15,WIN_TXT.note,'center'); }); }
function fzShelf(){ padVec={x:0,y:0}; padId=null; btnHeld=false; sfxAt('menu_confirm'); const S={}; fadeThrough(()=>{ FZ={id:'shelf',C:SHELF,st:'go',t:0,say:'',sayT:0,pops:[],conf:[],shake:0,sel:0,S,board:[]}; SHELF.start(S); G.scene='fest'; },()=>!!shopCut('prize ribbon')&&!!shelfImg()); }
