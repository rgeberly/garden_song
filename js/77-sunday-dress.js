/* ================================================================
   KAITLYN'S SUNDAY DRESS, AND THE PICTURES IT SHARES WITH HER WINTER COAT (Dec 23, 2026; the user's list)
   Two whole Wardrobe outfits beside Everyday, Bikini and Nightbloom (35-boutique.js), one colour each, sold by Ruby: the Sunday Dress
   and the Winter Coat (its cold weather is in 78-winter-coat.js). Worn: G.style.wear.outfit is 'sunday' or 'coat' (saved with her
   look, key sy); her everyday clothes and their dyes are kept under it. She won't fight in the dress; in the coat she does (144-coat-fights.js).
   Their pictures (tools/build_dress_coat.py, js/data/dress_coat.js: DC_ART) are drawn in their own colours, no key colours, so the plain
   picture is always safe to show; her hair, eyes, skin and freckles take her makeover's like any set (36-style.js). Sets, for each
   outfit o: o (standing and walking), o+'run', o+'flute' (playing on a map and at the rhythm game's side), 'pt'+o (her portrait, for
   every face while it's worn). They hang off the same hooks as her Nightbloom outfit (nbFrame, nbBase, nbFaceFor, nbBatlRow), which
   are wrapped here. Until its pictures are in she's drawn in her everyday clothes. No art in them for: kneeling, planting and
   the wind (kaitAct does nothing), changing by the pool (she just stands), her pose after changing, knocked out, asleep.

   THE DRESS
   - She can't fight in it: whatever would start a fight on a map comes through enterBattle, and she says so instead (DRESSW.fight); the
     pests near leave her be for DRESS_CALM game minutes. A boss she picks a fight with (the dock, the HOA President, Florida Man) waits.
     In her bikini (the sea) she fights as always.
   - Church: on a Sunday (the first day of a season), once a season, Sister Colette asks for music (churchDay, G.story.church: the season
     last played). Talk to her in the church: "Play for church" (folkOptions). In the dress she picks a song (CHURCH_SONGS) and plays it
     whole in the rhythm game over the church's painting; churchPay by how well it went. Not in the dress: she's told kindly.
     The calendar says when it's near, once she's met her (calComing).
   The words are all in DRESSW. To try it: dressTest() in the console (?alltest) puts the dress on and makes it Sunday in the church.
   ================================================================ */
