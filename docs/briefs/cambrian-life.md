# The Cambrian comes alive (2026-12-18)

Mario, 2026-12-18: the Cambrian is to move like the Ordovician. Steps 3 to 6 of `motion-plan.md`; its rules
apply to every stage here. `era-cambrian.md` stays the brief of this world: its decisions (true scale, a deep
basin, soft light, no visible surface) are not touched.

## What is there now (read in the code on 2026-12-18, not run)

Nothing in `source/eras/cambrian/` has changed since 2026-11-17.

| Kind | How it moves now |
|---|---|
| specks | sink at 8 cm/s and slide sideways at 5 cm/s, always the same (`DRIFT` in `air.js`). No gusts |
| `siphusauctum`, `vauxia`, `algae` | no current reaches them (`standSway` and `gust` do not exist in this era) |
| `anomalocaris` (0.38 m) | an oval path like a train on rails, at one speed. Flaps in a wave, arms curl slowly, eyes look about |
| `opabinia` (0.07 m) | a round low over the mud. The trunk feels over the mud and brings the claw to the mouth |
| `marrella` (to 0.025 m) | swarms on a round; each animal wanders about its place in the swarm; legs, gills, feelers, paddles move |
| `metaspriggina` (0.06 m) | shoals on a long round beside the wall, swimming like eels |
| `burgessomedusa` (bell 0.2 m) | drifts about one place, pulses, tentacles follow like whips |
| `hallucigenia`, `olenoides` | each walks round a small regular polygon: stop at a corner, turn on the spot, walk on. No foot slides |

`fract` or `floor` stand in the vertex shaders of `anomalocaris`, `opabinia`, `marrella` (one each) and the
jellyfish (two): rule 4 of the plan asks what each of them does.

## Stage A: a current in a deep, quiet basin

As stages J, K and L of `ordovician-life.md` and section W of `qa/devonian.md`, carried over to this sea. The
hooks of the engine exist (`snowDrift`, `snowSize`, `snowLit`, `SNOWB`, `standSway`). All numbers are estimates.

1. Copy `FLOW`, `gust`, `gustS` and their twins into this era. The current runs along the wall.
2. This is deep, still water: the current is slow and its gusts are long and soft. On average 5 cm/s as now,
   swelling to about twice that and falling to nearly nothing, over 20 to 60 s. No surge of waves: the surface
   is far away.
3. **The specks** drift with it and keep sinking as now. Three sizes. More of them near the diver if
   `bench.mjs` allows. No streaks: nothing here is fast.
4. **The fields of tulip animals are the showpiece.** There are thousands, in dense fields. Each leans
   downstream: the stalk bends, the cup lags behind and nods. When a gust passes, a wave of leaning runs over
   the field, as wind runs over a field of grain, and one sees it coming. Each has its own stiffness and its own
   small sway on top.
5. **Sponges** are stiff: only their thin tips give a little. **Algae** threads stream downstream and ripples
   run along them; the threads that hang on the wall swing.
6. **The jellyfish** are carried: a gust shifts them by a hand's width and their tentacles stream to the lee
   side. They stay about their places.
7. The other animals do not change their paths because of the current (as W5). The mud stays as it is.
8. The haze, the light and the colour of the water stay.

**Check:** the fastest speck in cm/s; two pictures of one field from one place, lull and gust (`flow-lull.png`,
`flow-gust.png`); eight pictures of a gust crossing a field, 0.5 s apart (`field-0..7.png`); `bench.mjs` before
and after.

### A-2. As built (Claude, 2026-12-18; not yet looked at by Mario)

All numbers are estimates: no source says how fast this water ran or how stiff a tulip animal was.
`node tools/flow.mjs cambrian --mat 2,3` prints every number of this section again.

- **The current** (`FLOW`, `gust`, `gustS` in `air.js`, with `FLOWJ`, `gustJ`, `gustSJ`) runs south along the
  wall, a little towards it: `(-0.14, -0.99)`. On the mean 5.0 cm/s; at test pose 1 between 0.7 and 9.4 cm/s in
  ten minutes, a gust every 30 s on the mean (7.5 to 63 s apart). A gust is a front across the current that
  travels downstream at 0.5 m/s, so a field far upstream leans first. No surge of waves.
- **Specks:** 60,000 in a box of 24 m around the diver (before: 70,000 in a box of 44 m), about five times as
  many within 10 m. Three sizes: dust of 1 to 2 mm (nine in ten), flakes of 3 to 4.5 mm, a few shreds of 5 to
  8 mm. They sink at 8 cm/s as before and go with the surge of the current. The fastest goes 14.9 cm/s, so no
  streaks. They light up only within 10 m (`snowLit`), so the far wall does not fill with points.
- **Tulip animals** (`standSway3` in `look.js`): the stalk bends as an arc that keeps its length, the cup sits
  stiff on a short neck, comes half a second late and nods. The top of an animal leans 11 degrees on the mean,
  under 1 in the deepest lull, 27 in the strongest gust, 30 at most, and moves up to 10.8 cm. While a gust is
  strong, waves of deeper leaning run over the field 2 m apart at 45 cm/s (`fieldWave`), each field with fronts
  that are a little curved. Stiffness, lag and the small sway of its own come from the seed of each animal.
