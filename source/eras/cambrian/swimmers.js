// ============================================================================
// cambrian: what the animals of this era share
// ============================================================================
// The pieces their meshes are made of, the paths of those that wander (SEA_WAYS), the shader code they share (S_SEA:
// those paths, the clocks, the height of the mud, giving way to the viewer, the light on a skin) and what their zoo
// places share. Each animal has a file of its own: the swimmers in
// swimmers_<name>.js, the walkers in walkers.js. Shapes follow the fossils as far as the sources in zoo.js describe
// them. Colours and movement are free: no fossil shows them.
// Each mesh is modelled around the origin, nose at +z, y up, and is one unit long (the jellyfish: one unit high):
// the instance says how large the animal is in the world. aux, the fourth number of a vertex, tells the shaders which
// part of the animal a vertex belongs to.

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
// a flat blade from `root` out along d, `len` long. wide(s) is how far it reaches to either side along c at s (0 at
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
// a smooth line through the points P (Catmull-Rom), as n + 1 points: for spines and feelers, which would show every
// corner of a line of a few points
const curve = (P, n) => Array.from({ length: n + 1 }, (_, j) => {
  const s = j / n * (P.length - 1), i = min(floor(s), P.length - 2), u = s - i, k = (o) => P[clamp(i + o, 0, P.length - 1)];
  return [0, 1, 2].map((q) => 0.5 * (2 * k(0)[q] + (k(1)[q] - k(-1)[q]) * u + (2 * k(-1)[q] - 5 * k(0)[q] + 4 * k(1)[q] - k(2)[q]) * u * u + (3 * k(0)[q] - k(-1)[q] - 3 * k(1)[q] + k(2)[q]) * u * u * u));
});
// the outline of a lobe: widest near its root, and either round at its tip or blunt
const lobe = (w) => (s) => w * pow(max(1 - pow(s, 2.2), 0), 0.6), paddle = (w) => (s) => w * (1 - 0.6 * s * s * s);
// A surface from rows of points (each a row of vertex numbers, all from the same side to the other): a shield, a
// shell, anything that is not a tube. With the rows from the rear to the front and each from -x to +x its outer side
// is up (flip: for rows from the front to the rear). Such a surface is drawn from both sides, and a fragment shader
// can tell its inside from its outside (front_facing): see the trilobite in walkers.js
function sheet(m, rows, flip) {
  for (let j = 0; j < rows.length - 1; j++) for (let c = 0; c < rows[j].length - 1; c++) { const a = rows[flip ? j + 1 : j], b = rows[flip ? j : j + 1]; m.quad(a[c], b[c], b[c + 1], a[c + 1]); }
}
// A flap, fin or plate with a thickness: like blade(), but with an upper side, an under side and round edges. From
// root out along d, len long; wide(s) is how far it reaches to either side along c at s (0 at the root, 1 at the
// tip), thick(s) how far up and down along u from its middle line, aux(s) what its vertices carry there. Its
// section is a flat oval of six points. No part of an animal is a sheet without a thickness: see the recipe in
// CLAUDE.md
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

// ---------------------------------------------------------------- where they swim
// The paths of those that wander (docs/briefs/cambrian-life.md, stage B, by the rules of docs/briefs/motion-plan.md):
// closed curves over the mud, kept as one table of points. The shaders get it as SEA_P (in S_SEA below), the zoo reads
// the same numbers (seaAt). A point is four numbers: x, z, the metres swum up to it, and how much the animal searches
// there (0 to 1). The curve through the points is a uniform cubic B-spline: neither the place nor the heading nor the
// bend ever jumps. The points lie at equal steps of the TIME, not of the way: where they lie close the animal is
// slow. So one number, how far through its round an animal is, gives its place, its pace and the metres it has swum,
// and a beat that is counted in those metres cannot slip against the ground.
// The height is not in the table. These animals keep to the mud, and the mud has no formula that gives the same in
// JavaScript as in a shader: a path says where, and how high over the mud. The vertex shader adds the mud (ground of
// floor.js), the zoo its grid (zooGround).

