# Second check: the Devonian (Claude)

Mario, 2026-12-03: he is rather content with the Ordovician. The Devonian is to reach the same quality: the detail
of the animals, the way they move. It starts with Dunkleosteus, built with Fable in Claude Code. This file works
like `qa/ordovician.md`: one section per animal, numbered points, Mario's look decides.

## D. `dunkleosteus`, version 3 (2026-12-03)

Mario, with three pictures of the present animal (from the front with the mouth open, from the side, from
below): it is not well made, it looks neither dangerous nor cool. Find out again what a Dunkleosteus looked like
and compare.

**This section wins** over the seven older briefs (`dunkleosteus-*.md`), `devonian-giants-motion.md` and
`dunkleosteus-v2.md` wherever they differ. The measures of `docs/research/devonian/dunkleosteus.md` stay.

### What the sources say (checked 2026-12-03)

E2024 is Engelman 2024, "Reconstructing Dunkleosteus terrelli (Placodermi: Arthrodira): A new look for an iconic
Devonian predator", Palaeontologia Electronica 27(3):a45,
https://palaeo-electronica.org/content/2024/5307-dunkleosteus-reconstruction. Read through a summary of the whole
text this time, so the points are paraphrases; the section names are the paper's.

- "Length and Body Shape": typical adults 3.0 to 3.4 m, the largest about 4.1 m; the trunk 25 to 28 % of the
  length deep; the head about 18 %.
- "Skin Texture and Armour": the armour is smooth and unornamented, and the reconstruction shows it from outside.
- "Eyes and Sclerotic Rings": the orbit is 8.1 cm wide in the 3.4 m specimen; where the bony rings are preserved
  they fill the whole orbit; uncrushed rings are cup-shaped and bulge outward. The beady eyes of older pictures
  come from a plaster mount with rings that are too small.
- "Head and Mouthparts": the mouth is at the very front; the snout rounded and blunt; the bone blades still show
  in part, with more soft tissue round the mouth than is often drawn; the cheek is long.
- "Branchial Opening": one large cleft between the head shield and the trunk armour; the single gill slits show
  only when the head moves, as when the mouth opens.
- Fins: one dorsal fin, triangular; the pectoral fins far forward, pointed; the pelvic fins small; an anal fin is
  a guess; the tail fin lunate with a large lower lobe and no free tip lobe, its span at least the trunk's height;
  keels on the tail stalk are likely. No trunk canal of the lateral line behind the armour. No scales.
- "Conclusions", "Head Oscillation": an active swimmer of the open water with a tuna-like body, better at short
  bursts and tight turns than at lasting speed; head and front trunk cannot bend sideways.
