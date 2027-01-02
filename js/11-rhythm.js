/* ================================================================
   RHYTHM  (melodic charts)
   ================================================================ */
const LANES=4, LANE_W=78, LANE_X0=24, HITLINE=369, FALL=1500;
const PENTA=[0,2,4,7,9,12,14,16,19,21];
/* degree index into PENTA, beats */
const PHRASES=[
  [[0,1],[2,1],[4,2],[3,1],[2,1],[0,2],[2,1],[4,1],[5,2],[4,1],[2,1],[0,2]],
  [[4,1],[3,1],[2,1],[3,1],[4,2],[5,1],[4,1],[2,2],[0,1],[2,1],[4,2]],
  [[0,2],[1,1],[2,1],[4,2],[2,1],[1,1],[0,1],[2,1],[3,2],[2,1],[0,3]],
  [[5,1],[4,1],[3,2],[2,1],[3,1],[4,2],[2,1],[0,1],[2,2],[4,1],[5,3]],
];
let R_=null;
/* Charts are transcribed straight out of the Grow Little Croppies recordings:
   real onsets, real pitches. Lane follows pitch, so the melody rises and falls
   across the screen and each hit sounds the note that was actually played. */
function makeChart(count,seed,bpm){
  let s=Math.abs(seed|0)||7;
  const rr=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x7fffffff; };
  const ph=CROP_PHRASES[Math.floor(rr()*CROP_PHRASES.length)];
  const lo=Math.min(...ph.map(n=>n.s)), hi=Math.max(...ph.map(n=>n.s));
  const span=Math.max(1,hi-lo);
  /* stretch out anything played faster than the touch screen can follow */
  const iois=[]; for(let i=1;i<ph.length;i++) iois.push(ph[i].t-ph[i-1].t);
  iois.sort((a,z)=>a-z);
  const med=iois.length?iois[iois.length>>1]:400;
  const stretch=clamp(300/Math.max(60,med),1,2.4);
  const laneOf=n=>clamp(Math.round((n.s-lo)/span*(LANES-1)),0,LANES-1);
  const notes=[]; let base=1500, k=0, last=1500;
  while(notes.length<count){
    const n=ph[k], nx=ph[(k+1)%ph.length];
    const t=base+(n.t-ph[0].t)*stretch;
    const dur=n.d*stretch;
    const lane=laneOf(n);
    if(dur>=430&&notes.length<count-1){
      notes.push({t,lane,semi:n.s,type:'hold',dur:Math.min(1500,dur*0.8),
        endLane:laneOf(nx),done:false,score:0,reqLane:lane});
    } else {
      notes.push({t,lane,semi:n.s,type:'tap',done:false});
    }
    last=t+dur; k++;
    if(k>=ph.length){ k=0; base=last+420; }
  }
  const beat=Math.max(320,med*stretch*2);
  return {notes,end:last+1700,beat,bpm:60000/beat};
}
function scheduleAccomp(chart,t0){
  if(!AC) return;
  const barMs=chart.beat*4;
  const bars=Math.ceil(chart.end/barMs);
  for(let i=0;i<bars;i++){
    const chord=THEME.prog[i%4], t=t0+(1.5+i*barMs/1000)-1.5+ (i*barMs)/1000;
    const tt=t0+(i*barMs)/1000;
    pad(chord.map(n=>n-12),tt,barMs/1000*0.95,0.75,musicGain);
    pluck(chord[0]-24,tt,0.9,0.8,musicGain);
    pluck(chord[0]-24,tt+(barMs/2)/1000,0.7,0.6,musicGain);
    pluck(chord[1],tt+(barMs/4)/1000,0.5,0.3,musicGain);
    pluck(chord[2],tt+(barMs*3/4)/1000,0.5,0.3,musicGain);
  }
}
/* A song with its own recordings: all of its flute notes, on the lanes worked out when
   it was built, starting a moment before the first note. */
/* A held note slides along its path: [ms into the note, lane] points with straight lines
   between them (without one, from its lane to its end lane). slideAt gives the lane, as
   a fraction, that many ms in. */
const holdPath=n=>n.path||(n.path=[[0,n.lane],[n.dur,n.endLane]]);
function slideAt(n,ms){ const P=holdPath(n);
  if(ms<=P[0][0]) return P[0][1];
  for(let i=1;i<P.length;i++) if(ms<=P[i][0]){ const [a,la]=P[i-1],[z,lz]=P[i];
    return z>a?la+(lz-la)*(ms-a)/(z-a):lz; }
  return P[P.length-1][1]; }
/* How long a song's held note lasts in the game (ms), or 0 if it's a tap: it lets go a
   moment (160 ms) before a note comes in the lane its slide is in by then, so there's
   time to press that lane again, and must still be 300 ms long. A slide that leads from
   another lane into the next note's lane runs right up to it, as it always has. (The
   song editor, tools/song-editor.html, works this out the same way to warn about it.) */
function songHoldDur(N,i){
  const n=N[i]; if(n.d<0.42) return 0;
  const endLane=n.e!=null?n.e:i<N.length-1?N[i+1].l:n.l;
  const P=[[0,n.l]].concat((n.b||[]).filter(q=>q[0]<n.d),[[n.d,endLane]]);
  const laneAt=s=>{ for(let j=1;j<P.length;j++) if(s<=P[j][0]){ const [a,la]=P[j-1],[z,lz]=P[j];
    return Math.round(z>a?la+(lz-la)*(s-a)/(z-a):lz); } return endLane; };
  let dur=n.d*1000;
  for(let j=i+1;j<N.length&&N[j].t<n.t+n.d+0.16;j++){
    if(j===i+1&&N[j].l===endLane&&endLane!==n.l) continue;      /* the note it slides into */
    if(laneAt(Math.min(N[j].t-n.t,n.d))===N[j].l) dur=Math.min(dur,(N[j].t-n.t)*1000-160); }
  return dur>=300?dur:0;
}
function songChart(D){
  const off=Math.max(0,D.n[0].t-2.2);
  const notes=D.n.map((n,i)=>{
    const aStart=n.t, aEnd=n.t+n.d, t=(aStart-off)*1000, nx=D.n[Math.min(D.n.length-1,i+1)];
    const dur=songHoldDur(D.n,i);
    if(dur){
      /* its slide: from its lane, through any bends set in the song editor, to its end lane
         (the next note's lane unless the editor says otherwise; the last note stays in its own) */
      const endLane=n.e!=null?n.e:i<D.n.length-1?nx.l:n.l;
      const path=[[0,n.l]].concat((n.b||[]).filter(q=>q[0]*1000<dur-20).map(q=>[q[0]*1000,q[1]]),[[dur,endLane]]);
      return {t,lane:n.l,semi:n.s,type:'hold',dur,endLane,path,done:false,score:0,reqLane:n.l,aStart,aEnd}; }
    return {t,lane:n.l,semi:n.s,type:'tap',done:false,aStart,aEnd};
  });
  /* the count-in keeps the song's own beat (doubled or halved into a comfortable pace) */
  let beat=60000/(D.bpm||100); while(beat<450) beat*=2; while(beat>750) beat/=2;
  return {notes,end:(D.len-off)*1000+600,offset:off,stem:true,beat,bpm:60000/beat};
}
/* which song a rhythm game plays: the crop's, the battle song's, or the practice piece */
const BATTLE_SONG={sprout:'sprout',lull:'lullaby',waltz:'waltz',req:'requiem',thorn:'nocturne',hymn:'hymn'};
const songKey=(plot,bc)=>bc?bc.song:plot&&plot.sp;
/* steady hands (Doc's propranolol, 26-items.js): songs a tenth slower, notes and all, and the score counts just the same */
const STEADY_RATE=0.9, songRate=()=>G.steadyMin>0?STEADY_RATE:1;
function startStemPlayback(chart,leadMs){
  const SB=chart.bufs;                     /* the song's own recordings */
  musicLevels();                           /* (the field's music level, or a fight's: a Pep Rally) */
  const rate=songRate(), t0=AC.currentTime+leadMs/1000/rate;     /* song time 0 lands after the count-in (rate: slower on steady hands) */
  const bs=AC.createBufferSource(); bs.buffer=SB.backing;
  const bg=AC.createGain(); bg.gain.value=0.8;
  bs.connect(bg); bg.connect(songGain);
  const fs=AC.createBufferSource(); fs.buffer=SB.flute;
  const fg=AC.createGain(); fg.gain.value=1;
  fs.connect(fg); fg.connect(songGain);
  bs.playbackRate.value=fs.playbackRate.value=rate;
  bs.start(t0,chart.offset); fs.start(t0,chart.offset);
  return {t0,bs,fs,fg,bg,rate};
}
function stopStemPlayback(){
  if(!R_||!R_.play) return;
  try{ R_.play.bs.stop(); R_.play.fs.stop(); }catch(e){}
  R_.play=null;
}
/* The flute plays along by default, and a missed note (or a hold let go) is muted until
   it's over. (Opening the flute up on a hit instead clipped the start of every note: a
   phone plays sound a little after the clock says, so a hit in time with what you hear
   comes after the note has begun.) */
function fluteMute(n){
  if(!R_||!R_.play||!AC) return;
  const g=R_.play.fg, now=AC.currentTime, e=R_.play.t0+(n.aEnd-R_.chart.offset)/(R_.play.rate||1);
  if(e<=now+0.02) return;                  /* already over */
  g.gain.cancelScheduledValues(now); g.gain.setValueAtTime(g.gain.value,now);
  g.gain.linearRampToValueAtTime(0.0001,now+0.04);
  g.gain.setValueAtTime(0.0001,e); g.gain.linearRampToValueAtTime(1,e+0.02);
}
/* back on straight away (a hold taken up again) */
function fluteOn(){
  if(!R_||!R_.play||!AC) return;
  const g=R_.play.fg, now=AC.currentTime;
  g.gain.cancelScheduledValues(now); g.gain.setValueAtTime(g.gain.value,now);
  g.gain.linearRampToValueAtTime(1,now+0.02);
}
/* A song's notes come from its own flute recording (SONG_DATA). If its recordings are
   still loading, wait a moment for them; if they can't load, the same notes play on a
   drawn flute over a drawn accompaniment instead. A song not recorded yet gets notes
   from the Grow Little Croppies phrases (makeChart), on the drawn flute. */
