/* ================================================================
   UNDER THE HEARTWOOD (Dec 24, 2026; the plan: drafts/dungeons-draft.md, part 4; its hooks: js/89-dungeons.js; its walls and props: tools/roots_map.py)
   In order:
   - the hole (RHOLE): once the garden's Heartwood is Ancient and the Heart Collector's beaten (rootsReady) the ground's given way between two of its
     front roots. The first time she's by it in the daytime Gerald comes and ties his orchard ladder there (ladderScene). A at it goes down.
   - the hum (HUMAT, humSound): one voice, cut out of the opening's hummed song (tools/build_root_notes.py: root_hum.m4a), from the way to go: that
     side of the speakers, louder the nearer she is, muffled while there are brambles before it. A few motes drift that way too, for playing with the
     sound off (motesTick).
   - the brambles (RB): A at one and the hum gives her a few notes of the song; she gives them back on the rhythm game's four lanes, by ear (HS, hsTick,
     drawHs). Nothing falls and nothing's timed. Right, and they draw back for good; wrong, a scratch and a giggle, and it hums them again. The
     Muramatsu forgives one wrong note at each. The notes go through the song's first part in order: 3, 4, 4, 5, 5, and 5 of 6: the last is hummed back.
   - the fall; the moss garden (its frog heals everyone, HP and MP); the knots (KNOT: one crossroads four times over; the second time the hum's behind
     her; the third and fourth it's behind brambles); the hall of hands (run and one takes hold of her, walk and they don't: handsTick); the other side of
     the well; the nest (LOOKSR), and the Onighee (nestMeet; the fight's 72-onighee.js, the ending 51-ending.js). Lost: she's back at the nest's door
     with everything as it was before it, and the moss garden's left way stays open straight to the nest.
   - after the ending the brambles are in flower, small and white, here and by the garden's ways (bloom), and there's cobbler at Big Bro's.
   dungS('roots') (saved) is S here: ladder (the day Gerald tied it), br {bramble: the day it drew back}, knots (the day she got through), said {}, won
   (the Onighee's fight's won, till the ending's been seen), done (the day the ending was).
   Every word is in ROOTW. To try it: ?alltest&roots, or rootTest('hole'|'fall'|'moss'|'knots'|'hands'|'other'|'nest'|'onighee'|'after').
   ================================================================ */
const GQ=t=>({say:'npc',who:FOLK_BY_NAME['Gerald'].obj,text:t}), AQ=t=>({say:'npc',who:{name:"???",ghost:'#1a1630',eyes:true,pet:true},text:t});      /* (its eyes in the dark, as down the well: 91-well.js) */
const ROOTW={
  /* ---------- the hole ---------- */
  hole:[K('amazed',"...That wasn't there yesterday."),K('concerned',"(It goes all the way down.)")],
  gerald:[GQ("Felt it go from the gate. Thought, that'll be the tree. Then I thought, and that'll be Kaitlyn, standing right next to it."),
    K('questioning',"Gerald... can you hear that?"),
    GQ("Hear what?"),
    K('concerned',"Somebody's humming."),
    GQ("...Forty years I looked after the top of this tree. Never once asked what it was standing on."),
    GQ("Stay there. Don't lean.")],
  ladder:[GQ("That's my orchard ladder. It's held worse than you."),
    GQ("Mind the third rung."),
    K('questioning',"What's wrong with the third rung?"),
    GQ("Nothing. Gives you something to think about."),
    GQ("Supper's at six. I'm not cooking it. I'm only telling you when it is.")],
  noLadder:[K('concerned',"(I'm not climbing down there in the dark without a rope. ...I'm not climbing down there in the dark.)")],
  /* ---------- the fall ---------- */
  fall:[K('grin',"(...There's nothing wrong with the third rung.)"),K('concerned',"(I can hardly hear the garden from here.)")],
  /* what one of them does, the first to be with her (animals: only what they do) */
  friends:{fall:{tiny:"(Tiny One hums two notes back at it. Then he gets into your collar and stays there.)",ivy:"(Ivy tastes the air. She goes very still, all the way along.)",
      tituba:"(Tituba sits down at the edge of the light and washes a paw. It was already clean.)",tex:"(Tex looks up at the way out. He looks down at the way in. He sighs, and starts walking.)",
      dracula:"I do not care for things that hum. I am not frightened. I am holding your sleeve because it is a very good sleeve."},
    marks:{tex:"(Tex looks at the marks. He's counting them. It takes him a while.)",ivy:"(Ivy lies along the foot of the wall for a minute. It's about as long as she is.)",
      tiny:"(Tiny One leaves a feather on the bed. It's one of his good ones.)",tituba:"(Tituba sniffs the bed. When she thinks nobody's looking, she straightens the corner.)",
      dracula:"Seventy years. Pah. That is nothing. ...It is a long time to be awake."}},
  first:[K('questioning',"(Brambles. All the way across.)")],                  /* (the first she puts her hand to, before it hums) */
  opened:{fall:[K('amazed',"(They moved.)"),K('questioning',"(...Who knows Grandma's song, down here?)")],
    other:[K('concerned',"(They were growing on the INSIDE.)")]},
  quiet:[K('questioning',"(It's quiet behind these.)")],
  far:[K('questioning',"(These are holding on from the other side.)")],
  /* ---------- the moss garden ---------- */
  moss:[K('warm-smile',"(Moss. And a pond. ...And a frog. Of course there's a frog.)")],
  frog:"The frog's chord goes all the way round the cave. HP and MP are full!", frogAgain:"The frog blinks sleepily.",
  tomato:[[K('questioning',"(A tomato plant. Somebody's put stones round it.)")],[K('warm-smile',"(It's tied to the stick with a bow.)")]],
  /* ---------- the knots ---------- */
  again:[K('questioning',"(...Didn't I just leave here?)")], wrong:[K('side-eye',"(Very funny.)")],
  /* ---------- the other side ---------- */
  marks:[[K('questioning',"(Marks, in fives. Some of them are high up, and some of them aren't.)"),K('sad',"(...They go all the way round.)")],[K('sad',"(I lost count.)")]],
  bed:[[K('concerned',"(Two flour sacks and a tablecloth. The corner's been turned down.)")],[K('sad',"(Somebody makes this bed every morning.)")]],
  boulder:[[K('questioning',"(It's wedged in tight. There's a draft round the edge, and it smells like wet dog.)"),K('amazed',"(...It smells like BIGFOOT.)")],[K('grin',"(Hi, Bigfoot.)")]],
  small:[[K('questioning',"(I can see through the gaps. There's a little table in there, set for three.)"),K('concerned',"(This is the other side of the well.)")],[K('concerned',"(It's a very small hole.)")]],
  last:[AQ("Play with me.")],
  /* ---------- the nest ---------- */
  nest:[K('amazed',"(It's a garden.)")],
  tomatoes:[[K('questioning',"(Tomatoes. In rows. With sticks.)"),K('side-eye',"(...They're doing better than mine.)")],[K('warm-smile',"(Every stick's got a bow on it.)")]],
  can:[[K('questioning',"(A watering can. There's a G scratched on the bottom.)"),K('grin',"(Gerald's been looking for this for thirty years.)")],[K('warm-smile',"(It's full.)")]],
  tea:[[K('questioning',"(Half a tea set. One pot, one cup.)"),K('sad',"(...I've seen the other half.)")],[K('sad',"(The cup's been washed.)")]],
  scarf:[[K('questioning',"(A yellow scarf. Grandma had one like this.)"),K('sad',"(She always said the wind took it.)")],[K('sad',"(It's been folded. And unfolded. A lot.)")]],
  meet:[K('concerned',"(...It stopped.)")], hi:[K('determined',"...Hi.")],
  /* its left way, once there are two ways back */
  ways:{title:"The way back",sub:"The tunnel forks here.",moss:"To the moss garden",other:"To the other side",stay:"Stay here"},
  /* ---------- after the ending ---------- */
  after:[K('warm-smile',"(It's quiet down here. The good kind.)")],
  afterTomatoes:[[K('warm-smile',"(Somebody ought to water these.)"),K('grin',"(...It's me. I'm somebody.)")],[K('warm-smile',"(Doing fine.)")]],
  cobbler:["There's cobbler today, sis. Blackberry.","Four buckets of 'em by my back door this morning. No note. Just ONE bow, on the handle."],
  /* the little window (its two buttons) */
  hear:"Again", stop:"✕  Stop"
};
const rootS=()=>{ const S=dungS('roots'); if(!S.br) S.br={}; if(!S.said) S.said={}; return S; };
const rootsOver=()=>!!(G.story&&G.story.ended);
const ROOT_URL=/[?&]roots\b(?:=(\w+))?/.exec(location.search);
const ROOT_PLACES=['rootfall','mossgarden','knots','handshall','otherside','nest'], inRoots=()=>!G.indoors&&ROOT_PLACES.includes(G.area);
/* a hook of a place's, added to what's hung there already (the world's own: its lights, its dark) */
function rootHook(place,o){ const D=DUNG[place]||(DUNG[place]={}); for(const k in o){ const w=D[k], n=o[k]; D[k]=typeof w==='function'&&typeof n==='function'?(...v)=>{ const r=w(...v), q=n(...v); return Array.isArray(r)&&Array.isArray(q)?r.concat(q):q===undefined?r:q; }:n; } }
/* what's going on now (not saved): k: which of the knots' crossings she's at (0: she's through them); mv: who's walking where; ger: Gerald, in the garden */
const RT={k:1,mv:[],ger:null,motes:[],hold:null,run:0,grabs:0,open:{},looks:{},meet:null,shake:0,play:0,ask:0};
const rootSay=(k,L)=>{ const S=rootS(); if(S.said[k]) return []; return [{run:()=>{ S.said[k]=G.day; }}].concat(L); };
/* the first of them who's with her, and what they do */
const rootFriend=k=>{ const F=ROOTW.friends[k], id=G.party.find(i=>F[i]&&!isHurt(i)); return id?[{say:id,text:F[id]}]:[]; };

/* ================= sounds =================
   The hum goes round and round (its own player, 46-ambience.js's); her flute's notes and the hum's phrases are cut from one file (ROOT_NOTES,
   js/data/rootnotes.js: where each is, in s; a note's third number, semitones as SONGS' are). Fetched as she goes down, let go a while after. */
