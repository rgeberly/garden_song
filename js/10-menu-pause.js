/* ================================================================
   PAUSE MENU: party, status, skills, items, gear, lore, settings, save
   ================================================================ */
/* ---------- field songs ----------
   Picking one closes the menu and Kaitlyn plays it out in the garden: her flute
   animation from battle, the song's own effect over the garden, and its work done
   partway through it (CAST_HIT). With a recording she plays it through first: the effect
   starts at G.cast.fxFrom, so its work is done as the song ends. The clock waits meanwhile.
   Growth Reprise can be played once a day. */
const CAST_MS=2400, CAST_HIT=1300, REPRISE_SHARE=0.2;
const fieldUsable=f=>f.id!=='reprise'||G.daily.reprise!==G.day;
/* the pests where she is: the garden's, or that map's own (roamList); null where there never are any */
const pestsHere=()=>G.indoors?null:G.area==='garden'?G.pests:ROAM_MAX[G.area]?roamList():null;
const WARD_WHERE={garden:"the garden",mountain:"the mountain",forest:"the forest",deepwoods:"the deep woods",beach:"the beach",trail:"the trail"}, WARD_QUIET=12000;
function castField(f){
  const ward=f.id==='ward';                /* (Pest Ward works on any map with pests, the rest are the garden's: the user, Dec 16) */
  if(G.indoors){ say("Play field songs outdoors."); sfxAt('cant_do_that'); return; }
  if(ward&&!(pestsHere()||[]).length){ say("There are no pests here to drive off."); sfxAt('cant_do_that'); return; }
  if(G.poolSeq||G.swim||G.suit&&!(ward&&G.area==='beach')){ say(G.suit&&!G.swim&&!G.poolSeq?"Not in her swimsuit!":"Not while swimming!"); sfxAt('cant_do_that'); return; }
  if(!fieldUsable(f)){ say("Growth Reprise is spent for today. Try again tomorrow!"); sfxAt('cant_do_that'); return; }
  if(G.player.mp<mpCost({...f,song:true},'kaitlyn')){ say("Not enough Music Points."); sfxAt('cant_do_that'); return; }
  G.player.mp-=mpCost({...f,song:true},'kaitlyn');
  if(f.id==='reprise') G.daily.reprise=G.day;
  /* its own recording (sfx/<song name>): she plays it through, the music stepping back, and
     its effect plays last (from fxFrom), its work done just as the song ends */
  const len=sfx(soundKey(f.name)), fxFrom=Math.max(0,len*1000-CAST_HIT);
  G.cast={id:f.id,t:0,hit:false,fxFrom,ms:fxFrom+CAST_MS}; G.scene='world'; padVec={x:0,y:0};
  if(len) duckMusic(len);
  else if(AC){ flute(9,AC.currentTime,.5,.6); flute(14,AC.currentTime+.24,.5,.6); flute(18,AC.currentTime+.48,.7,.6);
          flute(21,AC.currentTime+.8,.9,.5); }
}
function castHit(id){
  if(id==='reprise'){
    let n=0;
    plots.forEach(p=>{ if(active(p)&&p.sp&&p.stage<3){ setGrowth(p,p.growth+plantNeed(p)*REPRISE_SHARE*songMul()); n++; } });
    say("Growth Reprise: +20% growth to "+n+" plant"+(n===1?"":"s")+".");
  } else if(id==='ward'){
    const L=pestsHere()||[], n=L.length; L.length=0; if(G.area!=='garden') G.mtnT=Math.max(G.mtnT||0,WARD_QUIET);     /* (and none turn up for a little while) */
    say("Pest Ward: "+n+" pest"+(n===1?"":"s")+" fled "+(WARD_WHERE[G.area]||"the place")+".");
  } else {
    let n=0, back=0;
    plots.forEach(p=>{ if(!active(p)) return;
      if(p.dead&&p.deadSp){ Object.assign(p,{sp:p.deadSp,deadSp:null,dead:false,stage:0,growth:0,health:100,sungDay:0,fullDay:0}); back++; }
      else if(p.sp){ p.health=100; n++; } });
    say("Sun Shower: "+n+" plant"+(n===1?"":"s")+" refreshed"+(back?", "+back+" ruined one"+(back===1?"":"s")+" sprouting again":"")+".");
  }
  autoSave();
}
/* while a field song plays she stands still; returns true until it's over */
function updateCast(dt){
  const c=G.cast; if(!c) return false;
  c.t+=dt;
  if(!c.hit&&c.t>=(c.fxFrom||0)+CAST_HIT){ c.hit=true; castHit(c.id); }
  if(c.t>=(c.ms||CAST_MS)) G.cast=null;
  if(G.msgT>0) G.msgT-=dt;
  return true;
}
/* the song's effect, in garden px (drawn inside the garden's zoom) */
function drawCastFx(cam){
  /* its effect takes CAST_MS from fxFrom (the end of the song); the notes float up all along */
  const c=G.cast, k=clamp((c.t-(c.fxFrom||0))/CAST_MS,0,1), fx=c.t>=(c.fxFrom||0), P=G.player, kx=P.x-cam.x, ky=P.y-cam.y;
  /* notes floating up from the flute */
  for(let i=0;i<5;i++){ const p=(c.t/900+i/5)%1;
    const nx=kx+14+Math.sin(p*6+i)*10+p*16, ny=ky-46-p*44;
    if(FX2) glowAt(nx,ny-2,7,'#ffd860',Math.sin(p*Math.PI)*0.6);
    noteGlyph(b,Math.round(nx),Math.round(ny),i%2?'#ffe08a':'#fff6d8',Math.sin(p*Math.PI)); }
  if(!fx) return;                          /* the song's own effect waits for its end */
  if(c.id==='reprise'){
    /* a green wave rolls out across the garden, and every plant sends up sparks */
    const r=k*560;
    if(FX2){ const P=[]; for(let j=0;j<=48;j++){ const a=j/48*TAU; P.push([kx+Math.cos(a)*r,ky+Math.sin(a)*r*0.62]); } glowPath(P,'#8fe07a',3,Math.max(0,1-k)*0.8); }
    else { b.globalAlpha=Math.max(0,1-k)*0.5; b.strokeStyle='#8fe07a'; b.lineWidth=5;
      b.beginPath(); b.ellipse(kx,ky,r,r*0.62,0,0,7); b.stroke(); b.globalAlpha=1; }
    if(G.area==='garden') plots.forEach(p=>{ if(!active(p)||!p.sp) return;
      for(let i=0;i<6;i++){ const q=(c.t/700+i/6+p.x*0.01)%1, a=i*1.05+c.t/300;
        b.globalAlpha=Math.sin(q*Math.PI)*Math.min(1,k*3);
        const sx=p.x-cam.x+Math.cos(a)*(6+q*8), sy=p.y-cam.y-q*36, col=i%2?'#8fe07a':'#e8ffb0';
        if(FX2) glowAt(sx,sy,4,col,b.globalAlpha); else px(b,Math.round(sx),Math.round(sy),3,3,col); } });
    b.globalAlpha=1;
  } else if(c.id==='ward'){
    /* golden rings ripple outward from her */
    for(let i=0;i<3;i++){ const q=clamp(k*1.6-i*0.25,0,1); if(q<=0||q>=1) continue;
      if(FX2){ const P=[]; for(let j=0;j<=48;j++){ const a=j/48*TAU; P.push([kx+Math.cos(a)*q*520,ky-10+Math.sin(a)*q*330]); } glowPath(P,i%2?'#fff0a0':'#ffc83a',4-i,(1-q)*0.9); continue; }
      b.globalAlpha=(1-q)*0.8; b.strokeStyle=i%2?'#fff0a0':'#ffc83a'; b.lineWidth=6-i;
      b.beginPath(); b.ellipse(kx,ky-10,q*520,q*330,0,0,7); b.stroke(); }
    b.globalAlpha=1;
  } else {
    /* a sun shower: slanting rain lit gold, with shafts of light */
    const vw=viewWW(), vh=VIEW_H/ZV, a=Math.sin(Math.min(1,k*1.3)*Math.PI)*0.9;
    b.globalAlpha=a*0.18; b.fillStyle='#fff3c0';
    for(let i=0;i<4;i++){ const x0=cam.x*0+i*vw/3-40;
      b.beginPath(); b.moveTo(x0,0); b.lineTo(x0+60,0); b.lineTo(x0+180,vh); b.lineTo(x0+110,vh); b.fill(); }
    b.globalAlpha=a*0.75; b.strokeStyle='#d8eeff'; b.lineWidth=1.5;
    for(let i=0;i<70;i++){ const x=(i*53.3+c.t*0.12)%(vw+60)-30, y=(i*97.1+c.t*0.55)%(vh+40)-20;
      b.beginPath(); b.moveTo(x,y); b.lineTo(x-4,y+11); b.stroke(); }
    b.globalAlpha=1;
  }
}
/* ---------- food ---------- */
const cropList=()=>SPECIES_ORDER.filter(s=>G.crops[s]>0).sort((a,z)=>sellPrice(a)-sellPrice(z)||SPECIES_ORDER.indexOf(a)-SPECIES_ORDER.indexOf(z));   /* by worth (the user, Dec 21) */
/* eat one harvested crop for its effect (EAT in 01-content.js); its HP and MP go to
   party member id (Kaitlyn unless said), as shares of their max. Returns what it did, as text. */
function applyFood(sp,id){
  id=id||'kaitlyn';
  const e=EAT[sp]||{}, M=member(id);
  G.crops[sp]--; if(G.crops[sp]<=0) delete G.crops[sp];
  if(e.hp) M.hp=Math.min(M.maxhp,M.hp+pctOf(M.maxhp,e.hp));
  if(e.mp) M.mp=Math.min(memberMaxMp(id),M.mp+pctOf(memberMaxMp(id),e.mp));
  if(e.speed) G.coffeeT=Math.max(G.coffeeT,e.speed);      /* (Perky Step, as coffee gives: it was a weaker lift of its own, Quick Feet, until Dec 24) */
  if(e.calm){ G.calmT=Math.max(G.calmT,e.calm); G.lureT=0; }
  if(e.lure){ G.lureT=Math.max(G.lureT,e.lure); G.calmT=0; }
  return eatText(sp);
}
function eatCrop(sp,id){
  if(!(G.crops[sp]>0)) return;
  id=id||'kaitlyn';
  say(PARTY_INFO[id].name+" ate a "+SPECIES[sp].name+": "+applyFood(sp,id)+".");
  if(!(sfxAt('eat')>0)&&AC){ blip(620,0.06,0.1,'sine'); flute(9,AC.currentTime+.06,.25,.4); }
  autoSave();
}

/* ---------- the menu ----------
   Classic blue windows: a page on the left, the tabs stacked down the right with the
   day, time and purse under them. The menu opens on its main screen (the party, this
   season's calendar and where she is), which stays up while the cursor moves down the
   tabs (up/down, or tap one); A (or a second tap) opens the highlighted tab. Status,
   Skills and Equip first ask whose page (the cursor moves onto the party on the main
   screen: sys.focus 'who'); on a page, left/right (or the arrows by the name) goes to
   the next member, in party order. B steps back a level at a time, and from the tabs
   closes the menu. */
let sys={tab:0,idx:0,focus:'tabs',who:0,top:0};
const SYSTABS=['Items','Skills','Equip','Status','Skill Tree','Heartwood','Party','Map','Lore','Settings','Save'];   /* (Skill Tree and Heartwood: 44-trees.js) */
const SAVE_ACTIONS=["Copy save code","Paste a save code","Save now","Quit to title"];
const SYSW={page:{x:8,y:8,w:256,h:464}, tab:{x:270,y:8,w:84,h:35,step:39}, info:{x:270,y:322,w:84,h:150}};
const sysTab=()=>SYSTABS[sys.tab];
const onHome=()=>sys.focus==='tabs'||sys.focus==='who'||sys.focus==='sing';
/* rows start this far down the page (Status, Skills and Equip have a portrait above them) */
const pageRowsY=()=>pagesWho()?92:sysTab()==='Party'?44:sysTab()==='Lore'&&sys.lore==='songs'&&!sys.loreSel?68:basketPage()?basketTop():48;   /* (Song Scores: room for Flute Mastery) */
function openSys(){ if(G.cast) return; G.code=exportCode();
  sys={prune:false,tab:0,idx:0,focus:'tabs',who:Math.max(0,memberOrder().indexOf('kaitlyn')),top:0}; G.scene='sys'; }
/* the Settings page: each row a choice that A (or left/right) steps through */
const SETTINGS=[{id:'diff',name:"Difficulty",opts:DIFF_ORDER,label:v=>DIFFICULTY[v].name,
  about:v=>DIFFICULTY[v].about,get:()=>G.diff,set:v=>{ G.diff=v; }},
  {id:'run',name:"Running",opts:RUN_ORDER,label:v=>HB(RUN_MODES[v]),
   about:v=>HB({hold:"Hold B to run, let go to walk.",walk:"Run all the time; hold B to slow to a walk.",toggle:"Press B to switch between running and walking."}[v]),
   get:()=>G.runMode,set:v=>{ G.runMode=v; G.runOn=false; }},
  /* opens the Sound window (soundRows); left/right mutes and unmutes everything at once */
  {id:'sound',name:"Sound",opens:'sound',opts:['on','muted'],label:v=>v==='muted'?"Muted":"On",
   about:v=>(v==='muted'?"Everything is silent for now. ":"Music and sounds, each kind on its own. ")+(HT("Tap again to set each one.","")),
   get:()=>VOL.mute?'muted':'on',set:v=>setVolume('mute',v==='muted'?1:0)},
  /* opens the Special Effects window (gfxRows in 21-hd.js); left/right steps through its presets */
  {id:'gfx',name:"Special Effects",opens:'gfx',get opts(){ return GFX_ORDER; },label:v=>GFX_PRESET_NAME[v],
   about:v=>"Depth blur, bloom, sunbeams and more. "+(HT("Tap again to set each one.","")),
   get:()=>gfxPreset(),set:v=>gfxApplyPreset(v)},
  /* how big the words are (fontPx, 00-core.js; kept on this device, not in the save) */
  {id:'text',name:"Text size",opts:['normal','large','larger'],label:v=>({normal:"Normal",large:"Large",larger:"Larger"})[v],
   about:v=>v==='normal'?"The words at their first size.":v==='large'?"Smaller words drawn bigger, easier to read on a phone.":"Bigger still. A few long lines may squeeze.",
   get:()=>TEXT_SIZE,set:v=>setTextSize(v)},
  /* the wide screen (SCREEN_MODE, 00-core.js) */
  {id:'screen',name:"Screen",opts:['portrait','landscape','auto'],label:v=>({portrait:"Portrait",landscape:"Landscape",auto:"Auto"})[v],
   about:v=>v==='portrait'?"Tall, made for a phone.":v==='landscape'?"Wide, for a TV or monitor: the map fills the screen.":"Wide when the window is, tall when it isn't.",
   get:()=>SCREEN_MODE,set:v=>setScreenMode(v)},
  /* the map's zoom (MAP_ZOOM, 00-core.js) */
  {id:'zoom',name:"Map zoom",level:true,get opts(){ return Array.from({length:zoomMax()*10-5},(_,i)=>60+i*10); },label:v=>v+"%",
   about:()=>padOn()?PADCH.l1+" + right stick: zoom. Right stick: look around. Press it in for 100%.":IS_TOUCH?"Two fingers zoom the map. Drag one to look around.":"+ and −, or the mouse wheel. 0 for 100%. Drag the map to look around.",
   get:()=>clamp(Math.round(MAP_ZOOM*10)*10,60,zoomMax()*100),set:v=>setZoom(v/100)},
  /* how fast fights run (BATTLE_PACE, 12-battle.js; the button in a fight too) */
  {id:'pace',name:"Battle speed",get opts(){ return PACES; },label:v=>v+"x",
   about:v=>(v===1?"Fights at their usual speed.":"Fights run "+v+" times as fast.")+" There's a button for it in a fight too.",
   get:()=>BATTLE_PACE,set:v=>setPace(v)},
  /* which symbols the controller hints show (40-gamepad.js) */
  {id:'pad',name:"Controller",get opts(){ return PAD_STYLES; },label:v=>PAD_STYLE_NAME[v],
   about:v=>(padFound()?"Connected. ":"Connect one and press a button. ")+"The button symbols shown while you play with it.",get:()=>PAD_STYLE,set:v=>setPadStyle(v)},
  /* (Confirm button, which swapped cross and circle, is gone: Controls does it and more; the user, Dec 22. setPadSwap is still read from an old kgs-padswap) */
  /* which key or button does what (74-controls.js: ctlRows) */
  {id:'controls',name:"Controls",opens:'controls',grip:true,opts:[],label:()=>"",about:()=>"Which key or button does what, on a keyboard and on a controller.",get:()=>null,set:()=>{}},
  {id:'grip',name:"Flute grip",grip:true,opts:[],label:()=>"",about:()=>"How to hold a controller like a flute for the songs. A picture.",get:()=>null,set:()=>{}},
  {id:'cap',name:"FPS limit",get opts(){ return fpsCaps(); },label:v=>v?String(v):"Full ("+REFRESH_HZ+")",
   about:v=>(v?"Every "+(capEvery(v)===2?"other":capEvery(v)===3?"third":"fourth")+" frame of this screen's "+REFRESH_HZ+" a second, so they come evenly. "+(v<=40?"Easiest on the battery.":"Smooth, and easier on the battery."):"Every frame this screen shows ("+REFRESH_HZ+" a second)."),
   get:()=>fpsCapShown(),set:v=>setFpsCap(v)},
  {id:'fps',name:"Show FPS",opts:['off','on'],label:v=>v==='on'?"On":"Off",about:()=>"Frames a second, a small number in the corner.",get:()=>SHOW_FPS?'on':'off',set:v=>setShowFps(v==='on')},
  /* how late this device plays sound (RHYTHM_LAG, 11-rhythm.js): left/right nudge it, A tap along to set it */
  {id:'lag',name:"Rhythm timing",calib:true,level:true,opts:Array.from({length:61},(_,i)=>-100+i*5),
   label:v=>(v>0?"+":"")+v+" ms",
   about:v=>"For the rhythm game, if notes feel early or late."+HT(" Tap the name to tap along and set it.",""),
   get:()=>clamp(Math.round(RHYTHM_LAG/5)*5,-100,200),set:v=>setLag(v)}];
/* (Return to Home was here until Dec 26, 2026: she travels by her map now, 106-world-map.js) */
/* a volume row: 0 (off) to 10, kept in this browser rather than the save (setVolume). Changing
   one plays a sound of its kind at the new level (VOL_SAMPLE; the menu's own click does for menus) */
const VOL_SAMPLE={battle:['kick_hit',0.8],weather:['droplet',1],steps:['grass_step',STEP_VOL],other:['pickup',1]};
function volRow(k,name,what){
  return {id:k,name,level:true,opts:[0,1,2,3,4,5,6,7,8,9,10],label:v=>v?String(v):"Off",
    about:v=>what+(v?"":" Off for now.")+(VOL.mute?" (Mute all is on.)":""),get:()=>VOL[k],
    set:v=>{ setVolume(k,v); const S=VOL_SAMPLE[k]; if(S) sfx(S[0],S[1],k); }}; }
/* the rows of the Sound window: Mute all, then each kind of music and sound */
function soundRows(){
  return [{id:'smute',name:"Mute all",opts:['off','on'],label:v=>v==='on'?"On":"Off",
      about:v=>v==='on'?"Everything is silent.":"Silences all the music and sounds at once.",get:()=>VOL.mute?'on':'off',set:v=>setVolume('mute',v==='on'?1:0)},
    volRow('fmusic',"Field music","The music in the garden, the village and beyond, and the songs at the music stand."),
    volRow('bmusic',"Battle music","The battle and boss themes, the victory fanfare and the Pep Rally songs."),
    volRow('menu',"Menu sounds","Moving, choosing and backing out in the menus."),
    volRow('battle',"Battle sounds","Hits, moves, songs and voices in a fight."),
    volRow('weather',"Weather sounds","Rain and thunder, and the birds, streams and fires around you."),
    volRow('steps',"Footsteps","Kaitlyn's steps as she walks and runs."),
    volRow('other',"Other sounds","Doors, shops, fishing, the garden, and the friends' voices out and about.")];
}
/* d: +1 or -1. Levels stop at their ends; the other choices go round. */
function stepSetting(S,d){ const o=S.opts, i=o.indexOf(S.get());
  const j=S.level?clamp(i+d,0,o.length-1):(i+d+o.length)%o.length;
  if(j===i){ sfxAt('cant_do_that'); return; }
  S.set(o[j]); sfxAt('menu_toggle'); if(!S.level) autoSave(); }
const allMembers=()=>['kaitlyn'].concat(Object.keys(G.allies));
/* everyone, in the order the menu shows them: the party top to bottom, then anyone at home */
const memberOrder=()=>G.party.concat(Object.keys(G.allies).filter(id=>!G.party.includes(id)));
const whoId=()=>{ const L=memberOrder(); return L[((sys.who%L.length)+L.length)%L.length]; };
function stepWho(d){ const n=memberOrder().length; sys.who=((sys.who+d)%n+n)%n; sys.idx=0; sys.top=0; sys.eq=null; }
/* the class shown under each name */
const MEMBER_CLASS={kaitlyn:"Double Majorette",ivy:"Venom Viper",tiny:"Carolina Cleric",tituba:"Cat Burglar",tex:"Turtle Tank"};
/* the days of the week: each season is one week of DAYS_PER_SEASON days */
const WEEKDAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Waterday','Songday','Holiday'];
const dayOfSeason=()=>(G.day-1)%DAYS_PER_SEASON+1;
const weekday=()=>WEEKDAYS[(dayOfSeason()-1)%WEEKDAYS.length];
function placeName(){
  if(G.indoors) return "Home";
  if(G.area==='garden') return "The Garden";
  return PLACES[G.area]&&PLACES[G.area].name||"Out and about";
}
const playText=()=>{ const s=Math.floor((G.play||0)/1000), h=Math.floor(s/3600), mm=Math.floor(s/60)%60; return h+":"+String(mm).padStart(2,'0'); };
/* ---------- Lore: what she's learned about the pests and the fish ----------
   Two choices (sys.lore null), then a list of every pest or fish (sys.lore 'beasts' or
   'fish'): the ones she's beaten or caught by name, the rest as ???. A known one opens
   its page (sys.loreSel); B steps back a level at a time. */
const LORE_KINDS=[{id:'beasts',name:"Bestiary",about:"The pests you've beaten"},{id:'fish',name:"Fish",about:"Every fish in these waters"},
  {id:'songs',name:"Song Scores",about:"Your best at the music stand"},
  {id:'memories',name:"Memories",about:"Moments with your friends, to see again"},
  {id:'folk',name:"Townsfolk",about:"Your friends in Sweetbay"}];
/* (each part of it only once there's something in it: the first pest beaten, fish caught, song practiced, friend's scene, townsperson
   met; and the menu's Lore tab once there's any: menuTabs, 44-trees.js) */
const LORE_OPEN={beasts:()=>beastKeys().some(knowBeast),fish:()=>fishKeys().some(knowFish),songs:()=>Object.keys((G.lore&&G.lore.songs)||{}).length>0,
  memories:()=>MEMORIES.some(M=>M.seen()),folk:()=>loreFolk().length>0}, loreKinds=()=>LORE_KINDS.filter(L=>LORE_OPEN[L.id]());