const DRESSW={
  fight:["I can't be fighting in my Sunday dress!","Not in this dress. It's dry clean only.","Shoo! I'm dressed up!"],
  title:"Music for church", sub:"What will you play?",
  ask:["It's Sunday. The organ's been broken since... a while.","A flute would do. Whatever's in the box after is yours."],
  weekday:["We have music on Sundays. When there's anyone to play it.","People dress up. I dress like this."],
  after:["I could still hear it at midnight. ...I was up."],
  noDress:["It's a dressier occasion. ...Not my rule.","Ruby has a dress for it, at the beach. It's blue. It's still nice. ...Or the long coat. The coat will do."],
  hasDress:["It's a dressier occasion. ...Not my rule.","You have something for this. The dress, or the good coat. Go on. I'll light the candles slowly."],
  notYet:"...Take your time. Nobody in here is in a hurry.",
  stopped:"...We can wait. Some of us are very good at it.",
  /* by how well it went: at least this much, then her words */
  thanks:[[0.95,["Nobody coughed. Not once. I was watching."]],[0.8,["That was beautiful. In a bright way. I didn't mind it."]],
    [0.6,["They liked it. One of them smiled at me by mistake."]],[0,["It was brave. ...The bats have left. They'll be back."]]],
  gentleman:"\"Marry a Gentleman.\" Good advice. ...I've buried several.",
  pay:n=>"There were "+n+" coins in the box. ...I counted twice.",
  coming:d=>"Sister Colette needs music at the church "+d+".", sunday:"Sister Colette needs music at the church."
};
/* ---------- the two outfits ---------- */
const DC=['sunday','coat','sundress'];            /* (the third: her Sunflower Sundress, which she can fight in and dye: 132-sundress.js) */
if(typeof DC_ART!=='undefined'&&typeof SD_ART!=='undefined'&&SD_ART.map) DC_ART.sundress={map:SD_ART.map,run:SD_ART.run,face:SD_ART.faces&&SD_ART.faces.ptsundress};
const CHURCH_WEAR=['sunday','coat'];
const DC_ROWS=[          /* (one: just the one of it, so the Wardrobe's Outfit row says it all) */
  {k:'sundaydress',name:"Dress",outfit:'sunday',one:true,base:'sunday dress',opts:[{id:'blue',name:"Sunday Dress",v:null,price:800,pic:'sunday dress',flavor:"Cornflower blue, with a white collar. Dressy enough for church."}]},
  {k:'wintercoat',name:"Coat",outfit:'coat',one:true,base:'winter coat',opts:[{id:'teal',name:"Winter Coat",v:null,price:600,pic:'winter coat',flavor:"A warm wool coat, with a scarf, mittens and a hat. Keeps the cold out."}]},
  {k:'sundress',name:"Sundress",outfit:'sundress',base:'sunflower sundress',opts:[
    {id:'violet',name:"Sunflower Sundress",v:null,from:'sundress',pic:'sunflower sundress',flavor:"Violet, with sunflowers all over the skirt."},
    {id:'cornflower',name:"Sky Blue Sundress",v:[74,112,196],price:300,flavor:"The same sunflowers, on a clear blue sky."},
    {id:'leaf',name:"Green Sundress",v:[56,112,62],price:300,flavor:"The same sunflowers, still in the field."},
    {id:'crimson',name:"Crimson Sundress",v:[168,44,52],price:300,flavor:"The same sunflowers, at sunset."},
    {id:'rose',name:"Rose Sundress",v:[214,122,146],price:300,flavor:"The same sunflowers, on rose pink."},
    {id:'night',name:"Midnight Sundress",v:[34,34,46],price:300,flavor:"The same sunflowers, up long past bedtime."},
    {id:'cream',name:"Cream Sundress",v:[238,226,200],price:300,flavor:"The same sunflowers, on cream. Mind the coffee."}]}];
const dcHas=o=>typeof DC_ART!=='undefined'&&!!(DC_ART[o]&&DC_ART[o].map);
if(typeof DC_ART!=='undefined'){
  DC_ROWS.forEach(r=>{ if(!dcHas(r.outfit)) return; WARDROBE_ROWS.push(r); STYLE_ROWS.push(r);
    r.opts.forEach(o=>{ GOODS[wardKey(r,o)]={name:o.name,value:0,kind:'wardrobe',col:o.v?'rgb('+o.v.join(',')+')':'#8aa0d8',flavor:o.flavor,pic:o.pic||r.base,tint:o.v||null,ward:{row:r.k,id:o.id}}; }); });
  DC.forEach(o=>[o,o+'run',o+'flute','pt'+o].forEach(k=>{ STYLE_ONLY[k]=['skin','freckles','hair','eyes','lips','blush']; }));
}
const dcOwned=o=>{ const r=DC_ROWS.find(r=>r.outfit===o); return dcHas(o)&&!!G&&wardOwned(r,r.opts[0]); };
/* the one she's wearing (under her bikini too), or null; dcOn: the one to draw her in now: on the map, in the menus, talking, but never in a fight */
function dcWorn(){ const o=G&&G.style&&G.style.wear&&G.style.wear.outfit; return DC.includes(o)&&dcHas(o)?o:null; }
function dcOn(){ if(B||G.suit||openingOn()||endingOn()) return null; return dcWorn(); }
let dcSets=()=>{ const o=dcWorn(); return o?[o,o+'run','pt'+o,o+'flute','batl'+o,'ko'+o,'pt'+o+'battle','mapkick'+o].filter(k=>STYLE_SETS[k]):[]; };
/* ---------- their pictures, fetched when first wanted, let go once she's changed out of them ---------- */
const DC_IMG={};
function dcBase(k){
  const o=DC.find(o=>k===o||k===o+'run'||k===o+'flute'||k==='pt'+o); if(!o||!dcHas(o)) return null; const A=DC_ART[o];
  if(!DC_IMG[k]){ const f=k===o?A.map.img:k===o+'run'?A.run&&A.run.img:k===o+'flute'?A.flute&&A.flute.img:A.face&&'assets/sprites/'+A.face; if(!f) return null; DC_IMG[k]=fetchImg(f); }
  return DC_IMG[k];
}
const dcOk=k=>{ const im=dcBase(k); return !!im&&im.complete&&im.naturalWidth>0; };       /* (drawn plain, or in the last look, while a new one's made) */
function dcRelease(){ const o=dcWorn(); if(G.changing||boutique) return;
  Object.keys(DC_IMG).forEach(k=>{ if(o&&k.includes(o)) return; delete DC_IMG[k]; delete STYLED[k]; delete stylePartsImg[k]; }); }
