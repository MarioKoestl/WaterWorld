# Tools

Checks for the pages of Historic Ocean, run from the repository root with Node 22 or newer. No dependencies. They
drive a Chrome of their own, without a window, through the DevTools Protocol.

Everything they write goes to `tools/out/`, which Git ignores.

The game has one detail level and is for a computer only (`docs/briefs/scope.md`), so the checks run the one level in
the windows of a computer.

## The test Chrome

```powershell
node tools/chrome.mjs start     # once, it keeps running
node tools/chrome.mjs status    # which graphics adapter, and the load of the card (information only)
node tools/chrome.mjs stop
```

It never takes the mouse of this computer. The game captures the mouse when the dive begins, and a Chrome without a
window would then hold and move the real pointer of whoever works or plays here (it did until 2026-12-27, and
`accept.mjs` failed exhibits at random from their moves). So `cdp.mjs` stands in for the capture in every page a
tool opens: the page is told that it has the mouse, the browser is never asked. `accept.mjs` checks at every run
that the browser does not hold it. A script of your own has to go through `connect()` of `cdp.mjs` for that.

It uses the real graphics card when a page asks for WebGPU. Its page is 2560×1440 at device pixel ratio 1.

**Every tool runs whatever the load of the graphics card** (Mario, 2026-12-18): nothing waits for a free card and
nothing refuses to start. When something else uses the card (`card.mjs`: 20 % load or more), the tools that render
say so in one line, because timings taken then are not reliable. Pictures are not affected.

A second test Chrome can run at the same time on another port: `$env:PORT = 9335` in PowerShell, then
`node tools/chrome.mjs start`, and every tool run in that window uses it. Each port has its own profile and its own
test pages, and two runs that render at the same time disturb each other's timings: render one at a time.

## Without the graphics card

| Tool | What it checks |
|---|---|
| `nogpu.mjs` | Every built page starts and runs up to its title screen. The only check of the minified pages |
| `accept.mjs <era> --mock` | The whole page of an era with real key presses and clicks: loading, menu, keys, mouse, the zoo hint and card of every exhibit, the card's rules and its size picture in a full and in a low window (900x460), `F` and `B`, the console. Also that `1` to `6` do nothing in the published page and jump to the six test poses in the dev page, and that `C` changes the size of the player |
| `timeline.mjs` | The timeline of every built page: all eras, the three states, every link there and back |
| `menu.mjs <era>` | Pictures of the title menu in a full window (with the menu, and while loading) and in a low one, and whether everything fits |
| `steady.mjs <era> <call> --mock` | Whether a piece of the frame loop allocates once it is compiled |
| `wgsl.mjs <era>` | Whether every shader of an era compiles. It asks the browser's WGSL compiler and draws nothing |
| `shaders.cjs` | Whether the shaders of a page are still the same shaders, by their text |
| `generator.cjs` | Whether two source trees build the same world, buffer by buffer |

`--mock` puts a stand-in in the place of WebGPU (`mockgpu.js`): every call does nothing, and the sea floor that the
compute shader would have made is a made-up one. All of the page's JavaScript runs for real, nothing is drawn.
Without `--mock` the same tools run the page with real graphics.

## With the graphics card

