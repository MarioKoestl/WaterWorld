# The Carboniferous: plan for the build (2026-12-30)

Mario, 2026-12-30: the Carboniferous is the next era. `era-carboniferous.md` says what this world is: the
place, the ten exhibits, the look, the sources, the texts. This file says how it is built, with what the four
seas before it taught, the Silurian most of all. One new session of Claude Code per step. **Where the two files
differ, this one wins.**

## What changes against `era-carboniferous.md`, version 2

| | Version 2 (2026-11-23) | Now |
|---|---|---|
| The sea | not given | small: about 50 m from the shore out into the bay and about 60 m along the shore, 1 to 8 m deep (estimate; Mario may change it). One sees 12 m in this water |
| Start from | pieces of several eras | a copy of `source/eras/silurian/`: it has the floor formula, the current, the path table, the tools and the rules of this plan built in |
| Numbers | 40 Tully monsters, 60 sharks, 15 sea scorpions | teeming, and much of it swimming: see "Numbers" |
| The forest | "seen from the water", with a card | dark shapes of trunks and crowns in the window of the surface, a backdrop. One cannot show land from under water (Silurian, step 1b). The forest as an exhibit comes with the head above the water, at the very end (`TODO.md`, 23) |
| Colour (L5) | "plain colours of the material" | no pattern without a source, but never one plain tone: uneven at three sizes (`skinTone`, `skinLive`, `skinRelief`) |
| Eyes (L6) | "small and dark" | built as eyes, in the size the fossil gives, never the brightest thing on the animal |
| Motion (L9) | three lines | rules 2 to 13 of `motion-plan.md` |
| The gate | the critic on a turntable | "The loop" of `quality-gate.md`, two rounds at most, judged from where a diver is |

## Numbers (estimates; the budget is the GPU time of `today`)

| Kind | Version 2 | Now |
|---|---|---|
| `leaves` | everywhere | a litter on all the mud, thick near the shore and the river mouth; some hundred sinking at any moment; rafts floating on the surface |
| `scaletree` | 1 and 20 stumps | 1 fallen tree, about 60 stumps with their roots along the shore side, a few fallen branches |
| `essexella` | several hundred | about 4,000, in beds on the open mud |
| `belotelson` | 8 swarms of 100 | 25 swarms of 60 to 200, about 3,000 |
| `rhabdoderma` | 40 | about 400, in loose groups among the roots and under the fallen tree |
| `bandringa` | 60 | about 250, in groups of 5 to 20 near the roots and along the channels |
| `adelophthalmus` | 15 | about 60, swimming through the whole bay |
| `tullimonstrum` | 40 | about 120, of every size from 8 to 35 cm, alone and in loose groups |
| `euproops` | 80 | about 600 on the mud and the litter, and their shed shields |

In each test pose, over ten minutes: 20 or more swimming animals in view on the mean, and a shoal, a swarm or a
group in view at least half of the time.

## The steps

| # | What | Kinds |
|---|---|---|
| 1 | The place and its light, with nothing alive | floor, water, light, tide, specks, test poses, flight |
| 2 | The drowned forest | `scaletree`, stumps and roots, `leaves`, `forest` |
| 3 | The mud and the swarms | `essexella`, `belotelson` |
| 4 | The fish | `rhabdoderma`, `bandringa` |
| 5 | The two with jointed armour | `adelophthalmus`, `euproops` and its shed shields |
| 6 | The Tully monster | `tullimonstrum` |
| 7 | A full bay, the texts, the last checks | all kinds |
| 8 | The paths in a buffer: the same picture, loaded faster (added 2026-12-31) | none |

After each step Mario looks in the game and commits; the next step starts from his commit.

### Step 1: the place

1. Copy `source/eras/silurian/` to `source/eras/carboniferous/`, take out what is Silurian, make the era known
   to the build and the timeline.
2. The floor of "Sea floor" in `era-carboniferous.md`, in the small sea: soft mud from 1 m at the shore to 8 m
   in the open bay, two or three shallow winding channels cut by the tide, a river mouth in one corner with a
   fan of mud, and the shore rising out of the water as the edge on that side. No rock anywhere. The edge is a
   box (`edge` with four numbers).
3. **One floor for everything:** `floor.mjs carboniferous` passes with the limit of 5 mm on all mud under
   water. The mud bends gently enough for that (Silurian, step 1: 0.04 per metre at most).
4. Water, light and sound of "Atmosphere": tea brown to olive, 12 m of sight and less at the river mouth;
   golden-green shafts; the surface near and flat. Set the light right in this step. What went wrong in the
   Silurian and is not to come again: a comb of stripes at the horizon (the march of the shafts: this era's
   `rayPat` takes the distance from the eye), white shafts that read as midday, ruled stripes on the mud, a
   mirror of the floor on the surface that reads as a stain.
5. **The land in the window is a backdrop:** dark trunks and crowns against a pale sky, soft, cheap to draw,
   nothing one is meant to study.
6. **The tide** in place of a current: the water goes slowly one way and, minutes later, the other (`FLOW`
   turns; `gust` and its twins as before). Specks: mud, plant fibres, in three sizes, many.
7. Six test poses and a flight of 60 s: the open mud; among where the stumps will stand; along where the
   fallen tree will lie; a channel; the river mouth; the shallows under the shore, looking up at the window.
   Take their reference pictures.

**Check:** the six poses; `floor.mjs`, `flow.mjs`, `ways.mjs`; the cost as the Silurian measured it (the
smallest GPU time at 16 places of the flight, this page and `today` in turns); the load time.

### Step 2: the drowned forest

- **The fallen scale tree**, 30 m, half sunk: its bark with leaf cushions as relief ("Build notes"), the crown
  end forking, the root end with its forking roots. It is part of the ground where it lies in the mud: mud
  banked against it, litter caught on it, no line where the two meet.
- **Stumps and roots:** about 60, a few metres apart along the shore side. The roots run out over the mud and
  into it. Between them is where the small fish will live: leave room to swim under and between.
- **Leaves:** the litter on the mud is most of what one sees in this water (L10). It is drawn into the ground
  and built as leaves lying on it, both, thick near the shore and thinning out. Leaves sink, turning slowly,
  and go with the tide; rafts of them float on the surface and throw moving shadows on the mud.
- **The forest:** point 5 of step 1, now with the shapes of scale trees, giant horsetails at the waterline and
  tree ferns, as silhouettes.
- Which plants the fronds are is "not verified" in the brief: check it, and keep to fern-like fronds.

The loop for the tree, a stump and the litter. Its questions are under "Rules".

### Step 3: the mud and the swarms

- `essexella`: a soft barrel in the mud with a ring of short tentacles, a little translucent. In beds of some
  hundred. The tentacles move with the tide; each pulls in and opens again on its own clock, and all those
  near the diver pull in as the diver comes close and open again later (the shaders know where the camera is).
- `belotelson`, from `concavicaris` of the Devonian as it is now (`ccMove`): a swarm as a loose cloud that
  changes its outline, each animal in short darts. Low over the mud and among the roots. Its size is "not
  verified": check it.

### Step 4: the fish

- `rhabdoderma`, young coelacanths: they hover among the roots and under the fallen tree, nose a little down,
  the fins on their stalks moving one by one, and move on in short glides. From `phlebolepis` of the Silurian
  for the shoal machinery; the body and the fins are new.
- `bandringa`, young sharks with the long flat snout: from the sharks of the Devonian as they move now
  (`qa/devonian.md`, S-2). They swim low over the mud in loose groups, the snout sweeping from side to side
  over the litter as they search (estimate), and rise over roots and the tree.
- Both: check shape and size against the sources named in "Build notes" before modelling.

### Step 5: the two with jointed armour

They share the parts the Silurian built for its sea scorpions: the armour, the compound eye, the limbs with
joints, the room every animal keeps (`rooms()`), the foot test.

- `adelophthalmus`, the last of the sea scorpions: it swims. From `erettopterus` and `eurypterus` of the
  Silurian, with its own measures. Through the whole bay, 0.3 to 3 m over the mud, rowing with its paddles.
- `euproops`, the small horseshoe crab: it walks on the mud and over the litter, stops to feed, and now and
  then swims a short way upside down as horseshoe crabs do (estimate; check whether a source says so). Whether
  it belongs to the salty part of the bay is "not verified": check it first; if it does not, it keeps to the
  shore side and the river mouth.
