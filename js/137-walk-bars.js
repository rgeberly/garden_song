/* ================================================================
   THE PARTY'S BARS WHILE WALKING (Dec 31, 2026; the user: "discrete/unobtrusive hp/mp bars for the party when walking around, along with
   bars for the picnic basket's current stock")
   A small stack in the map's bottom left corner, or on a phone in the panel under the map, between the pad and the buttons (the user, the same
   day; it was at the map's top): whoever's out with Kaitlyn, a little face and two
   thin bars each (HP over MP), and just right of them the picnic basket with the food that's in it (as on its page, smaller) over its own two.
   When a food in it is finished it hops out to whoever had the last of it, and is eaten (wbEaten, from basketTick; moment 'basket_eat').
   Nothing in words. They fade back when everyone's well and nothing's changing (WB.rest), and come up clearer while somebody's hurt or being
   healed; a bar that's filling shines at its end. Over the timers' pills (07-hud.js) and, on a wide touch screen, over the pad.
   Square on a controller, B on a keyboard (KEY_ACTS 'bars', 74-controls.js), or Settings > Party bars; kept in this browser (kgs-bars).
   Not in the opening, the ending, or while she's swimming in the garden's pool (it has bars of its own).
   ================================================================ */
let WALK_BARS=(()=>{ try{ return localStorage.getItem('kgs-bars')!=='off'; }catch(e){ return true; } })();
const WB={v:{},pic:{},a:0,y:null,at:0,busy:0,row:17,face:14,w:46,seen:0.95,rest:0.5,basket:38,eat:[],bite:{},pack:null}, WB_HOP=620, WB_HOP_GAP=420, WB_DECK={x:122,by:365};      /* (WB_DECK: the phone's, HUD px: the party beside the pad, the basket over B) */
function setWalkBars(on){ WALK_BARS=!!on; WB.busy=0; try{ localStorage.setItem('kgs-bars',on?'on':'off'); }catch(e){} }
function walkBarsToggle(){ if(openingOn()||endingOn()) return; setWalkBars(!WALK_BARS); sfxAt(WALK_BARS?'menu_confirm':'menu_cancel'); }
/* a face, small, made once for each picture it's asked of (her outfit changes hers) */
function wbFace(id){ const im=typeof portFace==='function'&&portFace(id)||portraitImg(id); if(!im) return null; const w=im.naturalWidth||im.width; if(!w) return null;
  const S=WB.pic[id], z=WIDE?1.25:1, px0=Math.round(WB.face*z*SC*2); if(S&&S.im===im&&S.px===px0) return S.c;
  const c=S?S.c:document.createElement('canvas'); c.width=c.height=px0; const g=c.getContext('2d'), C=PORT_COL[id]||['#c8b8e8','#3a2a58']; g.beginPath(); g.arc(px0/2,px0/2,px0/2-1,0,TAU); g.clip();
  const f=g.createLinearGradient(0,0,0,px0); f.addColorStop(0,C[0]); f.addColorStop(1,C[1]); g.fillStyle=f; g.fillRect(0,0,px0,px0); g.imageSmoothingEnabled=true; g.imageSmoothingQuality='high';
  const [bx,by,bw,bh]=portBox(id,im), person=id==='kaitlyn'||id==='dracula', q=person?bw*0.78:Math.max(bw,bh*0.8), s=px0/q; g.drawImage(im,bx,by,bw,bh,px0/2-bw*s/2,person?px0*0.02:Math.min(px0*0.06,px0-bh*s*0.98),bw*s,bh*s);
  WB.pic[id]={im,px:px0,c}; return c; }
/* the basket and what's in it, small: made again only when that changes (and now and then, as the foods' pictures load) */
function wbBasketPic(q){ const im=typeof basketImg==='function'&&basketImg(); if(!im) return null; const L=basketIn(), P=WB.pack, now=performance.now(), key=L.join()+'|'+q.toFixed(2)+'|'+SC; if(P&&P.key===key&&now-P.at<(P.n>3?20000:700)) return P.c;
  const c=P?P.c:document.createElement('canvas'), n=Math.round(q*SC), was=b; c.width=c.height=n; const g=c.getContext('2d'); g.imageSmoothingEnabled=true; g.imageSmoothingQuality='high'; const iw=im.naturalWidth/2, ih=im.naturalHeight; g.drawImage(im,0,0,iw,ih,0,0,n,n);
  b=g; try{ g.scale(SC,SC); L.map((k,i)=>({k,i,S:BASK_SLOTS[i]})).filter(o=>o.S).sort((p,r)=>p.S[1]-r.S[1]||p.i-r.i).forEach(o=>{ g.save(); g.translate(o.S[0]*q,o.S[1]*q); g.rotate(o.S[3]); drawGoodIcon(g,o.k,0,0,o.S[2]*q); g.restore(); }); } finally{ b=was; }
  g.setTransform(1,0,0,1,0,0); g.drawImage(im,iw,0,iw,ih,0,0,n,n); WB.pack={key,c,at:now,n:P&&P.key===key?P.n+1:0}; return c; }
