#!/usr/bin/env python3
"""The rooms' walls, ways out and front layers, the beach's way (Dec 13, 2026):
python tools/room_maps.py [rooms] [--check] [--write]

For each room (the shops, the bar, the church, the clinic) and Kaitlyn's house:
  - the near wall and its door go in the front layer: everything from the wall's top edge down,
    and the door's arch, each found on the painting's own outline (`fit_wall`: the wall's top
    edge as one straight line; the arch's top edge column by column, starting from the shape
    given); she walks into the doorway behind them, her feet stopping just above the knob, and the
    way out is there (DOOR's `knob`)
  - a counter's top half goes in front (`counter`: its outline, cut at its middle `cut`), so its
    keeper's feet, behind it, are hidden; her height (HK) is blocked below that (and half her width
    to each side), so walking up to it her head never goes behind it
  - furniture is blocked over all of its picture (`block`: a box round each piece or group, its
    corners rounded) and half her width to each side, so she's never drawn over a chair or table
    that's in front of her
  - smooth edges, nothing to snag on (place_maps.finish)
--check writes overlays and pictures of her standing at the edges to KGS_CHECK (tools/_check).
--write writes <room>_collision.png, <room>_transitions.png, <room>_front.png and <room>_props.png
(kept if it's there: --force-props) to the room's folder of maps/ (the old ones to backup/ as
"(before room_maps)"), then the props for the game (--assets: just those, also run by
build_art.py --maps)."""
import os, sys, shutil
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import trace_places as TP, place_maps as PM

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FEET = 3            # (painting px between where her feet are drawn and the point the walls test, near enough)
SHOP_HK = 135       # her height in the shops, bar and clinic at 1.15 (painting px: 1024 for 600 world px)
CHURCH_HK = 117     # in the church, at 1.0
HOUSE_HK = 152      # in the house (HOUSE_KAIT 1.15, painted 864 wide)
SQUEEZE_X, SQUEEZE_Y = 0.1, 0.03   # (no_squeeze: a gap narrower than about this much of her height, past what her feet keep off things, is blocked)
FOOT_X, FOOT_Y = 11, 5   # (how near her feet come to what stands on the floor, across and up/down)

# the shops' door: the same shape in each (painted alike): the near wall's top edge `y`, the
# arch's middle `cx`, its half-width `rx` and height `ry` above the wall, the door's inside edges
# `inner`, and the top of its knob `knob`
SHOP_DOOR = dict(y=822, cx=511, rx=89, ry=64, inner=(446, 577), knob=880)
OUT_TOWN, OUT_SQUARE, OUT_GARDEN = 'town', 'square', 'garden'

R = {}
E = lambda cx, cy, rx, ry: {'e': (cx, cy, rx, ry)}       # (a footprint that's round on the floor: a table's, a stool's)
R['cafe'] = dict(hk=SHOP_HK, door=SHOP_DOOR, out=OUT_TOWN,
    # where the walls meet the floor (behind the counter is Chason's)
    floor=[(190, 398), (470, 398), (470, 445), (833, 445), (845, 470), (872, 560), (905, 680), (936, 822), (96, 822), (122, 620), (158, 500)],
    # what stands on the floor, where it stands on it (only this keeps her off): the counter
    # (its top's depth back from its foot), the stools, the fish case, the cabinet and the
    # dumbbells; the tables (their tops' ellipses, as far down as they stand tall) and chairs
    # (their legs); the coat rack and the umbrella stand
    foot=[[460, 445, 833, 477],
          *[E(cx, 490, 22, 10) for cx in (370, 500, 575, 649, 722, 792)],
          [345, 372, 462, 470], [195, 360, 330, 400], [185, 410, 305, 502],
          E(290, 594, 60, 32), E(230, 609, 30, 9), E(360, 620, 31, 18),
          E(241, 759, 67, 41), E(163, 780, 37, 10), E(318, 785, 32, 12),
          E(742, 615, 62, 38), E(679, 652, 32, 12), E(804, 610, 36, 10),
          E(802, 747, 68, 45), E(745, 812, 34, 12), E(876, 778, 37, 10),
          E(666, 814, 18, 6), E(380, 812, 23, 10)],
    # what she can be behind, its outline traced round it (it's cut from the painting to the
    # dark line round it and drawn in step with everyone)
    props=[[(462, 305), (562, 305), (562, 292), (592, 292), (592, 305), (601, 307), (601, 368), (609, 368), (609, 326), (661, 326),
            (661, 368), (774, 368), (774, 351), (798, 351), (798, 368), (800, 368), (800, 342), (826, 342), (826, 368), (832, 372),
            (833, 400), (831, 478), (462, 478), (459, 400)],                                   # the counter, Chason behind it
           [(199, 512), (212, 505), (222, 512), (222, 545), (232, 540), (250, 524), (290, 516), (330, 524), (352, 545), (352, 575),
            (372, 580), (374, 540), (384, 524), (393, 524), (392, 600), (390, 638), (330, 638), (339, 630), (300, 633), (261, 629),
            (259, 616), (205, 615), (200, 600)],                                               # the tables and their chairs
           [(122, 690), (138, 660), (150, 664), (152, 716), (174, 712), (178, 682), (200, 662), (241, 655), (282, 662), (304, 682),
            (309, 700), (312, 714), (334, 712), (334, 672), (344, 666), (351, 670), (352, 795), (286, 797), (286, 804), (210, 806),
            (198, 790), (144, 790), (126, 775)],
           [(644, 548), (653, 545), (676, 572), (680, 560), (690, 535), (715, 523), (742, 521), (770, 523), (795, 535), (800, 540),
            (805, 515), (813, 509), (841, 527), (842, 605), (830, 617), (768, 617), (762, 655), (716, 655), (710, 665), (648, 665),
            (643, 640)],
           [(704, 712), (712, 708), (734, 718), (736, 690), (750, 670), (780, 658), (802, 656), (830, 658), (855, 668), (868, 685),
            (871, 705), (882, 712), (882, 668), (890, 656), (913, 686), (913, 772), (898, 784), (840, 784), (830, 793), (782, 795),
            (780, 822), (714, 822), (702, 790)],
           [(641, 740), (650, 705), (660, 700), (668, 692), (678, 692), (684, 702), (694, 705), (694, 720), (686, 735), (692, 745),
            (686, 752), (680, 750), (682, 805), (690, 812), (684, 820), (648, 820), (645, 810), (640, 800), (638, 760)],   # the coat rack
           [(352, 740), (365, 733), (377, 745), (385, 755), (392, 738), (400, 736), (406, 748), (400, 770), (404, 785), (402, 825),
            (357, 825), (355, 785), (357, 770), (350, 755)]])                                  # the umbrella stand
