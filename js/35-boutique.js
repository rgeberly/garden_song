/* ================================================================
   THE BEACH BOUTIQUE (Ruby Sephora's, to come): DRESS-UP DOLL
   A doll of Kaitlyn (her standing figure and her face: tools/build_doll.py) recoloured as the
   player picks, part by part: hair dye, coloured contacts, her flannel (plaid or solid), the
   undershirt, skirt, boots, skin tone and freckles. Each colour keeps the picture's shading: in
   Lab, every pixel keeps how much lighter or darker it was than its part's average, around the
   new colour (dollTint, as tools/recolor_preview.py's tint). What she's tried on costs what she
   doesn't own yet (STYLE_PRICE); buying it owns and wears it (G.style, save key sy).
   Not in the world yet: openBoutique() opens it (with ?alltest, from the console). Her look on
   the map, in battle and in the talk box doesn't follow G.style yet: that needs the in-game
   recolouring (TODO.md, "Outfit colours in the game").
   ================================================================ */
/* the parts, as build_doll.py numbers them in its parts pictures (red) */
const DOLL_PARTS=['skin','plaid','cuff','shirt','skirt','hair','eyes','boots','freckles','bikini'];
/* what can be changed, its choices (the first is hers as she is: null) and the shop's price */
const STYLE_ROWS=[
  {k:'hair',name:"Hair dye",price:300,opts:[["Red (yours)",null],["Auburn",[124,48,30]],["Brown",[98,64,40]],["Blonde",[232,196,120]],["Platinum",[236,228,208]],
    ["Black",[34,30,34]],["Pink",[240,128,176]],["Lavender",[176,150,220]]]},
  {k:'eyes',name:"Contacts",price:250,opts:[["Green (yours)",null],["Blue",[52,120,214]],["Ice blue",[130,196,236]],["Brown",[110,66,34]],["Hazel",[146,118,52]],
    ["Grey",[128,138,150]],["Violet",[146,84,206]],["Amber",[214,146,34]],["Red",[196,36,48]]]},
  {k:'flannel',wear:'everyday',name:"Flannel",price:500,opts:[["Green (yours)",null],["Red (Red Flannel)",[178,40,40],{need:'redflannel'}],["Brown",[122,78,46]],["Tan",[176,134,88]],["Pink",[236,120,164]],
    ["Magenta",[196,40,140]],["Navy",[40,58,120]],["Purple",[116,70,168]],["Mustard",[204,160,40]],["Teal",[30,130,132]],["Black & grey",[70,70,74]]]},
  {k:'pattern',wear:'everyday',name:"Pattern",price:150,opts:[["Plaid (yours)",null],["Solid",'solid']]},
  {k:'shirt',wear:'everyday',name:"Undershirt",price:150,opts:[["White (yours)",null],["Black",[34,34,38]]]},
  {k:'skirt',wear:'everyday',name:"Skirt",price:400,opts:[["Denim (yours)",null],["Black",[38,38,44]],["Brown",[104,70,44]],["Khaki",[170,150,108]],["White",[226,224,218]],["Faded",[140,168,198]]]},
  {k:'boots',wear:'everyday',name:"Boots",price:450,opts:[["Brown (yours)",null],["Black",[44,40,42]],["Tan",[192,146,96]]]},
  {k:'skin',name:"Skin",price:200,opts:[["Natural (yours)",null],["Fair",[1.05,-2,-5]],["Sun-kissed",[0.95,2,5]],["Tan",[0.88,4,9]],["Deep tan",[0.79,5,11]],["Sunburned",[0.97,11,2]]]},
  {k:'freckles',name:"Freckles",price:100,opts:[["Normal (yours)",null],["None",0],["Light",0.5],["Heavy",2.2]]},
  /* her bikini (the user, Dec 14): solid colours, flowers (palette swaps of one print) and the jaguar's
     print, found as the jaguar's rare drop. Her bikini art is one lime key colour, always painted over
     (bikiniPaint); till her game pictures are (STYLE_LIME) only the doll can show it, so the row's
     only in the shop in a test game (styleRows) */
  {k:'bikini',wear:'bikini',name:"Bikini",price:350,opts:[["Red (yours)",null],["White",[238,236,230]],["Black",[32,30,34]],["Navy",[38,54,112]],
    ["Hot pink",[236,72,150]],["Turquoise",[38,186,192]],["Sunshine",[246,200,50]],
    ["Yellow flowers on black",{pat:'flowers',bg:[30,28,32],fg:[250,206,46],mid:[196,104,30]}],
    ["Red hibiscus on white",{print:'hibiscus',cols:[[242,240,234],[214,38,52],[120,14,30],[250,200,60],[64,140,84]]}],
    ["White flowers on navy",{pat:'flowers',bg:[36,50,106],fg:[244,244,238],mid:[250,196,60]}],
    ["Pink flowers on turquoise",{pat:'flowers',bg:[36,176,186],fg:[246,126,176],mid:[252,232,120]}],
    ["Jaguar (Jaguar Bikini)",{print:'leopard',cols:[[214,166,92],[178,114,52],[36,26,20]]},{need:'jaguarbikini'}]]}];