const RSND={}, RSND_AT={root_hum:'assets/audio/root_hum.m4a',root_notes:'assets/audio/root_notes.m4a'};
function rootBuf(k){ if(!AC) return null; const now=performance.now(); let S=RSND[k];
  if(!S||S.bad&&now-S.bad>4000){ S=RSND[k]={}; fetch(RSND_AT[k]).then(r=>{ if(!r.ok) throw 0; return r.arrayBuffer(); }).then(f=>new Promise((ok,no)=>AC.decodeAudioData(f,ok,no))).then(q=>{ S.buf=q; }).catch(()=>{ S.bad=performance.now(); }); }
  S.used=now; return S.buf||null; }
/* a piece of root_notes: from at, len long; its length in s, or 0 */
function rootPiece(at,len,vol=1,pan=0){ const q=rootBuf('root_notes'); if(!q) return 0; const t=AC.currentTime+0.01, s=AC.createBufferSource(), g=AC.createGain(); s.buffer=q;
  g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(vol,t+0.012); g.gain.setValueAtTime(vol,t+Math.max(0.03,len-0.06)); g.gain.linearRampToValueAtTime(0.0001,t+len);
  let out=g; if(pan&&AC.createStereoPanner){ out=AC.createStereoPanner(); out.pan.value=pan; g.connect(out); } s.connect(g); out.connect(catOut('other')); s.start(t,at,len+0.05); return len; }
/* where the hum comes from: feet, in each place, and whether there's something in front of it */
function humAt(){ const S=rootS(), shut=id=>!S.br[id];
  if(G.area==='garden') return S.ladder&&!rootsOver()?{x:RHOLE.x,y:RHOLE.y,far:190,vol:0.34,muf:0.5}:null;
  if(rootsOver()||S.won) return null;
  switch(G.area){
    case 'rootfall': return shut('fall')&&G.player.y<420?{x:250,y:470,far:760,muf:0.62}:{x:324,y:800,far:760,muf:0};
    case 'mossgarden': return S.br.nest?{x:16,y:432,far:640,muf:0}:{x:592,y:420,far:640,muf:0};
    case 'knots': { const [x,y,id]=KNOT_HUM[RT.k?KNOT.seq[RT.k-1]:'R'].concat(RT.k===3?'k1':RT.k===4?'k2':null); return {x,y,far:700,muf:id&&shut(id)?0.62:0}; }
    case 'handshall': return {x:945,y:290,far:1150,muf:shut('hands')&&G.player.x<480?0.62:0};
    case 'otherside': return shut('other')&&G.player.x<92?{x:200,y:360,far:560,muf:0.62}:{x:428,y:180,far:560,muf:shut('nest')?0.62:0};
    case 'nest': return RT.meet?null:{x:NEST_AT.x+20,y:NEST_AT.y-40,far:1000,muf:0}; }
  return null; }
const HUM_VOL=0.95; let RHUM=null, rhumT=0;
function humSound(){ if(!AC) return; const now=performance.now(); if(now-rhumT<90&&now>=rhumT) return; rhumT=now;
  const near=G.area!=null&&G.scene!=='title'&&(inRoots()||G.area==='garden'&&!G.indoors&&rootsReady()&&rootS().ladder), h=near&&!B?humAt():null;
  if(!RHUM){ if(!h) return; RHUM=ambPlayer(AC,catOut('weather'),k=>{ const q=rootBuf(k); return q?{buf:q,at:0.05,loop:Math.min(q.duration-0.06,ROOT_NOTES.loop)}:null; }); }
  const sc=G.scene, k=HS||RT.hush?0:sc==='world'||sc==='story'?1:['sys','ask','shop','calendar'].includes(sc)?0.45:0, L=[];
  if(h&&k){ const P=G.player, dx=h.x-P.x, d=Math.hypot(dx,h.y-P.y-9), u=clamp((d-30)/(h.far-30),0,1), v=Math.pow(1-u,1.9);
    L.push({id:'hum',L:{sound:'root_hum',muffle:h.muf||0},vol:HUM_VOL*(h.vol||1)*k*(0.07+0.93*v)*(h.muf?0.72:1)*(h.vol&&u>=1?0:1),pan:clamp(dx/(h.far*0.32),-1,1)*0.88*clamp(d/50,0,1)}); }
  RHUM.set(L,HS?0.12:0.35);
  if(!near) for(const q in RSND) if(RSND[q].buf&&now-RSND[q].used>60000) delete RSND[q]; }
updateAmbience=(was=>function(){ was(); humSound(); })(updateAmbience);
/* a giggle, from over there */
function rootGiggle(x,vol=1){ const dx=x===undefined?0:x-G.player.x; if(!(sfxAt('root_giggle',vol,'other',clamp(dx/240,-0.9,0.9))>0)&&typeof hoaGiggle==='function') hoaGiggle(); }
/* the brambles drawing back: a long dry rustle (made up) */
function brambleRustle(){ if(!AC||sfxAt('root_open')>0) return; const t0=AC.currentTime; for(let i=0;i<30;i++){ const t=t0+i*0.045+Math.random()*0.03, s=AC.createBufferSource(), f=AC.createBiquadFilter(), g=AC.createGain(); s.buffer=noiseBuf; f.type='bandpass'; f.frequency.value=900+Math.random()*2600; f.Q.value=1.4;
    const v=0.11*Math.sin(Math.PI*(i+2)/33); g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(v,t+0.008); g.gain.exponentialRampToValueAtTime(0.0001,t+0.07+Math.random()*0.06); s.connect(f); f.connect(g); g.connect(catOut('other')); s.start(t,Math.random()*0.3); s.stop(t+0.2); } }

/* ================= the brambles =================
   [place, the notes it hums (ROOT_NOTES.ph), h: [middle x, y, how wide] or v: [x, y from, y to] (its place's px), when: only there then] */
const RB={
  fall:{at:'rootfall',ph:0,h:[247,418,64]},
  k1:{at:'knots',ph:1,h:[474,130,104],when:()=>RT.k===3},
  kq:{at:'knots',quiet:'quiet',h:[472,470,150],when:()=>RT.k===3},
  k2:{at:'knots',ph:2,v:[886,246,296],when:()=>RT.k===4},
  kc:{at:'knots',ph:1,h:[672,336,64],when:()=>RT.k===4||RT.k===0},
  hands:{at:'handshall',ph:3,v:[480,236,530]},
  other:{at:'otherside',ph:4,v:[94,314,392]},
  nest:{at:'otherside',ph:5,h:[408,224,58],k:0.74,reach:30},
  moss:{at:'mossgarden',quiet:'far',v:[76,432,478],as:'nest'},
};
for(const id in RB) RB[id].id=id;
const rbOpen=R=>!!rootS().br[R.as||R.id], rbHere=()=>G.indoors||GATES_OFF&&!ROOT_GATES?[]:Object.values(RB).filter(R=>R.at===G.area&&(!R.when||R.when()));
/* (in the test modes the garden's own gates are out of the way, but these are what the place is for) */
const ROOT_GATES=true;
const rbMid=R=>R.h?[R.h[0],R.h[1]]:[R.v[0],(R.v[1]+R.v[2])/2];
/* how far her feet are from it */
const rbFar=(R,x,y)=>R.h?Math.hypot(Math.max(0,Math.abs(x-R.h[0])-R.h[2]/2),y-R.h[1]):Math.hypot(x-R.v[0],Math.max(0,R.v[1]-y,y-R.v[2]));
const rbSolid=(x,y)=>rbHere().some(R=>!rbOpen(R)&&(R.h?Math.abs(x-R.h[0])<R.h[2]/2+8&&y>R.h[1]-9&&y<R.h[1]+8:Math.abs(x-R.v[0])<40&&y>R.v[1]-8&&y<R.v[2]+8));
const nearRb=(f=1)=>{ const P=G.player; let best=null, bd=1e9; for(const R of rbHere()) if(!rbOpen(R)){ const d=rbFar(R,P.x,P.y+9); if(d>(R.reach||(R.v?62:48))*f) continue; if(d<bd){ bd=d; best=R; } } return best; };
/* its pieces, worked out once, as the garden's gates' are (62-gates.js): tall ones along it, a hedge before them, creepers and shoots out over the ground */
function rbPieces(R){ if(R.P) return R.P; const seed=R.id.length*7+R.id.charCodeAt(0), r=(i,j)=>gateRnd(seed*13+i,j+seed), [mx,my]=rbMid(R), k=placeKait(my)*(R.k||1), L=[];
  const put=(n,x,y,h,flip,i,end,low)=>L.push({n,x,y,h:h*k*(0.92+0.18*r(i,7)),flip,ph:i*1.7+seed,s:0.006+0.008*r(i,8),end,low});
  if(R.h){ const w=R.h[2], x0=mx-w/2, n=Math.max(2,Math.round(w/(30*k)));
    for(let i=0;i<n;i++){ const u=(i+0.5)/n, T=GATE_TALL[(i+seed)%2]; put(T[0],x0+w*u+(r(i,1)-0.5)*8*k,my-7*k+r(i,2)*5*k,T[1]*0.9,r(i,3)>0.5,i,u<0.5?-1:1); }
    put('arch right',x0-2*k,my-2,58,false,20,-1); put('arch left',x0+w+2*k,my-2,58,false,21,1);
    const m=Math.max(1,Math.round(w/(70*k))); for(let i=0;i<m;i++) put('hedge',x0+w*(i+0.5)/m,my+3*k,38,r(i,6)>0.5,i+10,i<m/2?-1:1);
    const q=Math.max(2,Math.round(w/(40*k))); for(let i=0;i<q;i++){ const c=i%2===0; put(c?'creeper':'shoots',x0+w*(i+0.5)/q+(r(i,10)-0.5)*12*k,my+(6+5*r(i,11))*k,c?25:27,r(i,12)>0.5,i+40,i<q/2?-1:1,true); } }
  else { const [x,y0,y1]=R.v, h=y1-y0, n=Math.max(3,Math.round(h/(19*k)));
    for(let i=0;i<n;i++){ const u=i/(n-1), T=GATE_TALL[(i+seed)%2], low=u>0.72, end=u<0.5?-1:1; put(low?'hedge':T[0],x+(r(i,1)-0.5)*16*k,y0+h*u,low?42:T[1]*(1-0.2*u),r(i,2)>0.5,i,end);
      if(i%2===0) put(i%4?'arch left':'arch right',x+(i%4?14:-14)*k,y0+h*u+3,low?44:56,false,i+20,end);
      if(i%2||i===n-1) for(const s of [-1,1]) put(r(i,4+s)>0.45?'creeper':'shoots',x+s*(24+9*r(i,5+s))*k,y0+h*u+4*k,r(i,4+s)>0.45?25:28,r(i,6)>0.5,i+40+s,end,true); } }
  return R.P=L; }
