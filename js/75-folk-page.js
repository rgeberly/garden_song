/* ================================================================
   A VILLAGER'S PAGE in Lore > Townsfolk (the user, Dec 22, 2026: on the TV its words ran past the foot and couldn't be
   reached; redone in the manner of the kitchen and Sister Colette's crafts).
   Always shown: their portrait, who they are, their hearts and where to find them. Beside it a shelf of six
   things to know (FK_TABS), and under the shelf the one picked: About, Round town (what they like, as folk
   tell it), Friendship, Loves and Dislikes (each a picture once found, a ? while it isn't), and their evening at the
   park (a ? until there's been one, then what it was and the best it's gone: 119-evening-hearts.js; the user, Dec 27).
   - arrows or stick: along the shelf; confirm: their next face (FK_FACE_LATE: one that gives a secret away
     waits for that many hearts); L1 / R1, L2 / R2, Q / E: the next villager; back closes.
   - more than fits rolls up by itself like the Effects on Status, or by the right stick (creditsAt, rollHand).
   - a tap: a thing on the shelf; the portrait's sides, the next villager; its middle, the next face.
   sys.loreSel {kind:'folk', k: name, tab, face}. It takes the menu's whole room (SYSW_WIDE), on a tall screen too.
   ================================================================ */
const FK_TABS=[['about',"About"],['town',"Round town"],['friend',"Friendship"],['loves',"Loves"],['hates',"Dislikes"],['eve',"Bayside Park"]];
const FK_FACE_LATE={'phil-thinking-of-lil':4};
const folkPage=()=>sysTab()==='Lore'&&!!sys.loreSel&&sys.loreSel.kind==='folk';
/* their faces: the usual one, then each mood drawn so far */
const fkId=n=>n.toLowerCase(), fkShort=n=>({"cap'n":'capn','sister colette':'colette'})[fkId(n)]||fkId(n);
function fkFaces(n){ const s=fkShort(n)+'-', F=typeof FOLK_FACES!=='undefined'?FOLK_FACES:{};
  return [fkId(n)].concat(Object.keys(F).filter(k=>k.startsWith(s)&&!(FK_FACE_LATE[k]>heartsOf(n)))); }
/* sizes: a wide screen's words as the menus there (WS), a tall one's a little bigger than their number */
const fkS=s=>WIDE?wpx(s):s*1.22, fkT=(t,x,y,s,col,al,bold)=>TS(t,x,y,fkS(s),col,al,bold), fkLines=(t,s,w)=>wrapLines(t,fkS(s),w);
const fkFit=(t,x,y,w,s,col,al,bold)=>TS(t,x,y,fitSize(t,fkS(s),w,bold,fkS(s)*0.6),col,al,bold);
/* where a face goes in its frame P (the user, Dec 22: some were too close; they were blown up to fill it, hats cut off): the whole of it, a
   little room over their head, standing on the frame's foot; one whose shoulders run off its picture reaches that side of the frame, so
   no cut edge shows. FK_CUT: which sides, by picture, looked at once */
const FK_CUT=new WeakMap(), FK_ROOM=0.93, FK_NARROW=0.86;
function fkCut(im,w,h){ let c=FK_CUT.get(im); if(c) return c; c=[false,false];
  try{ const k=96/h, cw=Math.max(8,Math.round(w*k)), q=document.createElement('canvas'); q.width=cw; q.height=96; const x=q.getContext('2d',{willReadFrequently:true}); x.drawImage(im,0,0,cw,96); const d=x.getImageData(0,0,cw,96).data;
    for(const [i,c0] of [[0,0],[1,cw-1]]){ let n=0; for(let y=0;y<96;y++) if(d[(y*cw+c0)*4+3]>140) n++; c[i]=n>7; } }catch(e){}
  FK_CUT.set(im,c); return c; }
function fkPlace(im,P){
  const w=im.naturalWidth||im.width, h=im.naturalHeight||im.height, [l,r]=fkCut(im,w,h); let s=P.h*(w/h<0.93?FK_NARROW:FK_ROOM)/h;
  if(l&&r) s=Math.max(s,P.w/w); const x=l===r?P.x+(P.w-w*s)/2:l?Math.min(P.x,P.x+(P.w-w*s)/2):Math.max(P.x+P.w-w*s,P.x+(P.w-w*s)/2);
  return {x,y:h*s>P.h?P.y+P.h*0.025:P.y+P.h-h*s,w:w*s,h:h*s}; }      /* (one as wide as the frame and taller, Dracula's: its foot runs off, never the top of his head: the user, Dec 27) */