const STEM_WAIT=5000;
/* just a stretch of a song (bc.section: [from, to] in seconds; a Pep Rally) */
function songSection(D,sec){
  const [a,z]=sec; return {...D,n:D.n.filter(n=>n.t>=a-0.01&&n.t<z-0.05),len:z};
}
function startRhythm(plot,bc,waited){
  initAudio();
  /* (a crop's song still loading while she's gone off, opened something, or lost the crop: it isn't begun) */
  if(waited&&plot&&!bc&&(G.scene!=='world'||G.indoors||!SPECIES[plot.sp]||Math.hypot(G.player.x-plot.x,G.player.y-plot.y)>90)) return;
  let D=songData(songKey(plot,bc)); const SB=D&&loadSong(songKey(plot,bc));
  if(D&&bc&&bc.section) D=songSection(D,bc.section);
  if(D&&SB&&!SB.ready&&!SB.failed&&(waited||0)<STEM_WAIT){
    if(!waited&&!bc) say("Tuning the flute...");
    setTimeout(()=>startRhythm(plot,bc,(waited||0)+150),150); return;
  }
  const count=bc?bc.notes:SPECIES[plot.sp].notes;
  const bpm=bc?112:96+G.gardenLv*2;
  const seed=(plot?plot.x*7+plot.y*13:917)+count*31;
  const chart=rxChart(bc&&bc.chart?bc.chart():D?songChart(D):makeChart(bc&&bc.practice?64:count,seed,bc&&bc.practice?100:bpm),D,bc,songKey(plot,bc));      /* (Gentle, Normal or Virtuoso: 96-rhythm-extras.js) */
  if(D){ if(SB&&SB.ready) chart.bufs=SB; else chart.stem=false; }    /* hits play a drawn flute instead */
  /* Count-in: "3, 2, 1, Go!" one beat each, ending just before the first note
     starts to fall, so there is time to get your fingers on H J K L. */
  const first=chart.notes.length?chart.notes[0].t:0;
  const beat=clamp(chart.beat||600,450,750);
  const goEnd=first-FALL-250, countStart=goEnd-COUNT_BEATS*beat;
  const lead=Math.max(700,-countStart);     /* ms before song time 0 */
  clockReset();
  R_={plot,battle:bc||null,chart,mpSpent:bc?bc.mp:0,play:null,
    time:-lead,count:{start:countStart,beat,last:-1},
    perfect:0,good:0,miss:0,combo:0,maxcombo:0,
    press:[0,0,0,0],flash:[0,0,0,0],pop:[],fx:[],done:false,shine:0,frogT:0};
  rxStart(songKey(plot,bc));                /* (golden phrases, the friends, the flowers: 96-rhythm-extras.js) */
  G.scene='rhythm'; initAudio();
  setMusic(null);
  if(chart.stem&&AC) R_.play=startStemPlayback(chart,lead);
  else if(AC&&!chart.quiet) scheduleAccomp(chart,AC.currentTime+lead/1000);
}
/* ---------- how to play (the user, Dec 20) ----------
   A short lesson, before the opening's song if she'd like one: each kind of note in turn, her own flute and no music, what to do
   written over it (LESSON: from when, ms, and the words: on a touch screen, and by keys or a controller). Then done(). */
const LESSON=[[-9e9,"Notes fall toward the flute. Tap a lane just as its note reaches it.","Notes fall toward the flute. Press a lane's key just as its note reaches it."],
  [6100,"Good! The closer, the better. Now a long one: hold it till it ends.","Good! The closer, the better. Now a long one: hold it till it ends."],
  [10600,"This one bends. Slide your finger along with it.","This one bends. Go with it, from lane to lane."],
  [15200,"A missed note only costs a few points. The song goes on. That's all there is to it!","A missed note only costs a few points. The song goes on. That's all there is to it!"]];
function lessonChart(){
  const tap=(t,lane,semi)=>({t,lane,semi,type:'tap',done:false}), hold=(t,lane,end,dur,semi,path)=>({t,lane,semi,type:'hold',dur,endLane:end,path:path||[[0,lane],[dur,end]],done:false,score:0,reqLane:lane});
  return {quiet:true,beat:600,bpm:100,end:18200,notes:[tap(2600,0,0),tap(3200,1,4),tap(3800,2,7),tap(4400,3,12),tap(5000,2,7),tap(5600,1,4),
    hold(8000,1,1,1700,7),hold(12400,0,3,2200,9,[[0,0],[700,1],[1450,2],[2200,3]]),tap(16000,3,12),tap(16500,2,9),tap(17000,0,0)]};
}
function playLesson(done){
  startRhythm(null,{practice:true,free:true,lesson:true,notes:0,name:"How to play",mp:0,song:null,chart:lessonChart,bg:()=>placeImg('graveyard'),stop:()=>{ G.scene='world'; done(); },cb:()=>{ G.scene='world'; done(); }}); }
const COUNT_BEATS=4, COUNT_WORDS=['3','2','1','Go!'];
/* which count word is showing (-1 before the count, COUNT_BEATS once it is over) */
function countBeat(){
  /* (the count-in ticks play now, like the music: on the clock as it is, not as heard) */
  const c=R_.count, t=R_.time+(R_.play&&AC?RHYTHM_LAG*(R_.play.rate||1):0);
  return t<c.start?-1:Math.min(COUNT_BEATS,Math.floor((t-c.start)/c.beat));
}
/* a hit: a flash and a ring of light on the lane at the hit line, and sparks (gold for a
   perfect, blue for a good), like the battles' */
