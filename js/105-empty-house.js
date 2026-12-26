/* 105-empty-house.js: the boarded-up house in the Back Lane, inside (Dec 25, 2026; the user's yes to its design).
   Nobody can get in until the Doll's been mended (wellBeaten, 91-well.js); then a board's come off, and the door opens. What it was, and whose, is
   only ever hinted at by what they left (EHW: mine, the user's to edit). The Empty Mirror's in a chest there only Dracula can open (js/data/chests.js:
   nothing's said of him before he's joined). Its walls and props: tools/empty_house_map.py. dungS('house') {in: the day she first went in}.
   To try it: ?alltest&emptyhouse, or emptyHouseTest(['door'|'mirror']) in the console. */
const EHW={
  board:["(One of the boards has come off. It's lying there on the step.)","(...Just a look.)"],
  beds:["(Two little beds, side by side.)","(They're made. Somebody made them, the very last morning.)"],
  hearth:["(There's wood laid for a fire. Nobody ever lit it.)","(They thought they were coming back.)"],
  table:["(Four chairs. One's on the floor.)","(Somebody got up in a hurry, once.)"],
  wardrobe:["(Empty.)","(...No. There's a mitten. It's about as long as my thumb.)"],
  mirror:["(A big old mirror. I've got dust on my nose.)"],
  flowers:["(Something's come up through the floor. Right where the light gets in.)"],
  hole:["(I can see right down to the dirt. ...I'll walk around.)"],
  nobody:["Hm.","Nobody home."], grin:"(He's standing right next to me. There's only one of us in there.)"
};
{ const k=(face,text)=>({say:'kaitlyn',face:'kaitlyn-'+face,text}), F={beds:'concerned',hearth:'sad',table:'concerned',wardrobe:'warm-smile',mirror:'questioning',flowers:'warm-smile',hole:'concerned'};
  for(const n in F) WELLW['eh_'+n]=[EHW[n].map((t,i)=>k(i?F[n]:'questioning',t))]; }
LOOKS.emptyhouse=[['beds','eh_beds',[178,300,72,24],[182,232,62,56]],['hearth','eh_hearth',[300,250,52,24],[300,190,42,46]],['table','eh_table',[448,330,26,18],[470,345,52,40]],['table','eh_table',[448,412,34,20],[470,345,52,40]],
  ['wardrobe','eh_wardrobe',[158,352,26,48],[108,266,30,84]],['mirror','eh_mirror',[385,258,26,22],[385,184,22,52]],['flowers','eh_flowers',[478,282,24,18],[456,220,24,26]],['hole','eh_hole',[340,362,18,14],[340,310,12,28]],['hole2','eh_hole',[225,420,30,24],[190,418,24,34]]];
const ehOpen=()=>wellBeaten();
/* by its door in the lane, once it can be gone in at: A goes in (the look by the door's still first, the first time) */
lookAct=(was=>function(){ const q=lookNear(); if(G.area==='backlane'&&q&&q.n==='house'&&ehOpen()){ const S=dungS('house'), P=G.player, D=()=>{ sfxAt('door_open'); goTo('emptyhouse'); }; P.moving=false; P.dir=0;
    if(S.in){ D(); return true; } const seen=(WELL.looks.backlanenotches2||0)>=2, L=k=>({say:'kaitlyn',face:'kaitlyn-'+k[0],text:k[1]}); if(!seen) return was();
    playStory([L(['questioning',EHW.board[0]]),L(['determined',EHW.board[1]]),{run:()=>{ S.in=G.day; D(); }}]); return true; }
  if(G.area==='emptyhouse'&&q&&q.n==='mirror'&&G.party.includes('dracula')&&!isHurt('dracula')&&!dungS('house').he){ dungS('house').he=1; G.player.moving=false; G.player.dir=0;
    playStory([...EHW.nobody.map(text=>({say:'dracula',face:'dracula-sad',text})),{say:'kaitlyn',face:'kaitlyn-amazed',text:EHW.grin}]); return true; }
  return was(); })(lookAct);
PLACES.backlane.arrive.emptyhouse={x:448,y:289,dir:4,fixed:true};
/* the light: from the hole in the roof and the boarded windows, by the hour; the moon at night */
Object.assign(DUNG.emptyhouse||(DUNG.emptyhouse={}),{a:['backlane'],max:0,target:()=>{ const q=lookNear(); return q&&!HL_SHAPES.emptyhouse[q.n]?null:lookTarget(); },act:()=>lookAct(),
  dark(){ const h=G.clock/60, d=clamp(h-5.5,0,1)*clamp(sunsetHour()+0.8-h,0,1)*((0.6+0.4*wxSun())); return {rgb:[20,24,40],a:0.62-0.44*d,r:112,la:0.5*(1-d)}; },
  lights(){ const h=G.clock/60, d=clamp(h-5.5,0,1)*clamp(sunsetHour()+0.8-h,0,1), col=d>0.4?'#eaf4ff':'#9fb8ea', a=0.3+0.35*d; return [{x:438,y:92,r:70,col,a,core:0.3},{x:424,y:190,r:78,col,a:a*0.6,core:0.1},{x:420,y:306,r:70,col,a:a*0.55,core:0.1}]; }});
/* dust in the light that comes down by the mirror */
DUNG.emptyhouse.top=cam=>{ if(!FX2||!(GFX.motes>0)) return; b.save(); for(let i=0;i<Math.round(6+GFX.motes*2);i++){ const s=i*2.399, u=((G.t/(15000+i*611)+i*0.37)%1), y=96+u*210, x=446-u*34+Math.sin(s*3+G.t/2600)*(16+u*22), a=Math.sin(u*Math.PI)*(0.35+0.25*Math.sin(G.t/900+s)); if(a<=0.02) continue; b.globalAlpha=a; b.fillStyle='#f4f0dc'; b.beginPath(); b.arc(x-cam.x,y-cam.y,0.7+0.5*((i*7)%3)/2,0,TAU); b.fill(); } b.restore(); };
function emptyHouseTest(w){ if(!ALL_TEST&&!PARTY_TEST) return "Open the game with ?alltest first."; const S=wellS(); S.met=S.met||1; S.doll=S.doll||1; dungS('house').in=w==='door'?0:G.day; delete dungS('house').he; WELL.looks.backlanenotches2=w==='door'?2:0;
  if(w==='door'){ dungTest('backlane',448,289); return "A by the door."; } dungTest('emptyhouse',...(w==='mirror'?[385,258]:[])); return "In the empty house."; }
{ const q=/[?&]emptyhouse\b(?:=(\w+))?/.exec(location.search); if(q){ const iv=setInterval(()=>{ try{ if(typeof G!=='undefined'&&G&&G.scene==='world'&&!B&&assetsReady>=5&&areaReady()&&!openingOn()){ clearInterval(iv); say(emptyHouseTest(q[1])); } }catch(e){} },500); } }
