/* ================================================================
   PANAMA (the user, Dec 22, 2026): a drifter with a market cart, always completely serious, always outlandish
   Where he is (PAN_PLACES): each day he sets up twice, 8 AM to 1 PM and 1:30 to 7 PM, somewhere picked for the day from the places
   open to Kaitlyn (`w`: how likely; PAN_AWAY: how likely it's nowhere she can go); some evenings, once she's met him, he's in the
   Tipsy Toad without his cart. `met`: only once she's met him (he's first met at one of his usual places). Nobody sees him come or
   go: while she's in the place he stays, however late it gets, and he moves on once she's out of it (panamaPlace).
   A new place for him, a dungeon to restock in before a boss, is one line of PAN_PLACES:
     {id:'<place>', w:0, when:()=>true or false, at:[x,y], dir:4, cart:[x,y], spots:[[x,y,dir],...], stock:[['tonic',140],...]}
   at: where he stands, cart: the middle of its foot (leave it out for none, and then he sells nothing), both in the place's own px,
   on open ground off the ways through; when: he's there whenever it says so, whatever the day (w isn't needed then); spots: where
   he potters, by the cart. Look at it with panamaAt('<place>') in the console (?alltest), panamaAt() for his usual day again.
   His cart (assets/sprites/panama_cart.webp, python tools/build_cart.py) is solid at its foot; its lantern's lit after dark.
   His hearts, gifts and Lore page are 32-social.js's, as everyone's, filled in here. A Blurry Photo is what he wants most
   (panamaPhoto). Panama Jr., his son, is the pineapple he carves (the user, Dec 24): not there at first. From the Heartwood's Sapling, or
   JR_AFTER days after she's met Panama if that's later, he's seen whittling a piece of pineapple wood (jrMay, jrWork); JR_DAYS after she first
   sees it (G.story.jrWood, the day) he's finished (jrDone): on the cart's little chest while he isn't in his father's hands (drawJr, from his fighting
   design), and she's introduced (PANW.jr). A save that had met him keeps him; the test modes have him. What he is and how strong is never explained. His boat, out to the ghost ship, is for later (drafts/story-bible.md).
   ================================================================ */

/* ---------- every word of his, to edit ----------
   A line of talk is a string, or {t:[one or more lines], and when: if, now (said first), w (as likely as that many), once (said a
   single time), hearts}; in t, K("words", face) is Kaitlyn's. Of several `now` lines that fit, the first in the list is said. His face follows his words (PANW.mood: "jajaja" and he's laughing...) */
