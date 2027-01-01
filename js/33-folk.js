/* ================================================================
   TOWNSFOLK WITH THEIR OWN ART, ABOUT TOWN
   Lil (Raisin Brands, the junk shop), Chason (Big Bro's Bistro), Cap'n Dolph (the tackle shop),
   Doc (Mick Sleepy), Phil (the Tipsy Toad's bartender), Scooter (the busker) and Sister Colette
   (the nun, who crafts), drawn from their own sheets (FOLK_ART, js/data/folk.js, built by
   tools/build_people.py: standing and walking, all eight directions; loaded while they're
   about, like a pest's), with faces for the talk box (FOLK_FACES).
   - Where they are is their day (FOLK_PEOPLE's sched, game minutes): standing in a spot
     (at), pottering about it (wander: how far), or walking a route through town (route:
     its points, walked so as to arrive by t1, so it's the same wherever she meets them).
     placePeople (17-places.js) adds whoever's in a place now (folkHere).
   - They go about their business as she passes, and stop and face her only while she talks to them (talkingTo). A day's part can be for some days only (on: Doc's
     nights at the Tipsy Toad).
   - What they say: FOLK_TALK (folkLines): a hello the first time, then a line a talk, picked
     for the day from those that fit (where they are, the time, season, weather, how well
     they know her); now:true lines (a chat at the bar, Chason mid-run) come first.
   ================================================================ */
const FOLK_WALK=0.065;                  /* world px per ms, strolling (a little slower than her) */
/* places in town (town px, their feet) */
const TOWN_SPOTS={road:[566,660],stall:[596,346],cafe:[156,240],fish:[525,240],bar:[420,116],doc:[74,548],      /* (Doc: in the house's shade, the darkest open ground in town) */
  music:[258,210], gerald:[180,640], church:[62,272], west:[8,226], plaza:[318,452], busk:[362,452]};     /* (west: the way to the church square, the pink patch on maps/town_transitions; busk: Scooter's pitch, south of the fountain) */
/* the Tipsy Toad's way out (its px): down the open floor between the tables to the door */
const BAR_OUT=[[300,445],[300,487]];
/* Chason's morning run: round the fountain a few times (a ring of points) */
const RUN_RING=(laps,r)=>{ const L=[]; for(let i=0;i<=laps*16;i++){ const a=i/16*Math.PI*2; L.push([362+Math.cos(a)*r,384+Math.sin(a)*r*0.82]); } return L; };
/* the church square's ways (square px): the path to town at the bottom right, the church's
   steps and the clinic's, and the middle of the square; the town's way west to it (TOWN_SPOTS.west).
   Rooms' doorways (their px, 600 square): ROOM_DOOR */
const SQ={town:[676,688],in:[572,609],mid:[363,445],church:[260,389],churchFoot:[291,437],clinic:[504,398],clinicFoot:[487,421]};     /* (its new painting's, Dec 20) */
const ROOM_DOOR=[300,477];
/* (from Big Bro's door down round its terrace and flower boxes, then up the lane west: not across them) */
const TO_SQUARE=[TOWN_SPOTS.cafe,[163,258],[104,300],[42,248],[40,236],TOWN_SPOTS.west], FROM_SQUARE=TO_SQUARE.slice().reverse();
const SQ_TO_CHURCH=[SQ.town,SQ.in,SQ.mid,SQ.churchFoot,SQ.church], SQ_TO_CLINIC=[SQ.town,SQ.in,[470,517],SQ.clinicFoot,SQ.clinic];     /* (round the lamp post) */
const back=R=>{ const Q=R.slice().reverse(); if(R.round) Q.round=true; return Q; };      /* (round: hopRoute has been over it) */
/* ---- counters (the user, Dec 21: Ruby walked through hers at 6 PM) ----
   A shopkeeper never walks through a counter: where a walk goes from behind one (box, room px) to the room, they fade out there and
   fade in again just beside it (out), quickly, then walk on; coming to work, the other way round. Each such stretch of a route is
   marked a hop (R.hop: the indices of the points that end one), and takes HOP_LEN px of the walk's time. */
const COUNTER_HOP={
  boutique:{box:[318,185,492,240], way:[[338,218],[312,222],[301,242]]},
  cafe:    {box:[230,180,496,246], way:[[275,228],[198,226],[189,258],[186,298]]},
  fishshop:{box:[240,190,480,252], way:[[257,236],[233,238],[233,274],[258,293]]},
  music:   {box:[196,195,406,256], way:[[212,226],[187,236],[178,262],[186,288]]},
  bar:     {box:[236,180,490,246], way:[[248,222],[217,226],[212,254],[218,282]]}};
/* (way: round its open end, from behind it to the room: all of them since Dec 31, the user's; Ginger squeezes past her cello) */
const HOP_LEN=34;
const inBox=([x,y],B)=>x>=B[0]&&x<=B[2]&&y>=B[1]&&y<=B[3];
/* a route through a room with a counter, with its hops put in (a new list; the old kept as it was) */
function hopRoute(place,R){
  const C=COUNTER_HOP[place]; if(!C||!R||R.length<2||R.round) return R;
  const out=[R[0]], hop=[];
  for(let i=1;i<R.length;i++){ const a=R[i-1], z=R[i], ina=inBox(a,C.box), inz=inBox(z,C.box);
    if(C.way&&ina!==inz){ out.push(...(ina?C.way:C.way.slice().reverse()),z); continue; }
    if(ina&&!inz){ out.push(C.out); hop.push(out.length-1); out.push(z); }                /* (leaving: from behind it straight to beside it) */
    else if(!ina&&inz){ out.push(C.out); out.push(z); hop.push(out.length-1); }            /* (coming in: to beside it, then behind it) */
    else out.push(z); }
  out.round=true; if(!hop.length) return C.way?out:R;
  out.hop=hop; return out; }
/* A trip through several places, leg by leg ([place, route] each), from t0: each leg takes as
   long as an easy stroll along it does (FOLK_WALK, rounded up, a little to spare), so no one
   hurries; the next part of their day starts when it ends (.end). A day's parts are found in
   order (folkSeg), so a trip goes before the part it interrupts. */
function trip(t0,legs,extra){
  const out=[]; let t=t0;
  legs.forEach(([place,route])=>{ route=hopRoute(place,route); const d=Math.max(1,Math.ceil(routeLen(route)/FOLK_WALK/MS_PER_MINUTE*1.1)); out.push({t0:t,t1:t+d,place,route,...extra}); t+=d; });
  out.end=t; return out;
}
const DOC_BAR=[[381,381]], DOC_DESK=[358,352], DOC_TOWN=[TOWN_SPOTS.west,[40,236],[62,272],[210,305],[300,268],[452,232],[436,150],TOWN_SPOTS.bar];   /* (below Big Bro's terrace) */
const DOC_TO_BAR=trip(18*60,[['clinic',[DOC_DESK,ROOM_DOOR]],['square',back(SQ_TO_CLINIC)],['town',DOC_TOWN],['bar',BAR_OUT.slice().reverse().concat(DOC_BAR)]],{on:()=>docOut()});
const DOC_HOME=trip(21*60,[['bar',DOC_BAR.concat(BAR_OUT)],['town',back(DOC_TOWN)],['square',SQ_TO_CLINIC],['clinic',[ROOM_DOOR,DOC_DESK]]],{on:()=>docOut()&&!docStay()});
const COL_TABLE=[428,404];
const COL_TO_LUNCH=trip(12*60,[['church',[COL_TABLE,ROOM_DOOR]],['square',back(SQ_TO_CHURCH)],['town',FROM_SQUARE],['cafe',[ROOM_DOOR,[363,340]]]]);
const COL_FROM_LUNCH=trip(13*60+15,[['cafe',[[363,340],ROOM_DOOR]],['town',TO_SQUARE],['square',SQ_TO_CHURCH],['church',[ROOM_DOOR,COL_TABLE]]]);
/* (some afternoons she's at Doc's clinic, waiting by the chairs: COL_CLINIC, the user, Dec 16) */
const COL_CHAIRS=[372,424], SQ_CHURCH_CLINIC=[SQ.church,SQ.churchFoot,[330,452],[420,442],SQ.clinicFoot,SQ.clinic], COL_CLINIC=['Monday','Friday'], colClinic=()=>COL_CLINIC.includes(weekdayOf(G.day));
const COL_TO_CLINIC=trip(14*60+30,[['church',[COL_TABLE,ROOM_DOOR]],['square',SQ_CHURCH_CLINIC],['clinic',[ROOM_DOOR,COL_CHAIRS]]],{on:()=>colClinic()});
const COL_FROM_CLINIC=trip(16*60+15,[['clinic',[COL_CHAIRS,ROOM_DOOR]],['square',back(SQ_CHURCH_CLINIC)],['church',[ROOM_DOOR,COL_TABLE]]],{on:()=>colClinic()});
const COL_OUT=trip(19*60,[['church',[COL_TABLE,ROOM_DOOR]],['square',[SQ.church,SQ.churchFoot]]]);
/* Gerald's ways: down Mount Smoky's trail from his cabin (its yard, by the steps) and up again; Ruby's, from her counter out
   of the boutique's side door, round the porch to the sand, and along the dune trail's boardwalk */
const CABIN_YARD=[648,722], CABIN_DOOR={x:690,y:716,r:30}, CABIN_TRAIL=[CABIN_YARD,[600,742],[500,770],[430,840],[290,920],[420,1030],[500,1080],[470,1150],[340,1262],[412,1410]];
const GERALD_ROAD=[TOWN_SPOTS.road,TOWN_SPOTS.gerald], BAR_GERALD=[444,398], BAR_ENTER=[[300,487],[300,445],[372,440],BAR_GERALD];
const GERALD_NIGHT=()=>dayOfSeason()%2===0, geraldOut=GERALD_NIGHT;
const GERALD_DOWN=trip(7*60,[['mountain',CABIN_TRAIL],['town',GERALD_ROAD.slice()]]);
const GERALD_TO_BAR=trip(18*60,[['town',[TOWN_SPOTS.gerald,TOWN_SPOTS.bar]],['bar',BAR_ENTER]],{on:()=>geraldOut()});
const GERALD_LATE=trip(22*60,[['bar',back(BAR_ENTER)],['town',[TOWN_SPOTS.bar,TOWN_SPOTS.road]],['mountain',back(CABIN_TRAIL)]],{on:()=>geraldOut()});
const GERALD_HOME=trip(18*60,[['town',[TOWN_SPOTS.gerald,TOWN_SPOTS.road]],['mountain',back(CABIN_TRAIL)]],{on:()=>!geraldOut()});
const RUBY_SHOP=[[408,225],[302,266],[310,300],[302,470]], RUBY_PORCH=[[506,266],[480,270],[460,285],[450,298],[440,315],[424,344]];   /* (from the boutique's front door, down the porch steps: Dec 21; it was the side door) */
const RUBY_SAND=[392,418], RUBY_TRAIL=[[312,656],[180,496],[164,464],[168,440],[220,388],[408,276],[424,260],[416,236],[408,228],[300,152],[252,136],[116,100]];
const RUBY_NIGHTS=['Friday','Songday','Holiday'], rubyOut=()=>RUBY_NIGHTS.includes(weekdayOf(G.day)), rubyStars=()=>!rubyOut()&&['sunny','cloudy'].includes(wxOf(G.day));
const RUBY_TO_BAR=trip(18*60,[['boutique',RUBY_SHOP],['beach',RUBY_PORCH.concat([[288,364],[216,292],[132,228],[108,200],[88,172],[56,120]])],['trail',RUBY_TRAIL],['town',[TOWN_SPOTS.road,TOWN_SPOTS.bar]],['bar',[[300,487],[300,445],[256,366]]]],{on:()=>rubyOut()});
const RUBY_TO_SAND=trip(18*60,[['boutique',RUBY_SHOP],['beach',RUBY_PORCH.concat([RUBY_SAND])]],{on:()=>rubyStars()});
const RUBY_BACK=trip(22*60,[['beach',[RUBY_SAND].concat(back(RUBY_PORCH.slice(1)),[[498,268],[546,297],[566,285],[582,277],[609,261],[621,254]])]],{on:()=>rubyStars()});      /* (in at the side door: her own room, Dec 31) */
/* Their own houses (Dec 31, the user's; 146-homes.js): Ginger's cottage and Lil's in the village, Doc's and Scooter's in the Back Lane, Ruby's room behind
   her shop; Chason and Cap'n live over theirs, Phil over the Tipsy Toad (Dec 31, afternoon). They step out of their own doors in the morning, and some go home before the night's over. HOME_AT: just outside each
   door, and the village's way to the lane; these routes are in the new village's px (raw: 45-town.js leaves them be) */
