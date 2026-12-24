/* ================================================================
   MORE FOR THE BOSSES TO DO (Dec 21, 2026; the user's ideas), with animations made in AutoSprite from their own pictures:
   - Chumgrinder goes under (Down Under: kind 'dive', foeTurn in 12-battle.js): for the rest of that round there's only the fin
     going round, out of reach, and on its next turn it comes up under somebody (PESTS.shark.surface). Its sheet's dive, fin and breach.
   - Bigfoot's Ground Pound and Cancer's Sideways Slam have attacks of their own (atk: 'attack2').
   - A fight in the sea (seaFight: Chumgrinder's, and the jellyfish while she swims) is at the dock's end (backdrops/sea_summer),
     the pests in the water: ripples under them instead of shadows.
   ================================================================ */
{ const sh=PESTS.shark, atk=(sp,m)=>PESTS[sp].skills.forEach(s=>{ if(!s.atk) s.atk=m[s.name]||'attack'; });
  sh.skills.push({name:"Down Under",kind:'dive',w:1.6,fx:'under',atk:'dive',ms:1500,say:"Chumgrinder slips under. There's only the fin."});
  sh.surface={name:"Up From Below",kind:'hit',pow:1.7,st:'scared',p:0.5,fx:'bite',atk:'breach',ms:1500,splash:true};
  sh.circles="The fin goes round. And round.";
  atk('bigfoot',{"Ground Pound":'attack2'}); atk('cancer',{"Sideways Slam":'attack2',"Hunker Down":'attack'});
  PESTS.cancer.skills.forEach(s=>{ if(s.kind==='guard') delete s.atk; }); PESTS.bigfoot.skills.forEach(s=>{ if(s.kind==='hide'||s.kind==='heal'||s.kind==='guard'||s.kind==='charge') delete s.atk; }); }
Object.assign(ENEMY_FPS,{fin:14,dive:18,breach:18,split:14,two:13,'two attack':18,cornered:14,calm:12});
const seaFight=()=>!!(B&&B.foes&&(B.foes.some(f=>f.sp==='shark')||B.sea));
/* water thrown up round a pest going under or coming up (k: how much) */
function diveSplash(f,k){ const p=foeSpot(f), n=Math.round(26*k); sfx(k>0.8?'jump_in_water':'fish_churnin',Math.min(1,0.5+k*0.4));
  for(let i=0;i<n;i++){ const a=-Math.PI*rnd(0.12,0.88), sp=rnd(0.08,0.3)*(0.6+k*0.5); glow({x:p.x+rnd(-34,34)*p.s,y:p.y-rnd(0,8),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,g:0.0005,drag:0.03,size:rnd(2.4,5),life:rnd(500,950),col:i%3?'#dff4ff':'#7ad0e8',streak:i%2===0}); }
  for(let i=0;i<3;i++) glow({x:p.x,y:p.y,ring:true,r0:10,r1:(50+i*26)*p.s*Math.min(1.2,0.6+k*0.5),w:3,life:700+i*200,col:'#cfeeff'}); }
/* the water round a pest standing in it: rings going out, flattened */
function seaRipple(x,y,s,f){ if(f.fade>=1) return; b.save(); b.lineWidth=1.3; for(let i=0;i<3;i++){ const q=((G.t/2600)+i/3+f.slot*0.17)%1; b.globalAlpha=(1-q)*0.42*(1-(f.fade||0)); b.strokeStyle='#e8fbff'; b.beginPath(); b.ellipse(x,y-2,(22+q*52)*s,(5+q*11)*s,0,0,TAU); b.stroke(); } b.restore(); }
/* for the console, in a test mode (?alltest, ?partytest): bossTest('shark'), 'bigfoot', 'cancer', 'hoa'... starts that fight where it belongs */
function bossTest(sp='shark'){ if(typeof TEST_URL!=='undefined'&&!TEST_URL&&!/alltest|partytest|fxtest/.test(location.search)) return 'only in ?alltest or ?partytest';
  const P=PESTS[sp]; if(!P) return 'no pest called '+sp; G.indoors=false; G.area={shark:'beach',cancer:'beach',bigfoot:'forest',hoa:'garden'}[sp]||(PLACES[P.where]?P.where:'garden'); enemySheet(sp); G.scene='world'; startBattle({species:sp,lv:Math.max(P.lv||1,partyLevel()),x:0,y:0},[sp]); return P.name; }
