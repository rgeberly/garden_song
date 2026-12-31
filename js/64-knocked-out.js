/* ---------- knocked out (Dec 21) ----------
   Whoever's down in a fight lies where they fell in a picture of their own till someone wakes them (tools/build_ko.py: KO_ART in
   js/data/ko.js, assets/sprites/ko.webp for the friends, ko_kaitlyn.png for her, recoloured in her outfit as her other pictures are:
   the set 'ko'; in her bikini ko_kaitlyn_bikini.png, the set 'kobikini', made as she changes in: SUIT_SETS). For anyone without one
   (Dracula) it's the stance as before, faint. */
let KO_IMG=null, KO_KAIT=null, KO_BIKINI=null;
function koSheet(){ if(!KO_IMG) KO_IMG=fetchImg('assets/sprites/ko.webp'); return KO_IMG; }
function koKait(){ if(!KO_KAIT) KO_KAIT=fetchImg('assets/sprites/ko_kaitlyn.png'); return KO_KAIT; }
function koBikini(){ if(!KO_BIKINI) KO_BIKINI=fetchImg('assets/sprites/ko_kaitlyn_bikini.png'); return KO_BIKINI; }
const koOk=i=>!!i&&i.complete&&i.naturalWidth>0;
OWN_SHEET[3]=()=>koSheet(); OWN_SHEET[4]=()=>styledImg('ko',koKait()); OWN_SHEET[5]=()=>styledImg('kobikini',koBikini());
/* which picture is theirs now, or null (the bikini's only once it's in her colours: its lime never shows) */
function koOf(id){
  if(id==='kaitlyn'&&typeof nbBatl==='function'&&nbBatl()) return nbKo();      /* (in her Nightbloom outfit: 73-nightbloom.js) */
  const suit=id==='kaitlyn'&&batlBikini(), k=suit?'bikini':id; if(typeof KO_ART==='undefined'||!KO_ART[k]) return null;
  return (suit?styleMade('kobikini')&&koOk(koBikini()):koOk(id==='kaitlyn'?koKait():koSheet()))?KO_ART[k]:null;
}
/* draws them lying there; false if there's no picture (yet) */
function koDraw(c,id,x,y){
  const A=koOf(id), on=!!A&&partyFrame(c,A.r,A.ax,A.ay,x,y);
  if(on&&id==='dizzy'&&dizzyCollar()){ const im=DIZ_COLLAR.ko||(DIZ_COLLAR.ko=fetchImg('assets/sprites/ko_dizzy_collar.png')); if(imgOk(im)){ const k=2/SC; c.save(); c.translate(x,y); c.scale(k,k); c.drawImage(im,-A.ax,-A.ay); c.restore(); } }      /* (her red collar: 50-dizzy.js) */
  return on;
}
/* their shadow: lying flat, just their shape a little below and to the right of them */
const koLying=id=>!!B&&(!standing(id)||id==='kaitlyn'&&B.over==='lose')&&!!koOf(id);
function koShadow(draw,x,y){ const S=silhouette(draw,'#14200c',null,true); b.save(); b.globalAlpha=0.3; b.drawImage(S,x-SHAPE_FX+3,y-SHAPE_FY+3,SHAPE_W,SHAPE_H); b.restore(); }
