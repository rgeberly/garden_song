/* ================================================================
   TITUBA AND TEX, the friends who join after Ivy and Tiny One
   Tituba, a Siamese stray, hangs around outside the Tipsy Toad in the evenings (from 6 PM,
   while the bar is open) from the first summer on, once Kaitlyn has met the folk who know
   about her (TITU_NEEDS: Doc, Lil, Phil, Cap'n and Bella, as the Lore has them).
   She sits in Bella's spot, so Bella hides behind Lil's stall (33-folk.js). The first time
   Kaitlyn says hello she turns her nose up ('aloof'), and Kaitlyn means to ask Doc. Then a
   "!" goes round them one at a time (TITU_TALK): Doc, Lil, the bartender, Cap'n. Kaitlyn
   can offer her any fish from her bag (the ask window, kind 'tituFish'): a catfish wins her
   over and she walks Kaitlyn home ('joined'); any other she snatches and then turns her nose up.
   Tex, an old tortoise, woke too early one winter and slid out onto the garden pool's ice,
   where he's stuck on his back (every winter from the first one, until he's helped).
   Kaitlyn rights him and warms him by the fire ('warm', within the scene), and he joins.
   At home: Tituba naps on the quilt, Tex sits in front of the hearth; at night she sleeps
   there and he pulls into his shell. G.story.titu: 'aloof' | 'joined'; tituDoc, tituLil,
   tituHint (the bartender's), tituCapn: who's had their say; G.story.tex: 'warm' | 'joined'.
   Their battle moves are ALLY_SKILLS.
   ================================================================ */
SPEAKER.tituba={get name(){ return PARTY_INFO.tituba.name; },col:'#d8c8ff'};
SPEAKER.tex={get name(){ return PARTY_INFO.tex.name; },col:'#b8d890'};
const TITU_DAY=DAYS_PER_SEASON+1;                /* the first day of the first summer */
const TEX_DAY=3*DAYS_PER_SEASON+1;               /* the first day of the first winter */
const TITU_TOWN={x:398,y:142};                   /* town px: on the cobbles in front of the Tipsy Toad */
/* at 6 PM she strolls out of the little alley on the Tipsy Toad's left to her spot, over
   TITU_WALK_MIN game minutes (by the clock, so she's wherever she'd be when Kaitlyn arrives) */
const TITU_ALLEY=[[306,61],[340,96],[372,128],[TITU_TOWN.x,TITU_TOWN.y]], TITU_WALK_MIN=5;
const TITU_BED={x:178,y:237}, TEX_HEARTH={x:290,y:255};       /* house px: on the quilt; in front of the fire */
const texIce=()=>({x:POOL.x+POOL.w*0.6,y:POOL.y+POOL.h*0.55});    /* garden px: out on the frozen pool */
const FRIEND_SLEEPS=21*60;                        /* from 9 PM they sleep */
/* their size away from battle, as a share of their battle size (Ivy's is about the same) */
const FRIEND_MAP=0.44;

/* she turns up once Kaitlyn knows everyone in her story (knownFolk: the Lore's Townsfolk) */
const TITU_NEEDS=['Doc','Lil','Phil',"Cap'n",'Bella'];
function tituStage(){ return G.story.titu||(G.day>=TITU_DAY&&friendsMay(FRIENDS_AFTER)&&TITU_NEEDS.every(knownFolk)?'stray':null); }
function texStage(){ return G.story.tex||(G.day>=TEX_DAY&&friendsMay(FRIENDS_AFTER)&&season()==='winter'?'stuck':null); }
/* where a friend is now: {id,x,y,where:'garden'|'house'|'town',anim,mood}, or null.
   anim: a loop of theirs to play ('fumble', 'tuck': Tex's shell), else their still stance */