/* (noLore: a pest with no page of its own, the Onighee's last two states; a move with hid: not one to list, a change of its) */
const beastKeys=()=>Object.keys(PESTS).filter(k=>!PESTS[k].noLore), loreSkills=Pe=>Pe.skills.filter(s=>!s.hid), fishKeys=()=>Object.keys(GOODS).filter(k=>GOODS[k].kind==='fish');
const knowBeast=k=>(G.lore.beat[k]||0)>0, knowFish=k=>!!G.lore.fish[k];
/* when a fish bites (the pond freezes over in winter) */
const fishWhen=g=>(g.seasons?g.seasons.map(s=>SEASON_NAME[s]).join(", "):"Spring, Summer, Fall")+(g.night?" · nights only":"");
function loreRows(){
  if(sys.loreSel) return {h:40,rows:[]};
  if(sys.lore==='beasts') return {h:40,rows:beastKeys().map(k=>({beast:k}))};
  if(sys.lore==='fish') return {h:40,rows:fishKeys().map(k=>({fish:k}))};
  if(sys.lore==='memories') return {h:40,rows:MEMORIES.map(M=>({mem:M}))};
  if(sys.lore==='folk') return {h:40,rows:loreFolk().map(n=>({folk:n}))};   /* (only those she's met: knownFolk, 32-social.js) */
  if(sys.lore==='songs') return {h:40,rows:[{share:true}].concat(allSongs().map(s=>({song:s})))};
  return {h:56,rows:loreKinds().map(L=>({lore:L}))};
}
function loreActivate(R){
  if(R.lore){ sys.lore=R.lore.id; sys.idx=0; sys.top=0; sfxAt('menu_confirm'); return; }
  if(R.share){ openShareCard(); return; }
  if(R.song) return;                                    /* (its score is all on its row) */
  if(R.folk){ sys.loreSel={kind:'folk',k:R.folk}; sfxAt('menu_confirm'); return; }   /* (their page: who they are, what they like) */
  if(R.mem){ if(!R.mem.seen()){ sfxAt('cant_do_that'); return; } playMemory(R.mem); return; }
  const k=R.beast||R.fish;
  if(!(R.beast?knowBeast(k):knowFish(k))){ sfxAt('cant_do_that'); return; }
  sys.loreSel={kind:R.beast?'beast':'fish',k}; sys.loreMove=null; sys.loreAnim=null; sys.loreCrow=null; sys.loreFx=null; sys.loreFight=null; sys.loreFight=null; sfxAt('menu_confirm');
}
/* left/right on a page: the next pest or fish she knows, round the list (the list's
   pointer follows, so B lands on it) */
function loreFlip(d){
  const S=sys.loreSel, beast=S.kind==='beast', folk=S.kind==='folk', L=folk?loreFolk():beast?beastKeys():fishKeys(), know=folk?()=>true:beast?knowBeast:knowFish;
  let i=L.indexOf(S.k);
  for(let n=0;n<L.length;n++){ i=(i+d+L.length)%L.length; if(know(L[i])) break; }
  if(L[i]===S.k) return;
  S.k=L[i]; sys.idx=i; sysSee(i); sys.loreMove=null; sys.loreAnim=null; sys.loreCrow=null; sys.loreFx=null; sys.loreFight=null;
}
/* B: from a page back to its list, from a list back to the two choices (false at the top) */
function loreBack(){
  if(sys.loreSel){ sys.loreSel=null; return true; }
  if(sys.lore){ const i=loreKinds().findIndex(L=>L.id===sys.lore); sys.lore=null; sys.idx=Math.max(0,i); sys.top=0; return true; }
  return false;
}
function loreTitle(){
  const S=sys.loreSel;
  if(S) return S.kind==='folk'?S.k:S.kind==='beast'?PESTS[S.k].name:GOODS[S.k].name;
  if(sys.lore==='beasts') return "Bestiary  "+beastKeys().filter(knowBeast).length+"/"+beastKeys().length;
  if(sys.lore==='fish') return "Fish  "+fishKeys().filter(knowFish).length+"/"+fishKeys().length;
  if(sys.lore==='songs'){ const L=allSongs(); return "Song Scores  "+L.filter(s=>songBest(s.key)).length+"/"+L.length; }
  if(sys.lore==='memories') return "Memories  "+MEMORIES.filter(M=>M.seen()).length+"/"+MEMORIES.length;
  if(sys.lore==='folk') return "Townsfolk";
  return "Lore";
}
/* a fish's page, or a townsperson's, as lines of text */
const thingName=k=>SPECIES[k]?SPECIES[k].name:GOODS[k]?GOODS[k].name:k;
function loreLines(){
  const S=sys.loreSel, L=[], add=(t,col,size,bold)=>L.push({t,col:col||'#c8d4ff',size:size||17,bold});
  if(S.kind==='folk'&&!hasHearts(S.k)){ const I=FOLK_INFO[S.k];                    /* (a pet with no hearts or gifts) */
    add(I.role,'#ff9ab8',19,true); add(I.where,'#aab6e8',16); add(I.about,'#e4e8ff',17); add("Likes: "+I.hint,'#b8f0a0',17,true);
    return L; }
  if(S.kind==='folk'){ const n=S.k, I=FOLK_INFO[n]||{}, love=(G.lovesFound&&G.lovesFound[n])||[], hate=(G.hatesFound&&G.hatesFound[n])||[];
    const nl=(LOVES[n]||[]).length, nh=(DISLIKES[n]||[]).length;
    add(heartText(n)+"   "+(I.role||""),'#ff9ab8',19,true);
    add(I.where||"",'#aab6e8',16);
    add(I.about||"",'#e4e8ff',17);
    add("Heard round town: "+(I.hint||""),'#ffe08a',16);
    add("Loves ("+love.length+"/"+nl+"): "+(love.length?love.map(thingName).join(", "):"give gifts to find out"),'#b8f0a0',17,true);
    add("Dislikes ("+hate.length+"/"+nh+"): "+(hate.length?hate.map(thingName).join(", "):"???"),'#c8b0d8',17,true);
    if(I.hate) add(I.hate,'#aab6e8',16);
    return L; }
  const g=GOODS[S.k], F=G.lore.fish[S.k];
  add(g.flavor);
  add("Sells for "+goodsPrice(S.k)+"c",'#ffe08a',17,true);
  add("Bites in: "+fishWhen(g),'#b8f0a0');
  { const t=fishWhereText(S.k); if(t) add(t,'#b8f0a0'); }
  { const t=fishBestText(S.k); if(t) add(t,'#b8f0a0'); }
  add("Caught "+F.n+(F.best?"  ·  biggest "+inchText(F.best,S.k):""),'#aab6e8');
  return L;
}
const LORE_PIC={y:58,h:124};          /* the picture on a fish's page: top and height, from the page's top */
/* A pest's page spreads over the whole menu (the tabs step aside: sysPage), with the pest in
   a box of its own on the right (BEAST_BOX, the same on every page, so the words don't move
   with its size), as big as it stands in a fight of its own and only smaller if it won't fit
   (beastScale). Beside it its words, moves and levels; under both its base stats, drops
   (???? until found: G.lore.found) and how many have been beaten. Its moves can be tapped,
   or picked with up/down and played with A: it plays its attack and its sounds
   (loreMovePlay). */
const SYSW_WIDE={x:8,y:8,w:346,h:464};
const loreWide=()=>sysTab()==='Lore'&&!!sys.loreSel&&sys.loreSel.kind==='beast';
const sysPage=()=>loreWide()?SYSW_WIDE:typeof cardMode==='function'&&cardMode()?cardPanel():SYSW.page;     /* (beside the deck of cards: 43-cards.js) */
const BEAST_BOX={w:176,y:40,h:236,pad:12};     /* (page px: its width, top and height; room left round the pest) */
/* its words beside the picture start this far down the box (the same on every page; higher
   only if they'd run past its bottom), and the stats and drops under it are this much bigger */
const BEAST_TEXT_DOWN=52, BEAST_LOW_UP=3;
const beastFight=sp=>(PESTS[sp].size||1)*depthScale(foeForm(1)[0][1]);
function beastRawH(sp,s){ const A=enemyAnim(sp,'stance');
  if(A) return A.ay*ENEMY_ANIM[sp].k/SC*s;
  const a=typeof ENEMY_ART!=='undefined'&&ENEMY_ART[sp]; return a?a.ay*(a.q||1)/SC*s:60; }
/* what it covers standing (its stance's first frame) at size 1, from where it stands:
   {l, r, top} in page px, measured by drawing it once its frames are in (BEAST_EXT); until
   then a guess from its still picture's shape */
const BEAST_EXT=new Map(), EXT_CV=document.createElement('canvas'), EXT_RES=2, EXT_W=480, EXT_H=420;
function beastExt(sp){
  if(BEAST_EXT.has(sp)) return BEAST_EXT.get(sp);
  const a=typeof ENEMY_ART!=='undefined'&&ENEMY_ART[sp], h=beastRawH(sp,1), w=a?h*a.r[2]/a.r[3]:h, guess={l:-w/2,r:w/2,top:h};
  if(enemyAnim(sp,'stance')&&!enemySheet(sp)) return guess;            /* (its frames are still loading) */
  EXT_CV.width=EXT_W*EXT_RES; EXT_CV.height=EXT_H*EXT_RES;
  const c=EXT_CV.getContext('2d',{willReadFrequently:true});
  c.setTransform(EXT_RES,0,0,EXT_RES,EXT_W/2*EXT_RES,(EXT_H-20)*EXT_RES);
  drawEnemyArt(c,sp,0,0,1,enemyAnim(sp,'stance')?{kind:'stance',f:0}:undefined);
  const d=c.getImageData(0,0,EXT_CV.width,EXT_CV.height).data, W=EXT_CV.width;
  let x0=1e9,x1=-1,y0=1e9;
  for(let i=3;i<d.length;i+=4) if(d[i]>40){ const p=(i-3)/4, x=p%W, y=(p-x)/W; if(x<x0) x0=x; if(x>x1) x1=x; if(y<y0) y0=y; }
  if(x1<0) return guess;
  const e={l:x0/EXT_RES-EXT_W/2,r:(x1+1)/EXT_RES-EXT_W/2,top:EXT_H-20-y0/EXT_RES};
  BEAST_EXT.set(sp,e); return e;
}
/* (on a wide screen up to BEAST_UP times its fight size, the user, Dec 17; always fitted, with a margin for its attacks'
   frames, into the right of its box: BEAST_RIGHT of it, the scarecrow's on the left) */
const BEAST_UP=1.7, BEAST_RIGHT=0.64, BEAST_MARGIN=0.88;
const beastScale=sp=>{ const s=beastFight(sp), B=BEAST_BOX, e=beastExt(sp);
  return s*Math.min(WIDE?BEAST_UP:1,BEAST_MARGIN*(B.h-B.pad*2-8)/(e.top*s),BEAST_MARGIN*(B.w*BEAST_RIGHT-B.pad)/((e.r-e.l)*s)); };
/* where it stands in its box: its middle, not its feet, in the box's middle */
const beastShift=(sp,s)=>{ const e=beastExt(sp); return -(e.l+e.r)/2*s; };
function lorePicBox(){ const S=sys.loreSel;
  return S&&S.kind==='beast'?{x:SYSW_WIDE.w-16-BEAST_BOX.w,y:BEAST_BOX.y,w:BEAST_BOX.w,h:BEAST_BOX.h}:LORE_PIC; }
/* how its page's words go: its words, moves and levels beside the picture, then under both
   the stats in a column with the drops and beatings beside them; smaller if they won't fit */
function beastLayout(P,fs){
  const sp=sys.loreSel.k, Pe=PESTS[sp], x0=P.x+18, ops=[], hits=[], Bx=lorePicBox(), w=Bx.x-28;
  let lh=fs+3;
  const put=(t,x,yy,col,bold,align,size)=>ops.push({t,x,y:yy,col,bold,align,size});
  const tags=[Pe.boss&&"Boss",Pe.acts>1&&"acts "+(Pe.acts===2?"twice":Pe.acts+" times")+" a round"+(Pe.furyActs&&Pe.furyActs!==Pe.acts?" ("+Pe.furyActs+" when furious)":""),
    Pe.night&&"comes out at night",Pe.fly&&"flies"].filter(Boolean);
  /* the words, the moves and the level each start in the same place on every page: the
     words and the moves get as many lines as the longest any pest has (beastRoom) */
  const R=beastRoom(fs,w);
  let y=P.y+Bx.y+fs+2+clamp(Bx.h-(R.about+1+R.moves+3)*lh-26,0,BEAST_TEXT_DOWN);
  const para=(t,col,bold,ww)=>{ wrapLines(t,fs,ww||w).forEach(ln=>{ put(ln,x0,y,col,bold); y+=lh; }); };
  const y1=y+R.about*lh+6;
  para(Pe.about,'#c8d4ff'); y=y1;
  /* Moves: each one a button */
  put("Moves:",x0,y,'#b8f0a0',true); y+=lh; let x=x0+8; const y2=y+R.moves*lh+6;
  loreSkills(Pe).forEach((sk,i,L)=>{ const t=sk.name+(i<L.length-1?",":""), tw=TW(t,fs,true);
    if(x+tw>x0+w&&x>x0+8){ x=x0+8; y+=lh; }
    put(t,x,y,sys.loreMove===i?'#ffe08a':'#e4f8d8',true);
    hits.push({i,x:x-4,y:y-fs-1,w:TW(sk.name,fs,true)+8,h:lh+2,u:sys.loreMove===i});
    x+=tw+TW(" ",fs); });
  y=y2;
  para((Pe.trophy?"Level "+Pe.lv:Pe.lvs?"Level "+Pe.lvs[0]+"-"+Pe.lvs[1]:"Level "+Pe.lv+"-"+(Pe.lv+PEST_LV_REACH)),       /* (Chumgrinder is always Lv.30) */
   '#ffe08a',true);
  if(tags.length) para(tags.join("  ·  "),'#ffe08a');
  /* under the picture (or the words, if they run longer) */
  y=WIDE?y-lh+18:Math.max(y-lh+12,P.y+Bx.y+Bx.h+10);          /* (wide: under the words, beside the tall box) */
  const fl=fs+BEAST_LOW_UP; lh=fl+4; y+=fl;                  /* (the stats and drops, bigger) */
  const putL=(t,x,yy,col,bold,align)=>put(t,x,yy,col,bold,align,fl);
  const stats=[["HP",Pe.hp],["Attack",Pe.atk],["Defense",Pe.def],["Agility",Pe.agi],["EXP",Pe.xp],["Coins",Pe.coin]];
  const found=k=>!!(G.lore.found&&G.lore.found[k]), D=PEST_DROPS[sp];
  const drops=D?[["Common Drop",D[0]],["Rare Drop",D[1]]]:[];
  const n=G.lore.beat[sp]||0, c=(G.lore.champ&&G.lore.champ[sp])||0;
  const beat=[["# Beaten (Normal)",n-c]].concat(Pe.boss?[]:[["# Beaten (Grumpy)",c]]);
  const nx=x0+8+TW("Defense",fl)+40;                           /* where the stats' numbers end */
  const y0=y, rx=WIDE?x0+Math.round(w*0.5):P.x+Math.round(P.w*0.44), rw=WIDE?x0+w:P.x+P.w-18;
  putL("Base Stats",x0,y,'#f4f6ff',true); y+=lh;
  stats.forEach(([l,v])=>{ putL(l,x0+8,y,'#c8d4ff'); putL(String(Math.round(v)),nx,y,'#f4f6ff',true,'right'); y+=lh; });
  let ry=y0;
  drops.forEach(([l,k])=>{ putL(l+":",rx,ry,'#ffd0a0'); ry+=lh; putL(found(k)?GOODS[k].name:"????",rx+10,ry,'#f4f6ff',true); ry+=lh; });
  ry+=6;
  beat.forEach(([l,v])=>{ const e=rw+(WIDE?8:0); let ls=fl; if(WIDE) l=l.replace('# ',''); while(ls>9&&rx+TW(l+":",ls)+6+TW(String(v),fl,true)>e) ls--;      /* (its words small enough to keep off the number) */
    put(l+":",rx,ry,'#aab6e8',false,undefined,ls); putL(String(v),e,ry,'#f4f6ff',true,'right'); ry+=lh; });
  y=Math.max(y,ry);
  return {ops,hits,fs,bottom:y-lh+4};
}
/* how many lines the longest words and the longest list of moves take, of any pest's (with a
   spare line after each on a tall screen: BEAST_SPARE) */
const BEAST_SPARE=1, BEAST_ROOM={};
const moveLines=(Pe,fs,w)=>{ let n=1, x=8; loreSkills(Pe).forEach((sk,i,L)=>{ const tw=TW(sk.name+(i<L.length-1?",":""),fs,true);
  if(x+tw>w&&x>8){ x=8; n++; } x+=tw+TW(" ",fs); }); return n; };
function beastRoom(fs,w){ const key=fs+'|'+w;
  if(!BEAST_ROOM[key]){ const sp=WIDE?0:BEAST_SPARE, L=Object.values(PESTS).filter(Pe=>!Pe.noLore);
    BEAST_ROOM[key]={about:Math.max(...L.map(Pe=>wrapLines(Pe.about,fs,w).length))+sp,
      moves:Math.max(...L.map(Pe=>moveLines(Pe,fs,w)))+sp}; }
  return BEAST_ROOM[key]; }
/* (the biggest letters every pest's page fits in, so the words are in the same place on them all; found once for a page's size) */
const BEAST_FS={};
function beastLayoutFit(P){
  const key=[P.w,P.h,WIDE].join(), sel=sys.loreSel;
  if(!BEAST_FS[key]){ BEAST_FS[key]=12; for(const fs of WIDE?[19,18,17,16,15,14,13]:[15,14,13]) if(beastKeys().every(k=>{ sys.loreSel={kind:'beast',k}; return beastLayout(P,fs).bottom<=P.y+P.h-8; })){ BEAST_FS[key]=fs; break; } sys.loreSel=sel; }
  return beastLayout(P,BEAST_FS[key]);
}
/* playing one of its moves on its page: its attack (either, if it has two), a lunge, and the
   sounds it makes in a fight (its own, from the effect tester, as it lands; else its blow's) */
const LORE_ANIM_MS=900, SELF_KINDS=['guard','charge','heal','hide'];
/* A scarecrow to aim at (the user, Dec 17): the first press of A, or the first move picked, puts one up on the pest's
   left (sys.loreCrow), and it stays until another page; each move after plays at it, with its effect from a fight (its
   sheet: sheetFor, fxUse, drawSheet; a move with none gets a flash), and the scarecrow wobbles when it's hit. */
const CROW_POP=380;
function crowUp(){ const sp=sys.loreSel&&sys.loreSel.k; if(!sp||sys.loreCrow&&sys.loreCrow.sp===sp) return false;
  sys.loreCrow={sp,t0:performance.now(),hit:0}; sys.loreFight=null; sfxAt('lore_scarecrow'); return true; }
/* where things stand in its box: the pest (its feet and middle), the scarecrow (its feet, height, middle) */
function loreSpots(P){ const Bx=lorePicBox(), bx=P.x+Bx.x, by=P.y+Bx.y, sp=sys.loreSel.k, s=beastScale(sp), e=beastExt(sp);
  const fy=PESTS[sp].fly?Math.min(by+Bx.h-BEAST_BOX.pad,by+Bx.h/2+e.top*s/2):by+Bx.h-BEAST_BOX.pad;
  const px=bx+Bx.w*(1-BEAST_RIGHT/2)+beastShift(sp,s), ch=Math.min(Bx.h*0.5,WIDE?150:84), cx=bx+Bx.w*0.19, cy=by+Bx.h-BEAST_BOX.pad;
  return {px,fy,pm:fy-e.top*s/2,pw:(e.r-e.l)*s,cx,cy,ch,cm:cy-ch*0.55}; }
function loreMovePlay(i){
  const sp=sys.loreSel.k, sk=PESTS[sp].skills[i]; if(!sk) return;
  sys.loreMove=i; sys.lorePlayed=true;
  sys.loreAnim={sp,i,t0:performance.now(),kind:sk.atk||(enemyAnim(sp,'attack2')&&Math.random()<0.5?'attack2':'attack')};
  const self=SELF_KINDS.includes(sk.kind), hitMs=LORE_ANIM_MS*0.55, S=sfxFor(sk.name,sp);
  if(sys.loreCrow){ const C=sys.loreCrow; if(!self) C.hit=performance.now()+hitMs;
    const f={sp,slot:0,hp:1,maxhp:1,st:{},lv:PESTS[sp].lv}, key=sheetFor(sk.name,sp);
    if(key&&fxUse(key)) sheetImg(fxUse(key).sheet);
    sys.loreFight={sk,sp,self,key,f,t0:performance.now(),hitMs,B:{spot:{kaitlyn:2},party:['kaitlyn'],foes:[f],glow:[],marks:[],sheets:[],st:{},guard:{},shell:{},anim:null}}; }
  sndN++;                                                         /* (no menu click over it) */
  if(!self&&sk.kind!=='all') sfx('whoosh',0.6);
  (S&&S.list||[]).forEach(x=>{ if(x.key) setTimeout(()=>sfxOwn(x.key,x.vol),Math.max(0,hitMs+(x.delay||0))); });
  if(!(S&&S.mute)&&!self&&sk.kind!=='steal'){ const k=FOE_HIT_SOUND[sk.fx]||'heavy_hit';
    for(let h=0;h<(sk.kind==='multi'?sk.hits||2:1);h++) setTimeout(()=>sfx(k),hitMs+h*200); }
}
/* A move's effect on the scarecrow, drawn the way a fight draws it (the user, Dec 17): a stand-in fight (sys.loreFight.B)
   with the pest in its own battle spot and the scarecrow standing in for a member ('kaitlyn', where the scarecrow is:
   slotOf, headOf), and the fight's own code draws it all (drawFoeFx, its sheet: playMoveSheet, sparks: impactFx and the
   glows, hit marks: markMember), mapped onto the box so the pest's battle spot is where it stands here, sized as it is
   here. The real fight (none in a menu), EX/EY and slotOf are put back after each frame. */
