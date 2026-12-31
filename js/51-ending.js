/* ================================================================
   THE ENDING, a first draft (Dec 20, 2026; as settled in drafts/story-bible.md, section 6)
   ?ending in the address plays it, with nothing saved (New Game); ?ending=dawn or ?ending=town starts further on. Nothing in the
   game leads to it yet: the caverns under the Heartwood and the fight with the Onighee come first (endingStart is what the won
   fight should call).
   Every word is in ENDW: edit them freely, as in the opening.
   What's a stand-in until it's drawn or recorded (the prompts: tools/perchance-prompts.md): the creature's hum (made from the duet). Sunshine, Din
   and Crystal have pictures of their own (sunLight, endGhost: tools/build_sunshine.py).

   Parts:  roots  under the Heartwood: the hum, Sunshine, the children, goodbye
           dawn   the garden at sunrise: what the light's waiting for
           town   the next day: everyone, and the sunflowers
   ================================================================ */
const GHOSTS={Sunshine:{name:"Sunshine",ghost:'#ffe9a8'},Din:{name:"Din",ghost:'#a8d8ff'},Crystal:{name:"Crystal",ghost:'#ffc8e8'},Little:{name:"Sunshine",ghost:'#ffe9a8'},
  Dizzy:{name:"Dizzy",ghost:'#ffe9a8'}};        /* (her one line, by her own portrait: she's old till she's said it, then young. It had been beside Sunshine's face: Dec 29) */
const GS=(n,text,more)=>({say:'npc',who:GHOSTS[n],text,...more});
/* their faces in the talk box (Dec 27): a line's face, or their gentle one; Sunshine's -sad, -scolding and -six too; Din's and Crystal's -sorry: tools/build_light_faces.py */
['sunshine','sunshine-sad','sunshine-scolding','sunshine-six','din','din-sorry','crystal','crystal-sorry'].forEach(k=>{ ASSET_PORTRAITS[k]='assets/sprites/portrait_'+k+'.webp'; });
const ENDW={
  tired:[K('concerned',"(It isn't mean. It's cornered.)"),
    K('determined',"(...It's shivering.)")],
  lantern:[K('determined',"(The Veil Lantern...)")],
  nothing:[K('concerned',"(...Nothing. It never worked for Dracula, either.)")],
  beside:[K('crying',"...Grandma.")],
  who:[GS('Crystal',"...Din?",{face:'crystal-sorry'}),GS('Din',"I'm here."),
    GS('Sunshine',"Kaitlyn, sweetheart. This is Din. And that's Crystal."),
    GS('Sunshine',"They were my very best friends, when I was little. Mama said they'd moved away.",{face:'sunshine-sad'}),
    K('sad',"...The well.")],
  sorry:[GS('Din',"I pushed her. It was only a little. I tried to catch her.",{face:'din-sorry'}),
    GS('Crystal',"I pushed first.",{face:'crystal-sorry'}),
    GS('Din',"I'm sorry I let go.",{face:'din-sorry'}),
    GS('Crystal',"You didn't let go. You came with me."),
    GS('Din',"We were so cold. And the light up there was so warm. We didn't know it was you.",{face:'din-sorry'}),
    GS('Sunshine',"I know you didn't. You only had to ask."),
    GS('Crystal',"We're sorry about your tomatoes.",{face:'crystal-sorry'}),
    K('amazed',"...It was YOU?"),
    GS('Sunshine',"Go on ahead, now, you two. I'll be right behind you.")],
  goodbye:[K('crying',"I wasn't there, Grandma."),
    GS('Sunshine',"You were on your way home. It was the last thing I knew, and it was the best thing I knew.",{face:'sunshine-sad'}),
    K('crying',"I don't want to let go."),
    GS('Sunshine',"Neither do I, sweetheart. But we both know what's right.",{face:'sunshine-sad'})],
  /* the garden, at sunrise */
  glow:[K('questioning',"(The Heartwood's ready to grow. ...Not yet?)")],
  light:[K('sad',"...Grandma? What are you waiting for?")],
  fell:[K('amazed',"Dizzy!")],
  dizzy:[K('crying',"Good girl... good girl. Easy."),
    K('crying',"You've watched out for me for so long, but... I'll be okay."),
    K('warm-smile',"Do you... wanna go play with them?")],
  thanks:{label:"Dizzy",text:"Thank you."},
  /* the next day */
  town:[N('Lil',"Oh my GOD."),N('Ruby',"Honey, I have been here since six. I brought a chair."),
    N('Doc',"It's, um. It's very large. I don't have a better word. I looked for one."),
    N('Gerald',"...I pruned the last one by hand.")],
  /* (between Doc and Gerald, if he's one of them by then) */
  count:[{say:'dracula',text:"TREMBLE, mortal!"},N('Gerald',"Mornin', Count."),{say:'dracula',text:"...Good morning, Gerald."}],
  prune:[K('grin',"Well, you'd better get your ladder, Gerald."),
    N('Gerald',"My ladder?"),
    K('big-smile',"My sunflowers need full sun.")],
  collar:[K('warm-smile',"(Dizzy's collar, on the lowest branch. ...Somebody's polished it.)")],
};
const END_TEST=location.search.match(/[?&]ending\b(?:=(\w+))?/);
const END={on:false,part:null,mus:null,t0:0,from:0,oni:null,g:{},k:0,tree:0,spark:null,folk:null,lamp:0,hum:{},humA:{}};
/* (Dec 22, the user's notes) END_SLOW: its talk types this much slower (story.slow, 16-story.js). END.lamp: the Veil Lantern by her in the cavern, 0 not out,
   1 set down, 2 lit (violet, and nothing comes), 3 it's called somebody. END.hum: who's humming now, notes rising from each in a colour of their own (endNotes):
   K, Sunshine, O the creature (O2 once it's two heads), Din, Crystal, and L the light at the tree. endStill: no motes or fireflies in the garden at dawn, so the one
   light there is hers (hdLight, 21-hd.js); it's her as she left, a little girl of light (END.spark), not a dot. */
