// ============================================================================
// carboniferous: Bandringa, the young shark with the long flat snout
// ============================================================================
// Bandringa rayi (step 4 of docs/briefs/carboniferous-plan.md). Every measure is in docs/research/carboniferous/bandringa.md
// with its source: nearly all are taken from the one well-known young animal, 115 mm long, after Zangerl 1969 (Fieldiana
// Geology 12, figs 85a and 88c). In shares of the whole length, from the tip of the snout to the tip of the tail:
//   snout 0.41, flat, a little wider in its front half than before the head (0.065 and 0.048; the fossil has 0.059 and 0.052, a
//   later painting more), a thicker bar in its middle and thin rims; eyes 0.033 across, high on a flat broad head (0.108 wide,
//   0.10 deep); mouth underneath, from 0.424 to 0.51, 0.05 wide; five gill slits from 0.50 to 0.54; pectoral fins 0.56 to 0.60,
//   their front edge 0.10 long; first dorsal fin over them, 0.054 high, round, behind a spine of 0.025 at 55 degrees; pelvic
//   fins at 0.69; second dorsal fin 0.72 to 0.77, 0.045 high, its spine 0.038 at 52 degrees; a long low anal fin; the tail one
//   low blade from 0.79 on, the body running out in its upper part.
// Estimates: how thick the snout is, how wide the trunk is, the skin, its colour, everything about how it moves: that they swim in
// loose groups, and that the snout sweeps over the mud as they search (its sense organs are printed, the sweep is not). Its
// catshark-like pace is measured on living catsharks of 15 cm (Berio and others 2025). Left out, because no source says
// how many there were, where, or whether the young had them: the needle-like spines on head and cheeks.
//
// The parts of the mesh, by aux * 127: 0 to 3 the skin and, towards 3, the hollow of the mouth in it, 4 the eye, 5 the rim round it,
// 6 the lower jaw (7 its inside), 8 the spines, 10 first dorsal fin, 12 second, 14 anal, 16 pectoral, 18 pelvic, 20 the skin under the tail
const BDR = {
  // [s, back, belly, half width, how round it is above and below (2: an ellipse, less: a ridge, more: flat), height of the widest place]
  ST: [[0, .0022, -.0022, .004, 1.8, 2, .5], [.004, .0032, -.0028, .0100, 1.6, 2.2, .4], [.012, .0044, -.0034, .0160, 1.5, 2.6, .34], [.025, .0056, -.0040, .0220, 1.4, 2.8, .3], [.05, .0074, -.0046, .0275, 1.3, 3, .27], [.09, .0095, -.0050, .0312, 1.25, 3, .26], [.14, .0114, -.0056, .0327, 1.22, 3, .26], [.19, .0133, -.0064, .0312, 1.22, 3, .26],
    [.24, .0158, -.0070, .0276, 1.28, 3, .27], [.29, .0200, -.0082, .0247, 1.4, 2.9, .28], [.33, .0265, -.0110, .0255, 1.6, 2.8, .30], [.37, .0360, -.0175, .0300, 1.8, 2.7, .34], [.40, .0445, -.0255, .0368, 1.95, 2.6, .38], [.43, .0515, -.0330, .0455, 2.1, 2.6, .42], [.46, .0565, -.0380, .0515, 2.2, 2.6, .44], [.49, .0590, -.0410, .0540, 2.2, 2.5, .45],
    [.52, .0600, -.0415, .0530, 2.2, 2.4, .46], [.55, .0592, -.0395, .0498, 2.1, 2.3, .47], [.58, .0566, -.0385, .0465, 2.05, 2.2, .48], [.62, .0520, -.0398, .0428, 2, 2.1, .5], [.66, .0460, -.0408, .0385, 2, 2, .5], [.70, .0390, -.0390, .0330, 2, 2, .5], [.74, .0320, -.0342, .0268, 2, 2, .5], [.78, .0265, -.0275, .0186, 2, 2, .5],
    [.81, .0238, -.0195, .0130, 2, 2, .5], [.85, .0225, -.0070, .0088, 2, 2, .5], [.90, .0255, .0010, .0062, 2, 2, .5], [.95, .0272, .0142, .0034, 2, 2, .5], [.975, .0268, .0195, .0021, 2, 2, .5], [.990, .0258, .0225, .0010, 2, 2, .5]],
  gill: [.500, .5105, .521, .5315, .542],
  mouthW: (s) => { const u = clamp((s - 0.422) / 0.088, 0, 1); return 0.0265 * pow(u * (2 - u), 0.55); },
};
// the skin: s along the body, a round it (0 the right flank, PI / 2 the back)
const bdAt = fishKit(new Mesh()).along(BDR.ST);
const bdRaw = (s, a) => { const [T, B, W, nt, nb, q] = bdAt(s), yw = mix(B, T, q), c = cos(a), e = sin(a), n = e >= 0 ? nt : nb, sg = (v) => (v < 0 ? -1 : 1); return [W * sg(c) * pow(abs(c), 2 / n), yw + (e >= 0 ? T - yw : yw - B) * sg(e) * pow(abs(e), 2 / n), 0.5 - s]; };
// its eyes: where on the skin, the half axes of the ball (along the body, up, outwards), how deep it sits, how high its rim
const BD_EYE = [bdRaw, 0.430, 0.95, 0.0166, 0.0108, 0.0112, 0.0080, 0.0018, [4, 5], 22], BD_EF = fishKit(new Mesh()).eye(...BD_EYE);
function meshBandringa(lo) {
  const m = new Mesh(), K = fishKit(m), at = bdAt, raw = bdRaw, sg = (c) => (c < 0 ? -1 : 1);
  let deep = 0;
  const skin = (s, a) => {
    const p = raw(s, a), e = sin(a); deep = 0;
    // the bar in the middle of the snout, which runs into the forehead, and the flesh the fins grow out of
    const bar = sstep(0.004, 0.05, s) * (1 - sstep(0.36, 0.45, s)) * exp(-((p[0] / 0.0088) ** 2)); p[1] += (e >= 0 ? 0.0042 : -0.0020) * bar;
    if (e > 0) p[1] += (0.0088 * exp(-(((s - 0.580) / 0.033) ** 2)) + 0.0085 * exp(-(((s - 0.738) / 0.036) ** 2))) * exp(-((p[0] / 0.0115) ** 2));
    { const g = 0.0065 * exp(-(((s - 0.581) / 0.026) ** 2) - ((a + 0.72) / 0.34) ** 2) + 0.0040 * exp(-(((s - 0.703) / 0.022) ** 2) - ((a + 1.02) / 0.34) ** 2) + 0.0065 * exp(-(((s - 0.581) / 0.026) ** 2) - ((-PI - a + 0.72 + (a > 0 ? TAU : 0)) / 0.34) ** 2) + 0.0040 * exp(-(((s - 0.703) / 0.022) ** 2) - ((-PI - a + 1.02 + (a > 0 ? TAU : 0)) / 0.34) ** 2); p[0] += sg(p[0]) * g * 0.8; p[1] -= g * 0.6; }
    // the mouth: a hollow in the underside, a crescent with its round point forward, a low lip round it
    if (e < 0 && s > 0.41 && s < 0.535) {
      const w = BDR.mouthW(s) + 1e-4, q = abs(p[0]) / w, f = sstep(0.420, 0.430, s) * (1 - sstep(0.498, 0.528, s));
      deep = f * pow(max(1 - q ** 5, 0), 0.6); p[1] += 0.0175 * deep - 0.0018 * f * exp(-(((q - 1.12) / 0.14) ** 2));
    }
    // the five gill slits: short flaps, each lying over the beginning of the next
    if (s > 0.485 && s < 0.565) {
      let d = 0; for (const g of BDR.gill) { const x = s - g - 0.0035 * (1 - ((p[1] - 0.004) / 0.026) ** 2) + 0.0035; d += x < 0 ? 0.0008 * exp(x / 0.0035) : -0.0034 * exp(-x / 0.0032); }
      const k = sstep(-0.034, -0.020, p[1]) * (1 - sstep(0.020, 0.034, p[1])); p[0] += sg(p[0]) * d * k * abs(cos(a));
    }
    return p;
  };
  const NA = lo ? 10 : 44, RS = lo ? [0.002, 0.05, 0.14, 0.24, 0.33, 0.40, 0.46, 0.52, 0.60, 0.68, 0.76, 0.81, 0.88, 0.99] : [];
  if (!lo) {
    RS.push(0.0015, 0.005, 0.011, 0.020, 0.034, 0.052, 0.075, 0.10, 0.13, 0.16, 0.19, 0.22, 0.25, 0.28, 0.305, 0.325, 0.345, 0.362, 0.378, 0.392, 0.404, 0.413, 0.420);
    for (let s = 0.424; s < 0.4915; s += 0.0048) RS.push(s);
    for (const g of BDR.gill) RS.push(g - 0.0046, g - 0.0014, g + 0.0006, g + 0.0030);
    RS.push(0.551, 0.562, 0.576, 0.592, 0.61, 0.63, 0.65, 0.67, 0.69, 0.71, 0.73, 0.75, 0.77, 0.788, 0.806, 0.826, 0.85, 0.875, 0.90, 0.925, 0.95, 0.97, 0.982, 0.990);
  }
  // (under the mouth the lines of the mesh run along its lip, so that the lip is a line and no row of teeth. under: the angle at
  // which the underside is x wide; QM: the lines, in half widths of the mouth)
  const QM = [0, 0.34, 0.62, 0.82, 0.94, 1.02, 1.14, 1.38], under = (s, x) => { const S = at(s); return -Math.acos(pow(min(x / S[2], 1), S[4] / 2)); };
  const turn = (s, k) => {
    const a = -PI / 2 + TAU * k / NA, g = lo ? 0 : sstep(0.402, 0.421, s) * (1 - sstep(0.516, 0.552, s)), e = min(k, NA - k); if (!g || e > 11) return a;
    const w = max(BDR.mouthW(s), 0.0055), l = under(s, QM[7] * w), b = e < 8 ? under(s, QM[e] * w) : l * (11 - e) / 4, d = mix(-PI / 2 + TAU * e / NA, b, g); return k > NA / 2 ? -PI - d : d;
  };
  const rings = RS.map((s) => Array.from({ length: NA }, (_, k) => { const p = skin(s, turn(s, k)); return m.v(...p, 3 * deep / 127); }));
  K.grid(rings, [1, 0, 0], true, lo ? 6 : 40, round(NA / 4));
  { const a = m.v(0, 0, 0.5, 0), b = m.v(0, 0.0243, 0.5 - 0.9975, 0), Z = rings[rings.length - 1]; for (let k = 0; k < NA; k++) { K.tri(rings[0][k], rings[0][(k + 1) % NA], a, [0, 0, 1]); K.tri(Z[k], Z[(k + 1) % NA], b, [0, 0, -1]); } }
  // the lower jaw: a body of its own in that hollow, its front edge free under the upper lip. Its underside goes on the line of the
  // belly, so behind it runs into the throat without a step
  if (!lo) {
    const J = [0.430, 0.4325, 0.437, 0.444, 0.453, 0.464, 0.476, 0.488, 0.500, 0.510, 0.520, 0.529, 0.538, 0.548], R = J.map((s) => {
      const w = max(0.93 * BDR.mouthW(s) * (1 - 0.2 * sstep(0.515, 0.548, s)) * sqrt(sstep(0.426, 0.442, s)), 0.0012), u = sstep(0.429, 0.446, s), up = -0.0016 * (1 - sstep(0.47, 0.52, s)) + 0.0006 + 0.0026 * (1 - u) + 0.0050 * sstep(0.514, 0.548, s), t = 0.0105 * (0.35 + 0.65 * u);
      return Array.from({ length: 16 }, (_, q) => { const a = q / 16 * TAU, c = cos(a), e = sin(a), x = w * pow(abs(c), 0.8); return m.v(sg(c) * x, raw(s, under(s, x))[1] + up + t * (0.5 + 0.5 * sg(e) * pow(abs(e), 0.75)), 0.5 - s, (e > 0.3 ? 7 : 6) / 127); });
    });
    K.grid(R, [0, -1, 0], true, 5, 11); const c = m.v(0, at(0.430)[1] + 0.0075, 0.5 - 0.4285, 6 / 127); for (let q = 0; q < 16; q++) K.tri(R[0][q], R[0][(q + 1) % 16], c, [0, 0, 1]);
  }
  // the eyes: high on the sides of the flat head, each in a low rim
  if (lo) for (const sx of [1, -1]) { const p = raw(0.43, 0.95); ball(m, [sx * p[0], p[1], p[2]], [0.010, 0.010, 0.017], 4 / 127, 6, 4); }
  else K.eye(...BD_EYE);
  // --- the fins that stand in the middle: back(s) the line of the back, belly(s) that of the belly
  const back = (s) => at(s)[0], belly = (s) => at(s)[1], mid = (s, y, o) => [o, y, 0.5 - s], n = (a, b) => (lo ? b : a), F = (R, T, k, o) => K.fan(R, T, lo ? 3 : k, { M: lo ? 2 : 6, wing: lo ? 0 : 1, ...o });
  F([[.558, back(.558) - .008], [.583, back(.583) - .009], [.609, back(.609) - .007]], [[.566, .0610], [.573, .0790], [.586, .0985], [.602, .1100], [.6165, .1085], [.6245, .0950], [.6225, .0760], [.6165, .0585]], 17, { th: [.0062, .0007], aux: 10, put: mid, flare: 2.4 });
  F([[.720, back(.720) - .007], [.747, back(.747) - .007], [.775, back(.775) - .006]], [[.7285, .0385], [.7375, .0535], [.7520, .0680], [.7690, .0760], [.7845, .0735], [.7930, .0615], [.7910, .0460], [.7830, .0330]], 17, { th: [.0056, .0007], aux: 12, put: mid, flare: 2.4 });
  F([[.735, belly(.735) + .007], [.76, belly(.76) + .007], [.788, belly(.788) + .006]], [[.751, -.0505], [.770, -.0545], [.789, -.0510], [.798, -.0420], [.797, -.0320]], 9, { th: [.0038, .0007], aux: 14, put: mid, flare: 2 });
  F([[.786, -.016], [.815, -.010], [.85, .002], [.89, .009], [.93, .015], [.968, .0205], [.989, .0238]], [[.803, -.035], [.822, -.0490], [.855, -.0535], [.90, -.0465], [.945, -.0290], [.973, -.0110], [.989, .0060], [.9965, .0170], [.9985, .0232]], 22, { th: [.0056, .0007], aux: 20, put: mid, M: lo ? 2 : 6, wing: 0 });
  // the spines: thin thorns, one before each dorsal fin, the second one longer
  for (const [s, L, an, r] of [[.556, .036, 55, .0042], [.7065, .048, 52, .0046]]) {
    const c = cos(an * PI / 180), e = sin(an * PI / 180), y0 = back(s) - 0.010;
    m.tube((lo ? [0, 1] : [0, 0.2, 0.4, 0.6, 0.8, 0.93, 1]).map((u) => mid(s - 0.004 + L * c * (u + 0.10 * u * u), y0 + L * e * (u - 0.03 * u * u), 0)), (k) => (lo ? [r, 0.0006] : [1, 0.94, 0.8, 0.6, 0.36, 0.16, 0.06].map((v) => v * r))[k], n(9, 3), true, () => 8 / 127);
  }
  // --- the fins at the sides: from the place P on the skin outward and down by the angle dr
  const side = (s0, a0, dr) => { const p = raw(s0, a0); return (sx) => (s, o, h) => [sx * (p[0] + o * cos(dr) + h * sin(dr)), p[1] - o * sin(dr) + h * cos(dr) - 0.10 * (s - s0), 0.5 - s]; };
  const pec = side(.575, -.72, .30), pel = side(.70, -1.02, .85);
  for (const sx of [1, -1]) {
    F([[.553, -.012], [.578, -.012], [.606, -.014]], [[.572, .022], [.584, .048], [.601, .073], [.620, .0905], [.6345, .0965], [.6430, .0880], [.6445, .0680], [.6370, .0430], [.6230, .0200]], 19, { th: [.0078, .0008], flare: 2.2, aux: 16, put: pec(sx), M: lo ? 2 : 9, bow: -.007 });
    F([[.680, -.008], [.700, -.008], [.724, -.008]], [[.690, .008], [.7020, .0215], [.7160, .0315], [.7280, .0325], [.7365, .0240], [.7370, .0100]], 13, { th: [.0054, .0007], flare: 2.2, aux: 18, put: pel(sx) });
  }
  return lo ? farMesh(m) : m.build();
}

