/* ================================================================
   AUDIO
   ================================================================ */
let AC=null,master=null,musicGain=null,sfxGain=null,noiseBuf=null;
/* Volume (Settings > Sound): each 0 (off) to 10 (full), kept in this browser (not in the save).
   The music out and about (fmusic: the tracks, and the rhythm game's songs at the music stand)
   and in fights (bmusic: the battle tracks, the victory fanfare, a Pep Rally's song); the sound
   effects by kind (SND_CATS, sndCat): menus, battles, weather and the outdoors' background
   sounds, footsteps, and everything else; and mute, which silences them all. */
const VOL={fmusic:10,bmusic:10,menu:10,battle:10,weather:10,steps:10,other:10,mute:0};
const SND_CATS=['menu','battle','weather','steps','other'];
try{ const v=JSON.parse(localStorage.getItem('kgs-vol')||'{}');
  if(v.music>=0&&v.fmusic==null) v.fmusic=v.bmusic=v.music;            /* (the old Music and Sound effects levels) */
  if(v.sfx>=0&&v.menu==null) SND_CATS.forEach(k=>v[k]=v.sfx);
  Object.keys(VOL).forEach(k=>{ if(v[k]>=0&&v[k]<=10) VOL[k]=Math.round(v[k]); }); }catch(e){}
/* a level as a loudness: squared, so each step sounds about as big as the last */
const volK=k=>VOL.mute?0:(VOL[k]/10)**2;
const MASTER_VOL=0.5, MUSIC_GAIN=0.34, SFX_GAIN=0.75;
let songGain=null;                         /* the rhythm game's recordings (music) */
const CAT_GAIN={};                         /* each kind of sound effect's own level, into sfxGain */
/* in a fight (its music and sounds are the battle ones) */
const inFight=()=>{ try{ return !!B; }catch(e){ return false; } };    /* (B: js/12-battle.js) */
const musicCat=k=>['battle','boss','boss2','graveyard_battle','graveyard_boss','victory'].includes(k)?'bmusic':'fmusic';
/* what kind of sound a key is */
function sndCat(key){
  key=key||'';
  if(key.startsWith('menu_')||key==='cant_do_that') return 'menu';
  if(key.endsWith('_step')&&!inFight()) return 'steps';      /* (a move may use one: then it's a battle sound) */
  if(key==='rain'||key==='thunder'||key.startsWith('background_')) return 'weather';   /* (in fights too) */
  return inFight()?'battle':'other';
}
/* where a sound of that kind goes (a made-up one: fxOut, a battle's or else everything else's) */
const catOut=cat=>AC&&CAT_GAIN[cat]||sfxGain;
const fxOut=()=>catOut(inFight()?'battle':'other');
function setVolume(k,v){
  VOL[k]=clamp(Math.round(v),0,10);
  try{ localStorage.setItem('kgs-vol',JSON.stringify(VOL)); }catch(e){}
  applyVolume();
}
/* the made-up music's and the rhythm game's levels, for out and about or a fight */
function musicLevels(){ if(!AC) return; const c=inFight()?'bmusic':'fmusic';
  musicGain.gain.value=MUSIC_GAIN*volK(c); songGain.gain.value=volK(c); }
function applyVolume(){
  if(AC){ musicLevels(); SND_CATS.forEach(c=>CAT_GAIN[c].gain.value=volK(c)); }
  const a=TRACKS[curTrack]; if(a&&!a.paused) fadeTo(a,trackVol(curTrack));
  for(const k in SFX) SFX[k].volume=SFX_LOOP_VOL*volK('steps');
}
function initAudio(){
  if(AC) return;
  try{
    AC=new (window.AudioContext||window.webkitAudioContext)();
    master=AC.createGain(); master.gain.value=MASTER_VOL; master.connect(AC.destination);
    musicGain=AC.createGain(); musicGain.connect(master);
    songGain=AC.createGain(); songGain.connect(master);
    sfxGain=AC.createGain(); sfxGain.gain.value=SFX_GAIN; sfxGain.connect(master);
    SND_CATS.forEach(c=>{ const g=CAT_GAIN[c]=AC.createGain(); g.gain.value=volK(c); g.connect(sfxGain); });
    musicLevels();
    const n=AC.sampleRate*0.5; noiseBuf=AC.createBuffer(1,n,AC.sampleRate);
    const d=noiseBuf.getChannelData(0); for(let i=0;i<n;i++) d[i]=Math.random()*2-1;
  }catch(e){ AC=null; }
  loadSounds();                /* a key press counts too, not just a tap */
}
addEventListener('pointerdown',()=>{initAudio(); initSfx(); initMusic();
  if(AC&&AC.state==='suspended')AC.resume();},{passive:true});