function friendHere(id){
  const night=G.clock>=FRIEND_SLEEPS;
  const home=(p,tuck)=>{
    /* hurt in battle, left at home, or asleep: in their spot in the house */
    if(isHurt(id)) return {...p,where:'house',mood:'sad'};
    if(night) return {...p,where:'house',mood:'sleep',anim:tuck};
    if(!G.party.includes(id)) return {...p,where:'house',mood:'happy'};
    return null;
  };
  if(id==='tituba'){ const s=tituStage();
    if(s==='stray'||s==='aloof'){ if(!barOpen()) return null;
      const k=(G.clock-TOWN_HOURS.close)/TITU_WALK_MIN;
      if(k>=1) return {id,...TITU_TOWN,where:'town',flip:true};
      const p=routeAt(TITU_ALLEY,routeLen(TITU_ALLEY)*k);
      return {id,x:p.x,y:p.y,where:'town',anim:'walk'}; }            /* (walking down and to the right: facing right, as her art does) */
    if(s==='joined'){ const h=home({id,...TITU_BED}); if(h){ h.anim='curl'; if(h.mood==='happy') h.mood='sleep'; } return h; }   /* (on the bed: curled up asleep, sleepingImg, with Zs over her rather than a smile) */
  }
  if(id==='tex'){ const s=texStage();
    if(s==='stuck') return {id,...texIce(),where:'garden',anim:'fumble'};
    if(s==='warm') return {id,...TEX_HEARTH,where:'house'};
    if(s==='joined') return home({id,...TEX_HEARTH},'tuck');
  }
  return null;
}
const FRIENDS=['tituba','tex'];
const friendsHere=where=>FRIENDS.map(friendHere).filter(f=>f&&f.where===where);
const hereNow=()=>G.area==='garden'?(G.indoors?'house':'garden'):G.area;
/* the friend she's next to, awake (f: reach factor, as for prompts) */
function nearFriend(f=1){
  const P=G.player, where=hereNow(); if(where==='house'&&nearDizzy()) return undefined;       /* (standing right by Dizzy's bed, it's her: Dec 24) */
  return friendsHere(where).find(fr=>(fr.mood!=='sleep'||where==='house')&&fr.anim!=='walk'&&      /* (at home, asleep too: Tituba's always curled on the bed: the user, Dec 21) */
    (where==='house'?Math.hypot(P.x-fr.x,P.y-fr.y)<64*f:Math.hypot(P.x-fr.x,P.y+10-fr.y)<(fr.id==='tex'?40:30)*f));
}
function talkFriend(fr){
  const id=fr.id;
  if(id==='tituba'){ const s=tituStage();
    if(s==='stray') playStory(tituMeets());
    else if(s==='aloof') playStory(!G.story.tituCapn?[{say:'tituba',label:"Siamese cat",text:"Hmph. (She turns her nose up at you again.)"},
                                                     KL('questioning',"(Somebody in town must know something about this cat.)")]   /* (not till they've all had their say: TITU_TALK) */
                                 :fishInBag().length?[{say:'tituba',label:"Siamese cat",text:"... (She sniffs the air. Then she sniffs your bag.)"},{run:askTituFish}]
                                 :[{say:'tituba',label:"Siamese cat",text:"Mrrow. (She flicks her tail and stares at your empty hands.)"}]);
    else playStory([{say:'tituba',text:isHurt(id)?"Mrrrow... (She's licking her wounds. Back in "+daysLeft(id)+".)"
                                                  :G.clock>=FRIEND_SLEEPS?"(She's sound asleep, curled up on the quilt. One ear twitches.)"
                                                  :"Mrrp. (She stretches, then goes right back to her nap. Add "+PARTY_INFO.tituba.name+" to your party from the menu.)"}]);
    return; }
  if(id==='tex'){ const s=texStage();
    if(s==='stuck') playStory(texMeets());
    else playStory([{say:'tex',text:isHurt(id)?"(He's pulled into his shell to mend. Back in "+daysLeft(id)+".)"        /* (no words: each animal speaks once, a gag and a mystery: the user, Dec 21) */
                                              :G.clock>=FRIEND_SLEEPS?"(He's tucked into his shell by the fire. A tiny, steady snore.)"
                                              :"(He opens one eye, blinks very slowly, and settles back down by the fire. Add "+PARTY_INFO.tex.name+" to your party from the menu.)"}]);
  }
}
const daysLeft=id=>{ const n=G.allies[id].hurtUntil-G.day; return n+" day"+(n===1?"":"s"); };
/* the fish in her bag, cheapest first */
const fishInBag=()=>Object.keys(G.goods).filter(k=>G.goods[k]>0&&GOODS[k]&&GOODS[k].kind==='fish').sort((a,z)=>GOODS[a].value-GOODS[z].value);
/* picking one for Tituba: the ask window (14-daytime.js), every fish she has and how many */
const TITU_FISH='catfish';                         /* the one she's after */
function askTituFish(){ ask={idx:0,top:0,kind:'tituFish'}; padVec={x:0,y:0}; padId=null; btnHeld=false; G.scene='ask'; }
const tituFishChoices=()=>fishInBag().map(k=>({id:'fish',k,name:GOODS[k].name})).concat([{id:'no',name:"Not now"}]);
function tituFishGive(k){ playStory(k===TITU_FISH?tituFed(k):tituSnubs(k)); }
function drawTituFishAsk(V){
  TS("A fish for the cat?",LW/2,ASK.y+32,27,WIN_TXT.title,'center',true);
  TS("She's watching your bag very closely.",LW/2,ASK.y+56,17,WIN_TXT.body,'center');
  TS("Which one will she want?",LW/2,ASK.y+76,15,WIN_TXT.note,'center');
  askEach(V,(c,j)=>{ const y=ASK.y+ASK.top+(j-ASKF)*askRow()+22;
    if(c.id!=='fish'){ TS(c.name,LW/2+12,y,22,WIN_TXT.title,'center',true); return; }
    TSfit(c.name,ASK.x+60,y,ASK.w-60-62,20,WIN_TXT.title,'left',true);
    TS("x"+G.goods[c.k],ASK.x+ASK.w-20,y,16,WIN_TXT.gold,'right',true); });
  const top=ask.top||0;
  if(top>0) TS("▲",LW/2,ASK.y+ASK.top-6,18,WIN_TXT.note,'center');
  if(top+ASK_FIT<askChoices().length) TS("▼",LW/2,ASK.y+askH()+4,18,WIN_TXT.note,'center');
}
const takeFish=k=>{ G.goods[k]--; if(G.goods[k]<=0) delete G.goods[k]; };
/* the wrong fish: she snatches it, sniffs it and leaves it */
const tituSnubs=k=>[
  {say:'kaitlyn',face:'kaitlyn-warm-smile',text:"Here, kitty. How about a nice "+GOODS[k].name+"?"},
  {run:()=>takeFish(k)},
  {say:'tituba',label:"Siamese cat",text:"(She snatches it right out of your hand! She sniffs it... and turns her nose up.)"},
  {say:'kaitlyn',face:'kaitlyn-side-eye',text:"Hey! If you didn't want it, you could've just said so. (Not that one, then...)"},
];

