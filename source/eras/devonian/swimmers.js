// ============================================================================
// devonian: what the animals of this era share
// ============================================================================
// The pieces their meshes are made of, the shader code they share (S_SEA: giving way to the viewer, the light on a
// skin) and what their zoo places share. Each animal has a file of its own: swimmers_<name>.js. All life is in open
// water: there is no ground formula and no wall.
// Each mesh is modelled around the origin, nose at +z, y up, and is one unit long: the instance says how large the
// animal is in the world. aux, the fourth number of a vertex, tells the shaders which part of the animal a vertex
// belongs to.

// ---------------------------------------------------------------- pieces the meshes are made of
// A body from sections [z, half width, half height, height of its middle], rounded off between them and closed with
// a point at both ends. NS rings per section, M points around each, shape(a) the outline of a ring
function loft(m, K, NS, M, aux = 0, shape = (a) => [cos(a), sin(a)]) {
  const cr = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u), rings = [];
  for (let j = 0; j <= (K.length - 1) * NS; j++) {
    const i = min(floor(j / NS), K.length - 2), u = j / NS - i, k = (o) => K[clamp(i + o, 0, K.length - 1)];
    const [z, w, h, yc] = [0, 1, 2, 3].map((q) => cr(k(-1)[q], k(0)[q], k(1)[q], k(2)[q], u)), ring = [];
    for (let s = 0; s < M; s++) { const [x, y] = shape(s / M * TAU); ring.push(m.v(max(w, 0.002) * x, yc + max(h, 0.002) * y, z, aux)); }
    rings.push(ring);
  }
  for (let j = 0; j < rings.length - 1; j++) for (let s = 0; s < M; s++) { const s2 = (s + 1) % M; m.quad(rings[j][s], rings[j][s2], rings[j + 1][s2], rings[j + 1][s]); }
  const A = K[0], B = K[K.length - 1], e0 = m.v(0, A[3], A[0] - 0.003, aux), e1 = m.v(0, B[3], B[0] + 0.003, aux), last = rings[rings.length - 1];
  for (let s = 0; s < M; s++) { const s2 = (s + 1) % M; m.tri(rings[0][s2], rings[0][s], e0); m.tri(last[s], last[s2], e1); }
}
// how wide such a body is at z (its half width)
const wideAt = (K, z) => { let i = 0; while (i < K.length - 2 && K[i + 1][0] < z) i++; return mix(K[i][1], K[i + 1][1], clamp((z - K[i][0]) / (K[i + 1][0] - K[i][0]), 0, 1)); };
// a ball at c: r is its radius, or its three half axes
function ball(m, c, r, aux, N = 8, R = 5) {
  const [rx, ry, rz] = r.length ? r : [r, r, r], rings = [];
  for (let k = 1; k < R; k++) { const a = k / R * PI, ring = []; for (let s = 0; s < N; s++) { const b = s / N * TAU; ring.push(m.v(c[0] + rx * sin(a) * cos(b), c[1] + ry * cos(a), c[2] + rz * sin(a) * sin(b), aux)); } rings.push(ring); }
  for (let k = 0; k < rings.length - 1; k++) for (let s = 0; s < N; s++) { const s2 = (s + 1) % N; m.quad(rings[k][s], rings[k][s2], rings[k + 1][s2], rings[k + 1][s]); }
  const top = m.v(c[0], c[1] + ry, c[2], aux), bot = m.v(c[0], c[1] - ry, c[2], aux), last = rings[rings.length - 1];
  for (let s = 0; s < N; s++) { const s2 = (s + 1) % N; m.tri(rings[0][s2], rings[0][s], top); m.tri(last[s], last[s2], bot); }
}
// a flat blade from root out along d, len long. wide(s) is how far it reaches to either side along c at s (0 at
// the root, 1 at the tip), aux(s) what its vertices carry there
function blade(m, root, d, c, len, wide, aux, NS = 4) {
  const rows = [];
  for (let k = 0; k <= NS; k++) {
    const s = k / NS, w = wide(s), row = [];
    for (const e of [-1, 0, 1]) row.push(m.v(root[0] + d[0] * s * len + c[0] * e * w, root[1] + d[1] * s * len + c[1] * e * w, root[2] + d[2] * s * len + c[2] * e * w, aux(s)));
    rows.push(row);
  }
  for (let k = 0; k < NS; k++) for (let e = 0; e < 2; e++) m.quad(rows[k][e], rows[k][e + 1], rows[k + 1][e + 1], rows[k + 1][e]);
}
// a smooth line through the points P (Catmull-Rom), as n + 1 points
const curve = (P, n) => Array.from({ length: n + 1 }, (_, j) => {
  const s = j / n * (P.length - 1), i = min(floor(s), P.length - 2), u = s - i, k = (o) => P[clamp(i + o, 0, P.length - 1)];
  return [0, 1, 2].map((q) => 0.5 * (2 * k(0)[q] + (k(1)[q] - k(-1)[q]) * u + (2 * k(-1)[q] - 5 * k(0)[q] + 4 * k(1)[q] - k(2)[q]) * u * u + (3 * k(0)[q] - k(-1)[q] - 3 * k(1)[q] + k(2)[q]) * u * u * u));
});
// the outline of a lobe: widest near its root, and either round at its tip or blunt
const lobe = (w) => (s) => w * pow(max(1 - pow(s, 2.2), 0), 0.6), paddle = (w) => (s) => w * (1 - 0.6 * s * s * s);
// A surface from rows of points: a shield, a shell, anything that is not a tube
function sheet(m, rows, flip) {
  for (let j = 0; j < rows.length - 1; j++) for (let c = 0; c < rows[j].length - 1; c++) { const a = rows[flip ? j + 1 : j], b = rows[flip ? j : j + 1]; m.quad(a[c], b[c], b[c + 1], a[c + 1]); }
}
// A flap, fin or plate with a thickness: like blade(), but with an upper side, an under side and round edges
function slab(m, root, d, c, u, len, wide, thick, aux, NS = 5) {
  const rings = [], O = [[1, 0], [0.55, 1], [-0.55, 1], [-1, 0], [-0.55, -1], [0.55, -1]];
  for (let k = 0; k <= NS; k++) {
    const s = k / NS, w = max(wide(s), 1e-4), t = thick(s), ring = [];
    for (const [e, f] of O) ring.push(m.v(root[0] + d[0] * s * len + c[0] * e * w + u[0] * f * t, root[1] + d[1] * s * len + c[1] * e * w + u[1] * f * t, root[2] + d[2] * s * len + c[2] * e * w + u[2] * f * t, aux(s)));
    rings.push(ring);
  }
  for (let k = 0; k < NS; k++) for (let e = 0; e < 6; e++) m.quad(rings[k][e], rings[k][(e + 1) % 6], rings[k + 1][(e + 1) % 6], rings[k + 1][e]);
  for (const r of [rings[0], rings[NS]]) { m.quad(r[0], r[1], r[2], r[3]); m.quad(r[0], r[3], r[4], r[5]); }
}

