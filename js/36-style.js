/* ---------- Kaitlyn in her outfit: what she's bought and wears at the boutique (G.style.wear,
   35-boutique.js) on every picture of her: walking and running, in battle, in the talk box, in her
   bikini and changing (the user, Dec 14). Each picture set has a map of her parts, frame by frame
   (tools/build_style.py: <name>_parts.png; js/data/style.js STYLE_SETS, keyed as RED_IMG is), and is
   recoloured here as the doll is (dollDress's way: the flannel made solid and the freckles faded or
   deepened first, then the skin, then each part tinted keeping its shading, in Lab), once for each
   outfit, a slice at a time so nothing stalls (styleBuild). kaitImg (00-core.js) asks styledImg for
   the recoloured set and draws the plain one until it's ready, so the map's sets are made before the
   world shows (styleReady, in areaReady), the battle's when it's readied (prebakeBattle), the rest
   when first wanted. (Her Red Flannel is now a tint like any flannel.)
   In her bikini only her hair, eyes, skin and freckles change. ---------- */
const STYLED={};                    /* by set: {sig, cv: the newest made, base, busy} */
const SUIT_PARTS=['skin','freckles','hair','eyes','bikini','lips','glasses','blush'];
const STYLE_ONLY={bikini:SUIT_PARTS, bikiniswim:SUIT_PARTS, bikinirun:SUIT_PARTS, ptbikini:SUIT_PARTS, ptbikinibattle:SUIT_PARTS, batlbikini:SUIT_PARTS, kobikini:SUIT_PARTS};
/* her battle sheet in her bikini (tools/build_battle_bikini.py): loaded when first wanted (00-core.js batlRow) */
const IMG_BATL_BIKINI=new Image();
/* her portrait in her bikini (tools/build_doll.py, from the lime bikini reference), for the menu while she wears it (portraitImg) */
const IMG_PT_BIKINI=fetchImg('assets/sprites/portrait_bikini.png');
const IMG_PT_BIKINI_BATTLE=new Image();      /* (and her battle face in it, for her cut-ins: loaded when first wanted) */
/* which clothes a set shows: her bikini's sets its own rows, Nightbloom's theirs, and so on; hair, eyes, skin and freckles are everybody's. So a new flannel
   doesn't have her bikini's pictures made again, nor the other way about, and a set that wouldn't look any different is drawn as it is (Jan 1, 2027: changing took 20 s) */