function hitBurst(lane,perfect){
  const x=LANE_X0+lane*LANE_W+LANE_W/2-1.5, y=HITLINE, col=perfect?'#ffd860':'#8ac8ff';
  glow({x,y,size:perfect?20:15,life:180,col:'#ffffff'});
  glow({x,y,ring:true,r0:5,r1:perfect?30:22,w:perfect?3.5:2.5,life:340,col});
  for(let i=0;i<(perfect?10:6);i++){ const a=-Math.PI*rnd(0.05,0.95), sp=rnd(0.08,0.22);
    glow({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,drag:0.06,g:0.0004,size:rnd(2.4,3.8),life:rnd(320,520),col,streak:true}); }
}
function spawnFx(lane,kind){
  R_.fx.push({x:LANE_X0+lane*LANE_W+LANE_W/2+rnd(-14,14),y:HITLINE-9,
    vy:rnd(-0.082,-0.045),vx:rnd(-0.018,0.018),t:900,kind});
}
function laneDown(lane){
  if(!R_)return;
  R_.press[lane]=1; R_.flash[lane]=200;
  /* (the moment of the press itself, not the last frame's nor when the game got to it: a busy phone hands a touch over late) */
  const ev=window.event, late=ev&&ev.isTrusted&&ev.timeStamp>0?clamp(performance.now()-ev.timeStamp,0,80):0;
  let best=null,bd=1e9; const now=(R_.play&&AC?songNow():R_.time)-late*songRate(), WN=R_.rx.win; if(rxPress(lane,now)) return;
  for(const n of R_.chart.notes){ if(n.t-now>1000) break; if(n.done||n.lane!==lane||n.type==='trill')continue;
    const d=Math.abs(n.t-now); if(d<bd){bd=d;best=n;} }
  if(best&&bd<WN.good){
    if(best.type==='tap'){
      best.done=true; const perfect=bd<WN.perfect;
      if(perfect){ R_.perfect++; R_.shine=180; spawnFx(lane,'note'); spawnFx(lane,'note'); }
      else R_.good++;
      R_.combo++; R_.maxcombo=Math.max(R_.maxcombo,R_.combo); hitBurst(lane,perfect);
      R_.pop.push({t:650,txt:perfect?'PERFECT':'GOOD',x:LANE_X0+lane*LANE_W+LANE_W/2,
        c:perfect?'#ffe08a':'#a8e0ff'});
      if(!R_.chart.stem&&AC) flute(best.semi,AC.currentTime,.5,.85);   /* (the recorded flute is already playing) */
      rxJudged(best,perfect?2:1);
    } else if(!R_.chart.stem&&AC) flute(best.semi,AC.currentTime,Math.min(2.4,best.dur/1000),.7);
  } else if(bd>400&&countBeat()>=COUNT_BEATS) blip(150,0.05,0.1);   /* free practice during the count-in */
}
function laneUp(l){ if(R_) R_.press[l]=0; }
const CANCEL={x:LW-88,y:52,w:58,h:26};
function cancelRhythm(){
  if(!R_) return;
  stopStemPlayback();
  const bc=R_.battle;
  musicLevels();
  if(bc&&bc.stop){ R_=null; bc.stop(); return; }                /* (Sunshine's Song: 48-opening.js) */
  if(bc&&bc.practice){ R_=null; G.scene='world'; setMusic(areaMusic()); say(bc.free||bc.test?"You put the flute down.":"You put the flute down. (Play for EXP again any time today.)"); return; }
  R_=null;
  if(bc&&bc.pep){                           /* a Pep Rally stopped: the meter stays full, and the round goes on */
    G.pep=PEP_MAX; G.scene='battle'; setMusic(fightMusic(),true);
    if(B){ B.log="Kaitlyn saves the rally for later."; setTimeout(nextActor,600); }
    return; }
  if(bc){                                   /* give the Music Points back */
    G.player.mp=Math.min(maxMp(),G.player.mp+(bc.mp||0));
    G.scene='battle'; if(B){ B.turn='player'; B.log="Kaitlyn lowers the flute."; }
    setMusic(fightMusic(),true);
  } else {
    G.scene='world'; setMusic(areaMusic()); say("Song cancelled.");
  }
}
function rhythmTouch(x,y,id){
  if(R_&&R_.done){ if(R_.stamped) finishRhythm(); return; }    /* (once the rating is stamped on) */
  const cy=CANCEL.y+BAND_TOP();            /* the Stop button rides at the top of the screen */
  if(x>CANCEL.x&&x<CANCEL.x+CANCEL.w&&y>cy&&y<cy+CANCEL.h){ cancelRhythm(); return; }
  if(y<165) return;
  const lane=clamp(Math.floor((x-LANE_X0)/LANE_W),0,LANES-1);
  touches[id].lane=lane; laneDown(lane);
}
function rhythmMove(x,y,id){
  if(!R_||!touches[id]||touches[id].lane===undefined)return;
  const lane=clamp(Math.floor((x-LANE_X0)/LANE_W),0,LANES-1), old=touches[id].lane;
  if(lane!==old){ R_.press[old]=0; R_.press[lane]=1; touches[id].lane=lane; R_.flash[lane]=160; }
}
function rhythmRelease(id){
  if(!R_||!touches[id]||touches[id].lane===undefined)return;
  R_.press[touches[id].lane]=0;
}
function rhythmKey(k){
  if(R_&&R_.done){ if(R_.stamped) finishRhythm(); return; }
  if(k==='escape'){ cancelRhythm(); return; }   /* H is a lane here, so only Esc stops */
  if(k in KEYLANE) laneDown(KEYLANE[k]);
}
function updateRhythm(dt){
  if(!R_)return;
  if(R_.play&&AC) R_.time=songNow();
  else R_.time+=dt*songRate();
  /* song test autoplay: press each note right on time (and hold the long ones) */
  if(songAuto&&R_.battle&&R_.battle.test&&!R_.done) for(const n of R_.chart.notes)
    if(!n.done&&!n.auto&&n.t<=R_.time){ n.auto=1; const L=n.lane; laneDown(L);
      if(n.type==='hold') n.autoL=L; else setTimeout(()=>laneUp(L),60); }   /* a hold's finger follows its slide, below */
  /* a soft woodblock tick on each count, a brighter one on "Go!" */
  const cb=countBeat();
  if(cb>=0&&cb<COUNT_BEATS&&cb!==R_.count.last){ R_.count.last=cb;
    blip(cb<COUNT_BEATS-1?880:1320,0.08,0.12,'sine'); }
  for(let i=0;i<LANES;i++) if(R_.flash[i]>0) R_.flash[i]-=dt;
  if(R_.shine>0) R_.shine-=dt;
  if(R_.frogT>0) R_.frogT-=dt;
  R_.pop.forEach(p=>p.t-=dt); R_.pop=R_.pop.filter(p=>p.t>0);
  R_.fx.forEach(f=>{f.t-=dt;f.y+=f.vy*dt;f.x+=f.vx*dt;}); R_.fx=R_.fx.filter(f=>f.t>0);
  for(const n of R_.chart.notes){
    if(n.t-R_.time>FALL) break; if(n.done)continue;
    if(n.type==='tap'){
      if(R_.time-n.t>R_.rx.win.good){ n.done=true; if(forgive(LANE_X0+n.lane*LANE_W+LANE_W/2)){ rxJudged(n,-1); continue; } rxJudged(n,0); R_.miss++; R_.combo=0; if(R_.chart.stem) fluteMute(n);
        R_.pop.push({t:520,txt:'MISS',x:LANE_X0+n.lane*LANE_W+LANE_W/2,c:'#ff8a8a'}); }
    } else if(n.type==='trill') rxTrill(n);
    else {
      if(R_.time>=n.t&&R_.time<=n.t+n.dur){
        const ms=R_.time-n.t, pos=slideAt(n,ms);
        n.reqLane=clamp(Math.round(pos),0,LANES-1);
        /* autoplay's finger follows the slide (pressing again each frame: a hold ending as
           this one starts lets go of the lane they share) */
        if(n.autoL!=null){ if(n.autoL!==n.reqLane){ R_.press[n.autoL]=0; n.autoL=n.reqLane; } R_.press[n.reqLane]=1; }
        /* held in the lane the slide is on, either lane while it's between two, or the lane
           it left a moment ago (so a trill up a lane and back has to be followed) */
        let ok=false;
        for(let l=0;l<LANES;l++) if(R_.press[l]&&(Math.abs(l-pos)<0.75||Math.abs(l-slideAt(n,ms-150))<0.5)) ok=true;
        /* on a controller, the thumb (L2, as a flute's thumb key: the user, Dec 19) bends a held note for her: pressed for this one
           (from a moment before it), with any lane held, it follows the slide wherever it goes */
        const thumb=R_.thumb&&R_.thumbAt>n.t-250&&R_.press.some(Boolean); if(thumb) ok=true;
        /* each bend (a trill's turn) has to be reached: its lane held within 150 ms of it */
        holdPath(n).forEach((q,j)=>{ if(j&&j<n.path.length-1&&Math.abs(ms-q[0])<=150&&(thumb||R_.press[q[1]])) (n.bent=n.bent||{})[j]=1; });
        n.holding=ok;
        if(ok){ n.score+=dt; if(Math.random()<dt/90) spawnFx(n.reqLane,'spark'); }
        /* not held (a moment's grace to get there): the flute goes quiet until it's held again */
        if(R_.chart.stem){
          if(!ok&&ms>170&&!n.muted){ n.muted=true; fluteMute(n); }
          else if(ok&&n.muted){ n.muted=false; fluteOn(); } }
      }
      if(R_.time>n.t+n.dur&&!rxWait(n)){                       /* (a breath: a moment to let go in) */
        n.done=true; if(n.autoL!=null){ R_.press[n.autoL]=0; n.autoL=null; }
        const ratio=n.score/n.dur, lx=LANE_X0+n.endLane*LANE_W+LANE_W/2;
        const bends=holdPath(n).length-2, missedBend=Object.keys(n.bent||{}).length<bends, br=breathOf(n);
        if(ratio>0.55&&!missedBend&&br){ rxJudged(n,2); R_.perfect++; R_.combo++; R_.maxcombo=Math.max(R_.maxcombo,R_.combo);
          R_.pop.push({t:700,txt:br>0?'BREATH!':'LEGATO!',x:lx,c:'#c8ffb0'});
          spawnFx(n.endLane,'note'); spawnFx(n.endLane,'note'); spawnFx(n.endLane,'note'); }
        else if(ratio>0.22){ rxJudged(n,1); R_.good++; R_.combo++; R_.pop.push({t:520,txt:'GOOD',x:lx,c:'#a8e0ff'}); }
        else if(forgive(lx)) rxJudged(n,-1); else { rxJudged(n,0); R_.miss++; R_.combo=0; R_.pop.push({t:520,txt:'MISS',x:lx,c:'#ff8a8a'}); }
      }
    }
  }
  rxTick(dt);
  if(R_.done&&!R_.stamped&&R_.time-R_.doneAt>=STAMP_MS){ R_.stamped=true; stampThump(); if(accRank(rhythmAcc())==='S'&&!(R_.battle&&R_.battle.ginger)) sfxAt('frogs_approve'); }
  if(!R_.done&&R_.time>R_.chart.end&&R_.battle&&(R_.battle.lesson||R_.battle.noScore)){ finishRhythm(); return; }      /* (a lesson isn't scored, nor the Christmas carols: 86-christmas.js) */
  if(!R_.done&&R_.time>R_.chart.end){ R_.done=true; R_.doneAt=R_.time;
    if(rhythmAcc()>0.93) R_.frogT=4000; }      /* (no made-up notes here any more: the frogs' own sound comes with the stamp. The user, Dec 28) */
}
/* the rating: blank for STAMP_MS after the song, then stamped on */
const STAMP_MS=1000, STAMP_IN=170;
function stampThump(){
  sfxAt('rank_stamp')>0||(()=>{ if(!AC) return; const t=AC.currentTime, o=AC.createOscillator(), g=AC.createGain();
    o.type='sine'; o.frequency.setValueAtTime(160,t); o.frequency.exponentialRampToValueAtTime(55,t+0.14);
    g.gain.setValueAtTime(0.45,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.2); o.connect(g); g.connect(fxOut()); o.start(t); o.stop(t+0.22);
    const nz=AC.createBufferSource(), f=AC.createBiquadFilter(), ng=AC.createGain(); nz.buffer=noiseBuf; f.type='lowpass'; f.frequency.value=900;
    ng.gain.setValueAtTime(0.25,t); ng.gain.exponentialRampToValueAtTime(0.001,t+0.08); nz.connect(f); f.connect(ng); ng.connect(fxOut()); nz.start(t); nz.stop(t+0.1); })();
}
const accRank=acc=>acc>0.93?'S':acc>0.8?'A':acc>0.62?'B':acc>0.4?'C':'D';
/* the Muramatsu lets one wrong note a song go: it counts neither way, and the run goes on */
function forgive(x){ if(R_.forgiven||!wears('kaitlyn','muramatsu')||R_.battle&&R_.battle.lesson) return false;
  R_.forgiven=true; R_.pop.push({t:900,txt:'FORGIVEN',x,c:'#ffe08a'}); return true; }
const rhythmAcc=()=>{ const tot=R_.perfect+R_.good+R_.miss+rxBonT()||1;      /* (after a flourish notes count double: 96-rhythm-extras.js) */
  return (R_.perfect+R_.good*0.55+rxBon())/tot; };
function finishRhythm(){
  stopStemPlayback();
  const acc=rhythmAcc();
  setMusic(fightMusic(),true);
  if(R_.battle){ const cb=R_.battle.cb, combo=R_.maxcombo; R_=null; cb(acc,combo); return; }
  const plot=R_.plot,S=SPECIES[plot.sp];
  plot.sungDay=G.day;
  const h=harmony(), mul=(gearOn('can')?1.25:1)*(yardOn('bath')?1.1:1)*(plot.raised?1.3:1)*wxGrowMul()*(1+hwPerk('grow'));   /* (Songday, sun) */
  const gain=Math.round((38+acc*72+R_.maxcombo*1.6)*h*mul*rxMul());
  const before=plot.stage;
  setGrowth(plot,plot.growth+gain);
  plot.health=Math.min(100,plot.health+Math.round(acc*15));
  const share=Math.round(gain*0.32); let spread=0;
  plots.forEach(q=>{ if(q!==plot&&active(q)&&q.sp&&q.stage<3){
    setGrowth(q,q.growth+share); spread++; } });
  addXp(Math.max(1,Math.round(cropXp(plot.sp)*(0.4+1.4*acc)))); addGardenXp(Math.round(4+acc*8));
  G.player.mp=Math.min(maxMp(),G.player.mp+1);
  let msg=starText(songStars(plot,acc))+"  +"+gain+" growth"+(plot.raised?" (raised +30%)":"");
  if(h>1.001) msg+=" · harmony x"+h.toFixed(2);
  if(spread) msg+=" · +"+share+" to "+spread+" more";
  R_=null; G.scene='world'; say(msg); autoSave();
  passTime(SONG_MINUTES);
}
const SONG_MINUTES=10;              /* singing to a plant takes this long (game minutes) */
function noteGlyph(c,x,y,col,a){
  c.globalAlpha=a; px(c,x+3,y,3,11,col); px(c,x,y+9,5,5,col); px(c,x+6,y-2,3,5,col); c.globalAlpha=1;
}
/* at the foot of each lane, when she's singing to a plant: the crop in a patch of soil
   (the garden's), growing with the combo (its sprout, young and mature pictures, or a
   drawn sprout). Nothing there for other songs. */
