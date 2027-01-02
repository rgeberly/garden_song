/* ================================================================
   THE REQUEST BOARD
   A notice board by the village's road in (BOARD) where the townsfolk pin up little jobs: bring
   so many of something (a crop, a fish, something foraged or a pest's find) for coins and
   sometimes a small gift. There are REQ_MAX up each morning, and once she's done them all, REQ_MAX more
   go up the same day, once (the user, Dec 19); one left REQ_DAYS days comes down. Each asks only for what she could
   get now: crops she's unlocked, forage and fish in season, finds from pests she's beaten.
   Handing one in is done at the board (the asker thanks her in the talk box).
   G.req (save key rq): {list:[{who,type,key,n,coins,gift,posted,until,text}], seen, done:{name:n}, more: the day its second lot went up, today and left: how many are still to go up that day}
   ================================================================ */
const BOARD={x:300,y:352}, REQ_MAX=3, REQ_DAYS=6;
/* who asks for what: crops, goods (by key), or kinds of goods; their way of putting it
   (n and the item's name fill in); what they might add as a gift */
const REQUESTERS={
  "Chason":    {crops:['squash','avocado','satsuma','tomato','collards','pumpkin','carrot','beet'], goods:['flounder','salmon','wildberry','raspberry','chestnut'],
                asks:["Big dinner rush tonight, kid. Could you bring me {what}?","New recipe idea. I need {what}. Trust the process!","Bulking season! I need {what}, stat."],
                thanks:["Now THAT'S what I'm talking about! Here, for your trouble.","Beautiful. You're officially my favorite supplier. Don't tell the others."], gift:['muffin','quiche','potpie']},
  "Cap'n":     {kinds:['fish'],
                asks:["A fella wants {what} for his supper. Can you land it?","Bet you a coin you can't catch {what}. Make it two coins.","Shop's fresh out of display fish. Need {what}. Don't ask what happens to it after."],
                thanks:["Ha! Look at that beauty. You've got salt in your veins.","Now that's a catch. Here's your cut, matey."], gift:['bait','chum']},
  "Lil":       {kinds:['drop'], goods:['button','shellshard','blackfeather','trinket'],
                asks:["A collector's asking for {what}. I'll split it with you!","I need {what} for a very specific shelf. It's an organized shelf.","Restocking! Could you find me {what}?"],
                thanks:["Perfect! These go right between the spoons and the other spoons.","You're the best. Seriously. Don't touch anything on your way out."], gift:['lid','pepper']},
  "Doc":       {crops:['satsuma','avocado','blueberry'], goods:['ecto','wisp','ginseng','mint','wintergreen','koi'],
                asks:["For, um, research. Could you bring me {what}?","I'm studying the density of {what}. On the X-ray. Please?","Do you have {what}? It's medical. Probably."],
                thanks:["Fascinating. Thank you. I'll image it right away.","You're very kind. And punctual. And... thank you!"], gift:['tonic','antidote','salts']},
  "Gerald":  {crops:['tomato','collards','radish','beet','carrot','squash'], goods:['chanterelle','porcini','mint','chestnut','pinecone'],
                asks:["Got a hankering. {what} would do me.","My knees won't let me fetch things anymore. Could you bring {what}, if you're passing?","Making my famous stew. Need {what}."],
                thanks:["Much obliged. Reminds me of my garden, years back.","Bless you. Here, take this. I insist."], gift:['tea']},
  "Scooter":   {goods:['dungball','shellshard','blackfeather','gullfeather','bristle','pinecone','minnow','turkeyfeather','trinket'],
                asks:["Need {what} for a new string for the dobro. Don't ask how. It works.","Got a fella who'll pay good for {what}. We split it, fair and square.","Bet you can't find {what}. Bet you a whole song."],
                thanks:["Darlin', you're a legend. Here, take a cut.","Ha! Knew you'd come through. I'll write a verse about you. A short one."], gift:['courage']},
  "Ginger":      {goods:['gullfeather','blackfeather','owlfeather','turkeyfeather','cocoon','violet','snowdrop','daisy'],
                asks:["If it isn't any trouble: {what}, for the shop window?","I'm mending an old instrument. I need {what}. There's no hurry. Well, a little.","{what}, please. It's for a lesson. I'll explain, if you like."],
                thanks:["Oh, these are perfect. Thank you. I mean it.","You remembered. People don't always. Thank you."], gift:['tea','lozenge']},
  "Ruby":      {crops:['strawberry','muscadine'], goods:['cocoon','shellshard','sanddollar','gullfeather','heronplume','violet','daisy','button','blackberry'],
                asks:["I'm on the edge of something fabulous, darling. All it needs is {what}.","Bring me {what} and don't ask. You'll see it on somebody by Songday.","Emergency. A fashion one, so the real kind. {what}!"],
                thanks:["Oh, you have the EYE. Look at these!","Darling. You've saved the whole collection."], gift:['lemonade','sorbet']},
  "Phil":      {crops:['muscadine','lemongrass','satsuma','strawberry'], goods:['mint','winterberry','honeycomb','chanterelle','porcini'],
                asks:["New drink on the menu. Needs {what}. Don't tell Chason it has sugar in it.","I'm told {what} would make a decent cocktail. I'm told a lot of things.","Mind finding me {what}? I'd go myself, but somebody has to stand here looking handsome."],
                thanks:["Look at that. Competent and punctual. Don't let it get around.","Perfect. First round's on me. Second round's on you."], gift:['cider','toddy','wine']},
  "Sister Colette":{kinds:['drop'], goods:['blackfeather','owlfeather','bristle','wolffur','cocoon','shedantler'],
                asks:["I need {what}. For a rosary. Don't look at me like that.","Bring me {what}. I'm making something. You'll see.","Find me {what}. That's all. ...Please."],
                thanks:["...It's good. Thank you. Don't make it weird.","Perfect. I'll make you something with what's left over. Maybe."], gift:['tea','chamomile']}};

