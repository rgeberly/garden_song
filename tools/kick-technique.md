# From a how-to picture to an animation (Jan 1, 2027)

The user's idea: find a "spin kick tutorial" picture, have Gemini redraw its steps as Kaitlyn, and work from those. It gave Nightbloom's map kick,
and it suits any move with a shape to it: a kick, a spin, a flip, a sword form. The steps say what a description leaves out.

1. **Find the steps.** Search for "<move> tutorial" or "in 7 steps". Write each step down in a few plain words (twist, back to us, knee up, leg
   straight, hook round, boot down). These words are half of the result: they go in every prompt.
2. **Have them drawn as her.** Give Gemini (or an AutoSprite pose) the how-to picture and her own reference picture: same outfit, in its key colours,
   on plain grey, every figure the same size, none overlapping. The spacing needn't be even: these are key poses, not frames.
3. **Cut them out to one size on one floor.** Each to a 1024 px square, standing height about 60% of it, the standing boot on the same spot, room all
   round for a straight leg (`overnight/spin/cut.py` did it). Save each as a pose of the AutoSprite character (`save_pose`, free).
4. **Make clips, one of two ways** (turbo, 5 credits each, 512 px cells, every frame, `raw_prompt`):
   - *Between key poses:* first and last pose pinned to two of them, two or three clips in a row, joined where they share a pose. It follows the
     how-to closely. Nightbloom's kick to the west was made so, in three clips.
   - *One clip from her standing pose*, pinned first and last, with the steps in words and where the leg goes in the picture ("toward the lower LEFT
     corner"). Cheaper, and how the other directions were done. About one in three leaves the spin out: look before going on.
   End every prompt with: her standing foot stays on the same spot, she stays the same size, fixed camera, plain grey background.
5. **An eight-direction pack** (15 credits) keeps one spin the same all the way round, but gives no room: a straight leg is cut off at the cell's edge.
   Use its frames where the leg is whole, and single clips for the rest.
6. **Look at every frame**, big, on a bright colour. Leave out smeared ones, doubled boots and cut-off legs. Grey left between an arm and her side:
   `python overnight/spin/degrey.py <sheets>`.
7. **Pick the frames unevenly.** About 15 for a spin: every second or third on the way in, nearly every one where the blow lands, then wider steps and
   a soft stop. Nightbloom's lasts about 620 ms and lands after 155 (`KK.spin`, `spinAt`, js/141-map-kick.js). `overnight/spin/asm.py <direction> <clip>@<frames> ...` lays them out, her standing
   frame first; `tools/build_outfit_moves.py kick nb` builds the sheet (`HIT`: which frame lands).
8. **If her size drifts,** the clip didn't start from the game's own picture of her. Pin that direction's own idle frame, first and last (the
   sundress's kicks: done so, she's the same height to the pixel).

For a fight: the same clips at 512 px are big enough for a battle row, and the seven key poses are already seen from her fighting side.
