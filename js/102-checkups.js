/* 102-checkups.js: Doc's check-ups (approved by the user, Dec 19: drafts/new-features-draft.md, section 3; built Dec 25, 2026).
   At his clinic, once a friend's joined: 300 coins (one free with his tenth lost film), Doc X-rays one of the party on the light box
   (the films' pictures, drawFilm in 53-chests.js), finds two "incidental findings", and writes down one: a small lasting bonus
   (CHECK[id].a or .b). Another season he'll do them again and she can change it. Kept in G.story.check {id: {p: 'a'|'b', s: which
   season}}. The bonuses are perks and stats like any other (perkOf, statOf wrapped here), a group of their own on Status.
   His words are in CHECKW and CHECK, mine: the user's to edit. A new friend needs an entry (Dizzy has none: she's had enough of clinics). */
const CHECK_COST=300;
const CHECKW={
  opt:"Check-up", title:"Who's it for?", sub:free=>free?"This one's on the house. For the films.":"A check-up is "+CHECK_COST+" coins.",
  poor:["It's "+CHECK_COST+" coins. I'm so sorry. It's the film. The film's very expensive.","Come back when you can. Nobody's bones are going anywhere."],
  again:n=>["I've only just done "+n+". Bones don't change that fast.","Come back next season. I'll be here. I'm always here."],
  hold:"Hold very still. This is my favorite part.",
  two:"TWO incidental findings! Do you know how rare that is? I only have one box on the form.",
  title2:"Two incidental findings", wait:"Take your time. I'll look at it some more. ...It's SO good.",
  done:["Written down. That makes it official."], free:"You brought me ten of my films back. I'd do your whole family for that.",
  popup:(n,F)=>n+": "+F.name.toLowerCase()+". "+fxWords(F.fx)
};
const CHECK={
  kaitlyn:{film:{who:"KAITLYN, CHEST AND LEGS",rep:"Findings: the lungs go down further than I've got film for. The calves weren't requested. They were in the way. IMPRESSION: 1. Lungs. 2. Calves.",pic:'woman'},
    a:{name:"Flautist's lungs",fx:{songCost:0.1}},b:{name:"Remarkable calves",fx:{kick:0.06}}},
  ivy:{film:{who:"IVY, SEVENTEEN VIEWS",rep:"Findings: ribs. Then a gland. Then, much further along, another gland. She keeps going. IMPRESSION: There's more of her than there looks.",pic:'snake'},
    a:{name:"A second venom gland",fx:{venomTurns:1}},b:{name:"A very long spine",fx:{dodge:0.05}}},
  tiny:{film:{who:"TINY ONE, AP",rep:"Findings: the voice box is a third of the bird. The rest of him is hollow. IMPRESSION: I don't know how he does it. I've asked him. He told me, very loudly.",pic:'bird'},
    a:{name:"An enormous voice box",fx:{heal:0.08}},b:{name:"Hollow bones",fx:{firstOnce:1}}},
  tituba:{film:{who:"TITUBA, AP",rep:"Findings: whiskers like antennae. Feet always at the bottom, whichever way I turn the film. Also, a key. It's a DIFFERENT key. IMPRESSION: I didn't ask.",pic:'cat'},
    a:{name:"Whiskers like antennae",fx:{steal:8}},b:{name:"Always lands on her feet",fx:{firstHalf:1}}},
  tex:{film:{who:"TEX, ONE VIEW",rep:"Findings: the shell is denser than my apron. Behind it, very quietly, the oldest heart I've ever seen. One beat during the exposure. IMPRESSION: I sat with him a while.",pic:'turtle'},
    a:{name:"A very dense shell",fx:{def:6}},b:{name:"A very old heart",fx:{hp:20}}},
  dracula:{film:{who:"DRACULA, CHEST",rep:"Findings: he shows up! He wasn't sure he would. He asked to see it. He asked to keep it. IMPRESSION: 1. Very cold. 2. So happy.",pic:'chest'},
    a:{name:"A swordsman's wrist",fx:{crit:0.04}},b:{name:"Eyes made for the dark",fx:{night:0.06}}}
};
Object.assign(FXW,{firstHalf:()=>"The first blow in a fight does half"}); OWN_FX.push('firstHalf');
let CHECK_OFF=false;
const checkOf=id=>{ const q=!CHECK_OFF&&G&&G.story&&G.story.check&&G.story.check[id]; return q&&CHECK[id]?CHECK[id][q.p]:null; }, checkFx=(id,k)=>{ const F=checkOf(id); return F&&F.fx[k]||0; };
perkOf=(was=>function(id,k){ return was(id,k)+checkFx(id,k); })(perkOf);
equipBonus=(was=>function(id,k){ return was(id,k)+checkFx(id,k); })(equipBonus);
const seasonNo=()=>Math.floor((G.day-1)/DAYS_PER_SEASON), checkFree=()=>filmsIn()>=10&&!G.story.checkFree;
const checkWho=()=>['kaitlyn'].concat(Object.keys(G.allies)).filter(id=>CHECK[id]), checkCan=()=>G.area==='clinic'&&!withoutKait()&&Object.keys(G.allies).some(id=>CHECK[id]);
function checkAsk(who){ askFolk(who,{title:CHECKW.title,sub:CHECKW.sub(checkFree()),none:{run:()=>{}},answers:checkWho().map(id=>{ const F=checkOf(id); return {name:PARTY_INFO[id].name+(F?"  ("+F.name+")":""),say:[{run:()=>checkGo(who,id)}]}; })}); }
function checkGo(who,id){ const C=G.story.check||(G.story.check={}), S=t=>({say:'npc',who,text:t}), D=CHECK[id], n=PARTY_INFO[id].name, free=checkFree();
  if(C[id]&&C[id].s===seasonNo()){ playStory(CHECKW.again(n).map(S)); return; }
  if(!free&&G.coins<CHECK_COST){ playStory(CHECKW.poor.map(S)); return; }
  const pick=()=>askFolk(who,{title:CHECKW.title2,sub:D.a.name+", or "+D.b.name.charAt(0).toLowerCase()+D.b.name.slice(1)+"?",none:[S(CHECKW.wait),{run:pick}],answers:['a','b'].map(p=>({name:fxWords(D[p].fx).replace(/\.$/,''),say:[{run:()=>{ if(free) G.story.checkFree=G.day; else G.coins-=CHECK_COST; C[id]={p,s:seasonNo()}; checkMax(id); befriend('Doc',1); sfxAt('films_hung'); autoSave(); }},...CHECKW.done.map(S),{popup:CHECKW.popup(n,D[p])}]}))});
  playStory([...(free?[S(CHECKW.free)]:[]),S(CHECKW.hold),{film:D.film},{say:'npc',who,face:'doc-grin',text:CHECKW.two},{run:pick}]); }
