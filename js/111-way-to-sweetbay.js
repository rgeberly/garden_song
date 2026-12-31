/* ================================================================
   THE WAY TO SWEETBAY (Dec 27, 2026): the train and the mail boat a new game begins with, before she comes up the dock at Bayside
   Park (opPark, 48-opening.js: openingStart asks wayFirst). The plan: drafts/opening-train-scene-draft.md. It was a film for a day;
   the user preferred it as paintings that hold still, with the game's own talk over them.
   What's said is WAYW below, the user's own words: edit it freely. Each is [who, words, face]: 'L' the letter, 'K' Kaitlyn (her face
   by name), 'C' the conductor, 'M' the mailman.
   The paintings are assets/scenes/way_<name>.jpg (python tools/build_way.py), the men's faces python tools/build_way_faces.py.
   WAY_AT: how each is shown, on a wide screen (w) and a tall one (t): [x, y, how close, then the same it drifts to, over how many ms];
   x and y are what of the painting is in the middle of the view (0 to 1), and 1 is as much of it as fills the view.
   The way it's told is waySteps. Back asks whether to skip it (story.skip, 16-story.js). It plays once a game (G.story.way), and from
   Lore > Memories. To look at it: ?opening, or wayPlay() in the console.
   ================================================================ */
const WAYW={
  camellias:[['L',"“My dear Kaitlyn, the camellias came in all at once this winter, like they had somewhere to be. Lots of frogs and lizards around lately, too...I know you appreciate them even more than I do.”"]],
  mailman:[['L',"“...and Dizzy's grown sweet on the mailman. She waits by the box for him every day, rain or shine, for a biscuit and a pet. Girl's got good taste.”"],
    ['K',"Dizzy and Grandma! On the prowl at your age!",'big-smile']],
  christmas:[['L',"“Now, you said you might come home for Christmas. Don't you hurry on my account, sweetheart. You just finish up with your studies. The garden will keep.”"]],
  degrees:[['K',"Hmm, seems like this letter arrived a little late. But I finished up this fall semester, Grandma.",'warm-smile'],
    ['K',"Both of my degrees! Just wait till you see.",'big-smile'],
    ['K',"And wait until you hear me play your song.",'warm-smile']],
  flute:[['C',"...Oh, an accomplished air-flutist I see!"]],
  conductor:[['K',"Whoops! I was just practicing a song, sir. You could tell?",'bashful'],
    ['C',"Well, I am a conductor after all! We're at the end of the line, miss. Where are you headed?"],
    ['K',"Sweetbay. I'm going to see my grandma.",'warm-smile'],
    ['C',"Sweetbay... There's no station there. Never has been. You'll need to take the mail boat out to the old bayside dock."],
    ['C',"Staying long?"],
    ['K',"Pretty long, maybe the whole spring.",'grin']],
  boat:[['M',"Ah, so you're the one who writes to Sunshine! I've been carrying your letters back and forth for years."]],
  carried:[['K',"And now you're carrying me there! Thanks again. Grandma told me Dizzy likes you.",'big-smile']],
  packet:[['M',"She meets me at the gate, most times. Here. That's for Dizzy. Tell her it's from me."]],
  manners:[['M',"But make sure she shows you her good girl manners! We can't have her puttin' on airs."]],
  dock:[['M',"Well, here we are, the Bayside dock. Give Sunshine my best!"]]};
const WAY_WHO={L:{name:"Grandma's letter"},C:{name:"The conductor"},M:{name:"The mailman"}}, WAY_FACE={L:'sunshine',C:'conductor',M:'mailman'};
['conductor','mailman'].forEach(k=>{ ASSET_PORTRAITS[k]='assets/sprites/portrait_'+k+'.webp'; });
Object.assign(TALK_VOICE,{"grandma's letter":[700,'sine'],"the conductor":[215,'square'],"the mailman":[270,'triangle']});
const WAY_AT={
  coast:   {w:[0.5,0.42,1.12, 0.5,0.4,1, 15000],      t:[0.24,0.5,1, 0.46,0.5,1, 15000]},
  window:  {w:[0.5,0.33,1, 0.5,0.31,1.1, 26000],      t:[0.47,0.5,1, 0.52,0.5,1.03, 26000]},
  lap:     {w:[0.5,0.42,1, 0.52,0.46,1.12, 20000],    t:[0.36,0.5,1, 0.53,0.5,1.04, 14000]},
  degrees: {w:[0.62,0.42,1.35, 0.58,0.34,1.25, 14000],t:[0.57,0.5,1.12, 0.53,0.5,1.04, 14000]},
  flute:   {w:[0.5,0.34,1, 0.52,0.3,1.03, 12000],     t:[0.38,0.5,1, 0.6,0.5,1, 7000]},
  conductor:{w:[0.5,0.3,1, 0.52,0.29,1.07, 30000],    t:[0.62,0.5,1, 0.65,0.5,1.03, 30000]},
  boat:    {w:[0.46,0.4,1, 0.46,0.64,1, 7000],        t:[0.4,0.5,1, 0.46,0.5,1.06, 9000]},
  mailman: {w:[0.5,0.3,1, 0.5,0.31,1.07, 24000],      t:[0.5,0.5,1, 0.5,0.5,1.04, 24000]},
  packet:  {w:[0.48,0.7,1.05, 0.5,0.36,1, 3200],      t:[0.46,0.5,1.03, 0.5,0.5,1, 9000]},
  dock:    {w:[0.44,0.5,1.08, 0.48,0.45,1, 14000],    t:[0.36,0.5,1, 0.5,0.5,1, 12000]}};