// ---------------------------------------------------------------- its ways
// BD_Q: how far each way has turned and how much longer it is than its points are apart (seaLong in swimmers.js). BD_O: where its
// ways begin in SEA_P
const BD_O = SEA_WAYS.bandringa[0].o, BD_Q = seaLong(SEA_WAYS.bandringa);

// ---------------------------------------------------------------- shaders
const S_BANDR = /*wgsl*/`
const BD_EC = vec3f(${BD_EF.c.map((v) => v.toFixed(5)).join(', ')});   // (its right eye: the middle of the ball and the way it looks)
const BD_EA = vec3f(${BD_EF.n.map((v) => v.toFixed(5)).join(', ')});
const BD_Q = array<vec2f, ${BD_Q.length / 2}>(${Array.from({ length: BD_Q.length / 2 }, (_, k) => arVec(BD_Q[2 * k], BD_Q[2 * k + 1])).join(',')});
// An instance: a.x where the way of its group begins in SEA_P plus 4096 times the point of it at which the middle of the group
// is at time 0, a.y how many points the way has, a.z the metres from one to the next, a.w how far one may be from the middle of
// its group; b.x the seed of the animal, b.y how fast its group moves (m/s; below 0: the other way round), b.z its length in
// metres, b.w 32 times how many the group is plus its number in it, plus the seed of the group (below 1).
//
// What one does at the time t: bdMove here, and again in JavaScript below (change one, change the other). All of it is an
// estimate. The group is a loose oval that goes along its way. Each has a place in it and wanders about that place on slow
// waves of its own. Its time is cut into turns of 9 to 16 s: in a part of each it searches (it sinks to the mud, its nose down,
// slows and sweeps its snout from side to side over the litter, and once it snaps something up), in the rest it catches up.
// Where the way leads over roots, the trunk or anemones it does not search but swims over them.
// p its middle, T the way it swims, kl how sharply it turns, vr its speed against that of the group, bp the phase of its tail, amp
// how wide that beats, mo how far its mouth is open, fin.x how far the pectoral fins are turned, fin.y how far its head is turned
// to a side, rb its bank, bd the metres it has swum, dn how far its nose points down against its way
struct BdMove { p: vec3f, T: vec3f, kl: f32, vr: f32, bp: f32, amp: f32, mo: f32, fin: vec2f, rb: f32, bd: f32, dn: f32 }
fn bdBump(x: f32) -> f32 { let u = sat(x); return 6. * u * (1. - u); }
fn bdMove(a: vec4f, b: vec4f, t: f32) -> BdMove {
  var m: BdMove; let s = b.x; let sz = b.z; let at = i32(a.x) / 4096; let o = i32(a.x) - at * 4096; let n = i32(a.y); let h = a.z; let dr = sign(b.y);
  let gs = fract(b.w); let jn = i32(floor(b.w)); let N = f32(jn / 32); let j = f32(jn % 32); let pI = round(abs(b.y) / h * 4096.); let v = pI * h / 4096.;
  // ---- its place in the group, scattered evenly over an oval that is longer than wide (as wide as there is room)
  let r = sqrt((j + .5) / N); let az = 2.39996 * j + TAU * gs; let sA = .30 * sqrt(N) * r * cos(az); let sL = round(r * sin(az) * 440.) / 512.;
  // ---- its turns. w: is it searching (0 to 1); dA: how far that has put it behind or ahead, dA1 how fast
  let kc = (256. + floor(seaH(s, 57.1) * 200.)) / 4096.; let P = 1. / kc; let c0 = seaH(s, 131.3); let x = fract(seaTurns(t, kc, 1024.) + c0); let k = i32(round(t * kc + c0 - x));
  let xs = .34 + .26 * seaH(s, 41.3); let u1 = x / .26; let u2 = (x - xs) / .26; let w = beS(u1) - beS(u2); let ds = .26 * v;
  let dA = 0. - ds * P * (.26 * (beRamp(u1) - beRamp(u2)) - x * xs); let dA1 = 0. - ds * (w - xs);
  // ---- its wandering: to the sides, ahead and back, up and down
  let f1 = .035 + .02 * seaH(s, 5.3); let f2 = .08 + .03 * seaH(s, 9.7); let f3 = .03 + .02 * seaH(s, 13.9); let f4 = .05 + .03 * seaH(s, 17.3);
  let a1 = fiOsc(t, f1, seaH(s, 23.7)); let a2 = fiOsc(t, f2, seaH(s, 29.3)); let a3 = fiOsc(t, f3, seaH(s, 37.9)); let a4 = fiOsc(t, f4, seaH(s, 43.1));
  let lw = .040 * sin(a1) + .013 * sin(a2); let lw1 = TAU * (.040 * f1 * cos(a1) + .013 * f2 * cos(a2)); let lw2 = 0. - TAU * TAU * (.040 * f1 * f1 * sin(a1) + .013 * f2 * f2 * sin(a2));
  let of0 = sA + dA + .05 * sin(a3); let va = v + dA1 + TAU * .05 * f3 * cos(a3);
  // ---- where on the way that is: whole points in whole numbers, only the rest is a fraction
  let tH = floor(t); let M = i32(tH) * i32(pI); let Nq = M / 4096; let z = dr * (f32(M - Nq * 4096) / 4096. + (t - tH) * pI / 4096. + of0 / h); let zf = floor(z); let f = z - zf;
  let i = at + i32(dr) * Nq + i32(zf); let J = o + beMod(i, n); let rn = f32(beDiv(i, n)); let c = seaPathF(J, f);
  let B = SEA_P[J + 1]; let c2 = (1. - f) * (SEA_P[J] - B).xz + (1. - 3. * f) * (SEA_P[J + 2] - B).xz + f * (SEA_P[J + 3] - B).xz;
  let dl = length(c.d.xz); let T0 = c.d.xz / dl * dr; let S0 = vec2f(T0.y, 0. - T0.x); let ks = dot(c2, S0) / (dl * dl); let du = dr * va / h; let vl = va * dl / h;
  let gw = clamp(c.r.x * 4., .3, 1.); let lat = sL * c.r.x + gw * lw; let lat1 = sL * c.r.y * du + gw * lw1;
  let vel = T0 * (vl * (1. - lat * ks)) + S0 * lat1; let lev = length(vel); let H = vel / lev; let q = c.p.xz + S0 * lat;
  // ---- how high over the mud: a hand's breadth, and with the snout just over it where it searches
  let over = beS(c.p.y / .12); let low = w * (1. - over); let ht = .048 + .048 * seaH(s, 20.3); let hs = .016 + .11 * sz; let y1 = (hs - ht) * (1. - over) * kc * (bdBump(u1) - bdBump(u2)) / .26 * .8 + c.d.y * du;
  let g0 = cbFloor(q + H * .055); let g1 = cbFloor(q - H * .055);
  m.p = vec3f(q.x, .5 * (g0 + g1) + c.p.y + mix(ht, hs, low) + .010 * sin(a4) * (1. - low), q.y); m.T = normalize(vec3f(H.x, (g0 - g1) / .11 + y1 / max(lev, .03), H.y));
  m.kl = clamp((ks / (1. - lat * ks) + gw * lw2 / max(lev * lev, .0016)) * sz, -.6, .6); m.vr = lev / v;
  // ---- its tail: one beat for 0.4 to 0.46 of its length, so it beats as fast as it swims
  let kb = round(v / (sz * (.40 + .06 * seaH(s, 311.9))) * 256.) / 256.; let st = v / kb;
  let qq = mix(BD_Q[J - ${BD_O}], BD_Q[J - ${BD_O} + 1], f); let qn = BD_Q[o - ${BD_O} + n]; let q0 = dr * qq.y - sL * qq.x; let q1 = dr * qn.y - sL * qn.x;
  m.bp = TAU * fract(seaTurns(t, kb, 256.) + fract(of0 / st) + fract(q0 / st) + fract(rn * fract(q1 / st)) + s * 7.3);
  m.bd = v * t + of0 + q0 + rn * q1; m.amp = mix(1., .78, w) * mix(.86, 1.08, sat(m.vr - .5));
  // ---- the snout sweeps while it searches; else it looks about a little. Once in a search the mouth snaps
  m.fin = vec2f(.10 * sin(a4) - .30 * beS(u1) * (1. - beS(u1 - 1.)), (.30 + .10 * seaH(s, 61.7)) * low * sin(fiOsc(t, .42 + .28 * seaH(s, 71.9), 0.)) + .07 * sin(a2));
  let xb = (x - xs * (.42 + .42 * beR(k, s, 3u))) * P / .14;
  m.mo = .20 + .08 * sin(fiOsc(t, .75 + .3 * seaH(s, 83.1), 0.)) + .65 * low * beS(xb) * (1. - beS(.7 * xb - 1.));
  m.dn = low * (.12 + .10 * seaH(s, 97.3)); m.rb = 0. - clamp(.8 * m.kl, -.3, .3);
  return m;
}
// a place of the mesh in the pose m, in body lengths
fn bdPose(p0: vec3f, id: i32, m: BdMove) -> vec3f {
  var p = p0; let sd = sign(p.x + 1e-6);
  if (id == 6 || id == 7) { p = beRot(p, -.030, -.026, .46 * m.mo); }
  else if (id == 16 || id == 17) { // the pectoral fins: stiff wings, turned a little to rise, to brake and to steer
    let k = sat((abs(p.x) - .040) / .06); p = beRot(p, -.030, -.080, (0. - m.fin.x + .7 * m.kl * sd) * k); p.y += .007 * k * k * sin(m.bp - 1.); }
  // the wave that runs down its body: hardly any at the head, 0.1 of its length at the tip of the tail
  let s = .5 - p.z; let u = max(s - .34, 0.) / .66; let A = .008 + .092 * u * u; let k = 6.; let ph = m.bp - k * (s - .4);
  var X = m.amp * A * sin(ph); let th = m.amp * (.279 * u * sin(ph) - A * k * cos(ph));
  if (id >= 20) { X += m.amp * .028 * sat((.02 - p.y) / .08) * cos(ph); }
  p = vec3f(X + p.x * cos(th), p.y, p.z + p.x * sin(th));
  p = fiHead(fiBow(p, m.kl), -.045, .11, m.fin.y);
  let cy = cos(.24 * m.fin.y); let sy = 0. - sin(.24 * m.fin.y); p = vec3f(p.x * cy + p.z * sy, p.y, p.z * cy - p.x * sy);
  let cr = cos(m.rb); let sr = sin(m.rb); p = vec3f(p.x * cr - p.y * sr, p.y * cr + p.x * sr, p.z);
  return beRot(p, 0., -.02, m.dn);
}
@vertex fn vsBandr(i: VI) -> VO {
  var o: VO; let far = i.p.y > 4.; let p0 = vec3f(i.p.x, i.p.y - select(0., 8., far), i.p.z); let id = i32(round(i.n.w * 127.)); let sz = i.b.z;
  let m = bdMove(i.a, i.b, g.cam.w); let p = bdPose(p0, id, m); var n = i.n.xyz;
  // (its normal: the pose moves two points beside this one as it moves this one)
  if (far) { n = bdPose(p0 + i.n.xyz * .01, id, m) - p; }
  else { let a = normalize(cross(i.n.xyz, select(vec3f(0., 1., 0.), vec3f(1., 0., 0.), abs(i.n.y) > .7))); let b = cross(i.n.xyz, a); n = cross(bdPose(p0 + a * .002, id, m) - p, bdPose(p0 + b * .002, id, m) - p); }
  n = normalize(n); let T = m.T; let S = normalize(vec3f(T.z, 0., 0. - T.x)); let U = cross(T, S);
  let w = dodge(m.p, .7 * sz + 2. * g.fwd.w, .6, 0.) + (S * p.x + U * p.y + T * p.z) * sz;
  o.cp = g.vp * vec4f(w, 1.); o.wp = w; o.n = S * n.x + U * n.y + T * n.z; o.op = p0; o.sd = i.b.x; o.lt = f32(id);
  return o;
}
@fragment fn fsBandr(i: VO) -> @location(0) vec4f {
  let id = i.lt; let ns = normalize(i.n); let s = i.sd; let q = i.op; let st = .5 - q.z; let z = zone(i.wp); let fw = length(fwidth(q)); let near = 1. - ss(.002, .008, fw);
  let h1 = seaH(s, 173.7); let h2 = seaH(s, 61.7); let t1 = vn(q * vec3f(9., 9., 6.) + s * 40.); let t2 = vn(q * vec3f(34., 34., 22.) + s * 17.); let t3 = vn(q * 190.); let t4 = vn(q * vec3f(80., 80., 60.) + s * 5.);
  // its colour is not known: a skin of clay and slate, dark on the back, paler below, clouded at three sizes, thin at the
  // edges; no two quite the same
  let base = mix(vec3f(.315, .292, .262), vec3f(.240, .250, .246), h1) * (.70 + .62 * h2);
  let up = ss(-.03, .045, q.y - .3 * abs(q.x)); let sm = 1. - .6 * ss(.42, .34, st); var alb = base * mix(1.45, .36, up) * (1. + ((.34 * t1 + .30 * t2 - .32) + .28 * (t4 - .5)) * sm) * mix(1., .86 + .28 * t3, near);
  alb = mix(alb, alb * vec3f(1.10, .90, .74), ss(.45, .8, t2) * .6); var thin = .20; var gl = .13; var h = ((t3 - .5) * .0010 * near + (t4 - .5) * .0012) * sm; var occ = fiOcc(ns, i.wp, .44);
  if (id < 3.5) {
    // the skin. On the snout: the bar in its middle, the thin rims light comes through, and the small pits of its sense organs
    let sn = 1. - ss(.30, .42, st); let e = ss(.34, .95, abs(q.x) / mix(.0325, .0255, ss(.19, .29, st))) * sn; thin += .45 * e; alb *= (1. + e * vec3f(.22, .12, .04)) * mix(1., .74, sn * ss(-.2, .5, ns.y));
    // (they stand in loose fields, no two of one size)
    let pg = q.xz * vec2f(210., 170.) + vec2f(3.7, 9.1) * s + 1.3 * vec2f(t1, t2); let pc = floor(pg); let pr = vec2f(h31(vec3f(pc, 1.)), h31(vec3f(pc, 2.))); let pz = h31(vec3f(pc, 4.));
    let pit = ss(.10 + .22 * pz, .04, length(pg - pc - .25 - .5 * pr)) * step(.30 + .75 * ss(.62, .38, t1), h31(vec3f(pc, 3.))) * (1. - ss(.40, .47, st)) * (1. - ss(.0010, .0030, fw)) * ss(.0, .5, ns.y + .9);
    alb *= 1. - .20 * pit;
    // the gill slits: dark under the edge of each flap
    let gy = ss(-.034, -.020, q.y) * (1. - ss(.020, .034, q.y)); var gd = 0.; let bow = .0035 - .0035 * (1. - (q.y - .004) * (q.y - .004) / .000676);
    // (each a little longer or shorter than the next, and none black: they are nearly shut)
    for (var k = 0; k < 5; k++) { let x = st - (.500 + .0105 * f32(k)) + bow; let e = .009 * sin(f32(k) * 2.3 + s * 9.); gd += ss(-.0014, .0004, x) * (1. - ss(.0002, .0052, x)) * ss(-.030 + e, -.014 + e, q.y) * (1. - ss(.010 + e, .026 + e, q.y)); }
    gd = min(gd, 1.) * gy; occ *= 1. - .50 * gd * (.6 + .8 * t2); alb = mix(alb, alb * vec3f(.78, .50, .42), gd * .6);
    // the line of the sense organ along its side: a faint groove, broken up
    let ll = exp(-pow((q.y - .012 + .010 * ss(.6, .9, st)) / (.0016 + fw), 2.)) * ss(.55, .60, st) * ss(.97, .90, st) * ss(.25, .55, t4); alb *= 1. - .26 * ll; h -= .0010 * ll;
    // the inside of the mouth
    let mk = ss(.15, .75, id / 3.); alb = mix(alb, vec3f(.16, .065, .045), mk); occ *= 1. - .88 * mk; thin *= 1. - mk;
  } else if (id < 4.5) {
    // the eye: a large dark pupil in a narrow dull ring
    let ax = vec3f(BD_EA.x * sign(q.x), BD_EA.yz); let on = normalize(q - vec3f(BD_EC.x * sign(q.x), BD_EC.yz)); let rr = acos(clamp(dot(on, ax), -1., 1.)); let ir = vn(on * 9. + s * 7.);
    alb = mix(vec3f(.016, .014, .012), vec3f(.105, .080, .046) * (.6 + .8 * ir), ss(.74, .92, rr)) * mix(1., .45, ss(1.05, 1.35, rr)); gl = .16; thin = 0.; h = 0.; occ = mix(.8, .4, ss(1.0, 1.5, rr));
  } else if (id < 5.5) { alb *= .84; occ *= .84; }
  else if (id < 7.5) { let mk = ss(.35, .85, id - 6.); alb = mix(alb, vec3f(.16, .065, .045), mk); occ *= 1. - .85 * mk; thin *= 1. - mk; }
  else if (id < 9.) { // the spines: ribs along them, their tips pale
    let k = ss(.0, 1., (q.y - .045) / .035); alb = mix(base * .62, vec3f(.40, .35, .28), k) * (.75 + .35 * t2); h = .0009 * sin(atan2(q.x, q.z + .5 * q.y) * 9.) * near; gl = .22; thin = .08; }
  else {
    // the fins: a thin skin on fine stiff fibres, darker where they are thick at the root, paler and clearer to the edge
    var e = 0.; if (id < 15.5) { e = ss(.0, .05, select(q.y - select(.056, .032, id > 11.5), -.030 - q.y, id > 13.5)); } else if (id < 19.5) { e = ss(.045, .125, abs(q.x)); } else { e = ss(.0, .05, .012 - q.y); }
    let fb = vn(vec3f((q.y + q.x * .5) * 30. + st * 16., st * 190. - q.y * 90., q.x * 120.) ); let pr = step(15.5, id) * step(id, 19.5);
    // (at the root they have the tone and the clouds of the flesh they grow out of)
    let bt = mix(1.45, .36, up); var tn = mix(bt * 1.25, .82, .8 * e); if (id > 13.5) { tn = mix(bt, .82, .8 * e); } if (pr > .5) { tn = mix(min(bt, .80), mix(.80, .46, ss(-.3, .5, ns.y)), ss(.0, .40, e)); }
    alb = base * tn * (1. + .44 * (t1 - .5) + .40 * (t2 - .5) + .24 * (t4 - .5) + .22 * (fb - .5) * e); alb = mix(alb, alb * vec3f(1.10, .90, .74), ss(.45, .8, t2) * .5);
    thin = mix(.14, .40, e * e) * mix(1., .55, pr); h += (fb - .5) * .0008 * near * e; if (id > 13.5) { occ *= mix(mix(.68, .42, pr), 1., ss(.0, .5, e)); }
  }
  let N = fiRelief(ns, i.wp, h * .125);
  return fin(fog(fiLit(i.wp, N, ns, alb, occ, thin, gl), i.wp, z));
}
// Its shade on the mud, soft: only under those that swim low over free mud
@vertex fn vsBandrShade(i: VI) -> VO {
  var o: VO; o.cp = vec4f(0., 0., -1., 1.);
  if (distance(seaPathF(i32(i.a.x) % 4096 + beMod(i32(i.a.x) / 4096 + i32(sign(i.b.y) * floor(g.cam.w * abs(i.b.y) / i.a.z)), i32(i.a.y)), .5).p.xz, g.cam.xz) > 9.) { return o; }
  let m = bdMove(i.a, i.b, g.cam.w); let sz = i.b.z; let T = normalize(m.T.xz); let S = vec2f(T.y, 0. - T.x); let hh = max(m.p.y - cbFloor(m.p.xz), 0.); let dist = distance(m.p, g.cam.xyz);
  if (dist > 7. || hh > .4) { return o; }
  let gr = 1. + hh * 3.; let P = m.p.xz + (0. - g.sun.xz) / g.sun.y * hh + (S * (i.p.x * .13 * gr) + T * (i.p.z * (.46 + .06 * gr) - .02)) * sz;
  o.wp = vec3f(P.x, cbFloor(P) + .0022 + .0010 * dist, P.y); o.op = i.p; o.n = vec3f(0., 1., 0.); o.sd = i.b.x; let gap = cbGapS(P + g.sun.xz / g.sun.y * (0. - o.wp.y), g.cam.w);
  o.lt = .95 * mix(.55, 1., gap) / gr * ss(.4, .18, hh) * ss(7., 5., dist) * exp(-.15 * dist); o.cp = g.vp * vec4f(o.wp, 1.);
  return o;
}
@fragment fn fsBandrShade(i: VO) -> @location(0) vec4f { let r = length(vec2f(i.op.x * mix(1.7, 1., ss(.35, -.05, i.op.z)), i.op.z)); return vec4f(0., 0., 0., i.lt * ss(1., .1, r)); }
`;
function meshBandrShade() { const m = new Mesh(), c = m.v(0, 0, 0, 0), r = []; for (let k = 0; k < 16; k++) r.push(m.v(sin(k / 16 * TAU), 0, cos(k / 16 * TAU), 0)); for (let k = 0; k < 16; k++) m.tri(c, r[k], r[(k + 1) % 16]); return m.build(); }