function fkLay(){
  const F=SYSW_WIDE, g=6, L={};
  if(WIDE){ const cw=Math.round(F.w*0.37), rx=F.x+cw+g, rw=F.w-cw-g, pw=Math.min(cw-20,224), th=66;
    L.card={x:F.x,y:F.y,w:cw,h:F.h}; L.pic={x:F.x+(cw-pw)/2,y:F.y+12,w:pw,h:pw}; L.shelf={x:rx,y:F.y,w:rw,h:th*2+14};
    L.tx=F.x+14; L.tw=cw-28; L.ty=L.pic.y+pw+32; L.mid=true; L.th=th; }
  else { const pw=138, th=36;
    L.card={x:F.x,y:F.y,w:F.w,h:pw+20}; L.pic={x:F.x+10,y:F.y+10,w:pw,h:pw}; L.shelf={x:F.x,y:F.y+pw+20+g,w:F.w,h:th*2+14};
    L.tx=F.x+pw+20; L.tw=F.w-pw-30; L.ty=F.y+28; L.mid=false; L.th=th; }
  const S=L.shelf, tw=(S.w-14)/3; L.tabs=FK_TABS.map((_,i)=>({x:S.x+7+(i%3)*tw,y:S.y+7+Math.floor(i/3)*L.th,w:tw,h:L.th}));
  L.box={x:S.x,y:S.y+S.h+g,w:S.w,h:F.y+F.h-(S.y+S.h+g)}; return L; }
function fkFlip(d){ loreFlip(d); sys.loreSel.face=0; sfxAt('menu_move'); }
function fkFace(){ const S=sys.loreSel, n=fkFaces(S.k).length; if(n<2) return; S.face=((S.face||0)+1)%n; S.pop=performance.now(); sfxAt('menu_move'); }
function fkTab(i){ const S=sys.loreSel; if(i===(S.tab||0)) return; S.tab=i; sfxAt('menu_move'); }
function fkKey(k){ const S=sys.loreSel, i=S.tab||0;
  if(isBack(k)){ sys.loreSel=null; sfxAt('menu_cancel'); }
  else if(k==='q'||k==='e') fkFlip(k==='q'?-1:1);
  else if(k==='m') G.scene='world';
  else if(isOk(k)) fkFace();
  else if(isLeft(k)) fkTab((i+5)%6); else if(isRight(k)) fkTab((i+1)%6);
  else if(isUp(k)||isDown(k)) fkTab((i+3)%6); }
function fkTouch(x,y){ const L=fkLay(), F=SYSW_WIDE, i=L.tabs.findIndex(r=>inRect(r,x,y)), P=L.pic;
  if(i>=0){ fkTab(i); return; }
  if(inRect(P,x,y)){ const q=(x-P.x)/P.w; if(q<0.25) fkFlip(-1); else if(q>0.75) fkFlip(1); else fkFace(); return; }
  if(inRect(fkBack(L),x,y)||!inRect(F,x,y)){ sys.loreSel=null; sfxAt('menu_cancel'); } }
/* (with a finger: a way back, in the card's foot, or under its words on a tall screen) */
const fkBack=L=>{ const C=L.card; return IS_TOUCH&&!padOn()?{x:C.x+C.w-70,y:C.y+C.h-32,w:62,h:25}:{x:-999,y:-999,w:0,h:0}; };
/* the little pictures on the shelf */
function fkIcon(id,cx,cy,r,col){ const c=b; c.save(); c.translate(cx,cy); c.scale(r/10,r/10); c.fillStyle=col; c.strokeStyle=col; c.lineWidth=2; c.lineCap=c.lineJoin='round';
  const heart=(x,y,s)=>{ c.save(); c.translate(x,y); c.scale(s,s); c.beginPath(); c.moveTo(0,8); c.bezierCurveTo(-14,-2,-7,-11,0,-4); c.bezierCurveTo(7,-11,14,-2,0,8); c.fill(); c.restore(); };
  if(id==='about'){ c.beginPath(); c.arc(0,-4,4.6,0,TAU); c.fill(); c.beginPath(); c.moveTo(-9,9); c.quadraticCurveTo(-8,1.5,0,1.5); c.quadraticCurveTo(8,1.5,9,9); c.closePath(); c.fill(); }
  else if(id==='town'){ c.beginPath(); c.roundRect(-10,-8,20,12.5,4); c.fill(); c.beginPath(); c.moveTo(-5,3); c.lineTo(-7,10); c.lineTo(2,4); c.fill(); c.fillStyle='rgba(10,15,42,.75)'; [-5,0,5].forEach(x=>{ c.beginPath(); c.arc(x,-1.8,1.4,0,TAU); c.fill(); }); }
  else if(id==='friend'){ heart(-4,1.5,0.72); heart(5,-2,0.6); }
  else if(id==='loves') heart(0,1,1);
  else if(id==='eve'){ c.beginPath(); c.moveTo(-1,10); c.lineTo(-1,-3); c.stroke(); c.beginPath(); c.moveTo(-5,10); c.lineTo(3,10); c.stroke(); c.beginPath(); c.moveTo(-5,-3); c.lineTo(-3.6,-9); c.lineTo(1.6,-9); c.lineTo(3,-3); c.closePath(); c.fill(); heart(7.4,-5,0.34); }
  else { heart(0,1,1); c.strokeStyle='#26305e'; c.lineWidth=2.4; c.beginPath(); c.moveTo(1,-7); c.lineTo(-2.5,-2); c.lineTo(2.5,1.5); c.lineTo(-0.5,8); c.stroke(); }
  c.restore(); }
