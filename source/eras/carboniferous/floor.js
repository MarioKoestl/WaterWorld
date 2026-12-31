// ============================================================================
// carboniferous: the sea floor
// ============================================================================
// From the forest to the open bay, along x (docs/briefs/carboniferous-plan.md, step 1; the measures are estimates,
// the kind of place is the brief's: soft mud, tidal channels, a river mouth, no rock anywhere):
//   the shore       about x = -28.5: mud that rises out of the water to 1.5 m and more, where the forest stands
//   the shallows    1 to 3 m of water, 16 m wide. In the steps to come the stumps of the drowned forest stand here,
//                   and a fallen tree lies from the shore out into the bay between the two channels, along z = -6
//   the bay         falls gently to 8 m at x = 25
//   the channels    two, cut into the mud by the tide: they wind out from the shallows (z = -15 and z = 3 in the
//                   mean), 0.7 m deep, a steep bank on the outside of each bend and a gentle one on the inside
//   the river       comes in at the corner x = -28, z = 22 in a bed of its own; in front of its mouth lies the fan
//                   of mud it has dropped, 0.9 m high, and the river has cut a groove across it
// The shore runs along z. See today's floor.js for what the engine reads from FLOOR.
//
// ONE FLOOR FOR EVERYTHING. The height of the ground is one formula, written twice: cbFloor(x, z) here in JavaScript
// and cbFloor(p) in WGSL (CB_WGSL below). The density function is that formula and nothing else, and the ground that
// is drawn is made from it directly (ground.js). CB_WGSL is part of every shader of the page (water.js puts it into
// LIGHT), so an animal that walks or swims low asks the same floor that is drawn, and so do the surface and the
// drifting specks. It is made of sines, smooth steps and parabolas alone: the noise of JavaScript (math.js) and the
// noise of the shaders are two different functions, so a floor built from noise can never be said twice.
// `node tools/floor.mjs carboniferous` measures both halves: the shader against its twin, and the twin against the
// triangles as they are drawn (ERA.qaFloor in era.js). Change one of the two, change the other.

// The tidal channels, twelve numbers each: z of the middle, then the two waves it winds in (how far, how often,
// where it starts: 1 to 3 and 4 to 6), how deep it is cut, half the width of its bed near the shore, and x of the
// place where it has run out into the bay (its last 16 m get shallower)
const CB_CH = [
  [-15, 2.4, 0.19, 0.6, 0.7, 0.43, 2.1, 0.75, 1.15, 25, 0, 0],
  [3, 2, 0.21, 3.4, 0.6, 0.46, 0.3, 0.68, 0.95, 21, 0, 0],
];
// The river: where its middle meets the waterline, and which way it flows from there (a unit vector)
const CB_RV = [-28.5, 22, 0.84, -0.5426];

// The fallen scale tree (scaletree.js): where the foot of its trunk lies, and which way the trunk runs from there (a
// unit vector): out into the bay, down the slope. The mud is banked up along it, as it is along anything that lies in
// running water: 0.2 m high at the trunk, gone a metre and a half from it, a little uneven along the way
const CB_TR = [-22, -5.3, 0.99849, -0.05497];