R['bar'] = dict(hk=SHOP_HK, door=SHOP_DOOR, out=OUT_TOWN,
    floor=[(228, 345), (388, 345), (388, 425), (833, 425), (870, 470), (910, 560), (922, 680), (936, 822), (96, 822), (104, 700),
           (118, 612), (150, 600), (185, 465), (228, 440)],
    # the bar (its top's depth back from its foot), its stools, the pool table, the hearth and
    # its logs, the piano and its bench; the tables and chairs
    foot=[[392, 394, 830, 425], *[E(cx, 447, 22, 10) for cx in (428, 500, 574, 647, 719, 789)],
          [233, 352, 342, 435], [(195, 465), (278, 465), (278, 560), (250, 612), (150, 612), (150, 560)], [145, 600, 225, 670],
          [(800, 545), (830, 470), (910, 470), (910, 662), (835, 662), (805, 640)], [757, 560, 810, 642],
          E(656, 569, 58, 37), E(615, 500, 20, 8), E(597, 603, 33, 10), E(726, 578, 30, 9),
          E(241, 747, 67, 45), E(163, 781, 37, 10), E(318, 788, 32, 10),
          E(794, 747, 60, 45), E(744, 800, 34, 10), E(870, 785, 30, 9)],
    props=[[(390, 312), (432, 312), (434, 332), (448, 332), (449, 339), (460, 339), (460, 332), (512, 332), (512, 325), (548, 325),
            (548, 332), (553, 332), (553, 282), (635, 282), (635, 326), (664, 326), (664, 332), (672, 332), (672, 317), (767, 317),
            (767, 332), (775, 332), (775, 310), (795, 310), (800, 303), (823, 303), (825, 330), (830, 340), (830, 425), (400, 425),
            (392, 400), (388, 340)],                                                           # the bar, Phil behind it
           [(560, 514), (566, 508), (594, 530), (597, 512), (600, 470), (598, 458), (612, 455), (634, 458), (636, 486), (656, 483),
            (690, 488), (712, 505), (714, 520), (722, 525), (722, 490), (730, 476), (757, 492), (757, 584), (698, 586), (684, 606),
            (630, 608), (630, 612), (564, 614), (560, 590)],                                  # the tables and their chairs
           [(122, 690), (138, 658), (150, 662), (152, 718), (172, 716), (178, 686), (200, 664), (241, 656), (282, 664), (304, 684),
            (309, 700), (312, 716), (334, 714), (334, 672), (344, 666), (351, 670), (351, 765), (342, 796), (288, 797), (284, 795),
            (208, 795), (196, 790), (148, 790), (126, 776)],
           [(706, 714), (712, 708), (734, 718), (736, 690), (752, 670), (780, 658), (800, 656), (830, 662), (850, 678), (856, 700),
            (866, 712), (882, 712), (882, 668), (892, 658), (911, 686), (911, 770), (898, 792), (770, 792), (778, 812), (710, 812),
            (704, 790)]])
R['fishshop'] = dict(hk=SHOP_HK, door=SHOP_DOOR, out=OUT_TOWN,
    floor=[(215, 385), (413, 385), (413, 478), (835, 478), (880, 560), (905, 640), (930, 700), (940, 822), (96, 822), (140, 640), (200, 500)],
    # the counter (and the basket and cooler at its foot), the rod racks by the walls, the
    # tanks, the bucket in front of them, the rod rack, barrel and nets by the door; the bait
    # buckets and coolers, and the tackle by the right wall
    foot=[[416, 440, 835, 480], [270, 345, 398, 385], [205, 440, 282, 502],
          [262, 564, 375, 662], [381, 591, 456, 665], E(356, 683, 22, 7),
          [100, 780, 268, 814], E(312, 812, 28, 10), E(380, 812, 28, 10),
          [664, 620, 782, 660], E(764, 700, 24, 6), [748, 787, 822, 823], [797, 640, 930, 823], [776, 425, 880, 632]],
    props=[[(416, 325), (425, 310), (470, 310), (494, 330), (494, 362), (700, 362), (700, 322), (776, 322), (776, 350), (817, 350),
            (820, 362), (833, 370), (835, 400), (835, 480), (416, 480), (412, 400)],             # the counter, Cap'n behind it
           [(258, 562), (258, 528), (276, 524), (286, 490), (292, 470), (302, 470), (304, 488), (332, 488), (336, 478), (378, 478),
            (383, 472), (458, 470), (460, 595), (458, 665), (381, 665), (375, 662), (262, 662), (258, 600)],   # the tanks
           [(330, 640), (345, 628), (372, 630), (381, 645), (378, 690), (338, 690)],              # the bucket
           [(100, 722), (112, 712), (268, 712), (270, 722), (270, 815), (100, 815)],             # the rod rack by the door
           [(272, 712), (285, 710), (300, 725), (310, 708), (330, 712), (350, 722), (345, 738), (342, 822), (285, 822), (282, 740),
            (268, 725)],                                                                          # the barrel of paddles
           [(352, 745), (362, 738), (372, 755), (395, 725), (410, 715), (422, 725), (415, 760), (410, 822), (352, 822), (350, 770)],
           [(662, 575), (670, 530), (700, 522), (725, 530), (735, 525), (770, 523), (782, 535), (782, 660), (664, 660)],   # bait
           [(738, 665), (760, 655), (788, 665), (790, 706), (740, 706)],
           [(746, 712), (797, 708), (797, 660), (810, 612), (911, 612), (925, 640), (930, 700), (930, 823), (746, 823)]])  # coolers
