/* ================================================================
   WHAT THE NEWER FINDS ARE FOR (Dec 29, 2026; the user: "add these and some other newer items to NPC like/dislike lists where
   appropriate and consider if any should be ingredients for cooking or crafting")
   Who loves and who can't stand what the sea, the park, the graveyard, the woods, the well and the dungeons turn up, added here to LOVES and
   DISLIKES (32-social.js). The dishes (Pecan Pie, Fiddlehead Skillet, Seaweed Salad) are in 54-cooking.js, the crafts (Sea Glass Chime,
   Graveyard Posy) in 61-gear50.js. FIND_WORDS: somebody's own words on the gift card, where the thing calls for them.
   LATE_FINDS: from places it would spoil to hear of: Scooter only has a rumor about one once she's come across it.
   ================================================================ */
{ const add=(M,L)=>{ for(const n in L) if(M[n]) L[n].forEach(k=>{ if((GOODS[k]||SPECIES[k])&&!M[n].includes(k)) M[n].push(k); }); };
  add(LOVES,{
    /* (the user's own: Doc's piña colada and glazed salmon; the shake's Cap'n's, Chason's and Phil's; Lil's espresso and lavender latte) */
    Doc:['colada','glazedsalmon','satsumatart','eyedrops'], "Cap'n":['shake','crabboil','pieceofeight','tricorn','halfhotdog'], Chason:['shake','omelette','ramps','seaweed','pecanpie','squashcasserole','pepper'], Phil:['shake','pretzel','scratchoff'],
    Lil:['espresso','latte','muscadinejelly','marble','windupkey','loosescrew'],
    Ginger:['tea','sunbread','tinyfiddle','lozenge','owlfeather','frigatefeather','moonfeather','featherjar'], Gerald:['fiddlehead','turkeytail','fernskillet','pecanpie','berryjam','citronella','honeycake'], Ruby:['gardensalad','avotoast','cavepearl','glowdust','seaweedsalad'],
    Scooter:['cobbler','jarhum','scratchoff','pecans'], 'Sister Colette':['spanishmoss','umbrella','violetwax','sevcandles','brassheart'], Panama:['amberglass','goldtooth','pieceofeight'],
    Dracula:['inkpot','ledgerpage','honeycake'], Bella:['bouncyball','oldboot']});
  add(DISLIKES,{
    "Cap'n":['oldboot','beachplum'], Ginger:['stinkbomb','loosescrew'], Gerald:['oldcan','spanishmoss'], Ruby:['seaweed','spanishmoss','oldboot','oldcan'], Doc:['turkeytail','goldtooth'], Lil:['seaweedsalad'],
    Phil:['seaweed','seaweedsalad'], Dracula:['mirror','citronella','seaweedsalad'], Scooter:['seaweed'], 'Sister Colette':['mirror','scratchoff'], Chason:['oldcan']});
  add(PET_LIKES,{Bella:['halfhotdog','potroast']});
  /* (never both at once for the same one) */
  for(const n in LOVES) if(DISLIKES[n]) LOVES[n]=LOVES[n].filter(k=>!DISLIKES[n].includes(k)); }
const FIND_WORDS={Ginger:{owlfeather:"\"An owl's. Run your finger along the edge. That's why you never hear them coming.\"",gullfeather:"She holds it up to the window. \"...A laughing gull. They really do, you know.\"",
    frigatefeather:"\"They can sleep while they're flying. I think about that a lot.\"",blackfeather:"\"A crow's. They remember faces. This one must like yours.\"",turkeyfeather:"\"Look at the bars on it. Like staff lines.\"",
    featherjar:"\"I already have a jar of... Now I have two. I've always wanted two.\"",moonfeather:"She doesn't say anything. She just turns off the lamp, to see it better."},Doc:{colada:"\"There's a little umbrella. ...I'm keeping the umbrella.\""},Lil:{latte:"\"LAVENDER. In my COFFEE. Who thought of this? I want to hire them.\""},
  Phil:{shake:"He drinks it at the bar, in front of everyone, without blinking."},Bella:{oldboot:"She carries it off by the tongue. You won't be seeing it again."},Gerald:{fiddlehead:"\"Two weeks a year, those. You spent one on me.\""},
  "Cap'n":{halfhotdog:"He eats it in one bite. \"...Where's the other half?\""},
  Dracula:{no_mirror:"He looks into it for a long time. \"It is broken.\""}};      /* (no_<good>: for one they can't stand) */
for(const n in FIND_WORDS) GIFT_HEAD[n]={...FIND_WORDS[n],...(GIFT_HEAD[n]||{})};
const LATE_FINDS=['pieceofeight','tricorn','marble','windupkey','cavepearl','glowdust','jarhum','violetwax','sevcandles','brassheart','goldtooth','ledgerpage','ghostpipe','spiderlily'];
rumorRows=(was=>function(){ const L0={}; for(const n in LOVES){ L0[n]=LOVES[n]; LOVES[n]=LOVES[n].filter(k=>!LATE_FINDS.includes(k)||seenGood(k)); } try{ return was.apply(this,arguments); } finally { for(const n in L0) LOVES[n]=L0[n]; } })(rumorRows);
