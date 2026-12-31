/* ================================================================
   LETTERS FROM THE SHOPS (Dec 31, 2026, the user's): a shop's keeper writes when there's something new to buy, and Sister Colette when there's
   something new she can make
   Every morning (MAIL_CHECKS, 71-mail.js) what each shop has is looked over (SL_STOCK: names, by shop) against what it's ever had (G.mail.st, a
   short number for each name). Whatever's new is written about, but never more than one letter in SL_GAP days, and one letter for all of them
   when several have something: so the box doesn't fill up. What she's already seen in the shop herself (opening it) isn't news, nor is a shop whose
   keeper she hasn't met. The first morning only takes stock. Only the last SL_KEEP of these letters are kept once read.
   A stock grows as the Heartwood does, as friends join (gear for them), as the garden levels up (seeds), and as she comes across what a craft
   takes. Every word is in SLW, the user's to edit: one(names) is a letter of a keeper's own, in(names) their line in a shared one.
   In the console: shopLetterTest() puts a shared one in the box, shopLetterTest('lil') one of hers.
   ================================================================ */
const SLW={
  title:"The Sweetbay shops: new in", from:"The Sweetbay shops",
  hello:["Kaitlyn,","A few of us have something new in. Lil says one stamp is plenty, so this is from everybody."],
  bye:"Come and see us! Yours, Sweetbay (Lil wrote it down)",
  more:n=>n===1?"one more thing":n+" more things",
  who:{
    lil:{from:"Lil",title:"Lil: new on the shelf",in:w=>"RAISIN BRANDS: "+w+". Priced and labeled.",one:w=>["Kaitlyn!","I cleared a shelf. Then I dusted it, then I labeled it, and THEN I put things on it: "+w+".","It won't stay that tidy, so come soon.","Lil","P.S. Bella has sniffed all of it. All of it passed."]},
    ginger:{from:"Ginger",title:"Ginger: something new in",in:w=>"GINGER'S MUSIC SHOP: "+w+".",one:w=>["Dear Kaitlyn,","Something has come in that I thought you might like to see: "+w+".","I've put it in the window, but not where the sun gets to it.","There's no hurry at all. I only wanted you to know.","Ginger"]},
    capn:{from:"Cap'n",title:"Cap'n: fresh in",in:w=>"THE CHUMGRINDER: "+w+". Fresh in, matey!",one:w=>["Ahoy, Kaitlyn!","Fresh in at the Chumgrinder: "+w+".","I'd have walked it over, but it's a long way on bare feet, and there's a wasp by your gate that knows me.","Cap'n"]},
    ruby:{from:"Ruby",title:"Miss Ruby: it's in the window",in:w=>"MISS RUBY'S: "+w+". Darling. DARLING.",one:w=>["Darling!","There is something new in my window, and it has been asking about you: "+w+".","Come and try it on before somebody with less nerve does.","Kisses, Miss Ruby"]},
    gerald:{from:"Gerald",title:"Gerald: new at the stand",in:w=>"GERALD'S STAND: "+w+".",one:w=>["Kaitlyn,","Got something new at the stand: "+w+".","Plant it, sing to it, and don't fuss over it. That's all I know about anything.","Gerald"]},
    colette:{from:"Sister Colette",title:"Sister Colette: I can make something new",in:w=>"SISTER COLETTE can make something new: "+w+".",one:w=>["Kaitlyn,","I know how to make something I didn't know how to make before: "+w+".","Bring me what it takes, and I'll do it while you wait. I'm at my table until the light goes.","Sister Colette"]},
    chason:{from:"Chason",title:"Chason: new on the menu",in:w=>"BIG BRO'S BISTRO: "+w+".",one:w=>["Sis!","NEW ON THE MENU: "+w+".","I've had three already. For quality.","Your big bro, Chason"]},
    phil:{from:"Phil",title:"Phil: on the board",in:w=>"THE TIPSY TOAD: "+w+".",one:w=>["Kaitlyn,","New on the board: "+w+".","From six.","Phil"]}}};