// A point of the closed curve over the first n points of P (each [x, z, l, s]) at u (0 to n), or (der) its slope by
// u. Load time only: it allocates
const seaB = (P, n, u, der) => {
  const k = min(floor(u), n - 1), f = u - k, e = 1 - f, o = [0, 0, 0, 0];
  const w = der ? [-e * e / 2, (3 * f * f - 4 * f) / 2, (2 * f + 1 - 3 * f * f) / 2, f * f / 2] : [e * e * e / 6, (3 * f * f * f - 6 * f * f + 4) / 6, (3 * (f + f * f - f * f * f) + 1) / 6, f * f * f / 6];
  for (let c = 0; c < 4; c++) for (let q = 0; q < 4; q++) o[q] += w[c] * P[(k + c) % n][q];
  return o;
};
// Closes a path of n points [x, z, , s]: works out how long the curve is up to each of its knots, puts into the third
// number of every point the value whose spline gives exactly those lengths (so the metres swum are read off the table
// like the place), and repeats the first three points at the end, a round further on. T: the seconds a round takes
// at the nominal pace. Gives { P: the numbers, n, len: the metres of a round, T }
const seaClose = (P, T) => {
  const n = P.length, S = [0], sp = (u) => { const d = seaB(P, n, u, 1); return hypot(d[0], d[1]); };
  for (let k = 0; k < n; k++) { let s = 0; for (let j = 0; j < 8; j++) s += (sp(k + j / 8) + 4 * sp(k + (j + 0.5) / 8) + sp(k + (j + 1) / 8 - 1e-9)) / 48; S.push(S[k] + s); }
  const L = round(S[n] * 1e4) / 1e4, e = new Array(n).fill(0);
  for (let it = 0; it < 300; it++) for (let k = 0; k < n; k++) e[(k + 1) % n] = (6 * (S[k] - L * k / n) - e[k] - e[(k + 2) % n]) / 4;
  P.forEach((p, j) => { p[2] = round((L * (j - 1) / n + e[j]) * 1e4) / 1e4; });
  for (let j = 0; j < 3; j++) P.push([P[j][0], P[j][1], round((P[j][2] + L) * 1e4) / 1e4, P[j][3]]);
  return { P: P.flat(), n, len: L, T };
};
// A route: a ring of waypoints [x, z, pace, spot], pace as a share of the nominal pace v0 (m/s); spot 1 marks a place
// the animal searches. The smooth closed curve the waypoints span is cut into points at equal steps of the time, dt
// seconds apart at that pace. Near a spot (where the curve passes that waypoint) the fourth number of the points
// rises to 1 from 0.95 m out, and within 0.3 m the animal slows to little more than half its pace: so a search lasts
// 10 to 15 s (stage B asks for 5 to 15). A narrower rise makes the dive to the place too steep a bend
const seaRoute = (R, v0, dt) => {
  const K = R.length, M = 48, D = []; let T = 0;
  const spots = R.map((w, k) => (w[3] ? seaB(R, K, (k + K - 1) % K) : null)).filter(Boolean);
  for (let k = 0; k <= K * M; k++) {
    const p = seaB(R, K, min(k / M, K - 1e-9)); let slow = 0; p[3] = 0;
    for (const q of spots) { const d = hypot(p[0] - q[0], p[1] - q[1]); p[3] = max(p[3], sstep(0.95, 0.15, d)); slow = max(slow, sstep(0.3, 0.1, d)); }
    p[2] *= 1 - 0.45 * slow;
    if (k) T += hypot(p[0] - D[k - 1][0], p[1] - D[k - 1][1]) / (v0 * 0.5 * (p[2] + D[k - 1][2]));
    D.push([p[0], p[1], p[2], p[3], T]);
  }
  const n = round(T / dt), h = T / n, P = [];
  for (let k = 0, j = 0; k < n; k++) {
    const t = k * h; while (D[j + 1][4] < t) j++;
    const u = (t - D[j][4]) / (D[j + 1][4] - D[j][4]);
    P.push([round(mix(D[j][0], D[j + 1][0], u) * 100) / 100, round(mix(D[j][1], D[j + 1][1], u) * 100) / 100, 0, round(mix(D[j][3], D[j + 1][3], u) * 100) / 100]);
  }
  return seaClose(P, T);
};
// A ring, from a seed: K waypoints round a middle (cx, cz), r metres out on average, with two and with three lobes
// (l2, l3: how deep, as a share of r) turned as the seed says, each waypoint straying by up to wob metres in or out:
// a bean or a clover leaf, never a circle. turn: 1 or -1, which way round. The curve the waypoints span is cut into
// points `step` metres apart. v: the nominal pace in m/s
const seaRing = (seed, { K = 12, cx, cz, r, l2 = 0.3, l3 = 0.22, wob = 0.1, turn = 1, v, step = 0.3 }) => {
  const rn = (k) => ihash(seed, k, 191), b0 = TAU * rn(104), p2 = TAU * rn(105), p3 = TAU * rn(106), R = [];
  for (let k = 0; k < K; k++) {
    const b = TAU * (k + 0.4 * (rn(k) - 0.5)) / K, q = r * (1 + l2 * cos(2 * b + p2) + l3 * cos(3 * b + p3)) + wob * 2 * (rn(k + 30) - 0.5);
    R.push([cx + q * cos(b0 + turn * b), cz + q * sin(b0 + turn * b), 1, 0]);
  }
  return seaRoute(R, v, step / v);
};
// The nominal paces in m/s: AN_V of Anomalocaris (what it swam at before stage B), OP_V of Opabinia while it swims on
// at its ease (it lingers at a seventh of that and hurries at one and a half times it: opMove)
const AN_V = 0.11, OP_V = 0.024;
// The routes of the four Anomalocaris, one to a garden of world.js (GARDENS there, in that order), as waypoints
// [x, z, pace, spot] for seaRoute. Laid out by hand on a map of the sea floor and then measured: no bend tighter than
// 1.6 body lengths (on the old oval the tightest was 1.44), 1.8 m from the camera of every test pose, never up the
// side of a tongue, and only over mud that the formula of the shaders knows to within 4 cm. That last one decides
// much: round a fallen block the sea floor is lumpy and higher than the formula says, as far as 4 m out from its
// rim (0.3 m higher 1.5 m east of the middle of garden 1, rock 1.7 m east of the middle of garden 2), and the shader
// would draw the animal that much too low. So at the gardens 1 and 2 the routes keep to the side away from the
// block. (node tools/motion.mjs cambrian measures it.)
// 0 and 3 swim between the gardens 1 and 4 and search both: each sets out as the other comes. 1 and 2 have no second
// garden near enough (39 m and 78 m to the next): they wander out over the open mud and come back.
const AN_ROUTES = [
  // 0: home at garden 1, which it crosses twice, from the west and from the north; out to garden 4 by the north and
  // back by the south
  [[31.0, -33.4, 1, 0], [32.8, -32.6, 1, 0], [34.4, -32.4, 1, 0], [35.6, -32.2, 1, 1], [36.6, -31.2, 1, 0], [36.3, -29.6, 1, 0], [34.6, -28.4, 1, 0], [32.6, -28.4, 1, 0], [31.6, -26.6, 1, 0], [33.0, -25.2, 1, 0],
    [35.0, -26.0, 1, 0], [36.2, -27.8, 1, 0], [36.7, -29.8, 1, 0], [36.6, -31.2, 1, 0], [36.1, -32.2, 1, 0], [34.9, -32.6, 1, 0], [33.2, -32.0, 1, 0], [31.2, -30.4, 1.2, 0], [29.0, -27.4, 1.4, 0], [26.0, -26.8, 1.5, 0],
    [22.5, -23.0, 1.5, 0], [18.6, -24.4, 1.4, 0], [15.4, -22.6, 1, 0], [13.0, -22.5, 1, 1], [11.2, -23.4, 1, 0], [10.2, -25.6, 1, 0], [11.6, -27.8, 1, 0], [14.4, -28.0, 1, 0], [18.2, -30.6, 1.4, 0], [22.6, -30.2, 1.5, 0],
    [26.4, -34.8, 1.5, 0], [29.0, -35.6, 1.3, 0]],
  // 1: home at garden 2: a turn over it between the flight path and the large block, and a round over the plain
  // west of it
  [[50.4, 1.2, 1, 0], [50.4, 3.2, 0.9, 1], [50.4, 4.4, 0.6, 0], [50.63, 4.97, 0.6, 0], [51.2, 5.2, 0.6, 0], [51.77, 4.97, 0.6, 0], [52.0, 4.4, 0.6, 0], [52.0, 3.2, 0.9, 1], [52.0, 1.4, 1, 0], [51.9, -1.2, 1, 0],
    [51.0, -4.0, 1, 0], [48.6, -6.0, 1, 0], [45.2, -5.8, 1, 0], [42.8, -3.4, 1, 0], [42.8, 0.2, 1, 0], [45.0, 2.0, 1, 0], [47.6, 0.8, 1, 0], [49.4, -0.6, 1, 0]],
  // 2: home at garden 3 on the open basin, and out towards the end of the tongue
  [[-9.0, -96.2, 1, 0], [-10.2, -94.8, 1, 0], [-11.4, -93.8, 1, 0], [-12.8, -92.6, 1, 0], [-13.4, -90.4, 1, 0], [-11.8, -88.4, 1, 0], [-8.8, -87.6, 1, 0], [-5, -86.4, 1.3, 0], [-1, -84.4, 1.4, 0], [2, -83.6, 1.2, 0],
    [3.6, -85.6, 1, 0], [2.4, -88.2, 1, 0], [-1.2, -89.8, 1.3, 0], [-5, -91.6, 1.3, 0], [-8.4, -92.6, 1, 0], [-11.0, -94.4, 1, 1], [-12.0, -96.8, 1, 0], [-11.0, -99.0, 1, 0], [-8.2, -99.4, 1, 0], [-7.0, -97.4, 1, 0]],
  // 3: home at garden 4, out to garden 1 by the south and back by the north
  [[15.6, -24.6, 1, 0], [14.2, -23.2, 1, 0], [12.8, -22.2, 1, 1], [11.0, -22.8, 1, 0], [9.6, -24.8, 1, 0], [10.2, -27.6, 1, 0], [12.6, -29.2, 1, 0], [15.6, -28.6, 1, 0], [17.4, -26.2, 1, 0], [16.8, -23.4, 1, 0],
    [15.0, -21.4, 1, 0], [13.0, -21.7, 1, 1], [10.6, -22.6, 1, 0], [8.0, -24.6, 1.2, 0], [9.6, -28.6, 1.4, 0], [13.6, -32.4, 1.5, 0], [18.4, -31.6, 1.5, 0], [22.6, -35.6, 1.5, 0], [27.0, -33.6, 1.5, 0], [31, -37.0, 1.3, 0], [32.6, -35.6, 1, 0],
    [33.4, -33.6, 1, 0], [34.8, -32.4, 1, 0], [36.2, -31.8, 1, 1], [36.5, -30.2, 1, 0], [35.0, -28.8, 1, 0], [32.6, -28.6, 1.2, 0], [28.6, -29.6, 1.5, 0], [24.6, -25.8, 1.5, 0], [20.6, -27.6, 1.4, 0], [17.8, -24.6, 1.3, 0]],
];
// The ten Opabinias, garden by garden in the order of GARDENS (3, 2, 3, 2): [seed, x and z of the middle of its ring,
// which way round, r]. Searched for with a script, among 18,000 rings each: no bend tighter than 3.2 body lengths,
// outside the patch of tulip animals but within 4.4 m of its middle, clear of the swarm of Marrella and of the
// walkers, 3.2 m from the rim of every block (so near one the mud rises against the rock, and the shader knows only
// the mud), 0.8 m from the camera of every test pose and 1.5 m under the flight path, 0.25 m from the ring of the
// next one, and only over mud that the formula of the shaders knows to within 5 mm (they swim 3 cm over it). Where
// room is short the ring is a smaller one: north of garden 1, and at garden 2 between a block and the flight path
const OP_RINGS = [
  [35, 35.4, -32.2, -1, 0.9], [1182, 35.5, -29.3, 1, 0.7], [2091, 33.8, -34.4, -1, 0.9],
  [296, 49.8, 2.2, 1, 0.9], [1177, 47.7, 4, 1, 0.65],
  [445, -11.95, -92.4, 1, 0.9], [1459, -11.6, -96.1, 1, 0.9], [2270, -13.7, -93.65, -1, 0.9],
  [475, 12.2, -20.9, -1, 0.9], [1426, 13.2, -24.3, 1, 0.9],
];
// The four swarms of Marrella, one to a garden in the order of GARDENS: [seed, x and z of the middle of its ring,
// which way round, r]. MR_V: how fast the swarm drifts along it, in m/s (a round of 7 m in ten minutes: the single
// animal is twice to five times as fast, mrMove). Searched for with a script like the rings of the Opabinias, among
// 30,000 each: the largest ring that passes the place the swarm had before stage C, keeps the whole swarm (0.72 m to
// all sides) out of the patch of tulip animals, off the algae and the rounds of the walkers and 3 m from the rim of
// every block, 1.5 m under the flight path, and lies only over mud that the formula of the shaders knows to within
// 5 mm (the animals come down to 9 mm over it). Not kept clear: the rings of the Opabinias, which a swarm drifts over
const MR_V = 0.012;
const MR_RINGS = [[5055, 34.7, -33.8, -1, 1.1], [5221, 49.8, 0.2, -1, 1.1], [5222, -14.4, -95.6, 1, 1.1], [5388, 10.4, -23.6, -1, 1.1]];
// The routes of the two shoals of Metaspriggina, at the gardens 1 and 2 (the ones near the wall), as waypoints
// [x, z, pace, spot] for seaRoute. MS_V: their nominal pace in m/s (1.5 body lengths a second; before stage C the most
// they made); MS_ST: the body lengths a fish makes with one beat of its tail. Laid out by hand on a map, long the way
// the wall runs: the east side of each loop is the one nearer the wall, and the pace changes along it between 0.7 and
// 1.4 of MS_V. Measured: no bend tighter than 0.84 m (a swerve carries a fish 8 cm to the side, and on the outside
// of a bend it has that much further to go); over mud that the formula of the shaders knows to within 5 cm (they
// swim 0.2 to 0.8 m over it); 2.6 m and 1.7 m from the rim of a block.
// 0 goes round the camera of test pose 1, never nearer than 1.4 m, and over the tulip animals in front of it. 1
// turns at the north edge of the patch of garden 2: further south the flight path comes down to 0.9 m over the mud,
// and where the route passes under it the camera is 2 m up or more
const MS_V = 0.09, MS_ST = 0.65;
const MS_ROUTES = [
  [[36.7, -33.7, 1, 0], [36.85, -32.2, 0.8, 0], [36.6, -30.4, 0.7, 0], [35.8, -28.8, 1, 0], [34.3, -28.0, 1.2, 0], [33.0, -29.0, 1.4, 0], [32.7, -31.0, 1.4, 0], [33.3, -32.9, 1.2, 0], [33.6, -34.8, 1, 0], [34.3, -36.3, 0.8, 0],
    [35.8, -36.8, 0.7, 0], [37.0, -36.2, 0.9, 0], [37.3, -34.9, 1.1, 0]],
  [[52.3, 0.6, 0.9, 0], [52.3, 2.0, 0.8, 0], [51.96, 2.81, 0.7, 0], [51.15, 3.15, 0.7, 0], [50.34, 2.81, 0.7, 0], [50.0, 2.0, 0.8, 0], [50.0, 0.6, 1, 0], [49.3, -0.8, 1.2, 0], [48.0, -1.0, 1.4, 0], [46.9, -2.2, 1.4, 0],
    [47.5, -3.8, 1.2, 0], [49.2, -4.0, 1, 0], [50.8, -3.5, 0.8, 0], [52.0, -2.3, 0.8, 0], [52.4, -0.8, 0.9, 0]],
];
// Every path, by its kind. Of each: o, where its points begin in SEA_P; n, how many they are; len, the metres of a
// round; T, the seconds a round takes at the nominal pace
const SEA_WAYS = {
  anomalocaris: AN_ROUTES.map((R) => seaRoute(R, AN_V, 4)),
  opabinia: OP_RINGS.map(([seed, cx, cz, turn, r]) => seaRing(seed, { cx, cz, r, turn, v: OP_V })),
  marrella: MR_RINGS.map(([seed, cx, cz, turn, r]) => seaRing(seed, { cx, cz, r, turn, v: MR_V })),
  metaspriggina: MS_ROUTES.map((R) => seaRoute(R, MS_V, 3)),
};
// (0 and 3 share the gardens 1 and 4. Each gets the mean of their two round times, 1 % from its own: so the two keep
// their turns for good, and neither catches up with the other)
{ const A = SEA_WAYS.anomalocaris, T = (A[0].T + A[3].T) / 2; A[0].T = A[3].T = T; }
const SEA_P = new Float32Array(Object.values(SEA_WAYS).flat().flatMap((w) => w.P));
{ let o = 0; for (const w of Object.values(SEA_WAYS).flat()) { w.o = o; o += w.n + 3; } }
// every `step` metres a point [x, z] of a path: makeWorld keeps the lanes of the Opabinias clear with it
const seaLane = (w, step) => { const P = Array.from({ length: w.n }, (_, k) => Array.from(w.P.slice(k * 4, k * 4 + 4))), N = Math.ceil(w.len / step); return Array.from({ length: N }, (_, k) => seaB(P, w.n, k / N * w.n)); };
// What the motion of an animal needs between calls (nothing in a frame allocates). 0 to 11: a path at a point, see
// seaAt; 12: where on it. From 16 on: what one animal is doing at a moment (its place, its pose, its clocks), see
// the twin of each kind (anMove, opMove). 60: the scene time they work for
const SK = new Float64Array(64);
// The path that begins at o in SEA_P and has n points, at SK[12] (0 to n, in points): its place (x, z, the metres
// swum, how much it searches) into SK[0..3], the way it goes there (by SK[12]) into SK[4..7] and how it bends (twice
// by SK[12]) into SK[8..11]. seaPath of the shaders
const seaAt = (o, n) => {
  let k = floor(SK[12]); if (k > n - 1) k = n - 1; if (k < 0) k = 0;
  const f = SK[12] - k, e = 1 - f, j = (o + k) * 4, P = SEA_P;
  const b0 = e * e * e / 6, b2 = (3 * (f + f * f - f * f * f) + 1) / 6, b3 = f * f * f / 6;
  const d0 = -e * e / 2, d2 = (2 * f + 1 - 3 * f * f) / 2, d3 = f * f / 2;
  for (let q = 0; q < 4; q++) {
    const B = P[j + 4 + q], A = P[j + q] - B, C = P[j + 8 + q] - B, D = P[j + 12 + q] - B;
    SK[q] = B + b0 * A + b2 * C + b3 * D; SK[4 + q] = d0 * A + d2 * C + d3 * D; SK[8 + q] = e * A + (1 - 3 * f) * C + f * D;
  }
};
// What the clocks of the animals are made of: the twins of seaScat, seaRamp and seaH in S_SEA below (change one,
// change the other). seaFr: the part behind the point.
// (seaTurns of the shader needs no twin: JavaScript counts with 16 digits, t * k loses nothing there. But a shader
// rounds every number to a float, so where it matters the twins do too: Math.fround)
const seaFr = (x) => x - floor(x);
const seaScat = (k, s) => seaFr(0.618034 * k + 0.37 * sin(2.3 * k + 9 * s) + 3.1 * s);
const seaRamp = (x) => (x <= 0 ? 0 : x < 1 ? x * x * x - 0.5 * x * x * x * x : x - 0.5);
const seaH = (s, K) => { const p = Math.fround(s * Math.fround(K)); return p - floor(p); };
// seaQ: a step from 0 to 1 over x = 0 to 1 that starts and ends without a jolt (neither its slope nor its bend jumps);
// seaQ1: its slope
const seaQ = (x) => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * x * (10 + x * (6 * x - 15)); };
const seaQ1 = (x) => { x = x < 0 ? 0 : x > 1 ? 1 : x; return 30 * x * x * (1 - x) * (1 - x); };
// for tools/motion.mjs --map: every path by its kind, as points [x, z, y]
const qaPaths = () => ({
  ways: Object.entries(SEA_WAYS).map(([name, ws]) => ({ name, ways: ws.map((w) => Array.from({ length: w.n }, (_, k) => { ZP[0] = w.P[k * 4]; ZP[1] = 0; ZP[2] = w.P[k * 4 + 1]; zooGround(); return [ZP[0], ZP[2], ZP[1]]; })) })),
  views: ERA.views.map((v) => [v[0], v[2]]),
});