/* what the folk say about her while she's aloof, one at a time, with a "!" over whoever's next
   (personLines, personMarked in 19-tiny.js). Their faces are placeholders until their
   expressions are drawn ('doc-contemplating'...: portraitImg finds none and shows their usual
   one). The bartender is Phil (Phillip Stein). */
const KL=(face,text)=>face?{say:'kaitlyn',face:'kaitlyn-'+face,text}:{say:'kaitlyn',text};
const TITU_TALK={
  Doc:{flag:'tituDoc', lines:()=>[
    {face:'doc-contemplating',text:"Cats? Vectors of toxoplasma gondii, bartonella henselae...bearers of...allergens...ahhh...ACHOO!"},
    KL(null,"...bless you."),
    {face:'doc-anxious',text:"You too."},
    KL('warm-smile',"...you were saying?"),
    {face:'doc-contemplating',text:"You could probably defeat her with a focused karate kick...unless you're trying to, uhh, domesticate her. ::mumbles:: *Please say no, please say no...*"},
    KL(null,"What was that? Yes, I'd love to get to know her."),
    {face:'doc-neutral',text:"Oh...! That's very interesting, per se. Consider following up with Lil. The creature that follows Lil appears most consistent with a small dog, but a cat is not entirely excluded."},
    KL('big-smile',"Bella's a dog."),
    {face:'doc-neutral',text:"Yes, most likely."}]},
  Lil:{flag:'tituLil', after:'tituDoc', lines:()=>[
    {face:'lil-neutral',text:"That awful cat has been terrorizing my poor sweet Bella...oooh, how could anyone hiss at my precious baby?"},
    KL('sad',"Poor Bella...maybe you can convince Phil to let Bella inside?"),
    {face:'lil-flustered',text:"And why do you think I have some kind of sway over Phil, huh? What are you implying?"},
    KL('grin',"Ohhh, I see how it is. I guess Phil is pretty handsome."),
    {face:'lil-furious',text:"HE IS NOT!"},
    {face:'lil-flustered',text:"...maybe you should talk to Phil. But I've got my eye on you, hussy."},
    KL('big-smile',"Sisters before misters!")]},
  Phil:{flag:'tituHint', after:'tituLil', lines:()=>[
    {face:'phil-shaking-drink',text:"That Siamese out front? She's been hanging around the Toad lately."},
    {face:'phil-hands-on-chin',text:"Folks call her Tituba... after a wicked witch. You can see the devil in her eyes. The only one she's ever seemed interested in was Cap'n Dolph...maybe charmed by his chummy grin?"},
    KL('side-eye',"He does have a certain charm, I guess. And a certain...aroma.")]},
  "Cap'n":{flag:'tituCapn', after:'tituHint', lines:()=>[
    {face:'capn-grin',text:"That cat? She seems to like the smell of fish, but I think she's picky. She likes to sniff my right foot. My left foot made her puke a little. But she cleaned it up."},
    KL('concerned',"...cool story! Any idea what kind of fish she might like?"),
    {face:'capn-concentrating',text:"Hmmm...a cat...fish...no idea, honestly. I doubt this puzzle could be solved by anyone without experience in wildlife rehabilitation."},
    KL('questioning',"You don't say! Well, thank you, Cap'n Dolph. Do you like cats? Seems like you have some common interests."),
    {face:'capn-chuckle',text:"...hate 'em. A squirrel is much more tender."}]},
};
/* whose turn it is to talk about her (null: not this one, or not now) */
function tituTalkFor(name){
  const T=TITU_TALK[name];
  return T&&tituStage()==='aloof'&&!G.story[T.flag]&&(!T.after||G.story[T.after])?T:null;
}
/* their say about her, then (once it's over, so the "!" moves on only then) their flag, and the
   cue if someone else has a "!" now (personLines, 19-tiny.js) */
