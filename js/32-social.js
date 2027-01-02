/* ================================================================
   FRIENDS IN TOWN, AND CRAFTING
   - Friendship (G.hearts, save key hr: points by name). Talking to someone the first time
     each day, handing in their request and giving them a gift (once a day each) all raise it;
     each heart takes more than the last (HEART_STEP: 10, 20, 30, 40, 50 points), up to HEART_MAX. Each has things they love (LOVES), found out
     by giving them one (G.lovesFound); anyone likes a home-cooked dish. Shopkeepers take
     gifts in their shop (a Gift tab: giftRows); the others offer it after talking (the ask
     window, kind 'gift'). Lore > Townsfolk shows them all.
   - Crafting with Sister Colette (by the way to the church, her craft window: CRAFTS; it was Lil's
     until Dec 12, 2026): common pest finds and a fee make a rarer one (gainDrop: worn gear the
     first time, as if found).
   - Rumors from Scooter (his window's Rumors tab: rumorRows): for a few coins, something one of
     the folk she's met loves (or can't stand), found as if she'd given it.
   ================================================================ */
const FOLK=['Chason','Phil','Ginger',"Cap'n",'Lil','Gerald','Scooter','Doc','Sister Colette','Ruby'];
/* points for each heart in turn, and the points at which each is reached (HEART_AT[h]: h hearts);
   talking once a day TALK_PTS, a request handed in REQ_PTS, a gift GIFT_PTS. Loved gift and a
   talk every day: 7 a day, 22 days to the fifth heart. */
const HEART_MAX=5, HEART_STEP=[10,20,30,40,50], HEART_AT=HEART_STEP.reduce((a,n)=>a.concat(a[a.length-1]+n),[0]), HEART_TOP=HEART_AT[HEART_MAX];
const TALK_PTS=1, REQ_PTS=4;
/* who has hearts and takes gifts: the townsfolk, and Lil's dog Bella (PETS: no requests or festivals) */
const PETS=['Bella'], hasHearts=n=>FOLK.includes(n)||PETS.includes(n);
const LOVES={Chason:['flounder','salmon','squash','avocado','satsuma'],Phil:['mango','truffle','porcini','chanterelle','morel','risotto','wine','mead'],
  Ginger:['violet','mtnlily','gentian','frostrose','edelweiss','snowdrop','heronplume','sorbet'],"Cap'n":['toenail','dolphin','tarpon','stolenfry','catfish'],   /* (the Captain's Toenail: it's his, he loves getting them back: the user, Dec 12) */
 
  Lil:['coffee','cider','toddy','mead','wine','collar','chewball','muscadine'],Gerald:['chanterelle','porcini','morel','pumpkinsoup','risotto','greensstew'],
  Ruby:['pearl','irishell','cocoon','jaguarpelt','sunglasses','sanddollar','wisplight','lemonade','wine'],
  Scooter:['courage','mead','cider','steakeggs','toadhole','potpie'],Doc:['koi','satsuma','avocado','blueberry','tonic','antidote'],
  'Sister Colette':['blackfeather','locket','moonfeather','velvetantler','silverfang','wisp','ecto','sampler','whitewhale'],
  Bella:['chewball','collar']};                     /* (Bella: Tricky Woo's finds, her own kind of toys) */
/* what a pet likes instead of any home-cooked dish: what a dog would beg for (giftWorth) */
const PET_LIKES={Bella:['potpie','toadhole','sampler','feast','grilledfish','chowder','cheese','stolenfry','pretzel','salmon','catfish','trout',
  'pumpkinsoup','carrot','pumpkin','blueberry','strawberry','melon','wildberry','honeycomb']};
