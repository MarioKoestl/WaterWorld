// ============================================================================
// cambrian: a deep basin at the foot of a reef wall, about 508 million years ago
// ============================================================================
// ERA is what the engine asks an era for besides its world (see CLAUDE.md, "adding an era").
// One unit is one metre, as in every era, and everything alive has its real size (docs/briefs/scale.md, stage 3).
// What lives here was first built for a player 20 times smaller, at one unit for 5 cm. The rock keeps its shape and
// is read in metres now; the meshes of what is alive keep their old units and are made a twentieth by TS, and so are
// some distances in their shaders (TSC in swimmers.js).
const TS = 0.05;
// The sea (docs/briefs/cambrian-life.md, stage E): animals of 1 to 38 cm cannot fill a basin of 150 by 75 m, so the
// player swims one stretch of the wall, about 50 m along it and about 35 m out into the basin, and all the life of
// this world is spread through it (world.js). It is the stretch that has the most to show: the two large fallen
// blocks and three small ones, an overhang at the foot of the wall, a tongue of mud, a ledge 12 m up and the great
// ledge 20 m up. SEA: x and z of its middle, half its width (out from the wall) and half its length (along it): a box
// with round corners, whose east side is the wall itself. Rock and mud outside are the backdrop in the haze.
const SEA = [48, -16, 20, 26];
// how far outside the sea a place lies, in metres (below 0: inside): the box above with corners of 8 m
const seaOut = (x, z) => { const a = abs(x - SEA[0]) - SEA[2] + 8, b = abs(z - SEA[1]) - SEA[3] + 8; return hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - 8; };

// the six test poses (position, look-at), the fixed poses of every check and the start; keys 1-6 in the dev pages
// only. The engine puts each on the sea floor: the second number is the height above it. All six lie in the sea
// (SEA above). 1 among the tulip animals at the foot of the small block out on the mud (the player starts there), 2
// the wall from the basin, 3 from the ledge of the wall south along its foot, 4 from the tongue of mud up the wall,
// 5 over the open mud, 6 the wall and its great ledge from above
const POSES = [
  [35.6, 0.6, -34.5, 36.9, -47.3, -32.7],
  [33.5, 2.0, -24, 60, -41, -24],
  [62, 15.6, 7, 57, -41, -16],
  [38.5, 1.5, -19.5, 60, -45, -10],
  [31, 0.7, 2, 40, -46.8, -8],
  [45, 22, 6, 58, -36, -30],
];
// 60 s camera path (position + look-at, Catmull-Rom), all of it in the sea. It begins over the hollow in the south,
// goes north along the foot of the wall and over the tongue, round the large block and over the tulip animals of
// test pose 1, south again over the open mud, then up the wall to its great ledge and down again to where it began.
// Nowhere is it lower than 2.2 m over the mud (2.25 m next to the block at (40, -31), measured on the real sea floor;
// at its corners 2.6 m and more): nothing that keeps to the mud comes within 1.5 m of it
// (tools/ways.mjs measures that), and the paths of swimmers.js need not know where it is
const PATH = new Float32Array([
  42, -43.6, 8, 52, -47.5, 2,
  47, -44.9, 3, 54, -47.5, -2,
  50, -44.5, -4, 58, -44, -14,
  50, -41.3, -12, 56, -42, -24,
  49, -43.4, -22, 50, -45, -34,
  44, -43.5, -30, 40, -47, -33,
  38, -44.8, -34.5, 36, -47.3, -31,
  33, -44.6, -30, 34, -45, -18,
  32, -42.9, -20, 42, -44.5, -12,
  33, -42, -10, 44, -45, 0,
  36, -41, 0, 52, -40, 2,
  42, -37, 4, 62, -34, 4,
  50, -32, 2, 64, -30, -8,
  55, -27, -6, 60, -28, -24,
  54, -24, -16, 56, -26, -36,
  50, -22, -26, 54, -30, -40,
  45, -22, -34, 50, -36, -30,
  40, -26, -30, 46, -44, -20,
  37, -33, -22, 44, -46, -12,
  36, -39, -12, 42, -46.5, -2,
  38, -42.8, -4, 44, -47, 4,
  41, -43.6, 2, 47, -47.6, 6,
  44, -44.1, 4.5, 50, -47.8, 7,
]);
const ERA = {
  views: POSES, fly: PATH,
  // where the sun stands (a direction, of any length), how bright the picture is, how strong the shafts of light are.
  // A low sun, 30 degrees up, that comes along the line of the wall from the north and a little from the basin's
  // side: it lights the face of the wall, the wall's buttresses and the blocks cut it into shafts, and they run
  // down the basin beside the wall
  sun: [-0.1, 0.58, 1.0], expo: 0.57, rays: 0.36,
  // how high and how deep the player can swim, and how far: the sea above (the engine takes four numbers as a box
  // with round corners). The top is 12 m under where the surface would be
  top: -12, bottom: -52, edge: SEA,
  // what the loading bar says while the rock is made, its mesh, the scattering, the meshes and the first picture
  load: ['Raising the reef wall…', 'Letting the mud slide…', 'Breaking off blocks…', 'Stirring up the mud…', 'Letting a little light down…'],
  // the soundscape (engine/audio.js): deeper and quieter than today's. No surface wash and no calls: the surface is
  // far away and there are no whales yet
  sound: { vol: 0.7, rumble: 0.4, wash: 0, drone: [55, 82.41, 123.47, 185], bubbles: 0, chimes: 1, calls: 0 },
  // Once per frame, before the picture is drawn: the era's own numbers in the uniform buffer UB. One kind of water,
  // and an exposure that falls towards the top, where there is more light. It runs in every frame and must not allocate
  tick() {
    UB[U_ZONE] = 0;
    let k = (-F[CY] - 12) / 34; k = k < 0 ? 0 : k > 1 ? 1 : k;
    UB[U_EXPO] = ERA.expo * (0.6 + 0.4 * k);
  },
};