- **Its shed shields have a mesh of their own from the start** (Silurian, step 7b): one pale tone, empty,
  never the mesh of the living animal with a different colour.

### Step 6: the Tully monster

The animal people come to this world for. A session of its own, built in the main session.

- The body after McCoy and others 2016, as "Build notes" has it: a soft segmented torpedo, the stiff bar with
  an eye at each end, the long jointed trunk with its toothed claw, an upright tail fin of two lobes, a long
  narrow fin on the back. Soft and matte, the fins thin enough to let light through. What kind of animal it is
  stays open, and the card says so.
- Motion (estimates): it swims with slow waves of the tail fin and the back fin, and can hover. The trunk is
  never still: it reaches forward and down, feels over the litter, snaps shut on something and brings it to
  the mouth. The eye bar turns a little as it looks about. Now and then a quick dart. All sizes from 8 to
  35 cm, the small ones quicker and in loose groups, the large ones alone.
- It is seen from every pose that looks into open water.

### Step 7: a full bay

1. Every kind at its number. A map of everything alive (`tools/map.mjs`). For each pose the table of the
   Silurian's step 7 ("Each test pose") and one picture (`crowd-1..6.png`).
2. The texts of `era-carboniferous.md` into the zoo file. Check every item of its "Not checked yet" and put
   the source next to the entry; what cannot be checked is left out of the card.
3. Sound and the text of the menu.
4. `accept.mjs carboniferous`, `ways.mjs`, `motion.mjs`, the cost and the load time as in step 1.

### Step 8: the paths in a buffer

Added 2026-12-31, after step 7 (Mario: a step of its own). No new animal and no new look: the same picture,
loaded faster. No critic in this step.

- Today the table of all paths (`SEA_P` in `swimmers.js`, 2,029 points of `vec4f`) stands as a constant in the
  shader of every animal that follows a path. Step 6 measured that it is half and more of what the compiler
  works on. Put it into one buffer that every such shader reads, filled once from the same `Float32Array` the
  twins in JS use.
- The engine gets one small optional piece for it, as in steps 1 to 3: an era that does not name it builds
  the same shaders as before. Whether it is a uniform or a storage buffer is yours to choose; say why.
- Nothing else changes: no path, no number, no instance, no motion. The limit of 2,048 points may fall, but
  no point is added in this step.

What has to be shown, before and after, in turns and in the same hour:

1. The time the shaders of each animal take to compile, and the time until the menu is there, with a cold and
   with a warm shader cache. If the menu is not there at least 2 s sooner with a cold cache (the 2 s are an
   estimate of what is worth a piece in the engine), say so plainly, take the change out again and hand over
   the numbers only.
2. Every animal stands where it stood: `motion.mjs carboniferous` passes with the same numbers, and the sums
   of the six test poses at the same moment are the same as before. If they are not, say how many pixels
   differ and why.
3. The cost as in step 7 (16 places of the flight, in turns with `today`): not dearer than before by more
   than the measure wobbles.
4. `wgsl`, `ways`, `wood`, `accept` and `nogpu`; the other five eras build the same shaders as in the last
   commit.

Not in this step: the same change for the Silurian. If it pays here, say in the hand-over what it would take
there.

## Rules for every step

1. Read `CLAUDE.md`, `era-common.md`, `era-carboniferous.md` and this plan first, then the files you will
   change.
2. **Look:** L1 to L10 of `era-carboniferous.md` with the changes in the table above. Every kind goes through
   "The loop" of `quality-gate.md`, twice at most. **The critic judges from where a diver is:** `diver.png`,
   `field.png` or a group picture, and the test poses; a close picture only for what one sees close (an eye,
   a claw). Its questions for every kind (yes is a fault):
   - Does it read as plastic, wax, a toy or painted lines?
   - Is it one flat tone, without light and shade showing its form?
   - Is it a flat cut-out from any side?
   - Does any part float beside the body it belongs to, pass through another part, or end in a straight cut?
   - Does it sit on the ground like a thing set down, with a seam or a plate, instead of growing out of it or
     lying in it?
   - Does it show a pattern, a colour or a part that no source and no note in the research file accounts for?
   Where the critic asks for a part that no source gives, do not build it, and say so.
3. **Motion:** rules 2 to 13 of `motion-plan.md`. One function per animal in WGSL and in JavaScript, `node
   tools/motion.mjs carboniferous`, nothing jumps, each its own clocks, the animal goes as fast as it works, no
   foot slides. Nothing lies in or on another (`rooms()`). The critic does not judge motion.
4. **Meshes, shaders and motion are built in the main session,** not by subagents. Subagents may read sources
   and write research notes; what they write is checked before it is used.
5. **The dead and the shed** have meshes and shaders of their own.
6. **Every animal kind says how far it reaches** (`wide`), so that what is outside the picture is not drawn.
7. **Facts:** as `era-common.md`, "Facts and sources". Never invent a measure, a quotation or a colour. A
   picture from the web may be saved only if its own licence allows it, into `tools/out/ref/<id>/` with a
   `SOURCES.txt`; otherwise measure and do not copy.
8. **The engine** is changed only in small, optional pieces; the other five eras keep the same shaders and
   the same generated worlds (`shaders.cjs`, `generator.cjs`).
9. The load of the graphics card never stops work (`CLAUDE.md`). Cost is measured the way that load hardly
   moves: the smallest GPU time at 16 places of the flight, this page and `today` in turns.
10. If the context runs short, finish the kind in hand, say what is left, and stop there.
11. **One hand-over at the end of the step:** what is in, what Mario should open and look at, what is not
    verified, what you chose where the plan left a choice, the changed files, one commit message. Add a
    section "As built" for the step at the end of this file. Git is Mario's.

## The prompt (one new session per step)

Put in the number of the step:

```
Read docs/briefs/carboniferous-plan.md and docs/briefs/era-carboniferous.md. Build step N of the plan,
following its rules, without waiting for anyone. One hand-over at the end. Do not change Git state.
```

## Not in this plan

- New kinds beyond the ten, and animals that react to each other.
- The forest above the water: at the very end, with the head above the water (`TODO.md`, 23).
- Changes to the other eras.

## As built

### Step 1. As built (Claude, 2026-12-30; handed over, not yet looked at by Mario)

The place is in, with nothing alive and nothing standing in it. No critic has seen it: the check of this step names
none. Reference pictures: `tools/out/poses/carboniferous-step1-pose1..6.png`, twelve frames and three runs of the
flight in `tools/out/flight/cbz-*.png`.

**The folder.** `source/eras/carboniferous/`: `about.txt`, `era.js`, `floor.js`, `gas.js`, `ground.js`, `look.js`,
`water.js`, `world.js`, `zoo.js`. It began as a copy of the Silurian's place. The Silurian's animals, its path table and
its helpers (`rooms()`, `discs()`, `squares()`, `skinTone` and so on) are not in it: each step copies what it needs
from there. `ZOO` is empty until step 2. Nothing had to be added to `eras.mjs`; the timeline of every page has the
link.

**The place** (x runs from the shore out into the bay, z along the shore; all measures are estimates):

- The shore at x = -28.5, mud that rises to 1.5 m. The waterline lies 3 to 4 m outside the sea.
- The shallows, 1 to 3 m deep and 16 m wide; the bay falls gently to 8 m at x = 25.
- Two tidal channels, winding out around z = -15 and z = 3, 0.7 m deep, with a steep bank on the outside of each bend
  (`CB_CH`). The river's groove across its fan is the third.
- The river comes in at x = -28.5, z = 22 (`CB_RV`), with a fan of mud 0.9 m high in front of its mouth.
- The sea: `SEA = [0, 0, 25, 30]`, 50 m by 60 m with round corners. The player swims between 0.3 m under the surface
  and 8.8 m.

**One floor for everything.** `cbFloor`, a formula in JavaScript and WGSL, is the density function, the floor of every
shader and the drawn ground. `floor.mjs`: the two twins are 0.0 mm apart, the drawn floor is at most 4.9 mm off
at 193,083 places under water, 99 in 100 within 1.4 mm.
Different from the plan: the mud bends more than 0.04 per metre. That limit comes from the engine's grid of
0.75 m, and with it no channel has a bank. The ground is drawn from a mesh of its own instead (`ground.js`), a point
every 0.18 m, 188,901 points. **Keep new hollows and mounds as gentle as the banks** (2.4 m wide at 0.7 m of
height) or `floor.mjs` fails.

