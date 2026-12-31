// ============================================================================
// carboniferous: Belotelson, the shrimp-like animal of the swarms
// ============================================================================
// Belotelson magister (step 3 of docs/briefs/carboniferous-plan.md). Every measure is in
// docs/research/carboniferous/belotelson.md with its source: the body after Schram 1974 (Fieldiana Geology 30, fig. 19, the
// side view of this species), the tail fan after Schram 2006 (Zoosystema 28, fig. 1C), which corrected the round lobes
// of 1974 to narrow blades. In shares of the length from the tip of the rostrum to the tip of the telson:
//   rostrum 0.157, straight, without teeth, growing out of the back as a keel; carapace 0.281 on top and 0.329 low on
//   the side, 0.18 high behind and 0.11 in front, smooth, no groove; six segments of 0.056, 0.072, 0.058, 0.060, 0.060,
//   0.089, the first five with a pointed flap on each side; telson a dagger of 0.146 with two small lobes and a spike;
//   beside it two narrow blades (0.156) and two short spikes; eyes on short stalks, 0.025; first feelers 0.128 of stalk
//   and two whips of 0.29; second feelers a leaf-shaped scale of 0.128 and one whip of 0.56; eight pairs of like walking
//   legs without claws, in pieces of 0.100, 0.028, 0.085 and 0.060, standing wide; five pairs of swimming legs, each a
//   stalk of 0.018 with two paddles of 0.070.
// Estimates: the width of the body (as wide as it is high), its colour, how it holds legs and feelers, everything about
// how it moves, and that it lived in swarms. Its authors take it for an animal of the bottom, probably no good swimmer:
// so each stands on the mud for a while, swims a short low bow and settles again.
//
// The parts of the mesh, by aux * 127: 0 carapace, 1 the belly under it, 2 rostrum, 3 abdomen, 4 telson, 5 outer blade,
// 6 inner spike with its skin, 7 eye, 8 eye stalk, 9 stalk of the first feeler, 10 its whips, 11 scale of the second
// feeler, 12 its whip, 20 to 35 the walking legs (20 + twice the pair + the side), 40 to 49 the swimming legs
const BEL = {
  Z: (s) => 0.5 - s,                                                          // s: distance from the tip of the rostrum
  seg: [0.438, 0.494, 0.566, 0.624, 0.684, 0.744, 0.833],                      // where the segments begin
  hang: [0.144, 0.153, 0.146, 0.138, 0.126, 0.097],                            // their heights, from the back to the tip of the flap
  leg: (i) => [0.050 + 0.002 * i, -0.072 - 0.0042 * i, 0.5 - (0.235 + 0.027 * i)],   // where a walking leg of the pair i comes out under the edge of the shell
  ple: (i) => [0.036, -0.036, 0.5 - [0.470, 0.533, 0.598, 0.657, 0.717][i]],   // and a swimming leg
};
// the back at s (its middle line) and how far the body reaches down there and to the side
const belLine = (P, s) => { let k = 0; while (k < P.length - 2 && P[k + 1][0] < s) k++; const u = clamp((s - P[k][0]) / (P[k + 1][0] - P[k][0]), 0, 1), v = u * u * (3 - 2 * u), o = P[k].map((a, i) => mix(a, P[k + 1][i], i ? 0.5 * (u + v) : u)); return o; };
//        s      back   widest  lower edge  half width
const BEL_C = [[0.150, 0.047, 0.006, -0.030, 0.036], [0.175, 0.055, 0.004, -0.050, 0.046], [0.22, 0.064, 0, -0.064, 0.058], [0.30, 0.074, -0.004, -0.080, 0.070], [0.38, 0.082, -0.008, -0.092, 0.077], [0.44, 0.084, -0.010, -0.098, 0.078], [0.486, 0.080, -0.012, -0.096, 0.076]];
const BEL_A = [[0.425, 0.076, -0.010, 0, 0.068], [0.50, 0.079, -0.010, 0, 0.069], [0.57, 0.077, -0.010, 0, 0.066], [0.65, 0.069, -0.010, 0, 0.060], [0.74, 0.058, -0.010, 0, 0.051], [0.80, 0.047, -0.008, 0, 0.042], [0.845, 0.036, -0.006, 0, 0.034]];
function meshBelotelson(lo) {
  const m = new Mesh(), Z = BEL.Z;
  // rows of points joined to a skin. close: each row runs round
  const skin = (R, close, flip) => { const n = R[0].length; for (let k = 0; k < R.length - 1; k++) for (let j = 0; j < (close ? n : n - 1); j++) { const a = R[k][j], b = R[k][(j + 1) % n], c = R[k + 1][(j + 1) % n], d = R[k + 1][j]; if (flip) m.quad(a, d, c, b); else m.quad(a, b, c, d); } };
  const cap = (r, p, aux, flip) => { const c = m.v(...p, aux); for (let j = 0; j < r.length; j++) if (flip) m.tri(r[(j + 1) % r.length], r[j], c); else m.tri(r[j], r[(j + 1) % r.length], c); };
  // a shell over the back, open below: from the lower edge on the left over the back to that on the right, and with a
  // thickness: its edge is rolled inward. at: back, widest, lower edge, half width. grow: a little larger or smaller
  const arch = (z, [, top, mid, low, hw], n, aux, grow = 1, lowAt = 0) => {
    const o = [], N = n, put = (x, y) => o.push(m.v(x, y, z, aux)), side = 3, u0 = top - mid;
    const q = [[0.80, low + 0.010]]; for (let j = side; j > 0; j--) { const u = j / side; q.push([1 - 0.16 * u * u, mix(mid, low, u)]); }
    for (let j = 0; j <= N; j++) { const a = j / N * PI / 2; q.push([cos(a) ** 0.86, mid + u0 * sin(a)]); }
    const all = [...q.map(([x, y]) => [-x, y]), ...q.slice(0, -1).reverse()];
    for (const [x, y] of all) put(x * hw * grow, (y - mid) * grow + mid);
    return o;
  };
  // --- the carapace. Its front is cut in for the eyes, its hind edge reaches further back low on the side
  const CN = lo ? 5 : 22, CA = lo ? 2 : 8, R = [];
  for (let k = 0; k <= CN; k++) {
    const u = k / CN, r = arch(0, belLine(BEL_C, mix(0.157, 0.486, u)), CA, 0);
    for (const i of r) {
      const y = m.p[i * 3 + 1], x = m.p[i * 3], low = clamp((0.03 - y) / 0.11, 0, 1), notch = 0.020 * exp(-(((y - 0.012) / 0.020) ** 2));
      m.p[i * 3 + 2] = Z(mix(0.157 + notch + 0.012 * low, 0.438 + 0.046 * low * low * (3 - 2 * low), u));
      // (the keel that goes over into the rostrum)
      if (abs(x) < 0.004 && y > 0) m.p[i * 3 + 1] += 0.007 * (1 - sstep(0.0, 0.42, u));
    }
    R.push(r);
  }
  skin(R, 0, 1);
  // its inside at both ends: a second row a little further in, so the shell has a thickness and one does not look through it
  for (const [k, d] of [[0, 0.02], [CN, -0.012]]) { const a = R[k], b = a.map((i) => m.v(m.p[i * 3] * 0.86, m.p[i * 3 + 1] * 0.86, m.p[i * 3 + 2] - d, 1)); skin([a.map((i) => m.v(m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2], 0)), b], 0, k === 0 ? 0 : 1); }
  // --- the belly: a closed body inside the shell, with the wide plates the legs stand on, from the head to the tail
  const bel = [[0.150, 0.018, 0.022, 0.020], [0.172, 0.036, 0.050, 0.038], [0.22, 0.046, 0.060, 0.054], [0.30, 0.054, 0.070, 0.064], [0.38, 0.060, 0.076, 0.068], [0.45, 0.062, 0.070, 0.066], [0.52, 0.058, 0.052, 0.056], [0.60, 0.052, 0.046, 0.050], [0.70, 0.044, 0.040, 0.043], [0.79, 0.032, 0.034, 0.034], [0.832, 0.018, 0.024, 0.024]];
  const bR = (lo ? bel.filter((_, k) => k % 2 === 0) : bel).map(([s, t, b, w]) => Array.from({ length: lo ? 6 : 14 }, (_, j) => { const a = j / (lo ? 6 : 14) * TAU, c = cos(a), e = sin(a); return m.v(w * Math.sign(c) * abs(c) ** 0.8, e > 0 ? t * e : b * Math.sign(e) * abs(e) ** 0.7, Z(s), 1); }));
  skin(bR, 1); cap(bR[0], [0, 0, Z(0.146)], 1, 1); cap(bR[bR.length - 1], [0, 0, Z(0.836)], 1);
  // --- the rostrum: three-edged, straight, a little upwards
  { const n = lo ? 2 : 8, r = []; for (let k = 0; k <= n; k++) { const u = k / n, s = mix(0.262, 0.004, u), y = mix(0.0675, 0.074, u), w = mix(0.017, 0.0012, u ** 0.7), h = mix(0.016, 0.0016, u ** 0.8); r.push([[0, y + 0.004 * (1 - u)], [-w * 0.5, y - h * 0.45], [-w, y - h], [w, y - h], [w * 0.5, y - h * 0.45]].map(([a, b]) => m.v(a, b, Z(s), 2))); } skin(r, 1, 1); cap(r[n], [0, 0.0735, Z(0)], 2, 1); }
  // --- the abdomen: six rings, the hind edge of each over the next, the first five with a pointed flap on each side
  for (let g = 0; g < 6; g++) {
    const a = BEL.seg[g] - 0.010, b = BEL.seg[g + 1] + (g < 5 ? 0.010 : 0), n = lo ? 2 : 7, r = [];
    for (let k = 0; k <= n; k++) {
      const u = k / n, s = mix(a, b, u), L = belLine(BEL_A, s), top = L[1] + 0.004 * sin(u * PI * 0.9) - 0.004, f = g < 5 ? (u < 0.62 ? sstep(-0.1, 0.62, u) : 1 - 0.85 * sstep(0.62, 1.04, u)) : 0.55;
      // (the flap: its tip two thirds back, cut in at its front edge)
      const low = g < 5 ? mix(L[1] - BEL.hang[g] * 0.60, L[1] - BEL.hang[g], f) : L[1] - BEL.hang[g] * mix(0.85, 0.50, u * u);
      r.push(arch(Z(s), [s, top, L[2], low, L[4]], lo ? 2 : 6, 3, mix(0.95, 1.02, sstep(0, 0.5, u))));
    }
    skin(r, 0, 1);
    if (!lo) { const e = r[n], i = e.map((q) => m.v(m.p[q * 3] * 0.90, m.p[q * 3 + 1] * 0.92, m.p[q * 3 + 2] + 0.004, 3)); skin([e.map((q) => m.v(m.p[q * 3], m.p[q * 3 + 1], m.p[q * 3 + 2], 3)), i], 0, 1); }
  }
  // --- the tail: flat pieces with a thickness. A line of points [along, half width, thickness], from (x, y, s) on,
  // turned out by the angle an, its outer edge lower by the angle ro (so a fan is seen from the side too)
  const blade = (P, x, y, s, an, aux, bow = 0, sd = 1, ro = 0) => {
    const c = cos(an), e = sin(an), r = P.map(([l, w, h]) => { const q = lo ? [[-1, 0], [0, 1], [1, 0], [0, -1]] : [[-1, 0], [-0.6, 0.8], [0, 1], [0.6, 0.8], [1, 0], [0.6, -0.8], [0, -1], [-0.6, -0.8]]; return q.map(([a, b]) => { const X = a * w + bow * l * l; return m.v((x + X * c * cos(ro) + l * e) * sd, y + b * h - a * w * sin(ro) - abs(l) * 0.35 * sin(ro), Z(s + l * c - X * e), aux); }); });
    skin(r, 1, sd > 0); cap(r[r.length - 1], [(x + (P[P.length - 1][0] + 0.002) * e + bow * P[P.length - 1][0] ** 2 * c) * sd, y - abs(P[P.length - 1][0]) * 0.35 * sin(ro), Z(s + (P[P.length - 1][0] + 0.002) * c)], aux, sd > 0); cap(r[0], [x * sd, y, Z(s)], aux, sd < 0);
  };
  const T = 0.146, pick = (P) => (lo ? [P[0], P[floor(P.length / 2)], P[P.length - 1]] : P);
  blade(pick([[-0.012, 0.024, 0.021], [0.012, 0.026, 0.018], [0.055, 0.0215, 0.011], [0.090, 0.0135, 0.007], [0.098, 0.0085, 0.006], [0.120, 0.0045, 0.0042], [0.143, 0.0009, 0.0010]]), 0, 0.012, 0.828, 0, 4);
  for (const sd of [-1, 1]) {
    if (!lo) blade([[0, 0.0045, 0.003], [0.010, 0.0042, 0.0028], [0.022, 0.0008, 0.0008]], 0.0095, 0.012, 0.828 + 0.62 * T, 0.10, 4, 0, sd);
    blade(pick([[0, 0.013, 0.015], [0.022, 0.013, 0.011], [0.042, 0.0115, 0.0075], [0.060, 0.0125, 0.0052], [0.10, 0.0108, 0.0046], [0.145, 0.0078, 0.0034], [0.175, 0.0042, 0.0020], [0.196, 0.0008, 0.0008]]), 0.022, 0.004, 0.818, 0.46, 5, 0.6, sd, 0.62);
    if (!lo) blade([[0, 0.006, 0.004], [0.020, 0.0125, 0.0030], [0.042, 0.0135, 0.0026], [0.060, 0.0070, 0.0026], [0.085, 0.0034, 0.0024], [0.112, 0.0008, 0.0008]], 0.020, 0.0065, 0.842, 0.24, 6, 0.4, sd, 0.40);
    // --- the head: an eye on its stalk, the feelers
    const ES = lo ? 5 : 12, EK = lo ? 3 : 8;
    ball(m, [0.040 * sd, 0.030, Z(0.158)], lo ? 0.0175 : 0.0135, 7 / 127, ES, EK);   // (larger in the simple mesh, or it is gone at a metre)
    if (!lo) m.tube([[0.016 * sd, 0.022, Z(0.176)], [0.027 * sd, 0.026, Z(0.166)], [0.036 * sd, 0.029, Z(0.160)]], (k) => [0.0080, 0.0075, 0.0085][k], 8, false, () => 8 / 127);
    m.tube((lo ? [0, 1] : [0, 0.36, 0.38, 0.68, 0.70, 1]).map((u) => [(0.013 + 0.012 * u) * sd, 0.012 + 0.012 * u, Z(0.170 - 0.128 * u)]), (k) => (lo ? [0.011, 0.007] : [0.0118, 0.0108, 0.0098, 0.0092, 0.0084, 0.0070])[k], lo ? 3 : 8, true, () => 9 / 127);
    if (!lo) {
      for (const e of [0, 1]) m.tube(Array.from({ length: 13 }, (_, k) => { const u = k / 12; return [(0.025 + (e ? 0.11 : 0.05) * u + 0.03 * u * u) * sd, 0.022 + (e ? -0.03 : 0.10) * u + (e ? -0.05 : 0.02) * u * u, Z(0.046 - 0.26 * u)]; }), (k) => mix(0.0036, 0.0011, k / 12), 5, true, () => 10 / 127);
      m.tube([[0.026 * sd, -0.012, Z(0.180)], [0.034 * sd, -0.014, Z(0.160)], [0.040 * sd, -0.014, Z(0.140)]], (k) => [0.012, 0.0115, 0.009][k], 8, true, () => 12 / 127);
    }
    // the scale of the second feeler: a long leaf, stiff outside
    blade(lo ? [[0, 0.008, 0.004], [-0.07, 0.019, 0.003], [-0.128, 0.002, 0.001]] : [[0, 0.007, 0.0045], [-0.02, 0.0135, 0.004], [-0.055, 0.0190, 0.0034], [-0.09, 0.0165, 0.0028], [-0.115, 0.0095, 0.0022], [-0.128, 0.0010, 0.0008]], 0.032, -0.006, 0.160, -0.26, 11, 0, sd);
    // its whip is modelled straight, ahead and to the side: the shader bends it (beWhip)
    if (!lo) m.tube(Array.from({ length: 23 }, (_, k) => { const l = 0.56 * k / 22; return [(0.040 + 0.42 * l) * sd, -0.012 + 0.16 * l, Z(0.142 - 0.893 * l)]; }), (k) => mix(0.0042, 0.0010, (k / 22) ** 0.7), 5, true, () => 12 / 127);
    // --- the walking legs, as they stand: out and up to the knee, over it, and down to a point on the ground
    for (let i = 0; i < 8; i++) {
      const [bx, by, bz] = BEL.leg(i), aux = (20 + 2 * i + (sd > 0 ? 1 : 0)) / 127, an = mix(0.92, -0.55, i / 7) + (i > 5 ? -0.22 : 0), f = sin(an), w = cos(an), out = (l) => [bx + l * w, bz + l * f];
      // (four pieces: 0.100, 0.028, 0.085, 0.060)
      const k0 = out(0.066), k1 = out(0.091), k2 = out(0.137 + 0.004 * i), k3 = out(0.153 + 0.004 * i);
      const J = [[bx, by, bz], [k0[0], by + 0.075, k0[1]], [k1[0], by + 0.063, k1[1]], [k2[0], -0.080, k2[1]], [k3[0], -0.137, k3[1]]];
      const pts = lo ? [] : [[bx - 0.014, by + 0.022, bz]], rad = lo ? [] : [0.0075], th = [[0.0085, 0.0066], [0.0074, 0.0078], [0.0082, 0.0060], [0.0044, 0.0008]];
      for (let q = 0; q < 4; q++) for (const u of lo ? [0] : q === 3 ? [0, 0.5] : [0.03, 0.5, 0.95]) { pts.push([0, 1, 2].map((e) => mix(J[q][e], J[q + 1][e], u))); rad.push(mix(th[q][0], th[q][1], u) * (lo ? 0.72 : 0.80)); }
      pts.push(J[4]); rad.push(0.0008); if (lo) { pts.splice(2, 1); rad.splice(2, 1); }
      m.tube(pts.map((p) => [p[0] * sd, p[1], p[2]]), (k) => rad[k], lo ? 3 : 6, true, () => aux);
    }
    // --- the swimming legs: a stalk and two paddles, hanging down
    for (let i = 0; i < 5; i++) {
      const [bx, by, bz] = BEL.ple(i), aux = (40 + 2 * i + (sd > 0 ? 1 : 0)) / 127, k = 1 - 0.05 * i;
      if (!lo) m.tube([[bx * sd * k, by + 0.012, bz], [bx * sd * k, by - 0.020 * k, bz]], (q) => [0.0085, 0.0070][q], 6, true, () => aux);
      for (const e of lo ? [0] : [0, 1]) {
        const P = lo ? [[-0.004, 0.005], [0.045, 0.0075], [0.082, 0.001]] : [[0, 0.0045], [0.012, 0.0078], [0.032, 0.0092], [0.052, 0.0078], [0.065, 0.0045], [0.071, 0.0008]], r = [];
        for (const [l, w] of P) { const y = by - (lo ? 0 : 0.016) - l * k, x = bx * k + (e ? 0.010 + 0.12 * l : -0.004 - 0.10 * l), t = 0.0022; r.push([[-w, 0], [0, t], [w, 0], [0, -t]].map(([a, b]) => m.v((x + a) * sd, y, bz + b + (e ? 0.004 : -0.003), aux))); }
        skin(r, 1, sd < 0); cap(r[0], [(bx * k) * sd, by - (lo ? -0.004 : 0.014), bz], aux, sd > 0);
      }
    }
  }
  // (parts 0 to 6 and 11 were given as whole numbers)
  for (let i = 0; i < m.aux.length; i++) if (m.aux[i] >= 1 || m.aux[i] === 0) m.aux[i] /= 127;
  // the simple mesh says that it is one: the shader takes 8 off its heights again
  const o = m; if (!lo) return o.build();
  const b = o.build(), f = new Float32Array(b.vb); for (let i = 0; i < b.nv; i++) f[i * 4 + 1] += 8;
  return b;
}