/* the outfits the doll can show (the user, Dec 14: the doll stays in the one picked while her hair, eyes
   and so on are tried; a sundress and a church outfit to come): its picture (DOLL's), and whether it's
   in the shop yet. A row with wear is that outfit's; one without (hair, eyes, skin, freckles) is every one's */
const BIKINI_LOOKS=()=>ALL_TEST||NO_SAVE||typeof STYLE_LIME!=='undefined'&&Object.keys(STYLE_LIME).length>0;
const DOLL_OUTFITS=[{k:'everyday',name:"Everyday",pic:'body'},{k:'bikini',name:"Bikini",pic:'bikini',shown:BIKINI_LOOKS}];
const dollOutfits=()=>DOLL_OUTFITS.filter(o=>!o.shown||o.shown());
const dollOutfit=()=>{ const L=dollOutfits(); return L[Math.min(boutique&&boutique.outfit||0,L.length-1)]; };
/* the rows the shop shows: which outfit (if there's a choice), then the picked outfit's */
const OUTFIT_ROW={k:'_outfit',name:"Outfit"};
const styleRows=()=>{ const o=dollOutfit(), rows=STYLE_ROWS.filter(r=>!r.wear||r.wear===o.k);
  return dollOutfits().length>1?[OUTFIT_ROW].concat(rows):rows; };
/* the most rows any outfit has (the window's laid out for it, so it doesn't jump about) */
const styleRowsMost=()=>Math.max(...dollOutfits().map(o=>STYLE_ROWS.filter(r=>!r.wear||r.wear===o.k).length+(dollOutfits().length>1?1:0)));
/* a row's choices and which is picked (the outfit row's are the outfits) */
const rowOpts=R=>R.k==='_outfit'?dollOutfits().map(o=>[o.name,null]):R.opts;
const rowSel=R=>R.k==='_outfit'?(boutique.outfit||0):(boutique.sel[R.k]||0);
const STYLE_PRICE=r=>r.price;
const styleOf=()=>G.style||(G.style={own:{},wear:{}});
/* a look found rather than bought (an option's {need}: gear or a key item she has): hidden in the shop
   till then, and free once found (the user, Dec 14: the Red Flannel's red; more to come this way) */