const HOME_AT={ginger:[634,602],lil:[314,98],lane:[242,58],doc:[1194,470],phil:[710,210],laneOut:[1190,524],ruby:[621,254]};
const GINGER_WAY=[HOME_AT.ginger,[598,590],[522,518],[438,394],[418,374],[287,274]], LANE_STALL=[HOME_AT.lane,[334,158],[426,294],[434,302],[618,414],[633,415]], LANE_CAFE=[HOME_AT.lane,[334,158],[346,250],[338,258],[230,318],[160,306]],
  LANE_PLAZA=[HOME_AT.lane,[334,158],[346,250],[278,406],[309,485]], LANE_BAR=[HOME_AT.lane,[382,182],[410,198],[425,199]], DOC_LANE=[HOME_AT.doc,HOME_AT.laneOut], PHIL_LANE=[HOME_AT.phil,[694,230],[698,242],[762,302],HOME_AT.laneOut], RUBY_SIDE=[HOME_AT.ruby,[609,261],[582,277],[566,285],[546,297],[498,268],[506,266]];
/* the keepers at six: out from behind their counters and out of the door, then to the Tipsy Toad (Dec 31: they were gone from behind them at the stroke of six) */
const CHASON_TO_BAR=trip(18*60,[['cafe',[[445,230],[250,300],[268,400],ROOM_DOOR]],['town',[TOWN_SPOTS.cafe,[300,268],[452,232],[436,150],TOWN_SPOTS.bar]]]);
const CAPN_TO_BAR=trip(18*60,[['fishshop',[[352,228],[292,312],[300,400],ROOM_DOOR]],['town',[TOWN_SPOTS.fish,[470,236],[436,150],TOWN_SPOTS.bar]]]);
const GINGER_TO_BAR=trip(18*60,[['music',[[275,227],[230,330],[290,420],ROOM_DOOR]],['town',[TOWN_SPOTS.music,[452,232],TOWN_SPOTS.bar]]]);
const rawTown=T=>{ T.forEach(s=>{ if(s.place==='town') s.raw=true; }); return T; };
const LIL_OUT=rawTown(trip(7*60+30,[['town',[HOME_AT.lil].concat(LANE_STALL.slice(1))]])), LIL_HOME=rawTown(trip(23*60,[['bar',[[311,309]].concat(BAR_OUT)],['town',back(LANE_BAR.slice(1)).concat([HOME_AT.lil])]]));
const GINGER_OUT=rawTown(trip(7*60+38,[['town',GINGER_WAY]])), GINGER_HOME=rawTown(trip(22*60,[['bar',[[398,412],[340,430]].concat(BAR_OUT)],['town',[[425,199],[422,282],[522,518],[598,590],HOME_AT.ginger]]]));
const DOC_OUT=rawTown(trip(6*60+44,[['backlane',DOC_LANE],['town',[HOME_AT.lane,[334,158],[346,250],[338,258],[182,346],[30,338],[22,332]]],['square',SQ_TO_CLINIC],['clinic',[ROOM_DOOR,DOC_DESK]]]));
const PHIL_DOWN=[[147,272],[190,300],[240,350],[300,445],[300,487]], PHIL_RUN=trip(7*60,[['bar',PHIL_DOWN]],{on:()=>philRuns()}), PHIL_OUT=trip(8*60+30,[['bar',PHIL_DOWN],['town',[TOWN_SPOTS.bar,[436,150],[452,232],[300,268],TOWN_SPOTS.cafe]]],{on:()=>!philRuns()});
const SCOOTER_RAIN=rawTown(trip(9*60+50,[['backlane',PHIL_LANE],['town',LANE_CAFE]],{on:()=>rainy()})), SCOOTER_OUT=rawTown(trip(9*60+50,[['backlane',PHIL_LANE],['town',LANE_PLAZA]],{on:()=>!rainy()}));
const RUBY_OUT=trip(7*60+40,[['beach',RUBY_SIDE],['boutique',back(RUBY_SHOP)]]), RUBY_IN=trip(22*60,[['boutique',RUBY_SHOP],['beach',back(RUBY_SIDE)]],{on:()=>!rubyOut()&&!rubyStars()});
const FOLK_PEOPLE=[
  {name:"Lil", art:'lil', sched:[
    {t0:0, t1:7*60+30, place:'lilhome', at:[345,270], dir:2}, ...LIL_OUT, {t0:LIL_OUT.end, t1:8*60, place:'town', at:TOWN_SPOTS.stall, dir:5, wander:24}, ...LIL_HOME, {t0:LIL_HOME.end, t1:24*60+30, place:'lilhome', at:[345,270], dir:2},
    {t0:8*60, t1:18*60, place:'town', at:TOWN_SPOTS.stall, dir:5, wander:24, shop:'junk'},
    {t0:18*60, t1:18*60+16, place:'town', route:[TOWN_SPOTS.stall,[500,300],[452,232],[436,150],TOWN_SPOTS.bar]},
    {t0:18*60+16, t1:DAY_END, place:'bar', at:[311,309], dir:2}]},
  {name:"Chason", art:'chason', sched:[
    {t0:7*60, t1:7*60+36, place:'town', run:true, route:[TOWN_SPOTS.cafe].concat(RUN_RING(3,110),[[400,300],[250,290],TOWN_SPOTS.cafe])},      /* (from his own door: he lives upstairs) */
    {t0:7*60+36, t1:8*60, place:'town', at:TOWN_SPOTS.cafe, dir:4, stretch:true},
    {t0:8*60, t1:18*60, place:'cafe', at:[445,230], dir:4, shop:'cafe', reach:110},         /* (behind the counter, by the bread oven: its top hides his feet, so she talks to him from the stools' side) */
    ...CHASON_TO_BAR,
    {t0:CHASON_TO_BAR.end, t1:21*60+55, place:'bar', at:[228,410], dir:6},
    {t0:21*60+55, t1:22*60, place:'bar', route:[[228,410]].concat(BAR_OUT)},                    /* (out of the door, and home over the bistro) */
    {t0:22*60, t1:22*60+15, place:'town', route:[TOWN_SPOTS.bar,[436,150],[452,232],[300,268],TOWN_SPOTS.cafe]}]},
  {name:"Cap'n", art:"cap'n", sched:[
    {t0:7*60+20, t1:7*60+21, place:'town', raw:true, route:[[499,300],[490,322]]}, {t0:7*60+21, t1:7*60+58, place:'town', raw:true, at:[490,322], dir:4}, {t0:7*60+58, t1:8*60, place:'town', raw:true, route:[[490,322],[499,300]]},      /* (out of his own door, he lives upstairs, for a look at the sky) */
    {t0:8*60, t1:18*60, place:'fishshop', at:[352,228], dir:4, shop:'fishing', reach:110},   /* (behind the counter, by the open book: it hides him from the knees down) */
    ...CAPN_TO_BAR,
    {t0:CAPN_TO_BAR.end, t1:DAY_END, place:'bar', at:[242,309], dir:4}]},          /* (by the bar's left end, far enough out that its top doesn't cover him) */
  /* Doc works in his clinic off the church square (Sunshine Radiology), from early morning till
     2 AM, nodding off by day; a night or two a week (docOut) he strolls over to the Tipsy Toad
     at 6 PM, through the square and town, and back to work at 9 */
  {name:"Doc", art:'doc', sched:[
    {t0:0, t1:6*60+44, place:'dochome', at:[447,362], dir:4}, ...DOC_OUT,
    ...DOC_TO_BAR, {t0:DOC_TO_BAR.end, t1:26*60, on:()=>docStay(), place:'bar', at:[381,381], dir:1}, {t0:DOC_TO_BAR.end, t1:21*60, on:()=>docOut()&&!docStay(), place:'bar', at:[381,381], dir:1},
    ...DOC_HOME,
    {t0:DOC_OUT.end, t1:DAY_END, place:'clinic', at:[358,352], dir:7, wander:12, sleepy:true}]},     /* (by the X-ray table) */
  /* Phil (Phillip Stein), the bartender: by day he does the rounds of the shops, looking about
     in each (the bistro, Ginger's, where he eyes the piano, the Chumgrinder, then Lil's stall),
     and runs with Chason some mornings (PHIL_RUNS); from late afternoon he's behind the bar */
  {name:"Phil", art:'phil', sched:[
    {t0:0, t1:7*60, on:()=>philRuns(), place:'philup', at:[330,330], dir:4}, {t0:0, t1:8*60+30, on:()=>!philRuns(), place:'philup', at:[330,330], dir:4}, ...PHIL_RUN, ...PHIL_OUT,
    {t0:PHIL_RUN.end, t1:7*60+36, on:()=>philRuns(), place:'town', run:true, route:[TOWN_SPOTS.road,[515,604],[500,540],[460,474]].concat(RUN_RING(3,94),[[400,300],[250,290],[178,252]])},
    {t0:7*60+36, t1:8*60, on:()=>philRuns(), place:'town', at:[182,256], dir:5, stretch:true},
    {t0:8*60, t1:PHIL_OUT.end, on:()=>philRuns(), place:'cafe', at:[328,322], dir:0},
    {t0:PHIL_OUT.end, t1:11*60, place:'cafe', at:[328,322], dir:0, wander:10},                     /* (at the counter, ordering nothing) */
    {t0:11*60, t1:11*60+6, place:'town', route:[TOWN_SPOTS.cafe,[210,262],TOWN_SPOTS.music]},
    {t0:11*60+6, t1:13*60, place:'music', at:[413,328], dir:2, wander:8},                  /* (by the piano) */
    {t0:13*60, t1:13*60+10, place:'town', route:[TOWN_SPOTS.music,[300,268],[452,244],TOWN_SPOTS.fish]},
    {t0:13*60+10, t1:15*60, place:'fishshop', at:[317,352], dir:1, wander:16},
    {t0:15*60, t1:15*60+6, place:'town', route:[TOWN_SPOTS.fish,[548,292],[566,330]]},
    {t0:15*60+6, t1:17*60+30, place:'town', at:[566,330], dir:3, wander:12},
    {t0:17*60+30, t1:17*60+42, place:'town', route:[[566,330],[500,300],[452,232],[436,150],TOWN_SPOTS.bar]},
    {t0:17*60+42, t1:DAY_END, place:'bar', at:[352,222], dir:4, shop:'bar', reach:110}]},   /* (behind the bar, which hides him from the knees down) */
  /* Scooter (Scooter Jangles Pluckett), the busker: about the plaza from mid-morning (in the
     bistro when it rains), playing his dobro by the fountain from noon to 6 PM every other day
     (scooterBusks), then off to the Tipsy Toad */
  {name:"Scooter", art:'scooter', sched:[
    {t0:0, t1:9*60+50, place:'philhome', at:[300,250], dir:0}, ...SCOOTER_RAIN, ...SCOOTER_OUT,
    {t0:SCOOTER_RAIN.end, t1:18*60, on:()=>rainy(), place:'cafe', at:[352,410], dir:7, wander:14},
    {t0:18*60-5, t1:18*60, on:()=>!scooterBusks()&&!rainy(), place:'town', route:[TOWN_SPOTS.plaza,TOWN_SPOTS.busk]},          /* (over to where his evening walk begins: he used to jump) */
    {t0:12*60-5, t1:12*60, on:()=>scooterBusks(), place:'town', route:[TOWN_SPOTS.plaza,TOWN_SPOTS.busk]},          /* (and over to the fountain to play) */
    {t0:12*60, t1:18*60, on:()=>scooterBusks(), place:'town', at:TOWN_SPOTS.busk, dir:4, busk:true, shop:'rumors'},
    {t0:SCOOTER_OUT.end, t1:18*60, place:'town', at:TOWN_SPOTS.plaza, dir:4, wander:44, shop:'rumors'},
    {t0:18*60, t1:18*60+14, on:()=>rainy(), place:'town', route:[TOWN_SPOTS.cafe,[300,268],[452,232],[436,150],TOWN_SPOTS.bar]},      /* (out of the bistro, when it's been raining) */
    {t0:18*60, t1:18*60+14, place:'town', route:[TOWN_SPOTS.busk,[454,381],[452,300],[452,232],[436,150],TOWN_SPOTS.bar]},   /* (round the fountain) */
    {t0:20*60, t1:22*60+30, on:()=>scooterGig(), place:'bar', at:[300,346], dir:4, busk:true, shop:'rumors'},      /* (some evenings he plays to the room: Dec 22) */
    {t0:18*60+14, t1:DAY_END, place:'bar', at:[275,328], dir:2, shop:'rumors'}]},
  /* Sister Colette (Colette Imperator), the nun: in the church, at her craft table
     (TOWN_SHOPS.craft), lunch at Big Bro's (Chason's cooking...), and the evening out on the
     church square by its steps */
  {name:"Sister Colette", art:'colette', sched:[
    ...COL_TO_LUNCH, {t0:COL_TO_LUNCH.end, t1:13*60+15, place:'cafe', at:[363,340], dir:2},
    ...COL_FROM_LUNCH,
    ...COL_TO_CLINIC, {t0:COL_TO_CLINIC.end, t1:16*60+15, on:()=>colClinic(), place:'clinic', at:COL_CHAIRS, dir:2},
    ...COL_FROM_CLINIC,
    ...COL_OUT,
    {t0:COL_OUT.end, t1:22*60, place:'square', at:SQ.churchFoot, dir:3, wander:14, shop:'craft'},
    {t0:7*60, t1:19*60, place:'church', at:[428,404], dir:2, wander:6, shop:'craft'}]},
  /* Ginger (Ginger Vedder), the music shop's, after Rosa (Dec 18): behind her counter, then a table at the Tipsy Toad */
  {name:"Ginger", art:'ginger', sched:[
    {t0:0, t1:7*60+38, place:'gingerhome', at:[374,332], dir:2}, ...GINGER_OUT, ...GINGER_HOME, {t0:GINGER_HOME.end, t1:24*60, place:'gingerhome', at:[374,332], dir:2},
    {t0:GINGER_OUT.end, t1:18*60, place:'music', at:[275,227], dir:4, shop:'music', reach:125},
    ...GINGER_TO_BAR,
    {t0:GINGER_TO_BAR.end, t1:DAY_END, place:'bar', at:[398,412], dir:4}]},
  /* Gerald (Gerald Baker, "Old Jerry"; he was Old Pete until Dec 19): the cabin on Mount Smoky is his. Early mornings in its
     yard, down the trail to his stand on the village green (shop 'market': the garden's old shop, openShop), and after six
     either the Tipsy Toad, every other night (geraldOut), at the table by Ginger's, or home to the cabin */
  {name:"Gerald", art:'gerald', sched:[
    {t0:0, t1:7*60, place:'mountain', at:CABIN_YARD, dir:4, wander:16},
    ...GERALD_DOWN,
    {t0:GERALD_DOWN.end, t1:18*60, place:'town', at:TOWN_SPOTS.gerald, dir:4, wander:9, shop:'market', reach:56},
    ...GERALD_TO_BAR, {t0:GERALD_TO_BAR.end, t1:22*60, on:()=>geraldOut(), place:'bar', at:BAR_GERALD, dir:6},
    ...GERALD_LATE,
    ...GERALD_HOME, {t0:GERALD_HOME.end, t1:20*60, on:()=>!geraldOut(), place:'mountain', at:CABIN_YARD, dir:4, wander:16},
    {t0:20*60, t1:20*60+2, on:()=>!geraldOut(), place:'mountain', route:[CABIN_YARD,[672,703]]}, {t0:20*60+2, t1:22*60+10, on:()=>!geraldOut(), place:'cabin', at:[185,352], dir:6}]},
  /* Ruby (Ruby Sephora): behind the counter of her boutique by day (its door's open at all hours: the mirror and vanity are
     there for Kaitlyn either way). After six, dancing at the Tipsy Toad on RUBY_NIGHTS, else out on the sand watching the
     stars when the sky's clear, else in the shop */
  {name:"Ruby", art:'ruby', sched:[
    {t0:0, t1:7*60+40, place:'rubyroom', at:[372,322], dir:1}, ...RUBY_OUT, ...RUBY_IN, {t0:RUBY_IN.end, t1:24*60, on:()=>!rubyOut()&&!rubyStars(), place:'rubyroom', at:[372,322], dir:1}, {t0:RUBY_BACK.end, t1:24*60, on:()=>rubyStars(), place:'rubyroom', at:[372,322], dir:1},
    ...RUBY_TO_BAR, {t0:RUBY_TO_BAR.end, t1:DAY_END, on:()=>rubyOut(), place:'bar', at:[256,366], dir:1},
    ...RUBY_TO_SAND, {t0:RUBY_TO_SAND.end, t1:22*60, on:()=>rubyStars(), place:'beach', at:RUBY_SAND, dir:4, wander:30},
    ...RUBY_BACK,
    {t0:RUBY_OUT.end, t1:18*60, place:'boutique', at:[408,225], dir:4, shop:'ruby', reach:125},
    {t0:18*60, t1:22*60, on:()=>!rubyOut()&&!rubyStars(), place:'boutique', at:[408,225], dir:4, shop:'ruby', reach:125}]},
];
/* Phil runs with Chason on Tuesdays and Saturdays */
const PHIL_RUNS=['Tuesday','Saturday'];
const philRuns=()=>PHIL_RUNS.includes(weekdayOf(G.day));
/* Scooter plays on the even days of the season, but not on a festival day or in rain or snow */
const scooterGig=()=>dayOfSeason()%3===0;                              /* (evenings he plays in the Tipsy Toad) */
const scooterBusks=()=>dayOfSeason()%2===0&&!(typeof festOf==='function'&&festOf(G.day))&&!['rain','storm','snow'].includes(typeof wxOf==='function'&&wxOf(G.day));
const FOLK_BY_NAME={}; FOLK_PEOPLE.forEach(F=>{ FOLK_BY_NAME[F.name]=F; F.obj={name:F.name,art:F.art,folk:F}; F.rt={}; });
/* faces are looked up by lower-case name: Sister Colette's are colette's */
if(typeof FOLK_FACES!=='undefined') FOLK_PEOPLE.forEach(F=>{ const n=F.name.toLowerCase(); if(!FOLK_FACES[n]&&FOLK_FACES[F.art]) FOLK_FACES[n]=FOLK_FACES[F.art]; });
const isFolk=n=>!!FOLK_BY_NAME[n];
const folkSeg=F=>F.sched.find(s=>G.clock>=s.t0&&G.clock<s.t1&&(!s.on||s.on()))||null;   /* (on: only some days) */
/* Doc's nights out: Thursdays and Saturdays */
const DOC_NIGHTS=['Thursday','Saturday'];
/* (and every night from when she first meets Tituba till he's told what he knows of her, that evening too: she's off to the Toad to ask him, and he was in his
   clinic. The user, Dec 29) */
