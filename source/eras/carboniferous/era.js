// ============================================================================
// carboniferous: a muddy bay at the edge of a swamp forest, about 308 million years ago
// ============================================================================
// ERA is what the engine asks an era for besides its world (see CLAUDE.md, "adding an era").
// One unit is one metre, as in every era. Mazon Creek in Illinois, as docs/briefs/era-carboniferous.md has it: a
// small bay of brown water over soft mud (floor.js), the forest on one side, a river in the corner, and a tide that
// goes out and comes in again (water.js).

// The sea (docs/briefs/carboniferous-plan.md: about 50 m from the shore out into the bay and about 60 m along the
// shore, 1 to 8 m deep). SEA: x and z of its middle, half its width (from the shore out) and half its length (along
// the shore): a box with round corners, which is also the edge the player is held by. Its shore side lies 3 to 4 m
// from the waterline, in 0.8 to 1 m of water: a diver needs that much. What lies outside is lost in the haze
// after 12 m.
const SEA = [0, 0, 25, 30];
// how far outside the sea a place lies, in metres (below 0: inside): the box above with corners of 8 m
const seaOut = (x, z) => { const a = abs(x - SEA[0]) - SEA[2] + 8, b = abs(z - SEA[1]) - SEA[3] + 8; return hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - 8; };