// ---------------------------------------------------------------- where the sharks swim (qa/devonian.md, section S)
// Long closed paths that wander through the sea, made as the paths of the two giants (titanWay in the file of the
// Titanichthys): a ring of waypoints, the smooth curve they span, and points at equal steps along that curve. Those
// points are the path as it is swum: the control points of a uniform cubic B-spline, so place, heading and bend
// never jump, and a metre swum is a metre along it. Three paths for each kind (the sharks, and since section K the
// schools, swarms and groups of the three small kinds), all in one table: the shaders have
// it as SEA_P (in S_SEA below), the zoo reads the same numbers (seaAt).
// seed, and what the path is like. K: how many waypoints; loops: how often round its middle (cx, cz); turn: 1 or
// -1, the way round; rA, rB: how far out the round far out and the one nearer in are (one loop: rA); oval: how far
// from round; wob: by how many metres a waypoint strays in or out; jit: and how far along (in steps); corner: above
// 0 the waypoints are the corners of a polygon, each rounded to about this radius, with straight legs between;
// y0, a1, a2, w2: its depth is y0 with one long wave a round (a1 metres) and a shorter one (a2 metres, w2 a round);
// step: the metres between two points of the table
const seaWay = (seed, { K, loops = 1, turn = 1, cx = 0, cz = 0, rA, rB = rA, oval = 0, wob = 0, jit = 0.5, corner = 0, y0, a1, a2, w2 = 3, step }) => {
  const rn = (k) => ihash(seed, k, 191), dir = (a, b) => { const x = b[0] - a[0], z = b[1] - a[1], l = hypot(x, z); return [x / l, z / l, l]; };
  const b0 = TAU * rn(104), p2 = TAU * rn(101);
  let W = [];
  for (let k = 0; k < K; k++) {
    const b = b0 + turn * loops * TAU * (k + jit * (rn(k) - 0.5)) / K, e = loops > 1 ? 0.5 - 0.5 * cos(TAU * k / K) : 0;
    const r = (rA + (rB - rA) * e) * (1 + oval * (1 - e) * cos(2 * b + p2)) + wob * 2 * (rn(k + 30) - 0.5);
    W.push([cx + r * cos(b), cz + r * sin(b)]);
  }
  // corners: a point on each side of a corner, as far away as gives the bend about the radius `corner` there
  // (2 R tan(t / 2) / cos(t / 2) for a corner that turns by t, as dunkWay has it), and never more than 0.4 of a leg:
  // so the four points from one corner to the next lie in a line, and the path between them is straight
  if (corner) W = W.flatMap((p, k) => {
    const i = dir(W[(k + K - 1) % K], p), o = dir(p, W[(k + 1) % K]), t = Math.acos(clamp(i[0] * o[0] + i[1] * o[1], -1, 1));
    const a = min(2 * corner * Math.tan(t / 2) / cos(t / 2), 0.4 * min(i[2], o[2]));
    return [[p[0] - i[0] * a, p[1] - i[1] * a], p, [p[0] + o[0] * a, p[1] + o[1] * a]];
  });
  K = W.length;
  // its depth, by the way along the corners: one long wave and a shorter one
  const cum = [0]; for (let k = 0; k < K; k++) cum.push(cum[k] + dir(W[k], W[(k + 1) % K])[2]);
  const p1 = TAU * rn(97), p3 = TAU * rn(98);
  W = W.map((p, k) => { const q = TAU * cum[k] / cum[K]; return [p[0], y0 + a1 * sin(q + p1) + a2 * sin(w2 * q + p3), p[1]]; });
  // the smooth closed curve these span (a uniform cubic B-spline), in small steps, each with the length up to it
  const D = [], M = 48; let L = 0;
  for (let k = 0; k <= K * M; k++) {
    const f = k % M / M, g = 1 - f, w = [g * g * g / 6, (3 * f * f * f - 6 * f * f + 4) / 6, (3 * (f + f * f - f * f * f) + 1) / 6, f * f * f / 6], p = [0, 0, 0];
    for (let c = 0; c < 4; c++) for (let e = 0; e < 3; e++) p[e] += w[c] * W[(floor(k / M) + c) % K][e];
    if (k) L += hypot(p[0] - D[k - 1][0], p[1] - D[k - 1][1], p[2] - D[k - 1][2]);
    D.push([p[0], p[1], p[2], L]);
  }
  // points at equal steps along it, rounded to the centimetre: the path. The first three once more at its end, so
  // that the last piece needs no wrapping
  const n = round(L / step), h = L / n, P = [];
  for (let k = 0, j = 0; k < n + 3; k++) {
    const d = (k % n) * h; if (k === n) j = 0; while (D[j + 1][3] < d) j++;
    const u = (d - D[j][3]) / (D[j + 1][3] - D[j][3]);
    for (let e = 0; e < 3; e++) P.push(round((D[j][e] + (D[j + 1][e] - D[j][e]) * u) * 100) / 100);
  }
  return { P, n, h };
};
// The paths (all numbers are estimates: how these animals moved is in no fossil). Every seed was searched for:
// with it the path keeps the length, the depths, the bends and the slopes that section S asks for its kind, stays
// within 120 m of the middle, and keeps off the six test poses and the flight path. node tools/motion.mjs devonian
// prints what each path is like; after a change here, to the poses or to the flight path, look again, and at
// node tools/ways.mjs devonian.
// Cladoselache, the fast one of the open water: one wide round each, its middle off the middle of the sea, so that
// it comes past the middle and reaches far out. 5 to 25 m deep, no bend tighter than 30 m (its group swims up to
// 3.6 m beside the path: on a wide bend the animals on the inside lose little speed against those on the outside).
// Ctenacanthus, the loner: a polygon with long straight legs and wide corners, 8 to 30 m deep.
// Stethacanthus, the slow one: twice round a middle of its own, far out and nearer in, winding, 10 to 28 m deep.
// Of each path: o, where its points begin in SEA_P; n, how many they are; h, the metres from one to the next
const SEA_WAYS = {
  cladoselache: [
    seaWay(5036, { K: 8, cx: 34, cz: 12, rA: 64, oval: 0.10, wob: 7, y0: -15, a1: 7.3, a2: 3.2, step: 4 }),
    seaWay(2999, { K: 8, cx: -30, cz: 24, rA: 62, oval: 0.10, wob: 7, turn: -1, y0: -15, a1: 7.3, a2: 3.2, step: 4 }),
    seaWay(3223, { K: 8, cx: -6, cz: -38, rA: 66, oval: 0.10, wob: 7, y0: -15, a1: 7.3, a2: 3.2, step: 4 }),
  ],
  ctenacanthus: [
    seaWay(4204, { K: 5, cx: 12, cz: -18, rA: 62, wob: 9, jit: 0.4, corner: 13, y0: -19, a1: 7.2, a2: 3.0, step: 3.5 }),
    seaWay(2211, { K: 4, cx: -22, cz: 6, rA: 60, wob: 9, jit: 0.4, corner: 13, turn: -1, y0: -19, a1: 7.2, a2: 3.0, step: 3.5 }),
    seaWay(3826, { K: 5, cx: 16, cz: 26, rA: 58, wob: 9, jit: 0.4, corner: 13, y0: -19, a1: 7.2, a2: 3.0, step: 3.5 }),
  ],
  stethacanthus: [
    seaWay(3010, { K: 13, loops: 2, cx: 24, cz: 20, rA: 28, rB: 12, oval: 0.14, wob: 4, y0: -19, a1: 5.8, a2: 1.7, w2: 2, step: 2.5 }),
    seaWay(4034, { K: 12, loops: 2, cx: -30, cz: -8, rA: 27, rB: 12, oval: 0.14, wob: 4, turn: -1, y0: -19, a1: 5.8, a2: 1.7, w2: 2, step: 2.5 }),
    seaWay(2467, { K: 13, loops: 2, cx: 6, cz: -34, rA: 28, rB: 13, oval: 0.14, wob: 4, y0: -19, a1: 5.8, a2: 1.7, w2: 2, step: 2.5 }),
  ],
  // The groups of the upper sea (qa/devonian.md, section K): three paths for each kind, which its schools, swarms and
  // groups share. Each seed was searched for as those above, and for this too: the line stays 2 m and the whole group
  // half a metre from where any floating log ever is (its ring, its bob, what hangs from it), so no path is shallower
  // than about 4 m. Kentuckia: 270 to 320 m, no bend tighter than 30 m (a school is up to 6 m long). Concavicaris:
  // short rounds of about 160 m for swarms that drift slowly. Goniatite: with a short wave of a few metres in its
  // depth, four to six times a round: a group rises and sinks by that over minutes
  kentuckia: [
    seaWay(7514, { K: 8, cx: 27, cz: -19, rA: 57, oval: 0.08, wob: 4.7, jit: 0.3, y0: -10.6, a1: 4.8, a2: 2.9, w2: 2, step: 3 }),
    seaWay(7303, { K: 8, cx: -37, cz: 41, rA: 47, oval: 0.06, wob: 2.2, jit: 0.3, y0: -10.6, a1: 4, a2: 2.7, w2: 2, step: 3 }),
    seaWay(8235, { K: 8, cx: -41, cz: -9, rA: 56, oval: 0.04, wob: 2.1, jit: 0.3, turn: -1, y0: -12.1, a1: 4.7, a2: 2.9, w2: 2, step: 3 }),
  ],
  concavicaris: [
    seaWay(3894, { K: 7, cx: 28, cz: 16, rA: 29, oval: 0.08, wob: 2.5, jit: 0.4, y0: -12.4, a1: 3.9, a2: 1.3, w2: 3, step: 2.5 }),
    seaWay(8913, { K: 7, cx: -33, cz: 9, rA: 29, oval: 0.11, wob: 3.9, jit: 0.4, turn: -1, y0: -12.4, a1: 3.8, a2: 1.1, w2: 2, step: 2.5 }),
    seaWay(5180, { K: 7, cx: 35, cz: -35, rA: 29, oval: 0.19, wob: 2.6, jit: 0.4, turn: -1, y0: -10.7, a1: 2.3, a2: 2.3, w2: 2, step: 2.5 }),
  ],
  goniatite: [
    seaWay(4225, { K: 8, cx: -37, cz: 28, rA: 41, oval: 0.14, wob: 6.1, jit: 0.4, turn: -1, y0: -10.8, a1: 3.4, a2: 2.8, w2: 6, step: 2.5 }),
    seaWay(5571, { K: 8, cx: 10, cz: 5, rA: 42, oval: 0.13, wob: 4, jit: 0.4, y0: -12.3, a1: 3.1, a2: 2.9, w2: 4, step: 2.5 }),
    seaWay(6353, { K: 8, cx: 10, cz: -39, rA: 35, oval: 0.1, wob: 4.6, jit: 0.4, turn: -1, y0: -12.4, a1: 2, a2: 2.3, w2: 6, step: 2.5 }),
  ],
};
const SEA_P = new Float32Array(Object.values(SEA_WAYS).flat().flatMap((w) => w.P));
{ let o = 0; for (const w of Object.values(SEA_WAYS).flat()) { w.o = o; o += w.n + 3; } }
// What the motion of the sharks needs between calls (nothing in a frame allocates). 0 to 8: a path at a point, see
// seaAt. From 10 on: what one animal is doing at a moment (its clocks, its place, its pose), see the Move of each kind
const SK = new Float64Array(64);
// The path that begins at o in SEA_P and has n points, at SK[9] (0 to n, in points): its place into SK[0..2], the
// way it goes there (by SK[9]) into SK[3..5] and how it bends (twice by SK[9]) into SK[6..8]. seaPath of the shaders
const seaAt = (o, n) => {
  let k = floor(SK[9]); if (k > n - 1) k = n - 1; if (k < 0) k = 0;
  const f = SK[9] - k, e = 1 - f, j = (o + k) * 3, P = SEA_P;
  const b0 = e * e * e / 6, b1 = (3 * f * f * f - 6 * f * f + 4) / 6, b2 = (3 * (f + f * f - f * f * f) + 1) / 6, b3 = f * f * f / 6;
  const d0 = -e * e / 2, d1 = (3 * f * f - 4 * f) / 2, d2 = (2 * f + 1 - 3 * f * f) / 2, d3 = f * f / 2;
  for (let q = 0; q < 3; q++) {
    const A = P[j + q], B = P[j + 3 + q], C = P[j + 6 + q], D = P[j + 9 + q];
    SK[q] = b0 * A + b1 * B + b2 * C + b3 * D; SK[3 + q] = d0 * A + d1 * B + d2 * C + d3 * D; SK[6 + q] = e * A + (3 * f - 2) * B + (1 - 3 * f) * C + f * D;
  }
};
// What the clocks of the sharks are made of: the twins of seaScat, seaRamp, seaQ and its three, and seaCoast in S_SEA
// below (change one, change the other). seaFr: the part behind the point
const seaFr = (x) => x - floor(x);
// (seaTurns of the shader needs no twin: JavaScript counts with 16 digits, t * k loses nothing there. But the shader
// rounds k to a float before it multiplies, so the twins do too: Math.fround)
const seaScat = (k, s) => seaFr(0.618034 * k + 0.37 * sin(2.3 * k + 9 * s) + 3.1 * s);
const seaRamp = (x) => (x <= 0 ? 0 : x < 1 ? x * x * x - 0.5 * x * x * x * x : x - 0.5);
const seaQ = (x) => { x = clamp(x, 0, 1); return x * x * x * (10 + x * (6 * x - 15)); };
const seaQ1 = (x) => { x = clamp(x, 0, 1); return 30 * x * x * (1 - x) * (1 - x); };
const seaQ2 = (x) => { x = clamp(x, 0, 1); return 60 * x * (1 - x) * (1 - 2 * x); };
const seaQI = (x) => { x = clamp(x, 0, 1); const x5 = x * x * x * x * x; return 900 * x5 * (0.2 + x * (-2 / 3 + x * (6 / 7 + x * (-0.5 + x / 9)))); };
const seaCoast = (x, gd) => { const a = clamp(x / gd, 0, 1), u = clamp((x - gd) / 3.5, 0, 1); return a * a * (1 + u * u * (2 * u - 3) + u * (u - 1) * (u - 1) * 7 / gd); };
// the slope of ss(a, b, x) of the shaders (sstep here) by x
const seaS1 = (a, b, x) => { const u = (x - a) / (b - a); return u <= 0 || u >= 1 ? 0 : 6 * u * (1 - u) / (b - a); };
// What the groups of section K add (twins of seaH, seaQ0 and seaTurnH in S_SEA). seaH: a number from 0 to 1 from a
// seed, exactly as the shader gets it from fract(s * K): there the product is rounded to a float first. seaHN: a whole
// number from 0 to n - 1 from it (floor(seaH(s, K) * n) of the shader)
const seaH = (s, K) => { const p = Math.fround(s * Math.fround(K)); return p - floor(p); };
const seaHN = (s, K, n) => floor(Math.fround(seaH(s, K) * n));
const seaQ0 = (x) => { const u = clamp(x, 0, 1); return u * u * u * u * (2.5 + u * (u - 3)) + max(x - 1, 0); };
const seaTurnH = (x) => { const u = clamp(x, 0, 1), u4 = u * u * u * u; return 4 * u4 * (2.5 + u * (u - 3)) - 4 * u4 * u * u * u * (14.2857143 + u * (u * (38.3333333 + u * (3.2727273 * u - 18)) - 37.5)); };
// What the twins of these three kinds (kentMove, ccMove, gonMove in their files) write, for the scene time in GK[60]:
// 0..2 the middle of the animal, 3..5 the way it heads, 6 how sharply it turns, 7 how fast it is against its pace,
// 8 the phase of its beat, 9 how wide the beat is, 10 mouth or arms, 11 and 12 two angles of its pose, 13 its bank,
// 14 the metres it has beaten for, from 16 on its clocks, 40..42 the water it swims in (a swarm that drifts), 44..47
// the way its path goes there and how long its group is. seaQaJs: that, as tools/motion.mjs wants it (see there)
const GK = new Float64Array(64);
const seaQaJs = (move) => (a, i, t, o) => {
  GK[60] = t; move(a, i, 0);
  for (let q = 0; q < 6; q++) o[q] = GK[q];
  o[6] = GK[13]; o[7] = GK[8] / TAU; o[8] = GK[9]; o[9] = GK[10]; o[10] = GK[11]; o[11] = GK[12]; o[12] = GK[6]; o[13] = GK[14];
  for (let q = 0; q < 17; q++) o[14 + q] = GK[16 + q];
  o[40] = GK[40]; o[41] = GK[41]; o[42] = GK[42];
};
// The middle of a group on its path at the scene time GK[60], for the group (or the animal) at i of the list a: seaAt
// of it, into SK[0..8]
const seaMid = (a, i) => { seaAtG(a, i, 0); };
// seaPathG of the shaders: the path of the group at i of the list a, at the scene time GK[60], al metres ahead of its
// middle, into SK[0..8]. Gives how many points along it that is, counted from the scene time 0
const seaAtG = (a, i, al) => {
  const pn = a[i + 1], h = a[i + 2], u = (a[i + 5] < 0 ? -1 : 1) * (GK[60] * round(abs(a[i + 5]) / h * 4096) / 4096 + al / h) + a[i + 3];
  SK[9] = u - pn * floor(u / pn); seaAt(a[i] | 0, pn | 0);
  return u;
};
// tools/turntable.mjs --qa, the pictures of a group that does nothing but follow its path: where its middle is at the
// scene time T, the way its path goes there and how many metres it spans, into o
const seaGroupAt = (span) => (a, i, T, o) => {
  GK[60] = T; seaMid(a, i);
  const k = (a[i + 5] < 0 ? -1 : 1) / hypot(SK[3], SK[4], SK[5]);
  for (let q = 0; q < 3; q++) { o[q] = SK[q]; o[3 + q] = SK[3 + q] * k; } o[6] = span;
};
// ... and one animal of a group as a line of the zoo (from its tail to its nose, into ZP), at the scene time F[TIME]:
// the first of the group at i of the zoo's list, which has per animals. move: its twin. Gives its length
const seaOne = (move, kind, per) => (a, i) => {
  const d = kind.data, j = i * per, z = d[j + 6]; GK[60] = F[TIME]; move(d, j, 0);
  for (let q = 0; q < 3; q++) { ZP[q] = GK[q] - 0.5 * z * GK[3 + q]; ZP[3 + q] = z * GK[3 + q]; } ZP[7] = 0.5 * z;
  return z;
};
// every step-th of the first n animals of a kind (those that live), as a list of their own: the ones the checks follow
const seaPick = (d, n, step) => { const o = []; for (let j = 0; j < n; j += step) for (let q = 0; q < 8; q++) o.push(d[j * 8 + q]); return new Float32Array(o); };
// for tools/motion.mjs --map: every path of SEA_WAYS by its kind, as points [x, z, y], and the rings the floating
// logs drift on (WOOD in driftwood.js: x, z, the radius of the ring, half the length of the log)
const qaPaths = () => ({
  ways: Object.entries(SEA_WAYS).map(([name, ws]) => ({ name, ways: ws.map((w) => Array.from({ length: w.n }, (_, k) => [w.P[k * 3], w.P[k * 3 + 2], w.P[k * 3 + 1]])) })),
  rings: Array.from({ length: WOOD.data.length / 8 }, (_, k) => WOOD.data.subarray(k * 8, k * 8 + 8)).filter((d) => d[5] !== 0).map((d) => [d[0], d[2], d[3], 6 * d[6]]),
  views: ERA.views.map((v) => [v[0], v[2]]),
});

