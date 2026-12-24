/* ================================================================
   THE FRIENDS' SPECIAL MOVES (Dec 21, 2026; the user: "some other party members might also benefit from additional special move
   animations"). Poses of their own for some skills, made in AutoSprite from their battle pictures and built by
   tools/build_specials.py (PARTY_SPECIAL, js/data/specials.js, assets/sprites/specials.webp). A skill plays one through its pose, as
   Dizzy's Rest does (drawMemberAt, 12-battle.js); until the sheet has loaded it's their usual spell.
   To give another skill one: a line in SPECIAL_POSE. To add a pose: its sheet in the friend's special/ folder, then the build.
   ================================================================ */
let IMG_SPECIAL=null; const specialSheet=()=>{ if(!IMG_SPECIAL) IMG_SPECIAL=fetchImg('assets/sprites/specials.webp'); return IMG_SPECIAL; };
OWN_SHEET[6]=specialSheet;
for(const id in PARTY_SPECIAL) if(PARTY_ART[id]) Object.assign(PARTY_ART[id],PARTY_SPECIAL[id]);
const SPECIAL_POSE={
  ivy:{constrict:'lash',coillash:'lash',deathroll:'lash',ouroboros:'ouro'},
  tiny:{chirp:'sing',clear:'sing',chorus:'sing',trill:'sing',nest:'sing',wake:'sing',lark:'sing',mock:'sing',hallelujah:'sing'},
  tituba:{burglar:'whirl',catastrophe:'whirl',zoomies:'zoom'},
  tex:{slam:'stomp',cooker:'stomp',shock:'spin'},
  dracula:{bats:'bats',hellfire:'spell',entrance:'spell',sunair:'spell',soulsteal:'spell',inferno:'spell'}};
for(const id in SPECIAL_POSE) (ALLY_SKILLS[id]||[]).forEach(s=>{ const p=SPECIAL_POSE[id][s.id]; if(p&&!s.pose&&PARTY_ART[id]&&PARTY_ART[id][p]) s.pose=p; });
{ const pre=prebakeBattle; prebakeBattle=function(){ specialSheet(); return pre.apply(this,arguments); }; }