const END_SLOW=1.6, endStill=()=>END.on&&END.part==='dawn';
const END_NOTE={K:['#ffb486','#ffd9b8'],Sunshine:['#ffe9a8','#fff6d8'],O:['#c9c2e8','#e4def8'],O2:['#e8c2dc','#f6e0ee'],Din:['#a8d8ff'],Crystal:['#ffc8e8'],L:['#fff1b8','#ffd27a']};          /* (L, at the tree: against her light, so with a dark amber rim: END_NOTE_RIM) */
const END_NOTE_RIM={L:'rgba(92,44,6,.85)'};
const endHum=(o)=>({run:()=>{ Object.assign(END.hum,o); }});
function endNotes(n,x,y,s){ const k=END.humA[n]||0; if(k<0.02) return; const cols=END_NOTE[n]||END_NOTE.L, rim=END_NOTE_RIM[n]; b.save(); b.textAlign='center'; b.lineJoin='round';
  for(let j=0;j<4;j++){ const q=((G.t/2600)+j/4+x*0.013)%1, sway=Math.sin((q*3+j)*2.1)*5; b.globalAlpha=(rim?Math.min(1,Math.sin(q*Math.PI)*1.6):Math.sin(q*Math.PI)*0.95)*k; b.font='bold '+((12+q*5)*s).toFixed(1)+'px '+FONT;
    const nx=x+(sway+(j%2?7:-5))*s, ny=y-q*34*s, ch=j%2?'\u266a':'\u266b'; if(rim){ b.strokeStyle=rim; b.lineWidth=2.2*s; b.strokeText(ch,nx,ny); } else { b.fillStyle='rgba(8,8,20,.6)'; b.fillText(ch,nx+0.7*s,ny+0.7*s); } b.fillStyle=cols[j%cols.length]; b.fillText(ch,nx,ny); }
  b.restore(); }
/* the Veil Lantern off its post, standing on a base of its own (Dec 22: veil_lantern_alone.webp and its lit twin, the same picture but for the flame and its
   panes: build_gates.py's alone()), dark, or lit violet: the lit one laid over it, its light wavering a little, a glow at its flame (LAMP_FLAME: where, as shares
   of the picture, as the build prints) and a pool of violet on the floor. LAMP_H: how tall it's drawn (she's about 79) */
const LAMP_H=27, LAMP_FLAME=[0.518,0.645], LAMP_DARK='rgba(10,22,34,.5)'; let END_LAMP=null;
function endLampImg(){ if(!END_LAMP)END_LAMP=['','_lit'].map(k=>fetchImg('assets/sprites/veil_lantern_alone'+k+'.webp')); const ok=imgOk(END_LAMP[0])&&imgOk(END_LAMP[1]);
  if(ok&&!END_LAMP[2]){ const u=END_LAMP[0], c=END_LAMP[2]=document.createElement('canvas'), q=c.getContext('2d'); c.width=u.naturalWidth; c.height=u.naturalHeight; q.drawImage(u,0,0); q.globalCompositeOperation='source-atop'; q.fillStyle=LAMP_DARK; q.fillRect(0,0,c.width,c.height); }      /* (unlit, in the cavern's dark: its pale glass was the brightest thing down there) */
  return ok; }
function endLamp(x,y){ if(!END.lamp||!endLampImg()) return;
  const lit=END.lamp>=2, u=END_LAMP[2], h=LAMP_H, w=h*u.width/u.height, e=lit?clamp((G.t-END.lampT)/1200,0,1):0, big=END.lampA||0, fl=0.86+0.1*Math.sin(G.t/170)+0.05*Math.sin(G.t/61)+0.03*Math.sin(G.t/23), X=x-w/2, Y=y-h+1, fx=X+w*LAMP_FLAME[0], fy=Y+h*LAMP_FLAME[1];
  if(lit) glowAt(x,y,(17+9*big)*fl,'#9a5cff',(0.3+0.15*big)*e);                      /* (its light on the floor round it) */
  b.save(); b.globalAlpha=0.4; b.fillStyle='#05070a'; b.beginPath(); b.ellipse(x,y,w*0.42,2.6,0,0,TAU); b.fill(); b.globalAlpha=1; b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high';
  b.drawImage(u,X,Y,w,h);
  if(lit){ b.globalAlpha=e; b.drawImage(END_LAMP[1],X,Y,w,h); b.globalCompositeOperation='lighter'; b.globalAlpha=e*clamp(0.06+0.7*(fl-0.72)+0.1*big,0,0.3); b.drawImage(END_LAMP[1],X,Y,w,h); } b.restore();
  if(lit){ glowAt(fx,fy,(11+9*big)*fl,big>0.5?'#c79aff':'#b070ff',(0.42+0.14*big)*e*fl); glowAt(fx,fy-1,(2.4+1*big)*fl,'#ffffff',0.7*e); } }
/* levels gained in the last fight wait till the ending's over and she's had the garden to herself for END_LV_WAIT ms (13-main.js): its scenes are
   separate stories, and between two of them, or straight after "The End", the level-up window came up */
