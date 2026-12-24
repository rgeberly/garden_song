/* the gold outlines round what A will act on (js/49-highlights.js): by place, then by name, in that place's own px
   (the house's 512 x 683, a room's 600 square, the garden's 864...). pts: the outline; foot: the y it stands at,
   when she can be behind it; over: drawn over everything (a door behind a post, a room's near wall); note: for us.
   A door's name is the place it leads to, a room's way out is "out"; any other name shows once the game asks for it.
   Made by the prop editor's Highlights layer (tools/prop-editor.html); it can be edited by hand too, kept as JSON. */
const HIGHLIGHTS={
"town":{
  "bar":{"pts":[[424,178],[422.5,150],[425,145],[429.5,141.4],[435,141.2],[439.8,144.4],[442.6,151],[442.6,184]]},
  "cafe":{"pts":[[146.7,258],[163.8,251.3],[163.8,290],[146.7,296.7]]},
  "fishshop":{"pts":[[493.8,237.5],[513.7,240.5],[513.7,288.5],[493.8,281]]},
  "music":{"pts":[[270,211],[289.3,207.5],[289.3,249.5],[270,257.5]]}
},
"square":{
  "church":{"pts":[[230.9,389.1],[230.9,337.5],[236.7,322.3],[243.8,314.1],[250.3,309.8],[256.6,312.9],[262,321.1],[264.8,335.2],[264.8,377.8]]},
  "clinic":{"pts":[[502,311.7],[527.8,319.9],[527.8,380.2],[502,370.3]]}
},
"beach":{
  "boutique":{"pts":[[495.2,187.9],[516.5,202.7],[516.5,261],[496.1,248.1]],"note":"its front door, under the sign at the top of the porch steps (the user, Dec 21; it was the side door)"},
  "cabana":{"pts":[[104.5,475],[125.5,466.5],[125.5,499.5],[104.5,508]],"foot":532,"over":true,"note":"its door, whole, over the porch's post and awning (the user, Dec 21)"}
},
"garden":{
  "house":{"pts":[[640.7,198.2],[677,208.6],[676.4,263.2],[640.2,247.2]],"over":true,"note":"the whole door, behind the porch's post that crosses it: the user's own outline, Dec 20"}
},
"mountain":{
  "cabin":{"pts":[[702.8,642.2],[714.7,643.8],[714.7,677.3],[702.8,674.9]]}
},
"cafe":{
  "out":{"pts":[[267.8,481],[332.8,481],[330,572.5],[269,572.5]],"over":true,"note":"the rooms' ways out: each its own door since Dec 20"}
},
"music":{
  "out":{"pts":[[260.7,468.8],[339.3,468.8],[336.6,570],[264.3,570]],"over":true}
},
"fishshop":{
  "out":{"pts":[[262.5,475.2],[328,475.2],[325.8,570.7],[265.7,570.7]],"over":true},
  "records":{"pts":[[161,113],[231,113],[231,165],[161,164]],"note":"Cap'n's Record Wall, the board of notes by the lures (70-fish-wall.js)"}
},
"bar":{
  "out":{"pts":[[263.4,570],[260.7,498],[262.5,489.3],[267.8,479.3],[276.6,471],[287,466.4],[300,464.9],[313,466.4],[323.4,471],[332.2,479.3],[337.5,489.3],[339.3,498],[338.7,570]],"over":true}
},
"clinic":{
  "out":{"pts":[[269,484],[331.6,484],[329.3,572.2],[271.3,572.2]],"over":true}
},
"church":{
  "out":{"pts":[[254.5,570],[254.5,499],[257,488],[263,477],[272,468.5],[284,462.5],[299,458.6],[314,462.5],[327,468.5],[337,477],[344,488],[347,499],[347,570]],"over":true}
},
"boutique":{
  "out":{"pts":[[263.7,470],[335.7,470],[332.2,570.7],[267.8,570.7]],"over":true},
  "mirror":{"pts":[[109.8,172.5],[131.5,167],[154.5,267],[134.5,279]],"foot":279},
  "vanity":{"pts":[[50.5,343.7],[58.5,337],[66,346],[69.8,362.8],[117,364],[93.5,420],[90,436],[44,434],[44,417],[50.5,404],[48,363]],"foot":436}
},
"graveyard":{
  "grave":{"pts":[[360,366],[360,333],[365,325],[375.5,322],[385,324],[390.5,331],[390.5,360],[397,365],[412,371],[430,382],[450,392.5],[447,401],[435,405.5],[423,408.5],[406,404],[390,398],[378,390],[366,380.6],[359.4,380],[353.7,373]],"foot":372}
},
"house":{
  "out":{"pts":[[212,532.7],[301,532.7],[297.5,649.5],[215,649.5]],"over":true},
  "bed":{"pts":[[139,164],[150,161],[175,158],[198,161],[211,164],[213,200],[216,222],[209,268],[205,295],[123,288],[121,250],[130,205],[138,197]]},
  "stove":{"pts":[[361,262],[363,243.5],[418.5,241],[424.5,283],[373,282.5],[372,316],[366.5,320],[358.5,282]]},
  "wardrobe":{"pts":[[84,231],[118,231],[130,343],[112,392],[83,392],[62,282]],"foot":392,"over":true,"note":"the armoire against the west wall, south of the bed, all of it, over the hutch: its foot's behind the hutch (the user, Dec 21)"},
  "stand":{"pts":[[180,347.3],[216,333.7],[227.5,360.8],[206.6,369.5],[207.8,408.3],[222.4,427.8],[221,429],[207,416.8],[194.7,429.8],[192.5,428],[205,410.8],[203.7,371.5],[189,376.6]],"foot":428}
}
};