const RB_OPEN_MS=1900;
/* how far it's drawn back, 0 to 1 */
const rbBack=R=>{ if(!rbOpen(R)) return 0; const t0=RT.open[R.as||R.id]; if(t0===undefined) return 1; const u=clamp((G.t-t0)/RB_OPEN_MS,0,1); return u*u*(3-2*u); };
function rbEnts(cam){ if(!bramblesImg()) return []; const E=[]; for(const R of rbHere()){ const P=rbPieces(R), k=rbBack(R), flower=rootsOver();
    if(R===RB.kq&&rootS().knots) continue;
    const L=[]; P.forEach((q,i)=>{ let x=q.x, y=q.y, h=q.h, a=1, s=q.s;
      if(k>0){ if(!q.low&&k>=1) return; const [mx,my]=rbMid(R);                         /* (they draw back to its two ends and lie down there; only the low ones stay) */
        if(R.h) x+=(mx+q.end*(R.h[2]/2+8+(i%3)*5)-x)*k; else { y+=((q.end<0?R.v[1]-4-(i%3)*3:R.v[2]+4+(i%3)*3)-y)*k; } h*=1-(q.low?0.12:0.6)*k; a=q.low?1:1-k; }
      const hum=HS&&HS.R===R?RT.shake:!k&&!R.quiet?0.22:0; if(!hlDrawing&&hum) x+=Math.sin(G.t/47+q.ph*3)*0.8*hum; s*=1+2.2*hum;      /* (their tips tremble while there's humming behind them) */
      L.push({y,o:'rb_'+R.id,f:()=>{ drawBrambles(b,{...q,h,s},x-cam.x,y-cam.y,a); if(flower&&!hlDrawing) bloom(x-cam.x,y-cam.y,q,h,a); }}); });
    if(L.length){ L.reduce((a,e)=>e.y>=a.y?e:a).whole=L; E.push(...L); } }
  return E; }
function rbTarget(){ const R=nearRb(); if(!R||!bramblesImg()) return null; let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; rbPieces(R).forEach(q=>{ const Q=BRAMBLES[q.n], w=Q[2]*q.h/Q[3]*0.6+q.h*0.1; x0=Math.min(x0,q.x-w); x1=Math.max(x1,q.x+w); y0=Math.min(y0,q.y-q.h-4); y1=Math.max(y1,q.y+8); }); return {o:'rb_'+R.id,box:[x0,y0,x1,y1]}; }
/* the small white flowers (they were blackberries all along): one picture of one, a few on each piece, up among its leaves */
let FLOWER=null;
function flowerPic(){ if(FLOWER) return FLOWER; const c=document.createElement('canvas'); c.width=c.height=48; const g=c.getContext('2d'); g.translate(24,24); g.lineJoin='round';
  for(let i=0;i<5;i++){ g.save(); g.rotate(i*TAU/5+0.2); g.beginPath(); g.moveTo(0,-3); g.bezierCurveTo(-11,-7,-9,-20,-1.5,-19.5); g.lineTo(0,-17.5); g.lineTo(1.5,-19.5); g.bezierCurveTo(9,-20,11,-7,0,-3); g.fillStyle='#fffdf6'; g.fill(); g.strokeStyle='#8a7f86'; g.lineWidth=1.7; g.stroke(); g.strokeStyle='rgba(190,170,190,.5)'; g.lineWidth=1; g.beginPath(); g.moveTo(0,-5); g.lineTo(0,-12); g.stroke(); g.restore(); }
  g.fillStyle='#e9c94f'; g.beginPath(); g.arc(0,0,4.6,0,TAU); g.fill(); g.strokeStyle='#8a6a20'; g.lineWidth=1.2; g.stroke(); return FLOWER=c; }
function bloom(x,y,q,h,a){ const R=BRAMBLES[q.n], w=R[2]*h/R[3], im=flowerPic(), n=q.low?4:7; b.save(); b.globalAlpha=a===undefined?1:a; b.imageSmoothingEnabled=true;
  for(let i=0;i<n;i++){ const u=gateRnd(q.ph*9+i,3)-0.5, v=gateRnd(q.ph*5+i,11), s=h*(q.low?0.24:0.13)*(0.8+0.4*gateRnd(i,q.ph)), fx=x+u*w*0.72, fy=y-h*(0.18+0.62*v*(1-Math.abs(u)*0.7)); b.drawImage(im,fx-s/2,fy-s/2,s,s); } b.restore(); }
/* A at one */
function rbAct(){ const R=nearRb(); if(!R) return false; const P=G.player, [mx,my]=rbMid(R), tx=R.h?clamp(P.x,R.h[0]-R.h[2]/2,R.h[0]+R.h[2]/2):R.v[0], ty=R.h?R.h[1]:clamp(P.y+9,R.v[1],R.v[2]); P.moving=false; P.dir=dirFromVec(tx-P.x||0.01,ty-P.y-9);
  if(R.quiet){ playStory(ROOTW[R.quiet].slice()); return true; }
  playStory(rootSay('first',ROOTW.first).concat([{run:()=>hsStart(R)},{until:()=>!HS},{run:()=>{ if(RT.hsWon!==R) return; RT.hsWon=null; playStory(rbAfter(R)); }}])); return true; }
/* it's hers: they draw back */
function rbAfter(R){ const S=rootS(), go={run:()=>{ S.br[R.id]=G.day; RT.open[R.id]=G.t; RT.shake=0; brambleRustle(); }};
  if(R===RB.nest) return [{wait:900},go,{wait:1300},{run:()=>sfxAt('root_play')},{wait:300},...ROOTW.last,{run:()=>{ RT.hush=false; }}];
  return [{wait:350},go,{wait:RB_OPEN_MS-300},...(ROOTW.opened[R.id]||[])]; }

/* ---------- giving it back: the little flute at the foot of the view ----------
   HS: {R, N: its notes [semitones, lane], at: how many she's got, st: 'hum' (it's humming them), 'you', 'bad', 'end' (its last note's to come), 'done', t (ms in it), lit[lane],
   mine[lane]: how lit each is, by it and by her; pass: the Muramatsu's one wrong note is still to be forgiven} */
let HS=null;
const HS_LANES={1:[1],2:[1,2],3:[0,1,3],4:[0,1,2,3],5:[0,0,1,2,3]};      /* (its different notes, low to high, on the lanes) */
function hsStart(R){ const F=ROOT_NOTES.ph[R.ph], first=ROOT_NOTES.ph.slice(0,R.ph).reduce((a,p)=>a+p.n.length,0), pit=ROOT_NOTES.n.slice(first,first+F.n.length).map(q=>q[2]), up=[...new Set(pit)].sort((a,z)=>a-z), M=HS_LANES[up.length]||HS_LANES[4];
  HS={R,F,first,N:pit.map(s=>[s,M[Math.min(M.length-1,up.indexOf(s))]]),last:R===RB.nest,at:0,st:'wait',t:0,lit:[0,0,0,0],mine:[0,0,0,0],pass:wears('kaitlyn','muramatsu'),pop:null,hurt:0,a:0}; if(HS.last) RT.hush=true;
  G.player.moving=false; rhythmPic('flute'); rhythmArt(); rootBuf('root_notes'); }
const HS_GLOW=HOLD_COL.map(c=>'#'+c[0].map(v=>v.toString(16).padStart(2,'0')).join(''));
const hsNeed=()=>HS.N.length-(HS.last?1:0);
function hsHum(){ const F=HS.F; HS.st='hum'; HS.t=0; HS.i=0; HS.at=0; const h=rbMid(HS.R), pan=clamp((h[0]-G.player.x)/90,-0.6,0.6); if(!rootPiece(F.at,F.len,1,pan)) HS.syn=true; else HS.syn=false; }
function hsNote(i,vol=1){ const q=ROOT_NOTES.n[HS.first+i]; if(!q||!rootPiece(q[0],q[1],vol)) if(AC) flute(HS.N[i][0],AC.currentTime,0.5,0.8); }
function hsTick(dt){ if(!HS) return; HS.t+=dt; HS.a=HS.st==='done'?clamp((900-HS.t)/350,0,1):Math.min(1,HS.a+dt/320); RT.shake=Math.max(0,RT.shake-dt/700); for(let i=0;i<4;i++){ HS.lit[i]=Math.max(0,HS.lit[i]-dt/520); HS.mine[i]=Math.max(0,HS.mine[i]-dt/420); } HS.hurt=Math.max(0,HS.hurt-dt); if(HS.pop&&(HS.pop.t-=dt)<=0) HS.pop=null;
  if(HS.st==='wait'){ if(HS.t>650&&(!AC||rootBuf('root_notes')||HS.t>2600)) hsHum(); return; }
  if(HS.st==='hum'){ const L=HS.F.n, n=HS.last?L.length-1:L.length; while(HS.i<n&&HS.t/1000>=L[HS.i][0]){ HS.lit[HS.N[HS.i][1]]=Math.min(1.35,0.8+L[HS.i][1]*0.7); RT.shake=1; if(HS.syn&&AC) flute(HS.N[HS.i][0]-12,AC.currentTime,L[HS.i][1],0.6); HS.i++; }
    const q=L[n-1]; if(HS.t/1000>q[0]+Math.min(q[1],1.1)+0.15){ HS.st='you'; HS.t=0; } return; }
  if(HS.st==='bad'&&HS.t>1500){ hsHum(); return; }
  if(HS.st==='end'){ if(HS.t>1500&&!HS.sung){ HS.sung=true; const q=ROOT_NOTES.last; if(!rootPiece(q[0],q[1],1.15)&&AC) flute(HS.N[HS.at][0]-12,AC.currentTime,1.6,0.6); HS.lit[HS.N[HS.at][1]]=1.6; HS.at++; RT.shake=1.4; }
    if(HS.t>1500+Math.min(3000,ROOT_NOTES.last[1]*1000)) hsWin(); return; }
  if(HS.st==='done'&&HS.t>900) hsWin(); }