const reqState=()=>G.req||(G.req={list:[],seen:0,done:{}});
/* someone in town (or in a shop) by name, for their picture in the talk box */
function personNamed(n){ if(typeof FOLK_BY_NAME!=='undefined'&&FOLK_BY_NAME[n]) return FOLK_BY_NAME[n].obj;
  for(const k in PLACES){ const p=(PLACES[k].people||[]).find(q=>q.name===n); if(p) return p; } return {name:n}; }
const reqName=r=>r.type==='crop'?SPECIES[r.key].name:GOODS[r.key].name;
/* "a Pumpkin", "3 Pumpkins", "2 Rainbow Trout", "a jar of Royal Jelly", "3 tufts of Wolf Fur" */
const MEASURE={mint:'sprig',royaljelly:'jar',ecto:'glob',wolffur:'tuft',bearfur:'tuft',goathair:'tuft',puffball:'pouch',honeycomb:'piece'};
const SAME_PLURAL=['Trout','Perch','Bass','Catfish','Shad','Mullet','Flounder','Salmon','Tarpon','Fry','Porcini','Koi'];
function plural(name){
  if(/[^u]s$/.test(name)||SAME_PLURAL.some(w=>name.endsWith(w))) return name;
  if(/[^aeiou]y$/.test(name)) return name.slice(0,-1)+'ies';
  if(/(ch|sh|x)$/.test(name)||/(tomato|potato)$/i.test(name)||name.endsWith('Octopus')) return name+'es';      /* (Tomatoes, but Avocados) */
  return name+'s';
}
/* (what's more than one, "Chestnuts", or has a The of its own, goes without) */
const aOrAn=w=>/^the /i.test(w)||/[^su]s$/i.test(w)&&!/ of /i.test(w)?w:(/^([aeiou]|heir|hour|hon(?!ey))/i.test(w)?'an ':'a ')+w;
function howMany(r,n){
  if(n===undefined) n=r.n;
  const nm=reqName(r), m=MEASURE[r.key];
  if(m) return (n===1?aOrAn(m):n+' '+m+'s')+' of '+nm;
  if(n===1) return /[^u]s$/.test(nm)?'some '+nm:aOrAn(nm);      /* (Collard Greens: some; an Octopus) */
  return n+' '+plural(nm);
}
const reqValue=r=>r.type==='crop'?SPECIES[r.key].value:GOODS[r.key].value;
const reqHave=r=>r.type==='crop'?(G.crops[r.key]||0):(G.goods[r.key]||0);
/* what she could get her hands on now, of what someone wants */
function reqOptions(name){
  const W=REQUESTERS[name], L=[], s=season();
  (W.crops||[]).forEach(k=>{ if(SPECIES[k]&&G.unlocked.includes(k)) L.push({type:'crop',key:k}); });
  const goodOk=k=>{ const g=GOODS[k]; if(!g||!g.value) return false;
    if(g.kind==='forage') return !g.rare&&g.season===s&&placeOpen(g.where||'mountain');
    if(g.kind==='fish') return (!g.seasons||g.seasons.includes(s))&&(BAY_FISH.includes(k)||g.where!=='sea'&&placeOpen('mountain')||(g.where==='sea'||SEA_TOO.includes(k))&&placeOpen('beach'));      /* (and a water she can get to: the pond's up Mount Smoky, the sea's at the beach, the bay's off Bayside Park's dock) */
    if(g.kind==='drop') return Object.keys(PEST_DROPS).some(p=>PEST_DROPS[p][0]===k&&knowBeast(p))||(G.goods[k]>0);
    return false; };
  (W.goods||[]).forEach(k=>{ if(goodOk(k)) L.push({type:'good',key:k}); });
  (W.kinds||[]).forEach(kind=>Object.keys(GOODS).forEach(k=>{ if(GOODS[k].kind===kind&&goodOk(k)&&GOODS[k].value<120&&!L.some(o=>o.key===k)) L.push({type:'good',key:k}); }));
  return L.filter(o=>!reqState().list.some(r=>r.key===o.key));
}
/* a new request from someone who hasn't one up already */
function newRequest(){
  const S=reqState(), names=Object.keys(REQUESTERS).filter(n=>knownFolk(n)&&!S.list.some(r=>r.who===n));      /* (only people she's met: the user, Dec 19) */
  for(let tries=0;tries<10&&names.length;tries++){
    const who=names.splice(ri(0,names.length-1),1)[0], O=reqOptions(who); if(!O.length) continue;
    const o=O[ri(0,O.length-1)], v=o.type==='crop'?SPECIES[o.key].value:GOODS[o.key].value;
    const n=v<12?ri(3,5):v<30?ri(2,4):v<60?ri(1,3):1;
    const W=REQUESTERS[who], r={who,type:o.type,key:o.key,n,posted:G.day,until:G.day+REQ_DAYS};
    r.coins=Math.round((v*n*3+75)/5)*5;                       /* (Jan 1, 2027, the user's: about twice what it was, and something with it more often) */
    if(W.gift&&Math.random()<0.75) r.gift=W.gift[ri(0,W.gift.length-1)];
    const t=W.asks[ri(0,W.asks.length-1)].replace('{what}',howMany(r));
    r.text=(t.charAt(0).toUpperCase()+t.slice(1)).replace(/([.!?] )([a-z])/g,(m,p,c)=>p+c.toUpperCase());   /* (a sentence that starts with it) */
    S.list.push(r); return r; }
  return null;
}
/* the morning: old requests come down, and new ones go up till there are REQ_MAX */
function boardMorning(){
  const S=reqState(); S.list=S.list.filter(r=>r.until>G.day&&knownFolk(r.who)); S.today=G.day; S.left=Math.max(0,REQ_MAX-S.list.length);
  return boardPost()>0;
}
/* what's still to go up today (S.left), as far as there are people she's met to ask: the rest goes up as she meets more */
function boardPost(){ const S=reqState(); let n=0; while(S.left>0&&newRequest()){ S.left--; n++; } return n; }
/* all done for today: the second lot goes up, once a day */
function boardMore(){ const S=reqState(); let n=boardPost(); if(S.list.length||S.left>0||S.more===G.day) return n; S.more=G.day; S.left=REQ_MAX; return n+boardPost(); }
/* opening it: a first look, or someone new met since this morning */
function boardFill(){ const S=reqState(); if(S.today!==G.day) boardMorning(); else { S.list=S.list.filter(r=>r.until>G.day&&knownFolk(r.who)); boardPost(); } }
const boardNew=()=>{ const S=reqState(); return !S.seen||S.list.some(r=>r.posted>S.seen); };   /* (never read yet counts too) */
let nearBoard=(f=1)=>G.area==='town'&&Math.hypot(Math.max(0,Math.abs(G.player.x-BOARD.x)-9),G.player.y-BOARD.y-14)<26*f;
const boardSolid=(x,y)=>G.area==='town'&&Math.abs(x-BOARD.x)<29&&y>BOARD.y-12&&y<BOARD.y+4;   /* (back to the low wall behind it: no slipping in between) */