const END_LV_WAIT=2500, endLvWait=()=>END.on||G.t<(END.lvAt||0)&&END.lvAt-G.t<=END_LV_WAIT;          /* (the second test: G.t starts again with another game) */
const endingOn=()=>END.on, endMusic=()=>END.mus, endWx=()=>END.on?'sunny':null;
if(typeof ASSET_MUS!=='undefined'){ ASSET_MUS.sunshine_duet='assets/audio/music_sunshine_duet.m4a'; ASSET_MUS.onighee_hum='assets/audio/onighee_hum.m4a'; }
/* a tune from a point in it, and waiting till it's got to another (s; kept by the clock where the sound can't play) */
const endPlay=(k,from)=>({run:()=>{ const a=trackFor(k); if(a) try{ a.loop=false; a.currentTime=from; }catch(e){} END.mus=k; END.t0=performance.now(); END.from=from; }});
const endAt=s=>({until:()=>(performance.now()-END.t0)/1000+END.from>=s});
function endingStart(part){
  endHumLoop(false); OP.met=true; END.on=true; END.oni=null; END.g={}; END.tree=0; END.spark=null; END.folk=null; END.mus=null; END.lamp=0; END.lampA=0; END.hum={}; END.humA={}; OP.mus=OP.musTo=1; OP.mv=[]; OP.cam=null; G.pests=[]; G.swim=false; G.suit=false;
  hwRoots(); G.hw.planted=true; HW_ROOTS.forEach((R,li)=>R.nodes.forEach((x,i)=>{ hwRoots()['h'+li+'n'+i]=1; })); HW_V++; G.hw.shown=HW_STAGES.length-1;
  ({dawn:endDawn,town:endTown}[part]||endRoots)(); }

/* ---------- under the Heartwood ---------- */
const endFloor=()=>VIEW_H*(WIDE?0.64:0.6);
/* who's down there: x from the middle, y from the floor; a: how much they show; kid: shrunk to a child (0..1); tx, ty: on their way there */
const endPut=(n,o)=>({run:()=>{ END.g[n]=Object.assign(END.g[n]||{x:0,y:0,a:0,aTo:1,kid:0,kidTo:0,dir:2,sp:0.05},o); }});
const endGone=n=>({run:()=>{ delete END.g[n]; }});
function endTick(dt){
  if(!END.on) return;
  for(const n in END.g){ const g=END.g[n], e=1-Math.exp(-dt/700); g.a+=((g.aTo??1)-g.a)*e; g.kid+=((g.kidTo||0)-g.kid)*(1-Math.exp(-dt/900));
    if(g.tx!==undefined){ const dx=g.tx-g.x, dy=(g.ty??g.y)-g.y, d=Math.hypot(dx,dy), st=g.sp*dt; g.moving=d>st; if(d<=st){ g.x=g.tx; g.y=g.ty??g.y; } else { g.x+=dx/d*st; g.y+=dy/d*st; g.walkD=(g.walkD||0)+st; if(Math.abs(dx)>1) g.dir=dirFromVec(dx,dy); } } else g.moving=false; }
  END.look=(END.look||0)+((END.lookTo||0)-(END.look||0))*(1-Math.exp(-dt/1500));
  if(END.oni){ const o=END.oni; o.split+=((o.splitTo||0)-o.split)*(1-Math.exp(-dt/900)); o.calm+=((o.calmTo||0)-o.calm)*(1-Math.exp(-dt/1600)); o.a+=((o.aTo??1)-o.a)*(1-Math.exp(-dt/900)); }
  if(END.treeTo) END.tree=Math.min(1,END.tree+dt/END_GROW_MS);
  for(const n in END_NOTE){ const a=END.humA[n]||0; END.humA[n]=a+((END.hum[n]?1:0)-a)*(1-Math.exp(-dt/500)); }
  END.lampA=(END.lampA||0)+((END.lamp>=3?1:0)-(END.lampA||0))*(1-Math.exp(-dt/1100));
  const S=END.spark; if(S){ S.a+=((S.aTo??1)-S.a)*(1-Math.exp(-dt/900)); S.moving=false; }
  if(S&&S.tx!==undefined){ const dx=S.tx-S.x, dy=S.ty-S.y, d=Math.hypot(dx,dy), st=(SUNL?0.075:0.05)*dt; if(d<=st){ S.x=S.tx; S.y=S.ty; } else { S.x+=dx/d*st; S.y+=dy/d*st; S.moving=true; S.walkD=(S.walkD||0)+st; S.dir=dirFromVec(dx,dy); } }
}
const END_KEEP=document.createElement('canvas');
/* somebody made of light: Sunshine, old and at six, Din and Crystal, in pictures of their own (tools/build_sunshine.py), warmed by the light but still themselves.
   LIGHT_SIX, LIGHT_TALL: how tall each child is against Kaitlyn; LIGHT_RUN, LIGHT_WALK: how far they come in a stride */
const LIGHT_SIX=0.62, LIGHT_RUN=50, LIGHT_WALK=34, LIGHT_TALL={din:0.68,crystal:0.58};
let SUNL=null; const sunLightImg=()=>{ if(typeof SUNSHINE_ART==='undefined') return null; if(!SUNL) SUNL=fetchImg(SUNSHINE_ART.img); return imgOk(SUNL)?SUNL:null; };
/* one of them on c, feet at 0,0 (its scale: their sheet's px); t: 'din' or 'crystal'; or for her 0 old, 1 a little girl, in between one fading into the other */
function sunLight(c,g,t){ const im=sunLightImg(), dir=FOLK_DIRS[(g.dir??4)&7];
  for(const [w,a,k] of t in LIGHT_TALL?[[t,1,LIGHT_TALL[t]]]:[['old',1-t,0.97],['six',t,LIGHT_SIX]]){ if(a<0.01) continue;
    const A=SUNSHINE_ART[w], go=w!=='old'&&g.moving, row=A.rows[(go?w==='six'?'run_':'walk_':'idle_')+dir]||A.rows.idle_west, [sx,sy,q,h,ox,oy]=row[go?Math.floor((g.walkD||0)/(w==='six'?LIGHT_RUN:LIGHT_WALK)*row.length)%row.length:folkIdleAt(row.length,{old:77,six:311,din:140,crystal:530}[w],true)], z=165/SC/A.h*k;
    c.globalAlpha=a; c.drawImage(im,sx,sy,q,h,ox*z,oy*z,q*z,h*z); }
  c.globalAlpha=1; }
