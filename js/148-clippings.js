/* ================================================================
   THE CLIPPINGS IN THE SLOUGH SHACK (Dec 31, 2026, the user's: "let multiple newspaper headlines be readable")
   A by the wall brings it up close, over the map (scene 'fishwall', whose key, touch and draw it wraps, as Greg's locker does): the painting itself, the one
   picked bigger and ringed in gold, its headline on a scrap of newsprint underneath and what she makes of it under that. The arrows go to the nearest one that
   way; a tap picks one; back, or a tap off it, shuts it. CLIPS: each one's four corners on the wall, in px of a view of CLIP_VIEW (the room's px) CLIP_K times
   as big; h its headline, s the line under it, k what she thinks (HOMEW.wall has the words, in the same order).
   ================================================================ */
const CLIP_VIEW=[165,70,270,140], CLIP_K=4.5;
HOMEW.wall=[
  {h:"FLORIDA MAN BANNED FROM EVERY DRIVE-THRU IN STATE",s:"WAS ON FOOT"},
  {h:"FLORIDA MAN RETURNS LIBRARY BOOK",s:"LIBRARY: \"THAT IS NOT OURS\""},
  {h:"FLORIDA MAN ARRESTED IN GATOR COSTUME",s:"GATOR ALSO ARRESTED"},
  {h:"FLORIDA MAN WINS PIE CONTEST",s:"WAS NOT ENTERED"},
  {h:"EMPLOYEE OF THE MONTH: FLORIDA MAN",s:"HE DOES NOT WORK HERE",k:"(He framed it anyway.)"},
  {h:"FLORIDA MAN BEATS JOGGER IN MOWER RACE",s:"DEMANDS TROPHY",k:"(...I might know that jogger.)"},
  {h:"FLORIDA MAN CALLS POLICE ON OWN REFLECTION",s:"REFLECTION GOT AWAY"},
  {h:"FLORIDA MAN BORROWS BOAT",s:"BOAT STILL BORROWED"},
  {h:"FLORIDA MAN RESCUES FAMILY OF SIX FROM FLOOD",s:"USED POOL FLOAT",k:"(He framed this one. He's written on it. \"NOT MY FLOAT.\")"},
  {h:"FLORIDA MAN FOUND NOT GUILTY",s:"WAS NOT ON TRIAL"},
  {h:"FLORIDA MAN PAYS FINE IN PENNIES",s:"PENNIES ALSO STOLEN"},
  {h:"FLORIDA MAN BITES SHARK",s:"SHARK EXPECTED TO RECOVER",k:"(It must've been a big story. He's got four copies.)"},
  {h:"FLORIDA MAN ASKS NEWSPAPER TO STOP",s:"THIS IS PAGE ONE",k:"(He's smiling in the picture.)"}];
const CLIPS=[[[47,229],[139,227],[147,278],[175,278],[183,397],[61,398]],[[130,104],[250,95],[273,268],[148,278]],[[248,54],[379,44],[390,220],[264,229]],[[390,171],[474,169],[479,331],[355,336],[352,228],[389,221]],[[274,360],[391,359],[398,452],[283,456]],[[475,258],[601,264],[597,435],[473,431]],[[413,411],[472,413],[473,432],[531,436],[532,572],[415,573]],[[648,87],[777,86],[775,266],[650,264]],[[735,208],[853,211],[849,371],[735,369]],[[829,346],[936,344],[931,482],[823,479]],[[935,383],[1031,386],[1022,535],[911,531],[914,483],[931,481]],[[1009,137],[1139,142],[1133,316],[1002,312]],[[1060,318],[1173,316],[1163,476],[1049,481]]];
const clipMid=i=>{ const P=CLIPS[i], x=P.map(p=>p[0]), y=P.map(p=>p[1]); return [(Math.min(...x)+Math.max(...x))/2,(Math.min(...y)+Math.max(...y))/2]; };
let CLIPW=null;
function openClips(){ CLIPW={i:5,t:0,at:performance.now()}; padVec={x:0,y:0}; padId=null; btnHeld=false; G.player.moving=false; G.scene='fishwall'; sfxAt('fish_wall_open'); }
function closeClips(){ CLIPW=null; G.scene='world'; sfxAt('menu_cancel'); }
const clipLay=()=>{ const w=WIDE?Math.min(SCR_W-70,(VIEW_H-172)*270/140):LW-12, h=w*140/270, card=WIDE?96:150, y=Math.max(10,(VIEW_H-h-card-(WIDE?50:96))/2); return {x:(LW-w)/2,y,w,h,z:w/(CLIP_VIEW[2]*CLIP_K),cx:LW/2,cw:WIDE?Math.min(w,520):LW-28,cy:y+h+12,ch:card}; };
function clipPick(i){ if(i===CLIPW.i) return; CLIPW.i=i; CLIPW.at=performance.now(); sfxAt('menu_move'); }
function clipKey(k){ if(isBack(k)||isOk(k)&&CLIPW.t>250){ closeClips(); return; } const d=isLeft(k)?[-1,0]:isRight(k)?[1,0]:isUp(k)?[0,-1]:isDown(k)?[0,1]:null; if(!d) return;
  const [x,y]=clipMid(CLIPW.i); let best=-1, bs=1e9; CLIPS.forEach((_,i)=>{ if(i===CLIPW.i) return; const [u,v]=clipMid(i), a=(u-x)*d[0]+(v-y)*d[1], c=Math.abs((u-x)*d[1])+Math.abs((v-y)*d[0]); if(a<18||c>a*2.2) return; const s=a+c*1.6; if(s<bs){ bs=s; best=i; } }); if(best>=0) clipPick(best); }
