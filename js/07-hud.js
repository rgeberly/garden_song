/* ================================================================
   HUD
   ================================================================ */
function bar(x,y,w,h,v,max,col,bg){
  px(b,x-2,y-2,w+4,h+4,'#241a12'); px(b,x,y,w,h,bg);
  px(b,x,y,Math.round(w*clamp(v/max,0,1)),h,col);
}
/* The HUD is laid out for y 300..480 and pinned to the bottom of the screen; any
   gap between the garden view and it is filled with the HUD's wood colour. */
function drawHUD(){
  if(WIDE){ if(wideStrip()) drawHudWide(); else drawMsgFloat(); return; }
  wipeBuf();
  m.save(); m.scale(SC,SC); px(m,0,VIEW_H,LW,SCREEN_H-VIEW_H,'#2b241c'); m.translate(0,hudOff());      /* (the strip itself straight onto the screen) */
  px(m,0,HUD_Y,LW,LH-HUD_Y,'#2b241c'); px(m,0,HUD_Y,LW,3,'#4a3d2e');
  px(m,0,357,LW,2,'#4a3d2e');
  px(m,SYS.x,SYS.y,SYS.w,SYS.h,'#4a3d2e');
  for(let i=0;i<3;i++) px(m,SYS.x+9,SYS.y+7+i*6,18,3,'#cdbfa6'); m.restore();
  b.save(); b.translate(0,hudOff()); m.save(); m.translate(0,hudOff()*SC);
  /* messages (EXP from practice, a harvest...) pop up in a blue box along the top */
  const MB={x:6,y:HUD_Y+5,w:SYS.x-12,h:30}, ma=G.msgT>0?Math.min(1,G.msgT/400):0;
  if(ma>0){ b.globalAlpha=ma; rpgWin(MB); b.globalAlpha=1; blit(HUD_Y+hudOff(),HUD_Y+hudOff()+40); }
  if(!deckGone()) drawControls();
  /* party HP, MP and EXP live in the menu; out here just the garden and the purse */
  T("Garden lvl "+G.gardenLv,14,HUD_Y+51,24,'#f0e6d2',null,true);
  T(G.coins+"c",150,HUD_Y+51,26,'#e8c34a',null,true);
  const h=harmony(), fp=SHOW_FPS&&fps.shown?fps.shown+" fps":"";
  if(h>1.001) TSfit("Harmony x"+h.toFixed(2),222,HUD_Y+51,fp?78:130,20,'#8fe07a');
  if(fp){ T(fp,LW-6,HUD_Y+51,16,'#c8d4ee','right'); fpsOnHud=true; }      /* (the FPS, when it's shown: on the HUD, not over the map: the user, Dec 20) */
  if(ma>0){ m.globalAlpha=ma; const L=wrapLines(G.msg,19,MB.w-14).slice(0,2);
    L.forEach((ln,i)=>TS(ln,MB.x+8,MB.y+(L.length>1?13:19)+i*12,19,'#ffffff')); m.globalAlpha=1; }
  b.restore(); m.restore();
}
/* the TV's (no strip: wideStrip): a message, while there's one, in a box floating at the foot of the map, in the middle, fading as it goes */
function drawMsgFloat(){
  if(G.scene==='story') return;      /* (under the talk box, whose glass it showed through; it's up again after) */
  const ma=G.msgT>0?Math.min(1,G.msgT/400):0; if(ma<=0||!G.msg) return;
  wipeBuf(); const s=wpx(13.5), W=clamp(TW(G.msg,s)+44,220,Math.min(660,SCR_W-300)), L=wrapLines(G.msg,s,W-28).slice(0,2), h=L.length>1?54:34;
  const M={x:Math.round((SCR_W-W)/2),y:VIEW_H-h-10,w:W,h};
  b.globalAlpha=ma; rpgWin(M); b.globalAlpha=1; blit(M.y-2,M.y+h+2);
  m.globalAlpha=ma; L.forEach((ln,i)=>TS(ln,M.x+W/2,M.y+(L.length>1?22:22.5)+i*19,s,'#ffffff','center')); m.globalAlpha=1;
}
/* the wide screen's: one slim strip along the bottom, the garden and purse at the left, messages after them, the menu button at the end */
function drawHudWide(){
  wipeBuf();
  const y=VIEW_H, by=y+19, S=typeof wpx==='function'?[wpx(11),wpx(11.5),wpx(10.5),wpx(11)]:[18,19,17,17];          /* (a TV's sizes: wpx, 42-wide-menus.js) */
  const h=harmony(), hx=h>1.001?TW("Harmony x"+h.toFixed(2),S[2])+18:0, g="Garden lvl "+G.gardenLv, gw=TW(g,S[0],true), c=G.coins+"c", cw=TW(c,S[1],true);
  m.save(); m.scale(SC,SC); px(m,0,y,SCR_W,WIDE_HUD,'#2b241c'); px(m,0,y,SCR_W,2,'#4a3d2e');
  px(m,SYS.x,SYS.y,SYS.w,SYS.h,'#4a3d2e'); for(let i=0;i<3;i++) px(m,SYS.x+6,SYS.y+4+i*5,15,2.4,'#cdbfa6'); m.restore();
  const x1=14+gw+20, x2=x1+cw+20, mx=x2+hx, M={x:mx,y:y+3,w:Math.min(460,SYS.x-26-mx),h:WIDE_HUD-5}, ma=G.msgT>0?Math.min(1,G.msgT/400):0;
  if(ma>0){ b.globalAlpha=ma; rpgWin(M); b.globalAlpha=1; blit(VIEW_H-2,SCREEN_H); }
  T(g,14,by,S[0],'#f0e6d2',null,true); T(c,x1,by,S[1],'#e8c34a',null,true); if(hx) T("Harmony x"+h.toFixed(2),x2,by,S[2],'#8fe07a');
  if(ma>0){ m.globalAlpha=ma; TSfit(G.msg,M.x+10,M.y+15.5,M.w-20,S[3],'#ffffff',null,false,0.7); m.globalAlpha=1; }
}
/* ---------- the pad and the A/B buttons ----------
   Drawn straight onto the screen canvas (crisp at any size) in HUD coordinates: a
   brass-rimmed wooden well with a thumb knob and engraved arrows, a gold A and a
   sage-green B that sink a little while held. */
