/* ================================================================
   THE WIDE SCREEN'S OWN LAYOUTS (the user's picks from mockups, Dec 16, 2026)
   On a wide screen (WIDE) the pause menu's main screen is five tall cards, staggered like the party in a
   fight, over a strip with where and when she is (drawHomeCards, drawHomeCardWords); the calendar has a
   screen of its own (scene 'calendar': a controller's Options on the map, C, or the strip); and a shop is a
   shelf of pictures with the one picked beside it (drawShelf). A tall screen keeps its own (10-menu-pause.js,
   09-menu-shop.js). Coordinates are the column's, its middle at 180 (41-wide.js).
   ================================================================ */
/* words here are given by how tall they are in the screen's px with Text size at Larger, a little smaller at the
   others (wpx: the size T wants for that, fontPx undone) */
const WT_SIZE={larger:1,large:0.93,normal:0.86}, WPX={};
function wpx(l){
  const key=l+TEXT_SIZE; if(WPX[key]) return WPX[key];
  const want=l*SC*(WT_SIZE[TEXT_SIZE]||1); if(want>=TEXT_TOP) return WPX[key]=want;
  let s=want; while(s>6&&fontPx(s)>want) s-=0.5;
  return WPX[key]=s;
}
const WS=(t,x,y,l,col,al,bold)=>TS(t,x,y,wpx(l),col,al,bold);
/* fitted into w: smaller, down to lo of its size, then cut short */
function WSfit(t,x,y,w,l,col,al,bold,lo=0.7){
  let q=l; while(q>l*lo&&TW(t,wpx(q),bold)>w) q-=0.5;
  const [u,s]=fitText(String(t),w,wpx(q),bold,1); TS(u,x,y,s,col,al,bold);
}
const wideLines=(t,l,w)=>wrapLines(t,wpx(l),w);

/* ---------- a portrait filling a box ----------
   From its painted part (an animal's square is mostly see-through: portBox, measured once), standing on the box's
   foot, on its own colour (PORT_COL: top, foot). PORT_Z: how much bigger in a tall card, its sides cut. */
const PORT_COL={tex:['#b8c88a','#2e3a1c'],ivy:['#e8b0c0','#4a1c34'],kaitlyn:['#a8d8a0','#1c4028'],tiny:['#f0d890','#5a4014'],tituba:['#c0b0f0','#2a1c58']},
  PORT_Z={tex:1.4,ivy:1.75,tiny:1.5,tituba:1.12}, PORT_BOX={};
function portBox(id,im){
  const key=id+':'+(im.src||'')+im.width; if(PORT_BOX[key]) return PORT_BOX[key];
  const w=im.naturalWidth||im.width, h=im.naturalHeight||im.height, c=document.createElement('canvas'); c.width=w; c.height=h;
  const g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(im,0,0);
  let x0=w,y0=h,x1=0,y1=0;
  try{ const d=g.getImageData(0,0,w,h).data;
    for(let y=0;y<h;y+=2) for(let x=0;x<w;x+=2) if(d[(y*w+x)*4+3]>40){ if(x<x0) x0=x; if(x>x1) x1=x; if(y<y0) y0=y; if(y>y1) y1=y; } }catch(e){}
  return PORT_BOX[key]=x1>x0?[x0,y0,x1-x0+1,y1-y0+1]:[0,0,w,h];
}
function portFill(id,x,y,w,h,{z=1,cover=id==='kaitlyn'||!PORT_COL[id],top=false,r=5}={}){
  const C=PORT_COL[id]||['#c8b8e8','#3a2a58'], im=portraitImg(id);
  b.save(); b.beginPath(); b.roundRect(x,y,w,h,r); b.clip();
  const g=b.createLinearGradient(0,y,0,y+h); g.addColorStop(0,C[0]); g.addColorStop(1,C[1]); b.fillStyle=g; b.fillRect(x,y,w,h);
  if(im){ const [bx,by,bw,bh]=portBox(id,im), s=(cover?Math.max(w/bw,h/bh):Math.min(w/bw,h*0.97/bh))*z;
    b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high';
    b.drawImage(im,bx,by,bw,bh,x+w/2-bw*s/2,top?y+2:y+h-bh*s,bw*s,bh*s); }
  b.restore();
  b.strokeStyle='rgba(230,234,246,.8)'; b.lineWidth=1.3; b.beginPath(); b.roundRect(x,y,w,h,r); b.stroke();
}

