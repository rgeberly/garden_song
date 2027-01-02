/* ================================================================
   QUAIL (Jan 1, 2027, the user's: drafts/orchard-and-songs-draft.md; the pictures: js/data/quail.js, tools/build_quail.py; the calls: tools/cut_quail.py,
   from the user's recordings)
   The yard in the orchard (155-orchard.js) starts as it was left. Looking at the quail house tells her what it needs (COOP_NEEDS: boards and wire from
   Lil's, shown there once she's looked), and mending it takes an hour. The next morning there's a letter from Chason: three quail have got loose on the
   Dune Trail. She finds them by their call (Q_SPOTS; notes rise where each one is), and whistles it back: two notes, then three, then five (the same
   say-it-back game as in the evenings: echoOpen, 112-park-evenings.js). Each follows her from then on, in a line, wherever she walks out of doors, and
   stays at the yard once she's there.
   Every day: seed (one spare seed), fresh water, and a short tune. The next morning, eggs: all three done, one from each bird; two, from half; one, a
   single egg. Nothing bad ever comes of forgetting. Each has a song it likes best, and played that one it lays a speckled egg. An egg left in the nest
   hatches after HATCH_DAYS, and the chick's grown CHICK_DAYS later; up to Q_MAX birds. The straw under them, every STRAW_DAYS looked-after days: one
   handful goes in with the next seed she plants, which starts a quarter grown.
   No pests go after them (the user). Kicks don't reach them.
   All in G.orch: q: [[name, colour, song, the day it came, known]], fol: how many are following her, found: [which of the three], care: {d, seed, water,
   tune}, eggs: [plain, speckled], nest: [day, speckled], straw, sd (days looked after), look, mail. To try it: orchTest('ripe') then quailTest().
   ================================================================ */
const Q_MAX=8, HATCH_DAYS=3, CHICK_DAYS=4, STRAW_DAYS=3, COOP_NEEDS=[['cedarboards',2],['chickenwire',1]], COOP_MIN=60;
const QW={
  title:"The Quail House", look:["(Somebody loved this once. It's got a little porch.)","(Boards for the front. Wire for the holes. ...I can hit a nail.)"],
  needs:"It needs boards and wire.", mend:"Mend it", no:"Not now", mended:["(There. You could bring somebody home to that.)"],
  letter:{from:"Chason",title:"Chason: THREE SMALL BIRDS",text:[
    "Hey sis.",
    "So I ordered quail for the bistro. I thought they'd come, you know. Ready. They came in a box that was looking at me.",
    "I couldn't do it. I carried them out to the Dune Trail and told them to live their lives. Then it got windy, and I've felt sick about it ever since.",
    "Gerald says there's a quail house out at that old orchard, and that somebody's been hammering on it. If you go out on the Dune Trail you'll hear them. They say their own name. You have to say it back.",
    "I'm putting the steak and eggs back on. Regular eggs.",
    "Big Bro"]},
  hear:["(There it is again.)","(It's saying something. Two notes, and the second one's higher.)"],
  call:[["(Two notes. Low, then high.)","It hopped right out!"],["(This one's got more to say.)","It's coming over!"],["(...All right. That's a whole sentence.)","It ran straight to you!"]],
  off:"(Close. It looked at me sideways, but it's coming.)", home:["(Here we are. Mind the step.)"],
  named:L=>"("+listAnd(L)+". ...I don't make the rules. That's just who they are.)",
  seed:"Scatter some seed", water:"Fresh water", tune:"Play them a tune", eggs:n=>"Take the egg"+(n>1?"s ("+n+")":""), straw:"Take the old straw", nest:"Leave an egg in the nest", birds:"Who's who",
  noSeed:"There isn't a seed in your pockets.", seeded:"They all came running.", watered:"Cold and clean. Somebody's already standing in it.", played:"They listened with their whole heads.", fav:n=>n+" likes that one best!",
  gotEggs:(a,s)=>"Got "+[a?a+" quail egg"+(a>1?"s":""):"",s?s+" speckled egg"+(s>1?"s":""):""].filter(Boolean).join(" and ")+"!", gotStraw:"Got a handful of coop straw. Good for the garden.",
  nested:"One of them sat on it before you'd let go.", nesting:"There's an egg in the nest.", hatched:n=>"Something in there is very small, and very loud. "+n+"!", which:"Which egg?",
  done:"They've got everything they want today.", subs:(n,c)=>n+(n===1?" quail":" quail")+(c?", "+c+(c===1?" of them very small":" of them very small"):""),
  like:"Favorite song: ", unknown:"?", strawed:" The straw went in with it.",
  who:{Biscuit:"Always first to the seed. Never first to anything else.",Dumpling:"Round. Knows it.",Waffles:"Starts a thing, forgets the thing, starts it again.",Nutmeg:"Likes to stand on the ramp, where it's taller.",Cricket:"Can hear a seed hit the ground from the far fence.",Pickle:"Has opinions about the water.",Figgy:"Sleeps with one foot up. Nobody asked.",Moon:"Sings after dark, very quietly, to nobody."}
};
Object.assign(GOODS,{
  quailegg:{name:"Quail Egg",value:22,kind:'forage',where:'orchard',rare:true,col:'#e8dcc0',eat:{hp:15},flavor:"Smaller than a walnut, and about as pretty as a thing gets."},
  speckledegg:{name:"Speckled Quail Egg",value:70,kind:'forage',where:'orchard',rare:true,col:'#c8b088',eat:{hp:25,mp:25},flavor:"Somebody heard their favorite song, and this is what they had to say about it."},
  cedarboards:{name:"Cedar Boards",value:0,kind:'quest',col:'#d08a4a',flavor:"Good straight ones, with the nails thrown in. They smell like a pencil."},
  chickenwire:{name:"Chicken Wire",value:0,kind:'quest',col:'#8a929a',flavor:"A whole roll. It doesn't mind what kind of bird it is."},
  coopstraw:{name:"Coop Straw",value:0,kind:'supply',pic:'pinestraw',col:'#d8b860',full:true,flavor:"Straw that's been slept on by quail. A handful goes in with the next seed you plant, and it comes up a quarter grown."},
  pickledeggs:{name:"Pickled Quail Eggs",value:0,kind:'food',cooked:true,col:'#a8b04a',use:{hpAll:30,mpAll:45},flavor:"Sharp, cold and gone by the third one. There's always a third one."},
  scotcheggs:{name:"Scotch Eggs",value:0,kind:'food',cooked:true,col:'#b8682a',use:{hpAll:60,mpAll:15},flavor:"An egg in a coat. Chason has never looked so proud of anything."}});