const docStay=()=>!!G.story&&(G.story.titu==='aloof'&&!G.story.tituDoc||G.story.tituDocDay===G.day);      /* (Kaitlyn's looking for him about the stray cat: at the Toad till it shuts, however late she goes in) */
const docOut=()=>DOC_NIGHTS.includes(weekdayOf(G.day))||docStay();
/* a route's length, and the point d along it with the way it heads there */
function segLen(R,i){ return R.hop&&R.hop.includes(i)?HOP_LEN:Math.hypot(R[i][0]-R[i-1][0],R[i][1]-R[i-1][1]); }     /* (a hop past a counter: its own length; hoisted, as trips are measured as the file loads) */
function routeLen(R){ if(R.len==null){ R.len=0; for(let i=1;i<R.length;i++) R.len+=segLen(R,i); } return R.len; }
function routeAt(R,d){
  for(let i=1;i<R.length;i++){ const [x0,y0]=R[i-1],[x1,y1]=R[i], l=segLen(R,i);
    if(d<=l||i===R.length-1){ const k=l?clamp(d/l,0,1):1; return {x:x0+(x1-x0)*k,y:y0+(y1-y0)*k,dir:dirFromVec(x1-x0,y1-y0)}; }
    d-=l; }
  return {x:R[0][0],y:R[0][1],dir:4};
}
/* how far along a route they are (by the clock): setting off at its start at an easy stroll
   (FOLK_WALK) and waiting at its end if that gets them there early, or quicker if it must to
   arrive by its end (a run goes at the pace that takes its whole time) */
function folkRouteD(s,L){
  const ms=Math.max(0,G.clock-s.t0)*MS_PER_MINUTE, dur=(s.t1-s.t0)*MS_PER_MINUTE;
  return Math.min(L,ms*(s.run?L/dur:Math.max(FOLK_WALK,L/dur)));
}
/* A walk that ends at a door (or the way out of a place), with the next part of their day somewhere else: they go in as they get there, fading, rather than stand on the step
   till the time's up (Dec 25: at ten past six there were five of them on the Tipsy Toad's), and fade in where they come out of one. How much of them shows, 0 gone. */
const DOOR_FADE=350;
const segBeside=(F,s,k)=>{ const n=F.sched.find(q=>(k>0?Math.abs(q.t0-s.t1):Math.abs(q.t1-s.t0))<0.01&&(!q.on||q.on())); return !n||n.place!==s.place; };
function doorFade(F,s,L){
  if(!s.route||s.run) return 1; const ms=Math.max(0,G.clock-s.t0)*MS_PER_MINUTE, dur=(s.t1-s.t0)*MS_PER_MINUTE, left=ms-L/Math.max(FOLK_WALK,L/dur);
  return Math.min(left>0&&segBeside(F,s,1)?clamp(1-left/DOOR_FADE,0,1):1,ms<DOOR_FADE&&segBeside(F,s,-1)?clamp(ms/DOOR_FADE,0.02,1):1); }
/* where a route's point d is, if it's in a hop: the point it's fading out at or in at, and how much shows */
function hopAt(R,d){
  for(let i=1;i<R.length;i++){ const l=R.hop.includes(i)?HOP_LEN:Math.hypot(R[i][0]-R[i-1][0],R[i][1]-R[i-1][1]);
    if(d<=l){ if(!R.hop.includes(i)) return null; const k=clamp(d/l,0,1), from=R[i-1], to=R[i];
      const p=k<0.5?from:to, nx=R[i+1]||to; return {x:p[0],y:p[1],a:Math.abs(1-2*k),dir:k<0.5?4:dirFromVec(nx[0]-to[0],nx[1]-to[1])||4}; }
    d-=l; }
  return null; }
/* In and out of a room by its door (the user, Dec 31: no popping in and out): a stay in one that begins with them coming from somewhere else, or ends with
   them going, has a walk between its spot and the door put in at that end, out of its own time (the keepers' at six are trips of their own, above). None
   where the room was shut till just then (8 AM): nobody could have seen. DOOR_VIA: a way there that isn't straight */
const DOOR_VIA={'bar 398,412':[[340,430]],'bar 352,222':[[262,400]]}, DOOR_ROOMS=['cafe','music','fishshop','bar'];
const segAt=(F,t)=>F.sched.find(s=>!s.door&&t>=s.t0&&t<s.t1&&(!s.on||s.on()))||null;
FOLK_PEOPLE.forEach(F=>{ const L=[];
  for(const s of F.sched){ if(s.at&&DOOR_ROOMS.includes(s.place)){
      const door=s.place==='bar'?[300,487]:ROOM_DOOR, R=hopRoute(s.place,[door].concat(s.place==='bar'?[[300,445]]:[],DOOR_VIA[s.place+' '+s.at]||[],[s.at.slice()])), d=Math.max(1,Math.ceil(routeLen(R)/FOLK_WALK/MS_PER_MINUTE*1.05)), on=()=>!s.on||s.on(), away=t=>{ const n=segAt(F,t); return !!n&&n.place!==s.place; };
      if(s.t1-s.t0>d*2+10){
        if(s.t0>8*60) L.push({door:true,t0:s.t0,t1:s.t0+d,place:s.place,route:R,on:()=>on()&&away(s.t0-0.01)});
        if(!(s.shop&&s.t1===18*60)&&s.t1<DAY_END) L.push({door:true,t0:s.t1-d,t1:s.t1,place:s.place,route:back(R),on:()=>on()&&away(s.t1+0.01)}); } }
    L.push(s); }
  F.sched=L; });
const barIn=(x,y)=>[[300,487],[300,445]].concat(DOOR_VIA['bar '+x+','+y]||[],[[x,y]]);          /* (in at the Toad's door to a spot there: 107-bayside.js, back from the park) */
FOLK_PEOPLE.forEach(F=>F.sched.forEach(s=>{ if(s.route) s.route=hopRoute(s.place,s.route); }));   /* (no walking through counters) */
/* Kaitlyn close by (Bella stops to look up at her; the townsfolk go about their business) */
const FOLK_NOTICE=48;
const kaitNear=(x,y)=>G.area&&Math.hypot(G.player.x-x,G.player.y+9-y)<FOLK_NOTICE;
/* whoever she's talking to (or whose shop she's in) stops and faces her, until she's done
   (talkPerson sets it; back out in the world it's let go) */
