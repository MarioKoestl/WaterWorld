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
- **The sand** (`fusulinid`): pale grains like rice, 5 to 10 mm, in patches on the flat between the mounds and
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

### Step 1. As built (Claude, 2026-12-31; handed over, not yet looked at by Mario)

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
