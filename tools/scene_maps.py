"""Outdoor places' walls, props, groups and ways in and out, each seen as a 3D space the way the dune trail is
(trail_map.py, whose cutting this shares): python tools/scene_maps.py [places] [--check DIR] [--write]

S has each place, in painting px:
  open    where her feet can go, less what each thing stands on (foot), smoothed, tight lanes closed
  foot    footprints: 'stones' are given as three corners of their base (left, front, right), the fourth found
  things  what she can be behind, each a group of its own with its foot (what it's sorted by):
            solid   traced round, then settled onto its own dark outline (GrabCut in a thin band)
            leaves  how far out it could reach and what's inside it for sure, told apart by colour
            strip   a long wall or log on a slant: traced once, cut into lengths each with its own foot
  exits   the ways out, in their colours (new_places.COL); a second way to the same place is '<place>#2'
A place painted by season is traced once (its paintings line up); leaves are cut again for each season.
A file saved from the prop editor since is kept (trail_map.write), unless --force-edited."""
import json, os, sys
import cv2
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import trace_places as TP, place_maps as PM, room_maps as RM, trail_map as TM, room_cuts as RC
poly, tidy, cut = TM.poly, TM.tidy, TM.cut
S = {}

# ---------- the graveyard (78 px tall there) ----------
S['graveyard'] = dict(folder='graveyard', paint='graveyard_%s', seasons=('spring', 'summer', 'fall', 'winter'), hk=78,
    open=[[(36, 488), (80, 471), (120, 461), (150, 447), (205, 433), (262, 412), (300, 430), (420, 430), (560, 430), (668, 430), (690, 404), (720, 402), (770, 415), (830, 439), (880, 462),
           (890, 490), (868, 512), (862, 560), (880, 600), (872, 640), (880, 690), (872, 712), (835, 716), (800, 712), (764, 714), (753, 740), (753, 800), (790, 814), (832, 802), (900, 792),
           (934, 784), (934, 850), (912, 884), (850, 914), (812, 936), (806, 960), (806, 1024), (470, 1024), (470, 984), (540, 958), (612, 912), (660, 874), (702, 862), (709, 840),
           (707, 762), (664, 762), (626, 800), (583, 836), (556, 856), (500, 868), (440, 884), (400, 898), (368, 908), (330, 902), (290, 884), (254, 884), (235, 866), (200, 836),
           (160, 800), (120, 784), (75, 760), (36, 738)]],
    foot=[[(277, 729), (312, 713), (375, 746), (334, 768)], [(726, 470), (757, 453), (784, 440), (818, 459), (761, 485)],          # (the two beds' stone kerbs)
          [(525, 538), (565, 522), (600, 532), (636, 564), (618, 576), (575, 576)], TM.E(454, 614, 20, 7),                         # (the fresh grave; a rock)
          [(425, 486), (455, 470), (485, 470), (508, 490), (502, 508), (470, 502), (440, 512), (424, 500)],                        # (the willow)
          [(630, 815), (664, 800), (695, 815), (692, 846), (662, 856), (636, 846)], [(768, 752), (798, 742), (829, 752), (828, 784), (800, 797), (768, 786)]],   # (the gate's posts)
    stones=[[(44, 542), (60, 549), (100, 532)], [(124, 506), (144, 513), (179, 498)], [(207, 458), (219, 463), (260, 451)], [(238, 592), (259, 604), (291, 591)],
            [(155, 627), (168, 635), (213, 619)], [(181, 757), (198, 766), (239, 752)], [(260, 719), (277, 733), (309, 713)], [(341, 693), (358, 703), (391, 691)],
            [(327, 844), (340, 851), (379, 837)], [(406, 804), (420, 814), (463, 799)], [(494, 777), (507, 782), (541, 768)], [(744, 657), (760, 668), (803, 648)],
            [(823, 622), (838, 629), (864, 618)], [(720, 418), (756, 435), (768, 430)], [(783, 439), (817, 457), (829, 451)], [(840, 464), (877, 482), (890, 477)],
            [(777, 523), (818, 539), (825, 534)], [(503, 530), (523, 538), (565, 521)]],
    exits={'square': [(560, 966), (800, 966), (800, 1012), (560, 1012)]},
    solid={
        'urn': (549, [[(59, 458), (63, 453), (72, 454), (75, 460), (85, 468), (93, 474), (92, 482), (89, 484), (92, 521), (100, 527), (100, 534), (60, 550), (44, 542), (43, 536), (50, 530), (48, 490), (43, 486), (44, 479), (52, 473)]]),
        'stone2': (513, [[(129, 458), (134, 447), (141, 439), (150, 436), (160, 440), (171, 449), (174, 487), (180, 492), (180, 499), (144, 514), (123, 506), (125, 502), (131, 497)]]),
        'stone3': (463, [[(206, 400), (212, 390), (221, 383), (232, 383), (246, 392), (253, 440), (260, 445), (261, 452), (219, 464), (207, 458), (207, 449), (210, 447)]]),
        'cross1': (604, [[(238, 536), (252, 530), (252, 512), (260, 508), (269, 512), (270, 524), (284, 522), (285, 533), (271, 539), (272, 570), (284, 576), (291, 583), (291, 592), (259, 605), (238, 592), (239, 587), (246, 583), (254, 578), (254, 546), (243, 550), (237, 545)]]),
        'stone4': (635, [[(159, 570), (166, 559), (182, 553), (196, 555), (204, 564), (206, 606), (213, 611), (214, 620), (168, 636), (154, 627), (156, 618), (161, 617)]]),
        'stone5': (765, [[(185, 701), (193, 691), (200, 681), (207, 679), (216, 682), (229, 692), (232, 741), (240, 746), (239, 753), (198, 767), (181, 757), (180, 751), (187, 748), (186, 706)]]),
        'stone6': (733, [[(266, 669), (276, 659), (290, 654), (308, 662), (309, 706), (309, 714), (277, 734), (259, 719), (260, 716), (266, 713)]]),
        'stone7': (703, [[(346, 648), (354, 637), (366, 630), (387, 637), (390, 682), (393, 687), (391, 692), (361, 704), (357, 704), (341, 693), (346, 688)]]),
        'stone8': (851, [[(329, 794), (337, 784), (350, 776), (365, 778), (373, 787), (374, 826), (380, 831), (379, 838), (340, 852), (326, 844), (327, 838), (331, 835)]]),
        'stone9': (812, [[(409, 760), (417, 748), (424, 739), (436, 735), (457, 747), (459, 791), (465, 795), (464, 800), (433, 813), (420, 815), (405, 804), (411, 800)]]),
        'stone10': (781, [[(493, 727), (501, 717), (511, 708), (521, 708), (539, 722), (539, 760), (542, 764), (540, 769), (507, 783), (494, 779)]]),
        'stone11': (668, [[(752, 600), (759, 589), (776, 581), (791, 587), (797, 596), (798, 639), (804, 644), (804, 649), (759, 669), (744, 657), (745, 652), (752, 649)]]),
        'cross2': (629, [[(822, 570), (836, 566), (836, 548), (845, 544), (852, 547), (852, 562), (864, 559), (864, 571), (852, 577), (852, 607), (864, 612), (864, 619), (838, 630), (823, 623), (823, 614), (836, 609), (835, 582), (829, 585), (822, 580)]]),
        'back1': (434, [[(726, 374), (734, 366), (747, 363), (759, 374), (764, 384), (764, 420), (769, 423), (769, 431), (757, 436), (719, 418), (720, 413), (727, 412)]]),
        'back2': (457, [[(788, 396), (796, 388), (805, 384), (818, 389), (825, 403), (825, 444), (830, 446), (830, 452), (818, 458), (782, 439), (784, 437), (788, 435)]]),
        'back3': (481, [[(848, 419), (855, 410), (866, 406), (880, 414), (888, 426), (887, 468), (891, 471), (890, 478), (877, 483), (840, 464), (841, 462), (846, 460)]]),
        'back4': (539, [[(781, 477), (790, 471), (801, 468), (814, 476), (822, 488), (821, 531), (826, 535), (818, 540), (779, 525), (776, 521), (781, 517)]]),
        'main': (537, [[(509, 477), (522, 463), (535, 457), (555, 468), (556, 512), (565, 515), (565, 522), (523, 539), (503, 530), (503, 523), (510, 522)]]),
        'gate1': (853, [[(630, 741), (664, 726), (695, 742), (695, 751), (690, 757), (692, 836), (690, 842), (659, 852), (656, 770), (633, 760), (630, 748)]]),
        'gate2': (793, [[(766, 686), (798, 669), (831, 685), (830, 694), (827, 698), (828, 784), (800, 796), (769, 784), (770, 702), (766, 694)]]),
    },
    strip={
        'wall1': ([(0, 685), (50, 713), (73, 726), (94, 740), (103, 742), (118, 748), (125, 756), (135, 749), (150, 752), (160, 764), (172, 778), (188, 791), (203, 800), (226, 817), (230, 827), (231, 831),
                   (238, 835), (240, 847), (254, 856), (259, 853), (273, 848), (291, 847), (306, 856), (332, 875), (353, 879), (372, 882), (372, 978), (358, 985), (320, 968), (270, 940), (200, 900), (100, 845), (0, 790)],
                  [(0, 790), (50, 820), (100, 845), (150, 873), (200, 900), (250, 930), (300, 958), (358, 985)]),
        'wall2': ([(344, 878), (358, 880), (371, 882), (385, 892), (388, 872), (399, 867), (424, 856), (430, 857), (443, 848), (456, 838), (471, 835), (486, 836), (498, 842), (502, 833), (518, 825), (530, 829), (537, 835), (548, 838),
                   (551, 841), (558, 836), (558, 819), (568, 810), (583, 804), (585, 789), (598, 782), (609, 779), (626, 767), (634, 766), (657, 772), (658, 852), (600, 880), (500, 925), (430, 955), (358, 985), (344, 978)],
                  [(358, 985), (410, 962), (460, 942), (510, 920), (560, 898), (610, 875), (658, 852)]),
        'wall3': ([(815, 690), (829, 688), (840, 677), (849, 677), (861, 672), (881, 679), (881, 673), (891, 669), (891, 658), (905, 652), (931, 642), (952, 633), (984, 619), (999, 610), (1012, 604), (1012, 690), (950, 712), (900, 742), (860, 770), (829, 784), (815, 790)],
                  [(826, 786), (865, 766), (905, 740), (950, 712), (1012, 688)]),
    },
    behind=[[(890, 380), (1024, 380), (1024, 512), (960, 505), (890, 470)]],                                     # (the wall behind the bare branches: only what's brown there)
    bare={'tree': (95, 3), 'left tree': (95, 1)},
    leaves={
        'willow': (505, [(281, 300), (300, 215), (360, 190), (362, 160), (400, 118), (440, 98), (540, 94), (580, 135), (630, 180), (690, 250), (690, 300), (680, 360), (672, 420), (650, 468), (630, 466), (625, 474), (618, 444), (596, 440), (570, 456),
                         (553, 428), (534, 428), (526, 382), (500, 398), (490, 440), (491, 468), (508, 480), (508, 504), (494, 511), (466, 498), (446, 512), (402, 538), (398, 534), (432, 510), (438, 494), (404, 500), (368, 512), (348, 513), (392, 490), (426, 472), (436, 440),
                         (452, 402), (446, 374), (436, 414), (416, 446), (398, 482), (386, 462), (372, 458), (360, 414), (338, 454), (328, 418), (304, 418), (296, 372), (285, 312)],
                   [[(300, 240), (360, 200), (420, 120), (540, 110), (620, 190), (680, 260), (676, 330), (560, 335), (530, 330), (430, 330), (300, 330)], [(452, 345), (480, 350), (496, 385), (488, 410), (484, 470), (470, 492), (450, 480), (446, 440), (462, 402)],
                    [(440, 352), (446, 356), (470, 385), (462, 392)], [(528, 366), (522, 376), (494, 396), (492, 386)], [(330, 340), (342, 340), (340, 400), (334, 400)], [(385, 330), (402, 330), (398, 430), (390, 430)], [(618, 340), (650, 340), (646, 400), (626, 400)], [(556, 330), (576, 330), (572, 400), (566, 400)]]),
        'tree': (955, [(979, 394), (950, 408), (940, 424), (905, 428), (900, 490), (855, 503), (846, 520), (856, 552), (880, 560), (866, 575), (870, 592), (884, 600), (854, 622), (858, 650), (905, 664), (935, 662), (948, 654), (962, 662), (982, 694), (984, 720), (974, 765), (948, 800), (944, 860), (920, 890),
                       (850, 922), (816, 940), (824, 946), (880, 936), (906, 934), (880, 972), (846, 988), (900, 976), (930, 956), (1000, 966), (1024, 950), (1024, 394)],
                 [[(995, 405), (1020, 410), (1020, 480), (940, 480), (920, 450), (960, 430)], [(880, 505), (940, 510), (1015, 500), (1015, 570), (960, 575), (900, 560), (870, 525)], [(875, 615), (930, 612), (920, 640), (870, 635)],
                  [(988, 690), (1010, 690), (1000, 800), (996, 900), (1000, 930), (950, 940), (935, 925), (955, 880), (962, 810), (980, 770)], [(1014, 600), (1022, 590), (1022, 690), (1006, 690)], [(950, 590), (958, 600), (966, 640), (992, 680), (984, 690), (955, 640)]]),
        'left tree': (800, [(0, 544), (46, 548), (60, 586), (90, 568), (118, 594), (112, 624), (128, 630), (150, 650), (160, 678), (146, 704), (124, 716), (110, 724), (82, 712), (44, 718), (10, 760), (0, 775)],
                      [[(0, 555), (40, 560), (60, 595), (100, 585), (105, 620), (90, 650), (140, 660), (135, 690), (60, 690), (0, 660)], [(84, 695), (115, 695), (110, 715), (90, 708)], [(24, 700), (36, 700), (30, 720), (6, 750), (4, 738)]]),
    })


