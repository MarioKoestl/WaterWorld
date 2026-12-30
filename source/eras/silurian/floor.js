// ============================================================================
// silurian: the sea floor
// ============================================================================
// From the land to the open sea, along x (docs/briefs/silurian-plan.md, step 1; the measures are estimates):
//   the shore      about x = -31: mud flats that rise out of the water, and low headlands of bare pale rock
//   the lagoon     30 m of pale lime mud, 1 to 6 m deep, with broad shallow hollows
//   the reef       a ridge of stone about 10 m wide (its middle near x = 4) that rises to just under the surface,
//                  cut by channels a few metres wide
//   the fore reef  falls from the ridge to 25 m at x = 35 (66 m from the shore), in two shoulders, and runs out
//                  into the haze
// The reef runs along z. See today's floor.js for what the engine reads from FLOOR.
//
// ONE FLOOR FOR EVERYTHING. The height of the ground is one formula, written twice: sgFloor(x, z) here in JavaScript
// and sgFloor(p) in WGSL (SG_WGSL below). The density function is that formula and nothing else wherever the floor
// is mud (sgRock says where it is rock: there the density adds lumps that the formula does not know). SG_WGSL is
// part of every shader of the page (water.js puts it into LIGHT), so an animal that walks or swims low asks the same
// floor that is drawn, and so do the surface and the drifting specks. It is made of sines and smooth steps alone:
// the noise of JavaScript (math.js) and the noise of the shaders are two different functions, so a floor built
// from noise can never be said twice. `node tools/floor.mjs silurian` measures both halves: the shader against
// its twin, and the twin against the triangles of the mud as they are drawn (ERA.qaFloor in era.js).
// Change one of the two, change the other.

// the channels through the reef: z of the middle, half the width of the bed, how far it winds, where in its
// winding it starts. The first four lie in the sea the player swims (era.js), the others beyond it in the haze
const SG_CH = [[-25.5, 1.8, 1.1, 0.6], [-8, 2.4, 1.4, 2.3], [8.5, 1.6, 0.9, 4.1], [25, 2.1, 1.2, 5.2], [-47, 2.2, 1.3, 1.1],
  [45, 1.9, 1, 3.3], [-70, 2.5, 1.2, 0.2], [67, 2, 1.4, 2.9], [-96, 2.2, 1, 4.4], [93, 2.4, 1.2, 1.7]];
// the headlands of rock on the shore: z of the middle, half the width along the shore, how far out from the
// waterline it reaches, the height of its top over the water
const SG_HEAD = [[1.5, 3.6, 5.2, 2.1], [-23, 2.8, 4, 1.5], [22, 3.2, 4.6, 1.8], [-50, 3.5, 5, 1.9], [47, 3, 4.5, 1.6],
  [-78, 3.3, 5, 2], [74, 3.5, 5, 1.7]];

