# The coal forest, the menu text, and the moment of this world

Research for step 7 of `docs/briefs/carboniferous-plan.md`, 2026-12-31. Every quotation is word for word as the page prints it
(only its dashes and signs are written in ASCII); everything else is my wording. The forest has no card yet: as an exhibit it comes with the head above the water (`TODO.md`, 23).
Its text is checked here so that it is ready then.

## The moment: "about 308 million years ago"

- McCoy and others 2016 (see `tullimonstrum.md`) give the bay as about 309 to 307 million years old. Cotroneo and others 2016 (below) write
  "Pennsylvanian-aged (307 Ma)" in their abstract. 308 is the middle of the first; "about" stays in the text.
- The era: 358.86 to 298.9 million years (International Chronostratigraphic Chart v2024/12, in `era-carboniferous.md`).

## Swamp forests, and how they become coal

- Wikipedia, "Coal forest" (https://en.wikipedia.org/wiki/Coal_forest): "vast swathes of freshwater swamp and riparian forests that
  covered much of the lands on Earth's tropical regions during the late Carboniferous (Pennsylvanian) and Permian periods"; "As plant
  matter from these wetland forests decayed, enormous deposits of peat accumulated, which later became buried and converted into coal".
- Wikipedia, "Coal" (https://en.wikipedia.org/wiki/Coal): "dead plant matter was protected from oxidation, usually by mud or acidic water,
  and was converted into peat. The resulting peat bogs, which trapped immense amounts of carbon, were eventually deeply buried by
  sediments"; coal is made "by the heat and pressure of deep burial over millions of years".
- So "their wood becomes coal" was wrong twice: scale trees have little wood (`scaletree.md`), and what turns into coal is peat, the
  remains of all their parts.

## Oxygen

- Mills, Krause, Jarvis and Cramer 2023, "Evolution of atmospheric O2 through the Phanerozoic, revisited", Annual Review of Earth and
  Planetary Sciences 51, abstract (https://eprints.whiterose.ac.uk/id/eprint/192531/): oxygen "rose in pulses to ~15-20% in the Devonian,
  reaching a further peak of greater than 25% in the Permo-Carboniferous before declining toward the present day".
- Wikipedia, "Carboniferous" (https://en.wikipedia.org/wiki/Carboniferous): the levels, "originally thought to be consistently higher than
  today throughout the Carboniferous, have been shown to be more variable, increasing from low levels at the beginning of the Period to
  highs of 25-30%".
- The often printed 35 % is the older model of Berner. **The texts say "more oxygen than today"** and give no number; "more than at any other
  time" is not said, because the peak reaches into the Permian and no source read compares it with every other time.

## Giant insects

- Wikipedia, "Meganeura" (https://en.wikipedia.org/wiki/Meganeura): "a wingspan around 65-75 cm (2.13-2.46 ft)", "one of the largest known
  flying insect species", Late Carboniferous of Commentry in France.
- That the oxygen made them so large is an open question: the same page names "the presence of giant meganisopterans in the Late Permian,
  after oxygen levels had dropped" against it. **The texts name both and do not say that one caused the other.**

## The first reptiles, and their eggs

- Long and others 2025, "Earliest amniote tracks recalibrate the timeline of tetrapod evolution", Nature 641, abstract
  (https://ideas.repec.org/a/nat/nature/v641y2025i8065d10.1038_s41586-025-08884-5.html): "The known fossil record of crown-group amniotes
  begins in the late Carboniferous with the sauropsid trackmaker Notalacerta and the sauropsid body fossil Hylonomus". The Natural History
  Museum on the same paper (https://www.nhm.ac.uk/discover/news/2025/may/earliest-reptile-footprints-could-be-first-known-signs-true-terrestrial-life.html):
  "The footprints were left by an amniote, thought to be a reptile, in the aftermath of a rain shower 356 million years ago." Both dates
  lie in the Carboniferous. Whether Hylonomus itself is a reptile is argued about again (Wikipedia, "Hylonomus": "a 2025 analysis placed
  Hylonomus outside of crown group Amniota"), so no text names it.
- **That they laid eggs on dry ground is not known.** Jiang and others 2023, "Extended embryo retention and viviparity in the first
  amniotes", Nature Ecology and Evolution 7, abstract (https://pmc.ncbi.nlm.nih.gov/articles/PMC10333127/): "Phylogenetic comparative
  analyses on extant and extinct amniotes suggest that the first amniote displayed EER (including viviparity)", that is, it kept its
  young inside it for long, perhaps until they were born. The sentence about the eggs is taken out of the menu.

## Did the drowned forest reach the bay?

- Illinois State Geological Survey, wiki, "Galatia Channel: Colchester Coal and Francis Creek Shale"
  (https://ilstratwiki.web.illinois.edu/wiki/Galatia_Channel:Colchester_Coal_and_Francis_Creek_Shale), on the shale that holds the fossils of
  the bay and one other: "Both units encapsulate upright tree stumps and display beautifully developed tidal rhythmites (Kuecher et al.
  1990; Baird 1997)." So stumps did stand in this mud, and a tide did run over it.
- UCMP Berkeley, "Mazon Creek" (https://ucmp.berkeley.edu/carboniferous/mazon.html): "the presence of fossilized upright trees that can
  reach nine feet in height" (2.7 m). Since step 7, 29 of the 62 stumps of this world are such trees: they stand in 1 to 3.5 m of water and
  go up through its surface (`CB_POLES` in `stumps.js`). How many still stood, and that they stood in the water with their tops out of it,
  is an estimate; the other 33 are broken off at 0.5 to 1.5 m.
- A page of the Smithsonian that seems to say where the stumps stand (rooted in the top of the coal, often at the bottom of tidal
  channels) could not be opened on this day (site closed, 403). It was seen only in the summary of a search, so it is not quoted.
- **Not verified:** that they stood in the salty, open part of the bay, that they were scale trees, and that a trunk of 30 m lay there.

## Gas from the mud

- Cotroneo and others 2016, "A new model of the formation of Pennsylvanian iron carbonate concretions hosting exceptional soft-bodied
  fossils in Mazon Creek, Illinois", Geobiology 14, abstract (https://repository.lsu.edu/geo_pubs/1317): the stones formed "within the sulfate
  reduction and methanogenic zones of the sediment", "as a result of methanogenic production of 13C-rich bicarbonate". So microbes made
  methane in this mud. That it rose in bubbles one could see (`gas.js`) stays an estimate; no card says it.

## The menu text (`about.txt`), line by line

| In the text | Source |
|---|---|
| "Swamp forests of scale trees and tree ferns cover much of the tropics." | Coal forest; `scaletree.md`, `leaves.md` (Psaronius) |
| "Their remains turn into coal" | Coal forest, Coal |
| "the air holds more oxygen than today" | Mills and others 2023 |
| "some insects grow huge" | Meganeura |
| "The first reptiles walk on dry land." | Long and others 2025, Natural History Museum |
| "about 308 million years back", "in what is now Illinois" | above; `era-carboniferous.md`, "Sources" |
| "Most of its animals are smaller than your hand." | the sizes of the seven animals here, against a hand of 19 cm |

## The card of the forest, corrected, for the time when it is needed

    name: 'The coal forest', sub: 'the swamp at the edge of the bay'
    facts: Becomes: coal | Oxygen in the air: more than today | Lives in it: giant insects, early reptiles
    text: 'Behind the shore stands a swamp forest. What dies in it sinks into wet ground, where it hardly rots. It piles up as
    peat, is buried deep, and turns into coal over millions of years. The era is named after it: Carboniferous means
    coal-bearing. So much carbon stays in the ground, and the air holds more oxygen than today.'

Changed from the brief: "pile up for millions of years", and that the air held more oxygen "than ever before or since". The name:
Wikipedia, "Carboniferous", 'means "coal-bearing", from the Latin carbo ("coal") and fero ("bear, carry")'.
