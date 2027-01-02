# The Jurassic: plan for the build (2027-01-02)

Mario, 2027-01-02: the Jurassic is built after the Permian (the Triassic is not built yet; nothing here needs
it). `era-jurassic.md` says what this world is: the place, the ten exhibits, the look, the sources, the texts.
This file says how it is built, with what the six seas before it taught. One step at a time, in the order
below. **Where the two files differ, this one wins.**

## What changes against `era-jurassic.md`, version 2

| | Version 2 (2026-11-23) | Now |
|---|---|---|
| The work | five stages, a stop after each | eight steps, no waiting inside a step |
| The sea | "no wall", size not given | about 110 m by 110 m of open water over the clay (estimate; Mario may change it): Leedsichthys needs it. The clay lies 30 to 40 m deep. The ground goes on beyond the edge until the haze has closed |
| Start from | a copy of `source/eras/today/` | a copy of `source/eras/permian/` as it is built (the newest: paths in a buffer, shells that swim, the checks). The plesiosaur comes from `today` (`sealife.js`, search `lesio`), sharks and giants from `devonian` as they are now |
| Numbers | 8 groups of ammonites, 6 schools of belemnites | what swims is many: see "Numbers" |
| The test animal | "stop after it and let Mario look" | Muraenosaurus is still built first and alone (step 4). What its skin needed is written down, and the others are built from that list |
| Colour (L5) | "the same scheme as an assumption; shells plain" | no pattern without a source, but never one plain tone: uneven at three sizes (`skinTone`, `skinLive`, `skinRelief`) |
| Eyes (L6) | "small and dark" | built as eyes, in the size the fossil gives (Ophthalmosaurus: 22 to 23 cm), never the brightest thing on the animal |
| Motion (L9) | three lines | rules 2 to 13 of `motion-plan.md` |
| The gate | the critic on a turntable | "The loop" of `quality-gate.md`, two rounds at most, judged from where a diver is |
| Belemnites | "the fish school of `today`" | groups that jet, from the ammonoids of the Permian as they move now, without a shell |
| The plesiosaur of `today` | moves here, taken out of `today` at the end | copied here. Taking it out of `today` is not in this plan: Mario decides that when he has seen this world |

## Numbers (estimates; the budget is the GPU time of `today`)

| Kind | Version 2 | Now |
|---|---|---|
| `gryphaea` | on the shell banks | thousands, in beds on the shell banks, living and dead |
| `belemnite` | 6 schools of about 200 | about 12 schools of 150 to 300, about 2,800; bullets on the clay |
| `ammonite` | 8 groups of about 40 | about 30 groups of 20 to 60, about 1,200; empty shells on the clay |
| `hybodus` | 6 | 8, near the floor |
| `crocodile` | 5 | 6 |
| `ophthalmosaurus` | 6 | 8, in two groups |
| `cryptoclidus` | 5 | 7, in two groups |
| `muraenosaurus` | 3 | 4 |
| `liopleurodon` | 3: 6 m, one of 8 | 3: two of about 6 m, one of 8 |
| `leedsichthys` | 2: one of 16, one of 9 | 2: one of 16, one of 9 |

In each test pose, over ten minutes: 20 or more swimming animals in view on the mean, a school in view at
least half of the time, and an animal of 2 m or more in view at least a third of the time.

## The steps

| # | What | Kinds |
|---|---|---|
| 1 | The place and its light, with nothing alive | floor, water, light, current, specks, test poses, flight |
| 2 | The floor and its dead | `gryphaea`, shells and bullets, logs, bones |
| 3 | The schools | `belemnite`, `ammonite` |
| 4 | The test animal | `muraenosaurus` |
| 5 | Two more with four flippers | `cryptoclidus`, `liopleurodon` |
| 6 | Three that swim with the tail | `ophthalmosaurus`, `crocodile`, `hybodus` |
| 7 | The giant | `leedsichthys` |
| 8 | A full sea, the texts, the last checks | all kinds |

### Step 1: the place

1. Copy the place of `source/eras/permian/` to `source/eras/jurassic/` (its `era.js`, `floor.js`, `ground.js`,
   `look.js`, `water.js`, `world.js`, `zoo.js`, `about.txt`), take out what is Permian, make the era known to
   the build and the timeline. The paths go into the buffer (`ERA.table`) from the first step that has any.