/* reading it: the ask window, one row a request */
function openBoard(){
  boardFill(); reqState().seen=G.day;
  ask={idx:0,top:0,kind:'board'}; padVec={x:0,y:0}; padId=null; btnHeld=false; G.scene='ask'; sfxAt('menu_confirm');
}
const boardChoices=()=>reqState().list.map(r=>({id:'req',name:r.who,r})).concat([{id:'no',name:"Not now"}]);
/* the last one on the board: a little more from the village */
const BOARD_EXTRA=150;
/* handing one in: the things go, the asker thanks her, and pays */
function handIn(r){
  const have=reqHave(r);
  if(have<r.n){ say(r.who+" needs "+howMany(r)+". You have "+have+"."); sfxAt('cant_do_that'); return false; }
  if(r.type==='crop'){ G.crops[r.key]-=r.n; if(G.crops[r.key]<=0) delete G.crops[r.key]; }
  else { G.goods[r.key]-=r.n; if(G.goods[r.key]<=0) delete G.goods[r.key]; }
  const S=reqState(); S.list=S.list.filter(q=>q!==r); S.done[r.who]=(S.done[r.who]||0)+1; befriend(r.who,REQ_PTS,'request');   /* (32-social.js) */
  G.coins+=r.coins; if(r.gift) G.goods[r.gift]=(G.goods[r.gift]||0)+1;
  const W=REQUESTERS[r.who], who=personNamed(r.who), T=W.thanks[ri(0,W.thanks.length-1)];
  G.scene='world';
  playStory([{say:'npc',who,text:T},
    {run:()=>{ if(!(sfxAt('request_done')>0)) sfxAt('buy'); const done=!S.list.length&&!(S.left>0), more=boardMore(), extra=done?BOARD_EXTRA:0; G.coins+=extra; if(more===REQ_MAX) sfxAt('requests_more'); say("Request done! +"+r.coins+"c"+(r.gift?" and "+GOODS[r.gift].name:"")+"."+(extra?" That's all of them: "+extra+"c extra!":more?" New ones are going up.":"")); autoSave(); }}]);
  return true;
}

