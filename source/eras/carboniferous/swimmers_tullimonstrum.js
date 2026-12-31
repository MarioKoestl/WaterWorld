// ============================================================================
// carboniferous: Tullimonstrum, the Tully monster
// ============================================================================
// Tullimonstrum gregarium (step 6 of docs/briefs/carboniferous-plan.md). Every measure is in docs/research/carboniferous/tullimonstrum.md
// with its source: nearly all from the table of 116 animals of Johnson and Richardson 1969 (Fieldiana Geology 12, 8) and the figures of
// McCoy and others 2016 (Nature 532). In shares of the whole length, from the tip of the claw to the end of the body:
//   the trunk 0.31, of it 0.09 the claw with its base; it is no hose: three joints, at the head, half way and at the claw (McCoy);
//   the bar with the eyes at 0.40, 0.163 long with them, stiff and thin, on a round plate; the body behind it to 0.776 in ten to
//   sixteen segments, then eight to twelve narrower ones in the tail; the fins of the tail together 0.18 high, upright, two lobes, the body
//   running out in a blunt point beyond them; a long low fin on the back that goes over into the upper lobe (McCoy); the claw of two
//   halves, one over the other, each with two rows of up to eight hooked teeth of 0.5 mm (0.003), and the mouth between them.
// The fossils are pressed flat: the body is 0.17 wide in them, which makes a body 0.11 across if it was round ("subcircular").
// Estimates: the round of the body, its skin and its colour, the lens and the rim of the eye, how deep the segments show, everything
// about how it moves. Left out, because the sources contradict each other about them: gill openings and a nostril (McCoy has
// them, Sallan and others 2017 and Mikami and others 2023 do not).
//
// The parts of the mesh, by aux * 127: 0 the skin of body and trunk, 2 the upper half of the claw, 3 the lower, 4 and 5 the teeth of each,
// 6 the throat between them, 8 the bar, 9 the cup of an eye, 10 the eye, 12 the fin of the back and the upper lobe of the tail (13 at its edge), 14 (15) the lower
const TULL = {
  // [s, back, belly, half width, how round above and below (2: an ellipse), height of the widest place]
  ST: [[.056, .0137, -.0118, .0104, 2, 2, .5], [.062, .0137, -.0116, .0110, 2, 2, .5], [.070, .0131, -.0110, .0114, 2, 2, .5], [.079, .0120, -.0102, .0108, 2, 2, .5], [.088, .0101, -.0091, .0097, 2, 2, .5], [.097, .0090, -.0086, .0090, 2, 2, .5], [.108, .0074, -.0073, .0076, 2, 2, .5], [.135, .0069, -.0069, .0072, 2, 2, .5], [.165, .0077, -.0076, .0080, 2, 2, .5], [.186, .0097, -.0095, .0098, 2, 2, .5],
    [.200, .0114, -.0119, .0115, 2, 2, .5], [.218, .0095, -.0097, .0098, 2, 2, .5], [.25, .0110, -.0113, .0115, 2, 2, .5], [.28, .0151, -.0162, .0163, 2, 2, .5], [.30, .0189, -.0207, .0210, 2, 2, .5], [.32, .0236, -.0268, .0270, 2, 2, .5], [.345, .0316, -.0368, .0366, 2, 2, .48], [.372, .0402, -.0478, .0458, 2, 2, .47],
    [.40, .0468, -.0568, .0540, 2, 2.1, .46], [.44, .0512, -.0630, .0578, 2, 2.15, .46], [.49, .0532, -.0655, .0597, 2, 2.15, .46], [.53, .0528, -.0648, .0600, 2, 2.15, .46], [.58, .0508, -.0612, .0580, 2, 2.1, .47], [.64, .0470, -.0548, .0532, 2, 2.05, .48], [.70, .0425, -.0474, .0470, 2, 2, .49], [.74, .0392, -.0424, .0424, 2, 2, .5], [.776, .0356, -.0374, .0376, 2, 2, .5],
    [.81, .0314, -.0322, .0318, 2, 2, .5], [.85, .0262, -.0265, .0232, 2, 2, .5], [.89, .0206, -.0206, .0160, 2, 2, .5], [.93, .0150, -.0148, .0102, 2, 2, .5], [.965, .0102, -.0100, .0060, 2, 2, .5], [.985, .0072, -.0070, .0039, 2, 2, .5], [.9985, .0034, -.0033, .0019, 2, 2, .5]],
  // where the trunk leaves the head, and from there the ways to its three joints and to its tip
  base: .31, L: [.022, .11, .218, .31], hinge: .060,
  // the two halves of the claw: [s, its middle over the axis, half width, half as high outside, inside]
  up: [[.074, .0036, .0078, .0056, .0034], [.066, .0050, .0092, .0064, .0034], [.057, .0064, .0098, .0067, .0032], [.047, .0077, .0093, .0060, .0030], [.037, .0084, .0083, .0052, .0028], [.027, .0075, .0071, .0044, .0025], [.018, .0060, .0058, .0036, .0022], [.010, .0041, .0044, .0028, .0018], [.004, .0022, .0029, .0019, .0013], [.0006, .0008, .0013, .0009, .0007]],
  low: [[.074, -.0034, .0076, .0050, .0032], [.066, -.0046, .0088, .0056, .0032], [.057, -.0057, .0092, .0055, .0030], [.047, -.0069, .0087, .0049, .0028], [.037, -.0066, .0076, .0042, .0025], [.028, -.0057, .0064, .0036, .0022], [.020, -.0045, .0052, .0030, .0019], [.013, -.0031, .0039, .0023, .0016], [.007, -.0019, .0026, .0016, .0011], [.0036, -.0010, .0012, .0008, .0006]],
  // the fins of the middle: [s, how high over the back or under the belly]
  top: [[.548, 0], [.58, .0055], [.62, .0105], [.67, .0145], [.72, .0175], [.755, .0230], [.78, .0340], [.805, .0480], [.828, .0585], [.85, .0630], [.872, .0605], [.893, .0525], [.913, .0400], [.932, .0255], [.950, .0125], [.970, .0006]],
  bot: [[.772, 0], [.788, .0120], [.806, .0320], [.824, .0480], [.842, .0565], [.86, .0575], [.878, .0520], [.896, .0405], [.914, .0270], [.932, .0140], [.953, .0006]],
};
// How far a place lies along the row of segments, in segments, as tuSeg in the shader: twelve between the bar and the tail, nine
// narrower ones in the tail, none quite as long as the next, their edges drawn back over back and belly. e: the sine of the angle round
const tuSeg = (s, e) => { const w = s - 0.013 * e * e - 0.414, n = w < 0.354 ? w / 0.0295 : 12 + (w - 0.354) / 0.0212; return n + 0.10 * sin(2.1 * n) + 0.05 * sin(5.3 * n + 1); };
// how deep the furrow between two segments is there, 0 to 1
// (each furrow has a depth of its own and is shallow at a place of its own round the body)
const tuDep = (n, e) => (0.76 + 0.24 * sin(n * 2.39 + 0.8)) * (1 - 0.42 * exp(-(((e - 0.85 * sin(n * 1.7)) / 0.34) ** 2)));
const tuFur = (s, e) => { const n = tuSeg(s, e), d = abs(n - round(n)); return n < -0.2 || n > 21.2 ? 0 : exp(-((d / 0.17) ** 2)) * sstep(-0.2, 0.6, n) * sstep(21.2, 20, n) * tuDep(round(n), e); };
const tuAt = fishKit(new Mesh()).along(TULL.ST);
// the skin: s from the tip of the claw, a round the body (0 its right side, PI / 2 the back)
const tuSkin = (s, a) => {
  const [T, B, W, nt, nb, q] = tuAt(s), yw = mix(B, T, q), c = cos(a), e = sin(a), n = e >= 0 ? nt : nb, sg = (v) => (v < 0 ? -1 : 1);
  let x = W * sg(c) * pow(abs(c), 2 / n), y = yw + (e >= 0 ? T - yw : yw - B) * sg(e) * pow(abs(e), 2 / n);
  // the segments swell between their furrows; at the root of the trunk the skin lies in folds; at each joint it is loose
  const f = tuFur(s, e), n0 = tuSeg(s, e), rdg = e > 0 ? exp(-((x / 0.012) ** 2)) * sstep(0.53, 0.60, s) : 0, sw = s > 0.40 ? (0.017 * (1 - f) - 0.060 * f) * (1 - 0.7 * rdg) : 0;
  const fold = 0.030 * sin((s + 0.004 * sin(a * 2 + 1)) * 640 + 1.2 * sin(a + s * 90)) * exp(-(((s - 0.312) / 0.016) ** 2)) + 0.022 * sin(s * 520 + 0.8 * sin(a * 3)) * exp(-(((s - 0.350) / 0.016) ** 2));
  // (at the sides of the palm the skin is drawn in to the corners of the claw)
  const sd = pow(abs(c), 3) * sstep(0.088, 0.056, s), jo = -0.10 * sd * sstep(0.080, 0.064, s) + 0.022 * sin(s * 860 + 0.9 * sin(a + 1)) * (exp(-(((s - 0.200) / 0.007) ** 2)) + 0.8 * exp(-(((s - 0.095) / 0.005) ** 2)));
  const k = 1 + sw + fold + jo + 0.012 * sin(3 * a + 2 * n0) * (s > 0.42 ? 1 : 0); x *= k; y = yw + (y - yw) * k;
  // the plate the bar sits on, and the flesh the fin of the back grows out of
  if (e > 0) y += 0.0128 * exp(-(((s - 0.401) / 0.020) ** 2) - (x / 0.031) ** 2) + 0.0062 * sstep(0.53, 0.60, s) * sstep(0.99, 0.90, s) * exp(-((x / 0.0080) ** 2));
  else y -= 0.0050 * sstep(0.77, 0.81, s) * sstep(0.985, 0.90, s) * exp(-((x / 0.0075) ** 2));
  return [x, y, 0.5 - s - 0.0105 * sd];
};
function meshTully(lo) {
  const m = new Mesh(), K = fishKit(m), hz = (k) => { const v = sin(k * 12.9898 + 4.7) * 43758.5; return v - floor(v); };
  // --- body and trunk in one skin
  const NA = lo ? 12 : 40, S = [];
  if (lo) S.push(.056, .074, .095, .14, .20, .25, .30, .34, .38, .42, .50, .58, .66, .73, .79, .85, .91, .96, .998);
  else {
    S.push(.056, .0575, .0595, .062, .065, .068, .0715, .075, .079, .083, .087, .090, .0925, .095, .0975, .100, .106, .116, .130, .145, .160, .174, .184);
    for (let s = .189; s < .2125; s += .0021) S.push(s);
    S.push(.220, .232, .245, .258, .270, .280); for (let s = .287; s < .3385; s += .0024) S.push(s); for (let s = .342; s < .378; s += .0033) S.push(s);
    for (let s = .379; s < .424; s += .0040) S.push(s); for (let s = .4245; s < .775; s += .0046) S.push(s); for (let s = .7765; s < .972; s += .0036) S.push(s); S.push(.976, .982, .988, .993, .9965, .9985);
  }
  const ring = (s) => Array.from({ length: NA }, (_, k) => m.v(...tuSkin(s, -PI / 2 + TAU * k / NA), 0)), R = S.map(ring);
  K.grid(R, [1, 0, 0], true, lo ? 10 : 100, round(NA / 4));
  { const Z = R[R.length - 1], c = m.v(0, 0, -0.5, 0); for (let k = 0; k < NA; k++) K.tri(Z[k], Z[(k + 1) % NA], c, [0, 0, -1]); }
  // the throat: from the rim of the base in, dark
  { const P = [[0, 1], [.0010, .90], [.006, .66], [.013, .36]].map(([s, f], j) => Array.from({ length: NA }, (_, k) => { const p = tuSkin(.056, -PI / 2 + TAU * k / NA); return m.v(p[0] * f, p[1] * f, p[2] - s, (j ? 6 : 0) / 127); })), c = m.v(0, 0, 0.5 - .080, 6 / 127);
    K.grid(P, [1, 0, 0.6], true, 0, round(NA / 4)); for (let k = 0; k < NA; k++) K.tri(P[3][k], P[3][(k + 1) % NA], c, [0, 0, 1]); }
  // --- the claw: two halves that begin inside the base. The inner face is hollow between two lips, on which the teeth sit
  const NJ = lo ? 6 : 18;
  const jaw = (T, up, id) => {
    const at = K.along(T.map(([s, ...o]) => [-s, ...o])), J = lo ? T.filter((_, i) => i % 3 === 0 || i === T.length - 1).map((r) => r[0]) : T.flatMap((r, i) => (i < T.length - 1 ? [r[0], (r[0] + T[i + 1][0]) / 2] : [r[0]])), rows = J.map((s) => {
      const [yc, W, ho, hi] = at(-s); return Array.from({ length: NJ }, (_, k) => { const a = k / NJ * TAU, c = cos(a), e = sin(a) * up, out = e * up > 0, lip = 1 - 0.75 * Math.exp(-((c / 0.42) ** 2)); return m.v(W * c * (1 + 0.04 * sin(s * 900 + c * 2)), yc + (out ? ho * e : hi * e * lip), 0.5 - s, id / 127); });
    });
    K.grid(rows, [0, up, 0], true, lo ? 1 : 3, round(NJ / 4)); const e = rows[rows.length - 1], [yc] = at(-J[J.length - 1]), c = m.v(0, yc, 0.5 - J[J.length - 1] + 0.0006, id / 127); for (let k = 0; k < NJ; k++) K.tri(e[k], e[(k + 1) % NJ], c, [0, 0, 1]);
    if (lo) return;
    // the teeth: hooked thorns in two rows, in the flesh of the lips, their points to the throat; no two alike
    for (const sx of [1, -1]) for (let q = 0; q < 8; q++) {
      const g = q + 8 * (sx > 0 ? 1 : 0) + (up > 0 ? 0 : 16), s = 0.0590 - 0.0066 * q - 0.0044 * hz(g) - (up > 0 ? 0 : 0.0022), [yc, W, , hi] = at(-s), L = (0.0022 + 0.0034 * hz(g + 40)) * (q > 5 ? 0.72 : 1), r = 0.00115 + 0.0003 * hz(g + 80), x = sx * W * (0.50 + 0.14 * hz(g + 120)), ln = 0.5 + 1.1 * hz(g + 160), y0 = yc - up * hi * 0.62;
      const T = [[-0.45, 1.6, 0], [0.10, 1.1, 0.02 * ln], [0.45, 0.66, 0.12 * ln], [0.78, 0.31, 0.34 * ln], [1, 0.05, 0.60 * ln]].map(([u, f, b]) => Array.from({ length: 6 }, (_, k) => { const a = k / 6 * TAU; return m.v(x + r * f * cos(a), y0 - up * L * u, 0.5 - s - L * b + r * f * sin(a) * 1.15, (id + 2) / 127); }));
      K.grid(T, [1, 0, 0], true, 1, 0); const t = m.v(x, y0 - up * L * 1.03, 0.5 - s - L * 0.66 * ln, (id + 2) / 127); for (let k = 0; k < 6; k++) K.tri(T[4][k], T[4][(k + 1) % 6], t, [0, -up, 0]);
    }
  };
  jaw(TULL.up, 1, 2); jaw(TULL.low, -1, 3);
  // --- the bar: a stiff rod out of the plate on the back, flat like a rule, that widens at each end into the cup of an eye
  const NB = lo ? 6 : 28, z0 = 0.5 - 0.400, yB = tuAt(0.400)[0];
  for (const sx of [1, -1]) {
    // [out, up, ahead, half high, half along, aux]
    const rod = [[0, -.0010, 0, .0098, .0170, 8], [.007, -.0009, 0, .0096, .0165, 8], [.014, -.0003, 0, .0085, .0145, 8], [.020, .0010, -.0001, .0070, .0118, 8], [.026, .0026, -.0003, .0054, .0088, 8], [.032, .0039, -.0005, .0043, .0066, 8], [.039, .0050, -.0009, .0035, .0054, 8], [.045, .0055, -.0012, .0033, .0048, 8], [.051, .0053, -.0016, .0037, .0052, 8], [.0565, .0047, -.0021, .0048, .0064, 8], [.0615, .0040, -.0027, .0062, .0081, 8],
      [.0660, .0032, -.0034, .0078, .0101, 9], [.0694, .0026, -.0040, .0092, .0119, 9], [.0724, .0022, -.0044, .0102, .0132, 9], [.0752, .0020, -.0046, .0108, .0140, 9], [.0772, .0019, -.0046, .0109, .0142, 9], [.0782, .0019, -.0046, .0102, .0134, 9], [.0780, .0019, -.0046, .0094, .0124, 9], [.0766, .0019, -.0046, .0088, .0116, 9]];
    const Q = (lo ? rod.filter((_, i) => [0, 4, 8, 10, 12, 14, 16].includes(i)) : rod).map(([o, u, a, h, w, id]) => Array.from({ length: NB }, (_, k) => { const f = k / NB * TAU, p = 1, c = cos(f), e = sin(f), wv = id === 8 ? 1 + 0.045 * sin(o * 230 + 2 * f + sx) + 0.04 * sin(o * 120 - 3 * f + 2 * sx) : 1; return m.v(sx * (o + (id === 9 ? 0.0016 * e : 0)), yB + u + wv * h * Math.sign(e) * abs(e) ** p, z0 + a + wv * w * Math.sign(c) * abs(c) ** p, id / 127); }));
    K.grid(Q, [0, 1, 0], true, 1, round(NB / 4));
    // the eye itself: a low dome in the cup
    const c = [sx * .0744, yB + .0019, z0 - .0046], n = lo ? 6 : 28, rows = [], top = m.v(c[0] + sx * .0072, c[1], c[2], 10 / 127);
    for (const v of lo ? [0.8, 1.5] : [0.22, 0.44, 0.66, 0.88, 1.1, 1.32, 1.52]) rows.push(Array.from({ length: n }, (_, k) => { const f = k / n * TAU; return m.v(c[0] + sx * .0072 * cos(v), c[1] + .0092 * sin(v) * sin(f), c[2] + .0121 * sin(v) * cos(f), 10 / 127); }));
    for (let k = 0; k < n; k++) K.tri(top, rows[0][k], rows[0][(k + 1) % n], [sx, 0, 0]); K.grid(rows, [sx, 0, 0], true, 0, 0);
  }
  // --- the fins: two skins that meet in a thin edge, limp and in folds. T: [s, height], up: 1 over the back, -1 under the belly
  const web = (T, up, id, nu, nv) => {
    const at = K.along(T), s0 = T[0][0], s1 = T[T.length - 1][0], rows = [];
    for (let j = 0; j <= nu; j++) {
      const s = mix(s0, s1, 1 - pow(1 - j / nu, 1.35)), h = max(at(s)[0], 0.0004), row = [], q = tuAt(s), y0 = up > 0 ? q[0] : q[1];
      // (its edge is a little uneven: soft skin, no cut paper)
      const ed = 1 + 0.035 * sin(s * 140 + 2 * up) + 0.016 * sin(s * 290 + 1), w = min(0.0010 + 0.0030 * sstep(0, 0.05, h), 0.4 * q[2]), rw = min(0.0064, 0.55 * q[2] * sstep(0.985, 0.90, s)), dp = min(0.0085, 0.5 * abs(y0));
      for (const sd of [1, -1]) for (let e = 0; e <= nv; e++) {
        const v = (sd > 0 ? e : nv - e) / nv, d = h * ed * v, fo = d * (0.075 * sin(s * 165 + 2.2 * v + up) + 0.05 * sin(s * 83 + 1.7 * up)) * v, th = mix(w, 0.0004, pow(v, 0.55)) + rw * exp(-d / 0.0075) * sstep(0, 0.012, h);
        row.push(m.v(sd * th + fo, y0 + up * (d - dp * (1 - v)), 0.5 - s - (0.30 * d + 0.25 * d * v) * sstep(0.60, 0.84, s), (id + (e === (sd > 0 ? nv : 0) ? 1 : 0)) / 127));
      }
      rows.push(row);
    }
    K.grid(rows, [1, 0, 0], true, nu >> 1, nv >> 1);
    for (const j of [0, nu]) { const L = rows[j], n = L.length; for (let k = 0; k < nv; k++) { const o = [0, 0, j ? -1 : 1]; K.tri(L[k], L[k + 1], L[n - 2 - k], o); K.tri(L[k], L[n - 2 - k], L[n - 1 - k], o); } }
  };
  web(TULL.top, 1, 12, lo ? 12 : 104, lo ? 1 : 9); web(TULL.bot, -1, 14, lo ? 6 : 56, lo ? 1 : 9);
  return lo ? farMesh(m) : m.build();
}