/* The title theme. Browsers only allow sound after a tap or key press, so it is tried
   as soon as the game loads (some browsers allow it) and otherwise the first press on
   the title screen starts the music instead of the game (titleWoken). */
let titleWoken=false;
function titleMusic(onLoad){
  initMusic(); setMusic('title');
  const a=TRACKS.title;
  /* blocked earlier, it's still the current track but paused: start it now */
  if(a&&a.paused){ try{ const p=a.play(); if(p&&p.catch) p.catch(()=>{}); }catch(e){} fadeTo(a,trackVol('title')); }
  if(onLoad){ if(a) setTimeout(()=>{ if(!a.paused&&G.scene==='title') titleWoken=true; },600); return; }
  titleWoken=true;
}
const hz=s=>440*Math.pow(2,(s-9)/12);

/* ---- each song's own recordings (SONG_DATA, made by tools/build_songs.py) ----
   Loaded the first time the song is played, then kept. */
const SONG_DIR='assets/audio/songs/', SONG_BUF={};
const songData=key=>typeof SONG_DATA!=='undefined'&&key&&SONG_DATA[key]||null;
function loadSong(key){
  const D=songData(key); if(!D||!AC) return null;
  if(!SONG_BUF[key]){ const S=SONG_BUF[key]={ready:false,failed:false};
    Promise.all(['backing','flute'].map(k=>fetch(SONG_DIR+D.file+'_'+k+'.m4a')
        .then(r=>{ if(!r.ok) throw 0; return r.arrayBuffer(); })
        .then(bf=>new Promise((res,rej)=>AC.decodeAudioData(bf,res,rej)))))
      .then(([bk,fl])=>{ S.backing=bk; S.flute=fl; S.ready=true; })
      .catch(()=>{ S.failed=true; }); }
  return SONG_BUF[key];
}
function flute(semi,t,dur=0.5,vol=1,dest){
  if(!AC) return;
  const out=dest||fxOut(),f=hz(semi),g=AC.createGain();
  g.gain.setValueAtTime(0.0001,t);
  g.gain.exponentialRampToValueAtTime(0.55*vol,t+0.055);
  g.gain.setValueAtTime(0.55*vol,t+Math.max(0.06,dur*0.55));
  g.gain.exponentialRampToValueAtTime(0.0001,t+dur); g.connect(out);
  const o1=AC.createOscillator(); o1.type='sine'; o1.frequency.value=f;
  const g1=AC.createGain(); g1.gain.value=1; o1.connect(g1); g1.connect(g);
  const o2=AC.createOscillator(); o2.type='sine'; o2.frequency.value=f*2;
  const g2=AC.createGain(); g2.gain.value=0.17; o2.connect(g2); g2.connect(g);
  const o3=AC.createOscillator(); o3.type='triangle'; o3.frequency.value=f; o3.detune.value=7;
  const g3=AC.createGain(); g3.gain.value=0.1; o3.connect(g3); g3.connect(g);
  const lfo=AC.createOscillator(); lfo.frequency.value=5.1;
  const lg=AC.createGain(); lg.gain.value=f*0.007;
  lfo.connect(lg); lg.connect(o1.frequency); lg.connect(o3.frequency);
  lfo.start(t); lfo.stop(t+dur+0.05);
  const nz=AC.createBufferSource(); nz.buffer=noiseBuf;
  const bp=AC.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=f*2.2; bp.Q.value=2.5;
  const ng=AC.createGain();
  ng.gain.setValueAtTime(0.14*vol,t); ng.gain.exponentialRampToValueAtTime(0.006*vol,t+0.14);
  nz.connect(bp); bp.connect(ng); ng.connect(g); nz.start(t); nz.stop(t+Math.min(dur,0.5));
  [o1,o2,o3].forEach(o=>{o.start(t);o.stop(t+dur+0.05);});
}
function pad(semis,t,dur,vol,dest){ if(!AC)return;
  semis.forEach(s=>{ const o=AC.createOscillator(),g=AC.createGain();
    o.type='triangle'; o.frequency.value=hz(s);
    g.gain.setValueAtTime(0.0001,t);
    g.gain.exponentialRampToValueAtTime(0.14*vol,t+0.6);
    g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(g); g.connect(dest||musicGain); o.start(t); o.stop(t+dur+0.05); }); }
