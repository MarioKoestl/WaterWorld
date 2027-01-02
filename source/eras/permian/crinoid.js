// ============================================================================
// permian: the sea lilies and the gravel they stand on
// ============================================================================
// docs/research/permian/crinoid.md has the source of every measure; (e) is an estimate. From these very beds only stems, crowns without a name and tiny cups are known, so both
// kinds are those of West Texas in rocks of the same age, their crowns after a small patch reef of the time in Nevada:
//   0 Erisocrinus     nine in ten, in meadows: a smooth low bowl, ten arms (each ray forks once, on its first plate), flat outside, of two rows of 2 mm plates that meet in a
//                     zigzag seam, with a pinnule of 10 mm every 2 mm on both sides; a round stem of 4 to 6.5 mm; 15 to 30 cm high (e)
//   1 Neozeacrinus    single ones: a flat saucer, 40 thin arms, and between them a sac with a flat top and a ring of 15 flat spines round it, 10 to 11 cm across; 30 to 40 cm (e)
//   2 a stump of a stem, 3 loose discs and pieces of stem: the gravel, 4 the giant stems that lie under the mounds, 4 to 6 cm thick. No crown of these is known: none is built
// They stood on aprons of coarse shell sand round the mounds and down the slope as far as it is coarse, never on fine mud and never on a mound ("crinoid meadows", Bain 1967).
// The stem has no muscle: it bends as a bow in the current, most of all just below the cup. The crown lies on its side, its mouth down the current, the arms bent back into it,
// "an umbrella held sideways" (from living ones). Colour: none is known. Wine red, ochre and pale rose with paler pinnules, some with bands across the arms as living ones have, are a choice.
// Model space: metres, the stem straight up from the foot at 0, the crown on top of it with its mouth up: the shader bends the stem (crBend), the current goes to +x.
// The fourth number of a point: 0 to 0.4 up the stem, 0.45 to 0.5 the cup and the sac, 0.55 to 0.75 out along an arm, 0.8 to 1 a pinnule; -0.5 to -0.7 the
// strips that stand for a whole feather from afar; -0.3 a spine; -0.9 a broken end or a hole
const CR_H = [0.190, 0.270], CR_C = [0.0115, 0.0210], CR_Y = [0.0070, 0.0105]; // the length of the stem, how wide the cup is to one side, how high
function meshCrin(f, sd, q, stump = 0) {
  const m = new Mesh(), h = (k) => pmHash(sd, k, 1301 + f), H = CR_H[f], rc = CR_C[f], R = f ? 0.0046 : 0.0027, top = stump ? 0.030 + 0.060 * h(2) : H;
  const ring = (y, r, S, a, o = 0) => Array.from({ length: S }, (_, s) => { const e = TAU * (s + o) / S; return m.v(r * cos(e), y, r * sin(e), a); }), sew = (A, B) => { const S = A.length; for (let s = 0; s < S; s++) { const t = (s + 1) % S; m.quad(A[s], B[s], B[t], A[t]); } };
  // the stem: every fourth millimetre a wider disc, the finer ones are relief in the shader
  {
    const S = [3, 5, 9][q], n = [5, 14, round(top / 0.0021)][q], fat = q ? 1 : 1.5; let L = ring(-0.02, R * 1.2 * fat, S, 0); for (let i = 0; i <= n; i++) { const u = i / n, y = top * u, r = R * fat * (q > 1 ? 1 + 0.13 * (i & 1) * (0.7 + 0.6 * h(i % 7 + 60)) : 1) * (1 + 0.25 * exp(-y / 0.010)) * (stump ? 1 : 1 + 0.35 * sstep(0.94, 1, u)), G = ring(y, r, S, 0.4 * y / H); sew(L, G); L = G; }
    if (stump) { for (const i of L) { m.p[i * 3 + 1] += 0.32 * m.p[i * 3] + 0.15 * m.p[i * 3 + 2]; m.p[i * 3] += 0.0006; m.p[i * 3 + 1] += 0.0016 * (h(i * 3) - 0.5); } const a = ring(top + 0.0006, R * 0.8, S, -0.5), b = ring(top - 0.0004, R * 0.24, S, -0.6), c = m.v(0, top - 0.004, 0, -0.9); sew(L, a); sew(a, b); for (let s = 0; s < S; s++) m.tri(b[s], c, b[(s + 1) % S]); }
  }
  // the cirri: long jointed fingers that hook into the gravel round the foot
  if (q) for (let k = 0; k < 9; k++) { const a = TAU * (k + 0.7 * h(k + 10)) / 9, y = 0.0015 + 0.007 * h(k + 20), l = (0.014 + 0.018 * h(k + 30)) * (f ? 1.4 : 1), b = 1.2 * (h(k + 40) - 0.5), n = q > 1 ? 7 : 3, P = []; for (let i = 0; i <= n; i++) { const t = i / n, r = R * 0.8 + l * t, e = a + b * t * t; P.push([r * cos(e), y * (1 - 0.3 * t) + 0.0022 * sin(PI * t * 0.8) - (y + 0.005) * t * t * t, r * sin(e)]); } m.tube(P, (i) => R * (0.30 - 0.15 * i / n), q > 1 ? 5 : 3, true, () => 0.02); }
  if (stump) return m.build();
  const y0 = H + CR_Y[f], S = [6, 10, 40][q];
  // the cup: a smooth low bowl; its floor between the arms
  {
    const r1 = R * 1.3, B = f ? [[r1, 0], [0.010, -0.0012], [0.0165, 0.0008], [0.0200, 0.0048], [rc, 0.0105]] : [[r1, 0], [0.0064, 0.0005], [0.0092, 0.0021], [0.0109, 0.0045], [rc, 0.0070]]; let L = null; B.forEach(([r, y], i) => { if (!q && i % 2) return; const G = ring(H + y, r, S, 0.45 + 0.05 * i / 4); if (L) sew(L, G); L = G; });
    // (between the arms a field of skin, sunk, with the mouth in its middle: 0.43)
    for (const [r, y] of q ? [[0.90, 0.0003], [0.74, -0.0006], [0.52, -0.0010], [0.25, -0.0008]] : [[0.6, -0.002]]) { const G = Array.from({ length: S }, (_, s) => { const e = TAU * s / S; return m.v(rc * r * cos(e), y0 + y + (q > 1 && r < 0.9 ? 0.0009 * cos(10 * e) * (r > 0.5) + 0.0006 * cos(5 * e + PI) * (r < 0.5) : 0), rc * r * sin(e), 0.43); }); sew(L, G); L = G; } const c = m.v(0, y0 - 0.0034, 0, 0.43); for (let s = 0; s < S; s++) m.tri(L[s], c, L[(s + 1) % S]);
  }
  // an arm in the plane of its ray: th(v) how far it has turned from the way the stem goes, v from 0 at the cup to 1 at its tip. Gives place, way, and the way out
  const arm = (ph, L, th, n, r0 = rc * 0.96, y = y0) => { const P = []; let r = r0; for (let i = 0; i <= n; i++) { const v = i / n, e = th(v); P.push({ v, r, y, t: [sin(e), cos(e)], n: [cos(e), -sin(e)], ph }); const e2 = th((i + 0.5) / n); r += L / n * sin(e2); y += L / n * cos(e2); } return P; };
  const at = (p, w, d) => { const r = p.r + p.n[0] * d, c = cos(p.ph), s = sin(p.ph); return [r * c - w * s, p.y + p.n[1] * d, r * s + w * c]; };
  if (f === 0) for (let k = 0; k < 10; k++) {
    const ph = TAU * (k + 0.5) / 10, L = 0.076 * (0.88 + 0.2 * h(k + 100)), th = (v) => 0.50 + 1.75 * pow(v, 0.72) + 0.75 * sstep(0.72, 1.05, v), P = arm(ph, L, th, [3, 6, 27][q]);
    if (!q) { let A = null; for (const p of P) { const w = 0.0112 * (1 - 0.55 * p.v * p.v) * (p.v < 0.1 ? 0.35 : 1), B = [m.v(...at(p, -w, 0), -0.5 - 0.2 * p.v), m.v(...at(p, w, 0), -0.5 - 0.2 * p.v)]; if (A) m.quad(A[0], A[1], B[1], B[0]); A = B; } continue; }
    // (flat outside with sharp edges, its groove inside)
    let A = null; for (let pi_ = 0; pi_ < P.length; pi_++) { const p = P[pi_], tip = 1 - 0.93 * pow(sstep(0.45, 1.06, p.v), 1.4), bu = q > 1 ? (pi_ & 1 ? 1.10 : 0.93) : 1, w = 0.0029 * bu * (1 - 0.45 * p.v) * tip * (1 + 0.36 * sstep(0.16, 0, p.v)), d = 0.0029 * bu * (1 - 0.5 * p.v) * tip, a = 0.55 + 0.2 * p.v, B = (q > 1 ? [[-1, -0.12], [-0.86, 0.26], [0, 0.46], [0.86, 0.26], [1, -0.12], [0.52, -0.68], [0, -0.34], [-0.52, -0.68]] : [[-1, 0.2], [1, 0.2], [0, -0.6]]).map(([x, y]) => m.v(...at(p, x * w, y * d), a)); if (A) for (let s = 0; s < B.length; s++) { const t = (s + 1) % B.length; m.quad(A[s], B[s], B[t], A[t]); } A = B; }
    // (from a metre on the pinnules of one side are a strip each, and the shader cuts the gaps between them out of it)
    if (q === 1) { for (const s of [-1, 1]) { let A = null; for (let i = 0; i <= 6; i++) { const p = P[i], v = p.v, w = s * 0.0025 * (1 - 0.60 * v), l = 0.0098 * (1 - 0.45 * v * v) * sstep(-0.05, 0.14, v), B = [m.v(...at(p, w, 0), -0.5 - 0.2 * v), m.v(...at(p, w + s * 0.86 * l, -0.30 * l), -0.5 - 0.2 * v)]; if (A) { if (s > 0) m.quad(A[0], A[1], B[1], B[0]); else m.quad(A[1], A[0], B[0], B[1]); } A = B; } } continue; }
    const N = 50; for (let i = 1; i < N; i++) for (let s = -1; s <= 1; s += 2) {
      const v = (i + 0.25 * s) / N, j = min(floor(v * (P.length - 1)), P.length - 2), u = v * (P.length - 1) - j, a = P[j], b = P[j + 1], p = { v, r: mix(a.r, b.r, u), y: mix(a.y, b.y, u), t: a.t.map((x, c) => mix(x, b.t[c], u)), n: a.n.map((x, c) => mix(x, b.n[c], u)), ph }, e = i * 2 + (s > 0) + k * 90, l = 0.0100 * (1 - 0.45 * v * v) * sstep(-0.05, 0.14, v) * (0.68 + 0.52 * h(e + 200)), w = 0.0029 * (1 - 0.45 * v) * (1 - 0.93 * pow(sstep(0.45, 1.06, v), 1.4)) * 0.85, up = 0.42 + 0.40 * h(e + 1100), in_ = 0.24 + 0.5 * (h(e + 2000) - 0.5), g = 0.00040, be = 0.12 + 0.60 * h(e + 2600);
      const O = at(p, s * w, 0), D = [0, 1, 2].map(() => 0), c = cos(ph), z = sin(ph), T = [p.t[0] * c, p.t[1], p.t[0] * z], M = [p.n[0] * c, p.n[1], p.n[0] * z], X = [-z * s, 0, c * s]; for (let x = 0; x < 3; x++) D[x] = X[x] * 0.86 + T[x] * up - M[x] * in_;
      const E = (t, a, b) => m.v(...[0, 1, 2].map((x) => O[x] + D[x] * l * t + T[x] * (a + be * l * t * t * 0.5) - M[x] * be * l * t * t + M[x] * b), 0.8 + 0.2 * t), tp = E(1, 0.0008, 0); if (q > 1) { const A = E(0, -g, g * 0.6), B = E(0, g, g * 0.6), C = E(0, 0, -g), A2 = E(0.6, -g * 0.8, g * 0.5), B2 = E(0.6, g * 0.8, g * 0.5), C2 = E(0.6, 0, -g * 0.8); for (const [a, b, c, d] of [[A, B, B2, A2], [B, C, C2, B2], [C, A, A2, C2]]) m.quad(a, b, c, d); m.tri(A2, B2, tp); m.tri(B2, C2, tp); m.tri(C2, A2, tp); } else m.tri(E(0, -g, 0), E(0, g, 0), tp);
    }
  }
  if (f === 1) {
    // (forty ends: every ray forks on its first plate and twice more; the arms rise round the sac and bend out under its spines)
    const go = (ph, v0, w, lvl, k) => { const v1 = [0.10, 0.34, 0.62, 1][lvl], n = q > 1 ? 5 : q ? 2 : 1, L = 0.070 * (0.92 + 0.16 * h(k + 50)), a = []; for (let i = 0; i <= n; i++) a.push(mix(v0, v1, i / n)); const th = (v) => 0.50 + 1.35 * pow(v, 1.3) - 0.25 * sin(PI * v), full = arm(ph, L, th, 40), P = a.map((v, i) => { const p = { ...full[round(v * 40)] }; p.ph = ph + w * sstep(0, 1, i / n); return p; });
      const rad = (v) => 0.0021 * (1 - 0.68 * v) * (q ? 1 : 1.5); if (q || lvl > 0) m.tube(P.map((p) => at(p, 0, 0)), (i) => rad(a[i]), [3, 4, 6][q], lvl === 3, (i) => 0.55 + 0.2 * a[i]); if (lvl === 3) { if (q) for (let i = 1; i < (q > 1 ? 24 : 8); i++) for (let s = -1; s <= 1; s += 2) { const hk = (e) => h(k * 50 + i * 2 + (s > 0) + e), u = (i + 0.25 * s) / (q > 1 ? 24 : 8), v = mix(v0, 1, u), fi = min(v * 40, 39.99), f0 = full[floor(fi)], f1 = full[floor(fi) + 1], ft = fi - floor(fi), p = { ...f0, r: mix(f0.r, f1.r, ft), y: mix(f0.y, f1.y, ft), ph: ph + w * sstep(0, 1, u) }, l = 0.0056 * (1 - 0.45 * v) * (0.7 + 0.55 * hk(4000)), g = 0.0003, O = at(p, 0, 0), c = cos(p.ph), z = sin(p.ph), E = (t, e) => m.v(O[0] + (-z * s * 0.8 * l + p.t[0] * c * 0.6 * l) * t + p.t[0] * c * e, O[1] + p.t[1] * (0.6 * l * t + e) - p.n[1] * 0.3 * l * t, O[2] + (c * s * 0.8 * l + p.t[0] * z * 0.6 * l) * t + p.t[0] * z * e, 0.8 + 0.2 * t); if (q > 1) { const a = E(0, -g), b = E(0, g), t = E(1, 0.0006 * hk(6000)), i3 = m.v(O[0] - p.n[0] * c * g * 1.6, O[1] - p.n[1] * g * 1.6, O[2] - p.n[0] * z * g * 1.6, 0.8); m.tri(a, b, t); m.tri(b, i3, t); m.tri(i3, a, t); } else { m.tri(E(0, -g), E(0, g), E(1, 0)); } } return; }
      const d = [0.30, 0.155, 0.078][lvl]; go(ph + w, v1, d, lvl + 1, k * 2 + 1); go(ph + w, v1, -d, lvl + 1, k * 2 + 2); };
    for (let k = 0; k < 5; k++) go(TAU * (k + 0.5) / 5, 0, 0, 0, k * 40);
    // (the sac, and its flat top with the spines: each flat, pointed, a little curved, and no two as long)
    const B = [[0.0095, 0], [0.0118, 0.008], [0.0112, 0.017], [0.0134, 0.027], [0.0168, 0.0345], [0.0213, 0.0398], [0.0236, 0.0424], [0.0243, 0.0443], [0.0235, 0.0460], [0.0212, 0.0471], [0.0120, 0.0476]], S2 = [6, 10, 44][q]; let L = null; for (const [r, y] of B) { const bu = (a) => 1 + sstep(0.002, 0.012, y) * (0.055 * sin(5 * a + 1 + 40 * y) + 0.045 * sin(3 * a + 90 * y) + 0.03 * sin(8 * a - 120 * y)), G = Array.from({ length: S2 }, (_, s) => { const a = TAU * s / S2, e = r * bu(a); return m.v(e * cos(a), y0 + y + (y > 0.044 ? 0.0016 * sin(2 * a + 1) * r / 0.024 + 0.0012 * sin(5 * a + 300 * r) : 0), e * sin(a), 0.47 + 0.03 * (y / 0.0475)); }); if (L) sew(L, G); L = G; } const c = m.v(0, y0 + 0.0470, 0, 0.5); for (let s = 0; s < S2; s++) m.tri(L[s], c, L[(s + 1) % S2]);
    for (let k = 0; k < 15; k++) { const ph = TAU * (k + 0.45 * (h(k + 400) - 0.5)) / 15, l = 0.030 * (0.62 + 0.55 * h(k + 420)), up = 0.02 + 0.50 * h(k + 440), n = q > 1 ? 8 : q ? 3 : 1; let A = null; for (let i = 0; i <= n; i++) { const t = i / n, r = 0.0205 + l * 1.08 * t, w = 0.0034 * (1 - 0.30 * t) * sqrt(max(1 - t ** 6, 0)) + 0.0026 * exp(-t * 7) + 0.0002, d = 0.0010 * (1 - 0.5 * t) + 0.0022 * exp(-t * 6) + 0.0002, y = y0 + 0.0448 + up * l * t - (0.10 + 0.30 * h(k + 460)) * l * t * t, C = cos(ph), Z = sin(ph), G = [[-1, 0], [0, 1], [1, 0], [0, -1]].map(([x, e]) => m.v(r * C - w * x * Z, y + d * e, r * Z + w * x * C, -0.3)); if (A) for (let s = 0; s < 4; s++) { const e = (s + 1) % 4; m.quad(A[s], A[e], G[e], G[s]); } A = G; } }
  }
  return m.build();
}
// The gravel: what a meadow leaves. One mesh is what lies in a patch 12 cm across: loose discs 4 to 10 mm wide round their open middle, some broken, and pieces of stem. Form 4: a giant
// stem, 4.4 cm thick at size 1, its discs 3 to 4 mm high, hollow in its middle
function meshCrinBits(v, q, big = 0) {
  const m = new Mesh(), h = (k) => pmHash(v, k, 1409), put = [];
  const spot = (r, k) => { for (let j = 0; j < 30; j++) { const a = TAU * h(k + j * 3 + 1), d = 0.058 * pow(h(k + j * 3 + 2), 0.7), x = d * cos(a), z = d * sin(a); if (put.every((p) => hypot(p[0] - x, p[1] - z) > (p[2] + r) * 0.9)) { put.push([x, z, r]); return [x, z]; } } return null; };
  // (a stack of discs along a line that bends a little: k of them, R wide to one side, d high each)
  const stack = (c, R, k, d, yaw, bend, S, every) => {
    const P = (t) => { const s = (t - k / 2) * d, e = yaw + bend * s; return [[c[0] + s * cos(yaw) - bend * s * s * 0.5 * sin(yaw), c[1], c[2] + s * sin(yaw) + bend * s * s * 0.5 * cos(yaw)], e]; };
    const G = (t, r, a, o = 0) => { const [p, e] = P(t), ph = v * 2 + 1; return Array.from({ length: S }, (_, s) => { const g = TAU * s / S, rr_ = r * (1 + 0.03 * sin(2 * g + ph)), x = rr_ * cos(g); return m.v(p[0] - x * sin(e) + o * cos(e), p[1] + rr_ * sin(g), p[2] + x * cos(e) + o * sin(e), a); }); }, sew = (A, B) => { for (let s = 0; s < S; s++) { const t = (s + 1) % S; m.quad(A[s], A[t], B[t], B[s]); } };
    const L = [G(0, R * 0.16, -0.9, 0.3 * R), G(0, R * 0.26, -0.9), G(0, R * 0.90, 0.3)]; if (every) for (let i = 0; i < k; i++) { const w = R * (i % 2 ? 1 : 0.94) * (0.985 + 0.03 * h(i + 300)); L.push(G(i + 0.12, w * 0.97, 0.16), G(i + 0.3, w, 0.2), G(i + 0.7, w, 0.2), G(i + 0.9, w * 0.97, 0.16)); } else L.push(G(0.1, R, 0.2), G(k - 0.1, R, 0.2)); L.push(G(k, R * 0.90, 0.3), G(k, R * 0.26, -0.9), G(k, R * 0.16, -0.9, -0.3 * R)); for (let i = 0; i < L.length - 1; i++) sew(L[i], L[i + 1]);
  };
  if (big) { const k = [8, 21, 31][v % 3]; stack([0, 0, 0], 0.022, k, 0.0036, 0, v % 3 === 1 ? 1.2 : 0, q > 1 ? 22 : q ? 10 : 6, q > 1); return m.build(); }
  const np = [2, 3, 1][v % 3]; for (let k = 0; k < np; k++) { const R = 0.0022 + 0.0012 * h(k + 5), n = 8 + floor(34 * h(k + 15) * h(k + 16)), d = 0.0011, L = n * d, c = spot(L * 0.35, k * 97 + 400); if (c) stack([c[0], R * 0.45, c[1]], R, n, d, TAU * h(k + 25), 9 * (h(k + 35) - 0.5), q > 1 ? 9 : q ? 6 : 4, q > 1); }
  for (let k = 0; k < [18, 14, 22][v % 3]; k++) {
    const R = 0.0021 + 0.0028 * h(k + 50) * h(k + 51), c = spot(R, k * 97 + 900); if (!c) continue; const S = q > 1 ? 14 : q ? 8 : 5, tl = h(k + 60) > 0.75 ? 0.5 * h(k + 61) : 0.12 * h(k + 61), ta = TAU * h(k + 62), H = R * (0.22 + 0.16 * h(k + 63)), half = h(k + 64) > 0.84, qn = 0.22 + 0.16 * h(k + 65), A = [sin(tl) * cos(ta), cos(tl), sin(tl) * sin(ta)], U = [cos(tl) * cos(ta), -sin(tl), cos(tl) * sin(ta)], W = [A[1] * U[2] - A[2] * U[1], A[2] * U[0] - A[0] * U[2], A[0] * U[1] - A[1] * U[0]], n = half ? S >> 1 : S, o = [c[0], R * sin(tl) * 0.7 - H * 0.35, c[1]];
    const G = (q ? [[0.97, 0, 0.16], [1, 0.5, 0.2], [0.94, 1, 0.3], [qn * 1.15, 0.94, 0.3], [qn, 0.4, -0.9]] : [[1, 0, 0.2], [0.94, 1, 0.3], [qn, 0.6, -0.6]]).map(([r, y, a]) => Array.from({ length: half ? n + 1 : n }, (_, s) => { const g = TAU * s / S, x = R * r * cos(g), z = R * r * sin(g); return m.v(o[0] + A[0] * y * H + U[0] * x + W[0] * z, o[1] + A[1] * y * H + U[1] * x + W[1] * z, o[2] + A[2] * y * H + U[2] * x + W[2] * z, a); }));
    for (let j = 0; j < G.length - 1; j++) for (let s = 0; s < n; s++) { const t = half ? s + 1 : (s + 1) % S; m.quad(G[j][s], G[j + 1][s], G[j + 1][t], G[j][t]); }
  }
  return m.build();
}

