/* ================================================================
   THE KITCHEN, AND COOKING BY HAND (Dec 20, 2026; the plan: drafts/new-features-draft.md, section 5; redone Dec 21 from the user's notes)
   Scene 'cooking' is both: the kitchen's own menu (KIT) and the game at the stove (CKG).

   The menu (askCook, drawKitchen, kitLay): the dishes as a shelf of pictures (dim: something's missing), and a card for the one picked:
   its picture, what it does, her best stars, how many are in her bag, and each thing it takes with how many she has (kitNeeds). Two ways to
   make it (kitDo): "Let's get cookin'" (by hand) or "Set it and forget it" (as it always was: one star, or three for CHEF_MIN more minutes
   once she's made it that well by hand). Tall: the shelf over the card; wide: side by side.

   By hand: three short steps (COOK_STEPS), each after a count of three (CK_LEAD, CK_BEAT: nothing starts by surprise):
     chop    the knife crosses the board: chop as it's over each mark
     flip    a needle swings: flip while it's in the gold, three times, each a little quicker
     stir    stir round and round, slowly: how fast is the needle, and the gold band drifts (STIR_TPS turns a second is the bar's end)
     season  each shake is a dash of salt (SEASON_DASH): stop at the line, and hold still (SEASON_IDLE) to finish
     mash    press again and again: each push fills the bowl's bar and it sinks by itself, so find the pace that keeps it in the gold
     bake    no bar at all: watch it through the oven's glass and take it out when it's golden; no two bakes take as long
   What each is played with (STEP_INFO's words follow what's in her hands: ckHint):
             touch                       keys                        controller                          a phone's motion (MOT)
     chop    tap                         J / space / W / up          right stick flicked up (or cross)   -
     flip    tap                         J / space / W / up          right stick flicked up (or cross)   pop the phone upward
     stir    a finger round in circles   hold J faster, let go       a stick wound round slowly          -
     season  tap, or rub up and down     J / up / down, each a dash  right stick shaken up and down      shake the phone
     mash    tap                         J / space                   cross (or right stick down)         -
     bake    tap                         J / space                   cross                               -
   Motion: DeviceMotionEvent, asked for (an iPhone must be asked from a tap: motionAsk, at the tap that starts a dish; the count waits
   for the answer) and dropped quietly where there's none or it's refused. Browsers give no controller motion: there it's the stick.
   What's chopped and mashed is what the dish is really made of (ckIngs).
   Each step scores 0-100 and says what went wrong, if anything (C.F: 'over', 'under'); their average makes the stars (STARS_AT). One star
   is the dish as it was; two restores a quarter more, three half as much again, and as a gift it's loved by anyone who'd have liked it.
   It's never worse than the quick way. The better dishes are goods of their own (GOODS, <id>_2 and <id>_3: base, stars).
   The judging (ckVerdict): a verdict in the baking tent's words, fitted to the dish and to the step that went worst (FLAWS, FLAWS_OF: a
   salad is never underbaked), and somebody who's with her tries the first bite (TASTE: three lines for each of one, two, three stars);
   about half the time it's the friend who gives the verdict, in their own way (TASTE_SAYS, {v} the verdict).
   ================================================================ */
/* six more dishes (the user, Dec 21: every crop in one, and the better ones take what's foraged or dropped): added here to 30-home.js's GOODS and RECIPES */
Object.assign(GOODS,{
  squashcasserole:{name:"Squash Casserole",    value:0, kind:'food', cooked:true, col:'#f0c84a', use:{hpAll:45,mpAll:10}, flavor:"Yellow squash under a golden crust. Somebody's church supper favorite."},
  crabboil:       {name:"Crab Boil",           value:0, kind:'food', cooked:true, col:'#e8703a', use:{hpAll:60,mpAll:25}, flavor:"Tipped out on the table, with everyone reaching in."},
  muscadinejelly: {name:"Muscadine Jelly",     value:0, kind:'food', cooked:true, col:'#5a2a7a', use:{mpAll:50,hpAll:10}, flavor:"Dark, sweet and a little wild, like the vine it came off."},
  sunbread:       {name:"Sunflower Seed Bread",value:0, kind:'food', cooked:true, col:'#c8924a', use:{hpAll:35,coffee:180000}, flavor:"A warm, nutty loaf that puts a spring in your step."},
  cobbler:        {name:"Blackberry Cobbler",  value:0, kind:'food', cooked:true, col:'#5a2a6a', use:{hpAll:45,mpAll:45}, flavor:"Bubbling purple under a biscuit top. Worth every thorn."},
  honeycake:      {name:"Royal Honey Cake",    value:0, kind:'food', cooked:true, col:'#f0b040', use:{revive:70,hpAll:30,mpAll:30}, flavor:"Three golden layers, and a queen's ransom of honey."},
  /* (Dec 29, the user: something to do with the newer finds) */
  pecanpie:       {name:"Pecan Pie",           value:0, kind:'food', cooked:true, col:'#9a5a24', use:{hpAll:55,mpAll:25}, flavor:"However you say it, there's never a second slice left."},
  fernskillet:    {name:"Fiddlehead Skillet",  value:0, kind:'food', cooked:true, col:'#5a9a3a', use:{hpAll:40,mpAll:30}, flavor:"Ramps, ferns and two eggs. Two weeks a year. You can smell it from the road."},
  seaweedsalad:   {name:"Seaweed Salad",       value:0, kind:'food', cooked:true, col:'#2a7a4a', use:{mpAll:40,hpAll:20}, flavor:"Cold, green and slippery. It squeaks a little."}});
RECIPES.push({id:'squashcasserole',needs:[['squash',2],['tomato',1]]},{id:'crabboil',needs:[['crab',1],['lemongrass',1],['tomato',1]]},{id:'muscadinejelly',needs:[['muscadine',2],['honeycomb',1]]},
  {id:'sunbread',needs:[['sunflower',2],['hazelnut',1]]},{id:'cobbler',needs:[['blackberry',2],['honeycomb',1]]},{id:'honeycake',needs:[['royaljelly',1],['honeycomb',1],['hazelnut',1]]},
  {id:'fernskillet',needs:[['ramps',1],['fiddlehead',1]]},{id:'seaweedsalad',needs:[['seaweed',2],['radish',1]]},{id:'pecanpie',needs:[['pecans',2],['honeycomb',1]]});
/* (Phil and fish: a crab boil's the worst of it, 32-social.js) */
if(typeof FISH_DISHES!=='undefined'){ FISH_DISHES.push('crabboil'); DISLIKES.Phil.push('crabboil'); HATE_MOST.Phil.keys.push('crabboil'); }
const COOK_STEPS={squashcasserole:['chop','stir','bake'],crabboil:['chop','stir','season'],muscadinejelly:['mash','stir','season'],sunbread:['chop','mash','bake'],cobbler:['mash','stir','bake'],honeycake:['mash','stir','bake'],
  pecanpie:['chop','mash','bake'],fernskillet:['chop','flip','season'],seaweedsalad:['chop','stir','season'],
  gardensalad:['chop','stir','season'],berryjam:['mash','stir','season'],pumpkinsoup:['chop','stir','season'],grilledfish:['chop','flip','season'],risotto:['chop','stir','season'],
  sorbet:['mash','stir','season'],avotoast:['mash','flip','season'],greensstew:['chop','stir','season'],satsumatart:['chop','mash','bake']};
const COOK_COLD=['gardensalad','sorbet','seaweedsalad'];      /* (no fire under these) */
const COOK_SWEET=['berryjam','sorbet','muscadinejelly'];        /* (their shaker is sugar) */
const COOK_BAKED=['satsumatart','avotoast','squashcasserole','sunbread','cobbler','honeycake','pecanpie'];
/* a hint's words for what's in her hands: a finger, the keys, a controller, or a phone that feels being moved */
const ckHint=(touch,key,pad,motion)=>padOn()?pad:IS_TOUCH?(motion&&MOT.live?motion:touch):keyWords(key);
const ckDust=()=>COOK_SWEET.includes(CKG.R.id)?"sugar":"salt";
const STEP_INFO={
  chop:[()=>"Chop on the beat",()=>ckHint("Tap as the knife crosses each mark.","Press J as the knife crosses each mark.","Flick "+PADCH.rs+" up as the knife crosses each mark.")],
  flip:[()=>"Flip it in the gold",()=>ckHint("Tap when the needle's in the gold. Three times.","Press J when the needle's in the gold. Three times.","Flick "+PADCH.rs+" up when the needle's in the gold. Three times.","Pop your phone upward when the needle's in the gold. Three times.")],
  stir:[()=>"Stir, slow and steady",()=>ckHint("Stir with your finger, round and round. Keep the needle in the gold.","Hold J to stir faster, let go to slow down. Keep the needle in the gold.","Wind "+PADCH.rs+" round, slowly. Keep the needle in the gold.")],
  season:[()=>COOK_SWEET.includes(CKG.R.id)?"Sweeten to the line":"Season to the line",()=>ckHint("Tap for each dash of "+ckDust()+". Stop at the line.","Tap J for each dash of "+ckDust()+". Stop at the line.","Shake "+PADCH.rs+" up and down. Stop at the line.","Shake your phone like a shaker. Stop at the line.")],
  mash:[()=>"Mash it up",()=>ckHint("Keep tapping. Not too soft, not too wild.","Keep pressing J. Not too soft, not too wild.","Keep pressing "+PADCH.cross+". Not too soft, not too wild.")],
  bake:[()=>"Watch the oven",()=>ckHint("Tap to take it out when it's golden.","Press J to take it out when it's golden.","Press "+PADCH.cross+" to take it out when it's golden.")]};

/* ---------- the judging ---------- */
/* the friend beside her has the first bite: by how many stars it got (one, two, three), any of each */
const TASTE={
  ivy:[["Sss. (She pushes it away with her nose.)","Sss... (She looks at it. She looks at you. She leaves.)"],["Sssss. (She has a second bite.)","Sss. (A slow, thoughtful nod.)"],["Yesssss! (She's in the bowl.)","Sssss! (She coils round the plate. Hers.)"]],
  tiny:[["...peep. (He's being brave about it.)","Peep? (He checks it isn't a rock.)"],["Tweet! (He sings about it, a bit.)","Tweet tweet. (A neat little bow.)"],["TWEET TWEET TWEET! (It's gone. He wants more.)","TWEEEET! (A whole aria. About this.)"]],
  tituba:[["(She tries to bury it.)","(She knocks it off the table, slowly, looking right at you.)"],["Hmph. (She eats all of it, looking the other way.)","(One ear turns your way. That's praise.)"],["...Mrrp. (She licks the plate. You didn't see that.)","Mrrrow. (She shakes your hand. With her tail. Once.)"]],
  tex:[["Well now. I've had worse. I'm two hundred.","Bless your heart. It's lost some definition, sugar."],["That's a good honest plate of food.","Good flavors. I'd eat that again, and I'm picky for a turtle."],["Mmm-mm. Now that tastes like your grandma's kitchen.","Now that deserves a handshake. Come here. ...Mind the claws."]],
  dizzy:[["(She eats it. She'd eat anything.)","(She eats it, and then looks worried about it.)"],["Woof! (Tail going like a drum.)","Woof. (A very professional sniff, first.)"],["(She closes her eyes, and chews very slowly.)","(She puts her paw in your hand. That deserves a handshake.)"]],
  dracula:[["I have been stabbed more gently.","It has lost some definition. As have I, in sunlight."],["It is... acceptable. More.","Good flavors. I am told. I taste mostly iron."],["Four hundred years. FOUR HUNDRED. Where has this been?","A little triumph. No. A large one. I shall write to Transylvania."]],
  kaitlyn:[["Well. It's food.","...I'll eat it over the sink."],["Mm! Not bad, me.","Mm. I'd serve that to company."],["Oh. Oh, that's GOOD.","Mmm! Grandma would've asked for seconds."]]};
/* the friend gives the verdict instead ({v}: the verdict's own words) */
const TASTE_SAYS={
  ivy:["Sss. (She means: {v})","Sssss. (Roughly: {v})","Yesssss! (That's snake for: {v})"],
  tiny:["...peep. (That's bird for: {v})","Tweet! (He means: {v})","TWEET TWEET! (Loudly: {v})"],
  tituba:["(She tries to bury it. The look says: {v})","Hmph. (From her, that's: {v})","...Mrrp. (You heard it. That was: {v})"],
  tex:["\"{v}\" Well now. I've had worse. I'm two hundred.","\"{v}\" That's what I'd say. A good honest plate.","\"{v}\" Mmm-mm. Your grandma'd say the same."],
  dizzy:["(She eats it anyway. Her eyes say: {v})","Woof! (Tail going. That's: {v})","(She puts a paw in your hand. {v})"],
  dracula:["\"{v}\" I have been stabbed more gently.","\"{v}\" It is... acceptable. More.","\"{v}\" Four hundred years I have waited to say this."],
  kaitlyn:["\"{v}\" ...Well. It's food.","\"{v}\" Not bad, me.","\"{v}\" ...I said that out loud, didn't I."]};
const VERDICT_TOP=["I think that's a little triumph.","That deserves a handshake.","Cracking flavors.","That is a thing of beauty.","Sheer perfection."];
const VERDICT_MID=["Good flavors.","A good effort.","Not bad at all.","It's neat. It needs finesse.","I'd eat that again."];
/* what went wrong, by the step that went worst (and how: too much or too little), then by dish where that wouldn't fit it */
const FLAWS={chop:["It's lost some definition.","A bit rough and ready.","Clumsy knife work."],mash:["Lumpy.","It's been overworked.","It's lost some definition."],
  flip:["Burnt on one side.","Raw in the middle.","It's caught."],stir:["It's caught on the bottom.","It's split."],
  season_over:["Over-seasoned.","Heavy-handed with the salt."],season_under:["Under-seasoned.","It needs seasoning.","A bit bland."],
  bake_under:["Underbaked.","Soggy bottom.","Underproved.","Raw in the middle."],bake_over:["Overbaked.","It's caught.","Dry as a bone."]};