R['music'] = dict(hk=SHOP_HK, door=SHOP_DOOR, out=OUT_TOWN,
    floor=[(205, 392), (340, 392), (340, 460), (690, 460), (690, 370), (835, 372), (870, 470), (930, 620), (944, 822), (84, 822),
           (115, 640), (150, 520)],
    # the counter and the flute case, the cello, the guitars, banjos and mandolins on their
    # stands, the drums, the piano and its bench, the gramophone
    foot=[[345, 466, 684, 506], [240, 385, 310, 402],
          [(160, 600), (250, 510), (275, 520), (270, 560), (240, 620), (170, 640)], E(150, 790, 35, 9), [205, 800, 315, 822],
          [(690, 455), (760, 430), (840, 435), (845, 500), (800, 522), (700, 516), (683, 498)],
          [(785, 520), (860, 470), (935, 600), (935, 745), (800, 745), (785, 700)], [732, 668, 800, 710], [848, 775, 940, 820]],
    props=[[(330, 300), (345, 292), (372, 292), (380, 335), (380, 347), (437, 347), (440, 370), (516, 370), (516, 375), (544, 375),
            (548, 370), (637, 370), (637, 352), (667, 352), (668, 372), (683, 375), (684, 500), (348, 506), (344, 404), (352, 345),
            (332, 330)],                                                                        # the counter, Rosa behind it
           [(196, 412), (212, 406), (230, 450), (268, 488), (270, 530), (250, 545), (250, 575), (232, 600), (232, 618), (255, 632),
            (250, 636), (170, 636), (165, 625), (175, 610), (160, 590), (160, 520), (166, 505), (178, 470), (178, 450), (190, 445)],
           [(118, 618), (135, 622), (150, 660), (190, 690), (196, 720), (180, 745), (170, 780), (175, 792), (115, 795), (108, 770),
            (100, 720), (103, 660)],                                                            # the banjos
           [(205, 675), (220, 665), (240, 690), (255, 680), (272, 672), (290, 700), (312, 740), (312, 780), (305, 822), (205, 822),
            (200, 760), (210, 720)],                                                            # the mandolins
           [(686, 445), (700, 415), (712, 385), (745, 380), (760, 395), (745, 410), (760, 425), (770, 410), (800, 405), (810, 425),
            (830, 420), (845, 430), (850, 445), (835, 470), (840, 500), (820, 515), (760, 522), (720, 515), (690, 500), (678, 495)],
           [(730, 605), (745, 597), (800, 597), (803, 610), (800, 707), (733, 707)]])           # the drums, the piano bench
R['clinic'] = dict(hk=SHOP_HK, door=SHOP_DOOR, out=OUT_SQUARE,
    floor=[(160, 500), (395, 500), (400, 465), (500, 465), (510, 400), (690, 400), (700, 515), (840, 515), (870, 560), (905, 640),
           (944, 822), (82, 822), (100, 700), (150, 600)],
    # the glass cabinet, the washstand, the console, the X-ray table, the curtain, the cot, the
    # exam bed; Doc's desk, his chair behind it and the chairs before and beside it; the
    # waiting chairs, the coat rack and the writing desk by the door
    foot=[[(40, 560), (165, 560), (165, 640), (110, 668), (40, 668)], [165, 515, 258, 552], [288, 485, 392, 515],
          [(395, 462), (456, 436), (588, 510), (560, 556), (450, 548), (420, 520)], [378, 445, 445, 478], [600, 395, 680, 452], [690, 380, 840, 518],
          [222, 568, 458, 654],
          [650, 606, 884, 672], E(776, 528, 24, 6), E(778, 705, 38, 8), E(872, 730, 38, 7),
          [700, 792, 940, 824], E(666, 818, 20, 6), [93, 750, 390, 806]],
    props=[[(651, 535), (663, 523), (709, 520), (712, 515), (730, 515), (732, 528), (751, 528), (752, 492), (800, 492), (798, 480),
            (820, 476), (840, 482), (866, 500), (870, 520), (860, 540), (880, 535), (884, 545), (884, 600), (878, 672), (651, 672),
            (648, 600)],                                                                        # Doc's desk
           [(385, 320), (430, 320), (440, 335), (470, 325), (520, 320), (528, 340), (515, 380), (500, 392), (456, 388), (584, 458),
            (588, 470), (570, 500), (578, 540), (560, 555), (470, 555), (430, 520), (400, 478), (378, 470), (378, 420), (385, 400)],  # the X-ray
           [(737, 630), (752, 623), (810, 606), (820, 612), (818, 640), (818, 712), (740, 712), (735, 660)],   # its chairs
           [(832, 640), (842, 640), (900, 628), (912, 635), (915, 700), (910, 737), (835, 737), (830, 690)],
           [(700, 760), (712, 750), (770, 746), (780, 748), (850, 746), (856, 748), (935, 745), (940, 760), (940, 824), (700, 824)],
           [(638, 740), (645, 700), (655, 693), (668, 690), (680, 698), (690, 712), (686, 730), (690, 760), (684, 800), (696, 815),
            (690, 824), (642, 824), (645, 800), (636, 780)],                                    # the coat rack
           [(94, 660), (100, 648), (170, 648), (172, 660), (182, 660), (195, 645), (215, 648), (230, 680), (290, 680), (300, 690),
            (320, 690), (325, 665), (335, 660), (340, 675), (388, 677), (390, 700), (388, 806), (95, 806), (92, 720)]])  # the writing desk