// An instance: its place (a.xyz), ten times its form plus its size (a.w), its turn (b: longer than 1 by half of how open its place is). What stands turns +x down the current
const S_CRIN = /*wgsl*/`
struct CrO { @builtin(position) cp: vec4f, @location(0) wp: vec3f, @location(1) n: vec3f, @location(2) op: vec3f, @location(3) on: vec3f, @location(4) @interpolate(flat) f: vec4f, @location(5) ao: f32, @location(6) s: f32 };
// The stem of a standing one as a bow of its own length: u how far up it (0 to 1), H how long it is, k.x how much it leans down the current, k.y how far the last
// quarter of it turns over. Gives where the middle of the stem is there (x down the current, y up) and how far it has turned
fn crBend(u: f32, H: f32, k: vec2f) -> vec3f { var c = vec2f(0.); for (var i = 0; i < 7; i++) { let v = u * (f32(i) + .5) / 7.; let a = k.x * v * (1.6 - .6 * v) + k.y * pow(v, 7.); c += vec2f(sin(a), cos(a)); } return vec3f(c * (H * u / 7.), k.x * u * (1.6 - .6 * u) + k.y * pow(u, 7.)); }
@vertex fn vsCrin(i: VI) -> CrO {
  var o: CrO; let sd = fract(dot(i.a.xyz, vec3f(13.71, 7.93, 17.17))); let ql = length(i.b); let q = i.b / ql; let fm = floor(i.a.w * .1 + .001); let s = i.a.w - fm * 10.; var p = i.p; var n = i.n.xyz; let t = g.cam.w; o.s = 0.;
  if (fm < 2.5) {
    let H = select(${CR_H[0]}, ${CR_H[1]}, fm > .5 && fm < 1.5); let rc = select(${CR_C[0]}, ${CR_C[1]}, fm > .5); let y0 = H + select(${CR_Y[0]}, ${CR_Y[1]}, fm > .5); let gu = gust(i.a.xz, t); let w1 = .31 + .30 * fract(sd * 37.1); let w2 = .23 + .26 * fract(sd * 71.3);
    let aux = i.n.w; let out_ = (aux > .52 || (aux < -.45 && aux > -.8)) && fm < 1.5;
    if (out_) {
      // an arm moves on its own clock: it swings a little in the plane of its ray, and all shut somewhat towards a cone where the water goes faster
      let ph = atan2(p.z, p.x); let N = 10.; let j = floor((ph / 6.2831853 + 1.) * N); let hj = pmHash(vec3i(i32(j) % 10, i32(sd * 977.), 5)); let r = length(p.xz); let v = sat((r - rc) / .055); let de = ((hj - .5) * .40 + .18 - 1.05 * pow(fract(sd * 19.3), 1.45) + (.09 + .05 * hj) * sin(t * (.33 + .5 * hj) + hj * 40.) - (gu - 1.) * .55) * v * select(1., .35, fm > .5);
      let c = cos(de); let z = sin(de);
      // (some have lost arms: a new one grows there, whole and small)
      let e = vec2f(r - rc, p.y - y0) * select(1., .22 + .4 * fract(hj * 31.7), hj > .74 && fract(sd * 41.3) > .4 && fm < .5); let e2 = vec2f(rc + e.x * c + e.y * z, y0 + e.y * c - e.x * z); let lat = ((fract(hj * 17.3) - .5) * .30 + .035 * sin(t * .41 + hj * 23.)) * v * select(1., .2, fm > .5); let pn = ph + lat; let u = vec2f(cos(ph), sin(ph)); let nr = dot(n.xz, u); let nl = dot(n.xz, vec2f(0. - u.y, u.x));
      let nr2 = nr * c + n.y * z; let u2 = vec2f(cos(pn), sin(pn)); p = vec3f(u2.x * e2.x, e2.y, u2.y * e2.x); n = vec3f(u2.x * nr2 - u2.y * nl, n.y * c - nr * z, u2.y * nr2 + u2.x * nl); o.s = r;
    }
    // the stem bends: in the gusts that pass over the meadow, and each a little in its own time
    let k = vec2f(.03 + .60 * fract(sd * 13.7) + .28 * (gu - 1.) + .045 * sin(t * w1 + sd * 50.), select(1.02, .80, fm > .5) + .70 * (fract(sd * 91.7) - .5) + .12 * sin(t * w2 + sd * 90.)); let ro = sd * 6.2831853; let cr = cos(ro); let sr = sin(ro); p = vec3f(p.x * cr - p.z * sr, p.y, p.x * sr + p.z * cr); n = vec3f(n.x * cr - n.z * sr, n.y, n.x * sr + n.z * cr);
    let u = select(clamp(p.y / H, 0., 1.), 1., aux > .42 || (aux < 0. && fm < 1.5)); let b = crBend(u, H, k); let c = cos(b.z); let z = sin(b.z); let dy = p.y - u * H; let si = (.10 * (fract(sd * 53.) - .5) + .05 * sin(t * w2 * 1.3 + sd * 70.)) * u * u;
    p = vec3f(b.x + p.x * c + dy * z, b.y - p.x * z + dy * c, p.z + si * H); n = vec3f(n.x * c + n.y * z, n.y * c - n.x * z, n.z);
  }
  let w = i.a.xyz + qrot(q, p) * s; o.wp = w; o.n = qrot(q, n); o.op = i.p; o.on = i.n.xyz; o.ao = i.n.w; o.f = vec4f(sd, (ql - 1.) * 2., fm, s); o.cp = g.vp * vec4f(w, 1.); return o;
}
@fragment fn fsCrin(i: CrO) -> BzF {
  var F: BzF; F.m = 15u; var n0 = normalize(i.n); let on = normalize(i.on); let dist = length(i.wp - g.cam.xyz); let V = (g.cam.xyz - i.wp) / dist; let t = i.f.x; let fm = i.f.z; let s = i.f.w; let p = i.op; let px = dist * .0009 / s; let a = i.ao; let live = fm < 1.5; let B2 = fm > .5 && live; var ao = 1.; var bn = vec3f(0.); var hole = false;
  let A = pmTri(p + t * 3., on, 9.); let B = pmTri(p + t * 5., on, 47.); let nr = ss(.0011, .0002, px);
  let cf = fract(t * 29.3); let red = select(select(mix(vec3f(.335, .105, .09), vec3f(.235, .095, .115), cf * 2.), mix(vec3f(.37, .235, .095), vec3f(.27, .165, .085), (cf - .5) * 4.), cf > .5), vec3f(.44, .275, .225), cf > .76); let sand = mix(vec3f(.47, .375, .255), vec3f(.41, .345, .26), fract(t * 29.3)); var alb = select(red, sand, B2); let pale = select(vec3f(.52, .375, .30), vec3f(.53, .46, .35), B2); let rad = length(p.xz);
  if (live && a > .52 && a < .78) {
    // an arm: plates two millimetres high, in two rows that meet in a zigzag (one row on the thin arms of the other kind)
    let v = (a - .55) * 5.; let sl = v * .076; let j = floor((atan2(p.z, p.x) / 6.2831853 + 1.) * 10.); let w = (atan2(p.z, p.x) - ((j - 10.) + .5) * .62831853) * rad; let two = select(.5, 0., B2); let y = fract(sl / .0021 + two * step(0., w)); let tri_ = abs(fract(sl / .0021 + .25) - .5) * 4. - 1.; let edge = ss(.16, .03, min(y, 1. - y)); let seam = select(ss(.00042, .00012, abs(w - .00055 * tri_)), 0., B2);
    let vis = ss(.0011, .0003, px); alb *= 1. - (.24 * edge + .16 * seam) * vis; ao *= 1. - .35 * edge * vis; { let u_ = normalize(vec3f(p.x, .6 * rad, p.z)); bn += u_ * ((ss(.72, 1., y) - ss(.28, 0., y)) * .85 * vis); bn += vec3f(0. - p.z, 0., p.x) / max(rad, 1e-5) * (sign(w - .00055 * tri_) * ss(.0009, .0002, abs(w - .00055 * tri_)) * select(.45, 0., B2) * vis); } alb *= 1. + .16 * vis * (fract(floor(sl / .0021 + two * step(0., w)) * .37 + t) - .5); alb = mix(alb, pale, .12 + .25 * ss(.6, 1., v) + .42 * step(.45, fract(t * 7.7)) * ss(.05, .95, sin(v * (17. + 12. * fract(t * 3.1)) + B.a * 1.6))); ao *= mix(.62, 1., ss(.0, .35, v));
  } else if (live && a > .78) { alb = mix(alb, pale, .55 + .4 * (a - .8) * 5.); ao = .92; }
  else if (live && a < -.45 && a > -.8) {
    let v = (a + .5) * -5.; let w0 = atan2(p.z, p.x); let j = floor((w0 / 6.2831853 + 1.) * 10.); let w = abs(w0 - ((j - 10.) + .5) * .62831853) * rad; let y = abs(fract((v * .076 - w * .55) / .0041) - .5) * 2.; let fw = px * 1.2 / .0041; let cov = select(sat((.52 - y) / max(fw * 2., .02) + .5), .46, B2);
    F.m = bzMask(mix(cov, .58, ss(.16, .42, fw)) * select(1., 1.15, B2), i.cp.xy); if (F.m == 0u) { discard; } alb = mix(alb, pale, .5); ao = .9; }
  else if (live && a < -.2 && a > -.4) { alb = mix(vec3f(.42, .31, .205), vec3f(.27, .175, .12), ss(.028, .052, rad + .008 * (A.b - .5))); alb = mix(alb, mix(sand, pale, .35), ss(.032, .022, rad) * .8); alb *= .78 + .44 * B.b; ao = mix(.62, 1., ss(.020, .032, rad)); }
  else if (live && a > .42 && a < .445) {
    // the field between the arms: skin, with five grooves that run from the mouth, fork, and go on along every arm
    let th = atan2(p.z, p.x) / 6.2831853 + 1.; let f5 = (fract(th * 5.) - .5) / 5. * 6.2831853; let f10 = (fract(th * 10.) - .5) / 10. * 6.2831853; let rc = select(${CR_C[0]}, ${CR_C[1]}, B2); let g1 = abs(f5) * rad; let g2 = abs(f10) * rad; let gr = mix(ss(.0011, .0004, g1), ss(.0011, .0004, g2), ss(.42, .58, rad / rc)); let mo = ss(.0019, .0011, rad * (1. + .3 * cos(f5 * 5.)));
    alb = mix(alb * .62, pale * .55, .35) * (.8 + .5 * B.a); alb *= (1. - .22 * gr) * (1. - .55 * mo); let fo = select(f5, f10, rad / rc > .5); let gl = abs(fo) * rad; bn += vec3f(0. - p.z, 0., p.x) / max(rad, 1e-5) * (0. - sign(fo)) * (ss(.0016, .0009, gl) * ss(.0001, .0005, gl)) * 1.1 * nr + vec3f(p.x, 0., p.z) / max(rad, 1e-5) * (0. - ss(.0030, .0020, rad) * ss(.0008, .0016, rad)) * .9 * nr; ao = .74 * (1. - .30 * gr) * (1. - .5 * mo); }
  else if (live && a > .42) { alb = mix(alb, pale, select(.12, .35, B2));
    // (the cup is of plates: five low ones, and above and between them five that each bear two arms; swollen, their seams sunken)
    if (!B2) { let th = atan2(p.z, p.x) / 6.2831853 + 1.; let hh = (p.y - ${CR_H[0]}) / ${CR_Y[0]}; let f5 = abs(fract(th * 5.) - .5) * 2.; let zz = .30 + .26 * f5; let lo = hh < zz; let rs = rad * .628; let d1 = (1. - select(f5, 1. - f5, lo)) * rs; let d2 = abs(hh - zz) * ${CR_Y[0]} * 1.4; let d = min(d1, d2); let v = ss(.0011, .0003, px); alb *= 1. - .52 * v * ss(.00055, .00010, d); alb *= 1. + .14 * v * ss(.0008, .0028, d); alb *= mix(1., .86, select(0., 1., lo)); } if (B2 && a > .485) { let d = pmDots(p, on, .0042, .46, 1.); let v = ss(.0012, .0004, px); bn += d.xyz * (.42 * v * ss(0., .5, d.w) * (.4 + 1.2 * A.b)); alb *= (1. - .30 * v * (1. - ss(0., .25, d.w))) * (.86 + .3 * A.a); } ao = mix(.55, 1., ss(.35, .9, a * 2. - .1)); }
  else {
    // the stem: discs by turns thin and thick, lighter and darker. Loose ones are old, pale and grey
    if (fm > 1.5) { alb = mix(mix(vec3f(.45, .39, .31), vec3f(.36, .325, .28), fract(t * 29.3)), vec3f(.40, .30, .24), .5 * ss(.5, .8, A.b)); if (fm > 3.5) { alb = mix(vec3f(.38, .335, .27), vec3f(.29, .265, .225), A.b); } } else { alb = mix(alb, pale, .42); }
    if (fm < 2.5) { let y = p.y / .00210; let k = fract(y * .5); let v = ss(.0011, .0003, px); let big = step(.38, k); let e = select(k / .38, (k - .38) / .62, big > .5); let jt = ss(.16, .02, min(e, 1. - e)); alb *= (1. - .42 * jt * v) * mix(1., mix(.80, 1.14, big), v); bn += vec3f(0., (ss(.8, 1., e) - ss(.2, 0., e)) * .7 * v, 0.); alb = mix(alb, mix(ROCK1, MUDC, .4), ss(.03, .0, p.y) * .5); ao = ss(-.012, .03, p.y) * .36 + .64; }
    else if (fm > 3.5) { alb *= 1. + .12 * (fract(floor(p.x / .0036 + .5) * .37) - .5); }
  }
  if (a < -.8) { alb *= .35; ao = .45; hole = true; }
  alb *= (.80 + .38 * fract(t * 53.1)) * (.80 + .40 * A.g) * (.86 + .28 * B.b); bn += (vec3f(B.r, B.g, B.b) - .5) * (.35 * nr); let bw = qrot(vec4f(0., 0., 0., 1.), bn); if (dot(n0, V) < 0.) { n0 = -n0; }
  let N = normalize(n0 + bw - n0 * dot(bw, n0)); let z = zone(i.wp); let v1 = vol(i.wp + n0 * 1.2); ao *= mix(.6, 1., sat(i.f.y)); let L = g.sun.xyz;
  // (pinnules are thin: the sun goes a little way through a feather)
  let th = select(.0, .30, live && (a > .78 || a < -.45)); let nl = dot(N, L); let ndl = sat(nl) + .06 * sat(.3 - nl) + th * sat(.5 - nl) * .7; let E = sunE(i.wp.y, z) * shadow4(i.wp + n0 * .12) * select(1., .15, hole);
  let c = alb * (E * ndl * (.10 + caus(i.wp, dist) * 2.5) + amb(i.wp, N, v1.g, z) * ao + side(i.wp, N, sat((v1.r - .3) * 1.4), z) * ao * .5 + BACK * (1.15 - .35 * N.y) * ao);
  F.c = fin(fog(c, i.wp, z)); return F;
}
`;