// ---------------------------------------------------------------- its ways
// The large ones go alone: most of them on the ways of the Belotelson, half way between two swarms and as fast as these go round, so
// that the mud under them is free. Ways of their own (SEA_WAYS.tullimonstrum) have the small ones too, in loose groups. None goes
// into the water of the river: of 55,499 stones from the river's side of the bay not one holds this animal (see the note).
// TU_BE: which ways of the Belotelson (the others have bends too tight for a body this long). TU_LOAD: for each way of their own, what goes round on it, spread evenly: 1 one large
// animal, more: a group of that many small ones
const TU_BE = [3, 5, 7], TU_LOAD = [[1, 5, 1], [1, 5, 1], [1, 5, 1], [1, 6, 1], [1, 6, 1, 6, 1], [1, 6, 1, 6, 1], [1, 5, 1], [1, 6, 1, 5, 1], [1, 7], [1, 6, 1], [1, 7, 1, 6, 1]];
// TU_Q: how far each way has turned and how much longer it is than its points are apart (seaLong in swimmers.js), first the
// ways of the Belotelson, then its own, whose points begin at TU_O in SEA_P and at TU_N here
const TU_O = SEA_WAYS.tullimonstrum[0].o, TU_N = SEA_WAYS.belotelson.reduce((a, w) => a + w.n + 3, 0), TU_Q = Float32Array.from([...seaLong(SEA_WAYS.belotelson), ...seaLong(SEA_WAYS.tullimonstrum)]);