function roundBtn(c,{cx,cy,r},cols,down){
  const y=cy+(down?1.5:0);
  c.fillStyle='rgba(0,0,0,.38)'; c.beginPath(); c.arc(cx,cy+3,r+1.5,0,7); c.fill();
  c.fillStyle='#2a1a0c'; c.beginPath(); c.arc(cx,y,r+1.6,0,7); c.fill();
  const g=c.createRadialGradient(cx-r*0.35,y-r*0.45,r*0.08,cx,y,r);
  g.addColorStop(0,cols[0]); g.addColorStop(0.55,cols[1]); g.addColorStop(1,cols[2]);
  c.fillStyle=g; c.beginPath(); c.arc(cx,y,r,0,7); c.fill();
  c.strokeStyle='rgba(255,255,255,.22)'; c.lineWidth=1; c.beginPath(); c.arc(cx,y,r-2,Math.PI*1.1,Math.PI*1.9); c.stroke();
  c.fillStyle='rgba(255,255,255,.26)'; c.beginPath(); c.ellipse(cx-r*0.12,y-r*0.46,r*0.58,r*0.28,-0.2,0,7); c.fill();
  if(down){ c.fillStyle='rgba(40,20,0,.16)'; c.beginPath(); c.arc(cx,y,r,0,7); c.fill(); }
}
function drawControls(){
  const c=m, {cx,cy,r}=PAD;
  c.save(); c.scale(SC,SC);
  /* the pad: brass rim, dark wooden well, arrows (the held one lights up), knob */
  c.fillStyle='rgba(0,0,0,.38)'; c.beginPath(); c.arc(cx,cy+3,r+4,0,7); c.fill();
  const rim=c.createLinearGradient(0,cy-r-4,0,cy+r+4);
  rim.addColorStop(0,'#d8b46a'); rim.addColorStop(0.5,'#a07a3a'); rim.addColorStop(1,'#5e4120');
  c.fillStyle='#2a1a0c'; c.beginPath(); c.arc(cx,cy,r+4.6,0,7); c.fill();
  c.fillStyle=rim; c.beginPath(); c.arc(cx,cy,r+3.4,0,7); c.fill();
  const well=c.createRadialGradient(cx,cy-r*0.35,r*0.1,cx,cy,r);
  well.addColorStop(0,'#45341f'); well.addColorStop(1,'#1d140b');
  c.fillStyle=well; c.beginPath(); c.arc(cx,cy,r,0,7); c.fill();
  c.strokeStyle='rgba(0,0,0,.45)'; c.lineWidth=2.5; c.beginPath(); c.arc(cx,cy,r-1.2,Math.PI*1.05,Math.PI*1.95); c.stroke();
  const lit=Math.hypot(padVec.x,padVec.y)>0;
  [[0,-1],[1,0],[0,1],[-1,0]].forEach(([dx,dy])=>{
    const on=lit&&(dx?Math.sign(padVec.x)===dx&&Math.abs(padVec.x)>Math.abs(padVec.y)
                    :Math.sign(padVec.y)===dy&&Math.abs(padVec.y)>=Math.abs(padVec.x));
    const ax=cx+dx*r*0.74, ay=cy+dy*r*0.74, s=5.5;
    c.fillStyle=on?'#ffe39a':'#8c7550';
    c.beginPath(); c.moveTo(ax+dx*s,ay+dy*s); c.lineTo(ax-dy*s-dx*s*0.6,ay+dx*s-dy*s*0.6);
    c.lineTo(ax+dy*s-dx*s*0.6,ay-dx*s-dy*s*0.6); c.fill();
  });
  const kx=cx+padVec.x*18, ky=cy+padVec.y*18;
  c.fillStyle='rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(kx,ky+3.5,19,17,0,0,7); c.fill();
  c.fillStyle='#3a2814'; c.beginPath(); c.arc(kx,ky,19.4,0,7); c.fill();
  const kn=c.createRadialGradient(kx-6,ky-7,2,kx,ky,19);
  kn.addColorStop(0,'#f5e2b0'); kn.addColorStop(0.5,'#c49c60'); kn.addColorStop(1,'#6e5030');
  c.fillStyle=kn; c.beginPath(); c.arc(kx,ky,18,0,7); c.fill();
  c.strokeStyle='rgba(70,45,20,.4)'; c.lineWidth=1.2; c.beginPath(); c.arc(kx,ky,11,0,7); c.stroke();
  c.fillStyle='rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(kx-4,ky-8,8,4,-0.3,0,7); c.fill();
  /* B: back / cancel, A: act / accept */
  roundBtn(c,BTNB,['#eef6dc','#93b27c','#4a663a'],btnBHeld);
  roundBtn(c,BTN,['#fff4cc','#e4b250','#8e5c1a'],btnHeld);
  c.restore();
  const ay=BTN.cy+(btnHeld?1.5:0), by=BTNB.cy+(btnBHeld?1.5:0);
  T("A",BTN.cx,ay+8.6,60,'rgba(255,244,210,.7)','center',true);
  T("A",BTN.cx,ay+7.8,60,'#5a3610','center',true);
  T("B",BTNB.cx,by+6.3,42,'#2c3f22','center',true);
  T("B",BTNB.cx,by+5.5,42,'#f6fbef','center',true);
}
/* the deck along the bottom of the screen for the scenes without the garden's HUD */
function drawDeck(){
  m.save(); m.setTransform(1,0,0,1,0,EXTRA*SC);
  const y0=LH-DECK_H;
  m.fillStyle='#2b241c'; m.fillRect(0,y0*SC,LW*SC,DECK_H*SC);
  m.fillStyle='rgba(255,235,200,.035)';
  for(let i=0;i<6;i++) m.fillRect(0,(y0+12+i*19)*SC,LW*SC,SC);       /* faint wood grain */
  m.fillStyle='#4a3d2e'; m.fillRect(0,y0*SC,LW*SC,3*SC);
  m.fillStyle='rgba(0,0,0,.3)'; m.fillRect(0,(y0+3)*SC,LW*SC,2*SC);
  drawControls();
  m.restore();
}
/* a big window over the scene (the talk box, the stall...): the same blue as everywhere
   (rpgWin), nearly solid so the clock and the like don't show through */
