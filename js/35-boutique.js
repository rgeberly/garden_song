/* ================================================================
   KAITLYN'S WARDROBE AND MAKEOVERS (the user, Dec 15)
   Her clothes are Wardrobe items (GOODS kind 'wardrobe', key wd_<row>_<id>, the Items menu's
   Wardrobe page): owning one lets her wear that look. She starts with her own (start), gets some
   with gear or finds (from: the Red Flannel, the Jaguar Bikini), and buys the rest from Ruby at the
   beach boutique (price). Two doll screens (G.scene 'boutique', the boutique object):
   - the Wardrobe (mode 'wardrobe'): at the boutique's mirror ("Beach Boutique Wardrobe") or her
     wardrobe at home ("Home Wardrobe"): first the outfit (Everyday, Bikini; no bikini at home),
     then that outfit's clothes, only what she owns; free. Wearing a new look she changes behind
     the boutique's curtain or her wardrobe at home (startChanging), the new look shown only as she
     comes out, then a little pose.
   - the Makeover (mode 'makeover', the boutique's vanity, "Beach Boutique Makeover"): her hair,
     eyes, skin and freckles, all on offer, MAKEOVER_COST each changed, in the outfit she has
     on; the room fades while it's done.
   G.style {v:2, wear:{row: option id}} (save key sy); a look is drawn by recolouring her pictures
   (36-style.js) the doll's way (dollDress): in Lab, each part keeping its shading.
   ================================================================ */
const DOLL_PARTS=['skin','plaid','cuff','shirt','skirt','hair','eyes','boots','freckles','bikini','lips','glasses','blush','legs'];
const MAKEOVER_COST=500;
/* her clothes, by outfit. An option: id, name, v (its colour; null: as drawn;
   pictures; or a print), start/from/price as above, flavor, and its icon: pic (a shop picture) recoloured
   to tint, or the row's base picture recoloured to its colour */
const WARDROBE_ROWS=[
  {k:'flannel',name:"Flannel",outfit:'everyday',base:'evergreen flannel',opts:[
    {id:'evergreen',name:"Evergreen Flannel",v:null,start:true,flavor:"Her favorite green plaid shirt, soft from a hundred washes."},
    {id:'red',name:"Red Flannel",v:[178,40,40],from:'redflannel',pic:'red flannel',flavor:"Red plaid. Bold and a little rebellious."},
    {id:'brown',name:"Brown Flannel",v:[122,78,46],price:500,flavor:"Cozy brown plaid, like a cabin in the woods."},
    {id:'pink',name:"Pink Flannel",v:[236,120,164],price:500,flavor:"Pink plaid that still somehow looks tough."},
    {id:'black',name:"Black Flannel",v:[54,54,60],price:500,flavor:"Black plaid for moody days and late nights."}]},
  {k:'shirt',name:"Undershirt",outfit:'everyday',base:'white undershirt',opts:[
    {id:'white',name:"White Undershirt",v:null,start:true,flavor:"A plain white tank. Goes with everything."},
    {id:'black',name:"Black Undershirt",v:[34,34,38],price:150,flavor:"A black tank top. Instantly cooler."},
    {id:'brown',name:"Brown Undershirt",v:[104,70,44],price:150,flavor:"An earthy brown tank."},
    {id:'red',name:"Red Undershirt",v:[190,40,44],price:150,flavor:"A bright red tank. Hard to miss."},
    {id:'pink',name:"Pink Undershirt",v:[240,140,180],price:150,flavor:"A soft pink tank."},
    {id:'gold',name:"Gold Undershirt",v:[222,178,60],price:150,flavor:"A golden tank, sunny as a field of wheat."},
    {id:'green',name:"Green Undershirt",v:[70,150,80],price:150,flavor:"A leafy green tank."},
    {id:'teal',name:"Teal Undershirt",v:[40,140,140],price:150,flavor:"A teal tank, like the gulf on a calm day."},
    {id:'grey',name:"Grey Undershirt",v:[140,140,146],price:150,flavor:"A heather grey tank. Comfy."}]},
  {k:'skirt',name:"Skirt",outfit:'everyday',base:'denim skirt',opts:[
    {id:'denim',name:"Denim Skirt",v:null,start:true,flavor:"Her trusty distressed denim skirt."},
    {id:'brown',name:"Brown Skirt",v:[104,70,44],price:400,flavor:"A brown skirt, frayed at the hem."},
    {id:'black',name:"Black Skirt",v:[38,38,44],price:400,flavor:"A black skirt with a little edge."},
    {id:'khaki',name:"Khaki Skirt",v:[170,150,108],price:400,flavor:"A khaki skirt, ready for a hike."},
    {id:'white',name:"White Skirt",v:[226,224,218],price:400,flavor:"A white skirt. Brave, around a garden."},
    {id:'faded',name:"Faded Skirt",v:[140,168,198],price:400,flavor:"Denim washed nearly to sky blue."}]},
  /* her legs (the user, Dec 15): she buys a colour or pattern (Legs) and wears it at any length (Length, free:
     no Wardrobe items, shown once she's not bare-legged): socks up to (v) a share of the way from her boots to
     her skirt's hem, tights (1) all of her legs and what shows through her skirt's rips. A pattern: col, its
     colour; sheer, the colour her skin shows through, a how much (striped legwear was scrapped Dec 15: STRIPES_GONE) */
  {k:'legs',name:"Legs",outfit:'everyday',base:'white tights',opts:[
    {id:'bare',name:"Bare",v:null,start:true,flavor:"Just her legs. Freckled, a little scuffed from the garden."},
    {id:'white',name:"White Legwear",v:{col:[238,238,234]},price:250,flavor:"White socks and tights, any length. Sweet, and doomed around soil."},
    {id:'black',name:"Black Legwear",v:{col:[36,34,40]},price:250,flavor:"Black socks and tights, any length. Go with everything."},
    {id:'grey',name:"Grey Legwear",v:{col:[128,128,134]},price:250,flavor:"Heather grey socks and tights, any length. Comfy."},
    {id:'pink',name:"Pink Legwear",v:{col:[240,150,186]},price:250,flavor:"Pink socks and tights, any length."},
    {id:'sheer',name:"Sheer Legwear",v:{sheer:[40,32,36],a:0.45},price:300,flavor:"Sheer black socks and tights, any length. A little bit fancy."}]},
  {k:'legLen',name:"Length",outfit:'everyday',free:true,opts:[
    {id:'crew',name:"Crew socks",v:0.18},{id:'knee',name:"Knee socks",v:0.5},{id:'thigh',name:"Thigh-highs",v:0.86},{id:'tights',name:"Tights",v:1}],first:'knee'},   /* (shortest to longest; knee socks till she picks) */
  {k:'boots',name:"Boots",outfit:'everyday',base:'brown boots',opts:[
    {id:'brown',name:"Brown Boots",v:null,start:true,flavor:"Her worn brown boots. They know every path in Sweetbay."},
    {id:'black',name:"Black Boots",v:[44,40,42],price:450,flavor:"Black boots that mean business."},
    {id:'tan',name:"Tan Boots",v:[192,146,96],price:450,flavor:"Light tan boots, made for sunny days."},
    {id:'red',name:"Red Boots",v:[168,40,40],price:450,flavor:"Red boots. Very majorette."}]},
  {k:'bikini',name:"Bikini",outfit:'bikini',base:'red bikini',opts:[
    {id:'red',name:"Red Bikini",v:null,start:true,flavor:"Her red bikini, for the pool and the beach."},
    {id:'white',name:"White Bikini",v:[238,236,230],price:350,flavor:"A crisp white bikini."},
    {id:'black',name:"Black Bikini",v:[32,30,34],price:350,flavor:"A classic black bikini."},
    {id:'navy',name:"Navy Bikini",v:[38,54,112],price:350,flavor:"A deep navy bikini."},
    {id:'hotpink',name:"Hot Pink Bikini",v:[236,72,150],price:350,flavor:"A bikini in a very loud pink."},
    {id:'turquoise',name:"Turquoise Bikini",v:[38,186,192],price:350,flavor:"A turquoise bikini to match the water."},
    {id:'sunshine',name:"Sunshine Bikini",v:[246,200,50],price:350,flavor:"A sunny yellow bikini."},
    {id:'yellowflowers',name:"Sunflower Bikini",v:{pat:'flowers',bg:[30,28,32],fg:[250,206,46],mid:[196,104,30]},price:600,flavor:"Yellow flowers on black."},
    {id:'hibiscus',name:"Hibiscus Bikini",v:{print:'hibiscus',cols:[[242,240,234],[214,38,52],[120,14,30],[250,200,60],[64,140,84]]},price:600,flavor:"Red hibiscus on white. Very island."},
    {id:'whiteflowers',name:"Daisy Bikini",v:{pat:'flowers',bg:[36,50,106],fg:[244,244,238],mid:[250,196,60]},price:600,flavor:"White flowers on navy."},
    {id:'pinkflowers',name:"Blossom Bikini",v:{pat:'flowers',bg:[36,176,186],fg:[246,126,176],mid:[252,232,120]},price:600,flavor:"Pink flowers on turquoise."},
    {id:'jaguar',name:"Jaguar Bikini",v:{print:'leopard',cols:[[214,166,92],[178,114,52],[36,26,20]]},from:'jaguarbikini',pic:'jaguar bikini',flavor:"Gold with dark rosettes. Wild."}]},
  {k:'glasses',name:"Sunglasses",outfit:'bikini',base:'white sunglasses',opts:[
    {id:'white',name:"White Sunglasses",v:null,start:true,flavor:"White-framed sunglasses, pushed up on her head."},
    {id:'black',name:"Black Sunglasses",v:[30,30,34],price:200,flavor:"Black frames. Mysterious."},
    {id:'red',name:"Red Sunglasses",v:[200,40,50],price:200,flavor:"Red frames, cherry bright."},
    {id:'pink',name:"Pink Sunglasses",v:[240,130,180],price:200,flavor:"Pink frames. Fun."},
    {id:'gold',name:"Gold Sunglasses",v:[214,170,60],price:200,flavor:"Gold frames, a little glamorous."},
    {id:'blue',name:"Blue Sunglasses",v:[60,110,210],price:200,flavor:"Blue frames, cool as the gulf."}]}];