R['church'] = dict(hk=CHURCH_HK, out=OUT_SQUARE,
    # the double doors under a pointed stone arch (its top edge found column by column, from this)
    door=dict(y=822, cx=510, rx=105, ry=90, pointed=True, inner=(437, 584), knob=890),
    floor=[(180, 445), (386, 432), (386, 418), (640, 418), (646, 432), (876, 440), (900, 520), (946, 800), (946, 822), (80, 822),
           (90, 760), (150, 520)],
    # the pews (from their seats' fronts, hidden, to the feet of their backs: she can step into
    # a row), the organ and its bench, the flowers by the altar, Sister Colette's table and its
    # stool, the offering box, the font
    foot=[[196, 489, 423, 515], [174, 543, 413, 571], [155, 610, 407, 640], [127, 690, 400, 724], [96, 779, 270, 815],
          [602, 486, 827, 512], [609, 543, 846, 571], [615, 622, 868, 652],
          [225, 395, 360, 442], [655, 370, 800, 395],
          [795, 690, 937, 815], E(785, 768, 22, 6), [630, 800, 681, 822], E(352, 808, 26, 8)],
    props=[[192, 457, 425, 516], [170, 512, 416, 572], [150, 570, 410, 641], [123, 640, 403, 725], [92, 724, 273, 816],
           [598, 459, 830, 513], [605, 512, 850, 572], [611, 571, 872, 653],                       # the pews
           [(788, 640), (800, 622), (850, 615), (880, 618), (905, 630), (930, 660), (940, 700), (940, 760), (935, 815), (800, 815),
            (790, 740)],                                                                            # Sister Colette's table
           [760, 706, 811, 776], [628, 768, 683, 822],                                              # its stool, the offering box
           [(318, 730), (330, 722), (375, 722), (388, 732), (385, 750), (368, 770), (372, 800), (380, 812), (350, 818), (325, 812),
            (335, 795), (340, 770), (320, 750)]])                                                   # the font
R['house'] = dict(hk=HOUSE_HK, out=OUT_GARDEN, door=dict(y=927, cx=432, rx=100, ry=75, inner=(362, 508), knob=992),
    # (the bed, the nightstand, the hearth and its logs are against the back wall, out of the floor)
    floor=[(200, 492), (362, 492), (362, 380), (455, 392), (600, 392), (600, 440), (596, 560), (630, 605), (762, 610), (790, 700),
           (790, 927), (110, 927), (110, 760), (100, 640), (100, 470), (196, 465)],
    # the stove, the kitchen counter, the shelves and the music stand, the tall cabinet and the
    # dresser by the left wall, the potted plants, the kitchen table and its stool, the barrel,
    # the crate and the bedroll; the narrow lane between the kitchen table and the stove's counter
    # is blocked too (the user's rule: too small to be worth reaching)
    foot=[[598, 440, 705, 525], [630, 490, 740, 605], [185, 700, 302, 732], E(350, 712, 26, 9),
          [(100, 470), (196, 470), (196, 610), (100, 640)], [75, 740, 198, 818],
          E(130, 898, 40, 12), E(203, 910, 32, 10), E(258, 915, 30, 10),
          [563, 677, 762, 745], [575, 600, 770, 680], E(653, 765, 24, 6), E(730, 870, 40, 14), [582, 890, 692, 931], [686, 880, 772, 931]],
    props=[[(182, 512), (215, 505), (220, 492), (237, 492), (240, 505), (260, 497), (282, 497), (295, 505), (300, 512), (302, 535),
            (298, 560), (302, 700), (296, 733), (186, 733), (182, 700), (184, 560)],                 # the shelves
           [(298, 600), (300, 585), (385, 560), (395, 566), (390, 580), (370, 620), (355, 635), (352, 690), (375, 708), (378, 725),
            (322, 725), (328, 705), (342, 690), (340, 640), (305, 620)],                             # the music stand
           [(75, 820), (95, 790), (130, 785), (160, 800), (180, 830), (195, 840), (205, 825), (225, 830), (238, 850), (250, 858),
            (280, 860), (292, 880), (290, 927), (78, 927), (70, 860)],                               # the potted plants
           [(563, 612), (570, 608), (714, 606), (716, 598), (745, 600), (762, 615), (762, 680), (752, 745), (565, 745), (560, 680)],
           [(690, 770), (700, 752), (735, 745), (765, 755), (775, 780), (775, 860), (760, 885), (700, 885), (688, 860)],   # the barrel
           [(580, 858), (655, 826), (665, 830), (692, 862), (690, 905), (640, 932), (585, 932), (578, 880)]])             # the crate


# The church square (outdoors, 1024 square, her height about 78 px): its first walls and front
# layer (trace_places.py's, kept in backup/ as "(before props)") are the start; the buildings,
# the bushes and the lamp posts come out of the front layer as props, drawn in step with her
# (a building by where its front wall meets the ground, at the top of its steps); only the tree
# canopies stay in front. `open` frees ground the front layer's bands kept her off; `foot` is
# what stands on it.
R['square'] = dict(outdoor=True, hk=78,
    open=[[334, 786, 396, 960], [688, 636, 750, 816]],
    foot=[E(366, 946, 13, 6), E(718, 800, 13, 6)],
    props=[dict(cut=[(0, 0), (300, 0), (306, 110), (300, 190), (400, 288), (412, 308), (398, 320), (398, 505), (200, 512), (200, 640),
                     (0, 640)], base=505),                                                        # the church
           dict(cut=[(670, 330), (690, 315), (800, 230), (1024, 100), (1024, 640), (890, 640), (883, 620), (800, 600), (797, 590),
                     (745, 590), (700, 588), (680, 575)], base=590),                              # the clinic
           [(336, 395), (400, 392), (475, 420), (482, 500), (462, 545), (380, 548), (336, 520)],   # the church's rose bush
           [(580, 320), (640, 318), (690, 335), (690, 470), (730, 470), (728, 578), (690, 580), (640, 578), (582, 562), (575, 450)],
           dict(cut=[(352, 808), (358, 802), (364, 802), (372, 808), (381, 822), (380, 835), (372, 850), (370, 856), (371, 945),
                     (373, 951), (357, 951), (359, 945), (359, 856), (356, 850), (346, 835), (344, 822)], dark=110),
           dict(cut=[(713, 656), (720, 648), (728, 650), (735, 660), (740, 672), (737, 688), (730, 702), (728, 712), (726, 785),
                     (731, 795), (730, 807), (708, 807), (707, 795), (712, 785), (712, 712), (710, 702), (703, 688), (702, 672),
                     (706, 660)], dark=110),                                                      # the lamp posts (their own iron)
           [(0, 690), (100, 735), (230, 765), (285, 860), (305, 1024), (0, 1024)],                # the hedges
           [(380, 815), (560, 810), (645, 828), (665, 960), (640, 1024), (300, 1024), (300, 905)],
           [(820, 688), (1024, 676), (1024, 1024), (830, 1024)]],
    canopy=[[(270, 0), (1024, 0), (1024, 96), (790, 236), (700, 252), (600, 160), (450, 140), (330, 150), (290, 110)]])


