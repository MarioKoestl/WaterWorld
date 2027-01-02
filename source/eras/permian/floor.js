// ============================================================================
// permian: the sea floor
// ============================================================================
// From the reef flat out into the basin, along x (docs/briefs/permian-plan.md, steps 1 and 2; the measures are estimates,
// the kind of place is the brief's: the rim of a shelf at the edge of a deep basin):
//   the reef flat   a shelf 5 to 9 m deep that goes on out of sight, with low mounds of reef up to 3 m under the
//                   surface and places for sand between them
//   the rim         a winding line near x = -5, with buttresses and bays: the shelf rises to it, 3 to 4 m deep, in lumps
//                   grown into each other, with pockets of sand between them
//   the wall        falls 10 m within 5 m, in tiers that stand out and hang over
//   the slope       a shoulder at 14 to 18 m where the sea lilies of step 4 will stand, then steeper: 35 m deep at
//                   the edge of the sea (x = 30) and on, down through the lower end of the world. Blocks that have
//                   broken off the rim lie on it. Beyond it only water
// The rim runs along z. See today's floor.js for what the engine reads from FLOOR.
//
// ONE FLOOR FOR EVERYTHING, each part of it written twice, in JavaScript and in WGSL (PM_WGSL below):
//   pmFloor(x, z)   the height of the ground. It is the drawn ground to the millimetre wherever there is sand or mud
//   pmTier(y, z)    how far the wall stands out at a height, in metres: the wall of pmFloor is pushed sideways by it, along x,
//                   more at one height than at another. So it hangs over, and still no two parts of it can ever
//                   cross: a push along x alone moves every height as a whole
// The density function is these two and the blocks. The drawn ground (ground.js) is made from the same two and then gets what
// the density's grid of 0.75 m cannot carry, moved INTO the rock, never out of it: on rock a thing takes its place
// from the drawn ground (W.hitDrawn), not from pmFloor.
// PM_WGSL is part of every shader of the page (water.js puts it into LIGHT), so an animal that walks
// or swims low asks the same floor that is drawn, and the mirror of the surface knows from it where the rim is. It is made of sines,
// smooth steps and a hash of whole numbers: the noise of JavaScript (math.js) and the noise of the shaders are two different
// functions, so a floor built from noise can never be said twice. `node tools/floor.mjs permian` measures both halves: the
// shader against its twin, and the twin against the triangles as they are drawn (ERA.qaFloor in era.js). Change one of the
// two, change the other.

