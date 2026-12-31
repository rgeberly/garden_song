/* ================================================================
   THE TEAM ATTACKS THEMSELVES (Dec 27, 2026; how they work: js/123-team-attacks.js; the user's words on each: drafts/team-attacks-draft.md)
   Each: id, name, who (whose, in the order their faces come), desc, fights (how many won together first) and needs (moves they must know),
   mp (each pays), pow (times both their best moves added together: 1.33 is a third more than their turns apart), tgt ('foe' one, 'foes'
   every one, 'party', 'us' just themselves), sheets (effects it plays) and pics (pictures of its own), kface (Kaitlyn's face in the cut-in),
   learn (the lines when they've worked it out) and show(S), which lays it all out in ms from its start.
   ================================================================ */
/* ---------- bits they share ---------- */
/* an item's picture, len across, turned */
function teamPic(c,key,x,y,len,rot=0,a=1){ const im=shopCut(key); if(!im) return; const k=len/Math.max(im.width,im.height); c.save(); c.globalAlpha*=a; c.translate(x,y); c.rotate(rot); c.scale(k,k); c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high'; c.drawImage(im,-im.width/2,-im.height/2); c.restore(); }
/* a little heart, r across half of it */
function teamHeart(c,x,y,r,col,a=1){ c.save(); c.globalAlpha*=a; c.translate(x,y); c.scale(r,r); c.beginPath(); c.moveTo(0,0.9); c.bezierCurveTo(-1.5,-0.1,-0.9,-1.1,0,-0.45); c.bezierCurveTo(0.9,-1.1,1.5,-0.1,0,0.9); c.closePath(); c.fillStyle=col; c.fill(); c.lineWidth=0.22; c.strokeStyle='rgba(60,16,30,.7)'; c.stroke(); c.restore(); }
/* hearts drifting up from somewhere, as a thing of the show's own */
const teamHearts=(S,t,at,n=5,col='#ff8fb0')=>{ for(let i=0;i<n;i++){ const dx=rnd(-22,22), d=i*70, z=rnd(3.4,5.4), w=rnd(0,TAU); S.prop(t+d,t+d+950,null,(c,u)=>{ const q=at(); teamHeart(c,q.x+dx+Math.sin(u*5+w)*5,q.y-10-u*42,z*(u<0.2?u/0.2:1),col,Math.min(1,(1-u)*2.2)); }); } };
/* HP back to one of them, as strong as the show is */
const teamMend=(S,by,id,share)=>teamAs(by,()=>{ if(standing(id)) mendMember(id,member(id).maxhp*share*S.k*healMul(by)); });
const teamHead=(S,id)=>{ const A=teamNow(), s=A?teamAt(S,id,A.t):slotOf(id), z=teamSize(s.y); return {x:s.x,y:s.y-(s.up||0)-(HEAD_UP[id]||36*(MEMBER_SIZE[id]||1))*z}; };
/* where her hand is in a frame of her holding something up (js/85), her feet at 0,0 */
const teamHold=i=>{ const H=handsOf('kaitlyn'); return H?H.h[clamp(i,0,H.h.length-1)]:[14,-120]; };
/* throwing: her turning kick's first frames are an overhand throw in every outfit, and her hand in each */
const THROW={plain:{1:[30,-112],2:[-15,-94],3:[-26,-100],4:[57,-119]},bikini:{1:[24,-112],2:[-30,-102],3:[42,-122],4:[58,-116]},nb:{1:[36,-120],2:[-42,-97],3:[20,-125],4:[42,-128]},sd:{1:[-38,-114],2:[-22,-128],3:[26,-138],4:[47,-125]},cb:{1:[-30,-61],2:[4,-67],3:[51,-127],4:[47,-130]}};
/* (which frames those are: in her sundress it's her item move's that go over her head) */
const THROW_ROW=()=>kLook()==='sd'?['item',[8,10,11],[12,13,14,15]]:kLook()==='cb'?['item',[9,10,11],[12,13,14,15]]:['kick2',[1,2,3],[4,5,5,4]];

/* (the cut-in's own sound) */
[SM('team_up',"Menus","A team attack begins","In a fight, as their faces come across the screen.",[['sword',0.55],['whoosh',0.8,60]])].forEach(M=>{ SFX_MOMENTS.push(M); SFX_BY_ID[M.id]=M; });

/* ---------- Kaitlyn and Dizzy ---------- */
TEAMS.push({id:'goodgirls',name:"Good Girls",who:['kaitlyn','dizzy'],free:true,mp:3,payer:'kaitlyn',pow:1.33,tgt:'foe',kface:'kaitlyn-big-smile',
  desc:"Kaitlyn throws the good stick, right through the pest. Dizzy is old. Dizzy is not THAT old. One foe, hit hard twice, and she brings the stick back: a little HP for both of them.",
  learn:[{say:'dizzy',text:"*thump. thump. thump.* (She's found a stick.)"},{say:'kaitlyn',text:"Oh, that's a GOOD stick. You want me to throw it?",face:'kaitlyn-big-smile'},{say:'dizzy',text:"*WOOF!*"}],
  pics:[()=>shopCut('the good stick'),()=>dizzyMapImg()],
  show(S){
    const K='kaitlyn', D='dizzy', f=S.f, k=S.home[K], zk=teamSize(k.y), STICK='the good stick', L=30, T=THROW[kLook()], rel=975, hand=t=>{ let h; if(t<790) h=teamHold(t<240?Math.floor(t/60):[5,6,7,6,5,6,7][Math.min(6,Math.floor((t-240)/79))]); else { const i=1+Math.min(3,Math.floor((t-790)/62)), a=T[i], z=T[Math.min(4,i+1)], u=((t-790)/62)%1; h=[a[0]+(z[0]-a[0])*u,a[1]+(z[1]-a[1])*u]; } return {x:k.x+h[0]*zk,y:k.y+h[1]*zk}; };
    /* she holds it up, waggles it, and throws */
    S.mv(K,0,240,'item',[0,1,2,3]); S.mv(K,240,550,'item',[5,6,7,6,5,6,7]); const TR=THROW_ROW(); S.mv(K,790,186,TR[0],TR[1]); S.mv(K,976,210,TR[0],TR[2]);
    S.do(110,()=>sfxAt('item_out')); S.snd(900,'whoosh',0.8);
    S.prop(110,rel,k.y+1,(c,u,t)=>{ const h=hand(t+110), z=Math.min(1,t/110); teamPic(c,STICK,h.x,h.y-3,L*z*zk,-0.5+(t+110>790?(t-680)/186*1.4:Math.sin(t/70)*0.25)); });
    /* Dizzy knows exactly what that is */
    S.do(300,()=>dizzyVoice('woof')); S.mv(D,300,170,'ready',null,{arc:9}); S.mv(D,470,170,'ready',null,{arc:11}); S.mv(D,640,170,'ready',null,{arc:8});
    /* through it, end over end, up, and down behind */
    const ch=S.chest(f), p0={x:k.x+T[4][0]*zk,y:k.y+T[4][1]*zk}, hit1=rel+clamp(Math.hypot(ch.x-p0.x,ch.y-p0.y)*0.95,170,330), gr=S.back(f,WIDE?64:26), down=hit1+560;
    S.prop(rel,hit1,foeSpot(f).y+2,(c,u,t)=>{ const x=p0.x+(ch.x-p0.x)*u, y=p0.y+(ch.y-p0.y)*u-Math.sin(u*Math.PI)*16; teamPic(c,STICK,x,y,L,t/38); if(FX2) glow({x,y,size:rnd(3,5),life:240,col:'#e8c890',a:0.5}); });
    S.hit(hit1,K,f,0.45,{mark:'bash',snd:'kick_hit',heft:1.3});
    S.prop(hit1,down,gr.y+3,(c,u)=>{ const x=ch.x+(gr.x-ch.x)*u, y=ch.y+(gr.y-7-ch.y)*u-Math.sin(u*Math.PI)*58; teamPic(c,STICK,x,y,L,u*13); });
    S.do(down,()=>{ wayDust(gr.x,gr.y,0.5); hitSound('wood_step',0.7); });
    /* and off she goes, straight through as well */
    const at=S.front(D,f,'attack',4), go=rel-30, run=clamp(Math.hypot(at.x-S.home[D].x,at.y-S.home[D].y)*3.1,430,900), hit2=Math.max(hit1+260,go+run);
    S.do(go,()=>{ dizzyVoice('woof'); wayDust(S.home[D].x,S.home[D].y,0.6); }); S.mv(D,go,hit2-go,'map','run_east',{to:at,ease:'in',pace:34});
    S.hit(hit2,D,f,0.55,{mark:'gums',snd:'chomp',heft:1.7}); const thr=Math.max(hit2+230,down+20); S.mv(D,hit2,thr-hit2,'map','run_east',{to:{x:gr.x-24,y:gr.y},ease:'lin',pace:34});
    /* got it */
    const got=thr+230; S.mv(D,thr,230,'map','idle_east'); S.prop(down,got-60,gr.y+3,c=>teamPic(c,STICK,gr.x,gr.y-7,L,0.2));
    const held=(c,m)=>teamPic(c,STICK,m[0],m[1]+2,34,0.55), by={x:k.x+78*zk,y:k.y+3}, home=clamp(Math.hypot(by.x-gr.x,by.y-gr.y)*3.6,520,1050), back=got+home;
    S.do(got-60,()=>sfxAt('item_toss')); S.mv(D,got-60,60,'map','idle_east',{mouth:held}); S.mv(D,got,home,'map','run_west',{to:by,ease:'lin',pace:36,mouth:held}); S.mv(D,back,620,'map','idle_west',{mouth:held});
    /* good girl */
    S.mv(K,back-60,680,'victory',[1,2,3,4,5,6,7,8,9]); S.do(back+90,()=>{ const h=teamHead(S,D); pop("Good girl!",h.x-6,h.y-16,'#ffd8a0',24); dizzyVoice('woof'); teamMend(S,K,K,0.12); teamMend(S,K,D,0.12); });
    teamHearts(S,back+90,()=>teamHead(S,D),5); const h=S.home[D], d=Math.hypot(h.x-by.x,h.y-by.y); S.mv(D,back+620,clamp(d*4,200,520),'map',h.x>by.x?'walk_east':'walk_west',{to:h,ease:'lin',mouth:held}); }});

/* ---------- more they share ---------- */
/* Kaitlyn in to pest f (null: before all of them) and through one of her kicks: {hit, end}, ms. q: how quick */
function teamKick(S,t,row,f,o={}){ const K='kaitlyn', R=KICK_WAY[kLook()][row], q=o.q||1; t=S.go(K,t,f?S.front(K,f,row,R[2][0],0.46):S.group(K,o.reach||70),o.ms); t=S.mv(K,t,R[1]*q,row,R[0],{arc:kLook()==='cb'&&row==='moon'?0:o.arc||0}); const hit=t; t=S.mv(K,t,R[3]*(o.stay||1),row,R[2]); return {hit,end:S.mv(K,t,R[5],row,R[4])}; }
/* a friend's blow in the frames and hops of their own (WAYS, 81-impact.js), from wherever they are: o: ms to the blow, to, flip, stay (how long at it), keep (don't go home) */
function teamBlow(S,id,t,k,f,o={}){ const Y=WAYS[id][k], from={...S.pos[id]}, to=o.to||(f?S.front(id,f,Y.hit[0],Y.hit[1],o.deep):S.group(id)), at=(a,z,w)=>({x:a.x+(z.x-a.x)*w,y:a.y+(z.y-a.y)*w,up:(a.up||0)+((z.up||0)-(a.up||0))*w}); let T=t;
  const run=(L,d,a,z)=>L.forEach(([s,fr,sh,w0,w1,arc=0])=>{ S.mv(id,T,d*sh,s,fr,{to:at(a,z,w1),arc:arc>1?arc:0,ease:arc>1?'lin':'',flip:o.flip}); T+=d*sh; });
  run(Y.in,o.ms||430,from,to); const hit=T, st=o.stay||Y.afterMs; if(Y.loop){ S.mv(id,T,st,Y.after[0][0],Y.after[0][1],{loop:Y.loop,flip:o.flip}); T+=st; if(Y.land) run(Y.land,Y.landMs,from,to); } else run(Y.after,st,from,to);
  if(!o.keep) run(Y.out,o.outMs||Y.outMs,S.home[id],to); return {hit,end:T}; }
/* a tune: [[note or null, beats], ...], C4 is 0; beat in ms at the fight's usual speed */
function teamTune(S,t,L,beat,vol=0.5){ const all=L.reduce((a,q)=>a+q[1],0)*beat/1000; S.do(t,()=>{ if(!AC) return; const k=paceK(); duckMusic(all+0.3); let at=AC.currentTime+0.02; L.forEach(([n,d])=>{ const s=d*beat/1000/k; if(n!=null) [].concat(n).forEach(x=>flute(x,at,Math.max(0.09,s*0.96),vol)); at+=s; }); }); return t+all*1000; }
/* notes drifting from one place to another */
function teamNotes(S,t0,t1,from,to,o={}){ let i=0; for(let t=t0;t<t1;t+=o.every||150,i++){ const col=(o.cols||ULT_COLS)[i%(o.cols||ULT_COLS).length], ph=rnd(0,TAU), z=rnd(11,16)*(o.size||1), dy=rnd(-14,14), two=i%3===1; S.prop(t,t+(o.ms||950),null,(c,u)=>{ const a=from(), b1=to(), x=a.x+(b1.x-a.x)*u, y=a.y+(b1.y-a.y)*u+Math.sin(u*6+ph)*(o.wave||9)+dy*u; c.globalAlpha*=Math.min(1,u*6,(1-u)*3); ultNote(c,x,y,z,col,Math.sin(u*5+ph)*0.3,two); }); } }
const TEAM_WARM=['#c8501e','#a83268','#3a6aa8'];
const teamLip=S=>()=>{ const A=teamNow(), s=A?teamAt(S,'kaitlyn',A.t):S.home.kaitlyn, z=teamSize(s.y); return {x:s.x+34*z,y:s.y-(s.up||0)-88*z}; };
/* her flute, from t for ms (kept in time with the row, whatever she has on) */
const teamPlay=(S,t,ms,o={})=>S.mv('kaitlyn',t,ms,'flute',m=>fluteFrame(m,82),o);
/* a chance, better for whoever's focused */
const teamP=(S,p)=>lucky(Math.min(1,p*S.k));
const teamSay=(S,t,id,text,col='#ffe8b0',size=20)=>S.do(t,()=>{ const h=teamHead(S,id); pop(text,h.x,h.y-10,col,size); });
/* the two (n) of the party worst off */
const teamWorst=n=>B.party.filter(id=>standing(id)&&member(id).hp<member(id).maxhp).sort((a,z)=>member(a).hp/member(a).maxhp-member(z).hp/member(z).maxhp).slice(0,n);
const teamEnvenom=f=>{ if(f.hp>0) foeStatus(f,'venom',venomDmg('ivy'),'ivy'); };
const teamStop=(S,f,p,boss)=>{ if(f.hp>0&&teamP(S,f.boss?boss:p)) foeStatus(f,'bound'); };
/* one frame of somebody's, their feet at 0,0 (for a drawing of its own: S.mv's k as a function) */
const teamFrame=(c,id,k,i)=>{ const a=PARTY_ART[id]&&PARTY_ART[id][k]; if(a&&a.f&&poseReady(a)) partyFrame(c,a.f[clamp(i|0,0,a.f.length-1)],a.ax,a.ay,0,0); else drawStance(c,id,0,0); };
/* red drops as well as Ivy's green: Dracula's been at it too (drawTroubles, 12-battle.js) */
const teamBlood=q=>{ if(q&&(q.hp>0||q.linger)) troubleFx(q,'blood'); };
/* small pictures of their own (tools/build_team.py) */
const TEAM_PIC={}, teamArt=k=>TEAM_PIC[k]||(TEAM_PIC[k]=fetchImg('assets/sprites/team_'+k+'.webp'));
let IMG_BOOT=null; const bootImg=()=>{ if(!IMG_BOOT) IMG_BOOT=fetchImg('assets/sprites/team_boot.webp'); return IMG_BOOT; };
/* one of the garden's birds (creatures.png), facing the way it goes */
function teamBird(c,kind,x,y,t,size,left){ const F=typeof CREATURE_ART!=='undefined'&&CREATURE_ART[kind]; if(!F||!imgOk(IMG_CREATURES)) return; const [sx,sy,w,h]=F[Math.floor(t/(creatureKind(kind).cycle*0.55/F.length))%F.length], k=size/SC; c.save(); c.translate(x,y); c.scale(left?-k:k,k); c.imageSmoothingEnabled=true; c.drawImage(IMG_CREATURES,sx,sy,w,h,-w/2,-h/2,w,h); c.restore(); }
function teamPelican(c,x,y,t,w){ const im=flyImg(); if(!im) return; const F=PELICAN.fly, f=Math.floor(t/26)%F.n, q=w/F.span; c.save(); c.translate(x,y); c.imageSmoothingEnabled=true; c.drawImage(im,f%F.cols*F.w,Math.floor(f/F.cols)*F.h,F.w,F.h,-F.cx*q,-F.cy*q,F.w*q,F.h*q); c.restore(); }

/* ---------- Kaitlyn and Ivy ---------- */
TEAMS.push({id:'charmer',name:"Snake Charmer",who:['kaitlyn','ivy'],fights:8,mp:8,pow:1,tgt:'foe',kface:'kaitlyn-incantation',
  desc:"A slow, wobbly tune, and Ivy rises. One foe, bitten as hard as both their turns: Venom for certain, and it's too charmed to move this round.",
  learn:[{say:'kaitlyn',text:"(Every time I play that one, she sways.)",face:'kaitlyn-questioning'},{say:'ivy',text:"*sway, sway*"},{say:'kaitlyn',text:"And they can't stop LOOKING at her.",face:'kaitlyn-grin'}],
  show(S){ const K='kaitlyn', I='ivy', f=S.f, beat=138, end=teamTune(S,60,[[14,1],[16,1],[17,2],[16,2],[14,2],[null,1],[14,1],[16,1],[17,1],[21,1],[16,1],[17,1],[14,2]],beat,0.5), near=S.front(I,f,'spell',6,0.12), at=()=>S.chest(f);
    S.sky(0,end+300,{dark:0.42,col:'#2a1038'}); teamPlay(S,0,end); teamNotes(S,120,end-300,teamLip(S),()=>teamHead(S,I),{cols:['#d8b0ff','#ffd890','#a8f0c0'],every:210});
    /* up she comes, and over to it, swaying, and it can't look away */
    S.mv(I,160,420,'spell',[3,4,5]); S.mv(I,580,end-580-260,'spell',m=>5+Math.floor(m/120)%9,{to:{x:near.x-8,y:near.y},sway:9,swayMs:210});
    S.prop(900,end,foeSpot(f).y+2,(c,u,t)=>{ const q=at(); for(let i=0;i<3;i++){ const a=t/320+i*TAU/3; ultNote(c,q.x+Math.cos(a)*30,q.y-30+Math.sin(a)*9,11,['#d8b0ff','#ffd890','#a8f0c0'][i],0,i===1); } });
    const w=teamBlow(S,I,end-260,'attack',f,{ms:260,outMs:360}); S.do(w.hit-120,()=>hitSound('ssssss',0.8));
    S.hit(w.hit,I,f,1,{mark:'fangs',snd:'bite',heft:1.6,then:q=>{ teamEnvenom(q); teamStop(S,q,1,0.4); }}); S.mv(K,end,60,'flute',[0]); }});

TEAMS.push({id:'boot',name:"Snake in My Boot",who:['kaitlyn','ivy'],fights:25,needs:[['kaitlyn','moon'],['ivy','burst']],mp:12,pow:1.3,tgt:'foe',kface:'kaitlyn-battle-shout',
  desc:"The kick lands. Then Ivy does. The hardest hit the two of them have, and twice as hard if the foe has Venom or Poison, which it uses up.",pics:[()=>bootImg()],
  learn:[{say:'kaitlyn',text:"Ivy? Have you seen my other...",face:'kaitlyn-questioning'},{say:'ivy',text:"(A little forked tongue comes up out of the boot.)"},{say:'kaitlyn',text:"...I have an idea.",face:'kaitlyn-grin'}],
  show(S){ const K='kaitlyn', I='ivy', f=S.f, k=S.home[K], zk=teamSize(k.y), sick=()=>f.st.venom||f.st.poison>0; let twice=1;
    /* in she goes */
    S.mv(I,0,420,'attack',[1,2,3,4],{to:{x:k.x+16*zk,y:k.y+1}}); S.mv(I,420,200,'focus',[4,5,7,8],{to:{x:k.x+27*zk,y:k.y+1},a:[1,0],sc:0.8}); S.mv(K,60,560,'focus',[1,2,3,4,5,4,3,2,1]);
    S.do(430,()=>hitSound('ssssss',0.6)); S.do(600,()=>{ sfxAt('item_out'); const s=slotOf(K); burst(s.x+24*zk,s.y-8,'#e8c06a',8,0.06); });
    S.mv(I,620,5,'focus',[8],{a:[0,0],hold:true});
    const w=teamKick(S,650,'karate',f); S.do(w.hit-140,()=>{ hitSound('whoosh',0.9); twice=sick()?2:1; });
    S.hit(w.hit,K,f,0.5,{mark:'karate',snd:'kick_hit',heft:1.6,mul:()=>twice});
    /* and there's a snake in it */
    const T=w.hit, ch=S.chest(f), p=foeSpot(f), up=T+640, L=84, gr=S.front(I,f,'attack',9,0.1), bx=ch.x-36, by=p.y+3;
    S.prop(T+250,up+620,p.y+2,(c,u,t)=>{ const im=bootImg(); if(!imgOk(im)) return; const g=Math.min(1,t/150), z=(g<1?g*(1.5-0.5*g):1)*(t<260?1+Math.sin(t/260*Math.PI)*0.12:1), j=Math.sin(Math.min(1,t/300)*Math.PI)*22, h=L*z, wd=h*im.naturalWidth/im.naturalHeight; c.globalAlpha*=clamp((up+620-T-250-t)/200,0,1); c.translate(bx,by-j); c.rotate(-0.12*Math.max(0,1-t/260)); c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high'; c.drawImage(im,-wd*0.55,-h,wd,h); });
    S.do(T+250,()=>hitSound('ssssss',1));
    S.hit(up,I,f,0.5,{mark:'fangs',snd:'bite',heft:2,mul:()=>twice,then:q=>{ if(twice>1){ q.st.venom=null; q.st.poison=0; } }});
    S.back2(K,w.end+120); S.mv(I,up+430,190,'focus',[8,7,5,4],{to:{x:gr.x,y:gr.y},a:[0,1],ease:'out'}); S.mv(I,up+620,430,'attack',[11,12,13,14],{to:S.home[I],ease:'lin'}); }});

/* ---------- Kaitlyn and Tiny One ---------- */
TEAMS.push({id:'duet',name:"Morning Duet",who:['kaitlyn','tiny'],fights:8,mp:12,pow:0,tgt:'party',kface:'kaitlyn-warm-smile',
  desc:"She plays a line and he sings it back, the way it was the first morning. Half of everyone's HP back, and every trouble shaken off.",
  learn:[{say:'tiny',text:"*tweedle-dee, tweedle-DEE!*"},{say:'kaitlyn',text:"You've been practicing!",face:'kaitlyn-amazed'},{say:'kaitlyn',text:"Okay. I'll start, and you come in.",face:'kaitlyn-warm-smile'}],
  show(S){ const K='kaitlyn', T='tiny', k=S.home[K], zk=teamSize(k.y), beat=165, A=[[23,1],[20,1],[18,1],[16,1],[18,1],[20,1]], mid=teamTune(S,120,A,beat,0.5), m2=teamTune(S,mid,A.map(([n,d])=>[n+12,d]),beat,0.3), end=teamTune(S,m2,[[[16,23],1],[[20,28],1],[[23,32],3]],beat,0.4), side={x:k.x+40*zk,y:k.y+2,up:70*zk};
    /* the sun comes up */
    S.sky(0,end+700,{in:900,out:600,draw:(c,a,t)=>{ const u=Math.min(1,t/end), y=fieldY(250)-u*92, x=S.mid.x+60; c.globalAlpha=a*0.42; const g=c.createLinearGradient(0,y-170,0,y+190); g.addColorStop(0,'rgba(255,190,120,0)'); g.addColorStop(0.5,'#ffb870'); g.addColorStop(1,'rgba(255,170,120,.35)'); c.fillStyle=g; c.fillRect(FX0()-60,y-170,SCR_W+120,430); c.globalAlpha=1; if(FX2){ glowAt(x,y,112,'#ffb858',a*0.5); glowAt(x,y,40,'#fff0c0',a*0.85); c.globalCompositeOperation='lighter'; for(let i=0;i<12;i++){ const r=i/12*TAU+t/5200; c.save(); c.translate(x,y); c.rotate(r); c.globalAlpha=a*0.13*(0.6+0.4*Math.sin(t/400+i*2)); c.fillStyle='#ffe0a0'; c.beginPath(); c.moveTo(0,-4); c.lineTo(430,-30); c.lineTo(430,30); c.lineTo(0,4); c.fill(); c.restore(); } } }});
    teamPlay(S,0,end); S.mv(T,150,420,'attack',[6,7,8,9,10,11],{to:side,ease:'out'}); S.mv(T,570,mid-570,'attack',[6,7,8,9,10,11],{loop:58}); S.mv(T,mid,end-mid,'sing',[4,5,6,7,9,10,11,12,13,14,15,16,17,18,19],{loop:82});
    teamNotes(S,150,mid,teamLip(S),()=>({x:S.mid.x+90,y:fieldY(170)}),{every:170,cols:TEAM_WARM}); teamNotes(S,mid,end,()=>{ const h=teamHead(S,T); return {x:h.x+14,y:h.y+8}; },()=>({x:S.mid.x+90,y:fieldY(170)}),{every:150,size:0.8,cols:TEAM_WARM});
    S.do(end-150,()=>{ hitSound('heal_three'); B.party.filter(standing).forEach(m=>{ Object.keys(STATUS).forEach(q=>{ if(B.st[m]) B.st[m][q]=0; }); teamMend(S,K,m,0.5); const p=slotOf(m); burst(p.x,headOf(m)+14*p.s,'#ffe8a0',9,0.08); }); });
    S.mv(K,end,420,'victory',[1,2,3,4]); S.back2(T,end+80); S.mv(K,end+420,60,'victory',[7]); }});

const TEAM_BIRDS=['carolina wren','cardinal','bluebird','hummingbird','carolina wren','cardinal','kestrel','bluebird','carolina wren','cardinal','hummingbird'];
TEAMS.push({id:'birds',name:"Every Bird in Sweetbay",who:['kaitlyn','tiny'],fights:25,needs:[['kaitlyn','thorn'],['tiny','trill']],mp:16,pow:1.4,tgt:'foes',kface:'kaitlyn-battle-shout',
  desc:"One whistle, one chirp, and here they come: twelve quick hits on whoever's in the way, each likely to leave a foe Blind. The pelican is last. The pelican is not subtle.",pics:[()=>flyImg()||true],
  learn:[{say:'tiny',text:"*CHEEP!*"},{run:()=>sfxAt('bird_flock')},{say:'kaitlyn',text:"Did you just invite... ALL of them?",face:'kaitlyn-amazed'}],
  show(S){ const K='kaitlyn', T='tiny', beat=120, many=S.foes.length>1?1.4:1; teamPlay(S,0,620); S.mv(T,120,620,'sing',[2,3,5,6,7,9,10,11,14,15,16]); teamTune(S,60,[[19,1],[24,1],[28,3]],beat,0.5); S.do(420,()=>hitSound('tiny_tweet',0.8));
    S.sky(300,4300,{in:500,out:400,dark:0.16,col:'#402a50'}); S.mv(K,620,420,'item',[3,4,5,6]); S.mv(K,1040,3000,'item',[6,7,5,7],{loop:170}); S.mv(T,740,3300,'attack',[6,7,8,9,10,11],{loop:58,to:{up:26}});
    const wing=o=>{ S.do(o.t,()=>{ const L=liveFoes(); o.f=L.length?L[ri(0,L.length-1)]:S.last||S.foes[0]; }); S.prop(o.t+1,o.t+o.fly+o.off,null,(c,u,t)=>{ if(!o.f) return; const q=S.chest(o.f), x0=FX0()-40, y0=o.y0, X1=FX1()+60; let x,y; if(t<o.fly){ const v=t/o.fly; x=x0+(q.x-x0)*v; y=y0+(q.y-y0)*v*v; } else { const v=(t-o.fly)/o.off; x=q.x+(X1-q.x)*v; y=q.y-(q.y-BAND_TOP()+50)*v*0.8; } o.draw(c,x,y,t); }); };
    TEAM_BIRDS.forEach((kind,i)=>{ const o={t:760+i*200,fly:430,off:420,y0:fieldY(150)+((i*53)%120),draw:(c,x,y,t)=>teamBird(c,kind,x,y,t+i*77,kind==='kestrel'?1.7:1.55)}; wing(o);
      S.hit(o.t+o.fly,T,()=>o.f,1/14,{mul:()=>many,mark:kind==='kestrel'?'claws':'beak',jit:true,snd:i%2?'peck':'light_swing_weapon',vol:0.7,heft:0.55,then:q=>{ if(q.hp>0&&teamP(S,q.boss?0.12:0.3)) foeStatus(q,'blind'); }}); if(i%3===0) S.snd(o.t+60,'whoosh',0.45); });
    const p={t:760+11*200+260,fly:620,off:620,y0:fieldY(110),draw:(c,x,y,t)=>teamPelican(c,x,y,t,128)}; wing(p); S.snd(p.t+120,'whoosh',1); S.hit(p.t+p.fly,K,()=>p.f,3/14,{mul:()=>many,mark:'bash',snd:'heavy_hit',heft:2.1}); S.do(p.t+p.fly+40,()=>hitSound('punch_strong',0.7));
    S.back2(T,p.t+p.fly+260,260); S.mv(K,p.t+p.fly+100,520,'victory',[1,2,3,4,5,6]); }});
[SM('bird_flock',"Animals and voices","A great many birds","As Tiny One calls them all in: learning Every Bird in Sweetbay.",[['tiny_tweet',0.8],['peck',0.5,150],['tiny_tweet',0.5,260],['tiny_songs',0.6,420],['whoosh',0.6,500]])].forEach(M=>{ SFX_MOMENTS.push(M); SFX_BY_ID[M.id]=M; });

/* ---------- Kaitlyn and Tituba ---------- */
TEAMS.push({id:'delivery',name:"Special Delivery",who:['kaitlyn','tituba'],fights:8,mp:5,pow:0.92,tgt:'foe',kface:'kaitlyn-grin',
  desc:"Kaitlyn throws the cat. The cat has agreed to this. One foe: always critical, never dodged, and she goes through its pockets while she's there.",
  learn:[{say:'tituba',text:"(She climbs into Kaitlyn's arms. She looks at the pest across the field. She looks at Kaitlyn.)"},{say:'kaitlyn',text:"...No. Really?",face:'kaitlyn-questioning'},{say:'tituba',text:"Mrrow.",meow:true}],
  show(S){ const K='kaitlyn', C='tituba', f=S.f, k=S.home[K], zk=teamSize(k.y), T=THROW[kLook()], hd=i=>{ const h=teamHold(i); return {x:k.x+h[0]*zk,y:k.y+1,up:-h[1]*zk-10*zk}; }, pt=q=>({x:k.x+q[0]*zk,y:k.y+1,up:-q[1]*zk-12*zk});
    S.mv(K,0,260,'item',[0,1,2,3]); S.mv(K,260,640,'item',[4,5,6,7,6,5]); const TR=THROW_ROW(); S.mv(K,900,170,TR[0],TR[1]); S.mv(K,1070,230,TR[0],TR[2]);
    /* up into her hand, and a little wait there, tail going */
    S.mv(C,40,130,'attack2',[1,2]); S.do(150,()=>sfxAt('item_toss')); S.mv(C,170,360,'attack2',[12,13],{to:hd(6),arc:26,ease:'lin'}); S.mv(C,530,370,'spell',[8,9,10,11,12,13],{loop:75,sway:1.2,swayMs:60});
    S.do(640,()=>tituMeowAt(0.7)); S.mv(C,900,60,'spell',[13],{to:pt(T[1]),ease:'lin'}); S.mv(C,960,60,'whirl',[6],{to:pt(T[2]),ease:'lin'}); S.mv(C,1020,60,'whirl',[7],{to:pt(T[4]),ease:'lin'});
    const at=S.front(C,f,'attack',18,0.34), fly=clamp(Math.hypot(at.x-k.x,at.y-k.y)*1.05,260,400), hit=1080+fly; S.snd(1050,'whoosh',1);
    S.mv(C,1080,fly,'whirl',[7,8,9,10,11,6],{to:{...at,up:34},arc:30,ease:'lin',loop:52});
    S.hit(hit,C,f,1,{crit:true,sure:true,mark:['claws','claws'],jit:true,snd:'slash',heft:2,then:q=>{ if(q.fled) return; const r=trySteal(C,q); if(r.k) tally().took.push(GOODS[r.k].name); }});
    /* down, a look round, and home for a wash */
    S.mv(C,hit,330,'attack',[17,18,19,20,21],{to:{...at,up:0}}); const h=S.back2(C,hit+330); S.mv(C,h,190,'item',[1,2,3]); S.mv(C,h+190,820,'item',[4,5,6,7,8,9,10,11,12]); S.mv(C,h+1010,170,'item',[13,14,15]);
    S.mv(K,1300,hit-1300+120,'focus',[0]); S.mv(K,hit+140,640,'victory',[1,2,3,4,5,6,7]); }});

TEAMS.push({id:'moons',name:"Two Moons",who:['kaitlyn','tituba'],fights:25,needs:[['kaitlyn','moon'],['tituba','moonslash']],mp:12,pow:1.27,tgt:'foes',sheets:['sylph1_moon'],kface:'kaitlyn-determined',
  desc:"Harvest Moon goes over the top. Moonlight Slash goes underneath. Every foe, twice, likelier to be critical, and stronger still at night.",
  learn:[{say:'kaitlyn',text:"You go under, I go over?",face:'kaitlyn-determined'},{say:'tituba',text:"(She's already gone.)"}],
  show(S){ const K='kaitlyn', C='tituba', nt=isNight()?1.25:1, go=S.group(C,60), L=S.foes, past={x:Math.min(FX1()-20,Math.max(...L.map(q=>{ const r=foeBox(q); return r.x+r.w; }))+22),y:go.y+6,up:0};
    /* night comes down, and there are two of them up there */
    S.sky(0,3000,{far:true,in:420,out:500,dark:0.6,col:'#0a0c30',draw:(c,a,t)=>{ const im=stillImg('spooky_moon'), top=BAND_TOP()+(WIDE?80:104), j=1-easeOut(t/520); [[-74,66,14],[84,48,-6]].forEach(([dx,r,dy],i)=>{ const x=S.mid.x+dx, yy=top+dy-j*70; if(FX2) glowAt(x,yy,r*1.5,i?'#bcd0ff':'#ffd890',a*0.7); if(im){ c.save(); c.globalCompositeOperation='lighter'; c.globalAlpha=a*0.95; c.imageSmoothingEnabled=true; const w=r*2.5; c.drawImage(im,x-w/2,yy-w*im.naturalHeight/im.naturalWidth/2,w,w*im.naturalHeight/im.naturalWidth); c.restore(); } else { c.globalAlpha=a; c.fillStyle=i?'#dbe6ff':'#ffe6a8'; c.beginPath(); c.arc(x,yy,r*0.62,0,TAU); c.fill(); } }); }});
    S.do(80,()=>hitSound('mystical_chime',0.8)); S.mv(C,120,560,'spell',[4,5,6,7,8,9,10,11,12]);
    const w=teamKick(S,480,'moon',null,{arc:46,stay:1.2}); S.snd(w.hit-160,'whoosh',1); S.all(w.hit,K,0.5*nt,{mark:'kick',snd:'kick_hit',heft:1.5,critUp:0.12});
    const t0=w.hit+40, h2=t0+330; S.mv(C,t0-90,90,'spell',[16]); S.mv(C,t0,330,'spell',[17,18,19,20],{to:go,ease:'in'}); S.do(h2-60,()=>hitSound('moonlight_slash',1));
    S.all(h2,C,0.5*nt,{mark:'claws',snd:'slash',heft:1.6,critUp:0.12}); S.do(h2,()=>liveFoes().concat(liveFoes().length?[]:[S.last]).filter(Boolean).forEach(q=>{ const c=S.chest(q); teamFx('sylph1_moon',c,118); }));
    S.mv(C,h2,230,'spell',[17,18,19,20,21,22],{to:past,ease:'out'}); S.mv(C,h2+230,200,'spell',[23,24,25,26],{}); S.back2(K,w.end+80); S.mv(C,h2+430,200,'attack2',[2],{a:[1,0],to:{x:past.x+30}}); S.mv(C,h2+640,300,'attack2',[2,1,0],{a:[0,1],to:S.home[C]}); }});
const tituMeowAt=v=>hitSound('tituba_meow',v);

/* ---------- Kaitlyn and Tex ---------- */
/* playing with her feet together, up on a shell: her flute row again, each leg leaned in under her from the hip (her Nightbloom's stands so already). By outfit: the line it's cut along
   (px from her feet's middle, up), where between her legs it's divided, and each leg's lean and shift */
const TOGETHER={plain:{hy:88,mid:-8,l:[0.38,8],r:[-0.38,-8]},bikini:{hem:[[-60,92],[60,92]],hy:92,mid:-4,l:[0.24,0],r:[-0.36,0]}};
/* the bottom of her skirt in each frame of the flute row, column by column from x HEM_X (sheet px from her feet; a letter: its height less 60, from '0'), and where
   her legs begin under it, below the dark back of the skirt that shows between them (the user, Dec 28): read off battle_parts.png by overnight/hemtab.py */
const HEM_X=-46, HEMS="LLLLLLLLLLLLLMMMLLLLKKKJJJJIIIIIIIIIIIIIIIJJJJJKKKLMMMNOOOPPPPPQQQQQQQQQQQQQQQQQQQQQQQQQQQQQ NNNNNNNNNMMMMMMMMMLKLKKKJJJJIIIIIIIIIIIIIJJJJJJKKLLMMMNOOOPPPPQPPPPPPPPPPPPPPPPPPPPPPPPPPPPP MMMMMMMMMMMMNNNNNNNMLLLLKJKJJJJJJJJIIJJIIJJJJJJKKLLLMMNNOOPPPPQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQ MMMMMMMMMMMLLLLLLMLLKKKKJJIIIIIIIIIIIIIIHIIIIIIIJJKKLLMMMNNNOOOOOOPPPPPPPPPPPPPPPPPPPPPPPPPP KKKKKKKKKKJKKLLLLLLLKKKKJJIIIIHHIHHHHHHHHHHHIIIIIJJJKKLLLMMNNNNNNNMMMMMMMMMMMMMMMMMMMMMMMMMM KKKKKKKKKKJJKKKKLLKKJKKJJIIIIHHGIHHHHHHHHHHHHHHIIJJJKKKKKLLMMNMNNMMMMMMMMMMMMMMMMMMMMMMMMMMM KKKKKKKKKKKJKKKKKLLKJLKJJJIIIHHGHHHHHHHHHHHHHHHHHIIJJKKKKLLMMMMMMMMNNNNNNNNNNNNNNNNNNNNNNNNN KKKKKKKKKKKJKKKKKLLKJLKJJJIIIIHHHHHHHHHHHHHHHHHIIIJJJKKKKLLMMMMMMMNNNNNNNNNNNNNNNNNNNNNNNNNN KKKKKKKKKKJJKKKJKKKKJJJJJIIHIIHHHHHHHHHGGHHHHHIIIIJKKKKKLLMMMNMMMMNNNNNNNNNNNNNNNNNNNNNNNNNN KKKKKKKKKKKKKKKKKKKJJJJJIIIIIHHHHHHHHHHHHHHHHIIIJJJKKKLLMMMMNNNNMOOOOOOOOOOOOOOOOOOOOOOOOOOO KKKKKKKKJJKKKKKKKKKKJKJIIIIIHHHHHHHHHHHHHHHHIIIJJJJKLLLLMMMNNNNMMOOOOOOOOOOOOOOOOOOOOOOOOOOO LLLLLLLLKLLLLLLLMKKKKJJJIIIIIGHHHHHHHHHHHIIIIJJJJJKLLLLMMNNNNNNNOOOOOOOOOOOOOOOOOOOOOOOOOOOO MMMMMMMLLMMLLLLLLKKLKKJJIIIIIIIIHHHHHHIIIIJJJJJJJKLLLLMMNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN LLLLLLLLMMMMMMMLLLLKKKJJJJIIJIIIIIIIIIIIIJJJJJJJKLLLMMMMNNNNNMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM".split(' '), LEGS_AT="KKKKKKKKKKKKKLLLKKKKJJJIIIIHHFCCCCCCCCCDDDDDIIIJJJKLLLMNNNOOOOOPPPPPPPPPPPPPPPPPPPPPPPPPPPPP MMMMMMMMMLLLLLLLLLKJKJJJIIIIHHCCCCDDDDDDDDDDGIIJJKKLLLMNNNOOOOPOOOOOOOOOOOOOOOOOOOOOOOOOOOOO LLLLLLLLLLLLMMMMMMMLKKKKJIJIIIFDDDDDDDDDDDDDEIIJJKKKLLMMNNOOOOPPPPPPPPPPPPPPPPPPPPPPPPPPPPPP LLLLLLLLLLLKKKKKKLKKJJJJIIHHHHECCCCCCCCCCCCCDFHHIIJJKKLLLMMMNNNNNNOOOOOOOOOOOOOOOOOOOOOOOOOO FFFFFFFFFFIJJKKKKKKKJJJJIIHHHHGECCCCCCCCCCCCCDHHHIIIJJKKKLLMMMMMMMLLLLLLLLLLLLLLLLLLLLLLLLLL HHHHHHHHHHIIJJJJKKJJIJJIIHHHHGGFCCCCBBBBCCCCCDGHHIIIJJJJJKKLLMLMMLLLLLLLLLLLLLLLLLLLLLLLLLLL IIIIIIIIIIFIJJJJJKKJIKJIIIHHHGGFECCCBBBBCCCCCCEGGHHIIJJJJKKLLLLLLLLMMMMMMMMMMMMMMMMMMMMMMMMM IIIIIIIIIIFIJJJJJKKJIKJIIIHHHHGGBCCCBBBBCCCCCEGHHHIIIJJJJKKLLLLLLLMMMMMMMMMMMMMMMMMMMMMMMMMM HHHHHHHHHHIIJJJIJJJJIIIIIHHGHHGECBBAAAABBCCCCGHHHHIJJJJJKKLLLMLLLLMMMMMMMMMMMMMMMMMMMMMMMMMM GGGGGGGGGJJJJJJJJJJIIIIIHHHHHGCBCBBBBCCCCCCCEHHHIIIJJJKKLLLLMMMMLNNNNNNNNNNNNNNNNNNNNNNNNNNN HHHHHHHHIIJJJJJJJJJJIJIHHHHHGGBBBCBBBCCCCCCCCHHIIIIJKKKKLLLMMMMLLNNNNNNNNNNNNNNNNNNNNNNNNNNN HHHHHHHHJKKKKKKKLJJJJIIIHHHHHFCCDCCCCCDDDDDDHIIIIIJKKKKLLMMMMMMMNNNNNNNNNNNNNNNNNNNNNNNNNNNN HHHHHHHKKLLKKKKKKJJKJJIIHHHHFDDDDDDDDDDDDDDFIIIIIJKKKKLLMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM KKKKKKKKLLLLLLLKKKKJJJIIIIHHEEEEEEEEEEEEEEDIIIIIJKKKLLLLMMMMMLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL".split(' '), TOG_LEGS=new WeakMap(); const hemU=(s,j)=>s.charCodeAt(j)+12;
/* just her legs from that frame, carried up a little under the skirt so none of the ground shows as they lean in */
function togLegs(B2,i){ let m=TOG_LEGS.get(B2.img); if(!m) TOG_LEGS.set(B2.img,m=[]); if(m[i]) return m[i]; const F=B2.R.f[i], [x,y,w,h,ox,oy]=F, c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(B2.img,x,y,w,h,0,0,w,h);
  try{ const D=g.getImageData(0,0,w,h), d=D.data, s=LEGS_AT[i], n=s.length; for(let q=0;q<w;q++){ const j=q+ox-HEM_X, at=Math.max(0,-oy-hemU(s,clamp(j,0,n-1))); let k=at; for(let r=0;r<at;r++) d[(r*w+q)*4+3]=0;
      if(k<h&&d[(k*w+q)*4+3]>200&&d[(k*w+q)*4]>120) for(let r=Math.max(0,k-9);r<k;r++) for(let e=0;e<4;e++) d[(r*w+q)*4+e]=d[(k*w+q)*4+e]; } g.putImageData(D,0,0); }catch(e){}
  return m[i]=c; }
function teamTogether(c,s){ const L=kLook(), Q=TOGETHER[L], P=2/SC, B2=batlRow('flute'), i=clamp(s.i,0,B2.R.n-1), row=()=>{ c.scale(1/P,1/P); drawBattleRow(c,'flute',i,0,0); }; if(!Q){ drawBattleRow(c,'flute',i,0,0); return; }
  const Y=u=>3-u, F=B2.R.f[i], legs=Q.hem?null:togLegs(B2,i); for(const [[k,d],x0,x1] of [[Q.l,-130,Q.mid],[Q.r,Q.mid,130]]){ c.save(); c.scale(P,P); c.transform(1,0,k,1,d-k*Y(Q.hy),0); c.beginPath(); c.rect(x0,Y(Q.hy+(legs?14:4)),x1-x0,Q.hy+40); c.clip(); if(legs) c.drawImage(legs,F[4],F[5]+3); else row(); c.restore(); }
  c.save(); c.scale(P,P); c.beginPath(); c.moveTo(-160,-260); c.lineTo(260,-260); if(Q.hem){ c.lineTo(260,Y(Q.hem[Q.hem.length-1][1])); Q.hem.slice().reverse().forEach(([x,u])=>c.lineTo(x,Y(u))); c.lineTo(-160,Y(Q.hem[0][1])); }
  else { const H=HEMS[i], n=H.length; c.lineTo(260,Y(hemU(H,n-1))+1); for(let j=n-1;j>=0;j--){ const y=Y(hemU(H,j))+1; c.lineTo(HEM_X+j+1,y); c.lineTo(HEM_X+j,y); } c.lineTo(-160,Y(hemU(H,0))+1); } c.closePath(); c.clip(); row(); c.restore(); }
TEAMS.push({id:'bowling',name:"Bowling Night",who:['kaitlyn','tex'],fights:8,mp:6,pow:1.27,tgt:'foes',kface:'kaitlyn-big-smile',
  desc:"Tex pulls everything in. Kaitlyn lines it up. Her Strength and his Defense go down the lane together: every foe, and the first in line gets the worst of it.",
  base:f=>teamAs('kaitlyn',()=>soften((statOf('kaitlyn','str')+statOf('tex','def'))*2.1*spreadMul(Math.max(1,liveFoes().length)),foeDef(f),false)),
  learn:[{say:'kaitlyn',text:"Tex, when you pull your legs in, do you... slide?",face:'kaitlyn-questioning'},{say:'tex',text:"(He considers this. He pulls his legs in.)"},{say:'kaitlyn',text:"Oh, that is PERFECT.",face:'kaitlyn-amazed'}],
  show(S){ const K='kaitlyn', X='tex', k=S.home[K], zk=teamSize(k.y), L=S.foes.slice().sort((a,z)=>foeBox(a).x-foeBox(z).x), kick='kick', R=KICK_WAY[kLook()][kick], spot={x:k.x+74*zk,y:k.y+4};
    /* he shuffles over in front of her and pulls everything in */
    S.mv(X,0,520,'attack',[1,3,5,7,9,11,17,19,21,23],{to:spot}); S.mv(X,520,330,'spell',[5,6,7,8,9,10,11,12]); S.snd(700,'shell_up',0.8); S.mv(K,350,420,'focus',[1,2,3,4,3,2]);
    S.mv(X,850,R[1]+40,'spell',[13]); S.mv(K,850,R[1],kick,R[0]); const t=850+R[1]; S.mv(K,t,R[3],kick,R[2]); S.mv(K,t+R[3],R[5],kick,R[4]);
    S.do(t,()=>{ hitSound('kick_hit',0.9); hitSound('shell_slam',0.6); const s=slotOf(X); if(FX2) impactFx(s.x-20,s.y-24,false); wayDust(s.x,s.y,1); });
    /* down the lane: through each of them in turn */
    let T=t+20; const spin=[4,5,6,7,8,9,10,11,12,13], hits=[], n=L.length; L.forEach((q,i)=>{ const r=foeBox(q), p=foeSpot(q), to={x:r.x+r.w*0.42,y:p.y+3}, d=clamp(Math.hypot(to.x-S.pos[X].x,to.y-S.pos[X].y)*(i?1.5:1.15),90,360); S.mv(X,T,d,'spin',spin,{to,ease:'lin',loop:34}); T+=d; hits.push(T);
      S.hit(T,i?X:K,q,i?1-0.07*(i-1)-0.04:1.3,{mark:'bash',snd:'shell_slam',heft:i?1.5:2,sure:true}); });
    S.do(T+60,()=>{ const s=S.chest(L[n-1]); if(!liveFoes().length||S.foes.every(q=>q.hp<=0)) pop("STRIKE!",S.mid.x,fieldY(210),'#ffe27a',46); else if(S.foes.some(q=>q.hp<=0)) pop("Spare!",S.mid.x+30,fieldY(216),'#ffe27a',30); hitSound('punch_strong',0.5); });
    const out={x:FX1()+70,y:S.pos[X].y+4}; S.mv(X,T,360,'spin',spin,{to:out,ease:'lin',loop:34}); T+=360; S.do(T,()=>hitSound('wood_step',0.8)); S.mv(X,T,340,'spin',[13],{a:[0,0]});
    /* and up the ball return */
    T+=340; const h=S.home[X]; S.pos[X]={x:FX0()-60,y:h.y,up:0}; S.do(T,()=>hitSound('carpet_step',0.6)); S.mv(X,T,480,'spin',spin,{to:h,ease:'out',loop:52}); S.mv(X,T+480,300,'spin',[14,15,16,17,18]); S.mv(K,T-300,760,'victory',[1,2,3,4,5,6,7,8]); }});

TEAMS.push({id:'slowdance',name:"Slow Dance",who:['kaitlyn','tex'],fights:25,needs:[['kaitlyn','waltz'],['tex','steady']],mp:14,pow:0,tgt:'party',kface:'kaitlyn-warm-smile',
  desc:"She climbs up on his shell and plays, and he dances. Slowly. This round and next, every blow on the party is halved; next round the foes all move last. A little of everyone's HP back, too.",
  can:()=>B.dance&&B.dance.till>(B.roundN||0)+1?"They're still dancing.":"",
  learn:[{say:'tex',text:"(He's swaying. It takes you a while to be sure.)"},{say:'kaitlyn',text:"Tex! You DANCE?",face:'kaitlyn-amazed'},{say:'tex',text:"(One foot. A pause. The other foot.)"}],
  show(S){ const K='kaitlyn', X='tex', D={x:(S.home[K].x+S.mid.x)/2,y:Math.max(S.home[K].y,S.home[X].y)}, z=teamSize(D.y), top=49*z, beat=172, t0=760;
    /* (the can-can, as slow as a tortoise would take it) */
    const end=teamTune(S,t0,[[2,2],[4,1],[7,1],[6,1],[4,1],[9,2],[9,2],[9,1],[11,1],[6,1],[7,1],[4,2]],beat,0.5); S.mv(X,0,700,'attack',[1,2,3,4,5,6,7,8,9,10,11,12,18,20,22],{to:D});
    S.go(K,420,{x:D.x-6*z,y:D.y+0.6,up:0},280); S.seg[K].slice(-2).forEach(g=>{ g.z.up=top; }); { const g=S.seg[K]; g[g.length-1].a.up=top; } S.pos[K]={x:D.x-6*z,y:D.y+0.6,up:top};
    const sw={sway:5,swayMs:beat*2/Math.PI*1.0}; S.mv(K,700,end-700,teamTogether,m=>fluteFrame(m,82),sw);
    /* one foot, the other foot, and then, out behind him, round and round: the leg from his victory dance */
    const leg=700+beat*9; S.mv(X,700,leg-700,'attack',m=>[2,3,4,5,6,7,6,5,4,3][Math.floor(m/(beat*0.4))%10],sw); S.mv(X,leg,end-leg,'victory',m=>m<200?33+Math.floor(m/67):37+Math.floor((m-200)/72)%25,sw);
    S.sky(300,end+500,{in:600,out:500,dark:0.36,col:'#1c1450',draw:(c,a,t)=>{ if(!FX2) return; for(let i=0;i<16;i++){ const x=FX0()+((i*97+t*0.012*(1+i%3))%(SCR_W+80))-40, y=fieldY(90)+((i*61)%150)+Math.sin(t/900+i)*8; glowAt(x,y,10+i%4*5,['#c8b0ff','#a8d0ff','#ffd0e8'][i%3],a*0.3*(0.6+0.4*Math.sin(t/500+i*1.7))); } }});
    teamNotes(S,t0,end-200,teamLip(S),()=>({x:S.mid.x+100,y:fieldY(190)}),{every:260,ms:1700,wave:14,cols:['#c8b0ff','#a8d0ff','#ffd0e8']});
    S.do(end-220,()=>{ hitSound('mystical_chime',0.9); const r=B.roundN||1; B.dance={till:r+1,last:r+1}; B.party.filter(standing).forEach(m=>teamMend(S,K,m,0.15)); liveFoes().forEach(q=>{ focus(q); pop("sloooow",EX,EY-34,'#c8b0ff',20); }); B.log="Everything's going slower."; });
    S.mv(K,end,40,'flute',[0]); S.back2(K,end+60,320); S.mv(X,end+200,640,'attack',[17,18,19,20,21,22,23],{to:S.home[X]}); }});

/* ---------- Kaitlyn and Dracula ---------- */
/* his cuts: sheet, the frames to its blow and after it */
const TEAM_CUT_OF={attack:[[2,3],[4,5,6,7,8]],attack2:[[2,3],[4,5,6,7,8]],attack3:[[4,6],[8,9,10,11,12]],attack4:[[5,6,7],[8,9,10,11,12]]};
/* Dracula at pest f by t+ms: in, the blow, and after: {hit, end} */
function teamSlash(S,t,k,f,o={}){ const D='dracula', Q=TEAM_CUT_OF[(PARTY_ART.dracula[k]&&poseReady(PARTY_ART.dracula[k]))?k:'attack'], sh=PARTY_ART.dracula[k]&&poseReady(PARTY_ART.dracula[k])?k:'attack', to=o.to||S.front(D,f,'stance0',0,o.deep||0.3); if(!o.to) to.x-=22*teamSize(to.y); const ms=o.ms||200; S.mv(D,t,ms*0.55,'attack2',[2],{to,ease:'out',flip:o.flip}); S.mv(D,t+ms*0.55,ms*0.45,sh,Q[0],{flip:o.flip}); const hit=t+ms; S.mv(D,hit,o.stay||190,sh,Q[1],{flip:o.flip}); return {hit,end:hit+(o.stay||190)}; }
TEAMS.push({id:'macabre',name:"Danse Macabre",who:['kaitlyn','dracula'],fights:8,mp:12,pow:1.33,tgt:'foes',kface:'kaitlyn-incantation',faces:{dracula:'dracula-grin'},
  desc:"She plays the oldest waltz he knows. He takes every pest in the garden for a turn: six cuts, each on the beat, wherever they fall, the last two in one spin from behind. He gets a little of each one back.",pics:[()=>(draculaCombo(),IMG_DRACULA_COMBO),()=>(draculaCombo2(),IMG_DRACULA_COMBO2)],
  learn:[{say:'dracula',text:"That tune. Where did you find it?",face:'dracula-amazed'},{say:'kaitlyn',text:"In the back of Ginger's oldest book. Do you know it?",face:'kaitlyn-questioning'},{say:'dracula',text:"My dear, I have WORN OUT that tune.",face:'dracula-grin'}],
  show(S){ const K='kaitlyn', D='dracula', beat=172, bar=beat*3, t0=560+bar*0;
    /* (midnight, and a waltz of our own, with that dance's crooked opening) */
    const tune=[[[3,9],1],[[3,9],1],[[2,9],1], [9,1],[14,1],[17,1], [16,1],[14,1],[13,1], [14,1],[17,1],[21,1], [20,1],[17,1],[14,1], [22,1],[21,1],[17,1], [16,1],[13,1],[9,1], [[2,14],3]], end=teamTune(S,120,tune,beat,0.5);
    teamPlay(S,0,end); teamNotes(S,300,end-300,teamLip(S),()=>({x:S.mid.x+80,y:fieldY(200)}),{every:250,cols:['#ff9aa8','#d8b0ff','#ffd0c0']});
    S.sky(0,end+500,{in:500,out:500,dark:0.55,col:'#1a0824',draw:(c,a,t)=>{ if(!FX2) return; glowAt(S.mid.x+30,fieldY(130),120,'#a02848',a*0.45*(0.8+0.2*Math.sin(t/bar*TAU))); }});
    S.do(60,()=>hitSound('mystical_chime',0.6)); S.mv(D,120,bar-40,'victory',[22,24,26,30,30,26,24,22]);
    const ks=['attack','attack2','attack3','attack','attack2','attack4'], pick=[]; for(let i=0;i<6;i++) pick.push(S.foes[i%S.foes.length]); let last=0; const sip=(g,d)=>{ if(d>0&&standing(D)) mendMember(D,Math.max(1,d*0.12)); };
    ks.slice(0,4).forEach((k,i)=>{ const T=120+bar*(i+1), q=pick[i], w=teamSlash(S,T-200,k,q,{ms:200,stay:bar-330,flip:S.foes.length===1&&i%2===1,to:S.foes.length===1&&i%2===1?S.back(q,34):null}); last=w.end; S.do(T-150,()=>hitSound('whoosh',0.7));
      S.hit(w.hit,D,q,1/6,{snd:'slash',heft:1.1,then:sip}); if(i<3) S.mv(D,w.end,100,'attack2',[11,12]); });
    /* the last two: gone, and behind it, and once right round (the spin from his eight cuts) */
    const T5=120+bar*5, T6=T5+bar, b1=S.back(pick[4],24), b2=S.back(pick[5],24), fl={flip:true};
    S.do(last,()=>hitSound('magic_appear',0.6)); S.mv(D,last,90,'attack2',[11],{a:[1,0]}); S.pos[D]={...b1,up:0}; S.mv(D,last+90,T5-last-90-120,'attack7',[1],{...fl,a:[0,1]}); S.do(T5-150,()=>hitSound('whoosh',0.9)); S.mv(D,T5-120,120,'attack7',[2,3],fl); S.hit(T5,D,pick[4],1/6,{snd:'slash',heft:1.2,sure:true,then:sip});
    S.mv(D,T5,bar-240,'attack7',[4,4,5],fl); S.mv(D,T6-240,240,'attack8',[1,2],{...fl,to:b2}); S.do(T6-170,()=>hitSound('whoosh',1)); S.hit(T6,D,pick[5],1/6,{snd:'slash',heft:2,sure:true,then:sip}); S.mv(D,T6,420,'attack8',[3,4,5,5,5],fl);
    S.do(T6+400,()=>hitSound('magic_appear',0.4)); S.mv(D,T6+420,120,'attack2',[8],{...fl,a:[1,0]}); S.pos[D]={...S.home[D],up:0}; S.mv(D,T6+620,320,'bats',[14,16,17,18,20],{a:[0,1]}); }});

TEAMS.push({id:'stakes',name:"High Stakes",who:['kaitlyn','dracula'],fights:25,needs:[['kaitlyn','hurricane']],hpCost:0.1,cam:1,pow:1.6,tgt:'foe',sheets:['slash_slash'],kface:'kaitlyn-battle-shout',faces:{dracula:'dracula-grin'},
  desc:"She kicks it straight up. He is already up there. The biggest single blow in the whole game: it can't miss, and it takes a tenth of their own HP to do it.",
  learn:[{say:'kaitlyn',text:"What if I kicked one straight UP?",face:'kaitlyn-determined'},{say:'dracula',text:"Then it would come down again.",face:'dracula'},{say:'kaitlyn',text:"Not if you were up there.",face:'kaitlyn-grin'},{say:'dracula',text:"...Oh, I LIKE that.",face:'dracula-grin'}],
  show(S){ const K='kaitlyn', D='dracula', f=S.f, H=clamp(foeSpot(f).y-BAND_TOP()-44-132*teamSize(foeSpot(f).y)*(MEMBER_SIZE.dracula||1),30,150), w=teamKick(S,200,'karate',f,{q:0.9}), T=w.hit, p=foeSpot(f), r=foeBox(f), up=430, hang=T+up+260, down=hang+210, near={x:r.x+r.w/2-54*teamSize(p.y),y:p.y+2};
    S.sky(0,down+700,{in:300,out:500,dark:0.42,col:'#14081e'}); S.mv(D,0,T-60,'bats',[2,4,5,6,7,8,9,10]); S.do(260,()=>hitSound('magic_appear',0.6)); S.mv(D,T-60,20,'bats',[10],{a:[0,0],hold:true});
    S.snd(T-120,'whoosh',1); S.hit(T,K,f,0.3,{sure:true,mark:'karate',snd:'kick_hit',heft:1.8}); S.toss(f,T+40,down,u=>{ const t=u*(down-T-40), a=up, b1=hang-T-40; return t<a?H*(1-Math.pow(1-t/a,2.2)):t<b1?H+Math.sin((t-a)/260*Math.PI)*5:H*(1-Math.pow((t-b1)/(down-T-40-b1),2)); });
    /* he's there already */
    S.pos[D]={x:near.x,y:near.y,up:H+26}; S.mv(D,T+up-250,170,'bats',[14,16,17,18],{a:[0,1]}); S.do(T+up-200,()=>hitSound('magic_appear',0.5)); S.mv(D,T+up-80,hang-T-up+80,'attack4',[2,3,4,5,6],{});
    S.mv(D,hang,down-hang,'attack4',[7,8,8],{to:{x:near.x,y:near.y,up:0},ease:'in'}); S.snd(hang,'sword',0.9);
    S.hit(down,D,f,0.7,{sure:true,snd:['slash','heavy_hit'],heft:2.6}); S.do(down,()=>{ const c=S.chest(f); teamFx('slash_slash',c,170); hitSound('low_boom',0.8); quake(9,420); wayDust(p.x,p.y,1.6); wayDust(p.x+26,p.y,1.2); });
    S.mv(D,down,560,'attack4',[9,10,11,12,13,14,15,16,17]); S.mv(D,down+560,300,'attack4',[20,22,24,26,28]); S.back2(D,down+880); S.back2(K,w.end+60); }});

/* ================= the friends' own pairs ================= */
const teamZ=(S,t,q)=>{ for(let i=0;i<3;i++) S.prop(t+i*150,t+i*150+900,null,(c,u)=>{ const p=S.chest(q); c.globalAlpha*=Math.min(1,(1-u)*2); c.font='italic bold '+(13+i*4)+'px '+FONT; c.lineWidth=3.5; c.strokeStyle='rgba(24,20,60,.8)'; c.fillStyle='#cfe0ff'; const x=p.x+6+i*9+Math.sin(u*5+i)*4, y=p.y-24-u*34-i*5; c.strokeText('z',x,y); c.fillText('z',x,y); }); };
TEAMS.push({id:'lullaby',name:"Lullabysss",who:['tiny','ivy'],fights:15,mp:9,pow:0,tgt:'foes',
  desc:"He sings it, she breathes it. Each foe is likely to nod off for two turns, and whatever wakes up wakes up Weak. (Bosses are harder to sing down.)",
  learn:[{say:'tiny',text:"*tweee... dee... dum...*"},{say:'ivy',text:"*ssssssss...*"},{say:'kaitlyn',text:"...",face:'kaitlyn-warm-smile'},{say:'kaitlyn',text:"(I only shut my eyes for a second.)",face:'kaitlyn-amazed'}],
  show(S){ const T='tiny', I='ivy', y=S.home[I], end=teamTune(S,200,[[28,2],[24,1],[28,2],[24,1],[26,1],[24,1],[21,1],[24,3]],190,0.26), x=S.spot.x+14;
    S.sky(0,end+700,{in:700,out:500,dark:0.5,col:'#101a4a',draw:(c,a,t)=>{ if(!FX2) return; for(let i=0;i<18;i++) glowAt(FX0()+(i*83)%SCR_W,fieldY(60)+((i*47)%110),7+i%3*3,i%2?'#cfe0ff':'#fff0c0',a*0.5*(0.5+0.5*Math.sin(t/420+i*2))); }});
    S.mv(I,0,520,'attack',[1,2,3,4],{to:{x:x-8,y:S.spot.y}}); S.mv(I,520,300,'spell',[3,4,5]); S.mv(I,820,end-820,'spell',m=>5+Math.floor(m/150)%9,{sway:10,swayMs:300}); S.do(900,()=>hitSound('ssssss',0.55)); S.do(1900,()=>hitSound('ssssss',0.45));
    S.mv(T,60,520,'attack',[6,7,8,9,10,11],{to:{x:x-4,y:S.spot.y+0.5,up:78},loop:58}); S.mv(T,580,end-580,'sing',[4,5,6,7,9,10,11,12,13,14,15,16,17,18],{loop:100,sway:4,swayMs:500});
    teamNotes(S,300,end-200,()=>{ const h=teamHead(S,T); return {x:h.x+14,y:h.y+8}; },()=>({x:S.mid.x+100,y:fieldY(230)}),{every:190,ms:1300,cols:['#cfe0ff','#d8b0ff','#fff0c0']});
    S.do(end-120,()=>{ let n=0; liveFoes().forEach(q=>{ if(teamP(S,q.boss?0.2:0.6)){ foeStatus(q,'sleep'); if(q.st.sleep>0){ q.st.sleep=2; q.st.weak=Math.max(q.st.weak||0,4); n++; } } else { focus(q); pop("still awake",EX,EY-30,'#dfe6ff',17); } }); B.log=n?"":"They're wide awake."; });
    S.foes.forEach(q=>S.do(end-100,()=>{ if(q.st.sleep>0) hitSound('mystical_chime',0.5); }));
    S.mv(I,end+40,430,'attack',[11,12,13,14],{to:S.home[I]}); S.back2(T,end+40); }});

TEAMS.push({id:'kitty',name:"Here, Kitty",who:['ivy','tituba'],fights:15,mp:10,pow:0.95,tgt:'foe',
  desc:"Ivy holds it still. Tituba takes her time. The pounce is always critical, and if it was Asleep or held fast already, she pounces twice.",
  learn:[{say:'ivy',text:"(She has something wrapped up tight. She looks round for somebody.)"},{say:'tituba',text:"(...She sharpens one claw. She's in no hurry at all.)"}],
  show(S){ const I='ivy', C='tituba', f=S.f, still=f.st.sleep>0||f.st.bound>0, z=teamSize(foeSpot(f).y);
    const w=teamBlow(S,I,60,'lash',f,{ms:480,stay:1000,keep:true}); S.hit(w.hit,I,f,0.3,{snd:'trouble_bound',heft:0.9,sure:true});
    /* wound round it, tight */
    S.prop(w.hit,w.hit+(still?1750:1300),foeSpot(f).y+2,(c,u,t)=>{ const r=foeBox(f), k=Math.min(1,t/200)*Math.min(1,(1-u)*6), x=r.x+r.w/2; for(let i=0;i<3;i++){ const yy=r.y+r.h*(0.42+i*0.17)+Math.sin(t/160+i)*1.2, w1=r.w*0.44*(1.04-0.05*i)*(0.92+0.08*k); for(const [lw,col] of [[9*z,'#2a1c14'],[7*z,'#6a4c38'],[2.4*z,'#e8a83a']]){ c.globalAlpha=k; c.lineWidth=lw; c.strokeStyle=col; c.lineCap='round'; c.beginPath(); c.ellipse(x,yy+(lw<4?2.2*z:0),w1,7*z,0.07*(i%2?1:-1),0.12,Math.PI-0.12); c.stroke(); } } });
    /* she strolls up. she looks at you. then */
    const far=S.front(C,f,'attack2',14,0.36), wait={x:far.x-46,y:far.y}, t1=w.hit+80; S.mv(C,120,t1-120+240,'spell',[4,5,6,7,8,9,10,11],{}); S.mv(C,t1+240,60,'attack2',[1,2]);
    const hop=teamBlow(S,C,t1+300,'attack2',f,{ms:460,keep:still}); S.hit(hop.hit,C,f,0.7,{crit:true,sure:true,mark:'claws',snd:'slash',heft:1.9}); S.do(t1+160,()=>hitSound('tituba_meow',0.6)); let e=hop.end;
    if(still){ const h2=S.mv(C,hop.end,150,'attack2',[5,8,11],{}), h3=S.mv(C,h2,150,'attack2',[12,13],{arc:16}); S.hit(h3,C,f,0.7,{crit:true,sure:true,mark:['claws','claws'],jit:true,snd:'slash',heft:2.1}); S.mv(C,h3,200,'attack2',[14,15,16,17,18]); e=S.back2(C,h3+210); }
    S.mv(I,Math.max(w.end,e-300),420,'lash',[16,17,18,19],{to:S.home[I]}); }});

/* Ivy looking out of the front of his shell: her neck and head from her lash, coming out between his front legs, under the rim (px from his feet's middle), and in again at the end */
function teamNest(c,s){ teamFrame(c,'tex','spell',s.i); const tot=s.g.t1-s.g.t0, k=Math.min(easeOut((s.ms-160)/420),easeOut((tot-120-s.ms)/300)); if(k<=0.01) return; const a=PARTY_ART.ivy.lash, P=2/SC; if(!a||!poseReady(a)) return;
  c.save(); c.scale(P,P); c.beginPath(); [[29,-21],[26,-34],[31,-38],[38,-41],[44,-44],[49,-70],[140,-90],[140,2],[54,2],[54,-29],[42,-28],[34,-24]].forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y)); c.closePath(); c.clip();
  c.translate(27,-31); c.rotate(-0.05+Math.sin(s.ms/330)*0.09); c.scale(1.2,1.2); c.translate(-27-46*(1-k)+11,31+1.5); c.beginPath(); c.rect(14,-47,60,19.2); c.clip(); c.scale(1/P,1/P); partyFrame(c,a.f[5],a.ax,a.ay,0,0); c.restore(); }
TEAMS.push({id:'reach',name:"Don't Reach in There",who:['ivy','tex'],fights:15,mp:9,pow:0,tgt:'party',first:true,
  desc:"Tex goes out in front and pulls everything in. Ivy is already in there, looking out. Before anyone moves: this round he takes whatever's aimed at the others, a quarter as hard, and whatever touches him gets bitten and gets Venom.",
  learn:[{say:'tex',text:"(He pulls into his shell. He comes straight back out.)"},{say:'ivy',text:"(A little head comes out after him. It was warm in there.)"}],
  show(S){ const I='ivy', X='tex', D={x:S.spot.x,y:S.spot.y}, z=teamSize(D.y);
    S.mv(X,0,720,'attack',[1,2,3,4,5,6,7,8,9,10,11,17,19,21,23],{to:D}); S.mv(I,120,640,'attack',[4,5,6,5,4,5],{to:{x:D.x+26*z,y:D.y+0.5}}); S.mv(I,760,230,'focus',[4,5,7,8],{to:{x:D.x+34*z,y:D.y+0.5},a:[1,0],sc:0.8}); S.mv(I,990,1500,'focus',[8],{a:[0,0]});
    S.mv(X,760,480,'spell',[4,5,6,7,8,9,10,11,12]); S.do(1080,()=>hitSound('shell_up',0.9)); S.mv(X,1240,2050,teamNest,[12,12,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,26,26,26]);
    S.do(1420,()=>hitSound('ssssss',0.6)); S.do(1900,()=>{ B.nest={n:B.roundN,k:S.k}; B.shell[X]=true; B.guard[X]=true; B.cover={by:X,all:true}; B.log="Nobody should reach in there."; const s=slotOf(X); if(FX2) glow({x:s.x,y:s.y-22,ring:true,r0:16,r1:74,w:4,life:460,col:'#9ad05a'}); });
    S.mv(X,3290,300,'spell',[27,28,29,30]); S.mv(X,3590,520,'attack',[17,19,21,23,3,2,1],{to:S.home[X]}); S.mv(I,2490,830,'focus',[8],{a:[0,0]}); S.mv(I,3320,200,'focus',[8,7,5,4],{a:[0,1],to:{x:D.x+34*z,y:D.y+2}}); S.mv(I,3520,460,'attack',[11,12,13,14],{to:S.home[I]}); }});

TEAMS.push({id:'fangs',name:"Fang Club",who:['ivy','dracula'],fights:15,mp:12,pow:1.3,tgt:'foe',faces:{dracula:'dracula-grin'},
  desc:"Bitten from both sides at once, and neither of them will say who thought of it first. Venom for certain, and half of what it loses goes to the two of the party worst off.",
  learn:[{say:'dracula',text:"You do know you've stolen my whole act.",face:'dracula-offended'},{say:'ivy',text:"*hsss.*"},{say:'dracula',text:"...What do you mean, \"about a hundred million years ago\"?",face:'dracula-amazed'}],
  show(S){ const I='ivy', D='dracula', f=S.f, bk=S.back(f,30), T=1180; S.sky(0,T+900,{in:300,out:500,dark:0.45,col:'#240818'});
    S.mv(I,80,320,'attack',[1,2,3]); const w=teamBlow(S,I,T-520,'attack',f,{ms:520,stay:260,outMs:420}); S.do(T-300,()=>hitSound('ssssss',0.7));
    S.mv(D,40,460,'bats',[2,4,5,6,7,8]); S.do(180,()=>hitSound('magic_appear',0.5)); S.mv(D,500,20,'bats',[9],{a:[0,0],hold:true}); S.pos[D]={x:bk.x+14,y:bk.y,up:0}; S.mv(D,640,240,'bats',[14,16,18,20],{a:[0,1],flip:true}); S.mv(D,880,T-880,'victory',[20,22,23,24],{flip:true,to:{x:bk.x-12,y:bk.y},ease:'in'});
    S.mv(D,T,330,'victory',[26,28,30],{flip:true,to:{x:bk.x-18,y:bk.y}}); let got=0;
    S.hit(T,I,f,0.5,{sure:true,mark:'fangs',snd:'bite',heft:1.4,then:(q,d)=>{ got+=d; teamEnvenom(q); }}); S.hit(T+70,D,f,0.5,{sure:true,mark:'fangs',red:true,jit:true,snd:'bite',heft:1.9,then:(q,d)=>{ got+=d; teamBlood(q); }});
    S.do(T+420,()=>{ const L=teamWorst(2), c=S.chest(f); L.forEach(m=>{ mendMember(m,got*0.5/L.length); if(FX2){ const s=slotOf(m); for(let i=0;i<7;i++) glow({x:c.x+rnd(-14,14),y:c.y+rnd(-12,12),vx:(s.x-c.x)/520,vy:(s.y-40-c.y)/520,size:rnd(2.5,4),life:520,col:'#ff5a78'}); } }); });
    S.mv(D,T+330,240,'bats',[5,6,7,8],{a:[1,0],flip:true}); S.pos[D]={...S.home[D],up:0}; S.mv(D,T+640,320,'bats',[14,16,17,18,20],{a:[0,1]}); S.do(T+620,()=>hitSound('magic_appear',0.4)); }});

TEAMS.push({id:'behavior',name:"Best Behavior",who:['tiny','tituba'],fights:15,mp:9,pow:1.25,tgt:'foe',
  desc:"He points, she pounces, and nobody has eaten anybody. One foe, five swipes that never miss, and every one of them gives whoever's worst off a little HP back.",
  learn:[{say:'tiny',text:"*chip? chip chip?*"},{say:'tituba',text:"(She looks at him. She looks at him for a long time. She holds out one paw, claws in.)"},{say:'kaitlyn',text:"I am SO proud of you both.",face:'kaitlyn-warm-smile'},{say:'kaitlyn',text:"(I'm still not leaving them alone together.)",face:'kaitlyn-side-eye'}],
  show(S){ const T='tiny', C='tituba', f=S.f, at=S.front(C,f,'attack',18,0.3), zt=teamSize(at.y), RIDE=37, over={x:at.x-10,y:at.y+0.5,up:32*zt}, h0=1000, gap=230;
    /* he rides in on her back */
    S.mv(T,0,340,'attack',[6,7,8,9,10,11],{to:{x:S.home[C].x-6,y:S.home[C].y+0.5,up:RIDE*zt},loop:58}); S.mv(T,340,60,'attack',[2]); S.do(360,()=>hitSound('tiny_tweet',0.6));
    S.mv(C,0,420,'focus',[1,2,3,2,1]); S.mv(C,420,h0-420-150,'attack2',[21,16,17,19,21],{to:at,ease:'lin'}); S.mv(T,420,h0-420-150,'attack',[2,3,2,3],{to:{x:at.x-6,y:at.y+0.5,up:RIDE*zt},ease:'lin'}); S.mv(T,h0-150,140,'attack',[2,3],{to:over});
    const end=h0+gap*5; S.mv(T,h0-10,end-h0,'sing',[4,5,6,7,9,10,11,12],{loop:80}); S.mv(C,h0-150,150,'attack',[12,14,16]);
    for(let i=0;i<5;i++){ const t=h0+i*gap; S.mv(C,t,120,'attack',[17,18,20]); S.mv(C,t+120,gap-120,'attack',[22,14,16]); S.hit(t,C,f,0.2,{sure:true,mark:'claws',dir:i%2?-1:1,jit:true,snd:'slash',vol:0.8,heft:i===4?1.7:0.8,then:()=>{ const m=teamWorst(1)[0]; if(m) mendMember(m,member(m).maxhp*0.06*S.k); }}); S.do(t-60,()=>{ if(i%2===0) hitSound('peck',0.5); }); }
    const h=S.back2(C,end+60); S.back2(T,end+60,420); S.mv(C,h,520,'focus',[3,5,7,9,10,9]); }});

/* a rocking chair on boards: made up, till one's recorded */
function porchCreak(up){ if(!AC) return; const t=AC.currentTime, o=AC.createOscillator(), g=AC.createGain(), f=AC.createBiquadFilter(); o.type='sawtooth'; o.frequency.setValueAtTime(up?150:118,t); o.frequency.linearRampToValueAtTime(up?196:92,t+0.22); f.type='bandpass'; f.frequency.value=up?760:620; f.Q.value=7; g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(0.05,t+0.05); g.gain.exponentialRampToValueAtTime(0.0001,t+0.27); o.connect(f); f.connect(g); g.connect(catOut('battle')); o.start(t); o.stop(t+0.3); }
TEAMS.push({id:'porch',name:"Front Porch",who:['tiny','tex'],fights:15,mp:11,pics:[()=>teamArt('chair')],pow:0,tgt:'party',
  desc:"There's no porch, but it feels like one. For four rounds everyone gets some HP back as their turn comes round, and nobody catches any new troubles.",
  learn:[{say:'tex',text:"(He's found the sunny spot.)"},{say:'tiny',text:"(He's found the sunny spot on TOP of the sunny spot.)"},{say:'kaitlyn',text:"Is there room up there for me?",face:'kaitlyn-warm-smile'}],
  show(S){ const T='tiny', X='tex', D={x:S.spot.x+4,y:S.spot.y}, z=teamSize(D.y), top=48*z, q=460, end=teamTune(S,900+q,[[19,1],[21,1],[24,2],[21,1],[19,1],[16,2],[19,1],[21,1],[19,1],[16,1],[12,3]],165,0.24);
    S.sky(0,end+700,{in:700,out:600,draw:(c,a)=>{ const y=fieldY(120), g=c.createLinearGradient(0,y-190,0,y+280); g.addColorStop(0,'rgba(255,150,80,.55)'); g.addColorStop(0.6,'rgba(255,190,110,.4)'); g.addColorStop(1,'rgba(255,200,130,.12)'); c.globalAlpha=a*0.75; c.fillStyle=g; c.fillRect(FX0()-60,y-190,SCR_W+120,480); if(FX2){ glowAt(FX0()+60,fieldY(110),130,'#ffb060',a*0.55); glowAt(FX0()+60,fieldY(110),44,'#fff0c0',a*0.8); } }});
    /* the one thing it was missing */
    S.prop(420+q,end-150,D.y-7,(c,u,t)=>{ const im=teamArt('chair'); if(!imgOk(im)) return; const tot=end-570-q, a=Math.min(1,t/420,(tot-t)/420), h=104*z, w=h*im.naturalWidth/im.naturalHeight, R=h*0.95, r=Math.sin(t/330)*0.13; c.globalAlpha*=a; c.translate(D.x-26*z+R*r,D.y-7-R); c.rotate(r); c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high'; c.drawImage(im,-w*0.5,R-h,w,h); });
    for(let i=0;420+q+(i+0.5)*330*Math.PI<end-300;i++) S.do(420+q+(i+0.5)*330*Math.PI,()=>{ if(!(sfxAt('porch_creak')>0)) porchCreak(i%2); }); S.mv(X,0,q+200,'attack',[1,3,5,7,9,11,17,19,21,23,3,1],{to:D}); S.mv(X,q+200,560,'focus',[1,2,3,4,5,6]); S.mv(X,q+760,end-q-760,'focus',[6,7,8,9,10,9,8,7],{loop:210}); S.mv(T,q+120,580,'attack',[6,7,8,9,10,11],{to:{x:D.x-4,y:D.y+0.5,up:top},arc:12,loop:58}); S.mv(T,q+700,200,'focus',[1,2,3]); S.mv(T,q+900,end-q-900,'sing',[4,5,6,7,9,10,11,12,13,14,15,16,17],{loop:105});
    teamNotes(S,950+q,end-200,()=>{ const h=teamHead(S,T); return {x:h.x+12,y:h.y+8}; },()=>({x:S.mid.x+90,y:fieldY(150)}),{every:260,ms:1500,cols:TEAM_WARM});
    S.do(end-200,()=>{ B.porch=(B.roundN||1)+3; B.party.filter(standing).forEach(m=>{ B.regen[m]={n:4,share:0.12*S.k*healMul(T)}; const s=slotOf(m); if(FX2) glow({x:s.x,y:s.y-2,ring:true,r0:8*s.s,r1:32*s.s,w:2.5,life:600,col:'#ffd890'}); burst(s.x,headOf(m)+16*s.s,'#ffe0a0',8,0.06); }); hitSound('heal_two',0.8); B.log="Everyone will keep mending for 4 turns."; });
    S.mv(X,end,320,'focus',[11,12,13,14]); S.mv(X,end+320,560,'attack',[17,19,21,23,3,2,1],{to:S.home[X]}); S.back2(T,end+40); }});

TEAMS.push({id:'nightday',name:"Night and Day",who:['tiny','dracula'],fights:15,mp:14,pow:1.33,tgt:'foes',sheets:['light1','dark1'],faces:{dracula:'dracula-grin'},
  desc:"One of them has never once seen the other's favorite time of day. Every foe: first the dark, then the light, and each one takes the half it can stand least the worst.",
  learn:[{say:'tiny',text:"*TWEEDLE-DEE!* (It is five in the morning.)"},{say:'dracula',text:"I have only just gone to BED.",face:'dracula-offended'},{say:'dracula',text:"...Again. Slower. I want to hear how it goes.",face:'dracula'}],
  show(S){ const T='tiny', D='dracula', up={x:WIDE?S.mid.x-70:S.mid.x-8,y:S.mid.y-6,up:WIDE?88:128}, t1=1080, t2=t1+1060;
    /* the dark (a pest that songs hit harder minds the light; anything else, the dark) */
    const g=S.group(D,150); S.mv(D,0,200,'focus',[2,6]); S.mv(D,200,260,'spell',[1,2,3,4,5],{to:{x:Math.min(g.x,S.spot.x-8),y:S.spot.y},ease:'in'}); S.mv(D,460,150,'spell',[6]); S.mv(D,610,620,'spell',[7,8,9,10,11,12,13,14]);
    S.sky(160,t1+560,{in:320,out:360,dark:0.78,col:'#08061c'}); S.do(480,()=>hitSound('curse_spell',0.7)); S.do(t1-160,()=>S.foes.forEach(q=>{ if(q.hp>0) teamFx('dark1',S.chest(q),170); }));
    S.all(t1,D,0.5,{magic:true,snd:'low_boom',heft:1.3,mul:q=>songWeak(q)>1?0.95:1.05}); S.mv(D,t1+150,200,'spell',[16,18]); S.back2(D,t1+350);
    /* and up comes the morning */
    S.mv(T,t1-380,460,'attack',[6,7,8,9,10,11],{to:up,loop:58}); S.mv(T,t1+80,t2-t1-80+260,'sing',[2,3,4,5,6,7,9,10,11,12,13,14]); S.do(t1+250,()=>hitSound('tiny_songs',0.7));
    S.sky(t1+300,t2+620,{in:520,out:420,draw:(c,a,t)=>{ c.globalAlpha=a*0.6; c.fillStyle='#fff0c8'; c.fillRect(FX0()-60,BAND_TOP()-60,SCR_W+120,BAND_BOT()-BAND_TOP()+160); if(FX2){ glowAt(up.x+10,fieldY(170),130,'#ffc860',a*0.6); c.globalCompositeOperation='lighter'; for(let i=0;i<14;i++){ c.save(); c.translate(up.x+10,fieldY(170)); c.rotate(i/14*TAU+t/3000); c.globalAlpha=a*0.14; c.fillStyle='#ffd070'; c.beginPath(); c.moveTo(0,-3); c.lineTo(420,-26); c.lineTo(420,26); c.lineTo(0,3); c.fill(); c.restore(); } } }});
    S.do(t2-140,()=>S.foes.forEach(q=>{ if(q.hp>0||q===S.last) teamFx('light1',S.chest(q),150); })); S.all(t2,T,0.5,{magic:true,snd:'holy_spell',heft:1.7,mul:q=>songWeak(q)>1?1.2:0.95}); S.back2(T,t2+300,420); }});

/* Tituba in a chef's hat, wherever her head is in that frame (its place is her Santa hat's, js/data/hats.js; with that one on, that's the one) */
function chefHat(k){ return (c,s)=>{ teamFrame(c,'tituba',k,s.i); if(hatWorn('tituba')) return; const im=teamArt('hat'), a=PARTY_ART.tituba[k], f=a&&a.f&&a.f[clamp(s.i|0,0,a.f.length-1)]; if(!f||!imgOk(im)) return; const M=hatFile(f[4]?'specials.webp':'party.webp'), h=M&&M.get(f[0]*8192+f[1]); if(!h) return;
  const S=h[1], P=2/SC, o=s.g.o, z=o.pop?Math.min(1,s.ms/110)*(1+0.25*Math.sin(Math.min(1,s.ms/200)*Math.PI)):1, H=34*z, w=H*im.naturalWidth/im.naturalHeight; if(z<=0.02) return; c.save(); if(o.hatOff) c.globalAlpha*=clamp((s.g.t1-s.g.t0-s.ms)/160,0,1); c.scale(P,P); c.translate(h[2]+S[4]-a.ax+(f[5]||0),h[3]+S[5]-a.ay+(f[6]||0)); c.rotate(S[6]*Math.PI/180); c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high'; c.drawImage(im,-w*0.495,-H+3,w,H); c.restore(); }; }
const CHEF_ZOOM=chefHat('zoom'), CHEF_JUMP=chefHat('attack2');
TEAMS.push({id:'cook',name:"Let Her Cook",who:['tituba','tex'],fights:15,mp:11,pics:[()=>teamArt('hat')],pow:1.3,tgt:'foes',faces:{},
  desc:"Tex spins. Tituba is on top, for reasons of her own. Every foe gets it twice: once going round, and once coming back round on fire, which leaves them Burned.",
  learn:[{say:'tituba',text:"(She's asleep on his shell. It's been in the sun all day.)"},{say:'tex',text:"(He starts to turn round, very politely, to see who it is.)"},{say:'tituba',text:"(...She opens one eye. She did not say STOP.)"}],
  show(S){ const C='tituba', X='tex', z=teamSize(S.mid.y), top=40*z, L=S.foes, x0=Math.min(...L.map(q=>foeBox(q).x)), x1=Math.min(FX1()-20,Math.max(...L.map(q=>foeBox(q).x+foeBox(q).w))), yb=Math.min(...L.map(q=>foeSpot(q).y))-2, yf=Math.max(...L.map(q=>foeSpot(q).y))+6, cx=(x0+x1)/2, rx=Math.max(40,(x1-x0)/2), cy=(yb+yf)/2, ry=Math.max(10,(yf-yb)/2+4);
    S.mv(X,0,420,'spell',[3,5,7,9,11,12]); S.do(180,()=>hitSound('shell_up',0.7)); const ride=(p)=>({x:p.x,y:p.y+0.6,up:top}), start={x:x0-34,y:S.mid.y,up:0};
    S.mv(C,60,430,'attack2',[1,2,12,13,14],{to:ride(S.home[X]),arc:26}); S.mv(C,490,120,CHEF_ZOOM,[3,4],{pop:true}); S.do(490,()=>hitSound('peck',0.5)); S.do(560,()=>hitSound('tituba_meow',0.8));
    let T=610; const spin=[4,5,6,7,8,9,10,11,12,13], cat=[5,6,7], both=(p,d,e)=>{ S.mv(X,T,d,'spin',spin,{to:{...p,up:0},ease:e||'lin',loop:e?48:30}); S.mv(C,T,d,CHEF_ZOOM,cat,{to:ride(p),ease:e||'lin',loop:70}); T+=d; };
    both(start,300,'in'); S.do(T-250,()=>hitSound('shell_slam',0.6)); const at=a=>({x:cx-Math.cos(a)*(rx+16),y:cy-Math.sin(a)*ry,up:0}), N=8, lap=620, h=[];
    for(let r=0;r<2;r++){ for(let i=1;i<=N;i++) both(at(i/N*TAU),lap/N); h.push(T-lap*0.45); S.do(T-lap,()=>hitSound('whoosh',0.8)); }
    S.all(h[0],X,0.45,{mark:'bash',snd:'shell_slam',heft:1.3}); S.all(h[1],C,0.55,{mark:'claws',snd:['slash','fire_spell'],heft:1.7,then:q=>{ if(q.hp>0) foeStatus(q,'burn',Math.round((2+statOf(C,'str')*0.35)*S.k)); }});
    /* sparks, then flames */
    if(FX2) for(let t=950;t<950+lap*2;t+=26) S.do(t,()=>{ const s=slotOf(X), hot=t>950+lap*0.8; for(let i=0;i<(hot?6:1);i++) glow({x:s.x+rnd(-38,38),y:s.y-rnd(0,hot?34:20),vx:rnd(-0.05,0.05),vy:-rnd(0.03,hot?0.2:0.06),size:hot?rnd(7,17):rnd(3,4),life:rnd(280,hot?640:520),col:hot?(i%2?'#ff7a28':'#ffd060'):'#ffd890'}); });
    both({x:S.home[X].x,y:S.home[X].y},420,'out'); S.mv(X,T,360,'spin',[14,15,16,17,18]); S.mv(C,T,240,CHEF_ZOOM,[19,20]); S.mv(C,T+240,320,CHEF_JUMP,[1,2,2,1,0],{to:{...S.home[C],up:0},arc:18}); S.mv(C,T+560,420,CHEF_JUMP,[0],{hatOff:true}); teamSay(S,T-60,C,"mrrrROW!",'#ffd0a0'); }});

TEAMS.push({id:'night',name:"Night Creatures",who:['tituba','dracula'],fights:15,mp:13,pow:1.3,tgt:'foe',first:true,sheets:['sylph1_moon'],pics:[()=>(draculaCombo(),IMG_DRACULA_COMBO)],faces:{dracula:'dracula-grin'},
  desc:"The lights go out before anybody's moved. Nothing can hit either of them this round, and one foe is hit four times from out of the dark, twice as likely to be critical. Stronger at night.",
  learn:[{say:'dracula',text:"You are very quiet, for a small animal with a bell.",face:'dracula'},{say:'tituba',text:"(She isn't wearing a bell. She looks at the one in his hand.)"},{say:'dracula',text:"When did you...",face:'dracula-amazed'}],
  show(S){ const C='tituba', D='dracula', f=S.f, nt=isNight()?1.25:1, bk=S.back(f,26), cb=S.back(f,8), end=3140; S.sky(0,end+300,{in:260,out:500,dark:0.88,col:'#04040e'});
    S.mv(C,60,360,'spell',[4,5,6,7],{a:[1,0]}); S.mv(D,60,360,'bats',[4,6,8],{a:[1,0]}); S.do(120,()=>hitSound('ghost_sound_whisper',0.5)); S.mv(C,420,400,'spell',[8],{a:[0,0],hold:true}); S.mv(D,420,500,'bats',[9],{a:[0,0],hold:true});
    S.do(430,()=>{ B.prowl=B.prowl||{}; B.prowl[C]=true; B.prowl[D]=true; });
    /* eyes, all about it */
    [[-70,-60,700],[60,-84,860],[84,-20,980],[-30,-96,1080]].forEach(([dx,dy,t],i)=>S.prop(t-240,t+(i<2?520:420),null,(c,u,ms)=>{ const q=S.chest(f), x=q.x+dx, y=q.y+dy, o=Math.min(1,ms/90)*Math.min(1,(1-u)*7), red=i%2; c.globalAlpha=o; for(const k of [-5,5]){ c.fillStyle=red?'#ff3a4a':'#9ad8ff'; c.beginPath(); c.ellipse(x+k,y,3.2,(u>0.45&&u<0.55?0.4:2.2),k*0.03,0,TAU); c.fill(); } if(FX2) glowAt(x,y,18,red?'#ff3040':'#80c8ff',0.35*o); }));
    const fl={flip:true}, hit=(t,id,share,o={})=>S.hit(t,id,f,share*nt,{critUp:critChance(id),snd:'slash',heft:1.1,...o}), t1=1240, t2=t1+430, t3=t2+340, t4=t3+470;
    /* hers first, out of the dark: the Moonlight Slash, springing in from the front */
    const at=S.front(C,f,'spell',20,0.36); S.pos[C]={x:Math.max(FX0()+30,at.x-120),y:at.y,up:0}; S.mv(C,t1-360,150,'spell',[14,16],{a:[0,1]}); S.mv(C,t1-210,210,'spell',[17,18,19],{to:at,arc:20,ease:'in'}); S.do(t1-190,()=>hitSound('moonlight_slash',1)); S.do(t1-20,()=>teamFx('sylph1_moon',S.chest(f),124)); hit(t1,C,0.22,{mark:'claws',heft:1.3}); S.mv(C,t1,210,'spell',[20,21,22]); S.mv(C,t1+210,110,'spell',[23],{a:[1,0]});
    /* his, from behind */
    S.pos[D]={...bk,up:0}; S.mv(D,t2-190,60,'attack',[1],{...fl,a:[0,1]}); S.mv(D,t2-130,130,'attack',[2,3],fl); hit(t2,D,0.24); S.mv(D,t2,240,'attack',[4,5,6,7],fl); S.mv(D,t2+240,110,'attack',[8],{...fl,a:[1,0]});
    /* hers again, from behind */
    S.pos[C]={...cb,up:0}; S.mv(C,t3-150,150,'attack',[12,14,16],{...fl,a:[0,1]}); hit(t3,C,0.22,{mark:'claws',dir:-1}); S.mv(C,t3,240,'attack',[17,18,20,21],fl); S.mv(C,t3+240,100,'attack',[22],{...fl,a:[1,0]});
    /* and up through it, from in front */
    const df=S.front(D,f,'stance0',0,0.3); S.pos[D]={x:df.x-16*teamSize(df.y),y:df.y,up:0}; S.mv(D,t4-300,120,'attack3',[2,3],{a:[0,1]}); S.mv(D,t4-180,180,'attack3',[4,5,6,7]); S.do(t4-120,()=>hitSound('whoosh',1)); hit(t4,D,0.32,{heft:2.1}); S.mv(D,t4,420,'attack3',[8,9,10,11,12,13,14,15]); S.mv(D,t4+420,200,'attack3',[17,18,19,20]);
    S.pos[C]={...S.home[C],up:0}; S.mv(C,t4+260,280,'spell',[25,26,27,28],{a:[0,1]}); S.back2(D,t4+640); }});

TEAMS.push({id:'myday',name:"Back in My Day",who:['tex','dracula'],fights:15,mp:10,pow:0,tgt:'foes',
  desc:"Six hundred years between them, and the pests ask one polite question. Any of them may be too bored to move next turn, all of them are Weak, and both storytellers come away fired up.",
  learn:[{say:'dracula',text:"And bread was a PENNY. For the whole loaf.",face:'dracula'},{say:'tex',text:"(He nods. It takes a while.)"},{say:'dracula',text:"FINALLY. Somebody who remembers.",face:'dracula-grin'}],
  show(S){ const X='tex', D='dracula', L=["In my day...","...we had ONE candle...","...and we SHARED it.","Uphill! Both ways!"], A={x:S.spot.x+6,y:S.spot.y}, E={x:S.spot.x-46,y:S.spot.y+12};
    S.go(D,60,A,320); S.mv(X,0,760,'attack',[1,3,5,7,9,11,17,19,21,23,3,1],{to:E}); S.mv(D,760,400,'victory',[22,23,24,26]); S.mv(D,1160,2100,'victory',[20,3,4,18,20,22],{loop:350}); S.mv(X,800,2400,'focus',[1,2,3,4,5,4,3,2],{loop:240});
    L.forEach((t,i)=>S.do(840+i*560,()=>{ const h=teamHead(S,D); pop(t,h.x+30,h.y-6-(i%2)*16,'#ffe8c0',21); talkBlipOnce(); if(i===2){ const s=teamHead(S,X); pop("(nods)",s.x-6,s.y-4,'#c8d8a0',18); } }));
    S.foes.forEach((q,i)=>teamZ(S,1500+i*220,q)); S.foes.forEach((q,i)=>S.do(1420+i*200,()=>{ if(q.hp>0){ focus(q); pop(["...","uh-huh","...right","mm-hm"][i%4],EX,EY-34,'#c8d4e8',19); } }));
    S.do(3080,()=>{ liveFoes().forEach(q=>{ foeStatus(q,'weak'); if(teamP(S,q.boss?0.25:0.5)&&!(q.st.bound>0)){ foeStatus(q,'bound'); focus(q); pop("so bored",EX,EY-34,'#c8d4e8',20); } }); [X,D].forEach(m=>{ if(standing(m)){ B.charged[m]=true; const s=slotOf(m); burst(s.x,headOf(m)+20*s.s,'#ff9a5a',10,0.08); } }); hitSound('focus',0.8); B.log="Nobody even heard the end of it."; });
    S.back2(D,3300); S.mv(X,3280,640,'attack',[17,18,19,20,21,22,23],{to:S.home[X]}); }});
const talkBlipOnce=()=>{ if(AC) blip(rnd(180,230),0.07,0.12,'triangle'); };

/* ================= three of them ================= */
TEAMS.push({id:'memories',name:"Fangs for the Memories",who:['kaitlyn','ivy','dracula'],fights:20,needs:[['kaitlyn','karate'],['ivy','burst']],mp:12,pow:1.33,tgt:'foe',kface:'kaitlyn-grin',faces:{dracula:'dracula-grin'},
  desc:"An old song, a snake at the front and a count at the back, and Kaitlyn coming in to finish. One foe: Venom for certain, and all three of them get a little of it back.",
  learn:[{say:'dracula',text:"There were three of us, once, who used to do this.",face:'dracula-sad'},{say:'kaitlyn',text:"What happened to them?",face:'kaitlyn-concerned'},{say:'dracula',text:"One of them took up painting.",face:'dracula'},{say:'ivy',text:"*hsss.*"},{say:'kaitlyn',text:"Ivy says you've got three again.",face:'kaitlyn-warm-smile'}],
  show(S){ const K='kaitlyn', I='ivy', D='dracula', f=S.f, bk=S.back(f,30), T=1500, end=teamTune(S,80,[[9,2],[12,1],[16,2],[14,1],[12,1],[11,1],[9,2]],145,0.5);
    S.sky(0,T+1700,{in:400,out:500,dark:0.5,col:'#2a0818',draw:(c,a,t)=>{ if(FX2) glowAt(S.mid.x+70,fieldY(120),110,'#c03048',a*0.4); }}); teamPlay(S,0,end-80); teamNotes(S,200,end-200,teamLip(S),()=>({x:S.mid.x+90,y:fieldY(200)}),{every:220,cols:['#ff9aa8','#ffd0c0','#d8b0ff']});
    S.mv(I,T-900,340,'attack',[1,2,3]); const w=teamBlow(S,I,T-540,'attack',f,{ms:540,stay:260,outMs:420}); S.do(T-320,()=>hitSound('ssssss',0.7));
    S.mv(D,200,460,'bats',[2,4,5,6,7,8]); S.do(330,()=>hitSound('magic_appear',0.5)); S.mv(D,660,20,'bats',[9],{a:[0,0],hold:true}); S.pos[D]={x:bk.x+14,y:bk.y,up:0}; S.mv(D,900,240,'bats',[14,16,18,20],{a:[0,1],flip:true}); S.mv(D,1140,T-1140,'victory',[20,22,23,24],{flip:true,to:{x:bk.x-12,y:bk.y},ease:'in'}); S.mv(D,T,360,'victory',[26,28,30],{flip:true,to:{x:bk.x-18,y:bk.y}});
    S.hit(T,I,f,0.22,{sure:true,mark:'fangs',snd:'bite',heft:1.1,then:teamEnvenom}); S.hit(T+80,D,f,0.22,{sure:true,mark:'fangs',red:true,jit:true,snd:'bite',heft:1.3,then:teamBlood});
    S.mv(D,T+360,230,'bats',[5,6,7,8],{a:[1,0],flip:true}); S.pos[D]={...S.home[D],up:0}; S.mv(D,T+680,320,'bats',[14,16,17,18,20],{a:[0,1]});
    const k=teamKick(S,T+40,'karate',f,{q:0.9}); S.snd(k.hit-130,'whoosh',1); S.hit(k.hit,K,f,0.56,{mark:'karate',snd:'kick_hit',heft:2.2}); S.do(k.hit+260,()=>[K,I,D].forEach(m=>teamMend(S,D,m,0.12))); S.back2(K,k.end+60); }});

TEAMS.push({id:'sleight',name:"Sssleight of Paw",who:['kaitlyn','ivy','tituba'],fights:20,needs:[['ivy','hypno'],['tituba','burglar']],mp:10,pow:0,tgt:'foe',kface:'kaitlyn-side-eye',sheets:['break1_a'],
  desc:"Kaitlyn plays, Ivy sways, and nobody at all is watching the cat. No damage. One foe gets Poison and Venom and falls Asleep, and the best thing it has is gone from its pockets. Every time. (A boss might stay awake.)",
  learn:[{say:'kaitlyn',text:"(I play. Ivy sways. Everyone looks at Ivy.)",face:'kaitlyn-questioning'},{say:'tituba',text:"(There's a small pile of other people's things next to her. It wasn't there a minute ago.)"},{say:'kaitlyn',text:"...I didn't see anything.",face:'kaitlyn-side-eye'}],
  show(S){ const K='kaitlyn', I='ivy', C='tituba', f=S.f, bk=S.back(f,10), near=S.front(I,f,'spell',6,0.06), t0=1060, end=teamTune(S,t0+60,[[14,1],[15,1],[18,2],[15,1],[14,1],[11,2],[14,1],[15,1],[14,3]],150,0.45), T=end+80, cols=['#d8b0ff','#a8f0c0','#ffd890'];
    /* first she hops over in front of it and holds quite still (the user, Dec 28); then the music */
    S.mv(I,80,120,'attack',[1,2]); S.do(180,()=>hitSound('whoosh',0.5)); S.mv(I,200,480,'attack',[3,4,5,6],{to:{x:near.x-10,y:near.y},arc:34}); S.do(680,()=>{ const s=slotOf(I); wayDust(s.x,s.y,0.6); hitSound('grass_step',0.8); }); S.mv(I,680,t0-680+80,'spell',[2,3,3,3,3]);
    S.sky(t0-120,T+900,{dark:0.38,col:'#1c1238'}); teamPlay(S,t0,T-t0); teamNotes(S,t0+150,end-200,teamLip(S),()=>teamHead(S,I),{every:220,cols});
    /* Ivy, swaying, and the drops come off her a green one and a purple one at a time */
    S.mv(I,t0+80,260,'spell',[3,4,5]); S.mv(I,t0+340,T-t0-340+260,'spell',m=>5+Math.floor(m/130)%9,{sway:10,swayMs:230}); S.do(t0+500,()=>hitSound('ssssss',0.6)); S.do(end-420,()=>hitSound('ssssss',0.8));
    S.prop(t0+560,T+200,foeSpot(f).y+2,(c,u,t)=>{ const q=S.chest(f); for(let i=0;i<3;i++){ const a=t/330+i*TAU/3; ultNote(c,q.x+Math.cos(a)*30,q.y-32+Math.sin(a)*9,11,['#d8b0ff','#ffd890','#a8f0c0'][i],0,i===1); } });
    S.do(t0+800,()=>{ if(f.hp>0) foeStatus(f,'poison'); }); S.do(t0+1200,()=>teamEnvenom(f)); S.do(t0+1600,()=>{ if(f.hp>0&&(!f.boss||teamP(S,0.5))){ foeStatus(f,'sleep'); if(f.st.sleep>0) f.st.sleep=Math.max(2,f.st.sleep); } else if(f.hp>0){ focus(f); pop("still awake",EX,EY-34,'#dfe6ff',17); } });
    /* where did she go */
    S.mv(C,t0+700,420,'spell',[4,5,6,7,8],{a:[1,0]}); S.mv(C,t0+1120,20,'spell',[8],{a:[0,0],hold:true}); S.pos[C]={x:bk.x+34,y:bk.y,up:0}; S.mv(C,T-980,360,'spell',[8,9,10,11],{a:[0,1],flip:true}); S.mv(C,T-620,300,'attack2',[21,16,17],{flip:true,to:{x:bk.x,y:bk.y}}); S.mv(C,T-320,320,'attack',[11,12,13,14,15,16],{flip:true});
    /* a paw, very gently, and out with whatever's best */
    S.do(T,()=>{ if(f.hp<=0) return; hitSound('equip',0.9); teamFx('break1_a',S.chest(f),60); const P=PEST_DROPS[f.sp], k=P&&P[1]; if(!k||f.stolen===k){ focus(f); pop(k?"Empty!":"no pockets",EX,EY-34,'#e8eef8',18); return; } gainDrop(k); f.stolen=k; B.stolen.push(k); tally().took.push(GOODS[k].name); focus(f); pop(GOODS[k].name+"!",EX,EY-50,'#ffe08a',24); burst(EX,EY,'#ffe08a',16,0.14); hitSound('pickup',0.9); B.log=tallyText()||"Nobody saw a thing."; });
    S.mv(C,T,340,'attack',[17,18,19,20,21,22],{flip:true}); S.mv(C,T+340,220,'spell',[8],{a:[1,0],flip:true}); S.pos[C]={...S.home[C],up:0}; S.mv(C,T+720,260,'spell',[25,26,27,28],{a:[0,1]}); S.do(T+760,()=>tituMeowAt(0.7)); S.mv(C,T+980,620,'item',[2,4,6,8,6,4,2]);
    S.mv(I,T+260,420,'attack',[11,12,13,14],{to:S.home[I]}); S.mv(K,T+20,520,'victory',[7,8,9,10]); }});

TEAMS.push({id:'eclipse',name:"Unnatural Disaster",who:['tiny','tex','dracula'],fights:20,needs:[['tiny','wake'],['tex','slam']],mp:14,pow:1.33,tgt:'foes',pics:[()=>teamArt('cracks')],faces:{dracula:'dracula-grin'},
  desc:"Tiny One is the sun. Dracula is the dark. Tex is what the whole world stands on. Every foe is struck as it all goes black, and most of them will be Blind for a while after.",
  learn:[{say:'dracula',text:"The ancients believed the world rides on the back of a great tortoise.",face:'dracula'},{say:'tex',text:"(He thinks about it.)"},{say:'tex',text:"(He shrugs, as well as he can.)"},{say:'dracula',text:"...That was not a NO.",face:'dracula-amazed'}],
  show(S){ const T='tiny', X='tex', D='dracula', full=2300, end=2950, W=S.spot, R=WIDE?40:46, sx=S.mid.x, sy=BAND_TOP()+(WIDE?80:84);
    /* he sings it up, he covers it over, each from where he's standing; Tex comes out in front */
    S.mv(T,80,1500,'sing',[2,3,4,5,6,7,9,10,11,12,13,14,15],{loop:92}); S.do(300,()=>hitSound('tiny_songs',0.7)); S.mv(T,1580,end-1580,'focus',[1,2,3,4,5,6]); S.mv(T,end,420,'focus',[7,8,9]);
    S.mv(D,0,820,'focus',[2,6,8,10,8,6,2]); S.mv(D,820,420,'spell',[1,2,3,4,5,6]); S.mv(D,1240,end-1240,'spell',[7,8,9,10,11,12,13,14],{loop:140}); S.mv(D,end,320,'spell',[16,18]);
    S.mv(X,500,760,'attack',[1,3,5,7,9,11,17,19,21,23,3,1],{to:{x:W.x+8,y:W.y+4}});
    /* the sun, high over the middle, and the moon coming across it: only ever seen against it, a bite, then half, then all of it */
    S.sky(120,end+900,{far:true,in:520,out:500,draw:(c,a,t)=>{ const y=sy+(1-easeOut(t/700))*34, m1=clamp((t+120-900)/(full-900),0,1), m=m1*m1*(3-2*m1), dark=Math.pow(m1,2.4), back=clamp((t+120-end-250)/500,0,1), L=dark*(1-back*0.6);
      c.globalAlpha=a*0.34*(1-dark); c.fillStyle='#ffe0a0'; c.fillRect(FX0()-60,BAND_TOP()-60,SCR_W+120,BAND_BOT()-BAND_TOP()+160); c.globalAlpha=a*0.88*L; c.fillStyle='#06050f'; c.fillRect(FX0()-60,BAND_TOP()-60,SCR_W+120,BAND_BOT()-BAND_TOP()+160);
      if(FX2){ glowAt(sx,y,R*3.1,'#ffb040',a*0.55*(1-m*0.75)); glowAt(sx,y,R*(1.9+0.25*Math.sin(t/260)*dark),m>0.9?'#ffe2c0':'#ffe08a',a*(0.75+0.2*dark)); }
      /* the corona, once it's covered */
      if(m1>0.86){ const k=(m1-0.86)/0.14; c.save(); c.globalCompositeOperation='lighter'; c.translate(sx,y); for(let i=0;i<52;i++){ const r=i/52*TAU+Math.sin(i*7)*0.16, l=R*(1.25+1.15*Math.pow(Math.abs(Math.sin(i*2.3+t/900)),2)); c.save(); c.rotate(r); const g=c.createLinearGradient(R*0.9,0,l,0); g.addColorStop(0,'rgba(255,240,214,.34)'); g.addColorStop(1,'rgba(255,210,170,0)'); c.globalAlpha=a*k; c.fillStyle=g; c.beginPath(); c.moveTo(R*0.9,-R*0.15); c.lineTo(l,0); c.lineTo(R*0.9,R*0.15); c.fill(); c.restore(); } c.globalAlpha=a*k*0.9; c.lineWidth=R*0.07; c.strokeStyle='#fff0da'; c.beginPath(); c.arc(0,0,R*1.01,0,TAU); c.stroke(); c.restore(); }
      c.save(); c.globalAlpha=a; const g=c.createRadialGradient(sx-R*0.25,y-R*0.3,R*0.1,sx,y,R); g.addColorStop(0,'#fffbe6'); g.addColorStop(0.55,'#ffe690'); g.addColorStop(1,'#ffb63e'); c.fillStyle=g; c.beginPath(); c.arc(sx,y,R,0,TAU); c.fill();
      if(m1>0){ c.beginPath(); c.arc(sx,y,R*0.985,0,TAU); c.clip(); const mx=sx+(1-m)*R*2.02, my=y-(1-m)*R*0.34; const q=c.createRadialGradient(mx-R*0.3,my-R*0.3,R*0.2,mx,my,R*1.02); q.addColorStop(0,'#1b1830'); q.addColorStop(1,'#07060e'); c.fillStyle=q; c.beginPath(); c.arc(mx,my,R*1.0,0,TAU); c.fill(); } c.restore();
      /* the last bead of light, as it goes */
      if(FX2&&m1>0.9&&m1<1){ const k=1-Math.abs(m1-0.955)/0.045; if(k>0) glowAt(sx-R*0.93,y+R*0.26,R*0.8*k,'#ffffff',a*k); } }});
    S.do(1150,()=>hitSound('curse_spell',0.6)); S.do(full-60,()=>hitSound('mystical_chime',0.8));
    /* and down comes the world: the ground opens under them, and it's hot down there */
    S.mv(X,1760,560,'stomp',[1,2,3,4,5,6,7]); S.mv(X,2320,end-2320-90,'stomp',[8,9,10,11]); S.mv(X,end-90,90,'stomp',[12]); S.mv(X,end,420,'stomp',[13,14,15,16,17]);
    const from={x:S.pos[X].x+26,y:S.pos[X].y}, L=S.foes.map((q,i)=>{ const p=foeSpot(q), r=foeBox(q); return {x:r.x+r.w*0.5,y:p.y+1,w:clamp(r.w*1.9,110,WIDE?230:180),r:i*2.1+0.4,f:i%2?-1:1}; }).sort((a,z)=>a.y-z.y);
    S.sky(end,end+1700,{in:60,out:620,draw:(c,a,t)=>{ const im=teamArt('cracks'); if(!imgOk(im)) return; const reach=26+t*0.95, hot=0.55+0.45*Math.sin(t/170), cool=clamp(1-(t-700)/900,0.25,1);
      c.beginPath(); c.ellipse(from.x,from.y,reach,reach*0.62,0,0,TAU); c.clip();
      const one=(x,y,w,r,s,al)=>{ c.save(); c.translate(x,y); c.scale(s,0.4); c.rotate(r); c.globalAlpha*=al; const h=w*im.naturalHeight/im.naturalWidth; c.drawImage(im,-w/2,-h/2,w,h); c.restore(); };
      /* (a run of them from his foot to theirs, and one under each) */
      const far=L.reduce((m,q)=>Math.max(m,q.x),from.x), near=L.reduce((m,q)=>Math.min(m,q.x),1e9), y1=L.reduce((s,q)=>s+q.y,0)/L.length, all=[{x:from.x+26,y:from.y+1,w:96,r:1.9,f:1},{x:(from.x+near)/2+14,y:(from.y+y1)/2,w:112,r:4.1,f:-1},...L];
      c.globalAlpha=a; all.forEach(q=>one(q.x,q.y,q.w,q.r,q.f,1)); if(FX2){ c.globalCompositeOperation='lighter'; all.forEach(q=>one(q.x,q.y,q.w,q.r,q.f,a*(0.35+0.4*hot)*cool)); c.globalCompositeOperation='source-over'; all.forEach(q=>{ c.save(); c.translate(q.x,q.y); c.scale(1,0.42); glowAt(0,0,q.w*0.42,'#ff5a1c',a*(0.3+0.22*hot)*cool); c.restore(); }); } }});
    if(FX2) for(let i=0;i<34;i++) S.do(end+60+i*26,()=>{ const q=L[i%L.length]; glow({x:q.x+rnd(-0.3,0.3)*q.w,y:q.y+rnd(-5,5),vx:rnd(-0.02,0.02),vy:-rnd(0.04,0.13),size:rnd(2.5,6),life:rnd(420,900),col:i%3?'#ff7a28':'#ffd060'}); });
    S.do(end,()=>{ quake(11,820); hitSound('low_boom',1); hitSound('shell_slam',0.8); const s=slotOf(X); if(FX2) for(let i=0;i<2;i++) glow({x:s.x+16,y:s.y,ring:true,r0:20+i*16,r1:190+i*50,w:5-i,life:620+i*120,col:'#ffb070'}); wayDust(s.x+24,s.y,2); });
    S.all(end+170,X,1,{magic:true,snd:'heavy_hit',heft:2.2,then:q=>{ if(q.hp>0&&teamP(S,q.boss?0.35:0.7)) foeStatus(q,'blind'); }});
    S.mv(X,end+620,640,'attack',[17,18,19,20,21,22,23],{to:S.home[X]}); }});

/* (never listed, and only when Kaitlyn's been knocked down and these three are still standing: they're not having it) */
TEAMS.push({id:'musicians',name:"The Sweetbay Town Musicians",who:['tex','tituba','tiny'],mp:0,pow:1.3,tgt:'foes',when:()=>B.party.includes('kaitlyn')&&!standing('kaitlyn')&&['tex','tituba','tiny'].every(standing),
  desc:"Get up on his back. Get up on HER back. Now, all together, as loud as you can. Every foe hit, and frightened half to death, and Kaitlyn will hear it.",
  show(S){ const X='tex', C='tituba', T='tiny', D={x:slotOf('kaitlyn').x+34,y:slotOf('kaitlyn').y-15}, z=teamSize(D.y), a1=44*z, a2=a1+54*z, roar=2050, end=3000;
    S.mv(X,0,620,'attack',[1,3,5,7,9,11,17,19,21,23],{to:D}); S.mv(C,300,420,'attack2',[1,2,12,13,14],{to:{x:D.x-2,y:D.y+0.5,up:a1},arc:24}); S.do(700,()=>hitSound('carpet_step',0.7)); S.mv(C,720,roar-720-150,'attack2',[21,22,23],{}); S.mv(T,620,440,'attack',[6,7,8,9,10,11],{to:{x:D.x+2,y:D.y+0.8,up:a2},loop:58}); S.do(1060,()=>hitSound('peck',0.6)); S.mv(T,1060,roar-1060-150,'attack',[2,3,4]);
    S.mv(X,620,roar-620-150,'attack',[1,2,3,4,5,6]); S.mv(X,roar-150,850,'attack',[9,10,11,12,13,14,13,12,11,12,13]); S.mv(C,roar-150,850,'zoom',[3,4,5,6,7,6,5,4],{loop:70}); S.mv(T,roar-150,850,'sing',[4,5,6,7,9,10,11,14,15,18,19],{loop:58});
    /* what the pests see */
    S.sky(900,end+600,{in:600,out:500,far:true,dark:0.55,col:'#12101e',draw:(c,a,t)=>{ const A=teamNow(); if(!A) return; const g=clamp((t-500)/900,0,1), fy=D.y+(WIDE?-24:26), top=(fy-BAND_TOP()-(WIDE?54:62))/138, k=top*(0.55+0.45*g), sh=silhouette(q=>{ for(const [id,u] of [[X,0],[C,a1/z],[T,a2/z]]){ const s=teamAt(S,id,A.t); q.save(); q.translate(0,-u); q.scale(MEMBER_SIZE[id]||1,MEMBER_SIZE[id]||1); if(s.k) teamPose(q,id,s); else drawStance(q,id,0,0); q.restore(); } },'#0a0812'); c.save(); c.globalAlpha=a*0.72*g; c.translate(S.mid.x+(WIDE?46:26),fy+6+g*8); c.scale(k,k); c.imageSmoothingEnabled=true; c.drawImage(sh,-SHAPE_FX,-SHAPE_FY,SHAPE_W,SHAPE_H); c.restore(); }});
    S.do(roar-60,()=>{ hitSound('tituba_meow',1); hitSound('tiny_wakeupcall',0.9); hitSound('low_boom',0.8); quake(8,700); }); for(let i=0;i<4;i++) S.do(roar+i*130,()=>{ const s=slotOf(C); if(FX2) glow({x:s.x+20,y:s.y-30,ring:true,r0:24,r1:260,w:5,life:620,col:i%2?'#ffe8c0':'#fff'}); });
    S.all(roar+220,X,1,{magic:true,snd:'heavy_hit',heft:2,then:q=>{ if(q.hp>0) foeStatus(q,'scared'); }});
    S.do(roar+760,()=>{ const K='kaitlyn'; if(standing(K)) return; B.st[K]={}; B.regen[K]=null; hitSound('holy_spell',0.8); mendMember(K,Math.max(1,member(K).maxhp/3*S.k)); const s=slotOf(K); burst(s.x,headOf(K)+16*s.s,'#ffe8a0',14,0.1); B.log=big("Kaitlyn's back up!"); });
    S.back2(T,end,420); S.back2(C,end+80); S.mv(X,end+300,600,'attack',[17,18,19,20,21,22,23],{to:S.home[X]}); }});

/* ================= all five ================= */
const FIVE_COL={kaitlyn:'#5fc26a',ivy:'#e8b43a',tiny:'#c98a4a',tituba:'#9a78e0',tex:'#8a9a4a',dracula:'#e0405a',dizzy:'#b0866a'};
TEAMS.push({id:'fivehearts',name:"Five Hearts",who:[],any:true,mp:0,pow:2.1,tgt:'foes',kface:'kaitlyn-battle-shout',faces:{dracula:'dracula-grin'},
  desc:"Everyone, one after another, and Kaitlyn last. All five of their turns, for five blows on every foe, each harder than the one before. Once a fight.",
  /* (against one foe alone, each one's best on one: teamBest's own count for a blow on all of them goes low there) */
  base:f=>liveFoes().length>1?0:B.party.filter(standing).reduce((a,id)=>a+teamBest(id,f),0),
  learn:[{say:'kaitlyn',text:"Everybody got one in. All five of us, one right after another!",face:'kaitlyn-amazed'},{say:'kaitlyn',text:"...Let's do that again. On PURPOSE.",face:'kaitlyn-determined'}],
  show(S){ const W=S.who, sh=[0.12,0.15,0.18,0.22,0.33], gap=560, t0=700, last=t0+gap*4+620, ring=(i,t)=>{ const a=-Math.PI/2+(i-2)*0.52, R=WIDE?118:104; return {x:S.mid.x+Math.sin((i-2)*0.42)*R*1.5,y:BAND_TOP()+(WIDE?92:122)-Math.cos((i-2)*0.42)*22+Math.sin(t/500+i)*3}; }, hits=[];
    /* one after another, a note each, up to hers */
    W.forEach((id,i)=>{ const at=t0+gap*i, five=i===4; let hit;
      if(id==='kaitlyn'){ const w=teamKick(S,at-120,'moon',null,{arc:44,stay:1.2}); hit=w.hit; S.snd(hit-140,'whoosh',1); S.back2('kaitlyn',w.end+100); }
      else if(id==='dracula'){ const g=S.group(id,92), w=teamSlash(S,at,'attack',null,{to:g,ms:300,stay:260}); hit=w.hit; S.back2(id,w.end+40); }
      else if(id==='dizzy'){ const g=S.group(id,54), d=clamp(Math.hypot(g.x-S.home[id].x,g.y-S.home[id].y)*2.4,320,460); S.do(at-60,()=>dizzyVoice('woof')); S.mv(id,at,d,'map','run_east',{to:g,ease:'in',pace:32}); hit=at+d; S.mv(id,hit,220,'attack',[4,5,6]); S.back2(id,hit+230,560); }
      else { const w=teamBlow(S,id,at,id==='tex'?'spin':id==='tituba'?'whirl':'attack',null,{ms:id==='tex'?460:400}); hit=w.hit; }
      hits[i]=hit; S.all(hit,id,sh[i],{mark:id==='kaitlyn'?'kick':id==='tituba'?'claws':id==='ivy'?'fangs':id==='tiny'?'beak':id==='tex'?'bash':id==='dizzy'?'gums':null,snd:{kaitlyn:'kick_hit',dracula:'slash',tituba:'slash',ivy:'bite',tiny:'peck',tex:'shell_slam',dizzy:'chomp'}[id],heft:0.9+i*0.3+(five?0.6:0)});
      S.do(hit-20,()=>{ if(AC) for(const n of five?[12,16,19,24]:[[0,4,7,12][i]]) flute(n+5,AC.currentTime,five?1.1:0.45,0.32); }); });
    const top=Math.max(...hits); S.sky(0,top+900,{far:true,in:350,out:500,dark:0.5,col:'#1c1030',draw:(c,a,t)=>{ W.forEach((id,i)=>{ const q=ring(i,t), on=clamp((t-hits[i])/220,0,1), all=clamp((t-top)/260,0,1), r=15+on*4+all*7+(on>0&&on<1?Math.sin(on*Math.PI)*8:0), col=FIVE_COL[id]; if(FX2&&on>0) glowAt(q.x,q.y,r*2.7,col,a*(0.55*on+0.35*all)); teamHeart(c,q.x,q.y,r,on>0?col:'rgba(255,255,255,.12)',a*(0.35+0.65*on)); }); }});
    S.do(top+30,()=>{ quake(12,620); hitSound('low_boom',0.8); hitSound('critical_hit',0.6); if(FX2) for(let i=0;i<5;i++) glow({x:S.mid.x+90,y:fieldY(250),ring:true,r0:18,r1:120+i*44,w:5,life:560+i*110,col:FIVE_COL[W[i]]}); });
    W.forEach((id,i)=>teamHearts(S,top+120+i*60,()=>teamHead(S,id),2,FIVE_COL[id])); S.mv('kaitlyn',S.end,520,'victory',[1,2,3,4,5,6]); }});