function pluck(semi,t,dur,vol,dest){ if(!AC)return;
  const o=AC.createOscillator(),g=AC.createGain();
  o.type='sine'; o.frequency.value=hz(semi);
  g.gain.setValueAtTime(0.0001,t);
  g.gain.exponentialRampToValueAtTime(0.3*vol,t+0.012);
  g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g); g.connect(dest||musicGain); o.start(t); o.stop(t+dur+0.02); }
function perc(t,type,vol){ if(!AC)return;
  if(type==='kick'){ const o=AC.createOscillator(),og=AC.createGain();
    o.type='sine'; o.frequency.setValueAtTime(120,t);
    o.frequency.exponentialRampToValueAtTime(42,t+0.11);
    og.gain.setValueAtTime(0.5*vol,t); og.gain.exponentialRampToValueAtTime(0.001,t+0.16);
    o.connect(og); og.connect(musicGain); o.start(t); o.stop(t+0.18); return; }
  const nz=AC.createBufferSource(); nz.buffer=noiseBuf;
  const f=AC.createBiquadFilter(); f.type='highpass'; f.frequency.value=type==='hat'?7000:2600;
  const g=AC.createGain();
  g.gain.setValueAtTime((type==='hat'?0.09:0.16)*vol,t);
  g.gain.exponentialRampToValueAtTime(0.001,t+(type==='hat'?0.045:0.12));
  nz.connect(f); f.connect(g); g.connect(musicGain); nz.start(t); nz.stop(t+0.2); }
/* ---- recorded sound effects (SOUNDS, js/data/sounds.js, made by tools/build_sfx.py) ----
   All of them are fetched once sound is allowed, and kept decoded so they play at once.
   sndN counts every sound played: a key or tap that played none gets the menu's own
   click (menuSound). */
let sndN=0;
const SND_BUF={}, SND_DIR='assets/audio/sfx/';
/* how loud each one plays (they're all built to about the same loudness) */
const SOUND_VOL={menu_move:0.45,menu_tab:0.5,menu_confirm:0.55,menu_cancel:0.55,menu_toggle:0.5,menu_talkbox_advance:0.45,
  kick_hit:1,cant_do_that:0.6,buy:0.7,sell:0.7,pickup:0.65,drink:0.7,droplet:0.5,knock_on_door:0.8,open_door:0.6,close_door:0.6,
  battle_start:0.8,get_key_item:0.75,fish_jump:0.75,fish_churnin:0.6,catch_fish:1,
  fishing_start:0.5,fishing_casting:0.7,fishing_bite:0.6,fishing_set_the_hook:0.8,fishing_line_break:0.8,fishing_reeling:0.5,tituba_meow:0.8,
  tiny_tweet:0.8,tiny_songs:0.8,tiny_peckpeckpeck:0.8,tiny_disarmingtrill:0.8,tiny_wakeupcall:0.8,
  /* Kaitlyn's songs: her battle songs and field songs, each named for the song */
  sprout_strike:1.35,frog_lullaby:1.35,bramble_waltz:1.35,wasp_requiem:1.35,thorn_nocturne:1.35,harvest_hymn:1.35,
  growth_reprise:1.35,pest_ward:1.35,sun_shower:1.35,
  /* footsteps (footstep), the places' background sounds (updateAmbience) */
  grass_step:0.3,gravel_step:0.3,hardwood_step:0.3,carpet_step:0.35,thick_carpet_step:0.35,tile_step:0.3,wood_step:0.3,
  sand_step:0.3,light_snow_step:0.3,background_birds_chirping:0.2,background_forest_ambience:0.25,background_night:0.25,
  jump_in_water:0.7,enter_shop:0.55,correct_order:0.7,fail_level:0.7,cinematic_impact:0.8,crows:1.35};
/* a sound's key from a name, as build_sfx.py makes them ("Sprout Strike" -> sprout_strike) */
const KEY_AS={Wildcat:"Zoomies"};          /* (a move whose name changes in play keeps its key: 52-dracula.js) */
const soundKey=name=>(KEY_AS[name]||name).toLowerCase().replace(/[\s\-]+/g,'_');
/* While Kaitlyn plays one of her songs, the music steps back (to MUSIC_DUCK of its level)
   for that many seconds, then comes back. */