function rhythmPlant(c,x,base,grow,pulse){
  const sp=R_&&R_.plot&&R_.plot.sp;
  if(!sp) return;
  const h=9+Math.round(grow*26)+(pulse?2:0);
  drawSoil(c,x,base+3);
  if(cropsReady()){
    const key=grow<0.34?'sprout':(grow<0.7?'baby ':'mature ')+SPECIES[sp].name.toLowerCase(), a=CROP_ART[key];
    if(a){ const tall=(grow<0.34?18:grow<0.7?30:40)+(pulse?2:0);
      if(drawCropArt(c,key,x,base+3,tall*SC/a.ay)) return; } }
  px(c,x-2,base-h,3,h,'#4a8a3e');
  for(let i=5;i<h;i+=6){
    px(c,x-2-Math.min(8,i/2),base-i,6,3,'#5fae4c');
    px(c,x+2,base-i-3,6,3,'#5fae4c');
  }
  if(grow>0.35){ px(c,x-4,base-h-4,7,7,pulse?'#ffe08a':'#e8c34a'); px(c,x-2,base-h-2,3,3,'#fff3c0'); }
  if(grow>0.7){ px(c,x-9,base-h+7,5,5,'#e8433f'); px(c,x+6,base-h+11,5,5,'#e8433f'); }
}
/* the painted background (rhythm/background) and note gems (rhythm/notes), when there */
let RHY_BG=null, RHY_GEMS=null;
function rhythmArt(){
  if(!RHY_BG&&typeof RHYTHM_BG!=='undefined'&&RHYTHM_BG)RHY_BG=fetchImg('assets/scenes/rhythm_bg.jpg');
  if(!RHY_GEMS&&typeof NOTE_ART!=='undefined'&&NOTE_ART.length)RHY_GEMS=fetchImg('assets/sprites/notes.png');
  const ok=im=>im&&im.complete&&im.naturalWidth?im:null;
  return {bg:ok(RHY_BG),gems:ok(RHY_GEMS)};
}
/* the painted flute and vine (rhythm/flute, rhythm/vine: RHYTHM_PICS), once loaded */
const RHY_PIC={}, RVINE_H=150;          /* each copy of the vine this tall (logical px) */
function rhythmPic(k){
  if(typeof RHYTHM_PICS==='undefined'||!RHYTHM_PICS.includes(k)) return null;
  if(!RHY_PIC[k]) RHY_PIC[k]=fetchImg('assets/sprites/rhythm_'+k+'.png');
  return RHY_PIC[k].complete&&RHY_PIC[k].naturalWidth?RHY_PIC[k]:null;
}
/* a lane's gem, size px across, centred on x,y */
function drawGem(gems,lane,x,y,size){
  const [sx,sy,w,h]=NOTE_ART[lane%NOTE_ART.length], k=size/Math.max(w,h);
  b.save(); b.imageSmoothingEnabled=true; b.drawImage(gems,sx,sy,w,h,x-w*k/2,y-h*k/2,w*k,h*k); b.restore();
}
/* ---------- held notes: a ribbon of light in the gems' colours, flowing lane to lane ---------- */
const HOLD_COL=[[[102,214,60],[34,104,26]],[[244,185,35],[150,88,12]],[[240,85,159],[150,28,98]],[[63,184,238],[20,88,150]]];
const laneCx=l=>LANE_X0+l*LANE_W+LANE_W/2-1.5;
/* the colour at a fractional lane, blended between the two lanes' gems */
function holdColour(lane,shade){ const i=clamp(Math.floor(lane),0,LANES-1), j=Math.min(LANES-1,i+1), k=clamp(lane-i,0,1),
  A=HOLD_COL[i][shade], Z=HOLD_COL[j][shade];
  return 'rgb('+A.map((v,c)=>Math.round(v+(Z[c]-v)*k)).join(',')+')'; }
/* where the ribbon is drawn, ms into the note: the slide's path with each stretch eased, so
   it curves away from one lane and settles into the next */
function ribbonLane(n,ms){ const P=holdPath(n);
  if(ms<=P[0][0]) return P[0][1];
  for(let i=1;i<P.length;i++) if(ms<=P[i][0]){ const [a,la]=P[i-1],[z,lz]=P[i], k=z>a?(ms-a)/(z-a):1;
    return la+(lz-la)*k*k*(3-2*k); }
  return P[P.length-1][1]; }
function drawHold(n,art,T0){
  const yOf=ms=>HITLINE-((n.t+ms-R_.time)/FALL)*HITLINE;
  const act=R_.time>=n.t, now=R_.time-n.t, bright=!act||n.holding;
  /* what's left to play, as far as the top of the screen */
  const ms0=Math.max(0,now), ms1=Math.min(n.dur,now+(HITLINE-T0+40)/HITLINE*FALL), pts=[];
  const gem=(lane,x,y,size,a)=>{ b.globalAlpha=a;
    if(art.gems) drawGem(art.gems,lane,x,y,size);
    else { b.fillStyle=holdColour(lane,0); b.beginPath(); b.arc(x,y,size/2,0,7); b.fill(); }
    b.globalAlpha=1; };
  if(ms1>ms0){
    const still=holdPath(n).every(q=>q[1]===n.lane);          /* (it stays in its lane: a straight line, one colour) */
    for(let ms=ms0;;ms+=still?1e9:24){ const at=Math.min(ms,ms1); pts.push([laneCx(ribbonLane(n,at)),yOf(at),at]); if(at>=ms1) break; }
    const ramp=shade=>{ if(still) return holdColour(n.lane,shade); const g=b.createLinearGradient(0,pts[0][1],0,pts[pts.length-1][1]||pts[0][1]-1), N=Math.min(16,pts.length-1)||1;
      for(let i=0;i<=N;i++){ const k=i/N, p=pts[Math.round(k*(pts.length-1))]; g.addColorStop(k,holdColour(ribbonLane(n,p[2]),shade)); }
      return g; };
    const stroke=(w,style,a)=>{ b.globalAlpha=a; b.lineWidth=w; b.strokeStyle=style; b.beginPath();
      pts.forEach(([x,y],i)=>i?b.lineTo(x,y):b.moveTo(x,y)); b.stroke(); b.globalAlpha=1; };
    b.save(); b.lineCap='round'; b.lineJoin='round';
    const pulse=Math.sin(G.t/110);
    b.globalCompositeOperation='lighter';
    stroke(act&&n.holding?36+pulse*3:28,ramp(0),act&&n.holding?.34:bright?.2:.08);
    b.globalCompositeOperation='source-over';
    if(n.gold&&n.gold.fade>0) stroke(26,'#ffd84a',.85*n.gold.fade);          /* (a golden phrase's) */
    stroke(21,ramp(1),bright?.85:.45);
    stroke(16,ramp(0),bright?.96:.4);
    stroke(6,'#ffffff',act&&n.holding?.85:bright?.5:.16);
    /* little lights flowing down it */
    if(bright){ const gap=170, drift=G.t*.11;
      for(let i=0;i<Math.ceil(n.dur/gap);i++){ const ms=((i*gap-drift)%n.dur+n.dur)%n.dur; if(ms<ms0||ms>ms1) continue;
        b.globalAlpha=.9*Math.min(1,Math.min(ms-ms0,ms1-ms)/50); b.fillStyle='#ffffff';
        b.beginPath(); b.arc(laneCx(ribbonLane(n,ms)),yOf(ms),2.1,0,7); b.fill(); }
      b.globalAlpha=1; }
    b.restore();
    /* small gems where it bends and where it ends, so you can see where it's going */
    const P=holdPath(n);
    for(let i=1;i<P.length-1;i++) if(P[i][0]>ms0&&P[i][0]<=ms1) gem(P[i][1],laneCx(P[i][1]),yOf(P[i][0]),20,bright?1:.5);
    if(n.dur<=ms1) gem(n.endLane,laneCx(n.endLane),yOf(n.dur),20,bright?1:.5);
  }
  if(!act){ const y=yOf(0); if(y>T0-20) gem(n.lane,laneCx(n.lane),y,36,1); return; }
  /* being played: its gem rides along the flute, with a ring showing how much is held */
  const x=laneCx(ribbonLane(n,now));
  if(n.holding){ b.save(); b.globalCompositeOperation='lighter';
    const r=36+Math.sin(G.t/90)*4, g=b.createRadialGradient(x,HITLINE,4,x,HITLINE,r);
    g.addColorStop(0,'rgba(255,250,220,.75)'); g.addColorStop(.45,holdColour(ribbonLane(n,now),0).replace('rgb','rgba').replace(')',',.4)')); g.addColorStop(1,'rgba(0,0,0,0)');
    b.fillStyle=g; b.beginPath(); b.arc(x,HITLINE,r,0,7); b.fill(); b.restore(); }
  gem(n.reqLane,x,HITLINE,36,n.holding?1:.6);
  b.save(); b.lineCap='round';
  b.globalAlpha=.6; b.strokeStyle='#14101e'; b.lineWidth=5; b.beginPath(); b.arc(x,HITLINE,23,0,7); b.stroke(); b.globalAlpha=1;
  b.strokeStyle=n.holding?'#fff3b0':'#ff9a6a'; b.lineWidth=3.5; b.beginPath();
  b.arc(x,HITLINE,23,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(n.score/n.dur,0,1)+.001); b.stroke();
  b.restore();
}
/* what stands down a margin, x to x+RAIL_W: a post with roses and morning glories climbing it (the user's pick, Dec 24: tools/build_stall.py), POST_W
   across its leaves, whole posts stacked end to end from the bottom, with a soft shadow over the lanes; the old carved rail (rhythm/rail) till it's loaded */