function endGhost(n,x,y,g){
  const col=GHOSTS[n].ghost, k=n==='Sunshine'||n==='Little'?1-0.42*g.kid:n==='Din'?0.62:0.55, w=n.toLowerCase(), hers=!!sunLightImg()&&(n==='Sunshine'||n==='Little'||!!SUNSHINE_ART[w]), s=hers?1.15:1.15*k, W=240, H=260, c0=END_KEEP; if(c0.width!==W*2){ c0.width=W*2; c0.height=H*2; }
  const c=c0.getContext('2d'); c.setTransform(1,0,0,1,0,0); c.globalCompositeOperation='source-over'; c.clearRect(0,0,W*2,H*2); c.setTransform(2,0,0,2,W,(H-14)*2); c.scale(s,s);
  const grown=n==='Sunshine'&&g.kid<0.5, p={art:grown?'ginger':'phil',dir:g.dir,moving:g.moving,walkD:(g.walkD||0)*1.6,x:0,y:0};
  if(hers) sunLight(c,g,w in LIGHT_TALL?w:n==='Little'?1:clamp((g.kid-0.25)*2.2,0,1));
  else if(n==='Din'||grown){ const F=folkFrame(p); if(F){ const [im,sx,sy,w,h,ox,oy]=F; c.scale(1/SC,1/SC); c.drawImage(im,sx,sy,w,h,ox,oy,w,h); } } else { const ka=KACT; KACT=null; try{ drawKaitlyn(c,0,0,g.dir,G.t,false,g.moving); } finally{ KACT=ka; } }      /* (as she stands, not kneeling by Dizzy as Kaitlyn is) */
  c.setTransform(1,0,0,1,0,0); c.globalCompositeOperation='source-atop'; c.globalAlpha=hers?0.14:0.62; c.fillStyle=col; c.fillRect(0,0,W*2,H*2); c.globalAlpha=1;
  const q=0.85+0.15*Math.sin(G.t/500+x); glowAt(x,y-34*k,64*k,col,0.5*g.a*q); glowAt(x,y-2,26*k,col,0.35*g.a);
  b.save(); b.globalAlpha=(hers?0.96:0.86)*g.a; b.imageSmoothingEnabled=true; b.drawImage(c0,x-W/2,y-(H-14),W,H); b.restore();
  if(hers&&n==='Sunshine'){ const t=clamp((g.kid-0.25)*2.2,0,1), q=4*t*(1-t); if(q>0.01){ glowAt(x,y-36,64,'#fff3cc',0.65*q*g.a); glowAt(x,y-34,38,'#ffffff',0.85*q*g.a); } }          /* (a bloom of light as she changes) */
}
/* the Onighee: a heap of wet hair, long arms, and a head that comes apart into two (a stand-in) */
function drawOnighee(x,y,o){
  /* its own pictures (Dec 21): cornered and shivering, then as the song reaches it it sits down and rocks, and its head comes apart into two that
     lean together; o.at: when it began each. The drawn heap below is only till its sheet has loaded */
  if(enemySheet('onighee')&&enemyAnim('onighee','calm split')){
    const k=o.split>0.02||o.splitTo?'calm split':o.calmTo>=1?(o.kind==='calm'||o.kind==='rocking'?o.kind:'calm'):'cornered';
    if(o.kind!==k){ o.kind=k; o.t0=G.t; }
    const n=ENEMY_ANIM.onighee[k].f.length, fps=enemyFps('onighee',k), i=(G.t-o.t0)*fps/1000; if(k==='calm'&&i>=n-1){ o.kind='rocking'; o.t0=G.t; }
    const pose=k==='calm'||k==='calm split'?{kind:k,f:Math.min(n-1,i)}:{kind:k,t:G.t-o.t0}, shiver=(1-o.calm)*Math.sin(G.t/31)*0.7;
    b.save(); b.globalAlpha=o.a*0.4; b.fillStyle='#05070a'; b.beginPath(); b.ellipse(x,y,34,7,0,0,TAU); b.fill(); b.globalAlpha=o.a; drawEnemyArt(b,'onighee',x+shiver,y,0.62,pose); b.restore(); return; }
  const t=G.t/1000, jit=(1-o.calm)*Math.sin(G.t/31)*1.2, br=Math.sin(t*(1.6-o.calm))*1.5; b.save(); b.globalAlpha=o.a; b.translate(x+jit,y); b.lineCap='round';
  b.strokeStyle='#15131a'; b.lineWidth=5; for(const q of [-1,1]){ b.beginPath(); b.moveTo(q*12,-26+br); b.quadraticCurveTo(q*(38-8*o.calm),-34+br,q*(30-10*o.calm),-2); b.stroke(); b.lineWidth=2; for(let i=-1;i<2;i++){ b.beginPath(); b.moveTo(q*(30-10*o.calm),-2); b.lineTo(q*(36-10*o.calm)+i*4,2); b.stroke(); } b.lineWidth=5; }
  const hair=(hx,hy,r,long)=>{ b.fillStyle='#1c1922'; b.beginPath(); b.ellipse(hx,hy,r,r*1.05,0,0,TAU); b.fill(); b.strokeStyle='#26222e'; b.lineWidth=2.2; for(let i=-5;i<=5;i++){ b.beginPath(); b.moveTo(hx+i*r*0.16,hy-r*0.8); b.quadraticCurveTo(hx+i*r*0.26,hy,hx+i*r*0.24+Math.sin(t*1.3+i)*1.5,hy+long); b.stroke(); } };
  b.fillStyle='#19171f'; b.beginPath(); b.ellipse(0,-18+br,20,20,0,0,TAU); b.fill();
  for(const q of o.split>0.04?[-1,1]:[0]){ const hx=q*17*o.split, hy=-46+br-Math.abs(q)*2*o.split, r=q?13+2*(1-o.split):16; hair(hx,hy,r,q?24:34);
    const e=0.35+0.65*(1-o.calm); b.fillStyle='rgba(236,240,232,'+e.toFixed(2)+')'; b.beginPath(); b.arc(hx-4,hy+1,1.9,0,TAU); b.arc(hx+4,hy+1,1.9,0,TAU); b.fill(); }
  b.restore();
}
let END_BACK=null;
/* the cavern: dark earth, the tree's great roots, moss that glows, a hole of light far up (a stand-in, painted once) */
function endBack(){
  const W=Math.ceil(SCR_W), H=Math.ceil(VIEW_H); if(END_BACK&&END_BACK.w===W&&END_BACK.h===H) return END_BACK.cv;
  const cv=document.createElement('canvas'); cv.width=W*2; cv.height=H*2; const c=cv.getContext('2d'); c.scale(2,2); let sd=7; const rn=()=>(sd=(sd*16807)%2147483647)/2147483647, f=endFloor();
  const g=c.createRadialGradient(W/2,f*0.7,20,W/2,f*0.7,W*0.75); g.addColorStop(0,'#2a3a3c'); g.addColorStop(0.5,'#182226'); g.addColorStop(1,'#0a0d12'); c.fillStyle=g; c.fillRect(0,0,W,H);
  c.lineCap='round'; for(let i=0;i<16;i++){ const x=W*(i+0.5)/16+(rn()-0.5)*40, side=x<W/2?-1:1, w0=10+rn()*22; let px0=x, py=-10; const pts=[[px0,py]]; while(py<f+10-rn()*80){ py+=26+rn()*20; px0+=side*(rn()*18)+Math.sin(py/40+i)*9; pts.push([px0,py]); }
    if(Math.abs(x-W/2)<90&&rn()<0.7) continue; for(const [col,k] of [['#0c0f12',1.25],['#33281f',1],['#4a3a2b',0.45]]){ c.strokeStyle=col; pts.forEach(([X,Y],j)=>{ if(!j) return; c.lineWidth=Math.max(2,w0*k*(1-j/pts.length*0.7)); c.beginPath(); c.moveTo(pts[j-1][0]-(k<1?w0*0.12:0),pts[j-1][1]); c.lineTo(X-(k<1?w0*0.12:0),Y); c.stroke(); }); } }
  c.fillStyle='#1b2422'; c.beginPath(); c.ellipse(W/2,f+86,W*0.72,130,0,0,TAU); c.fill(); c.fillStyle='#24312d'; c.beginPath(); c.ellipse(W/2,f+44,W*0.5,62,0,0,TAU); c.fill();
  for(let i=0;i<70;i++){ const x=rn()*W, y=f+rn()*120-22; c.fillStyle='rgba(120,220,180,'+(0.08+rn()*0.2).toFixed(2)+')'; c.beginPath(); c.ellipse(x,y,2+rn()*7,1+rn()*2,0,0,TAU); c.fill(); }
  END_BACK={w:W,h:H,cv}; return cv; }