**Water, light, sound** (`water.js`). Brown to olive in the bay with about 12 m of sight, and a second water at the
river mouth with about 8 m (`cbPlume`). The sun stands over the forest, 27 degrees over the horizon in the air, so the
shafts slant from the shore out into the bay. The four faults of the Silurian:

- the comb at the horizon: `rayPat` lets the beams run into broad light from 5 m on. The mirrored shafts had a comb of
  their own (eight steps); they have sixteen now;
- white shafts: they are golden-green and dimmer within 5 m of the eye;
- ruled stripes on the mud: its relief has four sizes on turned axes, and no ripple marks;
- the mirror as a stain: the floor in it has one calm tone.

The window shows six rows of trees and a layer of leaves that hangs over the shallows (`cbForest`), a backdrop
without species. Sound: lapping at the shore, a low drone, bubbles.

**The tide.** `tide(t)` goes from 1 (out) to -1 (in) in a round of five minutes, and turns at 121, 271, 420 and 570 s.
5.5 cm/s when it runs, 1.4 to 9.8 cm/s with the gusts; it carries what drifts 6.3 m to and fro. `gust` and its
twins are as before, but the fronts turn with the tide. What drifts or swims in a later step must multiply its share
of the current by `tideS(t)`, never by `t`. 80,000 specks in three kinds: dust of mud, flakes, and fibres of 1 to 3 cm.

**Gas from the mud** (`gas.js`, not in the plan): strings of bubbles of 1 to 4 cm that lean the way the tide goes. That
this mud gave off gas is our conclusion from swamps of today, and it needs a source before a card says it.

**Engine: `source/engine/shaders.js` only, two optional pieces** (`snowGo` in `AIR`, `snowLong` in `LIGHT`; see
`CLAUDE.md`). `shaders.cjs compare`: 15 of 15 modules the same for each of the five other eras. `generator.cjs`: the
same worlds for all five. `tools/flow.mjs` checks a tide now.

**Poses and flight.** 1 the open mud (start), 2 among the stumps to come, 3 along the fallen tree to come, 4 the middle
channel, 5 the river mouth, 6 the shallows, looking up at the window. The flight is 114 m long and keeps 0.77 m over
the floor at the least.

**Room for step 2.** The tree is meant to lie from the shore out along z = -6, between the two channels; poses 1 and 3 and
the flight pass beside it. Stumps: x from -26 to -8. Red and green of the ground map are free (what presses the mud, the
litter). `cbForest` is where the trees get their shapes.

**Cost and loading.** Smallest GPU time at 16 places of the flight, in turns with `today`, the card loaded by something
else: 7.4 ms on the mean of the places against 11.7 ms, at the dearest place 8.0 against 22.1. That leaves about 4 ms for
six steps of life. The page loads in 3 s with a cold shader cache. `carboniferous.html`: 106.6 kB, 43.1 kB
gzipped.

**Checks.** `wgsl`, `floor`, `flow`, `ways` (nothing moves yet), `timeline`, `menu`, `nogpu` and `accept` on the card pass,
and the console of the pages is empty. `accept --mock` fails in three places, the same three as for the Silurian (its
stand-in floor); on the card they pass.

**Seen and left.** At the river mouth a faint straight edge lies at the height of the eye, where the far surface ends
and the haze begins. Looking along the sun (pose 4) the foot of a near shaft is a pale patch on the mud, much weaker than it
was.

**Not verified.** The facts of `about.txt` (step 7). How it sounds. Frame times on a free card: something else used the
card at about 80 % all the time.

### Step 2. As built (Claude, 2026-12-30; handed over, not yet looked at by Mario)

The drowned forest is in. **All three kinds (tree, stumps, leaves) have failed the visual critic twice**, which is as often
as the loop allows. The faults named in the second round were corrected afterwards, and no critic has seen those
corrections. The six answers, word for word: `tools/out/qa/carboniferous/verdicts.md`; the pictures the critics saw are
beside it in `round1/` and `round2/`, the state that is handed over in `scaletree/`, `stump/` and `leaves/`. Reference
pictures of the test poses: `tools/out/poses/carboniferous-step2-pose1..6.png`, of the flight `tools/out/flight/cb2-*.png`.

**What the second round still named, and what was done about it.** The foot of the tree as a round knob (the roots leave it
as buttresses now, the knob is smaller); pale streaks and scars drawn on the roots (streaks gone, each scar has a rim);
roots that end blunt (they thin out into the mud); a black patch (a logarithm of a negative radius: fixed); leaves that
hover, and leaves with a wrong outline (one end lies in the mud, narrower, with a rounder foot); mud that covers a leaf in
a straight line (uneven edge); rafts too dark from below (light comes through a single leaf); stumps smooth between their
ribs (folds, splits, a frayed rim, darker where they meet the mud).

**New files in `source/eras/carboniferous/`:** `scaletree.js` (the tree, the fallen branches, and `cbSkin`, which builds
all wood), `stumps.js` (four forms), `wood.js` (one shader for all wood), `leaves.js`. `water.js` has the painted leaves
(`cbPaint`), the rafts (`cbRaft`, twin `cbRaftJ`) and the trees of the shore (`cbTree`, `cbForest`).

- **The tree** lies from (-22, -5.3) out along z = -6: 20 m of trunk, 0.98 m thick at the foot, and 9 m of crown with five
  forks; four main roots at its foot, broken off, that fork twice. Bare cleft bark up to about 6 m, leaf cushions in
  rising spirals from there on. A bank of mud, 0.04 to 0.36 m high, runs along it as part of the floor (`CB_TR`), and mud
  lies on what looks up.
