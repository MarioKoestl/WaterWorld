// ============================================================================
// silurian: Phlebolepis
// ============================================================================
// A thelodont: a small jawless fish, about 7 cm, covered all over in tiny scales, in shoals of 60 to 300. Its
// mesh, its shaders and what it does at a time (phMove, in WGSL and again in JavaScript). world.js lists it as a
// kind and gives it its instances. What it shares with the other animals of this era is in swimmers.js.
//
// The body is from ONE source, as the brief asks: Wilson and Märss 2012, "Anatomy of the Silurian thelodont
// Phlebolepis elegans Pander", Estonian Journal of Earth Sciences 61 (4), 261 to 276. What its text says and what
// was measured on its figures is in docs/research/silurian/phlebolepis.md; (e) there and here marks an estimate.
// All measures in body lengths L (the whole length with the tail fin); s is the distance from the snout, the
// mesh is one unit long, nose at +z, y up: z = 0.5 - s.
//   - head and gill region 0 to 0.50, "somewhat depressed": 0.22 wide and 0.18 deep at 0.30 (e: the specimen of
//     Fig. 3A, pressed flat, is 0.25 wide); the trunk round at 0.50, then pressed from the sides, 0.05 wide at 0.72;
//   - the head blunt in front with corners before the eyes, 0.18 wide and 0.11 deep at the orbits (e);
//   - the orbit an "elongate oval", 0.048 by 0.030 (the height is e), at 0.07 on the side, with a larger scale
//     above and one below it; no ring of bones in it; iris and pupil are e;
//   - the mouth under the front edge, 0.09 wide and 0.035 long, under a small snout;
//   - the paired fins thin three-cornered flaps, fixed along their inner edge from close behind the orbits to the
//     end of the gill region (0.105 to 0.385), 0.055 wide at the rear (e, after Figs 3 and 9B); no pelvic fins;
//   - a small dorsal fin at 0.655 to 0.715 and an anal fin at 0.70 to 0.75, "little elevated" (heights are e);
//   - the tail fin "large and clearly hypocercal": the body runs into the stout lower lobe (to 1.0), the upper
//     lobe slender and a little shorter (to 0.945), a web between them with about nine rays, the rear edge
//     notched, a low keel under the lower lobe; 0.19 high at its end (e: 0.17 on the specimens);
//   - scales 0.011 long (0.8 mm) with a middle crest, in rows along the body.
// Not shown, because the paper does not show them either: gill openings, the pores of the lateral line.
//
// aux (what a vertex is; the shader reads it):
//    0 .. 0.25  skin of the body, and the tail fin grown out of it: 0.25 times how far along the fin (0 the stalk)
//    0.30 .. 0.40  a pectoral flap, from its root to its outer edge: 0.30 to 0.345 its upper side, 0.355 to 0.40 its under side
//    0.45  anal fin      0.50  dorsal fin      -1  the ball of the eye
//    0.56 .. 0.64  the two scales round the orbit, from their outer edge to where the ball comes out under them

// ---------------------------------------------------------------- the shape (the mesh and the shaders use it)
const PHV = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  crs: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  nrm: (a) => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
};
// stations from the snout to the tail stalk: [s, back (y of the top), belly (y of the bottom), half width,
// roundness of the section (2: an ellipse, more: boxy)]
const PH_ST = [
  [0.000, 0.004, -0.014, 0.020, 2.0],
  [0.008, 0.018, -0.024, 0.048, 2.2],
  [0.020, 0.030, -0.034, 0.066, 2.4],
  [0.040, 0.041, -0.046, 0.080, 2.5],
  [0.070, 0.052, -0.060, 0.091, 2.5],
  [0.110, 0.063, -0.073, 0.099, 2.4],
  [0.160, 0.073, -0.084, 0.105, 2.3],
  [0.220, 0.081, -0.092, 0.109, 2.2],
  [0.300, 0.086, -0.095, 0.109, 2.2],
  [0.380, 0.085, -0.092, 0.102, 2.1],
  [0.450, 0.080, -0.084, 0.090, 2.0],
  [0.500, 0.075, -0.076, 0.078, 2.0],
  [0.560, 0.067, -0.064, 0.060, 2.0],
  [0.620, 0.058, -0.052, 0.043, 2.0],
  [0.680, 0.049, -0.041, 0.029, 2.0],
  [0.740, 0.040, -0.031, 0.018, 2.0],
  [0.760, 0.034, -0.026, 0.012, 2.0],
  [0.800, 0.030, -0.022, 0.010, 2.0],
];
const phAt = (s) => {
  const ST = PH_ST; let i = 0; while (i < ST.length - 2 && ST[i + 1][0] <= s) i++;
  const a = ST[max(i - 1, 0)], b = ST[i], c = ST[i + 1], d = ST[min(i + 2, ST.length - 1)], h = c[0] - b[0], u = clamp((s - b[0]) / h, 0, 1), o = [];
  for (let q = 1; q < 5; q++) {
    const m1 = (c[q] - a[q]) / (c[0] - a[0]) * h, m2 = (d[q] - b[q]) / (d[0] - b[0]) * h;
    o.push((2 * u * u * u - 3 * u * u + 1) * b[q] + (u * u * u - 2 * u * u + u) * m1 + (3 * u * u - 2 * u * u * u) * c[q] + (u * u * u - u * u) * m2);
  }
  return o;
};
// how far up the section its widest place is: low in the flat head, halfway up from the trunk on
const phWide = (s) => 0.42 + 0.08 * sstep(0.30, 0.50, s);
// the mouth: its middle along the body, half its width, half its length, how deep the hollow is
const PH_MOUTH = [0.030, 0.045, 0.0175, 0.012];
// a point on the skin: s along the body, a around it (0 the right flank, PI / 2 the back). The mouth is a hollow
// pushed into the underside, with a low lip round it
const phSkin = (s, a) => {
  const [T, B, W, n] = phAt(s), yw = B + (T - B) * phWide(s), c = cos(a), sn = sin(a);
  const x = W * (c < 0 ? -1 : 1) * pow(abs(c), 2 / n);
  let y = yw + (sn >= 0 ? T - yw : yw - B) * (sn >= 0 ? 1 : -1) * pow(abs(sn), 2 / n);
  if (sn < 0) {
    const d2 = (x / PH_MOUTH[1]) ** 2 + ((s - PH_MOUTH[0]) / PH_MOUTH[2]) ** 2, d = sqrt(d2);
    y += PH_MOUTH[3] * pow(max(1 - d2, 0), 0.6) - 0.0018 * exp(-(((d - 1.06) / 0.14) ** 2));
  }
  return [x, y, 0.5 - s];
};
const phAngY = (s, y) => { let lo = -PI / 2, hi = PI / 2; for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2; phSkin(s, mid)[1] < y ? lo = mid : hi = mid; } return (lo + hi) / 2; };
const phFlank = (s, y, inset = 0) => { const p = phSkin(s, phAngY(s, y)); return [p[0] - inset, p[1], p[2]]; };
// The tail fin, grown out of the stalk at 0.76: f is how far along it (0 the stalk, 1 its rear edge), a as in
// phSkin; v is how far up the fin that is. Its upper and lower edge spread apart; the rear edge is notched, with
// the lower lobe the longer; it is thick in the two lobes (the lower one stout, the upper one slender), thin in
// the web between them and in the keel under the lower lobe
const PH_FIN = [0.105, -0.085, 1.3, 0.9];   // where its upper and its lower edge end, and how they get there
const phFinEnd = (v) => 0.925 + 0.075 * exp(-(((v - 0.12) / 0.16) ** 2)) + 0.020 * exp(-(((v - 0.93) / 0.10) ** 2));
const phFin = (f, a) => {
  const [T0, B0, W0] = phAt(0.76), c = cos(a), v = (1 + sin(a)) / 2;
  const T = T0 + (PH_FIN[0] - T0) * pow(f, PH_FIN[2]), B = B0 + (PH_FIN[1] - B0) * pow(f, PH_FIN[3]);
  const lobe = max(exp(-(((v - 0.16) / 0.085) ** 2)), 0.5 * exp(-(((v - 0.92) / 0.045) ** 2)), 0.16);
  const th = mix(W0 * abs(c), mix(0.012, 0.0022, pow(f, 0.8)) * lobe * pow(abs(c), 0.6), sstep(0, 0.3, f));
  return [(c < 0 ? -1 : 1) * th, B + (T - B) * v, 0.5 - (0.76 + f * (phFinEnd(v) - 0.76))];
};
// The right eye: s0, y0 the middle of the orbit on the flank; a, b its half axes (along the body and up); c the
// place on the skin there, n the way the skin looks, t1 back along the body, t2 up along the skin; A, B, C the
// half axes of the ball (C: outwards), which sits `sink` under the skin, so it stands out by 0.006
const PH_EYE = (() => {
  const { sub, crs, nrm } = PHV, s0 = 0.070, y0 = 0.004, e = 1e-3, a = phAngY(s0, y0), c = phSkin(s0, a);
  const t1 = nrm(sub(phSkin(s0 + e, a), phSkin(s0 - e, a)));
  let n = nrm(crs(sub(phSkin(s0, a + e), phSkin(s0, a - e)), t1)); if (n[0] < 0) n = n.map((v) => -v);
  let t2 = crs(n, t1); if (t2[1] < 0) t2 = t2.map((v) => -v);
  const sink = 0.005;
  return { s0, y0, a: 0.024, b: 0.015, c, n, t1, t2, A: 0.0235, B: 0.0145, C: 0.011, c0: [c[0] - n[0] * sink, c[1] - n[1] * sink, c[2] - n[2] * sink] };
})();
// where a pectoral flap is fixed: from s = PH_FLAP[0] over PH_FLAP[1], this far above the widest place of the
// section; PH_FLAP[3]: how wide it is at its rear edge; PH_FLAP[4]: how far it points down (radians)
const PH_FLAP = [0.105, 0.28, 0.008, 0.055, 0.16];
const phFlapY = (s) => { const [T, B] = phAt(s); return B + (T - B) * phWide(s) + PH_FLAP[2]; };