// the six test poses (position, look-at), the fixed poses of every check and the start; keys 1-6 in the dev pages
// only. The engine puts each on the sea floor: the second number is the height above it. All six lie in the sea.
const POSES = [
  // 1 the open mud, in 5 m of water, towards the shore and the sun; the start
  [2, 1.5, -9, -12, 0.9, 0],
  // 2 the shallows along the shore, where the stumps of the drowned forest will stand (step 2)
  [-15, 1.1, -24, -22, 0.3, -6],
  // 3 along the fallen tree, from its roots at the shore down to its crown, which is lost in the haze
  [-21.6, 1, -3.7, -8, -3, -6.3],
  // 4 down the middle one of the channels, out towards the deep bay
  [-14, 1.2, 4.8, -3, -4, 1.2],
  // 5 over the fan of mud into the mouth of the river, where the water is thickest
  [-13, 1.2, 20, -27, -1, 19.5],
  // 6 a metre and a half of water under the forest, looking up at the window
  [-20.5, 0.75, 6, -28, 9.6, 3],
];
// 60 s camera path (position + look-at, Catmull-Rom), 115 m, all of it in the sea. From the start over the place
// where the fallen tree will end and along it to the shore, under the forest through water of a metre and a half to
// the mouth of the river, over its fan, down into one channel and out with it to the deep end of the bay, and back
// up the other. It keeps 0.8 m above the floor at the least (at the shore, where the water is no deeper) and else
// 1 to 1.5 m. Since step 7 it looks where, on the mean of ten minutes, the most swims within 6 m of it, a little down to the mud, because
// nearly everything here lives in the lowest metre
const PATH = new Float32Array([
  2, -3.37, -9, -10, 0.91, 0,
  -3.2, -2.34, -4.9, -9.9, -3.14, -0.5,
  -8.8, -1.65, -2.9, -16.1, -3.11, 0.4,
  -14.4, -1.11, -2.7, -22.2, -2.73, -0.8,
  -19.3, -0.67, -2, -25.4, -2.46, 3.1,
  -22.4, -0.73, 0.8, -23.8, -2.35, 8.7,
  -22.3, -0.53, 5, -21.2, -2.32, 12.9,
  -21, -0.45, 9.5, -19.6, -2.24, 17.4,
  -19.2, -0.53, 15, -15.2, -2.15, 21.9,
  -15.2, -0.47, 19.5, -9.1, -2.09, 24.6,
  -10, -1.31, 20.5, -2.1, -2.44, 19.1,
  -5, -1.92, 16.8, 1.1, -3.54, 11.7,
  -1.5, -2.39, 11, -0.1, -4.01, 3.1,
  1.5, -3.36, 5.8, 1.5, -5.15, -2.2,
  6.5, -5.24, 1.6, 9.9, -6.7, -5.7,
  12.5, -5.45, -1.6, 17.6, -7.07, -7.7,
  15.5, -5.6, -7.2, 16.9, -7.22, -15.1,
  12, -5.95, -12.4, 9.3, -7.41, -19.9,
  6.5, -4.94, -13.6, -0.4, -6.4, -17.6,
  1.5, -4.6, -12.6, -6.4, -5.73, -11.2,
  0.4, -3.88, -10.4, -6.5, -4.04, -6.4,
  2, -3.37, -9, -10, 0.91, 0,
]);
const ERA = {
  views: POSES, fly: PATH,
  // The sun stands over the forest: the shafts come from the shore, between the crowns, and slant out into the bay.
  // 48 degrees over the horizon under water, which is 27 in the air (water bends its light): afternoon, not midday.
  // The water swallows much of the light, so the exposure is higher than in the clear seas
  sun: [-0.55, 0.743, 0.38], expo: 1.05, rays: 0.5,
  // the shadow map covers this sea and what one sees beyond its edge: 2.5 cm to a point of it
  shadow: 52,
  // the stumps and the tree hide much of the ground, and the ground with its leaves is dear: it is drawn after them
  groundLast: 1,
  // how high and how deep the player can swim, and how far: the sea above (the engine takes four numbers as a box
  // with round corners). The top is 0.3 m under the surface: a diver fits into a metre of water
  top: -0.3, bottom: -8.8, edge: SEA,
  // what the loading bar says while the ground is made, its mesh, the scattering, the meshes and the first picture
  load: ['Flooding the forest…', 'Letting the mud settle…', 'Letting the tide in…', 'Stirring up the mud…', 'Letting the light through the crowns…'],
  // the soundscape (engine/audio.js): a small still bay, muffled and close. Hardly any rumble, the lapping at the shore (wash()
  // below), a slow drip from the crowns (drips()), a low drone of two notes a fifth apart, and the gas that bubbles out of the mud.
  // A bubble rings at 3.3 Hz over its radius in metres: those of gas.js, 1 to 4 cm across, at 160 to 650 Hz. Nothing bright
  // comes through this water. No chimes, no calls, no surf
  sound: { vol: 0.72, rumble: 0.05, wash: 0.3, drone: [55, 82.41], bubbles: 1, bubbleHz: [165, 600], drips: 1.4, dull: 1500, chimes: 0, calls: 0 },
  // how loud the drops are that fall on the water from the trees: under the forest one hears each, out in the bay and deep down
  // hardly one
  drips: () => (0.08 + 0.92 * sstep(-2, -20, F[CX])) * sstep(-6, -0.8, F[CY]),
  // How loud the wash is at this moment (the engine's audio.js asks ten times a second): the water laps at the
  // shore, a small wave about every four seconds with quiet between, and no surf anywhere. Loud in the shallows
  // under the forest, faint out in the bay and near the floor there
  wash() {
    const t = F[TIME], lap = 0.5 + 0.5 * sin(t * 1.55 + 0.9 * sin(t * 0.31));
    return 0.06 + lap * lap * lap * lap * (0.8 + 0.3 * sin(t * 0.23)) * (0.35 + 0.65 * sstep(8, -20, F[CX])) * sstep(-7, -1, F[CY]);
  },
  // Once per frame, before the picture is drawn: the era's own numbers in the uniform buffer UB. The share of the
  // river's water at the camera (the second water of water.js; cbPlume in floor.js, written out here because this
  // runs in every frame and must not allocate). And the exposure
  tick() {
    const x = F[CX] - CB_RV[0], z = F[CZ] - CB_RV[1], s = x * CB_RV[2] + z * CB_RV[3];
    const n = z * CB_RV[2] - x * CB_RV[3] - 1.3 * sin(0.17 * s + 0.3) + 0.38, o = s > 0 ? s : 0;
    const a = (s > 2 ? s - 2 : 0) / 24, b = n / (9 + 0.25 * o);
    let k = (1.15 - sqrt(a * a + b * b)) / 0.7; k = k < 0 ? 0 : k > 1 ? 1 : k; k = k * k * (3 - 2 * k);
    UB[U_ZONE] = k;
    UB[U_EXPO] = ERA.expo;
    // the anemones that the diver comes near to pull in (standing_essexella.js)
    esTick();
  },
  // For tools/floor.mjs: the floor of the formula against the floor that is drawn. fn: the function of the shaders,
  // twin: the same in JavaScript, box: where to look (x and z from, x and z to): the sea and a little beyond it,
  // where: all of the mud that is under water. keep: how far the two may be apart there, in metres
  qaFloor: { fn: 'cbFloor', twin: (x, z) => cbFloor(x, z), box: [-31, -33, 28, 33], keep: 0.005, where: (x, z) => cbFloor(x, z) < -0.05 },
};