const styleNeed=(k,i)=>{ const r=STYLE_ROWS.find(r=>r.k===k), o=r&&r.opts[i]; return o&&o[2]&&o[2].need||null; };
const styleUnlocked=(k,i)=>{ const n=styleNeed(k,i); return !n||!!(G.gear&&G.gear[n])||(G.goods&&G.goods[n]>0); };
const styleOwned=(k,i)=>i===0||!!styleNeed(k,i)&&styleUnlocked(k,i)||!!(styleOf().own[k]&&styleOf().own[k].includes(i));
/* ---------- the doll's pictures, and recolouring them ---------- */
const DOLL={};
function dollLoad(){
  if(DOLL.asked) return DOLL.ready; DOLL.asked=true;
  const want={body:'doll_body',bodyFlat:'doll_body_flat',bodyParts:'doll_body_parts',bodyNo:'doll_body_nofreck',face:'doll_face',faceFlat:'doll_face_flat',faceParts:'doll_face_parts',faceNo:'doll_face_nofreck',
    bikini:'doll_bikini',bikiniFlat:'doll_bikini',bikiniParts:'doll_bikini_parts',bikiniNo:'doll_bikini_nofreck'};   /* (bodyNo: the high-res body's, Dec 14) */
  let n=-1; const keys=Object.keys(want);
  printsLoad().then(()=>{ if(++n===keys.length){ DOLL.ready=true; DOLL.dirty=true; } });     /* (the prints too) */
  keys.forEach(k=>{ const im=new Image(); im.onerror=()=>{ if(++n===keys.length){ DOLL.ready=true; DOLL.dirty=true; } }; im.onload=()=>{ const c=document.createElement('canvas'); c.width=im.width; c.height=im.height;
      const g=c.getContext('2d'); g.drawImage(im,0,0); DOLL[k]=g.getImageData(0,0,im.width,im.height);
      if(++n===keys.length){ DOLL.ready=true; DOLL.dirty=true; } };
    im.src='assets/sprites/'+want[k]+'.png'; });
  return false;
}
/* sRGB <-> Lab (D65), Lab's a and b in the same units as OpenCV's 8-bit ones */
const lin=c=>{ c/=255; return c<=0.04045?c/12.92:Math.pow((c+0.055)/1.055,2.4); };
const unlin=c=>{ const v=c<=0.0031308?12.92*c:1.055*Math.pow(c,1/2.4)-0.055; return Math.max(0,Math.min(255,Math.round(v*255))); };
const fLab=t=>t>0.008856?Math.cbrt(t):7.787*t+16/116, fInv=t=>{ const c=t*t*t; return c>0.008856?c:(t-16/116)/7.787; };
function toLab(r,g,b){ r=lin(r); g=lin(g); b=lin(b);
  const x=fLab((r*0.4124+g*0.3576+b*0.1805)/0.95047), y=fLab(r*0.2126+g*0.7152+b*0.0722), z=fLab((r*0.0193+g*0.1192+b*0.9505)/1.08883);
  return [116*y-16,500*(x-y),200*(y-z)]; }
function fromLab(L,a,b){ const y=(L+16)/116, x=a/500+y, z=y-b/200;
  const X=fInv(x)*0.95047, Y=fInv(y), Z=fInv(z)*1.08883;
  return [unlin(X*3.2406-Y*1.5372-Z*0.4986),unlin(-X*0.9689+Y*1.8758+Z*0.0415),unlin(X*0.0557-Y*0.2040+Z*1.0570)]; }
/* ---- her bikini: a colour or a print over the lime of her bikini art, keeping its shading ---- */
const BIKINI_OWN=[180,42,38];                              /* (her own red, as her bikini was drawn) */
/* prints drawn as tiles (tools/build_prints.py: each pixel which of the option's cols it is), span: how
   much of her height one tile covers, in hundredths */