let talkingWith=null;
const talkingTo=n=>{ if(G.scene==='world') talkingWith=null; return talkingWith===n; };
/* who of them is in place key now, where, facing which way, walking or not */
function folkHere(key){
  if(openingOn()) return opFolk();                        /* (just who's in the scene: 48-opening.js) */
  const L=[], hide=key==='town'?tourHides():null;              /* (Dizzy's tour of the village has some of them: 56-tour.js) */
  for(const F of FOLK_PEOPLE){
    const s=folkSeg(F); if(!s||s.place!==key||hide&&hide.has(F.name)) continue;
    const o=F.obj, rt=F.rt;
    o.shop=s.shop; o.reach=s.reach; o.seg=s; o.run=!!s.run; o.sleepy=!!s.sleepy; o.busk=!!s.busk;
    o.fade=1; o.act=null; o.seated=false; o.umbrella=o.name==='Sister Colette'&&!PLACES[key].room&&G.clock<sunsetHour()*60;      /* (hers goes everywhere out of doors with her by day, rain or shine (no need of it after dark: the user, Dec 27); everyone's from the funeral stayed in their hands: the user, Dec 24) */
    if(s.route){ const R=s.route, L=routeLen(R), d=folkRouteD(s,L), p=routeAt(R,d); o.fade=doorFade(F,s,L); if(!o.fade) continue;
      o.x=p.x; o.y=p.y; o.dir=p.dir; o.moving=d<L; o.walkD=d;
      const h=R.hop&&hopAt(R,d); if(h){ o.x=h.x; o.y=h.y; o.dir=h.dir; o.moving=false; o.fade=h.a; } }                    /* (walkD: how far they've come, for their steps: drawFolk) */
    else { if(rt.seg!==s&&s.life&&G.area===key&&LIFE.area===key&&rt.seg&&!rt.seg.route&&rt.seg.life&&rt.seg.place===key&&G.clock-s.t0<3){ rt.seg=s; rt.come=true; }      /* (on to the next part of their day in the same place, before her eyes) */
      if(rt.seg!==s){ rt.seg=s; rt.come=false; rt.path=rt.act=null; rt.homing=false; rt.x=s.at[0]; rt.y=s.at[1]; rt.tx=null; rt.wait=rnd(1500,5000); rt.dir=s.dir??4; rt.moving=false; rt.dist=rt.dist||0; }
      o.x=rt.x; o.y=rt.y; o.dir=rt.dir; o.moving=rt.moving; o.walkD=rt.dist; o.act=rt.act?rt.actA:null; o.actT=rt.actT; if(o.act&&o.act.seat) lifeSeat(o,rt);
      if(s.puff){ o.fade=clamp(Math.min(G.clock-s.t0,s.t1-G.clock)*MS_PER_MINUTE/800,0,1); if(!o.fade) continue; }      /* (Dracula: he's there, and then he isn't) */
      if(s.life&&s.life.counter) o.reach=s.reach+Math.abs(rt.x-s.at[0]); }                       /* (along their counter, she can still reach them from anywhere she could before) */
    if(G.area===key&&talkingTo(o.name)&&!s.route&&!o.seated){ o.moving=false; o.act=null; o.dir=dirFromVec(G.player.x-o.x,G.player.y+9-o.y); }
    L.push(o); }
  if(hide) L.push(...tourActors());
  const lil=L.find(o=>o.name==="Lil"), apart=key==='town'&&bellaOut();
  if(apart) L.push(bellaWaiting(apart));                                          /* (not into the Tipsy Toad, nor near Tituba) */
  else if(lil&&(key!=='bar'||bellaInBar())) L.push(bellaHere(key,lil));          /* (her dog goes where she goes) */
  return L;
}
/* ---------- Bella, Lil's dog ----------
   A small Tricky Woo (the pest's own art, BELLA_S its size against a pest on the map) who goes
   where Lil goes: trotting along behind her while she walks, pottering about near her while
   she stands, stopping to look up at Kaitlyn when she comes close. She doesn't talk: her
   lines are barks, yaps, head tilts and whines (FOLK_TALK.Bella), with their sounds
   (bellaVoice). */
const BELLA_S=0.62, BELLA_NEAR=26;
const BELLA={name:"Bella", pet:true, species:'woo', reach:26};
/* on the map, all eight ways (Dec 25, like Tituba's: BELLA_MAP, tools/build_bella_walk.py), one stride a walking row. BELLA_H: how tall she stands, in Kaitlyn's
   sheet px (165); BELLA_STRIDE: view px a stride where Kaitlyn's full size; dir (0 up, on round clockwise) is which way she faces, and dt how far she's come */
const BELLA_H=46.4, BELLA_STRIDE=20, bellaPace=sp=>Math.min(1,Math.sqrt(0.06/sp));      /* (hurrying, her strides are longer, not only quicker) */
let IMG_BELLA_MAP=null; const bellaMapImg=()=>{ if(typeof BELLA_MAP==='undefined') return null; if(!IMG_BELLA_MAP) IMG_BELLA_MAP=fetchImg(BELLA_MAP.img); return imgOk(IMG_BELLA_MAP)?IMG_BELLA_MAP:null; };
/* she's turned the way she's going, once she's meant it for a moment (weaving at Lil's heels, she'd flicker between two ways) */
function bellaTurn(R,dx,dy,dt){ const n=dirFromVec(dx,dy); if(R.dir===undefined||!R.moving) R.dir=n; else if(n===R.dir) R.turnT=0; else if((R.turnT=(R.turnT||0)+dt)>110){ R.dir=n; R.turnT=0; } if(Math.abs(dx)>0.3) R.face=dx>0; }
const BELLA_RT={x:0,y:0,dir:4,walkD:0,tx:null,wait:0,face:false,moving:false,place:null};
/* At night she isn't let into the Tipsy Toad (bellaInBar: only for Lil's Raisin Hell party,
   to come). While Lil's in there she waits outside its door, whining now and then (Tricky
   Woo's attack, 2nd frame), in the spot Tituba takes once she turns up (TITU_TOWN). While
   Tituba's there she hides from her instead, behind Lil's stall at the end of the path behind
   the buildings, shivering without a sound (7th frame): trotting along at Lil's heels to the
   Toad at 6 PM, she gets near Tituba (BELLA_SPOOK), turns tail and hurries there (BELLA_FLEE,
   BELLA_RT.fled). Once Tituba's joined the party she walks slowly back to the door (BELLA_BACK)
   and waits as usual. Kaitlyn arriving in town finds her already where she's headed. */
const BELLA_HIDE={x:666,y:252};                 /* town px: behind Raisin Brands */
const BELLA_SPOOK=64, BELLA_FLEE_SP=0.14, BELLA_BACK_SP=0.028;          /* px; world px per ms */
/* the way round the buildings between the Toad's door and her hiding place */
const BELLA_PATH=[[TITU_TOWN.x,TITU_TOWN.y],[440,190],[470,240],[590,282],[606,262],[640,248],[BELLA_HIDE.x,BELLA_HIDE.y]];
const bellaInBar=()=>typeof raisinHell==='function'&&raisinHell();      /* (Lil's Raisin Hell party, the Harvest Fair's night, lets her in: 97-festivals.js) */
const tituThere=()=>{ const t=tituStage(); return (t==='stray'||t==='aloof')&&!!friendHere('tituba'); };
/* away from Lil in town: 'hide' (from Tituba) or 'door' (waiting for Lil), else null */
function bellaOut(){
  const s=folkSeg(FOLK_BY_NAME.Lil); if(!s) return null;
  const F=FOLK_BY_NAME.Lil, inBar=(s.place==='bar'||s.place==='town'&&s.route&&!doorFade(F,s,routeLen(s.route))&&!!F.sched.find(q=>Math.abs(q.t0-s.t1)<0.01&&q.place==='bar'))&&!bellaInBar(), titu=tituThere();      /* (gone in at its door already) */
  if(titu&&(inBar||BELLA_RT.fled===G.day)) return 'hide';
  return inBar?'door':null;
}
/* where she is, away from Lil: on her way along BELLA_PATH (R.path: the points still to go),
   or there, waiting. Snapped there if Kaitlyn's only just come (R.seen: the game time she was
   last updated in town; the clock stands still in talks and menus, so those don't count). */
const bellaNow=()=>G.day*1e4+G.clock;
function bellaWaiting(o){
  const R=BELLA_RT, P=o==='hide'?BELLA_HIDE:TITU_TOWN;
  if(R.place!=='town'||bellaNow()-(R.seen||0)>2){ R.place='town'; R.x=P.x; R.y=P.y; R.path=null; R.apart=o; R.seen=bellaNow(); }
  if(R.apart!==o){ R.apart=o; R.path=bellaRoute(R,o); }
  const there=!R.path||!R.path.length;
  return Object.assign(BELLA,{x:R.x,y:R.y,dir:R.dir,walkD:R.walkD,moving:!there,face:there?o==='door':R.face,waiting:there?o:null,pose:there?{kind:'attack',f:o==='door'?1:6}:null});
}
/* the rest of BELLA_PATH from the point nearest her, toward 'hide' or 'door' */
function bellaRoute(R,o){
  const W=o==='hide'?BELLA_PATH:BELLA_PATH.slice().reverse();
  let n=0, d=1e9; W.forEach(([x,y],i)=>{ const e=Math.hypot(x-R.x,y-R.y); if(e<d){ d=e; n=i; } });
  return W.slice(n);
}
function bellaGoes(R,dt){
  const o=R.apart, sp=o==='hide'?BELLA_FLEE_SP:BELLA_BACK_SP;
  let st=sp*dt;
  while(R.path&&R.path.length&&st>0){ const [tx,ty]=R.path[0], dx=tx-R.x, dy=ty-R.y, d=Math.hypot(dx,dy);
    if(d<=st){ R.x=tx; R.y=ty; st-=d; R.path.shift(); }
    else { R.x+=dx/d*st; R.y+=dy/d*st; bellaTurn(R,dx,dy,dt); R.moving=true; st=0; } }
  R.walkD+=sp*dt*bellaPace(sp); if(!R.path||!R.path.length) R.moving=false;
}
/* her lines while she waits (personLines, 19-tiny.js); hiding, not a sound (bellaVoice hears none) */
const BELLA_WAIT={
  door:["*whines at the Tipsy Toad's door*","*paws at the door, then looks up at you with big, sad eyes and whines*",
        "*lies down on the step with her nose to the gap under the door. A tiny whine.*"],
  hide:["*shivers silently behind the stall. She won't take her eyes off the cat.*",
        "*She's trembling all over, but she doesn't make a sound. Something out there has her spooked.*"]};
const bellaWaitLines=o=>{ const L=BELLA_WAIT[o], n=(G.daily.bellaN=(G.daily.bellaN||0)+1); t=L[(G.day+n)%L.length], f=folkMood('Bella',t); return [f?{text:t,face:f}:t]; };
/* whining at the door now and then while Kaitlyn's near enough to hear */
let bellaWhineT=3000;
function bellaWhines(dt){
  if(G.area!=='town'||G.scene!=='world'||bellaOut()!=='door'||BELLA.waiting!=='door') return;
  if(Math.hypot(G.player.x-TITU_TOWN.x,G.player.y-TITU_TOWN.y)>150) return;
  if((bellaWhineT-=dt)>0) return;
  bellaWhineT=rnd(5000,10000);
  if(!(sfxAt('bella_whine',0.6)>0)) whineSound();
}
function bellaHere(key,lil){
  const R=BELLA_RT; BELLA.waiting=null; BELLA.pose=null; R.apart=null; R.path=null;
  /* at Lil's side when Kaitlyn's only just come (or she's somehow far off); else she runs to catch up */
  if(R.place!==key||bellaNow()-(R.seen||0)>2||Math.hypot(R.x-lil.x,R.y-lil.y)>260){ R.place=key; R.x=lil.x+14; R.y=lil.y+6; R.tx=null; R.wait=rnd(800,2500); R.moving=false; R.seen=bellaNow(); }
  BELLA.x=R.x; BELLA.y=R.y; BELLA.moving=R.moving; BELLA.face=R.face; BELLA.dir=R.dir; BELLA.walkD=R.walkD;
  if(G.area===key&&!lil.moving&&kaitNear(R.x,R.y)&&!lifePetSpot()){ BELLA.moving=false; BELLA.face=G.player.x>R.x; BELLA.dir=R.dir=dirFromVec(G.player.x-R.x,G.player.y+9-R.y); }
  return BELLA;
}
function updateBella(dt){
  bellaWhines(dt);
  const R=BELLA_RT;
  if(G.area==='town'&&bellaOut()){ if(R.place==='town') R.seen=bellaNow(); bellaGoes(R,dt); return; }   /* (away from Lil) */
  const F=FOLK_BY_NAME.Lil, s=folkSeg(F); if(!s||s.place!==G.area) return;
  const lil=F.obj; if(R.place!==G.area) return;
  R.seen=bellaNow();
  if(G.area==='town'){ const T=tituThere()&&friendHere('tituba');                     /* (too near Tituba: off she runs) */
    if(T&&Math.hypot(R.x-T.x,R.y-T.y)<BELLA_SPOOK){ R.fled=G.day; return; } }
  if(!lil.moving&&kaitNear(R.x,R.y)&&!lifePetSpot()){ R.moving=false; return; }                      /* (stopping to look at Kaitlyn, unless Lil's walking on) */
  let tx, ty, sp; const pet=lifePetSpot();                                             /* (over to be petted: 80-village-life.js) */
  if(pet){ tx=pet.x; ty=pet.y; sp=0.075; R.tx=null; R.wait=900; }
  else if(lil.moving){ const a=((lil.dir??4)&7)*Math.PI/4;                     /* at her heels */
    tx=lil.x-Math.sin(a)*15+Math.cos(a)*6; ty=lil.y+Math.cos(a)*10+4; R.tx=null; R.wait=rnd(600,1800);
    sp=Math.min(0.16,0.02+Math.hypot(tx-R.x,ty-R.y)*0.004); }
  else { if(R.wait>0){ R.wait-=dt; R.moving=false; return; }
    if(R.tx==null){ for(let i=0;i<12;i++){ const a=Math.random()*TAU, r=8+Math.random()*(BELLA_NEAR-8), x=lil.x+Math.cos(a)*r, y=lil.y+4+Math.sin(a)*r*0.6;
        if(!placeSolidIn(G.area,x,y)){ R.tx=x; R.ty=y; break; } }
      if(R.tx==null){ R.wait=1500; return; } }
    tx=R.tx; ty=R.ty; sp=0.055; }
  const dx=tx-R.x, dy=ty-R.y, d=Math.hypot(dx,dy), st=sp*dt;
  if(d<=Math.max(st,1.5)){ R.moving=false; if(pet){ R.face=false; R.dir=6; } if(!lil.moving){ R.tx=null; R.wait=rnd(1500,6000); } return; }
  R.x+=dx/d*st; R.y+=dy/d*st; R.walkD+=st*bellaPace(sp); bellaTurn(R,dx,dy,dt); R.moving=true;
}
/* her shadow: a soft patch indoors, else like the pests' */
/* the frame she's in on her own sheet, or null: waiting outside the Toad or hiding she's in the pest's attack, as before, and so she is till it's loaded */
function bellaFrame(p){ if(p.pose||!bellaMapImg()) return null; const row=BELLA_MAP.rows[(p.moving?'walk_':'idle_')+DIZ_DIRS[(p.dir??(p.face?2:6))&7]]; return row[p.moving?Math.floor(((p.walkD||0)/(BELLA_STRIDE*placeKait(p.y))%1+1)%1*row.length):folkIdleAt(row.length,3331)]; }
const BELLA_K=()=>BELLA_H/BELLA_MAP.h/WORLD_ZOOM/SC;
function bellaShadow(c,p,x,y,s){ if(shSkip(c)) return; if(bellaFrame(p)){ dizzyShade(c,{pose:'stand',dir:(p.dir??(p.face?2:6))&7},x,y,BELLA_K()*s*0.92,!!curPlace().room,false); return; } const walk=enemyAnim('woo','walk'), pose=p.pose&&enemyAnim('woo',p.pose.kind)?p.pose:walk?(p.moving?{kind:'walk',t:G.t}:{kind:'stance',t:G.t}):null, k=0.36*BELLA_S*s;
  if(curPlace().room){ c.save(); c.globalAlpha=Math.min(1,0.22*shK(c)); c.fillStyle='#000'; c.beginPath(); c.ellipse(x,y,6*BELLA_S*s,2*BELLA_S*s,0,0,TAU); c.fill(); c.restore(); }
  else groundShadow(c,g=>{ if(p.face) g.scale(-1,1); drawEnemyArt(g,'woo',0,0,k,pose); },x,y,6*BELLA_S*s); }
