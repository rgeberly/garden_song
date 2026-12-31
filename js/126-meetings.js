/* ================================================================
   HOW SHE MET THEM (Dec 28, 2026): Ivy, Tiny One, Tituba and Tex, told over paintings in the opening's style (the user's ask;
   111-way-to-sweetbay.js is the opening's). The words and steps are where they always were: ivyMeets, ivyLetGo, ivyJoins
   (16-story.js), tinyEggFound, tinyBuildsNest, tinyHatches, tinyJoins (19-tiny.js), tituMeets, tituFed, texMeets (20-friends.js).
   In a story, {art:'<name>'} puts a painting up (assets/scenes/meet_<name>.jpg, python tools/build_meet.py), melting from the one
   before it, or cut to in the dark after a fade; {art:null} goes back to the map. meetIn(name, ms) is the way in: the dark, the painting
   loaded, then light, and ms to look at it; meetOut(steps) the way out, with what's changed meanwhile done in the dark.
   MEET_AT: how each is shown. On a tall screen (t) as WAY_AT is: [x, y, how close, then what it drifts to, over how many ms]; x, y:
   what of the painting is in the middle of the view. A wide screen (w) shows all its width and about half its height, and the talk box
   covers the bottom third of that, so the view eases up or down to whoever's speaking: [y it opens at, y for Kaitlyn, y for the friend].
   They're asked for as she comes near whoever it is (meetSoon), and let go after.
   ================================================================ */
const MEET_AT={
  ivy_hurt:   {w:[0.72,0.33,0.72],     t:[0.52,0.5,1, 0.46,0.5,1, 9000]},
  ivy_table:  {w:[0.6,0.56,0.6],t:[0.55,0.5,1.03, 0.52,0.5,1, 16000]},
  ivy_hiss:   {w:[0.7,0.3,0.7], t:[0.56,0.5,1.02, 0.44,0.5,1, 7000]},
  ivy_better: {w:[0.62,0.47,0.64],t:[0.52,0.5,1, 0.5,0.5,1.04, 14000]},
  ivy_free:   {w:[0.72,0.33,0.72],    t:[0.36,0.5,1, 0.5,0.5,1, 7000]},
  ivy_back:   {w:[0.72,0.36,0.7], t:[0.4,0.5,1.02, 0.52,0.5,1, 7000]},
  ivy_steps:  {w:[0.34,0.44,0.46],t:[0.5,0.5,1, 0.66,0.5,1, 15000]},
  tiny_egg:   {w:[0.5,0.38,0.5],  t:[0.5,0.5,1.05, 0.5,0.5,1, 12000]},
  tiny_nest:  {w:[0.72,0.42,0.72],    t:[0.66,0.5,1.05, 0.52,0.5,1, 7000]},
  tiny_hello: {w:[0.6,0.54,0.58],  t:[0.5,0.5,1.05, 0.5,0.5,1, 12000]},
  tiny_grown: {w:[0.5,0.4,0.46], t:[0.64,0.5,1, 0.5,0.5,1, 7000]},
  tiny_talks: {w:[0.44,0.4,0.42], t:[0.54,0.5,1, 0.52,0.5,1.03, 14000]},
  titu_hello: {w:[0.54,0.46,0.5],  t:[0.36,0.5,1, 0.5,0.5,1, 9000]},
  titu_hmph:  {w:[0.42,0.38,0.38], t:[0.34,0.5,1, 0.46,0.5,1, 9000]},
  titu_fish:  {w:[0.32,0.36,0.42], t:[0.46,0.5,1, 0.52,0.5,1, 9000]},
  titu_walk:  {w:[0.72,0.33,0.74],    t:[0.5,0.5,1.04, 0.5,0.5,1, 12000]},
  titu_cat:   {w:[0.52,0.42,0.5],t:[0.4,0.5,1, 0.5,0.5,1, 8000]},
  tex_ice:    {w:[0.74,0.33,0.76],   t:[0.5,0.5,1.04, 0.5,0.5,1, 9000]},
  tex_hup:    {w:[0.46,0.42,0.42], t:[0.38,0.5,1, 0.62,0.5,1, 5000]},
  tex_cold:   {w:[0.46,0.42,0.44],  t:[0.5,0.5,1.04, 0.5,0.5,1, 14000]},
  tex_fire:   {w:[0.5,0.42,0.46],t:[0.6,0.5,1, 0.46,0.5,1, 9000]},
  tex_obliged:{w:[0.46,0.42,0.42],t:[0.48,0.5,1, 0.52,0.5,1, 9000]}};