const FLAWS_OF={
  gardensalad:{stir:["Bruised leaves.","It's been overworked.","It's lost some definition."],season_over:["Overdressed."],season_under:["It needs a dressing.","A bit bland."]},
  berryjam:{stir:["It hasn't set.","It's caught on the bottom."],season_over:["Sickly sweet."],season_under:["A bit sharp."],mash:["Lumpy.","It's lost some definition."]},
  pumpkinsoup:{stir:["It's split.","It's caught on the bottom.","A bit thin."]},
  grilledfish:{flip:["Overdone on one side.","Raw in the middle.","It's stuck to the pan."]},
  risotto:{stir:["Stodgy.","Claggy.","It's caught on the bottom."]},
  sorbet:{stir:["It's melted.","Icy.","It's lost some definition."],season_over:["Sickly sweet."],season_under:["It needs something."],mash:["Lumpy.","Icy."]},
  avotoast:{flip:["Soggy bottom.","Burnt edges.","A bit pale."],mash:["Lumpy.","It's lost some definition."]},
  greensstew:{stir:["It's caught on the bottom.","Stewed to nothing."]},
  satsumatart:{mash:["The filling hasn't set.","Lumpy."]},
  squashcasserole:{stir:["A bit watery.","It's split."]},
  crabboil:{stir:["Boiled to nothing.","Rubbery."]},
  muscadinejelly:{stir:["It hasn't set.","It's caught on the bottom."],season_over:["Sickly sweet."],season_under:["A bit sharp."],mash:["Lumpy.","Full of skins."]},
  sunbread:{mash:["Underproved.","Overworked dough.","Dense as a brick."],bake_under:["Underbaked.","Underproved.","Raw in the middle."]},
  cobbler:{mash:["It's lost some definition."],stir:["The filling's too runny.","It's caught on the bottom."]},
  honeycake:{mash:["Lumpy batter."],stir:["Overmixed.","It's split."],bake_under:["Underbaked.","It's sunk in the middle.","Raw in the middle."]},
  pecanpie:{mash:["The filling hasn't set.","It's weeping."],chop:["The nuts are all sizes."],bake_under:["Soggy bottom.","The filling hasn't set."]},
  fernskillet:{flip:["Burnt edges.","Rubbery eggs."],chop:["The ferns are all sizes."]},
  seaweedsalad:{stir:["It's been overworked.","It's lost some definition."],season_over:["As salty as the sea it came out of."],season_under:["It tastes of low tide."]}};
const ckAny=L=>L[Math.floor(Math.random()*L.length)];
function ckFlaw(C){ let w=0; C.S.forEach((v,i)=>{ if(v<C.S[w]) w=i; }); const s=C.steps[w], k=C.F[w]?s+'_'+C.F[w]:s, own=FLAWS_OF[C.R.id]||{}; return ckAny(own[k]||own[s]||FLAWS[k]||FLAWS[s]||["It's lost some definition."]); }
/* {v: the verdict, note: a smaller word under it} */
function ckVerdict(C,n){
  if(n===3) return {v:n>C.was||COOK_BAKED.includes(C.R.id)&&Math.random()<0.4?"Star baker!":ckAny(VERDICT_TOP)};
  if(n===2) return {v:ckAny(COOK_BAKED.includes(C.R.id)?VERDICT_MID.concat(["A nice even bake."]):VERDICT_MID),note:Math.min(...C.S)<STARS_AT[2]?"Only quibble: "+ckFlaw(C).replace(/^./,c=>c.toLowerCase()):null};
  return {v:ckFlaw(C)}; }
const STARS_AT=[0,60,84], STAR_MUL=[1,1.25,1.5], CHEF_MIN=15;
const cookStars=p=>STARS_AT.filter(a=>p>=a).length, starText=n=>"★".repeat(n)+"☆".repeat(3-n);
const bestStars=id=>(G.lore.chef||{})[id]||0;
/* the better dishes */
const to5=v=>Math.max(5,Math.round(v/5)*5), STAR_GROWS=['hp','mp','hpAll','mpAll','revive'];
RECIPES.forEach(R=>{ const g=GOODS[R.id]; [2,3].forEach(n=>{ const use={}; for(const k in g.use) use[k]=STAR_GROWS.includes(k)?Math.min(100,to5(g.use[k]*STAR_MUL[n-1])):g.use[k];
  GOODS[R.id+'_'+n]={...g,name:g.name+" "+"★".repeat(n),pic:g.pic||g.name.toLowerCase(),use,base:R.id,stars:n,flavor:n===3?g.flavor+" Cooked just right.":g.flavor}; }); });
{ const worth=giftWorth; giftWorth=function(name,x){ const g=x.good&&GOODS[x.good]; if(!g||!g.base) return worth(name,x); const w=worth(name,{...x,good:g.base}); return w==='like'&&g.stars===3?'love':w; }; }
/* (what the kitchen always did, with how well it came out: 30-home.js's cook) */
{ const plain=cook; cook=function(R,stars=1,more=0){ if(stars<2) return plain(R); if(!canCook(R)||G.clock+COOK_MIN+more>=DAY_END) return plain(R);
    R.needs.forEach(([k,n])=>ingTake(k,n)); const id=R.id+'_'+stars; addGood(id); (G.lore.cooked||(G.lore.cooked={}))[R.id]=(G.lore.cooked[R.id]||0)+1; passTime(COOK_MIN+more); sfxAt('cook_done');
    say("Made "+aOrAn(GOODS[id].name)+"! "+cap(effText(goodEffect(id)))+"."); autoSave(); return true; }; }

/* ================= the kitchen's menu ================= */
let KIT=null, KIT_AT=0;                           /* {idx (a dish, or RECIPES.length: Done), dish (the card's), focus:'grid'|'how', how:0|1, msg} */
askCook=function(){ cookImg(); const n=RECIPES.length, i=clamp(KIT_AT,0,n-1); KIT={idx:i,dish:i,top:0,focus:'grid',how:0,msg:null,rk:null,rt:0}; kitSee(); CKG=null; padVec={x:0,y:0}; padId=null; btnHeld=false; G.scene='cooking'; };
function askHow(R){ askCook(); KIT.idx=KIT.dish=Math.max(0,RECIPES.indexOf(R)); kitPick(); }
function kitLeave(){ if(KIT) KIT_AT=KIT.dish; KIT=null; G.scene='world'; sfxAt('menu_cancel'); }
const kitSay=(text,col)=>{ KIT.msg={text,col,t:G.t}; };
/* what a dish takes: {k, n, have, name, pic (for any fish: the one that would go in, else any fish at all)} */
const kitNeeds=R=>R.needs.map(([k,n])=>{ const any=typeof k==='object', own=any?Object.keys(G.goods).filter(g=>GOODS[g]&&GOODS[g].kind===k.any&&G.goods[g]>0).sort((a,z)=>GOODS[a].value-GOODS[z].value)[0]:null;
  return {k,n,have:ingHave(k),name:cap(ingName(k)),pic:any?own||Object.keys(GOODS).find(g=>GOODS[g].kind===k.any):k}; });
const kitLate=(more=0)=>G.clock+COOK_MIN+more>=DAY_END;
const kitWhyNot=R=>!canCook(R)?"Missing: "+kitNeeds(R).filter(q=>q.have<q.n).map(q=>q.name).join(", ")+".":kitLate()?"Too late to cook. Time for bed!":null;
const kitBag=R=>[R.id,R.id+'_2',R.id+'_3'].reduce((a,k)=>a+(G.goods[k]||0),0);
/* the quick way comes out as well as she picks (kitStars: left and right on its button, or a tap on its arrows), up to the best she's made
   it by hand, the better the longer (STAR_MORE minutes); what's picked is kept by dish (KIT_STARS), and the card shows that dish's own numbers */
const KIT_STARS={}, STAR_MORE=[0,10,CHEF_MIN];
const kitMost=R=>Math.max(1,bestStars(R.id)), kitStars=R=>clamp(KIT_STARS[R.id]||kitMost(R),1,kitMost(R));
const kitGood=R=>{ const n=kitStars(R); return n>1?R.id+'_'+n:R.id; };
function kitStarStep(R,d){ const n=clamp(kitStars(R)+d,1,kitMost(R)); if(n===kitStars(R)){ if(kitMost(R)<2) kitSay("Make it by hand first: then it can be set this well.",WIN_TXT.note); return; } KIT_STARS[R.id]=n; KIT.msg=null; sfxAt('menu_move'); }
function kitPick(){ const R=RECIPES[KIT.dish], why=kitWhyNot(R); if(why){ sfxAt('cant_do_that'); kitSay(why,WIN_TXT.bad); return; } KIT.focus='how'; KIT.how=0; sfxAt('menu_confirm'); }
function kitDo(R,how){ const why=kitWhyNot(R); if(why){ sfxAt('cant_do_that'); kitSay(why,WIN_TXT.bad); KIT.focus='grid'; return; }
  KIT.how=how; if(how===0){ KIT_AT=KIT.dish; sfxAt('menu_confirm'); startCooking(R); return; }
  const n=kitStars(R); if(kitLate(STAR_MORE[n-1])){ sfxAt('cant_do_that'); kitSay("Too late for "+"★".repeat(n)+" today. Fewer stars are quicker.",WIN_TXT.bad); return; }
  if(cook(R,n,STAR_MORE[n-1])){ kitSay("Made "+aOrAn(GOODS[n>1?R.id+'_'+n:R.id].name)+"!",WIN_TXT.gold); KIT.made=G.t; if(!canCook(R)) KIT.focus='grid'; } }
/* where everything is (the column's px; wide, it spreads out of the column both ways) */
const ckRoom=()=>WIDE||deckShown()||deckGone()?VIEW_H:SCREEN_H;
function ckDim(){ if(ckRoom()>VIEW_H){ b.globalAlpha=0.62; px(b,acrossX(),0,SCR_W,SCREEN_H,'#0d1410'); b.globalAlpha=1; } else scrim(0.62); }
/* the shelf is KIT_COLS across and shows KIT_ROWS rows of however many there are, gliding to its top row (KIT.top; kitLay(top): where
   each cell is with that row at the top, `see` whether it's in view). Done is a bar under it on a wide screen, a button by the title on a tall one */
const KIT_COLS=3, KIT_ROWS=3;
const kitRowsN=(n=RECIPES.length)=>Math.ceil(n/KIT_COLS), kitTopMost=n=>Math.max(0,kitRowsN(n)-KIT_ROWS);
function kitLay(top=KIT&&KIT.top||0,n=RECIPES.length){ const H=ckRoom(), cells=[], cols=KIT_COLS; let grid, card, list, ch, cw, done, note;      /* (note: a corner for the clock, or her coins) */
  if(WIDE){ const Wt=Math.min(SCR_W-20,640), x0=LW/2-Wt/2, hh=Math.min(424,H-8), y0=Math.max(4,(H-hh)/2), gw=Math.round(Wt*0.41), dh=36; cw=(gw-16)/cols; ch=Math.min(100,(hh-44-dh-18)/KIT_ROWS);
    grid={x:x0,y:y0,w:gw,h:hh}; card={x:x0+gw+6,y:y0,w:Wt-gw-6,h:hh}; list={x:x0+8,y:y0+44,w:gw-16,h:ch*KIT_ROWS}; done={x:x0+gw/2+2,y:y0+hh-dh-8,w:gw/2-10,h:dh,row:kitRowsN(n)}; note={x:x0+8,y:done.y,w:gw/2-10,h:dh}; }
  else { const W=Math.min(LW-12,348), x0=(LW-W)/2, cardH=284; ch=clamp((H-8-cardH-6-30-10)/KIT_ROWS,40,60); const gh=30+KIT_ROWS*ch+10, y0=Math.max(3,(H-gh-6-cardH)/2); cw=(W-16)/cols;
    grid={x:x0,y:y0,w:W,h:gh}; card={x:x0,y:y0+gh+6,w:W,h:cardH}; list={x:x0+8,y:y0+30,w:W-16,h:ch*KIT_ROWS}; done={x:x0+W-66,y:y0+5,w:58,h:22,row:-1}; note={x:x0+9,y:y0+5,w:84,h:22}; }
  for(let i=0;i<n;i++){ const row=Math.floor(i/cols), y=list.y+(row-top)*ch; cells.push({x:list.x+(i%cols)*cw,y,w:cw,h:ch,row,see:y>list.y-ch+1&&y<list.y+list.h-1}); }
  cells.push({...done,see:true});
  return {wide:WIDE,grid,card,list,cells,ch,note}; }
function kitSee(){ const K=KIT; if(K.idx<RECIPES.length){ const r=Math.floor(K.idx/KIT_COLS); K.top=clamp(K.top||0,Math.max(0,r-KIT_ROWS+1),r); } K.top=clamp(K.top||0,0,kitTopMost()); }
function kitScroll(d){ const t=clamp((KIT.top||0)+d,0,kitTopMost()); if(t===KIT.top) return false; KIT.top=t; sfxAt('menu_move'); return true; }
/* the card's parts: the picture, the words' column, the things it takes, the line under them, the two buttons */
function kitCard(L){ const K=L.card, N=RECIPES[KIT.dish].needs.length;
  if(L.wide){ const cw=K.w-24; return {pic:{x:K.x+76,y:K.y+82,s:112},tx:K.x+146,tw:K.w-158,ty:K.y+40,lines:6,
      chips:Array.from({length:N},(_,i)=>({x:K.x+12,y:K.y+226-N*22+i*44,w:cw,h:40,row:true})),msgY:K.y+312,btn:[0,1].map(i=>({x:K.x+12,y:K.y+324+i*48,w:cw,h:44}))}; }
  const cw=(K.w-20-(N-1)*6)/N;
  return {pic:{x:K.x+56,y:K.y+62,s:84},tx:K.x+110,tw:K.w-120,ty:K.y+27,lines:5,
    chips:Array.from({length:N},(_,i)=>({x:K.x+10+i*(cw+6),y:K.y+122,w:cw,h:46})),msgY:K.y+184,btn:[0,1].map(i=>({x:K.x+10,y:K.y+193+i*44,w:K.w-20,h:40}))}; }