def dark_cut(a, cut, dark):
    """a thin dark thing (a lamp post) inside the outline given: its pixels darker than `dark`,
    and whatever they ring all round (its lantern's glass), so no ground comes with it"""
    H, W = a.shape[:2]; m = shapes(H, W, [cut], 0)
    d = ((PM.gray(a) < dark) & m).astype(np.uint8)
    d = cv2.morphologyEx(d, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    n, lab = cv2.connectedComponents(d, connectivity=8)                     # (its biggest piece: the post itself)
    if n > 1:
        sizes = np.bincount(lab.ravel())[1:]; d = (lab == 1 + int(np.argmax(sizes))).astype(np.uint8)
    ff = np.zeros((H + 2, W + 2), np.uint8); inv = (1 - d).copy()
    cv2.floodFill(inv, ff, (0, 0), 0)                                       # (what it rings: not reached from outside)
    return (d > 0) | (inv > 0)


def build_outdoor(key):
    """a place outdoors (see the square's notes)"""
    D = R[key]; a = cv2.imread(os.path.join(TP.MAPS, TP.PAINT[key])); H, W = a.shape[:2]
    def start(name):                       # (the first walls or front layer, kept in backup/)
        b = os.path.join(TP.ART, 'backup', name + ' (before props).png')
        if not os.path.exists(b): shutil.copy(TP.area_path(key, name + '.png'), b)
        return cv2.imread(b, cv2.IMREAD_UNCHANGED)
    c0 = start(key + '_collision'); c0 = c0 if c0.ndim == 2 else c0[..., 0]
    walk = cv2.resize(c0, (W, H), interpolation=cv2.INTER_NEAREST) > 128
    walk |= shapes(H, W, D.get('open', []), 0)
    foot = shapes(H, W, D.get('foot', []))
    foot = cv2.dilate(foot.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * FOOT_X + 1, 2 * FOOT_Y + 1))) > 0
    walk &= ~foot
    f0 = start(key + '_front')[..., 3] > 127
    props = np.zeros((H, W), bool)
    for c in D['props']:
        if isinstance(c, dict) and c.get('dark'): props |= dark_cut(a, c['cut'], c['dark'])   # (a lamp post: its own dark iron, and the glass it rings)
        elif isinstance(c, dict) and c.get('paint'): props |= cut_props(a, [c['cut']])      # (not in the first front layer: cut from the painting)
        else: props |= shapes(H, W, [c['cut'] if isinstance(c, dict) else c], 0) & f0
    front = f0 & shapes(H, W, D.get('canopy', []), 0) & ~props
    return a, walk, front, None, 0, {0: 0}, props


def fit_wall(V, D, W):
    """the near wall's top edge (one straight line) and, over the door, the arch's top edge, on
    the painting's own outline: where it turns from the lighter floor above to the dark outline"""
    step = lambda y, xs: (V[y - 1, xs] - V[y, xs]).mean()
    xs = np.array([x for x in range(60, W - 60) if abs(x - D['cx']) > D['rx'] + 12])
    y_w = max(range(D['y'] - 10, D['y'] + 11), key=lambda y: step(y, xs))
    top = {}
    for x in range(int(D['cx'] - D['rx']), int(D['cx'] + D['rx']) + 1):
        u = (x - D['cx']) / D['rx']
        if D.get('pointed'):          # (a pointed arch: two arcs meeting at its peak)
            ym = y_w - D['ry'] * (1 - abs(u)) ** 0.62 if abs(u) <= 1 else y_w
        else:
            ym = y_w - D['ry'] * np.sqrt(max(0, 1 - u * u))
        lo, hi = int(ym) - 7, int(ym) + 8
        top[x] = max(range(max(1, lo), min(y_w, hi)), key=lambda y: V[y - 1, x] - V[y, x]) if hi > lo + 1 else y_w
    ks = sorted(top)
    sm = cv2.medianBlur(np.array([top[k] for k in ks], np.uint8).reshape(1, -1), 5).ravel() if max(top.values()) < 256 else [top[k] for k in ks]
    return y_w, {k: int(v) for k, v in zip(ks, sm)}


def shapes(H, W, ss, r=0.12):
    """boxes (corners a little rounded), polygons and ellipses"""
    m = np.zeros((H, W), np.uint8)
    for p in ss:
        if isinstance(p, dict) and 'e' in p:
            cx, cy, rx, ry = p['e']; cv2.ellipse(m, (int(cx), int(cy)), (int(rx), int(ry)), 0, 0, 360, 255, -1)
        else: PM.shape(m, p, 255, r)
    return m > 0


def cut_props(a, cuts):
    """each prop: the outline traced round it, its light fringe (floor just outside its dark
    line) trimmed off, so its last pixel is its dark outline"""
    H, W = a.shape[:2]; out = np.zeros((H, W), bool)
    for c in cuts: out |= PM.trim_halo(shapes(H, W, [c], 0), a, passes=4)
    return out


