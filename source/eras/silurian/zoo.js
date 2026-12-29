// ============================================================================
// silurian: the zoo texts
// ============================================================================
// Zoo texts: one entry per kind of exhibit. name, sub and text are shown as they are, facts are [label, value] rows.
// size is the largest measure in metres, for the size picture of the card: the same number as the first fact row.
// The sources of each entry stand above it. The texts are those of docs/briefs/era-silurian.md ("Texts"), changed
// where a source says otherwise; what was changed and why is said there too. The exhibits come with the steps of
// docs/briefs/silurian-plan.md: step 2 brought the four that stand on the reef, step 3 the two small swimmers.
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
  // Low tide, the hollow and the lack of oxygen: Märss, Perens and Klaos 2003, as the brief has read it
  // (docs/briefs/era-silurian.md, "Place"). The body: docs/research/silurian/phlebolepis.md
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
  // indicates active pulse-jet propulsion". NOT checked yet, and for step 7 of the plan: the size (no measured
  // shell from Saaremaa was found; 20 to 60 cm is the brief's range), the chambers of gas, and which species
  // lived here (docs/research/silurian/orthocone.md). Changed from the brief's text: "The giants of the
  // Ordovician are gone" and the polished slabs of Silurian limestone are left out, because what was read speaks
  // against both (shells of almost 2 m in the Ludlow of Gotland; the floor stone of the Baltic is Ordovician):
  // the research note says where. The last sentence is new: no fossil of the soft parts is known
  orthocone: {
    name: 'Straight-shelled cephalopods', sub: 'relatives of squid and nautilus', size: 0.6,
    // (for the checks: tools/motion.mjs, and where the right eye is for tools/turntable.mjs --qa: along the line
    // from the tip of the shell to the arm tips, to the side and up, and how large, as shares of that line)
    qaMotion: orQa, qaEye: [0.602, 0.065, 0.019, 0.042],
    facts: [['Shell', '20 to 60 cm'], ['Moved by', 'squirting water'], ['Inside the shell', 'chambers of gas']],
    text: 'A straight shell with a head and arms at its wide end: these are relatives of squid and nautilus. The shell is a row of gas chambers that carries the animal, and a jet of water drives it along, the tip of the shell first. No fossil shows the soft parts: head, eyes and arms are built here after living relatives.',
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
  // The sea scorpion of the mud (step 5 of the plan). The text is the brief's. Sources: Wikipedia, "Eurypterus"
  // ("averaged at about 13 to 23 cm"; the share of all known sea scorpion fossils); the plates it was measured on
  // and what is an estimate: docs/research/silurian/eurypterus.md.
  // (for the checks: tools/motion.mjs with its foot test; for tools/turntable.mjs --qa: where an eye is, as
  // shares of the line from the tip of the tail spike to the front of the head shield; from when on an animal
  // walks straight on; and its flight, as eight pictures over 6.3 s)
  eurypterus: {
    name: 'Sea scorpion', sub: 'Eurypterus tetragonophthalmus \xb7 the best known of all', size: 0.23,
    qaMotion: euQa, qaEye: [0.5 + EU.eye[2], EU.eye[0], EU.eye[1] - EU_Y, 0.05], qaCruise: euNextWalk,
    qaStrike: euNextFlight, qaStrikeOpen: 2.6, qaStrikeSpan: 6.3, qaStrikeName: 'fly', qaStrikeView: [1.8, 0],
    facts: [['Length', '13 to 23 cm'], ['Swims with', 'two legs shaped like paddles'], ['Share of all sea scorpion fossils', 'more than 95 %']],
    text: 'Not a scorpion, but a relative of scorpions, spiders and horseshoe crabs. It walked on the mud and rowed through the water with a pair of legs shaped like paddles. No sea scorpion is known better: more than 95 of every 100 sea scorpion fossils ever found belong to this one genus.',
  },
  // Tremataspis mammillata, the armoured fish of the Himmiste Beds. Sources, every figure and what is an
  // estimate: docs/research/silurian/tremataspis.md. The card is the brief's (era-silurian.md). Its two measures
  // do not belong to one animal: a shield of 3.5 cm is that of T. schmidti ("Shield about 30-35 mm. long",
  // Robertson 1938), whose whole length comes to about 8 cm; no whole animal has been measured.
  // (for the checks: tools/motion.mjs; for tools/turntable.mjs --qa: where an eye is, as shares of the line from
  // the end of the tail to the snout; from when on a fish swims straight on; and how one that is dug in shakes
  // itself free, as eight pictures over 3.2 s)
  tremataspis: {
    name: 'Tremataspis', sub: 'Tremataspis \xb7 a fish in a shield of bone', size: 0.1,
    qaMotion: tmQa, qaEye: [0.5 + TM.ec[2], TM.ec[0], TM.ec[1] + TM.eb - 0.06, 0.04], qaCruise: tmNextSwim,
    qaStrike: tmNextFree, qaStrikeOpen: 0.7, qaStrikeSpan: 3.2, qaStrikeName: 'free', qaStrikeView: [1.6, 0],
    facts: [['Length', 'about 10 cm'], ['Head shield', 'about 3.5 cm'], ['Jaws', 'none']],
    text: 'A fish with its head in a box of bone, eyes on top, mouth below, and no jaws: it could only suck up what lay on the mud. Elsewhere in this sea, its cousins are trying something new. In the Silurian the first fish with jaws appear, and with them the first bite.',
  },
};