/* MEET_WIDE: paintings with a wide one of their own (<name>_wide), shown whole on a wide screen */
const MEET_WIDE={st_drac:1}, meetWide=k=>MEET_WIDE[k]&&storyArea()<=SCR_W, meetFile=k=>'meet_'+meetKey(k)+(meetWide(k)?'_wide':'');
const meetPic=k=>sceneImg(meetFile(k));         /* (meetKey: the season's own, 128-story-scenes.js) */
const meetIn=(k,look=700)=>[{fade:'out',ms:500},{art:k},{until:()=>!!meetPic(k)&&storyArtIn()||story.t>12000,pics:1},{fade:'in',ms:1500},{wait:look}];
const meetOut=(...run)=>[{fade:'out',ms:800},{art:null},...run,{until:()=>areaReady()||story.t>12000},{fade:'in',ms:700}].map(s=>Object.assign(s,{out:1}));      /* (out: left out of a memory, which stays on its last painting) */
/* every painting this story has yet to show, asked for as it begins; true once they're all in */
function storyArtIn(){ return !story||story.steps.filter(s=>s&&s.art).map(s=>!!meetPic(s.art)).every(Boolean); }
playStory=(was=>function(steps){ was(steps); if(story&&story.steps.some(s=>s&&s.art)) storyArtIn(); })(playStory);
/* a painting goes up (16-story.js's nextStep): over the last one, unless it's dark */
function storyArt(k){ story.was=story.art&&k&&story.fade<1?story.art:null; story.art=k?{k,t:0}:null; if(k) meetPic(k); }
const MEET_EASE=520;                                   /* (wide: how long the view takes to settle on who's speaking, about a third of it, ms) */
function meetLook(P,dt){ const A=MEET_AT[P.k].w, s=story.steps[story.i]; if(P.y===undefined){ P.y=P.to=A[0]; P.v=0; } if(s&&s.say) P.to=A[s.say==='kaitlyn'?1:2]; const h=Math.min(dt,50), o=2/MEET_EASE, d=P.y-P.to, a=(P.v+o*d)*h, x=1/(1+o*h+0.48*(o*h)**2); P.v=(P.v-o*a)*x; P.y=P.to+(d+a)*x; }
updateStory=(was=>function(dt){ if(story&&story.art&&!story.quit){ meetLook(story.art,dt); story.art.t+=dt; if(story.was){ story.was.t+=dt; if(story.art.t>WAY_MELT) story.was=null; } } was(dt); })(updateStory);
drawStory=(was=>function(){ const S=story; if(!S||!S.art) return was(); const H=storyArea(), dark=a=>{ m.save(); m.setTransform(1,0,0,1,0,0); m.globalAlpha=a; m.fillStyle='#0d1410'; m.fillRect(0,0,SCR_W*SC,SCREEN_H*SC); m.restore(); };
  dark(1); const one=(P,al)=>{ const A=MEET_AT[P.k], y=P.y===undefined?A.w[0]:P.y; drawStill(meetPic(P.k),{t:A.t,w:[0.5,y,1.05,0.5,y,1,14000]},P.t,al); };
  if(S.was) one(S.was,1); one(S.art,S.was?clamp(S.art.t/WAY_MELT,0,1):1);
  colOn(); const s=S.steps[S.i]; if(s&&s.say) drawTalk(s,H); if(s&&s.popup) drawPopup(s.popup,s.who,popPicOk(s.item)?s.item:null);
  if(S.fade>0) dark(S.fade);
  if(s&&s.until&&S.t>1500) TDots("Loading",1+Math.floor(G.t/400)%3,LW/2,H/2,WIDE?wpx(13):22,'#cfe0c4');
  if(S.quit) drawMemoryQuit(); })(drawStory);
/* whose scene is near, so its paintings are there when it starts; and once it's over they're let go */
function meetSoon(){ if(openingOn()||withoutKait()) return [];
  const i=ivyStage(), ti=tinyStage(), h=G.indoors, g=G.area==='garden';
  if(g&&!h&&i==='hurt') return ['ivy_hurt','ivy_table','ivy_hiss'];
  if(g&&h&&i==='recover'&&recoverDay()>2) return ['ivy_better','ivy_free'];
  if(g&&!h&&i==='released') return ['ivy_back','ivy_steps'];
  if(G.area==='mountain'&&ti==='lost') return ['tiny_egg'];
  if(g&&h&&ti==='egg'&&have('twig')>=TINY_NEED&&have('pinestraw')>=TINY_NEED) return ['tiny_nest'];
  if(g&&h&&ti==='hatching') return ['tiny_hello'];
  if(g&&h&&ti==='grown') return ['tiny_grown','tiny_talks'];
  if(G.area==='town'&&tituStage()==='stray') return ['titu_hello','titu_hmph'];
  if(G.area==='town'&&G.story.titu==='aloof'&&have('catfish')) return ['titu_fish','titu_walk','titu_cat'];
  if(g&&!h&&texStage()==='stuck') return ['tex_ice','tex_hup','tex_cold','tex_fire','tex_obliged'];
  return []; }
let meetT=0;
frame=(was=>function(now){ was(now); if(G.scene==='world'&&!story&&now>meetT){ meetT=now+2000; const L=meetSoon().map(meetKey); L.forEach(k=>sceneImg(meetFile(k))); for(const k in SCENE_IMG) if(/^meet_/.test(k)&&!L.includes(k.slice(5).replace('_wide',''))) delete SCENE_IMG[k]; } })(frame);