- Colour: nothing in the paper.
- The jaws: lifting the skull about its joint with the trunk armour drives the jaw joint forward, and a muscle
  from the jaw to the trunk armour pulls the jaw down, so the mouth opens upward and downward at once (Anderson
  and Westneat 2009, Paleobiology, abstract,
  https://www.cambridge.org/core/product/identifier/S0094837300020649/type/journal_article). The Field Museum's
  release on their 2006 paper gives one fiftieth of a second for the opening
  (https://phys.org/news/2006-11-ancient-predator-strongest-fish-rivaling.html).
- Not checked today: the gape of 65 to 70 degrees (in the research note, after Wikipedia), bite marks on the
  armour, what it ate.

### The present animal against that

| | Source | Now (Mario's pictures, the shader) |
|---|---|---|
| Body, fins | deep tuna-like trunk, fins as above | right: measured off E2024, figure 4. Keep |
| Size | 3.0 to 4.1 m | all three are 4.1 m |
| Armour | smooth bone, seen from outside | cracked like dried mud (`dunkCrackle`), dotted with single pixels |
| Armour and skin | no colour known | a pale sleeve with a ruler-straight edge on a black body |
| Eye | 2.4 % of the length, a bulging bony ring | a small dark dot one hardly finds |
| Mouth, shut | blades show in part, blunt snout | no blade, no jaw line: a smooth helmet |
| Mouth, open | skull up and jaw down, in an instant | a wide black letterbox with two small fangs, held open while it swims |
| Inside the mouth | not in a source | flat black, nothing in it |
| Light | | the dark trunk is one flat tone, no form in it |

So the shape is sound, and it does not show: what makes this animal frightening is the head, and the head is the
weakest part. That it swims about with its mouth open came from Mario's wish of 2026-11-19; it makes the animal
look harmless. D5 changes it; Mario has the last word.

### What to build

Keep the body stations, the fins and their places. Build the head new (mesh), write the fragment shader new, and
rework the motion as below. Lengths in body lengths (TL). Marked (e) is our estimate.

**D1. The head is bone, and one sees how it is built.**

- Head shield and trunk armour are two helmets with the gill cleft between them: a real, deep, dark gap that
  widens when the mouth opens, with the edges of gill slits inside it then.
- The plates: smooth, with their seams as fine shallow grooves and the edge of each shield as a low step under
  the skin. No crackle, no cells, no dots. Take `dunkCrackle` out.
- Behind the armour the skin is naked and smooth. The edge of the armour is a curve that follows the plates
  (E2024, figure 4), never a straight line, and it shows as form and sheen, not as a change of colour.
- Life marks (e): a few old scratches and one or two healed bite scars on the armour, different on each animal.

**D2. The eye.** 0.024 TL across, in a round orbit of bone on the side of the head: a bony ring filling the
orbit, cupped and standing out a little, in it a dark eye with a round pupil and a narrow iris. The one glossy
thing on the animal. It must be found at once from 5 m.

**D3. The mouth, shut.** From the side the profile of a bulldog: a blunt snout, the lower jaw deep and strong.
At the front the blades show as bare bone, paler than the skin: above two cusps on each side, below one tall
cusp on each side that passes in front of the upper ones, and behind the cusps a sharp edge running back along
the jaw, half hidden by a thick lip of skin (e). No teeth. The blades are worn: chipped, streaked, not white.

**D4. The mouth, open.** Taller than wide, not a letterbox. One sees into it: a ribbed roof, a broad floor, the
gill arches as dim bars at the back, dark red-brown falling off into black (e). The blades close past each
other like shears.

**D5. The strike** (replaces the open-mouthed chase of `dunkleosteus-hunt.md`):

- Cruising and chasing: mouth shut, or a finger's width open so the cusps show. Now and then it works its jaw.
- The chase as now: a burst of a few tail beats.
- The snap at its end: the head shield tilts up about its joint with the trunk armour (about 20 degrees, e)
  while the lower jaw drops (about 45 degrees, e), together in 0.08 s (the source says 0.02 s; that is one frame,
  so it is stretched to be seen); held open 0.1 s; shut in 0.12 s. The gill cleft gapes and the cheeks flare as
  it opens. The whole animal jolts.
- After it: two or three slow chewing movements, then calm.
- Nothing may jump except the snap itself, which is built from smooth steps of its own time.

**D6. Swimming.** The front half is one stiff piece: no bending of head or armour, only a small swing of the
whole front against the tail. The tail stalk and fin do the work, wide and slow when cruising, short and fast in
the burst. The pectoral fins are held out like planes and only trim. It banks into turns and changes depth in
long waves. Each of the three has its own pace.

**D7. Three animals, three sizes:** 3.1, 3.5 and 4.1 m, each with its own marks and a slightly different tone.

**D8. Surface and light.** Copy `skinTone`, `skinLive`, `skinRelief` and the eye of the Ordovician
(`ordovician/swimmers.js`) into this era and use them: tone at three sizes, darker creases, light on what faces
up, a broad weak sheen that is stronger on bone than on skin. Colour (e, no source): dark grey-brown above,
passing softly into a paler belly, armour and skin nearly the same tone. No pattern.

**Living models** for the critic and the builder: a bluefin tuna for the body and the way it swims; the beak of
a snapping turtle for bare cutting bone at the mouth; the head of a sturgeon for bone plates under thin skin.
The shape comes from the fossil.

**The gate:** `--qa` with `body`, `head`, `diver`, `skin`, `eye`, and besides: the head from the front with the
mouth shut and open (`front-shut.png`, `front-open.png`), and eight pictures of one strike from the side, 0.04 s
apart (`strike-0..7.png`). Before the critic, answer from your own pictures: does one find the eye at once? Do
the blades show with the mouth shut? Is there any straight line or any cell pattern left on the animal? The
critic two rounds at most, verdicts word for word into `tools/out/qa/devonian/verdicts.md`. Then stop: Claude in
the chat looks, then Mario. Update the research note.

**Later, a stage of its own:** the fish of this sea flee when a Dunkleosteus comes near, and it strikes where
they are.

### D-2. Version 3 as built: Claude's look (2026-12-03, evening)

The critic failed it twice. Looked at: `body.png`, `head.png`, `front-open.png`, `strike-3.png`. It is a large
step all the same: from the side it is a heavy, real fish; the eye is found at once; the strike, with the skull
lifting, the jaw dropping and the gill sleeve opening, is the best thing on the animal. Nobody has seen it move
yet. What is left is the head from close up, and two of the faults come from this file.

**Decided on the deviations of the hand-over:**

- The lower cusp follows E2024, figure 3 (behind the first upper cusp). D3 above was wrong; the figure wins.
- The jaw at 65 degrees against the skull stays. The mesh of 63,000 triangles stays for the near animal, but give
  it a far mesh beyond about 15 m: the worst frame of the benchmark went from 10.8 to 15.0 ms.
- The narrower snout stays if, seen from above, the snout is still blunt and round. Show it in a picture.

**Corrections, all on the head:**

1. **The open mouth is a box** (`front-open.png`): flat walls, a rectangular back, a straight edge on one side,
   corners in the rim. Make the inside one smooth funnel, wide at the lips and narrowing to a round throat, with
   the ribs of the roof and the gill arches as soft relief, falling off into black. The rim of the mouth is one
   smooth curve of lip, no corner anywhere.
2. **The blades are stuck on** (`body.png`, `head.png`, `front-open.png`): pale smooth wedges like soap, the
   lower one a pale plank, and from the front ragged flaps like torn paper. A blade grows out of the jaw: thick
   and dark where it leaves the lip, the same bone as the jaw, paler only toward the worn cutting edge. The lip
   laps over its foot. The edge is sharp with a few chips, its sides streaked lengthwise. Shared vertices with
   the jaw, no part floating.
3. **The mouth, shut, is too small a feature** (`body.png`): a short slit with two pale tusks. The line of the
   lips runs back along the whole jaw to the joint, as a groove with the cutting edge showing behind the cusps
   for about half that way, and the lower jaw reads as a deep, heavy piece of its own.
4. **The gill cleft is a pencil line round the whole body** (`body.png`). D1 asked for a gap; that was wrong, the
   critic was right. Head shield and trunk armour meet at their joint high on the side: there the cleft is shut.
   From there down it is the rear edge of the cheek lying over the opening like a gill cover: a lip with a soft
   shadow under it, widest low on the side, and it lifts when the mouth opens (as `strike-3.png` shows well
   already). No line over the back.
5. **Straight bands on the cheek** (`head.png`): two ruler-straight dark bars run back from under the eye. Find
   what draws them and take it out. Nothing straight on this animal.
6. **The ring of the eye is a ribbed gasket:** even bright ribs all round. Nearly the tone of the skin round it,
   the fine radial lines faint and uneven, a soft fold of skin over its upper edge. The dark eye in it stays.
7. **The seams** read as scratches in rubber. Fewer, following the plates of E2024, figure 3, as broad shallow
   grooves; and bone differs from skin in sheen: a little more on the armour.

No critic this time. Build, the same pictures, and one of the head from above. Claude in the chat looks, then
Mario, who also has to see it swim and strike in the game.

**Open beside this, found by the hand-over:** `ways.mjs` fails for driftwood (55 mm under the ground), and
`accept.mjs devonian --mock` showed one FAIL line in one of three runs. Find out whether both were there before
this work (the last commit), and report.

### D-3. The head is still a generic fish head (Mario, 2026-12-04)

Mario, with a picture from the front quarter: head and jaw still do not look right, nor do the "teeth". Claude
agrees, after looking at his picture, at `head.png` and `front-shut.png`, and for the first time at figures 3 and
4 of E2024 themselves (https://palaeo-electronica.org/content/2024/5314-dunkleosteus-reconstruction-figures).

What the animal has now: one smooth round dome like the head of a seal, the eye at mid-height on its side, a wide
down-turned slit of a mouth with thick lips, and two small flaps hanging at the sides of the mouth. That is the
face of a grouper with the parts of a Dunkleosteus added small. Part of it is this file's doing: D3 asked for a
"thick lip of skin" over the blades and D4 for a narrow mouth. Both are withdrawn.

What figures 3C and 4 show (Claude's reading; lengths are his rough measure off 3C with its 50 cm scale, for the
3.4 m specimen, give or take 15 %: measure them again yourself):

- The head is three pieces one above the other, and each has its own outline: the head shield with the snout,
  the cheek plate under and behind the eye, and the lower jaw, a deep block of bone hanging below.
- The eye sits high and far forward: its middle about 13 cm behind the tip of the snout (a quarter of the head's
  length), in the top quarter of the head's height.
- The upper fangs (ASG) hang from the very tip of the snout as long curved hooks, about 15 cm, a quarter of the
  head's length, thick at the root. Behind each a cutting blade (PSG).
- The lower jaw (IG) is about 15 cm deep at the front and about 40 cm long. At its front a strong fang points up
  and closes behind the upper hook; behind it the edge is jagged, with several cusps in figure 4.
- In the life reconstruction the hooks and the whole upper edge of the lower jaw are bare and pale, the mouth
  stands a little open, and there are no lips over them.
- No view from the front in the paper. That each pair of fangs stands close to the middle line, about one
  fang's width apart, is Claude's assumption, not verified.

**Build the head from the skull outward.**

1. **Skull first.** Model the bones of figure 3C as forms: head shield, cheek plate, lower jaw, the hooks and
   blades. Then lay the skin over them thinly, so that every piece still reads from 5 m: a step under the skin
   where the cheek plate ends, a groove where the lower jaw meets the cheek. Not one balloon.
2. **The eye** where the figure has it. Now it sits too low and too far back.
3. **The upper hooks** at the tip of the snout, at their length. With the mouth shut they lie outside over the
   front of the lower jaw and are seen in full.
4. **The lower jaw** as its own heavy piece, with its fang and its jagged edge, bare worn bone from the fang back
   to about the middle of the jaw. Bone is paler than skin; that is no pattern.
5. **No lips.** Skin ends in a low gum at the root of each blade. The line of the mouth runs from under the
   snout back and down to the jaw joint; no corner that droops, no frown.
6. **The profile:** a steep forehead over a blunt snout, the roof of the head shield meeting the trunk armour at
   the joint, where the armour rises behind it.
7. Cruising, the mouth stands open by a few degrees, as in figure 4, so that hooks and jaw edge show. The strike
   stays as it is.

**Check, in numbers and pictures:** a table of the model against figure 3C for: head length, where the eye is
(along and up), the eye's width, the hook's length, the depth and length of the lower jaw. Then `head.png` from
the side at the angle of figure 3, `front-shut.png`, and one from the front quarter as in Mario's picture
(`quarter.png`). No critic. Claude in the chat looks, then Mario.

### D-4. The head after D-3: Claude's look (2026-12-04, evening)

Looked at `quarter.png`, `front-shut.png`, `head.png`. From the front and the front quarter it is a Dunkleosteus
now: two long hooks at the snout, a jagged lower jaw, the eye where it belongs. That was the step that mattered.
The head stays 11 % longer than the figure: the joint is not moved, the body was to stay.

What is left, front first:

1. **The hooks are tusks:** round, smooth, cream, like candles. A hook is a blade: flattened from side to side,
   with a ridge down its front and a sharp edge at its back, thick where it grows out of the bone of the snout
   behind a low gum. Stained bone, streaked lengthwise, pale only at the worn tip and edge, the tip a little
   chipped. The two differ slightly.
2. **The lower fangs are knobs.** Measure them off figure 3C and build them at that size, at the front of the
   lower jaw, closing right behind the hooks. From the front one sees them between and behind the hooks; from the
   side one sees the fang behind the hook, not hidden by it.
3. **The lower jaw is a scoop:** from the front a broad bowl with a pale rail on its rim, far wider than the
   pair of hooks. Make it two jaw bones that run forward and toward each other, narrow at the front where the
   fangs stand, with the skin of the throat between them hanging a little lower. (How narrow: no front view in
   any source read; an estimate: at the fangs not wider than one and a half times the distance between the
   hooks.)
4. **The rail has glossy parallel grooves,** like a machined trim. Bone is matte. One worn bevel as the cutting
   edge, cusps along its front half as figures 3C and 4 have them, no grooves, no gloss.
5. **The second blade** behind each hook is not there to see. Make it a distinct piece.
6. **A row of single pixels** runs along the upper edge of the mouth in `quarter.png`. Find the seam or the
   threshold that draws it.

From the side (`head.png`), where it is weakest:

7. **The side of the head is nearly black** while the top is lit, so nothing shows: the hook reads as a dark
   ragged tab, the cheek as one flat field. Give the shaded side the soft light from all round that water gives
   (the rest of the animal has it), and keep bone clearly paler than skin in shade too.
8. **The lower jaw does not read as deep:** one sees a thin pale lip on a dark chin. The bone is 12.8 cm deep in
   the figure: show its lower edge as a step under the skin, so the jaw is a block.
9. **The cheek** needs its plates: the rim of the orbit and the outline of the cheek plate as low steps.
10. **The gill cover's edge is still a dark strap of even width.** No band: one soft shadow under an
    overlapping edge, shut at the top, widening downward.

No critic. The same three pictures, and `head.png` once more with the camera a little below the animal. Then
Claude in the chat, then Mario, who has yet to see it swim and strike in the game.

### D-5. The motion (Mario, 2026-12-04, after seeing it in the game)

Mario: the jaw moves oddly fast. The swimming is far too static. The range it moves in has to change. And he
wants specks in the water with a current, as in the Ordovician (section W below). Everything in one go, without a
stop between: D-4, D-5 and W, in that order.

Why, read in `vsDunkleosteus` and `world.js` (not run):

- **Jaw:** the snap opens in 0.08 s and is over after 0.3 s, as D5 above asked. On the screen that is a flicker.
  The chewing after it takes 0.7 s a stroke.
- **Static:** it cruises at 0.35 to 0.9 m/s with one tail beat per half body length: one beat in 4 to 5 s for the
  large one. The front swings by 2 degrees. Depth changes by 1.5 m. It never glides, never turns hard.
- **Range:** each one circles a ring of 20 to 30 m radius for ever, in a sea 300 m across and 47 m deep.

All measures below are estimates for the eye, not from a source.

**The jaw.** Nothing in it moves a full stroke in under 0.15 s.

1. The snap: the mouth opens over the last 0.25 s of the chase (skull up, jaw down, cover and cheeks flaring),
   stays wide for 0.3 s while the animal rams on, shuts in 0.18 s, and the body jolts. (The source has the opening
   far faster. This is chosen so that one sees it.)
2. Chewing after it: two or three strokes of 1.6 to 2.2 s, each smaller.
3. Between hunts: the jaw works slowly, 3 to 4 s for a stroke of a few degrees. Once in one to three minutes a
   yawn: wide open over 1.5 s, held 1 s, shut over 1.5 s, with the skull lifting.
4. It breathes all the time: cheek and gill cover move a little, once in 3 to 4 s.

**The swimming.**

5. Cruising at 0.8 to 1.3 m/s, each its own, with the slow swells of speed it has. The stride stays half a body
   length, so the large one beats once in about 2 s.
6. The tail shows it: the tip of the tail fin sweeps 0.16 to 0.20 body lengths from side to side, the stalk
   bends, the fin lags behind the stalk, and the stiff front swings 3 to 4 degrees against it. Print the sweep
   as built now and after.
7. It is never the same for long: a glide of 2 to 4 s without a beat every 20 to 40 s; long waves in depth with
   the nose following the slope; a bank of up to 20 degrees into a turn; the pectoral fins trimming by up to 8
   degrees; now and then a tight turn of 2 to 3 body lengths in radius where the tail works hard (the source:
   good at tight turns).
8. Everything from smooth functions of the time (nothing jumps), each animal with its own clocks.

**The range.**

9. Each one roams most of the sea on a long closed path that wanders: 400 to 700 m long, so a round takes six to
   ten minutes; within 110 m of the middle; between 6 and 32 m deep and never closer than 4 m to the floor or to
   rock; passing within 15 m of the start pose about once a round. The three paths differ and cross.
10. The path bends no tighter than 2.5 body lengths, except in the tight turns of point 7.
11. The speed over the ground is the speed the tail beats for: print the largest difference between the two
    along a whole round (target: under 15 %).
12. The hunts happen along the path as now. The zoo line follows all of it. `ways.mjs` passes.

**Check:** the numbers named above; path length, round time, depth range and the nearest pass to the start for
each animal; eight pictures of one cruising from above, 0.25 s apart (`swim-0..7.png`); the eight of the strike
again, now 0.1 s apart.

## W. The water of the Devonian: specks and a current (Mario, 2026-12-04)

As stages J, K and L of `ordovician-life.md`, carried over to this sea. The engine's hooks exist (`snowDrift`,
`snowSize`, `snowLit`, `SNOWB`, the streaks, `standSway`).

Now (`air.js`, `world.js`): 14,000 specks in the engine's box of 44 m, sinking at 10 cm/s, drifting sideways at
3.6 cm/s, no gusts.

1. Copy `FLOW`, `gust`, `gustS` and their twins into this era, with a direction of its own.
2. This is deeper, open water. The specks sink slowly (3 to 5 cm/s) and drift sideways at about 15 cm/s on
   average. The surge of the gusts is strong in the upper 10 m and fades with depth to a third (estimate).
3. Ten times as many within 12 m of the diver, in three sizes, faint; drawn as short streaks when they are fast.
   The haze and the colour of the water stay as they are.
4. The driftwood at the surface rocks and shifts with the same surge, and what hangs from it streams with it.
   Anything else that stands or hangs in this sea takes `standSway` with the gust.
5. No animal changes its path, speed or pose because of the current.

**Check:** specks within 10 m of the camera before and after; the fastest speck in cm/s; two pictures from one
place, lull and gust (`flow-lull.png`, `flow-gust.png`); `bench.mjs` before and after.

**For all three parts:** no critic. If the context runs short, finish the part in hand, say what is left, and
stop there. One hand-over at the end.

## D-6. The "teeth" are plates, and the mouth must be seen to open (Mario, 2026-12-05)

Mario, with a picture from the front: it is getting there, and the motion is not bad any more. But it has two
teeth in front now: are those not really one large plate of bone? And the mouth no longer opens.

He is right about the plates. In his picture two long thin pins hang from the upper jaw with two shorter pins
between them, each standing free like a nail.

**What the sources say** (checked 2026-12-05):

- Lebedev, Engelman and others 2023, "Structure, Growth and Histology of Gnathal Elements in Dunkleosteus
  (Arthrodira, Placodermi) ...", Diversity 15(5):648, https://mdpi.com/1424-2818/15/5/648/htm (the first half,
  read through a summary): two plates on each side above (anterior and posterior supragnathal), one on each side
  below (infragnathal). The points are projections of the bone of the plate, no teeth; the authors call them
  odontoids. The lower plates are not fused in the middle and do not touch. The point at the front of the lower
  plate closes between the points of the front upper plate. The cutting edge runs back behind the lower point;
  the rear part of the lower plate is thin and carries the jaw muscles.
- A skeletal drawing from the front, Wikimedia Commons, "Dunkleosteus skeletal posterior and anterior view.png"
  (https://commons.wikimedia.org/wiki/File:Dunkleosteus_skeletal_posterior_and_anterior_view.png; who drew it and
  after what was not checked). Claude's reading of it: each front upper plate is a broad triangle, about half as
  wide at its root as it is tall; the two meet at the middle line at their roots, their tips a little apart, so
  together they look like a beak split down the middle, about a quarter of the head's width. The two lower
  plates meet at the middle in front and run back apart; seen from the front the lower jaw spans more than half
  the head's width. So the estimate of D-4, point 3 (a lower jaw no wider than one and a half times the distance
  between the hooks) is withdrawn.

**What to build:**

1. **The front upper plates** as broad, thick triangular blades as above, with the large point and a second,
   smaller one at the outer rear (measure both off figure 3C and the drawing from the front). The root is as wide
   as the plate and grows out of the snout; the cutting edge of the second plate follows behind it without a
   gap. No pin anywhere.
2. **The lower point** is the front end of the lower plate: broad at its foot, passing into the cutting edge
   behind it in one piece, closing between the two points of the upper plate of its side. A narrow strip of
   skin between the left and the right plate.
3. **The cutting edge** behind the points is one worn bevel with a few low points toward the rear, not a
   crimped rim like a pie crust.
4. **Why does Mario not see the mouth open?** In `strike-4.png` it opens well. Two suspects, check both: the far
   mesh beyond 15 m (does jaw and skull move there? print the jaw angle of the far mesh at a snap, and make one
   picture of a snap from 20 m); and how rare it is: one snap of 0.7 s in 35 to 55 s, one yawn in one to three
   minutes.
5. **Let it be seen:** a hunt every 18 to 30 s; the mouth starts to open 0.6 s before the snap, as it closes in;
   a yawn every 40 to 80 s; between them the jaw works by up to 12 degrees instead of 6.
6. **Still open from D-4, point 10:** the edge of the gill cover is a raised strap of even width (`head.png`).
   No band and no welt. And the sleeve inside the cleft shows flat rectangles when it opens (`strike-4.png`):
   soft folds, no panels.

No critic. `front-shut.png`, `quarter.png`, `head.png`, the strike pictures, and the snap from 20 m. Then Claude
in the chat, then Mario.

## D-7. Still two teeth, not a beak of bone (Mario, 2026-12-05, after D-6)

Mario, with a picture from the front: "nothing has changed". It has (pins became broad triangles), but his point
stands: one still sees two fangs. Why, in his picture:

- Only the points come out of dark skin. Nothing of a plate shows above them, and nothing joins them to anything.
- To their left and right the mouth is an empty dark slot. The second upper plates are not to be seen.
- The lower plates are a thin pale line, and the lower points low humps.
- The points are smooth, even cones in one cream tone.

How much bone showed in life is not known. E2024 has the plates "partially exposed" and draws one pale hook and
a pale lower jaw (figure 4). The skull, and the drawing from the front named in D-6, show what Mario expects:
blades of bone all round the mouth, the points being their corners. Chosen here, as our reconstruction: more of
the plates shows than in figure 4, so that the mouth reads as a beak.

1. **One band of bone along the whole upper jaw.** The skin of the snout ends in a gum line across the front,
   well above the points. Below it the front plates show as plate: a band of bone about as tall as the point is
   long, the two joined at the middle by a seam, the notch between them only in the lower part. Sideways the
   band runs on without a break into the second plates, whose blades hang below the gum to the corners of the
   mouth, lower toward the back. From the front: one pale edge of bone from corner to corner, with two large
   points in the middle and a small one beside each.
2. **The lower plates show as plates:** bare bone from the cutting edge down for more than half the jaw's depth
   at the front, thinning to a rim by the middle of the jaw. The lower points at the height figure 3C gives
   them, rising between the upper points and seen from the front.
3. **No empty slot beside the points** when the mouth rests: upper and lower blade nearly meet all along, as
   shears do. The few degrees of rest opening stay.
4. **Faces, not cones.** A front plate has a nearly flat outer face, a ridge, and a hollowed inner side; its
   point leans a little inward and back. The two are not mirror images to the millimetre.
5. **Bone that has worked:** matte, stained ivory to brown, darkest at the gum, with fine lengthwise streaks and
   pits, paler only where it is worn at edge and tip, a chip here and there.

**Check:** a table of the model against the drawing from the front: width of the pair of front plates against
the width of the head (drawing: about a quarter), root width against height of a plate (about a half), height of
bare bone on the lower jaw. `front-shut.png`, `quarter.png`, `head.png`. No critic. Claude in the chat, then
Mario.

## D-8. The jaw in a loop (Mario, 2026-12-05, after D-7)

Mario, with a picture from the front quarter: still the two teeth; it does not get better; we need an agent that
checks it itself. Agreed. This part runs as "The loop" of `quality-gate.md`.

First, what cannot change: the animal has two large points above. Each front upper plate ends in one, in every
skull and in both drawings. They will stay. What makes them teeth in the model, in Mario's picture:

- **The mouth stands open,** so the points hang free in front of a dark hole. That came from D-3, point 7, and
  from the 12 degrees of D-6. In the skull drawings the jaw is shut and the points lie on the lower plates, bone
  on bone.
- **Each point is a narrow dagger** with dark gaps beside it; the small second points stand as teeth of their own.
- **The band of bone above is 3 cm** and the same tone as the lip, so one does not read it as the plate.

**The target:**

1. **At rest the mouth is shut.** The lower plates lie up against the upper ones. The upper points lie outside,
   in front of the lower plates; the lower points sit between them. No dark hole. D-3, point 7 is withdrawn; the
   working strokes go back to 6 degrees. Snap, chewing and yawn open it as now.
2. **Plate and point are one shape:** from the gum line the outline of a front plate runs down and inward in
   one line to the tip, without a shoulder where "the tooth begins". The small second point is a notch in that
   outline, not a tooth beside it.
3. **Shut, the front of the mouth is one field of bone:** upper plates over lower plates, edges meeting like
   shears from corner to corner.
4. **The snout over the gum line** between the nostrils and the plates: thin skin over bone, paler and matte, so
   that the plate seems to go on upward under it. The nostrils stay where they are.
5. Bone as D-7, point 5. The pits finer: they read as coarse dots.

**Reference pictures** into `tools/out/ref/dunkleosteus/` with `SOURCES.txt`:

- E2024, figures 3 and 4 (CC BY 4.0, Russell K. Engelman, Palaeontologia Electronica 27(3):a45):
  https://palaeo-electronica.org/content/images/1343/figure3.jpg and `figure4.jpg` beside it.
- The drawing from the front named in D-6: check its licence and author on its page on Wikimedia Commons first;
  save it only if the licence allows, else leave it out and say so.

**Questions of the brief for the critic** (they decide the verdict; pictures: `front-shut.png`, `quarter.png`,
`head.png`, and `front-open.png` for the last question):

- J1. From the front, mouth shut: does one read two or four separate teeth standing in a dark mouth?
- J2. Is there dark space beside or between the points with the mouth shut?
- J3. Does any point look set into the jaw (a shoulder, a seam, another tone at its root) instead of being the
  corner of a plate?
- J4. Are the lower plates hard to find as plates of bone?
- J5. Next to the references: does the outline of the jaws differ plainly from the skull's? Name the largest
  difference.
- J6. Does the bone look like plastic, wax or soap?
- J7. Mouth open: do the plates look like loose teeth round a hole?

Two rounds at most (Mario, 2026-12-05). Living models as in section D. Run `ways.mjs` and `bench.mjs` once at the end.

## T. `titanichthys` at the quality of the Dunkleosteus (Mario, 2026-12-05)

Mario, 2026-12-05: he is happy with the Dunkleosteus now. Titanichthys is next: it does not look nice either and
is to be raised the same way. Built with Fable, as a loop ("The loop" in `quality-gate.md`), two rounds at most.

Claude has not seen the present animal: the turntable pictures on disk are of 2026-11-19 and do not show it
close. The table below is read from `swimmers_titanichthys.js` and `world.js` (not run). So the work starts
with T0.

**This section wins** over `titanichthys-build.md`, `titanichthys-feeding.md` and `devonian-giants-motion.md`
where they differ. The measures of the mesh and of `docs/research/devonian/titanichthys.md` stay.

### What the sources say (checked 2026-12-05 through summaries of the text, so these are paraphrases)

BR2017 is Boyle and Ryan 2017, "New information on Titanichthys (Placodermi, Arthrodira) from the Cleveland Shale
(Upper Devonian) of Ohio, USA", Journal of Paleontology 91(2), https://doi.org/10.1017/jpa.2016.136 (copyright
The Paleontological Society: no picture of it may be saved).