// ---------------------------------------------------------------- shaders
// What all of them share comes first, with the first kind in world.js: the height of the mud for those that keep
// close to it (the formula of floor.js, with the tongues written out), and the light on a skin.
// Light here is soft and comes from above: a surface is lit by the sun as far as it reaches down, by the water above
// and around it. Every fragment shader turns the normal to the viewer where it sees the back of a triangle.
// skin() is the plain light, with a pale rim against the dark. A skin with a relief and a sheen (the rule for every
// animal, see the recipe in CLAUDE.md) takes two steps: skinRelief() tilts the normal by a relief that the fragment
// shader works out as a height (furrows, granules, scales: whatever is finer than the mesh), and skinWet() lights it,
// without the pale rim (on a body with many edges that rim is a net of teal lines) and with the soft light of the
// sun that a wet shell shows.
// Every animal gives way to the viewer (dodge), so that none swims through the camera: where its middle c would come
// closer than r, it is moved away, by less the further off it is and by nothing at r. lv = 1: it keeps its height and
// goes sideways (for those that keep to the ground). h: how far the animal reaches up and down from its middle. Each
// gives r as a little more than its own size plus twice the near plane of the camera (g.fwd.w, which shrinks with the
// player: a shrimp may come close). zooDodge below is the same for the zoo: change one, change the other.
// TSC: every distance below that is not the size of an animal was chosen when this world was 20 times larger (TS in
// era.js), and is that much smaller now
const TGS_W = Array.from({ length: TONGUES.length * 2 }, (_, i) => 'vec4f(' + Array.from(FLOOR.prims.subarray(i * 4, i * 4 + 4)).join(', ') + ')').join(', ');
const S_SEA = /*wgsl*/`
const TGS = array<vec4f, ${TONGUES.length * 2}>(${TGS_W});
const TSC = ${TS};
// where those that wander swim: the points of the paths (see SEA_WAYS above), one path after the other. Of a
// point: x, z, the metres swum up to it, how much the animal searches there
const SEA_P = array<vec4f, ${SEA_P.length / 4}>(${Array.from({ length: SEA_P.length / 4 }, (_, k) => 'vec4f(' + [2, 2, 4, 2].map((d, q) => +SEA_P[k * 4 + q].toFixed(d)).join(',') + ')').join(',')});
struct SeaAt { p: vec4f, d: vec4f, c: vec4f }
// The path that begins at o in SEA_P and has n points, at u (0 to n, in points): its place p, the way it goes there
// d (by u) and how it bends c (twice by u). A uniform cubic B-spline over the points: none of the three ever jumps
fn seaPath(o: i32, n: f32, u: f32) -> SeaAt { let k = clamp(floor(u), 0., n - 1.); return seaPathF(o + i32(k), u - k); }
// (the piece that begins at the point j of SEA_P, at f of the way to the next point. Counted from its second point:
// the differences are a metre or less, so nothing is lost to rounding 100 m from the middle of the world)
fn seaPathF(j: i32, f: f32) -> SeaAt {
  let e = 1. - f;
  let B = SEA_P[j + 1]; let A = SEA_P[j] - B; let C = SEA_P[j + 2] - B; let D = SEA_P[j + 3] - B;
  var r: SeaAt;
  r.p = B + (e * e * e * A + (3. * (f + f * f - f * f * f) + 1.) * C + f * f * f * D) / 6.;
  r.d = .5 * ((2. * f + 1. - 3. * f * f) * C + f * f * D - e * e * A);
  r.c = e * A + (1. - 3. * f) * C + f * D;
  return r;
}
// What the clocks of the animals are made of (their twins in JavaScript are above S_SEA: change one, change the
// other). seaScat: a number from 0 to 1 for event k of the animal with seed s, scattered (the golden ratio spreads
// them, the sine shakes them). Small numbers only, so it gives the same in f32 as in the f64 of the zoo
fn seaScat(k: f32, s: f32) -> f32 { return fract(.618034 * k + .37 * sin(2.3 * k + 9. * s) + 3.1 * s); }
// the distance covered under a speed that rises as ss() from 0 to 1 over x = 0 to 1 (the integral of it)
fn seaRamp(x: f32) -> f32 { return select(select(x - .5, x * x * x - .5 * x * x * x * x, x < 1.), 0., x <= 0.); }
// fract(t * k): how far into its turn something is that turns k times a second (a cycle, the round of a path), kept
// exact for hours. A float has 7 digits, and after half an hour t * k has used up four of them: the animal would
// shiver. So the whole seconds are multiplied with the first bits of k apart, where nothing is lost, and only what is
// left over is rounded. Q: a power of two with k * Q below 1024 (then it is exact for four and a half hours)
fn seaTurns(t: f32, k: f32, Q: f32) -> f32 {
  let tH = floor(t); let kH = floor(k * Q) / Q;
  return fract(fract(tH * kH) + fract(tH * (k - kH)) + (t - tH) * k);
}
// a number from 0 to 1 from a seed (never hs(): its sine is not the same in the zoo)
fn seaH(s: f32, K: f32) -> f32 { return fract(s * K); }
// a step from 0 to 1 over x = 0 to 1 that starts and ends without a jolt, and its slope
fn seaQ(x: f32) -> f32 { let u = sat(x); return u * u * u * (10. + u * (6. * u - 15.)); }
fn seaQ1(x: f32) -> f32 { let u = sat(x); return 30. * u * u * (1. - u) * (1. - u); }
` + groundWgsl(TONGUES.length + 'u', (i) => 'TGS[' + i + ']') + /*wgsl*/`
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
// the normal n of a surface at wp, tilted by a relief on it that is h high there (in metres): from how h changes from
// pixel to pixel. Call it where every pixel runs (not inside an if), and let h fade where the relief gets finer than
// the pixels (fwidth), or it flickers far away
fn skinRelief(n: vec3f, wp: vec3f, h: f32) -> vec3f {
  let px = dpdx(wp); let py = dpdy(wp); let r1 = cross(py, n); let r2 = cross(n, px); let det = dot(px, r1);
  return normalize(abs(det) * n - sign(det) * (dpdx(h) * r1 + dpdy(h) * r2));
}
// the light on a wet skin: n its normal with the relief, ns without it. gl: how strong the small light of the sun on
// the relief is, wet: how strong the soft one on the shape (on the shape, not on every granule: that glitters)
fn skinWet(alb: vec3f, n: vec3f, ns: vec3f, wp: vec3f, gl: f32, wet: f32) -> vec3f {
  let V = normalize(g.cam.xyz - wp); let z = zone(wp); let H = normalize(V + g.sun.xyz);
  let E = sunE(wp.y, z) * shadow4(wp + n * .3);
  return alb * (E * sat(dot(n, g.sun.xyz)) * .65 + amb(wp, vec3f(n.x, abs(n.y) * .55 + .25, n.z), vol(wp).g, z) * 1.1 + side(wp, n, 1., z) * .8)
    + E * (pow(sat(dot(n, H)), 40.) * gl + pow(sat(dot(ns, H)), 70.) * wet);
}
`;

