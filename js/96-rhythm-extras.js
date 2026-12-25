/* ================================================================
   MORE FOR THE RHYTHM GAME (Dec 24, 2026; from drafts/festivals-christmas-rhythm-draft.md, part 3)
   Everything here hangs on R_.rx, made as a song starts (rxStart) and gone with it; js/11-rhythm.js calls in at a few places.
   - Golden phrases (goldPhrases): 2 to 4 natural runs of notes in a song, always the same ones, edged in gold. Every note of one hit,
     she plays a flourish (flourish): a push-in, light, the music opening up, and for FLOURISH.beats beats notes count double (a perfect
     as two, a good as a perfect, so it never lowers a score). In a Pep Rally each one lands a hit on the pests there
     and then (RALLY_EARLY of the rally's own: rxStrike), on top of the whole one as the song ends (rallyLands).
   - What's behind the song: flowers opening on the beat (rxFlowers; `python tools/build_rhythm_bits.py`), the friends dancing, hopping
     and wincing (rxFriends), and over a place's own painting (the grave, the church) the mist thinning as she plays well (rxFog).
   - Three arrangements of every song (CHARTS, `kgs-chart`; Settings and the music stand): Normal is the song's own notes, untouched;
     Gentle keeps the ones on strong beats (gentleNotes), with more room to be early or late; Virtuoso (virtuosoNotes) adds the music's
     answers and grace notes, and three kinds of its own: a trill (two lanes, back and forth), a breath (let go as the long note ends)
     and a double (two lanes at once, one for each hand). What a score's worth goes by CHARTS' mul (rxMul): growth, EXP, a rally's
     strength, Flute Mastery. Best scores for the two are kept apart (G.lore.songs2), so G.lore.songs is as it always was.
   - The friends join in (BAND_OF): a long enough run without a miss and one after another plays along, made in code from the song's own
     beats, chords and harmony (js/data/band.js, tools/build_band.py); a miss and the last to join drops out.
   In the opening, and at the grave after, none of it but the mist (rx.quiet).
   To try it: rhythmTest('Home Sweet Home',{chart:'virtuoso',auto:'good',from:20000}) in the console (auto: perfect, good, sloppy).
   ================================================================ */
const CHARTS={gentle:{name:"Gentle",mul:0.9,perfect:90,good:220,about:"Fewer notes, on the strong beats, with more room to be early or late. Worth a little less."},
  normal:{name:"Normal",mul:1,perfect:60,good:170,about:"Every song as it's written."},
  virtuoso:{name:"Virtuoso",mul:1.1,perfect:60,good:170,about:"More notes, with trills, breaths and doubles. Worth a little more."}}, CHART_ORDER=['gentle','normal','virtuoso'];
let CHART='normal', RX_LAST='normal', RX_N=0;                 /* (the one picked, and the one the last song was played in: recordSong) */
try{ const v=localStorage.getItem('kgs-chart'); if(CHARTS[v]) CHART=v; }catch(e){}
function setChart(v){ if(!CHARTS[v]) return; CHART=v; try{ localStorage.setItem('kgs-chart',v); }catch(e){} }
const rxMul=k=>CHARTS[k||RX_LAST].mul;
const songBand=key=>typeof SONG_BAND!=='undefined'&&SONG_BAND[key]||null;
const rxLooks=()=>FX2&&GFX_ITEMS.some(([k])=>GFX[k]>0);       /* (Special Effects off: just the notes) */

/* ---------- the notes ---------- */
/* a song's beats in the chart's own time: [{t, d: place in the bar, c: chord}] */
function rxBeats(chart,key){
  const W=chart.offset!=null&&songBand(key); if(!W) return null; let at=0;
  return W.b.map((q,i)=>{ at+=q; return {t:at-chart.offset*1000,d:+W.d[i],c:W.c[i]}; }); }
/* natural phrases: runs of notes with a breath after them, 4 to 11 long, long ones parted where they breathe most */
const noteEnd=n=>n.t+(n.dur||0);
function phrases(N,beat,sparse){
  const out=[], gap=i=>N[i+1].t-noteEnd(N[i]), mid=sparse&&N.length>2?N.slice(1).map((n,i)=>gap(i)).sort((a,z)=>a-z)[N.length>>1]||0:0, cut=Math.max(330,beat*0.62,mid*1.4);      /* (sparse: Gentle's, further apart) */
  const part=(a,z)=>{ if(z-a+1<=11&&noteEnd(N[z])-N[a].t<7500){ out.push([a,z]); return; }
    let best=-1,bg=-1; for(let i=a+3;i<z-3;i++){ const g=N[i+1].t-N[i].t+(N[i].dur?150:0)-Math.abs(i-(a+z)/2)*6; if(g>bg){ bg=g; best=i; } }
    if(best<0){ out.push([a,z]); return; } part(a,best); part(best+1,z); };
  let a=0; for(let i=0;i<N.length;i++) if(i===N.length-1||gap(i)>cut||N[i].dur>1200){ part(a,i); a=i+1; }
  /* (a short run goes with the next, if that follows close) */
  for(let i=0;i<out.length-1;){ const [p,q]=out[i],[r,s]=out[i+1]; if((q-p<3||s-r<3)&&s-p+1<=11&&N[r].t-noteEnd(N[q])<900&&noteEnd(N[s])-N[p].t<7500){ out[i]=[p,s]; out.splice(i+1,1); } else i++; }
  return out; }
function goldPhrases(chart){
  const N=chart.notes, len=N.length?noteEnd(N[N.length-1])-N[0].t:0, n=N.length<(chart.kind==='gentle'?9:18)||len<9000?0:len<13000?1:len<35000?2:len<90000?3:4; if(!n) return [];
  /* (a phrase on its own, or two or three short ones together) */
  const Q=phrases(N,chart.beat||600,chart.kind==='gentle'), P=[], got=[]; Q.forEach((p,i)=>{ for(let j=i;j<Math.min(Q.length,i+3);j++){ const a=p[0], z=Q[j][1], ms=noteEnd(N[z])-N[a].t; if(z-a>=3&&z-a<10&&z<N.length-2&&a>0&&ms<7500&&(ms>1500||z-a>4)) P.push([a,z,j-i]); } });
  for(let i=0;i<n;i++){ const want=N[0].t+len*(n===1?[0.5]:n===2?[0.36,0.76]:n===3?[0.24,0.52,0.8]:[0.18,0.4,0.62,0.84])[i];
    let best=null,bs=-1e9; for(const p of P){ const [a,z]=p; if(got.some(q=>a<=q[1]+2&&z>=q[0]-2)) continue;
      const mid=(N[a].t+noteEnd(N[z]))/2, L=N.slice(a,z+1), moves=L.filter((x,j)=>j&&x.lane!==L[j-1].lane).length/L.length, lanes=new Set(L.map(x=>x.lane)).size;
      const s=-Math.abs(mid-want)/len*9+(L.length>=5&&L.length<=9?1:0)+moves+lanes*0.3-p[2]*0.6; if(s>bs){ bs=s; best=p; } }
    if(best) got.push(best); }
  return got.sort((a,z)=>a[0]-z[0]).map(([a,z])=>{ const g={notes:N.slice(a,z+1),left:z-a+1,lost:false,done:false,fade:1}; g.notes.forEach(x=>x.gold=g); return g; }); }
/* Gentle: the notes that carry the tune, at least GENTLE_GAP apart: on the strong beats, the long ones, a phrase's first */
const GENTLE_GAP=520;
function gentleNotes(chart,B){
  const N=chart.notes, starts=new Set(phrases(N,chart.beat||600).map(p=>p[0])), half=(chart.beat||600)/2;
  const w=N.map((n,i)=>{ let s=0.5+Math.min(1.3,(n.dur||n.d||0)/1000)*1.1+(starts.has(i)?0.8:0);
    if(B){ let q=1e9,k=0; B.forEach(x=>{ const d=Math.abs(x.t-n.t); if(d<q){ q=d; k=x.d===0?2:x.d===2?1.5:1.1; } }); s+=q<95?k:0; } return s; });
  /* (the best set of them with room between: each note's best total, with it as the last) */
  const T=[], from=[]; let last=-1, top=-1;
  N.forEach((n,i)=>{ T[i]=w[i]; from[i]=-1; for(let j=i-1;j>=0;j--){ if(n.t-Math.max(N[j].t+GENTLE_GAP,N[j].t+Math.min(N[j].dur||0,400)+260)<0) continue; if(T[j]+w[i]>T[i]){ T[i]=T[j]+w[i]; from[i]=j; } if(n.t-N[j].t>4200) break; } if(T[i]>top){ top=T[i]; last=i; } });
  const keep=[]; for(let i=last;i>=0;i=from[i]) keep.unshift(N[i]);
  return keep.map((n,i)=>{ if(n.type!=='hold') return n; const nx=keep[i+1], dur=Math.min(n.dur,nx?nx.t-n.t-300:1e9);
    if(dur<360) return {t:n.t,lane:n.lane,semi:n.semi,type:'tap',done:false,aStart:n.aStart,aEnd:n.aEnd};
    return {...n,dur,endLane:n.lane,path:[[0,n.lane],[dur,n.lane]]}; }); }