const tituTalkLines=T=>T.lines().concat([{run:()=>{ G.story[T.flag]=true; if(T.flag==='tituDoc') G.story.tituDocDay=G.day; tituCue(); }}]);
/* a "!" over the next one in her story: battle_start and enter_shop together */
function tituCue(){
  if(!Object.keys(TITU_TALK).some(tituTalkFor)) return;
  sfxAt('tituba_cue');
}

/* ---------- Tituba ---------- */
const tituMeets=()=>[
  ...meetIn('titu_hello'),
  {say:'kaitlyn',face:'kaitlyn-warm-smile',text:(G.story.parkCat?"Oh! It's you! The kitty from the park!":"Oh! Hello there, kitty.")+" Aren't you a pretty thing?"},
  {say:'tituba',label:"Siamese cat",text:"...",meow:true},
  {say:'kaitlyn',face:'kaitlyn-questioning',text:"Look at those big blue eyes. Are you lost? Do you have a home?"},
  {art:'titu_hmph'},
  {wait:700},
  {say:'tituba',label:"Siamese cat",text:"Hmph."},
  {say:'kaitlyn',face:'kaitlyn-side-eye',text:"(She turned her nose up at me! Maybe someone at the Tipsy Toad knows about her.)"},
  {say:'kaitlyn',text:"Maybe I'll ask Dr. Mick Sleepy. He seems knowledgeable."},
  ...meetOut(),
  {run:()=>{ G.story.titu='aloof'; tituCue(); }},              /* (Doc's "!") */
];
const tituFed=k=>[
  ...meetIn('titu_fish'),
  {say:'kaitlyn',face:'kaitlyn-big-smile',text:"I brought you something. A fresh "+GOODS[k].name+"!"},
  {say:'tituba',label:"Siamese cat",text:"...!"},
  {run:()=>takeFish(k)},
  /* her name: from the bartender, or Kaitlyn's own idea if she never asked him */
  G.story.tituHint?{say:'kaitlyn',face:'kaitlyn-grin',text:"Ha! I knew it. You're not so tough after all, are you, Tituba?"}
                  :{say:'kaitlyn',face:'kaitlyn-grin',text:"Ha! I knew it. You're not so tough after all. You look like a Tituba to me."},
  {fade:'out',ms:900},
  {art:'titu_walk'},
  {fade:'in',ms:2400},
  {wait:1200},
  {say:'kaitlyn',face:'kaitlyn-bashful',text:"Oh! Are you...walking me home?"},
  {say:'tituba',text:"Mrrp."},
  {say:'kaitlyn',face:'kaitlyn-warm-smile',text:"Well, if you're coming with me, there's plenty more fish where that came from. Well...I have a fishing rod, anyway."},
  {art:'titu_cat'},
  {wait:900},
  {say:'tituba',text:"...I'm just a cat."},
  {say:'kaitlyn',face:'kaitlyn-questioning',text:"...Did you just say something?"},
  {say:'tituba',text:"Mrrow?"},
  ...meetOut({run:()=>{ G.story.titu='joined'; G.story.tituDay=G.day; joinParty('tituba'); }}),   /* (Bella walks back to the door: 33-folk.js) */
  {popup:"Tituba the Siamese cat joins the party!",who:'tituba'},
];

