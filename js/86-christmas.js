/* ================================================================
   CHRISTMAS (Dec 23, 2026; the user's wish, the plan: drafts/festivals-christmas-rhythm-draft.md, section 2)
   Winter's last week, in place of the Winter Recital. Seasons are ten days, so it's Winter 9 and 10. Every word is in XMASW.
     Winter 3   a tree by the hearth (with its roots on, from Gerald: a letter), the stockings over the fire, and one on the village green
                (XM_TREE, XM_TOWN). A by the tree hangs one ornament a day (ORNAMENTS), kept year to year. The notice board has a
                name to draw for Secret Santa: a gift left under the village's tree by Christmas Day.
     Winter 9   Christmas Eve: a box of Santa hats (hatOn, which 87-hats.js reads), the last ornament of the year (the first year, one more at the
                bottom of the box: Sunshine's, with a date on it, and nothing said), and from EVE_FROM everyone's in the church by candlelight
                (eveSpots). Ginger has her play (carolPlay); it isn't a contest.
     Winter 10  Christmas Day: no pests, everyone home, a present from each friend under the tree (XMASW.gifts), Secret Santa under the
                village's, snow from DUSK, carols round the fountain (carolSpots; no score), and the fire to fall asleep by (xmNap).
   G.xmas (save key xm): {orn: ornaments kept, hung: the day of the last, old: the old one's up, open: {year:[friends' presents opened]}, had: {friend:1},
     ss: {year:{who, gift, worth, done, back}}, eve: {year: how well she played}, carol: the last year she sang, worm: the day Tiny One's worm retires,
     leaf: {day, clock} Tex's leaf went in, warm: the day of her last cocoa}.
   The tree, ornaments, presents and stockings: tools/build_christmas.py (XMAS_ART). The carols and the music are made by tools/make_carols.py:
   stand-ins, until the user records some. To try it (the test modes): xmasTest('week'|'eve'|'church'|'day'|'carols'), or ?alltest&xmas=eve.
   ================================================================ */
