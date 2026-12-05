/* ================================================================
   FRIENDS IN TOWN, AND CRAFTING
   - Friendship (G.hearts, save key hr: points by name). Talking to someone the first time
     each day, handing in their request and giving them a gift (once a day each) all raise it;
     every HEART_PTS is a heart, up to HEART_MAX. Each has things they love (LOVES), found out
     by giving them one (G.lovesFound); anyone likes a home-cooked dish. Shopkeepers take
     gifts in their shop (a Gift tab: giftRows); the others offer it after talking (the ask
     window, kind 'gift'). Lore > Townsfolk shows them all.
   - Crafting at Lil's (Raisin Brands, a Craft tab: CRAFTS): common pest finds and a fee make a rarer
     one (gainDrop: worn gear the first time, as if found).
   ================================================================ */
const FOLK=['Chason','Gus','Rosa',"Cap'n",'Lil','Old Pete','Milo','Doc'];
const HEART_PTS=10, HEART_MAX=5;
/* who has hearts and takes gifts: the townsfolk, and Lil's dog Bella (PETS: no requests or festivals) */
const PETS=['Bella'], hasHearts=n=>FOLK.includes(n)||PETS.includes(n);
const LOVES={Chason:['flounder','salmon','squash','avocado','satsuma'],Gus:['muscadine','honeycomb','truffle','greensstew'],
  Rosa:['violet','mtnlily','gentian','frostrose','edelweiss','sorbet'],"Cap'n":['dolphin','tarpon','stolenfry','catfish'],
  Lil:['coffee','cider','toddy','mead','wine','collar','chewball','muscadine'],'Old Pete':['chanterelle','porcini','morel','pumpkinsoup','risotto'],
  Milo:['strawberry','chewball','button','satsumatart'],Doc:['koi','satsuma','avocado','blueberry','tonic','antidote'],
  Bella:['chewball','collar']};                     /* (Bella: Tricky Woo's finds, her own kind of toys) */
/* what a pet likes instead of any home-cooked dish: what a dog would beg for (giftWorth) */
const PET_LIKES={Bella:['potpie','toadhole','sampler','feast','grilledfish','chowder','cheese','stolenfry','pretzel','salmon','catfish','trout',
  'pumpkinsoup','carrot','pumpkin','blueberry','strawberry','melon','wildberry','honeycomb']};
/* what they can't stand (a gift of one gets them nothing, and is remembered: G.hatesFound, save key hf) */
const DISLIKES={Chason:['shad','minnow','stolenfry','wine','mead','courage'],Gus:['radish','mint','paperscrap'],Rosa:['puffball','dungball','rottenegg'],
  "Cap'n":['daisy','violet','mtnlily','edelweiss','gentian','frostrose','latte','truffle'],Lil:['bun','cake','chocolate','royaljelly'],
  'Old Pete':['avocado','satsuma','lemongrass'],Milo:['collards','radish','beet'],
  Doc:['chanterelle','porcini','morel','henwoods','chewball','collar','mask','stickypaws'],
  Bella:['chocolate','muscadine','coffee','espresso','satsuma','mint']};
/* their pages in Lore > Townsfolk (loreLines, 10-menu-pause.js): who they are, where to find
   them, and a word round town about what they like (and don't). (Lil, Chason, Cap'n and Doc:
   from the art folder's people/<Name>/<name> info.txt) */
/* the Lore's Townsfolk: only those she's met (G.story.met, set the first time she talks to
   them; before that was kept, hearts mean she had), so no one's spoiled before she meets them
   and new folk can arrive later. Bella has a page too. */