/* drawn like a pest on the map, smaller; s: the place's size for her */
function drawBella(c,p,x,y,s){
  const walk=enemyAnim('woo','walk'), pose=p.pose&&enemyAnim('woo',p.pose.kind)?p.pose:walk?(p.moving?{kind:'walk',t:G.t}:{kind:'stance',t:G.t}):null, k=0.36*BELLA_S*s;
  if(p.waiting==='hide') x+=Math.sin(G.t/24)*0.45*s;                   /* (shivering) */
  bellaShadow(c,p,x,y,s); const F=bellaFrame(p);
  if(F){ const [sx,sy,w,h,ox,oy]=F, k=BELLA_K()*s; c.save(); c.translate(x,y); c.scale(k,k); c.imageSmoothingEnabled=true; c.drawImage(IMG_BELLA_MAP,sx,sy,w,h,ox,oy,w,h); c.restore(); return; }
  c.save(); c.translate(x,y);
  if(p.face) c.scale(-1,1);                                   /* (her art faces left) */
  drawEnemyArt(c,'woo',0,0,k,pose); c.restore();
}
/* her sounds: a recording if there is one (sfx/bella bark.wav, bella whine.wav, bella tilt.wav),
   made-up ones until then */
function bellaVoice(text){
  const has=k=>typeof SOUNDS!=='undefined'&&SOUNDS[k];
  if(/yap|bark|arf|woof/i.test(text)){ if(sfxAt('bella_bark')>0) return 1;
    const n=Math.min(3,(text.match(/yap|bark|arf|woof/gi)||[1]).length); for(let i=0;i<n;i++) yapSound(i*0.16); return; }
  if(/whine|whimper/i.test(text)){ if(sfxAt('bella_whine')>0) return 1; return whineSound(); }
  if(/growl/i.test(text)) return sfxAt('bella_growl');
  if(/tilt/i.test(text)){ if(sfxAt('bella_tilt')>0) return 1; return chirpSound(); }
  if(/sneez/i.test(text)) return sneezeSound();
  if(/yawn/i.test(text)) return whineSound(true);
}
function yapSound(at){ sndN++; if(!AC) return; const t=AC.currentTime+(at||0);
  const o=AC.createOscillator(), f=AC.createBiquadFilter(), g=AC.createGain(); o.type='sawtooth';
  o.frequency.setValueAtTime(1150,t); o.frequency.exponentialRampToValueAtTime(600,t+0.085);
  f.type='bandpass'; f.frequency.value=1500; f.Q.value=1.3;
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.32,t+0.008); g.gain.exponentialRampToValueAtTime(0.0001,t+0.11);
  o.connect(f); f.connect(g); g.connect(fxOut()); o.start(t); o.stop(t+0.13); }
function whineSound(yawn){ sndN++; if(!AC) return; const t=AC.currentTime, L=yawn?0.7:0.6;
  const o=AC.createOscillator(), v=AC.createOscillator(), vg=AC.createGain(), g=AC.createGain(); o.type='sine';
  o.frequency.setValueCurveAtTime(yawn?[900,1150,700,420]:[760,1250,1100,900],t,L);
  v.frequency.value=7; vg.gain.value=yawn?10:35; v.connect(vg); vg.connect(o.frequency);
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.13,t+0.06); g.gain.setValueAtTime(0.13,t+L-0.15); g.gain.exponentialRampToValueAtTime(0.0001,t+L);
  o.connect(g); g.connect(fxOut()); o.start(t); v.start(t); o.stop(t+L+0.02); v.stop(t+L+0.02); }
function chirpSound(){ sndN++; if(!AC) return; const t=AC.currentTime, o=AC.createOscillator(), g=AC.createGain(); o.type='sine';
  o.frequency.setValueAtTime(520,t); o.frequency.exponentialRampToValueAtTime(860,t+0.17);
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.12,t+0.03); g.gain.exponentialRampToValueAtTime(0.0001,t+0.2);
  o.connect(g); g.connect(fxOut()); o.start(t); o.stop(t+0.22); }
function sneezeSound(){ sndN++; if(!AC||typeof noiseBuf==='undefined'||!noiseBuf) return; const t=AC.currentTime+0.12;
  chirpSound(); const nz=AC.createBufferSource(), f=AC.createBiquadFilter(), g=AC.createGain(); nz.buffer=noiseBuf;
  f.type='bandpass'; f.frequency.value=2600; f.Q.value=0.9;
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.3,t+0.01); g.gain.exponentialRampToValueAtTime(0.0001,t+0.14);
  nz.connect(f); f.connect(g); g.connect(fxOut()); nz.start(t); nz.stop(t+0.16); }
/* pottering about their spot: a few steps somewhere near it, a rest, again */
function updateFolk(dt){
  folkHere(G.area); const life=!openingOn()&&!endingOn(); if(life){ lifeTick(dt); panamaTick(dt); }      /* (what they get up to: 80-village-life.js) */
  for(const F of FOLK_PEOPLE){
    const s=folkSeg(F); if(!s||s.route||s.place!==G.area) continue;
    if(s.life){ if(life) lifeMove(F,s,dt); continue; }
    if(!s.wander) continue; const rt=F.rt;
    if(talkingTo(F.name)){ rt.moving=false; continue; }
    if(rt.wait>0){ rt.wait-=dt; rt.moving=false; continue; }
    if(!rt.tx){ for(let i=0;i<12;i++){ const a=Math.random()*TAU, r=Math.random()*s.wander, x=s.at[0]+Math.cos(a)*r, y=s.at[1]+Math.sin(a)*r*0.7;
        if(!placeSolidIn(G.area,x,y)){ rt.tx=x; rt.ty=y; break; } }
      if(!rt.tx){ rt.wait=2000; continue; } }
    const dx=rt.tx-rt.x, dy=rt.ty-rt.y, d=Math.hypot(dx,dy), st=FOLK_WALK*dt;
    if(d<=st){ rt.x=rt.tx; rt.y=rt.ty; rt.tx=null; rt.wait=rnd(2500,7000); rt.moving=false;
      if(Math.random()<0.6) rt.dir=s.dir??4; }                              /* back to facing their usual way */
    else { rt.x+=dx/d*st; rt.y+=dy/d*st; rt.dist=(rt.dist||0)+st; rt.dir=dirFromVec(dx,dy); rt.moving=true; }
  }
  folkHere(G.area); updateBella(dt);
}
/* ---------- drawing ---------- */
const FOLK_SHEET={};
function folkSheet(id){
  const A=typeof FOLK_ART!=='undefined'&&FOLK_ART[id]; if(!A) return null;
  let S=FOLK_SHEET[id];
  if(!S){ const im=new Image(); S=FOLK_SHEET[id]={im,ready:false};
    im.onload=()=>{ const ok=()=>{ S.ready=true; }; (im.decode?im.decode():Promise.resolve()).catch(()=>{}).then(()=>{ cutSheet(im,Object.values(A.rows)); ok(); }); setTimeout(ok,1500); }; fetchImg(A.img,im); }   /* (a tab behind another never finishes unpacking: a place mustn't wait on it) */
  S.used=performance.now(); return S.ready?S.im:null;
}
/* Their sheets are cut into rows (cutSheet, 00-core.js): with everyone out for carols whole ones came to 210 MB, more than a browser keeps unpacked, and were
   unpacked again in the middle of a frame, 0.5 to 1.5 s, as anyone went from running to walking to standing (the user, Dec 24: 3 FPS by the fountain). */
/* (so they're let go here: those nobody's drawn for a minute, as she sets off somewhere) */
const FOLK_KEEP=60000;
placeRelease=(was=>function(){ was.apply(this,arguments); for(const id in FOLK_SHEET){ const S=FOLK_SHEET[id]; if(S.ready&&performance.now()-S.used>FOLK_KEEP){ if(S.im._free) S.im._free(); delete FOLK_SHEET[id]; } } })(placeRelease);
/* the sheets of whoever's in a place now (asked for as she sets off for it: goTo, 17-places.js); nobody's drawn as a plain
   figure while theirs is still coming */
let folkReady=key=>FOLK_PEOPLE.map(F=>{ const s=folkSeg(F); if(!s||s.place!==key) return true; portraitImg(F.name.toLowerCase()); if(typeof folkActs==='function') folkActs(F.art); return !!folkSheet(F.art); }).every(Boolean);
const FOLK_DIRS=['up','northeast','east','southeast','down','southwest','west','northwest'];
/* how tall one is drawn, in the place's px before K (for their name tag) */
const folkTall=p=>FOLK_ART[p.art]?FOLK_ART[p.art].h/SC:36;
/* one of them standing on x,y (feet), K their size here like hers; false until their sheet's in */
/* Their steps keep pace with how far they go (walkD): one row of their walk (a stride, two
   steps) carries them as far as Kaitlyn's stride does her (WALK_SPEED x WALK_CYCLE), as much
   farther as they're taller (FOLK_ART's h against her 165), FOLK_STRIDE times that for a
   kind of move (Chason's high-stepping run: run_<dir>, while his route says run). */
const FOLK_STRIDE={walk:1,run:1.3};
const folkStride=(p,kind)=>WALK_SPEED*WALK_CYCLE*(FOLK_ART[p.art].h/165)*(FOLK_STRIDE[kind]||1)*(curPlace().room?placeKait(p.y):1);
/* someone's frames with an umbrella that way, or the nearest way there are any for (an eighth of a turn off at most standing, a quarter walking) */
const umbRow=(A,moving,d)=>{ for(const k of moving?[0,1,-1,2,-2]:[0,1,-1]){ const key=(moving?'umbwalk_':'umbidle_')+FOLK_DIRS[(d+k+8)&7]; if(A.rows[key]){ folkRow=key; return A.rows[key]; } } return null; };
let folkRow='';      /* (which of their rows folkFrame last gave: folkShadow) */
function folkFrame(p){ const A=typeof FOLK_ART!=='undefined'&&FOLK_ART[p.art], im=A&&folkSheet(p.art); if(!im) return null;
  const dir=FOLK_DIRS[(p.dir??4)&7], kind=p.moving?(p.run&&A.rows['run_'+dir]?'run':'walk'):'idle', wet=p.umbrella&&umbRow(A,p.moving,p.dir??4);       /* (holding an umbrella, once those are drawn: 48-opening.js) */
  const row=wet||A.rows[kind+'_'+dir]||A.rows.idle_down; if(!wet) folkRow='idle_'+dir;
  const ar=!p.moving&&!wet&&(p.act||p.gest||p.busk)&&lifeFrame(p,A,im); if(ar) return ar;        /* (busy with something, or talking to someone, from a sheet of its own: 80-village-life.js) */
  if(p.gest&&!p.moving&&!wet) return [im,...row[Math.floor((G.t-p.gest)/95)%row.length]];                      /* (talking to someone: LIFE.talk) */
  if(wet&&!p.moving) return [im,...row[0]];           /* (under an umbrella they stand quite still: the user, Dec 24) */
  const i=p.moving?Math.floor((p.walkD||0)/folkStride(p,kind)*row.length)%row.length:folkIdleAt(row.length,(p.art||'').length*977+(p.x*7|0),IDLE_BACK[p.art]);
  return [im,...row[i]]; }
