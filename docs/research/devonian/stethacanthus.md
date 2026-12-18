# Stethacanthus: sources and numbers

Notes for `docs/briefs/stethacanthus-build.md`. Read on 2026-11-19. TL is the total length, snout to the tip of the
upper lobe of the tail.

## Sources

| Short | Source | Read how |
|---|---|---|
| W | Wikipedia, "Stethacanthus", https://en.wikipedia.org/wiki/Stethacanthus, and "Stethacanthidae", https://en.wikipedia.org/wiki/Stethacanthidae | Page text, through a tool that returns text; parts in search results |
| CS2001 | Coates and Sequeira 2001, "A new stethacanthid chondrichthyan from the lower Carboniferous of Bearsden, Scotland", Journal of Vertebrate Paleontology 21(3): 438-459, https://doi.org/10.1671/0272-4634(2001)021[0438:ANSCFT]2.0.CO;2 | The abstract, in search results. Akmonistion zangerli, the most complete stethacanthid |
| AP | "Akmonistion lateral profile.png", Wikimedia Commons, by SharkingAround, CC BY 4.0, https://commons.wikimedia.org/wiki/File:Akmonistion_lateral_profile.png. "Orthographic lateral profile of Akmonistion zangerli" | The picture itself, measured from the side. A life restoration by one person, not a paper. Its pattern of light spots is the artist's |

Not read: Lund 1985, Zangerl 1984, Maisey 2009 (only its abstract in a search result: the spine-brush complex is
"poorly documented" in the Stethacanthidae as to which animals carry it).

## What they say, word for word

W:

- "S. altonensis had length about 1.5 metres (4.9 ft), while S. productus reached 3 metres (9.8 ft)."
- "In many respects, it had a shark-like appearance."
- "The spine-brush complex occupies the same site as the first dorsal fin on other ratfish and contains a basal plate
  extending inside a usually posterior-pointing dorsal spine composed of trabecular dentine."
- "The complex itself is covered in up to nine rows of large denticles pointing anteriorly."
- "The dorsal side of the head has its own collection of denticles" ... "which point posteriorly."
- "The complex has been affirmed only in males, and only in those males that have reached sexual maturity."
- The pectoral fin whips: "These fin whips contain at least 22 axial cartilages and extended past the pelvic fins."
- "The males had claspers that were club-shaped at the distal ends and composed of non-prismatic globular calcified
  cartilage."
- The tail: "some had low angle heterocercal tails, some had tails approaching homocercal."
- The teeth: "each support a single large cusp and two pairs of smaller accessory cusps for a total of five cusps."
- "a broad supraorbital shelf, a short otico-occipital division, large orbits"
- "Therefore, Stethacanthus was probably a slow-moving shark." Also: "suggesting that Stethacanthus may have been a
  bottom-dweller."
- "Stethacanthidae": "The first associated skeletal remains, from the Mississippian of Montana and the Devonian and
  Mississippian of Ohio, were not described until a century later." The Cleveland Shale is not named.

CS2001 (abstract):

- "scalloped jaw margins for 6-7 tooth files along each ramus"
- "a pectoral-level, osteodentinous dorsal spine with an outer layer of acellular bone extending onto a
  brush-complex of up to 160% of neurocranial length"
- "a heterosquamous condition ranging from minute, button-shaped, flank scales to the extraordinarily long-crowned
  scales of the brush apex"
- "a sharply up-turned caudal axis associated with a broad hypochordal lobe"
- "The rudimentary mineralization of the axial skeleton and small size of the paired fins (relative to most
  neoselachian proportions) are contrasted with the massive, keel-like, spine and brush complex: Akmonistion zangerli
  was unsuited for sudden acceleration and sustained high-speed pursuit of prey."

## Read off the figure (AP)

Measured on a screenshot, the length from the snout to the tip of the upper lobe 755 px; one pixel 0.0013 TL. Heights
against the middle line of the trunk.

| What | Figure (TL) |
|---|---|
| Depth of the body | 0.10 at 0.15, 0.12 from 0.25 to 0.40 (deepest), 0.10 at 0.50, 0.07 at 0.60, 0.04 at 0.70, 0.033 at 0.80 |
| Snout | short and blunt, its tip at the middle line |
| Mouth | under the tip of the snout, the corner at 0.12 |
| Eye | about 0.03 across, centred at 0.064 at the height of the tip of the snout |
| Gill slits | five, close together, 0.195 to 0.225 |
| Spine-brush complex | a stalk leaning back from 0.19 to 0.29 on the back; its flat top 0.12 above the back, from 0.213 to 0.368, overhanging behind |
| Head denticles | a patch on top of the head, about 0.02 to 0.10 |
| Second dorsal fin | 0.481 to 0.552, 0.056 high, apex at 0.530, concave rear edge |
| Pectoral fins | base 0.243 to 0.29, low; the tip at 0.318, 0.10 below the middle line |
| Fin whips | from the pectoral fins back along the belly to 0.69 |
| Pelvic fins | 0.487 to 0.55, small and low |
| Anal fin | none drawn |
| Tail fin | upper tip at 0.996 and 0.177 above the middle line, lower tip at 0.971 and 0.121 below, the notch at 0.918 |

## For the modeller

- Length: the card says about 1 m, `world.js` 0.8 to 1.1 m. W gives about 1.5 m for S. altonensis. Mario decides.
- Whether Stethacanthus lived in the Cleveland Shale: W names stethacanthid skeletons from the Devonian of Ohio, but
  not the Cleveland Shale. Not checked.
- Not known: the colour; the width of the body and of the brush (no view from above); what the females and young had
  in place of the brush; how fast it swam.

## How it moves (qa/devonian.md, section S, built 2026-12-18)

No source measures how a Stethacanthus swam. What the game shows is an estimate, and every number is one:

- **Slow.** W: "probably a slow-moving shark"; CS2001, of its relative Akmonistion: "unsuited for sudden
  acceleration and sustained high-speed pursuit of prey". From that: 0.15 to 0.45 m/s on long slow swells, never still, one tail beat for every 0.7 body lengths,
  no strike and no sprint.
- **It pumps to breathe:** a small opening of the mouth every 2 to 3 s. An estimate from living slow sharks, which
  do not breathe by swimming alone.
- **Where.** Three winding paths of 207 to 213 m, 11 to 27 m deep, two or three animals on each, far apart and each
  at a height of its own. W: it "may have been a bottom-dweller"; the brief keeps everything alive in the upper
  30 m, so that is not shown.
