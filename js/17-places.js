/* ================================================================
   PLACES BEYOND THE GARDEN: the town and the mountain
   Each place is a 720x720 map in garden px, seen the same way as the garden
   (G.area names it; 'garden' is the garden). Until real paintings are made,
   each map is painted here in code from its data: ground, paths, buildings,
   water and trees, all listed in PLACES below so they're easy to move or
   rename. People stand where they're listed and say their lines; some keep a
   shop (TOWN_SHOPS). The mountain has things to gather that grow back every
   day and change with the season (GOODS), and a pond to fish in.
   ================================================================ */
/* goods: things gathered or caught (G.goods), sold at the market stand; eat: like EAT */
const GOODS={
  daisy:      {name:"Wild Daisy",       value:10, kind:'forage', season:'spring', col:'#f6f0d0', flavor:"A cheerful little flower. Loves me, loves me not."},
  violet:     {name:"Wood Violet",      value:14, kind:'forage', season:'spring', col:'#9a6ad8', flavor:"Shy, purple and sweet-smelling."},
  wildberry:  {name:"Wild Strawberries",value:16, kind:'forage', season:'spring', col:'#e8433f', eat:{hp:15}, flavor:"Tiny but mighty flavorful."},
  raspberry:  {name:"Wild Raspberries", value:18, kind:'forage', season:'summer', col:'#d8406a', eat:{hp:20}, flavor:"Thorny to pick, worth every scratch."},
  mint:       {name:"Mountain Mint",    value:12, kind:'forage', season:'summer', col:'#6ad88a', eat:{mp:15}, flavor:"Clears the head like a mountain breeze."},
  chanterelle:{name:"Chanterelle",      value:26, kind:'forage', season:'fall',   col:'#f0a83a', eat:{hp:20}, flavor:"The good orange mushroom Gerald keeps talking about."},
  porcini:    {name:"Porcini",          value:32, kind:'forage', season:'fall',   col:'#8a5a2a', eat:{hp:25,mp:10}, flavor:"Plump, nutty and adored by chefs."},
  chestnut:   {name:"Chestnuts",        value:14, kind:'forage', season:'fall',   col:'#7a4a22', flavor:"Roasts beautifully on an open fire."},
  pinecone:   {name:"Pinecone",         value:8,  kind:'forage', season:'winter', col:'#8a6a3a', flavor:"Nature's little wooden ornament."},
  winterberry:{name:"Winterberries",    value:20, kind:'forage', season:'winter', col:'#d8203a', eat:{mp:20}, flavor:"Bright red cheer in the snow."},
  snowdrop:   {name:"Snowdrop",         value:24, kind:'forage', season:'winter', col:'#f4f8ff', flavor:"The first flower brave enough to face winter."},
  /* the rare flowers at the top of Mount Smoky, one for each season (SUMMIT_FLOWER) */
  mtnlily:    {name:"Alpine Lily",      value:150,kind:'forage', rare:true, season:'spring', col:'#f4a8c8', flavor:"A pink lily that only opens on the very top of the mountain, in the first warm days of spring."},
  edelweiss:  {name:"Edelweiss",        value:150,kind:'forage', rare:true, season:'summer', col:'#f4f2e6', flavor:"Woolly white stars that grow where hardly anything else will. Climbers wear them for luck."},
  gentian:    {name:"Sunset Gentian",   value:150,kind:'forage', rare:true, season:'fall',   col:'#5a6ae0', flavor:"A deep blue trumpet that blooms at the summit as the leaves turn. Bluer than the sky it grows under."},
  frostrose:  {name:"Frost Rose",       value:150,kind:'forage', rare:true, season:'winter', col:'#c8e4ff', flavor:"Petals edged in frost, blooming in the snow at the peak. It never quite thaws."},
  /* fish: power = how hard it fights; seasons it bites in (all if none); night: only after dark */
  minnow:     {name:"Minnow",           value:8,  kind:'fish', col:'#a8b8c8', power:0.5, w:4, flavor:"Small fry. Literally."},
  perch:      {name:"Yellow Perch",     value:22, kind:'fish', col:'#e8c84a', power:0.8, w:3.5, flavor:"Yellow, stripy and a little grumpy."},
  trout:      {name:"Rainbow Trout",    value:40, kind:'fish', col:'#e88aa8', power:1.1, w:3, seasons:['spring','summer'], flavor:"Shimmers like a rainbow, fights like a bulldog."},
  bass:       {name:"Largemouth Bass",  value:55, kind:'fish', col:'#5a8a4a', power:1.4, w:2, seasons:['summer','fall'], flavor:"Big mouth, bigger attitude."},
  catfish:    {name:"Catfish",          value:70, kind:'fish', col:'#6a6a5a', power:1.7, w:4, seasons:['summer','fall'], night:true, flavor:"Whiskers, mystery and midnight snacks."},
  shad:       {name:"Shad",             value:18, kind:'fish', col:'#b8c4cc', power:0.7, w:3.5, flavor:"Rich in oil, poor in brain cells. Goes well in a bucket with its 500 siblings."},
  mullet:     {name:"Mullet",           value:24, kind:'fish', col:'#8a96a0', power:0.9, w:3, seasons:['summer','fall'], flavor:"Business in the front, splashing in the back."},
  flounder:   {name:"Flounder",         value:45, kind:'fish', col:'#9a7a5a', power:1.0, w:2, seasons:['summer','fall'], flavor:"Flat as a pancake, with both eyes on one side. Rude to stare."},
  speckled:   {name:"Speckled Trout",   value:50, kind:'fish', col:'#9aa8b4', power:1.2, w:2, seasons:['spring','fall'], flavor:"Spotted all over, like it rolled in pepper."},
  salmon:     {name:"Salmon",           value:85, kind:'fish', col:'#d8786a', power:1.8, w:2.2, seasons:['fall'], flavor:"Swims a long way home every fall. Strong and stubborn."},
  croaker:    {name:"Croaker",          value:22, kind:'fish', col:'#c8b48a', power:0.8, w:3, seasons:['summer','fall'], flavor:"Grunts and croaks when you pull it in. Rude, but delicious."},
  crab:       {name:"Crab",             value:40, kind:'fish', col:'#5a7ab8', power:1.0, w:2, seasons:['summer','fall'], flavor:"Walks sideways, pinches forwards. Handle with care."},
  octopus:    {name:"Octopus",          value:75, kind:'fish', col:'#c86a8a', power:1.5, w:1.5, seasons:['spring','summer'], flavor:"Eight arms, three hearts, and zero intention of letting go."},
  tarpon:     {name:"Tarpon",           value:240,kind:'fish', where:'sea', col:'#d8e0e8', power:2.4, w:1.15, seasons:['summer'], flavor:"The silver king. Leaps like it's showing off, because it is."},
  dolphin:    {name:"Dolphin",          value:320,kind:'fish', where:'sea', col:'#8aa8c8', power:2.8, w:0.36, flavor:"...you're actually keeping this?"},
  /* the sea's own, caught off the end of the beach's dock (where:'sea'; SEA_TOO are the pond's
     that swim there too: 18-fishing.js). Pictures from real photos, Dec 12, 2026 */
  reddrum:    {name:"Red Drum",         value:65, kind:'fish', where:'sea', col:'#c8783a', power:1.6, w:2.4, seasons:['spring','summer','fall'], flavor:"A copper bruiser with a false eye on its tail to fool whatever's chasing it. It didn't fool you."},
  sheepshead: {name:"Sheepshead",       value:45, kind:'fish', where:'sea', col:'#9aa0a8', power:1.2, w:2.6, seasons:['spring','fall','winter'], flavor:"Black stripes and a mouthful of human teeth. It's smiling at you. Don't smile back."},
  pompano:    {name:"Pompano",          value:60, kind:'fish', where:'sea', col:'#d8d8a0', power:1.1, w:2, seasons:['spring','summer'], flavor:"Flat, silver and buttery. Chefs pay good money for these."},
  spanish:    {name:"Spanish Mackerel", value:35, kind:'fish', where:'sea', col:'#8ab0b8', power:1.3, w:3, seasons:['spring','summer','fall'], flavor:"Fast as a whip and spotted in gold. Gone before you see it, unless it's on your hook."},
  pufferfish: {name:"Pufferfish",       value:30, kind:'fish', where:'sea', col:'#c8b07a', power:0.7, w:2.2, flavor:"Puffed up and furious about it. Not for eating, unless you know exactly what you're doing."},
  stingray:   {name:"Stingray",         value:55, kind:'fish', where:'sea', col:'#8a7a5a', power:1.5, w:1.6, seasons:['summer','fall'], flavor:"Flat, soft and gentle, except for the business end. Shuffle your feet in the shallows."},
  tigershark: {name:"Tiger Shark",      value:400,kind:'fish', where:'sea', col:'#8a8a80', power:3, w:0.25, seasons:['summer'], flavor:"Not THE shark. A shark, though. Cap'n says you should let it go. Cap'n wants it for himself."},
  /* drops: what beaten pests leave behind (PEST_DROPS), sold at the market like forage */
  dungball:    {name:"Dung Ball",        value:3,   kind:'drop', col:'#7a5a2a', flavor:"Lovingly hand-rolled. Please wash your hands."},
  irishell:    {name:"Iridescent Shell", value:40,  kind:'drop', col:'#5ad8b0', flavor:"Shimmers green, gold and purple in the light."},
  paperscrap:  {name:"Paper Scrap",      value:4,   kind:'drop', col:'#d8c8a0', flavor:"A tiny wall from a wasp's paper house."},
  royaljelly:  {name:"Royal Jelly",      value:45,  kind:'drop', col:'#f0e08a', flavor:"Fit for a queen. Sticky for everyone else."},
  button:      {name:"Shiny Button",     value:5,   kind:'drop', col:'#c8a050', flavor:"Somebody's coat is missing this."},
  lostring:    {name:"Lost Ring",        value:60,  kind:'drop', col:'#e8c84a', flavor:"A little gold ring. Someone in town might miss it."},
  bristle:     {name:"Bristle Tuft",     value:5,   kind:'drop', col:'#8fc43a', flavor:"Don't touch the pointy end. Or any end."},
  cocoon:      {name:"Silk Cocoon",      value:50,  kind:'drop', col:'#f4f0e0', flavor:"Soft as a cloud, light as a sigh."},
  gullfeather: {name:"Gull Feather",     value:5,   kind:'drop', col:'#e8eef4', flavor:"Smells faintly of the beach, and of chips."},
  stolenfry:   {name:"Stolen Fry",       value:42,  kind:'drop', col:'#f0c84a', flavor:"Its prized possession. Somehow still warm."},
  ecto:        {name:"Ectoplasm",        value:6,   kind:'drop', col:'#bfe8e0', flavor:"Cool, wobbly and very slightly haunted."},
  locket:      {name:"Ghostly Locket",   value:70,  kind:'drop', col:'#c8d0e8', flavor:"Inside: a faded picture of someone smiling."},
  shellshard:  {name:"Shell Shard",      value:6,   kind:'drop', col:'#d88a5a', flavor:"A piece of a borrowed home."},
  pearl:       {name:"Pearl",            value:80,  kind:'drop', col:'#f4f0f8', flavor:"Round, white and worth a pretty penny."},
  blackfeather:{name:"Black Feather",    value:6,   kind:'drop', col:'#2a3a5a', flavor:"Glossy, blue-black and a little smug."},
  spoon:       {name:"Shiny Spoon",      value:60,  kind:'drop', col:'#c8ccd8', flavor:"It's been polished to a mirror shine. By a crow."},
  trinket:     {name:"Trash Treasure",   value:8,   kind:'drop', col:'#8a8f96', flavor:"One raccoon's trash is another raccoon's treasure."},
  mask:        {name:"Bandit Mask",      value:75,  kind:'drop', col:'#3a3a3a', flavor:"Tiny. Stylish. Suspicious. Tituba could wear one."},
  chewball:    {name:"Chewed Ball",      value:8,   kind:'drop', col:'#e8d84a', flavor:"Soggy, beloved and slightly flat."},
  collar:      {name:"Fancy Collar",     value:80,  kind:'drop', col:'#d84a6a', flavor:"A jewelled collar. Woo looks better without it anyway."},
  wisp:        {name:"Wisp",             value:10,  kind:'drop', col:'#8ac4f0', flavor:"A little blue flame that won't go out."},
  ribbon:      {name:"Prize Ribbon",     value:120, kind:'drop', col:'#e8c84a', flavor:"First prize, giant pumpkin division. So that's what it was about."},
  goathair:    {name:"Goat Hair",        value:8,   kind:'drop', col:'#d8d0c0', flavor:"Itchy, warm and very well travelled."},
  bell:        {name:"Mountain Bell",    value:85,  kind:'drop', col:'#c8a050', flavor:"Rings sweetly with every step."},
  tusk:        {name:"Tusk",             value:12,  kind:'drop', col:'#f0e8d0', flavor:"Curved, chipped and still a bit muddy."},
  truffle:     {name:"Truffle",          value:130, kind:'drop', col:'#5a4030', flavor:"The boar's favorite snack. Chefs pay a fortune for these."},
  bearfur:     {name:"Bear Fur",         value:15,  kind:'drop', col:'#2e2a2a', flavor:"A thick, warm tuft. Smells like the woods."},
  honeycomb:   {name:"Honeycomb",        value:45,  kind:'drop', col:'#f0b030', eat:{hp:15,mp:15}, flavor:"Dripping with wild honey. The bear won't miss it. Probably."},
  /* the beach's and the Deeper Woods' (Dec 15; the rare ones are gear too, see EQUIP; the jaguar's pelt is in 26-items.js) */
  sanddollar:  {name:"Sand Dollar",      value:14,  kind:'drop', col:'#e8dcc0', flavor:"A flat white shell with a star on it. Not legal tender. Lil checked."},
  ghostlyclaw: {name:"Ghostly Claw",     value:160, kind:'drop', col:'#d8e8f0', flavor:"A ghost crab's claw, pale and light as a breath. Tituba keeps batting at it."},
  heronplume:  {name:"Heron Plume",      value:16,  kind:'drop', col:'#8a9ab8', flavor:"A long, wispy blue-grey plume."},
  stillwater:  {name:"Stillwater Charm", value:170, kind:'drop', col:'#a08060', flavor:"A heron standing on one leg, carved in wood. Fish seem to like it."},
  jellyblob:   {name:"Jelly Blob",       value:16,  kind:'drop', col:'#a8c8f0', flavor:"Wobbles when you walk. Wobbles when you don't."},
  jellycharm:  {name:"Moon Jelly Charm", value:180, kind:'drop', col:'#a8b8f0', flavor:"A tiny moon jellyfish in glass. It glows a little in the dark."},
  pelicanpouch:{name:"Pelican Pouch",    value:20,  kind:'drop', col:'#c8925a', flavor:"Leathery, stretchy and tied with string. Holds a surprising amount of fish."},
  sunglasses:  {name:"Lost Sunglasses",  value:170, kind:'drop', col:'#2a2a3a', flavor:"Good ones, too. Somebody's squinting all the way home."},
  moltedshell: {name:"Molted Shell",     value:22,  kind:'drop', col:'#a87848', flavor:"A whole horseshoe crab, minus the horseshoe crab."},
  carapace:    {name:"Ancient Carapace", value:230, kind:'drop', col:'#6a4a28', flavor:"Heavy, bronze-dark and older than trees. Tex wants to try it on."},
  toenail:     {name:"Captain's Toenail",value:1,   kind:'drop', col:'#e0d080', flavor:"Huge, yellow and still sharp. There's only one man this could belong to."},
  giantclaw:   {name:"Giant Claw",       value:120, kind:'drop', col:'#3a6ab0', flavor:"A blue claw as long as your arm. It twitched. It definitely twitched."},
  crabcrown:   {name:"Crab King's Crown",value:320, kind:'drop', col:'#e8c050', flavor:"A gold crown shaped like a crab's shell. Heavy is the head."},
  sharktooth:  {name:"Shark Tooth",      value:600, kind:'drop', col:'#2a2a30', flavor:"As big as your hand. There were a lot more where this came from."},
  sunrosette:  {name:"Sun Rosette",      value:260, kind:'drop', col:'#e8c050', flavor:"A gold medallion stamped with a jaguar's rosette."},
  pantherwhisker:{name:"Panther Whisker",value:34,  kind:'drop', col:'#f0f0f0', flavor:"A long white whisker. It still twitches when something's near."},
  shadowclaw:  {name:"Shadow Claw",      value:260, kind:'drop', col:'#2a2a3a', flavor:"A black claw that seems to drink the light. Tituba wants it badly."},
  shedskin:    {name:"Shed Skin",        value:30,  kind:'drop', col:'#d8b890', flavor:"A papery snakeskin, all in one piece. Creepy and beautiful."},
  copperheadfang:{name:"Copperhead Fang",value:250, kind:'drop', col:'#c07040', flavor:"A curved coppery fang. Ivy hisses at it, then wants it."},
  turtlescute: {name:"Turtle Scute",     value:36,  kind:'drop', col:'#6a7a4a', flavor:"A plate of an old turtle's shell, ridged and mossy."},
  oldsnapper:  {name:"Old Snapper's Shell",value:280,kind:'drop',col:'#5a6a3a', flavor:"A whole ridged shell. Tex looks at it with great respect."},
  featherjar:  {name:"Night Jar",        value:32,  kind:'drop', col:'#8a7058', flavor:"A glass jar stuffed with mottled brown feathers. A nightjar, get it?"},
  chuckswill:  {name:"Chuck's Will",     value:270, kind:'drop', col:'#e8d8b0', flavor:"A rolled parchment with a wax seal. Chuck left everything to whoever found this."},
  wisplight:   {name:"Wisp Light",       value:38,  kind:'drop', col:'#8ae8d8', flavor:"A little floating ball of blue-green light. It follows you around."},
  lanterncharm:{name:"Lantern Charm",    value:290, kind:'drop', col:'#e8c070', flavor:"A tiny lantern on a chain. Its light never goes out, and never leads you wrong."},
  /* the Deep Forest's (silverfang, wishbone, clawcharm, moonfeather: gear too, see EQUIP) */
  wolffur:     {name:"Wolf Fur",         value:16,  kind:'drop', col:'#8a8a90', flavor:"Grey, thick and full of burrs."},
  silverfang:  {name:"Silver Wolf Fang", pic:'silver fang', value:220, kind:'drop', col:'#d8dce4', flavor:"A wolf's fang with a strange silver shine. Ivy keeps eyeing it."},
  turkeyfeather:{name:"Turkey Feather",  value:12,  kind:'drop', col:'#8a5a3a', flavor:"Striped and stiff. Still smells smug."},
  wishbone:    {name:"Golden Wishbone",  value:260, kind:'drop', col:'#e8c050', flavor:"Shines like it already knows what you'll wish for."},
  puffball:    {name:"Puffball Spores",  value:14,  kind:'drop', col:'#c8b89a', flavor:"Don't sneeze. Don't."},
  morel:       {name:"Morel",            value:140, kind:'drop', col:'#a08050', eat:{mp:40}, flavor:"A prized forest mushroom. Chefs adore it, and it clears the head."},
  badgerbristle:{name:"Badger Bristles", value:16,  kind:'drop', col:'#6a6a6a', flavor:"Stiff enough to scrub a pot. Or a bad attitude."},
  clawcharm:   {name:"Claw Charm",       value:240, kind:'drop', col:'#e8e0c8', flavor:"A badger's claw on a cord. Wearing it makes you braver than is wise."},
  owlfeather:  {name:"Owl Feather",      value:18,  kind:'drop', col:'#a08060', flavor:"Soft as a whisper. Makes no sound at all when it falls."},
  moonfeather: {name:"Moonlit Feather",  value:280, kind:'drop', col:'#c8d8ff', flavor:"Glows faintly when the moon is up."},
  shedantler:  {name:"Shed Antler",      value:24,  kind:'drop', col:'#d8c8a8', flavor:"The moose won't need it. It's growing a bigger one."},
  velvetantler:{name:"Velvet Antler",    value:300, kind:'drop', col:'#b89878', flavor:"Still fuzzy. Worth a fortune to the right buyer."},
  footprint:   {name:"Plaster Footprint",value:60,  kind:'drop', col:'#e8e4dc', flavor:"A cast of an enormous foot. Size 31. Wide."},
  blurryphoto: {name:"Blurry Photo",     value:500, kind:'drop', col:'#8a8a7a', flavor:"Definitely Bigfoot. Or a bush. But definitely Bigfoot."},
  citation:    {name:"Citation",         value:2,   kind:'drop', col:'#f4f4f4', flavor:"For excessive gardening. Frame it."},
  gavel:       {name:"Gavel",            value:200, kind:'drop', col:'#8a5a2a', flavor:"The symbol of his power. It's very small."},
  koi:        {name:"Golden Koi",       value:180,kind:'fish', col:'#ffb02a', power:2.1, w:0.85, flavor:"A living treasure. Rumored to grant wishes (it doesn't)."},
  /* food and drink bought in town or at the stall: kept until used (not sold back).
     use: hp/mp for whoever has it, hpAll/mpAll for the whole party (each a share, %, of their max,
     like a forage's eat), coffee: ms of speed */
  coffee:     {name:"Coffee",           value:0,  kind:'food', drink:true, col:'#6a3a1a', use:{coffee:120000}, flavor:"Liquid motivation."},
  tea:        {name:"Herbal Tea",       value:0,  kind:'food', drink:true, col:'#8ac86a', use:{mpAll:20}, flavor:"Calming herbs, steeped with care."},
  bun:        {name:"Honey Bun",        value:0,  kind:'food', col:'#e8b04a', use:{hpAll:20}, flavor:"Sticky, sweet and a little bit glazed. Chason's secret is more butter."},
  cider:      {name:"Mug of Cider",     value:0,  kind:'food', drink:true, col:'#d8902a', use:{hpAll:20,mpAll:10}, flavor:"Hot spiced apple cider from the Tipsy Toad. Warms you right down to your boots."},
  toddy:      {name:"Hot Toddy",        value:0,  kind:'food', drink:true, col:'#c86a2a', use:{mpAll:25}, flavor:"Honey, lemon and a little something. Phil swears it cures everything."},
};
/* everything she has, in a sensible order (the user, Dec 21: it looked random): by kind (food, drink, supplies, forage, fish, finds,
   key things, clothes), then by what it does (HP, MP, both, everyone, cures, revives, for fights, the rest, nothing), then by worth; a
   dish's better ones (★★, ★★★) just after it. Every list of goods (the bag, shops' Sell tabs, gifts, fights' items) goes by it. */
