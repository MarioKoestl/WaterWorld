# WaterWorld

Historic Ocean: a procedural underwater world for the browser, drawn with WebGPU, as a journey through the eras of
the Earth. No game engine, no asset files: terrain, plants, animals, textures and sound are all computed by code.
Started as a copy of [Noniv/abyssal-garden](https://github.com/Noniv/abyssal-garden) (MIT). Owner: Mario.

Read this file completely before changing anything.

## Scope

Decided by Mario on 2026-11-16, so that work is not spent on what nobody uses:

- **A computer only.** Chrome or Edge, keyboard and mouse. No phone, no touch screen.
- **One detail level**, the one that was called High. There is no Medium and no Low.

Build and check nothing for phones, touch or lower detail levels, also where an older brief asks for it.

## Where things are

The game is one page per era. A page is the shared engine plus the folder of one era.

| File | What's inside |
|---|---|
| `source/eras.mjs` | The eras: id, name, dates. The only list of them, read by the build |
| `source/build.mjs` | Writes one page for every folder under `source/eras/`, with the timeline of the title menu |
| `source/template.html` | The page around the scene: title menu, zoo hint and card |
| `source/engine/quality.js` | The fixed settings of the one detail level (shadow map, anti-aliasing, water texture, light shafts), and what the page remembers between visits |
| `source/engine/math.js` | Random numbers, noise, surface nets, the `Mesh` builder |
| `source/engine/tools.js` | `kind()`, the tools an era scatters its world with, packing for the graphics card, rock meshes |
| `source/engine/shaders.js` | The engine's part of all WGSL shaders, with the era's pieces spliced in |
| `source/engine/zoo.js` | Zoo: finding what the player looks at, the hint and the card |
| `source/engine/main.js` | WebGPU setup, loading stages, the frame (`render()`), controls, collision |
| `source/engine/audio.js` | Synthesized soundscape, in the mood the era asks for |
| `source/engine/dev.js` | Fly-through and benchmark, only in the dev pages |
| `source/eras/<id>/` | One era: everything that makes its world. See "Recipe: adding an era" |
| `tools/` | Checks for the pages: acceptance run, timeline, menu pictures, renders, benchmark. See `tools/README.md` |
| `docs/briefs/` | Task briefs: one feature each, with decisions, acceptance criteria and how to verify. `TODO.md` there is the order of work: read it before you start a task |

Two eras have a folder: `today`, and `cambrian` (`docs/briefs/era-cambrian.md`): its place, its light, what stands
still in it, what swims and what walks, all at true size and spread through one small sea
(`docs/briefs/cambrian-life.md`, stage E). Its look is being reworked
(`docs/briefs/cambrian-look.md`: light and water are made, the animals are next, the trilobite first). `ordovician`, `devonian` and
`silurian` have folders too. The Silurian is built step by step (`docs/briefs/silurian-plan.md`): its place is in
(floor, water, light, current, test poses), and since step 2 the reef that stands in it (stromatoporoids, two corals, sea
lilies: none of them is through the visual critic yet). Since step 2c the reef is one body in the ground itself
(`reef_body.js`), with the heads set into it. Since step 3 two kinds swim in it (`phlebolepis` in shoals, `orthocone`),
on paths of one table (`SEA_WAYS` in its `swimmers.js`): their motion passes its checks, their look has failed the
visual critic twice. Since step 4 a third kind hunts there (`erettopterus`, five of them, low through every channel
and along the reef front): its motion passes too, its look has failed the critic twice as well. Since step 4b its surface is
reworked (armour uneven at three sizes, compound eyes flush in the shield, limbs of pieces with joints) and the
ripple marks of the mud are broken up: the one critic round of that step failed too. Since step 5 a fourth kind
lives on the mud (`eurypterus` in `walkers_eurypterus.js`, 400 of them, 1,500 since step 6: each walks a small round, stops to feed, and
one in seven now and then swims a few metres and lands; their shed skins lie among them), and both sea scorpions
have one compound eye (`seaEye...` in `swimmers.js`): its motion passes, its look has failed the critic twice. Since
step 6 the sea scorpions of the mud stand in loose gatherings of 10 to 40 with single ones between, the first two
test poses look at one each (on patches kept bare of stones: `BARE` and `GATH` in `world.js`), and a fifth kind
lives among them (`tremataspis` in `swimmers_tremataspis.js`, about 800 armoured fish: each swims a small closed
loop just over the mud and rests on it, one in five digs itself in and shakes itself free): its motion passes, its
look has failed the critic twice. Since step 7 that fish is reworked (its trunk grows out of the shield as rows of
single scutes, one that is dug in lies in a heap of mud: `TREMA_MOUND`, `TREMA_HEAP`) and has failed the critic
twice again, loose discs of dead sea lilies lie on the fore reef, shoals and orthocones swim close past the test
poses, the zoo texts are checked against their sources, and the page loads in 8 s in place of 29. Since step 7b more
swims in it: 20 shoals, from whose straight ways small groups break off (`phPart`), 200 orthocones, 7 hunters, and
a third of the 1,500 sea scorpions of the mud are in the water at any moment, in groups that fly together from one
gathering place to another (`EUG` in `walkers_eurypterus.js`). Their shed skins have a mesh and a shader of their own
(`walkers_eurypterus_husk.js`), and nothing on the mud lies in or on another: every animal and every skin has a room
(`rooms()`, `euRoom()`), measured in 16 directions. No critic has seen that step. The head above the water and the
green shore (step 8) come at the very end, when all eras are built (Mario, 2026-12-30).

`carboniferous` is built step by step as well (`docs/briefs/carboniferous-plan.md`). Step 1 is in: the place with
nothing alive in it, a muddy bay of 50 m by 60 m under a swamp forest (floor with two tidal channels and a river mouth,
brown water, golden-green shafts, the dark trees in the window, a tide that turns, gas from the mud, test poses and
flight). Its floor is a formula alone (`cbFloor` in `floor.js`), and the ground that is drawn is made from it
(`ground.js`), so it is right to 5 mm on steep banks too. Step 2 is in as well: the drowned forest. A fallen scale tree
of 30 m, 62 stumps on their roots and 16 fallen branches (`scaletree.js` builds all wood from a table of bent pieces that
melt into each other, `stumps.js` has the four forms, broken and as tall trunks, `wood.js` the one shader for it), and the leaves (`leaves.js`: on the
mud, on the wood, sinking, hanging from the rafts; `cbPaint` in `water.js` paints the rest). All three kinds have failed
the visual critic twice; the corrections after that were seen by no critic. Step 3 is in: the mud and the swarms. 4,272 sea
anemones in 14 beds (`standing_essexella.js`: the shader makes the body, open or shut; `esTick` lets those near the diver
pull in and open again) and 25 swarms of `belotelson`, 3,142 animals (`swimmers_belotelson.js`, on the paths of
`SEA_WAYS` in `swimmers.js`: `beMove` says where each one is). Both have failed the critic twice as well, with
corrections after that which no critic has seen. Step 4 is in: the fish. 400 young coelacanths (`rhabdoderma` in
`swimmers_rhabdoderma.js`: they hover in 34 groups among the roots and stroke one fin after the other) and 250 young sharks
(`bandringa` in `swimmers_bandringa.js`: 22 groups low over the mud, they sweep their long snout over it as they search), both
built from the pieces of `fishKit` in `swimmers.js` and true to the measures in `docs/research/carboniferous/`. Their motion
passes its checks, their look has failed the critic twice, with corrections after that which no critic has seen.
Step 5 is in: the two with jointed armour, made of the pieces in `armour.js`. 60 sea scorpions (`adelophthalmus` in
`swimmers_adelophthalmus.js`: they row, then glide) and 600 horseshoe crabs (`euproops` in `walkers_euproops.js`: they walk, feed, and
130 of them now and then swim a short way on their back, land on it and roll over), most of the first and all of the second at the
shore side and the river mouth, because their fossils come from there; 240 shed shields have a mesh and a see-through shader of their own
(`walkers_euproops_shed.js`). Where a crab walks or a shield lies the litter is pressed flat (`cbPress` in `world.js`). Their motion
passes its checks, their look has failed the critic twice, with corrections after that which no critic has seen.
Step 6 is in: 120 Tully monsters (`tullimonstrum` in `swimmers_tullimonstrum.js`), large ones alone and small ones in loose groups on
eleven ways of their own and three of `belotelson`. `tuMove` says what each one does; its trunk is bent in the shader so that the claw reaches a
place on the mud that is worked out first (`tuArm`, `tuLine`). None swims at the river mouth, because no find comes from that side. Its motion
passes its checks, its look has failed the critic twice, with corrections after that which no critic has seen.
`tools/wood.mjs` measures every single animal against the wood, the anemones, the mud and each other: an animal of a
later step is one more line in its list (the Permian has a list of its own there, `REEF`). Step 7 is in: the full bay. `belotelson` is now 4,003 animals in 33 swarms and
`bandringa` 338 in 28 groups; 29 of the 62 stumps are trunks that go up through the surface (`CB_POLES` in `stumps.js`),
which mirrors them (`cbMirror` in `water.js`); every test pose has 39 to 196 swimming animals in view on the mean of ten
minutes. The bay as a whole has failed the critic twice; still open is first of all near wood without bark (the roots in
the fourth test pose). The sixth test pose looks up at the window, where only the coelacanths swim. The page costs 8.0
ms where `today` costs 8.7 (2560x1440, on a free card, 2026-12-31). Since step 8 the paths
of all animals are in a buffer (`ERA.table`): the menu is there about 1.5 s sooner on a cold load.

`permian` is built step by step too (`docs/briefs/permian-plan.md`). Step 1 is in: the place with nothing alive in it, a sea of 60 m by
70 m at the rim of a deep basin (reef flat with mounds and sand, winding rim, a wall of 10 m, a slope down to 41 m; indigo water,
strong sun, the dusty sky of a desert in the window, a weak current along the rim, test poses and flight). Its floor is a formula
alone (`pmFloor` in `floor.js`), and the drawn ground is made from it (`ground.js`), in rows that follow the rim (`pmRimX`). Step 2 is in: the
reef as ground. `pmTier` pushes the wall out into overhangs, `pmGround` moves the points of the mesh into the rock (heads, creases, 46 holes) and cuts its
edges finer where it bends (`PG_MORE`: how near that is to its limit), `reef_bits.js` has the lobes of crust and the stones that lie on it. The sand
is a heap of fusulinids (`fusulinid.js`): one tile, made at load, drawn as bodies round the eye and as a picture further off. Both have failed the visual critic
twice, with corrections after that which no critic has seen. Step 3 is in: the builders. 30,000 sponges of five forms
(`sponge.js`: beads, tubes, plates, fingers, balls) and 10,500 cone shells in 290 clusters (`coneshell.js`), all set on the very triangle of the drawn ground they stand
on, their foot moved onto its slope by the shader, and every side of a broad foot tested to be in the stone (`sunk` in `world.js`). Both have failed the critic
twice as well, with corrections after that which no critic has seen. Step 4 is in: what stands on the
reef. 123,000 moss animals of seven forms cover the stone between the sponges (`bryozoan.js`: the mesh gives a wall of lace its form, the shader cuts the holes),
980 sea lilies of two kinds sway on gravel made of their own stems (`crinoid.js`, `pmGrav` in `floor.js`), and 2,350 spiny lamp shells lie sunk in mud and sand
with 1,000 single halves (`productid.js`). Where each may stand follows its finds: no sea lily on mud or on a mound, hardly a living shell on clean sand. All three
have failed the critic twice, with corrections after that which no critic has seen. Step 5 is in: the shells that swim.
1,540 ammonoids of three forms in 40 loose groups (`swimmers_ammonoid.js`: `amMove` says where each one is, all of it on its own time, which its jets push on), 120 spiny
nautiluses alone close over the floor (`swimmers_cooperoceras.js`), and 926 empty shells with a mesh and a shader of their own, the only ones that show the zigzag lines
(`swimmers_ammonoid_empty.js`). The paths (`SEA_WAYS` in `swimmers.js`) lie at their real height and not over the floor, because the wall hangs over. Their motion passes its checks
and none touches the reef or another (`tools/wood.mjs permian`); their look has failed the critic twice, with corrections after that which no critic has seen.
Step 5b is in: a repair of the two that swim. The head of the nautilus is built from measures of the living one (hood, eye, sheaths and funnel as one wedge), its shell has no bands any more, and
the arms of the ammonoids are soft (`shLimb` bends each along its whole length; `ARMS` in `tools/wood.mjs` is its twin: change one, change the other). Both failed the critic's one round, with corrections after that which no critic has seen.
Before step 5 the moss animals and sponges were made cheaper, unseen: 8.2 ms against 9.4 of `today` with everything in it
(smallest times while a game held half of the card; another run 8.15 against 8.93). Its menu is there after about 12 s cold.

The files of `today`, in `source/eras/today/`:

| File | What's inside |
|---|---|
| `about.txt` | The sentences about the era in the title menu (70 words at most) |
| `era.js` | `ERA`: the six test poses, camera path, sun, exposure, swim limits, loading texts, sound, `tick()` |
| `air.js` | `AIR`, `LIGHT`: colours of water and light, the flecks of sunlight, what is above the world (WGSL) |
| `floor.js` | `FLOOR`: the rock masses and the density function of the sea floor |
| `look.js` | `LOOK`: what solid things and leaves look like (WGSL) |
| `sealife.js` | Mantas, plesiosaur, fish: meshes, shaders, where they are for the zoo |
| `setpieces.js` | Meshes of corals, the whale fluke and the ship |
| `world.js` | The kinds (what is drawn) and `makeWorld` (where it stands) |
| `zoo.js` | `ZOO`: the zoo texts with their sources |

## Build and run

Run from `source/` in PowerShell. Node.js 18 or newer.

```powershell
npm install               # once
npm run build:readable    # unminified pages, use this while developing
npm run build             # minified pages, for publishing
npm run build:dev         # dev pages with F (fly-through) and B (benchmark)
```

Each command writes one page per era into the repository root: `index.html` for `today` and `<id>.html` for every
other era, as dev pages `dev.html` and `<id>-dev.html`. Then open `index.html` in Chrome or Edge. Keys: `H` shows
frame and GPU times, `C` changes the size of the player, `Esc` opens the menu, where the timeline leads to the other
eras. Only the dev pages have `1` to `6`: they jump to the six test poses (see "Poses" under Verification).

## Facts that save time

- **The engine names no species, no place, no colour of water and no test pose.** All of that is the era's. If an
  era needs something the engine cannot do, extend the engine in general terms. Check by search: nothing from an
  era's folder (`manta`, `kelp`, `POSES`, ...) appears under `source/engine/`.
- **One scope.** `build.mjs` joins the files of a page into a single async function, in this order: the engine's
  library (`quality.js`, `math.js`, `tools.js`), then every `.js` file of the era's folder in the order of their
  names, then the rest of the engine (`shaders.js`, `zoo.js`, `main.js`, `audio.js`, `dev.js`). There are no modules
  and no imports. Every top-level name is shared: an era's names must not collide with the engine's (two eras are
  never on the same page, so they may use the same names). What a file uses at its top level has to be defined in a
  file before it. Inside functions everything can be used.
- **WGSL is minified by a regex** (in `build.mjs`), not by a parser. Inside `/*wgsl*/` strings: `//` always starts a
  comment up to the end of the line, and spaces around operators are removed. Never write `a - -b` or `a + +b`
  (they turn into `--` and `++`). Every `/*wgsl*/` string is minified on its own, so a piece that an era hands to
  the engine has to begin and end at a whole statement. No backtick inside a `${...}` of such a string: the search
  ends at it, and the rest of the string stays as it is, comments and all (28 kB more in the Silurian once). Always
  test the minified build too.
- **What an era draws is its list of kinds** (`kind()` in `tools.js`), drawn in the order they are declared. The
  engine builds the meshes, buffers and pipelines from that list and walks it in `render()`. Nothing is drawn by name.
  A solid kind that stands in the tens of thousands can ask for finer cells to be culled by (`cells: 8`: 3 m in
  place of 24 m, so only what is near is handed to the card). An animal of which there are hundreds can say how far
  a part of it is from its place at the most (`wide`): then those outside the picture are not handed to the card,
  which without it works out every one of them, also behind the camera (2 of 14 ms in the Silurian). A kind can
  carry the `id` of its exhibit, which only the tools read (`tools/map.mjs`).
- **Shadows and drawing order can be the era's.** `ERA.shadow` says how many metres to each side the shadow map covers
  (225 without it): a small sea gets finer shadows. A kind that stands still and has shaders of its own is in that map
  with `shadow: 1`. `ERA.groundLast` draws the ground after the kinds, for an era where large things near the eye hide
  much of it. A dear fragment shader is worked out for the hidden back of a thing too: ask `front_facing` early and
  return something plain (with patterns left out where they do not show, that saved a third of the frame in the
  Carboniferous). `ERA.groundDepth` draws the ground twice, its depth first, so that its shader is worked out only for what
  one sees: for an era whose ground hides much of itself (a wall from close by: 4 of 16 ms in the Permian). The depth comes before
  the kinds and the colour after them, so the ground under a dense growth costs nothing either.
- **A dense ground and a dense growth can be drawn in parts.** `T.cells` cuts the ground into finer cells, `T.far` with `T.lodFrom` hands over a simpler list of
  triangles for what is further off. A kind with shaders of its own that stands still may say `cells` too, and `from`: it is then drawn only from that
  distance on, so a far mesh can be a kind of its own with the same list (give both the same `cells`). The Permian's `world.js` has all of it. What stands by the
  hundred thousand wants its farthest mesh at 24 to 48 triangles, from where it is some twenty pixels wide: that took a million triangles out of a frame there, unseen.
  Where a whole thing is some fifty pixels wide, its light can be worked out at the points of its mesh and not at each pixel (`bryozoan.js`): that halved what the moss animals cost. A kind whose
  vertex shader does such work names a plain one for the shadow map (`vsh`).
- **A ground finer than the density also has to stop the player.** `W.keepOut(wp, n)` lifts the field the player is kept out by,
  until none of the n drawn points stands out of it. The Permian calls it after it has put its mesh in place.
- **The world is deterministic.** Each generator system starts with `rseed(n)`. An extra `rnd()` call inside a
  system changes everything after it in that system. Give a new system its own `rseed`.
- **No allocation per frame.** `frame()`, `render()`, `zoo()` and the era's `ERA.tick()` reuse preallocated arrays.
  Keep it that way. Do not hand a float to a function there: that can allocate.
- **Animation has no state.** Animals, plants and bubbles are placed by their vertex shader from the scene time
  (`g.cam.w`). JavaScript only writes the time into the uniform buffer.
- **Rock is a density field** (the era's `FLOOR.wgsl`), evaluated once by a compute shader. Animals do not collide
  with it, so a path has to be placed where there is water.
- **The drawn ground can be finer than the density field.** The grid of the density is 0.75 m: nothing under a
  metre and a half can be put into `dens`. The engine sends the terrain to the graphics card after `makeWorld`,
  so an era may put a finer mesh in its place there (`T.vb`, `T.ib`, `T.nv`, `T.wp`, `T.wn`, `T.start`,
  `T.lo`, `T.hi`, made as `buildTerrain` makes them). The Silurian's reef does (`reef_body.js`): it cuts the
  triangles of the reef into 64 and moves them into the rock, never out of it, because the player is kept away
  from the surface of the density field and not from the triangles. The fourth number of a vertex of the ground
  (1 in the engine's mesh) reaches the era's ground material as `i.ao`. `W.hitDrawn` keeps the
  drawn triangles by squares of 0.75 m and asks only the few a ray can meet, so it is quick on a fine ground too. It
  makes that list for its first ray, and again for the first one after `T.ib` was replaced: put the finer mesh in
  place first.
  Where the ground is a formula and nothing else, the whole mesh can be made from it: `cbGround` in the
  Carboniferous's `ground.js` puts a point every 0.18 m, so a bank of 2.4 m is drawn to 5 mm, which the grid of
  0.75 m cannot do. The density keeps the same formula, for the player.
- **What makes a page slow to load** is what `makeWorld` asks some hundred thousand times (the Silurian took 29 s,
  then 8 s with the same world, and 10 s since step 7b). Ask a grid or a list by squares, not all things and not the floor's formula each time, and ask the cheap question first:
  `discs()` and `squares()` in the Silurian's `walkers_eurypterus.js` are there to copy. `main.js` asks for all render
  pipelines at once (`PIPES`, `PIPEK`) and waits for them after the world is built: a new pipeline belongs there. Kinds with the same
  two shaders share one (`once`).
- **Four traps of the Permian's reef** (its `look.js`, `bryozoan.js`, `productid.js`). A relief laid on from three sides is stretched on a face that looks between two of
  them, and a low sun makes long dark streaks of it: `pmRel` takes seven sides. Holes finer than a pixel are cut with `sample_mask` (how many samples of a pixel
  are stone), so nothing flickers; where they cannot be told apart any more they are dark pits, or the wall looks like a veil. The drawn ground has no hollow
  under a shell that lies in it and would fill its dish: the shader of the shell works out where the line of sight enters the ground and writes the depth
  of the inside in front of it (`frag_depth`). And the fourth number of a point of a `Mesh` holds -1 to 1 only.
- **The height of the ground at load time:** `W.gy(x, z)` is that of the nearest column of the density grid (0.75 m),
  so on a slope it is a few centimetres off. For anything small that stands on the ground or keeps just above it
  use `W.gyExact(x, z)`, which finds the surface in the density field between the grid points: on smooth mud that
  is the drawn ground to a millimetre or two, on rough ground near rock up to a few centimetres off. There, ask the
  drawn triangles: `W.hitDrawn(x, y, z, dx, dy, dz, len)` says how far a ray goes before it meets them, and `W.hitDrawn.tri` which
  triangle that was; with hundreds of thousands of rays on a fine ground set `T.rays` (7 in the Permian), which makes its squares smaller (the
  Cambrian's sponges sit on the rock that way, its walkers measure the ground on them too). `gy` stays as it is: the
  world of `today` is built with it.
- **One unit is one metre, in every era** (`docs/briefs/scale.md`). Everything alive has its real size: as large as
  its fossils say, or as the living animal. The player is a diver, a camera at the eye of a person about 1.8 m tall
  with no body drawn. The Cambrian was first built with a player 20 times smaller: its `TS` (`era.js`) makes what
  lives there true size. Animals of 1 to 38 cm cannot fill a basin, so its sea is small, 40 m by 52 m at the foot
  of the wall (`SEA` in its `era.js`, which is also the edge the player is held by), with life spread through all
  of it and thinning out over the 15 m beyond (the top of its `world.js` says where each kind grows).
- **Three player sizes.** `C` goes diver, fish (18 cm), shrimp (1.8 cm), for small things up close. The size is one
  factor, `F[PS]` in `main.js` (1, 0.1, 0.01), on how far the camera keeps from rock (`CR`) and on the near plane
  (`NEAR`, which a shader reads as `g.fwd.w`). The speed has a factor of its own, `F[PV]` (1, 0.35, 0.12): the small
  sizes swim much faster than their size says (Mario, 2026-11-17), so the fish is not minutes away from the next
  garden. Nothing else changes: world, haze, light, swim limits
  and the reach of the zoo stay in metres. Shrinking moves the player towards what it looks at, so that it grows on
  the screen as much as the player shrinks (growing moves back). The browser remembers the size (`localStorage.abyssalSize`). An animal
  that gives way to the viewer keeps away by its own size plus twice the near plane, so a shrimp can come close.
- Source files use CRLF line endings. Keep them.

## Recipe: adding an era

1. **Folder.** `source/eras/<id>/`, with an id from `source/eras.mjs`. The build finds it, writes `<id>.html` and
   turns the era's stop in the timeline of every page into a link. The quickest start is a copy of `today`.
2. **What the folder has to define.** File names are free, the names in the code are not:

   | Name | What |
   |---|---|
   | `about.txt` | The sentences for the title menu, 70 words at most |
   | `ERA` | `views` (the six test poses: position and look-at, the height counted from the sea floor; the player starts at the first, see "Poses" under Verification), `fly` (the 60 s camera path), `sun`, `expo`, `rays`, `top`, `bottom` and `edge` (how high, how deep and how far from the middle the player swims; `edge` is one number, or four for a box with round corners anywhere in the world: x and z of its middle, half its width, half its length), `load` (five loading texts), `sound` (the mood; optional in it: `bubbleHz`, the lowest and highest note of the bubbles, `drips`, how loud drops falling on the water are, times `ERA.drips()` if the era has that function, and `dull`, everything above this many Hz is taken away), `tick()` (its numbers in the uniform buffer, every frame). Optional: `table`, a `Float32Array` with four numbers to a point that many shaders of the era read (the paths of its animals); a shader that reads it declares it at binding 9 (`SEA_P` in the Carboniferous). Optional: `skin`, `{ size, data() }`, one picture of four bytes to a point that `makeWorld` has made, for a pattern too fine for a formula; the engine makes its smaller sizes, and `LOOK` reads it at binding 10 (the heap of shells in the Permian). Optional: `groundDepth` (see "Shadows and drawing order") |
   | `AIR`, `LIGHT` | WGSL: the constants for the colours of water and light, the drift and the size of the particles (`DRIFT`, `SNOWZ`: no flake larger than the smallest animal) and how far the haze looks ahead for its skylight (`SKYD`, `SKYO`), and four functions: the flecks of sunlight (`caus`, `caus2`), what the plane over the world shows (`above`), what lies over things before the haze (`veil`). A fifth is optional: `snowLit`, how much of the sun a drifting particle gets at a place (for particles that light up in the shafts; without it they get all of it). Optional too: `snowThin` in `LIGHT` (how much of a particle there is at a place, for water that is thick with them in one part and clear in another; it takes the place of the engine's fading under the surface, so it has to say that as well) and `rayPat` in `AIR` (how much of the sun comes through the surface at a place, for the shafts of light; plain arithmetic, because `AIR` is part of shaders that have no textures. It is told how far from the eye the place is, and with it the march of the shafts takes short steps near the eye and longer ones further off: let the pattern grow broad with the distance, or beams a metre wide fall through the long steps and show as a comb of stripes). For particles there are two more optional pieces: `snowGo(t)` in `AIR`, how far the water has carried them by a time, in place of the even drift (a tide), and `snowLong(a, t)` in `LIGHT`, which way a particle is long and how long, in metres (fibres of plants). Optional as well: the constant `RAYPH` in `AIR`, two numbers for the shafts of light (how bright one is from the side, and what is added looking towards the sun; without it the engine's .2 and 2) |
   | `FLOOR` | `prims` and `counts` (the rock masses), `wgsl` (the density function `dens`) |
   | `LOOK` | WGSL: `mats` (materials of solid things), `pal` and `types` (leaves), and optionally `move` (`standSway()`: how the water moves what stands and sways; or `standSway3()`, which also gets where the vertex is over its foot and may move it in all three directions, so that a stalk can bend as an arc and keep its length) and `leaf` (`leafSway()`: how the water moves a leaf, in place of the engine's own swaying) and `vert` (statements at the end of the vertex shader of solid things) |
   | kinds | One `kind({...})` for everything that is drawn besides ground, leaves and sprites |
   | `makeWorld(W)` | Scatters the world with the engine's tools `W`, gives the animals their instances, registers the zoo places |
   | `ZOO` | The zoo texts, with their sources as comments. Each entry has a `size`: the largest measure of the exhibit in metres, the same number as its first fact row. The card shows it as a bar next to a bar for the diver (`You · 1.8 m`), or for the diver's hand (`Your hand · 19 cm`) when it is below 0.3. An entry without `size` (a wall) shows no picture |

   The comments at the top of the files in `source/eras/today/` and in `source/engine/tools.js` say what each part
   has to contain.
3. **Its own verification.** Every era has its own six test poses and its own flight path, and both gates under
   Verification run per era.
4. **Nothing of another era in it**, and no change to the world of an era that exists: the renders of its six test
   poses must still match those from before.

## Recipe: adding an animal

The plesiosaur of `today` is the worked example. Search for `lesio` in `source/eras/today/` to see all five parts.

1. **Mesh**: a function in the era's folder (`meshPlesio` in `sealife.js`) built with the `Mesh` class. Model it
   around the origin, nose at +z, y up. The `aux` value per vertex (fourth normal component, -1 to 1) is free for the
   shader, here it marks the flippers.
2. **Shaders**: a `/*wgsl*/` string with a vertex and a fragment entry point (`S_PLESIO` with `vsPlesio` and
   `fsPlesio`). The vertex shader computes the path position from the time and moves the body parts.
3. **Kind**: one line in the era's `world.js` (`PLESIO = kind({ mesh, wgsl, vs, fs })`). The order of the kinds is
   the drawing order.
4. **Instances**: a list in `makeWorld` (`plesios`), eight floats each, handed to the kind at the end
   (`PLESIO.data`).
5. **Zoo** (only if the player should be able to read about it): one entry in the era's `ZOO`, with its `size`, a function that
   repeats the path of the vertex shader in JavaScript (`zooPlesio`), and one `zooMove(...)` call at the end of
   `makeWorld` (with hundreds of animals that each stay near one place, its last argument, `stray`, lets the zoo
   ask only those near the camera: the Cambrian's walkers. Where they go far it can be a function that says roughly
   where one is, `euPlace` in the Silurian). Something that does not move needs only the `ZOO` entry and a
   `place(...)` call in `makeWorld`.
   Something as large as a wall is a `backdrop(...)`: it is named only where nothing else is looked at.

Something that stands and only sways (the tulip animal of `cambrian`) needs no shaders of its own: it is a solid
kind with a material in the era's `LOOK.mats`, and a last instance number below zero makes it sway.

To add another plesiosaur, add one more array to the `plesios` list. Nothing else changes.

**Every animal is a body, not a cut-out.** The first trilobites of the Cambrian looked flat, like 2D (Mario,
2026-11-16). The rebuilt one he accepted on 2026-11-17 as the pattern for every animal of every era: "exactly like
this". `meshTrilo` and `S_TRILO` in `source/eras/cambrian/walkers.js` are the worked example,
`docs/briefs/cambrian-look.md` (K1 to K9) has the reasons. An animal is finished only when it meets all of this:

- **Its shape comes from a body in the round.** Fossils are often pressed flat. Take heights and cross-sections from
  a reconstruction or from a relative kept in the round, name the sources in a comment next to the figures, and say
  there what is an estimate. Sizes and card texts stay what the sources say; colour and movement are free.
- **No sheets.** Every shield, flap, fin and plate has an upper side, an under side and an edge with a thickness.
  Every body has a cross-section: round, oval or arched, never a line. What overlaps in the animal is built as
  pieces that overlap. (`slab()` and `sheet()` in the Cambrian's `swimmers.js`. A shell is drawn from both sides,
  and its inside gets a colour of its own.)
- **An underside.** What is under it (legs, gills, a mouth), not a flat lid. A walker stands on its legs, with a gap
  between body and ground. Feelers, legs and fins come out where they grow, never through a shell.
- **A skin.** A relief (worked out as a height in the fragment shader and handed to `skinRelief()`), a pattern,
  shade in the furrows and under the edges, and the sheen of something wet (`skinWet()`). No part in one flat
  colour, and every kind in a colour family of its own.
- **Not all the same.** Tone, pattern and size differ from one animal to the next, from the seed of its instance.
- **It moves as a body.** It bends, its parts move against each other, and a foot on the ground stays where it is.
- **A place in the world.** What walks or lies has a shadow that falls away from the sun and touches the ground.
  From a diver's height at 2 m it still reads as an animal: its back is set off from the ground.
- **The check.** `node tools/turntable.mjs <era> <zoo id> <name>` before the work and after it. The visual critic
  gets the turntable (and closer views, as a fish) with one question: is this a solid animal or a flat cut-out, and
  from which views? Go on until it reports nothing above "minor".
  Since 2026-11-24 that one question is replaced by the twelve of `docs/briefs/quality-gate.md` (the subagent
  `visual-critic`). Read that file, with its recipe for building a body, before building any kind.
- **Triangles are not the limit.** An animal that is looked at from 5 cm may have ten thousand (the trilobite has).
  Measure with the benchmark, and say in the hand-over what it costs.

What else an animal can be (the Cambrian has an example of each: one file per animal, `swimmers_<name>.js` and
`walkers.js`, and what they all share in `swimmers.js`):

- **See-through** (the jellyfish): `glass: 1` in its kind. It is drawn after everything solid and laid over it, far
  ones first. For that the first three floats of its instances have to say about where each one is, and its fragment
  shader returns its colour times its alpha, and the alpha.
- **Close to the ground** (Opabinia, Anomalocaris, the swarms of Marrella): the shader of an animal cannot ask the
  sea floor, so the era gives it its own formula for the height of the ground (`groundWgsl` in the Cambrian's
  `floor.js`, which the density function uses too). The engine's noise functions are there for that in every animal
  shader. For the zoo, `makeWorld` keeps the heights it needs (`zooGround`). That formula knows only the mud: round a
  fallen block the real ground is lumpy and up to 0.3 m higher, as far as 4 m out from its rim, and an animal there
  is drawn that much too low. Keep such paths away from rock; `motion.mjs` measures it for a kind whose `qaMotion`
  names the floor function of its shader (`floorFn`).
  The Silurian has one floor for everything instead: a formula without noise on the mud, written twice (`sgFloor`
  in its `floor.js`, JavaScript and WGSL), which the density function, every shader and `makeWorld` use.
  `node tools/floor.mjs <era>` measures how far the drawn floor is from such a formula (`ERA.qaFloor`). Surface nets
  on the grid of 0.75 m draw a smooth floor about 0.15 m times its bend (the sum of its second derivatives, per
  metre) off: mud that has to be right to 5 mm may bend by 0.03 to 0.04 per metre at most.
- **On a long path** (Anomalocaris, Opabinia, Marrella, Metaspriggina: `docs/briefs/cambrian-life.md`, B-2, C-2 and
  E-2): all paths of the era are one table (`SEA_WAYS` in the Cambrian's `swimmers.js`), made by `seaRoute`
  (waypoints, laid by hand or found by a search on the real sea floor) or `seaRing` (a ring from a seed). What stands
  on the mud keeps out of their way: `seaRoom(x, z)` there says how high something may stand at a place, and
  `makeWorld` asks it for every stone, tulip animal, tuft and walker. One function says what the animal does at a time, in WGSL and again in
  JavaScript (`anMove`, `opMove`, `mrMove`, `msMove`): the shader draws with it, the zoo and `motion.mjs` ask its
  twin.
- **One of a group.** In a swarm (Marrella) the group's middle drifts along the path and each animal swims its own way
  in it. In a shoal (Metaspriggina) each fish swims the path itself, a little sooner or later than the middle, so the
  shoal gets longer where it is fast without anyone saying so. The zoo knows the group; `qaOne` and `qaGroup` of the
  `ZOO` entry tell `turntable.mjs` how to show one animal and how to show the group.
- **On the ground** (Hallucigenia and the trilobite, in the Cambrian's `walkers.js`; `docs/briefs/cambrian-life.md`,
  D-2): each walks a small uneven round (`WKR`: thirty shapes of five to nine corners) where the drawn ground is a
  plane to within a millimetre or two, measured at load time on the terrain triangles, and the instance carries that
  plane: the shader needs no formula for the ground. Its feet step with the way walked, so none slides, and where it
  stops they are all put down. One function says what a walker does at a time (`hlMove`, `trMove`, in WGSL and
  again in JavaScript). `motion.mjs` asks the shader about every foot (`feet` in its `qaMotion`): that is the test
  for "no foot slides".
- **The table of paths belongs in a buffer.** As a constant (`SEA_P` in the Cambrian, the Silurian and the Devonian) it stands in
  every animal's shader, is half of the time that shader takes to compile, and can hold 2,048 points of all paths together
  at the most. The Carboniferous (2,029 points) hands it to the engine as `ERA.table`, and its shaders read it at binding 9:
  4,096 points at the most, 1.5 s off a cold load, nothing in the frame (`docs/briefs/carboniferous-plan.md`, "Step 8. As
  built"). A new era starts with it. The shaders are compiled while the world is built, so a load shorter still has to
  begin with `makeWorld`.
- **Shared code.** The shaders of all animals of an era are one module. What several of them share goes with the
  first kind (`S_SEA`).

**Paths lie in open water.** Animals do not collide with anything. After a change to a path run
`node tools/ways.mjs <era>`: it follows every animal the zoo knows for ten minutes and checks its place against the
rock, the flight path and the test poses.

## Verification

A change to what is drawn or to how fast it is drawn is finished only when both gates pass.

- **Visual critic:** a separate subagent that sees ONLY your renders, never your code or reasoning. Give it 6 fixed
  camera poses, rendered at 2560×1440 in GPU-accelerated Chrome, plus a short recording of the fly-through to catch
  shimmer, aliasing, popping and banding. It returns prioritized, concrete defects. Iterate until it reports nothing
  above "minor".
- **Performance:** GPU timestamp queries plus a frame-time log from the scripted fly-through. Report average, 99th
  percentile and max.

**Done when:** both verification gates pass. Deliver the page of the era, the bundle size, the perf report and the
critic's final review.

What the repository already has for this:

- **Tools.** `tools/README.md` lists the checks in `tools/` and when to run which. Most of them need no graphics
  card (they run the page with a stand-in for WebGPU): run those after every change. `poses.mjs`, `kinds.mjs`,
  `flight.mjs` and `bench.mjs` render the scene and make the renders and the numbers for the two gates,
  `turntable.mjs` one animal from nine sides (for a new or reworked animal: is it a solid body or a flat cut-out?).
  `ways.mjs` needs the card too, for the real sea floor, and so does `map.mjs`: a map from above of everything
  alive in an era, with how many there are of each kind and what lives near each test pose.
- **The load of the graphics card never stops work** (Mario, 2026-12-18). Render, look at the pictures and judge
  them whatever else is using the card; do not wait for a free card and do not put a gate off because of it. The
  tools print one line when the card is in use. Only timings (`bench.mjs`) are not reliable then: report them with
  that note, and take them again when the card is free if a decision hangs on them.
- **The checks never take the mouse or the keyboard of the machine** (Mario, 2026-12-27: the test Chrome held and
  moved his mouse in the middle of a game). The game captures the mouse when the dive begins, so `tools/cdp.mjs`
  stands in for that capture in every page a tool opens, and `accept.mjs` checks it. A script of your own that drives
  Chrome goes through `connect()` of `cdp.mjs`. If a test page gets input that the run did not send, stop the test
  Chrome (`node tools/chrome.mjs stop`) and find the cause: do not filter it away.
- **Shader pieces of an era.** The stand-in for WebGPU does not compile shaders. `node tools/wgsl.mjs <era>` does,
  without drawing anything: run it after every change to a `/*wgsl*/` string.
- **Poses.** The six test poses of an era are `ERA.views` in its folder. They are the fixed poses of the visual
  critic and the reference renders that show whether a world has changed. The player starts at the first one, and the
  world is laid out around them. Only the dev pages reach them with keys: there `1` to `6` jump to them, in the
  published pages these keys do nothing (`docs/briefs/viewpoints.md`). Where a brief says viewpoint, it means a test
  pose: one of these six.
- **Fly-through.** The 60 s path is `ERA.fly`. `npm run build:dev` writes the dev pages (`dev.html` for `today`,
  `<id>-dev.html` for the others): `F` flies the path, `B` flies it as a benchmark and then shows average, 99th
  percentile and max for the frame time and the GPU time. If it shows `timestamp-query unavailable`, say so in the
  report. Do not put other numbers in its place.
- **Resolution.** The benchmark runs at whatever resolution the page is using and names it in its first line. For
  2560×1440 the window has to be that size and `localStorage.abyssal` has to be cleared first, because the page
  remembers a lower resolution from earlier visits.
- **Limits.** The limits for the performance gate are under TARGET in `prompt.txt`: GPU time at most 11 ms on
  average and no frame above 16.7 ms. They are stated for the hardware listed there. If this machine is a different
  one, report the numbers and ask Mario which limits apply. On the test machine with the RTX 2060 no limit applies
  (Mario, 2026-11-16): measure and report the numbers, and say if they got clearly worse.
- **Bundle size.** `npm run build` prints it, per page.
- **Real graphics card only.** Software WebGPU (SwiftShader) is no substitute: one frame of the full scene takes
  minutes there, and a headless Chrome without a graphics card cannot present to the canvas at all.
- **New things.** If the 6 poses and the fly-through do not show what you changed, give the critic extra renders
  that do, and say in the review which ones they are.
- **Recording.** If a video is not practical, a run of consecutive frames saved as images does the same job:
  `flight.mjs` makes them.
- Keep renders, recordings and logs out of Git.

## Working rules

- **Read before you edit.** Open the current version of a file right before changing it. Mario edits between
  sessions.
- **Git is Mario's.** No commit, push, branch, checkout, merge, stash or reset. Read-only Git (`status`, `diff`,
  `log`) is fine. End a task with the list of changed files and one proposed commit message.
- **Ask when unclear.** One precise question beats a wrong assumption.
- **Verify before you hand over.** Run both builds and the two gates under Verification. Then tell Mario exactly
  what to open, which key to press and what he should see. WebGPU validation errors appear in the browser console
  as `GPU: ...`.