/* what they can't stand (a gift of one gets them nothing, and is remembered: G.hatesFound, save key hf) */
const DISLIKES={Chason:['shad','minnow','stolenfry','wine','mead','courage'],Ginger:['puffball','dungball','rottenegg','toenail'],
  "Cap'n":['daisy','violet','mtnlily','edelweiss','gentian','frostrose','latte','truffle'],Lil:['bun','cake','chocolate','royaljelly'],
  Gerald:['avocado','satsuma','lemongrass','shake'],Ruby:['dungball','toenail','bristle','footprint','stolenfry','shad','rottenegg','stinkbomb','potentchum'],Scooter:['gavel','citation'],
  'Sister Colette':['cake','lemonade','sorbet','ribbon','collar','daisy','irishell','latte'],
  Doc:['chanterelle','porcini','morel','henwoods','chewball','collar','mask','stickypaws'],
  Bella:['chocolate','muscadine','coffee','espresso','satsuma','mint']};
/* Phil can't stand fish, any fish (and any dish of it), crab most of all (HATE_MOST: his own words) */
const FISH_DISHES=['chowder','grilledfish','fishtacos','glazedsalmon','gumbo','shrimpgrits','crabcakes','whitewhale','stolenfry'];
DISLIKES.Phil=['crab','crabcakes'].concat(Object.keys(GOODS).filter(k=>GOODS[k].kind==='fish'&&k!=='crab'),FISH_DISHES.filter(k=>k!=='crabcakes'));
const GIFT_HEAD={};      /* (someone's own words on the card for a gift of these: by name, then good: 79-panama.js) */
const HATE_MOST={Phil:{keys:['crab','crabcakes'],head:"Phil backs away. A crab?!"}};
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
  Phil:{role:"The Tipsy Toad",where:"Looking round the shops by day (the bistro, Ginger's, the Chumgrinder, then Lil's stall); behind the bar from 6 PM. Some mornings he runs with Chason",
    about:"Phillip Stein, Phil to everyone, keeps the Tipsy Toad and will fill up your stein. Good at his job and at anything else he tries: athletic, sharp, and a deft hand at the piano. Quiet, with a sly grin, and a sarcastic word now and then, meant kindly.",
    hint:"Mushrooms, the earthier the better, and a good bottle. He's been heard pining for a ripe mango.",
    hate:"Fish. Any fish, cooked or not. Crabs most of all."},
  Ginger:{role:"Ginger's Music Shop · music teacher",where:"At the music shop 8 AM to 6 PM; a table at the Tipsy Toad in the evening",
    about:"Ginger Vedder plays the piano, the violin, the flute and most other things, and teaches them all. Kind, shy, and a little too serious until you know her. She can name a bird from one note.",
    hint:"She keeps wildflowers pressed between the pages of her music, and a jar of feathers by the till.",
    hate:"Anything that makes a singer sneeze or a room smell."},
  "Cap'n":{role:"The Chumgrinder",where:"At the tackle shop 8 AM to 6 PM; the Tipsy Toad in the evening",
    about:"Cap'n Dolph Chumgrin captained boats for years before he settled in to sell bait. Charming, quick with a joke (and slow to stop, usually somewhere gross), almost always barefoot, and not easily grossed out.",
    hint:"The big ones make him weak at the knees, a tarpon or a dolphin most of all. He'll eat anything, the cheaper the better.",
    hate:"Flowers, and anything fancy or fussy."},
  Lil:{role:"Raisin Brands",where:"By her shop on the plaza, 8 AM to 6 PM; the Tipsy Toad in the evening",
    about:"Lillian Raisin runs the junk shop like her own yard sale, and every bit of it is sorted to her system. Sunny to start with, quick to boil over. Loves gardening, and throws a party every fall.",
    hint:"Coffee by day, a drink at the Toad by night, and anything for her dog Bella (who looks a lot like Tricky Woo, but is very well behaved, she says). She's mad about muscadines.",
    hate:"Anything too sweet. And bare feet on her floor."},
  Gerald:{role:"Gerald's Stand · prunes skill trees",where:"At his stand on the village green by day; the Tipsy Toad every other evening; the rest of the time, his cabin up on Mount Smoky",
    about:"Gerald Baker, Old Jerry to most folks, has been gardening since before dirt was popular. Full of advice, some of it true. Lately he's taken up the drums, and the mountain has opinions.",
    hint:"He knows every mushroom on the mountain, and how to cook it.",
    hate:"Nothing newfangled. He likes his crops the way they grew in his day."},
  Scooter:{role:"Street musician",where:"About the plaza from 10 AM (Big Bro's when it rains); playing by the fountain noon to 6 PM on even days; the Tipsy Toad in the evening",
    about:"Scooter Jangles Pluckett sings, plays the dobro, and breaks any rule he thinks is silly (the HOA's especially), but never one that'd hurt anybody. Friendly with everyone, a bit of a goof, and always happy to sell you a rumor.",
    hint:"A stiff drink and a plate of meat. Liquid Courage, a steak, a pot pie.",
    hate:"Anything to do with the HOA. Gavels. Citations."},
  Doc:{role:"Town doctor (a radiologist)",where:"At his clinic, Sunshine Radiology, on the church square west of town, from early morning until 2 AM; the Tipsy Toad from 6 to 9 PM on Thursdays and Saturdays",
    about:"Doctor Mick Sleepy, the village doctor (a radiologist, really), Doc to everyone. Tall, shy and a little awkward, sure most things need an X-ray, and usually half asleep by day.",
    hint:"Good fruit and good medicine: satsumas, avocados, blueberries, a golden koi, a tonic.",
    hate:"Mushrooms, and anything to do with cats or dogs. He's allergic to most things with fur."},
  'Sister Colette':{role:"The church",where:"In the church, at her craft table, 7 AM to 7 PM (lunch at Big Bro's Bistro around noon, and Doc's clinic some afternoons); out on the church square in the evening",
    about:"Sister Colette Imperator, Sweetbay's nun. All black lace, crosses and heavy boots: you'd take her for a goth, or worse. She's really kind, into metal and alternative fashion, and loves to craft. Bring her what the pests leave behind and she'll make something of it.",
    hint:"Rare finds from the pests, the stranger the better: a ghostly locket, a moonlit feather. And anything from Big Bro's.",
    hate:"Anything too colorful or too prissy. Pink lemonade. Angel food cake. Prize ribbons."},
  Ruby:{role:"Miss Ruby's Boutique",where:"At her boutique on the beach from 8 AM; dancing at the Tipsy Toad on Friday, Songday and Holiday nights; out on the sand under the stars when it's clear",
    about:"Ruby Sephora came to the beach with a sewing machine and eleven dollars. Clothes, hair, makeup: she'll have an opinion, and she'll be right. Loves dancing, stargazing, fireflies, and a party that runs late.",
    hint:"Things that shine and things that drape: pearls, shells, silk, a good pelt. She'll take her drinks pink.",
    hate:"Anything that stains, stinks or crawled out of a bait bucket."},
  /* (not one of FOLK, but she has hearts and takes gifts: PETS) */
  Bella:{pet:true,role:"Lil's dog",where:"Wherever Lil is. Not allowed in the Tipsy Toad, so on nights out she waits by its door",
    about:"A two-year-old Schnoodle and a doggy diva, owned (and spoiled rotten) by Lil. She looks a lot like a Tricky Woo, but she's very well behaved, Lil says.",
    hint:"Treats, belly rubs and being told she's a good girl. Lil says she goes wild for fancy toys, and begs for chicken, sausages, cheese and fish.",
    hate:"Chocolate, grapes and coffee are bad for dogs, and she wrinkles her nose at anything sour or minty."},
};
const hateKnown=(name,k)=>!!(G.hatesFound&&(G.hatesFound[name]||[]).includes(k));
const heartPts=n=>(G.hearts||{})[n]||0;
const heartsAt=p=>{ let h=0; while(h<HEART_MAX&&p>=HEART_AT[h+1]) h++; return h; };
const heartsOf=n=>heartsAt(heartPts(n));
/* how far toward the next heart (0-1; 1 at the last) */
const heartFill=p=>{ const h=heartsAt(p); return h>=HEART_MAX?1:(p-HEART_AT[h])/HEART_STEP[h]; };
/* a save from when every heart was 10 points (up to 50): the same hearts, and as far toward the next */
function heartsUpgrade(H){ for(const n in H){ const p=Math.max(0,Math.min(50,H[n]||0)), h=Math.floor(p/10);
  H[n]=h>=HEART_MAX?HEART_TOP:Math.round(HEART_AT[h]+(p-h*10)/10*HEART_STEP[h]); } }
