/* ---------- Scooter's tip jar, and birthdays (Jan 1, 2027, the user's yes) ----------
   THE JAR stands by him wherever he plays (by the fountain, at the Tipsy Toad, now and then at the park). "Tip jar" is among the things to do when she
   talks to him while he's playing: TIP_COST coins, asked first, once a day, for TIP_PTS of his friendship. Words: TIPW.
   BIRTHDAYS: a day of the year each (BDAY: [season, day of it], clear of the festivals and of Christmas), on the calendar only for those she's met: a
   cupcake on the day and a line about it. That day they say so the first time she talks to them, and any gift but one they can't stand counts double, with
   thanks of their own on the card (BDAYW). Somebody may mention it the day before (BDAYW[n].eve: who says it, and what). Missed, nothing happens.
   Pictures: python tools/build_small.py */
const TIP_COST=100, TIP_PTS=3, TIPJ={town:[15,7],bar:[-17,6],bayside:[15,7]}, TIP_H=12;          /* (TIPJ: where the jar is from his feet; TIP_H: its height against hers of about 69) */
const TIPW={opt:"Tip jar",title:"Put 100 coins in the jar?",sub:"A mason jar by his boot. The label says THANK YOU, and, smaller, PLEASE.",yes:"Put in 100 coins",no:"Not today",
  thanks:["*nods at the jar and never drops a note* \"Much obliged, darlin'. That's a whole set of strings.\"","\"Well, now I've gotta play this one GOOD.\" *he does*","*winks* \"Careful, darlin'. I might get used to eatin'.\"","\"Bless you. The jar thanks you too. We're real close, me and that jar.\""],
  poor:"\"Hang on to what you've got, darlin'. Listenin's free.\"",none:"\"Jar don't mind. It's heard no before.\""};
const TIP_IM={}; const tipImg=k=>TIP_IM[k]||(TIP_IM[k]=fetchImg('assets/sprites/'+k+'.webp')), tipIn=im=>im.complete&&im.naturalWidth;
const scooterSeat=()=>{ const s=folkSeg(FOLK_BY_NAME.Scooter); return s&&s.busk&&s.place===G.area&&!G.indoors&&!openingOn()&&!endingOn()?s:null; };
const tipped=()=>G.daily.tip===G.day, tipCan=()=>!!scooterSeat()&&!tipped();
function tipAsk(who){ askFolk(who,{title:TIPW.title,sub:TIPW.sub,answers:[{name:TIPW.yes,say:G.coins<TIP_COST?[TIPW.poor]:[{run:tipIn2},TIPW.thanks[G.day%TIPW.thanks.length],{run:()=>befriend('Scooter',TIP_PTS)}]},{name:TIPW.no,say:TIPW.none}],none:TIPW.none}); }
function tipIn2(){ if(tipped()||G.coins<TIP_COST) return; G.coins-=TIP_COST; G.daily.tip=G.day; coinChime(); autoSave(); }
folkOptions=(was=>function(who){ const L=was(who); if(who.name==='Scooter'&&tipCan()){ const i=L.findIndex(q=>q.id==='song'); L.splice(i<0?1:i+1,0,{id:'tip',name:TIPW.opt,run:()=>tipAsk(who)}); } return L; })(folkOptions);
cartEnts=(was=>function(cam){ const L=was(cam), s=scooterSeat(), o=FOLK_BY_NAME.Scooter.obj, im=tipImg('tip_jar'); if(!s||!Number.isFinite(o.x)||o.moving||!placePeople(curPlace()).includes(o)) return L;
  const D=TIPJ[G.area]||[15,7], k=placeKait(o.y)/WORLD_ZOOM, h=TIP_H*k, x=o.x+D[0]*k-cam.x, y=o.y+D[1]*k-cam.y; if(!tipIn(im)) return L; const w=h*im.naturalWidth/im.naturalHeight;
  L.push({y:o.y+D[1]*k,o:'tipjar',sh:c=>{ c.save(); c.globalAlpha*=0.5; c.fillStyle='#141428'; c.beginPath(); c.ellipse(x+1,y-0.6,w*0.62,h*0.14,0,0,TAU); c.fill(); c.restore(); },f:()=>{ b.save(); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(im,x-w/2,y-h,w,h); b.restore(); }}); return L; })(cartEnts);

