// ============================================================================
// silurian: a lagoon behind a reef, about 425 million years ago
// ============================================================================
// ERA is what the engine asks an era for besides its world (see CLAUDE.md, "adding an era").
// One unit is one metre, as in every era. From the land to the open sea (floor.js): a shore of mud flats and low
// rock, a lagoon of pale lime mud 1 to 6 m deep, a reef ridge that rises to just under the surface and is cut by
// channels, and a fore reef that falls to 25 m. The surface is never far, and in the lagoon it fills half the
// picture.

// The sea (docs/briefs/silurian-plan.md: small, about 60 m from the shore to the foot of the fore reef and about
// 70 m along the reef). SEA: x and z of its middle, half its width (from the shore out to sea) and half its length
// (along the reef): a box with round corners, which is also the edge the player is held by. Its shore side lies
// where the lagoon is a metre deep, 3 to 4 m from the waterline: a diver needs 0.8 m of water. Four channels cross
// the reef inside it (floor.js). What lies outside is the backdrop in the haze.
const SEA = [4.3, 0, 31.5, 36];
// how far outside the sea a place lies, in metres (below 0: inside): the box above with corners of 8 m
const seaOut = (x, z) => { const a = abs(x - SEA[0]) - SEA[2] + 8, b = abs(z - SEA[1]) - SEA[3] + 8; return hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - 8; };

