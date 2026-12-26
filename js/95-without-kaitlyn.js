/* ================================================================
   WITHOUT KAITLYN (Dec 24, 2026; settled in drafts/story-bible.md, section 3): Dracula has kept her, and her friends must get her back.
   startWithoutKaitlyn() begins it (93-catacombs.js calls it once he's beaten the party of five and thrown the others out before the
   five-hearts door), and it ends by calling 93's quicheAtTheDoor() when Tituba's at that door with the five-heart quiche. 93 then calls
   kaitlynBack() (or just sets dungS('catacombs').back), and everyone's as they were.
   withoutKait() is the one question: true while it's on. With it false nothing here changes anything.
   Saved: dungS('catacombs').without = {s: the step, party, slots: as they were, toad: she's been put out of the
   Tipsy Toad, xp: what Kaitlyn's missed, wait: Dizzy's at the top of the stairs}. A game closed partway starts again at its step (WK_STEPS).
   ================================================================ */
/* ---------- every word of it ---------- */
const WKW=(()=>{ const N=(who,text,face)=>({npc:who,text,face}), T=text=>({say:'tituba',text}), D=text=>({say:'dizzy',text}), I=text=>({say:'ivy',text}), B=text=>({say:'tiny',text}), X=text=>({say:'tex',text}), K=(face,text)=>({say:'kaitlyn',face:'kaitlyn-'+face,text}); return {
  /* 1. put out */
  out:[X("(He puts his head out, a little at a time. The hall's quiet.)"),I("(She counts. Tex, Tiny One, Tituba.) ...Sss."),B("Tweet? Tweet!")],
  scratch:T("(She puts her claws to the door and pulls, and pulls. It isn't that kind of door.)"),
  counted:X("(He looks at the four of them. He looks at the door. He counts again, slowly, in case.)"),
  off:T("Hmph. (She's already walking.)"),
  doorAgain:T("(Still five. Still shut.)"),
  /* 2. the village: what they call as she goes by, and what they say if she comes up to them (she's only ever been good with Kaitlyn there) */
  shoo:{Chason:["Hey! Scram! Not near the sausages!","I SEE you. Keep walking."],Ginger:["Oh! Shoo, please. There are wrens.","That way. ...Please?"],Scooter:["Whoa, whoa. Not the guitar case.","Nope. No sleeping on the music."],
    Gerald:["Go on! Not in my beds!","I know what you do in a flower bed."],"Cap'n":["Not tonight, lass. Me boots are off.","Off with ye. Mind the left one."],Lil:["SHOO! Don't you look at my baby!","I've got a broom. I've got six brooms."]},
  shooTalk:{Chason:[N('Chason',"You're only ever good when Kaitlyn's with you. I don't see Kaitlyn.",'chason-just-do-it'),T("(She looks at him for exactly as long as she likes.)")],
    Ginger:[N('Ginger',"I'm so sorry. I'm sure you're very nice. It's only that you look at the wrens like that.",'ginger-surprised'),T("(She's doing it now.)")],
    Scooter:[N('Scooter',"Last time, you slept on my chorus, and I had to go around it. Whole song. Verses only.",'scooter-sheepish')],
    Gerald:[N('Gerald',"Kaitlyn's cat. Hm. You mind her. You don't mind me. Go on home.")],
    "Cap'n":[N("Cap'n","One sniff. The right one. ...There. Now off with ye, before folk talk.",'capn-chuckle'),T("Mrrp. (That did help, a little.)")],
    Lil:[N('Lil',"You leave my Bella alone, you... you hussy! She's a sensitive girl!",'lil-furious'),T("(Behind the stall, something small is shaking.)")]},
  toad:[N('Phil',"Well, well. Look what the cat dragged in.",'phil-grin'),N('Phil',"...It's just the cat.",'phil-hands-on-chin'),N('Doc',"Phil. It's indoors. It's INDOORS. ...ahh... ahhh... ACHOO!",'doc-anxious')],
  toadFar:[N('Doc',"I'm terribly sorry! It's nothing personal! It's immunoglobulin E!",'doc-bashful'),T("(She stops in the exact middle of the floor, and looks at him.)"),N('Doc',"She's looking at me. Phil? Is she looking at me?",'doc-anxious'),
    N('Phil',"All right, witch. No Kaitlyn, no cats. Out you go.",'phil-hands-on-chin')],
  /* 3. the garden: the meeting, and the door */
  meet:[X("(He lowers himself to the grass. It takes a while. Now it's a meeting.)"),B("Tweet! Tweet tweet! (He has a plan. It's mostly flapping.)"),I("(She draws the door in the dirt. Then the hearts. She stops at four.)"),X("(He thinks about it.)")],
  late:[X("(He's still thinking about it.)"),T("(She rolls her eyes. All the way round.)")],
  leaving:[I("Ssssss! (Oh, no you don't.)"),B("Tweet! Tweet tweet TWEET!"),X("Hhhhnnnngh...")],
  click:"click",
  down:[D("Woof."),X("(He lets out a breath. He's been holding it since the porch.)"),T("(She walks right up and puts her head under Dizzy's chin. Nobody saw that.)")],
  five:[X("(He counts again. Tituba. Ivy. Tiny One. Himself. ...Dizzy.)"),X("(Five.)"),I("(She draws one more heart in the dirt.)"),B("Tweet! Tweet tweet TWEET! (The door! The DOOR!)")],
  leads:"Dizzy leads the way.",
  /* the graveyard: all five of them, and the stairs (the user, Dec 24) */
  nerve:{tex:X("(Five. He's counted the whole way here.)"),look:D("(She looks at the stairs. They go down, and then they keep going down.)"),paw:D("(She puts a paw on the first one. She takes it back.)"),tituba:T("(She's halfway in already. She looks round.)"),
    no:D("(...)"),ivy:I("(She looks at Dizzy's legs. She comes away from the edge.)"),back:T("...Hmph. (She comes back up. She'd only wanted to see how far it went.)")},
  colette:N('Sister Colette',"Trying to get beyond the 5 Hearts Door? You'll need your basket. You'll figure it out."),
  coletteAfter:[T("(She watches her go, one ear turned back.)"),D("(Her basket. It's at home, by the front door, where it lives.)")],
  /* what the village says as she goes by without it */
  passing:{Lil:[N('Lil',"Well, hey, old girl! Where's your basket?",'lil-friendly')],"Cap'n":[N("Cap'n","Mornin', courier! No basket? Day off, is it?",'capn-grin')],Ginger:[N('Ginger',"Dizzy! Oh. No basket today?",'ginger-blush')],Scooter:[N('Scooter',"Hey, Diz. Travelin' light, huh?",'scooter-wink')],
    Gerald:[N('Gerald',"You've come out without your basket, old girl.")],Doc:[N('Doc',"Good morning, Dizzy. You're, uhh, missing something. Not clinically.",'doc-grin')],Phil:[N('Phil',"Morning, Diz. Forget something?",'phil-grin')],Ruby:[N('Ruby',"Oh my gosh, HI. Wait, where's your little basket?",'ruby-happy')],
    Panama:[N('Panama',"No basket. So it's personal.")],Bella:[N('Bella',"*looks where the basket usually is, then at Dizzy*")]},
  /* home again, for the basket: she can't do the porch steps */
  fetch:{look:D("(She looks at the porch steps. They haven't got any shorter.)"),go:T("(She rolls her eyes, and goes up all of them in three hops.)"),back:T("(It's heavier than it looks. She'd like somebody to say so.)")},
  basket:D("(Her basket. Shopping days, there's a list in it.)"),
  card:B("Tweet! (He drops the card in, where the list goes.)"),
  leaf:I("(She lays a leaf in, where the list goes. She's drawn hearts on it. She counted. Five.)"),      /* (a save without the recipe card) */
  /* 4. Dizzy's shopping. What they say to her (the shops as ever: basket, list), by whoever it is */
  hello:{Lil:[N('Lil',"Well, hey, old girl! Shopping day already? You come see Lil.",'lil-friendly')],"Cap'n":[N("Cap'n","Well, if it ain't the courier! I've kept ye a fish head. I've kept ye several.",'capn-grin')],
    Chason:[N('Chason',"My favorite customer! Here, end of the sausage. It's Sunday somewhere.",'chason-grin'),D("(She's got no back teeth. She manages.)")],
    Ginger:[N('Ginger',"Dizzy! You can come right in, you know. ...You like the step. I remember.",'ginger-blush')],Scooter:[N('Scooter',"Hey, Diz! Case is open, if you want it.",'scooter-wink'),D("(She does want it. She looks at the basket.)")],
    Doc:[N('Doc',"Good morning, Dizzy. Your gait is, uhh, remarkable. Clinically, that's a compliment.",'doc-grin')],Phil:[N('Phil',"Morning, Diz. Water bowl's where it always is.",'phil-grin')],
    Ruby:[N('Ruby',"Oh my gosh, HI. Who's running errands? Is it YOU? It IS you.",'ruby-happy')],'Sister Colette':[N('Sister Colette',"Good dog."),D("(She holds her umbrella over the two of them for a little while. Then she goes on.)")],
    Panama:[N('Panama',"That dog's on official business. I'd know that walk anywhere.")],Gerald:[N('Gerald',"You know the way, old girl. Better than I do.",'gerald-happy')],Bella:[N('Bella',"*sniffs the basket, then Dizzy, then walks beside her a little way, very tall*")]},
  water:"Dizzy has a long drink. Everyone feels better.",
  gerald:[N('Gerald',"Well. Look who's got her basket."),N('Gerald',"Let's see what we...")],
  geraldCard:N('Gerald',"'He likes it with five.' ...Huh. Artichokes.",'gerald-sad'), geraldLeaf:N('Gerald',"Five hearts. ...Huh. Artichokes.",'gerald-sad'),
  geraldAfter:[N('Gerald',"Your list always did end here."),N('Gerald',"She had me put a packet by, every spring. I never did stop.",'gerald-sad')],
  geraldGive:[N('Gerald',"No charge. Go on, old girl.",'gerald-happy')],
  seeds:"Got the Artichoke Seeds!",
  plant:[D("(Five holes. She has to sit down after the third.)")],
  sing:[B("(He looks at the dirt. He looks at the others. He clears his throat.)")],
  grown:[I("(She puts her chin on the biggest one. It's warm.)"),D("(One at a time, by the stem. Sunshine showed her how.)")],
  chokes:"Got Five Artichokes!",
  chason:[N('Chason',"Diz! What've you got? Artichokes? FIVE of 'em?",'chason-pumped')],
  chasonCard:[N('Chason',"And a recipe. 'He likes it with five.' ...Who does?",'chason-grin'),D("(She sits down to wait.)"),N('Chason',"None of my business. You got it. One five-heart quiche.",'chason-just-do-it')],
  chasonLeaf:[N('Chason',"And a leaf. Five hearts, huh? In a quiche?",'chason-grin'),D("(She sits down to wait.)"),N('Chason',"Best idea anybody's had all week, and it was a dog. Coming up.",'chason-just-do-it')],
  baked:[N('Chason',"There. Eggs, cheese, five hearts. Six, if you count mine.",'chason-pumped'),N('Chason',"On the house. And don't you run with it. ...Ha! Dizzy. Run.",'chason-grin')],
  quiche:"Got the Five-Heart Quiche!",
  /* 5. the stairs */
  stairs:[D("(She stops at the top of the stairs.)"),I("(She looks at the stairs. She looks at Dizzy. She lies down across the first one.)"),D("(...)"),D("(She puts the basket down, and pushes it over to Tituba with her nose.)"),T("...Mrrp. (She takes it. Very carefully.)"),D("(She lies down where she is. She'll wait.)")],
  /* 6. Kaitlyn, coming up */
  top:[K('amazed',"...Dizzy?"),D("(Her tail hits the ground. Once. Twice.)"),K('crying',"You came all this way? On those legs?"),K('warm-smile',"Come on, old girl. Let's go home. We'll take it slow.")],
  waits:[K('warm-smile',"Stay right there, girl. One more thing to do.")],      /* (A by her, if they come back up before he's beaten) */
  /* A with nothing there: what whoever's leading makes of things, by step (and place): never more than an animal would notice */
  hint:{door:{heartsdoor:["(Cold air, from the stairs. It smells like outside.)"],graveyard:["(The gate's down that path. She knows every gap in that wall.)"],square:["(The village is that way. So is home.)"]},
    town:{town:["(Home's down the road, at the bottom of the village.)","(Everybody's looking at her. Good.)"],square:["(The village is that way. So is home.)"],graveyard:["(The gate's down that path.)"]},
    go:{garden:["(The graveyard. All the way through the village, and past the church.)"],town:["(The church is at the far end of the village. She'll get there.)"],square:["(Up the path, past the church.)"],graveyard:["(The stairs are over among the headstones.)"]},
    basket:{garden:["(It's just inside the door. At the top of all those steps.)"],any:["(Home, then. Her basket's by the front door.)"]},
    seeds:{garden:["(She sniffs the list. Village first.)"],town:["(Gerald's stand comes last. It always comes last.)"],any:["(She sniffs the list. Then the door.)"]},
    plant:{garden:["(There's a soft bit of lawn, in front of the house. She's dug there before. She was told not to.)"],any:["(The seeds rattle in the basket. Home, then.)"]},
    quiche:{town:["(She can smell his oven from here.)"],garden:["(Five artichokes. She knows a man with an oven.)"],any:["(She can smell his oven from here.)"]},
    stairs:{graveyard:["(The others are walking close to her now. The stairs are up by the willow.)"],square:["(Up the path, past the church.)"],any:["(The basket smells wonderful. Nobody asks. The graveyard, then.)"]},
    down:["(The door. Before it gets cold.)"]},
  notThere:{tituba:["(Not that way.)"],dizzy:["(That's too far, on these legs.)"]}, home:"(She's only just got out. Not till it's done.)", noHome:"Not without Kaitlyn.",
  lost:{tituba:"(She opens one eye. Everyone's here. Good. She'd never say so.)",dizzy:"(She gets up. It takes three tries. She picks up the basket.)"},
  up:n=>n+" up again, slowly."};
})();
/* ---------- the question, and what's remembered ---------- */
const WK={A:{},dist:0,x:0,y:0,area:null,face:true,bub:null,word:null,song:false,row:null,hintN:0,rest:false,clock:null,fresh:false,lead:null,strobe:0,quake:null,hop:0};      /* (A: the friends about in a scene; row: the artichokes, growing) */
const wkS=()=>{ const C=G.dung&&G.dung.catacombs; return C&&C.without||null; };
/* (what a place's own file does there that's Kaitlyn's, left be meanwhile: 89-dungeons.js. The catacombs' know when they're on their own) */
const wkOff=k=>k==='act'||k==='target'||(k==='tick'||k==='enter'||k==='leave'||k==='shut')&&!['heartsdoor','graveyard'].includes(G.area);
function withoutKait(){ const C=G.dung&&G.dung.catacombs; return !!(C&&C.without&&!C.back&&!C.without.over); }
/* each step: who's in front, where a game closed during it starts again (place, x, y, dir: as G.player's), and the hours it's held between */
const WK_STEPS={
  door:{lead:'tituba',at:['heartsdoor',380,300,4],lo:18*60+45,hi:19*60+45},
  town:{lead:'tituba',at:['town',60,336,2],lo:19*60+50,hi:21*60},
  meet:{lead:'tituba',at:['garden',452,360,2],lo:21*60,hi:22*60},
  go:{lead:'dizzy',at:['garden',590,340,6],lo:6*60+5,hi:9*60+40},
  basket:{lead:'dizzy',at:['graveyard',398,452,4],lo:9*60,hi:10*60+30},
  seeds:{lead:'dizzy',at:['garden',590,340,6],lo:9*60+15,hi:16*60},
  plant:{lead:'dizzy',at:['garden',500,372,6],lo:9*60+30,hi:16*60},
  quiche:{lead:'dizzy',at:['garden',440,392,4],lo:11*60,hi:16*60+30},
  stairs:{lead:'dizzy',at:['town',130,336,4],lo:16*60+40,hi:19*60+30},
  down:{lead:'tituba',at:['heartsdoor',557,515,0],lo:19*60+30,hi:21*60}};
