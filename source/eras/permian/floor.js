// ============================================================================
// permian: the sea floor
// ============================================================================
// From the reef flat out into the basin, along x (docs/briefs/permian-plan.md, step 1; the measures are estimates,
// the kind of place is the brief's: the rim of a shelf at the edge of a deep basin):
//   the reef flat   a shelf 5 to 9 m deep that goes on out of sight, with low mounds of rock up to 3 m under the
//                   surface and places for sand between them
//   the rim         a winding line near x = -5, with buttresses and bays: the shelf rises to it, 3 to 4 m deep
//   the wall        falls 10 m within 6 m, in ledges
//   the slope       a shoulder at 14 to 18 m where the sea lilies of step 4 will stand, then steeper: 35 m deep at
//                   the edge of the sea (x = 30) and on, down through the lower end of the world. Beyond it only water
// The rim runs along z. See today's floor.js for what the engine reads from FLOOR.
//
// ONE FLOOR FOR EVERYTHING. The height of the ground is one formula, written twice: pmFloor(x, z) here in JavaScript
// and pmFloor(p) in WGSL (PM_WGSL below). The density function is that formula and nothing else, and the ground that
// is drawn is made from it directly (ground.js). (The body of the reef, with its holes and all that hangs over, comes
// with step 2.) PM_WGSL is part of every shader of the page (water.js puts it into LIGHT), so an animal that walks
// or swims low asks the same floor that is drawn, and the mirror of the surface knows from it where the rim is. It is made of sines and
// smooth steps alone: the noise of JavaScript (math.js) and the noise of the shaders are two different functions, so
// a floor built from noise can never be said twice. `node tools/floor.mjs permian` measures both halves: the shader
// against its twin, and the twin against the triangles as they are drawn (ERA.qaFloor in era.js). Change one of the
// two, change the other.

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
// the height of the ground at a place, in metres (0 is the surface of the water)
const pmFloor = (x, z) => {
  const q = pmOut(x, z);
  // the shelf in broad swells, and the sand on it in low ones
  let h = -7.1 + 0.8 * sin(0.061 * x + 0.083 * z + 1) + 0.5 * sin(0.047 * x - 0.11 * z + 3.1) + 0.06 * sin(0.9 * x + 0.5 * z + 1.3 * sin(0.33 * z)) * sin(0.8 * z - 0.35 * x + 1);
  // the lumps of rock: a metre and a half, and half a metre apart
  const kn = 0.34 * sin(1.15 * x + 0.5 * z + 1.1 * sin(0.7 * z)) * sin(1.05 * z - 0.45 * x + 0.9 * sin(0.8 * x)) + 0.12 * sin(2.9 * x + 1.2 * z + sin(1.9 * z)) * sin(2.6 * z - 0.9 * x + sin(2.1 * x));
  const mo = sstep(0.9, 2.3, pmMoundF(x, z)) * sstep(-2, -6, q);
  h += mo * (pmMoundH(x, z) + kn);
  // the rise to the rim
  const cr = -3.5 + 0.45 * sin(z * 0.21 + 1) + 0.25 * sin(z * 0.53 + x * 0.3) + kn;
  h = mix(h, cr, sstep(-8.5, -2.2, q));
  if (q > -1.6) {
    // the wall, with ledges that wander up and down along it
    const w = 9.8 * sstep(-1.4, 5.2, q);
    h -= w - 0.36 * sin(TAU * (w / 2.45 + 0.3 * sin(z * 0.41) + 0.2 * sin(z * 0.97 + 1))) * sstep(0.2, 1.6, w) * sstep(9.8, 8.2, w);
    // the slope: 23 degrees over the shoulder, 40 below it, in ridges and gullies that run down it
    const t = max(q - 4.5, 0), s = t - 8;
    h -= 0.42 * t + 0.42 * (s < -3 ? 0 : s > 3 ? s : (s + 3) * (s + 3) / 12);
    h += 0.75 * sin(z * 0.34 + 1.1 * sin(z * 0.09 + q * 0.05) + q * 0.04) * sstep(5, 15, q);
  }
  return h;
};
// how much of the ground at a place is rock (0: sand on the flat, fine mud on the slope): the mounds, the rim and the wall, and
// ribs of rock down the slope
const pmRock = (x, z) => {
  const q = pmOut(x, z);
  const flat = max(sstep(0.62, 1.2, pmMoundF(x, z)) * sstep(-2, -6, q), sstep(-7.6, -5.4, q));
  const rib = sstep(-0.1, 0.5, sin(z * 0.34 + 1.1 * sin(z * 0.09 + q * 0.05) + q * 0.04) + 0.5 * sin(0.7 * q + 0.4 * z) * sin(0.9 * z - 0.2 * q));
  return flat * mix(1, 0.15 + 0.85 * rib, sstep(5.5, 8.5, q));
};