/* her makeover: every option on offer (seq: the order they're shown in, if not as listed) */
const MAKEOVER_ROWS=[
  {k:'hair',name:"Hair dye",opts:[{id:'red',name:"Red (yours)",v:null},{id:'auburn',name:"Auburn",v:[124,48,30]},{id:'brown',name:"Brown",v:[98,64,40]},
    {id:'blonde',name:"Blonde",v:[232,196,120]},{id:'platinum',name:"Platinum",v:[236,228,208]},{id:'black',name:"Black",v:[34,30,34]},
    {id:'pink',name:"Pink",v:[240,128,176]},{id:'lavender',name:"Lavender",v:[176,150,220]}]},
  {k:'eyes',name:"Contacts",opts:[{id:'green',name:"Green (yours)",v:null},{id:'blue',name:"Blue",v:[52,120,214]},{id:'iceblue',name:"Ice blue",v:[130,196,236]},
    {id:'brown',name:"Brown",v:[110,66,34]},{id:'hazel',name:"Hazel",v:[146,118,52]},{id:'grey',name:"Grey",v:[128,138,150]},
    {id:'violet',name:"Violet",v:[146,84,206]},{id:'amber',name:"Amber",v:[214,146,34]},{id:'red',name:"Red",v:[196,36,48]}]},
  {k:'skin',name:"Skin",opts:            /* (Lab: lightness times, a and b plus; tanning warms her, pinker and more golden, more than it darkens: the user, Dec 15) */[{id:'natural',name:"Natural (yours)",v:null},{id:'fair',name:"Fair",v:[1.05,-2,-5]},{id:'sunkissed',name:"Sun-kissed",v:[0.96,5,8]},
    {id:'tan',name:"Tan",v:[0.9,8,13]},{id:'deeptan',name:"Deep tan",v:[0.84,11,15]},{id:'sunburned',name:"Sunburned",v:[0.97,11,2]}]},
  {k:'freckles',name:"Freckles",seq:['none','light','normal','heavy','extra'],opts:[{id:'normal',name:"Normal (yours)",v:null},
    {id:'none',name:"None",v:{fr:0,blush:0}},{id:'light',name:"Light",v:{fr:0}},{id:'heavy',name:"Heavy",v:{fr:2.2}},{id:'extra',name:"Extra",v:{fr:3.6}}]}];
const STYLE_ROWS=WARDROBE_ROWS.concat(MAKEOVER_ROWS);
const styleRowOf=k=>STYLE_ROWS.find(r=>r.k===k);
/* the option worn (sel: a wear like G.style.wear) and its value */
const styleOptOf=(k,sel)=>{ const r=styleRowOf(k); if(!r) return null; const id=(sel||{})[k]; return r.opts.find(o=>o.id===id)||r.first&&r.opts.find(o=>o.id===r.first)||r.opts[0]; };
const styleVal=(k,sel)=>{ const o=styleOptOf(k,sel); return o?o.v:null; };
/* ---------- her Wardrobe items ---------- */
const wardKey=(r,o)=>'wd_'+r.k+'_'+o.id;
const BIKINI_LOOKS=()=>ALL_TEST||NO_SAVE||typeof STYLE_LIME!=='undefined'&&Object.keys(STYLE_LIME).length>0;
const vCol=v=>Array.isArray(v)&&v.length===3&&v[0]>2?v:v&&v.cols?v.cols[1]:v&&v.fg?v.bg:v&&(v.col||v.sheer)||null;
WARDROBE_ROWS.forEach(r=>!r.free&&r.opts.forEach(o=>{
  const c=vCol(o.v);
  GOODS[wardKey(r,o)]={name:o.name,value:0,kind:'wardrobe',col:c?'rgb('+c.join(',')+')':'#9ab0c8',flavor:o.flavor,
    pic:o.pic||r.base,tint:o.pic||!o.v?null:c,ward:{row:r.k,id:o.id}}; }));
