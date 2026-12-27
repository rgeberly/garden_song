/* ================================================================
   SOUND MOMENTS (the user, Dec 20): every place outside the fights and the ambience where the game plays a sound effect, each
   named, in groups, with what it plays as the game was made (def). The sound editor (tools/sfx-editor.html) changes what any of
   them plays: its choices are js/data/sfxmap.js (SFX_MAP: id -> [{key, vol, delay}], [] for nothing), which win over def.
   The game asks for a moment, never a recording: sfxAt(id, vol) (a loop: sfxLoopAt). A moment whose own recording doesn't
   exist yet plays something made up in code (madeup says what) until one is picked, as the game always did.
   To add one: a line in SFX_MOMENTS, and sfxAt('<its id>') where it happens. Battle moves are the effect tester's
   (?fxtest), the background sounds and music the ambience editor's.
   ================================================================ */
const SFX_GROUPS=["Menus","Garden","Footsteps","Doors and places","Shops, gifts and friends","Heartwood and trees","Fishing","Cooking","Animals and voices","Story","Rhythm game","Big Bro's Backyard","Kaitlyn's shouts"];
/* (id, group, name, when it plays, def: [[key, vol, delay ms]...], more: {madeup, loop, note}) */
const SM=(id,group,name,when,def,more)=>Object.assign({id,group,name,when,def:def.map(([key,vol,delay])=>({key,vol:vol??1,delay:delay||0}))},more||{});
const SFX_MOMENTS=[
  /* Menus */
  SM('menu_move',"Menus","Cursor moves","Moving the cursor in any menu or list.",[['menu_move']]),
  SM('menu_confirm',"Menus","Confirm","Picking something in a menu, opening a window, going a page deeper.",[['menu_confirm']]),
  SM('menu_cancel',"Menus","Back","Backing out of a menu or closing a window.",[['menu_cancel']]),
  SM('menu_tab',"Menus","Change tab","Moving between the pause menu's tabs, a shop's tabs.",[['menu_tab']]),
  SM('menu_toggle',"Menus","Switch on or off","A setting switched, the fight's speed changed.",[['menu_toggle']]),
  SM('cant_do_that',"Menus","Can't do that","Anything that can't be done right now: not enough coins, a locked door's reason, a move she can't use.",[['cant_do_that']]),
  SM('talk_advance',"Menus","Next line","Tapping on to the next line of talk, a letter's page or a film.",[['menu_talkbox_advance']]),
  SM('save_game',"Menus","Saved to a slot","Saving the game to a slot from the menu.",[['save']],{note:"(Confirm plays if this has no sound)"}),
  SM('equip',"Menus","Gear put on","Putting gear on, or Optimize on the Equip page.",[['equip']],{note:"(Confirm plays if this has no sound)"}),
  SM('status_flip',"Menus","Status page turned over","Turning the Status page over to the radar and back.",[['page_turn']],{note:"(Change tab plays if this has no sound)"}),
  SM('map_open',"Menus","Her map unfolded","Opening Kaitlyn's map.",[['page_turn']],{madeup:"paper unfolding"}),
  SM('map_close',"Menus","Her map folded up","Closing Kaitlyn's map.",[['menu_cancel']]),
  SM('map_drawn',"Menus","A new place on her map","A place she's just been to soaking into the paper of her map.",[['light_swing_weapon',0.18]]),
  SM('found_popup',"Menus","Got something!","The banner when she gets something special: the Heartwood Seed, a necklace, a film, a chest's find.",[['get_key_item']],{madeup:"three rising flute notes"}),
  SM('lore_scarecrow',"Menus","The Bestiary's scarecrow","The scarecrow put up on a pest's Bestiary page.",[['pickup',0.6]]),
  SM('pep_ready',"Menus","Pep Rally ready","In a fight, when the Pep meter is full and the choice to play a Pep Rally comes up.",[['sword',0.8]]),
  SM('item_out',"Menus","An item held up in a fight","In a fight, as the item somebody uses pops out of their hand (what it does as it lands is the effect tester's: Food item, Drink item).",[['pickup',0.5]]),
  SM('item_toss',"Menus","An item tossed in a fight","In a fight, as it's tossed up, or over to a friend.",[['light_swing_weapon',0.35]]),
  SM('level_up',"Menus","Level up","The level-up screen after a fight, and each friend's page after the first.",[['level_up']]),
  SM('flute_title',"Menus","New flute title","A new Flute Mastery title after a song.",[['fantasy_flute_stinger']],{note:"(Level up plays if this has no sound)"}),
  /* Garden */
  SM('plant',"Garden","Planting","Planting a seed in a plot.",[['planting']],{madeup:"a flute note"}),
  SM('harvest',"Garden","Harvesting","Picking a ripe crop.",[['harvesting']]),
  SM('clear_dead',"Garden","Clearing a dead plant","Clearing away a ruined plant.",[['clearing_a_dead_plant']],{madeup:"a soft blip"}),
  SM('frog_heal',"Garden","Frog's healing croak","A frog heals her.",[['frog_croak']],{madeup:"two low flute notes"}),
  SM('frog_sleepy',"Garden","Sleepy frog","A frog that's healed her today just blinks.",[['frog_sleepy']]),
  SM('frogs_hop',"Garden","Frogs hop in or out","The frogs hopping into the pool after her, or back out.",[['frog_hop']]),
  SM('pool_splash',"Garden","Into or out of the pool","Stepping into the pool, or out of it.",[['splash',0.8]],{note:"(if there's no sound: the jump-in-water, then the fish-jump splash)"}),
  SM('swim_ready',"Garden","Changing into her bikini","Her change into her bikini, by the pool or at the beach.",[['kaitlyn_ready_to_swim']]),
  SM('swim_done',"Garden","Changing back","Her change back into her clothes, toweling off.",[['kaitlyn_done_swimming']]),
  SM('swim_stroke',"Garden","Swimming stroke","Each stroke when she swims (running in the water).",[['fish_churnin']]),
  SM('swim_step',"Garden","Wading","Every other step as she wades in the pool.",[['fish_churnin']]),
  SM('eat',"Garden","Eating a crop","Eating a crop from the menu.",[['eat_crop']],{madeup:"a blip and a flute note"}),
  SM('eat_item',"Garden","Eating food","Eating food (not a crop) from the menu.",[],{madeup:"a soft blip"}),
  SM('drink',"Garden","Drinking","Drinking something from the menu.",[['drink']]),
  /* Footsteps */
  SM('step_grass',"Footsteps","On grass","Her footsteps in the garden and the forests.",[['grass_step']]),
  SM('step_gravel',"Footsteps","On gravel and paths","The village, Mount Smoky, the church square; the bare ground of a snowy place.",[['gravel_step']]),
  SM('step_hardwood',"Footsteps","On polished floors","At home, the Bistro, the clinic.",[['hardwood_step']]),
  SM('step_wood',"Footsteps","On boards","The Chumgrinder, the Tipsy Toad.",[['wood_step']]),
  SM('step_carpet',"Footsteps","On carpet","Ginger's music shop.",[['carpet_step']]),
  SM('step_tile',"Footsteps","On stone floors","The church.",[['tile_step']]),
  SM('step_sand',"Footsteps","On sand","The beach and the cove.",[['sand_step']]),
  SM('step_puddle',"Footsteps","Through a puddle","The well's shallow puddles.",[['gravel_step',0.5],['fish_churnin',0.3]]),
  SM('step_snow',"Footsteps","In snow","Where snow lies in winter.",[['light_snow_step']]),
  /* Doors and places */
  SM('door_open',"Doors and places","Door opens","Going in or out of a door; doors opening in the story.",[['open_door']]),
  SM('door_close',"Doors and places","Door closes","A door closing behind her.",[['close_door']]),
  SM('shop_enter',"Doors and places","Into a shop","Arriving inside a shop (not the bar).",[['enter_shop']]),
  SM('door_knock',"Doors and places","Knock on a closed door","A shop that's closed, a door in the opening, Gerald's cabin.",[['knock_on_door']]),
  SM('gather',"Doors and places","Picking something up","A gathering spot's find.",[['pickup']]),
  SM('summit_flower',"Doors and places","The summit's rare flower","Picking the rare flower at the top of Mount Smoky.",[['get_key_item']]),
  SM('tituba_cue',"Doors and places","Tituba's next clue","A \"!\" moves on to the next person in Tituba's story.",[['battle_start',0.55],['enter_shop',0.9]]),
  SM('chest_open',"Doors and places","A chest opens","Opening a treasure chest; then its chime as the find shows.",[['open_door',0.4],['get_key_item',0.7,380]]),
  SM('chest_mimic',"Doors and places","A chest that's a pest","Opening a chest with a pest in it.",[['open_door',0.5]]),
  SM('cancer_appears',"Doors and places","Something under the dock","Cancer showing itself at the dock's end.",[['cinematic_impact',0.5]]),
  /* Shops, gifts and friends */
  SM('buy',"Shops, gifts and friends","Buying","Buying in any shop, the boutique, the café or the bar.",[['buy']]),
  SM('sell',"Shops, gifts and friends","Selling","Selling crops or goods.",[['sell']]),
  SM('gift_love',"Shops, gifts and friends","A gift they love","Giving a gift someone loves.",[['get_key_item']]),
  SM('gift_ok',"Shops, gifts and friends","A gift they like","Giving any other gift they don't dislike.",[['buy']]),
  SM('gift_hate',"Shops, gifts and friends","A gift they dislike","Giving a gift someone dislikes.",[['cant_do_that']]),
  SM('heart_up',"Shops, gifts and friends","A new heart","Someone's friendship gains a heart.",[['level_up']]),
  SM('request_done',"Shops, gifts and friends","Request handed in","Handing in a request at the notice board.",[['correct_order']],{note:"(Buying plays if this has no sound)"}),
  SM('requests_more',"Shops, gifts and friends","More requests go up","The day's first three requests done: three more go up.",[['success_notification',0.7]]),
  SM('festival_win',"Shops, gifts and friends","Festival: first place","Winning first place at a festival.",[['level_up']]),
  SM('festival_place',"Shops, gifts and friends","Festival: a prize","Second or third place at a festival.",[['buy']]),
  SM('crate_knock',"Shops, gifts and friends","Mystery Crate wobbles","Each of the three knocks as Panama's Mystery Crate is about to open.",[['wood_step',0.9]]),
  SM('crate_open',"Shops, gifts and friends","Mystery Crate opens","Panama's Mystery Crate going up in a puff of dust, and what was in it.",[['whoosh',0.8],['low_boom',0.3],['magic_sparkle',0.6,130]]),
  SM('prescription',"Shops, gifts and friends","Doc's prescription","Doc fills her prescription.",[['get_key_item']]),
  SM('park_candle',"Shops, gifts and friends","A candle on the bay","Sister Colette's evening: a little boat with a candle in it, let go.",[],{madeup:"one soft high note"}),
  SM('park_label',"Shops, gifts and friends","The label maker","Lil's evening: a label printed and stuck on.",[],{madeup:"two clicks"}),
  SM('park_snip',"Shops, gifts and friends","Pruning","Gerald's morning: a snip of the shears.",[],{madeup:"a quick snip"}),
  SM('chess_move',"Shops, gifts and friends","A chess piece set down","Phil's afternoon: her move.",[],{madeup:"a wooden knock"}),
  SM('dizzy_biscuit',"Shops, gifts and friends","Dizzy eats her biscuit","The first night, by the fire: a few crunches.",[['eat_crop']],{madeup:"a crunch"}),
  SM('films_hung',"Shops, gifts and friends","Films handed to Doc","Doc hangs up the films she brings him.",[['correct_order']]),
  SM('changed_clothes',"Shops, gifts and friends","Changed","She steps out of the boutique's curtain in her new look.",[['equip']]),
  SM('armoire_open',"Shops, gifts and friends","The armoire opens","Its door swinging open as she changes at home.",[['open_door',0.35]]),
  SM('armoire_close',"Shops, gifts and friends","The armoire shuts","Its door shutting as she comes out.",[['close_door',0.3]]),
  SM('wardrobe_look',"Shops, gifts and friends","A look picked at home","Picking an outfit at her wardrobe at home.",[['equip']],{note:"(Confirm plays if this has no sound)"}),
  SM('revive_item',"Shops, gifts and friends","Back on their feet","Someone brought back up by an item in a fight.",[['holy_spell']]),
  /* Heartwood and trees */
  SM('tree_node',"Heartwood and trees","A skill tree node grows","Growing a node on a friend's skill tree.",[['magic_sparkle']],{note:"(Level up plays if this has no sound)"}),
  SM('tree_branch',"Heartwood and trees","A whole branch in leaf","The last node of a skill tree's branch grown: the branch bursts into leaf.",[],{madeup:"a run of flute notes going up"}),
  SM('tree_root_full',"Heartwood and trees","A whole root grown","The last node of a skill tree's root grown: its rootlets and moss spread.",[],{madeup:"four soft flute notes"}),
  SM('hw_root',"Heartwood and trees","A Heartwood root grows","Growing one of the Heartwood's roots.",[['fantasy_flute_stinger']],{note:"(Level up plays if this has no sound)"}),
  SM('hw_open',"Heartwood and trees","Opening the Heartwood","Opening the Heartwood's page in the menu.",[['heartwood']],{madeup:"a rising flute shimmer"}),
  SM('hw_stage',"Heartwood and trees","The Heartwood grows","The Heartwood in the garden grows to a new stage.",[['get_key_item']]),
  SM('seed_planted',"Heartwood and trees","The seed is planted","Planting the Heartwood Seed.",[['magic_appear']],{note:"(Got something! plays if this has no sound)"}),
  /* Fishing */
  SM('fish_start',"Fishing","Fishing begins","Starting to fish.",[['fishing_start']]),
  SM('fish_cast',"Fishing","Casting","Casting the line.",[['fishing_casting']]),
  SM('fish_bite',"Fishing","A bite","A fish takes the bait.",[['fishing_bite']]),
  SM('fish_hook',"Fishing","Setting the hook","Setting the hook on a bite.",[['fishing_set_the_hook']]),
  SM('fish_reel',"Fishing","Reeling (loop)","The reel turning, as long as she reels.",[['fishing_reeling']],{loop:true}),
  SM('fish_snap',"Fishing","The line snaps","Too much tension, or a fish too strong for the rod.",[['fishing_line_break']]),
  SM('fish_away',"Fishing","It got away","The fish runs all the line out.",[['fishing_casting']]),
  SM('fish_caught',"Fishing","Caught!","Landing a fish.",[['catch_fish']]),
  SM('fish_tired',"Fishing","It's tiring","A hooked fish runs out of fight.",[['droplet',0.7]]),
  SM('fish_wall_open',"Fishing","Record wall","Reading Cap'n's Record Wall at the Chumgrinder.",[['menu_confirm']]),
  SM('fish_wall_pin',"Fishing","Pinned on the wall","Cap'n pins a record catch on his wall (and pays a bounty).",[['correct_order']]),
  /* Cooking */
  SM('cook_chop',"Cooking","Chopping","Each chop of the knife.",[['chop_food_one_chop',0.9]]),
  SM('cook_flip',"Cooking","Flipping","Each flip in the pan.",[['cooking_stir',0.8]]),
  SM('cook_stir',"Cooking","Stirring","Stirring the pot, now and then while it's held.",[['cooking_stir',0.5]]),
  SM('cook_sizzle',"Cooking","Sizzling (loop)","The pan on the stove while she flips.",[['cook_on_stove',0.5]],{loop:true}),
  SM('cook_boil',"Cooking","Boiling (loop)","The pot boiling while she stirs.",[['boil_water',0.5]],{loop:true}),
  SM('cook_mash',"Cooking","Mashing","Each push of the masher.",[['pinch',0.45]]),
  SM('cook_bake',"Cooking","The oven (loop)","The oven while something bakes.",[['cook_on_stove',0.22]],{loop:true}),
  SM('cook_smell',"Cooking","Nearly done","A few moments before what's in the oven is golden.",[['bubbles_short',0.25]]),
  SM('cook_ding',"Cooking","Out of the oven","Taking it out.",[['close_door',0.45]]),
  SM('cook_done',"Cooking","A dish made","A dish finished at the stove.",[['correct_order']]),
  SM('cook_quick',"Cooking","A dish made (no stove game)","A dish made straight from the recipe list.",[['eat_crop']],{note:"(Confirm plays if this has no sound)"}),
  SM('cook_perfect',"Cooking","Three stars","A three-star dish.",[['level_up']]),
  SM('cook_good',"Cooking","One or two stars","A dish with fewer than three stars.",[['get_key_item']]),
  /* Animals and voices */
  SM('hoa_giggle',"Animals and voices","The pipes","A child's giggle from under the HOA President's floor. \"That's the PIPES.\"",[],{madeup:"a small, muffled giggle"}),
  SM('kath_yowl',"Animals and voices","A yowl in the dunes","Kathmandu, a long way off, before he shows himself on the dune trail.",[],{madeup:"Tituba's meow, slowed right down, with an echo"}),
  SM('flor_splash',"Animals and voices","Florida Man's cannonball","Off the dock, once he's been beaten.",[['jump_in_water']]),
  SM('bella_lick',"Animals and voices","Bella licks Kaitlyn's face","The end of Bella's evening at Bayside Park.",[['bella_lick']],{madeup:"two big wet slurps"}),
  SM('oximeter',"Animals and voices","Doc's pulse oximeter","Each beep, quicker and quicker, as Kaitlyn kisses Doc at Bayside Park.",[['oximeter']],{madeup:"a soft beep"}),
  SM('bella_bark',"Animals and voices","Bella barks","Bella's lines with a bark or a yap.",[['bella_bark']],{madeup:"a little yap"}),
  SM('bella_whine',"Animals and voices","Bella whines","Bella's whining lines, and while she waits outside the Tipsy Toad.",[['bella_whine']],{madeup:"a whine"}),
  SM('bella_tilt',"Animals and voices","Bella tilts her head","Bella's head-tilt lines.",[['bella_tilt']],{madeup:"a curious chirp"}),
  SM('bella_growl',"Animals and voices","Bella growls","Bella's growling lines.",[['dog_growl',0.3]]),
  SM('dart_hit',"Animals and voices","A dart in the board","Scooter throwing darts in the Tipsy Toad.",[],{madeup:"a small thock"}),
  SM('titu_pick',"Animals and voices","Tituba picks a lock","Her paws at the lock of a chest.",[['pinch',0.5],['snap_1',0.25,420],['pinch',0.4,760]]),
  SM('titu_cough',"Animals and voices","Tituba coughs something up","Her hacking, by the chest she couldn't open.",[],{madeup:"dry little hacks"}),
  SM('titu_key',"Animals and voices","The key lands","The key she coughed up, bouncing on the ground.",[],{madeup:"a small metal tink"}),
  SM('tituba_meow',"Animals and voices","Tituba meows","Tituba's lines with a meow.",[['tituba_meow']]),
  SM('tiny_tweet',"Animals and voices","Tiny One tweets","Tiny One's lines that start with a tweet.",[['tiny_tweet',0.8]]),
  SM('dizzy_fall',"Animals and voices","Dizzy falls down the steps","Dizzy tumbling down the porch steps (the opening, and her first night).",[['dizzy_fall']],{madeup:"claws scrabbling and a bump on each step"}),
  SM('dizzy_cry',"Animals and voices","Dizzy cries where she fell","Dizzy lying at the foot of the steps, till Kaitlyn strokes her: over and over, with a breath between, fainter from further off.",[['dizzy_cry',0.7]],{loop:true}),
  /* Story */
  SM('op_beams',"Story","Sunbeams over the grave","The light coming down over Grandma's grave in the opening.",[['heartwood',0.9]]),
  SM('eureka',"Story","Eureka!","Someone cracks the case: the cut-in with a finger up (after a hint about Sister Colette, and everyone's at once at Raisin Hell).",[],{madeup:"strings gasping upward and a bell"}),
  SM('lights_out',"Story","The lights go low","Sister Colette at the bar at Raisin Hell: the lights dim, the music stops and the fire goes out.",[],{madeup:"a low hum sinking away and a hiss"}),
  SM('night_shade',"Story","The thing by the tree","A faint \"ghee ghee ghee\" as the shadow by the Heartwood scurries off, the first night.",[['gheegheeghee_(head_1)',0.16]]),
  SM('well_giggle',"Story","Down the well: a giggle","The \"ghee ghee ghee\" ahead of her, on the second night and down the well: now this one, now the next.",[['gheegheeghee_(head_1)',0.62]]),
  SM('well_giggle2',"Story","Down the well: the other giggle","As the one above.",[['gheegheeghee_(head_2)',0.62]]),
  SM('well_play',"Story","Down the well: \"Play with me\"","From the bottom of the well, the second night.",[['play_with_me',1.7]]),
  SM('well_rope',"Story","The well's rope","Kaitlyn climbing down the rope, or up.",[],{madeup:"a rope creaking"}),
  SM('well_cold',"Story","Cold air from the small hole","Once the Doll's mended.",[],{madeup:"wind"}),
  SM('ship_pole',"Story","Panama's boat: the pole","Each push of the pole on the way over to the ship.",[],{madeup:"a swirl of water"}),
  SM('ship_bell_gundeck',"Story","The ship's bells: gun deck","The first of the four notes (E, green).",[],{madeup:"a bell"}),
  SM('ship_bell_galley',"Story","The ship's bells: galley","The second (high C, yellow).",[],{madeup:"a bell"}),
  SM('ship_bell_shipdeck',"Story","The ship's bells: main deck","The third (G, red). Also as the Captain starts the night again.",[],{madeup:"a bell"}),
  SM('ship_bell_hold',"Story","The ship's bells: the cracked one","The last (low C, blue), cracked.",[],{madeup:"a cracked bell"}),
  SM('ship_whistle_gundeck',"Story","The crew whistling: 1st note","The crew's four notes, over and over (E).",[],{madeup:"a whistle"}),
  SM('ship_whistle_galley',"Story","The crew whistling: 2nd note","(High C)",[],{madeup:"a whistle"}),
  SM('ship_whistle_shipdeck',"Story","The crew whistling: 3rd note","(G)",[],{madeup:"a whistle"}),
  SM('ship_whistle_hold',"Story","The crew whistling: 4th note","(Low C)",[],{madeup:"a whistle"}),
  SM('ship_rope',"Story","The rope comes undone","Across the quarterdeck's steps, once the bells are right.",[],{madeup:"rope and a thud"}),
  SM('ship_lamp',"Story","A ship's lantern goes out","Kaitlyn putting one out on the main deck.",[],{madeup:"a puff"}),
  SM('ship_guns_roll',"Story","The Captain: the guns run out","A round before his Broadside.",[],{madeup:"rumbling"}),
  SM('ship_guns',"Story","The Captain: Broadside","As it fires.",[],{madeup:"four cannons"}),
  SM('ship_pen',"Story","Pen in the order book","Ginger crossing out and writing in; and Greg's marker.",[],{madeup:"scratching"}),
  SM('ship_locker_turn',"Story","Greg's locker: a letter turns","",[],{madeup:"a click"}),
  SM('ship_locker_knock',"Story","Greg's locker: one knock","From the inside, for a wrong name.",[],{madeup:"a knock"}),
  SM('ship_locker_open',"Story","Greg's locker opens","",[],{madeup:"a creak"}),
  SM('doll_up',"Story","The Doll looks up","Her head coming up, at the tea table.",[],{madeup:"nothing"}),
  SM('doll_rip',"Story","The Doll tears in two","Half way through her fight.",[],{madeup:"cloth tearing"}),
  SM('doll_stitch',"Story","A needle and thread","The Doll sewing herself up, and Kaitlyn mending her.",[],{madeup:"thread pulled through cloth"}),
  /* The dungeons' pests (90-dungeon-pests.js) */
  SM('jack_wind',"Fights","The jack-in-the-box winds up","Its tune, getting slower: the next hit's a big one.",[],{madeup:"a music box, running down"}),
  SM('jack_pop',"Fights","Pop!","The jack-in-the-box, as a fight with it begins.",[['snap',0.9],['punch_strong',0.5,40]]),
  SM('jack_giggle',"Fights","The jack-in-the-box's giggle","Very quiet, as it's beaten.",[['gheegheeghee_(head_1)',0.3]]),
  SM('mourn_wail',"Animals and voices","The Mourner's wail","On the map, as it sees her: she can't move.",[['ghost_sound_scream',0.7]]),
  SM('cannon_fire',"Fights","The loose cannon","It goes off, at anyone.",[['thunder',0.6],['low_boom',0.9]]),
  SM('drac_dash',"Fights","Dracula's backdash","Each of his two quick dashes home after a swing.",[],{madeup:"a coat sweeping past, boots brushing the ground"}),
  SM('drum_roll',"Fights","The Tin Drummer's roll","The other pests fall in step.",[],{madeup:"a snare drum"}),
  SM('pest_snag',"Fights","Something's snatched","A bilge rat or a dead gull takes a thing out of the bag.",[['pickup',0.8]]),
  SM('pest_dig',"Fights","Down a hole","The gravedigger mole and the mole cricket digging in, and coming up.",[['gravel_step',1],['gravel_step',0.9,110],['clearing_a_dead_plant',0.6]]),
  SM('bingbong_hello',"Animals and voices","I am Bingbong","A fight with Bingbong in it starting.",[['i_am_bingbong']]),
  SM('panjr_hello',"Animals and voices","Panama Jr. steps up","A fight with Panama Jr. or Panama Jr. Jr. starting: he's made of wood.",[['wood_step',0.9],['wood_step',0.9,170],['wood_step',1,520]]),
  SM('onighee_hello',"Story","The Onighee: \"Play with me\"","The fight with the Onighee starting, under the Heartwood (it has one head then).",[['play_with_me_(one_head)']]),
  SM('end_pup',"Story","The ending: a light at the tree","The light that waits for Dizzy, in the ending.",[['mystical_chime',0.7]]),
  SM('end_tree',"Story","The ending: the tree","The Heartwood at the very end.",[['heartwood']]),
  /* Rhythm game */
  SM('rank_stamp',"Rhythm game","The score's stamp","The rank stamped on a song's score.",[['stamp']],{madeup:"a thump"}),
  SM('frogs_approve',"Rhythm game","The frogs approve","With the stamp, on a song good enough for \"the frogs approve!\" (an S; not at Ginger's stand).",[]),
  /* Big Bro's Backyard (67-backyard.js) */
  SM('yard_start',"Big Bro's Backyard","The kicks begin","The first pad's about to come up.",[['battle_start',0.45]]),
  SM('yard_kick',"Big Bro's Backyard","A good kick","A kick on the pad, near enough on time.",[['kick_hit',0.7]]),
  SM('yard_perfect',"Big Bro's Backyard","A perfect kick","A kick right as the ring closes.",[['punch_strong',0.95],['kick_hit',0.4]]),
  SM('yard_miss',"Big Bro's Backyard","A miss","The wrong height, or too early or late.",[['miss',0.6]]),
  SM('yard_switch',"Big Bro's Backyard","He switches","Chason moves the pads at the last moment.",[['whoosh',0.45]]),
  SM('yard_hold',"Big Bro's Backyard","Winding up","Holding for the big one.",[['focus',0.45]]),
  SM('yard_big',"Big Bro's Backyard","The big one lands","Let go in the gold.",[['critical_hit',0.75],['heavy_hit',0.7]]),
  SM('yard_done',"Big Bro's Backyard","All done","The card after the last kick.",[['success_notification',0.7]]),
  SM('yard_belt',"Big Bro's Backyard","A new belt","The card, when she's earned a new belt.",[['get_key_item']]),
  SM('yard_tell',"Big Bro's Backyard","He's about to switch","A glint at his eye and a shimmy of the pads, from his call till he moves them.",[['pickup',0.6]]),
  SM('yard_won',"Big Bro's Backyard","A challenge won","The card, when she's matched a rival's form or better.",[['success_notification',0.7],['get_key_item',0.6,350]]),
  SM('yard_lost',"Big Bro's Backyard","A challenge lost","The card, when the rival's form was better.",[['fail_level',0.45]]),
  SM('yard_gift',"Big Bro's Backyard","Sister Colette's gift","The card, the first time, when she's given Kaitlyn the cheongsam.",[['get_key_item']]),
  SM('yard_colette_kick',"Big Bro's Backyard","Sister Colette's kick","Her one kick, as Chason leaves the ground.",[['cinematic_impact',0.9],['critical_hit',0.8],['whoosh',0.6,120]]),
  SM('yard_colette_star',"Big Bro's Backyard","Chason, a star","The twinkle in the sky where he went.",[['magic_sparkle',0.55]]),
  SM('yard_colette_land',"Big Bro's Backyard","Chason lands","Somewhere past the fence.",[['low_boom',0.6],['crows',0.4,350]]),
  /* Cooking, since the kitchen was redone (54-cooking.js) */
  SM('cook_count',"Cooking","Three, two, one","Each count before a step at the stove begins.",[],{madeup:"a soft tick"}),
  SM('cook_go',"Cooking","Go!","A step at the stove beginning.",[],{madeup:"a higher tick"}),
  SM('cook_shake',"Cooking","A dash from the shaker","Each shake of salt or sugar.",[],{madeup:"a tiny rattle"}),
  SM('cook_step_best',"Cooking","A step done perfectly","A step at the stove that went just right.",[['correct_order']]),
  SM('cook_step_good',"Cooking","A step done well","A step at the stove that went well enough.",[['menu_confirm']]),
  SM('cook_step_bad',"Cooking","A step gone wrong","A step at the stove that went badly.",[['burn_food',0.6]]),
  SM('cook_verdict',"Cooking","The verdict","The judging's words coming up under a finished dish's stars.",[['stamp',0.7]]),
];
const SFX_BY_ID={}; SFX_MOMENTS.forEach(m=>SFX_BY_ID[m.id]=m);
/* footsteps: the ground's sound -> its moment */
const STEP_MOMENT={grass_step:'step_grass',gravel_step:'step_gravel',hardwood_step:'step_hardwood',wood_step:'step_wood',carpet_step:'step_carpet',tile_step:'step_tile',sand_step:'step_sand',light_snow_step:'step_snow'};
/* what a moment plays now: the editor's choice, else as made */
function sfxList(id){ const M=typeof SFX_MAP!=='undefined'&&SFX_MAP[id]; return M?M:SFX_BY_ID[id]?SFX_BY_ID[id].def:[{key:id,vol:1,delay:0}]; }
const sfxChosen=id=>typeof SFX_MAP!=='undefined'&&!!SFX_MAP[id];
/* play a moment (vol: the caller's own share, as sfx's). It gives back how long its first sound lasts, as sfx does: 0 if
   nothing it lists exists (the caller may make something up); a sound chosen as nothing in the editor counts as played */
