/* ================================================================
   WHAT A WILL DO HERE (the user, Dec 19, 2026)
   A thin gold outline round whatever A/J acts on now, as round the plots (plotHighlight, 06-overworld.js),
   in place of the blue speech bubbles there were till then: a person, a friend, a frog, a find, a door she
   can go in by, the bed, the stove... Only while she's free to move (so it goes as a talk starts), thin and
   faint. actTarget() says what it is, in the same order as A itself (interact, houseInteract,
   placeInteract): keep them in step. A target is one of:
   - {o, bubble}: a villager: no outline, but a little speech bubble over their head (drawTalkBubble, the user, Dec 19);
   - {o}: something drawn among the entities (drawEnts), known by its ent's o; it's drawn again as a flat
     shape and a ring laid round it (hlAround); x, y its place, w, h how big it may be (view px);
   - {poly}: a shape traced on the painting (HL_SHAPES, in the place's own px), drawn just behind her, or
     before her if its foot (y) is; over: after everything, as with a room's front wall;
   - {oval:[x,y,rx,ry]}: a ring on the ground or the water.
   ================================================================ */
const ARCH=[[261,570],[261,497],[264,487],[270,478],[279,471],[289,467],[300,465.5],[311,467],[321,471],[330,478],[336,487],[339.5,497],[339.5,570]];   /* (the rooms' wooden door, the same in all of them) */
const HL_SHAPES={
  town:{bar:[[424,178],[422.5,150],[425,145],[429.5,141.4],[435,141.2],[439.8,144.4],[442.6,151],[442.6,184]], cafe:[[146.7,258],[163.8,251.3],[163.8,290],[146.7,296.7]],
    fishshop:[[493.8,237.5],[513.7,240.5],[513.7,288.5],[493.8,281]], music:[[270,211],[289.3,207.5],[289.3,249.5],[270,257.5]]},
  square:{church:[[230.9,389.1],[230.9,337.5],[236.7,322.3],[243.8,314.1],[250.3,309.8],[256.6,312.9],[262.0,321.1],[264.8,335.2],[264.8,377.8]],
    clinic:[[502.0,311.7],[527.8,319.9],[527.8,380.2],[502.0,370.3]]},
  beach:{boutique:[[616.9,202.2],[631.8,194.9],[631.1,243.1],[616.9,248.5]], cabana:[[105.5,484],[137.5,471],[141,514.5],[142,532.5],[123,546.5],[112.4,538.4],[105.3,533.7]]},
  garden:{house:[[647.8,206.9],[672.8,217.2],[672.8,261.6],[647.8,250.6]]},      /* (the whole door, behind the porch's post that crosses it: the user's own outline, Dec 20) */
  mountain:{cabin:[[702.8,642.2],[714.7,643.8],[714.7,677.3],[702.8,674.9]]},
  /* (each its own door since Dec 20) */
  cafe:{out:[[267.8,481],[332.8,481],[330,572.5],[269,572.5]]}, music:{out:[[260.7,468.8],[339.3,468.8],[336.6,570],[264.3,570]]}, fishshop:{out:[[262.5,475.2],[328,475.2],[325.8,570.7],[265.7,570.7]]},
  bar:{out:[[263.4,570],[260.7,498],[262.5,489.3],[267.8,479.3],[276.6,471],[287,466.4],[300,464.9],[313,466.4],[323.4,471],[332.2,479.3],[337.5,489.3],[339.3,498],[338.7,570]]}, clinic:{out:[[269,484],[331.6,484],[329.3,572.2],[271.3,572.2]]},
  church:{out:[[254.5,570],[254.5,499],[257,488],[263,477],[272,468.5],[284,462.5],[299,458.6],[314,462.5],[327,468.5],[337,477],[344,488],[347,499],[347,570]]},
  boutique:{out:[[263.7,470],[335.7,470],[332.2,570.7],[267.8,570.7]], mirror:[[109.8,172.5],[131.5,167],[154.5,267],[134.5,279]],
    vanity:[[50.5,343.7],[58.5,337],[66,346],[69.8,362.8],[117,364],[93.5,420],[90,436],[44,434],[44,417],[50.5,404],[48,363]]},
  graveyard:{grave:[[360,366],[360,333],[365,325],[375.5,322],[385,324],[390.5,331],[390.5,360],[397,365],[412,371],[430,382],[450,392.5],[447,401],[435,405.5],[423,408.5],[406,404],[390,398],[378,390],[366,380.6],[359.4,380],[353.7,373]]},
  house:{out:[[212,532.7],[301,532.7],[297.5,649.5],[215,649.5]],
    bed:[[139,164],[150,161],[175,158],[198,161],[211,164],[213,200],[216,222],[209,268],[205,295],[123,288],[121,250],[130,205],[138,197]],
    stove:[[361,262],[363,243.5],[418.5,241],[424.5,283],[373,282.5],[372,316],[366.5,320],[358.5,282]], wardrobe:[[110,387],[186.3,387],[181.5,433],[114,431.6]],
    stand:[[180,347.3],[216,333.7],[227.5,360.8],[206.6,369.5],[207.8,408.3],[222.4,427.8],[221,429],[207,416.8],[194.7,429.8],[192.5,428],[205,410.8],[203.7,371.5],[189,376.6]]}};