const CAVE_F=0.72; let END_CAVE=null;
function endCave(){ if(!END_CAVE)END_CAVE=fetchImg('assets/scenes/heartwood_cavern_wide.jpg'); return END_CAVE.complete&&END_CAVE.naturalWidth?END_CAVE:null; }
function drawEndRoots(){
  /* its painting (Dec 21: scenes wide/heartwood cavern, the whole square: CAVE_F is how far down it they stand), the view lifting toward the
     light as they go up to it (END.look); the drawn cavern is only till it has loaded */
  const im=endCave(), cx=SCR_W/2, f0=endFloor(), L=END.light||0, w=Math.max(SCR_W,f0/CAVE_F,(VIEW_H-f0)/(1-CAVE_F)), up=im?Math.min(w*CAVE_F-f0,VIEW_H*0.3)*(END.look||0):0, f=f0+up;
  b.save(); b.beginPath(); b.rect(0,0,SCR_W,VIEW_H); b.clip(); b.imageSmoothingEnabled=true; if(im) b.drawImage(im,cx-w/2,f-w*CAVE_F,w,w); else b.drawImage(endBack(),0,0,SCR_W,VIEW_H);
  glowAt(cx+10,-10,190,'#bfe8ff',0.25+0.2*L); for(let i=0;i<14;i++){ const q=(G.t/9000+i*0.137)%1; glowAt(cx+Math.sin(i*2.1+q*3)*SCR_W*0.4,f+30-q*f*0.9,2.2,'#a8ffe8',0.5*Math.sin(q*Math.PI)); }
  const E=[]; if(END.oni) E.push([END.oni.y||0,()=>{ const o=END.oni, x=cx+o.x, y=f+(o.y||0); drawOnighee(x,y,o); endNotes('O',x-40,y-52,1); endNotes('O2',x+38,y-50,1); }]);
  for(const n in END.g){ const g=END.g[n]; if(n!=='K') E.push([g.y,()=>{ endGhost(n,cx+g.x,f+g.y,g); endNotes(n,cx+g.x+(n==='Sunshine'?-6:0),f+g.y-(n==='Sunshine'?72:n==='Din'?40:36),1); }]); }
  if(END.lamp){ const k0=END.g.K; if(k0) E.push([k0.y+3,()=>endLamp(cx+k0.x+(SUNL?29:-25),f+k0.y+4)]); }
  const k=END.g.K; if(k) E.push([k.y,()=>{ const x=cx+k.x, y=f+k.y; b.save(); b.translate(x,y); b.scale(1.15,1.15); b.globalAlpha=0.3; b.fillStyle='#000'; b.beginPath(); b.ellipse(0,0,11,3,0,0,TAU); b.fill(); b.globalAlpha=1; drawKaitlyn(b,0,0,k.dir,G.t,false,k.moving); b.restore(); if(k.hold) glowAt(x+(k.hold>0?14:-14),y-26,9,'#ffe9a8',0.7); endNotes('K',x+6,y-66,1); }]);
  E.sort((a,z)=>a[0]-z[0]).forEach(e=>e[1]()); b.restore(); blit();
}
/* everything the cavern shows, asked for before it fades in and waited for in the dark (as the opening's opReady): its painting, the creature's sheet, the lantern,
   and Ginger's and Phil's sheets, which Sunshine and Din are made of (she didn't show when Ginger's hadn't come), and the tunes */