/* the quick button's stars, with an arrow either side to tap */
const kitStarBox=r=>({x:r.x+r.w-104,y:r.y,w:104,h:r.h});
function kitStep(dx,dy){ const n=RECIPES.length, L=kitLay().cells, c=L[KIT.idx]; let j=KIT.idx;
  if(dx){ if(j<n) j=clamp(j+dx,0,n-1); KIT.gx=null; }
  else { const gx=KIT.gx??c.x+c.w/2; let bd=1e9; L.forEach((q,i)=>{ const d=Math.abs(q.x+q.w/2-gx); if(q.row===c.row+dy&&d<bd){ bd=d; j=i; } }); if(j!==KIT.idx) KIT.gx=gx; }      /* (gx: the column she came down, to go back up) */
  if(j===KIT.idx) return; KIT.idx=j; if(j<n){ if(KIT.dish!==j) KIT.msg=null; KIT.dish=j; } kitSee(); sfxAt('menu_move'); }
function kitKey(k){ const K=KIT, n=RECIPES.length;
  if(K.focus==='how'){ if(isBack(k)){ K.focus='grid'; sfxAt('menu_cancel'); }
    else if(isUp(k)||isDown(k)){ const w=isUp(k)?0:1; if(K.how!==w){ K.how=w; sfxAt('menu_move'); } }
    else if(isLeft(k)||isRight(k)){ if(K.how===1) kitStarStep(RECIPES[K.dish],isLeft(k)?-1:1); }
    else if(isOk(k)||k==='e') kitDo(RECIPES[K.dish],K.how);
    return; }
  if(isBack(k)) kitLeave();
  else if(isOk(k)||k==='e'){ if(K.idx>=n) kitLeave(); else kitPick(); }
  else if(isLeft(k)) kitStep(-1,0); else if(isRight(k)) kitStep(1,0); else if(isUp(k)) kitStep(0,-1); else if(isDown(k)) kitStep(0,1); }
function kitTouch(x,y){ const L=kitLay(), n=RECIPES.length, hit=r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h, Q=L.list, inList=hit(Q), i=L.cells.findIndex((c,q)=>c.see&&hit(c)&&(q>=n||inList));
  KIT.drag=inList?{y,moved:false}:null;
  if(x>Q.x+Q.w/2-26&&x<Q.x+Q.w/2+26){ if(y>Q.y-12&&y<Q.y+9&&KIT.top>0){ kitScroll(-1); return; } if(y>Q.y+Q.h-9&&y<Q.y+Q.h+12&&KIT.top<kitTopMost()){ kitScroll(1); return; } }      /* (the arrows at its top and foot) */
  if(i>=0){ if(i>=n){ kitLeave(); return; } if(KIT.idx===i&&KIT.focus==='grid'){ kitPick(); return; } KIT.gx=null; if(KIT.dish!==i) KIT.msg=null; KIT.idx=KIT.dish=i; KIT.focus='grid'; sfxAt('menu_move'); return; }
  const Bn=kitCard(L).btn, j=Bn.findIndex(hit); if(j<0) return; const R=RECIPES[KIT.dish]; if(KIT.idx>=n) KIT.idx=KIT.dish;
  if(j===1&&hit(kitStarBox(Bn[1]))){ if(canCook(R)){ KIT.focus='how'; KIT.how=1; } kitStarStep(R,x<Bn[1].x+Bn[1].w-52?-1:1); return; }      /* (its stars: the left half fewer, the right more) */
  KIT.focus='how'; kitDo(R,j); }
/* a held arrow (or the stick) goes on along the shelf, as in the other menus */
function kitRepeat(dt,K=KIT,key=kitKey){ const k=heldKey&&keys[heldKey]?heldKey:typeof GP!=='undefined'&&GP.ui&&GP.dir||null; if(k!==K.rk){ K.rk=k; K.rt=PAD_DELAY; } else if(k&&(K.rt-=dt)<=0){ K.rt=PAD_EVERY; key(k); } }
const kitReady=min=>{ const c=Math.floor(G.clock+min)%MIDNIGHT, h=Math.floor(c/60); return "ready "+(((h+11)%12)+1)+":"+String(c%60).padStart(2,'0')+" "+(h<12?"AM":"PM"); };
const kitBtnWords=(R,i)=>i===0?["Let's get cookin'","By hand · "+COOK_MIN+" min · "+kitReady(COOK_MIN)]:["Set it and forget it",(COOK_MIN+STAR_MORE[kitStars(R)-1])+" min · "+kitReady(COOK_MIN+STAR_MORE[kitStars(R)-1])];
/* the shelf of a screen like the kitchen's (o: its idx, top, focus; cell(i): {id: whose picture, name, ok, st: stars}): the windows, then the words */
function shelfBack(o,L,LG,n,cell){ const Q=L.list, pulse=0.65+0.35*Math.sin(G.t/240);
  rpgWin(L.grid); clipTo(b,Q.x,Q.y,Q.w,Q.h);
  LG.cells.forEach((c,i)=>{ const sel=i===o.idx, D=i<n?cell(i):null, on=sel&&o.focus==='grid'; if(!D){ unclip(b); } else if(!c.see) return;
    b.fillStyle=sel?'rgba(150,180,255,.30)':'rgba(10,15,42,.36)'; b.beginPath(); b.roundRect(c.x+2,c.y+2,c.w-4,c.h-4,6); b.fill();
    if(sel){ b.strokeStyle='rgba(255,224,138,'+(on?pulse:0.4)+')'; b.lineWidth=on?1.8:1.2; b.stroke(); }
    if(D){ b.globalAlpha=D.ok?1:0.34; if(L.wide) shelfIcon(D,c.x+c.w/2,c.y+c.h/2-12,Math.min(c.w-14,c.h-38)); else shelfIcon(D,c.x+4+(c.h-8)/2,c.y+c.h/2,c.h-10); b.globalAlpha=1; } }); }
const shelfIcon=(D,cx,cy,box)=>{ if(!(D.pic&&drawShopPic(D.pic,cx,cy,box,box))&&GOODS[D.id]) drawGoodIcon(b,D.id,cx,cy,box); };          /* (pic: a picture that isn't the good's own) */
function shelfWords(o,L,LG,n,cell,title){ const Q=L.list;
  TSfit(title,L.grid.x+L.grid.w/2,L.grid.y+(L.wide?28:21),L.wide?L.grid.w-20:L.grid.w-190,L.wide?28:24,WIN_TXT.title,'center',true,0.6);
  clipTo(m,Q.x,Q.y,Q.w,Q.h);
  LG.cells.forEach((c,i)=>{ if(i>=n||!c.see) return; const D=cell(i), st=D.st, col=D.ok?(i===o.idx?WIN_TXT.title:WIN_TXT.body):WIN_TXT.off, nm=D.name;
    if(L.wide){ const W2=TW(nm,12.5)>c.w-8?wrapLines(nm,12.5,c.w-6).slice(0,2):[nm], y1=c.y+c.h-(st?19:12); W2.forEach((l,q)=>TSfit(l,c.x+c.w/2,y1-(W2.length-1-q)*11,c.w-6,12.5,col,'center',false,0.7)); if(st) TS(starText(st),c.x+c.w/2,c.y+c.h-7,11,WIN_TXT.gold,'center'); }
    else { const tx=c.x+c.h+1, W2=wrapLines(nm,12.5,c.x+c.w-5-tx).slice(0,2), y0=c.y+c.h/2+3-(W2.length-1)*5-(st?5:0); W2.forEach((l,q)=>TSfit(l,tx,y0+q*10,c.x+c.w-5-tx,12.5,col,'left',false,0.7)); if(st) TS(starText(st),tx,y0+W2.length*10+1,11,WIN_TXT.gold,'left'); } });
  unclip(m);
  { const c=LG.cells[n]; TS("Done",c.x+c.w/2,c.y+c.h/2+(L.wide?6:5),L.wide?19:15,n===o.idx?WIN_TXT.gold:WIN_TXT.title,'center',true); }
  if(o.top>0) TS("▲",Q.x+Q.w/2,Q.y+3,15,WIN_TXT.gold,'center'); if(o.top<kitTopMost(n)) TS("▼",Q.x+Q.w/2,Q.y+Q.h+7,15,WIN_TXT.gold,'center'); }
function drawKitchen(dt){ const K=KIT, L=kitLay(), n=RECIPES.length, R=RECIPES[K.dish], g=GOODS[kitGood(R)], ns=kitStars(R), nm=kitMost(R), C=kitCard(L), N=kitNeeds(R), ok=canCook(R), best=bestStars(R.id), pulse=0.65+0.35*Math.sin(G.t/240);
  kitRepeat(dt); if(K.msg&&G.t-K.msg.t>3200) K.msg=null;
  /* the shelf */
  const st=glide(K,'top',K.top||0,'kit'), LG=kitLay(st), Q=L.list, cell=i=>{ const D=RECIPES[i]; return {id:D.id,name:GOODS[D.id].name,ok:canCook(D),st:bestStars(D.id)}; };
  shelfBack(K,L,LG,n,cell);
  /* the card */
  rpgWin(L.card); { const P=C.pic, pop=K.made&&G.t-K.made<420?1+0.14*Math.sin((G.t-K.made)/420*Math.PI):1;
    glowAt(P.x,P.y,P.s*0.72,g.col||'#a8d8ff',0.2+(pop>1?0.25:0));
    b.globalAlpha=ok?1:0.6; drawGoodIcon(b,R.id,P.x,P.y,P.s*pop); b.globalAlpha=1; }
  C.chips.forEach((c,i)=>{ const q=N[i], has=q.have>=q.n; b.fillStyle='rgba(10,15,42,.42)'; b.beginPath(); b.roundRect(c.x,c.y,c.w,c.h,6); b.fill(); b.strokeStyle=has?'rgba(184,240,160,.55)':'rgba(255,154,138,.8)'; b.lineWidth=1.2; b.stroke();
    b.globalAlpha=q.have?1:0.4; if(q.pic) ckIngPic(q.pic,c.x+(c.row?22:18),c.y+c.h/2,c.row?32:28); b.globalAlpha=1; if(typeof q.k==='string'&&hasStars(q.k)) starMark(c.x+(c.row?22:18),c.y+c.h-5,starTop(q.k),3.4); });      /* (the best she has of it) */
  C.btn.forEach((r,i)=>{ const on=K.focus==='how'&&K.how===i; b.globalAlpha=ok?1:0.5; b.fillStyle='rgba(10,15,42,.5)'; b.beginPath(); b.roundRect(r.x,r.y,r.w,r.h,7); b.fill(); b.strokeStyle=on?'rgba(255,224,138,'+pulse+')':'rgba(200,212,255,.5)'; b.lineWidth=on?1.8:1.2; b.stroke();
    if(on) winCursor(r.x+2,r.y+2,r.w-4,r.h-4); b.globalAlpha=1; });
  blit(); bigOn();          /* (a wide screen: its words bigger, 10-menu-pause.js; drawCooking turns it off) */
  /* the words */
  shelfWords(K,L,LG,n,cell,"The Kitchen");
  { const N0=L.note, t=clockText(), day=SEASON_NAME[season()]+' '+dayOfSeason(), wd=L.wide;      /* (the time, as cooking takes some: the HUD's clock is under the screen) */
    TS(t.h+":"+t.mm+" "+t.ap,N0.x,N0.y+(wd?16:10),wd?19:15,WIN_TXT.title,'left',true); TS(day,N0.x,N0.y+(wd?30:21),wd?13.5:12,WIN_TXT.body,'left'); }
  { const x=C.tx, w=C.tw, wd=L.wide, y=C.ty, bag=kitBag(R);
    TSfit(GOODS[R.id].name,x,y,w,wd?27:24,ok?WIN_TXT.title:WIN_TXT.dim,'left',true);
    { const bt=bag?bag+" in your bag":"", lt=best?"Best "+starText(best):"Not made by hand yet", fits=!bt||TW(lt,14)+TW(bt,14)+10<=w;          /* (kept clear of each other: at the Larger text size they ran together, so there the bag's count goes under the picture. Dec 22) */
      TSfit(lt,x,y+(wd?21:18),w,14,best?WIN_TXT.gold:WIN_TXT.dim,'left'); if(bt){ if(fits) TS(bt,x+w,y+(wd?21:18),14,WIN_TXT.mp,'right'); else TS(bt,C.pic.x,C.pic.y+C.pic.s/2+(wd?18:13),14,WIN_TXT.mp,'center'); } }
    const E=wrapLines((ns>1?"★".repeat(ns)+"  ":"")+cap(effText(g.use))+".",15,w).slice(0,C.lines-1), lh=wd?13:12, y1=y+(wd?41:35);      /* (what it does, as well made as the stars picked, on as many lines as it takes: never smaller; then its words in the room left) */
    E.forEach((l,i)=>TS(l,x,y1+i*lh,15,WIN_TXT.good,'left'));
    wrapLines(g.flavor,14,w).slice(0,C.lines-E.length).forEach((l,i)=>TS(l,x,y1+E.length*lh+3+i*lh,14,WIN_TXT.note,'left')); }
  C.chips.forEach((c,i)=>{ const q=N[i], has=q.have>=q.n, col=has?WIN_TXT.good:WIN_TXT.bad, cnt="Have "+q.have+" · need "+q.n;
    if(c.row){ TSfit(q.name,c.x+44,c.y+c.h/2+5,c.w-54-TW(cnt,15),17,WIN_TXT.title,'left',true); TS(cnt,c.x+c.w-10,c.y+c.h/2+5,15,col,'right'); }
    else { TSfit(q.name,c.x+35,c.y+19,c.w-39,14.5,WIN_TXT.title,'left',true,0.7); TSfit(cnt,c.x+35,c.y+35,c.w-39,13,col,'left',false,0.7); } });
  { const why=kitWhyNot(R), M=K.msg||(why?{text:why,col:WIN_TXT.bad}:null); if(M) TSfit(M.text,L.card.x+L.card.w/2,C.msgY,L.card.w-24,15,M.col,'center'); }
  C.btn.forEach((r,i)=>{ const W=kitBtnWords(R,i), on=K.focus==='how'&&K.how===i, tw=r.w-40-(i?104:0); TSfit(W[0],r.x+34,r.y+r.h/2-2,tw,17.5,!ok?WIN_TXT.off:on?WIN_TXT.gold:WIN_TXT.title,'left',true,0.7); TSfit(W[1],r.x+34,r.y+r.h/2+12,tw,13,ok?WIN_TXT.mp:WIN_TXT.off,'left',false,0.7);
    if(i){ const S=kitStarBox(r), cy=r.y+r.h/2+6, cx=S.x+52; TS(starText(ns),cx,cy,17,ok?WIN_TXT.gold:WIN_TXT.off,'center',true); TS("◀",cx-38,cy,14,ok&&ns>1?WIN_TXT.title:WIN_TXT.off,'center'); TS("▶",cx+38,cy,14,ok&&ns<nm?WIN_TXT.title:WIN_TXT.off,'center'); } }); }