// ---------------------------------------------------------------- what it does, in JavaScript
// bdMove of the shader once more. (bdPlace: only where it is, GK[0..2], for bdWhere, which asks that of every one near the camera
// in every frame)
let bdPlace = 0;
const BDM = new Float64Array(4), bdBumpJ = (x) => (x <= 0 || x >= 1 ? 0 : 6 * x * (1 - x));
const bdMove = (a, i) => {
  const t = GK[60], s = a[i + 4], sz = a[i + 6], at = floor(a[i] / 4096), o = a[i] - at * 4096, n = a[i + 1], h = a[i + 2], dr = a[i + 5] < 0 ? -1 : 1;
  const jj = floor(a[i + 7]), gs = a[i + 7] - jj, N = floor(jj / 32), j = jj % 32, pI = round(abs(a[i + 5]) / h * 4096), v = pI * h / 4096;
  const r = sqrt((j + 0.5) / N), az = 2.39996 * j + TAU * gs, sA = 0.30 * sqrt(N) * r * cos(az), sL = round(r * sin(az) * 440) / 512;
  const kc = (256 + floor(Math.fround(seaH(s, 57.1) * 200))) / 4096, P = 1 / kc, cy = t * kc + seaH(s, 131.3), k = floor(cy), x = cy - k;
  const xs = 0.34 + 0.26 * seaH(s, 41.3), u1 = x / 0.26, u2 = (x - xs) / 0.26, w = beSJ(u1) - beSJ(u2), ds = 0.26 * v, dA = -ds * P * (0.26 * (beRampJ(u1) - beRampJ(u2)) - x * xs), dA1 = -ds * (w - xs);
  const f1 = 0.035 + 0.02 * seaH(s, 5.3), f2 = 0.08 + 0.03 * seaH(s, 9.7), f3 = 0.03 + 0.02 * seaH(s, 13.9), f4 = 0.05 + 0.03 * seaH(s, 17.3);
  const t1 = t * f1 + seaH(s, 23.7), t2 = t * f2 + seaH(s, 29.3), t3 = t * f3 + seaH(s, 37.9), t4 = t * f4 + seaH(s, 43.1), a1 = TAU * t1, a2 = TAU * t2, a3 = TAU * t3, a4 = TAU * t4;
  const lw = 0.040 * sin(a1) + 0.013 * sin(a2), lw1 = TAU * (0.040 * f1 * cos(a1) + 0.013 * f2 * cos(a2)), lw2 = -TAU * TAU * (0.040 * f1 * f1 * sin(a1) + 0.013 * f2 * f2 * sin(a2));
  const of0 = sA + dA + 0.05 * sin(a3), va = v + dA1 + TAU * 0.05 * f3 * cos(a3);
  const u = at + dr * (t * pI / 4096 + of0 / h), rn = floor(u / n); SK[9] = u - rn * n; const kk = min(floor(SK[9]), n - 1), f = SK[9] - kk; seaAt(o, n);
  const dl = sqrt(SK[3] * SK[3] + SK[5] * SK[5]), Tx = SK[3] / dl * dr, Tz = SK[5] / dl * dr, Sx = Tz, Sz = -Tx, ks = (SK[6] * Sx + SK[8] * Sz) / (dl * dl), du = dr * va / h;
  const gw = clamp(SK[10] * 4, 0.3, 1), lat = sL * SK[10] + gw * lw, lat1 = sL * SK[11] * du + gw * lw1, vf = va * dl / h * (1 - lat * ks), vx = Tx * vf + Sx * lat1, vz = Tz * vf + Sz * lat1, lev = sqrt(vx * vx + vz * vz), Hx = vx / lev, Hz = vz / lev, X = SK[0] + Sx * lat, Z = SK[2] + Sz * lat;
  const over = beSJ(SK[1] / 0.12), low = w * (1 - over), ht = 0.048 + 0.048 * seaH(s, 20.3), hs = 0.016 + 0.11 * sz, g0 = cbFloor(X + Hx * 0.055, Z + Hz * 0.055), g1 = cbFloor(X - Hx * 0.055, Z - Hz * 0.055);
  GK[0] = X; GK[1] = 0.5 * (g0 + g1) + SK[1] + ht + (hs - ht) * low + 0.010 * sin(a4) * (1 - low); GK[2] = Z; if (bdPlace) return;
  const y1 = (hs - ht) * (1 - over) * kc * (bdBumpJ(u1) - bdBumpJ(u2)) / 0.26 * 0.8 + SK[4] * du, sl = (g0 - g1) / 0.11 + y1 / max(lev, 0.03), l = sqrt(1 + sl * sl);
  GK[3] = Hx / l; GK[4] = sl / l; GK[5] = Hz / l; const kl = clamp((ks / (1 - lat * ks) + gw * lw2 / max(lev * lev, 0.0016)) * sz, -0.6, 0.6); GK[6] = kl; GK[7] = lev / v;
  const st = v / (round(v / (sz * (0.40 + 0.06 * seaH(s, 311.9))) * 256) / 256), q = 2 * (o - BD_O + kk), e = 2 * (o - BD_O + n), qx = BD_Q[q] + (BD_Q[q + 2] - BD_Q[q]) * f, qy = BD_Q[q + 1] + (BD_Q[q + 3] - BD_Q[q + 1]) * f;
  const bd = v * t + of0 + dr * qy - sL * qx + rn * (dr * BD_Q[e + 1] - sL * BD_Q[e]), bc = bd / st + s * 7.3;
  GK[8] = TAU * seaFr(bc); GK[14] = bd; GK[9] = (1 - 0.22 * w) * (0.86 + 0.22 * clamp(GK[7] - 0.5, 0, 1));
  const t5 = t * (0.42 + 0.28 * seaH(s, 71.9)), t6 = t * (0.75 + 0.3 * seaH(s, 83.1)), xb = (x - xs * (0.42 + 0.42 * beR(k, s, 3))) * P / 0.14;
  GK[11] = 0.10 * sin(a4) - 0.30 * beSJ(u1) * (1 - beSJ(u1 - 1)); GK[12] = (0.30 + 0.10 * seaH(s, 61.7)) * low * sin(TAU * t5) + 0.07 * sin(a2);
  GK[10] = 0.20 + 0.08 * sin(TAU * t6) + 0.65 * low * beSJ(xb) * (1 - beSJ(0.7 * xb - 1)); GK[13] = -clamp(0.8 * kl, -0.3, 0.3);
  GK[16] = cy; GK[17] = (u1 >= 1) + (u1 >= 2) + (u2 >= 0) + (u2 >= 1); GK[18] = bc; GK[19] = t5; GK[20] = (xb >= 0) + (xb >= 1) + (xb >= 1 / 0.7) + (xb >= 2 / 0.7); GK[21] = t6; GK[22] = t1; GK[23] = t2; GK[24] = t3; GK[25] = t4; GK[26] = u;
  BDM[0] = w; BDM[1] = low; BDM[2] = x; BDM[3] = st;
};
// For the checks: tools/motion.mjs (see there for what each part means)
const bdQa = {
  fn: 'bdMove', list: () => seaPick(BANDR.data, BANDR.data.length / 8, 9), js: seaQaJs(bdMove),
  clocks: ['a turn ends and the next begins', 'a turn: it has sunk to the mud, rises again, travels', 'a beat of its tail ends', 'a sweep of its snout ends', 'its mouth opens, is open, shuts', 'a breath ends', 'the first wave of its wandering', 'the second', 'the wave ahead and back', 'the wave up and down', 'the next point of its way'],
  plain: () => BDM[0] < 0.01, round: (a, i) => a[i + 1] * a[i + 2] / abs(a[i + 5]), len: (a, i) => a[i + 1] * a[i + 2], cruise: (a, i) => abs(a[i + 5]), stride: (a, i) => a[i + 6] * (0.40 + 0.06 * seaH(a[i + 4], 311.9)),
  tail: 0.1, tailDeg: 35, jaw: 0.09, jawDeg: 26, fin: 0.1, keep: { depth: [0.5, 8], beat: 0.15 },
};
// For the pictures of tools/turntable.mjs --qa (its list holds groups). bdOf: one of the group at i, the largest. bdOne: it as a
// line of the zoo from its tail to its nose, gives its length. bdNext: the scene time at or after T at which it begins to travel.
// bdGroupAt: the middle of the group at the scene time T, the way it goes, how many metres it spans
const bdOf = (a, i) => { const d = BANDR.data; let b = 0, z = 0; for (let j = 0; j < d.length; j += 8) if (d[j] === a[i] && d[j + 6] > z) { z = d[j + 6]; b = j; } return b; };
const bdOne = (a, i) => { const d = BANDR.data, j = bdOf(a, i), z = d[j + 6]; GK[60] = F[TIME]; bdMove(d, j); for (let q = 0; q < 3; q++) { ZP[q] = GK[q] - 0.5 * z * GK[3 + q]; ZP[3 + q] = z * GK[3 + q]; } ZP[7] = 0.1 * z; return z; };
const bdNext = (a, i, T) => { const d = BANDR.data, j = bdOf(a, i); let was = 1; for (let t = T; t < T + 60; t += 0.1) { GK[60] = t; bdMove(d, j); const on = BDM[0] < 0.01; if (on && !was) return t; was = on; } return T; };
const bdGroupAt = (a, i, T, o) => { const s = F[TIME]; F[TIME] = T; bdMid(a, i); F[TIME] = s; const l = sqrt(SK[3] * SK[3] + SK[5] * SK[5]) * (a[i + 5] < 0 ? -1 : 1); o[0] = ZP[0]; o[1] = ZP[1]; o[2] = ZP[2]; o[3] = SK[3] / l; o[4] = 0; o[5] = SK[5] / l; o[6] = 2.4; };