- "Diagnosis": the head shield large and flattened from above, its length 0.5 to 0.54 of its width; thin plates,
  1 to 10 mm; the lower jaw bones long and slender for the head, without cusps and without denticles.
- "CMNH 50319. Head shield": largest width 1116 mm. The paper calls this animal a subadult.
- "Inferognathal": about 610 mm long, slightly bowed, the front part curving down and inward; no denticles and
  no wear marks from meeting the upper plates.
- "Superognathals": one rear upper plate is known, sickle-shaped, about 0.5 mm thick, about 16 % as long as the
  lower jaw bone. No front upper plate is known for certain.
- "CMNH 5068. Sclerotic": the bony ring of the eye about 35 mm across outside (if it had four plates), about
  13 mm inside. The species diagnosis names proportionally small orbits.
- The diagnosis gives adults of over 5 m. Engelman 2023 puts the genus at about 4.1 m (after Wikipedia,
  "Titanichthys", lead; the paper itself not read today). The model keeps 4.1 m.

C2020 is Coatham, Vinther, Rayfield and Klug 2020, "Was the Devonian placoderm Titanichthys a suspension
feeder?", Royal Society Open Science 7:200272, https://pmc.ncbi.nlm.nih.gov/articles/PMC7277245.

- Abstract: the jaws were ill suited for biting and crushing and well suited for ram feeding with a gaping mouth.
- "Introduction": jaws long and narrow, no teeth, no shearing surface, fit only to funnel water into the mouth;
  the orbits small for the skull; no filter structure has ever been found (gill arches of placoderms are rarely
  preserved).