/* ================= Sister Colette's crafts, on a screen like the kitchen's (the user, Dec 21) =================
   CRF: {who, L: what she can make now (craftList, 32-social.js), idx (or L.length: Done), top, focus 'grid'|'make'}. The shelf is the kitchen's
   (kitLay(top,n), shelfBack, shelfWords), her coins where the clock is; the card (crfCard) shows what it is, as gear its own words and who it
   would suit (wearers: 42-wide-menus.js), what it takes, the fee, and Make (crfMake: craftMake and the fee, as the shop window did) */
let CRF=null;
{ const town=openTownShop; openTownShop=function(kind,who){ if(kind==='craft'){ openCrafts(who); return; } return town(kind,who); }; }
function openCrafts(who){ shopArtImg(); CRF={who,L:craftList(),idx:0,top:0,focus:'grid',msg:null,rk:null,rt:0}; KIT=null; CKG=null; padVec={x:0,y:0}; padId=null; btnHeld=false; G.scene='cooking'; }
function crfLeave(){ CRF=null; G.scene='world'; sfxAt('menu_cancel'); }
const crfSay=(text,col)=>{ CRF.msg={text,col,t:G.t}; };
const crfNeeds=C=>C.needs.map(([k,n])=>({k,n,have:G.goods[k]||0,name:GOODS[k].name,pic:k}));
const crfWhyNot=C=>!craftOk(C)?"Missing: "+crfNeeds(C).filter(q=>q.have<q.n).map(q=>q.name).join(", ")+".":G.coins<C.fee?"Not enough coins.":null;
const crfNew=C=>{ const g=craftGear(C); return g&&!G.gear[g]?g:null; };          /* (the gear this one would be kept as) */
/* (a first one that's kept as gear of another name, the Silk Cocoon that's Tiny One's Silk Cape: the card and its tile show what she'll get. Dec 22) */
const crfAs=C=>{ const g=crfNew(C); return g&&g!==C.make?g:null; }, crfName=C=>{ const g=crfAs(C); return g?EQUIP[g].name:GOODS[C.make].name; };
function crfSee(){ const K=CRF, n=K.L.length; if(K.idx<n){ const r=Math.floor(K.idx/KIT_COLS); K.top=clamp(K.top,Math.max(0,r-KIT_ROWS+1),r); } K.top=clamp(K.top,0,kitTopMost(n)); }
function crfScroll(d){ const t=clamp(CRF.top+d,0,kitTopMost(CRF.L.length)); if(t===CRF.top) return; CRF.top=t; sfxAt('menu_move'); }
function crfMake(){ const K=CRF, C=K.L[K.idx]; if(!C) return; const why=crfWhyNot(C); if(why){ sfxAt('cant_do_that'); crfSay(why,WIN_TXT.bad); K.focus='grid'; return; }
  const as=crfAs(C), nm=crfName(C);
  if(!craftMake(C)) return; G.coins-=C.fee; sfxAt('buy'); const text="Sister Colette made "+(C.once||as?"the "+nm:aOrAn(nm))+" for you."; say(text); K.made=G.t; autoSave();
  K.L=craftList(); K.idx=Math.max(0,K.L.indexOf(C)); if(!K.L.includes(C)||crfWhyNot(C)) K.focus='grid'; crfSee(); crfSay(text,WIN_TXT.gold); }
function crfStep(dx,dy){ const K=CRF, n=K.L.length, L=kitLay(K.top,n).cells, c=L[K.idx]; let j=K.idx;
  if(dx){ if(j<n) j=clamp(j+dx,0,n-1); K.gx=null; }
  else { const gx=K.gx??c.x+c.w/2; let bd=1e9; L.forEach((q,i)=>{ const d=Math.abs(q.x+q.w/2-gx); if(q.row===c.row+dy&&d<bd){ bd=d; j=i; } }); if(j!==K.idx) K.gx=gx; }
  if(j===K.idx) return; K.idx=j; K.msg=null; crfSee(); sfxAt('menu_move'); }
function crfKey(k){ const K=CRF, n=K.L.length;
  if(K.focus==='make'){ if(isBack(k)){ K.focus='grid'; sfxAt('menu_cancel'); } else if(isOk(k)||k==='e') crfMake(); return; }
  if(isBack(k)) crfLeave();
  else if(isOk(k)||k==='e'){ if(K.idx>=n){ crfLeave(); return; } const why=crfWhyNot(K.L[K.idx]); if(why){ sfxAt('cant_do_that'); crfSay(why,WIN_TXT.bad); } else { K.focus='make'; sfxAt('menu_confirm'); } }
  else if(isLeft(k)) crfStep(-1,0); else if(isRight(k)) crfStep(1,0); else if(isUp(k)) crfStep(0,-1); else if(isDown(k)) crfStep(0,1); }
function crfTouch(x,y){ const K=CRF, n=K.L.length, L=kitLay(K.top,n), hit=r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h, Q=L.list, inList=hit(Q), i=L.cells.findIndex((c,q)=>c.see&&hit(c)&&(q>=n||inList));
  K.drag=inList?{y}:null;
  if(x>Q.x+Q.w/2-26&&x<Q.x+Q.w/2+26){ if(y>Q.y-12&&y<Q.y+9&&K.top>0){ crfScroll(-1); return; } if(y>Q.y+Q.h-9&&y<Q.y+Q.h+12&&K.top<kitTopMost(n)){ crfScroll(1); return; } }
  if(i>=0){ if(i>=n){ crfLeave(); return; } if(K.idx!==i){ K.idx=i; K.msg=null; K.gx=null; sfxAt('menu_move'); } K.focus='grid'; return; }
  if(K.idx<n&&hit(crfCard(L,K.L[K.idx]).btn)){ K.focus='make'; crfMake(); } }
function crfCard(L,C){ const K=L.card, N=C.needs.length, f=!!crfNew(C);
  if(L.wide){ const cw=K.w-24; return {pic:{x:K.x+76,y:K.y+82,s:112},tx:K.x+146,tw:K.w-158,ty:K.y+40,lines:f?4:6,faceY:K.y+124,fs:26,
      chips:Array.from({length:N},(_,i)=>({x:K.x+12,y:K.y+230-N*22+i*44,w:cw,h:40,row:true})),msgY:K.y+322,feeY:K.y+352,btn:{x:K.x+12,y:K.y+368,w:cw,h:44}}; }
  const cw=(K.w-20-(N-1)*6)/N;
  return {pic:{x:K.x+56,y:K.y+62,s:84},tx:K.x+110,tw:K.w-120,ty:K.y+27,lines:f?3:5,faceY:K.y+93,fs:22,
    chips:Array.from({length:N},(_,i)=>({x:K.x+10+i*(cw+6),y:K.y+122,w:cw,h:46})),msgY:K.y+186,feeY:K.y+212,btn:{x:K.x+10,y:K.y+226,w:K.w-20,h:46}}; }
function drawCrafts(dt){ const K=CRF, n=K.L.length, L=kitLay(K.top,n), st=glide(K,'top',K.top,'crf'), LG=kitLay(st,n), cell=i=>{ const C=K.L[i], as=crfAs(C); return {id:C.make,pic:as&&equipPic(as),name:crfName(C),ok:craftOk(C),st:0}; };
  const C=K.L[K.idx<n?K.idx:(K.last||0)]||null, pulse=0.65+0.35*Math.sin(G.t/240); if(K.idx<n) K.last=K.idx;
  kitRepeat(dt,K,crfKey); if(K.msg&&G.t-K.msg.t>3200) K.msg=null;
  shelfBack(K,L,LG,n,cell); rpgWin(L.card);
  const D=C&&crfCard(L,C), g=C&&GOODS[C.make], gear=C&&crfNew(C), N=C?crfNeeds(C):[], ok=C&&!crfWhyNot(C), W=gear&&typeof wearers==='function'?wearers(gear):null;
  if(C){ const P=D.pic, pop=K.made&&G.t-K.made<420?1+0.14*Math.sin((G.t-K.made)/420*Math.PI):1; glowAt(P.x,P.y,P.s*0.72,g.col||'#a8d8ff',0.2+(pop>1?0.25:0)); b.globalAlpha=craftOk(C)?1:0.6; shelfIcon({id:C.make,pic:crfAs(C)&&equipPic(crfAs(C))},P.x,P.y,P.s*pop); b.globalAlpha=1;
    if(W) W.forEach((q,i)=>{ const x=D.tx+i*(D.fs+5); portFill(q.id,x,D.faceY,D.fs,D.fs,{r:4}); if(!q.on){ b.fillStyle='rgba(22,30,86,.74)'; b.beginPath(); b.roundRect(x-1,D.faceY-1,D.fs+2,D.fs+2,5); b.fill(); } });
    D.chips.forEach((c,i)=>{ const q=N[i], has=q.have>=q.n; b.fillStyle='rgba(10,15,42,.42)'; b.beginPath(); b.roundRect(c.x,c.y,c.w,c.h,6); b.fill(); b.strokeStyle=has?'rgba(184,240,160,.55)':'rgba(255,154,138,.8)'; b.lineWidth=1.2; b.stroke();
      b.globalAlpha=q.have?1:0.4; drawGoodIcon(b,q.pic,c.x+(c.row?22:18),c.y+c.h/2,c.row?32:28); b.globalAlpha=1; });
    { const r=D.btn, on=K.focus==='make'; b.globalAlpha=ok?1:0.5; b.fillStyle='rgba(10,15,42,.5)'; b.beginPath(); b.roundRect(r.x,r.y,r.w,r.h,7); b.fill(); b.strokeStyle=on?'rgba(255,224,138,'+pulse+')':'rgba(200,212,255,.5)'; b.lineWidth=on?1.8:1.2; b.stroke(); if(on) winCursor(r.x+2,r.y+2,r.w-4,r.h-4); b.globalAlpha=1; } }
  blit(); bigOn();          /* (a wide screen: its words bigger, as the kitchen's) */
  shelfWords(K,L,LG,n,cell,TOWN_SHOPS.craft.title);
  { const N0=L.note, wd=L.wide; TS(G.coins.toLocaleString()+"c",N0.x,N0.y+(wd?23:15),wd?19:15,WIN_TXT.gold,'left',true); }
  if(!C){ wrapLines(TOWN_SHOPS.craft.tabs[0].empty,16,L.card.w-40).forEach((l,i)=>TS(l,L.card.x+L.card.w/2,L.card.y+L.card.h/2-12+i*14,16,WIN_TXT.body,'center')); return; }
  { const x=D.tx, w=D.tw, wd=L.wide, y=D.ty, bag=G.goods[C.make]||0, lh=wd?13:12, had=gear||(craftGear(C)===C.make?C.make:null), words=had?equipDesc(had):[g.flavor,g.use||g.eat?cap(effText(goodEffect(C.make)))+".":""].filter(Boolean).join(" ");
    TSfit(crfName(C),x,y,w,wd?27:24,craftOk(C)?WIN_TXT.title:WIN_TXT.dim,'left',true);
    if(had) TS(gear?"Yours to wear":"One's yours already",x,y+(wd?21:18),14,gear?WIN_TXT.gold:WIN_TXT.dim,'left'); if(had) drawTier(m,had,x+w,y+(wd?16:14),wd?15:12,{right:true}); if(bag&&!crfAs(C)&&!had) TS(bag+" in your bag",x+w,y+(wd?21:18),14,WIN_TXT.mp,'right');
    wrapLines(words,14.5,w).slice(0,D.lines).forEach((l,i)=>TS(l,x,y+(wd?41:35)+i*lh,14.5,had?WIN_TXT.good:WIN_TXT.note,'left'));
    if(W) W.forEach((q,i)=>{ if(q.on&&q.d) TS(q.d>0?"▲":"▼",x+i*(D.fs+5)+D.fs-1,D.faceY+D.fs+1,12,q.d>0?WIN_TXT.good:WIN_TXT.bad,'center',true); }); }
  D.chips.forEach((c,i)=>{ const q=N[i], has=q.have>=q.n, col=has?WIN_TXT.good:WIN_TXT.bad, cnt="Have "+q.have+" · need "+q.n;
    if(c.row){ TSfit(q.name,c.x+44,c.y+c.h/2+5,c.w-54-TW(cnt,15),17,WIN_TXT.title,'left',true); TS(cnt,c.x+c.w-10,c.y+c.h/2+5,15,col,'right'); }
    else { TSfit(q.name,c.x+35,c.y+19,c.w-39,14.5,WIN_TXT.title,'left',true,0.7); TSfit(cnt,c.x+35,c.y+35,c.w-39,13,col,'left',false,0.7); } });
  { const why=crfWhyNot(C), M=K.msg||(why?{text:why,col:WIN_TXT.bad}:null); if(M) TSfit(M.text,L.card.x+L.card.w/2,D.msgY,L.card.w-24,15,M.col,'center'); }
  { const r=D.btn, on=K.focus==='make'; TS("Make",r.x+34,r.y+r.h/2+6,18,!ok?WIN_TXT.off:on?WIN_TXT.gold:WIN_TXT.title,'left',true); TS(C.fee+"c",r.x+r.w-14,r.y+r.h/2+6,17,G.coins>=C.fee?WIN_TXT.gold:WIN_TXT.bad,'right',true); } }