- **62 stumps** in four forms, 0.45 to 1.95 m high, at least 2.7 m apart; two of the forms stand on their roots as on legs,
  with room for the small fish of step 4 (up to 0.47 m). **16 fallen branches** (the plan's table asks for a few).
- **Leaves:** painted into the mud and the rafts, and built: 8,796 patches of 14 leaves, 564 pieces of fronds, 3,280
  leaves caught on the wood, 6,000 hanging from the rafts, 900 on their way down. The rafts go with the tide and throw
  their shadows on the mud, and a shaft ends at a raft.
- **The forest** in the window: scale trees, tree ferns, and giant horsetails at the waterline, as silhouettes.
- **Two cards**, `scaletree` and `leaves`, checked against their sources. Changed from the brief: "a giant club moss" (its
  nearest living relatives are the quillworts), and the diamonds are cushions, not scars.

**How wood is built** (worth knowing for any other branching thing): a table of bent pieces with a radius at each end
(`CBP`, 197 of at most 244). `cbSkin` lays rings round each and moves every point on to the surface of all pieces
melted together, so a fork has no seam. The shader finds where a point is on its piece from the same table and works
out clefts, cushions and wrinkles there, with their true slopes. Do not take a slope from `dpdx`: it comes in blocks of
two by two pixels.

**Which plants** (the brief's open question): pieces of pecopterid fronds (tree ferns, the most common in the Mazon Creek
flora), single leaflets of the seed fern Macroneuropteris scheuchzeri, and the narrow blades of the scale trees. No
flowers and no grass. Sources and quotations: `docs/research/carboniferous/leaves.md` and `scaletree.md`.

**Chosen where the plan left it open.** Test pose 3 was moved so that it looks along the trunk. The leaves have a card that
shows only where the litter is thick. The leaves on the wood are built and not painted: painted ones read as print.

**Not verified:** that scale trees or their stumps stood or lay in the open bay; how thick the bark and the main roots
were, how wide the crown was; how thick the litter lay; every colour. The estimates are listed in the two research files.

**Engine, three small optional pieces**, none of which another era uses: `ERA.shadow` (how far the shadow map reaches: 52 m
here in place of 225, so a shadow is that much finer), `shadow: 1` for a kind that stands still and has shaders of its own,
and `ERA.groundLast` (the ground is drawn after the kinds, so what wood hides is not worked out). `shaders.cjs`: 15 of 15
modules the same for each of the five other eras; `generator.cjs`: the same worlds for all five.

**Cost and loading.** Smallest GPU time at 16 places of the flight, in turns with `today`, the card otherwise idle: 7.7 ms
on the mean of the places against 8.4 ms, at the dearest place 10.2 against 12.7. The first finished state cost 12.3 ms:
the bark was worked out for the hidden back of every stump, with all its patterns everywhere. The same place without the
wood and the leaves cost 6.5 to 7.4 ms before the last savings, so **0.7 ms are left for five steps of life**: each of
them has to measure, and the mirror of the surface (about 2 ms) and the painted leaves (about 1.5 ms) are where more can
be saved. The menu is there after 5.0 to 5.5 s with a cold
shader cache. `carboniferous.html`: 151.3 kB, 62.2 kB gzipped.

**Checks.** `wgsl`, `floor` (at most 4.9 mm of the 5 mm allowed), `flow`, `ways` (nothing moves on a path yet), `timeline`, `menu`,
`nogpu` and `accept` on the card pass, and the console of the pages is empty. `accept --mock` fails in the same three
places as in step 1. The six test poses of `today` are the same pictures as before. The flight keeps 0.56 m from all wood
at the least, the test poses 0.46 m.

### Step 3. As built (Claude, 2026-12-30; handed over, not yet looked at by Mario)

The mud and the swarms are in. **Both kinds, `essexella` and `belotelson`, have failed the visual critic twice**, which is as
often as the loop allows. The faults named in the second round were corrected afterwards, and no critic has seen those
corrections. The four answers, word for word: `tools/out/qa/carboniferous/verdicts.md`; the pictures the critics saw:
`s3r1/` and `s3r2/` beside it. Reference pictures of the test poses: `tools/out/poses/carboniferous-step3-pose1..6.png`, of the
flight `tools/out/flight/cb3-*.png`.

**What the second round still named, and what was done about it.**

- `essexella`: open animals as empty pots (the mouth disc is as high as the rim now, with a dip only at the mouth); a pale line
  at the foot (the wall takes the mud's own colour, slope and shade there); a rim like a turned vessel (it rises and
  dips, and puckers when shut); thin tentacles (thicker, round along their bend); one tone (the disc is rust or olive, the
  tentacles pale and clear at the tip); the bed on the bank too pale (darker columns).
- `belotelson`: one major fault, over bright mud from 1.5 m the animals are as dark as the leaves. They are paler now and let light
  through. The minor ones, seen from 10 cm (ring edges as lines, a tail like cut paper), are left.
- **Not built, because no source gives it:** several rows of tentacles (the drawing of 2023 shows one ring).

#### The savings before the life

- **The mirror of the surface** (`cbShaft`, `cbMirror` in `water.js`): 8 steps in place of 16 for the mirrored shafts, each for the
  same share of the light, 4 beyond 6 m and a formula beyond 14 m; the shafts ask the rafts for their broad shape only
  (`cbGapS`); three steps to the mirrored ground in place of four, two of them on a simpler floor (`cbFloorB`).
- **The painted leaves** (`cbPaint`): each leaf lies wholly in its cell, so a place asks one cell of each grid and not four; no
  `pow()`; what is smaller than a pixel is its mean tone.
- **What it saved: about 2 ms.** Each pass measured alone at 2560x1440: the surface 2.60 -> 1.37 ms and, in a second run, 2.85 ->
  1.47 ms on the mean of the six poses; the ground 3.60 -> 2.16 ms in pose 1. At 0.6 of the size the ground went from 2.42 to
  1.77 ms in pose 2 and from 2.36 to 1.84 in pose 5. **The whole frame says less, and says it badly:** 8.7 -> 7.3 ms, at the six
  places where a frame came through that the game on the card had not cut into. So 1.4 ms are seen in the whole frame, and
  about 2 are the sum of the parts.
- **The six test poses** without the animals, against the pictures of step 2: a mean difference of 1.0 to 2.5 of 255. The painted
  leaves lie in other places, their number and size are the same; side by side no loss was seen.
- Found on the way, a fault of step 1: the trees in the window ended overhead in a straight edge. They fade out now.

#### New files in `source/eras/carboniferous/`

- `standing_essexella.js`: **4,272 sea anemones in 14 beds** (`ES_BEDS`), 4.5 to 9.8 cm high. One mesh holds only where on the body
  a point is, and the shader makes the body from that (`esAt`), open, shut or anything between. None is nearer to the next than
  both are wide, and none stands in wood, in a channel or in the river's water.
- `swimmers.js`: the pieces, the table of paths (`SEA_WAYS`), the clocks and the shared shader code, copied from the Silurian.
- `swimmers_belotelson.js`: **25 swarms, 3,142 animals**, on nine ways. Every animal of a swarm has a square of 6 cm of its own, so
  no two rest in one place.

**Motion.** An anemone pulls in on its own clock every 45 to 100 s. When the diver comes nearer than about 1.4 m, all that are
in reach pull in within 0.8 s, each at its own distance, and open again 12 to 28 s later, also while the diver waits there.
(`esTick` writes the moment into the instance: a shader alone cannot know when the diver came.) A Belotelson goes from spot to
spot in low bows of two to four spurts and stands or treads water between them; one turn in ten is a flick of the tail
backwards. It goes on no path of `ccMove`: the Devonian's animal never lands, this one lives on the mud. At any moment 6 in 100
stand, 44 tread water, 50 are under way.

**In view from the test poses,** animals of the swarms really visible in the picture, mean of six moments over ten minutes:

| Pose | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Belotelson | 132 | 47 | 100 | 135 | 111 | 0 |

20 or more at every moment looked at in poses 1 to 5, so a swarm is always there. **Pose 6 looks up at the window, and nothing
that lives low over the mud gets there:** it waits for the fish of step 4.

**Cards.** Both checked against their sources (`docs/research/carboniferous/`). Corrected: Essexella 3.5 to 13 cm (not 1 to 15);
Belotelson about 7 cm (not 8), no "relative of shrimps", no "changed little since": its whole group died out.

**Not verified:** that Belotelson lived in swarms, and that it swam much; how many tentacles Essexella had and how far it
stood out of the mud; how large and how thick a bed was; every colour, speed and posture. No source prints a total length for
Belotelson. The estimates are listed in the two research files.

**New tool: `tools/wood.mjs`.** Every single animal at 40 moments over ten minutes against the wood, the anemones and the animal next
to it. `ways.mjs` knows a swarm as one line, and wood is not rock. Passed: of 125,680 places 0.007 % are nearer than 3 cm to
wood, none is in an anemone, and 9.5 pairs of animals at a time are nearer to each other than a third of their length. **Step 4
puts fish between the roots: add them to its list.** Who moves a stump or a bed runs it.

**Cost and loading.** The whole frame against `today` could not be measured in a way that holds: a game used 60 to 100 % of
the card on that day, and a frame's time was either clean or about 13 ms longer. The benchmark of the flight under that load,
2560x1440, GPU: `carboniferous` 26.7 ms on average, p99 50.8, max 283.8; `today` 40.5, 99.5 and 250.7, with a different load.
**These numbers say nothing about the pages.** (Taken again before and after step 4, see "Step 4. As built": the game was still
running, a comparison at half the picture size holds, the one at full size is still open.) What could be measured
under that load is the life alone, one page with the animals drawn and not drawn in turns, at eight places: 1.0, 1.9, 0.6, -0.1, 0,
0.5, 0.4 and 0.6 ms, so **about 0.6 ms on the mean and 1.9 at the dearest place**, less than what was saved before. The script
takes 0.8 to 1.2 ms per frame without the animals and 1.3 to 2.8 with them (it asks where every Belotelson near the camera is,
to choose its mesh). The menu is there after 6.8 and 8.2 s with a cold shader cache, both taken under the game (5.0 to 5.5 s after step 2, on
a free card). `carboniferous.html`: 199.2 kB, 82.9 kB gzipped (151.3 and 62.2 after step 2).

**Checks.** `wgsl`, `floor`, `flow`, `ways`, `wood`, `motion`, `timeline`, `menu`, `nogpu` and `accept` on the card pass, and the
console of the pages is empty. `accept --mock` fails in the same three places as in steps 1 and 2. The engine was not changed in
this step; `shaders.cjs` and `generator.cjs` against the last commit: the same shaders and the same worlds for the
five other eras. The flight passes 0.4 m from the middle of a swarm: the animals give way.

### Step 4. As built (Claude, 2026-12-30; handed over, not yet looked at by Mario)

The fish are in. **Both kinds, `rhabdoderma` and `bandringa`, have failed the visual critic twice**, which is as often as the loop
allows. The faults named in the second round were corrected afterwards, and no critic has seen those corrections. The four
answers, word for word: `tools/out/qa/carboniferous/verdicts.md`; the pictures the critics saw: `s4r1/` and `s4r2/` beside
it. Reference pictures of the test poses: `tools/out/poses/carboniferous-step4-pose1..6.png`, of the flight
`tools/out/flight/cb4-*.png`.

**What the second round still named, and what was done about it.**

- `bandringa`: dorsal fins as flat sheets of one tone, a pectoral fin with a straight cut at its root, a tail that ended in a
  stump (the fins grow out of swellings of the skin, thick at the root, and have the tone and the clouds of the flesh there;
  the body runs out to a closed tip); a mouth like a triangular lid (its front edge is a round bow now); eyes like
  buttons (flatter, under a brow); gill ridges like teeth (lower, of uneven length); no telling it from the leaves (a cooler
  and darker back, paler flanks, more difference from one to the next).
- `rhabdoderma`: fins like folded paper (thin rays, as many as the source counts, with joints, in a clear
  skin); stalks like plugs (the tone of the flank, and their flesh runs out into the fin); scales as square tiles (round edges all
  over the trunk, hardly any difference of tone from one to the next); the head bare (lips, a fold at the corner of the
  mouth, fewer knobs); the eye a steel bead (a pupil in an iris, a small sheen); a thread like a quill (as even and as blunt as in the drawing of the
  fossil, its fringe short and uneven); fish against the bright window lit from the front (they are dark before it now: `fiOcc` in `swimmers.js`).
- **Left as they are:** in test poses 1 to 5 the fish are small. They are 5 to 15 cm long and the poses look over ten metres of
  bay: a diver sees that something swims there and has to go near.
- **Not built, because no source gives it:** fin rays that part in two, needle spines on the head of the young shark, a pattern or
  a colour of either.

#### New files in `source/eras/carboniferous/`

- `swimmers_rhabdoderma.js`: **400 young coelacanths in 34 groups of 9 to 14**, on 20 small rounds among the roots, under the
  fallen tree and under the rafts of leaves. 4.5 to 8 cm.
- `swimmers_bandringa.js`: **250 young sharks in 22 groups of 5 to 19**, on nine ways. 10 to 15 cm.
- `swimmers.js` has the pieces both are made of (`fishKit`: fins with rays, stalks, eyes under a brow; `S_FISH`: the light on a fish,
  how a body bends), for the fish of the later steps too.

**Motion.** A coelacanth hovers, its nose level to 32 degrees down, one hover in seven nearly on its head. Its fins stroke one by one:
left pectoral with right pelvic, second dorsal and anal a quarter beat later, one stroke in 1.6 to 4 s (after Latimeria). Every
4.5 to 9 s it glides to a new place in its group. The groups move on by 2 to 3 cm a second. A shark swims at
about 0.1 m/s; for a part of every 9 to 16 s it sinks to the mud, slows, sweeps its snout from side to side and once snaps
something up. Over roots, trunk and anemones it does not search. Its tail beats for the metres it swims, also up and down
the banks. The shade on the mud is under the sharks only.

**In view from the test poses,** animals really visible in the picture, mean of four to eight moments over
ten minutes:

| Pose | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Belotelson | 156 | 53 | 97 | 134 | 105 | 0 |
| Bandringa | 10 | 1 | 5 | 10 | 12 | 0 |
| Rhabdoderma | 17 | 18 | 0 | 7 | 9 | 39 |

36 or more at every moment looked at, in every pose. **Pose 6 has its animals now:** two groups of coelacanths under the window.

**Cards.** Both checked against their sources and corrected (`docs/research/carboniferous/`): the coelacanth is 3 to 8 cm and slim (not 5
to 10 and deep-bodied), six fins on stalks and not all, no bones inside (not known of this one), and the four-legged animals
come from another branch of the lobe-finned fish; the bay "seems to be" a nursery, and the egg cases lie "in the same rock".

**Not verified:** that either kind kept in groups; that Bandringa swept its snout; every speed, posture and colour; how thick the
snout and how wide the bodies were; how long the stalks of the coelacanth's fins were.

**`tools/wood.mjs` knows both fish,** measures several points of a body, and asks two things more: how near a fish comes to the mud, and
whether the kinds meet. Passed: no shark nearer than 13 cm to wood; 0.006 % of 16,000 places of the coelacanths at just under
3 cm; no nose and no tail nearer to the mud than 2.1 and 5.1 cm; no two kinds in each other. **The two of step 5 have to be added.**

**Cost.** The comparison with `today` that step 3 left open was to come first. The card was not free: the same game held 49 to 100 % of it
all through this step, and a frame is either clean or 11 to 13 ms longer. At full size (2560x1440, the smallest of some
60 frames at 16 places of the flight, the pages in turns) three runs contradict each other: before the fish `today` 19.9 ms and
this page 18.4; with them 33.3 and 24.0, then 18.9 and 29.8. **Those numbers say nothing.** At half the size (1280x720) enough
frames came through clean: this page at seven of eight places, 4.1 to 6.2 ms, `today` at two, 5.2 and 6.4. With the slice of the
game (11.3 ms, from the places where this page has both) taken off the other places, **this page costs about 4.9 ms and
`today` about 6.5**. So at that size it keeps the budget, with all its life. **The whole frame at full size is still to be taken on a
free card.** The fish alone, one page with them drawn and not drawn in turns at eight places: between 0.6 ms less and 0.3
more at seven places (at the eighth the game cut in unevenly), so below what can be read under that load. The script takes 0.0 to 0.2 ms
more per frame. The benchmark of the flight under that load, GPU: 26.9 ms on average, p99 69.9, max 85.4 (26.7, 50.8 and 283.8
after step 3). The menu is there after 7.2 and 7.8 s with a cold shader cache, under the game (6.8 and 8.2 after step 3).
`carboniferous.html`: 266.2 kB, 110.0 kB gzipped (199.2 and 82.9 after step 3). A shark has 12,400 triangles, a coelacanth
14,100, both only near the camera; further off a simple mesh takes over.

**Checks.** `wgsl`, `floor`, `flow`, `ways`, `wood`, `motion`, `timeline`, `menu`, `nogpu` and `accept` on the card pass, and the
console of the pages is empty. `accept --mock` fails in the same three places as in steps 1 to 3. The speed of a shark
over the ground follows its beat to 14.8 % at the worst (15 is the limit). Neither the engine nor another era was touched in this
step. The round of the critic, the pictures of `turntable.mjs --qa` and the six test poses are under `tools/out/`.

### Step 5. As built (Claude, 2026-12-31; handed over, not yet looked at by Mario)

The two with jointed armour are in. **Both kinds, `adelophthalmus` and `euproops`, have failed the visual critic twice**, which is as
often as the loop allows. The faults named in the second round were corrected afterwards, and no critic has seen those
corrections. The four answers, word for word: `tools/out/qa/carboniferous/verdicts.md`; the pictures the critics saw: `s5r1/` and
`s5r2/` beside it. Test poses: `tools/out/poses/carboniferous-step5-pose1..6.png`, flight `tools/out/flight/cb5-*.png`.

**The two small things from step 4, done first.**

- **The dark rods in the pictures of `rhabdoderma` were not the blades that hang from the rafts.** They were the small hanging roots
  under the foot of the fallen tree (`scaletree.js`, `wood.js`): straight, of one thickness, stiff. They are limp now: they taper, no
  two are bent alike, and the tide swings them. The blades from the rafts are as they were.
- **`body.png`, `head.png` and `diver.png` show the fish.** The zoo knows a group, not a fish, and the camera looked at the middle of the
  group, where there is only water. `turntable.mjs --qa` picks one fish of the group now, by `qaOne` of the `ZOO` entry, and goes on from
  group to group until one stands free of wood from the side and from a diver's place. `bandringa` and `belotelson` had the same
  fault; their pictures are taken again as well.

**What the second round still named, and what was done about it.**

- `adelophthalmus`: legs of equal barrels with a black ring at every joint (each piece widens to its far end now, a soft skin in the
  joint); leg roots like knobs on the rim of the shield (they come out from under it); a needle stuck into the last ring (a swollen root as wide
  as the drawing of the relative has it, then the needle); a paddle like a waxed leaf (an end plate with a round tip that comes out from under
  the piece before it, a darker tone, scales); a head like an egg (a rim, a furrow inside it, a raised round field that
  carries the eyes); lost among the leaves (a darker back, calmer from further off).
- `euproops`: a helmet on a plate (the vault runs out into the brim in one curve, with one skin over both, and its corner runs on into the
  cheek spine); the rear edge a straight cut (turned down, lower, closer to the back); shield and back of two kits (one family of
  tone, the change comes in gradually); the underside a bowl with matchsticks (thicker roots of the legs, deeper shade round the mouth, every gill
  plate with its own lit edge); a black halo (weaker, narrower, away from the sun); shells like solid casts (the mud shows through
  where one looks straight at them, dense only at edges and folds, every spine runs out in a point, the inside hollow).
- **Left as they are, because the sources give them:** the brim of 2 mm in front and 3 to 4 at the cheeks (Raymond 1944), the thorn at the end of
  the middle ridge and the boss with its thorn, the even row of rim spines, the rod on the belly of the sea scorpion (the middle
  appendage, Wills 1964), its long leg spines, the place of its eyes.
- **Left as it is:** from a diver's height both are small, 6 and 12 cm in a bay of leaves. One sees that something
  crawls or rows there and has to go near.
- **Not built, because no source gives it:** any pattern or colour of either; the hook on the fourth leg of the male sea scorpion was left out.

#### New files in `source/eras/carboniferous/`

- `armour.js`: what both are made of. Pieces of limbs that lap into each other, spines, shells laid ring by ring, the compound eye that grows out
  of the shell, and `S_ARM`, their shader pieces. From the Silurian's `swimmers.js`, made smaller.
- `swimmers_adelophthalmus.js`: **60 sea scorpions** on ten ways, 10 to 15 cm, one in ten up to 21.
- `walkers_euproops.js`: **600 horseshoe crabs,** 2.6 to 6.8 cm, 130 of them swim now and then, about 50 at a moment. `rooms()` is in it.
- `walkers_euproops_shed.js`: **240 shed shields** with a mesh and a shader of their own: no legs, open along the front rim, sagged,
  the tail askew, three in ten on their back.

**Where they live (the choice the plan left open).** Checked first, as the plan asks. Of 97 counted Euproops 94 come from the fresh side
(Braidwood), 3 from the salty side, none from Pit 11. So **they live at the shore side and the river mouth only**, with three animals further
out. No find of Adelophthalmus from the salty part was found either; the plan wanted it through the whole bay, so **most of the 60
swim near the shore and the river, and sixteen further out.** `docs/research/carboniferous/adelophthalmus.md` and `euproops.md` have the
quotations.

**Motion.** The sea scorpion rows with both paddles in even strokes, 0.66 to 0.8 of its length a stroke, and in every 12 to 21 s it glides a
while with the paddles laid back. The crab walks a small four-sided round, its feet still on the ground while they carry it, and stops at
every corner to feed for 1.5 to 5.5 s, no two neighbours together. 130 of them swim at two of the corners: up on the tail, over in half a
loop, on their back with all legs beating, down, a rest on the back, and over again on their feet. **A source for that exists only for the living
horseshoe crab** (Vosatka 1970, young ones of the same size); for Euproops it is an estimate, and the note says so.

**The litter gives way.** A stalk went through a crab. Now the leaves and the pieces of fronds lie pressed flat, a
millimetre high, wherever a crab walks or a shield lies (`cbPress` in `world.js`, `vsLitter` in `leaves.js`): 2,866 of 8,610 patches,
67 of 564 pieces of fronds.

**In view from the test poses,** what really shows in the picture, mean of three moments over ten minutes:

| Pose | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Belotelson | 151 | 49 | 90 | 147 | 119 | 0 |
| Bandringa | 5 | 1 | 3 | 9 | 2 | 0 |
| Rhabdoderma | 22 | 19 | 0 | 8 | 5 | 37 |
| Adelophthalmus | 5 | 1 | 3 | 3 | 3 | 0 |
| Euproops | 0 | 0 | 8 | 5 | 15 | 0 |

37 or more swimming animals at every moment looked at, in every pose. The crabs near the poses are more than the table says (up to 100 within
6 m of pose 4): most of them are too small or hidden by a leaf at that distance.

**Cards.** Both had errors in the brief and are corrected (`era-carboniferous.md`): the sea scorpion is 12 cm and not 20, it lived in fresh and
brackish water, and its group ended before the great dying, not in it; the crab is 6 cm and not 5, its own family is dead (only
the order lives), and that it left the water is doubted in the later papers that were read.

**Not verified:** that either lived where rivers and salt water mix and not only up the rivers; every height of both bodies (they are found pressed
flat); the form of the tail spine; the gills of Euproops; every speed, posture and colour; that shed shields of Euproops lie at this place (none is
named as one).

**Cost.** The card was not free: something else held 56 to 98 % of it. At half the size (1280x720, the smallest of some 45 frames at 8 places of
the flight, the pages in turns) this page takes **5.4 ms on the mean of the places and `today` 6.9**. Against the state of step 4, at the six
places where both came through clean, the difference is between 0.3 ms less and 0.1 more: the two animals cost less than can be read under
that load. **The whole frame at full size is still to be taken on a free card.** The script takes 0.3 to 0.4 ms more per frame (2.2 to about 2.55).
The benchmark of the flight under that load, GPU: 25.4 ms on average, p99 34.2, max 45.7 (26.9, 69.9 and 85.4 after step 4).
The menu is there after 8.8 and 8.9 s with a cold shader cache, under the load (7.2 and 7.8 after step 4). `carboniferous.html`: 340.8 kB, 140.1 kB
gzipped (266.2 and 110.0 after step 4). Both meshes are above the guide of the plan: a sea scorpion has 14,779 vertices (guide 4,000), a crab
14,211 (guide 3,000), both only near the camera; further off a simple mesh takes over (1,060 and 833).

**Checks.** `wgsl`, `floor`, `flow`, `ways`, `wood` (both new kinds are in its list), `motion`, `timeline`, `menu`, `nogpu` and `accept` on the card pass,
and the console of the pages is empty. `accept --mock` fails in the same three places as in steps 1 to 4. `motion` first found
the shark of step 4 a little off its twin: a number in its shader had been rounded too far in this step; it passes again. Neither the
engine nor another era was touched. `turntable.mjs --qa` of all five animals: `tools/out/qa/carboniferous/<id>/` (the crab with
`--pick 14`, because the one it takes by itself stands on a slope behind a leaf).

### Step 6. As built (2026-12-31)

**The Tully monster is in: 120 of them, 8 to 35 cm. It failed the visual critic twice;** the corrections after the second round were seen by
no critic. Its motion passes its checks. The verdicts word for word: `tools/out/qa/carboniferous/verdicts.md`, the pictures the critic saw:
`s6r1/` and `s6r2/` beside it. Pictures as it is now: `tools/out/qa/carboniferous/tullimonstrum/`. Test poses:
`tools/out/poses/carboniferous-step6-pose1..6.png`, flight `tools/out/flight/cb6-*.png`.

**What the second round still named, and what was done about it.**

- The eye bar as a rod laid on the back: the back now swells up round it, its foot is broad and lies in the flesh (Johnson and Richardson
  give a swelling of 4 by 2.8 % there), and its ends widen like a horn into the eyes.
- Skin like dry leather: a wet sheen in patches, round pores of two sizes, a paler belly. Slimy as a hagfish it is not: the plan wants it
  matt.
- The rings as painted stripes: the segments are deeper in the mesh and show in the outline, the painted shade is weaker.
- The tail fin as a set-in sheet: it grows out of the flesh with a broad foot, takes the furrows of the back with it for a bit, and
  lets more light through.
- The claw as tongs with a zip: the palm runs out into both halves, the teeth differ in length, lean and place.
- **Left as it is:** small ones in a group are hard to tell from leaves at two metres. They are 8 to 15 cm long.

#### New files

- `source/eras/carboniferous/swimmers_tullimonstrum.js`: mesh, shader, motion, its shade on the mud, its twin for the zoo and the checks.
- `docs/research/carboniferous/tullimonstrum.md`: the measures with their sources, the card checked line by line, what was built.

**What it does.** It swims with waves of the tail and of the fin on the back, 0.09 to 0.33 m/s. About every half minute it slows, sinks to
2 to 6 cm over the mud and hangs there, for about a third of its time. The trunk reaches down, feels from place to place over the litter, opens, snaps shut, lifts the claw and works
it. Then it rises and goes on. The bar with the eyes turns as it looks about. Now and then a dart, at most 1.1 m/s. The claw goes to a
place on the mud that is worked out first, and the trunk is bent to reach it: two stiff parts and three joints, as McCoy and others drew it.

**Choices where the plan or the sources left one.**

- **None at the river mouth, so none in test pose 5, and none in pose 6 (the window).** Of 55,499 stones counted from the river side not one
  holds a Tully monster. The plan says "every pose that looks into open water": poses 1 to 4 have them.
- **The prey is worked in the claw,** not carried to a mouth under the head: McCoy and others 2016 put the mouth between the halves of the claw.
- **Left out:** gill openings, a nostril, rays in the fins. McCoy and others give them, later authors doubt them.
- **The card is corrected.** "Only here" was wrong: it is known from other places in Illinois too. "Often about 15 cm" is new.
- **Estimates:** the round body (the fossils are pressed flat), skin and colour, every speed, the groups, the hovering, the snap.

**In view from the test poses,** what really shows in the picture, mean of three moments over ten minutes:

| Pose | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Tullimonstrum | 6 | 3 | 6 | 5 | 0 | 0 |
| Belotelson | 96 | 50 | 98 | 97 | 101 | 0 |
| Bandringa | 9 | 0 | 6 | 5 | 19 | 0 |
| Rhabdoderma | 10 | 19 | 0 | 6 | 7 | 40 |
| Adelophthalmus | 5 | 1 | 3 | 3 | 4 | 0 |
| Euproops | 2 | 0 | 8 | 4 | 15 | 0 |

In poses 1 to 4 at least two Tully monsters were in the picture at every moment looked at. Together 40 or more swimming animals on the mean in
every pose; the least at one moment was 11 (pose 4).

**Not verified:** that it was round and not flatter; how it swam, hovered and used the trunk; that it kept together in groups; its skin and
colour; what it ate. What kind of animal it is stays open, and the card says so.

**Cost.** The card was not free: something else held 50 to 92 % of it. With and without the Tully monsters in turns within one page, at full
size (2560x1440), the smallest GPU time at the four places of the flight where both came through clean: 9.2 ms with, 9.5 without. So the animal costs
less than can be read under that load. Those are also the first numbers at full size since step 2: 7.3 to 10.2 ms with everything, at six
of eight places. At half the size, at the six places where both pages came through clean: this page 5.9 ms, `today` 6.9. **The whole frame
against `today` at full size is still to be taken on a free card.** The script takes 0.2 ms more per frame (2.3 to 2.5). The benchmark of the flight
under 91 % of foreign load says nothing about the page: GPU 65.4 ms on average, p99 220, max 330 (25.4, 34.2 and 45.7 in step 5, under less
load). `carboniferous.html`: 376.6 kB, 154.2 kB gzipped (340.8 and 140.1 after step 5). The mesh has 15,498 vertices near the camera, above the guide
of 4,000; further than 3 m off one of 518 takes over.

**The page loads about 2 s longer.** With a cold shader cache the menu is there after 13 to 14 s (8.9 in step 5, under less load; the Silurian took
13.5 at the same hour, 10 before). In turns: 12.7 and 13.8 s with the Tully monster, 10.6 and 11.9 without. It is the time its two shaders take to
compile. **For step 7:** all paths stand in every animal's shader as constants, and they are half and more of what the compiler works on (Tully
2.0 s with them and 1.1 without, Rhabdoderma 3.6 and 0.8, Belotelson 2.3 and 1.4). In a buffer they would cost nothing there, and the
limit of 2,048 points (`SEA_P` has 1,998 now) would be gone too. Not built and not tested in this step.

