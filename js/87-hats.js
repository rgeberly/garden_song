/* ================================================================
   SANTA HATS (Christmas; Dec 23, 2026; the user's list: "party members wear santa hats")
   Who has one on is hatOn's to say (86-christmas.js): everyone on Christmas Eve and Christmas Day, and Kaitlyn's all winter if she
   likes (santaRow: a row in the Wardrobe, G.style.wear.santa, 1 on, 0 off, unset: with everyone else's).
   HATS (js/data/hats.js, from python tools/build_hats.py) says, for every frame of every sheet they're drawn from, which hat (already
   sized and turned, in one small sheet) goes where in it; by hand in tools/hats_hand.py. A frame that isn't in it has no hat: the
   villagers under umbrellas, Kaitlyn changing or in her bikini, any sheet built since (run build_hats.py again after rebuilding one).
   How: the functions that draw them (hatted, below) run with the canvas's own drawImage swapped for hatDraw, which draws the frame and
   then its hat in the very same place, scale and turn, so it goes along with everything: her outfits' rows moved and sized (f.lv), a
   flash of light, the gold outline, a prop's edge on her, see-through. Never a shadow. With no hats on nothing's swapped at all.
   A hat that takes another's place (her winter coat's, her Nightbloom bun, a villager's cap): what's over the brim is cut away first.
   Portraits (the talk box, the menu, the cards, a cut-in): a copy with a big hat on, the face moved down to make room (HATS.port),
   given out by portraitImg and portFace; it has a src of its own, so the cards are made again with it (cardKey).
   To try it: hatTest() in the console (?alltest), hatTest(false) to stop.
   ================================================================ */
let IMG_HATS=null, IMG_HATS_BIG=null, hatTick=-1, hatAny=false, hatTry=false;
const HEAD_AT=[HEAD_UP.kaitlyn,HEAD_UP.dracula], HAT_UP=16;      /* (in a fight the cursor and her shouts go over the hat: HEAD_UP, 12-battle.js) */
const hatHas=typeof HATS!=='undefined';
const hatWorn=id=>hatTry?id!=='Sister Colette'&&id!=='Panama':typeof hatOn==='function'&&!!hatOn(id);
/* anyone at all, asked once a frame; and their picture, fetched the first time */
function hatsOut(){ if(!hatHas||!G) return false; if(hatTick!==G.t){ hatTick=G.t; const k=hatWorn('kaitlyn'), i=hatWorn('ivy'); hatAny=k||i; HEAD_UP.kaitlyn=HEAD_AT[0]+(k?HAT_UP:0); HEAD_UP.dracula=HEAD_AT[1]+(i?HAT_UP:0); } if(!hatAny) return false;
  if(!IMG_HATS){ IMG_HATS=fetchImg(HATS.img); IMG_HATS_BIG=fetchImg(HATS.big[0]); } return imgOk(IMG_HATS); }
