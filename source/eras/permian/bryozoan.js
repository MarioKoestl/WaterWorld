// ============================================================================
// permian: the moss animals of the reef
// ============================================================================
// The first builders of these mounds: "fenestrate bryozoans" and feathers made the core of a reef, then came sponges and lumps (docs/research/permian/bryozoan.md
// has the source of every measure; (e) is an estimate). Seven forms, each in patches of its own kind:
//   0 frill      lace folded like a lettuce, 5 to 15 cm (e): about 15 ribs and 13 holes to 10 mm
//   1 funnel     the same lace closed to a cone, 3 to 10 cm (e), pleated lengthwise, now and then two from one foot
//   2 fan        half a circle, slightly bowed, 3 to 12 cm (e): 10 ribs and 10 square holes to 10 mm, a second, smaller wall across the first
//   3 ribbons    Meekopora parilis: flat straps 9 mm wide and 4 to 5 thick that fork and grow together to a lattice, 12 to 18 cm
//   4 feathers   Acanthocladia: stems of 1.5 to 2 mm with twigs of 1 by 4 mm every 2 mm on both sides, thickets 5 to 20 cm high
//   5 lumps      Triphyllotrypa, Cyclotrypa: half balls, knobs and crusts of 1 to 4.5 cm with a low knob every 5 to 7 mm
//   6 honeycomb  Meekoporella: walls of 2 to 4 mm that meet at 120 degrees round deep cups, 5 to 15 cm (e)
// Colour: the fossils keep none; living lace of this look is white, pink, orange or brown. Here they have quiet tones of these.
// Lace is a sheet with two sides; its mesh gives the form, and the shader cuts the holes: ribs that run out from the foot and fork, bars between them. What is
// smaller than a pixel is not cut but thinned: the shader says how many of the four samples of a pixel are stone (sample_mask), so that lace is half to be seen
// through from afar too, and nothing flickers.
// Model space: metres, +y up, the foot at 0 with a root below it; all ribs of a colony run out from one point just under its foot. The fourth number of a point, for
// lace: 0.5 to 0.9 how open to the light it lies, from there to 1 its ragged rim, below 0.45 what has no holes (the foot), below 0 the back of the sheet.
// For the others: how open it lies; below 0 on the plain strips that stand for a feather from afar.
// A mesh comes in four: q 2 near, 1 from some 60 cm on, 0 from four metres on, and that with lo from nine metres on, where a colony is some twenty pixels wide.