function endRootsReady(){ const ok=[endCave(),enemySheet('onighee'),endLampImg(),typeof SUNSHINE_ART==='undefined'?folkSheet('ginger')&&folkSheet('phil'):sunLightImg(),...['sunshine','sunshine-sad','din','din-sorry','crystal','crystal-sorry'].map(portraitImg)].every(x=>!!x); ['sunshine_duet','onighee_hum','sunshine_hum'].forEach(k=>{ const a=trackFor(k); if(a&&a.readyState<2&&!a._asked){ a._asked=true; try{ a.load(); }catch(e){} } }); return ok; }
/* Sunshine's hum under the children's words goes round: its last note dies away as its first comes in again (it ends and begins on the same note; the track's own
   end is 3 s of silence, then a second more before it starts). Only here: the opening jumps about in this tune (HUM_END), so it's no loop of its own in loops.js */
const END_HUM_LOOP={start:1.6,end:158.4,xf:2.4};
function endHumLoop(on){ if(typeof MUSIC_LOOPS==='undefined') return; if(on) MUSIC_LOOPS.sunshine_hum=END_HUM_LOOP; else if(MUSIC_LOOPS.sunshine_hum===END_HUM_LOOP){ delete MUSIC_LOOPS.sunshine_hum; const a=TRACKS.sunshine_hum; if(a) a.loop=true; } }
function endRoots(){
  const K0={x:-64,y:8,dir:2,a:1};
  playStory([{fade:'out',ms:1},{run:()=>{ END.part='roots'; G.area='garden'; G.indoors=false; G.clock=4*60; endRootsReady(); END.oni={x:70,y:0,split:0,splitTo:0,calm:0,calmTo:0,a:1}; END.light=0; END.look=END.lookTo=0; story.slow=END_SLOW; }},endPut('K',K0),{until:()=>endRootsReady()||story.t>12000},{wait:600},{fade:'in',ms:2200},{wait:900}].concat(ENDW.tired,ENDW.lantern,
    /* she sets the Veil Lantern down and lights it: a violet flame, and nobody comes. So she hums, by herself (notes from her), and where the second voice comes in
       the lantern flares and Sunshine's beside her, humming too */
    [{run:()=>{ END.lamp=1; }},{wait:1400},{run:()=>{ END.lamp=2; END.lampT=G.t; }},{wait:3400}],ENDW.nothing,
    [{wait:700},endPlay('sunshine_duet',74.4),endHum({K:1}),{wait:5000},{run:()=>{ END.oni.calmTo=0.5; }},endAt(100.5),{run:()=>{ END.lamp=3; }},endPut('Sunshine',{x:-112,y:4,dir:2,a:0,aTo:1}),endAt(102),endHum({Sunshine:1}),endAt(103.5),{run:()=>{ END.oni.calmTo=1; END.g.K.dir=6; }},endAt(109)],ENDW.beside,
    [{run:()=>{ END.g.K.dir=2; }},endAt(145.2),endHum({K:0,Sunshine:0}),{wait:1600},{run:()=>{ END.mus=null; }},{wait:2600},
     /* it hums it back: one head, then two, then two children (the notes are its own now, then each child's) */
     endPlay('onighee_hum',0),endHum({O:1}),endAt(12),{run:()=>{ END.oni.splitTo=1; }},endHum({O2:1}),endAt(20),endPut('Din',{x:56,y:4,dir:6,a:0}),endPut('Crystal',{x:86,y:6,dir:6,a:0}),{run:()=>{ END.oni.aTo=0; }},endHum({O:0,O2:0,Din:1,Crystal:1}),endAt(29.5),endHum({Din:0,Crystal:0}),
     /* and the tune as it was by her grave carries on under what they say, till they've all gone (the user, Dec 22) */
     {run:()=>{ END.oni=null; endHumLoop(true); const a=trackFor('sunshine_hum'); if(a) try{ a.loop=true; a.currentTime=0; }catch(e){} OP.mus=0; OP.musMs=4000; OP.musTo=1; END.mus='sunshine_hum'; }},{wait:1400}],ENDW.who,[{wait:500}],neckEnd(ENDW.sorry),
    [endPut('Din',{tx:20,ty:-60,sp:0.05}),endPut('Crystal',{tx:36,ty:-64,sp:0.05}),{wait:1500},endPut('Din',{tx:14,ty:-VIEW_H*1.4,sp:0.09}),endPut('Crystal',{tx:26,ty:-VIEW_H*1.4,sp:0.09}),{run:()=>{ END.lookTo=1; }},{wait:3600},endGone('Din'),endGone('Crystal'),{run:()=>{ END.lookTo=0; }},{wait:2600},{run:()=>{ END.g.K.dir=6; END.g.K.hold=-1; }},{wait:900}],ENDW.goodbye,
    /* nobody speaks; they let go at the same time, and the hand that comes away is a little girl's */
    [{wait:2600},{run:()=>{ END.g.K.hold=0; }},endPut('Sunshine',{kidTo:1,dir:2}),{wait:2400},endPut('Sunshine',{tx:-20,ty:-50,sp:0.09}),{wait:1600},{run:()=>{ END.g.K.dir=0; }},endPut('Sunshine',{tx:12,ty:-VIEW_H*1.4,sp:0.12}),{run:()=>{ END.lookTo=1; }},{wait:3000},
     /* she's caught the others up, and turns round to wave (a painting: 128-story-scenes.js) */
     {fade:'out',ms:1300},endGone('Sunshine'),{art:'st_light'},{until:()=>!!meetPic('st_light')||story.t>12000},{fade:'in',ms:2400},{wait:6800},{run:()=>{ END.lamp=1; OP.musMs=4500; OP.musTo=0; }},{wait:2600},{fade:'out',ms:3200},{wait:1500},{run:endDawn}]));
}