const PANW={
  K:(text,face)=>({say:'kaitlyn',text,...(face?{face:'kaitlyn-'+face}:{})}), P:(text,face)=>face?{text,face:'panama-'+face}:text,
  mood:[[/jajaja/i,'panama-laughing'],[/There's a cat|Walks on two legs|don't call him/,'panama-warning'],[/cigar|Never smoke/i,'panama-cigar'],[/[Ii]s perfect|last pineapple/,'panama-grin']],
  info:{role:"Panama's cart",where_names:{beach:"the beach",trail:"the dune trail",swamp:"the slough",cove:"the cove"},      /* (only those open to her yet) */
    get where(){ const L=Object.keys(this.where_names).filter(placeOpen).map(k=>this.where_names[k]); return "Wherever the cart is: "+listAnd(L)+", mostly. Now and then the village, or a table at the Tipsy Toad"+(placeOpen('mountain')?". Once, somebody says, the top of a mountain":""); },
    about:"Nobody knows his name; they go by the hat. He lives out of a market cart with a canopy, a trumpet and a great many pineapples, each of them the last one. He has never once been seen to joke.",
    hint:"Pineapples, a good cigar, something cold with an umbrella in it, and proof of things nobody believes in.",
    hate:"Paperwork, and anything meant to calm him down."},
  gifts:{blurryphoto:"Panama takes off his hat.",maraca:"Now there are two again.",lastpineapple:"His last pineapple. It came back!",footprint:"Panama measures it. Twice."},      /* (on the gift card, for these) */
  hello:{
    swamp:["Buenas. You came by the boards. Good. The ones who come by the water, I do not sell to.",{text:"Some call me Panama, for the hat. You...you can call me Panama because it is also my name.",face:'panama-grin'},{text:"The hat is from Ecuador. Jajaja.",face:'panama-grin'},"You need a pineapple. I can see it, chiquita."],
    any:["Buenas. You look like a person with no pineapple.",{text:"Some call me Panama, for the hat. You...you can call me Panama because it is also my name.",face:'panama-grin'},{text:"The hat is from Ecuador. Jajaja.",face:'panama-grin'},"This is my cart. She is my store, my house, and one time, my boat. Sí, my everything. If only we had a son..."]},
  lines:()=>{ const {K,P}=PANW, at=(...a)=>()=>a.includes(G.area), cat=()=>beatN('kathmandu')>0, jr=PANW.jr; return [
    /* everyday */
    {t:["This pineapple? Is my last pineapple, sí. Very cheap. Very good deal.",K("There are eleven behind it.",'questioning'),"Those are also my last pineapple."],w:2,if:()=>!!panCart()},
    "I was struck by lightning two times. The first, was accident.",
    "This hat has been to more countries than me. And I have been to them all.",
    "Last year I played trumpet at four weddings. One of them invited me. Jajaja.",
    {t:["The cart has one wheel here and one wheel there. People say, Panama, that's not enough wheels.","I say, for what?"],if:()=>!!panCart()},
    {t:["I had a parrot. He left me for a better offer.","I read the offer. I would also go to Margaritaville."]},
    {t:["There's a shark out there who owes me forty coins.",K("...A shark?",'questioning'),"He knows which one he is."]},
    {t:["Never smoke a cigar near a pineapple, unless his back is turned.",K("And which side of a pineapple is the back?",'questioning'),"Look at the front of the pineapple, like so, sí? And turn him around."]},
    {t:["I go to the doctor with the X-ray machine. He says, Panama, there's a pineapple in there.","I said, Doctor, that's between me and the pineapple! Jajaja."]},
    "This trumpet plays only in one key. For the other keys, I have to play the trumpet.",
    {t:["I won this cart at dominoes. Then I lost it. Then I won it again.","The donkey, I did not win again."],if:()=>!!panCart()},
    "I sleep in the case of the guitarrón. The guitarrón sleeps in the cart. We take turns with the good pillow.",
    {t:["You want to know the secret of the business? When they say no, you play the trumpet.","If they still say no, you play it closer. Jajaja."]},
    {t:["Somebody told me I should relax. I asked him, from what? He had no answer.","That was nine years ago. He still writes."]},
    "Yesterday I saw a pelican eat a whole sandwich in the paper. He read it first. Is perfect.",
    {t:["The certificate on the hair is real. I know, because I made it myself, very carefully."],if:()=>panStock().some(x=>x[0]==='bigfoothair')},
    /* the cat on the dunes */
    {t:[P("You walk those dunes at night, you keep your eyes open. There's a cat out there. Big one. Walks on two legs.",'warning'),K("...On two legs.",'concerned'),P("People call him Kathmandu. I don't call him. This is how he doesn't come.",'warning')],once:'pancat',w:14,if:()=>!cat()&&at('trail','beach','swamp','cove')()},
    {t:[P("The cat was here last night. I know because the pineapples all face the wall and tremble.",'warning')],if:()=>!cat()&&!!(G.story.once&&G.story.once.pancat)&&!!panCart(),w:2},
    {t:["You fought the cat? The one on two legs?","And you're here, with all your arms. Is perfect. I owe somebody five coins."],once:'pancatwon',now:true,if:cat},
    /* the piece of wood he's carving, before it's finished (jrWork) */
    {t:[K("What are you carving?",'questioning'),"Pineapple wood.",K("Pineapples don't have wood.",'side-eye'),"This one does.",{run:()=>jrSeen()}],once:'panwood',now:true,if:()=>jrWork()&&(jrHeld()||!!G.story.jrWood)},
    {t:"It isn't done. Every day I take a little away, and every day there's more of it.",if:()=>jrWork()&&!!(G.story.once&&G.story.once.panwood),w:3},
    /* Panama Jr. (the pineapple doll he carves; he's on the cart's little chest: drawJr) */
    {t:[P("This is my son. Panama Jr.",'grin'),K("...That's a pineapple.",'questioning'),"He has his mother's hair.",K("It's nice to meet you, Panama Jr.",'bashful'),"He likes you. He doesn't wave at everybody."],once:'panjr',now:true,if:()=>!!panCart()&&jrDone()&&!jrHeld()},
    {t:["I cut his hair this morning. He didn't cry.",K("He's smiling.",'questioning'),"He's very brave."],if:()=>jr()&&!!panCart()},
    {t:P("He's small. Don't fight him. I'm serious.",'warning'),if:jr},
    {t:["One night, a man tried to take the cart. I was asleep.",K("What happened?",'concerned'),"Panama Jr. was awake.",P("And the man has not been seen again.",'warning')],if:jr},
    {t:"I don't play dominoes with Panama Jr. anymore. He never says anything. He only smiles. He has forty of my coins.",if:jr},
    {t:[K("Doesn't he mind you selling the... you know.",'side-eye'),"Those are pineapples. He's my son.",P("Please don't say it again in front of him.",'warning')],if:()=>jr()&&!!panCart()},
    {t:[P("The cat man, he came up to the cart one time. He looked at me. He looked at Panama Jr.",'warning'),"Now he doesn't come up to the cart."],if:()=>jr()&&!cat()&&!!(G.story.once&&G.story.once.pancat)},
    {hearts:3,t:["When I carve, I do not decide anything. I only take away what isn't him.","One day I took away a little more, and my son was looking at me."],if:jr},
    {hearts:5,t:["Before, on the road, I talked and nobody was there.","Now I talk and nobody answers. Is very different."],if:jr},
    /* the photo */
    {t:["I have a collection. Only real things. The comb of a mermaid. A letter from a whale. He has very bad writing.","One thing is missing. One. A photo of Bigfoot.",K("Like... THE Bigfoot?",'questioning'),"You know another one?","If you ever find a photo, you bring it to Panama. Not for money. For the wall of the cart. The Wall of Distinction.",{run:()=>loveFound('Panama','blurryphoto')}],once:'panfoot',now:true,if:()=>!!(G.story.met&&G.story.met.Panama<G.day)&&!G.story.panPhoto},
    {t:"No photo yet? It's okay. He's shy. I also was shy. It was one afternoon.",if:()=>!!(G.story.once&&G.story.once.panfoot)&&!G.story.panPhoto&&!G.gear.blurryphoto,w:2},
    {t:[K("I do have a photo of him. But it's mine. It's lucky.",'bashful'),"Then you keep it. A person needs one.","But he's a big man, and the woods are full of bushes. If there's another photo, I'm here. Or not here. You'll find me."],once:'panmine',now:true,if:()=>!!(G.story.once&&G.story.once.panfoot)&&!G.story.panPhoto&&!!G.gear.blurryphoto&&!(G.goods.blurryphoto>0)},
    {t:"The photo, at night I turn it to face the window. So he can see out.",if:()=>!!G.story.panPhoto,w:2},
    /* where he is */
    {t:"The gulf is very good today. I gave it some notes.",now:true,if:at('beach')},
    {t:["There's a cave over there. I shouted my name in it.","It was somebody else who answered. Very polite. Jajaja."],now:true,if:at('cove')},
    {t:"Here, the pines. There, the sand. In the middle, me. This is called location.",now:true,if:at('trail')},
    {t:"The alligators and me, we have an understanding. They understand, and I stand over here.",now:true,if:at('swamp')},
    {t:["So many people in a village. Eight, nine. I don't know how you do it.","And everybody says good morning. Ay de mi..."],now:true,if:at('town')},
    {t:[K("How did you get the cart up HERE?",'amazed'),"Same as anybody. One wheel, then the other wheel.","Don't tell the pineapples how high it is."],now:true,if:at('mountain')},
    {t:[K("PANAMA? How did you get down HERE?",'amazed'),"I told you. I leave early.",K("With the CART?",'amazed'),"One wheel, then the other wheel.","The ladder, we don't talk about the ladder."],once:'panroots',now:true,if:at('mossgarden')},
    {t:["Is very quiet down here, no?",K("...You can't hear it?",'questioning'),"Hear what?","...Buy two of everything."],now:true,if:at('mossgarden')},
    {t:["You're going that way.",K("Yeah.",'determined'),"Then today it's the same price. But I'm not going to laugh when I say it."],now:true,if:at('mossgarden')},
    {t:"I don't bring the cart inside. One time, I brought the cart inside. Phil remembers.",now:true,if:at('bar')},
    {t:"The rain is free. I tried to sell it one year. Too much competition. Jajaja.",if:()=>rainy()&&G.area!=='bar',w:2},
    /* one heart to five */
    {hearts:1,t:["You again. Good. I told the pineapples about you.","They had no comment."]},
    {hearts:1,t:["For you, the friend price.",K("Isn't that the same price?",'side-eye'),"Yes. But I say it warmer."]},
    {hearts:2,t:["I was in Panama one time, for an afternoon. A chiquita at the port sold me a pina colada and told me she liked my mustache, and one afternoon became a decade.","Oh, my sweet Margarita..."]},
    {hearts:2,t:["I'll teach you something. If you're lost, sit down and open a store.","In five minutes somebody comes to tell you you can't have a store there. Then you ask them the way. Jajaja."]},
    {hearts:3,t:["You play the flute. I heard you, over the water. I took my hat off, and it was raining.",K("Do you play with anybody?",'questioning'),"We were a mariachi of eight. Now it's me. But I still leave the room for the others, in the song. Is perfect."]},
    {hearts:3,t:["Mi abuela sold fruit from this same cart. She also had only one last pineapple.","It was a very long life. Jajaja.",P("And your abuela, Senora Sunshine? Sí...she was last pineapple of the village.",'warning')],if:()=>!!panCart()},
    {hearts:4,t:["I don't stay in places. If you stay, people learn when you're coming, and then one day you're late.","...I've been past here four times this week. Don't say anything."]},
    {hearts:4,t:["One day you'll go someplace nobody goes. Very dark, no signs, something big behind the door.","Look for the cart. I'll be there for you.",K("How?",'questioning'),"I leave early."]},
    {hearts:5,t:["People ask me what happened to the other seven mariachiadors.","They went home. First one. Then the other. Then the other. Then the other. Then the other. Then one came back. Then the other. Then the other.","Then one came back. Then I say, \"I cannot keep up with this!\" And the next one who left, was Panama.","He was my cousin, with same name as me. Then the last one left, and then it was only me. But now...I have a son...and we have you, chiquita.","Is perfect."]},
    {hearts:5,t:["Take this. It's my last pineapple.",K("Panama, there are eleven more right-",'side-eye'),P("No. There is only one of this one.",'warning'),{run:()=>{ G.goods.lastpineapple=(G.goods.lastpineapple||0)+1; (G.lore.found||(G.lore.found={})).lastpineapple=1; sfxAt('gift_love'); say("He gave you his last pineapple."); autoSave(); }}],once:'panlast',if:()=>!!panCart()},
  ]; },
  photo:()=>{ const {K,P}=PANW; return [P("..."),P("Where did you get this."),K("It's a bit blurry. Sorry. Every picture of him comes out like that.",'bashful'),P("Is perfect. All the real ones are blurry. Jajaja.",'laughing'),
    P("The sharp ones, that's a man in a suit. I know the man. I sold him the suit."),P("This one goes on the wall of the cart. Over the bed. Thank you.",'grin')]; },
  /* what's overheard when he's near someone (80-village-life.js: LIFEW.chats) */
  chats:[
    {who:['Phil','Panama'],d:'...',L:[['Phil',"Same table?"],['Panama',"The one by the door. In case."],['Phil',"In case of what?"],['Panama',"In case."]],if:()=>G.area==='bar'},
    {who:['Phil','Panama'],d:'!',L:[['Phil',"You still owe me for the ceiling."],['Panama',"I paid you."],['Phil',"In fruit."],['Panama',"In very good fruit."]],if:()=>G.area==='bar'},
    {who:["Cap'n",'Panama'],d:'!',L:[["Cap'n","Mine was as long as the boat."],['Panama',"Mine was as long as the sea."],["Cap'n","...Son, that's the gulf."]]},
    {who:["Cap'n",'Panama'],d:'?',L:[['Panama',"You want to trade the fry?"],["Cap'n","For what?"],['Panama',"For a different fry."],["Cap'n","...I'm listenin'."]]},
    {who:['Scooter','Panama'],d:'♪',L:[['Scooter',"You any good on that trumpet?"],['Panama',"I only play it to win arguments."],['Scooter',"...You ever lose one?"],['Panama',"No."]]},
    {who:['Lil','Panama'],d:'?',L:[['Lil',"What's in the crates?"],['Panama',"Nobody knows."],['Lil',"I'll take six."]]},
    {who:['Lil','Panama'],d:'...',L:[['Lil',"Do you sort them? The pineapples?"],['Panama',"By personality."],['Lil',"...That's what I do."]]},
    {who:['Gerald','Panama'],d:'!',L:[['Gerald',"Pineapples won't grow this far north."],['Panama',"Please. Not in front of them."]]},
    {who:['Doc','Panama'],d:'...',L:[['Doc',"How's the, um. How's the pineapple?"],['Panama',"He's well. He asks about you."]]},
    {who:['Ruby','Panama'],d:'♥',L:[['Ruby',"Darling, who made that poncho?"],['Panama',"The wind."],['Ruby',"...Can I have his number?"]]},
    /* about Panama Jr., once she's met him */
    {who:['Doc','Panama'],d:'?',L:[['Doc',"Is your son, um. Is he eating well?"],['Panama',"Are you kidding me, Doctor?"],['Doc',"Right. Sorry."],['Panama',"Three times a day."]],if:()=>PANW.jr()},
    {who:['Lil','Panama'],d:'?',L:[['Lil',"How much for the little guy?"],['Panama',"That's my son."],['Lil',"...How much for the chest?"],['Panama',"That's where he keeps his heart."]],if:()=>PANW.jr()&&!!panCart()},
    {who:['Gerald','Panama'],d:'...',L:[['Gerald',"He's grown."],['Panama',"One ring since spring."],['Gerald',"They do that."]],if:()=>PANW.jr()&&!!panCart()},
    {who:['Sister Colette','Panama'],d:'...',L:[['Sister Colette',"He doesn't blink."],['Panama',"No."],['Sister Colette',"...I like him."]],if:()=>PANW.jr()&&!!panCart()}],
  jr:()=>!!(G.story.once&&G.story.once.panjr),      /* (she's met him) */
  crateEmpty:"One crate a day. More than that, it isn't a mystery, it's a problem.",
};