// ---------------------------------------------------------------- shaders
const S_BELO = /*wgsl*/`
// An instance: a.x where the path of its swarm begins in SEA_P plus 1024 times the point at which the middle of the swarm is
// at time 0, a.y how many points the path has, a.z the metres from one to the next, a.w how far one may be from the middle
// of its swarm; b.x the seed of the animal, b.y how fast the swarm moves along its path (m/s; below 0: the other way
// round), b.z its length in metres, b.w its square of the mud, 0 to 143, plus the seed of the swarm (below 1).
//
// What one animal does at the time t: beMove here, and again in JavaScript below (change one, change the other). All of it is
// an estimate. Its time is cut into turns of 5 to 9 s. In each it goes from one place on the ground (beSpot: k is the
// number of the turn) to the next, in a low bow through the water, in two to four spurts; then it stands until the turn is
// over. The spots move along the path with the swarm, each animal keeping its own part of it, roughly: so the swarm is a loose
// cloud that settles, rises and changes its outline all the time. One turn in ten or so it goes backwards, with a
// flick of its tail. Where the path leads over roots or anemones it does not settle but treads water.
struct BeSpot { p: vec2f, v: f32, rm: f32 }
// a number from 0 to 1 from the number of a turn and a seed, in whole numbers: the same to the last digit in JavaScript
fn beR(k: i32, s: f32, c: u32) -> f32 {
  var h = (bitcast<u32>(k) * 374761393u) ^ (bitcast<u32>(s) + c * 668265263u);
  h = (h ^ (h >> 15u)) * 2246822519u; h = (h ^ (h >> 13u)) * 3266489917u; h = h ^ (h >> 16u); return f32(h >> 8u) / 16777216.;
}
fn beFlip(k: i32, s: f32) -> f32 { return step(beR(k, s, 1u), .11); }
fn beDiv(a: i32, b: i32) -> i32 { return (a - select(0, b - 1, a < 0)) / b; }
fn beMod(a: i32, b: i32) -> i32 { return a - b * beDiv(a, b); }
// kI: the turns of this animal in 4096 s. What picks a square of the mud is counted in whole numbers, and only what is
// small is a fraction: a float would now and then pick another square than JavaScript does
fn beSpot(a: vec4f, b: vec4f, k: i32, kI: i32) -> BeSpot {
  var r: BeSpot; let s = b.x; let sq = i32(floor(b.w)); let gs = fract(b.w); let at = i32(a.x) / 1024; let o = i32(a.x) - at * 1024; let n = i32(a.y); let dr = sign(b.y);
  let ph = seaH(s, 131.3); let kF = f32(kI); let pI = i32(round(abs(b.y) / a.z * 4096.));
  // its place in the swarm: thick in the middle, longer than wide; two slow waves run through it and push its parts about
  let az = TAU * seaH(s, 97.3); let q = pow(seaH(s, 311.9), .62);
  var x = .75 * q * cos(az); var z = 1.35 * q * sin(az);
  x += .24 * sin(TAU * (f32(beMod(k * 40, kI)) / kF - ph * 40. / kF + seaH(gs, 5.3)) + 1.7 * z); z += .30 * sin(TAU * (f32(beMod(k * 28, kI)) / kF - ph * 28. / kF + seaH(gs, 9.7)) + 1.4 * x);
  x += .34 * (beR(k, s, 2u) - .5); z += .5 * (beR(k, s, 3u) - .5) - .5 * (beFlip(k - 1, s) + .66 * beFlip(k - 2, s) + .33 * beFlip(k - 3, s));
  let N = beDiv(k * pI, kI); let sm = dr * ((f32(k * pI - N * kI) - ph * f32(pI)) / kF + z / a.z); let j = o + beMod(at + i32(dr) * N + i32(floor(sm)), n); let f = sm - floor(sm); let e = 1. - f;
  // (its point of the path as seaPathF has it, but counted from the second of the four)
  let B = SEA_P[j + 1]; let A = SEA_P[j] - B; let C = SEA_P[j + 2] - B; let D = SEA_P[j + 3] - B;
  let c = (e * e * e * A + (3. * (f + f * f - f * f * f) + 1.) * C + f * f * f * D) / 6.; let l = normalize(.5 * ((2. * f + 1. - 3. * f * f) * C + f * f * D - e * e * A).xz) * dr;
  r.v = B.y + c.y; r.rm = B.w + c.w; let d = c.xz + vec2f(l.y, 0. - l.x) * (x * r.rm);
  // Where they settle on the mud no two may stand in one another: the mud is squared off by 6 cm, and of every 12 by 12
  // squares an animal takes only its own (makeWorld hands them out; two with the same one are far apart in the swarm).
  // Where they tread water it is 6 by 6 squares in four layers, one over the other
  // (over free mud, too, two of three stay in the water, in a cloud that begins a hand over it, and the third settles)
  let hh = beR(k, s, 4u); let low = f32(sq / 36) + 1.1 * hh; let mud = r.v < .05; let w = select(6, 12, mud && beR(k, s, 8u) < .34); let m = vec2i(sq % w, (sq / w) % w) * 6; let P = vec2i(round(B.xz * 100.)) - m;
  let W = w * 6; let t = vec2i(beDiv(P.x, W), beDiv(P.y, W)); let u = t + vec2i(round((vec2f(P - t * W) + d * 100.) / f32(W)));
  r.p = vec2f(u * W + m) * .01 + .018 * (vec2f(hh, beR(k, s, 5u)) - .5); if (w == 6) { r.v = select(r.v * (.80 + .2 * low), .16 + .14 * low, mud); }
  return r;
}
// the length of the bow from its start, up to where its slope times the way is w (the integral of the root of L^2 + w^2)
fn beArc(w: f32, L: f32) -> f32 { let h = sqrt(L * L + w * w); return .5 * (w * h + L * L * asinh(w / L)); }
fn beRamp(x: f32) -> f32 { return select(select(x - .5, x * x * x - .5 * x * x * x * x, x < 1.), 0., x <= 0.); }
fn beS(x: f32) -> f32 { let u = sat(x); return u * u * (3. - 2. * u); }
// p its middle, T the way it heads (level), vr its speed (m/s), bp the phase of its paddles, amp how hard they beat, mo how
// far the legs are folded up, fin.x how far its nose points up, fin.y how far its tail is curled under, bd the metres
// of this turn, air 0 where it stands
struct BeMove { p: vec3f, T: vec3f, kl: f32, vr: f32, bp: f32, amp: f32, mo: f32, fin: vec2f, rb: f32, bd: f32 }
fn beMove(a: vec4f, b: vec4f, t: f32) -> BeMove {
  var m: BeMove; let s = b.x; let kI = 450 + i32(floor(seaH(s, 57.1) * 370.)); let kc = f32(kI) / 4096.; let o = seaH(s, 131.3);
  let x = fract(seaTurns(t, kc, 1024.) + o); let k = i32(round(t * kc + o - x)); let Tk = 1. / kc;
  let G0 = beSpot(a, b, k, kI); let G1 = beSpot(a, b, k + 1, kI); let Gm = beSpot(a, b, k - 1, kI); let fl = beFlip(k, s); let fm = beFlip(k - 1, s);
  let D = G1.p - G0.p; let L = max(length(D), .002); let Dm = G0.p - Gm.p;
  let h1 = beR(k, s, 6u); let h2 = beR(k, s, 7u); let hb = beR(k - 1, s, 7u);
  // ---- the bow: from the ground to the ground (or, over roots and anemones, from one height to the other), a little to one side.
  // hm: how high it rises. (Its feet stand 2 mm in the soft mud)
  let hs = .137 * b.z - .0022; let f0 = cbFloor(G0.p); let f1 = cbFloor(G1.p); let y0 = f0 + G0.v + hs; let y1 = f1 + G1.v + hs;
  let room = max(0. - max(y0, y1) - .25, .02); let hm = min(min(mix(.10 + .70 * h2 * h2, .16, fl), 1.1 * L + .04), room);
  // ---- how far along the bow it is: into its stride, in spurts, and out of it (a flick: at once, then it glides)
  // (a long or a high bow takes longer than a short one)
  let wa = clamp(.22 + .08 * h1 + .32 * L + .35 * hm, .30, .84); let y = x / wa; let I = (.10 * beRamp(y / .10) - .22 * beRamp((y - .78) / .22)) / .84; let z = sat(I);
  let n = 2. + floor(seaH(s, 41.3) * 2.99); let tau = x * Tk / .22;
  let q0 = z - .60 / (TAU * n) * sin(TAU * n * z); let q = mix(q0, 1. - (1. + tau) * exp(0. - tau), fl);
  let dz = beS(y / .10) * (1. - beS((y - .78) / .22)) / (.84 * wa * Tk); let dq = mix(dz * (1. - .60 * cos(TAU * n * z)), tau * exp(0. - tau) / .22, fl);
  let bw = .30 * (h2 - .5) * L * G0.rm; let N = vec2f(D.y, 0. - D.x) / L; let e = q * (1. - q);
  m.p = vec3f(G0.p + D * q + N * (4. * bw * e), mix(y0, y1, q) + 4. * hm * e).xzy;
  // ---- the way it heads: along the bow, turned into it from how it stood while it rises; backwards in a flick
  let d0 = Dm + vec2f(Dm.y, 0. - Dm.x) * (-1.2 * (hb - .5) * Gm.rm); let d1 = D + vec2f(D.y, 0. - D.x) * (1.2 * (h2 - .5) * G0.rm * (1. - 2. * q));
  let g0 = atan2(d0.x, d0.y) + fm * 3.1415927; 
  // (which way round it turns is settled once for the whole bow, by the way that begins: ga)
  let da = D + vec2f(D.y, 0. - D.x) * (1.2 * (h2 - .5) * G0.rm); let ga = atan2(da.x, da.y) + fl * 3.1415927; let gb = atan2(d1.x, d1.y) - atan2(da.x, da.y);
  let dg = ga - g0 - TAU * round((ga - g0) / TAU) + gb - TAU * round(gb / TAU);
  let gg = g0 + dg * seaQ(y / mix(.30, .12, fl)); m.T = vec3f(sin(gg), 0., cos(gg));
  // ---- the paddles: a beat for every third of its length, so they work as fast as it swims. Treading water: slowly (between
  // the two they are still, so nobody sees that the count begins anew)
  // (the length of the bow, up and to the side, is a formula: beArc)
  let dy = y1 - y0; let w = dy + 4. * hm * (1. - 2. * q); let rA = 4. * sqrt(bw * bw + hm * hm); let c0 = 4. * hm * dy / rA; let Gl = sqrt(L * L + dy * dy - c0 * c0); let wq = rA * (1. - 2. * q) + c0;
  let S = (beArc(rA + c0, Gl) - beArc(wq, Gl)) / (2. * rA);
  let st = b.z * (.29 + .08 * seaH(s, 20.3)); let hov = beS((mix(G0.v, G1.v, q) - .04) / .10); let rest = sat((x - wa) / (1. - wa));
  m.vr = sqrt(Gl * Gl + wq * wq) * dq; m.bp = TAU * fract(select(S / st, (1. - wa) * Tk * 2.6 * rest, rest > 0.));
  m.amp = max((1. - fl) * beS(m.vr / .09), .42 * hov * beS(rest * 6.) * beS((1. - rest) * 6.)); m.bd = S;
  // ---- its pose: legs folded while it is off the ground, its nose along the bow, its tail nearly straight; a flick curls it
  let up = mix(G0.v, G1.v, q) + 4. * hm * e; m.mo = beS(up / (.42 * b.z)); let tf = x * Tk;
  m.fin = vec2f(clamp(w / max(L, .05), -1.2, 1.2) * .30 * m.mo * (1. - 1.6 * fl) * beS(y * 8.) * beS((1. - y) * 8.), mix(.27, .20, m.mo) + .05 * sin(m.bp) * m.amp + fl * 2.1 * beS(tf / .07) * (1. - beS((tf - .10) / .34)));
  // (no two hold themselves alike: in every turn it rolls a little another way, and where it treads water it hangs with its
  // nose up and its tail bent, more or less)
  let qy = seaQ(y / .35); let slow = 1. - .75 * beS(m.vr / .25);
  m.rb = 1.1 * (mix(beR(k - 1, s, 9u), beR(k, s, 9u), qy) - .5) * m.mo;
  m.fin += vec2f(mix(beR(k - 1, s, 10u), beR(k, s, 10u), qy) * .85 - .12, mix(beR(k - 1, s, 11u), beR(k, s, 11u), qy) * 1.05) * (hov * m.mo * slow);
  m.kl = 0.;
  return m;
}
fn beRot(p: vec3f, y0: f32, z0: f32, a: f32) -> vec3f { let d = p.yz - vec2f(y0, z0); let c = cos(a); let s = sin(a); return vec3f(p.x, y0 + d.x * c - d.y * s, z0 + d.y * c + d.x * s); }
// the abdomen bends as one bow, from its second ring back, F radians in all (a tail that curls under it)
fn beTail(p: vec3f, F: f32) -> vec3f {
  let d = max(-.0 - p.z, 0.); let K = F / .34; let a = K * min(d, .34); let c = cos(a); let s = sin(a); let ex = max(d - .34, 0.);
  return vec3f(p.x, p.y * c - (1. - c) / K - ex * s, max(p.z, 0.) - s / K - ex * c - p.y * s);
}
// the whip of the second feeler: straight in the mesh, here a bow outward and back
fn beWhip(p: vec3f, sd: f32, turn: f32, t: f32) -> vec3f {
  let B = vec3f(.040 * sd, -.012, .358); let e0 = vec3f(.42 * sd, .16, .893); let l = dot(p - B, e0); if (l < .012) { return p; }
  let e1 = normalize(vec3f(.80 * sd, -.05, -.367)); let K = turn / .56; let a = K * l; let off = p - B - e0 * l;
  return B + off * (1. - .3 * l) + e0 * (sin(a) / K) + e1 * ((1. - cos(a)) / K) + vec3f(0., .05 * sin(5. * l - 2.1 * t) * l - .10 * l * l, 0.);
}
// a place of the mesh in the pose m, in body lengths. s: the seed
fn bePose(p0: vec3f, id: i32, m: BeMove, s: f32, t: f32, sz: f32) -> vec3f {
  var p = p0; let sd = sign(p.x + 1e-6);
  if (id >= 20 && id < 36) {
    // a walking leg: standing as modelled; in the water drawn in and laid forward under the body, the hind ones by more, so
    // that all lie side by side below the edge of the shell and none goes through it, swaying a little
    let i = f32((id - 20) / 2); let B = vec3f((.050 + .002 * i) * sd, -.072 - .0042 * i, .5 - (.235 + .027 * i));
    // (the first pair is held up and feels about while it stands)
    let feel = (1. - m.mo) * step(i, .5) * (.38 + .16 * sin(t * 1.7 + s * 40. + sd)); let hv = fract(sin((i + 9. * s) * 12.9 + sd * 4.1) * 437.5) - .5; let c = cos((1.02 + .2 * hv) * m.mo); let q = sin((1.02 + .2 * hv) * m.mo) * sd; var d = (p - B) * (1. - (.10 + .22 * hv) * m.mo);
    d = vec3f(d.x * c + d.y * q, d.y * c - d.x * q, d.z); p = B + d; p = beRot(p, B.y, B.z, 0. - (.23 + .19 * i + .36 * hv + .06 * sin(m.bp + i) * m.amp) * m.mo - feel - .22 * hv * (1. - m.mo) * step(.5, i));
  } else if (id >= 40) {
    // a swimming leg: the hind pair begins the stroke and the wave runs forward; at rest they lie back
    let i = f32((id - 40) / 2); let Z = array<f32, 5>(.030, -.033, -.098, -.157, -.217); let z0 = Z[(id - 40) / 2];
    p = beRot(p, -.036, z0, mix(.95, .12, beS(m.amp * 2.5)) + m.amp * (.52 + .06 * i) * sin(m.bp - (4. - i) * .85));
  } else if (id == 12) { p = beWhip(p, sd, mix(.75 + .35 * sin(t * .55 + s * 30. + sd * 1.3), 2.3 + .15 * sin(t * 1.3 + s * 17.), m.mo), t);
  } else if (id == 10) { let l = max(p.z - .454, 0.); p += vec3f(.35 * sd * l * l * (1. + sin(t * .9 + s * 11.)), l * (.12 * sin(t * 1.4 + s * 23. + p0.y * 9.)) - .5 * l * l * m.mo, 0.);
  } else if (id == 5 || id == 6) { // the fan opens for a flick and closes a little while it swims
    let a = (.16 * beS((m.fin.y - .6) / .8) - .10 * m.mo * (1. - beS((m.fin.y - .6) / .8))) * sd; let c = cos(a); let q = sin(a); let d = p.xz - vec2f(.02 * sd, -.325); p = vec3f(.02 * sd + d.x * c - d.y * q, p.y, -.325 + d.y * c + d.x * q); }
  if (id == 1 || (id >= 3 && id <= 6) || id >= 40) { p = beTail(p, m.fin.y); }
  // (the whole of it rises and dips a little with the stroke)
  p.y += .008 * sin(m.bp * 1. + 1.) * m.amp;
  let cr = cos(m.rb); let sr = sin(m.rb); p = vec3f(p.x * cr - p.y * sr, p.y * cr + p.x * sr, p.z);
  return beRot(p, 0., .06, 0. - m.fin.x);
}
// what every vertex needs of its animal: where it is, and how the ground lies where it stands (only for the near mesh)
@vertex fn vsBelo(i: VI) -> VO {
  var o: VO; let far = i.p.y > 4.; let p0 = vec3f(i.p.x, i.p.y - select(0., 8., far), i.p.z); let id = i32(round(i.n.w * 127.)); let t = g.cam.w; let sz = i.b.z;
  let m = beMove(i.a, i.b, t); let s = i.b.x;
  var p = bePose(p0, id, m, s, t, sz); var n = i.n.xyz;
  // (its normal: the pose moves two points beside this one as it moves this one)
  if (far) { n = bePose(p0 + i.n.xyz * .01, id, m, s, t, sz) - p; }
  else { let a = normalize(cross(i.n.xyz, select(vec3f(0., 1., 0.), vec3f(1., 0., 0.), abs(i.n.y) > .7))); let b = cross(i.n.xyz, a); n = cross(bePose(p0 + a * .003, id, m, s, t, sz) - p, bePose(p0 + b * .003, id, m, s, t, sz) - p); }
  n = normalize(n); let T = m.T; let S = vec3f(T.z, 0., 0. - T.x);
  if (!far && m.mo < .99) {
    let e = .03; let f = cbFloor(m.p.xz); let gt = (cbFloor(m.p.xz + T.xz * e) - f) / e; let gs = (cbFloor(m.p.xz + S.xz * e) - f) / e; let k = 1. - m.mo;
    p.y += (p.z * gt + p.x * gs) * k;
  }
  let w = dodge(m.p, .7 * sz + 2. * g.fwd.w, 0., 0.) + (S * p.x + vec3f(0., p.y, 0.) + T * p.z) * sz;
  o.cp = g.vp * vec4f(w, 1.); o.wp = w; o.n = S * n.x + vec3f(0., n.y, 0.) + T * n.z; o.op = p0; o.sd = s; o.lt = f32(id);
  return o;
}
@fragment fn fsBelo(i: VO) -> @location(0) vec4f {
  let id = i32(i.lt + .5); let ns = normalize(i.n); let s = i.sd; let q = i.op; let st = .5 - q.z; let z = zone(i.wp); let fw = length(fwidth(q)); let near = 1. - ss(.002, .009, fw);
  let h1 = seaH(s, 173.7); let h2 = seaH(s, 61.7); let t1 = vn(q * 9. + s * 40.); let t2 = vn(q * 34. + s * 17.); let t3 = vn(q * 130.);
  // its colour is not known: pale grey or a pale green (since step 7, straw was the tone of the leaves), a few reddish, darker on the back, no two quite the same (not the
  // brown and rust of the leaves: a swarm that settles has to be told from them)
  let base = mix(mix(vec3f(.60, .57, .47), vec3f(.45, .53, .46), h1), vec3f(.50, .27, .18), .75 * ss(.88, .98, h2)) * (.88 + .42 * seaH(s, 83.1));
  var alb = base * (.70 + .42 * t1 + .30 * t2) * mix(1., .86 + .28 * t3, near); var thin = .34; var gl = .16; var N = ns;
  // (the light of brown water comes from above: what faces down has little of it, and the shade takes hold of the whole animal)
  var occ = mix(.54, 1., ss(-.75, .45, ns.y));
  if (id <= 3) {
    // the shell: dark on the back, paler low on the side, and clouded at two sizes
    let y = ss(-.10, .07, q.y); alb *= mix(1.10, .90, y); alb = mix(alb, alb * vec3f(1.12, .92, .74), ss(.5, .8, t2) * .5);
    if (id == 3) {
      // each ring comes out from under the one before it: dark there, and its hind edge thin and clear
      var a = 9.; var r = 9.; let B = array<f32, 6>(${BEL.seg.slice(0, 6).map((v) => v.toFixed(3)).join(', ')});
      for (var k = 0; k < 6; k++) { let d = st - B[k] - .010; if (d > -.001) { a = d; } else { r = min(r, 0. - d); } }
      occ *= mix(.36, 1., ss(-.001, .020, a)); thin += .30 * ss(.012, .002, r); alb *= 1. + .12 * ss(.012, .002, r) * near;
      occ *= mix(.72, 1., ss(-.125, -.06, q.y));
    } else if (id == 0) {
      occ *= mix(.80, 1., ss(-.095, -.03, q.y)); thin += .22 * ss(-.075, -.095, q.y);
      // (a small pore on the back near its hind edge)
      alb *= 1. - .7 * ss(.0055, .0030, length(vec2f(q.x, st - .415))) * step(0., q.y) * near;
    } else if (id == 1) { alb = base * vec3f(1.2, 1.14, 1.05) * (.7 + .4 * t2); occ *= .55; }
    else { thin = .16; }
    N = cbLean(ns, cbVn(q * vec3f(55., 55., 30.) + s * 9.).yzw * (.10 * near) + cbVn(q * 16. + s * 3.).yzw * .05);
  } else if (id <= 6) {
    alb *= mix(1., 1.3, f32(id == 6)); thin = select(.20, .60, id == 6); gl = .12;
    // (a stiff rib along both edges of a blade, and the raised middle of the telson)
    N = cbLean(ns, cbVn(q * 60. + s * 9.).yzw * (.10 * near)); occ *= mix(.6, 1., ss(.832, .87, st));
  } else if (id == 7) {
    alb = vec3f(.022, .017, .012) * (1. + .5 * t3); gl = .9; thin = 0.;
  } else if (id >= 20 && id < 36) {
    // the legs: paler at the joints, darker in the middle of a piece
    alb *= mix(.76, .54, ss(.3, .7, t1)); thin = .14; occ = mix(.56, .84, sat(ss(-.045, -.10, q.y) + ss(.06, .12, abs(q.x))));
  } else if (id >= 40) { alb *= .95; thin = .34; occ = .55; }
  else { alb *= mix(.82, 1.05, f32(id == 11)); thin = select(.18, .40, id == 11); }
  var col = cbLit(i.wp, N, ns, alb, occ, gl);
  let L = g.sun.xyz; let E = sunE(i.wp.y, z) * shadow9(i.wp + ns * .02); let V = normalize(g.cam.xyz - i.wp); let au = amb(i.wp, vec3f(0., 1., 0.), 1., z);
  // the light that comes through what is thin, and the bright water above on the wet back
  col += E * alb * vec3f(1.1, .92, .70) * (thin * occ * (.10 + .75 * sat(0. - dot(ns, L)) + .7 * pow(sat(0. - dot(V, L)), 3.)));
  let R = reflect(0. - V, N); col += (au + E * .12) * (pow(sat(R.y), 4.) * (.03 + .22 * pow(1. - sat(dot(N, V)), 4.)) * occ * ss(.05, .15, gl));
  return fin(fog(col, i.wp, z));
}
// Its shade on the mud, laid over it with a soft edge: narrow and dark where it stands, wider and fainter under one that
// swims, and there only where the sun comes through the crowns
@vertex fn vsBeloShade(i: VI) -> VO {
  var o: VO; o.cp = vec4f(0., 0., -1., 1.);
  // (none of a swarm whose middle is far: nothing more is worked out for those)
  let at = floor(i.a.x / 1024.); let b0 = i.a.x - at * 1024.; let u = at + sign(i.b.y) * (g.cam.w * round(abs(i.b.y) / i.a.z * 4096.) / 4096.); let w0 = u - i.a.y * floor(u / i.a.y); let j = min(floor(w0), i.a.y - 1.);
  if (distance(seaPathF(i32(b0 + j), w0 - j).p.xz, g.cam.xz) > 9.) { return o; }
  let m = beMove(i.a, i.b, g.cam.w); let sz = i.b.z; let T = m.T; let S = vec3f(T.z, 0., 0. - T.x); let f = cbFloor(m.p.xz); let h = max(m.p.y - f - .137 * sz, 0.); let dist = distance(m.p, g.cam.xyz);
  if (dist > 7. || h > .85) { return o; }
  let gr = 1. + h * 2.2; let off = (0. - g.sun.xz) / g.sun.y * (h + .10 * sz); let r = (S.xz * (i.p.x * .15 * gr) + T.xz * (i.p.z * (.36 + .06 * gr) + .02)) * sz; let P = m.p.xz + off + r;
  o.wp = vec3f(P.x, cbFloor(P) + .0022 + .0010 * dist, P.y); o.op = i.p; o.n = vec3f(0., 1., 0.); o.sd = i.b.x; let gap = cbGapS(P + g.sun.xz / g.sun.y * (0. - o.wp.y), g.cam.w);
  o.lt = mix(.80, .62 * gap / gr, ss(0., .12, h)) * ss(.85, .55, h) * ss(7., 5., dist) * exp(-.15 * dist);
  o.cp = g.vp * vec4f(o.wp, 1.);
  return o;
}
@fragment fn fsBeloShade(i: VO) -> @location(0) vec4f { let r = length(i.op.xz); return vec4f(0., 0., 0., i.lt * ss(1., .15, r)); }
`;
function meshBeloShade() { const m = new Mesh(), c = m.v(0, 0, 0, 0), r = []; for (let k = 0; k < 14; k++) r.push(m.v(sin(k / 14 * TAU), 0, cos(k / 14 * TAU), 0)); for (let k = 0; k < 14; k++) m.tri(c, r[k], r[(k + 1) % 14]); return m.build(); }

