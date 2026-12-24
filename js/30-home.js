/* ================================================================
   AT HOME: the kitchen and the wardrobe (in the house, js/15-house.js)
   - The kitchen (by the stove, KITCHEN): cook dishes from what she's grown, gathered and
     caught (RECIPES: what each needs, crops by species or goods by key, or any of a kind:
     any:'fish'). Each dish is a food in her bag (GOODS, cooked:true) that does more than its
     parts. Cooking takes COOK_MIN of the day. The ask window, kind 'cook'.
   - The wardrobe (by the shelves, WARDROBE): which look she wears, whatever her gear. A
     look is unlocked by owning its clothes (OUTFITS' from); "Match my clothes" follows what
     she has on. G.look (save key lk). The ask window, kind 'wardrobe'.
   ================================================================ */
const KITCHEN={x:356,y:356}, WARDROBE={x:165,y:330};    /* (house px: by the stove on the right wall; the armoire against the west wall south of the bed, reached from the floor behind the hutch: the user, Dec 21) */
const nearKitchen=(f=1)=>G.indoors&&Math.hypot(G.player.x-KITCHEN.x,G.player.y-KITCHEN.y)<40*f;
/* (and all the floor behind the hutch, right down to it: the user, Dec 24) */
const HUTCH_BACK=[140,296,188,392], behindHutch=()=>{ const P=G.player, [x0,y0,x1,y1]=HUTCH_BACK; return G.indoors&&P.x>x0&&P.x<x1&&P.y>y0&&P.y<y1; };
const nearWardrobe=(f=1)=>G.indoors&&(behindHutch()||Math.hypot(G.player.x-WARDROBE.x,G.player.y-WARDROBE.y)<38*f);

/* ---------- cooking ---------- */
Object.assign(GOODS,{
  gardensalad:{name:"Garden Salad",      value:0, kind:'food', cooked:true, col:'#7ac85a', use:{hpAll:30}, flavor:"Crunchy, fresh and picked this morning."},
  berryjam:   {name:"Berry Jam",         value:0, kind:'food', cooked:true, col:'#c83a5a', use:{mpAll:30}, flavor:"Sweet enough to make anyone sing."},
  pumpkinsoup:{name:"Pumpkin Soup",      value:0, kind:'food', cooked:true, col:'#f08a2a', use:{hpAll:40,mpAll:15}, flavor:"Thick, golden and warm all the way down."},
  grilledfish:{name:"Grilled Fish",      value:0, kind:'food', cooked:true, col:'#d8a06a', use:{hp:60,mp:20}, flavor:"Smoky, lemony and perfectly flaky."},
  risotto:    {name:"Mushroom Risotto",  value:0, kind:'food', cooked:true, col:'#e8d8b0', use:{hpAll:35,mpAll:35}, flavor:"Creamy, earthy and stirred with patience."},
  sorbet:     {name:"Melon Sorbet",      value:0, kind:'food', cooked:true, col:'#a8e8a0', use:{mpAll:45}, flavor:"Cool, sweet and minty. A whole summer in a bowl."},
  avotoast:   {name:"Avocado Toast",     value:0, kind:'food', cooked:true, col:'#8ac84a', use:{hp:70,mp:40}, flavor:"Very fashionable. Also very filling."},
  greensstew: {name:"Hearty Greens Stew",value:0, kind:'food', cooked:true, col:'#4a7a3a', use:{hpAll:55}, flavor:"Collards, beets and a good fish, simmered all afternoon."},
  satsumatart:{name:"Honey Satsuma Tart",value:0, kind:'food', cooked:true, col:'#ffa83a', use:{revive:50,hpAll:15}, flavor:"Sunny enough to bring anyone round."},
});
const RECIPES=[
  {id:'gardensalad', needs:[['tomato',1],['radish',1],['carrot',1]]},
  {id:'berryjam',    needs:[['strawberry',2],['blueberry',1]]},
  {id:'pumpkinsoup', needs:[['pumpkin',1],['carrot',1]]},
  {id:'grilledfish', needs:[[{any:'fish'},1],['lemongrass',1]]},
  {id:'risotto',     needs:[['chanterelle',1],['porcini',1]]},
  {id:'sorbet',      needs:[['melon',1],['mint',1]]},
  {id:'avotoast',    needs:[['avocado',1],['tomato',1]]},
  {id:'greensstew',  needs:[['collards',1],['beet',1],[{any:'fish'},1]]},
  {id:'satsumatart', needs:[['satsuma',2],['honeycomb',1]]},
];
const COOK_MIN=30;
/* how many she has of an ingredient (a crop, a good, or any of a kind) */
function ingHave(k){
  if(typeof k==='object') return Object.keys(G.goods).filter(g=>GOODS[g]&&GOODS[g].kind===k.any).reduce((a,g)=>a+(G.goods[g]||0),0);
  return SPECIES[k]?G.crops[k]||0:G.goods[k]||0;
}
const ingName=k=>typeof k==='object'?"any "+k.any:SPECIES[k]?SPECIES[k].name:GOODS[k]?GOODS[k].name:k;
const canCook=R=>R.needs.every(([k,n])=>ingHave(k)>=n);
/* take n of an ingredient (any of a kind: the least valuable first) */
function ingTake(k,n){
  if(typeof k==='object'){ const L=Object.keys(G.goods).filter(g=>GOODS[g]&&GOODS[g].kind===k.any&&G.goods[g]>0).sort((a,z)=>GOODS[a].value-GOODS[z].value);
    for(const g of L){ while(n>0&&G.goods[g]>0){ G.goods[g]--; n--; } if(G.goods[g]<=0) delete G.goods[g]; } return; }
  const bag=SPECIES[k]?G.crops:G.goods; bag[k]-=n; if(bag[k]<=0) delete bag[k];
}
function cook(R){
  if(!canCook(R)){ sfxAt('cant_do_that'); say("Not enough for "+GOODS[R.id].name+" yet."); return false; }
  if(G.clock+COOK_MIN>=DAY_END){ sfxAt('cant_do_that'); say("Too late to cook. Time for bed!"); return false; }   /* (it would send her to sleep mid-recipe) */
  R.needs.forEach(([k,n])=>ingTake(k,n)); addGood(R.id);
  (G.lore.cooked||(G.lore.cooked={}))[R.id]=(G.lore.cooked[R.id]||0)+1;
  passTime(COOK_MIN); sfxAt('cook_quick')>0||sfxAt('menu_confirm');
  say("Made "+aOrAn(GOODS[R.id].name)+"! "+cap(effText(goodEffect(R.id)))+".");
  autoSave(); return true;
}
function askCook(){ ask={idx:0,top:0,kind:'cook'}; padVec={x:0,y:0}; padId=null; btnHeld=false; G.scene='ask'; }
const cookChoices=()=>RECIPES.map(R=>({id:'cook',R})).concat([{id:'no',name:"Done"}]);