- "Placoderm specimens": a left lower jaw bone of Ti. termieri, 96 cm without its tip; the front part thicker,
  the rear a blade that is narrow from side to side and tall.
- "Discussion": the lower jaw bone more than twice as long as that of a Dunkleosteus of like size; long to make
  the mouth cavity large.

Not in a source: the colour, the gills and rakers, how wide the mouth opened, how fast it swam, the body behind
the armour (taken from Amazichthys, as before).

### The present animal against the Dunkleosteus as Mario passed it

| | Dunkleosteus now | Titanichthys now (read in the code) |
|---|---|---|
| Skin and light | `skinTone`, `skinLive`, `skinRelief` of `S_SEA` | its own `titanCrackle` and `titanLight` of 2026-11-19 |
| Tone | uneven at three sizes | one plain slate tone, the recipe that read as plastic elsewhere |
| Eye | `eyeIris` | its own small dot in a ring |
| Sizes | 3.1, 3.5 and 4.1 m | both 4.1 m |
| Range | a path of 400 to 700 m through most of the sea | a ring of 22 to 32 m radius, 6 to 14 m deep |
| Pace | 0.8 to 1.3 m/s, a beat per half body length | 0.40 to 0.60 m/s, a beat per 0.7: one beat in about 6 s |
| Far mesh | yes, from 15 m | none: 28,000 triangles at any distance |
| Zoo line | | allocates in every frame (reported 2026-12-04) |
| Skin close up (T0 pictures) | | a net of polygon tiles with raised, shiny edges over the whole body, like dried mud; on the paler belly the net breaks into stepped pixel lines that sparkle |
| Tone (T0 pictures) | | olive brown in the green water, close to the Dunkleosteus: no slate to be seen |
| Fins (T0 pictures) | | one smooth tone with a clean highlight, a hard border where they meet the tiled body |
| Mouth (T0 pictures) | | hangs open at rest: the lower jaw a flat lid on a hinge under a dark slot, no cheeks |
| Head (T0 pictures) | | short and deep like an ordinary fish, cut off from the trunk by a deep groove |
| The tool's pictures (T0) | | `head.png` shows the trunk and the cleft, `diver.png` empty water, `eye.png` is not made: the zoo line reached 5 m ahead of the animal and 5 m behind it, so the tool took it for 17 m long, and the entry had no `qaEye` |

