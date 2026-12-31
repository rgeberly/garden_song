/* ================================================================
   AMBIENCE: what each place sounds like
   js/data/ambience.js (AMBIENCE, written by tools/ambience-editor.html) says what plays where, when and how
   loud; this mixes it. The editor loads this same file, so what it plays is what the game plays: the
   first part here knows nothing of the game (ambMix works out the levels, ambPlayer plays them), the second
   part feeds it where Kaitlyn is.
   A place: {music:{spring:'spring_garden',...} (null: none), mvol (times the track's own level), mnight (it fades
   away late in the evening), layers:[...]}. A layer:
     sound    its key: one of AMB_SOUNDS (the ambience's own: tools/build_ambience.py) or SOUNDS
     vol, pan how loud (0 to 1 and a bit), and where from: -1 left, 1 right
     when     'day', 'night' (both follow the season's sunset), 'always', or 'hours' with from, to and fade (hours;
              the day runs 6 to 26, 2 AM)
     seasons  the ones it plays in (all, if missing); weather: {kind: how much} (1, if missing)
     muffle   0 to 1: as heard through a wall
     spot     {pts:[[x,y],...], near, far, pan}: it comes from there (a point, or along a line, as a stream's),
              in the place's px: full within near of Kaitlyn, gone by far, and pans as she passes by (pan 0 to 1)
     every    [least, most] seconds: now and then, not all the time; wander: how far its pan strays each time
     off      kept, but not playing
   ================================================================ */
const AMB_SEASONS=['spring','summer','fall','winter'], AMB_RISE=6, AMB_SETS={spring:18,summer:19,fall:18,winter:17};
const ambClamp=(v,a,z)=>v<a?a:v>z?z:v;
/* how much of a layer its hours let through at hour hr (6 to 26), the sun setting at set: the day's sounds come in over the
   half hour after sunrise and go over the hour round sunset; the night's come in over the hour after it */
function ambWhen(L,hr,set){
  if(L.when==='day') return ambClamp((hr-AMB_RISE)*2,0,1)*ambClamp((set+0.5-hr),0,1);
  if(L.when==='night') return ambClamp(hr-set,0,1);
  if(L.when==='hours'){ const f=Math.max(0.02,L.fade||0), a=L.from, z=L.to; if(a===undefined||z===undefined) return 1;
    const on=(x,y)=>ambClamp((hr-x)/f+0.5,0,1)*ambClamp((y-hr)/f+0.5,0,1); const A=a<=6?-99:a, Z=z>=26?99:z;      /* (its fades centred on from and to; from the start of the day, or to the end: none) */
    return a<=z?on(A,Z):Math.max(on(-99,Z),on(A,99)); }                  /* (from late to early: round the night) */
  return 1;
}
/* how near she is to a spot: {k: 0 to 1, pan: -1 to 1, d, at} */
function ambSpot(S,x,y){
  let d=1e9, at=S.pts[0]; const P=S.pts;
  for(let i=0;i<P.length;i++){ const [ax,ay]=P[i]; let bx=ax, by=ay;
    if(i+1<P.length){ const [cx,cy]=P[i+1], vx=cx-ax, vy=cy-ay, q=ambClamp(((x-ax)*vx+(y-ay)*vy)/(vx*vx+vy*vy||1),0,1); bx=ax+vx*q; by=ay+vy*q; }
    const e=Math.hypot(x-bx,y-by); if(e<d){ d=e; at=[bx,by]; } }
  const near=S.near||0, far=Math.max(near+1,S.far||200), u=ambClamp((d-near)/(far-near),0,1);
  return {k:Math.pow(1-u,1.7), pan:ambClamp((at[0]-x)/(near*0.5+far*0.5),-1,1)*(S.pan===undefined?0.8:S.pan)*ambClamp(d/(near||1),0,1), d, at};
}
/* every layer of a place as it is now: ctx {hour, season, weather, x, y, sunset}. [{id, L, vol, pan, why}]: id steady from place
   to place (so a sound both have plays on), why it can't be heard, if it can't */