RECIPES.push({id:'pickledeggs',needs:[['quailegg',4],['lemongrass',1]]},{id:'scotcheggs',needs:[['quailegg',3],['squash',1]]});
Object.assign(COOK_STEPS,{pickledeggs:['chop','stir','season'],scotcheggs:['mash','flip','season']});
Object.assign(FLAWS_OF,{pickledeggs:{stir:["The brine's cloudy."],season_over:["That'll take the enamel off."],season_under:["More damp than pickled."]},scotcheggs:{flip:["Burnt on one side.","The yolk's gone hard."],mash:["The coat's too thick."]}});
LOVES.Chason.push('quailegg','scotcheggs'); LOVES.Phil.push('pickledeggs'); LOVES.Ruby.push('speckledegg'); LOVES.Gerald.push('figs'); LOVES['Sister Colette'].push('figs'); if(LOVES.Doc) LOVES.Doc.push('pickledeggs');
LATE_FINDS.push('quailegg','speckledegg','figs','scotcheggs','pickledeggs');
Object.assign(GIFT_HEAD.Chason||(GIFT_HEAD.Chason={}),{quailegg:"He holds it in both hands. \"...They're okay? They're eating?\"",scotcheggs:"He has to sit down. \"You made it a little COAT.\""});
MAILW.letters.quail=QW.letter;
/* the makings, at Lil's, once she's seen what the house needs */
{ const T=TOWN_SHOPS.junk.tabs[0], was=T.items; T.items=function(){ const S=G.orch, L=was.apply(this,arguments); if(!S||!S.look||S.coop) return L; const M=COOP_NEEDS.filter(([k,n])=>(G.goods[k]||0)<n).map(([k])=>({...goodRow(k,k==='chickenwire'?250:200),desc:GOODS[k].flavor})); return M.concat(L); }; }

/* ---------- who there is ---------- */
const quails=()=>orchS().q||(orchS().q=[]), qChick=q=>q[3]>G.day-CHICK_DAYS&&q[5]===1, qGrown=()=>quails().filter(q=>!qChick(q)), Q_NAMES=Object.keys(QW.who);
const qSongs=()=>allSongs().filter(s=>s.kind==='Crop'&&(s.known||G.unlocked.length<4)).map(s=>s.key);
function qNew(chick,speck){ const L=quails(), names=Q_NAMES.filter(n=>!L.some(q=>q[0]===n)), ids=QUAIL_COLOURS.map(c=>c.id), fresh=ids.filter(c=>!L.some(q=>q[1]===c)), plain=['bob','hen','cinnamon'], pool=speck?(fresh.filter(c=>!plain.includes(c)).length?fresh.filter(c=>!plain.includes(c)):ids.filter(c=>!plain.includes(c))):plain, S=qSongs();
  const q=[names[0]||Q_NAMES[0],L.length<1?'bob':L.length<2?'hen':pool[Math.floor(Math.random()*pool.length)],S[Math.floor(Math.random()*S.length)]||'tomato',G.day,0,chick?1:0]; L.push(q); return q; }