const FK_COL={about:'#c8d4ff',town:'#ffe08a',friend:'#ff9ab8',loves:'#ff7a9a',eve:'#ffc88a',hates:'#c8b0d8'};
/* a thing they love or can't stand */
const fkPic=(k,cx,cy,s)=>{ if(SPECIES[k]) drawCropIcon(b,k,cx,cy,s); else drawGoodIcon(b,k,cx,cy,s); };
/* what the picked one says: words, or things (found, and how many aren't yet) */
function fkSection(n,id){ const I=FOLK_INFO[n]||{}, love=(G.lovesFound&&G.lovesFound[n])||[], hate=(G.hatesFound&&G.hatesFound[n])||[];
  if(id==='about') return {t:[[I.about||"",'#e4e8ff']]};
  if(id==='town') return {t:[["Goes over well",'#b8f0a0'],[I.hint||"",'#ffe08a']].concat(I.hate?[["Doesn't",'#c8b0d8'],[I.hate,'#ffe08a']]:[])};
  if(id==='loves') return {got:love,left:Math.max(0,(LOVES[n]||[]).length-love.length)};
  if(id==='hates') return {got:hate,left:Math.max(0,(DISLIKES[n]||[]).length-hate.length)};
  if(id==='eve'){ if(!eveDone(n)) return {mystery:1}; const D=eveOf(n), [top,of]=eveTop(D), k=D.n||1; return {eve:[top,of],t:[[eveSay(top,of,D.best)+".",'#ffe08a'],[EVE_TELL[n]||"",'#e4e8ff'],[k>1?k+" times now.":"Once, so far.",'#c8d4ff']]}; }
  const h=heartsOf(n), M=G.story.met&&G.story.met[n], q=G.req&&G.req.done&&G.req.done[n]||0;
  return {heart:h,t:[[h>=HEART_MAX?"The best of friends.":Math.round(heartFill(heartPts(n))*100)+"% of the way to the next heart.",'#ffd0dc']].concat(
    typeof M==='number'&&M>0?[["Met on day "+M+".",'#c8d4ff']]:[],q?[[q+(q>1?" requests":" request")+" done for "+n+".",'#c8d4ff']]:[],[[giftedToday(n)?"Had a gift from you today.":"No gift from you yet today.",'#c8d4ff']])}; }
