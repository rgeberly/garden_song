/* 99-eureka.js: "Eureka!" (the user's, Dec 19; built Dec 25, 2026).
   - The eureka cut-in: someone who's just cracked the case, eyes huge, one finger up, on a band like an inspired move's. Used
     sparingly: after a few of the hints about Sister Colette (EUR_HINTS), Kaitlyn's own, once each and never again.
   - "Bloody Mary": Raisin Hell's moment (97-festivals.js has the party). Once, some way into the evening, while she's free to look:
     Sister Colette goes up to the bar, everyone goes still, the lights go low, the music stops and the fire goes out; everyone in
     the room has the same idea at once; and then she orders.
   Every word is in EURW, the user's own but for the smallest boxes. What Sister Colette is stays unsettled.
   The faces: people/<Folder>/portrait eureka.png (build_people.py), Kaitlyn's 'kaitlyn-eureka', Bella's 'bella-eureka'.
   To try it: ?alltest, then eurekaTest() (the party's moment) or eurekaTest('one') in the console. */
const EURW={
  phil:"What'll it be, Sister?",
  mary:"Bloody Mary. Bloody Mary. Bloody Mary.",
  order:["Ahem. Three Bloody Marys, if you please. For Chef Huge and I to share.","It's the only alcohol he'll drink... he thinks the veggies might still \"fuel his pump\"."],
  /* everyone at once, all over the screen */
  boxes:[['Lil',"Ohhh..."],['Ruby',"Phew..."],['Doc',"That explains it, I guess..."],["Cap'n","Aye. Vegetables. Sure."],['Scooter',"...I knew that."],['Ginger',"Oh, thank goodness."],['Gerald',"Well. Tomatoes ARE good for you."],['Phil',"Three. Coming right up."],['Chason',"Celery counts, bro!"],['Bella',"*exhales*"],['kaitlyn',"...I wasn't thinking anything."]]
};
/* the hints that get one: [whose line, some of its words, its name] */
const EUR_HINTS=[['Sister Colette',"mirror was malfunctioning",'mirror'],['Sister Colette',"which way it was headed",'broom'],['Sister Colette',"couldn't find my pulse",'pulse']];
const EUR_COL={kaitlyn:['#1e4a2a','#3f8a4a'],lil:['#5a2410','#c8602a'],phil:['#1a2c52','#4468a8'],"cap'n":['#0e2a40','#2a7090'],scooter:['#24361e','#5a7a3a'],doc:['#123a40','#2f8080'],ginger:['#42182a','#8a3a58'],gerald:['#3a3214','#86783a'],ruby:['#4e3410','#b8863a'],chason:['#141c30','#3a4a78'],bella:['#4a1c3a','#a8508a'],dracula:['#3a0a12','#8a1c2c']};
const EUR_MS=1500, EUR_ALL=3000;
/* E: the cut-in up now {L: [id...], t, ms}; on: the party's moment; dim: how dark (0-1), going to dimTo; box: the boxes' time; still: when everyone froze */
const EUR={E:null,on:false,dim:0,dimTo:0,box:-1,still:0,wait:0};
const eurOn=()=>EUR.on||!!EUR.cam, hushK=()=>1-EUR.dim;
const eurFace=id=>portraitImg((id==="cap'n"?'capn':id)+'-eureka');

/* ---------- the cut-in ---------- */
function eureka(L,ms){ EUR.E={L,t:0,ms:ms||EUR_MS}; sfxAt('eureka')||eurSting(L.length>1); }
const eurekaStep=(L,ms)=>[{run:()=>eureka(typeof L==='function'?L():L,ms)},{until:()=>!EUR.E||story.t>6000}];
/* a gasp of strings going up, and a bell on top; all of them at once: lower and longer */
function eurSting(all){ if(!AC) return; const t=AC.currentTime, v=volK('other')*(all?1.25:1);
  (all?[196,233.1,293.7,370,466.2]:[392,493.9,622.3]).forEach((f,i)=>{ const o=AC.createOscillator(), g=AC.createGain(), q=AC.createBiquadFilter(); o.type='sawtooth'; q.type='lowpass'; q.frequency.value=2400; o.frequency.setValueAtTime(f*0.94,t); o.frequency.exponentialRampToValueAtTime(f,t+0.09); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.055*v+1e-4,t+0.04); g.gain.exponentialRampToValueAtTime(0.0002,t+(all?1.9:0.8)); o.connect(q); q.connect(g); g.connect(fxOut()); o.start(t); o.stop(t+2); });
  [1568,2349].forEach((f,i)=>{ const o=AC.createOscillator(), g=AC.createGain(), s=t+0.05+i*0.07; o.type='sine'; o.frequency.value=f; g.gain.setValueAtTime(0.0001,s); g.gain.exponentialRampToValueAtTime(0.10*v+1e-4,s+0.01); g.gain.exponentialRampToValueAtTime(0.0002,s+0.9); o.connect(g); g.connect(fxOut()); o.start(s); o.stop(s+1); }); }