2. The floor of "Sea floor": soft grey-olive clay, gently rolling, 30 to 40 m deep, and a few low banks of
   hard shelly ground, some metres across and less than a metre high. No rock, no wall. One formula in
   JavaScript and WGSL for the floor, the density and the drawn ground, as in the Permian (`floor.mjs`, 5 mm).
   The clay is mottled at four sizes, with the small pits and heaps of what lived in it; no ripple marks.
3. Water and light of "Atmosphere": jade green, bright, a little cloudy, about 40 m of sight; a strong sun, a
   little green; clear shafts and soft flecks; the surface lively, with glitter. From the floor the surface is
   a bright ceiling far above, not a window one looks through. Set the light right in this step. Not to come
   again: a comb of stripes at the horizon, shafts as even bands or as pillars with a blunt top, a net of
   painted cells over the whole floor, a mirror of the floor on the surface that reads as a stain.
4. A weak, steady current (`FLOW`, `gust` and its twins). Specks: many, small, pale green, drifting more than
   sinking.
5. Six test poses and a flight of 60 s, and their reference pictures:
   1. on the clay, at eye height over it, looking level;
   2. at a shell bank;
   3. in mid-water, 15 m under the surface, looking level: where the large animals will pass;
   4. 4 m under the surface, looking along it and a little down;
   5. in mid-water, where Leedsichthys will pass side on, with room for all of its 16 m in the picture;
   6. under where a log will float, looking up.

**Check:** the poses; `floor.mjs`, `flow.mjs`, `ways.mjs`; the cost as the Permian measured it (the smallest
GPU time at 16 places of the flight, this page and `today` in turns); the load time, cold and warm.

### Step 2: the floor and its dead

- **Check first** the facts of `gryphaea` and of the shell beds ("Not checked yet"): sizes, how the oysters
  lay, what lies with them. Notes in `docs/research/jurassic/`.
- `gryphaea`: thick, curled shells of 5 to 10 cm with a small flat lid, lying in the ground like little boats,
  in beds on the shell banks. Living ones and dead ones, single halves, broken ones. They lie in the clay, not
  on it: no seam, no plate, the ground a little darker round each.
- **The dead of the open floor** (L10): empty ammonite shells and the bullets of belemnites, half sunk, in
  drifts and alone. Meshes and shaders of their own (the worn shells of the Permian show how).
- **Logs:** a few floating at the surface and a few sunk and half buried. Check what trees these islands had
  and build the wood after them (bark, broken ends, boreholes). Near wood has bark from 20 cm; a smooth tube
  was the blocker of the Carboniferous. What hangs from a log is limp, never a straight rod.
- **Bones:** here and there a rib or a row of backbones of a reptile, half in the clay. Few.
- Nothing lies in or on another (`rooms()`).

### Step 3: the schools

They are most of what moves here and the food of nearly everything. Start from the ammonoids of the Permian
as they move now (`swimmers_ammonoid.js`, with the soft arms and the funnel of its step 5b): one jet is one
cycle, nothing moves an animal but its jets, a group changes its outline on slow clocks.

- **Check first** what "Not checked yet" names for both, and how each kind is thought to have lived.
- `ammonite`: Kosmoceras, 5 to 15 cm, with strong ribs and rows of small knobs as relief, **no zigzag lines
  on a living one**. If the sources show two forms of one kind (a large and a small one with lappets at the
  opening), build both; if not, one form that varies. About 30 groups.
- `belemnite`: the soft body after Belemnotheutis: a muscular mantle, ten arms with pairs of small hooks,
  large eyes, two fins at the pointed rear end (check them), 10 to 30 cm unless a source gives the size of
  Cylindroteuthis. Nobody sees the bullet inside. Dense schools that dart: all turn within a second of each
  other, and a school stretches and draws together. About 12 schools.