def outline_cut(a, poly, allow, it=6):
    """a prop cut along its own dark outline (Dec 14): the outline traced round it is only the
    most it can be; GrabCut takes what's outside it as floor and its dark outline (and anything
    above where the walls meet the floor, `allow`, or brighter or more coloured than any floor
    round it) as the object, and finds the floor showing inside it (between legs, between pews,
    round a stand) by colour and edges, so the dark outline is its boundary"""
    H, W = poly.shape; V = cv2.cvtColor(a, cv2.COLOR_BGR2GRAY); k3 = np.ones((3, 3), np.uint8)
    ys, xs = np.nonzero(poly); pad = 24
    y0, y1, x0, x1 = max(0, ys.min() - pad), min(H, ys.max() + pad), max(0, xs.min() - pad), min(W, xs.max() + pad)
    P = poly[y0:y1, x0:x1]; A = a[y0:y1, x0:x1]; v = V[y0:y1, x0:x1]; al = allow[y0:y1, x0:x1]
    m = np.full(P.shape, cv2.GC_BGD, np.uint8)
    m[P] = cv2.GC_PR_FGD
    m[P & (v < 45)] = cv2.GC_FGD                      # (its dark outline: the object's own)
    m[P & ~al] = cv2.GC_FGD                            # (above where the walls meet the floor: never floor)
    ring = (cv2.dilate(P.astype(np.uint8), k3, iterations=10) > 0) & ~(cv2.dilate(P.astype(np.uint8), k3, iterations=3) > 0) & al
    if ring.sum() > 50:
        lab = cv2.cvtColor(A, cv2.COLOR_BGR2LAB).astype(np.float32)
        sat = np.hypot(lab[..., 1] - 128, lab[..., 2] - 128)
        m[P & ((v > np.percentile(v[ring], 99) + 12) | (sat > np.percentile(sat[ring], 99) + 12))] = cv2.GC_FGD   # (a cymbal, papers)
    bg = np.zeros((1, 65), np.float64); fg = np.zeros((1, 65), np.float64)
    cv2.grabCut(A, m, None, bg, fg, it, cv2.GC_INIT_WITH_MASK)
    o = np.zeros((H, W), bool); o[y0:y1, x0:x1] = ((m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD)) & P
    o = PM.trim_halo(o, a, passes=2)
    o = cv2.morphologyEx(o.astype(np.uint8), cv2.MORPH_OPEN, k3) > 0           # (no lone pixels of floor)
    n, lab, st, _ = cv2.connectedComponentsWithStats(o.astype(np.uint8), connectivity=8)
    return np.isin(lab, [i for i in range(1, n) if st[i, 4] >= 40])


def no_squeeze(walk, hk):
    """where she'd have to squeeze through is blocked (Dec 14, the user's rule: very small areas,
    like the gap between the kitchen table and the wall, aren't worth reaching): her feet's open
    ground opened by an ellipse her body's width across and a little deep, so a gap she'd only
    just fit sideways goes, but a row between pews, which she walks along, stays"""
    rx, ry = int(round(hk * SQUEEZE_X)), int(round(hk * SQUEEZE_Y))
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * rx + 1, 2 * ry + 1))
    return cv2.morphologyEx(walk.astype(np.uint8), cv2.MORPH_OPEN, k) > 0


def build_room(key):
    if R[key].get('outdoor'): return build_outdoor(key)
    if 'foot' in R[key]: return build_room3d(key)
    D = R[key]; a = cv2.imread(os.path.join(TP.MAPS, TP.PAINT[key])); H, W = a.shape[:2]
    V = cv2.cvtColor(a, cv2.COLOR_BGR2GRAY).astype(float); hk = D['hk']; half = int(round(hk * 0.17))
    dr = D['door']
    y_w, arch = fit_wall(V, dr, W)
    # the front layer: the near wall from its top edge down, and the arch over the door
    front = np.zeros((H, W), bool); front[y_w:, :] = True
    for x, t in arch.items(): front[t:y_w, x] = True
    blocked = np.zeros((H, W), bool)
    # a counter: its top half in front, her height blocked below it
    c = D.get('counter')
    if c:
        cm = PM.mask(H, W, [c['poly']], 0)
        ctop = cm.copy(); ctop[c['cut']:, :] = False
        front |= PM.trim_halo(ctop, a)
        xs = np.nonzero(cm.any(0))[0]
        blocked[c['cut']:c['cut'] + hk + 1, max(0, xs.min() - half):xs.max() + half + 1] = True
        blocked |= cm
    # the floor, less the furniture's whole pictures; the doorway walked into, behind the door
    walk = PM.mask(H, W, [D['floor']], 0)
    walk[y_w - 2:, :] = False                                   # (her feet on the floor, not the wall's top)
    furn = PM.mask(H, W, D.get('block', []))                     # (each piece's whole picture, as outlined: rounded off)
    furn = cv2.dilate(furn.astype(np.uint8), np.ones((1, 2 * half + 1), np.uint8)) > 0     # (and half her width to each side)
    furn = cv2.GaussianBlur(furn.astype(np.float32), (0, 0), 3) > 0.35      # (rounded off, a touch bigger)
    walk &= ~furn & ~blocked
    i0, i1 = dr['inner']; kb = dr['knob']
    door = np.zeros((H, W), bool); door[y_w - 20:kb - 2 - FEET, i0 + 8:i1 - 7] = True     # (her feet stop just above the knob)
    walk = PM.finish(walk, 3, 9) | door
    zone = [i0 + 8, kb - 28, i1 - 7, kb - 2 - FEET]
    walk[zone[1]:zone[3], zone[0]:zone[2]] = True
    n, lab = cv2.connectedComponents(walk.astype(np.uint8))     # (only what joins the doorway)
    walk = np.isin(lab, np.unique(lab[zone[1]:zone[3], zone[0]:zone[2]][lab[zone[1]:zone[3], zone[0]:zone[2]] > 0]))
    return a, walk, front, zone, y_w, arch