// the six test poses (position, look-at), the fixed poses of every check and the start; keys 1-6 in the dev pages
// only. The engine puts each on the sea floor: the second number is the height above it. All six lie in the sea.
// 1 the start: in the lagoon over the mud, towards the reef and the low sun
// 2 the shallows near the shore: in 1.5 m of water, 6 m from the waterline, looking along the mud toward the reef
//   (which is 30 m off: a dark band in the milk), across the light, the sun to the left. Until step 2 this pose
//   looked up at the land; the land cannot be shown from under water (the plan, "The shore comes later"), so it
//   is a backdrop at the rim of the window now, and the pose shows the mud that the animals of steps 5 and 6
//   will live on
// 3 a channel through the reef, from its mouth in the lagoon out to the blue
// 4 the reef crest from above: from just under the surface over a channel, along the crest
// 5 the fore reef from below, from its lower shoulder up to the crest
// 6 the lagoon from the reef: from a buttress of its slope along the inside of the reef, towards the sun: the reef
//   on the left, the lagoon and (30 m off, out of sight in the milk) the shore on the right
const POSES = [
  [-12, 1.35, 4, -2, -3.8, 9],
  [-25, 0.7, 8, -6, -2.9, -2],
  [-0.6, 1.6, -8, 14, -6.5, -8.8],
  [6.4, 5.1, 9.3, 4.6, -1.6, -6],
  [29, 1.3, 16, 12.5, -3.5, 5],
  [-2.1, 1.2, -18.2, -8, -3.8, 0],
];
// 60 s camera path (position + look-at, Catmull-Rom), all of it in the sea. From the start in the lagoon out
// through the narrow channel, down the fore reef to its lower shoulder and south along it, up again and back in
// through the wide channel, across the lagoon to the shore, past the headland in under two metres of water and
// back to the start. Over the mud of the lagoon it keeps 1.1 to 1.7 m above the floor, at the shore 0.7 m (the
// water is 1.8 m deep there), in the channels and over the fore reef 1.8 to 2.8 m (heights from the formula of
// floor.js; on the drawn floor the least is 0.65 m)
const PATH = new Float32Array([
  -12, -1.98, 4, -2, -3.8, 9,
  -6, -2.29, 6.6, 4, -4.6, 7.6,
  -1, -2.58, 7.9, 9, -6, 8.4,
  4, -3.06, 7.7, 14, -7, 9.2,
  9, -4.16, 8.3, 20, -9, 8,
  14.5, -6.94, 9, 24, -13, 2,
  20, -8.99, 6, 27, -17, -4,
  26, -16.39, 0, 30, -20, -10,
  30, -19.57, -7, 24, -17, -16,
  27.5, -17.44, -13, 16, -9, -12,
  21, -14.51, -11.5, 10, -6.5, -9.4,
  14.5, -4.8, -9.3, 4, -5.6, -8.1,
  8, -4.04, -9, -3, -5, -7.5,
  1.5, -3.45, -7.4, -9, -4.6, -7,
  -5, -3.14, -7.5, -16, -3.6, -4,
  -12, -2.44, -5, -22, -1.6, -1,
  -19, -1.57, -2, -27, 0.2, 1.5,
  -22.9, -1.19, 1.2, -27, 0.9, 3.5,
  -23.8, -1.05, 6.3, -27.5, 0.6, 9,
  -20, -1.3, 9, -12, -2.6, 8,
  -17, -1.47, 5.8, -7, -3.4, 6,
  -12.2, -1.95, 4.1, -2, -3.8, 9,
]);
const ERA = {
  views: POSES, fly: PATH,
  // Where the sunlight comes from under water (a direction, of any length), how bright the picture is, how strong
  // the shafts of light are. An evening sun: its light comes down 54 degrees off the vertical, so a shadow is 1.4
  // times as long as what throws it is high. That is lower than water lets light in: under a flat surface no
  // light is more than 48.6 degrees off the vertical, however low the sun stands, and no shadow longer than 1.1
  // times the height. Step 1 kept to that (46 degrees) and its pictures read as midday; the plan asks for long
  // shadows and long slanting shafts (step 1b), and the eye does not measure the angle. The sun of the air, which
  // lights the land and stands in the sky, is water.js's own (sgSunAir). The light comes along the reef and a
  // little from the sea: the channels and the fore reef are lit from the side, the ripple marks of the lagoon
  // across their crests
  sun: [0.339, 0.588, 0.734], expo: 0.72, rays: 0.6,
  // how high and how deep the player can swim, and how far: the sea above (the engine takes four numbers as a box
  // with round corners). The top is 0.3 m under the surface: a diver fits into a metre of water
  top: -0.3, bottom: -26.5, edge: SEA,
  // what the loading bar says while the rock is made, its mesh, the scattering, the meshes and the first picture
  load: ['Raising the reef…', 'Letting the lime mud settle…', 'Breaking off reef stone…', 'Stirring the lagoon…', 'Letting the evening sun in…'],
  // the soundscape (engine/audio.js): quiet. A little rumble, the wash of the surface as lapping and surf (wash()
  // below), a low drone of two notes that leaves the water room to be heard. No bubbles, no chimes, no calls
  sound: { vol: 0.72, rumble: 0.08, wash: 0.36, drone: [61.74, 92.5], bubbles: 0, chimes: 0, calls: 0 },
  // How loud the wash is at this moment (the engine's audio.js asks ten times a second). In the lagoon small waves
  // lap, one about every three seconds, each a swell of its own with quiet between; deep down one hears none of
  // them. Towards the reef the surf takes over: it comes in with each wave of the swell that carries the water to
  // and fro there (the clock of surfJ in water.js), loudest over the crest and in the channels, a murmur further
  // off, nothing at the shore
  wash() {
    const z = F[CZ], t = F[TIME], q = F[CX] - sgReefX(z);
    const near = sstep(-24, -2, q) * sstep(40, 8, q);
    const wave = 0.5 + 0.5 * sin(t * 0.9 - z * 0.12 + 0.5 * sin(t * 0.13 + 1.3));
    const lap = 0.5 + 0.5 * sin(t * 2.1 + 0.8 * sin(t * 0.37));
    return 0.07 + lap * lap * lap * (0.85 + 0.25 * sin(t * 0.23)) * (1 - 0.75 * near) * sstep(-14, -3, F[CY]) + near * (0.1 + 1.05 * wave * wave * (0.75 + 0.25 * sin(t * 0.11 + z * 0.05)));
  },
  // Once per frame, before the picture is drawn: the era's own numbers in the uniform buffer UB. The share of
  // lagoon water at the camera (the second water of water.js): all of it 5 m inside the middle of the reef ridge,
  // none 5 m outside. And the exposure: lower in the bright milk of the lagoon, rising a little with the depth
  // outside (a little only: it is evening, and the deep fore reef is to be dusky, not as bright as the lagoon).
  // It runs in every frame and must not allocate
  tick() {
    const z = F[CZ], q = F[CX] - (4 + 1.6 * sin(z * 0.071 + 1.3) + 0.8 * sin(z * 0.19 + 0.4));
    let k = (5 - q) / 10; k = k < 0 ? 0 : k > 1 ? 1 : k; k = k * k * (3 - 2 * k);
    let d = (-F[CY] - 6) / 16; d = d < 0 ? 0 : d > 1 ? 1 : d;
    UB[U_ZONE] = k;
    UB[U_EXPO] = ERA.expo * (0.86 - 0.1 * k + 0.05 * d);
  },
  // For tools/floor.mjs: the floor of the formula against the floor that is drawn. fn: the function of the shaders
  // (in every shader of an animal), twin: the same in JavaScript, box: where to look (x and z from, x and z to),
  // where: whether the formula is meant to be the drawn floor at a place: the mud under water, at least 3 m
  // (four cells of the density grid) from any rock. The density adds lumps to rock, and surface nets carry them
  // a cell or two into the mud: in the mouth of a channel the drawn mud is 5.2 mm off, 2.5 m from the rock.
  // keep: how far the two may be apart there, in metres
  qaFloor: {
    fn: 'sgFloor', twin: (x, z) => sgFloor(x, z), box: [-30, -36, 3, 36], keep: 0.005,
    where: (x, z) => {
      if (sgFloor(x, z) > -0.3 || sgRock(x, z) > 0) return false;
      for (let k = 0; k < 36; k++) { const r = 1 + k % 3; if (sgRock(x + r * cos(k * PI / 6), z + r * sin(k * PI / 6)) > 0) return false; }
      return true;
    },
  },
};
