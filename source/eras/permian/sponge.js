// ============================================================================
// permian: the sponges of the reef
// ============================================================================
// Four forms that build on these mounds and one that lay on the sand between them, with the measures of docs/research/permian/sponge.md (there is the
// source of each; (e) below is an estimate):
//   0 beads    Girtyocoelia dunbari: strings of lime beads 12 to 14 mm thick, one every 7 to 8 mm, with spouts; 5 to 15 cm long (e)
//   1 tubes    Heliospongia vokesi: 5 to 11 cm thick, 20 to 45 cm high (e), some stems from one foot, a mouth in the round top. Its skeleton is silica
//   2 plates   Guadalupia: 10 to 30 cm wide (e), 4 or 13 mm thick, domed, knobbly above and smooth below
//   3 fingers  "Amblysiphonella" (Stylopegma): 12 to 18 mm thick, 5 to 15 cm long (e), smooth, with soft waists
//   4 ball     Defordia defuncta: a bun of 4 to 17 cm with knobs and outlets, loose on the sand
// They grew in clumps of one kind each. Their living colours are not known: here each has a plain tone of lime, grey or brown of its own. Only the
// tips are alive and clean; the feet are old, dull and grown over by the same crusts as the stone.
// The meshes are in metres, +y up, the foot at 0 with a root below it. The fourth number of a point: how open to the light it lies.
// A mesh comes in three: q 2 near, 1 from some 80 cm on, 0 from five metres on.