const XMASW={
  tree:{name:"The tree", first:[['k',"There's a tree by the fire! It still has its roots on.",'kaitlyn-amazed'],['k',"...It has to be Gerald.",'kaitlyn-warm-smile']],
    again:[['k',"The tree's back! It's taller than last year.",'kaitlyn-big-smile']],
    pick:"Which one today?", enough:"One a day. That's the rule. I just made it a rule.", full:"That's the whole box. It's perfect.",
    old:[['k',"There's one more, at the bottom. It's wrapped in a handkerchief."],{popup:"An old ornament",item:{good:'oldornament'}},['k',"(There's a date on the back, in a child's paint. Seventy years ago.)"],['k',"..."]]},
  ornaments:{bird:"The felt bird. I'll put it where the bird will see it.",star:"The wooden star. It smells like a pencil.",ball:"The red one! I can see my whole face. And up my nose.",
    cone:"A pinecone, on a pine tree. It must feel at home.",shell:"A shell from the beach. It still has some beach in it.",bell:"The brass bell. ...Now I know when the cat's in the tree.",
    felt:"A little tree for the tree.",straw:"The straw snowflake. No two are alike. There's only one.",heart:"The heart goes in the middle.",ginger:"A gingerbread deer! He's not real. I checked. ...There's a very small bite out of the back.",
    horse:"The rocking horse! It really rocks.",wreath:"The wreath. It fits on my nose."},
  names:{bird:"Felt bird",star:"Wooden star",ball:"Red ball",cone:"Pinecone",shell:"Seashell",bell:"Brass bell",felt:"Little felt tree",straw:"Straw snowflake",heart:"Heart",ginger:"Gingerbread deer",horse:"Rocking horse",wreath:"Tiny wreath"},
  letter:{from:"Gerald",title:"Gerald: about the tree",text:["Kaitlyn,","There's a tree by your hearth. You'll have seen it. It's a tree.","I didn't cut it. I don't cut them. Its roots are balled up in that bucket, so give it a cup of water a day and keep it off the stove. In the spring I'll come and put it back where it was.","Your grandmother's ornaments are in the hall closet, behind the vacuum. She only ever put up one a day. She said if you do it all at once, it's just a Tuesday.","Warm regards, from up here where it isn't,","Gerald"]},
  hats:[['k',"It's Christmas Eve! There's a box on the porch, from Ruby.",'kaitlyn-amazed'],['k',"It's hats. There's one for everybody. There's one that would only fit a turtle.",'kaitlyn-grin']],
  eveAgain:[['k',"It's Christmas Eve! Hats, everyone.",'kaitlyn-big-smile']],
  eveNote:"Everyone will be at the church tonight, after six.",
  day:[['k',"Merry Christmas!",'kaitlyn-big-smile'],['k',"There are presents under the tree. Somebody's been up all night. I think it was everybody.",'kaitlyn-amazed']],
  onDay:{week:"One ornament a day on the tree.",eve:"Christmas Eve at the church, from 6 PM.",day:"Christmas Day. No pests, and presents under the tree."},
  coming:{eve:d=>"Christmas Eve at the church is "+d+", from 6 PM.",day:d=>"Christmas Day is "+d+"."},
  /* each friend's present: the first year's, then every year after */
  gifts:{
    ivy:{pic:'g1',first:[['k',"This one isn't wrapped. It's just coiled up, with a ribbon on.",'kaitlyn-questioning'],{popup:"Ivy's Best Skin",item:{gear:'ivyskin'},gear:'ivyskin'},['k',"It's all in one piece. Ivy. This is your best one.",'kaitlyn-warm-smile'],['ivy',"(She looks very hard at the fire.)"]],
      again:[{popup:"2 Silk Cocoons",item:{good:'cocoon'},good:['cocoon',2]},['k',"Where do you FIND these?",'kaitlyn-amazed'],['ivy',"(She isn't going to say.)"]]},
    tiny:{pic:'g4',first:[['k',"The box is moving.",'kaitlyn-concerned'],{popup:"A Worm with a Bow On",item:{good:'bowworm'},worm:1},['k',"It's a worm! With a bow on!",'kaitlyn-amazed'],['tiny',"(He's been saving it since fall. He wants you to know how hard that was.)"]],
      again:[{popup:"A Worm with a Bow On",item:{good:'bowworm'},worm:1},['k',"It's the same bow!",'kaitlyn-big-smile'],['tiny',"(It isn't the same worm.)"]]},
    tituba:{pic:'g5',first:[{popup:"Kaitlyn's Hairbrush",item:{good:'hairbrush'},good:['hairbrush',1]},['k',"This is my hairbrush. I've been looking for this since the fall.",'kaitlyn-side-eye'],['tituba',"(She waits to be thanked.)"],['k',"...Thank you, Tituba.",'kaitlyn-side-eye'],['tituba',"(She goes under the couch. She's gone a while. She comes back with something else, and sets it on your foot.)"],{popup:"Couch Bell",item:{gear:'couchbell'},gear:'couchbell'}],
      again:[{popup:"250c",item:{coins:250},coins:250},['k',"This was in my coat.",'kaitlyn-side-eye'],['tituba',"(It was. Now it's a present.)"]]},
    tex:{pic:'g0',first:[['tex',"(He's been sitting next to this one since about Tuesday.)"],{popup:"Tex's Leaf",item:{good:'texleaf'},good:['texleaf',1]},['k',"It's a leaf. ...It's a really good leaf.",'kaitlyn-warm-smile'],['tex',"(He looks at the leaf. He looks out the window, over toward the Heartwood. He looks at you.)"]],
      again:[{popup:"Truffle",item:{good:'truffle'},good:['truffle',1]},['tex',"(He found it in the spring. It took him until now to get home with it.)"]]},
    dracula:{pic:'g2',first:[['dracula',"The wrapping is mine. I apologize for it. I have had four hundred years to learn, and I have not."],{popup:"Very Old Bottle",item:{good:'oldbottle'},good:['oldbottle',1]},['k',"This is older than the country.",'kaitlyn-amazed'],['dracula',"It was a good year. ...For grapes."]],
      again:[['dracula',"I practiced. You will see that it did not help."],{popup:"Very Old Bottle",item:{good:'oldbottle'},good:['oldbottle',1]}]},
    dizzy:{pic:'g3',first:[{popup:"The Good Stick",item:{good:'goodstick'},good:['goodstick',1]},['k',"This is the GOOD stick. Dizzy, are you sure?",'kaitlyn-amazed'],['dizzy',"(She's sure. She'd like you to throw it.)"]],
      again:[{popup:"Chewed Ball",item:{good:'chewball'},good:['chewball',1]},['k',"It's still wet.",'kaitlyn-warm-smile']]}},
  /* at home on the Day, if she goes over to one of them */
  home:{tituba:"(She's asleep in a patch of ribbon. The ribbon was somebody else's.)",tex:"(He looks at the tree. He looks at you. He looks at the tree again. It's a very good tree.)",tiny:"Tweet! (He's sung it at the tree four times now. The tree seems to like it.)",
    dracula:"Merry Christmas, Kaitlyn. I have not been asked to stay for one of these in... it doesn't matter. I am told there is pie."},
  left:n=>n===1?"There's one more under here.":"There are "+n+" more under here.",
  fire:{ask:"The fire's nice.",stay:"Stay till morning",no:"Not yet",
    nap:[['k',"(Everyone's already on the rug. Tituba has the warm spot. She had it first. She always had it first.)"],['k',"(Snow on the roof. The fire, settling. Somebody's snoring, very small.)"],['k',"Merry Christmas, everybody.",'kaitlyn-warm-smile']]},
  leaf:{plant:[['k',"(She tucks the leaf in, at the Heartwood's feet.)"]],up:[['k',"...Huh.",'kaitlyn-amazed']],snow:"It's snowing on a sunflower."},
  cocoa:"Christmas Cocoa",
  ss:{hat:[['k',"There's a Santa hat nailed to the board, full of slips of paper. \"SECRET SANTA. Take one. Tell NOBODY. This means you, Scooter.\""]],
    drew:n=>"I got "+n+"! ...I'm not supposed to say that out loud.",todo:n=>"(Secret Santa: something for "+n+" goes under the village tree by Christmas Day.)",
    leave:n=>"Something for "+n, left:n=>"You left it under the tree, with "+n+"'s name on it.", already:"It's under there, right at the back. Nobody's looked. Scooter's looked.",late:n=>"I never left anything for "+n+"...",
    open:{love:["This is... who KNEW that about me?","I'm not crying. It's the cold."],like:["Well, look at that! Somebody's been paying attention."],fine:["Oh! That's thoughtful. Somebody thought."],hate:["Oh. It's... mm. It's the thought. ...What was the thought?"]},
    mine:"There's one here with my name on it.",
    from:{Lil:['button',3,"\"These don't match. That's what makes them a set.\" It isn't signed. It has a Raisin Brands price tag on it."],Doc:['tonic',2,"\"One in the morning and one at night. Merry Christmas.\" It's written on a prescription pad."],"Cap'n":['pearl',1,"It isn't wrapped. It's in a sock. The sock isn't clean."],
      Phil:['chocolate',2,"\"Don't eat them both.\" You can hear him say it."],Scooter:['cider',2,"\"From Secret Santa (Scooter).\""],Chason:['shake',2,"\"HAPPY HOLIDAYS SIS. (this is anonymous)\""],Gerald:['truffle',1,"It's wrapped in a seed catalog, with one page folded down."],
      Ginger:['tea',2,"The corners of the wrapping are all exactly square. There's a rest drawn on the tag."],Ruby:['cocoon',2,"The bow took longer than the present, and it's a very good present."],"Sister Colette":['wisp',2,"The box is black. The ribbon is black. Something in it says goodnight."],Panama:['lastpineapple',1,"\"I found this. It is the last one. I have four.\""]}},
  eve:{name:"Play for Christmas Eve",title:"Christmas Eve",sub:"What will you play?",
    songs:[{key:'practice_Silent Night',name:"Silent Night"},{key:'practice_Deck the Halls',name:"Deck the Halls"},{key:'sunshine',name:"Sunshine's Song"}],
    notYet:"Whenever you're ready. The candles are long ones.",stopped:"That's all right. We'll sing something till you're ready.",
    thanks:[[0.95,["...","I had a note ready for you. I always have a note ready. I don't have one."]],[0.8,["That was lovely, Kaitlyn. The whole room breathed in at the same time."]],[0.6,["That was very warm. They're all smiling. Phil's smiling. Look, quickly."]],[0,["It was the right song. That's most of it."]]],
    after:"Nobody claps. They hum the last line back to you, all of them, not quite together.",pay:n=>"The basket went round twice. This is for you: "+n+" coins.",done:"You've played. Sit with us awhile."},
  carol:{name:"Join the carols",title:"Carols",sub:"Which one?",after:[['Scooter',"Nobody's keepin' score tonight. ...That was a good one, though."]],songs:[{key:'practice_Deck the Halls',name:"Deck the Halls"},{key:'practice_Silent Night',name:"Silent Night"}]},
  /* what they say: in the week before, on the Eve (at the church or before it), on the Day */
  folk:{
    Lil:{week:["I don't do sales. I do \"reductions.\" There's a wreath on Bella's kennel. She put it there.","Everybody comes to me on the 9th. \"Lil, do you have anything nice?\" I've had something nice since MARCH."],eve:["I'm not singing. I'm mouthing it. Nobody's caught me in eleven years."],day:["Merry Christmas. Bella got a bone, and I got the bone back, and then she got it again.","She hates the hat. Look at her. I've taken forty pictures."]},
    Doc:{week:["I've X-rayed all my presents. ...I'm very hard to surprise.","People swallow more in December. Mostly tinsel. It's quite pretty, on film."],eve:["*wakes up* Hallelujah. ...Is it over? Oh, good. I like the quiet part."],day:["Merry Christmas. I'm on call. I'm always on call. But today I'm on call with pie."]},
    "Cap'n":{week:["I only own the one pair of socks. Christmas Eve, one of 'em comes off and goes on the mantel. It's the only night all year me foot gets any air."],eve:["I only know the one verse. I know it LOUD."],day:["Merry Christmas! I kissed the sea at dawn. She was cold. We're used to each other."]},
    Phil:{week:["Eggnog's my own recipe. It's all recipe. Go easy."],eve:["I don't come in here much. *looks up at the candles* ...It's a good room."],day:["Toad's open tonight. Some folks don't have a table to go to. So there's a table."]},
    Scooter:{week:["I put my name in the Secret Santa hat six times. For the odds."],eve:["First year back, I stood outside for this. Second year, somebody'd left the door open."],day:["I got a whole harmonica! Somebody secret. *plays one enormous note* It's in G!"]},
    Chason:{week:["Sis! I'm bulking for the holidays! It's the same as my regular bulk, but there's cinnamon!"],eve:["*whispering very loudly* SIS. I LOVE THIS ONE."],day:["MERRY CHRISTMAS, SIS! Cocoa's on the house! There's protein in it. You can't taste it. You can taste it a little."]},
    "Sister Colette":{week:["People bring me candles in December. ...I don't ask. I have a cupboard.","The holly's poisonous. People forget that. I like that they put it on the door."],eve:["This is the one night everyone comes to me after dark.","I lit them all myself. ...I didn't use anything."],day:["It's a lovely birthday."]},
    Ginger:{week:["I've written out all the parts for Christmas Eve. Nobody has asked for them. I have them, though."],eve:["Everyone's here. I counted. I shouldn't have counted."],day:["Merry Christmas. Someone left me drumsticks. I don't play the drums. ...I know who does."]},
    Gerald:{week:["How's the tree? Don't let it dry out. Don't let it drown. You'll know."],eve:["She sat right there, your grandmother. Second row. She sang the low part. Wrong. Every year."],day:["Merry Christmas. Somebody gave me a book of piano music. I can't read a note of it. ...I've been looking at it all morning."]},
    Ruby:{week:["I'm making everybody something this year. Don't ask what. It's on your head. I mean, it's on MY head. Forget I spoke."],eve:["You can see the stars through that window, if you stand just here. I've been standing just here."],day:["Everyone WORE them! Did you see Cap'n's? Did you see Cap'n's FEET? ...Merry Christmas."]},
    Panama:{week:["Where I come from there is no snow. Here also there is none, and then one night, there is. I do not trust it."],day:["Merry Christmas, señorita. I gave the boy a hat. He has not taken it off. He can't."]},
    Bella:{week:["*sniffs the bottom of the tree for a very long time, and then looks at Lil*"],eve:["*lies down across your feet and sighs all the way out*"],day:["*wears the hat. Hates the hat. Looks you dead in the eye.*"]}}
};
/* ---------- when it is ---------- */
const EVE_DAY=9, XM_FROM=3, EVE_FROM=18*60, EVE_TO=22*60+30, CAROL_FROM=18*60, CAROL_TO=21*60, DUSK=17*60;
const xmas=()=>G.xmas||(G.xmas={}), xmYear=()=>festYear(G.day);
const xmasUp=()=>!!G&&season()==='winter'&&dayOfSeason()>=XM_FROM&&!openingOn()&&!endingOn(), xmEve=()=>xmasUp()&&dayOfSeason()===EVE_DAY, xmDay=()=>xmasUp()&&dayOfSeason()===DAYS_PER_SEASON;
const xmChurch=()=>xmEve()&&G.clock>=EVE_FROM&&G.clock<EVE_TO, xmCarols=()=>xmDay()&&G.clock>=CAROL_FROM&&G.clock<CAROL_TO;
/* who has a Santa hat on now (87-hats.js draws them). Kaitlyn's can stay on all winter, or be left off: a row in the Wardrobe (G.style.wear.santa) */
function hatOn(id){ if(!G||season()!=='winter'||openingOn()||endingOn()||!(G.story&&G.story.santahat)) return false; const x=xmEve()||xmDay();
  if(id==='kaitlyn'){ const w=G.style&&G.style.wear?G.style.wear.santa:undefined; return w===undefined||w===null?x:!!w; }
  return x&&id!=='Sister Colette'&&id!=='Panama'; }