const qCare=()=>{ const S=orchS(); if(!S.care||S.care.d!==G.day) S.care={d:G.day}; return S.care; };
/* the morning: what they laid, by how they were looked after the day before; what's hatched */
function quailMorning(){ const S=G.orch; if(!S||!S.coop) return; if(!S.mail&&S.mended<G.day){ S.mail=1; mailSend('quail'); }
  const C=S.care; if(C&&C.d===G.day-1&&S.laid!==G.day){ S.laid=G.day; const L=qGrown(), n=(C.seed?1:0)+(C.water?1:0)+(C.tune?1:0), m=n>=3?L.length:n===2?Math.ceil(L.length/2):n&&L.length?1:0, E=S.eggs||(S.eggs=[0,0]), at=G.day%Math.max(1,L.length);
    const lay=L.slice(at).concat(L.slice(0,at)).sort((a,z)=>(z[2]===C.tune)-(a[2]===C.tune)).slice(0,m); for(const q of lay) E[q[2]===C.tune?1:0]=Math.min(24,E[q[2]===C.tune?1:0]+1); if(n>=2&&L.length){ S.sd=(S.sd||0)+1; if(S.sd%STRAW_DAYS===0) S.straw=Math.min(3,(S.straw||0)+1); } }
  if(S.nest&&G.day>=S.nest[0]+HATCH_DAYS&&quails().length<Q_MAX){ const q=qNew(true,S.nest[1]); S.nest=null; S.hatch=q[0]; } }
MAIL_CHECKS.push(quailMorning);

/* ---------- drawing one ---------- */
const Q_DIRS=['up','northeast','right','southeast','down','southwest','left','northwest'], qScale=y=>placeKait(y)*(69/165)*QUAIL_ART.k*1.25;      /* (a quarter bigger than life, to be seen) */
/* o: {st, dir, t, d (how far it's walked), face (1 right, -1 left)} */
function drawQuail(id,chick,o,x,y,wy){ const im=quailSheet(id); if(!im) return; const A=QUAIL_ART, c=chick?'chick_':'', k=qScale(wy); let row, i=0, flip=false;
  if(o.st==='walk'){ row=c+'walk_'+Q_DIRS[o.dir]; i=Math.floor(o.d/((chick?A.strideChick:A.stride)*k)*10)%10; } else if(o.st==='stand'){ row=c+'stand_'+Q_DIRS[o.dir]; } else { row=chick?'chick_idle':o.st; const R=A.rows[row], ms=A.ms[row]; i=Math.floor(o.t/ms); i=o.st==='idle'||o.st==='sleep'||chick?i%R.length:Math.min(R.length-1,i); flip=o.face<0; }
  const f=A.rows[row][i]; if(!f) return; if(!hlDrawing){ b.fillStyle='rgba(28,26,14,.26)'; b.beginPath(); b.ellipse(x+0.6,y-0.3,(chick?3.4:6.4)*k/0.2,(chick?1.3:2.2)*k/0.2,0,0,TAU); b.fill(); }
  b.save(); b.translate(x,y); b.scale(flip?-k:k,k); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(im,f[0],f[1],f[2],f[3],f[4],f[5],f[2],f[3]); b.restore(); }

