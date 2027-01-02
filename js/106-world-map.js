/* ================================================================
   KAITLYN'S MAP (Dec 26, 2026, the user's idea): a map she's drawn herself, to look at and to travel by
   Opened by N, by a PlayStation controller's touchpad (or the left stick pressed in), or from the pause menu (Map: SYSTABS, 10-menu-pause.js); scene 'map' (openMap).
   It begins as blank paper. A place is painted in once she's been there: G.lore.places {area: the day she first came} (wmTick, once a
   frame out on the map), and G.lore.drawn the ones the map has already shown her, so a new one soaks into the paper as she next opens it.
   A pencil line with a "?" leads off toward a place she hasn't been to that's a way on from one she has (WM_LINKS), a bit of bramble in its
   place while that way's shut (gateShut, 62-gates.js).
   One place is picked (the arrows go to the nearest one that way, or a tap). Confirm, or the window's Go button, asks, then takes her there (the user,
   Dec 26; it took the place of Settings > Return to Home): WM_MIN minutes of the day for each map on the way (wmWay: the shortest by the ways she
   knows), coming in by the path she'd have walked in on, home at the house's door; the place she's in already starts her again from its path, in case she's
   ever stuck. mapBar says why not (the ship is by boat only; not from the well at night, without Kaitlyn, in her bikini...).
   The map has the sky's light and weather on it: darker at night with its windows lit (WM_LAMPS), rain, snow and fog, and light moving on the water. The window beside it
   (under it on a tall screen) says, in sections (wmSections), its pests' level now, what's inside it that she's been into (never one she hasn't: no spoilers), what's waiting there (WM_NOTES), and, once
   Doc has worked out where his films came down (G.gear.lightbox: ten of them back, FILM_GIFTS in 53-chests.js), how many chests are still
   shut there, under its name, and in each place inside it (the user, Dec 26), and whether there's anything else to find (WM_SECRETS: never what).
   The painting is its own (Gemini, Dec 26: the user found the real maps, joined up, too busy), laid out as the ways between places go.
   WM_AT: each place's pin and where its name goes, in px of the painting as it came, 1152 x 864. WM_IN: which place an indoor one or a dungeon is
   under. The painting, its pieces and the paper: tools/build_world_map.py (js/data/worldmap.js). The Fermata is drawn here (WM_AT.ship).
   To try it: ?alltest&map, or mapTest('all'|'start'|'chapter'|'none') in the console. Every word is in WMAPW.
   ================================================================ */
const WMAPW={
  title:"My Map", close:"Close", here:"You are here", pests:l=>"Around Lv "+l,
  head:{todo:"To do",pests:"Pests",inside:"Inside",shut:"Shut paths",left:"Still to find"},
  go:"Go", goHere:g=>g?"Back to the door":"Back to the path", goOut:"Go outside", mins:n=>n<60?n+" min":Math.floor(n/60)+" hr"+(n%60?" "+n%60+" min":""),
  ask:n=>n==="The Garden"?"Go home?":"Go to "+n.replace(/^The /,"the ")+"?", askHere:g=>g?"Back to your own front door?":"Start again from the path?", askOut:"Go outside?", takes:t=>t+" of the day will go by.", yes:"Yes", no:"No", went:t=>t+" went by.",
  ship:"Only Panama's boat goes out there.", dungeon:"Not from down here.", suit:"I'd better get dressed first.", late:"It's too late to go that far tonight.", brambles:"There are brambles in the way.", now:"Not right now.",
  remain:n=>n+" remaining", left:n=>n+" left", noChests:"All found", home:"Home", more:"Something else, hidden", all:"Nothing. All found!",
  bram:"Brambles, the way ",
  found:"Your map shows where there's still something to find!",
  /* which way a shut path goes */
  way:{trail:"east, toward the dunes",beach:"down to the beach",mountain:"up the mountain",backlane:"past the Tipsy Toad",forest:"into the forest",deepwoods:"deeper into the woods",swamp:"into the swamp",den:"into the rocks",cove:"along the shore"},
  letter:"A letter in the mailbox.", board:"Something new on the notice board.", seed:"The seed goes in the ring of stones.", fest:n=>"The "+n+" is today!", eve:"Candles at the church tonight.",
  handin:"I have what someone on the notice board wants.", hoa:"The HOA President wants to see me. The cottage by the road.", inspect:"The inspection.", lantern:"The old lantern, now the brambles are off it.", stairs:"The stairs under the graves.",
  well:"The old well.", ginger:"Ginger wrote. My flute!", parcel:"The parcel from the ship goes to Ginger.", films:n=>"Doc's missing "+(n>1?"these films":"this film")+".", hole:"The hole under the Heartwood.", boat:"Panama's boat, behind the falls."};
/* pin x, y; its name's middle x, y */
const WM_AT={garden:[640,560,640,636],town:[395,524,395,606],square:[262,500,250,552],orchard:[300,402,300,446],bayside:[118,560,118,625],graveyard:[200,345,200,398],backlane:[392,380,392,432],mountain:[630,165,630,250],forest:[338,250,338,302],deepwoods:[315,160,315,205],den:[300,75,300,116],
  trail:[835,595,835,650],swamp:[1045,480,1045,545],beach:[735,735,735,790],cove:[1010,715,1010,782],ship:[905,812,752,838]};
const WM_LINKS=[['garden','town'],['garden','mountain'],['garden','trail'],['mountain','forest'],['forest','deepwoods'],['deepwoods','den'],['town','square'],['square','bayside'],['square','graveyard'],['square','orchard'],['graveyard','backlane'],['town','backlane'],['trail','beach'],['trail','swamp'],['swamp','cove'],['beach','cove']];
const WM_IN={cafe:'town',music:'town',fishshop:'town',bar:'town',church:'square',clinic:'square',boutique:'beach',cabin:'mountain'};
const WM_DUNG={well:'backlane',house:'backlane',ship:'ship',catacombs:'graveyard',roots:'garden',cave:'cove'};
const wmOf=a=>WM_AT[a]?a:WM_IN[a]||(typeof HOMES!=='undefined'&&HOMES[a]?wmOf(HOMES[a].out):null)||(DUNGEON_PLACES[a]?WM_DUNG[dungOf(a)]:null), wmName=a=>a==='garden'?"The Garden":a==='ship'?"The Fermata":PLACES[a].name;
/* anything else there is to find in a place, each done or not (only what she could come upon now) */
const WM_SECRETS={
  trail:[()=>beatN('kathmandu')>0], beach:[()=>beatN('shark')>0], den:[()=>beatN('bigfoot')>0], graveyard:[()=>!!G.gear.sunnecklace||!!G.story.neck],
  swamp:[()=>beatN('florida')>0,()=>!shipS().note||!!shipS().greg], ship:[()=>!!shipS().note], cove:[()=>wmKnows('seacave')&&!!dungS('cave').coin], backlane:[()=>!wellBeaten()||wmKnows('emptyhouse')]};