### What to build

Lengths in body lengths (TL). Marked (e) is our estimate.

**T0. Before.** Render the animal as it is with `--qa` into `tools/out/qa/devonian/titanichthys/before/` and
leave those pictures alone afterwards. Add to the table above what the pictures show and the code did not.

**T1. Surface and light.** Write `fsTitanichthys` new, on the functions `fsDunkleosteus` uses now, with this
animal's own numbers. `titanCrackle` and `titanLight` go. Colour (e, no source): a dark slate grey above passing
softly into a paler belly, armour and skin nearly one tone, no pattern; plainly not the brown of the
Dunkleosteus. The plates are thin (1 to 10 mm): they show as low steps and fine seams under the skin, less than
on the Dunkleosteus. A few scars, different on each animal (e).

**T1b. The fins** (Mario, 2026-12-05: "especially the fins look plastic"). Now they are wings of one smooth tone
with a clean rear edge. A fin is living tissue, as on a shark (e, nothing of it is preserved but outlines):

- The skin of the body runs on over the root without a border: the same tone, the same relief, fading outward.
- Thick and fleshy at the root, thin at the rear edge. Against the light the outer third lets a little light
  through; the root does not.
- Faint streaks along the rays in the outer half, as form, not as painted lines. The rear edge slightly uneven,
  with a nick or two, different on each animal.