const knownFolk=n=>!!(G.story.met&&G.story.met[n])||heartPts(n)>0;
const loreFolk=()=>FOLK.concat('Bella').filter(knownFolk);
function metFolk(n){ const M=G.story.met||(G.story.met={}); if(!M[n]) M[n]=G.day; }
const FOLK_INFO={
  Chason:{role:"Big Bro's Bistro",where:"Running laps round the plaza at 7 AM; the bistro 8 AM to 6 PM; the Tipsy Toad after work",
    about:"Chason Huge, the chef. Built like an ox, reads like a librarian, and looks out for you like a big brother. Once he gets talking, good luck getting away.",
    hint:"He cooks with fresh fish and fresh produce: flounder, salmon, squash, avocado, satsuma.",
    hate:"Trash fish, anything boozy, and whatever a gull has been carrying around."},
  Gus:{role:"The Tipsy Toad",where:"Behind the bar, from 6 PM",
    about:"Keeps Willowbrook's only bar. Promises to play the old piano every night, and sometimes does.",
    hint:"He makes his own wine from muscadine grapes, and goes misty-eyed over truffles.",
    hate:"Anything that tastes like toothpaste or a salad. And paperwork."},
  Rosa:{role:"Rosa's Music Shop",where:"At the music shop 8 AM to 6 PM; the Tipsy Toad in the evening",
    about:"Knows every song worth knowing and sells the sheet music for the stand at home.",
    hint:"She keeps mountain flowers pressed between the pages of her music.",
    hate:"Anything that makes a singer sneeze or a room smell."},
  "Cap'n":{role:"The Chumgrinder",where:"At the tackle shop 8 AM to 6 PM; the Tipsy Toad in the evening",
    about:"Cap'n Dolph Chumgrin captained boats for years before he settled in to sell bait. Charming, quick with a joke (and slow to stop, usually somewhere gross), almost always barefoot, and not easily grossed out.",
    hint:"The big ones make him weak at the knees, a tarpon or a dolphin most of all. He'll eat anything, the cheaper the better.",
    hate:"Flowers, and anything fancy or fussy."},
  Lil:{role:"Raisin Brands",where:"By her shop on the plaza, 8 AM to 6 PM; the Tipsy Toad in the evening",
    about:"Lillian Raisin runs the junk shop like her own yard sale, and every bit of it is sorted to her system. Sunny to start with, quick to boil over. Loves gardening, and throws a party every fall.",
    hint:"Coffee by day, a drink at the Toad by night, and anything for her dog Bella (who looks a lot like Tricky Woo, but is very well behaved, she says). She's mad about muscadines.",
    hate:"Anything too sweet. And bare feet on her floor."},
  'Old Pete':{role:"Old gardener",where:"On the plaza by day; the Tipsy Toad in the evening",
    about:"Willowbrook's oldest gardener. Full of advice, some of it true.",
    hint:"He knows every mushroom on the mountain, and how to cook it.",
    hate:"Nothing newfangled. He likes his crops the way they grew in his day."},
  Milo:{role:"Kid about town",where:"Playing on the plaza until 8 PM",
    about:"A boy with very big ideas, mostly about snakes.",
    hint:"He likes sweet things, strawberries most of all, and anything he can play with.",
    hate:"Vegetables. All of them. Especially the green ones."},
  Doc:{role:"Town doctor (a radiologist)",where:"In the shade by the house in the southwest corner of town, from early morning until 2 AM; the Tipsy Toad from 6 to 9 PM on Thursdays and Saturdays",
    about:"Doctor Mick Sleepy, the village doctor (a radiologist, really), Doc to everyone. Tall, shy and a little awkward, sure most things need an X-ray, and usually half asleep by day.",
    hint:"Good fruit and good medicine: satsumas, avocados, blueberries, a golden koi, a tonic.",
    hate:"Mushrooms, and anything to do with cats or dogs. He's allergic to most things with fur."},
  /* (not one of FOLK, but she has hearts and takes gifts: PETS) */
  Bella:{pet:true,role:"Lil's dog",where:"Wherever Lil is. Not allowed in the Tipsy Toad, so on nights out she waits by its door",
    about:"A two-year-old Schnoodle and a doggy diva, owned (and spoiled rotten) by Lil. She looks a lot like a Tricky Woo, but she's very well behaved, Lil says.",
    hint:"Treats, belly rubs and being told she's a good girl. Lil says she goes wild for fancy toys, and begs for chicken, sausages, cheese and fish.",
    hate:"Chocolate, grapes and coffee are bad for dogs, and she wrinkles her nose at anything sour or minty."},
};
const hateKnown=(name,k)=>!!(G.hatesFound&&(G.hatesFound[name]||[]).includes(k));
const heartPts=n=>(G.hearts||{})[n]||0;
const heartsOf=n=>Math.min(HEART_MAX,Math.floor(heartPts(n)/HEART_PTS));
const heartText=n=>"♥".repeat(heartsOf(n))+"♡".repeat(HEART_MAX-heartsOf(n));
function befriend(name,pts,why){
  if(!hasHearts(name)) return;
  const H=G.hearts||(G.hearts={}), was=heartsOf(name);
  H[name]=Math.min(HEART_PTS*HEART_MAX,(H[name]||0)+pts);
  if(heartsOf(name)>was) setTimeout(()=>{ say(name+" likes you more!  "+heartText(name)); sfx('level_up'); },why==='talk'?0:1400);
}
/* talking: once a day each */
function folkTalked(name){
  const D=G.daily.talked||(G.daily.talked={});
  if(D.day!==G.day){ for(const k in D) delete D[k]; D.day=G.day; }
  if(D[name]) return; D[name]=1; befriend(name,2,'talk');
}
/* ---------- gifts ---------- */
const giftedToday=n=>(G.daily.gifts&&G.daily.gifts.day===G.day&&G.daily.gifts[n]);
const giftable=()=>cropList().map(sp=>({crop:sp})).concat(goodsList().filter(k=>GOODS[k].kind!=='quest').map(k=>({good:k})));   /* (a coffee for Lil, a tonic for Doc) */
const giftKey=x=>x.crop||x.good, giftName=x=>x.crop?SPECIES[x.crop].name:GOODS[x.good].name;
function giftWorth(name,x){ const k=giftKey(x); if((LOVES[name]||[]).includes(k)) return 'love'; if((DISLIKES[name]||[]).includes(k)) return 'hate';
  if(PET_LIKES[name]) return PET_LIKES[name].includes(k)?'like':'fine';
  if(x.good&&GOODS[x.good].cooked) return 'like'; return 'fine'; }