// A stem along the curve P(t), t from 0 to 1. rows: [t, how far beyond that place along the stem, its radius (both a number or a function of the angle),
// ao]; they go up the outside, over the top and down into the mouth. S: sides. The last row is closed with a point
function spStem(m, P, rows, S, seal = 1) {
  const F = [], N = 16; let u = [1, 0, 0];
  for (let i = 0; i <= N; i++) {
    const a = P(max(i - 0.5, 0) / N), b = P(min(i + 0.5, N) / N); let t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const l = hypot(...t) || 1; t = t.map((v) => v / l);
    const d = u[0] * t[0] + u[1] * t[1] + u[2] * t[2]; u = [u[0] - d * t[0], u[1] - d * t[1], u[2] - d * t[2]]; const k = hypot(...u) || 1; u = u.map((v) => v / k); F.push([t, u]);
  }
  const L = []; let c, T, U, V, ao;
  for (let n = 0; n < rows.length; n++) {
    const [t, off, R] = rows[n], f = clamp(t, 0, 1) * N, i = min(f | 0, N - 1), w = f - i; ao = rows[n][3]; T = F[i][0].map((v, k) => mix(v, F[i + 1][0][k], w)); U = F[i][1].map((v, k) => mix(v, F[i + 1][1][k], w));
    V = [T[1] * U[2] - T[2] * U[1], T[2] * U[0] - T[0] * U[2], T[0] * U[1] - T[1] * U[0]]; c = P(clamp(t, 0, 1)); const g = [], fo = typeof off === 'function', o0 = fo ? 0 : off; c = c.map((v, k) => v + T[k] * o0);
    for (let s = 0; s < S; s++) { const a = TAU * (s + 0.5 * (n & 1)) / S, r = typeof R === 'number' ? R : R(a), x = r * cos(a), y = r * sin(a), e = fo ? off(a) : 0; g.push(m.v(c[0] + U[0] * x + V[0] * y + T[0] * e, c[1] + U[1] * x + V[1] * y + T[1] * e, c[2] + U[2] * x + V[2] * y + T[2] * e, typeof ao === 'number' ? ao : ao(a))); } L.push(g);
  }
  for (let n = 0; n < L.length - 1; n++) for (let s = 0; s < S; s++) { const t = (s + 1) % S, a = L[n][s], b = L[n][t], d = L[n + 1][s], e = L[n + 1][t]; if (n & 1) { m.tri(a, b, e); m.tri(a, e, d); } else { m.tri(a, b, d); m.tri(b, e, d); } }
  if (seal) { const g0 = L[L.length - 1].map((v) => m.p.slice(v * 3, v * 3 + 3)); c = [0, 1, 2].map((k) => g0.reduce((s, p) => s + p[k], 0) / S); const e = m.v(c[0], c[1], c[2], typeof ao === 'number' ? ao : 0.5), g = L[L.length - 1]; for (let s = 0; s < S; s++) m.tri(e, g[s], g[(s + 1) % S]); }
  return (t, a, r) => { const f = clamp(t, 0, 1) * N, i = min(f | 0, N - 1), w = f - i, T = F[i][0].map((v, k) => mix(v, F[i + 1][0][k], w)), U = F[i][1].map((v, k) => mix(v, F[i + 1][1][k], w)), V = [T[1] * U[2] - T[2] * U[1], T[2] * U[0] - T[0] * U[2], T[0] * U[1] - T[1] * U[0]], d = [0, 1, 2].map((k) => U[k] * cos(a) + V[k] * sin(a)); return [P(clamp(t, 0, 1)).map((v, k) => v + d[k] * r), d, T]; };
}
function meshSponge(form, sd, q, lo = 0) { // (lo: with q 0, the plates from ten metres on, all others from 16)
  const m = new Mesh(), h = (k) => pmHash(sd, k, 173 + form), low = (y, H) => mix(0.5, 1, sstep(0.0, 0.5 * H, y));
  // --- strings of beads: six to eight from one spot, each bent in its own way, some young, some broken off short
  if (form === 0) {
    const n = q ? 6 + floor(2.9 * h(1)) : 6;
    for (let k = 0; k < n; k++) {
      const a = TAU * (k * 0.382 + 0.2 * h(k + 10)), o = k ? 0.009 + 0.026 * sqrt(k / n) * (0.7 + 0.5 * h(k + 15)) : 0, len = q && h(k + 25) > 0.84 ? 0.026 : 0.036 + 0.105 * h(k + 20), lean = 0.15 + 0.95 * h(k + 30), b = 1.1 * (h(k + 40) - 0.5), w = 7 * h(k + 50), r = 0.0058 + 0.0016 * h(k + 60), bw = 0.004 + 0.010 * h(k + 65);
      const P = (t) => { const s = t * len, e = o + lean * 0.42 * s * (1 - 0.35 * t) + bw * (sin(4.4 * t + w) - sin(w)) * t; return [e * cos(a) - b * s * t * sin(a), s * (1 - 0.13 * lean * t) - 0.004, e * sin(a) + b * s * t * cos(a)]; };
      const nb = round(len / 0.0076), rows = [], top = 1;
      if (q) {
        const U = q > 1 ? [0.02, 0.16, 0.36, 0.64, 0.84] : [0.06, 0.5]; rows.push([0, -0.03, r * 1.5, 0.5], [0, 0.0034, r * 1.6, 0.5], [0, 0.0072, r * 1.22, 0.55]);
        for (let i = 0; i < nb; i++) { const f = r * (0.76 + 0.46 * h(i + 20 * k + 100)) * (i === nb - 1 ? 0.9 : 1), sq = 0.14 * (h(i + 20 * k + 300) - 0.5), ph = TAU * h(i + 20 * k + 500); for (const u of U) { const v = 2 * u - 1, c = sqrt(max(1 - v * v, 0)), y = (i + u) / nb; if (y * len < 0.012) continue; rows.push([y, 0, q > 1 ? (e) => f * (0.64 + 0.38 * pow(c, 0.7)) * (1 + sq * cos(2 * e + ph) + 0.03 * sin(5 * e + ph)) : f * (0.78 + 0.24 * c), low(y * len, len) * mix(0.4, 1, sstep(0.15, 0.75, c))]); } }
        rows.push([top, 0.0008, r * 0.62, 0.95], [top, 0.0022, r * 0.36, 1]); if (q > 1) rows.push([top, 0.0021, r * 0.22, 0.6], [top, -0.002, r * 0.17, 0.08]);
        const at = spStem(m, P, rows, q > 1 ? 13 : 7);
        // (the spouts: the neck of a bottle each, two or three to a bead, swelling out of it)
        if (q > 1) for (let i = 2; i < nb; i++) for (let j = 0; j < 3; j++) {
          const g = i * 31 + k * 400 + j * 7; if (h(g + 1000) < 0.34) continue; const e = TAU * (j / 3 + 0.25 * h(g + 2000) + i * 0.17), [p, d, T] = at((i + 0.5) / nb, e, r * 0.93), l = 0.0012 + 0.0024 * h(g + 3000) * h(g + 3100), tl = 0.5 * (h(g + 3200) - 0.2), D = [0, 1, 2].map((c) => d[c] + T[c] * tl), s = (c) => p.map((v, x) => v + D[x] * c);
          pmTube(m, [s(-0.0010), s(-0.0002), s(l * 0.4), s(l * 0.9), s(l), s(l * 0.98), s(-0.0002)], [0.0026, 0.0018, 0.00120, 0.00108, 0.00098, 0.00078, 0.00050], 11, [0.75, 0.85, 0.9, 1, 1, 0.35, 0.05], 0);
        }
      } else if (lo) spStem(m, P, [[0, -0.04, r * 1.5, 0.3], [1, 0, r * 1.15, 1]], 3); else spStem(m, P, [[0, -0.04, r * 1.4, 0.3], [0.5, 0, r * 1.15, 0.75], [1, 0, r * 0.95, 1]], 4);
    }
  }
  // --- a large tube, every second one forked. Each stands by itself on the stone, so that none hangs where the stone falls away; side by side they make the clump
  if (form === 1) {
    const tube = (base, a, len, r, lean, k, t0) => {
      const w = 6 * h(k + 50), P = (t) => { const s = t * len, e = lean * s * (1 - 0.45 * t) + 0.014 * (sin(3.1 * t + w) - sin(w)) * t; return [base[0] + e * cos(a) + 0.018 * (sin(2.3 * t + 2 * w) - sin(2 * w)) * t, base[1] + s * (1 - 0.2 * lean), base[2] + e * sin(a)]; };
      const S = q > 1 ? 34 : q ? 17 : lo ? 5 : 7, rm = r * (0.24 + 0.2 * h(k + 60)), hd = (r - rm) * (0.7 + 0.25 * h(k + 70)), rows = [], n1 = (e, t) => vnoise(cos(e) * 1.5 + k * 3 + sd, t * len * 22, sin(e) * 1.5), n2 = (e, t) => vnoise(cos(e) * 4 + k * 5, t * len * 60, sin(e) * 4 + sd), fl = (e, t) => sin(5 * e + w + 2.2 * sin(t * len * 17 + k)) * (0.4 + 0.6 * n1(e + 2, t)), tp = TAU * h(k + 80), ta = r * (0.12 + 0.34 * h(k + 90)), tilt = (d) => (e) => d + ta * cos(e - tp);
      const R = (t) => { const g = r * (mix(t0 ? 0.9 : 1.12, 0.84, sstep(0, 0.22, t)) + 0.2 * sstep(0.25, 0.9, t)) * (1 + 0.05 * sin(t * len * 42 + w)); return q > 1 ? (e) => g * (0.74 + 0.38 * n1(e, t) + 0.20 * n2(e, t) + 0.05 * fl(e, t)) : q ? (e) => g * (0.91 + 0.22 * n1(e, t)) : g * (lo ? 1.08 : 1.02); }, nr = q > 1 ? max(9, round(len * 62)) : q ? 5 : lo ? 1 : 2;
      if (t0) rows.push([0, 0, r * 0.4, 0.5], [0, r * 0.3, r * 0.95, 0.6]); else if (lo) rows.push([0, -0.06, r * 1.6, 0.5], [0, 0.014, r * 1.35, 0.6]); else rows.push([0, -0.06, r * 1.35, 0.5], [0, 0.000, r * 1.72, 0.55], [0, 0.008, r * 1.45, 0.55], [0, 0.020, r * 1.16, 0.6]);
      for (let i = 0; i <= nr; i++) { const t = i / nr; if (t * len < (t0 ? r * 0.5 : 0.032) && i < nr) continue; rows.push([t, i === nr && q ? tilt(0) : i === nr - 1 && q > 1 ? (e) => 0.55 * tilt(0)(e) : 0, R(t), t0 ? mix(0.6, 1, sstep(0, 0.3, t)) : low(t * len, len * 0.7)]); }
      const top = R(1), f = (e) => (typeof top === 'number' ? top : top(e)); for (const c of q > 1 ? [22, 44, 64, 80] : q ? [30, 58, 82] : lo ? [] : [60]) { const x = cos(c * PI / 180), y = sin(c * PI / 180); rows.push([1, tilt(hd * y), (e) => rm + (f(e) - rm) * x, 1]); }
      // (the mouth: a sharp inner edge, ridges that run down inside, and a floor)
      if (q > 1) { const rd = (e, d) => rm * d * (1 + 0.07 * sin(9 * e + w)); rows.push([1, tilt(hd - 0.0015), (e) => rd(e, 0.95), 0.75], [1, tilt(hd - 0.012), (e) => rd(e, 0.90), 0.38], [1, hd - 0.034, (e) => rd(e, 0.82), 0.14], [1, hd - 0.054, (e) => rd(e, 0.5), 0.05]); } else rows.push([1, tilt(hd - 0.006), rm * 0.9, 0.25], ...(q ? [[1, hd - 0.04, rm * 0.7, 0.05]] : []));
      return spStem(m, P, rows, S);
    };
    const a = TAU * h(10), len = 0.15 + 0.045 * sd + 0.04 * h(20), r = 0.027 + 0.020 * h(30), at = tube([0, -0.004, 0], a, len, r, 0.05 + 0.35 * h(40), 0, 0);
    if (sd & 1) { const p = at(0.36 + 0.2 * h(7), 0, 0)[0]; tube([p[0], p[1], p[2]], a + 2.2 + 1.6 * h(6), len * (0.35 + 0.3 * h(8)), r * 0.8, 0.62, 7, 1); }
  }
  // --- plates: three or four over each other like tiles, longest towards +x. Each comes out of the stone along a broad root, a little further back than the
  // one below it, bends over and grows out thin, with lobes and a wavy rim
  if (form === 2) {
    const n = 2 + (sd + 1) % 3;
    for (let k = 0; k < n; k++) {
      const yaw = 1.5 * (h(k + 10) - 0.5) + (k & 1 ? 0.35 : -0.35), w = (0.036 + 0.082 * h(k + 20)) * (1 - 0.06 * k), th = h(k + 30) > 0.25 ? 0.0062 : 0.0030, y0 = 0.012 + (0.020 + 0.016 * h(k + 45)) * k + 0.010 * h(k + 40), up = 0.50 * h(k + 50) - 0.04, fo = 0.4 + 1.3 * h(k + 55), lx = 0.015 + 0.40 * y0, lz = 0.55 * w + 0.010, X0 = -0.9 * y0, Z0 = 0.04 * (h(k + 80) - 0.5) * k, S = q > 1 ? 52 : q ? 24 : lo ? 7 : 12, p1 = 6 * h(k + 60), p2 = 6 * h(k + 70);
      const rim = (a) => w * (1 + 0.50 * cos(a)) * (1 + 0.10 * sin(2 * a + p1) + 0.12 * sin(3 * a + p2) + 0.06 * sin(5 * a + p1 + p2) + (q ? 0.05 * sin(8 * a + 2 * p1) + 0.03 * sin(13 * a + p2) : 0)), dip = (x, z) => exp(-pow(max(x, 0) / lx, 2) - pow(z / lz, 4));
      const Y = (x, z, r) => y0 - (y0 + 0.022) * dip(x, z) + up * (x + 0.35 * w) * (0.5 + 0.5 * r) - 0.10 * w * r * r + (q ? 0.008 * r * sin(52 * x + p1) * sin(47 * z + p2) + 0.010 * fo * r * r * r * sin((3 + (k + sd) % 3) * atan2(z, x) + p2) + 0.005 * r * r * r * sin(9 * atan2(z, x) + 2 * p1) : 0);
      const ring = (r, s, t) => { const g = []; for (let i = 0; i < S; i++) { const a = TAU * (i + 0.5 * t) / S, e = rim(a) * r, x = e * cos(a) + 0.34 * w * r, z = e * sin(a), dp = dip(x, z), y = Y(x, z, r) + s * th * (1 - 0.3 * r * r * r) - (s < 0 ? 0.014 * exp(-pow(max(x, 0) / 0.032, 2) - pow(z / lz, 4)) * min(1, -s) : 0), c = cos(yaw), d = sin(yaw); g.push(m.v(X0 + x * c + z * d, y, Z0 + z * c - x * d, s > 0.5 ? mix(1, 0.4, min(1, 1.3 * dp)) * mix(0.66, 1, sstep(0.1, 0.8, r)) * (k < n - 1 && x < 0.3 * w ? 0.8 : 1) : s > -0.5 ? mix(1, 0.5, dp) : mix(0.42, 0.85, r))); } return g; };
      const G = q > 1 ? [[0.07, 1], [0.15, 1], [0.25, 1], [0.38, 1], [0.52, 1], [0.66, 1], [0.79, 1], [0.90, 1], [0.97, 0.92], [1, 0.5], [1.008, 0], [0.998, -0.5], [0.965, -0.92], [0.86, -1], [0.66, -1], [0.48, -1], [0.33, -1], [0.20, -1], [0.10, -1]] : q ? [[0.14, 1], [0.32, 1], [0.58, 1], [0.82, 1], [0.97, 0.9], [1, 0], [0.95, -1], [0.55, -1], [0.2, -1]] : lo ? [[0.6, 1], [1, 0.2]] : [[0.3, 1], [0.7, 1], [1, 0.6], [0.8, -1]];
      const L = G.map(([r, s], i) => ring(r, s, i & 1)), top = m.v(X0, Y(0, 0, 0) + th, Z0, 0.3), f = []; for (let i = 0; i < S; i++) { const a = TAU * i / S, x = 0.010 * cos(a), z = 0.6 * lz * sin(a); f.push(m.v(X0 + x * cos(yaw) + z * sin(yaw), -0.050, Z0 + z * cos(yaw) - x * sin(yaw), 0.3)); } L.push(f);
      for (let s = 0; s < S; s++) m.tri(top, L[0][(s + 1) % S], L[0][s]);
      for (let i = 0; i < L.length - 1; i++) for (let s = 0; s < S; s++) { const t = (s + 1) % S, a = L[i][s], b = L[i][t], e = L[i + 1][s], g = L[i + 1][t]; if (i & 1) { m.tri(a, b, g); m.tri(a, g, e); } else { m.tri(a, b, e); m.tri(b, g, e); } }
    }
  }
  // --- fingers, in a thicket: thick and thin, long and short, some forked, some broken off
  if (form === 3) {
    const n = q ? 8 + floor(3.9 * h(1)) : 7;
    const finger = (P, len, r, k, t0) => {
      const w = 6 * h(k + 50), rm = r * (0.12 + 0.28 * h(k + 80)), wl = 0.012 + 0.014 * h(k + 60), R = (t) => r * (mix(1.05, 0.90, sstep(0, 0.2, t)) + 0.14 * t) * (1 + (q ? 0.10 * sin(TAU * t * len / wl + w + 1.5 * sin(t * len * 90 + w)) : 0)), nr = q > 1 ? max(8, round(len * 210)) : q ? 5 : 1;
      const rows = t0 ? [[0, 0, r * 0.4, 0.5], [0, r * 0.35, r * 0.95, 0.7]] : q ? [[0, -0.035, r * 1.5, 0.5], [0, 0.0034, r * 1.6, 0.5], [0, 0.0080, r * 1.2, 0.55]] : [[0, -0.04, r * 1.3, 0.3]];
      for (let i = lo; i <= nr; i++) { const t = i / nr, g = R(t) * (lo ? 1.15 : 1); if (q && t * len < (t0 ? r * 0.6 : 0.0135)) continue; rows.push([t, 0, q > 1 ? (e) => g * (1 + 0.06 * sin(2 * e + w + 3 * t) + 0.04 * sin(3 * e + 9 * t)) : g, (t0 ? 1 : low(t * len, len * 0.9)) * (q > 1 ? mix(0.66, 1, 0.5 + 0.5 * sin(TAU * t * len / wl + w + 1.5 * sin(t * len * 90 + w))) : 1)]); }
      const g = R(1), hd = r * (0.75 + 0.25 * h(k + 90)); for (const c of q > 1 ? [20, 40, 60, 78] : q ? [35, 68] : []) rows.push([1, hd * sin(c * PI / 180), rm + (g - rm) * cos(c * PI / 180), 1]); if (q > 1) rows.push([1, hd - 0.0006, rm * 0.9, 0.6], [1, hd - 0.006, rm * 0.75, 0.08]); else if (q) rows.push([1, hd * 0.6, rm, 0.2]);
      return spStem(m, P, rows, q > 1 ? 13 : q ? 8 : lo ? 3 : 4);
    };
    for (let k = 0; k < n; k++) {
      const a = TAU * (k * 0.618 + 0.12 * h(k + 10)), o = (0.008 + 0.042 * sqrt((k + 0.3) / n)) * (0.8 + 0.3 * h(k + 15)), stub = q && h(k + 25) > 0.86, len = stub ? 0.022 : (0.030 + 0.108 * h(k + 20)) * (1.1 - 0.35 * k / n), r = 0.0060 + 0.0032 * h(k + 30), lean = 1.1 * (o / 0.05) * (0.2 + 0.9 * h(k + 40)), w = 6 * h(k + 55), bw = 0.003 + 0.011 * h(k + 65), b = h(k + 70) - 0.5;
      const P = (t) => { const s = t * len, e = o + lean * 0.5 * s * (1 - 0.3 * t) + bw * (sin(3.7 * t + w) - sin(w)) * t, g = a + 0.9 * t * b; return [e * cos(g), s * (1 - 0.12 * lean) - 0.004, e * sin(g)]; }, at = finger(P, len, r, k, 0);
      if (q && len > 0.06 && h(k + 110) > 0.5) { const tf = 0.35 + 0.3 * h(k + 120), c = at(tf, 0, 0)[0], g = a + 1.2 + 3.6 * h(k + 130), l2 = len * (1 - tf) * (0.6 + 0.5 * h(k + 140)); finger((t) => { const s = t * l2, e = 0.75 * s * (1 - 0.45 * t); return [c[0] + e * cos(g), c[1] + s * 0.92, c[2] + e * sin(g)]; }, l2, r * 0.88, k + 20, 1); }
    }
  }
  // --- the ball: an uneven bun with a smooth foot, lying in the sand
  if (form === 4) {
    const S = q > 1 ? 40 : q ? 14 : 7, N = q > 1 ? 20 : q ? 7 : 3, L = [], f = (x, y, z) => 1 + 0.44 * (vnoise(x * 1.5 + sd * 5, y * 1.5, z * 1.5) - 0.5) + (q > 1 ? 0.20 * (vnoise(x * 4 + sd, y * 4, z * 4) - 0.5) : 0), c = m.v(0, 0.066 * f(0, 1, 0), 0, 1);
    for (let i = 1; i <= N; i++) { const t = PI * 0.84 * i / N, g = []; for (let s = 0; s < S; s++) { const a = TAU * (s + 0.5 * (i & 1)) / S, x = sin(t) * cos(a), y = cos(t), z = sin(t) * sin(a), r = f(x, y, z), o = 1 - 0.16 * (q > 1 ? pow(max(0, sin(3 * a + 2 * sin(2 * t) + sd)), 6) * sin(t) : 0); g.push(m.v(0.05 * x * r * o, (y > 0 ? 0.066 : 0.035) * y * r * o, 0.05 * z * r * o, mix(0.2, 1, sstep(0.0, 0.62, y)) * (0.5 + 0.5 * o))); } L.push(g); }
    for (let s = 0; s < S; s++) m.tri(c, L[0][(s + 1) % S], L[0][s]); for (let i = 0; i < N - 1; i++) for (let s = 0; s < S; s++) { const t = (s + 1) % S, a = L[i][s], b = L[i][t], e = L[i + 1][s], g = L[i + 1][t]; if (i & 1) { m.tri(a, b, e); m.tri(b, g, e); } else { m.tri(a, b, g); m.tri(a, g, e); } }
  }
  return m.build();
}

