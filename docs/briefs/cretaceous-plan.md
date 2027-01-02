# The Cretaceous: plan for the build (2027-01-02)

Mario, 2027-01-02: the Cretaceous is built after the Jurassic. `era-cretaceous.md` says what this world is:
the place, the exhibits, the look, the sources, the texts. This file says how it is built, with what the seas
before it taught. One step at a time, in the order below. **Where the two files differ, this one wins.**

## What changes against `era-cretaceous.md`, version 2

| | Version 2 (2026-11-23) | Now |
|---|---|---|
| The work | five stages, a stop after each | eight steps, no waiting inside a step |
| The sea | "no wall", size not given | about 120 m by 120 m of open water over the ooze (estimate; Mario may change it). The floor lies about 45 m deep. The ground goes on beyond the edge until the haze has closed |
| Start from | a copy of `source/eras/today/` | a copy of `source/eras/jurassic/` as it is built: an open sea with large reptiles, its skins, its schools, its checks |
| Numbers | 8 schools, 3 rafts, about 60 clams | what swims is many: see "Numbers" |
| The test animal | "stop after it and let Mario look" | Tylosaurus is still built first of the large ones and alone (step 4). What its skin needed is written down, and the others are built from that list and from the list of the Jurassic |
| What is above the water | "ask Mario if it cannot be done without a large change" | decided here, see step 7: if the engine cannot draw a body above the surface without a large change, Pteranodon is a shape in the window of the surface and a beak that dips in |
| Colour (L5) | "everything else plain" | no pattern without a source, but never one plain tone: uneven at three sizes (`skinTone`, `skinLive`, `skinRelief`) |
| Eyes (L6) | "small and dark" | built as eyes, in the size the fossil or the living relative gives, never the brightest thing on the animal |
| Motion (L9) | three lines | rules 2 to 13 of `motion-plan.md` |
| The gate | the critic on a turntable | "The loop" of `quality-gate.md`, two rounds at most, judged from where a diver is |

## Numbers (estimates; the budget is the GPU time of `today`)

| Kind | Version 2 | Now |
|---|---|---|
| `platyceramus` | about 60 | about 150 in loose fields, a few of 3 m, and broken and empty shells |
| `uintacrinus` | 3 rafts of about 150 | about 6 crowds of 100 to 200, about 900 |
| `enchodus` | 8 schools of about 150 | about 14 schools of 150 to 250, about 2,800 |
| `xiphactinus` | 5 | 8: most of 4 m, one of 5 |
| `shark` | 2 | 3 |
| `protostega` | 4 | 6 |
| `hesperornis` | about 12, in two groups | about 16, in three groups |
| `pteranodon` | 5 | 6 |
| `styxosaurus` | 2 | 2 |
| `tylosaurus` | 2 | 2: one of 12 m, and a smaller one whose size comes from a source (if none: 10 m, an estimate) |

In each test pose, over ten minutes: 20 or more swimming animals in view on the mean, a school in view at
least half of the time, and an animal of 2 m or more in view at least a third of the time.

## The steps

| # | What | Kinds |
|---|---|---|
| 1 | The place and its light, with nothing alive | floor, water, light, dust, `chalk`, test poses, flight |
| 2 | The floor | `platyceramus`, its oysters, its fish, the dead |
| 3 | The crowds and the schools | `uintacrinus`, `enchodus` |
| 4 | The test animal | `tylosaurus` |
| 5 | Two large fish | `xiphactinus`, `shark` |
| 6 | The turtle and the long neck | `protostega`, `styxosaurus` |
| 7 | The surface as a stage | `hesperornis`, `pteranodon` |
| 8 | A full sea, the texts, the last checks | all kinds |

### Step 1: the place

1. Copy the place of `source/eras/jurassic/` to `source/eras/cretaceous/`, take out what is Jurassic, make the
   era known to the build and the timeline. The paths are in the buffer (`ERA.table`).
2. The floor of "Sea floor": a flat plain of white to pale grey ooze about 45 m deep, with very low swells.
   No rock, no bank. One formula in JavaScript and WGSL (`floor.mjs`, 5 mm). The ooze is soft: mottled at
   four sizes, with small pits, trails and heaps; no ripple marks. White ground burns out easily: its
   brightest place stays below white, and its form shows in the shade.
3. Water and light of "Atmosphere": pale turquoise, milky, almost white towards the light; about 35 m of
   sight, and beyond that a large animal still shows as a grey shape before it is gone (try: the haze takes
   the colour first and the outline later; if that costs a change to the engine that is not small, leave it
   and say so). The surface very bright. Broad soft shafts, no sharp flecks on the floor. Not to come again:
   a comb of stripes at the horizon, shafts as even bands or as pillars, a net of painted cells on the floor,
   a picture that is one flat white.
