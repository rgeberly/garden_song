/* ================================================================
   A KICK ON THE MAP (Dec 31, 2026, the user's: drafts/doors-and-kick-draft.md)
   The cancel button tapped (B, H or Esc, a controller's circle) is a kick, the way she's facing; held, it's still the running button
   (KK.tap ms tells which). R1 only ever runs. Where running is all the time or by a switch, holding it walks, or switches (runToggle).
   Her kick is a sheet of its own, all eight ways, in her everyday clothes (MAPKICK, js/data/mapkick.js, tools/build_mapkick.py; the style set
   'mapkick'); in an outfit with fight rows of its own (her bikini, Nightbloom, the sundress) it's the fight's kick, to the left or right, and in her
   Winter Coat it has a sheet of its own (144-coat-fights.js). Not in her Sunday Dress. What the boot meets, at KK.hit of it (mapKickLand, the first of these):
     a pest       KK.weak or more levels below the party it goes flying (kickAway): half its EXP and coins, its usual chance of a find, and it's
                  beaten for the Bestiary. Any other: a fight, with every pest there down KK.down of its HP (not a boss). Till the boot lands, a pest touching her doesn't start the fight itself
     KICKABLE     whatever else can be kicked: [{near(x,y,r) -> thing or null, hit(thing, dx, dy)}], pots and the like (142-kick-things.js), and the
                  sleeping chest (NEEDS.song, 53-chests.js), which wakes. She turns to whatever of these is right by her
     a wall       a thump
   At somebody, or an animal that isn't a pest, nothing whatever happens (the user: players like to be silly).
   Moments: map_kick (the swing), map_kick_hit, map_kick_wall, map_kick_away. Words: KKW.
   ================================================================ */
const KKW={first:"A kick to start things off!",away:(n,x,c)=>n+" went flying! "+x+" EXP"+(c?", "+c+"c":""),dress:"Not in this dress.",hold:"A tap kicks."};
const KK={tap:210,ms:560,hit:200,lock:430,reach:27,wide:20,turn:46,turnTo:24,weak:8,down:0.1,on:null,down0:null,seen:0,fly:[],fx:[]}, KICKABLE=[];
const kickBusy=()=>!!KK.on, kickArt=()=>typeof MAPKICK!=='undefined'&&MAPKICK;
let IMG_MAPKICK=null; const mapKickImg=()=>{ if(!kickArt()) return null; if(!IMG_MAPKICK) IMG_MAPKICK=fetchImg(MAPKICK.img); return imgOk(IMG_MAPKICK)?IMG_MAPKICK:null; };
/* which picture of a kick she has in what she's wearing */
const kickLook=()=>{ const o=G.style&&G.style.wear&&G.style.wear.outfit; if(typeof suited==='function'&&suited()) return batlBikini()?'fight':'stride'; if(typeof dcOn==='function'&&dcOn()==='sunday') return 'no';
  if(typeof MAPKICK_COAT!=='undefined'&&MAPKICK_COAT&&dcOn()==='coat') return cbOk('mapkickcoat')?'coat':'stride';          /* (its own eight ways: 144-coat-fights.js) */
  return ownFight()?'fight':o&&o!=='everyday'&&(typeof dcOn==='function'&&dcOn()||typeof nbWorn==='function'&&nbWorn())?'stride':'own'; };          /* (an outfit whose fight pictures aren't in yet: a stride) */
