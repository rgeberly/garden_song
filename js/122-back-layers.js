/* ================================================================
   THE BATTLE BACKDROPS IN LAYERS (Dec 27, 2026; the user: as the camera moved, the spring garden's pergola was cut in half)
   The battle camera (29-camera.js) moves what's near more than what's far. It used to do that along a straight line across the
   painting, through whatever stood there. Now each backdrop is cut along the outlines of the things in it: near (the ground
   and all that stands on it, moving with the fighters), what's just behind (some have it), and far (sky, hills, far woods, a
   cave's back wall), each farther one painted on a little behind the nearer. tools/build_backlayers.py cuts them:
   assets/scenes/layers_<picture>.webp, and BACKLAYERS (js/data/backlayers.js) says where each is in it.
   - blSet() is a backdrop's layers as a fight draws them: made once, at the size they're drawn, with the depth blur and the
     bloom in them as in the flat one (hdLook, 21-hd.js), one a turn so nothing stalls. BL_MAX kept; made ahead for wherever
     she is (blAhead, looked at each second while she's about, and by hdPrebake).
   - camBackdrop (29-camera.js) draws them with blDraw. Until they're ready, and for a picture that has none (the banquet
     hall and the catacombs: a flat wall right behind), it draws the flat one whole, moving with the ground: never cut.
   ================================================================ */