const DC_ROW={}; if(typeof DC_ART!=='undefined') DC.forEach(o=>{ if(dcHas(o)) DC_ART[o].map.rows.forEach((r,i)=>{ DC_ROW[o+'_'+r.anim+'_'+r.dir]=i; }); });
function dcFrame(o,dir,frameT,moving){
  if(!dcOk(o)) return null; const A=DC_ART[o];
  if(moving&&G.player.running&&A.run&&dcOk(o+'run')){ const R=A.run, row=dir&7, n=R.rows[row].n, i=Math.floor(frameT/(RUN_CYCLE/n))%n;
    return {img:kaitImg(dcBase(o+'run'),o+'run'),sx:i*R.cw,sy:row*R.ch,cw:R.cw,ch:R.ch,foot:R.foot,flip:false,lv:kaitLevel(o+'run',row)}; }
  const M=A.map, row=DC_ROW[o+'_'+(moving?'walk':'idle')+'_'+M.dirs[dir&7]], r=M.rows[row], n=r.n, i=Math.floor(frameT/(moving?WALK_CYCLE*(r.steps||2)/2/n:DC_IDLE_MS))%n;
  return {img:kaitImg(dcBase(o),o),sx:i*M.cw,sy:row*M.ch,cw:M.cw,ch:M.ch,foot:M.foot,flip:false,lv:kaitLevel(o,row)};
}
const DC_IDLE_MS=83;
/* playing her flute on a map, or at the rhythm game's side: a row as drawBattleRow wants it, at the map's own size */
const DC_FLUTE={};
function dcFluteRow(){ const o=dcOn(); if(!o||!DC_ART[o].flute||!dcOk(o+'flute')) return null; const F=DC_ART[o].flute;
  const R=DC_FLUTE[o]||(DC_FLUTE[o]={n:F.n,f:Array.from({length:F.n},(_,i)=>[i%F.per*F.cw,Math.floor(i/F.per)*F.ch,F.cw,F.ch,-F.ax,-F.foot-3])});
  return {R,img:kaitImg(dcBase(o+'flute'),o+'flute'),bikini:false,nb:true,hd:1}; }
nbFrame=(was=>function(dir,frameT,moving){ const o=dcOn(); return o?dcFrame(o,dir,frameT,moving):was(dir,frameT,moving); })(nbFrame);
nbBase=(was=>function(k){ return dcBase(k)||was(k); })(nbBase);
nbBatlRow=(was=>function(name){ return name==='flute'&&dcFluteRow()||was(name); })(nbBatlRow);
nbFaceFor=(was=>function(id){ const o=(id==='kaitlyn'||/^kaitlyn-/.test(id)&&id!=='kaitlyn-bikini-battle')&&dcOn(); if(!o) return was(id);
  return dcOk('pt'+o)?styledImg('pt'+o,dcBase('pt'+o)):null; })(nbFaceFor);
