# The Permian: plan for the build (2026-12-31)

Mario, 2026-12-31: the Permian is the next era. `era-permian.md` says what this world is: the place, the ten
exhibits, the look, the sources, the texts. This file says how it is built, with what the five seas before it
taught, the reef of the Silurian and the bay of the Carboniferous most of all. One new session of Claude Code
per step. **Where the two files differ, this one wins.**

## What changes against `era-permian.md`, version 2

| | Version 2 (2026-11-23) | Now |
|---|---|---|
| The work | five stages, a stop after each | seven steps, one session each, no waiting inside a step |
| The sea | not given | small: about 60 m from the reef flat out over the basin and about 70 m along the rim (estimate; Mario may change it). The flat lies 3 to 10 m deep, the slope falls to about 35 m at the edge and on out of sight |
| How far one sees | about 70 m | about 45 m (estimate): still very clear, and a small sea does not show its ends. Mario may change it |
| Start from | a copy of `source/eras/cambrian/` | a copy of `source/eras/carboniferous/` (the newest: paths, tools, rules of this plan), and the reef in the ground from `source/eras/silurian/` (`reef_body.js`, the rock part of `dens` in `floor.js`) |
| Numbers | 4 groups of ammonoids, 15 spiny nautiluses | teeming, and what can swim is many: see "Numbers" |
| The close camera | "this world asks for it" | built since (`scale.md`, stage 2: diver, fish and shrimp, key `C`). Every kind under 10 cm is judged from where a fish is as well |
| Colour (L5) | "plain colours of the material" | no pattern without a source, but never one plain tone: uneven at three sizes (`skinTone`, `skinLive`, `skinRelief`) |
| Eyes (L6) | "small and dark" | built as eyes, in the size the fossil or the living relative gives, never the brightest thing on the animal |
| Motion (L9) | three lines | rules 2 to 13 of `motion-plan.md` |
| The gate | the critic on a turntable | "The loop" of `quality-gate.md`, two rounds at most, judged from where a diver or a fish is |
| The sky | a warm, dusty sky, with the card of the reef | the colour of the window of the surface, a backdrop. The desert above the water comes with the head above the water, at the very end (`TODO.md`, 23) |

## Numbers (estimates; the budget is the GPU time of `today`)

| Kind | Version 2 | Now |
|---|---|---|
| `sponge` | thousands | thousands: with the crusts they are the skin of the rim |
| `coneshell` | thousands, in clusters | thousands, in clusters of some dozen to some hundred on the rim, and empty cones |
| `fusulinid` | sand patches | the sand itself: drawn into the ground, and real grains near the camera |
| `productid` | hundreds | about 2,000, in beds on the sand and the mud of the flat, and empty shells |
| `bryozoan` | hundreds | about 1,500 fans and funnels, on the rim and the upper slope |
| `crinoid` | meadows | about 800, in meadows on the upper slope, and stumps of dead ones |
| `ammonoid` | 4 groups of about 30 | about 40 groups of 20 to 60, about 1,500; worn empty shells on the floor |
| `cooperoceras` | about 15 | about 120, each alone, close to the floor |
| `helicoprion` | 2 | 2, of 6.4 and 7 m |
| `trilobite` | about 40 | about 40, few on purpose |

In each test pose, over ten minutes: 20 or more swimming animals in view on the mean, and a group in view at
least half of the time. This world has three kinds that swim and no more; that is why the ammonoids are many.

## The steps

| # | What | Kinds |
|---|---|---|
| 1 | The place and its light, with nothing alive | floor, water, light, current, specks, test poses, flight |
| 2 | The reef as ground, and its sand | `reef`, the blocks of the slope, `fusulinid` |
| 3 | The builders | `sponge`, `coneshell` |
| 4 | What stands on the reef | `productid`, `bryozoan`, `crinoid` |
| 5 | The shells that swim | `ammonoid`, `cooperoceras`, the worn shells |
| 6 | Helicoprion | `helicoprion`, `sea` |
| 7 | The trilobite, a full reef, the texts, the last checks | `trilobite`, all kinds |

After each step Mario looks in the game and commits; the next step starts from his commit.

### Step 1: the place

1. Copy `source/eras/carboniferous/` to `source/eras/permian/`, take out what is Carboniferous, make the era
   known to the build and the timeline. If the paths of the Carboniferous are in a buffer in the commit you
   start from (its step 8), they are in a buffer here too; if not, keep the table and do not build the buffer.
2. The floor of "Sea floor" in `era-permian.md`, in the small sea, as its plain form without the body of the
   reef: the reef flat on one side, 3 to 10 m deep, with low mounds and places for sand; the rim, a winding
   line and never a straight one; in front of it the wall and the slope, steep, down to about 35 m at the edge
   and on; beyond it only water. The edge is a box (`edge` with four numbers). Along the rim the ground goes
   on beyond the box as far as one sees.
3. Water and light of "Atmosphere": deep indigo to violet-blue, nearly black down the basin, about 45 m of
   sight; a very strong sun, a little warm; sharp shafts and hard shadows on the reef (`ERA.shadow`); the
   surface with waves, and behind it a pale yellowish-pink sky (`above` in `AIR`). Under water the light stays
   white to warm, not orange. Set the light right in this step. What went wrong before and is not to come
   again: a comb of stripes at the horizon, shafts as even bands, a white beam over a crest, ruled stripes on
   the ground, a mirror of the floor on the surface that reads as a stain.
4. **A current** along the rim, steady and weak (`FLOW`, `gust` and its twins): the fans and the sea lilies of
   step 4 turn to it. Specks: very few.
5. Six test poses and a flight of 60 s, and their reference pictures:
   1. on the reef flat, over a place for sand;
   2. on the rim, looking along it;
   3. in front of the rim, looking back at the wall;
   4. on the upper slope where the sea lilies will stand, looking down the slope;
   5. at the edge of the rim, looking out over the basin with the reef in the foreground: the two scales in
      one picture, and where Helicoprion will pass side on;
   6. on the flat, looking up at the window and its sky.
   One picture more at poses 2 and 3 as a fish, 10 cm from the rock.

**Check:** the poses; `floor.mjs`, `flow.mjs`, `ways.mjs`; the cost as the Carboniferous measured it (the
smallest GPU time at 16 places of the flight, this page and `today` in turns); the load time, cold and warm.

### Step 2: the reef as ground

The Silurian needed three goes for its reef. Read "Step 2c" and "Step 2c. As built" of `silurian-plan.md`
first and start from where it ended, not from where it began.

- **The body of the reef is in the ground itself** (`reef_body.js` and the rock part of `dens`): the rim
  massive and knobbly, with bosses grown into each other, ledges, pockets and a few holes one can look into;
  the wall in front of it stands out and hangs over in places; its outline against the water is broken, never
  a plane and never a row of pebbles.
- **The slope:** steep, with blocks that have broken off the rim, from half a metre to some metres (L10). The
  large ones are ground; the small ones keep their room (`rooms()`). Darker and barer the deeper it goes.
- **The rock is looked at from close by.** As a fish one is 10 cm from it. It needs form at three sizes down
  to millimetres within a metre of the eye: layers, crusts, pits, the holes of what bored into it. A smooth
  tube or a waxy lump close to the eye was the blocker of the Carboniferous ("near wood without bark").
