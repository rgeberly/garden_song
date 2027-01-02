/* ================================================================
   THINGS TO KICK (Dec 31, 2026, the user's: drafts/doors-and-kick-draft.md): pots, crates, barrels and urns standing about in the wild places and
   the dungeons (never in anyone's yard), often two or three together, and one gumball machine. How a kick finds them: KICKABLE (141-map-kick.js).

   POTS[area] is [[x, y, kind, id], ...], from POT_LIST (js/data/pots.js: moved, added and taken out in the prop editor's Chests and pots layer): feet
   in the place's own px; found by overnight/potspots2.js (tucked against a wall, fence or tree, off the ways through, in
   plain sight, nothing cut off by one) and looked at since. A turned crate (crate2) goes along a slanted wall: its foot is its near corner. PT_KIND: each kind's picture ('shop items/'), how tall it stands (px at her full size)
   and its sound. Each is solid while it stands. One kicked to bits is back the next day (PT_DAYS; G.pots {id: day}, save key 'kp'). What was in it:
   PT_IN by how far along its place is (PT_TIER), about half the time nothing; each kind's first ever always has something.
   Their colour goes by the painting round their foot (potTint, potCut): duller and darker in the woods, bright on the beach. The prop editor does the same.
   The pieces are the picture itself, cut in PT_CUT x PT_CUT and flung (PT.bits).
   The gumball machine (GUM: the Back Lane) gives gumballs once a day, but only to a boot. A tells her as much.
   The first time she's by one she's told which button kicks (potTip), once a game (G.story.kickTip).
   Words: PTW. Moments: pot_break, crate_break, gum_drop.
   ================================================================ */
const PTW={tip:t=>t+" to kick.",coins:n=>n+" coins!",good:(n,k)=>(n>1?n+" x "+GOODS[k].name:cap(aOrAn(GOODS[k].name)))+"!",
  gum:["(It's full. There's no coin slot. There's a dent at about boot height.)"],gumDone:["(It's given me all it's going to give me today.)"],gumGot:n=>n+" gumballs!"};
Object.assign(GOODS,{gumballs:{name:"Gumballs",value:6,kind:'food',col:'#d83a40',use:{hp:10,mp:10},flavor:"Older than she is, probably. The flavor lasts about four seconds."}});
const PT_KIND={pot:{pic:'clay pot',h:25,snd:'pot_break',col:['#c8683a','#a8502c','#e08a58']},crate:{pic:'old crate',h:26,snd:'crate_break',col:['#9a6a40','#74492c','#b8865a']},crate2:{pic:'old crate turned',h:30,snd:'crate_break',col:['#9a6a40','#74492c','#b8865a'],deep:12},barrel:{pic:'old barrel',h:33,snd:'crate_break',col:['#9a6a40','#74492c','#b8865a']},urn:{pic:'stone urn',h:30,snd:'pot_break',col:['#8a8a8a','#6a6a6e','#b0aeaa']}};
const POTS={}; for(const q of POT_LIST) if(PT_KIND[q.kind]) (POTS[q.area]||(POTS[q.area]=[])).push([q.x,q.y,q.kind,q.id]);          /* (js/data/pots.js, the prop editor's) */
const GUM={area:'backlane',x:800,y:296,...POT_LIST.find(q=>q.kind==='gum'),h:50,t:-9e9};
const PT_DAYS=1, PT_CUT=4, PT_MS=900, PT={bits:[],near:0};
const PT_TIER=a=>['beach','trail','mountain','cove'].includes(a)?0:['forest','deepwoods','swamp','wellbottom','crawl','playroom','seacave','grotto'].includes(a)?1:2;
/* [chance, coins [least, most]] or [chance, [goods]]: the rest of the time nothing */
const PT_IN=[[[0.26,[4,14]],[0.1,['wildberry','mint','chestnut','pinecone']],[0.06,['bun','pretzel','muffin']],[0.05,['antidote','eyedrops','bait']],[0.015,['marble','button','spoon']]],
  [[0.26,[10,30]],[0.1,['blackberry','hazelnut','chanterelle','henwoods']],[0.06,['muffin','pretzel','chocolate']],[0.05,['tonic','antidote','salts','blanket']],[0.02,['marble','trinket','bottlenote']]],
  [[0.26,[20,60]],[0.08,['ginseng','porcini','mint']],[0.06,['chocolate','hardtack','cider']],[0.07,['tonic','lozenge','salts','powder']],[0.025,['pieceofeight','marble','trinket']]]];