const heartText=n=>"♥".repeat(heartsOf(n))+"♡".repeat(HEART_MAX-heartsOf(n));
function befriend(name,pts,why){
  if(!hasHearts(name)) return;
  if(pts>0) pts=Math.round(pts*(1+hwPerk('hearts')));            /* (the Heartwood's Warm Welcome) */
  const H=G.hearts||(G.hearts={}), was=heartsOf(name);
  H[name]=clamp((H[name]||0)+pts,HEART_AT[was],HEART_TOP);   /* (a dislike takes points, but never a heart) */
  if(heartsOf(name)>was&&why!=='gift') setTimeout(()=>{ say(name+" likes you more!  "+heartText(name)); sfxAt('heart_up'); },why==='talk'?0:1400);   /* (a gift's card shows it: drawGiftCard) */
}
/* talking: once a day each */
function folkTalked(name){
  const D=G.daily.talked||(G.daily.talked={});
  if(D.day!==G.day){ for(const k in D) delete D[k]; D.day=G.day; }
  if(D[name]) return; D[name]=1; befriend(name,TALK_PTS,'talk');
}
/* ---------- gifts ---------- */
const giftedToday=n=>(G.daily.gifts&&G.daily.gifts.day===G.day&&G.daily.gifts[n]);
const GIFT_SPARE={Panama:['blurryphoto']};      /* (a spare of a find that's gear too, for the one who's after it: 79-panama.js) */
const giftable=n=>cropList().map(sp=>({crop:sp})).concat(goodsList().filter(k=>GOODS[k].kind!=='quest'&&GOODS[k].kind!=='wardrobe'&&(!EQUIP[k]||(GIFT_SPARE[n]||[]).includes(k))&&!GOODS[k].noGift).map(k=>({good:k})));   /* (a coffee for Lil, a tonic for Doc; never her clothes or gear, which can't be given away: the user, Dec 20) */
const giftKey=x=>x.crop||x.good, giftName=x=>x.crop?SPECIES[x.crop].name:GOODS[x.good].name;
/* and what someone's simply pleased with (not a love to be found, nor a rumor): Ginger's everyday feathers (the user, Jan 1, 2027) */
const LIKES={Ginger:['gullfeather','blackfeather','turkeyfeather','hummingbirdfeather']};
function giftWorth(name,x){ const k=giftKey(x); if((LOVES[name]||[]).includes(k)) return 'love'; if((DISLIKES[name]||[]).includes(k)) return 'hate';
  if(PET_LIKES[name]) return PET_LIKES[name].includes(k)?'like':'fine';
  if(x.good&&GOODS[x.good].cooked||(LIKES[name]||[]).includes(k)) return 'like'; return 'fine'; }