const styleFit=k=>{ const u=STYLE_ONLY[k]; return !u?'everyday':u===SUIT_PARTS?'bikini':typeof NB_USE!=='undefined'&&u===NB_USE?'nightbloom':/sundress/.test(k)?'sundress':'-'; };
const styleSel=k=>{ const W=G.style&&G.style.wear||{}, f=styleFit(k), o={}; STYLE_ROWS.forEach(r=>{ if((!r.outfit||r.outfit===f)&&r.k!=='santa'&&W[r.k]!==undefined&&W[r.k]!==null) o[r.k]=W[r.k]; }); return o; };   /* (her Santa hat is put on as she's drawn: 87-hats.js) */
const styleChanged=k=>{ if(!G.style) return false; const W=styleWear(), f=styleFit(k); return STYLE_ROWS.some(r=>!r.free&&r.k!=='santa'&&(!r.outfit||r.outfit===f)&&styleVal(r.k,W)!==null); };
const styleOn=()=>{ if(!G.style) return false; const W=styleWear(); return STYLE_ROWS.some(r=>!r.free&&styleVal(r.k,W)!==null); };   /* (a Length alone, bare-legged, is nothing) */   /* (anything but her own look) */
/* a set with her lime bikini in it (STYLE_LIME: her height there) is always made, as the lime's never shown */
const styleLime=k=>typeof STYLE_LIME!=='undefined'&&STYLE_LIME[k]||0;
const styleWanted=k=>styleChanged(k)||!!styleLime(k)||typeof nbSet==='function'&&nbSet(k);      /* (and her Nightbloom sets: their key colours are never shown, 73-nightbloom.js) */
const styleSig=k=>JSON.stringify([styleSel(k),kaitRed()&&!STYLE_ONLY[k]]);
let KAIT_PARTY=null;                /* (her frames from party.webp, packed as her Red Flannel's are: RED_PARTY) */
function kaitPartyImg(){ if(!KAIT_PARTY){ KAIT_PARTY=fetchImg('assets/sprites/kaitlyn_party.webp'); } return KAIT_PARTY; }
/* the picture a set is made from: her own, or her Red Flannel's while she wears it */
function styleBase(k){
  if(typeof nbBase==='function'){ const n=nbBase(k); if(n) return n; }
  if(/^face:/.test(k)){ const id=k.slice(5), red=kaitRed()&&typeof RED_FACES!=='undefined'&&RED_FACES.includes(id), key=red?id+'_red':id;   /* (her expressions: portraitImg's own pictures) */
    if(!PORTRAIT_IMG[key]){ PORTRAIT_IMG[key]=new Image(); PORTRAIT_IMG[key].src='assets/sprites/portrait_'+key+'.png'; }
    return PORTRAIT_IMG[key]; }
  if(k==='bikinirun'&&!IMG_BIKINI_RUN.src&&typeof BIKINI_RUN_META!=='undefined'&&BIKINI_RUN_META) IMG_BIKINI_RUN.src=BIKINI_RUN_META.img;   /* (loaded when first wanted) */
  if(k==='batlbikini'&&!IMG_BATL_BIKINI.src&&typeof BATL_BIKINI_META!=='undefined') IMG_BATL_BIKINI.src='assets/sprites/battle_bikini.png';
  if(k==='ptbikinibattle'&&!IMG_PT_BIKINI_BATTLE.src) IMG_PT_BIKINI_BATTLE.src='assets/sprites/portrait_bikini_battle.png';
  const own={anim:IMG_ANIM,run:IMG_RUN,batl:IMG_BATL,pose:IMG_POSE,pt:IMG_PT,bikini:IMG_BIKINI,bikiniswim:IMG_BIKINI_SWIM,bikinirun:IMG_BIKINI_RUN,ptbikini:IMG_PT_BIKINI,ptbikinibattle:IMG_PT_BIKINI_BATTLE,batlbikini:IMG_BATL_BIKINI,
    moves:kaitMovesImg(),swimin:SWIM_IMG.in&&SWIM_IMG.in.img,swimout:SWIM_IMG.out&&SWIM_IMG.out.img,party:kaitPartyImg(),ko:koKait(),mapkick:k==='mapkick'?mapKickImg0():null,inbed:k==='inbed'?inBedImg():null,kobikini:k==='kobikini'?koBikini():null}[k];
  return kaitRed()&&typeof redOk==='function'&&redOk(k)?RED_IMG[k]:own;
}
/* the recoloured set for k (from base), or base until it's made */
function styledImg(k,base){
  if(!base||typeof STYLE_SETS==='undefined'||!STYLE_SETS[k]||!styleWanted(k)) return base;
  const S=STYLED[k]||(STYLED[k]={}), sig=styleSig(k);
  if(S.sig===sig&&S.cv&&S.base===base) return S.cv;
  if(S.failed===sig) return base;
  styleQueue(k,base);
  return S.cv&&S.base===base?S.cv:base;             /* (the last outfit's while the new one's made: never a flash of the plain one) */
}
/* make sure these sets are made (or being made); true when they all are */
/* an outfit's picture worn in its own colours needs no painting, but it has to have come (Jan 1, 2027: it counted as ready at once, so on a slow line she came out of
   "Changing..." in her flannel, or took a step where her kick should be). One that's been given up on isn't waited for; her everyday ones are in from the start */