// a random number from three whole numbers (the same in WGSL below)
const pmHash = (x, y, z) => { let n = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) & 65535) / 65535; };
// x of the rim at a place along it, in its broad windings; and how far a buttress stands out there (above 0) or a
// bay cuts in, for the wall and the slope under it
const pmRimX = (z) => -5 + 4.4 * sin(z * 0.079 + 0.9) + 2.3 * sin(z * 0.163 + 2.6) + 1.1 * sin(z * 0.37 + 0.6);
const pmLobe = (z) => 1.1 * sin(z * 0.62 + 1.4 * sin(z * 0.17 + 0.5)) + 0.5 * sin(z * 1.43 + 0.8);
// how far out from the rim a place lies, in metres along x (below 0: on the flat)
const pmOut = (x, z) => { const u = x - pmRimX(z); return u - pmLobe(z) * sstep(-7, -1, u) * sstep(17, 7, u); };
// The mounds of the flat: five waves from five sides, each of another length, make a field that never repeats in what one
// sees of it. (Two waves across each other made a lattice of stars.) Above 0.9 a mound begins, at 2.3 it has its full
// height; how high that is changes from one to the next
const pmMoundF = (x, z) => {
  const a = x + 1.3 * sin(0.21 * z + 0.6), b = z + 1.3 * sin(0.19 * x + 2.4);
  return sin(0.47 * a + 0.06 * b + 1.2) + sin(0.17 * a + 0.41 * b + 3.9) + sin(0.36 * b - 0.29 * a + 0.4) + 0.8 * sin(0.23 * a - 0.12 * b + 5.1) + 0.5 * sin(0.71 * a + 0.55 * b + 2.2);
};
const pmMoundH = (x, z) => 2.2 + 0.7 * sin(0.13 * x + 0.17 * z + 2.6);
// The lumps of the reef, three metres and a metre apart: rounded tops that run into each other, with a crease between two
const pmKnob = (x, z) => {
  const a = sin(1.15 * x + 0.5 * z + 1.1 * sin(0.7 * z)) * sin(1.05 * z - 0.45 * x + 0.9 * sin(0.8 * x)), b = sin(2.9 * x + 1.2 * z + sin(1.9 * z)) * sin(2.6 * z - 0.9 * x + sin(2.1 * x));
  return 0.95 * (sqrt(a * a + 0.012) - 0.36) + 0.2 * (sqrt(b * b + 0.02) - 0.36);
};
// The pockets of the rim: hollows a metre or two wide on its top, with sand in them (0 none, 1 the floor of one. The sides are stone, and the sand
// begins where they are down, at 0.6: it lies level)
const pmPocket = (x, z, q) => sstep(0.75, 1.55, sin(0.93 * x + 0.41 * z + 1.7 + 0.8 * sin(0.5 * z)) + sin(0.88 * z - 0.37 * x + 0.9) + 0.5 * sin(1.7 * x - 1.1 * z)) * sstep(-6.6, -5.2, q) * sstep(-1.7, -2.7, q);
// the shelf in broad swells, and the sand on it in low ones; and the line of the crest, without its lumps
const pmShelf = (x, z) => -7.1 + 0.8 * sin(0.061 * x + 0.083 * z + 1) + 0.5 * sin(0.047 * x - 0.11 * z + 3.1) + 0.06 * sin(0.9 * x + 0.5 * z + 1.3 * sin(0.33 * z)) * sin(0.8 * z - 0.35 * x + 1);
const pmCrest = (x, z) => -3.5 + 0.45 * sin(z * 0.21 + 1) + 0.25 * sin(z * 0.53 + x * 0.3);
// how high the lumps stand on the crest: here heads a metre high, there a low saddle, or they would be a row of pebbles against the water
const pmHeads = (x, z) => 0.3 + 0.8 * sstep(-0.7, 0.75, sin(0.83 * z + 1.7 * sin(0.31 * z + 2) + 0.4 * x) + 0.45 * sin(1.9 * z - 0.7 * x + 1));
// the height of the ground at a place, in metres (0 is the surface of the water)
const pmFloor = (x, z) => {
  const q = pmOut(x, z);
  let h = pmShelf(x, z);
  const kn = pmKnob(x, z), mo = sstep(0.95, 2, pmMoundF(x, z)) * sstep(-2, -6, q);
  h += mo * (pmMoundH(x, z) + kn);
  // the rise to the rim
  const pk = pmPocket(x, z, q);
  h = mix(h, pmCrest(x, z) + mix(kn * pmHeads(x, z), -0.55, sstep(0, 0.45, pk)), sstep(-8.5, -2.2, q));
  if (q > -1.6) {
    // the wall (its tiers are pmTier's)
    h -= 9.8 * sstep(-1.5, 3.4, q);
    // the slope: 23 degrees over the shoulder, 40 below it, in ridges and gullies that run down it
    const t = max(q - 4.5, 0), s = t - 8;
    h -= 0.42 * t + 0.42 * (s < -3 ? 0 : s > 3 ? s : (s + 3) * (s + 3) / 12);
    h += 0.75 * sin(z * 0.34 + 1.1 * sin(z * 0.09 + q * 0.05) + q * 0.04) * sstep(5, 15, q);
  }
  return h;
};
// where the sand lies or would lie behind the wall: nothing of the reef's body goes deeper than that (ground.js)
const pmSand = (x, z) => mix(pmShelf(x, z), pmCrest(x, z) - 0.55, sstep(-8.5, -2.2, pmOut(x, z)));
// How far the wall stands out at a height y, in metres along x: tiers of about 2.7 m, each leaning out further the higher it
// gets, up to a rounded lip, over which the next one begins further back. How far it stands out changes along the
// tier, from 0.2 to 1.35 m. And over that, knobs of a metre and a half
const pmTier = (y, z) => {
  const t = (y + 0.5 * sin(z * 0.31 + 0.7) + 0.22 * sin(z * 0.83 + 2)) / 2.7, k = floor(t), f = t - k, w = z / 3.4 + 9 * pmHash(k, 7, 1), i = floor(w);
  return (0.2 + 1.15 * mix(pmHash(k, i, 2), pmHash(k, i + 1, 2), sstep(0, 1, w - i))) * ((f < 0.8 ? sstep(0, 0.8, f) : sstep(1, 0.8, f)) - 0.35) + 0.32 * sin(1.7 * y + 1.1 * sin(0.9 * z) + 0.6) * sin(1.9 * z + 0.8 * sin(1.3 * y));
};
// where pmTier counts: on the wall, from the crest down to its foot. q: how far out the place was before the push
const pmTierAt = (q) => sstep(-2.6, -0.4, q) * sstep(6.2, 3.4, q);
// how much of the ground at a place is rock (0: sand on the flat, fine mud on the slope): the mounds, the rim and the wall, and
// ribs of rock down the slope
const pmRock = (x, z) => {
  const q = pmOut(x, z);
  const flat = max(sstep(0.66, 1.16, pmMoundF(x, z)) * sstep(-2, -6, q), sstep(-7.6, -5.4, q) * (1 - sstep(0.15, 0.6, pmPocket(x, z, q))));
  const rib = sstep(-0.1, 0.5, sin(z * 0.34 + 1.1 * sin(z * 0.09 + q * 0.05) + q * 0.04) + 0.5 * sin(0.7 * q + 0.4 * z) * sin(0.9 * z - 0.2 * q));
  return flat * mix(1, 0.15 + 0.85 * rib, sstep(5.5, 8.5, q));
};