def build_room3d(key):
    """the room as a space: the floor where the walls meet it, less what stands on it (its
    footprint, `foot`, and a little round it for her feet); the props she can be behind"""
    D = R[key]; a = cv2.imread(os.path.join(TP.MAPS, TP.PAINT[key])); H, W = a.shape[:2]
    V = cv2.cvtColor(a, cv2.COLOR_BGR2GRAY).astype(float); dr = D['door']
    y_w, arch = fit_wall(V, dr, W)
    front = np.zeros((H, W), bool); front[y_w:, :] = True
    for x, t in arch.items(): front[t:y_w, x] = True
    walk = PM.mask(H, W, [D['floor']], 0)
    walk[y_w - 2:, :] = False
    foot = shapes(H, W, D['foot'])
    foot = cv2.dilate(foot.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * FOOT_X + 1, 2 * FOOT_Y + 1))) > 0
    walk &= ~foot
    i0, i1 = dr['inner']; kb = dr['knob']
    door = np.zeros((H, W), bool); door[y_w - 20:kb - 2 - FEET, i0 + 8:i1 - 7] = True
    walk = no_squeeze(PM.finish(walk, 2, 7), D['hk']) | door
    zone = [i0 + 8, kb - 28, i1 - 7, kb - 2 - FEET]
    walk[zone[1]:zone[3], zone[0]:zone[2]] = True
    n, lab = cv2.connectedComponents(walk.astype(np.uint8))
    walk = np.isin(lab, np.unique(lab[zone[1]:zone[3], zone[0]:zone[2]][lab[zone[1]:zone[3], zone[0]:zone[2]] > 0]))
    allow = cv2.dilate(PM.mask(H, W, [D['floor']], 0).astype(np.uint8), np.ones((3, 3), np.uint8), iterations=3) > 0
    props = np.zeros((H, W), bool)
    for c in D.get('props', []):
        props |= outline_cut(a, shapes(H, W, [c['cut'] if isinstance(c, dict) else c], 0), allow)
    props &= ~front
    return a, walk, front, zone, y_w, arch, props


def write(key, a, walk, front, zone, props=None):
    def put(path, im, force=False):
        if os.path.exists(path) and not force and edited(path) and '--force-edited' not in sys.argv:
            print(os.path.basename(path) + ' kept (edited in the map editor: --force-edited to replace it)'); return
        if os.path.exists(path):
            base, ext = os.path.splitext(os.path.basename(path))
            dst = os.path.join(TP.ART, 'backup', base + ' (before room_maps)' + ext)
            if not os.path.exists(dst): shutil.copy(path, dst)
        cv2.imwrite(path, im)
    put(TP.area_path(key, key + '_collision.png'), np.where(walk, 255, 0).astype(np.uint8))
    if zone is None:                       # (outdoors: its ways out and front layer's start are kept as they are)
        put(TP.area_path(key, key + '_front.png'), np.dstack([a, np.where(front, 255, 0).astype(np.uint8)]))
        path = TP.area_path(key, key + '_props.png')
        if os.path.exists(path) and '--force-props' not in sys.argv: print(key + '_props.png kept (yours: --force-props to replace it)')
        else: cv2.imwrite(path, np.dstack([a, np.where(props, 255, 0).astype(np.uint8)]))
        return
    t = a.copy(); r, g, b = TP.COL[R[key]['out']]
    cv2.rectangle(t, (zone[0], zone[1]), (zone[2], zone[3]), (b, g, r), -1)
    put(TP.area_path(key, key + '_transitions.png'), t)
    put(TP.area_path(key, key + '_front.png'), np.dstack([a, np.where(front, 255, 0).astype(np.uint8)]))
    if props is not None:
        path = TP.area_path(key, key + '_props.png')
        if os.path.exists(path) and '--force-props' not in sys.argv: print(key + '_props.png kept (yours: --force-props to replace it)')
        else: put(path, np.dstack([a, np.where(props, 255, 0).astype(np.uint8)]), True)