/* ================= a phone that feels being moved ================= */
/* ok: null not asked yet, true, false (refused or none); need: an iPhone's to be asked at the next tap; live: real numbers have come */
const MOT={ok:null,need:false,asking:false,on:false,live:false,at:0,needT:0,g:null};
const MOT_SHAKE=9, MOT_POP=7, MOT_SHAKE_MS=190, MOT_POP_MS=520;      /* (m/s2 beyond gravity; no two nearer than this) */
function motionWant(){ if(typeof DeviceMotionEvent==='undefined'||!IS_TOUCH||MOT.ok===false) return;
  if(MOT.ok===null&&typeof DeviceMotionEvent.requestPermission==='function'){ MOT.need=true; MOT.needT=performance.now(); } else motionOn(); }
function motionOn(){ MOT.ok=true; if(!MOT.on){ MOT.on=true; addEventListener('devicemotion',ckMotion); } }
function motionOff(){ MOT.need=false; if(MOT.on){ MOT.on=false; removeEventListener('devicemotion',ckMotion); } }
function motionAsk(){ if(!MOT.need||MOT.asking||!CKG||G.scene!=='cooking') return; MOT.need=false; MOT.asking=true; let p;
  try{ p=DeviceMotionEvent.requestPermission(); }catch(e){ MOT.asking=false; MOT.ok=false; return; }
  Promise.resolve(p).then(r=>{ MOT.asking=false; if(r==='granted'){ MOT.ok=true; if(CKG) motionOn(); } else MOT.ok=false; }).catch(()=>{ MOT.asking=false; MOT.ok=false; }); }
addEventListener('touchend',motionAsk,{passive:true}); addEventListener('click',motionAsk);
function ckMotion(e){ if(!CKG||G.scene!=='cooking') return; const a=e.acceleration, g=e.accelerationIncludingGravity; let x,y,z;
  if(a&&a.x!=null&&isFinite(a.x)){ x=a.x; y=a.y||0; z=a.z||0; }
  else if(g&&g.x!=null&&isFinite(g.x)){ const q=MOT.g||(MOT.g={x:g.x,y:g.y,z:g.z}); q.x+=(g.x-q.x)*0.1; q.y+=(g.y-q.y)*0.1; q.z+=(g.z-q.z)*0.1; x=g.x-q.x; y=g.y-q.y; z=g.z-q.z; }      /* (no plain reading: gravity taken off as it drifts) */
  else return;
  MOT.live=true; if(CKG.st!=='go') return; const mag=Math.hypot(x,y,z), now=performance.now(), s=ckStep();
  if(s==='season'&&mag>MOT_SHAKE&&now-MOT.at>MOT_SHAKE_MS){ MOT.at=now; ckPress('motion'); }
  else if(s==='flip'&&mag>MOT_POP&&now-MOT.at>MOT_POP_MS){ MOT.at=now; ckPress('motion'); } }

/* ================= the game ================= */
let CKG=null;                                     /* {R, steps, i, st:'ready'|'go'|'done'|'end', t, S scores, F what went wrong, ...each step's own} */
const CK_LEAD=900, CK_BEAT=520, CK_DONE=900, CHOP_MS=4200, CHOP_AT=[650,1100,1550,2220,2670,2900,3350,3800], MASH_MS=5400, MASH_BAND=[0.6,0.86], BAKE_GOLD=0.7;
const STIR_MS=6200, STIR_TPS=1, STIR_SMOOTH=260, STIR_GOLD=0.13, STIR_NEAR=0.22;      /* (a turn a second is the bar's end: fishing's reel is two and a half) */
const SEASON_DASH=0.055, SEASON_IDLE=1300, SEASON_MS=16000;
function startCooking(R){ if(kitLate()){ cook(R); return; }
  CKG={R,ings:ckIngs(R),steps:COOK_STEPS[R.id]||['chop','stir','season'],i:0,st:'ready',t:0,S:[],F:[],hold:false,pops:[],loop:null}; KIT=null; padVec={x:0,y:0}; padId=null; btnHeld=false; G.scene='cooking';
  if(CKG.steps.some(s=>s==='season'||s==='flip')) motionWant(); ckSetup(); }
const ckStep=()=>CKG.steps[CKG.i];
/* what goes into it, a picture for each: crops by species, goods by key; for any fish, the one ingTake will take */
const ckIngs=R=>R.needs.map(([k])=>typeof k==='object'?Object.keys(G.goods).filter(g=>GOODS[g]&&GOODS[g].kind===k.any&&G.goods[g]>0).sort((a,z)=>GOODS[a].value-GOODS[z].value)[0]:k).filter(Boolean);
const ckIngPic=(k,x,y,s)=>SPECIES[k]?drawCropIcon(b,k,x,y,s):drawGoodIcon(b,k,x,y,s);
/* a step laid out (while the count goes), then begun */
function ckSetup(){ const s=ckStep(), C=CKG; Object.assign(C,{st:'ready',t:0,hop:0,cnt:0,sUp:false,sDn:false,hold:false}); ckQuiet();
  if(s==='chop') Object.assign(C,{marks:CHOP_AT.map(t=>({t,hit:0})),miss:0});
  if(s==='flip') Object.assign(C,{n:0,zone:0.7,fl:[],needle:0.5,ph:0});
  if(s==='stir') Object.assign(C,{v:0,w:0,band:0.5,good:0,ang:0,dAcc:0,rotT:9999,lastA:{},stirT:0});
  if(s==='mash') Object.assign(C,{v:0,good:0,hits:0,mushed:0});
  if(s==='bake') Object.assign(C,{g:0,rate:rnd(0.8,1.25),out:false});
  if(s==='season') Object.assign(C,{n:3,v:0,ang:C.ang||0,shk:0,pour:0,shown:0,goal:0.6+Math.random()*0.26,poured:false,idle:0,grains:[],drag:{}}); }
function ckBegin(){ const s=ckStep(), C=CKG; C.st='go'; C.t=0; ckPop("Go!",'#ffe08a'); sfxAt('cook_go')>0||blip(930,0.13,0.05,'triangle');
  if(s==='flip') C.loop=sfxLoopAt('cook_sizzle'); if(s==='stir'&&!COOK_COLD.includes(C.R.id)) C.loop=sfxLoopAt('cook_boil'); if(s==='bake') C.loop=sfxLoopAt('cook_bake'); }
function ckQuiet(){ if(CKG&&CKG.loop){ CKG.loop.stop(); CKG.loop=null; } }
const ckPop=(text,col)=>CKG.pops.push({text,col,t:0});
function ckFinish(p,flaw){ const C=CKG; C.S.push(clamp(Math.round(p),0,100)); C.F.push(flaw||null); ckQuiet(); C.st='done'; C.t=0; const s=cookStars(p); ckPop(s===3?"Perfect!":s===2?"Nice!":"Well, it's food.",s===3?'#ffe08a':s===2?'#b8f0a0':'#ffb0a0'); sfxAt(s===3?'cook_step_best':s===2?'cook_step_good':'cook_step_bad'); }
function ckEnd(){ const C=CKG, p0=C.S.reduce((a,v)=>a+v,0)/C.S.length, R=C.R, p=p0+ckCropBonus(R), n=cookStars(p);          /* (good crops help a little: 151-crop-stars.js) */ C.st='end'; C.t=0; C.stars=n; C.was=bestStars(R.id); C.stamped=false; ckQuiet(); motionOff();
  if(n>C.was) (G.lore.chef||(G.lore.chef={}))[R.id]=n; starBest(ckCrops(R),()=>cook(R,n)); C.lift=n>cookStars(p0); C.made=GOODS[n>1?R.id+'_'+n:R.id];
  const V=ckVerdict(C,n), L=(G.party||[]).filter(id=>id!=='kaitlyn'&&TASTE[id]&&member(id)&&member(id).hp>0), who=L.length?ckAny(L):'kaitlyn';
  if(Math.random()<0.5){ C.bite={who,text:TASTE_SAYS[who][n-1].replace('{v}',V.v)}; C.verdict=null; C.note=null; }      /* (the friend gives the verdict, or the judging does and the friend just eats) */
  else { C.bite={who,text:ckAny(TASTE[who][n-1])}; C.verdict=V.v; C.note=V.note||null; }
  sfxAt(n===3?'cook_perfect':'cook_good'); }
function ckStop(){ ckQuiet(); motionOff(); CKG=null; sfxAt('menu_cancel'); askCook(); }
/* a press: a key ('key'), a tap ('tap'), up or down on the keys, d-pad or left stick ('up', 'down'), the right stick flicked ('stick'), the phone moved ('motion') */
function ckPress(src='key'){ if(!CKG) return; const C=CKG;
  if(C.st==='ready'){ if(C.t>200&&C.t<CK_LEAD&&!MOT.asking) C.t=CK_LEAD; return; }           /* (on to the count: never past it) */
  if(C.st==='end'){ if(src==='motion'||src==='stick') return; if(C.t<1900){ if(C.t>350) C.t=1900; } else { CKG=null; sfxAt('menu_confirm'); askCook(); } return; }
  if(C.st!=='go') return; const s=ckStep();
  if(s==='stir'){ if(src==='key') C.hold=true; return; }
  if(s==='season'){ ckDash(); return; }
  if(src==='down'&&s!=='mash') return;
  if(s==='chop'){ C.hop=140; sfxAt('cook_chop'); let best=null, bd=190; C.marks.forEach(m=>{ const d=Math.abs(m.t-C.t); if(!m.hit&&d<bd){ bd=d; best=m; } }); if(best){ best.hit=bd<75?100:bd<130?70:35; if(bd<75) ckPop("!",'#ffe08a'); } else C.miss=(C.miss||0)+1; }
  else if(s==='mash'){ C.hop=130; C.hits++; C.v=Math.min(1.1,C.v+0.135); C.mushed=Math.min(1,C.mushed+0.05); sfxAt('cook_mash'); if(C.v>1.04) ckPop("Splat!",'#ff9a8a'); }
  else if(s==='bake'){ if(src==='key'||src==='tap'){ if(C.g>0.12&&!C.out){ C.out=true; const d=C.g-BAKE_GOLD, a=Math.abs(d); sfxAt('cook_ding'); ckFinish(a<0.055?100:a<0.1?82:a<0.17?60:25,d>0?'over':'under'); if(a>=0.1) C.pops[C.pops.length-1].text=d>0?(d>0.17?"Burnt!":"A bit dark"):(d<-0.17?"Still raw!":"A bit pale"); } } }
  else if(s==='flip'){ if(C.hop>170) return; const d=Math.abs(C.needle-C.zone), p=d<0.06?100:d<0.13?68:20; C.fl.push(p); C.n++; C.hop=430; sfxAt('cook_flip'); ckPop(p===100?"Golden!":p===68?"Nice flip":"Oops",p===100?'#ffe08a':p===68?'#b8f0a0':'#ff9a8a'); C.zone=0.25+Math.random()*0.55; if(C.n>=3) ckFinish(C.fl.reduce((a,v)=>a+v,0)/3); } }
function ckRelease(){ if(KIT) KIT.drag=null; if(CRF) CRF.drag=null; if(!CKG) return; CKG.hold=false; if(CKG.lastA) for(const k in CKG.lastA) if(k!=='pad') delete CKG.lastA[k]; CKG.drag={}; CKG.ema=null; }
/* a dash from the shaker */
function ckDash(){ const C=CKG; if(C.poured) return; C.pour=Math.min(1,C.pour+SEASON_DASH); C.idle=0; C.shk=150; for(let i=0;i<5;i++) C.grains.push({t:-i*26,o:Math.random()});
  sfxAt('cook_shake')>0||blip(2300+Math.random()*900,0.035,0.028,'triangle'); }