const MUSIC_DUCK=0.12;
let duckUntil=0;
function duckMusic(sec){
  const a=TRACKS[curTrack], k=curTrack; if(!a||!(sec>0)) return; sec/=paceK();
  duckUntil=performance.now()+sec*1000;
  fadeTo(a,trackVol(k)*MUSIC_DUCK);
  setTimeout(()=>{ if(performance.now()>=duckUntil-20&&curTrack===k) fadeTo(TRACKS[k]||a,trackVol(k)); },sec*1000);      /* (TRACKS[k]: a looped track may have handed over to its twin meanwhile; turning the old one back up left the music quiet till its next loop) */
}
function loadSounds(){
  if(!AC||loadSounds.on||typeof SOUNDS==='undefined') return; loadSounds.on=true;
  for(const k in SOUNDS) SOUNDS[k].files.forEach(file=>{
    fetch(SND_DIR+file+'.m4a').then(r=>{ if(!r.ok) throw 0; return r.arrayBuffer(); })
      .then(bf=>new Promise((res,rej)=>AC.decodeAudioData(bf,res,rej)))
      .then(buf=>{ /* skip the encoder's bit of silence at the very start */
        const d=buf.getChannelData(0); let pk=0; for(let i=0;i<d.length;i++) pk=Math.max(pk,Math.abs(d[i]));
        let s=0; while(s<d.length&&Math.abs(d[s])<pk*0.01) s++;
        SND_BUF[file]={buf,off:Math.max(0,s-48)/buf.sampleRate}; })
      .catch(()=>{}); });
}
/* play a sound (a random take, if it has several). vol: times its SOUND_VOL.
   Returns how long it lasts in seconds (0 if it can't play yet). */
const SND_LAST={};
/* sfxGate(key): how loud a sound plays, times (0 silences it: a battle move's usual sounds, as the
   effect tester sets them: usualVol) */
let sfxGate=null;
/* cat: the kind of sound it counts as (Settings > Sound), if not its own (sndCat); pan: -1 left to 1 right */
function sfx(key,vol=1,cat,pan=0){
  sndN++;
  if(sfxGate){ const m=sfxGate(key); if(!m) return 0; vol*=m; }
  const S=typeof SOUNDS!=='undefined'&&SOUNDS[key]; if(!AC||!S) return 0;
  let takes=S.files.filter(f=>SND_BUF[f]);
  if(takes.length>1) takes=takes.filter(f=>f!==SND_LAST[key]);       /* not the same take twice running */
  const file=takes[Math.floor(Math.random()*takes.length)]; if(!file) return 0;
  SND_LAST[key]=file;
  const B=SND_BUF[file], src=AC.createBufferSource(), g=AC.createGain();
  src.buffer=B.buf; g.gain.value=(SOUND_VOL[key]||0.6)*vol;
  const p=pan&&AC.createStereoPanner?AC.createStereoPanner():null; if(p){ p.pan.value=pan; src.connect(p); p.connect(g); } else src.connect(g);
  g.connect(catOut(cat||sndCat(key))); src.start(AC.currentTime,B.off);
  /* (a fight at 1.5x or 2x: a song or voice fades out as its move ends) */
  const len=B.buf.duration-B.off, pk=paceK(); if(pk>1&&len>0.9){ const t=AC.currentTime+len/pk, v=g.gain.value; g.gain.setValueAtTime(v,t-0.15); g.gain.linearRampToValueAtTime(0.0001,t); try{ src.stop(t+0.02); }catch(e){} }
  return len;
}
/* how long a sound lasts (s), without playing it: its takes once loaded, else its listed length */
function soundDur(key){
  const S=typeof SOUNDS!=='undefined'&&SOUNDS[key]; if(!S) return 0;
  const L=S.files.map(f=>SND_BUF[f]).filter(Boolean).map(b=>b.buf.duration-b.off);
  return L.length?Math.max(...L):S.dur||0;
}
/* a sound that repeats until stopped (one with SOUNDS[key].loop: just that exact span
   repeats, so there's no seam). Returns {set(vol,rate), stop()}, or null if it can't play
   yet. vol: times its SOUND_VOL; rate: playback speed (1 normal). */
function sfxLoop(key,vol=1,rate=1){
  sndN++;
  const S=typeof SOUNDS!=='undefined'&&SOUNDS[key], B=S&&SND_BUF[S.files[0]]; if(!AC||!B) return null;
  const src=AC.createBufferSource(), g=AC.createGain(), base=SOUND_VOL[key]||0.6;
  src.buffer=B.buf; src.loop=true; src.loopStart=B.off; src.loopEnd=B.off+(S.loop||B.buf.duration-B.off);
  g.gain.value=base*vol; src.playbackRate.value=rate;
  src.connect(g); g.connect(catOut(sndCat(key))); src.start(AC.currentTime,B.off);
  return {set(v,r,tc){ const t=AC.currentTime; g.gain.setTargetAtTime(base*v,t,tc||0.05); if(r) src.playbackRate.setTargetAtTime(r,t,0.05); },
          stop(){ const t=AC.currentTime; g.gain.setTargetAtTime(0,t,0.03); try{ src.stop(t+0.2); }catch(e){} }};
}
function blip(f,dur,vol,type){ sndN++; if(!AC)return;
  const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();
  o.type=type||'square'; o.frequency.value=f;
  g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.001,t+dur);
  o.connect(g); g.connect(fxOut()); o.start(t); o.stop(t+dur); }