/* ---------- the main screen's cards ---------- */
const CARD={gap:6,foot:54,drop:20,port:190};
function homeCard(i){ const P=SYSW.page, w=(P.w-CARD.gap*(PARTY_MAX-1))/PARTY_MAX;
  return {x:P.x+i*(w+CARD.gap),y:P.y+(i%2?CARD.drop:0),w,h:P.h-CARD.foot-8-CARD.drop}; }
const homeStrip=()=>{ const P=SYSW.page; return {x:P.x,y:P.y+P.h-CARD.foot,w:P.w,h:CARD.foot}; };
function homeCardAt(x,y){ for(let i=0;i<PARTY_MAX;i++) if(homeRows()[i]&&inRect(homeCard(i),x,y)) return i; return -1; }
const stripSky=F=>F.x+F.w*0.36;                 /* (where the day's weather stands on the strip) */
function drawHomeCards(){
  homeRows().forEach((id,i)=>{ const C=homeCard(i);
    if(!id){ b.save(); b.fillStyle='rgba(10,15,42,.35)'; b.strokeStyle='rgba(200,212,255,.3)'; b.lineWidth=1.2; b.setLineDash([5,5]);
      b.beginPath(); b.roundRect(C.x+1,C.y+1,C.w-2,C.h-2,6); b.fill(); b.stroke(); b.restore(); return; }
    const M=member(id), away=!G.party.includes(id),
      lit=sys.focus==='who'?whoId()===id:sys.focus==='sing'&&(singAll(sys.sing.skill)?!isHurt(id):singTarget()===id);
    if(lit){ b.save(); b.shadowColor='rgba(255,214,110,.9)'; b.shadowBlur=14*SC; b.fillStyle='#ffe08a'; b.beginPath(); b.roundRect(C.x,C.y,C.w,C.h,6); b.fill(); b.restore(); }
    rpgWin(C,lit?1:0.95);
    if(lit){ b.strokeStyle='#ffe08a'; b.lineWidth=2.4; b.beginPath(); b.roundRect(C.x+1,C.y+1,C.w-2,C.h-2,6); b.stroke(); }
    portFill(id,C.x+7,C.y+7,C.w-14,CARD.port,{z:PORT_Z[id]||1});
    if(away){ b.fillStyle=isHurt(id)?'rgba(60,10,20,.5)':'rgba(10,15,42,.45)'; b.beginPath(); b.roundRect(C.x+7,C.y+7,C.w-14,CARD.port,5); b.fill(); }
    gauge(C.x+12,C.y+303,C.w-24,4,shownHp(id),M.maxhp,'#e8504a','#ffa8a0');
    gauge(C.x+12,C.y+335,C.w-24,4,M.mp,memberMaxMp(id),'#4aa8f0','#b0e0ff'); });
  const F=homeStrip(), my=F.y+F.h/2, fest=festNow();
  rpgWin(F); seasonBadge(b,season(),F.x+29,my,16);
  if(fest) festFlag(b,stripSky(F),my,9,fest.icon); else weatherIcon(b,wxKey(),stripSky(F),my,10,false);
}
function drawHomeCardWords(){
  homeRows().forEach((id,i)=>{ if(!id) return;
    const C=homeCard(i), M=member(id), cx=C.x+C.w/2, away=!G.party.includes(id), inner=C.w-24;
    WSfit(PARTY_INFO[id].name,cx,C.y+224,C.w-12,20,away?'#aab6e8':'#f4f6ff','center',true);
    WSfit(MEMBER_CLASS[id]||"",cx,C.y+243,C.w-12,13,'#ffe08a','center',false,0.6);
    if(away) WS(isHurt(id)?"hurt "+(G.allies[id].hurtUntil-G.day)+"d":"at home",cx,C.y+267,15,isHurt(id)?'#ffb0a8':'#aab6e8','center');
    else WS("Lv."+M.lv,cx,C.y+268,17,'#f4f6ff','center',true);
    [["HP",shownHp(id)+"/"+M.maxhp,C.y+298,'#ffb0a8'],["MP",M.mp+"/"+memberMaxMp(id),C.y+330,'#a8d8ff']].forEach(([lab,v,y,col])=>{
      WS(lab,C.x+12,y,12,col,'left',true); WSfit(v,C.x+C.w-12,y,inner-TW(lab,wpx(12),true)-5,15,'#f4f6ff','right'); });
    WSfit("Next "+Math.max(0,M.next-M.xp),cx,C.y+358,inner,11.5,'#9aa6d8','center');
    const f=sys.sing&&sys.sing.fx[id], ago=f?Date.now()-f.t:1e9;
    if(ago<SING_SHOW_MS){ m.save(); m.globalAlpha=Math.min(1,(SING_SHOW_MS-ago)/400);      /* what the song gave back, floating up */
      TO("+"+(f.to-f.from),cx,C.y+120-Math.min(1,ago/700)*34,wpx(24),'#b8f0a0','center',true); m.restore(); } });
  const F=homeStrip(), my=F.y+F.h/2, x0=F.x+54, sx=stripSky(F), fest=festNow(), room=F.x+F.w-12-(sx+17);
  WSfit(placeName(),x0,my-3,sx-18-x0,18,'#f4f6ff','left',true);
  WSfit(weekday()+", "+SEASON_NAME[season()]+" "+dayOfSeason(),x0,my+16,sx-18-x0,13,'#c8d4ff','left');
  const sky=fest?fest.name:wx().name+(songday()?" · songs +"+Math.round((SONGDAY_MUL-1)*100)+"%":"");
  WSfit(sky,sx+17,my+5,room*0.46,14,'#c8d4ff','left');
  /* at the right: what just happened, what to do, or the calendar's button */
  const t=sysTab(), sg=sys.sing&&sys.focus==='sing'?sys.sing.skill:null, who=sys.focus==='who', big=G.msgT>0||!!sg||who;
  const hint=G.msgT>0?G.msg
    :sg?(singAll(sg)?HT("Tap to sing "+sg.name+" for everyone",sg.name+" for everyone · J: sing · H: back"):HT("Tap who to sing "+sg.name+" for",sg.name+": for whom? J: sing · H: back"))
    :who?HT("Tap whose "+t+" to see","Whose "+t+"? J: pick · H: back")
    :padOn()?PADCH.opt+" calendar":IS_TOUCH?"Tap here: calendar":"C: calendar";
  wideHint(hint,F.x+F.w-12,my,big?room-Math.min(TW(sky,wpx(14)),room*0.46)-14:room*0.5,big?'#ffe08a':'#aab6e8');
}
/* words at the right of a strip, on two lines if one won't hold them */
function wideHint(t,x,my,w,col){
  const L=TW(t,wpx(13))<=w?[t]:wideLines(t,13,w).slice(0,2);
  L.forEach((ln,i)=>WSfit(ln,x,my+5+(i-(L.length-1)/2)*17,w,13,col,'right'));
}