/* ---------- Tex ---------- */
const texMeets=()=>[
  ...meetIn('tex_ice',2200),
  {say:'kaitlyn',face:'kaitlyn-amazed',text:"What on earth...? A tortoise?! Out here on the ice?"},
  {say:'tex',label:"Tortoise",text:"Sigh..."},
  {say:'kaitlyn',face:'kaitlyn-determined',text:"Oh, you poor thing! Hang on, I've got you!"},
  {art:'tex_hup'},
  {wait:900},
  {say:'kaitlyn',face:'kaitlyn-battle-shout',text:"Okay...one, two, three...hup!"},
  {say:'tex',label:"Tortoise",text:"Hnnngghhh..."},
  {fade:'out',ms:500},
  {art:'tex_cold'},
  {fade:'in',ms:1100},
  {say:'kaitlyn',face:'kaitlyn-concerned',text:"You're freezing! What are you doing out of your burrow in the middle of winter?"},
  {say:'tex',label:"Tortoise",text:"Sigh..."},
  {say:'kaitlyn',face:'kaitlyn-warm-smile',text:"Come on, let's get you warmed up by the fire."},
  {fade:'out',ms:900},
  {run:()=>{ G.story.tex='warm'; G.indoors=true; houseImg(); place(TEX_HEARTH.x+58,TEX_HEARTH.y+14,6); }},
  {art:'tex_fire'},
  {fade:'in',ms:1500},
  {wait:700},
  {say:'tex',label:"Tortoise",text:"Ahhh..."},
  {say:'kaitlyn',face:'kaitlyn-grin',text:"Bro...you're bigger than Texas. Maybe I'll call you Tex."},
  {say:'tex',text:"...mhmm."},
  {art:'tex_obliged'},
  {wait:900},
  {say:'tex',text:"Much obliged, puddin'. I'll be your plastron from here on out."},
  {say:'kaitlyn',face:'kaitlyn-big-smile',text:"...shell yeah, Tex."},
  ...meetOut({run:()=>{ G.story.tex='joined'; joinParty('tex'); }}),
  {popup:"Tex the old tortoise joins the party!",who:'tex'},
];
/* The last day of winter, and he's still on the ice (the user's: he can't be missed, as the door in the catacombs needs him; drafts/story-bible.md, section 4):
   she sees him as she steps out into the garden, and goes over by herself. If she never went out that day, she hears him as she goes to bed. */