const BK_PRINTS={leopard:{span:22},hibiscus:{span:21}};
function printsLoad(){
  return Promise.all(Object.entries(BK_PRINTS).map(([k,P])=>P.ready||(P.ready=new Promise(res=>{ const im=new Image();
    im.onload=()=>{ const c=document.createElement('canvas'); c.width=im.width; c.height=im.height; const g=c.getContext('2d',{willReadFrequently:true});
      g.drawImage(im,0,0); P.data=g.getImageData(0,0,im.width,im.height).data; P.n=im.width; res(); };
    im.onerror=()=>res(); im.src='assets/sprites/print_'+k+'.png'; }))));
}
const bkHash=(x,y,k)=>{ const s=Math.sin(x*127.1+y*311.7+k*74.7)*43758.5453; return s-Math.floor(s); };
/* the print's colour at (u,v), in hundredths of her height (du: one pixel of the picture, for smoothing a tile) */
function bikiniAt(o,u,v,du){
  if(!o||Array.isArray(o)) return o||BIKINI_OWN;
  if(o.print){ const P=BK_PRINTS[o.print]; if(!P||!P.data) return o.cols[0];
    const n=P.n, f=n/P.span, at=(x,y)=>{ const tx=((Math.floor(x*f)%n)+n)%n, ty=((Math.floor(y*f)%n)+n)%n; return o.cols[P.data[(ty*n+tx)*4]]||o.cols[0]; };
    const h=(du||0)*0.3, a=at(u-h,v-h), b2=at(u+h,v-h), c=at(u-h,v+h), d=at(u+h,v+h);    /* (four samples, blended) */
    return [0,1,2].map(i=>Math.round((a[i]+b2[i]+c[i]+d[i])/4)); }
  const C=5.5, cx=Math.floor(u/C), cy=Math.floor(v/C);
  if(o.pat==='flowers'){ let col=o.bg;                   /* (five-petalled flowers on a jittered grid) */
    for(let j=-1;j<=1;j++) for(let i=-1;i<=1;i++){ const X=cx+i, Y=cy+j;
      const px=(X+0.5+(bkHash(X,Y,1)-0.5)*0.6)*C, py=(Y+0.5+(bkHash(X,Y,2)-0.5)*0.6)*C, R=C*0.34*(0.8+0.4*bkHash(X,Y,3));
      const dx=u-px, dy=v-py, d=Math.hypot(dx,dy); if(d>R) continue;
      if(d<R*0.28) return o.mid;
      if(d<R*(0.45+0.55*Math.abs(Math.cos(2.5*(Math.atan2(dy,dx)+bkHash(X,Y,4)*TAU))))) col=o.fg; }
    return col; }
  return BIKINI_OWN;
}
/* a painter for her bikini in o (an option's colour or print), on a picture where she's tall px
   high: labs are its bikini pixels' Lab (for their average); paint(x,y,lab) gives a pixel's new colour */
