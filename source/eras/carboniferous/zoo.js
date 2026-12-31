// ============================================================================
// carboniferous: the zoo texts
// ============================================================================
// Zoo texts: one entry per kind of exhibit (see today's zoo.js). Each kind brings its own text with its step of
// docs/briefs/carboniferous-plan.md, checked against its sources, which stand above it. The texts of the brief are in
// docs/briefs/era-carboniferous.md ("Texts"); where a source says otherwise the entry here is changed. Every fact on these cards was
// checked against a source by 2026-12-31 (step 7); what no source gives is not on them. The forest of the brief has no entry: it comes with
// the head above the water, when all eras are built, and its text is checked and ready (docs/research/carboniferous/forest.md).
// The moment, "about 308 million years" (about.txt): McCoy and others 2016 (https://doi.org/10.1038/nature16992) give the bay as about 309 to
// 307 million years old. The other sentences of about.txt, one by one with their sources: the same note.
const ZOO = {
  // All read on 2026-12-30 (docs/research/carboniferous/scaletree.md has the quotations). Wikipedia, "Lepidodendron"
  // (https://en.wikipedia.org/wiki/Lepidodendron): "sometimes reached heights of 50 metres", trunks "often over 1 m"
  // thick; cushions at most 8 cm long and 2 cm wide; "the stems and branches of the lycopsids contained little wood", the
  // tree "depended on their outer bark"; "the closest living relatives of Lepidodendron are quillworts rather than modern
  // club mosses"; "their decayed remains contributing in significant part to coal deposits". Changed from the brief: "a
  // giant club moss", and that the diamonds are scars (the scar is a small spot on each)
  scaletree: {
    name: 'Scale tree', sub: 'Lepidodendron · a giant relative of the club mosses', size: 30,
    facts: [['Length', 'this one 30 m, the tallest 50 m'], ['Trunk', '1 m thick and more'], ['Nearest living relatives', 'the quillworts']],
    text: 'Giants of the swamp forest, one fallen, many as stumps, some still standing. Every diamond on the bark once carried a leaf, a narrow blade like grass. There is little wood inside: thick bark held the tree up, so the dead trunks are hollow. Much of the coal that powered the Industrial Revolution is made of trees like these.',
  },
  // All read on 2026-12-30 (docs/research/carboniferous/essexella.md has the places). Plotnick, Young and Hagadorn 2023,
  // Papers in Palaeontology 9, e1479 (https://onlinelibrary.wiley.com/doi/full/10.1002/spp2.1479): the smallest one they
  // looked at is 35 mm high, the largest about 130 mm; it lived in the mud, wholly or partly; "the most abundant fossil in
  // the Pennsylvanian Mazon Creek Lagerstätte of Illinois"; described as a jellyfish by Foster in 1979; thousands were
  // looked at; anemones are among the rarest of fossils. Changed from the brief: the length (it had 1 to 15 cm)
  essexella: {
    name: 'Essexella', sub: 'Essexella asherae · a sea anemone, long taken for a jellyfish', size: 0.13,
    facts: [['Length', '3.5 to 13 cm'], ['Lived', 'dug into the mud'], ['Recognized as an anemone', '2023']],
    text: 'The most common fossil of this bay is a blob. For more than forty years it was read as a jellyfish with a skirt around its tentacles. In 2023 researchers looked at thousands of them again and turned the animal upside down: the bell was the foot of a sea anemone. Soft animals like this almost never become fossils. Here they did, by the thousand.',
  },
  // All read on 2026-12-30 (docs/research/carboniferous/belotelson.md has the quotations). Schram 1974, Fieldiana Geology 30
  // (https://archive.org/details/mazoncreekcarido302schr): "the most abundant of all the Mazon Creek arthropods", "literally
  // thousands of specimens have been collected", "The most abundant remains ... appear to be cast-off exoskeletons", "a
  // low-level carnivore or scavenger", eight like pairs of legs. Schram 2006 (https://decapoda.nhm.org/pdfs/12047/12047.pdf):
  // the tail. Klompmaker and others 2025 (https://doi.org/10.1017/jpa.2025.10122): no claws; larger animals "may have
  // preyed" on the group; the order is known up to the Kasimovian. No source prints a total length: 7 cm is worked out
  // from the mean carapace and the proportions of the figure of 1974. That it lived in swarms is an estimate. Changed from the
  // brief: 8 cm, "a relative of shrimps", "food for many others", and that animals of this build "changed little since"
  belotelson: {
    name: 'Belotelson', sub: 'Belotelson magister \u00b7 looks like a shrimp, but is none', size: 0.07,
    qaMotion: beQa, qaCruise: beNext, qaOne: beOne,
    qaGroup: { name: 'swarm', next: (a, i, t) => t, at: beSwarmAt, every: 0.5, dist: 2.6, near: 0.9, el: 20 },
    facts: [['Length', 'about 7 cm'], ['Legs', 'eight pairs for walking, none with a claw'], ['Lived', 'on and just over the mud']],
    text: 'The most common crustacean of the bay: thousands have been found, and many of the fossils are only its cast-off skins. With its feelers, its swimming legs and its tail it looks like a shrimp of today. But it walks on eight pairs of legs, and none of them has a claw. It takes small prey and what lies dead on the mud, and larger animals probably eat it. Its whole group died out before the end of this era.',
  },
  // All read on 2026-12-30 (docs/research/carboniferous/bandringa.md has the quotations and the places). Sallan and Coates 2014,
  // Journal of Vertebrate Paleontology 34 (abstract: https://earth.sas.upenn.edu/content/long-rostrumed-elasmobranch-bandringa-zangerl):
  // one species, "up to half of total body length", a nursery. Press release of the University of Michigan
  // (https://www.sciencedaily.com/releases/2014/01/140107134307.htm): the young "4 to 6 inches long", adults "up to 10 feet", those
  // found "only at freshwater locations", egg cases "of an early species of shark". That these young came out of those cases, and
  // that they moved into the rivers, is what the authors conclude. Zangerl 1969 (https://archive.org/details/biostor-97409): the shape,
  // the flat snout. Changed from the brief: the egg cases, and that they "must" have moved
  bandringa: {
    name: 'Bandringa', sub: 'Bandringa rayi \u00b7 a young shark with a long snout', size: 0.15,
    qaMotion: bdQa, qaCruise: bdNext, qaOne: bdOne, qaGroup: { name: 'group', next: (a, i, t) => t, at: bdGroupAt, every: 0.5, dist: 2.2, near: 0.9, el: 22 },
    facts: [['Length here', '10 to 15 cm, all young'], ['Snout', 'up to half of its whole length'], ['Known for', 'one of the oldest shark nurseries known']],
    text: 'This bay seems to be a nursery. The little sharks with the long, flat snout are all young ones, and egg cases of sharks lie in the same rock. The adults, up to 3 m long, are found in other rocks, laid down in rivers and swamps. The young probably moved there once they had grown.',
  },
  // All read on 2026-12-30 (docs/research/carboniferous/rhabdoderma.md has the quotations and the places). Eastman 1902
  // (https://archive.org/details/jstor-30058818) and Forey 1981 (https://archive.org/download/biostor-165456/biostor-165456.pdf):
  // 3 to 7.5 cm, slim, a long thread at the tail. Wittry, "The Fossil Fauna of Mazon Creek", quoted by ESCONI
  // (https://esconi.org/2024/04/mazon-monday-214-rhabdoderma-exiguum/): "attached yolk sacs in various stages of absorption",
  // "discovered in 1938". Iwata and others 2019 (https://www.jstage.jst.go.jp/article/kmnh/17/0/17_57/_article): "six lobed
  // fins" of the living one. Lauridsen and others 2022 (https://pmc.ncbi.nlm.nih.gov/articles/PMC9389698/): "two known
  // extant species". Amemiya and others 2013 (https://pmc.ncbi.nlm.nih.gov/articles/PMC3633110/): "the lungfish, and not the
  // coelacanth, is the closest living relative of tetrapods". National Geographic on the first of those: "around 375 million
  // years old". Changed from the brief: the size, six stalked fins and not all, no bones inside (not known of this one), and that
  // the four-legged animals come from another branch
  rhabdoderma: {
    name: 'Coelacanth', sub: 'Rhabdoderma \u00b7 a young lobe-finned fish', size: 0.08,
    qaMotion: rhQa, qaCruise: rhNext, qaOne: rhOne, qaGroup: { name: 'group', next: (a, i, t) => t, at: rhGroupAt, every: 0.5, dist: 1.1, near: 0.5, el: 12 },
    facts: [['Length here', '3 to 8 cm, all young'], ['Fins', 'six of them on short fleshy stalks'], ['Living relatives', 'two kinds, in deep water']],
    text: 'Six of its fins sit on fleshy stalks, like short arms. Lobe-finned fish of another branch gave rise to the first four-legged animals, more than 50 million years before this bay. This one hatched and grew up here: some of the fossils still carry their yolk. Its relatives were thought to be long dead, until a living one was caught in 1938.',
  },
  // All read on 2026-12-30 (docs/research/carboniferous/adelophthalmus.md has the quotations and the pages). Kjellesvig-Waering 1963
  // (https://archive.org/details/pennsylvanianinv126kjel): the measured ones of this place; with the tail spine of its relatives
  // that makes about 12 cm (worked out: no fossil here has its spine). Smith and others 1970, Table 1
  // (https://archive.org/details/depositionalenvi08smit) and Johnson and Richardson 1968 (https://archive.org/details/pennsylvanianinv127john):
  // on the fresh side of the bay. Tetlie and Poschmann 2008: the last sea scorpions that swim, until the Early Permian, in fresh and
  // brackish water. Lamsdell 2025 (https://par.nsf.gov/servlets/purl/10690208): the last sure one of all is Late Permian, before the
  // end of that era. Changed from the brief: the size (20 cm), where it lived, and that the whole group ended in the great dying
  adelophthalmus: {
    name: 'Sea scorpion', sub: 'Adelophthalmus \u00b7 the last line that swims', size: 0.12,
    qaMotion: adQa, qaCruise: adNextRow,
    facts: [['Length', 'about 12 cm, a few over 20'], ['Lives', 'in fresh and brackish water'], ['Sea scorpions die out', 'before the end of the next era']],
    text: 'The sea scorpions that ruled the lagoons of the Silurian are almost gone. This one is shorter than your hand, with a tail spine as thin as a needle and long spurs along the rear of its body. Its fossils are rare, and all come from the side of the bay where the rivers ran in. It belongs to the last sea scorpions that swim. They die out early in the next era, the Permian, and the last of the walking kinds before its end.',
  },
  // All read on 2026-12-31 (docs/research/carboniferous/tullimonstrum.md has the quotations and the pages). Johnson and Richardson 1969
  // (https://archive.org/details/pennsylvanianinv128john): 80 to 342 mm, worked out from the lengths of the trunks; "probably a weak
  // swimmer"; Potter 2022: "a slow swimmer". The University of Tokyo on Mikami and others 2023: 15 cm "on average". McCoy and others 2016
  // (https://doi.org/10.1038/nature16992) and 2020, Clements and others 2016: an animal with a backbone; Sallan and others 2017, Mikami and
  // others 2023 (https://doi.org/10.1111/pala.12646): not; Rogers and others 2019: open; Braddy 2025: perhaps a snail. Found by
  // Francis Tully, "one day in the summer of 1955", described by Eugene Richardson in 1966. Changed from the brief: "only here", because it
  // is known from other counties of Illinois too, and the size (8 to 35 cm, most far below that)
  tullimonstrum: {
    name: 'Tully monster', sub: 'Tullimonstrum gregarium \u00b7 nobody knows for sure what it is', size: 0.35,
    qaMotion: tuQa, qaCruise: tuNext, qaStrike: tuSnap, qaStrikeOpen: 0.32, qaStrikeSpan: 1.6, qaStrikeName: 'snap', qaStrikeView: [0.9, 0.25],
    qaGroup: { name: 'group', next: (a, i, t) => t, at: tuGroupAt, every: 0.5, dist: 2.2, near: 1.1, el: 22 },
    facts: [['Length', '8 to 35 cm, often about 15'], ['Found', 'only in Illinois'], ['First found', '1955, by Francis Tully']],
    text: 'A soft body like a torpedo, an eye at each end of a stiff bar, and a long trunk that ends in a claw with tiny teeth. It was probably a slow swimmer that seized its prey with the claw. Was it a fish, a worm, a snail without a shell, or something else? Scientists still argue. Thousands have been found, all in Illinois and nowhere else on Earth.',
  },
  // All read on 2026-12-30 (docs/research/carboniferous/euproops.md has the quotations and the pages). Raymond 1944
  // (https://archive.org/details/biostor-97863): the relief, and one with its whole tail, 62 mm. Haug and Roetzer 2018
  // (https://doi.org/10.1007/s00427-018-0604-0): sizes of 29 from this place; a life on land "rather unlikely". Haug and Haug 2020
  // (https://doi.org/10.1007/s00427-020-00648-7): "closer relatives of scorpions, spiders and the like"; the life on land
  // "questionable". Lamsdell 2020 (https://peerj.com/articles/10431/): its family lived from the Devonian to the Permian. Schiffbauer and
  // others 2025 (https://doi.org/10.1017/pab.2025.10045), supplement: 94 of 97 counted ones from the fresh side of the bay. Clements
  // and others 2019 (https://doi.org/10.1144/jgs2018-088): the leaves its spines were compared with, after Fisher 1979. NEMESIS
  // (https://invasions.si.edu/nemesis/species_summary/82703): grown females of Limulus "reach 600 mm total length". Changed from the
  // brief: the size (5 cm), "still alive today" (the order is, its family is not), "built to last", and the life on the shore
  euproops: {
    name: 'Horseshoe crab', sub: 'Euproops danae \u00b7 small, with spines all round its back', size: 0.06,
    qaMotion: epQa, qaCruise: epNextWalk, qaStrike: epNextSwim, qaStrikeOpen: 1.6, qaStrikeSpan: 4.2, qaStrikeName: 'rise', qaStrikeView: [2.6, 0],
    facts: [['Length', 'about 6 cm, two fifths of it tail'], ['Relatives', 'spiders and scorpions, not crabs'], ['Lived', 'where the rivers met the bay']],
    text: 'A small horseshoe crab with long spines on its cheeks and round its back. The largest of today are ten times as long but built the same way: a domed shield, a hinge, a stiff back, a tail spike. Its own family died out long ago. In 1979 a researcher proposed that it went on land and hid among plants, its spines looking like leaves. Those who studied it later doubt that.',
  },
  // All read on 2026-12-30 (docs/research/carboniferous/leaves.md). Wikipedia, "Mazon Creek fossil beds": plants of
  // "over 400 species from at least 130 genera". Wikipedia, "Macroneuropteris": leaflets "as long as 12 cm", "often found
  // fossilized by themselves"; fronds "as large as several meters". Wikipedia, "Pteridosperm": seed ferns are "extinct
  // seed-producing plants". Wikipedia, "Flowering plant" and "Poaceae": the oldest are of the Early Cretaceous
  // (flowers, about 130 million years) and the Albian (grasses, 113 to 100 million years)
  leaves: {
    name: 'Leaves of the coal forest', sub: 'tree ferns, seed ferns and scale trees', size: 1,
    facts: [['Pieces of fronds', 'up to about 1 m'], ['Single leaflets', 'up to 12 cm'], ['Flowers', 'none yet, anywhere']],
    text: 'Every tide carries leaves out of the forest. Most look like ferns, but many come from plants that no longer exist: seed ferns, which had fronds like a fern and made seeds. More than 400 kinds of plants are known from the rocks of this place. There is no flower among them and no blade of grass: both came more than 150 million years later.',
  },
};