function hsWin(){ const R=HS.R; HS=null; RT.hsWon=R; }
function hsQuit(){ if(!HS||HS.st==='done'||HS.st==='end') return; sfxAt('menu_cancel'); HS=null; RT.hush=false; }
function hsAgain(){ if(HS&&HS.st==='you'&&HS.t>200) hsHum(); }
/* she plays lane l */
function hsLane(l){ if(!HS||HS.st!=='you'&&HS.st!=='hum') return; if(HS.st==='hum'){ if(HS.i<HS.F.n.length-(HS.last?1:0)) return; HS.st='you'; }
  HS.mine[l]=1; RT.play=2600; const want=HS.N[HS.at];
  if(want[1]===l){ hsNote(HS.at); HS.at++; HS.t=0; HS.pop=null; if(HS.at>=hsNeed()){ HS.st=HS.last?'end':'done'; } return; }
  /* wrong: the note that lane is, and what comes of it */
  let j=HS.N.findIndex(q=>q[1]===l); if(j>=0) hsNote(j); else if(AC) flute(want[0]+(l>want[1]?3:-3),AC.currentTime,0.4,0.8);
  if(HS.pass){ HS.pass=false; HS.pop={t:1300,txt:"Forgiven"}; return; }
  HS.st='bad'; HS.t=0; HS.at=0; HS.hurt=700; const M=G.player, n=Math.min(M.hp-1,Math.max(1,Math.round(M.maxhp*0.03))); if(n>0) M.hp-=n; HS.pop={t:1300,txt:n>0?"-"+n:"",bad:true};
  sfxAt('root_scratch'); setTimeout(()=>{ if(HS) rootGiggle(rbMid(HS.R)[0]); },420); }
/* its keys, a controller's buttons and taps, before anything else reads them */
pressKey=(was=>function(k){ if(!HS) return was(k); if(k in KEYLANE){ hsLane(KEYLANE[k]); return; } if(k==='escape'||k==='backspace'||k==='x') hsQuit(); else if(isOk(k)||k==='e'||k==='r') hsAgain(); })(pressKey);
gpDown=(was=>function(i){ if(!HS) return was(i); const j=i<12?PADMAP[i]:i; if(j in GP_LANE) hsLane(GP_LANE[j]); else if(j===0||j===3) hsAgain(); else if(j===9||j===8) hsQuit(); })(gpDown);
gpArrows=(was=>function(v,now){ if(HS){ GP.dir=null; GP.lock=true; return; } return was(v,now); })(gpArrows);
touchAt=(was=>function(x,y,id,hy){ if(!HS) return was(x,y,id,hy); const q=hsLay(), X=x;
  if(X>q.stop.x-4&&X<q.stop.x+q.stop.w+4&&y>q.stop.y-6&&y<q.stop.y+q.stop.h+4){ hsQuit(); return; } if(X>q.hear.x-4&&X<q.hear.x+q.hear.w+4&&y>q.hear.y-6&&y<q.hear.y+q.hear.h+4){ hsAgain(); return; }
  if(y>q.y-30&&y<q.y+q.h+20){ const l=Math.floor((X-LANE_X0)/LANE_W); if(l>=0&&l<4) hsLane(l); } })(touchAt);
padRepeat=(was=>function(dt){ if(HS) return; was(dt); })(padRepeat);        /* (the touch pad's arrows aren't notes) */
const hsLay=()=>{ const h=128, y=VIEW_H-h-(WIDE?20:14); return {y,h,line:y+74,hear:{x:LANE_X0,y:y-30,w:84,h:24},stop:{x:LANE_X0+LANE_W*4-3-74,y:y-30,w:74,h:24}}; };
function drawHs(){ if(!HS) return; const q=hsLay(), a=HS.a, x0=LANE_X0, w=LANE_W*4-3, fl=rhythmPic('flute'), art=rhythmArt(), Y=q.line+(1-a)*30;
  b.save(); b.globalAlpha=a;
  const g=b.createLinearGradient(0,q.y-60,0,q.y+q.h+30); g.addColorStop(0,'rgba(8,10,20,0)'); g.addColorStop(0.35,'rgba(8,10,20,.62)'); g.addColorStop(1,'rgba(8,10,20,.8)'); b.fillStyle=g; fillAcross(q.y-60,VIEW_H);
  for(let i=0;i<4;i++){ const x=x0+i*LANE_W; b.fillStyle=i%2?'rgba(34,44,55,.82)':'rgba(28,38,50,.82)'; b.beginPath(); b.roundRect(x,q.y,LANE_W-3,q.h,7); b.fill();
    if(HS.lit[i]>0){ const c=HOLD_COL[i][0], v=Math.min(1,HS.lit[i]), G2=b.createLinearGradient(0,q.y,0,q.y+q.h); G2.addColorStop(0,`rgba(${c},${0.1*v})`); G2.addColorStop(0.58,`rgba(${c},${0.62*v})`); G2.addColorStop(1,`rgba(${c},${0.12*v})`); b.fillStyle=G2; b.beginPath(); b.roundRect(x,q.y,LANE_W-3,q.h,7); b.fill(); }
    if(HS.mine[i]>0){ b.fillStyle=`rgba(255,224,138,${0.5*HS.mine[i]})`; b.beginPath(); b.roundRect(x,q.y,LANE_W-3,q.h,7); b.fill(); }
    b.strokeStyle='rgba(190,206,230,.22)'; b.lineWidth=1; b.beginPath(); b.roundRect(x+0.5,q.y+0.5,LANE_W-4,q.h-1,7); b.stroke(); }
  if(fl){ const fw=LW-12, fh=fw*fl.naturalHeight/fl.naturalWidth; b.imageSmoothingEnabled=true; b.drawImage(fl,6,Y-fh/2,fw,fh); }
  for(let i=0;i<4;i++){ const x=laneCx(i), on=HS.mine[i]>0.35; if(on) glowAt(x,Y,15,'#ffe08a',0.8*Math.min(1,HS.mine[i]*1.6));      /* (no rings drawn on it, as in the rhythm game: just a light as she plays one) */
    if(HS.lit[i]>0.04&&art.gems){ const v=Math.min(1,HS.lit[i]*1.4); b.save(); b.globalAlpha=a*v; glowAt(x,Y-34,26,HS_GLOW[i],0.55*v); drawGem(art.gems,i,x,Y-34,30+5*Math.max(0,HS.lit[i]-0.7)); b.restore(); } }
  /* how many she's to give back, and has */
  const n=HS.N.length; for(let i=0;i<n;i++){ const x=LW/2+(i-(n-1)/2)*15, y=q.y-17, got=i<HS.at, theirs=HS.last&&i===n-1; b.fillStyle=got?theirs?'#d9b8ff':'#ffe08a':'rgba(10,12,24,.7)'; b.strokeStyle=got?'#fff6d8':theirs?'rgba(200,170,255,.75)':'rgba(214,190,130,.75)'; b.lineWidth=1.3; b.beginPath(); b.arc(x,y,4.4,0,TAU); b.fill(); b.stroke(); }
  if(HS.hurt>0){ b.fillStyle=`rgba(150,30,60,${0.28*HS.hurt/700})`; fillAcross(0,VIEW_H); }
  if(HS.st==='you') rpgWin(q.hear); rpgWin(q.stop); b.restore(); blit();
  m.save(); m.globalAlpha=a; const pad=padOn();
  if(HS.st==='you') TS(pad?PADCH_ORIG.cross+" "+ROOTW.hear:ROOTW.hear,q.hear.x+q.hear.w/2,q.hear.y+17,17,WIN_TXT.title,'center',true);
  TS(pad?PADCH_ORIG.opt+" "+ROOTW.stop.replace(/^\S+\s+/,''):ROOTW.stop,q.stop.x+q.stop.w/2,q.stop.y+17,17,WIN_TXT.title,'center',true);
  if(pad) GP_LANE_SYM.forEach((s,i)=>padSym(m,s,laneCx(i)*SC,(q.line+33)*SC,24*SC/3*2.3)); else if(!IS_TOUCH) "HJKL".split('').forEach((c,i)=>T(c,laneCx(i),q.line+42,25,'#f7f0dc','center',true));
  if(HS.pop){ m.globalAlpha=a*Math.min(1,HS.pop.t/300); TO(HS.pop.txt,LW/2,q.y-38-(1300-HS.pop.t)/60,26,HS.pop.bad?'#ff9a8a':'#ffe08a','center',true,3); }
  m.restore(); }
drawStory=(was=>function(){ was(); drawHs(); })(drawStory);

/* ================= the hole, and Gerald's ladder =================
   Between the two front roots of the Ancient tree (GARDEN.heartwood; garden px): its middle; she stands before it at AT. */
const RHOLE={x:432,y:228,rx:19,ry:9.5,at:[432,250]};
const collectorBeaten=()=>{ const C=dungS('catacombs'); return !!(C.done||C.collector||['collector','heartcollector'].some(k=>beatN(k)>0)); };
const rootsReady=()=>!openingOn()&&!endingOn()&&typeof heartwoodStage==='function'&&hwPlanted()&&Math.max(heartwoodStage(),0)>=5&&(rootsOver()||(G.hw.shown||0)>=5)&&(NO_SAVE||collectorBeaten()||rootsOver());
const holeHere=()=>G.area==='garden'&&!G.indoors&&rootsReady();
const nearHole=()=>holeHere()&&!G.poolSeq&&!G.suit&&Math.hypot((G.player.x-RHOLE.x)*0.8,G.player.y+9-RHOLE.at[1])<24;
let HOLE_PIC={};
/* drawn in code, once a season and way (without the ladder, with it), HOLE_K px a garden px: the turf broken off all round, earth and stones thrown up at the near side, the far
   side's earth falling away into the dark, and the ladder, a rope of it round each of the two front roots, its rungs going down out of the light */