/* ---------- the calendar ----------
   This season's ten days, each with its weather, festival, songs and requests due, and what's coming up below.
   Back goes to where it was opened from (calFrom). */
let calFrom='world';
function openCalendar(){
  if(!WIDE||G.cast) return;
  calFrom=G.scene==='sys'?'sys':'world'; padVec={x:0,y:0}; padId=null; btnHeld=btnBHeld=false; G.scene='calendar';
}
function calendarClose(){ G.scene=calFrom==='sys'&&sys?'sys':'world'; }
function calendarKey(k){ if(isBack(k)||isOk(k)||k==='c'||k==='m') calendarClose(); }
const CALW={top:62,h:142,gap:6,low:360};
const calBox=()=>({x:SYSW_WIDE.x,y:8,w:SYSW_WIDE.w,h:464});
function calDay(d){ const P=calBox(), w=(P.w-28-CALW.gap*4)/5;
  return {x:P.x+14+(d%5)*(w+CALW.gap),y:P.y+CALW.top+Math.floor(d/5)*(CALW.h+CALW.gap),w,h:CALW.h}; }
/* what's on a day: its line, and perhaps a second (a request comes down the morning of its until) */
function calNotes(day){
  const F=festOf(day), due=reqState().list.filter(r=>r.until-1===day).length, L=[F?F.name:WX_KINDS[wxOf(day)].name];
  if(weekdayOf(day)==='Songday') L.push("songs +"+Math.round((SONGDAY_MUL-1)*100)+"%");
  else if(due) L.push(due>1?due+" requests due":"request due");
  return L;
}
const inDays=n=>n===1?"tomorrow":"in "+n+" days";
function calComing(){
  const L=[]; let f=0;
  for(let d=G.day;d<=G.day+DAYS_PER_SEASON&&!f;d++) if(festOf(d)&&(d>G.day||G.clock<FEST_CLOSE)) f=d;
  if(f){ const F=festOf(f); L.push(["The "+F.name+" is "+(f===G.day?"today":inDays(f-G.day))+", on the town plaza from 9 AM to 6 PM.",'#f4f6ff']); }
  reqState().list.filter(r=>r.until>G.day).forEach(r=>{ const n=r.until-G.day, got=reqHave(r)>=r.n;
    L.push(["On the board: "+r.who+" wants "+howMany(r)+(n===1?" (last day)":" ("+n+" days left)")+(got?". You have enough!":"."),got?'#b8f0a0':'#c8d4ff']); });
  Object.keys(G.allies).filter(isHurt).forEach(id=>L.push([PARTY_INFO[id].name+" is resting at home, back "+inDays(G.allies[id].hurtUntil-G.day)+".",'#ffb0a8']));
  return L;
}
function drawCalendar(){
  const P=calBox(), today=dayOfSeason(), first=G.day-today+1, s=season();
  rpgWin(P,0.95); seasonBadge(b,s,P.x+34,P.y+32,18);
  for(let d=0;d<DAYS_PER_SEASON;d++){ const C=calDay(d), now=d+1===today, gone=d+1<today, F=festOf(first+d), cx=C.x+C.w/2, cy=C.y+70;
    b.save(); const g=b.createLinearGradient(0,C.y,0,C.y+C.h);
    if(now){ b.shadowColor='rgba(255,214,110,.8)'; b.shadowBlur=12*SC; g.addColorStop(0,'#fff3c8'); g.addColorStop(1,'#f0c860'); }
    else if(gone){ g.addColorStop(0,'rgba(120,130,175,.4)'); g.addColorStop(1,'rgba(60,70,120,.4)'); }
    else { g.addColorStop(0,'#e8ecfa'); g.addColorStop(1,'#b8c2e4'); }
    b.fillStyle=g; b.beginPath(); b.roundRect(C.x,C.y,C.w,C.h,6); b.fill(); b.shadowBlur=0;
    b.fillStyle=now?'#c8901a':gone?'rgba(150,160,210,.35)':SEASON_COL[s][0]; b.beginPath(); b.roundRect(C.x,C.y,C.w,8,[6,6,0,0]); b.fill();
    b.globalAlpha=gone?0.5:1; b.fillStyle='rgba(24,32,74,.85)'; b.beginPath(); b.arc(cx,cy,22,0,TAU); b.fill();
    if(F) festFlag(b,cx,cy,14,F.icon); else weatherIcon(b,wxOf(first+d),cx,cy,14,false);
    b.restore(); }
  b.fillStyle='rgba(10,15,42,.4)'; b.beginPath(); b.roundRect(P.x+14,P.y+CALW.low,P.w-28,P.h-CALW.low-12,6); b.fill();
  blit();
  const ct=clockText();
  WS(SEASON_NAME[s]+", year "+festYear(G.day),P.x+62,P.y+40,23,'#f4f6ff','left',true);
  WS(weekday()+", "+SEASON_NAME[s]+" "+today+"  ·  "+ct.h+":"+ct.mm+" "+ct.ap,P.x+P.w-16,P.y+39,15,'#c8d4ff','right');
  for(let d=0;d<DAYS_PER_SEASON;d++){ const C=calDay(d), now=d+1===today, gone=d+1<today, ink=now?'#6a3a08':gone?'rgba(206,214,245,.75)':'#2a3466';
    const W=(t,x,y,l,al,bold,w)=>{ let q=l; while(q>l*0.6&&TW(t,wpx(q),bold)>w) q-=0.5; T(t,x,y,wpx(q),ink,al,bold); };
    const num=String(d+1), strong=now||!!festOf(first+d);
    T(num,C.x+C.w-9,C.y+40,wpx(28),ink,'right',true); W(WEEKDAYS[d%WEEKDAYS.length],C.x+9,C.y+29,14.5,'left',true,C.w-24-TW(num,wpx(28),true));
    calNotes(first+d).forEach((t,i)=>W(t,C.x+C.w/2,C.y+113+i*17,13,'center',strong,C.w-10)); }
  const L=calComing(), y0=P.y+CALW.low;
  WS("Coming up",P.x+26,y0+20,15,'#ffe08a','left',true);
  WS(HT("tap to close","H: back"),P.x+P.w-26,y0+20,12,'#9aa6d8','right');
  if(!L.length) WS("Nothing planned. A quiet stretch in the garden.",P.x+26,y0+42,14,'#c8d4ff');
  L.slice(0,3).forEach(([t,col],i)=>WSfit(t,P.x+26,y0+41+i*19.5,P.w-52,14,col,'left'));
}