const TEX_LAST={see:"...What's that, out on the pool?", close:"Something's on its back out there. It's waving its feet!", hear:"...What was that? It sounded like somebody sighing. Outside."};
const texLastDay=()=>!G.story.tex&&season()==='winter'&&dayOfSeason()===DAYS_PER_SEASON&&texStage()==='stuck'&&!openingOn()&&!endingOn()&&!(typeof withoutKait==='function'&&withoutKait());
function texLast(bed){ const p=texIce(), over={run:()=>{ G.area='garden'; G.indoors=false; placeImg('garden'); place(p.x-34,p.y-4,2); }}, say=(text,face)=>({say:'kaitlyn',face:'kaitlyn-'+face,text});
  playStory([...(bed?[{fade:'out',ms:1},say(TEX_LAST.hear,'questioning'),over,{until:()=>areaReady()}]:[say(TEX_LAST.see,'questioning'),say(TEX_LAST.close,'amazed'),{fade:'out',ms:500},over]),...texMeets()]); }
let texLastT=0;
updateWorld=(was=>function(dt){ const r=was(dt); if(G.scene==='world'&&G.area==='garden'&&!G.indoors&&!story&&!ask&&!sleep&&!G.poolSeq&&!G.cast&&texLastDay()){ texLastT+=dt; if(texLastT>900){ texLastT=0; texLast(); } } else texLastT=0; return r; })(updateWorld);
sleepNext=(was=>function(){ if(sleep&&sleep.phase==='out'&&!sleep.nap&&!sleep.ko&&texLastDay()){ sleep=null; texLast(true); return; } return was(); })(sleepNext);

/* ---------- drawing them ----------
   A friend's battle art, small: s is their size as a share of their battle size, around
   their feet (x,y). anim: 'fumble' (Tex stuck on his back) or 'tuck' (Tex in his shell, the
   middle of his withdraw); otherwise their still stance. mood floats over them. */
/* a friend curled up asleep (party/<Name>/<name> - sleeping: <id>_sleeping.png, PARTY_SLEEPING),
   SLEEP_SIZE times the width of their stance, lying on their spot */