const wkStep=()=>{ const W=wkS(); return W&&WK_STEPS[W.s]||WK_STEPS.door; };
const wkLead=()=>WK.lead||wkStep().lead, wkIs=(...s)=>{ const W=wkS(); return withoutKait()&&s.includes(W.s); };
const wkNight=()=>wkIs('door','town','meet','down');
/* where the shortcut comes up in the graveyard (93-catacombs.js): a hole by a headstone, HOLES.heartsdoor, and where one steps out of it */
const wkStair=()=>PLACES.graveyard.arrive.heartsdoor;
const WK_DOOR={x:310,y:222}, WK_ROW=[295,322,349,376,403].map(x=>({x,y:367}));           /* (heartsdoor px, before the door; garden px: the five) */
const wkNpc=L=>L.map(s=>s.npc?{say:'npc',who:s.npc==='Bella'?BELLA:FOLK_BY_NAME[s.npc].obj,text:s.text,...(s.face?{face:s.face}:{})}:s);
const wkCard=()=>!!dungS('ship').recipe;
GOODS.chokeseeds=GOODS.chokeseeds||{name:"Artichoke Seeds",value:0,kind:'quest',col:'#9ab87a',flavor:"A packet put by every spring. Five in it."};
GOODS.fivechokes=GOODS.fivechokes||{name:"Five Artichokes",pic:'artichoke',value:0,kind:'quest',col:'#7fa85a',flavor:"Sung up in one morning, by somebody who weighs an ounce."};
GOODS.fivequiche=GOODS.fivequiche||{name:"Five-Heart Quiche",value:0,kind:'quest',col:'#e8c86a',flavor:"Still warm. He likes it with five."};
/* the artichoke, for sale at Gerald's once he's given her the first packet (09-menu-shop.js), like any crop after that. Its plant is the collards' with the bud on top, till it has pictures of its own */
SPECIES.artichoke={name:"Artichoke",kind:'bed',fruit:'#7fa85a',dk:'#4f6f3a',cost:60,value:142,xp:20,notes:13,grow:1150,best:'spring',flavor:"Mostly armor. There's a heart in there somewhere."};
SPECIES_ORDER.push('artichoke'); if(SHOP_ART['artichoke seeds']) SHOP_ART['artichoke seed']=SHOP_ART['artichoke seeds']; EAT.artichoke={hp:40,mp:20};

/* ---------- beginning, and ending ---------- */
function startWithoutKaitlyn(){
  const C=dungS('catacombs'); if(C.back) return; if(!C.lost) C.lost=G.day; C.short=1; C.lit=1;
  const party=G.party.slice(), slots=(G.slots||[]).slice(); if(!C.without) C.without={s:'door',party,slots,xp:0};
  WK.fresh=false; WK.song=false; WK.lead=null; WK.row=null; wkParty(); G.party.forEach(id=>{ const M=member(id); M.hp=Math.max(M.hp,Math.ceil(M.maxhp*0.35)); }); G.player.hp=Math.max(1,G.player.hp); wkOut(); }
/* who's out: her friends (Dizzy too while she leads), never Kaitlyn */
function wkParty(){
  const W=wkS(), L=(W.party||[]).filter(id=>id!=='kaitlyn'&&id!=='dizzy'&&G.allies[id]);
  if(!L.includes('tituba')&&G.allies.tituba) L.push('tituba');
  if(!wkIs('door','town')) for(const id of ['ivy','tiny','tex','dracula']) if(G.allies[id]&&!L.includes(id)&&L.length<4) L.push(id);          /* (whoever'd been left at home joins them there) */
  L.forEach(id=>{ G.allies[id].hurtUntil=0; if(!(member(id).hp>0)) member(id).hp=1; });
  if(wkIs('go','basket','seeds','plant','quiche','stairs')){ if(!G.allies.dizzy){ const was=G.story.dizLv, lv=was?was.lv:6, hp=statOf('dizzy','hp',lv); G.allies.dizzy={lv,xp:was&&was.xp||0,next:xpNeed(lv),hp,maxhp:hp,mp:statOf('dizzy','mp',lv),hurtUntil:0}; } L.push('dizzy'); }
  else wkNoDizzy();
  const S=(W.slots||[]).map(id=>L.includes(id)?id:null); while(S.length<PARTY_MAX) S.push(null);
  if(L.includes('dizzy')){ const k=(W.slots||[]).indexOf('kaitlyn'); if(k>=0) S[k]='dizzy'; }
  G.party=L; G.slots=S; partySlots(); if(typeof hwTabs==='function') hwTabs(); }
function wkNoDizzy(){ const A=G.allies.dizzy; if(!A) return; G.story.dizLv={lv:A.lv,xp:A.xp}; delete G.allies.dizzy; G.party=G.party.filter(x=>x!=='dizzy'); if(G.equip) delete G.equip.dizzy; }
/* she's back: everyone as they were, and what she'd have learned meanwhile is hers */
function kaitlynBack(){
  const C=dungS('catacombs'), W=C.without; if(!C.back) C.back=G.day; if(!W||W.over) return; W.over=true; WK.song=false; WK.lead=null; WK.A={}; WK.bub=null; WK.row=null; OP.actors={};
  wkNoDizzy(); const came=G.party.slice(), L=(W.party||['kaitlyn']).filter(id=>id==='kaitlyn'||G.allies[id]); if(!L.includes('kaitlyn')) L.push('kaitlyn'); came.forEach(id=>{ if(!L.includes(id)&&L.length<PARTY_MAX) L.push(id); });      /* (whoever joined them on the way has come down with them) */
  G.party=L.slice(0,PARTY_MAX); G.slots=(W.slots||[]).length===PARTY_MAX?W.slots.slice():null; if(G.slots) L.forEach(id=>{ const k=G.slots.indexOf(null); if(!G.slots.includes(id)&&k>=0) G.slots[k]=id; }); partySlots(); hwTabs();
  G.player.hp=Math.max(1,G.player.hp); delete G.goods.fivequiche; W.wait=true; if(W.xp>0) addXpTo('kaitlyn',W.xp); W.xp=0; if(G.scene==='world') setMusic(areaMusic()); }
function wkGoes(s,save){ const W=wkS(); W.s=s; WK.lead=null; const k=WK_STEPS[s]; if(G.clock<k.lo||G.clock>k.hi) G.clock=k.lo; wkParty(); if(save!==false&&G.scene==='world') autoSave(); }

/* ---------- drawing them ----------
   In px as Kaitlyn's own drawing has them: her feet at x,y, one size for all (the place's own size is put round it: drawPlace, drawWorld).
   Tituba's sheet is her own, eight ways (tools/build_tituba_walk.py: TITUBA_MAP), and Dizzy's hers (50-dizzy.js). Between scenes only the
   leader's seen, as ever. */