// a sheet over (i, j): at(i, j) the place on its middle, th(i, j) half its thickness, ao(i, j) its fourth number, bo the one of the back where it is not the same
// turned over. Two sides and the strip round its rim (not for lace: 'L'); wrap: closed in i; 'one': a single side, for afar
function bzSheet(m, ni, nj, at, th, ao, wrap, bo, how) {
  const P = [], col = (i) => (wrap ? (i + ni) % ni : clamp(i, 0, ni - 1)); for (let j = 0; j <= nj; j++) for (let i = 0; i < ni; i++) P.push(at(i, j)); const g = (i, j) => P[clamp(j, 0, nj) * ni + col(i)], F = [], B = [], one = how === 'one';
  for (let j = 0; j <= nj; j++) for (let i = 0; i < ni; i++) {
    const a = g(i - 1, j), b = g(i + 1, j), c = g(i, j - 1), d = g(i, j + 1), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - c[0], d[1] - c[1], d[2] - c[2]]; const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = hypot(...n) || 1, t = one ? 0 : th(i, j), p = g(i, j), o = ao(i, j), k = bo ? bo(i, j) : -o;
    F.push(m.v(p[0] + n[0] / l * t, p[1] + n[1] / l * t, p[2] + n[2] / l * t, o)); if (!one) B.push(m.v(p[0] - n[0] / l * t, p[1] - n[1] / l * t, p[2] - n[2] / l * t, k));
  }
  const k = (i, j) => j * ni + col(i), N = wrap ? ni : ni - 1;
  for (let j = 0; j < nj; j++) for (let i = 0; i < N; i++) { m.quad(F[k(i, j)], F[k(i + 1, j)], F[k(i + 1, j + 1)], F[k(i, j + 1)]); if (!one) m.quad(B[k(i, j + 1)], B[k(i + 1, j + 1)], B[k(i + 1, j)], B[k(i, j)]); }
  if (how) return;
  for (let i = 0; i < N; i++) m.quad(F[k(i, nj)], F[k(i + 1, nj)], B[k(i + 1, nj)], B[k(i, nj)]);
  if (!wrap) for (let j = 0; j < nj; j++) { m.quad(F[k(0, j + 1)], F[k(0, j)], B[k(0, j)], B[k(0, j + 1)]); m.quad(F[k(ni - 1, j)], F[k(ni - 1, j + 1)], B[k(ni - 1, j + 1)], B[k(ni - 1, j)]); }
}
// how far out row j of nj lies (0 to 1): the last one is narrow, for the ragged rim
const bzRow = (j, nj, rim) => (j === nj ? 1 : (1 - rim) * pow(j / (nj - 1), 1.1));
function meshBryo(form, sd, q, lo = 0) {
  const m = new Mesh(), h = (k) => pmHash(sd, k, 577 + form), nrm = (v) => { const l = hypot(...v) || 1; return v.map((x) => x / l); }, how = q > 1 ? 'L' : 'one', th = (t) => 0.00016 + 0.0008 * exp(-t * 11), op = (t, a) => mix(a, 0.9, sstep(0.05, 0.55, t)), row = (j, nj, rim) => (lo ? j / nj : bzRow(j, nj, rim));
  // (a foot that has spread over the stone)
  const foot = (r) => {
    if (!q) return; const S = q > 1 ? 22 : 6, L = []; for (const [y, k, o] of [[-0.020, 2.3, 0.25], [-0.0012, 2.1, 0.34], [0.0006, 1.55, 0.38], [0.0021, 1.02, 0.41], [0.0050, 0.60, 0.43], [0.0090, 0.40, 0.44], [0.0135, 0.34, 0.45]]) { const g = []; for (let s = 0; s < S; s++) { const a = TAU * s / S, e = r * k * (1 + (0.26 * sin(3 * a + sd) + 0.15 * sin(5 * a + 2 * sd) + (q > 1 ? 0.10 * sin(8 * a + 3 * sd) : 0)) * min(k, 1.2)); g.push(m.v(e * cos(a), y, e * sin(a), o)); } L.push(g); }
    for (let n = 0; n < L.length - 1; n++) for (let s = 0; s < S; s++) { const t = (s + 1) % S; m.quad(L[n][s], L[n + 1][s], L[n + 1][t], L[n][t]); }
  };
  // --- a frill: sheets one inside the other, each thrown into folds that grow towards its rim and lean over
  if (form === 0) {
    const ns = q ? 3 : 1, ni = lo ? 9 : [15, 28, 76][q], nj = lo ? 2 : [3, 5, 11][q];
    for (let k = 0; k < ns; k++) {
      const b = q ? [0.30, 0.78, 1.20][k] : 0.85, R = q ? [0.050, 0.058, 0.055][k] : 0.056, n = q ? [3, 4, 6][k] + (h(k + 5) > 0.5) : 4, A = q ? [0.20, 0.34, 0.26][k] : 0.4, w = [0, 1, 2, 3, 4].map((i) => TAU * h(k * 7 + i + 20));
      const at = (i, j) => { const t = row(j, nj, 0.035), a0 = TAU * i / ni, fo = sin(n * a0 + w[0]), a = a0 + 0.34 * t * cos(n * a0 + w[0] + 0.9) * (q ? 1 : 0.6) + 0.10 * t * sin(2 * a0 + w[1]), e = b * (0.55 + 0.45 * t) + A * pow(t, 1.4) * (fo + 0.35 * sin(2 * n * a0 + w[2]) * t + 0.3 * sin(a0 + w[3])) + (q > 1 ? 0.05 * t * t * sin(17 * a0 + w[4]) : 0), r = mix(0.0012, R * (1 + 0.14 * sin(2 * a0 + w[1]) + 0.08 * sin(5 * a0 + w[2]) + (q > 1 ? 0.03 * sin(14 * a0 + w[3]) : 0)), t); return [r * sin(e) * cos(a), r * cos(e) - 0.004, -r * sin(e) * sin(a)]; };
      bzSheet(m, ni, nj, at, (i, j) => th(j / nj), (i, j) => (j === nj ? (lo ? 0.9 : 1) : op(j / nj, 0.5) * (k === 0 ? 0.94 : 1)), 1, 0, how);
    }
    foot(0.0066);
  }
  // --- a funnel: pleated lengthwise, its rim a little waved
  if (form === 1) {
    const two = sd === 3 && q, ni = lo ? 6 : [10, 30, 84][q], nj = lo ? 2 : [3, 5, 11][q];
    for (let k = 0; k < (two ? 2 : 1); k++) {
      const R = (k ? 0.6 : 1) * 0.056, w = [0, 1, 2, 3].map((i) => TAU * h(k * 7 + i + 20)), o = two ? 0.40 : 0.50 + 0.22 * h(3), lean = two ? (k ? -0.72 : 0.38) : 0.35 * (h(6) - 0.5), n = 7 + floor(4 * h(8)), cl = cos(lean), sl = sin(lean);
      const at = (i, j) => { const a = TAU * i / ni, t = row(j, nj, 0.035), r = mix(0.0012, R * (1 + 0.10 * sin(a + w[1]) + 0.05 * sin(3 * a + w[0]) + (q > 1 ? 0.025 * sin(11 * a + w[2]) : 0)), t), e = o * (0.62 + 0.48 * t * t) * (1 + 0.10 * t * sin(2 * a + w[1]) + (q ? 0.13 : 0) * pow(t, 0.7) * sin(n * a + w[3]) * (1 - 0.3 * t) + 0.12 * t * t * sin(4 * a + w[0])), x = r * sin(e) * cos(a), y = r * cos(e); return [x * cl + y * sl, y * cl - x * sl - 0.004, -r * sin(e) * sin(a)]; };
      bzSheet(m, ni, nj, at, (i, j) => th(j / nj), (i, j) => (j === nj ? (lo ? 0.9 : 1) : op(j / nj, 0.5)), 1, 0, how);
    }
    foot(0.0062);
  }
  // --- a fan: half a circle and more, bowed towards its back, its rim lobed and here and there torn
  if (form === 2) {
    const ni = lo ? 6 : [9, 21, 57][q], nj = lo ? 2 : [3, 6, 15][q], A = 1.25 + 0.35 * h(1), R = 0.064, tl = 0.20 * (h(2) - 0.5), w = [0, 1, 2, 3].map((i) => TAU * h(i + 20)), cv = 0.35 + 0.5 * h(3), cut = A * (1.5 * h(7) - 0.75);
    const rim = (a) => R * (1 - 0.10 * (a / A) ** 2 + 0.06 * sin(2.3 * a + w[0]) + 0.05 * sin(5.3 * a + w[1]) + (q > 1 ? 0.025 * sin(15 * a + w[2]) + 0.015 * sin(33 * a + w[3]) : 0)) * (1 - (h(8) > 0.4 ? 0.22 : 0) * exp(-(((a - cut) / 0.09) ** 2)));
    const at = (i, j) => { const a = -A + 2 * A * i / (ni - 1), t = row(j, nj, 0.03), r = mix(0.0012, rim(a), t), e = a + tl * t; return [r * sin(e), r * cos(e) - 0.004, r * (-cv * 0.35 * t * t * (0.4 + sin(e) ** 2) + 0.12 * t * sin(1.7 * a + w[0]) + 0.09 * t * t * sin(4.1 * a + w[1]))]; };
    bzSheet(m, ni, nj, at, (i, j) => th(j / nj), (i, j) => (j === nj || (q && (i === 0 || i === ni - 1)) ? (lo ? 0.9 : 1) : op(j / nj, 0.5)), 0, 0, how); foot(0.0062);
    // (and a smaller one from the same foot, across it)
    { const n2 = lo ? 3 : [5, 13, 33][q], A2 = 0.55 + 0.35 * h(40), R2 = R * (0.62 + 0.25 * h(41)), mi = (h(42) - 0.5) * 0.9, yaw = (h(43) > 0.5 ? 1 : -1) * (0.9 + 0.5 * h(44)), cy = cos(yaw), sy = sin(yaw), at2 = (i, j) => { const a = mi - A2 + 2 * A2 * i / (n2 - 1), t = row(j, nj, 0.04), r = mix(0.0012, R2 * (1 + 0.09 * sin(4.1 * a + w[1]) + 0.05 * sin(9 * a + w[2]) + (q > 1 ? 0.02 * sin(31 * a + w[3]) : 0)), t), x = r * sin(a), z = r * (0.55 * t * t * (0.3 + sin(a) ** 2) + 0.10 * t * sin(3 * a + w[0])); return [x * cy + z * sy, r * cos(a) - 0.004, z * cy - x * sy]; };
      bzSheet(m, n2, nj, at2, (i, j) => th(j / nj), (i, j) => (j === nj || (q && (i === 0 || i === n2 - 1)) ? (lo ? 0.9 : 1) : op(j / nj, 0.5)), 0, 0, how); }
  }
  // --- ribbons: flat straps that run up from a thick foot, lean to one neighbour and then to the other, and are one with it where they meet
  if (form === 3) {
    const n = 8, rows = lo ? 3 : [6, 14, 46][q], S = [2, 4, 12][q], H = 0.150, w = [0, 1, 2].map((i) => TAU * h(i + 20)), bow = 0.5 * (h(4) - 0.5);
    for (let i = 0; i < n; i++) {
      const o = i - (n - 1) / 2, top = H * (1 - 0.030 * o * o) * (0.80 + 0.34 * h(i + 40)), W0 = 0.0122 * (0.80 + 0.5 * h(i + 50)), F = (t) => { const y = top * t, sp = mix(0.0012, 0.0126, sstep(0, 0.45, y / H)) * (1 + 0.15 * sin(3 * t + w[0])), ph = PI * (y / 0.0235 + i) + 0.9 * sin(2.1 * o + 4 * t + w[1]), x = sp * (o + 0.33 * (sin(ph) + 0.16 * sin(3 * ph)) * sstep(0.05, 0.25, t) + 0.12 * sin(7 * t + 3 * i)) * (1 + 0.35 * t * t * abs(o) / 4); return [x, y * (1 - 0.06 * abs(o) * t) - 0.004, bow * 0.9 * (x * x / 0.09 + y * y / H) * 1 + 0.010 * sin(9 * x / 0.05 + w[2] + 2 * t) * t + 0.003 * sin(ph * 0.5 + i) * t]; };
      const L = []; for (let k = 0; k <= rows + 1; k++) {
        const t = min(k / rows, 1), e = k > rows, c = F(t), a = F(max(t - 0.03, 0)), b = F(min(t + 0.03, 1)), T = nrm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), sx = nrm([T[1], -T[0], 0.25 * sin(5 * t + 3 * i) * t]), up = [T[1] * sx[2] - T[2] * sx[1], T[2] * sx[0] - T[0] * sx[2], T[0] * sx[1] - T[1] * sx[0]], g = [], en = k === rows ? 0.78 : e ? 0.32 : 1, W = W0 * 0.5 * en * (1 + 0.26 * sin(9 * t + 2 * i + w[0]) + 0.16 * sin(23 * t + 5 * i) + 0.5 * exp(-t * 8)), D = 0.0015 * (e ? 0.45 : en) * (1 + 0.5 * exp(-t * 9)), out = (k === rows ? 0 : e ? 0.0026 : 0);
        // (from afar a strap is one strip, seen from both sides)
        if (!q) { if (e) break; for (const s of [-1, 1]) g.push(m.v(c[0] + sx[0] * W * s, c[1] + sx[1] * W * s, c[2] + sx[2] * W * s, mix(0.45, 1, sstep(0.03, 0.4, t)))); if (L.length) { const B = L[L.length - 1]; m.quad(B[0], B[1], g[1], g[0]); } L.push(g); continue; }
        for (let s = 0; s < S; s++) { const f = TAU * (s + 0.5) / S, cx = cos(f), sy = sin(f), u = W * cx + (e ? W * 0.5 * sin(3 * i + 1) : 0), v = D * 1.3 * sy; g.push(m.v(c[0] + sx[0] * u + up[0] * v + T[0] * out, c[1] + sx[1] * u + up[1] * v + T[1] * out, c[2] + sx[2] * u + up[2] * v + T[2] * out, mix(0.45, 1, sstep(0.03, 0.4, t)) * (1 - 0.18 * (abs(cx) < 0.3)))); } L.push(g);
      }
      if (!q) continue; for (let k = 0; k < L.length - 1; k++) for (let s = 0; s < S; s++) { const t = (s + 1) % S; m.quad(L[k][s], L[k][t], L[k + 1][t], L[k + 1][s]); } const g = L[L.length - 1], c = m.v(...[0, 1, 2].map((x) => g.reduce((s, v) => s + m.p[v * 3 + x], 0) / S), 1); for (let s = 0; s < S; s++) m.tri(g[s], g[(s + 1) % S], c);
    }
    if (q) { const S2 = q > 1 ? 16 : 8, L = [[-0.03, 0.0190, 0.4], [-0.001, 0.0185, 0.42], [0.003, 0.0145, 0.5], [0.009, 0.0108, 0.55], [0.022, 0.0085, 0.65]].map(([y, r, o]) => Array.from({ length: S2 }, (_, s) => { const a = TAU * s / S2, e = r * (1 + 0.18 * sin(3 * a + sd) + 0.10 * sin(5 * a)); return m.v(e * cos(a), y, 0.55 * e * sin(a), o); })); for (let n = 0; n < 4; n++) for (let s = 0; s < S2; s++) { const t = (s + 1) % S2; m.quad(L[n][s], L[n + 1][s], L[n + 1][t], L[n][t]); } }
  }
  // --- feathers: stems that bend and fork to all sides, twigs on both sides of each in one plane
  if (form === 4) {
    const stem = (c, d, len, r, sid, lvl, k0) => {
      const n = q > 1 ? max(4, round(len / 0.008)) : q ? 4 : lo ? 1 : 2, w = TAU * h(k0 + 1), w2 = TAU * h(k0 + 2), P = (t) => { const s = t * len; return [c[0] + d[0] * s + 0.10 * len * (sin(3.1 * t + w) - sin(w)) * t, c[1] + d[1] * s + (lvl ? 0.16 : 0.05) * len * t * t, c[2] + d[2] * s + 0.10 * len * (sin(2.7 * t + w2) - sin(w2)) * t]; }, pts = []; for (let i = 0; i <= n; i++) pts.push(P(i / n));
      const ao = (t) => mix(lvl ? 0.7 : 0.45, 1, sstep(0, 0.35, t)), fr = (t) => { const a = P(max(t - 0.02, 0)), b = P(min(t + 0.02, 1)), T = nrm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), k = sid[0] * T[0] + sid[1] * T[1] + sid[2] * T[2]; return [T, nrm([sid[0] - k * T[0], sid[1] - k * T[1], sid[2] - k * T[2]])]; };
      if (q) m.tube(pts, (i) => r * (1.55 - 1.0 * i / n) * (1 + 0.5 * exp(-i * 0.9)), q > 1 ? 7 : 4, true, (i) => ao(i / n));
      if (!q) { for (let i = 0; i < n; i++) { const A = fr(i / n), B = fr((i + 1) / n), a = pts[i], b = pts[i + 1], u = 0.0042, v = i === n - 1 ? 0.002 : 0.0042, V = [[a, A, -u], [a, A, u], [b, B, v], [b, B, -v]].map(([p, f, e]) => m.v(p[0] + f[1][0] * e, p[1] + f[1][1] * e, p[2] + f[1][2] * e, -ao(i / n))); m.quad(...V); } return [P, fr]; }
      // (twigs: each leans up by 60 to 80 degrees from the stem and bends; no two are as long)
      const gap = q > 1 ? 0.0020 : 0.0054, N = floor(len / gap); for (let i = lvl ? 1 : 3; i < N; i++) for (let s = -1; s <= 1; s += 2) {
        const e = i * 2 + (s > 0) + k0 * 37, t = (i + 0.5 * (s > 0) + 0.75 * h(e)) / N, p = P(t), [T, X] = fr(t), l = 0.0044 * (0.34 + 0.95 * h(e + 500)) * sstep(1.06, 0.80, t) + 0.0006, b = 0.15 + 0.7 * h(e + 900), D = [0, 1, 2].map((x) => s * X[x] + b * T[x]), rr_ = 0.00046 * (0.85 + 0.3 * h(e + 700)), o = ao(t); if (h(e + 1100) > 0.90) continue;
        if (q > 1) { const y = (h(e + 1300) - 0.3) * 0.5, U = T[1] * X[2] - T[2] * X[1], Y = T[2] * X[0] - T[0] * X[2], Z = T[0] * X[1] - T[1] * X[0], k = 0.5 * (h(e + 1500) - 0.5); m.tube([p, [0, 1, 2].map((x) => p[x] + D[x] * l * 0.55 + [U, Y, Z][x] * l * k * 0.4 - T[x] * l * 0.06), [0, 1, 2].map((x) => p[x] + D[x] * l * 0.90 + T[x] * l * y + [U, Y, Z][x] * l * k)], (j) => rr_ * [1.9, 1.10, 0.86][j], 4, true, () => o); }
        else { const z = [T[0] * 0.0010, T[1] * 0.0010, T[2] * 0.0010], a = m.v(p[0] - z[0], p[1] - z[1], p[2] - z[2], o), b2 = m.v(p[0] + z[0], p[1] + z[1], p[2] + z[2], o), c2 = m.v(p[0] + D[0] * l + z[0] * 0.6, p[1] + D[1] * l + z[1] * 0.6, p[2] + D[2] * l + z[2] * 0.6, o), d2 = m.v(p[0] + D[0] * l - z[0] * 0.6, p[1] + D[1] * l - z[1] * 0.6, p[2] + D[2] * l - z[2] * 0.6, o); m.quad(a, b2, c2, d2); }
      } return [P, fr];
    };
    const n = q ? 5 : 4; for (let k = 0; k < n; k++) {
      const a = TAU * (k * 0.382 + 0.15 * h(k + 10)), le = k ? 0.25 + 0.75 * h(k + 20) : 0.1, d = nrm([le * cos(a), 1, le * sin(a)]), len = 0.060 + 0.055 * h(k + 30), b = a + PI / 2 + 1.4 * (h(k + 40) - 0.5), sid = [cos(b), 0, sin(b)], [P, fr] = stem([0.004 * cos(a) * (k > 0), -0.004, 0.004 * sin(a) * (k > 0)], d, len, 0.0010, sid, 0, k * 10 + 50);
      for (let j = 0; j < (q ? 3 : 2); j++) { const t = 0.26 + 0.22 * j + 0.10 * h(k * 9 + j + 200), [T, X] = fr(t), s = j & 1 ? 1 : -1, y = 0.5 * (h(k * 9 + j + 230) - 0.5), U = [T[1] * X[2] - T[2] * X[1], T[2] * X[0] - T[0] * X[2], T[0] * X[1] - T[1] * X[0]], D = nrm([0, 1, 2].map((x) => s * X[x] * 0.85 + T[x] * 0.6 + U[x] * y)); stem(P(t), D, len * (1 - t) * (0.55 + 0.4 * h(k * 9 + j + 260)), 0.0008, nrm([0, 1, 2].map((x) => T[x] * 0.85 - s * X[x] * 0.5)), 1, k * 10 + j + 400); }
    }
    foot(0.0062);
  }
  // --- a lump (1), a crust (2), a low hill of lumps (3): layers that grew over each other, thin at the rim, where they run out into the stone
  if (form === 5) {
    const S = [7, 14, 34][q], N = [3, 6, 15][q], R = 0.020, c = sd === 2, L = [];
    const BU = Array.from({ length: [2, 0, 4][sd - 1] || 0 }, (_, i) => { const a = TAU * (i / [2, 1, 4][sd - 1] + 0.3 * h(i + 60)), d = R * (0.30 + 0.35 * h(i + 70)); return [d * cos(a), d * sin(a), R * (0.34 + 0.34 * h(i + 80)), R * (0.24 + 0.30 * h(i + 90))]; });
    const P = (t, a) => { const x = cos(a), z = sin(a);
      const wd = c ? 1.75 : 1.55, u = R * wd * (1 + 0.15 * sin(3 * a + sd) + 0.10 * sin(5 * a + 2 * sd) + (q ? 0.05 * sin(9 * a + sd) : 0)) * t, X = u * x, Z = u * z, bump = BU.reduce((s, [bx, bz, br, bh]) => s + bh * exp(-((X - bx) ** 2 + (Z - bz) ** 2) / (br * br)), 0);
      const n1 = vnoise(X * 90 + sd * 5, 3, Z * 90) - 0.5, n2 = vnoise(X * 260 + sd, 7, Z * 260) - 0.5; return [X, (c ? 0.0046 + 0.0035 * n1 + 0.0010 * n2 : 0.0044 + 0.85 * bump + 0.0070 * n1 + 0.0030 * n2) * (1 - pow(t, c ? 2.2 : 2.1)) - 0.0030 * pow(t, 4), Z];
    };
    const top = m.v(...P(0, 0), 1); for (let i = 1; i <= N + 1; i++) { const g = [], t = min(i / N, 1); for (let s = 0; s < S; s++) { const a = TAU * (s + 0.5 * (i & 1)) / S, p = P(t, a), k = i > N ? 0.9 : 1; g.push(m.v(p[0] * k, i > N ? -0.018 : p[1], p[2] * k, mix(1, 0.34, sstep(0.55, 1, t)))); } L.push(g); }
    for (let s = 0; s < S; s++) m.tri(top, L[0][(s + 1) % S], L[0][s]); for (let i = 0; i < L.length - 1; i++) for (let s = 0; s < S; s++) { const t = (s + 1) % S, a = L[i][s], b = L[i][t], d = L[i + 1][s], e = L[i + 1][t]; if (i & 1) { m.tri(a, b, d); m.tri(b, e, d); } else { m.tri(a, b, e); m.tri(a, e, d); } }
  }
  // --- a honeycomb: seven deep cups with rounded corners, one wall between each two, the whole narrower at its foot
  if (form === 6) {
    const C = 0.019, K = [[0, 0], [1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]], U = q > 1 ? 6 : q ? 2 : 1, key = new Map(), H = 0.046;
    const cor = (x, z) => { const k = round(x / C * 20) * 4096 + round(z / C * 20); if (!key.has(k)) { const n = key.size + 10; key.set(k, [x + C * 0.52 * (h(n) - 0.5), z + C * 0.52 * (h(n + 50) - 0.5), H * (0.46 + 0.58 * h(n + 100)) * (1 - 0.22 * hypot(x, z) / (3 * C))]); } return key.get(k); }, dn = (y) => mix(0.66, 1, sstep(-0.2, 1, y / H)), edges = new Map();
    for (const [a, b] of K) {
      const cx = C * sqrt(3) * (a + b / 2), cz = C * 1.5 * b, V = [0, 1, 2, 3, 4, 5].map((i) => cor(cx + C * sin(i * PI / 3), cz + C * cos(i * PI / 3))), M = [0, 1].map((i) => V.reduce((s, v) => s + v[i], 0) / 6), n = 6 * U;
      const at = (s, f, y) => { const i = floor(s / U) % 6, t = (s % U) / U, A = V[i], B = V[(i + 1) % 6], x = mix(A[0], B[0], t), z = mix(A[1], B[1], t), top = mix(A[2], B[2], t) - 0.035 * H * sin(PI * t), rd = 1 - (1 - f) * 0.55 * (1 - sin(PI * t)) * (U > 1), yy = top * y, d = dn(yy); return [(M[0] + (x - M[0]) * f * rd) * d, yy, (M[1] + (z - M[1]) * f * rd) * d]; };
      // (over the top of the wall, down inside, and a rounded floor)
      const R = q > 1 ? [[1, 0.985, 1], [0.94, 1, 1], [0.870, 0.985, 0.9], [0.825, 0.93, 0.75], [0.76, 0.72, 0.5], [0.66, 0.45, 0.28], [0.45, 0.26, 0.16], [0.18, 0.19, 0.12]] : q ? [[1, 1, 1], [0.89, 0.97, 0.85], [0.68, 0.5, 0.3], [0.2, 0.2, 0.12]] : [[1, 1, 0.9], [0.45, 0.35, 0.2]];
      const L = R.map(([f, y, o]) => Array.from({ length: n }, (_, s) => m.v(...at(s, f, y), o))), c = m.v(M[0] * dn(0.2 * H), H * 0.16, M[1] * dn(0.2 * H), 0.1); for (let k = 0; k < L.length - 1; k++) for (let s = 0; s < n; s++) { const t = (s + 1) % n; m.quad(L[k][s], L[k][t], L[k + 1][t], L[k + 1][s]); } const e = L[L.length - 1]; for (let s = 0; s < n; s++) m.tri(e[s], e[(s + 1) % n], c);
      for (let i = 0; i < 6; i++) { const A = V[i], B = V[(i + 1) % 6], k = [A, B].map((v) => [...key.values()].indexOf(v)).sort((x, y) => x - y).join(); if (edges.has(k)) edges.delete(k); else edges.set(k, (y) => Array.from({ length: U + 1 }, (_, s) => at((i * U + s) % n, 1, y))); }
    }
    // (the outside of the whole, down to the foot, with a groove where two cups meet)
    for (const g of edges.values()) { const L = (q > 1 ? [0.985, 0.8, 0.55, 0.34, 0.2, 0.1, 0.02, -0.35] : [1, 0.5, 0.1, -0.35]).map((y) => g(y).map((p, s, r) => { const t = s / (r.length - 1), b = 1 + 0.05 * sin(PI * t) * (y < 0.9) + 0.66 * sstep(0.62, 0.0, y) ** 1.7 + 0.05 * sin(9 * y + 5 * p[0] / C); return m.v(p[0] * b, p[1], p[2] * b, mix(0.35, 0.9, sstep(0, 0.6, y)) * (0.75 + 0.25 * sin(PI * t))); })); for (let k = 0; k < L.length - 1; k++) for (let s = 0; s < L[0].length - 1; s++) m.quad(L[k][s + 1], L[k][s], L[k + 1][s], L[k + 1][s + 1]); }
  }
  return m.build();
}
// what has broken off: a flat bit of lace some 2 to 3 cm wide (0) and a sprig of a feather (1). Their ribs still run out from a foot they no longer have, so they are made in its place:
// the middle of the bit is BZ_MID metres over it
const BZ_MID = [0.050, 0.014];
function meshBryoBit(k, q) {
  const m = new Mesh(), h = (i) => pmHash(k, i, 733), w = TAU * h(1);
  if (k === 0) { const ni = q ? 19 : 6, nj = q ? 9 : 3, A = (i) => -1 + 2 * i / (ni - 1); bzSheet(m, ni, nj, (i, j) => { const u = A(i), v = -1 + 2 * bzRow(j, nj, 0.06), g = 0.75 + 0.25 * sin(2.6 * v + w) + 0.10 * sin(9 * v), e = u * 0.24 * g, r = BZ_MID[0] + 0.0125 * v * (1 - 0.3 * u * u + 0.12 * sin(4 * u + w)); return [r * sin(e), r * cos(e) - 0.004, 0.0035 * sin(1.5 * u + w) - 0.0025 * v * v]; }, () => 0.00018, (i, j) => (j === nj || j === 0 || i === 0 || i === ni - 1 ? 1 : 0.9), 0, 0, 'L'); return m.build(); }
  const P = (t) => [0.002 * sin(3 * t), t * 0.028, 0.001 * sin(5 * t)]; m.tube([0, 1, 2, 3, 4, 5].map((i) => P(i / 5)), 0.0009, q ? 7 : 4, true); for (let i = 0; i < (q ? 13 : 6); i++) for (let s = -1; s <= 1; s += 2) { if (h(i * 2 + s + 30) > 0.8) continue; const p = P((i + 0.5) / (q ? 13 : 6)), l = 0.0042 * (0.5 + 0.6 * h(i * 2 + s + 60)); m.tube([p, [p[0] + s * l, p[1] + 0.3 * l, p[2] + 0.1 * l]], (j) => 0.0005 - 0.0001 * j, q ? 5 : 3, true); } return m.build();
}

