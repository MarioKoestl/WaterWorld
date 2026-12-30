# Brief: the Silurian world

Reefs, sea scorpions and the first green shore. The player dives about 425 million years back, to a warm lagoon
behind a reef in what is now Estonia. Sea scorpions paddle through milky water, small fish in armour grub in the
mud, and at the edge of the lagoon the first plants with stems stand on bare land.

- **Asked for by:** Mario, 2026-11-16.
- **Needs:** `eras.md` (done). `scale.md` for the size picture and for the close camera, which this world asks for.
- **Result:** `silurian.html`, chosen from the timeline in the title menu.

Read `CLAUDE.md`, then `era-common.md`: stages, rules, acceptance criteria, verification and how to treat facts are
there. This brief says what this world is.

## How to work (version 3, 2026-12-28)

**`silurian-plan.md` says how this world is built:** seven steps, one session each, for Fable in Claude Code,
with the rules that the Ordovician, the Devonian and the Cambrian taught. Where that plan and this brief
differ, the plan wins: the size of the sea, the numbers of animals, the rules L5 and L6 of "The look", the
gate, and where to start from (a copy of `source/eras/ordovician/`, not of the Cambrian).

What this brief still decides: the place, the atmosphere, the ten exhibits and their shapes, the look, the
build notes, the texts and the sources. Since version 1 the facts were checked (see "Sources"; some numbers
changed).

- **A source that cannot be opened:** say so in the notes and mark the figure as estimate. Never invent a
  measurement, a quotation or a colour.
- **Notes for each kind** in `docs/research/silurian/<id>.md`, from the sources named in "Build notes": what
  they print, what you measured on which figure, what stays an estimate.

## The place

The Silurian lasted from 443.1 to 419.62 million years ago. The world shows one moment late in it, about 425 million
years ago, and one place: a lagoon of the Palaeobaltic Sea in the tropics, on what is now the island of Saaremaa in
Estonia. A belt of reefs lay between the lagoon and the open sea. The lagoon was quiet, shallow and warm. Its lime
mud kept sea scorpions and whole shoals of small fish.

## What is special about the Silurian, and where the world shows it

| Special feature | Where the player meets it |
|---|---|
| Life recovers after the great dying at the end of the Ordovician | the full reef; the menu text |
| Great reefs built by corals and sponges | the reef belt: chain corals, honeycomb corals, stromatoporoids |
| The great age of the sea scorpions | Eurypterus in numbers, the large Erettopterus |
| Fish in armour, most still without jaws | Tremataspis, the shoals of Phlebolepis |
| Jaws appear: the first fish that can bite | the menu text; the card of Tremataspis |
| Plants with stems take the land, and the first animals follow | the shore |

## Decisions

| Decision | By |
|---|---|
| One real place and time: the lagoon and reef of Saaremaa, about 425 million years ago | Claude |
| The shore with its plants is an exhibit, seen from the water | Claude |
| A low, golden sun, so that this lagoon does not look like the midday sea of the Ordovician | Claude |
| The list of the ten | Claude |
| Reef builders at the sizes of the source: domes up to 0.3 m, honeycomb corals up to 0.25 m | Claude, 2026-11-23 |

The decisions marked Claude are defaults. Mario can change them; ask before building something else.

## Atmosphere

The mood to aim for: late afternoon in a still, milky lagoon. Low golden light, long soft shafts, pale mud. Beyond
the reef the water turns deep blue.

| | World of today | Silurian |
|---|---|---|
| Water | clear blue | in the lagoon milky turquoise, beyond the reef clear and blue |
| How far one sees | far | about 20 m in the lagoon, 50 m outside |
| Surface | visible from below, with waves | very near in the lagoon, which is 1 to 6 m deep. Almost flat |
| Sunlight | strong, sharp shafts, bright flecks | low and golden, from one side. Long slanting shafts, long shadows |
| Drifting particles | a few | fine lime mud in the lagoon, stirred up where something walks |
| Ground | rock and sand, strong colours | white and cream lime mud in the lagoon, the reef in ochre, rust and grey-green |
| Sound | rumble, surface wash, chimes, whale calls | quiet lapping, distant surf on the reef. No calls |

## Sea floor

- **The lagoon.** Half of the world: a flat floor of pale mud, 1 to 6 m deep, with shallow hollows.
- **The reef belt.** A ridge of stone that rises from the lagoon floor to just under the surface, cut by a few
  channels. It is built by the reef exhibits below.