const SLEEP_SIZE=0.62, SLEEP_IMG={};
function sleepingImg(id){
  if(typeof PARTY_SLEEPING==='undefined'||!PARTY_SLEEPING.includes(id)) return null;
  const im=SLEEP_IMG[id]||(SLEEP_IMG[id]=fetchImg('assets/sprites/'+id+'_sleeping.png'));
  return im.complete&&im.naturalWidth?im:null;
}
const TINY_MAP=0.65;                          /* Tiny One on a map: a wren, well short of Tituba (the user, Dec 24) */
function drawFriendMap(c,id,x,y,s,anim,mood,flip){
  if(id==='tiny') s*=TINY_MAP;
  if(id==='dracula'&&drawDraculaMap(c,x,y,s,mood,flip)) return;        /* (standing about in his own art: 52-dracula.js) */
  const A=PARTY_ART[id], img=id==='dracula'?draculaImg():partyImg(), curl=anim==='curl'&&sleepingImg(id);
  if(curl&&A&&A.stance){ const k=2/SC*s/(A.hd||1), w=(A.stance.bw||A.stance.r[2])*k*SLEEP_SIZE, h=w*curl.naturalHeight/curl.naturalWidth;
    c.globalAlpha=hlDrawing?0:.22; c.fillStyle='#1a2810'; c.beginPath(); c.ellipse(x,y-h*0.08,w*0.46,Math.max(2,w*0.08),0,0,7); c.fill(); c.globalAlpha=1;
    c.save(); c.imageSmoothingEnabled=true; c.translate(x,y); if(flip) c.scale(-1,1); c.drawImage(curl,-w/2,-h,w,h); c.restore();
    if(mood&&!hlDrawing) drawMood(c,x+w*0.2,y-h-6,mood);
    return; }
  let r=null, ax=0, ay=0, st=1, bw=0;                     /* st: the share of its size a loop is stored at */
  if(A&&anim==='fumble'&&A.fumble){ const f=A.fumble.f; r=f[Math.floor(G.t/180)%f.length]; ax=A.fumble.ax; ay=A.fumble.ay; st=A.fumble.k||1; }
  else if(A&&anim==='tuck'&&A.spell){ const f=A.spell.f; r=f[Math.floor(f.length/2)]; ax=A.spell.ax; ay=A.spell.ay; }
  else if(A&&A.stance){ r=A.stance.r; bw=A.stance.bw||0; ax=A.stance.ax; ay=A.stance.ay; }
  else if(A){ r=A.ready[0]; ax=A.ax; ay=A.ay; }
  const k=2/SC*s/st/(A&&A.hd||1), w=r?(bw||r[2])*k:20*s;
  c.globalAlpha=.28; c.fillStyle='#1a2810';
  c.beginPath(); c.ellipse(x,y,w*0.42,Math.max(2,w*0.09),0,0,7); c.fill(); c.globalAlpha=1;
  let top=y-24*s;
  const hop=anim==='walk'?Math.abs(Math.sin(G.t/75))*7*s:0;      /* (walking: a little trotting bob, until she has a walk of her own) */
  if(r&&img){ c.save(); c.translate(x,y-hop); c.scale((flip?-1:1)*k,k); c.imageSmoothingEnabled=true;
    c.drawImage(img,r[0],r[1],r[2],r[3],-ax,-ay,r[2],r[3]); c.restore(); top=y-ay*k; }
  if(mood) drawMood(c,x,top-6,mood);
}
/* in the garden (world px, inside the world zoom): at their size like Kaitlyn's */
function friendGardenEnts(cam){
  return friendsHere('garden').map(fr=>({y:fr.y,o:'fr:'+fr.id,f:()=>drawFriendMap(b,fr.id,fr.x-cam.x,fr.y-cam.y,FRIEND_MAP*placeKait(fr.y)/WORLD_ZOOM,fr.anim,fr.mood,fr.flip)}));   /* (scaled like her) */
}
/* in the house (screen px; k: the painting's scale) */
function friendHouseEnts(k,cam){
  return friendsHere('house').map(fr=>({y:fr.y,o:'fr:'+fr.id,f:()=>drawFriendMap(b,fr.id,fr.x*k,cam.top+(fr.y-cam.y)*k,FRIEND_MAP*houseKait(fr.y),fr.anim,fr.mood,fr.flip)}));
}
/* in town (world px, inside the world zoom), scaled like Kaitlyn there */
function friendPlaceEnts(cam){
  return friendsHere(G.area).map(fr=>({y:fr.y,o:'fr:'+fr.id,f:()=>drawFriendMap(b,fr.id,fr.x-cam.x,fr.y-cam.y,FRIEND_MAP*placeKait(fr.y)/WORLD_ZOOM,fr.anim,fr.mood,fr.flip)}));
}