# (the willow's hanging fronds, told from the lawn by their colour in all four seasons at once (Dec 23: they were chopped off flat at one height and
#  blocky, and its left fringe was missing): from `y` down, a stroke along each frond, patches surely the tree, patches surely the ground between)
S['graveyard']['weep'] = {'willow': dict(y=330, box=(272, 300, 712, 500), stem=[(446, 384), (531, 384), (526, 394), (512, 404), (512, 515), (396, 545), (345, 520), (345, 500), (410, 484), (432, 440), (446, 412)],
    fronds=[[(302,335),(302,365),(303,395),(304,411)],[(319,335),(319,385),(320,405),(322,416)],[(333,330),(334,380),(335,420),(338,448)],[(352,370),(353,400),(355,413)],[(371,340),(371,380),(373,420),(374,450)],[(391,330),(391,380),(393,420),(392,445),(393,476)],[(413,330),(414,380),(415,410),(414,440)],[(434,365),(435,395),(435,410)],
             [(533,330),(533,380),(533,426)],[(552,330),(552,380),(551,422)],[(569,330),(570,380),(570,420),(570,441)],[(588,340),(588,390),(589,432)],[(607,360),(607,400),(606,433)],[(625,345),(626,390),(626,430),(626,470)],[(645,345),(646,400),(648,440),(648,464)],[(663,345),(665,390),(666,424)],[(676,330),(680,366)],[(288,300),(290,322)],[(684,300),(684,330)]],
    tree=[[(340,305),(420,305),(420,335),(340,335)],[(300,305),(440,305),(436,345),(300,330)],[(520,305),(660,305),(660,350),(520,350)],[(575,350),(655,350),(655,375),(575,375)],[(340,340),(365,340),(365,362),(345,362)],[(375,340),(420,340),(420,385),(378,385)],
             [(452,305),(472,345),(490,325),(505,305)],[(425,352),(445,360),(452,380),(455,400),(500,400),(505,390),(530,368),(526,362),(498,382),(486,370),(486,340),(476,345),(476,368),(466,380),(450,364),(440,345),(440,325)],[(452,400),(495,400),(488,420),(484,440),(486,470),(500,490),(410,498),(420,488),(436,450),(438,432),(452,410)]],
    ground=[[(343,422),(365,422),(365,455),(343,455)],[(358,396),(363,396),(363,418),(359,418)],[(405,422),(411,422),(411,470),(405,470)],[(381,428),(384,428),(385,470),(379,470)],[(424,406),(430,406),(430,440),(423,440)],[(441,400),(449,396),(448,413),(441,420)],[(324,422),(330,424),(330,460),(324,460)],[(305,427),(318,427),(318,460),(305,460)],[(278,390),(296,392),(297,425),(278,425)],[(274,336),(292,354),(293,380),(276,380)],
             [(463,368),(471,368),(468,374)],[(502,360),(508,360),(508,374),(502,377)],[(505,402),(526,387),(526,440),(505,420)],[(541,392),(545,392),(545,430),(540,430)],[(558,398),(562,398),(561,440),(556,440)],[(577,388),(581,392),(581,440),(577,440)],[(595,414),(600,414),(600,445),(594,445)],[(613,418),(617,418),(617,450),(612,450)],[(635,408),(637,408),(637,445),(633,445)],[(655,430),(660,428),(660,470),(655,470)],[(674,402),(692,402),(692,440),(674,440)],[(300,470),(385,470),(385,498),(300,498)],[(575,455),(615,450),(615,498),(575,498)],[(686,345),(695,350),(692,378),(684,378)],[(314,342),(316,342),(316,350),(314,352)],[(325,346),(326,346),(326,352),(325,354)]])}


# ---------- the Deep Forest (83 px tall there) ----------
LOG = ([(560, 917), (600, 908), (620, 893), (640, 887), (673, 870), (693, 863), (723, 855), (750, 837), (770, 847), (782, 860), (783, 887), (750, 912), (703, 940), (647, 967), (603, 982), (580, 977), (560, 955)],
       [(558, 972), (603, 980), (647, 965), (700, 942), (745, 917), (786, 892)])       # (the hollow log at the front, painted the same in both woods)