**Checks.** `wgsl`, `floor`, `flow`, `ways`, `wood` (the Tully monster is in its list), `motion` (speed against the beat of the tail: 12.1 % off
at the most), `timeline`, `menu`, `nogpu` and `accept` on the card pass, and the console of the pages is empty. `ways` and `motion` ran for the new
animal only. `accept --mock` fails in the same three places as in steps 1 to 5. Neither the engine nor another era was touched.

### Step 7. As built (2026-12-31)

**The bay is full: about 5,500 animals that move and 4,272 sea anemones. As a whole it failed the visual critic twice** (one blocker, six major,
three minor defects each time); the corrections after the second round were seen by no critic. It said yes to "another world" and to "a drowned swamp
forest in brown water", as a first impression. The verdicts word for word: `tools/out/qa/carboniferous/verdicts.md`, the pictures it saw: `s7r2/` and
`s7r3/` beside it. As it is now: `crowd-1..6.png` and `map.png` there. The era is complete with this step, but no kind of it has passed the critic.

**What the second round still named, and what was done about it.**

- **Blocker: near wood without bark.** The roots in the middle of pose 4 and the branches of pose 1 are smooth tubes, the wood close to poses 2, 3 and 5 looks
  like wax or clay. **Left as it is.** It is the first thing to do if the look is taken up again.