const stylePlainIn=k=>{ const im=typeof nbBase==='function'&&nbBase(k); return !im||im.complete&&(im.naturalWidth>0||im._n>=8); };
function styleReady(keys){
  if(typeof STYLE_SETS==='undefined') return true;
  return keys.map(k=>{ if(!STYLE_SETS[k]) return true; if(!styleWanted(k)) return stylePlainIn(k);       /* (every one asked for, not just the first not made) */ const base=styleBase(k);
    if(!base||!(base.complete&&base.naturalWidth)) return false;
    const S=STYLED[k]; if(S&&S.sig===styleSig(k)&&S.cv&&S.base===base) return true;
    if(S&&S.failed===styleSig(k)) return true;          /* (one that couldn't be made: drawn plain, not waited for) */
    styleQueue(k,base); return false; }).every(Boolean);
}
/* this set made in the outfit she wears now (or not wanted: drawn as it is) */
function styleMade(k){
  if(typeof STYLE_SETS==='undefined'||!STYLE_SETS[k]||!styleWanted(k)) return true;
  const S=STYLED[k], base=styleBase(k);
  if(S&&S.failed===styleSig(k)) return true;
  if(S&&S.cv&&S.sig===styleSig(k)&&S.base===base) return true;
  if(base&&base.src) styleQueue(k,base); return false;
}
/* the sets her changing in or out of her bikini leads to: all made before she's seen in them (updatePoolSeq) */
const SUIT_SETS={in:['swimin','bikini','bikiniswim','bikinirun','batlbikini','kobikini','ptbikini','ptbikinibattle'],out:['swimout','anim','run']};
function suitSetsReady(way){
  if(way==='in'){ styleBase('bikinirun'); styleBase('batlbikini'); styleBase('kobikini'); styleBase('ptbikinibattle'); }      /* (their pictures fetched) */
  return SUIT_SETS[way].map(k=>styleMade(k)).every(Boolean);
}
/* how many of these sets are made in the outfit she wears now (0 to 1), asking for the rest */
function styleProgress(keys){
  if(typeof STYLE_SETS==='undefined') return 1;
  const ks=keys.filter(k=>STYLE_SETS[k]&&(styleWanted(k)||!stylePlainIn(k))); if(!ks.length) return 1;
  styleReady(ks);
  return ks.filter(k=>{ if(!styleWanted(k)) return stylePlainIn(k); const S=STYLED[k], base=styleBase(k); return S&&(S.failed===styleSig(k)||S.cv&&S.sig===styleSig(k)&&S.base===base); }).length/ks.length;
}
/* ---- making them, one at a time ---- */
const STYLE_Q=[]; let styleBusy=false;
function styleQueue(k,base){
  const sig=styleSig(k);
  if(STYLE_Q.some(j=>j.k===k&&j.sig===sig&&j.base===base)) return;
  const S=STYLED[k]||(STYLED[k]={}); if(S.busy===sig+'|'+(base&&base.src)) return;
  for(let i=STYLE_Q.length-1;i>=0;i--) if(STYLE_Q[i].k===k) STYLE_Q.splice(i,1);
  STYLE_Q.push({k,base,sig}); styleParts(k); if(!styleBusy) styleNext();          /* (its parts map on its way while the ones before it are made) */
}
const stylePartsImg={};
function styleParts(k){ if(stylePartsImg[k]) return; const im=new Image(); im._gone=()=>{ im.failed=true; }; fetchImg('assets/sprites/'+STYLE_SETS[k],im); stylePartsImg[k]=im;
  const mx=typeof NB_MIX!=='undefined'&&NB_MIX[k]; if(mx){ const m=im.mix=new Image(); m._gone=()=>{ im.failed=true; }; fetchImg('assets/sprites/'+mx,m); } }
function styleNext(){
  const j=STYLE_Q.shift(); if(!j){ styleBusy=false; return; } styleBusy=true;
  const S=STYLED[j.k]||(STYLED[j.k]={}); S.busy=j.sig+'|'+(j.base&&j.base.src);
  const fail=e=>{ if(e) console.error(e); S.failed=j.sig; S.busy=null; styleNext(); };   /* (drawn plain then, not tried again for this outfit) */
  const go=()=>{ const P=stylePartsImg[j.k];
    if(P.failed){ fail(new Error('no '+STYLE_SETS[j.k])); return; }
    if(!(j.base.complete&&j.base.naturalWidth)||!(P.complete&&P.naturalWidth)||P.mix&&!(P.mix.complete&&P.mix.naturalWidth)){ setTimeout(go,40); return; }
    styleBuild(j.k,j.base,P,JSON.parse(j.sig)[0]||{},j.sig).then(cv=>{
      if(cv&&styleSig(j.k)===j.sig){ S.cv=cv; S.sig=j.sig; S.base=j.base; S.failed=null; }
      S.busy=null; styleNext(); }).catch(fail); };
  styleParts(j.k); go();
}
/* a slice at a time: while she's behind the curtain (or the screen's dark, loading) big ones with no wait between, so it's soon over; while she's playing small ones, so a
   frame still fits beside each (a page in the background only gets a timer a second, so there it's always the other way) */