/* Virtuoso: the song's own notes, and more. room(t, d): nothing else near t to t+d */
function virtuosoNotes(chart,B,key){
  const N=chart.notes.map(n=>({...n,path:n.path&&n.path.map(q=>q.slice())})), W=songBand(key), off=(chart.offset||0)*1000, beat=chart.beat||600, add=[];
  const semi=n=>n.semi!=null?n.semi:(chart.semis||{})[n.t];
  const room=(t,a,z)=>N.concat(add).every(n=>noteEnd(n)<t-a||n.t>t+z);
  const put=(t,lane,s,x)=>add.push({t,lane,semi:s,type:'tap',done:false,extra:true,aStart:(t+off)/1000,aEnd:(t+off)/1000,...x});
  /* the music's own answers, where the flute rests */
  const most=Math.ceil(N.length*0.5), X=W?W.x.filter(([ms])=>ms-off>N[0].t&&room(ms-off,250,270)):[], skip=X.length/Math.max(1,most*0.7);
  X.forEach(([ms,s,l],i)=>{ if(skip>1&&Math.floor(i/skip)===Math.floor((i-1)/skip)&&i) return; if(room(ms-off,250,270)) put(ms-off,l,s); });
  /* grace notes between two of hers, half way, stepping from one to the other (their sound's made in code, quietly: snd) */
  const scale=W?(W.k<12?[0,2,4,5,7,9,11]:[0,2,3,5,7,8,10]).map(q=>(q+W.k)%12):[0,2,4,5,7,9,11], inKey=s=>scale.includes(((Math.round(s)%12)+12)%12);
  /* (a short held note, while it lasts, gets a third above or below it instead, as she'd still be playing it) */
  for(let i=0;i<N.length-1&&add.length<most;i++){ const a=N[i], z=N[i+1], held=a.type==='hold'&&a.dur<=640&&a.path.length<3, g=z.t-a.t, t=(a.t+z.t)/2; if(a.type!=='tap'&&!held||g<430||g>1300||held&&g>900||i%(held?2:3)===(held?1:2)) continue; if(!add.every(n=>n.t<t-200||n.t>t+200)) continue;
    const p=semi(a), q=semi(z); if(p==null||q==null) continue; let s; if(held){ s=q>p?p+3:p-4; if(!inKey(s)) s++; if(!inKey(s)) continue; a.type='tap'; delete a.path; delete a.dur; delete a.endLane; } else { s=Math.round((p+q)/2); if(Math.abs(p-q)<3) s=Math.max(p,q)+1; while(!inKey(s)) s++; } if(Math.abs(s-p)>9) continue;
    let l=Math.round((a.lane+z.lane)/2); if(l===a.lane) l+=z.lane>a.lane?1:z.lane<a.lane?-1:s>p?1:-1; if(l<0||l>3) l=a.lane===0?1:2; put(t,l,s,{snd:true}); }
  /* long notes: now and then one that stays put becomes a trill; one with a rest after it ends in a breath */
  let trills=Math.max(1,Math.round(N.length/45)), lastT=-1e9, breaths=0;
  N.forEach((n,i)=>{ if(n.type!=='hold') return; const nx=N[i+1], rest=nx?nx.t-noteEnd(n):2000, still=n.path.every(q=>q[1]===n.lane), clear=add.every(q=>q.t<n.t-250||q.t>noteEnd(n)+300);
    if(trills&&n.dur>=900&&n.dur<=2600&&n.path.length<3&&i>3&&n.t-lastT>9000&&rest>150&&clear&&(!N[i-1]||n.t-noteEnd(N[i-1])>180)){
      trills--; lastT=n.t; n.type='trill'; n.lane=n.lane<2?1:2; n.lane2=3-n.lane; n.dur=Math.min(n.dur,nx?nx.t-n.t-280:n.dur); n.hits=0; n.last=-1; n.score=0; delete n.path; delete n.endLane; if(n.dur<700) n.type='tap'; return; }
    if(n.dur>=560&&rest>=430&&clear&&breaths<Math.ceil(N.length/14)){ breaths++; n.breath=true; if(!still&&n.path.length>2) return; } });
  /* doubles: on a bar's first beat, a note with air round it, one lane for each hand */
  let L2=0; const all=N.concat(add).sort((a,z)=>a.t-z.t);
  if(B) B.filter(x=>x.d===0||x.d===2&&(!W||W.n===4)).forEach(x=>{ if(L2>=Math.ceil(N.length/11)) return; const n=N.find(q=>q.type==='tap'&&Math.abs(q.t-x.t)<100); if(!n||n.pair) return;
    if(!all.every(q=>q===n||noteEnd(q)<n.t-240||q.t>n.t+260)) return; const s=semi(n), H=W&&W.h.find(q=>Math.abs(q[0]-off-n.t)<60);
    const o={t:n.t,lane:n.lane<2?(n.lane===0?3:2):(n.lane===3?0:1),semi:H?H[2]:s!=null?s-12:0,type:'tap',done:false,extra:true,snd:!!H,two:true,aStart:n.aStart,aEnd:n.aStart}; n.pair=o; o.pair2=n; add.push(o); L2++; });
  return N.concat(add).sort((a,z)=>a.t-z.t||a.lane-z.lane); }
/* the chart for this song as it's to be played (startRhythm) */
function rxChart(chart,D,bc,key){
  const kind=bc&&bc.lesson?'normal':bc&&bc.chartKind||CHART; chart.kind=kind; if(kind==='normal'||!chart.notes.length) return chart;
  const B=rxBeats(chart,key); if(D){ chart.semis={}; D.n.forEach(n=>chart.semis[(n.t-(chart.offset||0))*1000]=n.s); }
  chart.notes=kind==='gentle'?gentleNotes(chart,B):virtuosoNotes(chart,B,key); return chart; }

/* ---------- a song starts, and how each note went ---------- */
const FLOURISH={beats:6, push:0.032, ms:620}, RALLY_EARLY=0.12;
function rxStart(key){
  const bc=R_.battle, c=R_.chart, lesson=!!(bc&&bc.lesson), grave=!!(bc&&bc.bg&&bc.bg()===placeImg('graveyard'));
  RX_LAST=c.kind||'normal';
  const X=R_.rx={id:++RX_N,kind:RX_LAST,win:CHARTS[RX_LAST],key,lesson,quiet:lesson||grave,gold:[],bon:0,bonT:0,dbl:-1e9,dblLen:1,push:0,burst:0,run:0,well:0.45,fog:-1,open:0,beats:rxBeats(c,key),bi:0,friends:[],band:[],nums:[],shots:[],foes:null,early:0,notes:[],say:[]};
  if(!X.beats){ const t0=c.notes.length?c.notes[0].t:0; X.beats=[]; for(let i=-4;t0+i*(c.beat||600)<c.end&&i<900;i++) X.beats.push({t:t0+i*(c.beat||600),d:((i%4)+4)%4,c:-1}); }
  if(!X.quiet){ X.gold=goldPhrases(c); flowerImg(); }
  const L=(G.party||[]).filter(id=>id!=='kaitlyn'&&member(id)&&member(id).hp>0).slice(0,4);
  if(!lesson&&!(bc&&bc.bg)) X.friends=L.map((id,i)=>({id,i,hop:0,wince:0,at:0,on:false}));
  if(X.friends.length&&!R_.plot&&c.notes.length>=20){ const k=clamp(c.notes.length/120,0.4,1); X.band=BAND_ORDER.filter(id=>L.includes(id)).map((id,i)=>({id,need:Math.round(15*(i+1)*k),on:false})); }
  if(bc&&bc.pep&&B&&!bc._rx){ bc._rx=true; X.pep=bc.pep; X.foes=liveFoes().filter(f=>!f.st.away).map(f=>({f,took:0,hit:0,flash:0})); const cb=bc.cb; bc.cb=(acc,combo)=>{ rxCommit(X); cb(acc,combo); }; } }