/* ---------- which hat a frame has ---------- */
const HAT_FILE={}, HAT_KEY=new WeakMap();
/* a sheet's frames by where they are in it: [who, hat, x, y, cut] */
function hatFile(f){
  if(HAT_FILE[f]!==undefined) return HAT_FILE[f];
  const kp=f==='kaitlyn_party.webp', M=new Map();             /* (her frames from party.webp, packed in a sheet of their own: RED_PARTY says where each went) */
  for(const S of Object.values(HATS.sets)) if(S.img===(kp?'party.webp':f)&&(!kp||S.who==='kaitlyn')) for(let i=0;i<S.f.length;i+=5){
    let x=S.f[i], y=S.f[i+1]; if(kp){ const q=RED_PARTY[x+','+y]; if(!q) continue; [x,y]=q; }
    M.set(x*8192+y,[S.who,HATS.spr[S.f[i+2]],S.f[i+3],S.f[i+4],S.cut]); }
  return HAT_FILE[f]=M.size?M:null;
}
const HAT_STYLED={party:'kaitlyn_party.webp',ko:'ko_kaitlyn.png'};
/* the picture's name: its file's, or for a copy made in her outfit (STYLED, 36-style.js) its set's */
function hatName(im){ let n=HAT_KEY.get(im); if(n!==undefined) return n; n=null;
  if(im.src&&typeof im.src==='string') n=decodeURIComponent(im.src.split(/[?#]/)[0].split('/').pop());
  else for(const k in STYLED) if(STYLED[k].cv===im){ n=/^(face:|pt)/.test(k)?'portrait'+({pt:'',ptsunday:'_sunday',ptcoat:'_coat',ptnb:'_nb',ptnbbattle:'_nb_battle',ptsundress:'_sundress',ptsundressbattle:'_sundress_battle'}[k]??'_'+k.replace('face:',''))+'.png':HAT_STYLED[k]||HATS.sets[k]&&HATS.sets[k].img||null; break; }
  if(n!==null) HAT_KEY.set(im,n); return n; }
/* ---------- drawn ---------- */
let hatTop=null;               /* (how high the last one came, px of the canvas: a mood over a friend's head goes above it) */
const DRAW_IMG=CanvasRenderingContext2D.prototype.drawImage;
function hatDraw(im,sx,sy,sw,sh,dx,dy,dw,dh){ 'use strict';              /* (strict: or setting these below changes `arguments` too) */
  const n=hatName(im);
  if(n&&n.startsWith('portrait')){ const p=hatFace(im,'kaitlyn'); return DRAW_IMG.apply(this,[p].concat([].slice.call(arguments,1))); }
  if(dh===undefined&&n!=='tituba_sleeping.png') return DRAW_IMG.apply(this,arguments);
  if(dh===undefined){ dx=sx; dy=sy; dw=sw; dh=sh; sx=sy=0; sw=im.naturalWidth; sh=im.naturalHeight; }              /* (a whole picture) */
  const M=n&&hatFile(n), h=M&&M.get(sx*8192+sy); if(!h||!hatWorn(h[0])) return DRAW_IMG.apply(this,arguments);
  const [,S,x,y,cut]=h, fx=dw/sw, fy=dh/sh;
  if(S[8]){ this.save(); this.beginPath(); this.rect(dx-2*fx,dy-2*fy,dw+4*fx,dh+4*fy); this.rect(dx+(x+1)*fx,dy+(y+1)*fy,(S[2]-2)*fx,(S[3]-2)*fy); this.clip('evenodd'); DRAW_IMG.apply(this,arguments); this.restore(); }              /* (Lil: a patch of her with her cap off and the hat on, in place of what's there) */
  else   if(cut){ const [bk,ft,hw,lo,le]=cut, s=S[7]?1:-1, a=S[6]*Math.PI/180, X=x+S[4], Y=y+S[5], up=-2.4*hw, lv=Math.abs(S[6])<6, e=le&&lv&&S[7]?le:-1, l=lv?-1:lo, w=hw/.58, P=[[-s*.5*w,-1],[-s*.5*w,e],[-s*.38*w,e],[-s*.38*w,-1],[s*.38*w,-1],[s*.38*w,e],[s*.5*w,e],[s*.5*w,-1],[s*hw,-1],[s*hw,l],[s*ft,l],[s*ft,up],[-s*bk,up],[-s*bk,-.3*w],[-s*.5*w,-.3*w]].map(([u,v])=>[dx+(X+u*Math.cos(a)-v*Math.sin(a))*fx,dy+(Y+u*Math.sin(a)+v*Math.cos(a))*fy]);
    this.save(); this.beginPath(); this.rect(dx,dy,dw,dh); P.forEach((p,i)=>i?this.lineTo(p[0],p[1]):this.moveTo(p[0],p[1])); this.closePath(); this.clip('evenodd'); DRAW_IMG.apply(this,arguments); this.restore(); }
  else DRAW_IMG.apply(this,arguments);
  DRAW_IMG.call(this,IMG_HATS,S[0],S[1],S[2],S[3],dx+x*fx,dy+y*fy,S[2]*fx,S[3]*fy);
  if(hatMood){ const T=this.getTransform(); hatTop=T.d*(dy+y*fy)+T.f; }
}
let hatMood=false;
/* run a drawing function with hats on whoever it draws */
const hatted=(fn,at=0)=>function(){ if(!hatsOut()) return fn.apply(this,arguments); const c=at<0?b:arguments[at]; if(!c||Object.prototype.hasOwnProperty.call(c,'drawImage')) return fn.apply(this,arguments);
  c.drawImage=hatDraw; try{ return fn.apply(this,arguments); } finally{ delete c.drawImage; } };
drawKaitlyn=hatted(drawKaitlyn); drawPose=hatted(drawPose); drawBattleRow=hatted(drawBattleRow); partyFrame=hatted(partyFrame);
drawFolk=hatted(drawFolk); drawBella=hatted(drawBella); drawDizzy=hatted(drawDizzy); portrait=hatted(portrait); drawYawn=hatted(drawYawn,-1);
const hatMooded=fn=>function(){ hatMood=true; hatTop=null; try{ return fn.apply(this,arguments); } finally{ hatMood=false; } };      /* (one that floats a mood over their head) */
drawFriendMap=hatMooded(hatted(drawFriendMap)); drawIvyMap=hatMooded(hatted(drawIvyMap)); drawTinyBird=hatted(drawTinyBird);
tinyHouseEnt=(was=>function(){ const e=was.apply(this,arguments); if(e&&hatsOut()) e.f=hatMooded(e.f); return e; })(tinyHouseEnt);
drawMood=(was=>function(c,x,y,mood){ if(hatMood&&hatTop!==null){ const T=c.getTransform(); y=Math.min(y,(hatTop-T.f)/T.d-2); } return was(c,x,y,mood); })(drawMood);
/* ---------- portraits ---------- */
let hatN=0; const HAT_FACES=new WeakMap();
/* her knit winter hat where it shows under the brim's ends, on a portrait or the doll: turned into the hair beside it, whatever its dye (a copy, made once a picture) */
let HAT_KNIT=new WeakMap();
function hatKnit(im,w,h,Q){
  let cv=HAT_KNIT.get(im); if(cv) return cv; cv=document.createElement('canvas'); cv.width=w; cv.height=h; const g=cv.getContext('2d',{willReadFrequently:true}); DRAW_IMG.call(g,im,0,0,w,h);
  const X=Q[0]*w, W=Q[2]*h, y0=Math.max(0,Math.round(Q[1]*h-W*.12)), y1=Math.round(Q[1]*h+W*.32), D=g.getImageData(0,y0,w,y1-y0), p=D.data, blue=i=>p[i+3]>60&&p[i+2]>p[i]+8&&p[i+2]>70&&p[i+2]>=p[i+1]-4, hair=i=>p[i+3]>200&&!blue(i)&&Math.max(p[i],p[i+1],p[i+2])>90;
  for(let y=0;y<y1-y0;y++) for(const s of [-1,1]){ const from=Math.round(X+s*W*.3); let last=-1;              /* (from the middle out, row by row: the last bit of hair carried on over it) */
    for(let x=from;s>0?x<Math.min(w,X+W*.6):x>Math.max(-1,X-W*.6);x+=s){ const i=(y*w+x)*4; if(blue(i)){ if(last<0){ for(let k=y;k<y1-y0&&last<0;k++){ const j=(k*w+x)*4; if(hair(j)) last=j; } if(last<0) continue; } p[i]=p[last]; p[i+1]=p[last+1]; p[i+2]=p[last+2]; } else if(hair(i)) last=i; } }
  g.putImageData(D,0,y0); HAT_KNIT.set(im,cv); return cv;
}
/* a hat put on picture im (w x h px of it, drawn at 0,0 of g), as HATS.port's Q says */
function hatPut(g,im,w,h,Q,card){ const [x,y,bw,turn,way,drop,cut]=Q; if(cut===2) im=hatKnit(im,w,h,Q); const d=Math.round(drop*h), X=x*w, Y=y*h+d, W=bw*h, a=turn*Math.PI/180, [,BW,bx,by,hw,hh,hc]=HATS.big, k=W/BW;
  g.save(); g.imageSmoothingEnabled=true; g.imageSmoothingQuality='high';
  if(cut){ g.save(); g.beginPath(); g.rect(0,0,w,h); [[-1.2,-.06],[1.2,-.06],[1.2,-2],[-1.2,-2]].forEach(([u,v],i)=>{ const p=[X+W*(u*Math.cos(a)-v*Math.sin(a)),Y+W*(u*Math.sin(a)+v*Math.cos(a))]; i?g.lineTo(...p):g.moveTo(...p); }); g.closePath(); g.clip('evenodd'); }
  DRAW_IMG.call(g,im,0,d,w,h); if(cut) g.restore();
  g.translate(X,Y); g.rotate(a); g.scale(way==='r'?-k:k,k); DRAW_IMG.call(g,IMG_HATS_BIG,0,card?hh:0,hw,card?hc:hh,-bx,-by,hw,card?hc:hh); g.restore(); }
function hatFace(im,who){
  if(!im||!hatsOut()||!hatWorn(who)||!imgOk(IMG_HATS_BIG)) return im;
  let cv=HAT_FACES.get(im); if(cv!==undefined) return cv||im;
  const n=hatName(im), m=n&&/^portrait(.*)\.png$/.exec(n), k=m&&m[1].replace('_dizzy_collar','_dizzy'), Q=m&&(HATS.port[k]||(/^(_kaitlyn.*)?$/.test(k)?HATS.port['']:null));
  if(!Q||!im.complete||!im.naturalWidth){ if(n!==null&&im.complete) HAT_FACES.set(im,null); return im; }
  const w=im.naturalWidth, h=im.naturalHeight; cv=document.createElement('canvas'); cv.width=w; cv.height=h; hatPut(cv.getContext('2d'),im,w,h,Q); cv._drop=k==='_tex'?0:(Q[5]||0)*(/dracula/.test(k)?0.5:1);
  cv.complete=true; cv.naturalWidth=w; cv.naturalHeight=h; cv.src='hat:'+(++hatN); HAT_FACES.set(im,cv); HAT_FACES.set(cv,null); HAT_KEY.set(cv,'hat'); return cv;
}
const HAT_WHO=/^(kaitlyn|ivy|tiny|tituba|tex|dracula|dizzy|bella)(-|$)/;
/* on her menu card, all of the hat: she stands a little lower and smaller there, and its bobble hangs over the brim (bobble_in, build_hats.py), or it'd be off the card's side */
const HAT_CARD={h:1.26,w:.7,x:.5}, HAT_CARDS=new WeakMap(), bareFace=portraitImg;
function hatCard(){
  const im=bareFace('kaitlyn'); if(!im||!hatWorn('kaitlyn')||!imgOk(IMG_HATS_BIG)||!im.complete||!im.naturalWidth) return null;
  let cv=HAT_CARDS.get(im); if(cv) return cv; const n=hatName(im), m=n&&/^portrait(.*)\.png$/.exec(n), Q=m&&HATS.port[m[1]]; if(!Q) return null;
  const w=im.naturalWidth, h=im.naturalHeight, d=Math.round((HAT_CARD.h-1)*h); cv=document.createElement('canvas'); cv.width=Math.round(HAT_CARD.w*w); cv.height=h+d;
  const g=cv.getContext('2d'); g.translate(Math.round((HAT_CARD.w/2-HAT_CARD.x)*w),d); hatPut(g,im,w,h,[...Q.slice(0,5),0,Q[6]],true);
  cv.complete=true; cv.naturalWidth=cv.width; cv.naturalHeight=cv.height; cv.src='hat:'+(++hatN); HAT_CARDS.set(im,cv); return cv;
}
portraitImg=(was=>function(id){ const im=was(id), m=im&&hatsOut()&&HAT_WHO.exec(id); return m?hatFace(im,m[1]):im; })(portraitImg);
portFace=(was=>function(id){ const im=was(id); if(!hatsOut()) return im; return im?hatFace(im,id):id==='kaitlyn'?hatCard():im; })(portFace);
/* ---------- the Wardrobe: Santa hat, on or off, once she has one, in the winter ---------- */
const SANTA_ROW={k:'santa',name:"Santa hat",free:true,opts:[{id:0,name:"Off",v:null},{id:1,name:"On",v:null}]};
STYLE_ROWS.push(SANTA_ROW);
const santaRow=()=>hatHas&&boutique&&boutique.mode!=='makeover'&&season()==='winter'&&G.story&&G.story.santahat&&dollOutfit().k!=='bikini'?[SANTA_ROW]:[];
const santaNow=()=>hatWorn('kaitlyn')?1:0;
openBoutique=(was=>function(){ was.apply(this,arguments); if(boutique&&boutique.mode!=='makeover'&&season()==='winter'&&G.story&&G.story.santahat) boutique.santa=boutique.sel.santa=santaNow(); })(openBoutique);
boutiqueDefault=(was=>function(){ const B=boutique; if(B.santa===undefined) return was(); const s=B.sel.santa; delete B.sel.santa; was(); if(s!==undefined&&B.sel.santa===undefined) B.sel.santa=B.santa; })(boutiqueDefault);
/* (left as it was, it isn't kept as a choice of hers: with everyone's at Christmas it comes off with everyone's) */
boutiqueBuy=(was=>function(){ const B=boutique, W=B&&B.santa!==undefined?styleWear():null, w=W?W.santa:undefined;
  if(W&&B.sel.santa===B.santa){ if(w===undefined) delete B.sel.santa; else B.sel.santa=w; } else if(W) W.santa=B.santa;              /* (changed: what's on her now said outright, as never picked counts as Off there) */
  was(); if(W&&boutique){ if(w===undefined) delete W.santa; else W.santa=w; } if(boutique&&boutique.santa!==undefined&&boutique.sel.santa===undefined) boutique.sel.santa=boutique.santa; })(boutiqueBuy);
/* the doll and her face there, in the hat if it's picked, each placed for the picture that's shown (another outfit's comes a moment after it's picked) */
let dollHatK='';
dollRedraw=(was=>function(){ was.apply(this,arguments); HAT_KNIT=new WeakMap(); dollHatK=typeof dollInNb==='function'&&dollInNb()?'nb':dcDoll()||''; })(dollRedraw);
function hatDoll(im,x,y,w,h){
  const B=boutique, on=B&&(B.sel.santa!==undefined?B.sel.santa===1:hatWorn('kaitlyn'))&&!DOLL.inBikini; if(!on||!IMG_HATS_BIG||!imgOk(IMG_HATS_BIG)) return DRAW_IMG.apply(this,arguments);
  const body=im===DOLL_CV.body, k=body?dollHatK:im===DOLL.nbPt?'nb':im===DOLL.dcPt?DOLL.dcPtOf:'', Q=HATS.port[body?'#'+(k||'body'):k?'_'+k:'']; if(!Q) return DRAW_IMG.apply(this,arguments);
  this.save(); this.translate(x,y); this.scale(w/im.width,h/im.height); hatPut(this,im,im.width,im.height,Q); this.restore();
}
drawBoutique=(was=>function(dt){ if(!hatHas||!boutique||!(boutique.sel.santa===1||hatWorn('kaitlyn'))) return was(dt); if(!IMG_HATS_BIG) IMG_HATS_BIG=fetchImg(HATS.big[0]);
  b.drawImage=function(im){ return im===DOLL_CV.body||im===DOLL_CV.face||im===DOLL.nbPt||im===DOLL.dcPt?hatDoll.apply(this,arguments):DRAW_IMG.apply(this,arguments); }; try{ return was(dt); } finally{ delete b.drawImage; } })(drawBoutique);
/* a game opened at Christmas waits for them, a moment at most, so no hat pops on */
let hatWait=0;
areaReady=(was=>function(){ if(!was()) return false; if(hatsOut()||!hatAny) return true; hatWait=hatWait||performance.now(); return performance.now()-hatWait>4000; })(areaReady);
function hatTest(on=true){ hatTry=!!on; hatTick=-1; if(on&&G){ G.story.santahat=1; } return on?"Hats on everyone.":"Hats off (but for whoever really has one on)."; }
