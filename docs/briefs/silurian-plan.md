# The Silurian: plan for the build (2026-12-28)

Mario, 2026-12-28: the Devonian and the Cambrian stay as they are; a new era is next, and it is the Silurian.
`era-silurian.md` says what this world is: the place, the ten exhibits, the look, the sources, the texts. This
file says how it is built, with what the Ordovician, the Devonian and the Cambrian taught. It is written for
Fable in Claude Code (VS Code), one new session per step. **Where the two files differ, this one wins.**

## What changes against `era-silurian.md`, version 2

| | Version 2 (2026-11-23) | Now |
|---|---|---|
| The sea | not given; the other worlds were 200 m then | small: about 60 m from the shore to the foot of the fore reef and about 70 m along the reef (estimate; Mario may change it) |
| Start from | a copy of `cambrian` | a copy of `ordovician`: its sea scorpion, sea lilies, orthocones and armoured fish passed Mario's look, and it has the current |
| Numbers | 80 Eurypterus, 50 Tremataspis, 3 shoals, 20 orthocones, 4 Erettopterus | teeming, see "Numbers" below |
| Colour (L5) | "the plain colour of its material" | still no pattern without a source, but never one plain tone: a living surface is uneven at three sizes (`skinTone`, `skinLive`, `skinRelief`). One plain tone reads as plastic |
| Eyes (L6) | "small and dark" | built as eyes (`eyeIris`; the compound eyes of the sea scorpions as domes with facets, estimate), in the size the fossil gives. Never the brightest thing on the animal |
| Motion (L9) | three lines | the rules of `motion-plan.md`, all thirteen |
| The gate | the critic on a turntable | "The loop" of `quality-gate.md`: two rounds at most, the critic with the questions of this plan |
| Stages | five, each waiting for Mario | the seven steps below, each one session |

## Numbers (estimates; the budget is the GPU time of `today`, `era-common.md`)

| Kind | Version 2 | Now |
|---|---|---|
| `stromatoporoid`, `favosites`, `halysites` | hundreds | the reef ridge covered edge to edge: thousands |
| `crinoid` | meadows | meadows on the whole fore reef, 3 to 6 to a square metre on about a third of it |
| `phlebolepis` | 3 shoals of 200 | 10 shoals of 100 to 250 |
| `orthocone` | 20 | about 60, in the channels and outside the reef, alone and in loose groups |
| `erettopterus` | 4 | 5, whose paths together pass through every channel and along the whole reef |
| `eurypterus` | 80 | about 400, on all the mud of the lagoon |
| `tremataspis` | 50 | about 250, of them a fifth dug in |
| shed skins, broken coral, loose discs (L10) | some | everywhere, thinner than the living |

## The steps

| # | What | Kinds |
|---|---|---|
| 1 | The place and its light, with nothing alive | floor, water, light, current, specks, test poses, flight |
| 1b | Three corrections to the place: the comb, the evening light, the shore | the same |
| 2 | The reef and what stands | `stromatoporoid`, `favosites`, `halysites`, `crinoid`, `shore` |
| 3 | The small swimmers | `phlebolepis`, `orthocone` |
| 4 | The hunter | `erettopterus` |
| 5 | The sea scorpion of the mud | `eurypterus`, and its shed skins |
| 6 | The armoured fish | `tremataspis` |
| 7 | A full sea, the texts, the last checks | all kinds |

After each step Mario looks in the game and commits; the next step starts from his commit.

### Step 1: the place

1. Copy `source/eras/ordovician/` to `source/eras/silurian/`, take out what is Ordovician, and make the era
   known to the build and the timeline (`CLAUDE.md`, "adding an era").
2. The floor of "Sea floor" in `era-silurian.md`, in the small sea: from the shore a lagoon of pale lime mud
   about 30 m wide and 1 to 6 m deep with shallow hollows; a reef ridge about 10 m wide that rises to just under
   the surface, cut by three or four channels a few metres wide; outside it a fore reef that falls to about 25 m
   and runs out into blue haze. The edge is a box (`edge` with four numbers, as the Cambrian has).
3. **One floor for everything.** The formula the shaders use for the ground and the floor as it is drawn agree
   wherever something will walk or swim low: within 5 mm on the mud of the lagoon. `motion.mjs` can check that
   (`floorFn`, `keep.mud`). In the Cambrian they differed by 0.3 m near blocks and animals sank into the mud.