const BDAY={Ginger:['spring',4],Panama:['spring',6],Scooter:['spring',8],"Cap'n":['summer',2],Ruby:['summer',5],Bella:['summer',7],Chason:['summer',8],Lil:['fall',3],Phil:['fall',5],Gerald:['fall',7],'Sister Colette':['fall',9],Dracula:['winter',1],Doc:['winter',2]};
const BDAYW={
  Ginger:{day:"It's my birthday today. I wasn't going to say anything. ...And then I said it.",thanks:"For my birthday? Oh. Oh, I'm going to need a minute.",eve:['Gerald',"Tomorrow's Ginger's birthday. She wrote it on my calendar herself. In pencil, so I could say no."]},
  Panama:{day:"Today's my birthday. Might be. I lost the paperwork in a river.",thanks:"For my birthday. Nobody was supposed to know. ...Who sent you?",eve:['Doc',"Panama says tomorrow's his birthday. On my form he just wrote \"spring\"."]},
  Scooter:{day:"Birthday boy, right here. Another year older and not one bit wiser, darlin'.",thanks:"Aw, darlin'. You're gonna make me miss a chord.",eve:['Ruby',"Scooter's birthday is TOMORROW and I have NOTHING to wear!"]},
  "Cap'n":{day:"It's me birthday! Don't ask which one. I ran out o' toes.",thanks:"Arr, ye remembered! That's more'n me own crew ever did.",eve:['Chason',"Cap'n's birthday's TOMORROW, sis! I'm makin' him a cake shaped like a FISH!"]},
  Ruby:{day:"It's my BIRTHDAY! I've been telling everybody. And now I've told you!",thanks:"For ME? Well, yes, for me. But STILL!",eve:['Ginger',"It's Ruby's birthday tomorrow. She's told me eleven times."]},
  Bella:{day:"*She's wearing a tiny paper hat. She isn't happy about it. She won't let anybody take it off, either.*",thanks:"Bella spins in a circle. Twice. It's HER day.",eve:['Lil',"Tomorrow's Bella's birthday! Yes it IS! Who's my birthday girl? Who IS it?"]},
  Chason:{day:"It's my BIRTHDAY, sis! One extra push-up for every YEAR!",thanks:"You got me a PRESENT? ...I'm good. I'm GOOD. I got somethin' in my eye.",eve:["Cap'n","Chason's birthday tomorrow. He'll say he don't want a fuss. Make a fuss."]},
  Lil:{day:"It's my birthday! I'm not saying which. Phil knows, and Phil's been threatened.",thanks:"You didn't have to do that! ...I'm so glad you did that.",eve:['Phil',"Lil's birthday's tomorrow. If you forget, I hear the swamp's nice this time of year."]},
  Phil:{day:"*nods* Birthday. Drinks are on me. I work here. That's the joke.",thanks:"*sly grin* You remembered. Now I have to be nice to you all year.",eve:['Lil',"Phil's birthday is TOMORROW. He won't tell you. He never tells anybody! So I tell everybody."]},
  Gerald:{day:"Birthday today. I've had so many they've quit putting candles on it. Fire code.",thanks:"Well, I'll be. Your grandmother never missed it either.",eve:['Scooter',"Old Jerry's birthday's tomorrow. Don't get him drumsticks, darlin'. Think of the mountain."]},
  'Sister Colette':{day:"Today is my birthday. I've stopped telling people which one.",thanks:"You remembered my birthday. I'll remember that. I remember everything.",eve:['Chason',"Colette's birthday's tomorrow! I already know what I'm gettin' her. It's steak."]},
  Dracula:{day:"Today I was born. One stops lighting the candles at two hundred.",thanks:"A gift. On my birthday. ...It has been some time. Thank you."},
  Doc:{day:"It's my birthday. I was up until two, so I've been it for a while.",thanks:"For me? I should sit down. ...I was already sitting down.",eve:['Sister Colette',"The doctor's birthday is tomorrow. He sleeps through it most years."]}};
/* whose birthday a day is (counted from the first of all), or nobody's; only those she's met */
const bdayOf=day=>{ const s=seasonOf(day), n=(day-1)%DAYS_PER_SEASON+1; return Object.keys(BDAY).find(k=>BDAY[k][0]===s&&BDAY[k][1]===n)||null; }, bdayKnown=day=>{ const n=bdayOf(day); return n&&knownFolk(n)&&!openingOn()?n:null; };
const bdayToday=n=>bdayOf(G.day)===n, whoseDay=n=>n+(n.endsWith('s')?"'":"'s")+" birthday";
for(const n in BDAYW){ const T=FOLK_TALK[n], W=BDAYW[n]; if(T) T.lines.unshift({t:W.day,now:true,if:()=>bdayToday(n)});
  if(W.eve&&FOLK_TALK[W.eve[0]]) FOLK_TALK[W.eve[0]].lines.push({t:W.eve[1],now:true,if:()=>bdayOf(G.day+1)===n&&knownFolk(n)}); }
giveGift=(was=>function(name,x){ const C=giftCard, r=was.apply(this,arguments), N=giftCard; if(r&&bdayToday(name)&&N&&N!==C&&N.name===name&&N.w!=='hate'){ giftMore(name,GIFT_PTS[N.w]); N.head=BDAYW[name].thanks; } return r; })(giveGift);
CAL_DAY.unshift(day=>{ const n=bdayKnown(day); return n?[[whoseDay(n)+". A gift counts double.",'#ffb8d0']]:[]; });
calComing=(was=>function(){ const L=was(); for(let d=0;d<=3;d++){ const n=bdayKnown(G.day+d); if(n){ L.unshift([whoseDay(n)+" is "+(d?inDays(d):"today")+".",'#ffb8d0']); break; } } return L; })(calComing);
/* the cupcake on a day's card: its middle at x, h high */
function bdayMark(day,x,y,h){ if(!bdayKnown(day)) return; const im=tipImg('birthday'); if(!tipIn(im)) return; const w=h*im.naturalWidth/im.naturalHeight, was=b.imageSmoothingEnabled; b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(im,x-w/2,y-h/2,w,h); b.imageSmoothingEnabled=was; }