| Tool | What it gives |
|---|---|
| `poses.mjs <era> <name>` | The six test poses at 2560×1440 with the scene time frozen (`--time <seconds>`, 20 if not given), and checksums of the world. `--at x,y,z,tx,ty,tz` takes one pose of one's own in place of the six (where the camera is and what it looks at, in metres of the world: the height itself, not counted from the floor) and `--out <file>` says where its picture goes under `tools/out/`: two runs with two times show one place at two moments, a lull and a gust of a current for example. `--pose <n>` takes one of the six test poses in place of all of them. `--times a,b,c` takes several scene times from one load, and every `#` in `--out` is then the number of the picture (`--times 191,191.5,192 --out "qa/cambrian/flow/field-#.png"`): a gust that crosses a field, picture by picture |
| `compare.mjs <nameA> <nameB>` | Two such runs side by side: pixels and checksums |
| `kinds.mjs <era> <name>` | A close render of every exhibit with its hint, and with its card open |
| `turntable.mjs <era> <zoo id> <name>` | A turntable of one exhibit, for kinds too small for `kinds.mjs`: one individual from where it spans a third of the picture's height, seen from the front, the rear, the side, the top, from below and from three angles, and as a diver sees it from 2 m. All nine on one page, `tools/out/turntable/<name>/<id>.html`. `--walk` adds consecutive pictures that show how it moves, `--list` only lists the individuals to choose from (`--pick`, `--at`), `--flip` takes the other end of its line as its front. `--qa` makes the gate pictures of one animal (body, head, diver, skin, eye) in `tools/out/qa/<era>/<id>/`; where the `ZOO` entry has `qaStrike` (a function of the era that says when the animal strikes next: the Dunkleosteus), also `front-shut.png`, `head-top.png` (the head from above), `head-below.png` (the head from the side and a little below), `quarter.png` (from the front quarter), `front-open.png, `snap-20m.png` (the open mouth from 20 m, on the far mesh)` (the mouth wide open) and `strike-0..7.png`, one strike from the side from its start to its end (the era gives the timing with `qaStrikeOpen` and `qaStrikeSpan`; without them 0.13 s and 0.04 s apart); `head.png` is then taken exactly from the side, the view in which a skull is drawn. Where the entry has `qaCruise` (when the animal does nothing but cruise), also `swim-0..7.png`: the whole animal from above, 0.25 s apart, the camera going with it. With `qaStrike` there is also `quarter-open.png` (the open mouth from the front quarter, so that its inside is seen), and `qaStrikeName` gives the eight pictures another name than `strike` (`run-0..7.png` of the Titanichthys). Where the entry has `qaFins` (two rows, each a place on the animal in body lengths, the width of the view and where the camera stands), also `fin.png`: two fins close up side by side, the first lit from behind if its row says so, the other in the shade. Where the zoo knows a kind only by its groups (a school), `qaOne` of the entry picks the one animal that all these pictures show (group after group is tried until one has an animal in full view from the side and from a diver's place), and `qaGroup` adds eight pictures of the whole group from the moment the era names (`school-0..7.png`, `swarm-0..7.png`): from above, or with `dist` and `el` from that many metres and degrees above its side, and with `near` again from nearer (`<name>-near-0..7.png`). `qaStrikeView` (`[width in body lengths, how far ahead of the middle]`) makes the eight strike pictures show that much of the animal instead of its head (`dash-0..7.png` of the Anomalocaris) |
| `standqa.mjs <era> <zoo id> --mat <n>` | The gate pictures of ONE individual of a kind that stands still: body, head, diver, skin, foot, and the field it stands in. `turntable.mjs --qa` cannot do this for something that stands, because the zoo gives such an exhibit one place over a whole patch of floor, not one line per individual. `--mat` is the material number in the era's `LOOK.mats`, which says which instances are this exhibit. `--skin <m>` says from how far the skin picture is taken, counted from the middle of the thing (for a dome a little more than half its width, or the camera is inside it) |
| `flight.mjs <era> <name>` | Frames of the fly-through in place of a video: twelve over the minute, and three runs of consecutive frames |
| `bench.mjs <era>` | The 60 s fly-through as a benchmark at full resolution: frame times and GPU times |
| `map.mjs <era>` | Where the life of an era is: a map from above (`qa/<era>/map.png`, or `--out`) of the sea floor, every instance of every kind that has an `id`, the threads of algae, the ways of the animals the zoo follows over ten minutes, the edge of the sea, the flight path and the test poses. It prints the size of the sea, how many there are of each exhibit (in the sea and beyond its edge), the triangles of each kind, and what lives within 5 m (`--near`) of each test pose. It needs the card only for the real sea floor: it draws no scene |
| `ways.mjs <era>` | Every animal followed along its path for ten minutes: does it keep to open water, how low does it get, how near does it come to the flight path and the test poses. Away from the ground it measures against the camera's collision field (coarse, centimetres); within 10 cm of the ground against the terrain as it is drawn, to well under a millimetre: there no point of an animal may be under the drawn ground, and it says how high the animal's line keeps over it (for animals that walk on the mud or swim just over it). `--reach <metres>` adds, for each animal, the least water it keeps round it on its whole way, to the floor and to rock in any direction (looked for up to that many metres), `--only <zoo id>` follows one exhibit only. Where the `ZOO` entry has `qaClear` (`{ from, gap, top }`), the middle of each of its animals or groups also has to keep `gap` metres from the exhibits named in `from` (the driftwood) and `top` metres under the surface. It draws nothing of its own, but it needs the real sea floor, which the card makes |
| `wood.mjs [carboniferous \| permian]` | In the Permian: every single ammonoid (each of its ten arms worked out as its shader does, `ARMS`) and spiny nautilus at 40 moments over ten minutes against the drawn ground, everything that stands on it and every other animal; `--seeds` finds for each group of ammonoids a seed with which none touches another (run it, and put its numbers into `AM_GROUPS`, after a change to their paths or their motion). In the Carboniferous, which it takes without a name: every single animal of its swarms at 40 moments over ten minutes against the wood of the drowned forest, the anemones, the mud (the fish) and the animal next to it, also of another kind (`ways.mjs` knows a swarm as one line, and wood is not rock). Run it when a stump, a branch or a bed was moved, or a path or a motion changed |
| `motion.mjs <era>` | The numbers of how an animal moves, for every exhibit whose `ZOO` entry has `qaMotion` (`docs/briefs/motion-plan.md`, rules 2, 4, 5 and 6): path, round, depth, speed and beat; whether the shader and its JavaScript twin agree (the shader is asked in a compute pass); the step of the pose across every seam of the time; the speed over ground against the beat; how near the animals of a kind come to each other. `--plain <ids>` gives what the zoo line alone tells (for a kind without `qaMotion`, or with `--page` for a build from before), `--places <ids>` a checksum of where animals are, to show that a change left them alone. `--map` draws every path of the era's table from above, with the test poses and the rings the floating logs drift on, into `tools/out/qa/<era>/paths.png` (the era gives them as `qaPaths()`). For a kind in groups, `qaMotion` names the animals to follow (`list`) and, where an animal drifts with the water of its group, says so (`drift`): then the speed is measured through that water. Where the shader of a kind gives a height over the floor and not a depth, `qaMotion.ground(x, z)` is that floor for the depths of rule 2; and where it names the floor function of its shader (`floorFn`, with `keep.mud`), the tool asks that function under every way and says how far the real sea floor is over it (an animal there would be drawn too low). For a kind that walks, `qaMotion.feet` names the function of its shader that says where a place of the mesh is, and the places where its feet touch the ground: the tool then asks the shader foot by foot whether a foot on the ground slides, whether one jumps where it is lifted or set down, whether one goes into the ground, and what the feet do while the animal stands, turns on the spot and walks; it prints how long its stops are, and how often two neighbours stop and go on together. The head of the file says what an era has to give |
| `floor.mjs <era>` | Whether the floor an era's formula says is the floor that is drawn, for an era with `ERA.qaFloor` (`docs/briefs/silurian-plan.md`, step 1: an animal that walks or swims low is placed by its shader, which cannot ask the sea floor and asks a formula). It prints the largest difference of the shader's floor function and its JavaScript twin (the shader is asked in a compute pass), and how far the triangles of the terrain are from the formula at 200,000 places where the era says the formula is meant to be the floor: on the mean, for 99 in 100, the largest and where, against the limit the era names |
| `flow.mjs <era>` | The current of an era in numbers, no pictures (`docs/briefs/ordovician-life.md`, stages J to L; `cambrian-life.md`, stage A): whether `gust()` and `gustS()` of the shader agree with their JavaScript twins (the shader is asked in a compute pass); how strong the current is at the first test pose over ten minutes (`--minutes`, `--at x,z` for another place), how many seconds lie between its gusts and how far the surge carries; how fast the drifting specks are, the slowest and the fastest in cm/s; for an era with a tide (`tide()` and `tideS()`, the Carboniferous) also when the water turns and how far it carries what drifts; and with `--mat n,n` what the current does to the standing kinds with these material numbers: how many degrees they lean in the deepest lull and in the strongest gust, how far their top moves, and whether any point of them comes down to the ground. The head of the file says what an era has to give |