- **Sponges** now sway too (their last instance number is -1): only towards the tips, 0.5 cm at most.
- **Algae** (`leafSway` in `look.js`): every thread is turned downstream at load time (`FLOWY` in `world.js`)
  and is pulled further over in a gust without getting longer; ripples run from foot to tip; a thread that hangs
  on the wall swings.
- **Jellyfish** go with two fifths of the surge: 10 cm at most from their path, and their tentacles stream to
  the lee side. `zooMedusa` repeats it. (With the whole surge they went 26 cm: too far for a hand's width.)
- **The engine** got two optional pieces, in general terms: `standSway3` in `LOOK.move` and `leafSway` in
  `LOOK.leaf`. An era without them gets the same shader text as before (checked for `today`, `ordovician` and
  `devonian` with `shaders.cjs`).
- **Tools:** `flow.mjs` is new; `poses.mjs` got `--pose` and `--times`.
- **Not changed:** the paths of all other animals, the mud, haze, light and colour of the water. Of the world's
  77 buffers 70 are the same as before; the other seven are the leaves, the specks and the sway flag of the
  three sponge kinds.
- **Open:** the normals of a bent tulip animal are not turned with it (at 30 degrees its shading is that of an
  upright one); the zoo's place for the field does not lean; the wave was judged on still pictures only.

## Stage B: the two hunters

All numbers are estimates; the "Movement" column of `era-cambrian.md` decides where it says otherwise.

**`anomalocaris`, the big hunter.**

1. A long wandering closed path through its part of the sea instead of the oval: several times as long as
   now, over more than one garden, so that no two minutes look alike. Print the turn it can bend through now and
   keep the path wider than that.
2. Three ways of going, passing into one another smoothly:
   - cruising, as now, the speed swelling and ebbing;
   - searching: slow and low over a garden for 5 to 15 s, the flaps beating slowly, the body level, the eye
     stalks turning more, the arms reaching forward and opening;
   - a dash every 40 to 90 s: the flaps beat fast for 1 to 2 s, the arms spread, close and curl to the mouth,
     then a glide with the flaps nearly still.
3. It turns as a body with many fins turns: the flaps on the outside of the turn beat wider, the body bends
   into the turn and banks.
4. It rises and sinks over the swells of the floor in long waves, the head leading.

**`opabinia`.**

5. A wandering path low over the mud that follows the swells, instead of the round.
6. Stop and go: it slows almost to a halt where the trunk feels over the mud, and swims on between. While
   the claw goes to the mouth it glides. The trunk sweeps left and right as it feels, not only down.
7. The flaps beat with the speed: slow when it lingers, fast when it moves on.

**Check:** the tables of rules 2, 4 and 6; `swim-0..7.png` for both; eight pictures of one dash of
`anomalocaris` from the side, 0.25 s apart (`dash-0..7.png`); `ways.mjs` (it measures the ground under
`opabinia` exactly).

## Stage C: swarm, shoal and jellyfish

All numbers are estimates.

**`marrella`.**

1. The swarm follows a wandering path near the ground and changes its outline slowly, thick in the middle
   and thin at the rim.
2. Each animal swims in spurts: a few strokes of the paddles, then it sinks a little, then again. Some settle
   near the mud for a moment and rise again. Legs, gills and feelers as now.

**`metaspriggina`.**

3. The shoal keeps to the wall but not to one line: it comes closer and moves off, rises and sinks, speeds up
   and slows down.
4. A shoal has a shape that lives: longer when fast, a bunch when slow. When it turns, the turn runs through
   it from the front to the rear in 0.2 to 0.4 s.
5. Now and then one fish darts a body length or two to the side and falls back.

**`burgessomedusa`.**

6. It pulses in bouts: three to six pulses, then it rests and sinks slowly with the tentacles spread, then
   again. Each its own rhythm.
7. The bell leans the way it travels, slowly. The carrying by the current is stage A.

**Check:** the tables of rules 2, 4 and 6; from 3 m, eight pictures 0.5 s apart of one shoal turning
(`shoal-0..7.png`) and of one swarm (`swarm-0..7.png`); eight of one bout of a jellyfish (`pulse-0..7.png`).

## Stage D: the walkers

`walkers.js` puts every foot on a measured plane and no foot slides. That stays true: it is the hard part, and
it works. All numbers are estimates.

1. **No regular polygons.** The corners of a round lie at different distances and angles, so that a route
   does not look drawn with a ruler; five to nine corners; still inside the plane that `makeWalkers` has
   measured, and still out of every other round and of what stands there.
2. **A stop is for something,** and each lasts its own time (1 to 8 s):
   - `olenoides`: the antennae sweep and tap the mud, the head dips, the body rocks a little as it feeds;
   - `hallucigenia`: it lifts its front and waves the tentacles at the neck, then goes on.
3. **Turning:** the feet step while it turns on the spot. If they do not do so now, say it and make them.
4. **Walking:** it starts and stops softly, not at once. The antennae of the trilobite sweep while it walks.
   The body of `hallucigenia` sways from side to side with its steps.
5. In a gust of stage A, `hallucigenia` crouches a little and goes on slower.
6. Each walker has its own clocks: two neighbours never stop and start together.

**Check:** the tables of rules 2 and 4; that no foot slides, with the test that exists for it (say which); the
`--walk` pictures of `turntable.mjs` for both; `ways.mjs`.

## Not in this plan

- The look of the animals, sound, menu texts.
- More animals, or animals that react to each other.