function meshPhlebolepis(lo = 0) {
  const m = new Mesh(), { sub, crs, dot, nrm } = PHV;
  const pos = (i) => [m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2]];
  // one face, turned so that its outer side looks the way `out` does
  const face = (a, b, c, d, out) => { const pa = pos(a); let n = crs(sub(pos(b), pa), sub(pos(c), pa)); if (hypot(n[0], n[1], n[2]) < 1e-14) n = crs(sub(pos(c), pa), sub(pos(d), pa)); dot(n, out) >= 0 ? m.quad(a, b, c, d) : m.quad(a, d, c, b); };
  const tri = (a, b, c, out) => { const pa = pos(a); dot(crs(sub(pos(b), pa), sub(pos(c), pa)), out) >= 0 ? m.tri(a, b, c) : m.tri(a, c, b); };
  // the faces between rows of points, all turned the same way: so that the one at (j0, k0) looks the way `out` does
  const grid = (rows, out, ring, j0, k0) => {
    const N = rows[0].length, J = rows.length - 1, K = ring ? N : N - 1, q = (j, k) => [rows[j][k], rows[j][(k + 1) % N], rows[j + 1][(k + 1) % N], rows[j + 1][k]];
    const [a, b, c] = q(j0, k0), pa = pos(a), fl = dot(crs(sub(pos(b), pa), sub(pos(c), pa)), out) < 0;
    for (let j = 0; j < J; j++) for (let k = 0; k < K; k++) { const [a, b, c, d] = q(j, k); fl ? m.quad(a, d, c, b) : m.quad(a, b, c, d); }
  };

  // ---------------------------------------------------------------- the body and the tail fin: one skin
  // rings of 32 points: every 0.006 over the mouth, every 0.008 to 0.012 over the rest of the head's front, every
  // 0.02 behind it; ten more along the tail fin
  const NA = lo ? 12 : 32, RS = lo ? [0.002, 0.02, 0.05, 0.09, 0.15, 0.22, 0.30, 0.38, 0.46, 0.54, 0.62, 0.70, 0.76] : [0.002, 0.006];
  if (!lo) {
    for (let s = 0.012; s < 0.0485; s += 0.006) RS.push(+s.toFixed(4));
    RS.push(0.056, 0.064, 0.072, 0.080, 0.090, 0.100, 0.112, 0.125);
    for (let s = 0.145; s < 0.7455; s += 0.02) RS.push(+s.toFixed(4));
    RS.push(0.76);
  }
  const FS = lo ? [0.2, 0.45, 0.7, 0.9, 1] : [0.07, 0.16, 0.27, 0.39, 0.52, 0.65, 0.77, 0.88, 0.96, 1], rings = [];
  for (const s of RS) { const R = []; for (let k = 0; k < NA; k++) R.push(m.v(...phSkin(s, -PI / 2 + TAU * k / NA), 0)); rings.push(R); }
  for (const f of FS) { const R = []; for (let k = 0; k < NA; k++) R.push(m.v(...phFin(f, -PI / 2 + TAU * k / NA), 0.25 * f)); rings.push(R); }
  grid(rings, [1, 0, 0], true, lo ? 4 : 20, NA / 4);
  {
    // the blunt front, closed with a point; the rear edge of the fin, closed with a strip between its two sides
    const [T0, B0] = phAt(0), nose = m.v(0, (T0 + B0) / 2, 0.5, 0), Z = rings[rings.length - 1];
    for (let k = 0; k < NA; k++) tri(nose, rings[0][k], rings[0][(k + 1) % NA], [0, 0, 1]);
    for (let k = 0; k < NA / 2; k++) face(Z[k], Z[k + 1], Z[(NA - k - 1) % NA], Z[(NA - k) % NA], [0, 0, -1]);
  }

  // ---------------------------------------------------------------- the eyes
  // The ball: an oval sunk under the skin, so that it rises out of the orbit by 0.006. Round it the two larger
  // scales of the orbit, one above and one below, as a low rim that the ball comes out from under: built on the
  // skin itself, higher above and below than before and behind. Iris and pupil are the shader's (eyeIris)
  if (!lo) for (const sx of [1, -1]) {
    const E = PH_EYE, nO = [sx * E.n[0], E.n[1], E.n[2]];
    const at3 = (u, v, h) => [sx * (E.c0[0] + E.t1[0] * u + E.t2[0] * v + E.n[0] * h), E.c0[1] + E.t1[1] * u + E.t2[1] * v + E.n[1] * h, E.c0[2] + E.t1[2] * u + E.t2[2] * v + E.n[2] * h];
    const top = m.v(...at3(0, 0, E.C), -1), rows = [];
    for (let k = 1; k <= 5; k++) { const la = k / 5 * 1.75, row = []; for (let q = 0; q < 16; q++) { const b = q / 16 * TAU; row.push(m.v(...at3(E.A * sin(la) * cos(b), E.B * sin(la) * sin(b), E.C * cos(la)), -1)); } rows.push(row); }
    for (let q = 0; q < 16; q++) tri(top, rows[0][q], rows[0][(q + 1) % 16], nO);
    grid(rows, nO, true, 0, 0);
    const rim = [];
    for (const [r, h, ax] of [[1.75, -0.0020, 0.56], [1.38, 0.0055, 0.58], [1.10, 0.0090, 0.60], [0.94, 0.0040, 0.62], [0.86, -0.0030, 0.64]]) {
      const row = [];
      for (let q = 0; q < 20; q++) {
        const b = q / 20 * TAU, p = phFlank(E.s0 + r * E.a * cos(b), E.y0 + r * E.b * sin(b)), hh = h > 0 ? h * (0.30 + 0.70 * abs(sin(b))) : h;
        row.push(m.v(sx * (p[0] + E.n[0] * hh), p[1] + E.n[1] * hh, p[2] + E.n[2] * hh, ax));
      }
      rim.push(row);
    }
    grid(rim, nO, true, 1, 5);
  }

  // ---------------------------------------------------------------- the pectoral flaps
  // "Extremely thin", three-cornered, fixed along the inner edge. Two skins with a thickness between them, a
  // little thicker along the outer (leading) edge, whose row of scales is the larger one; the root lies inside
  // the body, thick and round there, so that the flap grows out of the flank. It stands out and 9 degrees down
  // (e), its rear edge a little convex and its outer corner round (after the critic of step 3). Step 4 of the
  // plan: it ends in a thin edge (a thirteenth of its thickness at the root), and its aux says how far out from
  // the root a point is and on which side (0.30 to 0.345 above, 0.355 to 0.40 below), so that the shader can lay
  // the scales of the flank over both sides. The edge is two rows of points in one place, one for each side
  for (const sx of [1, -1]) {
    const NU = lo ? 4 : 9, WS = lo ? [0, 0.6] : [0, 0.4, 0.75, 0.93], TH = lo ? [0.008, 0.002] : [0.0105, 0.0048, 0.0018, 0.0008], n = WS.length;
    const D = [cos(PH_FLAP[4]), -sin(PH_FLAP[4])], rows = [];
    for (let j = 0; j <= NU; j++) {
      const u = j / NU, s = PH_FLAP[0] + PH_FLAP[1] * u, R = phFlank(s, phFlapY(s), 0.004), wd = (0.004 + PH_FLAP[3] * pow(u, 1.15)) * (1 - 0.22 * sstep(0.82, 1, u)), tp = (0.3 + 0.7 * sstep(0, 0.3, u)) * (1 - 0.45 * sstep(0.8, 1, u));
      const P = (w, t, dn) => m.v(sx * (R[0] + D[0] * wd * w - D[1] * t * tp), R[1] + D[1] * wd * w + D[0] * t * tp, R[2] - 0.02 * u * u * w - 0.014 * pow(u, 5) * sin(PI * min(w, 1)), (dn ? 0.355 : 0.30) + 0.045 * w);
      const row = []; for (let q = 0; q < n; q++) row.push(P(WS[q], TH[q], 0)); row.push(P(1, 0, 0), P(1, 0, 1)); for (let q = n - 1; q >= 0; q--) row.push(P(WS[q], -TH[q], 1));
      rows.push(row);
    }
    grid(rows, [0, 1, 0], false, NU >> 1, 1);
    const Z = rows[NU];
    for (let q = 0; q < n - 1; q++) face(Z[q], Z[q + 1], Z[2 * n - q], Z[2 * n + 1 - q], [0, 0, -1]);
    tri(Z[n - 1], Z[n], Z[n + 2], [0, 0, -1]);
  }

  // ---------------------------------------------------------------- the dorsal and the anal fin
  // A fin is a wing: front edge LE and rear edge TE as points from root to tip, a section like a wing between
  // them. th(t) is half its thickness. The root lies inside the body. Both are small and low, "little elevated
  // above the profile" of the stalk
  const wing = (LE, TE, th, aux, N) => {
    const le = curve(LE, N), te = curve(TE, N), C = [0, 0.15, 0.5, 1], rs = []; let n = null;
    for (let k = 0; k <= N; k++) {
      const a = le[k], c = sub(te[k], a), sp = sub(le[min(k + 1, N)], le[max(k - 1, 0)]); let nn = nrm(crs(c, sp));
      if (hypot(c[0], c[1], c[2]) < 1e-4 || (n && dot(nn, n) < 0.5)) nn = n; n = nn;
      const h = th(k / N), ring = [], P = (q, sg) => { const f = sg * h * 2.598 * sqrt(C[q]) * (1 - C[q]); return m.v(a[0] + c[0] * C[q] + n[0] * f, a[1] + c[1] * C[q] + n[1] * f, a[2] + c[2] * C[q] + n[2] * f, aux); };
      for (let q = 0; q < 4; q++) ring.push(P(q, 1));
      for (let q = 2; q > 0; q--) ring.push(P(q, -1));
      rs.push(ring);
    }
    const q0 = pos(rs[0][1]), fn = crs(sub(pos(rs[0][2]), q0), sub(pos(rs[1][1]), q0)), n1 = nrm(crs(sub(te[0], le[0]), sub(le[1], le[0]))), flip = dot(fn, n1) < 0;
    for (let k = 0; k < N; k++) for (let e = 0; e < 6; e++) { const e2 = (e + 1) % 6; flip ? m.quad(rs[k][e], rs[k + 1][e], rs[k + 1][e2], rs[k][e2]) : m.quad(rs[k][e], rs[k][e2], rs[k + 1][e2], rs[k + 1][e]); }
  };
  const V = (s, y) => [0, y, 0.5 - s], top = (s) => phAt(s)[0], bot = (s) => phAt(s)[1], thin = (r) => (t) => r * (1 - 0.75 * t) + 0.0006;
  wing([V(0.655, top(0.655) - 0.005), V(0.682, top(0.682) + 0.012), V(0.704, top(0.704) + 0.022)],
    [V(0.717, top(0.717) - 0.004), V(0.718, top(0.718) + 0.009), V(0.711, top(0.711) + 0.0205)], thin(0.0038), 0.50, lo ? 3 : 6);
  wing([V(0.700, bot(0.700) + 0.005), V(0.723, bot(0.723) - 0.010), V(0.741, bot(0.741) - 0.018)],
    [V(0.752, bot(0.752) + 0.004), V(0.754, bot(0.754) - 0.007), V(0.748, bot(0.748) - 0.0165)], thin(0.0035), 0.45, lo ? 3 : 6);
  return m;
}