const SL_GAP=3, SL_KEEP=2, SL_NAMES=4;
const slTab=(k,...T)=>T.flatMap(i=>TOWN_SHOPS[k].tabs[i].items()).map(r=>r.name);
const SL_STOCK={
  lil:{who:'Lil',shop:'junk',get:()=>slTab('junk',0)}, ginger:{who:'Ginger',shop:'music',get:()=>slTab('music',0,1)},
  capn:{who:"Cap'n",shop:'fishing',get:()=>{ const R=RODS.map(r=>r.name); return slTab('fishing',0).filter(n=>!R.includes(n)); }},      /* (the next rod shows as soon as she's bought the last) */
  ruby:{who:'Ruby',shop:'ruby',get:()=>slTab('ruby',0)}, chason:{who:'Chason',shop:'cafe',get:()=>slTab('cafe',0)}, phil:{who:'Phil',shop:'bar',get:()=>slTab('bar',0)},
  gerald:{who:'Gerald',shop:'market',get:()=>UNLOCK_ORDER.concat('artichoke').filter(s=>G.unlocked.includes(s)).map(seedName).concat(YARD.filter(g=>!(g.gear?G.gear:G.yard)[g.id]).map(g=>g.name))},
  colette:{who:'Sister Colette',shop:'craft',get:()=>craftList().map(C=>{ const g=craftGear(C); return g&&!G.gear[g]?EQUIP[g].name:GOODS[C.make].name; })}};
const slHash=s=>{ let h=5381; for(let i=0;i<s.length;i++) h=(h*33^s.charCodeAt(i))>>>0; return h.toString(36); };
/* what's there that never was before (and with keep, it's known from now on) */
function slNew(k,keep){ const M=mailState(), S=M.st||(M.st={}), first=!S[k], had=S[k]||(S[k]=[]), out=[]; let L=[]; try{ L=SL_STOCK[k].get(); }catch(e){ return []; }
  L.forEach(n=>{ const h=slHash(n); if(!had.includes(h)){ if(!first) out.push(n); if(keep||first) had.push(h); } }); return out; }
const slWords=L=>listAnd(L.length>SL_NAMES+1?L.slice(0,SL_NAMES).concat(SLW.more(L.length-SL_NAMES)):L);
/* the letter from its own notes (d: the names, by shop), so it reads the same whenever it's opened */
function slLetter(id,d){ const K=Object.keys(d).filter(k=>SLW.who[k]&&Array.isArray(d[k])); if(!K.length) return; const W=K.length===1&&SLW.who[K[0]];
  MAIL[id]=W?{from:W.from,title:W.title,text:W.one(slWords(d[K[0]]))}:{from:SLW.from,title:SLW.title,text:SLW.hello.concat(K.map(k=>SLW.who[k].in(slWords(d[k]))),SLW.bye)}; }
function slSend(d){ const M=mailState(), id='shops'+G.day; slLetter(id,d); if(!MAIL[id]||!mailSend(id)) return false; M.L[M.L.length-1].d=d; const old=M.L.filter(l=>l.d&&l.read); M.L=M.L.filter(l=>!old.slice(0,Math.max(0,old.length-SL_KEEP)).includes(l)); return true; }
MAIL_CHECKS.push(()=>{ if(NO_SAVE&&!/[?&]mail\b/.test(location.search)) return; const M=mailState(), d={}; for(const k in SL_STOCK){ const met=knownFolk(SL_STOCK[k].who), L=slNew(k,!met); if(met&&L.length) d[k]=L; }
  if(!Object.keys(d).length||M.L.some(l=>l.d&&G.day-l.day<SL_GAP)) return; if(slSend(d)) for(const k in d) slNew(k,true); });
/* (she's in the shop: she can see for herself) */
const slSeen=shop=>{ for(const k in SL_STOCK) if(SL_STOCK[k].shop===shop&&!NO_SAVE) slNew(k,true); };
openTownShop=(was=>function(kind){ const r=was.apply(this,arguments); slSeen(kind); return r; })(openTownShop);
openShop=(was=>function(){ const r=was.apply(this,arguments); slSeen('market'); return r; })(openShop);
applySave=(was=>function(){ const r=was.apply(this,arguments); mailState().L.forEach(l=>{ if(l.d) slLetter(l.id,l.d); }); return r; })(applySave);
window.shopLetterTest=k=>{ const d={}; (k?[k]:['lil','ginger','colette']).forEach(q=>{ if(SL_STOCK[q]) d[q]=SL_STOCK[q].get().slice(0,k?3:2); }); const M=mailState(); M.L=M.L.filter(l=>l.id!=='shops'+G.day); return slSend(d); };