- The trunks at the water line, a torn block in place of a mirror image: the image is calmer now and as wide as the trunk. Far trunks still show a thin pale line at the
  join (pose 3).
- The outline of a near trunk as a chain of straight pieces: its rings are finer.
- The mud as a blurred photograph: more sharp crumbs and shreds, and a relief that stays sharp out to 15 m.
- **Left as it is:** empty stretches of the flight (see below), shafts of light as even bands, a skyline of flat stumps in pose 2, flat rafts, shrimps that
  merge with the litter in pose 4.

**How many there are** (`map.mjs`; the sea is 50 m by 60 m).

| Kind | Plan | Now |
|---|---|---|
| `essexella` | 4,000 | 4,272 in 14 beds |
| `belotelson` | 3,000 in 25 swarms | 4,003 in 33 swarms |
| `rhabdoderma` | 400 | 400 in 34 groups |
| `bandringa` | 250 | 338 in 28 groups |
| `adelophthalmus` | 60 | 60 |
| `tullimonstrum` | 120 | 120 |
| `euproops` | 600 and shed shields | 600 (464 inside the edge of the sea) and 240 shields (178) |
| `scaletree` | 1 tree, 60 stumps, branches | 1 tree, 62 stumps (29 of them stand to the surface), 16 branches |
| `leaves` | a litter, some hundred sinking, rafts | 19,354 pieces |