// ---------------------------------------------------------------- shaders
// The body at 20 places from the snout to the stalk (closer together at the front: place k is at 0.76 (k / 19)^2):
// back, belly, half width, and how many scales lie between the snout and there. A scale is 0.011 long where the
// body is thickest and smaller where it is thinner (e: by the girth to the power 0.6)
const PH_TAB = (() => {
  const hp = (s) => { const [T, B, W] = phAt(s); return PI / 2 * (W + (T - B) / 2); }, len = (s) => 0.011 * pow(hp(s) / hp(0.30), 0.6);
  const T = [], B = [], W = [], G = []; let g = 0, s0 = 0;
  for (let k = 0; k < 20; k++) {
    const s = 0.76 * (k / 19) ** 2, a = phAt(s);
    for (let q = 0; q < 64; q++) g += (s - s0) / 64 / len(s0 + (s - s0) * (q + 0.5) / 64);
    s0 = s; T.push(a[0]); B.push(a[1]); W.push(a[2]); G.push(g);
  }
  const f = (A, d) => A.map((v) => +v.toFixed(d)).join(',');
  return { T: f(T, 4), B: f(B, 4), W: f(W, 4), G: f(G, 2) };
})();
const phV3 = (v) => 'vec3f(' + v.map((x) => +x.toFixed(4)).join(',') + ')';
// Where a shoal lets a small group go (phPart): the straight legs of each path of SEA_WAYS.phlebolepis on which it has
// room to the sides, the two longest of 13 m and more: [the point where the first begins, its metres, how many points
// later the second begins, its metres]; 0 metres: no such leg. PH_LEG: the same by the number a path has in SEA_P.
// PH_SL: how many metres of its way a fish takes at the least for each metre to the side
const PH_SL = 5.5, PH_LEG = [];
const PH_LEGS = SEA_WAYS.phlebolepis.map((w) => {
  const n = 4 * w.n, R = [];
  const free = (k) => { SK[9] = (k % n) / 4; seaAt(w.o, w.n); const l = hypot(SK[3], SK[5]); return SK[10] > 0.62 && abs(SK[3] * SK[8] - SK[5] * SK[6]) < 0.05 * l * l * l; };
  let k0 = 0; while (k0 < n && free(k0)) k0++;
  for (let k = k0, s = -1; k <= k0 + n; k++) { const f = k < k0 + n && free(k); if (f && s < 0) s = k; if (!f && s >= 0) { if ((k - s) / 4 * w.h >= 13) R.push([s, k - s]); s = -1; } }
  R.sort((a, b) => b[1] - a[1]); const [a, b] = [R[0] || [0, 0], R[1] || [0, 0]], [p, q] = b[1] && b[0] < a[0] ? [b, a] : [a, b];
  // (to a hundredth, as the shader has them)
  return PH_LEG[w.o] = [(p[0] % n) / 4, p[1] / 4 * w.h, q[1] ? (q[0] - p[0]) / 4 : 9999, q[1] / 4 * w.h].map((v) => round(v * 100) / 100);
});
SEA_WAYS.phlebolepis.forEach((w, k) => { if (!PH_LEGS[k][1]) PH_LEG[w.o] = 0; });
const PH_LEGW = PH_LEGS.map((L, k) => (L[1] ? `if (o == ${SEA_WAYS.phlebolepis[k].o}) { return vec4f(${L.map((v) => v.toFixed(2)).join()}); }` : '')).join('');
const S_PHLEB = /*wgsl*/`
// Instance: a = the path of its shoal (where it begins in SEA_P, how many points it has, the metres from one to
// the next) and the point of it at which the middle of the shoal is at time 0. b.x = seed of the fish, b.y = pace
// of the shoal in m/s (above 0: the way round is the path's), b.z = length in metres (world.js sets it so that
// the fish beats a whole number of 64ths of a beat a second), b.w = seed of the shoal.

// back (x), belly (y) and half width (z) of the body at s, and how many scales lie before it (w)
fn phBody(s: f32) -> vec4f {
  var T = array<f32, 20>(${PH_TAB.T});
  var B = array<f32, 20>(${PH_TAB.B});
  var W = array<f32, 20>(${PH_TAB.W});
  var G = array<f32, 20>(${PH_TAB.G});
  let f = clamp(sqrt(sat(s / .76)) * 19., 0., 18.999); let k = i32(f); let u = f - f32(k);
  return vec4f(mix(T[k], T[k + 1], u), mix(B[k], B[k + 1], u), mix(W[k], W[k + 1], u), mix(G[k], G[k + 1], u));
}
// What the shoal with the seed gs and the pace v0 is like: x how fast it swerves to a side (m/s), y the seconds a
// turn takes, z its swerves a second (one swerve: out to one side and back, in 12 to 18 s), w the metres a fish
// swims a second in the mean (the swerves make its way longer than the path). phSize: half its length, its width
// and its height in metres, from 60 fish (1.0, 0.34, 0.24) to 300 (2.1, 0.60, 0.40): world.js takes the number
// of its fish from the same seed
fn phSchool(gs: f32, v0: f32) -> vec4f {
  let w = v0 * (.24 + .07 * seaH(gs, 8.3)); let tq = .9 + .3 * seaH(gs, 4.7);
  let kz = (228. + floor(seaH(gs, 13.7) * 114.)) / 4096.;
  return vec4f(w, tq, kz, v0 + .5 * w * w / v0 * (1. - .8658 * tq * kz));
}
fn phSize(gs: f32) -> vec3f { let q = seaH(gs, 21.3); return vec3f(1. + 1.1 * q, .34 + .26 * q, .24 + .16 * q); }
// The small groups (step 7b of docs/briefs/silurian-plan.md): on the straight legs of a path, where it has room, ten
// to thirty fish that swim side by side leave the shoal, swim 0.9 to 1.2 m beside it and join it again. They do it by
// the way and not by the clock, so none of them sets out where the shoal is about to turn or to go into a channel.
// phLeg: the one or two such legs of a path (PH_LEGS below): the point where the first begins, its metres, how many
// points later the second begins, its metres. Which fish: a slice of the shoal round xk, half as thick as hw (as shares
// of half its length); four slices take turns, so that it can be counted how often a fish has gone along (phPartOf in
// JavaScript). u, rn: where the fish is on its path and in which round. x: how far to the side it is, in metres, y: how
// fast that changes, to a metre of its way; z: how many more beats of its tail that has taken (counted as b2 in phMove
// is; a whole number on a leg, so that nothing jumps where the leg ends). kv: the turns of b2 to a metre of its way
fn phLeg(o: i32) -> vec4f {
${PH_LEGW}
  return vec4f(0.);
}
fn phPart(gs: f32, o: i32, pn: f32, h: f32, u: vec2f, xi: f32, s: f32, kv: f32) -> vec3f {
  let L = phLeg(o); if (L.y == 0.) { return vec3f(0.); }
  let q0 = u.x - L.x; let bk = step(q0, -.00001); let q = q0 + bk * pn; let j = step(L.z, q);
  let e0 = u.y - bk + 2. * j; let e = e0 - 4. * floor(e0 / 4.); let len = mix(L.y, L.w, j);
  let xk = 1.6 * fract(seaH(gs, 51.7) + .618034 * e) - .8;
  let hw = min((10. + 20. * fract(seaH(gs, 63.3) + .38 * e)) / (60. + 240. * seaH(gs, 21.3)), .3);
  if (abs(xi - xk) > hw) { return vec3f(0.); }
  let Lt = .5 * len - 1.25; let A = min(.5 + 1.2 * phSize(gs).y, Lt / ${PH_SL.toFixed(1)});
  let x = (q - j * L.z) * h - .3 * seaH(s, 37.7); let u1 = x / Lt; let u2 = (x + .3 - len) / Lt + 1.;
  let sg = select(-1., 1., fract(seaH(gs, 71.9) + .29 * e) > .5);
  return vec3f(sg * A * (seaQ(u1) - seaQ(u2)), sg * A * (seaQ1(u1) - seaQ1(u2)) / Lt, .5 * round(1.428571 * A * A / Lt * kv) * (phW(u1) + phW(u2)));
}
// (how much of the longer way of a swerve to the side lies behind it, x of the time through it: the integral of
// seaQ1 squared)
fn phW(x0: f32) -> f32 { let x = sat(x0); let x4 = x * x * x * x; return 630. * x4 * x * (.2 + x * (x * (.8571429 + x * (x * .1111111 - .5)) - .6666667)); }
// What one fish is doing at the time t: phMove here, and again in JavaScript below (change one, change the
// other). It is kentMove of the Devonian as it is now (its swimmers_kentuckia.js), for a smaller fish in a
// smaller and denser shoal, and with the room of the path. All numbers are estimates: nothing of how a thelodont
// swam is in a fossil.
// The shoal follows its path, and its pace swells and ebbs by a sixth on two slow clocks. Its shape lives: it
// stretches into a band when it speeds up and bunches when it slows, it draws together across when it turns, and
// its outline is bent by three slow waves that never come round together. It does not swim straight along the
// path: it holds a course to one side of it, then turns to the other, twice in 12 to 18 s at moments that differ
// from one time to the next. The fish in front turns first and the last one 0.3 to 0.6 s later, so the turn runs
// through the shoal as a wave. Each fish keeps a place in the shoal and wanders about it on three clocks of its
// own, a fish at the edge three times as far as one in the middle. Every 7 to 15 s, in about every second cycle,
// a fish darts ahead by 0.14 to 0.24 m and falls back. On a straight leg of the path a small group leaves the shoal
// and joins it again (phPart). A fish that is ahead of its place is that much earlier on
// the course of the shoal.
// The room of the path (the fourth number of its points, 1 in open water, down to 0.38 in a channel) draws all
// of that together to the sides and up and down: the shoal narrows where the reef does, and a fish swims inwards
// while it narrows.
// Its tail beats once per 0.7 body lengths of the way it really makes: with the swerve, the stretching and the
// dart, and with the bends of the path, on whose outside a fish has further to swim (pt.w, SEA_Q in
// swimmers.js). p its middle, T the way it heads, kl how
// sharply it turns (per body length), vr its speed against its pace, bp the phase of the tail, amp how wide it
// beats (1 cruising, 2.2 in a dart), fin.x the angle of the pectoral flaps (+ up), fin.y the bend of the start of
// a dart, rb its bank, bd the metres its tail has beaten for
struct PhMove { p: vec3f, T: vec3f, kl: f32, vr: f32, bp: f32, amp: f32, mo: f32, fin: vec2f, rb: f32, bd: f32 }
fn phMove(a: vec4f, b: vec4f, t: f32) -> PhMove {
  var m: PhMove;
  let s = b.x; let gs = b.w; let sz = b.z; let pn = a.y; let o = i32(a.x);
  let v0 = abs(b.y); let dr = sign(b.y);
  let sc = phSchool(gs, v0); let w = sc.x; let tq = sc.y; let kz = sc.z; let vm = sc.w; let Z = phSize(gs);
  // ---- its place in the shoal: xi along it (1 the first, -1 the last), rd and az where in the disc across it
  let xi = 2. * seaH(s, 97.3) - 1.; let az = TAU * seaH(s, 173.7); let rd = sqrt(seaH(s, 311.9));
  let tp = sqrt(1. - .85 * xi * xi); let edge = max(abs(xi), rd); let E = .35 + .8 * edge * edge;
  // ---- its own wandering about its place: ahead, to the side, up and down (a turn of each in 11 to 25 s)
  let ka = (164. + floor(seaH(s, 57.1) * 123.)) / 4096.; let kd = (164. + floor(seaH(s, 131.3) * 123.)) / 4096.;
  let kv = (164. + floor(seaH(s, 211.7) * 205.)) / 4096.;
  let qa = TAU * (seaTurns(t, ka, 4096.) + seaH(s, 61.7)); let qs = TAU * (seaTurns(t, kd, 4096.) + seaH(s, 83.1));
  let qv = TAU * (seaTurns(t, kv, 4096.) + seaH(s, 29.9));
  let wa = .04 * E * sin(qa); let ws = .07 * E * sin(qs); let wu = .06 * E * sin(qv);
  // ---- the dart: every 7 to 15 s a fish may shoot ahead (in about every second cycle), out to one side, then
  // fall back to its place over some 5 s. It starts with a quick bend of the body. tau: seconds since this
  // cycle's dart began
  let kt = (273. + floor(seaH(s, 53.9) * 313.)) / 4096.; let dof = seaH(s, 91.7);
  let dx = fract(seaTurns(t, kt, 4096.) + dof); let dk = round(t * kt + dof - dx); let tau = dx / kt;
  let dOn = step(.5, seaScat(dk, s));
  let dd = (.14 + .10 * seaScat(dk, s + .31)) * dOn;     // how far ahead, m
  let dj = (seaScat(dk, s + .57) - .5) * .6 * dd;        // how far out to the side, m
  let ga = seaSS(0., .5, tau); let gb = seaSS(1.2, 6.9, tau);
  let xo = ga.x * (1. - gb.x); let xv = ga.y * (1. - gb.x) - ga.x * gb.y;   // the dart and its rate
  let sprint = dOn * ss(0., .12, tau) * (1. - ss(.45, .9, tau));
  let brake = dOn * ss(.5, .8, tau) * (1. - ss(1.4, 2.4, tau));
  // ---- its own time on the course of the shoal: ahd, the metres it is ahead of its place, make it that much
  // earlier (dl seconds), and tr is how fast its time runs against the clock (below 1 while it falls back)
  // (kh, half its beats a second in the mean, a whole number of 64ths: so it is the same number here and in the
  // zoo, and seaTurns keeps it exact)
  let kh = max(round(vm * 64. / (1.4 * sz)), 1.) / 64.;
  let ahd = wa + dd * xo; let dl = ahd / v0; let tr = 1. + (TAU * ka * .04 * E * cos(qa) + dd * xv) / v0;
  // ---- the pace of the shoal: sw how much faster than v0 (as a part of it), D the metres that has put it
  // ahead, st how much longer than in the mean it is
  let p1 = TAU * (seaTurns(t, 68. / 4096., 4096.) + seaH(gs, 5.3) + dl * 68. / 4096.);
  let p2 = TAU * (seaTurns(t, 42. / 4096., 4096.) + seaH(gs, 9.7) + dl * 42. / 4096.);
  let sw = .11 * sin(p1) + .05 * sin(p2); let st = .11 * sin(p1) + .15 * sin(p2);
  let D = 0. - v0 * (.11 * cos(p1) / (TAU * 68. / 4096.) + .05 * cos(p2) / (TAU * 42. / 4096.));
  // ---- the swerve, by the clock of this fish (the turn reaches it later the further back it swims). tc:
  // seconds into the cycle; u1, u2: how far into its two turns; gq: 1 on the course to one side, -1 to the other;
  // Y: the metres that has carried it to the side; gd: how fast gq changes; bn: 1 round a turn; dev: the seconds
  // of way the turns have cost it in this cycle, against the mean
  let zo = seaH(gs, 2.9) + (dl - (.3 + .3 * seaH(gs, 6.1)) * .5 * (1. - xi)) * kz;
  let zx = fract(seaTurns(t, kz, 4096.) + zo); let zk = round(t * kz + zo - zx);
  let P = 1. / kz; let tc = zx * P; let u1 = (tc - P * (.15 + .06 * seaScat(zk, gs))) / tq; let u2 = u1 - .5 * P / tq;
  let gq = 1. - 2. * seaQ(u1) + 2. * seaQ(u2);
  let Y = w * (tc - 2. * tq * (seaQ0(u1) - seaQ0(u2)));
  let gd = 2. * (seaQ1(u2) - seaQ1(u1)) / tq;
  let bn = ss(-1.8, .2 * tq, u1 * tq) * (1. - ss(.8 * tq, tq + 2.2, u1 * tq)) + ss(-1.8, .2 * tq, u2 * tq) * (1. - ss(.8 * tq, tq + 2.2, u2 * tq));
  let dev = .8658 * tq * zx - tq * (seaTurnH(u1) + seaTurnH(u2));
  // ---- the shape of the shoal: half its length, its width and its height; and the slow waves in its outline
  let La = Z.x * (1. + st); let Lw = Z.y * (1. - .6 * st - .08 * bn); let Lv = Z.z * (1. - .4 * st - .08 * bn);
  let o1 = TAU * (seaTurns(t, 46. / 4096., 4096.) + seaH(gs, 7.9)); let o2 = TAU * (seaTurns(t, 74. / 4096., 4096.) + seaH(gs, 3.1));
  let o3 = TAU * (seaTurns(t, 31. / 4096., 4096.) + seaH(gs, 1.7));
  let wps = .17 * sin(2.1 * xi + o1) + .11 * sin(3.7 * xi - o2); let wpv = .12 * sin(2.9 * xi + o3);
  // ---- where that puts it: along the path, and beside it by what the room there leaves of its place
  let pt = seaPathG(o, pn, a.z, v0, dr, a.w, D + xi * La + ahd, t);
  let Tp = normalize(pt.d) * dr; let N = normalize(cross(vec3f(0., 1., 0.), Tp)); let U = cross(Tp, N);
  let sd0 = Y + Lw * tp * rd * cos(az) + wps + ws + dj * xo; let up0 = Lv * tp * rd * sin(az) + wpv + wu;
  let rm = pt.r.x; let pa = phPart(gs, o, pn, a.z, pt.u, xi, s, kh / vm);
  m.p = pt.p + N * (rm * sd0 + pa.x) + U * (rm * up0);
  // ---- the way it heads: the way it moves (the course of the shoal at its own time, to the side and up and down
  // with its own wandering and its dart, and inwards or outwards as the room changes: rt, a second). It bends its
  // body into a turn of the course and leans into it
  let va0 = v0 * (1. + sw); let vs0 = rm * w * gq; let c2 = va0 * va0 + vs0 * vs0;
  let va = va0 * tr; let rt = pt.r.y * dr * va / a.z;
  let vs = vs0 * tr + rm * (TAU * kd * .07 * E * cos(qs) + dj * xv) + rt * sd0 + pa.y * va; let vu = rm * TAU * kv * .06 * E * cos(qv) + rt * up0;
  m.T = normalize(Tp * va + N * vs + U * vu);
  m.kl = rm * w * gd * va0 / c2 * sz / sqrt(c2); m.rb = clamp(.5 * m.kl, -.3, .3); m.vr = sqrt(va * va + vs * vs) / v0;
  // ---- the tail. b2 counts two beats as one turn, for the flaps that move at half the beat
  let b2 = fract(seaTurns(t, kh, 64.) + (D + xi * (La - Z.x) + ahd * vm / v0 + .5 * w * w / v0 * dev - tp * rd * (Z.y * cos(az) * pt.w.x + Z.z * sin(az) * pt.w.y)) * kh / vm + pa.z + seaH(s, 50.3));
  m.bp = TAU * fract(2. * b2); m.amp = 1. + 1.2 * sprint; m.mo = 0.;
  m.fin = vec2f(.10 * sin(TAU * b2 + 3. * s) * (1. - sprint) - .30 * sprint + .35 * brake,
    sign(dj) * .35 * dOn * ss(0., .08, tau) * (1. - ss(.15, .40, tau)));
  m.bd = vm * t;
  return m;
}
@vertex fn vsPhleb(i: VI) -> VO {
  var o: VO;
  let m = phMove(i.a, i.b, g.cam.w); let sz = i.b.z;
  let T = m.T; let S0 = normalize(cross(vec3f(0., 1., 0.), T)); let U0 = cross(T, S0);
  let cr = cos(m.rb); let sr = sin(m.rb); let S = S0 * cr - U0 * sr; let Up = U0 * cr + S0 * sr;
  var l = i.p; var n = i.n.xyz; let lt = i.n.w;
  let u = .5 - l.z;
  // ---- the pectoral flaps turn about the line they are fixed along (+ up): a slow beat at half the tail's; pressed
  // down in the dart; spread up to brake as it slows
  let sx = select(-1., 1., i.p.x >= 0.);
  let pw = step(abs(lt - .345), .06);
  let bd = phBody(u);
  let hg = vec2f(sx * (bd.z - .004), bd.y + (bd.x - bd.y) * (.42 + .08 * ss(.3, .5, u)) + ${PH_FLAP[2]});
  let fa = sx * m.fin.x * pw; let dq = l.xy - hg;
  l = vec3f(hg + vec2f(dq.x * cos(fa) - dq.y * sin(fa), dq.x * sin(fa) + dq.y * cos(fa)), l.z);
  n = vec3f(n.x * cos(fa) - n.y * sin(fa), n.x * sin(fa) + n.y * cos(fa), n.z);
  // ---- the body. A wave runs back along it and grows towards the tail (the whole body of so slender a fish
  // takes part, the flat head least); the two lobes and the web of the tail fin trail a little more ("highly
  // flexible"). Wider in the dart. The start of a dart: for 0.4 s the whole body bends to the side it bolts to. In
  // a turn of the shoal it bends the way it turns
  let A = (.004 + .085 * u * u * (.6 + .4 * u)) * m.amp;
  let wv = m.bp - u * 5.8 - 1.5 * max(u - .76, 0.);
  let cb = m.fin.y + .5 * m.kl;
  l.x += A * sin(wv) + cb * (l.z * l.z - .08);
  let sl = (5.8 + 1.5 * step(.76, u)) * A * cos(wv) + 2. * cb * l.z;
  n = vec3f(n.x + sl * n.z, n.y, n.z - sl * n.x);
  let w = dodge(m.p, .6 * sz + 2. * g.fwd.w, 0., 0.) + (S * l.x + Up * l.y + T * l.z) * sz;
  o.cp = g.vp * vec4f(w, 1.); o.wp = w; o.n = S * n.x + Up * n.y + T * n.z; o.op = i.p; o.sd = i.b.x; o.lt = lt;
  return o;
}

@fragment fn fsPhleb(i: VO, @builtin(front_facing) ff: bool) -> @location(0) vec4f {
  let ns = normalize(i.n) * select(-1., 1., ff);
  let ax = abs(i.op.x); let y = i.op.y; let s = .5 - i.op.z; let lt = i.lt;
  let fw = max(fwidth(i.op.x), max(fwidth(i.op.y), fwidth(i.op.z)));     // how much of the body one pixel covers
  let near = 1. - ss(.0010, .0030, fw);                                    // the scales fade out with distance
  let h1 = hs(i.sd * 7.); let h2 = hs(i.sd * 23.);
  // ---- parts by aux
  let eye = step(lt, -.5); let hull = step(-.5, lt) * step(lt, .27); let flap = step(.28, lt) * step(lt, .42);
  let mfin = step(.42, lt) * step(lt, .55); let rim = step(.55, lt);
  let f = sat(lt / .25) * hull;                                            // how far along the tail fin
  // (a flap: fd 1 on its under side, fu how far out from the root it is, 0 to 1)
  let fd = step(.3504, lt) * flap; let fu = sat((lt - .30 - .055 * fd) / .045) * flap;
  let bd = phBody(min(s, .76));
  // v: how far up the body or the fin (0 the belly line, 1 the back). ang: the same as an angle round the body
  // (0 the flank, PI / 2 the back), which the rows of scales are counted by
  let Tf = mix(bd.x, ${PH_FIN[0]}, pow(f, ${PH_FIN[2]})); let Bf = mix(bd.y, ${PH_FIN[1]}, pow(f, ${PH_FIN[3]}));
  let v = sat((y - Bf) / max(Tf - Bf, .004));
  let yw = bd.y + (bd.x - bd.y) * (.42 + .08 * ss(.3, .5, s));
  let angB = atan2((y - yw) / max(select(yw - bd.y, bd.x - yw, y > yw), .002), ax / max(bd.z, .002));
  let ang = select(angB, asin(clamp(2. * v - 1., -1., 1.)), s > .76);
  // (cs: 1 on the back, -1 on the belly. What a fish shows from above is dark and what it shows from below is
  // pale: so the upper side of a flap has the tone of the back over it, its under side that of the lower flank)
  let cs = mix(sin(ang), mix(.55 + .20 * fu, -.25 - .20 * fu, fd), flap);
  // ---- the scales: rhombs in rows along the body, each with a crest along its middle that rises towards its
  // rear end, where it lies over the next one. A hull of them on the body and on the two lobes of the tail
  // (the rows of the flank run on over both sides of a flap, seven of them from its root to its edge)
  let gs = bd.w + max(s - .76, 0.) / .0055; let rs = mix((ang / 3.14159265 + .5) * 40., 20.5 + (1. - 2. * fd) * 7. * fu, flap);
  let gA = gs + rs; let gB = gs - rs; let fa = fract(gA); let fb = fract(gB);
  let ed = min(min(fa, 1. - fa), min(fb, 1. - fb));
  let groove = 1. - ss(0., .14, ed);
  let crest = 1. - sat(abs(fa - fb) * 1.6);
  let one = hs(floor(gA) * 7.13 + floor(gB) * 3.71 + i.sd * 31.);       // every scale a little different
  // ---- the tail fin: its two lobes (scaled like the body) and the web between them with nine rays
  let lobe = max(exp(0. - pow((v - .16) / .10, 2.)), exp(0. - pow((v - .92) / .06, 2.)));
  let web = hull * ss(.05, .30, f) * (1. - lobe);
  let vr = (v - .27) / .60 * 9.;
  let ray = (1. - ss(.10, .34, abs(fract(vr) - .5))) * ss(.27, .31, v) * (1. - ss(.83, .87, v)) * web;
  // ---- the mouth: the hollow under the front edge, dark inside
  let md = length(vec2f(ax / ${PH_MOUTH[1]}, (s - ${PH_MOUTH[0]}) / ${PH_MOUTH[2]}));
  let mouth = (1. - ss(.55, .95, md)) * step(y, yw - .012) * hull;
  let lip = exp(0. - pow((md - 1.06) / .16, 2.)) * step(y, yw - .012) * hull;
  // ---- the relief, in body lengths: scales on the body (none in the mouth, smaller and flatter on the web),
  // rays on the web, a fine grain on the fins. A flap has the scales of the flank (they are thinner on it, and
  // thinner still towards its edge: it ends soft, with no rim)
  let sc = (hull * (1. - mouth) * (1. - .7 * web) * ss(.004, .02, s) + flap * (.62 - .34 * fu)) * near;
  var hgt = (.0012 * (.20 + .40 * (fa + fb)) * (.45 + .55 * crest) * (1. - groove) - .0006 * groove) * sc;
  hgt += .0010 * ray * near;
  let grain = vn(i.op * 420. + i.sd * 9.);
  hgt += .0004 * grain * (mfin + rim + .5 * flap) * near;
  // ---- the tone: greys and browns of a skin of scales, darker above, paler below (no colour is known, and no
  // pattern has a source), uneven at three sizes (skinTone) and from scale to scale; every fish a little different
  // Step 4 of the plan: never one dark tone. Large: the dark back, the flank and the pale belly, and broad clouds
  // of a third of the fish (skinTone); the border between back and flank wanders. Middle: clouds of a tenth to a
  // fifth of the fish, lighter and darker, strongest on the back and gone on the belly. Fine: every scale its own
  // shade, and a dust of dark dots (skinTone). A flap has all of it: it is skin of the flank, not a part of its own
  let BACK = vec3f(.185, .160, .125); let SIDE = vec3f(.385, .335, .255); let BELLY = vec3f(.680, .650, .570);
  let m1 = fbm(i.op * vec3f(9., 9., 5.) + vec3f(i.sd * 5.3), 3) - .5;
  let csw = cs + .36 * m1 * (1. - flap);
  var alb = mix(mix(BELLY, SIDE, ss(-.90, -.20, csw)), BACK, ss(0., .80, csw));
  alb *= (.88 + .24 * h1) * mix(vec3f(1.04, 1., .94), vec3f(.95, 1., 1.05), h2);
  alb *= 1. + .50 * m1 * ss(-.75, .05, cs);
  alb *= (1. - .04 * groove * sc) * (1. + .30 * (one - .5) * sc);
  // (the flank lies in the shade of a flap just under it, and a flap is darker in the crease it grows out of)
  let fq = sat((s - ${PH_FLAP[0]}) / ${PH_FLAP[1]});
  let fsh = hull * ss(0., .12, fq) * ss(${PH_FLAP[0] + PH_FLAP[1] + 0.03}, ${PH_FLAP[0] + PH_FLAP[1] - 0.03}, s) * ss(yw + .011, yw + .004, y) * ss(yw - .010 - .030 * fq, yw + .002, y);
  alb *= 1. - .24 * fsh - .20 * flap * ss(.16, 0., fu);
  // (the thin parts: a shade darker and greyer, the rays darker still)
  let fins = sat(mfin + web);
  alb = mix(alb, alb * vec3f(.80, .80, .82) * (1. - .14 * ray), fins);
  alb = skinTone(alb, i.op * vec3f(3., 3., 1.7), cs * .6, fins, i.sd);
  alb = mix(alb, vec3f(.045, .030, .026), mouth) * (1. + .10 * lip * (1. - mouth));
  // ---- the eye: the oval ball in its orbit, a dull iris and a pupil that is wider than high, as the ball is
  let e3 = vec3f(ax, y, i.op.z) - ${phV3(PH_EYE.c0)};
  let qe = normalize(vec3f(dot(e3, ${phV3(PH_EYE.n)}) / ${PH_EYE.C}, dot(e3, ${phV3(PH_EYE.t1)}) / ${PH_EYE.A}, dot(e3, ${phV3(PH_EYE.t2)}) / ${PH_EYE.B}));
  alb = mix(alb, eyeIris(qe, vec3f(1., 0., 0.), i.sd, .40) * .55, eye);
  // (shade where the ball comes out from under the scales of the orbit)
  alb *= 1. - .45 * eye * ss(.62, .30, qe.x) - .40 * rim * ss(.60, .64, lt);
  // ---- light. The relief is in body lengths: times 0.07 m, the length of the fish. A skin of small crested
  // scales is matte, not glossy (the living model: a small catshark); only the ball of the eye has a gloss. Light
  // comes through the web of the tail and the fins, and a little through the outer edge of a flap
  let n = normalize(mix(skinRelief(ns, i.wp, hgt * .07), ns, eye));
  let c = skinLive(alb, n, ns, i.wp, .12 * flap * ss(.45, 1., fu) + .55 * web + .35 * mfin, grain * (1. - eye), .5 * eye);
  return fin(fog(c, i.wp, zone(i.wp)));
}
`;