- **What the Silurian left open and this reef must not show:** bare brown rock between the builders, so that
  they read as stones on a ground; sharp corners and thin blades of rock; things that hang by a point.
- **The sand** (`fusulinid`): pale grains like rice, 6 to 11 mm, in patches on the flat between the mounds and
  in the pockets of the rim. Drawn into the ground as grains one can see from a metre, and as real grains
  near the camera, so that a shrimp stands among spindles. Check its facts first ("Not checked yet").
- Colour: cream and pale grey rock, pale sand, dark where the slope falls; hollows darker, tops paler (L7).
- **One floor for everything:** `floor.mjs permian` passes with 5 mm on the sand. On the body of the reef a
  thing takes its place from the drawn ground, as in the Silurian; say how far off anything stands at most.

The loop for the reef, from poses 2, 3 and 5 and from the two pictures as a fish. Its questions are under
"Rules".

### Step 3: the builders

- **Check first** which sponges and which cone shells these rocks hold, their forms and sizes (both are "not
  verified" in the brief): the plates of Cooper and Grant for the cone shells, a museum page with a scale for
  the sponges. Notes in `docs/research/permian/`.
- `sponge`: strings of beads, cups and fingers, 10 to 50 cm, and the crusts between them. **They are the skin
  of the reef, not things on it:** sunk into the body, grown into each other with a soft dark crease, the
  ground darker round every foot. On steep faces crusts and low forms, nothing tall that hangs. The chambers
  are relief, not drawn cells (L2).
- `coneshell`: cones of 3 to 6 cm fixed by the tip, crowded like a honeycomb of cups, each with its lid a
  little open. No two lids open alike. They do not move unless a source says they could close.
- Thousands of each: a near mesh and a simple one further off, and `wide`.
- **The dead** (L10): empty cones without a lid, broken pieces of sponge in the pockets. Meshes of their own.

The loop for both, from a diver's place and from a fish's.

### Step 4: what stands on the reef

- **Check first** the facts of all three ("Not checked yet" names them).
- `productid`: a deep bowl with a flatter lid, 3 to 8 cm, resting on its long thin spines in sand and mud.
  The spines go into the ground; none ends in a cut above it; no two are alike. In beds, with empty shells
  and single halves among the living.
- `bryozoan`: upright fans and funnels of fine stony mesh, 5 to 15 cm, across the current. Stiff: they do not
  sway. From a fish's place one sees through the holes; from a diver's it reads as lace, not as a sheet and
  not as a drawn grid (L2, L3).
- `crinoid`: from the sea lily of the Silurian as it is now. Meadows on the upper slope, 30 to 80 cm high,
  the crowns turned to the current, each swaying on its own clock (`standSway3`). Stumps of dead ones.
- Nothing stands in or on another (`rooms()`), and nothing hangs from steep rock by a point.

### Step 5: the shells that swim

They are most of what moves in this world. Start from `meshGoniatite` of the Devonian as it moves now
(`qa/devonian.md`, K-2) and from what the Ordovician and the Silurian learned about shelled cephalopods: one
jet is one cycle, the shell rocks back at each jet, every arm moves by itself.

- `ammonoid`: shells of 3 to 10 cm, smooth or finely ribbed, **no zigzag lines on a living one**. About 40
  groups of 20 to 60 as loose clouds that change their outline, each animal in short jerks. Over the flat,
  along the rim and down the upper slope, from just over the reef up into the open water. If the sources name
  kinds of this place, two or three shell forms; if not, one form that varies. That they kept in groups is an
  estimate.
- `cooperoceras`: about 120, each alone and slow, within half a metre of the floor (its spines are worn: it
  lived close to it). A loosely coiled shell, two rows of long hollow spines that curve backward. Read Miller
  1945 for its size if it can be opened; else keep 0.12 m.
- **The worn shells** (L10): empty ammonoid shells on the sand and in the pockets, some broken, showing their
  zigzag lines as grooves. A mesh and a shader of their own.
- Paths in the one table of this era (`SEA_WAYS`). No shell passes through rock, a builder, a fan or a sea
  lily: the check that `tools/wood.mjs` is for the Carboniferous, with this era's solid things (make the tool
  take them; do not copy the file).

### Step 6: Helicoprion

The animal people come to this world for. A session of its own, built in the main session.

- **Research first,** in `docs/research/permian/helicoprion.md`: the jaw after Tapanila and others 2013, and
  what later work says about how much of the spiral shows in the open mouth (the brief's "top third" is an
  estimate until then); whether a relative of ratfish had one gill opening under a cover or the slits of a
  shark; what the body is drawn after. What cannot be opened stays an estimate and is named as one.
- **The body:** a plain large shark shape, an estimate. Two animals, 6.4 and 7 m. From the body of
  `ctenacanthus` and the two giants of the Devonian as they are now, with the fin surface of `qa/devonian.md`,
  T1b: the fins were plastic there first. Matte skin, uneven at three sizes, darker above. The eye small and
  dark, built as an eye.
- **The saw is mesh, not paint:** the lower jaw holds the spiral, the teeth that show have form and stand in a
  mouth that is a dark slot. No teeth above.
- **Motion:** it cruises along the slope on two long paths that wander (no rings), 8 to 25 m deep, some 10 to
  25 m out from the rim. The speed follows the beat of the tail (rule 3). The jaw is a little open and closes
  slowly now and then. It throws its shade on the slope where the sun reaches.
- **The saw has to be seen:** one path passes pose 5 side on, 6 to 8 m away. From pose 5 one of the two is in
  view at least once in 90 s.
- `sea`, the card of the great dying: named when the player looks out into the basin.

### Step 7: the trilobite and a full reef

1. `trilobite`: from the trilobite of the Cambrian as Mario accepted it (`meshTrilo`, `S_TRILO`), with the
   foot test. About 3 cm, about 40, walking on the reef rock and stopping to feed. Check which kind lived
   here; if no source gives one, small and plain. One test pose has one in view, and the hint names it.
2. Every kind at its number. A map of everything alive (`tools/map.mjs`). For each pose the table of the
   Carboniferous's step 7 ("Each test pose") and one picture (`crowd-1..6.png`). Three pictures as a fish:
   at a cluster of cone shells, in a bed of spiny lamp shells, at a fan.
3. The texts of `era-permian.md` into the zoo file. Check every item of its "Not checked yet" and put the
   source next to the entry; what cannot be checked is left out of the card.
4. Sound (surface wash, a deep slow drone from the basin, no calls) and the text of the menu.
5. `accept.mjs permian`, `ways.mjs`, `motion.mjs`, the cost and the load time as in step 1. **The cost of
   this step is taken on a free card;** if the card was not free, say so in the first line of the hand-over.

## Rules for every step

1. Read `CLAUDE.md`, `era-common.md`, `era-permian.md` and this plan first, then the files you will change.
2. **Look:** L1 to L10 of `era-permian.md` with the changes in the table above. Every kind goes through "The
   loop" of `quality-gate.md`, twice at most. **The critic judges from where a diver is,** and for every kind
   under 10 cm from where a fish is as well; a closer picture only for what one sees close (an eye, a tooth).
   `turntable.mjs --qa` aims at one animal of a group (`qaOne`). Its questions for every kind (yes is a
   fault):
   - Does it read as plastic, wax, a toy or painted lines?
   - Is it one flat tone, without light and shade showing its form?
   - Is it a flat cut-out from any side?
   - Does any part float beside the body it belongs to, pass through another part, or end in a straight cut?
   - Does it sit on the ground like a thing set down, with a seam or a plate, or hang from it by a point,
     instead of growing out of it or lying in it?
   - Does the reef read as a heap of cobbles, or a wall as a plane with things on it?
   - Does it show a pattern, a colour or a part that no source and no note in the research file accounts for?
   Where the critic asks for a part that no source gives, do not build it, and say so.