/* water: a burst of filtered noise that falls away, over a little plop (vol 0..1) */
function splashSound(vol){
  sndN++; if(!AC||!noiseBuf) return;
  const t=AC.currentTime, v=vol||0.4;
  const nz=AC.createBufferSource(); nz.buffer=noiseBuf;
  const bp=AC.createBiquadFilter(); bp.type='bandpass'; bp.frequency.setValueAtTime(1800,t); bp.frequency.exponentialRampToValueAtTime(700,t+0.35); bp.Q.value=0.8;
  const g=AC.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(0.5*v,t+0.015); g.gain.exponentialRampToValueAtTime(0.0001,t+0.42);
  nz.connect(bp); bp.connect(g); g.connect(fxOut()||master); nz.start(t); nz.stop(t+0.45);
  const o=AC.createOscillator(); o.type='sine'; o.frequency.setValueAtTime(420,t); o.frequency.exponentialRampToValueAtTime(110,t+0.12);
  const og=AC.createGain(); og.gain.setValueAtTime(0.25*v,t); og.gain.exponentialRampToValueAtTime(0.0001,t+0.15);
  o.connect(og); og.connect(fxOut()||master); o.start(t); o.stop(t+0.16);
}
function thud(){ sndN++; if(!AC)return;
  const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();
  o.type='sine'; o.frequency.setValueAtTime(200,t);
  o.frequency.exponentialRampToValueAtTime(60,t+0.13);
  g.gain.setValueAtTime(0.4,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.2);
  o.connect(g); g.connect(fxOut()); o.start(t); o.stop(t+0.22); }
const THEME={prog:[[2,6,9],[-5,-1,2],[-1,2,6],[-3,1,4]]};
/* recorded themes, cross-faded */
const TRACKS={}; let curTrack=null, musicOn=false;
const TRACK_VOL={title:0.55,calm:0.42,battle:0.5,boss:0.55,graveyard_battle:0.5,graveyard_boss:0.55,home:0.55};
/* Late at night the field music fades away outdoors (MUSIC_NIGHT: over 9 PM to 10 PM, by the
   clock), leaving the background sounds and footsteps; in the house and the town's rooms it
   plays on. updateNightMusic keeps the playing track's level with the clock. */
const MUSIC_NIGHT=[21,22];
function nightMusicK(k){
  if(typeof G==='undefined'||!G||G.scene==='title'||typeof PLACES==='undefined'||k!==areaMusic()) return 1;
  if(typeof catGrim==='function'&&catGrim()) return 1;          /* (the lit graveyard's own music, whatever the hour: 93-catacombs.js) */
  if(typeof ambHere==='function'&&ambHere()?!ambMusicNight():G.indoors||(PLACES[G.area]&&PLACES[G.area].room)) return 1;      /* (where it fades is the ambience editor's to say) */
  return clamp((MUSIC_NIGHT[1]-G.clock/60)/(MUSIC_NIGHT[1]-MUSIC_NIGHT[0]),0,1);
}
/* (a place's own level for its music: the ambience editor's) */
const placeMusicK=k=>typeof ambMusicVol==='function'&&typeof G!=='undefined'&&G&&G.scene!=='title'&&typeof PLACES!=='undefined'&&k===areaMusic()?ambMusicVol():1;
const trackVol=k=>{ const v=trackVol0(k); return Number.isFinite(v)?v:(TRACK_VOL[k]||0.45)*volK(musicCat(k)); };          /* (one bad number in the sum mustn't silence everything) */
const trackVol0=k=>(TRACK_VOL[k]||0.45)*volK(musicCat(k))*nightMusicK(k)*placeMusicK(k)*(typeof scooterK==='function'?scooterK():1)*(typeof opMusicK==='function'?opMusicK():1)*(typeof hushK==='function'?hushK():1);
function updateNightMusic(){
  const a=TRACKS[curTrack]; if(!a||a._f||performance.now()<duckUntil) return;   /* (not mid-fade or turned down for a song) */
  const to=Math.min(1,trackVol(curTrack)), v=(a._v||0)+clamp(to-(a._v||0),-0.02,0.02);        /* (eased: the same tune may be softer in the next place) */
  if(Math.abs((a._v||0)-v)>0.0005&&(v===to||Math.abs((a._v||0)-v)>0.005)){ a._v=v; try{ a.volume=v; }catch(e){} }
  a.muted=!!a._cat&&volK(a._cat)===0||v<=0;          /* (where a track's volume can't be set, it's at least silent after 10 PM) */
}
function initMusic(){ musicOn=true; }
/* a track is fetched the first time it's wanted (there are a lot of them now); all
   loop but the victory fanfare */