const GOOD_KIND_RANK={food:0,supply:2,forage:3,fish:4,drop:5,quest:6,wardrobe:7};
function goodDoes(k){ const e=goodEffect(k); if(!e) return 9;
  if(e.revive) return 5; if(e.cure&&!e.hp&&!e.mp&&!e.hpAll&&!e.mpAll) return 4; if(e.hpAll||e.mpAll) return 3;
  if(e.hp&&e.mp) return 2; if(e.mp) return 1; if(e.hp) return 0;
  if(e.foe||e.foeAll||e.guard||e.guardAll||e.fire||e.fireAll) return 6; return 7; }
let GOOD_IX=null;
const goodIx=k=>{ if(!GOOD_IX||!(k in GOOD_IX)){ GOOD_IX={}; Object.keys(GOODS).forEach((q,i)=>GOOD_IX[q]=i); } return GOOD_IX[k]; };
function goodOrder(a,z){ const A=GOODS[a], Z=GOODS[z], ka=GOOD_KIND_RANK[A.kind]??8, kz=GOOD_KIND_RANK[Z.kind]??8;
  if(ka!==kz) return ka-kz;
  if(A.kind==='food'&&!!A.drink!==!!Z.drink) return A.drink?1:-1;
  if(A.kind==='wardrobe') return goodIx(a)-goodIx(z);   /* (clothes as the Wardrobe lists them) */
  const ba=A.base&&GOODS[A.base]?A.base:a, bz=Z.base&&GOODS[Z.base]?Z.base:z;
  if(ba===bz) return (A.stars||1)-(Z.stars||1);
  return goodDoes(ba)-goodDoes(bz)||(GOODS[ba].value||0)-(GOODS[bz].value||0)||GOODS[ba].name.localeCompare(GOODS[bz].name); }
const goodsList=()=>Object.keys(GOODS).filter(k=>G.goods[k]>0).sort(goodOrder);
const sellGoods=()=>goodsList().filter(k=>!boughtGood(k)&&GOODS[k].kind!=='quest'&&GOODS[k].kind!=='wardrobe');   /* (nor her Wardrobe's clothes: 35-boutique.js) */   /* quest things are kept, and bought ones (26-items.js) */
/* the ones with no use but selling (nothing to eat or drink): Sell all unusable */
const uselessGoods=()=>sellGoods().filter(k=>['trinkets','equip'].includes(goodCat(k)));      /* (trinkets, and spares of gear she has: not Sister Colette's materials: the user, Dec 24) */
const addGood=(k,n)=>{ G.goods[k]=(G.goods[k]||0)+(n||1); };
const goodsPrice=k=>Math.round(GOODS[k].value*(yardOn('arch')?1.15:1));

/* ---------- the places ----------
   ground/path colours; rects [x,y,w,h]; houses {x,y,w,h,roof,name}; exits back home;
   people {name,x,y,col,hair,lines,shop}; gather spots [x,y]; pond {x,y,rx,ry}. */