function giveGift(name,x){
  if(giftedToday(name)){ say(name+" already got a gift today."); sfx('cant_do_that'); return false; }
  const k=giftKey(x), bag=x.crop?G.crops:G.goods; if(!(bag[k]>0)) return false;
  bag[k]--; if(bag[k]<=0) delete bag[k];
  const D=G.daily.gifts&&G.daily.gifts.day===G.day?G.daily.gifts:(G.daily.gifts={day:G.day}); D[name]=1;
  const w=giftWorth(name,x);
  if(w==='love'){ const F=G.lovesFound||(G.lovesFound={}); (F[name]||(F[name]=[])).includes(k)||F[name].push(k); }
  if(w==='hate'){ const F=G.hatesFound||(G.hatesFound={}); (F[name]||(F[name]=[])).includes(k)||F[name].push(k); }
  if(w!=='hate') befriend(name,w==='love'?8:w==='like'?5:2,'gift');
  const n=giftName(x);
  say(PETS.includes(name)?(w==='love'?name+" goes wild for the "+n+"! ♥":w==='like'?name+" wolfs down the "+n+" and wags all over.":
                           w==='hate'?name+" sniffs the "+n+" and backs away. Not for dogs!":name+" sniffs the "+n+" and wags politely.")
     :w==='love'?name+" loves the "+n+"! ♥":w==='like'?name+" is delighted with the "+n+"."
     :w==='hate'?name+" takes the "+n+"... with a polite smile. Not a favorite.":name+" thanks you for the "+n+".");
  sfx(w==='love'?'get_key_item':w==='hate'?'cant_do_that':'buy'); autoSave(); return true;
}
/* what she could give, best first: what they're known to love, then home-cooked dishes, then the rest */
const loveKnown=(name,x)=>!!(G.lovesFound&&(G.lovesFound[name]||[]).includes(giftKey(x)));
function giftOrder(name){
  const rank=x=>giftWorth(name,x)==='love'&&loveKnown(name,x)?0:hateKnown(name,giftKey(x))?3:(PET_LIKES[name]?giftWorth(name,x)==='like':x.good&&GOODS[x.good].cooked)?1:2;   /* (an unknown love or dislike doesn't give itself away) */
  return giftable().map((x,i)=>({x,i,r:rank(x)})).sort((a,z)=>a.r-z.r||a.i-z.i).map(o=>o.x);
}
/* a shop's Gift tab (its keeper's name) */
function giftRows(name){
  if(giftedToday(name)) return [];
  return giftOrder(name).map(x=>{ const w=giftWorth(name,x), known=w!=='love'||loveKnown(name,x);
    return {name:giftName(x),cost:0,art:x.crop?{crop:x.crop}:{good:x.good},count:x.crop?G.crops[x.crop]:G.goods[x.good],
      desc:"Give one to "+name+"."+(w==='love'&&known?" "+name+" loves this!":w==='hate'&&hateKnown(name,giftKey(x))?" Not one of "+name+"'s favorites.":w==='like'?(PET_LIKES[name]?" A treat a dog would beg for.":" A home-cooked dish: anyone likes that."):"")+"  "+heartText(name),
      btn:"Give",now:true,buy:()=>{ giveGift(name,x); return false; }}; });
}
/* a Gift tab with nothing in it: given one today already, or nothing to give */
const giftEmpty=(name,thanks)=>giftedToday(name)?thanks||name+" already got a gift today.":"Nothing to give yet. Crops, finds and home-cooked dishes all make nice gifts.";
/* the others: after a chat, the ask window */
let giftFor=null;
function askGift(name){ giftFor=name; ask={idx:0,top:0,kind:'gift'}; padVec={x:0,y:0}; padId=null; btnHeld=false; G.scene='ask'; }
const giftChoices=()=>[{id:'no',name:"Not now"}].concat(giftOrder(giftFor).map(x=>({id:'gift',x,name:giftName(x)})));
function drawGiftAsk(V){
  TS("A gift for "+giftFor+"?",LW/2,ASK.y+32,27,WIN_TXT.title,'center',true);
  TS(heartText(giftFor),LW/2,ASK.y+56,20,'#ff9ab8','center',true);
  TS("One a day. Everyone has favorites.",LW/2,ASK.y+76,15,WIN_TXT.note,'center');
  askEach(V,(c,j)=>{ const y=ASK.y+ASK.top+(j-ASKF)*askRow()+22;
    if(c.id==='no'){ TS(c.name,LW/2+12,y,22,WIN_TXT.title,'center',true); return; }
    const n=c.x.crop?G.crops[c.x.crop]:G.goods[c.x.good], love=giftWorth(giftFor,c.x)==='love'&&loveKnown(giftFor,c.x);
    TSfit(c.name,ASK.x+30,y,ASK.w-30-80,20,WIN_TXT.title,'left',true);       /* (clear of the ♥ and the count) */
    if(love) TS("♥",ASK.x+ASK.w-58,y,18,'#ff9ab8','right',true);            /* (one they're known to love) */
    else if(giftWorth(giftFor,c.x)==='hate'&&hateKnown(giftFor,giftKey(c.x))) TS("✕",ASK.x+ASK.w-58,y,16,'#9aa0c0','right',true);
    TS("x"+n,ASK.x+ASK.w-20,y,16,WIN_TXT.gold,'right',true); });
  const top=ask.top||0;
  if(top>0) TS("▲",LW/2,ASK.y+ASK.top-6,18,WIN_TXT.note,'center');
  if(top+ASK_FIT<askChoices().length) TS("▼",LW/2,ASK.y+askH()+4,18,WIN_TXT.note,'center');
}

