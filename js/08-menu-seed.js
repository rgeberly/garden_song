/* ================================================================
   SEED MENU
   ================================================================ */
let menu={items:[],idx:0,plot:null};
function plotAccepts(plot,s){
  const k=SPECIES[s].kind;
  if(plot.tree) return k==='tree';
  if(k==='raised') return !!plot.raised;
  if(k==='ground') return !plot.raised;
  return k==='bed';
}
function openSeedMenu(plot){
  const items=bySeason(Object.keys(G.seeds).filter(s=>G.seeds[s]>0&&plotAccepts(plot,s)));
  if(!items.length){ say(plot.tree?"No saplings. Gerald sells them in town.":"No seeds for this bed."); return; }
  menu={items,idx:0,top:0,plot}; G.scene='menu';
}
/* (a crop's name for more than one: plural, in 23-requests.js) */
/* the Seed Apron: she's asked how many first (the user, Dec 23: it was all of them at once, and easy to forget), whenever more than
   one could go in: menu.ask {i,n,max}, one to start with; left and right (or - and +) a spot at a time, round from one to all of
   them; up all, down one. They go in from the plot she's at outwards */
const apronSpots=sp=>plots.filter(p=>p!==menu.plot&&active(p)&&!p.sp&&!p.dead&&plotArea(p)===plotArea(menu.plot)&&plotAccepts(p,sp))
  .sort((p,q)=>Math.hypot(p.x-menu.plot.x,p.y-menu.plot.y)-Math.hypot(q.x-menu.plot.x,q.y-menu.plot.y));
const apronMax=sp=>gearOn('apron')?Math.min(G.seeds[sp]||0,1+apronSpots(sp).length):1;
const askN=()=>({x:60,y:Math.round((BAND_BOT()-150)/2),w:240,h:150});
const askNHit=(x,y)=>{ const R=askN(); if(!inRect(R,x,y)) return 'out'; const X=x-R.x, Y=y-R.y; return Y>44&&Y<94?(X<R.w/3?'less':X>R.w*2/3?'more':''):Y>=104&&Y<142?(X<R.w/2?'all':'plant'):''; };
const askNStep=d=>{ const A=menu.ask; A.n=(A.n-1+d+A.max)%A.max+1; };
function askNKey(k){ const A=menu.ask;
  if(isLeft(k)) askNStep(-1); else if(isRight(k)) askNStep(1); else if(isUp(k)) A.n=A.max; else if(isDown(k)) A.n=1;
  else if(isOk(k)) menuChoose(A.i,A.n); else if(isBack(k)) menu.ask=null; }
function drawAskN(){ const A=menu.ask, R=askN(), sp=menu.items[A.i], cx=R.x+R.w/2, X2=R.x+R.w/2+4, bw=R.w/2-20;
  b.fillStyle='rgba(6,8,24,.5)'; b.fillRect(-SCR_W,0,SCR_W*3,SCREEN_H); panel(R.x,R.y,R.w,R.h);
  menuRow(R.x+16,R.y+108,bw,30,A.n===A.max&&A.max>1); menuRow(X2,R.y+108,bw,30,true);
  drawShopPic(seedName(sp).toLowerCase(),R.x+30,R.y+31,22,30);
  blit(); bigOn(); try{
  TSfit("Plant how many?",cx+10,R.y+37,R.w-74,23,WIN_TXT.title,'center',true);
  TS(String(A.n),cx,R.y+82,42,WIN_TXT.gold,'center',true); TS("◀",cx-62,R.y+78,24,WIN_TXT.body,'center'); TS("▶",cx+62,R.y+78,24,WIN_TXT.body,'center');
  TS("of "+A.max,cx,R.y+99,15,WIN_TXT.note,'center');
  TS("All "+A.max,R.x+16+bw/2,R.y+129,20,WIN_TXT.title,'center',true); TS("Plant",X2+bw/2,R.y+129,20,WIN_TXT.title,'center',true); } finally{ bigOff(); } }
function menuChoose(i,many){
  const sp=menu.items[i]; if(!sp)return;
  const max=apronMax(sp);
  if(many==null&&max>1){ menu.idx=i; menu.ask={i,n:1,max}; return; }
  let n=0;
  const plant=p=>{ if(!G.seeds[sp])return false;
    G.seeds[sp]--; if(G.seeds[sp]<=0) delete G.seeds[sp];
    Object.assign(p,{sp,stage:0,growth:0,health:100,sungDay:0,fullDay:0,star:0}); n++; return true; };
  const more=apronSpots(sp).slice(0,clamp((many||1)-1,0,max-1));
  plant(menu.plot); more.forEach(plant);
  G.scene='world';
  say((n>1?("Planted "+n+" "+plural(SPECIES[sp].name)+". "):("Planted "+SPECIES[sp].name+". "))
      +"Harmony x"+harmony().toFixed(2));
  if(!(sfxAt('plant')>0)&&AC) flute(4,AC.currentTime,.35,.5);
}
/* a long list scrolls: SEED_FIT rows show at once (as many as fit above the bottom of the
   screen), from menu.top; the keys move through it, and on a touch screen the list can be
   dragged (a tap that doesn't drag plants) */
