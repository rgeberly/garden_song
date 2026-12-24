/* ================================================================
   THE COLD, AND KAITLYN'S WINTER COAT (Dec 23, 2026; the user's list)
   The coat is a Wardrobe outfit (its pictures and how she wears it: 77-sunday-dress.js); this is what it's for. In winter, out of doors
   (coldOut: not at home, in a room or in Bigfoot's cave), without the coat on, her HP goes down slowly: COLD_PCT of her most every
   COLD_MS of real time, after COLD_GRACE outside, so the walk to the village costs a few percent and most of a day out costs most of it.
   It stops at COLD_FLOOR of her most: it can't knock her out. Only while she's free to walk about (updateWorld: so not in menus, talks,
   fights or scenes, nor while she changes, or plays a song). Only hers; her friends have fur, or are snakes and stay out of it. In a fight
   she has her everyday clothes on, coat or no coat.
   Shown by: "Cold" and her HP among the timers (BUFFS, G.coldT), a shiver, and the first time each winter a line of hers (COLDW;
   G.story.coldY: the year it was said). Her breath shows out of doors all winter, coat or not (puffs).
   In the test modes it's off, unless the address has &cold.
   ================================================================ */
const COLDW={
  first:"Brr! I need a real coat.",
  ruby:"I bet Ruby has one.", boutique:"I bet that boutique at the beach has one.",
  owned:"Brr! I should've worn my coat."
};
const COLD_MS=2500, COLD_PCT=0.01, COLD_GRACE=5000, COLD_FLOOR=0.1, COLD_LINE=7000, COLD_TEST=/[?&]cold\b/.test(location.search);
const COLD={t:0,ms:0,part:0};
BUFFS.push(['coldT',"Cold",'#8ad0f8']);
/* out in the winter air */
const winterAir=()=>season()==='winter'&&!G.indoors&&!openingOn()&&!endingOn()&&!(PLACES[G.area]&&(PLACES[G.area].room||PLACES[G.area].cave));
const coldOut=()=>winterAir()&&dcOn()!=='coat'&&(!NO_SAVE||COLD_TEST);
function coldTick(dt){
  if(!coldOut()){ COLD.t=0; COLD.ms=0; G.coldT=0; return; }
  if(G.scene!=='world'||G.changing||placeLoading||G.poolSeq||G.cast) return;
  const P=G.player, y=Math.floor((G.day-1)/(DAYS_PER_SEASON*SEASONS.length)); COLD.t+=dt; if(COLD.t<COLD_GRACE) return;
  G.coldT=1;
  if(G.story.coldY!==y&&COLD.t>COLD_LINE&&!tourOn()){ G.story.coldY=y; P.moving=false;
    playStory([{say:'kaitlyn',face:'kaitlyn-concerned',text:dcOwned('coat')?COLDW.owned:COLDW.first}].concat(dcOwned('coat')?[]:[{say:'kaitlyn',face:'kaitlyn-questioning',text:G.story.met&&G.story.met.Ruby?COLDW.ruby:COLDW.boutique}])); return; }
  COLD.ms+=dt; if(COLD.ms<COLD_MS) return; COLD.ms-=COLD_MS;
  const low=Math.max(1,Math.ceil(P.maxhp*COLD_FLOOR)); if(P.hp<=low) return;
  COLD.part+=P.maxhp*COLD_PCT; const n=Math.floor(COLD.part); if(n>0){ COLD.part-=n; P.hp=Math.max(low,P.hp-n); }
}
/* ---------- shivering, and her breath ---------- */
const coldShiver=()=>G.coldT>0&&coldOut()?Math.sin(G.t/19)*0.55*clamp((Math.sin(G.t/900)-0.2)*3,0,1):0;       /* (by fits, not all the time) */
const PUFF_MS=1300, PUFFS=[], PUFF_BITS=[[0,0,1],[0.7,-0.5,0.75],[-0.7,-0.25,0.7]]; let puffAt=0;
function puffsDraw(c,cx,footY){            /* (in her own px, over her: up from her mouth and off the way she's looking) */
  const P=G.player, d=(P.dir&7)*Math.PI/4, ux=Math.sin(d), uy=-Math.cos(d), z=placeKait()/WORLD_ZOOM, now=G.t;
  if(now>puffAt||puffAt-now>9000){ puffAt=now+(P.moving?P.running?700:1300:2600); if(uy>-0.3) PUFFS.push({t:now,x:P.x,y:P.y,ux:Math.abs(ux)<0.3?0.45:ux,uy}); }
  c.save(); for(let i=PUFFS.length-1;i>=0;i--){ const p=PUFFS[i], k=(now-p.t)/PUFF_MS; if(k>=1||k<0){ PUFFS.splice(i,1); continue; }
    const e=1-(1-k)*(1-k), X=cx+(p.x-P.x)/z+p.ux*(3+e*19), Y=footY+(p.y-P.y)/z-COLD_MOUTH+p.uy*4-e*4, a=Math.min(1,k*3)*(1-k);
    for(const [u,v,s] of PUFF_BITS){ const x=X+u*(2+e*5), y=Y+v*(2+e*4), r=s*(2.2+e*5.5); c.globalAlpha=0.8*a;
    const g=c.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(0.45,'rgba(250,253,255,0.6)'); g.addColorStop(1,'rgba(240,248,255,0)'); c.fillStyle=g; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill(); } }
  c.restore(); }
const COLD_MOUTH=135/SC;         /* (how far above her feet her mouth is) */
drawKaitlyn=(was=>function(c,cx,footY,dir,frameT,swim,moving){ was(c,cx+coldShiver(),footY,dir,frameT,swim,moving);
  if(c===b&&!hlDrawing&&!swim&&(G.scene==='world'||G.scene==='story'||G.scene==='talk')&&winterAir()&&!KACT) puffsDraw(c,cx,footY); })(drawKaitlyn);