/* ---------- the garden at sunrise ---------- */
const END_GROW_MS=5200, END_AFTER=3800;            /* (END_AFTER: how long nothing happens after Dizzy's eyes close) */
const endTreeK=()=>{ if(!(END.on&&END.tree>0||G.story&&G.story.ended)) return 0; const q=END.on?END.tree:1; return q*q*(3-2*q); };           /* (0 to 1, into its last stage: heartwoodEnts, 44-trees.js) */
const endPup=o=>({run:()=>{ END.pup=o?{...DIZ,pose:'stand',wet:false,a:0,s:1,...o}:null; }});
function endDawn(){
  const H=GARDEN.heartwood, [fx,fy]=DIZ_STEPS.foot, [dx,dy]=DIZ_STEPS.door, foot=[H.x+96,H.y+34];
  playStory([{fade:'out',ms:1},{run:()=>{ endHumLoop(false); END.part='dawn'; END.g={}; END.oni=null; END.lamp=0; END.hum={}; END.mus=null; OP.mus=OP.musTo=1; story.slow=END_SLOW; G.area='garden'; G.indoors=false; G.clock=5*60+40; placeImg('garden'); pupImg(); sunLightImg(); place(H.x-14,H.y+96,1); exitArmed=false; dizzyGone(); END.spark={x:foot[0],y:foot[1],a:1,dir:5}; }},{until:()=>areaReady()||story.t>12000},{wait:900},{fade:'in',ms:4200},{wait:2200}].concat(ENDW.glow,
    [opFace(2),opLook(H.x+52,H.y+52),opClose(1.7),{wait:2600}],ENDW.light,
    /* the first few notes, and indoors somebody's ears come up */
    [{wait:900},endPlay('sunshine_hum',0.9),endHum({L:1}),endAt(4.6),endHum({L:0}),{run:()=>{ END.mus=null; }},{wait:1400},opLookBack,opClose(1),{run:()=>sfxAt('door_open')},{wait:700},opDog({x:dx,y:dy,face:false,pose:'stand',wet:false}),opFace(2),opWoof(),{wait:800},
     {run:()=>dizzyGo([DIZ_STEPS.top],0.012)},{until:()=>!DIZ.path},{wait:250},{run:dizzyFall},{wait:420}],ENDW.fell,
    [opDogStill,opToDizzy([[516,330]]),opClose(1.6),opDone('K'),opKneel,{wait:1900},opWoof('whine'),{wait:900}],ENDW.dizzy,
    /* the view comes closer; she closes her eyes, and Kaitlyn's hand stops; a few seconds of nothing; then her spirit stands up beside her, still old;
       then a puppy, and off to the little girl at the tree */
    [{wait:1500},opLook(fx-12,fy-20),opClose(4.5),{wait:3800},{run:()=>{ DIZ.shutT=G.t; }},{wait:DIZ_SHUT+500},{run:()=>{ if(KACT) KACT.rest=G.t; }},{wait:END_AFTER},opLookBack,opClose(1.6),{wait:1500},endPup({x:fx-4,y:fy+20,face:false,aTo:0.95}),{run:()=>sfxAt('end_pup')},{wait:2600},{say:'npc',who:GHOSTS.Dizzy,label:ENDW.thanks.label,text:ENDW.thanks.text,dog:true},{wait:500},
     {run:()=>{ END.pup.sTo=0.64; END.pup.young=true; dizzyVoice('yelp'); }},{wait:1900},opClose(1),{run:()=>{ END.pup.path=[[512,330],[505,298],[foot[0]-17,foot[1]+5]]; END.pup.sp=0.11; END.pup.pose='walk'; dizzyVoice('yelp'); kaitRise(); }},{until:()=>!END.pup.path},{wait:900},
     {run:()=>{ END.spark.tx=H.x+10; END.spark.ty=H.y+4; END.spark.aTo=0; END.pup.path=[[H.x+6,H.y+6]]; END.pup.pose='walk'; END.pup.aTo=0; }},{wait:2600},{run:()=>{ END.spark=null; END.pup=null; END.treeTo=1; sfxAt('end_tree'); }},opFace(7),{wait:END_GROW_MS+2400},{fade:'out',ms:4200},{wait:2200},{run:endTown}]));
}
/* ---------- the day after ---------- */
const END_CROWD={'Lil':[356,352,1],'Ruby':[392,372,0],'Doc':[312,344,1],'Gerald':[470,366,7],'Ginger':[498,352,7],'Phil':[336,378,1],'Chason':[536,366,7],'Scooter':[296,362,1],"Cap'n":[580,346,7],'Sister Colette':[276,322,2]};
function endTown(){
  const H=GARDEN.heartwood, plain=L=>L.map(s=>s.say==='npc'?{...s,face:undefined}:s);      /* (their usual faces, not the funeral's) */
  playStory([{fade:'out',ms:1},{run:()=>{ END.part='town'; story.slow=END_SLOW; END.tree=1; END.treeTo=1; END.spark=null; END.pup=null; dizzyGone(); G.area='garden'; G.indoors=false; G.clock=9*60; place(436,392,0); exitArmed=false; END.mus='spring_garden'; END.folk={...END_CROWD}; Object.keys(END_CROWD).forEach(n=>folkSheet(FOLK_BY_NAME[n].art)); }},{until:()=>areaReady()&&Object.keys(END_CROWD).every(n=>folkSheet(FOLK_BY_NAME[n].art))||story.t>12000},{wait:700},{fade:'in',ms:2600},opClose(0.8,true),opLook(H.x,H.y-60),{wait:3000}].concat(ENDW.collar,[{wait:900}],plain(ENDW.town.slice(0,3)),
    /* (Sister Colette looks up at it, then at her, and says nothing) */
    [{run:()=>{ END.folk['Sister Colette']=[276,322,1]; }},{wait:1700},{run:()=>{ END.folk['Sister Colette']=[276,322,3]; }},{wait:1500}],G.allies.dracula?plain(ENDW.count):[],plain(ENDW.town.slice(3)),[opClose(1),opLookBack,{wait:900},opFace(2)],plain(ENDW.prune),
    [{wait:2200},{fade:'out',ms:3600},{run:()=>{ END.card=true; END.cardT=G.t; }},{wait:6500},{run:()=>{ END.card=false; END.on=false; END.folk=null; END.mus=null; G.story.ended=G.day; G.story.dizzy=0; }},{fade:'in',ms:2200},{run:()=>{ END.lvAt=G.t+END_LV_WAIT; }}]));
}
/* ---------- drawn in the garden ---------- */
function endGardenEnts(cam){ if(!END.on) return [];
  const L=[], P=END.pup, S=END.spark;
  if(END.folk) for(const n in END.folk){ const [x,y,dir]=END.folk[n], p={art:FOLK_BY_NAME[n].art,name:n,x,y,dir,moving:false}; L.push({y,f:()=>drawFolk(b,p,x-cam.x,y-cam.y,placeKait(y)/WORLD_ZOOM)}); }
  if(END.folk&&G.allies.dracula) L.push({y:356,f:()=>drawFriendMap(b,'dracula',430-cam.x,356-cam.y,FRIEND_MAP*placeKait(356)/WORLD_ZOOM)});
  if(P) L.push({y:P.y,f:()=>{ const x=P.x-cam.x, y=P.y-cam.y, q=P.s; glowAt(x,y-10*q,40*q,'#fff4d0',0.5*P.a); b.save(); b.globalAlpha=P.a*0.8; b.translate(x,y); b.scale(q,q); b.filter='brightness(1.7) saturate(.5)'; const y1=P.young?clamp((1-P.s)*3,0,1):0; if(y1<1){ b.globalAlpha=P.a*0.8*(1-y1); drawDizzy(b,{...P,t:0},0,0,placeKait(P.y)); } if(y1>0){ b.filter='brightness(1.3)'; b.globalAlpha=P.a*0.9*y1; drawPuppy(b,P,0,0,placeKait(P.y)); } b.restore(); }});
  /* the light at the tree's foot: Sunshine as she left, a little girl of light in a wide warm glow, the notes hers while the hum plays */
  if(S) L.push({y:S.y,f:()=>{ const x=S.x-cam.x, y=S.y-cam.y, q=placeKait(S.y)/WORLD_ZOOM/1.15, p=0.9+0.1*Math.sin(G.t/700); glowAt(x,y-18,80*p,'#ffd890',0.42*S.a); glowAt(x,y-20,34,'#fff6dc',0.6*S.a);
    b.save(); b.translate(x,y); b.scale(q,q); endGhost('Little',0,0,{kid:1,dir:S.dir??4,moving:S.moving,walkD:S.walkD,a:S.a}); b.restore(); endNotes('L',x+2,y-36,1.35); }});
  return L; }