LOG_FOOT = [(560, 942), (620, 930), (690, 900), (784, 868), (784, 892), (700, 942), (603, 980), (562, 970)]
S['forest'] = dict(folder='forest', paint='forest_%s', seasons=('spring',), seasonal_walls=True, hk=83,
    open=[  # the left trail and the hollow it goes round, down to the fork and the way out
          [(262, 490), (300, 486), (340, 486), (362, 500), (366, 545), (330, 566), (314, 585), (322, 600), (320, 620), (336, 645), (390, 664), (430, 672), (428, 690), (400, 712), (376, 738), (340, 756), (340, 778), (372, 796), (410, 786), (450, 750), (482, 756), (540, 775),
           (596, 768), (640, 736), (640, 690), (606, 662), (604, 640), (650, 604), (720, 560), (790, 560), (796, 600), (784, 640), (770, 662), (790, 700), (800, 735), (780, 768), (704, 782), (682, 800), (672, 826), (688, 850), (735, 846), (735, 876), (690, 894), (655, 907), (615, 922),
           (575, 926), (546, 926), (540, 960), (534, 1000), (530, 1024), (380, 1024), (372, 985), (346, 968), (366, 945), (326, 936), (308, 905), (340, 884), (332, 852), (312, 822), (300, 792), (282, 776), (262, 745), (266, 722), (254, 700), (242, 680), (240, 655), (232, 636), (232, 600), (242, 570), (286, 546), (276, 520)],
          # the right trail up past the great oaks' roots, to the Deeper Woods
          [(440, 374), (470, 374), (500, 388), (518, 404), (560, 402), (620, 400), (660, 404), (640, 428), (588, 446), (600, 458), (650, 446), (690, 446), (676, 462), (640, 482), (650, 496), (690, 486), (682, 526), (704, 542), (738, 540), (776, 520), (792, 545), (796, 600), (720, 640), (648, 606),
           (650, 590), (604, 556), (596, 540), (560, 502), (530, 492), (524, 470), (500, 446), (470, 428), (452, 412), (440, 396)]],
    foot=[[(330, 575), (372, 548), (412, 548), (452, 562), (410, 598), (402, 648), (392, 648), (345, 632), (332, 612)], [(346, 768), (376, 792), (460, 722), (434, 702)], LOG_FOOT, TM.E(298, 808, 14, 6), TM.E(508, 955, 12, 6),
          [(584, 446), (640, 428), (700, 400), (700, 420), (640, 440), (590, 452)], [(640, 478), (690, 448), (720, 430), (720, 446), (690, 462), (646, 484)], TM.E(606, 528, 18, 6)],
    exits={'mountain': [(392, 954), (528, 954), (528, 1006), (392, 1006)], 'deepwoods': [(440, 366), (496, 380), (490, 400), (440, 396)]},
    solid={'pine': (590, [[(336, 372), (325, 410), (340, 420), (345, 440), (371, 434), (373, 480), (372, 540), (355, 560), (326, 574), (330, 580), (345, 574), (358, 574), (340, 600), (327, 612), (332, 616), (355, 600), (360, 612), (338, 636), (345, 640), (370, 615), (392, 590), (400, 612),
                                 (402, 635), (393, 654), (400, 655), (410, 632), (410, 605), (405, 575), (440, 562), (462, 560), (425, 535), (412, 500), (407, 440), (430, 425), (440, 400), (445, 390), (430, 370)]])},
    strip={'log': ([(346, 758), (377, 740), (400, 720), (430, 687), (445, 685), (455, 717), (433, 743), (387, 788), (370, 790), (346, 773)], [(344, 784), (372, 790), (400, 776), (430, 748), (458, 718)]), 'hollow log': LOG},
    leaves={'bush left': (780, [(205, 648), (225, 640), (238, 650), (246, 680), (256, 690), (272, 700), (272, 715), (262, 725), (264, 745), (280, 770), (282, 790), (262, 815), (240, 812), (205, 790), (190, 700)], [[(212, 655), (232, 655), (240, 690), (262, 705), (258, 718), (240, 730), (250, 760), (272, 780), (255, 800), (215, 780)]]),
            'bush over': (520, [(412, 440), (438, 398), (455, 400), (470, 418), (500, 428), (520, 442), (528, 458), (512, 470), (518, 500), (508, 522), (460, 522), (420, 520), (408, 480)], [[(428, 428), (452, 436), (488, 438), (504, 456), (498, 498), (440, 506), (420, 470)]]),
            'bush edge': (556, [(520, 532), (528, 512), (550, 508), (575, 520), (592, 532), (598, 546), (580, 556), (545, 558), (524, 546)], [[(532, 522), (555, 518), (578, 534), (574, 546), (540, 548)]]),
            'bush log': (884, [(668, 832), (686, 806), (698, 790), (720, 774), (745, 769), (775, 776), (792, 790), (800, 830), (762, 832), (725, 836), (715, 848), (705, 872), (688, 872), (695, 845), (680, 842)], [[(690, 815), (705, 800), (728, 788), (770, 790), (770, 815), (730, 825), (700, 828)], [(708, 838), (714, 836), (704, 862), (698, 862)]])})

# ---------- the Deeper Woods (83 px tall there) ----------
S['deepwoods'] = dict(folder='deepwoods', paint='deepwoods_%s', seasons=('spring',), hk=83,
    open=[  # the near bank
          [(352, 1024), (346, 980), (358, 935), (404, 912), (436, 894), (476, 866), (474, 812), (446, 800), (410, 796), (372, 792), (330, 778), (318, 740), (330, 718), (372, 706), (392, 700), (500, 700), (520, 726), (560, 744), (592, 762), (618, 776), (616, 800), (640, 832), (676, 838), (692, 846),
           (688, 862), (692, 892), (655, 907), (615, 922), (575, 926), (546, 926), (540, 960), (534, 1000), (530, 1024)],
          # the stepping stones
          [(412, 708), (406, 686), (440, 670), (460, 660), (470, 640), (486, 626), (514, 612), (520, 590), (580, 590), (576, 626), (546, 648), (512, 670), (502, 690), (500, 708)],
          # the far bank, as far as the cliff and the log
          [(502, 602), (500, 580), (522, 566), (566, 550), (600, 536), (594, 514), (576, 498), (600, 486), (632, 476), (660, 490), (690, 512), (694, 530), (684, 556), (700, 572), (770, 575), (800, 586), (784, 600), (740, 608), (692, 608), (690, 652), (700, 668), (640, 660), (632, 634), (600, 620), (576, 622)],
          # the steps up
          [(478, 388), (548, 386), (564, 408), (586, 434), (594, 452), (626, 470), (630, 486), (600, 500), (572, 496), (546, 472), (520, 456), (508, 436), (494, 416)],
          # the clearing in front of the den
          [(440, 344), (428, 330), (430, 316), (470, 314), (520, 320), (556, 306), (584, 296), (600, 284), (640, 282), (638, 300), (644, 322), (650, 332), (690, 332), (694, 342), (640, 364), (690, 366), (736, 372), (738, 392), (700, 402), (670, 396), (600, 388), (548, 392), (478, 394), (456, 376)]],
    foot=[[(382, 832), (410, 822), (450, 822), (466, 845), (458, 857), (400, 857)], [(700, 634), (760, 618), (860, 580), (900, 570), (900, 602), (800, 640), (745, 664)], LOG_FOOT, TM.E(672, 812, 26, 8), TM.E(598, 646, 28, 9), TM.E(398, 946, 26, 8), TM.E(618, 313, 13, 5), TM.E(508, 955, 12, 6)],
    exits={'forest': [(366, 954), (528, 954), (528, 1006), (366, 1006)]},
    solid={'boulder': (857, [[(380, 817), (397, 813), (413, 811), (442, 813), (450, 820), (467, 840), (467, 853), (460, 858), (400, 857), (382, 843)]]),
           'branch': (884, [[(684, 868), (698, 848), (706, 824), (718, 806), (735, 799), (738, 806), (722, 813), (713, 830), (706, 850), (704, 866)]])},
    strip={'hollow log': LOG, 'far log': ([(700, 598), (725, 600), (760, 597), (795, 588), (835, 568), (862, 558), (900, 536), (900, 602), (860, 612), (800, 640), (745, 665), (728, 655), (735, 640), (700, 632), (722, 618), (718, 606)], [(700, 660), (745, 664), (800, 640), (850, 616), (900, 602)])},
    leaves={})


# ---------- the church square (78 px tall there) ----------
S['square'] = None       # (repainted Dec 20: wired, with the village's below)


# ---------- the village (Dec 18: its new painting, 3072 square) ----------
def band(pts, r):
    """a path's polygon: the line pts, r px either side"""
    P = np.array(pts, float); L, R = [], []
    for i in range(len(P)):
        a, b = P[max(i - 1, 0)], P[min(i + 1, len(P) - 1)]; d = b - a; d /= (np.hypot(*d) or 1); n = np.array([-d[1], d[0]])
        L.append(tuple((P[i] + n * r).astype(int))); R.append(tuple((P[i] - n * r).astype(int)))
    return L + R[::-1]


def scaled(D, k):
    """a place traced at 1/k of its painting's size, in its painting's px"""
    def pt(p): return (round(p[0] * k), round(p[1] * k))
    def pg(g): return {'e': tuple(round(v * k) for v in g['e'])} if isinstance(g, dict) else [pt(p) for p in g]
    o = dict(D, hk=round(D['hk'] * k))
    o['open'] = [pg(g) for g in D['open']]; o['foot'] = [pg(g) for g in D.get('foot', [])]
    o['exits'] = {d: pg(g) for d, g in D['exits'].items()}
    o['solid'] = {n: (f * k, [pg(g) for g in ps]) for n, (f, ps) in D.get('solid', {}).items()}
    o['leaves'] = {n: (f * k, pg(r), [pg(g) for g in su]) for n, (f, r, su) in D.get('leaves', {}).items()}
    return o