// ---------------------------------------------------------------- what it does, in JavaScript
// beSpot and beMove of the shader once more. beSpotJ: into BG at the place o (x, z, height over the mud, room)
const BG = new Float64Array(16), BM = new Float64Array(8), BHF = new Float32Array(1), BHU = new Uint32Array(BHF.buffer);
const beR = (k, s, c) => {
  BHF[0] = s; let h = Math.imul(k, 374761393) ^ (BHU[0] + Math.imul(c, 668265263) | 0);
  h = Math.imul(h ^ (h >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917); h ^= h >>> 16; return (h >>> 8) / 16777216;
};
const beMod = (a, b) => a - b * floor(a / b);
// how far along its swarm one with the seed s keeps
const beAlong = (s) => pow(seaH(s, 311.9), 0.62) * sin(TAU * seaH(s, 97.3));
const beFlipJ = (k, s) => (beR(k, s, 1) <= 0.11 ? 1 : 0);
const beSpotJ = (a, i, k, kI, o) => {
  const s = a[i + 4], sq = floor(a[i + 7]), gs = a[i + 7] - sq, at = floor(a[i] / 1024), n = a[i + 1], h = a[i + 2], dr = a[i + 5] < 0 ? -1 : 1, ph = seaH(s, 131.3), pI = round(abs(a[i + 5]) / h * 4096);
  const az = TAU * seaH(s, 97.3), q = pow(seaH(s, 311.9), 0.62); let x = 0.75 * q * cos(az), z = 1.35 * q * sin(az);
  x += 0.24 * sin(TAU * ((beMod(k * 40, kI) - ph * 40) / kI + seaH(gs, 5.3)) + 1.7 * z); z += 0.30 * sin(TAU * ((beMod(k * 28, kI) - ph * 28) / kI + seaH(gs, 9.7)) + 1.4 * x);
  x += 0.34 * (beR(k, s, 2) - 0.5); z += 0.5 * (beR(k, s, 3) - 0.5) - 0.5 * (beFlipJ(k - 1, s) + 0.66 * beFlipJ(k - 2, s) + 0.33 * beFlipJ(k - 3, s));
  const N = floor(k * pI / kI), sm = dr * ((k * pI - N * kI - ph * pI) / kI + z / h), fs = floor(sm), f = sm - fs, e = 1 - f, j = (a[i] - at * 1024 + beMod(at + dr * N + fs, n)) * 4, P = SEA_P;
  const w0 = e * e * e / 6, w2 = (3 * (f + f * f - f * f * f) + 1) / 6, w3 = f * f * f / 6, v0 = -e * e, v2 = 2 * f + 1 - 3 * f * f, v3 = f * f, Bx = P[j + 4], By = P[j + 5], Bz = P[j + 6], Bw = P[j + 7];
  const Ax = P[j] - Bx, Az = P[j + 2] - Bz, Cx = P[j + 8] - Bx, Cz = P[j + 10] - Bz, Dx = P[j + 12] - Bx, Dz = P[j + 14] - Bz, lx = v0 * Ax + v2 * Cx + v3 * Dx, lz = v0 * Az + v2 * Cz + v3 * Dz, l = dr / sqrt(lx * lx + lz * lz);
  let v = By + w0 * (P[j + 1] - By) + w2 * (P[j + 9] - By) + w3 * (P[j + 13] - By); const rm = Bw + w0 * (P[j + 3] - Bw) + w2 * (P[j + 11] - Bw) + w3 * (P[j + 15] - Bw), hh = beR(k, s, 4), low = floor(sq / 36) + 1.1 * hh, mud = v < 0.05, w = mud && beR(k, s, 8) < 0.34 ? 12 : 6, W = w * 6, m0 = sq % w * 6, m1 = floor(sq / w) % w * 6;
  const dx = w0 * Ax + w2 * Cx + w3 * Dx + lz * l * x * rm, dz = w0 * Az + w2 * Cz + w3 * Dz - lx * l * x * rm;
  BG[o] = (round((round(Bx * 100) - m0 + dx * 100) / W) * W + m0) * 0.01 + 0.018 * (hh - 0.5); BG[o + 1] = (round((round(Bz * 100) - m1 + dz * 100) / W) * W + m1) * 0.01 + 0.018 * (beR(k, s, 5) - 0.5);
  if (w === 6) v = mud ? 0.16 + 0.14 * low : v * (0.80 + 0.2 * low); BG[o + 2] = v; BG[o + 3] = rm;
};
const beArcJ = (w, L) => { const h = sqrt(L * L + w * w); return 0.5 * (w * h + L * L * Math.asinh(w / L)); };
const beRampJ = (x) => (x <= 0 ? 0 : x < 1 ? x * x * x - 0.5 * x * x * x * x : x - 0.5), beSJ = (x) => { const u = x < 0 ? 0 : x > 1 ? 1 : x; return u * u * (3 - 2 * u); };
// (bePlace: only where it is, GK[0..2], for beWhere, which asks that of every animal near the camera in every frame)
let bePlace = 0;
const beMove = (a, i) => {
  const t = GK[60], s = a[i + 4], sz = a[i + 6], kI = 450 + seaHN(s, 57.1, 370), kc = kI / 4096, c0 = t * kc + seaH(s, 131.3), k = floor(c0), x = c0 - k, Tk = 1 / kc;
  beSpotJ(a, i, k, kI, 0); beSpotJ(a, i, k + 1, kI, 4); if (!bePlace) beSpotJ(a, i, k - 1, kI, 8); const fl = beFlipJ(k, s), fm = beFlipJ(k - 1, s);
  const Dx = BG[4] - BG[0], Dz = BG[5] - BG[1], L = max(sqrt(Dx * Dx + Dz * Dz), 0.002), Mx = BG[0] - BG[8], Mz = BG[1] - BG[9], h1 = beR(k, s, 6), h2 = beR(k, s, 7), hb = beR(k - 1, s, 7);
  const hs = 0.137 * sz - 0.0022, y0 = cbFloor(BG[0], BG[1]) + BG[2] + hs, y1 = cbFloor(BG[4], BG[5]) + BG[6] + hs, room = max(-max(y0, y1) - 0.25, 0.02), hm = min(min(fl ? 0.16 : 0.10 + 0.70 * h2 * h2, 1.1 * L + 0.04), room);
  const wa = clamp(0.22 + 0.08 * h1 + 0.32 * L + 0.35 * hm, 0.30, 0.84), y = x / wa, I = (0.10 * beRampJ(y / 0.10) - 0.22 * beRampJ((y - 0.78) / 0.22)) / 0.84, z = I < 0 ? 0 : I > 1 ? 1 : I, n = 2 + floor(Math.fround(seaH(s, 41.3) * 2.99)), tau = x * Tk / 0.22;
  const q = fl ? 1 - (1 + tau) * exp(-tau) : z - 0.60 / (TAU * n) * sin(TAU * n * z), dz = beSJ(y / 0.10) * (1 - beSJ((y - 0.78) / 0.22)) / (0.84 * wa * Tk), dq = fl ? tau * exp(-tau) / 0.22 : dz * (1 - 0.60 * cos(TAU * n * z));
  const bw = 0.30 * (h2 - 0.5) * L * BG[3], e = q * (1 - q);
  GK[0] = BG[0] + Dx * q + Dz / L * 4 * bw * e; GK[1] = y0 + (y1 - y0) * q + 4 * hm * e; GK[2] = BG[1] + Dz * q - Dx / L * 4 * bw * e; if (bePlace) return;
  const m0 = -1.2 * (hb - 0.5) * BG[11], m1 = 1.2 * (h2 - 0.5) * BG[3] * (1 - 2 * q), g0 = atan2(Mx + Mz * m0, Mz - Mx * m0) + fm * PI, ma = 1.2 * (h2 - 0.5) * BG[3], gr = atan2(Dx + Dz * ma, Dz - Dx * ma), ga = gr + fl * PI, gb = atan2(Dx + Dz * m1, Dz - Dx * m1) - gr, dg = ga - g0 - TAU * round((ga - g0) / TAU) + gb - TAU * round(gb / TAU), gg = g0 + dg * seaQ(y / (fl ? 0.12 : 0.30));
  GK[3] = sin(gg); GK[4] = 0; GK[5] = cos(gg);
  const dy = y1 - y0, w = dy + 4 * hm * (1 - 2 * q), rA = 4 * sqrt(bw * bw + hm * hm), cc = 4 * hm * dy / rA, Gl = sqrt(L * L + dy * dy - cc * cc), wq = rA * (1 - 2 * q) + cc, S = (beArcJ(rA + cc, Gl) - beArcJ(wq, Gl)) / (2 * rA), st = sz * (0.29 + 0.08 * seaH(s, 20.3));
  const hov = beSJ((BG[2] + (BG[6] - BG[2]) * q - 0.04) / 0.10), rest = clamp((x - wa) / (1 - wa), 0, 1), vr = sqrt(Gl * Gl + wq * wq) * dq, bc = rest > 0 ? (1 - wa) * Tk * 2.6 * rest : S / st, bp = TAU * seaFr(bc);
  const amp = max((1 - fl) * beSJ(vr / 0.09), 0.42 * hov * beSJ(rest * 6) * beSJ((1 - rest) * 6)), mo = beSJ((BG[2] + (BG[6] - BG[2]) * q + 4 * hm * e) / (0.42 * sz)), tf = x * Tk;
  GK[6] = 0; GK[7] = vr; GK[8] = bp; GK[9] = amp; GK[10] = mo; GK[11] = clamp(w / max(L, 0.05), -1.2, 1.2) * 0.30 * mo * (1 - 1.6 * fl) * beSJ(y * 8) * beSJ((1 - y) * 8);
  GK[12] = 0.27 + (0.20 - 0.27) * mo + 0.05 * sin(bp) * amp + fl * 2.1 * beSJ(tf / 0.07) * (1 - beSJ((tf - 0.10) / 0.34)); GK[14] = S;
  const qy = seaQ(y / 0.35), hs1 = hov * mo * (1 - 0.75 * beSJ(vr / 0.25)); GK[13] = 1.1 * (mix(beR(k - 1, s, 9), beR(k, s, 9), qy) - 0.5) * mo;
  GK[11] += (mix(beR(k - 1, s, 10), beR(k, s, 10), qy) * 0.85 - 0.12) * hs1; GK[12] += mix(beR(k - 1, s, 11), beR(k, s, 11), qy) * 1.05 * hs1;
  GK[16] = c0; GK[17] = (x >= wa) + (y >= 0.10) + (y >= 0.78); GK[18] = bc; GK[19] = fl ? (tf >= 0.07) + (tf >= 0.10) + (tf >= 0.44) : 0; GK[20] = (rest > 0) + (rest >= 1 / 6) + (rest >= 5 / 6);
  BM[0] = fl; BM[1] = rest; BM[2] = y; BM[3] = L; BM[4] = st; BM[5] = hm;
};
// For the checks: tools/motion.mjs (see there for what each part means). It has no round to swim: ten minutes stand for one
const beQa = {
  fn: 'beMove', list: () => seaPick(BELO.data, BELO.data.length / 8, 97), js: seaQaJs(beMove),
  clocks: ['a turn ends and the next begins', 'a turn: it is in its stride, slows down, stands', 'a beat of its paddles ends', 'a flick of its tail: curled, let go, straight', 'treading water: begins, is in full swing, ends'],
  plain: () => !BM[0] && BM[2] > 0.12 && BM[2] < 0.76, round: () => 600, len: () => 1e9, cruise: () => 0.12, stride: (a, i) => a[i + 6] * (0.29 + 0.08 * seaH(a[i + 4], 20.3)),
  tail: 0.08, tailDeg: 33, jaw: 0.27, jawDeg: 60, fin: 0.4, keep: { depth: [0.2, 8], beat: 0.15 },
};
// For the pictures of tools/turntable.mjs --qa (its list holds swarms). beOf: one animal of the swarm at i, a large one.
// beOne: it as a line of the zoo from its tail to its nose, gives its length. beNext: the scene time at or after T at
// which its next bow begins that is longer than 0.3 m and no flick. beSwarmAt: the middle of the swarm at the scene
// time T, the way it goes, how many metres it spans
const beOf = (a, i) => { const d = BELO.data; let b = 0, z = 0; for (let j = 0; j < d.length; j += 8) if (d[j] === a[i] && d[j + 6] > z) { z = d[j + 6]; b = j; } return b; };
const beOne = (a, i) => {
  const d = BELO.data, j = beOf(a, i), z = d[j + 6]; GK[60] = F[TIME]; beMove(d, j);
  ZP[0] = GK[0] - 0.5 * z * GK[3]; ZP[1] = GK[1]; ZP[2] = GK[2] - 0.5 * z * GK[5]; ZP[3] = z * GK[3]; ZP[4] = 0; ZP[5] = z * GK[5]; ZP[7] = 0.3 * z; return z;
};
const beNext = (a, i, T) => { const d = BELO.data, j = beOf(a, i); for (let t = T; t < T + 200; t += 0.1) { GK[60] = t; beMove(d, j); if (BM[2] < 0.05 && BM[3] > 0.3 && !BM[0]) return t; } return T; };
const beSwarmAt = (a, i, T, o) => { const s = F[TIME]; F[TIME] = T; beMid(a, i); F[TIME] = s; const l = sqrt(SK[3] * SK[3] + SK[5] * SK[5]) * (a[i + 5] < 0 ? -1 : 1); o[0] = ZP[0]; o[1] = ZP[1]; o[2] = ZP[2]; o[3] = SK[3] / l; o[4] = 0; o[5] = SK[5] / l; o[6] = 3.2; };

// ---------------------------------------------------------------- zoo
// A swarm: the middle of it on its path, a line of a metre and a half along the path there. Runs every frame, allocates nothing
const beMid = (a, i) => {
  const at = floor(a[i] / 1024), pn = a[i + 1], h = a[i + 2], dr = a[i + 5] < 0 ? -1 : 1, u = at + dr * F[TIME] * round(abs(a[i + 5]) / h * 4096) / 4096;
  SK[9] = u - pn * floor(u / pn); seaAt(a[i] - at * 1024, pn); ZP[0] = SK[0]; ZP[2] = SK[2]; ZP[1] = cbFloor(ZP[0], ZP[2]) + SK[1] + 0.16;
};
const zooBelotelson = (a, i) => {
  beMid(a, i); const k = 1.5 / sqrt(SK[3] * SK[3] + SK[5] * SK[5]), dx = SK[3] * k, dz = SK[5] * k;
  // (both ends as high over the ground as its middle: on a bank a swarm lies along the slope)
  const h = ZP[1] - cbFloor(ZP[0], ZP[2]); ZP[0] -= dx / 2; ZP[2] -= dz / 2; ZP[1] = cbFloor(ZP[0], ZP[2]) + h; ZP[3] = dx; ZP[4] = cbFloor(ZP[0] + dx, ZP[2] + dz) + h - ZP[1]; ZP[5] = dz; ZP[7] = 0.55;
};
// where an animal is, for the engine's choice between its two meshes: the middle of its swarm, and its own place where the
// swarm is near enough for that to matter
const BW = new Float64Array(6);
const beWhere = (d, o) => {
  if (BW[0] !== d[o] || BW[1] !== F[TIME]) { beMid(d, o); BW[0] = d[o]; BW[1] = F[TIME]; BW[2] = ZP[0]; BW[3] = ZP[1]; BW[4] = ZP[2]; const x = ZP[0] - F[CX], y = ZP[1] - F[CY], z = ZP[2] - F[CZ]; BW[5] = x * x + y * y + z * z; }
  if (BW[5] < 19) { GK[60] = F[TIME]; bePlace = 1; beMove(d, o); bePlace = 0; ZP[0] = GK[0]; ZP[1] = GK[1]; ZP[2] = GK[2]; return; }
  ZP[0] = BW[2]; ZP[1] = BW[3]; ZP[2] = BW[4];
};
// (its reach 0.15 from its middle, and 3 m, the fourth number of an instance, from the middle of its swarm)
const BELO = kind({ id: 'belotelson', mesh: () => meshBelotelson(), lod: () => meshBelotelson(1), lodFrom: 1.2, far: 9, wide: 0.15, where: beWhere, wgsl: S_SEA + S_BELO, vs: 'vsBelo', fs: 'fsBelo' });
const BESHADE = kind({ glass: 1, mesh: meshBeloShade, vs: 'vsBeloShade', fs: 'fsBeloShade' });