const PLACES={
  /* the town follows its paintings (maps/town_<season>). Its walls are painted in the art
     folder's maps/town_collision (black = blocked; built into assets/sprites/
     town_collision.png); blocks [x,y,w,h] are only used until that has loaded */
  town:{name:"Sweetbay", ground:'#8fbf6a', path:'#d8c8a0',
    paths:[[180,280,360,260],[440,520,120,200]], plaza:{x:360,y:400,r:150}, fountain:{x:362,y:374,r:40},
    houses:[], trees:[],
    blocks:[[0,0,190,245],[175,0,170,190],[345,0,110,105],[495,30,160,200],[650,0,70,250],[610,255,95,65],
            [0,245,100,260],[585,470,135,150],[0,560,330,160],[0,500,60,60],[240,530,120,60],[370,630,110,90],
            [620,620,100,100],[660,330,60,140]],
    exits:[{x:612,y:712,r:42,to:'garden',label:"Back to the garden"}],          /* where the road leaves, bottom right */
    /* doors into the buildings (where she stands to go in, with A); hours: TOWN_HOURS */
    doors:[{x:156,y:226,to:'cafe'},{x:258,y:204,to:'music'},{x:525,y:230,to:'fishshop'},{x:420,y:108,to:'bar'}],
    arrive:{garden:{x:556,y:640,dir:0}, cafe:{x:156,y:232,dir:4}, music:{x:258,y:210,dir:4},
            fishshop:{x:525,y:236,dir:4}, bar:{x:420,y:116,dir:4}},
    /* the townsfolk all come and go by their own day (FOLK_PEOPLE, 33-folk.js) */
    people:[]},
  /* Inside the town's buildings: painted rooms (maps/<room> in the art folder; since Dec 13,
     2026 a square painting of the room seen from above with its walls cut away, 600 world
     px square), with walls (maps/<room>_collision) and a doorway back out at the bottom
     (maps/<room>_transitions). The shopkeepers stand by their counters (reach: across one).
     Until a painting loads, or without one, a plain room is drawn (room: floor and wall
     colours, wall: how deep the back wall is). */
  cafe:{name:"Big Bro's Bistro", room:true, w:600, h:600, floor:'#b88a5a', wallCol:'#e8d0a8', wall:283,
    exits:[{x:300,y:479,r:44,to:'town',label:"Back outside"}], arrive:{town:{x:300,y:454,dir:0}},
    people:[]},                                                 /* (Chason, behind the counter: 33-folk.js) */
  music:{name:"Ginger's Music Shop", room:true, w:600, h:600, floor:'#8a5a4a', wallCol:'#d8c8e8', wall:283,
    exits:[{x:300,y:479,r:44,to:'town',label:"Back outside"}], arrive:{town:{x:300,y:454,dir:0}},
    people:[]},                                                 /* (Ginger, behind the counter: 33-folk.js) */
  fishshop:{name:"The Chumgrinder", room:true, w:600, h:600, floor:'#7a8a8a', wallCol:'#c8d8d8', wall:283,
    exits:[{x:300,y:479,r:44,to:'town',label:"Back outside"}], arrive:{town:{x:300,y:454,dir:0}},
    people:[]},                                                 /* (Cap'n Dolph, behind the counter: 33-folk.js) */
  /* the church and Doc's clinic, off the church square: open all hours (doorOpen) */
  church:{name:"Sweetbay Church", room:true, w:600, h:600, floor:'#8a8478', wallCol:'#b8b0a0', wall:250, quiet:true,
    exits:[{x:300,y:479,r:44,to:'square',label:"Back outside"}], arrive:{square:{x:300,y:454,dir:0}}, people:[]},
  clinic:{name:"Sunshine Radiology", room:true, w:600, h:600, floor:'#a8784a', wallCol:'#e8dcc0', wall:250, quiet:true,
    exits:[{x:300,y:479,r:44,to:'square',label:"Back outside"}], arrive:{square:{x:300,y:454,dir:0}}, people:[]},
  /* the bar opens at 6 PM, when the shops close: some of the townsfolk come here */
  bar:{name:"The Tipsy Toad", room:true, w:600, h:600, floor:'#5a3a2a', wallCol:'#7a4a3a', wall:283,
    exits:[{x:300,y:479,r:44,to:'town',label:"Back outside"}], arrive:{town:{x:300,y:454,dir:0}},
    people:[]},                                                 /* (Phil, behind the bar, and the regulars: 33-folk.js) */
  /* Mount Smoky (maps/mountain_<season>): a trail winds up from the garden at the
     bottom to the rocky top, a meadow beside it and a stream down the right side to fish
     in. Its walls come from the painting (assets/sprites/mountain_collision.png). */
  mountain:{name:"Mount Smoky", ground:'#7aa85a', path:'#c8b48a', w:1080, h:1446,
    paths:[[400,1200,150,246],[360,900,140,320],[330,600,130,320],[380,300,130,320],[440,120,120,200]],
    pond:{x:900,y:1050,rx:75,ry:150}, trees:[],
    exits:[{x:478,y:1446,r:50,to:'garden',label:"Back to the garden"}],
    arrive:{garden:{x:478,y:1360,dir:0}},
    gather:[[382,838],[662,146],[802,1318],[846,618],[446,462],[726,962],[214,1138],[506,1182],[586,678],
            [714,406],[198,674],[450,234],[378,1034],[566,866],[806,1130],[750,778],[390,626],[666,1222]],
    people:[]},
  /* the Deep Forest (maps/forest_<season>, repainted Dec 14), up the mountain trail past the dark
     pines: two trails up through the big trees, its pests roaming (FOREST_POOL); the right-hand
     trail goes on past the big roots to the Deeper Woods. One painting for now, used all year;
     its first walls traced by tools/new_places.py */
  forest:{name:"Deep Forest", ground:'#3a5a2a', path:'#c8a878', w:640, h:640,           /* (1152 until Dec 14: zoomed out so she's her size by its trees) */
    paths:[], trees:[], exits:[], arrive:{mountain:{x:278,y:606,dir:0},garden:{x:278,y:606,dir:0},deepwoods:{x:289,y:250,dir:4}}, people:[]},
  /* the Deeper Woods (maps/deepwoods/, Dec 14), past the Deep Forest: the trail over the creek's
     stepping stones up to the den in the rocks (Bigfoot's, to come); its pests are still to make */
  deepwoods:{name:"Deeper Forest", ground:'#2a4a2a', path:'#b89868', w:640, h:640,
    paths:[], trees:[], exits:[], arrive:{forest:{x:283,y:600,dir:0}}, people:[]},
  /* the dune trail (maps/dune trail/, Dec 14), between the garden and the beach: pines and
     palmettos, the boardwalk past the lake, then the dunes (the trail's pests, to come) */
  trail:{name:"Dune Trail", ground:'#c8b888', path:'#e0d0a8', w:540, h:720,               /* (she's about half again as tall as its bench) */
    paths:[], trees:[], exits:[], arrive:{garden:{x:102,y:45,dir:4},beach:{x:280,y:680,dir:0}}, people:[]},
  /* the graveyard (maps/graveyard/, Dec 14), up the church square's top path into the woods:
     the old stone walls round the willow; its spooky painting (graveyard_spooky) waits for the
     event that turns it */
  graveyard:{name:"Graveyard", ground:'#6a8a4a', path:'#b8a078', w:720, h:720,
    paths:[], trees:[], exits:[], arrive:{square:{x:480,y:680,dir:0}}, people:[]},
  /* the new places (Dec 18; the plan: drafts/world-expansion-draft.md), their walls, ways out and props by
     tools/scene_maps.py: the Back Lane behind the village's houses, round the old well (the graveyard's east side to
     the village's street past the Tipsy Toad); Bigfoot's Den, the cave at the top of the Deeper Woods; the swamp, off
     the dune trail's east side, toward the beach. Their pests and the Heartwood's gates are to come. */
  backlane:{name:"The Back Lane", ground:'#8a7a5a', path:'#b8a888', w:1244, h:700,
    paths:[], trees:[], exits:[], arrive:{graveyard:{x:40,y:400,dir:2}, town:{x:1200,y:515,dir:6}}, people:[]},
  den:{name:"Bigfoot's Den", cave:true, ground:'#6a604c', path:'#9a8a6a', w:720, h:960,
    paths:[], trees:[], exits:[], arrive:{deepwoods:{x:360,y:880,dir:0}}, people:[]},
  swamp:{name:"Cypress Slough", ground:'#5a6a3a', path:'#9a8060', w:1244, h:700,
    paths:[], trees:[], exits:[], arrive:{trail:{x:45,y:365,dir:2}, cove:{x:1110,y:670,dir:0}}, people:[]},
  /* Bayside Park (maps/bayside/, Dec 26, the user's idea): off the church square's west path, a quiet place by the bay under the live oaks,
     its dock going out to a shelter, where she can fish (the user). No pests. One painting, tinted for the seasons (TINTED) */
  bayside:{name:"Bayside Park", ground:'#7aa85a', path:'#dcc79c', w:1244, h:700,
    pond:{x:104,y:412,rx:56,ry:26,oval:[43,453,34,15]}, sea:true, bay:true,             /* (off the shelter at the dock's end: the bay's own fish, 18-fishing.js) */
    paths:[], trees:[], exits:[], arrive:{square:{x:1176,y:370,dir:6,by:[{at:424,x:1176,y:370,dir:6,fixed:true},{at:690,x:1172,y:682,dir:6,fixed:true}]}}, people:[]},
  /* Bottlenose Cove (maps/cove/, Dec 18), east of the slough: its trail forks to the sea cave and round to the beach. One
     painting, tinted for each season (tools/cove_seasons.py); its walls and props tools/cove_map.py's, its water 28-water.js's */
  cove:{name:"Bottlenose Cove", ground:'#7a9a4a', path:'#f0d8a0', w:1244, h:700,
    paths:[], trees:[], exits:[], arrive:{swamp:{x:60,y:185,dir:2}, beach:{x:60,y:630,dir:1}}, people:[]},
  /* Miss Ruby's boutique (maps/boutique/, Dec 14), in the house on the beach: by the mirror and
     the changing curtain she tries on outfits (35-boutique.js: dress, openBoutique); Miss Ruby
     herself is still to come */
  boutique:{name:"Miss Ruby's Boutique", room:true, w:600, h:600, floor:'#d8c0a0', wallCol:'#f0e4d0', wall:250,
    exits:[{x:300,y:479,r:44,to:'beach',label:"Back outside"}], arrive:{beach:{x:300,y:454,dir:0}},
    dress:{x:172,y:282,r:38}, people:[]},       /* (its changing booth: CHANGE_SPOTS, 35-boutique.js; Ruby, behind the counter: 33-folk.js) */
  /* Gerald's house on Mount Smoky, inside (maps/cabin/, Dec 31): 138-geralds-house.js */
  cabin:{name:"Gerald's House", room:true, w:600, h:600, floor:'#a8845a', wallCol:'#e8e0d0', wall:210,
    exits:[{x:296,y:492,r:44,to:'mountain',label:"Back outside"}], arrive:{mountain:{x:296,y:455,dir:0,fixed:true}}, people:[]},
  /* the church square (maps/church square/), off the town's west edge: the church and Doc's
     clinic face it; the path at the top goes on into the woods (to the graveyard, to come) */
  square:{name:"Church Square", ground:'#7aa85a', path:'#c8b48a', w:720, h:720, paths:[], trees:[], exits:[],
    arrive:{town:{x:660,y:672,dir:7},garden:{x:660,y:672,dir:7},graveyard:{x:338,y:180,dir:4},bayside:{x:62,y:426,dir:2,by:[{at:369,x:62,y:426,dir:2,fixed:true},{at:640,x:58,y:684,dir:2,fixed:true}]}}, people:[]},
  /* the beach (maps/beach/), southeast of the garden: the sand, the dock out over the water,
     the boardwalk over the dunes, the changing cabana and the house on its deck (the boutique,
     to come); the path back to the garden at the top left */
  /* the garden (Dec 17, 2026: repainted, and a place like the others: its walls, ways in and out and props from
     tools/garden_map.py; its own systems, plots, pool, frogs, pests, are GARDEN's in 02-world.js and its own loop
     in 06-overworld.js). arrive: where she comes in when its ways in and out haven't loaded (her place, not feet) */
  garden:{name:"The Garden", noName:true, ground:'#7aa85a', path:'#c8b48a', w:864, h:864, paths:[], trees:[], exits:[], people:[],
    arrive:{town:{x:52,y:322,dir:2}, mountain:{x:238,y:40,dir:4}, trail:{x:812,y:470,dir:6}, beach:{x:812,y:470,dir:6}, house:{x:634,y:262,dir:4}}},
  beach:{name:"The Beach", ground:'#e8dcb8', path:'#d8c8a0', w:1244, h:700, paths:[], trees:[], exits:[],
    pond:{x:944,y:470,rx:40,ry:30,oval:[1000,495,38,17]}, sea:true,                     /* (the end of the dock: sea fishing, 18-fishing.js) */
    arrive:{garden:{x:80,y:150,dir:3},trail:{x:80,y:150,dir:3},boutique:{x:506,y:272,dir:4,fixed:true},cove:{x:1202,y:209,dir:6,fixed:true}}, people:[]},
};
/* Town hours (minutes of the day): shops are open from 8 AM to 6 PM, the bar from 6 PM.
   A person's at: 'shop' (while the shops are open), 'day' (until 6 PM), 'kid' (until 8 PM),
   'night' (from 6 PM); no at: always there. */
const TOWN_HOURS={open:8*60,close:18*60,kidHome:20*60};
const shopsOpen=()=>G.clock>=TOWN_HOURS.open&&G.clock<TOWN_HOURS.close&&!(typeof festAway==='function'&&festAway());      /* (shut while everyone's at a festival: 97-festivals.js) */
const barOpen=()=>G.clock>=TOWN_HOURS.close;
const atNow=at=>!at||(at==='shop'?shopsOpen():at==='day'?G.clock<TOWN_HOURS.close:at==='kid'?G.clock<TOWN_HOURS.kidHome:at==='night'?barOpen():true);
/* who is in a place right now (and the townsfolk who come and go: folkHere, 33-folk.js) */
for(const k in PLACES) PLACES[k].key=k;
const placePeople=P=>(P.people||[]).filter(p=>atNow(p.at)).concat(typeof folkHere==='function'?folkHere(P.key):[]);
/* a building's door is open: the bar after 6 PM, the shops during the day */
const CABIN_HOURS=[6*60,22*60], cabinOpen=()=>G.clock>=CABIN_HOURS[0]&&G.clock<CABIN_HOURS[1]&&knownFolk('Gerald');      /* (Gerald's: 138-geralds-house.js) */
const doorOpen=d=>ZONE_PATHS.includes(d.to)?true                 /* (going back outside: always) */
  :d.to==='bar'?barOpen():d.to==='church'||d.to==='clinic'||d.to==='boutique'?true:d.to==='cabin'?cabinOpen():typeof HOMES!=='undefined'&&HOMES[d.to]?homeOpen(d.to):shopsOpen();      /* (the church and clinic: all hours; the boutique too, until Miss Ruby keeps it) */
/* a door in reach: a building's from outside, or, in a room, its way back out (a door too, so it
   takes A like going in: the user's wish, Dec 13; paths between places outdoors are walked onto) */
/* a room's way out reaches on down past its patch: right up against the door (or in its doorway) her feet can be below it (the user, Dec 31) */
function roomWayOut(area,x,y,r){ const S=HL_SHAPES[area]&&HL_SHAPES[area].out, low=S&&y>Math.min(...S.map(p=>p[1]))-12; for(let u=0;u<=(low?60:0);u+=12){ const d=areaZoneAt(area,x,y-u,r); if(d) return d; } return null; }
function nearTownDoor(f=1){
  if(AREA_ZONE[G.area]){ const d=(curPlace().room?roomWayOut:areaZoneAt)(G.area,G.player.x,G.player.y+9,Math.round(8*f));
    return d&&(curPlace().room||!ZONE_PATHS.includes(d))?{to:d}:null; }
  return (curPlace().doors||[]).find(d=>Math.hypot(G.player.x-d.x,G.player.y-d.y)<24*f); }
/* how big Kaitlyn is drawn in each place, next to its painting (1 = as in the garden) */
const PLACE_KAIT={garden:0.8, cafe:1.15, music:1.15, fishshop:1.15, bar:1.15, clinic:1.15, boutique:1.15, cabin:1.2, town:0.8, mountain:0.7, forest:0.75, deepwoods:0.75, square:0.8, graveyard:0.8, trail:0.8, beach:0.7, backlane:1.05, den:1.0, swamp:0.92, cove:0.92, bayside:1.1};      /* (the beach: 52 painting px tall, a little shorter than the boutique's door; was 1.05, Dec 13) */
/* in the rooms in town she's as big next to the painting as she is in the house's (painted at
   the same size), and walks as fast across it */
const ROOM_KAIT=1;                   /* (a room's size for her unless PLACE_KAIT has its own: the church's; the shops, bar and clinic are 1.15, like the house, since Dec 13) */
/* A painting drawn in perspective, nearer at its foot than its top (the user, Dec 18: Mount Smoky): her size there goes
   with how far down it she is, in a straight line from [y0, size at y0] to [y1, size at y1] (world px, her feet), the
   painting's own scale (its trail's width) measured both ends; her pace and the pests' size go with it (placeKait(y),
   their own y; placePace). PLACE_KAIT is the size her old pace was set for. */
const PLACE_DEPTH={mountain:[240,0.38,1446,1.0],
  /* the rooms (Dec 18): each painted as a dollhouse, its floor narrower at the back wall; from its traced floor
     (room_maps.py's R floor: its side walls fitted and run on to where they'd meet), her size as before at the
     floor's middle; the music shop's two sizes up (the user, Dec 23 and 24: its counter looked six feet tall): its
     counter comes to her waist now, and the cello and guitars are as big beside her as they should be */
  cafe:[233,1.02,482,1.28], bar:[202,1.01,482,1.29], fishshop:[226,0.96,482,1.34], boutique:[249,0.98,482,1.32],
  music:[217,1.38,482,1.63], clinic:[234,0.96,482,1.34], cabin:[0,1.01,600,1.78], church:[245,0.90,482,1.10],
  /* out of doors (Dec 18, the user: the town's road behind the Tipsy Toad against the one to the garden, both forests,
     a bit on the dune trail and in the graveyard, very little at the beach; judged by eye, each its old size half way
     down). The garden by the user's own marks: two trees and two fence posts that should be the same size, front
     and back, about a third bigger in front (its pool's edges say more, but it's drawn a little wonky) */
  garden:[0,0.64,864,0.98], town:[0,0.63,720,0.97], square:[0,0.63,720,0.97], beach:[0,0.65,700,0.75], forest:[0,0.62,640,0.88],
  deepwoods:[0,0.62,640,0.88], trail:[0,0.71,720,0.89], graveyard:[0,0.71,720,0.89],
  backlane:[0,0.9,700,1.3], den:[0,0.85,960,1.2], swamp:[0,0.8,700,1.1], cove:[0,0.8,700,1.1], bayside:[0,0.96,700,1.25]};
let herStairs=0;          /* (her own size while she's on the stairs indoors, else 0: 146-homes.js) */
const placeKait=y=>{ const D=PLACE_DEPTH[G.area]; if(herStairs&&y===undefined) return herStairs;
  if(D){ const t=clamp(((y===undefined?G.player.y+9:y)-D[0])/(D[2]-D[0]),0,1); return D[1]+(D[3]-D[1])*t; }
  return PLACE_KAIT[G.area]||(curPlace()&&curPlace().room?ROOM_KAIT:1); };
const placePace=()=>PLACE_DEPTH[G.area]?placeKait()/(PLACE_KAIT[G.area]||1):1;
/* the townsfolk drawn to match her (they're drawn in world px), by where they stand. Anything on a map that isn't her must
   give placeKait its own y: without one it's her size where she is, and it'd grow and shrink as she walks (the user, Dec 18) */