# (Dec 18, traced a third time, by hand along every outline: its data in town_map.py, cut by livewire.py. See `wired`)
import town_map as TOWN, livewire as LW, leafcut as LC
from functools import partial
S['town'] = dict(folder='town', paint='town_%s', seasons=('spring', 'summer', 'fall', 'winter'), hk=235, margin=(26, 11), wired=TOWN, exits=TOWN.EXITS)

# ---------- the church square (Dec 20, repainted by season to match the village and traced as it was: its data in square_map.py) ----------
import square_map as SQUARE
S['square'] = dict(folder='church square', paint='square_%s', seasons=('spring', 'summer', 'fall', 'winter'), hk=235, margin=(26, 11), wired=SQUARE, exits=SQUARE.EXITS, one_wall=True)


# ---------- Mount Smoky (Dec 18, traced by hand along every outline: its data in mountain_map.py, as the village's). She's
# a third the size at the top that she is at the foot (PLACE_DEPTH), so how far she keeps off things goes by how tall she is ----------
import mountain_map as MOUNTAIN, map_check as MC
S['mountain'] = dict(folder='mountain', paint='mountain_%s', seasons=('spring', 'summer', 'fall', 'winter'), hk=MC.SIZE['mountain'], margin=(0.11, 0.047), wired=MOUNTAIN, exits=MOUNTAIN.EXITS)


# ---------- the new places (Dec 18; the plan: drafts/world-expansion-draft.md) ----------
# the Back Lane (Dec 18, traced by hand along every outline: its data in backlane_map.py, as the village's; one painting all
# year): behind the village's houses, round the old well; the graveyard at the left edge, the village's street at the right
import backlane_map as BACKLANE
S['backlane'] = dict(folder='back lane', paint='backlane_%s', seasons=('spring', 'summer', 'fall', 'winter'), one_wall=True, hk=MC.SIZE['backlane'], margin=(0.11, 0.047), wired=BACKLANE, exits=BACKLANE.EXITS)

# Bigfoot's Den (Dec 18, traced by hand: its data in den_map.py, as the swamp's): the cave floor up to his nest, a little way behind
# the raised ledges and down behind the near wall, and out under its arch to the Deeper Woods
import den_map as DEN
S['den'] = dict(folder='bigfoot den', paint='bigfoot den', seasons=None, hk=MC.SIZE['den'], margin=(0.11, 0.047), wired=DEN, exits=DEN.EXITS)

# the swamp (Dec 18, traced by hand: its data in swamp_map.py, as the Back Lane's): the bank at the left, from the dune trail;
# the boardwalk past the fish camp's shack, its dock, steps and porch; the bank at the bottom right, on toward the beach
import swamp_map as SWAMP
S['swamp'] = dict(folder='swamp', paint='swamp', seasons=None, hk=MC.SIZE['swamp'], margin=(0.11, 0.047), wired=SWAMP, exits=SWAMP.EXITS)

# Bottlenose Cove (Dec 18, traced by hand: its data in cove_map.py, as the swamp's), east of it: the trail in from there, its fork to
# the sea cave and round to the beach. Painted once by the user and tinted for each season by cove_seasons.py
import cove_map as COVE
S['cove'] = dict(folder='cove', paint='cove_%s', seasons=('spring', 'summer', 'fall', 'winter'), hk=MC.SIZE['cove'], margin=(0.11, 0.047), wired=COVE, exits=COVE.EXITS, one_wall=True)
# ---------- Bayside Park (Dec 26: its data in bayside_map.py) ----------
import bayside_map as BAYSIDE
S['bayside'] = dict(folder='bayside', paint='bayside', seasons=None, hk=MC.SIZE['bayside'], margin=(0.11, 0.047), wired=BAYSIDE, exits=BAYSIDE.EXITS)


# ---------- the old orchard (Jan 1, 2027: its data in orchard_map.py; asleep and woken, everything cut from each painting) ----------
import orchard_map as ORCHARD
S['orchard'] = dict(folder='orchard', paint='orchard_%s', seasons=ORCHARD.TAGS, one_wall=True, hk=MC.SIZE['orchard'], margin=(0.13, 0.05), wired=ORCHARD, exits=ORCHARD.EXITS)


# the story's four dungeons (Dec 24): traced by hand as the den was, a file a dungeon with a class of tables for each place
# (dungeon_places.py's Map says what's in one); a place not traced yet isn't here
import dungeon_places as DP, importlib
for _m in ('well_map', 'ship_map', 'catacombs_map', 'roots_map', 'cave_map', 'empty_house_map'):
    if not os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), _m + '.py')): continue
    for _k, _t in importlib.import_module(_m).MAPS.items():
        S[_k] = dict(folder=DP.PLACES[_k][1], paint=DP.PLACES[_k][2], seasons=None, hk=MC.SIZE[_k], margin=getattr(_t, 'MARGIN', (0.11, 0.047)), wired=_t, exits=_t.EXITS)


# ---------- Gerald's house (Dec 31: its data in cabin_map.py) ----------
import cabin_map as _cabin
import homes_map as _homes          # (and the seven homes, the same)
for _k, _t in _homes.MAPS.items(): S[_k] = dict(folder=_homes.HOMES[_k][1], paint=_homes.HOMES[_k][1], seasons=None, hk=MC.SIZE[_k], margin=_t.MARGIN, wired=_t, exits=_t.EXITS)
S['cabin'] = dict(folder='cabin', paint='cabin', seasons=None, hk=MC.SIZE['cabin'], margin=_cabin.Cabin.MARGIN, wired=_cabin.Cabin, exits=_cabin.Cabin.EXITS)


# ---------- the rooms: their walls and near wall are room_maps.py's; only the furniture is cut here, each piece its own ----------
# (sides: where the west and east walls meet the floor, as x at each y, and how far in from there she keeps: the
#  user's own distance, measured in their boutique's southeast corner (Dec 16); she could walk a little up them;
#  block: what its walls had missed; arch: the church's doorway, whose front layer had a ragged top)
SIDES = {'shop': ([(400, 240), (618, 161), (822, 87)], [(400, 785), (616, 861), (822, 934)], 32),
         'church': ([(440, 219), (499, 196), (624, 147), (826, 87)], [(440, 808), (502, 830), (620, 872), (826, 935)], 29)}
for k, b, arch in (('cafe', [], None), ('bar', [], None), ('music', [[(806, 730), (940, 730), (940, 822), (846, 822)]], None), ('clinic', [], None), ('fishshop', [[(163, 530), (192, 524), (236, 486), (238, 505), (208, 598), (170, 598)]], None),
                   ('church', [], [(409, 840), (410, 824), (414, 808), (428, 786), (440, 770), (454, 759), (486, 742), (512, 733), (538, 742), (570, 760), (586, 773), (598, 786), (610, 806), (615, 824), (616, 840)])):
    S[k] = dict(folder=k, paint=k, seasons=None, room=True, solid=RC.ROOMS[k], block=b, arch=arch, rods=RC.RODS.get(k, {}), gaps=RC.GAPS.get(k, {}), sides=SIDES['church' if k == 'church' else 'shop'])


def settled(a, polys, band=2, thin=False):
    """a traced outline settled onto the thing's own dark line, its moss and all"""
    m = poly(a, polys).astype(np.uint8)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * band + 1,) * 2)
    o = cut(a, cv2.dilate(m, k) > 0, cv2.erode(m, np.ones((5, 5), np.uint8)) > 0, m > 0)
    if thin:                  # (what's too thin for that, a rod, a neck, a lamp's arm: kept as traced, but for bright specks)
        o |= tidy((m > 0) & ~(cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)) > 0), 25) & (PM.gray(a) < 135)
    return cv2.morphologyEx(o.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)) > 0


def lengths(m, base, name):
    """a slanted wall's mask in lengths, each with its own foot: [(name, foot, mask)]"""
    out = []
    for i, ((xa, ya), (xb, yb)) in enumerate(zip(base, base[1:])):
        p = np.zeros_like(m); x0, x1 = min(xa, xb), max(xa, xb); p[:, x0:x1 + (i == len(base) - 2)] = m[:, x0:x1 + (i == len(base) - 2)]
        out.append(('%s.%d' % (name, i + 1), (ya + yb) / 2, p))
    return out