function ambMix(place,ctx){
  const set=ctx.sunset||AMB_SETS[ctx.season]||18, seen={};
  return (place&&place.layers||[]).map(L=>{
    const n=seen[L.sound]=(seen[L.sound]||0)+1, id=L.sound+(n>1?'#'+n:''); let vol=L.vol, pan=L.pan||0, why='';
    if(L.off){ vol=0; why='off'; }
    else if(L.seasons&&!L.seasons.includes(ctx.season)){ vol=0; why='season'; }
    else { const w=L.weather&&L.weather[ctx.weather]; if(w!==undefined) vol*=w; if(!vol) why='weather';
      const t=ambWhen(L,ctx.hour,set); vol*=t; if(!t&&!why) why='hour';
      if(L.spot&&L.spot.pts&&L.spot.pts.length){ const s=ambSpot(L.spot,ctx.x,ctx.y); vol*=s.k; pan=ambClamp(pan+s.pan,-1,1); if(!s.k&&!why) why='far'; } }
    return {id,L,vol,pan,why};
  });
}
/* the sounds themselves. get(key): {buf, at, loop} (where in it the sound starts, how long it goes round; loop null for one
   that plays once), or null while it's still loading */
function ambPlayer(ac,out,get){
  const V={};
  /* (always in stereo, so a mono sound in the middle is as loud as it'd be without one) */
  const panner=()=>{ if(!ac.createStereoPanner) return null; const p=ac.createStereoPanner(); p.channelCount=2; p.channelCountMode='explicit'; return p; };
  function chain(a){ const g=ac.createGain(), f=ac.createBiquadFilter(), p=panner(); f.type='lowpass'; f.frequency.value=cut(a.L.muffle); if(p) p.pan.value=a.pan;
    g.gain.value=0; f.connect(p||g); if(p) p.connect(g); g.connect(out); return {g,f,p}; }
  const cut=m=>m>0?20000*Math.pow(0.02,m):22000;                  /* (20 kHz down to 400 Hz) */
  function start(a){ const S=get(a.L.sound); if(!S) return null; const c=chain(a);
    if(a.L.every) return Object.assign(c,{vol:-1,next:ac.currentTime+Math.random()*a.L.every[0],key:a.L.sound,once:true});
    const src=ac.createBufferSource(); src.buffer=S.buf; src.loop=true; src.loopStart=S.at; src.loopEnd=S.at+(S.loop||S.buf.duration-S.at); src.connect(c.f); src.start(0,S.at+Math.random()*Math.min(5,(S.loop||S.buf.duration)*0.5));
    return Object.assign(c,{src,vol:-1,key:a.L.sound}); }
  function strike(v,a){ const S=get(a.L.sound); if(!S) return; const src=ac.createBufferSource(), p=panner(), g=ac.createGain(); src.buffer=S.buf; const w=a.L.wander||0;
    if(p){ p.pan.value=ambClamp((Math.random()*2-1)*w,-1,1); src.connect(p); p.connect(g); } else src.connect(g); g.gain.value=0.75+Math.random()*0.35; g.connect(v.f); src.start(0,S.at); }
  function stop(id){ const v=V[id]; if(!v) return; delete V[id]; try{ v.g.gain.setTargetAtTime(0,ac.currentTime,0.05); if(v.src) v.src.stop(ac.currentTime+0.4); }catch(e){} setTimeout(()=>{ try{ v.g.disconnect(); }catch(e){} },900); }
  return {
    voices:V, stop, stopAll(){ Object.keys(V).forEach(stop); },
    /* list: what ambMix gives; tc: how quickly they move to it (s) */
    set(list,tc=0.4){ const now=ac.currentTime, here=new Set();
      list.forEach(a=>{ let v=V[a.id]; here.add(a.id);
        if(v&&(v.key!==a.L.sound||v.once!==(a.L.every?true:undefined))){ stop(a.id); v=null; }
        if(!v){ if(!(a.vol>0.0005)) return; v=start(a); if(!v) return; V[a.id]=v; }
        if(Math.abs(v.vol-a.vol)>0.0005){ v.g.gain.setTargetAtTime(a.vol,now,tc); v.vol=a.vol; v.quiet=a.vol>0.0005?0:now; }
        if(v.p&&v.pan!==a.pan){ v.p.pan.setTargetAtTime(a.pan,now,0.15); v.pan=a.pan; }
        const m=a.L.muffle||0; if(v.muffle!==m){ v.f.frequency.setTargetAtTime(cut(m),now,0.1); v.muffle=m; }
        if(v.once&&v.vol>0.0005&&now>=v.next){ strike(v,a); const [x,y]=a.L.every; v.next=now+x+Math.random()*Math.max(0,y-x); }
        if(v.quiet&&now-v.quiet>4) stop(a.id); });
      Object.keys(V).forEach(id=>{ if(here.has(id)) return; const v=V[id]; if(v.vol!==0){ v.g.gain.setTargetAtTime(0,now,tc); v.vol=0; v.quiet=now; } else if(now-v.quiet>4) stop(id); }); } };
}
/* the ambience's own recordings (AMB_SOUNDS), fetched when they're first wanted and let go a while after, as they're long:
   each is padded at both ends with its own loop going round, so it's seamless wherever a browser starts it */