// ---------------------------------------------------------------- where they are, for the zoo
// The zoo functions of the animals repeat the paths of their vertex shaders: change one, change the other. Each writes the place of the
// animal at i in its list into ZP (see zooMove in engine/zoo.js), for the scene time F[TIME]. They run in every frame
// and allocate nothing: no float is handed to a function. Where an animal gives way to the viewer by more than its
// place is wide, its place does the same (the swarm and the shoal are wide enough without).
// The height of the mud, for the animals that keep close to it: on a grid of 0.5 m over the middle of the world,
// which makeWorld fills (finer would cost load time; between its points it is a centimetre or so off, and these
// animals swim 2 to 6 cm over the mud). zooGround adds the height at ZP[0], ZP[2] to ZP[1]
const GRN = 577, GRH = 144, GRD = new Float32Array(GRN * GRN);
const zooGround = () => {
  let x = (ZP[0] + GRH) * 2, z = (ZP[2] + GRH) * 2; x = x < 0 ? 0 : x > GRN - 1.01 ? GRN - 1.01 : x; z = z < 0 ? 0 : z > GRN - 1.01 ? GRN - 1.01 : z;
  const i = x | 0, j = z | 0, u = x - i, v = z - j, o = i + GRN * j;
  ZP[1] += (GRD[o] * (1 - u) + GRD[o + 1] * u) * (1 - v) + (GRD[o + GRN] * (1 - u) + GRD[o + GRN + 1] * u) * v;
};
// dodge of the shaders, for the place in ZP[0], ZP[1], ZP[2]: an animal gives way to the viewer. How far the animal
// reaches up and down from its middle is in ZH[0], its own part of r in ZH[1] (not arguments: a float worked out by
// the caller and handed over can cost an allocation); r adds twice the near plane, as in the shaders
const ZH = new Float64Array(2);
const zooDodge = (lv) => {
  const r = ZH[1] + 2 * NEAR * F[PS];
  const vx = ZP[0] - F[CX], vy = ZP[1] - F[CY], vz = ZP[2] - F[CZ], ay = (vy < 0 ? -vy : vy) - ZH[0], by = ay > 0 ? ay : 0, d = sqrt(vx * vx + by * by + vz * vz);
  if (d >= r) return;
  const wy = vy * (1 - lv), q = d / r, k = 0.6 * r * (1 - q * q * (3 - 2 * q)) / (sqrt(vx * vx + wy * wy + vz * vz) + 1e-4);
  ZP[0] += vx * k; ZP[1] += wy * k; ZP[2] += vz * k;
};
