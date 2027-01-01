/* ================================================================
   BAYSIDE PARK'S VISITORS (the user, Dec 26, 2026: "it should stay mostly quiet. some villagers may visit from time to time")
   One of them on most days of the season (VISITS: which days, when they set off, the way there and back), for a couple of hours,
   mostly after work; nobody in rain or snow, nor on a festival. They walk there through the village and the church square as they
   walk anywhere (trip, 33-folk.js), potter about the park (PARK_SPOTS, as LIFE_SPOTS in 80-village-life.js), and go on to the rest
   of their evening. Dracula's evenings, the park's among them, are in 93-catacombs.js. The pelican on his post: drawPelican.
   What they say there: PARKW, first thing each day they're found there.
   To see one: visitTest('Lil') in the console with ?alltest (any of VISITS' names).
   ================================================================ */
const PARKW={
  Lil:[["Bella met that pelican last week.","Neither of them will talk about it."],"Nobody throws anything good away out here. It's very relaxing. I give it ten more minutes."],
  Chason:[["Read three chapters under that oak yesterday.","Cried at two of 'em."],["Two laps round the azaleas, and then I let myself sit down.","Then I don't get up, sis."]],
  "Cap'n":[["Croaker, shad, mullet.","It ain't the Gulf, but they fight polite."],["Jumped off this dock when I was six.","Tide was out."]],
  Doc:["It's, um. It's quiet. I like it. ...You can stay, too.","I can't see a single thing out here. It's wonderful."],
  Scooter:[["Best crowd in town, right here.","That pelican's never once made a request."],"I ain't playin' to anybody. Comes out better that way."],
  'Sister Colette':[["This is the good hour.","The water goes black, and nobody asks me for anything."],["The Spanish moss isn't moss, you know. It isn't Spanish, either.","...I admire that."]],
  Ginger:[["Listen. ...Mockingbird.","He's doing the church bell. He's a little flat."],"The pelican never says a word. I like that in a bird."],
  Gerald:[["Cut azaleas back before summer's out, or they sulk clear through spring.","Same as people."],["Carved my name in that oak when I was nine.","It's a good deal higher up now. So's the oak."]],
  Ruby:[["I went so high on that swing once, darling, I lost a shoe.","It's still out there."],["Don't tell a soul, but I come here NOT to be looked at.","...You may look a little."]],
};
/* spots, park px (their feet): the dock's rail, the shelter at its end, the azaleas, the swing, the big oak, the lamp, the grass to the south */
const PARK_SPOTS=(()=>{ const rail=[400,342,0], rail2=[318,342,0], shelter=[252,345,5] /* (beside it: under its roof their heads were hidden) */, shade=[176,336,5] /* (right under it, now the roof fades: Sister Colette, or why the umbrella: the user) */, az=[800,540,0], az2=[676,474,2], swing=[690,262,1], oak=[600,285,0], lamp=[812,332,4], south=[720,600,5], w=(s,n)=>[...s,{w:n}];
  return {Lil:[w(az,2),south,lamp,oak],Chason:[lamp,w(oak,2),south],"Cap'n":[w(shelter,4),rail,rail2],Doc:[w(shelter,2),rail,oak],'Sister Colette':[w(shade,4),oak],Ginger:[w(oak,2),w(rail,2),swing],Gerald:[w(az,3),w(az2,2),oak,south],Ruby:[w(swing,3),az,rail]}; })();
{ /* the ways: through the village to the church square's path (TOWN_AT's west), across the square, and in by the park's gate */
  const W=[22,332], TOWN={Lil:[[633,415],[386,370],W],Chason:[[160,306],[194,318],[190,338],[158,342],W],"Cap'n":[[497,305],[154,342],W],Ginger:[[287,274],[246,306],[190,338],[150,342],W],
      Gerald:[[169,653],[214,522],[214,514],W],road:[[633,675],[214,546],[214,514],W],bar:[[425,199],[334,254],[190,338],[150,342],W]},
    SQW=[[676,688],[530,630],[206,546],[206,506],[34,430]], SQC=[[260,389],[266,430],[258,442],[134,450],[34,434]], SQD=[[504,398],[254,442],[134,450],[34,434]], IN=[1190,370],
    to=q=>q[1]>330&&q[0]<500?[IN,[902,362],[590,346],[274,345],[q[0],q[1]]]:[IN,[q[0],q[1]]];
  const dry=()=>!['rain','storm','snow'].includes(wxOf(G.day))&&!festOf(G.day), day=(...D)=>()=>D.includes(dayOfSeason())&&dry();
  /* days: which of the season; legs: how they get as far as the church square's way in; till: when they leave; home: the way after, if not the Tipsy Toad's */
  const VISITS=[
    {n:'Lil',on:day(2),t0:18*60,legs:[['town',TOWN.Lil],['square',SQW]],till:20*60+30,bar:[311,309]},
    {n:'Chason',on:day(3),t0:18*60,bar:[228,410],legs:[['cafe',CHASON_TO_BAR[0].route],['town',TOWN.Chason],['square',SQW]],till:20*60},
    {n:'Ginger',on:day(4),t0:18*60,bar:[398,412],legs:[['music',GINGER_TO_BAR[0].route],['town',TOWN.Ginger],['square',SQW]],till:20*60+15},
    {n:'Gerald',on:day(5),t0:18*60,legs:[['town',TOWN.Gerald],['square',SQW]],till:20*60+15,home:[['town',back(TOWN.road)],['mountain',back(CABIN_TRAIL)]]},
    {n:'Sister Colette',on:day(6),t0:19*60,legs:[['church',COL_OUT[0].route],['square',SQC]],till:21*60+30,home:[]},
    {n:"Cap'n",on:day(7),t0:18*60,bar:[242,309],legs:[['fishshop',CAPN_TO_BAR[0].route],['town',TOWN["Cap'n"]],['square',SQW]],till:20*60+45},
    {n:'Ruby',on:()=>day(8)()&&!rubyOut(),t0:18*60,legs:[...RUBY_TO_BAR.slice(0,3).map(s=>[s.place,s.route]),['town',TOWN.road],['square',SQW]],till:21*60+15,home:[['town',back(TOWN.road)],...RUBY_TO_BAR.slice(0,3).reverse().map(s=>[s.place,back(s.route)])]},
    {n:'Doc',on:()=>day(9)()&&!docOut(),t0:20*60+30,legs:[['clinic',DOC_TO_BAR[0].route],['square',SQD]],till:23*60+15,home:[['clinic',back(DOC_TO_BAR[0].route)]]},
    {n:'Scooter',on:()=>day(1)()&&!scooterBusks(),t0:11*60,legs:[['town',[TOWN_AT.plaza,W]],['square',SQW]],till:15*60,busk:[600,287,4],home:[['town',[W,TOWN_AT.plaza]]]}];
  VISITS.forEach(V=>{ const F=FOLK_BY_NAME[V.n], S=V.busk?[V.busk]:PARK_SPOTS[V.n], at=S[0], way=to(at), sq=V.legs[V.legs.length-1][1], plain=R=>{ const r=R.map(p=>p.slice()); if(R.hop) r.hop=R.hop.slice(); if(R.round) r.round=true; return r; };
    const go=trip(V.t0,[...V.legs.map(([p,R])=>[p,plain(R)]),['bayside',way.map(p=>p.slice())]],{on:V.on}), ret=trip(V.till,[['bayside',back(way)],['square',back(sq)],...(V.home||[['town',back(TOWN.bar)],...(V.bar?[['bar',barIn(...V.bar)]]:[])]).map(([p,R])=>[p,plain(R)])],{on:V.on});
    V.at=go.end; const stay={t0:go.end,t1:V.till,place:'bayside',at:at.slice(0,2),dir:at[2],reach:30,on:V.on,life:{spots:S,counter:null}}; if(V.busk) stay.busk=true;
    F.sched.unshift(...go,stay,...ret); (FOLK_TALK[V.n].lines).unshift(...PARKW[V.n].map((t,i)=>({t,now:true,if:()=>G.area==='bayside'&&Math.floor((G.day-1)/DAYS_PER_SEASON)%2===i}))); });
  /* (Sister Colette folds her umbrella under the shelter's roof) */
  folkHere=(was=>function(key){ const L=was.apply(this,arguments); if(key==='bayside') for(const o of L) if(o.umbrella&&o.name==='Sister Colette'){ const [x0,y0,x1,y1]=PARK_ROOF.under; if(o.x>x0&&o.x<x1&&o.y>y0&&o.y<y1) o.umbrella=false; } return L; })(folkHere);
  window.visitTest=n=>{ if(!ALL_TEST&&!PARTY_TEST) return "Open the game with ?alltest first."; const V=VISITS.find(v=>v.n===n); if(!V) return VISITS.map(v=>v.n).join(', '); story=null; ask=null; G.scene='world';
    for(let i=0;i<200&&!V.on();i++) G.day++; G.clock=V.at+25; goTo('bayside'); return n+", day "+G.day; };
}