def rod(a, p, q, w=(1.3, 2.6)):
    """a fishing rod: the dark line painted from its tip p to its foot q, w px to either side of its middle there and there, whole"""
    (x0, y0), (x1, y1) = p, q; g = PM.gray(a).astype(np.float32); X = np.arange(g.shape[1]); ys = np.arange(y0, y1 + 1); off = np.arange(-3.5, 3.51, .25); at = lambda y: ((y - y0) / (y1 - y0), w[0] + (w[1] - w[0]) * (y - y0) / (y1 - y0)); C = []
    for y in ys:
        t, r = at(y); xc = x0 + (x1 - x0) * t + off; v = lambda x: np.interp(x, X, g[y])
        C.append(np.mean([v(xc + k * r) for k in (-.8, -.4, 0, .4, .8)], 0) + (v(xc - r * .85) + v(xc + r * .85)) / 2 - (v(xc - r - 1.5) + v(xc + r + 1.5)) / 2)
    D = np.array(C); B = np.zeros(D.shape, int); pen = np.abs(off[:, None] - off[None]) * 24; pen[pen > 12] = 1e9
    for i in range(1, len(ys)): M = D[i - 1][None] + pen; B[i] = M.argmin(1); D[i] += M.min(1)
    j = int(D[-1].argmin()); P = []
    for i in range(len(ys) - 1, -1, -1): P.append(off[j]); j = B[i][j]
    P = cv2.GaussianBlur(np.array(P[::-1], np.float32)[:, None], (1, 21), 5)[:, 0]; m = np.zeros(g.shape, bool)
    for y, o in zip(ys, P): t, r = at(y); m[y] = np.abs(X - (x0 + (x1 - x0) * t + o)) <= r
    return m


SHEER = (18, 205, 34)       # a net's own solidity (of 255): between its cords, a cord at most, and how much darker than what's round it a cord is


def seen_through(a, m, G, sheer=None):
    """a piece less what's seen through it (room_cuts.py's GAPS); a net's solidity goes into sheer"""
    if not G: return m
    V = PM.gray(a).astype(np.float32); m = m.copy(); H, W = m.shape
    for kind, ps in G.items():
        if kind == 'hole':          # (each pixel whose middle is inside)
            for q in ps:
                c = np.array(q, np.float32).reshape(-1, 1, 2); x0, y0 = np.floor(c.min(0)[0]).astype(int); x1, y1 = np.ceil(c.max(0)[0]).astype(int)
                for y in range(y0, y1 + 1):
                    for x in range(x0, x1 + 1):
                        if cv2.pointPolygonTest(c, (x + .5, y + .5), False) >= 0: m[y, x] = False
            continue
        p = poly(a, ps)
        if kind == 'mesh':
            m |= p; k = np.clip((cv2.dilate(cv2.GaussianBlur(V, (3, 3), 0), np.ones((5, 5), np.uint8)) - V) / SHEER[2], 0, 1)
            if sheer is not None: sheer[p] = (SHEER[0] + (SHEER[1] - SHEER[0]) * k[p]).astype(np.uint8)
            continue
        m &= ~p
    return m


def rigid(a, D):
    """what's the same all year: [(name, foot, mask)]"""
    L = [(k, f, settled(a, ps, thin=bool(D.get('room')))) for k, (f, ps) in D.get('solid', {}).items()]
    L = [(k, f, np.any([m] + [rod(a, p, q) for p, q in D.get('rods', {}).get(k, [])], 0)) for k, f, m in L]
    L = [(k, f, seen_through(a, m, D.get('gaps', {}).get(k), D.get('sheer'))) for k, f, m in L]
    L = [q for k, f, m in L for q in ([(k, f, m)] if not isinstance(f, list) else [('%s.%d' % (k, i + 1), y, m & (np.arange(m.shape[1]) >= x) & (np.arange(m.shape[1]) < (f[i + 1][0] if i + 1 < len(f) else m.shape[1]))) for i, (x, y) in enumerate(f)])]      # (a slanted thing's foot along it: [(from x, foot), ...])
    for k, (pg, base) in D.get('strip', {}).items(): L += lengths(settled(a, [pg]), base, k)
    return L


def on_floor(a, reach, sure, gap=45):
    """a small thing standing on even ground (a chair, a pot, a crate on paving): inside its outline, what clearly isn't the
    floor, the floor's colour read from round the outline's edge (its median in Lab), smoothed so a mortar line or a
    crack isn't taken for it; joined to what's surely it, so loose specks are left out (the user, Dec 18: paving between
    a chair's legs had come with it and popped up in front of her)"""
    r = poly(a, [reach]).astype(np.uint8); ring = (cv2.dilate(r, np.ones((7, 7), np.uint8)) > 0) & ~(cv2.erode(r, np.ones((7, 7), np.uint8)) > 0)
    out = (cv2.dilate(r, np.ones((41, 41), np.uint8)) > 0) & ~(cv2.dilate(r, np.ones((9, 9), np.uint8)) > 0)    # (the floor just outside it)
    lab = cv2.cvtColor(cv2.medianBlur(a, 5), cv2.COLOR_BGR2LAB).astype(np.float32)
    fl = np.median(lab[ring], axis=0)                                    # (the floor's colour, round the outline's own edge)
    d = np.sqrt((((lab - fl) * np.array((0.6, 1.4, 1.4), np.float32)) ** 2).sum(-1))
    rb = r > 0; sm = poly(a, sure) if sure else np.zeros_like(rb)
    ys, xs = np.nonzero(rb); y0, y1, x0, x1 = max(0, ys.min() - 20), ys.max() + 21, max(0, xs.min() - 20), xs.max() + 21; S2 = (slice(y0, y1), slice(x0, x1))
    g = np.full(rb[S2].shape, cv2.GC_BGD, np.uint8); g[rb[S2]] = cv2.GC_PR_BGD
    g[(rb & (d > gap))[S2]] = cv2.GC_PR_FGD                             # (clearly off the floor's colour: likely it)
    g[(rb & (d < gap * 0.35) & ~sm)[S2]] = cv2.GC_BGD                     # (clearly the floor: never it)
    g[(rb & sm)[S2]] = cv2.GC_FGD                                         # (what's surely it)
    cv2.grabCut(np.ascontiguousarray(a[S2]), g, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK)
    m = np.zeros(rb.shape, bool); m[S2] = (g == cv2.GC_FGD) | (g == cv2.GC_PR_FGD)
    m |= (d > gap) & rb                                                   # (and all that's clearly not the floor: its legs, its outline)
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)) > 0
    return tidy(m & rb, 30)


def weep(pics, y, box, stem, fronds, tree, ground, wide=27, thr=0.55):
    """hanging fronds in a painting that comes in several seasons, its seasons lined up to the pixel: (which of `box` is the tree, box). Found at
    twice the painting's size, `wide` px round each frond's stroke and anywhere above the shortest frond"""
    import hashlib, pickle; key = hashlib.md5(repr((box, fronds, tree, ground, wide, thr, len(pics), 1)).encode()).hexdigest(); f = os.path.join(LC.KEEP, key + '.weep.pkl')
    if os.path.exists(f): return pickle.load(open(f, 'rb'))
    from sklearn.ensemble import RandomForestClassifier
    x0, y0, x1, y1 = box; K = 2; pad = 10; sh = ((y1 - y0) * K, (x1 - x0) * K); at = lambda p: np.round((np.array(p, float) - [x0, y0] + .5) * K).astype(np.int32)
    yes, no, near = (np.zeros(sh, np.uint8) for _ in range(3)); near[:(385 - y0) * K] = 1
    for l in fronds: cv2.polylines(yes, [at(l)], False, 1, 4); cv2.polylines(near, [at(l)], False, 1, wide * K)
    for g in tree: cv2.fillPoly(yes, [at(g)], 1)
    for g in ground: cv2.fillPoly(no, [at(g)], 1)
    F = []; c = slice(pad * K, -pad * K)
    for pic in pics:
        L = cv2.cvtColor(cv2.resize(pic()[y0 - pad:y1 + pad, x0 - pad:x1 + pad], None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC), cv2.COLOR_BGR2LAB).astype(np.float32); B = lambda s: cv2.GaussianBlur(L, (0, 0), s)
        F += [B(.8)[c, c], B(2.4)[c, c], (B(1) - B(9))[c, c]]
    F = np.concatenate(F, 2); q = F.reshape(-1, F.shape[2]); r = np.random.default_rng(1); some = lambda m: (lambda i: r.choice(i, min(len(i), 14000), False))(np.flatnonzero(m)); i, j = some(yes), some((no > 0) & (yes == 0))
    T = RandomForestClassifier(80, min_samples_leaf=4, n_jobs=2, random_state=1).fit(np.vstack([q[i], q[j]]), np.r_[np.ones(len(i)), np.zeros(len(j))])
    m = ((T.predict_proba(q)[:, 1].reshape(sh) > thr) & (near > 0)).astype(np.float32); m = cv2.resize(m, (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA) > .5
    os.makedirs(LC.KEEP, exist_ok=True); pickle.dump((m, box), open(f, 'wb')); return m, box


def leafy(a, D, season):
    L = []
    for k, (f, reach, sure) in D.get('leaves', {}).items():
        r = poly(a, [reach])
        if season == 'winter' and k in D.get('bare', ()):            # (no leaves: just what's dark in reach, against the snow)
            lim, n = D['bare'][k]; m = tidy((PM.gray(a) < lim) & ((a[..., 2].astype(int) > a[..., 0].astype(int) + 2) | ~poly(a, D.get('behind', []))) & r | poly(a, sure[-n:]) & (PM.gray(a) < 190), 30)
        else: m = cut(a, r, poly(a, sure), poly(a, sure))
        if k in D.get('fronds', ()):         # (its hanging tips, down past where the cut stops: darker than the ground round them)
            y, stem = D['fronds'][k]; V = PM.gray(a); bg = cv2.GaussianBlur(V, (0, 0), 9); stem = poly(a, [stem])
            tip = (V < bg - (9 if season != 'winter' else 4)) & r & ~stem; tip = cv2.morphologyEx(tip.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)) > 0; tip[:y] = False
            m[y:] &= stem[y:]; m = tidy(m | tip & (cv2.dilate(m.astype(np.uint8), np.ones((181, 5), np.uint8)) > 0), 60)
            n, lab = cv2.connectedComponents(cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8))); m &= lab == np.bincount(lab[m]).argmax()     # (and no loose shadows on the grass)
        if k in D.get('weep', ()):          # (a willow: its fronds down past where the cut stops, and the lawn between them left out)
            w = D['weep'][k]; g, (x0, y0, x1, y1) = weep([partial(cv2.imread, TP.find_map(D['paint'] % x)) for x in D['seasons']], **w); y = w['y']; q = np.zeros_like(m); q[y0:y1, x0:x1] = g; stem = poly(a, [w['stem']])
            trunk = D.setdefault('trunk', {}).setdefault(k, m & stem)         # (its trunk's the same all year: the first season's cut of it)
            m[y:] = trunk[y:]; m[y:] |= q[y:]; m[y0:y, x0:300] |= q[y0:y, x0:300]; m = tidy(m, 40)
            n, lab = cv2.connectedComponents(cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8))); m &= lab == np.bincount(lab[m]).argmax()
        L.append((k, f, m))
    for k, (f, reach, sure) in D.get('things', {}).items(): L.append((k, f, on_floor(a, reach, sure)))
    return along(L)


