# Cladoselache: sources and numbers

Notes for `docs/briefs/cladoselache-build.md`. Read on 2026-11-19. TL is the total length, snout to the tip of the
upper lobe of the tail.

## Sources

| Short | Source | Read how |
|---|---|---|
| W | Wikipedia, "Cladoselache", https://en.wikipedia.org/wiki/Cladoselache | Page text, through a tool that returns text |
| H1938 | Harris 1938, "The dorsal spine of Cladoselache", Scientific Publications of the Cleveland Museum of Natural History 8(1), https://www.archive.org/download/scientificpublic81clev/scientificpublic81clev.pdf | Two passages in a search result; the plates not seen |
| SK | "Cladoselache skeletal.png", Wikimedia Commons, by EvolutionIncarnate, 2024, CC BY 4.0, https://commons.wikimedia.org/wiki/File:Cladoselache_skeletal.png. Its description: "skeletal reconstruction of cladoselache, a composite of C. fyleri & C. kepleri" | The picture itself, measured (see below). Not a paper: a careful drawing by one person |
| D1909 | Dean 1909, photographs of whole specimens of C. fyleri (AMNH 240 and 7527), public domain, https://commons.wikimedia.org/wiki/File:Cladoselache_fyleri_full_AMNH_specimens.png | Looked at, not measured: the fossils are flattened |
| ER | ReefQuest Centre for Shark Research, "Ancient Sharks", https://www.elasmo-research.org/education/evolution/ancient.htm | A summary, search result |
| FW | Fossil Wiki, "Cladoselache", https://fossil.fandom.com/wiki/Cladoselache | A summary, search result; used only for the material of the spine |

Not read: Maisey 2007, Bendix-Almgreen 1975, Tomita 2015, Klug and others 2023 (Maghriboselache).

## What they say, word for word

W:

- "It was similar in body shape to modern lamnid sharks"
- "The eyes and nasal capsules were large and shifted forwards."
- The eyes have more than 20 small plates of bone around them (paraphrase of the tool; the sentence was not given).
- "The gill slits were separated by muscular flaps packed with fibrous overlapping gill filaments." At least five pairs.
- "There are a pair of large pectoral fins behind the gills and low pelvic fins further back along the underside."
- "Cladoselache has two dorsal fins, with the first being larger and preceded by a stout, curved fin spine."
- "The caudal peduncle (tail) is tapered and keeled, ending at a crescent-shaped caudal fin."
- "Placoid scales (denticles) were present in Cladoselache, but they are tiny and bluntly conical structures"; larger
  denticles on the margins of the fins and near the lateral line.
- "The largest undisputed skeleton of Cladoselache was about 2.0 meters (6.6 feet) in length"
- "Cladoselache is considered to have been a fast-moving and fairly agile marine predator"
- "Some of the fish remains were found tail first within the stomach"
- "The teeth of Cladoselache were slender and smooth-edged, making them suitable for grasping, but not tearing or
  chewing."
- The mouth is terminal, as in the frilled shark (paraphrase of the tool).

H1938:

- The spine "was found in its natural position, almost perpendicular to the body surface of a large Cladoselache".
- "the spine is situated just in front of the anterior border of the pectoral fins."
- From `devonian-models.md` (not read again): about 8 cm high and almost as long, 8 mm thick, in an animal of over
  2 m; no buried root.

ER: "a mouth located at the front of the head (a mouth type called "terminal")"; keels on the tail stalk and a
crescent tail with the upper lobe about as large as the lower.

FW: "strong spines composed of dentine and enamel". Not checked against a paper.

## Read off the figure (SK)

Measured on screenshots of the 1280 px version, from the side and from above, the length from the snout to the tip of
the upper lobe 787 px. Heights from the side are given against the middle line of the trunk; one pixel is 0.0013 TL.

| What | Figure (TL) |
|---|---|
| Depth of the body | 0.089 at 0.10, 0.130 at 0.20, 0.15 at 0.30 to 0.40 (deepest), 0.127 at 0.50, 0.098 at 0.60, 0.067 at 0.70, 0.037 at 0.80; tail stalk 0.03 at 0.83 |
| Width from above | 0.10 at 0.05, 0.12 at 0.10, 0.14 at 0.20, 0.146 at 0.30 (widest), 0.14 at 0.40, 0.11 at 0.60, 0.096 at 0.70; with the keels 0.088 at 0.80 to 0.86 |
| Snout | blunt and rounded, the tip at the middle line |
| Mouth | at the front, the corner at 0.135, the line sloping down from the tip to the corner |
| Eye | the ring 0.032 across, centred at 0.07, a little above the line of the mouth |
| Gill region | 0.155 to 0.215 |
| Fin spine | its base 0.225 to 0.285, 0.045 to 0.05 above the back |
| First dorsal fin | base 0.285 to 0.385, apex at 0.355, 0.075 above the back, the rear edge steep |
| Second dorsal fin | 0.578 to 0.66, about 0.02 high, rounded |
| Pectoral fins | base 0.24 to 0.335 low on the flank; tip 0.20 from the middle line at 0.305; from the side 0.09 below the middle line |
| Pelvic fins | 0.565 to 0.64, low, three times as long as high |
| Keels | 0.78 to 0.89 on the tail stalk |
| Tail fin | upper tip at 1.0 and 0.17 above the middle line, lower tip at 0.973 and 0.10 below it, notch at 0.913 |

## For the modeller

- Length: the card says up to about 1.8 m and `world.js` gives 1.4 to 1.8 m. W gives about 2.0 m for the largest
  certain skeleton. Mario decides.
- Not known: the colour, the skin in life beyond the denticles, how the gills looked from outside, the soft tissue
  of the fins.
- SK is the only whole outline measured. It agrees with W in every point W names; it is still one person's drawing.

## How it moves (qa/devonian.md, section S, built 2026-12-18)

No source measures how a Cladoselache swam. What the game shows is an estimate from its build and from the living
sharks it is compared with, and every number is one:

- **Fast, and always swimming.** W: "a fast-moving and fairly agile marine predator", "similar in body shape to
  modern lamnid sharks", with a keeled tail stalk and a crescent tail. From that: 0.9 to 1.4 m/s when it cruises,
  one tail beat for every 0.6 body lengths, the mouth a little open (a shark that breathes by swimming, as the
  lamnids do: estimate).
- **In a loose group.** None of the sources read says whether it lived in groups: the group is the brief's
  (section S). Six animals, each drifting round a place of its own, 1 to 3 body lengths from the next.
- **The veer of the whole group** (every 23 to 81 s, 2.2 m to a side, 0.55 to 0.8 m/s faster for a few seconds, the
  front ones first) and **the strike of one animal** (2 m ahead in 1.3 s, then two swallows: W has fish swallowed
  whole, tail first) are made up to show a hunter. A strike that would begin during a veer is left out.
- **Where.** Three paths of 350 to 398 m, 6 to 24 m deep. The depths are the brief's.