/* ---------- the wardrobe ---------- */
const OUTFITS=[{id:'green',name:"Evergreen Flannel",from:'flannel',about:"Her favorite green plaid shirt."},
  {id:'red',name:"Red Flannel",from:'redflannel',about:"Red plaid over a black tank top."}];
const outfitOwned=o=>o.from==='flannel'||!!G.gear[o.from];
function askWardrobe(){ openBoutique('wardrobe','home'); }     /* (the Home Wardrobe doll screen since Dec 15: 35-boutique.js) */
const wardrobeChoices=()=>[{id:'look',look:null,name:"Match my clothes",about:"Whatever she has on in the Equip menu."}]
  .concat(OUTFITS.filter(outfitOwned).map(o=>({id:'look',look:o.id,name:o.name,about:o.about}))).concat([{id:'no',name:"Done"}]);
function pickLook(look){
  G.look=look; sfxAt('wardrobe_look')>0||sfxAt('menu_confirm');
  if(look&&typeof RED_IMG!=='undefined') Object.values(RED_IMG).forEach(im=>{ if(im.decode) im.decode().catch(()=>{}); });
  say(look?"Kaitlyn changes into the "+OUTFITS.find(o=>o.id===look).name+".":"Kaitlyn will wear whatever she has on.");
  autoSave();
}
/* the look she shows (the Red Flannel's pictures or her usual ones) */
const lookNow=()=>'green';   /* (her Red Flannel's own pictures, red flannel over a black tank, aren't used since Dec 15: the Wardrobe's red flannel tints only the flannel, 35-boutique.js) */

/* ---------- the two in the ask window ---------- */
function drawHomeAsk(V,top){
  const cookW=ask.kind==='cook';
  TS(cookW?"The kitchen":"The wardrobe",LW/2,ASK.y+32,30,WIN_TXT.title,'center',true);
  TS(cookW?"Cook something from what you've grown and found.":"Pick a look. Your gear stays the same.",LW/2,ASK.y+54,16,WIN_TXT.body,'center');
  TS(cookW?"Each takes "+COOK_MIN+" minutes. Dishes go in your bag.":"Find new clothes to unlock new looks.",LW/2,ASK.y+73,15,WIN_TXT.note,'center');
  if(top>0) TS("▲",LW/2,ASK.y+ASK.top-6,18,WIN_TXT.note,'center');
  if(top+ASK_FIT<askChoices().length) TS("▼",LW/2,ASK.y+askH()+4,18,WIN_TXT.note,'center');
  askEach(V,(c,j)=>{ const y=ASK.y+ASK.top+(j-ASKF)*askRow()+17;
    if(c.id==='no'){ TS(c.name,LW/2+12,y+9,22,WIN_TXT.title,'center',true); return; }
    if(c.id==='cook'){ const R=c.R, ok=canCook(R), g=GOODS[R.id];
      const nw=Math.min(TW(g.name,19,true),ASK.w-130);               /* (the name first; what it does in the room left, smaller or cut short) */
      TSfit(g.name,ASK.x+30,y,nw,19,ok?WIN_TXT.title:WIN_TXT.dim,'left',true);
      TSfit(cap(effText(g.use)),ASK.x+ASK.w-16,y,ASK.w-46-nw-8,13,ok?WIN_TXT.good:WIN_TXT.off,'right',false,0.75);
      const need=R.needs.map(([k,n])=>ingName(k)+" "+Math.min(ingHave(k),n)+"/"+n).join(" · ");
      TS(need,ASK.x+30,y+16,fitSize(need,14,ASK.w-50,false,10),ok?WIN_TXT.mp:WIN_TXT.bad,'left'); return; }
    const on=(c.look||null)===(G.look||null);
    TS((on?"✓ ":"")+c.name,ASK.x+30,y,20,on?WIN_TXT.good:WIN_TXT.title,'left',true);
    TSfit(c.about,ASK.x+30,y+16,ASK.w-46,14,WIN_TXT.mp,'left'); });
}