// ---------------------------------------------------------------- shaders
// What all of them share comes first, with the first kind in world.js. No ground formula: everything swims in open
// water. dodge, skin, skinRelief and skinWet work as in the Cambrian (see swimmers.js there), without the height of
// the mud and the wall. skinTone, skinLive and eyeIris are those of the Ordovician (qa/devonian.md, D8): change them
// there too
const S_SEA = /*wgsl*/`
// where the sharks swim: the points of seaWay (see there), one path after the other
const SEA_P = array<vec3f, ${SEA_P.length / 3}>(${Array.from({ length: SEA_P.length / 3 }, (_, k) => 'vec3f(' + Array.from(SEA_P.subarray(k * 3, k * 3 + 3), (v) => +v.toFixed(2)).join(',') + ')').join(',')});
struct SeaAt { p: vec3f, d: vec3f, c: vec3f }
// The path that begins at o in SEA_P and has n points, at u (0 to n, in points): its place p, the way it goes there
// d (by u) and how it bends c (twice by u). A uniform cubic B-spline over the points: none of the three ever jumps
fn seaPath(o: i32, n: f32, u: f32) -> SeaAt { let k = clamp(floor(u), 0., n - 1.); return seaPathF(o + i32(k), u - k); }
// ... and for one of a group (section K), whose path is counted in points, not in rounds: so its place stays exact
// to a hundredth of a millimetre however long it has swum, also for an animal of 3 cm. h: the metres from one point
// to the next; v0, dr: its pace and its way round; at: the point at which its group is at time 0 (a whole number);
// al: the metres it is ahead of that. The pace is a whole number of 4096ths of a point a second (world.js sets it
// so): seaTurns keeps the part of a point exact, and the whole points need no more than a plain product
fn seaPathG(o: i32, pn: f32, h: f32, v0: f32, dr: f32, at: f32, al: f32, t: f32) -> SeaAt {
  let kp = round(v0 / h * 4096.) / 4096.; let fg = seaTurns(t, kp, 4096.);
  let x = dr * (fg + al / h); let kx = floor(x); let k = dr * round(t * kp - fg) + kx + at;
  return seaPathF(o + i32(k - pn * floor((k + .5) / pn)), x - kx);
}
// (the piece of the path that begins at the point j of SEA_P, at f of the way to the next point)
fn seaPathF(j: i32, f: f32) -> SeaAt {
  let e = 1. - f;
  let A = SEA_P[j]; let B = SEA_P[j + 1]; let C = SEA_P[j + 2]; let D = SEA_P[j + 3];
  var r: SeaAt;
  // (counted from B: the differences are a few metres, so nothing of the place is lost to rounding 100 m out)
  r.p = B + (e * e * e * (A - B) + (3. * (f + f * f - f * f * f) + 1.) * (C - B) + f * f * f * (D - B)) / 6.;
  r.d = .5 * ((3. * f * f - 4. * f) * B + (2. * f + 1. - 3. * f * f) * C + f * f * D - e * e * A);
  r.c = e * A + (3. * f - 2.) * B + (1. - 3. * f) * C + f * D;
  return r;
}
// What the clocks of the sharks are made of (their twins in JavaScript are above S_SEA: change one, change the other).
// seaScat: a number from 0 to 1 for event k of the animal with seed s, scattered (the golden ratio spreads them, the
// sine shakes them). Small numbers only, so it gives the same in f32 as in the f64 of the zoo
fn seaScat(k: f32, s: f32) -> f32 { return fract(.618034 * k + .37 * sin(2.3 * k + 9. * s) + 3.1 * s); }
// the distance covered under a speed that rises as ss() from 0 to 1 over x = 0 to 1 (the integral of it)
fn seaRamp(x: f32) -> f32 { return select(select(x - .5, x * x * x - .5 * x * x * x * x, x < 1.), 0., x <= 0.); }
// a step from 0 to 1 over x = 0 to 1 that starts and ends without a bend (its slope AND its curve are 0 at both
// ends), for a swerve: the way an animal turns must not jump. seaQ1: its slope, seaQ2: its curve, seaQI: the
// integral of its slope squared (how much longer the swerved way is)
fn seaQ(x0: f32) -> f32 { let x = sat(x0); return x * x * x * (10. + x * (6. * x - 15.)); }
fn seaQ1(x0: f32) -> f32 { let x = sat(x0); return 30. * x * x * (1. - x) * (1. - x); }
fn seaQ2(x0: f32) -> f32 { let x = sat(x0); return 60. * x * (1. - x) * (1. - 2. * x); }
fn seaQI(x0: f32) -> f32 { let x = sat(x0); let x5 = x * x * x * x * x; return 900. * x5 * (.2 + x * (x * (.857142857 + x * (x / 9. - .5)) - .666666667)); }
// How far a glide has set an animal back, as a part of what it loses in all (dunkCoast of the Dunkleosteus). x:
// seconds since the tail stopped, gd: how long it glides. Its speed falls evenly while it glides, then harder beats
// bring it back within 3.5 s to where it would have been without the glide
fn seaCoast(x: f32, gd: f32) -> f32 {
  let a = clamp(x / gd, 0., 1.); let u = clamp((x - gd) / 3.5, 0., 1.);
  return a * a * (1. + u * u * (2. * u - 3.) + u * (u - 1.) * (u - 1.) * 7. / gd);
}
// fract(t * k): how far into its turn something is that turns k times a second (the beat of a tail, the round of a
// path), kept exact for hours. A float has 7 digits, and after half an hour t * k has used up four of them: the tail
// would shiver. So the whole seconds are multiplied with the first bits of k apart, where nothing is lost, and only
// what is left over is rounded. Q: a power of two with k * Q below 1024 (then it is exact for four and a half hours)
fn seaTurns(t: f32, k: f32, Q: f32) -> f32 {
  let tH = floor(t); let kH = floor(k * Q) / Q;
  return fract(fract(tH * kH) + fract(tH * (k - kH)) + (t - tH) * k);
}
// the slope of ss(a, b, x) by x
fn seaS1(a: f32, b: f32, x: f32) -> f32 { let u = sat((x - a) / (b - a)); return 6. * u * (1. - u) / (b - a); }
// What the groups of section K add. seaH: a number from 0 to 1 from a seed (never hs(): its sine is not the same
// in the zoo). seaQ0: the integral of seaQ, the way made good under a speed that changes as seaQ. seaTurnH: the
// integral of 1 - (1 - 2 seaQ)^2: how much way a swerve from one side to the other loses (0.4329 in all)
fn seaH(s: f32, K: f32) -> f32 { return fract(s * K); }
fn seaQ0(x: f32) -> f32 { let u = sat(x); return u * u * u * u * (2.5 + u * (u - 3.)) + max(x - 1., 0.); }
fn seaTurnH(x: f32) -> f32 {
  let u = sat(x); let u4 = u * u * u * u;
  return 4. * u4 * (2.5 + u * (u - 3.)) - 4. * u4 * u * u * u * (14.2857143 + u * (u * (38.3333333 + u * (3.2727273 * u - 18.)) - 37.5));
}
fn dodge(c: vec3f, r: f32, lv: f32, h: f32) -> vec3f {
  let v = c - g.cam.xyz; let d = length(vec3f(v.x, max(abs(v.y) - h, 0.), v.z));
  return c + normalize(vec3f(v.x + 1e-4, v.y * (1. - lv), v.z)) * (.6 * r * (1. - ss(0., r, d)));
}
fn skin(alb: vec3f, n: vec3f, wp: vec3f, gl: f32) -> vec3f {
  let L = g.sun.xyz; let V = normalize(g.cam.xyz - wp); let z = zone(wp); let vv = vol(wp);
  let E = sunE(wp.y, z) * shadow4(wp + n * .3);
  let fillN = vec3f(n.x, abs(n.y) * .55 + .25, n.z);
  var c = alb * (E * sat(dot(n, L)) * .65 + amb(wp, fillN, vv.g, z) * 1.1 + side(wp, n, 1., z) * .8);
  c += E * pow(sat(dot(n, normalize(V + L))), 40.) * gl;
  c += amb(wp, vec3f(0., 1., 0.), vv.g, z) * pow(1. - sat(dot(n, V)), 3.) * .25;
  return c;
}
fn skinRelief(n: vec3f, wp: vec3f, h: f32) -> vec3f {
  let px = dpdx(wp); let py = dpdy(wp); let r1 = cross(py, n); let r2 = cross(n, px); let det = dot(px, r1);
  return normalize(abs(det) * n - sign(det) * (dpdx(h) * r1 + dpdy(h) * r2));
}
fn skinWet(alb: vec3f, n: vec3f, ns: vec3f, wp: vec3f, gl: f32, wet: f32) -> vec3f {
  let V = normalize(g.cam.xyz - wp); let z = zone(wp); let H = normalize(V + g.sun.xyz);
  let E = sunE(wp.y, z) * shadow4(wp + n * .3);
  return alb * (E * sat(dot(n, g.sun.xyz)) * .65 + amb(wp, vec3f(n.x, abs(n.y) * .55 + .25, n.z), vol(wp).g, z) * 1.1 + side(wp, n, 1., z) * .8)
    + E * (pow(sat(dot(n, H)), 40.) * gl + pow(sat(dot(ns, H)), 70.) * wet);
}
// The tone of a living skin at three sizes (ordovician-life.md F1), for every soft animal: large (darker above,
// paler below, a soft change), middle (uneven blotches, lighter and darker, a little warmer and cooler) and fine
// (a dust of small dark dots, denser in the dark blotches). Plain browns and greys only: this is the unevenness
// every skin has, not a pattern (L5). q: the point in the animal's own space, in D or body lengths, so nothing
// repeats and nothing lines up. dv: 1 on the upper side, -1 below. tip: 1 where the dust thins out (arm tips).
// sd: the animal's seed, so no two are the same
fn skinTone(alb: vec3f, q: vec3f, dv: f32, tip: f32, sd: f32) -> vec3f {
  var c = alb * (1. - .20 * sat(dv) + .14 * sat(0. - dv));
  let b = fbm(q * 1.9 + vec3f(sd * 23.1), 3) - .5;
  c *= (1. + .45 * b) * vec3f(1. + .12 * b, 1., 1. - .14 * b);
  let dt = ss(.26, .10, wor(q * 14. + vec3f(sd * 31.))) * sat(.55 - 1.4 * b) * (1. - tip);
  c *= 1. - .35 * dt;
  return c;
}
// The light of a living skin (F1): diffuse that wraps round the form a little, the moving light patches of the
// floor on what faces up, light through the thin parts (thin: arms' outer half, the funnel) when they stand
// against the sun, a faint rim in the water's colour, and a broad weak highlight broken by the fine noise fnz.
// gls: a small sharp gloss on the smooth normal, for the eye's ball alone
fn skinLive(alb: vec3f, n: vec3f, ns: vec3f, wp: vec3f, thin: f32, fnz: f32, gls: f32) -> vec3f {
  let L = g.sun.xyz; let V = normalize(g.cam.xyz - wp); let z = zone(wp); let vv = vol(wp);
  let E = sunE(wp.y, z) * shadow4(wp + n * .3);
  let Ec = E * (.55 + .45 * caus(wp, length(g.cam.xyz - wp)).x * sat(n.y * .7 + .3));
  let wr = sat((dot(n, L) + .4) / 1.4);
  let fillN = vec3f(n.x, abs(n.y) * .55 + .25, n.z);
  var c = alb * (Ec * wr * wr * .62 + amb(wp, fillN, vv.g, z) * 1.05 + side(wp, n, 1., z) * .75);
  c += Ec * vec3f(.9, .62, .38) * thin * sat(0. - dot(n, L)) * (.35 + .65 * sat(0. - dot(V, L))) * .8;
  c += amb(wp, vec3f(0., 1., 0.), vv.g, z) * pow(1. - sat(dot(ns, V)), 3.5) * .3;
  let H = normalize(V + L);
  c += Ec * (pow(sat(dot(n, H)), 12.) * (.05 + .10 * fnz) + pow(sat(dot(ns, H)), 160.) * gls);
  return c;
}
// The iris and pupil of a soft cephalopod's eye (F2), painted on the smooth ball from its own normal ns (in the
// animal's space: normalize(op - centre)). ax: the ball's outward axis. pr: the pupil's angular radius in radians.
// A round black pupil, an iris in uneven brown and dull gold with fine lines running outward, darker at its rim
fn eyeIris(ns: vec3f, ax: vec3f, sd: f32, pr: f32) -> vec3f {
  let ca = sat(dot(ns, ax));
  let rr = acos(ca);
  let e1 = normalize(cross(ax, vec3f(0., 0., 1.)));
  let e2 = cross(ax, e1);
  let az = atan2(dot(ns, e2), dot(ns, e1));
  let wob = fbm(vec3f(cos(az) * 2.1, sin(az) * 2.1, sd * 7.), 2);
  let ln = .5 + .5 * sin(az * 44. + wob * 9.);
  var c = mix(vec3f(.21, .13, .07), vec3f(.46, .35, .15), fbm(vec3f(cos(az) * 3.1 + sd * 11., sin(az) * 3.1, rr * 9.), 3));
  c *= .70 + .45 * ln * ss(pr * .8, pr * 1.5, rr);
  c *= 1. - .55 * ss(pr * 2.0, pr * 3.0, rr);
  c = mix(c, vec3f(.012, .010, .008), ss(pr * 1.12, pr * .88, rr));
  return c;
}
// The surface of a fin (qa/devonian.md, T1b), for every large fish of this era: living tissue, as on a shark, not a
// moulded part. The skin of the body runs on over the root and fades outward into the fin's own tone, without a
// border. The fin gets darker toward its tip and its rear edge, unevenly. Its rays show in the outer half as low
// ridges (form, not painted lines), and not at all where they are finer than a pixel. Its outer third and its rear
// edge are thin: light comes through them against the sun, none at the root. Its rear edge is a little uneven, with
// a nick or two, different on every fin of every animal: that edge is cut out of the mesh here (cov).
// body: the skin of the body at this place. tone: the fin's own colour. tc: where on the fin, x from its root (0) to
// its tip (1), y from its front edge (0) to its rear edge (1). ray: x a number that stays the same along a ray and
// grows by one from ray to ray, y how much it changes from pixel to pixel. cw: how much tc.y changes from pixel to
// pixel. q: the point in the animal's own space. sd: the animal's seed. fid: which of its fins.
// Gives: alb the colour, hgt the relief (in the measure of q), thin (0 to 1) for skinLive, cov how much of the pixel
// is fin (for finPx), own how far the fin's own surface has taken over from the body's (0 at the root)
struct FinSkin { alb: vec3f, hgt: f32, thin: f32, cov: f32, own: f32 }
fn finSkin(body: vec3f, tone: vec3f, tc: vec2f, ray: vec2f, cw: f32, q: vec3f, sd: f32, fid: f32) -> FinSkin {
  var f: FinSkin;
  let t = tc.x; let c = tc.y; let k = sd * 17. + fid * 3.7;
  let un = fbm(q * 14. + vec3f(k), 3);
  f.own = ss(.04, .50, t + .16 * (un - .5));
  var a = tone * (1. - .32 * ss(.25, 1., t) - .16 * ss(.45, 1., c)) * (.76 + .48 * un);
  // (the rays: not a comb. Each a little off its place and each its own strength)
  let rp = ray.x + .45 * vn(vec3f(ray.x * 1.7, t * 5., k)) + .6 * vn(vec3f(ray.x * .31, k, 7.));
  let rk = ss(.10, .45, t) * (1. - ss(.22, .55, ray.y)) * (.30 + .70 * hs(floor(rp + .5) * .37 + k)) * (.40 + .60 * vn(vec3f(ray.x * .23, k, 3.)));
  let rv = .5 + .5 * cos(6.2831853 * rp);
  a *= (1. - .20 * (1. - rv) * rk) * (.86 + .28 * vn(vec3f(ray.x * .09, t * 3., k + 5.)));
  f.alb = mix(body, a, f.own);
  f.hgt = .0011 * (rv - .5) * rk * f.own;
  f.thin = sat(.75 * ss(.50, .95, t) + .60 * ss(.70, 1., c) * ss(.12, .45, t)) * (1. - .55 * (1. - rv) * rk);
  var cut = (.004 + .016 * vn(vec3f(t * 8., k, 0.)) + .006 * vn(vec3f(t * 34., k, 3.))) * ss(.05, .22, t);
  for (var j = 0; j < 2; j++) {
    let h = k + f32(j) * 1.7;
    let tn = .24 + .62 * hs(h + .3);
    cut = max(cut, (.020 + .030 * hs(h + .7)) * ss(1., 0., abs(t - tn) / (.030 + .050 * hs(h + 1.1))) * step(.30, hs(h + 1.9)));
  }
  f.cov = sat(.5 + (1. - cut - c) / max(cw, 1e-5));
  return f;
}
// The light that comes through the thin parts of a fin when one looks at its shaded side (thin of finSkin): the sun
// on its other side, and the light that comes down through the water from all round, in the fin's own colour and
// the paler one of thin tissue with light behind it. (skinLive cannot do this for a fin: it asks for the sun on the side one looks at, and that side
// lies in the fin's own shadow)
fn finGlow(alb: vec3f, ns: vec3f, wp: vec3f, thin: f32) -> vec3f {
  let L = g.sun.xyz; let z = zone(wp);
  let E = sunE(wp.y, z) * shadow4(wp + L * .35) * (.55 + .45 * caus(wp, length(g.cam.xyz - wp)).x) * sat(0. - dot(ns, L))
    + amb(wp, vec3f(0., 1., 0.), vol(wp).g, z) * sat(.15 - ns.y);
  return E * (alb * .80 + vec3f(.070, .066, .050)) * thin;
}
// what a fragment shader gives back when a part of its animal is cut out of the mesh (the rear edge of a fin): its
// colour, and which of the samples of the pixel are covered, so that the cut is as smooth as an edge of the mesh
struct FinPx { @location(0) c: vec4f, @builtin(sample_mask) m: u32 }
fn finPx(c: vec3f, cov: f32) -> FinPx {
  var o: FinPx;
  o.c = fin(c);
  o.m = (0xF7310u >> (u32(round(sat(cov) * 4.)) * 4u)) & 15u;
  return o;
}
`;