- Matte. No broad highlight anywhere on a fin. Darker toward the tip, uneven like the skin.
- One function for this in `S_SEA`, so that the other animals of this sea can take it later.
- The fins of the Dunkleosteus take it too (Mario, 2026-12-05): their surface only, with its own tone. Their
  shape, their places and their motion stay. One picture of them as `fin.png` in its folder; T-9 is asked for
  both animals.

**T2. The head** is what tells it from the Dunkleosteus: from above about twice as wide as long, 0.27 TL wide,
low, the snout one broad blunt arc. Check the mesh against that from `head-top.png` and print length and width.
The gill cover overlaps the trunk armour as on the Dunkleosteus (a cover, not a gap).

**T3. The mouth.**

- Shut: a long line from the snout to the corner far back under the head, the lips of soft skin, no bone to be
  seen but the thin edge of the lower jaw bone at the front (e). No tooth, no cusp, no blade, no whisker.
- Open: a scoop far wider than tall, the whole width of the head. The lower jaw drops as one broad bowl with the
  cheeks stretched between the lips, so that nowhere one sees through between jaw and head. The lower jaw bones
  lie along its rim: slender, the rear a tall thin blade, the front thicker and bent down and inward.
- Inside as now (wet flesh, five gill arches with rakers, an estimate after basking sharks), with the new light.
  One must see into it from the front and from the front quarter: no black hole, no flat disc.
- In a feeding run the gill covers lift and the cleft stands open, wider below (e): the water has to leave.

**T4. The eye.** Small, as the source has it: a bony ring 0.0085 TL across, in it a dark eye with `eyeIris`. The
ring a little paler than the skin and standing out, so that one finds the eye from 3 m.

**T5. Two animals, two sizes** (e, agreed by Mario, 2026-12-05): 3.6 m and 4.1 m, each with its own marks and a slightly
different tone.

**T6. The motion.** A slow, steady giant: no burst, no tight turn, nothing sudden.

1. Each one roams most of the sea on a long closed path of its own, made as the paths of the Dunkleosteus
   (`dunkWay`): 400 to 700 m long, within 110 m of the middle, between 4 and 22 m deep (e: a filter feeder
   keeps to the upper water), never closer than 4 m to the floor or to rock, bending no tighter than 4 body
   lengths. The paths differ from each other and from those of the three Dunkleosteus.