- **The fore reef.** Outside the ridge the floor slopes down to about 25 m, with sea lilies and blocks of reef
  stone, and runs out into blue haze.
- **The shore.** On the far side of the lagoon the floor rises out of the water: low, bare, pale rock and mud
  flats. It is the edge of the world on that side.
- **Not here:** seaweed forests, large fish, anything that looks like a modern reef fish.

## The ten exhibits

Sizes in metres, one unit is one metre. Most animals of the lagoon are small: this world asks for the close camera
of `scale.md`.

| Id | What | Size | Shape | Movement | Where and how many |
|---|---|---|---|---|---|
| `eurypterus` | the sea scorpion Eurypterus | 0.13 to 0.23 | a flat head shield with two eyes, a body of twelve segments that narrows to a tail spike, walking legs, one pair of legs widened into paddles | rows with the paddles, walks on the mud | about 80, in the lagoon |
| `erettopterus` | the large sea scorpion Erettopterus | about 0.9 | larger and slimmer, with two long arms ending in toothed claws, short paddles, big eyes at the front corners of the head, a tail that ends in a flat two-lobed fin | swims in the open water of the channels | 4 |
| `tremataspis` | the armoured fish Tremataspis | about 0.1, of which the shield 0.035 to 0.04 | a smooth, oval shield of bone over the head, two eyes close together on top, a scaly tail, no jaws, no paired fins | wriggles along the floor, rests on the mud | about 50 |
| `phlebolepis` | the scale fish Phlebolepis | about 0.07 | a small flat-headed fish, covered all over in tiny scales, with a forked tail | swims in dense shoals | 3 shoals of about 200 |
| `halysites` | chain coral | colonies 0.06 to 0.105 | upright tubes joined side by side into walls; from above a net of chains | small polyps | hundreds, on the reef |
| `favosites` | honeycomb coral | 0.1 to 0.25 | domes and lumps whose surface is a honeycomb | small polyps | hundreds, on the reef |
| `stromatoporoid` | stromatoporoids | 0.1 to 0.3 across | layered domes and thick crusts with a knobbly surface | none | the body of the reef |
| `crinoid` | sea lilies | 0.3 to 0.55 high (an estimate) | a stalk with a crown of feathery arms | sway | meadows on the fore reef |
| `orthocone` | straight-shelled cephalopods | 0.2 to 0.6 | a straight cone with a head and arms at the wide end | swim in the channels and outside | about 20 |
| `shore` | the first green shore | plants a few centimetres high, no `size` | seen through the surface and at the waterline: thin, leafless, forked stems with a small knob at each tip, in low patches on bare ground | sway in the wind | the land side of the lagoon, as a backdrop |

Order of work, easiest first: the reef builders, the sea lilies, the shore, then the swimmers (`phlebolepis`,
`orthocone`, `erettopterus`), then what walks and wriggles (`eurypterus`, `tremataspis`).