// ---------------------------------------------------------------- where they are, for the zoo
// The zoo functions of the animals repeat the paths of their vertex shaders: change one, change the other. Each
// writes the place of the animal at i in its list into ZP, for the scene time F[TIME]. They run in every frame and
// allocate nothing: no float is handed to a function. Where an animal gives way to the viewer by more than its place
// is wide, its place does the same (the swarm and the shoal are wide enough without).
// dodge of the shaders, for the place in ZP: an animal gives way to the viewer. How far the animal reaches up and
// down from its middle is in ZH[0], its own part of r in ZH[1] (not arguments: a float worked out by the caller and
// handed over can cost an allocation); r adds twice the near plane, as in the shaders
const ZH = new Float64Array(2);
const zooDodge = (lv) => {
  const r = ZH[1] + 2 * NEAR * F[PS];
  const vx = ZP[0] - F[CX], vy = ZP[1] - F[CY], vz = ZP[2] - F[CZ], ay = (vy < 0 ? -vy : vy) - ZH[0], by = ay > 0 ? ay : 0, d = sqrt(vx * vx + by * by + vz * vz);
  if (d >= r) return;
  const wy = vy * (1 - lv), q = d / r, k = 0.6 * r * (1 - q * q * (3 - 2 * q)) / (sqrt(vx * vx + wy * wy + vz * vz) + 1e-4);
  ZP[0] += vx * k; ZP[1] += wy * k; ZP[2] += vz * k;
};