const peopleScale=y=>placeKait(y)/WORLD_ZOOM;
/* a place's size (the mountain is bigger than a garden screen) */
const placeW=P=>(P&&P.w)||WORLD_W, placeH=P=>(P&&P.h)||WORLD_H;
/* the size of wherever she is now, for the camera */
const areaSize=()=>{ const P=PLACES[G.area]; return [placeW(P),placeH(P)]; };
/* Walls painted for a place (PLACE_COLS, from build_art.py): one cell per PLACE_GRID
   world px, true where it's blocked. A place without them uses its paths, trees, pond and
   houses. */
const PLACE_GRID=4, PLACE_COL={};
/* a place's walls now: this season's own (PLACE_COL['town_winter'], from SEASON_WALLS) or its
   first ones */
const placeCol=area=>PLACE_COL[area+'_'+season()]||PLACE_COL[area];
(function loadPlaceWalls(){
  if(typeof PLACE_COLS==='undefined') return;
  const load=(key,src,area)=>{ const im=new Image();
    im.onload=()=>{ const w=im.naturalWidth, h=im.naturalHeight, cv=document.createElement('canvas'); cv.width=w; cv.height=h;
      const g=cv.getContext('2d'); g.drawImage(im,0,0); const d=g.getImageData(0,0,w,h).data, M=new Uint8Array(w*h);
      for(let i=0;i<M.length;i++) M[i]=d[i*4]<128?1:0;
      PLACE_COL[key]={w,h,M};
      /* a save from before the walls: don't leave her stuck in a tree */
      if(G.area===area&&!G.indoors&&placeSolid(G.player.x,G.player.y+9,true)){ const a=PLACES[area].arrive.garden||PLACES[area].arrive.house; G.player.x=a.x; G.player.y=a.y; } };
    fetchImg(src,im); };
  PLACE_COLS.forEach(area=>{ load(area,'assets/sprites/'+area+'_collision.png',area);
    ((typeof SEASON_WALLS!=='undefined'&&SEASON_WALLS[area])||[]).forEach(s=>load(area+'_'+s,'assets/sprites/'+area+'_collision_'+s+'.png',area)); });
})();
/* ---------- doors and ways in and out ----------
   Painted in the art folder as maps/<area>_transitions (the town, mountain and house; the
   garden's too, since Dec 17): one colour per place a patch leads to,
   built to assets/sprites/<area>_zones.png on a 4-px grid, each cell the number of that place
   in ZONE_DESTS (0: nothing). Paths (to the garden, town or mountain) take her there when she
   walks onto them; doors (the house, the shops) wait for A. She arrives in the middle of the
   patch for the place she came from, or the nearest open spot to it, facing into the area. */
const AREA_ZONE={}, ZONE_PATHS=['garden','town','mountain','forest','beach','square','trail','deepwoods','graveyard','backlane','den','swamp','cove','bayside'];
(function loadAreaZones(){
  if(typeof AREA_ZONES==='undefined') return;
  for(const area in AREA_ZONES){ const im=new Image();
    im.onload=()=>{ const w=im.naturalWidth, h=im.naturalHeight, cv=document.createElement('canvas'); cv.width=w; cv.height=h;
      const g=cv.getContext('2d'); g.imageSmoothingEnabled=false; g.drawImage(im,0,0);
      const d=g.getImageData(0,0,w,h).data, Z=new Uint8Array(w*h);
      for(let i=0;i<Z.length;i++) Z[i]=d[i*4];
      AREA_ZONE[area]={w,h,Z,cell:4}; };
    fetchImg('assets/sprites/'+area+'_zones.png',im); }
})();
/* where a patch leads at x,y (her feet), looking up to reach px around; null if nowhere */
function areaZoneAt(area,x,y,reach){
  const Z=AREA_ZONE[area]; if(!Z) return null;
  const r=reach||0;
  for(let dy=-r;dy<=r;dy+=4) for(let dx=-r;dx<=r;dx+=4){
    const cx=Math.floor((x+dx)/Z.cell), cy=Math.floor((y+dy)/Z.cell);
    if(cx>=0&&cy>=0&&cx<Z.w&&cy<Z.h&&Z.Z[cy*Z.w+cx]) return ZONE_DESTS[Z.Z[cy*Z.w+cx]-1]; }
  return null;
}
/* where she arrives (her feet, and which way she faces) in a zone map Z, coming from the
   place numbered k: the middle of its patch (moved inset px in toward cx0,cy0, the middle of
   the area: a path's patch is at the edge, so she walks in a little), or the nearest spot
   blocked() says is open */
const PATH_INSET=44;
function arriveAt(Z,k,blocked,cx0,cy0,inset){
  let sx=0, sy=0, n=0;
  for(let i=0;i<Z.Z.length;i++) if(Z.Z[i]===k){ sx+=i%Z.w; sy+=Math.floor(i/Z.w); n++; }
  if(!n) return null;
  let x0=(sx/n+0.5)*Z.cell, y0=(sy/n+0.5)*Z.cell;
  if(inset){ const dx=cx0-x0, dy=cy0-y0, d=Math.hypot(dx,dy)||1; x0+=dx/d*inset; y0+=dy/d*inset; }
  let at=null;
  for(let r=0;r<=160&&!at;r+=3){ const steps=Math.max(1,Math.ceil(r*0.8));
    for(let j=0;j<steps&&!at;j++){ const a=j/steps*Math.PI*2, x=x0+Math.cos(a)*r, y=y0+Math.sin(a)*r;
      if(!blocked(x,y)) at={x,y}; } }
  at=at||{x:x0,y:y0};
  return {x:at.x,y:at.y,dir:dirFromVec(cx0-at.x,cy0-at.y)};
}
/* arriving in area from another place: from its zone map (feet), or null to use the old spots */
function zoneArrival(area,from){
  const k=ZONE_DESTS.indexOf(from)+1; if(!k) return null;
  /* (a spot of its own: the beach has two ways to the cove, either side of its dune pond, and their middle is in the pond) */
  let own=PLACES[area]&&PLACES[area].arrive&&PLACES[area].arrive[from]; if(own&&own.by) own=arriveBy(own,from); if(own&&own.fixed) return {x:own.x,y:own.y,dir:own.dir};
  const inset=ZONE_PATHS.includes(from)?PATH_INSET:0;
  const Z=AREA_ZONE[area]; if(!Z) return null;
  if(area==='garden') return arriveAt(Z,from==='beach'?ZONE_DESTS.indexOf('trail')+1:k,(x,y)=>x<23||x>GARDEN.w-23||y<35||y>GARDEN.h-23||solidAt(x,y)||poolWall(x,y),GARDEN.w/2,GARDEN.h/2,from==='beach'?PATH_INSET:inset);   /* (the beach's way: the dune trail's patch) */
  if(area==='house') return arriveAt(Z,k,(x,y)=>houseSolid(x,y),HOUSE.w/2,HOUSE.h/2,inset);
  const P=PLACES[area], W=placeW(P), H=placeH(P);
  return arriveAt(Z,k,(x,y)=>x<23||x>W-23||y<35||y>H-23||placeSolid(x,y),W/2,H/2,inset);
}
/* A path out (a garden zone, a place's exit) takes her through once she has stepped off
   it: she arrives standing on one, and shouldn't bounce straight back. */
let exitArmed=false;

const curPlace=()=>PLACES[G.area];
/* Arriving anywhere (the user, Dec 17; it replaced the name always shown in the corner): the place's name in the top
   left, and where pests roam the level they're about now (pestsLevel: what pestLevel would give each of them, on
   average), shown AREA_TAG_MS and fading, again each time she comes from another place (or a game's loaded there).
   Going into the house it's HOME_TAG (not while the opening has G.story.opened false: she finds it empty then); stepping
   out of it, nothing, as she's back where she was. */
const AREA_TAG_MS=5000, AREA_TAG_IN=500, AREA_TAG_OUT=1200, HOME_TAG="Home Sweet Home";
let areaTag=null, areaTagWas=null; const AREA_TAG_TV=1.5;          /* (how much bigger on a wide screen) */
const pestsRoam=()=>G.area==='garden'||!!ROAM_MAX[G.area];
function pestsLevel(){
  const pool=pestPool(); if(!pool.length) return 0;
  const pl=Math.round(partyLevel())-1, grow=G.area==='garden'?Math.min(3,Math.floor((G.gardenLv-1)/2))/2:0;
  const L=pool.map(sp=>{ const b=PESTS[sp].lv; return Math.max(b+grow,Math.min(pl,b+PEST_LV_REACH)); });
  return Math.round(L.reduce((a,v)=>a+v,0)/L.length);
}
function drawAreaTag(){ if(typeof SHIP!=='undefined'&&SHIP.boat) return;       /* (out in Panama's boat) */
  const here=G.area==='garden'&&G.indoors?'home':G.area;
  if(openingOn()||endingOn()){ areaTagWas=here; areaTag=null; return; }
  if(areaTagWas!==here){ const was=areaTagWas; areaTagWas=here; areaTag=null;
    if(here==='home'){ if(G.story.opened!==false) areaTag={name:HOME_TAG,lv:0}; }   /* (not in the opening, when she finds it empty) */
    else if(!(here==='garden'&&was==='home')){                  /* (stepping out of the house: no) */
      const name=G.area==='garden'?"The Garden":PLACES[G.area]&&PLACES[G.area].name;
      if(name) areaTag={name,lv:pestsRoam()?pestsLevel():0}; } }
  if(!areaTag) return;
  if(areaTag.t0===undefined) areaTag.t0=G.t;      /* (going by a path, the map shows only once the fade's done) */
  const t=G.t-areaTag.t0, a=Math.min(t/AREA_TAG_IN,1,(AREA_TAG_MS-t)/AREA_TAG_OUT);
  if(t>=AREA_TAG_MS){ areaTag=null; return; } if(a<=0) return;
  const x=8, y=20, name=areaTag.name, lv=areaTag.lv?"Lv "+areaTag.lv:"";      /* (no count of chests here: that's only on her map, for whoever goes hunting; the user, Dec 30) */
  const sz=26, lz=20, gap=12, nw=TW(name,sz,true), w=nw+(lv?gap+TW(lv,lz,true):0);
  if(WIDE){ m.save(); m.scale(AREA_TAG_TV,AREA_TAG_TV); }          /* (a wide screen: all of it bigger, from the corner) */
  m.save(); m.globalAlpha=a; m.scale(SC,SC);
  const g=m.createLinearGradient(0,0,x+w+50,0);
  g.addColorStop(0,'rgba(10,15,42,.6)'); g.addColorStop(0.7,'rgba(10,15,42,.5)'); g.addColorStop(1,'rgba(10,15,42,0)');
  m.fillStyle=g; m.fillRect(0,y-15,x+w+50,24);
  const l=m.createLinearGradient(0,0,x+w+40,0);
  l.addColorStop(0,'rgba(255,224,138,.8)'); l.addColorStop(0.6,'rgba(255,224,138,.6)'); l.addColorStop(1,'rgba(255,224,138,0)');
  m.fillStyle=l; m.fillRect(0,y+9,x+w+40,1);
  m.restore();
  m.save(); m.globalAlpha=a;
  TS(name,x,y+4,sz,'#f4f0e0','left',true);
  if(lv) TS(lv,x+nw+gap,y+4,lz,'#ffe08a','left',true);
  m.restore();
  if(WIDE) m.restore();
}
/* two ways between the same two places (the user, Dec 31: the park's far corner and the church square's near one, as in the opening): she comes out by the
   one she went in at. An arrive's `by`: [{at:the y she left from there, feet, x, y, dir}], the nearest one's; coming any other way (the map, a story), the
   first. LEFT_AT: where she walked out of a place, till she's arrived */
let LEFT_AT=null;
function arriveBy(own,from){ const L=own.by, q=LEFT_AT&&LEFT_AT.area===from?LEFT_AT.y:L[0].at; return L.reduce((a,z)=>Math.abs(z.at-q)<Math.abs(a.at-q)?z:a); }
let TRAVEL_FROM=null;                               /* (set by the map's travel, 106-world-map.js: the place she'd have walked in from) */
function goTo(area){
  const by=TRAVEL_FROM; TRAVEL_FROM=null; LEFT_AT=by?null:{area:G.area,y:G.player.y+9};
  if(openingOn()&&opExit(area)) return;             /* (in the opening, only where it goes: 48-opening.js) */
  placeImg(area); folkReady(area);              /* start loading its painting, and whoever's there, during the fade */
  placeExtras(area);                            /* (and its props, front layer and water, so they don't arrive after it) */
  if(area==='mountain'&&typeof fishImg==='function') fishImg();      /* and the pond, for fishing */
  travel(()=>{
    const was=G.area, from=by||was; G.area=area; G.indoors=false; G.swim=false; placeRelease(was); placeRelease(area);
    const z=zoneArrival(area,from);         /* from the entry/exit maps, feet; else the old spots */
    const a=z?{x:z.x,y:z.y-9,dir:z.dir}:PLACES[area].arrive[from]||PLACES[area].arrive.garden||Object.values(PLACES[area].arrive)[0];
    G.player.x=a.x; G.player.y=a.y; G.player.dir=a.dir; G.player.moving=false; exitArmed=false; LEFT_AT=null;
    if(area==='mountain') gatherToday(); if(area==='forest') forestGatherToday();
  },PLACES[area]&&PLACES[area].room&&area!=='bar'&&!PLACES[area].quiet?'enter_shop'   /* into a shop: its bell (not the church or clinic) */
    :!!(PLACES[area]&&PLACES[area].room||PLACES[G.area]&&PLACES[G.area].room));     /* a shop's door */
}
/* is x,y blocked by a place's painted walls? */
function placeSolidIn(area,x,y){ const C=placeCol(area); if(!C) return false;
  const cx=Math.floor(x/PLACE_GRID), cy=Math.floor(y/PLACE_GRID);
  return cx<0||cy<0||cx>=C.w||cy>=C.h||C.M[cy*C.w+cx]===1; }
function placeSolid(x,y,alone){                        /* (alone: the walls, without the townsfolk: she may squeeze past those, walkAmong) */
  const P=curPlace();
  if(x<16||y<20||x>placeW(P)-16||y>placeH(P)-14) return true;
  if(G.area==='beach'&&seaOpen(x,y)) return false;     /* (the wet sand and the sea, in her bikini: 37-beach.js) */
  const C=placeCol(G.area);
  if(C){ const cx=Math.floor(x/PLACE_GRID), cy=Math.floor(y/PLACE_GRID);
    if(cx<0||cy<0||cx>=C.w||cy>=C.h||C.M[cy*C.w+cx]===1) return true;
    return typeof chestSolid==='function'&&chestSolid(x,y)||typeof florSolid==='function'&&florSolid(x,y)||typeof gregSolid==='function'&&gregSolid(x,y)||typeof gateSolid==='function'&&gateSolid(x,y)||shopStandSolid(x,y)||boardSolid(x,y)||boothSolid(x,y)||!alone&&placePeople(P).some(p=>Math.hypot(x-p.x,y-p.y)<10); }      /* and the townsfolk, and the board */
  if(P.cliffs&&y<150) return true;
  if(P.room&&(y<P.wall+14||(P.furn||[]).some(([fx,fy,fw,fh])=>x>fx-8&&x<fx+fw+8&&y>fy-2&&y<fy+fh+8))) return true;
  if(P.fountain&&Math.hypot(x-P.fountain.x,y-P.fountain.y)<P.fountain.r+6) return true;
  if(P.pond&&(((x-P.pond.x)/(P.pond.rx))**2+((y-P.pond.y)/(P.pond.ry))**2<1)) return true;
  if((P.houses||[]).some(h=>x>h.x-6&&x<h.x+h.w+6&&y>h.y&&y<h.y+h.h+8)) return true;
  if((P.blocks||[]).some(([bx,by,bw,bh])=>x>bx&&x<bx+bw&&y>by&&y<by+bh)) return true;
  if((P.trees||[]).some(([tx,ty])=>Math.hypot(x-tx,y-ty)<16)) return true;
  return !alone&&placePeople(P).some(p=>Math.hypot(x-p.x,y-p.y)<10);
}