const wardOwned=(r,o)=>!!(G.goods&&G.goods[wardKey(r,o)]>0);
/* what she has: her own clothes from the first, and those that come with gear or finds */
function wardrobeSync(){
  if(!G||!G.goods) return;
  styleOf();
  Object.entries(LEGS_OLD).forEach(([old,[id]])=>{ if(G.goods['wd_legs_'+old]>0){ delete G.goods['wd_legs_'+old]; G.goods['wd_legs_'+id]=1; } });
  Object.entries(STRIPES_GONE).forEach(([old,id])=>{ if(G.goods['wd_legs_'+old]!==undefined){ if(G.goods['wd_legs_'+old]>0) G.goods['wd_legs_'+id]=1; delete G.goods['wd_legs_'+old]; } });
  WARDROBE_ROWS.forEach(r=>!r.free&&r.opts.forEach(o=>{ const k=wardKey(r,o); if(G.goods[k]>0) return;
    if(o.start||o.from&&(G.gear&&G.gear[o.from]||G.goods[o.from]>0)) G.goods[k]=1; }));
}
/* ---------- her look (G.style: {v:2, wear}); a save from before Dec 15 had option numbers ---------- */
const OLD_STYLE={hair:null,eyes:null,skin:null,freckles:['normal','light','light','heavy'],flannel:['evergreen','red','brown','brown','pink','pink','black','black','evergreen','evergreen','black'],
  shirt:['white','black'],skirt:['denim','black','brown','khaki','white','faded'],boots:['brown','black','tan'],
  bikini:['red','white','black','navy','hotpink','turquoise','sunshine','yellowflowers','hibiscus','whiteflowers','pinkflowers','jaguar']};
function styleOf(){
  if(!G.style||G.style.v!==2){ const old=G.style||{}, w={};
    Object.entries(old.wear||{}).forEach(([k,i])=>{ const r=styleRowOf(k); if(!r||typeof i!=='number') return;
      const id=OLD_STYLE[k]?OLD_STYLE[k][i]:r.opts[i]&&r.opts[i].id; if(id) w[k]=id; });
    Object.entries(old.own||{}).forEach(([k,L])=>(L||[]).forEach(i=>{ const r=styleRowOf(k); const id=OLD_STYLE[k]&&OLD_STYLE[k][i];
      const o=r&&r.opts.find(o=>o.id===id); if(o&&r.outfit) G.goods[wardKey(r,o)]=1; }));
    if(G.look==='red'||!G.look&&G.equip&&G.equip.kaitlyn&&G.equip.kaitlyn.clothes==='redflannel') w.flannel='red';   /* (her old home wardrobe's look) */
    G.style={v:2,wear:w}; G.look=null; }
  return G.style;
}
/* (the Legs row's first try, a day old: each colour and length its own item) */
const LEGS_OLD={whitetights:['white','tights'],blacktights:['black','tights'],sheertights:['sheer','tights'],whitecalf:['white','crew'],
  whiteknee:['white','knee'],blackknee:['black','knee'],whitethigh:['white','thigh'],blackthigh:['black','thigh']};