const kickFree=()=>G.scene==='world'&&!story&&!FT&&!G.cast&&!G.poolSeq&&!G.swim&&!G.changing&&!KACT&&!openingOn()&&!endingOn()&&!duffelOn()&&!(typeof withoutKait==='function'&&withoutKait())&&!(typeof RT!=='undefined'&&RT.hold);
function runToggle(){ G.runOn=!G.runOn; say(G.runOn?"Running.":"Walking."); }
const kickVec=d=>{ const a=(d-2)*Math.PI/4; return [Math.cos(a),Math.sin(a)]; };
/* the pests a kick can reach, nearest first */
const kickPests=(x,y,r)=>(G.indoors?[]:G.area==='garden'?G.pests:ROAM_MAX[G.area]?roamList():[]).filter(p=>!p.sea&&!p.gone).map(p=>[Math.hypot(p.x-x,(p.y-y)*1.15),p]).filter(q=>q[0]<r).sort((a,z)=>a[0]-z[0]).map(q=>q[1]);
function mapKick(){ if(KK.on||!kickFree()) return false; const P=G.player, k=placeKait(P.y)/WORLD_ZOOM, look=kickLook(); if(look==='no'){ say(KKW.dress); return false; }
  /* (what she'd turn to: a pest, else what's in reach, the most squarely in front of her first) */
  const ahead=q=>{ const [vx,vy]=kickVec(P.dir), dx=q.x-P.x, dy=q.y-P.y-9; return (dx*vx+dy*vy)/(Math.hypot(dx,dy)||1); }, near=kickPests(P.x,P.y+6,KK.turn*k)[0]||KICKABLE.map(T=>T.near(P.x,P.y+9,KK.turnTo*k)).filter(Boolean).sort((a,z)=>ahead(z)-ahead(a))[0]; if(near) P.dir=dirFromVec(near.x-P.x,near.y-P.y-9);
  mapKickImg(); if(look==='own'&&typeof styleReady==='function') styleReady(['mapkick']);
  const flip=[1,2,3].includes(P.dir)?false:[5,6,7].includes(P.dir)?true:!!KK.left; KK.left=flip;
  KK.on={t:0,dir:P.dir,hit:false,look,flip,run:P.running&&P.moving?1:0}; KK.tipDone=true; if(G.story) G.story.kicked=1; P.moving=false; P.running=false; P.walkT=0; sfxAt('map_kick');
  if(Math.random()<0.3){ const S=KICK_SHOUTS[Math.floor(Math.random()*KICK_SHOUTS.length)]; if(S) sfxAt('shout_'+S[0]); } return true; }
/* ---------- tap or hold ---------- */
const kickHeld=()=>btnBHeld||!!keys['h']||!!keys['escape'];
pressKey=(was=>function(k){ if(G.scene==='world'&&isBack(k)){ if(!KK.down0) KK.down0={t:G.t,used:false}; return; } return was.apply(this,arguments); })(pressKey);
function kickInput(){ const D=KK.down0; if(!D) return; if(G.scene!=='world'){ KK.down0=null; return; } const held=kickHeld(), e=G.t-D.t;
  if(held){ if(e>=KK.tap&&!D.used){ D.used=true; if(G.runMode==='toggle') runToggle(); } return; }
  KK.down0=null; if(!D.used&&e<KK.tap+60) mapKick(); }
/* ---------- as it goes ---------- */
function kickTick(dt){ if((KK.warm=(KK.warm||0)-dt)<0&&!openingOn()){ KK.warm=1500; mapKickImg(); if(typeof MAPKICK_COAT!=='undefined'&&MAPKICK_COAT&&typeof dcOn==='function'&&dcOn()==='coat') nbBase('mapkickcoat'); if(!ownFight()&&typeof sdWorn==='function'&&sdWorn()&&typeof styleReady==='function') styleReady(['batlsundress']); if(G.suit&&!batlBikini()&&typeof styleReady==='function') styleReady(['batlbikini']); } kickInput(); const K=KK.on; if(!K) return; K.t+=dt; if(!K.hit&&K.t>=KK.hit){ K.hit=true; mapKickLand(K); } if(K.t>=KK.ms) KK.on=null; }
updateWorld=(was=>function(dt){ kickTick(dt); if(G.scene!=='world') return; return was.apply(this,arguments); })(updateWorld);
walk=(was=>function(dt,speed,blocked){ const K=KK.on, P=G.player; if(!K||K.t>=KK.lock) return was.apply(this,arguments); P.moving=false; P.running=false; P.walkT=0; P.dir=K.dir;
  /* (running, she slides into it) */
  if(K.run>0.02){ const [vx,vy]=kickVec(K.dir), s=speed*2*K.run*dt; if(!blocked(P.x+vx*s,P.y)) P.x+=vx*s; if(!blocked(P.x,P.y+vy*s)) P.y+=vy*s; K.run*=Math.exp(-dt/110); } })(walk);