function bikiniPaint(o,tall,labs){
  let sL=0,sa=0,sb=0; labs.forEach(l=>{ sL+=l[0]; sa+=l[1]; sb+=l[2]; });
  const n=Math.max(1,labs.length), m=[sL/n,sa/n,sb/n], k=100/tall, tl={};
  return (x,y,p)=>{ const c=bikiniAt(o,x*k,y*k,k), key=c[0]*65536+c[1]*256+c[2], t=tl[key]||(tl[key]=toLab(c[0],c[1],c[2]));
    return fromLab(t[0]+(p[0]-m[0])*0.85,t[1]+(p[1]-m[1])*0.1,t[2]+(p[2]-m[2])*0.1); };
}
/* the doll in the chosen style: one picture (body or face) as ImageData */
function dollDress(which,sel){
  const base=DOLL[which], flat=DOLL[which+'Flat'], P=DOLL[which+'Parts'].data, no=DOLL[which+'No'];
  const W=base.width, H=base.height, out=new ImageData(new Uint8ClampedArray(base.data),W,H), d=out.data;
  const id=k=>DOLL_PARTS.indexOf(k)+1, opt=k=>{ const r=STYLE_ROWS.find(r=>r.k===k); return r.opts[sel[k]||0][1]; };
  /* the flannel made solid, and the freckles faded or deepened, first: they change the pixels the tints start from */
  if(opt('pattern')==='solid') for(let i=0;i<W*H;i++) if(P[i*4]===id('plaid')) for(let c=0;c<3;c++) d[i*4+c]=flat.data[i*4+c];
  const fr=opt('freckles');
  if(fr!==null&&no) for(let i=0;i<W*H;i++) if(P[i*4]===id('freckles')) for(let c=0;c<3;c++) d[i*4+c]=Math.max(0,Math.min(255,no.data[i*4+c]+(base.data[i*4+c]-no.data[i*4+c])*fr));
  const tint=(part,rgb,contrast,keep)=>{ const pid=id(part), L=[]; let sL=0,sa=0,sb=0;
    for(let i=0;i<W*H;i++) if(P[i*4]===pid&&d[i*4+3]>0){ const lab=toLab(d[i*4],d[i*4+1],d[i*4+2]); L.push(i,lab); sL+=lab[0]; sa+=lab[1]; sb+=lab[2]; }
    const n=L.length/2; if(!n) return; const m=[sL/n,sa/n,sb/n], t=toLab(rgb[0],rgb[1],rgb[2]);
    for(let j=0;j<L.length;j+=2){ const i=L[j], p=L[j+1];
      const c=fromLab(t[0]+(p[0]-m[0])*contrast,t[1]+(p[1]-m[1])*keep,t[2]+(p[2]-m[2])*keep); d[i*4]=c[0]; d[i*4+1]=c[1]; d[i*4+2]=c[2]; } };
  const sk=opt('skin');
  if(sk) for(let i=0;i<W*H;i++){ const p=P[i*4]; if((p===id('skin')||p===id('freckles'))&&d[i*4+3]>0){ const lab=toLab(d[i*4],d[i*4+1],d[i*4+2]);
      const c=fromLab(lab[0]*sk[0],lab[1]+sk[1],lab[2]+sk[2]); d[i*4]=c[0]; d[i*4+1]=c[1]; d[i*4+2]=c[2]; } }
  const bt=opt('boots'); if(bt) tint('boots',bt,1,0.2);
  const bkPx=[]; for(let i=0;i<W*H;i++) if(P[i*4]===id('bikini')&&d[i*4+3]>0) bkPx.push(i);
  if(bkPx.length){ const labs=bkPx.map(i=>toLab(d[i*4],d[i*4+1],d[i*4+2])), paint=bikiniPaint(opt('bikini'),H,labs);
    bkPx.forEach((i,j)=>{ const c=paint(i%W,(i/W)|0,labs[j]); d[i*4]=c[0]; d[i*4+1]=c[1]; d[i*4+2]=c[2]; }); }
  const fl=opt('flannel'), solid=opt('pattern')==='solid';
  if(fl){ tint('plaid',fl,1.05,solid?0.04:0.25); tint('cuff',fl.map(c=>Math.round(c+(255-c)*0.55)),0.8,0.25); }
  else if(solid) tint('plaid',[92,150,70],1.05,0.04);                   /* (her own green, made solid) */
  const sh=opt('shirt'); if(sh) tint('shirt',sh,0.6,0.25);
  const sr=opt('skirt'); if(sr) tint('skirt',sr,1,0.15);
  const hr=opt('hair'); if(hr) tint('hair',hr,1.1,0.2);
  const ey=opt('eyes'); if(ey) tint('eyes',ey,1,0.15);
  return out;
}
const DOLL_CV={body:document.createElement('canvas'),face:document.createElement('canvas')};
function dollRedraw(){
  DOLL.inBikini=dollInBikini();
  for(const w of ['body','face']){ const im=dollDress(w==='body'&&DOLL.inBikini?'bikini':w,boutique.sel), c=DOLL_CV[w]; c.width=im.width; c.height=im.height; c.getContext('2d').putImageData(im,0,0); }
  DOLL.dirty=false;
}
/* ---------- the shop window ---------- */
let boutique=null;
/* the doll's in her bikini while that's the outfit picked */
const dollInBikini=()=>!!boutique&&!!DOLL.bikini&&dollOutfit().pic==='bikini';
const BQ={x:8,y:22,w:344,rowY:168,rowH:25,list:182};          /* (rows on the right, from rowY; the doll on the left) */
const BQ_ROWS=()=>styleRows().length+2;
const BQ_BUY_Y=()=>BQ.rowY+styleRowsMost()*BQ.rowH+8;         /* (Buy and Leave, under the most rows) */                         /* (then Buy and Leave) */
function openBoutique(){
  const W=styleOf().wear;
  boutique={row:0,sel:Object.assign({},W),msg:"",msgT:0};
  dollLoad(); DOLL.dirty=true; G.scene='boutique'; padVec={x:0,y:0}; padId=null;
}
function boutiqueCost(){ return STYLE_ROWS.reduce((a,r)=>a+(styleOwned(r.k,boutique.sel[r.k]||0)?0:STYLE_PRICE(r)),0); }
function boutiqueBuy(){
  const cost=boutiqueCost();
  if(G.coins<cost){ boutique.msg="Not enough coins, darling."; boutique.msgT=2600; sfx('cant_do_that'); return; }
  G.coins-=cost; const S=styleOf();
  STYLE_ROWS.forEach(r=>{ const i=boutique.sel[r.k]||0; if(i&&!styleOwned(r.k,i)) (S.own[r.k]||(S.own[r.k]=[])).push(i); });
  S.wear=Object.assign({},boutique.sel);
  boutique.msg=cost?"Gorgeous. It's yours!":"Wearing it out? Love that."; boutique.msgT=2600;
  sfx(cost?'buy':'menu_confirm'); autoSave();
  boutique.changed=true;            /* (back in the room she goes behind the changing curtain: startChanging) */
}
function boutiqueStep(r,d){ const R=styleRows()[r];
  if(R.k==='_outfit'){ const n=dollOutfits().length; boutique.outfit=((boutique.outfit||0)+d+n)%n; DOLL.dirty=true; sfx('menu_move'); return; }
  const n=R.opts.length; let i=boutique.sel[R.k]||0;
  do{ i=(i+d+n)%n; } while(i&&!styleUnlocked(R.k,i));        /* (looks not found yet are passed over) */
  boutique.sel[R.k]=i; DOLL.dirty=true; sfx('menu_move'); }
