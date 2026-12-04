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