const HOLE_K=8, HOLE_TURF={spring:['#5f7a48','#7d9858','#3d5134'],summer:['#5a7644','#769154','#3a4e31'],fall:['#7d7544','#a09150','#4d4a2c'],winter:['#b9c7d8','#dfe8f2','#7f8fa6']};
function holePic(ladder){ const k=season()+(ladder?1:0); if(HOLE_PIC[k]) return HOLE_PIC[k]; const W=76, H=52, c=document.createElement('canvas'); c.width=W*HOLE_K; c.height=H*HOLE_K; const g=c.getContext('2d'); g.scale(HOLE_K,HOLE_K); g.translate(W/2,29); g.lineJoin=g.lineCap='round';
  const T=HOLE_TURF[season()]||HOLE_TURF.spring, RX=RHOLE.rx, RY=RHOLE.ry;
  /* its edge, uneven: the same one every time, out or in by d */
  const at=(a,d=0)=>{ const w=1+0.055*Math.sin(3*a+0.7)+0.05*Math.sin(5*a+2.1)+0.032*Math.sin(9*a+4)+0.022*Math.sin(17*a+1); return [Math.cos(a)*(RX*w+d),Math.sin(a)*(RY*w+d*0.62)]; };
  const ring=(d,n=90)=>{ g.beginPath(); for(let i=0;i<n;i++){ const [x,y]=at(i/n*TAU,typeof d==='function'?d(i/n*TAU):d); i?g.lineTo(x,y):g.moveTo(x,y); } g.closePath(); };
  /* the ground round it, trodden dark; the earth that came up, mostly at the near side */
  g.fillStyle='rgba(38,30,20,.20)'; ring(a=>5.2+1.6*Math.sin(4*a)); g.fill(); g.fillStyle='rgba(38,30,20,.22)'; ring(a=>3.4+1.2*Math.sin(6*a+1)); g.fill();
  const bank=a=>1+2.5*Math.max(0,Math.sin(a))+0.8*Math.sin(11*a+1)+0.5*Math.sin(19*a); g.fillStyle='#59402b'; ring(a=>bank(a)+0.45,140); g.fill(); g.fillStyle='#7d5b3d'; ring(bank,140); g.fill();
  for(let i=0;i<54;i++){ const a=gateRnd(i,21)*TAU, near=Math.max(0,Math.sin(a)), [x,y]=at(a,0.7+gateRnd(i,22)*(1.2+3.6*near)), r=0.35+gateRnd(i,23)*(0.6+0.9*near); g.fillStyle='rgba(40,26,16,.75)'; g.beginPath(); g.ellipse(x,y+0.25,r+0.28,r*0.78+0.28,a,0,TAU); g.fill(); g.fillStyle=['#8f6b49','#6d4d33','#a3825e','#7a5a3c'][i%4]; g.beginPath(); g.ellipse(x,y,r,r*0.78,a,0,TAU); g.fill(); g.fillStyle='rgba(255,236,200,.22)'; g.beginPath(); g.ellipse(x-r*0.25,y-r*0.3,r*0.5,r*0.3,a,0,TAU); g.fill(); }
  /* the hole: the far side's earth, in its layers, and then nothing */
  ring(0); g.save(); g.clip(); const d=g.createLinearGradient(0,-RY*1.1,0,RY); d.addColorStop(0,'#4a3323'); d.addColorStop(0.3,'#2f2019'); d.addColorStop(0.58,'#150f12'); d.addColorStop(1,'#08060b'); g.fillStyle=d; g.fillRect(-30,-16,60,32);
  for(let i=0;i<34;i++){ const a=Math.PI*(1.04+0.92*gateRnd(i,31)), [x,y]=at(a), l=1.4+gateRnd(i,32)*5; g.strokeStyle=i%3?'rgba(18,11,9,.55)':'rgba(132,98,66,.34)'; g.lineWidth=0.3+gateRnd(i,33)*0.5; g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x*0.985+gateRnd(i,34)-0.5,y+l*0.5,x*0.95+gateRnd(i,35)*1.6-0.8,y+l); g.stroke(); }
  [[-14.5,0.5],[-11,0.8],[11,0.75],[15,0.5]].forEach(([x,w],i)=>{ const y=-RY*Math.sqrt(Math.max(0,1-x*x/RX/RX))-0.4, l=4+i%2*3; for(const [col,q] of [['#1b1210',w+0.55],['#7d6450',w]]){ g.strokeStyle=col; g.lineWidth=q; g.beginPath(); g.moveTo(x,y); g.bezierCurveTo(x+(i<2?1.6:-1.4),y+l*0.3,x-(i<2?0.6:-1),y+l*0.7,x+(i<2?1.2:-1.8),y+l); g.stroke(); } });      /* (roots, broken off) */
  g.restore(); g.strokeStyle='#1d120e'; g.lineWidth=0.75; ring(0); g.stroke();
  if(ladder){ const L=(col,w,f)=>{ g.strokeStyle=col; g.lineWidth=w; g.beginPath(); f(); g.stroke(); }, hw=4.3, top=-RY+0.4;
    /* its two ropes, each from round its own root, over the edge and down */
    const ropes=[[-14.2,-15.4,-1],[21,-17.6,1]], rope=([x,y,s])=>{ g.moveTo(x,y); g.quadraticCurveTo(s*(hw+2.2),-11.4,s*hw,top); g.lineTo(s*hw*0.93,9); };
    ropes.forEach(q=>{ L('#2b1c12',2.05,()=>rope(q)); L('#c8a366',1.2,()=>rope(q)); g.save(); g.setLineDash([0.5,0.75]); L('rgba(104,72,36,.85)',1.0,()=>rope(q)); g.restore(); });
    for(let i=0;i<5;i++){ const y=top+1.5+i*3.35, w=hw*(1-0.012*i)+1.3; L('#2b1c12',2.2,()=>{ g.moveTo(-w,y+0.15*(i%2)); g.lineTo(w,y+0.25*(i%3)); }); L(['#b48a58','#a67c4d','#b98f5e'][i%3],1.35,()=>{ g.moveTo(-w,y+0.15*(i%2)); g.lineTo(w,y+0.25*(i%3)); }); L('rgba(255,232,190,.35)',0.35,()=>{ g.moveTo(-w+0.4,y-0.38); g.lineTo(w-0.4,y-0.34); });
      for(const s of [-1,1]) for(const o of [-0.45,0.45]) L('#8a6636',0.42,()=>{ g.moveTo(s*hw*0.96+o-0.3,y-1); g.lineTo(s*hw*0.96+o+0.3,y+1.05); }); }
    /* the turns of rope round the roots */
    ropes.forEach(([x,y,s])=>{ for(let i=0;i<3;i++){ const u=(i-1)*1.15; L('#2b1c12',1.75,()=>{ g.moveTo(x-2.1+u*0.5*s,y-1.5+u*0.95); g.quadraticCurveTo(x+u*0.2*s,y+0.5+u,x+2.1+u*0.5*s,y-1.1+u*0.95); }); L('#c8a366',1.0,()=>{ g.moveTo(x-2.1+u*0.5*s,y-1.5+u*0.95); g.quadraticCurveTo(x+u*0.2*s,y+0.5+u,x+2.1+u*0.5*s,y-1.1+u*0.95); }); } });
    /* (gone into the dark lower down) */
    g.save(); ring(-0.35); g.clip(); const q=g.createLinearGradient(0,-3.5,0,RY); q.addColorStop(0,'rgba(8,6,11,0)'); q.addColorStop(0.72,'rgba(8,6,11,.95)'); q.addColorStop(1,'#08060b'); g.fillStyle=q; g.fillRect(-30,-3.5,60,24); g.restore(); }
  /* the turf's torn edge: blades over the far lip and out over the bank at the near one */
  for(let i=0;i<46;i++){ const a=gateRnd(i,41)*TAU, sn=Math.sin(a), [x,y]=at(a,sn>0?bank(a)+0.5+gateRnd(i,42)*0.8:0.9+gateRnd(i,42)*1.1); if(ladder&&sn<0&&Math.abs(x)<6) continue; const n=3+(i%2), h=(1.1+gateRnd(i,43)*1.5);
    for(let j=0;j<n;j++){ const u=(j-(n-1)/2)*0.62, lean=u*0.9+(gateRnd(i,44)-0.5)*1.2; for(const [col,w] of [[T[2],0.75],[T[(i+j)%2],0.42]]){ g.strokeStyle=col; g.lineWidth=w; g.beginPath(); g.moveTo(x+u,y); g.quadraticCurveTo(x+u+lean*0.3,y-h*0.6,x+u+lean,y-h*(1-Math.abs(u)*0.3)); g.stroke(); } } }
  return HOLE_PIC[k]=c; }
/* (its picture: tools/build_hole.py, drawn in code only until it has loaded) */
let IMG_RHOLE=null;
function drawHole(x,y){ if(!IMG_RHOLE) IMG_RHOLE=fetchImg('assets/sprites/root_hole.webp'); const Q=ROOT_HOLE, row=['spring','summer','fall','winter'].indexOf(season());
  if(imgOk(IMG_RHOLE)){ const s=RHOLE.rx/Q.rx*1.06; b.save(); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(IMG_RHOLE,rootS().ladder?Q.w:0,Math.max(0,row)*Q.h,Q.w,Q.h,x-Q.cx*s,y-Q.cy*s,Q.w*s,Q.h*s); b.restore(); return; }
  const c=holePic(!!rootS().ladder), w=c.width/HOLE_K, h=c.height/HOLE_K; b.save(); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(c,x-w/2,y-29,w,h); b.restore(); }
/* (a hole as deep and wide as she is: solid, but for whoever's in it already) */
const holeSolid=(x,y)=>holeHere()&&Math.hypot((x-RHOLE.x)/(RHOLE.rx+7),(y-RHOLE.y)/(RHOLE.ry+6))<1;
{ const s0=solidAt; solidAt=function(x,y){ return holeSolid(x,y)||s0(x,y); }; }
{ const h0=hoaEnts; hoaEnts=function(cam){ const E=h0(cam); if(holeHere()) E.push({y:RHOLE.y+9,o:'hole',f:()=>drawHole(RHOLE.x-cam.x,RHOLE.y-cam.y)});
    const g=RT.ger; if(g&&G.area==='garden'&&!G.indoors){ const k=placeKait(g.y); E.push({y:g.y,o:g,sh:c=>folkShadow(c,g,g.x-cam.x,g.y-cam.y,k),f:()=>drawFolk(b,g,g.x-cam.x,g.y-cam.y,k)}); } return E; }; }
{ const a0=actTarget, i0=interact;
  actTarget=function(){ if(G.scene==='world'&&nearHole()) return {oval:[RHOLE.x,RHOLE.y,RHOLE.rx+4,RHOLE.ry+3.4]}; return a0(); };
  interact=function(){ if(G.scene==='world'&&!G.cast&&nearHole()){ holeAct(); return; } i0(); }; }