/* ---------- the board itself: two posts, a mossy roof, and the notes pinned to it ----------
   the user's pick (Dec 25; tools/build_board.py: every paper up, the three big ones down, winter's snow): one of the big ones is up for each request.
   px of its picture, BOARD_PX across; BOARD_W world px at Kaitlyn's full size, its feet BOARD_FOOT of the way down */
const BOARD_PX=1024, BOARD_FOOT=0.935, BOARD_W=70, BOARD_NOTES=[[405,302,227,304],[232,268,164,210],[622,266,170,206]];
let IMG_NBOARD=null; const nboardImg=()=>IMG_NBOARD||(IMG_NBOARD=fetchImg('assets/sprites/notice_board.webp'));
const NOTE_COLS=['#fff6d8','#e8f4ff','#ffe8ee'];
function drawBoard(c,x,y,t){
  const s=placeKait(BOARD.y); boardImg();          /* (its frame, ready for when she reads it) */
  const im=nboardImg(); if(imgOk(im)){ const w=BOARD_W*s, q=im.naturalHeight, k=q/BOARD_PX, X=x-w/2, Y=y-w*BOARD_FOOT, z=w/BOARD_PX; c.save(); c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high';
    if(!hlDrawing) for(const d of [-0.325,0.325]){ c.fillStyle='rgba(20,14,6,.26)'; c.beginPath(); c.ellipse(x+d*w+3*s,y+0.5*s,8*s,2.4*s,0,0,TAU); c.fill(); }
    c.drawImage(im,q,0,q,q,X,Y,w,w); if(!hlDrawing) reqState().list.slice(0,3).forEach((r,i)=>{ const [nx,ny,nw,nh]=BOARD_NOTES[i]; c.drawImage(im,nx*k,ny*k,nw*k,nh*k,X+nx*z,Y+ny*z,nw*z,nh*z); });
    if(season()==='winter') c.drawImage(im,q*2,0,q,q,X,Y,w,w); c.restore(); boardBang(c,x,y,t,s); return; }
  /* (till it's loaded) */
  c.save(); c.translate(x,y); c.scale(s,s);
  if(!hlDrawing){ c.fillStyle='rgba(20,14,6,.3)'; c.beginPath(); c.ellipse(0,1,22,5,0,0,TAU); c.fill(); }
  c.fillStyle='#5a3a1e'; c.fillRect(-18,-34,4,35); c.fillRect(14,-34,4,35);            /* posts */
  c.fillStyle='#8a5a30'; c.fillRect(-22,-46,44,28); c.fillStyle='#6b4524'; c.fillRect(-22,-46,44,3); c.fillRect(-22,-21,44,3);
  c.fillStyle='#a8743e'; c.fillRect(-20,-43,40,22);                                    /* cork */
  c.fillStyle='#4a2e16'; c.beginPath(); c.moveTo(-26,-46); c.lineTo(0,-56); c.lineTo(26,-46); c.closePath(); c.fill();   /* roof */
  const L=reqState().list;
  L.slice(0,3).forEach((r,i)=>{ const nx=-17+i*12.5, ny=-41+(i%2)*3;
    c.fillStyle=NOTE_COLS[i%3]; c.fillRect(nx,ny,10,13);
    c.fillStyle='rgba(60,40,20,.5)'; for(let l=0;l<3;l++) c.fillRect(nx+2,ny+4+l*3,6,0.8);
    c.fillStyle='#d8403a'; c.beginPath(); c.arc(nx+5,ny+1.5,1.4,0,TAU); c.fill(); });
  c.restore(); boardBang(c,x,y,t,s);
}
/* something new on it: a little note with a ribbon, floating over it (newsMark), as she comes near; not in the opening */
function boardBang(c,x,y,t,s){
  if(boardNew()&&!openingOn()&&!hlDrawing) newsMark(c,x,y-78*s,s,nearK(BOARD.x,BOARD.y)); }