function panel(x,y,w,h){ rpgWin({x,y,w,h},0.95); }
/* The menu cursor is the flute you have equipped (its big art), laid at a slight
   tilt with a warm glow and bobbing beside the highlighted row; tipX is where its
   foot ends, y the row's middle. FLUTE_PTR holds each flute's centre, the angle of
   its mouthpiece-to-foot line (degrees) and its length, in flutes_big.png cells (FLUTE_PTR,
   with FLUTE_META and FLBIG_META, are made by tools/build_art.py into js/data/art.js). */
const PTR_LEN=30, PTR_TILT=-14*Math.PI/180;
function fluteCursor(tipX,y){
  if(!IMG_FLBIG.complete||!IMG_FLBIG.naturalWidth) return;
  const fi=Math.max(0,FLUTE_META.order.indexOf(G.flute||'recorder'));
  const [cx,cy,ang,len]=FLUTE_PTR[fi], bob=Math.sin(G.t/170)*1.6;
  const mx=tipX+bob-Math.cos(PTR_TILT)*PTR_LEN/2, my=y-Math.sin(PTR_TILT)*PTR_LEN/2;
  b.save();
  const g=b.createRadialGradient(mx,my,0,mx,my,PTR_LEN*0.6);
  g.addColorStop(0,'rgba(255,214,110,.6)'); g.addColorStop(1,'rgba(255,214,110,0)');
  b.fillStyle=g; b.beginPath(); b.ellipse(mx,my,PTR_LEN*0.6,PTR_LEN*0.3,PTR_TILT,0,7); b.fill();
  b.translate(mx,my); b.rotate(PTR_TILT-ang*Math.PI/180);
  const s=PTR_LEN/len; b.scale(s,s); b.imageSmoothingEnabled=true;
  b.shadowColor='rgba(10,15,42,.8)'; b.shadowBlur=2;      /* keeps the silver flute visible on the blue */
  b.drawImage(IMG_FLBIG,fi*FLBIG_META.cw,0,FLBIG_META.cw,FLBIG_META.ch,-cx,-cy,FLBIG_META.cw,FLBIG_META.ch);
  b.restore();
}
/* a list row in a window: a faint dark band; the highlighted one is lit (like winCursor)
   with the flute cursor in its first ROW_PAD px, where row content starts */