/* ---------- trying it out ----------
   With ?partytest (nothing is saved), in the console: tituTest('stray'|'aloof'|'fish'|'home'|'fight')
   ('aloof': met, no fish; 'fish': met, with a perch in the bag) and texTest('stuck'|'home'|'fight');
   lv: their level in a fight (default 10). */
function friendTestStart(){
  if(!PARTY_TEST) return false;
  if(G.scene==='title'){ newGameState(); startGame(); }
  G.scene='world'; story=null; G.pests=[]; G.mtnPests=[]; return true;
}
function friendFight(id,lv){
  lv=lv||10; joinParty(id);
  const P=G.player, hp=statOf(id,'hp',lv);
  Object.assign(G.allies[id],{lv,xp:0,next:xpNeed(lv),hp,maxhp:hp,mp:statOf(id,'mp',lv),hurtUntil:0});
  P.lv=Math.max(P.lv,lv); P.maxhp=statOf('kaitlyn','hp'); P.hp=P.maxhp; P.mp=maxMp();
  if(!G.party.includes(id)) G.party=['kaitlyn',id];
  G.area='garden'; G.indoors=false;
  startBattle({species:TEST_PESTS[0],lv:Math.max(5,lv-2),x:0,y:0},TEST_PESTS.slice(0,2));
  return PARTY_INFO[id].name+" Lv."+lv+" in a fight";
}
function tituTest(step,lv){
  if(!friendTestStart()) return "Open the game with ?partytest first.";
  const S=G.story; ['titu','tituDoc','tituLil','tituHint','tituCapn'].forEach(k=>delete S[k]); G.party=G.party.filter(id=>id!=='tituba');
  G.day=Math.max(G.day,TITU_DAY); G.clock=19*60;
  const town=()=>{ G.area='town'; G.indoors=false; placeImg('town'); place(362,480,0); };   /* (just below the fountain) */
  if(step==='stray') town();
  else if(step==='aloof'){ S.titu='aloof'; town(); }
  else if(step==='fish'){ S.titu='aloof'; S.tituDoc=S.tituLil=S.tituHint=S.tituCapn=true; addGood('perch'); addGood('catfish'); town(); }
  else if(step==='talk'){ S.titu='aloof'; town(); }                   /* (the "!" starts with Doc) */
  else if(step==='home'){ S.titu='joined'; joinParty('tituba'); G.party=G.party.filter(id=>id!=='tituba'); G.clock=10*60;
    G.area='garden'; G.indoors=true; houseImg(); place(TITU_BED.x+40,TITU_BED.y+80,0); }
  else if(step==='fight'){ S.titu='joined'; return friendFight('tituba',lv); }
  else return "Steps: stray, aloof, talk, fish, home, fight";
  return "Tituba: "+step+" (day "+G.day+", "+season()+")";
}
function texTest(step,lv){
  if(!friendTestStart()) return "Open the game with ?partytest first.";
  const S=G.story; delete S.tex; G.party=G.party.filter(id=>id!=='tex');
  G.day=Math.max(G.day,TEX_DAY); G.clock=10*60;
  if(step==='last'){ G.day=Math.max(G.day,TEX_DAY); while(season()!=='winter'||dayOfSeason()!==DAYS_PER_SEASON) G.day++; G.area='garden'; G.indoors=false; placeImg('garden'); place(HOUSE_DOOR.x,HOUSE_DOOR.y+26,0); return "Tex: the last day of winter"; }
  if(step==='stuck'){ G.area='garden'; G.indoors=false; placeImg('garden'); const p=texIce(); place(p.x-34,p.y-4,2); }
  else if(step==='home'){ S.tex='joined'; joinParty('tex'); G.party=G.party.filter(id=>id!=='tex');
    G.area='garden'; G.indoors=true; houseImg(); place(TEX_HEARTH.x,TEX_HEARTH.y+52,0); }
  else if(step==='fight'){ S.tex='joined'; return friendFight('tex',lv); }
  else return "Steps: stuck, last, home, fight";
  return "Tex: "+step+" (day "+G.day+", "+season()+")";
}
