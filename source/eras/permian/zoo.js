// ============================================================================
// permian: the zoo texts
// ============================================================================
// Zoo texts: one entry per kind of exhibit (see today's zoo.js). Each kind brings its own text with its step of
// docs/briefs/permian-plan.md, checked against its sources, which stand above it. The texts of the brief are in
// docs/briefs/era-permian.md ("Texts"). Step 1 is the place with nothing alive in it
const ZOO = {
  // Bose 1917, Univ. Texas Bull. 1762 (the shells of these mountains, their sizes, the seams on worn ones); Treatise L Revised 2, 2009 (the three kinds); Paleobiology Database (which were common here); Smith and
  // others 2021 (no arms found, ten assumed); Neil and Askew 2018 (the living nautilus: shell first, one jet after the other). All of it in docs/research/permian/ammonoid.md
  ammonoid: {
    name: 'Ammonoids', sub: 'relatives of squid, in a coiled shell', size: 0.13,
    facts: [['Shell', '1 to 13 cm across'], ['Zigzag lines', 'only on worn, empty shells'], ['Used for', 'telling the age of rocks']],
    text: 'The animal lives in the last part of its coiled shell. The chambers behind it hold gas and carry it. It squirts water from a tube and swims shell first, in short jerks. Worn, empty shells show zigzag lines: there the inner walls meet the shell. Nobody has ever found its arms, so ten is a guess.',
    qaMotion: amQa, qaCruise: amNext, qaOne: amOne, qaGroup: { name: 'group', next: amNext, at: amGroupAt, every: 0.5, dist: 2.6, near: 1.1, el: 10 },
  },
  // Treatise K, 1964, p. K118 and K413 (its shape, its worn spines); the best shell measured on its picture: turned to quartz and freed with acid (Cooper and Grant 1972, p. 7 and 16; US National Museum 706e). Miller 1945, which named it,
  // could not be opened. All of it in docs/research/permian/cooperoceras.md
  cooperoceras: {
    name: 'Spiny nautilus', sub: 'Cooperoceras texanum · a nautilus with horns', size: 0.12,
    facts: [['Shell', 'about 12 cm across'], ['Spines', 'two rows, hollow, about 5 cm long'], ['Found', 'in the Glass Mountains of Texas']],
    text: 'A relative of the nautilus. Long, hollow spines stand out to both sides of its shell and curve backward. Nobody knows what they were for; perhaps they kept enemies away. On grown shells the last spines are worn down. They probably scraped along the sea floor, so this animal swam very close to it.',
    qaMotion: coQa, qaCruise: coNext,
  },
  // King 1943, Finks 1960, Cooper and Grant 1972 (docs/research/permian/sponge.md). The heights of the tallest and of the clumps are estimates there
  sponge: {
    name: 'Reef sponges', sub: 'builders of this reef, with the moss animals', size: 0.5,
    facts: [['Size', '5 to 50 cm'], ['Skeleton', 'mostly lime, in chambers'], ['Held together by', 'layers of algae']],
    text: 'This reef is not built by corals. Its frame is made of moss animals, fine as lace, and of sponges shaped like strings of beads, plates and tubes. Layers of algae bind it all together. Most of the sponges have a skeleton of lime. Reefs grow around this inland sea for millions of years. Part of a later one is a mountain range today, the Guadalupe Mountains.',
  },
  // Cooper and Grant 1975, Permian Brachiopods of West Texas III (docs/research/permian/coneshell.md)
  coneshell: {
    name: 'Cone shells', sub: 'lamp shells that grow like corals', size: 0.05,
    facts: [['Height', '2 to 5 cm'], ['Lower shell', 'a cone on stony roots'], ['Upper shell', 'a lid inside the cup']],
    text: 'They look like small corals and are lamp shells. The lower half of the shell is a cone, tied to the reef by stony roots. The upper half is a thin lid, sunk in the cup behind a fence of spines. Crowded together they build whole patches of reef. None survives the end of the Permian.',
  },
  // Cooper and Grant 1975, Permian Brachiopods of West Texas III (sizes, spines); Grant 1966 and 1968, Stanley 2016 and 2020 (how their relatives lay in the
  // floor: abstracts only); genera per period from the Paleobiology Database. All of it in docs/research/permian/productid.md
  productid: {
    name: 'Spiny lamp shells', sub: 'productids · sunk in mud and sand', size: 0.08,
    facts: [['Width', '1 to 8 cm'], ['Spines', 'hollow, up to 7 cm long'], ['In the Permian', 'richer than ever']],
    text: 'A lamp shell that lies in the soft floor like a bowl, partly sunk in it. Long, hollow spines hold it there and keep it from sinking deeper, as snowshoes would. Spiny lamp shells are at their richest in this era, and the rocks of this reef have given up hundreds of kinds of lamp shells. At the end of the Permian almost all of them disappear.',
  },
  // Bain 1967 (where they stood in these mountains), Weller 1909 (the two kinds, West Texas), Webster and Lane 1967 (their crowns, a reef of the time in Nevada); the height is
  // an estimate from these. Hess 1999 and Hagdorn 2011: nearly all die out, and the later ones come from the few. All of it in docs/research/permian/crinoid.md
  crinoid: {
    name: 'Sea lilies', sub: 'gardens on their own gravel', size: 0.4,
    facts: [['Height', 'about 15 to 40 cm'], ['In the seas for', '200 million years by now'], ['At the end of the Permian', 'nearly all die out']],
    text: 'Sea lilies have filled the seas for 200 million years. They are animals. Here they stand beside the reef, on gravel made of the stems of their dead. At the end of the Permian nearly all of them die out. The sea lilies of every later sea, and the feather stars of today, descend from the few that came through.',
  },
  // McKinney and Wyse Jackson 2015, Treatise Online 66 (lace of the Glass Mountains); Moore and Dudley 1944 (ribbons, lumps, honeycombs); Cooper and Grant 1972
  // (they come first among the builders of these mounds); Girty 1908 (two and more rows to a rib). How lace feeds is known from living moss animals. All of it in
  // docs/research/permian/bryozoan.md
  bryozoan: {
    name: 'Lace moss animals', sub: 'colonies like stony lace, builders of the reef', size: 0.2,
    facts: [['Colony', '3 to 20 cm'], ['Each animal', 'smaller than a millimetre'], ['Food', 'sieved from the water']],
    text: 'Stony lace, with holes finer than a millimetre. Each rib held two or more rows of tiny animals with crowns of tentacles. Together they drew water through the mesh and sieved out their food. Others grew as ribbons, feathers and lumps. Grown together, they built much of this reef.',
  },
  // Kansas Geological Survey, "Fusulinids": single cells in a shell of lime, the size and shape of a grain of wheat, giants among single
  // cells, gone at the end of the Permian
  //   https://geokansas.ku.edu/fusulinids , https://www.kgs.ku.edu/Publications/ancient/f06_fusulin.html
  // Ross 1960, Contr. Cushman Found. Foram. Res. 11 (4), 117 to 133: those of these very rocks, 8 to 11 mm long, five to nine turns; Williams 1963,
  // Peabody Museum Bull. 18: 6 to 7 mm for one of them in the Hueco Mountains
  // Cooper and Grant 1972, Smithsonian Contr. Paleobiology 14, p. 78: beds of limestone "composed almost wholly of fusulinid shells"
  // All of it in docs/research/permian/fusulinid.md
  fusulinid: {
    name: 'Fusulinids', sub: 'single cells the size of a rice grain', size: 0.011,
    facts: [['Length', '6 to 11 mm'], ['Each one', 'a single cell in a shell'], ['Their shells', 'build whole beds of limestone']],
    text: 'The pale grains on the floor are not stone. Each is the shell of one single cell, coiled like a roll of paper and as large as a grain of rice: a giant among single cells. They lived in such numbers that their shells built whole beds of rock. None survives the end of the Permian.',
  },
  // US National Park Service, Guadalupe Mountains, "Geologic Formations": inland sea of Pangaea, the sea dries up and fills with salt, the reef is
  // buried and lifted out again. It says so of the Capitan reef, 15 million years younger and not far away
  //   https://www.nps.gov/gumo/learn/nature/geologicformations.htm
  // The depth of the basin is printed for that reef's time only (300 to 730 m: King 1948, USGS Prof. Paper 215); the desert: Mack 2003, New
  // Mexico Geol. Soc. Guidebook 54 (blown sand and salts). All of it in docs/research/permian/reef.md
  reef: {
    name: 'The reef', sub: 'the rim of a deep basin',
    facts: [['Sea', 'an inland sea of Pangaea'], ['Land around it', 'desert'], ['Today', 'mountains in West Texas']],
    text: 'The reef stands at the rim of a basin hundreds of metres deep, in an inland sea of the single great continent, Pangaea. The land around it is desert. Later this sea dries up and fills with salt, and the reefs are buried. Today they stand in the Texan desert again, as mountain walls.',
  },
};