function drawFolkPage(){
  const S=sys.loreSel, n=S.k, I=FOLK_INFO[n]||{}, L=fkLay(), C=L.card, P=L.pic, B0=L.box, tab=S.tab||0, id=FK_TABS[tab][0], D=fkSection(n,id), faces=fkFaces(n), pulse=0.65+0.35*Math.sin(G.t/240);
  if(S.face>=faces.length) S.face=0; const many=loreFolk().length>1;
  if(!WIDE){ const g=b.createLinearGradient(0,BAND_TOP(),0,BAND_BOT()); g.addColorStop(0,'#141c4a'); g.addColorStop(1,'#070b22'); b.fillStyle=g; b.fillRect(0,BAND_TOP(),LW,BAND_BOT()-BAND_TOP()); }
  rpgWin(C); rpgWin(L.shelf); rpgWin(B0);
  /* the portrait, on a colour of its own */
  { const g=b.createLinearGradient(0,P.y,0,P.y+P.h); g.addColorStop(0,'#8a9ae0'); g.addColorStop(1,'#1c2458'); b.save(); b.beginPath(); b.roundRect(P.x,P.y,P.w,P.h,8); b.fillStyle=g; b.fill(); b.clip();
    const im=portraitImg(faces[S.face||0])||portraitImg(fkId(n)); if(im){ const F=fkPlace(im,P), q=S.pop?clamp((performance.now()-S.pop)/180,0,1):1, z=1+0.03*Math.sin(q*Math.PI);
      b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(im,F.x-F.w*(z-1)/2,F.y-F.h*(z-1),F.w*z,F.h*z); }
    b.restore(); b.strokeStyle='rgba(230,234,246,.8)'; b.lineWidth=1.3; b.beginPath(); b.roundRect(P.x,P.y,P.w,P.h,8); b.stroke();
    if(faces.length>1){ const y=P.y+P.h-9, x0=P.x+P.w/2-(faces.length-1)*5; b.fillStyle='rgba(10,15,42,.55)'; b.beginPath(); b.roundRect(x0-9,y-6,(faces.length-1)*10+18,12,6); b.fill();       /* (a dot a face) */
      faces.forEach((_,i)=>{ b.fillStyle=i===(S.face||0)?'#ffe08a':'rgba(200,212,255,.5)'; b.beginPath(); b.arc(x0+i*10,y,i===(S.face||0)?3:2.2,0,TAU); b.fill(); }); } }
  /* the shelf */
  L.tabs.forEach((r,i)=>{ const on=i===tab, k=FK_TABS[i][0]; b.fillStyle=on?'rgba(150,180,255,.30)':'rgba(10,15,42,.36)'; b.beginPath(); b.roundRect(r.x+2,r.y+2,r.w-4,r.h-4,6); b.fill();
    if(on){ b.strokeStyle='rgba(255,224,138,'+pulse+')'; b.lineWidth=1.8; b.stroke(); }
    if(WIDE) k==='eve'&&!eveDone(n)?0:fkIcon(k,r.x+r.w/2,r.y+24,12,FK_COL[k]); else if(k!=='eve'||eveDone(n)) fkIcon(k,r.x+17,r.y+r.h/2,8,FK_COL[k]); });
  { const K=fkBack(L); if(K.w){ b.fillStyle='rgba(10,15,42,.45)'; b.beginPath(); b.roundRect(K.x,K.y,K.w,K.h,6); b.fill(); } }
  /* what's picked: its room, how much there is, and how far it's rolled */
  const bx=B0.x+16, bw=B0.w-32, top=B0.y+(WIDE?42:36), bot=B0.y+B0.h-10, lh=WIDE?21:18, fs=WIDE?14.5:14, words=[]; let hh=0;
  if(D.heart!==undefined||D.eve) hh=WIDE?58:44; if(D.eve) hh=WIDE?44:36;
  (D.t||[]).forEach(([t,col],i)=>{ if(i) hh+=lh*0.45; fkLines(t,fs,bw).forEach(l=>{ hh+=lh; words.push([l,hh-lh*0.25,col]); }); });
  const cols=WIDE?Math.max(3,Math.floor(bw/92)):4, cw=bw/cols, ch=WIDE?78:62, ps=WIDE?46:34;
  const cells=D.got?D.got.map(k=>({k})).concat(Array.from({length:Math.min(D.left,Math.max(0,cols*2-D.got.length)||1)},(_,i,a)=>({q:1}))).filter((c,i)=>c.k||D.left):null;
  if(cells){ const shown=cells.filter(c=>c.q).length; if(D.left>shown) cells[cells.length-1].more=D.left-shown+1; hh=Math.ceil(cells.length/cols)*ch; }
  const R=creditsAt('fk:'+n+id,hh-(bot-top)), cy=i=>top+Math.floor(i/cols)*ch-R.off;
  clipTo(b,B0.x+4,top-2,B0.w-8,bot-top+4); b.globalAlpha=R.a;
  if(cells) cells.forEach((c,i)=>{ const x=bx+(i%cols)*cw, y=cy(i); if(y<top-ch||y>bot) return; b.fillStyle='rgba(10,15,42,.4)'; b.beginPath(); b.roundRect(x+2,y+1,cw-4,ch-4,6); b.fill(); if(c.k) fkPic(c.k,x+cw/2,y+ps/2+5,ps); });
  if(D.heart!==undefined){ const y=top-R.off, k=heartFill(heartPts(n)), w=bw; for(let i=0;i<HEART_MAX;i++) fkIcon('loves',bx+16+i*(WIDE?36:30),y+(WIDE?14:11),WIDE?14:11,i<D.heart?'#ff7a9a':'rgba(200,212,255,.22)');
    gauge(bx,y+(WIDE?38:30),w,WIDE?7:6,k*100,100,'#ff7a9a','#ffd0dc'); }
  if(D.eve){ const [n1,of]=D.eve, r1=WIDE?11:9.5, st=Math.min(WIDE?30:27,(bw-90)/of), y=top-R.off+(WIDE?13:11); for(let i=0;i<of;i++) fkIcon('loves',bx+r1+i*st+Math.floor(i/3)*5,y,r1,i<n1?'#ff7a9a':'rgba(200,212,255,.22)'); }
  b.globalAlpha=1; unclip(b);
  blit();
  /* the words */
  const cx=L.mid?C.x+C.w/2:L.tx, al=L.mid?'center':'left'; let y=L.ty;
  fkFit(n,cx,y,L.tw,WIDE?21:19,'#f4f6ff',al,true); y+=WIDE?22:18; fkFit(I.role||"",cx,y,L.tw,WIDE?13.5:12.5,'#ffe08a',al); y+=WIDE?24:20;
  TS(heartText(n),cx,y,WIDE?wpx(19):22,'#ff9ab8',al); y+=WIDE?25:18;
  { const s=WIDE?12.5:11.5, l1=WIDE?17:13.5, room=C.y+C.h-8-y-(fkBack(L).w?26:0), W=fkLines(I.where||"",s,L.tw), over=W.length*l1-room;       /* (where to find them: long ones roll) */
    const Q=creditsAt('fkw:'+n,over); clipTo(m,C.x+4,y-l1,C.w-8,room+l1); m.globalAlpha=Q.a; W.forEach((l,i)=>{ const q=y+i*l1-Q.off; if(q>y-l1&&q<y+room+l1) fkT(l,cx,q,s,'#c8d4ff',al); }); m.globalAlpha=1; unclip(m); }
  if(many){ const ay=P.y+P.h/2+7; TO("◀",P.x+13,ay,WIDE?wpx(17):20,'#f4f6ff','center',true); TO("▶",P.x+P.w-13,ay,WIDE?wpx(17):20,'#f4f6ff','center',true);
    if(padOn()){ TO(PADCH.l1,P.x+16,P.y+20,wpx(13),'#f4f6ff','center'); TO(PADCH.r1,P.x+P.w-16,P.y+20,wpx(13),'#f4f6ff','center'); } }
  { const K=fkBack(L); if(K.w) fkT("Back",K.x+K.w/2,K.y+K.h/2+5,12.5,'#f4f6ff','center',true); }
  L.tabs.forEach((r,i)=>{ const on=i===tab, col=on?'#ffe08a':'#e4e8ff'; if(FK_TABS[i][0]==='eve'&&!eveDone(n)) fkT("?",r.x+r.w/2,r.y+r.h/2+(WIDE?10:7),WIDE?26:19,on?'#ffe08a':'rgba(200,212,255,.6)','center',true); else if(WIDE) fkFit(FK_TABS[i][1],r.x+r.w/2,r.y+r.h-10,r.w-10,13,col,'center',on); else fkFit(FK_TABS[i][1],r.x+30,r.y+r.h/2+4.5,r.w-35,12.5,col,'left',on); });
  { const nl=id==='loves'?(LOVES[n]||[]).length:id==='hates'?(DISLIKES[n]||[]).length:0, tt=id==='town'?"Heard round town":id==='eve'?(eveDone(n)?DATEW[n].memory[0]:""):FK_TABS[tab][1]; if(D.mystery) fkT("?",B0.x+B0.w/2,B0.y+B0.h/2+(WIDE?22:18),WIDE?62:48,'rgba(200,212,255,.4)','center',true); if(D.eve) fkT(D.eve[0]+" of "+D.eve[1],B0.x+B0.w-16,B0.y+(WIDE?28:25),WIDE?13:12,'#c8d4ff','right'); fkT(tt,bx,B0.y+(WIDE?28:25),WIDE?16.5:15,FK_COL[id],'left',true);
    if(nl) fkT(D.got.length+" of "+nl+" found",B0.x+B0.w-16,B0.y+(WIDE?28:25),WIDE?13:12,'#c8d4ff','right'); }
  clipTo(m,B0.x+4,top-2,B0.w-8,bot-top+4); m.globalAlpha=R.a;
  words.forEach(([l,q,col])=>{ const v=top+q-R.off; if(v>top-lh&&v<bot+lh) fkT(l,bx,v,fs,col); });
  if(cells) cells.forEach((c,i)=>{ const x=bx+(i%cols)*cw+cw/2, q=cy(i); if(q<top-ch||q>bot) return;
    if(c.k) fkFit(thingName(c.k),x,q+ch-12,cw-8,11,'#f4f6ff','center'); else fkT(c.more>1?"+"+c.more:"?",x,q+ch/2+6,20,'rgba(200,212,255,.55)','center',true); });
  m.globalAlpha=1; unclip(m);
}
