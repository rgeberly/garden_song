# The Santa hats' places set by hand (tools/build_hats.py reads this; its head says what they mean).
# SEED[clip]=[(frame, (x,y,turn[,'l'|'r']), from, to)]: followed from that frame over from..to.
# HAND[clip]=[{frame: (x,y,turn[,'l'|'r']) or None, ...}]: in even steps from each to the next; None till the next.
DIZ={'idle_up':(0,0),'walk_up':(0,0),'run_up':(0,0),'idle_northeast':(27,-6),'walk_northeast':(26,-6),'run_northeast':(34,-6),'idle_east':(40,4),'walk_east':(40,4),'run_east':(34,6),'idle_southeast':(28,4),'walk_southeast':(28,4),'run_southeast':(33,6),'idle_down':(0,4),'walk_down':(0,4,-51),'run_down':(0,4,-53),'idle_southwest':(-30,-4),'walk_southwest':(-28,-4),'run_southwest':(-31,-6),'idle_west':(-38,-4),'walk_west':(-39,-4),'run_west':(-37,-6),'idle_northwest':(-25,6),'walk_northwest':(-24,6),'run_northwest':(-32,6),'sleep':(-34,-10)}    # Dizzy's first frames: how far along, the turn (and the height; else 5 px into the top of her there)
SEED_ONLY={'tiny/beg','tiny/fallasleep','tiny/asleep','tituba/curl','tex/fumble'}
DIZZY_W,BELLA_W,BELLA_MAP_W=20,38,19
# Bella's first frames on the map, the same way
BEL={'idle_up':(0,0),'walk_up':(0,0),'idle_northeast':(12,-6),'walk_northeast':(12,-6),'idle_east':(20,4),'walk_east':(20,4),'idle_southeast':(12,4),'walk_southeast':(12,4),'idle_down':(0,4),'walk_down':(0,4,-60),'idle_southwest':(-12,-4),'walk_southwest':(-12,-4),'idle_west':(-20,-4),'walk_west':(-20,-4),'idle_northwest':(-12,6),'walk_northwest':(-12,6)}
KO_W={'kaitlyn':42,'ivy':14,'tiny':20,'tituba':19,'tex':24,'dracula':38,'dizzy':24,'nb':48,'coat':42,'sundress':42}
CURL_W=62
HAND.update({
 # her cartwheels: it holds on, whichever way up she is
 'batl/victory':[{0:(-2,-187,-4)}],
 'batl/moon':[{7:(-7,-168,-48),8:(-30,-158,-84),9:(68,-126,145),10:(84,-154,116),11:(75,-194,60),12:(30,-174,14)}],
 # (Dec 30: her thumbs-up, where it had jumped to her fist, and her deep bow, where it stayed on her neck)
 'batl/vthumb':[{2:(-5,-230,-3),3:(-5,-241,-3),4:(-8,-243,-3),5:(-5,-229,-3)}],
 'batl/vbow':[{8:(42,-159,50),9:(43,-128,115),10:(41,-110,150),11:(38,-101,158),12:(40,-100,155),13:(38,-98,155),14:(39,-100,152),15:(45,-129,110),16:(44,-146,80),17:(32,-172,34)}],
 'batlnb/moon':[{5:(68,-261,50),6:(38,-173,163),7:(12,-155,-160),8:(-3,-157,-164),9:(-54,-207,-132),10:(-62,-250,-90),11:(-37,-273,-56),12:(-20,-264,-40)}],
 'batlnb/karate':[{3:(10,-249,4,'l'),4:(5,-246,4,'l'),5:(1,-250,4,'l')}],
 # knocked out, it's fallen off beside them (on Dracula, laid out as he is, it's come to rest on his chest)
 'ko/ivy':[{0:(46,-2,75)}],'ko/tiny':[{0:(58,0,75)}],'ko/tituba':[{0:(84,-3,75)}],'ko/tex':[{0:(93,8,75)}],'ko/dizzy':[{0:(94,-2,75)}],'ko/dracula':[{0:(-42,-50,-4)}],'ko/kaitlyn':[{0:(118,-10,75)}],'ko/nb':[{0:(140,-12,75)}],'ko/coat':[{0:(-119,-12,-78,'l')}],
 'folk_doc/act_film_down':[{0:(-12,-177,-12,'r'),8:(-7,-178,-6,'r'),16:(-7,-178,-6,'r'),24:(-12,-177,-12,'r')}],
 'bella/attack':[{2:None,6:(-34,-108,10)},{7:None,8:None}],
 'dracula/attack2':[{4:(74,-196,16)}],'dracula/bats':[{5:None,20:(-6,-234,-3)}],
 'dracula/attack5':[{6:(130,-181,4)}],'dracula/attack7':[{4:(62,-206,8),5:(48,-218,0)}],'dracula/attack8':[{1:(50,-228,0),2:(62,-234,0),3:(74,-234,0),4:(74,-224,-6),5:(70,-226,-6)}],
 'dracula/attack4':[{4:(2,-226,-12),5:(4,-209,-20),6:(6,-209,-20),7:(33,-177,-4),8:(43,-156,8),9:(57,-141,24)}],
 'tex/spin':[{2:(46,-59,6),3:None,15:(38,-35,16)}],
 'tituba/curl':[{0:(80,-140,12,'l')}],'tex/fumble':[{0:(-66,-9,-75,'l'),31:(-66,-9,-75,'l')}],
 'ivy/attack':[{3:(-1,-45,2),4:(-4,-47,-2),6:(-4,-47,-2),7:(0,-45,0),8:(3,-43,2),9:(31,-27,-4),10:(28,-28,0)}],
 'ivy/spell':[{3:(14,-26,20),4:(10,-43,24),5:(5,-51,6),13:(5,-51,6)}],
 'ivy/victory':[{0:(8,-55,6),2:(13,-53,6),4:(14,-49,6),6:(11,-46,6),8:(10,-45,6),10:(11,-45,6),12:(9,-41,8),13:(9,-71,8),14:(10,-74,8),16:(10,-71,8),18:(11,-72,8),19:(10,-63,8),20:(13,-48,6),22:(11,-52,6),24:(9,-55,6)}],
 'ivy/attack2':[{4:(18,-35,10),5:(29,-32,-2),6:(39,-32,-4),7:(48,-33,-6),8:(56,-33,-6),10:(74,-32,-8),12:(84,-33,-8),14:(81,-32,-8),16:(64,-31,2),18:(40,-33,8),20:(27,-34,12)}],
 'ivy/item':[{3:(12,-38,8),4:(12,-43,-30),5:(10,-45,-50),7:(6,-46,-56),11:(8,-46,-60),13:(8,-46,-58),14:(12,-43,-30),15:(13,-40,-6)}],
 'ivy/lash':[{3:(19,-37,10),4:(31,-39,8),5:(52,-40,8),6:(81,-27,50),7:(88,-13,90),8:(71,-5,-8,'l'),9:(48,-6,-6,'l'),10:(37,-14,30,'l'),11:(31,-18,40,'l'),12:None,19:(12,-35,16)}],
 'ivy/ouro':[{2:(41,-43,20),3:(55,-43,35),4:(52,-38,50),5:(47,-34,58),6:None,7:(-9,-66,-25,'l'),8:None,9:(47,-86,75),10:None,13:(-7,-62,-25,'l'),14:(-7,-78,-20,'l'),15:None,17:(56,-61,30),18:None,19:(42,-33,55),20:(33,-41,22),21:(31,-40,25)}],
 'tituba/whirl':[{3:(37,-35,12),4:(38,-32,10),5:(19,-96,0),6:(-44,-97,-75),7:(-38,-58,-115),8:(38,-42,178),9:(-20,-37,-160),10:(-48,-78,-92),11:(-20,-38,-160),12:(-33,-88,0,'l'),13:(34,-57,4),14:(36,-46,6),15:(38,-35,6),16:(40,-53,14)}],
 'tituba/cough':[{3:(35,-56,8),4:(51,-41,12),5:(49,-26,16)},{18:(52,-38,18),19:(51,-46,14),20:(41,-60,10)}],
 'tituba/item':[{4:(18,-84,-4)},{13:(6,-80,-20),14:(22,-76,-10)}],
 'tituba/zoom':[{3:(33,-47,12)},{20:(53,-65,2)}],
 'tiny/victory':[{39:(26,-50,-4),41:(25,-49,-4),43:(24,-49,-4),44:(21,-49,0),48:(20,-49,0)}],
 'tiny/sing':[{2:(11,-65,-12),3:(13,-67,-16),5:(14,-67,-16)}],
})
SEED.update({
 'bella/stance':[(0,(-34,-116,10),0,99)],'bella/walk':[(0,(-34,-116,10),0,99)],'bella/attack':[(0,(-34,-116,10),0,99)],
 'tituba/zoom':[(6,(40,-55,8),4,7),(12,(46,-60,8),8,19)],
 'tituba/item':[(9,(-3,-82,-32),5,12)],
 'tituba/cough':[(9,(44,-26,16),6,17)],
 'tiny/beg':[(0,(4,-84,6,'l'),0,18),(20,(4,-72,0,'l'),19,23),(25,(3,-79,0,'l'),24,33),(35,(10,-87,10,'l'),34,37),(40,(2,-84,-2,'l'),38,42),(50,(-2,-81,0,'l'),43,63)],
 'tiny/fallasleep':[(0,(3,-84,6,'l'),0,10),(12,(2,-79,0,'l'),11,14),(24,(0,-68,0,'l'),15,37),(40,(-14,-46,-20,'l'),38,41),(52,(-17,-38,-26,'l'),42,63)],
 'tiny/asleep':[(0,(-18,-37,-26,'l'),0,16)],
})
# Kaitlyn walking about: the hat's place in each row's first frame, from where her eyes are there: brim's near edge about level with her
# eyebrows, a hat tipped a little back (its brim lower behind), so it stays put on her as she turns.
KAIT.update({
 'anim/idle_up':(49.0,30.0,4), 'anim/idle_northeast':(50.3,30.1,-5), 'anim/idle_east':(51.3,23.8,-11), 'anim/idle_southeast':(50.9,26.9,-8), 'anim/idle_down':(49.3,25.7,-4), 'anim/idle_southwest':(46.4,27.9,8), 'anim/idle_west':(46.7,22.8,11), 'anim/idle_northwest':(48.1,30.0,5),
 'anim/walk_up':(49.2,35.0,4), 'anim/walk_northeast':(51.9,35.1,-5), 'anim/walk_east':(52.3,30.1,-11), 'anim/walk_southeast':(51.6,30.9,-8), 'anim/walk_down':(50.0,30.8,-4), 'anim/walk_southwest':(46.1,32.9,8), 'anim/walk_west':(45.1,30.1,11), 'anim/walk_northwest':(47.1,34.4,5),
 'run/run_up':(73.9,40.0,4), 'run/run_northeast':(87.3,40.7,-5), 'run/run_east':(89.9,38.4,-11), 'run/run_southeast':(89.6,40.6,-8), 'run/run_down':(72.0,40.8,-4), 'run/run_southwest':(57.7,42.6,8), 'run/run_west':(59.4,37.4,11), 'run/run_northwest':(60.7,40.0,5),
 'coat/idle_up':(64.3,42.1,4), 'coat/idle_northeast':(65.2,48.4,-5), 'coat/idle_east':(63.9,37.6,-11), 'coat/idle_southeast':(62.9,40.3,-8), 'coat/idle_down':(65.0,37.8,-4), 'coat/idle_southwest':(63.7,40.7,8), 'coat/idle_west':(62.4,36.3,11), 'coat/idle_northwest':(60.5,47.9,5),
 'coat/walk_up':(64.0,49.1,4), 'coat/walk_northeast':(75.2,56.7,-5), 'coat/walk_east':(71.9,40.8,-11), 'coat/walk_southeast':(72.3,46.3,-8), 'coat/walk_down':(63.5,40.6,-4), 'coat/walk_southwest':(53.7,50.7,8), 'coat/walk_west':(57.4,40.9,11), 'coat/walk_northwest':(53.8,56.4,5),
 'coatrun/run_up':(55.3,55.9,4), 'coatrun/run_northeast':(66.5,56.8,-5), 'coatrun/run_east':(68.5,48.7,-11), 'coatrun/run_southeast':(68.0,47.7,-8), 'coatrun/run_down':(55.3,51.5,-4), 'coatrun/run_southwest':(43.0,47.0,8), 'coatrun/run_west':(44.0,48.1,11), 'coatrun/run_northwest':(42.9,55.9,5),
 'sunday/idle_up':(52.7,41.1,4), 'sunday/idle_northeast':(51.8,43.2,-5), 'sunday/idle_east':(50.6,35.1,-11), 'sunday/idle_southeast':(50.8,39.8,-8), 'sunday/idle_down':(52.2,37.7,-4), 'sunday/idle_southwest':(51.7,40.7,8), 'sunday/idle_west':(50.4,35.2,11), 'sunday/idle_northwest':(51.2,43.2,5),
 'sunday/walk_up':(51.0,45.0,4), 'sunday/walk_northeast':(45.1,47.6,-5), 'sunday/walk_east':(51.0,41.4,-11), 'sunday/walk_southeast':(41.7,47.4,-8), 'sunday/walk_down':(50.7,38.7,-4), 'sunday/walk_southwest':(60.0,49.1,8), 'sunday/walk_west':(52.0,41.2,11), 'sunday/walk_northwest':(58.5,46.5,5),
 'sundayrun/run_up':(67.5,54.7,4), 'sundayrun/run_northeast':(86.2,52.3,-5), 'sundayrun/run_east':(88.1,52.7,-11), 'sundayrun/run_southeast':(81.5,57.0,-8), 'sundayrun/run_down':(67.5,52.3,-4), 'sundayrun/run_southwest':(55.8,58.8,8), 'sundayrun/run_west':(49.6,52.9,11), 'sundayrun/run_northwest':(51.8,52.9,5),
 'nb/idle_up':(69.2,40.3,4), 'nb/idle_northeast':(68.7,43.4,-5), 'nb/idle_east':(70.7,35.1,-11), 'nb/idle_southeast':(67.7,39.4,-8), 'nb/idle_down':(68.3,36.7,-4), 'nb/idle_southwest':(69.9,40.1,8), 'nb/idle_west':(67.3,34.3,11), 'nb/idle_northwest':(70.9,44.1,5),
 'nb/walk_up':(70.5,44.9,4), 'nb/walk_northeast':(82.7,53.4,-5), 'nb/walk_east':(72.5,45.1,-11), 'nb/walk_southeast':(76.7,46.6,-8), 'nb/walk_down':(70.8,40.2,-4), 'nb/walk_southwest':(61.6,46.5,8), 'nb/walk_west':(67.9,45.4,11), 'nb/walk_northwest':(59.3,52.9,5),
 'nbrun/run_up':(80.3,47.1,4), 'nbrun/run_northeast':(111.4,49.8,-5), 'nbrun/run_east':(110.1,48.0,-11), 'nbrun/run_southeast':(97.7,58.1,-8), 'nbrun/run_down':(78.2,49.1,-4), 'nbrun/run_southwest':(57.3,56.0,8), 'nbrun/run_west':(49.3,47.4,11), 'nbrun/run_northwest':(47.9,49.6,5),
})
# The portraits (assets/sprites/portrait<key>.png): the brim's middle (shares of the picture's width and height), the brim's width (of its
# height), the turn, 'l' or 'r', how far the figure's moved down to make room for the hat (of the height), and whether what's over the brim is cut.
PORT={'':(0.495,0.27,0.52,4,'l',0.13,0),'_overwhelmed':(0.49,0.27,0.52,4,'l',0.13,0),'_sunday':(0.485,0.255,0.52,-4,'r',0.14,0),'_coat':(0.475,0.325,0.55,4,'l',0.08,2),'_coat_battle':(0.49,0.325,0.55,-9,'r',0.08,2),
 '_nb':(0.485,0.285,0.52,4,'l',0.12,1),'_nb_battle':(0.485,0.285,0.52,4,'l',0.12,1),'_sundress':(0.495,0.27,0.52,4,'l',0.13,0),'_sundress_battle':(0.495,0.27,0.52,4,'l',0.13,0),
 '_ivy':(0.485,0.565,0.24,-12,'r',0,0),'_tiny':(0.45,0.625,0.28,-14,'r',0,0),'_tiny-baby':(0.47,0.625,0.19,-12,'r',0,0),'_tituba':(0.52,0.445,0.30,6,'l',0,0),
 '_tex':(0.43,0.065,0.41,-12,'r',0.29,0),'_dizzy':(0.46,0.09,0.36,-8,'r',0.16,0),
 '_dracula':(0.53,0.115,0.46,-4,'r',0.19,0),'_dracula-card':(0.53,0.115,0.46,-4,'r',0.19,0),'_dracula-amazed':(0.50,0.12,0.46,4,'l',0.19,0),'_dracula-grin':(0.53,0.115,0.46,2,'r',0.19,0),
 '_dracula-offended':(0.49,0.115,0.46,4,'l',0.19,0),'_dracula-sad':(0.53,0.12,0.46,8,'r',0.19,0),'_dracula-standing':(0.50,0.115,0.28,4,'l',0.09,0),
 '_bella':(0.45,0.10,0.40,8,'l',0.18,0),'_bella-jealous':(0.45,0.10,0.40,8,'l',0.18,0),'_bella-playful':(0.53,0.095,0.40,12,'l',0.2,0),'_bella-proud':(0.52,0.10,0.40,10,'l',0.18,0),'_bella-puppy-eyes':(0.45,0.10,0.40,4,'l',0.18,0),'_bella-snooty':(0.60,0.12,0.40,28,'l',0.17,0),
 # the Wardrobe's doll (assets/sprites/doll_<k>.png), never moved down
 '#body':(154/301,94/949,180/949,4,'l',0,0),'#nb':(152/305,103/982,168/982,4,'l',0,1),'#sunday':(154/301,94/950,180/950,4,'l',0,0),'#coat':(160/313,111/987,182/987,4,'l',0,2)}