const potKey=(a,i)=>i, potGone=(a,i)=>{ const d=G.pots&&G.pots[potKey(a,i)]; return d!=null&&G.day-d<PT_DAYS&&d<=G.day; };
const potsHere=()=>G.indoors||openingOn()||endingOn()||!POTS[G.area]?[]:POTS[G.area].map((p,i)=>({x:p[0],y:p[1],k:p[2],i:p[3]})).filter(p=>!potGone(G.area,p.i));
const gumHere=()=>G.area===GUM.area&&!G.indoors&&!openingOn()?GUM:null, gumLeft=()=>!(G.pots&&G.pots.gum===G.day);
const ptIn=(q,x,y,w)=>{ const z=placeKait(q.y); return Math.abs(x-q.x)<w*z&&y>q.y-(PT_KIND[q.k]&&PT_KIND[q.k].deep||8)*z&&y<q.y+3; };
const potSolid=(x,y)=>{ const P=G.player, hit=(q,w)=>ptIn(q,x,y,w)&&!ptIn(q,P.x,P.y+9,w); return potsHere().some(q=>hit(q,11))||!!gumHere()&&hit(GUM,9); };
placeSolid=(was=>function(x,y,walls){ return was.apply(this,arguments)||potSolid(x,y); })(placeSolid);
/* (nothing grows or washes up right under one, standing or not) */
placeSolidIn=(was=>function(a,x,y){ return was.apply(this,arguments)||!!POTS[a]&&POTS[a].some(p=>Math.abs(p[0]-x)<18&&y>p[1]-20&&y<p[1]+12); })(placeSolidIn);
/* ---------- kicked ---------- */
KICKABLE.push({near:(x,y,r)=>potsHere().find(q=>Math.abs(q.x-x)<r+7&&Math.abs(q.y-3-y)<r+4)||null, hit(q,vx,vy){ potBreak(q,vx,vy); }},
  {near:(x,y,r)=>gumHere()&&Math.abs(GUM.x-x)<r+5&&Math.abs(GUM.y-3-y)<r+4?GUM:null, hit(){ gumKick(); }});
function potBreak(q,vx=0,vy=0){ const K=PT_KIND[q.k], a=G.area; (G.pots||(G.pots={}))[potKey(a,q.i)]=G.day; sfxAt(K.snd); const cut=potCut(q);
  if(cut&&FX2){ const z=placeKait(q.y), h=K.h*z, w=h*cut.width/cut.height, n=PT_CUT; for(let j=0;j<n;j++) for(let i=0;i<n;i++) PT.bits.push({cut,sx:i*cut.width/n,sy:j*cut.height/n,sw:cut.width/n,sh:cut.height/n,w:w/n,h:h/n,x:q.x-w/2+(i+0.5)*w/n,g:q.y+rnd(-3,5),z:(n-j-0.5)*h/n,vx:vx*rnd(0.05,0.13)+(i-(n-1)/2)*0.022+rnd(-0.02,0.02),vy:vy*rnd(0.02,0.06)+rnd(-0.012,0.012),vz:rnd(0.03,0.13),a:0,va:rnd(-0.012,0.012),t0:G.t,area:a}); }
  const S=G.story.potHad||(G.story.potHad={}), first=!S[q.k]; S[q.k]=1; const L=PT_IN[PT_TIER(a)]; let r=Math.random()*(first?L.reduce((s,q)=>s+q[0],0)-0.001:1), got=null; for(const [p,w] of L){ r-=p; if(r<0){ got=w; break; } }
  if(got) if(typeof got[0]==='number'){ const n=Math.round((got[0]+Math.random()*(got[1]-got[0]))*(1+partyPerk('coin'))); G.coins+=n; coinChime(); popOut((c,x,y,box)=>{ c.fillStyle='#e8b830'; c.strokeStyle='#7a4e10'; c.lineWidth=1.4; c.beginPath(); c.arc(x,y,box*0.28,0,TAU); c.fill(); c.stroke(); c.fillStyle='#fff0a0'; c.beginPath(); c.arc(x-box*0.08,y-box*0.09,box*0.08,0,TAU); c.fill(); },q.x,q.y-6); say(PTW.coins(n)); }
    else { const L2=got.filter(k=>GOODS[k]), k=L2[Math.floor(Math.random()*L2.length)]; if(k){ gainDrop(k); popOut((c,x,y,box)=>drawGoodIcon(c,k,x,y,box),q.x,q.y-6); say(PTW.good(1,k)); } }
  autoSave(); }