/* what's waiting in a place: each gives its words or nothing */
const WM_NOTES=[
  a=>a==='garden'&&!hwPlanted()&&G.goods.hwseed&&WMAPW.seed,
  a=>a==='garden'&&mailUnread().length&&WMAPW.letter,
  a=>{ const F=festOf(G.day); return F&&!F.xmas&&G.clock<FEST_CLOSE&&a===(F.id==='derby'?'beach':'town')&&WMAPW.fest(F.name); },
  a=>a==='town'&&(reqState().list.some(r=>reqHave(r)>=r.n)?WMAPW.handin:boardNew()&&WMAPW.board),
  a=>a==='town'&&hoaAt()==='summons'&&WMAPW.hoa, a=>a==='garden'&&hoaAt()==='inspect'&&WMAPW.inspect,
  a=>a==='town'&&(G.goods.parcel?WMAPW.parcel:muraReady()&&!G.story.mura.done&&WMAPW.ginger),
  a=>a==='square'&&filmsHeld().length&&WMAPW.films(filmsHeld().length),
  a=>a==='backlane'&&!NO_SAVE&&wellOpen()&&!wellBeaten()&&WMAPW.well,
  a=>a==='graveyard'&&lantFree()&&!collectorBeaten()&&(catOpen()?WMAPW.stairs:!catS().lit&&!catS().first&&WMAPW.lantern),
  a=>a==='cove'&&wmKnows('grotto')&&!wmKnows('shipdeck')&&WMAPW.boat,
  a=>a==='garden'&&rootsReady()&&!rootsOver()&&WMAPW.hole];

/* ---------- where she's been ---------- */
const wmLore=()=>{ const L=G.lore; if(!L.places) L.places={}; if(!L.drawn) L.drawn={}; return L; };
const wmKnows=a=>!!(a==='ship'?wmLore().places.shipdeck:wmLore().places[a]), wmPlaces=()=>Object.keys(WM_AT).filter(wmKnows);
let wmWas=null;
function wmTick(){ if(wmWas===G.area||!PLACES[G.area]&&G.area!=='garden') return; wmWas=G.area; const P=wmLore().places; if(!P[G.area]) P[G.area]=G.day; }
/* a save from before there was a map: where she must have been, by the opening, the pests she's beaten, the chests she's opened and where she is */
function wmOldSave(){ const L=wmLore(), P=L.places, add=a=>{ if(a&&(WM_AT[a]||PLACES[a])&&a!=='ship'&&!P[a]) P[a]=G.day; }; if(Object.keys(P).length) return;
  add('garden'); if(G.story.op||G.story.opened===false) return add(G.area);
  ['town','square','graveyard'].forEach(add); add(G.area); Object.keys(L.beat||{}).forEach(k=>{ const w=PESTS[k]&&(PESTS[k].where||PESTS[k].at&&PESTS[k].at[0]); if(typeof w==='string') add(w); });
  CHESTS.forEach(q=>{ if(L.chests&&L.chests[q.id]) add(q.area); }); Object.keys(P).forEach(a=>add(wmOf(a))); if(P.shipdeck) add('cove');
  for(let i=0;i<3;i++){ if(P.cove) add('swamp'); if(P.swamp||P.beach) add('trail'); if(P.den) add('deepwoods'); if(P.deepwoods) add('forest'); if(P.forest) add('mountain'); } }
{ const a=applySave; applySave=function(o){ const r=a.apply(this,arguments); wmWas=null; wmOldSave(); if(filmsIn()>=10&&!G.gear.lightbox) G.gear.lightbox=1; return r; }; }

/* ---------- opening it ---------- */
TAB_OPEN.Map=()=>!openingOn()&&!endingOn();          /* (no map in the opening or the ending) */
let WM=null; const IMG_WM={};
const WM_MIN=15;
const wmImg=k=>IMG_WM[k]||(IMG_WM[k]=fetchImg('assets/menus/world_map'+(k?'_'+k:'')+'.webp')), wmLoaded=()=>['','parts','paper','water'].every(k=>imgOk(wmImg(k)));
const wmLight=()=>{ const im=IMG_WM._light||(IMG_WM._light=fetchImg('assets/sprites/calm_light.webp')); return imgOk(im)?im:null; };
function openMap(){ if(openingOn()||endingOn()){ sfxAt('cant_do_that'); return; } if(G.cast||typeof WORLD_MAP==='undefined'||!wmPlaces().length) return; const from=G.scene==='sys'?'sys':'world', L=wmLore(), here=wmOf(G.area);
  wmLoaded(); bramblesImg(); if(wmKnows('ship')) farShip();
  WM={from,t:0,sel:here&&wmKnows(here)?here:'garden',here,lv:{},cv:null,k:Object.fromEntries(wmPlaces().map(a=>[a,L.drawn[a]?1:0]))}; wmPlaces().filter(a=>!L.drawn[a]).forEach((a,i)=>{ WM.k[a]=-i*0.35-0.25; });
  padVec={x:0,y:0}; padId=null; btnHeld=btnBHeld=false; G.scene='map'; if(!(sfxAt('map_open')>0)) paperSound(); }
function mapClose(){ const f=WM&&WM.from; if(WM&&WM.cv) WM.cv.width=WM.cv.height=0; if(WM&&WM.tmp) WM.tmp.width=WM.tmp.height=0; WM=null; for(const k in IMG_WM) delete IMG_WM[k]; G.scene=f==='sys'&&sys?'sys':'world'; sfxAt('map_close'); }
/* the paper, and the window beside or under it */
function wmLay(){ const F=SYSW_WIDE; if(WIDE){ const w=Math.min(618,F.w-216), h=w*0.75; return {map:{x:F.x,y:8+(464-h)/2,w,h},info:{x:F.x+w+8,y:8,w:F.w-w-8,h:464}}; }
  const h=Math.round(F.w*0.75); return {map:{x:F.x,y:8,w:F.w,h},info:{x:F.x,y:8+h+6,w:F.w,h:464-h-6}}; }