def along(L):
    """a long slanted thing (a fence, a wall) whose foot is given as [(from x, foot), ...]: cut into pieces at those x, each
    standing on its own foot"""
    out = []
    for k, f, m in L:
        if not isinstance(f, (list, tuple)): out.append((k, f, m)); continue
        for i, (x0, fo) in enumerate(f):
            x1 = f[i + 1][0] if i + 1 < len(f) else m.shape[1]; p = np.zeros_like(m); p[:, x0:x1] = m[:, x0:x1]
            out.append(('%s.%d' % (k, i + 1), fo, p))
    return out


def dirt(a, Dd):
    """a trail found by its colour (the user, Dec 18: the painted dirt, exactly): its tan, inside a wide corridor along it,
    smoothed, the pieces joined to the biggest kept"""
    b = cv2.medianBlur(a, 7); hsv = cv2.cvtColor(b, cv2.COLOR_BGR2HSV).astype(int); h, s_, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    (h0, h1), (s0, s1), v0 = Dd['h'], Dd['s'], Dd['v']
    m = (h >= h0) & (h <= h1) & (s_ >= s0) & (s_ <= s1) & (v >= v0) & poly(a, Dd['within'])
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8)) > 0
    n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), connectivity=8)
    return lab == 1 + int(st[1:, 4].argmax()) if n > 1 else m


def walls(a, D):
    H, W = a.shape[:2]; walk = poly(a, D['open'])
    if 'dirt' in D: walk |= dirt(a, D['dirt'])
    foot = list(D.get('foot', [])) + [[l, f, r, (l[0] + r[0] - f[0], l[1] + r[1] - f[1])] for l, f, r in D.get('stones', [])]
    m = RM.shapes(H, W, foot, 0)
    m = cv2.dilate(m.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * RM.FOOT_X + 1, 2 * RM.FOOT_Y + 1))) > 0
    walk = RM.no_squeeze(PM.finish(walk & ~m, 2, 7), D['hk'])
    for p in D['exits'].values(): walk |= poly(a, [p]) & poly(a, D['open']) & ~m
    n, lab, st, _ = cv2.connectedComponentsWithStats(walk.astype(np.uint8), connectivity=4)      # (nowhere she couldn't get to)
    return lab == 1 + int(st[1:, 4].argmax())


def room(key, D, a, d):
    """a room's furniture, piece by piece, and the little put right in its walls and doorway"""
    chk = sys.argv[sys.argv.index('--check') + 1] if '--check' in sys.argv else None; put = lambda n, im: TM.write(os.path.join(d, n), im, '(before scene_maps)')
    D['sheer'] = np.full(a.shape[:2], 255, np.uint8); L = sorted(rigid(a, D), key=lambda p: p[1]); grp = np.zeros(a.shape[:2], np.uint8)
    for i, (k, f, m) in enumerate(L): grp[m] = i + 1
    if chk: red = np.zeros_like(a); red[:] = (0, 0, 200); red[grp > 0] = a[grp > 0]; cv2.imwrite(os.path.join(chk, key + '_cut.png'), red)
    if '--write' not in sys.argv: return
    if put(key + '_props.png', np.dstack([a, np.where(grp > 0, 255, 0).astype(np.uint8)])):
        cv2.imwrite(os.path.join(d, key + '_props_groups.png'), grp)
        if (D['sheer'] < 255).any(): cv2.imwrite(os.path.join(d, key + '_props_sheer.png'), D['sheer'])          # (nets: how solid each pixel is)
        with open(os.path.join(d, key + '_props.json'), 'w', encoding='utf-8') as fh: json.dump({'splits': [], 'groups': {str(i + 1): float(f) for i, (k, f, m) in enumerate(L)}}, fh)
    w = cv2.imread(os.path.join(d, key + '_collision.png'), 0); H, W = w.shape
    if D['block']:
        m = poly(a, D['block']).astype(np.uint8)
        w[cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * RM.FOOT_X + 1, 2 * RM.FOOT_Y + 1))) > 0] = 0
    lo, hi, off = D['sides']; ys = np.arange(H); X = np.arange(W)[None]
    w[(X < np.interp(ys, *zip(*lo))[:, None] + off) | (X > np.interp(ys, *zip(*hi))[:, None] - off)] = 0
    walk = RM.no_squeeze(w > 127, 135)
    n, lab, st, _ = cv2.connectedComponentsWithStats(walk.astype(np.uint8), connectivity=4)
    put(key + '_collision.png', np.where(lab == 1 + int(st[1:, 4].argmax()), 255, 0).astype(np.uint8))
    if D['arch']:
        f = cv2.imread(os.path.join(d, key + '_front.png'), cv2.IMREAD_UNCHANGED); m = settled(a, [D['arch']]); y = 822
        f[:y, :, 3] = np.where(m[:y], 255, 0); put(key + '_front.png', f)