/* ---------- a shop as a shelf of pictures ----------
   SHELF_N across, SHELF_ROWS lines in view (shop.top: the first line showing), the one picked at the right, with who
   can wear it (wearers: better ▲ or worse ▼ than what they have on, by gearScore). Arrows or WASD move about the
   shelf; the tabs are Q and E, or L1 and R1 (L2 and R2 a whole shelf at a time). */
const SHELF_N=5, SHELF_ROWS=4, SHELF_TOP=44;
const shelfBox=()=>{ const B=SHOP_BOX; return {x:B.x,y:8,w:Math.round(B.w*0.675),h:436}; };
const shelfCard=()=>{ const B=SHOP_BOX, S=shelfBox(); return {x:S.x+S.w+8,y:8,w:B.w-S.w-8,h:436}; };
const shelfHint=()=>({x:SHOP_BOX.x,y:449,w:SHOP_BOX.w,h:24});
const shelfStep=()=>(shelfBox().h-SHELF_TOP-5)/SHELF_ROWS;
function shelfTile(i,top){ const S=shelfBox(), gap=4, w=(S.w-20-gap*(SHELF_N-1))/SHELF_N, st=shelfStep();
  return {x:S.x+8+(i%SHELF_N)*(w+gap),y:S.y+SHELF_TOP+(Math.floor(i/SHELF_N)-top)*st,w,h:st-4}; }