let POST_IMG=null; const POST_W=33, postImg=()=>{ if(!POST_IMG) POST_IMG=fetchImg('assets/sprites/rhythm_post.webp'); return imgOk(POST_IMG)?POST_IMG:null; };
const RAIL_W=21;
function drawWoodRail(x,T0,T1,right){
  const po=postImg(); if(po){ const h=POST_W*po.naturalHeight/po.naturalWidth, X=x+(RAIL_W-POST_W)/2; b.save(); b.beginPath(); b.rect(X,T0,POST_W,T1-T0); b.clip(); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; for(let y=T1;y>T0;y-=h*0.985) b.drawImage(po,X,y-h,POST_W,h); b.restore(); }
  const im=!po&&rhythmPic('rail');
  if(im){ const h=RAIL_W*im.naturalHeight/im.naturalWidth;
    b.save(); b.beginPath(); b.rect(x,T0,RAIL_W,T1-T0); b.clip(); b.imageSmoothingEnabled=true;
    for(let y=T1;y>T0;y-=h) b.drawImage(im,x,y-h,RAIL_W,h);
    b.restore(); }
  const sh=b.createLinearGradient(right?x:x+RAIL_W,0,right?x-5:x+RAIL_W+5,0); sh.addColorStop(0,'rgba(0,0,0,.35)'); sh.addColorStop(1,'rgba(0,0,0,0)');
  b.fillStyle=sh; b.fillRect(right?x-5:x+RAIL_W,T0,5,T1-T0);
}
/* the painted ink stamp (rhythm/stamp), in a rank's colour: made once per colour */
const STAMP_TINT={};
function stampTinted(col){
  const im=rhythmPic('stamp'); if(!im) return null;
  if(!STAMP_TINT[col]){ const c=document.createElement('canvas'); c.width=im.naturalWidth; c.height=im.naturalHeight;
    const x=c.getContext('2d'); x.drawImage(im,0,0); x.globalCompositeOperation='source-in'; x.fillStyle=col; x.fillRect(0,0,c.width,c.height);
    STAMP_TINT[col]=c; }
  return STAMP_TINT[col];
}
/* the rating, stamped on like an ink stamp (scale and tilt as it lands), rank's colour */
const STAMP_SIZE=62;
function drawStamp(rank,x,y){
  const t=R_.time-R_.doneAt-STAMP_MS; if(t<0) return;
  const q=Math.min(1,t/STAMP_IN), sc=1+(1-q)*(1-q)*1.6, col=rank==='S'?'#e8b030':rank==='A'?'#d84a3a':rank==='B'?'#4a88d8':'#7a8a9a';
  b.save(); b.translate(x,y); b.rotate(-0.16); b.scale(sc,sc); b.globalAlpha=Math.min(1,q*1.4);
  const st=stampTinted(col);
  if(st){ const h=STAMP_SIZE*st.height/st.width; b.imageSmoothingEnabled=true; b.drawImage(st,-STAMP_SIZE/2,-h/2,STAMP_SIZE,h); }
  b.fillStyle=col; b.font='bold 40px Verdana'; b.textAlign='center'; b.textBaseline='middle'; b.fillText(rank,0,2);
  b.restore(); b.globalAlpha=1;
  if(q>=1&&!R_.stampPuff){ R_.stampPuff=true; glow({x,y,ring:true,r0:24,r1:52,w:3,life:380,col});
    for(let i=0;i<10;i++){ const a=rnd(0,TAU); glow({x:x+Math.cos(a)*30,y:y+Math.sin(a)*30,vx:Math.cos(a)*0.08,vy:Math.sin(a)*0.08,drag:0.1,size:rnd(2.4,3.6),life:rnd(300,500),col}); } }
}
/* What doesn't move, painted once at the screen's own size and laid down whole each frame (Dec 21: painting it all again every
   frame was most of what a song cost a phone): the night meadow, or a place of its own (ownBg), the lanes over it and the
   wooden rails. Made again when the screen's shape changes or a picture arrives. */
let RHY_BACK=null, RHY_BACK_K='', VINE_CV=null, RHY_WIDE=null;
/* (the meadow seen from further back, for a wide screen: the art folder's rhythm/background wide) */
function rhythmWideBg(){ if(!WIDE) return null; if(!RHY_WIDE) RHY_WIDE=fetchImg('assets/scenes/rhythm_bg_wide.jpg'); return imgOk(RHY_WIDE)?RHY_WIDE:null; }
function rhythmBack(ownBg,art,T0,T1){
  const fog=ownBg?FOG_THIN:0, im=ownBg||rhythmWideBg()||art.bg, rail=postImg()||rhythmPic('rail'), key=[cv.width,cv.height,T0,T1,WIDE,im?im.src||im.width:'-',rail?rail.src:'',fog].join('|'), TH=T1-T0, X0=FX0();
  if(!RHY_BACK||RHY_BACK_K!==key){ RHY_BACK_K=key; RHY_BACK=RHY_BACK||document.createElement('canvas'); RHY_BACK.width=Math.round(SCR_W*SC); RHY_BACK.height=Math.round(TH*SC);
    const keep=b; b=RHY_BACK.getContext('2d',{alpha:false}); b.setTransform(SC,0,0,SC,-X0*SC,-T0*SC);
    try{
      if(im){ const r=im.naturalWidth/im.naturalHeight, h=Math.max(TH,SCR_W/r), w=h*r; b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(im,LW/2-w/2,T0+(TH-h)*(WIDE&&!ownBg?0.72:0.5),w,h);
        if(ownBg){ b.globalAlpha=fog; px(b,X0,T0,SCR_W,TH,'#dfe6ee'); } b.globalAlpha=ownBg?.34:.18; px(b,X0,T0,SCR_W,TH,'#0a1020'); b.globalAlpha=1; }
      else px(b,X0,T0,SCR_W,TH,'#000');                              /* (still loading) */
      if(WIDE){ b.globalAlpha=.3; px(b,0,T0,LW,TH,'#0a1020'); b.globalAlpha=1;       /* (the column a little darker than the meadow round it, with a soft shadow out from it) */
        for(const r of [false,true]){ const x=r?LW:0, g=b.createLinearGradient(x,0,x+(r?18:-18),0); g.addColorStop(0,'rgba(4,6,14,.55)'); g.addColorStop(1,'rgba(4,6,14,0)'); b.fillStyle=g; b.fillRect(r?x:x-18,T0,18,TH); } }
      /* the lanes: see-through rails over the painted background */
      for(let i=0;i<LANES;i++){ const x=LANE_X0+i*LANE_W;
        b.globalAlpha=.34; px(b,x,T0,LANE_W-3,TH,(i%2)?'#1e2731':'#222c37'); b.globalAlpha=.35; px(b,x,T0,1,TH,'#fff6d8'); px(b,x+LANE_W-4,T0,1,TH,'#fff6d8'); b.globalAlpha=1; }
      /* carved wooden frame down both margins */
      for(const fx of [0,LW-21]) drawWoodRail(fx,T0,T1,fx>0);
    } finally{ b=keep; } }
  b.save(); b.imageSmoothingEnabled=!!(R_.rx&&R_.rx.in); b.drawImage(RHY_BACK,0,0,RHY_BACK.width,RHY_BACK.height,X0,T0,RHY_BACK.width/SC,RHY_BACK.height/SC); b.restore();
  if(ownBg) rxMist(T0,TH);
}
/* a frog, its feet at x, y, k times its size in the garden (06-overworld.js: the garden's own; the old drawn one till its sheet's loaded) */
function standFrog(c,x,y,k,f){ if(!frogArt()){ c.save(); c.translate(x,y); c.scale(k,k); drawFrog(c,-11,-24,G.t,f.k||0); c.restore(); return; } const [mv,i]=frogFrame(f); frogPic(c,f,mv,i,x,y,k); }
/* On a wide screen she stands in the meadow at the left, playing, and the friends who are with her listen at the right, swaying
   to the beat (a frog when she's on her own); at Sunshine's grave she plays alone. */