function loreFightDraw(L,sBox,fy,now){
  const F=sys.loreFight; if(!F||F.sp!==sys.loreSel.k) return;
  const dt=Math.min(60,now-(F.last||now)); F.last=now; const t=now-F.t0, k=t/LORE_ANIM_MS;
  const keepB=B, keepEX=EX, keepEY=EY, keepSlot=window.slotOf;
  try{ B=F.B;
    const p=foeSpot(F.f), K=sBox/p.s, px=p.x, py=p.y-p.lift;
    const vt={x:px+(L.cx-L.px)/K,y:py+(L.cy-fy)/K,s:L.ch/(110*K)};
    window.slotOf=()=>vt; focus(F.f);
    b.save(); b.translate(L.px,fy); b.scale(K,K); b.translate(-px,-py);
    if(k<1&&!F.key) drawFoeFx(F.sk.fx,k,F.self?[]:['kaitlyn']);
    if(!F.hit&&t>=F.hitMs){ F.hit=true;
      if(F.key) playMoveSheet(F.key,F.self?[F.f]:['kaitlyn'],F.f);
      if(F.self){ const r=foeBox(F.f), cx=r.x+r.w/2, cy=r.y+r.h*0.6;
        if(F.sk.kind==='guard') glow({x:cx,y:cy,ring:true,r0:r.w*0.7,r1:r.w*0.45,w:3,life:600,col:'#9ad4ff'});
        else for(let i=0;i<12;i++) glow({x:cx+rnd(-r.w/2,r.w/2),y:r.y+r.h-rnd(0,8),vy:-rnd(0.03,0.07),size:rnd(2.5,4),life:rnd(600,900),col:F.sk.kind==='charge'?(i%2?'#ff7050':'#ffc070'):(i%2?'#8fe07a':'#e8ffd8'),fin:true}); }
      else if(F.sk.pow>0||F.sk.kind==='multi'||!F.sk.kind){ const n=F.sk.kind==='multi'?F.sk.hits||2:1, s0=vt;
        for(let h=0;h<n;h++) setTimeout(()=>{ if(sys.loreFight!==F) return; const kb=B; B=F.B; window.slotOf=()=>vt;
          try{ impactFx(s0.x+8*s0.s,(s0.y+headOf('kaitlyn'))/2,false,'hurt'); if(foeMark(F.sk)) markMember(foeMark(F.sk),'kaitlyn',{jx:rnd(-6,6),jy:rnd(-6,6)}); }
          finally{ B=kb; window.slotOf=keepSlot; } },h*FLURRY_GAP_LORE); } }
    drawMarks(dt);
    F.B.sheets.forEach(S=>{ S.t+=dt; if(S.t>=0) drawSheet(b,S); }); F.B.sheets=F.B.sheets.filter(S=>S.t<0||sheetFrame(S)<=S.to);
    drawSceneGlow(dt);
    b.restore();
  } finally { B=keepB; EX=keepEX; EY=keepEY; window.slotOf=keepSlot; }
}
const FLURRY_GAP_LORE=200;
/* the scarecrow (drawn: a painted one to come, tools/perchance-prompts.md): it springs up, and wobbles when hit */
function drawCrow(L,now){ const C=sys.loreCrow, pk=clamp((now-C.t0)/CROW_POP,0,1), pop=pk<1?1+Math.sin(pk*Math.PI)*0.18-(1-pk)*(1-pk)*1:1;
  const hk=C.hit?(now-C.hit)/600:2, wob=hk>=0&&hk<1?Math.sin(hk*Math.PI*5)*(1-hk)*0.22:0, h=L.ch, s=h/100;
  b.save(); b.translate(L.cx,L.cy); b.scale(s*pop,s*Math.max(0.01,pop)); b.rotate(wob);
  if(typeof ckArt==='function'&&cookImg()){ b.fillStyle='rgba(0,0,0,.25)'; b.beginPath(); b.ellipse(0,1,22,5,0,0,TAU); b.fill(); ckArt('scarecrow',0,1,0.5,1,0,0.98); b.restore(); return; }      /* (54-cooking.js; else drawn) */
  b.fillStyle='rgba(0,0,0,.25)'; b.beginPath(); b.ellipse(0,1,22,5,0,0,TAU); b.fill();
  b.fillStyle='#6b4a2a'; b.fillRect(-3,-78,6,79);                                   /* post */
  b.fillStyle='#7a5530'; b.fillRect(-34,-64,68,5);                                  /* crossbar */
  b.fillStyle='#b8473a'; b.beginPath(); b.moveTo(-30,-66); b.lineTo(30,-66); b.lineTo(20,-30); b.lineTo(-20,-30); b.closePath(); b.fill();   /* shirt */
  b.strokeStyle='rgba(60,20,20,.55)'; b.lineWidth=1.4; for(let i=-24;i<=24;i+=8){ b.beginPath(); b.moveTo(i,-66); b.lineTo(i*0.7,-30); b.stroke(); } b.beginPath(); b.moveTo(-28,-55); b.lineTo(28,-55); b.moveTo(-24,-43); b.lineTo(24,-43); b.stroke();
  b.fillStyle='#e8c860'; [[-34,-62],[34,-62],[-18,-30],[18,-30],[0,-30]].forEach(([x,y],i)=>{ for(let j=0;j<4;j++){ b.save(); b.translate(x,y); b.rotate((j-1.5)*0.35+(i<2?(x<0?1.4:-1.4):0)); b.fillRect(-1,0,2,9); b.restore(); } });   /* straw */
  b.fillStyle='#d9b77a'; b.beginPath(); b.ellipse(0,-80,14,15,0,0,TAU); b.fill(); b.strokeStyle='#8a6a3a'; b.lineWidth=1.5; b.stroke();   /* burlap head */
  b.fillStyle='#3a2a1a'; b.fillRect(-7,-84,4,4); b.fillRect(3,-84,4,4); b.strokeStyle='#3a2a1a'; b.lineWidth=1.5; b.beginPath(); b.moveTo(-7,-74); b.lineTo(7,-74); for(let x=-6;x<=6;x+=3){ b.moveTo(x,-76); b.lineTo(x,-72); } b.stroke();
  b.fillStyle='#c9a24a'; b.beginPath(); b.ellipse(0,-92,22,5,0,0,TAU); b.fill(); b.beginPath(); b.ellipse(0,-98,11,9,0,Math.PI,TAU); b.fill(); b.fillStyle='#8a3a2a'; b.fillRect(-11,-96,22,3);   /* straw hat */
  b.restore(); }
/* the animations of a pest shown here for the first time are let go when its page is left */
function loreKeepSheet(){ const S=sys.loreSel, sp=S&&S.kind==='beast'&&sysTab()==='Lore'?S.k:null;
  if(sys.loreShown===sp) return;
  const old=sys.loreShown; if(old&&sys.loreNew&&sys.loreNew[old]){ delete ENEMY_SHEET[old]; delete sys.loreNew[old]; }
  sys.loreShown=sp; if(sp&&!ENEMY_SHEET[sp]) (sys.loreNew||(sys.loreNew={}))[sp]=1;
  if(sp) enemySheet(sp); }
function loreDetailBack(P){
  const S=sys.loreSel, Bx=lorePicBox(), bx=P.x+(Bx.x!==undefined?Bx.x:16), bw=Bx.w||P.w-32, cx=bx+bw/2;
  b.fillStyle='rgba(10,15,42,.55)'; b.beginPath(); b.roundRect(bx,P.y+Bx.y,bw,Bx.h,8); b.fill();
  /* (one that flies hangs in the air: its middle level with the arrows, as it hovers in a fight) */
  if(S.kind==='beast'){ const sp=S.k, s=beastScale(sp), fy=PESTS[sp].fly?Math.min(P.y+Bx.y+Bx.h-BEAST_BOX.pad,P.y+Bx.y+Bx.h/2+beastExt(sp).top*s/2)
                                                                     :P.y+Bx.y+Bx.h-BEAST_BOX.pad;
    b.save(); b.beginPath(); b.roundRect(bx,P.y+Bx.y,bw,Bx.h,8); b.clip();
    const LA=sys.loreAnim&&sys.loreAnim.sp===sp?sys.loreAnim:null, k=LA?(performance.now()-LA.t0)/LORE_ANIM_MS:2;
    let pose={kind:'stance',t:G.t}, dx=0, fl=0;
    if(k<1){ const sk=PESTS[sp].skills[LA.i], self=SELF_KINDS.includes(sk.kind), atk=!self&&enemyAnim(sp,LA.kind);
      if(atk) pose={kind:LA.kind,f:k*atk.f.length};
      if(self) fl=Math.sin(k*Math.PI)*0.45; else dx=Math.round(Math.sin(k*Math.PI)*(atk?-18:-38)); }
    else if(LA) sys.loreAnim=null;
    const LS=loreSpots(P), now=performance.now();
    if(sys.loreCrow&&sys.loreCrow.sp===sp) drawCrow(LS,now);
    drawEnemyArt(b,sp,LS.px+dx,fy,s,pose);
    if(fl>0) flashOver(c=>drawEnemyArt(c,sp,0,0,s,pose),LS.px+dx,fy,fl);
    loreFightDraw(LS,s,fy,now);              /* (the move's effect, drawn by the fight's own code: loreFightDraw) */
    b.restore();
    bigOn(); const L=sys.loreLay=beastLayoutFit(P); bigOff();          /* (measured with the letters it's drawn in) */
    L.hits.forEach(h=>{ if(h.u){ b.fillStyle='rgba(255,224,138,.16)'; b.beginPath(); b.roundRect(h.x,h.y,h.w,h.h,4); b.fill(); } }); }
  else if(S.kind==='folk'){ const h=Bx.h-8, w=h; portraitBox(S.k.toLowerCase(),cx-w/2,P.y+Bx.y+4,w,h); }
  else drawGoodIcon(b,S.k,cx,P.y+Bx.y+Bx.h/2,90);
}
/* A fish's or townsperson's words under the picture scroll when they run past the page's foot
   (a townsperson's grows as their loves and dislikes are found): up/down, or tap the ▲/▼ at
   the right, gliding there like the lists (glide). sys.loreScroll: how far down, in px, for
   the page sys.loreScrollK. */
const LORE_STEP=40;
function loreTextBox(P){ const Bx=lorePicBox(), y0=P.y+Bx.y+Bx.h+6; return {y0,y1:P.y+P.h-8}; }
function loreTextLines(P){ const out=[]; let y=20;
  loreLines().forEach(l0=>{ const l={...l0,size:wideUp(l0.size)}; wrapLines(l.t,l.size,P.w-46,l.bold).forEach(ln=>{ out.push({t:ln,y,l}); y+=l0.size>16?wideUp(19,2):wideUp(17,2); }); y+=6; });   /* (room on the right for ▲/▼) */
  return {out,h:y-6}; }
function loreScrollMax(P){ const B=loreTextBox(P); return Math.max(0,loreTextLines(P).h-(B.y1-B.y0)+4); }
function loreScrollBy(d){ const P=sysPage(), S=sys.loreSel; if(!S||S.kind==='beast') return false;
  const mx=loreScrollMax(P), was=sys.loreScroll||0; sys.loreScroll=clamp(was+d*LORE_STEP,0,mx);
  if(sys.loreScroll!==was) sfxAt('menu_move'); return true; }
function loreDetailText(P){
  const S=sys.loreSel, Bx=lorePicBox();
  if(S.kind==='beast'){ const L=sys.loreLay||beastLayoutFit(P);
    L.ops.forEach(o=>TS(o.t,o.x,o.y,o.size||L.fs,o.col,o.align||null,o.bold)); }
  else { const B=loreTextBox(P), T=loreTextLines(P), id=S.kind+':'+S.k, mx=Math.max(0,T.h-(B.y1-B.y0)+4);
    if(sys.loreScrollK!==id){ sys.loreScrollK=id; sys.loreScroll=0; }
    sys.loreScroll=clamp(sys.loreScroll||0,0,mx);
    const sc=glide(sys,'lore',sys.loreScroll,id);
    clipTo(m,P.x,B.y0,P.w,B.y1-B.y0);
    T.out.forEach(o=>{ const y=B.y0+o.y-sc; if(y>B.y0-20&&y<B.y1+20) TS(o.t,P.x+18,y,o.l.size,o.l.col,null,o.l.bold); });
    unclip(m);
    if(sc>0.5) TS("▲",P.x+P.w-14,B.y0+14,16,'#c8d4ff','center',true);            /* (more above, more below) */
    if(sc<mx-0.5) TS("▼",P.x+P.w-14,B.y1-4,16,'#c8d4ff','center',true); }
  /* arrows on the picture's sides (a tap there turns to the next one) */
  const ay=P.y+Bx.y+Bx.h/2+7, ax0=Bx.x!==undefined?P.x+Bx.x+12:P.x+30, ax1=Bx.x!==undefined?P.x+Bx.x+Bx.w-12:P.x+P.w-30;
  TS("◀",ax0,ay,22,'#c8d4ff','center',true); TS("▶",ax1,ay,22,'#c8d4ff','center',true);
}
function loreRowPic(r,P,y,h){
  if(r.beast&&knowBeast(r.beast)){ const a=typeof ENEMY_ART!=='undefined'&&ENEMY_ART[r.beast];
    if(a) drawEnemyArt(b,r.beast,P.x+46,y+h-6,Math.min(28*SC/a.r[3],34*SC/a.r[2])/(a.q||1)); }
  if(r.fish&&knowFish(r.fish)) drawGoodIcon(b,r.fish,P.x+46,y+h/2-1,24);
}
function loreRowText(r,P,y,h,sel){
  if(r.lore){ TS(r.lore.name,P.x+40,y+24,21,'#f4f6ff',null,sel); TS(r.lore.about,P.x+40,y+42+wideUp(0,1),wideUp(15,2),'#aab6e8');
    if(r.lore.id==='songs'){ TS(fluteMastery().toLocaleString(),P.x+P.w-14,y+26,20,'#ffe08a','right',true); TS(masteryTitle().name,P.x+P.w-14,y+42,12,'#aab6e8','right'); }
    return; }
  if(r.share){ TS("Share my Flute Mastery",P.x+20,y+h/2+6,18,'#ffe08a',null,sel); TS("▶",P.x+P.w-14,y+h/2+6,15,'#ffe08a','right'); return; }
  if(r.song){ const s=r.song, B=songBest(s.key), known=s.known||!!B;
    TS(known?s.name:"???",P.x+20,y+h/2+6,18,known?'#f4f6ff':'#7c84b0',null,sel);
    TS(s.kind,P.x+P.w-84,y+h/2+5,13,'#8a94c4','right');
    if(B){ TS(accRank(B.acc),P.x+P.w-12,y+h/2+6,18,B.acc>0.93?'#ffe08a':'#c8d4ff','right',true);
      TS(Math.round(B.acc*100)+"%",P.x+P.w-40,y+h/2+6,17,'#ffe08a','right',true); }
    else if(known) TS("not played",P.x+P.w-12,y+h/2+5,14,'#8a94c4','right');
    return; }
  if(r.folk){ TS(r.folk,P.x+20,y+h/2+6,18,'#f4f6ff',null,sel); if(!hasHearts(r.folk)){ TS(FOLK_INFO[r.folk].role,P.x+P.w-12,y+h/2+6,16,'#aab6e8','right'); return; }
    TS(heartText(r.folk),P.x+P.w-12,y+h/2+6,17,'#ff9ab8','right',true); return; }
  if(r.mem){ const seen=r.mem.seen();
    TS(seen?r.mem.name:"???",P.x+44,y+h/2+6,18,seen?'#f4f6ff':'#7c84b0',null,sel);
    if(seen) TS("▶",P.x+P.w-14,y+h/2+6,15,'#ffe08a','right'); return; }
  if(r.beast){ const k=r.beast;
    if(knowBeast(k)){ TS(PESTS[k].name,P.x+70,y+h/2+6,18,'#f4f6ff',null,sel); TS("Lv."+PESTS[k].lv,P.x+P.w-12,y+h/2+6,16,'#ffe08a','right',true); }
    else TS("???",P.x+70,y+h/2+6,18,'#7c84b0',null,sel);
    return; }
  const g=GOODS[r.fish];
  if(knowFish(r.fish)){ TS(g.name,P.x+70,y+h/2+6,18,'#f4f6ff',null,sel); TS("x"+G.lore.fish[r.fish].n,P.x+P.w-12,y+h/2+6,16,'#ffe08a','right',true); }
  else { TS("???",P.x+70,y+h/2+6,18,'#7c84b0',null,sel); TS(fishWhen(g),P.x+P.w-12,y+h/2+5,13,'#8a94c4','right'); }
}
function loreFoot(R){
  if(R.share){ const T=masteryTitle();
    return ["Share card","A picture of your Flute Mastery, title and best songs, to send to friends. "+(T.next?"Next title: "+T.next[1]+" at "+T.next[0].toLocaleString()+".":"You have the highest title!")]; }
  if(R.song){ const s=R.song, B=songBest(s.key);
    if(!s.known&&!B) return ["???",s.how];
    return [s.name+"  ("+s.kind+")",B?"Best "+Math.round(B.acc*100)+"% (rank "+accRank(B.acc)+")  ·  best combo "+B.combo+(B.chart?"  ·  "+chartWord(B):"")+"  ·  played "+B.n+" time"+(B.n===1?"":"s")+".  Flute Mastery "+songMastery(s)+" of "+songWorth(s)+"."
                    :"Not played yet. Play it at the music stand at home. Worth up to "+songWorth(s)+" Flute Mastery."]; }
  if(R.folk&&!hasHearts(R.folk)) return [R.folk,FOLK_INFO[R.folk].about];
  if(R.folk){ const F=(G.lovesFound&&G.lovesFound[R.folk])||[];
    return [R.folk+"  "+heartText(R.folk),"Talk once a day, help with their requests and bring gifts. "+(F.length?"Loves: "+F.map(thingName).join(", ")+".":"Find out what they love by giving gifts.")]; }
  if(R.mem) return R.mem.seen()?[R.mem.name,R.mem.about+"."]:["???","A moment still to come."];
  if(R.beast){ const k=R.beast; return knowBeast(k)?[PESTS[k].name,PESTS[k].about]:["???","Not beaten yet."]; }
  if(R.fish){ const g=GOODS[R.fish]; return knowFish(R.fish)?[g.name,g.flavor+" Sells for "+goodsPrice(R.fish)+"c."]
                                                            :["???","Not caught yet. Bites in: "+fishWhen(g)+". "+(fishWhereText(R.fish)||"Found somewhere you haven't been yet")+"."]; }      /* (the user, Dec 29: where to look for it, too) */
  return null;
}
/* ---------- Items: sorted into kinds (sys.cat null: the kinds; else that kind's list) ----------
   A thing can be in more than one kind (a strawberry is both something to eat and a
   harvest). Garden Gear lists the tools and the yard upgrades with an effect, each of
   which can be switched off (G.gearOff, by id: the yard's don't share ids with the gear). */
const ITEM_CATS=[
  {id:'use',     name:"Food & Drink", about:"Dishes, snacks and drinks",none:"Nothing to eat or drink yet."},
  {id:'crops',   name:"Crops",        about:"From the garden: to eat, cook or sell",none:"Nothing harvested yet."},
  {id:'harvest', name:"Fish & Forage",about:"Caught and gathered: to eat, cook or sell",none:"Nothing caught or gathered yet."},
  {id:'supply',  name:"Supplies",     about:"Bait, chum and other handy things",none:"No supplies yet."},
  {id:'battle',  name:"Battle Items", about:"Only for use in a fight",none:"Nothing for a fight yet."},
  {id:'mats',    name:"Materials",    about:"What pests leave that Sister Colette can make things from",none:"No materials yet. Pests drop them."},
  {id:'trinkets',name:"Trinkets",     about:"Odds and ends: to sell, or to give away",none:"No trinkets. Pests drop them."},
  {id:'equip',   name:"Equipment",    about:"Weapons, clothes and accessories, and who has them on",none:"No equipment yet."},
  {id:'seeds',   name:"Seeds",        about:"Seeds and saplings to plant",none:"No seeds. Gerald sells them in town."},
  {id:'gear',    name:"Garden Gear",  about:"Tools and yard upgrades: switch them on or off",none:"No garden gear yet."},
  {id:'wardrobe',name:"Wardrobe",     about:"Clothes for her looks: wear them at a wardrobe",none:"Nothing here yet."},
  {id:'key',     name:"Key Items",    about:"Things to keep",none:"Nothing here yet."}];
/* the one kind a good belongs in (the user, Dec 24: each thing in just one place; the shops' cards say which, bagOf) */
let MATS=null;
const isMat=k=>{ if(!MATS){ MATS=new Set(); CRAFTS.forEach(C=>C.needs.forEach(([q])=>MATS.add(q))); } return MATS.has(k); };
const spareGear=k=>{ const g=(typeof DROP_GEAR!=='undefined'&&DROP_GEAR[k])||k; return EQUIP[g]&&!isMat(k)?g:null; };      /* (a second one of something worn: only one of each can be) */
function goodCat(k){ const g=GOODS[k], e=goodEffect(k);
  if(g.kind==='wardrobe') return 'wardrobe'; if(g.kind==='quest') return isWardFrom(k)?'wardrobe':'key';
  if(e&&battleOnly(e)) return 'battle'; if(g.kind==='supply') return 'supply'; if(g.kind==='food') return 'use';
  if(g.kind==='forage'||g.kind==='fish') return 'harvest';
  return e?'use':isMat(k)?'mats':spareGear(k)?'equip':'trinkets'; }
/* (a find that opens a look, like the Jaguar Bikini: the Wardrobe lists the look itself) */
const isWardFrom=k=>typeof WARDROBE_ROWS!=='undefined'&&WARDROBE_ROWS.some(R=>R.opts.some(o=>o.from===k));
const catName=id=>ITEM_CATS.find(c=>c.id===id).name;
/* where something in a shop goes when it's bought: its kind's name, or '' (not for selling, or a song or a rumor) */
function bagOf(it){ if(!it||it.sell||it.all||it.now) return '';
  if(it.type==='seed') return catName('seeds'); if(it.type==='yard'||it.type==='gear') return catName('gear');
  if(it.eq) return catName('equip'); if(it.bag) return catName(it.bag); if(it.art&&it.art.good&&GOODS[it.art.good]) return catName(goodCat(it.art.good)); return ''; }
const YARD_TOGGLES=['fountain','lantern','arch','bath'];
function gardenGear(){
  return GEAR.filter(g=>G.gear[g.id]).map(g=>({...g,yard:false}))
    .concat(YARD.filter(y=>YARD_TOGGLES.includes(y.id)&&G.yard[y.id]).map(y=>({...y,yard:true})));
}
const gardenGearOn=g=>g.yard?yardOn(g.id):gearOn(g.id);
const byKind=L=>L.slice().sort(goodOrder);
function keyItems(){
  const L=[];
  if(G.rod>0) L.push({key:{name:RODS[G.rod].name,desc:RODS[G.rod].about}});
  if(G.sheets.length){ const names=G.sheets.map(id=>{ const s=PRACTICE_SONGS.find(x=>x.id===id); return s?s.name:null; }).filter(Boolean);
    L.push({key:{name:"Sheet Music",count:G.sheets.length,pic:'sheet music',desc:"Songs to practice at the music stand at home: "+names.join(", ")+"."}}); }
  return L.concat(goodsList().filter(k=>goodCat(k)==='key').map(k=>({good:k})));
}
/* favourites (the user, Dec 21): a thing marked (F, a controller's square, or a tap on its picture in the footer) goes
   first in its kind's list, with a star; G.favs by favKey, save key `fv`. Not Garden Gear or Key Items (short lists) */
const favKey=r=>r?(r.crop?'c:'+r.crop:r.good?'g:'+r.good:r.seed?'s:'+r.seed:null):null;
const isFav=r=>{ const k=favKey(r); return !!(k&&G.favs&&G.favs[k]); };
function itemRows(cat){ const L=itemRowsRaw(cat);
  if(!G.favs||cat==='gear'||cat==='key'||cat==='equip') return L;
  const F=L.filter(isFav); return F.length?F.concat(L.filter(r=>!isFav(r))):L; }
function favToggle(){ if(!twoCol()||sys.focus!=='list') return false;
  const r=sysRows().rows[sys.idx], k=favKey(r); if(!k) return false;
  G.favs=G.favs||{}; if(G.favs[k]) delete G.favs[k]; else G.favs[k]=1;
  const i=sysRows().rows.findIndex(q=>favKey(q)===k); if(i>=0){ sys.idx=i; sysSee(i); }     /* (the highlight goes with it) */
  sfxAt('menu_toggle'); autoSave(); return true; }
/* the star's corner of the footer's picture box: tapped, it marks the thing */
const favBox=()=>{ const P=SYSW.page, fy=P.y+P.h-footH()-4; return {x:P.x+14,y:fy+10,w:60,h:60}; };
function favStar(c,x,y,r,on){ c.save(); c.beginPath();
  for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, q=i%2?r*0.45:r; c[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q); }
  c.closePath(); c.lineJoin='round';
  if(on){ c.fillStyle='#ffd860'; c.fill(); c.strokeStyle='rgba(60,36,0,.85)'; c.lineWidth=Math.max(0.6,r*0.16); c.stroke(); }
  else { c.strokeStyle='rgba(200,212,255,.55)'; c.lineWidth=Math.max(0.6,r*0.16); c.stroke(); }
  c.restore(); }