// ---------------------------------------------------------------- shaders
const S_TULLY = /*wgsl*/`
const TU_Q = array<vec2f, ${TU_Q.length / 2}>(${Array.from({ length: TU_Q.length / 2 }, (_, k) => arVec(TU_Q[2 * k], TU_Q[2 * k + 1])).join(',')});
fn tuQi(j: i32) -> i32 { return select(j, j - ${TU_O} + ${TU_N}, j >= ${TU_N}); }
// An instance: a.x where its way begins in SEA_P plus 4096 times the point of it at which it is at time 0, a.y how many points the
// way has and how far past its point it is, a.z the metres from one to the next, a.w nothing; b.x its seed, b.y its mean speed (m/s; below 0: the other way round), b.z
// its length in metres with the trunk stretched out, b.w 4 times its turns in 4096 s plus how many metres higher it swims
// than it hovers.
//
// What one does at the time t: tuMove here, and again in JavaScript below (change one, change the other). All of it is an
// estimate. Its time is cut into turns of 11 to 30 s, longer for a large one. In the first part of a turn it hovers low over the mud, its
// tail and the fin on its back waving slowly, and feels over the litter with its trunk: the claw goes from place to place in
// low bows and rests on each; the place stays where it is, the body sways over it. In two turns of three it finds something: the claw
// opens, snaps shut, and is lifted while it works. (The plan has it bring its prey to the mouth: the mouth is in the claw.) Then it
// rises and swims on, now and then with a quick dart, slows down, sinks and reaches for the next place. Where wood or anemones
// are under its way it hovers over them and feels about in the water.
// p its middle, T the way it heads, kl how sharply it turns, vr its speed against its mean, bp the phase of its tail, amp how wide that
// beats, mo how far the claw is open, fin.x the turn of the bar with the eyes, fin.y how far ahead of its middle the tip of the
// trunk is (lengths), rb its bank, bd the metres it has swum. E: the place the tip of the trunk reaches for, from p on (metres), D the
// way the claw points there, wk how much it does so (0: the trunk is carried), hv is it hovering, dn how far its nose points down,
// ca the place of the tip of the carried trunk from its first joint on (lengths), ph the phase of the fin on its back
struct TuMove { p: vec3f, T: vec3f, kl: f32, vr: f32, bp: f32, amp: f32, mo: f32, fin: vec2f, rb: f32, bd: f32, E: vec3f, D: vec3f, wk: f32, hv: f32, dn: f32, ca: vec3f, ph: f32 }
// a place on the litter it feels for, number i of the hover k: ahead of its middle and to its right, in lengths
fn tuSpot(k: i32, s: f32, i: i32) -> vec2f { let c = u32(10 + 2 * i); return vec2f(.350 + .070 * beR(k, s, c), (.030 + .085 * beR(k, s, c + 1u)) * select(-1., 1., (i + k) % 2 == 0)); }
fn tuQ1(x: f32) -> f32 { let u = sat(x); return 30. * u * u * (1. - u) * (1. - u); }
fn tuS1(x: f32) -> f32 { let u = sat(x); return 6. * u * (1. - u); }
// where it looks: a new direction with every step of its clock, -1 to 1
fn tuLook(t: f32, k: f32, s: f32, c: f32) -> f32 { let x = fract(seaTurns(t, k, 1024.) + c); let n = i32(round(t * k + c - x)); return 2. * mix(beR(n, s, 31u), beR(n + 1, s, 31u), seaQ((x - .72) / .28)) - 1.; }
fn tuMove(a: vec4f, b: vec4f, t: f32) -> TuMove {
  var m: TuMove; let s = b.x; let sz = b.z; let at = i32(a.x) / 4096; let o = i32(a.x) - at * 4096; let n = i32(a.y); let fo = fract(a.y); let h = a.z; let dr = sign(b.y);
  let pI = round(abs(b.y) / h * 4096.); let v = pI * h / 4096.; let kI = floor(b.w / 4.); let ex = b.w - 4. * kI; let kc = kI / 4096.; let P = 1. / kc; let c0 = seaH(s, 131.3);
  // ---- its turn. u: how far it is through the part in which it travels (below 0: it hovers). g: the share of the way of a turn that lies
  // behind it, g1 how fast that grows; w: does it swim (0 to 1)
  let x = fract(seaTurns(t, kc, 1024.) + c0); let k = i32(round(t * kc + c0 - x)); let xh = .40 + .10 * seaH(s, 41.3); let u = (x - xh) / (1. - xh); let G = v * P;
  let w = beS(u / .20) - beS((u - .70) / .30); let iw = .20 * beRamp(u / .20) - .30 * beRamp((u - .70) / .30); let qd = step(beR(k, s, 1u), .30) * min(1.5 * sz / G, .45); let ud = 1.1 / ((1. - xh) * P); let xd = (u - .14 - .36 * beR(k, s, 2u)) / ud;
  let g = (1. - qd) * iw / .75 + qd * seaQ(xd); let g1 = ((1. - qd) * w / .75 + qd * tuQ1(xd) / ud) / (1. - xh); let of0 = G * (g - x); let va = v * g1;
  // ---- its slow waves: to the sides with the metres it swims, and those of its body on the spot
  let f1 = .05 + .03 * seaH(s, 5.3); let f2 = .09 + .05 * seaH(s, 9.7); let f3 = .13 + .06 * seaH(s, 13.9); let a1 = fiOsc(t, f1, seaH(s, 23.7)); let a2 = fiOsc(t, f2, seaH(s, 29.3)); let a3 = fiOsc(t, f3, seaH(s, 37.9));
  let kw = max(round(v / 2.9 * 4096.), 1.) / 4096.; let la = v / kw; let th = TAU * fract(seaTurns(t, kw, 1024.) + of0 / la + seaH(s, 43.1));
  // ---- where on its way that is: whole points in whole numbers, only the rest is a fraction
  let tH = floor(t); let M = i32(tH) * i32(pI); let Nq = M / 4096; let z = fo + dr * (f32(M - Nq * 4096) / 4096. + (t - tH) * pI / 4096. + of0 / h); let zf = floor(z); let f = z - zf;
  let i = at + i32(dr) * Nq + i32(zf); let J = o + beMod(i, n); let rn = f32(beDiv(i, n)); let c = seaPathF(J, f);
  let B = SEA_P[J + 1]; let c2 = (1. - f) * (SEA_P[J] - B).xz + (1. - 3. * f) * (SEA_P[J + 2] - B).xz + f * (SEA_P[J + 3] - B).xz;
  let dl = length(c.d.xz); let T0 = c.d.xz / dl * dr; let S0 = vec2f(T0.y, 0. - T0.x); let ks = dot(c2, S0) / (dl * dl);
  let sL = round((seaH(s, 71.9) - .5) * 1024.) / 512.; let gw = .022 * clamp(c.r.x * 2., .2, 1.); let lat = .85 * sL * c.r.x + gw * sin(th); let ld = .85 * sL * c.r.y * dr / h + gw * TAU / la * cos(th);
  let hv = T0 * (dl / h * (1. - lat * ks)) + S0 * ld; let l1 = length(hv); let H = hv / l1; let R = vec2f(H.y, 0. - H.x); let lev = va * l1; let q = c.p.xz + S0 * lat;
  // ---- how high over the mud: low where it hovers, over free mud only; what rises over that is ex
  let over = beS(c.p.y / .12); let lw = 1. - beS((u - .02) / .48) + beS((u - .50) / .50); let lw1 = (tuS1((u - .50) / .50) / .50 - tuS1((u - .02) / .48) / .48) / (1. - xh);
  let low = lw * (1. - over); let hh = .185 * sz + .005; let g0 = cbFloor(q + H * .07); let g2 = cbFloor(q - H * .07); m.hv = 1. - w;
  m.p = vec3f(q.x + .010 * sz * sin(a2), .5 * (g0 + g2) + c.p.y + hh + ex * (1. - low) + .014 * sz * sin(a1) + .010 * (1. - low) * sin(a2), q.y + .010 * sz * cos(a1));
  let y1 = c.d.y * dr * va / h - ex * (1. - over) * lw1 * kc; let sl = clamp((g0 - g2) / .14 + .8 * y1 / max(lev, .06), -.55, .55);
  // ---- its trunk. The places it feels for belong to a hover, k2, and lie round the spot where the body hangs still then: that is rem ahead of it
  let nx = u > .5; let k2 = k + select(0, 1, nx); let rem = G * select(0. - g, 1. - g, nx); let nd = 3 + i32(floor(seaH(s, 47.7) * 3.)); let yd = select(clamp(x / xh, 0., 1.) * f32(nd), 0., nx); let id = min(i32(floor(yd)), nd - 1); let fd = yd - f32(id); let Td = xh * P / f32(nd);
  let ic = 1 + i32(floor(beR(k2, s, 5u) * f32(nd - 1))); let ct = step(beR(k2, s, 6u), .68); let ch = ct * select(0., 1., id == ic); let c1 = ct * select(0., 1., id == ic - 1);
  let mv = beS((fd - .55) / .45); let cw = ch * beS((fd - .20) / .20) * (1. - beS((fd - .60) / .40)); let sp = mix(tuSpot(k2, s, id), tuSpot(k2, s, id + 1), mv); let tl = mix(sp, vec2f(.395, .2 * sp.y), cw);
  m.wk = (1. - over) * (1. - beS((u - .01) / .13) + beS((u - .84) / .16)); let e = q + H * (rem + tl.x * sz) + R * (tl.y * sz);
  m.E = vec3f(e.x, cbFloor(e) + .0015 + sz * mix(.003 + .18 * mv * (1. - mv), .155 + .010 * sin(TAU * 3. * fd), cw), e.y) - m.p; let e2 = normalize(e - q - H * (.12 * sz) + H * .001);
  m.D = normalize(mix(vec3f(e2.x * .62, -.80, e2.y * .62), vec3f(H.x, .30, H.y), cw));
  // ---- its body turns to the place it feels for; it looks about; the nose points down where it hovers
  let ps = 1.5 * m.wk * tl.y; let H2 = H * cos(ps) + R * sin(ps); m.T = normalize(vec3f(H2.x, sl, H2.y)); m.dn = .04 + .13 * low * m.wk;
  let kg = (1024. + floor(seaH(s, 53.9) * 1024.)) / 4096.; let lk = tuLook(t, kg, s, seaH(s, 61.1)); m.fin = vec2f(.17 * lk, mix(.42 + .012 * sin(a3), tl.x, m.wk));
  m.ca = vec3f(.07 * (seaH(s, 141.3) - .5) + .045 * sin(a3) + .05 * lk + m.hv * .075 * sin(a2 + 1.), -.062 + .075 * (seaH(s, 57.9) - .6) * (1. - m.hv) + .022 * sin(a2 + 2.) - m.hv * (.055 + .045 * sin(a3 + 1.)), .246 - m.hv * (.030 + .022 * cos(a2)));
  m.kl = clamp((ks / (1. - lat * ks) - gw * TAU * TAU / (la * la) * sin(th)) * sz, -.6, .6); m.vr = lev / v; m.rb = 0. - clamp(.6 * m.kl, -.3, .3) + .03 * sin(a1);
  // ---- its tail: one beat for 0.52 to 0.62 of its length, so it beats as fast as it swims; on the spot it goes on waving, slowly and narrow
  let kb = round(v / (sz * (.52 + .10 * seaH(s, 311.9))) * 256.) / 256.; let st = v / kb; let j0 = tuQi(J); let jn = tuQi(o);
  let qB = TU_Q[j0]; let qC = TU_Q[j0 + 1]; let qD = TU_Q[j0 + 2]; let qA = select(TU_Q[max(j0 - 1, 0)], TU_Q[jn + n - 1] - TU_Q[jn + n], j0 == jn);
  let qq = qB + .5 * f * (qC - qA + f * (2. * qA - 5. * qB + 4. * qC - qD + f * (3. * (qB - qC) + qD - qA))); let qn = TU_Q[jn + n]; let q0 = dr * qq.y - .85 * sL * qq.x; let q1 = dr * qn.y - .85 * sL * qn.x; let ii = .08 * beRamp(u / .08) - .08 * beRamp((u - .92) / .08); let iT = 1. - .92 * (1. - xh); let nI = 1. + floor((.30 + .25 * seaH(s, 83.1)) * P * iT);
  m.bp = TAU * fract(seaTurns(t, kb, 256.) + fract(of0 / st) + fract(q0 / st) + fract(rn * fract(q1 / st)) + nI * (x - (1. - xh) * ii) / iT + s * 7.3);
  m.bd = v * t + of0 + q0 + rn * q1; m.amp = .27 + .60 * (beS((u - .10) / .20) - beS((u - .57) / .22)) + .25 * step(.001, qd) * sat(tuQ1(xd)); m.ph = fiOsc(t, (110. + floor(seaH(s, 97.3) * 80.)) / 256., seaH(s, 19.1));
  // ---- the claw: nearly shut, a little open where it reaches for the next place, wide open before it snaps; then it works
  m.mo = .10 + .05 * sin(a3 + 2.) + .22 * m.wk * tuS1((fd - .5) / .5) * (1. - c1) + (1. - .12) * (c1 * beS((fd - .60) / .35) + ch * (1. - beS((fd - .10) * Td / .09))) + .26 * ch * (.5 - .5 * cos(TAU * 3. * clamp((fd - .34) / .30, 0., 1.)));
  return m;
}
// how far a place of a fin is from the back, or from the belly, it stands on
fn tuOver(y: f32, s: f32, top: bool) -> f32 { let t = clamp((s - .55) / .41, 0., 1.1); return max(select(.146 * (s - .772) - .0378 - y, y - .0525 + t * (.0185 + .024 * t), top), 0.); }
// the body in the pose m, in lengths: the wave that runs down it, the bow of a turn, its bank, its nose down
fn tuBody(p0: vec3f, id: i32, m: TuMove) -> vec3f {
  var p = p0; let s0 = .5 - p.z;
  if (id >= 8 && id < 11) { // the bar turns with the plate it sits on
    let k = ss(.012, .034, abs(p.x)); let q = arRy(p - vec3f(0., .050, .100), 0. - m.fin.x * k); p = vec3f(0., .050, .100) + arRz(q, .07 * sin(m.ph * 0. + m.fin.x * 9.) * k); }
  if (id >= 12) { // the fins: a ripple that runs back along the back; the lobes of the tail lag behind the body
    let y = tuOver(p.y, s0, id < 14); let bk = 1. - ss(.72, .80, s0); let d = y;
    p.x += bk * d * .55 * sin(m.ph - 34. * s0) + (1. - bk) * (y * (.34 * m.amp * cos(m.bp - 1.1 - 5. * (s0 - .8)) + .16 * sin(m.ph - 30. * s0) * ss(0., .05, y))); }
  let u = max(s0 - .42, 0.) / .58; let A = .004 + .085 * u * u; let k = 5.2; let ph = m.bp - k * (s0 - .42); let X = m.amp * A * sin(ph) - m.amp * .004 * sin(m.bp); let th = m.amp * (.293 * u * sin(ph) - A * k * cos(ph)) * ss(.36, .50, s0);
  p = vec3f(X + p.x * cos(th), p.y, p.z + p.x * sin(th));
  p = fiBow(p, m.kl); let cr = cos(m.rb); let sr = sin(m.rb); p = vec3f(p.x * cr - p.y * sr, p.y * cr + p.x * sr, p.z); return beRot(p, 0., .05, m.dn);
}
// Its trunk: the place it begins at, its three joints and its tip, in lengths, in the frame of the body. Two stiff parts and the claw: where
// the claw has to be is known, so the joint half way follows from the two lengths. As McCoy and others drew it from the bent ones: down at
// the head, up half way, down at the claw, a flat S
struct TuArm { B: vec3f, A: vec3f, C: vec3f, W: vec3f, E: vec3f }
fn tuArm(m: TuMove, El: vec3f, Dl: vec3f) -> TuArm {
  var r: TuArm; r.B = tuBody(vec3f(0., 0., ${arF(0.5 - TULL.base)}), 0, m); let F = normalize(r.B - tuBody(vec3f(0., 0., ${arF(0.49 - TULL.base)}), 0, m)); r.A = r.B + F * ${arF(TULL.L[0])};
  let S = normalize(cross(vec3f(0., 1., 0.), F)); let U = cross(F, S); let D = normalize(mix(normalize(F + U * (.10 + .5 * m.ca.y) + S * m.ca.x), Dl, m.wk)); let E = mix(r.A + S * m.ca.x + U * m.ca.y + F * m.ca.z, El, m.wk);
  let L1 = ${arF(TULL.L[1] - TULL.L[0])}; let L2 = ${arF(TULL.L[2] - TULL.L[1])}; let v = E - D * ${arF(TULL.L[3] - TULL.L[2])} - r.A; let l = max(length(v), .001); let d = clamp(l, .055, .985 * (L1 + L2)); let n = v / l; r.W = r.A + n * d;
  let a = (L1 * L1 - L2 * L2 + d * d) / (2. * d); let up = normalize(n * dot(U, n) - U + S * .001); r.C = r.A + n * a + up * sqrt(max(L1 * L1 - a * a, 0.)); r.E = r.W + D * ${arF(TULL.L[3] - TULL.L[2])}; return r;
}
// the middle line of the trunk, l from its root on: straight parts, and at each joint a soft bend. t: the way it goes there. (No
// pointer and no array picked by a number: with those the graphics card made nonsense of it)
struct TuAt { q: vec3f, t: vec3f }
fn tuLine(r: TuArm, l: f32) -> TuAt {
  var o: TuAt; let j0 = l < ${arF((TULL.L[0] + TULL.L[1]) / 2)}; let j1 = l < ${arF((TULL.L[1] + TULL.L[2]) / 2)}; let a = select(select(r.C, r.A, j1), r.B, j0); let c = select(select(r.W, r.C, j1), r.A, j0); let e = select(select(r.E, r.W, j1), r.C, j0);
  let b = select(select(.015, .027, j1), .021, j0); let w = l - select(select(${arF(TULL.L[2])}, ${arF(TULL.L[1])}, j1), ${arF(TULL.L[0])}, j0); let v = (clamp(w, 0. - b, b) + b) / (2. * b);
  let i = normalize(c - a); let n = normalize(e - c); o.t = normalize(mix(i, n, v)); let q = c - i * (b * (1. - v) * (1. - v)) + n * (b * v * v); o.q = q + i * min(w + b, 0.) + n * max(w - b, 0.); return o;
}
fn tuPose(p0: vec3f, id: i32, m: TuMove, r: TuArm) -> vec3f {
  let l = p0.z - ${arF(0.5 - TULL.base)}; if (id >= 8 || l <= 0.) { return tuBody(p0, id, m); }
  var p = p0; if (id < 1 && p.z > .425) { p = beRot(p, 0., .436, 0. - clamp(p.y / .004, -1., 1.) * (.40 * m.mo - .05) * .8 * ss(.425, .444, p.z)); }
  if (id >= 2 && id < 6) { let up = select(1., -1., id == 3 || id == 5); p = beRot(p, up * .003, ${arF(0.5 - TULL.hinge - 0.004)}, 0. - up * (.40 * m.mo - .05)); }
  let k = tuLine(r, p.z - ${arF(0.5 - TULL.base)}); let S = normalize(vec3f(1., 0., 0.) - k.t * k.t.x); return k.q + S * p.x + cross(k.t, S) * p.y;
}
@vertex fn vsTully(i: VI) -> VO {
  var o: VO; let far = i.p.y > 4.; let p0 = vec3f(i.p.x, i.p.y - select(0., 8., far), i.p.z); let id = i32(round(i.n.w * 127.)); let sz = i.b.z; let m = tuMove(i.a, i.b, g.cam.w);
  let T = m.T; let S = normalize(vec3f(T.z, 0., 0. - T.x)); let U = cross(T, S); let c = dodge(m.p, .7 * sz + 2. * g.fwd.w, .6, 0.); let E = (m.p + m.E - c) / sz;
  let r = tuArm(m, vec3f(dot(E, S), dot(E, U), dot(E, T)), vec3f(dot(m.D, S), dot(m.D, U), dot(m.D, T))); let p = tuPose(p0, id, m, r); var n = i.n.xyz;
  // (its normal: the pose moves two points beside this one as it moves this one)
  if (far) { n = tuPose(p0 + i.n.xyz * .004, id, m, r) - p; }
  else { let a = normalize(cross(i.n.xyz, select(vec3f(0., 1., 0.), vec3f(1., 0., 0.), abs(i.n.y) > .7))); let b = cross(i.n.xyz, a); n = cross(tuPose(p0 + a * .001, id, m, r) - p, tuPose(p0 + b * .001, id, m, r) - p); }
  n = normalize(n); let w = c + (S * p.x + U * p.y + T * p.z) * sz;
  o.cp = g.vp * vec4f(w, 1.); o.wp = w; o.n = S * n.x + U * n.y + T * n.z; o.op = p0; o.sd = i.b.x; o.lt = f32(id);
  return o;
}
// how far a place lies along the row of segments: tuSeg of the mesh once more
fn tuSeg(s: f32, e: f32) -> f32 { let w = s - .013 * e * e - .414; let n = select(12. + (w - .354) / .0212, w / .0295, w < .354); return n + .10 * sin(2.1 * n) + .05 * sin(5.3 * n + 1.); }
// how deep the furrow n is at e: tuDep of the mesh once more
fn tuDep(n: f32, e: f32) -> f32 { let k = (e - .85 * sin(n * 1.7)) / .34; return (.76 + .24 * sin(n * 2.39 + .8)) * (1. - .42 * exp(-k * k)); }
@fragment fn fsTully(i: VO) -> @location(0) vec4f {
  let id = i.lt; var ns = normalize(i.n); let s = i.sd; let q = i.op; let st = .5 - q.z; let z = zone(i.wp); let fw = length(fwidth(q)); let near = 1. - ss(.0012, .005, fw);
  let h1 = seaH(s, 173.7); let h2 = seaH(s, 61.7); let t1 = vn(q * vec3f(11., 11., 8.) + s * 40.); let t2 = vn(q * vec3f(38., 38., 26.) + s * 17.); let t3 = vn(q * 210.); let t4 = vn(q * vec3f(95., 95., 60.) + s * 5.);
  // its colour is not known: soft flesh, pale and a little clear, from a dull rose to a grey mauve (the living hagfish are that), darker on the back, clouded at three
  // sizes; no two quite the same
  let base = mix(vec3f(.420, .258, .285), vec3f(.330, .250, .280), h1) * (.80 + .40 * h2); let ax = mix(0., -.010, ss(.32, .45, st)); let r = max(length(vec2f(q.x, q.y - ax)), 1e-4); let e = (q.y - ax) / r; let up = ss(-.55, .85, e);
  let bt = mix(1.32, .46, up); var alb = base * bt * (1. + .44 * (t1 - .5) + .34 * (t2 - .5) + .30 * (t4 - .5)) * mix(1., .84 + .32 * t3, near); alb = mix(alb, alb * vec3f(1.16, .88, .76), ss(.42, .80, t2) * .55);
  alb = mix(alb, alb * vec3f(1.02, 1.12, 1.16), ss(.25, -.75, e)); alb *= mix(vec3f(1.), vec3f(.86, .92, 1.02), ss(.45, .95, e) * .8);
  let qr = vec3f(q.x * .8 + q.y * .6, q.y * .70 - q.x * .53 + q.z * .48, q.z * .87 - q.y * .38 + q.x * .30); let po = max(ss(.55, .95, vn(qr * 700. + s * 3.)), .8 * ss(.62, .92, vn(qr.zxy * 430. + s * 5.))) * (1. - ss(.0005, .0018, fw)) * step(id, 1.); alb *= 1. - .20 * po;
  var thin = .27; var gl = .13 + .17 * ss(.38, .66, t1 * .5 + t2 * .5); var tl = 0.; var h = (t4 - .5) * .0004 + (t3 - .5) * .0005 * near - po * .00012; var occ = fiOcc(ns, i.wp, .42);
  if (id < 1.) {
    // the furrows between its segments, soft and of uneven depth, paler flesh swelling between them
    let n = tuSeg(st, e); let nr = round(n); let d = (n - nr) / .17; let fu = exp(-d * d) * ss(-.2, .6, n) * ss(21.2, 20., n) * tuDep(nr, e) * (.6 + .8 * vn(vec3f(nr * 3.7, e * 3., q.x * 30. + s * 9.))); occ *= 1. - .30 * fu; alb *= 1. - .04 * fu;
    // the wrinkles of a loose skin, across it: everywhere faint, deep at the root of the trunk and in its joints
    let j1 = (st - .200) / .010; let j2 = (st - .094) / .007; let j3 = (st - .315) / .022; let jt = exp(-j1 * j1) + exp(-j2 * j2) + .8 * exp(-j3 * j3); let wr = vn(vec3f(st * 420. + 2.5 * t2 + e * 2., e * 2.2, q.x / r * 2.2 + s * 11.)) - .5; h += wr * (.0002 + .0016 * min(jt, 1.) + .0011 * ss(.34, .29, st) * ss(.085, .100, st) * (.3 + 1.2 * t1)) * (1. - ss(.0010, .0035, fw)); occ *= 1. - .30 * min(jt, 1.) * ss(.05, -.35, wr);
    // the trunk is leaner and darker than the body and denser towards the claw
    let tr = ss(.36, .22, st); alb *= mix(vec3f(1.), vec3f(.84, .78, .74) * (.72 + .56 * vn(vec3f(st * 62., e * 1.4, q.x / r * 1.4 + s * 23.))), tr); thin = mix(thin, .24, tr); let cl = ss(.106, .066, st); alb = mix(alb, base * vec3f(.74, .58, .48) * mix(1.25, .75, up) * (.60 + .80 * t2) * (.80 + .40 * t4), cl); thin *= 1. - .5 * cl; h += (vn(vec3f(st * 260. + 2. * t1, e * 5., q.x * 160.)) - .5) * .0016 * cl * near;
    // the shade under the plate of the bar, and at the foot of the fins
    let pl = length(vec2f((st - .400) / .020, q.x / .020)); occ *= 1. - .16 * ss(.75, 1.05, pl) * ss(1.9, 1.1, pl) * step(0., q.y);
  } else if (id < 5.5) {
    // the claw: firmer than the rest, a dull horn brown, paler on its lips; the inside dark towards the throat
    let hu = step(id, 2.5) + step(3.5, id) * step(id, 4.5); let inn = select(ns.y, 0. - ns.y, hu < .5);
    let rg = vn(vec3f(q.x * 420., st * 34., s * 7. + hu * 5.)); alb = base * vec3f(.72, .56, .46) * mix(1.25, .75, up) * (.60 + .80 * t2) * (.80 + .40 * t4) * mix(.50, 1.05, ss(.002, .046, st)) * (.86 + .28 * rg); h += (rg - .5) * .0013 * near; let dp = ss(.030, .066, st); let lp = ss(.55, .95, abs(q.x) / .0100);
    let yi = abs(q.y) - .0035; let inside = ss(.0030, .0008, yi - .0012 * dp) * step(id, 3.5); alb = mix(alb, vec3f(.21, .095, .070) * (.7 + .6 * t2), inside * (1. - .5 * lp)); occ *= 1. - (.35 + .40 * dp) * inside; thin = .10; gl = .15;
    if (id > 3.5) { alb = mix(vec3f(.30, .23, .15), vec3f(.50, .43, .32), ss(.0015, .0045, abs(q.y))) * (.8 + .4 * t3) * mix(.52, 1., ss(.0035, .0008, fw)); occ *= 1. - .35 * dp; gl = .22; thin = .25; h = 0.; }
  } else if (id < 7.) { alb = vec3f(.085, .036, .028); occ *= .25; thin = 0.; }
  else if (id < 9.5) {
    // the bar: firm, a shade darker than the back it lies on; the cup of the eye paler at its rim
    let bk = ss(.020, .044, abs(q.x)); alb = mix(alb, base * mix(vec3f(.80, .70, .64), vec3f(.62, .54, .50), ss(-.2, .8, ns.y)) * (.62 + .76 * t2) * (.78 + .44 * t4) * mix(.94, 1.30, ss(8.3, 9., id) * ss(.074, .079, abs(q.x))), bk); thin = .14;  h += (vn(vec3f(q.x * 260., q.z * 90., q.y * 90.)) - .5) * .0006 * near; occ *= mix(1., .72 + .28 * ss(-.5, .4, ns.y), bk);
    occ *= 1. - .55 * ss(.0785, .0768, abs(q.x)) * ss(.0060, .0098, length(vec2f(q.y - .0481, q.z - .0954))) * ss(.0125, .0100, length(vec2f(q.y - .0481, q.z - .0954))) * step(8.8, id) * step(0., ns.y * 0. + 1.);
  } else if (id < 11.) {
    // the eye: a wide dark pupil under a clear dome, a narrow dull ring round it
    let d = vec2f((q.z - .0954) / .0121, (q.y - .0481) / .0092); let rr = length(d); let ir = vn(vec3f(normalize(d + vec2f(1e-4)) * 7., s * 7.)); alb = mix(vec3f(.015, .013, .012), vec3f(.150, .112, .066) * (.55 + .9 * ir), ss(.52, .62, rr)) * mix(1., .35, ss(.80, 1., rr)); gl = .24; thin = 0.; h = 0.; occ = mix(.85, .35, ss(.75, 1., rr));
  } else {
    // the fins: a limp thin skin that lets the light through, in fine uneven folds that run to its edge
    // (light falls through it: its shaded side is hardly darker than the other)
    tl = min(dot(ns, g.sun.xyz), 0.) * 1.6;
    let up2 = step(id, 13.5); let eg = (id - 14. + 2. * up2) * step(fw, .004); let y = tuOver(q.y, st, up2 > .5); let ed = sat(y / mix(.016, .055, ss(.74, .83, st)));
    let fa = st * 1.0 - y * .42; let f1 = vn(vec3f(fa * 150., y * 14., s * 5. + up2 * 9.)); let f2 = vn(vec3f(fa * 420., y * 30., s * 3.)); h += ((f1 - .5) * mix(.0026, .0040, up2) + (f2 - .5) * .0014 * near) * ss(.05, .4, ed);
    let rt = ss(.036, .0005, y + .018 * (t2 - .5) + .010 * (f1 - .5)); let n = tuSeg(st, 1.); let d = (n - round(n)) / .17; let fu = exp(-d * d) * tuDep(round(n), 1.) * rt;
    alb = mix(base * vec3f(1.02, .96, .90) * (.80 + .16 * f1 + .08 * f2 + .30 * t1) * mix(1.06, .84, ss(.55, 1., ed)), base * mix(1.15, .52, up2) * (.62 + .76 * t2), rt) * (1. - .08 * fu) * (1. - .08 * eg);
    thin = mix(1.05, .27, rt); occ = mix(max(occ, .62), max(occ, .50) * .96, rt) * (1. - .22 * fu); gl = mix(.05, .12, rt) * (1. - eg);
  }
  // (the relief first, on the skin as it is; and none where the skin is seen along itself)
  var N = normalize(mix(ns, fiRelief(ns, i.wp, h * .195), ss(.08, .40, dot(ns, normalize(g.cam.xyz - i.wp))))); N = normalize(N - tl * g.sun.xyz); ns = normalize(ns - tl * g.sun.xyz); var col = fiLit(i.wp, N, ns, alb, occ, thin, gl); if (id > 9.5 && id < 10.5) { col += arEyeShine(ns, i.wp); } return fin(fog(col, i.wp, z));
}
// Its shade on the mud, soft: only under those that are low over free mud
@vertex fn vsTullyShade(i: VI) -> VO {
  var o: VO; o.cp = vec4f(0., 0., -1., 1.); let m = tuMove(i.a, i.b, g.cam.w); let sz = i.b.z; let T = normalize(m.T.xz); let S = vec2f(T.y, 0. - T.x); let hh = max(m.p.y - cbFloor(m.p.xz), 0.); let dist = distance(m.p, g.cam.xyz);
  if (dist > 9. || hh > .7) { return o; }
  let gr = 1. + hh * 2.2; let P = m.p.xz + (0. - g.sun.xz) / g.sun.y * hh + (S * (i.p.x * .10 * gr) + T * (i.p.z * (.36 + .06 * gr) - .13)) * sz;
  o.wp = vec3f(P.x, cbFloor(P) + .0022 + .0010 * dist, P.y); o.op = i.p; o.n = vec3f(0., 1., 0.); o.sd = i.b.x; let gap = cbGapS(P + g.sun.xz / g.sun.y * (0. - o.wp.y), g.cam.w);
  o.lt = .92 * mix(.55, 1., gap) / gr * ss(.7, .3, hh) * ss(9., 6.5, dist) * exp(-.12 * dist); o.cp = g.vp * vec4f(o.wp, 1.);
  return o;
}
@fragment fn fsTullyShade(i: VO) -> @location(0) vec4f { let r = length(vec2f(i.op.x * mix(1.5, 1., ss(-.6, .1, i.op.z)), i.op.z)); return vec4f(0., 0., 0., i.lt * ss(1., .1, r)); }
`;