function giveGift(name,x){
  if(giftedToday(name)){ say(name+" already got a gift today."); sfxAt('cant_do_that'); return false; }
  const k=giftKey(x), bag=x.crop?G.crops:G.goods; if(!(bag[k]>0)) return false;
  bag[k]--; if(bag[k]<=0) delete bag[k]; hwAdd('gift');
  const D=G.daily.gifts&&G.daily.gifts.day===G.day?G.daily.gifts:(G.daily.gifts={day:G.day}); D[name]=1;
  const w=giftWorth(name,x);
  if(w==='love'){ const F=G.lovesFound||(G.lovesFound={}); (F[name]||(F[name]=[])).includes(k)||F[name].push(k); }
  if(w==='hate'){ const F=G.hatesFound||(G.hatesFound={}); (F[name]||(F[name]=[])).includes(k)||F[name].push(k); }
  const from=heartPts(name);
  befriend(name,GIFT_PTS[w],'gift');
  const n=giftName(x), pet=PETS.includes(name);
  giftCard={name,w,n,from,to:heartPts(name),t:0,pop:heartsOf(name)>heartsAt(from),
    head:pet?{love:name+" goes wild for it!",like:name+" wolfs it down!",fine:name+" wags politely.",hate:name+" backs away. Not for dogs!"}[w]
            :GIFT_HEAD[name]&&GIFT_HEAD[name][k]&&w!=='hate'?GIFT_HEAD[name][k]
            :w==='hate'&&GIFT_HEAD[name]&&GIFT_HEAD[name]['no_'+k]?GIFT_HEAD[name]['no_'+k]      /* (their own words for one they can't stand) */
            :w==='hate'&&HATE_MOST[name]&&HATE_MOST[name].keys.includes(k)?HATE_MOST[name].head
            :{love:name+" loves it!",like:name+" is delighted!",fine:name+" thanks you.",hate:"Not a favorite..."}[w]};
  sfxAt(w==='love'?'gift_love':w==='hate'?'gift_hate':'gift_ok'); if(name==='Panama'&&k==='blurryphoto') panamaPhoto(); autoSave(); return true;
}
/* How much a gift meant, shown over whatever's on screen for GIFT_CARD_MS: what they made of
   it, then their hearts and a bar of the points toward the next one filling up by what it
   gave (GIFT_PTS; HEART_STEP a heart), like EXP after a fight; a new heart pops in with a
   chime. Not in the way: the menus and the garden carry on under it. */