function boutiqueKey(k){
  const B=boutique, n=BQ_ROWS(), STYLE_ROWS=styleRows();
  if(isUp(k)) B.row=(B.row+n-1)%n;
  else if(isDown(k)) B.row=(B.row+1)%n;
  else if((isLeft(k)||isRight(k))&&B.row<STYLE_ROWS.length) boutiqueStep(B.row,isLeft(k)?-1:1);
  else if(isOk(k)){ if(B.row===STYLE_ROWS.length) boutiqueBuy(); else if(B.row===n-1) closeBoutique(); else boutiqueStep(B.row,1); }
  else if(isBack(k)) closeBoutique();
}
function boutiqueTouch(x,y){
  const B=boutique, rx=BQ.x+BQ.list, STYLE_ROWS=styleRows();
  for(let i=0;i<STYLE_ROWS.length;i++){ const ry=BQ.rowY+i*BQ.rowH;
    if(y>=ry-4&&y<ry+BQ.rowH-4&&x>=rx-4){ B.row=i; boutiqueStep(i,x<rx+(BQ.w-BQ.list)/2?-1:1); return; } }
  const by=BQ_BUY_Y();
  if(y>=by&&y<by+30){ if(x<LW/2){ B.row=STYLE_ROWS.length; boutiqueBuy(); } else closeBoutique(); }
}
function closeBoutique(){ const ch=boutique&&boutique.changed; boutique=null; G.scene='world';
  if(ch&&G.area==='boutique') startChanging(); }