4. **The dust** (`chalk`): fine white specks everywhere, sinking very slowly, drifting a little. They are the
   subject of a card: named when nothing else is looked at.
5. A weak current (`FLOW`, `gust` and its twins).
6. Six test poses and a flight of 60 s, and their reference pictures:
   1. on the ooze, where a field of clams will lie;
   2. in mid-water, 20 m under the surface, looking level;
   3. 3 m under the surface, looking up: the stage of step 7;
   4. over where a clam of 3 m will lie, with room above it for a turtle to pass;
   5. in mid-water where Tylosaurus will pass within 15 m;
   6. where a crowd of Uintacrinus will be.

**Check:** the poses; `floor.mjs`, `flow.mjs`, `ways.mjs`; the cost (the smallest GPU time at 16 places of
the flight, this page and `today` in turns); the load time, cold and warm.

### Step 2: the floor

- **Check first** the facts of `platyceramus` ("Not checked yet"): sizes, how thin, how it lay, what grew on
  it and what lived in it. Notes in `docs/research/cretaceous/`.
- `platyceramus`: thin, flat, nearly round shells with wide ripples, lying on the ooze and a little in it;
  most about 1 m, a few of 3. Some alive and a little open, some empty, some broken into plates (L10).
  Oysters grown on top in crusts and clumps, as mesh. A shell of 3 m is judged from 1 m as well: its ripples,
  its growth lines and its thin edge are form, not paint.
- **The fish inside:** in some open shells a few small fish that keep between the valves and come out a
  little. If a source names them, build them after it; if not, plain small fish from the mesh of step 3, and
  no card.
- **A backbone** here and there on the ooze, half sunk. Few.
- They lie in the ooze: no seam, no plate, the ground a little darker round each, a faint hollow.

### Step 3: the crowds and the schools

- **Check first** what "Not checked yet" names for both. For `uintacrinus`: whether it floated or lay on the
  floor is still discussed. Read what the sources say now. If they lean to the floor, the crowds lie on the
  ooze with their arms spread, and the table and the card say so; if they leave it open, they hang low over
  the floor in loose crowds, as the brief has it. Say which and why.
- `uintacrinus`: a ball of about 6 cm without a stalk, ten long thin feathery arms of up to 1 m. From the
  crown of the sea lily of the Permian (`crinoid.js`). The arms are limp and each moves by itself; none is a
  straight rod.
- `enchodus`: a slim fish of 30 to 60 cm with two long fangs at the front of the mouth. Pale silver-grey
  with a soft sheen on the flank, never a mirror; scales as relief from close by only. Schools that turn
  together, stretch and draw in, from the schools of the Jurassic.
- `tools/wood.mjs` takes this era: nothing touches the floor, a clam or another animal.

### Step 4: the test animal

`tylosaurus`, alone.

- **Research first,** in `docs/research/cretaceous/tylosaurus.md`: proportions measured on photographs of a
  skeleton (Oceans of Kansas; the skull of one large skeleton is 1.24 m), the shape of the tail fin, what is
  printed about its scales and its colour. A marine iguana and a monitor lizard under water as the living
  models (K5). Whether 12 m holds: if the sources give less for this chalk, the animal and the card follow
  them.
- **The body:** a long head with a blunt bony tip, a long body, four flippers, a long tail that ends in a
  fin like a shark's turned upside down. Start from the sea crocodile of the Jurassic as it is built. The
  large soft forms are in the mesh (K1). Teeth as mesh.
- **The skin:** small smooth scales as relief only within a few metres; from further off it reads as smooth.
  Dark above, pale below as an assumption, soft borders, matte.
- **Motion:** slow, strong waves of the tail that run down the whole rear half; the flippers steer and are
  held close. The speed follows the beat (rule 3). Wide paths that wander. It passes; it does not turn to
  the player.
- The loop, from 25 m, from 8 m and from 2 m at the head.
- **At the end of the step, write "What the skin needed"** into the note of this step, as the Jurassic did
  for Muraenosaurus.

### Step 5: two large fish

- `xiphactinus`: like a giant tarpon, 4 m and one of 5: a long silver body, an upturned mouth with long
  fangs as mesh, a deeply forked tail. Fast, alone or in twos. Eight.
- `shark`: Cretoxyrhina, about 6 m, built like a great white. From the sharks of the Devonian as they move
  now and from Hybodus of the Jurassic. Three, each alone.
- **Large scaled fish are where "plastic" comes back:** the flank is matte with a broad soft sheen, the
  scales are low relief from close by, the belly is not a white stripe with a ruled edge. The living models
  are a tarpon and a great white under water.