/* note n was judged: q 2 perfect, 1 good, 0 missed, -1 let go by her flute (forgive) */
function rxJudged(n,q){
  const X=R_.rx; if(!X) return; const k=X.lesson?0:0.055; X.well+=((q<0?0.7:q===2?1:q===1?0.72:0)-X.well)*k;
  if(X.dbl>0&&R_.time<X.dbl){ if(q===2){ X.bon++; X.bonT++; } else if(q===1) X.bon+=0.45; }
  if(n.snd&&q>0&&R_.play&&AC&&n.semi!=null) flute(n.semi+rxTune(),AC.currentTime,n.two?0.5:0.24,n.two?0.16:0.26,songGain);
  if(q===0) rxMissed(); else { X.run++; bandUp(); if(q===2&&!X.lesson&&rxLooks()&&X.notes.length<7&&Math.random()<0.22*Math.min(1.5,gfxK('motes')+0.2)) rxRise(n.lane); }
  const g=n.gold; if(!g||g.done) return;
  if(q===0){ if(!g.lost) g.lost=true; return; } g.left--; if(g.left<=0&&!g.lost){ g.done=true; flourish(n); } }
function rxMissed(){ const X=R_.rx; X.friends.forEach(f=>f.wince=320); X.open=Math.max(0,X.open-2); bandDown(); }
/* a note of light drifting up from the flute: up the rails in a tall window, the meadow beside in a wide one */
function rxRise(lane){ const X=R_.rx, r=lane>1, wide=WIDE&&sideX()>90; X.notes.push({x:wide?(r?LW+rnd(14,sideX()*0.8):-rnd(14,sideX()*0.8)):laneCx(lane)+rnd(-20,20),y:wide?LH-rnd(60,170):HITLINE-20,t:0,life:rnd(2600,3600),s:rnd(9,14),i:Math.floor(rnd(0,4)),two:Math.random()<0.4}); }
const rxTune=()=>{ const r=R_&&R_.play&&R_.play.rate||1; return r===1?0:12*Math.log2(r); };      /* (steady hands play the recording slower, and so lower) */
/* how the score so far counts a flourish's double notes (rhythmAcc) */
const rxBon=()=>R_.rx?R_.rx.bon:0, rxBonT=()=>R_.rx?R_.rx.bonT:0;

/* ---------- a flourish ---------- */
function flourish(n){
  const X=R_.rx, beat=clamp(R_.chart.beat||600,380,750); X.dblLen=clamp(beat*FLOURISH.beats,2600,4200); X.dbl=R_.time+X.dblLen; X.flourished=(X.flourished||0)+1;
  X.push=FLOURISH.ms; X.burst=700; X.friends.forEach((f,i)=>{ f.hop=520+i*60; f.hops=2; }); X.open=99;
  X.word=1300;
  if(rxLooks()){ const c=['#ffd860','#fff3b0','#ffb0d8','#a8e8ff'];
    for(let i=0;i<LANES;i++){ glow({x:laneCx(i),y:HITLINE,ring:true,r0:8,r1:58,w:4,life:560+i*60,col:'#ffd860'}); }
    for(let i=0;i<Math.round(clamp(gfxK('motes'),0.3,1.2)*22);i++){ const a=-Math.PI*rnd(0.06,0.94), sp=rnd(0.12,0.36); glow({x:LW/2+Math.cos(a)*rnd(0,130),y:HITLINE,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,drag:0.035,g:0.00022,size:rnd(2.6,4.6),life:rnd(600,1100),col:c[i%4],streak:i%2===0}); } }
  flourishSound(); if(X.foes) rxStrike(); }
/* the music opens up: the band a little louder, the flute ringing on after itself, and a harp's run up the chord.
   (Gains on the recordings themselves, so it works where a page can't set the volume: iPhones) */
function harp(s,t,v,out){ if(!AC) return; const f=hz(s), g=AC.createGain(); g.gain.value=0.0001; g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(v,t+0.008); g.gain.exponentialRampToValueAtTime(v*0.3,t+0.22); g.gain.exponentialRampToValueAtTime(0.0001,t+1.3); g.connect(out);
  [[1,1,'sine'],[2,0.28,'sine'],[3,0.1,'sine']].forEach(([m,a,w])=>{ const o=AC.createOscillator(), q=AC.createGain(); o.type=w; o.frequency.value=f*m; q.gain.value=a; o.connect(q); q.connect(g); o.start(t); o.stop(t+1.35); }); }
const chordTones=c=>c<12?[c,c+4,c+7]:[c-12,c-9,c-5];
function flourishSound(){
  const X=R_.rx, P=R_.play; if(!P||!AC||!songGain) return; const t=AC.currentTime, end=t+X.dblLen/1000/(P.rate||1), tune=rxTune();
  if(P.bg){ const g=P.bg.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value,t); g.linearRampToValueAtTime(0.96,t+0.25); g.setValueAtTime(0.96,end); g.linearRampToValueAtTime(0.8,end+0.9); }
  const E=rxEcho(); if(E){ const g=E.send.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value,t); g.linearRampToValueAtTime(0.34,t+0.12); g.setValueAtTime(0.34,end); g.linearRampToValueAtTime(0,end+0.6); }
  const now=X.beats.filter(q=>q.t<=R_.time+60).pop(), c=now&&now.c>=0?now.c:-1; if(c<0) return;
  let base=c%12; const T=chordTones(c).map(s=>((s%12)+12)%12).sort((a,z)=>a-z), run=[]; for(let o=0;o<3;o++) T.forEach(s=>run.push(s+o*12)); void base;
  run.slice(0,8).forEach((s,i)=>harp(s+tune,t+0.03+i*0.052,0.06+i*0.005,songGain)); }
function rxEcho(){ const X=R_.rx, P=R_.play; if(X.echo||!P) return X.echo; try{ const send=AC.createGain(), d=AC.createDelay(1), fb=AC.createGain(), lp=AC.createBiquadFilter();
    send.gain.value=0; d.delayTime.value=clamp((R_.chart.beat||600)/1000*0.75/(P.rate||1),0.18,0.6); fb.gain.value=0.32; lp.type='lowpass'; lp.frequency.value=3200; P.fg.connect(send); send.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(songGain); X.echo={send,d,fb,lp}; }catch(e){} return X.echo; }
/* the song stops: nothing left ringing or playing along */
function rxHush(){ const X=R_&&R_.rx; if(!X||!AC) return; if(X.echo){ try{ X.echo.fb.disconnect(); X.echo.send.disconnect(); }catch(e){} X.echo=null; }
  X.band.forEach(q=>{ if(q.bus){ const g=q.bus.gain, t=AC.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value,t); g.linearRampToValueAtTime(0,t+0.12); q.bus=null; } }); }
stopStemPlayback=(was=>function(){ rxHush(); was(); })(stopStemPlayback);

/* ---------- a Pep Rally's flourishes, on the pests there and then ---------- */
const rallyHit=(s,f,acc,n)=>soften(rallyPower()*s.pow*spreadMul(n)*(0.35+acc*1.1)*songWeak(f)*rxMul(),foeDef(f),true);
function rxStrike(){
  const X0=R_.rx.struck||0; rxStrikes(); R_.rx.hitNow=(R_.rx.struck||0)-X0; }
function rxStrikes(){
  const X=R_.rx, s=R_.battle.pep, n=X.foes.length; if(s.pow) X.foes.forEach((q,i)=>{ const f=q.f; let d=Math.round(rallyHit(s,f,rhythmAcc(),n)*RALLY_EARLY); if(PESTS[f.sp].tiny) d=0; if(f.st.guard) d=Math.round(d/2);
    d=Math.min(d,f.hp-1-q.took); if(d>0){ q.took+=d; X.struck=(X.struck||0)+d; } for(let j=0;j<3;j++) X.shots.push({q,i,d:j===2?Math.max(0,d):null,t:-i*70-j*80,life:430,x0:laneCx((i+j)%LANES)}); });
  else { X.early++; if(s.heal) X.friends.forEach(q=>{ if(q.x!=null) for(let j=0;j<7;j++) glow({x:q.x+rnd(-16,16),y:q.y-rnd(0,40)*q.z,vy:-rnd(0.03,0.08),size:rnd(2.4,4),life:rnd(600,1000),col:'#8affb0'}); }); } }
/* what they've taken really comes off as the song ends (a rally stopped partway costs them nothing, and her nothing) */
function rxCommit(X){ if(!B) return; B.rallyK=rxMul(X.kind); const s=X.pep;               /* (R_ is gone by now) */
  if(s.heal&&X.early){ const h=X.early*RALLY_EARLY; B.party.forEach(id=>{ const M=member(id); if(standing(id)) M.hp=Math.min(M.maxhp,M.hp+Math.round(M.maxhp*s.heal*songMul()*B.rallyK*h)); }); }
  X.foes.forEach(q=>{ q.f.rallied=Math.min(q.took,q.f.hp-1); q.f.hp-=q.f.rallied; }); }