function itemRowsRaw(cat){
  const goods=goodsList();
  if(cat==='crops') return cropList().map(sp=>({crop:sp}));
  if(['use','battle','supply','harvest','mats','trinkets'].includes(cat)) return byKind(goods.filter(k=>goodCat(k)===cat)).map(k=>({good:k}));
  if(cat==='equip') return equipRows();
  if(cat==='seeds') return bySeason(Object.keys(G.seeds).filter(k=>G.seeds[k]>0)).map(sp=>({seed:sp}));
  if(cat==='wardrobe'){ if(typeof wardrobeSync==='function') wardrobeSync(); return goods.filter(k=>GOODS[k].kind==='wardrobe').map(k=>({good:k})); }
  if(cat==='gear') return gardenGear().map(g=>({gear:g}));
  return keyItems();
}
/* everything that can be worn: weapons, clothes, then accessories, each in the Equip list's order (Kaitlyn's first, then her friends' in turn) */
function equipRows(){ const WHO=['kaitlyn','ivy','tiny','tituba','tex','dracula'], S=['weapon','clothes','acc'], L=[];
  const own=Object.keys(EQUIP).filter(k=>EQUIP[k].own()&&(!EQUIP[k].who||EQUIP[k].who.some(id=>member(id))));
  S.forEach(s=>{ const Q=own.filter(k=>EQUIP[k].slot===s), of=k=>EQUIP[k].who&&EQUIP[k].who.length===1?WHO.indexOf(EQUIP[k].who[0]):WHO.length;
    if(s==='acc') equipOrder('kaitlyn','acc',Q); else Q.sort((a,z)=>of(a)-of(z)||gearScore(EQUIP[z].who?EQUIP[z].who[0]:'kaitlyn',z)-gearScore(EQUIP[a].who?EQUIP[a].who[0]:'kaitlyn',a));
    Q.forEach(k=>L.push({equip:k})); });
  return L; }
const wornBy=k=>memberOrder().find(id=>EQUIP_SLOTS.some(([s])=>equipOf(id)[s]===k));
const spareOf=k=>goodsList().filter(q=>spareGear(q)===k).reduce((a,q)=>a+G.goods[q],0);
const catCount=id=>itemRows(id).length;          /* (how many kinds of thing, not how many in all) */
const catNow=()=>ITEM_CATS.find(c=>c.id===sys.cat);
function stepCat(d){ const i=ITEM_CATS.findIndex(c=>c.id===sys.cat), n=ITEM_CATS.length;
  sys.cat=ITEM_CATS[((i+d)%n+n)%n].id; sys.idx=0; sys.top=0; }
function itemBack(){ if(!sys.cat) return false; const i=ITEM_CATS.findIndex(c=>c.id===sys.cat); sys.cat=null; sys.idx=Math.max(0,i); sys.top=0; return true; }
/* the highlighted item: its name, what it's like, and its picture */
function itemInfo(r){
  if(r.equip){ const k=r.equip, w=wornBy(k), n=spareOf(k), s=EQUIP[k].slot;
    return {name:EQUIP[k].name,who:w,desc:({weapon:"Weapon",clothes:"Clothes",acc:"Accessory"})[s]+". "+equipDesc(k)+(w?" "+PARTY_INFO[w].name+" has it on.":"")+(n?" "+(n>1?n+" spares":"A spare")+" to sell at Raisin Brands.":""),
      pic:()=>(cx,cy,q)=>drawShopPic(equipPic(k),cx,cy,q,q)}; }
  if(r.crop){ const S=SPECIES[r.crop];
    return {name:S.name,n:G.crops[r.crop],desc:(S.flavor?S.flavor+" ":"")+"Eat: "+eatText(r.crop)+". Sells for "+sellPrice(r.crop)+"c at Gerald's stand.",pic:()=>(cx,cy,s)=>drawCropIcon(b,r.crop,cx,cy,s)}; }
  if(r.good){ const g=GOODS[r.good], e=goodEffect(r.good);
    const use=e&&!g.full?(battleOnly(e)?"In a fight: ":boughtGood(r.good)?"Use: ":"Eat: ")+effText(e)+"."+fightWords(r.good):"", sell=boughtGood(r.good)||g.kind==='quest'||g.kind==='wardrobe'?"":" Sells for "+goodsPrice(r.good)+"c at Raisin Brands.";
    return {name:g.name,n:G.goods[r.good],desc:(g.flavor?g.flavor+" ":"")+use+sell,pic:()=>(cx,cy,s)=>drawGoodIcon(b,r.good,cx,cy,s)}; }
  if(r.seed){ const S=SPECIES[r.seed];
    return {name:seedName(r.seed),n:G.seeds[r.seed],desc:(S.kind==='tree'?"Plant it in a stone ring.":S.kind==='raised'?"Plant it in a raised bed.":S.kind==='ground'?"Plant it in the ground plot.":"Plant it in an empty garden spot.")+" Does best in "+SEASON_NAME[S.best]+".",
      pic:()=>(cx,cy,s)=>drawShopPic(seedName(r.seed).toLowerCase(),cx,cy,s*0.75,s)}; }
  if(r.gear){ const g=r.gear, on=gardenGearOn(g);
    return {name:g.name,on,desc:cap(g.desc)+". "+(on?"On":"Off")+".",pic:()=>(cx,cy,s)=>drawShopPic(g.name.toLowerCase(),cx,cy,s,s)}; }
  const k=r.key; return {name:k.name,n:k.count,desc:k.desc,pic:()=>(cx,cy,s)=>drawShopPic(k.pic||k.name.toLowerCase(),cx,cy,s,s)};
}
function itemActivate(R){
  if(R.cat){ sys.cat=R.cat.id; sys.idx=0; sys.top=0; return; }
  if(R.equip){ say("Gear goes on from the Equip page."); sfxAt('cant_do_that'); return; }
  if(R.gear){ const g=R.gear; G.gearOff[g.id]=!G.gearOff[g.id];
    say(g.name+(G.gearOff[g.id]?" switched off.":" switched on.")); sfxAt('menu_toggle'); autoSave(); return; }
  if(R.seed){ say("Plant seeds from the garden: walk up to an empty spot."); sfxAt('cant_do_that'); return; }
  if(R.key){ say(R.key.name+": "+R.key.desc); return; }
  const k=R.crop||'g:'+R.good;
  if(R.good&&(!goodEffect(R.good)||battleOnly(goodEffect(R.good)))){ eatGood(R.good); return; }
  /* a revive, out of a fight: for a friend resting at home (who, if more than one) */
  if(R.good&&goodEffect(R.good).revive){ const L=restingFriends();
    if(!L.length){ say("Everyone's on their feet."); sfxAt('cant_do_that'); return; }
    if(L.length>1){ sys.pick={k,idx:0,list:L}; return; }
    feed(k,L[0]); return; }
  /* something that helps one person: choose who (if there's a choice); anything else
     is asked about first */
  if(oneTarget(k)){ const L=everyoneUp(), e=(isGoodKey(k)?goodEffect(k.slice(2)):EAT[k])||{}, w=neediest(e,L), i=w?L.indexOf(w):L.findIndex(n=>!pickFull(k,[n])); sys.pick={k,idx:Math.max(0,i)}; return; }      /* (even with only her: the window shows the bars fill) */
  if(allTarget(k)){ sys.pick={k,idx:0,all:true}; return; }
  sys.ask={k,idx:0};
}
function ownedGearList(){ return GEAR.filter(g=>G.gear[g.id]); }
/* ---------- Tiny One's songs outside battle (fieldUse): the same as in battle ---------- */
function fieldSkill(id,s,to){
  const M=member(id), nm=n=>PARTY_INFO[n].name, no=t=>{ say(t); sfxAt('cant_do_that'); };
  if(M.lv<s.lv) return no("Not learned yet.");
  if(isHurt(id)||M.hp<=0) return no(nm(id)+" is in no shape to sing.");
  if(M.mp<s.mp) return no(nm(id)+" doesn't have enough MP.");
  const heal=(n,h)=>{ const T=member(n), was=T.hp; T.hp=Math.min(T.maxhp,T.hp+Math.max(1,Math.round(h))); return T.hp-was; };
  let msg;
  if(s.mendAll){ const L=everyoneUp().filter(n=>member(n).hp<member(n).maxhp);
    if(!L.length) return no("Everyone's already at full HP.");
    L.forEach(n=>heal(n,member(n).maxhp*s.mendAll*healMul(id))); msg=s.name+": everyone feels better!"; }
  else if(s.mend){ const T=member(to);
    if(T.hp<=0) return no(nm(to)+" is down. Wake-Up Call can help.");
    if(T.hp>=T.maxhp) return no(nm(to)+" is already at full HP.");
    msg=s.name+": "+nm(to)+" gets back "+heal(to,T.maxhp*s.mend*healMul(id))+" HP."; }
  else if(s.revive){ const T=member(to);
    if(T.hp>0&&T.hp>=T.maxhp) return no(nm(to)+" is already at full HP.");
    if(isHurt(to)){ backUp(to,s.revive*healMul(id)); msg=nm(to)+" is back up"+(G.party.includes(to)?" and rejoins the team!":"!"); }       /* (resting at home after a fall) */
    else if(T.hp<=0){ T.hp=0; heal(to,T.maxhp*s.revive*healMul(id)); msg=nm(to)+" is back up!"; }
    else { heal(to,T.maxhp); msg=s.name+": "+nm(to)+" is at full HP!"; } }
  else return no(s.name+" is used in battle.");
  M.mp-=s.mp; sys.pick=null; say(msg);
  const v=SKILL_SOUND[s.id]||(id==='tiny'&&s.song?'tiny_songs':null)||skillVoice(s);
  if(!(v&&sfx(v)>0)) sfxAt('menu_confirm');
  autoSave();
}
function skillActivate(s){
  const id=whoId();
  if(s.team){ if(teamKnown(s.team)) say(s.name+" is used in battle."); else sfxAt('cant_do_that'); return; }      /* (123-team-attacks.js) */
  if(member(id).lv<s.lv){ sfxAt('cant_do_that'); return; }
  if(s.field){ castField(s); return; }
  if(!s.fieldUse){ say(s.name+" is used in battle."); return; }
  openSing(id,s);
}
/* Tiny One's songs from the Skills page are sung on the main screen, where everyone's HP and
   MP show (sys.focus 'sing', sys.sing): pick who on the party rows (Cheery Chirp, Wake-Up
   Call; Dawn Chorus is for everyone), and the song plays there, light rising over whoever
   it reaches as their HP fills up (SING_FILL_MS) and what they got back floats up. It stays
   on that screen to see it, or to sing again; B goes back to the Skills page. */
const SING_FILL_MS=900, SING_SHOW_MS=1800;
const singAll=s=>!!s.mendAll;
/* (the friends at home show too while he sings, in the empty spots: singRows; sys.sing.idx is a place in singList, top
   to bottom) */
function singRows(){ const L=partySlots().slice(), home=Object.keys(G.allies).filter(id=>!G.party.includes(id));
  for(let i=0;i<L.length&&home.length;i++) if(!L[i]) L[i]=home.shift();
  return L; }
const singList=()=>singRows().filter(Boolean);
const homeRows=()=>sys&&sys.sing&&sys.focus==='sing'?singRows():partySlots();       /* (who the main screen's rows show) */
function openSing(id,s){
  const L=singList(), down=L.findIndex(n=>isHurt(n)||member(n).hp<=0);
  sys.sing={by:id,skill:s,idx:s.revive&&down>=0?down:0,fx:{}}; sys.focus='sing';
  if(!s.revive){                                              /* (whoever needs it most) */
    const w=neediest({hp:1},L.filter(n=>!isHurt(n)&&member(n).hp>0)); if(w) sys.sing.idx=L.indexOf(w); }
}
const singTarget=()=>{ const L=singList(); return L[clamp(sys.sing.idx,0,L.length-1)]; };
function singNow(){
  const S=sys.sing, who=singTarget(), before={}; singList().forEach(n=>before[n]=isHurt(n)?0:member(n).hp);
  fieldSkill(S.by,S.skill,singAll(S.skill)?null:who);
  if(!singAll(S.skill)) S.idx=Math.max(0,singList().indexOf(who));               /* (one who's just rejoined may have moved to another row) */
  const P=sysPage(), now=Date.now();
  singList().forEach(n=>{ const M=member(n); if(isHurt(n)||M.hp<=before[n]) return;
    S.fx[n]={t:now,from:before[n],to:M.hp};
    const j=singRows().indexOf(n); if(j<0) return;
    const C=WIDE&&homeCard(j), x=C?C.x+C.w/2:P.x+34, y=C?C.y+110:P.y+HOME.top+j*HOME.row+26, k=C?3:1;          /* (wide: over their card's portrait) */
    glow({x,y:y+4,ring:true,r0:6*k,r1:C?C.w*0.6:34,w:2.5,life:600,col:"#8fe07a"});
    for(let i=0;i<12;i++) glow({x:x+rnd(-20,20)*(C?2.4:1),y:y+rnd(-4,22)*k,vy:-rnd(0.03,0.07),size:rnd(2.4,3.8),life:rnd(700,1000),col:i%2?'#8fe07a':'#e8ffd8',fin:true});
    for(let i=0;i<6;i++) glow({x:C?C.x+12+rnd(0,C.w-24):P.x+186+rnd(0,P.w-198),y:C?C.y+304:y-1,vy:-rnd(0.01,0.03),size:rnd(2,3),life:rnd(500,800),col:'#c8ffb0',fin:true}); });
}
/* the HP a row shows: while a song's healing fills it, on its way from what it was */
function shownHp(id){
  const M=member(id), f=sys.sing&&sys.sing.fx[id]; if(!f) return M.hp;
  const k=Math.min(1,(Date.now()-f.t)/SING_FILL_MS), e=1-Math.pow(1-k,3);
  return k>=1?M.hp:Math.round(f.from+(f.to-f.from)*e);
}
function singKey(k){
  const S=sys.sing, m=singList().length;
  if(isBack(k)){ sys.sing=null; sys.focus='list'; return; }
  if(k==='m'){ sys.sing=null; G.scene='world'; return; }
  if(isOk(k)){ singNow(); return; }
  if(!singAll(S.skill)&&(isUp(k)||isDown(k)||WIDE&&(isLeft(k)||isRight(k)))) S.idx=(S.idx+(isUp(k)||isLeft(k)?m-1:1))%m;
}
/* ---------- the Party page ----------
   The active team's five spots, top to bottom as they stand in battle (G.slots; Kaitlyn
   in the middle to begin with), empty ones too, then the friends waiting at home as
   portraits. Pick one (a spot, empty or not, or someone at home), then where it goes:
   two spots swap, and someone at home takes a spot (its friend going home). The Home
   box after the reserves sends a friend home without anyone taking their place. Kaitlyn
   can move to another spot but never home. sys.held: the row picked first. */
const PTY={top:40,row:56,resY:330,res:52,resStep:60};
/* On a wide screen the rows take the left of the page and the battle layout the right (the user, Dec 17): the place's
   battle backdrop, everyone standing in their spot at their size there (PARTY_SPOTS, fieldY, depthScale), the lit spot
   ringed, the one picked first in gold, empty spots dashed; tapping someone there picks them too. */
const partyRowW=P=>WIDE?Math.round(P.w*0.5):P.w;
const partyStage=P=>{ const x=P.x+partyRowW(P)+6; return {x,y:P.y+PTY.top,w:P.x+P.w-8-x,h:PARTY_MAX*PTY.row-4}; };
function partyStageView(R){ const ys=PARTY_SPOTS.map(s=>fieldY(s[1])), top=Math.min(...ys)-120, bot=Math.max(...ys)+26, xs=PARTY_SPOTS.map(s=>s[0]), x0=Math.min(...xs), x1=Math.max(...xs);
  const k=Math.min(R.w/(x1-x0+90),R.h/(bot-top)); return {k,ox:R.x+R.w/2-(x0+x1)/2*k,oy:R.y+(R.h-(bot-top)*k)/2-top*k}; }
const stageAt=(V,i)=>{ const [sx,sy]=PARTY_SPOTS[i]; return [V.ox+sx*V.k,V.oy+fieldY(sy)*V.k]; };
function drawPartyStage(P){
  const R=partyStage(P), V=partyStageView(R);
  b.save(); b.beginPath(); b.roundRect(R.x,R.y,R.w,R.h,6); b.clip(); b.fillStyle='#0a0f2a'; b.fillRect(R.x,R.y,R.w,R.h);
  b.save(); b.translate(V.ox,V.oy); b.scale(V.k,V.k); b.imageSmoothingEnabled=true;
  const im=backdropImg(), T0=BAND_TOP(), T1=BAND_BOT(); if(im){ const [x,y,w,h]=backPlace(im,backdropKey(),T0,T1); drawBackPic(b,im,x,y,w,h,T1); }
  b.restore();
  b.fillStyle='rgba(10,15,42,.18)'; b.fillRect(R.x,R.y,R.w,R.h);
  const S=partySlots(), t=G.t;
  S.forEach((id,i)=>{ const [x,y]=stageAt(V,i), s=depthScale(PARTY_SPOTS[i][1])*V.k, lit=sys.focus==='list'&&sys.idx===i, held=sys.held===i;
    b.save(); b.translate(x,y); b.scale(1,0.34);
    if(lit||held){ b.strokeStyle=held?'rgba(255,224,138,.95)':'rgba(255,224,138,'+(0.55+0.3*Math.sin(t/220))+')'; b.lineWidth=2.4; b.beginPath(); b.arc(0,0,26*s,0,TAU); b.stroke(); }
    if(!id){ b.setLineDash([4,4]); b.strokeStyle='rgba(200,212,255,.5)'; b.lineWidth=1.6; b.beginPath(); b.arc(0,0,20*s,0,TAU); b.stroke(); b.setLineDash([]); }
    else { const g=b.createRadialGradient(0,0,0,0,0,20*s); g.addColorStop(0,'rgba(0,0,0,.35)'); g.addColorStop(1,'rgba(0,0,0,0)'); b.fillStyle=g; b.beginPath(); b.arc(0,0,20*s,0,TAU); b.fill(); }
    b.restore();
    if(id){ const ms=s*(MEMBER_SIZE[id]||1); b.save(); b.translate(x,y); b.scale(ms,ms); if(!G.party.includes(id)||isHurt(id)) b.globalAlpha=0.5; drawStance(b,id,0,0); b.restore(); } });
  b.restore();
}
function partyStageAt(x,y){ const P=SYSW.page, R=partyStage(P); if(!WIDE||x<R.x||x>R.x+R.w||y<R.y||y>R.y+R.h) return -1;
  const V=partyStageView(R); let best=-1, bd=1e9; PARTY_SPOTS.forEach((s,i)=>{ const [sx,sy]=stageAt(V,i), d=Math.hypot(x-sx,(y-sy+28*V.k)*0.7); if(d<bd){ bd=d; best=i; } });
  return bd<70*V.k?best:-1; }
const partyReserves=()=>Object.keys(G.allies).filter(id=>!G.party.includes(id));
function partyRows(){ return partySlots().map((id,slot)=>({slot,id})).concat(partyReserves().map(id=>({res:id})),[{home:true}]); }
/* the boxes along the bottom (the reserves, then Home): smaller when there are many */
function resLayout(){ const n=partyReserves().length+1, size=Math.min(PTY.res,Math.floor((SYSW.page.w-28)/n)-8); return {n,size,step:size+8}; }
function partyPick(i){
  const R=partyRows();
  if(sys.held==null){ sys.held=i; sfxAt('menu_confirm'); return; }
  const a=R[sys.held], z=R[i]; sys.held=null;
  if(a&&z&&a!==z&&!(a.res&&z.res&&a.res===z.res)) partySwap(a,z);
}
function partySwap(a,z){
  const S=G.slots, nm=id=>PARTY_INFO[id].name, no=t=>{ say(t); sfxAt('cant_do_that'); };
  if(a.home||z.home){ const o=a.home?z:a;                /* Home: whoever's in that spot goes home */
    if(o.home||o.res){ no(o.res?nm(o.res)+" is already at home.":"Pick someone in the team to send home."); return; }
    if(!o.id){ no("No one's in that spot."); return; }
    if(o.id==='kaitlyn'){ no("Kaitlyn always leads the way."); return; }
    S[o.slot]=null; say(nm(o.id)+" heads home to rest."); G.party=S.filter(Boolean); partySlots(); sfxAt('menu_confirm'); autoSave(); return; }
  if(a.res&&z.res){ no("Pick a spot in the team for them."); return; }
  if(a.res) [a,z]=[z,a];                         /* a is a spot from here on */
  if(!z.res){ const i=a.slot, j=z.slot, x=S[i], y=S[j]; if(!x&&!y) return;
    S[i]=y; S[j]=x;
    say(x&&y?nm(x)+" and "+nm(y)+" swap places.":nm(x||y)+" moves to another spot."); }
  else { const r=z.res, out=S[a.slot];
    if(isHurt(r)){ no(nm(r)+" is still recovering at home."); return; }
    if(out==='kaitlyn'){ no("Kaitlyn always leads the way."); return; }
    S[a.slot]=r; say(nm(r)+" joins the team!"+(out?" "+nm(out)+" will wait at home.":"")); }
  G.party=S.filter(Boolean); partySlots(); sfxAt('menu_confirm'); autoSave();
}
/* straight home, or straight into the team's first empty spot (square: the user, Dec 22) */
function partyQuick(i){ const R=partyRows(), r=R[i]; sys.held=null; if(!r||r.home) return;
  if(r.res){ const j=partySlots().indexOf(null); if(j<0){ say("The team's full."); sfxAt('cant_do_that'); return; }
    partySwap(R[j],r); sys.idx=Math.min(i,partyRows().length-1); return; }
  if(!r.id){ sfxAt('cant_do_that'); return; } partySwap(r,{home:true}); }