- Soft parts nobody has found are built after the living relative, measured on photos, and named as
  estimates. No band and no pattern without a source (the bands of the Permian's nautilus had none).
- Paths in the one table of this era (`SEA_WAYS`). `tools/wood.mjs` takes this era: no animal touches the
  ground, a log or another animal.

### Step 4: the test animal

`muraenosaurus`, alone. Everything with skin in this world follows from it.

- **Research first,** in `docs/research/jurassic/muraenosaurus.md`: proportions measured on a skeleton
  drawing (44 neck bones, then 3 and 19 to the hips; up to 5.2 m), and photos of a leatherback turtle under
  water as the living model for the skin (K5).
- **The body:** from the plesiosaur of `today`, corrected to these proportions. The large soft forms are in
  the mesh (K1): the swelling at the base of each flipper, the ribcage as a faint barrel, a fold where the
  neck and the flippers bend, the eye in a socket, lips. The neck is held straight.
- **The skin:** smooth, matte, in zones with soft wandering borders (K2 to K4), uneven at three sizes, and a
  narrow band of small scales as relief along the rear edge of each flipper, nowhere else.
- **Motion:** four flippers, the front and the hind pair out of step, slow and strong; the body rises and
  falls a little with each beat; the speed follows the beat (rule 3). Wide paths that wander, no rings.
- The loop, from 15 m, from 5 m and from 1.5 m at the head.
- **At the end of the step, write "What the skin needed"** into the note of this step: the few things that
  made it read as an animal and not as plastic, and what was tried and did not help. Steps 5 to 7 start from
  that list.

### Step 5: two more with four flippers

Both from `muraenosaurus` as it is now, with its list.

- `cryptoclidus`: about 4 m, stockier, the neck shorter, the head broader. About 100 thin curved teeth that
  mesh when the mouth is shut: they are mesh, seen from 1.5 m. Seven, in two loose groups.
- `liopleurodon`: the head a quarter of the length, long jaws, big teeth as mesh, a short thick neck, four
  large flippers. Two of about 6 m and one of 8. It passes; it does not turn to the player and does not hunt.
  One path passes test pose 3 within 10 m.
- Check first: live birth for the card of Cryptoclidus, the television film for the card of Liopleurodon.

### Step 6: three that swim with the tail

The tail swings from side to side, and the wave runs down the body from about its middle. Start from the
sharks of the Devonian as they move now (`qa/devonian.md`, S-2) and from Helicoprion of the Permian.

- `ophthalmosaurus`: about 4 m, built like a tuna, nearly as wide as high, a long thin snout, a back fin, a
  half-moon tail. **The eye is 22 to 23 cm and dark;** the ring of bone does not show. Smooth skin, dark
  above and pale below. Fast. Eight, in two groups. The living model is a dolphin.
- `crocodile`: about 3 m (check the length, its name today and that it had no armour). A long narrow snout,
  flippers for legs, and a tail that bends down at its end and carries a soft upper lobe. Six.
- `hybodus`: about 2 m (check size and build: Martill 1989 or a museum page with a scale). Two back fins,
  each with a spine in front, as mesh. Eight, low over the clay.
- Each its own colour family, all of low saturation.

### Step 7: the giant

`leedsichthys`, a step of its own.

- **Research first,** in `docs/research/jurassic/leedsichthys.md`: only pieces are known. What is measured
  (the tail 2.74 m high, the gill rakers, the length worked out from pieces) and what the body is drawn
  after. The body is an estimate and is named as one.
- **The body:** from Titanichthys of the Devonian as it is now, a giant that swims with its mouth open, with
  the fin surface of `qa/devonian.md`, T1b. A broad head, a very wide mouth with the gill rakers showing in
  it as mesh, long narrow breast fins, a tall forked tail. One of 16 m and one of 9.
- **Motion:** slow and steady, on the two widest paths of this sea, the mouth open. The speed follows the
  beat of the tail. It throws its shade on the clay where the sun reaches.
- **It has to be seen whole:** one path passes test pose 5 side on, far enough for all of it to be in the
  picture, with a school of belemnites or a Cryptoclidus near it for scale.

### Step 8: a full sea

1. Every kind at its number. A map of everything alive (`tools/map.mjs`). For each pose the table of the
   Carboniferous's step 7 ("Each test pose") and one picture (`crowd-1..6.png`).
2. No animal passes through another or through a school in ten minutes (`tools/wood.mjs`, with seeds as the
   Permian found them). Animals do not react to each other in this plan.
3. The texts of `era-jurassic.md` into the zoo file. Check every item of its "Not checked yet" and put the
   source next to the entry; what cannot be checked is left out of the card.
4. Sound (surface wash, a warm low hum, no calls) and the text of the menu.
5. `accept.mjs jurassic`, `ways.mjs`, `motion.mjs`, the cost and the load time as in step 1.

## Rules for every step

1. Read `CLAUDE.md`, `era-common.md`, `era-jurassic.md` and this plan first, then the files you will change.
2. **Look:** L1 to L10 and K1 to K5 of `era-jurassic.md` with the changes in the table above. Every kind goes
   through "The loop" of `quality-gate.md`, twice at most. **The critic judges from where a diver is;** a
   closer picture only for what one sees close (an eye, teeth, the edge of a flipper). `turntable.mjs --qa`
   aims at one animal of a group (`qaOne`). Its questions for every kind (yes is a fault):
   - Does it read as plastic, rubber, wax, a toy or painted lines?
   - Is it one flat tone, without light and shade showing its form?
   - Is it a flat cut-out from any side, or a tube where a body should swell and narrow?
   - Does any part float beside the body it belongs to, lie on it like a thing set down, pass through
     another part, or end in a straight cut?
   - Does the skin show a pattern, a shine or a texture that the living model of K5 does not have?
   - Does it show a pattern, a colour or a part that no source and no note in the research file accounts for?
   Where the critic asks for a part that no source gives, do not build it, and say so.
3. **Motion:** rules 2 to 13 of `motion-plan.md`. One function per animal in WGSL and in JavaScript, `node
   tools/motion.mjs jurassic`, nothing jumps, each its own clocks, the animal goes as fast as it works.
   Nothing lies in or on another (`rooms()`), and nothing swims through another (`tools/wood.mjs`). The
   critic does not judge motion.
4. **Meshes, shaders and motion are built in the main session,** not by subagents. Subagents may read sources
   and write research notes; what they write is checked before it is used.
5. **Where and how it lived comes before where it is put.** The sources win over the numbers and the places
   of this plan. Say so in the note.
6. **The dead** have meshes and shaders of their own.
7. **Every kind says how far it reaches** (`wide`). A near mesh may go above the guide of "Build notes" if a
   simple one takes over further off; give both numbers. Far off, light at the points of the mesh is enough.
8. **Facts:** as `era-common.md`, "Facts and sources". Never invent a measure, a quotation or a colour. A fact
   of the brief that a source corrects is corrected in the brief. A picture from the web may be saved only if
   its own licence allows it, into `tools/out/ref/<id>/` with a `SOURCES.txt`; otherwise measure and do not
   copy.
9. **The engine** is changed only in small, optional pieces; the other eras keep the same shaders and the
   same generated worlds (`shaders.cjs`, `generator.cjs`). `today` is not changed.
10. The load of the graphics card never stops work (`CLAUDE.md`). Cost is measured the way that load hardly
    moves: the smallest GPU time at 16 places of the flight, this page and `today` in turns. Each step also
    gives the time until the menu is there, cold and warm, and what the shaders of its new kinds take to
    compile.
11. If the context runs short, finish the kind in hand, say what is left, and stop there.
12. **One hand-over at the end of the step:** what is in, what Mario should open and look at, what is not
    verified, what you chose where the plan left a choice, the changed files, one commit message. Add a
    section "As built" for the step at the end of this file. Git is Mario's.

## The prompt (one step)

Put in the number of the step:

```
Read docs/briefs/jurassic-plan.md and docs/briefs/era-jurassic.md. Build step N of the plan, following its
rules, without waiting for anyone. One hand-over at the end. Do not change Git state.
```

## Not in this plan

- New kinds beyond the ten, and animals that react to each other (a hunter and its school).
- Reptiles that come up to breathe: with the head above the water, at the very end (`TODO.md`, 23).
- Taking the plesiosaur out of `today`: Mario decides that when he has seen this world.
- What `era-jurassic.md` lists under "Later".
- Changes to the other eras.

## As built