// x of the waterline at a place along the shore
const cbShoreX = (z) => -28.5 + 0.6 * sin(z * 0.11 + 0.7) + 0.35 * sin(z * 0.29 + 2.1);
// A step from 0 to 1 made of two parabolas. For its height and its width no smooth step bends less: a bank can be
// as steep as the drawn ground allows
const cbSt = (v) => { const t = clamp(v, 0, 1); return t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t); };
// how much of the channel C there is at a place: 1 on its bed, 0 beyond its banks. Its bed is half as wide again
// out in the bay. The bank is 2.4 m wide where the water runs against it and 4.2 m on the inside of a bend
const cbCut = (C, x, z) => {
  const p = C[2] * x + C[3], q = C[5] * x + C[6], sp = sin(p), sq = sin(q);
  const d1 = C[1] * C[2] * cos(p) + C[4] * C[5] * cos(q), d2 = C[1] * C[2] * C[2] * sp + C[4] * C[5] * C[5] * sq;
  const n = (z - C[0] - C[1] * sp - C[4] * sq) / sqrt(1 + d1 * d1), hw = C[8] * (1 + 0.5 * sstep(-20, 15, x));
  const b = d2 * 6, w = 3.3 - 1.1 * clamp(n / hw, -1, 1) * b / sqrt(1 + b * b);
  return 1 - cbSt((abs(n) - hw) / w);
};
// where a place lies seen from the river: how far down it (0 at the waterline) and how far beside its middle
const cbRiver = (x, z) => {
  const s = (x - CB_RV[0]) * CB_RV[2] + (z - CB_RV[1]) * CB_RV[3];
  return [s, (z - CB_RV[1]) * CB_RV[2] - (x - CB_RV[0]) * CB_RV[3] - 1.3 * sin(0.17 * s + 0.3) + 0.38];
};
// the height of the ground at a place, in metres (0 is the surface of the water)
const cbFloor = (x, z) => {
  const a = x - cbShoreX(z);
  // the slope of the bay: a metre of water 4 m from the waterline, 3 m at 20 m, 8 m at 53 m. The land rises to
  // 1.5 m, and to 2.4 m further in
  let h = a < 0 ? 1.5 * (1 - exp(max(a, -60) / 3.4)) + 0.9 * sstep(-6, -30, a) : 1.5 * (exp(-a / 3.4) - 1) - 6.5 * sstep(4, 56, a);
  // what lies on that slope, from large to small: broad hollows, low mounds 5 to 6 m apart, and the lumps of soft
  // mud, 2 m apart and a centimetre high. All of it is less on the shore
  h += (0.22 * sin(0.13 * x + 0.1 * z + 1.1) + 0.16 * sin(0.08 * x - 0.19 * z + 4)
    + 0.055 * sin(1.05 * x + 0.35 * z + 1.2 * sin(0.31 * z)) * sin(0.9 * z - 0.4 * x + 2)
    + 0.011 * sin(3.1 * x + 1.4 * z + sin(0.9 * z)) * sin(2.9 * z - 1.1 * x + 1.3 * sin(0.7 * x))) * (0.25 + 0.75 * sstep(0, 9, a));
  // the bank of mud along the fallen tree
  const ts = (x - CB_TR[0]) * CB_TR[2] + (z - CB_TR[1]) * CB_TR[3], tn = (z - CB_TR[1]) * CB_TR[2] - (x - CB_TR[0]) * CB_TR[3];
  if (ts > -2 && ts < 25 && abs(tn) < 3) { const q = (tn - 0.1 - 0.12 * sin(0.8 * ts)) / 0.9; h += (0.2 + 0.11 * sin(0.95 * ts + 1) + 0.05 * sin(2.1 * ts + 2)) * sstep(-1.5, 2.5, ts) * sstep(24.5, 17, ts) * exp(-q * q); }
  // the channels of the tide
  const top = sstep(2, 11, a);
  for (let i = 0; i < CB_CH.length; i++) {
    const C = CB_CH[i];
    h -= C[7] * (1 + 0.18 * sin(0.6 * x + C[3])) * top * sstep(C[9], C[9] - 16, x) * cbCut(C, x, z);
  }
  // the fan of the river: a low lobed mound of mud, with the groove the river has cut across it
  const R = cbRiver(x, z), s = R[0], n = R[1], an = abs(n);
  if (s < 34 && an < 16) {
    const rr = hypot(s - 15, n * 0.9) / (10 + 1.4 * sin(0.5 * n + 1) + 0.9 * sin(0.8 * s));
    h += 0.9 * (1 - cbSt((rr - 0.2) / 0.8));
    h -= 0.55 * (1 - cbSt((an - 1.4) / 2.6)) * sstep(6, 14, s) * sstep(30, 20, s);
    // the bed of the river, 2 m deep, through the shore and out to where the fan begins (what stands higher than
    // that is taken away, softly where the bay is as deep itself)
    const e = h + 2, up = e > 0.8 ? e : e < -0.8 ? 0 : (e + 0.8) * (e + 0.8) / 3.2;
    h -= up * (1 - cbSt((an - 2.6 - 0.08 * max(s, 0)) / 4.4)) * sstep(19, 5, s);
  }
  return h;
};