// An instance: its place (a.xyz), ten times its form (70 more for a broken bit) plus its size (a.w), its turn (b: longer than 1 by half of how open its place is)
const S_BRYO = /*wgsl*/`
struct BzO { @builtin(position) cp: vec4f, @location(0) wp: vec3f, @location(1) n: vec3f, @location(2) op: vec3f, @location(3) on: vec3f, @location(4) er: vec3f, @location(5) ea: vec3f, @location(6) @interpolate(flat) f: vec4f, @location(7) ao: f32, @location(8) @interpolate(flat) tn: f32 };
struct BzF { @location(0) c: vec4f, @builtin(sample_mask) m: u32 };
// the way round the foot, along which the ribs of a colony are counted, as a slope: how much the angle grows to a metre
fn bzTurn(p: vec3f, fan: bool) -> vec3f { if (fan) { return vec3f(p.y, 0. - p.x, 0.) / max(p.x * p.x + p.y * p.y, 1e-8); } return vec3f(0. - p.z, 0., p.x) / max(p.x * p.x + p.z * p.z, 1e-8); }
@vertex fn vsBryo(i: VI) -> BzO {
  var o: BzO; let sd = fract(dot(i.a.xyz, vec3f(13.71, 7.93, 17.17))); let ql = length(i.b); let q = i.b / ql; let f7 = floor(i.a.w * .1 + .001); let s = i.a.w - f7 * 10.; let fm = f7 - select(0., 7., f7 > 6.5);
  let w = i.a.xyz + qrot(q, i.p) * s; o.wp = w; o.n = qrot(q, i.n.xyz); o.op = i.p * s; o.on = i.n.xyz; o.ao = i.n.w; o.f = vec4f(sd, (ql - 1.) * 2., fm, s * select(1., -1., f7 > 6.5));
  // (along a rib and across it, in the sheet)
  let a = i.p + vec3f(0., .004, 0.); let n = i.n.xyz; var er = a - n * dot(a, n); var ea = bzTurn(a, fm > 1.5); ea = ea - n * dot(ea, n); o.er = qrot(q, er / max(length(er), 1e-7)); o.ea = qrot(q, ea / max(length(ea), 1e-7));
  // (a tone for the patch it stands in)
  o.tn = sin(i.a.x * 1.7 + 2. * sin(i.a.z * 1.1) + fm * 2.) * sin(i.a.z * 1.9 - i.a.y * 1.3 + fm) * .5 + .5; o.cp = g.vp * vec4f(w, 1.); return o;
}
// the colour of a form (t1: a number for its patch and for itself), and in w how high it grows
fn bzTone(fm: f32, t1: f32) -> vec4f {
  let k = ss(.35, .65, t1); var c = vec4f(mix(vec3f(.47, .385, .30), vec3f(.385, .225, .175), k), .060);
  if (fm > .5) { c = vec4f(mix(vec3f(.47, .315, .165), vec3f(.50, .43, .335), k), .056); } if (fm > 1.5) { c = vec4f(mix(vec3f(.465, .255, .175), vec3f(.31, .205, .145), k), .064); } if (fm > 2.5) { c = vec4f(mix(vec3f(.42, .30, .165), vec3f(.345, .275, .205), k), .14); }
  if (fm > 3.5) { c = vec4f(mix(vec3f(.57, .52, .44), vec3f(.52, .40, .33), ss(.45, .75, t1)), .11); } if (fm > 4.5) { c = vec4f(mix(vec3f(.36, .245, .20), vec3f(.43, .375, .275), k), .03); } if (fm > 5.5) { c = vec4f(mix(vec3f(.45, .39, .295), vec3f(.39, .345, .295), t1), .045); }
  return c;
}
// how much of a pixel is stone (x), how far from the middle of a rib (y) and of a bar (z) the place is, -1 to 1 over its breadth, and which rib it is (w)
// a: the angle round the foot, re: how many metres to one of it, r: how far out, S: from rib to rib where they have just forked, P: from bar to bar, wa, wb: how
// broad a rib and a bar are, pa, pr: how wide a pixel is across and along them (all in metres), rim: 0 to 1 over the ragged rim
fn bzLace(a: f32, re: f32, r: f32, S: f32, P: f32, wa: f32, wb: f32, pa: f32, pr: f32, full: f32, rim: f32) -> vec4f {
  let R0 = .0022; let lo = log2(max(re, R0 * 1.01) / R0); let k = min(floor(lo), 6.); let f = min(lo - k, 1.); let k2 = exp2(k);
  // (so many to the whole round where it begins: twice as many each time it is twice as wide)
  let n0 = max(round(6.2831853 * R0 / S), 3.); let X = (a / 6.2831853 + .5) * n0 * k2; let j = floor(X); let x = X - j; let sp = 6.2831853 * re / (n0 * k2);
  // (each forks at a place of its own)
  let hj = pmHash(vec3i(i32(j), i32(k), 11)); let c = .25 * ss(hj * .5, hj * .5 + .42, f); let dl = x - .5 + c; let dr = x - .5 - c; let d = select(dl, dr, abs(dr) < abs(dl)) * sp;
  // which gap it is in: the one between the two arms of a fork, or the one to the next rib. The same gap keeps its number over the next fork
  let mid = dl > 0. && dr < 0.; let id = select(select(j, j + 1., x > .5), j + .5, mid); let u = i32(id * 2. * exp2(8. - k)) % i32(n0 * 512.);
  let hg = pmHash(vec3i(u, 5, 3)); let hr = pmHash(vec3i(i32(j), i32(k), select(7, 8, dr > dl && abs(dr) < abs(dl)))); let y = r / P + hg * 7. + .22 * sin(r * 260. + hg * 40.); let b = (fract(y) - .5) * P;
  let w = wa * (.90 + .25 * f * step(hj * .5, f)) * full * (1. + .15 * sin(r * 1900. + hj * 60.) + .34 * (hr - .5)); let wb2 = wb * full * step(rim, .3); let da = max(abs(d) - w * .5, (rim - 1. + .85 * hr) * .0012); let db = abs(b) - wb2 * .5 + step(.3, rim);
  // (near: one rounded hole; far: the shares of stone across and along)
  let kr = .30 * S; let hh = max(kr - abs(da - db), 0.) / kr; let dd = min(da, db) - hh * hh * kr * .25; let pp = select(pr, pa, da < db); let near = sat(.5 - dd / pp);
  let fa = ss(1.0, 2.6, (sp * mix(1., .5, ss(0., .25, c)) - w) / pa); let fb = ss(1.0, 2.6, (P - wb) / pr); let ca = mix(sat(w / (sp * mix(1., .5, ss(0., .25, c)))) * step(rim, 1. - .85 * hr), sat(.5 - da / pa), fa); let cb = mix(sat(wb2 / P), sat(.5 - db / pr), fb);
  return vec4f(mix(1. - (1. - ca) * (1. - cb), near, fa * fb), clamp(d / (w * .5), -1., 1.), select(0., clamp(b / (wb * .5), -1., 1.), da > db), hr);
}
// (a number for a spot of some millimetres of the wall: how deep the pits look there)
fn hr_(a: f32, r: f32) -> f32 { return pmHash(vec3i(i32(floor(a * r / .0032)), i32(floor(r / .0036)), 17)); }
// n of the four samples of a pixel, others at the next one
fn bzMask(c: f32, p: vec2f) -> u32 {
  let n = i32(c * 4. + ign(p)); if (n <= 0) { return 0u; } if (n >= 4) { return 15u; } let s = (u32(p.x) + 2u * u32(p.y)) & 3u; let b = select(select(7u, 9u, n == 2), 1u, n == 1); return ((b << s) | (b >> (4u - s))) & 15u;
}
@fragment fn fsBryo(i: BzO, @builtin(front_facing) ff: bool) -> BzF {
  var F: BzF; F.m = 15u; let t = i.f.x; let fm = i.f.z; let bit = i.f.w < 0.; let s = abs(i.f.w); let V = normalize(g.cam.xyz - i.wp); let dist = length(i.wp - g.cam.xyz); let px = dist * g.up.w * 2. / g.res.y; var n0 = normalize(i.n); let on = normalize(i.on); let p = i.op; let lace = fm < 2.5;
  let in_ = dot(n0, V) < 0.; let q = p + vec3f(0., .004 * s, 0.); let rho = length(q); var aw = abs(i.ao); var bn = vec3f(0.); var ndf = 0.; var hr = .5; var bar = 0.;
  // its tone: a family for each form, a shade for the patch and one of its own
  let tc = bzTone(fm, mix(i.tn, fract(t * 29.3), .35)); var alb = tc.xyz; let H = tc.w;
  let yy = select(rho, q.y, fm > 2.5) / (H * s); let nr = ss(.0006, .00016, px);
  if (lace) {
    let solid = aw < .47; let fan = fm > 1.5; let rim = sat((aw - .9) * 10.); aw = min(aw / .9, 1.); let crs = fan || fract(i.tn * 7.3 + fm * .4) > .72;
    if (!solid) {
      let S = select(.00048, .00072, crs); let P = select(.00076, .00104, crs); let wa = select(.00025, .00034, crs); let wb = select(.00012, .00018, crs); let er = normalize(i.er); let ea = normalize(i.ea); let a = select(atan2(0. - q.z, q.x), atan2(q.x, q.y), fan);
      var gr = bzTurn(q, fan); gr = gr - on * dot(gr, on); let re = 1. / max(length(gr), 1.); let fa = sqrt(max(1. - pow(dot(ea, V), 2.), .0016)); let fr = sqrt(max(1. - pow(dot(er, V), 2.), .0016)); let full = 1. + 3.2 * ss(.021, .009, rho) * select(1., 0., bit);
      var L = bzLace(a, re, rho, S, P, wa, wb, px / fa, px / fr, full, rim); let un = ss(.00034, .00085, px / min(fa + .25, 1.)) * step(rim, 1. - .85 * L.w); let gap = (1. - L.x) * un; L.x += gap * .90; alb *= 1. - .30 * gap * 2. * (.6 + .8 * fract(hr_(a, rho) * 7.)); F.m = bzMask(L.x, i.cp.xy); if (F.m == 0u) { discard; } hr = L.w; ndf = L.y; bar = abs(L.z) * step(.001, abs(L.z));
      // (a rib is round, with a keel along its front; the bars lie deeper)
      bn = (ea * (L.y * .95) + er * (L.z * .6)) * nr; let fr_ = i.ao > 0.; if (fr_) { alb *= 1. - .16 * nr * step(.99, 1. - abs(L.y)) + .12 * nr * ss(.3, 0., abs(L.y)); }
      // (the openings: two rows along the front of every rib)
      let no = ss(.00016, .00006, px); if (no > 0. && fr_) { let oy = fract(rho / .00032 + select(0., .5, L.y > 0.)) - .5; let od = length(vec2f((abs(L.y) - .48) * wa * .5, oy * .00032)); alb *= 1. - .62 * no * ss(.000080, .000046, od) * step(.0, .6 - abs(L.z)); }
    }
  } else if (fm > 3.5 && fm < 4.5 && i.ao < 0.) { F.m = bzMask(.52, i.cp.xy); if (F.m == 0u) { discard; } }
  let A = pmTri(p + t * 3., on, 9.); let B = pmTri(p + t * 5., on, 41.); let C = pmTri(p + t, on, 130.);
  // (the foot is rough stone, with the lowest ribs as ridges that run out over it)
  if (lace && abs(i.ao) < .47) { let an = atan2(p.z, p.x) * 23. + 5. * B.a; let rl = length(p.xz); let fa = ss(.0022, .0006, px) * ss(.026, .010, rl); bn = ((vec3f(B.r, B.g, B.b) - .5) * .9 + (vec3f(C.r, C.g, C.a) - .5) * .7) * ss(.002, .0004, px) + vec3f(0. - p.z, 0., p.x) / max(rl, 1e-5) * (cos(an) * .8 * fa); alb *= (1. + .18 * sin(an) * fa) * (.75 + .5 * B.b); }
  if (!lace) {
    bn = ((vec3f(B.r, B.g, B.b) - .5) * .55 + (vec3f(C.r, C.g, C.a) - .5) * .5) * ss(.002, .0004, px);
    // (ribbons, lumps and walls: smooth low spots a few millimetres apart, and openings as fine as needle pricks between them)
    if (fm > 4.5 || fm < 3.5) { let cs = select(.0055, .0060, fm > 3.5); var d = vec4f(0.); if (px < .0022) { d = pmDots(p, on, cs, .40, .85); } let v = ss(.0022, .0006, px); let k = ss(.0, .7, d.w) * v; let lump = fm > 4.5 && fm < 5.5; bn += d.xyz * (k * select(.22, 1.15, lump)); alb *= 1. + select(-.03, .16, lump) * k; let no = ss(.00022, .00008, px); if (no > 0.) { let e = pmDots(p, on, .00046, .30, .9); alb *= 1. - .5 * no * ss(0., .6, e.w) * (1. - k * .9); }
      if (lump) { let ly = fract(p.y / (.0042 + .001 * t) + (A.a - .5) * 1.6); alb *= 1. - .22 * v * ss(.2, .0, ly) * ss(.95, .6, on.y); } }
    else { let no = ss(.0002, .00007, px); if (no > 0.) { let e = pmDots(p, on, .00040, .30, .9); alb *= 1. - .45 * no * ss(0., .6, e.w); } }
  }
  if (in_) { n0 = -n0; bn = bn * select(1., -1., lace); }
  // broad stains, old and dull at the foot, where the crusts of the stone have grown over it; its young rim is pale
  alb *= (.80 + .38 * fract(t * 53.1)) * mix(1., .70 + .60 * A.g, select(1., .35, lace)) * mix(1., .84 + .32 * B.b, select(1., .4, lace)) * (1. + (hr - .5) * .22 * nr); if (!bit) { alb = mix(alb, mix(ROCK2 * 1.1, mix(ROCK0, ROCK1, .5) * .7, A.b), ss(.42, .06, yy + (A.a - .5) * .4 + (B.a - .5) * .2) * .9); alb = mix(alb, alb * 1.28 + .035, ss(.70, 1., yy + (B.a - .5) * .25)); alb *= mix(.82, 1.06, ss(.1, .7, yy)); } else { alb = mix(alb, mix(ROCK0, ROCK1, .5) * .7, .5); }
  let z = zone(i.wp); let v1 = vol(i.wp + n0 * 1.2); let N = normalize(n0 + bn - n0 * dot(bn, n0)); let fold = select(1., .74, in_ && fm < 1.5); let ao = aw * mix(.6, 1., sat(i.f.y)) * (1. - .30 * ndf * ndf * nr) * (1. - .25 * bar * nr) * fold;
  // (the sun goes through lace and a little way through thin stone: a fan with the sun behind it is not black)
  let E = sunE(i.wp.y, z) * shadow4(i.wp + n0 * .10) * mix(.10, 1., ss(.15, .6, aw)) * mix(1., .8, 1. - fold); let nl = dot(N, g.sun.xyz); let ndl = sat(nl) + select(.05, .24, lace) * sat(.35 - nl);
  let c = alb * (E * ndl * (.10 + caus(i.wp, dist) * 2.5) + amb(i.wp, N, v1.g, z) * ao + side(i.wp, N, sat((v1.r - .3) * 1.4), z) * ao * .5 + BACK * (1.15 - .35 * N.y) * ao);
  F.c = fin(fog(c, i.wp, z)); return F;
}
// What lights a point of a mesh that is not looked at from close by, for both of its sides (l: the one its normal n looks to, k: the other), with the haze laid on, and what the haze adds (s).
// From 70 cm on the ribs are finer than a pixel and the normal is that of the mesh: the light changes so little from one point to the next that no pixel has to work it out
struct BzL { l: vec3f, k: vec3f, s: vec3f };
fn bzLit(w: vec3f, n: vec3f, aw: f32, open: f32, fm: f32) -> BzL {
  var o: BzL; let z = zone(w); let v0 = vol(w + n * 1.2); let v1 = vol(w - n * 1.2); let d = length(w - g.cam.xyz); let nl = dot(n, g.sun.xyz); let E = sunE(w.y, z) * shadow4(w + n * .10 * sign(nl)) * mix(.10, 1., ss(.15, .6, aw)) * (.10 + caus(w, d) * 2.5);
  let th = select(.05, .24, fm < 2.5); let fo = select(1., .74, fm < 1.5); let sd = side(w, n, 1., z) * .5; o.s = fog(vec3f(0.), w, z); let T = fog(vec3f(1.), w, z) - o.s; let ao = aw * mix(.6, 1., open);
  o.l = T * (E * (sat(nl) + th * sat(.35 - nl)) + (amb(w, n, v0.g, z) + sd * sat((v0.r - .3) * 1.4) + BACK * (1.15 - .35 * n.y)) * ao);
  o.k = T * (E * (sat(-nl) + th * sat(.35 + nl)) * mix(1., .8, 1. - fo) + (amb(w, -n, v1.g, z) + sd * sat((v1.r - .3) * 1.4) + BACK * (1.15 + .35 * n.y)) * (ao * fo)); return o;
}
// The lace from 70 cm to four metres: its holes are still cut, as above, up to where they are half a pixel wide; from there on they are its dark share, and its rim is thin where it is ragged
struct BzM { @builtin(position) cp: vec4f, @location(0) l: vec4f, @location(1) k: vec4f, @location(2) s: vec4f, @location(3) p: vec4f, @location(4) on: vec4f, @location(5) @interpolate(flat) f: vec4f };
@vertex fn vsBryoM(i: VI) -> BzM {
  var o: BzM; let ql = length(i.b); let q = i.b / ql; let fm = floor(i.a.w * .1 + .001); let s = i.a.w - fm * 10.; let w = i.a.xyz + qrot(q, i.p) * s; let n = qrot(q, i.n.xyz); let V = normalize(g.cam.xyz - w); let aw = abs(i.n.w);
  let L = bzLit(w, n, min(aw / select(1., .9, aw > .47), 1.), sat((ql - 1.) * 2.), fm); let a = i.p + vec3f(0., .004, 0.); let m = i.n.xyz; var er = a - m * dot(a, m); var ea = bzTurn(a, fm > 1.5); ea = ea - m * dot(ea, m); let Vl = qrot(vec4f(-q.xyz, q.w), V);
  o.l = vec4f(L.l, sqrt(max(1. - pow(dot(ea / max(length(ea), 1e-7), Vl), 2.), .0016))); o.k = vec4f(L.k, sqrt(max(1. - pow(dot(er / max(length(er), 1e-7), Vl), 2.), .0016))); o.s = vec4f(L.s, length(w - g.cam.xyz)); o.p = vec4f(i.p * s, i.n.w); o.on = vec4f(i.n.xyz, dot(n, V));
  o.f = vec4f(fract(dot(i.a.xyz, vec3f(13.71, 7.93, 17.17))), sin(i.a.x * 1.7 + 2. * sin(i.a.z * 1.1) + fm * 2.) * sin(i.a.z * 1.9 - i.a.y * 1.3 + fm) * .5 + .5, fm, s); o.cp = g.vp * vec4f(w, 1.); return o;
}
@fragment fn fsBryoM(i: BzM) -> BzF {
  var F: BzF; F.m = 15u; let t = i.f.x; let fm = i.f.z; let s = i.f.w; let px = i.s.w * g.up.w * 2. / g.res.y; let on = normalize(i.on.xyz); let p = i.p.xyz; let q = p + vec3f(0., .004 * s, 0.); let rho = length(q); let a0 = abs(i.p.w); let solid = a0 < .47; let rim = sat((a0 - .9) * 10.);
  let tc = bzTone(fm, mix(i.f.y, fract(t * 29.3), .35)); var alb = tc.xyz; let yy = rho / (tc.w * s);
  if (!solid) {
    let fan = fm > 1.5; let crs = fan || fract(i.f.y * 7.3 + fm * .4) > .72; let full = 1. + 3.2 * ss(.021, .009, rho); var L = vec4f(1. - (1. - min(.5 * full, 1.) * sat((1. - rim) / .85)) * (1. - min(.165 * full, 1.) * step(rim, .3)), 0., 0., .5); var pit = 1.; var un = 1. - .5 * rim;
    if (px < .0011) {
      let a = select(atan2(0. - q.z, q.x), atan2(q.x, q.y), fan); var gr = bzTurn(q, fan); gr = gr - on * dot(gr, on); let re = 1. / max(length(gr), 1.);
      L = bzLace(a, re, rho, select(.00048, .00072, crs), select(.00076, .00104, crs), select(.00025, .00034, crs), select(.00012, .00018, crs), px / i.l.w, px / i.k.w, full, rim); un = ss(.00034, .00085, px / min(i.l.w + .25, 1.)) * step(rim, 1. - .85 * L.w); pit = .6 + .8 * fract(hr_(a, rho) * 7.);
    }
    let gap = (1. - L.x) * un; alb *= 1. - .60 * gap * pit; F.m = bzMask(L.x + gap * .90, i.cp.xy); if (F.m == 0u) { discard; }
  }
  let A = pmTri(p + t * 3., on, 9.); let B = pmTri(p + t * 5., on, 41.);
  if (solid) { let an = atan2(p.z, p.x) * 23. + 5. * B.a; alb *= (1. + .18 * sin(an) * ss(.0022, .0006, px) * ss(.026, .010, length(p.xz))) * (.75 + .5 * B.b); }
  alb *= (.80 + .38 * fract(t * 53.1)) * mix(1., .70 + .60 * A.g, .35) * mix(1., .84 + .32 * B.b, .4); alb = mix(alb, mix(ROCK2 * 1.1, mix(ROCK0, ROCK1, .5) * .7, A.b), ss(.42, .06, yy + (A.a - .5) * .4 + (B.a - .5) * .2) * .9); alb = mix(alb, alb * 1.28 + .035, ss(.70, 1., yy + (B.a - .5) * .25)); alb *= mix(.82, 1.06, ss(.1, .7, yy));
  F.c = fin(alb * select(i.l.xyz, i.k.xyz, i.on.w < 0.) + i.s.xyz); return F;
}
// The same from four metres on, where a colony is 10 to 30 pixels wide and a hole a fourth of one: the colour too is worked out at the points of the mesh, and a pixel only looks up its stains.
// u: where it looks for them, which of the two sides it shows, and how much of a feather is there
struct BzQ { @builtin(position) cp: vec4f, @location(0) l: vec3f, @location(1) k: vec3f, @location(2) s: vec3f, @location(3) u: vec4f };
@vertex fn vsBryoF(i: VI) -> BzQ {
  var o: BzQ; let t = fract(dot(i.a.xyz, vec3f(13.71, 7.93, 17.17))); let ql = length(i.b); let q = i.b / ql; let fm = floor(i.a.w * .1 + .001); let s = i.a.w - fm * 10.; let w = i.a.xyz + qrot(q, i.p) * s; let n = qrot(q, i.n.xyz); let p = i.p * s; let lace = fm < 2.5;
  let tn = sin(i.a.x * 1.7 + 2. * sin(i.a.z * 1.1) + fm * 2.) * sin(i.a.z * 1.9 - i.a.y * 1.3 + fm) * .5 + .5; let tc = bzTone(fm, mix(tn, fract(t * 29.3), .35)); let rho = length(p + vec3f(0., .004 * s, 0.)); let yy = select(rho, p.y + .004 * s, fm > 2.5) / (tc.w * s);
  // (the holes of the lace are its dark share; near the foot they are closed)
  var alb = tc.xyz * select(1., 1. - .24 * ss(.009, .021, rho), lace && abs(i.n.w) > .47) * (.80 + .38 * fract(t * 53.1)); alb = mix(alb, (ROCK2 * 1.1 + mix(ROCK0, ROCK1, .5) * .7) * .5, ss(.42, .06, yy) * .9); alb = mix(alb, alb * 1.28 + .035, ss(.70, 1., yy)); alb *= mix(.82, 1.06, ss(.1, .7, yy));
  let L = bzLit(w, n, select(abs(i.n.w), min(abs(i.n.w) / .9, 1.), lace), sat((ql - 1.) * 2.), fm); o.l = L.l * alb; o.k = L.k * alb; o.s = L.s; o.u = vec4f((p.xz + p.y * vec2f(.8, .6) + t * 3.) * 9., dot(n, g.cam.xyz - w), select(1., .52, fm > 3.5 && fm < 4.5 && i.n.w < 0.)); o.cp = g.vp * vec4f(w, 1.); return o;
}
fn bzFar(i: BzQ) -> vec4f { let A = textureSample(tD, sR, i.u.xy); return fin(select(i.l, i.k, i.u.z < 0.) * (.72 + .30 * A.g + .26 * A.b) + i.s); }
@fragment fn fsBryoF(i: BzQ) -> @location(0) vec4f { return bzFar(i); }
// (the feathers are half air)
@fragment fn fsBryoG(i: BzQ) -> BzF { var F: BzF; F.m = bzMask(i.u.w, i.cp.xy); F.c = bzFar(i); return F; }
`;