// x of the waterline of the mud flats, and of the middle of the reef ridge, at a place along the reef
const sgShoreX = (z) => -31 + 0.45 * sin(z * 0.083 + 0.7) + 0.25 * sin(z * 0.21 + 2.1);
const sgReefX = (z) => 4 + 1.6 * sin(z * 0.071 + 1.3) + 0.8 * sin(z * 0.19 + 0.4);
// The mud: it comes out of the water at the shore with a slope of 0.3 and levels off 1.6 m up; seaward it is a
// metre deep after 4 m and 4.8 m after 30 m, with hollows of up to 0.8 m laid over it (two broad waves). Nothing
// in it is bent more sharply than 0.04 per metre in all (the sum of its second derivatives): surface nets on a
// grid of 0.75 m draw a floor about 0.15 m times its bend off, and it has to be drawn to 5 mm (see the top of this
// file; tools/floor.mjs finds 4.1 mm at most). So the slope of the shore falls off evenly (a parabola, bend
// 0.028) and no step is shorter than 30 m
const sgLagoon = (x, z) => {
  const a = x - sgShoreX(z);
  const b = min(max(a, 0), 10.714);
  const sh = a < 0 ? 1.6 * (1 - exp(min(a, 0) / 5.3333)) : 0.014 * b * b - 0.3 * b;
  const hol = 0.5 * sin(0.115 * x + 0.09 * z + 1.1) + 0.3 * sin(0.07 * x - 0.16 * z + 4);
  return sh - 3.3 * sstep(1, 33, a) + hol * (0.3 + 0.7 * sstep(0, 30, a));
};
const sgSmin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
// The reef is not a wall with a ruler-straight foot. Its slope in the lagoon stands further in or out by up to
// 1.9 m along the reef: buttresses with bays between them
const sgLobe = (z) => 1.3 * sin(z * 0.74 + 1.9 * sin(z * 0.17 + 1)) + 0.6 * sin(z * 1.9 + 0.7);
// half the width of the bed of a channel (C) at a place: half as wide again at its mouths, and its walls bulge in
// and out along it by a sixth
const sgHw = (C, x, aq) => C[1] * (1 + 0.5 * sstep(3, 9, aq)) * (1 + 0.16 * sin(x * 1.15 + C[3] * 3));
// (JavaScript alone, which is asked a million times while the page loads: a place so far along the reef from a
// channel that neither its bed nor its walls can reach there. It changes no answer)
const sgFar = (C, z) => abs(z - C[0]) > C[2] + 1.75 * C[1] + 1.2;
// the height of the ground at a place, in metres (0 is the surface of the water)
const sgFloor = (x, z) => {
  let h = sgLagoon(x, z);
  const a = x - sgShoreX(z);
  // the headlands: flat-topped rock 1.5 to 2.1 m high, with a steep face that stands in up to a metre of water
  if (a < 9) for (let i = 0; i < SG_HEAD.length; i++) {
    const H = SG_HEAD[i], e = hypot((a + 2) / (H[2] + 2), (z - H[0]) / H[1]);
    if (e < 1.12) h = mix(h, H[3] + 0.12 * sin(z * 1.3 + x * 0.7), sstep(1.12, 0.86, e));
  }
  const q = x - sgReefX(z);
  if (q > -12) {
    // the crest of the reef, 0.95 to 1.85 m under the surface (its knobs reach up to 0.4 m under it: the density
    // below), and the slope up to it from the lagoon
    const ct = -1.4 + 0.3 * sin(z * 0.43 + 1) * sin(x * 0.37 + z * 0.11) + 0.15 * sin(z * 1.07 + x * 0.83), lb = sgLobe(z);
    let r = mix(h, ct, sstep(-6.5 + lb, -3.3 + lb, q));
    if (q > 2.5) {
      // the fore reef: a fall of 0.93 a metre on the mean, steep and gentle by turns (two shoulders, which wander
      // along the reef), with spurs and grooves down its upper part, levelling off at the foot
      const s = q - 2.5, w = 1.2 * sin(z * 0.09 + 2);
      const ramp = 0.93 * s + 1.3077 * (sin(0.52 * (s + w) - 0.832) - sin(0.52 * w - 0.832));
      const spur = 1.5 * sin(z * 0.85 + 1.3 * sin(z * 0.13 + 0.5)) * sstep(0, 2.5, s) * sstep(22, 8, s);
      r = ct - sgSmin(ramp + spur, 23.6 + 0.04 * s, 5);
    }
    // the channels: the mud of the lagoon goes on through the ridge and sinks by up to 2.4 m on its way out
    if (q < 12) {
      const cb = h - 2.4 * sstep(-8, 12, q), aq = abs(q);
      for (let i = 0; i < SG_CH.length; i++) {
        const C = SG_CH[i]; if (sgFar(C, z)) continue;
        const dz = abs(z - C[0] - C[2] * sin(0.22 * x + C[3])), hw = sgHw(C, x, aq);
        if (dz < hw + 1.2) r = mix(r, min(r, cb), sstep(hw + 1.2, hw, dz));
      }
    }
    h = r;
  }
  return h;
};
// how much of the ground at a place is rock (0: mud as the formula says it; above 0 the density adds lumps): the
// headlands, the reef ridge from the foot of its slope outward except the beds of the channels, less on the level
// ground beyond the foot of the fore reef
const sgRock = (x, z) => {
  let k = 0;
  const a = x - sgShoreX(z);
  if (a < 10) for (let i = 0; i < SG_HEAD.length; i++) {
    const H = SG_HEAD[i], e = hypot((a + 2) / (H[2] + 2), (z - H[0]) / H[1]);
    k = max(k, sstep(1.3, 1.02, e));
  }
  const q = x - sgReefX(z);
  if (q > -9.6) {
    const lb = sgLobe(z);
    let r = sstep(-7.6 + lb, -6 + lb, q) * (1 - 0.8 * sstep(22.5, 28.5, q));
    // the shoulders of the fore reef hold sand: less rock where the fall is gentle
    if (q > 2.5) r *= 1 - 0.75 * sstep(-0.5, -0.92, cos(0.52 * (q - 2.5 + 1.2 * sin(z * 0.09 + 2)) - 0.832));
    if (q < 9) {
      const aq = abs(q), o = sstep(9, 5, q);
      for (let i = 0; i < SG_CH.length; i++) {
        const C = SG_CH[i]; if (sgFar(C, z)) continue;
        const dz = abs(z - C[0] - C[2] * sin(0.22 * x + C[3])), hw = sgHw(C, x, aq);
        r *= 1 - o * sstep(hw + 0.4, hw - 0.5, dz);
      }
    }
    k = max(k, r);
  }
  return k;
};

