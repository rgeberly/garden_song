/* ================================================================
   MORE STORY SCENES TOLD OVER A PAINTING (Dec 28, 2026; the user picked them from their previews), the way 126-meetings.js does it:
   Dizzy by the fire the first night (opHome, 48-opening.js), the doll mended (dollBeaten, 91-well.js), Dracula's long table (catMeet,
   93-catacombs.js), the Captain and the shore (capGoodnight, 92-fermata.js), Greg's Excalipaw (in the fight itself: drawPaw,
   92-fermata.js) and the children going up into the light (endCave, 51-ending.js). Their words are where they always were.
   Paintings: the art folder's cutscenes/story scenes/, python tools/build_meet.py, named st_<name>.
   Out of doors a painting has one for each season (SEASONAL: a name and the seasons it has of its own; spring's is the plain name).
   The game shows the season's; a memory, the one it was when it happened (G.story.artS, kept as each is first shown).
   ================================================================ */
Object.assign(MEET_AT,{                                /* (pan: [from y, to y, ms], for a wide screen while nobody's speaking) */
  st_fire:  {w:[0.42,0.36,0.42],t:[0.36,0.5,1.04, 0.46,0.5,1, 11000]},
  st_doll:  {w:[0.58,0.4,0.5],  t:[0.5,0.5,1.04, 0.48,0.5,1, 12000]},
  st_drac:  {w:[0.44,0.34,0.32],t:[0.36,0.5,1, 0.62,0.5,1, 15000]},
  st_capt:  {w:[0.34,0.36,0.3], t:[0.36,0.5,1, 0.62,0.5,1, 13000]},
  st_light: {w:[0.7,0.5,0.5],   t:[0.6,0.5,1, 0.43,0.5,1, 9000],pan:[0.66,0.34,8000]}});
const SEASONAL={tiny_egg:['fall','winter']};
for(const k of ['ivy_hurt','ivy_free','ivy_back','ivy_steps']) SEASONAL[k]=['summer','fall','winter'];
for(const k of ['titu_hello','titu_hmph','titu_fish','titu_walk','titu_cat']) SEASONAL[k]=['fall','winter'];
function meetKey(k){ const L=SEASONAL[k]; if(!L) return k; const s=story&&story.memory&&G.story.artS&&G.story.artS[k]||season(); return L.includes(s)?k+'_'+s:k; }
storyArt=(was=>function(k){ was(k); if(k&&SEASONAL[k]&&!story.memory) (G.story.artS||(G.story.artS={}))[k]=season(); })(storyArt);
meetLook=(was=>function(P,dt){ const A=MEET_AT[P.k], s=story.steps[story.i]; if(A.pan&&!(s&&s.say)){ const q=clamp(P.t/A.pan[2],0,1); P.y=P.to=A.pan[0]+(A.pan[1]-A.pan[0])*q*q*(3-2*q); P.v=0; return; } was(P,dt); })(meetLook);
/* asked for as she comes near where each is told (meetSoon's own list first) */
meetSoon=(was=>function(){ const A=G.area;
  if(openingOn()) return opIs('home')?['st_fire']:[];
  if(typeof endingOn==='function'&&endingOn()) return ['st_light'];
  if(A==='playroom'&&!wellS().doll) return ['st_doll'];
  if((A==='heartsdoor'||A==='banquet')&&!catS().lost&&!catAlone()) return ['st_drac'];
  if(A==='quarterdeck'&&!shipS().captain) return ['st_capt'];
  if(A==='swamp'&&gregWaits()) return [gregArt()];
  return was(); })(meetSoon);
/* the Captain's painting is of the dawn, so it's dawn on the quarterdeck too when it's gone, till she leaves it (SHIP.dawn: how much) */
{ const D=DUNG.quarterdeck, top=D.top, leave=D.leave; D.top=function(cam){ const r=top&&top.apply(this,arguments); if(SHIP.dawn>0&&G.area==='quarterdeck'){ const k=SHIP.dawn, w=SCR_W/ZV+2, h=VIEW_H/ZV+2; b.save();
      const g=b.createLinearGradient(0,0,0,h); g.addColorStop(0,'#ffc48a'); g.addColorStop(1,'#ff9c96'); b.fillStyle=g; b.globalCompositeOperation='soft-light'; b.globalAlpha=0.8*k; b.fillRect(0,0,w,h); b.globalCompositeOperation='screen'; b.globalAlpha=0.16*k; b.fillRect(0,0,w,h); b.restore(); } return r; };
  D.leave=function(){ SHIP.dawn=0; return leave&&leave.apply(this,arguments); }; }