function gumKick(){ GUM.t=G.t; if(!gumLeft()){ sfxAt('map_kick_wall'); return; } (G.pots||(G.pots={})).gum=G.day; const n=2+Math.floor(Math.random()*3); G.goods.gumballs=(G.goods.gumballs||0)+n; sfxAt('gum_drop'); for(let i=0;i<n;i++) popOut((c,x,y,box)=>drawGoodIcon(c,'gumballs',x,y,box),GUM.x,GUM.y-14,i*2); say(PTW.gumGot(n)); autoSave(); }
const nearGum=()=>{ const g=gumHere(), P=G.player; return !!g&&Math.hypot(P.x-g.x,(P.y+9-g.y)*1.2)<34; };
placeInteract=(was=>function(){ if(nearGum()&&!nearPlaceExit()&&!nearChest()){ playStory([{say:'kaitlyn',face:'kaitlyn-questioning',text:(gumLeft()?PTW.gum:PTW.gumDone)[0]}]); return; } return was.apply(this,arguments); })(placeInteract);
placeTarget=(was=>function(){ if(nearGum()&&!nearPlaceExit()&&!nearChest()) return sizeT('gum',GUM.x,GUM.y,60,76); return was.apply(this,arguments); })(placeTarget);
/* the first time by one: which button it is */
function potTip(){ if(!G.story||G.story.kickTip||G.story.kicked||G.scene!=='world'||story||!kickFree()) return; const P=G.player; if(potsHere().some(q=>Math.hypot(q.x-P.x,q.y-P.y-9)<46)||nearGum()){ G.story.kickTip=1; say(PTW.tip(padOn()?"Tap "+PADCH.circle:IS_TOUCH?"Tap B":"Tap "+keyWords("H"))); } }
kickTick=(was=>function(dt){ was(dt); if((PT.near+=dt)>300){ PT.near=0; potTip(); } })(kickTick);
/* ---------- drawn ---------- */
/* its colour where it stands: rgb, the painting's average round its foot (0-255) -> what its picture is multiplied by (0-1 each), and how much of its own colour it loses */
function potTint(m){ const Y=0.3*m[0]+0.59*m[1]+0.11*m[2]+1, k=Math.min(1,Math.max(0.45,0.31+Y/225)); return [...m.map(v=>Math.min(1,k*(1+0.42*(Math.min(1.5,Math.max(0.55,v/Y))-1)))),Math.min(0.55,(1-k)*1.7)]; }
const POT_TINTS={}, POT_PICS={};          /* (by place, look and pot; by picture and tint) */
function potMean(q){ const a=G.area, im=placeImg(a), key=placeMapKey(a)+q.i; if(POT_TINTS[key]) return POT_TINTS[key]; if(!im||!im.complete||!im.naturalWidth) return null; const P=PLACES[a], fx=im.naturalWidth/placeW(P), fy=im.naturalHeight/placeH(P), z=placeKait(q.y), r=26*z, o=document.createElement('canvas'); o.width=o.height=8; const x=o.getContext('2d',{willReadFrequently:true}); x.imageSmoothingQuality='high';
  x.drawImage(im,(q.x-r)*fx,(q.y-r*0.8)*fy,2*r*fx,1.3*r*fy,0,0,8,8); const D=x.getImageData(0,0,8,8).data, m=[0,0,0]; let n=0; for(let i=0;i<D.length;i+=4) if(D[i+3]>200){ m[0]+=D[i]; m[1]+=D[i+1]; m[2]+=D[i+2]; n++; } return n?POT_TINTS[key]=potTint(m.map(v=>v/n)).map(v=>Math.round(v*24)/24):null; }