/* which row is at x,y on the page (-1 for none) */
function partyAt(x,y){
  const P=SYSW.page, j=Math.floor((y-P.y-PTY.top)/PTY.row), st=partyStageAt(x,y);
  if(st>=0) return st;
  if(x>P.x+4&&x<P.x+partyRowW(P)-4&&j>=0&&j<PARTY_MAX) return j;
  const L=resLayout(), ry=P.y+PTY.resY+24; if(y<ry||y>ry+L.size) return -1;
  const k=Math.floor((x-P.x-14)/L.step);
  return k>=0&&k<L.n&&x-P.x-14-k*L.step<=L.size?PARTY_MAX+k:-1;
}
function partyKey(k){
  const n=partyRows().length, S=PARTY_MAX;
  if(isUp(k)) sys.idx=sys.idx>=S?S-1:(sys.idx+S-1)%S;
  else if(isDown(k)) sys.idx=sys.idx<S-1?sys.idx+1:sys.idx===S-1&&n>S?S:sys.idx>=S?sys.idx:0;
  else if(isLeft(k)&&sys.idx>S) sys.idx--;
  else if(isRight(k)&&sys.idx>=S&&sys.idx<n-1) sys.idx++;
  else if(isOk(k)) partyPick(sys.idx);
  else if(k==='o'||k==='f') partyQuick(sys.idx);
  else if(isBack(k)){ if(sys.held!=null) sys.held=null; else sys.focus='tabs'; }
  else if(k==='m') G.scene='world';
}
/* a portrait in a dark box; the party's fill theirs, on their own colours, as the wide screen's cards do (portFill: 42-wide-menus.js; Dec 26) */
function portraitBox(id,x,y,w,h){
  if(PARTY_INFO[id]&&typeof portFill==='function'){ portFill(id,x,y,w,h,{z:id==='kaitlyn'?1:PORT_COL[id]&&id!=='dracula'?1.12:1,r:4}); return; }
  const g=b.createLinearGradient(0,y,0,y+h); g.addColorStop(0,'#8fa0dc'); g.addColorStop(1,'#1c2558'); b.fillStyle=g; b.beginPath(); b.roundRect(x,y,w,h,5); b.fill();       /* (everyone else's: the window's own blues, a soft rim; it was a flat black square) */
  b.strokeStyle='rgba(230,234,246,.8)'; b.lineWidth=1.3; b.stroke();
  const im=portraitImg(id); if(!im) return;
  const ph=h-2, pw=ph*im.naturalWidth/im.naturalHeight;
  b.save(); b.beginPath(); b.roundRect(x+0.7,y+0.7,w-1.4,h-1.4,4.4); b.clip(); b.imageSmoothingEnabled=true;
  b.drawImage(im,x+w/2-pw/2,y+1.4,pw,ph); b.restore();
}
/* a lit row: the one picked first glows gold, the highlighted one is lit blue */
function litBox(x,y,w,h,sel,held){
  b.fillStyle=held?'rgba(255,214,110,.32)':sel?'rgba(150,180,255,.3)':'rgba(10,15,42,.25)';
  b.beginPath(); b.roundRect(x,y,w,h,5); b.fill();
  if(sel||held){ b.strokeStyle=held?'rgba(255,224,138,.95)':'rgba(255,224,138,.6)'; b.lineWidth=1.2; b.beginPath(); b.roundRect(x+0.5,y+0.5,w-1,h-1,5); b.stroke(); }
}
const partyLit=(x,y,w,h,i)=>litBox(x,y,w,h,sys.focus==='list'&&sys.idx===i,sys.held===i);
function drawPartyBack(P){
  const PR={...P,w:partyRowW(P)};
  partySlots().forEach((id,i)=>{ const y=P.y+PTY.top+i*PTY.row;
    partyLit(P.x+6,y,PR.w-12,PTY.row-4,i);
    if(!id){ b.strokeStyle='rgba(200,212,255,.25)'; b.setLineDash([3,3]); b.strokeRect(P.x+11.5,y+3.5,45,45); b.setLineDash([]); return; }
    memberRowBack(PR,id,y); });
  if(WIDE) drawPartyStage(P);
  b.fillStyle='rgba(255,224,138,.25)'; b.fillRect(P.x+12,P.y+PTY.resY+18,P.w-24,1);
  const L=resLayout(), res=partyReserves();
  res.forEach((id,k)=>{ const x=P.x+14+k*L.step, y=P.y+PTY.resY+24;
    partyLit(x-3,y-3,L.size+6,L.size+6,PARTY_MAX+k); portraitBox(id,x,y,L.size,L.size);
    if(isHurt(id)){ b.fillStyle='rgba(60,10,20,.5)'; b.fillRect(x,y,L.size,L.size); } });
  /* Home: a dashed box with a little house in it */
  { const k=res.length, x=P.x+14+k*L.step, y=P.y+PTY.resY+24, s=L.size;
    partyLit(x-3,y-3,s+6,s+6,PARTY_MAX+k);
    b.strokeStyle='rgba(200,212,255,.45)'; b.setLineDash([3,3]); b.strokeRect(x+0.5,y+0.5,s-1,s-1); b.setLineDash([]);
    const cx=x+s/2, cy=y+s/2+2, r=s*0.22;
    b.fillStyle='rgba(255,224,138,.8)'; b.beginPath(); b.moveTo(cx-r*1.3,cy-r*0.2); b.lineTo(cx,cy-r*1.4); b.lineTo(cx+r*1.3,cy-r*0.2); b.closePath(); b.fill();
    b.fillRect(cx-r,cy-r*0.2,r*2,r*1.4); b.fillStyle='rgba(10,15,42,.8)'; b.fillRect(cx-r*0.3,cy+r*0.4,r*0.6,r*0.8); }
}
function drawPartyText(P){
  const PR={...P,w:partyRowW(P)};
  partySlots().forEach((id,i)=>{ const y=P.y+PTY.top+i*PTY.row;
    if(!id){ TS("Empty spot",P.x+66,y+30,18,'#7c84b0'); return; }
    memberRowText(PR,id,y); });

  const res=partyReserves();
  TS("Reserves",P.x+14,P.y+PTY.resY+12,20,'#ffe08a',null,true);
  const L=resLayout();
  res.forEach((id,k)=>{ const x=P.x+14+k*L.step+L.size/2, y=P.y+PTY.resY+24+L.size+13;
    TS(isHurt(id)?"hurt "+(G.allies[id].hurtUntil-G.day)+"d":PARTY_INFO[id].name,x,y,fitSize(PARTY_INFO[id].name,13,L.step-2,false,9),isHurt(id)?'#ffb0a8':'#c8d4ff','center'); });
  TS("Send home",P.x+14+res.length*L.step+L.size/2,P.y+PTY.resY+24+L.size+13,fitSize("Send home",13,L.step+4,false,9),'#ffe08a','center');
  { const r=sys.focus==='list'&&sys.held==null&&partyRows()[sys.idx];                   /* (what square does with whoever's lit) */
    if(r&&!IS_TOUCH&&(r.res&&!isHurt(r.res)&&partySlots().includes(null)||r.id&&r.id!=='kaitlyn')) TS(sideBtn('square','opt')+(r.res?"Into the team":"To the reserves"),P.x+P.w-14,P.y+26,16,'#ffe08a','right'); }
  const R=partyRows(), h=sys.held!=null&&R[sys.held];          /* (once someone's picked, where they go: no other words, the user, Dec 17) */
  const hint=h?(h.home?"Now pick who goes home.":h.res||h.id?"Now pick where "+PARTY_INFO[h.res||h.id].name+" goes (or Home).":"Now pick who goes in this spot."):"";
  if(hint&&!(G.msgT>0)) TS(hint,P.x+P.w/2,P.y+P.h-12,14,'#ffe08a','center');
}
/* ---------- a member's row (the main screen and the Party page) ----------
   Portrait, name and class, level, and HP and MP with their numbers and bars. The HP/MP
   labels line up, with room for numbers up to 999/999. */
const memberGx=P=>WIDE?Math.min(244,P.w-104):186;          /* (where a row's bars begin: further along where the words are bigger) */
function memberRowBack(P,id,y){
  const M=member(id), away=!G.party.includes(id);
  portraitBox(id,P.x+11,y+3,46,46);
  if(away){ b.fillStyle='rgba(10,15,42,.45)'; b.fillRect(P.x+11,y+3,46,46); }
  const gx=P.x+memberGx(P), gw=P.w-12-memberGx(P);
  gauge(gx,y+25,gw,5,shownHp(id),M.maxhp,'#e8504a','#ffa8a0'); gauge(gx,y+39,gw,5,M.mp,memberMaxMp(id),'#4aa8f0','#b0e0ff');
}
function memberRowText(P,id,y){
  const M=member(id), away=!G.party.includes(id), nm=PARTY_INFO[id].name;
  const gx=memberGx(P), tight=WIDE&&gx<230;          /* (beside the battle picture there's no room for the class: its words ran into the HP and MP) */
  if(tight){ const lv="Lv."+M.lv; TS(nm,P.x+66,y+16,fitSize(nm,19,P.w-12-66-TW(lv,16,true)-8,true),away?'#aab6e8':'#f4f6ff',null,true); }
  else TS(nm,P.x+66,y+21,fitSize(nm,20,memberGx(P)-106,true),away?'#aab6e8':'#f4f6ff',null,true);
  if(!tight){ const cl=MEMBER_CLASS[id]||""; TS(cl,P.x+66,y+40,fitSize(cl,14,gx-102),'#ffe08a'); }
  TS("Lv."+M.lv,tight?P.x+P.w-14:P.x+gx,y+(tight?16:17),16,'#ffe08a',tight?'right':null,true);
  if(away) TS(isHurt(id)?"hurt "+(G.allies[id].hurtUntil-G.day)+"d":"at home",P.x+P.w-12,y+17,13,isHurt(id)?'#ffb0a8':'#8a94c4','right');
  const lx=P.x+gx-4-TW("999/999",13)-4;
  const f=sys.sing&&sys.sing.fx[id], ago=f?Date.now()-f.t:1e9;
  if(ago<SING_SHOW_MS){ m.save(); m.globalAlpha=Math.min(1,(SING_SHOW_MS-ago)/400);   /* what the song gave back, floating up */
    TO("+"+(f.to-f.from),P.x+34,y+34-Math.min(1,ago/700)*18,19,'#b8f0a0','center',true); m.restore(); }
  [["HP",shownHp(id)+"/"+M.maxhp,y+30,'#ffb0a8'],["MP",M.mp+"/"+memberMaxMp(id),y+44,'#a8d8ff']].forEach(([lab,v,ty,col])=>{
    TS(v,P.x+gx-4,ty,13,col,'right'); TS(lab,lx,ty,12,'#c8d4ff','right',true); });
}
/* ---------- the main screen ----------
   The party (and anyone at home) with their class, level, HP and MP; this season's
   week as a calendar (days gone crossed out, today circled); where she is, and the
   season. While picking whose page to open (sys.focus 'who') a row is lit. */
const HOME={top:10,row:56,cal:308,calH:32,loc:378};
/* the calendar: two rows of wider cards, each with its weekday at the top (CAL_ROWS; ?cal=1 in the
   address shows the old single row, the weekdays above it) */
const CAL_ROWS=/[?&]cal=1\b/.test(location.search)?1:2;
const CAL=CAL_ROWS>1?{h:48,gap:4,top:-14}:{h:44,gap:0,top:6};          /* a calendar day's card */
if(CAL_ROWS>1) HOME.loc=418;                   /* (where she is, below the second row) */
function calCell(P,d){ const per=Math.ceil(DAYS_PER_SEASON/CAL_ROWS), r=Math.floor(d/per), c=d%per, cw=(P.w-24)/per;
  return {x:P.x+12+c*cw+1, y:P.y+HOME.cal+CAL.top+r*(CAL.h+CAL.gap), w:cw-2, cw}; }
/* the main screen shows the five spots as they stand (G.slots), an empty one left blank;
   friends at home aren't shown (their pages are still a left/right away) */
const homeRowAt=(P,y,x)=>{ if(WIDE) return homeCardAt(x,y); const j=Math.floor((y-P.y-HOME.top)/HOME.row); return j>=0&&j<PARTY_MAX&&homeRows()[j]?j:-1; };
const whoInParty=()=>clamp(sys.who,0,G.party.length-1);
function drawHomeBack(P){
  if(WIDE){ drawHomeCards(); return; }                      /* (tall cards: 42-wide-menus.js) */
  homeRows().forEach((id,i)=>{ if(!id) return; const y=P.y+HOME.top+i*HOME.row;
    const lit=sys.focus==='who'?whoId()===id:sys.focus==='sing'&&(singAll(sys.sing.skill)?!isHurt(id):singTarget()===id);
    litBox(P.x+6,y,P.w-12,HOME.row-4,lit,false); memberRowBack(P,id,y); });
  /* the calendar: a card a day (CAL), the day's weather (or festival flag) at its foot; days
     gone faded with a tick, today lifted and lit in gold */
  const today=dayOfSeason(), first=G.day-today+1;
  for(let d=0;d<DAYS_PER_SEASON;d++){ const C=calCell(P,d), x=C.x, w=C.w, now=d+1===today, gone=d+1<today, y=C.y-(now?2:0), h=CAL.h+(now?4:0);
    b.save();
    if(now){ b.shadowColor='rgba(255,214,110,.75)'; b.shadowBlur=8; }
    const g=b.createLinearGradient(0,y,0,y+h);
    if(now){ g.addColorStop(0,'#fff3c8'); g.addColorStop(1,'#f0c860'); }
    else if(gone){ g.addColorStop(0,'rgba(120,130,175,.35)'); g.addColorStop(1,'rgba(60,70,120,.35)'); }
    else { g.addColorStop(0,'#e8ecfa'); g.addColorStop(1,'#b8c2e4'); }
    b.fillStyle=g; b.beginPath(); b.roundRect(x,y,w,h,4); b.fill(); b.shadowBlur=0;
    b.fillStyle=now?'#c8901a':gone?'rgba(150,160,210,.35)':SEASON_COL[season()][0];      /* (the top band, in the season's colour) */
    b.beginPath(); b.roundRect(x,y,w,5,[4,4,0,0]); b.fill();
    b.strokeStyle=now?'#a8741a':gone?'rgba(150,160,210,.3)':'rgba(255,255,255,.7)'; b.lineWidth=now?1.4:1;
    b.beginPath(); b.roundRect(x+0.5,y+0.5,w-1,h-1,4); b.stroke();
    const F=festOf(first+d), iy=y+h-9;
    b.globalAlpha=gone?0.45:1;
    b.fillStyle='rgba(24,32,74,.85)'; b.beginPath(); b.arc(x+w/2,iy,Math.min(8.5,w/2-1.5),0,7); b.fill();   /* (a dark disc, so pale icons show) */
    if(F) festFlag(b,x+w/2,iy,6,F.icon); else weatherIcon(b,wxOf(first+d),x+w/2,iy,6,false);
    b.globalAlpha=1;
    if(gone){ b.strokeStyle='rgba(126,224,138,.85)'; b.lineWidth=2; b.lineCap='round';   /* (a tick for each day gone) */
      const ty=CAL_ROWS>1?y+28:y+15, k=CAL_ROWS>1?0.6:1;
      b.beginPath(); b.moveTo(x+w/2-w*0.22*k,ty); b.lineTo(x+w/2-w*0.05*k,ty+5); b.lineTo(x+w/2+w*0.24*k,ty-5); b.stroke(); }
    b.restore(); }
  /* where she is, and the season: a medallion */
  const sy=P.y+HOME.loc, mx=P.x+P.w-26;
  seasonBadge(b,season(),mx,sy+2,17);
}
/* the season's colours: [main, light, dark] */
const SEASON_COL={spring:['#e87aa8','#ffd8e8','#8a3a64'],summer:['#e8a830','#fff0b0','#8a5a10'],
  fall:['#d8682a','#ffd0a0','#7a3010'],winter:['#2e6aae','#8cbce8','#163c6a']};
/* a round badge: a ring in the season's colours, its picture glowing in the middle */
function seasonBadge(c,s,x,y,r){
  const C=SEASON_COL[s]||SEASON_COL.spring;
  c.save();
  c.shadowColor=C[0]; c.shadowBlur=10;
  const g=c.createRadialGradient(x-r*0.3,y-r*0.35,r*0.1,x,y,r);
  g.addColorStop(0,'#ffffff'); g.addColorStop(0.45,C[1]); g.addColorStop(1,C[0]);
  c.fillStyle=g; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill(); c.shadowBlur=0;
  c.lineWidth=2.2; c.strokeStyle='#fff8e8'; c.stroke();
  c.lineWidth=1; c.strokeStyle=C[2]; c.beginPath(); c.arc(x,y,r+1.6,0,TAU); c.stroke();
  c.restore();
  seasonIcon(c,s,x,y,r*0.68);
}
/* a little picture of the season: a blossom, the sun, a maple leaf or a snowflake */
function seasonIcon(c,s,x,y,r){
  c.save(); c.translate(x,y); c.lineJoin='round'; c.lineCap='round';
  if(s==='spring'){                                    /* a cherry blossom: five notched petals */
    for(let i=0;i<5;i++){ const a=i*TAU/5-Math.PI/2;
      c.save(); c.rotate(a);
      const g=c.createLinearGradient(0,0,r,0); g.addColorStop(0,'#ffe4f0'); g.addColorStop(1,'#f07aa8');
      c.fillStyle=g; c.strokeStyle='#b84a7a'; c.lineWidth=r*0.07;
      c.beginPath(); c.moveTo(0,0); c.bezierCurveTo(r*0.35,-r*0.55,r*1.0,-r*0.42,r*0.98,-r*0.08);
      c.lineTo(r*0.84,0); c.lineTo(r*0.98,r*0.08); c.bezierCurveTo(r*1.0,r*0.42,r*0.35,r*0.55,0,0); c.fill(); c.stroke();
      c.restore(); }
    c.fillStyle='#ffe08a'; c.beginPath(); c.arc(0,0,r*0.22,0,TAU); c.fill();
    c.fillStyle='#e8a030'; for(let i=0;i<5;i++){ const a=i*TAU/5; c.beginPath(); c.arc(Math.cos(a)*r*0.32,Math.sin(a)*r*0.32,r*0.07,0,TAU); c.fill(); } }
  else if(s==='summer'){                               /* the sun: rays and a glowing face */
    for(let i=0;i<12;i++){ const a=i*TAU/12, l=i%2?0.82:1.02;
      c.strokeStyle=i%2?'#ffd060':'#f0a020'; c.lineWidth=r*(i%2?0.12:0.17);
      c.beginPath(); c.moveTo(Math.cos(a)*r*0.62,Math.sin(a)*r*0.62); c.lineTo(Math.cos(a)*r*l,Math.sin(a)*r*l); c.stroke(); }
    const g=c.createRadialGradient(-r*0.15,-r*0.18,r*0.05,0,0,r*0.52); g.addColorStop(0,'#fff8c0'); g.addColorStop(1,'#f0a828');
    c.fillStyle=g; c.beginPath(); c.arc(0,0,r*0.5,0,TAU); c.fill(); c.strokeStyle='#c87818'; c.lineWidth=r*0.06; c.stroke(); }
  else if(s==='fall'){                                 /* a maple leaf, shaded, with its veins */
    const pts=[[0,-1],[0.2,-0.5],[0.62,-0.66],[0.47,-0.2],[0.95,0],[0.42,0.2],[0.52,0.56],[0.09,0.38],[0.05,0.62],[-0.05,0.62],[-0.09,0.38],[-0.52,0.56],[-0.42,0.2],[-0.95,0],[-0.47,-0.2],[-0.62,-0.66],[-0.2,-0.5]];
    const g=c.createLinearGradient(-r,-r,r,r); g.addColorStop(0,'#ffb040'); g.addColorStop(0.55,'#e8602a'); g.addColorStop(1,'#a8301a');
    c.fillStyle=g; c.strokeStyle='#6a2010'; c.lineWidth=r*0.07;
    c.beginPath(); pts.forEach(([px,py],i)=>i?c.lineTo(px*r,py*r):c.moveTo(px*r,py*r)); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle='rgba(120,30,10,.7)'; c.lineWidth=r*0.06;
    [[0,-0.85],[0.75,-0.05],[-0.75,-0.05],[0.42,0.45],[-0.42,0.45]].forEach(([px,py])=>{ c.beginPath(); c.moveTo(0,r*0.35); c.lineTo(px*r,py*r); c.stroke(); });
    c.strokeStyle='#6a2010'; c.lineWidth=r*0.1; c.beginPath(); c.moveTo(0,r*0.35); c.lineTo(r*0.05,r*1.0); c.stroke(); }
  else {                                               /* a snowflake, its arms branched and glowing */
    c.shadowColor='#bfe4ff'; c.shadowBlur=r*0.5;
    for(let i=0;i<6;i++){ const a=i*Math.PI/3, ex=Math.cos(a)*r, ey=Math.sin(a)*r;
      c.strokeStyle='#ffffff'; c.lineWidth=r*0.16; c.beginPath(); c.moveTo(0,0); c.lineTo(ex,ey); c.stroke();
      for(const t of [0.45,0.72]){ const bx=Math.cos(a)*r*t, by=Math.sin(a)*r*t, l=r*(t<0.5?0.3:0.22);
        for(const s2 of [-1,1]){ const b2=a+s2*0.75; c.beginPath(); c.moveTo(bx,by); c.lineTo(bx+Math.cos(b2)*l,by+Math.sin(b2)*l); c.stroke(); } } }
    c.shadowBlur=0; c.fillStyle='#d8f0ff'; c.beginPath(); c.arc(0,0,r*0.16,0,TAU); c.fill(); }
  c.restore();
}
/* the largest size (down to lo) at which t fits in w */
const fitSize=(t,size,w,bold,lo)=>{ let s=size; while(s>(lo||9)&&TW(t,s,bold)>w) s--; return s; };
function drawHomeText(P){
  if(WIDE){ drawHomeCardWords(); return; }
  homeRows().forEach((id,i)=>{ if(id) memberRowText(P,id,P.y+HOME.top+i*HOME.row); });
  const today=dayOfSeason();
  for(let d=0;d<DAYS_PER_SEASON;d++){ const C=calCell(P,d), now=d+1===today, gone=d+1<today, mx=C.x+C.w/2, y=C.y-(now?2:0), nm=WEEKDAYS[d];
    if(CAL_ROWS>1) T(nm,mx,y+15,fitSize(nm,10,C.w-4,now,7),now?'#6a3a08':gone?'rgba(190,198,235,.55)':'#3a4478','center',now);   /* (its weekday, on the card) */
    else TS(nm,mx,P.y+HOME.cal+2,fitSize(nm,11,C.cw-1,false,7),now?'#ffe08a':'#aab6e8','center',now);
    if(gone) continue;                             /* (a day gone shows its tick instead) */
    T(String(d+1),mx,y+(CAL_ROWS>1?30:22),now?20:18,now?'#6a3a08':'#2a3466','center',true); }
  const sy=P.y+HOME.loc, pl=placeName();
  TS(pl,P.x+14,sy+2,fitSize(pl,24,P.w-100,true),'#f4f6ff',null,true);
  TS(weekday()+", "+SEASON_NAME[season()]+" "+dayOfSeason()+"  ·  "+(festNow()?festNow().name:wx().name)+(songday()?"  ·  songs +"+Math.round((SONGDAY_MUL-1)*100)+"%":""),P.x+14,sy+22,15,'#c8d4ff');
  TS(SEASON_NAME[season()],P.x+P.w-48,sy+8,17,(SEASON_COL[season()]||SEASON_COL.spring)[1],'right',true);
  const t=sysTab(), sg=sys.sing&&sys.focus==='sing'?sys.sing.skill:null;
  if(sg){ if(!(G.msgT>0)) TS(singAll(sg)?HT("Tap to sing "+sg.name+" for everyone",sg.name+" for everyone")
    :HT("Tap who to sing "+sg.name+" for",sg.name+": for whom?"),P.x+P.w/2,P.y+P.h-14,14,'#ffe08a','center'); return; }
  const hint=sys.focus==='who'?HT("Tap whose "+t+" to see","Whose "+t+"?")
    :HT("Tap "+t+" again to open it","");
  if(!(G.msgT>0)) TS(hint,P.x+P.w/2,P.y+P.h-14,14,sys.focus==='who'?'#ffe08a':'#8a94c4','center');
}
/* a chance as a percent, to a tenth where it isn't whole */
const critText=c=>{ const v=Math.round(c*1000)/10; return v+"%"; };
/* ---------- the Equip page ----------
   Her four slots down the left, her stats on the right. The highlighted slot's choices
   are listed below; A on a slot moves the cursor into them (sys.eq), and the stats show
   what wearing the highlighted one would change. */
/* optY: the Optimize button, under the slots (a row of its own, the fifth) */
const EQP={slotY:96,slotH:34,slotW:126,statX:140,statY:107,statH:15.6,optY:234,optH:19,listY:265,row:19.5,foot:92};
/* the chances under the stats on Status and Equip (the user, Dec 24: dodge and inspired beside the crit rate) */
const RATES={crit:{name:"Crit rate",short:"Crit",get:id=>critBase(id),max:0.5,col:['#ff9a3a','#ffd0a0'],about:id=>"The chance a hit is critical (x"+CRIT_MUL+" damage). Luck raises it, and so does some gear"+(PARTY_INFO[id].crit?"; her claws find the soft spots too.":".")},
  dodge:{name:"Dodge rate",short:"Dodge",get:id=>dodgeBase(id),max:0.6,col:['#6ac0ff','#c8e8ff'],about:()=>"The chance a pest's blow misses altogether. Some gear raises it, and so do skill trees."},
  insp:{name:"Inspired rate",short:"Inspired",get:id=>inspireBase(id),max:0.3,col:['#e08aff','#f4d0ff'],about:()=>"The chance a skill or song is inspired: every hit critical, and healing half as strong again."}}, RATE_KEYS=Object.keys(RATES);
