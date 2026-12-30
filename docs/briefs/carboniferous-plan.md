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