kaitAct=(was=>function(k,flip,ms){ if(!dcOn()||k==='kneel') was(k,flip,ms); })(kaitAct);
/* ---------- the Wardrobe's doll: its figure is DOLL[o], its face her portrait in it, made in the look tried on ---------- */
const dcDoll=()=>{ const o=!boutique?null:boutique.mode==='makeover'?dcOn():dollOutfit().k; return DC.includes(o)&&DOLL[o]?o:null; };
function dcDollPt(o,sel){
  const key=o+JSON.stringify(sel); if(DOLL.dcKey===key) return; DOLL.dcKey=key; const k='pt'+o, base=dcBase(k); if(!base||!STYLE_SETS[k]) return;
  const P=DOLL[k+'P']||(DOLL[k+'P']=fetchImg('assets/sprites/'+STYLE_SETS[k]));
  const go=()=>{ if(DOLL.dcKey!==key) return; if(!(base.complete&&base.naturalWidth&&P.complete&&P.naturalWidth)){ setTimeout(go,80); return; }
    styleBuild(k,base,P,sel,null,true).then(cv=>{ if(DOLL.dcKey===key){ DOLL.dcPt=cv; DOLL.dcPtOf=o; } }).catch(()=>{}); };
  go();
}
const dcDollFace=()=>{ const o=dcDoll(); return o?DOLL.dcPtOf===o&&DOLL.dcPt||null:null; };
/* ---------- not in this dress ---------- */
const DRESS_CALM=45;             /* (game minutes the pests about leave her be) */
let dressSaid={n:0,day:0,at:-999};
function dressRefuses(pest){
  const now=[pest].concat(G.area==='garden'?G.pests||[]:typeof roamList==='function'?roamList():[]);
  now.forEach(p=>{ if(!p||p!==pest&&Math.hypot(p.x-G.player.x,p.y-G.player.y)>90) return; p.calmDay=G.day; p.calmTill=G.clock+DRESS_CALM; p.roam=null; });
  if(pest&&pest.species==='cancer') G.daily.dock=0;       /* (it'll still be down there once she's changed) */
  const text=DRESSW.fight[dressSaid.n++%DRESSW.fight.length], again=dressSaid.day===G.day&&G.clock-dressSaid.at<60&&!story;
  Object.assign(dressSaid,{day:G.day,at:G.clock}); G.player.moving=false;
  if(again){ say(text); return; }                          /* (just said it: only the message this time) */
  G.scene='world'; playStory([{say:'kaitlyn',face:'kaitlyn-concerned',text}]);
}
enterBattle=(was=>function(pest,kinds){ if(dcOn()==='sunday') return dressRefuses(pest); return was(pest,kinds); })(enterBattle);
/* ---------- playing in church ---------- */
const CHURCH=/* who */"Sister Colette", CHURCH_MIN=60, CHURCH_PAY=[150,550], CHURCH_HEARTS=4;
const seasonN=(d=G.day)=>Math.floor((d-1)/DAYS_PER_SEASON);
const churchSunday=(d=G.day)=>weekdayOf(d)==='Sunday';
const churchDay=()=>churchSunday()&&!openingOn()&&G.story.church!==seasonN();
const churchPay=acc=>Math.round((CHURCH_PAY[0]+CHURCH_PAY[1]*acc*acc)/10)*10;       /* (700 played perfectly) */
const CHURCH_SONGS=[{key:'practice_Marry a Gentleman',name:"Marry a Gentleman",word:DRESSW.gentleman},{key:'practice_Home Sweet Home',name:"Home Sweet Home"},{key:'sunshine',name:"Sunshine's Song"}];
const colette=text=>({say:'npc',who:FOLK_BY_NAME[CHURCH].obj,text});
function churchAsk(who){
  if(!CHURCH_WEAR.includes(dcOn())){ playStory((CHURCH_WEAR.some(dcOwned)?DRESSW.hasDress:DRESSW.noDress).map(colette)); return; }
  placeImg('church'); loadSong(CHURCH_SONGS[0].key);
  askFolk(who,{title:DRESSW.title,sub:DRESSW.sub,answers:CHURCH_SONGS.filter(s=>typeof SONG_DATA!=='undefined'&&SONG_DATA[s.key]).map(s=>({name:s.name,say:churchStart(s)})),none:DRESSW.notYet});
}
/* (waiting, still in the scene, till the song's in: a moment, or STEM_WAIT at most) */
function churchStart(s){ let SB=null, t0=0; return [{run:()=>{ SB=loadSong(s.key); t0=G.t; }},{until:()=>!SB||SB.ready||SB.failed||G.t-t0>STEM_WAIT},{run:()=>churchPlay(s)}]; }
function churchPlay(s){
  startRhythm(null,{practice:true,free:true,notes:0,name:s.name,mp:0,song:s.key,bg:()=>placeImg('church'),
    stop:()=>{ G.scene='world'; setMusic(areaMusic()); playStory([colette(DRESSW.stopped)]); },
    cb:(acc,combo)=>{ G.scene='world'; recordSong(s.key,acc,combo); const n=churchPay(acc), title=titleNews().trim(); G.story.church=seasonN(); passTime(CHURCH_MIN); if(G.scene!=='world') return;
      playStory(DRESSW.thanks.find(t=>acc>=t[0])[1].concat(s.word?[s.word]:[],[DRESSW.pay(n)]).map(colette).concat([{run:()=>{ G.coins+=n; sfxAt('buy'); befriend(CHURCH,CHURCH_HEARTS,'church'); }},{popup:"+"+n+"c"+(title?"  ·  "+title:"")}])); }});
}
folkOptions=(was=>function(who){ const L=was(who); if(who.name===CHURCH&&G.area==='church'&&!G.indoors&&churchDay()) L.splice(1,0,{id:'church',name:"Play for church",mark:true,run:()=>churchAsk(who)}); return L; })(folkOptions);
FOLK_TALK[CHURCH].lines.push(
  {t:DRESSW.ask,if:()=>G.area==='church'&&churchDay(),now:true},
  {t:DRESSW.weekday,if:()=>G.area==='church'&&!churchSunday(),w:2},
  {t:DRESSW.after,if:()=>G.story.church===seasonN(),w:2});