function ckSeasoned(){ const C=CKG; C.poured=true; const d=C.pour-C.goal, a=Math.abs(d); ckFinish(a<0.035?100:a<0.08?82:a<0.16?60:25,d>0?'over':'under'); if(a>=0.08) C.pops[C.pops.length-1].text=d>0?"Too much!":"Not enough"; }
/* the spoon turned to angle a, by src (a stick, or a finger's own id): the turn since its last */
function ckTurn(a,src){ const C=CKG, L=C.lastA; if(L[src]!=null){ let d=a-L[src]; if(d>Math.PI) d-=TAU; if(d<-Math.PI) d+=TAU; if(Math.abs(d)<2.4){ C.dAcc+=d; C.rotT=0; } } L[src]=a; }
/* a controller's sticks, as they are now (40-gamepad.js reads its buttons into keys; the left stick and d-pad come as arrows) */
function ckPad(){ if(typeof padList!=='function') return null; const L=padList(); if(!L.length) return null; return padRead(L.find(q=>q.index===GP.idx)||L[0]); }
function ckSticks(C,s){ const P=ckPad(); if(!P) return;
  if(s==='stir'){ const rm=Math.hypot(P.rx,P.ry), lm=Math.hypot(P.x,P.y), [x,y,mg]=rm>=lm?[P.rx,P.ry,rm]:[P.x,P.y,lm]; if(mg>0.5) ckTurn(Math.atan2(y,x),'pad'); else C.lastA.pad=null; return; }
  if(P.ry<-0.6){ if(!C.sUp){ C.sUp=true; ckPress('stick'); } } else if(P.ry>-0.3) C.sUp=false;
  if(P.ry>0.6){ if(!C.sDn){ C.sDn=true; if(s==='season'||s==='mash') ckPress('stick'); } } else if(P.ry<0.3) C.sDn=false; }
/* a finger moved: stirring, it's the way it's going round (about where it's lately been, so it can stir anywhere); seasoning, up and down is a shake */
cv.addEventListener('pointermove',e=>{ if(G.scene==='cooking'&&CRF&&CRF.drag&&touches[e.pointerId]){ const p=cpos(e), d=p.y-CRF.drag.y, ch=kitLay(0,CRF.L.length).ch; if(Math.abs(d)>ch*0.55){ crfScroll(d<0?1:-1); CRF.drag.y=p.y; } return; }
  if(G.scene==='cooking'&&KIT&&!CKG&&KIT.drag&&touches[e.pointerId]){ const p=cpos(e), d=p.y-KIT.drag.y, ch=kitLay().ch; if(Math.abs(d)>ch*0.55){ kitScroll(d<0?1:-1); KIT.drag.y=p.y; } return; }      /* (the kitchen's shelf, dragged) */
  if(!CKG||G.scene!=='cooking'||CKG.st!=='go'||!touches[e.pointerId]) return; const C=CKG, s=ckStep(), p=cpos(e), id=e.pointerId;
  if(s==='stir'){ const now=performance.now(), E=C.ema&&C.ema.id===id?C.ema:(C.ema={id,x:p.x,y:p.y,t:now}), k=1-Math.exp(-Math.min(100,now-E.t)/420); E.t=now; E.x+=(p.x-E.x)*k; E.y+=(p.y-E.y)*k;
    const dx=p.x-E.x, dy=p.y-E.y; if(Math.hypot(dx,dy)>5) ckTurn(Math.atan2(dy,dx),'t'+id); }
  else if(s==='season'){ const q=C.drag[id]||(C.drag[id]={y:p.y,dir:0}), d=p.y-q.y; if(Math.abs(d)>12){ const dir=Math.sign(d); if(dir!==q.dir){ if(q.dir) ckDash(); q.dir=dir; } q.y=p.y; } } });
function updateCooking(dt){
  if(!CKG) return; const C=CKG; C.t+=dt; C.hop=Math.max(0,(C.hop||0)-dt); C.shk=Math.max(0,(C.shk||0)-dt); C.pops.forEach(p=>p.t+=dt); C.pops=C.pops.filter(p=>p.t<900);
  if(C.st==='ready'){ if(MOT.need&&performance.now()-MOT.needT>900) MOT.need=false;                /* (no tap came to ask at: started by a key) */
    if(MOT.asking||MOT.need) C.t=Math.min(C.t,200);                                              /* (an iPhone's asking if it may feel being moved: the count waits) */
    const n=C.t<CK_LEAD?0:1+Math.floor((C.t-CK_LEAD)/CK_BEAT); if(n>3) ckBegin(); else if(n!==C.cnt){ C.cnt=n; if(n) sfxAt('cook_count')>0||blip(620,0.08,0.045,'triangle'); } }
  else if(C.st==='done'&&C.t>CK_DONE){ C.i++; if(C.i>=C.steps.length) ckEnd(); else ckSetup(); }
  else if(C.st==='end'){ if(C.verdict&&!C.stamped&&C.t>1150){ C.stamped=true; sfxAt('cook_verdict'); } }
  else if(C.st==='go'){ const s=ckStep(); ckSticks(C,s); if(CKG!==C||C.st!=='go') return;
    if(s==='chop'&&C.t>CHOP_MS){ const m=C.miss||0; C.miss=0; ckFinish(C.marks.reduce((a,q)=>a+q.hit,0)/C.marks.length-m*5); }
    else if(s==='flip'){ C.ph+=dt/(560-C.n*80); C.needle=0.5+0.5*Math.sin(C.ph); if(C.t>15000) ckFinish(C.fl.reduce((a,v)=>a+v,0)/3); }
    else if(s==='stir'){ C.band=0.5+0.2*Math.sin(C.t/900)+0.07*Math.sin(C.t/370); const turned=C.dAcc; C.dAcc=0; C.rotT+=dt;
      if(C.rotT<450){ C.w+=(turned/Math.max(dt,1)*1000-C.w)*(1-Math.exp(-dt/STIR_SMOOTH)); C.v=clamp(Math.abs(C.w)/(TAU*STIR_TPS),0,1.06); C.ang+=turned; }      /* (wound round: how fast it's turning, smoothed) */
      else { C.v=clamp(C.v+(C.hold?1:-1)*dt/1150,0,1); C.w=C.v*TAU*STIR_TPS; C.ang+=C.w*dt/1000; }                                                           /* (the keys: held, faster) */
      const d=Math.abs(C.v-C.band); if(C.t>700) C.good+=(d<STIR_GOLD?1:d<STIR_NEAR?0.5:0)*dt;
      if(C.loop) C.loop.set(0.3+Math.min(1,C.v)*0.5,0.85+Math.min(1,C.v)*0.4); if(C.v>0.12&&(C.stirT-=dt*(0.5+C.v))<=0){ C.stirT=520; sfxAt('cook_stir'); } if(C.t>STIR_MS) ckFinish(C.good/(STIR_MS-700)*114); }
    else if(s==='mash'){ C.v=Math.max(0,C.v-dt/1000*(0.5+0.25*C.v)); if(C.t>900){ C.good+=(C.v>MASH_BAND[0]&&C.v<MASH_BAND[1]?1:C.v>MASH_BAND[0]-0.12&&C.v<MASH_BAND[1]+0.1?0.5:0)*dt; } if(C.t>MASH_MS) ckFinish(C.good/(MASH_MS-900)*110); }
    else if(s==='bake'){ const was=C.g; C.g+=dt/1000*0.135*C.rate*(1+0.35*Math.sin(C.t/900)); if(was<BAKE_GOLD-0.2&&C.g>=BAKE_GOLD-0.2) sfxAt('cook_smell'); if(C.g>1.12&&!C.out){ C.out=true; ckFinish(10,'over'); C.pops[C.pops.length-1].text="Burnt!"; } }
    else if(s==='season'){ C.shown+=(C.pour-C.shown)*(1-Math.exp(-dt/90)); C.grains.forEach(g=>g.t+=dt); C.grains=C.grains.filter(g=>g.t<460);
      if(!C.poured){ if(C.pour>0) C.idle+=dt; if(C.idle>SEASON_IDLE||C.pour>=1||C.t>SEASON_MS) ckSeasoned(); } } } }
function ckKey(k){ if(CRF){ crfKey(k); return; } if(!CKG){ if(KIT) kitKey(k); return; }
  if(isBack(k)){ if(CKG.st==='end') ckPress('key'); else ckStop(); return; }
  if(isOk(k)||k==='e') ckPress('key'); else if(isUp(k)) ckPress('up'); else if(isDown(k)) ckPress('down'); }
addEventListener('keyup',e=>{ if(G&&G.scene==='cooking'&&['j','enter',' ','e'].includes(keyAs((e.key||'').toLowerCase()))) ckRelease(); });      /* (a tap's and a controller's: onTouchEnd, gpUp) */
function ckTouch(x,y){ if(CRF){ crfTouch(x,y); return; } if(!CKG){ if(KIT) kitTouch(x,y); return; } const C=ckBox(); if(CKG.st!=='end'&&y>C.y+C.h+2&&y<C.y+C.h+40&&Math.abs(x-LW/2)<60){ ckStop(); return; } ckPress('tap'); }

/* ---------- drawing it ---------- */
const CK_H=336, CK_MY=172, CK_BITE=60;
const ckBiteBox=X=>({x:X.x,y:X.y+X.h+8,w:X.w,h:CK_BITE});
const ckBox=()=>{ const h=CK_H, w=Math.min(LW-24,336), H=ckRoom(); return {x:(LW-w)/2,y:Math.max(4,(H-h-8-CK_BITE)/2),w,h}; };
function drawCooking(dt){ try{ drawCookingIn(dt); } finally{ bigOff(); } }
function drawCookingIn(dt){
  updateCooking(dt); if(!CKG&&!KIT&&!CRF){ G.scene='world'; drawWorld(); return; }
  heldWorld(); wipeBuf(); ckDim(); colOn(); if(CRF){ drawCrafts(dt); return; } if(!CKG){ drawKitchen(dt); return; }
  const C=CKG, X=ckBox(), cx=LW/2, g=GOODS[C.R.id], s=C.st==='end'?null:ckStep(), by=X.y+X.h-54, live=C.st==='go'||C.st==='ready';
  panel(X.x,X.y,X.w,X.h); C.steps.forEach((q,i)=>{ const on=i<C.S.length, x=cx+(i-1)*26; b.fillStyle=on?['#ff9a8a','#b8f0a0','#ffe08a'][cookStars(C.S[i])-1]:i===C.i&&s?'rgba(255,255,255,.75)':'rgba(255,255,255,.22)'; b.beginPath(); b.arc(x,X.y+X.h-16,i===C.i&&s?5.5:4.5,0,TAU); b.fill(); });
  const mx=cx, my=X.y+CK_MY;
  if(s==='chop') ckBoard(mx,my,C); else if(s==='flip') ckPan(mx,my,C); else if(s==='stir') ckPot(mx,my,C); else if(s==='mash') ckMash(mx,my,C); else if(s==='bake') ckOven(mx,my,C); else if(s==='season') ckPour(mx,my,C);
  if(s&&live){ const bx=X.x+26, bw=X.w-52, go=C.st==='go';
    if(s==='chop'||s==='flip'||s==='stir'||s==='mash'){ b.fillStyle='#10163c'; b.beginPath(); b.roundRect(bx,by,bw,16,8); b.fill(); b.strokeStyle='rgba(200,212,255,.35)'; b.lineWidth=1; b.stroke(); }
    if(s==='chop'){ C.marks.forEach(m=>{ const x=bx+m.t/CHOP_MS*bw, past=go&&C.t>m.t+190; b.fillStyle=m.hit?(m.hit===100?'#ffe08a':'#b8f0a0'):past?'#ff9a8a':'#f4f6ff'; b.beginPath(); b.arc(x,by+8,m.hit?5:4.4,0,TAU); b.fill(); }); ckNeedle(bx+(go?clamp(C.t/CHOP_MS,0,1):0)*bw,by); }
    if(s==='mash'){ b.fillStyle='rgba(184,240,160,.45)'; b.fillRect(bx+bw*(MASH_BAND[0]-0.12)/1.1,by,bw*(MASH_BAND[1]-MASH_BAND[0]+0.22)/1.1,16); b.fillStyle='#ffd84a'; b.fillRect(bx+bw*MASH_BAND[0]/1.1,by,bw*(MASH_BAND[1]-MASH_BAND[0])/1.1,16); ckNeedle(bx+C.v/1.1*bw,by); ckClock(bx,by+20,bw,go?C.t/MASH_MS:0); }
    if(s==='flip'){ const z=(c,w)=>{ b.fillStyle=c; b.fillRect(Math.max(bx,bx+bw*(C.zone-w)),by,Math.min(bw,bw*w*2),16); }; z('rgba(184,240,160,.5)',0.13); z('#ffd84a',0.06); ckNeedle(bx+C.needle*bw,by); for(let i=0;i<3;i++){ b.fillStyle=i<C.n?'#ffe08a':'rgba(255,255,255,.25)'; b.beginPath(); b.arc(cx-16+i*16,by-12,4,0,TAU); b.fill(); } }
    if(s==='stir'){ const z=(c,w)=>{ const a=clamp(C.band-w,0,1), e=clamp(C.band+w,0,1); b.fillStyle=c; b.fillRect(bx+bw*a,by,bw*(e-a),16); }; z('rgba(184,240,160,.5)',STIR_NEAR); z('#ffd84a',STIR_GOLD); ckNeedle(bx+clamp(C.v,0,1)*bw,by); ckClock(bx,by+20,bw,go?C.t/STIR_MS:0); }
    if(s==='season'&&go&&C.pour>0&&!C.poured){ const w=86; b.fillStyle='rgba(255,255,255,.2)'; b.beginPath(); b.roundRect(cx-w/2,by+18,w,4,2); b.fill(); b.fillStyle='#b8f0a0'; b.beginPath(); b.roundRect(cx-w/2,by+18,w*clamp(C.idle/SEASON_IDLE,0,1),4,2); b.fill(); } }
  if(C.st==='end'){ const k=clamp(C.t/300,0,1); glowAt(cx,X.y+110,74*k,C.stars===3?'#ffe08a':'#a8d8ff',0.35); drawGoodIcon(b,C.R.id,cx,X.y+110,86); }
  if(C.st==='end'&&C.bite&&C.t>1500){ const B1=ckBiteBox(X), im=portraitImg(C.bite.who), h=48; rpgWin(B1); if(im){ const w=h*im.naturalWidth/im.naturalHeight; b.save(); b.beginPath(); b.roundRect(B1.x+7,B1.y+6,h,h,6); b.clip(); b.imageSmoothingEnabled=true; b.drawImage(im,B1.x+7+h/2-w/2,B1.y+6,w,h); b.restore(); } }
  if(C.st!=='end'){ b.fillStyle='rgba(16,22,60,.85)'; b.strokeStyle='rgba(200,212,255,.5)'; b.lineWidth=1.2; b.beginPath(); b.roundRect(cx-52,X.y+X.h+8,104,26,8); b.fill(); b.stroke(); }
  blit();
  if(C.st==='end'){ TS(C.made.name,cx,X.y+34,24,WIN_TXT.title,'center',true); for(let i=0;i<3;i++){ const q=clamp((C.t-250-i*260)/240,0,1); if(q>0) TS(i<C.stars?"★":"☆",cx+(i-1)*34,X.y+200,24+10*(1-q)+(i<C.stars?6:0),i<C.stars?'#ffe08a':'#7c84b0','center',true); }
    const news=C.stars>C.was&&C.stars===3?"You can always make it this well now.":C.stars>C.was&&C.was?"Your best yet!":null, note=[C.lift?"Good crops made the difference.":C.note,news].filter(Boolean).join("  ")||(C.verdict?"":C.stars===3?"Cooked just right.":"Tasty.");
    if(C.verdict&&C.t>1150){ const q=clamp((C.t-1150)/200,0,1); m.save(); m.globalAlpha=q; TSfit("“"+C.verdict+"”",cx,X.y+234,X.w-28,22+8*(1-q),C.stars===3?'#ffe08a':C.stars===2?'#b8f0a0':'#ffb0a0','center',true,0.7); m.restore(); }
    const E=wrapLines(cap(effText(goodEffect(C.stars>1?C.R.id+'_'+C.stars:C.R.id)))+".",16,X.w-28).slice(0,2), ey=X.y+(C.verdict?258:238)-(E.length>1?3:0); E.forEach((l,i)=>TS(l,cx,ey+i*13,16,WIN_TXT.good,'center')); if(note) TSfit(note,cx,ey+E.length*13+(C.verdict?9:11),X.w-28,14.5,WIN_TXT.note,'center',false,0.7);
    if(C.bite&&C.t>1500){ const B1=ckBiteBox(X), L=wrapLines(C.bite.text,16,B1.w-74).slice(0,3); L.forEach((l,i)=>TS(l,B1.x+64,B1.y+B1.h/2+6-(L.length-1)*8+i*16,16,WIN_TXT.body)); }
    if(C.t>1900&&Math.floor(G.t/400)%2===0) TS("▼",X.x+X.w-16,X.y+X.h-10,16,WIN_TXT.gold,'center'); return; }
  TS(g.name,cx,X.y+27,22,WIN_TXT.title,'center',true); TS((C.i+1)+". "+STEP_INFO[s][0](),cx,X.y+47,18,WIN_TXT.mp,'center',true);
  if(live) wrapLines(STEP_INFO[s][1](),15,X.w-36).slice(0,2).forEach((l,i)=>TS(l,cx,X.y+65+i*13,15,C.st==='ready'?WIN_TXT.body:WIN_TXT.dim,'center'));
  if(C.st==='ready'&&C.cnt>0){ const q=clamp(((C.t-CK_LEAD)%CK_BEAT)/CK_BEAT,0,1); m.save(); m.globalAlpha=1-q*q*0.6; TS(String(4-C.cnt),cx,my+22,78+26*(1-q)*(1-q),'#ffe08a','center',true); m.restore(); }
  if(s==='season'&&C.st==='go'&&C.pour>0&&!C.poured) TS("Hold still when it's enough",cx,by+13,13.5,WIN_TXT.note,'center');
  TS("Stop",cx,X.y+X.h+26,16,WIN_TXT.body,'center');
  C.pops.forEach(p=>{ const q=p.t/900; m.save(); m.globalAlpha=1-q*q; TS(p.text,cx,my-70-q*22,24,p.col,'center',true); m.restore(); }); }