// ---------------------------------------------------------------- what it does, in JavaScript
// phSchool and phMove of the shader once more. Change one, change the other. phSchool: into GK[48..51], and the
// size of the shoal into GK[58], GK[59] and GK[61]. phMove: the fish at i of the list a, at the scene time GK[60],
// into GK (see GK in swimmers.js); with mid = 1 not a fish but the middle of its shoal (the place of a fish in the
// very middle that neither wanders nor darts). GK[44..47]: the way the path goes there and half the length of the
// shoal; GK[52]: 1 while it darts; GK[53]: 1 while it turns; GK[54..57]: how far the swerve has carried it to the
// side, how far the swell of the pace has put it ahead, half the width and half the height of the shoal. Its
// clocks from GK[16] on
const phSchool = (gs, v0) => {
  const w = v0 * (0.24 + 0.07 * seaH(gs, 8.3)), tq = 0.9 + 0.3 * seaH(gs, 4.7), kz = (228 + seaHN(gs, 13.7, 114)) / 4096, q = seaH(gs, 21.3);
  GK[48] = w; GK[49] = tq; GK[50] = kz; GK[51] = v0 + 0.5 * w * w / v0 * (1 - 0.8658 * tq * kz);
  GK[58] = 1 + 1.1 * q; GK[59] = 0.34 + 0.26 * q; GK[61] = 0.24 + 0.16 * q;
};
const phW = (x) => { x = clamp(x, 0, 1); return 630 * x ** 5 * (0.2 + x * (x * (0.8571429 + x * (x * 0.1111111 - 0.5)) - 0.6666667)); };
// phPart: the small group that a shoal lets go on the leg of its path it is on. a, i: one of its fish, u: a point of the
// path (as seaAtG gives it). Into PB: 0 the slice's middle, 1 half its thickness, 2 its side, 3 how far it goes, 4 the
// metres that takes, 5 the length of the leg, 6 the metres since its beginning, 7 the round, 8 which leg; 14 the clock of
// the legs. phPartOf: a fish of it, on the leg found last: 9 how far to the side it is, 10 how fast that changes (to a
// metre of its way), 11 its beats for that, 12 the same with all the legs before
const PB = new Float64Array(16);
const phSlice = (gs, e) => { const h = seaH(gs, 51.7) + 0.618034 * e, g = seaH(gs, 63.3) + 0.38 * e, w = (10 + 20 * (g - floor(g))) / (60 + 240 * seaH(gs, 21.3)); PB[0] = 1.6 * (h - floor(h)) - 0.8; PB[1] = w < 0.3 ? w : 0.3; };
const phAside = (gs, len) => min(0.5 + 1.2 * (0.34 + 0.26 * seaH(gs, 21.3)), (0.5 * len - 1.25) / PH_SL), phExtra = (gs, len, kv) => { const A = phAside(gs, len); return round(1.428571 * A * A / (0.5 * len - 1.25) * kv); };
const phPart = (a, i, u) => {
  const L = PH_LEG[a[i]], gs = a[i + 7], pn = a[i + 1], q = (u - L[0]) / pn, zr = floor(q), x = (q - zr) * pn, j = x >= L[2] ? 1 : 0, e0 = zr + 2 * j, e = e0 - 4 * floor(e0 / 4), g = seaH(gs, 71.9) + 0.29 * e;
  phSlice(gs, e); PB[2] = g - floor(g) > 0.5 ? 1 : -1; PB[5] = j ? L[3] : L[1]; PB[3] = phAside(gs, PB[5]); PB[4] = 0.5 * PB[5] - 1.25; PB[6] = (x - j * L[2]) * a[i + 2]; PB[7] = zr; PB[8] = j; PB[14] = 2 * zr + j + min(PB[6] / PB[5], 0.999);
};
const phPartOf = (gs, xi, s, kv) => {
  const x = PB[6] - 0.3 * seaH(s, 37.7), u1 = x / PB[4], u2 = (x + 0.3 - PB[5]) / PB[4] + 1, on = abs(xi - PB[0]) <= PB[1] ? 1 : 0, A = on * PB[2] * PB[3];
  PB[9] = A * (seaQ(u1) - seaQ(u2)); PB[10] = A * (seaQ1(u1) - seaQ1(u2)) / PB[4]; PB[11] = on * 0.5 * phExtra(gs, PB[5], kv) * (phW(u1) + phW(u2));
};
// (the beats of all the legs before this one, for the checks alone: L the legs of its path)
const phPartAll = (gs, xi, L, kv) => {
  let all = 0; const m0 = PB[0], m1 = PB[1];
  for (let l = 0; l < 2; l++) {
    const n = PB[7] + (l < PB[8] ? 1 : 0), B = L[2 * l + 1] ? phExtra(gs, L[2 * l + 1], kv) : 0, c = floor(n / 4);
    for (let r = 0; r < 4; r++) { phSlice(gs, (r + 2 * l) % 4); if (abs(xi - PB[0]) <= PB[1]) all += B * (c + (r < n - 4 * c ? 1 : 0)); }
  }
  PB[0] = m0; PB[1] = m1; PB[12] = PB[11] + all;
};
const phMove = (a, i, mid) => {
  const t = GK[60], s = a[i + 4], gs = a[i + 7], sz = a[i + 6], pn = a[i + 1], hp = a[i + 2], v0 = abs(a[i + 5]), dr = a[i + 5] < 0 ? -1 : 1;
  phSchool(gs, v0); const w = GK[48], tq = GK[49], kz = GK[50], vm = GK[51], Z0 = GK[58], Z1 = GK[59], Z2 = GK[61];
  const xi = mid ? 0 : 2 * seaH(s, 97.3) - 1, az = TAU * seaH(s, 173.7), rd = mid ? 0 : sqrt(seaH(s, 311.9));
  const tp = sqrt(1 - 0.85 * xi * xi), edge = max(abs(xi), rd), E = mid ? 0 : 0.35 + 0.8 * edge * edge;
  const ka = (164 + seaHN(s, 57.1, 123)) / 4096, kd = (164 + seaHN(s, 131.3, 123)) / 4096, kv = (164 + seaHN(s, 211.7, 205)) / 4096;
  const ca = t * ka + seaH(s, 61.7), cs = t * kd + seaH(s, 83.1), cv = t * kv + seaH(s, 29.9);
  const wa = 0.04 * E * sin(TAU * ca), ws = 0.07 * E * sin(TAU * cs), wu = 0.06 * E * sin(TAU * cv);
  const kt = (273 + seaHN(s, 53.9, 313)) / 4096, dc = t * kt + seaH(s, 91.7), dk = floor(dc), tau = (dc - dk) / kt;
  const dOn = !mid && seaScat(dk, s) >= 0.5 ? 1 : 0, dd = (0.14 + 0.10 * seaScat(dk, s + 0.31)) * dOn, dj = (seaScat(dk, s + 0.57) - 0.5) * 0.6 * dd;
  const gax = sstep(0, 0.5, tau), gay = seaS1(0, 0.5, tau), gbx = sstep(1.2, 6.9, tau), gby = seaS1(1.2, 6.9, tau);
  const xo = gax * (1 - gbx), xv = gay * (1 - gbx) - gax * gby;
  const sprint = dOn * sstep(0, 0.12, tau) * (1 - sstep(0.45, 0.9, tau)), brake = dOn * sstep(0.5, 0.8, tau) * (1 - sstep(1.4, 2.4, tau));
  const kh = max(round(vm * 64 / (1.4 * sz)), 1) / 64, ahd = wa + dd * xo, dl = ahd / v0, tr = 1 + (TAU * ka * 0.04 * E * cos(TAU * ca) + dd * xv) / v0;
  const c1 = (t + dl) * 68 / 4096 + seaH(gs, 5.3), c2 = (t + dl) * 42 / 4096 + seaH(gs, 9.7), p1 = TAU * c1, p2 = TAU * c2;
  const sw = 0.11 * sin(p1) + 0.05 * sin(p2), st = 0.11 * sin(p1) + 0.15 * sin(p2), D = -v0 * (0.11 * cos(p1) / (TAU * 68 / 4096) + 0.05 * cos(p2) / (TAU * 42 / 4096));
  const zc = t * kz + seaH(gs, 2.9) + (dl - (0.3 + 0.3 * seaH(gs, 6.1)) * 0.5 * (1 - xi)) * kz, zk = floor(zc), zx = zc - zk;
  const P = 1 / kz, tc = zx * P, u1 = (tc - P * (0.15 + 0.06 * seaScat(zk, gs))) / tq, u2 = u1 - 0.5 * P / tq, x1 = u1 * tq, x2 = u2 * tq;
  const gq = 1 - 2 * seaQ(u1) + 2 * seaQ(u2), Y = w * (tc - 2 * tq * (seaQ0(u1) - seaQ0(u2))), gd = 2 * (seaQ1(u2) - seaQ1(u1)) / tq;
  const bn = sstep(-1.8, 0.2 * tq, x1) * (1 - sstep(0.8 * tq, tq + 2.2, x1)) + sstep(-1.8, 0.2 * tq, x2) * (1 - sstep(0.8 * tq, tq + 2.2, x2));
  const dev = 0.8658 * tq * zx - tq * (seaTurnH(u1) + seaTurnH(u2));
  const La = Z0 * (1 + st), Lw = Z1 * (1 - 0.6 * st - 0.08 * bn), Lv = Z2 * (1 - 0.4 * st - 0.08 * bn);
  const e1 = t * 46 / 4096 + seaH(gs, 7.9), e2 = t * 74 / 4096 + seaH(gs, 3.1), e3 = t * 31 / 4096 + seaH(gs, 1.7);
  const wps = mid ? 0 : 0.17 * sin(2.1 * xi + TAU * e1) + 0.11 * sin(3.7 * xi - TAU * e2), wpv = mid ? 0 : 0.12 * sin(2.9 * xi + TAU * e3);
  const pts = seaAtG(a, i, D + xi * La + ahd), rm = SK[10], Lg = PH_LEG[a[i]];
  if (!mid && Lg) { phPart(a, i, pts); phPartOf(gs, xi, s, kh / vm); phPartAll(gs, xi, Lg, kh / vm); } else PB.fill(0);
  // (Tp along the path, N level and to its side, U up from the two)
  const tl = dr / sqrt(SK[3] * SK[3] + SK[4] * SK[4] + SK[5] * SK[5]), tx = SK[3] * tl, ty = SK[4] * tl, tz = SK[5] * tl, nl = sqrt(tx * tx + tz * tz), nx = tz / nl, nz = -tx / nl;   // (not hypot: it allocates)
  const ux = ty * nz, uy = tz * nx - tx * nz, uz = -ty * nx;
  const sd0 = Y + Lw * tp * rd * cos(az) + wps + ws + dj * xo, up0 = Lv * tp * rd * sin(az) + wpv + wu, side = rm * sd0 + PB[9], up = rm * up0;
  GK[0] = SK[0] + nx * side + ux * up; GK[1] = SK[1] + uy * up; GK[2] = SK[2] + nz * side + uz * up;
  const va0 = v0 * (1 + sw), vs0 = rm * w * gq, q2 = va0 * va0 + vs0 * vs0;
  const va = va0 * tr, rt = SK[11] * dr * va / hp;
  const vs = vs0 * tr + rm * (TAU * kd * 0.07 * E * cos(TAU * cs) + dj * xv) + rt * sd0 + PB[10] * va, vu = rm * TAU * kv * 0.06 * E * cos(TAU * cv) + rt * up0;
  const hx = tx * va + nx * vs + ux * vu, hy = ty * va + uy * vu, hz = tz * va + nz * vs + uz * vu, hl = sqrt(hx * hx + hy * hy + hz * hz);
  GK[3] = hx / hl; GK[4] = hy / hl; GK[5] = hz / hl;
  GK[6] = rm * w * gd * va0 / q2 * sz / sqrt(q2); GK[13] = clamp(0.5 * GK[6], -0.3, 0.3); GK[7] = sqrt(va * va + vs * vs) / v0;
  const bc = t * kh + (D + xi * (La - Z0) + ahd * vm / v0 + 0.5 * w * w / v0 * dev - tp * rd * (Z1 * cos(az) * SK[12] + Z2 * sin(az) * SK[13])) * kh / vm + PB[11] + seaH(s, 50.3);
  GK[8] = TAU * seaFr(2 * bc); GK[9] = 1 + 1.2 * sprint; GK[10] = 0;
  GK[11] = 0.10 * sin(TAU * bc + 3 * s) * (1 - sprint) - 0.30 * sprint + 0.35 * brake;
  GK[12] = (dj > 0 ? 1 : dj < 0 ? -1 : 0) * 0.35 * dOn * sstep(0, 0.08, tau) * (1 - sstep(0.15, 0.40, tau));
  GK[14] = (bc + PB[12] - PB[11]) * vm / kh;
  GK[44] = tx; GK[45] = ty; GK[46] = tz; GK[47] = La; GK[52] = dOn && tau < 6.9 ? 1 : 0; GK[53] = (x1 > -1.8 && x1 < tq + 2.2) || (x2 > -1.8 && x2 < tq + 2.2) ? 1 : 0;
  GK[54] = Y; GK[55] = D; GK[56] = Lw; GK[57] = Lv;
  GK[16] = zc; GK[17] = (x1 >= -1.8) + (u1 >= 0) + (u1 >= 1) + (x1 >= tq + 2.2) + (x2 >= -1.8) + (u2 >= 0) + (u2 >= 1) + (x2 >= tq + 2.2);
  GK[18] = dc; GK[19] = (tau >= 0.08) + (tau >= 0.12) + (tau >= 0.15) + (tau >= 0.4) + (tau >= 0.45) + (tau >= 0.5) + (tau >= 0.8) + (tau >= 0.9) + (tau >= 1.2) + (tau >= 1.4) + (tau >= 2.4) + (tau >= 6.9);
  GK[20] = 2 * bc; GK[21] = bc; GK[22] = pts; GK[23] = pts / pn; GK[24] = t; GK[25] = ca; GK[26] = cs; GK[27] = cv;
  GK[28] = c1; GK[29] = c2; GK[30] = e1; GK[31] = e2; GK[32] = e3; GK[33] = PB[14];
};
// Where the fish of a shoal begin in the kind's list (PH_AT, one number a shoal), and where each fish has its
// place in its shoal (PH_PL: xi, and how far to the side and up, as a share of the shoal's width and height).
// world.js fills both
const PH_AT = [];
let PH_PL = null;
// About where a fish is, for the engine's choice between the near and the far mesh (see `where` in tools.js): its
// place in the shoal as the shoal is at this moment, without its own wandering and its dart, which move it by
// less than half a metre. The shoal is worked out once a frame (the fish of a shoal follow each other in the
// list), a fish costs one point of the path. Runs for every fish in every frame: allocates nothing
const PW = new Float64Array(16);
const phWhere = (d, o) => {
  const t = F[TIME];
  if (PW[0] !== d[o + 7] || PW[1] !== t) { GK[60] = t; phMove(d, o, 1); PW[0] = d[o + 7]; PW[1] = t; PW[2] = GK[54]; PW[3] = GK[55]; PW[4] = GK[47]; PW[5] = GK[56]; PW[6] = GK[57];
    // (the small group that is beside the shoal: of the leg its middle is on, or comes to within 3 m)
    PW[7] = 0; if (PH_LEG[d[o]]) { phPart(d, o, GK[22] + 3 / d[o + 2]); PW[7] = 1; PW[8] = GK[22] - (PB[6] - 3) / d[o + 2]; for (let q = 0; q < 6; q++) PW[9 + q] = PB[q]; } }
  const j = (o >> 3) * 3, pn = d[o + 1], h = d[o + 2], dr = d[o + 5] < 0 ? -1 : 1;
  const u = dr * (t * round(abs(d[o + 5]) / h * 4096) / 4096 + (PW[3] + PH_PL[j] * PW[4]) / h) + d[o + 3];
  SK[9] = u - pn * floor(u / pn); seaAt(d[o] | 0, pn | 0);
  const tl = dr / sqrt(SK[3] * SK[3] + SK[5] * SK[5]), sd = SK[10] * (PW[2] + PW[5] * PH_PL[j + 1]) + (PW[7] && abs(PH_PL[j] - PW[9]) <= PW[10] ? PW[11] * PW[12] * (seaQ((u - PW[8]) * h / PW[13]) - seaQ(((u - PW[8]) * h - PW[14]) / PW[13] + 1)) : 0);
  ZP[0] = SK[0] + SK[5] * tl * sd; ZP[1] = SK[1] + SK[10] * PW[6] * PH_PL[j + 2]; ZP[2] = SK[2] - SK[3] * tl * sd;
};
// For the checks. tools/motion.mjs (see there for what each part means): the fish it follows (every 41st), the
// twin above, what the path and the beat are, what the pose is worth, and what the plan asks its paths to keep
const phQa = {
  fn: 'phMove', list: () => seaPick(PHLEB.data, PHLEB.data.length / 8, 41), js: seaQaJs(phMove),
  clocks: ['the cycle of the swerve ends', 'a swerve: its two turns begin and end, and the shoal bunches and opens', 'the cycle of the dart ends', 'a dart: its stages', 'a tail beat ends', 'two tail beats end (the flaps)', 'the next point of the path', 'a round of the path ends', 'a second of the scene time ends', 'a turn of its wandering ahead and back ends', 'a turn of its wandering to the sides ends', 'a turn of its wandering up and down ends', 'a turn of the slower swell of the pace ends', 'a turn of the quicker swell ends', 'a turn of the first wave in the outline ends', 'a turn of the second wave ends', 'a turn of the third wave ends', 'a leg of the small groups begins'],
  // (is it doing nothing but cruise at the time of the last call of js: no dart)
  plain: () => GK[52] === 0,
  len: (a, i) => a[i + 1] * a[i + 2], round: (a, i) => a[i + 1] * a[i + 2] / abs(a[i + 5]), cruise: (a, i) => abs(a[i + 5]),
  stride: (a, i) => { phSchool(a[i + 7], abs(a[i + 5])); return 32 * GK[51] / max(round(GK[51] * 64 / (1.4 * a[i + 6])), 1); },
  // the tail tip swings 0.089 body lengths to a side and turns by 33 degrees; no jaw; a pectoral flap is 0.055 wide
  tail: 0.089, tailDeg: 33, jaw: 0, jawDeg: 0, fin: 0.055,
  keep: { length: [40, 90], depth: [0.3, 11], far: 60, beat: 0.15 },
};
// tools/turntable.mjs --qa: the scene time, at or after t, from which the first fish of the shoal at i of the
// zoo's list does nothing but cruise for 2 s (no dart, no turn of the shoal)
const phNextCruise = (a, i, t) => {
  const d = PHLEB.data, j = PH_AT[i >> 3] * 8, plain = (T) => { GK[60] = T; phMove(d, j, 0); return GK[52] === 0 && GK[53] === 0; };
  let T = t; while (!(plain(T) && plain(T + 1) && plain(T + 2))) T += 0.25;
  return T;
};
// ... and a second before the next turn of that shoal begins (its first fish turns then, its last up to 0.6 s
// later), and where the middle of the shoal is at the scene time T, into o: its place, the way its path goes, and
// how many metres it spans
const phNextTurn = (a, i, t) => {
  const gs = a[i + 7]; phSchool(gs, abs(a[i + 5])); const kz = GK[50], o = seaH(gs, 2.9);
  for (let k = floor(t * kz + o) - 1; ; k++) for (const h of [0, 0.5]) { const tv = (k - o + h + 0.15 + 0.06 * seaScat(k, gs)) / kz - 1; if (tv >= t) return tv; }
};
const phGroupAt = (a, i, T, o) => { GK[60] = T; phMove(a, i, 1); for (let q = 0; q < 3; q++) { o[q] = GK[q]; o[3 + q] = GK[44 + q]; } o[6] = 2 * GK[58] + 1.4; };

// ---------------------------------------------------------------- zoo
// A shoal of Phlebolepis: its middle (phMove without what the single fish does), with the swerve and the swells
// of its pace. Two lines from the middle, each half the shoal long as it is then: one back, one ahead. Runs every
// frame, allocates nothing
const zooPhlebolepis = (a, i, part) => {
  GK[60] = F[TIME]; phMove(a, i, 1);
  const k = (part * 2 - 1) * GK[47];
  ZP[0] = GK[0]; ZP[1] = GK[1]; ZP[2] = GK[2]; ZP[3] = GK[44] * k; ZP[4] = GK[45] * k; ZP[5] = GK[46] * k; ZP[7] = 0.6;
};