/* ---------- the pelican on his post (tools/build_pelican.py) ----------
   He sits (the first frame) and now and then shuffles his feet, shakes himself out with his bill open, or opens his wings (PEL_DO: how likely each, ms a frame), oftener by
   day; someone coming along the dock right by him has him up on his toes. His post is the painting's. */
const PEL_DO={shift:{w:4,ms:70},head:{w:2.5,ms:46},wings:{w:1.4,ms:50}}, PEL_REST=[8000,13000], PEL={act:null,t:0,wait:3500,near:false,last:null}, PEL_HOLD=420;
let IMG_PEL=null; const pelImg=()=>{ if(typeof PELICAN==='undefined') return null; if(!IMG_PEL) IMG_PEL=fetchImg(PELICAN.img); return imgOk(IMG_PEL)?IMG_PEL:null; };
function pelicanDo(k){ if(PELICAN[k]&&PELICAN[k].length){ PEL.act=k; PEL.t=0; PEL.last=k; } }
function pelicanTick(dt){ if(PEL.act){ PEL.t+=dt; const A=PEL_DO[PEL.act], n=PELICAN[PEL.act].length; if(PEL.t>=n*A.ms+(PEL.act==='wings'?PEL_HOLD:0)){ PEL.act=null; PEL.wait=rnd(PEL_REST[0],PEL_REST[1])*(daylight()<0.3?2.2:1); } return; }
  const near=Math.hypot(G.player.x-302,G.player.y-330)<46; if(near&&!PEL.near&&Math.random()<0.6){ PEL.near=true; pelicanDo('wings'); return; } PEL.near=near;
  PEL.wait-=dt; if(PEL.wait>0) return; const L=Object.keys(PEL_DO).filter(k=>PELICAN[k]&&PELICAN[k].length); let r=Math.random()*L.reduce((a,k)=>a+PEL_DO[k].w,0); for(const k of L){ r-=PEL_DO[k].w; if(r<=0){ pelicanDo(k); return; } } }