/* how near she is to a spot: 0 far off to 1 (so these marks come up softly rather than calling across the village) */
const nearK=(x,y,far=230,near=120)=>clamp((far-Math.hypot(G.player.x-x,G.player.y-y))/(far-near),0,1);
/* a folded cream note, sealed in red with a gold "!", turning a little as it floats over a soft light */
function newsMark(c,x,y,s,a=1){
  if(a<=0.01) return; const t=G.t/1000, by=y+Math.sin(t*1.7)*1.6*s, r=Math.sin(t*1.1)*0.07;
  c.save(); c.globalAlpha=a; c.translate(x,by); c.scale(s*1.1,s*1.1);
  const g=c.createRadialGradient(0,0,1,0,0,15); g.addColorStop(0,'rgba(255,236,170,'+(0.42+0.1*Math.sin(t*2.2)).toFixed(3)+')'); g.addColorStop(1,'rgba(255,236,170,0)'); c.fillStyle=g; c.fillRect(-16,-16,32,32);
  c.rotate(r); c.lineJoin='round'; c.strokeStyle='#4a3018'; c.lineWidth=0.9;
  c.fillStyle='#fff6dc'; c.beginPath(); c.moveTo(-5.6,-7); c.lineTo(3,-7); c.lineTo(5.8,-4.2); c.lineTo(5.8,7); c.lineTo(-5.6,7); c.closePath(); c.fill(); c.stroke();
  c.fillStyle='#e6d2a4'; c.beginPath(); c.moveTo(3,-7); c.lineTo(3,-4.2); c.lineTo(5.8,-4.2); c.closePath(); c.fill(); c.stroke();      /* (its folded corner) */
  c.fillStyle='#c23a3a'; c.beginPath(); c.roundRect(-1.15,-3.6,2.3,5.6,1.1); c.fill(); c.beginPath(); c.arc(0,4.2,1.35,0,TAU); c.fill();
  c.restore();
}

/* ---------- reading it ----------
   The board itself fills the screen (drawAsk and askTouch hand over to these): a wooden frame round cork, a note pinned up for
   each request, side by side on a wide screen, one under another on a tall one, and a little sign to leave by. */
/* its frame and cork are a picture (assets/sprites/board_frame.webp, from the user's pick: tools/build_dog_bed.py), cut up and laid out for the size it's
   wanted at, once a size: its corners and name plate keep their shape, its rails and cork go on, mirrored, as far as they must. FR: its parts, px of it */