/* ---------- pests on the mountain trail ----------
   The mountain's own (goat, boar, bear: once she's near their level) and a few garden
   ones roam the open ground and come at her when she's close. Never the HOA President. */
const MTN_MAX=4, MTN_ALSO=['crow','raccoon','seagull','wasp','rat'];
/* The Deep Forest has its own (where:'forest'), a few more at once (Bigfoot's at home in his den: 104-bigfoot.js). Each area keeps its own list. */
const ROAM_MAX={mountain:MTN_MAX,forest:5,deepwoods:5,beach:5,trail:4};
/* (Dec 15: the Deeper Woods and the beach have pests of their own too, each area's list kept apart) */
const ROAM_KEY={forest:'fstPests',deepwoods:'dwPests',beach:'bchPests',trail:'trlPests'}, BEACH_ALSO=['crab','seagull'];
/* the dune trail's (the user, Dec 16), by the ground they like: under the pines at the garden's end, or on the
   dunes at the beach's; a heron at either, by the lake. None on the boardwalk between (TRAIL_PINES_Y to
   TRAIL_DUNES_Y, world px), where she couldn't get round one */
const TRAIL_PINES_Y=256, TRAIL_DUNES_Y=592;
const TRAIL_PINES=['raccoon','crow','saddleback','wasp','ghost','heron'], TRAIL_DUNES=['ghostcrab','crab','seagull','heron'];
const onBoardwalk=(x,y)=>G.area==='trail'&&y>TRAIL_PINES_Y&&y<TRAIL_DUNES_Y;
const roamList=()=>ROAM_KEY[G.area]?(G[ROAM_KEY[G.area]]||(G[ROAM_KEY[G.area]]=[])):G.mtnPests;
/* every roaming pest list, for taking one out once it's fought */
const roamLists=()=>['mtnPests',...Object.values(ROAM_KEY)].filter(k=>G[k]);
/* out at this hour: a night pest only after dark, a day one (the jaguar) only before */
const outNow=P=>(!P.night||isNight())&&(!P.day||!isNight());
/* the Deeper Woods' and the beach's: their own (where), and at the beach a couple of the garden's too */
let areaPool=function(y){
  if(G.area==='trail') return (y===undefined?[...new Set([...TRAIL_PINES,...TRAIL_DUNES])]:y<TRAIL_DUNES_Y?TRAIL_PINES:TRAIL_DUNES).filter(k=>outNow(PESTS[k]));
  return Object.keys(PESTS).filter(k=>{ const P=PESTS[k];
    return !P.boss&&outNow(P)&&(P.where===G.area||G.area==='beach'&&BEACH_ALSO.includes(k)); });
};
/* at the beach, pests keep to the sand: never in the sea or on its wet edge (and while she's in it they leave her be) */
const inSea=(x,fy)=>G.area==='beach'&&typeof seaVal==='function'&&seaVal(x,fy)>=1;
function forestPool(){
  const L=Object.keys(PESTS).filter(k=>PESTS[k].where==='forest'&&!PESTS[k].boss);
  return L;
}
function mtnPool(){
  const lv=G.player.lv;
  return Object.keys(PESTS).filter(k=>{ const P=PESTS[k]; if(P.boss) return false;
    return P.where==='mountain'?P.lv<=lv+3:MTN_ALSO.includes(k)&&(!P.night||isNight()); });
}
function spawnMtnPest(){
  const P=G.player, pool=crabNight()?['cancer']:typeof bingbongDue==='function'&&bingbongDue()?[bingbongKind()]:G.area==='forest'?forestPool():G.area==='mountain'?mtnPool():areaPool(), M=curPlace(); if(!pool.length) return;
  for(let i=0;i<30;i++){ const x=rnd(40,placeW(M)-40), y=rnd(M.dungeon?60:160,placeH(M)-(M.dungeon?40:60));
    if(placeSolid(x,y+9)||inSea(x,y+9)||onBoardwalk(x,y)||Math.hypot(x-P.x,y-P.y)<(M.dungeon?130:180)) continue;
    const here=G.area==='trail'?areaPool(y):pool, sp=here[ri(0,here.length-1)], lv=pestLevel(PESTS[sp].tiny?areaPool()[0]:sp);          /* (Bingbong's always at the place's own level) */
    roamList().push({species:sp,lv,x,y,hp:pestStats(sp,lv).hp,roam:null,champ:rollChamp(sp),born:G.t}); return; }
}
/* true when a fight starts. A pest after her that meets a wall slides along it; no nearer after CHASE_QUIT ms of that, it wanders off for CHASE_BORED */
const CHASE_QUIT=2500, CHASE_BORED=[5000,8000];
function updateMountainPests(dt){
  const P=G.player, M=curPlace(), W=placeW(M), H=placeH(M);
  /* (pests and finds left where the forest was before it was zoomed out, Dec 14: gone, or found again) */
  const RL=roamList(); for(let i=RL.length-1;i>=0;i--) if(RL[i].x>W||RL[i].y>H) RL.splice(i,1);
  if(G.area==='forest'&&G.daily.fspots&&G.daily.fspots.some(([x,y])=>x>W||y>H)){ G.daily.fspots=null; G.daily.fday=-1; }
  if(G.area==='mountain'&&PLACE_COL.mountain&&(!G.daily.spots||G.daily.gatherDay!==G.day)) gatherToday();   /* a new day, or the walls just loaded */
  if(G.area==='forest'&&placeCol('forest')&&(!G.daily.fspots||G.daily.fday!==G.day)) forestGatherToday();
  G.mtnT=(G.mtnT===undefined?3000:G.mtnT)-dt;
  if(G.mtnT<=0){ G.mtnT=rnd(9000,15000)/(diff().spawn*wxSpawn()); if(roamList().filter(p=>!p.sea).length<ROAM_MAX[G.area]) spawnMtnPest(); }
  if(G.area==='swamp') gregTick();
  if(G.area==='trail'&&kathTick(dt)||G.area==='swamp'&&florTick(dt)) return true;          /* (Kathmandu and Florida Man: 65-wild-bosses.js) */
  if(G.area==='beach'&&seaPestTick(dt)) return true;        /* (the jellyfish in the sea, what's under the dock, and Summer 4's fin: 39-sea-pests.js) */
  for(const p of roamList()){ if(p.sea) continue;
    const near=Math.hypot(p.x-P.x,p.y-(P.y+6));
    const calm=pestCalm(p)||G.area==='beach'&&!!G.swim;      /* (one she just ran from leaves her be; and at the beach, while she's in the sea) */
    if(near<20&&!calm){ enterBattle(p); return true; }
    if(PESTS[p.species].shy){ shyTick(p,dt,near,calm); continue; }          /* (60-new-pests.js) */
    if(PESTS[p.species].still){ p.moving=false; p.face=P.x>p.x; continue; }          /* (the moray stays in its rock, and waits) */
    const see=PESTS[p.species].sees||110;
    const after=near<see&&!calm&&!(p.bored>G.t);               /* it's seen her (bored: it couldn't get to her, and has given up for a bit) */
    if(after) p.roam={x:P.x,y:P.y+6};
    else if(!p.roam||Math.hypot(p.roam.x-p.x,p.roam.y-p.y)<6||p.stuck>600){ p.stuck=0; p.roam=null;
      for(let i=0;i<10;i++){ const x=p.x+rnd(-120,120), y=p.y+rnd(-120,120), q=8/(Math.hypot(x-p.x,y-p.y)||1);          /* (and its first steps that way are clear, when there's such a spot: not straight back at the wall that stopped it) */
        if(!placeSolid(x,y+9)&&!inSea(x,y+9)&&!onBoardwalk(x,y)&&(i>6||!placeSolid(p.x+(x-p.x)*q,p.y+(y-p.y)*q+9))){ p.roam={x,y}; break; } } }
    p.moving=false; if(!p.roam) continue;
    const dx=p.roam.x-p.x, dy=p.roam.y-p.y, d=Math.hypot(dx,dy)||1, sp=(after?0.03*(PESTS[p.species].chase||1):0.02)*dt;
    const nx=p.x+dx/d*sp, ny=p.y+dy/d*sp;
    if(!placeSolid(nx,ny+9)){ p.x=nx; p.y=ny; if(Math.abs(dx)>Math.abs(dy)*0.2+1) p.face=dx>0; p.moving=true; if(after&&near<(p.nearest||1e9)-4){ p.nearest=near; p.stuck=0; } }
    else if(after){          /* a wall between them: along it, the way that's nearer her, and if that gets it no nearer for CHASE_QUIT ms it gives up and wanders */
      const sx=Math.sign(dx)*sp, sy=Math.sign(dy)*sp, tryX=Math.abs(dx)>2&&!placeSolid(p.x+sx,p.y+9), tryY=Math.abs(dy)>2&&!placeSolid(p.x,p.y+sy+9);
      if(tryX&&(!tryY||Math.abs(dx)>=Math.abs(dy))){ p.x+=sx; p.face=dx>0; p.moving=true; } else if(tryY){ p.y+=sy; p.moving=true; }
      if(near<(p.nearest||1e9)-4){ p.nearest=near; p.stuck=0; }
      if((p.stuck=(p.stuck||0)+dt)>CHASE_QUIT){ p.stuck=0; p.nearest=0; p.roam=null; p.bored=G.t+rnd(CHASE_BORED[0],CHASE_BORED[1]); } }
    else p.stuck=(p.stuck||0)+dt;
    if(!after) p.nearest=0;
  }
  return false;
}
/* ---------- gathering on the mountain: today's spots and what grows there ---------- */
/* Each day the things to gather turn up in new places: GATHER_N spots picked at random
   on open ground (once the mountain's walls have loaded; its fixed spots until then). */
const GATHER_N=11;                  /* (was 18 until Dec 5, 2026: fewer, so each find counts) */
function gatherToday(){
  if(G.daily.gatherDay===G.day&&G.daily.spots) return;
  if(G.daily.gatherDay!==G.day) G.daily.picked=[];
  G.daily.gatherDay=G.day; G.daily.spots=null;
  const M=PLACES.mountain; if(!PLACE_COL.mountain||!AREA_ZONE.mountain) return;
  let s=G.day*48271+7; const rr=()=>{ s=(s*16807)%2147483647; return s/2147483647; };
  const L=[];
  for(let i=0;i<4000&&L.length<GATHER_N;i++){ const x=Math.round(30+rr()*(placeW(M)-60)), y=Math.round(150+rr()*(placeH(M)-200));
    const open=!placeSolidIn('mountain',x,y)&&!placeSolidIn('mountain',x-10,y)&&!placeSolidIn('mountain',x+10,y)&&!placeSolidIn('mountain',x,y-10);
    if(open&&L.every(([a,b])=>Math.hypot(a-x,b-y)>70)&&findOk('mountain',x,y)) L.push([x,y]); }
  G.daily.spots=L;
}
/* today's gathering spots where she is */
const gatherSpots=()=>G.area==='beach'?(typeof beachSpots==='function'?beachSpots():null):G.area==='deepwoods'?(typeof deepSpots==='function'?deepSpots():null):G.area==='forest'?(G.daily.fspots&&G.daily.fday===G.day?G.daily.fspots:null)
  :typeof WILD_FINDS!=='undefined'&&WILD_FINDS[G.area]?wildSpots():G.area==='mountain'&&G.daily.spots&&G.daily.gatherDay===G.day?G.daily.spots:(curPlace().gather||null);
/* what's been picked today where she is (the forest keeps its own list) */
const gatherPicked=()=>typeof WILD_FINDS!=='undefined'&&WILD_FINDS[G.area]?wildPicked():G.area==='beach'?beachPicked():G.area==='deepwoods'?deepPicked():G.area==='forest'?(G.daily.fpicked||(G.daily.fpicked=[])):(G.daily.picked||(G.daily.picked=[]));
/* what grows at spot i today (the same all day), or null if it's been picked */
function gatherAt(i){
  if(gatherPicked().includes(i)) return null; if(typeof WILD_FINDS!=='undefined'&&WILD_FINDS[G.area]) return wildAt(i); if(G.area==='beach') return beachAt(i); if(G.area==='deepwoods') return deepAt(i);          /* (what the tide left, and what grows by the stream: 103-beach-finds.js) */
  const here=G.area==='forest'?'forest':'mountain';         /* (each place has its own: GOODS' where) */
  const opts=Object.keys(GOODS).filter(k=>GOODS[k].kind==='forage'&&!GOODS[k].rare&&GOODS[k].season===season()&&(GOODS[k].where||'mountain')===here);
  let s=(G.day*7919+i*104729+(here==='forest'?31337:0))%2147483647; s=(s*16807)%2147483647;
  const q=here==='mountain'&&tinyGather(s); if(q) return q;        /* twigs and pinestraw for Tiny One's nest */
  if(!opts.length) return null;
  if(s%5===0) return null;                    /* not every spot has something every day */
  return opts[s%opts.length];
}
/* The summit: on some days (SUMMIT_P, the same all day) the season's rare flower blooms at
   the very top of the trail. Once picked it's gone until another day. */
const SUMMIT={x:480,y:104}, SUMMIT_P=0.35;
const SUMMIT_FLOWER={spring:'mtnlily',summer:'edelweiss',fall:'gentian',winter:'frostrose'};
function summitBloom(){
  if(G.area!=='mountain'||(G.daily.picked||[]).includes('summit')||G.daily.gatherDay!==G.day) return null;
  let s=(G.day*92821+17)%2147483647; s=(s*16807)%2147483647; s=(s*16807)%2147483647;
  return (s%1000)/1000<SUMMIT_P?SUMMIT_FLOWER[season()]:null;
}
let nearSummit=(f=1)=>!!summitBloom()&&Math.hypot(G.player.x-SUMMIT.x,G.player.y+8-SUMMIT.y)<28*f;
function nearGather(f=1){
  const S=gatherSpots(); if(!S) return -1;
  return S.findIndex(([x,y],i)=>gatherAt(i)&&Math.hypot(G.player.x-x,G.player.y+8-y)<26*f);
}
function nearPond(f=1){ if(G.swim) return false;          /* (not while she's in the water: she fishes from the dock) */
  const P=curPlace(); if(!P.pond) return false;
  const d=Math.hypot((G.player.x-P.pond.x)/(P.pond.rx+30),(G.player.y+9-P.pond.y)/(P.pond.ry+30));
  return d<1+0.15*(f-0.5);
}
/* the nearest one in reach (reach: across a counter); nearest, so Lil's dog at her feet can be told apart from her */
function nearPerson(f=1){ let best=null, bd=1e9;
  for(const p of placePeople(curPlace())){ const d=Math.hypot(G.player.x-p.x,G.player.y-p.y); if(d<(p.reach||30*f)&&d<bd){ best=p; bd=d; } }
  return best; }