/* one band across the screen (screen px; cy its middle, h its height, from: which side it comes in from), the faces on it side by side */
function eurBand(ids,cy,h,from,t,ms){
  const e=1-Math.pow(1-clamp(t/210,0,1),3), o=clamp((t-ms+240)/240,0,1), hh=h*(1-o*o), W=SCR_W*1.5, slide=from*((e-1)*SCR_W*1.3+o*o*SCR_W*1.3); if(hh<1||t<0) return;
  m.save(); m.translate(SCR_W/2+slide,cy); m.rotate(-0.045); m.fillStyle='rgba(255,255,255,.9)'; m.fillRect(-W/2,-hh/2-2.5,W,hh+5); m.beginPath(); m.rect(-W/2,-hh/2,W,hh); m.clip();
  const n=ids.length, cw=SCR_W/n, sk=n>1?h*0.16:0;
  ids.forEach((id,i)=>{ const x0=i?-SCR_W/2+i*cw:-W/2, x1=i<n-1?-SCR_W/2+(i+1)*cw:W/2, C=EUR_COL[id]||EUR_COL.kaitlyn, mid=n>1?-SCR_W/2+(i+0.5)*cw:-Math.min(SCR_W*0.2,120);
    m.save(); m.beginPath(); m.moveTo(x0+(i?sk:0),-h/2); m.lineTo(x1+(i<n-1?sk:0),-h/2); m.lineTo(x1-(i<n-1?sk:0),h/2); m.lineTo(x0-(i?sk:0),h/2); m.closePath(); m.clip();
    const g=m.createRadialGradient(mid,0,h*0.1,mid,0,Math.max(cw*0.7,h)); g.addColorStop(0,C[1]); g.addColorStop(1,C[0]); m.fillStyle=g; m.fillRect(x0-sk,-h/2,x1-x0+sk*2,h);
    /* lines rushing out from behind the head */
    m.fillStyle='rgba(255,255,255,.13)'; for(let k=0;k<18;k++){ const a=k/18*TAU+0.1+Math.floor(t/90)*0.21, r=h*3; m.beginPath(); m.moveTo(mid+Math.cos(a)*h*0.34,-h*0.06+Math.sin(a)*h*0.34); m.lineTo(mid+Math.cos(a-0.05)*r,Math.sin(a-0.05)*r); m.lineTo(mid+Math.cos(a+0.05)*r,Math.sin(a+0.05)*r); m.closePath(); m.fill(); }
    const im=eurFace(id)||portraitImg(id); if(im&&im.naturalWidth){ const pop=1+0.10*Math.pow(1-clamp((t-120)/260,0,1),2), ph=h/(WIDE||n===1?0.80:0.66)*pop, pw=ph*im.naturalWidth/im.naturalHeight; m.imageSmoothingEnabled=true; m.imageSmoothingQuality='high'; m.drawImage(im,mid-pw/2,-h/2+h*0.05-(pop-1)*ph*0.4,pw,ph); }
    m.restore();
    if(i){ m.strokeStyle='rgba(255,255,255,.9)'; m.lineWidth=2.4; m.beginPath(); m.moveTo(x0+sk,-h/2); m.lineTo(x0-sk,h/2); m.stroke(); } });
  if(n===1){ const k=clamp((t-160)/200,0,1), x=Math.min(SCR_W*0.26,190)+(1-k)*(1-k)*160; m.globalAlpha=k; m.textAlign='center'; m.font='italic bold '+Math.round(h*0.78)+'px '+FONT; m.lineWidth=6; m.lineJoin='round'; m.strokeStyle='#1a1408'; m.strokeText('!!',x,h*0.28); m.fillStyle='#ffe27a'; m.fillText('!!',x,h*0.28); m.globalAlpha=1; }
  m.restore(); }
