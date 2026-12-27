/* ================================================================
   HOW AN EVENING AT THE PARK IS GOING (the user, Dec 27, 2026: "when you reply and score 0/1/2 points, give an indicator of this so that the
   player knows if they chose the best option"). Three hearts, always, the first one always full: an answer worth nothing shows one, a fair one two,
   the best one three. They show at the top right of what they say back (the lines have `dh`, 108-park-dates.js's dateAsk; drawTalk asks dhDraw),
   and at the end of the evening a card has each question with its hearts and how the whole of it went (dateRate, from dateEnd and bellaEnd).
   D.top of D.of hearts is the best evening so far; the villager's page in Lore has it, with a few words on what the two of them did (EVE_TELL,
   75-folk-page.js), once there's been one: until then its place there is only a question mark.
   ================================================================ */
const EVE_TELL={
  "Cap'n":"A walk, a borrowed rod off the end of the dock, and supper on the bench by lantern light. He wore the good flip-flops. He combed his hair with a fork.",
  Doc:"The darkest corner of the lawn, five satsumas, and the whole sky up on his light box. He showed you his constellations, and you gave him one of yours.",
  Bella:"One tennis ball, thrown near, far and not at all, and the sun going down off the end of the dock. She was very good. Lil came to fetch her.",
  Ginger:"The birds of the park at dusk, one after another, and you answering them on your flute. She'd written out four reasons not to come.",
  Gerald:"Up before the sun to prune the azaleas. He pointed, you snipped. He could have done it alone in half the time.",
  Phil:"A game of chess on the bench by the water, before he had a bar to open. He hardly said a word, and had a wonderful time.",
  Lil:"An agenda with nine items, a stack of blank labels, and everything in the park told what it's worth. Bella was security.",
  Scooter:"The song that isn't finished, a bit at a time, his dobro and your flute. Then one that wasn't a rumor.",
  Ruby:"Dancing on the lawn with nobody else using it, and then the stars, some of them under better names.",
  Chason:"His one rest day, and a picnic for six that was three each. He carried it all in one trip.",
  'Sister Colette':"Little paper boats with a candle in each, let go from the dock one by one. The water doesn't gossip.",
  Dracula:"A blanket held up in front of the lantern, and the most terrifying shadows he could make with two hands. The water showed only you, and a coat.",
  Panama:"One pineapple, two glasses, and the sun going down in both of them. Panama Jr. stayed up past his bedtime."};
const EVE_WENT={best:"It couldn't have gone better",lovely:"It went beautifully",nice:"It went well",poor:"It could have gone better"};
const eveOf=n=>(typeof datesS==='function'&&datesS()[n])||null, eveDone=n=>{ const D=eveOf(n); return !!D&&(D.n||0)>0&&!!D.best; };
/* (an evening from before these were kept: from its answers) */
const eveTop=D=>D.top?[D.top,D.of]:[(D.ans||[2,2,2]).reduce((a,p)=>a+p+1,0),(D.ans||[2,2,2]).length*3];
const eveSay=(top,of,how)=>top>=of?EVE_WENT.best:EVE_WENT[how]||EVE_WENT.nice;

/* three hearts with their middle at cx: `full` of them full, each popping up in its turn as t (ms) goes by */
function dhRow(cx,y,s,full,t,al='center'){ const step=TW('♥',s,true)*1.14, x0=al==='right'?cx-step*2.5:cx-step; for(let i=0;i<3;i++){ const k=clamp((t-i*150)/220,0,1), on=i<full, pop=on?1+0.5*Math.sin(k*Math.PI):1; TS(on&&k>0.15?"♥":"♡",x0+i*step,y+s*0.16*(pop-1),s*pop,on&&k>0.15?'#ff7a9a':'rgba(255,176,200,.75)','center',true); } }
const dhDraw=(s,x,y,size)=>{ const n=story?story.i:0; if(s.dh.i===undefined) s.dh.i=n; dhRow(x,y+1,size*1.35,s.dh.full,n===s.dh.i?story.t:1e9,'right'); if(n===s.dh.i&&!s.dh.said){ s.dh.said=1; if(s.dh.full===3) sfxAt('heart_up'); } };
/* what they say back, marked with how well it went over (shared, so the hearts pop up once, on the first line) */
const dhMark=(L,p)=>{ const dh={full:p+1}; return L.map(s=>s&&s.say?{...s,dh}:s); };

/* ---------- how it went, at the end ---------- */
function dateRate(n,how){ const D=dateOf(n), W=DATEW[n], A=DATE.ans.slice(), Q=(DATE.qs||[]).slice(); if(!A.length) return []; const top=A.reduce((a,p)=>a+p+1,0), of=A.length*3, was=D.top||0; D.top=Math.max(was,top); D.of=of;
  const C={title:W.memory[0],sub:W.memory[1],A,Q,top,of,how,best:was>top?was:0,rung:0}; return [{wait:250},{popup:W.memory[0],card:t=>drawRate(C,t)},{wait:200}]; }
function drawRate(C,t){ const tv=WIDE, n=C.A.length, w=tv?500:326, rh=tv?33:34, h=(tv?86:80)+n*rh+(tv?92:88), x=(LW-w)/2, y=Math.round((VIEW_H-h)/2), a=easeOut(clamp(t/220,0,1));
  wipeBuf(); scrim(.42*a); panel(x,y,w,h); b.fillStyle='rgba(255,224,138,.7)'; b.fillRect(x+10,y+8,w-20,1.5); b.fillStyle='rgba(255,176,200,.35)'; b.fillRect(x+22,y+(tv?76:70),w-44,1); b.fillRect(x+22,y+(tv?92:86)+n*rh,w-44,1); blit();
  const f=s=>tv?wpx(s):s*1.24, at=i=>420+i*560, end=at(n)+150; TSfit(C.title,LW/2,y+(tv?40:36),w-40,f(tv?17:17),WIN_TXT.title,'center',true); TSfit(C.sub,LW/2,y+(tv?63:57),w-36,f(12.5),'#c8d4ff','center');
  C.A.forEach((p,i)=>{ const Y=y+(tv?107:99)+i*rh; TSfit(C.Q[i]||"",x+24,Y,w-(tv?150:128),f(13),t>at(i)-200?WIN_TXT.body:WIN_TXT.dim,'left'); dhRow(x+w-22,Y+2,f(21),t<at(i)?0:p+1,Math.max(0,t-at(i)),'right'); if(t>at(i)&&C.rung<=i){ C.rung=i+1; blip([392,523,659][p],0.16,0.05*volK('menu'),'sine'); } });
  if(t>end){ if(C.rung<=n){ C.rung=n+1; if(C.how==='lovely') sfxAt('heart_up'); } const Y=y+(tv?122:115)+n*rh; m.save(); m.globalAlpha=clamp((t-end)/250,0,1); TSfit(eveSay(C.top,C.of,C.how),LW/2,Y,w-36,f(16),WIN_TXT.gold,'center',true); TSfit("♥ "+C.top+" of "+C.of+(C.best?"      Best: "+C.best:""),LW/2,Y+(tv?29:27),w-36,f(14),'#ff9ab8','center',true); m.restore(); } }