function holeAct(){ const S=rootS(); G.player.dir=0; G.player.moving=false; if(!S.ladder){ if(geraldMay()) ladderScene(); else playStory(ROOTW.noLadder.slice()); return; }
  if(typeof ropeCreak==='function') ropeCreak(4); goTo('rootfall'); }
/* anyone walking of their own accord in a scene: her (who 'K') or Gerald, straight from point to point (feet) */
function rootGo(who,path,o){ RT.mv=RT.mv.filter(v=>v.who!==who); RT.mv.push({who,path:path.map(p=>p.slice()),...o}); }
const rootThere=who=>({until:()=>!RT.mv.some(v=>v.who===who)});
function rootWalkTick(dt){ for(const v of RT.mv.slice()){ const me=v.who==='K', o=me?G.player:RT.ger, fy=me?9:0; if(!o){ RT.mv.splice(RT.mv.indexOf(v),1); continue; }
    const [tx,ty]=v.path[0], dx=tx-o.x, dy=ty-o.y-fy, d=Math.hypot(dx,dy), st=(me?WALK_SPEED*placePace():FOLK_WALK*1.15)*dt; o.moving=true;
    if(me){ o.running=false; const was=o.walkT||0; o.walkT=was+dt; o.animT=o.walkT; if(Math.floor(o.walkT/STEP_MS)>Math.floor(was/STEP_MS)) footstep(); } else o.walkD=(o.walkD||0)+Math.min(st,d);
    if(d>1) o.dir=dirFromVec(dx,dy); if(d<=st){ o.x=tx; o.y=ty-fy; v.path.shift(); } else { o.x+=dx/d*st; o.y+=dy/d*st; }
    if(!v.path.length){ o.moving=false; if(me) o.walkT=0; if(v.dir!==undefined) o.dir=v.dir; RT.mv.splice(RT.mv.indexOf(v),1); } } }
const geraldMay=()=>G.clock>=7*60&&G.clock<20*60;
function ladderScene(){ const S=rootS(), P=G.player, was=RT.ger; folkSheet('gerald'); const [ax,ay]=RHOLE.at, side=P.y+9<ay-6?[[P.x<RHOLE.x?Math.min(P.x,382):Math.max(P.x,482),ay+8]]:[];
  playStory([{run:()=>rootGo('K',side.concat([[ax+16,ay+4]]),{dir:7})},rootThere('K'),{wait:300},...ROOTW.hole,
    {run:()=>{ RT.ger={name:'Gerald',art:'gerald',x:258,y:262,dir:2,moving:false,walkD:0}; rootGo('G',[[372,264],[394,257]],{dir:1}); G.player.dir=6; }},rootThere('G'),{wait:250},...ROOTW.gerald,
    {fade:'out',ms:600},{run:()=>{ if(typeof ropeCreak==='function') ropeCreak(5); }},{wait:1900},{run:()=>{ S.ladder=G.day; RT.ger.dir=2; G.player.dir=6; }},{fade:'in',ms:700},{wait:250},...ROOTW.ladder,
    {run:()=>rootGo('G',[[372,264],[250,262]],{})},{until:()=>!RT.mv.some(v=>v.who==='G')||RT.ger&&RT.ger.x<300},{run:()=>{ RT.gerOff=1; }}]); }
if(PLACES.garden) (PLACES.garden.arrive||(PLACES.garden.arrive={})).rootfall={x:RHOLE.at[0],y:RHOLE.at[1]-9,dir:4,fixed:true};

/* ================= the places ================= */
/* what's to be looked at: [name (of its outline, js/data/highlights.js, else the oval), its lines in ROOTW, where she stands (feet: x, y, how far each way), the oval round it] */
const LOOKSR={
  mossgarden:[['tomato','tomato',[377,366,44,24],[377,322,44,44]]],
  otherside:[['boulder','boulder',[182,236,34,22],[173,190,31,31]],['marks','marks',[250,226,38,36],[258,150,50,52]],['hole','small',[344,248,40,26],[340,194,42,50]],['bed','bed',[136,312,64,34],[136,266,56,34]]],
  nest:[['wateringcan','can',[397,354,28,31],[397,326,21,18]],['tomatoes','tomatoes',[455,354,34,24],[452,292,56,46]],['teaset','tea',[548,358,30,26],[554,324,38,24]],['scarf','scarf',[590,366,30,26],[568,263,30,32]]]};
function lookR(){ const L=LOOKSR[G.area]; if(!L) return null; const x=G.player.x, y=G.player.y+9; let best=null, bd=1; for(const [n,w,[cx,cy,rx,ry],o] of L){ const d=Math.hypot((x-cx)/rx,(y-cy)/ry); if(d<bd){ bd=d; best={n,w,o}; } } return best; }
function lookRAct(q){ const P=G.player; P.dir=dirFromVec(q.o[0]-P.x,q.o[1]-P.y-9); P.moving=false; const w=q.w==='tomatoes'&&rootsOver()?'afterTomatoes':q.w, k=G.area+w, n=RT.looks[k]||0, L=ROOTW[w]; RT.looks[k]=n+1;
  playStory(L[n%L.length].concat(w==='marks'||w==='bed'?rootSay('marksF',rootFriend('marks')):[])); }
/* the moss garden's frog, by the pond */
const RFROG={x:231,y:352,k:1,face:1}, rfrogSize=()=>placeKait(RFROG.y)/FROG_AT*0.92, nearRFrog=()=>G.area==='mossgarden'&&Math.hypot(G.player.x-RFROG.x,G.player.y+9-RFROG.y)<34;
const rfrogEnts=cam=>{ const f=RFROG, x=f.x-cam.x, y=f.y-cam.y, s=rfrogSize(); if(!frogArt()) return [{y:f.y,o:'rfrog',f:()=>drawFrog(b,x-11,y-24,G.t,f.k)}]; const [mv,i]=frogFrame(f);
  return [{y:f.y,o:'rfrog',sh:c=>groundShadow(c,cc=>frogPic(cc,f,mv,i,0,0,s,true),x,y,9.5*s,0,mv==='idle'&&i===0?'rfrog'+Math.round(s*50):null),f:()=>frogPic(b,f,mv,i,x,y,s)}]; };
function rfrogAct(){ const f=RFROG; frogLooks(f);
  if(G.frogT<=0){ everyoneUp().concat('kaitlyn').forEach(id=>{ const M=member(id); M.hp=M.maxhp; M.mp=id==='kaitlyn'?maxMp():M.maxmp; }); G.frogT=gearOn('charm')?12000:25000; say(ROOTW.frog); G.croak={t:0,x:f.x,y:f.y-13}; f.gladT=G.t; f.sleepyT=undefined;
    if(!(sfxAt('frog_heal')>0)&&AC){ flute(2,AC.currentTime,.7,.6); flute(9,AC.currentTime+.05,.8,.5); } autoSave(); }
  else { say(ROOTW.frogAgain); sfxAt('frog_sleepy'); f.sleepyT=G.t; } }

/* ---------- the knots: the same crossroads, four times ----------
   seq: the way on at each (L, R, T, B); any other way and she's back at the first, coming in from the left as she did, and something giggles */
const KNOT={seq:['R','L','T','R'],way:{mossgarden:'L',handshall:'R',rootfall:'T',nest:'B'},opp:{L:'R',R:'L',T:'B',B:'T'},in:{L:[55,272,2],R:[905,270,6],T:[479,62,4],B:[479,493,0]}};
const KNOT_HUM={R:[950,276],L:[8,280],T:[478,10],B:[478,532]};
function knotGo(to){ const d=KNOT.way[to], at=RT.k, right=at&&d===KNOT.seq[at-1];
  if(right&&at===4){ rootS().knots=G.day; RT.k=0; goTo('handshall'); return; }
  const next=!at?0:right?at+1:1, into=!at||right?KNOT.opp[d]:'L';
  travel(()=>{ const P=G.player, [x,y,dir]=KNOT.in[into]; RT.k=next; P.x=x; P.y=y; P.dir=dir; P.moving=false; exitArmed=false; G.dg_knots=[]; RT.motes=[];
    if(at&&!right){ rootGiggle(P.x-120,0.8); RT.say=['wrong',ROOTW.wrong,900]; } else if(next===2) RT.say=['again',ROOTW.again,350]; }); }
/* (the chest's behind the other brambles, at the last crossing, so it isn't there at the others) */
{ const q=CHESTS.find(q=>q.id==='u1'); if(q){ delete q.area; Object.defineProperty(q,'area',{configurable:true,enumerable:true,get:()=>typeof G!=='undefined'&&G&&G.area==='knots'&&(RT.k>0&&RT.k<4)?'':'knots'}); } }

/* ---------- the hall of hands ----------
   Running there, RUN_MS of it and one comes up out of the floor and has her by the boot, HOLD_MS (a little HP); every GRAB_FIGHT-th time it won't let go. Walking, and
   standing, and while she plays, they leave her be. SWAY: the ones that hang from the roof, [x, y from, y to, width], stirred in the painting itself */
const HANDS={RUN_MS:520,HOLD_MS:1500,GRAB_FIGHT:3,rest:900};
const SWAY=[[228,96,196,44],[430,44,120,30],[500,60,138,32],[545,96,186,46],[705,60,130,36],[730,96,194,44],[815,70,158,30],[455,20,78,26],[672,160,226,26]];
function handsTick(dt){ const P=G.player, H=RT.hold; enemySheet('roothand');      /* (kept to hand: the first grab mustn't wait for it) */
  if(H){ H.t+=dt; P.moving=false; P.running=false; if(H.t>=HANDS.HOLD_MS){ RT.hold=null; RT.run=-HANDS.rest; if(H.fight){ enterBattle({species:'roothand',lv:pestLevel('roothand'),x:P.x+20,y:P.y},Math.random()<0.5?['roothand']:['roothand','roothand']); } } return true; }
  if(P.moving&&P.running&&P.x>90&&P.x<870) RT.run+=dt; else RT.run=RT.run<0?Math.min(0,RT.run+dt):Math.max(0,RT.run-dt*2);
  if(RT.run>HANDS.RUN_MS){ RT.run=0; const n=++RT.grabs; const s=P.dir>=5?-1:1; RT.hold={t:0,x:P.x+s*8*placeKait(P.y),y:P.y+13,flip:s<0,fight:n%HANDS.GRAB_FIGHT===0&&!!PESTS.roothand}; P.moving=false; P.running=false;
    const h=Math.min(P.hp-1,Math.round(P.maxhp*0.02)); if(h>0) P.hp-=h; sfxAt('root_grab'); return true; }
  return false; }