/* Greg's: with Florida Man laughing on his dock, when he's there to see it */
const gregArt=()=>gregFlor()?'st_gregflor':'st_greg';
/* the painting over the field while he holds it up: from 'BEHOLD' (n: ms since) till the fight's done; its lower windows and the message stay */
const pawArtOn=()=>!!(B&&B.gr&&B.gr.paw===2&&B.gr.pawI>=5&&G.t-B.gr.artT>520&&meetPic(B.gr.art));
const PAW_LOOK=[[0.17,0.2],[0.2,0.18],[0.18,0.2],[0.5,0.62],[0.3,0.38]];      /* (a wide screen, by line: how far down the painting, then what it drifts to) */
function drawPawArt(i,n,t,out){ const im=meetPic(B.gr.art); if(!im) return false; const X=FX0(), Y=BAND_TOP(), W=SCR_W, H=BAND_BOT()-Y, V=fmLow()-Y, S=Math.max(W,H), tall=S>W+2, L=PAW_LOOK[i-5]||PAW_LOOK[4], q=clamp(t/1900,0,1), e=q*q*(3-2*q);
  const O=B.gr, to=tall&&i===8?0.82:L[0]+(L[1]-L[0])*e; O.pawY=O.pawY===undefined?to:O.pawY+(to-O.pawY)*0.09; const xto=i===8?0.24:0.5; O.pawX=O.pawX===undefined?xto:O.pawX+(xto-O.pawX)*0.07; const px=tall?O.pawX:0.5, x=clamp(W/2-S*px,W-S,0), y=clamp(V/2-S*O.pawY,Math.min(H,V-(tall?12:0))-S,0), k=clamp((n-420)/200,0,1)*(1-out); if(k<=0) return true;
  b.save(); if(B.camNow&&B.camNow.on){ const C=B.camNow; b.translate(C.fx,C.fy); b.scale(1/C.z,1/C.z); b.translate(-C.fx-C.dx,-C.fy-C.dy); }      /* (outside the battle camera) */
  b.beginPath(); b.rect(X,Y,W,H); b.clip(); b.globalAlpha=k; b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; if(y+S<H){ b.fillStyle='#1c120b'; b.fillRect(X,Y,W,H); } b.drawImage(im,X+x,Y+y,S,S);
  const N=typeof nightK==='function'?clamp(nightK(tintAt(G.clock/60)),0,1):0, sx=X+x+S*0.31, sy=Y+y+S*0.09;      /* (after dark the swamp's dark, but for the blade's own light) */
  if(N>0.02){ const g=b.createRadialGradient(sx,sy,S*0.05,sx,sy,S*0.75); g.addColorStop(0,'rgba(20,26,70,0)'); g.addColorStop(0.35,'rgba(18,24,66,'+0.34*N+')'); g.addColorStop(1,'rgba(12,16,52,'+0.74*N+')'); b.fillStyle=g; b.fillRect(X,Y,W,H); }
  const p=0.75+0.25*Math.sin(G.t/260); b.globalCompositeOperation='lighter'; b.globalAlpha=k*0.3*p; const g2=b.createRadialGradient(sx,sy,0,sx,sy,S*0.22); g2.addColorStop(0,'#fff6c8'); g2.addColorStop(1,'rgba(255,230,140,0)'); b.fillStyle=g2; b.fillRect(X,Y,W,H); b.restore(); return true; }
/* and in Lore > Memories, over their own paintings */
{ const M=id=>MEMORIES.find(m=>m.id===id), says=x=>Array.isArray(x)?x.flatMap(says):x&&x.say&&x.text?[x]:[], lines=(W,...ks)=>ks.flatMap(k=>says(catLines([].concat(W[k]).flat(3)))), back=()=>[{fade:'out',ms:600},{art:null},{fade:'in',ms:600}],
    put=(id,f)=>{ const m=M(id); if(m) m.steps=(was=>()=>f(was()))(m.steps); }, after=(L,text,...S)=>{ const i=L.findIndex(s=>s.text===text); return i<0?L:[...L.slice(0,i+1),...S,...L.slice(i+1)]; }, before=(L,text,...S)=>{ const i=L.findIndex(s=>s.text===text); return i<0?L:[...L.slice(0,i),...S,...L.slice(i)]; }, last=(W,k)=>{ const L=lines(W,k); return L[L.length-1].text; }, first=(W,k)=>lines(W,k)[0].text;
  put('diz1',L=>after(before(L,first(OPW,'rug'),...meetIn('st_fire')),last(OPW,'rug'),...back()));
  put('well',L=>before(L,first(WELLW,'hem'),...meetIn('st_doll')));
  put('drac1',L=>before(before(L,"...Lisa?",...meetIn('st_drac')),first(CATW,'bite'),...back()));
  put('end',L=>[...L,...meetIn('st_light'),{until:()=>story.t>8500,pics:1}]);
  MEMORIES.splice(MEMORIES.findIndex(m=>m.id==='drac1'),0,{id:'capt',name:"The Captain's Shore",about:"Fog, and a porch light somebody forgot",bg:'meet_st_capt',seen:()=>!!shipS().captain,steps:()=>[...meetIn('st_capt'),...lines(SHIPW,'shore','capBye')]}); }