const sgF = (v) => (Number.isInteger(v) ? v + '.' : String(v));
const sgArr = (name, list) => `const ${name} = array<vec4f, ${list.length}>(${list.map((c) => 'vec4f(' + c.map(sgF).join(', ') + ')').join(', ')});\n`;
// the same in WGSL, for the density function below and for every shader of the page (water.js)
const SG_WGSL = sgArr('SGC', SG_CH) + sgArr('SGH', SG_HEAD) + /*wgsl*/`
fn sgShoreX(z: f32) -> f32 { return -31. + .45 * sin(z * .083 + .7) + .25 * sin(z * .21 + 2.1); }
fn sgReefX(z: f32) -> f32 { return 4. + 1.6 * sin(z * .071 + 1.3) + .8 * sin(z * .19 + .4); }
fn sgLagoon(p: vec2f) -> f32 {
  let a = p.x - sgShoreX(p.y);
  let b = min(max(a, 0.), 10.714);
  let sh = select(.014 * b * b - .3 * b, 1.6 * (1. - exp(min(a, 0.) / 5.3333)), a < 0.);
  let hol = .5 * sin(.115 * p.x + .09 * p.y + 1.1) + .3 * sin(.07 * p.x - .16 * p.y + 4.);
  return sh - 3.3 * ss(1., 33., a) + hol * (.3 + .7 * ss(0., 30., a));
}
fn sgSmin(a: f32, b: f32, k: f32) -> f32 { let h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
fn sgLobe(z: f32) -> f32 { return 1.3 * sin(z * .74 + 1.9 * sin(z * .17 + 1.)) + .6 * sin(z * 1.9 + .7); }
fn sgHw(C: vec4f, x: f32, aq: f32) -> f32 { return C.y * (1. + .5 * ss(3., 9., aq)) * (1. + .16 * sin(x * 1.15 + C.w * 3.)); }
fn sgFloor(p: vec2f) -> f32 {
  var h = sgLagoon(p);
  let a = p.x - sgShoreX(p.y);
  if (a < 9.) {
    for (var i = 0; i < ${SG_HEAD.length}; i++) {
      let H = SGH[i];
      let e = length(vec2f((a + 2.) / (H.z + 2.), (p.y - H.x) / H.y));
      if (e < 1.12) { h = mix(h, H.w + .12 * sin(p.y * 1.3 + p.x * .7), ss(1.12, .86, e)); }
    }
  }
  let q = p.x - sgReefX(p.y);
  if (q > -12.) {
    let ct = -1.4 + .3 * sin(p.y * .43 + 1.) * sin(p.x * .37 + p.y * .11) + .15 * sin(p.y * 1.07 + p.x * .83);
    let lb = sgLobe(p.y);
    var r = mix(h, ct, ss(-6.5 + lb, -3.3 + lb, q));
    if (q > 2.5) {
      let s = q - 2.5;
      let w = 1.2 * sin(p.y * .09 + 2.);
      let ramp = .93 * s + 1.3077 * (sin(.52 * (s + w) - .832) - sin(.52 * w - .832));
      let spur = 1.5 * sin(p.y * .85 + 1.3 * sin(p.y * .13 + .5)) * ss(0., 2.5, s) * ss(22., 8., s);
      r = ct - sgSmin(ramp + spur, 23.6 + .04 * s, 5.);
    }
    if (q < 12.) {
      let cb = h - 2.4 * ss(-8., 12., q);
      let aq = abs(q);
      for (var i = 0; i < ${SG_CH.length}; i++) {
        let C = SGC[i];
        let dz = abs(p.y - C.x - C.z * sin(.22 * p.x + C.w));
        let hw = sgHw(C, p.x, aq);
        if (dz < hw + 1.2) { r = mix(r, min(r, cb), ss(hw + 1.2, hw, dz)); }
      }
    }
    h = r;
  }
  return h;
}
fn sgRock(p: vec2f) -> f32 {
  var k = 0.;
  let a = p.x - sgShoreX(p.y);
  if (a < 10.) {
    for (var i = 0; i < ${SG_HEAD.length}; i++) {
      let H = SGH[i];
      let e = length(vec2f((a + 2.) / (H.z + 2.), (p.y - H.x) / H.y));
      k = max(k, ss(1.3, 1.02, e));
    }
  }
  let q = p.x - sgReefX(p.y);
  if (q > -9.6) {
    let lb = sgLobe(p.y);
    var r = ss(-7.6 + lb, -6. + lb, q) * (1. - .8 * ss(22.5, 28.5, q));
    if (q > 2.5) { r *= 1. - .75 * ss(-.5, -.92, cos(.52 * (q - 2.5 + 1.2 * sin(p.y * .09 + 2.)) - .832)); }
    if (q < 9.) {
      let aq = abs(q);
      let o = ss(9., 5., q);
      for (var i = 0; i < ${SG_CH.length}; i++) {
        let C = SGC[i];
        let dz = abs(p.y - C.x - C.z * sin(.22 * p.x + C.w));
        let hw = sgHw(C, p.x, aq);
        r *= 1. - o * ss(hw + .4, hw - .5, dz);
      }
    }
    k = max(k, r);
  }
  return k;
}
`;