function nearPlaceExit(f=1){
  if(curPlace().room) return null;                 /* (a room's way out is a door: nearTownDoor, with A) */
  if(AREA_ZONE[G.area]){ const P=G.player;
    /* under her feet, or a little ahead while she walks (a path's patch can be right at the edge) */
    const d=areaZoneAt(G.area,P.x,P.y+9)||(P.moving?areaZoneAt(G.area,P.x+(P.aimX||0)*14,P.y+9+(P.aimY||0)*14):null);
    return d&&ZONE_PATHS.includes(d)&&!gateShut(d)?{to:d}:null; }          /* (a way the brambles have: 62-gates.js) */
  return curPlace().exits.find(e=>Math.hypot(G.player.x-e.x,G.player.y-e.y)<e.r*f); }

/* What she can do with someone: chat, give a gift, use their shop (TOWN_SHOPS' act: "Shop", "Craft", "Order"...), have Gerald prune. With more than a chat to pick from, it's asked first (askTalk: the ask window, kind 'talk'; the user, Dec
   18), except the first time, when they say their hello and then it's asked. */
function folkOptions(who){
  const L=[{id:'chat',name:"Chat",mark:personMarked(who)||who.name===PRUNER&&hwPlanted()&&!G.story.peteHw,run:()=>talkPerson(who,true)}];
  if(hasHearts(who.name)&&!giftedToday(who.name)&&giftable(who.name).length) L.push({id:'gift',name:"Gift",run:()=>openTownShop('gift',who)});
  if(who.shop) L.push({id:'shop',name:TOWN_SHOPS[who.shop].act||"Shop",run:()=>openTownShop(who.shop,who)});
  if(who.name==='Doc'&&G.area==='clinic'&&!(G.goods.propranolol>0)) L.push({id:'rx',name:"Prescription",run:()=>docRefill(who)});       /* (26-items.js) */
  if(who.name===PRUNER&&prunable()) L.push({id:'prune',name:"Prune",run:()=>askPrune(who)});       /* (Gerald prunes skill trees: 44-trees.js) */
  return L;
}
function askTalk(who){ if(typeof talkingWith!=='undefined') talkingWith=who.name;   /* (they stop and face her meanwhile: 33-folk.js) */
  ask={idx:0,top:0,kind:'talk',who,L:folkOptions(who).concat([{id:'no',name:"Never mind"}])}; padVec={x:0,y:0}; padId=null; btnHeld=false; G.scene='ask'; }
/* talking to someone (chat: picked from the window, so just their lines) */
function talkPerson(who,chat){
  const met=!!(G.story.met&&G.story.met[who.name]), more=!chat&&folkOptions(who).length>1;
  if(more&&met){ sfxAt('menu_confirm'); askTalk(who); return; }
  const lines=personLines(who).map(t=>typeof t==='string'?{say:'npc',who,text:t}:t.say||t.run||t.text===undefined?t:{say:'npc',who,...t});   /* (a line can be {text,face}, anyone's: {say:'kaitlyn',...}, or a step: {run}) */
  if(who.name===PRUNER&&hwPlanted()&&!G.story.peteHw){ G.story.peteHw=true; const old=PETE_HW.map(text=>({say:'npc',who,text})); if(met) lines.unshift(...old); else lines.push(...old); }   /* (the old Heartwood: 44-trees.js) */
  metFolk(who.name);                                         /* (the Lore lists only those she's met) */
  if(typeof talkingWith!=='undefined') talkingWith=who.name;   /* (they stop and face her while she talks to them: 33-folk.js) */
  folkTalked(who.name);                                      /* (friendship: 32-social.js) */
  if(more&&!lines.some(s=>s.run)) lines.push({run:()=>askTalk(who)});      /* (a line with a step of its own, Phil's chess, ends with that) */
  playStory(lines);
}
/* the boutique's mirror and changing curtain: trying on outfits (35-boutique.js) */
let nearDress=(f=1)=>{ const d=curPlace().dress; return !!d&&Math.hypot(G.player.x-d.x,G.player.y-d.y)<d.r*f; };
function placeInteract(){
  if(G.changing) return;
  if(graveInteract()) return;                        /* (Sunshine's grave: 48-opening.js) */
  if(florInteract()||gregInteract()||chestInteract()||gateInteract()) return;                        /* (65-wild-bosses.js, 53-chests.js, 62-gates.js; in placeTarget's order: Florida Man before his padlocked chest) */
  if(beachInteract()) return;                        /* (the cabana; nowhere to go in her bikini: 37-beach.js) */
  const ex=nearPlaceExit(); if(ex){ goTo(ex.to); return; }
  const who=nearPerson();
  const fr=nearFriend(); if(fr){ talkFriend(fr); return; }       /* Tituba by the Tipsy Toad (before its door) */
  if(who&&who.waiting) return talkPerson(who);                 /* (Bella waiting by its door: before the door too) */
  const dr=nearTownDoor();
  if(dr){ if(doorOpen(dr)){ goTo(dr.to); return; }
    say(festAway()?FESTW.shut.replace('{fest}',festNow().name+" "+FESTW.shutAt[festArea()]):dr.to==='bar'?PLACES.bar.name+" opens at 6 PM.":PLACES[dr.to].name+" is closed. Open 8 AM to 6 PM."); sfxAt('door_knock'); return; }
  if(nearTinyEgg()){ playStory(tinyEggFound()); return; }
  if(nearDress()){ openBoutique('wardrobe','boutique'); return; }
  if(typeof nearVanity==='function'&&nearVanity()){ openBoutique('makeover','boutique'); return; }
  if(nearBoard()){ openBoard(); return; }
  if(nearBooth()){ boothTalk(); return; }
  if(nearShopStand()){ askStand('ginger'); return; }
  if(nearBand()){ lookBand(); return; }                        /* (Sister Colette's band: 80-village-life.js) */
  if(nearFishWall()){ openFishWall(); return; }                  /* (Cap'n's Record Wall: 70-fish-wall.js) */               /* (Ginger's music stand: 15-house.js) */
  if(who) return talkPerson(who);
  if(hoaDoor()) return;                              /* (63-sapling.js) */
  if(nearCabin()){ cabinKnock(); return; }
  if(nearStall()&&geraldAway()){ say("Gerald's stand is open 8 AM to 6 PM."); sfxAt('cant_do_that'); return; }
  if(nearSummit()){ const k=summitBloom(); (G.daily.picked||(G.daily.picked=[])).push('summit'); popOut((c,x,y,box)=>drawGoodIcon(c,k,x,y,box),SUMMIT.x,SUMMIT.y); G.goods[k]=(G.goods[k]||0)+1;
    const nm=GOODS[k].name; say("Found "+(/^[aeiou]/i.test(nm)?"an ":"a ")+nm+"! A rare flower from the top of the mountain."); sfxAt('summit_flower'); passTime(5); autoSave(); return; }
  const g=nearGather();
  if(g>=0){ const k=gatherAt(g), two=Math.random()<hwPerk('gather'); { const S=gatherSpots()[g]; for(let i=0;i<(two?2:1);i++) popOut((c,x,y,box)=>drawGoodIcon(c,k,x,y,box),S[0],S[1],i*2); } gatherPicked().push(g); G.goods[k]=(G.goods[k]||0)+(two?2:1);   /* (two: the Heartwood's Forager's Fortune) */
    say(tinyGotText(k,two)||(two?"Found two of "+GOODS[k].name+"!":"Found "+(GOODS[k].one?aOrAn(GOODS[k].name):GOODS[k].name)+"!")); sfxAt('gather'); passTime(5); autoSave(); tinyEnough(k); return; }
  if(nearPond()){ if(!G.rod) say("You'll need a rod and reel. Cap'n Dolph sells them in town."); else startFishing(); return; }
  { const t={town:"Sweetbay is bustling today.",beach:"The sea breeze is lovely.",cove:"The sea breeze is lovely.",mountain:"The mountain air is lovely."}[G.area]; if(t&&!(G.msgT>0)) say(t); }      /* (never over what she's just been told: a second press hid "Got a Twig!", Jan 1) */
}
/* a shop that closes (TOWN_HOURS) with her inside: its keeper says so, then she's shown out to town */
const CLOSING={cafe:"Sorry, we're closed now! Kitchen opens again at 8. Go eat a real dinner, sis.",
  fishshop:"Sorry, googan, we're closed now! Shop's shut till 8 tomorrow. Time for a drink at the Toad.",
  music:"Sorry, we're closed now! Come back tomorrow at 8 and we'll make some music."};
let closingSaid=null;
function shopKeeper(room){
  const F=typeof FOLK_PEOPLE!=='undefined'&&FOLK_PEOPLE.find(F=>F.sched.some(s=>s.place===room&&s.shop));
  return F?F.obj:(PLACES[room].people||[]).find(p=>p.shop)||null;
}
function closingTime(){
  const cab=G.area==='cabin', who=cab?folkHere('cabin').find(p=>p.name==='Gerald'):shopKeeper(G.area), text=cab?(who?GERW.late:GERW.lateAlone):CLOSING[G.area]||"Sorry, we're closed now! Open again at 8 AM.";
  if(closingSaid!==G.area&&who){ closingSaid=G.area; playStory([{say:'npc',who,text}]); return; }   /* (then, back in the room, out she goes) */
  if(!who) say(text);
  closingSaid=null; goTo(cab?'mountain':'town');
}
/* a step's walls are asked about where she'll really be, kept inside the map's edges (updatePlace): asked past them, running along the bottom of a map she
   was let through there and set back up into a wall, with the way out of it (wayOut) past the edge, and couldn't move at all (the user, Dec 26, in the
   Knots' bottom corner). Not a wall at the edge itself: some ways out are right up against it. solid(x,y): with y her feet's test, 9 below P.y */
const inEdge=solid=>(x,y)=>{ const [W,H]=areaSize(); return solid(clamp(x,21,W-21),clamp(y,24,H-30)+9); };
function updatePlace(dt){
  if(updateCast(dt)) return;
  if(typeof updateChanging==='function'&&updateChanging(dt)){ updateFolk(dt); return; }   /* (in the boutique's changing booth: 35-boutique.js) */
  if(typeof updateBeach==='function'&&updateBeach(dt)){ updateFolk(dt); return; }   /* (changing at the beach's cabana: 37-beach.js) */
  if(curPlace().room&&!doorOpen({to:G.area})){ closingTime(); return; }
  if(ROAM_MAX[G.area]&&updateMountainPests(dt)) return;
  updateFolk(dt);                                   /* the townsfolk pottering about (33-folk.js) */
  walkAmong(dt,WALK_SPEED*(curPlace().room?placeKait():placePace())*(G.swim?SEA_SLOW:1),placePeople(curPlace()),inEdge((x,y)=>placeSolid(x,y,true)));     /* (in a room, her pace in step with her size there; slower in the sea) */
  const [W,H]=areaSize(), P=G.player; P.x=clamp(P.x,21,W-21); P.y=clamp(P.y,24,H-30);
  afterBeachWalk(dt);                               /* (in the sea or not: 37-beach.js) */
  /* the way back to the garden is a path: walking onto it takes her home */
  const ex=nearPlaceExit();
  if(ex&&exitArmed&&beachSuit()&&!SUIT_PLACES.includes(ex.to)){ exitArmed=false; needChange(); }    /* (not in her bikini, but between the beach and the boutique) */
  if(ex&&exitArmed){ goTo(ex.to); return; }
  if(!ex) exitArmed=true;
  for(const k of ['coffeeT','snackT','calmT','lureT']) if(G[k]>0) G[k]=Math.max(0,G[k]-dt);
  if(G.msgT>0) G.msgT-=dt;
}

/* ---------- a place's painting ---------- */
/* a place's painting for this season (maps/<place>_<season>), or the one for all year (the
   rooms in town: maps/<room>), once it has loaded */
const PLACE_IMG={};
/* places painted once but tinted for each season (Dec 18, the user; tools/season_tint.py): every picture of theirs, the painting,
   its props, its front layer, its water, has a copy for summer, fall and winter laid out just the same, <name>_<season>, and spring
   is the painting itself; tintOf gives the name to fetch, and everything else (PROPS, STILLS, walls) goes by the plain one.
   (Bottlenose Cove's tints are paintings of its own: cove_<season>) */
const TINTED=['beach','swamp','trail','bayside'], tintOf=(key,name)=>TINTED.includes(key)&&season()!=='spring'?(name||key)+'_'+season():name||key;
function placeMapKey(area){
  const L=typeof PLACE_MAPS!=='undefined'&&PLACE_MAPS[area]; if(!L) return null;
  if(area==='garden'&&gardenLook()==='withered'&&L.includes('withered')) return 'garden_withered';   /* (the opening's) */
  return L.includes(season())?area+'_'+season():L.includes('all')?area:L.length?area+'_'+L[0]:null;
}
function placeImg(area){
  const key=placeMapKey(area); return key?placeKeyImg(key,area):null;
}
/* a painting by its key: JPEG, but the garden's, kept full size as WebP (PLACE_WEBP) */
const PLACE_WEBP=['garden'];
function placeKeyImg(key,area){
  key=tintOf(key);
  if(!PLACE_IMG[key]) PLACE_IMG[key]=fetchImg('assets/places/'+key+(PLACE_WEBP.includes(area)?'.webp':'.jpg'));
  return PLACE_IMG[key].complete&&PLACE_IMG[key].naturalWidth?PLACE_IMG[key]:null;
}
/* Places she's left let their pictures go (Dec 22): a place's painting, props, front layer, falling water and still water are 50 to 100 MB
   unpacked, and every one she'd visited was kept for good. Kept: where she is, the last PLACE_KEEP places before it (a shop and the street
   outside), the garden and the house. A place let go loads again as it did the first time (goTo asks for it as she sets off). Called as
   she arrives (goTo). A cache's keys are <place>, <place>_<season> or <place>_<look>. */
const PLACE_KEEP=2, PLACE_SEEN=[];
function placeRelease(area){
  const i=PLACE_SEEN.indexOf(area); if(i>=0) PLACE_SEEN.splice(i,1); PLACE_SEEN.unshift(area); PLACE_SEEN.length=Math.min(PLACE_SEEN.length,PLACE_KEEP+1);
  const keep=new Set([...PLACE_SEEN,'garden','house']), names=Object.keys(PLACES).concat('house').sort((a,z)=>z.length-a.length);
  const of=key=>names.find(a=>key===a||key.startsWith(a+'_'));
  [PLACE_IMG, typeof FRONT_IMG!=='undefined'&&FRONT_IMG, typeof PROP_IMG!=='undefined'&&PROP_IMG, typeof FALLS_IMG!=='undefined'&&FALLS_IMG, typeof CALM_IMG!=='undefined'&&CALM_IMG]
    .forEach(C=>{ if(C) Object.keys(C).forEach(k=>{ const a=of(k); if(a&&!keep.has(a)){ [].concat(C[k]).forEach(i=>{ if(i&&i._free) i._free(); }); delete C[k]; } }); });
  /* and the pests' sheets (6 to 14 MB each): only those of pests about on some map now, the bosses, Bella's and Dizzy's, and the Bestiary's page's */
  if(typeof ENEMY_SHEET!=='undefined'&&!B){ const on=new Set(['woo']); [G.pests,...roamLists().map(k=>G[k])].forEach(L=>(L||[]).forEach(p=>on.add(p.species)));
    if(typeof sys!=='undefined'&&sys&&sys.loreShown) on.add(sys.loreShown);
    const oni=sp=>/^onighee/.test(sp), ending=typeof endingOn==='function'&&endingOn();      /* (the Onighee's, 35 and 48 MB: kept by a lost fight and by the ending, let go on the next walk anywhere) */
    Object.keys(ENEMY_SHEET).forEach(sp=>{ if(!on.has(sp)&&PESTS[sp]&&(oni(sp)?!ending:!PESTS[sp].boss)){ const S=ENEMY_SHEET[sp]; if(S&&S.im&&S.im._free) S.im._free(); delete ENEMY_SHEET[sp]; } }); }
}
/* a place's other pictures, asked for (goTo), and whether they've come (drawPlace shows "Loading..." until then, so props and the front layer
   never pop in after the painting; one that failed twice isn't waited for) */
