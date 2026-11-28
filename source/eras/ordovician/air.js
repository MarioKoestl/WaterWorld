// ============================================================================
// ordovician: water and light
// ============================================================================
// A bright, warm, shallow sea in clear aquamarine water. After the dusk of the Cambrian, this is the first world
// that feels full. The surface is visible at 10 to 25 m, the flecks of sunlight land on pale mud. How it looked is
// not known from rock. See today's air.js for what the engine reads from AIR and LIGHT.
// Stage J1 in JavaScript: the same current as FLOW below, for what is placed at load time. The sea lilies lean
// with it (qa/ordovician.md, section S): their meshes bend towards their own +x, and the turn of every instance
// starts from FLOWA, the yaw about +y that carries model +x into the current (a turn by a about +y takes +x to
// (cos a, 0, -sin a)). Keep these two numbers equal to FLOW.
const FLOWJ = [0.722, -0.692];
const FLOWA = atan2(-FLOWJ[1], FLOWJ[0]);
// Stage K1: the current comes in gusts. Fronts of faster water travel down it at about 1 m/s: one set 19 m apart
// that passes in 20 s, a shorter set of 10 m across them, and a slow swell of 76 s under both. gustJ says how
// strong the current is at a place and a time: about 0.1 in a lull, 1 on average, up to 1.9 in a gust. It is the
// twin of gust() in AIR below, gustSJ the twin of gustS(): change one, change the other. That the current came in
// gusts is our conclusion, not from a source.
const gustJ = (x, z, t) => {
  const u = x * FLOWJ[0] + z * FLOWJ[1], v = -x * FLOWJ[1] + z * FLOWJ[0];
  const a = sin(t * 0.31 - u * 0.33 + 0.6 * sin(v * 0.11 + t * 0.05));
  const b = sin(t * 0.53 - u * 0.61 + v * 0.17 + 1.7);
  const c = sin(t * 0.083 + u * 0.02);
  return max(1 + 0.45 * a + 0.25 * b + 0.2 * c, 0.1);
};
// The surge: how many seconds of travel something that drifts with the water is ahead of the mean current. It is
// the integral of the gust's excess over time, every term of gustJ integrated on its own with its inner wobble
// held still, so it is a sum of cosines and bounded: 4.33 s at most, about 0.55 m at the speed of the drifting
// specks. Its slope in time is the excess itself, so a speck moves at DRIFT times the gust where it is, and
// nothing is ever a growing sum that runs away.
const gustSJ = (x, z, t) => {
  const u = x * FLOWJ[0] + z * FLOWJ[1], v = -x * FLOWJ[1] + z * FLOWJ[0];
  return -1.451613 * cos(t * 0.31 - u * 0.33 + 0.6 * sin(v * 0.11 + t * 0.05))
    - 0.471698 * cos(t * 0.53 - u * 0.61 + v * 0.17 + 1.7)
    - 2.409639 * cos(t * 0.083 + u * 0.02);
};
// the horizontal part of DRIFT below, for what the surge carries in JavaScript (the zoo): keep it equal to it
const DRIFTJ = [0.159, -0.152];
const AIR = /*wgsl*/`
// scatter (SIG) and absorption (KD) per metre: red swallowed fast, green and blue last, so that the water reads
// aquamarine at distance, greener the further one looks. Visibility about 60 m
const SIG = vec3f(.028, .017, .020);
const KD = vec3f(.028, .012, .017);
// the colour of the water itself: clear aquamarine
const WCOL = vec3f(.12, .44, .48);
// the sunlight under the surface: strong, a little warm
const SUNC = vec3f(2.4, 2.2, 1.6);
// the light from all around: aquamarine, and the little left in the dark
const AMB = vec3f(.18, .50, .54);
const AMB0 = vec3f(.004, .012, .014);
// what the shafts of light add to the colour of the water
const RAYC = vec3f(.06, .05, .01);
// Drifting particles. Stage L1: the current runs at 22 cm/s on the mean, which the gust (gust() below) takes from
// almost nothing in a lull to 42 cm/s in the strongest one. DRIFT lies along FLOW and sinks 5 cm/s besides. Keep
// DRIFTJ above equal to its two horizontal numbers.
// Stage L2: SNOWB, the box of them that is kept round the camera, is 24 m instead of the engine's 44, so the same
// specks are ten times as thick in the twelve metres one sees them in. Their sizes are three, in snowSize below.
// Stage L3: SNOWS, a speck is drawn stretched along what it travels in a sixth of a second: a point in a lull, a
// short dash in a gust. SNOWW is how far a speck wanders on its own, a sixth of what the engine gives it: in this
// water it is the current that carries a speck, and a wander of half a metre would never let one come to rest in a
// lull. All of these are estimates for the eye, not from a source
const SNOWC = vec3f(.8, .9, .8);
const DRIFT = vec3f(.159, -.05, -.152);
const SNOWZ = vec2f(.0012, .024);
const SNOWB = 24.;
const SNOWS = .16;
const SNOWW = .15;
// Stage J1: the one current of this sea. Everything the water moves follows it: the drifting particles above,
// and the ripple marks of the floor, whose crests run across it (look.js). It flows towards the south-east, and
// it is chosen so that the crests lie across the view in test poses 1 and 5. That one current made all of the
// ripples is our conclusion, not from a source. RIPK: the crests are TAU / RIPK = 9 cm apart
const FLOW = vec2f(.722, -.692);
const RIPK = 70.;
// Stage K1: the gust, and the surge of what drifts with it. The twins of gustJ and gustSJ above say what the
// numbers are: keep the two pairs equal. gust() is 0.1 in a lull, 1 on average, 1.9 in the strongest gust; gustS()
// is the surge in seconds of travel, bounded, and its slope in time is the gust's excess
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
// how far the haze takes its brightness from the skylight
const SKYD = 60.;
const SKYO = .8;
// the overhead surface glow
const GLOW = vec3f(.52, .70, .60);
// the pale lime mud of the sea floor
const MUD0 = vec3f(.32, .31, .27);
const MUD1 = vec3f(.44, .42, .36);
// translucency of thin living things (stage 1 has none, the constant stays for the shader)
const TRANS = 1.;
// one kind of water: the second one is the same
const SIGZ = SIG;
const KDZ = KD;
const KDF = KD;
const PCOL = WCOL;
const AMBZ = AMB;
const RAYCZ = RAYC;
`;
// LIGHT: the flecks of sunlight are clearer and tighter than in the deep Cambrian: the surface is 10 to 25 m above
// the floor. Overhead a bright wavy surface with the sun in it. Near the surface things fade into it (veil). The
// drifting particles light up in the shafts (snowLit)
const LIGHT = /*wgsl*/`
fn fleck(p: vec3f) -> f32 {
  let q = cuv(p);
  return ss(.28, .68, textureSampleLevel(tW, sR, q / 20., 2.).r)
       * ss(.20, .58, textureSampleLevel(tW, sR, q.yx / 9. + .3, 2.).r);
}
fn fleck2(p: vec3f) -> f32 {
  let q = cuv(p); let t = g.cam.w;
  let a = textureSampleLevel(tD, sR, q / 28. + vec2f(t * .003, t * .0018), 0.).a;
  let b = textureSampleLevel(tD, sR, q.yx / 12. + vec2f(.37 - t * .004, t * .003), 0.).a;
  return ss(.38, .68, a) * ss(.30, .64, b);
}
fn caus(p: vec3f, d: f32) -> vec3f { return vec3f(mix(.58 + .92 * fleck2(p), .68, ss(50., 120., d))); }
fn caus2(p: vec3f, d: f32) -> f32 { return mix(.58 + .92 * fleck2(p), .68, ss(50., 120., d)); }
fn snowLit(p: vec3f) -> f32 { return (.08 + 4. * fleck(p)) * ss(18., 5., distance(p, g.cam.xyz)); }
// Stage L2: what is adrift in this water is of three kinds. Five in six are a fine dust of a millimetre or two,
// then flakes of half a centimetre to one, and a few shreds up to 2.4 cm: none larger than the smallest animal
// that lives here. a.w is the fourth random number of the particle
fn snowSize(a: vec4f) -> f32 {
  if (a.w < .82) { return SNOWZ.x + .0018 * a.w / .82; }
  if (a.w < .97) { return .005 + .007 * (a.w - .82) / .15; }
  return .014 + SNOWZ.y * .42 * (a.w - .97) / .03;
}
// Stage K3: the drifting specks surge with the same gust that bends what stands. Their speed down the current
// follows it, as a bounded shift along DRIFT (gustS) and not a growing sum: a speck has no memory. How high the
// floor lies comes from the green byte of the ground map, which makeWorld writes for this (-40 m to 0 m, in steps
// of 16 cm).
// Stage L4: what lies within a hand's breadth of the mud answers it by its size. The fine dust is dragged by the
// water that stands on the floor and surges a third as much (stage K). The flakes and the shreds are the bed:
// 1.11 times the surge makes their speed nearly nothing in a lull and twice the mean in a gust, so they lie still
// and then skip off down the current, with a hop of a few centimetres while it lasts
fn snowDrift(a: vec4f, p: vec3f, t: f32) -> vec3f {
  let fh = textureSampleLevel(tM, sC, p.xz / 384. + .5, 0.).g * 40. - 40.;
  let hg = p.y - fh;
  var s = gustS(p.xz, t);
  var up = 0.;
  if (a.w < .82) {
    s *= .3 + .7 * ss(0., .5, hg);
  } else {
    let near = ss(.22, .02, hg);
    let gf = gust(p.xz, t);
    let hop = max(0., sin(t * 2.7 + a.x * 50. + a.z * 31.));
    s *= 1. + .11 * near;
    up = near * hop * hop * .05 * sat(gf - .7);
  }
  return vec3f(DRIFT.x * s, up, DRIFT.z * s);
}
fn above(wp: vec3f, z: f32) -> vec3f {
  let V = normalize(wp - g.cam.xyz); let sd = max(dot(V, g.sun.xyz), 0.);
  let q = wp.xz;
  let s = textureSampleLevel(tW, sR, q / 35., 2.).r * .6
        + textureSampleLevel(tW, sR, q.yx / 14. + .4, 2.).r * .4;
  return GLOW * (.8 + .8 * s) * (.3 + .8 * sd * sd)
       + vec3f(1., .95, .8) * (pow(sd, 8.) * 2. + pow(sd, 60.) * 5.);
}
// Stage L4: where the gust is strong it lifts fine mud off the floor. A pale veil over everything in the lowest
// 30 cm, thickest over the ripple patches (the same noise look.js reads for them), that comes in with the front
// and thins out behind it. It lies over the colour of a thing before the haze, which is what veil is for, so it
// pales the mud, the stones and the feet of what stands in it alike. It is added and not mixed in: a cloud of mud
// hanging in this much sunlight scatters light towards the eye, and at this exposure the lit floor is already far
// brighter than the colour of mud, so mixing towards that colour darkened the floor instead of paling it
fn veil(c: vec3f, wp: vec3f) -> vec3f {
  var o = c;
  let fh = textureSampleLevel(tM, sC, wp.xz / 384. + .5, 0.).g * 40. - 40.;
  let hg = wp.y - fh;
  if (hg < .36) {
    let rp = textureSampleLevel(tD, sR, wp.xz * .045 + .71, 0.).a;
    let lift = ss(.33, .0, hg) * ss(.6, 1.35, gust(wp.xz, g.cam.w)) * (.5 + .5 * ss(.5, .68, rp));
    o += GLOW * (sat(lift) * .8);
  }
  return mix(o, GLOW * .45, ss(-4., -.5, wp.y));
}
`;