const GIFT_PTS={love:6,like:4,fine:2,hate:-2}, GIFT_CARD_MS=3400, GIFT_FILL={at:450,ms:1000};
const GIFT_TV=1.5;          /* (how much bigger the card is on a wide screen, to read from across a room) */
const GIFT_COL={love:'#ff8ab4',like:'#ffd870',fine:'#c8d4ff',hate:'#b8a0d0'};
let giftCard=null;
/* their face on the card (Dec 21), by what they made of it, where it's drawn (people/<name>/portrait <mood>.png) */
const GIFT_MOOD={Lil:{love:'lil-flustered',like:'lil-friendly',fine:'lil-friendly',hate:'lil-furious'},Doc:{love:'doc-bashful',like:'doc-grin',hate:'doc-anxious'},"Cap'n":{love:'capn-chuckle',like:'capn-grin',fine:'capn-grin',hate:'capn-concentrating'},
  Chason:{love:'chason-pumped',like:'chason-grin',fine:'chason-grin'},Phil:{love:'phil-hands-on-chin',like:'phil-grin',fine:'phil-grin'},'Sister Colette':{love:'colette-eyes-closed',like:'colette-eyes-closed'},Ginger:{love:'ginger-blush',like:'ginger-surprised'},Gerald:{love:'gerald-happy',like:'gerald-happy'},Ruby:{love:'ruby-blush',like:'ruby-happy',fine:'ruby-happy'},
  Scooter:{love:'scooter-laughing',like:'scooter-wink',fine:'scooter-wink',hate:'scooter-sheepish'},Bella:{love:'bella-playful',like:'bella-proud',fine:'bella-snooty',hate:'bella-jealous'}};