const HL_FOOT={wardrobe:433,stand:428,grave:372,cabana:532,vanity:436,mirror:279};         /* (where a traced thing stands, when she can be behind it) */
const shapeT=(area,k,more)=>{ const S=HL_SHAPES[area]&&HL_SHAPES[area][k]; return S?{poly:S,y:HL_FOOT[k],...more}:null; };
const sizeT=(o,x,y,w,h)=>({o,x,y,w,h});
const personT=p=>({o:p,x:p.x,y:p.y,bubble:true});

function actTarget(){
  if(G.scene!=='world'||G.cast||G.changing||G.poolSeq) return null;
  const garden=G.area==='garden'&&!G.indoors;
  if(openingOn()) return garden&&opIs('door')&&nearDoor()?shapeT('garden','house'):null;
  if(G.indoors) return houseTarget();
  if(!garden) return placeTarget();
  if(atLadderTop()||atLadderWater()) return {oval:[LADDER.x,(LADDER.top+LADDER.water)/2+4,30,13]};
  if(G.suit) return null;
  if(nearIvy()){ const v=ivyHere(); return sizeT('ivy',v.x,v.y,120,90); }
  const fr=nearFriend(); if(fr) return sizeT('fr:'+fr.id,fr.x,fr.y,140,110);
  if(nearDizzy()){ const d=dizzyHere(); return sizeT('dizzy',d.x,d.y,110,80); }
  if(nearHoa()) return sizeT('hoa',HOA.x,HOA.y,120,130); { const i=nearHoaSign(); if(i!==null) return sizeT('hoasign'+i,HOA_SIGNS[i][0],HOA_SIGNS[i][1],40,60); }
  { const q=nearChest(); if(q) return sizeT('chest'+q.id,q.x,q.y,70,50); }
  if(nearDoor()) return shapeT('garden','house');
  const f=nearestFrog(); if(f) return sizeT(f,f.x,f.y+16,60,60);
  if(nearRing()) return {oval:[GARDEN.heartwood.x,GARDEN.heartwood.y,30,16]};
  return null;                                       /* (the plots have their own: plotTarget) */
}
function houseTarget(){
  if(nearIvy()){ const v=ivyHere(); return sizeT('ivy',v.x,v.y,130,90); }
  if(nearTinyNest()) return tinyStage()==='egg'?{oval:[TINY_NEST.x,TINY_NEST.y,20,8]}:sizeT('nest',TINY_NEST.x,TINY_NEST.y,90,90);
  const fr=nearFriend(); if(fr) return sizeT('fr:'+fr.id,fr.x,fr.y,150,120);
  if(nearDizzy()){ const d=dizzyHere(); return sizeT('dizzy',d.x,d.y,110,80); }
  return shapeT('house',nearStand()?'stand':nearKitchen()?'stove':nearWardrobe()?'wardrobe':nearBed()?'bed':'')||(nearHouseDoor()?shapeT('house','out',{over:true}):null);
}
function placeTarget(){
  if(nearGrave()) return shapeT('graveyard','grave');
  if(nearFlor()) return sizeT('florida',FLOR.x,FLOR.y,120,130);
  { const q=nearChest(); if(q) return sizeT('chest'+q.id,q.x,q.y,70,50); }      /* (53-chests.js) */
  if(atBeach()&&nearCabana(1.2)) return shapeT('beach','cabana');
  if(nearPlaceExit()) return null;
  const who=nearPerson(), fr=nearFriend();
  if(fr) return sizeT('fr:'+fr.id,fr.x,fr.y,140,110);
  if(who&&who.waiting) return personT(who);
  const dr=nearTownDoor(); if(dr) return !doorOpen(dr)?null:curPlace().room?shapeT(G.area,'out',{over:true}):shapeT(G.area,dr.to);   /* (a closed one: A says when it opens) */
  if(nearTinyEgg()) return sizeT('egg',TINY_EGG.x,TINY_EGG.y,50,50);
  if(nearDress()) return shapeT('boutique','mirror');
  if(nearVanity()) return shapeT('boutique','vanity');
  if(nearBoard()) return sizeT('board',BOARD.x,BOARD.y,90,110);
  if(nearBooth()) return sizeT('booth',FEST_BOOTH.x,FEST_BOOTH.y,160,160);
  if(nearShopStand()) return sizeT('shopstand',SHOP_STAND.x,SHOP_STAND.y,80,140);
  if(who) return personT(who);
  if(nearCabin()) return shapeT('mountain','cabin');
  if(nearStall()) return null;
  if(nearSummit()) return sizeT('summit',SUMMIT.x,SUMMIT.y,50,60);
  const g=nearGather(); if(g>=0){ const s=gatherSpots()[g]; return sizeT('g'+g,s[0],s[1],50,50); }
  if(nearPond()&&G.rod){ const p=curPlace().pond; return {oval:[p.x,p.y,Math.min(34,p.rx),Math.min(15,p.ry)]}; }
  return null;
}