function endPupTick(dt){ const P=END.pup; if(!P) return; P.a+=((P.aTo??1)-P.a)*(1-Math.exp(-dt/800)); if(P.sTo) P.s+=(P.sTo-P.s)*(1-Math.exp(-dt/450));
  if(P.path){ let st=(P.sp||0.05)*dt; while(P.path.length&&st>0){ const [tx,ty]=P.path[0], dx=tx-P.x, dy=ty-P.y, d=Math.hypot(dx,dy); if(Math.abs(dx)>1) P.face=dx>0; if(d>1) P.dir=(Math.round(Math.atan2(dx,-dy)/(Math.PI/4))+8)%8; P.d=(P.d||0)+Math.min(d,st)/placeKait(P.y); if(d<=st){ P.x=tx; P.y=ty; st-=d; P.path.shift(); } else { P.x+=dx/d*st; P.y+=dy/d*st; st=0; } } if(!P.path.length){ P.path=null; P.pose='stand'; delete P.dir; } } }
/* the last card, over the black (drawStory) */
function drawEndCard(){ if(!END.card) return; const a=clamp((G.t-END.cardT)/1800,0,1); m.save(); m.globalAlpha=a; T("The End",LW/2,SCREEN_H*0.48,52,"#ffe9a8","center",true); m.restore(); }
/* a speaker made of light has no portrait yet: a soft light instead (drawTalk) */
function endFaceBack(who,x,y,w,h){ const q=0.9+0.1*Math.sin(G.t/500); b.save(); b.beginPath(); b.rect(x,y,w,h); b.clip(); glowAt(x+w/2,y+h*0.42,w*0.78*q,who.ghost,0.62); b.restore(); }      /* the light behind their picture */
function endFace(who,x,y,w,h){ const q=0.9+0.1*Math.sin(G.t/500); b.save(); b.beginPath(); b.rect(x,y,w,h); b.clip(); glowAt(x+w/2,y+h/2,w*0.62*q,who.ghost,0.75); glowAt(x+w/2,y+h/2,w*0.2,'#ffffff',0.8); b.restore(); }