const BL_MAX=1, BL_SETS=new Map(), BL_BUSY=new Set();
const blName=im=>im.src.split('/').pop().split('?')[0].replace(/\.\w+$/,'');
const blData=im=>typeof BACKLAYERS!=='undefined'&&BACKLAYERS[blName(im)]||null;
const blKey=(im,P,T0,T1)=>blName(im)+'|'+P.concat([T0,T1,FX0(),SCR_W]).map(v=>v.toFixed(1)).join(',')+'|'+SC+'|'+GFX.dof+','+GFX.bloom;
/* the layers of this picture at [x,y,w,h] in the band T0..T1, or null while there are none (then they're being made) */
function blSet(im,P,T0,T1){
  const D=blData(im); if(!D) return null;
  const key=blKey(im,P,T0,T1), S=BL_SETS.get(key);
  if(S){ if(BL_LAST!==key){ BL_SETS.delete(key); BL_SETS.set(key,S); BL_LAST=key; } return S; }
  if(!BL_BUSY.has(key)){ BL_BUSY.add(key); blMake(im,D,P,T0,T1,key).catch(e=>console.error('backdrop layers',e)).then(()=>setTimeout(()=>BL_BUSY.delete(key),BL_SETS.has(key)?0:5000)); }
  return null;
}
let BL_LAST='';
const blTurn=()=>new Promise(r=>setTimeout(r,0));
async function blMake(im,D,P,T0,T1,key){
  /* its sheet of layers, kept only while they're made */
  const sh=await new Promise((ok,no)=>{ const s=fetchImg('assets/scenes/layers_'+blName(im)+'.webp'); s._gone=()=>no('no layers for '+blName(im)); if(s.complete&&s.naturalWidth) ok(s); else s.addEventListener('load',()=>ok(s),{once:true}); });
  if(sh.naturalWidth!==Math.max(...D.l.map(l=>l[3]))||sh.naturalHeight!==D.l.reduce((n,l)=>n+l[4],0)) throw 'layers_'+blName(im)+" isn't the one backlayers.js knows";      /* (an old copy of one of them: the flat one, then) */
  await Promise.race([sh.decode?sh.decode().catch(()=>{}):0,new Promise(r=>setTimeout(r,600))]);
  const [x,y,w,h]=P, S=SC, X0=FX0(), W=Math.round(SCR_W*S), H=Math.round((T1-T0)*S), k=w*S/D.w, kh=h*S/D.h, ox=(x-X0)*S, oy=(y-T0)*S, R=(c,s,...a)=>{ c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high'; c.drawImage(s,...a); };
  const flat=hdCanvas(W,H), fc=flat.getContext('2d'); fc.imageSmoothingEnabled=true; drawBackPic(fc,im,ox,oy,w*S,h*S,H);
  const L=hdLook(flat,T0,T1), last=D.l.length-1, out=[]; let sy=0;
  for(let i=0;i<=last;i++){
    await blTurn();
    const [f,lx,ly,lw,lh]=D.l[i], at=[0,sy,lw,lh,ox+lx*k,oy+ly*kh,lw*k,lh*kh]; sy+=lh;
    const pad=i&&L.soft?Math.ceil(L.px*2.6):0;                      /* (blurred, its edges reach a bit further) */
    let y0=Math.max(0,Math.floor(oy+ly*kh)-pad), y1=i===last?H:Math.min(H,Math.ceil(oy+(ly+lh)*kh)+pad), x0=i===last?0:Math.max(0,Math.floor(ox+lx*k)-pad), x1=i===last?W:Math.min(W,Math.ceil(ox+(lx+lw)*k)+pad);
    if(y1<=y0||x1<=x0) continue;
    /* its colours all over, with no edge (its own carried on past it: at an eighth the size, laid on over and over)... */
    const col=hdCanvas(W,H), c=col.getContext('2d');
    if(i){ const n=hdCanvas(W,H), nc=n.getContext('2d'); R(nc,sh,...at);
      if(i===last){ const j=Math.round(oy+(ly+lh-8)*kh); nc.save(); nc.globalCompositeOperation='destination-over'; nc.beginPath(); nc.rect(0,j,W,H-j); nc.clip(); nc.drawImage(flat,0,0); nc.restore(); }      /* (further down it's the picture itself) */
      const u=hdCanvas(W/6,H/6), uc=u.getContext('2d'); R(uc,flat,0,0,u.width,u.height);
      for(const q of [16,6]){ const s=hdCanvas(W/q,H/q); R(s.getContext('2d'),n,0,0,s.width,s.height); for(let t=0;t<7;t++) R(uc,s,0,0,u.width,u.height); }
      R(c,u,0,0,W,H);
      c.drawImage(n,0,0); c.drawImage(n,0,0); L.on(col);
      /* ...then its edge, as soft as the blur is there */
      L.edge(n); c.globalCompositeOperation='destination-in'; c.drawImage(n,0,0); c.globalCompositeOperation='source-over';
    } else { c.drawImage(flat,0,0); R(c,sh,...at); L.on(col); }
    const cv=hdCanvas(x1-x0,y1-y0); cv.getContext('2d').drawImage(col,-x0,-y0); try{ b.drawImage(cv,0,0,1,1); }catch(e){}
    out.push({f,cv,x:X0+x0/S,y:T0+y0/S,w:(x1-x0)/S,h:(y1-y0)/S});
  }
  BL_SETS.set(key,out); while(BL_SETS.size>BL_MAX) BL_SETS.delete(BL_SETS.keys().next().value);
  [...HD_BACK.keys()].forEach(q=>{ if(q.startsWith(im.src+'|')) HD_BACK.delete(q); });      /* (the flat one isn't needed now) */
}
/* the layers, each moving its own share of the camera */
function blDraw(S,C){
  const z=1+12/SCR_W;
  for(const L of S){ b.save(); camApply(b,C,L.f); b.translate(LW/2,HORIZON); b.scale(z,z); b.translate(-LW/2,-HORIZON); b.imageSmoothingEnabled=true; b.drawImage(L.cv,L.x,L.y,L.w,L.h); b.restore(); }
}
/* what stands at the very front of it, over everyone there (Dec 31, 2026, the user's: the log and its twig in the forests' bottom right corner; BACKFRONT,
   js/data/backfront.js, from tools/build_backfront.py): its shape cut out of the backdrop just as it's drawn, so its light and blur are the same. Drawn
   from drawBattleScene, after the pests and the party, with the ground's share of the camera (already on) */
const BFRONT_IMG={};
function blFront(){
  const im=backdropImg(), n=im&&im.naturalWidth?blName(im):null, D=n&&typeof BACKFRONT!=='undefined'&&BACKFRONT[n]; if(!D) return;
  const sh=BFRONT_IMG[n]||(BFRONT_IMG[n]=fetchImg('assets/scenes/front_'+n+'.webp')); if(!sh.complete||!sh.naturalWidth) return;
  const T0=BAND_TOP(), T1=BAND_BOT(), [x,y,w,h]=backPlace(im,backdropKey(),T0,T1), L=B.bl&&B.camNow&&B.camNow.on?B.bl[B.bl.length-1]:null;
  const src=L?L.cv:GFX.dof||GFX.bloom?hdBackdrop(im,x,y,w,h,T0,T1):im, at=L?[L.x,L.y,L.w,L.h]:src===im?[x,y,w,h]:[FX0(),T0,SCR_W,T1-T0], key=[n,x,y,w,h,SC].join();
  let F=B.bfront;
  if(!F||F.src!==src||F.key!==key){
    const q=[x+w*D[0],y+h*D[1],w*D[2],h*D[3]], c=hdCanvas(Math.ceil(q[2]*SC),Math.ceil(q[3]*SC)), g=c.getContext('2d'), kx=c.width/q[2], ky=c.height/q[3]; g.imageSmoothingEnabled=true; g.imageSmoothingQuality='high';
    g.drawImage(src,(at[0]-q[0])*kx,(at[1]-q[1])*ky,at[2]*kx,at[3]*ky); g.globalCompositeOperation='destination-in'; g.drawImage(sh,0,0,c.width,c.height); F=B.bfront={src,key,c,q};
  }
  const z=1+12/SCR_W; b.save(); b.translate(LW/2,HORIZON); b.scale(z,z); b.translate(-LW/2,-HORIZON); b.imageSmoothingEnabled=true; b.drawImage(F.c,...F.q); b.restore();
}
/* the layers to draw now, or null (the flat one, then): in a fight they come in only while the view's at rest, so nothing's seen to move */
function blNow(C){
  const im=backdropImg(); if(!im) return null;
  const T0=BAND_TOP(), T1=BAND_BOT(), S=blSet(im,backPlace(im,backdropKey(),T0,T1),T0,T1);
  if(!S||(B.bl!==S&&B.blT&&C.z>1.03)){ B.blT=1; return null; }
  B.bl=S; B.blT=1; return S;
}
/* made ahead for a fight where she is now */
function blAhead(){
  if(camK()<=0||typeof BACKDROPS==='undefined'||!hasBackdrop()) return;
  const k=backdropKey(), im=backImgFor(k), [T0,T1]=battleBand(); if(!blData(im)) return;
  const go=()=>blSet(im,backPlace(im,k,T0,T1),T0,T1); if(im.complete&&im.naturalWidth) go(); else if(!im._bl){ im._bl=1; im.addEventListener('load',()=>{ im._bl=0; if(!B) blAhead(); },{once:true}); }
}
setInterval(()=>{ try{ if(G&&!B&&G.scene==='world'&&assetsReady>=5) blAhead(); }catch(e){} },1000);