/* (striped legwear, scrapped Dec 15: worn or owned, it's the plain colour instead) */
const STRIPES_GONE={striped:'black',candy:'white'};
const styleWear=()=>{ const w=styleOf().wear, o=LEGS_OLD[w.legs]; if(o){ w.legs=o[0]; w.legLen=o[1]; } if(STRIPES_GONE[w.legs]) w.legs=STRIPES_GONE[w.legs]; return w; };
/* ---------- the doll's pictures, and recolouring them ---------- */
const DOLL={};
function dollLoad(){
  if(DOLL.asked) return DOLL.ready; DOLL.asked=true;
  const want={body:'doll_body',bodyParts:'doll_body_parts',bodyNo:'doll_body_nofreck',face:'doll_face',faceParts:'doll_face_parts',faceNo:'doll_face_nofreck',
    bikini:'doll_bikini',bikiniParts:'doll_bikini_parts',bikiniNo:'doll_bikini_nofreck'};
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
/* the print's colour at (u,v), in hundredths of her height from the middle of her feet (du: one pixel of
   the picture, for smoothing a tile) */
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
/* a painter for her legs in o (a Legs option's value): labs her legs' Lab once her skin's toned, for
   their average lightness; paint(lab, up) a pixel's new colour (up: how far up her leg, 0-255), or null for
   one left bare (above a sock) */
function legsPaint(o,labs){
  let sL=0; labs.forEach(l=>{ sL+=l[0]; }); const mL=sL/Math.max(1,labs.length), to=o.to||1;
  const c0=o.col||o.sheer, t=toLab(c0[0],c0[1],c0[2]);
  return (p,up)=>{
    if(to<1&&up>to*255) return null;
    if(o.sheer){ const a=o.a||0.45; return fromLab(p[0]*(1-a)+(t[0]+(p[0]-mL)*0.6)*a,p[1]*(1-a)+t[1]*a,p[2]*(1-a)+t[2]*a); }
    const band=to<1&&up>to*255-9?-7:0;                         /* (a sock's ribbed top, a little darker) */
    return fromLab(t[0]+(p[0]-mL)*0.8+band,t[1],t[2]); };
}
/* her legs as worn (sel: a wear): the Legs pattern with its Length (to), or null bare-legged */
const legsLook=sel=>{ const o=styleVal('legs',sel); return o?Object.assign({to:styleVal('legLen',sel)},o):null; };
/* a painter for her bikini in o (an option's colour or print), on a picture where she's tall px
   high: labs are its bikini pixels' Lab (for their average); paint(x,y,lab) gives a pixel's new colour,
   x and y from the middle of her feet */
function bikiniPaint(o,tall,labs){
  let sL=0,sa=0,sb=0; labs.forEach(l=>{ sL+=l[0]; sa+=l[1]; sb+=l[2]; });
  const n=Math.max(1,labs.length), m=[sL/n,sa/n,sb/n], k=100/tall, tl={};
  return (x,y,p)=>{ const c=bikiniAt(o,x*k,y*k,k), key=c[0]*65536+c[1]*256+c[2], t=tl[key]||(tl[key]=toLab(c[0],c[1],c[2]));
    return fromLab(t[0]+(p[0]-m[0])*0.85,t[1]+(p[1]-m[1])*0.1,t[2]+(p[2]-m[2])*0.1); };
}
/* the doll in the chosen look: one picture (body, bikini or face) as ImageData, the way 36-style.js's
   styleBuild does a set */
/* how much of a tint a pixel takes, by its own lightness (Lab): none for the black lines drawn round and in
   her hair and clothes, so blonde hair or a pale flannel keeps its lines (the user, Dec 16) */
const tintTakes=(L,part)=>clamp(part==='hair'?(L-10)/14:(L-6)/10,0,1);
function dollDress(which,sel){
  const base=DOLL[which], P=DOLL[which+'Parts'].data, no=DOLL[which+'No'];
  const W=base.width, H=base.height, out=new ImageData(new Uint8ClampedArray(base.data),W,H), d=out.data;
  const id=k=>DOLL_PARTS.indexOf(k)+1, val=k=>styleVal(k,sel);
  const each=(part,f)=>{ const pid=id(part); for(let i=0;i<W*H;i++) if(P[i*4]===pid&&d[i*4+3]>0) f(i); };
  const put=(i,c)=>{ d[i*4]=c[0]; d[i*4+1]=c[1]; d[i*4+2]=c[2]; }, lab=i=>toLab(d[i*4],d[i*4+1],d[i*4+2]);
  /* the freckles faded or deepened and the blush cleared (foundation) first: they change the pixels the tints start from */
  const fr=val('freckles');
  if(fr&&no) each('freckles',i=>{ for(let c=0;c<3;c++) d[i*4+c]=Math.max(0,Math.min(255,no.data[i*4+c]+(base.data[i*4+c]-no.data[i*4+c])*fr.fr)); });
  if(fr&&fr.blush===0) dollFoundation(d,P,W,H,id);
  const tint=(part,rgb,contrast,keep)=>{ const L=[]; let sL=0,sa=0,sb=0;
    each(part,i=>{ const l=lab(i); L.push(i,l); sL+=l[0]; sa+=l[1]; sb+=l[2]; });
    const n=L.length/2; if(!n) return; const m=[sL/n,sa/n,sb/n], t=toLab(rgb[0],rgb[1],rgb[2]);
    for(let j=0;j<L.length;j+=2){ const p=L[j+1], w=tintTakes(p[0],part), u=1-w; put(L[j],fromLab((t[0]+(p[0]-m[0])*contrast)*w+p[0]*u,(t[1]+(p[1]-m[1])*keep)*w+p[1]*u,(t[2]+(p[2]-m[2])*keep)*w+p[2]*u)); } };
  const sk=val('skin');
  if(sk) ['skin','freckles','blush','lips','legs'].forEach(part=>each(part,i=>{ const l=lab(i); put(i,fromLab(l[0]*sk[0],l[1]+sk[1],l[2]+sk[2])); }));
  const bt=val('boots'); if(bt) tint('boots',bt,1,0.2);
  const lgv=legsLook(sel);
  if(lgv){ const lp=[]; each('legs',i=>lp.push(i)); const labs=lp.map(lab), paint=legsPaint(lgv,labs);
    lp.forEach((i,j)=>{ const c=paint(labs[j],P[i*4+1],P[i*4+2]); if(c) put(i,c); }); }
  const bkPx=[]; each('bikini',i=>bkPx.push(i));
  if(bkPx.length){ const labs=bkPx.map(lab), paint=bikiniPaint(val('bikini'),H-8,labs);   /* (from the middle of her feet: 4 px of margin round the doll) */
    bkPx.forEach((i,j)=>put(i,paint(i%W-W/2,((i/W)|0)-(H-4),labs[j]))); }
  const fl=val('flannel');
  if(Array.isArray(fl)){ tint('plaid',fl,1.05,0.25); tint('cuff',fl.map(c=>Math.round(c+(255-c)*0.55)),0.8,0.25); }
  const sh=val('shirt'); if(sh) tint('shirt',sh,0.6,0.25);
  const sr=val('skirt'); if(sr) tint('skirt',sr,1,0.15);
  const hr=val('hair'); if(hr) tint('hair',hr,1.1,0.2);
  const ey=val('eyes'); if(ey) tint('eyes',ey,1,0.15);
  const gl=val('glasses'); if(gl) tint('glasses',gl,0.7,0.2);
  return out;
}
/* foundation: the blush on her cheeks evened out to the skin round it (its own lightness kept, a little lifted) */
function dollFoundation(d,P,W,H,id){
  let n=0,sa=0,sb=0; const S=id('skin'), Bl=id('blush');
  for(let i=0;i<W*H;i++) if(P[i*4]===S&&d[i*4+3]>0){ const l=toLab(d[i*4],d[i*4+1],d[i*4+2]); if(l[0]>60){ sa+=l[1]; sb+=l[2]; n++; } }
  if(!n) return; const ma=sa/n, mb=sb/n;
  for(let i=0;i<W*H;i++) if(P[i*4]===Bl&&d[i*4+3]>0){ const l=toLab(d[i*4],d[i*4+1],d[i*4+2]), c=fromLab(Math.min(100,l[0]+2),ma+(l[1]-ma)*0.15,mb+(l[2]-mb)*0.3);
    d[i*4]=c[0]; d[i*4+1]=c[1]; d[i*4+2]=c[2]; }
}
const DOLL_CV={body:document.createElement('canvas'),face:document.createElement('canvas')};
function dollRedraw(){
  DOLL.inBikini=dollInBikini();
  for(const w of ['body','face']){ const im=dollDress(w==='body'&&DOLL.inBikini?'bikini':w,boutique.sel), c=DOLL_CV[w]; c.width=im.width; c.height=im.height; c.getContext('2d').putImageData(im,0,0); }
  DOLL.dirty=false;
  if(DOLL.inBikini) dollPtBikini(boutique.sel);
}
/* in her bikini the face is her bikini portrait (sunglasses and all), made in the look tried on as her
   sets are (36-style.js's styleBuild), the last one shown till the new one's made */
function dollPtBikini(sel){
  const key=JSON.stringify(sel); if(DOLL.ptKey===key) return; DOLL.ptKey=key;
  if(typeof styleBuild!=='function'||typeof STYLE_SETS==='undefined'||!STYLE_SETS.ptbikini) return;
  if(!DOLL.ptParts){ DOLL.ptParts=new Image(); DOLL.ptParts.src='assets/sprites/'+STYLE_SETS.ptbikini; }
  const go=()=>{ if(DOLL.ptKey!==key) return; const P=DOLL.ptParts;
    if(!(IMG_PT_BIKINI.complete&&IMG_PT_BIKINI.naturalWidth&&P.complete&&P.naturalWidth)){ setTimeout(go,80); return; }
    styleBuild('ptbikini',IMG_PT_BIKINI,P,sel,null,true).then(cv=>{ if(DOLL.ptKey===key) DOLL.pt=cv; }).catch(()=>{}); };
  go();
}
/* ---------- a Wardrobe item's icon: its own picture, or its row's recoloured (36-style.js's way, in Lab) ---------- */
const WARD_ICON={};
/* (not goods, just an icon: the Tipsy Toad's green chartreuse, the wine bottle in green till it has its own picture) */
const ICON_ONLY={chartreuse:{tint:[150,196,44],pic:'elderberry wine',label:[0.1,0.5,0.9,0.86]}};
function wardIcon(k){
  const g=GOODS[k]||ICON_ONLY[k]; if(!g||!g.tint) return null;
  if(WARD_ICON[k]!==undefined) return WARD_ICON[k];
  const r=typeof SHOP_ART!=='undefined'&&SHOP_ART[g.pic], img=shopArtImg(); if(!r||!img) return null;
  const [sx,sy,w,h]=r, cv=document.createElement('canvas'); cv.width=w; cv.height=h; const c=cv.getContext('2d');
  c.drawImage(img,sx,sy,w,h,0,0,w,h); const D=c.getImageData(0,0,w,h), d=D.data, L=[]; let sL=0,sa=0,sb=0;
  for(let i=0;i<w*h;i++){ if(d[i*4+3]<20) continue; const l=toLab(d[i*4],d[i*4+1],d[i*4+2]); if(Math.hypot(l[1],l[2])<12&&g.pic!=='white undershirt'&&g.pic!=='white sunglasses') continue;
    if(l[0]<14) continue; L.push(i,l); sL+=l[0]; sa+=l[1]; sb+=l[2]; }      /* (its coloured part: not its outline, nor white bits unless it's white) */
  const n=L.length/2;
  if(n){ const m=[sL/n,sa/n,sb/n], t=toLab(...g.tint);
    for(let j=0;j<L.length;j+=2){ const i=L[j], p=L[j+1], q=fromLab(t[0]+(p[0]-m[0]),t[1]+(p[1]-m[1])*0.25,t[2]+(p[2]-m[2])*0.25); d[i*4]=q[0]; d[i*4+1]=q[1]; d[i*4+2]=q[2]; } }
  c.putImageData(D,0,0);
  if(g.label){ const [x0,y0,x1,y1]=g.label.map((v,i)=>Math.round(v*(i%2?h:w))), lw=x1-x0, lh=y1-y0, u=Math.max(1,Math.round(lw/12)), mx=x0+Math.round(lw/2), my=y0+Math.round(lh/2);   /* (its own label over the borrowed bottle's: a monk's cross) */
    c.fillStyle='#2e3a12'; c.fillRect(x0,y0,lw,lh); c.fillStyle='#eef0c4'; c.fillRect(x0+u,y0+u,lw-2*u,lh-2*u);
    c.fillStyle='#5c7a1e'; c.fillRect(mx-u,my-Math.round(lh*0.28),2*u,Math.round(lh*0.56)); c.fillRect(mx-Math.round(lw*0.22),my-Math.round(lh*0.14),Math.round(lw*0.44),2*u); }
  return WARD_ICON[k]=cv;
}
/* draws it like drawShopPic: true if it had a picture */
function drawWardIcon(k,cx,cy,bw,bh){
  const cv=wardIcon(k); if(!cv) return false;
  const s=Math.min(1,bw*SC/cv.width,bh*SC/cv.height);
  b.save(); b.scale(1/SC,1/SC); b.imageSmoothingEnabled=true;
  b.drawImage(cv,Math.round(cx*SC-cv.width*s/2),Math.round(cy*SC-cv.height*s/2),cv.width*s,cv.height*s); b.restore(); return true;
}
/* ---------- the doll screens ---------- */
let boutique=null;
const DOLL_OUTFITS=[{k:'everyday',name:"Everyday",pic:'body'},{k:'bikini',name:"Bikini",pic:'bikini',shown:()=>BIKINI_LOOKS()&&boutique&&boutique.where==='boutique'}];
const dollOutfits=()=>DOLL_OUTFITS.filter(o=>!o.shown||o.shown());
const dollOutfit=()=>{ const L=dollOutfits(); return L[Math.min(boutique&&boutique.outfit||0,L.length-1)]; };
/* the doll's in her bikini: the outfit picked in the Wardrobe; in the Makeover, the one she has on */
const dollInBikini=()=>!!boutique&&!!DOLL.bikini&&(boutique.mode==='makeover'?!!G.suit:dollOutfit().pic==='bikini');
const OUTFIT_ROW={k:'_outfit',name:"Outfit"};
/* the rows: the Wardrobe's outfit and then its clothes; the Makeover's */
const styleRows=()=>!boutique?[]:boutique.mode==='makeover'?MAKEOVER_ROWS:[OUTFIT_ROW].concat(WARDROBE_ROWS.filter(r=>r.outfit===dollOutfit().k&&(r.k!=='legLen'||styleVal('legs',boutique.sel))));
/* a row's choices: the outfits; the clothes she owns; every makeover option, in its order */
function rowOpts(R){
  if(R.k==='_outfit') return dollOutfits().map(o=>({id:o.k,name:o.name}));
  if(R.free) return R.opts;
  if(R.outfit) return R.opts.filter(o=>wardOwned(R,o));
  return R.seq?R.seq.map(id=>R.opts.find(o=>o.id===id)):R.opts;
}
const rowPick=R=>R.k==='_outfit'?dollOutfit().k:styleOptOf(R.k,boutique.sel).id;
/* The screen (the user, Dec 19: her whole portrait, bigger words, and the list scrolling when it's longer than its room):
   wide, her figure at the left, her face in the middle and the rows at the right; tall, the rows under her face.
   bqLay: doll and face {x,y,w,h}, rows {x,y,w,rowH,n: how many show}, and the buttons' y. */
const BQ={x:8,y:8,w:344};
const BQ_ROWS=()=>styleRows().length+3;                        /* (Wear this, Default look, Leave) */
const BQ_BTN={x:BQ.x+12,w:104,step:108};
function bqLay(){
  const H=WIDE?464:440, by=BQ.y+H-62, y0=BQ.y+34, hh=by-10-y0, PR=299/330;
  if(WIDE){ const in_=BQ.w-36, rw=Math.round(in_*0.40), fw=Math.round(in_*0.31), dw=in_-rw-fw-20, fh=Math.round(fw/PR), rowH=55, n=Math.floor(hh/rowH);
    return {H,by,doll:{x:BQ.x+18,y:y0,w:dw,h:hh},face:{x:BQ.x+18+dw+10,y:y0+Math.max(0,(hh-fh)/2),w:fw,h:fh},rows:{x:BQ.x+BQ.w-18-rw,y:y0+Math.round((hh-n*rowH)/2),w:rw,rowH,n}}; }
  const rw=BQ.w-182-12, fw=136, fh=Math.round(fw/PR), ry=y0+fh+12, rowH=30;
  return {H,by,doll:{x:BQ.x+12,y:y0,w:164,h:hh},face:{x:BQ.x+182+(rw-fw)/2,y:y0,w:fw,h:fh},rows:{x:BQ.x+182,y:ry,w:rw,rowH,n:Math.floor((by-8-ry)/rowH)}}; }
/* the first row showing, so the one picked is among them */
function bqTop(L){ const B=boutique, N=styleRows().length, r=Math.min(B.row,N-1); if(B.row<N){ if(r<B.top) B.top=r; if(r>=B.top+L.rows.n) B.top=r-L.rows.n+1; } return B.top=clamp(B.top||0,0,Math.max(0,N-L.rows.n)); }
/* open a screen: mode 'wardrobe' or 'makeover', where 'boutique' or 'home' */
function openBoutique(mode,where){
  wardrobeSync();
  mode=mode||'wardrobe'; where=where||(G.indoors?'home':'boutique');
  boutique={mode,where,row:0,sel:Object.assign({},styleWear()),msg:"",msgT:0,outfit:0,top:0};
  boutique.outfit=Math.max(0,dollOutfits().findIndex(o=>o.k===(G.suit?'bikini':'everyday')));
  dollLoad(); DOLL.dirty=true; G.scene='boutique'; padVec={x:0,y:0}; padId=null;
}
const boutiqueTitle=()=>boutique.mode==='makeover'?"Beach Boutique Makeover":boutique.where==='home'?"Home Wardrobe":"Beach Boutique Wardrobe";
/* the Makeover's price: MAKEOVER_COST for each feature changed */
const boutiqueCost=()=>boutique.mode!=='makeover'?0:MAKEOVER_ROWS.filter(r=>styleOptOf(r.k,boutique.sel).id!==styleOptOf(r.k,styleWear()).id).length*MAKEOVER_COST;
const wearSame=(a,b2)=>STYLE_ROWS.every(r=>styleOptOf(r.k,a).id===styleOptOf(r.k,b2).id);
function boutiqueBuy(){
  const B=boutique, cost=boutiqueCost(), wear=Object.assign({},B.sel), suit=B.mode==='makeover'?!!G.suit:dollOutfit().k==='bikini';
  if(wearSame(wear,styleWear())&&suit===!!G.suit){ closeBoutique(); return; }
  if(G.coins<cost){ B.msg="Not enough coins, darling."; B.msgT=2600; sfxAt('cant_do_that'); return; }
  G.coins-=cost; if(cost) sfxAt('buy');
  const kind=B.mode==='makeover'?'makeover':B.where;
  boutique=null; G.scene='world';
  startChanging({wear,suit,kind});
}
function boutiqueStep(r,d){
  const R=styleRows()[r], L=rowOpts(R); if(L.length<2){ sfxAt('cant_do_that'); return; }
  const cur=L.findIndex(o=>o.id===rowPick(R)), i=((cur<0?0:cur)+d+L.length)%L.length;
  if(R.k==='_outfit'){ boutique.outfit=dollOutfits().findIndex(o=>o.k===L[i].id); boutique.row=Math.min(boutique.row,BQ_ROWS()-1); }
  else boutique.sel[R.k]=L[i].id;
  DOLL.dirty=true; sfxAt('menu_move');
}
/* Default look: what's on this screen back to how she started (the clothes of the outfit shown, or in the Makeover her own hair,
   eyes, skin and freckles). Only tried on, like any other: Wear this (or Buy) puts it on. */
const DEFAULT_ROWS=()=>styleRows().filter(r=>r.k!=='_outfit').concat(boutique.mode==='makeover'||dollOutfit().k!=='everyday'?[]:[styleRowOf('legLen')]);
function boutiqueDefault(){
  const B=boutique, was=JSON.stringify(B.sel); DEFAULT_ROWS().forEach(r=>{ delete B.sel[r.k]; });
  if(JSON.stringify(B.sel)===was){ B.msg="That's already her default look."; B.msgT=2200; sfxAt('cant_do_that'); return; }
  DOLL.dirty=true; sfxAt('menu_toggle');
}
function boutiqueKey(k){
  const B=boutique, rows=styleRows(), n=rows.length, btn=B.row>=n;      /* (the three buttons side by side: left and right between them) */
  if(isUp(k)) B.row=btn?Math.max(0,rows.length-1):B.row?B.row-1:rows.length;
  else if(isDown(k)) B.row=btn?0:B.row+1;
  else if(isLeft(k)||isRight(k)){ if(btn) B.row=n+(B.row-n+(isLeft(k)?2:1))%3; else boutiqueStep(B.row,isLeft(k)?-1:1); }
  else if(isOk(k)){ if(B.row===rows.length) boutiqueBuy(); else if(B.row===n+1) boutiqueDefault(); else if(B.row===n+2) closeBoutique(); else boutiqueStep(B.row,1); }
  else if(k==='r') boutiqueDefault();
  else if(isBack(k)) closeBoutique();
}
function boutiqueTouch(x,y){
  const B=boutique, rows=styleRows(), L=bqLay(), R=L.rows, top=bqTop(L);
  for(let j=0;j<Math.min(R.n,rows.length);j++){ const ry=R.y+j*R.rowH, i=top+j;
    if(y>=ry&&y<ry+R.rowH&&x>=R.x-4&&x<R.x+R.w+6){ B.row=i; boutiqueStep(i,x<R.x+R.w/2?-1:1); return; } }
  if(rows.length>R.n&&x>=R.x-4){ if(y<R.y&&y>R.y-14&&top>0){ B.top--; B.row=clamp(B.row,B.top,B.top+R.n-1); return; } if(y>=R.y+R.n*R.rowH&&y<L.by&&top+R.n<rows.length){ B.top++; B.row=clamp(B.row,B.top,B.top+R.n-1); return; } }
  if(y>=L.by&&y<L.by+30){ const j=clamp(Math.floor((x-BQ_BTN.x+3)/BQ_BTN.step),0,2); B.row=rows.length+j; [boutiqueBuy,boutiqueDefault,closeBoutique][j](); }
}
function closeBoutique(){ boutique=null; G.scene='world'; }
function drawBoutique(dt){
  const B=boutique; if(!B) return; const rows=styleRows();
  if(DOLL.ready&&(DOLL.dirty||DOLL.inBikini!==dollInBikini())) dollRedraw();
  if(B.msgT>0) B.msgT-=dt;
  if(!WIDE){ b.fillStyle='#1a1830'; b.fillRect(0,-20,LW,SCREEN_H+40); }
  const Ly=bqLay(), by=Ly.by, D=Ly.doll, F=Ly.face, R=Ly.rows;
  panel(BQ.x,BQ.y,BQ.w,Ly.H);
  /* the doll: her figure, on a little round stage, and her face close up */
  b.fillStyle='rgba(255,220,240,.08)'; b.beginPath(); b.roundRect(D.x,D.y,D.w,D.h,10); b.fill();
  const g=b.createRadialGradient(D.x+D.w/2,D.y+D.h-14,4,D.x+D.w/2,D.y+D.h-14,70);
  g.addColorStop(0,'rgba(255,200,230,.35)'); g.addColorStop(1,'rgba(255,200,230,0)'); b.fillStyle=g; b.fillRect(D.x,D.y,D.w,D.h);
  if(DOLL.ready){
    const bc=DOLL_CV.body, s=Math.min((D.h-14)/bc.height,(D.w-4)/bc.width,1.4), bw=bc.width*s, bh=bc.height*s;
    b.imageSmoothingEnabled=bc.height>400;
    b.drawImage(bc,D.x+(D.w-bw)/2,D.y+D.h-8-bh,bw,bh); b.imageSmoothingEnabled=true;
    const fc=DOLL.inBikini&&DOLL.pt||DOLL_CV.face;
    b.save(); b.beginPath(); b.roundRect(F.x,F.y,F.w,F.h,8); b.clip();
    b.fillStyle='rgba(255,220,240,.12)'; b.fillRect(F.x,F.y,F.w,F.h);
    b.imageSmoothingQuality='high'; b.drawImage(fc,F.x,F.y,F.w,F.h); b.restore(); }
  /* the rows (as many as there's room for, gliding), and the buttons */
  const top=bqTop(Ly), vt=glide(B,'vtop',top,B.mode+dollOutfit().k), rowY=i=>R.y+(i-vt)*R.rowH, many=rows.length>R.n, sz=WIDE?[17,25]:[13,17];
  const near=i=>i>vt-1&&i<vt+R.n, box=c=>clipTo(c,R.x-6,R.y,R.w+12,R.n*R.rowH);
  box(b);
  rows.forEach((r,i)=>{ if(!near(i)) return; const ry=rowY(i), on=B.row===i, cy=ry+R.rowH/2;
    b.fillStyle=on?'rgba(255,224,138,.2)':'rgba(10,15,42,.2)'; b.beginPath(); b.roundRect(R.x-4,ry+1,R.w+8,R.rowH-2,6); b.fill();
    if(on){ b.strokeStyle='rgba(255,224,138,.6)'; b.lineWidth=1.1; b.beginPath(); b.roundRect(R.x-3.5,ry+1.5,R.w+7,R.rowH-3,6); b.stroke(); }
    if(r.k==='_outfit'||r.k==='skin') return;
    const o=styleOptOf(r.k,B.sel), v=o&&o.v, sw=v===null?null:Array.isArray(v)&&v[0]>2?v:v&&v.cols?v.cols[0]:v&&v.bg?v.bg:v&&(v.col||v.sheer)||null, q=WIDE?8:6, sx=R.x+R.w-q-4;
    if(sw){ b.fillStyle='rgb('+sw.join(',')+')'; b.beginPath(); b.arc(sx,cy,q,0,TAU); b.fill(); b.strokeStyle='rgba(255,255,255,.6)'; b.lineWidth=1; b.stroke();
      if(v&&(v.cols||v.fg)){ b.fillStyle='rgb('+(v.fg||v.cols[v.cols.length>3?1:2]).join(',')+')'; b.beginPath(); b.arc(sx-q/3,cy-q/3,q*0.37,0,TAU); b.arc(sx+q/3,cy+q/3,q*0.3,0,TAU); b.fill(); } } });
  unclip(b);
  const cost=boutiqueCost();
  [0,1,2].forEach(j=>winButton(BQ_BTN.x+j*BQ_BTN.step,by,BQ_BTN.w,30,B.row===rows.length+j,false));
  blit();
  TS(boutiqueTitle(),LW/2,BQ.y+24,WIDE?22:18,WIN_TXT.title,'center',true);
  box(m);
  rows.forEach((r,i)=>{ if(!near(i)) return; const ry=rowY(i), L=rowOpts(r), o=L.find(o=>o.id===rowPick(r))||L[0], arrows=L.length>1;
    TS(r.name,R.x+4,ry+(WIDE?20:12),sz[0],WIN_TXT.note,'left');
    TSfit((arrows?"◀ ":"")+(o?o.name:"")+(arrows?" ▶":""),R.x+4,ry+(WIDE?45:26),R.w-(WIDE?34:24),sz[1],WIN_TXT.body,'left',B.row===i); });
  unclip(m);
  if(many){ if(top>0) TS("▲",R.x+R.w/2,R.y-1,12,WIN_TXT.gold,'center'); if(top+R.n<rows.length) TS("▼",R.x+R.w/2,R.y+R.n*R.rowH+11,12,WIN_TXT.gold,'center'); }
  const mk=B.mode==='makeover', btnX=j=>BQ_BTN.x+j*BQ_BTN.step+BQ_BTN.w/2, bs=WIDE?17:13.5;
  TS(mk?(cost?"Buy  ·  "+cost+"c":"No changes"):"Wear this",btnX(0),by+20.5,bs,G.coins>=cost?WIN_TXT.gold:WIN_TXT.bad,'center',true);
  TS((padOn()?PADCH.square+" ":"")+"Default look",btnX(1),by+20.5,WIDE?bs:padOn()?11:bs,WIN_TXT.body,'center',true);
  TS("Leave",btnX(2),by+20.5,bs,WIN_TXT.body,'center',true);
  TS(B.msgT>0?B.msg:mk?MAKEOVER_COST+"c a change  ·  You have "+G.coins+"c":B.where==='home'?"Ruby's boutique sells more clothes":"Free: wear anything in your wardrobe",LW/2,by+49,WIDE?15:12.5,B.msgT>0?WIN_TXT.good:WIN_TXT.note,'center');
}
/* ---- changing (the user, Dec 14-15): she walks to a changing spot and out of sight behind it (the boutique's
   curtain, through the open side of its booth; her wardrobe at home), keeping her old look till she's
   hidden; there the new look's put on (G.style.wear, and her bikini: G.suit) and every picture of her is
   made in it (36-style.js), a bar filling (drawChangingBar); then she walks back out in it and does a
   little pose (her changing sheets' last frames: POSE). A makeover at the boutique's vanity fades the
   room out and in instead. She can't be moved meanwhile, and the clock waits. A spot's path is her place
   (not her feet in a place; her feet at home), clip: she's drawn only on that side of x while in it. ---- */
const CHANGE_MIN=1200, CHANGE_MAX=20000, FADE_MS=450, POSE_FRAME_MS=64;
const CHANGE_SETS=()=>typeof STYLE_MAP!=='undefined'?STYLE_MAP.concat(STYLE_REST,['bikinirun'],Object.keys(STYLE_SETS).filter(k=>/^face:/.test(k)),G.suit?['batlbikini','kobikini','ptbikinibattle']:[]):[];   /* (everything, her faces and bikini run too: nothing plain after) */
const CHANGE_SPOTS={boutique:{out:{x:190,y:252},door:{x:190,y:232},hide:{x:132,y:232},clipX:170,front:250},
  home:{out:{x:200,y:448},door:{x:198,y:418},hide:{x:142,y:418},clipX:181,front:432}};
/* her pose as she comes out: in her bikini her getting-ready frames 34-64, else her done-swimming 50-64 */
const POSE={bikini:{way:'in',from:33,to:63},everyday:{way:'out',from:49,to:63}};
const BOOTH=CHANGE_SPOTS.boutique;
function startChanging(o){
  const S=CHANGE_SPOTS[o.kind], C={t:0,phase:'in',kind:o.kind,pend:o,bar:0,path:S?[S.out,S.door,S.hide]:[]};
  G.changing=C; Object.assign(G.player,{moving:false,running:false}); padVec={x:0,y:0};
}
const changingHere=()=>{ const C=G.changing; return !!C&&(C.kind==='home'?G.indoors:!G.indoors&&G.area==='boutique'); };
/* her walk along the path, a step at a time (false when she's there) */
function boothWalk(dt,path){
  const P=G.player, t=path[0]; if(!t){ P.moving=false; return false; }
  const sp=(G.indoors?WALK_SPEED*WORLD_ZOOM*houseKait()/houseK():WALK_SPEED*placeKait())*dt*0.8;
  const dx=t.x-P.x, dy=t.y-P.y, d=Math.hypot(dx,dy);
  if(d<=sp){ P.x=t.x; P.y=t.y; path.shift(); if(!path.length){ P.moving=false; return false; } return true; }
  P.x+=dx/d*sp; P.y+=dy/d*sp; P.dir=dirFromVec(dx,dy);
  const was=P.walkT||0; P.walkT=was+dt; P.moving=true; P.running=false; P.animT=P.walkT;
  if(Math.floor(P.walkT/STEP_MS)>Math.floor(was/STEP_MS)) footstep();
  return true;
}
/* true while she's changing (nothing else happens) */
function updateChanging(dt){
  const C=G.changing; if(!C) return false;
  if(!changingHere()){ G.changing=null; return false; }
  const P=G.player, mk=C.kind==='makeover';
  if(C.phase==='in'){
    if(mk?(C.t+=dt)<FADE_MS:boothWalk(dt,C.path)) return true;
    G.style.wear=C.pend.wear; if(C.pend.suit!==!!G.suit){ G.suit=C.pend.suit; G.wet=false; }   /* (out of sight: the new look goes on) */
    autoSave(); C.phase='wait'; C.t=0; P.dir=4; P.moving=false; }
  C.bar=Math.max(C.bar||0,typeof styleProgress==='function'?styleProgress(CHANGE_SETS()):1);
  if(C.phase==='wait'){ C.t+=dt; P.idleT=(P.idleT||0)+dt; P.animT=P.idleT;
    if(C.t>=CHANGE_MIN&&(C.bar>=1||C.t>=CHANGE_MAX)){ C.phase='out'; C.t=0; C.path=mk?[]:[CHANGE_SPOTS[C.kind].door,CHANGE_SPOTS[C.kind].out]; sfxAt('changed_clothes'); }   /* (CHANGE_MAX: out she comes whatever's still being made) */
    return true; }
  if(C.phase==='out'){ if(mk?(C.t+=dt)<FADE_MS:boothWalk(dt,C.path)) return true; C.phase='pose'; C.t=0; P.dir=4; P.moving=false; }
  if(C.phase==='pose'){ const Q=POSE[G.suit?'bikini':'everyday']; C.t+=dt;
    if(C.t<(Q.to-Q.from+1)*POSE_FRAME_MS) return true; }
  G.changing=null; P.dir=4; P.moving=false; return false;
}
/* while behind her wardrobe at home: she's drawn only right of its edge (screen x for xs), else null */
const changeClip=()=>{ const C=G.changing; if(!C||C.kind!=='home'||!changingHere()) return null;   /* (at the boutique the curtain's a prop she goes behind: the user, Dec 15) */
  const S=CHANGE_SPOTS[C.kind]; return G.player.y<S.front?S.clipX:null; };
const boothClipX=()=>changeClip();
const kaitInBooth=()=>!!G.changing&&G.changing.kind==='makeover'&&G.changing.phase==='wait';
function drawBoothCurtain(){}
/* her pose as she comes out (drawn in place of her, round her feet): true if drawn */
function drawChangePose(c,sx,sy){
  const C=G.changing; if(!C||C.phase!=='pose') return false;
  const Q=POSE[G.suit?'bikini':'everyday'], i=Math.min(Q.to,Q.from+Math.floor(C.t/POSE_FRAME_MS));
  return typeof drawChangeFrame==='function'&&drawChangeFrame(c,Q.way,i,sx,sy);
}
/* the room fading for a makeover (0 clear, 1 dark) */
function makeoverDark(){ const C=G.changing; if(!C||C.kind!=='makeover'||!changingHere()) return 0;
  return C.phase==='in'?Math.min(1,C.t/FADE_MS):C.phase==='wait'?1:C.phase==='out'?Math.max(0,1-C.t/FADE_MS):0; }
/* the bar while she changes, over the room, words and all drawn with the scene (words drawn on the
   screen after it left a faint ghost there once it was gone) */
function drawChangingBar(words){
  const C=G.changing; if(!C||words||!changingHere()) return;
  const dk=makeoverDark(); if(dk>0){ b.fillStyle='rgba(8,6,16,'+dk+')'; b.fillRect(0,0,SCR_W,VIEW_H); }
  if(C.phase!=='wait') return;
  const w=180, x=(SCR_W-w)/2, y=VIEW_H*0.72, word=C.kind==='makeover'?"Makeover":"Changing";
  b.fillStyle='rgba(20,18,40,.82)'; b.beginPath(); b.roundRect(x-10,y-26,w+20,52,10); b.fill();
  b.fillStyle='rgba(255,255,255,.15)'; b.beginPath(); b.roundRect(x,y+4,w,10,5); b.fill();
  b.fillStyle='#ffe08a'; b.beginPath(); b.roundRect(x,y+4,Math.max(8,w*Math.min(1,C.bar||0)),10,5); b.fill();
  b.font='bold '+(fontPx(15)/SC)+'px '+FONT; b.textAlign='left'; b.fillStyle='#0a0f2a';
  const t=word+'.'.repeat(1+Math.floor(G.t/400)%3), x0=SCR_W/2-b.measureText(word+"...").width/2;   /* (the word stays put as the dots come and go) */
  b.fillText(t,x0+0.8,y-7.2); b.fillStyle=WIN_TXT.title; b.fillText(t,x0,y-8);
}
/* ---------- Ruby (her own art since Dec 18: FOLK_PEOPLE, 33-folk.js) ---------- */
/* what she says: the first time, her hello and what she does here; after, a line of the day */
const RUBY_HELLO=["...you got a boyfriend? That's okay. We can fix that.",
  "I'm Ruby. Welcome to my boutique, darling.",
  "Anything you buy from me goes straight into your wardrobe. Change at my curtain, or at home.",
  "And the vanity in the corner is for makeovers: hair, eyes, skin and freckles. "+MAKEOVER_COST+" a change, and only here."];
/* (her lines at work, by the mirror and the racks; the rest of what she says is with everyone's: 38-folk-lines.js) */
const RUBY_LINES=["New stock every season. Well. Some seasons.","That outfit? Cute. Now imagine it in pink.",
  "The vanity's open if you want a whole new you.","Bikinis are in the back. Everything's in the back. It's a small shop.",
  "Confidence is the best accessory. Second best is a good pair of sunglasses.",
  "That musician's been past my window six times today. He thinks I can't see him. It's a WINDOW, darling.",
  "Show me a color you're scared of. That's where we'll start.","Sand is the enemy of silk. And of my floors. Wipe your boots, darling.",
  "The mirror never lies. But I did hang it at a very flattering angle.","I once made a gown out of a parachute. It came down beautifully.",
  "Never wear white in a garden. Or do, and be magnificent about it.","Freckles! You can't buy those. Believe me, I've tried to stock them."];
/* her shop: what she sells that Kaitlyn hasn't got, straight into her wardrobe */
function rubyRows(){
  wardrobeSync();
  return WARDROBE_ROWS.filter(r=>!r.free&&(r.outfit!=='bikini'||BIKINI_LOOKS())).flatMap(r=>r.opts.filter(o=>o.price&&!wardOwned(r,o)).map(o=>{ const k=wardKey(r,o);
    return {name:o.name,cost:o.price,desc:o.flavor+" Goes in your Wardrobe.",art:{good:k},
      buy:()=>{ G.goods[k]=1; say("The "+o.name+" is in your wardrobe now."); return true; }}; }));
}
/* the boutique's vanity, bottom left: makeovers */
const VANITY={x:118,y:410,r:40};
const nearVanity=(f=1)=>G.area==='boutique'&&!G.indoors&&Math.hypot(G.player.x-VANITY.x,G.player.y-VANITY.y)<VANITY.r*f;