let IMG_TITU_MAP=null; const tituMapImg=()=>IMG_TITU_MAP||(IMG_TITU_MAP=fetchImg(TITUBA_MAP.img));
const TW_K=0.35, TW_STRIDE={walk:18,run:25};      /* (view px a sheet px; px a stride, where Kaitlyn's full size) */
const wkBasket=()=>wkIs('seeds','plant','quiche','stairs','down');
/* the basket in somebody's mouth (the user, Dec 24: "the handle of the basket should look like it is in her mouth"): MOUTHS (tools/build_mouths.py) is where it is
   in every frame. The handle runs across between the jaws, so side on it's seen nearly from its end (thin); her muzzle's drawn over the top of it again,
   and facing away the whole basket's behind her. It swings a little as she goes.
   [how wide the handle looks, behind her, how high above the chin her lips meet, how that line slopes] by the way she faces */
const WK_HOLD=[[1,1],[0.62,1],[0.4,0,2.5,0.12],[0.66,0,2,0.2],[0.86,0,0.5,0],[0.66,0,2,-0.2],[0.4,0,2.5,-0.12],[0.62,1]], BASKET_RIM=0.385;
function wkBasketPic(c,x,y,w,full,thin=1){ const r=SHOP_ART['harvest basket'], im=shopCut('harvest basket'); if(!r||!im) return; const h=w*r[3]/r[2], R=BASKET_RIM, tw=w*thin; c.imageSmoothingEnabled=true;
  if(thin<1) c.drawImage(im,0,r[3]*R,r[2],r[3]*(1-R),x-w/2,y+h*R,w,h*(1-R)); else c.drawImage(im,x-w/2,y,w,h);
  if(thin<1) c.drawImage(im,0,0,r[2],r[3]*R,x-tw/2,y,tw,h*(R+0.05));                                                  /* (the handle, from the side: down to the middle of the rim) */
  if(full){ const q=SHOP_ART['five-heart quiche'], qi=shopCut('five-heart quiche'); if(q&&qi) c.drawImage(qi,x-w*0.37,y+h*0.2,w*0.74,w*0.74*q[3]/q[2]); c.drawImage(im,0,r[3]*0.55,r[2],r[3]*0.45,x-w/2,y+h*0.55,w,h*0.45); } }          /* (sitting in it, its front edge in front) */
/* one of them, feet at 0,0, in their sheet's px, with what they carry: F the frame, at their mouth in it */
function wkCarrying(c,im,F,at,dir,a,w,swing){
  const [sx,sy,sw,sh,ox,oy]=F, [thin,back,lip,slope]=WK_HOLD[dir&7], me=()=>c.drawImage(im,sx,sy,sw,sh,ox,oy,sw,sh); if(!a.basket||!at){ me(); return; }
  const hang=()=>{ c.save(); c.translate(at[0]-(dir&7?0:2),at[1]-(dir&7?back?3:lip+1.5:-7));      /* (from behind, only its side past her shoulder) */
    c.rotate(swing); wkBasketPic(c,0,0,w,a.full,thin); c.restore(); };
  if(back){ hang(); me(); return; }
  me(); hang(); c.save(); c.beginPath(); const y=at[1]-lip; c.moveTo(at[0]-11,y-11*slope); c.lineTo(at[0]+11,y+11*slope); c.lineTo(at[0]+11,y-14); c.lineTo(at[0]-11,y-14); c.closePath(); c.clip(); me(); c.restore(); }
const wkSwing=(a,s)=>a.moving?Math.sin((a.d||0)/s*TAU)*0.09:Math.sin(G.t/900)*0.02;
/* a: {dir, moving, run, d: how far she's come, face, pose, t, basket, full} */
const wkDirOf=a=>(a.dir??(a.face?2:6))&7;
/* (her eyeroll, the one she wins fights with: Nine Lives' frames of it) */
const WK_EYE={from:12,to:36,ms:2100};
function wkTituba(c,a,x,y){
  if(WK.eye&&G.t-WK.eye<WK_EYE.ms){ const A=PARTY_ART.tituba, V=A.victory, i=WK_EYE.from+Math.floor((G.t-WK.eye)/WK_EYE.ms*(WK_EYE.to-WK_EYE.from+1)); c.save(); c.translate(x,y); c.scale(FRIEND_MAP,FRIEND_MAP); c.imageSmoothingEnabled=true; partyFrame(c,V.f[clamp(i,0,V.f.length-1)],V.ax,V.ay,0,0); c.restore(); return; }
  const im=tituMapImg(); if(!imgOk(im)) return; const dir=wkDirOf(a), k=(a.moving?'walk_':'idle_')+DIZ_DIRS[dir], row=TITUBA_MAP.rows[k], st=TW_STRIDE[a.run?'run':'walk'], i=a.moving?Math.floor(((a.d||0)/st%1+1)%1*row.length):folkIdleAt(row.length,2057);
  c.save(); c.translate(x,y); c.scale(TW_K,TW_K); c.imageSmoothingEnabled=true; wkCarrying(c,im,row[i],MOUTHS.tituba[k][i],dir,a,24,wkSwing(a,st)); c.restore(); }
/* (and before she's joined, coming down the alley to the Tipsy Toad and waiting there: the same sheet, in place of her battle stance hopping along) */
friendPlaceEnts=(was=>function(cam){ const E=was(cam), fr=G.area==='town'&&tituStage()!=='joined'&&friendHere('tituba'); if(!fr||fr.where!=='town'||!imgOk(tituMapImg())) return E;
  const r=TITU_ALLEY, d=routeLen(r)*clamp((G.clock-TOWN_HOURS.close)/TITU_WALK_MIN,0,1), w=fr.anim==='walk', n=w&&routeAt(r,d+2), a={dir:n?((Math.round(Math.atan2(n.x-fr.x,fr.y-n.y)/(Math.PI/4))+8)%8):5,moving:w,d}, K=placeKait(fr.y)/WORLD_ZOOM, at=(c,f)=>{ c.save(); c.translate(fr.x-cam.x,fr.y-cam.y); c.scale(K,K); f(); c.restore(); };
  return E.filter(e=>e.o!=='fr:tituba').concat({y:fr.y,o:'fr:tituba',sh:c=>at(c,()=>wkShade(c,'tituba',a,0,0,false)),f:()=>at(b,()=>{ if(!hlDrawing) wkShade(b,'tituba',a,0,0,false); wkTituba(b,a,0,0); if(fr.mood&&!hlDrawing) drawMood(b,0,-34,fr.mood); })}); })(friendPlaceEnts);
function wkDizzy(c,a,x,y){
  const im=dizzyMapImg(); if(!im) return; const lying=a.pose==='lie'||a.pose==='up', d={pose:a.pose||(a.moving?'walk':'stand'),dir:lying?undefined:a.dir,face:a.face,sp:a.run?1:0,d:a.d||0,t:a.t||0,try:a.try}, F=dizzyFrame(d), kind=d.pose==='walk'?(a.run?'run':'walk'):'idle', dir=wkDirOf(a);
  c.save(); c.translate(x,y); c.scale(1/SC,1/SC); c.imageSmoothingEnabled=true;
  if(a.basket&&lying) wkBasketPic(c,(a.face?1:-1)*62,-28,27,a.full);                                                            /* (set down by her nose) */
  if(F[6]) c.scale(-1,1); if(lying) c.drawImage(im,...F.slice(0,4),F[4],F[5],F[2],F[3]); else wkCarrying(c,im,F,MOUTHS.dizzy[kind+'_'+DIZ_DIRS[dir]][F[7]],dir,a,27,wkSwing(a,DIZ_STRIDE[kind]||27)); c.restore(); }
const wkLeadA=(dir,moving)=>{ if(dir>=1&&dir<=3) WK.face=true; else if(dir>=5&&dir<=7) WK.face=false; return {dir,moving,run:!!G.player.running,d:WK.dist,face:WK.face,basket:wkBasket()&&!WK.handed,full:wkIs('stairs','down'),pose:WK.pose,t:WK.poseT!==undefined?G.t-WK.poseT:0}; };
drawKaitlyn=(was=>function(c,cx,footY,dir,frameT,swim,moving){ if(!withoutKait()) return was.apply(this,arguments); if(WK.hide) return; (wkLead()==='dizzy'?wkDizzy:wkTituba)(c,wkLeadA(dir,moving),cx,footY); if(WK.lb&&c===b){ b.save(); b.translate(cx,footY); wkBang(WK.lb,WK_TOP.tituba); b.restore(); } })(drawKaitlyn);
/* (her soft shape on the ground, a four-legged animal's: dizzyShade, 50-dizzy.js) */
function wkShade(c,id,a,x,y,indoors){ if(id==='dizzy'){ if(dizzyMapImg()) dizzyShade(c,{pose:a.pose||'stand',dir:a.dir??(a.face?2:6)},x,y,1/SC,indoors,(a.pose==='lie'||a.pose==='up')&&!a.face); } else dizzyShade(c,{pose:'stand',dir:wkDirOf(a)},x,y,TW_K*0.95,indoors,false); }
drawKaitlynShadow=(was=>function(c,x,y,dir,frameT,moving,indoors,alpha){ if(!withoutKait()) return was.apply(this,arguments); if(!WK.hide) wkShade(c,wkLead(),wkLeadA(dir,moving),x,y,indoors); })(drawKaitlynShadow);
/* the others, in a scene (WK.A: x, y their feet in the place's px), and whoever has a "!" over them */
const WK_TOP={tituba:27,dizzy:26,ivy:16,tiny:12,tex:22};
function wkFriendEnts(cam){
  if(!withoutKait()&&!wkWaits()) return []; const L=[], hop=id=>{ const t=G.t-(WK.hop||-1e9); return id==='dizzy'||id==='tituba'||t>190?0:Math.sin(t/190*Math.PI)*4; };
  for(const id in WK.A){ const a=WK.A[id]; if(a.a<=0) continue; const X=()=>a.x-cam.x, Y=()=>a.y-cam.y-hop(id), K=placeKait(a.y)/WORLD_ZOOM, four=id==='dizzy'||id==='tituba', in_=(c,f)=>{ c.save(); c.globalAlpha*=a.a??1; c.translate(X(),Y()); c.scale(K,K); f(); c.restore(); };
    L.push({y:a.y-0.5,o:'wk:'+id,...(four?{sh:c=>in_(c,()=>wkShade(c,id,a,0,0,false))}:{}),f:()=>in_(b,()=>{ if(four){ if(!hlDrawing) wkShade(b,id,a,0,0,false); (id==='dizzy'?wkDizzy:wkTituba)(b,a,0,0); }
        else if(id==='ivy') drawIvyMap(b,0,0,IVY_W,null,!a.face,a.moving);
        else drawFriendMap(b,id,0,0,FRIEND_MAP,id==='tiny'&&(a.moving||a.sings)?'walk':undefined,null,!a.face); wkBang(a,WK_TOP[id]||20); })}); }
  if(WK.row&&G.area==='garden') WK.row.forEach((p,i)=>L.push({y:p.y,sh:c=>{ if(p.st>0) groundShadow(c,cc=>drawPlant(cc,0,0,'artichoke',p.st),p.x-cam.x,p.y-cam.y,8); },f:()=>{ const x=p.x-cam.x, y=p.y-cam.y; drawSoil(b,x,y); if(p.st<0) return; const q=clamp((G.t-p.t)/420,0,1), z=q<1?1+Math.sin(q*Math.PI)*0.28:1; if(p.st>0) groundShadow(b,cc=>drawPlant(cc,0,0,'artichoke',p.st),x,y,8); b.save(); b.translate(x,y); b.scale(2-z,z); drawPlant(b,0,0,'artichoke',p.st); b.restore(); }}));
  if(WK.notes&&WK.A.tiny) L.push({y:1e4,f:()=>{ const a=WK.A.tiny; for(let i=0;i<5;i++){ const q=((G.t-WK.notes)/1900+i/5)%1; noteGlyph(b,Math.round(a.x-cam.x+(i%2?1:-1)*(6+q*60)*(0.4+i*0.16)),Math.round(a.y-cam.y-22-q*40),['#ffe08a','#c8f0a0','#ffc8d8'][i%3],Math.sin(q*Math.PI)); } }});
  return L; }