const EQ_STATS=STATS.concat(RATE_KEYS), EQP_BASE={...EQP};
const STAT_SHORT={hp:'HP',mp:'MP',str:'Str',agi:'Agi',def:'Def',int:'Int',luk:'Luck',crit:'Crit',dodge:'Dodge',insp:'Insp.'};
/* (beside the deck of cards the page's words are bigger, sized by wpx: ez(its size here, its size there)) */
const ez=(n,l)=>typeof cardMode==='function'&&cardMode()?wpx(l):n;
const eqFit=()=>Math.floor((SYSW.page.h-EQP.listY-EQP.foot-8)/EQP.row);
function openEquipPick(id,slot){
  const L=equipChoices(id,slot);
  if(L.length<2&&!equipOf(id)[slot]){ say("Nothing to wear here yet."); sfxAt('cant_do_that'); return; }
  const i=Math.max(0,L.indexOf(equipOf(id)[slot]||null));
  sys.eq={id,slot,list:L,idx:i,top:Math.max(0,i-eqFit()+1)}; sfxAt('menu_confirm');
}
function eqSee(){ const E=sys.eq, n=eqFit(); if(E.idx<E.top) E.top=E.idx; if(E.idx>=E.top+n) E.top=E.idx-n+1; }
function eqWear(){ const E=sys.eq; sys.eq=null; wearEquip(E.id,E.slot,E.list[E.idx]); }
/* a member's stats as they'd be with k in that slot (worked out, then put back) */
function statsWith(id,slot,k){
  const E=equipOf(id), was=E[slot]; E[slot]=k;
  const o={}; STATS.forEach(s=>o[s]=statOf(id,s)); RATE_KEYS.forEach(k=>o[k]=RATES[k].get(id)); E[slot]=was; return o;
}
const eqSlotNow=()=>EQUIP_SLOTS[clamp(sys.idx,0,EQUIP_SLOTS.length-1)][0];
/* what the list below shows: the open choice list, or the highlighted slot's choices */
const eqShown=()=>sys.eq?sys.eq:{list:equipChoices(whoId(),eqSlotNow()),idx:-1,top:0};
function drawEquipBack(P){
  const id=whoId();
  EQUIP_SLOTS.forEach(([slot],i)=>{ const y=P.y+EQP.slotY+i*EQP.slotH, k=equipOf(id)[slot];
    litBox(P.x+6,y,EQP.slotW,EQP.slotH-3,sys.focus==='list'&&sys.idx===i&&!sys.eq,sys.eq&&sys.eq.slot===slot);
    if(k) drawShopPic(equipPic(k),P.x+26,y+EQP.slotH/2-1,EQP.slotH-8,EQP.slotH-8); });
  b.fillStyle='rgba(10,15,42,.3)'; b.beginPath(); b.roundRect(P.x+EQP.statX-4,P.y+EQP.slotY,P.w-EQP.statX-6,EQP.optY+EQP.optH-EQP.slotY,5); b.fill();
  winButton(P.x+6,P.y+EQP.optY,EQP.slotW,EQP.optH,sys.focus==='list'&&sys.idx===4&&!sys.eq,!!sys.eq);
  b.fillStyle='rgba(200,212,255,.3)'; b.fillRect(P.x+12,P.y+EQP.listY-6,P.w-24,1);
  const L=eqShown(), et=glide(sys,'eq',L.top,whoId()+':'+eqSlotNow()+':'+!!sys.eq);           /* (gliding, like the other lists) */
  clipTo(b,P.x,P.y+EQP.listY-1,P.w,eqFit()*EQP.row+1);
  if(sys.eq&&L.idx>=0) winCursor(P.x+6,P.y+EQP.listY+(L.idx-et)*EQP.row,P.w-12,EQP.row-1);
  unclip(b);
  /* the footer: the picture of what's highlighted */
  const F={x:P.x+6,y:P.y+P.h-EQP.foot-4,w:P.w-12,h:EQP.foot}; rpgWin(F);
  const k=sys.eq?sys.eq.list[sys.eq.idx]:sys.focus==='list'&&sys.idx===4?null:equipOf(id)[eqSlotNow()];
  b.fillStyle='rgba(10,15,42,.4)'; b.beginPath(); b.roundRect(F.x+8,F.y+10,48,48,5); b.fill();
  if(k){ drawShopPic(equipPic(k),F.x+32,F.y+34,42,42);
    wearers(k).forEach((q,i)=>{ const R=wearBox(F,i); portFill(q.id,R.x,R.y,R.w,R.h,{r:4});
      if(!q.on){ b.fillStyle='rgba(22,30,86,.74)'; b.beginPath(); b.roundRect(R.x-1,R.y-1,R.w+2,R.h+2,4); b.fill(); } }); }
}
/* who can wear what's highlighted, along the footer's foot: everyone's face, dimmed if it isn't for them, with how it'd suit them
   against what they have on (▲ ▼ =), as in the shops (wearers, 42-wide-menus.js) */
const wearBox=(F,i)=>{ const W=typeof cardMode==='function'&&cardMode(), s=W?52:35; return {x:F.x+8+i*s,y:F.y+F.h-(W?28:27),w:W?30:22,h:22}; };
function drawEquipText(P){
  const id=whoId(), E=sys.eq;
  EQUIP_SLOTS.forEach(([slot,name],i)=>{ const y=P.y+EQP.slotY+i*EQP.slotH, k=equipOf(id)[slot], nm=k?EQUIP[k].name:"—";
    TS(name,P.x+46,y+EQP.slotH*0.35,ez(12,10.5),'#8a94c4');
    TS(nm,P.x+46,y+EQP.slotH*0.78,fitSize(nm,ez(16,14),EQP.slotW-44,sys.idx===i),k?'#f4f6ff':'#7c84b0',null,sys.idx===i); });
  TS(sideBtn("square","opt")+"Optimize",P.x+6+EQP.slotW/2,P.y+EQP.optY+EQP.optH*0.71,ez(15,13.5),E?'#8a94c4':'#ffe08a','center',true);
  /* the stats, and what the highlighted choice would change */
  const now={}; STATS.forEach(s=>now[s]=statOf(id,s)); RATE_KEYS.forEach(k=>now[k]=RATES[k].get(id));
  const then=E?statsWith(id,E.slot,E.list[E.idx]):null, M=member(id);
  EQ_STATS.forEach((s,i)=>{ const y=P.y+EQP.statY+i*EQP.statH, v=then?then[s]:now[s], d=then?then[s]-now[s]:0, cr=!!RATES[s];
    const dd=cr?Math.round(d*1000)/10:d;
    const vt=cr?critText(v):s==='hp'?Math.min(M.hp,v)+"/"+v:s==='mp'?Math.min(M.mp,v)+"/"+v:String(v), vx=P.x+P.w-ez(34,40);
    { const room=vx-TW(vt,ez(15,13.5),true)-8-(P.x+EQP.statX), full=cr?RATES[s].name:STAT_NAME[s], nm=TW(full,ez(13,12.5))<=room?full:STAT_SHORT[s]||full;   /* (a short name on a narrower window, clear of its number) */
      TSfit(nm,P.x+EQP.statX,y,Math.max(16,room),ez(13,12.5),cr?RATES[s].col[1]:'#c8d4ff',null,false,0.7); }
    TS(vt,vx,y,ez(15,13.5),dd>0?'#b8f0a0':dd<0?'#ff9a8a':'#ffffff','right',true);
    if(dd) TS((dd>0?"+":"")+dd+(cr?"%":""),P.x+P.w-12,y,ez(12,11.5),dd>0?'#b8f0a0':'#ff9a8a','right',true);
    else if(!then&&!cr&&equipBonus(id,s)) TS(signed(equipBonus(id,s)),P.x+P.w-12,y,ez(12,11.5),equipBonus(id,s)<0?'#f0a08a':'#8fc88a','right'); });
  /* the choices for the highlighted slot */
  const L=eqShown(), cur=equipOf(id)[E?E.slot:eqSlotNow()]||null, n=eqFit();
  const et=glide(sys,'eq',L.top,whoId()+':'+eqSlotNow()+':'+!!E), e0=Math.floor(et);
  clipTo(m,P.x,P.y+EQP.listY-1,P.w,n*EQP.row+1);
  L.list.slice(e0,e0+n+1).forEach((k,j)=>{ const i=e0+j, y=P.y+EQP.listY+(i-et)*EQP.row+EQP.row*0.68;
    const r=k===cur?"worn":equipStats(k), rw=TW(r,ez(12,12))+8;
    TSfit(k?EQUIP[k].name:"Nothing",P.x+48,y,P.w-62-rw,ez(15,14),!E?'#aab6e8':k?'#f4f6ff':'#aab6e8',null,E&&i===L.idx);
    TS(r,P.x+P.w-14,y,ez(12,12),k===cur?'#b8f0a0':'#ffe08a','right'); });
  unclip(m);
  if(L.top>0) TS("▲",P.x+P.w-20,P.y+EQP.listY-2,12,'#c8d4ff','center');
  if(L.top+n<L.list.length) TS("▼",P.x+P.w-20,P.y+EQP.listY+n*EQP.row+4,12,'#c8d4ff','center');
  const F={x:P.x+6,y:P.y+P.h-EQP.foot-4,w:P.w-12,h:EQP.foot};
  const opt=!E&&sys.focus==='list'&&sys.idx===4, k=opt?null:E?E.list[E.idx]:equipOf(id)[eqSlotNow()];
  TS(opt?"Optimize":k?EQUIP[k].name:E?"Nothing":"Empty",F.x+64,F.y+21,ez(17,15),'#f4f6ff',null,true);
  const desc=opt?"Puts on a good set from whatever nobody else is wearing.":k?equipDesc(k):E?"Take off what's in this slot.":"Nothing in this slot yet.";
  const hint=E?(HT("Tap again to wear it.","")):opt?HT("Tap the button to do it.",""):(HT("Tap the slot again to change it.",""));
  /* always the one size, on as many lines as it takes; what doesn't fit rolls up, by itself or by the right stick (the user, Dec 31: it used to shrink) */
  const ds=ez(wideUp(13,4),12.5), dl=wrapLines(desc,ds,F.w-76), lh=(TW('x',ds),parseFloat((/([\d.]+)px/.exec(m.font)||[0,30])[1])/SC*1.2), vis=Math.max(1,Math.floor((F.h-24-29)/lh+0.15));
  calRoll('eqds'+(k||(opt?'opt':'none')),dl,vis,F.x+64,F.y+24+lh*0.82,F.w-72,lh,(ln,y)=>TS(ln,F.x+64,y,ds,'#c8d4ff'));
  const W=k?wearers(k):[], x1=k?wearBox(F,W.length).x:F.x+10, room=F.x+F.w-10-x1-4;
  W.forEach((q,i)=>{ const R=wearBox(F,i); if(q.on) TS(q.d>0?"▲":q.d<0?"▼":"=",R.x+R.w+ez(5.5,7),R.y+R.h/2+4,ez(11,11),q.d>0?'#b8f0a0':q.d<0?'#ff9a8a':'#8a94c4','center',true); });
  if(G.msgT>0) TSfit(G.msg,F.x+F.w-10,F.y+F.h-12,room,ez(13,12),'#ffe08a','right',true);      /* (what just happened, in place of the hint) */
  else TSfit(hint,F.x+F.w-10,F.y+F.h-12,room,ez(12,11),'#8a94c4','right');
}
/* ---------- the pages' rows ---------- */
/* the rows of the open page: [{label,...}] plus how tall each is */
function sysRows(){
  const t=sysTab();
  if(t==='Party') return {h:PTY.row,rows:partyRows()};        /* (its own page: drawPartyBack) */
  if(t==='Skill Tree'||t==='Heartwood') return {h:20,rows:[]};             /* (their pages are drawn as trees: 44-trees.js) */
  if(t==='Status') return {h:STATUS_ROW,rows:STATS.map(k=>({stat:k})).concat(RATE_KEYS.map(k=>({rate:k})),[{rename:true}])};
  if(t==='Skills') return {h:typeof cardMode==='function'&&cardMode()?29:24,rows:skillBook(whoId()).concat(teamBook(whoId())).map(s=>({skill:s}))};
  if(t==='Items') return sys.cat?{h:22,rows:itemRows(sys.cat)}:{h:clamp(Math.floor((SYSW.page.h-pageRowsY()-24)/ITEM_CATS.length),30,44),rows:ITEM_CATS.map(c=>({cat:c}))};
  if(t==='Equip') return {h:EQP.slotH,rows:EQUIP_SLOTS.map(([slot])=>({slot})).concat([{opt:true}])};
  if(t==='Settings') return {h:44,rows:(sys.gfx==='gfx'?gfxRows():sys.gfx==='sound'?soundRows():sys.gfx==='controls'?ctlRows():SETTINGS).map(S=>({set:S}))};
  if(t==='Lore') return loreRows();
  return {h:44,rows:SAVE_ACTIONS.map((a,i)=>({save:i}))};
}
/* an Items list is two columns: row i at line i>>1, left or right */
const twoCol=()=>sysTab()==='Items'&&!!sys.cat;
const ITEM_COL={gap:4};
function itemCell(i){ const P=SYSW.page, w=(P.w-12-ITEM_COL.gap)/2, line=Math.floor(i/2)-(sys.vtop??sys.top);   /* (vtop: where the list is drawn as it glides) */
  return {x:P.x+6+(i%2)*(w+ITEM_COL.gap),y:P.y+pageRowsY()+line*22,w,h:21}; }
/* the Status page: tighter rows (STATUS_ROW), and under them a panel of what their gear does
   (memberEffects, 26-items.js), two to a line; * marks what's for the whole party */
const STATUS_ROW=18;
function statusFx(P,R){ const L=memberEffects(whoId()), y=P.y+pageRowsY()+R.rows.length*R.h+6;
  const lh=15, h=Math.max(46,30+Math.ceil(L.length/2)*lh+4);
  return {L,y,h:Math.min(h,P.y+P.h-footH()-8-y),lh,cw:(P.w-36)/2}; }
const footH=()=>{ const t=sysTab();
  if(t==='Items') return sys.cat?96:0;
  return ['Status','Skills','Settings'].includes(t)||(t==='Lore'&&sys.lore&&!sys.loreSel)?78:0; };
const rowsFit=()=>{ const R=sysRows(); return Math.max(1,Math.floor((SYSW.page.h-pageRowsY()-footH()-8)/R.h)-(twoCol()?1:0)); };   /* (two columns: a line kept for the message) */
function sysSee(i){ const n=rowsFit(); if(twoCol()) i=Math.floor(i/2); if(i<sys.top) sys.top=i; if(i>=sys.top+n) sys.top=i-n+1; }
/* the Special Effects or Sound window (sys.gfx: 'gfx' or 'sound'), opened from Settings, and B back out of it */
function gfxOpen(w){ sys.gfx=w||'gfx'; sys.idx=0; sys.top=0; if(w==='controls') ctlOpened(); sfxAt('menu_confirm'); }
function gfxBack(){ if(!sys.gfx) return false; const w=sys.gfx; sys.gfx=false; sys.idx=SETTINGS.findIndex(S=>S.opens===w); sys.top=0; sysSee(sys.idx); return true; }
function sysSetTab(t){ if(sys.prune&&!['Skill Tree','Heartwood'].includes(SYSTABS[(t+SYSTABS.length)%SYSTABS.length])) return;   /* (Gerald's pruning: just the trees) */
  sys.tab=(t+SYSTABS.length)%SYSTABS.length; sys.idx=0; sys.top=0; sys.lore=null; sys.gfx=false; sys.loreSel=null; sys.held=null; sys.eq=null; sys.cat=null; }
/* A on a tab: Status, Skills and Equip ask who first; the others open */
function sysOpenTab(){
  const t=sysTab();
  if(t==='Map'){ sys.focus='tabs'; openMap(); return; }                       /* (a screen of its own: 106-world-map.js) */
  if(pagesWho()){ sys.focus='who'; sys.who=whoInParty(); return; }
  if(t==='Party'){ sys.focus='list'; sys.idx=Math.max(0,partySlots().indexOf('kaitlyn')); return; }
  sys.focus='list'; sys.idx=0; sys.top=0;
}
/* picked whose page (from the main screen) */
function sysOpenWho(i){ sys.who=i; sys.focus='list'; sys.idx=0; sys.top=0; sys.eq=null; }
function sysActivate(i){
  const R=sysRows().rows[i], t=sysTab(); if(!R) return;
  if(t==='Party') partyPick(i);
  else if(t==='Status'){ if(R.rename) renameMember(whoId()); }
  else if(t==='Skills') skillActivate(R.skill);
  else if(t==='Items') itemActivate(R);
  else if(t==='Settings'){ if(R.set.press) R.set.press(); else if(R.set.opens) gfxOpen(R.set.opens); else if(R.set.calib) calibOpen(); else if(R.set.grip) gripOpen(); else stepSetting(R.set,1); }
  else if(t==='Lore') loreActivate(R);
  else if(t==='Equip'){ if(R.opt) optimizeGear(whoId()); else openEquipPick(whoId(),R.slot); }
  else if(t==='Save'){
    if(i===0){ const code=G.code; G.scene='world';      /* (says so only once it has been; where it can't be, shown to copy by hand) */
      (navigator.clipboard?navigator.clipboard.writeText(code):Promise.reject())
        .then(()=>say("Save code copied to clipboard."),()=>askText("Copy your save code:",code)); }
    else if(i===1){ const s=askText("Paste your save code:");
      if(s){ if(importCode(s)){ say("Game loaded!"); G.scene='world'; setMusic(areaMusic()); }
             else say("That code didn't work."); } }
    else if(i===2){ sys.slotPick={idx:(G.slot||1)-1,sure:false}; readSlots(); }
    else { autoSave(); toTitle(); }
  }
}
const pagesWho=()=>['Status','Skills','Equip','Skill Tree'].includes(sysTab());
/* does this crop or good ('g:'+key) help just one person (and so need a choice of who)? */
function oneTarget(k){
  const e=isGoodKey(k)?goodEffect(k.slice(2)):EAT[k];
  return !!e&&!!(e.hp||e.mp);
}
/* or everyone's HP or MP (shown in the same window, everyone picked: sys.pick.all) */
function allTarget(k){
  const e=isGoodKey(k)?goodEffect(k.slice(2)):EAT[k];
  return !!e&&!!(e.hpAll||e.mpAll);
}
function feed(k,id){ sys.pick=null; sys.ask=null; if(isGoodKey(k)) eatGood(k.slice(2),id); else eatCrop(k,id); }
/* choosing who in the window over the page: an item, or Tiny One's song */
function pickWho(id){ const p=sys.pick; if(p.skill) fieldSkill(p.by,p.skill,id); else if(oneTarget(p.k)||allTarget(p.k)) useAgain(p,id); else feed(p.k,p.all?'kaitlyn':id); }
/* Something that heals, used from the window (the user, Dec 21: it went straight back to the list): the window stays, their bars
   fill from what they were (pickShown, PICK_FILL_MS), light rises over them and what they got back floats up; pressing again uses
   another, till there are none (then it closes on its own after PICK_SHOW_MS) or nobody it's for has room for it (pickFull) */
const PICK_FILL_MS=700, PICK_SHOW_MS=1500;
const pickCount=k=>isGoodKey(k)?G.goods[k.slice(2)]||0:G.crops[k]||0;
function pickFull(k,L){
  const e=(isGoodKey(k)?goodEffect(k.slice(2)):EAT[k])||{};
  if(!Object.keys(e).every(q=>['hp','mp','hpAll','mpAll'].includes(q))) return false;     /* (it does something else too) */
  return L.every(n=>{ const M=member(n); return !((e.hp||e.hpAll)&&M.hp<M.maxhp||(e.mp||e.mpAll)&&M.mp<memberMaxMp(n)); }); }
function pickShown(id,q){
  const M=member(id), v=q==='hp'?M.hp:M.mp, f=sys.pick&&sys.pick.fx&&sys.pick.fx[id]; if(!f) return v;
  const k=Math.min(1,(Date.now()-f.t)/PICK_FILL_MS), e=1-Math.pow(1-k,3), [a,z]=f[q];
  return k>=1?v:Math.round(a+(z-a)*e); }
/* a few words for what an item does besides HP and MP (its timed lifts), or null */
function useWord(e){ const W=[e.coffee&&"Perky Step!",e.lure&&"Pest lure",e.clock&&(e.clock>1?"Time flies!":"Time slows..."),
  (e.bait||e.chum||e.potent)&&"Fish biting!",e.steady&&"Steady hands"].filter(Boolean); return W.length?W[0]:null; }
function useAgain(p,id){
  if(p.done||pickCount(p.k)<=0) return;
  const L=p.all?pickList():[id], nm=PARTY_INFO[id].name;
  if(pickFull(p.k,L)){ say(p.all?"Everyone's already full.":nm+(p.k&&oneTarget(p.k)&&((isGoodKey(p.k)?goodEffect(p.k.slice(2)):EAT[p.k])||{}).mp?" is already full.":" already has full HP.")); sfxAt('cant_do_that'); return; }
  const now=Date.now(), was={}; pickList().forEach(n=>was[n]=[pickShown(n,'hp'),pickShown(n,'mp'),member(n).hp,member(n).mp]);
  if(isGoodKey(p.k)) eatGood(p.k.slice(2),p.all?'kaitlyn':id); else eatCrop(p.k,id);
  p.fx=p.fx||{};
  /* what else it did (a timed lift: Perky Step...), shown in gold over whoever had it, even with nothing to heal (the user, Dec 21:
     bread eaten at full HP seemed to do nothing) */
  const e=(isGoodKey(p.k)?goodEffect(p.k.slice(2)):EAT[p.k])||{}, word=useWord(e), got=p.all?['kaitlyn']:[id];   /* (they're hers: her walk, the clock, the fish) */
  pickList().forEach((n,i)=>{ const M=member(n), [sh,sm,h0,m0]=was[n], dh=M.hp-h0, dm=M.mp-m0, more=word&&got.includes(n);
    if(dh<=0&&dm<=0&&!more) return;
    p.fx[n]={t:now,hp:[sh,M.hp],mp:[sm,M.mp],dh,dm,txt:more?word:null};
    const x=PICK.x+28, y=PICK.y+pickY0()+i*PICK.row+PICK.row/2, col=dh>0?'#8fe07a':dm>0?'#8ac8ff':'#ffd870', pale=dh>0?'#e8ffd8':dm>0?'#e0f2ff':'#fff4cc';
    glow({x,y,ring:true,r0:6,r1:44,w:3.5,life:620,col});
    for(let j=0;j<16;j++) glow({x:x+rnd(-18,18),y:y+rnd(-6,14),vy:-rnd(0.03,0.08),size:rnd(3,5),life:rnd(650,1000),col:j%2?col:pale,fin:true});
    for(let j=0;j<12;j++) glow({x:PICK.x+150+rnd(0,PICK.w-170),y:y+(dh>0?-8:6),vy:-rnd(0.01,0.04),size:rnd(2.5,4),life:rnd(500,800),col:j%2?col:pale,fin:true}); });
  if(pickCount(p.k)<=0) p.done=now; }
/* the window's rows start under its title (a song's "for whom?"; an item needs none: its name's on the page) */
const pickY0=()=>sys.pick&&sys.pick.skill?40:12;
/* who the pick window offers: everyone on their feet, at home too, or (a revive) the friends resting at home */
const pickList=()=>sys.pick&&sys.pick.list||everyoneUp();
/* a window over the page (who has it, or are you sure) */
const modal=()=>sys.pick||sys.ask||sys.slotPick||sys.pack;            /* (pack: food for the picnic basket, 136-picnic-basket.js) */
/* Save now: into this game's own slot, or a copy into another (to come back to that moment
   later: this game goes on saving in its own slot). Another game's slot is asked about first. */
function slotSave(n){
  const cur=n===(G.slot||1), was=SLOTS[n-1];
  if(!cur&&was&&!sys.slotPick.sure){ sys.slotPick.sure=true; return; }
  sys.slotPick=null; const code=exportCode();
  if(cur){ autoSave(); say("Saved in slot "+n+"."); }
  else { storeSet(slotKey(n),code); say("Saved a copy in slot "+n+". You're still playing in slot "+(G.slot||1)+"."); }
  SLOTS[n-1]=peekSave(code); sfxAt('save_game')>0||sfxAt('menu_confirm');
}
const slotLine=s=>s?"Lv."+s.lv+" · Day "+s.day+" · "+s.coins+"c"+(s.pt?" · "+Math.floor(s.pt/3600)+":"+String(Math.floor(s.pt/60)%60).padStart(2,'0'):""):"Empty";
/* the ask window's Yes: eat the thing, or go home */
function askYes(){ feed(sys.ask.k,'kaitlyn'); }
/* a page up or down a list (L2 / R2, Q / E, PageUp / PageDown): the highlight and the list both go by what fits, gliding */
function sysPageBy(d){ const L=sysRows().rows, n=L.length; if(!n) return; const fit=rowsFit();
  if(twoCol()){ const lines=Math.ceil(n/2), col=sys.idx%2;
    sys.idx=Math.min(clamp(Math.floor(sys.idx/2)+d*fit,0,lines-1)*2+col,n-1);
    sys.top=clamp(sys.top+d*fit,0,Math.max(0,lines-fit)); sysSee(sys.idx); return; }
  sys.idx=clamp(sys.idx+d*fit,0,n-1); if(L[sys.idx].head) sys.idx=clamp(sys.idx+1,0,n-1);
  sys.top=clamp(sys.top+d*fit,0,Math.max(0,n-fit)); sysSee(sys.idx); }