# ---------- a place cut along its painted outlines (Dec 18, 2026: the village; `wired`) ----------
# its data file has, in the painting's own px:
#   LEAF         (if its seasons line up) leafy things, cut by leafcut.py from all the seasons at once: name: dict(foot, reach, sure, ...)
#   WIRE         each thing she can be behind: name: (foot, outlines, holes), traced round it and cut by livewire.py; its foot is
#                the middle of its base, or [(from x, foot), ...] along a slanted one
#   SEASON       what's drawn otherwise in a season ({season: {name: (foot, outlines, holes), None where it's gone, or the first
#                season's cut with some changed: {'add': outlines, 'holes': their holes, 'off': polygons taken away}}})
#   PLANTS       leaves and grass standing up over sand: name: (foot, how far out they could be, what's surely them, the least px of a piece)
#   INK          a thin dry plant: name: (foot, round it, the least px of a piece), found by its brown against the grass
#   BARE         trees with no leaves in winter: just their trunk and branches then
#   BASE         what each thing stands on, its whole footprint as it'd be seen through it: all that's blocked (BASE_SEASON)
#   OPEN, EXITS  the ground, hidden or not, and the ways out
#   BACK         (for map_check.py) what's behind everything and never drawn over her: (its foot, its outline)
def bare(a, c, hide, least=0, dark=0):
    """a bare tree's branches and trunk inside where its leaves were: darker than the snow round them, or bark (no blue in it);
    all in one piece, or with every bit in there of so many px (least)"""
    H, W = a.shape[:2]; x0, y0, x1, y1 = max(0, c.x - 40), max(0, c.y - 40), min(W, c.x + c.m.shape[1] + 40), min(H, c.y + c.m.shape[0] + 40); s = (slice(y0, y1), slice(x0, x1))
    a = a[s]; m = c.full((H, W))[s]
    for h in hide: m &= ~h.full((H, W))[s]
    V = LW.grey(a); bg = LW.grey(cv2.GaussianBlur(cv2.medianBlur(a, 5), (0, 0), 14)); r = cv2.dilate(m.astype(np.uint8), np.ones((61, 61), np.uint8)) > 0
    for h in hide: r &= ~h.full((H, W))[s]
    b, rd = a[..., 0].astype(int), a[..., 2].astype(int); bark = (rd > b + 2) & (V < 150)
    bark[:max(0, dark - y0)] = False             # (above here there's rock and dirt behind it as brown as it is: only what's darker than they are)
    d = ((V < bg - 34) & (V < 120) | (V < 75) | bark) & r
    d = cv2.morphologyEx(cv2.morphologyEx(d.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(d, connectivity=8)
    if least: return LW.Cut(np.isin(lab, [i for i in range(1, n) if st[i, 4] >= least and (m & (lab == i)).sum() > st[i, 4] * 0.5] + [1 + int(st[1:, 4].argmax())]), x0, y0)
    return LW.Cut(lab == 1 + int(st[1:, 4].argmax()), x0, y0)


def inked(a, pg, least):
    """a thin dry plant on grass: what's browner than the grass round it, or much darker, in pieces of so many px, the gaps between left open"""
    P = np.array(pg); x0, y0 = P.min(0) - 40; x1, y1 = P.max(0) + 40; b = a[y0:y1, x0:x1]; r = poly(b, [[(x - x0, y - y0) for x, y in pg]])
    V = LW.grey(b); bg = LW.grey(cv2.medianBlur(b, 61)); brown = (b[..., 2].astype(int) > b[..., 1].astype(int) - 4) & (V < bg - 8); m = cv2.morphologyEx(((brown | (V < bg - 32)) & r).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8); return LW.Cut(np.isin(lab, [i for i in range(1, n) if st[i, 4] >= least]), int(x0), int(y0))


def planted(a, reach, sure, least):
    """leaves and grass standing up over sand: what's greener than sand is, or much darker, or a flower's orange, in pieces of so many
    px, with what's surely the plant; the sand seen between its leaves left out"""
    P = np.array(reach); x0, y0 = np.maximum(P.min(0) - 4, 0); x1, y1 = P.max(0) + 4; b = a[y0:y1, x0:x1].astype(int); off = lambda pg: [(x - x0, y - y0) for x, y in pg]; r = poly(b.astype(np.uint8), [off(reach)])
    B, G, R = b[..., 0], b[..., 1], b[..., 2]; V = LW.grey(a[y0:y1, x0:x1]); m = ((G > R - 12) & (B < G - 14) & (V < 188) | (V < 112) | ((R - B > 95) & (G < R - 45) & (V < 190))) & r; m |= (cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & (V < 160) & r
    m |= poly(b.astype(np.uint8), [off(p) for p in sure]); n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), connectivity=8); m = np.isin(lab, [i for i in range(1, n) if st[i, 4] >= least])
    n, lab, st, _ = cv2.connectedComponentsWithStats((~m).astype(np.uint8), connectivity=4); m |= np.isin(lab, [i for i in range(1, n) if st[i, 4] < 30])
    return LW.Cut(m, int(x0), int(y0))


def wired_props(D, pic, season):
    """[(name, foot, Cut)], a slanted one in pieces; the line art's the same all year, so they're cut from the first season's"""
    W = D['wired']; a0, a = None, pic(season); done = D.setdefault('cut', {}); ov = W.SEASON.get(season, {}); L = {}
    for n in list(W.WIRE) + [k for k in ov if k not in W.WIRE]:
        if n in ov:
            if ov[n] and not isinstance(ov[n], dict): f, o, h = ov[n]; L[n] = (f, LW.wire(a, o, h))
            if not isinstance(ov[n], dict): continue
        f, o, h = W.WIRE[n]
        if n not in done: a0 = pic((D['seasons'] or (None,))[0]) if a0 is None else a0; done[n] = LW.wire(a0, o, h, grow=W.GROW.get(n, 4))
        c = done[n]
        if n in ov:           # (the same thing with some of it gone and something more on it)
            m = c.full(a.shape[:2]) & ~poly(a, ov[n].get('off', []))
            if ov[n].get('add'): m |= LW.wire(a, ov[n]['add'], ov[n].get('holes', ())).full(a.shape[:2])
            c = LW.Cut(m)
        L[n] = (f, c)
    for n, k in getattr(W, 'LEAF', {}).items():
        if n in ov: continue
        if n not in done: k = dict(k); k.pop('foot'); done[n] = LC.leaf([partial(pic, x) for x in D['seasons']], **k)
        L[n] = (W.LEAF[n]['foot'], done[n])
    for n, (f, pg, least) in getattr(W, 'INK', {}).items(): L[n] = (f, inked(a, pg, least))
    for n, (f, cut_) in getattr(W, 'EACH', {}).items(): L[n] = (f, cut_(a, season))          # (cut afresh from every painting: the orchard's)
    for n, (f, reach, sure, least) in getattr(W, 'PLANTS', {}).items():
        if n not in done: a0 = pic((D['seasons'] or (None,))[0]) if a0 is None else a0; done[n] = planted(a0, reach, sure, least)
        L[n] = (f, done[n])
    for n, (f, cut_) in getattr(W, 'CUTS', {}).items():          # (cut by a function of its own: name: (foot, the painting -> its Cut))
        if n not in done: done[n] = cut_(a)
        L[n] = (f, done[n])
    for n, k in {**dict.fromkeys(getattr(W, 'CLEAN', {})), **dict.fromkeys(getattr(W, 'TRIM', {}))}.items():     # (by hand, exactly: TRIM name: (what's taken out, what's put in); CLEAN name: nubs thinner than so many px gone)
        if n not in L: continue
        if (n, 'trim') not in done:
            off, add = getattr(W, 'TRIM', {}).get(n, ((), ())); m = L[n][1].full(a.shape[:2]); m = m & ~poly(a, off) if off else m; m = m | poly(a, add) if add else m; q = getattr(W, 'CLEAN', {}).get(n)
            if q: m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (q, q))) > 0
            done[(n, 'trim')] = LW.Cut(m)
        L[n] = (L[n][0], done[(n, 'trim')])
    if season == 'winter':
        for n in W.BARE:         # (BARE_CUT: what's seen between its twigs that isn't it; TRUNK: surely it)
            c = bare(a, L[n][1], [L[k][1] for k in W.BARE_OFF.get(n, ())], getattr(W, 'BARE_LEAST', {}).get(n, 0), getattr(W, 'BARE_DARK', {}).get(n, 0)); no, yes = getattr(W, 'BARE_CUT', {}).get(n), getattr(W, 'TRUNK', {}).get(n)
            if no or yes: c = LW.Cut(c.full(a.shape[:2]) & ~poly(a, no or []) | poly(a, yes or []))
            L[n] = (L[n][0], c)
    out = []
    for n, (f, c) in L.items():
        if not isinstance(f, (list, tuple)): out.append((n, f, c)); continue
        for i, (x0, fo) in enumerate(f): out.append(('%s.%d' % (n, i + 1), fo, c.columns(x0, f[i + 1][0] if i + 1 < len(f) else 1 << 20)))
    return out


def skirts(ms, grp, walk, h, W, path):
    """what of everything standing there is below its foot (the props stop at theirs), for the build to lay over her shadow on the ground, under
    everyone (map_edit.py's assets, Dec 23): behind a wall or a trunk her shadow showed on the strip at its bottom. ms: whole masks (or Cuts);
    walk: where her feet can go, never covered; h: her height in the painting's px (or by y)"""
    H, Wd = grp.shape; m = np.zeros((H, Wd), bool)
    for c in ms:
        if isinstance(c, LW.Cut): m[c.box] |= c.m
        else: m |= c
    k = 4 if max(H, Wd) > 2000 else 2; w = cv2.resize(walk.astype(np.uint8), (Wd // k, H // k), interpolation=cv2.INTER_NEAREST); near = np.zeros_like(w)       # (as far as a shadow of hers falls)
    for y in range(0, H // k, 16):
        r = max(3, int((h(y * k) if callable(h) else h) * .5 / k)); a = max(0, y - r - 2); near[y:y + 16] = cv2.dilate(w[a:y + 18 + r], np.ones((2 * r + 1,) * 2, np.uint8))[y - a:y - a + 16]
    dn = max(1, round(3 * Wd / W)); step = walk.copy(); step[dn:] |= walk[:-dn]                    # (her boots are drawn 3 world px below where she's tested)
    m &= (grp == 0) & ~step & (cv2.resize(near, (Wd, H), interpolation=cv2.INTER_NEAREST) > 0)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), connectivity=8); m = np.isin(lab, [i for i in range(1, n) if st[i, 4] >= 12 * k])
    cv2.imwrite(path, m.astype(np.uint8) * 255); print('  ', os.path.basename(path), '%.2f%%' % (m.mean() * 100))


def footprints(D, season):
    W = D['wired']; B = dict(W.BASE); B.update(W.BASE_SEASON.get(season, {}))
    return {k: b for k, b in B.items() if b}


def over_edge(drop, hk):
    """where her boots would be over an edge (DROP: water, a bank's face, the front of a deck): as far as they come as she walks and runs (measured on her sheets,
    overnight/boots.py, Dec 26; in her heights: a stride's toe .28 out, facing us or away .1 across and .14 down)"""
    H, W = drop.shape; m = drop.astype(np.uint8); out = np.zeros((H, W), bool); P = 90
    for y in range(0, H, 128):
        h = hk(y + 64) if callable(hk) else hk; a, b = max(0, y - P), min(H, y + 128 + P); s = m[a:b]; w, v, up, dn = round(.28 * h), round(.1 * h), round(.016 * h), round(.137 * h)
        n = cv2.dilate(s, np.ones((up + dn + 1, 2 * v + 1), np.uint8), anchor=(v, up)); n |= cv2.dilate(s, np.ones((21, 2 * w + 1), np.uint8), anchor=(w, 6))
        out[y:y + 128] = n[y - a:y - a + 128] > 0
    return out


def wired_walls(D, shape, season):
    """the ground less what stands on it, her feet kept a little off both"""
    H, W = shape; done = D.setdefault('walls', {}); key = repr(sorted(footprints(D, season).items()))      # (the same in most seasons)
    if key in done: return done[key]
    ground = poly(np.zeros(shape, np.uint8), D['wired'].OPEN); stands = RM.shapes(H, W, list(footprints(D, season).values()), 0)
    mx, my = D['margin']; no = (~ground | (stands > 0)).astype(np.uint8)
    off = lambda m, x, y: ~(cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * x + 1, 2 * y + 1)), borderType=cv2.BORDER_CONSTANT, borderValue=0) > 0)
    if callable(D['hk']):           # (a place she's smaller at the top of: the margin a share of her height there, strip by strip)
        out = np.zeros(shape, bool); P = 150
        for y in range(0, H, 64):
            h = D['hk'](y + 32); a, b = max(0, y - P), min(H, y + 64 + P); w = off(no[a:b], round(mx * h), max(3, round(my * h)))
            out[y:y + 64] = RM.no_squeeze(PM.finish(w, 4, 15), h)[y - a:y - a + 64]
        walk = PM.finish(out, 3, 9)
    else: walk = RM.no_squeeze(PM.finish(off(no, mx, my), 4, 15), D['hk'])
    if getattr(D['wired'], 'DROP', None): walk = PM.finish(walk & ~over_edge(poly(np.zeros(shape, np.uint8), D['wired'].DROP), D['hk']), 4, 9)
    n, lab, st, _ = cv2.connectedComponentsWithStats(walk.astype(np.uint8), connectivity=4)      # (nowhere she couldn't get to)
    done[key] = lab == 1 + int(st[1:, 4].argmax()); return done[key]