4. Water, light and sound of "Atmosphere": milky turquoise in the lagoon with about 20 m of sight, clear blue
   outside with 50 m; a low golden sun from one side with long slanting shafts; the surface very near, almost
   flat, and visible from below.
5. **A current with gusts** as in the Ordovician (`FLOW`, `gust`, `gustS` and their twins): gentle in the lagoon,
   a to and fro of the waves over the reef crest and in the channels (estimate). Specks of fine lime mud in
   three sizes that go with it, thick in the lagoon, few outside.
6. Six test poses and a flight of 60 s: in the lagoon over the mud; at the shore looking at the land; a channel
   through the reef; the reef crest from above; the fore reef with its sea lilies from below; the lagoon from
   the reef toward the shore. Take their reference pictures.

**Check:** the six poses as pictures; `ways.mjs`, `bench.mjs`; the floor check of point 3 as a number.

### Step 1b: three corrections to the place (Claude's look, 2026-12-28)

Step 1 did not pass the critic in its two rounds (see "As built"). Claude in the chat looked at poses 1, 2, 3
and 5. The floor, the lagoon with its flecks of light and the fore reef are a good stage. Three things are to
be put right before anything grows on it, because every later picture shows them. A short session of its own.

1. **The comb.** In poses 1 and 3 a band of fine zigzag stripes runs across the picture at the height of the
   horizon, where the mirror of the surface meets the haze. The cause named after round 2 was not it. Find it,
   remove it, and show a crop of that band from pose 1, before and after.
2. **It is not evening yet.** The brief asks for a low golden sun. The pictures show white shafts and a pale
   sky: midday. Make the shafts and the flecks on the mud warm, let the reef and the stones throw long shadows
   over the mud, make the sky in the window warm toward the sun, and give the lagoon a darker tone on its shaded
   side, so that it is not washed out. The water stays milky turquoise: warm light, not an orange picture.
3. **The shore of pose 2** is a white mound of wax in a warped window. One should read it as land at once: low
   bare rock and mud flats with relief and shade, a darker wet band at the waterline, pale but not white. Move
   the pose if the waterline and the land read better from a little further back. If painting the land into
   the surface cannot give that, say so and propose how to build it; ask before a change to the engine that is
   more than small.

Not now: the smooth walls of the channels and the bare rock of the reef. Step 2 covers them.

**Check:** the six poses again; one round of the critic with these three points as its questions. Then stop.

### Step 2: the reef and what stands

For each kind in the order of the table: notes in `docs/research/silurian/<id>.md`, the mesh, the pictures of
`standqa.mjs`, the loop. The reef is a bank of small builders (see "Build notes" in `era-silurian.md`): no
single giant heads. Then scatter them:

- the ridge covered edge to edge, with rubble and broken coral between;
- single heads and patches on the lagoon floor near the ridge, thinning out toward the shore;
- sea lilies in meadows on the fore reef; they and the soft parts of the corals sway with the gusts
  (`standSway`), the stone does not;
- the shore: low green mats with thin forked stems at the waterline, seen through the surface.

In no test pose a stretch of bare ground wider than about 2 m in the foreground, except on the open mud of the
lagoon, which the animals of steps 5 and 6 will fill.

### Step 3: the small swimmers

- `phlebolepis` from `kentuckia` of the Devonian as it is now (`kentMove`): a school with a shape that lives,
  turns that run through it, darts. Its body from Wilson and Märss 2012 only. The shoals keep to the lagoon and
  the channels, 0.3 to 3 m over the mud.
- `orthocone` from `orthocones` of the Ordovician: shell tip first, one jet one cycle, ten arms, the soft parts
  of `nautiloidSoft`. In the channels and outside the reef.
- Paths from one table for the era (`SEA_WAYS`, `seaWay`), time counted the way `seaTurns` does it.

### Step 4: the hunter

`erettopterus` from `megalograptus` of the Ordovician, which Fable rebuilt from nothing: a jointed body with
thickness, not a cut-out of paper. Its own measures from the sources of `era-silurian.md`: long arms with
toothed claws, short paddles, large eyes at the front corners of the head, a tail that ends in a flat plate of
two lobes. Where its eyes sit is "not checked yet" there: check it first.