const ROW_PAD=34;
function menuRow(x,y,w,h,sel,off){
  b.fillStyle=sel?'rgba(150,180,255,.32)':off?'rgba(10,15,42,.18)':'rgba(10,15,42,.32)';
  b.beginPath(); b.roundRect(x,y,w,h,4); b.fill();
  if(sel){ b.strokeStyle='rgba(255,224,138,.7)'; b.lineWidth=1; b.beginPath(); b.roundRect(x+0.5,y+0.5,w-1,h-1,4); b.stroke(); fluteCursor(x+30,y+h/2); }
}
/* a tab along the top of a menu; the open one is lit and stands a little taller */
function tabPill(x,y,w,h,sel){
  if(sel){ rpgWin({x,y,w,h}); b.fillStyle='rgba(255,214,110,.3)'; b.beginPath(); b.roundRect(x+3,y+3,w-6,h-6,4); b.fill(); }
  else { b.fillStyle='rgba(10,15,42,.45)'; b.beginPath(); b.roundRect(x,y+3,w,h-3,5); b.fill();
    b.strokeStyle='rgba(200,212,255,.35)'; b.lineWidth=1; b.beginPath(); b.roundRect(x+0.5,y+3.5,w-1,h-4,5); b.stroke(); }
}
/* a button in a window (Buy, Yes / No): lit when it's the one picked, dim when it can't be used */
function winButton(x,y,w,h,on,off){
  b.fillStyle=off?'rgba(10,15,42,.35)':on?'rgba(255,214,110,.38)':'rgba(150,180,255,.22)';
  b.beginPath(); b.roundRect(x,y,w,h,6); b.fill();
  b.strokeStyle=off?'rgba(200,212,255,.25)':on?'rgba(255,224,138,.9)':'rgba(200,212,255,.55)'; b.lineWidth=1.2;
  b.beginPath(); b.roundRect(x+0.5,y+0.5,w-1,h-1,6); b.stroke();
}
/* Shop pictures (assets/sprites/shop_items.webp, keyed by lower-case item name) load the
   first time a menu needs them. drawShopPic fits one into a box centred on cx,cy. */