function drawEureka(){
  const E=EUR.E; if(!E&&EUR.box<0) return; m.save(); m.setTransform(SC,0,0,SC,0,0); m.globalAlpha=1;
  if(E){ const H=VIEW_H; if(E.L.length===1) eurBand(E.L,H*0.32,Math.min(150,H*0.27),1,E.t,E.ms);
    else { const per=WIDE?4:2, R=[]; for(let i=0;i<E.L.length;i+=per) R.push(E.L.slice(i,i+per)); const h=H/R.length; R.forEach((r,i)=>eurBand(r,(i+0.5)*h,h-5,i%2?-1:1,E.t-i*55,E.ms-i*55)); } }
  if(EUR.box>=0) eurBoxes(EUR.box);
  m.restore(); }
/* everybody's words, popping up all over the screen at once */
const EUR_BOX=5600;
function eurBoxes(t){ const L=EURW.boxes, tall=!WIDE, per=tall?2:4, rows=Math.ceil(L.length/per), H=VIEW_H, fs=tall?15.5:17, bw=tall?172:Math.min(208,(SCR_W-24)/4-6), out=clamp((t-EUR_BOX+260)/260,0,1), fit=clamp(H*0.89/rows/64,0.6,1);         /* (a short view: smaller boxes) */
  L.forEach(([who,text],i)=>{ const r=Math.floor(i/per), n=Math.min(per,L.length-r*per), c=i%per, k=t-((i*5)%L.length)*85; if(k<0) return; const id=who.toLowerCase(), z=(k<200?0.4+0.6*(1+1.7*Math.pow(k/200-1,3)+0.7*Math.pow(k/200-1,2)):1)*(1-out);
    if(z<=0.02) return; let f1=fs; m.font='bold '+fs+'px '+FONT; const most=Math.max(...text.split(' ').map(w=>m.measureText(w).width)); if(most>bw-66) m.font='bold '+(f1=fs*(bw-66)/most)+'px '+FONT; const fw=44, W=[], tw=bw-fw-21; let cur=''; text.split(' ').forEach(w=>{ const q=cur?cur+' '+w:w; if(m.measureText(q).width>tw&&cur){ W.push(cur); cur=w; } else cur=q; }); W.push(cur);
    const h=Math.max(52,W.length*(fs+2)+18), x=SCR_W/2+(c-(n-1)/2)*(bw+(tall?4:6))+Math.sin(i*2.4)*(tall?2:7), y=H*0.055+(r+0.5)*(H*0.89/rows)+Math.sin(i*4.1+1)*(tall?13:15);
    m.save(); m.translate(x,y); m.scale(z*fit,z*fit); m.rotate(Math.sin(i*3.3)*0.02); m.beginPath(); m.roundRect(-bw/2,-h/2,bw,h,9); m.fillStyle='rgba(24,36,92,.95)'; m.fill(); m.lineWidth=2.2; m.strokeStyle='#e8ecff'; m.stroke();
    const im=portraitImg(id==="cap'n"?"cap'n":id); if(im&&im.naturalWidth){ m.save(); m.beginPath(); m.roundRect(-bw/2+5,-h/2+5,fw,h-10,5); m.clip(); m.fillStyle='rgba(8,12,34,.6)'; m.fill(); const pw=fw*1.18, ph=pw*im.naturalHeight/im.naturalWidth; m.imageSmoothingEnabled=true; m.drawImage(im,-bw/2+5+(fw-pw)/2,h/2-5-Math.min(ph,Math.max(h-10,ph*0.86)),pw,ph); m.restore(); }
    m.textAlign='left'; m.fillStyle='#ffffff'; W.forEach((w,j)=>m.fillText(w,-bw/2+fw+12,(j-(W.length-1)/2)*(fs+2)+fs*0.35)); m.restore(); }); }
drawStory=(was=>function(){ was(); drawEureka(); })(drawStory);