/* ---------- the friends play along ---------- */
const BAND_ORDER=['tex','tiny','ivy','tituba','dracula','dizzy'];
function bandUp(){ const X=R_.rx; X.band.forEach(q=>{ if(q.on||X.run<q.need) return; q.on=true; const f=X.friends.find(f=>f.id===q.id); if(f){ f.on=true; f.hop=520; f.hops=1; X.say.push({f,t:0,txt:PARTY_INFO[q.id].name.replace(/,.*/,'')+" joins in!"}); } }); }
function bandDown(){ const X=R_.rx, on=X.band.filter(q=>q.on), q=on.pop(); X.run=on.length?on[on.length-1].need:0; if(!q) return; q.on=false; const f=X.friends.find(f=>f.id===q.id); if(f) f.on=false;
  if(q.bus&&AC){ const g=q.bus.gain, t=AC.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value,t); g.linearRampToValueAtTime(0,t+0.15); q.bus=null; } }
/* what each plays, a beat at a time: (t, sound's time; len, the beat's, s; q, the beat {d, c}; bar, beats to it; go, their own way out) */
const knock=(t,f,v,out)=>{ const o=AC.createOscillator(), g=AC.createGain(); o.type='sine'; g.gain.value=0.0001; o.frequency.setValueAtTime(f*1.5,t); o.frequency.exponentialRampToValueAtTime(f,t+0.025); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(v,t+0.003); g.gain.exponentialRampToValueAtTime(0.0001,t+0.13); o.connect(g); g.connect(out); o.start(t); o.stop(t+0.15); };
const shush=(t,v,out)=>{ const n=AC.createBufferSource(), h=AC.createBiquadFilter(), g=AC.createGain(); n.buffer=noiseBuf; h.type='highpass'; h.frequency.value=6200; g.gain.value=0.0001; g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(v,t+0.018); g.gain.exponentialRampToValueAtTime(0.0001,t+0.085); n.connect(h); h.connect(g); g.connect(out); n.start(t,Math.random()*0.3); n.stop(t+0.1); };
const tone=(s,t,dur,v,out,type,att)=>{ const o=AC.createOscillator(), g=AC.createGain(), a=Math.min(att,dur*0.4); o.type=type; o.frequency.value=hz(s); g.gain.value=0.0001; g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(v,t+a); g.gain.setValueAtTime(v,t+Math.max(a,dur*0.6)); g.gain.linearRampToValueAtTime(0.0001,t+dur); o.connect(g); g.connect(out); o.start(t); o.stop(t+dur+0.02); return o; };
const low=(s,a)=>{ s=((s%12)+12)%12+a; return s; };
const BAND_OF={
  tex:(t,len,q,bar,go)=>{ if(q.d===0) knock(t,150,0.2,go); else if(bar===3||q.d%2===1) knock(t,235,0.15,go); if(bar===4&&q.d===3) knock(t+len/2,235,0.07,go); },       /* (his shell) */
  ivy:(t,len,q,bar,go)=>{ shush(t+len/2,0.085,go); if(q.d) shush(t,0.045,go); },                                                                                /* (her rattle of a tail) */
  tituba:(t,len,q,bar,go,tune)=>{ if(q.c<0||q.d&&!(bar===4&&q.d===2)) return; const r=q.c%12; const s=low(q.d?r+7:r,-29)+tune; pluck(s,t,Math.min(1.1,len*1.8),0.62,go); pluck(s+12,t,Math.min(0.5,len),0.16,go); },      /* (plucked, low and lazy) */
  dracula:(t,len,q,bar,go,tune)=>{ if(q.d||q.c<0) return; chordTones(q.c).forEach((s,i)=>tone(low(s,-12)+tune,t,len*bar*0.98,0.026,go,'triangle',0.35)); },                /* (a soft organ) */
  dizzy:(t,len,q,bar,go)=>{ if(q.d===0||bar===4&&q.d===2) knock(t,72,0.26,go); }};                                                                                /* (her tail on the floor) */
const BAND_AHEAD=260;       /* ms of song each beat is handed over before it sounds */
function bandTick(){
  const X=R_.rx, P=R_.play; if(!P||!AC||!X.band.length||R_.done) return; const on=X.band.filter(q=>q.on), rate=P.rate||1, tune=rxTune(), W=songBand(X.key), at=t=>P.t0+t/1000/rate, real=(AC.currentTime-P.t0)*1000*rate;
  on.forEach(q=>{ if(!q.bus){ q.bus=AC.createGain(); q.bus.gain.setValueAtTime(0,AC.currentTime); q.bus.gain.linearRampToValueAtTime(1,AC.currentTime+0.25); q.bus.connect(songGain); } });
  if(X.ab==null){ X.ab=0; X.ah=0; }
  while(X.ab<X.beats.length&&X.beats[X.ab].t<real+BAND_AHEAD){ const q=X.beats[X.ab], nx=X.beats[X.ab+1]; X.ab++; if(q.t<real-20||q.t>R_.chart.end-900) continue; const len=(nx?nx.t-q.t:R_.chart.beat||600)/1000/rate;
    on.forEach(m=>{ if(BAND_OF[m.id]) BAND_OF[m.id](at(q.t),len,q,W?W.n:4,m.bus,tune); }); }
  /* Tiny One: the harmony, an octave up, whistled */
  if(W){ const off=(R_.chart.offset||0)*1000; while(X.ah<W.h.length&&W.h[X.ah][0]-off<real+BAND_AHEAD){ const [ms,d,s]=W.h[X.ah++], T=on.find(q=>q.id==='tiny'); if(!T||ms-off<real-20) continue; const t=at(ms-off), L=d/1000/rate, o=tone(s+12+tune,t,Math.max(0.16,L*0.94),0.1,T.bus,'sine',0.05);
      if(L>0.45){ const v=AC.createOscillator(), g=AC.createGain(); v.frequency.value=5.6; g.gain.value=hz(s+12)*0.008; v.connect(g); g.connect(o.frequency); v.start(t+0.18); v.stop(t+L); } } } }

/* ---------- presses and time ---------- */
/* a press in a trill's lanes while it's going (laneDown): true if the trill took it */
function rxPress(lane,now){
  const n=R_.chart.notes.find(n=>n.type==='trill'&&!n.done&&now>n.t-170&&now<n.t+n.dur+60); if(!n||lane!==n.lane&&lane!==n.lane2) return false;
  if(lane!==n.last){ n.hits++; n.last=lane; n.lit=130; hitBurst(lane,false);
    if(R_.play&&AC&&lane===n.lane2){ const s=(R_.chart.semis||{})[n.t]; if(s!=null){ const W=songBand(R_.rx.key), sc=W&&(W.k<12?[0,2,4,5,7,9,11]:[0,2,3,5,7,8,10]).map(q=>(q+W.k)%12); let u=s+1; while(sc&&!sc.includes(((u%12)+12)%12)) u++; flute(u+rxTune(),AC.currentTime,0.13,0.2,songGain); } } }
  return true; }
const TRILL={perfect:4.6,good:2.4};      /* turns a second */
function rxTrill(n){
  if(R_.time<=n.t+n.dur) return; n.done=true; const x=(laneCx(n.lane)+laneCx(n.lane2))/2, v=n.hits/(n.dur/1000);
  if(v>=TRILL.perfect){ R_.perfect++; R_.combo++; R_.maxcombo=Math.max(R_.maxcombo,R_.combo); R_.pop.push({t:750,txt:'TRILL!',x,c:'#ffd0f0'}); for(const l of [n.lane,n.lane2]){ spawnFx(l,'note'); spawnFx(l,'note'); } rxJudged(n,2); }
  else if(v>=TRILL.good){ R_.good++; R_.combo++; R_.maxcombo=Math.max(R_.maxcombo,R_.combo); R_.pop.push({t:520,txt:'GOOD',x,c:'#a8e0ff'}); rxJudged(n,1); }
  else if(forgive(x)) rxJudged(n,-1); else { R_.miss++; R_.combo=0; R_.pop.push({t:520,txt:'MISS',x,c:'#ff8a8a'}); rxJudged(n,0); } }