/* the hand that has her: up out of the ground, shut round her, and down again (the pest's own picture, its foot in the earth). In two
   parts (the user, Dec 26): its fingers and palm behind her; its thumb, and the arm under it, over her. HAND_TIP: how high the thumb is
   in each frame as it shuts (its own px) */
const HAND_TIP=[90,89,89,88,86,84,81,75,73,69,65,62,62], HAND_TOP=[[[37,90],[46,84],[57,80],[62,75],[72,71],[84,66],[100,60],[140,60]],[[37,66],[41,61.5],[50,60.5],[56,62],[66,61],[76,58],[100,55],[140,55]]];
function handEnts(cam){ const H=RT.hold; if(!H||G.area!=='handshall') return []; const im=enemySheet('roothand'), A=typeof ENEMY_ANIM!=='undefined'&&ENEMY_ANIM.roothand; if(!im||!A) return [];
  const go=HANDS.HOLD_MS-H.t, up=clamp(H.t/170,0,1)*clamp(go/260,0,1), F=A.stance.f, shut=Math.min(clamp((H.t-90)/260,0,1),clamp((go-120)/220,0,1)), fi=Math.min(F.length-1,Math.round(shut*11)), r=F[fi], k=placeKait(H.y), h=50*k, s=h/A.stance.ay, x=H.x-cam.x+(up>=1?Math.sin(H.t/38)*0.9:0), y=H.y-cam.y;
  const ox=r[4]??-A.stance.ax, oy=r[5]??-A.stance.ay, q=(90-HAND_TIP[Math.min(fi,HAND_TIP.length-1)])/28;
  const part=front=>()=>{ b.save(); if(!front){ b.fillStyle='rgba(30,20,14,.55)'; b.beginPath(); b.ellipse(x,y,15*k*Math.min(1,up*2),4.6*k*Math.min(1,up*2),0,0,TAU); b.fill(); } b.beginPath(); b.rect(x-60,y-90,120,90); b.clip(); b.translate(x,y+(1-up)*h); b.scale(H.flip?-s:s,s);
    if(front){ b.beginPath(); HAND_TOP[0].forEach(([px,py],i)=>{ const z=HAND_TOP[1][i]; b.lineTo(ox+px+(z[0]-px)*q,oy+py+(z[1]-py)*q); }); b.lineTo(ox+140,oy+200); b.lineTo(ox+37,oy+200); b.closePath(); b.clip(); }
    b.imageSmoothingEnabled=true; b.drawImage(im,r[0],r[1],r[2],r[3],ox,oy,r[2],r[3]); b.restore(); };
  return [{y:H.y-14,f:part(false)},{y:H.y+4,f:part(true)}]; }
function drawSway(cam){ const im=placeImg('handshall'); if(!im||!(im.naturalWidth||im.width)) return; const f=(im.naturalWidth||im.width)/PLACES.handshall.w, P=G.player, fast=clamp(RT.run/HANDS.RUN_MS,0,1), pl=clamp(RT.play/900,0,1), amp=0.9+2.6*pl+1.6*fast, sp=pl>0.1?620:1500;
  const vw=SCR_W/ZV; b.save(); b.imageSmoothingEnabled=true;
  SWAY.forEach(([x,y0,y1,w],i)=>{ if(x+w<cam.x-10||x-w>cam.x+vw+10) return; for(let y=y0;y<y1;y+=4){ const u=(y-y0)/(y1-y0), dx=amp*Math.pow(u,1.5)*Math.sin(G.t/sp+i*1.9-u*0.9); if(Math.abs(dx)<0.12) continue; b.drawImage(im,(x-w/2)*f,y*f,w*f,4*f,x-w/2-cam.x+dx,y-cam.y,w,4.15); } });
  b.restore(); }

/* ---------- the nest, and who lives there ----------
   The hum's over at the right, past everything it's kept. Near enough and it stops; then there are two eyes in the dark under the roots. */
const NEST_AT={x:712,y:356,r:58};
function nestMeet(){ const S=rootS(), first=!S.met; S.met=S.met||G.day; RT.meet={t:0,eyes:false}; G.player.moving=false;
  { const P=G.player; OP.cam={x:P.x,y:P.y,tx:730,ty:WIDE?330:352}; OP.z=OP.z||1; OP.zTo=WIDE?1.9:1.6; }
  playStory([{wait:first?1500:600},{run:()=>{ G.player.dir=1; }},...(first?ROOTW.meet:[]),{wait:500},{run:()=>{ RT.meet.eyes=true; RT.meet.t=0; }},{wait:first?1900:1100},...(first?ROOTW.hi.concat([{wait:700}]):[]),{fade:'out',ms:650},{run:onigheeMeet}]); }
/* the fight: whatever it costs, lost, is given back (72-onighee.js puts everyone's HP and MP back: this, what she used) */
function onigheeMeet(){ const was=JSON.stringify([G.goods,G.crops,G.coffeeT,G.snackT]); story=null; RT.meet=null; OP.cam=null; OP.z=OP.zTo=1;
  oniStart({onLose:()=>{ const [g,c,a,z]=JSON.parse(was); G.goods=g; G.crops=c; G.coffeeT=a; G.snackT=z; oniLost(); RT.hush=false; goTo('otherside'); }}); }
function meetEnts(cam){ const M=RT.meet; if(!M||!M.eyes||G.area!=='nest') return []; const x=742-cam.x, y=296-cam.y; return [{y:300,f:()=>{ const a=clamp(M.t/900,0,1), sh=Math.floor(M.t/1400)%2&&M.t%1400<120?0.12:1; b.save(); b.globalAlpha=a*0.72;
    const g=b.createRadialGradient(x,y-18,4,x,y-18,40); g.addColorStop(0,'#05030a'); g.addColorStop(0.6,'rgba(5,3,10,.8)'); g.addColorStop(1,'rgba(5,3,10,0)'); b.fillStyle=g; b.fillRect(x-44,y-60,88,82); b.restore();
    M.sh=sh; }}]; }
function meetTop(cam){ const M=RT.meet; if(!M||!M.eyes) return; const x=742-cam.x, y=276-cam.y, a=clamp((M.t-350)/700,0,1); if(a<=0) return; b.save(); b.globalAlpha=a; for(const s of [-1,1]){ lite(x+s*7,y,13,'#c9a8ff',0.4*a); b.fillStyle='#fbf6ff'; b.beginPath(); b.ellipse(x+s*7,y,3.3,4.3*(M.sh||1),0,0,TAU); b.fill(); } b.restore(); }
/* the ending: hers from here whatever happens (closed halfway through it, she's at the nest again and it goes on from its start: not another fight) */
endingStart=(was=>function(part){ if(!part&&G.area==='nest'&&!NO_SAVE){ rootS().won=G.day; G.scene='world'; autoSave(); } RT.hush=false; return was(part); })(endingStart);

/* ---------- motes: a few, on their way toward it ---------- */
function motesTick(dt){ const h=humAt(), P=G.player; RT.motes=RT.motes.filter(q=>(q.t+=dt)<q.life); if(!h||HS||RT.hush) return;
  if(RT.motes.length<13&&Math.random()<dt/210){ const a=rnd(0,TAU), r=rnd(24,130); RT.motes.push({x:P.x+Math.cos(a)*r,y:P.y-24+Math.sin(a)*r*0.72,t:0,life:rnd(2600,4200),s:rnd(1.5,2.7),w:rnd(0,9)}); }
  for(const q of RT.motes){ const dx=h.x-q.x, dy=h.y-16-q.y, d=Math.hypot(dx,dy)||1, v=0.021*dt; q.x+=dx/d*v+Math.sin(G.t/700+q.w)*0.05; q.y+=dy/d*v+Math.cos(G.t/830+q.w)*0.04; } }
function drawMotes(cam){ for(const q of RT.motes){ const a=Math.sin(Math.PI*q.t/q.life); lite(q.x-cam.x,q.y-cam.y,q.s*2.3,'#ffe6ae',0.42*a); } }
function rbTop(cam){ drawMotes(cam); if(HS&&RT.shake>0.02){ const [x,y]=rbMid(HS.R); lite(x-cam.x,y-26-cam.y,70,'#a98aff',0.3*Math.min(1,RT.shake)); } }

/* ---------- each frame ---------- */
/* (in the world and in scenes) */
function rootsTick(dt){ if(RT.mv.length) rootWalkTick(dt); hsTick(dt); if(RT.play>0&&!HS) RT.play-=dt; if(RT.meet) RT.meet.t+=dt;
  if(RT.gerOff&&(!RT.mv.length||RT.ger&&RT.ger.x<240)){ RT.ger=null; RT.gerOff=0; RT.mv=RT.mv.filter(v=>v.who!=='G'); }
  if(inRoots()) motesTick(dt);
  if(G.scene==='world'&&!story&&!FT){
    if(holeHere()){ folkSheet('gerald'); if(!rootS().ladder&&geraldMay()&&!RT.ger&&!G.cast&&!G.poolSeq&&!G.suit&&(G.hw.shown||0)>=5&&(typeof hwGrowAnim==='undefined'||!hwGrowAnim)&&Math.hypot(G.player.x-RHOLE.x,(G.player.y+9-RHOLE.at[1])*1.2)<66&&G.player.y+9>RHOLE.y-4) ladderScene(); }
    if(RT.say&&G.area!=='knots') RT.say=null; if(RT.say&&(RT.say[2]-=dt)<=0){ const [k,L]=RT.say; RT.say=null; const X=rootSay(k,L); if(X.length) playStory(X); } }
  if(G.story&&G.story.ended&&dungS('roots').won) { const S=rootS(); S.done=S.done||G.story.ended; delete S.won; } if(G.story&&G.story.ended&&!dungS('roots').done&&dungS('roots').ladder) rootS().done=G.story.ended; }