// ---------------------------------------------------------------- zoo
// A group: the middle of it on its way, a line along the way there. Runs every frame, allocates nothing
const bdMid = (a, i) => {
  const at = floor(a[i] / 4096), n = a[i + 1], h = a[i + 2], u = at + (a[i + 5] < 0 ? -1 : 1) * F[TIME] * round(abs(a[i + 5]) / h * 4096) / 4096;
  SK[9] = u - n * floor(u / n); seaAt(a[i] - at * 4096, n); ZP[0] = SK[0]; ZP[2] = SK[2]; ZP[1] = cbFloor(ZP[0], ZP[2]) + SK[1] + 0.09;
};
const zooBandringa = (a, i) => {
  bdMid(a, i); const k = 1.3 / sqrt(SK[3] * SK[3] + SK[5] * SK[5]), dx = SK[3] * k, dz = SK[5] * k, h = ZP[1] - cbFloor(ZP[0], ZP[2]);
  ZP[0] -= dx / 2; ZP[2] -= dz / 2; ZP[1] = cbFloor(ZP[0], ZP[2]) + h; ZP[3] = dx; ZP[4] = cbFloor(ZP[0] + dx, ZP[2] + dz) + h - ZP[1]; ZP[5] = dz; ZP[7] = min(0.36, 0.10 + 0.8 * SK[10]);
};
// where one is, for the engine's choice between its two meshes: the middle of its group, and its own place where that is near
const BDW = new Float64Array(6);
const bdWhere = (d, o) => {
  if (BDW[0] !== d[o] || BDW[1] !== F[TIME]) { bdMid(d, o); BDW[0] = d[o]; BDW[1] = F[TIME]; BDW[2] = ZP[0]; BDW[3] = ZP[1]; BDW[4] = ZP[2]; const x = ZP[0] - F[CX], y = ZP[1] - F[CY], z = ZP[2] - F[CZ]; BDW[5] = x * x + y * y + z * z; }
  if (BDW[5] < 25) { GK[60] = F[TIME]; bdPlace = 1; bdMove(d, o); bdPlace = 0; ZP[0] = GK[0]; ZP[1] = GK[1]; ZP[2] = GK[2]; return; }
  ZP[0] = BDW[2]; ZP[1] = BDW[3]; ZP[2] = BDW[4];
};
const BANDR = kind({ id: 'bandringa', mesh: () => meshBandringa(), lod: () => meshBandringa(1), lodFrom: 1.7, far: 11, wide: 0.09, where: bdWhere, wgsl: S_FISH + S_BANDR, vs: 'vsBandr', fs: 'fsBandr' });
const BDSHADE = kind({ glass: 1, mesh: meshBandrShade, vs: 'vsBandrShade', fs: 'fsBandrShade' });