- Check first: the sizes, Cretoxyrhina in this chalk, and what the cards say of both.

### Step 6: the turtle and the long neck

- `protostega`: about 2.5 m. A leathery shell that shows the ribs beneath as soft ridges, a large head with
  a hooked beak, long front flippers that row, short hind ones that steer. The living model is a leatherback
  turtle. Six, slow, some passing low over the clam fields (one over the 3 m clam of test pose 4).
- `styxosaurus`: about 10.5 m, more than half of it neck (check both numbers and the count of neck bones).
  From Muraenosaurus of the Jurassic with its list. The neck is held almost straight and bends only a
  little, slowly. Two. One path passes a test pose within 15 m.

### Step 7: the surface as a stage

**First find out how the engine draws the surface and what is above it:** how the trunks of the
Carboniferous stand through it, and how its forest shows in the window. Write what you found into the note.

- `hesperornis`: about 1.5 m, a long-bodied bird with tiny wings, legs set far back with lobed toes, a long
  beak with small teeth. It floats on the surface, so from below one sees its belly, its feet paddling and
  its bright outline in the window. It dives, chases with strokes of both feet and comes up again. Feathers
  are form and soft tone, not drawn lines. About 16, in three groups. The living models are a loon and a
  grebe under water.
- `pteranodon`: wingspan about 6 m. **If a body above the surface can be drawn without a large change to the
  engine,** it glides low over the water and is seen through the window as it really would be, it floats on
  the surface with its body in the water, and it dips its beak in. **If not,** it is a dark shape that
  crosses the window, as the forest of the Carboniferous is a shape in it, and a beak that dips in from
  above. Do not ask; take the second way and say so.
- The shadows on the surface that the brief names are part of this step only if they come from the same
  means; no new pass for them.
- Test pose 3 shows this step. A bird that dives passes it within 8 m.

### Step 8: a full sea

1. Every kind at its number. A map of everything alive (`tools/map.mjs`). For each pose the table of the
   Carboniferous's step 7 ("Each test pose") and one picture (`crowd-1..6.png`).
2. The paths of Tylosaurus and Styxosaurus pass within 15 m of at least two test poses. No animal passes
   through another or through a school in ten minutes (`tools/wood.mjs`, with seeds).
3. The texts of `era-cretaceous.md` into the zoo file. Check every item of its "Not checked yet" and put the
   source next to the entry; what cannot be checked is left out of the card.
4. Sound (open-water hush, surface wash, now and then a splash from above when a bird dives, no calls) and
   the text of the menu.
5. `accept.mjs cretaceous`, `ways.mjs`, `motion.mjs`, the cost and the load time as in step 1.

## Rules for every step

1. Read `CLAUDE.md`, `era-common.md`, `era-cretaceous.md` and this plan first, then the files you will
   change. Read "What the skin needed" in `jurassic-plan.md` before any animal with skin.
2. **Look:** L1 to L10 and K1 to K5 of `era-cretaceous.md` with the changes in the table above. Every kind
   goes through "The loop" of `quality-gate.md`, twice at most. **The critic judges from where a diver is;**
   a closer picture only for what one sees close (an eye, teeth, scales, a beak). `turntable.mjs --qa` aims
   at one animal of a group (`qaOne`). Its questions for every kind (yes is a fault):
   - Does it read as plastic, rubber, wax, a toy or painted lines?
   - Is it one flat tone, without light and shade showing its form, or burnt out to white?
   - Is it a flat cut-out from any side, or a tube where a body should swell and narrow?
   - Does any part float beside the body it belongs to, lie on it like a thing set down, pass through
     another part, or end in a straight cut?
   - Does the skin show a pattern, a shine or a texture that the living model of K5 does not have?
   - Does it show a pattern, a colour or a part that no source and no note in the research file accounts for?
   Where the critic asks for a part that no source gives, do not build it, and say so.
3. **Motion:** rules 2 to 13 of `motion-plan.md`. One function per animal in WGSL and in JavaScript, `node
   tools/motion.mjs cretaceous`, nothing jumps, each its own clocks, the animal goes as fast as it works.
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
   same generated worlds (`shaders.cjs`, `generator.cjs`).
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
Read docs/briefs/cretaceous-plan.md and docs/briefs/era-cretaceous.md. Build step N of the plan, following
its rules, without waiting for anyone. One hand-over at the end. Do not change Git state.
```

## Not in this plan

- New kinds beyond the list, and animals that react to each other (a hunter and its prey).
- The sky, the coast and the air above the water as a place: with the head above the water, at the very end
  (`TODO.md`, 23). Reptiles that come up to breathe belong there too.
- What `era-cretaceous.md` lists under "Later".
- Changes to the other eras.

## As built