/* ---------- what he sells ---------- */
Object.assign(GOODS,{
  lastpineapple:{name:"Last Pineapple",      value:0, kind:'food', col:'#e8a830', use:{hp:40,mp:10}, flavor:"His last one. There were eleven behind it."},
  chococigar:   {name:"Chocolate Cigar",     value:0, kind:'food', col:'#5a3420', use:{mp:40}, flavor:"The finest Cuban, he says. The finest Cuban chocolate, he says, a while later."},
  colada:       {name:"Piña Colada",         value:0, kind:'food', drink:true, pic:'pina colada', col:'#f4ecc8', use:{hpAll:30,mpAll:30}, flavor:"One glass, five straws. He won't make it without the umbrella."},
  mango:        {name:"Mango",               value:0, kind:'food', col:'#f0902a', use:{hp:25,mp:25}, flavor:"So ripe you can smell it from the path. Eat it over a sink, he says. Or an ocean."},
  maraca:       {name:"Single Maraca",       value:8, kind:'drop', full:true, col:'#d83a2a', flavor:"There used to be two. He doesn't want to talk about it."},
  bigfoothair:  {name:"Certified Bigfoot Hair",value:6, kind:'drop', full:true, pic:'bigfoot hair', col:'#7a5638', flavor:"The certificate is in his handwriting. Smells like goat."},
});
const PAN_CRATE=60, PAN_CRATES=['rottenegg','maraca','lastpineapple','mirror','button','bigfoothair','stinkbomb','sanddollar','tonic','chococigar','pearl','powder'];      /* (a Mystery Crate: its price, and what might be in one) */
/* (his spots are all to one side of the cart, far enough off that none of him, stick and poncho and all, ever covers it: the user, Dec 23) */
const PAN_PLACES=[
  {id:'beach',w:5,at:[278,446],dir:3,cart:[334,440],spots:[[278,446,3],[268,456,4],[272,440,2]],
    stock:[['lastpineapple',55],['mango',50],['colada',300],['chococigar',45],['sunscreen',60],['umbrella',190],['bait',550],['maraca',35]]},
  {id:'cove',w:4,at:[440,446],dir:3,cart:[516,438],spots:[[440,446,3],[428,456,4],[432,440,2]],
    stock:[['lastpineapple',55],['mango',50],['chococigar',45],['bait',550],['chum',230],['net',80],['lozenge',40],['antidote',30]]},
  {id:'trail',w:4,at:[318,656],dir:3,cart:[386,650],spots:[[318,656,3],[310,660,4],[314,648,2]],
    stock:[['lastpineapple',55],['mango',50],['chococigar',45],['sunscreen',60],['antidote',30],['eyedrops',30],['cheese',70],['bigfoothair',30]]},
  {id:'swamp',w:5,at:[994,640],dir:3,cart:[1076,606],spots:[[994,640,3],[984,646,4],[992,650,2]],
    stock:[['lastpineapple',55],['mango',50],['chococigar',45],['antidote',30],['tonic',140],['potentchum',450],['net',80],['bigfoothair',30]]},
  {id:'town',w:2,met:true,at:[252,446],dir:4,cart:[184,436],spots:[[252,446,4],[262,452,4],[256,440,5]],
    stock:[['lastpineapple',55],['colada',300],['chococigar',45],['mirror',100],['powder',95],['maraca',35],['bigfoothair',30]]},
  {id:'mountain',w:1,met:true,at:[563,288],dir:4,cart:[596,284],spots:[[563,288,4],[553,292,4],[560,284,1]],
    stock:[['lastpineapple',55],['colada',300],['salts',40],['blanket',65],['tonic',140],['bigfoothair',30]]},
  /* (under the Heartwood, before the Nest: as he promised, "someplace nobody goes". Only while she's down there, and once she's met him) */
  {id:'mossgarden',w:0,when:()=>G.area==='mossgarden'&&!G.indoors&&knownFolk('Panama')&&!withoutKait()&&!rootsOver(),at:[346,512],dir:3,cart:[452,506],spots:[[346,512,3],[336,518,4],[340,506,2]],
    stock:[['lastpineapple',55],['mango',50],['chococigar',45],['cake',550],['sunscreen',60],['umbrella',190],['courage',240],['tonic',140],['lozenge',40],['colada',300]]},
  {id:'bar',at:[330,420],dir:2,spots:[[330,420,2],[228,410,6],[172,316,6],[405,370,2],[339,273,0]]},      /* (evenings: PAN_NIGHTS) */
];
const PAN_AWAY=3, PAN_NIGHTS=3;      /* (how likely it's nowhere, beside the places' w; one evening in so many at the Toad) */