/* ---------- about the yard ---------- */
const QYARD=[[512,324],[560,298],[590,272],[652,290],[684,290],[700,312],[722,320],[776,316],[822,292],[846,330],[842,362],[806,394],[760,420],[700,408],[640,392],[590,376],[548,350]], QB={day:null,L:[]};
const inYard=(x,y)=>{ let c=false; for(let i=0,j=QYARD.length-1;i<QYARD.length;j=i++){ const [a,q]=QYARD[i],[d,e]=QYARD[j]; if((q>y)!==(e>y)&&x<(d-a)*(y-q)/(e-q)+a) c=!c; } return c; };
const qSpot=()=>{ for(let i=0;i<40;i++){ const x=rnd(512,846), y=rnd(272,420); if(inYard(x,y)&&!placeSolid(x,y,true)) return [x,y]; } return [660,350]; };
const qNight=()=>G.clock>(sunsetHour()+0.6)*60||G.clock<5.6*60;
function quailFlock(){ const L=quails(); if(QB.L.length!==L.length||QB.who!==L){ QB.who=L; while(QB.L.length>L.length) QB.L.pop(); while(QB.L.length<L.length){ const p=qSpot(); QB.L.push({x:p[0],y:p[1],dir:4,face:Math.random()<0.5?1:-1,st:'idle',t:rnd(0,2000),d:0,wait:rnd(600,4000)}); } } return QB.L; }
function quailTick(dt){ const L=quailFlock(), P=G.player, night=qNight(), C=orchS().care||{}; for(let i=0;i<L.length;i++){ const o=L[i], q=quails()[i], chick=qChick(q); o.t+=dt;
    if(o.hide){ if(!night){ o.hide=false; o.x=722+rnd(-8,8); o.y=322; o.st='idle'; o.wait=rnd(200,2500); } continue; }
    const near=Math.hypot(P.x-o.x,(P.y+9-o.y)*1.3); if(near<15&&P.moving&&!o.run){ const a=Math.atan2(o.y-P.y-9,o.x-P.x)+rnd(-0.7,0.7), x=o.x+Math.cos(a)*36, y=o.y+Math.sin(a)*26; if(inYard(x,y)&&!placeSolid(x,y,true)){ o.to=[x,y]; o.run=true; o.st='walk'; if(Math.random()<0.5) sfxAt('quail_cluck',0.7); } }
    if(o.to){ const dx=o.to[0]-o.x, dy=o.to[1]-o.y, d=Math.hypot(dx,dy), s=(o.run?0.062:chick?0.03:0.023)*dt; if(d<=s||o.stuck>600){ o.to=null; o.run=false; o.stuck=0; o.st='idle'; o.t=rnd(0,900); o.wait=rnd(900,5200); if(o.home){ o.home=false; o.hide=true; } else if(o.feed){ o.feed=false; o.st='peck'; o.t=0; } } else { const nx=o.x+dx/d*s, ny=o.y+dy/d*s; if(!o.home&&placeSolid(nx,ny,true)){ o.stuck=(o.stuck||0)+dt; if(!placeSolid(nx,o.y,true)) o.x=nx; else if(!placeSolid(o.x,ny,true)) o.y=ny; } else { o.x=nx; o.y=ny; } o.d+=s; o.dir=dirFromVec(dx,dy); o.face=dx<0?-1:1; } continue; }
    if(o.st!=='idle'&&o.st!=='stand'&&o.st!=='sleep'){ const n=QUAIL_ART.rows[chick?'chick_idle':o.st].length*QUAIL_ART.ms[chick?'chick_idle':o.st]; if(o.t>=n){ if(o.st==='peck'&&o.more-->0) o.t=0; else if(o.st==='settle'){ o.st='sleep'; o.t=0; o.wait=rnd(6000,14000); } else { o.st='idle'; o.t=0; o.wait=rnd(700,4200); } } continue; }
    o.wait-=dt; if(o.wait>0) continue; if(night){ o.to=[724+rnd(-5,5),316]; o.home=true; o.st='walk'; continue; }
    const r=Math.random(); if(chick?r<0.75:r<0.46){ const m=chick&&L.length>1?L.find((z,j)=>j!==i&&!z.hide&&!qChick(quails()[j])):null, p=m?[m.x+rnd(-16,16),m.y+rnd(-9,9)]:qSpot(), k=m?1:Math.min(1,rnd(40,90)/Math.hypot(p[0]-o.x,p[1]-o.y)), x=o.x+(p[0]-o.x)*k, y=o.y+(p[1]-o.y)*k; if(inYard(x,y)&&!placeSolid(x,y,true)){ o.to=[x,y]; o.st='walk'; } else o.wait=300; if(chick&&Math.random()<0.25) qCall('quail_peep',o,0.5); }
    else if(chick){ o.wait=rnd(500,2000); } else if(r<0.8){ o.st='peck'; o.t=0; o.more=Math.floor(rnd(0,3)); } else if(r<0.9){ o.st='whistle'; o.t=0; qCall('quail_bobwhite',o,0.8); } else if(r<0.95){ o.st='hop'; o.t=0; } else { o.st='settle'; o.t=0; if(Math.random()<0.5) qCall('quail_purr',o,0.6); } }
  if(L.length>1&&!night&&Math.random()<dt/42000) qCall('quail_chatter',L[0],0.45); }
function qCall(id,o,vol=1){ const d=Math.hypot(G.player.x-o.x,G.player.y-o.y), v=vol*clamp(1-(d-40)/320,0,1); if(v>0.02) sfxAt(id,v,undefined,clamp((o.x-G.player.x)/220,-0.8,0.8)); }