What the engine already offers: scattering in masses, swarms, walkers and standing kinds of `cambrian`. New: land
seen from the water. The plane above the world (`above` in the era's `AIR`) shows the sky; the plants stand where
the floor comes out of the water.

## The look: rules from the Cambrian and the Devonian

Mario accepted the rebuilt trilobite of the Cambrian ("exactly like this") and rejected the fish of the Devonian as
plastic and as cartoon. What made the difference:

- **L1. Form at three sizes.** The outline; forms of a few percent of the body in the mesh (ribs, steps between
  segments, lobes, spines, the cups of a coral); fine relief in the shader. Outline plus painted lines looks like a
  toy.
- **L2. Contrast belongs to light and shadow.** Detail of middle size is quiet. No noise that draws closed cells,
  except where the fossil has them: the honeycomb of Favosites, the chains of Halysites, the scales of the fish.
  There they are relief (walls that stand up, cups that sink), not outlines.
- **L3. No drawn dark line of one width.** A joint, a suture, a growth line is a step or a groove, shaded by the light.
- **L4. Nothing shines under water.** Shell, armour, stone and skin are matte, with a faint broad sheen at most.
- **L5. Colour only from a source.** No colour of any animal of this world was found in a source. Everything gets
  the plain colour of its material (armour of sea scorpions: browns; bone and scales: greys and browns; reef stone as
  in "Atmosphere"), with low saturation, and no card says anything about it. Each kind still has its own colour
  family. The brown of the fossil skins of Saaremaa is the colour of the fossil, not of the living animal.
- **L6. Eyes are small and dark,** never the brightest thing on an animal.
- **L7. Colour follows relief:** hollows darker and dirtier, edges and tops worn paler.
- **L8. Individuals differ** in size, tone, wear and pose, from their seed.
- **L9. Motion.** What was soft bends and lags (arms of sea lilies, the tail of a fish, plants in the wind). What
  was stiff does not bend (shells, shields). Nothing repeats exactly.
- **L10. The dead belong here.** Shed skins of sea scorpions on the mud (the fossils of Saaremaa are mostly such
  skins: estimate), broken coral, loose discs of sea lilies on the fore reef.

## Build notes

| Id | Start from | Vertices each (guide) |
|---|---|---|
| `halysites`, `favosites`, `stromatoporoid` | a standing kind of `cambrian` (`standing.js`) | 500 to 3,000 |
| `crinoid` | the sea lily of `ordovician` if it is built, else the one in `meshDriftwood` (`devonian`) | 1,500 |
| `shore` | the leaves of the engine (`pal`, `types` in `LOOK`) | few |
| `phlebolepis` | `meshKentuckia` (`devonian`): a small fish in shoals | 1,500 |
| `orthocone` | `orthocones` of `ordovician` if built, else `meshGoniatite` (`devonian`) for head and arms | 1,500 |
| `erettopterus`, `eurypterus` | `megalograptus` of `ordovician` if built, else the walker code of `TRILO` (`cambrian`) | 12,000 and 4,000 |
| `tremataspis` | `astraspis` of `ordovician` if built, else `meshMetaspriggina` (`cambrian`) | 3,000 |

- **The reef is a bank of small builders.** In the one reef bed of Saaremaa that was read about (Katri, Ludlow) no
  stromatoporoid is wider than about 30 cm and no honeycomb coral wider than about 25 cm. The ridge of "Sea floor"
  is therefore stone (`FLOOR`) covered edge to edge with thousands of low domes, crusts and coral heads, with rubble
  between them. No single giant heads.
- **`stromatoporoid`.** Low to high domes and flat crusts up to 0.3 m, layered, knobbly.
- **`favosites`.** Favosites forbesi: bulbs and high domes up to 0.25 m, the surface a honeycomb (L2). Size of the
  cells: not verified.
- **`halysites`.** Known from Saaremaa (Halysites senior), in older beds than the fish. Shape and size: not verified;
  find a museum page or a paper with a scale before modelling.
- **`crinoid`.** Sea lily remains surround the reefs of neighbouring Gotland. Genera and heights: not verified.
- **`shore`.** Cooksonia: bare forked stems 0.25 to 1.5 mm thick with a small round knob at each tip, some
  centimetres high. Not reported from Saaremaa in what was read: the shore shows what grew on Silurian shores
  elsewhere. Whether the stems themselves were green is debated (Boyce, "How green was Cooksonia?", not read): make
  the green a low mat on the ground with the thin stems standing in it, and keep the card as it is until checked.
- **`phlebolepis`.** 7 cm. Its body form is disputed. Use Wilson and Märss 2012, "Anatomy of the Silurian thelodont
  Phlebolepis elegans Pander" (Estonian Journal of Earth Sciences 61 (4), 261 to 276, open access) and nothing
  older; take outline, fins and tail from its figures.
- **`orthocone`.** As in the Ordovician: a straight smooth cone. No colour found for a Silurian one of this region:
  plain shell. Soft parts are not known: a plain head with a few arms, estimate.
- **`erettopterus`.** Erettopterus osiliensis, 0.9 m, first found on Saaremaa. Long arms with claws that carry
  small curved teeth; short swimming legs; the tail ends in a flat plate of two lobes. Sharp eyes. Outline and
  proportions from the restoration and fossil figures in Wikipedia, "Erettopterus" (measure, do not copy).
- **`eurypterus`.** Eurypterus tetragonophthalmus, 13 to 23 cm. The fossils of Saaremaa keep the skin itself, so
  drawings of every part exist: use the dorsal and ventral plates in Wikipedia, "Eurypterus" (Nieszkowski 1858,
  Holm). Count segments and legs there, not from this brief.
- **`tremataspis`.** 10 cm. The shield is long and rounded and covers the whole front of the body, with no place
  for paired fins; the shield of Tr. schmidti is 30 to 35 mm long. Thought to have burrowed in the mud.

## Texts

For the zoo file of this era. All of them were checked against a source by 2026-12-29 (step 7 of the plan); these are
the texts as they are in `source/eras/silurian/zoo.js`, where the sources stand above each entry and what was changed.
The shore comes with step 8 (its facts are checked too, see "Sources").

```js
// Zoo texts of the Silurian. name, sub and text are shown as they are, facts are [label, value] rows.
const ZOO = {
  eurypterus: {
    name: 'Sea scorpion', sub: 'Eurypterus tetragonophthalmus · the best known of all', size: 0.23,
    facts: [['Length', '13 to 23 cm'], ['Swims with', 'two legs shaped like paddles'], ['Of all sea scorpion fossils', 'probably over 95 %']],
    text: 'Not a scorpion, but a relative of scorpions, spiders and horseshoe crabs. It walked on the mud and rowed through the water with a pair of legs shaped like paddles. No sea scorpion is known better: probably more than 95 of every 100 sea scorpion fossils ever found belong to this one genus.',
  },
  erettopterus: {
    name: 'Giant sea scorpion', sub: 'Erettopterus · a hunter with claws', size: 0.9,
    facts: [['Length', 'about 90 cm'], ['Catches prey with', 'two long clawed arms'], ['Largest relatives', 'more than 2 m']],
    text: 'The large hunter of this lagoon. Its relatives are the largest arthropods that ever lived: some of them grew longer than a man. It caught its prey with a pair of long arms that end in toothed claws, and steered with a flat tail. Its large eyes sit at the front corners of its head.',
  },
  tremataspis: {
    name: 'Tremataspis', sub: 'Tremataspis · a fish in a shield of bone', size: 0.1,
    facts: [['Length', 'about 10 cm'], ['Head shield', '3.5 to 4 cm'], ['Jaws', 'none']],
    text: 'A fish with its head in a box of bone, eyes on top, mouth below, and no jaws. It probably fed on what lay in the mud, and it may have dug itself in. Elsewhere other fish already had jaws: the oldest of them found whole are from the Silurian.',
  },
  phlebolepis: {
    name: 'Phlebolepis', sub: 'Phlebolepis elegans · a small fish without jaws', size: 0.07,
    facts: [['Length', 'about 7 cm'], ['Skin', 'tiny scales all over'], ['Lives', 'in shoals']],
    text: 'Fish this old are usually found as loose scales. Here a whole shoal was found together. It was caught at low tide in a hollow of this lagoon, where the warm, still water ran out of oxygen. Fine lime mud covered the fish before they fell apart.',
  },
  halysites: {
    name: 'Chain coral', sub: 'Halysites senior · a tabulate coral', size: 0.105,
    facts: [['Colony', 'up to about 10 cm'], ['Seen from above', 'like a chain'], ['Each link', 'a tube about 2 mm long']],
    text: 'Each link of the chain is a tube, and in each tube sat one small polyp. The chains wind and meet, and lime mud settles in the spaces between them. Many of these corals grew on top of stromatoporoids. Together with them and the honeycomb corals they build this reef.',
  },
  favosites: {
    name: 'Honeycomb coral', sub: 'Favosites forbesi · a tabulate coral', size: 0.25,
    facts: [['Colony', 'up to about 25 cm'], ['Each cell', '1 to 2 mm wide'], ['Lived', 'for more than 150 million years']],
    text: 'Tubes packed side by side without a gap, like a honeycomb: bees build like this, and so did this coral, long before there were bees. Every cell held one polyp. Small holes in the walls joined each to its neighbours, so the whole colony could probably share what one of them caught.',
  },
  stromatoporoid: {
    name: 'Stromatoporoids', sub: 'sponges that build stone', size: 0.3,
    facts: [['Width', 'domes up to about 30 cm'], ['What they are', 'sponges with a stony skeleton'], ['The living animal', 'a film a few millimetres thick']],
    text: 'The knobbly domes and crusts all over this reef are sponges. Unlike the soft sponges you know, they laid down a skeleton of stone, layer on layer, and lived only in a thin film on top of it. Storms rolled many of them over, and others grew on top of them.',
  },
  crinoid: {
    name: 'Sea lilies', sub: 'Eucalyptocrinites · animals, not flowers', size: 0.55,
    facts: [['Height', 'about 30 to 55 cm (an estimate)'], ['Relatives', 'starfish and sea urchins'], ['Stalk', 'a stack of small stone discs']],
    text: 'On the seaward side of the reef the current brings food, and the sea lilies stand in it with open arms. When one dies, its stalk falls apart into hundreds of small discs. In many places they piled up into thick beds of rock made of almost nothing else.',
  },
  orthocone: {
    name: 'Straight-shelled cephalopods', sub: 'relatives of squid and nautilus', size: 0.6,
    facts: [['Shell', '20 to 60 cm (an estimate)'], ['Longest of the Silurian', 'almost 2 m'], ['Moved by', 'squirting water']],
    text: 'A straight shell with a head and arms at its wide end: these are relatives of squid and nautilus. The shell is a row of chambers whose gas carries the animal, and a jet of water drives it along, the tip first. Soft parts are almost never preserved. One find of this age shows ten arms, two of them longer.',
  },
  shore: {
    name: 'The green shore', sub: 'the first plants with stems',
    facts: [['Height', 'a few centimetres'], ['Leaves, roots, flowers', 'none'], ['With them', 'the first animals on land']],
    text: 'Look up through the surface: there is green at the edge of the water. The first plants with stiff stems and with pipes for water inside have come ashore. They are thin forked stalks a few centimetres high, without leaves or roots. Small relatives of millipedes and spiders follow them onto land.',
  },
};
```

The sentences for the title menu:

> **Silurian · 443 to 420 million years ago.** After an ice age and a great dying, the seas fill again. Corals and
> sponges build great reefs. Sea scorpions hunt in shallow water, some of them longer than a man. Fish with jaws
> begin to spread. And on the shore stand the first plants with pipes for water in their stems. You dive about 425
> million years back, to a lagoon in what is now Estonia.

## Sources

Quotations are word for word from the page named. Everything else in this brief is Claude's wording or conclusion.

**Checked on 2026-11-16:**

- **Dates.** International Chronostratigraphic Chart v2024/12
  (https://stratigraphy.org/ICSchart/ChronostratChart2024-12.pdf): 443.1 and 419.62.
- **Place** and `phlebolepis`: Märss, Perens and Klaos, Proceedings of the Estonian Academy of Sciences, Geology
  2003 (https://kirj.ee/wp-content/plugins/kirj/pub/geol-3-2003-239-265_20211023231351.pdf): the fish bed of
  Himmiste on Saaremaa formed in a lagoon of the Palaeobaltic Sea in the tropics, in the late Silurian (Ludlow),
  behind the reef belt towards the land; a shoal of Phlebolepis elegans died in a shallow hollow at low tide,
  probably from lack of oxygen, and was covered quickly by mud.
- `eurypterus`: Wikipedia, "Eurypterus" (https://en.wikipedia.org/wiki/Eurypterus): the best studied sea scorpion,
  probably more than 95 % of all known sea scorpion specimens; the species from Saaremaa is E. tetragonophthalmus.
- `tremataspis`: Luha, "Uusi ostrakoderme Saaremaa Eurypterus-lademest", University of Tartu
  (https://dspace.ut.ee/bitstreams/abfe06c8-45fb-4370-b014-6054c8780aa5/download): shield of Tr. schmidti 30 to
  35 mm long.

**Checked on 2026-11-23:**

- `eurypterus`: Wikipedia, "Eurypterus", opening paragraph: "averaged at about 13 to 23 cm". Same article: the
  specimens from Estonia often keep the skin of the animal itself. (For the species of Saaremaa alone no size was
  found; the card gives the size of the genus.)
- `erettopterus`: Wikipedia, "Erettopterus" (https://en.wikipedia.org/wiki/Erettopterus), opening paragraph: "the
  largest species of Erettopterus, E. osiliensis, reached 90 cm"; a tail plate of two lobes; long claws with small
  curved teeth; short swimming legs; sharp sight. Geoscience literature of Estonia, reference 50210
  (https://kirjandus.geoloogia.info/en/reference/50210): "previously known only from Saaremaa, Estonia".
  Wikipedia, "Pterygotidae" (https://en.wikipedia.org/wiki/Pterygotidae): the family holds the largest arthropods
  known, some "exceeding 2 metres".
- `tremataspis`: Wikipedia, "Tremataspis": "about 10 centimetres"; a long rounded shield over the whole front of the
  body; thought to have burrowed.
- `phlebolepis`: Wikipedia, "Phlebolepis": "average-sized for a thelodont, 7 cm long". Wilson and Märss 2012,
  abstract (https://doaj.org/article/7f6c94ce2dbc4072bc3654bb19166a52): "experts seldom agree about its probable
  body form".
- `stromatoporoid`, `favosites`: Kershaw and Mõtus 2016, "Palaeoecology of corals and stromatoporoids in a late
  Silurian biostrome in Estonia", Acta Palaeontologica Polonica 61 (1), abstract
  (https://app.pan.pl/archive/published/app61/app000942014.pdf): Favosites forbesi "bulbous to high domical up to
  ca. 25 cm wide"; stromatoporoid domes up to about 30 cm; the bed at Katri on Saaremaa, middle Ludlow.
- **Reefs of stromatoporoids, with sea lilies.** Hess and Simms, "Silurian of Gotland, Sweden", in "Fossil
  Crinoids" (Cambridge, summary): reefs "predominantly composed of stromatoporoids", surrounded by beds made
  largely of sea lily remains. This is Gotland, the neighbouring island, not Saaremaa.
- `halysites`: Mõtus 2003, "A small tabulate coral assemblage from the Wenlock of Saaremaa (Estonia)"
  (https://opac.geologie.ac.at/ais312/dokumente/Ber_Inst_Geol_Pal_Univ_Graz_07_072.pdf): Halysites senior occurs
  on Saaremaa, in beds of Wenlock age (older than the fish bed).
- `shore`: Wikipedia, "Cooksonia" (https://en.wikipedia.org/wiki/Cooksonia): "The earliest Cooksonia date from the
  middle of the Silurian"; the oldest known plant with a stem with pipes for water; most type specimens from
  Britain. Lack and Evans, "Early evolution of vascular plants" (abstract, taylorfrancis.com): "photosynthetic stems
  but no leaves or roots". Stem widths of 0.25 to 1.5 mm: Banks, "The early history of land plants" (scan at
  archive.org, biostor-165032).

**Checked on 2026-12-28 and 2026-12-29** (steps 2 to 7 of the plan). This was the list "Not checked yet". What each page
says word for word, and every figure a body was built from, is in `docs/research/silurian/<id>.md`:

- **The moment.** Männik, Meidla and Hints 2026, "An updated correlation of the Silurian strata in Estonia"
  (https://doi.org/10.3176/earth.2026.02): the fish bed of Himmiste is "of late Gorstian age". The Gorstian ended 425.0
  million years ago, give or take 1.5 (International Chronostratigraphic Chart v2024/12). The common sea scorpion
  (Rootsiküla beds) and the chain corals (Liiva, Wenlock) are older than that, the sea lilies of Kaugatuma younger. The
  world puts them together; no card says that they lived at one moment.
- `eurypterus`: twelve segments and "two broad paddle-like legs used for swimming" (Wikipedia, "Eurypterus"). It rowed:
  Selden 1981 (abstract), on the species of Saaremaa, "by means of a rowing action of the posterior limb pair". Plotnick
  1985 (abstract) has the other view, paddles as wings under water.
- `erettopterus`: its eyes sit in the front margin of the carapace, large and oval (Wikipedia, "Erettopterus").
- `tremataspis`: mouth on the underside, probably fed on what lay in the sediment (Wikipedia, "Osteostraci"); eyes on top
  (Patten 1902, fig. 2); shield 35 to 40 mm (Robertson 1938, on the species of Himmiste). Fish with jaws: Zhu and others
  2022 (https://www.nature.com/articles/s41586-022-05136-8, abstract), the oldest whole ones, early Silurian of China.
- `phlebolepis`: Wilson and Märss 2012, read in full
  (https://kirj.ee/public/Estonian_Journal_of_Earth_Sciences/2012/issue_4/earth-2012-4-261-276.pdf): about 7 cm, scales
  all over, the tail as built.
- `halysites`: Mõtus 2006 (https://kirj.ee/public/va_ge/geo-2006-1-2.pdf): four colonies of Halysites senior from Liiva on
  Saaremaa, 6 to 10.5 cm wide and 2 to 6 cm high, tubes 1.8 to 2.2 mm long. The brief had 20 to 50 cm.
- `favosites`: cells of 0.6 to 2.4 mm with four to seven sides and pores in the walls (Stel 1978); the genus lived for about
  190 million years (Wikipedia, "Favosites"). The brief had "a few millimetres" and "tubes with six sides".
- `crinoid`: the most common one of Estonia is Eucalyptocrinites, crowns of 22 to 60 mm
  (https://www.app.pan.pl/archive/published/app57/app20100094.pdf). No whole stalk is known from here: the height is an
  estimate, and the card says so.
- `orthocone`: chambers with gas and a jet of water (Sam Noble Museum,
  https://samnoblemuseum.ou.edu/common-fossils-of-oklahoma/invertebrate-fossils/cephalopods/); the longest straight shells of
  the Silurian almost 2 m (Klug and others 2025, https://doi.org/10.1038/s41598-025-13940-1); ten arms, two of them long, on
  a shell of the Ludlow of Bolivia (Mehl 1984, https://link.springer.com/article/10.1007/BF02986061, abstract). No measured
  shell from Saaremaa was found: 20 to 60 cm is an estimate, and the card says so.
- `shore` (for step 8): Cooksonia was "a few centimetres tall", from the Wenlock on, and holds the oldest plants known with
  pipes for water in the stem (Wikipedia, "Cooksonia"). Whether its stems were green is open: Boyce 2008
  (https://www.cambridge.org/core/journals/paleobiology/article/how-green-was-cooksonia-the-importance-of-size-in-understanding-the-early-evolution-of-physiology-in-the-vascular-plant-lineage/477AC4DD45CF71F21AEF21A6C8B2D2D0,
  abstract) finds the thinnest too thin to feed themselves and only the thicker ones able to. The first animals on land:
  a millipede of Scotland, 425 million years old
  (https://www.jsg.utexas.edu/news/2020/05/worlds-oldest-bug-is-fossil-millipede-from-scotland/); two centipedes and a
  spider-like trigonotarbid from Shropshire, a little younger (Jeram, Selden and Edwards 1990, Science 250, 658 to 661: seen
  as a search result only). Nothing that was read names Cooksonia or any of these animals from Saaremaa.
- The menu text: reef building "stopped nearly everywhere" at the end of the Ordovician, and in the middle of the Silurian
  came "a remarkable reef expansion" (Copper 2017, "100 Million Years of Reef Prosperity and Collapse", abstract,
  https://www.cambridge.org/core/journals/the-paleontological-society-papers/article/100-million-years-of-reef-prosperity-and-collapse-ordovician-to-devonian-interval/70029387785A50F94758C91DE4B13ED9);
  so "the first great reefs" went out. Sea scorpions of over 2 m, fish with jaws and the first plants with pipes:
  Wikipedia, "Pterygotidae", "Silurian" and "Cooksonia".

**Left out of the cards,** because nothing that was read says it: when the chain corals died out; "for 100 million years the
most important reef builders"; the comparison with stromatolites; the slabs of Silurian limestone with pale cones (the floor
stone of the Baltic is Ordovician); "the giants of the Ordovician are gone"; that Tremataspis "could only suck up" its
food, that the fish with jaws are its cousins, and "the first bite".

## Zoo reach to start with

| Id | Reach in metres |
|---|---|
| `erettopterus` | 6 |
| `stromatoporoid`, `crinoid`, `orthocone` | 4 |
| `eurypterus`, `halysites`, `favosites` | 3 |
| `phlebolepis` | 4 from the middle of the shoal |
| `tremataspis` | 2 |
| `shore` | a backdrop, 15 from the waterline |

## Only in this world

- **Two waters.** Milky in the lagoon, clear outside. The engine of `today` already blends two kinds of water (the
  grotto): use that for the change across the reef.
- **Very shallow.** In 1 to 6 m of water the surface fills half the picture. Its look from below matters more here
  than anywhere else.
- **A low sun.** Check the shadows on the reef and that the shafts of light do not flicker when the camera turns.
- **The shore is the discovery.** One viewpoint lies in a metre of water and looks at the land.

## Later, not in this task

- The first fish with jaws as exhibits of their own.
- A sea scorpion that walks out of the water.
- The open sea beyond the reef, with graptolites.