// What has broken off and lies in the pockets and at the foot of the wall, open at its broken end. form 0: some beads of a string, hollow, with the tube that ran through them; 1: a
// piece of a large tube, a thick ring with a round hole; 3: a finger, with the floors of its chambers in the break
function meshSpongeBit(form, sd, q) {
  const m = new Mesh(), h = (k) => pmHash(sd, k, 191), r = form === 0 ? 0.0066 : form === 1 ? 0.034 : 0.0078, len = form === 0 ? 0.036 : form === 1 ? 0.060 + 0.05 * h(9) : 0.045, O = (v, t) => (form === 1 && q ? (e) => v + r * (t ? 0.62 * cos(e - 1) : 0.50 * cos(e - 2.6)) + r * 0.10 * sin(3 * e + 2 * sin(2 * e) + sd + 4 * t) + r * 0.03 * sin(8 * e + 3 * sin(e) + t) : form === 3 && q ? (e) => v + r * 0.5 * cos(e - 2 * t) + r * 0.12 * sin(3 * e + t) : v), S = form === 1 ? (q ? 30 : 8) : q ? 12 : 5, P = (t) => [(t - 0.5) * len, 0.004 * sin(3 * t + sd) * (len / 0.05), 0.006 * t * t * (len / 0.05)], rows = [];
  const jag = (a, k) => r * 0.10 * (sin(3 * a + k) + 0.7 * sin(7 * a + 2 * k)), hole = form === 1 ? 0.42 : 0.3, R = (t) => (form === 0 ? r * (0.78 + 0.24 * pow(max(1 - pow(2 * fract(t * len / 0.0076) - 1, 2), 0), 0.35)) : form === 1 ? r * (1.06 - 0.26 * t + 0.07 * sin(7 * t + sd)) : r * (1 + 0.08 * sin(TAU * t * len / 0.016)));
  const inner = (t, k, off) => { rows.push([t, O(off, t), r * 0.90, 0.9], [t, O(off * (form === 0 ? -3 : form === 1 ? -4 : 0.6), t), r * (form === 0 ? 0.86 : 0.66), form === 0 ? 0.2 : 0.55], [t, O(off * 0.5, t), r * hole * 1.15, 0.7], [t, O(off * 0.4, t), r * hole, 0.5], [t, -off * 12, r * hole * 0.8, 0.06]); };
  const a = []; const nr = q ? (form === 0 ? 22 : 9) : 2; for (let i = 0; i <= nr; i++) { const t = i / nr, g = R(t); a.push([t, i === 0 || i === nr ? O(0, t) : form === 1 && q && (i === 1 || i === nr - 1) ? (e) => 0.5 * O(0, t)(e) : 0, q && (i === 0 || i === nr) ? (e) => g + jag(e, i) : q ? (e) => g * (1 + 0.06 * sin(2 * e + sd + 2 * t)) : g, 0.9]); }
  inner(0, 1, -0.001); rows.push([0, 0.0121, 0.0001, 0.05]); rows.reverse(); rows.push(...a); const e = rows.length; inner(1, 2, 0.001); if (!q) { rows.length = 0; rows.push([0, -0.001, r * hole, 0.1], ...a, [1, 0.001, r * hole, 0.1]); }
  spStem(m, P, rows, S); return m.build();
}