let IMG_BOARD=null, BOARD_CV=null; const boardImg=()=>IMG_BOARD||(IMG_BOARD=fetchImg('assets/sprites/board_frame.webp'));
const FR={k:0.25,cork:[120,180,850,850],plate:[289,0,682,139],rail:[126,40,288,110],foot:[128,892,842,972],side:[6,160,78,840],far:[892,160,965,840],corner:[[0,34,128,160],[842,34,970,160],[0,840,128,978],[842,840,970,978]]};
function boardFrame(B){ const im=boardImg(); if(!imgOk(im)) return null; const W=B.W+8, H=B.H+4, id=[W,H,SC].join(); if(BOARD_CV&&BOARD_CV.id===id) return BOARD_CV;
  const c=document.createElement('canvas'), x=c.getContext('2d'), k=FR.k; c.width=Math.round(W*SC); c.height=Math.round(H*SC); x.scale(SC,SC); x.imageSmoothingEnabled=true; x.imageSmoothingQuality='high';
  const put=([x0,y0,x1,y1],X,Y,w,h)=>x.drawImage(im,x0,y0,x1-x0,y1-y0,X,Y,w,h);
  /* a part repeated across a stretch, every other one mirrored so the joins meet */
  const tile=(R,X,Y,w,h,z)=>{ const tw=(R[2]-R[0])*z, th=(R[3]-R[1])*z; x.save(); x.beginPath(); x.rect(X,Y,w,h); x.clip(); for(let j=0;j*th<h-0.01;j++) for(let i=0;i*tw<w-0.01;i++){ x.save(); x.translate(X+(i+(i&1))*tw,Y+(j+(j&1))*th); x.scale(i&1?-1:1,j&1?-1:1); put(R,0,0,tw+(i&1?0:0.3),th+0.3); x.restore(); } x.restore(); };
  const railT=40*k, inL=74*k, inT=railT+66*k, inB=H-84*k; tile(FR.cork,inL,inT,W-inL*2,inB-inT,k*1.15);
  const sh=x.createLinearGradient(0,inT,0,inT+16); sh.addColorStop(0,'rgba(50,24,6,.5)'); sh.addColorStop(1,'rgba(50,24,6,0)'); x.fillStyle=sh; x.fillRect(inL,inT,W-inL*2,16);
  tile(FR.rail,100*k,railT,W-200*k,70*k,k); tile(FR.foot,100*k,H-86*k,W-200*k,80*k,k); tile(FR.side,6*k,150*k,72*k,H-270*k,k); tile(FR.far,W-78*k,150*k,73*k,H-270*k,k);
  [[0,34*k],[W-128*k,34*k],[0,H-138*k],[W-128*k,H-138*k]].forEach(([X,Y],i)=>{ const R=FR.corner[i]; put(R,X,Y,(R[2]-R[0])*k,(R[3]-R[1])*k); });
  /* the name plate: its two ends as they are, its middle drawn out */
  const plate=(cx,Y,w,z)=>{ const [a,t,d,u]=FR.plate, e=92, h=(u-t)*z, X=cx-w/2; put([a+e,t,d-e,u],X+e*z-0.2,Y,w-2*e*z+0.4,h); put([a,t,a+e,u],X,Y,e*z,h); put([d-e,t,d,u],X+w-e*z,Y,e*z,h); };
  plate(W/2,1,210,k*1.12); plate(W/2,B.leave.y-B.Y,B.leave.w+6,k*0.94); c.id=id; return BOARD_CV=c; }
const NOTE_TILT=[-0.014,0.011,-0.008], NOTE_PIN=['#d8403a','#3a78c8','#4a9a4a'];
function boardLay(){
  const W=WIDE?Math.min(SCR_W-28,760):344, H=WIDE?384:Math.min(466,VIEW_H-8), X=LW/2-W/2, Y=Math.max(4,(VIEW_H-H)/2), L=reqState().list, n=Math.max(1,L.length), top=Y+54, bot=Y+H-58;
  const nw=WIDE?(W-44-14*2)/3:W-40, nh=WIDE?bot-top:(bot-top-8*2)/3, x0=WIDE?LW/2-(n*nw+(n-1)*14)/2:X+20;
  return {X,Y,W,H,notes:L.map((r,i)=>({r,x:WIDE?x0+i*(nw+14):x0,y:WIDE?top:top+i*(nh+8),w:nw,h:nh})),leave:{x:LW/2-62,y:Y+H-46,w:124,h:30}}; }