/* ---------- where he is ---------- */
const PAN={at:null,area:undefined,test:null,photoT:0,img:null};
const panHash=n=>{ let h=(wxSeed()^Math.imul(n+77,2654435761))>>>0; h^=h>>>15; h=Math.imul(h,2246822519)>>>0; h^=h>>>13; return (h>>>0)/4294967296; };
function panPick(part,day=G.day){
  const met=knownFolk('Panama'), L=PAN_PLACES.filter(p=>p.w&&(!p.met||met)&&placeOpen(p.id)), n=L.reduce((a,p)=>a+p.w,PAN_AWAY);
  let q=panHash(day*3+part)*n; for(const p of L) if((q-=p.w)<0) return p.id; return null; }
/* where he'll be on a day, morning and afternoon (null: nowhere), for the calendar (42-wide-menus.js), once she's met him */
const panDay=day=>knownFolk('Panama')&&!PAN_PLACES.some(p=>p.when&&p.when())?[panPick(0,day),panPick(1,day)]:[];
CAL_DAY.push(day=>{ if(festOf(day)&&festOf(day).xmas) return []; const [a,c]=panDay(day), nm=k=>k==='town'?"in town":k==='mountain'?"up on Mount Smoky":k==='beach'?"at the beach":k==='trail'?"on the dune trail":"at "+PLACES[k].name; if(!a&&!c) return [];
  return [[a===c?"Panama will be "+nm(a)+".":a&&c?"Panama will be "+nm(a)+" in the morning, then "+nm(c)+".":"Panama will be "+nm(a||c)+(a?" in the morning.":" in the afternoon."),'#ffd8a0']]; });
