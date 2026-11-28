# Horn coral (Grewingkia canadensis)

Rebuilt 2026-11-28 after `docs/briefs/qa/ordovician.md`, section S3. Before it: a cone with ring bumps from one
even sine and eight three-sided sticks for tentacles.
Living model for the soft parts, which no fossil shows: a living solitary cup coral.

## Sources

Digital Atlas of Ordovician Life, "Grewingkia canadensis"
(https://www.ordovicianatlas.org/atlas/cnidaria/anthozoa/rugosa/streptelasmatidae/grewingkia/grewingkia-canadensis/):
"reaching lengths in excess of 13 cm", straight or slightly curved, strongly ringed, over 100 thin walls inside.
Checked when the kind was first built; not re-checked on 2026-11-28 (section S says so).

## The middle forms (step 1 of the recipe in `quality-gate.md`)

For a horn of 10 cm, these are the forms of 2 to 10 mm, and each of them is modelled:

1. the growth rings themselves, uneven in spacing and in strength, three stations of the mesh at every one;
2. the one or two rejuvenation collars, where the coral shrank and grew on from a narrower start;
3. the flattened underside it rests on, and the tip dug into the mud;
4. the rolled lip of the opening, which turns over and in;
5. the hollow of the calice with the low boss in the middle of its floor;
6. the domed fleshy disc with a low groove over every wall below it;
7. the raised lips of the slit mouth, and the dark gullet behind them;
8. the swollen base of every tentacle and its tapering tip.

## What is modelled (`standing_horncoral.js`)

- **The horn.** 7 to 13 cm long, the opening 1.1 to 1.6 cm across at the rim (0.155 to 0.205 of the length). Eight
  to thirteen growth rings, each with its own strength (0.3 to 1.25) and its own distance to the next (0.055 to
  0.135 of the length); where a ring is strong it may be a collar, after which the horn goes on 5 to 10 % narrower.
  The cross-section is a little oval, faintly ridged lengthwise (13 ridges) and flattened below.
- **How it lies** (S3). Over its first half the axis rises exactly as the horn's own radius does, so the underside
  is flat and rests on the ground all along it, sunk in by 0.18 to 0.35 of the opening radius; from a kink at 0.42
  to 0.62 of its length it curves up, so the opening looks up by about 25 degrees. A slight sideways swing with it.
  `world.js` only turns it about y and rolls it by ±0.3 rad about its own axis.
- **The soft parts** (all of them estimates; the living model decides them). A fleshy disc that begins under the
  lip and domes up over the opening; a slit mouth in the middle of it, with raised lips and a dark gullet; 36
  tentacles in two rows at the edge of the disc (19 outer, 17 inner: S3 asks for 30 to 40), each 1 to 2.6 cm long
  with its own tilt, curl and length, swollen at the base and tapering to a blunt tip.
- **Dead ones** (two in five): an empty cup, one broken across with its rim uneven and the hollow going on down
  the tube, and one with a crust of moss animals on it.
- **The surface** (material 4 in `look.js`): the aux says which part a place is. The stone in pale grey-brown,
  each horn a little different, darker and muddier towards the buried tip, the lip palest; deep shade in the
  calice; the soft parts in a warmer plain tone with no pattern, the tentacles paler towards their tips and with
  the sheen of something wet.
- **Motion** (`standSway` in `look.js`): the stone does not move at all, the tentacles lie over down the current
  and wave across it, each by its own place round the ring, up to about 3 mm at the tip.

## What stays an estimate

Every soft part (number, length, shape and motion of the tentacles, the disc, the mouth), the ring spacing and
strength, the collars, how deep it has settled, the pitch of the opening, the depth of the calice, the share of
dead ones, and every colour.

## Not modelled, and why

- **Over a hundred thin walls (septa) in the calice.** The cup is drawn with 26 sides on the dead ones: a hundred
  radial walls would need several hundred sides for the mesh to carry them at all. The dead cup has nine ridges in
  the mesh and the shader deepens the shade between them; the living one is covered by its disc, which carries a
  groove over every wall below it.
- **The tentacles pulling in all together for a few seconds** (S3). What stands is moved by `standSway`, which
  shifts a vertex sideways only and is not told which way the mouth lies, so a pull towards the mouth cannot be
  built there. Stage K of `ordovician-life.md` gives everything that stands one gust and names this motion
  ("the tentacles of the horn corals lie over and come back"): it belongs to that stage.