/* standing about: their idle once through at FOLK_IDLE.ms a frame, then still on its first frame for a while (FOLK_IDLE.rest, a little
   different for each of them), so they don't breathe and shrug non-stop (the user, Dec 21: it went round every 1.2 s) */
const FOLK_IDLE={ms:120,rest:[2600,5600]}, IDLE_BACK={dracula:1,ruby:1};      /* (back: there and back again, for those whose last frame isn't near their first) */
function folkIdleAt(n,seed,back){ const m=back?2*n-2:n, go=m*FOLK_IDLE.ms, rest=FOLK_IDLE.rest[0]+(Math.abs(seed)%997)/997*(FOLK_IDLE.rest[1]-FOLK_IDLE.rest[0]), q=(G.t+Math.abs(seed)*13)%(go+rest);
  return q<go?back?pingPong(Math.floor(q/FOLK_IDLE.ms),n):Math.floor(q/FOLK_IDLE.ms):0; }
function folkShadow(c,p,x,y,K){ const F0=folkFrame(p); if(!F0) return false; const [im,sx,sy,w,h,ox,oy]=F0, T=!p.moving&&!p.seated&&typeof FOLK_FEET!=='undefined'&&FOLK_FEET[p.art], feet=T&&T[folkRow]||null;      /* (standing still: laid from both their feet) */
  if(p.fade!==undefined&&p.fade<1){ c.save(); c.globalAlpha*=p.fade; spriteShadow(c,im,sx,sy,w,h,ox,oy,x,y,K/SC,!!curPlace().room,0,feet); c.restore(); return true; }
  spriteShadow(c,im,sx,sy,w,h,ox,oy,x,y,K/SC,!!curPlace().room,0,feet); return true; }       /* (cast like hers: 14-daytime.js) */
function drawFolk(c,p,x,y,K){
  const F0=folkFrame(p); if(!F0) return false; const [im,sx,sy,w,h,ox,oy]=F0;
  folkShadow(c,p,x,y,K);
  c.save(); c.translate(x,y); if(p.fade!==undefined) c.globalAlpha*=p.fade;      /* (fading out behind a counter and in beside it: COUNTER_HOP) */
  c.scale(K/SC,K/SC); c.imageSmoothingEnabled=true; c.drawImage(im,sx,sy,w,h,ox,oy,w,h);
  c.restore();
  if(hlDrawing) return true;
  if(p.busk) drawBuskNotes(c,p,x,y,K);
  if(p.sleepy&&!p.act&&folkDozing(p)){ c.save(); c.textAlign='center';                 /* (beside his head, clear of his name) */
    for(let j=0;j<3;j++){ const q=((G.t/1400)+j/3)%1; c.globalAlpha=Math.sin(q*Math.PI)*0.9;
      c.font='bold '+((5+q*3)*K)+'px '+FONT; c.fillStyle='rgba(20,30,60,.6)';
      const zx=x+(9+q*12)*K, zy=y-(folkTall(p)-8+q*12)*K;
      c.fillText(j%2?'Z':'z',zx+0.5,zy+0.5); c.fillStyle='#eef4ff'; c.fillText(j%2?'Z':'z',zx,zy); }
    c.restore(); }
  return true;
}
/* Scooter busking: notes rising from his dobro and drifting off (his songs: SCOOTER_SONGS, 80-village-life.js) */
function drawBuskNotes(c,p,x,y,K){
  c.save(); c.textAlign='center';
  for(let j=0;j<4;j++){ const q=((G.t/2200)+j/4)%1, sway=Math.sin((q*3+j)*2.1)*5;
    c.globalAlpha=Math.sin(q*Math.PI)*0.95; c.font='bold '+((12+q*4)*K)+'px '+FONT;
    const nx=x+(6+sway+(j%2?6:-4))*K, ny=y-(folkTall(p)*0.45+q*26)*K, ch=j%2?'♪':'♫';
    c.fillStyle='rgba(30,20,10,.55)'; c.fillText(ch,nx+0.6,ny+0.6); c.fillStyle=j%2?'#ffe9a0':'#bfe3ff'; c.fillText(ch,nx,ny); }
  c.restore();
}
/* Doc nods off by day, now and then, when no one's talking to him */
const folkDozing=p=>G.clock>=9*60&&G.clock<17*60&&!p.moving&&!talkingTo(p.name)&&Math.floor(G.t/9000)%3!==0;

/* ---------- what they say ----------
   Each: hello (the first time they meet), and lines: a string, or {t: one or more lines,
   if: when it fits, hearts: at least that many, now: said first when it fits} */