const shelfLines=()=>Math.ceil(shopItems().length/SHELF_N);
function shelfSee(){
  const r=Math.floor(shop.idx/SHELF_N);
  if(r<shop.top) shop.top=r; if(r>=shop.top+SHELF_ROWS) shop.top=r-SHELF_ROWS+1;
  shop.top=clamp(shop.top,0,Math.max(0,shelfLines()-SHELF_ROWS));
}
function shelfPage(d){ const n=shopItems().length; if(!n) return; shop.idx=clamp(shop.idx+d*SHELF_N*SHELF_ROWS,0,n-1); shelfSee(); }
function shelfMove(dx,dy){
  const n=shopItems().length; if(!n) return;
  if(dx) shop.idx=(shop.idx+dx+n)%n;
  else { const c=shop.idx%SHELF_N, last=Math.ceil(n/SHELF_N)-1; let r=Math.floor(shop.idx/SHELF_N)+dy;
    if(r>last) r=0; if(r<0) r=last; shop.idx=Math.min(r*SHELF_N+c,n-1); }          /* (onto a short last line: its end) */
  shelfSee();
}
function shelfKey(k){
  if(isUp(k)) shelfMove(0,-1); else if(isDown(k)) shelfMove(0,1);
  else if(isLeft(k)) shelfMove(-1,0); else if(isRight(k)) shelfMove(1,0);
  else if(k==='q') shopSetTab(shop.tab-1); else if(k==='e') shopSetTab(shop.tab+1);
  else if(isOk(k)) askBuy(shop.idx);
  else if(isBack(k)){ G.scene='world'; autoSave(); }
}
function shelfTouch(x,y){
  if(inRect(shelfHint(),x,y)){ G.scene='world'; autoSave(); return; }
  const S=shelfBox(), n=shopItems().length;
  if(y<S.y+SHELF_TOP-2){ if(x>=TABS_X0-4&&x<=TABS_X1+4) shopSetTab(clamp(Math.floor((x-TABS_X0+(shop.tabOff||0))/TAB_STEP),0,shopTabs().length-1)); return; }
  if(n&&inRect(SHOP_BUY,x,y)){ askBuy(shop.idx); return; }
  if(x>S.x+S.w-14&&x<S.x+S.w+4&&shelfLines()>SHELF_ROWS){ shelfPage(y<S.y+S.h/2?-1:1); return; }       /* (the bar at the side) */
  for(let i=shop.top*SHELF_N;i<Math.min(n,(shop.top+SHELF_ROWS)*SHELF_N);i++)
    if(inRect(shelfTile(i,shop.top),x,y)){ if(shop.idx===i) askBuy(i); else shop.idx=i; return; }
}
/* the gear a row would be (Sister Colette's too, while hers would be the first), and how it would suit everyone */
const rowGear=it=>{ if(it.sell||it.now||it.count!==undefined) return null; if(it.eq) return it.eq;
  const k=it.art&&it.art.good, g=k&&((typeof DROP_GEAR!=='undefined'&&DROP_GEAR[k])||k); return g&&EQUIP[g]&&!G.gear[g]?g:null; };