/* move the highlight, stepping over section headings */
function sysStep(d){ const L=sysRows().rows, n=L.length; if(!n) return;
  if(twoCol()){ let j=sys.idx+2*d;                   /* up and down a line, staying in the column */
    if(j>=n) j=sys.idx%2; if(j<0){ j=n-1-((n-1)%2!==sys.idx%2?1:0); if(j<0) j=0; }
    sys.idx=Math.min(j,n-1); sysSee(sys.idx); return; }
  for(let g=0;g<n;g++){ sys.idx=(sys.idx+d+n)%n; if(!L[sys.idx].head) break; }
  sysSee(sys.idx); }
function sysKey(k){
  if(sys.share){ shareKey(k); return; }
  const n=sysRows().rows.length, t=sysTab();
  if(sys.pick){ const P=pickList(), m=P.length;
    if(isUp(k)) sys.pick.idx=(sys.pick.idx+m-1)%m;
    else if(isDown(k)) sys.pick.idx=(sys.pick.idx+1)%m;
    else if(isOk(k)) pickWho(P[sys.pick.idx]);
    else if(isBack(k)) sys.pick=null;
    return; }
  if(sys.ask){
    if(isUp(k)||isDown(k)) sys.ask.idx=1-sys.ask.idx;
    else if(isOk(k)){ if(sys.ask.idx===0) askYes(); else sys.ask=null; }
    else if(isBack(k)) sys.ask=null;
    return; }
  if(sys.slotPick){ const SP=sys.slotPick;
    if(isUp(k)||isDown(k)){ SP.idx=(SP.idx+(isUp(k)?SAVE_SLOTS-1:1))%SAVE_SLOTS; SP.sure=false; }
    else if(isOk(k)) slotSave(SP.idx+1);
    else if(isBack(k)){ if(SP.sure) SP.sure=false; else sys.slotPick=null; }
    return; }
  if(sys.eq){ const E=sys.eq, m=E.list.length;
    if(isUp(k)){ E.idx=(E.idx+m-1)%m; eqSee(); }
    else if(isDown(k)){ E.idx=(E.idx+1)%m; eqSee(); }
    else if(isOk(k)) eqWear();
    else if(isBack(k)) sys.eq=null;
    return; }
  if(folkPage()){ fkKey(k); return; }
  if(sys.loreSel&&(isLeft(k)||isRight(k))){ loreFlip(isLeft(k)?-1:1); return; }   /* the next pest or fish */
  if(sys.loreSel&&!loreWide()&&(isUp(k)||isDown(k))){ loreScrollBy(isUp(k)?-1:1); return; }   /* (a long page's words) */
  if(loreWide()&&(isUp(k)||isDown(k))){ const n=loreSkills(PESTS[sys.loreSel.k]).length, m=sys.loreMove;   /* a pest's moves */
    crowUp(); sys.loreMove=m==null?(isUp(k)?n-1:0):(m+(isUp(k)?n-1:1))%n; sys.lorePlayed=false; return; }
  /* A plays its moves in turn, from the first (or the one picked with up/down) */
  if(loreWide()&&isOk(k)&&crowUp()){ if(sys.loreMove==null) sys.loreMove=0; sys.lorePlayed=false; return; }   /* (the first: the scarecrow goes up) */
  if(loreWide()&&isOk(k)){ const n=loreSkills(PESTS[sys.loreSel.k]).length, m=sys.loreMove;
    loreMovePlay(m==null?0:sys.lorePlayed?(m+1)%n:m); return; }
  if(sys.loreSel&&(isOk(k)||isBack(k))){ sys.loreSel=null; return; }      /* a Lore page closes */
  if(sys.focus==='tabs'){
    if(isUp(k)) sysSetTab(sys.tab-1);
    else if(isDown(k)) sysSetTab(sys.tab+1);
    else if(isOk(k)||isRight(k)||WIDE&&isLeft(k)) sysOpenTab();
    else if(k==='c') openCalendar();
    else if(k==='n') openMap();
    else if(isBack(k)||k==='m') G.scene='world';
    return;
  }
  if(sys.focus==='sing'){ singKey(k); return; }
  if(sys.focus==='who'){ const m=G.party.length;     /* (up and down the team, top to bottom) */
    if(isUp(k)||WIDE&&isLeft(k)) sys.who=(sys.who+m-1)%m;                                  /* (the wide screen's cards: side to side) */
    else if(isDown(k)||WIDE&&isRight(k)) sys.who=(sys.who+1)%m;
    else if(isOk(k)||isRight(k)) sysOpenWho(sys.who);
    else if(isBack(k)||isLeft(k)) sys.focus='tabs';
    else if(k==='m') G.scene='world';
    return;
  }
  if(t==='Skill Tree'){ treeKey(k); return; }
  if(t==='Heartwood'){ hwKey(k); return; }
  if(t==='Party'){ partyKey(k); return; }
  if(t==='Equip'&&k==='o'){ sys.idx=4; optimizeGear(whoId()); return; }
  if(t==='Items'&&(k==='f'||k==='o')){ favToggle(); return; }
  if((k==='q'||k==='e')&&sys.focus==='list'&&!pagesWho()){ sysPageBy(k==='q'?-1:1); return; }      /* (a page up or down, as L2 / R2 and PageUp / PageDown: 40-gamepad.js) */
  if(t==='Status'&&(k==='o'||k==='r')&&cardMode()){ statusFlip(); return; }   /* (the radar look, and back: 43-cards.js) */
  if(isUp(k)&&n) sysStep(-1);
  else if(isDown(k)&&n) sysStep(1);
  else if((isLeft(k)||isRight(k))&&pagesWho()) stepWho(isLeft(k)?-1:1);
  else if((isLeft(k)||isRight(k))&&twoCol()){           /* across the columns; past the edge, the next kind */
    if(isLeft(k)&&sys.idx%2===1) sys.idx--;
    else if(isRight(k)&&sys.idx%2===0&&sys.idx+1<n) sys.idx++;
    else stepCat(isLeft(k)?-1:1); }
  else if((isLeft(k)||isRight(k))&&t==='Settings'){ const R=sysRows().rows[sys.idx]; if(R&&!R.set.act&&!R.set.grip) stepSetting(R.set,isLeft(k)?-1:1); }
  else if(isOk(k)) sysActivate(sys.idx);
  else if(isBack(k)){
    if(t==='Lore'&&loreBack()) return;
    if(t==='Settings'&&gfxBack()) return;
    if(t==='Items'&&itemBack()) return;
    sys.focus=pagesWho()?'who':'tabs'; }
  else if(k==='m') G.scene='world';
}
const PICK={x:40,y:150,w:280,row:40};
function sysTouch(x,y){
  if(sys.share){ shareTouch(x,y); return; }
  const T=SYSW.tab, P=sysPage(), t=sysTab();
  if(sys.pick){ const j=Math.floor((y-PICK.y-pickY0())/PICK.row);
    if(x>PICK.x&&x<PICK.x+PICK.w&&j>=0&&j<pickList().length){ if(sys.pick.idx===j||sys.pick.all) pickWho(pickList()[j]); else sys.pick.idx=j; }
    else sys.pick=null;
    return; }
  if(sys.ask){ const j=Math.floor((y-PICK.y-40)/PICK.row);
    if(x>PICK.x&&x<PICK.x+PICK.w&&j===0) askYes();
    else sys.ask=null;
    return; }
  if(sys.slotPick){ const j=Math.floor((y-PICK.y-40)/PICK.row);
    if(x>PICK.x&&x<PICK.x+PICK.w&&j>=0&&j<SAVE_SLOTS){ if(sys.slotPick.idx===j) slotSave(j+1); else { sys.slotPick.idx=j; sys.slotPick.sure=false; } }
    else sys.slotPick=null;
    return; }
  { const B0=sysBackBtn(); if(B0&&!loreWide()&&inRect(B0,x,y)){ sysKey('escape'); return; } }
  /* a tab: the first tap shows the main screen with it highlighted, a second opens it */
  if(!loreWide()&&x>=T.x&&x<=T.x+T.w&&y>=T.y&&y<T.y+SYSTABS.length*T.step){ const i=Math.floor((y-T.y)/T.step);
    if(sys.prune){ if(['Skill Tree','Heartwood'].includes(SYSTABS[i])&&SYSTABS[i]!==sysTab()) pruneSwap(); return; }   /* (Gerald's pruning: just the two trees) */
    if(i===sys.tab&&sys.focus==='tabs') sysOpenTab();
    else { sysSetTab(i); sys.focus='tabs'; }
    return; }
  if(sysTab()==='Skill Tree'&&sys.focus==='list'){ if(!cardMode()||!cardDeckTouch(x,y)) treeTouch(x,y); return; }
  if(sysTab()==='Heartwood'&&sys.focus==='list'){ hwTouch(x,y); return; }
  if(cardMode()){ if(cardDeckTouch(x,y)) return;                 /* (the deck, and Status beside it: 43-cards.js) */
    if(sysTab()==='Status'&&inRect(P,x,y)){ if(y<P.y+SROW.top-4) stepWho(x<P.x+P.w/2?-1:1); else statusTouch(x,y); return; } }
  if(x<P.x||x>P.x+P.w||y<P.y||y>P.y+P.h) return;
  /* the main screen: a tap on someone opens their page (Status, Skills or Equip) */
  if(sys.focus==='sing'){ const j=homeRowAt(P,y,x), id=j>=0?singRows()[j]:null;   /* (a tap on someone sings for them; again, for everyone) */
    if(!id) return; const i=singList().indexOf(id);
    if(singAll(sys.sing.skill)||i===sys.sing.idx) singNow(); else sys.sing.idx=i;
    return; }
  if(onHome()){ const j=homeRowAt(P,y,x); if(WIDE&&inRect(homeStrip(),x,y)){ openCalendar(); return; }
    if(!WIDE) for(let d=0;d<DAYS_PER_SEASON;d++) if(inRect({...calCell(P,d),h:CAL.h+CAL.gap},x,y)){ openCalendar(d+1); return; }          /* (a day of the calendar: what's on it, 42-wide-menus.js) */
    if(j>=0&&pagesWho()) sysOpenWho(memberOrder().indexOf(partySlots()[j]));
    return; }
  /* Party: a tap picks someone (or a spot), the next tap where it goes */
  if(t==='Party'){ const i=partyAt(x,y); if(i<0){ sys.held=null; return; }
    sys.focus='list'; sys.idx=i; partyPick(i); return; }
  /* Lore: a tap on a page, or on a list's title, goes back a level */
  /* (on a page, a tap on either side of the picture turns to the next one) */
  if(folkPage()){ fkTouch(x,y); return; }
  if(t==='Lore'&&sys.loreSel){ const Bx=lorePicBox();
    const bx=P.x+(Bx.x!==undefined?Bx.x:0), bw=Bx.w||P.w;           /* (the picture's outer quarters) */
    if(y>P.y+Bx.y&&y<P.y+Bx.y+Bx.h&&x>=bx&&x<=bx+bw&&Math.abs(x-bx-bw/2)>bw*0.25){ loreFlip(x<bx+bw/2?-1:1); return; }
    const h=loreWide()&&sys.loreLay&&sys.loreLay.hits.find(h=>x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h);   /* a pest's move */
    if(h){ if(crowUp()){ sys.loreMove=h.i; sys.lorePlayed=false; return; } loreMovePlay(h.i); return; }
    if(!loreWide()&&x>P.x+P.w-40){ const B=loreTextBox(P), mx=loreScrollMax(P);          /* (the ▲/▼ on a long page) */
      if(mx>0&&y>B.y0&&y<B.y1){ loreScrollBy(y<(B.y0+B.y1)/2?-1:1); return; } } }
  if(t==='Lore'&&(sys.loreSel||(sys.lore&&y<P.y+pageRowsY()-6))){ loreBack(); return; }
  if(t==='Settings'&&sys.gfx&&y<P.y+pageRowsY()-6){ gfxBack(); return; }
  if(t==='Items'&&sys.cat&&y<P.y+pageRowsY()-6){ if(x>P.x+P.w-70) stepCat(x>P.x+P.w-35?1:-1); else itemBack(); return; }
  if(pagesWho()&&y<P.y+pageRowsY()-6){ stepWho(x<P.x+P.w/2?-1:1); return; }
  /* Equip: a slot (tap again to change it), or one of the choices below (tap again to wear it) */
  if(t==='Equip'){
    if(y>P.y+EQP.optY-2&&y<P.y+EQP.optY+EQP.optH+2&&x<P.x+8+EQP.slotW){ if(sys.eq) sys.eq=null; else { sys.focus='list'; sys.idx=4; optimizeGear(whoId()); } return; }
    const si=Math.floor((y-P.y-EQP.slotY)/EQP.slotH);
    if(x<P.x+6+EQP.slotW&&si>=0&&si<EQUIP_SLOTS.length){
      if(sys.eq&&sys.eq.slot===EQUIP_SLOTS[si][0]){ sys.eq=null; return; }
      sys.eq=null; if(sys.focus==='list'&&sys.idx===si) sysActivate(si); else { sys.focus='list'; sys.idx=si; } return; }
    const L=eqShown(), j=Math.floor((y-P.y-EQP.listY)/EQP.row), i=L.top+j;
    if(j>=0&&j<eqFit()&&i<L.list.length){
      if(!sys.eq){ openEquipPick(whoId(),eqSlotNow()); if(sys.eq){ sys.eq.idx=i; eqSee(); } return; }
      if(sys.eq.idx===i) eqWear(); else sys.eq.idx=i; }
    return; }
  if(twoCol()&&sys.focus==='list'&&!basketPage()&&inRect(favBox(),x,y)){ favToggle(); return; }
  if(twoCol()){ const R=sysRows(), j=Math.floor((y-P.y-pageRowsY())/22), c=x<P.x+P.w/2?0:1, i=(sys.top+j)*2+c;
    if(j>=0&&j<rowsFit()&&i<R.rows.length){ if(sys.focus==='list'&&sys.idx===i) sysActivate(i); else { sys.focus='list'; sys.idx=i; } }
    return; }
  /* the first tap picks a row, a second tap on it uses it */
  const R=sysRows(), j=Math.floor((y-P.y-pageRowsY())/R.h), i=sys.top+j;
  if(j>=0&&j<rowsFit()&&i<R.rows.length&&!R.rows[i].head){
    /* a volume: a tap on ◀ turns it down, on ▶ up */
    const S=R.rows[i].set;
    if(S&&S.level){ bigOn(); const right=P.x+P.w-14, w=TW("◀  "+S.label(S.get())+"  ▶",19,true); bigOff();   /* as drawn */
      if(x>right-w-24){ sys.focus='list'; sys.idx=i; stepSetting(S,x<right-w/2?-1:1); return; } }
    if(sys.focus==='list'&&sys.idx===i&&(t!=='Status'||R.rows[i].rename)) sysActivate(i);
    else { sys.focus='list'; sys.idx=i; } }
}
/* what a skill or song grows with, for the line with its name and cost (the user, Dec 26): the stat its blows are reckoned from (kick, songPower, useSkill's own
   sums), Luck and Agility for a theft, max HP for what heals a share of it; '' for what's always the same (Cover, Hiss, Zoomies). STAT_WORDS: a description's own
   "from Strength" is left out there, as it's just above */
const STAT_WORDS=/ from (?:Strength|Intelligence|Agility|Defense)(?=[.,: ])/g;
function skillStat(s,id){ if(s.field) return '';
  if(s.pow>0) return (id==='kaitlyn'?(s.song?'int':'str'):s.stat||(s.pecks?'agi':'int')).toUpperCase();      /* (INT, STR, AGI, DEF: the user) */
  if(s.mock) return 'INT'; if(s.steal) return 'LUCK & AGI';
  return s.heal||s.mend||s.mendAll||s.revive||s.reviveAll||s.graze||s.ouro?"Max HP":''; }
/* what the highlighted row means, for the footer */
function sysFoot(){
  const R=sysRows().rows[sys.idx], t=sysTab(); if(!R) return null;
  if(t==='Status'&&R.rename) return ["Rename",HT("Tap again to give "+PARTY_INFO[whoId()].name+" a new name.","Give "+PARTY_INFO[whoId()].name+" a new name.")];
  if(t==='Status'&&R.rate) return [RATES[R.rate].name,RATES[R.rate].about(whoId())];
  if(t==='Status') return [STAT_NAME[R.stat],{hp:"Health. At 0 you're out of the fight.",mp:"Music Points, spent on songs and skills.",
    str:"Power of plain attacks.",agi:"Who moves first in battle.",def:"Softens the hits you take.",
    int:"Power of songs, spells and special moves.",luk:"Better odds of seeds and bonus coins."}[R.stat]];
  if(t==='Skills'&&R.skill.team) return teamFoot(R.skill);
  if(t==='Skills'){ const s=R.skill, known=knowsSkill(whoId(),s);
    const st=skillStat(s,whoId());
    return known?[s.name+(s.mp?"  ·  "+mpCost(s,whoId())+" MP":"")+(st?"  ·  "+st:""),s.desc.replace(STAT_WORDS,'')+(s.field&&!fieldUsable(s)?"  (spent today)":"")]
                :["????","Learned at level "+s.lv+"."]; }
  if(t==='Lore') return loreFoot(R);
  if(t==='Settings'&&R.set.press) return [R.set.name,R.set.about()];      /* (a key or button to bind: 74-controls.js) */
  if(t==='Settings'&&(R.set.act||R.set.grip)) return [R.set.name,R.set.about()+(HT(R.set.grip?"  Tap again to see it.":"  Tap again to go.",""))];
  if(t==='Settings'){ const S=R.set; return [S.name+":  "+S.label(S.get()),S.about(S.get())+(S.opens==='gfx'?"  ◀\u00a0▶ for a preset.":S.opens==='sound'?"  ◀\u00a0▶ to mute or unmute.":S.level?(HT("  Tap ◀ or ▶ to change.","  ◀ ▶ to change.")):HT("  Tap again to change.","  ◀ ▶ to change."))]; }
  return null;
}
function drawSysTabs(T){
  SYSTABS.forEach((n,i)=>{ const y=T.y+i*T.step, on=i===sys.tab; b.globalAlpha=sys.prune&&!['Skill Tree','Heartwood'].includes(n)?0.35:1; rpgWin({x:T.x,y,w:T.w,h:T.h}); b.globalAlpha=1;   /* (Gerald's pruning: the other tabs dim) */
    if(on){ b.fillStyle=sys.focus==='tabs'?'rgba(255,214,110,.35)':'rgba(150,180,255,.25)'; b.beginPath(); b.roundRect(T.x+3,y+3,T.w-6,T.h-6,4); b.fill(); } });
}
/* with a finger on a wide screen, a Back button under the info box, as the B button isn't out (TAP_SCENES, 00-core.js) */
const sysBackBtn=()=>WIDE&&IS_TOUCH&&!deckGone()?{x:SYSW.info.x,y:SYSW.info.y+SYSW.info.h-40,w:SYSW.info.w,h:40}:null;
function drawSysInfo(I){
  b.fillStyle='rgba(10,15,42,.5)'; b.beginPath(); b.roundRect(I.x+7,I.y+8,I.w-14,20,4); b.fill();
  b.fillStyle='rgba(255,214,110,.18)'; b.beginPath(); b.roundRect(I.x+5,I.y+I.h-29,I.w-10,23,4); b.fill();
}
function drawSysInfoText(I){
  if(WIDE){ const ct=clockText(), y0=I.y+52, B0=sysBackBtn(); if(B0){ I={...I,h:B0.y-6-I.y}; WS("◀ Back",B0.x+B0.w/2,B0.y+B0.h/2+5.5,15,'#f4f6ff','center',true); } WS(ct.h+":"+ct.mm+" "+ct.ap,I.x+I.w/2,I.y+23.5,15.5,'#f4f6ff','center',true);
    [["Garden","Lv."+G.gardenLv]].concat(harmony()>1.001&&!wideStrip()?[["Harmony","x"+harmony().toFixed(2)]]:[],[["Play time",playText()],["Harvests",String(G.harvests)]]).slice(0,Math.max(1,Math.min(B0?1:3,Math.floor((I.h-62)/19)))).forEach(([a,v],i,L)=>{ const st=L.length>2?Math.min(23,(I.h-36-47)/(L.length-1)):23, y=(L.length>2?I.y+47:y0)+i*st;
      WS(a,I.x+9,y,12.5,'#aab6e8'); WSfit(v,I.x+I.w-9,y,I.w-18-TW(a,wpx(12.5))-6,13.5,'#f4f6ff','right',true); });
    WS("Coins",I.x+10,I.y+I.h-12.5,12,'#c8d4ff'); WSfit(G.coins.toLocaleString()+"c",I.x+I.w-10,I.y+I.h-12,I.w-20-TW("Coins",wpx(12))-5,15,'#ffe08a','right',true); return; }
  const ct=clockText(); TS(ct.h+":"+ct.mm+" "+ct.ap,I.x+I.w/2,I.y+23,16,'#f4f6ff','center',true);
  [["Day",String(G.day)],["Garden","Lv."+G.gardenLv],["Play time",playText()],["Harvests",String(G.harvests)]].slice(0,Math.max(1,Math.floor((I.h-62)/20))).forEach(([a,v],i)=>{
    const y=I.y+48+i*20; TS(a,I.x+8,y,14,'#aab6e8'); TS(v,I.x+I.w-8,y,15,'#f4f6ff','right',true); });
  TS("Coins",I.x+9,I.y+I.h-13,14,'#c8d4ff');
  const c=G.coins+"c"; TS(c,I.x+I.w-9,I.y+I.h-12,fitSize(c,19,I.w-50,true),'#ffe08a','right',true);
}
/* A wide screen's pages without the cards (Items, Party, Lore, Settings, Save, and the windows over them) were written
   for a phone held close: their words came out half the size of the Skills and Equip pages beside the cards. While
   bigOn() is on, every size given to T and TW is made what reads from across a room (bigSize: about 0.8 of its number, less for a headline,
   in the screen's px, as wpx gives), the layouts kept. A size that already came from wpx (WS, ez) is left as it is. */
let BIG_T=null;
const bigSize=s=>s<0?-s:wpx0(Math.max(11,s*(s<=24?0.8:s>=36?0.6:0.8-(s-24)/60)));          /* (headlines, big already, grow less) */
function bigOn(){ if(BIG_T||!WIDE) return; const T0=T, W0=TW; BIG_T=[T0,W0];
  T=(t,x,y,s,c,a,bo)=>T0(t,x,y,bigSize(s),c,a,bo); TW=(t,s,bo)=>W0(t,bigSize(s),bo); }