// the same in WGSL, for the density function below and for every shader of the page (water.js)
const PM_WGSL = /*wgsl*/`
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
fn pmFloor(p: vec2f) -> f32 {
  let x = p.x; let z = p.y; let q = pmOut(p);
  var h = -7.1 + .8 * sin(.061 * x + .083 * z + 1.) + .5 * sin(.047 * x - .11 * z + 3.1) + .06 * sin(.9 * x + .5 * z + 1.3 * sin(.33 * z)) * sin(.8 * z - .35 * x + 1.);
  let kn = .34 * sin(1.15 * x + .5 * z + 1.1 * sin(.7 * z)) * sin(1.05 * z - .45 * x + .9 * sin(.8 * x)) + .12 * sin(2.9 * x + 1.2 * z + sin(1.9 * z)) * sin(2.6 * z - .9 * x + sin(2.1 * x));
  let mo = ss(.9, 2.3, pmMoundF(p)) * ss(-2., -6., q);
  h += mo * (pmMoundH(p) + kn);
  let cr = -3.5 + .45 * sin(z * .21 + 1.) + .25 * sin(z * .53 + x * .3) + kn;
  h = mix(h, cr, ss(-8.5, -2.2, q));
  if (q > -1.6) {
    let w = 9.8 * ss(-1.4, 5.2, q);
    h -= w - .36 * sin(6.2831853 * (w / 2.45 + .3 * sin(z * .41) + .2 * sin(z * .97 + 1.))) * ss(.2, 1.6, w) * ss(9.8, 8.2, w);
    h += .75 * pmGully(p, q) * ss(5., 15., q) - pmFall(q);
  }
  return h;
}
fn pmRock(p: vec2f) -> f32 {
  let q = pmOut(p);
  let flat_ = max(ss(.62, 1.2, pmMoundF(p)) * ss(-2., -6., q), ss(-7.6, -5.4, q));
  let rib = ss(-.1, .5, pmGully(p, q) + .5 * sin(.7 * q + .4 * p.y) * sin(.9 * p.y - .2 * q));
  return flat_ * mix(1., .15 + .85 * rib, ss(5.5, 8.5, q));
}
`;

const FLOOR = {
  // no rock masses of the engine's kind: the whole floor is the formula
  prims: new Float32Array(8),
  counts: [0, 0, 0, 0],
  wgsl: PM_WGSL + /*wgsl*/`
fn dens(p: vec3f) -> f32 {
  // (over the slope of the ground, so that it is a distance on the wall too, and not a height: the light in the water and the
  // room round the player are worked out from it)
  let h = pmFloor(p.xz); let gx = pmFloor(p.xz + vec2f(.3, 0.)) - pmFloor(p.xz - vec2f(.3, 0.)); let gz = pmFloor(p.xz + vec2f(0., .3)) - pmFloor(p.xz - vec2f(0., .3));
  var d = (h - p.y) / sqrt(1. + (gx * gx + gz * gz) * 2.7778);
  // (the counts are zero, but P must be referenced so that the binding stays in the layout)
  var k = 0u;
  for (var i = 0u; i < u.c.x; i++) { let a = P[k]; let b = P[k + 1u]; k += 2u; d = smax(d, b.w - seg3(p, a.xyz, b.xyz), a.w); }
  return d;
}
`,
};