function ckNeedle(x,y){ b.fillStyle='#ffffff'; b.strokeStyle='#14182e'; b.lineWidth=1.4; b.beginPath(); b.roundRect(x-2.6,y-6,5.2,28,2.6); b.fill(); b.stroke(); }
function ckClock(x,y,w,k){ b.fillStyle='rgba(255,255,255,.2)'; b.fillRect(x,y,w,3); b.fillStyle='#8ad8ff'; b.fillRect(x,y,w*clamp(k,0,1),3); }
/* (the pictures: tools/build_cook.py's, cook.webp; drawn in code till it's loaded. ckArt draws one with its (ax, ay) share at x, y) */
let IMG_COOK=null; const cookImg=()=>{ if(!IMG_COOK) IMG_COOK=fetchImg('assets/sprites/cook.webp'); return imgOk(IMG_COOK)?IMG_COOK:null; };
function ckArt(n,x,y,ax=0.5,ay=0.5,rot=0,k=1){ const im=cookImg(), r=typeof COOK_ART!=='undefined'&&COOK_ART[n]; if(!im||!r) return false; const w=r[2]/3*k, h=r[3]/3*k;
  b.save(); b.translate(x,y); if(rot) b.rotate(rot); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(im,r[0],r[1],r[2],r[3],-w*ax,-h*ay,w,h); b.restore(); return true; }
const ckLine=(w=2)=>{ b.lineWidth=w; b.strokeStyle='#2a1a12'; b.lineJoin='round'; b.lineCap='round'; };
const ckCol=()=>GOODS[CKG.R.id].col;
function ckBoard(x,y,C){ const art=ckArt('board',x,y-6); ckLine(); if(!art){ b.fillStyle='#c98a4a'; b.beginPath(); b.roundRect(x-92,y-12,184,46,8); b.fill(); b.stroke(); b.strokeStyle='rgba(90,50,20,.35)'; b.lineWidth=1.2; for(let i=0;i<3;i++){ b.beginPath(); b.moveTo(x-84,y-1+i*11); b.quadraticCurveTo(x,y-5+i*11,x+84,y+1+i*11); b.stroke(); } }
  /* each ingredient whole on the board, and in slices, leaning apart, as the knife goes through it */
  const done=C.st==='go'?clamp(C.t/CHOP_MS,0,1):C.st==='done'?1:0, kx=x-66+done*132, I=C.ings.slice(0,3), W=148/I.length, S0=Math.min(56,W*1.12), M=C.st==='ready'?[]:C.marks||[];
  I.forEach((k,j)=>{ const cx=x-74+W*(j+0.5), cuts=M.filter(m=>{ const q=x-66+m.t/CHOP_MS*132; return q>cx-S0*0.42&&q<cx+S0*0.42&&(m.hit||C.t>m.t); }).map(m=>x-66+m.t/CHOP_MS*132-cx).sort((a,z)=>a-z), E=[-S0*0.6,...cuts,S0*0.6];
    for(let q=0;q<E.length-1;q++){ const lean=(q-(E.length-2)/2)*(cuts.length?3.4:0); b.save(); b.translate(cx+lean,y-14+Math.abs(lean)*0.25); b.rotate(lean*0.012); b.beginPath(); b.rect(E[q],-S0*0.7,E[q+1]-E[q],S0*1.4); b.clip(); ckIngPic(k,0,0,S0); b.restore(); if(q){ b.strokeStyle='rgba(255,250,235,.5)'; b.lineWidth=1.1; b.beginPath(); b.moveTo(cx+lean+E[q],y-14-S0*0.3); b.lineTo(cx+lean+E[q],y-14+S0*0.3); b.stroke(); } } });
  const up=C.hop>0?Math.sin((1-C.hop/140)*Math.PI)*-2:-26; if(ckArt('knife',kx+4,y+8+up*0.8,0.62,0.95,0.95+(C.hop>0?-0.12:0))) return; b.save(); b.translate(kx,y-18+up); ckLine(1.8); b.fillStyle='#dfe6f0'; b.beginPath(); b.moveTo(-5,16); b.lineTo(-5,-34); b.quadraticCurveTo(14,-30,12,16); b.closePath(); b.fill(); b.stroke(); b.fillStyle='#6a3a20'; b.beginPath(); b.roundRect(-6,-58,9,25,3); b.fill(); b.stroke(); b.restore(); }
/* the stove's flame: a gas ring of blue tongues, gold at their tips, each from one soft picture made once (ckFlameIm) and laid on as light.
   The ring's far half is drawn before the pan ('back', with the burner under it) and its near half after, over the pan's foot ('front');
   k: how high it's burning; w: the ring's half-width */
let CK_FLAME=null;
function ckFlameIm(){ if(CK_FLAME) return CK_FLAME; const c=CK_FLAME=document.createElement('canvas'), W=48, H=112; c.width=W; c.height=H; const x=c.getContext('2d');
  const tear=(w,h,y0)=>{ x.beginPath(); x.moveTo(W/2,y0-h); x.bezierCurveTo(W/2+w*0.2,y0-h*0.6,W/2+w,y0-h*0.42,W/2+w,y0-w); x.bezierCurveTo(W/2+w,y0+w*0.15,W/2-w,y0+w*0.15,W/2-w,y0-w); x.bezierCurveTo(W/2-w,y0-h*0.42,W/2-w*0.2,y0-h*0.6,W/2,y0-h); x.closePath(); };
  const grad=(y0,h,S)=>{ const g=x.createLinearGradient(0,y0,0,y0-h); S.forEach(([o,col])=>g.addColorStop(o,col)); return g; };
  x.shadowColor='rgba(70,140,255,.9)'; x.shadowBlur=5; tear(18,98,104); x.fillStyle=grad(104,96,[[0,'rgba(46,104,255,.95)'],[0.3,'rgba(64,150,255,.85)'],[0.62,'rgba(120,196,255,.55)'],[0.84,'rgba(255,196,110,.42)'],[1,'rgba(255,150,50,0)']]); x.fill();
  x.shadowBlur=4; x.shadowColor='rgba(190,230,255,.8)'; tear(8.5,58,102); x.fillStyle=grad(102,52,[[0,'rgba(225,244,255,.95)'],[0.55,'rgba(160,220,255,.6)'],[1,'rgba(120,200,255,0)']]); x.fill(); return c; }
function ckFlame(x,y,part,k=1,w=40){ const im=ckFlameIm(), t=G.t, N=10, back=part==='back';
  if(back){ b.fillStyle='rgba(6,8,16,.5)'; b.beginPath(); b.ellipse(x,y+5,w+19,9,0,0,TAU); b.fill(); b.fillStyle='#16181f'; b.strokeStyle='#4a5266'; b.lineWidth=1.2; b.beginPath(); b.ellipse(x,y+2,w+12,7.5,0,0,TAU); b.fill(); b.stroke();
    b.strokeStyle='rgba(150,165,200,.35)'; b.lineWidth=1; b.beginPath(); b.ellipse(x,y+1,w+12,7.5,0,Math.PI*1.08,Math.PI*1.92); b.stroke(); b.fillStyle='#262a35'; b.beginPath(); b.ellipse(x,y+1,w-9,4,0,0,TAU); b.fill(); glowAt(x,y-8,w*1.6,'#3f7dff',0.24*k); glowAt(x,y-14,w*0.9,'#9fd0ff',0.12*k); }
  b.save(); b.globalCompositeOperation='lighter'; b.imageSmoothingEnabled=true;
  for(let i=0;i<N;i++){ const a=(back?Math.PI:0)+(i+0.5)/N*Math.PI, fx=x+Math.cos(a)*w, fy=y+Math.sin(a)*5, n=0.5*Math.sin(t/61+i*1.7+(back?9:0))+0.3*Math.sin(t/37+i*2.9)+0.2*Math.sin(t/113+i*0.7),
      near=back?0.74:1, h=(19+5*n)*k*near*(0.84+0.16*Math.abs(Math.sin(a))), fw=13*near;
    b.globalAlpha=back?0.6:0.95; b.save(); b.translate(fx,fy); b.transform(1,0,-0.14*Math.cos(a)+0.06*Math.sin(t/90+i*2.1),1,0,0); b.drawImage(im,-fw/2,-h+1.5,fw,h); b.restore(); }
  b.restore(); if(!back) glowAt(x,y-9,w,'#ffb868',0.07*k); }
function ckPan(x,y,C){ const fy=cookImg()?y+66:y+44, fk=1+(C.hop>0?0.45*Math.sin((1-C.hop/430)*Math.PI):0); ckFlame(x-8,fy,'back',fk,44); ckLine(2.2); if(!ckArt('pan',x-8,y+4,0.355,0.5)){ b.fillStyle='#4a3020'; b.beginPath(); b.roundRect(x+54,y+10,74,11,5); b.fill(); b.stroke(); b.fillStyle='#34383f'; b.beginPath(); b.ellipse(x-8,y+17,68,19,0,0,TAU); b.fill(); b.stroke(); b.fillStyle='#1f2228'; b.beginPath(); b.ellipse(x-8,y+13,58,13,0,0,TAU); b.fill(); }
  ckFlame(x-8,fy,'front',fk,44);
  const q=C.hop>0?1-C.hop/430:1, up=Math.sin(q*Math.PI)*64; b.save(); b.translate(x-8,y+9-up); b.rotate(q<1?q*TAU:0); b.scale(1,q<1?0.6+0.4*Math.abs(Math.cos(q*TAU)):0.5); ckLine(2); if(C.R.id==='grilledfish'&&C.ings[0]){ b.scale(1,1.3); ckIngPic(C.ings[0],0,0,82); }
  else if(C.R.id==='avotoast'){ const c=['#f0d8a0','#e0b868','#cc9440','#b87828'][Math.min(3,C.n||0)]; b.fillStyle='#8a5a2a'; b.beginPath(); b.roundRect(-32,-20,64,44,10); b.fill(); b.stroke(); b.fillStyle=c; b.beginPath(); b.roundRect(-27,-16,54,35,8); b.fill(); b.fillStyle='rgba(120,70,20,.25)'; for(const [u,v] of [[-14,-6],[4,2],[14,-9],[-6,10],[18,8]]){ b.beginPath(); b.arc(u,v,2.6,0,TAU); b.fill(); } }
  else { b.fillStyle=ckCol(); b.beginPath(); b.ellipse(0,0,33,18,0,0,TAU); b.fill(); b.stroke(); b.fillStyle='rgba(120,60,20,.45)'; for(let i=-1;i<2;i++) b.fillRect(-20+i*3,-5+i*6,38,2.4); } b.restore();
  if(C.st==='go') for(let i=0;i<3;i++){ const k=((G.t/1300)+i/3)%1; glowAt(x-28+i*20+Math.sin(G.t/300+i)*3,y-2-k*40,7+k*6,'#dfe6f0',0.16*(1-k)); } }