// Where the stems of dead sea lilies lie as gravel: in patches on the shoulder under the wall, 13 to 18 m deep, no carpet. q: pmOut of the place. The living ones stand on it and nowhere
// else on the slope, for none was ever found on the fine mud (docs/research/permian/crinoid.md)
const pmGrav = (x, z, q) => sstep(4, 5.2, q) * sstep(14, 11.5, q) * sstep(-0.55, 0.05, sin(0.55 * z + 1.3 * sin(0.33 * x + 1) + 1.2) + 0.6 * sin(0.9 * x - 0.4 * z + 2) + 0.35 * sin(1.9 * z + 1.1 * x));

// --- the blocks that have broken off the rim and lie on the slope, a metre to four metres long (an estimate: see
// docs/research/permian/reef.md). Each is a body cut by planes: [x, y, z of its middle, the planes (the unit normal and how
// far from the middle), how far its furthest corner is]. It is ground: the density has the same planes, and ground.js draws it
const PM_BLOCKS = [];
{
  let n = 0; const h = () => pmHash(n++, 91, 5), r = (a, b) => a + (b - a) * h();
  const put = (q, z, L) => {
    let x = pmRimX(z) + q; const e = 0.9, gx = (pmFloor(x + e, z) - pmFloor(x - e, z)) / (2 * e), gz = (pmFloor(x, z + e) - pmFloor(x, z - e)) / (2 * e);
    // three axes: the longest lies along the slope, more or less, and all of it is a little tipped
    const a = h() * TAU, t = r(-0.35, 0.35), up = [-gx + t, 1, -gz + r(-0.35, 0.35)], ul = hypot(...up); for (let i = 0; i < 3; i++) up[i] /= ul;
    let u = [cos(a), 0, sin(a)]; const d = u[0] * up[0] + u[2] * up[2]; u = [u[0] - d * up[0], -d * up[1], u[2] - d * up[2]]; const l = hypot(...u); u = u.map((c) => c / l);
    const v = [up[1] * u[2] - up[2] * u[1], up[2] * u[0] - up[0] * u[2], up[0] * u[1] - up[1] * u[0]], E = [L / 2, L * r(0.24, 0.36), L * r(0.33, 0.45)], P = [];
    const cut = (A, B, C, k) => { const m = hypot(A, B, C), N = [0, 1, 2].map((i) => (A * u[i] + B * up[i] + C * v[i]) / m); P.push([...N, k * (abs(A) * E[0] + abs(B) * E[1] + abs(C) * E[2]) / m]); };
    for (const s of [-1, 1]) { cut(s, r(-0.3, 0.3), r(-0.3, 0.3), 0.86); cut(r(-0.25, 0.25), s, r(-0.25, 0.25), 0.88); cut(r(-0.3, 0.3), r(-0.3, 0.3), s, 0.86); }
    for (let i = 0; i < 5; i++) cut(r(0.5, 1) * (h() < 0.5 ? -1 : 1), r(0.3, 1) * (i < 4 ? 1 : -1), r(0.5, 1) * (h() < 0.5 ? -1 : 1), r(0.62, 0.78));
    PM_BLOCKS.push({ c: [x, pmFloor(x, z) + E[1] * (r(0.25, 0.6) - 0.32), z], P, R: L * 0.75, L });
  };
  // (most lie on the shoulder under the wall, the largest roll furthest. None lies where a test pose stands or where the flight goes)
  const clear = (x, z, L) => { for (const p of POSES) if (hypot(x - p[0], z - p[2]) < 3.5 + L / 2) return false; for (let i = 0; i < PATH.length; i += 6) if (hypot(x - PATH[i], z - PATH[i + 2]) < 0.8 + L / 2 && PATH[i + 1] < pmFloor(x, z) + 2.5) return false; return true; };
  for (const [q, z, L] of [[16, 9.5, 2.8], [13.2, 6.2, 1.5], [12, 0, 3.4], [7.2, 2.5, 1.3], [6.6, -16, 1.9], [9.5, -7, 2.2]]) put(q, z, L);
  for (let i = 0; i < 60 && PM_BLOCKS.length < 32; i++) {
    const q = 6.3 + 20 * pow(h(), 1.5), z = -37 + 74 * ((i * 0.618) % 1), L = r(1, 2) + 2 * pow(h(), 3); if (!clear(pmRimX(z) + q, z, L)) continue;
    if (PM_BLOCKS.some((b) => hypot(b.c[0] - pmRimX(z) - q, b.c[2] - z) < 0.6 * (b.L + L))) continue; put(q, z, L);
  }
}

