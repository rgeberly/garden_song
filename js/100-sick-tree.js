/* 100-sick-tree.js: the Heartwood off its color (drafts/story-bible.md, section 7; built Dec 25, 2026).
   From the Heart Collector's defeat until it's Ancient: its leaves dull with a bruise-purple
   creeping through them, darkest in patches, purple veins of it up its bark (the user, Dec 25: "add some purple hue to it, like the brambles"), a few
   purplish leaves coming down, its glow after dark weaker (treeSick; treePale, called by hwLayers, 44-trees.js). The first time Kaitlyn's
   free in the garden after that she sees it, and makes up her mind to feed every one of its roots (SICKW, mine: the user's to edit).
   To try it: ?alltest, then sickTest() in the console. */
const SICKW={
  see:["The Heartwood...","It was greener than this. I know it was."],
  think:["We stopped him. Things are supposed to get better now.","...So why does it look so tired?"],
  vow:n=>["Okay. No more waiting around.",n>1?"It still has "+n+" roots nobody's fed. I'm going to feed every last one.":"One more root. That's all it needs. I'm going to feed it."],
  gerald:["Your tree's off its color. I noticed it from the road.","It's the roots. It's always the roots. Feed them, and don't let up."],
  colette:["The crows won't sit in your tree this week.","...They won't say why. They always say why."]
};
let sickTry=false;
const treeSick=()=>!END.on&&!(G.story&&G.story.ended)&&hwPlanted()&&(sickTry||!!(G.dung&&G.dung.catacombs&&G.dung.catacombs.collector))&&heartwoodShown()<5&&heartwoodStage()<5;
/* its layers' colours, once as they're made: the leaves toward a tired grey-olive, with patches (by a slow noise) gone the brambles' purple; the bark greyer, purple rising in it from
   the roots and thinning out as it goes up */
function treePale(L){
  const fade=(c,leaf)=>{ const g=c.getContext('2d'), w=c.width, h=c.height, d=g.getImageData(0,0,w,h), D=d.data, u=w/9;
    for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const p=(y*w+x)*4; if(!D[p+3]) continue; const r=D[p], q=D[p+1], b=D[p+2], l=r*0.3+q*0.59+b*0.11; if(l<26) continue;
      const n=Math.sin(x/u+1.7*Math.sin(y/u*0.8+2))*Math.sin(y/u*1.15+1.3*Math.sin(x/u*0.7)); let k, tr, tg, tb;
      if(leaf){ const s=clamp((n+0.16)/0.62,0,1), low=clamp((y/h-0.2)/0.7,0,1), m=clamp(0.16+s*0.8+low*0.12,0,1); k=0.68+0.22*m; tr=l*(1.04-0.14*m)+4; tg=l*(0.93-0.29*m); tb=l*(0.80+0.24*m)+8*m; }
      else { const v=Math.pow(Math.abs(Math.sin(x/w*21+2.2*Math.sin(y/h*7+x/w*5))),7), up=clamp((y/h-0.12)/0.6,0,1), m=clamp((0.32+0.75*v)*(0.35+0.65*up),0,1); k=0.42+0.45*m; tr=l*(1.0-0.12*m); tg=l*(0.93-0.30*m); tb=l*(0.95+0.13*m)+6*m; }
      D[p]=r+(tr-r)*k; D[p+1]=q+(tg-q)*k; D[p+2]=b+(tb-b)*k; }
    g.putImageData(d,0,0); };
  fade(L.canopy,true); fade(L.trunk,false); }