/* a long note that ends in a breath waits to see her let go (updateRhythm): true while it does */
const BREATH={perfect:120,good:220};
function rxWait(n){ if(!n.breath||n.letGo!=null) return false; return R_.time<n.t+n.dur+BREATH.good; }
const breathOf=n=>!n.breath?-1:n.letGo!=null&&Math.abs(n.letGo-n.t-n.dur)<=BREATH.perfect?1:0;      /* (1: right on time; 0: not, a good at best; -1: it has none) */
function rxTick(dt){
  const X=R_.rx; if(!X) return; const t=R_.time;
  if(X.auto) rxAuto(X.auto);
  while(X.bi<X.beats.length&&X.beats[X.bi].t<=t){ X.bi++; if(!R_.done) rxBeat(); }
  for(const n of R_.chart.notes){ if(n.t-t>300) break; if(n.done||!n.breath||n.letGo!=null) continue; const ms=t-n.t-n.dur; if(ms<-BREATH.good) { if(n.holding) n.held=true; continue; }
    if(n.held&&!R_.press.some((p,l)=>p&&Math.abs(l-n.endLane)<=1)) n.letGo=t; }
  X.gold.forEach(g=>{ if(g.lost&&g.fade>0) g.fade=Math.max(0,g.fade-dt/420); });
  for(const k of ['push','burst','word']) if(X[k]>0) X[k]=Math.max(0,X[k]-dt);
  X.friends.forEach(f=>{ if(f.wince>0) f.wince-=dt; if(f.hop>0) f.hop-=dt; }); X.say.forEach(s=>s.t+=dt); X.say=X.say.filter(s=>s.t<1500);
  X.notes.forEach(p=>{ p.t+=dt; p.y-=dt*(0.022+0.012*p.t/p.life); }); X.notes=X.notes.filter(p=>p.t<p.life);
  if(X.foes){ X.foes.forEach(q=>{ if(q.hit>0) q.hit-=dt; }); X.nums.forEach(p=>p.t+=dt); X.nums=X.nums.filter(p=>p.t<1000);
    X.shots=X.shots.filter(p=>{ p.t+=dt; if(p.t<p.life) return true; p.q.hit=300; const at=p.q.at; if(at){ glow({x:at[0],y:at[1]-at[2]*0.5,size:18,life:200,col:'#ffffff'}); if(p.d!=null){ if(p.d>0) X.nums.push({q:p.q,t:0,txt:"-"+p.d}); sfx('heavy_hit',0.45,'battle'); glow({x:at[0],y:at[1]-at[2]*0.5,ring:true,r0:5,r1:30,w:3,life:320,col:'#ffd860'}); } } return false; }); }
  bandTick(); }
/* on every beat of the music: another flower opens, as many as the run has earned */
function rxBeat(){ const X=R_.rx, F=X.flowers; X.beatAt=G.t; if(!F||X.quiet) return; const want=R_.combo?Math.min(F.length,2+Math.floor(R_.combo*F.length/34)):0;
  if(X.open>90) X.open=Math.max(want,Math.round(F.length*0.75)); else if(X.open<want) X.open++; else if(X.open>want) X.open--; }

/* ---------- what's drawn ---------- */
/* the push-in: the whole scene but the header, about the flute (drawRhythm: rxIn before the back, rxOut after the notes) */
function rxIn(){ const X=R_.rx; if(!X||X.push<=0||!FX2||!GFX.camera) return false; const k=X.push/FLOURISH.ms, e=k>0.8?(1-k)/0.2:Math.pow(k/0.8,1.6), z=1+FLOURISH.push*clamp(gfxK('camera'),0.4,1.1)*e; b.save(); b.translate(LW/2,HITLINE); b.scale(z,z); b.translate(-LW/2,-HITLINE); return X.in=true; }
function rxOut(){ const X=R_.rx; if(X&&X.in){ b.restore(); X.in=false; } }
/* the mist over a place's own painting: thick as the song starts, thinner the better it goes (FOG_THIN is painted in the
   back once, rhythmBack; the rest is laid over it, but not over the rails, as dark as the back is there: rxMist) */
const FOG_THIN=0.08;
function rxFog(){ const X=R_&&R_.rx; if(!X||X.lesson||!rxLooks()) return 0.3; const on=clamp(R_.time/(R_.chart.end*0.55),0,1), want=0.33-0.25*clamp((X.well-0.3)/0.65,0,1)*on; if(X.fog<0) X.fog=0.33; X.fog+=(want-X.fog)*0.012; return X.fog; }
function rxMist(T0,TH){ const a=(rxFog()-FOG_THIN)/(1-FOG_THIN); if(a<=0.004) return; const X0=FX0(), s=SCR_W; b.globalAlpha=a; if(X0<0){ b.fillStyle='rgb(150,157,168)'; b.fillRect(X0,T0,-X0,TH); b.fillRect(LW,T0,X0+s-LW,TH); } b.fillStyle=WIDE?'rgb(76,82,92)':'rgb(110,117,128)'; b.fillRect(21,T0,LW-42,TH); b.globalAlpha=1; }
/* baked little pictures: a gold star, its empty place, the breath's silver, a flower's stem */
const RXP={}; function rxPic(k,w,h,f){ if(!RXP[k]||RXP[k].sc!==SC){ const c=RXP[k]=document.createElement('canvas'); c.sc=SC; c.width=Math.ceil(w*SC); c.height=Math.ceil(h*SC); const g=c.getContext('2d'); g.scale(SC,SC); g.translate(w/2,h/2); f(g); c.w=w; c.h=h; } return RXP[k]; }
const star4=(g,r,w)=>{ g.beginPath(); for(let i=0;i<8;i++){ const a=i*Math.PI/4-Math.PI/2, q=i%2?r*w:r; g[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q); } g.closePath(); };
const starPic=on=>rxPic('star'+on,22,22,g=>{ star4(g,8.5,0.36); if(on===1){ const q=g.createRadialGradient(0,0,1,0,0,9); q.addColorStop(0,'#fffbe0'); q.addColorStop(1,'#ffc83a'); g.fillStyle=q; g.fill(); g.strokeStyle='#7a4a08'; } else { g.fillStyle=on===2?'rgba(120,120,140,.35)':'rgba(255,224,138,.13)'; g.fill(); g.strokeStyle=on===2?'rgba(170,176,200,.5)':'rgba(255,224,138,.85)'; } g.lineWidth=1.3; g.lineJoin='round'; g.stroke(); });
const silverPic=()=>rxPic('silver',30,30,g=>{ const q=g.createRadialGradient(-3,-4,1,0,0,12); q.addColorStop(0,'#ffffff'); q.addColorStop(0.5,'#d6dfec'); q.addColorStop(1,'#8f9db4'); g.fillStyle=q; g.beginPath(); g.arc(0,0,11.5,0,TAU); g.fill(); g.lineWidth=1.8; g.strokeStyle='#3a4660'; g.stroke();
  g.strokeStyle='#4a5a7a'; g.lineCap='round'; g.lineWidth=1.7; g.beginPath(); g.moveTo(-6,-2.6); g.lineTo(2,-2.6); g.arc(2,-5,2.4,Math.PI/2,-Math.PI*0.75,true); g.moveTo(-6,1.6); g.lineTo(4,1.6); g.arc(4,4,2.4,-Math.PI/2,Math.PI*0.75); g.stroke(); });
const blitPic=(p,x,y,k,a)=>{ b.globalAlpha=a==null?1:a; b.drawImage(p,x-p.w*k/2,y-p.h*k/2,p.w*k,p.h*k); b.globalAlpha=1; };

/* what moves slowly, painted into a picture of its own every `ms` and laid down whole between (a phone: pests, flowers) */
const RXC={}; function rxSlow(name,x,y,w,h,ms,fresh,draw){ let c=RXC[name]; if(!c) c=RXC[name]=document.createElement('canvas'); const W=Math.ceil(w*SC), H=Math.ceil(h*SC), k=[R_.rx.id,x,y,W,H].join();
  if(c.k!==k||fresh||Math.abs(G.t-c.t)>=ms){ if(c.width!==W||c.height!==H){ c.width=W; c.height=H; } c.k=k; c.t=G.t; const keep=b; b=c.getContext('2d'); b.setTransform(1,0,0,1,0,0); b.clearRect(0,0,W,H); b.setTransform(SC,0,0,SC,-x*SC,-y*SC); try{ draw(); } finally{ b=keep; } }
  b.drawImage(c,x,y,W/SC,H/SC); }
/* flowers in the grass at the foot: buds till the music opens them */
let FLOWER_IMG=null; const flowerImg=()=>{ if(!FLOWER_IMG) FLOWER_IMG=fetchImg('assets/sprites/rhythm_flowers.webp'); if(!imgOk(FLOWER_IMG)) return null;
  if(!WIDE) return FLOWER_IMG; if(!FLOWER_IMG.dim){ const c=FLOWER_IMG.dim=document.createElement('canvas'); c.width=c.height=384; const g=c.getContext('2d'); g.drawImage(FLOWER_IMG,0,0); g.globalCompositeOperation='source-atop'; g.fillStyle='rgba(14,34,62,.34)'; g.fillRect(0,0,384,384); } return FLOWER_IMG.dim; };      /* (the wide painting's night is darker) */