const atBar=()=>G.area==='bar', evening=()=>G.clock>=20*60, morning=()=>G.clock<11*60;
/* at their own counter or stall right now (their day's part with a shop, where she is) */
const atWork=n=>{ const s=folkSeg(FOLK_BY_NAME[n]); return !!(s&&s.shop&&s.place===G.area); };
/* Bella beside Lil (not shut out of the Tipsy Toad) */
const bellaBy=()=>!atBar()||bellaInBar();
const rainy=()=>{ const w=typeof wxOf==='function'&&wxOf(G.day); return w==='rain'||w==='storm'; };
const FOLK_TALK={
  /* (hello: words, or a function giving them by where they meet: folkLines) */
  "Lil":{hello:()=>atWork('Lil')?["Welcome to Raisin Brands! I'm Lillian Raisin, Lil for short.",
      "I know it looks like a yard sale. It's not. Everything has a place, and I know where every place is. Buy, sell, browse. Just don't rearrange."]
      :["Hi! I'm Lillian Raisin, Lil for short. I run Raisin Brands, the stall on the plaza.",
        "It looks like a yard sale. It's not. Come by in the day and see for yourself. Buy, sell, browse. Just don't rearrange."],
    lines:[
      {t:"Morning! Early bird gets first pick of the junk. That's you. The early bird, not the junk.",if:()=>atWork('Lil')&&morning()},
      {t:"Every shelf here is sorted. By category, then by color, then by how much I like it.",if:()=>atWork('Lil')},
      {t:"If you move that teapot, I will know. I will always know.",if:()=>atWork('Lil')},
      "Water in the morning, not at night. Wet leaves overnight are a party for fungus.",
      "Pine straw off the mountain makes great mulch. Or a good bird's nest.",
      "Muscadines love a big sunny spot, like where you'd plant a tree. Oooh, and they're SO tasty. Especially if you dehydrate the smallest ones.",
      "Bella chewed through three tennis balls this week. She's either teething or she thinks she's a raccoon.",
      {t:["Bella once brought me a couple carrots she dug up. Isn't she so smart, finding carrots out in the wild?","What, you're missing some carrots? Crazy coincidence!"]},
      {t:["People keep saying my Bella looks just like that Tricky Woo menace. Look at this face. Is that a menace?","Bella is a lady. She has never dug up a single garden, or bitten a single neighbor.","Except Doc. And Cap'n. And I guess Phil, just a couple times."],if:bellaBy},
      {t:"Bella, leave the nice gardener's boots alone. She's not a chew toy.",if:bellaBy},
      "If Cap'n tracks his bare feet through my shop one more time, I'm charging him a mopping fee.",
      "Doc came by looking for an old X-ray light box. Of course I had one. Shelf four, between the lamps and the other lamps.",
      "You know what? I was having a great day. Then someone asked if my stuff was free! As IF...",
      {t:"Coffee first. Then I'm a delight. Before coffee, I'm a raisin.",if:morning},
      {t:"Rain's great for the garden and terrible for cardboard boxes. Guess which one I have more of.",if:rainy},
      {t:"Chason tried to give me a honey bun. Way too sweet. My teeth hurt just looking at it.",hearts:1},
      {t:["Wait. You fought a little white dog? Curly fur, fancy collar, very naughty?","Bella's been right here with me all day. Haven't you, Bella? ...Why are your paws so muddy today?"],if:()=>knowBeast('woo')&&bellaBy()},
      {t:"Doc's out tonight! Took me three weeks to get him away from his X-rays. Be nice to him. He's weird and probably autistic.",if:()=>atBar()&&docOut()&&(docStay()||G.clock<21*60)},
      {t:["Raisin Hell's coming up this fall! My party at the Tipsy Toad. Five free drinks each.","You're coming. That wasn't a question."],if:()=>season()==='fall'||season()==='summer'},
      {t:"Phillip makes the best toddy in Sweetbay. And he has such... strong forearms. For pouring. Never mind.",hearts:2},
      {t:["Don't tell Phillip I'm here for the company.","I'm here for the drinks. Mostly. ...Is my hair okay?"],if:atBar,now:true},
      {t:"Cap'n just put his feet up on the table. His BARE feet. On the TABLE. Where PEOPLE EAT.",if:atBar},
      {t:"Ugh, look at Cap'n...is that a chum stain on his pants?",if:atBar},
      {t:"My poor Bella's stuck out there on the step. No dogs in the Toad, he says. Rules are rules, he says. Hmph!",if:()=>atBar()&&!bellaInBar()},
      {t:"Prices are handwritten. Haggling is not allowed. Okay, a little. If I like you.",if:()=>atWork('Lil')},
      "Dehydrated muscadines! Try one. Nature's candy, wrinkled to perfection. Raisins are a family tradition.",
      "Cap'n tried to sell me his old flip-flops yesterday. As \"antiques.\" They were both left feet.",
      "Doc owes me for three lamps. He says he'll pay me \"after the backlog.\" The backlog is eternal.",
      {t:"Chason jogged past my stall six times this morning. Shirtless. Some of us are trying to sort spoons.",if:morning},
      {t:"Fall's the best time for junk. Everyone cleans out their sheds before winter. Their trash, my treasure, your purchase.",if:()=>season()==='fall'},
      {t:"Winter's slow, so I re-sort everything. Last year I tried sorting by smell. Never again.",if:()=>season()==='winter'},
      {t:"Is that cat of yours coming into town? Warn me first. Bella needs time to prepare emotionally.",if:()=>G.story.titu==='joined'},
      {t:"You put things back where you found them. Hardly anyone does that. I noticed. I always notice.",hearts:1},
      {t:"Before Phillip comes back over... does this lipstick say \"just stopped by\" or \"trying too hard\"? Don't answer that.",if:atBar,hearts:2},
      {t:["Can I tell you something? Phillip wrote my name on a coaster once. \"Lil.\" Just my name.","I kept it. It's on shelf one. It's not for sale. Don't ask."],hearts:3},
      {t:["Okay. FINE. Maybe Bella dug up a few gardens. And maybe a couple of them were yours.","She's a dog! Digging is her cardio. ...I'll give you a discount. A small one."],hearts:4},
      {t:"I made you something. It's a shelf label that says \"Kaitlyn.\" You get your own shelf now. Nobody gets a shelf.",hearts:5}]},
  "Chason":{hello:()=>[atWork('Chason')?"Hey hey! Welcome to Big Bro's Bistro! I'm Chef Chason Huge. Feel free to call me Chason, or Big Bro."
                                       :"Hey hey! I'm Chef Chason. I run Big Bro's Bistro, the café on the plaza. Feel free to call me Chason, or Big Bro.",
      "So the garden's yours now. Excellent. Bring me your best veggies and I'll make something that'll make you cry. Happy tears."],
    lines:[
      "Protein, carbs and something green. That's the secret to everything. Well, that and squats.",
      {t:"You look tired. Eat something. No, a real something. Sit.",if:()=>atWork('Chason')},
      "Fresh flounder with a squeeze of satsuma? Chef's kiss. I literally kiss my fingers. Mwah.",
      "Avocado on toast, salads, smoothies. I'd put it on cereal if people let me.",
      ["So I'm rereading Moby-Dick, right? And it hits me: Ahab's whole problem was he never ate a proper breakfast.","And, well...I know how it feels to be a white whale. Then I started lifting."],
      "\"'Tis an ill cook that cannot lick his own fingers.\" Shakespeare. Good guy. Benched 300.",
      {t:"Oh look, it's the flute virtuoso. Play me something while I chop. Something with a good tempo for dicing.",if:()=>atWork('Chason')},
      "Who keeps dropping Stolen Fries in my bistro? Only 3 possibilities: seagulls, Cap'n, or the seagulls that follow Cap'n.",
      "Cap'n eats like a garbage disposal. I love feeding him. Zero complaints. Also zero standards.",
      "Catch me a salmon this fall and I'll make you something worth the trouble.",
      "You gotta eat huge to get huge.",
      {t:"Squash season is the best season. Don't tell the other seasons.",if:()=>season()==='summer'||season()==='fall'},
      {t:["Can't talk, morning run! Two more laps!","...Okay, I can talk a little. Stretch your calves. Hydrate. Okay, bye!"],if:()=>G.area==='town'&&G.clock<7*60+36,now:true},
      {t:"Just stretching before the doors open. Hamstrings don't stretch themselves, sis.",if:()=>G.area==='town'&&G.clock>=7*60+36&&G.clock<8*60,now:true},
      {t:"You know, you remind me of my little sister. She never ate breakfast. Eat breakfast.",hearts:2},
      {t:["Soda water for me, thanks. Gotta keep this temple clean.","Phil keeps trying to sneak me a mead. Fill up someone else's stein, bro."],if:atBar,now:true},
      {t:"Early night for me. Big day tomorrow. Huge day.",if:atBar},
      "Never skip leg day. You don't want to be a big pair of shoulders walking around on toothpicks.",
      "Six eggs every morning. Yolks too. Doc says that's \"a lot of eggs.\" Doc eats out of a vending machine.",
      "Fun fact: a tuna can swim forty miles an hour. Know why? Protein.",
      ["Hamlet asked, \"To be, or not to be?\"","I ask: to bulk, or to cut? That is the question. ...It's bulk. It's always bulk."],
      {t:"Cap'n tried to pay for lunch with a fish. A raw one. From his pocket. ...I took it. It was a really good fish.",if:()=>atWork('Chason')},
      {t:"Cold out there! Perfect weather for a big bowl of chowder and some heavy deadlifts.",if:()=>season()==='winter'},
      {t:"Rain day means indoor workout. Bicep curls with the stockpots. Twenty reps each, sis.",if:rainy},
      {t:"You've been eating breakfast, haven't you? I can tell. You've got that breakfast glow.",hearts:1},
      {t:"Doc says my muscles are \"pathologically enlarged, causing organ impingement.\" Sweetest thing anyone's ever said to me.",hearts:2},
      {t:["Want to know a secret? I used to be the biggest guy in town. The other kind of big.","Couldn't get up the mountain trail without stopping four times. Now it's my warm-up. Don't let anybody tell you you can't change."],hearts:3},
      {t:"I named a smoothie after you. Kale, blueberries, a scoop of protein, and a flute-shaped straw. I had to make the straw.",hearts:4},
      {t:["I don't say this to many people, but... you're family now. Little sis.","Which means I'm gonna keep making you eat breakfast. Forever. Sorry, that's the deal."],hearts:5}]},
  "Cap'n":{hello:["'Sup, googan? Cap'n Dolph Chumgrin. I run Chumgrinders, where you can meet all your bait and tackle needs.",
      "Don't mind the feet. Shoes are just little prisons for your toes."],
    lines:[
      "Here's a secret: chum the water so they bite quick, AND put live bait on the hook for the big ones.",
      "Catfish bite after dark. Bring patience. And a big hot load of chum.",
      "Salmon run in the fall, tarpon in the summer. Fish keep a calendar, same as you. What day is it, by the way?",
      "Upgrade your rod and reel if you want to catch a big one. Luckily, I happen to sell rods and reels.",
      "Different season, different fish. Try the pond again when the leaves change.",
      "Ever eaten a fish eyeball? Tastes like the ocean, mixed with a regular eyeball.",
      "I'll eat anything once. Twice if it's free, or comes back up.",
      "Found a fry in my pocket from... last week? Still good.",
      "Lil says my feet are \"a public health issue.\" I say I'm just weeding out the weaklings.",
      "Big Bro's chowder is the best thing in this town. After Chef Chason's biceps. Get 'em, king.",
      "Flip-flops? Those are for weddings and funerals. I own one nice pair.",
      "Lavender latte? Coffee should taste like it came from the bilge pump. Shocks you awake.",
      "Hey flute girl. You can tune a piano, but you can't tune a fish!",
      ["What do you call a fish with no guts? Lunch. I gutted forty this morning.","Want to guess what was in number thirty-nine? Here, I've still got the stomach, just give it a squeeze."],
      ["Doc says I've got the bones of a man half my age.","I told him they're for shark bait! Why's everyone looking at me like that?"],
      {t:["You've got the calves of a deckhand, you know that? Great for hauling buckets.","I wonder what you're hiding under those shoes. Somewhere, Lil is glaring at me. I can feel it."],hearts:1},
      {t:"Caught a dolphin once. Huh, mahi-mahi? Yeah, I caught loads of them too.",hearts:1},
      {t:["Is a tarpon good to eat? Oh yeah, great eating fish.","They're illegal to keep, and they taste bad, mostly bones and scales. But they have a lot of volume, can feed you all week."],hearts:1},
      {t:"Well, aren't you a sight for sore eyes. Mine are always sore. Salt water.",hearts:2},
      {t:"Pond's iced up round the edges. Cast for the middle. Tell me a fish story, I'm dying here.",if:()=>season()==='winter'},
      {t:"Barefoot season! ...Every season's barefoot season.",if:()=>G.area==='town'},
      {t:["Phil! Another round, and whatever's in that pot. I don't need to know.","Want a fry? Found it on the way over. Still warm, from being in my pocket.","What do you say you have a couple drinks, and slip off those shoes?"],if:atBar,now:true},
      "Rule of the water, googan: a slack line loses the fish. Too tight loses the lure. You gotta find the sweet spot.",
      "Never trust a fish that looks happy to see you.",
      "Croakers make a noise when you pull 'em out. Sounds like a frog, tastes like a fish. Not that frogs taste bad.",
      "Octopuses taste with their arms. Imagine tasting with your feet. ...I've imagined it. A lot.",
      {t:"Chason runs right past my shop every morning. Seven laps. I count 'em. For safety reasons.",if:morning},
      {t:"Rotten weather? Perfect! Fish bite best when nobody's out there to see it.",if:rainy},
      {t:"That cat of yours still owes me for three catfish heads. Tell her Cap'n says hi. She'll ignore it. Classy dame.",if:()=>G.story.titu==='joined'},
      {t:"Here, take a little chum for the road. Put it in your pocket.",hearts:1},
      {t:"Fishing's a lot like flirting. Toss out some bait, wait real patient, then yank hard.",hearts:2},
      {t:["Know why they call me Cap'n? I captained a boat once.","But I quit, because I couldn't stand the customers. I guess I wasn't thinking things through when I opened a store."],hearts:3},
      {t:"You've got a good cast, googan. Er... Kaitlyn. You've earned your name.",hearts:4},
      {t:["If I ever went back out to sea, I'd want you as my first mate.","You wouldn't even need shoes. Just saying. It's in the contract."],hearts:5}]},
  "Doc":{hello:["Oh! Hello. Hi. I'm Doctor Mick Sleepy. Everyone calls me Doc, which is...fine. I guess it's shorter than Mick. Technically.",
      "I'm the village doctor. Well. Radiologist. It's the same thing. Mostly. A special type of doctor, actually. If anything hurts, I can image it."],
    lines:[
      "Your gait looks great. No antalgic component at all. That's, uh, a compliment.",
      "Most problems are one CT scan away from being solved. Or at least well-documented.",
      "Have you ever had a full-body MRI? You should. Everyone should. For fun.",
      "I'd love to show you my X-ray collection sometime. There's a cat who swallowed a key. Very rare.",
      "Cap'n came in with a fishhook through his thumb again. He wanted the hook back afterward.",
      "Lil sold me an X-ray light box for five coins. I'd have paid fifty. Please don't tell her.",
      "Chef Chason keeps telling me to eat more protein. But I'm too busy to eat. And I'm much too fat.",
      "Mushrooms are just... fungus. Why would anyone eat that on purpose?",
      "I'm allergic to cats. And dogs. Or maybe it's psychosomatic.",
      "Satsumas are nature's vitamin capsules. Lovely peel, too. Very radiolucent, and high signal on T2.",
      {t:"Welcome to Sunshine Radiology. Your grandmother helped me pick the name. She said a clinic should sound like it wants you to get better.",if:()=>G.area==='clinic'},
      {t:"The cot in the corner is for patients. Mostly. ...Fine. It's for me.",if:()=>G.area==='clinic'},
      {t:["*yawn* Sorry. Night shift.","Every shift is night shift."],if:()=>G.clock>=9*60&&G.clock<17*60,now:true},
      {t:"I wasn't asleep. I was resting my eyes. Diagnostically.",if:()=>G.clock>=9*60&&G.clock<17*60},
      {t:"Still up? Me too. I'm always up. Sleep is for people without an imaging backlog. Huh, you saw me sleeping today?",if:()=>evening()&&!atBar(),now:true},
      {t:["Oh! Kaitlyn. Hi. I only come out a night or two a week. Lil insists.","One drink, then back to work. The X-rays won't read themselves.", "...Well. Some of them do now. Don't tell anyone I said that. I still get paid for them."],if:atBar,now:true},
      {t:"Lil says I need \"a life.\" I have one. In fact, I consider myself to be a street guy.",if:atBar},
      {t:"You have, um, very nice posture. Good spinal alignment. I mean...yes, yes, not too bad...",hearts:1},
      {t:"My favorite thing to talk about on a date? Mathematics.",hearts:1},
      {t:"If you ever need anything looked at, my door's always open. Even at 2 AM. Especially at 2 AM.",hearts:2},
      {t:["I'm offering mammograms at my clinic now, if you ever need to...","*suffers an asthma attack*"],hearts:3},
      {t:["I knew your grandmother. Before she died, of course. You remind me of her.","Only prettier.","Not that your grandmother was ugly. She was...ummm...","...she was very beautiful for a grandmother."],hearts:3},
      "The human body has 206 bones. I've seen all of them. Not all at once. Well. Sometimes all at once.",
      "I tried jogging with Chason once. My pulse oximeter filed a complaint.",
      {t:"Your snake friend has over two hundred pairs of ribs. I had a nightmare about reading a rib series on her.",if:()=>G.story.ivy==='joined'},
      {t:"That tortoise of yours must have remarkable shell density. I'd love to image him. Clinically. Purely clinically.",if:()=>G.story.tex==='joined'},
      {t:"Ah, darkness. Good. Bright light ruins my contrast.",if:evening},
      {t:"Rain. Excellent. Nobody comes outside, so nobody interrupts me reading.",if:rainy},
      {t:"Phil made me something called a \"Liquid Courage.\" I'm not convinced it's FDA-approved.",if:atBar},
      {t:"I looked at your... um, your file. Well, you don't have a file. I made you a file. Is that weird? It's empty. Mostly.",hearts:2},
      {t:["You're the only one in town who doesn't fall asleep when I talk about contrast agents.","Or you do, but very politely. I appreciate that."],hearts:3},
      {t:["Would you, um, like to have dinner sometime? Somewhere nice. Chason's.","We could talk about... bone density. Or whatever normal people talk about. Is it weather? Trains?"],hearts:4},
      {t:["I slept through a whole night last week! I dreamt about reading your full-body CT. It was perfect.","\"IMPRESSION: Normal exam.\" Yes, I said NORMAL, not just \"No acute findings.\""],hearts:5}]},
  /* Phil (Phillip Stein): quiet, a sly grin, dry and sarcastic but kindly meant */
  "Phil":{hello:()=>atBar()?["Evening. Phillip Stein. Phil. I run the Toad, which mostly means I fill up steins and listen.",
      "Sunshine's granddaughter. You've got her look. The one that says you've already decided whether you like me. ...Have you?"]
      :["Hey. Phil. I tend bar at the Tipsy Toad, after six.","By day I just wander around and look at things in shops I don't need. Keeps me humble. Mostly it keeps me out of trouble."],
    lines:[
      "*sly grin* ...What? I'm just standing here.",
      "I don't talk much. People tell me more that way.",
      {t:"What'll it be? And don't say \"surprise me.\" I will.",if:atBar,now:true},
      {t:"Cap'n tried to pay his tab in bait again. I took it. I'm not proud of that.",if:atBar},
      {t:"Doc gets one drink. I make it a weak one. He still has to sit down after.",if:atBar},
      {t:"Scooter's tab is longer than his songs. And some of his songs are eleven minutes.",if:atBar},
      {t:["Lil's been in three times tonight to ask if we're out of lemons.",{text:"We're not out of lemons.",face:'phil-thinking-of-lil'}],if:atBar,hearts:1},
      {t:"I come in here every morning and order nothing. Chason pretends to be annoyed. It's our thing.",if:()=>G.area==='cafe'},
      {t:"Ginger lets me play the piano if I don't touch the sheet music. I don't need it. Don't tell her.",if:()=>G.area==='music'},
      {t:"I'd rather be anywhere else. It smells like fish in here. ...Cap'n's my friend, though. So.",if:()=>G.area==='fishshop'},
      {t:"Just browsing. Lil follows me around the stall and tells me what everything is. I don't mind.",if:()=>G.area==='town'&&G.clock>=15*60&&G.clock<17*60+30},
      {t:["Running with Chason. He calls it a warm-up.","I call it the whole workout. Then he does a workout."],if:()=>G.area==='town'&&G.clock<8*60,now:true},
      "Mushrooms. That's the secret. Most things are better with mushrooms. Most people, too.",
      "Fish? No. Never. Don't hand me a fish. I'll pretend to be polite about it, and I won't be convincing.",
      "Crabs walk sideways because they know what they did.",
      "Sure, I could do anything. But I like pouring drinks. People are honest at a bar. Well, honest-ish.",
      {t:"Rain. Good. Nobody comes out, and the ones who do really need a drink.",if:rainy},
      {t:"Winter's the best season for a bartender. Everybody wants something warm and a reason to stay.",if:()=>season()==='winter'},
      {t:"That cat of yours walked past the Toad's window and looked at me like she knew my secrets. She doesn't. ...Does she?",if:()=>G.story.titu==='joined'},
      {t:"You're alright, flute girl. Don't let it go to your head.",hearts:1},
      {t:"If anybody in town gives you trouble, tell me. I won't do anything. I'll just stand near them. It works.",hearts:2},
      {t:["Everybody thinks I'm smooth. I'm not. I just don't say the first thing I think.","The first thing I think is usually terrible."],hearts:3},
      {t:"I wrote a song for the piano. It doesn't have a name yet. Maybe I'll play it for you sometime. Late. When nobody's here.",hearts:4},
      {t:["Sunshine used to sit right there, end of the bar. Never drank. Just watched everybody be happy.","You sit there now. Seems right."],hearts:5}]},
  /* Scooter (Scooter Jangles Pluckett): the busker, a friendly rogue, a big kid */
  "Scooter":{hello:["Well, hey there, darlin'! Scooter Jangles Pluckett, at your service. Singer, picker, and all-around good-for-nothin'.",
      "Any rule in this town that don't make sense, I've broken it. Twice. But I ain't never hurt nobody. Need a song? A rumor? Both cost a little."],
    lines:[
      {t:["*plays a long, sliding blue note on his dobro*","...That one's called \"The HOA Can Kiss My Mailbox.\" Tips welcome."],if:()=>FOLK_BY_NAME.Scooter.obj.busk,now:true},
      {t:"Shh, I'm workin'. ...Okay, I'm listenin' to the fountain. It's in E-flat. Did you know that? Fountain's in E-flat.",if:()=>G.area==='town'&&!atBar()},
      "That HOA President fined me for \"loitering with intent to strum.\" I framed the ticket.",
      "I got rumors, darlin'. Good ones. A few coins and they're yours. A few more and I'll make some up. Kiddin'. Mostly.",
      "Ever been to the boutique? Miss Ruby works there. ...No reason. I just like the boutique. For the fashion.",
      "A dobro's like a guitar with a hubcap in it. Makes it louder. And shinier. Like me.",
      "Chason keeps sayin' I should work out. I do. I carry this dobro everywhere. That's like ten pounds.",
      "Cap'n taught me a sea shanty with forty verses. I only know the first one. I just sing it forty times.",
      {t:"Rain day. Chason lets me sit in here if I don't play. Hardest gig I ever had.",if:()=>G.area==='cafe',now:true},
      {t:["Phil! Pour me one of them Liquid Courages. ...Put it on my tab.","Phil says I ain't got a tab, I got a novel."],if:atBar,now:true},
      {t:"Snow's no good for pickin'. Fingers freeze. I'd play in mittens but it sounds like a sad duck.",if:()=>season()==='winter'},
      {t:"You play that flute? Darlin', we oughta do a duet. Flute and dobro. Nobody's ever heard that. For good reason, maybe.",hearts:1},
      {t:"I wrote a song about your garden. It's mostly about the frogs. Frogs are underrated.",hearts:2},
      {t:["Your grandma used to bring me leftovers. Said a man can't sing on an empty stomach.","She was right. I sing better full. I sing louder, anyhow."],hearts:3},
      {t:"I ain't got much, but if you ever need a hand, or a song, or somebody to distract the HOA, you holler.",hearts:4},
      {t:["You know what, darlin'? You're the best thing to happen to this town in a long while.","And I'm countin' me comin' back. Which was pretty great."],hearts:5}]},
  /* Sister Colette (Colette Imperator): looks frightening, sullen and short with words, really kind and artsy.
     What she worships, and whether she's a witch or a vampire, is never settled (the user, Dec 16): hints only */
  "Sister Colette":{hello:()=>["...",G.area==='church'?"Sister Colette. Welcome to the church. The graveyard's out past the trees. ...You looked scared. Don't be. I don't bite. Usually."
      :"Sister Colette. The church is just there. The graveyard's past it. ...You looked scared. Don't be. I don't bite. Usually.",
      "I make things. Jewelry, clothes, whatever. Bring me what the pests leave behind, and I'll make it into something worth wearing."],
    lines:[
      "...Hey.",
      "Mm.",
      "Bones, fur, feathers. Bring them to me. I'll make them beautiful. In a dark way.",
      "*stares at you for a long moment* ...Your aura's fine. Relax.",
      "I listen to metal while I pray. ...I didn't say to whom.",
      "The graveyard's peaceful. Nobody talks. You should go sometime. To visit. Not to stay.",
      {t:"...Don't tell anyone I come here for lunch every day. It's for the food. Just the food.",if:()=>G.area==='cafe',now:true},
      {t:"Chason made me a sandwich shaped like a cross once. I kept the crust. ...It's in a locket now.",hearts:2},
      {t:"Rain is the best weather. Everything looks the way I feel. That was a joke. I'm fine.",if:rainy},
      {t:"Snow makes everything quiet. And white. Too white. I prefer the dark.",if:()=>season()==='winter'},
      {t:"Your cat has the right idea. Dark ears, dark paws, judges everybody, mostly sleeps. Respect.",if:()=>G.story.titu==='joined'},
      {t:"Don't bring me anything pink. We'll both be sad.",hearts:1},
      {t:"I made a ring out of a wolf's tooth this morning. It's beautiful. Want to see? ...No? Fine.",hearts:1},
      {t:["Sunshine used to come to the church and sit at the back. She never said much.","She brought me flowers once. Bright yellow ones. I hated them. I kept them anyway."],hearts:3},
      {t:"I'm making you something. You can't see it until it's done. Stop looking at me like that. It's nice. Mostly.",hearts:4},
      {t:["Here. It's a pin. Black rose. I made it for you.","...If you tell anyone I was nice to you, I'll deny it. Bless you."],hearts:5}]},
  /* Lil's dog: no words, just what she does (bellaVoice plays the sounds) */
  "Bella":{hello:["*sniffs your boots very, very thoroughly*","*sneezes, wags, and decides you're alright*"],
    lines:[
      "*Yap! Yap!*",
      "*tilts her head to one side*",
      "*tilts her head to the other side*",
      "*whines and stares hard at your pockets*",
      "*wags so hard her whole back half wiggles*",
      {t:"*sits. Looks at Lil. Looks at you. Looks at your pockets.*",if:()=>!BELLA.waiting},
      "*flops over for a belly rub*",
      "*sniffs your flute very suspiciously, then sneezes*",
      "*growls at a leaf. The leaf blows away. She looks very pleased with herself.*",
      "*Yap!*",
      {t:"*sees you and gets excited, ready to play*",hearts:1},
      {t:"*jumps up and puts her paws on your leg*",hearts:2},
      {t:"*licks your ankle and breathes faster and faster*",hearts:3},
      {t:"*jumps up at you so high that you're forced to catch her and hold her*",hearts:4},
      {t:"*starts humping your leg, tongue lolling uncontrollably*",hearts:5},
      {t:"*Yap! Yap! Yap!*",if:()=>G.area==='town'&&G.clock<10*60},
      {t:"*shakes the rain off all over your boots*",if:rainy},
      {t:"*curls up under Lil's stool, one eye open*",if:atBar},
      {t:"*yawns an enormous yawn and squeaks at the end*",if:evening},
      {t:"*stares at you. You stare back. She looks away first... and licks her chops.*",if:()=>knowBeast('woo')},
      {t:"*whines at Cap'n's bare feet*",if:atBar},
      "*drops a slobbery tennis ball on your boot and backs up, waiting*",
      "*chases her own tail three times, then falls over*",
      "*has a suspicious amount of dirt on her nose*",
      {t:"*digs a quick hole by the fountain, drops something in, and covers it back up*",if:()=>G.area==='town'&&!atBar()},
      {t:"*sneezes at the snowflakes landing on her nose*",if:()=>season()==='winter'},
      {t:"*sniffs your boots, smells the cat on them, and backs away growling*",if:()=>G.story.titu==='joined'},
      {t:"*drops a muddy carrot at your feet. It looks a lot like one of yours.*",hearts:1},
      {t:"*rolls onto her back and kicks her legs until you scratch her belly*",hearts:2},
      {t:"*follows you a few steps when you leave, then looks back at Lil and whines*",hearts:3}]},
};
/* their lines today: the hello the first time; the first talk after a new heart, one of that heart's (G.story.hl,
   the hearts each was last heard at); the first talk of the day in a place, one that's for now there (now); else
   one that fits, a different one each time she talks to them, the same order all day (w: as likely as that many).
   A line for a heart (hearts) says so on each of its steps, and the talk box shows it (drawTalk, 16-story.js).
   More lines, and the hearts': 38-folk-lines.js */