/* where he'd be by the day and the hour */
function panWant(){
  if(PAN.test) return PAN.test; if(openingOn()||endingOn()) return null;
  const s=PAN_PLACES.find(p=>p.when&&p.when()); if(s) return s.id;
  const c=G.clock; if(c<8*60) return null; if(c<13*60) return panPick(0);
  if(c>=13*60+30&&c<19*60) return panPick(1);
  return c>=19*60+30&&knownFolk('Panama')&&Math.floor(panHash(G.day*3+2)*PAN_NIGHTS)===0?'bar':null; }
/* where he is: he never comes or goes before her eyes */
function panamaPlace(){
  if(openingOn()||endingOn()) return null;
  const a=G.indoors?'house':G.area; if(PAN.area!==a){ PAN.area=a; PAN.day=-1; PAN.at=panWant(); return PAN.at; }
  const h=G.clock/10|0; if(PAN.day===G.day&&PAN.h===h&&!PAN.test) return PAN.at; PAN.day=G.day; PAN.h=h;      /* (looked at again every ten minutes of the day) */
  const w=panWant(); if(w!==PAN.at&&w!==a&&PAN.at!==a) PAN.at=w; return PAN.at; }
const panHere=()=>PAN_PLACES.find(p=>p.id===G.area&&PAN.at===p.id)||null, panCart=()=>{ const p=!G.indoors&&panamaPlace()===G.area&&panHere(); return p&&p.cart||null; }, panStock=()=>{ const p=panHere(); return p&&p.stock||[]; };
{ const F={name:"Panama",art:'panama',sched:PAN_PLACES.map(p=>({t0:0,t1:DAY_END+60,place:p.id,at:p.at,dir:p.dir,reach:44,...(p.stock?{shop:'panama'}:{}),on:()=>panamaPlace()===p.id,life:{spots:p.spots,counter:null}}))};
  F.obj={name:F.name,art:F.art,folk:F}; F.rt={}; FOLK_PEOPLE.push(F); FOLK_BY_NAME.Panama=F; }
