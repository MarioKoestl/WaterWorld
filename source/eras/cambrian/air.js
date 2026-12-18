// ============================================================================
// cambrian: water and light
// ============================================================================
// Golden green (docs/briefs/cambrian-look.md, mood B, Mario's pick): warm green water, clear near and deep far, a low
// golden sun that comes along the wall, long shafts down the basin beside it, soft flecks where they land, and the
// drifting snow glowing in them. The real basin was probably dim: this light is a liberty, and the menu text says so.
// How it looked is not known from fossils. See today's air.js for what the engine reads from AIR and LIGHT.
// The water moves (docs/briefs/cambrian-life.md, stage A, after stages J to L of ordovician-life.md). One current
// for the whole basin, along the foot of the wall towards the south and a little away from it: the way the shafts
// of light fall, and in test poses 1 and 5 from the far side of the garden towards the viewer, so that one sees a
// gust come. It is the same current in JavaScript, for what is laid out at load time (the threads of the algae
// trail down it: FLOWY is the yaw of a leaf that does) and for what the zoo has to follow (the jellyfish): keep
// FLOWJ equal to FLOW below, and DRIFTJ to the two horizontal numbers of DRIFT.
const FLOWJ = [-0.14, -0.99];
const FLOWY = atan2(FLOWJ[1], FLOWJ[0]);
const DRIFTJ = [-0.007, -0.0495];
// This is deep, still water, far from the waves: the current is slow, 5 cm/s on the mean, and it swells and ebbs
// in long soft gusts. Three sets under each other: one that passes in 34 s, whose water comes faster than it goes
// (a second wave of half the length rides on it: the front of a gust is steeper than its tail), one of 21 s across
// it, and a slow swell of 58 s. The first two travel down the current at half a metre a second, 17 and 10 m from
// front to front. gustJ says how strong the current is at a place and a time: 0.1 in the deepest lull, 1 on
// average, 1.9 in the strongest gust. It is the twin of gust() in AIR below, gustSJ the twin of gustS(): change
// one, change the other. That the current came in gusts, and every number of it, is our estimate, not from a source.
const gustJ = (x, z, t) => {
  const u = x * FLOWJ[0] + z * FLOWJ[1], v = -x * FLOWJ[1] + z * FLOWJ[0];
  const pa = t * 0.185 - u * 0.37 + 0.6 * sin(v * 0.11 + t * 0.03);
  const a = 0.88 * (sin(pa) + 0.3 * sin(2 * pa));
  const b = sin(t * 0.3 - u * 0.6 + v * 0.17 + 1.7);
  const c = sin(t * 0.108 + u * 0.02);
  return max(1 + 0.45 * a + 0.25 * b + 0.2 * c, 0.1);
};
// The surge: how many seconds of travel something that drifts with the water is ahead of the mean current. It is
// the integral of the gust's excess over time, every term of gustJ integrated on its own with its inner wobble
// held still, so it is a sum of cosines and bounded: 5.15 s at most, 26 cm at the speed of the current. Its slope
// in time is the excess itself, so what drifts moves at DRIFT times the gust where it is, and nothing is ever a
// growing sum that runs away.
const gustSJ = (x, z, t) => {
  const u = x * FLOWJ[0] + z * FLOWJ[1], v = -x * FLOWJ[1] + z * FLOWJ[0];
  const pa = t * 0.185 - u * 0.37 + 0.6 * sin(v * 0.11 + t * 0.03);
  return -2.140541 * cos(pa) - 0.321081 * cos(2 * pa)
    - 0.833333 * cos(t * 0.3 - u * 0.6 + v * 0.17 + 1.7)
    - 1.851852 * cos(t * 0.108 + u * 0.02);
};
const AIR = /*wgsl*/`
// how much light the water scatters (SIG) and swallows (KD) per metre, for red, green and blue. Little scatter: near
// things keep their colour (the milky veil is gone), yet enough for the shafts to stand in the water. Red is
// swallowed most, then blue: the light that is left deep down and far off is green, darker and cooler than the gold
// of the sun near the light
const SIG = vec3f(.027, .019, .022);
const KD = vec3f(.023, .017, .024);
// the colour of the water itself: a deep green with some blue in it. It is dark, so that what is far off sinks into
// a deep green and not into a pale veil, and cool, so that the gold of the sun has something to stand against
const WCOL = vec3f(.11, .31, .25);
// the light from above: gold (red is swallowed on its long way down, so it starts out strong), and it wins against
// the light from all around
const SUNC = vec3f(6.4, 3.2, 1.2);
// the light that comes from all around: a cool green, and weak, so that shadows are deep but not blind; and the
// little that is left of it in the deepest dark
const AMB = vec3f(.15, .40, .40);
const AMB0 = vec3f(.006, .014, .012);
// what the shafts of light add to the colour of the water: gold
const RAYC = vec3f(.16, .10, -.04);
// The drifting particles, mud and marine snow: the tint of some of them, and how they travel, in metres per
// second: they sink at 8 cm/s as they always did, and the current carries them along FLOW at 5 cm/s on the mean
// (DRIFT; keep DRIFTJ above equal to its two horizontal numbers), which the gust takes from half a centimetre a
// second in the deepest lull to 9.5 in the strongest gust (snowDrift below).
// SNOWZ: the smallest and the largest of them. They are of three sizes (snowSize below), none larger than the
// smallest animal (the smallest Hallucigenia is 12 mm). They light up where a shaft is (snowLit below).
// SNOWB, the box of them that is kept round the camera, is 24 m instead of the engine's 44: with 60,000 of them
// in it (world.js; 70,000 were in the large one) they are five times as thick in the ten metres one sees them in.
// They are so much smaller, and light up so much nearer (snowLit), that those further off than 5 m send as much
// light to the eye as before, and all of them together 1.8 times as much: what there is more of is near the diver,
// where a speck has a size and one sees it travel. SNOWW is how far a speck wanders on its own, a seventh of what
// the engine gives it: with
// the engine's half metre a speck travels 15 cm/s by itself, three times the current, and no lull could be seen.
// No streaks (the engine's SNOWS): nothing here is fast. All of these are estimates for the eye, not from a source
const SNOWC = vec3f(1.5, 1.3, .8);
const DRIFT = vec3f(-.007, -.08, -.0495);
const SNOWZ = vec2f(.001, .008);
const SNOWB = 24.;
const SNOWW = .07;
// The one current of this sea (FLOWJ above), and its gusts: the twins gustJ and gustSJ above say what the numbers
// are, keep each pair equal. gust() is how strong the current is at a place and a time (0.1 in a lull, 1 on
// average, 1.9 in the strongest gust), gustS() the surge in seconds of travel, bounded, whose slope in time is the
// gust's excess
const FLOW = vec2f(-.14, -.99);
fn gust(p: vec2f, t: f32) -> f32 {
  let u = dot(p, FLOW); let v = dot(p, vec2f(0. - FLOW.y, FLOW.x));
  let pa = t * .185 - u * .37 + .6 * sin(v * .11 + t * .03);
  let a = .88 * (sin(pa) + .3 * sin(2. * pa));
  let b = sin(t * .3 - u * .6 + v * .17 + 1.7);
  let c = sin(t * .108 + u * .02);
  return max(1. + .45 * a + .25 * b + .2 * c, .1);
}
fn gustS(p: vec2f, t: f32) -> f32 {
  let u = dot(p, FLOW); let v = dot(p, vec2f(0. - FLOW.y, FLOW.x));
  let pa = t * .185 - u * .37 + .6 * sin(v * .11 + t * .03);
  return -2.140541 * cos(pa) - .321081 * cos(2. * pa)
       - .833333 * cos(t * .3 - u * .6 + v * .17 + 1.7)
       - 1.851852 * cos(t * .108 + u * .02);
}
// how far along a view the haze takes its brightness from the skylight there: about as far as one sees clearly. A
// wall further away than that does not darken the water in front of it at all (SKYO)
const SKYD = 45.;
const SKYO = 1.;
// the far window of light overhead, where the surface would be
const GLOW = vec3f(.62, .72, .38);
// the mud of the basin, from its dark to its pale: nearly grey, so that it takes the colour of the light that falls
// on it (gold in the sun, green in the shade) and has none of its own (look.js)
const MUD0 = vec3f(.30, .29, .26);
const MUD1 = vec3f(.44, .43, .39);
// how much of the sun comes through what is thin and alive: the cups of the tulip animals, sponges, jellyfish
const TRANS = 1.8;
// the cups of the tulip animals, from one to another: rose, so that they stand out from the green light
const CUP0 = vec3f(.66, .25, .34);
const CUP1 = vec3f(.74, .38, .44);
// this world has one kind of water: the second one of the engine is the same. (So the channel of the ground map that
// says where the second water is is free here: it holds how dense a garden stands, see look.js)
const SIGZ = SIG;
const KDZ = KD;
const KDF = KD;
const PCOL = WCOL;
const AMBZ = AMB;
const RAYCZ = RAYC;
`;
// LIGHT: the flecks of sunlight are soft, broad and slow (caus, caus2): this surface is far away. The drifting snow
// lights up inside a shaft (snowLit, with fleck: the pattern of the engine's shafts, W_RAYS in shaders.js: change
// one, change the other). Overhead a far window of light,
// brightest where the sun stands (above). Only the last metres under it fade into it (veil): the top of the wall
// stands dark against the light
const LIGHT = /*wgsl*/`
fn fleck(p: vec3f) -> f32 {
  let q = cuv(p);
  return ss(.3, .7, textureSampleLevel(tW, sR, q / 27., 2.5).r) * ss(.15, .6, textureSampleLevel(tW, sR, q.yx / 11. + .3, 2.).r);
}
// On the ground: pools of light with wide, soft rims that wander slowly, on mud that is evenly lit between them.
// The pools are the smaller part of the ground. (The pattern of the shafts will not do here: it is bright nearly
// everywhere with dark veins, and dark veins on bright mud read as the shadows of something that floats over it.)
// Two looks at the mottling of the detail texture, drifting against each other
fn fleck2(p: vec3f) -> f32 {
  let q = cuv(p); let t = g.cam.w;
  let a = textureSampleLevel(tD, sR, q / 46. + vec2f(t * .0021, t * .0012), 0.).a;
  let b = textureSampleLevel(tD, sR, q.yx / 19. + vec2f(.37 - t * .0034, t * .0026), 0.).a;
  return ss(.44, .74, a) * ss(.36, .7, b);
}
fn caus(p: vec3f, d: f32) -> vec3f { return vec3f(mix(.62 + .8 * fleck2(p), .7, ss(60., 140., d))); }
fn caus2(p: vec3f, d: f32) -> f32 { return mix(.62 + .8 * fleck2(p), .7, ss(60., 140., d)); }
// (far away a flake is a point of one pixel, and many lit points on a dark wall read as a sky of stars: the flakes
// light up within some metres of the eye, where they have a size. From 3 m on they fade and at 10 m they are dark:
// it was 5 and 16 m while there were a fifth as many near the eye)
fn snowLit(p: vec3f) -> f32 { return (.06 + 5. * fleck(p)) * ss(10., 3., distance(p, g.cam.xyz)); }
// What is adrift in this water is of three kinds, and all of it is faint. Nine in ten are a fine dust of 1 to 2 mm,
// one in twelve a flake of 3 to 4.5 mm, and one in eighty a shred of 5 to 8 mm: none larger than the smallest
// animal that lives here. (Few large ones: a shred a metre from the eye that drifts into a shaft is a glowing
// ball.) a.w is the fourth random number of the particle
fn snowSize(a: vec4f) -> f32 {
  if (a.w < .908) { return SNOWZ.x + .001 * a.w / .908; }
  if (a.w < .988) { return .003 + .0015 * (a.w - .908) / .08; }
  return .005 + (SNOWZ.y - .005) * (a.w - .988) / .012;
}
// The specks surge with the gust that bends what stands: their speed down the current follows it, as a bounded
// shift along DRIFT (gustS) and not a growing sum, since a speck has no memory. They keep sinking as they did
fn snowDrift(a: vec4f, p: vec3f, t: f32) -> vec3f {
  let s = gustS(p.xz, t);
  return vec3f(DRIFT.x * s, 0., DRIFT.z * s);
}
// (the window is bright towards the sun and dim away from it. Lit evenly all round, it lays a pale, blank veil over
// every view that looks up into open water with the sun behind the viewer)
fn above(wp: vec3f, z: f32) -> vec3f {
  let V = normalize(wp - g.cam.xyz); let sd = max(dot(V, g.sun.xyz), 0.);
  let q = wp.xz;
  let s = textureSampleLevel(tW, sR, q / 60., 2.).r * .6 + textureSampleLevel(tW, sR, q.yx / 23. + .4, 2.5).r * .4;
  return GLOW * (.7 + .9 * s) * (.2 + .9 * sd * sd) + vec3f(1., .85, .5) * (pow(sd, 6.) * 2.5 + pow(sd, 60.) * 6.);
}
fn veil(c: vec3f, wp: vec3f) -> vec3f { return mix(c, GLOW * .4, ss(-5., -.5, wp.y)); }
`;