/* where a track starts (seconds), and loops back to, if not its very beginning */
const TRACK_START={title:16};
const ONCE=['victory','calm_once'];          /* (played through once, then quiet) */
function trackFor(k){
  if(!TRACKS[k]&&ASSET_MUS[k]){ try{ const a=new Audio(ASSET_MUS[k]); a.volume=0; a._v=0; a._cat=musicCat(k); a.preload='auto'; TRACKS[k]=a;
    const st=TRACK_START[k];
    a.loop=!ONCE.includes(k)&&!st&&!loopOf(k);
    if(st) a.addEventListener('ended',()=>{ if(curTrack===k){ a.currentTime=st; const p=a.play(); if(p&&p.catch) p.catch(()=>{}); } });
    if(loopOf(k)) a.addEventListener('ended',()=>loopEnded(k,a));
  }catch(e){} }
  return TRACKS[k];
}
/* ---- Loops past the intro (js/data/loops.js, tools/find_loops.py, tools/loop-test.html) ----
   A track with a loop plays its intro once, then from its loop end goes back to its loop start
   instead of the very top. An audio element can't jump without a gap, so each such track has a
   twin: cued at the start a few seconds ahead, set going as the first reaches the end, crossfaded
   over the loop's xf (equal power; where a track's volume can't be set, as on iPhones, a straight
   cut), and then the two swap places (TRACKS[k] is always the one playing). */
const loopOf=k=>{ const L=typeof MUSIC_LOOPS!=='undefined'&&MUSIC_LOOPS[k]; return L&&!L.none&&L.end>L.start+5?L:null; };
const VOL_SETS=(()=>{ try{ const x=new Audio(); x.volume=0.5; return Math.abs(x.volume-0.5)<0.01; }catch(e){ return false; } })();
let HAND=null;                       /* a handover under way: {k,a,b,iv} */
function twinOf(k,a){
  if(!a._twin){ const b=new Audio(a.src); b.preload='auto'; b.loop=false; b._cat=a._cat; b._v=0; b.volume=0; b._twin=a; a._twin=b;
    b.addEventListener('ended',()=>loopEnded(k,b)); }
  return a._twin;
}
/* (a fallback: one that ran out without its handover, as in a tab in the background, goes back to the loop start) */
function loopEnded(k,el){ const L=loopOf(k); if(!L||curTrack!==k||TRACKS[k]!==el) return;
  try{ el.currentTime=L.start; const p=el.play(); if(p&&p.catch) p.catch(()=>{}); }catch(e){} }