function rxFlowerBed(T1){
  const X=R_.rx, fr=!WIDE&&T1-HITLINE>150&&X.friends.length, key=[WIDE,SCR_W,T1,SC,fr].join(); if(X.bedK===key) return; X.bedK=key; let s=7; const r=(a,z)=>{ s=(s*48271)%2147483647; return a+(z-a)*(s/2147483647); }, L=[], tall=T1-HITLINE;
  const row=(x0,x1,n,h0,h1,base)=>{ for(let i=0;i<n;i++) L.push({x:x0+(x1-x0)*(i+0.5+r(-0.32,0.32))/n,y:base,h:r(h0,h1),z:r(17,25),lean:r(-9,9),c:Math.floor(r(0,4)),r:Math.floor(r(0,3.4)),on:0,o:r(0,1)}); };
  /* (in a tall window the friends sit there: the flowers grow between them) */
  if(!R_.plot){ if(fr){ const st=Math.min(74,260/fr), xs=[]; for(let i=0;i<=fr;i++) xs.push(clamp(LW/2+(i-fr/2)*st,26,LW-26)); xs.forEach((x,i)=>row(x-(i&&i<fr?15:30),x+(i&&i<fr?15:30),2,i&&i<fr?20:26,i&&i<fr?46:58,T1+2)); }
    else row(26,LW-26,9,20,Math.min(64,tall-62),T1+2); }
  if(WIDE&&sideX()>90){ const q=sideX(); row(-q+8,-14,7,12,40,T1+3); row(LW+14,LW+q-8,7,12,40,T1+3); }
  X.flowers=L.slice().sort((a,z)=>a.o-z.o); X.bed=L; X.open=Math.min(X.open,99);
  /* their stems and leaves, once */
  const w=SCR_W, h=80, c=X.stems=X.stems||document.createElement('canvas'); c.width=Math.ceil(w*SC); c.height=h*SC; const g=c.getContext('2d'); g.setTransform(SC,0,0,SC,-FX0()*SC,-(T1-h)*SC); g.lineCap='round';
  L.forEach(f=>{ const x1=f.x+f.lean, y1=f.y-f.h, mx=f.x+f.lean*0.15, my=f.y-f.h*0.55; for(const [lw,col] of [[3.2,'#0c2a22'],[1.7,'#3f8a46']]){ g.strokeStyle=col; g.lineWidth=lw; g.beginPath(); g.moveTo(f.x,f.y); g.quadraticCurveTo(mx,my,x1,y1); g.stroke(); }
    const d=f.lean>0?-1:1; g.save(); g.translate(f.x+f.lean*0.12,f.y-f.h*0.38); g.rotate(-0.6*d); for(const [k,col] of [[1,'#0c2a22'],[0.76,'#4d9a4a']]){ g.fillStyle=col; g.beginPath(); g.ellipse(d*6.5,0,7*k,3.1*k,0,0,TAU); g.fill(); } g.restore(); }); }
function rxFlowers(T1){
  const X=R_.rx, im=flowerImg(); if(!im) return; rxFlowerBed(T1); if(!X.bed.length) return; const h=80;
  b.drawImage(X.stems,FX0(),T1-h,SCR_W,h); const beat=X.beatAt!=null?Math.max(0,1-(G.t-X.beatAt)/260):0; b.save(); b.imageSmoothingEnabled=true;
  X.flowers.forEach((f,i)=>{ const want=i<X.open?1:0; f.on+=(want-f.on)*(want?0.3:0.17); if(want&&f.on>0.5&&!f.lit){ f.lit=true; f.pop=1; const x=f.x+f.lean, y=f.y-f.h; for(let j=0;j<4;j++) glow({x,y,vx:rnd(-0.03,0.03),vy:-rnd(0.02,0.06),size:rnd(1.8,3),life:rnd(500,900),col:'#fff0b0',fin:true}); } if(!want&&f.on<0.35) f.lit=false; if(f.pop>0) f.pop=Math.max(0,f.pop-0.14);
    const k=0.3+0.7*f.on+Math.sin((f.pop||0)*Math.PI)*0.2+beat*0.05*f.on, z=f.z*k, sway=Math.sin(G.t/900+f.o*9)*0.09; b.save(); b.translate(f.x+f.lean,f.y-f.h); b.rotate(sway+(1-f.on)*0.5); b.scale(1,0.62+0.38*f.on); b.globalAlpha=0.72+0.28*f.on; b.drawImage(im,f.c*96,f.r*96,96,96,-z/2,-z/2,z,z); b.restore(); });
  b.restore(); }
/* one friend, listening: swaying, hopping, wincing, dancing once they're playing */
function rxFriend(f,x,y,z,flip){
  const X=R_.rx, bt=X.beats, q0=bt[X.bi-1], q1=bt[X.bi], fr=q0&&q1?clamp((R_.time-q0.t)/(q1.t-q0.t),0,1):0, q=X.bi+fr, up=Math.abs(Math.sin(q*Math.PI)), fx=rxLooks();
  let dy=0, rot=Math.sin(q*Math.PI+f.i*0.4)*0.03, sx=1, sy=1+0.025*up, dx=0; if(fx&&f.on){ rot=Math.sin(q*Math.PI)*0.075; dy=-up*3.2*z; dx=Math.sin(q*Math.PI)*2.4*z; }
  if(fx&&f.hop>0&&f.hop<=520){ const k=(1-f.hop/520)*(f.hops||1); dy-=Math.abs(Math.sin(k*Math.PI))*15*z; }
  if(f.wince>0){ const k=Math.sin(f.wince/320*Math.PI); sy*=1-0.13*k; sx*=1+0.07*k; rot-=0.07*k*(flip?1:-1); dx+=Math.sin(f.wince/22)*1.2*k; }
  b.fillStyle='rgba(4,12,20,.34)'; b.beginPath(); b.ellipse(x,y+2,34*z*(1+dy/60),8*z,0,0,TAU); b.fill(); b.save(); b.translate(x+dx,y+dy); b.rotate(rot); b.scale((flip?-z:z)*sx,z*sy); b.imageSmoothingEnabled=true; drawReady(b,f.id,0,0,G.t+f.i*400); b.restore();
  f.x=x; f.y=y; f.z=z; if(fx&&f.on&&!R_.done&&Math.random()<0.02) glow({x:x+rnd(-14,14)*z,y:y-rnd(40,60)*z,vx:rnd(-0.01,0.01),vy:-rnd(0.02,0.04),size:rnd(2,3.4),life:1200,col:ULT_COLS[f.i%4],fin:true}); }
const friendZ=id=>0.86*(MEMBER_SIZE[id]||1);
/* a wide screen's sides (rhythmSides, in place of its own listeners): the friends at the right, or in a fight at her feet with the pests at the right */
function rxSides(lx,rx,gy,k){
  const X=R_.rx; if(!X||X.lesson) return false; if(!X.friends.length&&!X.foes) return false;
  const P=X.foes?[[-78,8],[66,12],[-34,24],[20,26]]:RHY_LISTEN, cx=X.foes?lx:rx; X.friends.map((f,i)=>[f,cx+P[i][0]*k,gy+P[i][1]*k]).sort((a,z)=>a[2]-z[2]).forEach(([f,x,y])=>rxFriend(f,x,y,k*friendZ(f.id)*(X.foes?0.84:0.9+0.1*(y-gy+60)/60),!X.foes));
  if(X.foes){ const w=sideX(); rxSlow('foes',LW,gy-190*k,w,190*k+24,48,X.foes.some(q=>q.hit>0),()=>rxFoes(rx-4,gy,w*0.85,150*k,1)); } return true; }
/* the pests the rally's for: in a wide window's right side, or in a tall one faint, high behind the notes */
function rxFoes(cx,foot,w,h,a){
  const X=R_.rx, L=X.foes.map(q=>{ const p=foeSpot(q.f), r=foeBox(q.f); return {q,w:r.w/p.s,h:r.h/p.s}; }), W=L.reduce((s,o)=>s+o.w,0), z=Math.min(w/(W+0.01),h/Math.max(...L.map(o=>o.h)),WIDE?1.25:0.8); let x=cx-W*z/2;
  L.forEach(({q,w:fw,h:fh},i)=>{ const hit=q.hit>0?q.hit/300:0, px0=x+fw*z/2, y=foot-(L.length>2&&i%2&&WIDE?16:0); x+=fw*z; q.at=[px0,y,fh*z]; q.s=z; const X0=px0+Math.sin(hit*18)*7*hit, bob=Math.sin(G.t/420+i*2)*1.2;
    b.save(); b.globalAlpha=Math.min(1,a+hit*0.6); b.fillStyle='rgba(4,12,20,.3)'; b.beginPath(); b.ellipse(px0,y+2,fw*z*0.38,fw*z*0.08+2,0,0,TAU); b.fill(); drawEnemyArt(b,q.f.sp,X0,y+bob*0,z,{kind:'stance',t:G.t+q.f.slot*700});
    if(hit>0.05){ b.globalCompositeOperation='lighter'; b.globalAlpha=hit*0.75; drawEnemyArt(b,q.f.sp,X0,y,z,{kind:'stance',t:G.t+q.f.slot*700}); } b.restore();
    const bw=clamp(fw*z*0.6,34,90), v=q.f.hp-q.took; q.v=q.v==null?q.f.hp:q.v+(v-q.v)*0.22; b.save(); b.globalAlpha=Math.max(a,0.75); b.fillStyle='rgba(8,12,34,.72)'; b.beginPath(); b.roundRect(px0-bw/2-1.5,y+7.5,bw+3,8,4); b.fill(); gauge(px0-bw/2,y+9,bw,5,q.v,q.f.maxhp,q.f.boss?'#e8a03a':'#e8604a',q.f.boss?'#ffe0a0':'#ffb09a'); b.restore(); }); }