2. Cruising at 0.7 to 0.9 m/s (agreed by Mario, 2026-12-05), each its own, with the slow swells it has. In a feeding run
   faster by 0.2 to 0.4 m/s (Mario's choice of 2026-11-19 stays; a basking shark does the opposite). The timing of the
   runs, the swallowing and the breathing stay as `titanichthys-feeding.md` has them.
3. One tail beat per half body length. The tip of the tail fin sweeps 0.14 to 0.18 TL from side to side, the
   fin lags behind the stalk, the stiff front swings 2 to 3 degrees against it. Print the sweep before and
   after.
4. Long waves in depth with the nose following the slope; a bank of up to 10 degrees into a turn; the pectoral
   fins trim by a few degrees and stand further out in a run, as now.
5. The speed over the ground is the speed the tail beats for: print the largest difference along a whole round
   (target: under 15 %).
6. Everything from smooth functions of the time; each animal its own clocks. The zoo line follows all of it and
   allocates nothing per frame. `ways.mjs` passes.

**T7. A far mesh** as the Dunkleosteus has one, if `bench.mjs` shows a gain.

**Living models** for the critic and the builder: a basking shark for the gaping mouth, the flared gills and the
steady pace; a whale shark for the broad flat head seen from above; the head of a sturgeon for thin bone under
skin. The shape comes from the fossil.

**Reference pictures** into `tools/out/ref/titanichthys/` with `SOURCES.txt`: figure 1 of C2020 (the lower jaw
bone), if the page of the paper names a licence that allows it; pictures of a skull or head shield from
`Category:Titanichthys` on Wikimedia Commons, each only if its own licence allows. None of BR2017. If nothing
may be saved, say so and go on without.

**Pictures:** `--qa` with `body`, `head`, `diver`, `skin`, `eye`, and besides `head-top.png`, `front-shut.png`,
`front-open.png`, `quarter-open.png` (from the front quarter in a run), `fin.png` (a pectoral fin and the tail
fin, close, lit from behind), `swim-0..7.png` from above 0.25 s apart, and eight of the start of one run from the
side, 0.5 s apart (`run-0..7.png`).

**Questions of the brief for the critic** (they decide the verdict; yes is a fault):

- T-1. Does the skin look like plastic, wax, dried mud or tiles?
- T-2. Is the body one flat tone, without light and shade showing that it is round?
- T-3. From above: is the head narrow or deep like the head of an ordinary fish, instead of broad and flat?
- T-4. Mouth open: is the inside a black hole or a flat coloured disc?
- T-5. Mouth open: does the lower jaw look like a lid on a hinge (a flat paddle, a gap beside it, no cheeks)?
- T-6. Is there anything one reads as a tooth, a fang, a blade or a whisker?
- T-7. Does one fail to find the eye in `head.png`?
- T-8. Beside `tools/out/qa/devonian/dunkleosteus/body.png`: does it look like the same animal again?
- T-9. Do the fins look like moulded plastic: one smooth tone, a clean highlight, a hard border at the body?

Two rounds at most. Verdicts word for word into `tools/out/qa/devonian/verdicts.md`. `ways.mjs` and `bench.mjs`
once at the end. Update the research note. Then stop: Claude in the chat looks, then Mario.

## S. The sharks move like sharks (Mario, 2026-12-18)

Step 1 of `motion-plan.md`; its rules apply. Motion only: meshes and fragment shaders stay.

**Now** (read in `world.js` and the three `swimmers_*.js` on 2026-12-18, not run):

| | `cladoselache` | `stethacanthus` | `ctenacanthus` |
|---|---|---|---|
| How many, how long | 3 groups of 6, 1.4 to 1.8 m | 8 alone, 0.8 to 1.1 m | 6 alone, 1.4 to 1.8 m |
| Path | a ring of 18 to 22 m radius | a ring of 12 to 20 m | a ring of 15 to 22 m |
| Depth | 8 to 12 m | 10 to 16 m | 8 to 14 m |
| Speed | 0.7 to 1.1 m/s | 0.25 to 0.45 m/s | 0.5 to 0.8 m/s |
| Events | one shoots 2 m ahead every 40 to 90 s | none; it pumps to breathe | a surge of 4 m every 60 to 120 s |
| Known seam | the lead jumps by about 2 cm at the end of a period | | |

All three sit on "a circle with a slower one on top", the circles centred within 35 m of the middle. What the
sources give is in the files: Cladoselache is compared with the mackerel sharks; Stethacanthus was probably slow and
not built for sprints or long pursuit (its comments name Wikipedia and CS2001). Nothing is known of how Ctenacanthus
hunted.

**What to build** (all numbers are estimates):

1. **Paths as the giants have them.** Long closed paths that wander through the sea, made as `titanWay` makes
   them, at most three per kind (a table per animal would be too much): animals that share one are far apart
   along it and may go opposite ways. Within 120 m of the middle, never closer than 3 m to the floor, to rock or
   to the surface, and never below 32 m (as D-5; if `era-devonian.md` gives another limit for the dead deep
   water, that one). The paths of the two giants stay untouched: print that their places are the same as before.
2. **Cladoselache, the fast one of the open water.** Paths 300 to 500 m, 5 to 25 m deep. Cruising 0.9 to
   1.4 m/s, one tail beat per 0.6 body lengths. The group is loose, not a formation: each animal drifts slowly
   within it, 1 to 3 body lengths from the next. Now and then the whole group veers and speeds up for a few
   seconds: the front ones turn first, the others a moment later, all banked. The strike of single animals
   stays; its seam goes.
3. **Ctenacanthus, the loner.** Paths 250 to 400 m, 8 to 30 m deep, long straight stretches and wide turns.
   0.5 to 0.8 m/s as now. Every 15 to 40 s a glide of 1.5 to 3 s: no beat, body straight, pectoral fins
   trimming. The surge stays.
4. **Stethacanthus, the slow one.** Paths 150 to 250 m, 10 to 28 m deep, winding more than the others. 0.2 to
   0.45 m/s with long slow swells, down to 0.15 m/s at times, never still. No strike and no sprint (the sources).
   It keeps pumping to breathe.
5. **For all three:** long waves in depth with the nose following the slope; a bank into turns, more when
   fast; a path that bends no tighter than 2 body lengths; the mouth, the fins and the body wave as now.

**Check:** the tables of rules 2, 4 and 6; `swim-0..7.png` for each kind; eight pictures of one group of
Cladoselache veering, from above, 0.4 s apart (`veer-0..7.png`); `ways.mjs` and `bench.mjs`.

### S-2. As built (Claude, 2026-12-18)

- **The paths** are `SEA_WAYS` in `swimmers.js`: three for each kind, made by `seaWay` from a seed (a ring of
  waypoints, a closed spline, points at equal steps of its length), all in one table that the shader and the zoo
  read (`SEA_P`, `seaPath`, `seaAt`). The seeds were searched for the margins of this section; `ways.mjs` and
  `motion.mjs` check them. An animal's instance says which path, where along it at time 0, its pace and its
  direction. To share a path, give two animals the same path and different places along it, and to loners a
  height of their own over it (their last instance number), so they can pass each other.
- **One function says what an animal does at a time** (`cladoMove`, `ctenMove`, `stethMove`, in WGSL and again
  in JavaScript): the vertex shader draws from it, the zoo and the checks read its twin. `node tools/motion.mjs
  devonian` prints the tables of rules 2, 4 and 6 and says whether the two agree.
- **Time that runs for hours.** The scene time is a float. What grows with it (rounds of a path, beats of a tail,
  cycles of a veer or a strike) is counted by `seaTurns`, which loses nothing for four and a half hours, and the
  cycles have rates that are whole 4096ths of a second. Without it a tail shivered after half an hour.
- **Left out on purpose:** a Cladoselache does not strike while its group veers (the two together turned it on the
  spot).
- **Open:** animals do not give way to each other or to the driftwood. In an hour of scene time a shark passes
  through another animal or a log for a few seconds in all (the rings before did so most of the time).

## K. The small swimmers: schools that are alive (Mario, 2026-12-18)

Step 2 of `motion-plan.md`; its rules apply. Motion only. The numbers of animals stay.

**Now** (read on 2026-12-18, not run):

| | `kentuckia` | `concavicaris` | `goniatite` |
|---|---|---|---|
| How many, how long | 6 schools of 150, 8 to 12 cm | 8 swarms of 300, 4 to 7 cm | 4 groups of 40, shells 3 to 8 cm |
| Path of the group | a ring of 12 to 16 m radius | a ring of 9 to 13 m | a ring of 7 to 9 m |
| Depth | 6 to 13 m | 5 to 12 m | 5 to 10 m |
| In the group | a fixed place, drifting a little; a dart every 7 to 15 s | paddles beat in a wave; arms grab now and then | a jet every 2 to 3 s, the shell rocks |

All eighteen groups turn in circles centred within 35 m of the middle: from a distance each is a ring.

**What to build** (all numbers are estimates):

1. **The groups spread through the upper sea.** Each group follows a wandering closed path, made as `titanWay`
   makes them (at most three paths per kind, shared as in S1): 150 to 400 m long, within 120 m of the middle,
   3 to 20 m deep, never closer than 2 m to the surface or to driftwood.
2. **A school has a shape that lives** (`kentuckia`): it stretches into a band when it speeds up and bunches
   when it slows or turns; its outline changes slowly and never repeats within ten minutes. When it turns, a
   wave of turning runs through it from the front to the rear in 0.3 to 0.6 s. Fish at the edge move more than
   fish inside. The darts stay.
3. **A swarm is a loose cloud** (`concavicaris`): it drifts and changes its outline like smoke, thick in the
   middle and thin at the rim. Each animal swims in short spurts of a few paddle beats and sinks a little
   between them, heading its own way within the cloud. The grabbing arms stay.
4. **The goniatites wander up and down:** a group rises and sinks by a few metres over minutes. Each keeps its
   shell upright and wobbles a little about its heading; the jets stay as they are.
5. Every animal still has its own clocks, and nothing in a group moves in step.

**Check:** the tables of rules 2, 4 and 6; from 15 m, eight pictures 0.5 s apart of one school turning
(`school-0..7.png`) and of one swarm (`swarm-0..7.png`); a map from above of all paths of this step and of
section S in one picture (`paths.png`); `ways.mjs` and `bench.mjs`.

### K-2. As built (Claude, 2026-12-18)

| | `kentuckia` | `concavicaris` | `goniatite` |
|---|---|---|---|
| Path of the group | three paths, 266 to 319 m | three paths, 154 to 162 m | three paths, 196 to 239 m |
| One round | 10 to 13 minutes | 44 to 52 minutes | 33 to 35 minutes |
| Depth | 4.0 to 16.6 m | 6.9 to 17.0 m | 5.1 to 15.9 m |
| Speed | cruising 0.32 to 0.60 m/s, a dart up to 1.9 | 0 to 0.39 m/s, in spurts | 0.02 to 0.37 m/s, in jets |
| One beat | a tail beat, 0.13 to 0.20 s | a paddle beat, 0.44 to 0.67 s | a jet, 2.0 to 2.9 s |
| Farthest from the middle | 98 m | 76 m | 85 m |

- **The paths** are nine more rows of `SEA_WAYS` in `swimmers.js`, made by `seaWay`. Two schools share each path
  of the Kentuckia, half a round apart; the swarms and the goniatites share theirs a third or half a round apart.
  The seeds were searched so that the middle of a group keeps 2 m from every floating log, wherever on its ring
  the log is, and the whole group half a metre. **Because of the logs no path comes nearer to the surface than
  4 m**, though K allows 3. `ways.mjs` checks the 2 m (`qaClear` in the `ZOO` entry).
- **An instance** of the three kinds now says: which path, where on it the group's middle is at time 0, the
  seed of the animal, the pace of the group, the size of the animal and the seed of the group. What an animal
  does in its group comes from the two seeds.
- **One function per kind** says what an animal does at a time (`kentMove`, `ccMove`, `gonMove`, in WGSL and
  again in JavaScript), as in S-2. The place on the path is counted in whole points of the path and a rest, so a
  shell of 3 cm is placed to a hundredth of a millimetre after hours too (`seaPathG`).
- **The school** (rule 2 of K): a band 4.4 m long that stretches by up to a quarter with its pace (the pace
  swells on two clocks of 60 and 98 s). Its outline moves on three waves of 55 to 132 s, and since all rates are
  whole 4096ths of a second, nothing repeats before 68 minutes. It swerves to one side and back every 12 to 18 s; each turn runs from
  the first fish to the last in 0.3 to 0.6 s. A fish at the rim wanders four times as far as one inside. The
  darts stay, shorter than before (20 to 35 cm, were 25 to 60).
- **The swarm:** see `docs/research/devonian/concavicaris.md`, "How it moves". **The goniatites:** a group
  follows the rises and falls of its path: 6 to 8 m between its highest and its lowest place, a rise and a fall
  every five to eight minutes on top of one slow one in the whole round. Each shell stands upright, turns up to 12 degrees to either side of its heading on two slow
  clocks, and jets as before.
- **Choices where K left one:**
  - A fish that is ahead of its place is a moment further on the school's course, not pushed forward in space.
    So it turns with the course, and its speed follows its tail (rule 6: 13.4 % at the worst, the limit is 15).
  - "Bunches when it turns" is built small (8 % narrower and lower through a swerve): more of it made fish slide
    sideways against their tails.
  - The swarm drifts with slow billows of the water. Rule 6 is measured through that water for it (3.4 %).
  - For the goniatite the "beat" of rules 2 and 6 is its jet.
  - Sizes are now exactly what the instance says (8 to 12 cm, 4 to 7 cm, 3 to 8 cm).
- **The numbers** (`node tools/motion.mjs devonian`): all pass. Shader and twin agree to 0.00025 body lengths.
  Across 15 000 seams of the three kinds the largest step is 0.000007 body lengths and 0.002 degrees. No two
  animals of a group beat in step.
- **Beside this step:** the Dunkleosteus counts its rounds, glides and tail beats with `seaTurns` now. Before,
  its two smaller animals were just over the limit of rule 4 after 120 minutes (0.0012 body lengths, none at 30
  minutes); now 0.00008. The Titanichthys had no shiver at 30 or at 120 minutes (0.0004) and was left alone.
  The zoo lines of the three kinds and of the Dunkleosteus no longer allocate (`hypot` did).
- **Cost:** on the free card the fly-through takes 9.1 ms of GPU time on average (was 8.15), the slowest frame
  12.0 ms (was 11.3). The frame stays at 16.7 ms.
- **Open:** animals of a group do not give way to each other: two fish or two shrimps overlap now and then, as
  before. Groups do not give way to other groups or to the sharks, and the sharks do not hunt them. Rule 6 for
  the Kentuckia has little room (13.4 of 15 %).