enterBattle=(was=>function(pest){ const K=KK.on; if(K&&!K.hit&&(G.pests.includes(pest)||roamLists().some(k=>G[k]&&G[k].includes(pest)))) return; KK.on=null; return was.apply(this,arguments); })(enterBattle);
startBattle=(was=>function(pest){ const r=was.apply(this,arguments); if(pest&&pest.kicked&&B){ delete pest.kicked; let n=0; B.foes.forEach(f=>{ if(!f.boss){ f.hp=Math.max(1,Math.ceil(f.hp*(1-KK.down))); n++; } }); if(n) B.log=KKW.first; } return r; })(startBattle);
/* what the boot meets */
function mapKickLand(K){ const P=G.player, k=placeKait(P.y)/WORLD_ZOOM, [vx,vy]=kickVec(K.dir), R=KK.reach*k, x=P.x+vx*R, y=P.y+9+vy*R*0.8, r=KK.wide*k;
  const at=()=>{ KK.fx.push({x:P.x+vx*R*0.9,y:P.y+9-25*k+vy*R*0.55,t0:G.t,s:k,area:G.area}); };
  const p=kickPests(x,y,r+9*k)[0]; if(p){ at(); if(kickWeak(p)){ kickAway(p,vx,vy); return; } sfxAt('map_kick_hit'); p.kicked=1; enterBattle(p); return; }
  { const L=KICKABLE.map(T=>[T,T.near(x,y,r)]).filter(e=>e[1]).sort((a,z)=>Math.hypot(a[1].x-x,a[1].y-y)-Math.hypot(z[1].x-x,z[1].y-y))[0]; if(L){ at(); L[0].hit(L[1],vx,vy); return; } }
  if(!G.indoors&&G.area!=='garden'&&placePeople(curPlace()).some(o=>Math.hypot(o.x-x,(o.y-y)*1.2)<r)) return;          /* (somebody: nothing) */
  const solid=G.indoors?houseSolid:G.area==='garden'?(a,c)=>solidAt(a,c):(a,c)=>placeSolid(a,c,true); if(solid(P.x+vx*R*0.75,P.y+9+vy*R*0.55)){ at(); KK.fx[KK.fx.length-1].dull=1; sfxAt('map_kick_wall'); } }
/* a pest far below the party */
const kickWeak=p=>{ const S=PESTS[p.species]; return !!S&&!S.boss&&!S.haunts&&!S.shy&&!S.trophy&&(p.lv||S.lv)<=Math.floor(partyLevel())-KK.weak; };
function kickAway(p,vx,vy){ const S=PESTS[p.species], lv=p.lv||S.lv, W=pestStats(p.species,lv), c=p.champ?CHAMP.reward:1, xp=Math.max(1,Math.round(W.xp*c/2*(1+partyPerk('xp'))*(diff().xp||1))), coin=Math.round(W.coin*c/2*(1+partyPerk('coin')));
  G.pests=G.pests.filter(q=>q!==p); roamLists().forEach(k=>G[k]=G[k].filter(q=>q!==p)); G.lore.beat[p.species]=(G.lore.beat[p.species]||0)+1; if(p.champ){ const C=G.lore.champ||(G.lore.champ={}); C[p.species]=(C[p.species]||0)+1; }
  G.coins+=coin; everyone().forEach(id=>addXpTo(id,xp)); const D=PEST_DROPS[p.species], d=D&&(Math.random()<RARE_P*(p.champ?CHAMP_RARE:1)*(1+partyPerk('rare'))?D[1]:p.champ||Math.random()<DROP_P?D[0]:null);
  if(d){ gainDrop(d); popOut((c,x,y,box)=>drawGoodIcon(c,d,x,y,box),p.x,p.y); } say(KKW.away("The "+(p.champ?"Grumpy ":"")+S.name,xp,coin)+(d?" It left "+aOrAn(GOODS[d]?GOODS[d].name:EQUIP[d].name)+".":""));
  sfxAt('map_kick_away'); KK.fly.push({p,x:p.x,y:p.y,t0:G.t,vx:vx||(Math.random()-0.5)*0.4,vy,area:G.area,face:vx<0}); autoSave(); }