function endHandover(){                 /* finish one at once (the music's changing) */
  const H=HAND; if(!H) return; HAND=null; clearInterval(H.iv);
  try{ H.a.pause(); }catch(e){} H.a._cued=false; if(H.a._f){ clearInterval(H.a._f); H.a._f=null; }
}
/* (the twin was running along silently, and isn't wanted after all) */
function unPre(a){ if(!a||!a._pre) return; a._pre=a._cued=false; const b=a._twin; if(b) try{ b.pause(); b.playbackRate=1; }catch(e){} }
function musicLoopTick(){
  const k=curTrack, a=TRACKS[k], L=loopOf(k); if(a&&a._pre&&a.paused&&!HAND) unPre(a); if(!a||!L||a.paused||HAND) return;
  const t=a.currentTime, xf=Math.max(0.02,L.xf||0.06), at=L.end-xf/2;
  if(t>L.end+0.25){ try{ a.currentTime=L.start+Math.min(t-L.end,1); }catch(e){} return; }   /* (past it already: a resumed track) */
  const b=twinOf(k,a);
  if(!a._cued&&t>at-5&&t<at-0.4){ try{ b.pause(); b.currentTime=Math.max(0,L.start-xf/2); }catch(e){} a._cued=true; }   /* (cued and buffered ahead) */
  /* (the twin runs along silently for the last second or so, and is nudged into step: an element takes a moment to get going, and the
     swap came that much late: the user, Dec 24) */
  if(a._cued&&!a._pre&&t>=at-1.5&&t<at-0.7&&L.start-xf/2>1.7){ a._pre=true; try{ b.muted=true; b.volume=0; b.currentTime=L.start-xf/2-(at-t); const p=b.play(); if(p&&p.catch) p.catch(()=>{ a._pre=false; }); }catch(e){} }
  if(a._pre&&!b.paused&&!b.seeking){ const d=(b.currentTime-(L.start-xf/2))-(a.currentTime-at); if(Math.abs(d)<0.6) try{ b.playbackRate=clamp(1-d*2.2,0.7,1.4); }catch(e){} }
  if(a._cued&&t>=at-0.35&&!a._sched){ a._sched=true; setTimeout(()=>{ a._sched=false; if(TRACKS[k]===a&&curTrack===k&&!a.paused) handover(k,a,b,L); },Math.max(0,(at-a.currentTime)*1000)); }
}
function handover(k,a,b,L){
  const xf=Math.max(0.02,L.xf||0.06), v=a._v||0, t0=performance.now();
  if(a._f){ clearInterval(a._f); a._f=null; }
  b._v=VOL_SETS?0:v; try{ b.volume=b._v; }catch(e){} b.muted=a.muted;
  try{ b.playbackRate=1; }catch(e){}
  const p=b.play(); if(p&&p.catch) p.catch(()=>{});
  TRACKS[k]=b; a._cued=false; a._pre=false;           /* (the new one's in charge from here: fades and levels go to it) */
  const H=HAND={k,a,b,iv:0};
  if(!VOL_SETS){ H.iv=setTimeout(()=>{ if(HAND===H) endHandover(); },30); return; }
  H.iv=setInterval(()=>{
    if(HAND!==H) return;
    const x=Math.min(1,(performance.now()-t0)/(xf*1000)), want=b._f?null:Math.min(1,trackVol(k)*(performance.now()<duckUntil?MUSIC_DUCK:1));   /* (still turned down, if a song is playing) */
    try{ a.volume=v*Math.cos(x*Math.PI/2); if(want!=null){ b._v=want*Math.sin(x*Math.PI/2); b.volume=b._v; } }catch(e){}
    if(x>=1){ if(want!=null){ b._v=want; try{ b.volume=want; }catch(e){} } endHandover(); }
  },15);
}
setInterval(musicLoopTick,40);
/* ---- Music that's stopped by itself (the user, Dec 31: the summer garden's just stopped as she walked about) ----
   A track can be stopped from outside the game: the sound going to another device (a TV or a controller with a speaker), a phone call, the
   browser dropping it, a stretch of it that never arrives. So once a second the one that should be playing is looked at: paused, it's set
   going again; standing still or broken for MUS_STILL looks running, it's thrown away and fetched afresh from where it was. Not on the title
   (the first press starts that one), nor while the game's out of sight. What was found is kept, the last few (localStorage kgs-music), to
   tell why next time. */
const MUS_STILL=3; let musSeen=null, musStill=0, musTries=0;
function musNote(why,a){ try{ const L=JSON.parse(localStorage.getItem('kgs-music')||'[]'); L.push({at:new Date().toISOString(),why,k:curTrack,t:+(a.currentTime||0).toFixed(1),err:a.error&&a.error.code+' '+a.error.message||0,ready:a.readyState,net:a.networkState,place:G&&G.area,clock:G&&Math.round(G.clock)}); localStorage.setItem('kgs-music',JSON.stringify(L.slice(-12))); }catch(e){} }
function musicWatch(){
  const k=curTrack, a=TRACKS[k]; if(!musicOn||!k||!a||HAND||document.hidden||typeof G==='undefined'||!G||G.scene==='title'){ musSeen=null; musStill=0; return; }
  if(ONCE.includes(k)&&(a.ended||a.paused)) return;                         /* (played through: meant to be quiet) */
  const t=a.currentTime, same=musSeen&&musSeen.a===a&&Math.abs(t-musSeen.t)<0.01; musSeen={a,t};
  if(!same&&!a.error){ musStill=0; if(!a.paused) musTries=0; }
  else musStill++;
  if(a.error||musStill>=MUS_STILL){
    if(musTries>=5){ if(musTries++<65) return; musTries=0; }                /* (can't be had just now, as with no network: again in a minute) */
    musTries++; musStill=0; musSeen=null; musNote(a.error?'broken':'stuck',a);
    unPre(a); const b=a._twin; [a,b].forEach(x=>{ if(!x) return; if(x._f){ clearInterval(x._f); x._f=null; } x._twin=null; try{ x.pause(); x.removeAttribute('src'); x.load(); }catch(e){} });
    delete TRACKS[k]; const n=trackFor(k); if(!n) return; const at=()=>{ try{ n.currentTime=t; }catch(e){} }; if(t>0){ if(n.readyState>=1) at(); else n.addEventListener('loadedmetadata',at,{once:true}); }
    const p=n.play(); if(p&&p.catch) p.catch(()=>{}); fadeTo(n,trackVol(k)); return; }
  if(a.paused){ if(!same) musNote('paused',a); const p=a.play(); if(p&&p.catch) p.catch(()=>{}); if(!a._f&&a._v<=0) fadeTo(a,trackVol(k)); } }
