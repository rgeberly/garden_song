/* ================================================================
   WHAT SHE'S FACING (Dec 29, 2026; the user: "it's hard to get in the door behind tituba... and sometimes hard to talk to villagers
   when they are standing by each other... make it so something is only highlighted yellow if you're facing it")
   A used to take the first thing on a fixed list that was near enough, whichever way she looked. Now:
   - everything near enough is looked at together (NEARS: the friends, the villagers, doors, the furniture at home, chests, finds...),
     what she isn't facing is left out, and of the rest the one she faces most squarely and is nearest to is the one (nearPick).
     Each near...() then answers only for that one, so A (interact, houseInteract, placeInteract) and the gold outline (actTarget)
     agree by themselves, whatever order they ask in;
   - anything else with an outline (the dungeons' things, brambles, the mailbox...) must be faced too (faces, by its outline or place).
   How far from straight ahead still counts: FACE_TOL degrees. Not while the opening runs, nor while the animals are out without her.
   A new thing that can stand close to others: a line in NEARS (its near...() declared with let or function).
   At home, going to bed is by her diary on the bedside table (DIARY; nearDiary), as the bed has Tituba and the doll on it.
   ================================================================ */
const FACE_TOL=78, FACE_FLAT=1.3, FACE_DIRS=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]];
const faceFeet=()=>[G.player.x,G.player.y+(G.indoors?0:9)];
/* how far a point is, and how many degrees off the way she faces: [distance, angle] */
function faceTo(x,y){ const [px,py]=faceFeet(), dx=x-px, dy=(y-py)*FACE_FLAT, d=Math.hypot(dx,dy), F=FACE_DIRS[(G.player.dir||0)%8], n=Math.hypot(F[0],F[1]); return [d,d<1?0:Math.acos(clamp((dx*F[0]+dy*F[1])/(d*n),-1,1))*180/Math.PI]; }
const faceOff=()=>openingOn()||withoutKait();
/* a door: the foot of its outline (its middle, if she's inside and it's below her); without one, just ahead of where she stands */
function doorPoint(area,name){ const S=HL_SHAPES[area]&&HL_SHAPES[area][name]; if(!S) return [faceFeet()[0],faceFeet()[1]-14]; const X=S.map(p=>p[0]), Y=S.map(p=>p[1]), x0=Math.min(...X), x1=Math.max(...X), y0=Math.min(...Y), y1=Math.max(...Y), py=faceFeet()[1]; return [(x0+x1)/2,py<y0+8?(y0+y1)/2:y1-(y1-y0)*0.3]; }
/* a room's way out is at the foot of the picture: always below her, however close she's come, so she's facing it unless she's turned her back on it */
function wayOutPoint(area){ if(!HL_SHAPES[area]||!HL_SHAPES[area].out) return doorPoint(area,'out'); const [x,y]=doorPoint(area,'out'), [px,py]=faceFeet(); return [x+(px-x)*0.6,Math.max(y,py+12)]; }
/* ---------- her diary: to bed ---------- */
const DIARY={x:241,y:216,stand:[238,246],rx:24,ry:17};
let nearDiary=()=>G.indoors&&G.area==='garden'&&Math.hypot((G.player.x-DIARY.stand[0])/DIARY.rx,(G.player.y-DIARY.stand[1])/DIARY.ry)<1;
/* ---------- everything that can be near something else ----------
   [its name, is it near enough (the check as it was), where it is, degrees off straight ahead allowed] */
const faceFriends=()=>{ const where=hereNow(), P=G.player; if(typeof xmDay==='function'&&xmDay()){ const f=nearRaw.nearFriend(); return f?[f]:[]; }
  return friendsHere(where).filter(fr=>(fr.mood!=='sleep'||where==='house')&&fr.anim!=='walk'&&(where==='house'?Math.hypot(P.x-fr.x,P.y-fr.y)<64:Math.hypot(P.x-fr.x,P.y+10-fr.y)<(fr.id==='tex'?40:30))); };
