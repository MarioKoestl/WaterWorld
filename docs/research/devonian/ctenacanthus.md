# Ctenacanthus: sources and numbers

Notes for `docs/briefs/ctenacanthus-build.md`. Read on 2026-11-19. TL is the total length, snout to the tip of the
upper lobe of the tail.

## Sources

| Short | Source | Read how |
|---|---|---|
| OK | Oceans of Kansas, "Ctenacanthus", https://oceansofkansas.com/Ctenacanth.html, with quotes of Zangerl 1981 (Handbook of Paleoichthyology 3A) and an account of a whole ctenacanth from the Permian of Texas | Page text, through a tool that returns text |
| Z1981 | Zangerl 1981, as quoted on OK | Only those quotes |
| KGS | Kentucky Geological Survey, "Fossil of the month: Ctenacanthus", https://www.uky.edu/KGS/fossils/fossil-month-cten.php | Page text, through a tool |
| GQ | "Ctenacanthus concinnus.png", Wikimedia Commons, by Gasmasque, CC BY 4.0, https://commons.wikimedia.org/wiki/File:Ctenacanthus_concinnus.png | The picture itself, measured from the side. Its description: "A life reconstruction of the Devonian fish Ctenacanthus concinnus, based on preserved cranial material, pectoral fins and fin spines. Reconstruction of the pectoral fins in based on that in Dean (1909) and reconstruction of the jaws and skull on Hodnett et al. (2021). Ctenacanthus clarki is a synonym of C. concinnus" |

Not read: Maisey 1981, 1982, 1984; Dean 1909; Hodnett and others 2021; Ginter 2010 (teeth of the ctenacanths of the
Cleveland Shale).

## What they say, word for word

Z1981 (on OK):

- "The Paleozoic members of this group are readily identified as having two dorsal fins, each preceded by a basically
  neo-selachian finspine whose apical end protrudes beyond the epidermis"
- "One anal fin is present."
- "The shape of the body is fusiform."
- "The radials of the paired fins and the ventral lobe of the caudal fin are usually undivided transversally"
- The skin is armoured with placoid denticles (paraphrase of the tool).

OK:

- "Ctenacanthid spines were sub-cylindrical and pointed."
- "The fin spines are distinctively ornamented with thin rows of dentine-like material."
- The whole ctenacanth from Texas: "an estimated length of 1.6 m (5 ft) is obtained"; its spines "the anterior 37%
  longer than the posterior one (26 vs. 19 cm)".

KGS:

- The partial body from the Cleveland Shale preserves "leathery skin (shagreen), jaws, teeth, and pectoral fins and a
  partial impression of a fin spine" (after Maisey 1984).
- "Whole spines are 4 to 7 inches (10 to 18 cm) in length"
- "Spines are ornamented with narrow, closely spaced, longitudinal (oriented along the long axis) ridges or ribs."
  Many also carry tiny bumps.
- The sharks were "likely less than six feet long".
- "Ctenacanthus had a shark-like body with two dorsal (upper) fins."

## Read off the figure (GQ)

Measured on a screenshot, the length from the snout to the tip of the upper lobe 767 px; one pixel 0.0013 TL. Heights
against the middle line of the trunk.

| What | Figure (TL) |
|---|---|
| Depth of the body | 0.104 at 0.10, 0.14 at 0.20, 0.16 from 0.30 to 0.40 (deepest), 0.13 at 0.50, 0.09 at 0.60, 0.07 at 0.70, 0.033 at 0.78 |
| Snout | short and rounded, the mouth under it |
| Mouth | the corner at about 0.12 |
| Eye | about 0.016 across, at 0.063 |
| Gill slits | five, 0.17 to 0.21 at their top, slanting back towards the belly |
| First dorsal fin | 0.265 to 0.40, its apex 0.09 above the back; its spine from 0.262, the tip free at 0.36 |
| Second dorsal fin | 0.51 to 0.646, as tall; its spine from 0.528, the tip at 0.63 |
| Pectoral fins | large and broad, base 0.228 to 0.37, the tip at 0.31, 0.14 below the middle line |
| Pelvic fins | 0.50 to 0.585, the tip 0.09 below the middle line |
| Anal fin | 0.70 to 0.772 |
| Tail fin | the upper lobe long and narrow, its tip at 0.998 and 0.163 above the middle line; the lower lobe small, its tip at 0.898 and 0.095 below; the notch at 0.846 |

GQ also draws a slender fin under the belly between the pelvic and the anal fin (0.60 to 0.66). No source names it;
it is left out.

## For the modeller

- Length: the card says about 1.8 m, `world.js` 1.4 to 1.8 m. KGS: likely less than six feet; OK: a whole ctenacanth
  of 1.6 m. `devonian-models.md` names an abstract of 2025 with 4.1 m for C. concinnus: not found again, not checked.
- Not known: the colour, the widths (no view from above), the teeth in detail, how it swam and hunted.

## How it moves (qa/devonian.md, section S, built 2026-12-18)

No source measures how a Ctenacanthus swam. What the game shows is an estimate, and every number is one:

- **A steady cruiser.** A sturdy body with two spined dorsal fins: long straight stretches and wide turns, 0.5 to
  0.8 m/s as before, one tail beat for every 0.7 body lengths.
- **The glide** (every 15 to 40 s, 1.5 to 3 s without a beat, the body straight, the pectoral fins trimming, a fifth
  of its speed lost and made up with harder beats) is taken from living sharks of this build, which beat and coast
  in turns. Nothing in the fossils says it.
- **The surge** (4 m forward every 60 to 120 s, with a snap of the jaws) stays as it was. An estimate too: how it
  hunted is not known (see above).
- **Where.** Three paths of 305 to 343 m, 9 to 29 m deep, two animals on each, half a round apart, one a metre
  above the path and one a metre below it.