let IMG_SHOPART=null;
function shopArtImg(){
  if(!IMG_SHOPART) IMG_SHOPART=fetchImg(ASSET_SHOPART);          /* (tried again if it fails: without it every item's picture was a plain dot till the page was reloaded) */
  if(!IMG_SHOPART.complete||!IMG_SHOPART.naturalWidth) return null; if(!IMG_SHOPART._cut) cutSheet(IMG_SHOPART,Object.values(SHOP_ART).map(r=>[r]),true); return IMG_SHOPART;
}
/* one of them cut out on its own, for what's drawn on a map every frame (the chests, the notice board): the whole sheet is 74 MB unpacked */
const SHOP_CUT={};
function shopCut(key){ const r=SHOP_ART[key], im=shopArtImg(); if(SHOP_CUT[key]||!r||!im) return SHOP_CUT[key]||null;
  const c=document.createElement('canvas'); c.width=r[2]; c.height=r[3]; c.getContext('2d').drawImage(im,r[0],r[1],r[2],r[3],0,0,r[2],r[3]); return SHOP_CUT[key]=c; }
/* a party member's portrait, or a townsperson's by lower-case name (Kaitlyn's comes with
   the game; the others load when first needed); null until it has arrived */
const PORTRAIT_IMG={};
/* the new townsfolk's faces: 'standing' (head and shoulders from their standing picture, as they
   look about town: the user's pick, Dec 3, 2026) or 'portrait' (their own portrait, where they
   have one: ?faces=portrait) */
const FOLK_FACE=/[?&]faces=portrait/.test(location.search)?'portrait':'standing';
function portraitImg(id){
  if(id==='phil'&&G&&G.area!=='bar') id='phil-no-drink';          /* (only behind his bar has he a drink in his hand: the user's yes, Dec 24) */
  if(typeof nbFaceFor==='function'){ const f=nbFaceFor(id); if(f) return f; }       /* (in her Nightbloom outfit: its portrait, for every face of hers: 73-nightbloom.js) */
  if(id==='kaitlyn-bikini-battle'){ const base=styleBase('ptbikinibattle'), B=styledImg('ptbikinibattle',base); return B!==base&&B.naturalWidth?B:portraitImg('kaitlyn'); }   /* (her battle face in her bikini, for her cut-ins; her calm one till it's made) */
  if(id==='kaitlyn'&&typeof suited==='function'&&suited()&&typeof styledImg==='function'){   /* in her bikini: her portrait in it (portrait_bikini, painted in her bikini's colour: 36-style.js) */
    const B=styledImg('ptbikini',IMG_PT_BIKINI); if(B!==IMG_PT_BIKINI&&B.naturalWidth) return B; }   /* (never its plain lime: her usual one till it's made) */
  if(id==='kaitlyn'){ const PT=kaitImg(IMG_PT,'pt'); return PT.complete&&PT.naturalWidth?PT:null; }
  /* (her faces in her Red Flannel: their own copies, RED_FACES) */
  if(kaitRed()&&typeof RED_FACES!=='undefined'&&RED_FACES.includes(id)){ const k=id+'_red';
    if(!PORTRAIT_IMG[k]){ PORTRAIT_IMG[k]=new Image(); PORTRAIT_IMG[k].src='assets/sprites/portrait_'+id+'_red.png'; }
    const im=PORTRAIT_IMG[k]; if(im.complete&&im.naturalWidth) return kaitFace(id,im); }
  const FF=typeof FOLK_FACES!=='undefined'&&FOLK_FACES[id];       /* (the townsfolk with their own art: 33-folk.js) */
  const src=(FF&&(FF[FOLK_FACE]||FF.standing||FF.portrait))||ASSET_PORTRAITS[id]||(typeof PARTY_PORTRAITS!=='undefined'&&PARTY_PORTRAITS.includes(id)&&'assets/sprites/portrait_'+id+'.png')
    ||(typeof PEOPLE_PORTRAITS!=='undefined'&&PEOPLE_PORTRAITS[id]);
  if(!src) return null;
  if(!PORTRAIT_IMG[id]) PORTRAIT_IMG[id]=fetchImg(src);
  const im=PORTRAIT_IMG[id]; return im.complete&&im.naturalWidth?kaitFace(id,im):null;
}
/* (they have a picture, loaded or still on its way: no stand-in figure in its place meanwhile, which flashed up on Bella's first line: Dec 20) */
const hasFace=id=>typeof FOLK_FACES!=='undefined'&&!!FOLK_FACES[id]||!!ASSET_PORTRAITS[id]||typeof PARTY_PORTRAITS!=='undefined'&&PARTY_PORTRAITS.includes(id)||typeof PEOPLE_PORTRAITS!=='undefined'&&!!PEOPLE_PORTRAITS[id];
/* one of her expressions in her outfit from the boutique (36-style.js) */
const kaitFace=(id,im)=>{ if(!/^kaitlyn-/.test(id)||typeof styledImg!=='function') return im;
  const s=styledImg('face:'+id,im); if(s!==im||!styleWanted('face:'+id)) return s;
  const PT=kaitImg(IMG_PT,'pt'); return PT===IMG_PT?s:PT; };        /* (that face isn't made in her outfit yet: her usual one, which is, never her own clothes) */