**Each test pose.** Within 5 m: `map.mjs`, 20 s after the start. In view: what really shows in the picture (the picture with and without a kind, compared), at 12
moments over ten minutes. Swimming animals only, without `euproops`.

| Pose | Within 5 m | Of them animals that move | In view, mean | At the least | Before this step, mean | 20 or more, and a group, in view |
|---|---|---|---|---|---|---|
| 1 | 721 | 282 | 196 | 159 | 185 | always |
| 2 | 767 | 171 | 77 | 53 | 77 | always |
| 3 | 1,056 | 180 | 110 | 92 | 110 | always |
| 4 | 960 | 234 | 168 | 127 | 166 | always |
| 5 | 986 | 302 | 142 | 99 | 135 | always |
| 6 | 879 | 208 | 39 | 32 | 37 | always |

| In view, mean | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Belotelson | 160 | 54 | 97 | 144 | 117 | 0 |
| Bandringa | 8 | 1 | 5 | 8 | 14 | 0 |
| Rhabdoderma | 17 | 18 | 0 | 7 | 7 | 39 |
| Adelophthalmus | 4 | 1 | 3 | 3 | 4 | 0 |
| Tullimonstrum | 6 | 3 | 6 | 7 | 0 | 0 |
| Euproops (on the mud) | 0 | 0 | 7 | 5 | 15 | 0 |

**The flight:** 75 swimming animals in view on the mean of its 60 seconds (55 before). Fewer than ten at 10 of 60 places (17 before): at 13 s, 21 s, 27 to 29 s and
45 to 47 s it is still thin. The critic, who sees single pictures at half the size, found no life at 12.5, 22.5 and 27.5 s.