const WAY_PIC=k=>k==='degrees'?'way_window':'way_'+k, WAY_MELT=1100, WAY_KINDS=['coast','window','lap','flute','conductor','boat','mailman','packet','dock'];
let WAY=null;                                          /* while it's on: {story, a: {k, t}, b: the one before, fading out under it, snd: {key: {src, g}}} */
const wayLoad=()=>{ const F=['sunshine','conductor','mailman'].concat(['big-smile','warm-smile','bashful','grin'].map(f=>'kaitlyn-'+f)); return WAY_KINDS.map(k=>!!sceneImg('way_'+k)).concat(F.map(f=>!!portraitImg(f))).every(Boolean); };
/* its sounds: the train far off and from inside, a whistle, the boat's motor. Fetched the first time it's played */
const WAY_BUF={};
function waySound(k){ if(WAY_BUF[k]!==undefined||typeof AC==='undefined'||!AC) return; WAY_BUF[k]=null; fetch('assets/audio/sfx/way_'+k+'.m4a').then(r=>r.arrayBuffer()).then(a=>AC.decodeAudioData(a)).then(d=>{ WAY_BUF[k]=d; }).catch(()=>{ delete WAY_BUF[k]; }); }
function wayPlaySound(k,vol,ms){ if(!WAY||!AC||!WAY_BUF[k]) return; const s=AC.createBufferSource(), g=AC.createGain(), t=AC.currentTime, D=WAY_BUF[k]; s.buffer=D; if(k!=='whistle'){ s.loop=true; s.loopStart=0.5; s.loopEnd=D.duration-0.5; } g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(vol,t+(ms||900)/1000); s.connect(g); g.connect(catOut('weather')); s.start(t); WAY.snd[k]={s,g}; }
function wayHush(k,ms){ if(!WAY) return; for(const q in WAY.snd) if(!k||q===k){ const {s,g}=WAY.snd[q], t=AC.currentTime, d=(ms||900)/1000; try{ g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value,t); g.gain.linearRampToValueAtTime(0.0001,t+d); s.stop(t+d+0.05); }catch(e){} delete WAY.snd[q]; } }
/* (no clock or messages here, so a wide screen's talk box can be wider, and what's read isn't broken up) */
placeMenus=(was=>function(){ was.apply(this,arguments); if(WAY&&WIDE){ const w=Math.min(620,SCR_W-60); Object.assign(TALK_BOX,{x:(LW-w)/2,w}); } })(placeMenus);
const wayTo=(k,more)=>({run:()=>{ WAY.b=WAY.a; WAY.a={k,t:0}; if(more) more(); }}), waySay=n=>WAYW[n].map(([w,text,f])=>w==='K'?{say:'kaitlyn',face:'kaitlyn-'+f,text}:{say:'npc',who:WAY_WHO[w],face:WAY_FACE[w],text});
const waySteps=()=>[{fade:'out',ms:1},{until:()=>wayLoad()||story.t>15000},wayTo('coast',()=>{ wayPlaySound('far',0.5,1600); WAY.mus='calm_once';      /* (the old first garden song, once through, on until the cat's got away in the village: opMusic; the user, Dec 27) */
    }),{fade:'in',ms:2200},{wait:1300},{run:()=>wayPlaySound('whistle',0.3,60)},{wait:4600},
  wayTo('window',()=>{ wayHush('far',1500); wayPlaySound('inside',0.34,1500); }),{wait:1900},...waySay('camellias'),...waySay('mailman'),
  wayTo('lap'),{wait:2600},...waySay('christmas'),wayTo('degrees'),{wait:1500},...waySay('degrees'),{wait:500},
  wayTo('flute',()=>wayHush('inside',2200)),{wait:3400},...waySay('flute'),wayTo('conductor'),{wait:1100},...waySay('conductor'),{wait:300},{run:()=>wayPlaySound('whistle',0.2,60)},{wait:900},
  wayTo('boat',()=>wayPlaySound('boat',0.4,1400)),{wait:2600},...waySay('boat'),{wait:500},wayTo('mailman'),{wait:1500},...waySay('carried'),{wait:600},...waySay('packet'),wayTo('packet'),{wait:3000},...waySay('manners'),{wait:400},
  wayTo('dock',()=>wayHush('boat',2600)),{wait:2400},...waySay('dock'),{wait:1500},{fade:'out',ms:1400}];