3. **Motion:** rules 2 to 13 of `motion-plan.md`. One function per animal in WGSL and in JavaScript, `node
   tools/motion.mjs permian`, nothing jumps, each its own clocks, the animal goes as fast as it works, no foot
   slides. Nothing lies in or on another (`rooms()`). The critic does not judge motion.
4. **Meshes, shaders and motion are built in the main session,** not by subagents. Subagents may read sources
   and write research notes; what they write is checked before it is used.
5. **Where and how it lived comes before where it is put.** If the finds say a kind kept to one part of the
   reef, it lives there, whatever the numbers of this plan say. Say so in the hand-over.
6. **The dead and the shed** have meshes and shaders of their own.
7. **Every kind says how far it reaches** (`wide`). A near mesh may go above the guide of "Build notes" if a
   simple one takes over further off; give both numbers.
8. **Facts:** as `era-common.md`, "Facts and sources". Never invent a measure, a quotation or a colour. A fact
   of the brief that a source corrects is corrected in the brief. A picture from the web may be saved only if
   its own licence allows it, into `tools/out/ref/<id>/` with a `SOURCES.txt`; otherwise measure and do not
   copy.
9. **The engine** is changed only in small, optional pieces; the other six eras keep the same shaders and the
   same generated worlds (`shaders.cjs`, `generator.cjs`).
10. The load of the graphics card never stops work (`CLAUDE.md`). Cost is measured the way that load hardly
    moves: the smallest GPU time at 16 places of the flight, this page and `today` in turns. Each step also
    gives the time until the menu is there, cold and warm, and what the shaders of its new kinds take to
    compile.
11. If the context runs short, finish the kind in hand, say what is left, and stop there.
12. **One hand-over at the end of the step:** what is in, what Mario should open and look at, what is not
    verified, what you chose where the plan left a choice, the changed files, one commit message. Add a
    section "As built" for the step at the end of this file. Git is Mario's.

## The prompt (one new session per step)

Put in the number of the step:

```
Read docs/briefs/permian-plan.md and docs/briefs/era-permian.md. Build step N of the plan, following its
rules, without waiting for anyone. One hand-over at the end. Do not change Git state.
```

## Not in this plan

- New kinds beyond the ten, also new kinds that swim (Mario, 2026-12-30: the kinds of the list for now), and
  animals that react to each other.
- The desert and the sky above the water: at the very end, with the head above the water (`TODO.md`, 23).
- The same reef at its largest, and the same place after the great dying (`era-permian.md`, "Later").
- Changes to the other eras.

## As built

### Step 1. As built (Claude, 2026-12-31; looked at by Mario 2027-01-01: go on)

The place is in, with nothing alive and nothing standing in it. No critic has seen it: the check of this step names
none. Reference pictures: `tools/out/poses/permian-step1-pose1..6.png`, as a fish 10 cm from the rock
`permian-step1-fish2.png` (at pose 2) and `-fish3.png` (at pose 3), twelve frames and three runs of the flight in
`tools/out/flight/p5-*.png`.

**The folder.** `source/eras/permian/`: `about.txt`, `era.js`, `floor.js`, `ground.js`, `look.js`, `water.js`, `world.js`,
`zoo.js`. It began as a copy of the Carboniferous's place. The Carboniferous's kinds, its paths and its helpers are not in
it: each step copies what it needs from there. `ZOO` is empty until step 3, there is no `kind()` yet. Nothing had to
be added to `eras.mjs`; the timeline of every page has the link. The engine is untouched.

**The table of paths.** Nothing swims in this step, so there is no table yet. The first step with paths (step 5) hands
it over as `ERA.table`, and its shaders read it at binding 9, as in the Carboniferous. It never was a constant here.

**The place** (x runs from the flat out over the basin, z along the rim; all measures are estimates):

- The reef flat: 5 to 9 m deep, with mounds of rock that reach up to about 3 m under the surface, and sand between them. The
  field of the mounds is made of five waves from five sides (`pmMoundF`): two crossed waves gave a lattice.
- The rim: a winding line round x = -5 (`pmRimX`), 3 to 4 m deep, with buttresses and bays (`pmLobe`).
- The wall: 10 m down within 6 m, in ledges. Then a shoulder at 14 to 18 m, for the sea lilies of step 4, then steeper.
  30 to 41 m deep at the edge of the sea (x = 30), and on down through the lower end of the world.
- The sea: `SEA = [0, 0, 30, 35]`, 60 m by 70 m with round corners. The player swims between 0.5 and 38 m under the
  surface. Along the rim and behind the flat the ground goes on until the haze has closed.

**One floor for everything.** `pmFloor`, a formula in JavaScript and WGSL, is the density function, the floor of every
shader and the drawn ground (`ground.js`, 227,755 points: 0.1 m apart on the wall, 0.22 m on the flat). The rows of that
mesh follow the rim, so **step 2 can move its points sideways for what hangs over**; the density needs the same
body then. `pmRock(x, z)` says where there is stone and where sand, `pmOut(x, z)` how far out from the rim a place is.
`floor.mjs`: the twins are 0.0 mm apart, the drawn sand is at most 4.7 mm off at 40,413 places, 99 in 100 within
3.0 mm.

**Water and light** (`water.js`). One water, indigo to violet-blue, nearly black down the basin, about 45 m of sight. The
sun stands over the basin, 39 degrees over the horizon in the air and 54 under water, so the wall has light and hard
shadow. `ERA.shadow` is 80. The faults of the plan's list:

- the comb at the horizon and the even bands: `rayPat` lets narrow beams run into broad patches from 9 m on and into
  their mean from 30 m on; two fields of waves bend each other;
- a white beam over a crest: the shafts are pale violet-blue and never white;
- ruled stripes on the ground: the sand is mottled at four sizes, without ripple marks;
- the mirror as a stain: with the true edge of the reef in it, the mirrored flat was a pale patch with a rim. It is one
  calm tone now that goes over into the water along 15 m (`pmMirror`).

One fault that is new: the net of light on the ground, at one strength everywhere, was a net of painted cells over the
whole reef. It is strong only under the groups of shafts (`pmGroup`, the same for both) and fades with depth and distance.

**The current.** Along the rim, towards +z and a little out: 5 cm/s on the mean, 2.8 to 7.2 with the gusts, a surge of 18 cm
at the most (`FLOWJ`, `gustJ`, `gustSJ` and their twins). 9,000 specks.

**Sound.** Surface wash, a low drone (37 and 55 Hz), some rumble. No bubbles, no calls.

**Poses and flight.** The six of the plan, in its order. The flight is 150 m long, goes over the flat, over the rim, down in front of
the wall, along the slope and back up, and keeps 1.1 m from the ground at the least.