function placeExtras(area){ try{ propImg(propKey(area)); frontImg(placeMapKey(area)||area); fallsReady(area); }catch(e){} }
function placeExtrasIn(area){ const got=(C,k)=>!C[k]||(C[k].complete&&C[k].naturalWidth)||C[k]._n>=2, pk=propKey(area), fk=placeMapKey(area)||area;
  return (propsReady(pk)||got(PROP_IMG,tintOf(pk)))&&(frontReady(fk)||got(FRONT_IMG,tintOf(fk))); }
/* a townsperson: a simple stand-in figure until they have art */
function drawPerson(c,p,noShadow){
  const x=p.x, y=p.y, bob=Math.sin(G.t/600+p.x)*0.6;
  if(!noShadow){ c.fillStyle='rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x,y,7,2.5,0,0,7); c.fill(); }
  c.fillStyle='#3a2a1a'; c.fillRect(x-4,y-8,3,8); c.fillRect(x+1,y-8,3,8);
  c.fillStyle=p.col; c.beginPath(); c.roundRect(x-6,y-22+bob,12,15,4); c.fill();
  c.fillStyle='#f0c8a0'; c.beginPath(); c.arc(x,y-27+bob,5.5,0,7); c.fill();
  c.fillStyle=p.hair; c.beginPath(); c.arc(x,y-29+bob,5.8,Math.PI,0); c.fill();
}
function drawGatherSpot(c,x,y,k){
  const g=GOODS[k], tw=Math.sin(G.t/300+x)*0.5+0.5;
  /* its own picture (shop items/<name>) when there is one, with a glint so it stands out */
  if(c===b&&typeof SHOP_ART!=='undefined'&&SHOP_ART[g.name.toLowerCase()]){
    c.fillStyle='rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(x,y,8,2.6,0,0,7); c.fill();
    const bx=k==='spanishmoss'?30:k==='spiderlily'||k==='ghostpipe'?23:g.kind==='quest'?24:18;                          /* twigs and pinestraw are thin: a little bigger */
    drawShopPic(g.name.toLowerCase(),x,y-bx/2,bx,bx);
    c.globalAlpha=tw*0.9; c.fillStyle='#ffffff'; c.fillRect(x+6,y-19,2,2); c.fillRect(x+5,y-18,4,0.8); c.globalAlpha=1;
    return; }
  c.fillStyle='rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(x,y,6,2,0,0,7); c.fill();
  c.fillStyle='#4a7a3a'; c.fillRect(x-1,y-6,2,6); c.fillRect(x-4,y-4,3,2); c.fillRect(x+1,y-5,3,2);
  c.fillStyle=g.col; c.beginPath(); c.arc(x,y-8,3.4,0,7); c.fill();
  c.globalAlpha=tw*0.8; c.fillStyle='#ffffff'; c.fillRect(x+3,y-14,2,2); c.globalAlpha=1;
}
/* A room shorter than the view (camAlong, 06-overworld.js: a tall phone, or zoomed out) sits in the middle of it, with its dark
   surround carried on above and below: its painting's edge, stretched. (Out of doors the map always fills the view: zoomLow,
   00-core.js. Until Dec 16 its edge was mirrored there, and things seemed to hang in the graveyard's sky.) */
function drawPlaceEdges(pim,cam,P){
  if(!P.room) return; const W=placeW(P), H=placeH(P), vh=VIEW_H/ZV, g=(vh-H)/2, s=(viewWW()-W)/2, iw=pim.naturalWidth, ih=pim.naturalHeight, top=-cam.y;
  if(s>0.5) for(const r of [false,true]) b.drawImage(pim,r?iw-2:0,0,2,ih,r?-cam.x+W-0.5:-cam.x-s,top,s+0.5,H);          /* (and at the sides, on a wide screen) */
  if(g<=0.5) return;
  b.drawImage(pim,0,0,iw,2,-cam.x,top-g,W,g+0.5); b.drawImage(pim,0,ih-2,iw,2,-cam.x,top+H-0.5,W,g+0.5);
}
let placeLoading=false;
function drawPlace(){
  const cam=camera(), P=curPlace(); placeLoading=false; if(typeof lifeSettle==='function') lifeSettle();
  b.save(); b.beginPath(); b.rect(0,0,SCR_W,VIEW_H); b.clip();
  b.save(); b.scale(ZV,ZV);
  /* the painting (black while it loads) */
  const pim=placeExtrasIn(G.area)?placeImg(G.area):(placeImg(G.area),null);
  b.imageSmoothingEnabled=true;
  if(pim){ b.drawImage(pim,-cam.x,-cam.y,placeW(P),placeH(P)); drawPlaceEdges(pim,cam,P); }
  else placeLoading=true;                                  /* (still on its way: drawPlace says so, over the black) */
  if(G.changing&&typeof drawBoothCurtain==='function') drawBoothCurtain(pim,cam,P);     /* (the boutique's curtain opening on her new look) */
  if(!P.room&&!P.cave){ b.save(); b.scale(1/ZV,1/ZV); drawRainGround(b,0,VIEW_H,cam.x*ZV,cam.y*ZV,viewZ); b.restore(); }   /* (under everyone) */
  const ents=[];
  const psOf=p=>Math.max(1,peopleScale(p.y));
  placePeople(P).forEach(p=>ents.push({y:p.y,o:p,sh:c=>{ const x=p.x-cam.x, y=p.y-cam.y;
      if(p.art&&(folkShadow(c,p,x,y,placeKait(p.y)/WORLD_ZOOM)||!folkSheet(p.art))) return;
      if(p.pet){ bellaShadow(c,p,x,y,placeKait(p.y)); return; }
      if(!P.room) { const ps=psOf(p); groundShadow(c,g=>{ g.scale(ps,ps); drawPerson(g,{...p,x:0,y:0},true); },x,y,8*ps); } },
    f:()=>{ const x=p.x-cam.x, y=p.y-cam.y;
    if(p.art&&drawFolk(b,p,x,y,placeKait(p.y)/WORLD_ZOOM)){ if(p.umbrella&&openingOn()&&!umbRow(FOLK_ART[p.art],p.moving,p.dir??4)) drawUmbrella(b,x,y,folkTall(p)*placeKait(p.y)/WORLD_ZOOM); return; }          /* their own art (33-folk.js) */
    if(p.art&&!folkSheet(p.art)) return;                                    /* (theirs is still loading) */
    if(p.pet){ drawBella(b,p,x,y,placeKait(p.y)); return; }                  /* Lil's dog */
    const ps=psOf(p); if(!P.room) groundShadow(b,g=>{ g.scale(ps,ps); drawPerson(g,{...p,x:0,y:0},true); },x,y,8*ps);     /* (out of doors: cast by the sun) */
    b.save(); b.translate(x,y); b.scale(ps,ps); b.translate(-x,-y); drawPerson(b,{...p,x,y},!P.room); b.restore(); }}));
  ents.push(...friendPlaceEnts(cam),...chestEnts(cam),...gateEnts(cam),...shopStandEnts(cam),...cartEnts(cam),...tourEnts(cam),...dungEnts(cam));          /* Tituba by the Tipsy Toad; chests (53-chests.js) */
  if(G.area==='town') ents.push({y:BOARD.y,o:'board',f:()=>drawBoard(b,BOARD.x-cam.x,BOARD.y-cam.y,G.t)});   /* the request board */
  if(festHere()) ents.push({y:boothY(),o:'booth',f:()=>drawBooth(b,FEST_BOOTH.x-cam.x,FEST_BOOTH.y-cam.y,G.t)});   /* a festival's booth */
  if(nearTinyEgg(9)) ents.push({y:TINY_EGG.y,o:'egg',f:()=>drawTinyEgg(b,TINY_EGG.x-cam.x,TINY_EGG.y-cam.y)});   /* Tiny One's egg, under the pine */
  if(gatherSpots()) gatherSpots().forEach(([x,y],i)=>{ const k=gatherAt(i); if(k) ents.push({y,o:'g'+i,f:()=>drawGatherSpot(b,x-cam.x,y-cam.y,k)}); });
  const sb=summitBloom();          /* the summit's rare flower, sparkling */
  if(sb) ents.push({y:SUMMIT.y,o:'summit',f:()=>{ const x=SUMMIT.x-cam.x, y=SUMMIT.y-cam.y;
    glowAt(x,y-10,16+Math.sin(G.t/260)*3,'#fff0c0',0.45); drawGatherSpot(b,x,y,sb);
    for(let i=0;i<3;i++){ const q=(G.t/900+i/3)%1; glowAt(x+Math.sin(i*2.1+G.t/500)*12,y-8-q*22,2.2,'#ffffff',Math.sin(q*Math.PI)); } }});
  /* the pests, scaled like her here (shadow and all), around their feet */
  if(ROAM_MAX[G.area]) roamList().forEach(p=>ents.push({y:p.y,sh:c=>{ if(p.sea) return; const x=p.x-cam.x, y=p.y-cam.y, s=placeKait(p.y);
      c.globalAlpha*=pestFade(p); c.translate(x,y); c.scale(s,s); c.translate(-x,-y); pestShadow(c,p.species,x,y,G.t,p.face,p.ph||0,p.moving); },
    f:()=>{ const x=p.x-cam.x, y=p.y-cam.y, s=placeKait(p.y);
    if(p.sea){ drawSeaPest(p,x,y,s); return; }
    b.save(); b.globalAlpha=pestFade(p); b.translate(x,y); b.scale(s,s); b.translate(-x,-y);
    drawPestWorld(b,p.species,x,y-shyHop(p),G.t,p.face,p.ph||(p.ph=Math.random()*6.3),p.moving,p.champ); b.restore(); if(p.tired>0) drawPuffed(p,x,y,s); }}));
  ents.push(...sharkEnts(cam),...turtleEnts(cam),...opEnts(cam),...kathEnts(cam),...florEnts(cam));                 /* (the fin of Summer 4: 39-sea-pests.js) */
  if(!(typeof kaitInBooth==='function'&&kaitInBooth())) ents.push({y:G.player.y+9,sh:c=>{ if(G.swim) return;
      const ca=typeof cabanaShows==='function'?cabanaShows():1; if(ca<=0) return; c.globalAlpha*=ca;     /* (inside the beach's cabana, or going in or out: 37-beach.js) */
      const sx=G.player.x-cam.x+kaitShake(), sy=G.player.y+12-cam.y, K=placeKait()/WORLD_ZOOM, sp=atBeach()&&kaitlynSpecial();
      c.translate(sx,sy); c.scale(K,K); c.translate(-sx,-sy);
      drawKaitlynShadow(c,sx,sy,G.player.dir,G.player.animT||0,sp?false:G.player.moving,!sp&&!!(PLACES[G.area]&&PLACES[G.area].room)); },
    f:()=>{
    const sx=G.player.x-cam.x+kaitShake(), sy=G.player.y+12-cam.y;          /* (kaitShake: 48-opening.js) */
    const K=placeKait()/WORLD_ZOOM;                 /* her size here, around her feet */
    const bc=typeof boothClipX==='function'?boothClipX():null;   /* (behind the boutique's changing curtain: only right of its edge) */
    if(bc!==null){ b.save(); b.beginPath(); b.rect(bc-cam.x,sy-400,800,800); b.clip(); }
    b.save(); b.translate(sx,sy); b.scale(K,K); b.translate(-sx,-sy); b.imageSmoothingEnabled=placeKait()!==1;
    if(!G.swim&&!(atBeach()&&kaitlynSpecial())&&!(typeof cabanaShows==='function'&&cabanaShows()<1)) drawKaitlynShadow(b,sx,sy,G.player.dir,G.player.animT||0,G.player.moving,!!(PLACES[G.area]&&PLACES[G.area].room));   /* (in a shop or the bar: no sun, just the patch; none in the sea) */
    if(drawBeachKait(sx,sy)){}                       /* (changing at the cabana, or in the sea: 37-beach.js) */
    else if(typeof drawChangePose==='function'&&drawChangePose(b,sx,sy)){}   /* (her pose out of the boutique's curtain: 35-boutique.js) */
    else if(G.cast){ drawBattleRow(b,'flute',fluteFrame(G.cast.t,90),sx,sy,1/(BATL_META.grow||1)); }
    else { drawKaitlyn(b,sx,sy,G.player.dir,G.player.animT||0,false,G.player.moving); rimCapture(sx,sy,K);
      propShadeHer(c=>drawKaitlyn(c,sx,sy,G.player.dir,G.player.animT||0,false,G.player.moving),sx,sy); }   /* (for the props' shadow on her) */
    b.restore(); if(bc!==null) b.restore(); }});
  ents.push(...propEnts(propKey(G.area),placeW(P),(x,y)=>[x-cam.x,y-cam.y],1,null,PROP_STRETCH[G.area]||1));     /* a room's tables and counter, a place's trees, houses and rails, in step with everyone */
  ents.push(...bandEnts(cam)); ents.push(...fallsEnts(cam),...stillEnts(cam));                 /* (the fountain's moving water, the Chumgrinder's tanks: 28-water.js) */
  const fire=roomFire(G.area), ff=fire&&placeW(P)/fire.w, fireAt=fire&&[G.area,(x,y)=>[x*ff-cam.x,y*ff-cam.y],ff]; if(fire) drawRoomFire(...fireAt);      /* (the Bistro's oven, the Tipsy Toad's hearth: 34-hearth.js) */
  if(!P.room){ drawWaterFx(cam,G.area,placeKait()/WORLD_ZOOM); drawPrints(cam); }     /* (the pond's reflections and light: 28-water.js; footprints: 31-world.js) */
  dungUnder(cam);                                  /* (a dungeon's own things on its floor: 89-dungeons.js) */
  const now=performance.now(), gdt=Math.min(50,now-(drawPlace.last||now)); drawPlace.last=now;
  if(atBeach()){ b.save(); b.translate(-cam.x,-cam.y); drawSceneGlowUnder(gdt); b.restore(); }   /* (her rings in the sea, under her: 37-beach.js) */
  ents.push(...hlSet((x,y)=>[x-cam.x,y-cam.y],1,G.player.y+9));      /* (what A does here: 49-highlights.js) */
  propShadeReset(); drawEnts(ents);                 /* (their shadows first, as one layer: 14-daytime.js) */
  if(atBeach()){ b.save(); b.translate(-cam.x,-cam.y); drawSceneGlow(gdt); drawDrips(gdt); b.restore(); }   /* (splashes and drips) */
  /* what she walks behind (maps/<place>_<season>_front: tree tops and the like) goes over everyone */
  const fr=frontImg(placeMapKey(G.area)||G.area+'_'+season());       /* (the painting's own: it may be another season's) */ if(fr){ b.imageSmoothingEnabled=true; b.drawImage(fr,-cam.x,-cam.y,placeW(P),placeH(P)); }
  dungOver(cam); hlOver(); drawDarts(b,cam);                              /* (Scooter's darts: 80-village-life.js) */
  if(fire) drawRoomGlow(...fireAt);
  drawPopOuts(cam); if(G.cast) drawCastFx(cam);                    /* (a field song's effect: 10-menu-pause.js) */
  drawFestDecor(cam);                            /* a festival's bunting over the plaza */
  /* no name tags over people (they're told apart by their looks, and named in the talk box);
     just a "!" over someone with something new to say */
  placePeople(P).forEach(p=>{ const ny=p.y-cam.y-(p.art?folkTall(p)*placeKait(p.y)/WORLD_ZOOM+4:p.pet?18*placeKait(p.y):36*psOf(p))-4;
    if(bubbleOver(p)) drawTalkBubble(b,p,p.x-cam.x,ny+1,Math.max(0.6,placeKait(p.y)/WORLD_ZOOM*1.15)); else if(personMarked(p)) drawMarker(b,p.x-cam.x,ny-8); });
  b.restore();
  if(!P.room){ drawDrift(cam.x*ZV,cam.y*ZV);nightView(b,cam,G.area); kathGlow(cam); b.save(); b.scale(ZV,ZV); dungTop(cam); b.restore(); if(!P.cave) drawWeather(b,0,VIEW_H,cam.x*ZV,cam.y*ZV,viewZ); }
  else if(dungCall('dark')) nightView(b,cam,G.area);               /* (a room with an evening: Gerald's, 138-geralds-house.js) */   /* lamps are lit indoors */
  hdField(!!P.room,cam.x*ZV,cam.y*ZV);   /* the HD look (Settings > Special Effects) */
  if(openingOn()) opLight(cam);            /* (the sunbeams on the grave) */
  b.restore();
  drawClockBack(); drawBuffsBack(); if(G.changing) drawChangingBar(false);
  blit();
  if(G.scene==='world'&&!story) lifeBubbles(cam);                 /* (villagers talking to each other: 80-village-life.js) */
  drawClockText(); drawBuffsText(); if(G.changing) drawChangingBar(true);
  if(placeLoading) TDots("Loading",1+Math.floor(G.t/400)%3,SCR_W/2,VIEW_H/2,WIDE?wpx(13):22,'#cfe0c4');
  drawHUD();
}

/* ---------- town shops ----------
   They open after the shopkeeper's lines, in the same window as the garden stall
   (09-menu-shop.js), with the keeper's portrait. Each has tabs: {name, items(), empty}
   where an item is {name,cost,desc,buy, sell?, all?, count?, stock?, have?, art?}: buy()
   does the buying or selling of one (return false to refuse; a sale adds its own coins),
   all asks first (Sell everything), count shows how many in the list, stock lets several be
   bought at once (up to that many), have is how many she already has, art picks its
   picture (see drawShopArt). startTab: which tab it opens on. */
/* (food, drink and supplies are sold by goodRow: 26-items.js) */
const TOWN_SHOPS={
  cafe:{title:"Big Bro's Bistro", act:"Order", tabs:[{name:"Menu", items:()=>goodRows(CAFE_MENU)}]},      /* (26-items.js) */
  /* Gerald's stand on the village green: seeds, yard upgrades, and what she's grown (its tabs are openShop's: 09-menu-shop.js) */
  market:{title:"Gerald's Stand", tag:"seeds", act:"Shop", seeds:true, tabs:[]},
  /* a gift, picked from her bag (folkOptions; giftRows in 32-social.js): it closes once it's given */
  gift:{get title(){ return "A gift for "+shop.who.name; }, tabs:[{name:"Gift", empty:()=>giftEmpty(shop.who.name), items:()=>giftRows(shop.who.name)}]},
  /* Ginger's music shop: flutes and things for them, and sheet music for new songs to
     practice at the music stand */
  music:{title:"Ginger's Music Shop", tabs:[
    {name:"Instruments", empty:"You have everything I sell!", items:()=>gearRows(['fife','silver','dizi',...(heartwoodStage()>=3?['rosewood']:[]),'reedwhistle','brasswhistle','tinwhistle','polish','cloth','metronome','cardigan']).concat(goodRows(MUSIC_SUPPLIES))},
    {name:"Sheet music", empty:"Nothing new in yet. Check back soon!", items:()=>
      PRACTICE_SONGS.filter(s=>!songKnown(s)).map(s=>({name:s.name,cost:s.cost,art:{shop:'sheet music'},
        desc:"A new song to practice at home: up to "+practiceXp(1,s)+" EXP a day.",buy:()=>{ G.sheets.push(s.id); }}))}]},
  /* Cap'n Dolph: the next rod and reel up, one set at a time */
  fishing:{title:"The Chumgrinder", tabs:[{name:"Shop", empty:"You've got the best rod I sell, matey!", items:()=>{
    const n=(G.rod||0)+1;
    return (n<RODS.length?[{name:RODS[n].name,cost:RODS[n].cost,desc:RODS[n].about+(n===1?" You need one to fish.":""),buy:()=>{ G.rod=n; }}]:[]).concat(gearRows(['slicker','saltyshirt']),goodRows(FISH_SUPPLIES)); }}]},
  /* Lil sells gear, buys forage, fish and what pests leave behind, and sells back
     anything she bought from you (G.pawn) for half again as much */
  junk:{title:"Raisin Brands", startTab:()=>sellGoods().length?1:0, tabs:[
    {name:"Buy", empty:"Sold out — you have it all!", items:()=>gearRows(['redcollar','dogdentures','charm','can','basket','apron','overalls','redflannel','coinpurse','venomcaps','hoodie','mosswrap','acorncap','thimblehelmet','fangcaps',
      'kickers','scalecharm','scarf','clover','fangpolish','bell',
      'clawtips','ribbon','catnip','moonstone','dentures','mossshell','sunstone','shellpolish']).concat(goodRows(JUNK_SUPPLIES))},
    {name:"Sell", empty:"Nothing to sell — try foraging on the mountain!", items:()=>{
      const L=sellGoods().map(k=>({sell:true,name:GOODS[k].name,count:G.goods[k],cost:starLot(k,1,goodsPrice),art:{good:k},
        note:catName(goodCat(k))+(spareGear(k)&&goodCat(k)==='equip'?" (a spare)":""),desc:(hasStars(k)?starCount(k)+".  ":"")+(GOODS[k].flavor?GOODS[k].flavor+" ":"")+"You can buy it back later for "+buyBackPrice(k)+"c.",btn:"Sell 1  ·  "+starLot(k,1,goodsPrice)+"c",
        buy:()=>{ G.coins+=starLot(k,1,goodsPrice); G.goods[k]--; if(G.goods[k]<=0) delete G.goods[k]; pawn(k,1); }}));
      if(L.length){ const tot=sellGoods().reduce((a,k)=>a+starLot(k,G.goods[k],goodsPrice),0), n=sellGoods().reduce((a,k)=>a+G.goods[k],0);
        const U=uselessGoods(), ut=U.reduce((a,k)=>a+starLot(k,G.goods[k],goodsPrice),0), un=U.reduce((a,k)=>a+G.goods[k],0);
        if(U.length&&U.length<sellGoods().length) L.unshift({sell:true,all:true,name:WIDE?"Sell trinkets and spares":"Sell trinkets",cost:ut,art:{shop:'harvest basket'},
          desc:"Sell "+(un>1?"the "+un+" trinkets and spare pieces of gear":"it")+". Anything to eat, use, wear or craft with is kept.",btn:"Sell them  ·  "+ut+"c",
          done:"Sold them all for "+ut+"c!",
          buy:()=>{ G.coins+=ut; U.forEach(k=>{ pawn(k,G.goods[k]); delete G.goods[k]; }); }});
        L.unshift(extrasRow({keys:sellGoods,have:k=>G.goods[k]||0,price:goodsPrice,sum:(k,n)=>starLot(k,n,goodsPrice),take:(k,n)=>{ pawn(k,n); G.goods[k]-=n; if(G.goods[k]<=0) delete G.goods[k]; }}));
        L.unshift({sell:true,all:true,name:"Sell everything",cost:tot,art:{shop:'harvest basket'},desc:"Sell all "+n+" of your forage, fish and pest finds.",btn:"Sell all  ·  "+tot+"c",
          buy:()=>{ G.coins+=tot; sellGoods().forEach(k=>{ pawn(k,G.goods[k]); delete G.goods[k]; }); }}); }
      return L; }},
    {name:"Buy back", empty:"Nothing of yours on my shelves. I'd know. I know every shelf.", items:()=>
      Object.keys(G.pawn).filter(k=>G.pawn[k]>0&&GOODS[k]).map(k=>({name:GOODS[k].name,count:G.pawn[k],stock:G.pawn[k],have:G.goods[k]||0,cost:buyBackPrice(k),art:{good:k},
        desc:GOODS[k].flavor+" Buy one back.",buy:()=>{ G.pawn[k]--; if(G.pawn[k]<=0) delete G.pawn[k]; addGood(k); }}))}]},
  /* Sister Colette, by the way to the church: crafting (CRAFTS, 32-social.js) */
  craft:{title:"Sister Colette", tag:"crafts", act:"Craft", tabs:[
    {name:"Craft", empty:"Bring me what the pests leave behind. Bones, fur, feathers. I'll make something of it.", items:()=>craftRows()}]},
  /* Scooter, about the plaza and at the Tipsy Toad: rumors for a few coins (rumorRows, 32-social.js) */
  /* Ruby's beach boutique: clothes for her wardrobe (35-boutique.js) */
  ruby:{title:"Ruby", tag:"boutique", tabs:[
    {name:"Wardrobe", empty:"You've got everything I stock, darling. Come back next season.", items:()=>rubyRows().concat(gearRows(['sundress']))}]},      /* (her Sunflower Sundress was Lil's till Dec 31, the user's) */
  rumors:{title:"Scooter", tag:"rumors", act:"Rumors", tabs:[
    {name:"Rumors", empty:"I'm all tapped out, darlin'. Ask me again when folks have done somethin' interestin'.", items:()=>rumorRows()}]},
  /* the Tipsy Toad, from 6 PM */
  bar:{title:"The Tipsy Toad", act:"Order", tabs:[{name:"Food & Drink", items:()=>goodRows(BAR_MENU).concat(chartreuseRow())}]},
};
const buyBackPrice=k=>Math.ceil(goodsPrice(k)*1.5);
/* shop rows for garden gear (GEAR) and equipment (EQUIP) not bought yet; G.gear[key] marks either */
function gearRows(keys){
  /* (nothing for a friend she hasn't met yet; a tall screen's card says who it's for, a wide one shows their faces: wearers) */
  const here=k=>!EQUIP[k]||!EQUIP[k].who||EQUIP[k].who.some(id=>member(id));
  /* in order (the user, Dec 21): garden gear, then whose (Kaitlyn first, then the party's usual order; for anyone last), weapon, clothes,
     accessory, then by price */
  const WHO=['kaitlyn','dizzy','ivy','tiny','tituba','tex','dracula'], SLOT={weapon:0,clothes:1,acc:2};
  const rank=k=>{ const E=EQUIP[k]; if(!E) return [-1,0,0]; const w=E.who&&E.who.length===1?WHO.indexOf(E.who[0]):E.who?WHO.length:WHO.length+1;
    return [w<0?WHO.length:w,SLOT[E.slot]??3,0]; };
  const cost=k=>(EQUIP[k]||GEAR.find(x=>x.id===k)||{}).cost||0;
  keys=keys.slice().sort((a,z)=>{ const A=rank(a), Z=rank(z); return A[0]-Z[0]||A[1]-Z[1]||cost(a)-cost(z); });
  return keys.filter(k=>!G.gear[k]&&here(k)).map(k=>{ const E=EQUIP[k], g=GEAR.find(x=>x.id===k), it=E||g;
    const who=WIDE||!E?"":E.who?" For "+listAnd(E.who.filter(id=>member(id)).map(id=>PARTY_INFO[id].name))+".":" For anyone.";
    return {name:it.name,cost:it.cost,art:E?{shop:equipPic(k)}:undefined,eq:E?k:undefined,desc:E?equipDesc(k)+who:cap(it.desc)+(/\.$/.test(it.desc)?"":".")+" Garden gear.",
      buy:()=>{ G.gear[k]=1;
        /* a better flute goes straight into her hands */
        const r=FLUTE_RANK.indexOf(k);
        if(r>=0&&r>FLUTE_RANK.indexOf(equipOf('kaitlyn').weapon||'recorder')){ equipOf('kaitlyn').weapon=k; refitMember('kaitlyn'); } }}; });
}
const pawn=(k,n)=>{ G.pawn[k]=(G.pawn[k]||0)+n; };
/* a good's picture (shop items/<name>), fitted into a box centred on cx,cy */
function drawGoodIcon(c,k,cx,cy,box){
  if(GOODS[k].tint&&typeof drawWardIcon==='function'&&drawWardIcon(k,cx,cy,box,box)) return;   /* (a Wardrobe item, its row's picture recoloured: 35-boutique.js) */
  if(drawShopPic(GOODS[k].pic||GOODS[k].name.toLowerCase(),cx,cy,box,box)) return;
  /* no picture yet: a round token in its colour, with a shine */
  const r=box*0.32, col=GOODS[k].col||'#c8c8c8';
  c.save(); const g=c.createRadialGradient(cx-r*0.35,cy-r*0.4,r*0.1,cx,cy,r);
  g.addColorStop(0,'#ffffff'); g.addColorStop(0.35,col); g.addColorStop(1,'rgba(0,0,0,.35)');
  c.fillStyle=col; c.beginPath(); c.arc(cx,cy,r,0,TAU); c.fill(); c.fillStyle=g; c.globalAlpha=0.6; c.fill(); c.globalAlpha=1;
  c.lineWidth=Math.max(1,r*0.12); c.strokeStyle='rgba(20,20,40,.7)'; c.stroke(); c.restore();
}
/* what eating or drinking a good does (forage: eat, food: use), in words */
const goodEffect=k=>GOODS[k].eat||GOODS[k].use;
/* (effText, useGood, eatGood and battleItems: 26-items.js) */
const isGoodKey=k=>k.startsWith('g:');
const itemName=k=>isGoodKey(k)?GOODS[k.slice(2)].name:SPECIES[k].name;
const itemCount=k=>isGoodKey(k)?G.goods[k.slice(2)]:G.crops[k];
const isDrink=k=>isGoodKey(k)&&!!GOODS[k.slice(2)].drink;          /* coffee, tea, cider, toddy */
const itemText=k=>isGoodKey(k)?effText(goodEffect(k.slice(2))):eatText(k);
const useItem=(k,id)=>isGoodKey(k)?useGood(k.slice(2),id):applyFood(k,id);