/* look at him somewhere, at noon (the test modes only); with no place, he's back to his usual day */
function panamaAt(id){
  if(!ALL_TEST&&!PARTY_TEST) return "Open the game with ?alltest first."; PAN.area=undefined; if(!id){ PAN.test=null; return "His usual day."; }
  const p=PAN_PLACES.find(q=>q.id===id); if(!p) return "Places: "+PAN_PLACES.map(q=>q.id).join(', ');
  PAN.test=id; story=null; G.scene='world'; G.indoors=false; G.area=id; placeImg(id); if(id!=='bar') G.clock=12*60; else if(G.clock<18*60) G.clock=20*60;
  G.player.x=p.at[0]+(p.cart?0:24); G.player.y=p.at[1]+18; G.player.dir=0; return "Here."; }

/* ---------- his cart ---------- */
const PAN_CART={h:108,ratio:460/473,mid:0.478,half:0.35,deep:0.17,lamp:[-0.38,-0.65],jr:[-0.278,-0.488,0.152]};      /* (its height beside a person's 69, at size 1; in shares of its width: where its body's middle is, half its body, how deep it stands; its lantern; where Panama Jr. stands on the little chest, and how tall) */
const cartImg=()=>PAN.img||(PAN.img=fetchImg('assets/sprites/panama_cart.webp')), jrImg=()=>PAN.jr||(PAN.jr=fetchImg('assets/sprites/panama_jr.webp'));
const cartW=y=>PAN_CART.h*PAN_CART.ratio*placeKait(y);
const inCart=(c,x,y,m=0)=>{ const W=cartW(c[1]); return Math.abs(x-c[0])<W*PAN_CART.half+m&&y>c[1]-W*PAN_CART.deep-m&&y<c[1]+2+m; };
const cartSolid=(x,y)=>{ const c=panCart(); return !!c&&inCart(c,x,y,3)&&!inCart(c,G.player.x,G.player.y+9,3); };      /* (never holding her, if she's somehow in it) */
{ const s=placeSolid; placeSolid=function(x,y,alone){ return cartSolid(x,y)||s(x,y,alone); }; }
function drawCart(c,x,y,W){ const im=cartImg(); if(!im.complete||!im.naturalWidth) return; const H=W/PAN_CART.ratio, was=c.imageSmoothingEnabled; c.imageSmoothingEnabled=true; c.drawImage(im,x-W*PAN_CART.mid,y-H,W,H); c.imageSmoothingEnabled=was; }
/* before Panama Jr.: when he's carved, and when he's done */
const JR_AFTER=14, JR_DAYS=5, jrTests=()=>ALL_TEST||PARTY_TEST, jrOut=()=>PANW.jr()||jrTests();      /* (days since she met Panama; days to finish him, from when she's first seen him at it; jrOut: she's met Panama Jr.) */
const jrDone=()=>jrOut()||!!G.story.jrWood&&G.day>=G.story.jrWood+JR_DAYS;
const jrMay=()=>jrDone()||!!G.story.jrWood||knownFolk('Panama')&&heartwoodStage()>=2&&G.day>=((G.story.met||{}).Panama||0)+JR_AFTER, jrWork=()=>jrMay()&&!jrDone();
function jrSeen(){ if(!G.story.jrWood&&jrWork()) G.story.jrWood=G.day; }
/* Panama Jr., watching the shop from the cart's little chest, but while he's in his father's hands being carved */
const jrHeld=()=>{ const o=FOLK_BY_NAME.Panama.obj; return !!(o.act&&o.act.act==='whittle'); };
function drawJr(c,x,y,W){ const im=jrImg(); if(!jrDone()||jrHeld()||!im.complete||!im.naturalWidth) return; const J=PAN_CART.jr, h=W*J[2], w=h*im.naturalWidth/im.naturalHeight, was=c.imageSmoothingEnabled; c.imageSmoothingEnabled=true; c.drawImage(im,x+W*J[0]-w/2,y+W*J[1]-h,w,h); c.imageSmoothingEnabled=was; }
function cartEnts(cam){ const c=panCart(); if(!c) return []; const W=cartW(c[1]), x=c[0]-cam.x, y=c[1]-cam.y;
  return [{y:c[1],o:'pancart',sh:q=>groundShadow(q,cartImg().naturalWidth?g=>drawCart(g,0,0,W):null,x,y-1,[[0,W*0.42]],0,cartImg().naturalWidth?'pancart'+Math.round(W):null),f:()=>{ drawCart(b,x,y,W); drawJr(b,x,y,W); }}]; }