/* ---------- drawing it ----------
   hlSet before a scene's entities, with how its px become the view's (at(x,y), k: view px a place px); it gives an entity for a
   traced shape, to go among them; drawEnts calls hlEnt after each entity; hlOver last, for a shape over the front layer */
let HLT=null, hlDrawing=false;      /* (hlDrawing: drawing just its shape: no shadow, notes or marks with it) */
const hlPulse=()=>0.7+0.3*Math.sin(G.t/260), HL_TALK=0.55;       /* (a little clearer than a plot's, as there's only ever one) */
function hlSet(at,k,herY){
  const t=actTarget(); HLT=t?{...t,at,k}:null;
  return HLT&&!HLT.o&&!HLT.over?[{y:Math.max(herY-0.02,HLT.y||0),f:hlShape}]:[]; }
function hlShape(){
  const t=HLT; if(!t) return; b.save(); b.lineJoin='round'; b.beginPath();
  if(t.oval){ const [x,y]=t.at(t.oval[0],t.oval[1]); b.ellipse(x,y,t.oval[2]*t.k,t.oval[3]*t.k,0,0,TAU); }
  else { t.poly.forEach(([x,y],i)=>{ const p=t.at(x,y); i?b.lineTo(p[0],p[1]):b.moveTo(p[0],p[1]); }); b.closePath(); }
  const px=1/Math.hypot(b.getTransform().a,b.getTransform().b)*SC, a=hlPulse()*0.72; b.strokeStyle=HL_COL;
  b.globalCompositeOperation='lighter'; b.globalAlpha=a*0.22; b.lineWidth=5*px; b.stroke();
  b.globalCompositeOperation='source-over'; b.globalAlpha=a; b.lineWidth=1.5*px; b.stroke(); b.restore(); }
function hlOver(){ if(HLT&&HLT.over) hlShape(); }
/* an entity just drawn: if it's the one, the ring round it (drawn again into a canvas of its own, b lent to it meanwhile) */
function hlEnt(e){
  const t=HLT; if(!t||!t.o||t.bubble||e.o===undefined||!(e.o===t.o||e.o&&t.o.name&&e.o.name===t.o.name)) return;
  const [x,y]=t.at(t.x,t.y), s=t.k;
  hlAround(c=>{ const was=b; b=c; hlDrawing=true; try{ e.f(); } finally { b=was; hlDrawing=false; } },x-t.w/2*Math.max(1,s*0.7),y-t.h*Math.max(1,s*0.7),x+t.w/2*Math.max(1,s*0.7),y+26,hlPulse()*HL_TALK); }
/* a villager she can talk to: a small white speech bubble pops up over their head (x, y: just over it; s: their size there), three dots
   in it, or a "!" when they've something new to say (personMarked) */
const BUBBLE={who:null,t0:0}, BUBBLE_IN=160;
const bubbleOver=p=>!!(HLT&&HLT.bubble&&(HLT.o===p||HLT.o.name===p.name));
function drawTalkBubble(c,p,x,y,s){
  const now=performance.now(); if(BUBBLE.who!==p.name||now-BUBBLE.seen>250){ BUBBLE.who=p.name; BUBBLE.t0=now; } BUBBLE.seen=now;
  const q=clamp((now-BUBBLE.t0)/BUBBLE_IN,0,1), k=s*(q<1?q*(1.25-0.25*q)+0.02:1), by=y+Math.sin(G.t/420)*0.9*s;
  c.save(); c.translate(x,by); c.scale(k,k); c.globalAlpha=Math.min(1,q*1.5); c.lineJoin='round';
  c.beginPath(); c.roundRect(-9.5,-15.5,19,12,5.6); c.moveTo(-3.2,-4); c.lineTo(0,0.6); c.lineTo(3.2,-4); c.closePath();
  c.strokeStyle='rgba(38,30,52,.85)'; c.lineWidth=1.9; c.stroke(); c.fillStyle='#fffdf6'; c.fill();
  c.beginPath(); c.rect(-3,-5.4,6,1.8); c.fill();                          /* (no line where its tail joins it) */
  if(personMarked(p)){ c.fillStyle='#d8902a'; c.beginPath(); c.roundRect(-1.1,-13.4,2.2,5,1); c.fill(); c.beginPath(); c.arc(0,-6.6,1.2,0,TAU); c.fill(); }
  else for(let i=-1;i<=1;i++){ const up=Math.max(0,Math.sin(G.t/240-i*0.9))*0.9; c.fillStyle='#4a4468'; c.beginPath(); c.arc(i*4.5,-9.4-up,1.35,0,TAU); c.fill(); }
  c.restore(); }