Motion (estimates): it swims and does not walk. It patrols the channels and the reef front on long paths, rows
with its paddles in even strokes with the body nearly straight, steers and brakes with the tail plate, and
holds its arms folded under the head. Now and then a lunge: the arms shoot forward, the claws close, the arms
fold back to the mouth, then a glide. It turns in wide arcs and banks.

### Step 5: the sea scorpion of the mud

`eurypterus`, also from `megalograptus`: count segments and legs on the plates named in `era-silurian.md`, not
from memory. It walks on the mud and now and then takes off with a few strong strokes of its paddles, swims a
few metres just over the mud and lands softly with the legs spread, as the sea scorpions of the Ordovician do.
Each one has its own clocks for walking, stopping to feed and swimming. No foot slides: `motion.mjs` has the foot test.
Where one walks or lands, a small puff of lime mud rises and drifts off with the current (estimate), if that is
cheap; ask before a change to the engine that is more than small.

Its shed skins lie on the mud (L10): the same mesh, flat, pale, without life, some broken.

### Step 6: the armoured fish

`tremataspis` from `astraspis` of the Ordovician: a smooth long shield over the whole front, two eyes close
together on top, a scaly tail, no paired fins. It wriggles along just over the mud with the tail alone, the
stiff shield swinging a little against it; it rests on the mud; about a fifth lie dug in with only the top of
the shield and the eyes showing (the sources say it is thought to have burrowed), and one of them now and then
shakes itself free and swims on.

### Step 7: a full sea

1. Bring every kind to the numbers above. A map from above of everything alive (`tools/map.mjs`). For each test
   pose: how many animals within 5 m, and one picture (`crowd-1..6.png`).
2. The texts of `era-silurian.md` into the zoo file. Check every item of its list "Not checked yet" and put the
   source next to the entry; what cannot be checked is left out of the card.
3. Sound and the text of the menu.
4. `accept.mjs silurian`, `ways.mjs`, `motion.mjs`, and `bench.mjs` for `silurian` and `today` in the same hour.
   Say how loaded the graphics card was; if it was not free, say that the timing is still open.

## Rules for every step

1. Read `CLAUDE.md`, `era-common.md`, `era-silurian.md` and this plan first, then the files you will change.
2. **Look:** L1 to L10 of `era-silurian.md` with the two changes in the table above. Every kind goes through
   "The loop" of `quality-gate.md`: build, render, answer the questions yourself, call the critic with them,
   correct, twice at most. The questions for every kind (yes is a fault):
   - Does the surface look like plastic, wax, a toy or painted lines?
   - Is the body one flat tone, without light and shade showing its form?
   - Is it a flat cut-out, without thickness, from any side?
   - Does any part float beside the body it belongs to, or pass through another part?
   - Does it show a pattern, a colour or a part that no source and no note in the research file accounts for?
   - Does one fail to find its eyes (where it has eyes)?
3. **Motion:** rules 2 to 13 of `motion-plan.md`. One function says what an animal does at a time, in WGSL and
   again in JavaScript; `node tools/motion.mjs silurian` prints the numbers; nothing jumps; each individual has
   its own clocks; the animal goes as fast as it works. The critic does not judge motion.
4. **Facts:** as `era-common.md`, "Facts and sources". Never invent a measure, a quotation or a colour. A
   picture from the web may be saved only if its own licence allows it, into `tools/out/ref/<id>/` with a
   `SOURCES.txt`; otherwise measure and do not copy.
5. **The engine** is changed only in small, optional pieces. The other eras stay the same: the same shaders and
   the same generated worlds as before (check as stage E of `cambrian-life.md` did).
6. The load of the graphics card never stops work (`CLAUDE.md`).
7. If the context runs short, finish the kind in hand, say what is left, and stop there.
8. **One hand-over at the end of the step:** what is in, what Mario should open and look at, what is not
   verified, what you chose where the plan left a choice, the changed files, one commit message. Add a section
   "As built" for the step at the end of this file. Git is Mario's.

## The prompts (one new session each, Fable)

Use this text and put in the number of the step:

```
Read docs/briefs/silurian-plan.md and docs/briefs/era-silurian.md. Build step N of the plan, following its
rules, without waiting for anyone. One hand-over at the end. Do not change Git state.
```

## Not in this plan

- New kinds beyond the ten, and animals that react to each other.
- Changes to the Ordovician, the Devonian or the Cambrian.

## As built

### Step 1. As built (Claude, 2026-12-28; handed over, not yet looked at by Mario)

**The gate of the visual critic is not passed.** Both rounds the rules allow are used. Round 1: one blocker, seven
majors. Round 2: no blocker, seven majors. After round 2 one more batch of corrections went in, which no critic has
seen. Both verdicts are in `tools/out/qa/silurian/verdicts.md`, word for word. What is open is listed at the end.

**The folder.** `source/eras/silurian/`: `about.txt`, `era.js`, `floor.js`, `look.js`, `water.js`, `world.js`,
`zoo.js`. It began as a copy of the Ordovician. Its animal files are gone, `ZOO` is empty until step 2. Water and
light are in `water.js` and not in `air.js`: `LIGHT` carries the formula of the floor, and the files of an era load
in the order of their names, so it has to come after `floor.js`.

**The place** (x runs from the land to the open sea, the reef runs along z; all measures are estimates):

- The shore at x = -31: mud flats that rise out of the water and seven headlands of pale rock, 1.5 to 2.1 m high.
- The lagoon: 30 m of mud, 1.4 to 5.2 m deep, with two broad hollows.
- The reef: a ridge about 10 m wide around x = 4. By the formula its crest lies 0.95 to 1.85 m under the surface,
  the lumps of rock on it reach higher. Ten channels cut it, four of them inside the sea. The side to the lagoon
  stands in buttresses (`sgLobe`).
- The fore reef: down to 25 m at x = 35, which is 66 m from the shore, in two shoulders with spurs.
- The sea: `SEA = [4.3, 0, 31.5, 36]`, a box of 63 m by 72 m with round corners. The player swims between 0.3 m
  under the surface and 26.5 m.

**One floor for everything.** `sgFloor` in `floor.js`, once in JavaScript and once in WGSL (`SG_WGSL`), made of
sines and smooth steps alone. The density function is that formula on the mud and adds lumps only where `sgRock`
says rock. `SG_WGSL` is part of `LIGHT`, so every shader of the page has it. `ERA.qaFloor` names the formula for
`node tools/floor.mjs silurian` (new), which measures both halves:

- shader against its twin: 0.0 mm at 20,000 places.
- the drawn mud against the formula, at 124,548 places: 1.1 mm on the mean, 99 in 100 within 3.2 mm, the largest
  4.1 mm. The limit is 5 mm.
- This holds for mud under water at least 3 m from rock (the plan left "wherever something will walk or swim low"
  open). At a channel mouth, 2.5 m from rock, it is 5.2 mm.
- What was learned: surface nets on the grid of 0.75 m draw a smooth floor about 0.15 m times its bend (sum of the
  second derivatives, per metre) off. The mud may bend by 0.04 per metre at most. That is why the shore is a
  parabola and the hollows are 30 m wide. Keep new hollows and mounds on the mud that gentle.

**Engine: `source/engine/shaders.js` only, two optional pieces.** `snowThin` in an era's `LIGHT` says how much of a
particle there is at a place (the lagoon is thick with specks, the open water nearly clear). `rayPat` in an era's
`AIR` says how much sun comes through the surface at a place, for the shafts. An era without them gets the same
shader text as before: `shaders.cjs compare` finds 15 of 15 modules the same for `today`, `cambrian`, `ordovician`
and `devonian`, and `generator.cjs` the same generated worlds for all four.

**Water, light, sound.** The lagoon is the second water of the engine (the zone the Ordovician uses): milky
turquoise there, clear blue outside. The sun is `[0.30, 0.70, 0.65]`: 18 degrees over the horizon, under water 46
degrees off the vertical. The shafts have their own pattern (`rayPat`), narrow and golden. The surface (`above()` in
`water.js`) is nearly flat: overhead the round window with the sky (`sgSky`) and at its rim the land (`sgLand`
follows the ray through the air over `sgTop`: what grows on the land in step 2 goes in there), outside the window
the mirror of the sea floor (`sgMirror`, with a short copy of the shaft march, `sgShaft`). Sound: lapping and
distant surf, with chimes, bubbles and calls off.