// the holes in the reef that one can look into (ground.js makes them, the density does not know them: nobody gets in):
// [how far out from the rim, z, radius, depth, how far the way in is tipped (above 0: up)]
const PM_HOLES = [];
for (let n = 0; n < 46; n++) {
  const h = (k) => pmHash(n, k, 417), w = n < 30; PM_HOLES.push([w ? -0.3 + 3.2 * h(1) : -6.5 + 5 * h(1), -40 + 80 * ((w ? n / 30 : (n - 30) / 16) + 0.03 * h(2)), 0.2 + 0.3 * h(3) * h(3) + 0.06, 0.45 + 0.9 * h(4), w ? 0.5 * h(5) - 0.15 : -0.1]);
}

// the same in WGSL, for the density function below and for every shader of the page (water.js)
const PM_WGSL = /*wgsl*/`
fn pmHash(c: vec3i) -> f32 {
  var n = (bitcast<u32>(c.x) * 73856093u) ^ (bitcast<u32>(c.y) * 19349663u) ^ (bitcast<u32>(c.z) * 83492791u);
  n = (n ^ (n >> 13u)) * 1274126177u;
  return f32((n ^ (n >> 16u)) & 65535u) / 65535.;
}
fn pmGrav(p: vec2f, q: f32) -> f32 { return ss(4., 5.2, q) * ss(14., 11.5, q) * ss(-.55, .05, sin(.55 * p.y + 1.3 * sin(.33 * p.x + 1.) + 1.2) + .6 * sin(.9 * p.x - .4 * p.y + 2.) + .35 * sin(1.9 * p.y + 1.1 * p.x)); }
fn pmHeads(p: vec2f) -> f32 { return .3 + .8 * ss(-.7, .75, sin(.83 * p.y + 1.7 * sin(.31 * p.y + 2.) + .4 * p.x) + .45 * sin(1.9 * p.y - .7 * p.x + 1.)); }
fn pmRimX(z: f32) -> f32 { return -5. + 4.4 * sin(z * .079 + .9) + 2.3 * sin(z * .163 + 2.6) + 1.1 * sin(z * .37 + .6); }
fn pmLobe(z: f32) -> f32 { return 1.1 * sin(z * .62 + 1.4 * sin(z * .17 + .5)) + .5 * sin(z * 1.43 + .8); }
fn pmOut(p: vec2f) -> f32 { let u = p.x - pmRimX(p.y); return u - pmLobe(p.y) * ss(-7., -1., u) * ss(17., 7., u); }
fn pmMoundF(p: vec2f) -> f32 {
  let a = p.x + 1.3 * sin(.21 * p.y + .6); let b = p.y + 1.3 * sin(.19 * p.x + 2.4);
  return sin(.47 * a + .06 * b + 1.2) + sin(.17 * a + .41 * b + 3.9) + sin(.36 * b - .29 * a + .4) + .8 * sin(.23 * a - .12 * b + 5.1) + .5 * sin(.71 * a + .55 * b + 2.2);
}
fn pmMoundH(p: vec2f) -> f32 { return 2.2 + .7 * sin(.13 * p.x + .17 * p.y + 2.6); }
// the slope below the wall without its ridges: how much deeper than the foot of the wall it is, q metres out
fn pmFall(q: f32) -> f32 {
  let t = max(q - 4.5, 0.); let s = t - 8.;
  return .42 * t + .42 * select(select((s + 3.) * (s + 3.) / 12., s, s > 3.), 0., s < -3.);
}
fn pmGully(p: vec2f, q: f32) -> f32 { return sin(p.y * .34 + 1.1 * sin(p.y * .09 + q * .05) + q * .04); }
fn pmKnob(p: vec2f) -> f32 {
  let x = p.x; let z = p.y;
  let a = sin(1.15 * x + .5 * z + 1.1 * sin(.7 * z)) * sin(1.05 * z - .45 * x + .9 * sin(.8 * x)); let b = sin(2.9 * x + 1.2 * z + sin(1.9 * z)) * sin(2.6 * z - .9 * x + sin(2.1 * x));
  return .95 * (sqrt(a * a + .012) - .36) + .2 * (sqrt(b * b + .02) - .36);
}
fn pmPocket(p: vec2f, q: f32) -> f32 {
  return ss(.75, 1.55, sin(.93 * p.x + .41 * p.y + 1.7 + .8 * sin(.5 * p.y)) + sin(.88 * p.y - .37 * p.x + .9) + .5 * sin(1.7 * p.x - 1.1 * p.y)) * ss(-6.6, -5.2, q) * ss(-1.7, -2.7, q);
}
fn pmFloor(p: vec2f) -> f32 {
  let x = p.x; let z = p.y; let q = pmOut(p);
  var h = -7.1 + .8 * sin(.061 * x + .083 * z + 1.) + .5 * sin(.047 * x - .11 * z + 3.1) + .06 * sin(.9 * x + .5 * z + 1.3 * sin(.33 * z)) * sin(.8 * z - .35 * x + 1.);
  let kn = pmKnob(p); let mo = ss(.95, 2., pmMoundF(p)) * ss(-2., -6., q);
  h += mo * (pmMoundH(p) + kn);
  let cr = -3.5 + .45 * sin(z * .21 + 1.) + .25 * sin(z * .53 + x * .3);
  h = mix(h, cr + mix(kn * pmHeads(p), -.55, ss(0., .45, pmPocket(p, q))), ss(-8.5, -2.2, q));
  if (q > -1.6) { h += .75 * pmGully(p, q) * ss(5., 15., q) - pmFall(q) - 9.8 * ss(-1.5, 3.4, q); }
  return h;
}
fn pmTier(y: f32, z: f32) -> f32 {
  let t = (y + .5 * sin(z * .31 + .7) + .22 * sin(z * .83 + 2.)) / 2.7; let k = floor(t); let f = t - k; let w = z / 3.4 + 9. * pmHash(vec3i(i32(k), 7, 1)); let i = floor(w);
  let a = .2 + 1.15 * mix(pmHash(vec3i(i32(k), i32(i), 2)), pmHash(vec3i(i32(k), i32(i) + 1, 2)), ss(0., 1., w - i));
  return a * (select(ss(1., .8, f), ss(0., .8, f), f < .8) - .35) + .32 * sin(1.7 * y + 1.1 * sin(.9 * z) + .6) * sin(1.9 * z + .8 * sin(1.3 * y));
}
fn pmTierAt(q: f32) -> f32 { return ss(-2.6, -.4, q) * ss(6.2, 3.4, q); }
fn pmRock(p: vec2f) -> f32 {
  let q = pmOut(p);
  let flat_ = max(ss(.66, 1.16, pmMoundF(p)) * ss(-2., -6., q), ss(-7.6, -5.4, q) * (1. - ss(.15, .6, pmPocket(p, q))));
  let rib = ss(-.1, .5, pmGully(p, q) + .5 * sin(.7 * q + .4 * p.y) * sin(.9 * p.y - .2 * q));
  return flat_ * mix(1., .15 + .85 * rib, ss(5.5, 8.5, q));
}
`;

