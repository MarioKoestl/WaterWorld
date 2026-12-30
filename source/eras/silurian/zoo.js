// ============================================================================
// silurian: the zoo texts
// ============================================================================
// Zoo texts: one entry per kind of exhibit. name, sub and text are shown as they are, facts are [label, value] rows.
// size is the largest measure in metres, for the size picture of the card: the same number as the first fact row.
// The sources of each entry stand above it. The texts are those of docs/briefs/era-silurian.md ("Texts"), changed
// where a source says otherwise; what was changed and why is said there too. The exhibits came with the steps 2 to
// 6 of docs/briefs/silurian-plan.md; every fact of theirs was checked against a source by 2026-12-29 (step 7). The
// green shore of the brief comes with step 8 and has no entry before that.
// The moment, "about 425 million years" (about.txt): the fish bed of Himmiste, where the two fish come from, is "of
// late Gorstian age" (Männik, Meidla and Hints 2026, "An updated correlation of the Silurian strata in Estonia",
// Estonian Journal of Earth Sciences 75 (1), https://doi.org/10.3176/earth.2026.02), and the Gorstian ended 425.0
// million years ago, give or take 1.5 (International Chronostratigraphic Chart v2024/12). The chain corals and the
// common sea scorpion of Saaremaa are from older beds: the world puts them together, the cards do not say so
const ZOO = {
  // Kershaw and Mõtus 2016, "Palaeoecology of corals and stromatoporoids in a late Silurian biostrome in Estonia",
  // Acta Palaeontologica Polonica 61 (1) (https://app.pan.pl/archive/published/app61/app000942014.pdf), the reef bed
  // of Katri on Saaremaa, read on 2026-12-28: stromatoporoids "low to high domical up to ca. 30 cm in basal
  // length"; their "domical forms are commonly overturned", which the paper reads as storms. Stearn 2011 (Treatise
  // Online 18), as read for docs/research/silurian/stromatoporoid.md: the living tissue was "a film, probably
  // only a few millimeters thick". Left out of the brief's text, because no source read says it: the comparison
  // with stromatolites, and "for 100 million years the most important reef builders"
  stromatoporoid: {
    name: 'Stromatoporoids', sub: 'sponges that build stone', size: 0.3,
    facts: [['Width', 'domes up to about 30 cm'], ['What they are', 'sponges with a stony skeleton'], ['The living animal', 'a film a few millimetres thick']],
    text: 'The knobbly domes and crusts all over this reef are sponges. Unlike the soft sponges you know, they laid down a skeleton of stone, layer on layer, and lived only in a thin film on top of it. Storms rolled many of them over, and others grew on top of them.',
  },
  // Kershaw and Mõtus 2016 (as above), read on 2026-12-28: "Favosites forbesi (bulbous to high domical up to ca.
  // 25 cm wide)", "average width 13 cm and height 12 cm". Stel 1978 (Scripta Geologica 47), as read for
  // docs/research/silurian/favosites.md: cells of 0.6 to 2.4 mm with four to seven sides, pores of about 0.25 mm
  // in their walls; Wilson (College of Wooster, "Wooster's Fossil of the Week: A honeycomb coral"): the pores
  // "most likely allowed internal soft tissue connections between the polyps", hence "probably"; the genus from
  // the Late Ordovician to the Permian, about 190 million years (Wikipedia, "Favosites", after Fossilworks).
  // Changed from the brief: "a few millimetres wide" and "tubes with six sides"
  favosites: {
    name: 'Honeycomb coral', sub: 'Favosites forbesi · a tabulate coral', size: 0.25,
    facts: [['Colony', 'up to about 25 cm'], ['Each cell', '1 to 2 mm wide'], ['Lived', 'for more than 150 million years']],
    text: 'Tubes packed side by side without a gap, like a honeycomb: bees build like this, and so did this coral, long before there were bees. Every cell held one polyp. Small holes in the walls joined each to its neighbours, so the whole colony could probably share what one of them caught.',
  },
  // Mõtus 2006, "Intraspecific variation in Wenlock tabulate corals from Saaremaa (Estonia) and its taxonomic
  // implications", Proc. Estonian Acad. Sci. Geol. 55 (1) (https://kirj.ee/public/va_ge/geo-2006-1-2.pdf), read on
  // 2026-12-28: table 1, Halysites senior of Liiva on Saaremaa, four colonies 6 to 10.5 cm wide and 2 to 6 cm
  // high; "Coralla are mostly grown on stromatoporoids"; the tubes "1.4-1.9 mm wide, 1.8-2.2 mm long". Changed
  // from the brief: it gave colonies of 20 to 50 cm, which nothing read supports for Saaremaa. Left out: that the
  // group died out 252 million years ago (not read again)
  halysites: {
    name: 'Chain coral', sub: 'Halysites senior · a tabulate coral', size: 0.105,
    facts: [['Colony', 'up to about 10 cm'], ['Seen from above', 'like a chain'], ['Each link', 'a tube about 2 mm long']],
    text: 'Each link of the chain is a tube, and in each tube sat one small polyp. The chains wind and meet, and lime mud settles in the spaces between them. Many of these corals grew on top of stromatoporoids. Together with them and the honeycomb corals they build this reef.',
  },
  // Ausich, Wilson and Vinn 2012, "Crinoids from the Silurian of Western Estonia", Acta Palaeontologica Polonica
  // 57 (3) (https://www.app.pan.pl/archive/published/app57/app20100094.pdf), read on 2026-12-28: "the most common
  // Silurian crinoid from Estonia is Eucalyptocrinites"; "20 free arms"; crowns of 22 to 60 mm. The same authors
  // 2015 (Journal of Paleontology 89 (1)), as read for docs/research/silurian/crinoid.md: "crinoidal limestone of
  // forereef origin" at Kaugatuma. The height: no whole stalk is known from Saaremaa; a species of Indiana stood
  // up to a metre high (Peters and Bork 1998, abstract). The world builds 30 to 55 cm and the card says that this
  // is an estimate. Changed from the brief: "30 to 80 cm"
  crinoid: {
    name: 'Sea lilies', sub: 'Eucalyptocrinites · animals, not flowers', size: 0.55,
    facts: [['Height', 'about 30 to 55 cm (an estimate)'], ['Relatives', 'starfish and sea urchins'], ['Stalk', 'a stack of small stone discs']],
    text: 'On the seaward side of the reef the current brings food, and the sea lilies stand in it with open arms. When one dies, its stalk falls apart into hundreds of small discs. In many places they piled up into thick beds of rock made of almost nothing else.',
  },
  // Wilson and Märss 2012, "Anatomy of the Silurian thelodont Phlebolepis elegans Pander", Estonian Journal of
  // Earth Sciences 61 (4) (https://kirj.ee/public/Estonian_Journal_of_Earth_Sciences/2012/issue_4/earth-2012-4-261-276.pdf),
  // read in full on 2026-12-28: "a small jawless vertebrate about 7 cm in length"; the species was named from
  // "isolated scales", "and it was only much later that articulated specimens were found", in 1929, as "a
  // mass-mortality deposit of articulated specimens"; "The Phlebolepis school or shoal perished in a lagoon".
  // Low tide, the hollow and the lack of oxygen: Märss, Perens and Klaos 2003, Proc. Estonian Acad. Sci. Geol. 52 (4)
  // (https://kirj.ee/wp-content/plugins/kirj/pub/geol-3-2003-239-265_20211023231351.pdf), read in part on
  // 2026-12-29: a shallow depression that "acted as a trap during low tide"; they "lived in shoals". The body: docs/research/silurian/phlebolepis.md
  phlebolepis: {
    name: 'Phlebolepis', sub: 'Phlebolepis elegans \xb7 a small fish without jaws', size: 0.07,
    // (for the checks: tools/motion.mjs and tools/turntable.mjs --qa, see there. qaOne: one fish of the shoal. No
    // qaEye: the turntable would take it by the line of the shoal, not of the fish)
    qaMotion: phQa, qaCruise: phNextCruise, qaOne: seaOne(phMove, PHLEB, (a, i) => PH_AT[i >> 3]),
    qaGroup: { name: 'shoal', next: phNextTurn, at: phGroupAt, every: 0.5, dist: 5, near: 1.8, el: 10 },
    facts: [['Length', 'about 7 cm'], ['Skin', 'tiny scales all over'], ['Lives', 'in shoals']],
    text: 'Fish this old are usually found as loose scales. Here a whole shoal was found together. It was caught at low tide in a hollow of this lagoon, where the warm, still water ran out of oxygen. Fine lime mud covered the fish before they fell apart.',
  },
  // Manda and Turek 2015, "Colour patterns on Silurian orthocerid and pseudorthocerid conchs from Gotland",
  // Estonian Journal of Earth Sciences 64 (1) (https://kirj.ee/public/Estonian_Journal_of_Earth_Sciences/2015/issue_1/earth-2015-1-74-79.pdf),
  // read on 2026-12-28: straight shells of the late Ludlow of Gotland; the "hyponomic sinus in adult stage
  // indicates active pulse-jet propulsion". Read on 2026-12-29: Sam Noble Museum, "Cephalopods"
  // (https://samnoblemuseum.ou.edu/common-fossils-of-oklahoma/invertebrate-fossils/cephalopods/): "The interior of a
  // cephalopod shell is walled off into chambers", "The animal lives in a large chamber (body chamber) at the front,
  // and the rest of the chambers contain gas and fluid", and all shelled ones "swam using a form of jet propulsion
  // by squirting water out of their shells". Klug and others 2025, "Cephalopod body size and macroecology through
  // deep time", Scientific Reports 15, 30736 (https://doi.org/10.1038/s41598-025-13940-1), table 1: the longest
  // straight shells of the Silurian are 1,911, 1,390 and 1,333 mm. That such shells lie with these animals:
  // Robertson 1938 (p. 185, "Orthoceratid Cephalopods" with Tremataspis). An estimate, and the card says so: 20 to 60
  // cm, the brief's range. No measured shell from Saaremaa was found, nor which species lived here
  // (docs/research/silurian/orthocone.md). The arms: Mehl 1984, "Radula und Fangarme bei Michelinoceras sp. aus dem
  // Silur von Bolivien", Paläontologische Zeitschrift 58 (https://link.springer.com/article/10.1007/BF02986061,
  // abstract), on shells of the Ludlow: "The imprints of soft parts point that the orthocerates had 10 arms, two of
  // them shaped to long tentacles". How rare that is: Klug and others 2019, Communications Biology 2, 280
  // (https://pmc.ncbi.nlm.nih.gov/articles/PMC6668408/): "Soft part preservation in orthoconic cephalopods is
  // exceedingly rare". Changed from the brief's text: "The giants of the
  // Ordovician are gone" and the polished slabs of Silurian limestone are left out, because what was read speaks
  // against both (shells of almost 2 m in the Ludlow of Gotland; the floor stone of the Baltic is Ordovician):
  // the research note says where
  orthocone: {
    name: 'Straight-shelled cephalopods', sub: 'relatives of squid and nautilus', size: 0.6,
    // (for the checks: tools/motion.mjs, and where the right eye is for tools/turntable.mjs --qa: along the line
    // from the tip of the shell to the arm tips, to the side and up, and how large, as shares of that line)
    qaMotion: orQa, qaEye: [0.602, 0.065, 0.019, 0.042],
    facts: [['Shell', '20 to 60 cm (an estimate)'], ['Longest of the Silurian', 'almost 2 m'], ['Moved by', 'squirting water']],
    text: 'A straight shell with a head and arms at its wide end: these are relatives of squid and nautilus. The shell is a row of chambers whose gas carries the animal, and a jet of water drives it along, the tip first. Soft parts are almost never preserved. One find of this age shows ten arms, two of them longer.',
  },
  // Wikipedia, "Erettopterus", "Pterygotidae", "Pterygotus" and "Eurypterid" (read on 2026-12-28; the quotations,
  // word for word, are in docs/research/silurian/erettopterus.md). The length is counted without the arms; the
  // largest relative is Jaekelopterus, more than 2 m. Where the eyes sit was "not checked yet" in the brief and is
  // checked now: "The compound eyes were broadly crescentic and convex, and as in the rest of the pterygotioids,
  // they were located in the margin of the carapace", and of E. osiliensis, the species of Saaremaa, "the carapace
  // was semi-oval with large oval eyes in the margin". Changed from the brief's text for that reason: its last
  // sentence was "Its large eyes look forward"; it says now where they sit, which is what the source gives. The
  // body: the research note
  erettopterus: {
    name: 'Giant sea scorpion', sub: 'Erettopterus \xb7 a hunter with claws', size: 0.9,
    // (for the checks: tools/motion.mjs, and for tools/turntable.mjs --qa: where the right eye is, as shares of
    // the line from the end of the tail plate to the front of the carapace (along it, to the side, up, how
    // large); from when on an animal only cruises; and its lunge, as eight pictures over 2.4 s)
    qaMotion: erQa, qaEye: [0.5 + ER.eye[2], ER.eye[0], ER.eye[1], 0.045], qaCruise: erNextCruise,
    qaStrike: erNextLunge, qaStrikeOpen: 0.45, qaStrikeSpan: 2.4, qaStrikeName: 'lunge', qaStrikeView: [1.7, 0.2],
    facts: [['Length', 'about 90 cm'], ['Catches prey with', 'two long clawed arms'], ['Largest relatives', 'more than 2 m']],
    text: 'The large hunter of this lagoon. Its relatives are the largest arthropods that ever lived: some of them grew longer than a man. It caught its prey with a pair of long arms that end in toothed claws, and steered with a flat tail. Its large eyes sit at the front corners of its head.',
  },
  // The sea scorpion of the mud (step 5 of the plan). The text is the brief's, with "probably" before the share,
  // because the source has it. Sources: Wikipedia, "Eurypterus" (https://en.wikipedia.org/wiki/Eurypterus, read again
  // on 2026-12-29): "averaged at about 13 to 23 cm"; "probably represent more than 95% of all known eurypterid
  // specimens"; an abdomen "composed of 12 segments"; the last pair of legs "two broad paddle-like legs used for
  // swimming". How it swam: Selden 1981, "Functional morphology of the prosoma of Baltoeurypterus tetragonophthalmus"
  // (Transactions of the Royal Society of Edinburgh: Earth Sciences 72, abstract), on this species: "by means of a
  // rowing action of the posterior limb pair". Another view, that the paddles "may have functioned as hydrofoils":
  // Plotnick 1985 (the same journal 76, abstract). The plates it was measured on and what is an estimate:
  // docs/research/silurian/eurypterus.md.
  // (for the checks: tools/motion.mjs with its foot test; for tools/turntable.mjs --qa: where an eye is, as
  // shares of the line from the tip of the tail spike to the front of the head shield; from when on an animal
  // walks straight on; and its flight, as eight pictures over 6.3 s)
  eurypterus: {
    name: 'Sea scorpion', sub: 'Eurypterus tetragonophthalmus \xb7 the best known of all', size: 0.23,
    qaMotion: euQa, qaEye: [0.5 + EU.eye[2], EU.eye[0], EU.eye[1] - EU_Y, 0.05], qaCruise: euNextWalk,
    qaStrike: euNextFlight, qaStrikeOpen: 2.6, qaStrikeSpan: 6.3, qaStrikeName: 'fly', qaStrikeView: [1.8, 0],
    facts: [['Length', '13 to 23 cm'], ['Swims with', 'two legs shaped like paddles'], ['Of all sea scorpion fossils', 'probably over 95 %']],
    text: 'Not a scorpion, but a relative of scorpions, spiders and horseshoe crabs. It walked on the mud and rowed through the water with a pair of legs shaped like paddles. No sea scorpion is known better: probably more than 95 of every 100 sea scorpion fossils ever found belong to this one genus.',
  },
  // Tremataspis mammillata, the armoured fish of the Himmiste Beds. Every figure of the body and what is an
  // estimate: docs/research/silurian/tremataspis.md. The card: Robertson 1938 (Journal of Paleontology 12), on this
  // species: "Shield about 35-40 mm. long, 25-30 mm. broad". Wikipedia, read on 2026-12-29, "Tremataspis"
  // (https://en.wikipedia.org/wiki/Tremataspis): "about 10 centimetres", and that its rounder shield may have helped
  // it to burrow; "Osteostraci" (https://en.wikipedia.org/wiki/Osteostraci): "The mouth was located on the underside
  // of the head", "suggested to have been deposit feeders, feeding on detritus in sediment". The eyes on top:
  // Patten 1902, fig. 2. Fish with jaws: Zhu and others 2022, "The oldest complete jawed vertebrates from the early
  // Silurian of China", Nature 609 (https://www.nature.com/articles/s41586-022-05136-8, abstract). Changed from the
  // brief: the shield (it gave that of T. schmidti, 3 to 3.5 cm). Left out, because nothing read says it: that it
  // "could only suck up" its food, that the jawed ones are its cousins, and the first fish with jaws "with the first
  // bite" (they may be older than the Silurian: the abstract names the Late Ordovician)
  // (for the checks: tools/motion.mjs; for tools/turntable.mjs --qa: where an eye is, as shares of the line from
  // the end of the tail to the snout; from when on a fish swims straight on; and how one that is dug in shakes
  // itself free, as eight pictures over 3.2 s)
  tremataspis: {
    name: 'Tremataspis', sub: 'Tremataspis \xb7 a fish in a shield of bone', size: 0.1,
    qaMotion: tmQa, qaEye: [0.5 + TM.ec[2], TM.ec[0], TM.ec[1] + TM.eb - 0.06, 0.04], qaCruise: tmNextSwim,
    qaStrike: tmNextFree, qaStrikeOpen: 0.7, qaStrikeSpan: 3.2, qaStrikeName: 'free', qaStrikeView: [1.6, 0],
    facts: [['Length', 'about 10 cm'], ['Head shield', '3.5 to 4 cm'], ['Jaws', 'none']],
    text: 'A fish with its head in a box of bone, eyes on top, mouth below, and no jaws. It probably fed on what lay in the mud, and it may have dug itself in. Elsewhere other fish already had jaws: the oldest of them found whole are from the Silurian.',
  },
};