calComing=(was=>function(){ const L=was(); if(!(G.story.met&&G.story.met[CHURCH])||openingOn()) return L;
  let d=G.day; while(!churchSunday(d)||d===G.day&&(G.story.church===seasonN()||G.clock>=19*60)) d++;
  if(d-G.day<=3) L.unshift([DRESSW.coming(d===G.day?"today":inDays(d-G.day)),'#f4f6ff']); return L; })(calComing);
CAL_DAY.push(day=>churchSunday(day)&&knownFolk(CHURCH)&&!(day===G.day&&!churchDay())?[[DRESSW.sunday,'#f4f6ff']]:[]);
/* once a frame out on the maps and at home */
let dcT=0;
updateWorld=(was=>function(dt){ was(dt); coldTick(dt); if((dcT+=dt)>4000){ dcT=0; dcRelease(); } })(updateWorld);
/* to try them (the test modes): dcWear('sunday'|'coat'|null); dressTest(): a Sunday in the church, in the dress */
function dcWear(o){ DC_ROWS.forEach(r=>{ if(dcHas(r.outfit)) G.goods[wardKey(r,r.opts[0])]=1; }); styleOf(); if(o) G.style.wear.outfit=o; else delete G.style.wear.outfit; dcSets().forEach(dcBase); styleReady(dcSets()); return dcSets(); }
function dressTest(){ dcWear('sunday'); while(!churchSunday()) G.day++; delete G.story.church; G.clock=10*60; G.indoors=false; G.area='church'; placeImg('church'); G.player.x=400; G.player.y=440; G.scene='world'; return "Talk to Sister Colette."; }