const wmPt=(R,x,y)=>[R.x+x*R.w/1152,R.y+y*R.h/864], wmBack=R=>WIDE?{x:R.x+R.w/2-56,y:R.y+R.h-42,w:112,h:32}:{x:R.x+R.w-88-9,y:R.y+R.h-36,w:88,h:29};
/* the button that goes there, over Close (beside it on a tall screen); and the window that asks, over the map */
const wmGoBtn=R=>WIDE?{x:R.x+12,y:R.y+R.h-92,w:R.w-24,h:42}:{x:R.x+9,y:R.y+R.h-36,w:R.w-88-25,h:29};
const wmAskBox=R=>{ const w=Math.min(R.w-20,WIDE?330:280), h=WIDE?146:124; return {x:R.x+(R.w-w)/2,y:R.y+(R.h-h)/2,w,h}; }, wmAskRow=(Q,i)=>{ const w=(Q.w-42)/2, h=WIDE?38:32; return {x:Q.x+14+i*(w+14),y:Q.y+Q.h-h-13,w,h}; };
/* ---------- going there ---------- */
/* the shortest way there by the ways she knows: the places on it, hers first (null: no way) */
function wmWay(a,z){ const P={[a]:null}, L=[a]; while(L.length){ const p=L.shift(); if(p===z) break; for(const [u,v] of WM_LINKS){ const n=u===p?v:v===p?u:null; if(n&&P[n]===undefined&&wmKnows(n)&&!gateShut(n)){ P[n]=p; L.push(n); } } }
  if(P[z]===undefined) return null; const W=[z]; while(P[W[0]]) W.unshift(P[W[0]]); return W; }
const wmInRoom=()=>G.indoors||G.area!==WM.here;                 /* (in the house, a shop or a dungeon there) */
function wmTrip(to){ const W=WM.here&&WM.here!=='ship'&&to!=='ship'?wmWay(WM.here,to):null; return W?{to,W,min:WM_MIN*Math.max(1,W.length-1),here:to===WM.here}:null; }
/* why she can't, or null */
function mapBar(to){ if(withoutKait()) return WKW.noHome; if(!G.indoors&&dungCall('noHome')===true) return WMAPW.dungeon; if(to==='ship'||WM.here==='ship') return WMAPW.ship;
  if(G.suit||G.poolSeq||beachSuit()) return WMAPW.suit; if(G.cast||WELL.night||openingOn()||endingOn()) return WMAPW.now; const t=wmTrip(to); if(!t) return WMAPW.brambles; return G.clock+t.min>=DAY_END?WMAPW.late:null; }
function mapAsk(to){ if(!WM||!wmKnows(to)) return; const no=mapBar(to); if(no){ WM.no={t:no,at:WM.t}; sfxAt('cant_do_that'); return; } WM.ask={...wmTrip(to),i:0}; sfxAt('menu_confirm'); }
/* off she goes: TRAVEL_FROM is the way she comes in by (goTo, 17-places.js) */
function mapGo(t){ const out=t.here&&wmInRoom(), last=t.W[t.W.length-2]||WM_LINKS.flatMap(([u,v])=>u===t.to?[v]:v===t.to?[u]:[]).find(wmKnows)||null; mapClose(); sys=null; G.scene='world'; G.cast=null; if(typeof OP!=='undefined'){ OP.cam=null; OP.z=OP.zTo=1; } passTime(t.min); if(G.scene!=='world') return;
  const said=()=>{ if(!out) say(WMAPW.went(WMAPW.mins(t.min))); };
  if(t.to==='garden'){ placeImg('garden'); if(G.area!=='garden') dungCall('leave','garden'); travel(()=>{ const was=G.area; G.area='garden'; G.swim=false; leaveHouse(); exitArmed=false; placeRelease(was); said(); },out); return; }
  if(!out) TRAVEL_FROM=last; goTo(t.to); setTimeout(said,900); }
function mapPick(a){ if(a&&a!==WM.sel){ WM.sel=a; sfxAt('menu_move'); } }
/* opened from the menu, it's one of its tabs: L and R (Q and E) go on to the next one's page as they do between the others (the user, Dec 30: one could tab to it, then no further) */
const mapFromMenu=()=>!!(WM&&WM.from==='sys'&&typeof sys!=='undefined'&&sys&&sysTab()==='Map');
function mapTab(d){ if(!mapFromMenu()||WM.ask) return; const deep=WM.deep; mapClose(); sysSetTab(sys.tab+d); if(deep) sysOpenTab(); else sys.focus='tabs'; }
function mapKey(k){ if(!WM) return; if(WM.ask){ if(isBack(k)||k==='n'||k==='m'){ WM.ask=null; sfxAt('menu_cancel'); } else if(isOk(k)||k==='e'){ const a=WM.ask; WM.ask=null; if(a.i){ sfxAt('menu_cancel'); return; } mapGo(a); } else if(isUp(k)||isDown(k)||isLeft(k)||isRight(k)){ WM.ask.i=1-WM.ask.i; sfxAt('menu_move'); } return; }
  if((k==='q'||k==='e')&&mapFromMenu()){ mapTab(k==='q'?-1:1); return; }
  if(isBack(k)||k==='n'||k==='m'){ mapClose(); return; } if(isOk(k)||k==='e'){ mapAsk(WM.sel); return; }
  const d=isLeft(k)?[-1,0]:isRight(k)?[1,0]:isUp(k)?[0,-1]:isDown(k)?[0,1]:null; if(!d) return; WM.cur=null; const [x,y]=WM_AT[WM.sel]; let best=null, bs=1e9;
  for(const a of wmPlaces()){ if(a===WM.sel) continue; const u=WM_AT[a][0]-x, v=WM_AT[a][1]-y, f=u*d[0]+v*d[1], s=Math.abs(u*d[1])+Math.abs(v*d[0]); if(f<=8||s>f*2.4) continue; const q=f+s*1.5; if(q<bs){ bs=q; best=a; } }
  mapPick(best); }
