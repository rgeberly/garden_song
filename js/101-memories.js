/* 101-memories.js: Lore > Memories carried on past Tex (Dec 25, 2026): the opening, Dizzy, the well, Dracula and the ending, told
   again as talk over a picture (MEMORIES, playMemory: 16-story.js), in the scenes' own words (OPW, DIZW, WELLW, CATW, ENDW), so an
   edit there shows here too. Only the lines are kept: a scene's movements, sounds and pauses aren't. */
Object.assign(ASSET_SCENES,{mem_square:'assets/places/square_spring.jpg',mem_grave:'assets/places/graveyard_spring.jpg',mem_garden:'assets/scenes/backdrop_spring.jpg',mem_well:'assets/scenes/backdrop_well_spring.jpg',mem_banquet:'assets/scenes/backdrop_banquet_spring.jpg'});
{ const LET={name:"Grandma's letter"}, letter=L=>L.map(text=>({say:'npc',who:LET,text})), says=x=>Array.isArray(x)?x.flatMap(says):x&&x.say&&x.text?[x]:[];
  const lines=(W,...ks)=>ks.flatMap(k=>says(catLines([].concat(W[k]).flat(3)))), done=()=>G.story.opened===true&&!!G.story.mourned;
  MEMORIES.unshift(
    {id:'open1',name:"A Letter from Grandma",about:"Coming home, and what was waiting there",bg:'mem_square',seen:done,steps:()=>lines(OPW,'arrive','looks','envelope').concat(letter(OPW.letter1),lines(OPW,'clinic','no','lil','doc'))},
    {id:'open2',name:"A Little Sunshine",about:"Saying goodbye to Grandma Sunshine",bg:'mem_grave',seen:done,steps:()=>lines(OPW,'service').concat(OPW.goodbyes.flatMap(([,L])=>says(L)),lines(OPW,'docAsks','colette','alone'),letter(OPW.letter2),lines(OPW,'flute','beams','seed','promise'))},
    {id:'diz1',name:"The Dog Who Waited",about:"Dizzy, in from the rain, and up again in the morning",bg:'mem_garden',seen:()=>done()&&!!G.story.dizzy,steps:()=>lines(OPW,'soaked','soaked2','sorry','rug','biscuit','biscuit2','back').concat(letter(OPW.letter3),lines(OPW,'nowYouTell','plant','planted','night','morning','up','stairs'),lines(DIZW,'join'))},
    {id:'diz2',name:"Something in the Garden",about:"A noise in the night, and the steps again",bg:'mem_garden',seen:()=>!!G.story.dizFell,steps:()=>lines(DIZW,'noise','stay','shadow','fine','no','fell','morning','cant')});
  MEMORIES.push(
    {id:'well',name:"Tea for Three",about:"The doll at the bottom of the well",bg:'mem_well',seen:()=>!!wellS().doll,steps:()=>lines(WELLW,'poured','torn','hem','home')},
    {id:'drac1',name:"The Hearts Door",about:"Dinner with Dracula, and who he took her for",bg:'mem_banquet',seen:()=>{ const S=catS(); return !!(S.lost||S.back||S.collector); },steps:()=>lines(CATW,'meet','bite','memory','keep')},
    {id:'drac2',name:"Five Hearts, Together",about:"A quiche, and an account closed",bg:'mem_banquet',seen:()=>!!catS().given,steps:()=>lines(CATW,'back','comes','after','thanks','stays')},
    {id:'end',name:"Sunshine",about:"What was under the Heartwood",bg:'heartwood_cavern',seen:()=>!!G.story.ended,steps:()=>lines(ENDW,'tired','beside','who','sorry','goodbye')}); }