function boardTouch(x,y){ const B=boardLay(), i=B.notes.findIndex(q=>inRect(q,x,y));
  if(inRect(B.leave,x,y)){ askAnswer(null); return; } if(i<0) return; if(ask.idx===i) askAnswer(askChoices()[i]); else { ask.idx=i; ask.msg=null; } }
function drawBoardScreen(){
  const B=boardLay(), INK='#3a2614', DIM='#7a5c3a';
  const on=B.notes.length===ask.idx, frame=boardFrame(B); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high';
  if(frame){ b.save(); b.shadowColor='rgba(0,0,0,.5)'; b.shadowBlur=10*SC; b.shadowOffsetY=5*SC; b.drawImage(frame,B.X-4,B.Y-2,B.W+8,B.H+4); b.restore();
    if(on){ b.strokeStyle='#ffe08a'; b.lineWidth=2.4; b.beginPath(); b.roundRect(B.leave.x-1,B.leave.y+1,B.leave.w+2,B.leave.h-1,8); b.stroke(); } }
  else { b.fillStyle='#8a5a30'; b.beginPath(); b.roundRect(B.X,B.Y,B.W,B.H,8); b.fill(); b.fillStyle='#b98a56'; b.fillRect(B.X+14,B.Y+14,B.W-28,B.H-28); }          /* (till it's loaded) */
  const each=(q,i,c,s,f)=>{ c.save(); const cx=(q.x+q.w/2)*s, cy=(q.y+8)*s; c.translate(cx,cy+(ask.idx===i?-2*s:0)); c.rotate(NOTE_TILT[i%3]*(WIDE?1:0.5)); c.translate(-cx,-cy); f(); c.restore(); };
  B.notes.forEach((q,i)=>each(q,i,b,1,()=>{ const sel=ask.idx===i, r=q.r;
    b.fillStyle=sel?'rgba(30,14,2,.5)':'rgba(30,14,2,.32)'; b.beginPath(); b.roundRect(q.x+(sel?5:3),q.y+(sel?7:4),q.w,q.h,2); b.fill();
    b.fillStyle=NOTE_COLS[i%3]; b.beginPath(); b.roundRect(q.x,q.y,q.w,q.h,2); b.fill();
    b.strokeStyle=sel?'#f0b830':'rgba(90,60,30,.45)'; b.lineWidth=sel?2.4:1; b.stroke();
    b.strokeStyle='rgba(120,90,60,.13)'; b.lineWidth=1; b.beginPath(); for(let y=q.y+(WIDE?98:30);y<q.y+q.h-12;y+=WIDE?18.5:18){ b.moveTo(q.x+10,y); b.lineTo(q.x+q.w-10,y); } b.stroke();
    const im=portraitImg(r.who.toLowerCase()), z=WIDE?72:Math.min(56,q.h-18), px0=q.x+10, py=q.y+(WIDE?20:q.h<96?11:12);                        /* who's asking */
    b.fillStyle='rgba(90,60,30,.16)'; b.fillRect(px0,py,z,z); if(im){ const k=z/Math.min(im.naturalWidth,im.naturalHeight), w=im.naturalWidth*k, h=im.naturalHeight*k; b.save(); b.beginPath(); b.rect(px0,py,z,z); b.clip(); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.drawImage(im,px0+(z-w)/2,py,w,h); b.restore(); }
    b.strokeStyle='rgba(90,60,30,.5)'; b.lineWidth=1; b.strokeRect(px0,py,z,z);
    const ix=WIDE?q.x+30:q.x+q.w-32, iy=WIDE?q.y+q.h-86:q.y+Math.min(34,q.h/2+3), box=WIDE?42:Math.min(44,q.h-18);                                       /* what for */
    if(r.type==='crop') drawCropIcon(b,r.key,ix,iy,box); else drawGoodIcon(b,r.key,ix,iy,box);
    const cx=q.x+q.w/2; b.fillStyle='rgba(30,14,2,.35)'; b.beginPath(); b.arc(cx+1.5,q.y+9,5,0,TAU); b.fill();          /* its pin */
    b.fillStyle=NOTE_PIN[i%3]; b.beginPath(); b.arc(cx,q.y+6,5,0,TAU); b.fill(); b.fillStyle='rgba(255,255,255,.6)'; b.beginPath(); b.arc(cx-1.6,q.y+4.4,1.6,0,TAU); b.fill(); }));
  blit(); bigOn();          /* (a wide screen: its words bigger, 10-menu-pause.js; drawAsk turns it off) */
  TS("Notice Board",LW/2,B.Y+27,22,'#ffedc4','center',true); TS("Leave",LW/2,B.leave.y+21,18,on?'#ffe08a':'#ffedc4','center',true);
  if(!B.notes.length){ T("Nothing pinned up just now.",LW/2,B.Y+B.H/2-8,20,INK,'center',true); T(Object.keys(REQUESTERS).some(knownFolk)?"Check back tomorrow!":"Say hello to a few people in town first.",LW/2,B.Y+B.H/2+18,18,INK,'center'); }
  const fit=(t,x,y,w,size,col,al,bd)=>{ const [u,s]=fitText(t,w,size,bd); T(u,x,y,s,col,al,bd); };
  B.notes.forEach((q,i)=>each(q,i,m,SC,()=>{ const r=q.r, have=reqHave(r), ok=have>=r.n, left=r.until-G.day, days=left<=1?"Last day":left+" days left";
    const what=MEASURE[r.key]?cap(howMany(r)):r.n===1?reqName(r):r.n+" "+plural(reqName(r)), pay=r.coins+"c"+(r.gift?" + "+GOODS[r.gift].name:"");
    if(WIDE){ { const [u,s]=fitText(r.who,q.w-100,24,true,0.6); T(u,q.x+92,q.y+50,s,INK,'left',true); }          /* (smaller before it's cut: "Sister…" at the Larger text size) */ T(days,q.x+92,q.y+75,17,left<=1?'#b03020':DIM,'left');
      { const room=q.h-88-20-112, lh=f=>f<=15?f+1.5:18.5, fitN=f=>Math.max(2,Math.floor(room/lh(f))+1); let fs=19, TL; do TL=wrapLines(r.text,fs,q.w-24); while(TL.length>fitN(fs)&&--fs>13);          /* (as many lines as there's room for above what's asked, smaller and closer set if it takes that; Dec 22: a long one was cut off mid-sentence at the Larger text size) */
        const n=fitN(fs); if(TL.length>n) TL[n-1]=TL[n-1].replace(/[\s,.;:]+\S*$/,'')+"\u2026";
        TL.slice(0,n).forEach((ln,k)=>T(ln,q.x+12,q.y+112+k*lh(fs),fs,INK,'left')); }
      { const [u,s]=fitText(what,q.w-66,21,true,0.55); T(u,q.x+58,q.y+q.h-88,s,INK,'left',true); } T("You have "+have,q.x+58,q.y+q.h-68,17,ok?'#2c7a2c':DIM,'left');
      fit(pay,q.x+q.w/2,q.y+q.h-38,q.w-20,21,'#8a5a00','center',true); if(ok) T("Ready to hand in",q.x+q.w/2,q.y+q.h-15,18,'#2c7a2c','center',true); }
    else if(q.h<96){ const x=q.x+Math.min(56,q.h-18)+18, w=q.w-(x-q.x)-58, y=q.y+q.h/2;      /* (a short view: just the bones of it) */
      fit(r.who+"  ·  "+(ok?"hand in":days.toLowerCase()),x,y-12,w,14.5,ok?'#2c7a2c':INK,'left',true); fit(what+"  ("+have+"/"+r.n+")",x,y+6,w,16,INK,'left',true); fit(pay,x,y+23,w,14.5,'#8a5a00','left',true); }
    else { fit(r.who,q.x+76,q.y+26,q.w-140,18,INK,'left',true); const tl=wrapLines(r.text,13.5,q.w-140).slice(0,3); tl.forEach((ln,k)=>T(ln,q.x+76,q.y+42+k*14.5,13.5,INK,'left'));
      const y=q.y+q.h-26; fit(what+"  ("+have+"/"+r.n+")",q.x+12,y,q.w-24,15.5,ok?'#2c7a2c':INK,'left',true);
      fit(pay,q.x+12,y+17,q.w-110,14.5,'#8a5a00','left',true); T(ok?"Hand in":days,q.x+q.w-12,y+17,14.5,ok?'#2c7a2c':left<=1?'#b03020':DIM,'right',ok); } }));
  if(ask.msg) TS(ask.msg,LW/2,B.leave.y-5,16,'#ffe08a','center',true);
}