setInterval(musicWatch,1000);
/* The battle and boss themes start from the top with every fight. */
function restartTrack(k){ const a=TRACKS[k]; if(a&&curTrack!==k){ try{ a.currentTime=0; }catch(e){} } }
/* jump a track to its starting point (once it knows its length) */
function cueTrack(a,k){
  const st=TRACK_START[k]||0; if(!st) return;
  if(a.readyState>=1) a.currentTime=st; else a.addEventListener('loadedmetadata',()=>{ a.currentTime=st; },{once:true});
}
/* the music for where she is and the season: what the ambience editor says (js/data/ambience.js), or else the garden, the village, and the mountain (one theme for spring and summer,
   one for fall and winter); in the house, Home Sweet Home (its flute and backing in one: music_home);
   the Tipsy Toad its own (music_bar). The first spring garden and village themes (calm,
   spring_village_old) are kept on standby, for somewhere new later. */
function areaMusic(){
  if(openingOn()) return opMusic();                       /* (48-opening.js) */
  if(NIGHT1.on) return null;                              /* (50-dizzy.js: the first night) */
  if(endingOn()) return endMusic();                       /* (51-ending.js) */
  const own=typeof ambMusic==='function'?ambMusic():undefined; if(own!==undefined) return own;       /* (as set in the ambience editor; null: none) */
  const s=season();
  if(G.indoors&&G.area==='garden') return 'home';
  if(G.area==='bar') return 'bar';                       /* (the Tipsy Toad's own tune) */
  if(G.area==='town'||G.area==='square'||G.area==='graveyard'||G.area==='backlane'||(typeof PLACES!=='undefined'&&PLACES[G.area]&&PLACES[G.area].room)) return s+'_village';   /* (the beach: the garden's, for now) */
  if(G.area==='mountain'||G.area==='forest'||G.area==='deepwoods'||G.area==='den'||G.area==='swamp') return s==='spring'||s==='summer'?'springsummer_mountain':'fallwinter_mountain';   /* (the forest: the mountain's, for now) */
  return s+'_garden';
}
/* A fade keeps its own count of the level (a._v) instead of reading a.volume back: on
   iPhones and iPads a track's volume can't be set (it always reads 1), so a fade that
   watched it never ended and the old track never stopped. There the fades are cuts
   instead, and a Music level of 0 mutes (which they do allow). */
function fadeTo(a,target,done){
  if(!a) return;
  if(a._f) clearInterval(a._f);
  if(!Number.isFinite(a._v)) a._v=0;
  target=Number.isFinite(target)?Math.max(0,Math.min(1,target)):0; a.muted=!!a._cat&&volK(a._cat)===0||target<=0&&a===TRACKS[curTrack];
  a._f=setInterval(()=>{
    const d=target-a._v;
    if(Math.abs(d)<0.04){ a._v=target; clearInterval(a._f); a._f=null; }
    else a._v=Math.max(0,Math.min(1,a._v+Math.sign(d)*0.04));
    try{ a.volume=a._v; }catch(e){}
    if(!a._f&&done) done();
  },40);
}
/* resume: back to a track where it was left (the fight's music after a song or a Pep Rally
   in it), not from the top */
/* the music of the fight that's on: what it began with (a pest's own: PESTS' music), or what it changed to since (fightTrack); no fight: where she is */
const fightMusic=()=>typeof B!=='undefined'&&B?(B.music!==undefined?B.music:B.boss?'boss':'battle'):areaMusic();
function fightTrack(k,resume){ if(typeof B!=='undefined'&&B) B.music=k; setMusic(k,resume); }
function setMusic(mode,resume){
  if(mode===curTrack) return;
  endHandover();
  const old=TRACKS[curTrack]; unPre(old);
  if(old) fadeTo(old,0,()=>{ try{old.pause();}catch(e){} });
  curTrack=mode;
  const a=trackFor(mode);
  if(a){ try{ a.volume=0; a._v=0; if(!resume){ if(musicCat(mode)==='bmusic') a.currentTime=0; cueTrack(a,mode); } const p=a.play(); if(p&&p.catch) p.catch(()=>{}); }catch(e){}
         fadeTo(a,trackVol(mode)); }
}