const FLOOR = {
  // the blocks: for each its middle and how far it reaches, then its eleven planes; the count is how many there are
  prims: new Float32Array(PM_BLOCKS.flatMap((b) => [...b.c, b.R, ...b.P.flat()])),
  counts: [PM_BLOCKS.length, 0, 0, 0],
  wgsl: PM_WGSL + /*wgsl*/`
// how far a place is under the ground, straight up: the place where the wall was before it was pushed out is found in a few steps
fn pmUnder(p: vec3f) -> f32 {
  let s = pmTier(p.y, p.z); var x = p.x;
  if (abs(pmOut(p.xz) - 2.) < 7.) { for (var i = 0; i < 7; i++) { x = mix(x, p.x - s * pmTierAt(pmOut(vec2f(x, p.z))), .85); } }
  return pmFloor(vec2f(x, p.z)) - p.y;
}
fn dens(p: vec3f) -> f32 {
  // (over the slope of it, so that it is a distance on the wall too, and not a height: the light in the water and the
  // room round the player are worked out from it)
  let h = pmUnder(p); var d = h;
  if (abs(h) < 16.) {
    let e = vec2f(.3, 0.); let gr = vec3f(pmUnder(p + e.xyy) - pmUnder(p - e.xyy), pmUnder(p + e.yxy) - pmUnder(p - e.yxy), pmUnder(p + e.yyx) - pmUnder(p - e.yyx)) / .6;
    d = h / max(length(gr), 1.);
  }
  for (var i = 0u; i < u.c.x; i++) {
    let b = P[i * 12u]; let e = p - b.xyz; if (dot(e, e) > (b.w + 2.) * (b.w + 2.)) { continue; }
    var o = -9.; for (var k = 1u; k < 12u; k++) { let n = P[i * 12u + k]; o = max(o, dot(e, n.xyz) - n.w); }
    d = max(d, 0. - o);
  }
  return d;
}
`,
};