const facePeople=()=>placePeople(curPlace()).filter(p=>Math.hypot(G.player.x-p.x,G.player.y-p.y)<(p.reach||30));
const nearRaw={};
const NEARS=[
  ['nearIvy',()=>nearRaw.nearIvy(),()=>{ const v=ivyHere(); return [v.x,v.y]; }],
  ['nearTinyNest',()=>nearRaw.nearTinyNest(),()=>[TINY_NEST.x,TINY_NEST.y]],
  ['nearFriend',faceFriends,f=>[f.x,f.y],88],
  ['nearDizzy',()=>nearRaw.nearDizzy(),()=>{ const d=dizzyHere(); return [d.x,d.y]; },100],
  ['nearStand',()=>G.indoors&&nearRaw.nearStand(),()=>[HOUSE_STAND.x,HOUSE_STAND.y],100],
  ['nearKitchen',()=>nearRaw.nearKitchen(),()=>shapeMid('house','stove'),100],
  ['nearWardrobe',()=>nearRaw.nearWardrobe(),()=>behindHutch()?faceFeet():[WARDROBE.x-16,WARDROBE.y],100],
  ['nearHutchDoll',()=>nearRaw.nearHutchDoll(),()=>[HUTCH_DOLL.x+14,HUTCH_DOLL.y+16],50],
  ['nearDiary',()=>nearRaw.nearDiary(),()=>[DIARY.x,DIARY.y],62],
  ['nearHouseDoor',()=>G.indoors&&nearRaw.nearHouseDoor(),()=>wayOutPoint('house'),100],
  ['nearDoor',()=>G.area==='garden'&&!G.indoors&&nearRaw.nearDoor(),()=>doorPoint('garden','house'),100],
  ['nearestFrog',()=>G.area==='garden'&&!G.indoors&&FROGS.filter(fr=>(!fr.st||fr.st==='home')&&Math.hypot(fr.x-G.player.x,fr.y-G.player.y)<32),f=>[f.x,f.y+9]],
  ['nearChest',()=>chestFacing(),q=>[q.x,q.y],100],
  ['nearPerson',()=>G.area!=='garden'&&facePeople(),p=>[p.x,p.y+9],85],
  ['nearTownDoor',()=>G.area!=='garden'&&nearRaw.nearTownDoor(),d=>curPlace().room?wayOutPoint(G.area):doorPoint(G.area,d.to),100],
  ['nearGrave',()=>nearRaw.nearGrave(),()=>[GRAVE.x,GRAVE.y+9],100],
  ['nearFlor',()=>nearRaw.nearFlor(),()=>[FLOR.x,FLOR.y],88],
  ['nearTinyEgg',()=>nearRaw.nearTinyEgg(),()=>[TINY_EGG.x,TINY_EGG.y],100],
  ['nearBoard',()=>nearRaw.nearBoard(),()=>[clamp(G.player.x,BOARD.x-18,BOARD.x+18),BOARD.y]],
  ['nearBooth',()=>festHere()&&nearRaw.nearBooth(),()=>[clamp(G.player.x,FEST_BOOTH.x-30,FEST_BOOTH.x+30),FEST_BOOTH.y-6],88],
  ['nearShopStand',()=>nearRaw.nearShopStand(),()=>[SHOP_STAND.x,SHOP_STAND.y],100],
  ['nearDress',()=>nearRaw.nearDress(),()=>shapeMid('boutique','mirror'),88],
  ['nearVanity',()=>nearRaw.nearVanity(),()=>shapeMid('boutique','vanity'),88],
  ['nearFishWall',()=>nearRaw.nearFishWall(),()=>shapeMid('fishshop','records'),88],
  ['nearCabin',()=>nearRaw.nearCabin(),()=>doorPoint('mountain','cabin'),88],
  ['nearSummit',()=>nearRaw.nearSummit(),()=>[SUMMIT.x,SUMMIT.y],110],
  ['nearGather',()=>{ if(G.area==='garden') return false; const S=gatherSpots(), P=G.player, L=[]; const g=nearRaw.nearGather(); return g>=0?[{g,x:S[g][0],y:S[g][1]}]:false; },q=>[q.x,q.y],110],
  ['nearPond',()=>G.area!=='garden'&&nearRaw.nearPond(),()=>{ const [ox,oy,rx,ry]=pondOval(curPlace().pond), [px,py]=faceFeet(); return [clamp(px,ox-rx*0.7,ox+rx*0.7),clamp(py,oy-ry*0.7,oy+ry*0.7)]; },100]];
const chestFacing=()=>openingOn()||endingOn()?null:chestsHere().filter(q=>!chestOpen(q.id)&&Math.hypot(G.player.x-q.x,G.player.y+9-q.y)<42);
const shapeMid=(a,n)=>{ const S=HL_SHAPES[a]&&HL_SHAPES[a][n]; if(!S) return faceFeet(); return [S.reduce((t,p)=>t+p[0],0)/S.length,Math.max(...S.map(p=>p[1]))*0.6+S.reduce((t,p)=>t+p[1],0)/S.length*0.4]; };
/* the one she'd act on: {k: its check's name, v: what that gives}, worked out once for where she is and the way she looks */
const NEAR={busy:false,key:'',pick:null};
function nearPick(){ const P=G.player, key=[G.area,G.indoors,P.x,P.y,P.dir,Math.floor(G.t),G.scene].join('|'); if(key===NEAR.key) return NEAR.pick; if(NEAR.busy) return null;
  NEAR.busy=true; let best=null, bs=1e9; try{ for(const [k,near,at,tol] of NEARS){ const r=near(); if(!r) continue; for(const v of Array.isArray(r)?r:[r]){ const [x,y]=at(v), [d,a]=faceTo(x,y); if(a>(tol||FACE_TOL)&&d>9) continue; const s=(d+6)*(1+(Math.min(a,120)/55)**2); if(s<bs){ bs=s; best={k,v}; } } } } finally { NEAR.busy=false; }
  NEAR.key=key; NEAR.pick=best; return best; }