/* ---------- Bloody Mary ---------- */
/* time for it: at the party, she's been in the room a while and is free, nobody's in the way of the bar, and it's never happened */
const eurDue=()=>G.area==='bar'&&raisinHell()&&G.clock>=FEST_EVE&&G.clock<TOAD_LATE&&!(G.story.once||{}).bloodymary&&!openingOn()&&!withoutKait()&&!G.cast&&!talkingWith&&!(G.player.y<308&&G.player.x>318);
function eurTick(dt){
  if(EUR.E){ EUR.E.t+=dt; if(EUR.E.t>=EUR.E.ms) EUR.E=null; }
  if(EUR.box>=0){ EUR.box+=dt; if(EUR.box>=EUR_BOX) EUR.box=-1; }
  if(EUR.dim!==EUR.dimTo) EUR.dim=EUR.dim<EUR.dimTo?Math.min(EUR.dimTo,EUR.dim+dt/1500):Math.max(EUR.dimTo,EUR.dim-dt/1700);
  if(EUR.on&&!story){ EUR.on=false; EUR.dimTo=0; EUR.still=0; OP.actors={}; OP.mv=[]; OP.cam=null; OP.zTo=1; }                       /* (whatever ended it) */
  if(G.scene!=='world'||!eurDue()){ if(G.area!=='bar') EUR.wait=0; return; }
  EUR.wait+=dt; if(EUR.wait>7000&&eurArt()) bloodyMary(); }
const eurIds=()=>EURW.boxes.map(([w])=>w.toLowerCase()).concat(partyHas('dracula')?['dracula']:[]);
function eurArt(){ return eurIds().concat(['colette-eyes-closed']).map(id=>!!(id==='colette-eyes-closed'?portraitImg(id):eurFace(id))).concat(EURW.boxes.map(([w])=>{ const im=portraitImg(w.toLowerCase()); return !!im&&(im.complete!==false&&(im.naturalWidth||im.width)>0||im._n>=3); })).every(Boolean); }      /* (their everyday faces too, for the boxes) */
const partyHas=id=>!!(G.allies&&G.allies[id]);
function bloodyMary(){
  (G.story.once||(G.story.once={})).bloodymary=G.day; EUR.wait=0; EUR.on=true; const P=G.player, C='Sister Colette', at=FEST_SPOTS.toad.find(q=>q[0]===C), ph=FOLK_BY_NAME.Phil.obj, co=FOLK_BY_NAME[C].obj; P.moving=false; P.running=false; G.msgT=0;
  OP.actors={}; OP.mv=[]; opPut(C,at[1],at[2],at[3]);
  const say=(who,text,face)=>({say:'npc',who,text,...(face?{face}:{})});
  playStory([{wait:300},opGo(C,[[424,292],[424,279],[354,279]],{dir:0,sp:0.9}),{run:()=>{ P.dir=dirFromVec(372-P.x,276-P.y); OP.cam={x:P.x,y:P.y,tx:352,ty:262}; OP.zTo=WIDE?1.45:1.25; }},opDone(C),{wait:500},
    say(ph,EURW.phil),{run:()=>{ EUR.still=G.t; EUR.dimTo=1; if(!sfxAt('lights_out')) eurOut(); }},{until:()=>EUR.dim>=1},{wait:1100},
    {run:()=>{ story.slow=2.6; }},say(co,EURW.mary,'colette-eyes-closed'),{run:()=>{ story.slow=1; }},{wait:700},...eurekaStep(eurIds,EUR_ALL),{wait:350},
    say(co,EURW.order[0]),{run:()=>{ EUR.still=0; EUR.dimTo=0; }},say(co,EURW.order[1]),{run:()=>{ EUR.box=0; blip(520,0.09,0.05,'triangle'); }},{until:()=>EUR.box<0||story.t>EUR_BOX+900},
    {run:()=>{ OP.cam&&(OP.cam.back=true); OP.zTo=1; }},opGo(C,[[424,279],[424,292],[at[1],at[2]]],{dir:at[3]}),{wait:900},{run:()=>{ EUR.on=false; OP.actors={}; OP.mv=[]; OP.cam=null; autoSave(); }}]); }
/* the room's hum sinking away and the fire going out with a hiss */
function eurOut(){ if(!AC) return; const t=AC.currentTime, o=AC.createOscillator(), g=AC.createGain(), v=volK('other'); o.type='sine'; o.frequency.setValueAtTime(150,t); o.frequency.exponentialRampToValueAtTime(34,t+1.5); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.30*v+1e-4,t+0.12); g.gain.exponentialRampToValueAtTime(0.0002,t+1.9); o.connect(g); g.connect(fxOut()); o.start(t); o.stop(t+2);
  const n=AC.createBufferSource(), q=AC.createBiquadFilter(), h=AC.createGain(); n.buffer=noiseBuf; n.loop=true; q.type='highpass'; q.frequency.value=2600; h.gain.setValueAtTime(0.0001,t+0.7); h.gain.exponentialRampToValueAtTime(0.10*v+1e-4,t+0.8); h.gain.exponentialRampToValueAtTime(0.0002,t+1.9); n.connect(q); q.connect(h); h.connect(fxOut()); n.start(t+0.7); n.stop(t+2); }