function mapTouch(x,y){ if(!WM) return; const L=wmLay(); if(WM.ask){ const Q=wmAskBox(L.map), i=[0,1].find(i=>inRect(wmAskRow(Q,i),x,y)); if(i!=null){ WM.ask.i=i; mapKey('enter'); } else if(!inRect(Q,x,y)) mapKey('escape'); return; }
  if(inRect(wmGoBtn(L.info),x,y)){ mapAsk(WM.sel); return; } if(inRect(wmBack(L.info),x,y)||!inRect(L.map,x,y)&&!inRect(L.info,x,y)){ mapClose(); return; } if(!inRect(L.map,x,y)) return;
  let best=null, bs=1e9; for(const a of wmPlaces()){ const p=WM_AT[a], u=wmPt(L.map,p[0],p[1]), v=wmPt(L.map,p[2],p[3]), q=Math.min(Math.hypot(u[0]-x,u[1]-y),Math.hypot(v[0]-x,v[1]-y)); if(q<bs){ bs=q; best=a; } } if(bs<(WIDE?90:60)){ WM.cur=null; mapPick(best); } }

/* The left stick moves a cursor freely over the paper, as on the Heartwood (the user, Dec 31): the place it's nearest, within WM_SNAP, is picked; it's
   shown while it's in use and gone once the D-pad, a key or a tap picks. WM.cur {x, y (px of the page), t}. */
const WM_CSPEED=0.3, WM_SNAP=46, WM_CSHOW=3000;
function wmStick(sx,sy,amp,dt){ const R=wmLay().map; if(!WM.cur){ const [x,y]=wmPt(R,WM_AT[WM.sel][0],WM_AT[WM.sel][1]); WM.cur={x,y,t:0}; }
  const C=WM.cur, n=Math.hypot(sx,sy)||1; C.x=clamp(C.x+sx/n*amp*WM_CSPEED*dt,R.x+3,R.x+R.w-3); C.y=clamp(C.y+sy/n*amp*WM_CSPEED*dt,R.y+3,R.y+R.h-3); C.t=WM.t;
  let best=null, bd=WM_SNAP; for(const a of wmPlaces()){ const [x,y]=wmPt(R,WM_AT[a][0],WM_AT[a][1]), d=Math.hypot(x-C.x,y-C.y); if(d<bd){ bd=d; best=a; } } mapPick(best); }
function drawWmCursor(){ const C=WM.cur; if(!C) return; const age=WM.t-C.t; if(age>WM_CSHOW){ WM.cur=null; return; } const a=Math.min(1,(WM_CSHOW-age)/500), r=8+Math.sin(WM.t/170)*0.8;
  b.save(); b.globalAlpha=a; for(const [c,w] of [['rgba(60,34,10,.75)',4],['#fff3c4',2]]){ b.strokeStyle=c; b.lineWidth=w; b.beginPath(); b.arc(C.x,C.y,r,0,TAU); b.stroke(); b.beginPath(); for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){ b.moveTo(C.x+u*(r+1),C.y+v*(r+1)); b.lineTo(C.x+u*(r+5),C.y+v*(r+5)); } b.stroke(); } b.restore(); }

/* ---------- drawing it ---------- */
/* a place's piece of the painting onto c (W px across), k: how far it has soaked in from its pin */
function wmPiece(c,a,W,k){ const i=WORLD_MAP.areas.indexOf(a); if(i<0||k<=0) return; const H=W*0.75, B0=WORLD_MAP.box[a], p=0.03, x0=Math.max(0,B0[0]-p), y0=Math.max(0,B0[1]-p), x1=Math.min(1,B0[2]+p), y1=Math.min(1,B0[3]+p), w=Math.ceil((x1-x0)*W), h=Math.ceil((y1-y0)*H);
  const t=WM.tmp||(WM.tmp=document.createElement('canvas')); t.width=w; t.height=h; const g=t.getContext('2d'), P=wmImg(''), Q=wmImg('parts'), [qw,qh]=WORLD_MAP.part, u=i%WORLD_MAP.per*qw, v=Math.floor(i/WORLD_MAP.per)*qh; g.imageSmoothingQuality='high';
  g.drawImage(P,x0*WORLD_MAP.w,y0*WORLD_MAP.h,(x1-x0)*WORLD_MAP.w,(y1-y0)*WORLD_MAP.h,0,0,w,h); g.globalCompositeOperation='destination-in'; g.drawImage(Q,u+x0*qw,v+y0*qh,(x1-x0)*qw,(y1-y0)*qh,0,0,w,h);
  if(k<1){ const px1=WM_AT[a][0]/1152*W-x0*W, py=WM_AT[a][1]/864*H-y0*H, R=Math.max(1,Math.hypot(Math.max(px1,w-px1),Math.max(py,h-py))*k*1.35), G0=g.createRadialGradient(px1,py,0,px1,py,R); G0.addColorStop(0,'#000'); G0.addColorStop(0.62,'#000'); G0.addColorStop(0.82,'rgba(0,0,0,.45)'); G0.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=G0; g.fillRect(0,0,w,h); }
  c.drawImage(t,Math.round(x0*W),Math.round(y0*H)); }
/* all that's painted so far, made once and again only while something's soaking in */
function wmMade(W){ const S=WM; W=Math.min(1600,Math.round(W)); if(!S.cv) S.cv=document.createElement('canvas'); const settled=Object.values(S.k).every(k=>k>=1); if(S.made===W&&S.done&&settled) return S.cv;
  if(S.cv.width!==W){ S.cv.width=W; S.cv.height=Math.round(W*0.75); } const c=S.cv.getContext('2d'); c.imageSmoothingQuality='high'; c.drawImage(wmImg('paper'),0,0,W,S.cv.height);
  for(const a of wmPlaces()) wmPiece(c,a,W,Math.min(1,S.k[a]==null?1:S.k[a])); S.made=W; S.done=settled; return S.cv; }