function potCut(q){ const pic=PT_KIND[q.k].pic, cut=shopCut(pic), t=cut&&potMean(q); if(!t) return cut; const key=pic+t.join(); let c=POT_PICS[key]; if(!c){ const ks=Object.keys(POT_PICS); if(ks.length>40) delete POT_PICS[ks[0]]; c=POT_PICS[key]=document.createElement('canvas'); c.width=cut.width; c.height=cut.height; const x=c.getContext('2d'); x.drawImage(cut,0,0); if(t[3]){ x.globalCompositeOperation='saturation'; x.fillStyle='rgba(128,128,128,'+t[3]+')'; x.fillRect(0,0,c.width,c.height); } x.globalCompositeOperation='multiply'; x.fillStyle='rgb('+t.slice(0,3).map(v=>Math.round(v*255)).join()+')'; x.fillRect(0,0,c.width,c.height); x.globalCompositeOperation='destination-in'; x.drawImage(cut,0,0); } return c; }
/* (square: 1 a crate's shadow, 2 a turned one's: the user, Jan 1, a round one showed) */
function drawPot(c,pic,x,y,h,sway=0,square=0){ const cut=typeof pic==='string'?shopCut(pic):pic; if(!cut) return; const w=h*cut.width/cut.height; c.save(); if(!hlDrawing){ c.globalAlpha*=0.3; c.fillStyle='#161c10'; c.beginPath(); if(pic==='old crate'||square===1){ const u=w*0.5; c.moveTo(x-u*1.02,y-1); c.lineTo(x-u*0.86,y-w*0.3); c.lineTo(x+u*1.22,y-w*0.3); c.lineTo(x+u*1.3,y-w*0.2); c.lineTo(x+u*1.06,y+1.6); c.lineTo(x-u*0.96,y+1.6); } else if(square===2){ const u=w*0.5; c.moveTo(x-u*1.02,y-w*0.24); c.lineTo(x,y+2.4); c.lineTo(x+u*1.16,y-w*0.22); c.lineTo(x+u*0.2,y-w*0.5); } else c.ellipse(x,y-1,w*0.52,w*0.17,0,0,TAU); c.closePath(); c.fill(); c.globalAlpha/=0.3; } c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high'; c.translate(x,y+1); if(sway) c.rotate(sway); c.drawImage(cut,-w/2,-h,w,h); c.restore(); }
const kickEnts=cam=>potsHere().map(q=>({y:q.y,o:'pot'+q.i,f:()=>drawPot(b,potCut(q),q.x-cam.x,q.y-cam.y,PT_KIND[q.k].h*placeKait(q.y),0,q.k==='crate'?1:q.k==='crate2'?2:0)})).concat(gumHere()?[{y:GUM.y+7,o:'gum',f:()=>{ const e=G.t-GUM.t; drawPot(b,'gumball machine',GUM.x-cam.x,GUM.y-cam.y,GUM.h*placeKait(GUM.y),e<700?Math.sin(e/38)*0.07*(1-e/700):0); }}]:[],
  PT.bits.length?[{y:Math.max(...PT.bits.map(q=>q.g)),f:()=>drawBits(cam)}]:[]);
gateEnts=(was=>function(cam){ return was.apply(this,arguments).concat(kickEnts(cam)); })(gateEnts);
function drawBits(cam){ const now=G.t; PT.bits=PT.bits.filter(q=>now-q.t0<PT_MS&&q.area===G.area); for(const q of PT.bits){ const e=now-q.t0; let z=q.z+q.vz*e-0.00042*e*e/2*1.4, t=e; if(z<0){ z=0; if(!q.land) q.land=e; t=q.land+(e-q.land)*0.15; } const x=q.x+q.vx*t-cam.x, y=q.g+q.vy*t-cam.y-z; b.save(); b.globalAlpha=clamp((PT_MS-e)/260,0,1); b.translate(x,y); b.rotate(q.va*Math.min(t,q.land||t)); b.beginPath(); b.moveTo(-q.w*0.62,-q.h*0.3); b.lineTo(q.w*0.1,-q.h*0.62); b.lineTo(q.w*0.6,-q.h*0.1); b.lineTo(q.w*0.3,q.h*0.6); b.lineTo(-q.w*0.45,q.h*0.5); b.closePath(); b.clip(); b.drawImage(q.cut,q.sx,q.sy,q.sw,q.sh,-q.w*0.62,-q.h*0.62,q.w*1.24,q.h*1.24); b.restore(); } }
/* ---------- kept ---------- */
saveObj=(was=>function(){ const o=was.apply(this,arguments), K=G.pots; if(K){ const q={}; for(const k in K) if(k==='gum'?K[k]===G.day:G.day-K[k]<PT_DAYS) q[k]=K[k]; if(Object.keys(q).length) o.kp=q; } return o; })(saveObj);
applySave=(was=>function(o){ const r=was.apply(this,arguments); G.pots=o&&o.kp?{...o.kp}:{}; PT.bits=[]; KK.on=null; KK.down0=null; KK.fly=[]; return r; })(applySave);
[SM('pot_break',"Kicking on the map","A pot","A clay pot or an old urn goes to pieces.",[['snap',0.8],['punch_strong',0.45],['gravel_step',0.6,70]]),
 SM('crate_break',"Kicking on the map","A crate or barrel","Old boards go to pieces.",[['heavy_hit',0.6],['snap',0.9,30],['wood_step',0.7,110]]),
 SM('gum_drop',"Kicking on the map","The gumball machine","It clanks, and gumballs rattle out.",[['kick_hit',0.6],['menu_toggle',0.7,140],['pinch',0.4,240],['menu_toggle',0.5,320]])
].forEach(M=>{ SFX_MOMENTS.push(M); SFX_BY_ID[M.id]=M; });