/* behind the lanes' lights and notes (drawRhythm, right after the back) */
function rxBack(T0,T1){
  const X=R_.rx; if(!X||X.lesson) return; const fx=rxLooks();
  if(X.foes&&(!WIDE||sideX()<90)) rxSlow('foes',22,T0+84,LW-44,106,64,X.foes.some(q=>q.hit>0),()=>rxFoes(LW/2,T0+172,290,66,0.62));
  if(!X.quiet&&(!R_.battle||!R_.battle.bg)&&fx&&flowerImg()) rxSlow('flowers',FX0(),T1-84,SCR_W,84,48,X.push>0,()=>rxFlowers(T1));
  if(!WIDE&&!R_.plot&&X.friends.length&&T1-HITLINE>150){ const n=X.friends.length, y=T1-26; X.friends.forEach((f,i)=>rxFriend(f,LW/2+(i-(n-1)/2)*Math.min(74,260/n),y,0.78*friendZ(f.id),i>=n/2)); }
  if(X.burst>0&&fx){ const k=X.burst/700; glowAt(LW/2,HITLINE,60+(1-k)*230,'#ffa85a',k*0.55); glowAt(LW/2,HITLINE-60,150+(1-k)*160,'#ffd0b0',k*0.32); }
  if(R_.time<X.dbl){ const k=(X.dbl-R_.time)/X.dblLen; glowAt(LW/2,HITLINE,170,'#ffb060',Math.min(1,k*4)*(0.24+0.06*Math.sin(G.t/120))); }
  X.notes.forEach(p=>{ const k=p.t/p.life; b.globalAlpha=(k<0.15?k/0.15:1-(k-0.15)/0.85)*0.8; ultNote(b,p.x+Math.sin(k*7+p.i)*9,p.y,p.s,ULT_COLS[p.i],Math.sin(k*5+p.i)*0.3,p.two); }); b.globalAlpha=1; }
const noteY=t=>HITLINE-((t-R_.time)/FALL)*HITLINE;
/* under the notes: a golden phrase's thread and halos, a double's bar, a trill's shaking ribbon */
function rxUnder(T0,ahead){
  const X=R_.rx; if(!X) return;
  X.gold.forEach(g=>{ if(g.done||g.fade<=0||g.notes[0].t-R_.time>ahead) return; const L=g.notes.filter(n=>!n.done&&n.t-R_.time<ahead); if(!L.length) return; const tw=0.8+0.2*Math.sin(G.t/170);
    const pt=[]; L.forEach(n=>{ if(n.type==='hold'){ const from=Math.max(0,R_.time-n.t); pt.push([laneCx(ribbonLane(n,from)),noteY(n.t+from)],[laneCx(n.endLane),noteY(noteEnd(n))]); } else pt.push([n.type==='trill'?(laneCx(n.lane)+laneCx(n.lane2))/2:laneCx(n.lane),noteY(n.t)]); });
    b.save(); b.beginPath(); b.rect(0,T0,LW,LH+400); b.clip(); b.lineCap='round'; b.lineJoin='round'; for(const [w,c,a] of [[7,'#ffb830',0.2],[2.2,'#ffe9a0',0.75]]){ b.globalAlpha=a*g.fade*tw; b.strokeStyle=c; b.lineWidth=w; b.beginPath(); pt.forEach(([x,y],i)=>i?b.lineTo(x,y):b.moveTo(x,y)); b.stroke(); } b.restore();
    L.forEach(n=>{ if(n.type==='trill') return; const y=noteY(n.t); if(y>T0-20&&y<HITLINE+30&&R_.time<n.t+170) glowAt(laneCx(n.lane),y,n.type==='hold'?34:31,'#ffc93a',0.85*g.fade*tw); }); });
  if(X.kind!=='virtuoso') return;
  for(const n of R_.chart.notes){ if(n.t-R_.time>ahead) break; if(n.done) continue;
    if(n.pair&&!n.pair.done){ const y=noteY(n.t), x0=laneCx(n.lane), x1=laneCx(n.pair.lane); if(y>T0-20){ b.save(); b.lineCap='round'; for(const [w,c] of [[10,'rgba(20,14,34,.75)'],[6.4,'#f4ead0'],[2.4,'#ffffff']]){ b.lineWidth=w; b.strokeStyle=c; b.beginPath(); b.moveTo(x0,y); b.lineTo(x1,y); b.stroke(); } b.restore(); } } } }
/* a trill, in the notes' place (drawRhythm) */
const LANE_HEX=['#66d63c','#f4b923','#f0559f','#3fb8ee'];
function drawTrill(n,art,T0){
  if(n.lit>0) n.lit-=16; const a=Math.min(n.lane,n.lane2), xa=laneCx(a), xz=laneCx(a+1), now=Math.max(0,R_.time-n.t), top=Math.min(n.dur,R_.time-n.t+(HITLINE-T0+40)/HITLINE*FALL), step=105, act=R_.time>=n.t, on=act&&n.lit>-160;
  if(top>now){ const pt=[]; for(let ms=Math.floor(now/step)*step;ms<=top+step;ms+=step){ const m=clamp(ms,now,top), i=Math.round(ms/step); pt.push([(i%2?(n.lane===a?xz:xa):(n.lane===a?xa:xz)),noteY(n.t+m)]); }
    b.save(); b.beginPath(); b.rect(0,T0,LW,HITLINE-T0+20); b.clip(); b.fillStyle='rgba(255,214,240,.13)'; const y1=noteY(n.t+top), y0=noteY(n.t+now); b.beginPath(); b.roundRect(xa-16,y1,xz-xa+32,y0-y1,14); b.fill(); b.lineCap=b.lineJoin='round';
    const g=b.createLinearGradient(xa,0,xz,0); g.addColorStop(0,holdColour(a,0)); g.addColorStop(1,holdColour(a+1,0)); for(const [w,c] of [[13,'rgba(20,14,34,.7)'],[9,g],[3,on||!act?'#ffffff':'rgba(255,255,255,.4)']]){ b.lineWidth=w; b.strokeStyle=c; b.beginPath(); pt.forEach(([x,y],i)=>i?b.lineTo(x,y):b.moveTo(x,y)); b.stroke(); } b.restore(); }
  const y=act?HITLINE:noteY(n.t); if(y<T0-20||!art.gems) return; [[n.lane,1],[n.lane2,0.8]].forEach(([l,s])=>{ const lit=act&&n.last===l&&n.lit>0; if(lit) glowAt(laneCx(l),y,34,LANE_HEX[l],0.9); drawGem(art.gems,l,laneCx(l),y,(act?30:32)*s*(lit?1.25:1)); }); }
/* over the notes: a gold ring and a twinkle on a golden one, the breath's silver at the end of its long note, a rally's notes flying */
function rxOver(T0,ahead){
  const X=R_.rx; if(!X) return;
  for(const n of R_.chart.notes){ if(n.t-R_.time>ahead) break; if(n.done) continue; const g=n.gold;
    if(g&&g.fade>0&&!g.done&&n.type!=='trill'&&R_.time<n.t){ const y=noteY(n.t), x=laneCx(n.lane), r=n.type==='hold'?19.5:16.5; if(y>T0-20){ b.globalAlpha=g.fade; b.strokeStyle='#7a4a08'; b.lineWidth=4.2; b.beginPath(); b.arc(x,y,r,0,TAU); b.stroke(); b.strokeStyle='#ffd84a'; b.lineWidth=2.6; b.stroke(); const s=0.5+0.5*Math.sin(G.t/150+n.t); blitPic(starPic(1),x+r*0.72,y-r*0.72,0.55+0.3*s,g.fade); } }
    if(n.breath){ const y=Math.min(HITLINE,noteY(noteEnd(n))); if(y>T0-20) blitPic(silverPic(),laneCx(n.endLane),y,1+0.05*Math.sin(G.t/140)); } }
  X.shots.forEach(p=>{ if(p.t<0||!p.q.at) return; const k=p.t/p.life, e=k*k, x=p.x0+(p.q.at[0]-p.x0)*e, y=HITLINE+(p.q.at[1]-p.q.at[2]*0.5-HITLINE)*k-Math.sin(k*Math.PI)*(WIDE?70:26); glowAt(x,y,16,'#ffd860',0.9); ultNote(b,x,y+5,15,'#fff3c0',k*2,false); }); }