function drawBoutique(dt){
  const B=boutique; if(!B) return; const STYLE_ROWS=styleRows();
  if(DOLL.ready&&(DOLL.dirty||DOLL.inBikini!==dollInBikini())) dollRedraw();
  if(B.msgT>0) B.msgT-=dt;
  b.fillStyle='#1a1830'; b.fillRect(0,-20,LW,SCREEN_H+40);
  const by=BQ_BUY_Y(), H=by+58-BQ.y;
  panel(BQ.x,BQ.y,BQ.w,H);
  /* the doll: her figure, on a little round stage, and her face close up */
  const dx=BQ.x+12, dy=BQ.y+36, dw=BQ.list-18, dh=by-10-dy;
  b.fillStyle='rgba(255,220,240,.08)'; b.beginPath(); b.roundRect(dx,dy,dw,dh,10); b.fill();
  const g=b.createRadialGradient(dx+dw/2,dy+dh-14,4,dx+dw/2,dy+dh-14,70);
  g.addColorStop(0,'rgba(255,200,230,.35)'); g.addColorStop(1,'rgba(255,200,230,0)'); b.fillStyle=g; b.fillRect(dx,dy,dw,dh);
  if(DOLL.ready){
    const bc=DOLL_CV.body, s=Math.min((dh-14)/bc.height,1.4), bw=bc.width*s, bh=bc.height*s;
    b.imageSmoothingEnabled=bc.height>400;            /* (her high-res picture, Dec 14, shrunk smoothly; the old 256 px frame hard-edged) */
    b.drawImage(bc,dx+(dw-bw)/2,dy+dh-8-bh,bw,bh); b.imageSmoothingEnabled=true;
    const fc=DOLL_CV.face, fw=BQ.w-BQ.list-14, fh=fw*fc.height/fc.width, fx=BQ.x+BQ.list, fy=BQ.y+30;
    b.save(); b.beginPath(); b.roundRect(fx,fy,fw,Math.min(fh,BQ.rowY-fy-12),8); b.clip();
    b.fillStyle='rgba(255,220,240,.12)'; b.fillRect(fx,fy,fw,fh);
    b.drawImage(fc,fx,fy,fw,fh); b.restore(); }
  /* the rows, and Buy and Leave */
  const rx=BQ.x+BQ.list, rw=BQ.w-BQ.list-12;
  STYLE_ROWS.forEach((r,i)=>{ const ry=BQ.rowY+i*BQ.rowH, on=B.row===i;
    if(on){ b.fillStyle='rgba(255,224,138,.18)'; b.beginPath(); b.roundRect(rx-4,ry-4,rw+8,BQ.rowH-2,6); b.fill(); }
    const o=r.k==='_outfit'?null:r.opts[B.sel[r.k]||0][1];
    const sw=r.k==='bikini'&&!o?BIKINI_OWN:o&&o.cols?o.cols[0]:o&&o.pat?o.bg:o;
    if(Array.isArray(sw)&&r.k!=='skin'){ b.fillStyle='rgb('+sw.join(',')+')'; b.beginPath(); b.arc(rx+rw-8,ry+8,6,0,TAU); b.fill(); b.strokeStyle='rgba(255,255,255,.6)'; b.lineWidth=1; b.stroke();
      if(o&&(o.pat||o.cols)){ b.fillStyle='rgb('+(o.fg||o.cols[o.cols.length>3?1:2]).join(',')+')'; b.beginPath(); b.arc(rx+rw-10,ry+6,2.2,0,TAU); b.arc(rx+rw-6,ry+10,1.8,0,TAU); b.fill(); } } });
  const cost=boutiqueCost();
  [[BQ.x+14,STYLE_ROWS.length],[LW/2+6,STYLE_ROWS.length+1]].forEach(([x,i])=>{ b.fillStyle=B.row===i?'rgba(255,224,138,.35)':'rgba(200,212,255,.12)'; b.beginPath(); b.roundRect(x,by,LW/2-26,28,8); b.fill(); });
  blit();
  TS("Ruby's Boutique",LW/2,BQ.y+22,18,WIN_TXT.title,'center',true);
  STYLE_ROWS.forEach((r,i)=>{ const ry=BQ.rowY+i*BQ.rowH, sel=rowSel(r), own=r.k==='_outfit'||styleOwned(r.k,sel);
    TS(r.name,rx,ry+6,11,WIN_TXT.note,'left');
    TSfit("◀ "+rowOpts(r)[sel][0]+" ▶",rx,ry+18,rw-18,13,own?WIN_TXT.body:WIN_TXT.gold,'left',B.row===i); });
  TS(cost?"Buy  ·  "+cost+"c":"Wear this",BQ.x+14+(LW/2-26)/2,by+19,14,G.coins>=cost?WIN_TXT.gold:WIN_TXT.bad,'center',true);
  TS("Leave",LW/2+6+(LW/2-26)/2,by+19,14,WIN_TXT.body,'center',true);
  TS(B.msgT>0?B.msg:"You have "+G.coins+"c",LW/2,by+44,12,B.msgT>0?WIN_TXT.good:WIN_TXT.note,'center');
}
/* ---- changing, back in the room (the user, Dec 14): she walks into the changing booth through its open
   side (the right of it, BOOTH.door, from BOOTH.out in front of it) and steps left behind the painting's
   curtain (BOOTH.hide), out of sight past its edge (BOOTH.curtainX: she's drawn only right of it while
   she's in the booth, boothClipX), while every picture of her is made in her new outfit (36-style.js), a
   bar filling (drawChangingBar); then she walks back out the same way in it. She can't be moved
   meanwhile, and the clock waits (tickClock). World px of the boutique; her place, not her feet. ---- */