function wkBang(a,top){ if(!a.bang||hlDrawing) return; const t=G.t-a.bang; if(t<0||t>2600) return; const s=t<140?t/140*1.25:t<240?1.25-0.25*(t-140)/100:1; b.save(); b.translate(0,-top-7); b.scale(s,s); drawMarker(b,0,0); b.restore(); }
friendPlaceEnts=(was=>cam=>was(cam).concat(wkFriendEnts(cam)))(friendPlaceEnts);
friendGardenEnts=(was=>cam=>was(cam).concat(wkFriendEnts(cam)))(friendGardenEnts);
/* the word by the door, and what the village calls after her (over the view, like the villagers' chats: 80-village-life.js) */
drawWorld=(was=>function(){ was.apply(this,arguments); const w=WK.word; if(!w||!withoutKait()||WK.x===null) return; const t=G.t-w.t0; if(t<0||t>1500) return; const [x,y]=toView(w.x,w.y,camera()); m.save(); m.globalAlpha=clamp(t/60,0,1)*clamp((1500-t)/500,0,1); T(w.text,clamp(x,40,SCR_W-40),Math.max(y,40)-t/160,WIDE?wpx(13):27,'#fff6d8','center',true); m.restore(); })(drawWorld);
lifeBubbles=(was=>function(cam){ if(!wkNight()) return was(cam); const u=WK.bub; if(!u) return; if(G.t>u.until||G.area!==u.area){ WK.bub=null; return; } const p=FOLK_BY_NAME[u.who].obj; lifeBubble(cam,p,u.K,true); })(lifeBubbles);

/* (the violet light round whoever's in front is meant for somebody as tall as Kaitlyn: less of it on a cat) */
for(const k of ['heartsdoor','graveyard']){ const D=DUNG[k], w=D&&D.dark; if(w) D.dark=()=>{ const q=w(); return q&&q.la&&withoutKait()?{...q,la:q.la*0.4}:q; }; }

/* ---------- moving them about in a scene ---------- */
const wkAct=(id,o)=>{ const a=WK.A[id]||(WK.A[id]={x:0,y:0,dir:4,face:true,d:0,a:1}); return Object.assign(a,o); };
const wkFace=(a,x)=>{ if(Math.abs(x-a.x)>2) a.face=x>a.x; };
const wkGo=(id,path,sp=0.045,o={})=>({run:()=>{ const a=WK.A[id]; if(a) Object.assign(a,{path:path.map(p=>p.slice()),sp,pose:undefined},o); }});
const wkDone=(...ids)=>({until:()=>!ids.some(id=>WK.A[id]&&WK.A[id].path)});
const wkRun=f=>({run:f}), wkWait=ms=>({wait:ms}), wkReady={until:()=>areaReady()||story.t>12000};
/* the view set so the talk box covers nobody's feet: hers and theirs (as tourLook, 56-tour.js) */
const wkLook=(...who)=>({run:()=>{ const L=[[G.player.x,G.player.y+12]].concat(who.map(w=>[w.x,w.y])), x=L.reduce((s,p)=>s+p[0],0)/L.length, y=Math.max(...L.map(p=>p[1])), c=OP.cam||{x:G.player.x,y:G.player.y};
  const need=(TALK_ROOM+10)/Math.max(24,placeH(curPlace())-y-4), zv=Math.max(ZV,Math.min(need,ZV*TOUR_CLOSER)), vh=VIEW_H/zv; if(zv>ZV*1.01) OP.zTo=zv/WORLD_ZOOM/(zoomCur*zoomBase());
  OP.cam={x:c.x,y:c.y,tx:x,ty:y+vh/2-15-Math.min(0.58*VIEW_H,VIEW_H-TALK_ROOM-10)/zv}; }}), wkBack={run:()=>{ if(OP.cam) OP.cam.back=true; OP.zTo=1; }};
function wkMove(dt){
  for(const id in WK.A){ const a=WK.A[id]; if(a.pose) a.t=(a.t||0)+dt; if(a.to!==undefined){ const d=dt/420; a.a=(a.a??1)<a.to?Math.min(a.to,(a.a??1)+d):Math.max(a.to,(a.a??1)-d); if(a.a===a.to){ delete a.to; if(a.a<=0){ delete WK.A[id]; continue; } } }
    if(!a.path){ a.moving=false; continue; } let st=a.sp*dt; a.moving=true; a.run=a.sp>=0.09;
    while(a.path.length&&st>0){ const [tx,ty]=a.path[0], dx=tx-a.x, dy=ty-a.y, d=Math.hypot(dx,dy); if(d>0.5){ a.dir=dirFromVec(dx,dy); if(Math.abs(dx)>1.5) a.face=dx>0; } a.d=(a.d||0)+Math.min(d,st)/placeKait(a.y); if(d<=st){ a.x=tx; a.y=ty; st-=d; a.path.shift(); } else { a.x+=dx/d*st; a.y+=dy/d*st; st=0; } }
    if(!a.path.length){ a.path=null; a.moving=false; if(a.then){ a.then(a); a.then=null; } } } }
/* every frame, on the map and in its scenes */
function wkTick(dt){
  const P=G.player, W=wkS(); if(WK.area!==G.area){ const from=WK.area; WK.area=G.area; WK.x=P.x; WK.y=P.y; wkEnter(from); }
  const d=Math.hypot(P.x-WK.x,P.y-WK.y); if(d<40&&P.moving) WK.dist+=d/placeKait(P.y); WK.x=P.x; WK.y=P.y;
  wkMove(dt); if(WK.clock){ const c=WK.clock; c.t+=dt; G.clock=c.a+(c.b-c.a)*clamp(c.t/c.ms,0,1); if(c.t>=c.ms) WK.clock=null; }
  if(WK.row&&WK.grow){ const t=G.t-WK.grow; WK.row.forEach((p,i)=>{ const st=[1400,2700,4100,5400].filter(q=>t>q+i*170).length; const want=st>=3?3:st; if(st>0&&p.st<want){ p.st=want; p.t=G.t; sfxAt('wk_grow',0.7+0.1*i); } }); }
  if(G.scene!=='world'||story) return;
  if(WK.fresh){ WK.fresh=false; G.msgT=0; if(W.s==='door'&&!W.off){ wkOut(); return; } if(W.s==='meet'){ wkMeet(); return; } }
  if(WK.lost){ const L=WK.lost; WK.lost=null; wkLost(L); return; }
  if(W.s==='town'&&G.area==='town') wkShoos();
  if(W.s==='go'&&G.area==='graveyard'&&Math.hypot(P.x-HOLES.heartsdoor.x,P.y+9-HOLES.heartsdoor.y)<62){ wkNerve(); return; }
  if(W.s==='basket'&&G.area==='garden'&&Math.hypot(P.x-DIZ_STEPS.foot[0],P.y+9-DIZ_STEPS.foot[1])<50){ wkFetch(); return; }
  if(W.s==='stairs'&&G.area==='graveyard'&&Math.hypot(P.x-HOLES.heartsdoor.x,P.y+9-HOLES.heartsdoor.y)<58){ wkStairs(); return; } }
updateWorld=(was=>function(dt){ const W=wkS(); if(W&&!W.over&&dungS('catacombs').back) kaitlynBack(); if(WKT.url) wkUrl(); was(dt); if(wkWaits()) wkAtTop(dt); if(withoutKait()) wkTick(dt); })(updateWorld);
updateStory=(was=>function(dt){ was(dt); if(withoutKait()) wkTick(dt); else if(wkWaits()) wkMove(dt); })(updateStory);

/* ---------- where they are ---------- */
/* (the faces of whoever'll speak here, fetched ahead) */
const wkFaces=o=>{ if(Array.isArray(o)) o.forEach(wkFaces); else if(o&&o.npc){ portraitImg(o.npc.toLowerCase()); if(o.face) portraitImg(o.face); } else if(o&&typeof o==='object') Object.values(o).forEach(wkFaces); };
function wkEnter(from){
  if(G.area!=='garden') WK.song=false; WK.bub=null; const W=wkS(); G.suit=G.wet=G.swim=false; G.indoors=false;
  if(wkNight()){ OP.actors={}; OP.mv=[]; if(G.area==='town'&&wkIs('door','town')){ if(W.s==='door') wkGoes('town',false); wkCast(); } }
  else { OP.actors={}; const at={town:8*60+40,square:18*60+20,graveyard:18*60+50}[G.area]; if(at&&G.clock<at&&(G.area==='town'||wkIs('stairs'))) G.clock=at; }
  if(G.area==='town') wkFaces(wkNight()?[WKW.shooTalk,WKW.toad,WKW.toadFar]:[wkBasket()?WKW.hello:WKW.passing,WKW.gerald,WKW.geraldCard,WKW.geraldAfter,WKW.geraldGive,WKW.chason,WKW.chasonCard,WKW.baked]);
  setMusic(areaMusic()); }
/* the village after dark: whoever's about, where they stand and which way they look */
const WK_CAST={Gerald:[222,540,4],Chason:[186,322,4],Ginger:[290,292,4],Scooter:[384,462,4],"Cap'n":[486,318,4],Lil:[606,424,4]};
function wkCast(){ OP.actors={}; for(const n in WK_CAST){ const [x,y,d]=WK_CAST[n]; opPut(n,x,y,d); } opPut('Bella',BELLA_HIDE.x,BELLA_HIDE.y,2,{face:false,pose:{kind:'attack',f:6}}); Object.keys(OP.actors).forEach(n=>{ if(n!=='Bella') folkSheet(FOLK_BY_NAME[n].art); }); WK.shooed={}; }
folkHere=(was=>function(key){ if(!withoutKait()) return was.apply(this,arguments); if(wkNight()||G.area==='graveyard') return G.area===key?opFolk():[];
  const L=was.apply(this,arguments).filter(p=>!(p.name==='Gerald'&&key!=='town')&&!(p.name==='Chason'&&key!=='cafe'));                    /* (the two she needs are at their work, whatever the day) */
  const own=(n,x,y,dir,more,stay)=>{ if(stay||!L.some(p=>p.name===n&&!p.moving)){ const i=L.findIndex(p=>p.name===n); if(i>=0) L.splice(i,1); L.push(Object.assign(FOLK_BY_NAME[n].obj,{x,y,dir,moving:false,walkD:0,act:null,seated:false,fade:1,umbrella:false},more)); } };
  if(key==='town'&&G.clock<18*60) own('Gerald',TOWN_SPOTS.gerald[0],TOWN_SPOTS.gerald[1],4,{reach:56},wkIs('seeds'));      /* (at his stand, and nowhere else, while she's on her way to it) */
   if(key==='cafe') own('Chason',445,230,4,{reach:110}); return L; })(folkHere);