const RHY_KAIT=2.1, RHY_LISTEN=[[0,0],[-62,-26],[62,-26],[0,-50]];
function rhythmSides(alone){
  const s=sideX(), gy=LH-44, k=clamp(s/230,0.55,1.1), lx=-s/2-6, rx=LW+s/2+6, beat=R_.chart.beat||600, q=R_.time/beat;
  if(s<90) return;
  const shade=(x,y,r)=>{ b.fillStyle='rgba(4,12,20,.34)'; b.beginPath(); b.ellipse(x,y,r,r*0.24,0,0,TAU); b.fill(); };
  shade(lx,gy+2,50*k); b.save(); b.translate(lx,gy); b.scale(k*RHY_KAIT,k*RHY_KAIT); b.imageSmoothingEnabled=true;
  drawBattleRow(b,'flute',R_.done?0:fluteFrame(Math.max(0,R_.time+900),90),0,0,1/(BATL_META.grow||1)); b.restore();
  if(!R_.done&&R_.time>0&&R_.combo>0&&Math.random()<0.02) glow({x:lx+rnd(20,50)*k,y:gy-rnd(90,130)*k,vx:rnd(0.004,0.02),vy:-rnd(0.02,0.04),size:rnd(2.5,4),life:1400,col:'#ffe08a',fin:true});
  if(alone||rxSides(lx,rx,gy,k)) return;
  const L=(G.party||[]).filter(id=>id!=='kaitlyn'&&member(id)&&member(id).hp>0).slice(0,4);
  if(!L.length){ shade(rx,gy,27*k); standFrog(b,rx,gy-Math.abs(Math.sin(q*Math.PI))*5,k*2.3,{k:0,face:-1}); return; }
  L.map((id,i)=>[id,rx+RHY_LISTEN[i][0]*k,gy+RHY_LISTEN[i][1]*k]).sort((a,z)=>a[2]-z[2]).forEach(([id,x,y],i)=>{ const z=k*0.86*(MEMBER_SIZE[id]||1)*(0.9+0.1*(y-gy+60)/60);
    shade(x,y+2,34*z); b.save(); b.translate(x,y); b.rotate(Math.sin(q*Math.PI+i*0.4)*0.03); b.scale(-z,z*(1+0.025*Math.abs(Math.sin(q*Math.PI)))); drawReady(b,id,0,0,G.t+i*400);   /* (mirrored: they face her, not away as in a fight; the user, Dec 22) */ b.restore(); });
}
function drawRhythm(){
  const grow=clamp(R_.combo/14,0,1), art=rhythmArt();
  const T0=BAND_TOP(), T1=BAND_BOT(), TH=T1-T0;     /* the full screen, on tall phones too */
  const ownBg=R_.battle&&R_.battle.bg&&R_.battle.bg();       /* (over a place's painting, in a little fog: Sunshine's Song, 48-opening.js) */
  viewOn();                                         /* (straight onto the screen: 00-core.js) */
  rxIn();                                           /* (a flourish's push-in, till rxOut) */
  rhythmBack(ownBg,art,T0,T1);
  if(WIDE) rhythmSides(ownBg);
  rxBack(T0,T1);
  for(let i=0;i<LANES;i++) if(R_.flash[i]>0){ b.globalAlpha=R_.flash[i]/500; px(b,LANE_X0+i*LANE_W,T0,LANE_W-3,TH,'#5ea8d8'); b.globalAlpha=1; }
  /* vine + leaves climbing the frame, growing with the combo: the painted vine (rhythm/vine),
     copies stacked up each side, uncovered from the bottom */
  const vine=!postImg()&&rhythmPic('vine');          /* (the flowering posts have their own) */
  if(vine){ const h=LH*(0.25+grow*0.75), vh=RVINE_H, vw=vh*vine.naturalWidth/vine.naturalHeight;
    /* (the whole climb made once, at the screen's own size, and uncovered from the bottom) */
    const cw=Math.ceil(vw*SC), ch=Math.ceil((LH+vh)*SC);
    if(!VINE_CV||VINE_CV.width!==cw||VINE_CV.height!==ch){ VINE_CV=document.createElement('canvas'); VINE_CV.width=cw; VINE_CV.height=ch; const c=VINE_CV.getContext('2d'); c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high'; c.scale(SC,SC);
      for(let i=0,y=LH+vh;y>-vh;i++,y-=vh*0.92){ c.save(); c.translate(vw/2,y); if(i%2) c.scale(-1,1); c.drawImage(vine,-vw/2,-vh,vw,vh); c.restore(); } }      /* (a little overlap, every other one mirrored) */
    b.save(); for(const [cx,flip] of [[10,1],[LW-10,-1]]){ b.save(); b.translate(cx,0); b.scale(flip,1); b.drawImage(VINE_CV,0,ch-h*SC,cw,h*SC,-vw/2,LH-h,vw,h); b.restore(); }
    b.restore(); }
  if(R_.shine>0){ b.globalAlpha=R_.shine/900; px(b,0,T0,LW,T1-T0,'#ffe08a'); b.globalAlpha=1; }
  /* the hit line is a flute: the painted one (rhythm/flute) with a finger hole over each lane
     that lights up as it's played */
  const fl=rhythmPic('flute');
  if(fl){ const w=LW-12, h=w*fl.naturalHeight/fl.naturalWidth;
    b.globalAlpha=.35; px(b,8,HITLINE+h/2-2,LW-16,6,'#101820'); b.globalAlpha=1;
    b.save(); b.imageSmoothingEnabled=true; b.drawImage(fl,6,HITLINE-h/2,w,h); b.restore();
    for(let i=0;i<LANES;i++){ const x=LANE_X0+i*LANE_W+LANE_W/2-1.5, on=R_.press[i];
      if(on){ glowAt(x,HITLINE,15,'#ffe89a',0.95);          /* (no rings drawn on the flute: the user, Dec 24, to see how it plays without) */
        b.globalAlpha=.5; px(b,LANE_X0+i*LANE_W,T0,LANE_W-3,TH,'#ffe08a'); b.globalAlpha=1; } }
  }
  for(let i=0;i<LANES;i++) rhythmPlant(b,LANE_X0+i*LANE_W+LANE_W/2,LH-26,grow,R_.flash[i]>60);
  const ahead=(HITLINE-T0+60)/HITLINE*FALL; rxUnder(T0,ahead);
  for(const n of R_.chart.notes){
    if(n.t-R_.time>ahead) break; if(n.done) continue;
    if(n.type==='tap'){
      const y=HITLINE-((n.t-R_.time)/FALL)*HITLINE;
      if(y<T0-20||y>T1)continue;
      const x=LANE_X0+n.lane*LANE_W;
      if(art.gems) drawGem(art.gems,n.lane,x+LANE_W/2-1.5,y,30);
    } else if(n.type==='trill') drawTrill(n,art,T0);
    else if(HITLINE-((n.t-R_.time)/FALL)*HITLINE>T0-40) drawHold(n,art,T0);
  }
  rxOver(T0,ahead);
  R_.fx.forEach(f=>{ const a=Math.min(1,f.t/400);
    if(f.kind==='note'){ glowAt(f.x,f.y-2,9,'#ffd860',a*0.6); noteGlyph(b,Math.round(f.x),Math.round(f.y),'#ffe08a',a); }
    else glowAt(f.x,f.y,4,'#c8ffb0',a); });
  if(!R_.done) drawSceneGlow(16);          /* (once the song's over, over the rating panel instead) */
  rxOut();
  px(b,0,T0,LW,46,'#101820'); px(b,0,T0+46,LW,2,'#2a3a48');   /* header pinned to the top edge */
  /* how far along the song is, along the header's foot (the user, Dec 20) */
  { const x=6, w=LW-12, y=T0+44.5, f=clamp(R_.time/(R_.chart.end-400),0,1), g=b.createLinearGradient(x,0,x+w,0); g.addColorStop(0,'#c98a2a'); g.addColorStop(1,'#ffe08a');
    b.fillStyle='#05080c'; b.beginPath(); b.roundRect(x-1,y-1,w+2,7,3.5); b.fill(); b.fillStyle='#2c3c4c'; b.beginPath(); b.roundRect(x,y,w,5,2.5); b.fill();
    if(f>0){ b.fillStyle=g; b.beginPath(); b.roundRect(x,y,Math.max(5,w*f),5,2.5); b.fill(); } b.fillStyle='#fff8dc'; b.beginPath(); b.arc(x+Math.max(2.5,w*f),y+2.5,4,0,TAU); b.fill(); }
  const sc=R_.done||R_.battle&&(R_.battle.lesson||R_.battle.noScore)?null:R_.perfect+R_.good+R_.miss?rhythmAcc():-1;      /* (her score so far: as the Lore keeps them) */
  if(sc!==null) rpgWin({x:30,y:CANCEL.y+T0,w:88,h:CANCEL.h});
  drawFluteIcon(b,LW-52,T0+22,1.3);
  if(!R_.done) rpgWin({x:CANCEL.x,y:CANCEL.y+T0,w:CANCEL.w,h:CANCEL.h});
  rxHeader(T0);
  let liveHold=null;
  for(const n of R_.chart.notes) if(n.type==='hold'&&R_.time>=n.t&&R_.time<=n.t+n.dur) liveHold=n;
  if(R_.done){
    b.globalAlpha=WIDE?.6:.86; px(b,0,T0,LW,TH,'#0d1410'); b.globalAlpha=1;
    panel(36,150,288,180);
    if(R_.frogT>0){ const bo=Math.abs(Math.sin(G.t/220))*6, gi=R_.battle&&R_.battle.ginger&&portraitImg('ginger');
      if(gi){ const h=70, w=h*gi.naturalWidth/gi.naturalHeight; b.save(); b.imageSmoothingEnabled=true; b.beginPath(); b.roundRect(46,250-bo,56,62,8); b.clip(); b.drawImage(gi,74-w/2,250-bo,w,h); b.restore();
        b.strokeStyle='#e6eaf6'; b.lineWidth=2; b.beginPath(); b.roundRect(46,250-bo,56,62,8); b.stroke(); frogNotes(74,292-bo); }      /* (Ginger's, when it's for her: 15-house.js) */
      else { standFrog(b,84,316,1.7,{k:0,happy:true});           /* (to the side of the stamp) */
      frogNotes(74,292-bo); } }
    const acc=rhythmAcc(); drawStamp(accRank(acc),180,284);
    drawSceneGlow(16);
  }
  blit();
  if(liveHold&&!liveHold.holding){
    const gx=LANE_X0+liveHold.reqLane*LANE_W+LANE_W/2;
    T(padOn()?PADCH_ORIG.l2+" bend":"slide here",gx,HITLINE+(padOn()?-34:38),22,'#ff9a6a','center',true);      /* (over the line: the buttons' symbols are under it) */
  }
  R_.pop.forEach(p=>{ m.globalAlpha=Math.min(1,p.t/300);
    T(p.txt,p.x,HITLINE-42-(700-p.t)/16,28,p.c,'center',true); m.globalAlpha=1; });
  T(R_.battle?R_.battle.name:("Growing "+SPECIES[R_.plot.sp].name),9,T0+19,26,'#f0e6d2');
  T("Combo "+R_.combo+"    Max "+R_.maxcombo+"    P"+R_.perfect+" G"+R_.good+" M"+R_.miss,
    9,T0+36,19,'#e8c34a');
  T(FLUTE_INFO[G.flute||'recorder'].name,LW-52,T0+39,14,'#9fb2c6','center');
  if(sc!==null){ const y=CANCEL.y+T0+18, r=sc<0?'':accRank(sc); TS(sc<0?"0%":Math.round(sc*100)+"%",r?80:74,y,19,WIN_TXT.title,r?'right':'center',true); if(r) TS(r,98,y,20,r==='S'?'#ffe08a':r==='A'?'#ffb0a0':r==='B'?'#a8d0ff':'#c0c8d8','center',true); }
  if(R_.battle&&R_.battle.lesson){ const q=LESSON.filter(l=>R_.time>=l[0]).pop(), L=wrapLines(IS_TOUCH&&!padOn()?q[1]:q[2],20,LW-70); L.forEach((ln,i)=>TO(ln,LW/2,T0+112+i*24,20,'#fff6d8','center',true,2)); }
  rxText(T0);
  if(!R_.done&&padOn()) GP_LANE_SYM.forEach((n,i)=>padSym(m,n,(LANE_X0+i*LANE_W+LANE_W/2)*SC,(HITLINE+30)*SC,24*SC/3*1.6));      /* (which button plays which lane) */
  if(!R_.done) TS("✕  Stop",CANCEL.x+CANCEL.w/2,CANCEL.y+T0+18,18,WIN_TXT.title,'center',true);
  /* the count-in, and which key plays which lane until the first note arrives */
  const cb=countBeat();
  if(!R_.done&&cb<COUNT_BEATS){
    if(!IS_TOUCH&&!padOn()) "HJKL".split('').forEach((ch,i)=>T(ch,LANE_X0+i*LANE_W+LANE_W/2-2,HITLINE+34,26,'#f7f0dc','center',true));
    if(cb<0) T("Get ready...",LW/2,210,34,'#f7f0dc','center',true);
    else {
      const f=(R_.time-R_.count.start)/R_.count.beat-cb;          /* 0..1 through this beat */
      m.globalAlpha=clamp(1.25-f,0,1);
      T(COUNT_WORDS[cb],LW/2,225,Math.round(96-f*26),cb===COUNT_BEATS-1?'#ffe08a':'#f7f0dc','center',true);
      m.globalAlpha=1;
    }
  }
  if(R_.done){
    const acc=rhythmAcc();
    const rank=accRank(acc);
    TS("Song Complete",180,183,28,WIN_TXT.title,'center',true);
    TS("Accuracy   "+Math.round(acc*100)+"%",180,213,21,WIN_TXT.body,'center');
    TS("Max combo   "+R_.maxcombo,180,236,21,WIN_TXT.body,'center');
    if(R_.stamped&&rank==='S') TS(R_.battle&&R_.battle.ginger?"Ginger approves!":"the frogs approve!",180,327,19,WIN_TXT.good,'center',true);
    else if(R_.stamped) TS("tap to continue",180,327,17,WIN_TXT.dim,'center');
  }
}