/* ---------- the things ---------- */
Object.assign(GOODS,{
  oldornament:{name:"Old Ornament",value:0,kind:'quest',col:'#f0c040',noGift:true,flavor:"A painted sunflower, and a date."},
  bowworm:    {name:"Worm with a Bow",value:0,kind:'quest',col:'#d88a8a',noGift:true,flavor:"From Tiny One. Big fish come and look at him, all year. He's never been put on a hook. He'd be too polite to mention it."},
  hairbrush:  {name:"Kaitlyn's Hairbrush",value:0,kind:'quest',col:'#a8703a',noGift:true,flavor:"Missing since the fall. There's some grey fur in it now."},
  texleaf:    {name:"Tex's Leaf",value:0,kind:'quest',col:'#e8b840',noGift:true,flavor:"He's been keeping it in his shell. He seems to think you'll know where it goes."},
  goodstick:  {name:"The Good Stick",value:0,kind:'quest',col:'#8a6238',noGift:true,flavor:"You can tell just by holding it."},
  oldbottle:  {name:"Very Old Bottle",value:1500,kind:'drop',col:'#5a2030',flavor:"The label's all in curls. Somebody has kept it out of the sun with great care."},
  xmcocoa:    {name:"Christmas Cocoa",value:0,kind:'food',drink:true,col:'#7a4028',pic:'christmas cocoa',use:{hp:40},flavor:"With a candy cane in it. Whoever drinks it won't mind the cold all day."}
});
Object.assign(EQUIP,{
  ivyskin:  {name:"Ivy's Best Skin",slot:'acc',who:['kaitlyn'],desc:"Worn like a scarf. All in one piece. +8 Defense, and no Poison gets through it.",own:()=>!!G.gear.ivyskin,stats:{def:8},perks:{immune:['poison']}},
  couchbell:{name:"Couch Bell",slot:'acc',desc:"A cat toy, found under the couch, given with love. Troubles wear off in half the time.",own:()=>!!G.gear.couchbell,perks:{shake:0.5}}
});
if(LOVES.Phil&&!LOVES.Phil.includes('oldbottle')) LOVES.Phil.push('oldbottle');
const IMG_XMAS=new Image(); let xmAsked=false;
const xmImg=()=>{ if(!xmAsked){ xmAsked=true; fetchImg('assets/sprites/christmas.webp',IMG_XMAS); } return imgOk(IMG_XMAS)?IMG_XMAS:null; };
/* one of them, h tall, its bottom middle at x,y */
function xmPic(c,n,x,y,h,rot){ const im=xmImg(), r=XMAS_ART[n]; if(!im||!r) return; const w=h*r[2]/r[3]; c.save(); c.translate(x,y); if(rot) c.rotate(rot); c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high'; c.drawImage(im,r[0],r[1],r[2],r[3],-w/2,-h,w,h); c.restore(); }
/* where each hangs: shares of the tree's picture, its string's top */
const ORNAMENTS={bird:[.40,.255],star:[.62,.33],ball:[.33,.40],cone:[.74,.47],shell:[.19,.555],bell:[.50,.44],felt:[.85,.61],straw:[.38,.565],heart:[.61,.545],ginger:[.27,.665],horse:[.71,.665],wreath:[.49,.675]}, OLD_AT=[.515,.30];
const XM_LIGHTS=[[.45,.17],[.55,.20],[.36,.32],[.47,.34],[.60,.27],[.69,.40],[.27,.47],[.41,.48],[.56,.50],[.68,.57],[.80,.55],[.14,.63],[.30,.57],[.45,.63],[.58,.65],[.78,.68],[.91,.66],[.22,.72],[.38,.74],[.62,.74]], XM_COLS=['#ffd070','#ff8a6a','#9ad8ff','#a8f09a','#ffb0d8'];
const treeAt=(x,y,h,q)=>{ const r=XMAS_ART.tree, w=h*r[2]/r[3]; return [x+(q[0]-0.5)*w,y-h+q[1]*h]; };
function drawTree(c,x,y,h,orn,old){ xmPic(c,'tree',x,y,h); if(hlDrawing) return; const oh=h*0.088;
  for(const n of orn){ const q=ORNAMENTS[n]; if(!q) continue; const [ox,oy]=treeAt(x,y,h,q), sw=Math.sin(G.t/1400+q[0]*20)*0.035; const r=XMAS_ART['o_'+n]; const k=n==='horse'||n==='wreath'?1.12:1; c.save(); c.translate(ox,oy); c.rotate(sw); xmPic(c,'o_'+n,0,oh*k,oh*k); c.restore(); }
  if(old){ const [ox,oy]=treeAt(x,y,h,OLD_AT); c.save(); c.translate(ox,oy); c.rotate(Math.sin(G.t/1700)*0.03); xmPic(c,'o_old',0,oh*1.12,oh*1.12); c.restore(); } }
/* its little lights, each winking in its own time (over everything, so the evening's dark doesn't dull them) */
function treeLights(x,y,h,a,hid){ for(let i=0;i<XM_LIGHTS.length;i++){ const [lx,ly]=treeAt(x,y,h,XM_LIGHTS[i]); if(hid&&hid(lx,ly)) continue; const w=0.55+0.45*Math.sin(G.t/(620+i*37)+i*2.1), r=h*0.034; glowAt(lx,ly,r*(1+0.25*w),XM_COLS[i%5],a*(0.35+0.5*w)); glowAt(lx,ly,r*0.34,'#fffbe8',a*(0.5+0.4*w)); }
  glowAt(x,y-h*0.5,h*0.62,'#ffd890',a*0.16); }

/* ---------- at home ---------- */
/* (the tree stands in front of the wood pile, well off the wall, its bucket behind the stove's corner; Tiny One's nest, which was under it,
   is on the fire's left while it's up, so he doesn't cook and the fire shows; its leaves go behind the stovepipe, a prop: the user, Dec 24) */
const XM_TREE={x:372,y:257,h:116}, XM_BY={x:334,y:276}, XM_PILE=[[336,262,17],[350,262,19],[342,268,15],[331,271,14],[352,272,16],[341,277,14]], NEST_OWN={...TINY_NEST}, NEST_XMAS={x:277,y:252};
const xmNest=()=>Object.assign(TINY_NEST,xmasUp()?NEST_XMAS:NEST_OWN);
const xmFriends=()=>['ivy','tiny','tituba','tex','dracula','dizzy'].filter(id=>id==='dizzy'?!!(G.allies.dizzy||G.story.dizzy&&G.story.ended):id==='ivy'?ivyStage()==='joined':id==='tiny'?tinyStage()==='joined':id==='tituba'?tituStage()==='joined':id==='tex'?texStage()==='joined':!!G.allies.dracula);
const xmOpened=()=>{ const X=xmas(), O=X.open||(X.open={}); return O[xmYear()]||(O[xmYear()]=[]); };
const xmLeft=()=>xmDay()?xmFriends().filter(id=>!xmOpened().includes(id)):[];
const ornLeft=()=>Object.keys(ORNAMENTS).filter(n=>!(xmas().orn||[]).includes(n));
const ornToday=()=>xmasUp()&&!xmDay()&&xmas().hung!==G.day&&ornLeft().length>0, oldToday=()=>xmEve()&&!xmas().old;
const xmNear=()=>xmasUp()&&G.indoors&&G.area==='garden'&&Math.hypot(G.player.x-XM_BY.x,G.player.y-XM_BY.y)<34;
/* A by the tree has something to do: a present, an ornament, the fire */
const xmTreeUse=()=>!xmNear()?'':xmLeft().length?'gift':ornToday()?'orn':oldToday()?'old':xmDay()?'fire':'';
const kLine=q=>Array.isArray(q)?q[0]==='k'?{say:'kaitlyn',text:q[1],face:q[2]}:{say:q[0],text:q[1]}:q;
const xmLines=L=>L.map(kLine);
function xmTalk(name,L){ ask={idx:0,top:0,kind:'talk',who:{name},L}; padVec={x:0,y:0}; padId=null; btnHeld=false; G.scene='ask'; }
function xmHang(){ const L=ornLeft(), n=L.length, s=(G.day*7)%n, three=[0,1,2].slice(0,Math.min(3,n)).map(i=>L[(s+i*Math.max(1,Math.floor(n/3)))%n]);
  xmTalk(XMASW.tree.pick,[...new Set(three)].map(k=>({id:'orn',name:XMASW.names[k],run:()=>{ const X=xmas(); (X.orn||(X.orn=[])).push(k); X.hung=G.day; sfxAt('xmas_hang');
    playStory([{say:'kaitlyn',text:XMASW.ornaments[k],face:'kaitlyn-warm-smile'}].concat(oldToday()?xmOld():[])); }})).concat([{id:'no',name:"Not now"}])); }
const xmOld=()=>[{run:()=>{ xmas().old=G.day; }}].concat(xmLines(XMASW.tree.old));
function xmGive(s,id){ const P=G.player; if(s.gear) G.gear[s.gear]=true; if(s.good) G.goods[s.good[0]]=(G.goods[s.good[0]]||0)+s.good[1]; if(s.coins) G.coins+=s.coins; if(s.worm){ G.goods.bowworm=1; xmas().worm=G.day+DAYS_PER_SEASON*SEASONS.length; } }
function xmOpen(){ const id=xmLeft()[0], W=XMASW.gifts[id], X=xmas(), had=X.had||(X.had={}), L=had[id]?W.again:W.first; xmOpened().push(id); had[id]=1; L.filter(s=>!Array.isArray(s)).forEach(s=>xmGive(s,id)); sfxAt('xmas_unwrap');
  const n=xmLeft().length; playStory(xmLines(L).concat(n?[{say:'kaitlyn',text:XMASW.left(n)}]:[])); }
function xmFire(){ xmTalk(XMASW.fire.ask,[{id:'stay',name:XMASW.fire.stay,run:xmNap},{id:'no',name:XMASW.fire.no}]); }
function xmNap(){ playStory(xmLines(XMASW.fire.nap).concat([{run:()=>goToSleep(false)}])); }
function xmHouseA(){ const u=xmTreeUse(); if(!u) return false; ({gift:xmOpen,orn:xmHang,old:()=>playStory(xmOld()),fire:xmFire})[u](); return true; }
houseInteract=(was=>function(){ if(xmHouseA()) return; was(); })(houseInteract);
houseTarget=(was=>function(){ xmNest(); return xmTreeUse()?sizeT(xmLeft().length?'xmgifts':'xmtree',XM_TREE.x,XM_TREE.y,170,210):was(); })(houseTarget);
houseSolid=(was=>function(x,y){ xmNest(); return xmasUp()&&Math.hypot(x-XM_TREE.x,(y-XM_TREE.y+4)*1.5)<21||xmLeft().length>0&&Math.hypot(x-342,(y-268)*1.3)<15||was(x,y); })(houseSolid);
/* the stockings over the fire, one for everyone who's joined; Tex's is on the floor, where he can reach it */
const XM_SOCKS=[['kaitlyn','s0',281,0],['ivy','s1',296,-0.05],['tituba','s2',326,0.05],['dracula','s4',311,0.02],['dizzy','s5',341,-0.04]], SOCK_Y=146, SOCK_H=25;
function drawSocks(at,k){ const F=xmFriends(); for(const [id,s,x,r] of XM_SOCKS){ if(id!=='kaitlyn'&&!F.includes(id)) continue; const [sx,sy]=at(x,SOCK_Y); b.save(); b.translate(sx,sy); b.rotate(r+Math.sin(G.t/1900+x)*0.012); xmPic(b,s,0,SOCK_H*k,SOCK_H*k); b.restore(); }
  if(F.includes('tiny')){ const [sx,sy]=at(354,SOCK_Y); xmPic(b,'s3',sx,sy+13*k,13*k); } }
friendHouseEnts=(was=>function(k,cam){ xmNest(); const E=was(k,cam); if(!xmasUp()||!xmImg()) return E; const at=(x,y)=>[x*k,cam.top+(y-cam.y)*k], X=xmas(), [tx,ty]=at(XM_TREE.x,XM_TREE.y);
  E.push({y:150,f:()=>drawSocks(at,k)});
  if(xmFriends().includes('tex')){ const [sx,sy]=at(306,263); E.push({y:263,f:()=>{ if(!hlDrawing){ b.save(); b.translate(sx,sy); b.rotate(1.45); xmPic(b,'s1',0,0,20*k); b.restore(); } }}); }
  E.push({y:XM_TREE.y,o:'xmtree',f:()=>{ if(!hlDrawing){ b.fillStyle='rgba(30,14,4,.34)'; b.beginPath(); b.ellipse(tx,ty-1,24*k,6*k,0,0,TAU); b.fill(); } drawTree(b,tx,ty,XM_TREE.h*k,X.orn||[],X.old); }});
  xmLeft().forEach((id,i)=>{ const [gx,gy,h]=XM_PILE[i%6], [px_,py]=at(gx,gy); E.push({y:gy,o:'xmgifts',f:()=>{ if(!hlDrawing){ b.fillStyle='rgba(30,14,4,.3)'; b.beginPath(); b.ellipse(px_,py-1,h*0.55*k,h*0.17*k,0,0,TAU); b.fill(); } xmPic(b,XMASW.gifts[id].pic,px_,py,h*k); }}); });
  return E; })(friendHouseEnts);
drawFiresOver=(was=>function(at,k,pk,top,h){ was(at,k,pk,top,h); if(!xmasUp()||!xmImg()) return; const [x,y]=at(XM_TREE.x,XM_TREE.y); b.save(); treeLights(x,y,XM_TREE.h*k,0.5+0.45*(1-daylight()),(lx,ly)=>{ const hx=XM_TREE.x+(lx-x)/k, hy=XM_TREE.y+(ly-y)/k; return hx>395&&hx<415&&hy>196; });      /* (not the ones behind the stovepipe) */ b.restore(); })(drawFiresOver);
/* Christmas Day: everyone's home, whoever's in her party too */
/* (spread about the room, the user, Dec 24: Dracula by the hutch and the potted plants with a glass of his own, Tex by the kitchen, Ivy on the rug's edge at the foot of the bed) */
const DRAC_XMAS={x:172,y:472}, TEX_XMAS={x:309,y:342}, IVY_XMAS={x:205,y:312};
FRIENDS.push('dracula');
friendHere=(was=>function(id){ const h=was(id); if(h||!xmDay()||!G.indoors||G.area!=='garden') return h; if(id==='dracula') return G.allies&&G.allies.dracula?{id,...DRAC_XMAS,where:'house',anim:'glass'}:null; const s=id==='tituba'?tituStage():texStage(); if(s!=='joined') return h;
  return id==='tituba'?{id,...TITU_BED,where:'house',mood:'sleep',anim:'curl'}:{id,...TEX_HEARTH,where:'house',mood:'happy'}; })(friendHere);
friendHere=(was=>function(id){ const h=was(id); return h&&id==='tex'&&xmDay()&&h.where==='house'?Object.assign(h,TEX_XMAS):h; })(friendHere);
/* what they do when she comes over, whoever's in her party today too (usually it says to add them) */
talkFriend=(was=>function(fr){ const t=xmDay()&&!isHurt(fr.id)&&XMASW.home[fr.id]; if(t) playStory([{say:fr.id,text:t}]); else was(fr); })(talkFriend);
tinyInteract=(was=>function(){ if(xmDay()&&tinyStage()==='joined'&&!isHurt('tiny')) playStory([{say:'tiny',text:XMASW.home.tiny}]); else was(); })(tinyInteract);
ivyHere=(was=>function(){ return was()||(xmDay()&&ivyStage()==='joined'?{...IVY_XMAS,inside:true,mood:'happy'}:null); })(ivyHere);
ivyHere=(was=>function(){ const v=was(); return v&&v.inside&&xmDay()&&ivyStage()==='joined'?Object.assign(v,IVY_XMAS):v; })(ivyHere);
/* Dracula with a glass: his sip from a fight, without his sword or the arm that held it (tools/build_glass.py, GLASS_ART). He stands with
   the glass, and drinks from it every SIP_MS */
let GLASS_IMG=null; const glassImg=()=>{ if(!GLASS_IMG) GLASS_IMG=fetchImg('assets/sprites/dracula_glass.webp'); return imgOk(GLASS_IMG)?GLASS_IMG:null; };
const SIP_MS=9000, SIP_F=[[4,0],[5,170],[6,170],[7,190],[8,190],[9,240],[10,420],[11,420],[12,260],[13,220],[14,240]], SIP_LEN=SIP_F.reduce((a,q)=>a+q[1],0);      /* ([frame, ms]) */
function sipFrame(){ let t=G.t%SIP_MS-(SIP_MS-SIP_LEN); if(t<0) return 4; for(const [f,ms] of SIP_F){ if(t<ms) return f; t-=ms; } return 4; }
/* (his Santa hat there: as it sits in the fight's own frames, which these are cut from) */
if(typeof HATS!=='undefined'&&HATS.sets.dposes){ const H=HATS.sets.dposes, L=[]; for(const i in GLASS_ART){ const q=DRACULA_ART.focus.f[i]; for(let j=0;j<H.f.length;j+=5) if(H.f[j]===q[0]&&H.f[j+1]===q[1]){ L.push(GLASS_ART[i][0],GLASS_ART[i][1],...H.f.slice(j+2,j+5)); break; } } HATS.sets.dglass={...H,img:'dracula_glass.webp',f:L}; }
drawFriendMap=(was=>function(c,id,x,y,s,anim,mood,flip){ const im=id==='dracula'&&anim==='glass'&&glassImg(); if(!im) return was.apply(this,arguments);
  const [rx,ry,rw,rh,ax,ay]=GLASS_ART[sipFrame()], K=s/FRIEND_MAP, k=K/SC*0.755;
  if(!hlDrawing){ c.save(); c.globalAlpha=.28; c.fillStyle='#1a2810'; c.beginPath(); c.ellipse(x+1*K,y-1*K,24*K,4.5*K,0,0,7); c.fill(); c.restore(); }
  c.save(); c.translate(x,y); c.scale(k,k); c.imageSmoothingEnabled=true; c.drawImage(im,rx,ry,rw,rh,-ax,-ay,rw,rh); c.restore(); if(mood) drawMood(c,x,y-rh*k-6,mood); })(drawFriendMap);
/* with everyone about the room, A is for whoever's nearest, not the first on the list, and never in the way of the stove, the armoire or the music stand */
function xmNearest(){ if(!xmDay()||!G.indoors||G.area!=='garden') return null; const P=G.player, L=friendsHere('house').map(f=>['fr',f.x,f.y,f]), v=ivyHere(), d=dizzyHere(); if(v&&v.inside) L.push(['ivy',v.x,v.y]); if(tinyStage()==='joined') L.push(['nest',TINY_NEST.x,TINY_NEST.y]); if(d) L.push(['dizzy',d.x,d.y]);
  if(nearKitchen()) L.push(['stove',KITCHEN.x,KITCHEN.y]); if(nearWardrobe()) L.push(['armoire',WARDROBE.x,WARDROBE.y]); if(nearStand()) L.push(['stand',HOUSE_STAND.x,HOUSE_STAND.y]);
  return L.reduce((m,q)=>{ const e=Math.hypot(P.x-q[1],(P.y-q[2]-6)*1.2); return !m||e<m[4]?[q[0],q[1],q[2],q[3],e]:m; },null); }
nearIvy=(was=>function(f){ const n=xmNearest(); return was(f)&&(!n||n[0]==='ivy'); })(nearIvy);
nearTinyNest=(was=>function(f){ const n=xmNearest(); return was(f)&&(!n||n[0]==='nest'); })(nearTinyNest);
nearFriend=(was=>function(f=1){ const n=xmNearest(); return !n?was(f):n[0]==='fr'&&n[4]<52*f?n[3]:undefined; })(nearFriend);
dizzyHere=(was=>function(){ return was()||(xmDay()&&G.indoors&&G.area==='garden'&&xmFriends().includes('dizzy')?{...DIZ_RUG,face:false,pose:'lie',t:0}:null); })(dizzyHere);

/* ---------- in the village ---------- */
const XM_TOWN={x:372,y:301,h:150};      /* (just above the fountain, clear of the Chumgrinder's front, the morning run and everyone's walks: the user, Dec 24) */
const XM_SHADE={pool:0.75,len:2.2};      /* (its shadow, drawn at half size and laid down at twice, as it's taller than the canvas shadows are cut in) */
const townTreeNear=()=>xmasUp()&&G.area==='town'&&!G.indoors&&Math.hypot(G.player.x-XM_TOWN.x,(G.player.y+9-XM_TOWN.y)*1.2)<42;
const xmSS=()=>{ const X=xmas(), S=X.ss||(X.ss={}); return S[xmYear()]; };
const xmTownUse=()=>{ if(!townTreeNear()) return ''; const s=xmSS(); if(!s) return ''; return xmDay()?(s.done?'':'open'):s.gift?'peek':'leave'; };
let xmGiving=false;
function xmTownA(){ const u=xmTownUse(), s=xmSS(); if(!u) return false;
  if(u==='peek'){ playStory([{say:'kaitlyn',text:XMASW.ss.already}]); return true; }
  if(u==='leave'){ xmTalk(XMASW.ss.leave(s.who),[{id:'ss',name:"Pick a gift",run:()=>{ xmGiving=true; openTownShop('gift',personNamed(s.who)); }},{id:'no',name:"Not now"}]); return true; }
  s.done=G.day; const L=[], W=XMASW.ss, who=personNamed(s.who);
  if(s.gift){ L.push({popup:s.giftName,item:s.item},...W.open[s.worth].map(text=>({say:'npc',who,text,face:(GIFT_MOOD[s.who]||{})[s.worth]})),{run:()=>befriend(s.who,{love:10,like:7,fine:5,hate:1}[s.worth],'gift')}); }
  else L.push({say:'kaitlyn',text:W.late(s.who),face:'kaitlyn-bashful'});
  const f=W.from[s.back]; if(f) L.push({say:'kaitlyn',text:W.mine,face:'kaitlyn-amazed'},{popup:(f[1]>1?f[1]+" x ":"")+GOODS[f[0]].name,item:{good:f[0]}},{say:'kaitlyn',text:"("+f[2]+")"},{run:()=>{ G.goods[f[0]]=(G.goods[f[0]]||0)+f[1]; }});
  sfxAt('xmas_unwrap'); playStory(L); return true; }
giveGift=(was=>function(name,x){ if(!xmGiving) return was(name,x); xmGiving=false; const s=xmSS(), k=giftKey(x), bag=x.crop?G.crops:G.goods; if(!s||!(bag[k]>0)) return false;
  bag[k]--; if(bag[k]<=0) delete bag[k]; s.gift=k; s.giftName=giftName(x); s.item=x.good?{good:x.good}:null; s.worth=giftWorth(name,x); sfxAt('gift_ok'); say(XMASW.ss.left(name)); autoSave(); return true; })(giveGift);
openTownShop=(was=>function(kind,who){ if(kind!=='gift'||!xmGiving||!xmSS()||xmSS().who!==who.name) xmGiving=false; return was(kind,who); })(openTownShop);
giftRows=(was=>function(name){ if(!xmGiving) return was(name); const D=G.daily.gifts, had=D&&D[name]; if(had) delete D[name]; const L=was(name); if(had) D[name]=had; return L; })(giftRows);      /* (one given by hand today doesn't matter: this one's secret) */
/* the notice board: a name out of the hat, the first time she reads it that week */
openBoard=(was=>function(){ if(!xmasUp()||xmDay()||xmSS()) return was(); const met=FOLK.filter(knownFolk); if(met.length<2) return was();
  let s=G.day*9301+(G.wxSeed||1)%997; const r=()=>{ s=(s*16807+11)%2147483647; return s; }, who=met[r()%met.length], rest=met.filter(n=>n!==who&&XMASW.ss.from[n]), back=rest[r()%rest.length]; xmas().ss[xmYear()]={who,back};
  playStory(xmLines(XMASW.ss.hat).concat([{say:'kaitlyn',text:XMASW.ss.drew(who),face:'kaitlyn-grin'},{say:'kaitlyn',text:XMASW.ss.todo(who)},{run:()=>was()}])); })(openBoard);
placeInteract=(was=>function(){ if(!nearPlaceExit()&&xmTownA()) return; was(); })(placeInteract);
placeTarget=(was=>function(){ return !nearPlaceExit()&&xmTownUse()?sizeT('xmtown',XM_TOWN.x,XM_TOWN.y,170,230):was(); })(placeTarget);
placeSolid=(was=>function(x,y,alone){ return G.area==='town'&&xmasUp()&&Math.hypot(x-XM_TOWN.x,(y-XM_TOWN.y+4)*2)<21||was(x,y,alone); })(placeSolid);
friendPlaceEnts=(was=>function(cam){ const E=was(cam);
  if(G.area==='town'&&xmasUp()&&xmImg()){ const x=XM_TOWN.x-cam.x, y=XM_TOWN.y-cam.y, s=xmSS();
    E.push({y:XM_TOWN.y,o:'xmtown',sh:c=>{ c.save(); c.translate(x,y-3); c.scale(2,2); groundShadow(c,cc=>xmPic(cc,'tree',0,0,XM_TOWN.h/2),0,0,17,0,'xmtown',XM_SHADE); c.restore(); },f:()=>{ drawTree(b,x,y,XM_TOWN.h,Object.keys(ORNAMENTS),false); if(!hlDrawing) treeLights(x,y,XM_TOWN.h,0.35+0.55*(1-daylight())); }});
    if(!xmDay()||!s||!s.done) [[-27,3,14,'g0'],[25,3,15,'g3'],[-15,6,11,'g2'],[13,6,12,'g4']].forEach(([dx,dy,h,n])=>E.push({y:XM_TOWN.y+dy,f:()=>{ if(!hlDrawing) xmPic(b,n,x+dx,y+dy,h); }})); }
  return E; })(friendPlaceEnts);
/* the candlelight goes over everything, the near wall too */
drawFestDecor=(was=>function(cam){ was(cam); if(G.area==='church'&&xmChurch()) candleLight(cam); })(drawFestDecor);
lightsHere=(was=>function(area){ const L=was(area); if(area==='town'&&festBunting()) L.push(...buntLights()); if(area==='town'&&xmasUp()) L.push({x:XM_TOWN.x,y:XM_TOWN.y,r:120,col:'#ffd890',a:1,gy:-20,core:0.2},{x:XM_TOWN.x,y:XM_TOWN.y-55,r:85,col:'#ffd890',a:0.95,core:0.2},{x:XM_TOWN.x,y:XM_TOWN.y-105,r:60,col:'#ffd890',a:0.9,core:0.2});
  if(area==='town'&&xmCarols()) carolSpots.forEach(([n,x,y],i)=>{ if(n!=='Bella') L.push({x:x+(368-x)*0.12,y,r:24,col:'#ffb860',a:0.9,gy:-22,core:0.35}); }); return L; })(lightsHere);
goTo=(was=>function(to){ xmGiving=false; if(to==='town'&&season()==='winter') xmImg(); return was.apply(this,arguments); })(goTo);

/* ---------- Christmas Eve at the church, and the carols round the fountain ----------
   everyone's there: their usual day is let go for those hours (folkHere). [who, x, y, which way they face] */
/* (the user, Dec 24: couples together, Phil with Lil, Scooter with Ruby; Gerald and Chason a pew each, their ladies being up front, Ginger by
   the organ's bench and Sister Colette by the altar; Doc with Cap'n, his friend. In the pews their feet are behind the pew's back, so they show above it) */
const eveSpots=[['Ginger',222,258,3],['Sister Colette',374,258,5],['Gerald',146,287,0],['Chason',446,287,0],['Scooter',178,320,0],['Ruby',206,320,0],['Lil',390,320,0],['Phil',418,320,0],['Bella',350,322,0],["Cap'n",404,354,0],['Doc',434,354,0]];
const carolSpots=[['Doc',272,414,2],["Cap'n",280,436,1],['Gerald',298,452,1],['Ginger',320,461,1],['Scooter',344,465,0],['Ruby',368,465,0],['Sister Colette',392,461,7],['Chason',416,452,7],['Phil',436,436,7],['Lil',446,414,6],['Bella',462,428,6]];
const xmSpots=key=>key==='church'&&xmChurch()?eveSpots:key==='town'&&xmCarols()?carolSpots:null;
folkHere=(was=>function(key){ const S=xmSpots(key); if(!S&&!(xmChurch()||xmCarols())) return was(key); const names=new Set((xmChurch()?eveSpots:carolSpots).map(q=>q[0]));
  if(!S) return was(key).filter(o=>!names.has(o.name));
  return was(key).filter(o=>!names.has(o.name)).concat(S.map(([n,x,y,dir])=>{ const o=n==='Bella'?BELLA:FOLK_BY_NAME[n]&&FOLK_BY_NAME[n].obj; if(!o) return null; if(n==='Bella') return Object.assign(o,{x,y,dir,moving:false,waiting:null,pose:null});
    Object.assign(o,{x,y,dir,moving:false,shop:undefined,reach:undefined,run:false,busk:false,sleepy:n==='Doc'&&key==='church',fade:1,act:null,seated:false,seg:null,umbrella:false}); if(talkingTo(n)) o.dir=dirFromVec(G.player.x-x,G.player.y+9-y); return o; }).filter(Boolean)); })(folkHere);
lifeTick=(was=>function(dt){ if(xmSpots(G.area)) return; was(dt); })(lifeTick);
const EVE_FLAMES=[[244,146],[270,150],[330,150],[356,146],[247,104],[353,104],[180,148],[190,146],[200,148],[407,148],[418,146],[428,148]];
function flame(x,y,i,r){ const w=0.8+0.2*Math.sin(G.t/170+i*2.3)*Math.sin(G.t/97+i); glowAt(x,y,r*(0.95+0.1*w),'#ffb860',0.5*w); glowAt(x,y,r*0.22,'#fff0c0',0.8*w); }
const EVE_DARK='#7c6b92';
function candleLight(cam){ b.save(); b.globalCompositeOperation='multiply'; b.fillStyle=EVE_DARK; b.fillRect(-20,-20,DRAW_W/ZV+600,VIEW_H/ZV+600); b.restore();
  EVE_FLAMES.forEach(([x,y],i)=>flame(x-cam.x,y-cam.y,i,i<4?46:34)); glowAt(300-cam.x,200-cam.y,170,'#ffb060',0.3); glowAt(300-cam.x,300-cam.y,260,'#ff9a50',0.10); }
/* the church by candlelight, behind the song */
let EVE_BACK=null;
function eveBack(){ const im=placeImg('church'); if(EVE_BACK||!imgOk(im)) return EVE_BACK||im; const cv=document.createElement('canvas'), w=cv.width=im.naturalWidth, h=cv.height=im.naturalHeight, c=cv.getContext('2d'), k=w/placeW(PLACES.church);
  c.drawImage(im,0,0); c.globalCompositeOperation='multiply'; c.fillStyle=EVE_DARK; c.fillRect(0,0,w,h); c.globalCompositeOperation='lighter';
  EVE_FLAMES.concat([[300,190]]).forEach(([x,y],i)=>{ const r=(i===EVE_FLAMES.length?170:i<4?60:40)*k, g=c.createRadialGradient(x*k,y*k,0,x*k,y*k,r); g.addColorStop(0,'rgba(255,190,110,.55)'); g.addColorStop(0.3,'rgba(255,160,80,.22)'); g.addColorStop(1,'rgba(255,140,60,0)'); c.fillStyle=g; c.fillRect(0,0,w,h); });
  cv.complete=true; cv.naturalWidth=w; cv.naturalHeight=h; return EVE_BACK=cv; }
/* the square in the snow, behind the carols */
let CAROL_BACK=null;
function carolBack(){ const im=placeImg('town'); if(CAROL_BACK||!imgOk(im)) return CAROL_BACK||im; const k=im.naturalWidth/placeW(PLACES.town), cv=document.createElement('canvas'), w=cv.width=1280, h=cv.height=960, c=cv.getContext('2d');
  c.imageSmoothingQuality='high'; c.drawImage(im,(368-250)*k,(395-187.5)*k,500*k,375*k,0,0,w,h); xmPic(c,'tree',(XM_TOWN.x-118)*2.56,(XM_TOWN.y-207.5)*2.56,XM_TOWN.h*2.56); c.globalCompositeOperation='multiply'; c.fillStyle='#7480b8'; c.fillRect(0,0,w,h); c.globalCompositeOperation='source-over';
  for(let i=0;i<150;i++){ const r=2+(i*7%5); c.fillStyle='rgba(255,255,255,'+(0.45+(i%4)*0.12)+')'; c.beginPath(); c.arc((i*397)%w,(i*631+i*i*3)%h,r,0,TAU); c.fill(); }
  cv.complete=true; cv.naturalWidth=w; cv.naturalHeight=h; return CAROL_BACK=cv; }
function carolGo(s,opt){ let SB=null, t0=0; return [{run:()=>{ SB=loadSong(s.key); t0=G.t; }},{until:()=>!SB||SB.ready||SB.failed||G.t-t0>STEM_WAIT},{run:()=>startRhythm(null,{practice:true,free:true,notes:0,name:s.name,mp:0,song:s.key,...opt})}]; }
function eveAsk(who){ placeImg('church'); const W=XMASW.eve, npc=text=>({say:'npc',who,text}); loadSong(W.songs[0].key);
  askFolk(who,{title:W.title,sub:W.sub,none:W.notYet,answers:W.songs.filter(s=>SONG_DATA[s.key]).map(s=>({name:s.name,say:carolGo(s,{bg:eveBack,stop:()=>{ G.scene='world'; setMusic(areaMusic()); playStory([npc(W.stopped)]); },
    cb:(acc,combo)=>{ G.scene='world'; recordSong(s.key,acc,combo); const n=Math.round((200+500*acc*acc)/10)*10, X=xmas(), title=titleNews().trim(); (X.eve||(X.eve={}))[xmYear()]=acc; festState()[FESTIVALS.winter.id+xmYear()]={place:1,entry:s.name};
      playStory([{say:'kaitlyn',text:"("+W.after+")"}].concat(W.thanks.find(t=>acc>=t[0])[1].map(npc),[npc(W.pay(n)),{run:()=>{ G.coins+=n; sfxAt('buy'); eveSpots.forEach(([p])=>{ if(p!=='Bella'&&knownFolk(p)) befriend(p,2,'church'); }); passTime(40); }},{popup:"+"+n+"c"+(title?"  ·  "+title:"")}])); }})}))}); }
function carolAsk(who){ const W=XMASW.carol; loadSong(W.songs[0].key);
  askFolk(who,{title:W.title,sub:W.sub,none:"We'll be here a while.",answers:W.songs.filter(s=>SONG_DATA[s.key]).map(s=>({name:s.name,say:carolGo(s,{noScore:true,bg:carolBack,stop:()=>{ G.scene='world'; setMusic(areaMusic()); },
    cb:()=>{ G.scene='world'; const X=xmas(), first=X.carol!==xmYear(); X.carol=xmYear(); if(first) carolSpots.forEach(([p])=>{ if(p!=='Bella'&&knownFolk(p)) befriend(p,1,'church'); }); passTime(15); playStory(W.after.map(([n,text])=>({say:'npc',who:personNamed(n),text}))); }})}))}); }
folkOptions=(was=>function(who){ const L=was(who); if(who.name==='Ginger'&&G.area==='church'&&xmChurch()&&!(xmas().eve&&xmas().eve[xmYear()]!==undefined)) L.splice(1,0,{id:'church',name:XMASW.eve.name,mark:true,run:()=>eveAsk(who)});
  if(who.name==='Scooter'&&G.area==='town'&&xmCarols()) L.splice(1,0,{id:'church',name:XMASW.carol.name,mark:xmas().carol!==xmYear(),run:()=>carolAsk(who)}); return L; })(folkOptions);

/* ---------- what they say ---------- */
for(const n in XMASW.folk){ const T=FOLK_TALK[n], W=XMASW.folk[n]; if(!T) continue;
  (W.week||[]).forEach(t=>T.lines.push({t,if:()=>xmasUp()&&!xmEve()&&!xmDay(),w:5}));
  if(W.eve) T.lines.unshift({t:W.eve[0],if:()=>xmChurch(),now:true}); (W.eve||[]).slice(1).forEach(t=>T.lines.push({t,if:()=>xmChurch(),w:9}));
  if(W.day) T.lines.unshift({t:W.day[0],if:xmDay,now:true}); (W.day||[]).slice(1).forEach(t=>T.lines.push({t,if:xmDay,w:9})); }
if(FOLK_TALK.Ginger) FOLK_TALK.Ginger.lines.push({t:XMASW.eve.done,if:()=>xmChurch()&&!!(xmas().eve&&xmas().eve[xmYear()]!==undefined),w:20});
/* Chason's cocoa on the Day: two mugs, once */
talkPerson=(was=>function(who,chat){ const r=was(who,chat); if(who.name==='Chason'&&xmDay()&&story&&xmas().cocoa!==G.day){ xmas().cocoa=G.day; G.goods.xmcocoa=(G.goods.xmcocoa||0)+2; const S=story.steps, i=S.findIndex(s=>s.run), p={popup:"2 x "+XMASW.cocoa,item:{good:'xmcocoa'}}; if(i<0) S.push(p); else S.splice(i,0,p); } return r; })(talkPerson);
useGood=(was=>function(k){ const n=G.goods[k]||0, r=was.apply(this,arguments); if(k==='xmcocoa'&&(G.goods[k]||0)<n) xmas().warm=G.day; return r; })(useGood);
coldTick=(was=>function(dt){ if(xmas().warm===G.day) return; was(dt); })(coldTick);

/* ---------- Tex's leaf ---------- */
const LEAF_AT={x:372,y:252}, leafUp=()=>{ const L=G.xmas&&G.xmas.leaf; return !!L&&(G.day>L.day||G.clock>=Math.max(DUSK+15,L.clock+60)); };
const leafNear=()=>G.area==='garden'&&!G.indoors&&hwPlanted()&&!openingOn()&&!endingOn()&&!G.suit&&!G.cast&&Math.hypot(G.player.x-LEAF_AT.x,G.player.y+9-LEAF_AT.y)<34;
const leafUse=()=>!leafNear()?'':G.xmas&&G.xmas.leaf?(leafUp()?'look':''):G.goods.texleaf>0?'plant':'';
function leafA(){ const u=leafUse(), X=xmas(); if(u==='plant'){ delete G.goods.texleaf; X.leaf={day:G.day,clock:G.clock}; const P=G.player; P.dir=dirFromVec(LEAF_AT.x-P.x,LEAF_AT.y-P.y-9); sfxAt('plant'); playStory(xmLines(XMASW.leaf.plant)); return true; }
  if(u==='look'){ const first=!X.leaf.seen; X.leaf.seen=1; if(first) playStory(xmLines(XMASW.leaf.up)); else if(season()==='winter'&&wxKey()==='snow') playStory([{say:'kaitlyn',text:XMASW.leaf.snow}]); else return false; return true; }
  return false; }
heartwoodEnts=(was=>function(cam){ const E=was(cam); if(G.area!=='garden'||openingOn()||!leafUp()) return E; const x=LEAF_AT.x-cam.x, y=LEAF_AT.y-cam.y;
  E.push({y:LEAF_AT.y,o:'xmleaf',sh:c=>groundShadow(c,cc=>drawPlant(cc,0,0,'sunflower',3),x,y,9,0,'xmleaf'),f:()=>drawPlant(b,x,y,'sunflower',3)}); return E; })(heartwoodEnts);
{ const a0=actTarget, i0=interact;
  actTarget=function(){ const t=a0(); if(t||G.scene!=='world') return t; const u=leafUse(); return u==='plant'?{oval:[LEAF_AT.x,LEAF_AT.y,14,7]}:u==='look'&&(!G.xmas.leaf.seen||season()==='winter')?sizeT('xmleaf',LEAF_AT.x,LEAF_AT.y,50,70):t; };
  interact=function(){ if(!a0()&&leafUse()&&leafA()) return; i0(); }; }

/* ---------- the days themselves ---------- */
spawnPest=(was=>function(){ if(xmDay()) return; was(); })(spawnPest);
spawnMtnPest=(was=>function(){ if(xmDay()) return; was(); })(spawnMtnPest);
wxOf=(was=>function(day){ const w=was(day); return w!=='sunny'||WX_FORCE||day!==G.day||!xmDay()||G.clock<DUSK?w:'snow'; })(wxOf);
morningTalk=(was=>function(o){ if(!xmasUp()) return was(o); const back=o.back&&o.back.length?was(o).filter(s=>o.back.some(n=>String(s.text).includes(n))).slice(0,1):[];
  if(xmDay()) return xmLines(XMASW.day).concat(back);
  if(xmEve()){ const first=!G.story.santahat; G.story.santahat=1; return xmLines(first?XMASW.hats:XMASW.eveAgain).concat([{say:'kaitlyn',text:XMASW.eveNote,face:'kaitlyn-warm-smile'}],back); }
  const L=was(o); if(dayOfSeason()===XM_FROM){ const X=xmas(), W=X.seen?XMASW.tree.again:XMASW.tree.first; X.seen=1; return L.slice(0,1).concat(xmLines(W),back); } return L; })(morningTalk);
MAIL.xmtree=XMASW.letter;
MAIL_CHECKS.push(()=>{ if(xmasUp()&&knownFolk('Gerald')) mailSend('xmtree'); });
{ const b0=boardMorning; boardMorning=function(){ b0.apply(this,arguments); if(xmEve()||xmDay()) G.story.santahat=1; if(xmDay()) Object.values(ROAM_KEY).concat('mtnPests').forEach(k=>{ if(Array.isArray(G[k])) G[k]=[]; }); }; }
areaMusic=(was=>function(){ if(xmasUp()&&!NIGHT1.on&&(G.area==='garden'&&G.indoors||(xmEve()||xmDay())&&['town','square','church'].includes(G.area))) return 'christmas'; return was(); })(areaMusic);
if(!ASSET_MUS.christmas) ASSET_MUS.christmas='assets/audio/music_christmas.m4a';
calComing=(was=>function(){ const L=was(); if(season()!=='winter'||openingOn()||endingOn()) return L; const e=EVE_DAY-dayOfSeason(), d=DAYS_PER_SEASON-dayOfSeason(); if(d>0) L.unshift([XMASW.coming.day(d===0?"today":inDays(d)),'#f4f6ff']); if(e>=0) L.unshift([XMASW.coming.eve(e===0?"tonight":inDays(e)),'#f4f6ff']); return L; })(calComing);
CAL_DAY.unshift(day=>{ if(seasonOf(day)!=='winter') return []; const n=(day-1)%DAYS_PER_SEASON+1, W=XMASW.onDay; return n===DAYS_PER_SEASON?[[W.day,'#ffe08a']]:n===EVE_DAY?[[W.eve,'#ffe08a']]:n>=XM_FROM?[[W.week,'#f4f6ff']]:[]; });
{ const s=saveObj; saveObj=function(){ const o=s(); if(G.xmas) o.xm=G.xmas; return o; }; }
{ const a=applySave; applySave=function(o){ const r=a.apply(this,arguments); G.xmas=o&&o.xm||{}; return r; }; }
[SM('xmas_hang',"Garden","An ornament hung","Hanging an ornament on the tree at home.",[['get_key_item',0.45]]),
 SM('xmas_unwrap',"Garden","A present unwrapped","Opening a present under a tree.",[['files',0.8]])
].forEach(M=>{ SFX_MOMENTS.push(M); SFX_BY_ID[M.id]=M; });
/* to try it: xmasTest('week'|'eve'|'church'|'day'|'carols') */
function xmasTest(step='week'){ if(!(PARTY_TEST||ALL_TEST)) return "Open the game with ?alltest first."; const d={week:3,eve:9,church:9,day:10,carols:10}[step]||3, y=30+d; G.day=y; G.xmas=G.xmas||{}; G.story.santahat=1; delete G.goods.texleaf; story=null; ask=null; G.scene='world'; G.pests=[]; G.party=G.party||['kaitlyn'];
  G.clock={church:18*60+20,carols:18*60+20,eve:9*60,day:8*60}[step]||8*60; if(d>=9) G.xmas.orn=G.xmas.orn&&G.xmas.orn.length?G.xmas.orn:['bird','star','ball','shell','heart','ginger']; G.daily={}; boardMorning();
  if(step==='church'){ G.indoors=false; G.area='church'; placeImg('church'); place(300,440,0); } else if(step==='carols'){ G.indoors=false; G.area='town'; placeImg('town'); place(350,530,0); } else { G.area='garden'; G.indoors=true; houseImg(); place(HOUSE.wake.x,HOUSE.wake.y,1); }
  setMusic(areaMusic()); return SEASON_NAME[season()]+" "+dayOfSeason(); }
/* ?alltest&xmas=eve (or week, church, day, carols): any game started goes there; works on a phone */
const XMAS_URL=(/[?&]xmas(?:=(\w+))?/.exec(location.search)||[]), XMAS_STEP=XMAS_URL.length?XMAS_URL[1]||'week':'';
startGame=(was=>function(){ const r=was.apply(this,arguments); if(XMAS_STEP&&(PARTY_TEST||ALL_TEST)&&!openingOn()) xmasTest(XMAS_STEP); return r; })(startGame);