function bigOff(){ if(BIG_T){ T=BIG_T[0]; TW=BIG_T[1]; BIG_T=null; } }
function drawSys(){ try{ drawSysIn(); } finally{ bigOff(); } }
function drawSysIn(){
  if(sys.share){ drawShareCard(); return; }
  if(!(sysTab()==='Heartwood'&&sys.focus==='list')) sys.hwT=0;
  if(!(sysTab()==='Skill Tree'&&sys.focus==='list')) sys.trCam=0;     /* (so does a friend's tree's camera) */      /* (the Heartwood's fade starts afresh each time it's opened: 44-trees.js) */
  if(WIDE){ leafWatch(); if(cardMode()&&sysTab()==='Status'&&!modal()){ drawStatusPanel(); return; } }   /* (43-cards.js) */
  if(sysTab()==='Skill Tree'&&!onHome()&&!modal()){ drawTreePage(); return; }               /* (the trees: 44-trees.js) */
  if(sysTab()==='Heartwood'&&sys.focus==='list'&&!modal()){ drawHeartwoodPage(); return; }
  loreKeepSheet();
  if(folkPage()&&!modal()){ drawFolkPage(); return; }                                      /* (a villager's page: 75-folk-page.js) */
  const P=sysPage(), T=SYSW.tab, I=SYSW.info, t=sysTab(), home=onHome(), wide=loreWide();
  /* deep blue backdrop over the whole screen */
  if(!WIDE){ const g=b.createLinearGradient(0,BAND_TOP(),0,BAND_BOT()); g.addColorStop(0,'#141c4a'); g.addColorStop(1,'#070b22');       /* (wide: the map shows, drawMenuBack) */
    b.fillStyle=g; b.fillRect(0,BAND_TOP(),LW,BAND_BOT()-BAND_TOP()); }
  if(cardMode()) drawCards(b);
  if(!(home&&WIDE)) rpgWin(P); if(!wide){ const B0=sysBackBtn(), J=B0?{...I,h:B0.y-6-I.y}:I; rpgWin(J); if(B0) rpgWin(B0); drawSysTabs(T); drawSysInfo(J); }      /* (a pest's page covers the tabs) */
  const R=home?{h:1,rows:[]}:sysRows(), fit=home?0:rowsFit();
  if(t==='Items'&&sys.cat&&R.rows.length&&sys.idx>=R.rows.length){ sys.idx=R.rows.length-1; sysSee(sys.idx); }
  if(t==='Items'&&sys.cat) sys.top=clamp(sys.top,0,Math.max(0,(twoCol()?Math.ceil(R.rows.length/2):R.rows.length)-fit));      /* (and a list that's grown shorter glides down to stay full: it kept an empty row at its foot) */      /* (the last row's item was the last of its kind: the highlight was left on an empty row) */
  /* a long list glides to where it scrolls (glide), its rows clipped to the list (listClip) */
  const two=!home&&twoCol(), st=sys.vtop=glide(sys,'top',sys.top,[t,sys.cat,sys.lore,sys.gfx,sys.who,sys.focus==='list'].join(':')), s0=Math.floor(st);
  const rowY=i=>P.y+pageRowsY()+(i-st)*R.h;
  const vis=home||t==='Party'||t==='Equip'||two?[]:R.rows.slice(s0,s0+fit+1).map((r,j)=>({r,i:s0+j}));
  const cells=two?R.rows.slice(s0*2,(s0+fit+1)*2).map((r,j)=>({r,i:s0*2+j})):[];
  const listClip=c=>clipTo(c,P.x,P.y+pageRowsY()-2,P.w,(two?fit*22:fit*R.h)+2);
  if(home){ drawHomeBack(P); const now=Date.now(); drawSceneGlow(Math.min(50,now-(sys.glowT||now))); sys.glowT=now; }
  else {
    /* Status, Skills and Equip: whose page it is, with their portrait */
    if(pagesWho()&&!cardMode()) portraitBox(whoId(),P.x+12,P.y+10,64,76);
    if(t==='Party') drawPartyBack(P);
    else if(t==='Equip') drawEquipBack(P);
    else if(basketPage()) drawBasketBack();                 /* (how full it is: 136-picnic-basket.js) */
    listClip(b);
    if(t==='Party'||t==='Equip'){}
    else if(two) cells.forEach(({i})=>{ const C=itemCell(i); litBox(C.x,C.y,C.w,C.h,sys.focus==='list'&&i===sys.idx,false); });
    if(basketPage()) drawBasketPicks(cells);
    else if(sys.focus==='list'&&R.rows.length&&!two&&t!=='Party'&&t!=='Equip') winCursor(P.x+6,rowY(sys.idx),P.w-12,R.h-2);      /* (two columns: the lit box is the cursor, and Equip and Party have their own; since the basket the flute had pointed down one column's rows on all of them, at the wrong thing or nothing: Dec 31) */
    vis.forEach(({r,i})=>{ const y=rowY(i);
      if(t==='Status'&&r.stat){ const v=statOf(whoId(),r.stat), mx={hp:300,mp:120}[r.stat]||80; gauge(P.x+150,y+8,WIDE?P.w-220:72,4,v,mx,'#f0c84a','#fff0b0'); }
      if(t==='Status'&&r.rate){ const Q=RATES[r.rate]; gauge(P.x+150,y+8,WIDE?P.w-220:72,4,Q.get(whoId()),Q.max,...Q.col); }
      if(t==='Lore') loreRowPic(r,P,y,R.h); });
    unclip(b);
    if(t==='Status'){ const id=whoId(), M=member(id), E=statusFx(P,R);
      gauge(P.x+88,P.y+57,P.w-102,5,M.xp,M.next,'#f0c84a','#fff0b0');            /* (EXP, under her level) */
      b.fillStyle='rgba(10,15,42,.35)'; b.beginPath(); b.roundRect(P.x+10,E.y,P.w-20,E.h,6); b.fill(); }
    if(t==='Lore'&&sys.loreSel) loreDetailBack(P);
    if(footH()) rpgWin({x:P.x+6,y:P.y+P.h-footH()-4,w:P.w-12,h:footH()});
    /* Items: the highlighted thing's picture in the footer (the only one shown) */
    if(t==='Items'&&sys.cat&&sys.focus==='list'){ const r=R.rows[sys.idx];
      if(r){ const fy=P.y+P.h-footH()-4; b.fillStyle='rgba(10,15,42,.4)'; b.beginPath(); b.roundRect(P.x+14,fy+10,60,60,6); b.fill();
        itemInfo(r).pic()(P.x+44,fy+40,52); } }
  }
  /* a window over the page: the page dims behind it, and its words are left out below */
  if(modal()){ b.fillStyle='rgba(4,6,20,.6)'; fillAcross(BAND_TOP(),BAND_BOT()); }
  if(sys.slotPick){ rpgWin({x:PICK.x,y:PICK.y,w:PICK.w,h:48+SAVE_SLOTS*PICK.row+22});
    winCursor(PICK.x+6,PICK.y+40+sys.slotPick.idx*PICK.row,PICK.w-12,PICK.row-2); }
  if(sys.ask){ rpgWin({x:PICK.x,y:PICK.y,w:PICK.w,h:48+2*PICK.row+22});
    winCursor(PICK.x+6,PICK.y+40+sys.ask.idx*PICK.row,PICK.w-12,PICK.row-2); }
  if(sys.pack) drawPackBack();
  if(sys.pick){ const y0=pickY0(), h=y0+8+pickList().length*PICK.row+(sys.pick.skill?0:20), now=Date.now(); rpgWin({x:PICK.x,y:PICK.y,w:PICK.w,h});
    if(sys.pick.done&&now-sys.pick.done>PICK_SHOW_MS) sys.pick=null;          /* (the last one's used: shown, then the window goes) */
    else { pickList().forEach((id,i)=>{ if(!sys.pick.done&&(sys.pick.all||i===sys.pick.idx)) winCursor(PICK.x+6,PICK.y+y0+i*PICK.row,PICK.w-12,PICK.row-2); });
    pickList().forEach((id,i)=>{ const M=member(id), y=PICK.y+y0+i*PICK.row;
      const gw=PICK.w-170-(WIDE?74:0);          /* (wide: the numbers beside the bars, not over them) */
      gauge(PICK.x+150,y+12,gw,5,pickShown(id,'hp'),M.maxhp,'#e8504a','#ffa8a0'); gauge(PICK.x+150,y+26,gw,5,pickShown(id,'mp'),memberMaxMp(id),'#4aa8f0','#b0e0ff'); });
    drawSceneGlow(Math.min(50,now-(sys.glowT||now))); sys.glowT=now; } }
  blit();
  if(modal()){ bigOn(); drawModalWords(); return; }      /* the dimmed page's words stay hidden */
  /* words */
  if(!wide){ SYSTABS.forEach((n,i)=>TS(n,T.x+T.w/2,T.y+i*T.step+T.h/2+(WIDE?5.5:4.5),WIDE?wpx(16):29,i===sys.tab?'#ffe08a':'#e4e8ff','center',i===sys.tab));
    drawSysInfoText(I); }
  if(home){ drawHomeText(P); if(G.msgT>0&&!WIDE) TS(G.msg,P.x+P.w/2,P.y+P.h-14,15,'#ffe08a','center'); return; }
  if(!cardMode()) bigOn();
  /* the page's title (and who, for Status, Skills and Equip) */
  if(pagesWho()&&cardMode()) cardHeader(P,t);
  else if(pagesWho()){ const id=whoId(), many=memberOrder().length>1, M=member(id);
    TS(PARTY_INFO[id].name,P.x+88,P.y+30,26,'#f4f6ff',null,true);
    TS("Lv."+M.lv+"   "+(MEMBER_CLASS[id]||""),P.x+88,P.y+50,17,'#ffe08a',null,true);
    if(many) TS("◀  ▶",P.x+P.w-14,P.y+30,22,'#c8d4ff','right',true);
    if(t==='Status') TS("EXP "+M.xp+" / "+M.next+"  to Lv."+(M.lv+1),P.x+88,P.y+76,13,'#ffe08a');
    else wrapLines(PARTY_INFO[id].role,wideUp(13),P.w-100).slice(0,WIDE?1:2).forEach((ln,i)=>TS(ln,P.x+88,P.y+66+wideUp(0,4)+i*12,wideUp(13),'#aab6e8')); }
  else if(t==='Party') TS("Active team  "+G.party.length+"/"+PARTY_MAX,P.x+14,P.y+26,24,'#f4f6ff',null,true);
  else if(t==='Lore'){ TS(loreTitle(),P.x+14,P.y+26,sys.loreSel?22:24,'#f4f6ff',null,true);
    if(sys.lore&&!sys.loreSel) TS("◀ back",P.x+P.w-12,P.y+26,15,'#8a94c4','right');
    if(sys.lore==='songs'&&!sys.loreSel){ TS("Flute Mastery",P.x+14,P.y+54,17,'#c8d4ff');
      TS(fluteMastery().toLocaleString(),P.x+14+TW("Flute Mastery ",17),P.y+54,20,'#ffe08a',null,true);
      const tn=masteryTitle().name; TS(tn,P.x+P.w-12,P.y+54,fitSize(tn,16,P.w-170,true),'#ffe08a','right',true); } }
  else if(t==='Settings'&&sys.gfx){ TS(sys.gfx==='sound'?"Sound":sys.gfx==='controls'?"Controls":"Special Effects",P.x+14,P.y+26,24,'#f4f6ff',null,true); TS("◀ back",P.x+P.w-12,P.y+26,15,'#8a94c4','right'); }
  else if(t==='Items'&&sys.cat){ TS(catNow().name,P.x+14,P.y+26,24,'#f4f6ff',null,true); TS("◀  ▶",P.x+P.w-14,P.y+26,20,'#c8d4ff','right',true); }
  else TS(t,P.x+14,P.y+26,24,'#f4f6ff',null,true);
  if(t==='Party') drawPartyText(P);
  if(t==='Equip') drawEquipText(P);
  if(basketPage()) drawBasketWords();
  listClip(m);
  vis.forEach(({r,i})=>{ const y=rowY(i), sel=sys.focus==='list'&&i===sys.idx;
    if(t==='Status'&&r.rename) TS("✎  Rename "+PARTY_INFO[whoId()].name,P.x+38,y+15,16,'#ffe08a',null,sel);
    else if(t==='Status'&&r.rate){ TS(RATES[r.rate].short,P.x+38,y+15,17,'#e4e8ff',null,sel); TS(critText(RATES[r.rate].get(whoId())),P.x+142,y+15,17,'#ffffff','right',true); }
    else if(t==='Status'){ const id=whoId(), v=statOf(id,r.stat), eb=equipBonus(id,r.stat);
      TS(STAT_NAME[r.stat],P.x+38,y+15,17,'#e4e8ff',null,sel);
      TS(r.stat==='hp'?member(id).hp+"/"+v:r.stat==='mp'?member(id).mp+"/"+v:String(v),P.x+142,y+15,17,'#ffffff','right',true);
      if(eb) TS(signed(eb),P.x+P.w-12,y+15,14,eb<0?'#f0a08a':'#b8f0a0','right'); }
    else if(t==='Skills'&&r.skill.team) teamRow(r.skill,P,y,R.h,sel);
    else if(t==='Skills'){ const s=r.skill, known=knowsSkill(whoId(),s);
      TS(known?s.name:"????",P.x+44,y+R.h*0.68,ez(18,14.5),known?(s.field||s.fieldUse?'#b8f0a0':'#f4f6ff'):'#7c84b0',null,sel);
      if(!known) TS("Lv."+s.lv,P.x+P.w-12,y+R.h*0.68,ez(14,12.5),'#8a94c4','right');
      else if(s.mp||s.hpCost) TS(costText(s,whoId()),P.x+P.w-12,y+R.h*0.68,ez(15,13),'#a8d8ff','right'); }
    else if(t==='Items'&&r.cat){ const c=catCount(r.cat.id);
      const q=R.h<40?R.h/44:1;      /* (closer together, so every kind shows) */
      TS(r.cat.name,P.x+44,y+19*q,20-(q<1?2:0),c?'#f4f6ff':'#8a94c4',null,sel); { const fs=wideUp(13)-(q<1?1:0); TS(r.cat.about,P.x+44,y+(35+wideUp(0,1))*q+(q<1?1:0),fitSize(r.cat.about,fs,P.w-84,false,9),'#aab6e8'); }
      if(r.cat.id==='picnic'){ const K=basket(); TS("HP "+Math.round(K.hp)+"%",P.x+P.w-14,y+R.h*0.42,13,'#ffb0a8','right',true); TS("MP "+Math.round(K.mp)+"%",P.x+P.w-14,y+R.h*0.84,13,'#a8d8ff','right',true); }
      else TS(c?String(c):"—",P.x+P.w-14,y+R.h*0.6,16,c?'#ffe08a':'#7c84b0','right',true); }

    else if(t==='Lore') loreRowText(r,P,y,R.h,sel);
    else if(t==='Settings'){ const S=r.set;
      TS(S.name,P.x+38,y+28,20,(S.act||S.grip)&&!S.shown?'#ffe08a':'#f4f6ff',null,sel);
      if(S.shown) TS(S.shown(),P.x+P.w-14,y+28,19,'#ffe08a','right',true);      /* (what it's bound to: 74-controls.js) */
      else if(!S.act&&!S.grip) TS("◀  "+S.label(S.get())+"  ▶",P.x+P.w-14,y+28,19,'#ffe08a','right',true); }
    else if(t==='Save') TS(SAVE_ACTIONS[r.save],P.x+P.w/2+10,y+28,21,'#f4f6ff','center',sel);
  });
  cells.forEach(({r,i})=>{ const C=itemCell(i), I2=itemInfo(r), sel=sys.focus==='list'&&i===sys.idx;
    const right=r.equip?(I2.who?PARTY_INFO[I2.who].name:""):r.gear?(I2.on?"on":"off"):r.basket&&basketPicked(r.good)?basketPicked(r.good)+" of "+I2.n:I2.n!==undefined?"x"+I2.n:"", rw=right?TW(right,13,true)+4:0;
    const fav=isFav(r), fx=fav?12:0; if(fav) favStar(m,(C.x+11)*SC,(C.y+10.5)*SC,4.6*SC,true);
    TS(I2.name,C.x+7+fx,C.y+15,fitSize(I2.name,WIDE?16:14,C.w-12-rw-fx,sel,10),r.gear&&!I2.on?'#8a94c4':'#f4f6ff',null,sel);
    if(right) TS(right,C.x+C.w-5,C.y+15,13,r.gear?(I2.on?'#b8f0a0':'#ff9a8a'):'#ffe08a','right',true); });
  unclip(m);
  if(t==='Lore'&&sys.loreSel) loreDetailText(P);
  if(t==='Items'&&sys.cat&&!R.rows.length) TS(catNow().none,P.x+P.w/2,P.y+pageRowsY()+42,fitSize(catNow().none,16,P.w-24,false,9),'#aab6e8','center');
  if(t==='Save') TS("Slot "+G.slot+" · Lv."+G.player.lv+" · "+G.coins+"c · "+SEASON_NAME[season()]+" Day "+G.day,P.x+P.w/2,P.y+250,17,'#c8d4ff','center');
  if(t==='Status'){ const E=statusFx(P,R);
    TS("Effects",P.x+18,E.y+16,16,'#f4f6ff',null,true);
    if(!E.L.length) TS("Nothing special from their gear yet.",P.x+18,E.y+34,13,'#8a94c4');
    /* (more than fit: the list rolls up like the TV's, creditsAt in 43-cards.js) */
    const top=E.y+21, bot=E.y+E.h-5, C=creditsAt('stp:'+whoId(),Math.ceil(E.L.length/2)*E.lh+3-(bot-top)); clipTo(m,P.x+10,top,P.w-20,bot-top); m.globalAlpha=C.a;
    E.L.forEach((e,i)=>{ const col=i%2, row=Math.floor(i/2), x=P.x+18+col*E.cw, y=E.y+34+row*E.lh-C.off; if(y<top-E.lh||y>bot+E.lh) return;
      const tx=e.t+(e.party?" *":""); TS(tx,x,y,fitSize(tx,13,E.cw-8,false,10),e.party?'#ffe08a':'#c8f0b0'); });
    m.globalAlpha=1; unclip(m);
    if(E.L.some(e=>e.party)) TS("* for the whole party",P.x+P.w-18,E.y+16,12,'#ffe08a','right'); }
  if(t!=='Party'&&t!=='Equip'&&sys.top>0) TS("▲",P.x+P.w-20,P.y+pageRowsY()-(two?9:4),14,'#c8d4ff','center');   /* (two columns: up clear of the top right cell's count) */
  if(t!=='Party'&&t!=='Equip'&&sys.top+fit<(two?Math.ceil(R.rows.length/2):R.rows.length)) TS("▼",P.x+P.w-20,P.y+P.h-footH()-10,14,'#c8d4ff','center');
  if(footH()){ const fy=P.y+P.h-footH()-4;
    if(t==='Items'){ const r=sys.focus==='list'&&R.rows[sys.idx];
      if(r){ const I2=itemInfo(r); TS(I2.name+(I2.n?"  x"+I2.n:""),P.x+84,fy+22,17,'#f4f6ff',null,true);
        if(favKey(r)&&!r.basket){ favStar(m,(P.x+65)*SC,(fy+19)*SC,5.5*SC,isFav(r));
          TS(padOn()||!IS_TOUCH?sideBtn('square','speed')+(isFav(r)?"Unfavorite":"Favorite"):"Tap the picture: favorite",P.x+P.w-16,fy+22,13,'#ffe08a','right'); }
        wrapLines(I2.desc,wideUp(13,4),P.w-100).slice(0,WIDE?3:5).forEach((ln,i)=>TS(ln,P.x+84,fy+38+wideUp(0,4)+i*(WIDE?18:13),wideUp(13,4),'#c8d4ff')); } }
    else { const f=sys.focus==='list'?sysFoot():null;
      if(f){ TSfit(f[0],P.x+16,fy+22,P.w-32,ez(18,15),'#f4f6ff',null,true);
        calRoll('foot'+f[0],wrapLines(f[1],ez(wideUp(15),13),P.w-36),WIDE?2:3,P.x+16,fy+41+wideUp(0,2),P.w-32,WIDE?19:15,(ln,y)=>TS(ln,P.x+16,y,ez(wideUp(15),13),'#c8d4ff')); }      /* (more than fits rolls up: it used to be cut off) */
      else TS(HT("Tap a row to see it; tap again to use it.",""),P.x+P.w/2,fy+44,15,'#8a94c4','center'); } }
  if(G.msgT>0&&t!=='Equip') TS(G.msg,P.x+P.w/2,P.y+P.h-(footH()?footH()+14:12),15,'#ffe08a','center');
}
/* the words of the window over the page */
function drawModalWords(){
  if(sys.pack){ drawPackWords(); return; }
  if(sys.slotPick){ const SP=sys.slotPick, n=SP.idx+1;
    TS(SP.sure?"Save over slot "+n+"?":"Save in which slot?",PICK.x+PICK.w/2,PICK.y+26,20,SP.sure?'#ffe08a':'#f4f6ff','center',true);
    for(let i=0;i<SAVE_SLOTS;i++){ const y=PICK.y+40+i*PICK.row, cur=i+1===(G.slot||1);
      TS("Slot "+(i+1)+(cur?"  (playing)":""),PICK.x+38,y+17,18,cur?'#b8f0a0':'#f4f6ff',null,i===SP.idx);
      TS(slotLine(SLOTS[i]),PICK.x+38,y+33,13,'#aab6e8'); }
    const note=SP.sure?"That game's save will be replaced. J again to save over it.":n===(G.slot||1)?"This game saves here on its own as you play.":"A copy of this moment, to come back to later.";
    TS(note,PICK.x+PICK.w/2,PICK.y+48+SAVE_SLOTS*PICK.row+8,13,SP.sure?'#ff9a8a':'#b8f0a0','center');
    return; }
  if(sys.ask){ const k=sys.ask.k, e=isGoodKey(k)?goodEffect(k.slice(2)):EAT[k];
    TS((isGoodKey(k)&&boughtGood(k.slice(2))?"Use the ":"Eat the ")+itemName(k)+"?",PICK.x+PICK.w/2,PICK.y+26,20,'#f4f6ff','center',true);
    ["Yes","No"].forEach((t,i)=>TS(t,PICK.x+48,PICK.y+40+i*PICK.row+25,21,'#f4f6ff',null,i===sys.ask.idx));
    TS(isGoodKey(k)?effText(e):eatText(k),PICK.x+PICK.w/2,PICK.y+48+2*PICK.row+8,15,'#b8f0a0','center'); }
  if(sys.pick){ const p=sys.pick;
    if(p.skill) TS(p.skill.name+": for whom?",PICK.x+PICK.w/2,PICK.y+26,20,'#f4f6ff','center',true);
    pickList().forEach((id,i)=>{ const M=member(id), y=PICK.y+pickY0()+i*PICK.row, f=p.fx&&p.fx[id], ago=f?Date.now()-f.t:1e9;
      TS(PARTY_INFO[id].name,PICK.x+38,y+22,20,'#f4f6ff',null,!p.done&&(p.all||i===p.idx));
      TS(pickShown(id,'hp')+"/"+M.maxhp,PICK.x+PICK.w-14,y+(WIDE?18:10),13,'#ffb0a8','right'); TS(pickShown(id,'mp')+"/"+memberMaxMp(id),PICK.x+PICK.w-14,y+(WIDE?32:38),13,'#a8d8ff','right');
      if(ago<PICK_SHOW_MS){ m.save(); m.globalAlpha=Math.min(1,(PICK_SHOW_MS-ago)/400); const up=Math.min(1,ago/600)*14;      /* what it gave back, floating up */
        if(f.dh>0) TO("+"+f.dh,PICK.x+128,y+16-up,15,'#b8f0a0','right',true);
        if(f.dm>0) TO("+"+f.dm,PICK.x+128,y+(f.dh>0?34:24)-up,15,'#a8d8ff','right',true);
        if(f.txt) TO(f.txt,PICK.x+(f.dh>0||f.dm>0?196:150),y+24-up,15,'#ffe08a','center',true); m.restore(); } });
    if(pickCount(p.k)>0&&!p.skill) TS(itemName(p.k)+" x"+pickCount(p.k),PICK.x+PICK.w/2,PICK.y+pickY0()+pickList().length*PICK.row+18,14,'#ffe08a','center'); }
}