/* ---------- at the quail house ---------- */
const coopNear=()=>{ const P=G.player; return P.x>664&&P.x<836&&P.y+9>286&&P.y+9<350&&faceTo(clamp(P.x,700,800),282)[1]<FACE_TOL; };
const coopAsk=(sub,L)=>askFolk(null,{title:QW.title,sub,answers:L.filter(Boolean).map(([name,run])=>({name,say:[{run}]})).concat([{name:QW.no,say:[]}]),none:[]});
const coopHas=([k,n])=>(G.goods[k]||0)>=n;
function coopAct(){ const S=orchS(), me=L=>L.map(text=>({say:'kaitlyn',face:'kaitlyn-warm-smile',text}));
  if(!S.coop){ if(!S.look){ S.look=1; playStory([...me(QW.look),{run:coopAct}]); return; } const ok=COOP_NEEDS.every(coopHas), have=COOP_NEEDS.map(([k,n])=>GOODS[k].name+" "+Math.min(n,G.goods[k]||0)+"/"+n).join("   ");
    coopAsk(have,[ok&&[QW.mend,coopMend]]); return; }
  const C=qCare(), E=S.eggs||[0,0], n=quails().length, chicks=quails().filter(qChick).length; if(S.hatch){ const h=S.hatch; S.hatch=null; sfxAt('quail_peep'); say(QW.hatched(h)); return; }
  if(!n){ coopAsk(S.nest?QW.nesting:"",[]); return; }
  coopAsk(QW.subs(n,chicks)+(S.nest?"  ·  "+QW.nesting:""),[E[0]+E[1]>0&&[QW.eggs(E[0]+E[1]),()=>{ const [a,s]=S.eggs; S.eggs=[0,0]; for(const [k,m] of [['quailegg',a],['speckledegg',s]]) if(m){ G.goods[k]=(G.goods[k]||0)+m; if(G.lore&&G.lore.found) G.lore.found[k]=1; for(let i=0;i<Math.min(5,m);i++) popOut((c,x,y,box)=>drawGoodIcon(c,k,x,y,box),735,304,i); } sfxAt('quail_covey',0.7); say(QW.gotEggs(a,s)); autoSave(); }],
    S.straw>0&&[QW.straw,()=>{ G.goods.coopstraw=(G.goods.coopstraw||0)+S.straw; S.straw=0; say(QW.gotStraw); autoSave(); }], !C.seed&&[QW.seed,coopSeed], !C.water&&[QW.water,()=>{ C.water=1; sfxAt('quail_water'); say(QW.watered); autoSave(); }], !C.tune&&[QW.tune,coopTune],
    !S.nest&&n<Q_MAX&&((G.goods.quailegg||0)+(G.goods.speckledegg||0)>0)&&[QW.nest,coopNest], [QW.birds,coopWho]]); }
function coopMend(){ const S=orchS(); COOP_NEEDS.forEach(([k,n])=>{ G.goods[k]-=n; if(!(G.goods[k]>0)) delete G.goods[k]; }); const was=placeImg('orchard'); playStory([{fade:'out',ms:600},{run:()=>{ [0,260,520,1100,1360].forEach(t=>setTimeout(()=>sfxAt('coop_hammer'),t)); passTime(COOP_MIN); }},{wait:1700},{run:()=>{ S.coop=1; S.gate=1; S.mended=G.day; ORC.key=''; }},{until:()=>!!orchCompose()&&placeExtrasIn('orchard')},{fade:'in',ms:700},{run:()=>sfxAt('orchard_wake')},{wait:700},...QW.mended.map(text=>({say:'kaitlyn',face:'kaitlyn-warm-smile',text})),{run:()=>autoSave()}]); }
function coopSeed(){ const k=Object.keys(G.seeds).filter(k=>G.seeds[k]>0&&SPECIES[k]).sort((a,z)=>SPECIES[a].cost-SPECIES[z].cost||G.seeds[z]-G.seeds[a])[0]; if(!k){ sfxAt('cant_do_that'); say(QW.noSeed); return; } G.seeds[k]--; if(!(G.seeds[k]>0)) delete G.seeds[k]; qCare().seed=1; sfxAt('plant'); const P=G.player;
  for(let i=0;i<16;i++) POPS_OUT.push({crumb:true,x:P.x+rnd(-26,26),y:P.y+rnd(12,30),x0:0,vx:rnd(-0.02,0.02),vy:-rnd(0.02,0.06),h:-10,t:0,s:1.6,col:['#e0c070','#c89a4a','#f0dca0'][i%3],area:G.area});
  quailFlock().forEach(o=>{ if(o.hide) return; for(let i=0;i<12;i++){ const x=P.x+rnd(-28,28), y=P.y+rnd(14,34); if(inYard(x,y)&&!placeSolid(x,y,true)){ o.to=[x,y]; o.run=true; o.feed=true; o.more=3; o.st='walk'; break; } } }); sfxAt('quail_covey'); say(QW.seeded); autoSave(); }
