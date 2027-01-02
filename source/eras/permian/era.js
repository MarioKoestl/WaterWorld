// ============================================================================
// permian: a reef at the rim of a deep basin, about 280 million years ago
// ============================================================================
// ERA is what the engine asks an era for besides its world (see CLAUDE.md, "adding an era").
// One unit is one metre, as in every era. The Glass Mountains of West Texas, as docs/briefs/era-permian.md has them: the
// flat of a reef on one side, its winding rim, the wall in front of it and a slope that falls into a basin (floor.js),
// under a very strong sun and the sky of a desert (water.js).

// The sea (docs/briefs/permian-plan.md: about 60 m from the reef flat out over the basin and about 70 m along the rim). SEA:
// x and z of its middle, half its width (from the flat out) and half its length (along the rim): a box with round
// corners, which is also the edge the player is held by. The reef goes on beyond it as far as one sees, and out
// over the basin there is only water.
const SEA = [0, 0, 30, 35];
// how far outside the sea a place lies, in metres (below 0: inside): the box above with corners of 8 m
const seaOut = (x, z) => { const a = abs(x - SEA[0]) - SEA[2] + 8, b = abs(z - SEA[1]) - SEA[3] + 8; return hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - 8; };

// the six test poses (position, look-at), the fixed poses of every check and the start; keys 1-6 in the dev pages
// only. The engine puts each on the sea floor: the second number is the height above it. All six lie in the sea.
const POSES = [
  // 1 on the reef flat, over a place for sand, between low mounds towards the rim; the start
  [-22.5, 1.4, 14, -10, -4.6, 5],
  // 2 on the rim, looking along it: the flat on one side, the wall and the blue on the other
  [-13.6, 2, -24.5, -3.5, -5.4, -9],
  // 3 in front of the rim, looking back at the wall
  [7.4, 5, -4, -3.5, -6.8, 4],
  // 4 on the upper slope, where the sea lilies will stand (step 4), looking down the slope
  [4.6, 2, 17.4, 15, -21.5, 10],
  // 5 at the edge of the rim, looking out over the basin, the reef in the foreground: where Helicoprion will pass side on (step 6)
  [-14, 1.5, -25, 0, -7.5, -21],
  // 6 on the flat, looking up at the window and its sky
  [-20, 1.2, -8, -15.4, 3.4, -9.6],
];
// 60 s camera path (position + look-at, Catmull-Rom), 150 m, all of it in the sea. From the start over the sand and the mounds of
// the flat to the rim, over its edge and down in front of the wall, along it into a deep bay of the reef, out over the
// shoulder and along the upper slope, up again past a buttress to the rim, and over the flat back to the start. It
// keeps 1.1 m from the ground at the least
const PATH = new Float32Array([
  -22.5, -4.94, 14, -10, -4.6, 5,
  -19, -4.85, 11, -8, -5.2, 2,
  -15.5, -2.84, 7.6, -5, -5.4, 1,
  -11.6, -4.63, 5, 1, -5.5, -1,
  -7.5, -4.53, 2.2, 6, -6, -4,
  -2.4, -1.7, 0.2, 10, -8, -8,
  3, -3.2, -2.2, 10, -13, -13,
  7.4, -7.6, -7, 3, -13.5, -20,
  6, -10.6, -13, -5, -12, -26,
  2.6, -13.04, -18, -10, -10, -28,
  2.6, -15.63, -22.4, 2, -17, -34,
  6.4, -17.75, -24, 14, -22, -24,
  11, -19.97, -20, 20, -24, -8,
  13.6, -16.8, -12, 16, -21, 2,
  14.4, -14.83, -3, 9, -17, 12,
  13.6, -14.41, 6, 0, -11, 14,
  11, -12.4, 13.4, -4, -7, 18,
  7, -8.8, 18.6, -8, -5, 24,
  1.6, -4.2, 22.4, -14, -5, 26,
  -4.4, -2.19, 23.8, -20, -6, 22,
  -10.6, -4.48, 22.8, -24, -6.4, 14,
  -17, -4.6, 20, -20, -5.4, 6,
  -22.5, -4.94, 14, -10, -4.6, 5,
]);
const ERA = {
  views: POSES, fly: PATH,
  // Where the sunlight comes from under water (a direction, of any length): from over the basin and a little along the rim, so
  // that the wall stands in the light and the mounds throw their shadows onto the flat. 54 degrees over the horizon
  // under water, which is 39 in the air (water bends its light). A shadow is 0.7 times as long as what throws it is high
  sun: [0.46, 0.8, 0.36], expo: 0.76, rays: 0.6,
  // the shadow map covers this sea and what one sees beyond its edge: 4 cm to a point of it, so that the shadows are hard
  shadow: 80,
  // the ground is drawn twice, its depth first: the wall stands in front of much other rock, and the shader of the stone is dear
  groundDepth: 1,
  // how high and how deep the player can swim, and how far: the sea above (the engine takes four numbers as a box
  // with round corners)
  top: -0.5, bottom: -38, edge: SEA,
  // what the loading bar says while the ground is made, its mesh, the scattering, the meshes and the first picture
  load: ['Raising the reef…', 'Letting the slope fall away…', 'Scattering the sand…', 'Filling the basin…', 'Letting the desert sun in…'],
  // the soundscape (engine/audio.js): the wash of the waves on the reef (wash() below) and a deep slow drone out of the basin,
  // two notes a fifth apart. No bubbles, no chimes, no calls (step 7 of the plan finishes it)
  sound: { vol: 0.74, rumble: 0.14, wash: 0.42, drone: [36.71, 55], bubbles: 0, chimes: 0, calls: 0 },
  // How loud the wash is at this moment (the engine's audio.js asks ten times a second). A long swell comes in over the
  // basin and runs up on the rim, one wave about every eight seconds: loudest over the rim near the surface, a murmur over the
  // flat, nearly gone down the slope
  wash() {
    const t = F[TIME], z = F[CZ], q = F[CX] - pmRimX(z), w = 0.5 + 0.5 * sin(t * 0.78 - z * 0.06 + 0.6 * sin(t * 0.13 + 1.3));
    return (0.16 + (0.35 + 0.65 * sstep(-16, -2, q) * sstep(20, 4, q)) * w * w * (0.8 + 0.25 * sin(t * 0.11 + z * 0.05))) * sstep(-32, -3, F[CY]);
  },
  // Once per frame, before the picture is drawn: the era's own numbers in the uniform buffer UB. There is no second
  // water here. The exposure: the eye opens a little on the way down the slope, a little only: the deep is to be dark.
  // It runs in every frame and must not allocate
  tick() {
    let d = (-F[CY] - 8) / 26; d = d < 0 ? 0 : d > 1 ? 1 : d;
    UB[U_ZONE] = 0;
    fuTick();
    UB[U_EXPO] = ERA.expo * (1 + 0.45 * d);
  },
  // For tools/floor.mjs: the floor of the formula against the floor that is drawn. fn: the function of the shaders, twin: the
  // same in JavaScript, box: where to look (x and z from, x and z to): the sea and a little beyond it, where: the
  // sand of the flat. keep: how far the two may be apart there, in metres
  // the picture of the heap of shells, seen from above (fusulinid.js)
  skin: { size: 2048, data: () => { const p = FU_PIC; FU_PIC = null; return p; } },
  qaFloor: { fn: 'pmFloor', twin: (x, z) => pmFloor(x, z), box: [-32, -37, 32, 37], keep: 0.005, where: (x, z) => pmOut(x, z) < -5 && pmRock(x, z) < 0.05 },
};