/* their most HP and MP as it is now (as putting gear on does) */
function checkMax(id){ const M=member(id), hp=statOf(id,'hp'); M.hp=Math.max(1,Math.min(hp,M.hp+Math.max(0,hp-M.maxhp))); M.maxhp=hp; M.mp=Math.min(M.mp,statOf(id,'mp')); }
folkOptions=(was=>function(who){ const L=was(who); if(who.name==='Doc'&&checkCan()) L.push({id:'check',name:CHECKW.opt,mark:checkFree(),run:()=>checkAsk(who)}); return L; })(folkOptions);
/* on Status: a group of its own */
memberEffects=(was=>function(id){ const F=checkOf(id); if(!F) return was.apply(this,arguments); let L; CHECK_OFF=true; try{ L=was.apply(this,arguments); } finally{ CHECK_OFF=false; }
  const at=L.findIndex(e=>e.party), w=fxWords(F.fx).replace(/\.$/,''); L.splice(at<0?L.length:at,0,{t:"Doc: "+w,w,party:false,check:true}); return L; })(memberEffects);
statusGroups=(was=>function(id){ const Gs=was(id), F=checkOf(id); if(!F) return Gs; const t="Doc: "+fxWords(F.fx).replace(/\.$/,''); Gs.forEach(g=>{ g[1]=g[1].filter(x=>x!==t); }); const i=Gs.findIndex(g=>/whole party|everyone/i.test(g[0])); Gs.splice(i<0?Gs.length:i,0,["Doc's check-up: "+F.name.toLowerCase(),[t.slice(5)],'#a8d8f0']); return Gs.filter(g=>g[1].length||/whole party|everyone/i.test(g[0])); })(statusGroups);
/* ---------- trying this night's new things, on a phone too: ?alltest&new=night1 | mary | eureka | sick | checkup | memories (then New Game) ---------- */
function newTest(what){ if(!ALL_TEST&&!PARTY_TEST) return "Open the game with ?alltest first."; story=null; ask=null; B=null; G.scene='world';
  { const s=['spring','summer','fall','winter'].indexOf(what); if(s>=0){ G.day=s*10+3; G.clock=11*60; G.indoors=false; G.pests=[]; G.area='mountain'; goTo('forest'); return "The Deep Forest in "+what+". The Deeper Woods are up the right trail."; } }
  if(what==='scooter'||what==='scootertoad'){ const toad=what==='scootertoad'; G.day=toad?3:2; for(let i=0;i<40&&!(toad?scooterGig():scooterBusks());i++) G.day++; G.clock=toad?19*60+58:11*60+58; G.indoors=false; goTo(toad?'bar':'town'); return toad?"Scooter plays the Tipsy Toad at 8.":"Scooter plays by the fountain from noon."; }
  if(what==='brittany'){ G.hearts.Ruby=HEART_AT[3]; (G.story.hl||(G.story.hl={})).Ruby=3; G.story.met.Ruby=1; if(G.story.once) delete G.story.once.brittany; G.day=2; G.clock=12*60; G.indoors=false; goTo('boutique'); return "Talk to Ruby."; }
  if(what==='night1'){ (G.story.once=G.story.once||{}).pancat=1; if(G.lore&&G.lore.beat) delete G.lore.beat.kathmandu;        /* (she's heard Panama on the cat of the dunes: her lines about him show) */ ['ivy','tiny','titu','tex','ivyDay'].forEach(k=>delete G.story[k]); G.allies={}; G.party=['kaitlyn']; G.slots=[null,null,'kaitlyn',null,null]; partySlots();        /* (nobody else has come yet then: Tex smiled by the fire all through it) */
    G.story.dizzy=1; delete G.story.dizFell; delete G.story.dizLv; G.day=3; const r=dizzyTest('night'); return typeof r==='string'?r:"The first night."; }          /* (Dizzy's fall, and the morning after: 50-dizzy.js) */
  if(what==='mary') return eurekaTest(); if(what==='eureka') return eurekaTest('one');
  if(what==='sick'){ G.clock=10*60; G.pests=[]; G.indoors=false; G.area='garden'; const q=GARDEN.heartwood; place(q.x+40,q.y+46,7); return sickTest(); }
  if(what==='checkup'){ G.clock=11*60; G.indoors=false; G.area='clinic'; const D=folkHere('clinic').find(p=>p.name==='Doc'); place(D?D.x:300,D?D.y+34:420,0); return "Talk to Doc: Check-up."; }
  if(what==='memories'){ Object.assign(G.story,{opened:true,mourned:1,dizzy:1,dizFell:2,ended:3}); wellS().doll=1; Object.assign(catS(),{lost:1,given:1}); return "Lore, then Memories."; } }
{ const q=/[?&]new=(\w+)/.exec(location.search); if(q){ const iv=setInterval(()=>{ try{ if(typeof G!=='undefined'&&G&&G.scene==='world'&&!B&&!story&&assetsReady>=5&&areaReady()&&!openingOn()){ clearInterval(iv); const s=newTest(q[1]); if(typeof s==='string') setTimeout(()=>{ say(s); G.msgT=9000; },1200); } }catch(e){} },500); } }