const giftFace=C=>{ const k=C.face||(GIFT_MOOD[C.name]||{})[C.w], F=FOLK_BY_NAME[C.name]; return k&&portraitImg(k)||F&&F.art&&portraitImg(F.art)||null; };
function drawGiftCard(dt){
  const C=giftCard; if(!C) return;
  /* somebody's own words can be long (FIND_WORDS): they go onto as many lines as they need, the card growing, and it stays up long enough to read them (the user, Dec 31) */
  const hb=TW(C.head,22,true)<=236, hs=hb?22:18, HL=hb?[C.head]:wrapLines(C.head,18,228), dy=(HL.length-1)*17, MS=GIFT_CARD_MS+Math.max(0,C.head.length-26)*45;
  C.t+=dt; if(C.t>MS){ giftCard=null; return; }
  const a=Math.min(1,C.t/180,(MS-C.t)/300), k=clamp((C.t-GIFT_FILL.at)/GIFT_FILL.ms,0,1), e=1-Math.pow(1-k,3);
  const pts=C.from+(C.to-C.from)*e, hearts=heartsAt(pts), full=hearts>=HEART_MAX;
  if(C.pop&&!C.popped&&hearts>heartsAt(C.from)){ C.popped=C.t; sfxAt('heart_up'); }
  const W=272, H=118+dy, X=(DRAW_W-W)/2, Y=118, bx=X+22, bw=W-44, by=Y+86+dy;
  try{ if(WIDE){ m.save(); m.translate(DRAW_W/2*SC,Y*SC); m.scale(GIFT_TV,GIFT_TV); m.translate(-DRAW_W/2*SC,-Y*SC); }          /* (a wide screen: the whole card bigger, from its top's middle) */
  m.save(); { const q=m.getTransform(); m.setTransform(SC*q.a,0,0,SC*q.d,q.e,q.f); } m.globalAlpha=a;      /* (moved down with the scene, like its words: a shop sits lower) */
  m.fillStyle='rgba(14,20,52,.92)'; m.strokeStyle='#e6eaf6'; m.lineWidth=2;
  m.beginPath(); m.roundRect(X,Y,W,H,10); m.fill(); m.stroke();
  m.fillStyle='rgba(0,0,0,.45)'; m.beginPath(); m.roundRect(bx,by,bw,12,6); m.fill();       /* the bar */
  const f=heartFill(pts);
  if(f>0){ const g=m.createLinearGradient(bx,0,bx+bw,0); g.addColorStop(0,'#ff6fa6'); g.addColorStop(1,'#ffb3d0');
    m.fillStyle=g; m.beginPath(); m.roundRect(bx,by,Math.max(12,bw*f),12,6); m.fill(); }
  m.restore();
  { const im=giftFace(C); if(im){ const q=74, fx=DRAW_W/2-q/2, fy=Y-q+3, in1=1-Math.pow(1-clamp(C.t/260,0,1),3); m.save(); { const g=m.getTransform(); m.setTransform(SC*g.a,0,0,SC*g.d,g.e,g.f); } m.globalAlpha=a; m.beginPath(); m.rect(fx-8,fy-14,q+16,q+13); m.clip();
      const iw=im.naturalWidth||im.width, ih=im.naturalHeight||im.height, w=q*iw/ih; m.imageSmoothingEnabled=true; m.drawImage(im,DRAW_W/2-w/2,fy+(1-in1)*q*0.5,w,q); m.restore(); } }
  const pop=C.popped?Math.max(0,1-(C.t-C.popped)/500):0;
  m.globalAlpha=a;
  HL.forEach((t,i)=>T(t,DRAW_W/2,Y+30+i*17,hs,GIFT_COL[C.w],'center',true));
  T("the "+C.n,DRAW_W/2,Y+50+dy,16,'#aab6e8','center');
  T("♥".repeat(hearts)+"♡".repeat(HEART_MAX-hearts),DRAW_W/2,Y+78+dy+(pop?-pop*4:0),30+pop*8,'#ff9ab8','center',true);
  const d=C.to-C.from;
  T(full&&d>=0?"best friends":d>0?"+"+d:d<0?String(d):"±0",bx+bw,Y+76+dy,16,C.w==='hate'?'#8a94c4':'#ffe08a','right',true);
  } finally{ m.globalAlpha=1; if(WIDE) m.restore(); }
}
/* what she could give, best first: what they're known to love, then home-cooked dishes, then the rest */
const loveKnown=(name,x)=>!!(G.lovesFound&&(G.lovesFound[name]||[]).includes(giftKey(x)));
/* a three-star home-cooked dish: everyone (but Bella) loves one, so it's no secret (54-cooking.js's giftWorth) */
const starLove=(name,x)=>{ const g=x.good&&GOODS[x.good]; return !!(g&&g.stars===3&&g.cooked&&!PET_LIKES[name]); };
function giftOrder(name){
  const rank=x=>giftWorth(name,x)==='love'&&loveKnown(name,x)?0:hateKnown(name,giftKey(x))?3:(PET_LIKES[name]?giftWorth(name,x)==='like':x.good&&GOODS[x.good].cooked)?1:2;   /* (an unknown love or dislike doesn't give itself away) */
  return giftable(name).map((x,i)=>({x,i,r:rank(x)})).sort((a,z)=>a.r-z.r||a.i-z.i).map(o=>o.x);
}
/* the gift window's rows (TOWN_SHOPS.gift), for someone by name: giving one closes it, and the card shows over the map */
function giftRows(name){
  if(giftedToday(name)) return [];
  return giftOrder(name).map(x=>{ const w=giftWorth(name,x), known=w!=='love'||loveKnown(name,x);
    return {name:giftName(x)+(hasStars(giftKey(x))?" "+"★".repeat(starTop(giftKey(x))):""),cost:0,art:x.crop?{crop:x.crop}:{good:x.good},count:x.crop?G.crops[x.crop]:G.goods[x.good],
      desc:"Give one to "+name+"."+(w==='love'&&!loveKnown(name,x)&&starLove(name,x)?" Cooked just right: anyone would love that.":w==='love'&&known?" "+name+" loves this!":w==='hate'&&hateKnown(name,giftKey(x))?" Not one of "+name+"'s favorites.":w==='like'?(PET_LIKES[name]?" A treat a dog would beg for.":" A home-cooked dish: anyone likes that."):""),
      btn:"Give",now:true,buy:()=>{ if(giveGift(name,x)) G.scene='world'; return false; }}; });
}
/* a Gift tab with nothing in it: given one today already, or nothing to give */
const giftEmpty=(name,thanks)=>giftedToday(name)?thanks||name+" already got a gift today.":"Nothing to give yet. Crops, finds and home-cooked dishes all make nice gifts.";
/* ---------- crafting with Sister Colette ---------- */
/* Rethought Dec 22 (the user: mostly gear of her own making, a few at each of the Heartwood's stages; the plan: drafts/crafts-draft.md). She used to make
   the pests' own rare finds out of their common ones (CRAFTS_WAS: still theirs to drop, and whatever a save had made is kept). Now: a recipe has `stage`
   (the Heartwood's, 0 Seed to 5 Ancient: it shows from then), `for` (whose it is: it shows once they've joined), `once` (gear, made a single time), and
   still shows only once she's come across all it takes (seenGood). The gear itself, and most recipes, are in 61-gear50.js (CRAFT_GEAR, CRAFTS_NEW). */