/* the header: a star for each golden phrase, and how long the double notes last */
function rxHeader(T0){
  const X=R_.rx; if(!X||!X.gold.length||R_.done) return; const n=X.gold.length, cx=(122+CANCEL.x)/2, y=CANCEL.y+T0+13, w=21;
  X.gold.forEach((g,i)=>blitPic(starPic(g.done?1:g.lost?2:0),cx+(i-(n-1)/2)*w,y-(R_.time<X.dbl?3:0),1+(g.done&&X.burst>0&&i===X.gold.filter(q=>q.done).length-1?X.burst/700*0.7:0)));
  if(R_.time<X.dbl&&!(R_.battle&&R_.battle.noScore)){ const k=(X.dbl-R_.time)/X.dblLen; b.fillStyle='rgba(8,12,34,.75)'; b.beginPath(); b.roundRect(cx-41,y+9,82,6,3); b.fill(); b.fillStyle='#ffd84a'; b.beginPath(); b.roundRect(cx-40,y+10,Math.max(3,80*k),4,2); b.fill(); } }
/* the words, after the blit */
function rxText(T0){
  const X=R_.rx; if(!X||R_.done) return;
  if(X.kind!=='normal'&&!X.lesson){ const nm=R_.battle?R_.battle.name:"Growing "+SPECIES[R_.plot.sp].name, w=TW(nm,26); if(w<205) T(CHARTS[X.kind].name,15+w,T0+18,17,X.kind==='gentle'?'#b8f0a0':'#ffb0d8'); }
  if(R_.time<X.dbl&&!(R_.battle&&R_.battle.noScore)) TO("x2",(122+CANCEL.x)/2+58,CANCEL.y+T0+20,20,'#ffe08a','center',true,2);
  if(X.word>0){ const t=1300-X.word, a=Math.min(1,t/90,X.word/350), z=t<160?1.5-0.5*t/160:1; m.globalAlpha=a; TO("Flourish!",LW/2,HITLINE+(X.hitNow?74:84)-t/60,Math.round(54*z),'#ffe89a','center',true,3); if(X.hitNow) TO("Bonus hit: "+X.hitNow.toLocaleString(),LW/2,HITLINE+97-t/60,30,'#ffd24a','center',true,2); m.globalAlpha=1; }
  X.say.forEach(s=>{ if(s.f.x==null) return; const a=Math.min(1,s.t/150,(1500-s.t)/300); m.globalAlpha=a; const F=WIDE?30:25, w=TW(s.txt,F,true)/2, x=WIDE?clamp(X.foes?-sideX()/2:LW+sideX()/2,FX0()+w+4,FX1()-w-4):clamp(s.f.x,w+6,LW-w-6); TO(s.txt,x,(WIDE?HITLINE-(X.foes?118:74):s.f.y-86*s.f.z)-s.t/90,F,'#fff0b8','center',true,2); m.globalAlpha=1; });
  X.nums.forEach(p=>{ if(!p.q.at) return; m.globalAlpha=Math.min(1,(1000-p.t)/300); TO(p.txt,p.q.at[0],Math.max(T0+114,p.q.at[1]-p.q.at[2]-6-p.t/40+(WIDE?0:14)),WIDE?28:27,'#ffd24a','center',true,2); m.globalAlpha=1; });
  if(X.kind==='virtuoso') for(const n of R_.chart.notes){ if(n.t-R_.time>900) break; if(n.done) continue;
    if(n.type==='trill'){ TO("shake!",(laneCx(n.lane)+laneCx(n.lane2))/2,Math.min(HITLINE+38,noteY(n.t)+34),19,'#ffd0f0','center',true,2); }
    else if(n.breath&&R_.time>n.t&&noteEnd(n)-R_.time<700) TO("let go",laneCx(n.endLane),HITLINE+38,19,R_.time>=noteEnd(n)-60?'#ffffff':'#c8d4ea','center',true,2); } }

/* ---------- scores, kept apart ---------- */
/* a song's best, by what it's worth: Normal's (G.lore.songs), Gentle's or Virtuoso's (G.lore.songs2), and which it was */
function songTop(key){ let top=null, w=-1; const L=G.lore||{}; for(const k of CHART_ORDER){ const o=(k==='normal'?L.songs:L.songs2&&L.songs2[k]||null), q=o&&o[key]; if(q&&q.acc*CHARTS[k].mul>w+1e-9){ w=q.acc*CHARTS[k].mul; top=k==='normal'?q:{...q,chart:k}; } } return top||undefined; }
const chartWord=o=>o&&o.chart?CHARTS[o.chart].name:"";
const chartStore=id=>{ const L=G.lore, k=RX_LAST; if(k==='normal') return L.songs||(L.songs={}); const S=L.songs2||(L.songs2={}); return S[k]||(S[k]={}); };
/* (how many songs are at p or better, on Normal or Virtuoso: the Heartwood's goals) */
const songsOver=p=>{ const L=G.lore||{}, V=(L.songs2&&L.songs2.virtuoso)||{}, N=L.songs||{}; return Object.keys({...N,...V}).filter(k=>Math.max(N[k]?N[k].best||N[k].acc||0:0,V[k]?V[k].acc:0)>=p).length; };

/* ---------- Settings, and the music stand's row ---------- */
SETTINGS.splice(SETTINGS.findIndex(s=>s.id==='lag'),0,{id:'chart',name:"Song arrangement",opts:CHART_ORDER,label:v=>CHARTS[v].name,about:v=>CHARTS[v].about,get:()=>CHART,set:v=>setChart(v)});
const nextChart=d=>setChart(CHART_ORDER[(CHART_ORDER.indexOf(CHART)+d+CHART_ORDER.length)%CHART_ORDER.length]);

/* ---------- trying it out ---------- */
const RX_AUTO={perfect:{sd:0,miss:0},good:{sd:38,miss:0.03},sloppy:{sd:80,miss:0.13}};
function rhythmTest(name,o){
  o=o||{}; const key=[name,'practice_'+name,String(name).toLowerCase()].find(k=>SONG_DATA[k]); if(!key) return Object.keys(SONG_DATA); if(R_) cancelRhythm(); if(calib) calib=null;
  startRhythm(null,{practice:true,free:true,test:true,notes:0,name:songTitle(key),mp:0,song:key,chartKind:CHARTS[o.chart]?o.chart:null,bg:o.bg,cb:acc=>{ G.scene='world'; say(songTitle(key)+": "+Math.round(acc*100)+"%"); }});
  const go=()=>{ if(!R_||!R_.rx){ setTimeout(go,100); return; } if(o.auto) R_.rx.auto={...(RX_AUTO[o.auto]||RX_AUTO.perfect),up:[]};
    if(o.from&&R_.play){ stopStemPlayback(); R_.chart.notes.forEach(n=>{ if(noteEnd(n)<o.from+300) n.done=true; }); const c=R_.chart, k=c.offset; c.offset=k+o.from/1000; const P=startStemPlayback(c,300); c.offset=k; P.t0-=o.from/1000/P.rate; R_.play=P; R_.time=o.from; clockReset(); } }; go(); return key; }
/* plays by itself, about as well as asked */
function rxAuto(A){
  const t=R_.time; A.up=A.up.filter(u=>{ if(t<u[1]) return true; laneUp(u[0]); return false; });
  for(const n of R_.chart.notes){ if(n.t-t>300) break; if(n.done) continue; if(n._at==null){ n._at=n.t+(Math.random()+Math.random()+Math.random()-1.5)*2*A.sd; n._no=Math.random()<A.miss; } if(n._no||t<n._at) continue;
    if(n.type==='trill'){ if(t<n.t+n.dur-60&&t>=(n._n||0)){ n._n=t+110; const l=n.last===n.lane?n.lane2:n.lane; laneUp(l===n.lane?n.lane2:n.lane); laneDown(l); A.up.push([l,n.t+n.dur-40]); } continue; }
    if(!n._go){ n._go=1; laneDown(n.lane); if(n.type==='tap'){ A.up.push([n.lane,t+60]); } else n._l=n.lane; continue; }
    if(n.type==='hold'&&n._l!=null){ if(t>=n.t+n.dur-(n.breath?0:-20)){ laneUp(n._l); n._l=null; continue; } const l=clamp(Math.round(slideAt(n,t-n.t)),0,3); if(l!==n._l){ R_.press[n._l]=0; n._l=l; } R_.press[l]=1; } } }