function pelicanFrame(){ if(!PEL.act) return PELICAN.rest[0]; const A=PEL_DO[PEL.act], R=PELICAN[PEL.act], up=R.length*0.42|0; let t=PEL.t; if(PEL.act==='wings'&&t>up*A.ms) t=Math.max(up*A.ms,t-PEL_HOLD); return R[Math.min(R.length-1,t/A.ms|0)]; }      /* (his wings held out a moment at the top) */
function drawPelican(cam){ const im=pelImg(); if(!im) return; const [sx,sy,w,h,x,y]=PELICAN.f[pelicanFrame()]; b.imageSmoothingEnabled=true; b.drawImage(im,sx,sy,w,h,x-cam.x,y-cam.y,w/PELICAN.s,h/PELICAN.s); }
{ let at=0; DUNG.bayside={ents:cam=>{ pelicanTick(clamp(G.t-at,0,60)); at=G.t; return [{y:-1e9,f:()=>parkOpen(cam)},{y:312,f:()=>drawPelican(cam)}]; }}; }      /* (he's beyond the dock: whoever's on it is before him) */

/* ---------- a pelican flying by while she fishes off the dock ----------
   (the user, Dec 26: the one in the painting stood still over moving water, so he was painted out of it.) Every half a minute or so he comes over low, one
   way or the other, a few beats and a long glide, his reflection under him. FLYBY: his height and the water's under him, how wide he is and how fast he goes,
   all in px of the bay's wide painting (1920); BAY_TALL: where the tall one is cut from it. Not after dark, nor in a storm */