const KK_FLY=1050;
/* ---------- drawn ---------- */
kaitlynFrame=(was=>function(dir,t,moving){ const K=KK.on, coat=K&&K.look==='coat'; if(K&&(K.look==='own'||coat)){ const im=coat?nbBase('mapkickcoat'):mapKickImg(), set=coat?'mapkickcoat':'mapkick'; if(im&&(coat||typeof styleMade!=='function'||styleMade('mapkick'))){ const M=coat?MAPKICK_COAT:MAPKICK, R=M.rows[K.dir], n=R.n, h=R.hit, i=K.t<KK.hit?Math.min(h,Math.floor(K.t/KK.hit*(h+0.01))):Math.min(n-1,h+Math.floor((K.t-KK.hit)/(KK.ms-KK.hit)*(n-h)));
      return {img:herSheet(kaitImg(im,set),M.cw,M.ch),sx:i*M.cw,sy:K.dir*M.ch,cw:M.cw,ch:M.ch,foot:M.foot,flip:false,...(coat?{lv:kaitLevel('coat',DC_ROW['coat_idle_'+DC_ART.coat.map.dirs[K.dir]])}:{})}; } }
  if(K&&K.look!=='fight') return was.call(this,K.dir,WALK_CYCLE*0.25,true); return was.apply(this,arguments); })(kaitlynFrame);
drawKaitlyn=(was=>function(c,cx,footY){ const K=KK.on; if(!K||K.look!=='fight') return was.apply(this,arguments); const n=batlN('kick')||1, i=Math.min(n-1,Math.floor(K.t/KK.ms*n)); c.save(); if(K.flip){ c.translate(cx,0); c.scale(-1,1); c.translate(-cx,0); } drawBattleRow(c,'kick',i,cx,footY,1/(BATL_META.grow||1)); c.restore(); })(drawKaitlyn);
/* over everyone, with the finds that hop up (drawPopOuts, 84-feel.js; the map's own px) */
drawPopOuts=(was=>function(cam){ was.apply(this,arguments); const now=G.t;
  KK.fx=KK.fx.filter(f=>now-f.t0<230&&f.area===G.area); KK.fx.forEach(f=>{ const u=(now-f.t0)/230, x=f.x-cam.x, y=f.y-cam.y, s=(f.dull?0.6:1)*f.s*1.5; b.save(); b.translate(x,y); b.globalAlpha=1-u*u; b.lineCap='round'; for(let i=0;i<8;i++){ const a=i*Math.PI/4+0.3, r0=(4+13*u)*s, r1=r0+(i%2?5:9)*(1-u)*s; b.strokeStyle=f.dull?'rgba(230,220,200,.8)':i%2?'#fff6c8':'#ffd45a'; b.lineWidth=(f.dull?1.1:1.8)*s*(1-u*0.6); b.beginPath(); b.moveTo(Math.cos(a)*r0,Math.sin(a)*r0); b.lineTo(Math.cos(a)*r1,Math.sin(a)*r1); b.stroke(); } b.restore(); });
  /* off it goes, turning over and over, up and away, and a twinkle where it went */
  KK.fly=KK.fly.filter(f=>now-f.t0<KK_FLY+420&&f.area===G.area); KK.fly.forEach(f=>{ const e=now-f.t0, u=Math.min(1,e/KK_FLY), x=f.x+f.vx*230*u-cam.x, h=250*Math.pow(u,0.8), y=f.y+f.vy*70*u-h-cam.y, s=placeKait(f.y)*(1-0.82*u);
    if(e<KK_FLY){ b.save(); b.translate(x,y-8*s); b.rotate((f.vx<0?-1:1)*u*u*2+(f.vx<0?-1:1)*e/70*0.55); b.scale(s,s); const was=SH_DEFER; SH_DEFER=true; try{ drawPestWorld(b,f.p.species,0,8,now,f.face,f.p.ph||0,false,f.p.champ); } finally{ SH_DEFER=was; } b.restore(); }
    else { const q=(e-KK_FLY)/420, r=9*Math.sin(q*Math.PI); glowAt(x,y,r*1.6,'#fff4c0',0.8*(1-q)); b.save(); b.translate(x,y); b.rotate(q*0.8); b.fillStyle='#fffbe6'; b.globalAlpha=Math.sin(q*Math.PI); b.beginPath(); for(let i=0;i<8;i++){ const a=i*Math.PI/4, l=i%2?r*0.22:r; b.lineTo(Math.cos(a)*l,Math.sin(a)*l); } b.closePath(); b.fill(); b.restore(); } });
   })(drawPopOuts);