/* her shouts as she kicks (KICK_SHOUTS, KARATE_SHOUTS in 01-content.js): silent until there's a recording */
[[KICK_SHOUTS,"a plain kick"],[KARATE_SHOUTS,"Karate Kick, Harvest Moon or Hurricane Kick"]].forEach(([L,w])=>L.forEach(([id,t])=>SFX_MOMENTS.push(SM('shout_'+id,"Kaitlyn's shouts",'"'+t+'"',"Now and then as she starts "+w+": her voice saying it.",[['shout_'+id]],{madeup:"nothing yet: it's waiting to be recorded"}))));
const shoutReady=id=>typeof SOUNDS!=='undefined'&&sfxList('shout_'+id).some(s=>SOUNDS[s.key]);
function sfxAt(id,vol=1,cat,pan){
  const L=sfxList(id); let got=0;
  L.forEach((s,i)=>{ const v=vol*(s.vol??1);
    if(s.delay>0){ if(typeof SOUNDS!=='undefined'&&SOUNDS[s.key]){ setTimeout(()=>sfx(s.key,v,cat,pan),s.delay); if(!got) got=soundDur(s.key)||0.01; } }
    else { const d=sfx(s.key,v,cat,pan); if(d>0&&!got) got=d; } });
  if(!got&&!L.length&&sfxChosen(id)) return 0.001;
  return got; }
/* a moment that repeats (fishing's reel, the stove): its first sound, as sfxLoop */
function sfxLoopAt(id,vol=1,rate=1){ const s=sfxList(id)[0]; return s?sfxLoop(s.key,vol*(s.vol??1),rate):null; }
