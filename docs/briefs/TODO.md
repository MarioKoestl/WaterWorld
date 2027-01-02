# What comes next

The order of work in WaterWorld. One item at a time, from the top, each with its own brief. Read `CLAUDE.md`, then
this list, then the brief of the item.

- An item is done when Mario has accepted its hand-over. Only then tick it (`[x]`) and add the date.
- While an item is being worked on, its line says "in progress".
- If an item shows that something else has to come first, add it to this list in the right place and say so in the
  hand-over.

## Before the eras

These change the engine. One Claude Code instance at a time, in this order.

- [x] **1. One detail level, a computer only.** `scope.md`. Only the highest level stays, no phone, no touch screen.
  Every later item has less to build and less to check after it. Done 2026-11-16.
- [x] **2. The Ediacaran in the list of eras.** In `source/eras.mjs` the Proterozoic ends at 635, and a new row
  `['ediacaran', 'Ediacaran', 635, 538.8]` follows it (`eras.md`, Mario's decision of 2026-11-15). Run
  `timeline.mjs` and `menu.mjs`: sixteen names have to fit. Small: it may go into the same hand-over as item 1.
  Done 2026-11-16.
- [x] **3. No viewpoints in the game.** `viewpoints.md`. The keys `1` to `6` leave the game, the six poses stay as
  test poses for the checks and as the start. Done 2026-11-16.
- [x] **4. Size on the zoo card.** `scale.md`, stage 1. Every card shows its exhibit next to a diver or a hand.
  Done 2026-11-16. Mario: the zoo reach of the small exhibits stays as it is.
- [x] **5. Three player sizes.** `scale.md`, stage 2. Diver, fish and shrimp, switched with `C` during play.
  Shrinking moves the player towards what it looks at. Done 2026-11-16. Mario: the collision stays as it is, no
  finer one for the shrimp.
- [x] **6. The Cambrian at true scale.** `scale.md`, stage 3. Mario decides after the first garden whether the rest
  follows: he has, it does (2026-11-16). Done 2026-11-16: the life stands in four gardens, and the scale suits Mario.


## Then

- [x] **8. The rest of the Cambrian.** `era-cambrian.md`, the stages that are not done yet. The walkers are in
  (2026-11-16). Mario: the trilobites look flat. They are rebuilt in item 9, stage 3, and this item is done with it.
  Done 2026-11-17: Mario accepted the rebuilt trilobite.
- [x] **9. The look of the Cambrian.** `cambrian-look.md`. Beside `today` it looks empty and flat (Mario, 2026-11-16):
  light, water, ground and far more life. Stage 1 is one picture in three moods, from which Mario picks.
  Mario's pick: mood B, golden green (2026-11-16). Stage 2 (light and water) done (2026-11-17). Stage 3: all animals
  rebuilt as solid 3D bodies after the trilobite pattern. Visual critic: 0 defects above minor. GPU avg 6.67 ms
  (RTX 2060, 2560×1440). Done 2026-11-17.
- [ ] **10. The other eras.** `era-common.md` and `era-<id>.md`. The Cambrian comes first and is the era on which
  everything above is built and tried. Only when Mario has accepted it come the next ones. The Hadean, the Archean
  and the Proterozoic are skipped (Mario, 2026-11-16). Only one instance renders at a time: the graphics card is
  shared (`node tools/chrome.mjs status`). The plesiosaur leaves `today` with the Jurassic (`era-jurassic.md`).
  Mario's order: the Devonian first (2026-11-17), not streng nach Zeit.
- [ ] **11. The animals of the Devonian from sources.** `devonian-models.md`. The models look bad (Mario, 2026-11-17):
  they were built from a few sentences. Every animal gets its sources, its figures in lengths of the body and a
  rebuild, as the trilobite did. Dunkleosteus first, and it goes to Mario before the others.
  - [ ] **11a. Dunkleosteus by the build sheet.** `dunkleosteus-build.md`, with a tested mesh and a picture of it in
    `ref/`. The model built from the list of numbers alone did not work (Mario, 2026-11-18). Four stages, the shape
    first and alone, and it goes to Mario after each.
  - [ ] **11b. Dunkleosteus surface.** `dunkleosteus-surface.md`: second mesh measured off Fig. 4 of E2024, the
    whole shader as text, a picture of both. Mario, 2026-11-18: the shape is right, colour, skin and plates missing.
  - [ ] **11c. Dunkleosteus dangerous.** `dunkleosteus-danger.md`: third mesh and shader. Mouth open at rest, the
    snap, the threat, a deep eye in a ring of bone, armour as old scarred bone. Size: Mario decides (sources: 3.4 to 4.1 m).
  - [ ] **11d. Dunkleosteus armour.** `dunkleosteus-armour.md`: fourth mesh and shader. Solid fangs and jaws of bone,
    plates with a thickness, pale bone against a dark body, mouth nearly shut at rest. Mario, 2026-11-18: paper teeth, dorky.
  - [ ] **11e. Dunkleosteus jaws.** `dunkleosteus-jaws.md`: fifth mesh and shader. Fangs at the front as a beak, higher
    blades, a throat with red gill arches to look into. After this Mario is content for now (2026-11-18).
  - [ ] **11f. Dunkleosteus bone.** `dunkleosteus-bone.md`: sixth mesh and shader. Jaws as plates of bone after Fig. 3
    (ASG, PSG, IG), no teeth; skin cracked into fields over bone; its own light instead of skinWet. Mario, 2026-11-19.
  - [ ] **11g. Titanichthys by the build sheet.** `titanichthys-build.md`: tested mesh, shader and picture in `ref/`,
    sources in `docs/research/devonian/titanichthys.md`. Wide flat head, mouth open to filter, body after Amazichthys.
  - [ ] **11h. How the giants swim.** `devonian-giants-motion.md`: new vertex shaders and zoo functions for
    Dunkleosteus and Titanichthys. Wandering paths, a pace of their own, tail beat from the speed, body curved in turns,
    moving fins; Dunkleosteus strikes every 70 to 120 s, no threat any more. Both 4.1 m. Mario, 2026-11-19: stiff.
  - [ ] **11i. Two motion bugs.** `devonian-motion-fixes.md`: the giants with a negative speed swam tail first (an
    error in 11h); the goniatites jumped back and forth with each jet. Mario, 2026-11-19.
  - [ ] **11j. Cladoselache by the build sheet.** `cladoselache-build.md`: tested mesh, shader with the motion and
    picture in `ref/`, sources in `docs/research/devonian/cladoselache.md`. Mouth at the front, two dorsal fins with a
    spine, no anal fin, keels, crescent tail; groups whose animals strike on their own. Mario, 2026-11-19.
  - [ ] **11k. Stethacanthus by the build sheet.** `stethacanthus-build.md`: tested mesh, shader with the motion and
    picture in `ref/`, sources in `docs/research/devonian/stethacanthus.md`. The brush, the head denticles and the
    claspers on mature males only; small pectoral fins with whips; a slow swimmer. Mario, 2026-11-19.
  - [ ] **11l. Ctenacanthus by the build sheet.** `ctenacanthus-build.md`: tested mesh, shader with the motion and
    picture in `ref/`, sources in `docs/research/devonian/ctenacanthus.md`. C. concinnus of the Cleveland Shale: two
    dorsal fins with ribbed spines, broad pectoral fins, one anal fin, a long upper tail lobe. Mario, 2026-11-19.
  - [ ] **11m. Four gaps.** `devonian-gap-fixes.md`: the slit under the Ctenacanthus tail, the floating stumps and the
    open end of the driftwood, the slot in the front of the Dunkleosteus jaw, the hook and the plain skin of the
    Titanichthys lower jaw. Mario, 2026-11-19.
  - [ ] **11n. Dunkleosteus hunts.** `dunkleosteus-hunt.md`: it cruises slowly and now and then, at no fixed beat,
    chases with the mouth half open and the fins laid back, snaps, brakes. Mario, 2026-11-19.
  - [ ] **11o. Titanichthys feeds in runs.** `titanichthys-feeding.md`: it cruises slowly with the mouth nearly shut
    and now and then, at no fixed beat, makes a faster run with the mouth wide open, then swallows. Mario, 2026-11-19.
  - [ ] **11p. Titanichthys tail.** `titanichthys-build.md`, section "Fix of 2026-11-19: tail stalk and lateral
    keels": the stalk ends in a point inside the tail fin, the keels are part of the skin. Mario, 2026-11-19.
  - [ ] **11q. Kentuckia by the build sheet.** `kentuckia-build.md`: tested mesh, shader with the motion and picture in
    `ref/`, sources in `docs/research/devonian/kentuckia.md`. An early ray-finned fish in general: rhombic shiny
    scales, a heterocercal tail, single fish darting out of the school. Mario, 2026-11-19.
  - [ ] **11r. Concavicaris by the build sheet.** `concavicaris-build.md`: tested mesh, shader with the motion and
    picture in `ref/`, sources in `docs/research/devonian/concavicaris.md`. The folded shell measured on the 3D
    reconstruction of C. submarinus, eyes, arms, paddles beating in a wave. Mario, 2026-11-19.
  - [ ] **11s. Driftwood by the build sheet.** `driftwood-build.md`: tested mesh and shader in `ref/`, sources in
    `docs/research/devonian/driftwood.md`. Fissured bark, splintered ends, sea lilies hanging under the floating logs,
    algae on top, mud on the sunk ones. Mario, 2026-11-19.
  - [ ] **11t. What has sunk.** `devonian-remains.md`: dead animals and empty shells on the floor, as extra instances
    of the kinds that exist, still, on their sides, half in the mud. Nothing living on the floor. Mario, 2026-11-19.
  - [ ] **11u. Driftwood v3, not plastic.** `driftwood-matte.md`: furrows in the mesh, matte under water, shade in
    the furrows, flaking plates, rough bare wood. Replaces meshDriftwood and S_WOOD whole. Mario, 2026-11-19.
  - [ ] **11v. Dunkleosteus 2.0.** `dunkleosteus-v2.md`: light from above, no shine, colour follows relief, form in
    the mesh, soft motion. Three sessions: A+B (done), B2 (cells, ink lines, colour, eye, blades), then C+D.
    Checked in the engine with turntable. Mario, 2026-11-23.
- [ ] **12. The Ordovician.** `era-ordovician.md`, version 2 (2026-11-23): facts checked, "How to work", "The look"
  and "Build notes" added. Five stages, a stop after each. Mario left the Devonian as it is. Mario, 2026-11-23.
- [ ] **13. The Silurian.** `era-silurian.md`, version 2 (2026-11-23): the same additions as for the Ordovician. Reef
  builders at the sizes of the source. Five stages, a stop after each. Mario, 2026-11-23.
  **Next era to be built (Mario, 2026-12-28).** `silurian-plan.md`: seven steps, one session each, with
  Fable. Step 1 (the place) is handed over (2026-12-28), not yet looked at by Mario: the floor check passes, the
  visual critic still reports majors after its two rounds ("As built" at the end of the plan).
  Step 1b (three corrections to the place) is handed over (2026-12-28), not yet looked at by Mario: the comb is
  gone, the evening is there in the lagoon, the shore of pose 2 fails the one round of the critic (it reads as
  masonry). Painting the land into the surface cannot show a low shore: Mario has to choose how to build it
  before step 2, whose `shore` exhibit depends on it ("Step 1b. As built" at the end of the plan).
  Step 2 (the reef and what stands) is handed over (2026-12-28), not yet looked at by Mario: the four kinds and
  their scatter are in and every check of the page passes, but none of the four kinds passed the visual critic
  in its two rounds ("Step 2. As built" at the end of the plan lists what is open).
  Step 2b (a reef, not stones on a wall) is handed over (2026-12-28), not yet looked at by Mario: items 1 to 4
  are built (2.3 times the heads, no plate and no seam on the living, a tone family for each kind, the honeycomb
  as relief), item 5 is not. Its one round of the critic failed: the kinds can be told apart and no dark line is
  drawn, but the reef still reads as a pile of separate stones ("Step 2b. As built" at the end of the plan).
  Step 2c (the reef as one grown body) is handed over (2026-12-28), not yet looked at by Mario: the body of the
  reef is in the ground (the density function, and the drawn ground cut fine: `reef_body.js`), the heads are
  set into it, 129,515 against 213,939. Its one round of the critic failed, with yes to all three questions:
  bare rock between the heads, heads that hang on steep ground, and sharp corners and blades in the rock that
  this step brought in ("Step 2c. As built" at the end of the plan). The animals come next whatever it says.
  Step 3 (the small swimmers) is handed over (2026-12-28), not yet looked at by Mario: ten shoals of
  `phlebolepis` (2,027 fish) and sixty orthocones swim on the paths of one table, and `motion.mjs`, `ways.mjs`
  and `accept.mjs` pass. Neither kind is through the visual critic: both failed both rounds (the fish: its
  flap reads as a strip on the flank, the body as a smooth spindle; the orthocone: arm roots, head and lid).
  Performance under load got worse by about a quarter and has to be measured with a free card ("Step 3. As
  built" at the end of the plan).
  Step 4 (the hunter) is handed over (2026-12-28), not yet looked at by Mario: the flap of `phlebolepis` has the
  tone and the skin of the body, and five `erettopterus` of 0.72 to 0.90 m swim low through every channel and
  along the reef front, with a lunge now and then; `motion.mjs`, `ways.mjs` and `accept.mjs` pass. The hunter is
  not through the visual critic: it failed both rounds (legs and arms as smooth tubes without joints, the eyes
  set on the shield when seen from above, plates without anything of middle size, no shadow). Its eyes sit at
  the front corners of the head, so the last sentence of its card differs from the brief ("Step 4. As built").
  Step 4b (the hunter's surface, the striped mud) is handed over (2026-12-28), not yet looked at by Mario: the
  armour is uneven at three sizes with low half-moon scales, the eyes are low domes flush in the margin of the
  shield, the limbs are rows of pieces with a step at every joint, and the ripple marks of the mud are broken
  up. Its one critic round failed (plastic: yes, eye: yes, tubes: no, rivets: no); the width is what the
  sources give; `bench.mjs` did not finish under the load of the card ("Step 4b. As built").
  Step 5 (the sea scorpion of the mud) is handed over (2026-12-29), not yet looked at by Mario: one compound
  eye for both sea scorpions (a low dome of the shield itself, no rim), and `eurypterus`: 400 on the mud, each
  walks a round and stops to feed, 106 of them now and then swim one and a half to three metres and land, with
  a puff of mud at both ends, and 250 shed skins lie among them. `motion.mjs` (no foot slides), `ways.mjs` and
  `accept.mjs` pass. Neither is through the visual critic: the eye failed both rounds (from a body length it
  reads as a smudge), `eurypterus` failed both (legs through the shield in flight, the rear end, skins that
  read as prints); what was corrected after the second verdict no critic has seen. Its eye has no facets,
  against the plan: Holm found none ("Step 5. As built").
  Step 6 (the gatherings and the armoured fish) is handed over (2026-12-29), not yet looked at by Mario: 1,500
  `eurypterus` in gatherings of 10 to 40 with single ones between, the hoops over its back are gone, pose 1
  looks at a gathering; 795 `tremataspis` on closed loops just over the mud, one in five digs in and shakes
  itself free. Motion passes for all five kinds; the look of `tremataspis` failed the critic twice, and what
  was changed after the second verdict no critic has seen ("Step 6. As built").
  Step 7 (a full sea) is handed over (2026-12-29), not yet looked at by Mario: the page loads in 7.4 s in place of
  29 with the same world, the trunk of `tremataspis` grows out of its shield as rows of single scutes, one that is
  dug in lies in a heap of mud, loose discs of dead sea lilies lie on the fore reef, shoals and orthocones swim
  close past the test poses, sea scorpions stand right before the first two and along the shore; the card texts are
  checked against their sources, and the sea has a sound and a menu text of its own. Neither `tremataspis` nor the
  whole sea is through the visual critic: both failed both rounds (of the sea: the heads of the reef read as
  pebbles in mortar, everything has one tone, no shade where a head meets the ground); what was corrected after the
  last verdicts no critic has seen. The timing is still open (a game had the card); as far as it can be measured
  past that load, a frame costs what it did in step 6 and about what `today` costs ("Step 7. As built").
  Step 7b (the odd sea scorpion, more that swims) is handed over (2026-12-30), not yet looked at by Mario: the odd one
  was a shed skin whose shader darkened half of it and tore its tail off in a straight line. The skins have a mesh and
  a shader of their own now, the rows of dots are gone, and nothing on the mud lies in or on another. 20 shoals from
  which small groups break off, 200 orthocones, 7 hunters, and a third of the 1,500 sea scorpions are in the water at
  any moment. Every test pose has more than 90 swimming animals in view on the mean ("Step 7b. As built").
- [ ] **14. The Carboniferous.** `era-carboniferous.md`, version 2 (2026-11-23): the same additions. The Tully monster
  has an upright tail fin. Five stages, a stop after each. Mario, 2026-11-23.
  **Next era to be built (Mario, 2026-12-30).** `carboniferous-plan.md`: seven steps, one session each.
  Step 1 (the place: floor, brown water, light, tide, the forest in the window, test poses, flight) is handed over
  (2026-12-30), not yet looked at by Mario ("Step 1. As built").
  Step 2 (the drowned forest: the fallen scale tree, 62 stumps, the litter, leaves that sink and float, the trees of the
  shore) is handed over (2026-12-30), not yet looked at by Mario: all three kinds failed the visual critic twice, and
  the last corrections were seen by no critic ("Step 2. As built").
  Step 3 (4,272 sea anemones in 14 beds that pull in as the diver comes, 25 swarms of Belotelson, and a cheaper surface and
  litter) is handed over (2026-12-30), not yet looked at by Mario: both kinds failed the visual critic twice, and the
  last corrections were seen by no critic ("Step 3. As built").
  Step 4 (400 young coelacanths among the roots, 250 young sharks low over the mud) is handed over (2026-12-30), not yet
  looked at by Mario: both kinds failed the visual critic twice, and the last corrections were seen by no critic
  ("Step 4. As built").
  Step 5 (60 sea scorpions that row through the bay, 600 small horseshoe crabs on the mud and the litter, 240 shed shields of theirs)
  is handed over (2026-12-31), not yet looked at by Mario: both kinds failed the visual critic twice, and the last corrections
  were seen by no critic ("Step 5. As built").
  Step 6 (120 Tully monsters, 8 to 35 cm, large ones alone and small ones in loose groups, that swim, hang over the mud, feel over
  the litter with the trunk and snap) is handed over (2026-12-31), not yet looked at by Mario: it failed the visual critic twice,
  and the last corrections were seen by no critic ("Step 6. As built").
  Step 7, the last (a full bay: 33 swarms, 28 groups of young sharks, 29 trunks that stand up through the surface, the flight, sound, texts, the cost
  on a free card) is handed over (2026-12-31), not yet looked at by Mario: the bay as a whole failed the visual critic twice, and the last
  corrections were seen by no critic ("Step 7. As built"). Its blocker is open: near wood without bark, roots in pose 4 first.
  Step 8 (the paths of all animals in a buffer in place of a table in every shader) is handed over (2026-12-31): the menu is there 1.4 to 1.5 s
  sooner with a cold shader cache. The plan asked for 2; Mario decided to keep it all the same ("Step 8. As built"). The world is as step 7 left it.
- [ ] **15. The Permian.** `era-permian.md`, version 2 (2026-11-23): the same additions. Living ammonoids show no
  zigzag lines. Five stages, a stop after each. Mario, 2026-11-23.
  **Next era to be built (Mario, 2026-12-31).** `permian-plan.md`: seven steps, one session each.
  Step 1 (the place: reef flat, rim, wall and slope, indigo water, light, current, test poses, flight; nothing alive yet) is
  done; Mario looked at it on 2027-01-01 ("Step 1. As built").
  Step 2 (the reef as ground, with overhangs, holes, blocks and stones, and the sand of fusulinids) is done; Mario
  looked at it on 2027-01-01 ("Step 2. As built").
  Step 3 (the builders: 30,000 sponges of five forms, 10,500 cone shells, their dead) is done; Mario looked at it on
  2027-01-01 ("Step 3. As built").
  Step 4 (123,000 moss animals of seven forms on the bare stone, 980 sea lilies on their gravel, 3,350 spiny lamp shells and halves) is done;
  Mario looked at it on 2027-01-01 ("Step 4. As built").
  Step 5 (the page 1.2 ms cheaper than `today` before anything swam; 1,540 ammonoids of three forms in 40 groups, 120 spiny nautiluses, 926 empty shells) is handed over
  (2027-01-01): all three failed the visual critic twice ("Step 5. As built"). Mario looked at it the same day and asked for a repair of the two that swim; that is done
  and handed over, not yet looked at by Mario: both failed the critic's one round, and the corrections after it were seen by no critic ("Step 5b. As built").
- [ ] **16. The Triassic.** `era-triassic.md`, version 2 (2026-11-23): the same additions, and rules for the skin of
  large animals. Mixosaurus is the test animal: stop after it. Mario, 2026-11-23.
- [ ] **17. The Jurassic.** `era-jurassic.md`, version 2 (2026-11-23): the same. Muraenosaurus (5.2 m) is the test
  animal: stop after it. Mario, 2026-11-23.
  **To be built after the Permian (Mario, 2027-01-02).** `jurassic-plan.md`: eight steps, no stop after the
  test animal. Built in one run with the end of the Permian and the Cretaceous: `run-permian-to-cretaceous.md`.
- [ ] **18. The remaining eras.** Version 2 (2026-11-23) of `era-cretaceous.md`, `era-paleogene.md`, `era-neogene.md`,
  `era-ediacaran.md`, `era-proterozoic.md`, `era-archean.md`, `era-hadean.md`: the same additions. Test animals:
  Tylosaurus, Dorudon, the small baleen whale. One era per session, five stages each. Mario, 2026-11-23.
  **The Cretaceous is built after the Jurassic (Mario, 2027-01-02).** `cretaceous-plan.md`: eight steps, in the
  same run (`run-permian-to-cretaceous.md`).
- [ ] **19. The quality gate.** `quality-gate.md` and `.claude/agents/visual-critic.md`: every kind is judged by a
  separate critic against a living model. First: rebuild `orthocones` and `endoceras` of the Ordovician after
  Nautilus (`era-ordovician.md`), then put its other kinds through the gate. Mario, 2026-11-24.
- [ ] **20. The Ordovician comes alive.** `ordovician-life.md`: stage A raises the numbers (clouds, not rings),
  stage B gives the two cephalopods their motion (shell tip first, one jet one cycle, every arm by itself). One
  session per stage. The cephalopods themselves passed Mario's look on 2026-11-24 (`qa/ordovician.md`, 5b). Mario,
  2026-11-24.
- [ ] **21. The Devonian at the quality of the Ordovician.** `qa/devonian.md`. First section D: Dunkleosteus,
  version 3 (the head new, the shader new, the strike with the skull lifting, three sizes). Built with Fable. Then
  the other animals, one section each. Mario, 2026-12-03. Dunkleosteus passed Mario's look on 2026-12-05;
  next is section T, Titanichthys, as a loop of two rounds.
- [ ] **22. Every sea moves like the Ordovician.** `motion-plan.md`: six steps, one session each, built with
  Fable. Steps 1 and 2 are sections S and K of `qa/devonian.md` (the three sharks, the small swimmers); steps 3
  to 6 are the stages of `cambrian-life.md` (a current, the two hunters, swarm and shoal and jellyfish, the
  walkers). Mario, 2026-12-18. Step 7, the last: stage E of `cambrian-life.md`, one small Cambrian sea
  with life spread evenly, in place of the gardens. In progress: step 6 (stage D, the walkers) was handed over on
  2026-12-26 (`cambrian-life.md`, D-2). Step 7 (stage E) was handed over on 2026-12-27 (`cambrian-life.md`, E-2: what was built, the checks, and what
  is open, first of all the GPU time with the card free). Mario has not looked at it yet.
- [ ] **23. The head above the water.** The diver lifts the head out of the water near a shore: an engine change
  for the whole game, with a design note first (`silurian-plan.md`, step 8). **At the very end, when all eras are
  built** (Mario, 2026-12-30). It brings the shore of the Silurian with the first land plants, and whatever the
  other eras want to show above the surface.