/* who's there meanwhile: the party as it stands, Sister Colette where the scene has her, everyone looking her way once it goes still */
folkHere=(was=>function(key){ const L=was.apply(this,arguments); if(!EUR.on||key!=='bar') return L; const C=L.find(p=>p.name==='Sister Colette'), a=OP.actors['Sister Colette'];
  if(C&&a) Object.assign(C,a,{fade:1,act:null,seated:false}); if(EUR.still) L.forEach(p=>{ if(p!==C&&p.name!=='Phil') p.dir=dirFromVec(354-p.x,276-p.y); }); return L; })(folkHere);
folkFrame=(was=>function(p){ if(!EUR.still||p.moving) return was(p); const t=G.t; G.t=EUR.still; try{ return was(p); } finally { G.t=t; } })(folkFrame);
/* the fire out, the light gone but for a little round the bar */
drawRoomFire=(was=>function(area){ if(area!=='bar'||!EUR.dim) return was.apply(this,arguments); if(EUR.dim>0.97) return; b.save(); b.globalAlpha*=1-EUR.dim; was.apply(this,arguments); b.restore(); })(drawRoomFire);
drawRoomGlow=(was=>function(area){ if(area==='bar'&&EUR.dim>0.35) return; was.apply(this,arguments); })(drawRoomGlow);
drawFestDecor=(was=>function(cam){ was(cam); if(!EUR.dim||G.area!=='bar') return; const F=FIRES.bar, f=placeW(curPlace())/F.w, k=EUR.dim, X=-40, Y=-40, W=DRAW_W/ZV+80, H=VIEW_H/ZV+80;
  const mx=(F.x+F.cw*0.5)*f-cam.x, my=(F.y+F.ch*0.62)*f-cam.y, R=F.ch*f*0.62; let g=b.createRadialGradient(mx,my,R*0.2,mx,my,R); g.addColorStop(0,'rgba(22,15,14,'+0.94*k+')'); g.addColorStop(0.6,'rgba(22,15,14,'+0.8*k+')'); g.addColorStop(1,'rgba(22,15,14,0)'); b.fillStyle=g; b.fillRect(mx-R,my-R,R*2,R*2);
  const cx=354-cam.x, cy=250-cam.y; g=b.createRadialGradient(cx,cy,18,cx,cy,190); g.addColorStop(0,'rgba(8,8,26,'+0.24*k+')'); g.addColorStop(0.35,'rgba(8,8,26,'+0.60*k+')'); g.addColorStop(1,'rgba(6,6,22,'+0.90*k+')'); b.fillStyle=g; b.fillRect(X,Y,W,H); })(drawFestDecor);

/* ---------- the hints that get one ---------- */
for(const [who,bit,id] of EUR_HINTS){ const T=FOLK_TALK[who]; if(!T) continue; T.lines.forEach((e,i)=>{ const t=typeof e==='string'?[e]:Array.isArray(e)?e:Array.isArray(e.t)?e.t:[e.t]; if(!t.some(x=>typeof x==='string'&&x.includes(bit))) return;
  const o=typeof e==='object'&&!Array.isArray(e)?{...e}:{}; delete o.t; Object.defineProperty(o,'t',{enumerable:true,get:()=>{ const S=G.story.once||(G.story.once={}); return S['eureka-'+id]?t:t.concat([{run:()=>{ S['eureka-'+id]=G.day; eureka(['kaitlyn']); }},{until:()=>!EUR.E||story.t>5000}]); }}); T.lines[i]=o; }); }
function eurekaTest(what){ if(!ALL_TEST&&!PARTY_TEST) return "Open the game with ?alltest first."; if(what==='one'){ playStory([{wait:100},...eurekaStep(['kaitlyn']),{wait:200}]); return; }
  for(let i=0;i<90&&!(season()==='fall'&&festBooth());i++) G.day++; G.clock=FEST_EVE+10; G.daily={}; if(G.story.once) delete G.story.once.bloodymary; story=null; ask=null; G.scene='world'; goTo('bar'); return "Stand about by the door a few seconds."; }