const AMB_DIR='assets/audio/ambience/', AMB_PAD=0.1;
function ambLoader(ac,root=''){
  const B={};
  return {B, get(key){ const S=typeof AMB_SOUNDS!=='undefined'&&AMB_SOUNDS[key], now=Date.now(); if(!S) return null; let b=B[key];
      if(!b||b.v!==S.v||(b.failed&&now-b.failed>5000)){ b=B[key]={v:S.v}; fetch(root+AMB_DIR+key+'.m4a'+(S.v?'?v='+S.v:'')).then(r=>{ if(!r.ok) throw 0; return r.arrayBuffer(); }).then(f=>new Promise((ok,no)=>ac.decodeAudioData(f,ok,no)))
          .then(buf=>{ b.got={buf,at:S.loop?AMB_PAD:0,loop:S.loop||null}; }).catch(()=>{ b.failed=Date.now(); }); }
      b.used=now; return b.got||null; },
    tidy(){ const now=Date.now(); for(const k in B) if(B[k].got&&now-B[k].used>90000) delete B[k]; } };
}

/* ---------- in the game ---------- */
if(typeof AMB_MUSIC!=='undefined'&&typeof ASSET_MUS!=='undefined') for(const k in AMB_MUSIC) ASSET_MUS[k]=AMB_MUSIC[k].file;      /* (music added in the editor) */
const ambPlace=()=>G.indoors?'house':G.area;
const ambHere=()=>typeof AMBIENCE!=='undefined'?AMBIENCE.places[ambPlace()]||null:null;
let AMB_LOAD=null, AMB_PLAY=null, ambAt=0;
/* (rain goes on through a fight; the birds and the rest stop. Both are quieter in the menus) */
function ambScene(L){ const sc=G.scene;
  if(L.sound==='rain') return sc==='title'?0:sc==='rhythm'||sc==='sleep'?0.25:['world','battle','fishing'].includes(sc)?1:0.6;
  return sc==='world'||sc==='story'?1:sc==='fishing'?0.8:['sys','calendar','shop','menu','ask','levelup'].includes(sc)?0.5:0; }
const ambCtx=()=>({hour:G.clock/60,season:season(),weather:wxKey(),x:G.player.x,y:G.player.y+9,sunset:sunsetHour()});
function updateAmbience(){
  if(!AC) return; const now=performance.now(); if(now-ambAt<90&&now>=ambAt) return; ambAt=now;
  if(!AMB_PLAY){ AMB_LOAD=ambLoader(AC);
    AMB_PLAY=ambPlayer(AC,catOut('weather'),key=>{ if(typeof AMB_SOUNDS!=='undefined'&&AMB_SOUNDS[key]) return AMB_LOAD.get(key);
      const S=typeof SOUNDS!=='undefined'&&SOUNDS[key], f=S&&S.files[Math.floor(Math.random()*S.files.length)], b=f&&SND_BUF[f]; return b?{buf:b.buf,at:b.off,loop:S.loop||null}:null; }); }
  const list=G.area==null||G.scene==='title'||typeof WAY!=='undefined'&&WAY?[]:ambMix(ambHere(),ambCtx()).filter(a=>a.L.sound!=='thunder'&&(!opQuiet()||a.L.sound==='rain'));
  list.forEach(a=>{ a.vol*=(NIGHT1.hush?0:1)*ambScene(a.L)*(typeof hushK==='function'?hushK():1)*(a.L.sound==='rain'&&opWxNow()?OP.wet:1); }); AMB_PLAY.set(list); AMB_LOAD.tidy();
}
/* thunder comes with the lightning (22-weather.js), as loud as the place's own layer says: {vol, pan}, or null for none */
function ambThunder(){ const a=ambHere()&&ambMix(ambHere(),ambCtx()).find(a=>a.L.sound==='thunder'); if(!a||!(a.vol>0)) return null;
  return {vol:a.vol,pan:ambClamp(a.pan+(Math.random()*2-1)*(a.L.wander||0),-1,1),muffle:a.L.muffle||0}; }
/* the music for where she is, this season; undefined if nothing's said about it */
function ambMusic(){ const P=ambHere(); return P&&P.music?P.music[season()]:undefined; }
const ambMusicVol=()=>{ const P=ambHere(); return P&&P.mvol!==undefined?P.mvol:1; };
const ambMusicNight=()=>{ const P=ambHere(); return !!(P&&P.mnight); };