function cartLights(area){ const c=area===G.area&&panCart(); if(!c) return []; const W=cartW(c[1]), x=c[0]+W*PAN_CART.lamp[0], y=c[1]; return [{x,y,r:W*0.9,col:'#ffcf80',a:0.8,fl:1},{x,y:c[1]+W*PAN_CART.lamp[1],r:W*0.16,col:'#ffb050',a:1,fl:1,core:2}]; }

/* ---------- his shop ---------- */
const crateIn=()=>PAN_CRATES[Math.floor(panHash(G.day*7+991)*PAN_CRATES.length)];
TOWN_SHOPS.panama={title:"Panama's Cart",act:"Shop",tag:"Panama",tabs:[{name:"The cart",empty:"...",items:()=>goodRows(panStock()).concat((G.daily.panCrate===G.day?[]:[(()=>{ const k=crateIn(); return {name:"Mystery Crate",cost:PAN_CRATE,art:{shop:'mystery crate'},
  desc:"Nailed shut. He doesn't know what's in it either, and he's never been so proud. One a day.",btn:"Buy",buy:()=>{ crateBuy(k); return false; }}; })()]))}]};

/* the crate, opened over the shop (the user, Dec 24: what was in it was easy to miss): it wobbles, goes up in a puff of dust, and there's what was in it,
   till a press. Pressed before the puff, it goes straight to it. What's in it is hers from the moment she pays */
let CRATE=null; const CRATE_AT={knock:[420,800,1080],poof:1380,show:1470,shut:1850};
function crateBuy(k){ const g=(typeof DROP_GEAR!=='undefined'&&DROP_GEAR[k])||k, had=!!G.gear[g]; G.coins-=PAN_CRATE; G.daily.panCrate=G.day; gainDrop(k); sfxAt('buy');
  CRATE={item:!had&&G.gear[g]&&EQUIP[g]?{gear:g}:{good:k},name:!had&&G.gear[g]&&EQUIP[g]?EQUIP[g].name:GOODS[k].name,at:G.t,n:0}; shopClampIdx(); autoSave(); }