/* a few grey leaves coming down from its crown, rocking as they fall (garden px from its foot) */
function sickLeaves(x,y){ const i=heartwoodShown(), A=HEARTWOOD_ART[i]; if(!A||i<2||driftOff()) return; const W=A[2]*A[6]*0.36, H=A[5]*A[6], n=i>3?7:5;
  for(let j=0;j<n;j++){ const T=7600+j*910, q=((G.t+j*2310)%T)/T, turn=Math.floor((G.t+j*2310)/T), sx=Math.sin(turn*12.9+j*7.7)*W; if(q>0.92) continue; const fall=clamp(q/0.8,0,1), a=Math.min(1,q*9)*clamp((0.92-q)/0.12,0,1), sw=Math.sin(q*17+j)*(1-Math.max(0,(q-0.74)/0.18))*7, lx=x+sx+(q<0.8?sw:Math.sin(0.8*17+j)*4), ly=y-H*0.62+fall*(H*0.62+10+(j%3)*9);
    b.save(); b.globalAlpha*=a*0.95; b.translate(lx,ly); b.rotate(Math.sin(q*15+j)*0.9*(1-fall*0.4)+j); b.scale(1,0.45+0.55*Math.abs(Math.cos(q*13+j))); b.fillStyle=j%3?'#7d6a86':'#8f8a7c'; b.beginPath(); b.moveTo(-3.4,0); b.quadraticCurveTo(0,-2.6,3.4,0); b.quadraticCurveTo(0,2.6,-3.4,0); b.fill(); b.strokeStyle='#40334a'; b.lineWidth=0.5; b.stroke(); b.beginPath(); b.moveTo(-3,0); b.lineTo(3,0); b.stroke(); b.restore(); } }
const driftOff=()=>!FX2;
heartwoodEnts=(was=>function(cam){ const L=was(cam); if(!L.length||!treeSick()) return L; const H=GARDEN.heartwood; L.push({y:H.y+0.4,f:()=>{ if(!hlDrawing) sickLeaves(H.x-cam.x,H.y-cam.y); }}); return L; })(heartwoodEnts);
heartwoodLights=(was=>function(){ const L=was(); return treeSick()?L.map(l=>({...l,a:(l.a||0)*0.5})):L; })(heartwoodLights);

/* she sees it */
let sickT=0;
function sickTick(dt){
  if(G.scene!=='world'||G.area!=='garden'||G.indoors||story||!treeSick()||(G.story.sickTree&&!sickTry)||openingOn()||withoutKait()||G.suit||G.poolSeq||G.cast||G.clock>21*60||!hwReady(IMG_HEARTWOOD)||WELL.night||G.pests.some(p=>Math.hypot(p.x-G.player.x,p.y-G.player.y)<90)){ sickT=0; return; }
  sickT+=dt; if(sickT<1700) return; sickT=0; sickTry=sickTry&&'done'; G.story.sickTree=G.day; const P=G.player, H=GARDEN.heartwood, K=(face,text)=>({say:'kaitlyn',face,text}), left=HW_ROOTS.reduce((a,r)=>a+r.nodes.length,0)-hwGrownN(), W=SICKW, S=[W.see,W.think,W.vow(left)];
  P.moving=false; P.running=false; EUR.cam=true;
  playStory([{wait:200},{run:()=>{ P.dir=dirFromVec(H.x-P.x,H.y-40-P.y); OP.cam={x:P.x,y:P.y,tx:H.x,ty:H.y-46}; }},{wait:1500},K('kaitlyn-concerned',S[0][0]),{wait:700},K('kaitlyn-concerned',S[0][1]),K('kaitlyn-sad',S[1][0]),K('kaitlyn-questioning',S[1][1]),{run:()=>{ OP.cam&&(OP.cam.back=true); }},{wait:900},K('kaitlyn-determined',S[2][0]),K('kaitlyn-determined',S[2][1]),{run:()=>{ EUR.cam=false; OP.cam=null; autoSave(); }}]); }
eurTick=(was=>function(dt){ was(dt); if(EUR.cam&&!story){ EUR.cam=false; OP.cam=null; } sickTick(dt); })(eurTick);
FOLK_TALK.Gerald.lines.push({t:SICKW.gerald,if:()=>treeSick()&&!!G.story.sickTree,now:true,once:'sicktree-g'});
FOLK_TALK['Sister Colette'].lines.push({t:SICKW.colette,if:()=>treeSick()&&!!G.story.sickTree,now:true,once:'sicktree-c'});
function sickTest(on=true){ if(!ALL_TEST&&!PARTY_TEST) return "Open the game with ?alltest first."; sickTry=on; delete G.story.sickTree; if(on&&heartwoodStage()<4&&G.hw){ G.hw.roots=G.hw.roots||{}; for(let i=0;i<15&&hwGrownN()<10;i++) G.hw.roots['h'+Math.floor(i/3)+'n'+i%3]=1; G.hw.shown=heartwoodStage(); }      /* (in the tests it's only just planted: grown to Great, so there's a tree to see) */
  HWL[heartwoodShown()]=null; return treeSick()?"The Heartwood's sickly now: go out into the garden.":"It has to be planted, and not Ancient yet."; }