const SEED_TOP=141, SEED_ROW=36;
const seedFit=()=>Math.max(2,Math.min(menu.items.length,Math.floor((BAND_BOT()-8-42-SEED_TOP)/SEED_ROW)));
function seedSee(){ const F=seedFit(); menu.top=clamp(menu.top||0,Math.max(0,menu.idx-F+1),Math.min(menu.idx,Math.max(0,menu.items.length-F))); }
function menuKey(k){
  if(menu.ask){ askNKey(k); return; }
  const n=menu.items.length;
  if(isUp(k)) menu.idx=(menu.idx+n-1)%n;
  if(isDown(k)) menu.idx=(menu.idx+1)%n;
  seedSee();
  if(isOk(k)) menuChoose(menu.idx);
  if(isBack(k)) G.scene='world';
}
const seedRowAt=y=>{ const j=Math.floor((y-SEED_TOP)/SEED_ROW); return j>=0&&j<seedFit()&&y-SEED_TOP-j*SEED_ROW<33?(menu.top||0)+j:-1; };
function menuTouch(x,y,id){
  if(menu.ask){ const h=askNHit(x,y), A=menu.ask; if(h==='out') menu.ask=null; else if(h==='less') askNStep(-1); else if(h==='more') askNStep(1); else if(h==='all') A.n=A.max; else if(h==='plant') menuChoose(A.i,A.n); return; }
  if(y>SEED_TOP+seedFit()*SEED_ROW+9){ G.scene='world'; return; }
  menu.drag={id,y0:y,top0:menu.top||0,moved:false,x,y};
}
function menuMove(x,y,id){
  const D=menu.drag; if(!D||D.id!==id) return;
  if(Math.abs(y-D.y0)>8) D.moved=true;
  if(D.moved) menu.top=clamp(Math.round(D.top0-(y-D.y0)/SEED_ROW),0,Math.max(0,menu.items.length-seedFit()));
}
function menuUp(id){
  const D=menu.drag; if(!D||D.id!==id) return; menu.drag=null;
  if(D.moved) return;
  const i=seedRowAt(D.y); if(i>=0&&i<menu.items.length&&D.x>SEED_BOX.x+15&&D.x<SEED_BOX.x+SEED_BOX.w-15) menuChoose(i);
}
function drawMenu(){
  if(!WIDE){ drawWorldStatic(); dim(); }
  const X0=SEED_BOX.x, XW=SEED_BOX.w;
  const F=seedFit(), top=menu.top||0, st=glide(menu,'top',top,menu.plot), t0=Math.floor(st), shown=menu.items.slice(t0,t0+F+1);   /* (gliding: glide) */
  const h=48+F*SEED_ROW+42;
  panel(X0,87,XW,h);
  clipTo(b,X0,SEED_TOP-2,XW,F*SEED_ROW+1);
  shown.forEach((s,j)=>{ const i=t0+j, S=SPECIES[s], y=SEED_TOP+(i-st)*SEED_ROW;
    menuRow(X0+15,y,XW-30,33,i===menu.idx);
    /* its seed packet or sapling (shop items/<Crop> seed or <Tree> sapling) */
    if(!drawShopPic(seedName(s).toLowerCase(),X0+15+ROW_PAD+6,y+16.5,20,30)){
      px(b,X0+15+ROW_PAD,y+11,12,12,S.fruit); px(b,X0+15+ROW_PAD,y+11,6,6,S.dk); } });
  unclip(b);
  blit();
  TS(menu.plot.tree?"Plant a sapling":(menu.plot.raised?"Raised bed  ·  +30% growth":"Plant a seed"),
    180,117,26,WIN_TXT.title,'center',true);
  TS(gearOn('apron')?"Seed Apron: plant as many as you like at once":"value shown per harvest",180,133,16,WIN_TXT.note,'center');
  clipTo(m,X0,SEED_TOP-2,XW,F*SEED_ROW+1);
  shown.forEach((s,j)=>{ const i=t0+j, S=SPECIES[s], y=SEED_TOP+(i-st)*SEED_ROW, x=X0+15+ROW_PAD+18, vx=X0+XW-57;
    TSfit(S.name,x,y+16,vx-x-TW(S.value+"c",20,true)-6,22,WIN_TXT.title,null,i===menu.idx);
    TS(S.notes+"-note song",x,y+29,16,WIN_TXT.note);
    TS(S.value+"c",vx,y+16,20,WIN_TXT.gold,'right',true);
    TS(cropXp(s)+" xp",vx,y+29,16,WIN_TXT.good,'right');
    TS("x"+G.seeds[s],X0+XW-20,y+23,19,WIN_TXT.body,'right'); });
  unclip(m);
  /* more above or below */
  if(top>0) TS("▲",X0+XW-6,SEED_TOP+4,13,WIN_TXT.body,'right');
  if(top+F<menu.items.length) TS("▼",X0+XW-6,SEED_TOP+F*SEED_ROW-4,13,WIN_TXT.body,'right');
  keyHint("",180,SEED_TOP+F*SEED_ROW+24,
    menu.items.length>F?"tap a seed to plant it  ·  drag to scroll  ·  tap below to cancel":"tap a seed to plant it  ·  tap below to cancel");
  if(menu.ask) drawAskN();
}