## What to run when

**After any change:**

```powershell
cd source; npm run build; npm run build:dev; cd ..
node tools/nogpu.mjs
node tools/wgsl.mjs today
node tools/accept.mjs today --mock
node tools/timeline.mjs
node tools/menu.mjs today
```

**A change that must leave an existing world as it is** (a change to the engine, a new era next to it). Keep a copy of
`source/` from before, or take the last commit: `mkdir tools/out/head; git archive HEAD source | tar -x -C tools/out/head`.

```powershell
node tools/shaders.cjs dump tools/out/head/source today tools/out/before.json
node tools/shaders.cjs dump source today tools/out/after.json
node tools/shaders.cjs compare tools/out/before.json tools/out/after.json
node --max-old-space-size=8192 tools/generator.cjs tools/out/head/source source today
```

Then the pictures: `poses.mjs today before` on the old state, `poses.mjs today after` on the new one, `compare.mjs
before after`. Two runs of the same build differ in a pixel or two by one brightness level.

**A change to where an animal swims:** `ways.mjs <era>`.

**The two gates of `CLAUDE.md`** for an era: `poses.mjs`, `kinds.mjs` and `flight.mjs` make the renders for the visual critic,
`turntable.mjs` those of a single animal from all sides (is it a solid body or a flat cut-out?), `menu.mjs` the pictures
of the menu, `bench.mjs` the performance report (once plain, once with `--card`).

## The other files

| File | What it is |
|---|---|
| `cdp.mjs` | The DevTools Protocol client the tools share. It keeps every page from taking the real mouse |
| `card.mjs` | The load of the graphics card, and the one-line note of the tools that render when it is in use |
| `mockgpu.js` | The stand-in for WebGPU |
| `harness.mjs` | Makes a test page from a dev page: the page plus a hook to run code inside its bundle, and checksums. Or from the code of the published page: the dev page without what `dev.js` adds. With `ground`, the page keeps the terrain as it is drawn, which it otherwise frees after loading |
| `inpage.js` | Helpers that run inside a test page: aim the camera at an exhibit, look away, read the card |
| `png.mjs` | Reads PNG files for `compare.mjs` |
| `touch.mjs` | A touch run on an emulated phone, from the time the game was meant for phones too. It is part of no run any more and is not kept up to date: it may fail |

The tools know no era. What there is to look at they read from the page: the entries of `ZOO`, the zoo places, the
animals, `ERA.views`.