function coopTune(){ const L=practiceSongs().filter(s=>SONG_DATA[s.key]&&SONG_DATA[s.key].n.length); askFolk(null,{title:ORCHW.which,sub:QW.title,answers:L.map(s=>({name:s.name,say:[{run:()=>coopPlay(s)}]})).concat([{name:QW.no,say:[]}]),none:[]}); }
/* about ten seconds of it: from its first note */
function coopPlay(s){ const D=SONG_DATA[s.key], a=D.n[0].t, z=Math.min(D.len,a+11); startRhythm(null,{practice:true,free:true,notes:0,name:s.name,mp:0,song:s.key,section:[a,z],cb:()=>{ G.scene='world'; qCare().tune=s.key; const F=quails().filter(q=>!qChick(q)&&q[2]===s.key); F.forEach(q=>{ q[4]=1; }); quailFlock().forEach((o,i)=>{ if(o.hide||o.to) return; const q=quails()[i]; o.st=q[2]===s.key?'hop':'whistle'; o.t=0; }); qCall('quail_answer',{x:G.player.x,y:G.player.y}); say(F.length?QW.fav(listAnd(F.map(q=>q[0]))):QW.played); autoSave(); }}); }
function coopNest(){ const S=orchS(), go=sp=>{ const k=sp?'speckledegg':'quailegg'; G.goods[k]--; if(!(G.goods[k]>0)) delete G.goods[k]; S.nest=[G.day,sp?1:0]; sfxAt('quail_purr'); say(QW.nested); autoSave(); }; if((G.goods.quailegg||0)>0&&(G.goods.speckledegg||0)>0) askFolk(null,{title:QW.which,sub:QW.title,answers:[{name:GOODS.quailegg.name,say:[{run:()=>go(0)}]},{name:GOODS.speckledegg.name,say:[{run:()=>go(1)}]},{name:QW.no,say:[]}],none:[]}); else go((G.goods.speckledegg||0)>0); }
function coopWho(){ askFolk(null,{title:QW.birds,sub:QW.title,answers:quails().map(q=>({name:q[0],say:[{run:()=>askFolk(null,{title:q[0],sub:QW.like+(q[4]?songTitle(q[2]).replace(' (crop)',''):QW.unknown),answers:[{name:QW.who[q[0]],say:[{run:coopWho}]}],none:[{run:coopWho}]})}]})).concat([{name:QW.no,say:[]}]),none:[]}); }
ORCH_MORE.push({near:coopNear,target:()=>HL_SHAPES.orchard?shapeT('orchard','coop'):null,act:coopAct});
{ const D=DUNG.orchard, T0=D.tick, E0=D.ents, N0=D.enter, L0=D.leave; D.tick=dt=>{ quailTick(Math.min(60,dt)); qArrive(); return T0(dt); };
  D.ents=cam=>{ const E=E0(cam), L=quailFlock(); quails().forEach((q,i)=>{ const o=L[i]; if(o&&!o.hide) E.push({y:o.y,f:()=>drawQuail(q[1],qChick(q),o,o.x-cam.x,o.y-cam.y,o.y)}); }); return E; };
  D.leave=to=>{ L0(to); quailFree(['bob','hen','cinnamon']); QB.L=[]; }; }