/* a pencil line from a place she knows toward one she doesn't */
function wmWays(R,s){ const seen={}; for(const [p,q] of WM_LINKS){ const A=wmKnows(p), Z=wmKnows(q); if(A===Z) continue; const a=A?p:q, z=A?q:p, u=WM_AT[a], v=WM_AT[z]; if(seen[z]||WM.k[a]<1) continue; seen[z]=1;
    const at=t=>{ const x=u[0]+(v[0]-u[0])*t, y=u[1]+(v[1]-u[1])*t, n=Math.sin(t*Math.PI)*22; return wmPt(R,x-(v[1]-u[1])/300*n,y+(v[0]-u[0])/300*n); }, shut=gateShut(z);
    b.save(); b.strokeStyle='rgba(92,70,48,.62)'; b.lineWidth=1.5*s; b.lineCap='round'; b.setLineDash([4.5*s,4.5*s]); b.beginPath(); for(let i=0;i<=10;i++){ const [x,y]=at(0.46+i*0.034); i?b.lineTo(x,y):b.moveTo(x,y); } b.stroke(); b.restore();
    const [x,y]=at(0.9), im=shut&&bramblesImg(); if(im){ const [bx,by,bw,bh]=BRAMBLES.tangle, w=30*s; b.globalAlpha=0.9; b.drawImage(im,bx,by,bw,bh,x-w/2,y-w*bh/bw/2,w,w*bh/bw); b.globalAlpha=1; } else WM.q.push([x,y]); } }
const wmLevel=a0=>{ let a=a0; if(WM.lv[a]!=null) return WM.lv[a]; const was=G.area, ind=G.indoors; let n=0; try{ if(a==='ship') a='shipdeck'; G.area=a; G.indoors=false; n=a==='garden'||ROAM_MAX[a]?pestsLevel():0; }catch(e){} finally{ G.area=was; G.indoors=ind; } return WM.lv[a0]=n||0; };
const wmInside=a=>Object.keys(wmLore().places).filter(k=>k!==a&&k!=='shipdeck'&&!WM_AT[k]&&PLACES[k]&&wmOf(k)===a&&k!=='garden');
/* how many chests are left in a place, and in what's inside it that she's been into; and whether there's anything else */
const wmChests=a=>{ const L=a==='ship'?['shipdeck'].concat(wmInside(a)):[a].concat(wmInside(a)); return CHESTS.filter(q=>L.includes(q.area)&&!chestOpen(q.id)).length; };
const wmShut=k=>CHESTS.filter(q=>q.area===(k==='ship'?'shipdeck':k)&&!chestOpen(q.id)).length, wmHas=k=>CHESTS.some(q=>q.area===(k==='ship'?'shipdeck':k));      /* (in one place alone: how many still shut, and whether it ever had any) */
const wmSecret=a=>(WM_SECRETS[a]||[]).some(f=>{ try{ return !f(); }catch(e){ return false; } })||!!DUNG_KEYS.find(k=>WM_DUNG[dungOf(k)]===a&&k!=='shipdeck'&&wmKnows(k)&&false);
/* what the window says of a place, a heading to each kind: [heading, [[words, colour]...]] */
function wmSections(a){ const n=wmLevel(a), I=wmInside(a), C=WIN_TXT, H=WMAPW.head, S=[], todo=[], shut=[], left=[];
  WM_NOTES.forEach(f=>{ let t=null; try{ t=f(a); }catch(e){} if(t) todo.push([t,C.good]); });
  WM_LINKS.forEach(([p,q])=>{ const z=p===a?q:q===a?p:null; if(z&&!wmKnows(z)&&gateShut(z)&&WMAPW.way[z]) shut.push([WMAPW.bram+WMAPW.way[z]+".",C.note]); });
  const lit=!!G.gear.lightbox, In=I.map(k=>[wmName(k),C.body,lit&&wmHas(k)?wmShut(k):null]); if(a==='garden') In.unshift([WMAPW.home,C.body,null]);
  if(lit&&(WM_SECRETS[a]||CHESTS.some(q=>wmOf(q.area)===a))){ if(wmSecret(a)) left.push([WMAPW.more,C.gold]); else if(!wmChests(a)&&!CHESTS.some(q=>wmOf(q.area)===a&&q.area!==a&&!wmLore().places[q.area])) left.push([WMAPW.all,C.good]); }
  if(todo.length) S.push([H.todo,todo]); if(n) S.push([H.pests,[[WMAPW.pests(n),C.body]]]); if(In.length) S.push([H.inside,WIDE||In.some(r=>r[2]!=null)?In:[[In.map(r=>r[0]).join(" · "),C.body]]]); if(left.length) S.push([H.left,left]); if(shut.length) S.push([H.shut,shut]); return S; }

/* ---------- the sky's light, the weather and the water on it ---------- */
/* lamps and windows, px of the painting as it came (1152 x 864), by place: lit after dark once she knows it */
const WM_LAMPS={garden:[[625,555,9],[652,551,8]],town:[[330,488,9],[352,472,8],[412,470,9],[436,482,8],[322,512,8],[355,532,9],[428,515,9],[382,500,12]],square:[[222,478,9],[243,470,10],[276,466,8]],backlane:[[330,384,7],[368,357,7],[414,372,7]],
  mountain:[[690,277,8]],swamp:[[1042,480,9]],beach:[[738,731,9]],cove:[],den:[],bayside:[[112,540,8]],graveyard:[[222,378,7]]};