function wearers(k){ const E=EQUIP[k];
  return memberOrder().map(id=>{ if(E.who&&!E.who.includes(id)) return {id,on:false};
    const q=equipOf(id), was=s=>q[s]?gearScore(id,q[s]):0, d=gearScore(id,k)-(E.slot==='acc'?Math.min(was('acc1'),was('acc2')):was(E.slot));
    return {id,on:true,d:d>0.5?1:d<-0.5?-1:0}; }); }
const shelfPrice=it=>it.now?"Give":(it.sell?"+":"")+it.cost+"c";
/* the confirm window, bigger here, about CONFIRM_AT (a tap is brought back to where it would be unscaled: confirmTap) */
const CONFIRM_Z=1.25, CONFIRM_AT=[180,244];
const confirmZoom=(c,k)=>{ const [x,y]=CONFIRM_AT; c.translate(x*k,y*k); c.scale(CONFIRM_Z,CONFIRM_Z); c.translate(-x*k,-y*k); };
const confirmTap=(x,y)=>WIDE?[CONFIRM_AT[0]+(x-CONFIRM_AT[0])/CONFIRM_Z,CONFIRM_AT[1]+(y-CONFIRM_AT[1])/CONFIRM_Z]:[x,y];
function drawShelf(){
  const S=shelfBox(), C=shelfCard(), H=shelfHint(), all=shopItems(), sel=all[shop.idx], can=it=>it.sell||G.coins>=it.cost;
  const TSC=tabScroll(), toff=TSC.off, who=shop.town&&shop.who?shop.who.name:null, lines=shelfLines(), BUY=SHOP_BUY;
  rpgWin(S,0.95); rpgWin(C,0.95); rpgWin(H,0.95);
  const clipTabs=c=>clipTo(c,TABS_X0-3,S.y+4,TABS_X1-TABS_X0+6,36), tabX=i=>TABS_X0+i*TAB_STEP-toff;
  clipTabs(b); shopTabs().forEach((t,i)=>tabPill(tabX(i),S.y+8,TAB_W,28,i===shop.tab)); unclip(b);
  [[toff>1,TABS_X0-5,-1],[toff<TSC.max-1,TABS_X1+5,1]].forEach(([on,ax,d])=>{ if(!on) return; const ay=S.y+23;      /* (more tabs off to a side) */
    b.fillStyle='#ffd870'; b.beginPath(); b.moveTo(ax+d*4,ay); b.lineTo(ax-d*2,ay-5.5); b.lineTo(ax-d*2,ay+5.5); b.fill(); });
  /* the shelf, gliding to its place */
  const top=shop.vtop=glide(shop,'shelf',shop.top,shop.town+':'+shop.tab), st=shelfStep(), i0=Math.floor(top)*SHELF_N;
  const show=all.slice(i0,i0+(SHELF_ROWS+1)*SHELF_N).map((it,j)=>({it,i:i0+j,R:shelfTile(i0+j,top)})), clip=c=>clipTo(c,S.x+4,S.y+SHELF_TOP-2,S.w-8,SHELF_ROWS*st+2);
  clip(b);
  show.forEach(({it,i,R})=>{ const on=i===shop.idx;
    b.fillStyle=on?'rgba(120,150,245,.6)':'rgba(10,15,42,.32)'; b.beginPath(); b.roundRect(R.x,R.y,R.w,R.h,5); b.fill();
    if(on){ b.strokeStyle='#ffe08a'; b.lineWidth=2; b.beginPath(); b.roundRect(R.x+1,R.y+1,R.w-2,R.h-2,5); b.stroke(); }
    b.save(); if(!can(it)) b.globalAlpha=0.45; drawShopArt(it,R.x+R.w/2,R.y+5,R.w-14,R.h-42); b.restore(); });
  unclip(b);
  if(lines>SHELF_ROWS){ const x=S.x+S.w-8, y=S.y+SHELF_TOP, h=SHELF_ROWS*st-4;
    b.fillStyle='rgba(10,15,42,.5)'; b.beginPath(); b.roundRect(x,y,4,h,2); b.fill();
    b.fillStyle='#ffe08a'; b.beginPath(); b.roundRect(x,y+h*top/lines,4,h*SHELF_ROWS/lines,2); b.fill(); }
  /* the keeper (Kaitlyn at her stall), and the one picked */
  portFill(who?who.toLowerCase():'kaitlyn',C.x+8,C.y+8,66,66,{cover:true,top:true});
  const k=sel&&rowGear(sel), W=k?wearers(k):null, nw=Math.max(5,W?W.length:0), ww=Math.min(46,(C.w-16-4*(nw-1))/nw), wy=BUY.y-66, wx_=i=>C.x+8+i*(ww+4);
  if(sel){
    b.fillStyle='rgba(10,15,42,.38)'; b.beginPath(); b.roundRect(C.x+8,C.y+82,C.w-16,122,6); b.fill();
    b.save(); b.translate(C.x+C.w/2,C.y+143); b.scale(1.6,1.6); drawShopArt(sel,0,-55/1.6,(C.w-30)/1.6,110/1.6); b.restore();      /* (bigger than life, to fill its box) */
    if(W) W.forEach((q,i)=>{ portFill(q.id,wx_(i),wy,ww,38);
      if(!q.on){ b.fillStyle='rgba(22,30,86,.72)'; b.beginPath(); b.roundRect(wx_(i)-1,wy-1,ww+2,40,5); b.fill(); } });
    const ok=can(sel); winButton(BUY.x,BUY.y,BUY.w,BUY.h,ok,!ok); }
  if(shop.confirm){ b.save(); confirmZoom(b,1); shopConfirmBack(); b.restore(); }
  blit();
  if(shop.confirm){ m.save(); confirmZoom(m,SC); shopConfirmWords(); m.restore(); return; }
  /* ---- the words ---- */
  clipTabs(m); shopTabs().forEach((t,i)=>WSfit(t,tabX(i)+TAB_W/2,S.y+28,TAB_W-10,14.5,i===shop.tab?WIN_TXT.gold:WIN_TXT.body,'center',i===shop.tab)); unclip(m);
  WSfit(G.coins.toLocaleString()+"c",S.x+S.w-12,S.y+30,S.x+S.w-12-TABS_X1-10,19,WIN_TXT.gold,'right',true);
  clip(m);
  show.forEach(({it,i,R})=>{ const on=i===shop.idx, ok=can(it), cx=R.x+R.w/2, n=it.type==='crop'?G.crops[it.id]:it.type==='good'?G.goods[it.id]:it.count;
    const two=TW(it.name,wpx(9.5),on)>R.w-6&&wideLines(it.name,10,R.w-8), col=ok?WIN_TXT.title:WIN_TXT.off;          /* (a long name on a narrow shelf: two small lines) */
    if(two&&two.length>1) two.slice(0,2).forEach((ln,j)=>WSfit(ln,cx,R.y+R.h-30+j*11,R.w-4,10,col,'center',on));
    else WSfit(it.name,cx,R.y+R.h-21,R.w-6,12.5,col,'center',on,0.68);
    WS(shelfPrice(it),cx,R.y+R.h-6,12.5,it.now?'#ff9ab8':it.sell?WIN_TXT.good:ok?WIN_TXT.gold:WIN_TXT.off,'center',true);
    if(n!==undefined) WS("x"+n,R.x+R.w-5,R.y+15,12,'#f4f6ff','right',true);
    else if(it.have>0) WS("have "+it.have,R.x+R.w-5,R.y+13,9.5,WIN_TXT.note,'right'); });
  unclip(m);
  /* whose shop it is, and their hearts */
  const tx=C.x+82, tw=C.w-90, title=shop.town?TOWN_SHOPS[shop.town].title:"Garden Stall", TL=TW(title,wpx(17),true)<=tw?[title]:wideLines(title,16,tw).slice(0,2);
  TL.forEach((ln,i)=>WSfit(ln,tx,C.y+26+i*18,tw,TL.length>1?16:17,WIN_TXT.gold,'left',true));
  let ty=C.y+26+TL.length*18+(TL.length>1?-2:2);
  if(who&&title!==who){ WSfit(who,tx,ty,tw,13,WIN_TXT.body,'left'); ty+=17; }
  if(who&&hasHearts(who)) WS(heartText(who),tx,ty,13,'#ff9ab8','left',true);
  if(!all.length){ const t=shop.town?(giftCard?"":(e=>typeof e==='function'?e():e)(shopTab().empty)||"Sold out!")
      :shop.tab===TAB_SELL?"Nothing to sell yet. Harvest crops to sell them here.":"Sold out — you have it all!";
    wideLines(t,16,S.w-80).forEach((ln,i)=>WS(ln,S.x+S.w/2,S.y+190+i*22,16,WIN_TXT.note,'center')); }
  if(sel){ const note=sel.note||(sel.have!==undefined?"you have x"+sel.have:""), y=C.y+226, foot=W?wy-18:BUY.y-10;
    WSfit(sel.name,C.x+C.w/2,y,C.w-16,18,WIN_TXT.title,'center',true);
    if(note) WS(note,C.x+14,C.y+97,11,WIN_TXT.note,'left');
    let l=14.5, D; do{ l-=0.5; D=wideLines(sel.desc,l,C.w-20); }while(l>8.5&&y+6+D.length*l*1.28>foot);          /* (a long one smaller, so it all shows) */
    D.forEach((ln,i)=>WS(ln,C.x+10,y+6+l*1.28*(i+0.9),l,WIN_TXT.body));
    if(W){ WS("Who can wear it",C.x+9,wy-5,11.5,WIN_TXT.note);
      W.forEach((q,i)=>{ if(q.on) WS(q.d>0?"▲":q.d<0?"▼":"=",wx_(i)+ww/2,wy+53,12,q.d>0?WIN_TXT.good:q.d<0?WIN_TXT.bad:WIN_TXT.note,'center',true); }); }
    const ok=can(sel);
    WSfit(sel.btn||(ok?"Buy  ·  "+sel.cost+"c":"Need "+sel.cost+"c"),BUY.x+BUY.w/2,BUY.y+BUY.h/2+6,BUY.w-12,16.5,ok?WIN_TXT.gold:WIN_TXT.off,'center',true); }
  /* what just happened, or the controls */
  const deal=sel&&sel.now?"give":sel&&sel.sell?"sell":"buy", news=G.msgT>0&&G.msg;
  WSfit(news?G.msg:padOn()?PADCH.l1+PADCH.r1+" tabs    "+(lines>SHELF_ROWS?PADCH.l2+PADCH.r2+" page    ":"")+PADCH.cross+" "+deal+"    "+PADCH.circle+" leave"
      :IS_TOUCH?"Tap a picture, then tap it again or the button  ·  tap here to leave":"WASD choose  ·  Q/E tabs  ·  J "+deal+"  ·  H leave",
    H.x+H.w/2,H.y+16.5,H.w-20,12.5,news?'#ffe08a':WIN_TXT.note,'center');
}
placeMenus();