const CRAFTS_WAS=['silverfang','clawcharm','wishbone','moonfeather','mask','collar','stickypaws','lostring','pearl','spoon','velvetantler'];
const CRAFTS=[
  {make:'cocoon',      fee:60, needs:[['bristle',8]],stage:0},              /* (silk: what the sewn things take; the first is Tiny One's Silk Cape, as ever) */
  {make:'jaguarbikini',fee:250,needs:[['jaguarpelt',6],['cocoon',2]],stage:3},     /* (the only way to have it, sewn with silk: the user, Dec 15) */
];
const craftOk=C=>C.needs.every(([k,n])=>(G.goods[k]||0)>=n);
/* (a recipe shows once she's come across everything it takes: no spoilers) */
const seenGood=k=>!!((G.lore.found&&G.lore.found[k])||G.goods[k]>0||G.pawn[k]>0);
/* what she can make now, and making one (her own screen: 54-cooking.js's openCrafts; craftRows is the old shop window's, kept) */
const craftStage=()=>typeof GATES_OFF!=='undefined'&&GATES_OFF?9:typeof heartwoodStage==='function'?heartwoodStage():9;      /* (the test modes have no gates, and all her crafts: add &gates for the real thing) */
const craftList=()=>CRAFTS.filter(C=>(!C.when||C.when())&&(C.stage||0)<=craftStage()&&(!C.for||!!member(C.for))&&(C.always||C.needs.every(([k])=>seenGood(k)))&&!(C.once&&G.gear[C.make]));
const craftGear=C=>{ const g=(typeof DROP_GEAR!=='undefined'&&DROP_GEAR[C.make])||C.make; return EQUIP[g]&&!EQUIP[g].cost?g:null; };      /* (the gear a first one is kept as) */
function craftMake(C){ if(!craftOk(C)) return false; C.needs.forEach(([k,n])=>{ G.goods[k]-=n; if(G.goods[k]<=0) delete G.goods[k]; }); gainDrop(C.make); hwAdd('craft'); hwAdd('craft_'+C.make); return true; }
function craftRows(){
  return craftList().map(C=>{ const g=GOODS[C.make], gear=craftGear(C);
    const need=C.needs.map(([k,n])=>n+" "+GOODS[k].name+" ("+Math.min(G.goods[k]||0,n)+"/"+n+")").join(", ");
    return {name:g.name,cost:C.fee,art:{good:C.make},desc:"Needs "+need+"."+(gear&&!G.gear[gear]?" The first one is yours to wear.":""),
      btn:craftOk(C)?"Craft  ·  "+C.fee+"c":"Not enough yet",
      buy:()=>{ if(!craftOk(C)){ say("Not enough to make "+aOrAn(g.name)+" yet."); sfxAt('cant_do_that'); return false; } return craftMake(C); },done:"Sister Colette made "+aOrAn(g.name)+" for you."}; });
}