**What was built, and the choices where the plan left one.**

- **More where the poses and the flight showed little,** in place of more everywhere: three new ways for the shrimps (north-east, south-east, under the forest between shore and
  river) and two for the young sharks (the open side, the deep south). For their room in the table of paths the four longest ways of the sea scorpions
  have coarser steps. The table has 2,029 of 2,048 points; putting it into a buffer is a step of its own (Mario, 2026-12-31).
- **29 of the 62 stumps are now trunks that go up through the surface** (`CB_POLES` in `stumps.js`), with their mirror image in it (`cbMirror` in `water.js`). The critic
  saw a desert of table mountains in the first round. That trees stood upright in this mud is known (`docs/research/carboniferous/forest.md`); that so many stood in the water of the bay
  with their tops out of it is an estimate. Stumps that are broken off rise higher out of their roots. No animal, leaf or path moved for it.
- **The flight looks elsewhere:** the same way through the bay, but at each place it looks where the most swims within 6 m on the mean of ten minutes, and a little
  down.
- **Paler shrimps** (grey and pale green, not straw), because the critic took them for litter. Their colour was an estimate before too.
- **Sound:** a low drone, slow big bubbles from the mud, drops that fall from the trees, louder under the forest, and everything above 1,500 Hz dull. For that
  the engine has three small optional pieces (`drips`, `bubbleHz`, `dull` in `audio.js`); an era that does not name them sounds as before. Measured: -26 dBFS at the shore, at the
  river and in the middle, -21 in the deep south (the Silurian -24). **Nobody has listened to it.**
- **The texts:** every item of "Not checked yet" is checked, the sources stand next to the entries and in `docs/research/carboniferous/forest.md`. Corrected in the menu: that
  the first reptiles laid eggs on dry ground is not known. The card of the forest is corrected and waits in the brief: nothing in the water can be pointed at for it.

**Not verified:** the sound by ear; how many trees stood in the water; how thickly any of these animals lived (the numbers are the plan's estimates); what each step
before names as not verified.

**Cost, at last on a free card** (RTX 2080 SUPER, 2560x1440, 5 to 9 % of the card used by something else). This also answers what was open since step 2.

| | Carboniferous | `today` |
|---|---|---|
| Smallest GPU time, mean of 16 places of the flight, in turns | 7.96 ms | 8.71 ms |
| At the dearest place | 10.68 ms | 13.30 ms |
| Benchmark of the flight, GPU: average, 99th percentile, max (`today`: taken at the start of the step) | 8.46, 12.45, 13.17 ms | 9.34, 17.30, 18.09 ms |
| Benchmark, frame: average, 99th percentile, max | 16.68, 16.80, 17.00 ms | |

At the start of this step the page took 7.12 ms at the 16 places: the trunks, the mirror and the new animals cost 0.8. **Load:** the menu is there after 10.1 and 10.3 s
with a cold shader cache (the Silurian: 9.3 s in the same hour), about 6 s with a warm one. `carboniferous.html`: 381.7 kB, 156.4 kB gzipped (376.6 and 154.2 before).

**Checks.** All pass: `accept` on the card (98), `wgsl`, `floor`, `flow`, `ways`, `wood` (the tall trunks are in it), `motion` (84, all kinds), `timeline`, `menu`, and `nogpu` for the published
pages of all six eras. The console is empty. `accept --mock` fails in the same three places as in steps 1 to 6. The other five eras have the same shaders and build the same worlds as
in the last commit.

#### New files

- `docs/research/carboniferous/forest.md`: the moment, coal, oxygen, insects, reptiles, upright trunks, gas; the menu text line by line.

### Step 8. As built (2026-12-31): the paths are in a buffer

**The menu is there 1.4 to 1.5 s sooner with a cold shader cache, not the 2 s the step asks for.** So the change was first taken out again, as the step says. Mario saw the numbers and
decided on the same day to keep it: it costs nothing in the frame, the picture is the same, and the limit of 2,048 points is gone.

**What was built.** A uniform buffer of 2,029 points (32 kB), filled once from `SEA_P`. In the engine three places of `main.js`: `ERA.table` (a `Float32Array`, optional) goes into a buffer, and
that gets binding 9 in the one layout all shaders of the frame share, only if the era names it. In the era two places of `swimmers.js`: `ERA.table = SEA_P`, and the declaration in `S_SEA` in place of the constant. A
storage buffer was measured beside it and does the same to within what the measure wobbles. The uniform one was the choice: no shader of the frame needs a storage buffer so far, and it holds
4,096 points (64 kB), twice the table.

**1. The time.** RTX 2080 SUPER, Ryzen 5 3600, old and new in turns within the same hour, nothing else rendering. Cold: every shader carries a number that neither the browser nor the driver has
seen before. Warm: the same page loaded again directly after.

| Menu there after | Constant (before) | Uniform buffer (now) | Sooner by |
|---|---|---|---|
| Cold, published page (4 loads each) | 10.4 s (10.3 to 10.6) | 9.0 s (8.9 to 9.0) | 1.4 s |
| Cold, dev page (6 loads each) | 10.9 s (10.7 to 11.1) | 9.4 s (9.2 to 9.5) | 1.5 s |
| Warm, published page (3 loads each) | 7.2 s (7.1 to 7.3) | 5.5 s (5.5 to 5.6) | 1.7 s |

A storage buffer, cold, dev page: 9.2 s (9.1 to 9.3, 3 loads).

| One shader pair compiled alone, cold (s, mean of 2) | Constant | Uniform buffer |
|---|---|---|
| `rhabdoderma` | 3.67 | 0.87 |
| `belotelson`, its shade | 2.45, 2.46 | 1.15, 0.78 |
| `tullimonstrum`, its shade | 2.21, 1.67 | 1.29, 0.70 |
| `bandringa`, its shade | 1.82, 1.93 | 0.89, 0.63 |
| `adelophthalmus`, its shade | 1.83, 1.59 | 0.92, 0.73 |
| The 13 that follow no path, together | 10.6 | 8.9 |
| All 22 | 30.2 | 16.9 |

**Why 13 s less work for the compiler are only 1.5 s for the player:** the shaders are compiled side by side while the page builds the world. With the buffer they are ready when the world is, and then the
world is what one waits for: the stage "Letting the tide in" (`makeWorld`) takes 5 to 6 s of a cold load and 3.7 s of a warm one, with or without the buffer. Taking the small tables of the kinds out of the
shaders too (`TU_Q`, `BD_Q`, `AD_Q`) would bring at most 0.2 s more (measured with those tables cut to four points): 1.8 s, still not 2. A shorter load has to begin with `makeWorld`.

**2. Every animal stands where it stood.** Both sets of shaders within one page, the six test poses at six moments over ten minutes: 36 of 132.7 million pixels differ, each by one step of 255. Two pictures with the same old shaders
differ in 31. (All paths moved by 1 cm as a test of the test: 52,760 pixels in pose 1 alone.) Two loads of one and the same page do not give the same sums: something in the picture depends on the moment of loading, so sums from page to
page say nothing here.
`motion.mjs` runs the shaders with buffers of its own and now hands them this one too, if the era has one: all 84 checks pass, and its 1,013 lines of numbers are the same as after step 7, line for line.

**3. The cost** (smallest GPU time, mean of 16 places of the flight, in turns): constant 7.96 ms, uniform 7.97, storage 7.98, `today` 8.68. At the dearest place 10.75, 10.75, 10.81 and 13.04.
The benchmark of the flight at the end: GPU 8.47 ms on average, p99 12.45, max 12.98 (8.46, 12.45, 13.17 after step 7).

**4. Checks.** All pass: `wgsl`, `floor`, `flow`, `ways` (6), `wood` (23), `motion` (84), `accept` on the card (98), and `nogpu` for the published pages of all six eras. The other five eras have the same shaders as
in the last commit (15 of 15 modules each), and none of their files was touched. The world of the Carboniferous is the same too: `generator.cjs` finds one difference, the length of a shader text, which it counts among the settings of a
kind.

**For another era.** Two places in its files, as here, and nothing in the engine. The Silurian has 1,019 points in `SEA_P` and 2,038 numbers in `SEA_Q` as constants: together 1,529 points of one buffer (the numbers of `SEA_Q` four
to a point, so the places that read it change as well). How much sooner it would load is not measured.
