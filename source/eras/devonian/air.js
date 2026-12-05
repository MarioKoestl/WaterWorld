// ============================================================================
// devonian: water and light
// ============================================================================
// Olive-green open water over the Cleveland Shale, about 360 Ma. Thick with plankton near the surface, brownish and
// dim below 30 m, nearly black at the floor. Visibility about 30 m near the surface, 15 m near the floor.
// See today's air.js for what the engine reads from AIR and LIGHT.
// The water moves (qa/devonian.md, section W, after stages J to L of ordovician-life.md). One current for the whole
// sea, towards -x and a little +z: across the view of test pose 1, where the player starts, so that what drifts
// crosses the picture there. It is the same current in JavaScript, for what the zoo has to follow (the driftwood):
// keep FLOWJ equal to FLOW below, and DRIFTJ to the two horizontal numbers of DRIFT.
const FLOWJ = [-0.8, 0.6];
const DRIFTJ = [-0.12, 0.09];
// The current comes in gusts, as in the Ordovician: fronts of faster water travel down it at about 1 m/s, one set
// 19 m apart that passes in 20 s, a shorter set of 10 m across them, and a slow swell of 76 s under both. gustJ
// says how strong the current is at a place and a time: 0.1 in the deepest lull, 1 on average, 1.9 in the strongest
// gust. It is the twin of gust() in AIR below, gustSJ the twin of gustS() and gustYJ that of gustY(): change one,
// change the other. That the current came in gusts is our conclusion, not from a source.
const gustJ = (x, z, t) => {
  const u = x * FLOWJ[0] + z * FLOWJ[1], v = -x * FLOWJ[1] + z * FLOWJ[0];
  const a = sin(t * 0.31 - u * 0.33 + 0.6 * sin(v * 0.11 + t * 0.05));
  const b = sin(t * 0.53 - u * 0.61 + v * 0.17 + 1.7);
  const c = sin(t * 0.083 + u * 0.02);
  return max(1 + 0.45 * a + 0.25 * b + 0.2 * c, 0.1);
};
// The surge: how many seconds of travel something that drifts with the water is ahead of the mean current. It is
// the integral of the gust's excess over time, every term of gustJ integrated on its own with its inner wobble
// held still, so it is a sum of cosines and bounded: 4.33 s at most, 0.65 m at the speed of the drifting specks.
// Its slope in time is the excess itself, so a speck moves at DRIFT times the gust where it is, and nothing is
// ever a growing sum that runs away.
const gustSJ = (x, z, t) => {
  const u = x * FLOWJ[0] + z * FLOWJ[1], v = -x * FLOWJ[1] + z * FLOWJ[0];
  return -1.451613 * cos(t * 0.31 - u * 0.33 + 0.6 * sin(v * 0.11 + t * 0.05))
    - 0.471698 * cos(t * 0.53 - u * 0.61 + v * 0.17 + 1.7)
    - 2.409639 * cos(t * 0.083 + u * 0.02);
};
// How much of the surge reaches a depth (y in metres, below 0): all of it in the upper 10 m, where the wind and
// the waves drive the water, then less and less, and a third from 40 m down to the floor. The mean current is the
// same at every depth, only its coming and going fades (estimate)
const gustYJ = (y) => 1 - 0.6667 * sstep(-10, -40, y);
const AIR = /*wgsl*/`
// how much light the water scatters (SIG) and swallows (KD) per metre: olive-green water, murkier than today's.
// Green scatters and absorbs least, so green light travels furthest: the far distance is green
const SIG = vec3f(.048, .030, .042);
const KD = vec3f(.052, .020, .038);
// the colour of the water itself: olive green
const WCOL = vec3f(.10, .28, .15);
// the colour of the sunlight under the surface: golden warm, strong
const SUNC = vec3f(2.8, 2.2, 1.0);
// the light that comes from all around: a cool olive green, and the deep dark near the floor
const AMB = vec3f(.10, .28, .18);
const AMB0 = vec3f(.002, .006, .004);
// what the shafts of light add to the colour of the water: golden green
const RAYC = vec3f(.08, .06, .01);
// Drifting particles (marine snow, dead plankton), green-brown the larger they are. This is deep, open water:
// they sink at 4 cm/s and the current carries them sideways at 15 cm/s on the mean (DRIFT: 15 cm/s along FLOW, and
// the sinking). The gust (gust() below) takes that from 1.5 cm/s in the deepest lull to 28 cm/s in the strongest
// gust in the upper water, and from 10 to 20 cm/s near the floor (gustY). Keep DRIFTJ above equal to the two
// horizontal numbers.
// SNOWB, the box of them that is kept round the camera, is 24 m instead of the engine's 44, and world.js puts
// 23,000 in it where 14,000 were in the large one: ten times as thick in the twelve metres one sees them in.
// Their sizes are three, in snowSize below; SNOWZ is the smallest and the largest of them.
// SNOWS: a speck is drawn stretched along what it travels in a sixth of a second, so a point in a lull and a short
// dash in a gust. SNOWW is how far a speck wanders on its own, a fifth of what the engine gives it: in this water
// it is the current that carries a speck. All of these are estimates for the eye, not from a source
const SNOWC = vec3f(.8, .7, .3);
const DRIFT = vec3f(-.12, -.04, .09);
const SNOWZ = vec2f(.0012, .022);
const SNOWB = 24.;
const SNOWS = .16;
const SNOWW = .1;
// The one current of this sea (FLOWJ above), and its gusts: the twins of gustJ, gustSJ and gustYJ above say what
// the numbers are, keep each pair equal. gust() is how strong the current is at a place and a time (0.1 in a lull,
// 1 on average, 1.9 in the strongest gust), gustS() the surge in seconds of travel, bounded, whose slope in time
// is the gust's excess, and gustY() how much of both reaches a depth (all of it down to 10 m, a third from 40 m)
const FLOW = vec2f(-.8, .6);
fn gust(p: vec2f, t: f32) -> f32 {
  let u = dot(p, FLOW); let v = dot(p, vec2f(0. - FLOW.y, FLOW.x));
  let a = sin(t * .31 - u * .33 + .6 * sin(v * .11 + t * .05));
  let b = sin(t * .53 - u * .61 + v * .17 + 1.7);
  let c = sin(t * .083 + u * .02);
  return max(1. + .45 * a + .25 * b + .2 * c, .1);
}
fn gustS(p: vec2f, t: f32) -> f32 {
  let u = dot(p, FLOW); let v = dot(p, vec2f(0. - FLOW.y, FLOW.x));
  return -1.451613 * cos(t * .31 - u * .33 + .6 * sin(v * .11 + t * .05))
       - .471698 * cos(t * .53 - u * .61 + v * .17 + 1.7)
       - 2.409639 * cos(t * .083 + u * .02);
}
fn gustY(y: f32) -> f32 { return 1. - .6667 * ss(-10., -40., y); }
// how far the haze takes its brightness from the skylight: about 30 m (how far one sees near the surface)
const SKYD = 30.;
const SKYO = .5;
// the sky seen through the surface from below, and the sun in it
const SKY = vec3f(.22, .50, .28);
const SUNG = vec3f(.90, .80, .50);
// one kind of water: the second zone is the same
const SIGZ = SIG;
const KDZ = KD;
const KDF = KD;
const PCOL = WCOL;
const AMBZ = AMB;
const RAYCZ = RAYC;
`;
// LIGHT: strong flecks near the surface that fade quickly with depth (gone by 25 m). Particles glow in the shafts
// only in the upper water; they are of three sizes (snowSize) and surge with the gusts (snowDrift). The surface is
// a bright green window. A faint milky layer lies just above the floor
const LIGHT = /*wgsl*/`
fn caus(p: vec3f, d: f32) -> vec3f {
  let q = cuv(p);
  let o = vec2f(.003, .002);
  let a = vec3f(textureSample(tW, sR, q / 4.2 + o).r, textureSample(tW, sR, q / 4.2).r, textureSample(tW, sR, q / 4.2 - o).r);
  let b = textureSample(tW, sR, q.yx / 8.5 + .3).r;
  let c = min(pow(a, vec3f(2.2)) * 4.5 * (.45 + b * 1.1), vec3f(3.5));
  return mix(c, vec3f(.33), ss(8., 25., d));
}
fn caus2(p: vec3f, d: f32) -> f32 {
  let q = cuv(p);
  let c = min(pow(textureSample(tW, sR, q / 5.3).r, 1.5) * 2.4, 2.5);
  return mix(c, .33, ss(8., 25., d));
}
fn snowLit(p: vec3f) -> f32 {
  let q = cuv(p);
  let f = ss(.3, .7, textureSampleLevel(tW, sR, q / 22., 2.5).r) * ss(.2, .6, textureSampleLevel(tW, sR, q.yx / 10. + .3, 2.).r);
  return (.08 + 4.5 * f) * ss(14., 4., distance(p, g.cam.xyz)) * ss(-28., -4., p.y);
}
// What is adrift in this water is of three kinds, and all of it is faint. Seventeen in twenty are a fine dust of
// 1.2 to 2.4 mm, one in eight a flake of 4 to 8 mm, and a few are shreds of 1 to 2.2 cm: none larger than the
// smallest animal that lives here (a goniatite of 3 cm). Ten times as many of them as before, and so much smaller,
// send about as much light to the eye as the 14,000 flakes of 5 to 20 mm did (summed over all that are in view:
// 1.06 times as much at rest, 1.7 times when they are drawn as dashes), so the haze and the colour of the water
// stay what they were. a.w is the fourth random number of the particle
fn snowSize(a: vec4f) -> f32 {
  if (a.w < .85) { return SNOWZ.x + .0012 * a.w / .85; }
  if (a.w < .975) { return .004 + .004 * (a.w - .85) / .125; }
  return .010 + (SNOWZ.y - .010) * (a.w - .975) / .025;
}
// The specks surge with the gust: their speed down the current follows it, as a bounded shift along DRIFT (gustS)
// and not a growing sum, since a speck has no memory. Less of it the deeper they are (gustY)
fn snowDrift(a: vec4f, p: vec3f, t: f32) -> vec3f {
  let s = gustS(p.xz, t) * gustY(p.y);
  return vec3f(DRIFT.x * s, 0., DRIFT.z * s);
}
fn above(wp: vec3f, z: f32) -> vec3f {
  let v = wp - g.cam.xyz; let d = length(v); let V = v / d;
  let fl = ss(200., 50., d);
  let s = (textureSample(tW, sR, wp.xz / 14.).ba + textureSample(tW, sR, wp.zx / 5.5 + .2).ba * .7 + textureSample(tW, sR, wp.xz / 38. + .5).ba * .6) * fl;
  let n = normalize(vec3f(-s.x * .7, -1., -s.y * .7));
  let ci = sat(dot(V, -n));
  let k = 1. - 1.769 * (1. - ci * ci);
  let win = ss(0., .2, k);
  let rr = refract(V, n, 1.33);
  let sd = max(dot(rr, g.sun.xyz), 0.);
  let fr = pow(1. - sqrt(max(k, 0.)), 5.);
  let sky = (SKY * 1.3 * clamp(1. + 3.2 * (s.x * .6 - s.y * .8), .3, 2.5) + SUNG * (pow(sd, 50.) * 1.5 + pow(sd, 400.) * 10.)) * (1. - fr);
  let R = reflect(V, n);
  let refl = fogIn(wp, R, 250., z, g.sun.xyz) * 1.1;
  return mix(refl, sky, win);
}
fn veil(c: vec3f, wp: vec3f) -> vec3f {
  let f = ss(-40., -44., wp.y);
  return mix(c, c * vec3f(.8, .85, .75) + vec3f(.008, .010, .006), f * .35);
}
`;