function drawShopPic(key,cx,cy,bw,bh){
  if(typeof key==='string'&&key.startsWith('wd_')) return typeof drawWardIcon==='function'&&drawWardIcon(key,cx,cy,bw,bh);   /* (a Wardrobe item recoloured: 35-boutique.js) */
  const r=SHOP_ART[key], cut=shopCut(key), img=cut||shopArtImg(); if(!r||!img) return false;
  const [sx,sy,w,h]=cut?[0,0,r[2],r[3]]:r, s=Math.min(1,bw*SC/w,bh*SC/h);
  b.save(); b.scale(1/SC,1/SC); b.imageSmoothingEnabled=true;
  b.drawImage(img,sx,sy,w,h,Math.round(cx*SC-w*s/2),Math.round(cy*SC-h*s/2),w*s,h*s);
  b.restore(); return true;
}
/* Timed effects (coffee, snacks) as small window pills stacked in the bottom-left of
   the garden view, each with a coloured dot and the seconds left. */
const BUFFS=[['coffeeT','Perky Step','#a8682a'],['snackT','Quick feet','#5aa347'],
             ['calmT','Calm garden','#5a9ad8'],['lureT','Pest lure','#c0563a']];
/* (and the ones timed in the game's minutes: MIN_BUFFS, 26-items.js) */
const activeBuffs=()=>BUFFS.filter(([k])=>G[k]>0).concat(MIN_BUFFS.filter(([k])=>G[k]>0).map(([k,n,c])=>[k,n,c,true]));
const buffText=([k,name,,min])=>name+" "+(k==='coldT'?G.player.hp+" HP":min?minText(G[k]):Math.ceil(G[k]/1000)+"s");
function drawBuffsBack(){ if(clockHidden()) return;
  activeBuffs().forEach(([k,name,col],i)=>{
    const w=TW(name+(k.endsWith('Min')||k.startsWith('clock')?" 0h 00m":k==='coldT'?" "+G.player.maxhp+" HP":" 000s"),16,true)+20, x=5, y=VIEW_H-24-i*20;
    rpgWin({x,y,w,h:16},CLOCK_GLASS);
    b.fillStyle=col; b.beginPath(); b.arc(x+9,y+8,3.2,0,7); b.fill();
  });
}
function drawBuffsText(){ if(clockHidden()) return;
  activeBuffs().forEach((B_,i)=>{
    TS(buffText(B_),5+16,VIEW_H-24-i*20+11.5,16,WIN_TXT.title,'left',true);
  });
}
/* small key reminder along the bottom of a menu */
/* keyboard hints show on computers only; touch screens get touchTxt, if any */
function keyHint(txt,x,y,touchTxt){ const t=padOn()?padWords(txt):IS_TOUCH?touchTxt:txt; if(t) TS(t,x,y,15,WIN_TXT.dim,'center'); }
function dim(){ fillScreen(b,'#0d1410',.76); }
/* the garden (no one in it) filling the screen behind a menu */
function drawWorldStatic(){
  const cam=camera();
  b.save(); b.setTransform(SC,0,0,SC,0,0);
  const cw=DRAW_W; DRAW_W=SCR_W;
  b.save(); b.beginPath(); b.rect(0,0,SCR_W,VIEW_H); b.clip();
  b.save(); b.scale(ZV,ZV); drawMap(cam); b.restore();
  tintView(b); b.restore();
  px(b,0,VIEW_H,SCR_W,SCREEN_H-VIEW_H,'#2b241c'); DRAW_W=cw;
  b.restore();
}
