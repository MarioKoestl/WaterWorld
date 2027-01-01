// ============================================================================
// permian: water and light
// ============================================================================
// Hard light and deep colour (docs/briefs/era-permian.md, "Atmosphere"). One water: very clear, violet-blue over the
// reef and indigo, nearly black, down the basin, with about 45 m of sight. The sun is very strong and a little warm: it
// stands over the basin, half way up the sky, comes down in sharp shafts and throws hard shadows over the reef. The
// surface has waves, and through its window one sees the sky of a desert: pale, yellowish pink, hazy with dust. How the
// water and the sky looked is not known from rock. See today's air.js for what the engine reads from AIR and LIGHT.
// (This file is the air.js of the other eras. It has another name because it has to be read after floor.js: the
// surface below asks where the rim of the reef is, and the build reads the files of an era in the order of their names.)

// The current, in JavaScript, for what is placed at load time and for the zoo. It runs along the rim and a little out
// from it, steady and weak (an estimate, as all of it is). FLOWA is the yaw about +y that carries model +x into the
// current. Keep the two numbers equal to FLOW below
const FLOWJ = [0.1045, 0.9945];
const FLOWA = atan2(-FLOWJ[1], FLOWJ[0]);
// It is never quite even: fronts of faster water travel down it, one set 26 m apart that passes in 37 s, a shorter one
// of 14 m across it, and a slow swell of two minutes under both. gustJ: how strong the current is at a place and a time, 1 in the
// mean, 0.55 in a lull and 1.45 at the most (half of what it is in the Silurian). It is the twin of gust() in AIR below, gustSJ the twin of gustS(): change one, change the other
const gustJ = (x, z, t) => {
  const u = x * FLOWJ[0] + z * FLOWJ[1], v = -x * FLOWJ[1] + z * FLOWJ[0];
  return 1 + 0.22 * sin(t * 0.17 - u * 0.24 + 0.6 * sin(v * 0.11 + t * 0.03)) + 0.13 * sin(t * 0.31 - u * 0.45 + v * 0.15 + 1.7) + 0.1 * sin(t * 0.053 + u * 0.02);
};
// How many seconds of travel something that drifts with the water is ahead of the mean current: the integral of the gust's
// excess over time, every term on its own with its inner wobble held still, so it stays within 3.6 s (18 cm)
const gustSJ = (x, z, t) => {
  const u = x * FLOWJ[0] + z * FLOWJ[1], v = -x * FLOWJ[1] + z * FLOWJ[0];
  return -1.294118 * cos(t * 0.17 - u * 0.24 + 0.6 * sin(v * 0.11 + t * 0.03)) - 0.419355 * cos(t * 0.31 - u * 0.45 + v * 0.15 + 1.7) - 1.886792 * cos(t * 0.053 + u * 0.02);
};
// the horizontal part of DRIFT below: how fast the water goes in the mean, in metres a second. Keep it equal to it
const DRIFTJ = [0.0052, 0.0497];
const AIR = /*wgsl*/`
// Scatter (SIG) and absorption (KD) per metre. At 45 m a seventh of the blue is left of a thing. Red goes first, and more
// green goes than in the sea of today: that turns the blue to violet. The deep is dark because so little light gets there
const SIG = vec3f(.056, .047, .042);
const KD = vec3f(.077, .071, .056);
const WCOL = vec3f(.034, .053, .33);
// (there is no second water here: the constants that end in Z are the same water)
const SIGZ = vec3f(.056, .047, .042);
const KDZ = vec3f(.077, .071, .056);
const KDF = vec3f(.077, .071, .056);
const PCOL = vec3f(.034, .053, .33);
// the sunlight under the surface: very strong, white with a little warmth
const SUNC = vec3f(5.0, 4.1, 3.0);
// the light from all around: a cool violet-blue, little of it beside the sun, so that shadows are hard; and the
// little that is left in the deepest dark
const AMB = vec3f(.155, .185, .33);
const AMBZ = vec3f(.155, .185, .33);
const AMB0 = vec3f(.004, .005, .013);
// What the shafts of light add to the colour of the water. They are the sun's light in blue water: pale, with the violet of the
// water in it, never white (a white shaft over the crest of the reef reads as a burnt picture)
const RAYC = vec3f(.022, .032, -.115);
const RAYCZ = vec3f(.022, .032, -.115);
// how much of a shaft's light an eye gets that looks away from the sun, and how much more one that looks into it
const RAYPH = vec2f(.42, 1.0);
// Where the waves gather more of the light and where less, in patches some metres wide that wander slowly: the groups of the shafts
// and of the net of light on the ground are the same (0 to 1, a fifth on the mean)
fn pmGroup(q: vec2f, t: f32) -> f32 {
  let a = sin(q.x * .47 + q.y * .21 + 1.3 * sin(q.y * .13 + t * .03) + t * .05 + 1.);
  let b = sin(q.y * .39 - q.x * .26 + 1.1 * sin(q.x * .11 - t * .025) + 2.3);
  return ss(-.45, 1., a) * ss(-.45, 1., b);
}
// The shafts themselves: how much of the sun comes through the surface at a place (where a ray of the sun came through it) and
// a time. The waves gather the light into beams a metre or two wide, in groups, some strong and some faint, with stretches
// that have none. Two fields of waves that bend each other, each thinned by a slower one: with even waves the beams were
// a row of bands.
// d: how far from the eye the place is. The engine's march of the shafts takes longer steps the further out it is (0.6 m at
// the eye, 1.6 m at 20 m, 4 m at 40 m), and narrow beams fall through long steps: that is the comb of stripes at the
// horizon. So from 9 m on the narrow beams run into the broad patches of pmGroup, and from 30 m on these into their mean.
// (Plain arithmetic, no texture: AIR is part of shaders that have none)
fn rayPat(q: vec2f, t: f32, d: f32) -> f32 {
  if (d > 68.) { return .13; }
  let w = pmGroup(q, t);
  let far = ss(9., 27., d);
  var n = 0.;
  if (far < 1.) {
    let e = sin(q.x * .37 - q.y * .29 + t * .03 + .6);
    let a = sin(q.x * 2.13 + q.y * .79 + 1.6 * sin(q.y * .47 + t * .05) + t * .08 + .7);
    let b = sin(q.y * 1.71 - q.x * 1.02 + 1.5 * sin(q.x * .39 - t * .04) + 2.3);
    let c = sin(q.x * .91 - q.y * 1.13 + t * .05);
    n = 5.2 * ss(.1 + .35 * e, 1., a) * ss(.0 - .35 * e, 1., b) * (.65 + .35 * c) * (.12 + .88 * w);
  }
  return .012 + mix(mix(n, .05 + w * .7, far), .13, ss(30., 62., d));
}
// Drifting specks: very few, fine and pale. The current carries them at 5 cm/s; DRIFT lies along FLOW and sinks 2 mm/s besides
// (DRIFTJ above is its horizontal part). SNOWB: the box of them round the camera. SNOWS: a speck is drawn stretched along what
// it travels in an eighth of a second. SNOWW: how far it wanders on its own. Estimates for the eye, not from a source
const SNOWC = vec3f(1., .94, .86);
const DRIFT = vec3f(.0052, -.002, .0497);
const SNOWZ = vec2f(.0011, .0045);
const SNOWB = 26.;
const SNOWS = .12;
const SNOWW = .1;
const FLOW = vec2f(.1045, .9945);
// the gust and the surge of what drifts with it: the twins of gustJ and gustSJ above, keep the two pairs equal
fn gust(p: vec2f, t: f32) -> f32 {
  let u = dot(p, FLOW); let v = dot(p, vec2f(0. - FLOW.y, FLOW.x));
  return 1. + .22 * sin(t * .17 - u * .24 + .6 * sin(v * .11 + t * .03)) + .13 * sin(t * .31 - u * .45 + v * .15 + 1.7) + .1 * sin(t * .053 + u * .02);
}
fn gustS(p: vec2f, t: f32) -> f32 {
  let u = dot(p, FLOW); let v = dot(p, vec2f(0. - FLOW.y, FLOW.x));
  return -1.294118 * cos(t * .17 - u * .24 + .6 * sin(v * .11 + t * .03)) - .419355 * cos(t * .31 - u * .45 + v * .15 + 1.7) - 1.886792 * cos(t * .053 + u * .02);
}
// how far the haze takes its brightness from the skylight
const SKYD = 60.;
const SKYO = .8;
// The ground: the pale grain sand of the flat, the fine grey mud of the slope, and the stone of the reef in cream, pale
// grey and a darker grey-brown for what is weathered
const SAND0 = vec3f(.385, .335, .262);
const SAND1 = vec3f(.52, .465, .375);
const MUDC = vec3f(.235, .225, .215);
const ROCK0 = vec3f(.47, .40, .29);
const ROCK1 = vec3f(.37, .35, .32);
const ROCK2 = vec3f(.235, .20, .155);
`;
// LIGHT: the functions of the light (and the floor of this world in WGSL, PM_WGSL of floor.js, for all of them and
// for every shader of an animal).
//   caus, caus2   the net of light the waves throw on everything
//   snowLit       the specks light up in the shafts
//   snowDrift     they go with the gusts of the current
//   above         the surface seen from below: the dusty sky through the window overhead, round it the mirror image of what is below
//   veil          nothing
const LIGHT = PM_WGSL + /*wgsl*/`
// The net of light: sharp over the reef, wider and softer the deeper it falls (a coarser level of the water texture), gone
// at 25 m. It is thrown along the sun (cuv). Two nets of different size over each other, or one sees the tile
fn pmNet(q: vec2f, dp: f32) -> f32 {
  let lod = min(dp * .07, 3.5);
  let a = textureSampleLevel(tW, sR, q / 1.9, lod).r;
  let b = textureSampleLevel(tW, sR, vec2f(q.y * .93 - q.x * .37, q.x * .93 + q.y * .37) / 7.4 + .37, lod + 1.).r;
  return min(pow(a * .8, 2.7) * (.36 + .58 * b), 2.7);
}
// How strong the net stands out at a place, and how bright the light is there on the whole: strong under a group of shafts, faint
// between them; and it fades with the depth and with the distance (drawn all over the reef at one strength it was a net of
// painted cells, and nothing else was seen)
fn pmNetA(q: vec2f, dp: f32, d: f32) -> vec2f {
  let w = pmGroup(q, g.cam.w);
  return vec2f((.48 + .9 * w) * ss(24., 5., dp) * ss(46., 9., d), 1. + .5 * (w - .22) * ss(26., 8., dp) * ss(60., 25., d));
}
fn caus(p: vec3f, d: f32) -> vec3f {
  let q = cuv(p); let dp = max(0. - p.y, 0.);
  let o = vec2f(.010, .006) / (1. + dp * .5);
  let c = vec3f(pmNet(q + o, dp), pmNet(q, dp), pmNet(q - o, dp));
  let a = pmNetA(q, dp, d);
  return mix(vec3f(.32), .10 + c * .22, min(a.x, 1.)) * a.y;
}
fn caus2(p: vec3f, d: f32) -> f32 {
  let q = cuv(p); let dp = max(0. - p.y, 0.); let a = pmNetA(q, dp, d);
  return mix(.32, .10 + pmNet(q, dp) * .22, min(a.x, 1.)) * a.y;
}
// a speck in a shaft of light is lit, one between two shafts is dim
fn snowLit(p: vec3f) -> f32 { return .35 + 1.3 * min(rayPat(cuv(p), g.cam.w, distance(p, g.cam.xyz)), 1.5); }
// the specks go with the water: ahead of the mean current and behind it by the surge of the gust (a bounded shift, a speck
// has no memory)
fn snowDrift(a: vec4f, p: vec3f, t: f32) -> vec3f { let s = gustS(p.xz, t); return vec3f(DRIFT.x * s, 0., DRIFT.z * s); }
// a random number for a cell of the ground, from whole numbers: a cell of some millimetres is the ten thousandth from the middle of the
// world, too far for a hash made of a sine
fn pmHash(c: vec3i) -> f32 {
  var n = (bitcast<u32>(c.x) * 73856093u) ^ (bitcast<u32>(c.y) * 19349663u) ^ (bitcast<u32>(c.z) * 83492791u);
  n = (n ^ (n >> 13u)) * 1274126177u;
  return f32((n ^ (n >> 16u)) & 65535u) / 65535.;
}
// ---- the surface from below
// The sun as it stands in the air: in the direction the light comes from under water (g.sun), as much lower as a flat surface
// bends it: 39 degrees over the horizon
fn pmSunAir() -> vec3f { let h = normalize(g.sun.xz); return vec3f(h.x * .779, .627, h.y * .779); }
// The sky over a desert: no blue in it. Dusty pink over the horizon, pale yellow with a breath of pink overhead, brighter
// round the sun in a broad glow, as fine dust makes it. The dust hangs in long uneven veils
fn pmSky(rd: vec3f) -> vec3f {
  let sd = max(dot(rd, pmSunAir()), 0.);
  let up = sat(rd.y);
  var c = mix(vec3f(.76, .43, .325), vec3f(.70, .53, .395), pow(up, .55));
  let cu = rd.xz / max(rd.y, .12);
  let v = textureSampleLevel(tD, sR, vec2f(cu.x * .055 + cu.y * .02, cu.y * .13 - cu.x * .045) + .2, 2.).a * .6 + textureSampleLevel(tD, sR, vec2f(cu.x * .13 - cu.y * .06, cu.y * .29 + cu.x * .11) + .6, 2.).a * .4;
  c *= .74 + .46 * ss(.32, .68, v);
  return c + vec3f(.95, .72, .48) * pow(sd, 6.) * .30 + vec3f(2.4, 1.95, 1.4) * (pow(sd, 60.) * 1.1 + pow(sd, 900.) * 22.);
}
// The shafts of light along a line of sight under water, as the engine's march of them finds them in the open water (W_RAYS in
// shaders.js), for what the mirror shows, which that march never sees: without them a shaft would end where it meets
// the surface, and the water over the horizon would be darker than that under it. Each step stands for the same share of
// the light that comes back to the surface. ro lies in the surface, d: how far from the eye that is
fn pmShaft(ro: vec3f, rd: vec3f, d: f32, tm: f32) -> vec3f {
  let a = SIG - KD * (rd.y / g.sun.y);
  let n = select(7, 4, d > 24.); let w = (1. - exp(a.y * (0. - tm))) / (a.y * f32(n));
  var acc = vec3f(0.);
  for (var i = 0; i < n; i++) {
    let t = 0. - log(1. - (f32(i) + .5) * w * a.y) / a.y; let p = ro + rd * t;
    acc += exp((a.y - a) * t) * (.012 + rayPat(cuv(p), g.cam.w, d + t + 12.) * 6.);
  }
  let mu = max(dot(rd, g.sun.xyz), 0.);
  return acc * w * SIG * (WCOL + RAYC) * SUNC * (RAYPH.x + RAYPH.y * mu * mu * mu) * g.mis.y;
}
// The surface as a mirror: what is under it, seen through the water on the way down: over the flat the pale shelf, out over the
// basin only water. It is shown in one calm tone, and the one goes over into the other along some fifteen metres: with the
// true edge of the reef in it, the mirrored flat was a pale patch with a rim, a stain on the water. (A mirror at a flat
// angle also stretches every pattern into streaks.) R: the mirrored line of sight, Rw: the same thrown about by the whole
// slope of the waves, which break the pale light up
fn pmMirror(wp: vec3f, R: vec3f, Rw: vec3f, d: f32, z: f32) -> vec3f {
  let t = 6.4 / max(0. - Rw.y, .06); let hp = wp + Rw * t;
  let pale = ss(9., -11., hp.x - pmRimX(hp.z)) * ss(64., 8., t);
  let c = mix(ROCK0, SAND0, .4) * (sunE(-6.4, z) * g.sun.y * .62 + amb(vec3f(0., -6.4, 0.), vec3f(0., 1., 0.), 1., z)) * exp(-SIG * t) * pale;
  return c + fogIn(wp, R, mix(75., t, pale), z, g.sun.xyz) + pmShaft(wp, R, d, mix(60., min(t, 60.), pale));
}
// What the plane over the world shows: the surface from below, with waves. Overhead a round window (as wide as water bends light: 97
// degrees) with the sky; outside it the water mirrors what is under it
fn above(wp: vec3f, z: f32) -> vec3f {
  let v = wp - g.cam.xyz; let d = length(v); let V = v / d;
  // How long the piece of surface under one pixel is along the line of sight, in metres. A wave shorter than two
  // such pieces would only flicker: each fades out before it gets there, and the swell of the water texture is
  // read at the level that fits
  let fp = d * d * .0009 / max(0. - g.cam.y, .25);
  let w = textureSampleLevel(tW, sR, wp.xz / 14.7, clamp(log2(max(fp, .001) / .03), 0., 4.)).ba * ss(2.4, .8, fp);
  let w2 = textureSampleLevel(tW, sR, vec2f(wp.z * .92 + wp.x * .39, wp.z * .39 - wp.x * .92) / 5.3 + .3, clamp(log2(max(fp, .001) / .011), 0., 4.)).ba * ss(1., .3, fp);
  let p = wp.xz + w * 2.; let t = g.cam.w;
  var s = w * .8 + vec2f(w2.x * .39 - w2.y * .92, w2.x * .92 + w2.y * .39) * .45;
  s += vec2f(.80, .60) * (cos(dot(p, vec2f(.80, .60)) * .83 + t * 1.0) * .55 * ss(3.8, 1.6, fp));
  s += vec2f(.96, -.28) * (cos(dot(p, vec2f(.96, -.28)) * 1.37 - t * 1.25 + 1.3) * .42 * ss(2.3, .9, fp));
  s += vec2f(.36, .93) * (cos(dot(p, vec2f(.36, .93)) * 2.7 + t * 1.7 + 2.9) * .30 * ss(1.2, .5, fp));
  s += vec2f(-.71, .70) * (cos(dot(p, vec2f(-.71, .70)) * 5.1 - t * 2.3 + .7) * .20 * ss(.6, .25, fp));
  s += vec2f(.98, .2) * (cos(dot(p, vec2f(.98, .2)) * 9.3 + t * 3. + 4.2) * .13 * ss(.33, .13, fp));
  s *= .085;
  let n = normalize(vec3f(0. - s.x, -1., 0. - s.y));
  let ci = sat(dot(V, 0. - n));
  let k = 1. - 1.769 * (1. - ci * ci);
  // (the rim of the window: as wide as the waves too small to be seen here smear it)
  let win = ss(0., .012 + .05 * ss(.3, 2., fp), k);
  let fr = pow(1. - sqrt(max(k, 0.)), 5.);
  var c = vec3f(0.);
  if (win < .999 || fr > .02) {
    // (a facet that leans one way mirrors deeper water than one that leans the other: the waves show in the mirror even
    // where it has nothing but water to show. The mirrored line of sight itself is thrown about by a third of the
    // slope, or a mirrored shaft is torn)
    c = pmMirror(wp, reflect(V, normalize(vec3f(0. - s.x * .33, -1., 0. - s.y * .33))), reflect(V, n), d, z) * (1. + (s.x * .6 + s.y * .8) * 2.6);
  }
  if (win > .001) {
    // (at its very rim the line of sight leaves the water flat along the surface)
    var rd = refract(V, normalize(vec3f(0. - s.x * .9, -1., 0. - s.y * .9)), 1.33);
    rd = normalize(select(vec3f(V.x, .004, V.z), vec3f(rd.x, max(rd.y, .004), rd.z), dot(rd, rd) > .5));
    // (Blue water takes the red out of the sky on the way down, and the sky of this place is to stay the colour of dust also
    // from the slope: part of what the water takes is given back)
    // (a wave is a lens: its one side gathers the sky, the other thins it out)
    let sky = pmSky(rd) * clamp(1. + (s.x * .8 + s.y * .6) * 4.5, .62, 1.5) * exp(min(SIG * d, vec3f(1.6)) * vec3f(.85, .62, .35));
    c = mix(c, sky * (1. - fr) + c * fr, win);
  }
  return c;
}
fn veil(c: vec3f, wp: vec3f) -> vec3f { return c; }
`;