/* ---------- crafting at Lil's ---------- */
const CRAFTS=[
  {make:'silverfang',  fee:120,needs:[['wolffur',6],['goathair',4]]},
  {make:'clawcharm',   fee:120,needs:[['badgerbristle',6],['tusk',2]]},
  {make:'wishbone',    fee:150,needs:[['turkeyfeather',8],['button',3]]},
  {make:'moonfeather', fee:150,needs:[['owlfeather',6],['wisp',3]]},
  {make:'mask',        fee:90, needs:[['trinket',6],['blackfeather',4]]},
  {make:'collar',      fee:90, needs:[['chewball',5],['button',4]]},
  {make:'stickypaws',  fee:110,needs:[['honeycomb',4],['bristle',4]]},
  {make:'lostring',    fee:60, needs:[['button',8]]},
  {make:'pearl',       fee:60, needs:[['shellshard',8]]},
  {make:'spoon',       fee:60, needs:[['blackfeather',6],['button',2]]},
  {make:'velvetantler',fee:150,needs:[['shedantler',4],['goathair',4]]},
  {make:'cocoon',      fee:60, needs:[['bristle',8]]},
];
const craftOk=C=>C.needs.every(([k,n])=>(G.goods[k]||0)>=n);
/* (a recipe shows once she's come across everything it takes: no spoilers) */
const seenGood=k=>!!((G.lore.found&&G.lore.found[k])||G.goods[k]>0||G.pawn[k]>0);
function craftRows(){
  return CRAFTS.filter(C=>C.needs.every(([k])=>seenGood(k))).map(C=>{ const g=GOODS[C.make], gear=(typeof DROP_GEAR!=='undefined'&&DROP_GEAR[C.make])||C.make, wear=EQUIP[gear]&&!EQUIP[gear].cost;
    const need=C.needs.map(([k,n])=>n+" "+GOODS[k].name+" ("+Math.min(G.goods[k]||0,n)+"/"+n+")").join(", ");
    return {name:g.name,cost:C.fee,art:{good:C.make},desc:"Needs "+need+"."+(wear&&!G.gear[gear]?" The first one is yours to wear.":""),
      btn:craftOk(C)?"Craft  ·  "+C.fee+"c":"Not enough yet",
      buy:()=>{ if(!craftOk(C)){ say("Not enough to make "+aOrAn(g.name)+" yet."); sfx('cant_do_that'); return false; }
        C.needs.forEach(([k,n])=>{ G.goods[k]-=n; if(G.goods[k]<=0) delete G.goods[k]; });
        gainDrop(C.make); return true; },done:"Lil made "+aOrAn(g.name)+" for you!"}; });
}