function ckPot(x,y,C){ const cold=COOK_COLD.includes(C.R.id), art=!!cookImg(), fy=art?y+80:y+52; if(!cold) ckFlame(x,fy,'back',1+0.12*Math.min(1,C.v||0),40); ckLine(2.2); const a=C.ang||0; if(ckArt(cold?'bowl':'pot',x,y+16)){ ckInPot(x,y,C,a,cold); if(!cold) ckFlame(x,fy,'front',1+0.12*Math.min(1,C.v||0),40); return; } b.fillStyle=cold?'#c8d8ec':'#7a2a2a'; b.beginPath(); b.moveTo(x-56,y-12); b.lineTo(x-48,y+34); b.quadraticCurveTo(x,y+46,x+48,y+34); b.lineTo(x+56,y-12); b.closePath(); b.fill(); b.stroke(); b.fillStyle=cold?'#e8f0fa':'#a04040'; b.beginPath(); b.ellipse(x,y-12,57,17,0,0,TAU); b.fill(); b.stroke(); b.fillStyle=ckCol(); b.beginPath(); b.ellipse(x,y-11,48,12.5,0,0,TAU); b.fill();
  b.strokeStyle='rgba(255,255,255,.4)'; b.lineWidth=2; for(let i=0;i<2;i++){ b.beginPath(); b.ellipse(x,y-11,22+i*14,5+i*4,0,a+i,a+i+2.2); b.stroke(); } const sx=x+Math.cos(a)*30, sy=y-11+Math.sin(a)*8; ckLine(1.8); b.save(); b.translate(sx,sy); b.rotate(0.16+Math.cos(a)*0.2); b.fillStyle='#c98a4a'; b.beginPath(); b.roundRect(-3.5,-74,7,76,3); b.fill(); b.stroke(); b.restore();
  if(!cold){ ckFlame(x,fy,'front',1,40); for(let i=0;i<4;i++){ const k=((G.t/1500)+i/4)%1; glowAt(x-30+i*20+Math.sin(G.t/400+i)*4,y-20-k*50,8+k*8,'#f0f4ff',0.18*(1-k)); } } }
/* (what's in the painted pot or bowl, under its near rim, and the spoon standing in it) */
function ckInPot(x,y,C,a,cold){ const ry=cold?y-14:y-9, rx=cold?56:46, rh=cold?13:11, sx=x+Math.cos(a)*rx*0.5, sy=ry+Math.sin(a)*rh*0.45;
  b.fillStyle=ckCol(); b.beginPath(); b.ellipse(x,ry,rx,rh,0,0,TAU); b.fill(); b.fillStyle='rgba(20,10,10,.22)'; b.beginPath(); b.ellipse(x,ry,rx,rh,0,Math.PI,TAU); b.ellipse(x,ry+2.5,rx,rh,0,TAU,Math.PI,true); b.fill();
  b.strokeStyle='rgba(255,255,255,.4)'; b.lineWidth=2; for(let i=0;i<2;i++){ b.beginPath(); b.ellipse(x,ry,20+i*14,4+i*3,0,a+i,a+i+2.2); b.stroke(); }
  b.save(); b.beginPath(); b.rect(x-120,y-130,240,sy-y+130+2.5); b.clip(); ckArt('spoon',sx,sy,0.5,0.86,0.16+Math.cos(a)*0.2); b.restore(); b.strokeStyle='rgba(255,255,255,.45)'; b.lineWidth=1.4; b.beginPath(); b.ellipse(sx,sy+1,8,2.6,0,0,TAU); b.stroke();
  if(!cold) for(let i=0;i<4;i++){ const k=((G.t/1500)+i/4)%1; glowAt(x-30+i*20+Math.sin(G.t/400+i)*4,y-20-k*50,8+k*8,'#f0f4ff',0.18*(1-k)); } }
/* seasoning: the dish itself as it stands (its pot or bowl, or its pan), the shaker over it jumping with each shake and the grains falling
   into it, and at the side a meter filling a dash at a time, with the line to stop at */
function ckPour(x,y,C){ const p=C.shown||0, go=C.st==='go', q=C.shk>0?1-C.shk/150:1, jig=C.shk>0?Math.sin(q*Math.PI):0, pan=C.steps.includes('flip'), dx=pan?x-8:x, top=pan?y+6:COOK_COLD.includes(C.R.id)?y-14:y-9;
  if(pan) ckPan(x,y,C); else ckPot(x,y,C);
  const sx=dx+(go?30:44), sy=top-(go?60:54)+jig*9, rot=go?-0.1-jig*0.22:0.95;
  (C.grains||[]).forEach(g=>{ if(g.t<0) return; const k=g.t/460, y0=top-52; b.fillStyle='rgba(255,253,240,'+(1-k*0.4)+')'; b.fillRect(dx+4-k*8+(g.o-0.5)*30,y0+k*k*(top-y0)+(g.o-0.5)*5,1.8,1.8); });
  if(!ckArt('shaker',sx,sy,0.5,0.5,rot)){ b.save(); b.translate(sx+4,sy+6); b.rotate(go?-2.1-jig*0.2:-0.5); ckLine(1.8); b.fillStyle='#c8d4e4'; b.beginPath(); b.roundRect(-11,-4,22,34,4); b.fill(); b.stroke(); b.fillStyle='#8a94a8'; b.beginPath(); b.roundRect(-11,-12,22,10,4); b.fill(); b.stroke(); b.restore(); }
  /* the meter */
  const mx=x-138, T0=y-56, H=104, W=16; b.fillStyle='#10163c'; b.strokeStyle='rgba(200,212,255,.45)'; b.lineWidth=1.2; b.beginPath(); b.roundRect(mx,T0,W,H,8); b.fill(); b.stroke();
  b.save(); b.beginPath(); b.roundRect(mx+1.5,T0+1.5,W-3,H-3,6.5); b.clip(); if(C.goal){ const gy=T0+H*(1-C.goal); b.fillStyle='rgba(184,240,160,.45)'; b.fillRect(mx,gy-H*0.08,W,H*0.16); b.fillStyle='#ffd84a'; b.fillRect(mx,gy-H*0.035,W,H*0.07); }
  b.fillStyle='rgba(250,248,236,.92)'; b.fillRect(mx+4,T0+H*(1-p),W-8,H*p); b.restore();
  if(C.goal){ const gy=T0+H*(1-C.goal); b.strokeStyle='#ffd84a'; b.lineWidth=1.6; b.beginPath(); b.moveTo(mx-5,gy); b.lineTo(mx+W+5,gy); b.stroke(); }
  b.fillStyle='#ffffff'; b.strokeStyle='#14182e'; b.lineWidth=1.2; b.beginPath(); b.roundRect(mx-4,T0+H*(1-p)-2.2,W+8,4.4,2.2); b.fill(); b.stroke(); }
/* mashing: the bowl, what's in it going soft, and the masher coming down */
function ckMash(x,y,C){ const m0=C.mushed||0, ry=y-14, rx=56, rh=13, up=C.hop>0?Math.sin((1-C.hop/130)*Math.PI)*-3:-15; if(!ckArt('bowl',x,y+16)){ ckLine(2.2); b.fillStyle='#c8d8ec'; b.beginPath(); b.ellipse(x,y+10,58,40,0,0,Math.PI); b.fill(); b.stroke(); }
  b.save(); b.beginPath(); b.ellipse(x,ry,rx,rh,0,0,TAU); b.fillStyle='rgba(30,20,20,.35)'; b.fill(); b.beginPath(); b.rect(x-rx,ry-60,rx*2,60); b.ellipse(x,ry,rx,rh,0,0,Math.PI); b.clip();
  C.ings.forEach((k,i)=>{ const n=C.ings.length, u=x+(i-(n-1)/2)*34; b.globalAlpha=1-m0*0.9; b.save(); b.translate(u,ry-6+m0*8); b.scale(1+m0*0.35,1-m0*0.55); ckIngPic(k,0,0,42); b.restore(); });
  b.globalAlpha=m0; b.fillStyle=ckCol(); b.beginPath(); b.ellipse(x,ry+2,rx*0.98,rh*0.96,0,0,TAU); b.fill(); b.fillStyle='rgba(255,255,255,.22)'; for(let i=0;i<9;i++){ b.beginPath(); b.ellipse(x-40+i*10+Math.sin(i*5)*5,ry+2+Math.sin(i*3+(C.hits||0)*0.4)*6,4.5,2,0.3,0,TAU); b.fill(); } b.restore();
  b.save(); b.beginPath(); b.rect(x-90,y-160,180,ry+7-(y-160)); b.clip(); ckArt('masher',x+Math.sin((C.hits||0)*1.3)*10,ry+6+up,0.5,1,0.12,0.78); b.restore(); }
/* the oven: the dish behind its glass, browning (CK_BAKE: a copy tinted as it goes), its glow, and smoke once it's past golden */
const CK_BAKE=document.createElement('canvas');
/* (what's in the oven, as it is before the heat: the tart's own picture from cook.webp; any other dish its item picture) */
function ckRaw(id){ if(id==='satsumatart'){ const im=cookImg(), r=typeof COOK_ART!=='undefined'&&COOK_ART.tart; return im&&r?{im,r}:null; }
  const r=SHOP_ART[GOODS[id].pic||GOODS[id].name.toLowerCase()], im=shopArtImg(); return r&&im?{im,r}:null; }
function ckBaked(g,id){ const P=ckRaw(id); if(!P) return null; const {im,r}=P, c=CK_BAKE, x=c.getContext('2d'); if(c.width!==r[2]||c.height!==r[3]){ c.width=r[2]; c.height=r[3]; }
  x.globalCompositeOperation='copy'; x.globalAlpha=1; x.drawImage(im,r[0],r[1],r[2],r[3],0,0,r[2],r[3]); x.globalCompositeOperation='source-atop';
  const gold=clamp(g/BAKE_GOLD,0,1), burn=clamp((g-BAKE_GOLD)/0.36,0,1); x.globalAlpha=(1-gold)*0.34; x.fillStyle='#fff8e8'; x.fillRect(0,0,r[2],r[3]); x.globalCompositeOperation='multiply'; x.globalAlpha=gold*gold*(id==='satsumatart'?0.8:0.3); x.fillStyle='#eaa040'; x.fillRect(0,0,r[2],r[3]); if(burn){ x.globalAlpha=burn*0.92; x.fillStyle='#4a2410'; x.fillRect(0,0,r[2],r[3]); }
  x.globalAlpha=1; x.globalCompositeOperation='destination-in'; x.drawImage(im,r[0],r[1],r[2],r[3],0,0,r[2],r[3]); return c; }
function ckOven(x,y,C){ b.save(); b.translate(x,y+8); b.scale(0.9,0.9); b.translate(-x,-y); const oy=y+2, g=C.g||0, fl=0.75+0.25*Math.sin(G.t/130)*Math.sin(G.t/71); b.fillStyle='#2a1410'; b.fillRect(x-76,oy-68,152,144); const gr=b.createRadialGradient(x,oy+60,6,x,oy+50,120); gr.addColorStop(0,'rgba(255,170,70,'+0.85*fl+')'); gr.addColorStop(1,'rgba(120,40,10,.1)'); b.fillStyle=gr; b.fillRect(x-76,oy-68,152,144);
  b.strokeStyle='rgba(30,20,20,.8)'; b.lineWidth=2; for(let i=0;i<9;i++){ b.beginPath(); b.moveTo(x-66+i*16.5,oy+34); b.lineTo(x-72+i*18,oy+44); b.stroke(); } b.beginPath(); b.moveTo(x-72,oy+38); b.lineTo(x+72,oy+38); b.stroke();
  const c=ckBaked(g,C.R.id); if(c){ const tart=C.R.id==='satsumatart', w=c.width/3, h=c.height/3*(tart?1:0.78), puff=1+clamp(g/BAKE_GOLD,0,1)*0.05; b.save(); b.translate(x,oy+40); b.scale(puff,puff); b.imageSmoothingEnabled=true; b.drawImage(c,-w/2,-h,w,h); b.restore(); }
  if(g>BAKE_GOLD-0.2) for(let i=0;i<4;i++){ const k=((G.t/1400)+i/4)%1, dark=g>BAKE_GOLD+0.1; glowAt(x-34+i*22+Math.sin(G.t/380+i)*4,oy-6-k*46,8+k*9,dark?'#8a8078':'#fff0d8',(dark?0.34:0.2)*(1-k)); }
  b.fillStyle='rgba(255,240,210,.07)'; b.beginPath(); b.moveTo(x-60,oy-62); b.lineTo(x-20,oy-62); b.lineTo(x-64,oy+70); b.lineTo(x-72,oy+70); b.lineTo(x-72,oy-20); b.closePath(); b.fill();
  if(!ckArt('oven',x,oy+1,0.5,0.5)){ b.strokeStyle='#2a2a30'; b.lineWidth=14; b.strokeRect(x-78,oy-68,156,144); } b.restore(); }