/* a food's finished: it waits its turn to hop from its place in the basket (i) to id. Not while the bars are away, and only a few at a time */
function wbEaten(k,i,id){ if(!WALK_BARS||!GOODS[k]||WB.eat.length>5) return; const now=performance.now(), l=WB.eat[WB.eat.length-1]; WB.eat.push({k,i,id,t0:Math.max(now,l?l.t0+WB_HOP_GAP:0)}); WB.busy=now; }
/* one bar on the screen's canvas: eased toward what's true, bright at its end while it fills */
function wbBar(key,x,y,w,h,v,max,col,hi,now,dt){ const S=WB.v[key]||(WB.v[key]={v,max,up:0}); if(S.max!==max){ S.v=v; S.max=max; }
  if(v>S.was+0.001) S.up=now; if(S.was!==undefined&&Math.abs(v-S.was)>0.001) WB.busy=now; S.was=v;
  S.v+=(v-S.v)*(1-Math.exp(-dt/220)); if(Math.abs(S.v-v)<max*0.002) S.v=v;
  m.fillStyle='rgba(8,10,28,.78)'; m.beginPath(); m.roundRect(x-0.8,y-0.8,w+1.6,h+1.6,(h+1.6)/2); m.fill();
  const f=max>0?clamp(S.v/max,0,1):0, u=w*f; if(u<=0.2) return; m.save(); m.beginPath(); m.roundRect(x,y,w,h,h/2); m.clip();
  m.fillStyle=col; m.fillRect(x,y,u,h); m.fillStyle=hi; m.fillRect(x,y,u,h*0.4);
  const g=1-(now-(S.up||-1e9))/900; if(g>0&&f<1){ const L=m.createLinearGradient(x+u-6,0,x+u,0); L.addColorStop(0,'rgba(255,255,240,0)'); L.addColorStop(1,'rgba(255,255,240,'+(0.8*g).toFixed(3)+')'); m.fillStyle=L; m.fillRect(x+u-6,y,6,h); }
  m.restore(); }