function clipTouch(X,Y){ const L=clipLay(); if(X<L.x-6||X>L.x+L.w+6||Y<L.y-6||Y>L.cy+L.ch){ closeClips(); return; } const u=(X-L.x)/L.z, v=(Y-L.y)/L.z; let best=-1, bs=70; CLIPS.forEach((_,i)=>{ const [a,c]=clipMid(i), d=Math.hypot(a-u,(c-v)*0.8); if(d<bs){ bs=d; best=i; } }); if(best>=0) clipPick(best); }
{ const fk=fishWallKey, ft=fishWallTouch, fd=drawFishWall; fishWallKey=k=>CLIPW?clipKey(k):fk(k); fishWallTouch=(x,y)=>CLIPW?clipTouch(x,y):ft(x,y); drawFishWall=dt=>CLIPW?drawClips(dt):fd(dt); }
const clipWrap=(t,w,font)=>{ m.font=font; const L=[]; let s=''; for(const q of t.split(' ')){ const u=s?s+' '+q:q; if(s&&m.measureText(u).width>w){ L.push(s); s=q; } else s=u; } if(s) L.push(s); return L; };
function drawClips(dt){ const Q=CLIPW, L=clipLay(), im=placeImg('shack'), [vx,vy,vw,vh]=CLIP_VIEW, S=imgOk(im)?im.naturalWidth/600:1, C=HOMEW.wall[Q.i]; Q.t+=dt; heldWorld(); wipeBuf(); scrim(0.7); colOn();
  b.save(); b.imageSmoothingEnabled=true; b.imageSmoothingQuality='high'; b.fillStyle='#1c120b'; b.beginPath(); b.roundRect(L.x-5,L.y-5,L.w+10,L.h+10,6); b.fill();
  if(imgOk(im)){ b.drawImage(im,vx*S,vy*S,vw*S,vh*S,L.x,L.y,L.w,L.h); b.fillStyle='rgba(18,10,6,.34)'; b.fillRect(L.x,L.y,L.w,L.h);
    const e=easeOut(clamp((performance.now()-Q.at)/170,0,1)), P=CLIPS[Q.i], [mx,my]=clipMid(Q.i), g=1+0.2*e, X=clamp(L.x+mx*L.z,L.x+76*L.z*g,L.x+L.w-76*L.z*g), Y=clamp(L.y+my*L.z,L.y+100*L.z*g,L.y+L.h-100*L.z*g), z=L.z*g;
    const path=()=>{ b.beginPath(); P.forEach((p,i)=>b[i?'lineTo':'moveTo'](X+(p[0]-mx)*z,Y+(p[1]-my)*z)); b.closePath(); };
    b.save(); b.shadowColor='rgba(0,0,0,.7)'; b.shadowBlur=12*SC; b.shadowOffsetY=4*SC; b.fillStyle='#e8dcc0'; path(); b.fill(); b.restore();
    b.save(); path(); b.clip(); b.drawImage(im,vx*S,vy*S,vw*S,vh*S,X-mx*z,Y-my*z,L.w*g,L.h*g); b.restore(); b.strokeStyle='#ffd24a'; b.lineWidth=2; b.lineJoin='round'; path(); b.stroke(); }
  /* the headline, on newsprint */
  b.save(); b.translate(L.cx,L.cy+L.ch/2); b.rotate(-0.006); b.shadowColor='rgba(0,0,0,.55)'; b.shadowBlur=8*SC; b.shadowOffsetY=3*SC; b.fillStyle='#ece2c8'; const w=L.cw, h=L.ch; b.beginPath(); b.moveTo(-w/2,-h/2); b.lineTo(w/2,-h/2+1); for(let i=0;i<=14;i++) b.lineTo(w/2-w*i/14,h/2-((i*37)%5)*0.9); b.closePath(); b.fill(); b.shadowColor='transparent'; b.strokeStyle='rgba(58,40,22,.75)'; b.lineWidth=1.2; b.stroke(); b.fillStyle='rgba(58,40,22,.5)'; b.fillRect(-w/2+14,-h/2+9,w-28,1.4); b.fillRect(-w/2+14,-h/2+12,w-28,0.6); b.restore(); b.restore(); blit();
  m.save(); m.scale(SC,SC); m.textAlign='center'; m.fillStyle='#241a10'; const F='px Georgia,"Times New Roman",serif', room=L.cw-36; let fs=24, H=clipWrap(C.h,room,'bold '+fs+F); while((H.length>(WIDE?2:3)||H.length*fs*1.08+fs*1.15>L.ch-26)&&fs>12){ fs-=0.5; H=clipWrap(C.h,room,'bold '+fs+F); } const s2=fs*0.7, tall=H.length*fs*1.08+s2*1.5; let y=L.cy+7+(L.ch-7-tall)/2+fs*0.86;
  m.font='bold '+fs+F; H.forEach(t=>{ m.fillText(t,L.cx,y); y+=fs*1.08; }); m.font='italic '+s2+F; m.fillStyle='#4a3826'; m.fillText(C.s,L.cx,y+s2*0.1);
  if(C.k){ const f=WIDE?19:19, K=clipWrap(C.k,L.cw,f+'px '+FONT); K.forEach((t,i)=>{ const Y=L.cy+L.ch+(WIDE?24:30)+i*f*1.25; m.fillStyle='#0a0f2a'; m.fillText(t,L.cx+1,Y+1); m.fillStyle='#fff6dc'; m.fillText(t,L.cx,Y); }); } m.restore(); }
lookAct=(was=>function(){ const q=lookNear(); if(!q||q.n!=='clippings'||G.area!=='shack') return was(); const P=G.player, S=homesS(); P.dir=0; P.moving=false; if(S.clips){ openClips(); return true; } S.clips=G.day; playStory(WELLW.clippings[0].concat([{run:openClips}])); return true; })(lookAct);