/* each check now: as it was while they're being gone through, else only for the one picked (f: a wider reach, asked for elsewhere: as it was) */
const nearOnly=(k,was,none)=>{ nearRaw[k]=was; return function(f){ if(NEAR.busy||faceOff()||f!==undefined&&f!==1) return was.apply(this,arguments); const p=nearPick(); return p&&p.k===k?p.v===true?true:k==='nearGather'?p.v.g:p.v:none; }; };
nearIvy=nearOnly('nearIvy',nearIvy,false); nearTinyNest=nearOnly('nearTinyNest',nearTinyNest,false); nearFriend=nearOnly('nearFriend',nearFriend,undefined); nearDizzy=nearOnly('nearDizzy',nearDizzy,false);
nearStand=nearOnly('nearStand',nearStand,false); nearKitchen=nearOnly('nearKitchen',nearKitchen,false); nearWardrobe=nearOnly('nearWardrobe',nearWardrobe,false); nearHutchDoll=nearOnly('nearHutchDoll',nearHutchDoll,false);
nearDiary=nearOnly('nearDiary',nearDiary,false); nearHouseDoor=nearOnly('nearHouseDoor',nearHouseDoor,false); nearDoor=nearOnly('nearDoor',nearDoor,false); nearestFrog=nearOnly('nearestFrog',nearestFrog,undefined);
nearChest=nearOnly('nearChest',nearChest,null); nearPerson=nearOnly('nearPerson',nearPerson,null); nearTownDoor=nearOnly('nearTownDoor',nearTownDoor,null); nearGrave=nearOnly('nearGrave',nearGrave,false); nearFlor=nearOnly('nearFlor',nearFlor,false);
nearTinyEgg=nearOnly('nearTinyEgg',nearTinyEgg,false); nearBoard=nearOnly('nearBoard',nearBoard,false); nearBooth=nearOnly('nearBooth',nearBooth,false); nearShopStand=nearOnly('nearShopStand',nearShopStand,false);
nearDress=nearOnly('nearDress',nearDress,false); nearVanity=nearOnly('nearVanity',nearVanity,false); nearFishWall=nearOnly('nearFishWall',nearFishWall,false); nearCabin=nearOnly('nearCabin',nearCabin,false);
nearSummit=nearOnly('nearSummit',nearSummit,false); nearGather=nearOnly('nearGather',nearGather,-1); nearPond=nearOnly('nearPond',nearPond,false);
/* ---------- to bed by the diary ---------- */
houseTarget=(was=>function(){ return nearDiary()?shapeT('house','diary'):was(); })(houseTarget);
houseInteract=(was=>function(){ if(nearDiary()){ askSleep(); return; } was(); })(houseInteract);
/* ---------- anything else with an outline: she must be facing some of it ---------- */
function faces(t){ if(!t||t.bubble||G.indoors&&nearHouseDoor()||!G.indoors&&curPlace()&&curPlace().room&&nearTownDoor()) return true;      /* (a room's door has been judged already: wayOutPoint) */
  let L=[]; const box=(x0,y0,x1,y1)=>{ for(let i=0;i<=2;i++) for(let j=0;j<=2;j++) L.push([x0+(x1-x0)*i/2,y0+(y1-y0)*j/2]); };
  if(t.poly){ L=t.poly.slice(); const n=L.length; L.push([L.reduce((a,p)=>a+p[0],0)/n,L.reduce((a,p)=>a+p[1],0)/n]); }
  else if(t.oval){ const [x,y,rx,ry]=t.oval, [px,py]=faceFeet(); if(Math.hypot((px-x)/(rx+6),(py-y)/(ry+6))<1) return true; L=[[x,y],[x-rx,y],[x+rx,y],[x,y-ry],[x,y+ry]]; }
  else if(t.box) box(...t.box); else if(t.x!==undefined) box(t.x-(t.w||20)*0.3,t.y-(t.h||20)*0.3,t.x+(t.w||20)*0.3,t.y); else return true;
  return L.some(([x,y])=>{ const [d,a]=faceTo(x,y); return d<9||a<=88; }); }
{ const t0=actTarget, i0=interact;
  actTarget=function(){ const t=t0.apply(this,arguments); return t&&!faceOff()&&!faces(t)?null:t; };
  interact=function(){ if(G.scene==='world'&&!G.cast&&!faceOff()){ const t=t0(); if(t&&!faces(t)) return; } return i0.apply(this,arguments); }; }