// An instance: its place (a.xyz), ten times its form (five more for a broken piece) plus its size against the mesh (a.w), its turn (b: a quaternion, longer than 1 by half of how
// open its place is). A sponge grows halfway between straight up and straight out of the stone, so the ground it stands on is known here too: the mirror image of
// up in the way it grows. Its feet are moved along its stems until they stand on that slope; further up the stems keep their places
const S_SPG = /*wgsl*/`
struct SpO { @builtin(position) cp: vec4f, @location(0) wp: vec3f, @location(1) n: vec3f, @location(2) op: vec3f, @location(3) on: vec3f, @location(4) @interpolate(flat) f: vec4f, @location(5) ao: f32 };
fn spAt(i: VI) -> SpO {
  var o: SpO; let sd = fract(dot(i.a.xyz, vec3f(13.71, 7.93, 17.17))); let ql = length(i.b); let q = i.b / ql; let f5 = floor(i.a.w * .1 + .001); let s = i.a.w - f5 * 10.; let fm = f5 - select(0., 5., f5 > 4.5); var p = i.p; var n = i.n.xyz;
  if (f5 < 3.5) {
    let u = qrot(q, vec3f(0., 1., 0.)); let l = qrot(vec4f(-q.xyz, q.w), 2. * u.y * u - vec3f(0., 1., 0.)); let k = -l.xz / max(l.y, .5) * min(1., .1 / max(length(p.xz), .001));
    // (not a plate: its root goes back into the stone as it is)
    if (fm < 1.5 || fm > 2.5) { let f = 1. - .8 * ss(0., select(.085, .24, fm > .5 && fm < 1.5), p.y); p.y += dot(k, p.xz) * f; n = normalize(vec3f(n.x - k.x * f * n.y, n.y, n.z - k.y * f * n.y)); }
  }
  let w = i.a.xyz + qrot(q, p) * s; o.wp = w; o.n = qrot(q, n); o.op = i.p * s; o.on = i.n.xyz; o.ao = i.n.w; o.f = vec4f(sd, (ql - 1.) * 2., fm, s); o.cp = g.vp * vec4f(w, 1.); return o;
}
@vertex fn vsSpg(i: VI) -> SpO { return spAt(i); }
// round dimples (or, turned over, knobs) one to a cell of cs metres, r of a cell wide: how deep the place lies in one (w), and the way down
fn pmDots(p: vec3f, n: vec3f, cs: f32, r: f32, many: f32) -> vec4f {
  // (the cells lie askew to the axes of every mesh, or a flat side would show their rows)
  let M = mat3x3f(.667, .667, .333, -.667, .333, .667, .333, -.667, .667); let w = M * p / cs; let c0 = floor(w - .5); var b = vec4f(0.);
  for (var a = 0; a < 8; a++) {
    let c = c0 + vec3f(f32(a & 1), f32((a >> 1) & 1), f32(a >> 2)); let h = pmHash(vec3i(c)); let e = transpose(M) * (w - c - .5 - (vec3f(fract(h * 157.31), fract(h * 313.7), fract(h * 71.9)) - .5) * .66); let d = e - n * (dot(e, n) * .35); let u = r * (.55 + .9 * fract(h * 41.3));
    let k = 1. - dot(d, d) / (u * u); let in_ = k > b.w && fract(h * 23.7) < many; b = select(b, vec4f(d / u, k), in_);
  }
  return b;
}
@fragment fn fsSpg(i: SpO) -> @location(0) vec4f {
  let n0 = normalize(i.n); let on = normalize(i.on); let dist = length(i.wp - g.cam.xyz); let t = i.f.x; let fm = i.f.z; let p = i.op + t * 3.; let px = dist * .0009;
  let A = pmTri(p, on, 2.7); let B = pmTri(p, on, 11.); let C = pmTri(p, on, 47.); let nr = ss(.0016, .0004, px);
  // a tone for the patch it stands in, and a little of its own
  let W = sin(i.wp.x * 1.3 + 2. * sin(i.wp.z * .9)) * sin(i.wp.z * 1.1 - i.wp.y * .7) * .5 + .5; let t1 = sat(W * .6 + .4 * fract(t * 29.3));
  var alb = mix(vec3f(.55, .485, .375), vec3f(.47, .40, .305), t1); var tall = .10; var d = vec4f(0.); var d2 = vec4f(0.); var kn = 0.;
  if (fm > .5 && fm < 1.5) { alb = mix(vec3f(.43, .335, .225), vec3f(.335, .255, .185), t1); tall = .27; if (nr > 0.) { d = pmDots(p, on, .0038, .19, .35 + .6 * B.a); } }
  else if (fm > 1.5 && fm < 2.5) { alb = mix(vec3f(.315, .27, .245), vec3f(.36, .285, .225), t1); tall = .07; if (px < .003 && on.y > 0.) { d2 = pmDots(p, on, .0058, .52, .92); kn = ss(.0024, .0008, px) * ss(.0, .3, on.y); } }
  else if (fm > 2.5 && fm < 3.5) { alb = mix(vec3f(.37, .355, .275), vec3f(.44, .395, .29), t1); tall = .09; if (nr > 0.) { d = pmDots(p, on, .0012, .16, .45); } }
  else if (fm > 3.5) { alb = mix(vec3f(.42, .33, .225), vec3f(.36, .30, .24), t1); tall = .03; if (nr > 0.) { d2 = pmDots(p, on, .0052, .46, .6); kn = nr * .7; d = pmDots(p + 7., on, .011, .17, .8); } }
  else if (nr > 0.) { d = pmDots(p, on, .0014, .17, .6); }
  alb *= .78 + .40 * fract(t * 53.1);
  // (broad stains, and lighter from the foot to the tip: they are left of it from a diver's distance)
  alb *= mix(vec3f(.78, .74, .70), vec3f(1.16, 1.14, 1.10), sat(A.g * .9 + .5 * (B.b - .5) + .30 * (i.op.y / i.f.w / tall - .6)));
  // the tips are young and pale; towards the foot it is old, duller, and grown over by the crusts of the stone, the edge of them uneven
  let y = i.op.y / i.f.w / tall; alb = mix(alb, alb * 1.16 + .015, ss(.75, 1.25, y + (A.a - .5) * .5) * .7);
  var og = ss(.55, .25, y + (B.a - .5) * .7 + (A.b - .5) * .5) * ss(.2, .5, A.a + .35); og = max(og, ss(.16, .07, y) * step(fm, 3.5) * (1. - step(1.5, fm) * step(fm, 2.5))); let cr = mix(ROCK2 * 1.15, mix(ROCK0, ROCK1, .5) * .72, ss(.38, .62, A.b * .6 + C.b * .4)); alb = mix(alb, cr, og * .9);
  // (their feet lie in their shade, as the stone round them does)
  let ft = ss(.15, .04, y) * step(fm, 3.5) * (1. - step(1.5, fm) * step(fm, 2.5)); alb *= 1. - .22 * ft;
  let old = ss(.60, .78, A.a * .6 + B.b * .45) * (1. - og); alb = mix(alb, vec3f(.30, .285, .22), old * .45);
  alb *= (.76 + .48 * B.b) * (.84 + .32 * C.b) * (.88 + .24 * B.a);
  let pit = ss(.0, .8, d.w) * nr * (1. - og * .8) * (.45 + .55 * fract(C.a * 3.)); let kb = ss(.0, .8, d2.w) * kn * (1. - og * .7); alb *= (1. - select(.5, .8, fm > 3.5) * pit) * (1. + .13 * kb - .08 * kn);
  // (what is shut away from the light between two beads, in a waist or in a mouth has dirt in it)
  alb *= mix(vec3f(.62, .54, .46), vec3f(1.), ss(.35, .9, i.ao));
  // (a plate grew outwards: fine uneven wrinkles run round it, and its edge is its youngest part)
  var wv = vec3f(0.); if (fm > 1.5 && fm < 2.5) { let rr = length(i.op.xz); let ph = rr * 760. + (A.a - .5) * 30. + (B.b - .5) * 14.; let u = ss(.0022, .0005, px) * (1. - og) * ss(.35, .6, A.b + .3 * (B.a - .5)); alb *= 1. + .10 * sin(ph) * u; wv = normalize(vec3f(i.op.x, 1e-4, i.op.z)) * (cos(ph) * .30 * u); alb *= .72 + .5 * ss(.02, .11, rr);
    // (the lips it stopped at, one every finger's breadth: dark behind, pale on the edge. They show from a diver's distance)
    let q2 = fract(rr * 58. + (A.a - .5) * 2.6 + (B.b - .5) * .7); let st = (1. - og) * ss(.006, .002, px); alb *= 1. + st * (.20 * ss(.55, .95, q2) - .24 * ss(.25, .0, q2)); wv += normalize(vec3f(i.op.x, 1e-4, i.op.z)) * (.5 * st * (ss(.8, 1., q2) - ss(.12, .0, q2))); }
  var bn = (vec3f(B.r, B.g, B.b) - .5) * (.5 + .5 * og) + (vec3f(C.r, C.g, C.a) - .5) * (.55 + .5 * og) - d.xyz * (1.1 * pit) + d2.xyz * (1.5 * kb) + wv;
  if (fm > 3.5) { bn *= 1.7; }
  let N = normalize(n0 + bn - n0 * dot(bn, n0)); let L = g.sun.xyz; let z = zone(i.wp); let v1 = vol(i.wp + n0 * 1.2); let ao = i.ao * mix(.6, 1., sat(i.f.y)) * mix(.78, 1.04, ss(.30, .62, C.b * .5 + B.b * .5));
  // (soft tissue lies over its stone: the light goes a little way round it)
  let E = sunE(i.wp.y, z) * shadow4(i.wp + n0 * .12) * mix(.08, 1., ss(.15, .6, i.ao)); let wr = .16 * (1. - og); let ndl = sat((dot(N, L) + wr) / (1. + wr));
  let c = alb * (E * ndl * (.10 + caus(i.wp, dist) * 2.5) + amb(i.wp, N, v1.g, z) * ao + side(i.wp, N, sat((v1.r - .3) * 1.4), z) * ao * .5 + BACK * (1.15 - .35 * n0.y) * ao);
  return fin(fog(c, i.wp, z));
}
// The same from five metres on, where a dimple is finer than a pixel: the light (e: that of the sun, l: all the rest) and the haze are worked out at the points of the mesh (with the haze laid on
// them, s: what the haze adds), and a pixel looks up its colour and how it is turned. (e.w: how high on the sponge it is, 1 at its top, l.w: how far out on a plate, f: its seed, its form, the tone of its patch)
struct SpQ { @builtin(position) cp: vec4f, @location(0) e: vec4f, @location(1) l: vec4f, @location(2) s: vec3f, @location(3) p: vec3f, @location(4) on: vec3f, @location(5) n: vec3f, @location(6) @interpolate(flat) f: vec3f };
@vertex fn vsSpgF(i: VI) -> SpQ {
  let v = spAt(i); var o: SpQ; o.cp = v.cp; let n = normalize(v.n); let w = v.wp; let fm = v.f.z; let z = zone(w); let v1 = vol(w + n * 1.2); let ao = v.ao * mix(.6, 1., sat(v.f.y)) * .91; let S = fog(vec3f(0.), w, z); let T = (fog(vec3f(1.), w, z) - S) * mix(vec3f(.62, .54, .46), vec3f(1.), ss(.35, .9, v.ao));
  var tall = .10; if (fm > .5) { tall = .27; } if (fm > 1.5) { tall = .07; } if (fm > 2.5) { tall = .09; } if (fm > 3.5) { tall = .03; }
  o.e = vec4f(T * sunE(w.y, z) * shadow4(w + n * .12) * mix(.08, 1., ss(.15, .6, v.ao)) * (.10 + caus(w, length(w - g.cam.xyz)) * 2.5), v.op.y / v.f.w / tall);
  o.l = vec4f(T * (amb(w, n, v1.g, z) + side(w, n, sat((v1.r - .3) * 1.4), z) * .5 + BACK * (1.15 - .35 * n.y)) * ao, length(v.op.xz)); o.s = S; o.p = v.op + v.f.x * 3.; o.on = v.on; o.n = n;
  o.f = vec3f(v.f.x, fm, sat((sin(w.x * 1.3 + 2. * sin(w.z * .9)) * sin(w.z * 1.1 - w.y * .7) * .5 + .5) * .6 + .4 * fract(v.f.x * 29.3))); return o;
}
@fragment fn fsSpgF(i: SpQ) -> @location(0) vec4f {
  let on = normalize(i.on); let A = pmTri(i.p, on, 2.7); let B = pmTri(i.p, on, 11.); let C = pmTri(i.p, on, 47.); let t = i.f.x; let fm = i.f.y; let y = i.e.w; let plate = fm > 1.5 && fm < 2.5;
  var alb = mix(vec3f(.55, .485, .375), vec3f(.47, .40, .305), i.f.z); if (fm > .5) { alb = mix(vec3f(.43, .335, .225), vec3f(.335, .255, .185), i.f.z); } if (fm > 1.5) { alb = mix(vec3f(.315, .27, .245), vec3f(.36, .285, .225), i.f.z); } if (fm > 2.5) { alb = mix(vec3f(.37, .355, .275), vec3f(.44, .395, .29), i.f.z); } if (fm > 3.5) { alb = mix(vec3f(.42, .33, .225), vec3f(.36, .30, .24), i.f.z); }
  alb *= (.78 + .40 * fract(t * 53.1)) * mix(vec3f(.78, .74, .70), vec3f(1.16, 1.14, 1.10), sat(A.g * .9 + .5 * (B.b - .5) + .30 * (y - .6))); alb = mix(alb, alb * 1.16 + .015, ss(.75, 1.25, y + (A.a - .5) * .5) * .7); let low = select(step(fm, 3.5), 0., plate);
  let og = max(ss(.55, .25, y + (B.a - .5) * .7 + (A.b - .5) * .5) * ss(.2, .5, A.a + .35), ss(.16, .07, y) * low); alb = mix(alb, mix(ROCK2 * 1.15, mix(ROCK0, ROCK1, .5) * .72, ss(.38, .62, A.b * .6 + C.b * .4)), og * .9); alb *= 1. - .22 * ss(.15, .04, y) * low;
  alb = mix(alb, vec3f(.30, .285, .22), ss(.60, .78, A.a * .6 + B.b * .45) * (1. - og) * .45) * (.76 + .48 * B.b) * (.84 + .32 * C.b) * (.88 + .24 * B.a); if (plate) { alb *= .72 + .5 * ss(.02, .11, i.l.w); }
  let n0 = normalize(i.n); var bn = (B.rgb - .5) * (.5 + .5 * og) + (C.rga - .5) * (.55 + .5 * og); if (fm > 3.5) { bn *= 1.7; } let N = normalize(n0 + bn - n0 * dot(bn, n0)); let wr = .16 * (1. - og);
  return fin(alb * (i.e.xyz * sat((dot(N, g.sun.xyz) + wr) / (1. + wr)) + i.l.xyz) + i.s);
}
`;