**Current and specks.** `FLOW`, `gust`, `gustS` and `surf` (the to and fro over the crest and in the channels), each
with its twin in JavaScript (`FLOWJ`, `gustJ`, `gustSJ`, `surfJ`). `flow.mjs`: the current is 6.0 cm/s on the mean
(1.4 to 10.8), the specks drift at 8.2 cm/s on the mean, the fastest at 40.6. There are 50,000 specks in three
sizes, which light up in the shafts (`snowLit`).

**What lies on the floor.** About 1,400 stones (`STONE`) and about 37,000 pieces of grit (`GRIT`), so that the
floor is not bare before step 2. Each sits on the drawn triangles (`drawnAt` in `world.js`, with a ray straight
down where the triangles of a vertex do not reach the place). Step 2 may thin them out or replace them.

**Poses and flight, and what was chosen.**

- 1: in the lagoon, 1.35 m over the mud, looking at the reef and a channel.
- 2: at the shore in 1.8 m of water, 0.9 m under the surface, looking up at 45 degrees. Under water the land is
  seen only through the window overhead, so "looking at the land" means looking up.
- 3: in a channel, looking along it to the open sea.
- 4: over the crest, 0.5 m under the surface, looking down along the reef.
- 5: at the foot of the fore reef, 20.8 m deep, looking up the slope. Without sea lilies until step 2.
- 6: on a buttress of the reef, looking along its inside toward the sun, the lagoon on the right. The shore is 30 m
  off and out of sight in water with 20 m of sight, so the pose shows the lagoon and not the shore.
- The flight has 22 knots: lagoon, channel, down the fore reef, back over the crest, along the shore. Its least
  height over the drawn ground is 0.65 m, the least reading of the collision field 0.59 m.
- Reference pictures: `tools/out/poses/silurian-step1-pose1.png` to `-pose6.png`.

**Checks** (after the last change): both builds; `nogpu.mjs`, `wgsl.mjs silurian`, `timeline.mjs`,
`menu.mjs silurian`, `flow.mjs silurian` and `accept.mjs silurian` on the card: all pass.
`accept.mjs silurian --mock` fails two checks (start pose, size change) because of its made-up sea floor.
`ways.mjs silurian` passes and says that nothing moves yet, so flight and poses were measured against the drawn
floor with a script of their own (numbers above). Size: `silurian.html` 105.2 kB, 42.3 kB gzipped.

**Performance.** The card was at 75 to 91 % load from another program in every run, so these timings are not
reliable. Fly-through at 2560x1440, last run: frame 30.69 ms on average, 50.10 ms at the 99th percentile, 66.80 ms
at most; GPU 29.87 / 48.89 / 49.48 ms. In a run under the same load, one version earlier, `today` took GPU 62.95 /
100.66 / 124.78 ms and the Silurian 29.66 / 49.15 / 94.24 ms. To be measured again with a free card.

**Open** (from round 2 of the critic, and what was done about it afterwards, unseen by a critic):

- Stones hung free in the water. Found: one piece of grit in twenty sat up to 0.9 m too high on steep rock. Fixed
  (`drawnAt`), not looked at again by a critic.
- A comb of stripes where the mirror meets the haze. A cause was found and changed in `sgMirror`. Not confirmed.
- The mirror looked like pasted sheets, its rock grey and smooth. The tone is now the ochre of the reef. Still weak.
- The reef was smooth domes. Heads of 4 m, knobs and ledges are now in the density. Whether that is enough for a
  reef is for step 2 to judge, when the corals stand on it.
- The headland of pose 2 looks like wax. Not solved. The land is painted into the surface, not built.
- The lagoon is washed out and has no dark tone, the golden light is weak in the open lagoon, the sky reads as
  midday. Turquoise and sky were deepened a little. Not solved.
- Texture stretched on some steep faces. The broad patterns are triplanar now, some fine ones are not.
- From inside the lagoon the water beyond the reef looks milky too: the haze takes four fifths of its colour from
  where the camera is. Changing that is an engine change that would touch the Ordovician.
- Minor: a blurred pale band between window and mirror, ripple marks in regular patches, walls that meet the mud
  without rubble, cloud smears.