/* ---------- Scooter's rumors ----------
   For a few coins, something one of the folk she's met loves (RUMOR_LOVE) or can't stand
   (RUMOR_HATE) that she hasn't found out yet: the first of their list, found as if she'd given
   it (G.lovesFound, G.hatesFound), so it's marked in the gift lists and the Lore. One a day. */
const RUMOR_LOVE=40, RUMOR_HATE=25;
const RUMORS_DAY=3, rumorsLeft=()=>RUMORS_DAY-(G.daily.rumor===G.day?G.daily.rumorN||1:0), rumorToday=()=>rumorsLeft()<=0;      /* (it was one a day: the user, Dec 24) */
function rumorRows(){
  if(rumorToday()) return [];
  const L=[];
  for(const n of FOLK.concat('Bella')){
    if(n==='Scooter'||!knownFolk(n)) continue;
    const love=(LOVES[n]||[]).find(k=>!((G.lovesFound||{})[n]||[]).includes(k)&&(GOODS[k]||SPECIES[k]));
    const hate=(DISLIKES[n]||[]).find(k=>!hateKnown(n,k)&&(GOODS[k]||SPECIES[k]));
    const nm=k=>GOODS[k]?GOODS[k].name:SPECIES[k].name, art=k=>GOODS[k]?{good:k}:{crop:k};
    const found=(F,k)=>{ const M=G[F]||(G[F]={}); (M[n]||(M[n]=[])).includes(k)||M[n].push(k); G.daily.rumorN=G.daily.rumor===G.day?(G.daily.rumorN||1)+1:1; G.daily.rumor=G.day; }, more=rumorsLeft()>1?"He knows "+rumorsLeft()+" more today.":"The last one he has today.";
    if(love) L.push({name:"What "+n+" loves",cost:RUMOR_LOVE,art:{shop:'sheet music'},desc:"Scooter leans in. \"I know somethin' "+n+" is crazy about. Cost ya "+RUMOR_LOVE+" coins.\" "+more,
      btn:"Pay  ·  "+RUMOR_LOVE+"c",buy:()=>found('lovesFound',love),done:"\"Word is, "+n+" goes wild for "+howMany({type:GOODS[love]?'good':'crop',key:love},1)+". You didn't hear it from me.\""});
    if(hate) L.push({name:"What "+n+" can't stand",cost:RUMOR_HATE,art:{shop:'sheet music'},desc:"\"Wanna know what NOT to give "+n+"? "+RUMOR_HATE+" coins.\" "+more,
      btn:"Pay  ·  "+RUMOR_HATE+"c",buy:()=>found('hatesFound',hate),done:"\"Whatever you do, don't hand "+n+" "+howMany({type:GOODS[hate]?'good':'crop',key:hate},1)+". Trust me.\""});
  }
  return L;
}