function wmSky(R,s,dt){ const h=G.clock/60, t=tintAt(h), w=wx(), N=clamp((t.a-0.12)/0.4,0,1), dark=1-daylight();
  b.save(); b.beginPath(); b.roundRect(R.x,R.y,R.w,R.h,4); b.clip();
  wmWater(R,s,dark);
  if(w.grey){ b.globalCompositeOperation='multiply'; b.globalAlpha=w.grey*(1-dark*0.5)*1.1; b.fillStyle='#8894aa'; b.fillRect(R.x,R.y,R.w,R.h); b.globalAlpha=1; b.globalCompositeOperation='source-over'; }
  if(t.a>0.01){ b.globalAlpha=Math.min(0.56,t.a*0.9); b.fillStyle='rgb('+t.rgb+')'; b.fillRect(R.x,R.y,R.w,R.h); b.globalAlpha=1; }
  if(N>0.15) for(const a in WM_LAMPS) if(wmKnows(a)&&WM.k[a]>=1) WM_LAMPS[a].forEach(([x,y,r],i)=>{ const [u,v]=wmPt(R,x,y), f=0.9+0.1*Math.sin(WM.t/370+i*2.1+x); lite(u,v,r*2.1*R.w/1152,'#ffb84a',0.55*N*f); lite(u,v,r*0.75*R.w/1152,'#fff0b8',0.9*N*f); });
  /* what falls */
  const S=WM.fall||(WM.fall=[]), kind=w.rain?'rain':w.snow?'snow':w.fog?'fog':null, n=w.rain?Math.round(70*w.rain):w.snow?80:w.fog?8:0; if(WM.fkind!==kind){ S.length=0; WM.fkind=kind; } while(S.length<n) S.push({x:Math.random(),y:Math.random(),v:rnd(0.75,1.2),p:rnd(0,TAU)}); S.length=n; const B=wxBits(), q=R.w/618;
  S.forEach(d=>{ if(kind==='rain'){ d.y+=dt*0.00085*d.v; d.x+=dt*0.00014*d.v; const l=17*q*d.v; b.globalAlpha=0.5; b.drawImage(B.streak,R.x+d.x*R.w,R.y+d.y*R.h-l,l*0.22+1.6*q,l); }
    else if(kind==='snow'){ d.y+=dt*0.00005*d.v; d.x+=Math.sin(WM.t/900+d.p)*dt*0.000012; const r=(1+1.3*(d.v-0.75))*1.5*q; b.globalAlpha=0.85; b.drawImage(B.flake,R.x+d.x*R.w-r,R.y+d.y*R.h-r,2*r,2*r); }
    else if(kind==='fog'){ d.x+=dt*0.000012*d.v; const f=R.w*0.42*d.v; b.globalAlpha=0.3*(1-dark*0.4)*(0.8+0.2*Math.sin(WM.t/2300+d.p)); b.drawImage(wxFogImg(),R.x+(d.x*1.5-0.25)*R.w-f/2,R.y+d.y*R.h-f*0.3,f,f*0.6); }
    if(d.y>1.03){ d.y=-0.03; d.x=Math.random()*1.05-0.05; } if(d.x>1.06) d.x=-0.05; }); b.globalAlpha=1;
  b.restore(); }
/* light running on the water, its lines sliding two ways, cut to the water she's painted in; and a glint here and there */
function wmWater(R,s,dark){ const W=Math.min(700,Math.round(R.w*SC*0.7)), H=Math.round(W*0.75), Q=wmImg('water'), T0=imgOk(Q)&&wmLight(); if(!T0) return; const mk=()=>{ const c=document.createElement('canvas'); c.width=W; c.height=H; return c; };
  const known=wmPlaces().filter(a=>WM.k[a]>=1).join(); if(!WM.wm||WM.wmOf!==known+W){ const c=WM.wm||mk(); c.width=W; c.height=H; const g=c.getContext('2d'), P=wmImg('parts'), [qw,qh]=WORLD_MAP.part; known.split(',').forEach(a=>{ const i=WORLD_MAP.areas.indexOf(a); if(i>=0) g.drawImage(P,i%WORLD_MAP.per*qw,Math.floor(i/WORLD_MAP.per)*qh,qw,qh,0,0,W,H); }); g.globalCompositeOperation='destination-in'; g.drawImage(Q,0,0,W,H); WM.wm=c; WM.wmOf=known+W; WM.wt=-1e9;
    WM.gl=[]; const D=g.getImageData(0,0,W,H).data; for(let i=0;i<4000&&WM.gl.length<26;i++){ const x=Math.random()*W|0, y=Math.random()*H|0; if(D[(y*W+x)*4+3]>230) WM.gl.push([x/W,y/H,rnd(0,TAU),rnd(1400,2900)]); } }
  if(WM.t-WM.wt>45){ WM.wt=WM.t; const c=WM.wv||(WM.wv=mk()); c.width=W; c.height=H; const g=c.getContext('2d'), u=W/618*150, v=u*0.62; g.imageSmoothingEnabled=true;
    for(const [vx,vy,a,ox] of [[0.0052,0.0016,0.9,0],[-0.0036,0.0024,0.6,0.43]]){ g.globalAlpha=a; const X=((WM.t*vx*W/618+ox*u)%u+u)%u, Y=((WM.t*vy*W/618)%v+v)%v; for(let y=Y-v;y<H;y+=v) for(let x=X-u;x<W;x+=u) g.drawImage(T0,0,0,256,256,x,y,u+0.5,v+0.5); }
    g.globalAlpha=1; g.globalCompositeOperation='destination-in'; g.drawImage(WM.wm,0,0); }
  b.globalCompositeOperation='lighter'; b.globalAlpha=0.5-0.22*dark; b.drawImage(WM.wv,R.x,R.y,R.w,R.h); b.globalAlpha=1; b.globalCompositeOperation='source-over';
  for(const [x,y,p,ms] of WM.gl){ const k=Math.sin(WM.t/ms*TAU+p); if(k>0.55) lite(R.x+x*R.w,R.y+y*R.h,(3.2+2.6*k)*s,dark>0.6?'#cfe0ff':'#ffffff',(k-0.55)*1.5); } }