/* ---------- the sleeping chest ---------- */
NEEDS.song={no:"It's a chest, and it's asleep. It's snoring. ...Is it rude to kick somebody awake?",yes:"(It wakes up with a snort, and the lid flies open.)"};
withHer=(was=>id=>id==='song'?!!KK.wake:was(id))(withHer);
KICKABLE.push({near:(x,y,r)=>chestsHere().find(q=>!chestOpen(q.id)&&Math.abs(q.x-x)<r+CHEST_R.w*0.6&&Math.abs(q.y-4-y)<r+6)||null,
  hit(q){ if(q.need!=='song'){ sfxAt('map_kick_wall'); return; } sfxAt('map_kick_hit'); KK.wake=true; const n0=nearChest; try{ nearChest=()=>q; chestInteract(); } finally{ nearChest=n0; KK.wake=false; } }});
/* ---------- words and settings ---------- */
{ const S=SETTINGS.find(s=>s.id==='run'); if(S){ const a=S.about; S.about=v=>v==='toggle'?HB("Hold B a moment to switch between running and walking. A tap kicks."):a(v)+" "+KKW.hold; } RUN_MODES.toggle="Hold B to switch"; }
{ const set=(L,id,name,about,i)=>{ const A=L.find(r=>r[0]===id); if(A){ A[1]=name; A[i]=about; } };
  set(KEY_ACTS,'back',"Back · kick · run","Goes back. Out on the map a tap kicks, and held it's the running button. Esc does too, and Shift runs.",3);
  set(PAD_ACTS,1,"Back · kick · run","Goes back. Out on the map a tap kicks. Held, it runs too.",2); set(PAD_ACTS,5,"Next tab · run","The next tab. Out on the map, hold it to run.",2); }
[SM('map_kick',"Kicking on the map","The swing","A tap of the cancel button out on the map.",[['light_swing_weapon',0.55]]),
 SM('map_kick_hit',"Kicking on the map","It lands","Her boot meets a pest, a pot or the like.",[['kick_hit',0.8]]),
 SM('map_kick_wall',"Kicking on the map","A wall","Her boot meets a wall, or something that won't budge.",[['wood_step',0.7]]),
 SM('map_kick_away',"Kicking on the map","Sent flying","A pest far below the party's level goes off over the trees.",[['punch_strong',0.9],['whoosh',0.6,90],['mystical_chime',0.35,1050]])
].forEach(M=>{ SFX_MOMENTS.push(M); SFX_BY_ID[M.id]=M; });