/* who somebody's thinking of shows on their face: a line of theirs that names them (one with a face of its own keeps it) */
const FOLK_MOOD={Lil:[[/\bPhil\b/,'lil-batting-eyelashes']],Ruby:[[/\bScooter\b/,'ruby-blush']],Gerald:[[/\bGinger\b/,'gerald-blush']],Ginger:[[/\bGerald\b/,'ginger-blush']],Chason:[[/you got this|let's go|one more|do it/i,'chason-just-do-it'],[/protein|trust me|listen|gotta|secret|rule|always|never|first/i,'chason-talking']],
  Scooter:[[/\bRuby\b|one good shirt|spill half|ain't much of a rumor|lunch, though/,'scooter-sheepish'],[/Kiddin'|novel|framed the ticket|wrote it down|forty times|on two\.|hubcap/,'scooter-laughing'],
    [/Tips welcome|Third stone|distract the HOA|in my jar|ribbit|waitin'|ten pounds/,'scooter-wink'],[/duet|wrote a song|put your name in a song|rhymes with|E-flat|walkin' tempo|sing better full/,'scooter-singing']],
  Bella:[[/pleased with herself|very best bone|on your behalf|barks once|half a stick|carries a single leaf/,'bella-proud'],[/growl|smells the cat|suspiciously/,'bella-jealous'],[/whine|pockets|sad eyes/,'bella-puppy-eyes'],
    [/foot's job|does not back down|You stare back|one eye open|head to/,'bella-snooty'],[/tennis ball|ready to play|jumps up|belly|tail three|runs ten feet|wags so hard|paws on your leg|digs a quick hole/,'bella-playful']]};
const folkMood=(n,t)=>{ const m=(FOLK_MOOD[n]||[]).find(([re])=>re.test(t)); return m?m[1]:null; };
function folkLines(who){
  const N=who.name, T=FOLK_TALK[N]; if(!T) return who.lines||["..."];
  const met=G.story.met||(G.story.met={});
  if(!met[N]){ met[N]=G.day; const A=G.story.mourned&&OPW.again[N]; if(A) return A; return typeof T.hello==='function'?T.hello():T.hello; }      /* (again: she's spoken with them at the funeral: 48-opening.js) */
  const D=G.daily.folkN&&G.daily.folkN.day===G.day?G.daily.folkN:(G.daily.folkN={day:G.day}), n=D[N]||0, at=N+'@'+G.area, here=D[at]||0; D[N]=n+1;
  const hearts=heartsOf(N), L=T.lines.map(e=>typeof e==='string'||Array.isArray(e)?{t:e}:e), said=G.story.once||(G.story.once={}), fits=L.filter(e=>(!e.if||e.if())&&hearts>=(e.hearts||0)&&!(e.once&&said[e.once]));      /* (once: a line said only the one time) */
  const now=fits.filter(e=>e.now), hl=G.story.hl||(G.story.hl={}); if(hl[N]>hearts) hl[N]=hearts;
  let s=G.day*48271+n*7919; for(const ch of N) s=(s*31+ch.charCodeAt(0))%2147483647;
  let pool=fits.filter(e=>!e.now);
  const fresh=hearts>(hl[N]||0)?pool.filter(e=>e.hearts===hearts):[];
  let pick;
  if(fresh.length){ hl[N]=hearts; pick=fresh[s%fresh.length]; }
  else if(here===0&&now.length){ D[at]=1; pick=now[0]; }
  else { const last=D[N+'#']; if(pool.length>1) pool=pool.filter(e=>L.indexOf(e)!==last);                 /* (never the same one twice running) */
    const W=pool.flatMap(e=>Array(e.w||1).fill(e)); pick=W[s%W.length]; }
  if(pick.once) said[pick.once]=G.day; D[N+'#']=L.indexOf(pick);
  const t=(Array.isArray(pick.t)?pick.t:[pick.t]).map(x=>{ const f=typeof x==='string'&&folkMood(N,x); return f?{text:x,face:f}:x; });
  return pick.hearts?t.map(x=>typeof x==='string'?{text:x,hearts:pick.hearts}:{...x,hearts:pick.hearts}):t;
}