**Cost and loading** (RTX 2080 SUPER, 2560x1440, only programs of the desktop beside it). Smallest GPU time at 16 places of
the flight, in turns with `today`: **5.1 ms on the mean of the places against 8.7**, at the dearest place 5.9 against
13.2. That leaves about 3.6 ms for the reef and its life. `bench.mjs`: GPU 5.5 ms on the mean, 6.2 at the 99th percentile,
6.6 at the most; frames 16.7 ms on the mean, 17.2 at the most (the screen's 60 Hz). The menu is there after **2.8 s cold, 2.2 s
warm** (Carboniferous 8.7 and 5.5, `today` 7.2 and 6.6, in turns). 1.3 s of it is `makeWorld`, nearly all of that the ground.
No new kinds, so nothing to say about their shaders. `permian.html`: 104.0 kB, 41.8 kB gzipped.

**Checks.** `wgsl`, `floor`, `flow`, `ways` (nothing moves yet), `timeline`, `menu`, `nogpu` (all seven pages) and `accept` on
the card (36 of 36) pass, and the console of the pages is empty. `accept --mock` fails in three places, the same three
as for the Carboniferous (its stand-in floor); on the card they pass. The other six eras: the same shaders, the same worlds.

**Seen and left.** A shaft close to the eye begins with a blunt end where it meets the surface (pose 6, lower right). In
pose 6 the sky round the sun is nearly white.

**Not verified.** The facts of `about.txt` (step 7). How it sounds.

### Step 2. As built (Claude, 2027-01-01; looked at by Mario the same day: go on)

The reef stands as ground, its slope has its blocks and stones, and the sand is a heap of fusulinids. Nothing lives on
it yet. **Both kinds of this step, `reef` and `fusulinid`, have failed the visual critic twice.** What it named in the
second round was corrected after that as far as it is said below; no critic has seen those corrections. Word for word:
`tools/out/qa/permian/verdicts.md`. Reference pictures: `tools/out/poses/permian-step2-pose1..6.png`, as a fish 10 cm
from the rock `permian-step2-fish-1.png` and `-2.png`, the sand as a fish, a shrimp and a diver
`permian-step2-sand-1..3.png`.

**The body of the reef** (`floor.js`, `ground.js`). It starts where the Silurian ended: the reef is in the ground
itself.

- `pmFloor` has the lumps of three metres and one (`pmKnob`), the pockets of the rim with sand in them (`pmPocket`),
  and heads on the crest that change from a metre high to a low saddle along it (`pmHeads`), or they would be a row.
- What hangs over cannot be a height. `pmTier` pushes the wall out along x by its height: tiers of 2.7 m, each leaning
  out to a lip, 0.2 to 1.35 m. The density finds the place before the push in seven steps, so the player is stopped by
  the overhang too.
- `pmGround` makes the mesh from both and then moves its points INTO the rock, never out of it: heads grown into each
  other, creases, ledges, 46 holes one can look into (`PM_HOLES`, up to 1.3 m deep, only drawn).
- **Finer where it bends.** Points stand 7 cm apart on the reef. Where the stone stands out sharply an edge is cut in
  two, twice at the most, down to 3 cm, and the new point lies on the round between its two ends. What is done to an
  edge follows from its two ends alone, so no gap can open. 2.8 million triangles in place of 2.1. `PG_MORE` has the
  counts: the room for new points is 800,000, and the cut stops where it is full, in the middle of the reef. Look at
  that number after a change (626,000 are used now).
- 32 blocks of 1.3 to 3.4 m, ground as well (`PM_BLOCKS`): bodies cut by planes, their corners broken off in the mesh,
  about half in the mud.

**What lies and grows on it** (`reef_bits.js`, placed in `world.js`): 29,000 lobes of crust, 3 to 25 cm across and
most of them under 10, with a root in the stone, 1,000 stones of 0.2 to 1.3 m on the slope, 6,400 chips of 2 to 20 cm
round them and at the foot of the wall. A stone has a room of its own, smaller ones catch on its upper side, and the
ground is darker round its foot. All are solid kinds with the stone of the ground: material 2 is patterned in the
space of the world, so there is no seam where a lobe comes out of the rock, material 3 in its own.

**The stone** (`look.js`). Crusts are balls in space that the surface cuts through (`pmCrust`), a foot and a hand
wide, in patches (`cv`) that run out into bare stone, which is darker and rough. Each has a tone, a rim that is thick
here and gone there, and a shadow only on the side away from the sun: a dark line all round was the critic's "ink".
Then pores of two sizes, warts, bands of growth, and the grain of the lime, a millimetre, all of it only within 2.4 m
of the eye.

**The sand** (`fusulinid.js`). One tile of 0.6 m is a real heap: 70,000 shells fall one after the other at load, each
comes to rest on those that lie there (asked at five places along it), and what comes to lie too high is taken away:
26,600 stay. It is there twice: as bodies round the eye, and as a picture from above (2048 points a side) in the
ground further off. Each shell turns from picture into body at a distance of its own, 16 to 59 cm, so there is no
line. One in eight is broken and shows the turns of its walls. Between them lies grit of broken shell, higher in some
places than in others. From about a metre on it is speckle only. Above 0.7 m over the floor no body is drawn.

**How far off anything stands.** `floor.mjs`: the twins 0.0 mm apart, the drawn sand at most 1.4 mm off at 41,095
places. A lobe has its foot on the drawn stone (0.2 % of them in a fold where that cannot be measured). No stone
stands free: 59 % of its height is in the ground on the mean; 5 of the 4,481 chips that were measured have less than
15 %. A shell lies up to 7 mm over `pmFloor`, on others. No point of the drawn ground stands out of what keeps the
player away. The poses keep 1.3 m from the drawn rock, the flight 1.4 m.

**Engine.** Four small pieces, each only for an era that asks for it; the other six have the same shaders and the same
worlds.

- `W.keepOut(wp, n)`: what stops the player is the density on its grid of 0.75 m. Where a finer ground stands out of
  that (here 0.44 m at a ledge), it is lifted.
- `ERA.skin = { size, data() }`: one picture that `makeWorld` has made, with its smaller sizes, at binding 10.
- `LOOK.vert`: a few statements at the end of the vertex shader of solid things.
- `ERA.groundDepth`: the ground is drawn twice, first its depth. At the wall that saves 4 of 16 ms, on the mean 2.7.

**Cost and loading** (RTX 2080 SUPER, 2560x1440, card free). Smallest GPU time at 16 places of the flight, in turns
with `today`: **8.3 ms on the mean against 8.7, at the dearest place 13.1 against 13.0**. `bench.mjs`: GPU 8.6 ms on
the mean, 13.6 at the 99th percentile, 13.9 at the most; frames 16.7 ms on the mean, 16.9 at the most (the screen's 60
Hz). Over the sand as a fish 8.1 ms, as a shrimp 6.5, of which the shells as bodies are 1.3 and 1.7. Three things had
made it 20 ms at the wall: the cut without a limit (4 to 6 ms), the crusts with their lists of eight (now two numbers
kept, and nothing on sand), and 20 samples for sand on rock that has none. **That leaves 0.3 ms to `today` on the mean
for all that is to live here**, and about 3 ms to the limit of 11. The menu is there after **5.7 s cold, 4.8 s warm**
(step 1: 2.8 and 2.2; `today` 7.1 and 6.5, in turns). 3.7 s are `makeWorld`: the ground about 2.4, the heap 0.4, the
rest is spread. To compile: the shader of ground and stones 0.55 s, that of the shells 0.17 s, alone. `permian.html`:
139.0 kB, 58.0 kB gzipped.

**Checks.** `wgsl`, `floor`, `flow`, `ways` (nothing moves yet), `timeline`, `menu`, `nogpu` (all seven pages) and
`accept` on the card pass, the consoles are empty. `accept --mock` fails in the same three places as in step 1.
`fuTick` and `ERA.tick` leave nothing in the memory.

**Chosen where the plan left it open.** The form of the tiers, the number of blocks and stones, the tile of the heap,
the colour of the shells (chalk, cream, grey, one in six tan: no source gives one), crusts up to a foot wide.

**Facts** (`docs/research/permian/fusulinid.md` and `reef.md`, with their sources). Corrected in `era-permian.md` and
on the card: fusulinids of this place are 6 to 11 mm long, not 5 to 10; "not stone" in place of "not sand", because
the sources do say fusulinid sand; "whole beds", not "thick beds". Right as they were: the basin, the inland sea, the
salt. Ours and not the sources': a wall without a gap (they have single mounds on a bank of lime sand), and its height
and steepness (printed: 9 degrees). **For step 3:** the card `sponge` says the frame is made of sponges; for this
place the sources name moss animals first, then sponges and algae.

**What is open.** From 10 cm the outline of the rock against the water still has corners of 3 to 5 cm in places. Two
bodies of rock can meet in a straight edge (pose 5, lower left, before the blocks were sunk). A cone stands at the
edge of a pocket in pose 2. In the sand from 1 to 2 m there is no small relief, and nothing tells its scale. The grit
is flat.

**Not verified.** The corrections after the second round: no critic has seen them. The facts of `about.txt` (step 7).

### Step 3. As built (Claude, 2027-01-01; looked at by Mario the same day: go on)

The reef has its builders: 30,000 sponges of five forms and 10,500 cone shells, with their dead between them. **Both
kinds of this step, `sponge` and `coneshell`, have failed the visual critic twice.** What it named in the second round
was corrected after that as far as it is said below; no critic has seen those corrections. Word for word:
`tools/out/qa/permian/verdicts.md`. Reference pictures: `tools/out/poses/permian-step3-pose1..6.png`, as a fish from
25 to 70 cm `permian-step3-close-1..8.png`, a lid open and shut `lid-1.png` and `-2.png`.

**The sponges** (`sponge.js`). One mesh family per form, in three degrees of detail (near, from 0.8 m, from 5 m):

- strings of beads (Girtyocoelia, 4,700), large tubes (Heliospongia, 11,700, every second one forked), plates over
  each other like tiles (Guadalupia, 8,500 groups of two to four), fingers in a thicket (Stylopegma, 5,300) and a few
  balls on the sand (Defordia, 78);
- a clump is of one species, its tallest in the middle, its young round it, and another kind keeps a hand's breadth
  away. Tall ones only where the stone faces up; on the wall it is two thirds plates, which turn their long side away
  from it;
- **the foot is the point of the whole form.** A sponge grows halfway between up and out of the stone, so its shader
  knows the slope it stands on and moves the foot along the stem onto it. Tubes stand one by one (a clump on a common
  foot hung in the air wherever the stone bent), and each side of the foot of a tube and of the root of a plate has to
  be in the stone, or it is not set there;
- pores, dimples and knobs are relief in the shader, within 2 m of the eye; the tone comes from the patch, the clump
  and the single one.

**The cone shells** (`coneshell.js`). 290 clusters on the rim and the mounds, each of one kind: Hercosia with its
fence of spines, or Hercosestria with a grille over the cup. A cup is 14 to 50 mm high, stands on a broad foot with 32
stony roots that bend out along the stone, has a ragged lip, sunk in it a lid, and older collars below. Each lid
stands open at an angle of its own, one in seven is shut; every one to two minutes a lid snaps shut within a fifth of
a second and takes some ten seconds to open again (`csOpen`), as living lamp shells do (Rudwick 1961, p. 459). One in
nine is dead: no lid. Everything below the middle of a cup is stretched to the ground in the shader, whose slope is
packed into the instance (`csPack`). Two clusters stand in front of poses 2 and 5.

**The dead.** 730 broken pieces of sponge (`meshSpongeBit`) in the pockets and at the foot of the clumps, and the
1,170 dead cups.

**How far off anything stands.** Measured on the drawn triangles (`hitDrawn`): of 10,553 cups one stands more than 3
mm over the stone. The rim of a foot is in the air by more than 5 mm at 18 of 3,899 tubes, 4 of 4,713 strings of beads
and 5 of 5,280 fingers. A broken piece at most 5 mm. Nearest to the flight: 0.82 m (beads), tubes 1.14 m.

**Engine.** Small optional pieces; the other six eras have the same shaders (15 of 15 modules each) and the same
worlds (all buffers).

- The ground can be handed over in finer cells (`T.cells`) and with a simpler list of triangles for what is further
  off (`T.far` from `T.lodFrom` metres on). Here: cells of 3 m, 13 m.
- `ERA.groundDepth` draws the depth of the ground before the kinds and its colour after them: what a sponge hides is
  no longer worked out.
- A kind with shaders of its own that stands still may say `cells`, and `from` (drawn only from that distance on, so
  near and far can be two kinds).
- `T.rays = n`: `hitDrawn` looks for its triangle in squares cut n by n. `hitDrawn.tri` says which triangle it met.
  Same answers as before; here 1.1 s in place of 5.2, together with fewer rays.

**Cost and loading** (RTX 2080 SUPER, 2560x1440, card free). Smallest GPU time at 16 places of the flight, in turns
with `today`: **7.0 ms on the mean against 8.8, at the dearest place 9.8 against 13.6**. Step 2 was 8.3: the pieces
above and savings in the stone gave back more than the builders cost. Close to a cluster or a clump at most 10.4 ms
(diver, cups), 10.1 as a fish, 9.1 as a shrimp. Triangles of one, near / middle / far: beads 23,200 / 2,000 / 120,
tube 2,000 / 590 / 130, plates 6,100 / 1,400 / 320, fingers 6,400 / 1,900 / 140, fenced cup 11,200 / 890 / 72, grille
cup 21,000 / 1,900 / 72. The menu is there after **8.5 s cold, 7.5 s warm** (step 2: 5.7 and 4.8; `today` 7.3 and 6.6,
in turns). The largest part of the rise is the placing: the rays onto the drawn ground (1.1 s), their squares (0.25)
and the list of what stands already (0.3). To compile: sponge 0.23 s, cone shell 0.15 s. `permian.html`: 176.0 kB,
74.6 kB gzipped.

**Checks.** `wgsl`, `floor`, `flow`, `ways` (nothing moves yet), `timeline`, `menu`, `nogpu` (all pages) and `accept`
on the card (67 of 67) pass, the consoles are empty. `accept --mock` fails in the same three places as in step 1. Two
runs of `poses` are the same pictures and the same 90 buffers. Once compiled, `ERA.tick` and `render` leave nothing in
the memory. `kinds`: both cards show.

**Chosen where the plan left it open.** Which species (the five above, because each is printed for these mountains
with a plate to measure; Scacchinella left out); the shares of the forms; the colours (sand, ochre, grey green, dull
brown: no source gives one); how far lids stand open and how often one shuts (no source gives either). Flapping lids
are a hypothesis of Rudwick 1961 that others doubt: not built.

**Facts** (`docs/research/permian/sponge.md` and `coneshell.md`, with their sources). Corrected in `era-permian.md`
and on the cards: cone shells are 2 to 5 cm high, not 3 to 6, stand on stony roots and not on a cemented tip, and
their lid lies in the cup, not on it. The frame of the reef is made of moss animals and sponges, bound by algae. Not
every sponge has a skeleton of lime: the tubes had one of silica. Estimates of ours: the height of the tubes (20 to 50
cm) and the breadth of the plates (10 to 30 cm). The tubes are printed for beds a little older than those of Hercosia.

**What is open.** Between the clumps the stone is bare: the moss animals of step 4 belong there. The five tubes, five
plates and eight living cups repeat; one sees it in a large clump. The broken pieces read poorly. In the shade of the
wall the cups lose their form.

**Not verified.** The corrections after the second round: no critic has seen them. `bench.mjs` on a free card: a game
was running (GPU 44.7 ms on the mean with the card at 76 %), so its numbers say nothing. Popping between the three
degrees of detail was not looked for frame by frame.

### Step 4. As built (Claude, 2027-01-01; looked at by Mario the same day: go on)

The stone between the sponges is grown over: 123,000 moss animals of seven forms. Beside the reef stand 980 sea lilies
on their own gravel, and 2,350 living spiny lamp shells lie in mud and sand, with 1,000 single halves. **All three
kinds of this step, `bryozoan`, `crinoid` and `productid`, have failed the visual critic twice.** What it named in the
second round was corrected after that as far as it is said below; no critic has seen those corrections. Word for word:
`tools/out/qa/permian/verdicts.md`. Reference pictures: `tools/out/poses/permian-step4-pose1..6.png`, from close by
`permian-step4-close-1..10.png`.

**The streaks of step 3** (the dark pattern on steep faces). Cause: the relief of the stone was laid on from three
sides. On a face that looks between two of them every bump is stretched up to twice its length, all the same way, and
a low sun makes a dark streak of each. Cure: `pmRel` in `look.js` lays it on from seven sides, and where the sun only
grazes the face the relief is weaker. Looked at again on three steep places from 25 to 70 cm: no streaks.

**The moss animals** (`bryozoan.js`). In patches of one kind, up to half a square metre, rim to rim, on every stone
the sponges and cone shells left bare, also on the steep wall:

- lace: frills folded like a lettuce (26,400), funnels (22,200), fans with a second, smaller wall across the first
  (23,900);
- flat straps that fork and grow together (13,700), feathers (16,500), lumps and crusts (20,100), honeycombs (360).
  Flat bits of lace and sprigs lie in the pockets and at the foot of the mounds, and crusts of them are part of the
  stone itself (`look.js`);
- the mesh gives a wall of lace its form, its shader cuts the holes: as wide as the ribs, 0.3 to 0.9 mm. What is
  smaller than a pixel is thinned by the samples of the pixel (`sample_mask`), and further off, where holes cannot be
  told apart, they are dark pits in a closed wall;
- each grows out of the stone and up from a low, broad foot, and looks any way.

**The sea lilies** (`crinoid.js`). Not made from the one of the Silurian: what is known of these looks otherwise. Nine
in ten are Erisocrinus (ten flat feathered arms, 15 to 30 cm high), and about one to a meadow is Neozeacrinus (40 thin
arms, in the middle a sac with a flat top and a ring of spines, 30 to 40 cm). They stand in loose clumps, old and
young, on gravel made of their own stems. The crowns look down the current with the arms bent back into it, from wide
open to shut, and each stem sways on a clock of its own. Between them stand 146 stumps with torn ends; at the foot of
some mounds lie 242 pieces of giant stems, 4 to 6 cm thick.

**The spiny lamp shells** (`productid.js`). Three kinds, each where its finds say: the large Peniculauris in beds on
the mud below the wall (430), the small ball of spines Echinauris at the foot of the mounds and in their pockets
(1,750), Yakovlevia with its four runners flat on the deeper mud (170). They are sunk to just below the rim, with a
narrow collar of mud against it. The drawn floor has no hollow under a shell and would fill its dish, so the shader
asks where the line of sight enters the floor and draws the inside in front of it. The dead are single halves, upper
or lower, half of them dome up, and have a mesh of their own.

**How far off anything stands.** Measured on the drawn triangles (`hitDrawn`), 16,400 of them: no foot of a moss
animal, sea lily or stump is over the ground. The rim of a living shell is 0 to 5 mm over it, of Yakovlevia, which
lies on top, 6 to 12. A few moss animals in a thousand stand under an edge of rock less than 10 cm above them and grow
into it. Nearest to a test pose: a fan, 0.52 m.

**Engine.** Two changes that alter no answer and no picture: `hitDrawn` keeps the height of every triangle beside its
list, asks the near squares first and stops behind the first hit, and kinds with the same two shaders share a
pipeline. The other six eras have the same shaders (15 of 15 modules each) and the same worlds (all buffers); the test
poses of the Carboniferous and the Cambrian are the same pictures as before, point for point.

**Cost and loading** (RTX 2080 SUPER; another program held the card at 60 to 100 % all the time, so **these times are
not reliable and have to be taken again on a free card**). Smallest GPU time at the places of the flight, in turns
with `today`: with a small picture (1280x720) 9.2 ms against 9.3, before the savings below; at 2560x1440, after the
first of them, 20.6 against 21.5 (both pages are swollen by the other program; on a free card `today` takes 8.8). So
the page is about as dear as `today`, and step 3 was a fifth cheaper: the moss animals are the dearest of the three,
lamp shells and sea lilies are lost in the noise. Close to a thicket of moss animals the time is not known. Saved in
this step, without a change one sees (under 0.1 % of the points of the pictures): a mesh of 24 to 48 triangles for
moss animals from 9 m on (`BRYOG`) and one of 140 for the plates of the sponges from 10 m on (`SPGP`), together 1.1
million triangles fewer in a frame. Triangles of one, near / middle / far / farthest: frill 10,300 / 910 / 90 / 36,
funnel 4,000 / 370 / 60 / 24, fan 5,500 / 460 / 72 / 28, straps 9,200 / 1,060 / 96 / 48, feather 16,400 / 1,230 / 48 /
24, lump 1,050 / 180 / 49, honeycomb 5,300 / 800 / 230, sea lily 16,100 / 1,110 / 138, the rare one 15,800 / 3,000 /
860, lamp shells 17,000 / 3,300 / 400, 9,600 / 1,960 / 210 and 8,800 / 2,000 / 320.

The menu is there after **11.0 s cold and 10.0 s warm** (`today` in turns: 8.8 and 8.5; step 3 on a quieter machine
8.5 and 7.5, `today` then 7.3 and 6.6). It was 13.6 s cold before three savings that change nothing in any world:
`hitDrawn` passes over triangles by their height (1 s), the dark rim round each foot asks fewer neighbours (0.4 s),
and kinds with the same two shaders now share one pipeline (`once` in `main.js`): the page had asked for the same few
about a hundred times, and a first visit compiled each (2.5 s). To compile, on the busy machine: moss animals 0.42 s,
lamp shells 0.36, sea lilies 0.36 (sponges in the same run 0.41). `permian.html`: 236.3 kB, 100.2 kB gzipped.

**Checks.** `wgsl`, `floor`, `flow`, `ways` (nothing swims yet), `timeline`, `menu`, `nogpu` (all pages), `steady` and
`accept` on the card pass, the consoles are empty. `accept --mock` fails in the same three places as in step 1. Two
runs of `poses` are the same pictures and the same buffers. `kinds`: all cards show. `timeline` and `nogpu` must not
run in the same test Chrome at the same time: the first then loses its page.

**Where they lived, and what that changed against the plan** (`docs/research/permian/bryozoan.md`, `crinoid.md`,
`productid.md`, with their sources; corrected in `era-permian.md` and on the cards):

- moss animals: not only fans and funnels. Nothing says that they turned across the current, and who studies it
  disputes it: here they look any way;
- sea lilies: 15 to 40 cm high, not 30 to 80, and not "the last great gardens" (there were others in the Triassic).
  They stood on coarse gravel round the mounds and down the slope, never on fine mud and never on a mound;
- lamp shells: the spines are no stilts. Three authors let such shells lie in the floor, partly sunk. On clean sand
  nobody found a living one: on the sand of the flat lie single halves, and the living are near the mounds and on the
  mud. They are 1 to 8 cm wide.

**Estimates and choices of ours.** The size of the lace colonies, the shares of the seven forms, the height of the sea
lilies, how many there are of anything, and every colour: lace in quiet tones of the white, pink, orange and brown of
its living look-alikes, sea lilies wine red, ochre and pale rose. No source prints a colour for any of the three.

**Not followed, with the reason.** The critic asked in round 2 for lace one half sees through from afar; in round 1 it
had asked for the opposite, because that looked like a veil. Whorls of cirri along the stem of the sea lilies: no
source shows them.

**What is open.** From two metres on the frills and fans still read as dry leaves rather than as lace. The large lamp
shells are hard to tell from a pebble from a diver's height. Test poses 1 and 6 show little of this step.

**Not verified.** The corrections after the second round: no critic has seen them. Popping between the four degrees of
detail was not looked for frame by frame.

### Step 5. As built (Claude, 2027-01-01; looked at by Mario the same day: the two that swim need a repair, step 5b)

1,540 ammonoids swim in 40 loose groups, 120 spiny nautiluses go each alone close over the floor, and 926 empty shells
lie on the sand and in the pockets of the reef. **All three, `ammonoid`, `cooperoceras` and the empty shells, have
failed the visual critic twice.** Its points of the second round were worked in after that, as far as it is said
below; no critic has seen those corrections. Word for word: `tools/out/qa/permian/verdicts.md`. Reference pictures:
`tools/out/poses/permian-step5-pose1..6.png`, from close by `permian-step5-close-1..8.png`.

**First the cost of step 4** (the first part of this step). The card was not free: another program held it at 50 to 60
%. So every number here is the smallest of many GPU times at the same 16 places of the flight, with all pages in turns
in one run; only differences within one run count.

- before: 8.99 ms against 9.41 of `today`, so 0.42 ms cheaper, and rule 10 asks for 1;
- after: **7.99 against 9.19, so 1.20 ms cheaper**;
- the moss animals went from 0.99 to 0.44 ms, the sponges from 0.52 to 0.45, the ground from 4.42 to 4.10. Moss
  animals in the middle distance and far off, and sponges far off, now get their light at the points of the mesh and
  not at each pixel, and the ground asks for sand only where there is some;
- unseen: in the six test poses 0.00 to 0.04 % of the points differ by more than 24 of 255, in seven pictures from 0.9
  to 6 m up to 0.09 %.

**The ammonoids** (`swimmers_ammonoid.js`). The sources name kinds of this very place, so there are three forms:
Perrinites, the common one, a thick smooth wheel (884); Eumedlicottia, a thin disc with two keels (222); Agathiceras,
a ball of 1 to 3 cm with fine threads along the spiral (434), smaller than the 3 to 10 cm of the plan because its
finds are. No zigzag line on any of them. Head, ten arms, eyes and funnel are estimates: nobody has ever found any.

- one jet is one cycle, every 0.6 to 1 s: the shell rocks back by up to 7 degrees, the arms draw together, and all it
  does (its way, its wandering in the group, its turning) runs on its own time, which the jets push on. So nothing
  moves it but its jets, and it always looks where it goes. Most swim shell first, five groups head first, as a living
  nautilus does one time in four;
- a group gets longer, flatter and lopsided on slow clocks, and each animal wanders a little about its place in it.
  Now and then one of them shoots ahead for some eight jets and falls back;
- two groups or three share one of 18 ways: before every test pose, along the rim, down the wall and over the upper
  slope, the small ones low over the floor.

**The spiny nautilus** (`swimmers_cooperoceras.js`). Three animals to each of 40 rounds of 8 to 10 m, far apart, one
jet in about two seconds, the lowest spines mostly 12 to 30 cm over the floor. 11 pairs of hollow spines on the last
turn, the last ones worn to stumps; hood, sheathed arms and eye with a pinhole after the living nautilus. The turns
touch: "loosely coiled" was wrong.

**The empty shells** (`swimmers_ammonoid_empty.js`, a mesh and a shader of their own). Two kinds of whole ones (one in
three) and three of broken ones, a third to a half sunk, lying on one side. Where the outer layer is worn off, the
seams of the inner walls show as grooves: rows of scalloped leaves, 23 to a turn. The part the animal lived in has
none, because there were no walls.

**Nothing touches anything.** `tools/wood.mjs permian` measures every animal at 40 moments over ten minutes, as a row
of balls, against points on the drawn ground and on everything that stands on it (5.4 and 3.3 million near the ways)
and against every other: none of 61,600 places of an ammonoid touches, none of 4,800 of a nautilus (nearest 3.3 cm,
the tips of its spines over the floor), and no two animals touch. It found that three of the 18 ways went straight
through the overhanging wall: those were laid anew. In the groups each place keeps its distance, and the seed of every
group was chosen so that in ten minutes none touches another (`--seeds` finds them again).

**In view** (mean of 40 moments over ten minutes, test poses 1 to 6): ammonoids 106, 117, 120, 72, 117 and 68, never
fewer than 68; spiny nautiluses 13 at the first, 6 at the second, hardly one at the others, because they keep close to
the floor. The plan asked for 20, and for a group in view half of the time: it is there all of the time.

**Cost with everything in it** (RTX 2080 SUPER at 2560x1440; the card was not free, as above). Two runs, each in turns
with `today`: 8.15 ms against 8.93, and with the last state of the page 8.20 against 9.37. So it is **about 0.8 to 1.2
ms cheaper**, and its dearest place costs 9.6 (`today` 11.8 to 12.7). The ammonoids cost 0.26 ms, the nautiluses 0.03,
the empty shells 0.02. Triangles of one animal near and far: Perrinites and Agathiceras 11,812 and 1,242,
Eumedlicottia 15,660 and 1,242, the nautilus 27,700 and 2,080. Near by that is 6,300 to 8,300 vertices for an ammonoid
and 14,400 for the nautilus, more than the guide allows (2,500 and 5,000): an ammonoid fills the picture of a shrimp,
and the spines need their points. Only what is near is drawn that way.

**Loading.** The menu is there after **11.9 s cold and 10.2 s warm** (`today` in turns 8.4 and 7.7); step 4 had 11.0
and 10.0. Of the new time the meshes of the nautiluses take 0.26 s, those of the ammonoids 0.09, the empty shells and
the groups 0.05. New shaders, compile time: ammonoid 0.57 s, nautilus 0.53, empty shells 0.41 (they compile at the
same time as the others and while the world is built). Page: 316.6 kB, 132.2 kB gzipped (step 4: 236.3 and 100.2).

**Engine and tools.** One optional piece: a kind may name a plain vertex shader for the shadow map (`vsh`). The other
six eras have the same worlds and the same shaders as before. `wood.mjs` takes the Permian (`REEF`, a table of the
balls that make up a body). `motion.mjs` has three optional words more: `pace`, `size`, and `mates`, so that the rule
about keeping a distance is asked only of animals that stay together.

**Checks.** On the last state: `wgsl`, `ways`, `wood`, `motion` (rule 6, the speed follows the beat: at most 14 % off
for an ammonoid, 3 % for a nautilus), `nogpu` (all pages), `timeline` and `accept` on the card pass; two runs of
`poses` are the same pictures; the consoles of `poses`, `kinds` and `flight` are empty. Before the last small edits to
the empty shells: `floor`, `flow`, `menu`, `steady`, and `motion` and `wood` of the Carboniferous. `accept --mock`
fails in the same three places as in step 1.

**Where they lived, and what that changed against the plan** (`docs/research/permian/ammonoid.md`, `cooperoceras.md`,
with their sources; corrected in `era-permian.md` and on the cards):

- ammonoids: most finds are heaps of dead shells, washed together on shoals, in dark limestone and in the basin, and
  hardly ever in a mound. So they lived over reef and open water on both sides of the rim: Perrinites and
  Eumedlicottia swim along the rim, the wall and the slope, the small ones low over the floor and a mound, the only
  place a find of that kind comes from. Nobody says in what part of the water, or that they kept in groups: both are
  estimates;
- they grew larger than 10 cm here (12.6 measured): the card says 1 to 13 cm now, because the small kind is on it too;
- the nautilus: 12 cm holds (116 mm measured on the best picture). Miller 1945, which named it, could not be opened.
  Worn last spines, and what its whole order is judged to be, say that it lived close over the floor; that it lived on
  the reef itself is an estimate;
- the empty shells lie in drifts in pockets, on gravel and on sand, mostly Perrinites, as in these rocks. How they lay
  is not printed: flat on one side is an estimate.

**Estimates and choices of ours.** Everything soft, all colours (none is known: plain shells, no bold bands), the
speeds (taken from the living nautilus and from models), how far they rock, all numbers.

**Not followed, with the reason.** The critic missed suckers, keels and webs on the arms of the ammonoids: no source
shows an arm at all, so they stay plain.

**What is open.** From a diver's place at 1 m an ammonoid of 7 cm is small: its form reads, its skin only as a fish.
An Agathiceras from there is a dot with arms. In a shaft of full sun the large shells are nearly white.

**Not verified.** The corrections after the second round: I looked at them myself, no critic did. Popping between the
near and the far mesh was not looked for frame by frame.

### Step 5b. As built (Claude, 2027-01-01; handed over, not yet looked at by Mario)

One round of repair for the two shells that swim, after Mario had looked at step 5. No new kind, no change to where they
swim or how. **Both have failed the visual critic in the one round of this step**; its points were worked in after
that, as far as it is said below, and no critic has seen the result. Word for word: `tools/out/qa/permian/verdicts.md`
("Step 5b"). Pictures as a fish from three sides, before and after: `tools/out/poses/permian-step5b-before-*.png` and
`permian-step5b-after-*.png`.

**The spiny nautilus** (`swimmers_cooperoceras.js`). Its head is built anew from measures of the living nautilus, taken
on six photos ("The head of a living nautilus" in `docs/research/permian/cooperoceras.md`): one wedge that goes on
where the shell ends.

- hood: a thick pad as wide as the opening, blunt in front, its back a low bow; behind, a narrow part climbs the older
  turn between two low shoulders. It lies on the sheaths and on the eye;
- eye: a soft body on a short foot, right under the edge of the hood and at the lip of the shell, as pale as the skin,
  with a small dark hole and a furrow below it. It was a flat dark ring before;
- sheaths: 17 a side, pressed together, of unlike length and thickness, in two bundles; they come up out of the
  flesh of the head little by little. Only their tips move;
- funnel: a rolled sheet, one flap over the other. In an animal that swims arms first it points down and back;
- shell: the sides keep the shade of their hollow form, and the wall swells out to the root of each spine.

**The bands are out.** They had no source. What the Treatise tells of a relative from Texas is a pattern of its growth
lines (p. K25), not bands. The shell is one plain horn colour now, with faint lines of growth. The research note had
proposed the bands and is corrected.

**The ammonoid** (`swimmers_ammonoid.js`). Its ten arms bend more than once and curl at their ends (`shLimb`, `shTurn`
in `swimmers.js`), waves run out along them, a little later in each than in its neighbour; they lie together in a jet
and open again. The funnel is a closed spout with a thick, rolled, slanting lip (`shSpout`). Besides: the ring of skin
round the eye lies close, the navel is in the shade, and the marks on the shell follow its lines of growth.

**Not followed, with the reason.** The critic missed a shadow under the nautilus from a diver's place: nothing that
swims casts one in this world, and it keeps 7 cm and more over the floor.

**Cost** (smallest times at 16 places of the flight, in turns, 2560x1440, the card nearly free this time): 7.12 ms, the
page before the repair 7.08, `today` 7.95. Near meshes: the nautilus 43,900 triangles (22,700 vertices; before 27,700
and 14,400), an ammonoid 15,800 to 20,400 (8,300 to 10,700): above the guide, and drawn only within 2.2 m or so. Menu
after 10.4 s cold and 9.2 warm (`today` 7.4 and 6.7). Page: 322.0 kB, 136.2 kB gzipped (step 5: 316.6 and 132.2).

**Checks.** On the last state: `wgsl` and `accept` on the card. On the state before the last change (the form of the
hood, and branches taken out that nothing used): `ways`, `wood`, `motion`, two runs of `poses` with the same pictures,
`kinds`, `flight`, `nogpu`, `timeline`; `accept --mock` fails in the same three places as in step 1. `wood.mjs` now works
out every arm of every ammonoid as the shader does, in place of four balls that stood for all ten: no animal touches the
reef; twice in 61,600 places the arms of two neighbours graze each other, by up to 4 mm. No engine file was
changed in this step, and no file of another era.

**What is open.** Seen straight from the side, the sheaths still lie rather evenly over each other. In an animal that swims
arms first the mouth of the funnel looks back, so from the front one sees its outside only. The arms of an ammonoid
can cross each other in front of its head.

**Not verified.** The corrections after the critic's round: I looked at them myself, no critic did. Popping between the
near and the far mesh was looked at on single pictures at 2.3 and 2.5 m, not in motion.