const styleHurry=()=>!!G.changing||G.scene!=='world'&&G.scene!=='battle'||document.hidden, STYLE_SLICE=()=>styleHurry()?22:7;
const styleYield=()=>new Promise(r=>{ if(!styleHurry()){ setTimeout(r,0); return; } const c=new MessageChannel(); c.port1.onmessage=()=>{ c.port1.close(); r(); }; c.port2.postMessage(0); });
/* one set in this outfit: dollDress's way over a whole sheet, by each part's pixels */
async function styleBuild(k,base,partsIm,sel,sig,anyone){       /* (anyone: a look not hers, never thrown away: Ruby's, 35-boutique.js) */
  const W=base.naturalWidth, H=base.naturalHeight;
  const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const g=cv.getContext('2d',{willReadFrequently:true});
  g.drawImage(base,0,0); const img=g.getImageData(0,0,W,H); let d=img.data;
  const pc=document.createElement('canvas'); pc.width=W; pc.height=H; const pg=pc.getContext('2d',{willReadFrequently:true});
  pg.drawImage(partsIm,0,0,W,H); let P=pg.getImageData(0,0,W,H).data;
  /* a set whose edge pixels are two parts mixed (NB_MIX; tools/nb_hires.py): its map's green is the second part and its blue how much is
     the first, the second colours beside it one after another. They're painted as more pixels, after the sheet's own, and mixed at the end */
  let mixed=null, N0=W*H, NX=N0;
  if(partsIm.mix){ const M=partsIm.mix, mw=M.naturalWidth, mh=M.naturalHeight, mc=document.createElement('canvas'); mc.width=mw; mc.height=mh;
    const mg=mc.getContext('2d',{willReadFrequently:true}); mg.drawImage(M,0,0); const m=mg.getImageData(0,0,mw,mh).data;
    let n=0; for(let i=0;i<N0;i++) if(P[i*4+2]<255) n++;
    NX=N0+n; mixed=new Int32Array(n); const D=new Uint8ClampedArray(NX*4), Q=new Uint8Array(NX*4); D.set(d); let j=0;
    for(let i=0;i<N0;i++){ Q[i*4]=P[i*4]; if(P[i*4+2]<255){ const x=(N0+j)*4, y=j*4; D[x]=m[y]; D[x+1]=m[y+1]; D[x+2]=m[y+2]; D[x+3]=255; Q[x]=P[i*4+1]; Q[x+1]=P[i*4+2]; mixed[j++]=i; } }
    d=D; P=Q; mc.width=mc.height=0; }
  const only=STYLE_ONLY[k], red=!anyone&&kaitRed()&&!only&&base!==STYLE_PLAIN(k), use=p=>(!only||only.includes(p))&&!(red&&['plaid','cuff'].includes(p));
  const opt=key=>styleVal(key,sel);
  /* each part's pixels */
  const ids={}; STYLE_PARTS.forEach((p,i)=>ids[p]=i+1);
  const counts=new Int32Array(STYLE_PARTS.length+1);
  const NP=STYLE_PARTS.length;                       /* (a part it doesn't know is left as it is) */
  for(let i=0;i<NX;i++){ const p=P[i*4]; if(p&&p<=NP&&d[i*4+3]>0) counts[p]++; }
  const px={}; STYLE_PARTS.forEach((p,i)=>px[p]=new Int32Array(counts[i+1]));
  const fill=new Int32Array(STYLE_PARTS.length+1);
  for(let i=0;i<NX;i++){ const p=P[i*4]; if(p&&p<=NP&&d[i*4+3]>0) px[STYLE_PARTS[p-1]][fill[p]++]=i; }
  await styleYield();
  let t0=performance.now();
  const lab=new Map(), labOf=i=>{ const key=(d[i*4]<<16)|(d[i*4+1]<<8)|d[i*4+2]; let v=lab.get(key); if(!v) lab.set(key,v=toLab(d[i*4],d[i*4+1],d[i*4+2])); return v; };
  const put=(i,c)=>{ d[i*4]=c[0]; d[i*4+1]=c[1]; d[i*4+2]=c[2]; };
  const each=async(arr,f)=>{ if(!arr) return; for(let j=0;j<arr.length;j++){ f(arr[j]); if((j&1023)===0&&performance.now()-t0>STYLE_SLICE()){ await styleYield(); t0=performance.now(); } } };
  /* the freckles faded or deepened (toward the skin under them: the parts map's blue), and foundation: the blush evened out to her skin */
  const fr=opt('freckles');
  if(fr&&use('freckles')) await each(px.freckles,i=>{ if(!P[i*4+2]) return; const l=labOf(i), no=P[i*4+2]*100/255; put(i,fromLab(no+(l[0]-no)*fr.fr,l[1],l[2])); });
  if(fr&&fr.blush===0&&px.blush&&px.blush.length&&use('blush')){ let n=0,sa=0,sb=0;
    for(let j=0;j<px.skin.length;j+=7){ const l=labOf(px.skin[j]); if(l[0]>60){ sa+=l[1]; sb+=l[2]; n++; } }
    if(n){ const ma=sa/n, mb=sb/n; await each(px.blush,i=>{ const l=labOf(i); put(i,fromLab(Math.min(100,l[0]+2),ma+(l[1]-ma)*0.15,mb+(l[2]-mb)*0.3)); }); } }
  const sk=opt('skin');
  if(sk&&use('skin')){ const f=i=>{ const l=labOf(i); put(i,fromLab(l[0]*sk[0],l[1]+sk[1],l[2]+sk[2])); };
    for(const part of ['skin','freckles','blush','lips','legs']) await each(px[part],f); }
  /* each part tinted, keeping its shading: around the new colour by how far each was from the part's average */
  const tint=async(part,rgb,contrast,keep)=>{ const A=px[part]; if(!A||!A.length||!use(part)) return;
    let sL=0,sa=0,sb=0; await each(A,i=>{ const l=labOf(i); sL+=l[0]; sa+=l[1]; sb+=l[2]; });
    const n=A.length, m=[sL/n,sa/n,sb/n], t=toLab(rgb[0],rgb[1],rgb[2]), memo=new Map();
    await each(A,i=>{ const key=(d[i*4]<<16)|(d[i*4+1]<<8)|d[i*4+2]; let c=memo.get(key);
      if(!c){ const p=labOf(i), w=tintTakes(p[0],part), u=1-w;            /* (her black lines stay black: 35-boutique.js) */
        memo.set(key,c=fromLab((t[0]+(p[0]-m[0])*contrast)*w+p[0]*u,(t[1]+(p[1]-m[1])*keep)*w+p[1]*u,(t[2]+(p[2]-m[2])*keep)*w+p[2]*u)); }
      put(i,c); }); };
  const bt=opt('boots'); if(bt) await tint('boots',bt,1,0.2);
  const lgv=legsLook(sel);                                   /* (tights or socks over her legs: the parts map's green, how far up) */
  if(lgv&&px.legs&&px.legs.length&&use('legs')){ const labs=Array.from(px.legs,i=>labOf(i)), paint=legsPaint(lgv,labs); let j=0;
    await each(px.legs,i=>{ const c=paint(labs[j++],P[i*4+1],P[i*4+2]); if(c) put(i,c); }); }
  const fl=opt('flannel');
  if(Array.isArray(fl)){ await tint('plaid',fl,1.05,0.25); await tint('cuff',fl.map(c=>Math.round(c+(255-c)*0.55)),0.8,0.25); }
  const sh=opt('shirt'); if(sh) await tint('shirt',sh,0.6,0.25);
  const sr=opt('skirt'); if(sr) await tint('skirt',sr,1,0.15);
  const hr=opt('hair'); if(hr) await tint('hair',hr,1.1,0.2);
  const ey=opt('eyes'); if(ey) await tint('eyes',ey,1,0.15);
  const gl=opt('glasses'); if(gl) await tint('glasses',gl,0.7,0.2);
  if(typeof nbStylePaint==='function') await nbStylePaint(k,{tint,sel});        /* (her Nightbloom outfit's parts: 73-nightbloom.js) */
  if(px.bikini&&px.bikini.length&&use('bikini')){           /* (her bikini's colour or print: always, over the lime) */
    await printsLoad();
    /* a print's measured from the middle of her feet, as on the doll: a sheet's bikini pixels hold where their bit of
       fabric is in the reference frame of its animation (STYLE_ANCHOR: green and blue, less its first two numbers, over
       its third; found by optical flow in the build, tools/stick.py, so the print goes with her as she moves), her
       bikini portrait's mapped onto the doll's (STYLE_XY) */
    const A=typeof STYLE_ANCHOR!=='undefined'&&STYLE_ANCHOR[k], X=typeof STYLE_XY!=='undefined'&&STYLE_XY[k], as=A&&A[2]||1;
    const tall=X?X[3]:styleLime(k)||H, labs=Array.from(px.bikini,i=>labOf(i)), paint=bikiniPaint(opt('bikini'),tall,labs); let j=0;
    await each(px.bikini,i=>{ const x=i%W, y=(i/W)|0;
      put(i,A?paint((P[i*4+1]-A[0])/as,(P[i*4+2]-A[1])/as,labs[j++]):X?paint(x*X[0]+X[1],y*X[0]+X[2],labs[j++]):paint(x,y,labs[j++])); }); }
  if(mixed){ for(let j=0;j<mixed.length;j++){ const i=mixed[j]*4, x=(N0+j)*4, u=P[x+1]/255, v=1-u; d[i]=d[i]*u+d[x]*v; d[i+1]=d[i+1]*u+d[x+1]*v; d[i+2]=d[i+2]*u+d[x+2]*v; }
    img.data.set(d.subarray(0,N0*4)); }
  if(!anyone&&styleSig(k)!==sig) return null;        /* (the outfit changed meanwhile: made again) */
  g.putImageData(img,0,0);
  cv.complete=true; cv.naturalWidth=W; cv.naturalHeight=H;     /* (read like a loaded picture wherever one's checked: imgOk, portraitImg) */
  return cv;
}
/* her own plain picture of a set (not her Red Flannel's) */
const STYLE_PLAIN=k=>({anim:IMG_ANIM,run:IMG_RUN,batl:IMG_BATL,pose:IMG_POSE,pt:IMG_PT})[k];
/* the map's sets first (before the world shows: areaReady), then the battle's, the talk box's and
   the rest in the background */