/* ---------- the three on the Dune Trail ---------- */
const Q_SPOTS=[[352,134],[474,284],[262,642]], Q_CALLS=[[1,3],[0,1,3],[1,1,0,2,3]], Q_LOOK=['bob','hen','cinnamon'];
const qLoose=()=>{ const S=G.orch; return !!(S&&S.mail&&(!S.found||S.found.some(f=>!f))&&G.area==='trail'&&!G.indoors&&!openingOn()&&!withoutKait()&&!qNight()); }, qFound=()=>orchS().found||(orchS().found=[0,0,0]);
const qLost=()=>qLoose()?Q_SPOTS.map((p,i)=>({i,x:p[0],y:p[1]})).filter(p=>!qFound()[p.i]):[];
const QT={next:900,who:0,notes:[],heard:false};
const qNear=()=>qLost().find(p=>Math.hypot(G.player.x-p.x,(G.player.y+9-p.y)*1.2)<34&&faceTo(p.x,p.y)[1]<FACE_TOL+14)||null;
function qTrailTick(dt){ const L=qLost(); QT.notes=QT.notes.filter(n=>G.t-n.t<1500); if(!L.length||G.scene!=='world'||story) return; QT.next-=dt; if(QT.next>0) return; QT.next=rnd(2600,4200); const near=L.slice().sort((a,z)=>Math.hypot(a.x-G.player.x,a.y-G.player.y)-Math.hypot(z.x-G.player.x,z.y-G.player.y)), p=Math.random()<0.7?near[0]:L[QT.who++%L.length];
  const d=Math.hypot(p.x-G.player.x,p.y-G.player.y), v=clamp(1.1-d/430,0.1,1); sfxAt('quail_bobwhite',v,undefined,clamp((p.x-G.player.x)/180,-0.9,0.9)); [0,320].forEach((t,i)=>QT.notes.push({x:p.x+i*6-3,y:p.y-8-i*3,t:G.t+t}));
  if(!orchS().heard&&d<230){ orchS().heard=1; playStory([{wait:900},...QW.hear.map(text=>({say:'kaitlyn',face:'kaitlyn-questioning',text}))]); } }
function qCallBack(p){ const n=qFound().filter(Boolean).length, [say0,ok]=QW.call[n]; echoOpen(null,{kind:'bird',face:'kaitlyn-questioning',okFace:'kaitlyn-warm-smile',rounds:[{seq:Q_CALLS[n],say:say0,ok,off:QW.off}]},()=>{ qFound()[p.i]=1; const S=orchS(); S.fol=(S.fol||0)+1; qTrail(true); QF.L[S.fol-1]={x:p.x,y:p.y,dir:4,st:'hop',t:0,d:0,face:G.player.x<p.x?-1:1}; sfxAt('quail_answer'); autoSave(); }); }
/* the ones following her, one behind another along the way she's walked */
const QF={path:[],L:[],area:''};
function qTrail(keep){ if(!keep||QF.area!==G.area){ QF.area=G.area; QF.path=[]; QF.L=[]; } const P=G.player; if(!QF.path.length) QF.path.push([P.x,P.y+9]); }
const qFollowing=()=>{ const S=G.orch; return S&&S.fol>0&&!G.indoors&&!openingOn()&&!endingOn()&&!withoutKait()&&!(curPlace()&&curPlace().room)&&!inDungeon()&&!G.swim?S.fol:0; };
function qFollowTick(dt){ const n=qFollowing(); if(!n){ QF.area=''; return; } if(QF.area!==G.area) qTrail(); const P=G.player, H=QF.path[0], x=P.x, y=P.y+9; if(Math.hypot(x-H[0],y-H[1])>3){ if(Math.hypot(x-H[0],y-H[1])>70){ QF.path=[]; QF.L=[]; } QF.path.unshift([x,y]); if(QF.path.length>60) QF.path.pop(); }
  for(let i=0;i<n;i++){ const o=QF.L[i]||(QF.L[i]={x:x-4,y:y-2,dir:P.dir,st:'idle',t:i*400,d:0,face:1}), T=QF.path[Math.min(QF.path.length-1,5+i*5)]; o.t+=dt; if(o.st==='hop'){ if(o.t<QUAIL_ART.rows.hop.length*QUAIL_ART.ms.hop) continue; o.st='idle'; } const dx=T[0]-o.x, dy=T[1]-o.y, d=Math.hypot(dx,dy); if(d>(o.st==='walk'?2:9)){ const s=Math.min(d,dt*clamp(0.05+d*0.0026,0.05,0.24)); o.x+=dx/d*s; o.y+=dy/d*s; o.d+=s*0.8; o.dir=dirFromVec(dx,dy); o.face=dx<0?-1:1; o.st='walk'; } else if(o.st==='walk'){ o.st='idle'; o.t=rnd(0,800); if(Math.random()<0.12) sfxAt('quail_cluck',0.5); } } }
const qEnts=cam=>{ const E=[], n=qFollowing(), have=quails().length; for(let i=0;i<n;i++){ const o=QF.L[i]; if(o&&QF.area===G.area) E.push({y:o.y,f:()=>drawQuail(Q_LOOK[have+i]||'bob',false,o,o.x-cam.x,o.y-cam.y,o.y)}); }
  for(const q of QT.notes) if(qLoose()&&G.t>=q.t) E.push({y:q.y+40,f:()=>{ const k=(G.t-q.t)/1500; if(k>=1) return; const x=q.x-cam.x+Math.sin(k*7)*2.5, y=q.y-cam.y-k*22, a=Math.sin(Math.min(1,k*1.15)*Math.PI); b.save(); b.globalAlpha=a; b.translate(x,y); b.fillStyle='#fff6d8'; b.strokeStyle='#4a3010'; b.lineWidth=0.9; b.beginPath(); b.ellipse(0,0,2.7,2,-0.35,0,TAU); b.fill(); b.stroke(); b.beginPath(); b.moveTo(2.4,-0.6); b.lineTo(2.4,-9); b.quadraticCurveTo(5.6,-7.6,5.2,-4.6); b.stroke(); b.restore(); }}); return E; };
