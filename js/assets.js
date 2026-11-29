/* Asset paths and sprite-sheet metadata. */
const ASSET_BASE="";
const ASSET_ANIM="assets/sprites/anim.png";
const ASSET_BATL="assets/sprites/battle.png";
const ASSET_POSE="assets/sprites/pose.png";
const ASSET_PT="assets/sprites/portrait.png";
const ASSET_FL="assets/sprites/flutes.png";
const ASSET_EN="assets/sprites/enemies.webp";
const ASSET_FROG="assets/sprites/frogs.png";
const ASSET_FLBIG="assets/sprites/flutes_big.png";
const ASSET_CROPS="assets/sprites/crops.png";        /* built by tools/build_art.py */
const ASSET_SHOPART="assets/sprites/shop_items.webp";
const ASSET_CREATURES="assets/sprites/creatures.png";
const ASSET_SFX={
 "idle_up": "assets/audio/sfx_idle_up.mp3",
 "idle_northeast": "assets/audio/sfx_idle_northeast.mp3",
 "idle_east": "assets/audio/sfx_idle_east.mp3",
 "idle_southeast": "assets/audio/sfx_idle_southeast.mp3",
 "idle_down": "assets/audio/sfx_idle_down.mp3",
 "kick": "assets/audio/sfx_kick.mp3",
 "flute": "assets/audio/sfx_flute.mp3",
 "victory": "assets/audio/sfx_victory.mp3"
};
const ASSET_MUS={
 "title": "assets/audio/music_title.m4a",
 "calm": "assets/audio/music_calm.m4a",
 "battle": "assets/audio/music_battle.m4a",
 "boss": "assets/audio/music_boss.m4a",
 "boss2": "assets/audio/music_boss_2.mp3",
 "victory": "assets/audio/music_victory.mp3",
 "summer_garden": "assets/audio/music_summer_garden.mp3",
 "fall_garden": "assets/audio/music_fall_garden.mp3",
 "winter_garden": "assets/audio/music_winter_garden.mp3",
 "spring_village": "assets/audio/music_spring_village.mp3",
 "summer_village": "assets/audio/music_summer_village.mp3",
 "fall_village": "assets/audio/music_fall_village.mp3",
 "winter_village": "assets/audio/music_winter_village.mp3",
 "springsummer_mountain": "assets/audio/music_springsummer_mountain.mp3",
 "fallwinter_mountain": "assets/audio/music_fallwinter_mountain.mp3"
};
const ANIM_META={"cw": 85, "ch": 192, "foot": 173, "dirs": ["up", "northeast", "east", "southeast", "down"], "rows": [{"dir": "up", "anim": "idle", "n": 8}, {"dir": "up", "anim": "walk", "n": 24}, {"dir": "northeast", "anim": "idle", "n": 8}, {"dir": "northeast", "anim": "walk", "n": 24}, {"dir": "east", "anim": "idle", "n": 8}, {"dir": "east", "anim": "walk", "n": 24}, {"dir": "southeast", "anim": "idle", "n": 8}, {"dir": "southeast", "anim": "walk", "n": 24}, {"dir": "down", "anim": "idle", "n": 8}, {"dir": "down", "anim": "walk", "n": 24}]};
const BATL_META={"cw":234,"ch":224,"grow":1.0618,"rows":[{"name":"flute","n":14,"f":[[0,0,165,194,-68,-196],[166,0,165,196,-68,-198],[332,0,164,196,-67,-198],[497,0,164,198,-67,-200],[662,0,167,193,-68,-195],[830,0,166,192,-67,-194],[997,0,164,192,-67,-194],[1162,0,164,192,-67,-194],[1327,0,166,192,-67,-194],[1494,0,169,192,-68,-194],[1664,0,165,192,-68,-194],[1830,0,164,194,-67,-196],[0,199,165,195,-68,-197],[166,199,168,196,-71,-198]]},{"name":"victory","n":14,"f":[[335,199,99,226,-51,-227],[435,199,102,199,-51,-200],[538,199,99,195,-50,-196],[638,199,99,227,-50,-228],[738,199,100,230,-51,-231],[839,199,103,231,-51,-232],[943,199,100,222,-51,-223],[1044,199,103,199,-51,-200],[1148,199,99,201,-50,-201],[1248,199,99,201,-50,-201],[1348,199,101,201,-50,-201],[1450,199,105,200,-51,-201],[1556,199,100,220,-51,-221],[1657,199,102,230,-51,-231]]},{"name":"kick","n":20,"f":[[1760,199,126,193,-63,-195],[1887,199,126,193,-63,-195],[0,431,126,191,-63,-193],[127,431,127,192,-63,-194],[255,431,127,192,-62,-195],[383,431,108,190,-34,-201],[492,431,101,193,-21,-204],[594,431,117,195,-19,-206],[712,431,183,193,-27,-204],[896,431,178,194,-23,-205],[1075,431,137,195,-15,-206],[1213,431,99,195,-14,-206],[1313,431,82,195,-15,-206],[1396,431,94,192,-29,-203],[1491,431,122,190,-57,-198],[1614,431,128,192,-63,-194],[1743,431,126,193,-63,-195],[1870,431,126,193,-63,-195],[0,627,126,193,-63,-195],[127,627,126,193,-63,-195]]},{"name":"karate","n":20,"f":[[254,627,126,193,-63,-195],[381,627,126,191,-63,-194],[508,627,126,188,-63,-190],[635,627,155,188,-63,-191],[791,627,108,186,-30,-197],[900,627,150,198,-49,-208],[1051,627,99,203,-20,-214],[1151,627,132,205,-38,-215],[1284,627,131,204,-45,-214],[1416,627,226,239,-30,-248],[1643,627,175,197,-28,-207],[1819,627,175,198,-28,-208],[0,867,176,198,-27,-208],[177,867,132,201,-12,-211],[310,867,86,200,-6,-211],[397,867,104,196,-26,-207],[502,867,126,192,-63,-194],[629,867,126,193,-63,-195],[756,867,126,193,-63,-195],[883,867,126,193,-63,-195]]},{"name":"moon","n":20,"f":[[1010,867,126,193,-63,-195],[1137,867,132,184,-63,-186],[1270,867,158,178,-63,-180],[1429,867,133,177,-64,-179],[1563,867,180,180,-64,-183],[1744,867,119,175,-39,-186],[1864,867,120,169,-25,-180],[0,1069,179,191,-20,-202],[180,1069,132,216,-36,-239],[313,1069,115,217,-24,-302],[429,1069,160,169,-64,-253],[590,1069,213,166,-92,-233],[804,1069,166,195,-63,-197],[971,1069,145,179,-63,-181],[1117,1069,126,176,-63,-178],[1244,1069,126,181,-63,-183],[1371,1069,126,192,-63,-194],[1498,1069,126,193,-63,-195],[1625,1069,126,193,-63,-195],[1752,1069,126,193,-63,-195]]}]};
const POSE_META={"cw": 130, "ch": 196};
const FROG_META={"cw": 57, "ch": 68, "n": 4};
const ASSET_META={"ow": {"cw": 150, "ch": 208}, "bt": {"cw": 150, "ch": 196}, "pw": 244, "ph": 312, "en": {"cw": 165, "ch": 135, "order": ["beetle", "wasp", "rat", "crab", "raccoon", "saddleback"]}};
const ASSET_MAPS={"spring":"assets/sprites/map_spring.jpg","summer":"assets/sprites/map_summer.jpg",
                  "fall":"assets/sprites/map_fall.jpg","winter":"assets/sprites/map_winter.jpg"};
const ASSET_MAP=ASSET_MAPS.spring;
const ASSET_PARTY="assets/sprites/party.webp";
const ASSET_PORTRAITS={ivy:"assets/sprites/portrait_ivy.png"};
const ASSET_SCENES={join_ivy:"assets/scenes/join_ivy.jpg"};
const ASSET_HOUSE="assets/sprites/map_house.jpg";
const ASSET_MAPCOL="assets/sprites/map_collision.png";
const MAP_META={"world":720,"cells":360};
const IMG_TOTAL=10;