const FLOOR = {
  // no rock masses of the engine's kind: the whole floor is the formula
  prims: new Float32Array(8),
  counts: [0, 0, 0, 0],
  wgsl: SG_WGSL + /*wgsl*/`
fn dens(p: vec3f) -> f32 {
  var d = sgFloor(p.xz) - p.y;
  // (the counts are zero, but P must be referenced so that the binding stays in the layout)
  var k = 0u;
  for (var i = 0u; i < u.c.x; i++) { let a = P[k]; let b = P[k + 1u]; k += 2u; d = smax(d, b.w - seg3(p, a.xyz, b.xyz), a.w); }
  // Reef stone and the rock of the shore are lumpy: lumps of about 3 m, of 1.2 m, and a rougher grain between;
  // heads of 4 m and knobs of 1 to 2 m that jut out by up to half a metre (the cells of the knobs are squeezed
  // flat, so they are more shelf than ball), and ledges along the height, 2 m apart and bent by a slow noise.
  // These are the forms of middle size: without them the reef was smooth domes with a rough skin. On the mud
  // (sgRock 0) nothing is added: there the floor is the formula.
  // Step 2c of the plan, the reef as one grown body. Three things are new. (1) On a steep face the field under
  // the lumps rises by the slope of the floor for every metre into the rock, so the same lumps moved a wall by a
  // third of what they move a top: the walls of the channels were planes. On the ridge and its walls the lumps
  // are now made larger by the steepness (1.7 times at most, so that no lump comes loose from the wall): a wall is
  // as knobbly as a top, stands out and hangs over. (2) The ledges are shelves: flat above, cut under. (3)
  // Pockets: here and there a hole of about a metre that one can look into. What is finer than the grid of
  // 0.75 m (bosses, tiers, creases) is made in the drawn ground (reef_body.js)
  let rk = sgRock(p.xz);
  if (rk > 0.) {
    let w = vec3f(fbm(p * .07 + 11., 2), fbm(p * .07 + 47., 2), fbm(p * .07 + 83., 2)) - .5;
    let gx = sgFloor(p.xz + vec2f(.4, 0.)) - sgFloor(p.xz - vec2f(.4, 0.));
    let gz = sgFloor(p.xz + vec2f(0., .4)) - sgFloor(p.xz - vec2f(0., .4));
    let sl = mix(1., min(sqrt(1. + (gx * gx + gz * gz) * 1.5625), 1.7), ss(7., 4., p.x - sgReefX(p.z)));
    let lt = p.y * 3.1 + 6. * fbm(p * .13 + 5., 2);
    d += rk * sl * (.8 * (.42 - wor(p * .3 + w * 1.6)) + .34 * (fbm(p * .55, 3) - .5) + .22 * (.45 - wor(p * .8 + 7.))
      + 1.1 * (.46 - wor(p * vec3f(.5, .95, .5) + 21. + w * .8)) + .9 * (.45 - wor(p * .24 + 33.))
      + .36 * (sin(lt) + .38 * sin(2. * lt + 1.3))
      - 1.5 * ss(.3, .12, wor(p * vec3f(.3, .42, .3) + 61.)));
  }
  // A reef grows up to the low water and no higher: its lumps are rounded off 0.35 m under the surface. The land
  // is capped 2.9 m over it (the grid of the density ends at 3.25 m)
  return sgSmin(d, 2.9 - 3.25 * ss(-22., -14., p.x - sgReefX(p.z)) - p.y, .5);
}
`,
};