/* the villagers see her coming: each calls out as she gets near, and turns to see her off */
const WK_SEE=70;
function wkShoos(){ const P=G.player, S=WK.shooed||(WK.shooed={});
  for(const n in WKW.shoo){ const a=OP.actors[n]; if(!a) continue; const d=Math.hypot(P.x-a.x,P.y+9-a.y); if(d>WK_SEE) continue; a.dir=dirFromVec(P.x-a.x,P.y+9-a.y); if(S[n]&&G.t-S[n].t<9000||WK.bub) continue;
    const L=WKW.shoo[n], k=S[n]?S[n].n+1:0; S[n]={t:G.t,n:k}; WK.bub={who:n,area:G.area,until:G.t+3000,K:{t0:G.t,text:L[k%L.length],rows:null}}; sfxAt('wk_shoo'); } }
/* the ways out she'd take, and those she wouldn't (goTo: walked into, or through a door) */
const WK_ROOMS=['cafe','fishshop','music'];
function wkMay(to){ const W=wkS(); if(wkIs('door','town')) return (to==='graveyard'&&G.area!=='town')||to==='square'||to==='town'||to==='garden'; if(wkIs('down','meet')) return false;
  return ['garden','town','square'].includes(to)||wkBasket()&&WK_ROOMS.includes(to)||to==='graveyard'&&wkIs('go','basket','stairs'); }
goTo=(was=>function(to){ if(!withoutKait()) return was.apply(this,arguments); const W=wkS();
  if(to==='garden'&&W.s==='town'){ exitArmed=false; [0,330,660].forEach(d=>setTimeout(()=>footstep(0.8),d)); wkMeet(700); return; }
  if(!wkMay(to)){ exitArmed=false; const L=WKW.notThere[wkLead()]; playStory([{say:wkLead(),text:L[0]}]); return; }
  return was.apply(this,arguments); })(goTo);

/* ---------- A, and what it would do ---------- */
/* what's here for whoever's in front: {t: what's outlined, go}; null: nothing (A is then what they make of things: wkHint) */
function wkUse(){
  const P=G.player, W=wkS(), A=G.area, s=W.s, at=(x,y,r)=>Math.hypot(P.x-x,P.y+9-y)<r;
  if(A==='heartsdoor'){ if(at(WK_DOOR.x,WK_DOOR.y,52)) return {t:catShape('heartsdoor','banquet',[[310,62],[338,98],[345,130],[345,200],[276,200],[276,130],[283,98]]),go:s==='down'?wkQuiche:()=>playStory([...CATW.carved,wkRun(()=>sfxAt('cant_do_that')),WKW.doorAgain])};
    if(s==='door'&&catNear.gate()) return {t:catShape('heartsdoor','graveyard',[[463,548],[463,470],[487,425],[515,440],[519,524]]),go:()=>{ dungS('catacombs').short=1; goTo('graveyard'); }}; return null; }
  if(A==='graveyard'){ const h=HOLES.heartsdoor; return wkIs('stairs','go')&&at(h.x,h.y,66)?{t:{oval:[h.x,h.y,h.rx+3,h.ry+3]},go:s==='go'?wkNerve:wkStairs}:null; }
  if(A==='garden'){ const r=WK_ROW[2]; return s==='plant'&&at(r.x,r.y,74)?{t:{oval:[r.x,r.y,72,13]},go:wkPlant}:null; }
  if(A==='town'&&s==='town'){ const d=nearTownDoor(); if(d&&d.to==='bar'&&!W.toad) return {t:shapeT('town','bar'),go:wkToad}; }
  const w=nearPerson(); if(w){ if(wkNight()) return WKW.shooTalk[w.name]?{t:personT(w),go:()=>{ wkTurn(w); playStory([wkLook(w),...wkNpc(WKW.shooTalk[w.name]),wkBack]); }}:null; return (wkBasket()?WKW.hello:WKW.passing)[w.name]||s==='seeds'&&w.name==='Gerald'?{t:personT(w),go:()=>wkHello(w)}:null; }
  if(!wkNight()){ const d=nearTownDoor(); if(d&&(curPlace().room||wkBasket()&&WK_ROOMS.includes(d.to))&&doorOpen(d)) return {t:curPlace().room?shapeT(A,'out',{over:true}):shapeT(A,d.to),go:()=>goTo(d.to)}; }
  return null; }
const wkTurn=w=>{ const a=OP.actors[w.name]; if(a) a.dir=dirFromVec(G.player.x-a.x,G.player.y+9-a.y); talkingWith=w.name; };
actTarget=(was=>function(){ if(!withoutKait()) return was.apply(this,arguments); if(G.scene!=='world') return null; const u=wkUse(); return u&&u.t||null; })(actTarget);
interact=(was=>function(){ if(!withoutKait()) return was.apply(this,arguments); const u=wkUse(); if(u) u.go(); else wkHint(); })(interact);
plotTarget=(was=>function(){ return withoutKait()?null:was.apply(this,arguments); })(plotTarget);
function wkHint(){ const W=wkS(), H=WKW.hint, h=H[W.s]; if(!h) return; const L=Array.isArray(h)?h:h[G.area]||h.any; if(!L) return; if(G.area==='garden'&&nearDoor()&&!wkIs('meet')){ playStory([{say:wkLead(),text:WKW.home}]); return; }
  playStory([{say:wkLead(),text:L[WK.hintN++%L.length]}]); }
/* (over whoever's next, the "!" anyone with news has: personMarked, 19-tiny.js) */
const wkMarked=who=>!story&&(wkIs('seeds')&&who.name==='Gerald'||wkIs('quiche')&&who.name==='Chason');

/* ---------- 1. put out ---------- */
const wkPlace=(area,x,y,dir)=>{ G.area=area; G.indoors=false; G.changing=null; G.cast=null; placeImg(area); if(area!=='garden') placeExtras(area); place(x,y,dir); exitArmed=false; WK.x=x; WK.y=y; WK.area=area; };
/* (everyone into the party again: they go to whoever's leading, and are gone from the map, as ever) */
const wkGather=()=>[wkRun(()=>{ const P=G.player; for(const id in WK.A){ const a=WK.A[id]; a.to=0; wkFace(a,P.x); } }),wkWait(480),wkRun(()=>{ WK.A={}; })];
function wkOut(){
  const W=wkS(), here=id=>W.party.includes(id), D=WK_DOOR, L=l=>l.filter(s=>here(s.say)); OP.actors={}; OP.mv=[]; G.msgT=0;
  playStory([{fade:'out',ms:1},wkRun(()=>{ setMusic(null); G.clock=WK_STEPS.door.lo; wkPlace('heartsdoor',D.x+4,D.y+74,0); WK.A={}; WK.face=false; WK.dist=0;
      if(here('tex')) wkAct('tex',{x:D.x+62,y:D.y+96,face:false}); if(here('ivy')) wkAct('ivy',{x:D.x-52,y:D.y+92,face:true}); if(here('tiny')) wkAct('tiny',{x:D.x-22,y:D.y+116,face:true}); }),wkReady,wkWait(700),{fade:'in',ms:1800},wkWait(900),
    ...L(WKW.out),opGo('K',[[D.x+2,D.y+18]],{dir:0}),opDone('K'),wkRun(()=>{ if(!sfxAt('wk_claws')) scratchSound(6); }),wkWait(700),WKW.scratch,wkWait(300),...L([WKW.counted]),
    opGo('K',[[D.x+56,D.y+46],[D.x+86,D.y+92]],{sp:1.25}),wkWait(500),wkRun(()=>{ for(const id in WK.A) wkFace(WK.A[id],600); }),opDone('K'),WKW.off,...wkGather(),wkRun(()=>{ W.off=1; })]); story.fade=1; }
/* ---------- 2. the village ---------- */
/* the Tipsy Toad: in at the door, and out again */
function wkToad(){ const W=wkS(), P=G.player, back=[P.x,P.y,P.dir], cast=OP.actors; W.toad=1; WK.bub=null; folkSheet('phil'); folkSheet('doc');
  playStory([wkRun(()=>sfxAt('door_open')),{fade:'out',ms:600},wkRun(()=>{ wkPlace('bar',300,470,0); OP.actors={}; opPut('Phil',352,222,4); opPut('Doc',381,376,6); OP.cam={x:300,y:326,tx:300,ty:326}; G.msgT=0; ['phil-grin','phil-hands-on-chin','doc-anxious','doc-bashful'].forEach(portraitImg); }),opClose(WIDE?0.8:1,true),wkReady,wkWait(300),{fade:'in',ms:700},opGo('K',[[300,366]],{dir:0}),opDone('K'),wkWait(400),...wkNpc(WKW.toad.slice(0,2)),
    wkRun(()=>{ const d=OP.actors.Doc; d.dir=6; }),wkWait(250),...wkNpc(WKW.toad.slice(2)),opGo('Doc',WK_DOCFLEE,{sp:2.6,dir:3}),wkWait(350),opFace(7),opDone('Doc'),...wkNpc(WKW.toadFar),
    wkRun(()=>sfxAt('door_open')),{fade:'out',ms:600},wkRun(()=>{ OP.cam=null; OP.z=OP.zTo=1; wkPlace('town',...back); OP.actors=cast; sfxAt('door_close'); }),wkReady,wkWait(200),{fade:'in',ms:700}]); }