const CHANGE_MIN=1200, CHANGE_MAX=20000;
const CHANGE_SETS=()=>typeof STYLE_MAP!=='undefined'?STYLE_MAP.concat(STYLE_REST,['bikinirun'],Object.keys(STYLE_SETS).filter(k=>/^face:/.test(k))):[];   /* (everything, her faces and bikini run too: nothing plain after) */
const BOOTH={out:{x:190,y:252},door:{x:190,y:232},hide:{x:132,y:232},curtainX:170,front:250};
function startChanging(){
  G.changing={t:0,phase:'in',path:[BOOTH.out,BOOTH.door,BOOTH.hide],bar:0};
  Object.assign(G.player,{moving:false,running:false});
}
/* her walk along the path, a step at a time (false when she's there) */
function boothWalk(dt,path){
  const P=G.player, t=path[0]; if(!t){ P.moving=false; return false; }
  const dx=t.x-P.x, dy=t.y-P.y, d=Math.hypot(dx,dy), sp=WALK_SPEED*placeKait()*dt*0.8;
  if(d<=sp){ P.x=t.x; P.y=t.y; path.shift(); if(!path.length){ P.moving=false; return false; } return true; }
  P.x+=dx/d*sp; P.y+=dy/d*sp; P.dir=dirFromVec(dx,dy);
  const was=P.walkT||0; P.walkT=was+dt; P.moving=true; P.running=false; P.animT=P.walkT;
  if(Math.floor(P.walkT/STEP_MS)>Math.floor(was/STEP_MS)) footstep();
  return true;
}
/* true while she's changing (nothing else happens) */
function updateChanging(dt){
  const C=G.changing; if(!C) return false;
  if(G.area!=='boutique'){ G.changing=null; return false; }
  C.bar=Math.max(C.bar||0,typeof styleProgress==='function'?styleProgress(CHANGE_SETS()):1);
  if(boothWalk(dt,C.path)) return true;
  const P=G.player;
  if(C.phase==='in'){ C.phase='wait'; C.t=0; P.dir=4; }
  if(C.phase==='wait'){ C.t+=dt; P.idleT=(P.idleT||0)+dt; P.animT=P.idleT;
    if(C.t>=CHANGE_MIN&&(C.bar>=1||C.t>=CHANGE_MAX)){ C.phase='out'; C.path=[BOOTH.door,BOOTH.out]; sfx('equip'); }   /* (CHANGE_MAX: out she comes whatever's still being made) */
    return true; }
  G.changing=null; P.dir=4; P.moving=false; return false;
}
/* in the booth while changing: she's drawn only right of the curtain's edge (world x), else null */
const boothClipX=()=>G.changing&&G.area==='boutique'&&G.player.y<BOOTH.front?BOOTH.curtainX:null;
const kaitInBooth=()=>false;
function drawBoothCurtain(){}
/* the bar while she changes, over the room, words and all drawn with the scene (words drawn on the
   screen after it left a faint ghost there once it was gone) */
function drawChangingBar(words){
  const C=G.changing; if(!C||C.phase==='out'||words) return;
  const w=180, x=(LW-w)/2, y=VIEW_H*0.72;           /* (below the booth, so its curtain shows) */
  b.fillStyle='rgba(20,18,40,.82)'; b.beginPath(); b.roundRect(x-10,y-26,w+20,52,10); b.fill();
  b.fillStyle='rgba(255,255,255,.15)'; b.beginPath(); b.roundRect(x,y+4,w,10,5); b.fill();
  b.fillStyle='#ffe08a'; b.beginPath(); b.roundRect(x,y+4,Math.max(8,w*Math.min(1,C.bar||0)),10,5); b.fill();
  b.font='bold '+(fontPx(15)/SC)+'px '+FONT; b.textAlign='left'; b.fillStyle='#0a0f2a';
  const t="Changing"+'.'.repeat(1+Math.floor(G.t/400)%3), x0=LW/2-b.measureText("Changing...").width/2;   /* (the word stays put as the dots come and go) */
  b.fillText(t,x0+0.8,y-7.2); b.fillStyle=WIN_TXT.title; b.fillText(t,x0,y-8);
}