/* plays it, then goes on with what's next, still in the dark */
function wayPlay(then,mem){ const go=()=>{ if(typeof stopSfx==='function') stopSfx(); padVec={x:0,y:0}; padId=null; btnHeld=btnBHeld=false; ['far','inside','whistle','boat'].forEach(waySound); const next=()=>{ wayOver(); if(then) then(); else{ story=null; G.scene='world'; FT={t:0,phase:'in',target:'world',ready:()=>true}; } };
    restartTrack('calm_once'); WAY={snd:{},mus:'calm_once',a:null,b:null}; placeMenus(); playStory(waySteps().concat([{run:next}])); WAY.story=story; story.fade=1; if(mem) story.memory=mem; else story.skip=next; };
  if(FT||story&&story.fade>=1) go(); else fadeThrough(go); }
function wayOver(){ if(!WAY) return; wayHush(null,700); WAY=null; placeMenus(); if(!openingOn()&&G.scene!=='title') setMusic(areaMusic()); }
/* this first, if this game hasn't had it */
function wayFirst(then){ if(G.story.way){ then(); return; } wayPlay(()=>{ G.story.way=1; then(); }); }
opTick=(was=>function(dt){ was(dt); if(!WAY) return; if(story!==WAY.story){ wayOver(); return; } if(WAY.a) WAY.a.t+=dt; if(WAY.b){ WAY.b.t+=dt; if(WAY.a.t>WAY_MELT) WAY.b=null; } if(musicOn) setMusic(WAY.mus); })(opTick);
areaMusic=(was=>function(){ return WAY&&story===WAY.story?WAY.mus:was(); })(areaMusic);
/* one painting, as WAY_AT says, its middle at x,y of it: never past its own edges */
const drawWayPic=(P,al)=>drawStill(sceneImg(WAY_PIC(P.k)),WAY_AT[P.k],P.t,al);
function drawStill(im,at,t,al){ if(!im) return; const H=storyArea(), W=SCR_W, tall=H>W, A=at[tall?'t':'w'], q=clamp(t/A[6],0,1), e=q*q*(3-2*q), v=i=>A[i]+(A[i+3]-A[i])*e, wide=im.naturalWidth/im.naturalHeight, S=Math.max(W/wide,H)*v(2), SW=S*wide, x=clamp(W/2-SW*v(0),W-SW,0), y=clamp(H/2-S*v(1),H-S,0);      /* (S: how high it's drawn; a painting may be wider than it's high) */
  m.save(); m.scale(SC,SC); m.beginPath(); m.rect(0,0,W,H); m.clip(); m.globalAlpha=al; m.imageSmoothingEnabled=true; m.imageSmoothingQuality='high'; m.drawImage(im,x,y,SW,S); m.restore(); }
drawStory=(was=>function(){ if(!WAY||story!==WAY.story) return was(); const H=storyArea(); m.save(); m.setTransform(1,0,0,1,0,0); m.fillStyle='#0d1410'; m.fillRect(0,0,SCR_W*SC,SCREEN_H*SC); m.restore();
  if(WAY.b&&WAY.b.k) drawWayPic(WAY.b,1); if(WAY.a) drawWayPic(WAY.a,WAY.b?clamp(WAY.a.t/WAY_MELT,0,1):1);
  colOn(); const s=story.steps[story.i]; if(s&&s.say) drawTalk(s,H);
  if(story.fade>0){ m.save(); m.setTransform(1,0,0,1,0,0); m.globalAlpha=story.fade; m.fillStyle='#0d1410'; m.fillRect(0,0,SCR_W*SC,SCREEN_H*SC); m.restore(); }
  if(s&&s.until&&story.t>1500) TDots("Loading",1+Math.floor(G.t/400)%3,LW/2,H/2,WIDE?wpx(13):22,'#cfe0c4');
  if(story.quit) drawMemoryQuit(); })(drawStory);
MEMORIES.unshift({id:'way',name:"The Way to Sweetbay",about:"The train, the mail boat, and a packet for Dizzy",bg:'mem_bay',way:true,seen:()=>G.story.opened===true&&!!(G.story.way||G.story.mourned),steps:()=>[]});
{ const was=playMemory; playMemory=function(M){ if(M.way){ wayPlay(()=>{ G.scene='sys'; FT={t:0,phase:'in',target:'sys',ready:()=>true}; },M); return; } was(M); }; }