const WK_DOCFLEE=[[322,350],[236,288],[200,282]];
/* ---------- 3. the garden ---------- */
const WK_RING={tituba:[452,366],ivy:[506,350],tiny:[476,392],tex:[514,380]};
/* the new day's jobs, at dawn (wakeUp, 14-daytime.js, without the bed) */
function wkDawn(){ const W=wkS(); G.clock=4*60+40; if(W.dawn) return; W.dawn=1; G.day++; ripenPlants(); restartTrack('battle'); MIN_BUFFS.forEach(([k])=>{ G[k]=0; }); G.pests=[]; for(const id in G.allies){ const M=G.allies[id]; M.hurtUntil=0; M.hp=M.maxhp; M.mp=memberMaxMp(id); } preloadSeasonMaps(); wxMorning(); boardMorning(); }
function wkMeet(ms){
  const S=DIZ_STEPS, F=S.foot, say4=l=>l.filter(s=>s.say==='tituba'||G.allies[s.say]), bang=(id,d)=>wkRun(()=>{ const a=id==='tituba'?(WK.lb={bang:G.t}):WK.A[id]; if(a){ a.bang=G.t; sfxAt('wk_bang'); } });
  playStory([ms?{fade:'out',ms}:{fade:'out',ms:1},wkRun(()=>{ OP.actors={}; OP.mv=[]; WK.bub=null; G.msgT=0; wkGoes('meet',false); setMusic(null); wkPlace('garden',WK_RING.tituba[0],WK_RING.tituba[1]-12,2); G.pests=[]; WK.face=true; WK.A={}; WK.row=null;
      for(const id of ['ivy','tiny','tex']) if(G.allies[id]) wkAct(id,{x:WK_RING[id][0],y:WK_RING[id][1],face:id==='tiny'}); OP.cam={x:494,y:346,tx:494,ty:346}; }),opClose(WIDE?1.5:1.25,true),wkReady,wkWait(600),{fade:'in',ms:1500},wkWait(800),
    ...say4(WKW.meet),{fade:'out',ms:1100},wkRun(()=>{ wkDawn(); }),wkWait(900),{fade:'in',ms:1600},wkWait(500),...say4(WKW.late.slice(0,1)),wkRun(()=>{ if(OP.cam){ OP.cam.tx=WK_RING.tituba[0]; OP.cam.ty=WK_RING.tituba[1]+(WIDE?26:30); } }),opClose(WIDE?2.9:2.3),wkWait(1700),wkRun(()=>{ WK.eye=G.t; }),wkWait(350),...say4(WKW.late.slice(1)),{until:()=>!WK.eye||G.t-WK.eye>=WK_EYE.ms},wkRun(()=>{ WK.eye=0; if(OP.cam){ OP.cam.tx=494; OP.cam.ty=346; } }),opClose(WIDE?1.5:1.25),wkWait(500),
    opGo('K',[[430,360],[398,366]],{sp:0.62}),wkWait(700),wkRun(()=>{ for(const id in WK.A) wkFace(WK.A[id],400); }),...say4(WKW.leaving),opNear('K',16),wkWait(500),
    /* the click */
    wkRun(()=>{ sfxAt('wk_click'); WK.word={text:WKW.click,x:S.door[0]+4,y:S.door[1]-46,t0:G.t}; OP.mv=[]; G.player.moving=false; }),wkWait(1100),
    wkRun(()=>{ wkAct('dizzy',{x:S.door[0],y:S.door[1],dir:5,face:false,a:0,to:1}); WK.song=true; setMusic('mouth'); for(const id in WK.A) if(id!=='dizzy') wkFace(WK.A[id],700); G.player.dir=2; WK.face=true; }),opLook(584,320),opClose(WIDE?1.9:1.45),wkWait(700),
    bang('tiny'),wkWait(420),bang('ivy'),wkWait(420),bang('tex'),wkWait(900),bang('tituba'),wkWait(700),
    /* the porch steps, one at a time (the user, Dec 24: more dramatic) */
    wkRun(()=>{ WK.strobe=G.t; WK.clock={a:G.clock,b:7*60+5,t:0,ms:(WK_STAIRS.length*1700)+900}; }),...WK_STAIRS.flatMap((p,i)=>wkStomp(p,i)),wkWait(900),wkRun(()=>{ WK.strobe=0; }),opLook(556,330),opClose(WIDE?1.5:1.25),
    wkRun(()=>dizzyVoice('woof')),WKW.down[0],...say4([WKW.down[1]]),wkGo('tiny',[[572,350]],0.07),wkGo('ivy',[[548,332]],0.045),wkGo('tex',[[540,350]],0.012),opGo('K',[[520,340],[566,325]],{sp:1.5,dir:2}),opDone('K'),wkDone('tiny','ivy'),WKW.down[2],
    wkRun(()=>{ for(const id in WK.A) wkFace(WK.A[id],id==='dizzy'?500:600); }),...say4(WKW.five.slice(0,1)),wkWait(500),...['tiny','ivy','tituba','dizzy'].flatMap(id=>[bang(id),wkWait(140)]),wkWait(260),...say4(WKW.five.slice(1)),
    /* and she's in front */
    wkRun(()=>{ const d=WK.A.dizzy, P=G.player; wkAct('tituba',{x:P.x,y:P.y+12,face:true,dir:2}); wkGoes('go',false); WK.clock=null; G.clock=Math.max(G.clock,7*60+5); delete WK.A.dizzy; P.x=d.x; P.y=d.y-12; P.dir=6; WK.x=P.x; WK.y=P.y; WK.face=false; }),{popup:WKW.leads,who:'dizzy'},...wkGather(),opLookBack,opClose(1),wkWait(400)]);
  if(!ms) story.fade=1; }
/* each step of hers down from the porch: a long think, a paw, and the whole map feels it: a shake (camera, below), a boom, dust, and the friends an inch off the ground
   (not Tituba). Meanwhile the clock runs on, its border flashing red (WK.strobe) */
const WK_STAIRS=(()=>{ const [a,b]=DIZ_STEPS.top, [c,d]=DIZ_STEPS.foot, L=[[a,b]]; for(let i=1;i<=5;i++) L.push([a+(c-a)*i/5,b+(d-b)*i/5]); L.push([c-10,d+12]); return L; })();
const wkStomp=(p,i)=>{ const last=i===WK_STAIRS.length-1; return [wkWait(i?760:300),wkGo('dizzy',[p],0.034),wkDone('dizzy'),wkRun(()=>{ const z=last?1.6:1; WK.quake={t:G.t,a:3.4*z,ms:420*z}; WK.hop=G.t; if(!sfxAt('wk_step',last?1:0.85)) thud();
    for(let n=0;n<(last?30:18);n++){ const s=n%2?1:-1, q=rnd(0.2,1); DUST.push({area:'garden',x:p[0]+s*rnd(4,16),y:p[1]+rnd(-2,3),vx:s*0.045*q*z,vy:-rnd(0.002,0.016),k:0.8,r:rnd(3,5.4)*z,t:0,life:rnd(520,900)*z,col:n%3?'#e4d8bc':'#f4ecd8'}); } }),wkWait(last?900:640)]; };