/* home: they go in at the yard, and get their names */
function qArrive(){ const S=orchS(); if(!(S.fol>0)||G.scene!=='world'||story||!S.coop||!inYard(G.player.x,G.player.y+9)) return; const n=S.fol, got=[]; S.fol=0; const from=QF.L.slice(0,n); for(let i=0;i<n;i++) got.push(qNew(false)[0]); quails().slice(-n).forEach((q,i)=>{ q[1]=Q_LOOK[quails().length-n+i]||q[1]; }); const F=quailFlock(); F.slice(-n).forEach((o,i)=>{ const f=from[i]; if(f){ o.x=f.x; o.y=f.y; } const p=qSpot(); o.to=p; o.st='walk'; o.run=true; }); QF.L=[]; sfxAt('quail_covey'); playStory([{wait:900},...[...(quails().length===n?QW.home:[]),QW.named(got)].map(text=>({say:'kaitlyn',face:'kaitlyn-warm-smile',text})),{run:()=>autoSave()}]); }
gateEnts=(was=>function(cam){ const L=was.apply(this,arguments); L.push(...qEnts(cam)); return L; })(gateEnts);
{ const h=hoaEnts; hoaEnts=function(cam){ const E=h(cam); E.push(...qEnts(cam)); return E; }; }
kickTick=(was=>function(dt){ was(dt); const d=Math.min(60,dt); qFollowTick(d); if(G.area==='trail') qTrailTick(d); })(kickTick);
placeTarget=(was=>function(){ const p=qNear(); return p&&!nearPerson()?sizeT('quail'+p.i,p.x,p.y,1,1):was(); })(placeTarget);
placeInteract=(was=>function(){ const p=!G.changing&&!nearPerson()&&qNear(); if(p){ qCallBack(p); return; } was(); })(placeInteract);

/* ---------- the straw, in the garden ---------- */
menuChoose=(was=>function(i,many){ const had=new Set(plots.filter(p=>p.sp)), r=was.apply(this,arguments); let n=0; if(G.goods.coopstraw>0) for(const p of plots){ if(!p.sp||had.has(p)||!(G.goods.coopstraw>0)) continue; setGrowth(p,plantNeed(p)*0.25); G.goods.coopstraw--; n++; } if(n){ if(!(G.goods.coopstraw>0)) delete G.goods.coopstraw; say(G.msg+QW.strawed); } return r; })(menuChoose);

[SM('quail_bobwhite',"The orchard","A quail calls","Bob-white! On the Dune Trail, and now and then in the yard.",[['quail_bobwhite',0.8]]),
 SM('quail_answer',"The orchard","A quail answers","It's heard her, or it liked the tune.",[['quail_answer',0.8]]),
 SM('quail_covey',"The orchard","Quail gather","They come running for seed, or home.",[['quail_covey',0.7]]),
 SM('quail_cluck',"The orchard","A quail clucks","One that's had to get out of her way.",[['quail_cluck',0.7]]),
 SM('quail_chatter',"The orchard","Quail chatter","Now and then, among themselves.",[['quail_chatter',0.6]]),
 SM('quail_purr',"The orchard","A quail purrs","Settling down in the straw.",[['quail_purr',0.6]]),
 SM('quail_peep',"The orchard","A chick peeps","The little ones.",[['quail_peep',0.6]]),
 SM('quail_water',"The orchard","Fresh water","Filling the quails' water.",[['splash',0.25]]),
 SM('coop_hammer',"The orchard","Hammering","Mending the quail house.",[['punch_strong',0.35]])
].forEach(M=>{ SFX_MOMENTS.push(M); SFX_BY_ID[M.id]=M; });
function quailTest(n=4){ if(!ALL_TEST&&!PARTY_TEST) return "Open the game with ?alltest first."; const S=orchS(); Object.assign(S,{coop:1,gate:1,look:1,mail:1,found:[1,1,1],fol:0,q:[],eggs:[3,1],straw:1}); for(let i=0;i<n;i++) qNew(i===n-1&&n>3,i>2); dungTest('orchard'); return quails().map(q=>q[0]).join(', '); }