const STYLE_MAP=['anim','run'], STYLE_REST=['pt','pose','batl','party','ko','moves','mapkick','swimin','swimout','bikini','bikiniswim','ptbikini'];   /* (bikinirun when it's first wanted) */
/* what a saved game waits for before it opens (areaReady, 13-main.js): the map's and the battle's, so a
   fight never shows her first in her own clothes (the user, Dec 16: it used to on a phone); then the rest,
   her faces next */
const styleFirst=()=>STYLE_MAP.concat(['pose','party','batl','pt'],G.suit&&STYLE_SETS.batlbikini?['bikini','bikiniswim','batlbikini','kobikini','ptbikini','ptbikinibattle']:[],typeof nbWorn==='function'&&nbWorn()?nbSets():[],typeof dcSets==='function'?dcSets():[]);
const styleFaces=()=>typeof STYLE_SETS==='undefined'?[]:Object.keys(STYLE_SETS).filter(k=>/^face:/.test(k));
let styleWarmT=0;
function styleWarm(){
  if(typeof STYLE_SETS==='undefined') return;
  if(styleReady(styleFirst())){ styleReady(styleFaces().concat(['swimin','swimout'])); return; }   /* (her bikini's big ones are made as she changes into it: suitSetsReady) */
  clearTimeout(styleWarmT); styleWarmT=setTimeout(styleWarm,400);       /* (still making the first ones: the rest once they're done) */
}