/* the frog's song when it approves: smooth notes (ultNote, like a Pep Rally's) rising from it
   one after another, swaying, glowing and fading as they go (x,y: the frog, as drawFrog) */
const FROG_NOTES={n:4, ms:1700, rise:52, size:11};
function frogNotes(x,y){
  const N=FROG_NOTES; b.save(); b.imageSmoothingEnabled=true;
  for(let i=0;i<N.n;i++){
    const k=(G.t/N.ms+i/N.n)%1, a=k<0.15?k/0.15:1-(k-0.15)/0.85;
    const nx=x+20+i%2*6+Math.sin(k*TAU*1.3+i*1.9)*9, ny=y-2-k*N.rise, col=ULT_COLS[i%ULT_COLS.length];
    b.globalAlpha=a; b.shadowColor=col; b.shadowBlur=5;
    ultNote(b,nx,ny,N.size*(0.85+0.3*Math.min(1,k*3)),col,Math.sin(k*TAU+i)*0.3,i%2===1); }
  b.restore();
}

/* ---------- rhythm timing (Settings > Rhythm timing) ----------
   Phones and Bluetooth headphones play sound a little after the game asks for it, so a
   player who hits in time with what they hear hits late. RHYTHM_LAG (ms, this device's,
   kept in localStorage like the volume) is taken off the song's clock: notes reach the
   line, and are judged, when they're heard. The calibration plays steady clicks and
   takes the middle of how late the taps land. */
let RHYTHM_LAG=0;
try{ const v=parseFloat(localStorage.getItem('kgs-lag')); if(isFinite(v)) RHYTHM_LAG=clamp(Math.round(v),-200,400); }catch(e){}
function setLag(v){ RHYTHM_LAG=clamp(Math.round(v),-200,400); try{ localStorage.setItem('kgs-lag',String(RHYTHM_LAG)); }catch(e){} }
/* The sound's clock, smoothed (Dec 21): AC.currentTime only moves on as the phone fills its sound buffer, 10 to 40 ms at a time,
   so notes that followed it jerked down the screen and presses were judged by an old time. The page's own clock runs smoothly:
   acNow keeps how far apart the two are (the furthest ahead the sound's has been lately, as in between it only falls behind)
   and goes by that, never backwards. */
const SCLK={q:[],last:0};
function clockReset(){ SCLK.q=[]; SCLK.last=0; }
function acNow(){
  const p=performance.now()/1000, a=AC.currentTime; if(AC.state!=='running'){ clockReset(); return a; }
  const q=SCLK.q, d=a-p; while(q.length&&q[q.length-1][1]<=d) q.pop(); q.push([p,d]); while(q[0][0]<p-1) q.shift();
  const t=clamp(p+q[0][1],a,a+0.12); return SCLK.last=t<SCLK.last&&SCLK.last-t<0.05?SCLK.last:t; }
const songNow=()=>((acNow()-R_.play.t0)*1000-RHYTHM_LAG)*(R_.play.rate||1);
const CAL_BEAT=0.6, CAL_LEAD=4, CAL_N=16;      /* 100 per minute; 4 to settle in, then 16 counted */
let calib=null;
/* (first: a new game's, before the opening, on a plain dark screen; then: what comes after it. The user, Dec 20) */
function calibOpen(first,then){
  initAudio(); if(!AC){ if(then) then(); else say("Sound isn't available here."); return; }
  if(AC.state==='suspended') AC.resume();
  setMusic(null); clockReset();
  const t0=AC.currentTime+1.2, beats=[];
  for(let i=0;i<CAL_LEAD+CAL_N;i++){ const t=t0+i*CAL_BEAT; beats.push(t); calibClick(t,i<CAL_LEAD); }
  calib={beats,taps:[],flash:0,result:null,was:G.scene,sel:0,first:!!first,then}; G.scene='calib';
}
/* a woodblock click on the songs' own volume (the lead-in ones softer) */
function calibClick(t,soft){
  const o=AC.createOscillator(), g=AC.createGain(), f=AC.createBiquadFilter();
  o.type='triangle'; o.frequency.setValueAtTime(soft?900:1250,t); o.frequency.exponentialRampToValueAtTime(soft?600:800,t+0.05);
  f.type='bandpass'; f.frequency.value=1100; f.Q.value=2;
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(soft?0.5:0.9,t+0.003); g.gain.exponentialRampToValueAtTime(0.001,t+0.09);
  o.connect(f); f.connect(g); g.connect(songGain||AC.destination); o.start(t); o.stop(t+0.12);
  calibClick.all=(calibClick.all||[]).concat([o]);
}
function calibStopClicks(){ (calibClick.all||[]).forEach(o=>{ try{ o.stop(); }catch(e){} }); calibClick.all=[]; }
function calibTap(){
  const C=calib; if(!C||C.result) return;
  const ev=window.event, now=acNow()-(ev&&ev.isTrusted&&ev.timeStamp>0?clamp(performance.now()-ev.timeStamp,0,80)/1000:0); C.flash=1;
  let best=-1,bd=1e9; C.beats.forEach((t,i)=>{ const d=Math.abs(now-t); if(d<bd){ bd=d; best=i; } });
  if(best>=CAL_LEAD&&bd<0.35&&!C.taps.some(x=>x.i===best)) C.taps.push({i:best,d:(now-C.beats[best])*1000});
}
function calibFinish(){
  const C=calib, L=C.taps.map(x=>x.d).sort((a,b)=>a-b);
  if(L.length<8){ C.result={ok:false}; return; }
  /* the middle half's average: steady against a stray early or late tap */
  const q=L.slice(Math.floor(L.length/4),Math.ceil(L.length*3/4)), ms=q.reduce((a,b)=>a+b,0)/q.length;
  const spread=Math.sqrt(q.reduce((a,b)=>a+(b-ms)**2,0)/q.length);
  setLag(Math.round(ms/5)*5); C.result={ok:true,ms:RHYTHM_LAG,spread:Math.round(spread)}; sfxAt('menu_confirm');
}
/* how to hold a controller as a flute (the user, Dec 19): a picture, from Settings; painted since Dec 23 (tools/build_grip.py: the controller, then
   the hands, lined up on one 1024 px square), the lanes' colours and their buttons' own symbols laid between and beside. It borrows the
   calibration's scene */