def wired(key, D, ss, pic, d):
    import map_check as MC, new_places as NP, map_edit as ME
    chk = sys.argv[sys.argv.index('--check') + 1] if '--check' in sys.argv else None; wr = '--write' in sys.argv; put = lambda n, im: TM.write(os.path.join(d, n), im, '(before scene_maps)')
    COL = dict(NP.COL, town=(237, 28, 36), church=(200, 191, 231), clinic=(181, 230, 29)); t = pic((D['seasons'] or (None,))[0]).copy()
    for dest, p in D['exits'].items(): r, g, b = COL[dest.split('#')[0]]; cv2.fillPoly(t, [np.array(p, np.int32)], (b, g, r))
    if wr: put(key + '_transitions.png', t)
    for s in ss:
        a = pic(s); walk = wired_walls(D, a.shape[:2], s); tag = '%s_%s' % (key, s) if s else key        # (a place with one painting: no season in its files' names)
        if wr and not (D.get('one_wall') and s != ss[0]): put((key if D.get('one_wall') else tag) + '_collision.png', np.where(walk, 255, 0).astype(np.uint8))
        if '--walls-only' in sys.argv: continue
        L = wired_props(D, pic, s); whole = [m for n, f, m in L] + [poly(a, [g]) for g in getattr(D['wired'], 'LEGS', [])]; L = [(n, f, m.above(int(f) + 1)) for n, f, m in L]      # (a prop stops at its foot)
        keep = MC.needed(L, walk, key)      # (only what she can stand behind; and a KEEP, what somebody else stands behind)
        keep = sorted(set(keep) | {i for i, q in enumerate(L) if q[0] in getattr(D['wired'], 'KEEP', ())})
        bad = MC.check(L, keep, walk, footprints(D, s), D['wired'].BACK, key); print(s, 'open %.1f%%' % (walk.mean() * 100), len(keep), 'props,', 'left out:', ', '.join(n for i, (n, f, m) in enumerate(L) if i not in keep))
        for b in bad: print('  !', b)
        L = sorted([L[i] for i in keep], key=lambda p: p[1]); grp = np.zeros(a.shape[:2], np.uint8)
        for i, (n, f, m) in enumerate(L): grp[m.box][m.m] = i + 1
        if chk: np.savez_compressed(os.path.join(chk, tag + '.npz'), walk=walk, grp=grp, names=np.array([n for n, f, m in L]), feet=np.array([float(f) for n, f, m in L]))
        name = tag + '_props'; sk = os.path.join(d if wr else chk or d, name + '_skirts.png')
        if getattr(D['wired'], 'SHEER', None): cv2.imwrite(os.path.join(d if wr else chk or d, name + '_sheer.png'), D['wired'].SHEER(a, s))          # (how solid each px is: its chicken wire)
        if (wr and not bad) or chk or '--skirts' in sys.argv: skirts(whole, grp, walk, D['hk'], ME.AREAS[key]['game']['w'], sk)
        if '--skirts' in sys.argv: continue
        if wr and not bad and put(name + '.png', np.dstack([a, np.where(grp > 0, 255, 0).astype(np.uint8)])):
            cv2.imwrite(os.path.join(d, name + '_groups.png'), grp)
            with open(os.path.join(d, name + '.json'), 'w', encoding='utf-8') as fh: json.dump({'splits': [], 'groups': {str(i + 1): float(f) for i, (n, f, m) in enumerate(L)}}, fh)


def build(key):
    import new_places as NP, map_edit as ME
    if key in ('forest', 'deepwoods'): return print(key, 'is made by carry_seasons.py now (Dec 25): its painting is three times the size it was traced at')
    D = S[key]; ss = D['seasons'] or (None,)
    if '--season' in sys.argv: ss = tuple(sys.argv[sys.argv.index('--season') + 1].split(','))          # (just one season's props, for a check)
    pic = lambda s: cv2.imread(TP.find_map(D['paint'] % s if s else D['paint']))
    a = pic(ss[0]); d = os.path.dirname(TP.find_map(D['paint'] % ss[0] if ss[0] else D['paint']))
    if D.get('room'): return room(key, D, a, d)
    if D.get('wired'): return wired(key, D, ss, pic, d)
    walk = walls(a, D); still = rigid(a, D); chk = sys.argv[sys.argv.index('--check') + 1] if '--check' in sys.argv else None
    t = a.copy()
    COL = dict(NP.COL, town=(237, 28, 36), church=(200, 191, 231), clinic=(181, 230, 29))
    for dest, p in D['exits'].items(): r, g, b = COL[dest.split('#')[0]]; cv2.fillPoly(t, [np.array(p, np.int32)], (b, g, r))
    if chk:
        o = a.copy(); o[~walk] = (o[~walk] * 0.55 + np.array((0, 0, 255)) * 0.45).astype(np.uint8)
        for p in D['exits'].values(): cv2.polylines(o, [np.array(p, np.int32)], True, (0, 255, 255), 2)
        cv2.imwrite(os.path.join(chk, key + '_walls.png'), o); print(key, 'open %.1f%%' % (walk.mean() * 100))
    wr = '--write' in sys.argv; put = lambda n, im: TM.write(os.path.join(d, n), im, '(before scene_maps)')
    one = '%s_%s_collision.png' % (key, ss[0]) if D.get('seasonal_walls') else key + '_collision.png'
    if wr and D.get('clear_front') and os.path.exists(os.path.join(d, key + '_front.png')): put(key + '_front.png', np.zeros(a.shape[:2] + (4,), np.uint8))      # (its trees are props now)
    if wr:
        for n in (['%s_%s_collision.png' % (key, x) for x in ss] if D.get('walls_each') else [one]): put(n, np.where(walk, 255, 0).astype(np.uint8))
        put(key + '_transitions.png', t)
    if '--walls-only' in sys.argv: return           # (just the walls and ways out: no props cut)
    for s in ss:
        b = pic(s); L = sorted(still + leafy(b, D, s), key=lambda p: p[1]); grp = np.zeros(b.shape[:2], np.uint8)
        # (the user, Dec 18: a prop stops at its foot, the middle of its base, so walking along the near half of a trunk's
        #  base she's always in front of it and nothing of its roots is drawn over her: the tree feels round, not flat)
        for i, (k, f, m) in enumerate(L): m = m.copy(); m[int(f) + 1:] = False; grp[m] = i + 1
        sk = os.path.join(d if wr else chk or d, ('%s_%s_props' % (key, s) if s else key + '_props') + '_skirts.png')
        if wr or chk or '--skirts' in sys.argv: skirts([m for k, f, m in L], grp, walk, D['hk'], ME.AREAS[key]['game']['w'], sk)
        if '--skirts' in sys.argv: continue
        name = '%s_%s_props' % (key, s) if s else key + '_props'
        if chk: red = np.zeros_like(b); red[:] = (0, 0, 200); red[grp > 0] = b[grp > 0]; cv2.imwrite(os.path.join(chk, name[:-5] + 'cut.png'), red)
        if wr and put(name + '.png', np.dstack([b, np.where(grp > 0, 255, 0).astype(np.uint8)])):
            cv2.imwrite(os.path.join(d, name + '_groups.png'), grp)
            with open(os.path.join(d, name + '.json'), 'w', encoding='utf-8') as fh: json.dump({'splits': [], 'groups': {str(i + 1): float(f) for i, (k, f, m) in enumerate(L)}}, fh)


if __name__ == '__main__':
    names = [x for x in sys.argv[1:] if x in S] or list(S)
    for k in names: build(k)
    if '--write' in sys.argv and '--walls-only' not in sys.argv:        # (each foot where it puts her on the right side of its thing)
        import settle_feet
        for k in names:
            for q in (sys.argv[sys.argv.index('--season') + 1].split(',') if '--season' in sys.argv else None) or settle_feet.ME.AREAS[k]['seasons'] or [None]: settle_feet.settle(k, q, True)
        import clearance
        for k in names: clearance.run(k, None, True)          # (and room between her and things: the user, Dec 23)