const cbF = (v) => (Number.isInteger(v) ? v + '.' : String(v));
// the same in WGSL, for the density function below and for every shader of the page (water.js)
const CB_WGSL = `const CBC = array<vec4f, ${CB_CH.length * 3}>(${CB_CH.map((c) => [0, 4, 8].map((k) => 'vec4f(' + c.slice(k, k + 4).map(cbF).join(', ') + ')').join(', ')).join(', ')});\nconst CBR = vec4f(${CB_RV.map(cbF).join(', ')});\nconst CBT = vec4f(${CB_TR.map(cbF).join(', ')});\n` + /*wgsl*/`
fn cbShoreX(z: f32) -> f32 { return -28.5 + .6 * sin(z * .11 + .7) + .35 * sin(z * .29 + 2.1); }
fn cbSt(v: f32) -> f32 { let t = clamp(v, 0., 1.); return select(1. - 2. * (1. - t) * (1. - t), 2. * t * t, t < .5); }
fn cbCut(i: i32, P: vec2f) -> f32 {
  let A = CBC[i * 3]; let B = CBC[i * 3 + 1]; let D = CBC[i * 3 + 2];
  let p = A.z * P.x + A.w; let q = B.y * P.x + B.z; let sp = sin(p); let sq = sin(q);
  let d1 = A.y * A.z * cos(p) + B.x * B.y * cos(q); let d2 = A.y * A.z * A.z * sp + B.x * B.y * B.y * sq;
  let n = (P.y - A.x - A.y * sp - B.x * sq) / sqrt(1. + d1 * d1);
  let hw = D.x * (1. + .5 * ss(-20., 15., P.x));
  let b = d2 * 6.; let w = 3.3 - 1.1 * clamp(n / hw, -1., 1.) * b / sqrt(1. + b * b);
  return 1. - cbSt((abs(n) - hw) / w);
}
fn cbRiver(p: vec2f) -> vec2f {
  let q = p - CBR.xy; let s = dot(q, CBR.zw);
  return vec2f(s, q.y * CBR.z - q.x * CBR.w - 1.3 * sin(.17 * s + .3) + .38);
}
// (only its slope and its broad hollows, for the mirror of the surface: without channels, fan, lumps and bank)
fn cbFloorB(p: vec2f) -> f32 {
  let a = max(p.x + 28.5, 0.);
  return 1.5 * (exp(a / -3.4) - 1.) - 6.5 * ss(4., 56., a) + .22 * sin(.13 * p.x + .1 * p.y + 1.1) + .16 * sin(.08 * p.x - .19 * p.y + 4.);
}
fn cbFloor(p: vec2f) -> f32 {
  let x = p.x; let z = p.y; let a = x - cbShoreX(z);
  var h = select(1.5 * (exp(0. - max(a, 0.) / 3.4) - 1.) - 6.5 * ss(4., 56., a), 1.5 * (1. - exp(clamp(a, -60., 0.) / 3.4)) + .9 * ss(-6., -30., a), a < 0.);
  h += (.22 * sin(.13 * x + .1 * z + 1.1) + .16 * sin(.08 * x - .19 * z + 4.)
    + .055 * sin(1.05 * x + .35 * z + 1.2 * sin(.31 * z)) * sin(.9 * z - .4 * x + 2.)
    + .011 * sin(3.1 * x + 1.4 * z + sin(.9 * z)) * sin(2.9 * z - 1.1 * x + 1.3 * sin(.7 * x))) * (.25 + .75 * ss(0., 9., a));
  let ts = dot(p - CBT.xy, CBT.zw); let tn = (z - CBT.y) * CBT.z - (x - CBT.x) * CBT.w;
  if (ts > -2. && ts < 25. && abs(tn) < 3.) { let q = (tn - .1 - .12 * sin(.8 * ts)) / .9; h += (.2 + .11 * sin(.95 * ts + 1.) + .05 * sin(2.1 * ts + 2.)) * ss(-1.5, 2.5, ts) * ss(24.5, 17., ts) * exp(0. - q * q); }
  let top = ss(2., 11., a);
  for (var i = 0; i < ${CB_CH.length}; i++) {
    let e = CBC[i * 3 + 2].y;
    h -= CBC[i * 3 + 1].w * (1. + .18 * sin(.6 * x + CBC[i * 3].w)) * top * ss(e, e - 16., x) * cbCut(i, p);
  }
  let R = cbRiver(p); let s = R.x; let n = R.y; let an = abs(n);
  if (s < 34. && an < 16.) {
    let rr = length(vec2f(s - 15., n * .9)) / (10. + 1.4 * sin(.5 * n + 1.) + .9 * sin(.8 * s));
    h += .9 * (1. - cbSt((rr - .2) / .8));
    h -= .55 * (1. - cbSt((an - 1.4) / 2.6)) * ss(6., 14., s) * ss(30., 20., s);
    let e = h + 2.;
    let up = select(select((e + .8) * (e + .8) / 3.2, 0., e < -.8), e, e > .8);
    h -= up * (1. - cbSt((an - 2.6 - .08 * max(s, 0.)) / 4.4)) * ss(19., 5., s);
  }
  return h;
}
`;
// how much of a place is bed or bank of a channel, the river's among them (0 to 1): the finest and darkest mud lies
// there (world.js writes it to the ground map)
const cbChan = (x, z) => {
  const top = sstep(2, 11, x - cbShoreX(z)); let k = 0;
  for (const C of CB_CH) k = max(k, top * sstep(C[9], C[9] - 16, x) * cbCut(C, x, z));
  const [s, n] = cbRiver(x, z), an = abs(n);
  k = max(k, (1 - cbSt((an - 2.6 - 0.08 * max(s, 0)) / 4.4)) * sstep(19, 5, s));
  return max(k, 0.8 * (1 - cbSt((an - 1.4) / 2.6)) * sstep(6, 14, s) * sstep(30, 20, s));
};
// how much of a place is the river's water (0 to 1): all of it in its mouth and over the inner fan, none from the
// foot of the fan on. The second water of water.js
const cbPlume = (x, z) => { const [s, n] = cbRiver(x, z); return sstep(1.15, 0.45, hypot(max(s - 2, 0) / 24, n / (9 + 0.25 * max(s, 0)))); };

const FLOOR = {
  // no rock masses of the engine's kind: the whole floor is the formula
  prims: new Float32Array(8),
  counts: [0, 0, 0, 0],
  wgsl: CB_WGSL + /*wgsl*/`
fn dens(p: vec3f) -> f32 {
  var d = cbFloor(p.xz) - p.y;
  // (the counts are zero, but P must be referenced so that the binding stays in the layout)
  var k = 0u;
  for (var i = 0u; i < u.c.x; i++) { let a = P[k]; let b = P[k + 1u]; k += 2u; d = smax(d, b.w - seg3(p, a.xyz, b.xyz), a.w); }
  // the grid of the density ends 3.25 m over the water
  return min(d, 2.9 - p.y);
}
`,
};