def assets():
    """the props for the game: each area folder's <room>_props.png (see-through, the painting's
    own pixels for what she can be behind) split into pieces (by the outlines traced in R), packed into assets/sprites/props_<room>.webp, with js/data/props.js:
    PROPS[room] = {w, list: [[sx, sy, w, h, x, y, base]]} in painting px (base: the piece's
    lowest pixel, where it stands, for drawing it in step with everyone)"""
    data = {}
    for key in list(R):
        path = TP.area_path(key, key + '_props.png')
        if not os.path.exists(path): continue
        im = cv2.imread(path, cv2.IMREAD_UNCHANGED)
        if im is None or im.ndim < 3 or im.shape[2] < 4: continue
        al = im[..., 3] > 127; H, W = al.shape
        # each pixel is the piece whose outline (R[key]['props']) it's in, or the nearest (what's
        # added by hand), so pieces that touch on the screen stay apart
        cuts = R[key].get('props', [])
        if cuts:
            dist = np.stack([cv2.distanceTransform((~shapes(H, W, [c['cut'] if isinstance(c, dict) else c], 0)).astype(np.uint8), cv2.DIST_L2, 3) for c in cuts])
            lab = np.argmin(dist, 0) + 1; n = len(cuts) + 1
        else: n, lab = cv2.connectedComponents((cv2.dilate(al.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0).astype(np.uint8), connectivity=8)
        pieces = []
        for i in range(1, n):
            g = (lab == i) & al
            if g.sum() < 30: continue
            ys, xs = np.nonzero(g); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
            c = im[y0:y1, x0:x1].copy(); c[..., 3] = np.where(g[y0:y1, x0:x1], 255, 0)
            cut = cuts[i - 1] if cuts else None
            base = cut['base'] if isinstance(cut, dict) and 'base' in cut else int(y1)     # (a building: where its front meets the ground)
            pieces.append((c, int(x0), int(y0), base))
        if not pieces: continue
        pieces.sort(key=lambda p: -p[0].shape[0])                 # (packed in shelves, tallest first)
        SW = 2048; sx = sy = rowh = 0; placed = []
        for c, x0, y0, base in pieces:
            h, w = c.shape[:2]
            if sx + w > SW: sx, sy, rowh = 0, sy + rowh + 2, 0
            placed.append((sx, sy, c, x0, y0, base)); sx += w + 2; rowh = max(rowh, h)
        atlas = np.zeros((sy + rowh, max(p[0] + p[2].shape[1] for p in placed), 4), np.uint8)
        for sx, sy, c, x0, y0, base in placed: atlas[sy:sy + c.shape[0], sx:sx + c.shape[1]] = c
        cv2.imwrite(os.path.join(ROOT, 'assets', 'sprites', 'props_' + key + '.webp'), atlas, [cv2.IMWRITE_WEBP_QUALITY, 92])
        data[key] = {'w': W, 'list': [[sx, sy, c.shape[1], c.shape[0], x0, y0, base] for sx, sy, c, x0, y0, base in placed]}
        print('props_' + key + '.webp', len(placed), 'pieces')
    import json
    with open(os.path.join(ROOT, 'js', 'data', 'props.js'), 'w', encoding='utf-8', newline='\n') as fh:
        fh.write('/* the rooms\' props, what she can walk behind, drawn in step with everyone (tools/room_maps.py) */\n')
        fh.write('const PROPS=' + json.dumps(data, separators=(',', ':')) + ';\n')


# (the game's walls for these: build_art.py's PLACE_SIZE at PLACE_GRID 4 world px a cell, a cell open if
# most of it is; the house's HOUSE_SIZE, a cell a house px)
GAME_WALLS = {'house': (512, 683, cv2.INTER_NEAREST), 'square': (180, 180, cv2.INTER_AREA),
              **{r: (150, 150, cv2.INTER_AREA) for r in ('cafe', 'music', 'fishshop', 'bar', 'church', 'clinic')}}
LAYER_FILE = {'props': '_props.png', 'front': '_front.png', 'walls': '_collision.png'}


def set_layer(key, kind, mask_path):
    """the map editor's save (tools/prop-editor.html, through serve.py): mask_path is a picture of
    what's to be in the layer (opaque: a prop, in the front layer, or blocked) the painting's size.
    The props file and front layer become the painting's own pixels there (a pixel already in it
    keeps its own colour, touched up by hand); the walls black there, white elsewhere. The old file
    goes to backup/ as "<file> (before prop editor, <date time>).png", then the game's copy is
    made (the props: assets(); the front layer: front_<area>.webp; the walls: <area>_collision.png
    as build_art.py --maps makes them)"""
    import time
    a = cv2.imread(os.path.join(TP.MAPS, TP.PAINT[key])); H, W = a.shape[:2]
    m = cv2.imread(mask_path, cv2.IMREAD_UNCHANGED)
    if m is None or m.shape[:2] != (H, W): raise SystemExit('the mask is not %dx%d' % (W, H))
    on = (m[..., 3] if m.ndim == 3 and m.shape[2] == 4 else (m if m.ndim == 2 else m[..., 0])) > 127
    path = TP.area_path(key, key + LAYER_FILE[kind])
    if os.path.exists(path):
        base = os.path.splitext(os.path.basename(path))[0]
        shutil.copy(path, os.path.join(TP.ART, 'backup', base + ' (before prop editor, %s).png' % time.strftime('%Y-%m-%d %H%M%S')))
    sprites = os.path.join(ROOT, 'assets', 'sprites')
    if kind == 'walls':
        open_ = np.where(on, 0, 255).astype(np.uint8)
        cv2.imwrite(path, open_)
        gw, gh, how = GAME_WALLS[key]
        cv2.imwrite(os.path.join(sprites, key + '_collision.png'), np.where(cv2.resize(open_, (gw, gh), interpolation=how) > 128, 255, 0).astype(np.uint8))
    else:
        out = a.copy()
        if os.path.exists(path):
            old = cv2.imread(path, cv2.IMREAD_UNCHANGED)
            if old is not None and old.ndim == 3 and old.shape[2] == 4 and old.shape[:2] == (H, W):
                had = old[..., 3] > 127; out[had] = old[..., :3][had]
        im = np.dstack([out, np.where(on, 255, 0).astype(np.uint8)])
        cv2.imwrite(path, im)
        if kind == 'front': cv2.imwrite(os.path.join(sprites, 'front_' + key + '.webp'), im, [cv2.IMWRITE_WEBP_QUALITY, 90])
        else: assets()
    print(os.path.basename(path), 'saved:', int(on.sum()), 'px')


def edited(path):
    """has the map editor saved this file? (then --write keeps it, but with --force-edited)"""
    base = os.path.splitext(os.path.basename(path))[0] + ' (before prop editor'
    return any(f.startswith(base) for f in os.listdir(os.path.join(TP.ART, 'backup')))


def main():
    if '--set-layer' in sys.argv:
        i = sys.argv.index('--set-layer'); set_layer(*sys.argv[i + 1:i + 4]); return
    keys = [k for k in sys.argv[1:] if k in R] or list(R)
    out = os.environ.get('KGS_CHECK') or os.path.join(ROOT, 'tools', '_check')
    for k in (keys if '--assets' not in sys.argv or len(sys.argv) > 2 else []):
        r = build_room(k); a, walk, front, zone, y_w, arch = r[:6]; props = r[6] if len(r) > 6 else None
        print(k, 'wall top', y_w, 'arch top', min(arch.values()), 'open %.1f%%' % (walk.mean() * 100), 'front px', int(front.sum()),
              'props px', int(props.sum()) if props is not None else 0)
        if '--check' in sys.argv:
            os.makedirs(out, exist_ok=True)
            o = a.copy(); o[~walk] = (o[~walk] * 0.5 + np.array([0, 0, 170]) * 0.5).astype(np.uint8)
            o[front] = (o[front] * 0.45 + np.array([255, 140, 0]) * 0.55).astype(np.uint8)
            if props is not None: o[props] = (a[props] * 0.5 + np.array([255, 0, 255]) * 0.5).astype(np.uint8)
            if zone: cv2.rectangle(o, (zone[0], zone[1]), (zone[2], zone[3]), (0, 255, 0), 2)
            cv2.imwrite(os.path.join(out, k + '_maps.jpg'), cv2.resize(o, None, fx=0.8, fy=0.8))
        if '--write' in sys.argv: write(k, a, walk, front, zone, props)
    if '--write' in sys.argv or '--assets' in sys.argv: assets()


if __name__ == '__main__':
    main()