function drawWMap(dt){ if(!WM){ drawWorld(); return; } const L=wmLay(), R=L.map, I=L.info, s=R.w/618*(WIDE?1:1.35), D=wmLore().drawn; WM.t+=dt; WM.q=[];
  if(!WIDE){ const g=b.createLinearGradient(0,BAND_TOP(),0,BAND_BOT()); g.addColorStop(0,'#141c4a'); g.addColorStop(1,'#070b22'); b.fillStyle=g; b.fillRect(0,BAND_TOP(),LW,BAND_BOT()-BAND_TOP()); }
  const ok=wmLoaded(); if(ok) for(const a in WM.k) if(WM.k[a]<1){ const was=WM.k[a]; WM.k[a]=Math.min(1,was+Math.min(dt,50)/1500); if(was<=0&&WM.k[a]>0){ sfxAt('map_drawn'); D[a]=1; } }
  /* the sheet of paper */
  b.save(); b.shadowColor='rgba(0,0,0,.55)'; b.shadowBlur=9*SC; b.shadowOffsetY=3*SC; b.fillStyle='#efe2c6'; b.beginPath(); b.roundRect(R.x,R.y,R.w,R.h,4); b.fill(); b.restore();
  if(ok){ b.save(); b.beginPath(); b.roundRect(R.x,R.y,R.w,R.h,4); b.clip(); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(wmMade(R.w*SC),R.x,R.y,R.w,R.h); wmWays(R,s);
    if(wmKnows('ship')){ const [x,y]=wmPt(R,WM_AT.ship[0],WM_AT.ship[1]); drawShipFar(b,x,y,0.34*R.w/1152*1.6,Math.min(1,Math.max(0,WM.k.ship)),0,0); } b.restore(); wmSky(R,s,Math.min(dt,50)); }
  b.strokeStyle='rgba(110,84,52,.8)'; b.lineWidth=1.4; b.beginPath(); b.roundRect(R.x,R.y,R.w,R.h,4); b.stroke();
  /* the names, on scraps of paper; the one picked, lit; her face where she is */
  const fs=wpx(WIDE?R.w>=520?12.5:13:11.5), tag=(a,on)=>{ const P=WM_AT[a], [x,y]=wmPt(R,P[2],a===WM.here&&P[3]<P[1]?P[1]+(WIDE?40:56):P[3]), n=wmName(a)      /* (her face stands above the pin) */, w=TW(n,fs,true)+(WIDE?14:12), h=WIDE?21:19, X=clamp(x-w/2,R.x+3,R.x+R.w-w-3), Y=clamp(y-h/2,R.y+3,R.y+R.h-h-3); return {a,n,x:X,y:Y,w,h,on}; };
  const tags=ok&&!WM.ask?[tag(WM.sel,true)]:[];      /* (only the one picked: the user) */
  if(ok){ const pulse=0.5+0.5*Math.sin(WM.t/300);
    for(const a of wmPlaces()){ if(WM.k[a]<=0.5) continue; const [x,y]=wmPt(R,WM_AT[a][0],WM_AT[a][1]), on=a===WM.sel, left=G.gear.lightbox&&a!==WM.here&&(wmChests(a)||wmSecret(a)); b.save();
      if(on){ b.strokeStyle='#fff6d8'; b.lineWidth=2.4*s; b.shadowColor='#ffb82a'; b.shadowBlur=(8+6*pulse)*SC; b.beginPath(); b.ellipse(x,y,(17+2*pulse)*s,(10+1.2*pulse)*s,0,0,TAU); b.stroke(); b.stroke(); }
      if(a!==WM.here){ b.fillStyle='rgba(60,38,18,.4)'; b.beginPath(); b.ellipse(x,y+1.6*s,4.6*s,2.6*s,0,0,TAU); b.fill(); b.fillStyle=left?'#ffc93a':'#c8402e'; b.strokeStyle='#fff4dc'; b.lineWidth=1.5*s; b.beginPath(); b.arc(x,y-1.5*s,4.4*s,0,TAU); b.fill(); b.stroke(); }
      b.restore(); }
    if(WM.here){ const [x,y]=wmPt(R,WM_AT[WM.here][0],WM_AT[WM.here][1]), r=(WIDE?15:14), by=y-r*1.75-Math.abs(Math.sin(WM.t/420))*3, who=withoutKait()?G.party[0]:'kaitlyn', im=portraitImg(who);
      b.save(); b.fillStyle='rgba(40,24,10,.4)'; b.beginPath(); b.ellipse(x,y,r*0.55,r*0.26,0,0,TAU); b.fill(); b.fillStyle='#fff4dc'; b.beginPath(); b.moveTo(x-r*0.62,by+r*0.75); b.lineTo(x,by+r*1.72); b.lineTo(x+r*0.62,by+r*0.75); b.fill(); b.beginPath(); b.arc(x,by,r+2,0,TAU); b.fill(); b.beginPath(); b.arc(x,by,r,0,TAU); b.fillStyle='#8cc48a'; b.fill(); b.clip();
      if(im&&(im.naturalWidth||im.width)){ const [ax,ay,aw,ah]=portBox(who,im), q=2*r/Math.min(aw,ah)*(who==='kaitlyn'?1.12:0.95); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(im,ax,ay,aw,ah,x-aw*q/2,by-r*(who==='kaitlyn'?1.0:0.95),aw*q,ah*q); } b.restore(); }
    for(const t of tags){ b.save(); b.shadowColor='rgba(40,24,10,.5)'; b.shadowBlur=3*SC; b.shadowOffsetY=1*SC; b.fillStyle=t.on?'#fff3c4':'rgba(250,240,216,.92)'; b.beginPath(); b.roundRect(t.x,t.y,t.w,t.h,3); b.fill(); b.shadowColor='transparent'; b.strokeStyle=t.on?'#c8861a':'rgba(120,90,54,.75)'; b.lineWidth=t.on?1.8:1; b.stroke(); b.restore(); } }
  if(ok&&!WM.ask) drawWmCursor();
  rpgWin(I,0.95); const Bk=wmBack(I), Go=wmGoBtn(I), no=mapBar(WM.sel); rpgWin(Bk,0.95); rpgWin(Go,0.95); if(!no&&!WM.ask){ b.strokeStyle='#f0b830'; b.lineWidth=2; b.beginPath(); b.roundRect(Go.x,Go.y,Go.w,Go.h,4); b.stroke(); }
  if(WM.ask){ b.fillStyle='rgba(8,10,30,.45)'; b.beginPath(); b.roundRect(R.x,R.y,R.w,R.h,4); b.fill(); const Q=wmAskBox(R); rpgWin(Q,0.98); [0,1].forEach(i=>{ const r=wmAskRow(Q,i); rpgWin(r,0.95); if(WM.ask.i===i) winCursor(r.x+3,r.y+3,r.w-6,r.h-6); }); }
  blit();
  for(const t of tags) T(t.n,t.x+t.w/2,t.y+t.h/2+(WIDE?4.8:5),fs,t.on?'#5a2e06':'#4a3420','center',true);
  for(const [x,y] of WM.q) if(!tags.some(t=>x>t.x-6&&x<t.x+t.w+6&&y>t.y-6&&y<t.y+t.h+6)) T("?",x,y+6*s,wpx(WIDE?19:14),'rgba(92,70,48,.85)','center',true);
  if(!ok) TDots("Loading",1+Math.floor(WM.t/400)%3,R.x+R.w/2,R.y+R.h/2,wpx(WIDE?17:14),'#6a5236',true);
  const m0=WIDE?13:11, w=I.w-m0*2, ns=wpx(WIDE?19:17), lh=WIDE?20:18, f1=wpx(WIDE?14.5:13), f2=wpx(WIDE?12.5:11.5), y0=I.y+(WIDE?34:25), N=wrapLines(wmName(WM.sel),ns,w).slice(0,2), at=WM.sel===WM.here, C=WIN_TXT;
  N.forEach((t,i)=>TS(t,I.x+m0,y0+i*(WIDE?24:23),ns,'#ffe08a','left',true));
  if(at){ if(WIDE) T(WMAPW.here,I.x+m0,y0+N.length*24-2,f2,'#ffffff','left'); else T(WMAPW.here,I.x+I.w-m0,y0,f2,'#ffffff','right'); }
  /* (rows: [words, colour, kind, chests]: a heading, a line, one carried on, or a gap; a gap is half a line) */
  const chestAt=(cx,cy,h)=>{ const p=shopCut('chest closed'); if(p){ const pw=p.width||p.naturalWidth, ph=p.height||p.naturalHeight, z=h*SC; m.imageSmoothingEnabled=true; m.imageSmoothingQuality='high'; m.drawImage(p,cx*SC,(cy-h*0.84)*SC,z*pw/ph,z); return h*pw/ph; } return 0; };
  let yn=y0+(N.length-1)*(WIDE?24:23)+(WIDE&&at?22:0); if(G.gear.lightbox&&wmHas(WM.sel)){ yn+=WIDE?25:20; const q=wmShut(WM.sel), cw=chestAt(I.x+m0,yn,WIDE?18:15); T(q?WMAPW.remain(q):WMAPW.noChests,I.x+m0+cw+6,yn,f1,q?C.gold:C.good,'left',true); }
  const y1=yn+(WIDE?at?24:30:22), rows=wmSections(WM.sel).flatMap(([hd,L],j)=>[...(j&&WIDE?[['',null,'gap']]:[]),[hd,null,'head'],...L.flatMap(([t,c,q])=>wrapLines(t,f1,w-12-(q!=null?TW(q?WMAPW.left(q):"✓",f2,true)+(WIDE?27:24):0)).map((ln,i)=>[ln,c,i?'more':'line',i?null:q]))]), vis=Math.max(1,Math.floor((Go.y-y1-8)/lh)+1);
  calRoll('wmap'+WM.sel,rows,vis,I.x+m0,y1,w,lh,(q,y)=>{ if(q[2]==='head') T(q[0].toUpperCase(),I.x+m0,y,f2,'#ffe08a','left',true); else if(q[2]!=='gap'){ if(q[2]==='line'&&WIDE) T("•",I.x+m0+1,y,f1,q[1],'left'); T(q[0],I.x+m0+12,y,f1,q[1],'left'); if(q[3]!=null){ const t=q[3]?WMAPW.left(q[3]):"✓", x=I.x+m0+w-TW(t,f2,true); T(t,x,y,f2,q[3]?C.gold:C.good,'left',true); chestAt(x-(WIDE?21:18),y,WIDE?15:13); } } });
  const trip=wmTrip(WM.sel), out=trip&&trip.here&&wmInRoom(), why=WM.no&&WM.t-WM.no.at<2600?WM.no.t:null, gt=why?why:!trip?WMAPW.go:(trip.here?out?WMAPW.goOut:WMAPW.goHere(trip.to==='garden'):WMAPW.go)+" · "+WMAPW.mins(trip.min);
  if(why){ const L=wrapLines(gt,f2,Go.w-14).slice(0,2); L.forEach((t,i)=>T(t,Go.x+Go.w/2,Go.y+Go.h/2+4+(i-(L.length-1)/2)*(WIDE?16:13),f2,'#ffb0a0','center',true)); }
  else if(WIDE&&trip&&TW(gt,wpx(15),true)>Go.w-14) gt.split(" · ").forEach((t,i)=>TS(t,Go.x+Go.w/2,Go.y+Go.h/2+(i?16:-2),wpx(i?12.5:14),no?'#9aa6d8':'#ffffff','center',true));      /* (long: its minutes under it) */
  else TSfit(gt,Go.x+Go.w/2,Go.y+Go.h/2+(WIDE?6:5),Go.w-14,wpx(WIDE?15:13),no?'#9aa6d8':'#ffffff','center',true);
  TS(WMAPW.close,Bk.x+Bk.w/2,Bk.y+Bk.h/2+(WIDE?6:5),wpx(WIDE?15:13),'#f4f6ff','center',true);
  if(WM.ask){ const Q=wmAskBox(R), a=WM.ask, o=a.here&&wmInRoom(); TSfit(a.here?o?WMAPW.askOut:WMAPW.askHere(a.to==='garden'):WMAPW.ask(wmName(a.to)),Q.x+Q.w/2,Q.y+(WIDE?38:32),Q.w-20,wpx(WIDE?18:16),'#f4f6ff','center',true); T(WMAPW.takes(WMAPW.mins(a.min)),Q.x+Q.w/2,Q.y+(WIDE?66:55),wpx(WIDE?14:12.5),'#ffe08a','center');
    [WMAPW.yes,WMAPW.no].forEach((t,i)=>{ const r=wmAskRow(Q,i); TS(t,r.x+r.w/2,r.y+r.h/2+6,wpx(WIDE?16:14),'#f4f6ff','center',true); }); } }

/* ---------- trying it ---------- */
function mapTest(what='all'){ if(!ALL_TEST&&!PARTY_TEST) return "Open the game with ?alltest first."; const L=wmLore(), S={start:['garden'],chapter:['garden','town','square','graveyard','trail','beach'],none:[]}; L.drawn={}; L.places={}; wmWas=null;
  (S[what]||Object.keys(WM_AT).filter(a=>a!=='ship').concat(Object.keys(WM_IN),['shipdeck','gundeck','wellbottom','catstair','rootfall','seacave','grotto','emptyhouse'])).forEach(a=>L.places[a]=1); L.places.garden=1; WM=null; if(G.scene==='map') G.scene='world'; openMap(); return "N opens it again."; }
{ const q=/[?&]map(?:=(\w+))?(?:&|$)/.exec(location.search); if(q&&(ALL_TEST||PARTY_TEST)){ const iv=setInterval(()=>{ try{ if(typeof G!=='undefined'&&G&&G.scene==='world'&&!B&&!story&&assetsReady>=5&&areaReady()&&!openingOn()){ clearInterval(iv); mapTest(q[1]||'all'); } }catch(e){} },400); } }