camera=(was=>function(){ const c=was.apply(this,arguments), Q=WK.quake; if(Q&&G.t-Q.t<Q.ms&&G.t>=Q.t){ const k=1-(G.t-Q.t)/Q.ms, a=Q.a*k*k; c.y+=Math.cos((G.t-Q.t)*0.075)*a; c.x+=Math.sin((G.t-Q.t)*0.11)*a*0.45; } return c; })(camera);
drawClockText=(was=>function(){ was.apply(this,arguments); if(!WK.strobe||G.scene!=='story'||clockHidden()) return; const k=0.5+0.5*Math.sin((G.t-WK.strobe)/85), z=2+3*k; m.save(); m.scale(SC,SC); m.globalAlpha=0.35+0.65*k; m.strokeStyle='#ff3a30'; m.lineWidth=z; m.shadowColor='#ff2010'; m.shadowBlur=(6+14*k)*SC; m.beginPath(); m.roundRect(CLOCK.x-1,clockY()-1,CLOCK.w+2,CLOCK.h+2,7); m.stroke(); m.restore(); })(drawClockText);
/* she can't go back up them, on those legs */
solidAt=(was=>function(x,y){ if(G.area==='garden'&&!G.indoors&&withoutKait()&&wkLead()==='dizzy'){ const [a,b]=DIZ_STEPS.door, [c,d]=[DIZ_STEPS.foot[0]+5,DIZ_STEPS.foot[1]-10], k=clamp(((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2),0,1); if(Math.hypot(x-a-(c-a)*k,y-b-(d-b)*k)<17) return true; } return was.apply(this,arguments); })(solidAt);

/* ---------- the stairs, all five of them, and Sister Colette ---------- */
/* (where the others stand by them: on the open grass, clear of the headstones) */
const wkRing=put=>{ const [x,y]=WK_WAITS; put('ivy',x-6,y-37,false); put('tituba',x+18,y-28,false); put('tiny',x+40,y-20,false); put('tex',x+64,y-30,false); };
function wkNerve(){
  const h=HOLES.heartsdoor, S=WKW.nerve, [x0,y0]=WK_WAITS, n='Sister Colette', C=[436,472], P=G.player, two=s=>G.allies[s.say]||s.say==='dizzy'?[s]:[]; folkSheet(FOLK_BY_NAME[n].art); OP.actors={};
  playStory([wkRun(()=>{ OP.cam={x:P.x,y:P.y,tx:334,ty:500}; G.dg_graveyard=[]; }),opClose(WIDE?2:1.5),opGo('K',[[x0+6,y0-9]],{sp:0.8,dir:6}),opDone('K'),wkRun(()=>{ const put=(id,x,y,f)=>{ if(G.allies[id]) wkAct(id,{x,y,face:f,a:0,to:1}); }; wkRing(put); }),wkWait(900),
    ...two(S.tex),wkWait(300),S.look,wkWait(400),opGo('K',[[x0-9,y0-9]],{sp:0.35,dir:6}),opDone('K'),wkWait(900),opGo('K',[[x0-8.9,y0-9]],{dir:6}),S.paw,opGo('K',[[x0+12,y0-9]],{sp:0.5,dir:6}),opDone('K'),
    wkGo('tituba',[[h.x+18,h.y-8],[h.x+6,h.y+4]],0.045),wkDone('tituba'),wkWait(400),wkRun(()=>{ const a=WK.A.tituba; if(a){ a.face=true; a.dir=2; } }),S.tituba,wkRun(()=>{ WK.pose='lie'; WK.poseT=G.t; }),wkWait(900),S.no,...two(S.ivy).flatMap(s=>[s,wkGo('ivy',[[x0-2,y0-42]],0.04)]),wkWait(500),wkGo('tituba',[[h.x+18,h.y-8],[x0+24,y0-22]],0.05),wkDone('tituba'),S.back,
    wkRun(()=>{ WK.pose='up'; WK.poseT=G.t; }),wkWait(DIZ_UP),wkRun(()=>{ WK.pose=null; opPut(n,C[0],C[1],6,{umbrella:true}); for(const id in WK.A){ const a=WK.A[id]; a.face=true; a.dir=2; } P.dir=2; WK.face=true; }),wkLook({x:C[0],y:C[1]}),wkWait(1100),...wkNpc([WKW.colette]),wkWait(700),
    opGo(n,[[452,500],[492,540],[508,572],[474,640],[440,706]],{leave:true}),wkWait(2300),...WKW.coletteAfter,wkRun(()=>{ wkGoes('basket',false); }),...wkGather(),opLookBack,opClose(1),wkRun(()=>autoSave())]); }
/* ---------- home, for her basket: Tituba goes up for it ---------- */
function wkFetch(){
  const S=WKW.fetch, D=DIZ_STEPS, P=G.player, say4=l=>l.filter(s=>s.say==='tituba'||s.say==='dizzy'||G.allies[s.say]), up=[D.foot,...[0.33,0.66].map(k=>[D.foot[0]+(D.top[0]-D.foot[0])*k,D.foot[1]+(D.top[1]-D.foot[1])*k]),D.top,D.door];
  playStory([wkRun(()=>{ OP.cam={x:P.x,y:P.y,tx:584,ty:322}; }),opClose(WIDE?1.5:1.25),opGo('K',[[580,332]],{sp:0.8,dir:1}),opDone('K'),wkRun(()=>{ const put=(id,x,y,f)=>{ if(G.allies[id]) wkAct(id,{x,y,face:f,a:0,to:1}); }; put('tituba',560,352,true); put('ivy',536,344,true); put('tiny',552,326,true); put('tex',528,366,true); }),wkWait(900),S.look,wkWait(500),S.go,
    wkGo('tituba',up,0.085),wkDone('tituba'),wkRun(()=>{ sfxAt('wk_click'); const a=WK.A.tituba; if(a) a.a=0.001; }),wkWait(900),wkRun(()=>sfxAt('wk_clatter')),wkWait(1300),wkRun(()=>{ const a=WK.A.tituba; if(a){ a.a=0; a.to=1; a.basket=true; a.dir=5; a.face=false; } sfxAt('wk_click'); }),wkWait(500),wkGo('tituba',up.slice(0,-1).reverse().concat([[600,344]]),0.04),wkDone('tituba'),wkRun(()=>{ const a=WK.A.tituba; if(a){ a.face=false; a.dir=6; } P.dir=2; WK.face=true; }),S.back,
    wkRun(()=>{ const a=WK.A.tituba; if(a) a.basket=false; wkGoes('seeds',false); sfxAt('menu_confirm'); }),wkWait(400),WKW.basket,wkGo('tiny',[[560,336]],0.05),wkDone('tiny'),...say4([wkCard()?WKW.card:WKW.leaf]),...wkGather(),opLookBack,opClose(1),wkRun(()=>autoSave())]); }
/* ---------- 4. Dizzy's shopping ---------- */
function wkHello(w){ const n=w.name, L=wkNpc((wkBasket()?WKW.hello:WKW.passing)[n]||[]); wkTurn(w); metFolk(n);
  if(n==='Gerald'&&wkIs('seeds')){ wkGerald(w); return; } if(n==='Chason'&&wkIs('quiche')){ wkBake(w); return; }
  const shop=wkBasket()&&{Lil:'junk',"Cap'n":'fishing',Chason:'cafe',Gerald:'market',Ginger:G.area==='music'&&'music'}[n];
  if(n==='Phil') L.push(wkRun(()=>{ wkMendAll(); sfxAt('wk_drink'); }),{popup:WKW.water,who:'dizzy'});
  const H=WK.hi||(WK.hi={}); if(shop&&H[n]){ openTownShop(shop,w); return; } H[n]=1;                       /* (their hello once, then straight to business) */
  playStory([wkLook(w),...L,wkBack,...(shop?[wkRun(()=>openTownShop(shop,w))]:[])]); }
const wkMendAll=(k=1)=>Object.keys(G.allies).forEach(id=>{ const M=member(id); M.hp=Math.max(M.hp,Math.ceil(M.maxhp*k)); M.mp=Math.max(M.mp,Math.ceil(memberMaxMp(id)*k)); });
function wkGerald(w){
  const P=G.player, by=[w.x-34,w.y-14], way=P.x<=w.x-14?[by]:P.y>w.y?[[w.x-16,w.y+24],by]:[[w.x-10,w.y-24],by];      /* (she trots round to his side: before him, the village's edge is so near that the talk box would cover her) */
  playStory([opGo('K',way,{sp:0.9,dir:2}),{until:()=>!OP.mv.some(v=>v.who==='K')||story.t>4000},wkRun(()=>wkTurn(w)),wkLook(w),wkWait(500),...wkNpc(WKW.gerald),wkWait(500),...wkNpc([wkCard()?WKW.geraldCard:WKW.geraldLeaf]),wkWait(1900),...wkNpc(WKW.geraldAfter),wkWait(1200),...wkNpc(WKW.geraldGive),
    wkRun(()=>{ G.goods.chokeseeds=1; if(!G.unlocked.includes('artichoke')) G.unlocked.push('artichoke'); wkGoes('plant',false); }),{popup:WKW.seeds,item:{good:'chokeseeds'}},wkBack]); }
/* five holes, a seed in each, and Tiny One: they come up as he sings (WK.grow: when he began) */
function wkPlant(){
  const R=WK_ROW, off=16, say4=l=>l.filter(s=>s.say==='dizzy'||G.allies[s.say]), dig=i=>[opGo('K',[[R[i].x+off,R[i].y-9]],{sp:0.9,dir:6}),opDone('K'),wkRun(()=>{ sfxAt('wk_dig'); earth(R[i].x,R[i].y,14); WK.row.push({x:R[i].x,y:R[i].y,st:-1,t:G.t}); }),wkWait(560),wkRun(()=>{ const p=WK.row[WK.row.length-1]; earth(R[i].x,R[i].y,8); p.st=0; p.t=G.t; sfxAt('plant',0.7); }),wkWait(260)];
  playStory([wkRun(()=>{ WK.row=[]; WK.A={}; OP.cam={x:G.player.x,y:G.player.y,tx:R[2].x,ty:R[2].y-14}; }),opClose(WIDE?1.4:1.2),...dig(4),...dig(3),...dig(2),opFace(4),wkWait(500),wkRun(()=>{ WK.pose='lie'; WK.poseT=G.t; }),wkWait(900),...WKW.plant,wkRun(()=>{ WK.pose='up'; WK.poseT=G.t; }),wkWait(DIZ_UP),wkRun(()=>{ WK.pose=null; }),...dig(1),...dig(0),
    opGo('K',[[R[0].x+16,R[0].y-24],[R[0].x-24,R[0].y-24],[R[0].x-24,R[0].y-9]],{dir:2}),opDone('K'),wkRun(()=>{ delete G.goods.chokeseeds; const put=(id,x,y,f)=>{ if(G.allies[id]) wkAct(id,{x,y,face:f,a:0,to:1}); }; put('tiny',R[2].x+14,R[2].y+26,false); put('ivy',R[4].x+2,R[4].y+11,false); put('tex',R[3].x+16,R[3].y+40,false); put('tituba',R[4].x+42,R[4].y-6,false); }),wkWait(900),
    ...say4(WKW.sing),wkRun(()=>{ duckMusic(9); WK.grow=G.t; WK.notes=G.t; if(WK.A.tiny) WK.A.tiny.sings=true; if(!(sfxAt('wk_sing')>0)) sfxAt('tiny_tweet'); }),wkWait(2600),wkRun(()=>sfxAt('tiny_tweet')),wkWait(2300),wkRun(()=>sfxAt('tiny_tweet')),wkWait(2300),wkRun(()=>{ WK.notes=null; WK.grow=0; if(WK.A.tiny) WK.A.tiny.sings=false; WK.row.forEach(p=>{ p.st=3; }); }),wkWait(600),
    ...say4(WKW.grown),wkRun(()=>{ sfxAt('harvest'); WK.row.forEach((p,i)=>popOut((c,x,y,box)=>drawShopPic('artichoke',x,y,box,box),p.x,p.y-12,i)); WK.row.forEach(p=>{ p.st=-1; }); }),wkWait(1300),wkRun(()=>{ G.goods.fivechokes=1; wkGoes('quiche',false); }),{popup:WKW.chokes,item:{good:'fivechokes'}},...wkGather(),opLookBack,opClose(1),{fade:'out',ms:500},wkRun(()=>{ WK.row=null; }),{fade:'in',ms:600}]); }
function wkBake(w){
  const P=G.player, to=[w.x-30,312], way=wellWay([P.x,P.y+9],to).concat([to]).map(([x,y])=>[x,y-9]);      /* (she trots up to the counter, clear of the tables: 91-well.js's way round them) */
  playStory([opGo('K',way,{sp:0.9,dir:1}),{until:()=>!OP.mv.some(v=>v.who==='K')||story.t>4000},wkLook(w),...wkNpc(WKW.chason),...wkNpc(wkCard()?WKW.chasonCard:WKW.chasonLeaf).flatMap(s=>s.say==='dizzy'?[wkRun(()=>{ WK.pose='lie'; WK.poseT=G.t; }),wkWait(700),s]:[s]),{fade:'out',ms:800},wkRun(()=>{ WK.pose=null; sfxAt('cook_chop'); }),wkWait(900),wkRun(()=>sfxAt('wk_oven')),wkWait(1500),wkRun(()=>{ G.clock=Math.max(G.clock,WK_STEPS.stairs.lo-12); }),{fade:'in',ms:900},wkWait(300),...wkNpc(WKW.baked),
    wkRun(()=>{ delete G.goods.fivechokes; G.goods.fivequiche=1; wkGoes('stairs',false); }),{popup:WKW.quiche,item:{good:'fivequiche'}},wkBack]); }
/* ---------- 5. the stairs, and down ---------- */
function wkStairs(){
  const h=HOLES.heartsdoor, say4=l=>l.filter(s=>!s.say||s.say==='dizzy'||G.allies[s.say]), S=WKW.stairs, [x0,y0]=WK_WAITS;
  playStory([wkRun(()=>{ OP.cam={x:G.player.x,y:G.player.y,tx:318,ty:506}; G.dg_graveyard=[]; }),opClose(WIDE?2:1.5),opGo('K',[[x0,y0-9]],{sp:0.8,dir:6}),opDone('K'),wkRun(()=>{ const put=(id,x,y,f)=>{ if(G.allies[id]) wkAct(id,{x,y,face:f,a:0,to:1}); }; wkRing(put); }),wkWait(800),S[0],wkWait(500),wkGo('ivy',[[h.x+12,h.y+14],[h.x-7,h.y+10]],0.04),wkDone('ivy'),...say4([S[1]]),wkWait(400),S[2],wkWait(900),
    wkGo('tituba',[[h.x+14,y0+13]],0.04),wkDone('tituba'),S[3],wkRun(()=>{ const a=WK.A.tituba; WK.handed=true; if(a){ a.basket=true; a.full=true; a.face=true; } }),wkWait(400),S[4],wkRun(()=>{ WK.pose='lie'; WK.poseT=G.t; }),wkWait(700),S[5],wkGo('ivy',[[h.x+2,h.y+3]],0.035,{to:0}),wkWait(500),
    wkGo('tituba',[[h.x+6,h.y+4]],0.04,{to:0}),wkGo('tiny',[[h.x,h.y]],0.07),wkGo('tex',[[x0,y0+30]],0.012),wkWait(1100),{fade:'out',ms:900},wkRun(()=>{ [0,300,600].forEach(d=>setTimeout(()=>footstep(0.8),d)); wkGoes('down',false); WK.handed=false; WK.pose=null; WK.poseT=undefined; WK.A={}; OP.cam=null; OP.z=OP.zTo=1; const g=PLACES.heartsdoor.arrive.graveyard; wkPlace('heartsdoor',g.x,g.y-9,0); setMusic(areaMusic()); WK.face=false; }),wkReady,wkWait(500),{fade:'in',ms:900}]); }
/* (the graveyard's own pests, a few, as they go through it: 93-catacombs.js keeps them away otherwise) */
{ const D=Object.getOwnPropertyDescriptor(ROAM_MAX,'graveyard'), was=()=>D&&D.get?D.get():D&&D.value||0; Object.defineProperty(ROAM_MAX,'graveyard',{enumerable:true,configurable:true,get:()=>withoutKait()&&!story&&catLit()?wkIs('stairs')?2:wkIs('door')?1:0:was()});
  const G_=DUNG.graveyard, w=G_.pool; G_.pool=()=>{ const L=w?w():[]; return !L.length&&withoutKait()&&catLit()?spookyPool():L; }; }
function wkQuiche(){ WK.A={}; OP.actors={}; quicheAtTheDoor(); }
/* ---------- 6. Dizzy, at the top, till Kaitlyn comes up ---------- */
function wkWaits(){ const C=G.dung&&G.dung.catacombs, W=C&&C.without; return !!(W&&W.over&&W.wait&&C.back); }
/* (she only lies there: her scene is 93-catacombs.js's, as they all come up at dawn, with WKW.top's words) */
const WK_WAITS=[324,512];
function wkAtTop(){ if(G.area!=='graveyard'||G.indoors){ if(WK.A.dizzy) WK.A={}; return; } if(!WK.A.dizzy){ WK.A={}; wkAct('dizzy',{x:WK_WAITS[0],y:WK_WAITS[1],face:false,pose:'lie',t:0}); } }
const wkByDizzy=()=>wkWaits()&&G.area==='graveyard'&&!G.indoors&&!!WK.A.dizzy&&Math.hypot(G.player.x-WK_WAITS[0],G.player.y+9-WK_WAITS[1])<56;
actTarget=(was=>function(){ return wkByDizzy()&&G.scene==='world'?sizeT('wk:dizzy',WK_WAITS[0],WK_WAITS[1],110,80):was.apply(this,arguments); })(actTarget);
interact=(was=>function(){ if(wkByDizzy()){ playStory(WKW.waits); return; } return was.apply(this,arguments); })(interact);
dizzyHere=(was=>function(){ return withoutKait()||wkWaits()?null:was.apply(this,arguments); })(dizzyHere);

/* ---------- fights without her ----------
   Lost only when all of them are down; whoever's fallen gets up after with 1 HP. Dizzy lies down (Rest), and everybody feels a little better */
endBattle=(was=>function(){
  if(!withoutKait()||!B) return was.apply(this,arguments);
  const down=B.party.filter(id=>!standing(id)), lose=B.over==='lose', coins=G.coins; down.forEach(id=>{ member(id).hp=1; }); G.player.hp=Math.max(1,G.player.hp);
  const r=was.apply(this,arguments); if(lose){ G.coins=coins; WK.lost=wkLead(); } else if(down.length) say(WKW.up(listAnd(down.map(id=>PARTY_INFO[id].name))+(down.length>1?" get":" gets"))); return r; })(endBattle);
/* everyone fell: they come to where they came in */
function wkLost(id){ const a=PLACES[G.area]&&PLACES[G.area].arrive||{}, p=G.area==='heartsdoor'?{x:380,y:300,dir:4}:G.area==='graveyard'&&wkIs('stairs')?a.square:G.area==='graveyard'?a.heartsdoor:Object.values(a)[0];
  playStory([{fade:'out',ms:1},wkRun(()=>{ G.pests=[]; roamLists().forEach(k=>{ G[k]=[]; }); wkMendAll(0.5); if(G.area!=='garden'&&p) place(p.x,p.y,p.dir||4); exitArmed=false; }),wkWait(1200),{fade:'in',ms:1400},{say:id,text:WKW.lost[id]}]); story.fade=1; }
{ const R=(ALLY_SKILLS.dizzy||[]).find(s=>s.id==='rest'), own=R&&R.desc; if(R) Object.defineProperty(R,'desc',{configurable:true,enumerable:true,get:()=>withoutKait()?"She turns round twice, lies down, and sighs. Everybody feels a little better.":own}); if(R) Object.defineProperty(R,'restAll',{configurable:true,get:()=>withoutKait()?0.12:0}); }
/* (Dizzy can't learn new tricks: a level a fight, at most) */
addXpTo=(was=>function(id,n){ if(id==='dizzy'&&withoutKait()){ const M=member(id); n=Math.min(n,M.next-M.xp); }
  if(id==='tituba'&&withoutKait()){ const W=wkS(); W.xp=(W.xp||0)+n; }                                  /* (Kaitlyn's share, kept for her: Tituba's always there) */
  return was(id,n); })(addXpTo);

/* ---------- everything else that's hers ---------- */
areaMusic=(was=>function(){ if(!withoutKait()) return was.apply(this,arguments); if(wkNight()&&!WK.song) return null; return WK.song&&G.area==='garden'?'mouth':was.apply(this,arguments); })(areaMusic);
ASSET_MUS.mouth='assets/audio/music_mouth.m4a';
wxOf=(was=>function(day){ return withoutKait()&&day===G.day?wkNight()?'cloudy':'sunny':was.apply(this,arguments); })(wxOf);      /* (its sounds, and the clock's little picture) */
opWxNow=(was=>function(){ return withoutKait()?WX_KINDS[wkNight()?'cloudy':'sunny']:was.apply(this,arguments); })(opWxNow);
/* the hours are held to each step's (WK_STEPS): never bedtime, never closing */
tickClock=(was=>function(dt){ if(!withoutKait()) return was.apply(this,arguments); const S=wkStep(); if(G.clock<S.hi) was(dt); G.clock=Math.min(G.clock,S.hi); })(tickClock);
/* (no news for her on the board, at the mailbox or anywhere, till she's back) */
newsMark=(was=>function(){ if(!withoutKait()) return was.apply(this,arguments); })(newsMark);
askWait=(was=>function(){ if(withoutKait()) return; return was.apply(this,arguments); })(askWait);
returnHome=(was=>function(){ if(!withoutKait()) return was.apply(this,arguments); sys.ask=null; say(WKW.noHome); sfxAt('cant_do_that'); })(returnHome);
coldTick=(was=>function(dt){ if(!withoutKait()) was.apply(this,arguments); })(coldTick);
dressRefuses=(was=>function(){ return withoutKait()?false:was.apply(this,arguments); })(dressRefuses);
footstep=(was=>function(vol=1){ if(!withoutKait()) return was.apply(this,arguments); was(vol*0.4); })(footstep);
footPrint=(was=>function(){ const n=PRINTS.length?PRINTS[PRINTS.length-1]:null; was.apply(this,arguments); const p=PRINTS[PRINTS.length-1]; if(p&&p!==n&&withoutKait()) p.s=(p.s||1)*0.5; })(footPrint);
walk=(was=>function(dt,speed,blocked){ return was(dt,withoutKait()&&wkLead()==='dizzy'?speed*0.85:speed,blocked); })(walk);
{ const w=TAB_OPEN.Party; TAB_OPEN.Party=()=>!withoutKait()&&w(); }
/* the artichoke's plant: the collards', with a bud on top (a stand-in; CROP_ART's own once it has any) */
drawPlant=(was=>function(c,x,y,sp,stage,tree){ if(sp!=='artichoke'||CROP_ART['mature artichoke']) return was.apply(this,arguments); if(!stage) return was(c,x,y,'collards',0,tree); const g=stage>=3, k=CROP_STAGE_SCALE[stage]; drawCropArt(c,(g?'mature':'baby')+' collard greens',x,y,k*(g?0.92:0.9));
  if(stage>=2){ const r=SHOP_ART.artichoke, im=shopCut('artichoke'); if(im){ const h=(g?17:9), w=h*r[2]/r[3]; c.imageSmoothingEnabled=true; c.drawImage(im,x-w/2,y-(g?46:29),w,h); } } })(drawPlant);
drawCropIcon=(was=>function(c,sp,cx,cy,box){ if(sp==='artichoke'&&!CROP_ART['harvest artichoke']&&drawShopPic('artichoke',cx,cy,box,box)) return; return was.apply(this,arguments); })(drawCropIcon);
/* a save: who's out, and where they start again */
applySave=(was=>function(o){ const r=was.apply(this,arguments); WK.A={}; WK.lead=null; WK.song=false; WK.row=null; WK.handed=false; WK.pose=null; WK.lost=null; WK.word=null; WK.bub=null; WK.clock=null; WK.strobe=0; WK.quake=null; WK.area=null; if(r&&withoutKait()) wkResume(); return r; })(applySave);
function wkResume(){ OP.cam=null; OP.z=OP.zTo=1; OP.actors={}; OP.mv=[]; const S=wkStep(), [area,x,y,dir]=S.at; wkParty(); G.area=area; G.indoors=false; placeImg(area); G.player.x=x; G.player.y=y; G.player.dir=dir; G.clock=clamp(G.clock%1440,S.lo,S.hi); WK.fresh=true; WK.area=null; exitArmed=false; WK.face=dir<4; if(area==='garden'&&S.lead==='dizzy') WK.song=true; }
[SM('wk_claws',"The story","Tituba's claws on the door","Before the five-hearts door, without Kaitlyn.",[],{madeup:"claws on stone"}),
 SM('wk_shoo',"The story","The alley cat's shooed","A villager calls out as Tituba goes by.",[['menu_move',0.5]]),
 SM('wk_click',"The story","The front door clicks","The house's door, at the end of the meeting on the grass.",[['open_door',1]]),
 SM('wk_bang',"The story","A \"!\" over somebody's head","The friends see who's at the door.",[['menu_tab',0.7]]),
 SM('wk_step',"The story","Dizzy comes down a step","The porch steps, at dawn. Each one.",[['low_boom',0.9],['heavy_hit',0.35]]),
 SM('wk_clatter',"The story","Tituba finds the basket","Inside the house, out of sight.",[['clearing_a_dead_plant',0.6],['heavy_hit',0.3,260]]),
 SM('wk_dig',"The story","Dizzy digs","A hole for an artichoke seed.",[['clearing_a_dead_plant',0.6]]),
 SM('wk_grow',"The story","An artichoke grows","As Tiny One sings them up.",[['planting',0.5]]),
 SM('wk_sing',"The story","Tiny One sings the artichokes up","In the garden, for the five of them.",[['tiny_songs',0.9]]),
 SM('wk_drink',"The story","Dizzy drinks","From the bowl Phil keeps for her.",[['drink',0.8]]),
 SM('wk_oven',"The story","The quiche bakes","At Big Bro's.",[['cook_on_stove',0.7]])
].forEach(M=>{ SFX_MOMENTS.push(M); SFX_BY_ID[M.id]=M; });

/* ---------- trying it ----------
   ?alltest&without starts it (&without=garden from that part); withoutTest('door'|'village'|'garden'|'porch'|'go'|'nerve'|'basket'|'fetch'|'seeds'|'plant'|'oven'|'quiche'|'stairs'|'down'|'top') in the console; withoutTest(false): over */
const WKT={url:(location.search.match(/[?&]without(?:=(\w+))?(?:&|$)/)||null)};
function wkUrl(){ const u=WKT.url; WKT.url=null; if(ALL_TEST||PARTY_TEST) withoutTest(u[1]||'door'); }
function withoutTest(step='door'){
  if(!ALL_TEST&&!PARTY_TEST) return "Open the game with ?alltest first."; const C=dungS('catacombs'); if(step===false){ kaitlynBack(); C.without.wait=false; return "She's back."; }
  if(withoutKait()) kaitlynBack(); ['back','without','quiche','collector','given'].forEach(k=>delete C[k]); C.lost=C.door=C.first=C.down=G.day; C.lit=C.short=1; story=null; B=null; G.scene='world'; if(!G.party.includes('kaitlyn')) G.party.push('kaitlyn'); if(G.story.dizzy===undefined) G.story.dizzy=1; if(!G.story.dizFell) G.story.dizFell=1; wkNoDizzy(); G.story.dizLv={lv:9,xp:0}; dungS('ship').recipe=dungS('ship').recipe??G.day;
  ['chokeseeds','fivechokes','fivequiche'].forEach(k=>delete G.goods[k]); delete G.allies.dracula;
  if(step==='door'){ startWithoutKaitlyn(); return "Put out."; }
  C.without={s:'door',party:G.party.slice(),slots:(G.slots||[]).slice(),xp:0,off:1}; WK.A={}; WK.row=null; WK.lead=null; WK.song=false; WK.pose=null; WK.handed=false; const W=C.without, at=(s,...p)=>{ wkGoes(s,false); const [a,x,y,d]=p.length?p:WK_STEPS[s].at; wkPlace(a,x,y,d); WK.area=null; setMusic(areaMusic()); };
  if(step==='village') at('town'); else if(step==='garden'){ wkGoes('town',false); wkMeet(); } else if(step==='porch'){ wkGoes('town',false); wkMeet(); const i=story.steps.findIndex(s=>s.text===WKW.late[1].text); for(let k=0;k<i;k++){ const s=story.steps[k]; if(s.run) s.run(); } story.i=i-1; story.fade=0; nextStep(); }
  else if(step==='go'){ at('go'); WK.song=true; setMusic('mouth'); } else if(step==='nerve') at('go','graveyard',398,452,6); else if(step==='basket') at('basket'); else if(step==='fetch') at('basket','garden',520,372,2);
  else if(step==='seeds'){ at('seeds'); WK.song=true; setMusic('mouth'); } else if(step==='plant'){ G.goods.chokeseeds=1; at('plant'); } else if(step==='oven'){ G.goods.fivechokes=1; at('quiche'); } else if(step==='quiche'){ G.goods.fivequiche=1; at('stairs'); } else if(step==='stairs'){ G.goods.fivequiche=1; at('stairs','graveyard',392,452,6); G.clock=19*60; } else if(step==='down') at('down'); else if(step==='top'){ at('down'); kaitlynBack(); const q=wkStair(); wkPlace('graveyard',q.x,q.y+16,4); }
  else return "Steps: door, village, garden, porch, go, nerve, basket, fetch, seeds, plant, oven, quiche, stairs, down, top"; return "Without Kaitlyn: "+step; }