opTick=(was=>function(dt){ was(dt); rootsTick(dt); })(opTick);
const rootEnts=cam=>rbEnts(cam);
const rootTarget=()=>{ if(G.area==='mossgarden'&&nearRFrog()) return sizeT('rfrog',RFROG.x,RFROG.y,60,60); const t=rbTarget(); if(t) return t; if(nearChest()) return null; const q=lookR(); return q?shapeT(G.area,q.n,{over:true})||{oval:q.o,over:true}:null; };
const rootAct=()=>{ if(nearRFrog()){ rfrogAct(); return true; } if(rbAct()) return true; if(nearChest()) return false; const q=lookR(); if(q){ lookRAct(q); return true; } return false; };
const rootBase={ents:rootEnts,solid:(x,y)=>rbSolid(x,y)||undefined,target:rootTarget,act:rootAct,top:rbTop};
for(const k of ROOT_PLACES) rootHook(k,rootBase);
const rootIn=(k,L)=>{ const X=rootSay(k,L); if(X.length) playStory([{wait:350}].concat(X)); };
rootHook('rootfall',{a:['garden'],max:()=>rootsOver()?0:2,enter:from=>{ if(from!=='mossgarden') rootIn('fall',ROOTW.fall.concat(rootFriend('fall'))); }});
rootHook('mossgarden',{max:0,ents:rfrogEnts,open:to=>to!=='nest'||!!rootS().br.nest,enter:()=>rootIn('moss',ROOTW.moss)});
rootHook('knots',{max:()=>rootsOver()?0:RT.k===0?2:1,open:to=>RT.k===0?to==='mossgarden'||to==='handshall':RT.k===1&&to==='mossgarden',shut:knotGo,enter:from=>{ RT.k=rootS().knots?0:1; G.dg_knots=[]; }});
rootHook('handshall',{max:()=>rootsOver()?0:1,ents:handEnts,under:drawSway,tick:dt=>rootsOver()?false:handsTick(dt),enter:()=>{ RT.hold=null; RT.run=0; RT.grabs=0; enemySheet('roothand'); }});
rootHook('otherside',{max:0});
rootHook('nest',{max:0,ents:meetEnts,top:meetTop,open:()=>!rootS().br.nest,shut:nestWays,enter:()=>{ if(rootsOver()){ rootIn('after',ROOTW.after); return; } ['onighee','onighee6'].forEach(enemySheet); rootIn('nest',ROOTW.nest); },
  tick:()=>{ if(rootsOver()||RT.meet||story) return false; if(rootS().won){ endingStart(); return true; } const P=G.player; if(Math.hypot(P.x-NEST_AT.x,(P.y+9-NEST_AT.y)*1.15)<NEST_AT.r){ nestMeet(); return true; } return false; }});
/* two ways back from the nest: she says which */
function nestWays(){ const W=ROOTW.ways, P=G.player, go=to=>({run:()=>{ G.scene='world'; goTo(to); }}), stay={run:()=>{ P.x=Math.max(P.x,64); P.dir=2; G.scene='world'; }}; askFolk(null,{title:W.title,sub:W.sub,answers:[{name:W.moss,say:go('mossgarden')},{name:W.other,say:go('otherside')},{name:W.stay,say:stay}],none:stay}); }
PLACES.nest.arrive.mossgarden={...PLACES.nest.arrive.otherside};

/* ---------- after the ending: in flower ----------
   by every way the brambles ever shut (GATES, 62-gates.js), a little of them each side of it, low, in flower */
let BLOOM=null, GRASS_CV=null;
/* is it grass there rather than the trail? by the painting's own colour (beside a path, not on it) */
function offPath(im,x,y){ const c=GRASS_CV||(GRASS_CV=Object.assign(document.createElement('canvas'),{width:3,height:3})), g=c.getContext('2d',{willReadFrequently:true}), [W,H]=areaSize(), k=im.naturalWidth/W, l=im.naturalHeight/H; if(x<10||y<8||x>W-10||y>H-8) return true;
  g.drawImage(im,(x-9)*k,(y-6)*l,18*k,12*l,0,0,3,3); const D=g.getImageData(0,0,3,3).data; let r=0,a=0; for(let i=0;i<36;i+=4){ r+=D[i]; a+=D[i+1]; } return a>r*1.01; }
function bloomAt(){ const Z=AREA_ZONE[G.area]; if(!Z||G.indoors||!rootsOver()||endingOn()) return []; const im=placeImg(G.area); if(!im||!im.naturalWidth) return []; if(BLOOM&&BLOOM.a===G.area&&BLOOM.Z===Z&&BLOOM.im===im) return BLOOM.L;
  const L=[], [W,H]=areaSize(), box={}; for(let i=0;i<Z.Z.length;i++){ const d=ZONE_DESTS[Z.Z[i]-1]; if(!d||!GATES[d]||!ZONE_PATHS.includes(d)) continue; const x=i%Z.w, y=(i/Z.w)|0, q=box[d]||(box[d]=[1e9,1e9,-1,-1]); q[0]=Math.min(q[0],x); q[1]=Math.min(q[1],y); q[2]=Math.max(q[2],x+1); q[3]=Math.max(q[3],y+1); }
  let j=0; for(const d in box){ const [x0,y0,x1,y1]=box[d].map(v=>v*Z.cell), side=x0<20||x1>W-20, k=placeKait((y0+y1)/2); for(const e of [-1,1]) for(let i=0;i<2;i++){ if(G.area==='garden'&&d==='trail'&&e>0&&i) continue;   /* (the garden's roses are there) */
        let x=side?(x0<20?x1+4-i*20*k:x0-4+i*20*k):(e<0?x0-6-i*13*k:x1+6+i*13*k), y=side?(e<0?y0-6-i*3:y1+8+i*3):(y1<H/2?y1+10+i*6:y0-2+i*5); j++;
        if(!offPath(im,x,y)){ let ok=0; for(let n=1;n<=9&&!ok;n++){ const X=side?x:x+e*6*n, Y=side?y+e*6*n:y; if(offPath(im,X,Y)){ x=X+(side?0:e*5); y=Y+(side?e*4:0); ok=1; } } if(!ok) continue; }
        L.push({n:i?'shoots':'creeper',x,y,h:(i?27:25)*k,flip:gateRnd(j,3)>0.5,ph:j*1.9,s:0.012,low:true}); } }
  BLOOM={a:G.area,Z,im,L}; return L; }
gateEnts=(was=>function(cam){ const E=was(cam), L=bloomAt(); if(L.length&&bramblesImg()) L.forEach(q=>E.push({y:q.y,f:()=>{ drawBrambles(b,q,q.x-cam.x,q.y-cam.y); if(!hlDrawing) bloom(q.x-cam.x,q.y-cam.y,q,q.h); }})); return E; })(gateEnts);
if(typeof FOLK_TALK!=='undefined'&&FOLK_TALK.Chason&&FOLK_TALK.Chason.lines) FOLK_TALK.Chason.lines.push({t:ROOTW.cobbler,once:'cobbler',now:true,w:4,if:()=>rootsOver()&&G.day>G.story.ended+2});

/* ---------- its sounds, for the sound effects editor ---------- */
[SM('root_giggle',"Under the Heartwood","A giggle in the roots","The wrong way in the knots, or a wrong note at the brambles.",[['gheegheeghee_(head_1)',0.55]]),
 SM('root_scratch',"Under the Heartwood","A scratch","A wrong note at the brambles.",[['trouble_poison',0.6]]),
 SM('root_grab',"Under the Heartwood","A hand has her","Running in the hall of hands.",[['trouble_bound',0.9]]),
 SM('root_play',"Under the Heartwood","\"Play with me\"","The last brambles opening by themselves.",[['play_with_me',1.2]]),
 SM('root_open',"Under the Heartwood","The brambles draw back","She's given it its notes back.",[],{madeup:"a long dry rustle"})
].forEach(M=>{ SFX_MOMENTS.push(M); SFX_BY_ID[M.id]=M; });

/* a save opened down there: at the first of the four crossroads again, or past them */
applySave=(was=>function(...a){ const r=was(...a); HS=null; Object.assign(RT,{k:dungS('roots').knots?0:1,mv:[],ger:null,motes:[],hold:null,run:0,grabs:0,open:{},looks:{},meet:null,shake:0,say:null,hush:false}); return r; })(applySave);

/* ---------- to try it ---------- */
function rootTest(step){ if(!ALL_TEST&&!PARTY_TEST) return "Open the game with ?alltest first."; story=null; ask=null; sleep=null; B=null; HS=null; FT=null; Object.assign(RT,{k:1,mv:[],ger:null,motes:[],hold:null,run:0,open:{},looks:{},meet:null,hush:false,say:null}); G.scene='world'; G.indoors=false; G.suit=G.swim=false;
  hwRoots(); G.hw.planted=true; HW_ROOTS.forEach((R,li)=>R.nodes.forEach((x,i)=>{ hwRoots()['h'+li+'n'+i]=1; })); HW_V++; G.hw.shown=5; if(step!=='after') delete G.story.ended;
  const order=['hole','fall','moss','knots','hands','other','nest','onighee','after'], i=Math.max(0,order.indexOf(step||'hole')), S=dungS('roots'); for(const k in S) delete S[k]; rootS(); if(i>0) S.ladder=G.day;
  if(i>1) S.br.fall=1; if(i>3){ S.br.k1=S.br.k2=1; S.knots=1; } if(i>4) S.br.hands=1; if(i>5) S.br.other=S.br.nest=1; if(i>1) S.said={first:1,fall:1};
  if(step==='after'){ G.story.ended=Math.max(1,G.day-3); S.done=1; }
  if(i===0||step==='after'){ G.area='garden'; dungWas=null; G.clock=Math.max(8*60,Math.min(G.clock,17*60)); G.player.x=step==='after'?RHOLE.x:540; G.player.y=step==='after'?258:262; G.player.dir=6; return "The hole at the Heartwood's foot."; }
  const [p,from]={fall:['rootfall','garden'],moss:['mossgarden','rootfall'],knots:['knots','mossgarden'],hands:['handshall','knots'],other:['otherside','handshall'],nest:['nest','otherside'],onighee:['nest','otherside']}[order[i]];
  dungTest(p); const a=PLACES[p].arrive[from]; Object.assign(G.player,{x:a.x,y:a.y,dir:a.dir}); dungWas=from; RT.k=1; if(step==='onighee'){ G.player.x=NEST_AT.x-90; G.player.y=NEST_AT.y+4; S.said.nest=1; } return PLACES[p].name; }
if(ROOT_URL){ const iv=setInterval(()=>{ try{ if(typeof G!=='undefined'&&G&&G.scene==='world'&&!B&&assetsReady>=5&&areaReady()&&!openingOn()){ clearInterval(iv); rootTest(ROOT_URL[1]||'hole'); } }catch(e){} },500); }