let GRIP_IMG=null; const gripImgs=()=>{ if(!GRIP_IMG) GRIP_IMG=['controller','hands'].map(n=>fetchImg('assets/menus/grip_'+n+'.webp')); return GRIP_IMG.every(im=>im.complete&&im.naturalWidth)?GRIP_IMG:null; };
function gripOpen(next){ gripImgs(); calib={grip:true,was:G.scene,next}; G.scene='calib'; if(!next) sfxAt('menu_confirm'); }      /* (next: what it goes on to, before the opening's song: opAskSong) */
/* (px of the picture: each lane's button, and where its symbol sits, clear of the fingers) */
const GRIP_AT=[['dl',178,356,150,440],['dr',302,356,330,440],['square',695,350,640,262],['circle',860,350,930,262]], GRIP_THUMB=[412,170];
function drawGrip(){
  if(calib.next){ const im=placeImg('graveyard'), W=m.canvas.width, H=m.canvas.height; wipeBuf(); m.save(); m.setTransform(1,0,0,1,0,0); m.fillStyle='#060a1a'; m.fillRect(0,0,W,H);      /* (over the graveyard, dark) */
    if(imgOk(im)){ const z=Math.max(W/im.naturalWidth,H/im.naturalHeight); m.globalAlpha=0.32; m.drawImage(im,(W-im.naturalWidth*z)/2,(H-im.naturalHeight*z)/2,im.naturalWidth*z,im.naturalHeight*z); } m.restore(); }
  else { drawSys(); wipeBuf(); b.fillStyle='rgba(6,10,26,.8)'; fillAcross(-20,SCREEN_H+20); }
  const X=CAL_WIN.x-8, Y=CAL_WIN.y, W=CAL_WIN.w+16, H=CAL_WIN.h; panel(X,Y,W,H);
  const cx=LW/2, w=W-24, k=w/1024, px0=X+12, py0=Y+48, h=236, at=(x,y)=>[px0+x*k,py0+y*k], I=gripImgs();
  b.save(); b.beginPath(); b.roundRect(px0,py0,w,h,10); b.clip(); const g=b.createLinearGradient(0,py0,0,py0+h); g.addColorStop(0,'#8fc4dc'); g.addColorStop(1,'#4f86b8'); b.fillStyle=g; b.fillRect(px0,py0,w,h);
  if(I){ b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(I[0],px0,py0,w,w);
    GRIP_AT.forEach(([,x,y],i)=>{ const [a,c]=at(x,y); b.beginPath(); b.arc(a,c,(i<2?46:52)*k,0,TAU); b.globalAlpha=0.32; b.fillStyle=holdColour(i,0); b.fill(); b.globalAlpha=1; b.lineWidth=3; b.strokeStyle=holdColour(i,0); b.stroke(); });
    b.drawImage(I[1],px0,py0,w,w);
    GRIP_AT.forEach(([,,,x,y],i)=>{ const [a,c]=at(x,y); b.beginPath(); b.arc(a,c,12.5,0,TAU); b.fillStyle='#141a3a'; b.fill(); b.lineWidth=2.4; b.strokeStyle=holdColour(i,0); b.stroke(); });
    /* the left thumb, on its way round the back to L2 */
    const [tx,ty]=at(...GRIP_THUMB), q=(Math.sin(G.t/420)+1)*1.6; b.lineCap='round'; b.lineJoin='round'; b.setLineDash([5,4]); b.strokeStyle='#ffe08a'; b.lineWidth=2.6; b.beginPath(); b.moveTo(tx+44,ty-28); b.quadraticCurveTo(tx+34,ty+2-q,tx+13,ty-2-q); b.stroke(); b.setLineDash([]);
    b.beginPath(); b.moveTo(tx+20,ty-10-q); b.lineTo(tx+12,ty-2-q); b.lineTo(tx+21,ty+5-q); b.stroke(); b.beginPath(); b.roundRect(tx+34,ty-50,30,20,6); b.fillStyle='#141a3a'; b.fill(); b.lineWidth=2; b.strokeStyle='#ffe08a'; b.stroke(); }
  b.restore(); b.lineWidth=1.6; b.strokeStyle='rgba(230,240,255,.55)'; b.beginPath(); b.roundRect(px0,py0,w,h,10); b.stroke();
  winButton(CAL_BTN.done.x+70,CAL_BTN.done.y,CAL_BTN.done.w,CAL_BTN.done.h,true);
  blit();
  TS("Hold it like a flute",cx,Y+32,27,WIN_TXT.title,'center',true);
  if(I){ GRIP_AT.forEach(([n,,,x,y])=>{ const [a,c]=at(x,y); padSym(m,n,a*SC,c*SC,19*SC); }); const [tx,ty]=at(...GRIP_THUMB); T(PADCH_ORIG.l2,tx+49,ty-32.6,21,'#ffffff','center'); }
  [["Left hand","from behind, fingers over the top"],["Right hand","palm down, up from the bottom"],["Left thumb",PADCH_ORIG.l2+" bends a long note for you"]].forEach(([a,t],i)=>{ const y=py0+h+27+i*21; TS(a,cx-34,y,18.5,WIN_TXT.gold,'right',true); TS(t,cx-25,y,17,WIN_TXT.body,'left'); });
  TS("Got it",cx,CAL_BTN.done.y+27,19,WIN_TXT.title,'center',true);
}
function calibClose(){ calibStopClicks(); const C=calib;
  if(C&&C.then){ if(!C.closing){ C.closing=true; C.then(); } return; }      /* (a new game's: it stays on screen as the opening fades in, which ends it: calibDone) */
  calib=null; if(C&&C.next){ G.scene='world'; C.next(); return; } G.scene=C?C.was:'sys'; }
const calibDone=()=>{ if(calib&&calib.then) calib=null; };
function updateCalib(dt){
  const C=calib; if(!C||C.grip) return;
  if(C.flash>0) C.flash=Math.max(0,C.flash-dt/180);
  if(!C.result&&AC.currentTime>C.beats[C.beats.length-1]+0.5) calibFinish();
}
function calibKey(k){
  const C=calib; if(!C) return; if(C.grip){ if(isOk(k)||isBack(k)){ sfxAt(C.next?'menu_confirm':'menu_cancel'); calibClose(); } return; }
  if(C.closing) return;
  if(isBack(k)){ calibClose(); return; }
  /* (done or again, picked left and right, Done first so a stray press doesn't start it over: the user, Dec 20; up and down nudge it) */
  if(C.result){ if(isOk(k)){ if(C.sel) calibOpenAgain(); else { sfxAt('menu_confirm'); calibClose(); } }
    else if(isLeft(k)||isRight(k)){ C.sel=isRight(k)?1:0; sfxAt('menu_move'); }
    else if(C.result.ok&&(isUp(k)||isDown(k))){ setLag(RHYTHM_LAG+(isDown(k)?-5:5)); C.result.ms=RHYTHM_LAG; } return; }
  calibTap();
}
function calibOpenAgain(){ const was=calib.was, first=calib.first, then=calib.then; calibStopClicks(); calibOpen(first,then); calib.was=was; }
const CAL_WIN={x:20,y:24,w:LW-40,h:430};
const CAL_BTN={done:{x:LW/2-130,y:CAL_WIN.y+CAL_WIN.h-58,w:120,h:42},again:{x:LW/2+10,y:CAL_WIN.y+CAL_WIN.h-58,w:120,h:42}};
function calibTouch(x,y){
  const C=calib; if(!C||C.closing) return; if(C.grip){ calibClose(); sfxAt('menu_cancel'); return; }
  const inB=B2=>x>B2.x&&x<B2.x+B2.w&&y>B2.y&&y<B2.y+B2.h;
  if(inB(CAL_BTN.done)){ calibClose(); return; }
  if(C.result){ if(inB(CAL_BTN.again)) calibOpenAgain(); return; }
  calibTap();
}
function drawCalib(){
  const C=calib; if(!C) return; if(C.grip){ drawGrip(); return; }
  if(C.first){ wipeBuf(); m.save(); m.setTransform(1,0,0,1,0,0); m.fillStyle='#060a1a'; m.fillRect(0,0,m.canvas.width,m.canvas.height); m.restore(); }
  else { drawSys(); wipeBuf(); b.fillStyle='rgba(6,10,26,.72)'; fillAcross(-20,SCREEN_H+20); }
  const X=CAL_WIN.x,Y=CAL_WIN.y,W=CAL_WIN.w,H=CAL_WIN.h;
  panel(X,Y,W,H);
  const cx=LW/2, cy=Y+258, now=AC?AC.currentTime:0;
  /* the beat dots: lit when a tap landed on that click */
  const counted=C.beats.length-CAL_LEAD;
  for(let i=0;i<counted;i++){ const bi=i+CAL_LEAD, dx=cx+(i-(counted-1)/2)*16, hit=C.taps.some(t=>t.i===bi), past=now>C.beats[bi];
    b.fillStyle=hit?'#ffe08a':past?'rgba(255,140,140,.6)':'rgba(200,212,255,.25)'; b.beginPath(); b.arc(dx,Y+178,4.5,0,7); b.fill(); }
  /* the ring that pulses on each tap */
  const r=46+C.flash*10;
  b.save(); b.globalCompositeOperation='lighter'; b.strokeStyle='rgba(255,224,138,'+(0.35+C.flash*0.6)+')'; b.lineWidth=4+C.flash*4;
  b.beginPath(); b.arc(cx,cy,r,0,7); b.stroke(); b.restore();
  b.fillStyle='rgba(255,224,138,'+(0.08+C.flash*0.25)+')'; b.beginPath(); b.arc(cx,cy,r-6,0,7); b.fill();
  menuRow(CAL_BTN.done.x,CAL_BTN.done.y,CAL_BTN.done.w,CAL_BTN.done.h,!C.result||!C.sel);
  if(C.result) menuRow(CAL_BTN.again.x,CAL_BTN.again.y,CAL_BTN.again.w,CAL_BTN.again.h,!!C.sel);
  blit();
  TS("Rhythm timing",cx,Y+34,28,WIN_TXT.title,'center',true);
  if(!C.result){
    const lead=now<C.beats[CAL_LEAD]-0.2;
    TS("Tap along with the clicks.",cx,Y+70,20,WIN_TXT.body,'center');
    TS("Listen rather than watch: tap when you hear each click.",cx,Y+94,15,WIN_TXT.note,'center');
    TS(HT("Tap anywhere.","Any key."),cx,Y+114,15,WIN_TXT.note,'center');
    TS(lead?"Get ready...":C.taps.length+" / "+counted,cx,Y+146,18,WIN_TXT.mp,'center',true);
    TS(HT("TAP","TAP"),cx,cy+8,24,WIN_TXT.title,'center',true);
  } else if(!C.result.ok){
    TS("Not enough taps to tell.",cx,Y+76,20,WIN_TXT.bad,'center',true);
    TS("Try again, tapping on every click.",cx,Y+100,16,WIN_TXT.note,'center');
  } else {
    const ms=C.result.ms;
    TS("Saved: "+(ms>0?"+":"")+ms+" ms",cx,Y+76,24,WIN_TXT.good,'center',true);
    TS(ms>=25?"Sound reaches you a little late here; notes now wait for it.":ms<=-25?"You tap a little early; notes now come sooner.":"Right on time.",cx,Y+102,15,WIN_TXT.body,'center');
    TS("Steadiness: "+(C.result.spread<25?"very steady":C.result.spread<50?"steady":"a bit uneven (try again?)"),cx,Y+124,15,WIN_TXT.note,'center');
    TS(HT("","▲ ▼ to nudge it by 5 ms"),cx,Y+146,15,WIN_TXT.note,'center');
    TS((ms>0?"+":"")+ms,cx,cy+9,26,WIN_TXT.title,'center',true);
  }
  TS("Done",CAL_BTN.done.x+CAL_BTN.done.w/2,CAL_BTN.done.y+26,19,WIN_TXT.title,'center',true);
  if(C.result) TS("Again",CAL_BTN.again.x+CAL_BTN.again.w/2,CAL_BTN.again.y+26,19,WIN_TXT.title,'center',true);
}