function cratePress(){ const t=G.t-CRATE.at; if(t<CRATE_AT.poof) CRATE.at-=CRATE_AT.poof-t; else if(t>=CRATE_AT.shut){ CRATE=null; sfxAt('menu_confirm'); } }
function drawCrate(){
  const C=CRATE, t=G.t-C.at, A=CRATE_AT, tv=WIDE, w=tv?330:250, h=tv?290:226, cx=LW/2, x=cx-w/2, y=246-h/2, cy=y+(tv?138:106), z=tv?150:118, up=tv?1.6:1.4;          /* (up: a picture this much over its own size) */
  while(C.n<A.knock.length&&t>=A.knock[C.n]){ if(t<A.poof) sfxAt('crate_knock',0.7+C.n*0.15); C.n++; } if(!C.gone&&t>=A.poof){ C.gone=true; sfxAt('crate_open'); }
  wipeBuf(); b.globalAlpha=.6*clamp(t/160,0,1); px(b,tv?acrossX():0,0,SCR_W,LH,'#0d1410'); b.globalAlpha=1; panel(x,y,w,h); b.save(); b.imageSmoothingEnabled=true;
  if(t<A.poof+50){ const last=A.knock.filter(q=>t>=q).pop(), q=last==null?1e4:t-last, n=A.knock.indexOf(last)+1, a=Math.sin(q/26)*0.07*n*Math.exp(-q/130), hop=n?Math.max(0,Math.sin(Math.min(q,170)/170*Math.PI))*3.2*n:0, e=t<200?0.6+0.4*Math.sin(t/200*Math.PI/2):1, sw=t>A.poof-130?1+0.14*(t-A.poof+130)/130:1;
    b.translate(cx,cy+z*0.4-hop); b.rotate(a); b.scale(e*sw,e*sw); b.translate(0,-z*0.4); b.scale(up,up); drawShopPic('mystery crate',0,0,z/up,z/up); }
  else { const s=t-A.show, a=clamp(s/260,0,1), e=s<0?0.01:s<130?0.3+0.9*s/130:s<270?1.2-0.2*(s-130)/140:1; b.translate(cx,cy);
    b.save(); b.rotate(t/3800); for(let i=0;i<12;i++){ b.rotate(TAU/12); const L=z*(i%2?0.62:0.76), G2=b.createLinearGradient(0,0,0,-L); G2.addColorStop(0,'rgba(255,238,170,'+0.36*a+')'); G2.addColorStop(1,'rgba(255,238,170,0)'); b.fillStyle=G2; b.beginPath(); b.moveTo(0,0); b.lineTo(-(i%2?7:12),-L); b.lineTo(i%2?7:12,-L); b.closePath(); b.fill(); } b.restore();
    b.scale(e*up,e*up); drawShopPic(popPicKey(C.item),0,0,z*0.86/up,z*0.86/up); }
  b.restore();
  /* the dust: a ring of soft puffs, thrown out quick and hanging there */
  const d=t-A.poof; if(d>=0&&d<760) for(let i=0;i<18;i++){ const k=clamp(d/(520+(i*97)%240),0,1), out=1-Math.pow(1-k,3), an=i*2.399, R=z*(0.12+0.5*((i*37)%10)/10)*(0.35+out), r=z*(0.13+0.15*out)*(0.7+((i*53)%10)/16), px0=cx+Math.cos(an)*R, py0=cy+Math.sin(an)*R*0.8-out*8, al=0.92*Math.pow(1-k,1.2), c=i%3?'232,220,196':'196,176,144';
    const g=b.createRadialGradient(px0,py0,0,px0,py0,r); g.addColorStop(0,'rgba('+c+','+al+')'); g.addColorStop(0.6,'rgba('+c+','+al*0.75+')'); g.addColorStop(1,'rgba('+c+',0)'); b.fillStyle=g; b.beginPath(); b.arc(px0,py0,r,0,TAU); b.fill(); }
  blit();
  const shown=t>=A.show+120, fs=tv?wpx(20):25, name=shown?C.name:"Mystery Crate", f=fitText(name,w-26,fs,true,0.7); TS(f[0],cx,y+h-(tv?42:34),f[1],shown?WIN_TXT.gold:WIN_TXT.title,'center',true);
  if(t>A.shut&&Math.floor(t/500)%2===0) TS(HT("tap",""),cx,y+h-(tv?15:11),tv?wpx(11):16,WIN_TXT.dim,'center'); }
{ const draw=drawShop, key=shopKey, touch=shopTouch, page=gpShoulder;
  drawShop=function(){ draw(); if(CRATE) drawCrate(); };
  shopKey=function(k){ if(!CRATE) return key(k); if(isOk(k)||isBack(k)) cratePress(); };
  shopTouch=function(x,y){ if(!CRATE) return touch(x,y); cratePress(); };
  gpShoulder=function(...a){ if(!CRATE||G.scene!=='shop') return page(...a); }; }

/* ---------- his hearts, gifts and page ---------- */
function loveFound(n,k){ const F=G.lovesFound||(G.lovesFound={}); (F[n]||(F[n]=[])).includes(k)||F[n].push(k); }      /* (he's told her: it's on his page, and first among the gifts) */
FOLK.push('Panama'); FOLK_INFO.Panama=PANW.info; GIFT_HEAD.Panama=PANW.gifts; FOLK_MOOD.Panama=PANW.mood;
LOVES.Panama=['blurryphoto','lastpineapple','chococigar','colada','maraca','coffee','fishtacos','satsuma'];
DISLIKES.Panama=['citation','gavel','blanket','chamomile','bigfoothair'];
GIFT_MOOD.Panama={love:'panama-laughing',like:'panama-grin',fine:'panama-cigar',hate:'panama-warning'};
FOLK_TALK.Panama={hello:()=>PANW.hello[G.area]||PANW.hello.any,lines:PANW.lines()};
TALK_VOICE.panama=[270,'sawtooth'];
/* the photo: once the gift window's shut, his words for it (giveGift, 32-social.js; panamaTick, once a frame from updateFolk) */
const PAN_PHOTO_MS=2600;      /* (long enough to see the card fill) */
function panamaPhoto(){ if(!G.story.panPhoto){ G.story.panPhoto=G.day; PAN.photoT=PAN_PHOTO_MS; if(giftCard) giftCard.face='panama'; } }
function panamaTick(dt){ if(!G.story.jrWood&&G.scene==='world'&&jrHeld()&&panHere()&&Math.hypot(G.player.x-FOLK_BY_NAME.Panama.rt.x,G.player.y-FOLK_BY_NAME.Panama.rt.y)<190) jrSeen();
  if(PAN.photoT>0&&G.scene==='world'&&!story&&(PAN.photoT-=dt)<=0){ PAN.photoT=0; giftCard=null; const who=FOLK_BY_NAME.Panama.obj; if(panHere()){ talkingWith='Panama'; playStory(PANW.photo().map(t=>typeof t==='string'?{say:'npc',who,text:t}:t.say?t:{say:'npc',who,...t})); } } }