// ---------------------------------------------------------------- what it does, in JavaScript
// tuMove of the shader once more. (tuPlace: only where it is, GK[0..2], for tuWhere, which is asked for every one in every frame)
let tuPlace = 0;
const TUM = new Float64Array(8), TUS = new Float64Array(2), tuQ1J = (x) => { const u = clamp(x, 0, 1); return 30 * u * u * (1 - u) * (1 - u); }, tuS1J = (x) => { const u = clamp(x, 0, 1); return 6 * u * (1 - u); };
// the count at f between two points of a way (a cubic through four of them: how fast it grows makes no step). j: where the point is in TU_Q, o: where
// the way begins there
const tuCub = (j, o, n, f) => { const B = TU_Q[j], C = TU_Q[j + 2], D = TU_Q[j + 4], A = j === o ? TU_Q[o + 2 * n - 2] - TU_Q[o + 2 * n] : TU_Q[j - 2]; return B + 0.5 * f * (C - A + f * (2 * A - 5 * B + 4 * C - D + f * (3 * (B - C) + D - A))); };
const tuSpotJ = (k, s, i) => { const c = 10 + 2 * i; TUS[0] = 0.350 + 0.070 * beR(k, s, c); TUS[1] = (0.030 + 0.085 * beR(k, s, c + 1)) * ((i + k) % 2 === 0 ? 1 : -1); };
const tuMove = (a, i) => {
  const t = GK[60], s = a[i + 4], sz = a[i + 6], at = floor(a[i] / 4096), o = a[i] - at * 4096, n = floor(a[i + 1]), h = a[i + 2], dr = a[i + 5] < 0 ? -1 : 1, pI = round(abs(a[i + 5]) / h * 4096), v = pI * h / 4096;
  const kI = floor(a[i + 7] / 4), ex = a[i + 7] - 4 * kI, kc = kI / 4096, P = 1 / kc, cy = t * kc + seaH(s, 131.3), k = floor(cy), x = cy - k, xh = 0.40 + 0.10 * seaH(s, 41.3), u = (x - xh) / (1 - xh), G = v * P;
  const w = beSJ(u / 0.20) - beSJ((u - 0.70) / 0.30), iw = 0.20 * beRampJ(u / 0.20) - 0.30 * beRampJ((u - 0.70) / 0.30), qd = (beR(k, s, 1) <= 0.30 ? 1 : 0) * min(1.5 * sz / G, 0.45), ud = 1.1 / ((1 - xh) * P), xd = (u - 0.14 - 0.36 * beR(k, s, 2)) / ud;
  const g = (1 - qd) * iw / 0.75 + qd * seaQ(xd), of0 = G * (g - x), kw = max(round(v / 2.9 * 4096), 1) / 4096, la = v / kw, tw = t * kw + of0 / la + seaH(s, 43.1), th = TAU * tw;
  const j = at + a[i + 1] - n + dr * (t * pI / 4096 + of0 / h), rn = floor(j / n); SK[9] = j - rn * n; const kk = min(floor(SK[9]), n - 1), f = SK[9] - kk; seaAt(o, n);
  const dl = sqrt(SK[3] * SK[3] + SK[5] * SK[5]), Tx = SK[3] / dl * dr, Tz = SK[5] / dl * dr, Sx = Tz, Sz = -Tx, sL = round((seaH(s, 71.9) - 0.5) * 1024) / 512, gw = 0.022 * clamp(SK[10] * 2, 0.2, 1), lat = 0.85 * sL * SK[10] + gw * sin(th), X = SK[0] + Sx * lat, Z = SK[2] + Sz * lat;
  const over = beSJ(SK[1] / 0.12), low = (1 - beSJ((u - 0.02) / 0.48) + beSJ((u - 0.50) / 0.50)) * (1 - over), hh = 0.185 * sz + 0.005;
  if (tuPlace) { GK[0] = X; GK[1] = cbFloor(X, Z) + SK[1] + hh + ex * (1 - low); GK[2] = Z; return; }
  const f1 = 0.05 + 0.03 * seaH(s, 5.3), f2 = 0.09 + 0.05 * seaH(s, 9.7), f3 = 0.13 + 0.06 * seaH(s, 13.9), t1 = t * f1 + seaH(s, 23.7), t2 = t * f2 + seaH(s, 29.3), t3 = t * f3 + seaH(s, 37.9), a1 = TAU * t1, a2 = TAU * t2, a3 = TAU * t3;
  const g1 = ((1 - qd) * w / 0.75 + qd * tuQ1J(xd) / ud) / (1 - xh), va = v * g1, ks = (SK[6] * Sx + SK[8] * Sz) / (dl * dl), ld = 0.85 * sL * SK[11] * dr / h + gw * TAU / la * cos(th), hf = dl / h * (1 - lat * ks), hx = Tx * hf + Sx * ld, hz = Tz * hf + Sz * ld, l1 = sqrt(hx * hx + hz * hz), Hx = hx / l1, Hz = hz / l1, lev = va * l1;
  const lw1 = (tuS1J((u - 0.50) / 0.50) / 0.50 - tuS1J((u - 0.02) / 0.48) / 0.48) / (1 - xh), g0 = cbFloor(X + Hx * 0.07, Z + Hz * 0.07), g2 = cbFloor(X - Hx * 0.07, Z - Hz * 0.07);
  GK[0] = X + 0.010 * sz * sin(a2); GK[1] = 0.5 * (g0 + g2) + SK[1] + hh + ex * (1 - low) + 0.014 * sz * sin(a1) + 0.010 * (1 - low) * sin(a2); GK[2] = Z + 0.010 * sz * cos(a1);
  const y1 = SK[4] * dr * va / h - ex * (1 - over) * lw1 * kc, sl = clamp((g0 - g2) / 0.14 + 0.8 * y1 / max(lev, 0.06), -0.55, 0.55);
  const nx = u > 0.5, k2 = k + (nx ? 1 : 0), nd = 3 + seaHN(s, 47.7, 3), yd = nx ? 0 : clamp(x / xh, 0, 1) * nd, id = min(floor(yd), nd - 1), fd = yd - id, Td = xh * P / nd, ic = 1 + floor(beR(k2, s, 5) * (nd - 1)), ct = beR(k2, s, 6) <= 0.68 ? 1 : 0, ch = id === ic ? ct : 0, c1 = id === ic - 1 ? ct : 0;
  const mv = beSJ((fd - 0.55) / 0.45), cw = ch * beSJ((fd - 0.20) / 0.20) * (1 - beSJ((fd - 0.60) / 0.40)); tuSpotJ(k2, s, id); let tx = TUS[0], ty = TUS[1]; tuSpotJ(k2, s, id + 1); tx = mix(tx, TUS[0], mv); ty = mix(ty, TUS[1], mv); tx = mix(tx, 0.395, cw); ty = mix(ty, 0.2 * ty, cw);
  const wk = (1 - over) * (1 - beSJ((u - 0.01) / 0.13) + beSJ((u - 0.84) / 0.16)), ps = 1.5 * wk * ty, cp = cos(ps), sp = sin(ps), Ix = Hx * cp + Hz * sp, Iz = Hz * cp - Hx * sp, l = sqrt(1 + sl * sl); GK[3] = Ix / l; GK[4] = sl / l; GK[5] = Iz / l;
  const kg = (1024 + seaHN(s, 53.9, 1024)) / 4096, tk = t * kg + seaH(s, 61.1), nk = floor(tk), lk = 2 * mix(beR(nk, s, 31), beR(nk + 1, s, 31), seaQ((tk - nk - 0.72) / 0.28)) - 1; GK[11] = 0.17 * lk; GK[12] = mix(0.42 + 0.012 * sin(a3), tx, wk);
  const kl = clamp((ks / (1 - lat * ks) - gw * TAU * TAU / (la * la) * sin(th)) * sz, -0.6, 0.6); GK[6] = kl; GK[7] = lev / v; GK[13] = -clamp(0.6 * kl, -0.3, 0.3) + 0.03 * sin(a1);
  const st = v / (round(v / (sz * tuStride(s)) * 256) / 256), j0 = 2 * (o + kk < TU_N ? o + kk : o + kk - TU_O + TU_N), jn = 2 * ((o < TU_N ? o : o - TU_O + TU_N) + n), qx = tuCub(j0, jn - 2 * n, n, f), qy = tuCub(j0 + 1, jn - 2 * n + 1, n, f), ii = 0.08 * beRampJ(u / 0.08) - 0.08 * beRampJ((u - 0.92) / 0.08), iT = 1 - 0.92 * (1 - xh), nI = 1 + floor((0.30 + 0.25 * seaH(s, 83.1)) * P * iT);
  const bd = v * t + of0 + dr * qy - 0.85 * sL * qx + rn * (dr * TU_Q[jn + 1] - 0.85 * sL * TU_Q[jn]), bc = bd / st + nI * (x - (1 - xh) * ii) / iT + s * 7.3; GK[8] = TAU * seaFr(bc); GK[14] = bd; GK[9] = 0.27 + 0.60 * (beSJ((u - 0.10) / 0.20) - beSJ((u - 0.57) / 0.22)) + (qd > 0.001 ? 0.25 : 0) * clamp(tuQ1J(xd), 0, 1);
  GK[10] = 0.10 + 0.05 * sin(a3 + 2) + 0.22 * wk * tuS1J((fd - 0.5) / 0.5) * (1 - c1) + (1 - 0.12) * (c1 * beSJ((fd - 0.60) / 0.35) + ch * (1 - beSJ((fd - 0.10) * Td / 0.09))) + 0.26 * ch * (0.5 - 0.5 * cos(TAU * 3 * clamp((fd - 0.34) / 0.30, 0, 1)));
  GK[16] = cy; GK[17] = (u >= 0) + (u >= 0.08) + (u >= 0.20) + (u >= 0.5) + (u >= 0.70) + (u >= 0.92); GK[18] = nx ? 0 : yd; GK[19] = bc; GK[20] = (xd >= 0) + (xd >= 1); GK[21] = tk; GK[22] = t1; GK[23] = t2; GK[24] = t3; GK[25] = tw; GK[26] = j;
  TUM[0] = w; TUM[1] = u; TUM[2] = wk; TUM[3] = ch; TUM[4] = fd; TUM[5] = Td; TUM[6] = c1; TUM[7] = qd > 0.001 ? xd : -1;
};
const tuStride = (s) => 0.52 + 0.10 * seaH(s, 311.9);
// (a seed of which the lane is about at l, to e: -1 the left edge of the way, 1 the right)
const tuSeed = (l, e = 0.05) => { for (;;) { const s = Math.fround(rnd()); if (abs((seaH(s, 71.9) - 0.5) * 2 - l) < e) return s; } };
// is every number of the instance a that the shader rounds to a whole one far enough from the edge between two of them? (The shader
// counts with 7 digits, JavaScript with 16: on the edge they would round to different sides)
const tuSure = (a) => { const s = a[4], v = abs(a[5]), kI = floor(a[7] / 4), xh = 0.40 + 0.10 * seaH(s, 41.3), off = (x) => abs(x - round(x)); return off((seaH(s, 71.9) - 0.5) * 1024 + 0.5) > 0.03 && off(seaH(s, 53.9) * 1024) > 0.03 && off(seaH(s, 97.3) * 80) > 0.01 && off(seaH(s, 47.7) * 3) > 0.01 && off(v / (a[6] * tuStride(s)) * 256 + 0.5) > 0.02 && off(v / 2.9 * 4096 + 0.5) > 0.02 && off((0.30 + 0.25 * seaH(s, 83.1)) * 4096 / kI * (1 - 0.92 * (1 - xh))) > 0.02; };
// For the checks: tools/motion.mjs (see there for what each part means)
const tuQa = {
  fn: 'tuMove', js: seaQaJs(tuMove),
  clocks: ['a turn ends and the next begins', 'a turn: it leaves, swims, looks for the next place, slows down', 'the trunk goes on to the next place', 'a beat of its tail ends', 'a dart begins, ends', 'it looks somewhere else', 'the first wave of its body', 'the second', 'the third', 'the wave to the sides', 'the next point of its way'],
  plain: () => TUM[0] > 0.99 && !(TUM[7] > 0 && TUM[7] < 1), round: (a, i) => floor(a[i + 1]) * a[i + 2] / abs(a[i + 5]), len: (a, i) => floor(a[i + 1]) * a[i + 2], cruise: (a, i) => abs(a[i + 5]), stride: (a, i) => a[i + 6] * tuStride(a[i + 4]),
  tail: 0.09, tailDeg: 30, jaw: 0.06, jawDeg: 23, fin: 0.1, keep: { depth: [0.3, 8.4], beat: 0.15 },
};
// For the pictures of tools/turntable.mjs --qa: a time from T on at which it has just begun to swim; the next time its claw snaps shut (less
// the second in which it opens); the middle of the group it belongs to
const tuNext = (a, i, T) => { let was = 1; for (let t = T; t < T + 60; t += 0.1) { GK[60] = t; tuMove(a, i); const on = TUM[1] > 0.16; if (on && !was) return t; was = on; } return T; };
const tuSnap = (a, i, T) => { for (let t = T; t < T + 240; t += 0.02) { GK[60] = t; tuMove(a, i); if (TUM[2] > 0.99 && TUM[3] && TUM[4] * TUM[5] > 0.06 * TUM[5] && TUM[4] < 0.5) return t - 0.35; } return T; };
// (the group: the first on the way in the south-east, where the mud is free. TU_GR, filled by makeWorld: where in the instances each group begins, how many it has)
const TU_GR = [], tuGroupAt = (a, i, T, o) => { const [f, N] = TU_GR[TU_GR.length - 2]; i = f + 8 * (N >> 1); GK[60] = T; let X = 0, Y = 0, Z = 0; for (let k = 0; k < N; k++) { tuMove(a, f + 8 * k); X += GK[0] / N; Y += GK[1] / N; Z += GK[2] / N; } const at = floor(a[i] / 4096), n = floor(a[i + 1]), h = a[i + 2], d = a[i + 5] < 0 ? -1 : 1, u = at + d * T * round(abs(a[i + 5]) / h * 4096) / 4096; SK[9] = u - n * floor(u / n); seaAt(a[i] - at * 4096, n); const l = sqrt(SK[3] * SK[3] + SK[5] * SK[5]) * d; o[0] = X; o[2] = Z; o[1] = Y; o[3] = SK[3] / l; o[4] = 0; o[5] = SK[5] / l; o[6] = 2.2; };

// ---------------------------------------------------------------- zoo
// One animal: a line along its body from the tip of the tail to the root of the trunk. Runs every frame, allocates nothing
const zooTully = (a, i) => { GK[60] = F[TIME]; tuMove(a, i); const z = a[i + 6]; for (let q = 0; q < 3; q++) { ZP[q] = GK[q] - 0.5 * z * GK[3 + q]; ZP[3 + q] = 0.82 * z * GK[3 + q]; } ZP[7] = 0.09 * z; };
const tuWhere = (d, o) => { GK[60] = F[TIME]; tuPlace = 1; tuMove(d, o); tuPlace = 0; ZP[0] = GK[0]; ZP[1] = GK[1]; ZP[2] = GK[2]; };
const TULLY = kind({ id: 'tullimonstrum', mesh: () => meshTully(), lod: () => meshTully(1), lodFrom: 3, far: 15, wide: 0.22, where: tuWhere, wgsl: S_TULLY, vs: 'vsTully', fs: 'fsTully' });
const TUSHADE = kind({ glass: 1, mesh: meshBandrShade, vs: 'vsTullyShade', fs: 'fsTullyShade' });