const wbShown=()=>WALK_BARS&&G.scene==='world'&&!story&&!openingOn()&&!endingOn()&&!G.swim&&!G.poolSeq&&!(typeof SHIP!=='undefined'&&SHIP.boat);
function drawWalkBars(){ const now=performance.now(), dt=Math.min(80,now-(WB.at||now)); WB.at=now; const on=wbShown(); if(!on&&(G.scene!=='world'||WB.a<=0.01)){ WB.a=0; return; }
  const ids=G.party.filter(id=>member(id)), K=typeof basket==='function'?basket():null, has=!!(K&&(K.hp>0||K.mp>0||K.top>0));
  const hurt=ids.some(id=>{ const M=member(id); return M.hp<M.maxhp*0.995||M.mp<memberMaxMp(id)*0.995; });
  const deck=!WIDE&&!deckGone(), to=!on?0:deck||hurt||now-WB.busy<4000?WB.seen:WB.rest; WB.a+=(to-WB.a)*(1-Math.exp(-dt/260));
  /* where: its foot over the pills of whatever's timed, and over the pad where that's out */
  const z=WIDE?1.25:1, F=WB.face, R=WB.row, q=WB.basket, H=ids.length*R+3, W=F+WB.w+14, bx=W+4;
  const y1=(WIDE&&ctrlOn()?PAD.cy-PAD.r-12:VIEW_H-7)-(clockHidden()?0:activeBuffs().length*20); WB.y=WB.y===null||!on?y1:WB.y+(y1-WB.y)*(1-Math.exp(-dt/180));
  m.save(); if(deck) m.setTransform(SC,0,0,SC,WB_DECK.x*SC,(hudOff()+PAD.cy-H/2)*SC); else m.setTransform(SC*z,0,0,SC*z,6*SC,(WB.y-H*z)*SC); m.globalAlpha=WB.a;
  m.fillStyle='rgba(12,16,44,.34)'; m.beginPath(); m.roundRect(0,0,W,H,6); m.fill();
  ids.forEach((id,i)=>{ const M=member(id), y=3+i*R, im=wbFace(id), low=M.hp>0&&M.hp<M.maxhp*0.25, e=(now-(WB.bite[id]||-1e9))/260, g=e<1?1+0.22*Math.sin(e*Math.PI):1, f=F*g, fx=3-(f-F)/2, fy=y-(f-F)/2;
    if(im) m.drawImage(im,fx,fy,f,f); if(M.hp<=0){ m.fillStyle='rgba(16,14,30,.6)'; m.beginPath(); m.arc(3+F/2,y+F/2,f/2,0,TAU); m.fill(); }
    m.strokeStyle=low?'rgba(255,120,104,'+(0.55+0.4*Math.sin(now/220)).toFixed(2)+')':'rgba(240,240,250,.75)'; m.lineWidth=low?1.2:0.8; m.beginPath(); m.arc(3+F/2,y+F/2,f/2,0,TAU); m.stroke();
    wbBar(id+'h',F+8,y+2.6,WB.w,4,M.hp,M.maxhp,'#e8504a','#ffa8a0',now,dt); wbBar(id+'m',F+8,y+9.2,WB.w,2.6,M.mp,memberMaxMp(id),'#4aa8f0','#b0e0ff',now,dt); });
  WB.eat=WB.eat.filter(f=>now-f.t0<WB_HOP&&G.party.includes(f.id));
  if(has||WB.eat.length){ const h=q+15, y=deck?WB_DECK.by-PAD.cy+H/2:H-h, P=wbBasketPic(q*z); m.fillStyle='rgba(12,16,44,.34)'; m.beginPath(); m.roundRect(bx,y,q+8,h,6); m.fill();
    m.imageSmoothingEnabled=true; m.imageSmoothingQuality='high'; if(P) m.drawImage(P,bx+4,y+1,q,q);
    wbBar('bh',bx+5,y+q+2,q-2,4,K?K.hp:0,BASKET_MAX,'#e8504a','#ffa8a0',now,dt); wbBar('bm',bx+5,y+q+8.4,q-2,2.6,K?K.mp:0,BASKET_MAX,'#4aa8f0','#b0e0ff',now,dt);
    /* the last of something: up out of the basket, over, and into whoever's mouth */
    const was=b; b=m; try{ WB.eat.forEach(f=>{ const t=(now-f.t0)/WB_HOP, S=BASK_SLOTS[f.i]||BASK_SLOTS[0], j=ids.indexOf(f.id); if(t<0||j<0) return; const x0=bx+4+S[0]*q, y0=y+1+S[1]*q, x2=3+F/2, y2=3+j*R+F/2, u=1-t, cx=(x0+x2)/2+6, cy=Math.min(y0,y2)-26, s=S[2]*q*(1.5-0.55*t);
      m.save(); m.globalAlpha=Math.min(1,WB.a*1.6)*clamp((1-t)*7,0,1); m.translate(u*u*x0+2*u*t*cx+t*t*x2,u*u*y0+2*u*t*cy+t*t*y2); m.rotate(S[3]-t*2.4); drawGoodIcon(m,f.k,0,0,s); m.restore();
      if(!f.heard&&t>0.86){ f.heard=1; WB.bite[f.id]=now; if(on) sfxAt('basket_eat'); } }); } finally{ b=was; } }
  m.restore(); }
{ const D0=drawHUD; drawHUD=function(){ const r=D0.apply(this,arguments); try{ drawWalkBars(); }catch(e){ if(!WB.err){ WB.err=1; console.error('walk bars',e); } } return r; }; }
{ const i=SETTINGS.findIndex(S=>S.id==='zoom'); SETTINGS.splice(i+1,0,{id:'bars',name:"Party bars",opts:['on','off'],label:v=>v==='on'?"On":"Off",
  about:()=>"Everyone's HP and MP in the corner while you walk about, and what's left in the picnic basket."+(padOn()?" "+PADCH.square+" shows and hides them.":IS_TOUCH?"":" "+KEYMAP.bars.toUpperCase()+" shows and hides them."),
  get:()=>WALK_BARS?'on':'off',set:v=>setWalkBars(v==='on')}); }