const FLYBY={y:632,water:700,w:104,sp:0.165,first:[8000,15000],every:[24000,38000],beat:38,glide:1900}, BAY_TALL={x:612.6,k:1440/1081}, FB={x:null,wait:null,dir:1,t:0,y:0};
let IMG_FLY=null; const flyImg=()=>{ if(typeof PELICAN==='undefined'||!PELICAN.fly) return null; if(!IMG_FLY) IMG_FLY=fetchImg(PELICAN.fly.img); return imgOk(IMG_FLY)?IMG_FLY:null; };
function bayBird(P,dt){
  const im=flyImg(), F=PELICAN.fly; if(!im) return; if(FB.wait==null) FB.wait=rnd(...FLYBY.first); const wide=fishWide(), k=wide?1:BAY_TALL.k, x0=wide?0:BAY_TALL.x, s=P.s*k, L=(FX0()-P.x)/s+x0, R=(FX1()-P.x)/s+x0, m=FLYBY.w;
  if(FB.x==null){ FB.wait-=dt; if(FB.wait>0||gulfDark()>0.35||wx().thunder) return; FB.dir=Math.random()<0.6?1:-1; FB.x=FB.dir>0?L-m:R+m; FB.y=rnd(-26,16); FB.t=0; }
  FB.t+=dt; FB.x+=FB.dir*FLYBY.sp*dt; if(FB.dir>0?FB.x>R+m:FB.x<L-m){ FB.x=null; FB.wait=rnd(...FLYBY.every); return; }
  /* (two strong beats, which is the whole loop, then he glides on, dipping a little) */
  const beats=F.n*FLYBY.beat, T=beats+FLYBY.glide, t=FB.t%T, f=t<beats?Math.floor(t/FLYBY.beat)%F.n:0, dip=t<beats?0:Math.sin((t-beats)/FLYBY.glide*Math.PI)*9, y=FLYBY.y+FB.y+dip, wy=FLYBY.water+FB.y*0.6, cx=f%F.cols*F.w, cy=Math.floor(f/F.cols)*F.h, q=FLYBY.w/F.span*s, W=F.w*q, H=F.h*q, X=P.x+(FB.x-x0)*s, Y=P.y+y*s, Z=P.y+(2*wy-y)*s;
  b.save(); b.translate(X,0); b.scale(FB.dir,1); b.globalAlpha=0.2;                         /* his reflection, in ripples */
  const n=14; for(let i=0;i<n;i++){ const o=Math.sin(G.t/260+i*1.3)*2.2*s*(0.4+i/n); b.drawImage(im,cx,cy+F.h*(1-(i+1)/n),F.w,F.h/n,-F.cx*q+o,Z-(H-F.cy*q)*0.72+i*H/n*0.72,W,H/n*0.72+0.6); }
  b.globalAlpha=1; b.drawImage(im,cx,cy,F.w,F.h,-F.cx*q,Y-F.cy*q,W,H); b.restore(); }

/* ---------- the shelter's roof (the user, Dec 26): it fades while anyone's under it, or they'd be out of sight ----------
   (the painting has it too: parkOpen lays the bay's own water over that, tools/build_park_roof.py). PARK_ROOF: its piece in the props, by where it is in the painting (px of 4032), the row its eaves end at, and the ground under it in world px; roofSee is asked
   by propEnts (02-world.js) for every piece */
const PARK_ROOF={x:211,y:724,eaves:986,under:[62,300,250,378],a:0.5,ms:260,k:0,t:0,box:[190,700,600,296]};
const IMG_OPEN={}; const openImg=()=>{ const k=season(); if(!IMG_OPEN[k]) IMG_OPEN[k]=fetchImg('assets/sprites/park_open_'+k+'.webp'); return imgOk(IMG_OPEN[k])?IMG_OPEN[k]:null; };
function parkOpen(cam){ const im=openImg(), R=PARK_ROOF; if(!im||R.k<=0) return; const f=placeW(curPlace())/4032, [x,y,w,h]=R.box; b.save(); b.globalAlpha*=R.k; b.imageSmoothingEnabled=true; b.drawImage(im,x*f-cam.x,y*f-cam.y,w*f,h*f); b.restore(); }
function roofSee(key,x,y,w,h){ if(G.area!=='bayside'||Math.abs(x-PARK_ROOF.x)>40||Math.abs(y-PARK_ROOF.y)>40||w<400) return null;
  const R=PARK_ROOF, [x0,y0,x1,y1]=R.under, dt=clamp(G.t-R.t,0,100); if(dt>0){ R.t=G.t; const P=G.player, on=(px,py)=>px>x0&&px<x1&&py>y0&&py<y1, k=on(P.x,P.y+9)||folkHere('bayside').some(o=>on(o.x,o.y))?1:0; R.k+=clamp(k-R.k,-dt/R.ms,dt/R.ms); } else if(G.t<R.t) R.t=G.t;
  return {y:R.eaves,a:1-(1-R.a)*R.k}; }
